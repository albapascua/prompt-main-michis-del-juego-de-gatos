// Limpia el mundo: reglas de la primera montaña. Sin three.js ni DOM, para probarlas solas y llevarlas a Unity.
// La montaña es una rejilla: cada casilla guarda cuántos montoncitos tiene encima. Excavar quita, y lo que queda sin apoyo se derrumba.
'use strict';
const MUNDO1 = {
  NX: 60, NZ: 44, C: 0.5, X0: -15, Z0: -11, ALTO: 0.3, // casillas, lado de cada una, esquina y altura de un montoncito (metros)
  CACAS: 1e6, META: 0.97, PENDIENTE: 4, VERSION: 1,
  CIMA: { x: 5, z: -1, r: 10.6, alto: 24 },
  CALDERA: { x: -10.6, z: -4.6, r: 1.9 }, VENTA: { x: -10.6, z: 0.6, r: 1.6 }, TALLER: { x: -10.6, z: 5.4, r: 1.8 }, INICIO: { x: -7, z: -1.6 },
  FUENTE: { x: 2.5, z: 1.5 }, FOSILES: [{ x: 8, z: 3.5, y: 1, n: 'Sardina fósil' }, { x: 0.5, z: -5, y: 1, n: 'Ratón de cuerda antiguo' }, { x: 9, z: -4.5, y: 2, n: 'Cascabel perdido' }],
  POR_BRIQ: 5, MONEDAS: 3, DORADA: 260, DORADA_VALE: 25, GASTO: 0.12, // montoncitos por briquetas, monedas por briquetas, cada cuántos sale una dorada, briquetas por segundo y robot
  // nombre, precio, segundos entre golpes, montoncitos por golpe, alcance
  UTILES: [['Tus patas', 0, 0.24, 3, 0.75], ['Rastrillo', 60, 0.34, 9, 1.05], ['Pala', 350, 0.46, 26, 1.15], ['Aspiradora', 1800, 0.09, 10, 1.6]],
  // nombre, qué hace, precio base, crecimiento, tope
  MEJORAS: {
    moch: ['Mochila', 'Llevas más en cada viaje', 25, 1.75, 12], fuerza: ['Fuerza', 'Arrancas más en cada golpe', 40, 1.8, 10], horno: ['Caldera', 'Hace briquetas más deprisa', 50, 1.8, 10],
    gen: ['Generador', 'Quema briquetas y da energía a los robots', 500, 1, 1], robot: ['Robot excavador', 'Excava solo y lo lleva a la caldera. Gasta briquetas', 450, 1.9, 4],
  },
};
const MundoF = { capacidad: n => Math.round(40 * Math.pow(1.45, n)), fuerza: n => Math.pow(1.2, n), horno: n => 6 * Math.pow(1.5, n), coste: (k, n) => Math.ceil(MUNDO1.MEJORAS[k][2] * Math.pow(MUNDO1.MEJORAS[k][3], n)) };

