const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..'), THREE = fs.readFileSync(path.join(DIR, 'node_modules/three/build/three.min.js'));
const srv = http.createServer((q, r) => { const f = path.join(DIR, q.url === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html' }); r.end(d); }); }).listen(0);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const movil = process.argv[2] === 'movil';
  const cx = await b.newContext(movil ? { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 720 } });
  const p = await cx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('ERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('con ' + m.text()); });
  await p.route('**/three.min.js', r => r.fulfill({ body: THREE, contentType: 'text/javascript' })); await p.route('**fonts.googleapis.com**', r => r.fulfill({ body: '', contentType: 'text/css' }));
  await p.goto('http://localhost:' + srv.address().port + '/'); await p.waitForFunction(() => window.__obra, null, { timeout: 60000 });
  await p.evaluate(() => { capasDePelo(3); __obra.R.shadowMap.enabled = false; }); const shot = n => p.screenshot({ timeout: 120000, path: __dirname + '/capturas/' + (movil ? 'm_' : '') + n + '.png' }); const log = (...a) => console.log(...a);
  const ev = (f, a) => p.evaluate(f, a); const A = s => ev(`__obra.avanza(${s})`);
  const pasaEscena = async () => { for (let i = 0; i < 30 && await ev(() => __obra.Escena.activa); i++) { await p.waitForTimeout(380); await ev(() => __obra.Escena.sig()); } };
  await A(0.2); await shot('01menu'); log('menu b1:', await p.textContent('#b1'), '| b0 oculto:', await ev(() => b0.classList.contains('oculto')));
  await p.click('#b1'); log('escena activa:', await ev(() => __obra.Escena.activa), await p.textContent('#diat'));
  await A(1.5); await shot('02intro'); await p.waitForTimeout(400); await ev(() => __obra.Escena.sig()); await ev(() => __obra.Escena.sig()); log('doble sig no salta:', await p.textContent('#diat'));
  await p.waitForTimeout(400); await ev(() => __obra.Escena.sig()); await A(1.5); await shot('03intro3'); await pasaEscena(); await A(1);
  log('M1:', await p.textContent('#lt'), '|', await p.textContent('#lista2'), '| guia:', await p.textContent('#guia b'));
  // horno frío
  await ev(() => { const g = __obra.yo(); g.x = __obra.calle.MESA.x; g.z = __obra.calle.MESA.z + 0.8; }); await A(0.1); log('ctx mesa:', await ev(() => __obra.contexto(__obra.yo())));
  // a la raíz
  await ev(() => { const g = __obra.yo(); g.x = 10.6; g.z = -4.2; }); await A(1.2); await shot('04raiz'); log('ctx raiz:', await ev(() => __obra.contexto(__obra.yo())));
  await ev(() => __obra.pulsa('accion')); await A(0.3); await p.waitForFunction(() => __obra.S.arb, null, { timeout: 20000 }); log("arb:", await ev(() => __obra.S.arb), 'escena:', await p.textContent('#diat'));
  await A(1.5); await shot('05brasa'); await pasaEscena(); await A(0.5); log('M2:', await p.textContent('#lt'), '|', await p.textContent('#lista2'));
  for (const i of [0, 1, 2]) { await ev(i => { const g = __obra.yo(), h = HUELLAS[i]; g.x = h.x; g.z = h.z + 0.5; g.y = 0; }, i); await A(0.6); const c = await ev(() => __obra.contexto(__obra.yo())); if (i === 1) await shot('06huella'); await ev(() => __obra.pulsa('accion')); await A(0.2); log('huella', i, c, await ev(() => __obra.S.hue), await p.textContent('#diat')); if (i === 0) { await A(1.5); await shot('07huellaEsc'); } await pasaEscena(); await A(0.3); }
  log('M3:', await p.textContent('#lt'), '|', await p.textContent('#lista2'));
  // hornada: se simula el resultado
  await ev(() => { const g = __obra.yo(); g.x = __obra.calle.MESA.x; g.z = __obra.calle.MESA.z + 0.8; }); await A(0.1); log('ctx mesa:', await ev(() => __obra.contexto(__obra.yo())));
  await ev(() => __obra.hecho('hor', 'v', 3)); await A(0.5); await p.waitForTimeout(2700); log('cristal escena:', await p.textContent('#diat'), '| cri:', await p.textContent('#cri'));
  await A(3); await shot('08cristal'); await p.waitForTimeout(400); await ev(() => __obra.Escena.sig()); await A(3); await shot('09arbolVerde'); await pasaEscena();
  await ev(() => __obra.hecho('hor', 'a', 3)); log('M4:', await p.textContent('#lt'), '|', await p.textContent('#lista2'));
  await ev(() => { __obra.hecho('dar', 'candil', 'v', 13); }); await A(1); log('luz', await ev(() => __obra.S.luz), await p.textContent('#lista2')); await p.waitForFunction(() => __obra.Escena.activa, null, { timeout: 90000 }); log('carbón:', await p.textContent('#diat')); await pasaEscena();
  await ev(() => { __obra.hecho('dar', 'flora', 'a', 13); }); await A(3); log('M5:', await p.textContent('#lt'), '|', await p.textContent('#lista2'), '| guia:', await p.textContent('#guia b'), 'gat', await ev(() => __obra.S.gat));
  await ev(() => { const g = __obra.yo(); g.x = 13.2; g.z = -5.2; g.y = 0; }); await A(1.5); await shot('10muro'); log('ctx muro:', await ev(() => __obra.contexto(__obra.yo())));
  await ev(() => __obra.pulsa('accion')); await A(1.5); await shot('11mensaje'); log('men', await ev(() => __obra.S.men), await p.textContent('#diat')); await pasaEscena();
  log('M6:', await p.textContent('#lt'), '|', await p.textContent('#lista2'));
  await p.click('#cub'); await shot('12cuaderno'); log('cuaderno:', await ev(() => cuat.children.length), await p.textContent('#cub')); await p.click('#cuax');
  // guardado: volver al menú y continuar
  const g1 = await ev(() => JSON.stringify(__obra.Guardado.lee().s)); await p.click('#sal'); await A(0.3); await shot('13menu2'); log('menu2 b1:', await p.textContent('#b1'), '| b0 visible:', await ev(() => !b0.classList.contains('oculto')));
  await p.click('#b1'); await A(0.5); log('continuar S igual:', g1 === await ev(() => JSON.stringify(__obra.S)), '| escena:', await ev(() => __obra.Escena.activa), '|', await p.textContent('#lt'));
  // resto hasta la fiesta
  await ev(() => { __obra.pon({ gat: 4, mon: 30 }); __obra.hecho('tab'); }); await A(7); log('fie', await ev(() => __obra.S.fie), await p.textContent('#lt')); await p.waitForTimeout(6200); await A(2); log('fiesta escena:', await p.textContent('#diat')); await shot('14fiesta');
  await p.waitForTimeout(400); await ev(() => __obra.Escena.sig()); await A(2.5); await shot('15lejos'); await pasaEscena(); await A(0.5); log('fin visible:', await ev(() => !fin.classList.contains('oculto')), await p.textContent('#finp')); await shot('16fin');
  // recarga: la partida sigue
  await p.reload(); await p.waitForFunction(() => window.__obra); log('tras recargar b1:', await p.textContent('#b1'), 'fie guardado:', await ev(() => __obra.Guardado.lee().s.fie));
  await p.click('#b0'); log('b0 1:', await p.textContent('#b0')); await p.click('#b0'); log('nuevo: arb', await ev(() => __obra.S.arb), 'escena', await ev(() => __obra.Escena.activa));
  log('estado', JSON.stringify(await ev(() => __obra.estado()))); log(errs.length ? errs.join('\n') : 'sin errores'); await b.close(); srv.close();
})().catch(e => { console.error('FALLO', e); process.exit(1); });
