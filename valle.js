// El Valle de los Ovillos: reglas y economía. Sin three.js ni DOM, para poder probarlo solo
// y llevarlo tal cual a cualquier plataforma. La parte que se ve está en valle3d.js.
// Coordenadas locales del valle: x de -13 a 13, z de -8 a 8. Los edificios van al fondo, a la izquierda; el prado, a la derecha.
'use strict';

const VALLE = {
  LIM: { x0: -13.4, x1: 13.4, z0: -8.4, z1: 8.4 },
  PRADO: { x0: 0.8, x1: 12.5, z0: -7.5, z1: 7.5 },
  ENTRADA: { x: -12.2, z: 3.2 },
  TIENDA: { x: -11.4, z: -3.3, r: 1.7 },
  ALMACEN: { x: -8, z: -5.9 }, DESCARGA: { x: -8, z: -3.1, r: 1.5 },   // delante del almacén
  TELAR: { x: -4.4, z: -5.9 },
  VENTA: { x: -1.2, z: -3.3, r: 1.5 },
  OVILLOS: 64, MADEJAS: [[2.5, -5], [10, -3.5], [5.5, 4.5], [11, 6]],
  POR_FIBRA: 2, GOLPES: 3, SUELTA: 8, T_OVILLO: 14, T_MADEJA: 38, MAX_SUELTOS: 48, VERSION: 1,
  FUERA_MIN: 60, FUERA_MAX: 2 * 3600, // con el juego cerrado: no cuenta menos de un minuto ni más de dos horas
  // nombre, descripción, coste base, crecimiento, nivel máximo
  MEJORAS: {
    moch: ['Mochila', 'Caben más ovillos en cada viaje', 12, 1.55, 40],
    asp: ['Aspiradora', 'Atrae los ovillos desde más lejos', 20, 1.75, 12],
    patas: ['Patas ligeras', 'Corres más por el valle', 30, 1.9, 8],
    telar: ['Telar', 'Hila fibra más deprisa', 25, 1.6, 60],
    precio: ['Mercado', 'Cada fibra se vende más cara', 45, 1.7, 60],
    ayu: ['Carretilla', 'Recoge ovillos sola y los lleva al almacén', 150, 1.65, 60],
  },
};

// Misiones del valle, en cadena y sin castigo: no caducan ni se pierden. Cada una: texto, qué número mira, meta y premio en monedas.
// Los números que miran solo crecen (totales y niveles), así que una misión nunca retrocede.
const VALLE_MISIONES = [
  ['Recoge 20 ovillos', 'ov', 20, 10], ['Vende fibra en el puesto', 'ventas', 1, 15], ['Compra una mejora en la tienda', 'niveles', 1, 20],
  ['Revienta una madeja gigante', 'mad', 1, 30], ['Hila 50 fibras', 'fib', 50, 50], ['Gana 300 monedas vendiendo', 'mon', 300, 80],
  ['Sube la mochila a nivel 3', 'moch', 3, 100], ['Compra la carretilla', 'ayu', 1, 150], ['Hila 500 fibras', 'fib', 500, 300],
  ['Suma 15 niveles de mejoras', 'niveles', 15, 500], ['Gana 10.000 monedas vendiendo', 'mon', 1e4, 1500], ['Sube la carretilla a nivel 5', 'ayu', 5, 3000],
];

