// La vida de los gatos que no lleva nadie: necesidades, carácter, amistades, recuerdos y pequeños sucesos.
// Este archivo solo decide. Andar, maullar, frotarse o dar un zarpazo lo hace el juego, que se lo presta en «M».
'use strict';
const Vida = (() => {
  // carácter de cada gato, de 0 a 1
  const RASGOS = {
    esponjita: { social: 0.95, jugueton: 0.7, dormilon: 0.35, curioso: 0.5, gloton: 0.4, apego: 0.95 },
    kira: { social: 0.6, jugueton: 0.25, dormilon: 0.85, curioso: 0.35, gloton: 0.45, apego: 0.6 },
    octavia: { social: 0.4, jugueton: 0.35, dormilon: 0.55, curioso: 0.45, gloton: 1, apego: 0.5 },
    miga: { social: 0.7, jugueton: 0.95, dormilon: 0.5, curioso: 0.9, gloton: 0.6, apego: 0.8 },
  };
  // necesidades: cuánto suben por segundo y qué rasgo las acelera
  const NEC = { sueno: [0.011, 'dormilon'], hambre: [0.009, 'gloton'], juego: [0.015, 'jugueton'], mundo: [0.013, 'curioso'], mimo: [0.011, 'social'] };
  const SITIOS = [[2.6, 0.5], [0.6, 2.6], [-6, 4.9], [11.8, 4.9], [10.9, -4.5], [-5.2, -2.3], [-7.9, -1.3], [7, -1.3], [-11.2, 2], [15, 5.5], [-13.5, -0.3], [-18.2, 0.1], [19.4, -1.2]];
  const HACE = { dormir: 'duerme', comer: 'come', jugar: 'juega', explorar: 'explora la calle', social: 'busca compañía', acompana: 'te acompaña', descansar: 'descansa', pasear: 'pasea', enfado: 'está de morros', huye: 'juega al pilla-pilla', regalo: 'te trae algo', carrera: 'echa una carrera' };
  const QUEJAS = ['¿Y para mí no hay? Llevo sin comer… veinte minutos.', 'Ese bocado tiene pinta de ser mío.', 'Que conste que yo los pruebo por vuestro bien.'];
  const AMIGOS0 = { 'esponjita|kira': 0.7, 'kira|octavia': 0.6, 'esponjita|octavia': 0.45 };
  let rel = {}, mem = {}, ahora = 0, tSuceso = 35, carrera = null;

  const az = (a, b) => a + Math.random() * (b - a), elige = l => l[Math.random() * l.length | 0], entre = (v, a, b) => Math.max(a, Math.min(b, v)), lejos = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const clave = (a, b) => a < b ? a + '|' + b : b + '|' + a;
  const afin = (a, b) => { const k = clave(a, b); return k in rel ? rel[k] : k in AMIGOS0 ? AMIGOS0[k] : 0.5; };
  const quiere = (a, b, d) => { rel[clave(a, b)] = entre(afin(a, b) + d, 0, 1); };
  const estado = g => g.v || (g.v = { n: { sueno: g.id === 'miga' ? 1 : az(0, 0.5), hambre: az(0, 0.6), juego: az(0, 0.6), mundo: az(0, 0.6), mimo: az(0, 0.6) }, act: '', ult: '', t: 0, f: 0, x: g.x, z: g.z, k: 0, con: null, pausa: 0, enfado: 0, visto: -99, acu: 0, fase: Math.random() * 6 });
  const libre = o => o.v && !o.esp && o.mimo <= 0 && ['pasear', 'descansar', 'explorar', 'acompana', ''].includes(o.v.act) && o.v.enfado <= 0;
  // un punto por el que se puede andar: la franja de calle delante de las casas, sin la fuente ni lo vetado
  function punto(M, cx, cz, r) { for (let i = 0; i < 10; i++) { const x = cx === undefined ? az(-18, 20) : entre(cx + az(-r, r), -18.5, 20), z = cz === undefined ? az(-0.8, 5.6) : entre(cz + az(-r, r), -0.8, 5.7); if (!M.veta(x, z) && !(Math.abs(x - 2.6) < 2 && Math.abs(z - 2.6) < 2)) return [x, z]; } return [-9, 2.4]; }
  const giraA = (g, o, k, dt) => { const d = Math.atan2(o.x - g.x, o.z - g.z) - g.dir; g.dir += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-k * dt)); };
  const miraA = (g, o) => { const d = Math.atan2(o.x - g.x, o.z - g.z) - g.dir; g.mira = entre(Math.atan2(Math.sin(d), Math.cos(d)), -0.9, 0.9); };

  function pone(g, act, M) { // empieza una actividad
    const v = estado(g), R = RASGOS[g.id] || RASGOS.kira, otros = M.otros.filter(o => o !== g); M.cancela(g); v.ult = v.act; v.act = act; v.f = 0; v.t = 30; v.con = null; v.parada = 0;
    if (act === 'dormir') { const c = M.casa(g.id), junto = otros.find(o => o.v && o.v.act === 'dormir' && o.v.f && afin(g.id, o.id) > 0.6 && !M.veta(o.x, o.z)); if (junto && Math.random() < 0.6) { v.x = junto.x + 0.9; v.z = junto.z + 0.3; } else { v.x = c[0]; v.z = c[1]; } }
    else if (act === 'comer') { const c = elige(M.cuencos); v.x = c[0]; v.z = c[1] - 0.55; }
    else if (act === 'jugar') { const o = otros.filter(o => o.id !== 'miga' === (g.id !== 'miga') || true).filter(o => libre(o) && afin(g.id, o.id) > 0.3 && lejos(g, o) < 14 && !M.veta(o.x, o.z))[0]; if (o && Math.random() < 0.3 + R.jugueton * 0.5) { v.con = o; v.k = 1; v.t = 9; pone(o, 'huye', M); o.v.con = g; o.v.t = 9; M.maulla(g); } else { v.k = 2 + (Math.random() * 3 | 0); v.t = 20;[v.x, v.z] = punto(M, g.x, g.z, 5); } }
    else if (act === 'explorar') { const l = SITIOS.filter(s => !M.veta(s[0], s[1]) && Math.hypot(s[0] - g.x, s[1] - g.z) > 3);[v.x, v.z] = l.length ? elige(l) : punto(M); }
    else if (act === 'social') { const l = otros.filter(o => o.v && o.v.enfado <= 0 && !M.veta(o.x, o.z)).sort((a, b) => afin(g.id, b.id) + Math.random() * 0.3 - afin(g.id, a.id) - Math.random() * 0.3); if (l.length) { v.con = l[0]; v.t = 14; } else pone(g, 'descansar', M); }
    else if (act === 'acompana') v.t = az(8, 16) * (0.5 + R.apego);
    else if (act === 'descansar') { v.f = 1; v.t = az(4, 9); }
    else if (act === 'pasear') [v.x, v.z] = punto(M, g.x, g.z, 9);
    else if (act === 'huye') { v.t = 9; v.x = g.x; v.z = g.z; }
    else if (act === 'enfado') v.t = 3;
    else if (act === 'regalo') v.t = 16;
    else if (act === 'carrera') v.t = 14;
  }
  function decide(g, v, R, M) { // elige lo que más le apetece ahora, con algo de capricho
    const y = M.yo, op = [], mete = (a, p) => op.push([a, (a === v.act ? p * 0.5 : p) + Math.random() * 0.22]);
    mete('dormir', v.n.sueno * 1.1); mete('comer', v.n.hambre); mete('jugar', v.n.juego); mete('explorar', v.n.mundo); mete('social', v.n.mimo * 0.9); mete('descansar', 0.3); mete('pasear', 0.34);
    if (y && v.enfado <= 0 && !M.veta(y.x, y.z)) mete('acompana', R.apego * afin(g.id, 'tu') * (0.6 + v.n.mimo) * 0.95);
    pone(g, op.sort((a, b) => b[1] - a[1])[0][0], M);
  }

  const ACT = {
    dormir(g, v, R, M, dt) { if (!v.f) { if (M.va(g, v.x, v.z, 0.55, 0.5, dt)) { v.f = 1; v.t = az(14, 24) * (0.6 + R.dormilon * 0.8); g.dir = az(-0.8, 0.8); } return; } if (g.pose !== 'tumbado') { g.pose = 'tumbado'; g.vx = g.vz = 0; } v.n.sueno = Math.max(0, v.n.sueno - dt * 0.09); },
    comer(g, v, R, M, dt) { if (!v.f) { if (M.va(g, v.x, v.z, 0.35, 0.6, dt)) { v.f = 1; g.dir = 0; g.vx = g.vz = 0; g.esp = 'come'; g.espT = az(2.6, 4.2); if (R.gloton > 0.9 && M.yo && lejos(g, M.yo) < 7 && Math.random() < 0.35) M.dice(g.F.nombre, 'Ñam. Esto abre el apetito para la cena.'); } return; } if (!g.esp) { v.n.hambre = 0; v.t = 0; } },
    jugar(g, v, R, M, dt) {
      const o = v.con;
      if (o) { // pilla-pilla
        if (!M.otros.includes(o) || !o.v || o.v.act !== 'huye') { v.n.juego = 0; v.t = 0; return; }
        if (M.va(g, o.x, o.z, 0.95, 1, dt)) { g.in.salta = 0.12; M.palabra('¡Te pillé!', g, '#ffe08a'); quiere(g.id, o.id, 0.012); v.n.juego *= 0.4; o.v.n.juego *= 0.4; if (v.k-- > 0) { v.act = 'huye'; v.t = 8; v.x = g.x; v.z = g.z; o.v.act = 'jugar'; o.v.con = g; o.v.k = 0; o.v.t = 8; o.v.pausa = 0.9; } else { v.t = 0; o.v.t = 0; v.pausa = o.v.pausa = 0.8; } }
        return;
      }
      if (M.va(g, v.x, v.z, 0.5, 1, dt)) { if (Math.random() < 0.6) g.in.salta = 0.12; else if (M.solo(g)) M.zarpa(g); if (--v.k <= 0) { v.n.juego = 0; v.t = 0; v.pausa = 0.6; return; } v.pausa = az(0.25, 0.7);[v.x, v.z] = punto(M, g.x, g.z, 5); }
    },
    huye(g, v, R, M, dt) { const o = v.con; if (!o || !M.otros.includes(o)) { v.t = 0; return; } if (M.va(g, v.x, v.z, 0.6, 0.93, dt) || (v.parada -= dt) <= 0) { v.parada = 1.6; const a = Math.atan2(g.x - o.x, g.z - o.z) + az(-0.9, 0.9);[v.x, v.z] = punto(M, g.x + Math.sin(a) * 6, g.z + Math.cos(a) * 4, 1); } },
    explorar(g, v, R, M, dt) { if (!v.f) { if (!v.parada && Math.random() < dt * 0.12) { v.parada = 1; v.pausa = az(0.7, 1.6); return; } if (M.va(g, v.x, v.z, 0.7, 0.55, dt)) { v.f = 1; v.t = az(3.5, 7); g.pose = 'sentado'; if (Math.random() < 0.3) M.maulla(g); } return; } if (!g.pose) g.pose = 'sentado'; g.mira = Math.sin(ahora * 1.4 + v.fase) * 0.8; v.n.mundo = 0; },
    social(g, v, R, M, dt) {
      const o = v.con; if (!o || !M.otros.includes(o) || M.veta(o.x, o.z)) { v.t = 0; return; }
      if (!M.va(g, o.x, o.z, 1.15, 0.6, dt)) return;
      if (o.v && o.v.act === 'dormir' && o.v.f) { v.act = 'dormir'; v.f = 1; v.t = az(10, 18); quiere(g.id, o.id, 0.008); v.n.mimo = 0; } // siesta juntos
      else if (!o.esp && o.mimo <= 0 && !(o.v && ['huye', 'jugar', 'carrera', 'regalo', 'enfado'].includes(o.v.act))) { M.mimo(g, o); quiere(g.id, o.id, 0.015); v.n.mimo = 0; if (o.v) o.v.n.mimo *= 0.4; v.t = 0; }
      else { giraA(g, o, 6, dt); v.t = Math.min(v.t, 2); }
    },
    acompana(g, v, R, M, dt) {
      const y = M.yo; if (!y || M.veta(y.x, y.z) || v.enfado > 0) { v.t = 0; return; }
      if (!M.va(g, y.x + (g.x < y.x ? -1.6 : 1.6), y.y > 1 ? 0.8 : Math.min(y.z, 2.5), Math.hypot(g.vx, g.vz) > 1 ? 0.5 : 1.1, 0.9, dt)) return;
      giraA(g, y, 6, dt); if (!g.pose && g.suelo) g.pose = 'sentado'; v.n.mimo = Math.max(0, v.n.mimo - dt * 0.04); if (Math.random() < dt * 0.09) M.maulla(g);
      if (R.gloton > 0.9 && y.bocado && Math.random() < dt * 0.1) { M.maulla(g); if (Math.random() < 0.5) M.dice(g.F.nombre, elige(QUEJAS)); }
    },
    descansar(g, v, R, M) { if (!g.pose) g.pose = 'sentado'; const c = [M.yo, ...M.otros].filter(o => o && o !== g).sort((a, b) => lejos(g, a) - lejos(g, b))[0]; if (c && lejos(g, c) < 7) miraA(g, c); },
    pasear(g, v, R, M, dt) { if (v.parada < 2 && Math.random() < dt * 0.1) { v.parada++; v.pausa = az(0.6, 1.5); return; } if (M.va(g, v.x, v.z, 0.6, 0.42, dt)) v.t = 0; },
    enfado(g, v, R, M, dt) { const o = v.con || M.yo; if (o) giraA(g, o, 8, dt); g.pose = 'enfadado'; },
    regalo(g, v, R, M, dt) { const y = M.yo; if (!y || M.veta(y.x, y.z)) { v.t = 0; return; } if (M.va(g, y.x, y.z, 1.5, 0.85, dt)) { M.regalo(g); quiere(g.id, 'tu', 0.03); mem[g.id] = 'regalo'; v.t = 0; v.pausa = 1.5; } },
    carrera(g, v, R, M, dt) { if (v.f) { if (!g.pose) g.pose = 'sentado'; return; } if (M.va(g, v.x, v.z, 0.8, 1, dt)) { v.f = 1; v.t = Math.min(v.t, 3); if (carrera && !carrera.gano) { carrera.gano = g.id; M.maulla(g); M.palabra('¡Gané!', g, '#ffe08a'); } } },
  };

  function piensa(g, dt, M) {
    const v = estado(g), R = RASGOS[g.id] || RASGOS.kira;
    v.acu += dt; if (M.lejos(g) && v.acu < 0.25) return; dt = v.acu; v.acu = 0; g.in.x = g.in.z = 0; // lejos de la vista piensa cuatro veces por segundo
    for (const k in NEC) v.n[k] = Math.min(1, v.n[k] + NEC[k][0] * (0.4 + R[NEC[k][1]]) * dt);
    v.enfado = Math.max(0, v.enfado - dt); v.t -= dt;
    // te saluda si hace rato que no te ve; si aún recuerda un zarpazo, te mira mal
    const y = M.yo; if (y && lejos(g, y) < 3.2 && Math.abs(g.y - y.y) < 1) { if (ahora - v.visto > 25 && !['dormir', 'comer', 'huye', 'jugar', 'carrera', 'regalo', 'enfado'].includes(v.act)) { if (mem[g.id] === 'zarpazo') { pone(g, 'enfado', M); v.t = 1.6; } else if (afin(g.id, 'tu') > 0.45) { M.maulla(g); v.pausa = 1.1; } } v.visto = ahora; }
    if (v.pausa > 0) { v.pausa -= dt; g.mira = Math.sin(ahora * 2.3 + v.fase) * 0.7; return; }
    if (!v.act || v.t <= 0) decide(g, v, R, M);
    ACT[v.act](g, v, R, M, dt);
  }
  // una vez por paso: el reloj y los sucesos que pasan de vez en cuando
  function mundo(dt, M) {
    ahora += dt; if (M.quieto()) return; if ((tSuceso -= dt) > 0) return; tSuceso = az(35, 60);
    const l = M.otros.filter(libre), y = M.yo; if (!l.length) return;
    const generosos = l.filter(g => afin(g.id, 'tu') >= 0.6);
    if (y && M.puedeRegalo() && generosos.length && !M.veta(y.x, y.z) && Math.random() < 0.5) { pone(elige(generosos), 'regalo', M); return 'regalo'; }
    if (l.length >= 2) { const a = elige(l), b = elige(l.filter(g => g !== a)), p = punto(M, (a.x + b.x) / 2 + az(-9, 9), 2.5, 3); carrera = { gano: '' }; for (const g of [a, b]) { pone(g, 'carrera', M); g.v.x = p[0]; g.v.z = p[1]; } M.maulla(a); return 'carrera'; }
  }
  // lo que le pasa con quien juega
  function golpe(o) { const v = estado(o); quiere(o.id, 'tu', -0.06); mem[o.id] = 'zarpazo'; v.enfado = 10; v.act = 'enfado'; v.con = null; v.f = 0; v.t = 3; v.pausa = 0; }
  function mimoCon(o) { const v = estado(o); quiere(o.id, 'tu', 0.05); mem[o.id] = 'mimo'; v.enfado = 0; v.n.mimo = 0; if (v.act === 'enfado') v.t = 0; }
  const guarda = () => ({ rel: { ...rel }, mem: { ...mem } });
  function carga(d) { rel = {}; mem = {}; ahora = 0; tSuceso = 35; carrera = null; if (!d || typeof d !== 'object') return; const ok = k => typeof k === 'string' && k.length < 40; if (d.rel && typeof d.rel === 'object') for (const k of Object.keys(d.rel).slice(0, 40)) if (ok(k) && typeof d.rel[k] === 'number' && isFinite(d.rel[k])) rel[k] = entre(d.rel[k], 0, 1); if (d.mem && typeof d.mem === 'object') for (const k of Object.keys(d.mem).slice(0, 20)) if (ok(k) && ['mimo', 'zarpazo', 'regalo'].includes(d.mem[k])) mem[k] = d.mem[k]; }
  // para el cuaderno: qué hace, cuánto te quiere (0 a 5) y qué recuerda
  const ficha = g => ({ hace: HACE[g.v && g.v.act] || 'anda por ahí', carino: Math.round(afin(g.id, 'tu') * 5), recuerda: { mimo: 'Recuerda tus mimos.', zarpazo: 'Aún recuerda tu zarpazo.', regalo: 'Te hizo un regalo.' }[mem[g.id]] || '' });
  return { piensa, mundo, golpe, mimoCon, guarda, carga, ficha, afin, pone, estado, RASGOS, set suceso(s) { tSuceso = s; } };
})();
