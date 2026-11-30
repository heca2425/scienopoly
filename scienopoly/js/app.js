// SCIENOPOLY — Logika Permainan Monopoli Sains Kelas 4 SD

(function () {
  const { CHARACTERS, CARD_META, BOARD_TILES, DECKS } = window.SCIENOPOLY_DATA;
  const SOUND = window.SCIENOPOLY_SOUND;
  const AI = window.SCIENOPOLY_AI;
  const NET = window.SCIENOPOLY_NET;

  // ==================== STATE ====================
  let participantType = 'team'; // 'team' | 'solo'
  let playMode = 'local';       // 'local' | 'remote'
  let remoteTab = 'host';       // 'host' | 'join'
  let playerCount = 4;
  let setupConfigs = [
    { name: 'Tim Raka', charIndex: 0, isBot: false },
    { name: 'Tim Lala', charIndex: 1, isBot: false },
    { name: 'Tim Bima', charIndex: 2, isBot: false },
    { name: 'Tim Sari', charIndex: 3, isBot: false }
  ];

  let hostConfig = { name: 'Tim Raka', charIndex: 0 };
  let guestConfig = { name: 'Tim Lala', charIndex: 1 };
  let remoteClients = []; // [{ peerId, name, charIndex }]
  let guestRoomRoster = [];
  let guestRoomMeta = { gameMode: 'target-100', participantType: 'team' };
  let activeCardHandlers = null;
  let chatMessages = [];
  let unreadChatCount = 0;
  let sidebarTab = 'log';
  let drawerOpen = false;
  let lastGameStartPayload = null;
  let gameStartRetryTimer = null;
  let unackedGameStartPeers = new Set();
  let lastRemoteGameToken = null;

  let state = {
    gameId: 0,
    mode: 'target-100',
    players: [],
    currentPlayerIndex: 0,
    totalTurnsCompleted: 0,
    isAnimating: false,
    pendingExtraTurn: false,
    deckQueues: {
      mission: [],
      mystery: [],
      numeracy: [],
      detective: []
    }
  };

  // ==================== DOM REFS ====================
  const screens = {
    setup: document.getElementById('setup-screen'),
    game: document.getElementById('game-screen'),
    victory: document.getElementById('victory-screen')
  };

  const playerConfigList = document.getElementById('player-config-list');
  const countPills = document.querySelectorAll('.count-pill');
  const modeOptions = document.querySelectorAll('.mode-option');

  const boardEl = document.getElementById('scienopoly-board');
  const playersHudEl = document.getElementById('players-hud');
  const activityLogEl = document.getElementById('activity-log');
  const progressPillEl = document.getElementById('game-progress-pill');
  const turnCounterBadgeEl = document.getElementById('turn-counter-badge');
  const spotlightAvatarEl = document.getElementById('spotlight-avatar');
  const spotlightNameEl = document.getElementById('spotlight-name');
  const centerMsgEl = document.getElementById('center-message');

  const diceCubeEl = document.getElementById('dice-cube');
  const btnRollDice = document.getElementById('btn-roll-dice');

  const cardModalEl = document.getElementById('card-modal');
  const modalHeroImgEl = document.getElementById('modal-hero-img');
  const modalTileBadgeEl = document.getElementById('modal-tile-badge');
  const modalCardTitleEl = document.getElementById('modal-card-title');
  const modalCardSubtitleEl = document.getElementById('modal-card-subtitle');
  const modalPlayerNameEl = document.getElementById('modal-player-name');
  const modalRewardTagEl = document.getElementById('modal-reward-tag');
  const modalContentAreaEl = document.getElementById('modal-content-area');

  const infoModalEl = document.getElementById('info-modal');
  const infoModalTitleEl = document.getElementById('info-modal-title');
  const infoModalBodyEl = document.getElementById('info-modal-body');

  const toastBannerEl = document.getElementById('toast-banner');
  const podiumContainerEl = document.getElementById('podium-container');
  const victoryStatsTableEl = document.getElementById('victory-stats-table');
  const victorySubtitleEl = document.getElementById('victory-subtitle');

  // ==================== CONFETTI ====================
  const confettiCanvas = document.getElementById('confetti-canvas');
  const confettiCtx = confettiCanvas.getContext('2d');
  let confettiParticles = [];
  let confettiRaf = null;

  function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeConfetti);
  resizeConfetti();

  function launchConfetti(count = 70) {
    const colors = ['#22c55e', '#facc15', '#a855f7', '#38bdf8', '#f97316', '#ec4899'];
    for (let i = 0; i < count; i++) {
      confettiParticles.push({
        x: Math.random() * confettiCanvas.width,
        y: -15 - Math.random() * 80,
        w: 7 + Math.random() * 7,
        h: 7 + Math.random() * 10,
        vx: (Math.random() - 0.5) * 5,
        vy: 3 + Math.random() * 4.5,
        rot: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 12,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1
      });
    }
    if (!confettiRaf) {
      animateConfetti();
    }
  }

  function animateConfetti() {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiParticles = confettiParticles.filter((p) => p.y < confettiCanvas.height + 30 && p.life > 0);
    confettiParticles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      p.rot += p.vRot;
      if (p.y > confettiCanvas.height * 0.8) p.life -= 0.03;

      confettiCtx.save();
      confettiCtx.globalAlpha = Math.max(0, p.life);
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate((p.rot * Math.PI) / 180);
      confettiCtx.fillStyle = p.color;
      confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      confettiCtx.restore();
    });

    if (confettiParticles.length > 0) {
      confettiRaf = requestAnimationFrame(animateConfetti);
    } else {
      confettiRaf = null;
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  // ==================== HELPERS ====================
  function showScreen(name) {
    Object.values(screens).forEach((s) => s.classList.remove('active'));
    screens[name].classList.add('active');
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  let toastTimer = null;
  function showToast(msg, duration = 2600) {
    toastBannerEl.textContent = msg;
    toastBannerEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastBannerEl.classList.remove('show');
    }, duration);
  }

  function drawCardFromDeck(type) {
    if (!state.deckQueues[type] || state.deckQueues[type].length === 0) {
      state.deckQueues[type] = shuffleArray(DECKS[type]);
    }
    return state.deckQueues[type].pop();
  }

  function addLog(htmlText) {
    const li = document.createElement('li');
    li.innerHTML = htmlText;
    activityLogEl.prepend(li);
    while (activityLogEl.children.length > 25) {
      activityLogEl.removeChild(activityLogEl.lastChild);
    }
  }

  // ==================== SETUP SCREEN (LOCAL, TIM, & JARAK JAUH) ====================
  const btnTypeTeam = document.getElementById('btn-type-team');
  const btnTypeSolo = document.getElementById('btn-type-solo');
  const btnPlayLocal = document.getElementById('btn-play-local');
  const btnPlayRemote = document.getElementById('btn-play-remote');
  const localSetupPanel = document.getElementById('local-setup-panel');
  const remoteSetupPanel = document.getElementById('remote-setup-panel');
  const setupPlayersHeading = document.getElementById('setup-players-heading');
  const btnStartGame = document.getElementById('btn-start-game');

  const tabHostRoom = document.getElementById('tab-host-room');
  const tabJoinRoom = document.getElementById('tab-join-room');
  const remoteHostView = document.getElementById('remote-host-view');
  const remoteJoinView = document.getElementById('remote-join-view');
  const remoteErrorMsg = document.getElementById('remote-error-msg');

  const hostAvatarBtn = document.getElementById('host-avatar-btn');
  const hostAvatarImg = document.getElementById('host-avatar-img');
  const hostTeamNameInput = document.getElementById('host-team-name');
  const hostNameLabel = document.getElementById('host-name-label');
  const hostBeforeCreate = document.getElementById('host-before-create');
  const hostAfterCreate = document.getElementById('host-after-create');
  const hostRoomCodeEl = document.getElementById('host-room-code');
  const hostStatusText = document.getElementById('host-status-text');
  const hostLobbyRoster = document.getElementById('host-lobby-roster');
  const chkFillBots = document.getElementById('chk-fill-bots');

  const guestAvatarBtn = document.getElementById('guest-avatar-btn');
  const guestAvatarImg = document.getElementById('guest-avatar-img');
  const guestTeamNameInput = document.getElementById('guest-team-name');
  const guestNameLabel = document.getElementById('guest-name-label');
  const inputRoomCode = document.getElementById('input-room-code');
  const guestBeforeJoin = document.getElementById('guest-before-join');
  const guestAfterJoin = document.getElementById('guest-after-join');
  const guestJoinedCodeEl = document.getElementById('guest-joined-code');
  const guestStatusText = document.getElementById('guest-status-text');
  const guestLobbyRoster = document.getElementById('guest-lobby-roster');

  function entityNoun() {
    return participantType === 'team' ? 'Tim' : 'Pemain';
  }

  function showRemoteError(msg) {
    if (!msg) {
      remoteErrorMsg.style.display = 'none';
      remoteErrorMsg.textContent = '';
      return;
    }
    remoteErrorMsg.textContent = `⚠️ ${msg}`;
    remoteErrorMsg.style.display = 'block';
  }

  function applyDefaultNamesForType() {
    const baseNames = ['Raka', 'Lala', 'Bima', 'Sari'];
    setupConfigs.forEach((cfg, idx) => {
      const bare = baseNames[idx];
      if (participantType === 'team' && cfg.name === bare) {
        cfg.name = `Tim ${bare}`;
      } else if (participantType === 'solo' && cfg.name === `Tim ${bare}`) {
        cfg.name = bare;
      }
    });
    if (participantType === 'team' && hostConfig.name === 'Raka') hostConfig.name = 'Tim Raka';
    if (participantType === 'solo' && hostConfig.name === 'Tim Raka') hostConfig.name = 'Raka';
    if (participantType === 'team' && guestConfig.name === 'Lala') guestConfig.name = 'Tim Lala';
    if (participantType === 'solo' && guestConfig.name === 'Tim Lala') guestConfig.name = 'Lala';
    hostTeamNameInput.value = hostConfig.name;
    guestTeamNameInput.value = guestConfig.name;
  }

  function buildHostRosterArray() {
    const roster = [
      {
        slot: 1,
        name: (hostConfig.name || '').trim() || `${entityNoun()} 1`,
        charIndex: hostConfig.charIndex,
        isBot: false,
        isHost: true,
        peerId: NET.getMyPeerId()
      }
    ];

    remoteClients.slice(0, 3).forEach((c, idx) => {
      roster.push({
        slot: idx + 2,
        name: c.name,
        charIndex: c.charIndex,
        isBot: false,
        isHost: false,
        peerId: c.peerId
      });
    });

    if (chkFillBots.checked) {
      let botNum = roster.length + 1;
      const usedChars = new Set(roster.map((r) => r.charIndex));
      while (roster.length < 4) {
        let pickChar = (botNum - 1) % CHARACTERS.length;
        for (let k = 0; k < CHARACTERS.length; k++) {
          if (!usedChars.has(k)) {
            pickChar = k;
            break;
          }
        }
        usedChars.add(pickChar);
        roster.push({
          slot: roster.length + 1,
          name: `${CHARACTERS[pickChar].name.split(' ')[0]} (Bot)`,
          charIndex: pickChar,
          isBot: true,
          isHost: false,
          peerId: null
        });
        botNum += 1;
      }
    }

    return roster;
  }

  function renderLobbyRoster(containerEl, roster, emptyTarget = 4) {
    containerEl.innerHTML = '';
    for (let i = 0; i < emptyTarget; i++) {
      const item = roster[i];
      const div = document.createElement('div');
      div.className = 'lobby-slot';
      if (item) {
        const ch = CHARACTERS[item.charIndex] || CHARACTERS[0];
        let badgeHtml = '<span class="lobby-slot-badge">Terhubung</span>';
        if (item.isHost) badgeHtml = '<span class="lobby-slot-badge">Host</span>';
        else if (item.isBot) badgeHtml = '<span class="lobby-slot-badge bot">Bot Pintar</span>';
        div.innerHTML = `
          <div class="lobby-slot-left">
            <img src="${ch.img}" alt="${ch.name}" />
            <strong>${item.name}</strong>
          </div>
          ${badgeHtml}
        `;
      } else {
        div.innerHTML = `
          <div class="lobby-slot-left" style="opacity:0.6;">
            <span>⏳ Slot ${i + 1} kosong</span>
          </div>
          <span class="lobby-slot-badge wait">Menunggu</span>
        `;
      }
      containerEl.appendChild(div);
    }
  }

  function clearGameStartRetries() {
    clearInterval(gameStartRetryTimer);
    gameStartRetryTimer = null;
    unackedGameStartPeers.clear();
  }

  function broadcastHostLobbyState() {
    if (!NET.isHost()) return;
    const roster = buildHostRosterArray();
    const selectedMode = document.querySelector('input[name="game-mode"]:checked')?.value || 'target-100';
    renderLobbyRoster(hostLobbyRoster, roster, 4);
    hostStatusText.textContent =
      remoteClients.length > 0
        ? `🟢 ${remoteClients.length} teman terhubung! Siap memulai permainan.`
        : '🟢 Ruang aktif! Bagikan kode di atas & tunggu minimal 1 teman bergabung.';
    NET.broadcast({
      type: 'ROOM_STATE',
      payload: {
        roster,
        gameMode: selectedMode,
        participantType,
        chatHistory: chatMessages.slice(-30)
      }
    });
    updateSetupStartButton();
  }

  function updateSetupStartButton() {
    if (playMode === 'local') {
      btnStartGame.disabled = false;
      btnStartGame.textContent = '🚀 Mulai Petualangan!';
      return;
    }
    if (remoteTab === 'join') {
      btnStartGame.disabled = true;
      btnStartGame.textContent = NET.isGuest() ? '⏳ Menunggu Host Memulai...' : '🔗 Gabung Ruang Dulu';
      return;
    }
    if (!NET.isHost()) {
      btnStartGame.disabled = true;
      btnStartGame.textContent = '📡 Buat Kode Ruang Dulu';
      return;
    }
    const hasFriend = remoteClients.length >= 1;
    btnStartGame.disabled = !hasFriend;
    btnStartGame.textContent = hasFriend
      ? `🚀 Mulai Petualangan! (${remoteClients.length} Teman)`
      : '⏳ Tunggu Min. 1 Teman Masuk';
  }

  function renderSetupLabels() {
    const noun = entityNoun();
    setupPlayersHeading.textContent = `${participantType === 'team' ? '🛡️' : '👥'} Atur ${playerCount} ${noun}`;
    hostNameLabel.textContent = `Nama ${noun} Kamu (Host)`;
    guestNameLabel.textContent = `Nama ${noun} Kamu`;

    document.querySelectorAll('.mode-info span').forEach((el, idx) => {
      if (idx === 0) el.textContent = `${noun} pertama mencapai 100 poin menang!`;
    });

    const hudTitle = document.querySelector('.panel-title-row h2');
    if (hudTitle) hudTitle.textContent = `🏅 ${noun}`;
  }

  function renderPlayerConfigs() {
    renderSetupLabels();
    playerConfigList.innerHTML = '';
    const noun = entityNoun();

    for (let i = 0; i < playerCount; i++) {
      const cfg = setupConfigs[i];
      const charObj = CHARACTERS[cfg.charIndex];

      const row = document.createElement('div');
      row.className = 'player-config-row';
      row.dataset.pindex = i;

      row.innerHTML = `
        <button type="button" class="avatar-picker-btn" title="Klik untuk ganti karakter">
          <img src="${charObj.img}" alt="${charObj.name}" />
          <span class="avatar-picker-hint">🔄</span>
        </button>
        <div class="player-input-group">
          <label for="player-name-${i}">${noun} ${i + 1} • ${charObj.name}</label>
          <input
            id="player-name-${i}"
            class="player-name-input"
            type="text"
            maxlength="16"
            value="${cfg.name}"
            placeholder="Nama ${noun} ${i + 1}"
          />
        </div>
        <button type="button" class="bot-toggle-btn ${cfg.isBot ? 'is-bot' : ''}">
          ${cfg.isBot ? '🤖 Bot Pintar' : '👤 Manusia'}
        </button>
      `;

      row.querySelector('.avatar-picker-btn').addEventListener('click', () => {
        cfg.charIndex = (cfg.charIndex + 1) % CHARACTERS.length;
        renderPlayerConfigs();
      });

      const nameInput = row.querySelector('.player-name-input');
      nameInput.addEventListener('input', (e) => {
        cfg.name = e.target.value;
      });

      const botBtn = row.querySelector('.bot-toggle-btn');
      botBtn.addEventListener('click', () => {
        cfg.isBot = !cfg.isBot;
        renderPlayerConfigs();
      });

      playerConfigList.appendChild(row);
    }
  }

  btnTypeTeam.addEventListener('click', () => {
    participantType = 'team';
    btnTypeTeam.classList.add('active');
    btnTypeSolo.classList.remove('active');
    applyDefaultNamesForType();
    renderPlayerConfigs();
    if (NET.isHost()) broadcastHostLobbyState();
  });

  btnTypeSolo.addEventListener('click', () => {
    participantType = 'solo';
    btnTypeSolo.classList.add('active');
    btnTypeTeam.classList.remove('active');
    applyDefaultNamesForType();
    renderPlayerConfigs();
    if (NET.isHost()) broadcastHostLobbyState();
  });

  btnPlayLocal.addEventListener('click', () => {
    if (NET.isRemote()) NET.cleanup();
    remoteClients = [];
    resetChatState();
    hostBeforeCreate.style.display = 'flex';
    hostAfterCreate.style.display = 'none';
    guestBeforeJoin.style.display = 'flex';
    guestAfterJoin.style.display = 'none';
    showRemoteError('');
    playMode = 'local';
    btnPlayLocal.classList.add('active');
    btnPlayRemote.classList.remove('active');
    localSetupPanel.style.display = 'block';
    remoteSetupPanel.style.display = 'none';
    syncChatVisibility();
    updateSetupStartButton();
  });

  btnPlayRemote.addEventListener('click', () => {
    playMode = 'remote';
    btnPlayRemote.classList.add('active');
    btnPlayLocal.classList.remove('active');
    localSetupPanel.style.display = 'none';
    remoteSetupPanel.style.display = 'block';
    updateSetupStartButton();
  });

  tabHostRoom.addEventListener('click', () => {
    if (NET.isGuest()) NET.cleanup();
    resetChatState();
    guestBeforeJoin.style.display = 'flex';
    guestAfterJoin.style.display = 'none';
    showRemoteError('');
    remoteTab = 'host';
    tabHostRoom.classList.add('active');
    tabJoinRoom.classList.remove('active');
    remoteHostView.style.display = 'flex';
    remoteJoinView.style.display = 'none';
    syncChatVisibility();
    updateSetupStartButton();
  });

  tabJoinRoom.addEventListener('click', () => {
    if (NET.isHost()) {
      NET.cleanup();
      remoteClients = [];
    }
    resetChatState();
    hostBeforeCreate.style.display = 'flex';
    hostAfterCreate.style.display = 'none';
    showRemoteError('');
    remoteTab = 'join';
    tabJoinRoom.classList.add('active');
    tabHostRoom.classList.remove('active');
    remoteJoinView.style.display = 'flex';
    remoteHostView.style.display = 'none';
    syncChatVisibility();
    updateSetupStartButton();
  });

  hostAvatarBtn.addEventListener('click', () => {
    hostConfig.charIndex = (hostConfig.charIndex + 1) % CHARACTERS.length;
    hostAvatarImg.src = CHARACTERS[hostConfig.charIndex].img;
    if (NET.isHost()) broadcastHostLobbyState();
  });

  hostTeamNameInput.addEventListener('input', (e) => {
    hostConfig.name = e.target.value;
    if (NET.isHost()) broadcastHostLobbyState();
  });

  guestAvatarBtn.addEventListener('click', () => {
    guestConfig.charIndex = (guestConfig.charIndex + 1) % CHARACTERS.length;
    guestAvatarImg.src = CHARACTERS[guestConfig.charIndex].img;
  });

  guestTeamNameInput.addEventListener('input', (e) => {
    guestConfig.name = e.target.value;
  });

  chkFillBots.addEventListener('change', () => {
    if (NET.isHost()) broadcastHostLobbyState();
  });

  document.getElementById('btn-create-room').addEventListener('click', () => {
    showRemoteError('');
    const btnCreate = document.getElementById('btn-create-room');
    btnCreate.disabled = true;
    btnCreate.textContent = '⏳ Membuat kode ruang...';
    remoteClients = [];

    NET.createRoom({
      onOpen: (code) => {
        btnCreate.disabled = false;
        btnCreate.textContent = '📡 Buat Kode Ruang';
        hostBeforeCreate.style.display = 'none';
        hostAfterCreate.style.display = 'flex';
        hostRoomCodeEl.textContent = code;
        resetChatState();
        syncChatVisibility();
        broadcastHostLobbyState();
      },
      onData: (senderPeerId, msg) => handleHostIncomingMessage(senderPeerId, msg),
      onClientLeave: (leftPeerId) => {
        const idx = remoteClients.findIndex((c) => c.peerId === leftPeerId);
        if (idx !== -1) {
          const leftName = remoteClients[idx].name;
          remoteClients.splice(idx, 1);
          if (screens.setup.classList.contains('active')) {
            broadcastHostLobbyState();
          } else {
            const p = state.players.find((pl) => pl.peerId === leftPeerId);
            if (p) {
              p.peerId = NET.getMyPeerId();
              showToast(`⚠️ ${leftName} terputus, dilanjutkan oleh Host.`);
              addLog(`⚠️ <strong>${leftName}</strong> terputus dan dilanjutkan Host.`);
              updateRemoteControlsState();
            }
          }
        }
      },
      onError: (errMsg) => {
        btnCreate.disabled = false;
        btnCreate.textContent = '📡 Buat Kode Ruang';
        showRemoteError(errMsg);
        updateSetupStartButton();
      }
    });
  });

  document.getElementById('btn-copy-code').addEventListener('click', () => {
    const code = hostRoomCodeEl.textContent;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(() => showToast(`📋 Kode ${code} disalin!`));
    } else {
      showToast(`Kode ruang: ${code}`);
    }
  });

  document.getElementById('btn-close-room').addEventListener('click', () => {
    clearGameStartRetries();
    lastGameStartPayload = null;
    lastRemoteGameToken = null;
    NET.cleanup();
    remoteClients = [];
    resetChatState();
    hostBeforeCreate.style.display = 'flex';
    hostAfterCreate.style.display = 'none';
    syncChatVisibility();
    updateSetupStartButton();
  });

  document.getElementById('btn-join-room').addEventListener('click', () => {
    showRemoteError('');
    const rawCode = inputRoomCode.value;
    const btnJoin = document.getElementById('btn-join-room');
    btnJoin.disabled = true;
    btnJoin.textContent = '⏳ Menghubungkan...';

    const guestInfo = {
      name: (guestConfig.name || '').trim() || `${entityNoun()} Tamu`,
      charIndex: guestConfig.charIndex
    };

    NET.joinRoom(rawCode, guestInfo, {
      onStatus: (statusLabel) => {
        btnJoin.textContent = statusLabel;
      },
      onConnected: (code) => {
        btnJoin.disabled = false;
        btnJoin.textContent = '🔗 Gabung Ruang!';
        guestBeforeJoin.style.display = 'none';
        guestAfterJoin.style.display = 'flex';
        guestJoinedCodeEl.textContent = code;
        guestStatusText.textContent = '✅ Berhasil bergabung! Menunggu Host memulai permainan...';
        resetChatState();
        syncChatVisibility();
        updateSetupStartButton();
      },
      onData: (msg) => handleGuestIncomingMessage(msg),
      onClose: () => {
        resetChatState();
        syncChatVisibility();
        if (screens.setup.classList.contains('active')) {
          guestBeforeJoin.style.display = 'flex';
          guestAfterJoin.style.display = 'none';
          showRemoteError('Ruang ditutup oleh Host.');
          updateSetupStartButton();
        } else {
          showToast('⚠️ Koneksi ke Host terputus.');
        }
      },
      onError: (errMsg) => {
        btnJoin.disabled = false;
        btnJoin.textContent = '🔗 Gabung Ruang!';
        showRemoteError(errMsg);
        updateSetupStartButton();
      }
    });
  });

  document.getElementById('btn-leave-room').addEventListener('click', () => {
    NET.cleanup();
    resetChatState();
    guestBeforeJoin.style.display = 'flex';
    guestAfterJoin.style.display = 'none';
    syncChatVisibility();
    updateSetupStartButton();
  });

  countPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      playerCount = Number(pill.dataset.count);
      countPills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      renderPlayerConfigs();
    });
  });

  modeOptions.forEach((opt) => {
    opt.addEventListener('click', () => {
      modeOptions.forEach((o) => o.classList.remove('selected'));
      opt.classList.add('selected');
      const radio = opt.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
      if (NET.isHost()) broadcastHostLobbyState();
    });
  });

  renderPlayerConfigs();
  updateSetupStartButton();

  // ==================== RULES & INFO MODAL ====================
  function openRulesModal() {
    infoModalTitleEl.textContent = '📖 Cara Bermain SCIENOPOLY';
    infoModalBodyEl.innerHTML = `
      <div class="rule-item">
        <strong>1. Tujuan Permainan 🎯</strong><br />
        Setiap pemain mulai dari petak <strong>START</strong> dengan modal <strong>20 Poin Bintang</strong>.
        Kumpulkan poin sebanyak-banyaknya dengan menjawab misi sains dan numerasi!
      </div>
      <div class="rule-item">
        <strong>2. Lempar Dadu & Melangkah 🎲</strong><br />
        Giliran berjalan bergantian searah jarum jam. Setiap kali melewati atau berhenti di petak <strong>START 🏁</strong>,
        kamu mendapat bonus <strong>+10 Poin</strong>!
      </div>
      <div class="rule-item">
        <strong>3. Petak Sudut Spesial ⭐</strong><br />
        • <strong>+5</strong> : Langsung dapat +5 Poin!<br />
        • <strong>+10</strong> : Langsung dapat +10 Poin!<br />
        • <strong>-10</strong> : Poin berkurang 10 (bisa ditahan jika kamu punya <em>Perisai Gravitasi 🛡️</em> dari Mystery Box).
      </div>
      <div class="rule-item">
        <strong>4. Empat Jenis Kartu Misi 🃏</strong><br />
        🧪 <strong>Science Mission Card</strong> — Jawab Benar/Salah seputar gaya (+10 Poin).<br />
        🎁 <strong>Mystery Box</strong> — Buka kotak kejutan berhadiah poin, lompatan, perisai, atau lempar ulang!<br />
        🧮 <strong>Numeracy Challenge</strong> — Hitung soal cerita sains kelas 4 (+15 Poin).<br />
        🔍 <strong>Science Detective</strong> — Pecahkan kasus sains dengan petunjuk detektif (+15 Poin).
      </div>
    `;
    infoModalEl.classList.add('open');
  }

  function openDeckPreviewModal(type) {
    const meta = CARD_META[type];
    infoModalTitleEl.textContent = `${meta.icon} ${meta.title}`;
    const tips = {
      mission: 'Uji pemahamanmu tentang berbagai jenis gaya (gaya otot, gaya gesek, gaya gravitasi, gaya magnet, gaya pegas, dan listrik statis) dengan memilih Benar atau Salah. Hadiah: +10 Poin per jawaban benar!',
      mystery: 'Kotak misteri penuh kejutan! Di dalamnya ada tantangan ketik jawaban, hitung cepat, aksi peragaan, tukar posisi pion, maju bersama teman, hingga kartu kejutan poin!',
      numeracy: 'Gabungkan kemampuan berhitung kelas 4 SD dengan soal cerita tentang gaya, jarak, dan waktu. Tersedia pembahasan langkah demi langkah! Hadiah: +15 Poin per jawaban benar!',
      detective: 'Jadilah detektif cilik! Pecahkan kasus fenomena gaya di kehidupan sehari-hari. Jika bingung, kamu bisa membuka tombol Petunjuk Detektif. Hadiah: +15 Poin per jawaban benar!'
    };

    infoModalBodyEl.innerHTML = `
      <div class="preview-char-banner preview-theme-${type}">
        <img src="${meta.img}" alt="${meta.title}" />
      </div>
      <div class="rule-item">
        <strong>Misi Kartu:</strong> ${meta.subtitle}<br /><br />
        ${tips[type]}
      </div>
    `;
    infoModalEl.classList.add('open');
  }

  document.getElementById('btn-how-to-play').addEventListener('click', openRulesModal);
  document.getElementById('btn-rules-ingame').addEventListener('click', openRulesModal);
  document.getElementById('btn-close-info').addEventListener('click', () => infoModalEl.classList.remove('open'));
  document.getElementById('btn-ok-info').addEventListener('click', () => infoModalEl.classList.remove('open'));

  document.querySelectorAll('.legend-card').forEach((cardBtn) => {
    cardBtn.addEventListener('click', () => {
      openDeckPreviewModal(cardBtn.dataset.inspect);
    });
  });

  // ==================== BOARD RENDERING ====================
  function buildBoard() {
    // Keep the .board-center element and remove old tiles
    const centerEl = boardEl.querySelector('.board-center');
    boardEl.innerHTML = '';
    boardEl.appendChild(centerEl);

    BOARD_TILES.forEach((tile) => {
      const tileEl = document.createElement('div');
      tileEl.className = `board-tile tile-${tile.type}`;
      tileEl.dataset.index = tile.index;
      tileEl.style.gridRow = tile.row;
      tileEl.style.gridColumn = tile.col;

      if (tile.number !== null) {
        const meta = CARD_META[tile.type];
        tileEl.innerHTML = `
          <span class="tile-num">${tile.number}</span>
          <img class="tile-icon-img" src="${meta.iconImg}" alt="${meta.title}" />
          <div class="tile-pawns" id="tile-pawns-${tile.index}"></div>
        `;
      } else {
        tileEl.innerHTML = `
          <span class="tile-icon">${tile.icon}</span>
          <span class="tile-corner-label">${tile.label}</span>
          <div class="tile-pawns" id="tile-pawns-${tile.index}"></div>
        `;
      }

      boardEl.appendChild(tileEl);
    });
  }

  function renderPawns() {
    document.querySelectorAll('.tile-pawns').forEach((el) => {
      el.innerHTML = '';
    });

    state.players.forEach((p, idx) => {
      const container = document.getElementById(`tile-pawns-${p.pos}`);
      if (!container) return;
      const pawn = document.createElement('div');
      pawn.className = 'pawn-token';
      if (idx === state.currentPlayerIndex) {
        pawn.classList.add('pawn-current');
      }
      pawn.dataset.pindex = idx;
      pawn.title = `${p.name} (${p.points} Poin)`;
      pawn.innerHTML = `<img src="${p.char.img}" alt="${p.name}" />`;
      container.appendChild(pawn);
    });
  }

  function renderHud() {
    playersHudEl.innerHTML = '';
    state.players.forEach((p, idx) => {
      const card = document.createElement('div');
      card.className = 'player-hud-card';
      if (idx === state.currentPlayerIndex) card.classList.add('active-turn');
      card.dataset.pindex = idx;

      card.innerHTML = `
        <div class="hud-avatar">
          <img src="${p.char.img}" alt="${p.char.name}" />
        </div>
        <div>
          <div class="hud-name-row">
            <span class="hud-name">${p.name}</span>
            ${p.isBot ? '<span class="hud-badge">BOT</span>' : ''}
            ${p.shield ? '<span class="hud-shield">🛡️ Perisai</span>' : ''}
            ${p.skipTurns > 0 ? `<span class="hud-skip">⏳ Lewat ${p.skipTurns}x</span>` : ''}
          </div>
          <div class="hud-sub">Petak ${p.pos === 0 ? 'START' : p.pos} • Putaran ${p.laps}</div>
        </div>
        <div class="hud-score-box">
          <div class="hud-score">${p.points}</div>
          <div class="hud-score-label">POIN</div>
        </div>
      `;
      playersHudEl.appendChild(card);
    });

    const active = state.players[state.currentPlayerIndex];
    spotlightAvatarEl.innerHTML = `<img src="${active.char.img}" alt="${active.name}" />`;
    spotlightAvatarEl.style.borderColor = active.char.color;
    spotlightNameEl.textContent = active.name + (active.isBot ? ' (Bot)' : '');

    const currentRound = Math.floor(state.totalTurnsCompleted / state.players.length) + 1;
    turnCounterBadgeEl.textContent = `Giliran #${state.totalTurnsCompleted + 1}`;
    const roomPrefix = NET.isRemote() ? `Ruang ${NET.getRoomCode()} • ` : '';

    if (state.mode === 'target-100') {
      progressPillEl.textContent = `${roomPrefix}Putaran ${currentRound} • Target 100 Poin`;
    } else if (state.mode === 'rounds-8') {
      progressPillEl.textContent = `${roomPrefix}Putaran ${Math.min(currentRound, 8)} / 8`;
    } else {
      progressPillEl.textContent = `${roomPrefix}Putaran ${Math.min(currentRound, 12)} / 12`;
    }
  }

  function highlightTile(index) {
    document.querySelectorAll('.board-tile.tile-active-land').forEach((el) => el.classList.remove('tile-active-land'));
    const tile = boardEl.querySelector(`.board-tile[data-index="${index}"]`);
    if (tile) tile.classList.add('tile-active-land');
  }

  function isMyTurn() {
    if (!NET.isRemote()) return true;
    const active = state.players[state.currentPlayerIndex];
    if (!active) return false;
    if (NET.isHost()) {
      return active.peerId === NET.getMyPeerId() || active.isBot;
    }
    return active.peerId === NET.getMyPeerId();
  }

  function updateRemoteControlsState() {
    const endBtn = document.getElementById('btn-end-game');
    if (endBtn) {
      endBtn.innerHTML = NET.isGuest() ? '🚪 <span>Keluar</span>' : '🏁 <span>Selesai</span>';
    }
    const active = state.players[state.currentPlayerIndex];
    if (NET.isRemote() && !isMyTurn()) {
      btnRollDice.disabled = true;
      btnRollDice.textContent = `⏳ Giliran ${active ? active.name : '...'}`;
    } else {
      btnRollDice.textContent = '🎲 Lempar Dadu!';
      btnRollDice.disabled = state.isAnimating || Boolean(active && active.isBot);
    }
    syncChatVisibility();
  }

  // ==================== REMOTE CHAT SYSTEM ====================
  const remoteLobbyChatEl = document.getElementById('remote-lobby-chat');
  const lobbyChatListEl = document.getElementById('lobby-chat-list');
  const lobbyChatForm = document.getElementById('lobby-chat-form');
  const lobbyChatInput = document.getElementById('lobby-chat-input');

  const tabBtnLog = document.getElementById('tab-btn-log');
  const tabBtnChat = document.getElementById('tab-btn-chat');
  const sidebarChatPanel = document.getElementById('sidebar-chat-panel');
  const gameChatListEl = document.getElementById('game-chat-list');
  const gameChatForm = document.getElementById('game-chat-form');
  const gameChatInput = document.getElementById('game-chat-input');
  const chatUnreadBadgeEl = document.getElementById('chat-unread-badge');

  const floatingChatBtn = document.getElementById('floating-chat-btn');
  const floatingChatBadgeEl = document.getElementById('floating-chat-badge');
  const mobileChatDrawer = document.getElementById('mobile-chat-drawer');
  const drawerChatListEl = document.getElementById('drawer-chat-list');
  const drawerChatForm = document.getElementById('drawer-chat-form');
  const drawerChatInput = document.getElementById('drawer-chat-input');
  const btnCloseChatDrawer = document.getElementById('btn-close-chat-drawer');

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatNowTime() {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  function updateUnreadBadges() {
    const show = unreadChatCount > 0;
    const label = unreadChatCount > 9 ? '9+' : String(unreadChatCount);
    [chatUnreadBadgeEl, floatingChatBadgeEl].forEach((badge) => {
      if (!badge) return;
      badge.style.display = show ? 'inline-flex' : 'none';
      badge.textContent = label;
    });
  }

  function renderChatLists() {
    const myId = NET.getMyPeerId();
    const html =
      chatMessages.length === 0
        ? '<div class="chat-empty-hint">Belum ada pesan. Sapa temanmu di ruang!</div>'
        : chatMessages
            .map((m) => {
              const isMe = m.senderPeerId && m.senderPeerId === myId;
              const ch = CHARACTERS[m.charIndex] || CHARACTERS[0];
              return `
                <div class="chat-bubble-row ${isMe ? 'is-me' : ''}">
                  <img class="chat-avatar" src="${ch.img}" alt="${escapeHtml(m.senderName)}" />
                  <div class="chat-bubble">
                    <div class="chat-meta">
                      <strong>${escapeHtml(m.senderName)}</strong>
                      <span>${escapeHtml(m.time || '')}</span>
                    </div>
                    <div>${escapeHtml(m.text)}</div>
                  </div>
                </div>
              `;
            })
            .join('');

    [lobbyChatListEl, gameChatListEl, drawerChatListEl].forEach((listEl) => {
      if (!listEl) return;
      listEl.innerHTML = html;
      listEl.scrollTop = listEl.scrollHeight;
    });
  }

  function syncChatVisibility() {
    const isRemote = NET.isRemote();
    if (remoteLobbyChatEl) {
      remoteLobbyChatEl.style.display = isRemote ? 'flex' : 'none';
    }
    if (tabBtnChat) {
      tabBtnChat.style.display = isRemote ? 'inline-flex' : 'none';
    }
    if (!isRemote && sidebarTab === 'chat') {
      switchSidebarTab('log');
    }
    if (floatingChatBtn) {
      const inGame = screens.game.classList.contains('active');
      floatingChatBtn.classList.toggle('remote-visible', isRemote && inGame);
    }
    if (!isRemote && mobileChatDrawer) {
      mobileChatDrawer.classList.remove('open');
      drawerOpen = false;
    }
  }

  function switchSidebarTab(tab) {
    sidebarTab = tab;
    if (tabBtnLog) tabBtnLog.classList.toggle('active', tab === 'log');
    if (tabBtnChat) tabBtnChat.classList.toggle('active', tab === 'chat');
    if (activityLogEl) activityLogEl.style.display = tab === 'log' ? 'grid' : 'none';
    if (sidebarChatPanel) sidebarChatPanel.style.display = tab === 'chat' ? 'flex' : 'none';
    if (tab === 'chat') {
      unreadChatCount = 0;
      updateUnreadBadges();
      renderChatLists();
    }
  }

  function resetChatState() {
    chatMessages = [];
    unreadChatCount = 0;
    drawerOpen = false;
    if (mobileChatDrawer) mobileChatDrawer.classList.remove('open');
    switchSidebarTab('log');
    updateUnreadBadges();
    renderChatLists();
  }

  function mergeChatHistory(historyArr) {
    if (!Array.isArray(historyArr) || historyArr.length === 0) return;
    let added = false;
    historyArr.forEach((m) => {
      if (!m || !m.text) return;
      const exists = m.id
        ? chatMessages.some((ex) => ex.id === m.id)
        : chatMessages.some(
            (ex) => ex.senderPeerId === m.senderPeerId && ex.time === m.time && ex.text === m.text
          );
      if (!exists) {
        chatMessages.push(m);
        added = true;
      }
    });
    if (added) {
      if (chatMessages.length > 50) chatMessages = chatMessages.slice(-50);
      renderChatLists();
    }
  }

  function appendChatMessage(chatMsg) {
    if (!chatMsg || !chatMsg.text) return;
    if (chatMsg.id && chatMessages.some((ex) => ex.id === chatMsg.id)) return;
    chatMessages.push(chatMsg);
    if (chatMessages.length > 50) {
      chatMessages = chatMessages.slice(-50);
    }

    const isFromOther = chatMsg.senderPeerId !== NET.getMyPeerId();
    if (isFromOther) {
      SOUND.chatPop();
      const inGame = screens.game.classList.contains('active');
      const desktopChatVisible = window.innerWidth > 1120 && sidebarTab === 'chat';
      if (inGame && !desktopChatVisible && !drawerOpen) {
        unreadChatCount += 1;
        updateUnreadBadges();
        showToast(`💬 ${chatMsg.senderName}: ${chatMsg.text.slice(0, 42)}`, 2400);
      }
    }

    renderChatLists();
  }

  function sendChatMessage(rawText) {
    if (!NET.isRemote()) return;
    const text = (rawText || '').trim().slice(0, 120);
    if (!text) return;

    if (NET.isGuest()) {
      NET.sendToHost({
        type: 'ACTION_CHAT',
        payload: {
          text,
          senderName: (guestConfig.name || '').trim() || `${entityNoun()} Tamu`,
          charIndex: guestConfig.charIndex
        }
      });
      return;
    }

    if (NET.isHost()) {
      const hostPlayer = state.players.find((p) => p.peerId === NET.getMyPeerId());
      const chatMsg = {
        id: `${NET.getMyPeerId()}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        senderPeerId: NET.getMyPeerId(),
        senderName: hostPlayer ? hostPlayer.name : (hostConfig.name || '').trim() || `${entityNoun()} 1`,
        charIndex: hostPlayer ? hostPlayer.charIndex : hostConfig.charIndex,
        text,
        time: formatNowTime()
      };
      appendChatMessage(chatMsg);
      NET.broadcast({ type: 'EVENT_CHAT', payload: chatMsg });
    }
  }

  if (tabBtnLog) tabBtnLog.addEventListener('click', () => switchSidebarTab('log'));
  if (tabBtnChat) tabBtnChat.addEventListener('click', () => switchSidebarTab('chat'));

  if (floatingChatBtn) {
    floatingChatBtn.addEventListener('click', () => {
      drawerOpen = true;
      unreadChatCount = 0;
      updateUnreadBadges();
      renderChatLists();
      mobileChatDrawer.classList.add('open');
      drawerChatInput.focus();
    });
  }

  if (btnCloseChatDrawer) {
    btnCloseChatDrawer.addEventListener('click', () => {
      drawerOpen = false;
      mobileChatDrawer.classList.remove('open');
    });
  }

  if (mobileChatDrawer) {
    mobileChatDrawer.addEventListener('click', (e) => {
      if (e.target === mobileChatDrawer) {
        drawerOpen = false;
        mobileChatDrawer.classList.remove('open');
      }
    });
  }

  [
    { form: lobbyChatForm, input: lobbyChatInput },
    { form: gameChatForm, input: gameChatInput },
    { form: drawerChatForm, input: drawerChatInput }
  ].forEach(({ form, input }) => {
    if (!form || !input) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      sendChatMessage(input.value);
      input.value = '';
    });
  });

  document.querySelectorAll('.chat-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      sendChatMessage(chip.dataset.chat || chip.textContent);
    });
  });

  renderChatLists();

  function handleHostIncomingMessage(senderPeerId, msg) {
    if (!msg || !msg.type) return;
    if (msg.type === 'HELLO') {
      if (!screens.setup.classList.contains('active')) {
        const knownInGame =
          state.players.some((p) => p.peerId === senderPeerId) ||
          remoteClients.some((c) => c.peerId === senderPeerId);
        if (knownInGame && lastGameStartPayload) {
          NET.sendToPeer(senderPeerId, { type: 'GAME_START', payload: lastGameStartPayload });
          NET.sendToPeer(senderPeerId, {
            type: 'STATE_SYNC',
            payload: {
              currentPlayerIndex: state.currentPlayerIndex,
              totalTurnsCompleted: state.totalTurnsCompleted,
              pendingExtraTurn: state.pendingExtraTurn,
              players: state.players.map((p) => ({
                pos: p.pos,
                points: p.points,
                laps: p.laps,
                shield: p.shield,
                skipTurns: p.skipTurns,
                missionsDone: p.missionsDone,
                missionsCorrect: p.missionsCorrect
              }))
            }
          });
          return;
        }
        NET.sendToPeer(senderPeerId, { type: 'ROOM_FULL' });
        return;
      }
      const existing = remoteClients.find((c) => c.peerId === senderPeerId);
      const safeName = ((msg.payload && msg.payload.name) || '').trim() || `${entityNoun()} Tamu`;
      const safeChar = Number(msg.payload && msg.payload.charIndex) || 0;
      if (existing) {
        existing.name = safeName;
        existing.charIndex = safeChar % CHARACTERS.length;
      } else {
        if (remoteClients.length >= 3) {
          NET.sendToPeer(senderPeerId, { type: 'ROOM_FULL' });
          return;
        }
        remoteClients.push({
          peerId: senderPeerId,
          name: safeName,
          charIndex: safeChar % CHARACTERS.length
        });
      }
      broadcastHostLobbyState();
      return;
    }

    if (msg.type === 'ACK_GAME_START') {
      unackedGameStartPeers.delete(senderPeerId);
      if (unackedGameStartPeers.size === 0) {
        clearInterval(gameStartRetryTimer);
        gameStartRetryTimer = null;
      }
      return;
    }

    if (msg.type === 'ACTION_ROLL') {
      const active = state.players[state.currentPlayerIndex];
      if (!active || active.peerId !== senderPeerId || state.isAnimating) return;
      const roll = Math.floor(Math.random() * 6) + 1;
      NET.broadcast({ type: 'EVENT_ROLL', roll });
      executeDiceRoll(roll);
      return;
    }

    if (msg.type === 'ACTION_CARD') {
      const active = state.players[state.currentPlayerIndex];
      if (!active || active.peerId !== senderPeerId || !activeCardHandlers) return;
      NET.broadcast({ type: 'EVENT_CARD', payload: msg.payload });
      activeCardHandlers.applyAction(msg.payload);
      return;
    }

    if (msg.type === 'ACTION_CHAT') {
      const text = ((msg.payload && msg.payload.text) || '').trim().slice(0, 120);
      if (!text) return;
      const inGamePlayer = state.players.find((p) => p.peerId === senderPeerId);
      const lobbyClient = remoteClients.find((c) => c.peerId === senderPeerId);
      const fallbackName = (msg.payload && msg.payload.senderName) || `${entityNoun()} Tamu`;
      const fallbackChar = Number(msg.payload && msg.payload.charIndex) || 0;
      const chatMsg = {
        id: `${senderPeerId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        senderPeerId,
        senderName: inGamePlayer ? inGamePlayer.name : (lobbyClient ? lobbyClient.name : fallbackName),
        charIndex: inGamePlayer ? inGamePlayer.charIndex : (lobbyClient ? lobbyClient.charIndex : fallbackChar),
        text,
        time: formatNowTime()
      };
      appendChatMessage(chatMsg);
      NET.broadcast({ type: 'EVENT_CHAT', payload: chatMsg });
    }
  }

  function handleGuestIncomingMessage(msg) {
    if (!msg || !msg.type) return;
    if (msg.type === 'ROOM_FULL') {
      NET.cleanup();
      guestBeforeJoin.style.display = 'flex';
      guestAfterJoin.style.display = 'none';
      showRemoteError('Ruang sudah penuh atau permainan sudah dimulai.');
      updateSetupStartButton();
      return;
    }

    if (msg.type === 'ROOM_STATE') {
      const payload = msg.payload || {};
      guestRoomRoster = payload.roster || [];
      guestRoomMeta = {
        gameMode: payload.gameMode || 'target-100',
        participantType: payload.participantType || 'team'
      };
      participantType = guestRoomMeta.participantType;
      btnTypeTeam.classList.toggle('active', participantType === 'team');
      btnTypeSolo.classList.toggle('active', participantType === 'solo');
      mergeChatHistory(payload.chatHistory);
      renderSetupLabels();
      renderLobbyRoster(guestLobbyRoster, guestRoomRoster, 4);
      updateSetupStartButton();
      return;
    }

    if (msg.type === 'GAME_START') {
      const payload = msg.payload;
      if (!payload) return;
      NET.sendToHost({ type: 'ACK_GAME_START', gameToken: payload.gameToken });
      if (payload.gameToken && payload.gameToken === lastRemoteGameToken && screens.game.classList.contains('active')) {
        mergeChatHistory(payload.chatHistory);
        return;
      }
      lastRemoteGameToken = payload.gameToken || null;
      participantType = payload.participantType || 'team';
      state.gameId += 1;
      state.mode = payload.mode;
      state.currentPlayerIndex = 0;
      state.totalTurnsCompleted = 0;
      state.isAnimating = false;
      state.pendingExtraTurn = false;
      state.players = payload.players.map((p) => ({
        ...p,
        char: CHARACTERS[p.charIndex] || CHARACTERS[0]
      }));

      activityLogEl.innerHTML = '';
      cardModalEl.classList.remove('open');
      mergeChatHistory(payload.chatHistory);
      buildBoard();
      renderPawns();
      renderHud();
      highlightTile(0);

      addLog(`🌐 <strong>Terhubung ke Ruang ${NET.getRoomCode()}!</strong> Semua mulai di START dengan 20 Poin.`);
      centerMsgEl.textContent = isMyTurn() ? 'Tekan Lempar Dadu untuk mulai!' : `Menunggu ${state.players[0].name}...`;
      diceCubeEl.dataset.face = '1';
      showScreen('game');
      updateRemoteControlsState();
      return;
    }

    if (msg.type === 'EVENT_ROLL') {
      executeDiceRoll(msg.roll);
      return;
    }

    if (msg.type === 'EVENT_OPEN_CARD') {
      const player = state.players[state.currentPlayerIndex];
      const tile = BOARD_TILES[msg.tileIndex];
      if (player && tile && msg.card) {
        openMissionModal(player, tile, state.gameId, msg.card);
      }
      return;
    }

    if (msg.type === 'EVENT_CARD') {
      if (activeCardHandlers) {
        activeCardHandlers.applyAction(msg.payload);
      }
      return;
    }

    if (msg.type === 'STATE_SYNC') {
      const snap = msg.payload;
      if (!snap) return;
      state.currentPlayerIndex = snap.currentPlayerIndex;
      state.totalTurnsCompleted = snap.totalTurnsCompleted;
      state.pendingExtraTurn = snap.pendingExtraTurn;
      state.isAnimating = false;
      snap.players.forEach((sp, i) => {
        if (state.players[i]) {
          Object.assign(state.players[i], sp);
        }
      });
      renderPawns();
      renderHud();
      highlightTile(state.players[state.currentPlayerIndex].pos);
      updateRemoteControlsState();
      return;
    }

    if (msg.type === 'EVENT_CHAT') {
      appendChatMessage(msg.payload);
      return;
    }

    if (msg.type === 'EVENT_VICTORY') {
      showVictoryScreen();
    }
  }

  // ==================== START GAME ====================
  function startNewGame() {
    if (playMode === 'remote' && NET.isGuest()) return;

    const selectedMode = document.querySelector('input[name="game-mode"]:checked')?.value || 'target-100';
    state.gameId += 1;
    state.mode = selectedMode;
    state.currentPlayerIndex = 0;
    state.totalTurnsCompleted = 0;
    state.isAnimating = false;
    state.pendingExtraTurn = false;
    state.deckQueues = {
      mission: shuffleArray(DECKS.mission),
      mystery: shuffleArray(DECKS.mystery),
      numeracy: shuffleArray(DECKS.numeracy),
      detective: shuffleArray(DECKS.detective)
    };

    state.players = [];
    if (playMode === 'remote' && NET.isHost()) {
      const roster = buildHostRosterArray();
      roster.forEach((entry, i) => {
        state.players.push({
          id: i,
          name: entry.name,
          charIndex: entry.charIndex,
          char: CHARACTERS[entry.charIndex] || CHARACTERS[0],
          isBot: entry.isBot,
          peerId: entry.peerId,
          pos: 0,
          points: 20,
          laps: 1,
          shield: false,
          skipTurns: 0,
          missionsDone: 0,
          missionsCorrect: 0
        });
      });

      NET.broadcast({
        type: 'GAME_START',
        payload: (lastGameStartPayload = {
          gameToken: `${Date.now()}-${state.gameId}`,
          mode: state.mode,
          participantType,
          players: state.players.map(({ char, ...rest }) => rest),
          chatHistory: chatMessages.slice(-30)
        })
      });

      clearGameStartRetries();
      remoteClients.forEach((c) => unackedGameStartPeers.add(c.peerId));
      let retryCount = 0;
      gameStartRetryTimer = setInterval(() => {
        retryCount += 1;
        if (!NET.isHost() || unackedGameStartPeers.size === 0 || retryCount > 5) {
          clearInterval(gameStartRetryTimer);
          gameStartRetryTimer = null;
          return;
        }
        unackedGameStartPeers.forEach((pid) => {
          NET.sendToPeer(pid, { type: 'GAME_START', payload: lastGameStartPayload });
        });
      }, 900);
    } else {
      for (let i = 0; i < playerCount; i++) {
        const cfg = setupConfigs[i];
        const cleanName = (cfg.name || '').trim() || `${entityNoun()} ${i + 1}`;
        state.players.push({
          id: i,
          name: cleanName,
          charIndex: cfg.charIndex,
          char: CHARACTERS[cfg.charIndex],
          isBot: cfg.isBot,
          peerId: null,
          pos: 0,
          points: 20,
          laps: 1,
          shield: false,
          skipTurns: 0,
          missionsDone: 0,
          missionsCorrect: 0
        });
      }
    }

    activityLogEl.innerHTML = '';
    buildBoard();
    renderPawns();
    renderHud();
    highlightTile(0);

    addLog(`🚀 <strong>Petualangan dimulai!</strong> Semua ${state.players.length} ${entityNoun().toLowerCase()} mulai di START dengan 20 Poin.`);
    centerMsgEl.textContent = isMyTurn() ? 'Tekan Lempar Dadu untuk mulai!' : `Menunggu ${state.players[0].name}...`;
    diceCubeEl.dataset.face = '1';

    showScreen('game');
    updateRemoteControlsState();
    maybeTriggerBotTurn();
  }

  document.getElementById('btn-start-game').addEventListener('click', startNewGame);

  // ==================== TURN & MOVEMENT ====================
  function handleDiceRoll() {
    if (state.isAnimating || !isMyTurn()) return;
    if (NET.isGuest()) {
      btnRollDice.disabled = true;
      NET.sendToHost({ type: 'ACTION_ROLL' });
      return;
    }
    const roll = Math.floor(Math.random() * 6) + 1;
    if (NET.isHost()) {
      NET.broadcast({ type: 'EVENT_ROLL', roll });
    }
    executeDiceRoll(roll);
  }

  async function executeDiceRoll(roll) {
    if (state.isAnimating) return;
    const activeGameId = state.gameId;
    state.isAnimating = true;
    btnRollDice.disabled = true;

    const player = state.players[state.currentPlayerIndex];
    centerMsgEl.textContent = '🎲 Sedang mengocok dadu...';

    diceCubeEl.classList.add('rolling');
    for (let t = 0; t < 6; t++) {
      SOUND.diceTick();
      await sleep(110);
      if (state.gameId !== activeGameId) return;
    }

    diceCubeEl.classList.remove('rolling');
    diceCubeEl.dataset.face = String(roll);
    centerMsgEl.textContent = `✨ Dadu ${roll} • Melangkah ${roll} petak`;

    await sleep(450);
    if (state.gameId !== activeGameId) return;

    await movePlayerSteps(player, roll, activeGameId, true);
    if (state.gameId !== activeGameId) return;

    await resolveTileLanding(player, activeGameId, true);
  }

  async function movePlayerSteps(player, steps, activeGameId, awardStartBonus = true) {
    const totalTiles = BOARD_TILES.length;
    const direction = steps >= 0 ? 1 : -1;
    const absSteps = Math.abs(steps);

    for (let s = 0; s < absSteps; s++) {
      player.pos = (player.pos + direction + totalTiles) % totalTiles;
      SOUND.hop(s);
      renderPawns();
      highlightTile(player.pos);

      if (awardStartBonus && direction > 0 && player.pos === 0) {
        player.points += 10;
        player.laps += 1;
        SOUND.bonus();
        showToast(`🏁 ${player.name} melewati START! +10 Poin Bonus!`);
        addLog(`🏁 <strong>${player.name}</strong> melewati START dan mendapat <strong>+10 Poin</strong>!`);
        renderHud();
      }

      await sleep(240);
      if (state.gameId !== activeGameId) return;
    }
    renderHud();
  }

  async function resolveTileLanding(player, activeGameId, allowCards = true) {
    const tile = BOARD_TILES[player.pos];

    if (tile.type === 'start') {
      showToast(`🏁 ${player.name} mendarat tepat di START!`);
      centerMsgEl.innerHTML = `🏁 <strong>${player.name}</strong> beristirahat sejenak di petak START.`;
      await sleep(900);
      if (state.gameId !== activeGameId) return;
      finishTurn();
      return;
    }

    if (tile.type === 'plus5' || tile.type === 'plus10') {
      const bonus = tile.type === 'plus5' ? 5 : 10;
      player.points += bonus;
      SOUND.bonus();
      if (bonus === 10) launchConfetti(45);
      showToast(`⭐ Hebat! ${player.name} mendapat bonus +${bonus} Poin!`);
      addLog(`⭐ <strong>${player.name}</strong> mendarat di petak <strong>+${bonus}</strong>!`);
      centerMsgEl.innerHTML = `⭐ <strong>${player.name}</strong> mendapat bonus <strong>+${bonus} Poin</strong>!`;
      renderHud();
      await sleep(1100);
      if (state.gameId !== activeGameId) return;
      finishTurn();
      return;
    }

    if (tile.type === 'minus10') {
      if (player.shield) {
        player.shield = false;
        SOUND.bonus();
        showToast(`🛡️ Perisai Gravitasi melindungi ${player.name} dari -10 Poin!`);
        addLog(`🛡️ Perisai Gravitasi menyelamatkan <strong>${player.name}</strong> di petak -10!`);
        centerMsgEl.innerHTML = `🛡️ <strong>${player.name}</strong> terlindungi oleh Perisai Gravitasi!`;
      } else {
        const lost = Math.min(player.points, 10);
        player.points = Math.max(0, player.points - 10);
        SOUND.wrong();
        showToast(`💫 Ups! ${player.name} terkena potongan -${lost} Poin.`);
        addLog(`💫 <strong>${player.name}</strong> mendarat di -10 dan kehilangan <strong>${lost} Poin</strong>.`);
        centerMsgEl.innerHTML = `💫 <strong>${player.name}</strong> kehilangan ${lost} Poin di petak tantangan!`;
      }
      renderHud();
      await sleep(1100);
      if (state.gameId !== activeGameId) return;
      finishTurn();
      return;
    }

    // 4 Card Tiles
    if (allowCards && ['mission', 'mystery', 'numeracy', 'detective'].includes(tile.type)) {
      if (NET.isGuest()) {
        // Guest waits for authoritative card drawn by Host
        return;
      }
      const card = drawCardFromDeck(tile.type);
      if (NET.isHost()) {
        NET.broadcast({ type: 'EVENT_OPEN_CARD', tileIndex: player.pos, card });
      }
      openMissionModal(player, tile, activeGameId, card);
    } else {
      finishTurn();
    }
  }

  function dispatchCardAction(payload) {
    if (!isMyTurn() || !activeCardHandlers) return;
    if (NET.isGuest()) {
      NET.sendToHost({ type: 'ACTION_CARD', payload });
      return;
    }
    if (NET.isHost()) {
      NET.broadcast({ type: 'EVENT_CARD', payload });
    }
    activeCardHandlers.applyAction(payload);
  }

  function appendWaitNoteIfSpectator(containerEl, player) {
    if (!NET.isRemote() || isMyTurn()) return;
    const note = document.createElement('div');
    note.className = 'remote-wait-note';
    note.textContent = `⏳ Menunggu ${player.name} menyelesaikan misi...`;
    containerEl.appendChild(note);
  }

  // ==================== MISSION CARD MODAL ====================
  function openMissionModal(player, tile, activeGameId, forcedCard = null) {
    const type = tile.type;
    const meta = CARD_META[type];
    const card = forcedCard || drawCardFromDeck(type);
    activeCardHandlers = null;

    SOUND.cardOpen();

    const heroBannerEl = document.getElementById('modal-hero-banner');
    heroBannerEl.className = `modal-hero-banner theme-${type}`;
    modalHeroImgEl.src = meta.img;
    modalTileBadgeEl.textContent = `Petak #${tile.number}`;
    modalCardTitleEl.textContent = meta.title;
    modalCardSubtitleEl.textContent = meta.subtitle;
    modalPlayerNameEl.textContent = player.name;
    modalRewardTagEl.textContent = type === 'mystery' ? 'Kejutan Misterius! 🎁' : `Hadiah: +${meta.reward} Poin`;

    modalContentAreaEl.innerHTML = '';

    if (type === 'mission') {
      renderScienceMissionCard(player, card, meta.reward, activeGameId);
    } else if (type === 'mystery') {
      renderMysteryBoxCard(player, card, activeGameId);
    } else if (type === 'numeracy' || type === 'detective') {
      renderMultipleChoiceCard(player, type, card, meta.reward, activeGameId);
    }

    cardModalEl.classList.add('open');
  }

  function renderScienceMissionCard(player, card, reward, activeGameId) {
    const canAct = isMyTurn();
    modalContentAreaEl.innerHTML = `
      <div class="question-box">“${card.statement}”</div>
      <div class="tf-grid">
        <button type="button" class="choice-btn tf-true" data-ans="true" ${canAct ? '' : 'disabled'}>✅ BENAR</button>
        <button type="button" class="choice-btn tf-false" data-ans="false" ${canAct ? '' : 'disabled'}>❌ SALAH</button>
      </div>
      <div id="modal-feedback-slot"></div>
    `;
    appendWaitNoteIfSpectator(modalContentAreaEl, player);

    const buttons = modalContentAreaEl.querySelectorAll('.choice-btn');
    let answered = false;
    let continued = false;

    const applyTrueFalse = (chosenBool) => {
      if (answered || state.gameId !== activeGameId) return;
      answered = true;
      buttons.forEach((b) => (b.disabled = true));
      modalContentAreaEl.querySelectorAll('.remote-wait-note').forEach((n) => n.remove());

      const isCorrect = chosenBool === card.answer;
      player.missionsDone += 1;

      buttons.forEach((b) => {
        const val = b.dataset.ans === 'true';
        if (val === card.answer) b.classList.add('correct');
        else if (val === chosenBool && !isCorrect) b.classList.add('wrong');
      });

      if (isCorrect) {
        player.points += reward;
        player.missionsCorrect += 1;
        SOUND.correct();
        launchConfetti(35);
        addLog(`🧪 <strong>${player.name}</strong> menjawab BENAR di Science Mission (+${reward} Poin)!`);
      } else {
        SOUND.wrong();
        addLog(`🧪 <strong>${player.name}</strong> belajar hal baru di Science Mission.`);
      }
      renderHud();

      const slot = document.getElementById('modal-feedback-slot');
      slot.innerHTML = `
        <div class="feedback-panel ${isCorrect ? 'success' : 'fail'}">
          <div class="feedback-title">${isCorrect ? `🎉 Keren! +${reward} Poin Bintang!` : '💡 Hampir tepat! Ayo simak penjelasannya:'}</div>
          <div class="feedback-explain">${card.explanation}</div>
          <button type="button" class="btn btn-primary" id="btn-modal-continue" ${canAct ? '' : 'disabled'}>
            ${canAct ? 'Lanjutkan Permainan ➡️' : `⏳ Menunggu ${player.name}...`}
          </button>
        </div>
      `;

      const continueBtn = document.getElementById('btn-modal-continue');
      continueBtn.addEventListener('click', () => dispatchCardAction({ action: 'CLOSE_CONTINUE' }));

      if (player.isBot && !NET.isGuest()) {
        setTimeout(() => {
          if (state.gameId === activeGameId && cardModalEl.classList.contains('open')) {
            dispatchCardAction({ action: 'CLOSE_CONTINUE' });
          }
        }, 1400);
      }
    };

    activeCardHandlers = {
      applyAction: (payload) => {
        if (!payload) return;
        if (payload.action === 'TF_ANSWER') applyTrueFalse(payload.chosenBool);
        else if (payload.action === 'CLOSE_CONTINUE' && !continued) {
          continued = true;
          closeModalAndEndTurn();
        }
      }
    };

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!canAct) return;
        buttons.forEach((b) => (b.disabled = true));
        dispatchCardAction({ action: 'TF_ANSWER', chosenBool: btn.dataset.ans === 'true' });
      });
    });

    if (player.isBot && !NET.isGuest()) {
      setTimeout(() => {
        if (state.gameId !== activeGameId) return;
        const botRight = Math.random() < 0.72;
        dispatchCardAction({ action: 'TF_ANSWER', chosenBool: botRight ? card.answer : !card.answer });
      }, 1100);
    }
  }

  function renderMultipleChoiceCard(player, type, card, reward, activeGameId) {
    const canAct = isMyTurn();
    const letters = ['A', 'B', 'C', 'D'];
    const hintHtml = card.hint
      ? `<div class="hint-row">
           <button type="button" class="hint-btn" id="btn-show-hint" ${canAct ? '' : 'disabled'}>💡 Lihat Petunjuk Detektif</button>
           <div class="hint-text" id="hint-text" style="display:none;">${card.hint}</div>
         </div>`
      : '';

    modalContentAreaEl.innerHTML = `
      <div class="question-box">${card.question}</div>
      ${hintHtml}
      <div class="choices-list">
        ${card.options
          .map(
            (opt, idx) => `
          <button type="button" class="choice-btn" data-idx="${idx}" ${canAct ? '' : 'disabled'}>
            <span class="choice-letter">${letters[idx]}</span>
            <span>${opt}</span>
          </button>
        `
          )
          .join('')}
      </div>
      <div id="modal-feedback-slot"></div>
    `;
    appendWaitNoteIfSpectator(modalContentAreaEl, player);

    const hintBtn = document.getElementById('btn-show-hint');
    if (hintBtn) {
      hintBtn.addEventListener('click', () => {
        document.getElementById('hint-text').style.display = 'block';
        hintBtn.style.display = 'none';
      });
    }

    const buttons = modalContentAreaEl.querySelectorAll('.choice-btn');
    let answered = false;
    let continued = false;

    const applyChoice = (chosenIdx) => {
      if (answered || state.gameId !== activeGameId) return;
      answered = true;
      buttons.forEach((b) => (b.disabled = true));
      modalContentAreaEl.querySelectorAll('.remote-wait-note').forEach((n) => n.remove());

      const isCorrect = chosenIdx === card.correctIndex;
      player.missionsDone += 1;

      buttons.forEach((b) => {
        const idx = Number(b.dataset.idx);
        if (idx === card.correctIndex) b.classList.add('correct');
        else if (idx === chosenIdx && !isCorrect) b.classList.add('wrong');
      });

      const icon = type === 'numeracy' ? '🧮' : '🔍';
      const label = type === 'numeracy' ? 'Numeracy Challenge' : 'Science Detective';

      if (isCorrect) {
        player.points += reward;
        player.missionsCorrect += 1;
        SOUND.correct();
        launchConfetti(40);
        addLog(`${icon} <strong>${player.name}</strong> berhasil di ${label} (+${reward} Poin)!`);
      } else {
        SOUND.wrong();
        addLog(`${icon} <strong>${player.name}</strong> membaca pembahasan ${label}.`);
      }
      renderHud();

      const slot = document.getElementById('modal-feedback-slot');
      slot.innerHTML = `
        <div class="feedback-panel ${isCorrect ? 'success' : 'fail'}">
          <div class="feedback-title">${isCorrect ? `🌟 Hebat Sekali! +${reward} Poin!` : '📘 Belum tepat, yuk pelajari caranya:'}</div>
          <div class="feedback-explain">${card.explanation}</div>
          <button type="button" class="btn btn-primary" id="btn-modal-continue" ${canAct ? '' : 'disabled'}>
            ${canAct ? 'Lanjutkan Permainan ➡️' : `⏳ Menunggu ${player.name}...`}
          </button>
        </div>
      `;

      const continueBtn = document.getElementById('btn-modal-continue');
      continueBtn.addEventListener('click', () => dispatchCardAction({ action: 'CLOSE_CONTINUE' }));

      if (player.isBot && !NET.isGuest()) {
        setTimeout(() => {
          if (state.gameId === activeGameId && cardModalEl.classList.contains('open')) {
            dispatchCardAction({ action: 'CLOSE_CONTINUE' });
          }
        }, 1400);
      }
    };

    activeCardHandlers = {
      applyAction: (payload) => {
        if (!payload) return;
        if (payload.action === 'MC_ANSWER') applyChoice(payload.chosenIdx);
        else if (payload.action === 'CLOSE_CONTINUE' && !continued) {
          continued = true;
          closeModalAndEndTurn();
        }
      }
    };

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!canAct) return;
        buttons.forEach((b) => (b.disabled = true));
        dispatchCardAction({ action: 'MC_ANSWER', chosenIdx: Number(btn.dataset.idx) });
      });
    });

    if (player.isBot && !NET.isGuest()) {
      setTimeout(() => {
        if (state.gameId !== activeGameId) return;
        const botRight = Math.random() < 0.72;
        let pick = card.correctIndex;
        if (!botRight) {
          const wrongs = card.options.map((_, i) => i).filter((i) => i !== card.correctIndex);
          pick = wrongs[Math.floor(Math.random() * wrongs.length)];
        }
        dispatchCardAction({ action: 'MC_ANSWER', chosenIdx: pick });
      }, 1200);
    }
  }

  function renderMysteryBoxCard(player, card, activeGameId) {
    const canAct = isMyTurn();
    modalContentAreaEl.innerHTML = `
      <div class="mystery-tap-stage" id="mystery-tap-stage">
        <button type="button" class="mystery-box-btn" id="btn-open-mystery" title="Klik untuk membuka!" ${canAct ? '' : 'disabled'}>
          <img src="assets/icon-mystery.png" alt="Buka Mystery Box" />
        </button>
        <p style="font-weight:500; color:var(--ink-soft);">
          ${canAct ? 'Ketuk kotak misteri di atas untuk melihat kejutanmu!' : `Menunggu ${player.name} membuka kotak misteri...`}
        </p>
      </div>
      <div id="mystery-reveal-slot"></div>
    `;

    const openBoxBtn = document.getElementById('btn-open-mystery');
    let revealed = false;
    let resolved = false;
    let typedHandler = null;
    let actionHandler = null;
    let pickHandler = null;
    let goHandler = null;

    const revealMystery = () => {
      if (revealed || state.gameId !== activeGameId) return;
      revealed = true;
      document.getElementById('mystery-tap-stage').style.display = 'none';
      modalRewardTagEl.textContent = card.rewardLabel;

      const slot = document.getElementById('mystery-reveal-slot');

      // 1. Kartu Isian (mengetik jawaban secara langsung)
      if (card.kind === 'typed') {
        SOUND.cardOpen();
        slot.innerHTML = `
          <span class="mystery-card-num">Kartu #${card.no} • Hadiah ${card.rewardLabel}</span>
          <div class="question-box">${card.prompt}</div>
          <div class="answer-input-wrap">
            <textarea
              id="mystery-ai-input"
              class="ai-textarea"
              placeholder=""
              aria-label="Kolom jawaban"
              ${canAct ? '' : 'disabled'}
            ></textarea>
            <div class="ai-submit-row">
              <button type="button" class="btn btn-primary" id="btn-ai-check" ${canAct ? '' : 'disabled'}>
                ${canAct ? 'Kirim Jawaban ✓' : `⏳ Menunggu ${player.name}...`}
              </button>
            </div>
          </div>
          <div id="mystery-ai-feedback"></div>
        `;

        const inputEl = document.getElementById('mystery-ai-input');
        const checkBtn = document.getElementById('btn-ai-check');
        const fbEl = document.getElementById('mystery-ai-feedback');
        if (canAct && !player.isBot) inputEl.focus();

        let submitted = false;
        typedHandler = async (rawVal) => {
          if (submitted || state.gameId !== activeGameId) return;
          submitted = true;
          inputEl.value = rawVal;
          inputEl.disabled = true;
          checkBtn.disabled = true;
          checkBtn.textContent = 'Memeriksa jawaban...';

          await sleep(320);
          if (state.gameId !== activeGameId) return;

          const result = AI.evaluateAnswer(card.aiRuleId, rawVal, card.idealAnswer);
          player.missionsDone += 1;

          if (result.isCorrect) {
            player.points += card.pointsDelta;
            player.missionsCorrect += 1;
            SOUND.correct();
            launchConfetti(42);
            addLog(`🎁 <strong>${player.name}</strong> menjawab benar di Mystery Box #${card.no} (+${card.pointsDelta} Poin)!`);
          } else {
            SOUND.wrong();
            addLog(`🎁 <strong>${player.name}</strong> mencoba Mystery Box #${card.no}.`);
          }
          renderHud();
          checkBtn.textContent = 'Terkirim ✓';

          fbEl.innerHTML = `
            <div class="feedback-panel ${result.isCorrect ? 'success' : 'fail'}">
              <div class="feedback-title">${result.isCorrect ? `🎉 Benar Sekali! +${card.pointsDelta} Poin!` : '💡 Belum Tepat — Penjelasan:'}</div>
              <div class="feedback-explain">${result.feedback}</div>
              <button type="button" class="btn btn-primary" id="btn-mystery-continue" ${canAct ? '' : 'disabled'}>
                ${canAct ? 'Lanjutkan Permainan ➡️' : `⏳ Menunggu ${player.name}...`}
              </button>
            </div>
          `;

          const contBtn = document.getElementById('btn-mystery-continue');
          contBtn.addEventListener('click', () => dispatchCardAction({ action: 'CLOSE_CONTINUE' }));

          if (player.isBot && !NET.isGuest()) {
            setTimeout(() => {
              if (state.gameId === activeGameId && cardModalEl.classList.contains('open')) {
                dispatchCardAction({ action: 'CLOSE_CONTINUE' });
              }
            }, 1400);
          }
        };

        const triggerTyped = () => {
          if (!canAct || submitted) return;
          const rawVal = inputEl.value.trim();
          if (!rawVal) {
            showToast('✍️ Tulis jawabanmu dulu ya!');
            inputEl.focus();
            return;
          }
          checkBtn.disabled = true;
          dispatchCardAction({ action: 'MYSTERY_TYPED', rawVal });
        };

        checkBtn.addEventListener('click', triggerTyped);
        inputEl.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            triggerTyped();
          }
        });

        if (player.isBot && !NET.isGuest()) {
          setTimeout(() => {
            if (state.gameId !== activeGameId) return;
            const val = Math.random() < 0.74 ? card.sampleGood : card.sampleBad;
            dispatchCardAction({ action: 'MYSTERY_TYPED', rawVal: val });
          }, 900);
        }
        return;
      }

      // 2. Kartu Aksi Peragaan (No. 09)
      if (card.kind === 'action') {
        SOUND.bonus();
        slot.innerHTML = `
          <span class="mystery-card-num">Kartu #${card.no} • Aksi Seru</span>
          <div class="question-box">${card.prompt}</div>
          <div class="tf-grid">
            <button type="button" class="choice-btn tf-true" id="btn-action-done" ${canAct ? '' : 'disabled'}>✅ Sudah Diperagakan! (+${card.pointsDelta})</button>
            <button type="button" class="choice-btn tf-false" id="btn-action-skip" ${canAct ? '' : 'disabled'}>😅 Lewati Dulu</button>
          </div>
          <div id="mystery-action-feedback"></div>
        `;

        const doneBtn = document.getElementById('btn-action-done');
        const skipBtn = document.getElementById('btn-action-skip');
        const fbEl = document.getElementById('mystery-action-feedback');

        let actionDone = false;
        actionHandler = (didIt) => {
          if (actionDone || state.gameId !== activeGameId) return;
          actionDone = true;
          doneBtn.disabled = true;
          skipBtn.disabled = true;
          player.missionsDone += 1;
          if (didIt) {
            player.points += card.pointsDelta;
            player.missionsCorrect += 1;
            SOUND.correct();
            launchConfetti(35);
            addLog(`🎁 <strong>${player.name}</strong> memperagakan gerakan dorong & tarik (+${card.pointsDelta} Poin)!`);
          } else {
            addLog(`🎁 <strong>${player.name}</strong> melewati tantangan peragaan.`);
          }
          renderHud();

          fbEl.innerHTML = `
            <div class="feedback-panel ${didIt ? 'success' : 'surprise'}">
              <div class="feedback-title">${didIt ? `🎉 Hebat! +${card.pointsDelta} Poin!` : '💡 Tidak apa-apa, lanjutkan petualangan!'}</div>
              <div class="feedback-explain">Mendorong menggunakan gaya dorong menjauhi tubuh, sedangkan menarik mendekatkan benda ke arah tubuh.</div>
              <button type="button" class="btn btn-primary" id="btn-mystery-continue" ${canAct ? '' : 'disabled'}>
                ${canAct ? 'Lanjutkan Permainan ➡️' : `⏳ Menunggu ${player.name}...`}
              </button>
            </div>
          `;
          const contBtn = document.getElementById('btn-mystery-continue');
          contBtn.addEventListener('click', () => dispatchCardAction({ action: 'CLOSE_CONTINUE' }));

          if (player.isBot && !NET.isGuest()) {
            setTimeout(() => {
              if (state.gameId === activeGameId && cardModalEl.classList.contains('open')) {
                dispatchCardAction({ action: 'CLOSE_CONTINUE' });
              }
            }, 1200);
          }
        };

        doneBtn.addEventListener('click', () => {
          if (!canAct) return;
          doneBtn.disabled = true;
          skipBtn.disabled = true;
          dispatchCardAction({ action: 'MYSTERY_ACTION', didIt: true });
        });
        skipBtn.addEventListener('click', () => {
          if (!canAct) return;
          doneBtn.disabled = true;
          skipBtn.disabled = true;
          dispatchCardAction({ action: 'MYSTERY_ACTION', didIt: false });
        });

        if (player.isBot && !NET.isGuest()) {
          setTimeout(() => {
            if (state.gameId === activeGameId) dispatchCardAction({ action: 'MYSTERY_ACTION', didIt: true });
          }, 900);
        }
        return;
      }

      // 3. Kartu Pilih Pemain: Tukar Posisi (No. 15) atau Ajak Maju 2 Langkah (No. 17)
      if (card.kind === 'swap' || card.kind === 'ally-move') {
        SOUND.bonus();
        const others = state.players.filter((p) => p.id !== player.id);

        slot.innerHTML = `
          <span class="mystery-card-num">Kartu #${card.no} • ${card.rewardLabel}</span>
          <div class="question-box">${card.prompt}</div>
          <div class="player-pick-grid" id="mystery-player-picks">
            ${others
              .map(
                (o) => `
              <button type="button" class="player-pick-btn" data-pid="${o.id}" ${canAct ? '' : 'disabled'}>
                <img src="${o.char.img}" alt="${o.name}" />
                <div>
                  <strong>${o.name}</strong>
                  <div style="font-size:0.76rem; color:var(--ink-soft);">Petak ${o.pos === 0 ? 'START' : o.pos}</div>
                </div>
              </button>
            `
              )
              .join('')}
          </div>
          <div id="mystery-pick-feedback"></div>
        `;

        const pickBtns = slot.querySelectorAll('.player-pick-btn');
        const fbEl = document.getElementById('mystery-pick-feedback');
        let picked = false;

        pickHandler = async (targetId) => {
          if (picked || state.gameId !== activeGameId) return;
          picked = true;
          pickBtns.forEach((b) => (b.disabled = true));
          const target = state.players.find((p) => p.id === targetId);
          if (!target) return;

          player.missionsDone += 1;
          player.missionsCorrect += 1;

          if (card.kind === 'swap') {
            const tempPos = player.pos;
            player.pos = target.pos;
            target.pos = tempPos;
            SOUND.bonus();
            launchConfetti(35);
            renderPawns();
            renderHud();
            highlightTile(player.pos);
            addLog(`🔄 <strong>${player.name}</strong> bertukar posisi pion dengan <strong>${target.name}</strong>!`);

            fbEl.innerHTML = `
              <div class="feedback-panel surprise">
                <div class="feedback-title">🔄 Posisi Pion Ditukar!</div>
                <div class="feedback-explain">Sekarang <strong>${player.name}</strong> berada di Petak ${player.pos === 0 ? 'START' : player.pos} dan <strong>${target.name}</strong> di Petak ${target.pos === 0 ? 'START' : target.pos}.</div>
                <button type="button" class="btn btn-primary" id="btn-mystery-continue" ${canAct ? '' : 'disabled'}>
                  ${canAct ? 'Lanjutkan Permainan ➡️' : `⏳ Menunggu ${player.name}...`}
                </button>
              </div>
            `;
            const contBtn = document.getElementById('btn-mystery-continue');
            contBtn.addEventListener('click', () => dispatchCardAction({ action: 'CLOSE_CONTINUE' }));

            if (player.isBot && !NET.isGuest()) {
              setTimeout(() => {
                if (state.gameId === activeGameId && cardModalEl.classList.contains('open')) {
                  dispatchCardAction({ action: 'CLOSE_CONTINUE' });
                }
              }, 1200);
            }
          } else {
            addLog(`🤝 <strong>${player.name}</strong> mengajak <strong>${target.name}</strong> maju 2 langkah bersama!`);
            cardModalEl.classList.remove('open');
            await movePlayerSteps(player, card.moveSteps, activeGameId, true);
            if (state.gameId !== activeGameId) return;
            await movePlayerSteps(target, card.moveSteps, activeGameId, true);
            if (state.gameId !== activeGameId) return;
            await resolveTileLanding(player, activeGameId, false);
          }
        };

        pickBtns.forEach((b) =>
          b.addEventListener('click', () => {
            if (!canAct) return;
            pickBtns.forEach((btn) => (btn.disabled = true));
            dispatchCardAction({ action: 'MYSTERY_PICK', targetId: Number(b.dataset.pid) });
          })
        );

        if (player.isBot && !NET.isGuest()) {
          setTimeout(() => {
            if (state.gameId !== activeGameId) return;
            const best =
              card.kind === 'swap'
                ? others.slice().sort((a, b) => b.pos - a.pos)[0]
                : others[Math.floor(Math.random() * others.length)];
            dispatchCardAction({ action: 'MYSTERY_PICK', targetId: best.id });
          }, 950);
        }
        return;
      }

      // 4. Kartu Efek Langsung (No. 04, 05, 07, 11, 16)
      player.missionsDone += 1;
      if (card.pointsDelta >= 0 && card.skipTurns === 0 && card.moveSteps >= 0) {
        player.missionsCorrect += 1;
      }

      if (card.pointsDelta !== 0) {
        player.points = Math.max(0, player.points + card.pointsDelta);
      }
      if (card.skipTurns > 0) {
        player.skipTurns += card.skipTurns;
      }

      if (card.pointsDelta > 0 || card.moveSteps > 0) {
        SOUND.bonus();
        launchConfetti(35);
      } else {
        SOUND.wrong();
      }

      addLog(`🎁 <strong>${player.name}</strong> membuka Mystery Box #${card.no}: <em>${card.rewardLabel}</em>`);
      renderHud();

      slot.innerHTML = `
        <span class="mystery-card-num">Kartu #${card.no} • ${card.rewardLabel}</span>
        <div class="feedback-panel surprise">
          <div class="feedback-title">${card.rewardLabel}</div>
          <div class="feedback-explain">${card.prompt}</div>
          <button type="button" class="btn btn-primary" id="btn-mystery-go" ${canAct ? '' : 'disabled'}>
            ${canAct ? (card.moveSteps !== 0 ? 'Jalankan Langkah! 👣' : 'Lanjutkan Permainan ➡️') : `⏳ Menunggu ${player.name}...`}
          </button>
        </div>
      `;

      const goBtn = document.getElementById('btn-mystery-go');
      goHandler = async () => {
        cardModalEl.classList.remove('open');
        if (card.moveSteps !== 0) {
          await movePlayerSteps(player, card.moveSteps, activeGameId, card.moveSteps > 0);
          if (state.gameId !== activeGameId) return;
          await resolveTileLanding(player, activeGameId, false);
        } else {
          finishTurn();
        }
      };

      goBtn.addEventListener('click', () => {
        if (!canAct) return;
        goBtn.disabled = true;
        dispatchCardAction({ action: 'MYSTERY_GO' });
      });

      if (player.isBot && !NET.isGuest()) {
        setTimeout(() => {
          if (state.gameId === activeGameId && cardModalEl.classList.contains('open')) {
            dispatchCardAction({ action: 'MYSTERY_GO' });
          }
        }, 1400);
      }
    };

    activeCardHandlers = {
      applyAction: (payload) => {
        if (!payload) return;
        if (payload.action === 'MYSTERY_REVEAL') revealMystery();
        else if (payload.action === 'MYSTERY_TYPED' && typedHandler) typedHandler(payload.rawVal);
        else if (payload.action === 'MYSTERY_ACTION' && actionHandler) actionHandler(payload.didIt);
        else if (payload.action === 'MYSTERY_PICK' && pickHandler) pickHandler(payload.targetId);
        else if (payload.action === 'MYSTERY_GO' && goHandler && !resolved) {
          resolved = true;
          goHandler();
        } else if (payload.action === 'CLOSE_CONTINUE' && !resolved) {
          resolved = true;
          closeModalAndEndTurn();
        }
      }
    };

    openBoxBtn.addEventListener('click', () => {
      if (!canAct) return;
      openBoxBtn.disabled = true;
      dispatchCardAction({ action: 'MYSTERY_REVEAL' });
    });

    if (player.isBot && !NET.isGuest()) {
      setTimeout(() => {
        if (state.gameId === activeGameId) dispatchCardAction({ action: 'MYSTERY_REVEAL' });
      }, 900);
    }
  }

  function closeModalAndEndTurn() {
    activeCardHandlers = null;
    cardModalEl.classList.remove('open');
    finishTurn();
  }

  // ==================== TURN ADVANCEMENT & WIN CHECK ====================
  function checkVictoryCondition() {
    if (state.mode === 'target-100') {
      return state.players.some((p) => p.points >= 100);
    }
    const maxRounds = state.mode === 'rounds-8' ? 8 : 12;
    return state.totalTurnsCompleted >= maxRounds * state.players.length;
  }

  function finishTurn() {
    if (!state.pendingExtraTurn) {
      state.totalTurnsCompleted += 1;
    }

    if (checkVictoryCondition()) {
      if (NET.isHost()) {
        NET.broadcast({ type: 'EVENT_VICTORY' });
      }
      showVictoryScreen();
      return;
    }

    if (state.pendingExtraTurn) {
      state.pendingExtraTurn = false;
      const samePlayer = state.players[state.currentPlayerIndex];
      showToast(`🚀 Giliran Bonus! ${samePlayer.name} melempar dadu lagi!`);
      centerMsgEl.textContent = '🚀 Giliran ekstra! Lempar dadu lagi!';
    } else {
      let guard = 0;
      do {
        state.currentPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length;
        const candidate = state.players[state.currentPlayerIndex];
        if (candidate.skipTurns > 0) {
          candidate.skipTurns -= 1;
          state.totalTurnsCompleted += 1;
          showToast(`⏳ ${candidate.name} mengambil alat percobaan & melewati 1 giliran!`);
          addLog(`⏳ <strong>${candidate.name}</strong> melewati 1 giliran untuk mengambil alat percobaan.`);
          if (checkVictoryCondition()) {
            if (NET.isHost()) {
              NET.broadcast({ type: 'EVENT_VICTORY' });
            }
            showVictoryScreen();
            return;
          }
          guard += 1;
        } else {
          break;
        }
      } while (guard < state.players.length);

      centerMsgEl.textContent = isMyTurn() ? 'Tekan Lempar Dadu!' : `Menunggu ${state.players[state.currentPlayerIndex].name}...`;
    }

    state.isAnimating = false;
    renderPawns();
    renderHud();
    highlightTile(state.players[state.currentPlayerIndex].pos);
    updateRemoteControlsState();

    if (NET.isHost()) {
      NET.broadcast({
        type: 'STATE_SYNC',
        payload: {
          currentPlayerIndex: state.currentPlayerIndex,
          totalTurnsCompleted: state.totalTurnsCompleted,
          pendingExtraTurn: state.pendingExtraTurn,
          players: state.players.map(({ char, ...rest }) => rest)
        }
      });
    }

    maybeTriggerBotTurn();
  }

  function maybeTriggerBotTurn() {
    if (NET.isGuest()) return;
    const active = state.players[state.currentPlayerIndex];
    if (!active || !active.isBot) return;
    const activeGameId = state.gameId;
    btnRollDice.disabled = true;
    setTimeout(() => {
      if (state.gameId === activeGameId && !state.isAnimating && screens.game.classList.contains('active')) {
        handleDiceRoll();
      }
    }, 900);
  }

  btnRollDice.addEventListener('click', handleDiceRoll);

  // ==================== VICTORY SCREEN ====================
  function showVictoryScreen() {
    state.isAnimating = true;
    activeCardHandlers = null;
    cardModalEl.classList.remove('open');
    SOUND.victory();
    launchConfetti(120);

    const ranked = state.players
      .slice()
      .sort((a, b) => b.points - a.points || b.missionsCorrect - a.missionsCorrect);

    const medals = ['🥇', '🥈', '🥉', '🎖️'];
    const noun = entityNoun();
    victorySubtitleEl.textContent = `Selamat ${ranked[0].name} menjadi Juara 1 SCIENOPOLY dengan ${ranked[0].points} Poin!`;

    podiumContainerEl.innerHTML = ranked
      .map(
        (p, idx) => `
      <div class="podium-card rank-${idx + 1}">
        <div class="podium-medal">${medals[idx] || '⭐'}</div>
        <div class="podium-avatar" style="border-color:${p.char.color}">
          <img src="${p.char.img}" alt="${p.name}" />
        </div>
        <h3>${p.char.emoji} ${p.name}</h3>
        <div class="podium-score">${p.points} Poin</div>
      </div>
    `
      )
      .join('');

    victoryStatsTableEl.innerHTML = `
      <table class="stats-grid-table">
        <thead>
          <tr>
            <th>${noun}</th>
            <th>Poin Akhir</th>
            <th>Putaran</th>
            <th>Misi Dijawab</th>
            <th>Jawaban Tepat</th>
          </tr>
        </thead>
        <tbody>
          ${ranked
            .map(
              (p, i) => `
            <tr>
              <td><strong>${medals[i] || ''} ${p.char.emoji} ${p.name}</strong></td>
              <td><strong>${p.points}</strong></td>
              <td>${p.laps}</td>
              <td>${p.missionsDone}</td>
              <td>${p.missionsCorrect}</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    `;

    const playSameBtn = document.getElementById('btn-play-again-same');
    if (playSameBtn) {
      playSameBtn.style.display = NET.isGuest() ? 'none' : 'inline-flex';
    }

    showScreen('victory');
  }

  // ==================== TOP BAR, AUDIO & VICTORY CONTROLS ====================
  const btnSoundToggle = document.getElementById('btn-sound-toggle');
  const btnSoundSetup = document.getElementById('btn-sound-setup');
  const btnMusicToggle = document.getElementById('btn-music-toggle');
  const btnMusicSetup = document.getElementById('btn-music-setup');

  function syncAudioButtons() {
    const muted = SOUND.isMuted();
    const musicOn = SOUND.isMusicEnabled();

    [btnSoundToggle, btnSoundSetup].forEach((btn) => {
      if (!btn) return;
      btn.innerHTML = muted ? '🔇 <span>Diam</span>' : '🔊 <span>Suara</span>';
      btn.classList.toggle('is-off', muted);
    });

    [btnMusicToggle, btnMusicSetup].forEach((btn) => {
      if (!btn) return;
      btn.innerHTML = musicOn ? '🎵 <span>Musik: Aktif</span>' : '🎵 <span>Musik: Mati</span>';
      btn.classList.toggle('is-off', !musicOn);
    });
  }

  [btnSoundToggle, btnSoundSetup].forEach((btn) => {
    if (!btn) return;
    btn.addEventListener('click', () => {
      SOUND.toggleMute();
      syncAudioButtons();
    });
  });

  [btnMusicToggle, btnMusicSetup].forEach((btn) => {
    if (!btn) return;
    btn.addEventListener('click', () => {
      SOUND.toggleMusic();
      syncAudioButtons();
    });
  });

  // Unlock background music gracefully on first user interaction
  function unlockMusicOnce() {
    if (SOUND.isMusicEnabled()) {
      SOUND.startMusic();
    }
    document.removeEventListener('pointerdown', unlockMusicOnce);
    document.removeEventListener('keydown', unlockMusicOnce);
  }
  document.addEventListener('pointerdown', unlockMusicOnce);
  document.addEventListener('keydown', unlockMusicOnce);
  syncAudioButtons();

  document.getElementById('btn-end-game').addEventListener('click', () => {
    clearGameStartRetries();
    if (NET.isGuest()) {
      NET.cleanup();
      lastRemoteGameToken = null;
      resetChatState();
      state.gameId += 1;
      state.isAnimating = false;
      guestBeforeJoin.style.display = 'flex';
      guestAfterJoin.style.display = 'none';
      showScreen('setup');
      syncChatVisibility();
      updateSetupStartButton();
      return;
    }
    if (NET.isHost()) {
      NET.broadcast({ type: 'EVENT_VICTORY' });
    }
    showVictoryScreen();
  });

  document.getElementById('btn-play-again-same').addEventListener('click', startNewGame);
  document.getElementById('btn-back-to-setup').addEventListener('click', () => {
    clearGameStartRetries();
    lastGameStartPayload = null;
    lastRemoteGameToken = null;
    state.gameId += 1;
    state.isAnimating = false;
    if (NET.isRemote()) {
      NET.cleanup();
      resetChatState();
      remoteClients = [];
      hostBeforeCreate.style.display = 'flex';
      hostAfterCreate.style.display = 'none';
      guestBeforeJoin.style.display = 'flex';
      guestAfterJoin.style.display = 'none';
    }
    showScreen('setup');
    syncChatVisibility();
    updateSetupStartButton();
  });
})();
