// Prueba de las reglas de restauración, sin navegador: node pruebas/restaura-nucleo.js
const assert = require('assert'), { VALLE, ValleF, ValleNucleo } = require('../valle.js'), { REST, RestauraNucleo } = require('../restaura.js');
let n = 0; const ok = (c, m) => { assert(c, m); n++; }, copia = x => JSON.parse(JSON.stringify(x));
const par = () => { const v = new ValleNucleo(), r = new RestauraNucleo(v); return { v, r }; };
{ const { v, r } = par(); ok(r.estado === 1 && r.pelusas === 1e6 && r.total === 0 && r.tarea().texto === 'Limpia el valle', 'empieza abandonado, con un millón de pelusas');
  const o = v.campo.find(o => !r.tapada(o.x, o.z)); v.paso(0.016, o); ok(v.s.moch === 0, 'no se recoge lo que está enterrado'); r.paso(0.016, o); ok(v.s.moch * REST.OVILLO + r.lana === r.limpias && r.limpias > 5 && r.pelusas < 1e6, 'lo limpiado se enrolla en la mochila: quedan ' + r.pelusas);
  ok(r.racha > 0 && r.radio > ValleF.radio(0) + 0.2, 'limpiar hace racha y ensancha el remolino'); r.racha = 0; const antes = r.limpias; r.paso(0.016, o); ok(r.limpias === antes, 'lo limpio no se cuenta dos veces'); }
{ const { v, r } = par(); let i = 0; const L = VALLE.LIM; while (!v.llena && i++ < 4000) r.paso(0.016, { x: L.x0 + i * 0.05 % 26, z: 7.6 - Math.floor(i / 520) * 2 }); ok(v.llena && v.s.moch === v.cap && r.limpias === v.cap * REST.OVILLO, 'la mochila se llena justo: ' + r.limpias); r.eventos();
  const q = r.limpias, p = { x: 0, z: -1 }; r.paso(0.016, p); ok(r.limpias === q && !r.limpia(p.x, p.z) && r.eventos().some(e => e[0] === 'lleno') && r.tarea().k === 'alm', 'con la mochila llena no se limpia y se dice adónde ir'); for (let i = 0; i < 90; i++) r.paso(1 / 60, REST.OBRAS.alm); ok(r.ob.alm >= 10 && !v.llena, 'al vaciarla en la obra'); r.paso(0.016, p); ok(r.limpias > q && r.limpia(p.x, p.z), 'se vuelve a limpiar');
  r.ob.alm = 12; r.ob.telar = 24; v.s.moch = v.cap; r.lana = 0; ok(r.obra === null && r.tarea().llena, 'sin obras se manda al almacén'); for (let i = 0; i < 90; i++) v.paso(1 / 60, VALLE.DESCARGA); ok(!v.llena, 'y allí se vacía'); }
{ const { v, r } = par(), [x, z] = REST.ENREDOS[1]; r.paso(0.016, { x, z }); ok(!r.limpia(x, z), 'un enredo no deja limpiar debajo'); ok(!r.golpe(x - 1, z, -1, 0), 'de espaldas no se golpea'); for (let i = 0; i < 3; i++) ok(r.golpe(x - 1, z, 1, 0), 'golpe ' + i); ok(!r.golpe(x - 1, z, 1, 0) && r.limpia(x, z) && v.sueltos.length === REST.SUELTA, 'al tercero revienta, despeja y suelta ovillos');
  const M = VALLE.MADEJAS[0]; for (let i = 0; i < 3; i++) v.golpe(M[0] - 1, M[1], 1, 0); r.paso(0.016, null); ok(r.limpia(M[0], M[1]) && r.mad[0], 'reventar una madeja también despeja'); }
{ const { v, r } = par(), A = REST.OBRAS.alm, T = REST.OBRAS.telar, en = (o, s) => { for (let i = 0; i < s * 60; i++) { r.paso(1 / 60, o); v.paso(1 / 60, o); } };
  r.c.fill(1); // sin pelusas alrededor, para que las cuentas sean exactas
  v.s.moch = 10; en(A, 3); ok(r.ob.alm === 10 && v.s.moch === 0 && v.s.alm === 0 && r.fase('alm') === 2, 'el almacén se paga a plazos con la mochila'); v.s.moch = 10; en(A, 3); ok(r.hecha('alm') && r.ob.alm === 12 && v.s.moch === 0 && v.s.alm === 8, 'al acabarlo, el resto ya se descarga: ' + v.s.alm);
  ok(v.s.fib === 0 && v.fuera(3600) === null, 'sin telar no se hila, tampoco con el juego cerrado'); v.s.niv.moch = 5; v.s.moch = 30; en(T, 5); ok(r.hecha('telar') && v.s.moch === 6 && v.s.fib > 0, 'el telar reparado hila');
  ok(r.obra === null && !r.flor, 'el refugio espera a que el valle florezca'); v.s.fib = 50; en(REST.OBRAS.refu, 1); ok(r.ob.refu === 0, 'y no acepta fibra antes'); }
