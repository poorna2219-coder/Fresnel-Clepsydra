const STORAGE_KEY = 'fresnel_clepsydra_audio';

export class AudioManager {
  constructor() {
    this.muted = false;
    this.volume = 0.5;
    this.musicVolume = 0.45;
    this.sfxVolume = 0.7;

    this.context = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;

    this.musicPlaying = false;
    this.musicState = 'menu';
    this.oscillators = [];
    this.lastPlayed = new Map();

    this.loadSettings();
  }

  loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return;
      }
      const parsed = JSON.parse(raw);
      if (typeof parsed.muted === 'boolean') this.muted = parsed.muted;
      if (typeof parsed.volume === 'number') this.volume = parsed.volume;
      if (typeof parsed.musicVolume === 'number') this.musicVolume = parsed.musicVolume;
      if (typeof parsed.sfxVolume === 'number') this.sfxVolume = parsed.sfxVolume;
    } catch {
      // Ignore storage errors
    }
  }

  saveSettings() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          muted: this.muted,
          volume: this.volume,
          musicVolume: this.musicVolume,
          sfxVolume: this.sfxVolume,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }

  unlock() {
    if (!this.context && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.context = new AudioCtx();
        this.masterGain = this.context.createGain();
        this.musicGain = this.context.createGain();
        this.sfxGain = this.context.createGain();

        this.musicGain.connect(this.masterGain);
        this.sfxGain.connect(this.masterGain);
        this.masterGain.connect(this.context.destination);
        this.applyGains();
      }
    }
    if (this.context && this.context.state === 'suspended') {
      this.context.resume().catch(() => {});
    }
  }

  applyGains() {
    if (!this.context || !this.masterGain) {
      return;
    }
    const now = this.context.currentTime;
    this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, now, 0.04);
    this.musicGain.gain.setTargetAtTime(this.musicVolume, now, 0.04);
    this.sfxGain.gain.setTargetAtTime(this.sfxVolume, now, 0.04);
  }

  canPlay(key, cooldownMs = 90) {
    if (this.muted) {
      return false;
    }
    const now = performance.now();
    const prev = this.lastPlayed.get(key) ?? 0;
    if (now - prev < cooldownMs) {
      return false;
    }
    this.lastPlayed.set(key, now);
    this.unlock();
    return Boolean(this.context && this.sfxGain);
  }

  startMusic(state = 'menu') {
    this.unlock();
    this.musicState = state;
    if (!this.context || this.musicPlaying) {
      return;
    }

    const freqsByState = {
      menu: [65.41, 98.0, 146.83],
      exploration: [73.42, 110.0, 164.81],
      puzzle: [82.41, 123.47, 185.0],
      beacon: [98.0, 146.83, 220.0],
      victory: [130.81, 196.0, 261.63],
    };
    const freqs = freqsByState[state] ?? freqsByState.menu;

    this.oscillators = freqs.map((freq, idx) => {
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      gain.gain.value = idx === 0 ? 0.14 : 0.05;
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start();
      return { osc, gain };
    });

    this.musicPlaying = true;
  }

  setMusicState(state) {
    if (this.musicState === state) {
      return;
    }
    this.stopMusic();
    this.startMusic(state);
  }

  stopMusic() {
    for (const node of this.oscillators) {
      try {
        node.osc.stop();
        node.osc.disconnect();
      } catch {
        // Ignore already stopped oscillators
      }
    }
    this.oscillators = [];
    this.musicPlaying = false;
  }

  setVolume(volume) {
    this.volume = Math.min(1, Math.max(0, Number(volume)));
    this.applyGains();
    this.saveSettings();
  }

  setMusicVolume(volume) {
    this.musicVolume = Math.min(1, Math.max(0, Number(volume)));
    this.applyGains();
    this.saveSettings();
  }

  setSfxVolume(volume) {
    this.sfxVolume = Math.min(1, Math.max(0, Number(volume)));
    this.applyGains();
    this.saveSettings();
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    this.applyGains();
    this.saveSettings();
  }

  playTone(key, { type = 'sine', startFreq = 220, endFreq = 220, duration = 0.12, gainVal = 0.16, cooldown = 90 }) {
    if (!this.canPlay(key, cooldown)) {
      return;
    }
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playFootstep() {
    this.playTone('footstep', { type: 'triangle', startFreq: 110, endFreq: 65, duration: 0.06, gainVal: 0.08, cooldown: 220 });
  }

  playJump() {
    this.playTone('jump', { type: 'sine', startFreq: 180, endFreq: 340, duration: 0.14, gainVal: 0.14, cooldown: 160 });
  }

  playWaterDrip() {
    this.playTone('drip', { type: 'sine', startFreq: 720, endFreq: 480, duration: 0.08, gainVal: 0.06, cooldown: 320 });
  }

  playSiphonActivate() {
    this.playTone('siphon', { type: 'sine', startFreq: 190, endFreq: 310, duration: 0.22, gainVal: 0.14, cooldown: 200 });
  }

  playValveTurn() {
    this.playTone('valve', { type: 'sine', startFreq: 240, endFreq: 360, duration: 0.14, gainVal: 0.18, cooldown: 140 });
  }

  playMechanicalClick() {
    this.playTone('gate', { type: 'triangle', startFreq: 180, endFreq: 75, duration: 0.15, gainVal: 0.22, cooldown: 180 });
  }

  playPrismChime() {
    this.playTone('prism', { type: 'sine', startFreq: 587.33, endFreq: 880, duration: 0.2, gainVal: 0.16, cooldown: 120 });
  }

  playPuzzleFailure() {
    this.playTone('fail', { type: 'sawtooth', startFreq: 160, endFreq: 90, duration: 0.25, gainVal: 0.14, cooldown: 300 });
  }

  playBeaconVictory() {
    if (!this.canPlay('victory', 500)) {
      return;
    }
    const notes = [261.63, 329.63, 392.0, 523.25];
    const now = this.context.currentTime;
    notes.forEach((freq, idx) => {
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.12);
      gain.gain.setValueAtTime(0.18, now + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.6);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 0.62);
    });
  }
}
