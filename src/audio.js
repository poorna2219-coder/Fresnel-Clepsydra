export class AudioManager {
  constructor() {
    this.muted = false;
    this.volume = 0.4;
    this.context = null;
    this.masterGain = null;
    this.musicPlaying = false;
    this.oscillators = [];
  }

  unlock() {
    if (!this.context && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.context = new AudioCtx();
        this.masterGain = this.context.createGain();
        this.masterGain.gain.value = this.muted ? 0 : this.volume;
        this.masterGain.connect(this.context.destination);
      }
    }
    if (this.context && this.context.state === 'suspended') {
      this.context.resume().catch(() => {});
    }
  }

  startMusic() {
    this.unlock();
    if (!this.context || this.musicPlaying) {
      return;
    }

    // Gentle celestial oceanpunk ambient drone (C2, G2, D3)
    const freqs = [65.41, 98.0, 146.83];
    this.oscillators = freqs.map((freq, idx) => {
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      gain.gain.value = idx === 0 ? 0.14 : 0.05;
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start();
      return { osc, gain };
    });

    this.musicPlaying = true;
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
    if (this.masterGain && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.context.currentTime, 0.05);
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.masterGain && this.context) {
      const target = this.muted ? 0 : this.volume;
      this.masterGain.gain.setTargetAtTime(target, this.context.currentTime, 0.05);
    }
  }

  playMechanicalClick() {
    if (this.muted) {
      return;
    }
    this.unlock();
    if (!this.context || !this.masterGain) {
      return;
    }
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.14);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  playValveTurn() {
    if (this.muted) {
      return;
    }
    this.unlock();
    if (!this.context || !this.masterGain) {
      return;
    }
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(360, now + 0.12);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  playPrismChime() {
    if (this.muted) {
      return;
    }
    this.unlock();
    if (!this.context || !this.masterGain) {
      return;
    }
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.18);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.23);
  }

  playBeaconVictory() {
    if (this.muted) {
      return;
    }
    this.unlock();
    if (!this.context || !this.masterGain) {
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
      gain.connect(this.masterGain);
      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 0.62);
    });
  }
}
