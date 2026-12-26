// Sonidos hechos al momento, sin archivos.
'use strict';
const Son = {
  c: null, si: true,
  abre() { try { if (!this.c) { this.c = new (window.AudioContext || window.webkitAudioContext)(); this.m = this.c.createGain(); this.m.gain.value = this.si ? 0.5 : 0; const k = this.c.createDynamicsCompressor(); this.m.connect(k); k.connect(this.c.destination); const n = this.c.sampleRate, b = this.r = this.c.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; } if (this.c.state === 'suspended') this.c.resume(); } catch (e) { } },
  pon(v) { this.si = v; if (this.m) this.m.gain.value = v ? 0.5 : 0; },
  sobre(v, a, d, t = this.c.currentTime) { const g = this.c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); g.connect(this.m); return g; },
  ruido(v, a, d, f, q = 1, tipo = 'bandpass', f2) { if (!this.c) return; const t = this.c.currentTime, s = this.c.createBufferSource(); s.buffer = this.r; s.loop = true; const b = this.c.createBiquadFilter(); b.type = tipo; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + a + d); b.Q.value = q; s.connect(b); b.connect(this.sobre(v, a, d)); s.start(t, Math.random() * 0.5); s.stop(t + a + d + 0.05); },
  tono(f, f2, v, a, d, tipo = 'sine') { if (!this.c) return; const t = this.c.currentTime, o = this.c.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + a + d); o.connect(this.sobre(v, a, d)); o.start(t); o.stop(t + a + d + 0.05); },
  // maullido: dos osciladores y dos formantes que se abren y se cierran («m-i-a-u»)
  miau(tono = 1, dur = 0.5, fuerza = 0.5, queja = 0) {
    if (!this.c) return; const t = this.c.currentTime, g = this.sobre(fuerza, 0.05, dur, t), f0 = 520 * tono, suma = this.c.createGain(); suma.gain.value = 0.5;
    for (const [tipo, m, v] of [['sawtooth', 1, 0.6], ['triangle', 1.003, 0.8]]) { const o = this.c.createOscillator(), og = this.c.createGain(); og.gain.value = v; o.type = tipo; o.frequency.setValueAtTime(f0 * m * 0.82, t); o.frequency.linearRampToValueAtTime(f0 * m * 1.22, t + dur * 0.32); o.frequency.linearRampToValueAtTime(f0 * m * 0.74, t + dur); if (queja) { const l = this.c.createOscillator(), lg = this.c.createGain(); l.frequency.value = 8.5; lg.gain.value = f0 * 0.07; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + 0.1); } o.connect(og); og.connect(suma); o.start(t); o.stop(t + dur + 0.1); }
    for (const [a, b, c2, q, v] of [[420, 1050, 500, 5, 1], [2300, 1500, 900, 7, 0.55]]) { const b1 = this.c.createBiquadFilter(), bg = this.c.createGain(); b1.type = 'bandpass'; b1.Q.value = q; b1.frequency.setValueAtTime(a, t); b1.frequency.linearRampToValueAtTime(b, t + dur * 0.4); b1.frequency.linearRampToValueAtTime(c2, t + dur); bg.gain.value = v * 3; suma.connect(b1); b1.connect(bg); bg.connect(g); }
  },
  bufido() { this.ruido(0.5, 0.03, 0.32, 5200, 0.7, 'bandpass', 2600); },
  zas() { this.ruido(0.35, 0.01, 0.12, 1800, 1.2, 'bandpass', 5200); },
  pum(k = 1) { this.tono(190, 48, 0.8 * k, 0.004, 0.2); this.ruido(0.5 * k, 0.002, 0.09, 900, 0.8); },
  teja() { this.ruido(0.28, 0.002, 0.12, 2400 + Math.random() * 900, 6); this.tono(900 + Math.random() * 300, 500, 0.1, 0.002, 0.08, 'triangle'); },
  ronroneo() { if (!this.c) return; for (let i = 0; i < 22; i++) setTimeout(() => this.ruido(0.5, 0.004, 0.03, 150, 1.4, 'lowpass'), i * 42); },
  come() { [0, 110, 220].forEach(x => setTimeout(() => this.ruido(0.4, 0.004, 0.05, 1200, 2), x)); this.tono(620, 1240, 0.16, 0.02, 0.22, 'triangle'); },
  salta() { this.tono(300, 620, 0.13, 0.01, 0.12, 'triangle'); },
  gana() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.tono(f, f, 0.2, 0.01, 0.3, 'triangle'), i * 120)); },
  cristal() { this.ruido(0.5, 0.002, 0.22, 4200, 1.2, 'highpass'); for (let i = 0; i < 6; i++) setTimeout(() => this.tono(2200 + Math.random() * 2600, 1800, 0.12, 0.001, 0.16, 'triangle'), i * 28 + Math.random() * 40); },
  toc(k = 1) { this.tono(260, 110, 0.35 * k, 0.002, 0.07, 'triangle'); this.ruido(0.18 * k, 0.001, 0.04, 1500, 1.5); },
  rasca() { this.ruido(0.3, 0.02, 0.13, 3000, 2.2, 'bandpass', 1700); },
  pienso() { for (let i = 0; i < 16; i++) setTimeout(() => this.ruido(0.25, 0.001, 0.03, 2600 + Math.random() * 1500, 4), i * 38); },
  logro() { [659, 880, 1175].forEach((f, i) => setTimeout(() => this.tono(f, f, 0.16, 0.01, 0.24, 'triangle'), i * 90)); },
};