// Lo que da cada mejora según su nivel. Regla del género: lo que da crece más despacio (×1,18–1,25 por nivel) que lo que cuesta (×1,55–1,9),
// para que cada nivel tarde un poco más que el anterior y el valle no se acabe en una tarde. Todo son fórmulas: no hay objetos que crezcan con la partida.
const ValleF = {
  capacidad: n => Math.round(10 * Math.pow(1.25, n)),
  // Cuántos ovillos cuenta cada ovillo del prado: crece con la mochila, para que llenarla cueste siempre unas 25 recogidas.
  valor: n => Math.max(1, Math.ceil(ValleF.capacidad(n) / 25)),
  radio: n => 0.85 + 0.32 * n,
  velocidad: n => 1 + 0.06 * n,
  telar: n => 1.2 * Math.pow(1.25, n),                 // fibras por segundo
  precio: n => Math.round(3 * Math.pow(1.18, n)),
  ayudante: n => n > 0 ? 0.8 * Math.pow(1.25, n - 1) : 0, // ovillos por segundo
  coste: (k, n) => Math.ceil(VALLE.MEJORAS[k][2] * Math.pow(VALLE.MEJORAS[k][3], n)),
  // 1.234 → «1234», 12.345 → «12,3 K», y sigue: M, B, T, aa, ab…
  cifra(v) {
    if (!(v >= 0) || !isFinite(v)) return v > 0 ? '∞' : '0'; if (v < 1e4) return String(Math.floor(v));
    let e = Math.min(Math.floor(Math.log10(v) / 3), 104), m = v / Math.pow(10, e * 3); if (m < 1 && e > 1) { e--; m = v / Math.pow(10, e * 3); } else if (m >= 1000 && e < 104) { e++; m = v / Math.pow(10, e * 3); } const u = ['', 'K', 'M', 'B', 'T'];
    const s = e < u.length ? u[e] : String.fromCharCode(97 + Math.floor((e - 5) / 26)) + String.fromCharCode(97 + (e - 5) % 26);
    return (m >= 100 ? String(Math.floor(m)) : (Math.floor(m * 10) / 10).toFixed(1).replace('.', ',')) + ' ' + s;
  },
};

