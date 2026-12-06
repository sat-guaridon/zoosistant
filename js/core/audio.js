import { S } from './store.js';

export const Audio2 = {
  ctx: null,
  master: null,
  pad: null,

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.gainValue();
      this.master.connect(this.ctx.destination);
    } catch (e) { this.ctx = null; }
  },

  gainValue() {
    return S.sound ? (S.devices.station.volume / 100) * 0.5 : 0;
  },

  syncVolume() {
    if (this.master) this.master.gain.value = this.gainValue();
    if (!S.sound) this.stopMusic();
    else if (S.music.playing && !this.pad) this.startMusic();
  },

  tone(freq, dur, type = 'sine', vol = 0.28, slideTo) {
    if (!S.sound) return;
    this.init();
    if (!this.ctx) return;
    const c = this.ctx;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.linearRampToValueAtTime(vol, c.currentTime + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    osc.connect(g); g.connect(this.master);
    osc.start(); osc.stop(c.currentTime + dur + 0.05);
  },

  tap() { this.tone(1150, 0.05, 'sine', 0.1); },
  pop() { this.tone(620, 0.16, 'sine', 0.32, 200); this.tone(900, 0.08, 'triangle', 0.14); },
  chime() { this.tone(659, 0.18, 'sine', 0.22); setTimeout(() => this.tone(880, 0.3, 'sine', 0.2), 130); },
  success() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.tone(f, 0.24, 'sine', 0.18), i * 85)); },
  error() { this.tone(220, 0.18, 'square', 0.12); setTimeout(() => this.tone(180, 0.24, 'square', 0.1), 140); },

  bark() {
    if (!S.sound) return;
    this.init();
    if (!this.ctx) return;
    const c = this.ctx;
    for (let k = 0; k < 2; k++) {
      const t = c.currentTime + k * 0.19;
      const osc = c.createOscillator();
      const g = c.createGain();
      const filter = c.createBiquadFilter();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(200, t);
      osc.frequency.exponentialRampToValueAtTime(110, t + 0.12);
      filter.type = 'lowpass'; filter.frequency.value = 900;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.28, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      osc.connect(filter); filter.connect(g); g.connect(this.master);
      osc.start(t); osc.stop(t + 0.2);
    }
  },

  startMusic() {
    this.init();
    if (!this.ctx || !S.sound || this.pad) return;
    const c = this.ctx;
    const nodes = [];
    [220, 277.2, 329.6, 440].forEach((f, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      const lfo = c.createOscillator();
      const lfoGain = c.createGain();
      const filter = c.createBiquadFilter();
      osc.type = 'sine';
      osc.frequency.value = f * (1 + (i - 1.5) * 0.002);
      filter.type = 'lowpass'; filter.frequency.value = 800;
      g.gain.value = 0.05;
      lfo.frequency.value = 0.07 + i * 0.03;
      lfoGain.gain.value = 0.03;
      lfo.connect(lfoGain); lfoGain.connect(g.gain);
      osc.connect(filter); filter.connect(g); g.connect(this.master);
      osc.start(); lfo.start();
      nodes.push(osc, lfo);
    });
    this.pad = nodes;
  },

  stopMusic() {
    if (!this.pad) return;
    this.pad.forEach((n) => { try { n.stop(); } catch (e) { /* already stopped */ } });
    this.pad = null;
  }
};