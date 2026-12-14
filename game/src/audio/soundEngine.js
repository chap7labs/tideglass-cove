// Offline procedural Web Audio API sound synthesizer unlocked safely on first user gesture.

export class SoundEngine {
  constructor() { this.ctx = null; this.muted = false; this.lastReelClickAt = 0; this.lastDragAt = 0; }

  unlock() {
    if (this.muted) return false;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {});
    return Boolean(this.ctx);
  }

  setMuted(muted) { this.muted = Boolean(muted); return this.muted; }
  toggleMute() { this.muted = !this.muted; return this.muted; }
  _ready() { return !this.muted && this.ctx?.state === 'running'; }

  _envGain(now, peak, dur, attack = 0.015) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(peak, now + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    return g;
  }

  _noiseBurst(dur, f0, f1, peak, type = 'bandpass') {
    if (!this._ready()) return;
    const now = this.ctx.currentTime, n = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const flt = this.ctx.createBiquadFilter(); flt.type = type;
    flt.frequency.setValueAtTime(f0, now); flt.frequency.exponentialRampToValueAtTime(Math.max(40, f1), now + dur);
    src.connect(flt).connect(this._envGain(now, peak, dur, 0.02)).connect(this.ctx.destination);
    src.start(now); src.stop(now + dur);
  }

  _tone(type, f0, f1, dur, peak, delay = 0) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime + delay, osc = this.ctx.createOscillator();
    osc.type = type; osc.frequency.setValueAtTime(f0, now); osc.frequency.exponentialRampToValueAtTime(Math.max(40, f1), now + dur);
    osc.connect(this._envGain(now, peak, dur)).connect(this.ctx.destination);
    osc.start(now); osc.stop(now + dur);
  }

  castWhoosh() { this._noiseBurst(0.24, 520, 1450, 0.14, 'bandpass'); }
  waterPlop() { this._tone('sine', 340, 110, 0.16, 0.18); this._noiseBurst(0.14, 700, 260, 0.09, 'lowpass'); }
  reelClick() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    if (now - this.lastReelClickAt < 0.065) return;
    this.lastReelClickAt = now; this._tone('triangle', 1280, 740, 0.03, 0.06);
  }
  dragScream(intensity = 0.8) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    if (now - this.lastDragAt < 0.12) return;
    this.lastDragAt = now;
    const freq = 920 + Math.min(1, Math.max(0, intensity)) * 680;
    this._tone('sawtooth', freq, freq * 1.12, 0.09, 0.06);
  }
  breachSplash() { this._noiseBurst(0.32, 980, 320, 0.2, 'lowpass'); this._tone('sine', 220, 95, 0.22, 0.16); }
  biteAlert() { this._tone('triangle', 680, 920, 0.08, 0.16, 0); this._tone('triangle', 920, 1220, 0.1, 0.16, 0.07); }
  scaleChime(grade = 'STANDARD') {
    const root = grade === 'TROPHY' ? 587.33 : grade === 'PRIME' ? 523.25 : 440;
    this._tone('sine', root, root, 0.18, 0.14, 0);
    this._tone('sine', root * 1.25, root * 1.25, 0.22, 0.13, 0.09);
    if (grade !== 'STANDARD') this._tone('triangle', root * 1.5, root * 1.5, 0.28, 0.14, 0.18);
  }
}