class ValleNucleo {
  // res: la restauración del valle (restaura.js), si la hay. Mientras algo está enterrado o roto, no se recoge, no se descarga o no se hila.
  // cartera: la moneda única del juego, { mon, pon(v) }. Si no se pasa una (pruebas), el valle lleva la suya.
  constructor(semilla = 7, cartera = null) { this.semilla = semilla; this.res = null; this.propia = !cartera; this.cartera = cartera || { mon: 0, pon(v) { this.mon = v; } }; this.nuevo(); }
  nuevo() {
    if (this.propia) this.cartera.pon(0);
    this.s = { moch: 0, alm: 0, fib: 0, niv: { moch: 0, asp: 0, patas: 0, telar: 0, precio: 0, ayu: 0 }, tot: { ov: 0, fib: 0, mon: 0, ventas: 0, mad: 0 }, mis: 0 };
    Object.defineProperty(this.s, 'mon', { get: () => this.cartera.mon, set: v => this.cartera.pon(v) }); // las monedas no son del valle: son de todo el juego
    let r = this.semilla; const az = () => (r = (r * 16807) % 2147483647) / 2147483647, P = VALLE.PRADO;
    this.campo = []; let seguro = 0;
    while (this.campo.length < VALLE.OVILLOS && seguro++ < 4000) {
      const x = P.x0 + az() * (P.x1 - P.x0), z = P.z0 + az() * (P.z1 - P.z0);
      if (this.campo.some(o => Math.hypot(o.x - x, o.z - z) < 1.05) || VALLE.MADEJAS.some(m => Math.hypot(m[0] - x, m[1] - z) < 1.6)) continue;
      this.campo.push({ x, z, t: 0, c: this.campo.length % 5 });
    }
    this.madejas = VALLE.MADEJAS.map(([x, z]) => ({ x, z, vida: VALLE.GOLPES, t: 0 }));
    this.sueltos = []; this.resto = 0; this.restoA = 0; this.restoD = 0; this.ev = []; this.hila = 0;
  }
  get cap() { return ValleF.capacidad(this.s.niv.moch); }
  get llena() { return this.s.moch >= this.cap; }
  coste(k) { return ValleF.coste(k, this.s.niv[k]); }
  tope(k) { return this.s.niv[k] >= VALLE.MEJORAS[k][4]; }
  puede(k) { return !!VALLE.MEJORAS[k] && !this.tope(k) && this.s.mon >= this.coste(k); }
  compra(k) { if (!this.puede(k)) return false; this.s.mon -= this.coste(k); this.s.niv[k]++; this.ev.push(['mejora', k, this.s.niv[k]]); return true; }
  // Zarpazo a una madeja gigante: al tercero revienta y suelta ovillos por el suelo.
  golpe(x, z, dx, dz) {
    for (const m of this.madejas) {
      if (m.vida <= 0) continue; const ax = m.x - x, az = m.z - z, d = Math.hypot(ax, az) || 1; if (d > 2.1 || (ax * dx + az * dz) / d < 0.2) continue;
      m.vida--; this.ev.push(['golpe', m.x, m.z, m.vida]);
      if (m.vida <= 0) { m.t = VALLE.T_MADEJA; const L = VALLE.LIM; for (let i = 0; i < VALLE.SUELTA && this.sueltos.length < VALLE.MAX_SUELTOS; i++) { const a = i / VALLE.SUELTA * Math.PI * 2 + d, q = 1.1 + (i % 3) * 0.55; this.sueltos.push({ x: Math.max(L.x0 + 0.6, Math.min(L.x1 - 0.6, m.x + Math.sin(a) * q)), z: Math.max(L.z0 + 0.6, Math.min(L.z1 - 0.6, m.z + Math.cos(a) * q)), c: i % 5, t: 60 }); } this.s.tot.mad++; this.ev.push(['revienta', m.x, m.z]); }
      return true;
    }
    return false;
  }
  vende() { const n = Math.floor(this.s.fib); if (n < 1) return 0; const g = n * ValleF.precio(this.s.niv.precio); this.s.fib -= n; this.s.mon += g; this.s.tot.mon += g; this.s.tot.ventas++; this.ev.push(['venta', g, n]); return g; }
  // j: { x, z } del jugador en coordenadas del valle, o null si no está aquí. El valle sigue trabajando sin él.
  paso(dt, j) {
    const s = this.s; dt = Math.max(0, Math.min(dt, 0.25));
    for (const o of this.campo) if (o.t > 0) o.t -= dt;
    for (const m of this.madejas) if (m.vida <= 0 && (m.t -= dt) <= 0) { m.vida = VALLE.GOLPES; this.ev.push(['madeja', m.x, m.z]); }
    for (let i = this.sueltos.length - 1; i >= 0; i--) if ((this.sueltos[i].t -= dt) <= 0) this.sueltos.splice(i, 1);
    if (j) {
      const R = ValleF.radio(s.niv.asp), cap = this.cap, val = ValleF.valor(s.niv.moch);
      if (s.moch < cap) for (const o of this.campo) { if (o.t > 0 || Math.hypot(o.x - j.x, o.z - j.z) > R || this.res && !this.res.flor) continue; /* brotan cuando el valle florece */ o.t = VALLE.T_OVILLO; const q = Math.min(val, cap - s.moch); s.moch += q; s.tot.ov += q; this.ev.push(['coge', o.x, o.z, o.c]); if (s.moch >= cap) break; }
      if (s.moch < cap) for (let i = this.sueltos.length - 1; i >= 0; i--) { const o = this.sueltos[i]; if (Math.hypot(o.x - j.x, o.z - j.z) > R + 0.3) continue; this.sueltos.splice(i, 1); const q = Math.min(val, cap - s.moch); s.moch += q; s.tot.ov += q; this.ev.push(['coge', o.x, o.z, o.c]); if (s.moch >= cap) break; }
      if (s.moch >= cap && !this.avisada) { this.avisada = true; this.ev.push(['llena']); } if (s.moch < cap) this.avisada = false;
      const D = VALLE.DESCARGA; this.descarga = false;
      if (s.moch > 0 && (!this.res || this.res.hecha('alm')) && Math.hypot(D.x - j.x, D.z - j.z) < D.r) { this.descarga = true; this.restoD += dt * Math.max(12, cap * 0.9); const n = Math.min(s.moch, Math.floor(this.restoD)); if (n > 0) { this.restoD -= n; s.moch -= n; s.alm += n; this.ev.push(['descarga', n]); } } else this.restoD = 0;
    } else this.descarga = false;
    // la carretilla trae ovillos sola; el telar convierte los del almacén en fibra
    const a = ValleF.ayudante(s.niv.ayu); if (a > 0) { this.restoA += a * dt; const n = Math.floor(this.restoA); if (n > 0) { this.restoA -= n; s.alm += n; s.tot.ov += n; } }
    // El almacén y la fibra son siempre números enteros: lo que se ve es lo que se puede vender.
    const hay = this.res && !this.res.hecha('telar') ? 0 : Math.floor(s.alm / VALLE.POR_FIBRA); this.hila = hay > 0 ? 1 : 0;
    if (hay > 0) { this.resto += ValleF.telar(s.niv.telar) * dt; const f = Math.min(Math.floor(this.resto), hay); if (f > 0) { this.resto -= f; s.alm -= f * VALLE.POR_FIBRA; s.fib += f; s.tot.fib += f; } } else this.resto = 0;
    if (!isFinite(s.mon)) s.mon = Number.MAX_VALUE;
  }
  // Lo que el valle ha hecho solo durante `seg` segundos con el juego cerrado o en segundo plano.
  // Se calcula de una vez, sin simular: la carretilla trae ovillos y el telar hila lo que le da tiempo. No vende: eso lo hace el jugador.
  fuera(seg) {
    const s = this.s, real = typeof seg === 'number' && isFinite(seg) ? seg : 0; if (real < VALLE.FUERA_MIN || this.res && !this.res.hecha('telar')) return null;
    const t = Math.min(real, VALLE.FUERA_MAX), ov = Math.floor(ValleF.ayudante(s.niv.ayu) * t), fib = Math.min(Math.floor(ValleF.telar(s.niv.telar) * t), Math.floor((s.alm + ov) / VALLE.POR_FIBRA));
    if (ov < 1 && fib < 1) return null;
    s.alm = Math.min(1e300, s.alm + ov - fib * VALLE.POR_FIBRA); s.fib = Math.min(1e300, s.fib + fib); s.tot.ov = Math.min(1e300, s.tot.ov + ov); s.tot.fib = Math.min(1e300, s.tot.fib + fib);
    for (const o of this.campo) o.t = 0; for (const m of this.madejas) { m.vida = VALLE.GOLPES; m.t = 0; }
    return { seg: t, tope: real > VALLE.FUERA_MAX, ov, fib };
  }
  // La misión en curso: { texto, va, meta, hecha, premio }. Acabada la lista, siguen misiones de hilar cada vez más, sin fin.
  mision() {
    const s = this.s, L = VALLE_MISIONES; let texto, k, meta, premio;
    if (s.mis < L.length) [texto, k, meta, premio] = L[s.mis];
    else { const n = Math.min(s.mis - L.length, 90); meta = 2000 * Math.pow(3, n); premio = Math.round(meta * 0.6); texto = `Hila ${ValleF.cifra(meta)} fibras en total`; k = 'fib'; }
    const va = k === 'niveles' ? Object.values(s.niv).reduce((a, b) => a + b, 0) : k in s.niv ? s.niv[k] : s.tot[k];
    return { texto, va: Math.min(va, meta), meta, hecha: va >= meta, premio };
  }
  // Cobra la misión acabada y pasa a la siguiente. El premio no cuenta como «ganado vendiendo».
  cobra() { const m = this.mision(); if (!m.hecha) return 0; this.s.mon = Math.min(1e300, this.s.mon + m.premio); this.s.mis++; this.ev.push(['mision', m.premio]); return m.premio; }
  eventos() { const e = this.ev; this.ev = []; return e; }
  guarda() { const s = this.s; return { v: VALLE.VERSION, moch: s.moch, alm: s.alm, fib: s.fib, niv: { ...s.niv }, tot: { ...s.tot }, mis: s.mis }; }
  // Acepta solo números razonables: un guardado roto o de otra versión no rompe la partida.
  carga(d) {
    this.nuevo(); if (!d || typeof d !== 'object' || d.v !== VALLE.VERSION) return false; const s = this.s, n = (v, max) => typeof v === 'number' && isFinite(v) && v >= 0 ? Math.min(v, max) : 0;
    // Las partidas de cuando el valle tenía monedas propias las traen en d.mon: pasan a la cartera común.
    for (const k in s.niv) s.niv[k] = Math.floor(n(d.niv && d.niv[k], VALLE.MEJORAS[k][4]));
    s.moch = Math.floor(n(d.moch, this.cap)); s.alm = Math.floor(n(d.alm, 1e300)); s.fib = Math.floor(n(d.fib, 1e300)); const viejas = n(d.mon, 1e300); if (viejas > 0) s.mon = Math.min(1e300, s.mon + viejas); for (const k in s.tot) s.tot[k] = n(d.tot && d.tot[k], 1e300);
    s.mis = Math.floor(n(d.mis, 1e6));
    return true;
  }
}

if (typeof module !== 'undefined') module.exports = { VALLE, VALLE_MISIONES, ValleF, ValleNucleo };
