// Deja a los gatos a su aire varios minutos de juego y comprueba que hacen de todo sin salirse ni atascarse.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..'), THREE = fs.readFileSync(path.join(DIR, 'node_modules/three/build/three.min.js'));
const srv = http.createServer((q, r) => { const f = path.join(DIR, q.url === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html' }); r.end(d); }); }).listen(0);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const errs = [];
  p.on('pageerror', e => errs.push('ERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('con ' + m.text()); });
  await p.route('**/three.min.js', r => r.fulfill({ body: THREE, contentType: 'text/javascript' })); await p.route('**fonts.googleapis.com**', r => r.fulfill({ body: '', contentType: 'text/css' }));
  await p.goto('http://localhost:' + srv.address().port + '/'); await p.waitForFunction(() => window.__obra, null, { timeout: 60000 });
  await p.evaluate(() => { capasDePelo(0); __obra.R.shadowMap.enabled = false; }); fs.mkdirSync(__dirname + '/capturas', { recursive: true });
  await p.click('#b1'); await p.evaluate(() => { __obra.Escena.salta(); __obra.pon({ arb: 1, hue: 7, hor: 1, luz: 1, flo: 1, men: 1, gat: 4, tab: 0, mon: 0 }); });
  for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); await p.evaluate(() => { __obra.Escena.salta(); }); }
  // 8 minutos de juego en trozos de 2 s: se apunta qué hace cada gato
  const r = await p.evaluate(() => {
    const O = __obra, cuenta = {}, mal = [], sucesos = {}, quieto = {}; let mimos = 0, monIni = O.S.mon;
    const m0 = Vida.mundo; Vida.mundo = (dt, M) => { const s = m0(dt, M); if (s) sucesos[s] = (sucesos[s] || 0) + 1; return s; };
    const mi0 = O.MUNDO.mimo; O.MUNDO.mimo = (g, o) => { mimos++; return mi0(g, o); };
    const y = O.yo(); y.x = 0; y.z = 4.6;
    for (let k = 0; k < 240; k++) {
      O.simula(2);
      for (const g of O.MUNDO.otros) { const a = g.v ? g.v.act : '?'; (cuenta[g.id] = cuenta[g.id] || {})[a] = (cuenta[g.id][a] || 0) + 1;
        if (![g.x, g.y, g.z].every(isFinite) || g.x < -19.3 || g.x > 20.7 || g.z < -6.3 || g.z > 6.1) mal.push([g.id, g.x, g.z]);
        const q = quieto[g.id] = quieto[g.id] || { x: g.x, z: g.z, n: 0, max: 0, a: '' }; if (Math.hypot(g.x - q.x, g.z - q.z) < 0.05 && !['dormir', 'descansar', 'explorar', 'comer', 'acompana', 'carrera'].includes(a)) { q.n++; if (q.n > q.max) { q.max = q.n; q.a = a; } } else { q.n = 0; q.x = g.x; q.z = g.z; } }
    }
    return { cuenta, mal: mal.slice(0, 5), nMal: mal.length, sucesos, mimos, monedasDeRegalos: O.S.mon - monIni, quieto: Object.fromEntries(Object.entries(quieto).map(([k, q]) => [k, q.max * 2 + ' s en ' + q.a])), rel: Vida.guarda() };
  });
  console.log(JSON.stringify(r, null, 1));
  // zarpazo y mimo: memoria y cariño
  const z = await p.evaluate(() => { const O = __obra, g = O.MUNDO.otros.find(o => o.id !== 'miga'), y = O.yo(); const a0 = Vida.afin(g.id, 'tu'); Vida.golpe(g); const a1 = Vida.afin(g.id, 'tu'), e = g.v.act; O.simula(1); const pose = g.pose; Vida.mimoCon(g); return { gato: g.id, antes: a0, trasZarpazo: a1, act: e, pose, trasMimo: Vida.afin(g.id, 'tu'), ficha: Vida.ficha(g) }; });
  console.log(JSON.stringify(z));
  // se guarda y se recupera
  const g = await p.evaluate(() => { __obra.pon({ mon: 5 }); const d = __obra.Guardado.lee(); return { hayVida: !!d.vida, claves: Object.keys(d.vida.rel).length, mem: d.vida.mem }; }); console.log('guardado', JSON.stringify(g));
  await p.evaluate(() => { __obra.avanza(1); }); await p.click('#cub'); await p.screenshot({ path: __dirname + '/capturas/vida_cuaderno.png', timeout: 120000 }); await p.click('#cuax');
  await p.evaluate(() => { const O = __obra, y = O.yo(), g = O.MUNDO.otros[0]; y.x = g.x + 2; y.z = Math.min(5, g.z + 2); O.avanza(1.5); }); await p.screenshot({ path: __dirname + '/capturas/vida_calle.png', timeout: 120000 });
  console.log(errs.length ? errs.join('\n') : 'sin errores'); await b.close(); srv.close();
})().catch(e => { console.error('FALLO', e); process.exit(1); });