class MundoNucleo {
  constructor() { this.nuevo(); }
  nuevo() {
    const M = MUNDO1, n = M.NX * M.NZ; this.h = new Uint8Array(n); this.sucio = true;
    for (let k = 0; k < n; k++) { const p = this.centro(k), a = Math.atan2(p.z - M.CIMA.z, p.x - M.CIMA.x), d = Math.hypot(p.x - M.CIMA.x, (p.z - M.CIMA.z) * 1.08) / (M.CIMA.r * (1 + 0.09 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 7))); this.h[k] = p.x < -6.6 ? 0 : Math.max(0, Math.round(M.CIMA.alto * Math.pow(Math.max(0, Math.cos(Math.min(1, d) * Math.PI / 2)), 1.25) + 1.6 * Math.sin(p.x * 1.7) * Math.sin(p.z * 1.9) * (d < 0.95 ? 1 : 0))); }
    for (let i = 0; i < 80 && this.derrumba(99) > 0; i++); this.total = this.queda = this.h.reduce((a, b) => a + b, 0);
    this.s = { util: 0, niv: { moch: 0, fuerza: 0, horno: 0, gen: 0, robot: 0 }, moch: 0, cacas: 0, briq: 0, mon: 0, sacadas: 0, fos: [0, 0, 0], fin: 0, dor: 0 };
    this.racha = 0; this.quieto = 9; this.tGolpe = 0; this.restoH = 0; this.restoG = 0; this.robots = []; this.ev = []; this.semilla = 11; this.caidos = 0;
  }
  azar() { return (this.semilla = this.semilla * 16807 % 2147483647) / 2147483647; }
  centro(k) { const M = MUNDO1; return { x: M.X0 + (k % M.NX + 0.5) * M.C, z: M.Z0 + (Math.floor(k / M.NX) + 0.5) * M.C }; }
  celda(x, z) { const M = MUNDO1, i = Math.floor((x - M.X0) / M.C), j = Math.floor((z - M.Z0) / M.C); return i < 0 || j < 0 || i >= M.NX || j >= M.NZ ? -1 : j * M.NX + i; }
  // Altura del suelo en metros, suavizada entre casillas: por encima se puede andar.
  altura(x, z) {
    const M = MUNDO1, u = Math.max(0, Math.min(M.NX - 1.001, (x - M.X0) / M.C - 0.5)), v = Math.max(0, Math.min(M.NZ - 1.001, (z - M.Z0) / M.C - 0.5)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, h = this.h, k = j * M.NX + i;
    return ((h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + M.NX] * (1 - a) + h[k + M.NX + 1] * a) * b) * M.ALTO;
  }
  // Pasada de derrumbe: lo que sobresale demasiado cae a la casilla vecina más baja. Nunca crea ni pierde nada.
  derrumba(max) {
    const M = MUNDO1, h = this.h; let q = 0; const lim = -6.6;
    for (let k = 0; k < h.length && q < max * 40; k++) { if (h[k] <= M.PENDIENTE) continue; const i = k % M.NX, j = Math.floor(k / M.NX); let b = -1, m = h[k]; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, c = j + dj; if (a < 0 || c < 0 || a >= M.NX || c >= M.NZ || M.X0 + (a + 0.5) * M.C < lim) continue; const w = h[c * M.NX + a]; if (w < m) { m = w; b = c * M.NX + a; } } if (b < 0 || h[k] - m <= M.PENDIENTE) continue; const n = Math.max(1, Math.floor((h[k] - m - M.PENDIENTE + 1) / 2)); h[k] -= n; h[b] += n; q += n; }
    if (q) this.sucio = true; return q;
  }
  // Por cuántas cacas cuenta cada montoncito en pantalla.
  get escala() { return MUNDO1.CACAS / this.total; }
  cifra(n) { return Math.round(n * this.escala); }
  get quedan() { return this.s.fin ? 0 : this.cifra(this.queda); }
  get parte() { return this.s.fin ? 1 : 1 - this.queda / this.total; }
  get cap() { return MundoF.capacidad(this.s.niv.moch); }
  get llena() { return this.s.moch >= this.cap; }
  get util() { return MUNDO1.UTILES[this.s.util]; }
  get porGolpe() { return Math.max(1, Math.round(this.util[3] * MundoF.fuerza(this.s.niv.fuerza) * (1 + 0.5 * this.racha))); }
  // Quita hasta n montoncitos alrededor de (x, z), empezando por lo más alto, para que se vea el mordisco.
  arranca(x, z, r, n) {
    const M = MUNDO1, l = []; for (let j = Math.max(0, Math.floor((z - r - M.Z0) / M.C)); j <= Math.min(M.NZ - 1, Math.floor((z + r - M.Z0) / M.C)); j++) for (let i = Math.max(0, Math.floor((x - r - M.X0) / M.C)); i <= Math.min(M.NX - 1, Math.floor((x + r - M.X0) / M.C)); i++) { const k = j * M.NX + i, p = this.centro(k); if (this.h[k] && Math.hypot(p.x - x, p.z - z) <= r) l.push(k); }
    let q = 0; while (q < n && l.length) { let b = 0; for (let i = 1; i < l.length; i++) if (this.h[l[i]] > this.h[l[b]]) b = i; const k = l[b]; this.h[k]--; q++; if (!this.h[k]) l.splice(b, 1); }
    if (q) { this.queda -= q; this.s.sacadas += q; this.sucio = true; } return q;
  }
  // j: { x, z, dir, cava } del jugador.
  paso(dt, j) {
    const M = MUNDO1, s = this.s; dt = Math.max(0, Math.min(dt, 0.1)); this.tGolpe -= dt; this.quieto += dt; if (this.quieto > 0.9) this.racha = Math.max(0, this.racha - dt * 0.7);
    if (j && !s.fin) {
      const U = this.util, px = j.x + Math.sin(j.dir) * 0.6, pz = j.z + Math.cos(j.dir) * 0.6;
      if (j.cava && this.tGolpe <= 0) { this.tGolpe = U[2]; if (this.llena) this.ev.push(['llena']); else { const q = this.arranca(px, pz, U[4], Math.min(this.porGolpe, this.cap - s.moch)); this.ev.push(['golpe', px, pz, q]); if (q) { s.moch += q; this.quieto = 0; this.racha = Math.min(1, this.racha + (s.util === 3 ? 0.015 : 0.045)); s.dor += q; if (s.dor >= M.DORADA) { s.dor -= M.DORADA; const v = M.DORADA_VALE * (1 + s.util); s.mon += v; this.ev.push(['dorada', px, pz, v]); } if (this.llena) this.ev.push(['tope']); } } }
    }
    if (j) {
      M.FOSILES.forEach((f, i) => { if (!s.fos[i] && Math.hypot(f.x - j.x, f.z - j.z) < 1.3 && this.h[this.celda(f.x, f.z)] <= f.y) { s.fos[i] = 1; s.mon += 60; this.ev.push(['fosil', i, f.x, f.z]); } });
      if (s.moch > 0 && !s.fin && Math.hypot(M.CALDERA.x - j.x, M.CALDERA.z - j.z) < M.CALDERA.r) { const q = Math.min(s.moch, Math.max(1, Math.ceil(this.cap * dt * 1.1))); s.moch -= q; s.cacas += q; this.ev.push(['vacia', q, s.moch]); }
      if (s.briq >= 1 && Math.hypot(M.VENTA.x - j.x, M.VENTA.z - j.z) < M.VENTA.r) { const q = Math.floor(s.briq), g = q * M.MONEDAS; s.briq -= q; s.mon += g; this.ev.push(['venta', g, q]); }
    }
    // la caldera convierte cacas en briquetas
    if (s.cacas >= M.POR_BRIQ) { this.restoH += MundoF.horno(s.niv.horno) * dt; const q = Math.min(Math.floor(this.restoH), Math.floor(s.cacas / M.POR_BRIQ)); if (q > 0) { this.restoH -= q; s.cacas -= q * M.POR_BRIQ; s.briq += q; this.ev.push(['briq', q]); } } else this.restoH = 0;
    // robots: con generador y briquetas, excavan y llevan solos
    const nr = s.niv.gen ? s.niv.robot : 0; while (this.robots.length < nr) this.robots.push({ x: M.CALDERA.x + 1.5, z: M.CALDERA.z + this.robots.length * 0.9, carga: 0, t: 0, dir: 0, va: null }); this.energia = nr > 0 && (s.briq >= 1 || this.restoG > 0); if (nr > 0 && this.energia && !s.fin) { this.restoG -= nr * M.GASTO * dt; if (this.restoG <= 0 && s.briq >= 1) { s.briq--; this.restoG += 1; } }
    if (this.energia) for (const r of this.robots) this.robot(r, dt);
    this.caidos = s.fin ? 0 : this.derrumba(3);
    if (!s.fin && this.parte >= M.META) { s.fin = 1; this.queda = 0; this.h.fill(0); this.sucio = true; this.ev.push(['fin']); }
  }
  robot(r, dt) {
    const M = MUNDO1, vuelta = r.carga >= 60 || this.s.fin; if (this.s.fin && !r.carga) { r.quieto = true; return; }
    if (!vuelta && (!r.va || !this.h[r.va.k])) { let b = -1, m = 1e9; for (let k = 0; k < this.h.length; k += 1) { if (!this.h[k]) continue; const p = this.centro(k), d = Math.hypot(p.x - r.x, p.z - r.z) + this.azar() * 3; if (d < m) { m = d; b = k; } } r.va = b < 0 ? null : { k: b, ...this.centro(b) }; if (!r.va) return; }
    const d = vuelta ? { x: M.CALDERA.x + 1.2, z: M.CALDERA.z } : r.va, ax = d.x - r.x, az = d.z - r.z, l = Math.hypot(ax, az); if (l > (vuelta ? 0.6 : 0.8)) { r.x += ax / l * 2.6 * dt; r.z += az / l * 2.6 * dt; r.dir = Math.atan2(ax, az); r.cava = false; }
    else if (vuelta) { this.s.cacas += r.carga; this.ev.push(['robot', r.carga]); r.carga = 0; r.va = null; } else { r.cava = true; if ((r.t -= dt) <= 0) { r.t = 0.35; r.carga += this.arranca(r.va.x, r.va.z, 0.9, 5); } }
  }
  coste(k) { return k === 'util' ? (MUNDO1.UTILES[this.s.util + 1] || [0, Infinity])[1] : MundoF.coste(k, this.s.niv[k]); }
  tope(k) { return k === 'util' ? this.s.util >= MUNDO1.UTILES.length - 1 : this.s.niv[k] >= MUNDO1.MEJORAS[k][4]; }
  visible(k) { return k === 'gen' ? this.s.util >= 1 : k === 'robot' ? this.s.niv.gen > 0 : true; }
  puede(k) { return !this.tope(k) && this.visible(k) && this.s.mon >= this.coste(k); }
  compra(k) { if (!this.puede(k)) return false; this.s.mon -= this.coste(k); if (k === 'util') this.s.util++; else this.s.niv[k]++; this.ev.push(['compra', k]); return true; }
  get algo() { return this.puede('util') || Object.keys(MUNDO1.MEJORAS).some(k => this.puede(k)); }
  // Qué conviene hacer ahora: [texto, sitio]
  tarea() {
    const s = this.s, M = MUNDO1; if (s.fin) return ['El parque ha vuelto', null]; if (this.llena) return ['¡Mochila llena! Vacíala en la caldera', M.CALDERA]; if (s.sacadas < 6) return ['Acércate a la montaña y excava con tus patas', M.CIMA];
    if (this.algo) return ['Tienes monedas: mejora en el taller', M.TALLER]; if (s.briq >= 8 && s.moch < this.cap * 0.5) return ['Vende las briquetas', M.VENTA]; if (s.util < 1 && s.moch >= this.cap * 0.95) return ['Lleva las cacas a la caldera', M.CALDERA]; return [s.util < 1 ? 'Sigue excavando y llena la mochila' : 'Descubre qué hay debajo', null];
  }
  eventos() { const e = this.ev; this.ev = []; return e; }
  guarda() { const s = this.s; let h = ''; for (const v of this.h) h += String.fromCharCode(48 + v); return { v: MUNDO1.VERSION, h, s: { ...s, niv: { ...s.niv }, fos: [...s.fos] } }; }
  // Solo acepta números razonables: un guardado roto empieza de nuevo sin romper nada.
  carga(d) {
    this.nuevo(); if (!d || typeof d !== 'object' || d.v !== MUNDO1.VERSION || typeof d.h !== 'string' || d.h.length !== this.h.length || !d.s || typeof d.s !== 'object') return false; const n = (v, max) => typeof v === 'number' && isFinite(v) && v > 0 ? Math.min(Math.floor(v), max) : 0, s = this.s, e = d.s;
    let q = 0; const h = new Uint8Array(this.h.length); for (let i = 0; i < h.length; i++) { const v = d.h.charCodeAt(i) - 48; if (!(v >= 0 && v <= 70)) return false; q += h[i] = v; } if (q > this.total) return false; this.h = h; this.queda = q; this.sucio = true;
    s.util = n(e.util, MUNDO1.UTILES.length - 1); for (const k in s.niv) s.niv[k] = n(e.niv && e.niv[k], MUNDO1.MEJORAS[k][4]); for (const k of ['cacas', 'briq', 'mon', 'sacadas', 'dor']) s[k] = n(e[k], 1e12); s.moch = n(e.moch, this.cap); s.fos = s.fos.map((_, i) => Array.isArray(e.fos) && e.fos[i] === 1 ? 1 : 0); s.fin = e.fin === 1 ? 1 : 0; if (s.fin) { this.h.fill(0); this.queda = 0; } return true;
  }
}
if (typeof module !== 'undefined') module.exports = { MUNDO1, MundoF, MundoNucleo };
