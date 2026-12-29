import { CONFIG } from "./config.js";

/**
 * Web Audio synthesizer for sci-fi background music and arcade SFX (Phase 18).
 */
export class AudioSystem {
  constructor() {
    this.ctx = null;
    this.sfxGain = null;
    this.musicGain = null;
    this.enabled = CONFIG.FEATURES.SOUND_ENABLED;
    this.musicEnabled = true;
    this.sfxVolume = 0.7;
    this.musicVolume = 0.4;

    this._musicTimer = null;
    this._musicStep = 0;
    this._musicPlaying = false;
  }

  unlock() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          this.sfxGain = this.ctx.createGain();
          this.musicGain = this.ctx.createGain();
          this.sfxGain.connect(this.ctx.destination);
          this.musicGain.connect(this.ctx.destination);
          this._syncGains();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      if (this.musicEnabled && !this._musicPlaying) {
        this.startMusic();
      }
    } catch {
      // Never block gameplay start if Web Audio is unavailable or restricted
    }
  }

  _syncGains() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.sfxGain) {
      this.sfxGain.gain.setTargetAtTime(this.enabled ? this.sfxVolume : 0, now, 0.02);
    }
    if (this.musicGain) {
      this.musicGain.gain.setTargetAtTime(
        this.enabled && this.musicEnabled ? this.musicVolume * 0.25 : 0,
        now,
        0.04
      );
    }
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    this._syncGains();
  }

  setMusicEnabled(flag) {
    this.musicEnabled = Boolean(flag);
    this._syncGains();
    if (this.musicEnabled && this.ctx && !this._musicPlaying) {
      this.startMusic();
    }
  }

  setSfxVolume(val) {
    this.sfxVolume = Math.max(0, Math.min(1, Number(val)));
    this._syncGains();
  }

  setMusicVolume(val) {
    this.musicVolume = Math.max(0, Math.min(1, Number(val)));
    this._syncGains();
  }

  startMusic() {
    if (!this.ctx || this._musicPlaying) return;
    this._musicPlaying = true;
    const scale = [110, 130.81, 146.83, 164.81, 196, 220, 196, 164.81]; // A minor space arp

    const tick = () => {
      if (!this._musicPlaying || !this.ctx || !this.musicGain) return;
      if (this.enabled && this.musicEnabled && this.ctx.state === "running") {
        const now = this.ctx.currentTime;
        const freq = scale[this._musicStep % scale.length];
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const noteGain = this.ctx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(520, now);

        noteGain.gain.setValueAtTime(0.001, now);
        noteGain.gain.linearRampToValueAtTime(0.28, now + 0.04);
        noteGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

        osc.connect(filter);
        filter.connect(noteGain);
        noteGain.connect(this.musicGain);

        osc.start(now);
        osc.stop(now + 0.38);
      }
      this._musicStep += 1;
      this._musicTimer = setTimeout(tick, 340);
    };

    tick();
  }

  stopMusic() {
    this._musicPlaying = false;
    if (this._musicTimer) {
      clearTimeout(this._musicTimer);
      this._musicTimer = null;
    }
  }

  playTone({ freq = 440, endFreq = null, duration = 0.1, type = "square", volume = 0.12, delay = 0 }) {
    if (!this.enabled || !this.ctx || !this.sfxGain) return;

    const now = this.ctx.currentTime + delay;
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
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + duration);
  }

  shoot(weaponId = "pulse") {
    const map = {
      pulse:  { freq: 760, endFreq: 220, duration: 0.09, type: "square", volume: 0.08 },
      twin:   { freq: 880, endFreq: 300, duration: 0.08, type: "triangle", volume: 0.09 },
      spread: { freq: 640, endFreq: 180, duration: 0.11, type: "sawtooth", volume: 0.08 },
      nova:   { freq: 420, endFreq: 95,  duration: 0.18, type: "sawtooth", volume: 0.13 },
    };
    this.playTone(map[weaponId] || map.pulse);
  }

  explosion(size = "medium") {
    const map = {
      boss:   { freq: 95,  endFreq: 24, duration: 0.45, volume: 0.22 },
      large:  { freq: 140, endFreq: 35, duration: 0.28, volume: 0.16 },
      medium: { freq: 210, endFreq: 55, duration: 0.19, volume: 0.12 },
      small:  { freq: 320, endFreq: 90, duration: 0.12, volume: 0.09 },
    };
    const cfg = map[size] || map.medium;
    this.playTone({ ...cfg, type: "sawtooth" });
    this.playTone({ freq: cfg.freq * 0.65, endFreq: 22, duration: cfg.duration * 0.85, type: "triangle", volume: cfg.volume * 0.7 });
  }

  powerup(type = "shield") {
    const base = type === "repair" ? 523.25 : type === "overdrive" ? 587.33 : 440;
    this.playTone({ freq: base, endFreq: base * 1.25, duration: 0.09, type: "triangle", volume: 0.12, delay: 0 });
    this.playTone({ freq: base * 1.25, endFreq: base * 1.5, duration: 0.1, type: "triangle", volume: 0.12, delay: 0.07 });
    this.playTone({ freq: base * 1.5, endFreq: base * 2, duration: 0.14, type: "sine", volume: 0.13, delay: 0.14 });
  }

  playerHit() {
    this.playTone({ freq: 190, endFreq: 38, duration: 0.35, type: "sawtooth", volume: 0.18 });
  }

  waveClear() {
    this.playTone({ freq: 440, endFreq: 660, duration: 0.12, type: "triangle", volume: 0.11, delay: 0 });
    this.playTone({ freq: 660, endFreq: 880, duration: 0.18, type: "triangle", volume: 0.12, delay: 0.1 });
  }
}
