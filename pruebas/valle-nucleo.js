// Prueba del núcleo del Valle de los Ovillos, sin navegador: node pruebas/valle-nucleo.js
const assert = require('assert'), { VALLE, VALLE_MISIONES, ValleF, ValleNucleo } = require('../valle.js');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

// cifras
ok(ValleF.cifra(0) === '0' && ValleF.cifra(9999.9) === '9999' && ValleF.cifra(12345) === '12,3 K' && ValleF.cifra(1e6) === '1,0 M' && ValleF.cifra(2.5e9) === '2,5 B' && ValleF.cifra(999e12) === '999 T', 'cifras: ' + [12345, 1e6, 2.5e9, 999e12].map(ValleF.cifra));
ok(ValleF.cifra(1e15) === '1,0 aa' && ValleF.cifra(1e18) === '1,0 ab' && ValleF.cifra(1e300).length < 9 && ValleF.cifra(Infinity) === '∞' && ValleF.cifra(NaN) === '0' && ValleF.cifra(-5) === '0', 'cifras grandes: ' + [1e15, 1e18, 1e300].map(ValleF.cifra));

ok(ValleF.cifra(999999999999999) === '999 T' && ValleF.cifra(999999) === '999 K' && ValleF.cifra(9999.99) === '9999', 'cifras justo bajo un salto de unidad: ' + ValleF.cifra(999999999999999));
// campo
const v = new ValleNucleo(); ok(v.campo.length === VALLE.OVILLOS, 'ovillos en el campo: ' + v.campo.length);
ok(v.campo.every(o => o.x >= VALLE.PRADO.x0 && o.x <= VALLE.PRADO.x1 && o.z >= VALLE.PRADO.z0 && o.z <= VALLE.PRADO.z1), 'ovillos dentro del prado');

