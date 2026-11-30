// SCIENOPOLY — Sound Synthesizer & Cheerful Background Music (Web Audio API, works 100% offline)

window.SCIENOPOLY_SOUND = (function () {
  let ctx = null;
  let muted = false;
  let musicEnabled = true;
  let musicTimer = null;
  let musicStep = 0;

  // Cheerful C-major / F-major / G-major adventure loop (16 steps, 8th notes at ~115 BPM)
  const MELODY_NOTES = [
    523.25, 0, 659.25, 783.99,
    659.25, 587.33, 523.25, 0,
    440.00, 523.25, 659.25, 0,
    587.33, 659.25, 783.99, 0,
    698.46, 0, 880.00, 783.99,
    659.25, 587.33, 523.25, 0,
    587.33, 659.25, 783.99, 659.25,
    523.25, 0, 523.25, 0
  ];

  const BASS_NOTES = [
    130.81, 0, 196.00, 0,
    130.81, 0, 196.00, 0,
    174.61, 0, 220.00, 0,
    196.00, 0, 246.94, 0,
    174.61, 0, 220.00, 0,
    130.81, 0, 196.00, 0,
    196.00, 0, 246.94, 0,
    130.81, 0, 130.81, 0
  ];

  function getCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function ensureSfxCtx() {
    if (muted) return null;
    return getCtx();
  }

  function playTone(freq, duration, type = 'sine', volume = 0.14, delay = 0) {
    const audio = ensureSfxCtx();
    if (!audio || !freq) return;

    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playBgmNote(freq, duration, type, volume) {
    if (!musicEnabled || !freq) return;
    const audio = getCtx();
    if (!audio || audio.state !== 'running') return;

    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function tickMusic() {
    if (!musicEnabled) return;
    const idx = musicStep % MELODY_NOTES.length;
    const mel = MELODY_NOTES[idx];
    const bass = BASS_NOTES[idx];

    if (mel > 0) playBgmNote(mel, 0.22, 'triangle', 0.042);
    if (bass > 0) playBgmNote(bass, 0.28, 'sine', 0.036);

    musicStep = (musicStep + 1) % MELODY_NOTES.length;
  }

  function startMusic() {
    if (!musicEnabled) return;
    getCtx();
    if (musicTimer) return;
    tickMusic();
    musicTimer = setInterval(tickMusic, 250);
  }

  function stopMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  return {
    isMuted: () => muted,
    toggleMute: () => {
      muted = !muted;
      return muted;
    },
    isMusicEnabled: () => musicEnabled,
    startMusic,
    stopMusic,
    toggleMusic: () => {
      musicEnabled = !musicEnabled;
      if (musicEnabled) {
        startMusic();
      } else {
        stopMusic();
      }
      return musicEnabled;
    },
    diceTick: () => playTone(320 + Math.random() * 180, 0.06, 'triangle', 0.1),
    hop: (step = 0) => playTone(440 + step * 35, 0.09, 'sine', 0.14),
    cardOpen: () => {
      playTone(523.25, 0.1, 'triangle', 0.12, 0);
      playTone(659.25, 0.14, 'triangle', 0.12, 0.08);
    },
    correct: () => {
      playTone(523.25, 0.12, 'triangle', 0.15, 0);
      playTone(659.25, 0.12, 'triangle', 0.15, 0.1);
      playTone(783.99, 0.22, 'triangle', 0.17, 0.2);
    },
    wrong: () => {
      playTone(280, 0.14, 'sawtooth', 0.08, 0);
      playTone(220, 0.22, 'sawtooth', 0.08, 0.12);
    },
    bonus: () => {
      playTone(587.33, 0.1, 'sine', 0.14, 0);
      playTone(783.99, 0.12, 'sine', 0.15, 0.08);
      playTone(1046.5, 0.22, 'sine', 0.16, 0.16);
    },
    victory: () => {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => playTone(n, 0.24, 'triangle', 0.16, i * 0.14));
    },
    chatPop: () => {
      playTone(660, 0.06, 'sine', 0.07, 0);
      playTone(880, 0.08, 'sine', 0.07, 0.05);
    }
  };
})();
