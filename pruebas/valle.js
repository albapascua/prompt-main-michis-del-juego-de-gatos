// Prueba el Valle de los Ovillos dentro del juego: entrar, recoger, descargar, hilar, vender, comprar, guardar y volver.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), C = R + '/pruebas/capturas/';
(async () => { const srv = http.createServer((q, r) => { const u = q.url.split('?')[0], f = path.join(R, u === '/' ? 'index.html' : u); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : f.endsWith('.css') ? 'text/css' : f.endsWith('.woff2') ? 'font/woff2' : 'text/javascript' }); r.end(d); } }); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let mal = 0; const ok = (c, m, x = '') => { console.log(c ? '  bien ·' : '  MAL  ·', m, x); if (!c) mal++; };
  for (const [nom, vp, tactil] of [['movil', { width: 390, height: 780 }, true], ['pc', { width: 1280, height: 720 }, false]].filter(x => !process.argv[2] || x[0] === process.argv[2])) { // node … movil | pc: solo una
    console.log(nom); const p = await (await b.newContext({ viewport: vp, hasTouch: tactil, isMobile: tactil })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    const ev = f => p.evaluate(f), foto = n => p.screenshot({ path: `${C}valle_${nom}_${n}.png`, timeout: 120000 }), espera = ms => p.waitForTimeout(ms);
    const arranca = async continuar => { await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction(() => window.__obra && !document.querySelector('#menu').classList.contains('oculto'), null, { timeout: 40000 }).catch(e => { console.log('no arranca:', errs.join(' | ')); throw e; }); if (!continuar) await ev(() => localStorage.clear()); await ev(() => { capasDePelo(3); __obra.R.shadowMap.enabled = false; }); await p.click('#b1'); await espera(600); for (let i = 0; i < 6; i++) { await ev(() => __obra.Escena.salta()); await espera(300); } };
    fs.mkdirSync(C, { recursive: true }); await arranca(false); await ev(() => { __obra.valle.r.todo(); __obra.valle.rv.pon(); }); // el valle ya restaurado: el abandonado se prueba en restaura.js
    // la puerta en la calle
    await ev(() => { const g = __obra.gatos[0]; g.x = VALLE_PUERTA.x - 1.2; g.z = VALLE_PUERTA.z; __obra.simula(0.3); });
    ok(await ev(() => __obra.contexto(__obra.gatos[0])) === 'valle_ir', 'junto a la puerta se ofrece ir al valle'); await espera(2500); await foto('1puerta');
    await ev(() => { __obra.pulsa('accion'); __obra.simula(0.3); }); ok(await ev(() => __obra.gatos[0].enValle && !document.querySelector('#vhud').classList.contains('oculto') && getComputedStyle(document.querySelector('#panel')).display === 'none'), 'entra al valle y cambia el HUD');
    await espera(3500); await foto('2llegada');
    // andar de verdad hacia el prado con las teclas
    const x0 = await ev(() => __obra.gatos[0].x); await ev(() => { __obra.te.KeyD = 1; __obra.simula(5); __obra.te.KeyD = 0; __obra.simula(0.3); });
    const r1 = await ev(() => ({ x: __obra.gatos[0].x, moch: __obra.valle.n.s.moch })); ok(r1.x > x0 + 8, 'anda por el valle con las teclas', `x ${x0.toFixed(1)} → ${r1.x.toFixed(1)}`); ok(r1.moch > 0, 'recoge ovillos al pasar', r1.moch);
    // llenar la mochila pasando por los ovillos
    await ev(() => { const g = __obra.gatos[0], n = __obra.valle.n; for (const o of n.campo) { if (n.llena) break; g.x = VALLE_O.x + o.x; g.z = o.z; __obra.simula(0.05); } });
    ok(await ev(() => __obra.valle.n.s.moch === __obra.valle.n.cap), 'la mochila se llena y no pasa del tope', await ev(() => __obra.valle.n.s.moch)); await espera(2500); await foto('3llena');
    // limite del valle
    await ev(() => { __obra.te.KeyD = 1; __obra.simula(8); __obra.te.KeyD = 0; }); ok(await ev(() => __obra.gatos[0].x <= VALLE_M.x1 - 0.39), 'no se sale del valle', await ev(() => __obra.gatos[0].x.toFixed(2)));
    // misión: recoger 20 ovillos, cobrarla tocando la ficha
    ok((await p.textContent('#vmis span')).includes('Recoge 20 ovillos'), 'el HUD enseña la misión en curso', await p.textContent('#vmis'));
    await p.click('#vmis'); ok(await ev(() => __obra.valle.n.s.mis === 0 && __obra.S.mon === 0), 'tocar una misión sin acabar no da nada');
    // descargar, hilar y vender
    await ev(() => { const g = __obra.gatos[0]; g.x = VALLE_O.x + VALLE.DESCARGA.x; g.z = VALLE.DESCARGA.z; __obra.simula(2); }); ok(await ev(() => __obra.valle.n.s.moch === 0), 'descarga en el almacén');
    await ev(() => __obra.simula(6)); const f = await ev(() => __obra.valle.n.s.fib); ok(f === 5, 'el telar hila la fibra', f); await espera(2000); await foto('4telar');
    await ev(() => { const g = __obra.gatos[0]; g.x = VALLE_O.x + VALLE.VENTA.x; g.z = VALLE.VENTA.z; __obra.simula(1); }); const m = await ev(() => __obra.valle.n.s.mon); ok(m === 15, 'vende al pisar el puesto', m + ' monedas');
    ok(await ev(() => __obra.S.mon) === 15 && (await p.textContent('#vmon b')) !== '', 'la venta llega a la moneda única del juego', await ev(() => __obra.S.mon)); await espera(1200); await foto('5venta');
    await ev(() => { const g = __obra.gatos[0], n = __obra.valle.n; for (const o of n.campo) { if (n.s.tot.ov >= 20) break; g.x = VALLE_O.x + o.x; g.z = o.z; __obra.simula(0.05); } g.x = VALLE_O.x + VALLE.TIENDA.x + 3; g.z = 2; }); await espera(1500);
    ok(await ev(() => document.querySelector('#vmis').classList.contains('hecha')), 'al llegar a 20 ovillos la misión se marca cumplida', await p.textContent('#vmis')); await foto('5bmision'); const antesM = await ev(() => __obra.S.mon);
    await p.click('#vmis'); ok(await ev(() => __obra.valle.n.s.mis) === 1 && await ev(() => __obra.S.mon) === antesM + 10, 'al tocarla se cobra el premio y pasa a la siguiente', await p.textContent('#vmis'));
    await ev(() => { __obra.valle.n.s.mon -= 10; __obra.valle.n.s.moch = 0; });
    // tienda
    await ev(() => { const g = __obra.gatos[0]; g.x = VALLE_O.x + VALLE.TIENDA.x; g.z = VALLE.TIENDA.z; __obra.simula(0.3); __obra.pulsa('accion'); __obra.simula(0.2); });
    ok(await ev(() => !document.querySelector('#vti').classList.contains('oculto')), 'se abre la tienda'); await espera(1500); await foto('6tienda');
    await p.click('.vm >> nth=1', { force: true }); ok(await ev(() => __obra.valle.n.s.niv.asp === 0 && __obra.valle.n.s.mon === 15), 'no deja comprar lo que no se puede pagar');
    await p.click('.vm >> nth=0'); ok(await ev(() => __obra.valle.n.s.niv.moch === 1 && __obra.valle.n.s.mon === 3 && __obra.valle.n.cap === 13), 'compra la mochila y baja el dinero'); await espera(800); await foto('7comprado');
    await p.keyboard.press('Escape'); await espera(300); ok(await ev(() => document.querySelector('#vti').classList.contains('oculto') && __obra.gatos[0].enValle && document.querySelector('#menu').classList.contains('oculto')), 'Escape cierra la tienda sin salir del juego');
    // madeja gigante
    await ev(() => { const g = __obra.gatos[0], M = VALLE.MADEJAS[0]; g.x = VALLE_O.x + M[0] - 1.2; g.z = M[1]; g.dir = Math.PI / 2; __obra.simula(0.2); for (let i = 0; i < 3; i++) { __obra.pulsa('zarpa'); __obra.simula(0.6); } });
    ok(await ev(() => __obra.valle.n.madejas[0].vida === 0), 'tres zarpazos revientan la madeja', 'sueltos ' + await ev(() => __obra.valle.n.sueltos.length)); await espera(1500); await foto('8madeja');
    // carretilla
    await ev(() => { __obra.valle.n.s.mon = 200; __obra.valle.n.compra('ayu'); const a = __obra.valle.n.s.alm; __obra.simula(10); window.__a = __obra.valle.n.s.tot.ov; }); ok(await ev(() => __obra.valle.n.s.niv.ayu === 1 && __obra.valle.n.s.fib >= 3), 'la carretilla trae ovillos sola', 'fibra ' + await ev(() => __obra.valle.n.s.fib)); await espera(1500); await foto('9carretilla');
    // volver, guardar y recuperar
    await ev(() => { const g = __obra.gatos[0]; g.x = VALLE_O.x + VALLE.ENTRADA.x; g.z = VALLE.ENTRADA.z; __obra.simula(0.3); __obra.pulsa('accion'); __obra.simula(0.3); });
    ok(await ev(() => !__obra.gatos[0].enValle && document.querySelector('#vhud').classList.contains('oculto') && getComputedStyle(document.querySelector('#panel')).display !== 'none' && Math.abs(__obra.gatos[0].x - VALLE_PUERTA.x) < 3), 'vuelve a la calle y recupera el HUD de siempre');
    const g1 = await ev(() => { __obra.simula(13); return JSON.stringify(__obra.Guardado.lee().valle); }), v1 = await ev(() => JSON.stringify(__obra.valle.guarda())), clave = x => { const d = JSON.parse(x); return JSON.stringify([d.v, d.mon, d.niv, d.tot.ventas]); }; ok(g1 !== 'undefined' && clave(g1) === clave(v1), 'el valle se guarda con la partida', g1);
    const fueraAntes = JSON.parse(g1).fib; await ev(() => __obra.simula(5)); ok(await ev(() => __obra.valle.n.s.fib) > fueraAntes, 'el valle sigue trabajando mientras estás en la calle');
    const g2 = await ev(() => { __obra.simula(13); return JSON.stringify(__obra.Guardado.lee().valle); }); await arranca(true); const par = await ev(() => { const a = __obra.valle.guarda(), b = __obra.Guardado.lee().valle, fijo = d => JSON.stringify([d.v, d.moch, d.niv, d.mis, d.tot.mon, d.tot.ventas, d.tot.mad, d.res]), hil = a.tot.fib - b.tot.fib; return { igual: fijo(a) === fijo(b), hil, cuadra: a.fib - b.fib === hil && a.alm + 2 * a.fib - a.tot.ov === b.alm + 2 * b.fib - b.tot.ov }; }); /* el telar puede haber hilado algo desde que cargó */ ok(par.igual && par.cuadra && par.hil >= 0 && par.hil < 40 && clave(await ev(() => JSON.stringify(__obra.valle.guarda()))) === clave(g2), 'al continuar la partida, el valle está como se dejó', JSON.stringify(par));
    ok(await ev(() => __obra.contexto(Object.assign(__obra.gatos[0], { x: -14.6, z: 2.6 })).startsWith('valle')) === false, 'lejos de la puerta la calle funciona como antes');
    // una escena de la historia saca al gato del valle, y los gatos de la calle no le persiguen hasta allí
    await ev(() => { const g = __obra.gatos[0]; g.x = VALLE_PUERTA.x - 1.2; g.z = VALLE_PUERTA.z; __obra.simula(0.3); __obra.pulsa('accion'); __obra.simula(20); });
    ok(await ev(() => __obra.gatos[0].enValle && __obra.MUNDO.yo === null && __obra.gatos.filter(g => g.quien === 'ia').every(g => g.x < 21 && g.y < 6)), 'los gatos de la calle se quedan en la calle', await ev(() => __obra.gatos.filter(g => g.quien === 'ia').map(g => g.id + ' ' + g.x.toFixed(0)).join(', ')));
    await ev(() => { __obra.Escena.pon(GUION.trapito); __obra.simula(0.2); }); ok(await ev(() => !__obra.gatos[0].enValle && document.querySelector('#vhud').classList.contains('oculto')), 'si empieza una escena, vuelve a la calle'); await ev(() => __obra.Escena.salta());
    // partida vieja sin valle
    await ev(() => { __obra.simula(13); __obra.menu(); const d = __obra.Guardado.lee(); delete d.valle; localStorage.setItem('catopia-partida', JSON.stringify(d)); }); await arranca(true); ok(await ev(() => __obra.valle.n.s.niv.moch === 0 && __obra.S.arb !== undefined), 'una partida guardada antes del valle carga bien');
    // partida de cuando había dos monedas: se juntan en una
    await ev(() => { __obra.simula(13); __obra.menu(); const d = __obra.Guardado.lee(); d.s.mon = 7; d.valle = { v: 1, moch: 0, alm: 0, fib: 0, mon: 50, niv: { moch: 2 }, tot: {} }; localStorage.setItem('catopia-partida', JSON.stringify(d)); }); await arranca(true);
    ok(await ev(() => __obra.S.mon === 57 && __obra.valle.n.s.mon === 57 && __obra.valle.n.s.niv.moch === 2), 'una partida con dos monedas las junta en una', await ev(() => __obra.S.mon)); ok((await p.textContent('#mon')).trim() === '57', 'el HUD de la calle enseña la moneda única', await p.textContent('#mon'));
    await ev(() => __obra.simula(13)); await arranca(true); ok(await ev(() => __obra.S.mon === 57 && __obra.Guardado.lee().valle.mon === undefined), 'y al guardar y volver no se duplican');
    // producción con el juego cerrado: se vuelve una hora después
    await ev(() => { __obra.simula(13); __obra.menu(); const d = __obra.Guardado.lee(); d.valle = { v: 1, moch: 0, alm: 0, fib: 0, niv: { ayu: 1 }, tot: {} }; d.t = Date.now() - 3600e3; localStorage.setItem('catopia-partida', JSON.stringify(d)); }); await arranca(true);
    ok(await ev(() => __obra.valle.n.s.fib >= 1440 && __obra.valle.n.s.fib < 1500 && !document.querySelector('#vfu').classList.contains('oculto')), 'al volver una hora después hay fibra hilada y un resumen', await p.textContent('#vfu')); await espera(900); await foto('10fuera');
    await p.click('#vfx'); ok(await ev(() => document.querySelector('#vfu').classList.contains('oculto') && __obra.Guardado.lee().valle.fib >= 1440), 'el resumen se cierra y lo ganado queda guardado');
    await arranca(true); ok(await ev(() => __obra.valle.n.s.fib >= 1440 && __obra.valle.n.s.fib < 1600 && document.querySelector('#vfu').classList.contains('oculto')), 'recargar enseguida no lo vuelve a dar', await ev(() => __obra.valle.n.s.fib));
    await ev(() => { __obra.simula(13); __obra.menu(); const d = __obra.Guardado.lee(); d.t = Date.now() + 9e9; localStorage.setItem('catopia-partida', JSON.stringify(d)); }); await arranca(true); ok(await ev(() => __obra.valle.n.s.fib >= 1440 && __obra.valle.n.s.fib < 1600 && document.querySelector('#vfu').classList.contains('oculto')), 'un reloj cambiado hacia atrás no da nada');
    // el dinero del valle sirve en la calle: el tablón
    await ev(() => { __obra.pon({ mon: 30 }); const g = __obra.gatos[0]; g.x = __obra.calle.TAB.x; g.z = __obra.calle.TAB.z; g.y = 0; __obra.simula(0.3); }); ok(await ev(() => __obra.contexto(__obra.gatos[0])) === 'tabla', 'con monedas suficientes se puede pagar el tablón', await ev(() => __obra.contexto(__obra.gatos[0])));
    ok(errs.length === 0, 'sin errores de página', errs.slice(0, 3).join(' | ')); await p.close();
  }
  await b.close(); srv.close(); console.log(mal ? `${mal} FALLOS` : 'sin errores'); process.exit(mal ? 1 : 0);
})();