// recogida y tope de la mochila
const o0 = v.campo[0]; v.paso(0.016, { x: o0.x, z: o0.z }); ok(v.s.moch >= 1 && o0.t > 0, 'recoge al pasar por encima');
for (const o of v.campo) v.paso(0.016, { x: o.x, z: o.z }); ok(v.s.moch === v.cap && v.cap === 10, 'la mochila no pasa de su tope: ' + v.s.moch);
ok(v.eventos().some(e => e[0] === 'llena'), 'avisa de mochila llena');
// reaparecen
const cogidos = v.campo.filter(o => o.t > 0).length; for (let i = 0; i < (VALLE.T_OVILLO + 1) * 60; i++) v.paso(1 / 60, null); ok(cogidos === 10 && v.campo.every(o => o.t <= 0), 'los ovillos vuelven a salir');
// descarga, telar y venta
const D = VALLE.DESCARGA; for (let i = 0; i < 120; i++) v.paso(1 / 60, { x: D.x, z: D.z }); ok(v.s.moch === 0, 'descarga la mochila entera');
for (let i = 0; i < 600; i++) v.paso(1 / 60, null); ok(v.s.fib === 10 / VALLE.POR_FIBRA && v.s.alm === 0, 'el telar hila 2 ovillos por fibra: ' + v.s.fib);
ok(v.vende() === 15 && v.s.mon === 15 && v.s.fib === 0 && v.vende() === 0, 'vende la fibra: ' + v.s.mon);
// tienda
ok(!v.puede('asp') && v.puede('moch') && v.compra('moch') && v.s.mon === 3 && v.cap === 13 && !v.compra('moch') && !v.compra('nada'), 'compra y sube la mochila');
// madejas
const m = v.madejas[0]; ok(!v.golpe(m.x - 1, m.z, -1, 0), 'de espaldas no golpea'); ok(!v.golpe(m.x - 5, m.z, 1, 0), 'de lejos no golpea');
for (let i = 0; i < 3; i++) ok(v.golpe(m.x - 1, m.z, 1, 0), 'golpe ' + i); ok(m.vida === 0 && v.sueltos.length === VALLE.SUELTA && !v.golpe(m.x - 1, m.z, 1, 0), 'la madeja revienta y suelta ovillos');
const antes = v.s.moch; v.paso(0.016, { x: v.sueltos[0].x, z: v.sueltos[0].z }); ok(v.s.moch > antes, 'los sueltos se recogen');
for (let i = 0; i < (VALLE.T_MADEJA + 1) * 60; i++) v.paso(1 / 60, null); ok(m.vida === VALLE.GOLPES, 'la madeja vuelve a crecer');
for (let k = 0; k < 12; k++) { for (const q of v.madejas) q.vida = 1; for (const q of v.madejas) v.golpe(q.x - 1, q.z, 1, 0); } ok(v.sueltos.length <= VALLE.MAX_SUELTOS && v.sueltos.length > 40, 'los ovillos sueltos tienen tope: ' + v.sueltos.length);
// guardado
const g = JSON.parse(JSON.stringify(v.guarda())), w = new ValleNucleo(); ok(w.carga(g) && JSON.stringify(w.guarda()) === JSON.stringify(g), 'guardar y cargar da lo mismo');
for (const malo of [null, 3, 'x', {}, { v: 99 }, { v: 1 }, { v: 1, mon: -5, niv: { moch: 'a', asp: 1e9 }, moch: 1e9, alm: NaN, fib: Infinity, tot: null }]) { const z = new ValleNucleo(); z.carga(malo); const s = z.s; ok([s.moch, s.alm, s.fib, s.mon, ...Object.values(s.niv), ...Object.values(s.tot)].every(x => typeof x === 'number' && isFinite(x) && x >= 0) && s.moch <= z.cap && s.niv.asp <= 12, 'guardado roto: ' + JSON.stringify(malo)); z.paso(0.1, { x: 0, z: 0 }); }
// moneda única: el valle cobra y paga en la cartera que le den, y no guarda monedas
const car = { mon: 7, pon(v) { this.mon = v; } }, u = new ValleNucleo(7, car); u.nuevo(); ok(car.mon === 7, 'empezar el valle no toca la cartera común');
u.s.fib = 4; ok(u.vende() === 12 && car.mon === 19 && u.compra('moch') && car.mon === 7, 'vende y compra con la cartera común'); ok(!('mon' in JSON.parse(JSON.stringify(u.guarda()))), 'el valle ya no guarda monedas');
u.carga({ v: 1, mon: 50, niv: {}, tot: {} }); ok(car.mon === 57, 'las monedas de una partida antigua pasan a la cartera: ' + car.mon); u.carga(JSON.parse(JSON.stringify(u.guarda()))); ok(car.mon === 57, 'y no se suman dos veces');
// con el juego cerrado
const f = new ValleNucleo(); ok(f.fuera(3600) === null, 'sin carretilla ni almacén, fuera no pasa nada'); f.s.alm = 11; ok(f.fuera(30) === null && f.fuera(-5) === null && f.fuera(NaN) === null && f.fuera('x') === null, 'menos de un minuto o tiempos absurdos no cuentan');
let r = f.fuera(600); ok(r && r.fib === 5 && r.ov === 0 && f.s.alm === 1 && f.s.fib === 5 && !r.tope, 'hila lo que había en el almacén: ' + JSON.stringify(r));
f.s.niv.ayu = 1; f.s.alm = 0; f.s.fib = 0; r = f.fuera(1000); ok(r.ov === 800 && r.fib === 400 && f.s.alm === 0 && f.s.fib === 400, 'la carretilla trae y el telar hila: ' + JSON.stringify(r));
// lo mismo que jugándolo paso a paso (con margen de un par de unidades por los redondeos)
const g1 = new ValleNucleo(); g1.s.niv.ayu = 3; g1.s.niv.telar = 0; const g2 = new ValleNucleo(); g2.s.niv.ayu = 3; for (let i = 0; i < 900 * 30; i++) g1.paso(1 / 30, null); g2.fuera(900); ok(Math.abs(g1.s.fib - g2.s.fib) <= 2 && Math.abs(g1.s.alm - g2.s.alm) <= 4, `fuera da lo mismo que jugando: ${g1.s.fib}/${g1.s.alm} y ${g2.s.fib}/${g2.s.alm}`);
// el telar manda cuando es el más lento
const g3 = new ValleNucleo(); g3.s.niv.ayu = 20; const g4 = new ValleNucleo(); g4.s.niv.ayu = 20; for (let i = 0; i < 300 * 30; i++) g3.paso(1 / 30, null); g4.fuera(300); ok(Math.abs(g3.s.fib - g4.s.fib) <= 2 && Math.abs(g3.s.alm - g4.s.alm) <= 4, `y también si el telar no da abasto: ${g3.s.fib}/${g3.s.alm} y ${g4.s.fib}/${g4.s.alm}`);
const g5 = new ValleNucleo(); g5.s.niv.ayu = 1; const a5 = g5.fuera(1e12), b5 = { ...g5.s }; ok(a5.tope && a5.seg === VALLE.FUERA_MAX && a5.ov === Math.floor(0.8 * 7200), 'un año fuera cuenta como dos horas: ' + JSON.stringify(a5));
const mon0 = g5.s.mon; ok(mon0 === 0, 'fuera no vende ni da monedas');
// los ovillos valen más con la mochila: llenarla cuesta siempre unas 25 recogidas
ok(ValleF.valor(0) === 1 && ValleF.valor(3) === 1 && ValleF.valor(10) === 4 && ValleF.valor(40) > 2000, 'valor del ovillo: ' + [0, 3, 5, 10, 20, 40].map(ValleF.valor));
for (const niv of [0, 5, 10, 20, 40]) { const w = new ValleNucleo(); w.s.niv.moch = niv; w.s.niv.asp = 0; let rec = 0; for (const o of w.campo) { if (w.llena) break; w.paso(0.016, { x: o.x, z: o.z }); rec++; } ok(w.s.moch === w.cap && rec <= 30, `mochila de nivel ${niv} (${ValleF.cifra(w.cap)}) llena tras ${rec} pasadas`); }
const pocos = new ValleNucleo(); pocos.s.niv.moch = 10; pocos.s.moch = pocos.cap - 3; pocos.paso(0.016, { x: pocos.campo[0].x, z: pocos.campo[0].z }); ok(pocos.s.moch === pocos.cap, 'el último ovillo no desborda la mochila');
// misiones
const q = new ValleNucleo(); let mi = q.mision(); ok(mi.texto === 'Recoge 20 ovillos' && mi.va === 0 && mi.meta === 20 && !mi.hecha && q.cobra() === 0 && q.s.mis === 0, 'la primera misión y no se cobra sin acabarla');
q.s.tot.ov = 25; mi = q.mision(); ok(mi.hecha && mi.va === 20 && q.cobra() === 10 && q.s.mon === 10 && q.s.mis === 1 && q.s.tot.mon === 0 && q.cobra() === 0, 'se cobra una sola vez y el premio va a la cartera');
ok(q.eventos().some(e => e[0] === 'mision'), 'avisa al cobrar'); q.s.tot.ventas = 1; q.cobra(); q.s.mon = 100; q.compra('moch'); ok(q.mision().hecha && q.mision().texto.includes('mejora'), 'la misión de comprar mira los niveles');
q.cobra(); const md = q.madejas[0]; for (let i = 0; i < 3; i++) q.golpe(md.x - 1, md.z, 1, 0); ok(q.s.tot.mad === 1 && q.mision().hecha, 'reventar una madeja cuenta');
const qq = new ValleNucleo(); qq.carga(JSON.parse(JSON.stringify(q.guarda()))); ok(qq.s.mis === q.s.mis && qq.s.tot.mad === 1, 'las misiones se guardan'); const viejo = new ValleNucleo(); viejo.carga({ v: 1, niv: {}, tot: { ov: 500 } }); ok(viejo.s.mis === 0 && viejo.mision().hecha, 'una partida anterior a las misiones empieza por la primera, ya con lo hecho');
// la lista entera se puede acabar, y después siguen misiones sin fin con premios finitos
const fin = new ValleNucleo(); fin.s.mon = 0; for (const k in fin.s.niv) fin.s.niv[k] = VALLE.MEJORAS[k][4]; for (const k in fin.s.tot) fin.s.tot[k] = 1e300; let cob = 0; while (fin.cobra() > 0 && cob++ < 500); const ult = fin.mision();
ok(fin.s.mis > VALLE_MISIONES.length + 80 && isFinite(fin.s.mon) && isFinite(ult.premio) && isFinite(ult.meta) && ult.texto.length < 40, `misiones sin fin: ${fin.s.mis} cobradas, la última «${ult.texto}»`);
const sig = new ValleNucleo(); sig.s.mis = VALLE_MISIONES.length; ok(sig.mision().meta === 2000 && sig.mision().premio === 1200 && !sig.mision().hecha, 'la primera misión sin fin: ' + sig.mision().texto);
// números enormes
const big = new ValleNucleo(); big.carga({ v: 1, mon: 1e300, alm: 1e300, fib: 1e300, niv: { precio: 60, telar: 60, ayu: 60 }, tot: {} }); for (let i = 0; i < 600; i++) { big.paso(0.1, null); big.vende(); } ok(isFinite(big.s.mon) && isFinite(big.s.fib) && isFinite(big.s.alm), 'no desborda con cifras enormes');
// todas las mejoras llegan a su tope y dejan de venderse
const t = new ValleNucleo(); t.s.mon = Number.MAX_VALUE; for (const k in VALLE.MEJORAS) { let c = 0; while (t.compra(k) && c++ < 999); ok(t.tope(k) && !t.puede(k) && isFinite(t.coste(k)), 'tope de ' + k); }

