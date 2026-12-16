/**
 * Lightweight audio engine backed by static WAV files with Web Audio fallback.
 */
export class AudioEngine {
    constructor() {
        this.muted = false;
        this.volume = 0.65;
        this.tickAudio = new Audio('/audio/tick.wav');
        this.chimeAudio = new Audio('/audio/chime.wav');
        this.applyVolume();
    }

    setVolume(level) {
        this.volume = Math.max(0, Math.min(1, level));
        this.applyVolume();
    }

    applyVolume() {
        this.tickAudio.volume = this.volume * 0.6;
        this.chimeAudio.volume = this.volume * 0.85;
    }

    setMuted(muted) {
        this.muted = muted;
    }

    isMuted() {
        return this.muted;
    }

    playTick() {
        if (this.muted) {
            return;
        }
        this.playClip(this.tickAudio, 920, 0.06);
    }

    playVictoryChime() {
        if (this.muted) {
            return;
        }
        this.playClip(this.chimeAudio, 660, 0.35);
    }

    playGateOpen() {
        if (this.muted) {
            return;
        }
        this.playToneSequence([
            { freq: 440, delay: 0, duration: 0.14, type: 'triangle', gain: 0.12 },
            { freq: 659.25, delay: 0.06, duration: 0.2, type: 'sine', gain: 0.12 }
        ]);
    }

    playGateWarning() {
        if (this.muted) {
            return;
        }
        this.playToneSequence([
            { freq: 740, delay: 0, duration: 0.08, type: 'sine', gain: 0.08 }
        ]);
    }

    playGatePenalty() {
        if (this.muted) {
            return;
        }
        this.playToneSequence([
            { freq: 246.94, delay: 0, duration: 0.14, type: 'sawtooth', gain: 0.09 },
            { freq: 164.81, delay: 0.09, duration: 0.22, type: 'triangle', gain: 0.1 }
        ]);
    }

    playAllGatesSynced() {
        if (this.muted) {
            return;
        }
        this.playToneSequence([
            { freq: 523.25, delay: 0, duration: 0.16, type: 'triangle', gain: 0.11 },
            { freq: 659.25, delay: 0.07, duration: 0.18, type: 'triangle', gain: 0.11 },
            { freq: 783.99, delay: 0.14, duration: 0.28, type: 'sine', gain: 0.12 }
        ]);
    }

    playSuccessPulse() {
        if (this.muted) {
            return;
        }
        this.playToneSequence([
            { freq: 587.33, delay: 0, duration: 0.1, type: 'sine', gain: 0.09 },
            { freq: 880.0, delay: 0.05, duration: 0.15, type: 'sine', gain: 0.09 }
        ]);
    }

    playWrongAction() {
        if (this.muted) {
            return;
        }
        this.playToneSequence([
            { freq: 196.0, delay: 0, duration: 0.1, type: 'square', gain: 0.05 },
            { freq: 155.56, delay: 0.07, duration: 0.14, type: 'sawtooth', gain: 0.06 }
        ]);
    }

    playHintReveal() {
        if (this.muted) {
            return;
        }
        this.playToneSequence([
            { freq: 698.46, delay: 0, duration: 0.12, type: 'sine', gain: 0.08 }
        ]);
    }

    playAchievement() {
        if (this.muted) {
            return;
        }
        this.playToneSequence([
            { freq: 523.25, delay: 0, duration: 0.14, type: 'triangle', gain: 0.11 },
            { freq: 659.25, delay: 0.08, duration: 0.14, type: 'triangle', gain: 0.11 },
            { freq: 783.99, delay: 0.16, duration: 0.16, type: 'triangle', gain: 0.12 },
            { freq: 1046.5, delay: 0.24, duration: 0.3, type: 'sine', gain: 0.13 }
        ]);
    }

    playToneSequence(notes) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) {
            return;
        }
        try {
            if (!this.ctx) {
                this.ctx = new AudioCtx();
            }
            const baseTime = this.ctx.currentTime;
            for (const note of notes) {
                const osc = this.ctx.createOscillator();
                const gainNode = this.ctx.createGain();
                osc.type = note.type || 'sine';
                osc.frequency.value = note.freq;
                const start = baseTime + (note.delay || 0);
                const level = Math.max(0.01, (note.gain || 0.1) * this.volume);
                gainNode.gain.setValueAtTime(level, start);
                gainNode.gain.exponentialRampToValueAtTime(0.001, start + note.duration);
                osc.connect(gainNode);
                gainNode.connect(this.ctx.destination);
                osc.start(start);
                osc.stop(start + note.duration);
            }
        } catch {
            // Audio context unavailable before user gesture.
        }
    }

    playClip(audioEl, fallbackFreq, fallbackDuration) {
        try {
            audioEl.currentTime = 0;
            const promise = audioEl.play();
            if (promise && typeof promise.catch === 'function') {
                promise.catch(() => this.playSynth(fallbackFreq, fallbackDuration));
            }
        } catch {
            this.playSynth(fallbackFreq, fallbackDuration);
        }
    }

    playSynth(freq, duration) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) {
            return;
        }
        try {
            if (!this.ctx) {
                this.ctx = new AudioCtx();
            }
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        } catch {
            // Audio context unavailable or blocked before user gesture.
        }
    }
}
