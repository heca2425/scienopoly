// SCIENOPOLY — Modul Main Jarak Jauh
// Mendukung 3 jalur transport otomatis:
// 1. BroadcastChannel (instan lintas tab di browser yang sama)
// 2. MQTT over WebSocket TLS (lintas HP/Laptop/WiFi/4G tanpa kendala NAT/TURN)
// 3. PeerJS WebRTC (cadangan jika broker WebSocket terblokir firewall)

window.SCIENOPOLY_NET = (function () {
  const ROOM_PREFIX = 'scienopoly-4sd-';
  const MQTT_PREFIX = 'scienopoly/v2/';
  const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  const MQTT_BROKERS = [
    'wss://broker.emqx.io:8084/mqtt',
    'wss://broker.hivemq.com:8884/mqtt'
  ];

  // Hanya STUN publik yang aktif (hindari TURN openrelay yang sering timeout)
  const ICE_SERVERS = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' }
  ];

  const textEncoder = new TextEncoder();
  const textDecoder = new TextDecoder();

  let role = 'local'; // 'local' | 'host' | 'guest'
  let roomCode = '';
  let myPeerId = '';

  // Transport handles
  let bc = null;
  let mqttClient = null;
  let peer = null;
  let hostConn = null; // PeerJS DataConnection (Guest -> Host)

  // Guest active transport ('bc' | 'mqtt' | 'peerjs' | 'none')
  let guestTransport = 'none';

  // Host tracking per guest peerId ('bc' | 'mqtt' | 'peerjs')
  const guestRoutes = new Map();
  const peerConns = new Map(); // peerId -> PeerJS DataConnection
  const peerPendingQueues = new Map(); // peerId -> queued messages while !conn.open

  // ==================== MINI MQTT 3.1.1 OVER WEBSOCKET ====================
  function concatU8(a, b) {
    const out = new Uint8Array(a.length + b.length);
    out.set(a, 0);
    out.set(b, a.length);
    return out;
  }

  function encodeMqttVarInt(len) {
    const out = [];
    let n = len;
    do {
      let digit = n % 128;
      n = Math.floor(n / 128);
      if (n > 0) digit |= 0x80;
      out.push(digit);
    } while (n > 0);
    return new Uint8Array(out);
  }

  function encodeMqttStr(str) {
    const bytes = textEncoder.encode(str);
    const out = new Uint8Array(2 + bytes.length);
    out[0] = (bytes.length >> 8) & 0xff;
    out[1] = bytes.length & 0xff;
    out.set(bytes, 2);
    return out;
  }

  function buildMqttPacket(headerByte, bodyBytes) {
    const remLen = encodeMqttVarInt(bodyBytes.length);
    const pkt = new Uint8Array(1 + remLen.length + bodyBytes.length);
    pkt[0] = headerByte;
    pkt.set(remLen, 1);
    pkt.set(bodyBytes, 1 + remLen.length);
    return pkt;
  }

  function createMqttClient(brokerUrl, clientId, topics, handlers = {}) {
    let ws = null;
    let closed = false;
    let ready = false;
    let pingTimer = null;
    let packetId = 1;
    let rxBuf = new Uint8Array(0);
    let connectTimer = null;

    const cleanupWs = () => {
      ready = false;
      clearInterval(pingTimer);
      clearTimeout(connectTimer);
      if (ws) {
        try {
          ws.onopen = null;
          ws.onmessage = null;
          ws.onerror = null;
          ws.onclose = null;
          ws.close();
        } catch (_) {}
        ws = null;
      }
    };

    try {
      ws = new WebSocket(brokerUrl, 'mqtt');
      ws.binaryType = 'arraybuffer';
    } catch (err) {
      if (handlers.onError) handlers.onError(err);
      return {
        isReady: () => false,
        publish: () => false,
        close: () => { closed = true; }
      };
    }

    connectTimer = setTimeout(() => {
      if (!ready && !closed) {
        cleanupWs();
        if (handlers.onError) handlers.onError(new Error('MQTT connect timeout'));
      }
    }, 5500);

    ws.onopen = () => {
      if (closed) return;
      // Variable header: Protocol Name "MQTT" (len 4), Level 4 (3.1.1), Flags 0x02 (CleanSession), KeepAlive 45s
      const varHeader = new Uint8Array([0x00, 0x04, 0x4d, 0x51, 0x54, 0x54, 0x04, 0x02, 0x00, 45]);
      const payload = encodeMqttStr(clientId);
      const pkt = buildMqttPacket(0x10, concatU8(varHeader, payload));
      try {
        ws.send(pkt);
      } catch (err) {
        cleanupWs();
        if (handlers.onError) handlers.onError(err);
      }
    };

    ws.onmessage = (ev) => {
      if (closed || !(ev.data instanceof ArrayBuffer)) return;
      rxBuf = concatU8(rxBuf, new Uint8Array(ev.data));

      while (rxBuf.length >= 2) {
        const headerByte = rxBuf[0];
        let multiplier = 1;
        let remLen = 0;
        let idx = 1;
        let encodedByte = 0;
        let complete = true;

        do {
          if (idx >= rxBuf.length) {
            complete = false;
            break;
          }
          encodedByte = rxBuf[idx++];
          remLen += (encodedByte & 127) * multiplier;
          multiplier *= 128;
          if (idx > 5) {
            complete = false;
            break;
          }
        } while ((encodedByte & 128) !== 0);

        if (!complete || rxBuf.length < idx + remLen) break;

        const body = rxBuf.subarray(idx, idx + remLen);
        rxBuf = rxBuf.subarray(idx + remLen);

        const pktType = (headerByte >> 4) & 0x0f;
        if (pktType === 2) {
          // CONNACK
          if (body.length >= 2 && body[1] === 0) {
            clearTimeout(connectTimer);
            ready = true;
            // Subscribe to topics (QoS 0)
            if (topics.length > 0) {
              const pid = packetId++;
              let subBody = new Uint8Array([(pid >> 8) & 0xff, pid & 0xff]);
              topics.forEach((t) => {
                subBody = concatU8(subBody, concatU8(encodeMqttStr(t), new Uint8Array([0x00])));
              });
              try { ws.send(buildMqttPacket(0x82, subBody)); } catch (_) {}
            }
            pingTimer = setInterval(() => {
              if (ws && ws.readyState === WebSocket.OPEN) {
                try { ws.send(new Uint8Array([0xc0, 0x00])); } catch (_) {}
              }
            }, 20000);
            if (handlers.onReady) handlers.onReady();
          } else {
            cleanupWs();
            if (handlers.onError) handlers.onError(new Error('MQTT CONNACK rejected'));
          }
        } else if (pktType === 3) {
          // PUBLISH
          if (body.length < 2) continue;
          const qos = (headerByte >> 1) & 0x03;
          const topicLen = (body[0] << 8) | body[1];
          let pos = 2 + topicLen;
          if (pos > body.length) continue;
          const topic = textDecoder.decode(body.subarray(2, pos));
          if (qos > 0) pos += 2;
          const payloadText = textDecoder.decode(body.subarray(pos));
          if (handlers.onMessage) handlers.onMessage(topic, payloadText);
        }
      }
    };

    ws.onerror = () => {
      if (!ready && !closed) {
        cleanupWs();
        if (handlers.onError) handlers.onError(new Error('MQTT WebSocket error'));
      }
    };

    ws.onclose = () => {
      const wasReady = ready;
      cleanupWs();
      if (!closed) {
        if (!wasReady && handlers.onError) handlers.onError(new Error('MQTT closed before ready'));
        else if (wasReady && handlers.onDisconnect) handlers.onDisconnect();
      }
    };

    return {
      isReady: () => ready && ws && ws.readyState === WebSocket.OPEN,
      publish: (topic, dataObj) => {
        if (!ready || !ws || ws.readyState !== WebSocket.OPEN) return false;
        try {
          const body = concatU8(
            encodeMqttStr(topic),
            textEncoder.encode(JSON.stringify(dataObj))
          );
          ws.send(buildMqttPacket(0x30, body));
          return true;
        } catch (_) {
          return false;
        }
      },
      close: () => {
        closed = true;
        if (ws && ws.readyState === WebSocket.OPEN) {
          try { ws.send(new Uint8Array([0xe0, 0x00])); } catch (_) {}
        }
        cleanupWs();
      }
    };
  }

  // ==================== HELPERS & CLEANUP ====================
  function generateCode(len = 6) {
    let out = '';
    for (let i = 0; i < len; i++) {
      out += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    }
    return out;
  }

  function closeBroadcastChannel() {
    if (bc) {
      try { bc.close(); } catch (_) {}
      bc = null;
    }
  }

  function cleanup() {
    if (role === 'host') {
      try { broadcast({ type: 'HOST_CLOSED' }); } catch (_) {}
    } else if (role === 'guest') {
      try { sendToHost({ type: 'BYE' }); } catch (_) {}
    }

    closeBroadcastChannel();
    if (mqttClient) {
      try { mqttClient.close(); } catch (_) {}
      mqttClient = null;
    }
    if (hostConn) {
      try { hostConn.close(); } catch (_) {}
      hostConn = null;
    }
    peerConns.forEach((conn) => {
      try { conn.close(); } catch (_) {}
    });
    peerConns.clear();
    peerPendingQueues.clear();
    guestRoutes.clear();

    if (peer) {
      try { peer.destroy(); } catch (_) {}
      peer = null;
    }

    role = 'local';
    roomCode = '';
    myPeerId = '';
    guestTransport = 'none';
  }

  function attachHostPeerConnection(conn, callbacks) {
    const pid = conn.peer;
    peerConns.set(pid, conn);

    const flushPending = () => {
      const q = peerPendingQueues.get(pid);
      if (q && q.length > 0 && conn.open) {
        while (q.length > 0) {
          const item = q.shift();
          try { conn.send(item); } catch (_) {}
        }
      }
    };

    conn.on('open', () => {
      guestRoutes.set(pid, 'peerjs');
      flushPending();
    });

    conn.on('data', (data) => {
      if (!data) return;
      guestRoutes.set(pid, 'peerjs');
      if (data.type === 'BYE') {
        peerConns.delete(pid);
        peerPendingQueues.delete(pid);
        guestRoutes.delete(pid);
        if (callbacks.onClientLeave) callbacks.onClientLeave(pid);
        return;
      }
      if (callbacks.onData) callbacks.onData(pid, data, conn);
    });

    conn.on('close', () => {
      peerConns.delete(pid);
      peerPendingQueues.delete(pid);
      if (guestRoutes.get(pid) === 'peerjs') {
        guestRoutes.delete(pid);
        if (callbacks.onClientLeave) callbacks.onClientLeave(pid);
      }
    });

    conn.on('error', () => {
      peerConns.delete(pid);
      peerPendingQueues.delete(pid);
      if (guestRoutes.get(pid) === 'peerjs') {
        guestRoutes.delete(pid);
        if (callbacks.onClientLeave) callbacks.onClientLeave(pid);
      }
    });
  }

  // ==================== HOST: CREATE ROOM ====================
  function createRoom(callbacks = {}) {
    cleanup();
    const code = generateCode(6);
    const hostId = 'host-' + generateCode(6);

    role = 'host';
    roomCode = code;
    myPeerId = hostId;

    let opened = false;
    let mqttFailed = false;
    let peerFailed = typeof window.Peer === 'undefined';

    const reportOpened = (channelName) => {
      if (opened) return;
      opened = true;
      if (callbacks.onOpen) callbacks.onOpen(code, myPeerId, channelName);
    };

    const checkAllCloudFailed = () => {
      if (!opened && mqttFailed && peerFailed) {
        cleanup();
        if (callbacks.onError) {
          callbacks.onError(
            'Gagal terhubung ke server ruang online. Pastikan koneksi internetmu aktif lalu coba lagi.'
          );
        }
      }
    };

    const handleHostPacket = (senderId, data, route) => {
      if (!senderId || !data || !data.type) return;
      if (data.type === 'BYE') {
        guestRoutes.delete(senderId);
        if (callbacks.onClientLeave) callbacks.onClientLeave(senderId);
        return;
      }
      guestRoutes.set(senderId, route);
      if (callbacks.onData) callbacks.onData(senderId, data, null);
    };

    // 1. Same-browser BroadcastChannel (selalu aktif bersamaan untuk tab di browser yang sama)
    if (typeof window.BroadcastChannel !== 'undefined') {
      bc = new window.BroadcastChannel(ROOM_PREFIX + 'bus-' + code);
      bc.onmessage = (ev) => {
        const packet = ev.data;
        if (!packet || packet.to !== 'host') return;
        handleHostPacket(packet.from, packet.data, 'bc');
      };
    }

    // 2. Cloud Primary: MQTT over WebSocket TLS (coba emqx lalu hivemq)
    const toHostTopic = `${MQTT_PREFIX}${code}/tohost`;
    const connectHostMqtt = (brokerIndex) => {
      if (role !== 'host' || roomCode !== code) return;
      if (brokerIndex >= MQTT_BROKERS.length) {
        mqttFailed = true;
        checkAllCloudFailed();
        return;
      }

      const clientId = `sc4h-${code}-${generateCode(4)}`;
      mqttClient = createMqttClient(MQTT_BROKERS[brokerIndex], clientId, [toHostTopic], {
        onReady: () => {
          if (role !== 'host' || roomCode !== code) return;
          reportOpened('mqtt');
        },
        onMessage: (topic, payloadText) => {
          if (topic !== toHostTopic) return;
          try {
            const packet = JSON.parse(payloadText);
            if (packet && packet.from && packet.data) {
              handleHostPacket(packet.from, packet.data, 'mqtt');
            }
          } catch (_) {}
        },
        onError: () => {
          if (!opened) {
            connectHostMqtt(brokerIndex + 1);
          }
        },
        onDisconnect: () => {
          // Coba sambung ulang diam-diam bila putus sementara
          if (role === 'host' && roomCode === code) {
            setTimeout(() => {
              if (role === 'host' && roomCode === code && (!mqttClient || !mqttClient.isReady())) {
                connectHostMqtt(brokerIndex);
              }
            }, 1500);
          }
        }
      });
    };

    connectHostMqtt(0);

    // 3. Cloud Backup: PeerJS WebRTC (aktif paralel agar tamu yang memakai PeerJS juga dapat terhubung)
    if (typeof window.Peer !== 'undefined') {
      try {
        peer = new window.Peer(ROOM_PREFIX + code, {
          debug: 0,
          config: { iceServers: ICE_SERVERS }
        });

        peer.on('open', () => {
          reportOpened('peerjs');
        });

        peer.on('disconnected', () => {
          if (peer && !peer.destroyed) {
            try { peer.reconnect(); } catch (_) {}
          }
        });

        peer.on('connection', (conn) => {
          attachHostPeerConnection(conn, callbacks);
        });

        peer.on('error', () => {
          peerFailed = true;
          checkAllCloudFailed();
        });
      } catch (_) {
        peerFailed = true;
        checkAllCloudFailed();
      }
    }
  }

  // ==================== GUEST: JOIN ROOM ====================
  function joinRoom(rawCode, guestInfo, callbacks = {}) {
    cleanup();
    const cleanCode = (rawCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (cleanCode.length < 4) {
      if (callbacks.onError) callbacks.onError('Masukkan kode ruang yang valid (6 karakter).');
      return;
    }

    role = 'guest';
    roomCode = cleanCode;
    const guestId = 'g-' + generateCode(8);
    myPeerId = guestId;

    let confirmed = false; // Hanya true setelah Host membalas ROOM_STATE atau GAME_START
    let aborted = false;
    let helloTimer = null;
    let overallTimer = null;
    let peerTimeout = null;

    const stopTimers = () => {
      clearInterval(helloTimer);
      clearTimeout(overallTimer);
      clearTimeout(peerTimeout);
    };

    const failJoin = (msg) => {
      if (aborted || confirmed) return;
      aborted = true;
      stopTimers();
      cleanup();
      if (callbacks.onError) callbacks.onError(msg);
    };

    const handleHostMessage = (mode, msg) => {
      if (aborted || !msg || !msg.type) return;

      if (msg.type === 'HOST_CLOSED') {
        if (!confirmed) {
          failJoin(`Ruang "${cleanCode}" sudah ditutup oleh Host.`);
        } else {
          stopTimers();
          if (callbacks.onClose) callbacks.onClose();
        }
        return;
      }

      if (msg.type === 'ROOM_FULL') {
        if (!confirmed) {
          failJoin('Ruang sudah penuh atau permainan sudah dimulai.');
        } else if (callbacks.onData) {
          callbacks.onData(msg);
        }
        return;
      }

      if (!confirmed && (msg.type === 'ROOM_STATE' || msg.type === 'GAME_START')) {
        confirmed = true;
        guestTransport = mode;
        stopTimers();
        // Tutup jalur cadangan yang tidak dipakai agar tidak ada pesan ganda
        if (mode !== 'bc') closeBroadcastChannel();
        if (mode !== 'mqtt' && mqttClient) {
          try { mqttClient.close(); } catch (_) {}
          mqttClient = null;
        }
        if (mode !== 'peerjs' && peer) {
          if (hostConn) { try { hostConn.close(); } catch (_) {} hostConn = null; }
          try { peer.destroy(); } catch (_) {}
          peer = null;
        }
        if (callbacks.onConnected) callbacks.onConnected(cleanCode, myPeerId);
      }

      if (callbacks.onData) callbacks.onData(msg);
    };

    const sendHelloVia = (mode) => {
      const helloData = { type: 'HELLO', payload: guestInfo };
      if (mode === 'bc' && bc) {
        try { bc.postMessage({ from: myPeerId, to: 'host', data: helloData }); } catch (_) {}
      } else if (mode === 'mqtt' && mqttClient && mqttClient.isReady()) {
        mqttClient.publish(`${MQTT_PREFIX}${cleanCode}/tohost`, {
          from: myPeerId,
          data: helloData
        });
      } else if (mode === 'peerjs' && hostConn && hostConn.open) {
        try { hostConn.send(helloData); } catch (_) {}
      }
    };

    // 1. Jalur cepat BroadcastChannel (untuk tab berbeda di browser yang sama)
    if (typeof window.BroadcastChannel !== 'undefined') {
      bc = new window.BroadcastChannel(ROOM_PREFIX + 'bus-' + cleanCode);
      bc.onmessage = (ev) => {
        const packet = ev.data;
        if (!packet) return;
        if (packet.to === 'all' || packet.to === myPeerId) {
          handleHostMessage('bc', packet.data);
        }
      };
      sendHelloVia('bc');
    }

    // 2. Setelah 350ms jika belum terhubung via BC, coba MQTT-over-WSS (lalu PeerJS jika perlu)
    const startPeerFallback = () => {
      if (confirmed || aborted || role !== 'guest') return;
      if (typeof window.Peer === 'undefined') {
        failJoin(
          `Kode ruang "${cleanCode}" tidak ditemukan. Pastikan Host sudah menekan "Buat Kode Ruang" dan kode benar.`
        );
        return;
      }

      if (callbacks.onStatus) callbacks.onStatus('⏳ Mencoba jalur cadangan...');

      try {
        peer = new window.Peer({
          debug: 0,
          config: { iceServers: ICE_SERVERS }
        });
      } catch (_) {
        failJoin('Gagal membuka koneksi ruang. Periksa koneksi internetmu.');
        return;
      }

      peer.on('open', () => {
        if (confirmed || aborted) return;
        if (callbacks.onStatus) callbacks.onStatus('⏳ Menyambungkan ke Host...');

        const conn = peer.connect(ROOM_PREFIX + cleanCode, {
          reliable: true,
          serialization: 'json'
        });
        hostConn = conn;

        peerTimeout = setTimeout(() => {
          if (!confirmed && !aborted) {
            failJoin(
              `Tidak dapat tersambung ke ruang "${cleanCode}". Pastikan Host masih membuka halaman ruang & koneksi internet stabil.`
            );
          }
        }, 10000);

        conn.on('open', () => {
          if (confirmed || aborted) return;
          sendHelloVia('peerjs');
          clearInterval(helloTimer);
          helloTimer = setInterval(() => {
            if (!confirmed && !aborted) sendHelloVia('peerjs');
          }, 900);
        });

        conn.on('data', (data) => {
          handleHostMessage('peerjs', data);
        });

        conn.on('close', () => {
          if (confirmed && !aborted && guestTransport === 'peerjs' && callbacks.onClose) {
            callbacks.onClose();
          }
        });

        conn.on('error', () => {
          if (!confirmed && !aborted) {
            failJoin('Koneksi ke Host gagal. Coba gabung ulang.');
          }
        });
      });

      peer.on('error', (err) => {
        if (confirmed || aborted) return;
        if (err && err.type === 'peer-unavailable') {
          failJoin(
            `Kode ruang "${cleanCode}" tidak ditemukan. Pastikan Host sudah menekan "Buat Kode Ruang" dan kode benar.`
          );
        } else {
          failJoin('Gagal terhubung ke ruang. Periksa koneksi internetmu lalu coba lagi.');
        }
      });
    };

    const tryGuestMqtt = (brokerIndex) => {
      if (confirmed || aborted || role !== 'guest') return;
      if (brokerIndex >= MQTT_BROKERS.length) {
        startPeerFallback();
        return;
      }

      if (callbacks.onStatus) {
        callbacks.onStatus(
          brokerIndex === 0 ? '⏳ Menghubungi server ruang...' : '⏳ Mencoba server cadangan...'
        );
      }

      const allTopic = `${MQTT_PREFIX}${cleanCode}/all`;
      const myTopic = `${MQTT_PREFIX}${cleanCode}/p/${myPeerId}`;
      const clientId = `sc4g-${cleanCode}-${generateCode(4)}`;

      mqttClient = createMqttClient(MQTT_BROKERS[brokerIndex], clientId, [allTopic, myTopic], {
        onReady: () => {
          if (confirmed || aborted) return;
          if (callbacks.onStatus) callbacks.onStatus('⏳ Menunggu konfirmasi Host...');
          sendHelloVia('mqtt');
          clearInterval(helloTimer);
          helloTimer = setInterval(() => {
            if (!confirmed && !aborted) sendHelloVia('mqtt');
          }, 900);

          // Jika broker ini tersambung tapi Host tidak merespons dalam 3.2 detik, coba broker berikut / PeerJS
          clearTimeout(overallTimer);
          overallTimer = setTimeout(() => {
            if (!confirmed && !aborted) {
              clearInterval(helloTimer);
              if (mqttClient) {
                try { mqttClient.close(); } catch (_) {}
                mqttClient = null;
              }
              tryGuestMqtt(brokerIndex + 1);
            }
          }, 3200);
        },
        onMessage: (_topic, payloadText) => {
          try {
            const msg = JSON.parse(payloadText);
            handleHostMessage('mqtt', msg);
          } catch (_) {}
        },
        onError: () => {
          if (!confirmed && !aborted) {
            clearInterval(helloTimer);
            tryGuestMqtt(brokerIndex + 1);
          }
        },
        onDisconnect: () => {
          if (confirmed && !aborted && guestTransport === 'mqtt') {
            // Reconnect diam-diam selama game agar chat/giliran tidak putus
            setTimeout(() => {
              if (role === 'guest' && roomCode === cleanCode && (!mqttClient || !mqttClient.isReady())) {
                const reconnectClient = createMqttClient(
                  MQTT_BROKERS[brokerIndex],
                  `sc4g-${cleanCode}-${generateCode(4)}`,
                  [allTopic, myTopic],
                  {
                    onReady: () => {
                      sendHelloVia('mqtt');
                    },
                    onMessage: (_topic, payloadText) => {
                      try {
                        handleHostMessage('mqtt', JSON.parse(payloadText));
                      } catch (_) {}
                    }
                  }
                );
                mqttClient = reconnectClient;
              }
            }, 1500);
          }
        }
      });
    };

    setTimeout(() => {
      if (confirmed || aborted || role !== 'guest') return;
      tryGuestMqtt(0);
    }, 350);
  }

  // ==================== MESSAGING ====================
  function broadcast(msg) {
    if (role !== 'host') return;

    // 1. BroadcastChannel jika ada guest di browser yang sama
    if (bc) {
      let hasBcGuest = false;
      guestRoutes.forEach((r) => {
        if (r === 'bc') hasBcGuest = true;
      });
      if (hasBcGuest) {
        try { bc.postMessage({ from: myPeerId, to: 'all', data: msg }); } catch (_) {}
      }
    }

    // 2. MQTT broadcast (selalu kirim bila mqttClient siap agar tidak pernah terlewat)
    if (mqttClient && mqttClient.isReady()) {
      mqttClient.publish(`${MQTT_PREFIX}${roomCode}/all`, msg);
    }

    // 3. PeerJS connections
    peerConns.forEach((conn, pid) => {
      if (!conn) return;
      if (conn.open) {
        try { conn.send(msg); } catch (_) {}
      } else {
        const q = peerPendingQueues.get(pid) || [];
        q.push(msg);
        peerPendingQueues.set(pid, q.slice(-20));
      }
    });
  }

  function sendToPeer(peerId, msg) {
    if (role !== 'host' || !peerId) return;
    const route = guestRoutes.get(peerId);

    if (route === 'bc' && bc) {
      try { bc.postMessage({ from: myPeerId, to: peerId, data: msg }); } catch (_) {}
      return;
    }

    if (route === 'mqtt' || (mqttClient && mqttClient.isReady() && !peerConns.has(peerId))) {
      if (mqttClient && mqttClient.isReady()) {
        mqttClient.publish(`${MQTT_PREFIX}${roomCode}/p/${peerId}`, msg);
      }
      return;
    }

    const conn = peerConns.get(peerId);
    if (conn) {
      if (conn.open) {
        try { conn.send(msg); } catch (_) {}
      } else {
        const q = peerPendingQueues.get(peerId) || [];
        q.push(msg);
        peerPendingQueues.set(peerId, q.slice(-20));
      }
    }
  }

  function sendToHost(msg) {
    if (role !== 'guest') return;
    if (guestTransport === 'bc' && bc) {
      try { bc.postMessage({ from: myPeerId, to: 'host', data: msg }); } catch (_) {}
      return;
    }
    if (guestTransport === 'mqtt' && mqttClient && mqttClient.isReady()) {
      mqttClient.publish(`${MQTT_PREFIX}${roomCode}/tohost`, {
        from: myPeerId,
        data: msg
      });
      return;
    }
    if (hostConn && hostConn.open) {
      try { hostConn.send(msg); } catch (_) {}
    }
  }

  window.addEventListener('beforeunload', () => {
    if (role === 'guest') {
      try { sendToHost({ type: 'BYE' }); } catch (_) {}
    } else if (role === 'host') {
      try { broadcast({ type: 'HOST_CLOSED' }); } catch (_) {}
    }
  });

  return {
    getRole: () => role,
    getRoomCode: () => roomCode,
    getMyPeerId: () => myPeerId,
    isRemote: () => role === 'host' || role === 'guest',
    isHost: () => role === 'host',
    isGuest: () => role === 'guest',
    createRoom,
    joinRoom,
    broadcast,
    sendToPeer,
    sendToHost,
    cleanup
  };
})();