// guardado
{ const { v, r } = par(); r.paso(0.016, { x: 0.3, z: 2.2 }); r.lana = r.lana || 3; r.golpe(REST.ENREDOS[0][0] - 1, REST.ENREDOS[0][1], 1, 0); ok(r.lana > 0, 'hay lana a medio enrollar'); v.s.moch = 5; for (let i = 0; i < 60; i++) r.paso(1 / 60, REST.OBRAS.alm);
  const g = copia(r.guarda()), b = par(); b.r.carga(g); ok(JSON.stringify(b.r.guarda()) === JSON.stringify(g) && b.r.limpias === r.limpias && b.r.enr[0].vida === 2 && b.r.ob.alm === r.ob.alm && r.ob.alm >= 5 && b.r.lana === r.lana, 'lo limpio y las obras se guardan: ' + JSON.stringify(g).length + ' letras');
  const vieja = par(); vieja.r.carga(undefined, true); ok(vieja.r.estado === 4 && vieja.r.hecha('telar') && !vieja.r.hecha('refu'), 'a una partida de antes no se le quita el valle');
  for (const x of [null, 5, 'x', {}, { v: 1, c: 'zz', e: [-1, 'a'], m: 3, ob: { alm: NaN, telar: -4, refu: 1e9 } }, { v: 1, c: 7, ob: null }]) { const q = par(); q.r.carga(x); ok(q.r.estado >= 1 && q.r.total >= 0 && q.r.total <= 1 && q.r.enr.every(e => e.vida >= 0 && e.vida <= 3), 'guardado roto'); } }
// una partida entera con un robot
{ const { v, r } = par(), j = { x: VALLE.ENTRADA.x + 1.9, z: VALLE.ENTRADA.z }, dt = 1 / 30, hitos = {}; let T = 0, ult = 0, tg = 0;
  const cerca = l => l.map(p => [Math.hypot(p.x - j.x, p.z - j.z), p]).sort((a, b) => a[0] - b[0])[0]; let maxT = 0;
  while (r.estado < 5 && T < 1800) {
    let d; const o = r.obra && REST.OBRAS[r.obra], ll = v.llena || r.obra && r.obra !== 'refu' && v.s.moch >= o.total - r.ob[r.obra]; if (ll) v._va = true; if (v.s.moch < 1) v._va = false;
    if (r.obra === 'refu' && v.s.fib >= 1 && (v.s.fib >= 40 - r.ob.refu || Math.hypot(j.x - o.x, j.z - o.z) < o.r)) d = o; else if (v._va) d = o && r.obra !== 'refu' ? o : VALLE.DESCARGA;
    else if (!r.flor) { const en = cerca([...r.enr.filter(e => e.vida > 0), ...v.madejas.filter((m, i) => !r.mad[i] && m.vida > 0)]), l = []; for (let k = 0; k < r.c.length; k++) if (!r.c[k]) { const p = r.centro(k); if (!r.tapada(p.x, p.z)) l.push(p); } const c = cerca(l); d = en && (!c || en[0] < 4) ? en[1] : c && r.parte < 0.97 ? c[1] : cerca(v.campo.filter(o => o.t <= 0))[1]; }
    else d = (cerca(v.campo.filter(o => o.t <= 0)) || [0, VALLE.DESCARGA])[1];
    const ax = d.x - j.x, az = d.z - j.z, q = Math.hypot(ax, az) || 1, a = Math.min(q, 5 * dt); if (d.vida > 0 && q < 1.6) { if ((tg -= dt) <= 0) { tg = 0.6; r.golpe(j.x, j.z, ax / q, az / q) || v.golpe(j.x, j.z, ax / q, az / q); } } else { j.x += ax / q * a; j.z += az / q * a; }
    r.paso(dt, j); v.paso(dt, j); T += dt; for (const e of r.eventos()) if (e[0] === 'obra' || e[0] === 'flor') hitos[e[1] || 'flor'] = Math.round(T); ok(r.total >= maxT - 1e-12, 'el avance nunca baja'); maxT = r.total; }
  n = 200; ok(r.estado === 5 && r.total > 0.999, 'el robot no acaba: ' + JSON.stringify([r.parte, r.ob, T])); console.log(`robot: ${JSON.stringify(hitos)} · valle entero en ${Math.round(T)} s`); }
console.log('sin errores');
