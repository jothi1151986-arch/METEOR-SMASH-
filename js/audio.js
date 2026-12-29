import { CONFIG } from "./config.js";

/**
 * Lightweight Web Audio synthesizer for arcade sound effects.
 * Requires no external audio files; future phases can layer loaded assets.
 */
export class AudioSystem {
  constructor() {
    this.ctx = null;
    this.enabled = CONFIG.FEATURES.SOUND_ENABLED;
  }

  unlock() {
    if (!this.enabled) return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  playTone({ freq = 440, endFreq = null, duration = 0.1, type = "square", volume = 0.08 }) {
    if (!this.enabled || !this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  shoot() {
    this.playTone({ freq: 720, endFreq: 210, duration: 0.09, type: "square", volume: 0.05 });
  }

  explosion(size = "medium") {
    const map = {
      large:  { freq: 140, endFreq: 35, duration: 0.28, volume: 0.12 },
      medium: { freq: 210, endFreq: 55, duration: 0.19, volume: 0.09 },
      small:  { freq: 320, endFreq: 90, duration: 0.12, volume: 0.07 },
    };
    const cfg = map[size] || map.medium;
    this.playTone({ ...cfg, type: "sawtooth" });
  }

  playerHit() {
    this.playTone({ freq: 190, endFreq: 40, duration: 0.35, type: "sawtooth", volume: 0.14 });
  }

  waveClear() {
    this.playTone({ freq: 440, endFreq: 880, duration: 0.22, type: "triangle", volume: 0.09 });
  }
}