// una partida jugada por un robot: ¿cómo va el ritmo?
const b = new ValleNucleo(), j = { x: VALLE.ENTRADA.x, z: VALLE.ENTRADA.z }, dt = 1 / 30, hitos = {}; let T = 0, compras = [], vacia = false, vende = false;
const ir = (p, vel) => { const dx = p.x - j.x, dz = p.z - j.z, d = Math.hypot(dx, dz); if (d < 0.05) return true; const q = Math.min(d, vel * dt); j.x += dx / d * q; j.z += dz / d * q; return false; };
while (T < 600) {
  const vel = 5.4 * ValleF.velocidad(b.s.niv.patas); let dest;
  const barata = Object.keys(VALLE.MEJORAS).filter(k => !b.tope(k)).sort((a, c) => b.coste(a) - b.coste(c))[0];
  if (b.puede(barata)) { b.compra(barata); compras.push(barata); if (hitos.primera === undefined) hitos.primera = T; if (barata === 'ayu' && !hitos.carretilla) hitos.carretilla = T; }
  if (b.llena) vacia = true; if (b.s.moch === 0) vacia = false; if (b.s.moch === 0 && b.s.fib >= Math.max(5, b.cap / 2)) vende = true; if (b.s.fib < 1) vende = false;
  if (vacia) dest = VALLE.DESCARGA; else if (vende) dest = VALLE.VENTA;
  else { let best = null, bd = 1e9; for (const o of b.campo) if (o.t <= 0) { const d = Math.hypot(o.x - j.x, o.z - j.z); if (d < bd) { bd = d; best = o; } } dest = best || VALLE.DESCARGA; }
  if (ir(dest, vel) && dest === VALLE.VENTA) b.vende(); if (dest === VALLE.VENTA && Math.hypot(j.x - dest.x, j.z - dest.z) < dest.r) b.vende();
  b.paso(dt, j); T += dt; for (const m of [60, 180, 300, 600]) if (!hitos[m] && T >= m) hitos[m] = `${m}s: ganado ${ValleF.cifra(b.s.tot.mon)}, niveles ${Object.values(b.s.niv).join('/')}`;
}
console.log('primera mejora a los', hitos.primera.toFixed(0), 's · carretilla a los', hitos.carretilla ? hitos.carretilla.toFixed(0) + ' s' : 'no en 10 min'); for (const m of [60, 180, 300, 600]) console.log(hitos[m]);
ok(hitos.primera < 60, 'la primera mejora llega en el primer minuto'); ok(b.s.tot.mon > 0 && isFinite(b.s.tot.mon), 'el robot gana dinero');
console.log(n, 'comprobaciones · sin errores');
