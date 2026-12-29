// La restauración del valle: reglas. Sin three.js ni DOM, para poder probarlas solas.
// El valle empieza enterrado en pelusas. Al limpiarlo vuelve el color por donde se pasa, y nada de lo limpio se vuelve a ensuciar.
'use strict';
const REST = (() => {
  const V = typeof VALLE !== 'undefined' ? VALLE : require('./valle.js').VALLE;
  return {
    V, NX: 40, NZ: 28, PELUSAS: 1e6, META: 0.9, TAPA: 1.5, DESPEJA: 2.9, GOLPES: 3, SUELTA: 4, RITMO: 9, OVILLO: 24, TURBO: 0.6, // celdas de pelusa que hacen un ovillo; cuánto crece el remolino con la racha
   
    ENREDOS: [[-10.2, 6.6], [-5.6, 1.7], [-1.6, 5.9], [4.2, 0.4], [8.7, 1.2]], // además de las cuatro madejas del prado, que también tapan
    // obras, en orden: qué piden, cuánto en total, en cuántas fases y dónde se entrega
    OBRAS: {
      alm: { nombre: 'el almacén', pide: 'ovillos', total: 12, fases: 3, x: V.DESCARGA.x, z: V.DESCARGA.z, r: V.DESCARGA.r, ex: V.ALMACEN.x, ez: V.ALMACEN.z },
      telar: { nombre: 'el telar', pide: 'ovillos', total: 24, fases: 4, x: -4.4, z: -3.2, r: 1.4, ex: V.TELAR.x, ez: V.TELAR.z },
      refu: { nombre: 'el refugio', pide: 'fibra', total: 40, fases: 4, x: 2.2, z: -7, r: 1.5, ex: 2.2, ez: -8 },
    },
    ESTADOS: ['', 'Abandonado', 'Limpiándose', 'En obras', 'Restaurado', 'Lleno de vida'],
  };
})();

