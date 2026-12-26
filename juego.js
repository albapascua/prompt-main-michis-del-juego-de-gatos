// Catopia World, Isla Central: moverse, amasar, repartir, ganarse a Miga, seguir la historia del Árbol y jugar con amigos.
{
  'use strict';
  const IDS = ['esponjita', 'octavia', 'kira'], $ = i => document.getElementById(i), tactil = matchMedia('(pointer:coarse)').matches, calmado = matchMedia('(prefers-reduced-motion:reduce)').matches, SABOR = Hornada.SABOR;
  const R = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.02; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const E = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, 0.1, 90), cieloD = col('#a9dcef'), cieloN = col('#2b2f63'); E.background = cieloD.clone(); E.fog = new THREE.Fog('#f7dcc0', 26, 62);
  const hemi = new THREE.HemisphereLight('#fff6e6', '#c9a27e', 1.7); E.add(hemi);
  const sol = new THREE.DirectionalLight('#ffe2b4', 2.7); sol.castShadow = true; sol.shadow.mapSize.set(tactil ? 1024 : 2048, tactil ? 1024 : 2048); Object.assign(sol.shadow.camera, { left: -15, right: 15, top: 13, bottom: -13, near: 1, far: 50 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.03; E.add(sol, sol.target);
  const calle = new Calle(E), arbol = new Arbol(E), recuerdos = new Recuerdos(E), huellas = new Huellas(E), vistos = {}, sombras = {};
  // dos cuencos junto a la camita: ahí comen los gatos que van a su aire
  const CUENCOS = [[-16.6, 3.3], [-15.7, 3.6]]; for (const [x, z] of CUENCOS) { const c = torno([[0, 0], [0.2, 0], [0.27, 0.11], [0.23, 0.11], [0.17, 0.03], [0, 0.03]], mat('#7fb5d8', 0.6), 18); c.position.set(x, 0, z); E.add(c, cil(0.17, 0.17, 0.03, mat('#a8703f', 0.9), x, 0.055, z, 16)); }

  // ---------- vecinos y Miga ----------
  const gente = (id, d, extra) => { fichaMichi(limpiaMichi(d), id); Object.assign(FICHAS[id], { pata: TINTES[d.dibujo === 'botas' ? d.otro : d.pelo][1] }, extra); };
  gente('candil', { nombre: 'Candil', pelo: 'negro', dibujo: 'botas', otro: 'blanco', ojos: 'ambar', cuerpo: 'flaco', ropa: 'panuelo', tela: 'amarillo', voz: 'grave' });
  gente('flora', { nombre: 'Flora', pelo: 'naranja', dibujo: 'tres', otro: 'cacao', ojos: 'verde', cuerpo: 'medio', ropa: 'flor', tela: 'rosa', voz: 'medio', cola: 'peluda' });
  gente('miga', { nombre: 'Miga', pelo: 'gris', dibujo: 'rayas', otro: 'negro', ojos: 'verde', orejas: 'grandes', mofletes: 'medios', cuerpo: 'medio', talla: 'mini', voz: 'agudo', ropa: 'nada' }, { tam: 0.56, tono: 1.9, grito: '¡Miu!', vel: 6.2 });
  // tu michi: lo que elige el jugador. Se guarda aparte de la partida, para que siga siendo el mismo al empezar de nuevo.
  const MK = 'catopia-michi'; let michi = limpiaMichi(null), hayMichi = false; try { const d = JSON.parse(localStorage.getItem(MK)); if (d && typeof d === 'object') { michi = limpiaMichi(d); hayMichi = true; } } catch (_) { }
  gente('mio', michi);
  const VEC = { candil: { x: 6.2, y: 7.1, z: -3.7, dir: 0.1 }, flora: { x: 18.7, y: 5.6, z: -3.9, dir: -0.25 } };
  const DICE = {
    v: ['Me da miedo subir a encender las farolas.', 'He oído un ruido en el desván y no me atrevo a mirar.', 'Hoy canto delante de todos y me tiemblan los bigotes.', 'Quiero saludar al perro del panadero, pero me da cosa.'],
    a: ['Mis flores no quieren abrirse, y yo tampoco.', 'Llevo todo el día con la cola caída.', 'Se me ha olvidado cómo se juega.', 'Hoy no me apetece ni perseguir una hoja.'],
  };

  // ---------- gatos ----------
  const brillo = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const geoS = new THREE.CircleGeometry(0.72, 28), geoA = new THREE.RingGeometry(0.56, 0.63, 40);
  const mete = id => { if (vistos[id]) vistos[id].suelta(); const v = vistos[id] = new GatoVisto(id); E.add(v.raiz); if (sombras[id]) return; const s = sombras[id] = new THREE.Mesh(geoS, new THREE.MeshBasicMaterial({ map: brillo, color: '#2a1614', transparent: true, opacity: 0.55, depthWrite: false })), a = new THREE.Mesh(geoA, new THREE.MeshBasicMaterial({ color: '#fff6c9', transparent: true, opacity: 0.8, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.renderOrder = 2; s.add(a); s.aro = a; E.add(s); };
  for (const id of [...IDS, 'candil', 'flora', 'miga', 'mio']) mete(id); capasDePelo(tactil ? 5 : 9);
  class Gato { constructor(id, quien, x, z, y = 0) { this.id = id; this.F = FICHAS[id]; this.quien = quien; Object.assign(this, { x, y, z, vx: 0, vy: 0, vz: 0, dir: 0, suelo: true, pend: 0, stun: 0, atkT: -1, mano: 0, esp: '', espT: 0, aplasta: 0, maulla: 0, pose: '', mira: 0, ladea: 0, duerme: false, aire: 0, mimo: 0, sueno: 0, reposo: 0, choca: 0, in: { x: 0, z: 0, salta: 0, zarpa: 0, accion: 0, miau: 0 }, atasco: 0, bocado: null }); } }
  const vecinos = Object.keys(VEC).map(id => Object.assign(new Gato(id, 'vecino', VEC[id].x, VEC[id].z, VEC[id].y), { dir: VEC[id].dir, pose: 'sentado', fijo: true }));

  // retratos del menú
  const retratos = {}; let ancho = 0, alto = 0;
  const retrata = ids => { const bg = E.background, fo = E.fog, c2 = new THREE.PerspectiveCamera(24, 1, 0.1, 50); R.setPixelRatio(1); R.setSize(192, 192, false); calle.g.visible = false; E.background = null; E.fog = null; R.setClearColor(0, 0); for (const k in sombras) sombras[k].visible = false; sol.position.set(-4, 8, 10);
    for (const id of ids) { for (const o in vistos) vistos[o].raiz.visible = o === id; const g = new Gato(id, 'ia', 0, 0), v = vistos[id]; for (let i = 0; i < 40; i++) { v.parp = 2; v.guino = 0; v.anima(g, 0.04, i * 0.04); } v.raiz.updateMatrixWorld(true); const p = v.cabeza.getWorldPosition(new V3()), k = v.F.tam; c2.position.set(p.x + 0.4, p.y + 0.1, p.z + 2.7 * k); c2.lookAt(p.x, p.y + 0.05, p.z); R.render(E, c2); retratos[id] = R.domElement.toDataURL('image/png'); }
    calle.g.visible = true; E.background = bg; E.fog = fo; for (const o in vistos) vistos[o].raiz.visible = true; ancho = 0; };
  retrata(['mio']);

  // ---------- efectos ----------
  const dib = f => { const c = document.createElement('canvas'); c.width = c.height = 64; f(c.getContext('2d')); return new THREE.CanvasTexture(c); };
  const cora = dib(x => { x.fillStyle = '#ff6f8f'; x.beginPath(); x.moveTo(32, 54); x.bezierCurveTo(-6, 28, 12, 4, 32, 20); x.bezierCurveTo(52, 4, 70, 28, 32, 54); x.fill(); }), zeta = dib(x => { x.fillStyle = '#fff'; x.strokeStyle = '#2b1d33'; x.lineWidth = 9; x.lineJoin = 'round'; x.font = '700 54px Unbounded,sans-serif'; x.textAlign = 'center'; x.strokeText('Z', 32, 51); x.fillText('Z', 32, 51); });
  const part = []; for (let i = 0; i < 90; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: brillo, transparent: true, depthWrite: false })); s.visible = false; s.renderOrder = 5; E.add(s); part.push({ s, t: 0 }); }
  let ip = 0, iv = 0; const chispa = (map, x, y, z, n, color, vel, tam, sube = 2, dura = 0.9) => { for (let i = 0; i < n; i++) { const p = part[ip = (ip + 1) % part.length], a = Math.random() * 6.28, v = vel * (0.4 + Math.random()); p.s.material.map = map; p.s.material.color.set(color); p.s.position.set(x, y, z); p.v = [Math.cos(a) * v, sube * (0.5 + Math.random()), Math.sin(a) * v]; p.t = p.d = dura * (0.7 + Math.random() * 0.6); p.k = tam * (0.6 + Math.random() * 0.7); p.g = map === brillo ? 3.4 : 0; p.s.visible = true; } };
  const palabras = {}, voces = []; for (let i = 0; i < 8; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, fog: false })); s.visible = false; s.renderOrder = 9; E.add(s); voces.push({ s, t: 0 }); }
  const palabra = (txt, x, y, z, color, k = 1) => { const id = txt + color; let t = palabras[id]; if (!t) { const c = document.createElement('canvas'); c.width = 512; c.height = 160; const q = c.getContext('2d'); q.font = '700 100px Unbounded,sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.lineWidth = 24; q.strokeStyle = '#2b1d33'; q.strokeText(txt, 256, 84, 480); q.fillStyle = color; q.fillText(txt, 256, 84, 480); t = palabras[id] = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; } const v = voces[iv = (iv + 1) % voces.length]; v.s.material.map = t; v.s.material.needsUpdate = true; v.s.position.set(x, y, z); v.t = 0.95; v.k = k * (cam.aspect < 1 ? 1.3 : 1); v.r = (Math.random() - 0.5) * 0.2; v.s.visible = true; };
  let avT, vT; const aviso = (x, s = 2) => { $('aviso').textContent = x; $('aviso').classList.add('si'); clearTimeout(avT); avT = setTimeout(() => $('aviso').classList.remove('si'), s * 1000); };
  const voz = (q, x, s = 3.6) => { $('vozq').textContent = q; $('vozt').textContent = x; $('voz').classList.add('si'); clearTimeout(vT); vT = setTimeout(() => $('voz').classList.remove('si'), s * 1000); };
  const azar1 = l => l[Math.random() * l.length | 0], sale = (id, v) => $(id).classList.toggle('oculto', !v);

  // ---------- estado del barrio: lo lleva una sola persona y los demás lo copian ----------
  // arb: raíz amasada · hue: huellas leídas (un bit cada una) · men: mensaje del muro leído · hor: hornadas · v/a: bocados en cada cesta · mon: monedas · luz, flo, tab · gat: 0 callada, 1 llora, 2 come, 3 te sigue, 4 en casa · c/f: qué pide cada vecino y con qué frase · n: entregas · fie: fiesta
  const S0 = () => ({ arb: 0, hue: 0, men: 0, hor: 0, v: 0, a: 0, mon: 0, luz: 0, flo: 0, tab: 0, gat: 0, dueno: '', c: 'v', ci: 0, f: 'a', fi: 0, n: 0, fie: 0 });
  let S = S0(), modo = 'menu', eleg = 'mio', t = 0, gatos = [], noche = 0, abierta = false, tRep = 0, record = 0, tFie = 0, susto = 0, pideT = {}, luzV = 0, floV = 0, migaT = 0, comeT = 0, dichoHint = 0, tHor = 0;
  try { record = +localStorage.getItem('obrador-record') || 0; } catch (_) { }
  const yo = () => gatos.find(g => g.quien === 'p1'), miga = () => gatos.find(g => g.id === 'miga'), cama = calle.CAMA, cerca = (g, p, d, y = 0.6) => Math.abs(g.y - (p.y || 0)) < y && Math.hypot(g.x - p.x, g.z - p.z) < d;
  // misiones de Isla Central: [cuándo está hecha, nombre, qué hay que hacer ahora]
  const PASOS = [
    [() => S.arb, 'Un nuevo comienzo', () => 'Ve hasta el Árbol marchito y amasa su raíz'],
    [() => S.hue === 7, 'Las primeras huellas', () => `Busca las huellas que brillan: horno, fuente y callejón (${[1, 2, 4].filter(b => S.hue & b).length}/3)`],
    [() => S.hor > 0, 'El primer cristal', () => 'Amasa tu primera hornada en el obrador'],
    [() => S.luz && S.flo, 'Un hogar para todos', () => !S.luz ? 'Lleva un bocado valiente a Candil, en el tejado amarillo' : 'Lleva un bocado alegre a Flora, en la última casa'],
    [() => S.men, 'El mensaje olvidado', () => 'Con las farolas encendidas, algo brilla en el muro junto al Árbol'],
    [() => S.gat > 3, 'La que llora en el callejón', () => S.gat < 1 ? 'Sigue repartiendo bocados: alguien te mira desde el callejón' : S.gat < 2 ? 'Alguien llora en el callejón: acércate despacio con un bocado' : S.gat < 3 ? 'Parpadea lento cerca de Miga' : 'Lleva a Miga a su camita'],
    [() => S.tab, 'El atajo de los tejados', () => 'Pon el tablón entre los tejados (25 monedas)'],
    [() => S.fie, 'La noche del ronroneo', () => 'Termina lo demás y la calle entera se pondrá a ronronear'],
  ];
  const sanea = s => { const N = S0(); if (s && typeof s === 'object') for (const k in N) if (typeof s[k] === typeof N[k]) N[k] = k === 'mon' ? Math.floor(num(s[k], 0, 1e300)) : typeof N[k] === 'number' ? num(s[k], 0, 99999) | 0 : String(s[k]).slice(0, 80); for (const k of ['c', 'f']) if (N[k] && !SABOR[N[k]]) N[k] = ''; return N; };
  let deRed = false; const guarda = () => { if (modo === 'juego' && !enRed && !deRed) Guardado.pon(S, eleg, { vida: Vida.guarda(), valle: valle.guarda() }); };
  const valle = new ValleVista(E, calle, { aviso, palabra, Son, guarda: () => { if (modo === 'juego') pintaLista(); }, cartera: { get mon() { return S.mon; }, pon(v) { S.mon = Math.max(0, Math.min(1e300, Math.floor(v))); } }, salta: () => { salto = true; camY = 0; }, chispa: (x, y, z, n, c) => chispa(brillo, x, y, z, n, c, 2.2, 0.3) });
  const ronroneo = () => Math.min(1, (S.luz + S.flo + S.tab) * 0.2 + (S.gat > 3 ? 0.4 : S.gat > 1 ? 0.15 : 0));
  function pintaLista() { const h = PASOS.map(p => !!p[0]()), n = h.filter(Boolean).length, i = h.indexOf(false); $('lt').innerHTML = i < 0 ? `<b>Isla Central</b> ${n}/${PASOS.length}` : `<b>Misión ${i + 1}</b> ${PASOS[i][1]}`; $('lista2').innerHTML = (abierta ? PASOS.map((p, k) => [`${k + 1}. ${p[1]}`, h[k]]) : i < 0 ? [['Reparte y bate tu tiempo', false]] : [[PASOS[i][2](), false]]).map(([x, s]) => `<li class="${s ? 'si' : ''}">${x}</li>`).join(''); $('lt').setAttribute('aria-expanded', abierta); $('mon').innerHTML = `<i></i>${ValleF.cifra(S.mon)}`; $('ronr').firstElementChild.style.width = ronroneo() * 100 + '%'; for (const k of ['v', 'a']) calle.montones[k].forEach((b, j) => { b.visible = j < S[k]; }); $('cri').innerHTML = `<i></i>${S.hor > 0 ? 1 : 0}/${ARBOL.CRISTALES}`; $('cub').textContent = `Cuaderno · ${CUADERNO.filter(c => c[0](S)).length}`; guarda(); }
  // un hecho: lo valida y lo aplica quien lleva la calle
  function hecho(k, a, b, c, peer = '') {
    const P = { ...S };
    if (k === 'arb') S.arb = 1;
    else if (k === 'hue' && S.arb && ['0', '1', '2'].includes(a)) S.hue |= 1 << +a;
    else if (k === 'men' && S.luz && S.flo) S.men = 1;
    else if (k === 'hor' && SABOR[a] && S.hue === 7) { S.hor++; S[a] = Math.min(9, S[a] + 3); }
    else if (k === 'cog' && SABOR[a]) S[a] = Math.max(0, S[a] - 1);
    else if (k === 'dev' && SABOR[a]) S[a] = Math.min(9, S[a] + 1);
    else if (k === 'dar' && VEC[a] && SABOR[b]) { const cal = Math.max(1, Math.min(3, c % 10 | 0)), hot = c >= 10, w = a === 'candil' ? 'c' : 'f', bien = S[w] === b; if (!S[w]) return; S.mon += bien ? 6 + cal * 2 + (hot ? 4 : 0) : 3; if (bien) { S.n++; if (a === 'candil') S.luz = 1; else S.flo = 1; S[w] = ''; pideT[w] = 9 + Math.random() * 6; if (!S.gat && S.n > 0) S.gat = 1; } }
    else if (k === 'gat1' && S.gat === 1) { S.gat = 2; }
    else if (k === 'gat2' && S.gat === 2) { S.gat = 3; S.dueno = peer; }
    else if (k === 'tab' && !S.tab && S.mon >= 25) { S.tab = 1; S.mon -= 25; }
    cambios(P);
  }
  const manda = (...x) => { if (lleva) hecho(...x, miPeer()); else emite('h', ...x); };
  function cambios(P, callado) { // qué se ve y se oye cuando algo cambia, lo haya hecho quien lo haya hecho
    calle.ponTablon(!!S.tab); if (callado) { luzV = S.luz; floV = S.flo; pintaLista(); return; }
    if (S.arb && !P.arb) { Son.logro(); const r = ARBOL.raiz; chispa(brillo, r.x, 0.5, r.z, 14, '#ffc56b', 2.2, 0.3, 2.4, 1.2); Escena.pon(GUION.brasa); }
    if (S.hue !== P.hue) for (let i = 0; i < 3; i++) if ((S.hue & ~P.hue) >> i & 1) { Son.logro(); Escena.pon(GUION.huella[i]); if (S.hue === 7) Escena.pon(GUION.tresHuellas); }
    if (S.hor && !P.hor) setTimeout(() => { if (modo === 'juego') { Son.gana(); Escena.pon(GUION.cristal); Escena.pon(GUION.trapito); } }, 2500);
    if (S.men && !P.men) { Son.cristal(); Escena.pon(GUION.mensaje); }
    if (S.luz && !P.luz) { setTimeout(() => { aviso('¡Candil ha encendido las farolas!', 2.6); Son.logro(); }, 900); setTimeout(() => { if (modo === 'juego' && !S.fie && !Hornada.abierta) Escena.pon(GUION.carbon); }, 6500); voz('Candil', '¡Qué valiente me siento! ¡Voy a por ellas!'); }
    if (S.flo && !P.flo) { setTimeout(() => { aviso('¡Las flores se han abierto!', 2.6); Son.logro(); }, 900); voz('Flora', '¡Mira, mira! ¡Se están abriendo todas!'); }
    if (S.gat === 1 && !P.gat) setTimeout(() => { if (S.gat === 1) { aviso('¿Oyes eso? En el callejón…', 3); const m = miga(); if (m) Son.miau(1.9, 0.6, 0.35, 1); } }, 4200);
    if (S.gat === 2 && P.gat === 1) { comeT = 2.6; Son.come(); voz('Miga', '…ñam. …ñam ñam.'); }
    if (S.gat === 3 && P.gat === 2) { Son.ronroneo(); aviso('¡Miga confía en ti!', 2.4); const m = miga(); if (m) chispa(cora, m.x, m.y + 1, m.z, 8, '#fff', 0.8, 0.4, 1.4, 1.3); }
    if (S.gat === 4 && P.gat === 3) { Son.gana(); aviso('Miga ya tiene casa', 3); chispa(cora, cama.x, 1, cama.z, 14, '#fff', 1.2, 0.45, 1.6, 1.5); }
    if (S.tab && !P.tab) { Son.pum(0.8); Son.logro(); aviso('¡Tablón puesto! Ahora hay atajo', 2.4); }
    if (S.fie && !P.fie) { tFie = 0; Son.gana(); setTimeout(() => { if (modo === 'juego' && S.fie) Escena.pon(GUION.fiesta, () => { if (modo !== 'juego') return; $('finp').textContent = `${S.n} entregas, ${S.hor} hornadas, un cristal despierto y una gatita con casa. Continuará en el Bosque Bigotes.`; sale('fin', 1); }); }, 6000); aviso('¡Noche del ronroneo!', 3.5); }
    if (S.mon > P.mon) { Son.tono(880, 1320, 0.09, 0.01, 0.16, 'triangle'); } pintaLista();
  }
  const frase = id => { const w = id === 'candil' ? S.c : S.f; return w ? DICE[w][(id === 'candil' ? S.ci : S.fi) % 4] : azar1(['¡Qué rico estaba! Vuelve luego.', 'Mrrr… ahora no me hace falta nada.', 'Estoy tan a gusto…']); }, pide = id => id === 'candil' ? S.c : S.f;

  // ---------- acciones ----------
  const cancela = g => { g.pose = ''; g.duerme = false; g.sueno = 0; g.esp = ''; g.espT = 0; g.reposo = 0; g.mimo = 0; };
  function contexto(g) {
    const m = miga(), b = g.bocado; if (g.quien === 'p1') { const kv = valle.contexto(g, enRed); if (kv) return kv; }
    if (m && S.gat > 0 && S.gat < 3 && cerca(g, m, 3.8) && susto <= 0) { if (S.gat === 1) return b ? 'deja' : 'trae'; return comeT > 0 ? '' : 'parpadea'; }
    if (!S.arb) { if (cerca(g, ARBOL.raiz, 1.9)) return 'raiz'; } else for (let i = 0; i < 3; i++) if (!(S.hue >> i & 1) && cerca(g, HUELLAS[i], 1.5)) { g.hue = i; return 'huella'; }
    if (S.luz && S.flo && !S.men && !b && cerca(g, ARBOL.muro, 1.9)) return 'muro';
    for (const v of vecinos) if (cerca(g, v, 1.9)) { g.vec = v.id; return b && pide(v.id) ? 'dar' : 'habla'; }
    if (!b && cerca(g, calle.MESA, 1.35)) return S.hue === 7 ? 'amasa' : 'frio';
    for (const k of ['v', 'a']) if (cerca(g, calle.CESTAS[k], 0.62)) { if (b) return 'devuelve'; if (S[k] > 0) { g.ces = k; return 'coge_' + k; } }
    if (!S.tab && cerca(g, calle.TAB, 1.7)) return S.mon >= 25 ? 'tabla' : 'falta';
    for (const o of gatos) if (o !== g && !(o.id === 'miga' && S.gat < 3) && Math.abs(o.y - g.y) < 0.6 && Math.hypot(o.x - g.x, o.z - g.z) < 1.35) { g.amigo = o; return 'mimo'; }
    return g.suelo && !b && Math.hypot(g.vx, g.vz) < 0.5 ? 'duerme' : '';
  }
  const TXT = { raiz: 'Amasar la raíz', huella: 'Leer la huella', muro: 'Leer el muro', frio: 'El horno aún no está listo', deja: 'Dejarle el bocado y apartarte', trae: 'Tiene hambre: trae un bocado', parpadea: 'Parpadear despacio', dar: 'Dar el bocado', habla: 'Hablar', amasa: 'Amasar', devuelve: 'Dejar el bocado', coge_v: 'Coger bocado valiente', coge_a: 'Coger bocado alegre', tabla: 'Poner el tablón · 25 monedas', falta: 'El tablón cuesta 25 monedas', mimo: 'Frotarte', duerme: 'Dormir' };
  function maulla(g) { if (g.maulla > 0) return; g.maulla = 0.55; g.duerme = false; const l = yo(), d = l ? Math.hypot(l.x - g.x, l.z - g.z) : 0; Son.miau(g.F.tono, g.F.queja ? 0.75 : 0.5, (g.quien === 'p1' ? 0.5 : 0.25) * Math.max(0.15, 1 - d / 22), g.F.queja); palabra(g.F.grito, g.x, g.y + 1.95 * (g.F.tam < 0.7 ? 0.62 : 1), g.z, '#fff3df', 0.75); }
  function accion(g) {
    if (g.esp || g.mimo > 0) return; if (g.duerme || g.pose === 'tumbado') { cancela(g); return; } const k = contexto(g), b = g.bocado; if (!k) return; if (k.startsWith('valle_')) { valle.accion(k, g); return; }
    if (k === 'raiz') { cancela(g); g.dir = Math.atan2(ARBOL.raiz.x - g.x, ARBOL.raiz.z - g.z); g.vx = g.vz = 0; g.esp = 'rasca'; g.espT = 1.6; Son.ronroneo(); setTimeout(() => { if (modo === 'juego') manda('arb'); }, 1500); }
    else if (k === 'huella') manda('hue', String(g.hue));
    else if (k === 'muro') manda('men');
    else if (k === 'frio') { Son.toc(0.3); aviso(S.arb ? 'Antes, lee las huellas que brillan' : 'El horno está frío. Algo late en el Árbol…', 2.4); }
    else if (k === 'amasa') { cancela(g); g.x = calle.MESA.x; g.z = calle.MESA.z; g.dir = Math.PI; g.vx = g.vz = 0; g.esp = 'rasca'; g.espT = 1e9; Hornada.abre(g.F, r => { cancela(g); manda('hor', r.t, r.q); g.cal = r.q; ultQ[r.t] = r.q; aviso(`3 bocados ${SABOR[r.t].n}s ${'★'.repeat(r.q)}`, 2.4); palabra('¡Listo!', g.x, 2.6, g.z + 0.3, '#ffe08a'); }); }
    else if (k.startsWith('coge')) { const s = g.ces; if (S[s] <= 0) return; g.bocado = { t: s, q: ultQ[s] || 2, cal: 45 }; tRep = 0; manda('cog', s); Son.toc(0.5); }
    else if (k === 'devuelve') { manda('dev', b.t); g.bocado = null; Son.toc(0.4); }
    else if (k === 'habla') { voz(FICHAS[g.vec].nombre, frase(g.vec)); const v = vecinos.find(v => v.id === g.vec); maulla(v); }
    else if (k === 'dar') { const v = vecinos.find(v => v.id === g.vec), bien = pide(g.vec) === b.t; manda('dar', g.vec, b.t, b.q + (b.cal > 0 ? 10 : 0)); g.bocado = null; Son.come(); palabra('¡Ñam!', v.x, v.y + 2.1, v.z, '#bfe6ff'); v.esp = 'come'; v.espT = 1.2; if (bien) { chispa(cora, v.x, v.y + 1.6, v.z, 7, '#fff', 0.8, 0.4, 1.4, 1.3); const s = Math.round(tRep * 10) / 10, mejor = !record || s < record; if (mejor) { record = s; try { localStorage.setItem('obrador-record', s); } catch (_) { } } setTimeout(() => { if (S.n > 2) aviso(`Entregado en ${s.toFixed(1)} s${mejor ? ' · ¡récord!' : ` · récord ${record.toFixed(1)}`}`, 2.6); }, 200); } else voz(v.F.nombre, 'Está rico, pero… no era esto lo que me hacía falta.'); }
    else if (k === 'deja') { g.bocado = null; manda('gat1'); g.vx = -Math.sin(g.dir) * 4; g.vz = -Math.cos(g.dir) * 4; }
    else if (k === 'trae') { voz('Miga', '¿Miu…?'); }
    else if (k === 'parpadea') { cancela(g); const m = miga(); g.dir = Math.atan2(m.x - g.x, m.z - g.z); g.pose = 'sentado'; g.mimo = 1.7; setTimeout(() => { if (modo === 'juego') manda('gat2'); }, 1700); }
    else if (k === 'tabla') manda('tab'); else if (k === 'falta') { Son.toc(0.3); aviso('Reparte bocados para ganar monedas', 2); }
    else if (k === 'mimo') { const o = g.amigo; cancela(g); g.mimo = 1.5; g.dir = Math.atan2(o.x - g.x, o.z - g.z); if (o.fan) emite('r', o.peer || 'ia:' + o.id); else if (!o.esp) { cancela(o); o.mimo = 1.5; o.dir = Math.atan2(g.x - o.x, g.z - o.z); if (o.quien === 'ia') { Vida.mimoCon(o); guarda(); } } Son.ronroneo(); palabra('Prrrrr', (g.x + o.x) / 2, g.y + 2, g.z, '#ffb3c4', 0.95); }
    else { cancela(g); g.pose = 'tumbado'; g.vx = g.vz = 0; }
  }
  const ultQ = {};
  function zarpa(g) { if (g.atkT >= 0 || g.esp) return; cancela(g); g.atkT = 0; g.dio = false; g.mano = 1 - g.mano; Son.zas(); }
  function golpea(g) { if (g.quien === 'p1') valle.golpe(g); const fx = Math.sin(g.dir), fz = Math.cos(g.dir); for (const o of gatos) { if (o === g || o.id === 'miga') continue; const dx = o.x - g.x, dz = o.z - g.z, d = Math.hypot(dx, dz) || 1; if (d < 1.6 && Math.abs(o.y - g.y) < 1 && (dx * fx + dz * fz) / d > 0.3) { if (!o.fan && !o.esp) { cancela(o); o.vx = fx * 5.5; o.vz = fz * 5.5; o.vy = 3.8; o.suelo = false; if (o.quien === 'ia' && g.quien === 'p1') Vida.golpe(o); } o.aplasta = 0.4; chispa(brillo, o.x, o.y + 0.8, o.z, 7, o.F.pelos, 2, 0.24); palabra(azar1(['¡Fzzzt!', '¡Eh!', '¡Marramiau!']), o.x, o.y + 1.9, o.z, '#ffe08a', 0.85); Son.bufido(); Son.pum(0.4); } } }

  // ---------- movimiento ----------
  const RG = 0.32, AG = 0.95;
  function mueve(g, dt) {
    let wx = g.in.x, wz = g.in.z, w = Math.hypot(wx, wz); if (w > 1) { wx /= w; wz /= w; w = 1; }
    if ((w > 0.25 || g.in.salta) && (g.pose || g.duerme || (g.esp && g.espT < 1) || (g.mimo > 0 && g.pose !== 'sentado'))) cancela(g);
    const fijo = g.esp || g.mimo > 0 || g.pose === 'tumbado'; if (fijo) wx = wz = w = 0; const m = miga();
    let V = g.F.vel * 1.08 * valle.velocidad(g); if (g.quien !== 'ia' && m && S.gat > 0 && S.gat < 3 && w < 0.6) V *= 0.75; const k = 1 - Math.exp(-(g.suelo ? 13 : 5) * dt); g.vx += (wx * V - g.vx) * k; g.vz += (wz * V - g.vz) * k; if (w > 0.15) { let d = Math.atan2(wx, wz) - g.dir; d = Math.atan2(Math.sin(d), Math.cos(d)); g.dir += d * (1 - Math.exp(-13 * dt)); }
    g.aire = g.suelo ? 0 : g.aire + dt; if (g.in.salta > 0) { g.in.salta -= dt; if (g.aire < 0.12 && !fijo) { g.vy = 10.7; g.suelo = false; g.aire = 1; g.in.salta = 0; if (g.quien === 'p1') Son.salta(); } }
    const y0 = g.y; g.vy -= (g.vy < 0 ? 29 : 24) * dt; g.x += g.vx * dt; g.z += g.vz * dt; g.y += g.vy * dt; g.choca = 0; const L = calle.solidos;
    for (const s of L) {
      if (s.fuera || g.y + AG < s.y0 + 0.02 || g.y > s.y1 - (g.suelo ? 0.3 : 0.05)) continue; const cx = Math.max(s.x0, Math.min(s.x1, g.x)), cz = Math.max(s.z0, Math.min(s.z1, g.z)); let dx = g.x - cx, dz = g.z - cz, d = Math.hypot(dx, dz); if (d >= RG) continue;
      if (g.vy > 0 && d < 0.12 && y0 + AG <= s.y0 + 0.05) { g.vy = 0; g.y = s.y0 - AG; continue; }
      let p = RG - d; if (d < 1e-4) { const a = [[g.x - s.x0, -1, 0], [s.x1 - g.x, 1, 0], [g.z - s.z0, 0, -1], [s.z1 - g.z, 0, 1]].sort((a, b) => a[0] - b[0])[0]; dx = a[1]; dz = a[2]; d = 1; p = a[0] + RG; } else { dx /= d; dz /= d; }
      p = Math.min(p, 0.16); g.x += dx * p; g.z += dz * p; const con = -(wx * dx + wz * dz); if (con > 0.3) { g.choca = 1; const sube = s.y1 - g.y, X = cx - dx * 0.35, Z = cz - dz * 0.35; if (!g.suelo && sube > 0 && sube < 1.05 && g.vy < 5 && g.vy > -9 && !L.some(o => o !== s && !o.fuera && o.y0 > s.y1 - 0.02 && o.y0 < s.y1 + AG && X > o.x0 && X < o.x1 && Z > o.z0 && Z < o.z1)) g.vy = 5.2; }
    }
    const LM = g.enValle ? VALLE_M : CALLE; g.x = Math.max(LM.x0 + 0.4, Math.min(LM.x1 - 0.4, g.x)); g.z = Math.max(LM.z0 + 0.4, Math.min(LM.z1 - 0.4, g.z));
    const h = calle.piso(g.x, g.z, g.suelo ? Math.max(y0, g.y) + 0.3 : Math.max(y0, g.y) + 0.03, 0.1);
    if (g.y <= h && g.vy <= 0 || (g.suelo && g.vy <= 0 && g.y - h < 0.25)) { if (!g.suelo) { g.aplasta = Math.min(0.8, -g.vy / 16); if (g.vy < -9 && g.quien === 'p1') Son.toc(0.6); } g.y = h; g.vy = 0; g.suelo = true; } else g.suelo = false;
    g.aplasta *= Math.exp(-9 * dt); g.maulla = Math.max(0, g.maulla - dt); const v = Math.hypot(g.vx, g.vz);
    if (g.atkT >= 0) { g.atkT += dt; if (g.atkT > 0.13 && !g.dio) { g.dio = true; golpea(g); } if (g.atkT > 0.34) g.atkT = -1; }
    if (g.in.zarpa) { g.in.zarpa = 0; zarpa(g); } if (g.in.miau) { g.in.miau = 0; maulla(g); } if (g.in.accion) { g.in.accion = 0; accion(g); }
    if (g.esp && (g.espT -= dt) <= 0) g.esp = ''; adorna(g, dt); if (g.mimo > 0) { g.mimo -= dt; g.duerme = true; if (g.mimo <= 0) { g.duerme = false; g.ladea = 0; } }
    if (g.pose === 'tumbado') { g.sueno += dt; if (g.sueno > 0.7) g.duerme = true; }
    g.reposo = v < 0.4 && g.suelo ? g.reposo + dt : 0; if (g.reposo > 6 && !g.pose && g.atkT < 0 && !g.esp) g.pose = 'sentado'; g.mira = acerca(g.mira, 0, 3, dt); if (g.bocado) g.bocado.cal -= dt;
  }
  function adorna(g, dt) {
    if (g.mimo > 0) { if (g.pose !== 'sentado') g.ladea = Math.sin(t * 5) * 0.35; if (Math.random() < dt * 6) chispa(cora, g.x, g.y + 1.4, g.z, 1, '#fff', 0.5, 0.34, 1.2, 1.1); } else if (S.fie && g.quien !== 'p1' && !g.duerme) g.ladea = Math.sin(t * 6 + g.x) * 0.3; else g.ladea = acerca(g.ladea, 0, 8, dt);
    if (g.pose === 'tumbado' && g.duerme && Math.random() < dt * 1.1) chispa(zeta, g.x + 0.3, g.y + 0.9, g.z, 1, '#fff', 0.15, 0.4, 0.7, 1.7);
  }

  // ---------- gatos del ordenador ----------
  const CASA = { kira: [-19, 0.1], octavia: [-11.3, -0.75], esponjita: [-9, 2.4] };
  function va(g, x, z, para, vel, dt) { const dx = x - g.x, dz = z - g.z, d = Math.hypot(dx, dz); if (d < para) return true; if (g.pose || g.duerme) cancela(g); let a = Math.atan2(dx, dz); if (g.rodea > 0) { g.rodea -= dt; a += 1.3 * (g.lado || 1); } g.in.x = Math.sin(a) * vel; g.in.z = Math.cos(a) * vel; if (g.choca || Math.hypot(g.vx, g.vz) < 0.7) { g.atasco += dt; if (g.atasco > 0.35) { g.atasco = 0; if (Math.random() < 0.5) g.in.salta = 0.12; else { g.rodea = 0.7; g.lado = Math.random() < 0.5 ? 1 : -1; } } } else g.atasco = 0; return false; }
  // lo que el juego le presta a vida.js para que los gatos hagan cosas
  const MUNDO = {
    get yo() { const g = yo(); return g && g.enValle ? null : g; }, get otros() { return gatos.filter(o => o.quien === 'ia' && !o.fan && !(o.id === 'miga' && S.gat < 4)); }, cuencos: CUENCOS, va, cancela, maulla, zarpa,
    veta: (x, z) => S.gat > 0 && S.gat < 3 && x > -8.5 && x < -1.5 && z < 0.5, // mientras Miga coge confianza, nadie se acerca al callejón
    casa: id => id === 'miga' ? [cama.x, cama.z] : CASA[id], lejos: g => Math.abs(g.x - cl.x) > 16, quieto: () => !!S.fie || Escena.activa || Hornada.abierta, puedeRegalo: () => S.hor > 0,
    solo: g => !gatos.some(o => o !== g && Math.hypot(o.x - g.x, o.z - g.z) < 2.4),
    palabra: (x, g, c) => palabra(x, g.x, g.y + 1.95 * (g.F.tam < 0.7 ? 0.62 : 1), g.z, c || '#fff3df', 0.75), dice: (q, x) => { if (!Escena.activa) voz(q, x); },
    mimo(g, o) { cancela(g); cancela(o); g.mimo = o.mimo = 1.5; g.dir = Math.atan2(o.x - g.x, o.z - g.z); o.dir = Math.atan2(g.x - o.x, g.z - o.z); const y = yo(); if (y && Math.hypot(y.x - g.x, y.z - g.z) < 12) { Son.ronroneo(); palabra('Prrrrr', (g.x + o.x) / 2, g.y + 2, g.z, '#ffb3c4', 0.95); } },
    regalo(g) { chispa(cora, g.x, g.y + 1.4, g.z, 6, '#fff', 0.8, 0.4, 1.4, 1.2); Son.logro(); aviso(`${g.F.nombre} te trae un regalo: 2 monedas`, 2.6); const P = { ...S }; S.mon += 2; cambios(P); },
  };
  function piensa(g, dt) {
    if (g.id === 'miga' && (S.gat < 4 || S.fie)) { g.in.x = g.in.z = 0; return piensaMiga(g, dt); } if (g.esp || g.mimo > 0) { g.in.x = g.in.z = 0; return; }
    if (S.fie) { g.in.x = g.in.z = 0; const i = IDS.indexOf(g.id); if (va(g, -8 + i * 2.4, 2.2 + (i % 2), 0.6, 0.6, dt)) { g.pose = 'sentado'; g.dir = Math.sin(t * 2 + i) * 0.5; } return; }
    Vida.piensa(g, dt, MUNDO);
  }
  function piensaMiga(g, dt) {
    const C = calle.CAJA, l = [yo(), ...[...amigos.values()].map(r => r.g)].filter(o => o && !o.enValle);
    if (S.gat < 3) { g.x = C.x; g.z = C.z; g.y = 0.05; g.vx = g.vz = 0; g.dir = 0; susto -= dt; comeT -= dt; const p = l.slice().sort((a, b) => Math.hypot(a.x - g.x, a.z - g.z) - Math.hypot(b.x - g.x, b.z - g.z))[0], d = p ? Math.hypot(p.x - g.x, p.z - g.z) + Math.abs(p.y - g.y) * 0.6 : 99, v = p ? Math.hypot(p.vx, p.vz) : 0;
      if (S.gat && d < 3.7 && (v > 4.3 || p.atkT >= 0) && susto <= 0 && comeT <= 0) { susto = 2.4; Son.bufido(); palabra('¡Fsss!', g.x, 1.6, g.z, '#ffd2c4', 0.8); if (p === yo() || t - dichoHint > 8) { dichoHint = t; aviso('Despacito… que se asusta', 2); } }
      g.pose = susto > 0 ? 'tumbado' : 'sentado'; g.esp = S.gat === 2 && comeT > 0 ? 'come' : ''; g.espT = 1; if (S.gat === 1 && susto <= 0 && (migaT -= dt) <= 0) { migaT = 3.5 + Math.random() * 2; if (d < 26) maulla(g); } return; }
    if (g.mimo > 0) return; if (S.gat >= 3) g.esp = ''; if (S.gat === 3) { const d = (S.dueno && S.dueno !== miPeer() && amigos.get(S.dueno) || { g: yo() }).g || yo(); if (!d) return; if (d.enValle) { if (!g.pose) g.pose = 'sentado'; return; } const e = Math.hypot(d.x - g.x, d.z - g.z); if (e > 13 && d.y < 1) { g.x = d.x - Math.sin(d.dir) * 2; g.z = Math.max(-2, d.z - Math.cos(d.dir) * 2); g.y = 2; } if (cerca(g, cama, 2.6) || (cerca(d, cama, 2.6) && e < 4.5)) { const P = { ...S }; S.gat = 4; cambios(P); return; } if (va(g, d.x, Math.max(d.z, d.y > 1 ? 0.6 : -99), 1.3, 0.95, dt)) { if (!g.pose) g.pose = 'sentado'; if (Math.random() < dt * 0.3) maulla(g); } return; }
    if (S.fie) { g.dir = Math.sin(t * 2) * 0.6; g.pose = 'sentado'; g.duerme = false; return; }
    if (Math.hypot(cama.x - g.x, cama.z - g.z) > 0.15) { cancela(g); g.x = acerca(g.x, cama.x, 4, dt); g.z = acerca(g.z, cama.z, 4, dt); g.vx = g.vz = 0; } else if (g.pose !== 'tumbado') { g.pose = 'tumbado'; g.dir = 0.7; }
  }
  function barrio(dt) { // solo quien lleva la calle: pedidos nuevos, la vida de los gatos y la fiesta
    Vida.mundo(dt, MUNDO);
    for (const w of ['c', 'f']) if (!S[w] && S.luz && S.flo && (pideT[w] = (pideT[w] || 0) - dt) <= 0) { S[w] = Math.random() < 0.5 ? 'v' : 'a'; S[w + 'i'] = 1 + (Math.random() * 3 | 0); pintaLista(); }
    if (!S.fie && S.gat === 4 && PASOS.slice(0, -1).every(p => p[0]()) && (tHor += dt) > 5) { const P = { ...S }; S.fie = 1; cambios(P); }
  }

  // ---------- jugar con amigos ----------
  let sala = null, salaMal = false, enRed = false, lleva = true, rango = 0, nEv = 0, evs = [], tic = 0, tEnv = 0, ultEnv = 0, copiado = false, tEntra = 0; const MAX = 4, amigos = new Map();
  const num = (v, a, b, d = 0) => typeof v === 'number' && isFinite(v) ? Math.max(a, Math.min(b, v)) : d, juegan = () => sala ? sala.peers().filter(p => !p.sameTab && p.kind === 'viewer' && Array.isArray(p.presence.g)) : [];
  const emite = (...x) => { if (enRed) { evs = [...evs.slice(-7), [++nEv, ...x]]; tEnv = 0; } }, POSES = ['', 'sentado', 'tumbado', 'enfadado'], ESPS = ['', 'rasca', 'come'], ce = v => Math.round(v * 100);
  const cuenta = g => [ce(g.x), ce(g.y), ce(g.z), ce(Math.atan2(Math.sin(g.dir), Math.cos(g.dir))), ce(g.vx), ce(g.vy), ce(g.vz), (g.suelo ? 1 : 0) | POSES.indexOf(g.pose || '') << 1 | Math.max(0, ESPS.indexOf(g.esp)) << 3 | (g.duerme ? 32 : 0) | (g.mimo > 0 ? 64 : 0) | (g.maulla > 0 ? 128 : 0) | (g.atkT >= 0 ? 256 : 0) | (g.mano ? 512 : 0) | (g.bocado ? g.bocado.t === 'v' ? 1024 : 2048 : 0)];
  function apunta(g, a) { if (!Array.isArray(a)) return; const s = { t: performance.now(), x: num(a[0], -2100, 2200) / 100, y: num(a[1], 0, 1200) / 100, z: num(a[2], -700, 700) / 100, dir: num(a[3], -315, 315) / 100, vx: num(a[4], -1500, 1500) / 100, vy: num(a[5], -3000, 1500) / 100, vz: num(a[6], -1500, 1500) / 100, f: num(a[7], 0, 4095) | 0 }; if (!g.buf || !g.buf.length || Math.hypot(s.x - g.x, s.z - g.z) > 5) { g.buf = []; g.x = s.x; g.y = s.y; g.z = s.z; g.dir = s.dir; } g.buf.push(s); if (g.buf.length > 8) g.buf.shift(); }
  function sigue(g, dt) {
    const b = g.buf; if (!b || !b.length) return; const T = performance.now() - 130; while (b.length > 2 && b[1].t <= T) b.shift(); const a = b[0], c = b[1] || a, k = c === a ? 0 : Math.max(0, Math.min(1, (T - a.t) / Math.max(1, c.t - a.t))), pasa = Math.max(0, Math.min(0.2, (T - c.t) / 1000)), s = k < 0.5 ? a : c, q = 1 - Math.exp(-30 * dt);
    g.x += (mezcla(a.x, c.x, k) + c.vx * pasa - g.x) * q; g.z += (mezcla(a.z, c.z, k) + c.vz * pasa - g.z) * q; g.y += (mezcla(a.y, c.y, k) - g.y) * q; g.vx = s.vx; g.vy = s.vy; g.vz = s.vz; const D = a.dir + Math.atan2(Math.sin(c.dir - a.dir), Math.cos(c.dir - a.dir)) * k - g.dir; g.dir += Math.atan2(Math.sin(D), Math.cos(D)) * q;
    const f = s.f, su = !!(f & 1); if (su && !g.suelo) g.aplasta = 0.3; g.suelo = su; g.pose = POSES[f >> 1 & 3]; g.duerme = !!(f & 32); g.mimo = f & 64 ? 0.2 : 0; g.esp = ESPS[f >> 3 & 3] || ''; g.bocado = f & 1024 ? { t: 'v' } : f & 2048 ? { t: 'a' } : null; g.maulla = Math.max(0, g.maulla - dt); if (f & 128 && !g.mauAnt) maulla(g); g.mauAnt = !!(f & 128);
    const mano = f & 512 ? 1 : 0; if (f & 256 && (!g.atkAnt || mano !== g.manoAnt)) { g.atkT = 0; g.dio = false; g.mano = mano; } g.atkAnt = !!(f & 256); g.manoAnt = mano; if (g.atkT >= 0) { g.atkT += dt; if (g.atkT > 0.13 && !g.dio) { g.dio = true; golpea(g); } if (g.atkT > 0.34) g.atkT = -1; } g.aplasta *= Math.exp(-9 * dt); adorna(g, dt); g.mira = 0;
  }
  const etiqueta = x => { const c = document.createElement('canvas'); c.width = 384; c.height = 80; const q = c.getContext('2d'); q.font = '700 50px Unbounded,sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.lineWidth = 13; q.strokeStyle = '#2b1d33'; q.strokeText(x, 192, 42, 360); q.fillStyle = '#bfe6ff'; q.fillText(x, 192, 42, 360); const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, transparent: true, depthTest: false, fog: false })); s.scale.set(1.75, 0.365, 1); s.position.y = 2.15; s.renderOrder = 8; return s; };
  function seVa(peer, callado) { const r = amigos.get(peer); if (!r) return; amigos.delete(peer); gatos = gatos.filter(g => g !== r.g); vistos[r.clave].suelta(); delete vistos[r.clave]; E.remove(sombras[r.clave]); delete sombras[r.clave]; delete FICHAS[r.clave]; delete PINTA[r.clave]; if (r.g.hato) r.g.hato.removeFromParent(); if (S.dueno === peer) S.dueno = ''; if (!callado) aviso(`Se ha ido tu amigo con ${r.g.F.nombre}`, 1.8); quienes(); }
  function llega(p) {
    if (p.sameTab || p.kind !== 'viewer') return; const q = p.presence; if (!enRed || !Array.isArray(q.g)) { seVa(p.peer); return; } let r = amigos.get(p.peer); const md = q.m && typeof q.m === 'object' ? limpiaMichi(q.m) : null, base = md ? JSON.stringify(md) : IDS.includes(q.c) ? q.c : 'kira'; if (r && r.base !== base) { seVa(p.peer, true); r = null; }
    if (!r) { if (amigos.size >= MAX - 1) return; const clave = 'r_' + p.peer; if (md) gente(clave, md); else { FICHAS[clave] = FICHAS[base]; PINTA[clave] = PINTA[base]; } mete(clave); const g = new Gato(clave, 'red', 0, 0); g.fan = true; g.peer = p.peer; vistos[clave].raiz.add(etiqueta('Amigo ' + (amigos.size + 1))); r = { g, clave, base, ev: -1 }; amigos.set(p.peer, r); gatos.push(g); if (performance.now() - tEntra > 2500) aviso(`¡Llega un amigo con ${g.F.nombre}!`, 2.2); quienes(); }
    r.h = num(q.h, 0, 1e15); r.t = performance.now(); r.w = q.w; if (r.tic !== q.k) { r.tic = q.k; apunta(r.g, q.g); }
    if (Array.isArray(q.e)) { const l = q.e.slice(-8).filter(e => Array.isArray(e) && typeof e[0] === 'number'), n0 = r.ev < 0; for (const e of l) if (e[0] > r.ev) { r.ev = e[0]; if (!n0) oye(r, e, p.peer); } if (n0) r.ev = Math.max(0, r.ev); }
  }
  function oye(r, [, k, a, b, c, d], peer) { if (k === 'h' && lleva && typeof a === 'string') hecho(a, typeof b === 'string' ? b : '', typeof c === 'string' ? c : num(c, 0, 99), num(d, 0, 99), peer); if (k === 'r') { const o = a === miPeer() ? yo() : lleva && typeof a === 'string' ? gatos.find(g => g.quien === 'ia' && 'ia:' + g.id === a) : null; if (o && !o.esp && Math.hypot(o.x - r.g.x, o.z - r.g.z) < 3) { cancela(o); o.mimo = 1.5; o.dir = Math.atan2(r.g.x - o.x, r.g.z - o.z); } } }
  const miPeer = () => { const p = sala && sala.peers().find(p => p.sameTab); return p ? p.peer : ''; };
  const jefe = () => { let m = null, k = ''; for (const [p, r] of amigos) if (r.h > 0 && performance.now() - r.t < 3500 && (!m || r.h < m.h || (r.h === m.h && p < k))) { m = r; k = p; } return m && (!rango || m.h < rango || (m.h === rango && k < miPeer())) ? m : null; };
  const ponRango = () => { rango = Math.max(Date.now(), ...juegan().map(p => num(p.presence.h, 0, 1e15) + 1)); };
  function quienes() { const n = amigos.size; $('quien').textContent = n ? `${n + 1} michis en la calle` : 'Esperando a tus amigos…'; sale('quien', enRed); }
  function copia(w) { if (!w || typeof w !== 'object' || typeof w.s !== 'object') return; const P = S, N = S0(); for (const k in N) if (typeof w.s[k] === typeof N[k]) N[k] = typeof N[k] === 'number' ? num(w.s[k], 0, 99999) | 0 : String(w.s[k]).slice(0, 80); for (const k of ['c', 'f']) if (N[k] && !SABOR[N[k]]) N[k] = ''; if (JSON.stringify(N) !== JSON.stringify(P)) { S = N; cambios(P, !copiado); } copiado = true; susto = w.u ? 0.5 : 0; if (N.gat === 2) comeT = w.m ? 0.5 : 0;
    const l = Array.isArray(w.a) ? w.a.slice(0, 4).filter(a => Array.isArray(a) && (a[0] === 'miga' || IDS.includes(a[0]) && a[0] !== eleg)) : []; gatos = gatos.filter(g => g.quien !== 'ia' || l.some(a => a[0] === g.id)); for (const a of l) { let g = gatos.find(g => g.quien === 'ia' && g.id === a[0]); if (!g) gatos.push(g = new Gato(a[0], 'ia', 0, 0)); g.fan = true; apunta(g, a.slice(1)); } }
  const ia = () => { const usados = [eleg, ...[...amigos.values()].map(r => r.base)], van = [...IDS.filter(i => !usados.includes(i)), 'miga']; gatos = gatos.filter(g => g.quien !== 'ia' || van.includes(g.id)); for (const id of van) if (!gatos.some(g => g.quien === 'ia' && g.id === id)) gatos.push(id === 'miga' ? new Gato(id, 'ia', calle.CAJA.x, calle.CAJA.z) : new Gato(id, 'ia', ...CASA[id])); };
  function red(dt) {
    const ah = performance.now(), j = jefe(), antes = lleva; lleva = !j; if (j) { if (antes) { for (const g of gatos) if (g.quien === 'ia') g.fan = true; } if (j.w !== j.wAnt || antes) { j.wAnt = j.w; copia(j.w); } } else { if (!antes) for (const g of gatos) if (g.quien === 'ia') g.fan = false; ia(); }
    if ((tEnv -= dt) <= 0) { if (ah - ultEnv > 3000 && ultEnv) ponRango(); ultEnv = ah; tEnv = 1 / 12; tic++; sala.presence({ h: rango, k: tic, c: eleg, m: michi, g: cuenta(yo()), e: evs, w: lleva ? { s: S, u: susto > 0 ? 1 : 0, m: comeT > 0 ? 1 : 0, a: gatos.filter(g => g.quien === 'ia').map(g => [g.id, ...cuenta(g)]) } : null }).catch(() => { }); }
  }
  function conAmigos() { Son.abre(); Escena.cierra(); if (!sala) { aviso(salaMal ? 'Aquí no se puede conectar' : 'Aún estoy conectando…', 2.5); return; } if (juegan().length >= MAX) { aviso('La calle está llena', 2); return; } enRed = true; lleva = true; copiado = false; evs = []; ultEnv = tEnv = 0; tEntra = performance.now(); ponRango(); const n = juegan().length; empieza(); yo().x += n * 1.3; for (const p of sala.peers()) llega(p); quienes(); }
  function dejaRed() { if (!enRed) return; for (const p of [...amigos.keys()]) seVa(p, true); enRed = false; lleva = true; rango = 0; if (sala) sala.presence({ h: null, k: null, c: null, g: null, e: null, w: null }).catch(() => { }); sale('quien', 0); }
  const cuantos = () => { const n = juegan().length; $('b4').textContent = n ? `Con amigos (${n} dentro)` : 'Con amigos'; };
  function conecta(s) { if (!s) { salaMal = true; return; } sala = s; s.onPeers(c => { for (const p of c.left) seVa(p.peer); if (enRed) for (const p of [...c.joined, ...c.updated]) llega(p); cuantos(); }, () => { dejaRed(); sala = null; salaMal = true; cuantos(); }); }
  (async () => { try { conecta(window.claude && claude.use ? await claude.use('room') : null); } catch (_) { salaMal = true; } })();
  document.addEventListener('visibilitychange', () => { if (!enRed) return; if (document.hidden) { const a = cuenta(yo()); a[4] = a[5] = a[6] = 0; rango = 0; ultEnv = 0; sala.presence({ h: null, w: null, k: ++tic, g: a }).catch(() => { }); } else { ponRango(); lleva = true; copiado = false; tEnv = 0; } });

  // ---------- pantallas ----------
  function pintaMenu() { const F = FICHAS.mio, L = $('lista'), b = document.createElement('button'), im = document.createElement('img'), n = document.createElement('b'), m = document.createElement('small'); L.innerHTML = ''; L.className = 'gatos uno'; b.className = 'gato'; b.id = 'mimichi'; b.style.setProperty('--t', F.tinte); im.alt = ''; im.src = retratos.mio; n.className = 'n'; n.textContent = F.nombre; m.textContent = 'Tu michi · toca para cambiarlo'; b.append(im, n, m); b.onclick = () => { Son.abre(); abreCrea(false); }; L.append(b); const hay = !!Guardado.lee(); $('b1').textContent = hay ? 'Continuar' : 'Empezar la aventura'; sale('b0', hay); $('b0').textContent = 'Empezar de nuevo'; borrar = false; $('teclas').textContent = tactil ? 'Palo para andar. Desliza el dedo a la derecha para girar la vista.' : 'WASD o flechas para andar. Espacio salta, F zarpazo, Q maúlla, E lo demás. Arrastra para girar la vista.'; $('hk').textContent = tactil ? '' : 'Teclado: A y D, o las flechas'; }
  let borrar = false;
  // ---------- creador de tu michi ----------
  let creando = false, creaJuega = false, pest = 'Pelo';
  const cambiaMichi = () => { gente('mio', michi); mete('mio'); for (const g of gatos) if (g.id === 'mio') g.F = FICHAS.mio; };
  function pintaCrea() { const T = $('crt'), O = $('cro'); T.innerHTML = ''; O.innerHTML = '';
    for (const q in PESTANAS) { const b = document.createElement('button'); b.textContent = q; b.setAttribute('aria-pressed', q === pest); b.onclick = () => { pest = q; pintaCrea(); }; T.append(b); }
    for (const k of PESTANAS[pest]) { if (k === 'otro' && michi.dibujo === 'liso' || k === 'tela' && (michi.ropa === 'nada' || michi.ropa === 'cascabel')) continue; const [tit, ops] = MICHI[k], h = document.createElement('h3'), f = document.createElement('div'); h.textContent = tit; f.className = 'crf';
      for (const o in ops) { const b = document.createElement('button'), c = ops[o][1]; b.setAttribute('aria-pressed', michi[k] === o); if (c) { const i = document.createElement('i'); i.style.background = c; b.append(i); } b.append(ops[o][0]); b.onclick = () => { michi = { ...michi, [k]: o }; cambiaMichi(); pintaCrea(); Son.miau(FICHAS.mio.tono, 0.25, 0.2); }; f.append(b); }
      O.append(h, f); } }
  function abreCrea(juega) { creando = true; creaJuega = juega; $('crn').value = hayMichi ? michi.nombre : ''; $('crok').textContent = juega ? '¡A jugar!' : 'Listo'; pest = 'Pelo'; pintaCrea(); sale('crea', 1); sale('menu', 0); }
  function cierraCrea() { if (!creando) return; creando = false; michi = limpiaMichi({ ...michi, nombre: $('crn').value }); hayMichi = true; try { localStorage.setItem(MK, JSON.stringify(michi)); } catch (_) { } cambiaMichi(); retrata(['mio']); sale('crea', 0); if (creaJuega) empieza(false); else { sale('menu', 1); pintaMenu(); } }
  $('crok').onclick = cierraCrea; $('craz').onclick = () => { michi = limpiaMichi({ ...michiAlAzar(''), nombre: michi.nombre }); cambiaMichi(); pintaCrea(); Son.miau(FICHAS.mio.tono, 0.3, 0.3); };
  function menu() { dejaRed(); valle.sal(); Hornada.cierra(); Escena.cierra(); sale('cua', 0); modo = 'menu'; for (const i of ['quien', 'panel', 'toques', 'pista', 'sal', 'fin', 'lleva', 'guia']) sale(i, 0); sale('menu', 1); S = S0(); cambios(S, true); gatos = [Object.assign(new Gato('mio', 'ia', -15.7, 1.6), { pose: 'sentado', dir: 0.15 })]; creando = false; sale('crea', 0); pintaMenu(); }
  function empieza(sigue) { const d = sigue === true ? Guardado.lee() : null; Son.abre(); modo = 'juego'; deRed = enRed; S = d ? sanea(d.s) : S0(); S.dueno = ''; Vida.carga(d && d.vida); valle.carga(d && d.valle); pideT = {}; tHor = 0; susto = comeT = 0; tRep = 0; for (const k in ultQ) delete ultQ[k]; cambios(S, true); gatos = [new Gato(eleg, 'p1', -14.6, 2.6)]; yo().dir = Math.PI; ia(); yaw = yawM = 0; sale('menu', 0); sale('panel', 1); sale('toques', tactil); sale('pista', !tactil); sale('sal', 1); sale('fin', 0); pintaLista(); if (S.gat > 3) { const m = miga(); m.x = cama.x; m.z = cama.z; } salto = true; if (d) { aviso('Partida recuperada', 2.2); if (!enRed) valle.vuelve((Date.now() - d.t) / 1000); } else if (!enRed) Escena.pon(GUION.llegada); }
  $('b1').onclick = () => { if (!hayMichi && !Guardado.lee()) abreCrea(true); else empieza(!!Guardado.lee()); }; $('b0').onclick = () => { if (!borrar) { borrar = true; $('b0').textContent = '¿Seguro? Se borra tu partida'; return; } Guardado.borra(); empieza(false); }; $('cub').onclick = () => { $('cuat').innerHTML = ''; for (const c of CUADERNO) if (c[0](S)) { const d = document.createElement('div'), b = document.createElement('b'), p = document.createElement('p'); b.textContent = c[1]; p.textContent = c[2]; d.append(b, p); $('cuat').append(d); } if (!$('cuat').children.length) $('cuat').textContent = 'Todavía no has apuntado nada.'; for (const g of MUNDO.otros) { const f = Vida.ficha(g), d = document.createElement('div'), b = document.createElement('b'), p = document.createElement('p'); d.className = 'gt'; b.textContent = `${g.F.nombre} ${'♥'.repeat(f.carino)}${'♡'.repeat(5 - f.carino)}`; p.textContent = `Ahora ${f.hace}. ${f.recuerda}`; d.append(b, p); $('cuat').append(d); } sale('cua', 1); }; $('cuax').onclick = () => sale('cua', 0); $('b4').onclick = conAmigos; $('sal').onclick = () => { if (!$('cua').classList.contains('oculto')) { sale('cua', 0); return; } if (Hornada.abierta) { Hornada.cierra(); cancela(yo()); return; } if (valle.cierraTienda()) return; menu(); }; $('f1').onclick = () => sale('fin', 0); $('f2').onclick = menu; $('lt').onclick = () => { abierta = !abierta; pintaLista(); }; $('son').onclick = () => { Son.abre(); Son.pon(!Son.si); $('ond').style.opacity = Son.si ? 1 : 0.15; };
  $('esq').style.zIndex = 5;

  // ---------- mandos ----------
  const te = {}, pal = { x: 0, z: 0, id: -1 }, giro = { id: -1, x: 0 }; let yaw = 0, yawM = 0; const giraA = v => { yawM = Math.max(-1.05, Math.min(1.05, v)); };
  const pulsa = k => { if (modo !== 'juego') return; if (Escena.activa) { Escena.sig(); return; } if (Hornada.abierta) { if (k !== 'miau') { const e = Hornada.estado; Hornada.pulsa(e.fase === 'amasa' ? e.lado : e.bx > 320 ? 1 : 0); } return; } yo().in[k] = k === 'salta' ? 0.14 : 1; };
  const TEC = { Space: 'salta', KeyF: 'zarpa', KeyQ: 'miau', KeyE: 'accion' }, LAD = { KeyA: 0, ArrowLeft: 0, KeyD: 1, ArrowRight: 1 };
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') { if (e.code === 'Enter') cierraCrea(); return; } if (e.target.closest && e.target.closest('button') && (e.code === 'Space' || e.code === 'Enter') && modo !== 'juego') return; if (modo === 'juego' && (TEC[e.code] || /^Arrow/.test(e.code))) e.preventDefault(); if (!e.repeat) { if (Hornada.abierta && e.code in LAD) Hornada.pulsa(LAD[e.code]); else if (TEC[e.code]) pulsa(TEC[e.code]); } te[e.code] = 1; if (e.code === 'Enter' && Escena.activa && !e.repeat) { e.preventDefault(); Escena.sig(); } if (e.code === 'Escape' && modo !== 'menu') { if (Escena.activa) Escena.salta(); else $('sal').click(); } });
  addEventListener('keyup', e => { te[e.code] = 0; }); addEventListener('blur', () => { for (const k in te) te[k] = 0; }); const cv = $('c');
  cv.addEventListener('pointerdown', e => { Son.abre(); if (modo === 'menu') return; if (Escena.activa) { Escena.sig(); return; } try { cv.setPointerCapture(e.pointerId); } catch (_) { } if (tactil && e.clientX < innerWidth * 0.5 && pal.id < 0) { pal.id = e.pointerId; pal.ox = e.clientX; pal.oy = e.clientY; const p = $('palo'); p.style.left = e.clientX - 64 + 'px'; p.style.top = e.clientY - 64 + 'px'; p.style.bottom = 'auto'; } else if (giro.id < 0) { giro.id = e.pointerId; giro.x = e.clientX; } });
  cv.addEventListener('pointermove', e => { if (e.pointerId === pal.id) { let dx = (e.clientX - pal.ox) / 48, dy = (e.clientY - pal.oy) / 48; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } pal.x = dx; pal.z = dy; $('palo').firstElementChild.style.transform = `translate(${dx * 40}px,${dy * 40}px)`; } else if (e.pointerId === giro.id) { giraA(yawM - (e.clientX - giro.x) * 0.006); giro.x = e.clientX; } });
  const suelta = e => { if (e.pointerId === pal.id) { pal.id = -1; pal.x = pal.z = 0; const p = $('palo'); p.firstElementChild.style.transform = ''; p.style.left = p.style.top = p.style.bottom = ''; } if (e.pointerId === giro.id) giro.id = -1; }; for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(ev, suelta);
  // Red de seguridad: si el navegador no avisa de que se soltó el dedo o la tecla (cambio de app, aviso del sistema, dedo fuera de la pantalla), el gato no se queda andando solo.
  const sueltaTodo = () => { if (pal.id >= 0) suelta({ pointerId: pal.id }); giro.id = -1; for (const k in te) te[k] = 0; };
  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, suelta); for (const ev of ['touchend', 'touchcancel']) addEventListener(ev, e => { if (!e.touches.length) { if (pal.id >= 0) suelta({ pointerId: pal.id }); giro.id = -1; } }, { passive: true });
  addEventListener('blur', sueltaTodo); addEventListener('pagehide', sueltaTodo); let oculto = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { sueltaTodo(); oculto = Date.now(); guarda(); } else if (oculto && modo === 'juego' && !enRed && !deRed) { valle.vuelve((Date.now() - oculto) / 1000); oculto = 0; } });
  for (const [id, k] of [['tz', 'zarpa'], ['ts', 'salta'], ['tm', 'miau'], ['ta', 'accion']]) { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('on'); pulsa(k); }); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, () => b.classList.remove('on')); }
  const antes = {}; function lee() {
    const g = yo(), p = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null, cy = Math.cos(yaw), sy = Math.sin(yaw); let x = (te.KeyD || 0) - (te.KeyA || 0) + (te.ArrowRight || 0) - (te.ArrowLeft || 0) + pal.x, z = (te.KeyS || 0) - (te.KeyW || 0) + (te.ArrowDown || 0) - (te.ArrowUp || 0) + pal.z; if (te.ShiftLeft) { x *= 0.45; z *= 0.45; }
    if (p) { const ax = p.axes[0] || 0, az = p.axes[1] || 0; if (Math.hypot(ax, az) > 0.22) { x += ax; z += az; } if (Math.abs(p.axes[2] || 0) > 0.25) giraA(yawM - p.axes[2] * 0.03); for (const [i, k] of [[0, 'salta'], [2, 'zarpa'], [3, 'miau'], [1, 'accion'], [14, 0], [15, 1]]) { const b = p.buttons[i] && p.buttons[i].pressed; if (b && !antes[i]) typeof k === 'number' ? Hornada.pulsa(k) : pulsa(k); antes[i] = b; } }
    // cerca de Miga el gato anda solo despacito: así nadie la asusta sin querer
    const m = miga(); if (m && S.gat > 0 && S.gat < 3 && Math.hypot(m.x - g.x, m.z - g.z) < 4.6 && g.y < 1.2) { const l = Math.hypot(x, z); if (l > 0.6 && !g.aprisa) { x *= 0.6 / l; z *= 0.6 / l; } }
    if (Hornada.abierta || Escena.activa) x = z = 0; g.in.x = x * cy + z * sy; g.in.z = -x * sy + z * cy;
  }

  // ---------- bucle ----------
  const cp = new V3(-14, 7, 13), cl = new V3(-14, 1.5, 0); let pr = Math.min(devicePixelRatio || 1, tactil ? 1.5 : 1.75), salto = true, camY = 0, cerquita = 0;
  function tam() { const w = innerWidth, h = innerHeight; if (w === ancho && h === alto && R.getPixelRatio() === pr) return; ancho = w; alto = h; R.setPixelRatio(pr); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  function camara(dt) {
    const A = cam.aspect, est = Math.max(1, Math.min(1.7, 1.35 / A)); let px, py, pz, lx, ly, lz, k = 5;
    if (modo === 'menu' && creando) { const D = 4.3 * est; lx = -15.7 + (A < 0.8 ? 0 : 0.95); ly = A < 0.8 ? -0.35 : 0.55; lz = 1.6; px = lx + Math.sin(t * 0.5) * 0.7; py = ly + D * 0.25; pz = lz + D; k = 4; }
    else if (modo === 'menu') { const D = 9.4 * est; lx = -15.7; ly = A < 0.8 ? 1.25 : 0.1; lz = 0.6; px = lx + Math.sin(t * 0.2) * 0.9; py = ly + D * 0.32; pz = lz + D; k = 2.5; }
    else { const g = yo(); let D; camY = acerca(camY, g.y, g.y > camY ? 4 : 6, dt); yaw = acerca(yaw, yawM, 9, dt); const am = Hornada.abierta, el = am ? 0.34 : 0.46; D = (am ? 7 : 11.4) * est; if (g.enValle) { lx = Math.max(VALLE_M.x0 + 5, Math.min(VALLE_M.x1 - 5, g.x + g.vx * 0.22)); lz = Math.max(-4.2, Math.min(5.4, g.z)); } else { lx = Math.max(-15.5, Math.min(17.5, g.x + g.vx * 0.22)); lz = Math.max(-3.4, Math.min(2.6, g.z)); } ly = camY + 1.25; const m = miga(), mi = m && S.gat > 0 && S.gat < 3 && !am && Math.hypot(m.x - g.x, m.z - g.z) < 4.4 && g.y < 1; cerquita = acerca(cerquita, mi ? 1 : 0, 3, dt); if (mi) { lx = (g.x + m.x) / 2; lz = (g.z + m.z) / 2; ly -= 0.35; } D *= 1 - 0.32 * cerquita; const yw = yaw - 0.62 * cerquita; px = lx + Math.sin(yw) * Math.cos(el) * D; py = ly + Math.sin(el) * D; pz = lz + Math.cos(yw) * Math.cos(el) * D; }
    const pl = modo === 'juego' ? Escena.plano : null; if (pl) { lx = pl.l[0]; ly = pl.l[1]; lz = pl.l[2]; px = lx + (pl.c[0] - lx) * est; py = ly + (pl.c[1] - ly) * est; pz = lz + (pl.c[2] - lz) * est; k = 2.6; }
    const q = salto ? 1 : 1 - Math.exp(-k * dt); salto = false; cp.x += (px - cp.x) * q; cp.y += (py - cp.y) * q; cp.z += (pz - cp.z) * q; cl.x += (lx - cl.x) * q; cl.y += (ly - cl.y) * q; cl.z += (lz - cl.z) * q; cam.position.copy(cp); cam.lookAt(cl);
  }
  const cDia = col('#ffe2b4'), cLuna = col('#8fa8ff'), hD = col('#fff6e6'), hN = col('#6f78c4'), nD = col('#f7dcc0'), nN = col('#3d3a70');
  function luces(dt) { const n = noche = acerca(noche, modo === 'juego' ? (S.fie ? 1 : S.luz ? 0.42 : 0) : 0, 0.9, dt); luzV = acerca(luzV, S.luz, 1.2, dt); const f = acerca(floV, S.flo, 1.6, dt); if (Math.abs(f - floV) > 1e-4) { floV = f; calle.abre(f); } sol.color.copy(cDia).lerp(cLuna, n); sol.intensity = mezcla(2.9, 0.9, n); hemi.color.copy(hD).lerp(hN, n); hemi.intensity = mezcla(1.65, 1.0, n); E.background.copy(cieloD).lerp(cieloN, n); E.fog.color.copy(nD).lerp(nN, n); calle.bombillas.emissiveIntensity = luzV * 2.4; calle.luz.emissiveIntensity = luzV * mezcla(0.35, 1.5, n); calle.focos.forEach((l, i) => { l.intensity = Math.max(0, Math.min(1, luzV * 4 - i * 0.7)) * mezcla(10, 26, n); }); calle.fuego.emissiveIntensity = modo === 'juego' && !S.arb ? 0.04 : 0.9 + Math.sin(t * 9) * 0.25 + (S.hor ? 0.5 : 0); const jg = modo === 'juego'; arbol.anima(dt, t, !jg ? 0 : S.fie ? 0.44 : (S.hor ? 0.22 : 0) + (S.luz + S.flo) * 0.04 + (S.gat > 3 ? 0.05 : 0) + S.tab * 0.03, jg && S.hor ? 1 : 0, !jg || S.arb, luzV, S.men); recuerdos.anima(dt, t, noche, S, Escena.activa); valle.anima(dt, t, modo === 'juego' ? yo() : null); huellas.anima(t, jg && S.arb, S.hue); calle.guirnalda.visible = !!S.fie; if (S.fie) calle.mGuir.forEach((m, i) => { m.emissiveIntensity = 0.9 + Math.sin(t * 5 + i * 1.6) * 0.6; }); sol.position.set(cl.x - 9, 15 + camY * 0.5, 12); sol.target.position.set(cl.x, camY * 0.5, -1); }
  const hatos = {}; function hato(g) { const b = g.bocado; let h = g.hato; if (!b) { if (h) h.visible = false; return; } if (!h) { h = g.hato = new THREE.Group(); h.v = calle.bocado('v'); h.a = calle.bocado('a'); const p = malla(new THREE.SphereGeometry(0.2, 16, 12), mat('#fff3df', 0.95), 0, -0.05, 0); p.scale.y = 0.6; h.add(h.v, h.a, p); vistos[g.id].cabeza.add(h); h.position.set(0, -0.2, 0.3); h.scale.setScalar(0.72); } h.visible = true; h.v.visible = b.t === 'v'; h.a.visible = b.t === 'a'; if (b.cal > 0 && Math.random() < 0.05) chispa(brillo, g.x + Math.sin(g.dir) * 0.8, g.y + 1.1, g.z + Math.cos(g.dir) * 0.8, 1, '#fff', 0.1, 0.22, 0.9, 0.9); }
  // por dónde se sube a cada tejado: la flecha marca el siguiente salto
  const SUBE = { candil: [[-2.7, 1.6, -1.9, 1.4], [0.2, 3.3, -1.98, 3], [0.2, 5.2, -4, 5]], flora: [[16.6, 1.7, -1.8, 1.5], [19.2, 3.5, -1.98, 3.3]] };
  function objetivo() { const g = yo(), b = g.bocado, m = miga(); const v = id => { const p = VEC[id], alto = Math.abs(g.y - p.y) < 0.6 || (id === 'flora' && S.tab && g.y > 5.4); for (const s of alto ? [] : SUBE[id]) if (g.y < s[3]) return { x: s[0], y: s[1] + 1.1, z: s[2], n: g.y < 1 ? `${FICHAS[id].nombre}: sube` : 'Salta' }; return { ...p, y: p.y + 2.6, n: FICHAS[id].nombre }; }; if (Hornada.abierta || Escena.activa) return null;
    if (!S.arb) return { x: ARBOL.raiz.x, y: 1.7, z: ARBOL.raiz.z, n: 'Árbol' }; if (S.hue !== 7) { const h = HUELLAS.filter((_, i) => !(S.hue >> i & 1)).sort((a, b) => Math.hypot(a.x - g.x, a.z - g.z) - Math.hypot(b.x - g.x, b.z - g.z))[0]; return { x: h.x, y: 1.5, z: h.z, n: 'Huella' }; }
    if (S.gat === 3) return { x: cama.x, y: 1.6, z: cama.z, n: 'Camita' }; if (S.gat === 2) return { x: m.x, y: 2, z: m.z, n: 'Miga' };
    if (b) { if (S.gat === 1 && S.luz && S.flo) return { x: m.x, y: 2, z: m.z, n: 'Miga' }; if (S.c === b.t) return v('candil'); if (S.f === b.t) return v('flora'); return S.gat === 1 ? { x: m.x, y: 2, z: m.z, n: 'Miga' } : null; }
    if (S.luz && S.flo && !S.men) return { x: ARBOL.muro.x, y: 2.3, z: ARBOL.muro.z, n: 'Muro' };
    if (S.luz && S.flo && !S.tab && S.mon >= 25 && S.gat !== 1) return { x: calle.TAB.x, y: 1.6, z: calle.TAB.z, n: 'Tablón' };
    const w = !S.luz ? S.c : !S.flo ? S.f : S.gat === 1 ? (S.v ? 'v' : 'a') : [S.c, S.f].find(k => k && S[k] > 0) || S.c || S.f; if (w && S[w] > 0) return { x: calle.CESTAS[w].x, y: 2.1, z: -1.5, n: 'Bocado ' + SABOR[w].n };
    return { x: calle.MESA.x, y: 2.3, z: -1.5, n: w ? 'Amasar ' + SABOR[w].n : 'Amasar' }; }
  const pv = new V3(); function guia() { const o = modo === 'juego' ? objetivo() : null; if (!o) { sale('guia', 0); return; } pv.set(o.x, o.y, o.z).project(cam); const w = innerWidth, h = innerHeight; let x = (pv.x * 0.5 + 0.5) * w, y = (0.5 - pv.y * 0.5) * h; if (pv.z > 1) { x = w - x; y = h; } const X = Math.max(84, Math.min(w - 84, x)), Y = Math.max(X < 400 ? 200 : 110, Math.min(h - (tactil ? 250 : 150), y)), f = Math.abs(X - x) + Math.abs(Y - y) > 6; sale('guia', 1); const G = $('guia'); G.style.transform = `translate(${X}px,${Y + (calmado ? 0 : Math.sin(t * 5) * 5)}px)`; G.firstElementChild.style.transform = f ? `rotate(${Math.atan2(y - Y, x - X) - Math.PI / 2}rad)` : ''; G.lastElementChild.textContent = o.n; }
  const H = 1 / 60; let acum = 0;
  function paso(dt) {
    if (modo !== 'juego') return; if (enRed) red(dt); lee(); Hornada.paso(dt); if (!Escena.activa) tRep += dt; if (lleva) barrio(dt); else { susto -= dt; comeT -= dt; } if (Escena.activa && yo().enValle) valle.entra(yo(), false); valle.paso(dt, yo(), !enRed && !deRed && !Escena.activa);
    for (const g of gatos) { if (g.fan) { sigue(g, dt); continue; } if (g.quien === 'ia') { piensa(g, dt); if (g.id === 'miga' && (S.gat < 3)) { g.maulla = Math.max(0, g.maulla - dt); continue; } } mueve(g, dt); }
    for (const g of vecinos) { g.maulla = Math.max(0, g.maulla - dt); if (g.esp && (g.espT -= dt) <= 0) g.esp = ''; g.ladea = S.fie || (g.id === 'candil' ? S.luz : S.flo) ? Math.sin(t * 3 + g.x) * 0.16 : 0; }
    for (let i = 0; i < gatos.length; i++) for (let j = i + 1; j < gatos.length; j++) { const a = gatos[i], b = gatos[j]; if (a.esp === 'rasca' || b.esp === 'rasca') continue; const dx = b.x - a.x || 0.01, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d < 0.8 && Math.abs(a.y - b.y) < 0.8) { const p = (0.8 - d) * 0.25; if (!a.fan) { a.x -= dx / d * p; a.z -= dz / d * p; } if (!b.fan) { b.x += dx / d * p; b.z += dz / d * p; } } }
    if (S.fie && (tFie += dt) && Math.random() < dt * 5) { const x = -11 + Math.random() * 14; chispa(cora, x, 2.6, 1 + Math.random() * 2, 1, '#fff', 0.4, 0.4, 1, 1.6); } if (S.fie && Math.random() < dt * 0.9) maulla(azar1([...gatos, ...vecinos]));
  }
  let pistaX = null;
  function dibuja(dt) {
    t += dt; tam(); luces(dt); const todos = [...gatos, ...vecinos]; for (const id in vistos) { const hay = todos.some(g => g.id === id); vistos[id].raiz.visible = hay; if (!hay) sombras[id].visible = false; }
    for (const g of todos) { const lejos = Math.abs(g.x - cl.x) > 6 + 6.5 * Math.max(1, cam.aspect); if (lejos) { vistos[g.id].raiz.visible = sombras[g.id].visible = false; continue; } if (modo !== 'juego') { g.mira = Math.sin(t * 0.5 + g.x * 2) * 0.3; g.maulla = Math.max(0, g.maulla - dt); } vistos[g.id].anima(g, dt, t); hato(g); const s = sombras[g.id], h = calle.piso(g.x, g.z, g.y + 0.06, 0.05); s.visible = !(g.id === 'miga' && S.gat < 3); s.position.set(g.x, h + 0.02, g.z); s.scale.setScalar(g.F.tam < 0.7 ? 0.6 : 1 / (1 + (g.y - h) * 0.12)); s.aro.visible = modo === 'juego' && g.quien === 'p1' && !g.duerme; }
    calle.masa.visible = !(modo === 'juego' && Hornada.abierta) || true; const mz = gatos.some(g => g.esp === 'rasca'); calle.masa.scale.set(1 + (mz ? Math.sin(t * 9) * 0.1 : 0), 0.62 - (mz ? Math.sin(t * 9) * 0.08 : 0), 1);
    for (const p of part) if (p.s.visible) { p.t -= dt; if (p.t <= 0) { p.s.visible = false; continue; } p.v[1] -= p.g * dt; for (let i = 0; i < 3; i++) p.v[i] *= Math.exp(-1.2 * dt); p.s.position.x += p.v[0] * dt; p.s.position.y += p.v[1] * dt; p.s.position.z += p.v[2] * dt; const a = p.t / p.d; p.s.material.opacity = Math.min(1, a * 2); p.s.scale.setScalar(p.k * (1.25 - a * 0.5)); }
    for (const v of voces) if (v.s.visible) { v.t -= dt; if (v.t <= 0) { v.s.visible = false; continue; } v.s.position.y += dt * 0.7; const q = 0.95 - v.t, e = q < 0.12 ? q / 0.12 * 1.2 : 1.2 - Math.min(0.2, (q - 0.12) * 1.5); v.s.scale.set(2.2 * e * v.k, 0.69 * e * v.k, 1); v.s.material.rotation = v.r; v.s.material.opacity = Math.min(1, v.t * 4); }
    if (modo === 'juego') { const g = yo(), k = g.duerme && g.pose === 'tumbado' ? 'levanta' : g.esp || g.mimo > 0 ? '' : contexto(g), x = k === 'levanta' ? 'Levantarte' : k === 'duerme' && g.reposo < 2.5 ? '' : TXT[k] || valle.texto(k), b = g.bocado; if (x !== pistaX) { pistaX = x; $('ta').textContent = x ? { raiz: 'Amasar', huella: 'Leer', muro: 'Leer', frio: 'Aún no', deja: 'Dejar bocado', trae: 'Tiene hambre', parpadea: 'Parpadear', coge_v: 'Coger', coge_a: 'Coger', tabla: 'Poner · 25', falta: 'Faltan monedas' }[k] || valle.corto(k) || x : '…'; $('ta').classList.toggle('nada', !x); $('pista').innerHTML = x ? `<kbd>E</kbd> ${x}` : ''; $('pista').style.opacity = x ? 1 : 0; } sale('lleva', !!b); if (b) { $('llt').textContent = `Bocado ${SABOR[b.t].n} ${'★'.repeat(b.q)}${b.cal > 0 ? '' : ' · frío'}`; $('llb').style.width = Math.max(0, b.cal / 45) * 100 + '%'; } }
    camara(dt); R.render(E, cam); guia();
  }
  let ult = performance.now(), lentos = 0, cuadros = 0, media = 0;
  function bucle(a) { requestAnimationFrame(bucle); const dt = Math.min(0.05, (a - ult) / 1000); ult = a; if (document.hidden) return; acum += dt; let n = 0; while (acum >= H && n++ < 4) { paso(H); acum -= H; } if (n >= 4) acum = 0; dibuja(dt); media += dt; if (++cuadros === 60) { const f = 60 / media; media = 0; cuadros = 0; if (f < 45) { if (++lentos >= 2) { lentos = 0; if (PELO.capas > 5) capasDePelo(PELO.capas - 2); else if (pr > 1) pr = Math.max(1, pr - 0.25); else if (PELO.capas > 0) capasDePelo(0); } } else lentos = 0; window.__fps = f; } }
  window.__obra = { MUNDO, recuerdos, valle, simula(s) { for (let i = 0; i < s * 60; i++) paso(H); }, paso, dibuja, calle, arbol, Escena, Guardado, menu, objetivo, R, E, cam, cp, cl, te, conecta, conAmigos, empieza, pulsa, contexto, vecinos, VEC, hecho, pon: v => { const P = S; S = { ...S, ...v }; cambios(P); }, get S() { return S; }, get lleva() { return lleva; }, get amigos() { return amigos; }, get gatos() { return gatos; }, get susto() { return susto; }, yo, miga, elige: id => { eleg = id; pintaMenu(); }, estado: () => ({ modo, noche, fps: window.__fps, capas: PELO.capas, pr, llamadas: R.info.render.calls, tri: R.info.render.triangles }), avanza(s) { for (let i = 0; i < s * 60; i++) paso(H); for (let i = 0; i < 40; i++) dibuja(0.03); } };
  menu(); $('carga').remove(); requestAnimationFrame(bucle);
}