class RestauraNucleo {
  constructor(valle) { this.n = valle; valle.res = this; this.nuevo(); }
  nuevo() { this.c = new Uint8Array(REST.NX * REST.NZ); this.limpias = 0; this.enr = REST.ENREDOS.map(([x, z]) => ({ x, z, vida: REST.GOLPES })); this.mad = REST.V.MADEJAS.map(() => false); this.ob = { alm: 0, telar: 0, refu: 0 }; this.flor = false; this.resto = 0; this.lana = 0; this.racha = 0; this.sinLimpiar = 0; this.ev = []; }
  celda(x, z) { const L = REST.V.LIM, i = Math.floor((x - L.x0) / (L.x1 - L.x0) * REST.NX), j = Math.floor((z - L.z0) / (L.z1 - L.z0) * REST.NZ); return Math.max(0, Math.min(REST.NZ - 1, j)) * REST.NX + Math.max(0, Math.min(REST.NX - 1, i)); }
  centro(k) { const L = REST.V.LIM; return { x: L.x0 + (k % REST.NX + 0.5) * (L.x1 - L.x0) / REST.NX, z: L.z0 + (Math.floor(k / REST.NX) + 0.5) * (L.z1 - L.z0) / REST.NZ }; }
  limpia(x, z) { return this.c[this.celda(x, z)] === 1; }
  hecha(k) { return this.ob[k] >= REST.OBRAS[k].total; }
  fase(k) { const o = REST.OBRAS[k]; return Math.floor(this.ob[k] / o.total * o.fases + 1e-9); }
  get parte() { return this.limpias / this.c.length; }
  get pelusas() { return Math.round(REST.PELUSAS * (1 - this.parte)); }
  get estado() { return this.flor ? (this.hecha('refu') ? 5 : 4) : this.ob.alm > 0 ? 3 : this.parte > 0.04 ? 2 : 1; }
  // Cuánto falta para el valle entero, de 0 a 1. Nunca baja.
  get total() { return (this.flor ? 0.5 : 0.5 * Math.min(1, this.parte / REST.META)) + 0.15 * Math.min(1, this.ob.alm / REST.OBRAS.alm.total) + 0.15 * Math.min(1, this.ob.telar / REST.OBRAS.telar.total) + 0.2 * Math.min(1, this.ob.refu / REST.OBRAS.refu.total); }
  // Un enredo (o una madeja del prado que aún no se ha roto nunca) no deja limpiar lo que tiene debajo.
  // Hasta dónde aspira: la mejora de la tienda, más la racha de ir limpiando sin parar.
  get radio() { return (ValleRadio(this.n.s.niv.asp) + 0.2) * (1 + REST.TURBO * this.racha); }
  // Celdas que aún caben en la mochila: con ella llena no se limpia.
  get cabe() { return Math.max(0, (this.n.cap - this.n.s.moch) * REST.OVILLO - this.lana); }
  // Lo aspirado se enrolla en ovillos que van a la mochila.
  enrolla(q) { this.lana += q; const o = Math.min(Math.floor(this.lana / REST.OVILLO), this.n.cap - this.n.s.moch); if (o < 1) return; this.lana -= o * REST.OVILLO; this.n.s.moch += o; this.n.s.tot.ov += o; this.ev.push(['ovillo', o]); if (this.n.llena) this.lana = 0; }
  tapada(x, z) { return this.enr.some(e => e.vida > 0 && Math.hypot(e.x - x, e.z - z) < REST.TAPA) || this.mad.some((rota, i) => !rota && Math.hypot(REST.V.MADEJAS[i][0] - x, REST.V.MADEJAS[i][1] - z) < REST.TAPA); }
  barre(x, z, R, fuerza = false, tope = Infinity) {
    const L = REST.V.LIM, dx = (L.x1 - L.x0) / REST.NX, dz = (L.z1 - L.z0) / REST.NZ; let q = 0;
    const i0 = Math.max(0, Math.floor((x - R - L.x0) / dx)), i1 = Math.min(REST.NX - 1, Math.floor((x + R - L.x0) / dx)), j0 = Math.max(0, Math.floor((z - R - L.z0) / dz)), j1 = Math.min(REST.NZ - 1, Math.floor((z + R - L.z0) / dz));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * REST.NX + i; if (this.c[k] || q >= tope) continue; const p = this.centro(k); if (Math.hypot(p.x - x, p.z - z) > R || !fuerza && this.tapada(p.x, p.z)) continue; this.c[k] = 1; q++; }
    if (q) { this.limpias += q; this.ev.push(['barre', q, x, z]); } return q;
  }
  golpe(x, z, dx, dz) {
    for (const e of this.enr) { if (e.vida <= 0) continue; const ax = e.x - x, az = e.z - z, d = Math.hypot(ax, az) || 1; if (d > 2.1 || (ax * dx + az * dz) / d < 0.2) continue; e.vida--; this.ev.push(['enredo', e.x, e.z, e.vida]); if (e.vida <= 0) { this.suelta(e.x, e.z); this.barre(e.x, e.z, REST.DESPEJA, true); } return true; }
    return false;
  }
  suelta(x, z) { const L = REST.V.LIM; for (let i = 0; i < REST.SUELTA && this.n.sueltos.length < REST.V.MAX_SUELTOS; i++) { const a = i / REST.SUELTA * Math.PI * 2 + 0.6; this.n.sueltos.push({ x: Math.max(L.x0 + 0.6, Math.min(L.x1 - 0.6, x + Math.sin(a) * 1.3)), z: Math.max(L.z0 + 0.6, Math.min(L.z1 - 0.6, z + Math.cos(a) * 1.3)), c: i % 5, t: 600 }); } }
  // La obra que toca ahora, o null. El telar espera al almacén; el refugio, a que el valle florezca.
  get obra() { return !this.hecha('alm') ? 'alm' : !this.hecha('telar') ? 'telar' : this.flor && !this.hecha('refu') ? 'refu' : null; }
  paso(dt, j) {
    dt = Math.max(0, Math.min(dt, 0.25)); const s = this.n.s, k = this.obra;
    REST.V.MADEJAS.forEach(([x, z], i) => { if (!this.mad[i] && this.n.madejas[i].vida <= 0) { this.mad[i] = true; this.barre(x, z, REST.DESPEJA, true); } });
    if (j && !this.flor) { if ((this.sinLimpiar += dt) > 0.6) this.racha = Math.max(0, this.racha - dt * 0.6); const R = this.radio, q = this.barre(j.x, j.z, R, false, this.cabe); if (q) { this.sinLimpiar = 0; this.racha = Math.min(1, this.racha + q * 0.006); this.enrolla(q); } else if (this.cabe <= 0 && !this.limpia(j.x, j.z)) this.ev.push(['lleno']); }
    if (j && k) {
      const o = REST.OBRAS[k], de = o.pide === 'fibra' ? 'fib' : 'moch';
      if (Math.hypot(o.x - j.x, o.z - j.z) < o.r && s[de] >= 1) {
        this.resto += dt * REST.RITMO; const q = Math.min(Math.floor(this.resto), Math.floor(s[de]), o.total - this.ob[k]);
        if (q > 0) { this.resto -= q; const f = this.fase(k); s[de] -= q; this.ob[k] += q; this.ev.push(['entrega', k, q]); if (this.fase(k) > f) this.ev.push(['fase', k, this.fase(k)]); if (this.hecha(k)) { this.ev.push(['obra', k]); this.barre(o.ex, o.ez, 3.4, true); } }
      } else this.resto = 0;
    } else this.resto = 0;
    if (!this.flor && this.parte >= REST.META && this.hecha('alm') && this.hecha('telar')) { this.flor = true; this.c.fill(1); this.limpias = this.c.length; this.enr.forEach(e => { e.vida = 0; }); this.mad.fill(true); this.ev.push(['flor']); }
  }
  // Qué toca ahora: { texto, va, meta }. null si ya está todo hecho.
  tarea() {
    const k = this.obra, o = REST.OBRAS[k]; if (this.estado === 5) return null;
    if (k && (k === 'refu' || this.ob[k] > 0 || this.n.s.moch >= Math.min(8, this.n.cap) || this.n.llena || this.parte >= REST.META)) return { texto: `${k === 'refu' ? 'Levanta' : 'Repara'} ${o.nombre} con ${o.pide}`, va: this.ob[k], meta: o.total, k };
    if (this.n.llena && !this.flor) return { texto: 'Lleva la lana al almacén', va: 0, meta: 1, k: '', llena: true };
    return { texto: 'Limpia el valle', va: Math.min(this.parte / REST.META, 1), meta: 1, k: '' };
  }
  eventos() { const e = this.ev; this.ev = []; return e; }
  todo() { this.c.fill(1); this.limpias = this.c.length; this.enr.forEach(e => { e.vida = 0; }); this.mad.fill(true); for (const k in this.ob) this.ob[k] = REST.OBRAS[k].total; this.flor = true; }
  guarda() { let h = ''; for (let i = 0; i < this.c.length; i += 4) h += (this.c[i] | this.c[i + 1] << 1 | this.c[i + 2] << 2 | this.c[i + 3] << 3).toString(16); return { v: 1, c: h, e: this.enr.map(e => e.vida), m: this.mad.map(Number), ob: { ...this.ob }, l: this.lana, flor: this.flor ? 1 : 0 }; }
  // antigua: la partida es de antes de la restauración y ya había jugado en el valle. No se le quita nada: solo le falta el refugio.
  carga(d, antigua = false) {
    this.nuevo(); if (antigua) { this.todo(); this.ob.refu = 0; return; } if (!d || typeof d !== 'object' || d.v !== 1) return;
    if (d.flor === 1) this.todo(); else if (typeof d.c === 'string') { for (let i = 0; i < this.c.length; i++) this.c[i] = (parseInt(d.c[i >> 2], 16) || 0) >> (i & 3) & 1; this.limpias = this.c.reduce((a, b) => a + b, 0); this.enr.forEach((e, i) => { const x = Array.isArray(d.e) ? d.e[i] : NaN; e.vida = Number.isInteger(x) && x >= 0 ? Math.min(x, REST.GOLPES) : REST.GOLPES; }); this.mad = this.mad.map((_, i) => Array.isArray(d.m) && d.m[i] === 1); }
    this.lana = Number.isInteger(d.l) && d.l > 0 && !this.flor ? Math.min(d.l, REST.OVILLO - 1) : 0;
    for (const k in this.ob) { const x = d.ob && d.ob[k]; this.ob[k] = typeof x === 'number' && isFinite(x) && x > 0 ? Math.min(Math.floor(x), REST.OBRAS[k].total) : 0; } if (this.flor) { this.ob.alm = REST.OBRAS.alm.total; this.ob.telar = REST.OBRAS.telar.total; }
  }
}
const ValleRadio = n => (typeof ValleF !== 'undefined' ? ValleF : require('./valle.js').ValleF).radio(n);
if (typeof module !== 'undefined') module.exports = { REST, RestauraNucleo };
