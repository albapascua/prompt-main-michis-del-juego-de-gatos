// La restauración del valle: lo que se ve. Las reglas están en restaura.js (RestauraNucleo).
// Encima del valle de siempre se pone una capa muerta que se borra por donde se limpia; los edificios empiezan en ruinas y se montan pieza a pieza.
class RestauraVista {
  // vista: ValleVista ya construida · pz: { alm: [mallas], telar: [mallas] } · tinte: materiales que recuperan el color
  constructor(vista, pz, arboles, tinte) {
    const T = THREE, V = this.v = vista, G = V.g, r = this.r = V.r, L = VALLE.LIM; this.arboles = arboles; this.calma = matchMedia('(prefers-reduced-motion:reduce)').matches;
    this.mv = new Float32Array(r.c.length); this.onda = 0; this.lejos = 0; this.vida = 0; this.racha = 0; this.pel = REST.PELUSAS; this.M = new T.Matrix4(); this.Q = new T.Quaternion(); this.EU = new T.Euler(); this.P = new T.Vector3(); this.K = new T.Vector3();
    let sem = 23; const az = () => (sem = (sem * 16807) % 2147483647) / 2147483647, mat = (c, o) => new T.MeshStandardMaterial({ color: c, roughness: 0.95, ...o });
    this.dist = Float32Array.from(r.c, (_, k) => { const p = r.centro(k); return Math.hypot(p.x + 2, p.z); });
    // suelo muerto: tierra seca y agrietada, con un agujero que crece donde se limpia
    const c = document.createElement('canvas'); c.width = c.height = 512; { const q = c.getContext('2d'); q.fillStyle = '#8f857c'; q.fillRect(0, 0, 512, 512); for (let i = 0; i < 700; i++) { q.fillStyle = az() < 0.5 ? '#857b7355' : '#9d938855'; q.beginPath(); q.ellipse(az() * 512, az() * 512, 6 + az() * 22, 4 + az() * 10, az() * 3, 0, 7); q.fill(); } q.strokeStyle = '#5f574f'; for (let i = 0; i < 70; i++) { let x = az() * 512, y = az() * 512, a = az() * 6.3; q.lineWidth = 1 + az() * 2; q.beginPath(); q.moveTo(x, y); for (let k = 0; k < 6; k++) { a += (az() - 0.5) * 1.5; x += Math.cos(a) * 22; y += Math.sin(a) * 22; q.lineTo(x, y); } q.stroke(); } }
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(7, 5);
    this.datos = new Uint8Array(r.c.length); const mk = this.masc = new T.DataTexture(this.datos, REST.NX, REST.NZ, T.RedFormat); mk.minFilter = mk.magFilter = T.LinearFilter; mk.needsUpdate = true; this.uOnda = { value: 0 };
    const ms = mat('#ffffff', { map: tx, transparent: true, depthWrite: false }); ms.onBeforeCompile = s => {
      Object.assign(s.uniforms, { uMk: { value: mk }, uOnda: this.uOnda }); s.vertexShader = 'varying vec2 vL;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = vec2(position.x, -position.y);');
      s.fragmentShader = 'uniform sampler2D uMk; uniform float uOnda; varying vec2 vL;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        vec2 a0 = vec2(${L.x0.toFixed(2)}, ${L.z0.toFixed(2)}), a1 = vec2(${L.x1.toFixed(2)}, ${L.z1.toFixed(2)}); vec2 fu = max(max(a0 - vL, vL - a1), 0.);
        float li = texture2D(uMk, (clamp(vL, a0, a1) - a0) / (a1 - a0)).r * (1. - smoothstep(0., 2., length(fu)));
        li += (sin(vL.x * 5.1 + sin(vL.y * 3.7)) * sin(vL.y * 6.3 + vL.x)) * .12 * li * (1. - li) * 4.; float on = 1. - smoothstep(uOnda - 1.6, uOnda, length(vL + vec2(2., 0.))); li = max(li, on);
        float bo = smoothstep(.25, .5, li) * (1. - smoothstep(.5, .8, li)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.78, .95, .45), bo * .75); diffuseColor.a = 1. - smoothstep(.42, .78, li);`); };
    const su = this.suelo = new T.Mesh(new T.PlaneGeometry(60, 44), ms); su.rotation.x = -Math.PI / 2; su.position.y = 0.032; su.renderOrder = 1; G.add(su);
    // pelusas: dos montoncitos por celda. Salen volando en espiral hacia el gato cuando se limpian
    const N = r.c.length * 2; this.pp = []; for (let i = 0; i < N; i++) { const k = i >> 1, p = r.centro(k); this.pp.push({ k, x: p.x + (az() - 0.5) * 0.66, z: p.z + (az() - 0.5) * 0.6, s: 0.2 + az() * 0.24, g: az() * 6.3, t: 0, on: true }); }
    const pf = document.createElement('canvas'); pf.width = pf.height = 128; { const q = pf.getContext('2d'); q.fillStyle = '#d9d2d8'; q.fillRect(0, 0, 128, 128); q.lineWidth = 1.4; for (let i = 0; i < 420; i++) { q.strokeStyle = az() < 0.55 ? '#ffffffb0' : '#8f869455'; const x = az() * 128, y = az() * 128, a = az() * 6.3; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9, x + Math.cos(a + 1.3) * 15, y + Math.sin(a + 1.3) * 15); q.stroke(); } } const tp = new T.CanvasTexture(pf); tp.colorSpace = T.SRGBColorSpace; tp.wrapS = tp.wrapT = T.RepeatWrapping; tp.repeat.set(2, 1);
    // borde claro, como de pelo a contraluz, para que se lean blandas
    const mp = mat('#ffffff', { map: tp, roughness: 1 }); mp.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float bp = 1. - abs(dot(normalize(vNormal), normalize(vViewPosition))); outgoingLight += diffuseColor.rgb * (.16 + bp * bp * .55);\n#include <opaque_fragment>'); };
    this.pelo = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), mp, N); const gr = ['#b9adb8', '#a297a6', '#cdc2c6', '#a9a3b8'].map(x => new T.Color(x)); for (let i = 0; i < N; i++) this.pelo.setColorAt(i, gr[i * 7 % 4]);
    // hierba y flores que brotan
    const brote = (n, geo, m, cols, solo) => { const im = new T.InstancedMesh(geo, m, n), l = []; for (let i = 0; i < n; i++) { let x, z, seg = 0; do { x = L.x0 + az() * (L.x1 - L.x0); z = L.z0 + az() * (L.z1 - L.z0); } while (seg++ < 30 && (x < 0.4 && z < 1.2)); l.push({ x, z, k: r.celda(x, z), s: 0.7 + az() * 0.7, g: az() * 6.3, e: -1, solo }); im.setColorAt(i, new T.Color(cols[i % cols.length])); } im.frustumCulled = false; G.add(im); return { im, l }; };
    const mata = new T.ConeGeometry(0.09, 0.42, 4); mata.translate(0, 0.2, 0); const flor = new T.IcosahedronGeometry(0.11, 0); flor.translate(0, 0.34, 0);
    this.brotes = [brote(300, mata, mat('#ffffff', { flatShading: true }), ['#6fb84f', '#86cc5c', '#5aa84a'], false), brote(150, flor, mat('#ffffff', { flatShading: true }), ['#ff9fb1', '#fff2b0', '#c9a8ff', '#ffffff', '#ffb36b'], true)];
    this.pelo.frustumCulled = false; G.add(this.pelo);
    // enredos: nudos grises de lana vieja
    const mn = mat('#7d7480', { map: V.lana }); this.enr = r.enr.map((e, i) => { const g = new T.Group(); for (let k = 0; k < 2; k++) { const m = new T.Mesh(new T.TorusKnotGeometry(0.62, 0.2, 60, 7, 2 + k, 3 + k), mn); m.rotation.set(k * 1.3, i + k, 0.4); g.add(m); } g.add(new T.Mesh(new T.SphereGeometry(0.62, 12, 9), mn)); g.position.set(e.x, 0.85, e.z); G.add(g); return { g, k: 1, golpe: 0 }; });
    // materiales que empiezan apagados y recuperan su color
    const gris = c => { const h = {}; c.getHSL(h); return new T.Color().setHSL(0.08, h.s * 0.14, h.l * 0.72); }; this.tinte = tinte.map(m => ({ m, v: m.color.clone(), g: gris(m.color) }));
    // refugio: tejadillo, abrevadero y comedero, sin puertas ni vallas. Queda al fondo, fuera del prado
    const R = REST.OBRAS.refu, x0 = R.x, z0 = -10, re = []; const pon = (geo, m, x, y, z, rx = 0, rz = 0) => { const q = new T.Mesh(geo, m); q.position.set(x0 + x, y, z0 + z); q.rotation.set(rx, 0, rz); G.add(q); re.push(q); return q; };
    const ma = mat('#d9a56a'), rj = mat('#e0786a'), bl = mat('#f7efe0'), paja = mat('#f0cf73', { flatShading: true }), agua = mat('#7fd0f0', { roughness: 0.2 });
    for (const x of [-1.7, 1.7]) for (const z of [-0.9, 0.9]) pon(new T.CylinderGeometry(0.11, 0.13, 1.7, 8), bl, x, 0.85, z); pon(new T.BoxGeometry(4.2, 0.16, 1.7), rj, 0, 2.02, 0.66, 0.42); pon(new T.BoxGeometry(4.2, 0.16, 1.7), rj, 0, 2.02, -0.66, -0.42); pon(new T.BoxGeometry(3.4, 0.9, 0.14), ma, 0, 0.5, -0.95);
    pon(new T.CylinderGeometry(1.1, 1.2, 0.18, 12), paja, 0, 0.1, 0); pon(new T.BoxGeometry(1.3, 0.34, 0.5), ma, -1.5, 0.2, 1.7); pon(new T.BoxGeometry(1.12, 0.05, 0.34), agua, -1.5, 0.37, 1.7); pon(new T.BoxGeometry(1.3, 0.34, 0.5), ma, 1.5, 0.2, 1.7); pon(new T.IcosahedronGeometry(0.34, 0), paja, 1.5, 0.45, 1.7);
    this.aroR = new T.Mesh(new T.RingGeometry(R.r - 0.16, R.r, 40), new T.MeshBasicMaterial({ color: '#ff9fb1', transparent: true, opacity: 0.7, depthWrite: false })); this.aroT = this.aroR.clone(); this.aroT.material = this.aroR.material.clone(); this.aroT.material.color.set('#e8c26a'); this.aroR.position.set(R.x, 0.05, R.z); this.aroT.position.set(REST.OBRAS.telar.x, 0.05, REST.OBRAS.telar.z); for (const a of [this.aroR, this.aroT]) { a.rotation.x = -Math.PI / 2; a.renderOrder = 2; G.add(a); }
    // ruina de cada pieza: hundida, volcada o por el suelo. Vuelve a su sitio con un arco
    this.obras = {}; for (const [k, l] of Object.entries({ alm: pz.alm, telar: pz.telar, refu: re })) this.obras[k] = l.map((m, i) => { if (m.geometry) m.geometry.computeBoundingBox(); const bb = m.geometry && m.geometry.boundingBox || new T.Box3(new T.Vector3(-0.8, -0.8, 0), new T.Vector3(0.8, 0.8, 0)), h = bb.max.y - bb.min.y, gordo = bb.max.x - bb.min.x > 2.3 && h > 0.7 && k !== 'refu', q = { m, p: m.position.clone(), r: m.rotation.clone(), e: 0, vis: k !== 'refu' };
      if (gordo) { q.p2 = q.p.clone().setY(q.p.y - h * 0.55); q.r2 = new T.Euler(0.07, q.r.y, 0.1); } else { const O = REST.OBRAS[k], a = i * 2.4 + 0.7; q.p2 = new T.Vector3(q.p.x + Math.cos(a) * 0.9, 0.14, (k === 'refu' ? q.p.z : O.ez + 1.7) + Math.sin(a) * 0.35); q.r2 = new T.Euler(1.45, a, 0.25); } return q; });
    // ovejas
    this.ovejas = [0, 1, 2].map(i => this.oveja(i, mat)); for (const o of this.ovejas) G.add(o.g);
    // mariposas
    this.mari = [0, 1, 2, 3, 4].map(i => { const g = new T.Group(), m = new T.MeshBasicMaterial({ color: ['#ffd76a', '#ff9fb1', '#9fd8ff', '#c9a8ff', '#ffffff'][i], side: T.DoubleSide }); for (const s of [-1, 1]) { const a = new T.Mesh(new T.CircleGeometry(0.13, 7), m); a.position.x = s * 0.1; const e = new T.Group(); e.add(a); g.add(e); } g.visible = false; G.add(g); return g; });
    this.gris = new T.Color('#b3a89c'); this.pon();
  }
  oveja(i, mat) {
    const T = THREE, g = new T.Group(), lana = mat(['#fffaf0', '#fff1dc', '#f3ecff'][i], { flatShading: true }), osc = mat('#4b3f4a'), k = [1, 0.92, 0.66][i];
    for (const [x, y, z, s] of [[0, 0.72, 0, 0.5], [0, 0.78, 0.32, 0.38], [0, 0.76, -0.36, 0.4], [0.26, 0.74, 0.04, 0.34], [-0.26, 0.74, 0.04, 0.34], [0, 1.0, -0.04, 0.36]]) { const m = new T.Mesh(new T.IcosahedronGeometry(s, 1), lana); m.position.set(x, y, z); g.add(m); }
    const pa = []; for (const x of [-0.2, 0.2]) for (const z of [-0.28, 0.28]) { const m = new T.Mesh(new T.CylinderGeometry(0.065, 0.06, 0.42, 7), osc); m.geometry.translate(0, -0.2, 0); m.position.set(x, 0.42, z); g.add(m); pa.push(m); }
    const c = new T.Group(); c.position.set(0, 0.98, 0.62); const ca = new T.Mesh(new T.SphereGeometry(0.22, 14, 10), osc); ca.scale.set(0.85, 1, 1.2); c.add(ca); const fl = new T.Mesh(new T.IcosahedronGeometry(0.2, 1), lana); fl.position.set(0, 0.17, -0.06); c.add(fl);
    for (const s of [-1, 1]) { const o = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), osc); o.scale.set(1.2, 0.45, 0.6); o.position.set(s * 0.25, 0.06, -0.03); o.rotation.z = -s * 0.4; c.add(o); const b = new T.Mesh(new T.SphereGeometry(0.06, 10, 8), mat('#ffffff', { roughness: 0.3 })); b.position.set(s * 0.12, 0.05, 0.19); c.add(b); const p = new T.Mesh(new T.SphereGeometry(0.034, 8, 6), mat('#201820', { roughness: 0.2 })); p.position.set(s * 0.125, 0.05, 0.24); c.add(p); }
    g.add(c); g.scale.setScalar(k * 1.1); g.visible = false; return { g, c, pa, x: 2.2 + (i - 1) * 1.3, z: -17 - i, dx: 2.2 + (i - 1) * 1.5, dz: -8.2, esp: i * 0.8, come: 0, sal: 0, dir: 0, i };
  }
  // Coloca todo de golpe según las reglas (al cargar una partida).
  pon() { const r = this.r; for (let k = 0; k < r.c.length; k++) { this.mv[k] = r.c[k]; this.datos[k] = r.c[k] * 255; } this.masc.needsUpdate = true; this.onda = r.flor ? 99 : 0; this.lejos = 0; this.uOnda.value = this.onda; this.pel = r.pelusas; this.cae = 0;
    this.pp.forEach((p, i) => { p.t = 0; p.on = !r.c[p.k]; this.mete(i, p, p.x, p.s * 0.35, p.z, p.on ? 1 : 0); }); this.pelo.instanceMatrix.needsUpdate = true; this.volando = [];
    for (const k in this.obras) this.obras[k].forEach((q, i) => { q.e = this.toca(k, i) ? 1 : 0; q.fin = null; }); for (const b of this.brotes) for (const o of b.l) o.e = -1; this.enr.forEach((e, i) => { e.k = r.enr[i].vida > 0 ? 1 : 0; });
    this.vida = this.metaVida(); this.ovejas.forEach((o, i) => { o.x = 2.2 + (i - 1) * 1.6; o.z = r.estado === 5 ? -7 + i : -17 - i; o.dx = o.x; o.dz = -7; }); this.quieto = false; }
  mete(i, p, x, y, z, k) { this.EU.set(p.g, p.g * 2, 0); this.M.compose(this.P.set(x, y, z), this.Q.setFromEuler(this.EU), this.K.set(p.s * k, p.s * 0.72 * k, p.s * k)); this.pelo.setMatrixAt(i, this.M); }
  toca(k, i) { const O = REST.OBRAS[k], n = this.obras[k].length; return i < Math.round(n * Math.min(1, this.r.ob[k] / O.total)); }
  metaVida() { const r = this.r; return r.flor ? 1 : 0.5 * r.parte; }
  sonidoOveja(i) { const S = this.v.api.Son; for (let k = 0; k < 7; k++) setTimeout(() => S.tono([420, 460, 620][i] * (1 - k * 0.012), [400, 440, 590][i], 0.13, 0.008, 0.05, 'sawtooth'), k * 62); }
  musica() { const S = this.v.api.Son; [262, 330, 392, 523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => { S.tono(f, f, 0.2, 0.02, 0.9, 'triangle'); S.tono(f * 1.5, f * 1.5, 0.07, 0.05, 1.1); }, i * 230)); [131, 196, 262].forEach(f => S.tono(f, f, 0.16, 0.5, 3.2)); }
  eventos() {
    const A = this.v.api, S = A.Son, X = VALLE_O.x, Z = VALLE_O.z; let guarda = false; this.tS = this.tS || 0;
    for (const e of this.r.eventos()) {
      if (e[0] === 'barre') { this.racha = Math.min(1, this.racha + e[1] * 0.012); if (this.tS <= 0) { this.tS = 0.07; const f = 500 + this.racha * 1500; S.ruido(0.13, 0.01, 0.1, f, 1.4, 'bandpass', f * 1.5); S.tono(300 + this.racha * 420 + Math.random() * 60, 240, 0.06, 0.003, 0.05, 'triangle'); } }
      else if (e[0] === 'enredo') { const i = this.r.enr.findIndex(q => q.x === e[1] && q.z === e[2]); this.enr[i].golpe = 1; S.pum(e[3] ? 0.45 : 0.95); A.chispa(X + e[1], 1.2, Z + e[2], e[3] ? 6 : 16, e[3] ? '#c9c0c4' : '#ffd76a'); if (!e[3]) { A.palabra('¡Pof!', X + e[1], 2.4, Z + e[2], '#ffe08a'); guarda = true; } }
      else if (e[0] === 'entrega') { S.tono(360 + 340 * this.r.ob[e[1]] / REST.OBRAS[e[1]].total, 300, 0.1, 0.003, 0.06, 'triangle'); }
      else if (e[0] === 'fase') { S.pum(0.5); guarda = true; }
      else if (e[0] === 'obra') { S.gana(); const O = REST.OBRAS[e[1]]; A.chispa(X + O.ex, 2, Z + O.ez, 22, '#ffe596'); A.aviso({ alm: '¡El almacén vuelve a estar en pie!', telar: '¡El telar gira otra vez!', refu: '¡Las ovejas vuelven a casa!' }[e[1]], 3); if (e[1] === 'refu') { this.lejos = 3.4; this.musica(); setTimeout(() => this.sonidoOveja(0), 1500); } guarda = true; }
      else if (e[0] === 'flor') { this.onda = 0.01; this.lejos = 4.6; this.musica(); A.aviso('¡El valle ha despertado!', 3.4); guarda = true; }
    } return guarda;
  }
  // Para la cámara: cuánto se aparta en los momentos grandes (1 = normal).
  zoom() { return this.calma || this.lejos <= 0 ? 1 : 1 + 0.75 * Math.min(1, this.lejos / 0.8); }
  // El cielo y la luz del valle, apagados mientras está abandonado.
  cielo(E, sol, hemi) { const a = (1 - this.vida) * 0.92; if (a < 0.004) return; E.background.lerp(this.gris, a); E.fog.color.lerp(this.gris, a); sol.intensity *= 1 - a * 0.42; hemi.intensity *= 1 - a * 0.2; }
  arrulla(g) { const p = this.v.loc(g); return this.r.estado === 5 && g.enValle ? this.ovejas.find(o => Math.hypot(o.x - p.x, o.z - p.z) < 1.5 && o.z > -8.4) : null; }
  mima(g) { const o = this.arrulla(g); if (!o) return; o.sal = 1; o.esp = 2.2; o.dx = o.x; o.dz = o.z; this.sonidoOveja(o.i); this.v.api.chispa(VALLE_O.x + o.x, 1.7, VALLE_O.z + o.z, 8, '#ff9fb1'); }
  anima(dt, t, g) {
    const r = this.r, p = g ? this.v.loc(g) : { x: 0, z: 0 }; this.tS = (this.tS || 0) - dt; this.racha = Math.max(0, this.racha - dt * 0.5); this.lejos = Math.max(0, this.lejos - dt); if (this.onda > 0 && this.onda < 99) { this.onda += dt * (this.calma ? 60 : 13); if (this.onda > 60) this.onda = 99; } this.uOnda.value = this.onda;
    this.vida += (this.metaVida() - this.vida) * Math.min(1, dt * 1.1); this.pel += (r.pelusas - this.pel) * Math.min(1, dt * 6); if (Math.abs(this.pel - r.pelusas) < 1) this.pel = r.pelusas;
    const listo = k => r.c[k] && (!r.flor || this.onda >= this.dist[k] || this.mv[k] > 0.02);
    let toca = false; for (let k = 0; k < r.c.length; k++) { const q = listo(k) ? 1 : 0; if (this.mv[k] === q) continue; this.mv[k] = Math.min(1, this.mv[k] + dt * 3.4); this.datos[k] = this.mv[k] * 255; toca = true; } if (toca) this.masc.needsUpdate = true;
    // pelusas que se van
    if (this.cae !== r.limpias || r.flor && this.onda < 99) { this.pp.forEach((q, i) => { if (q.on && listo(q.k)) { q.on = false; q.t = 0.34 + (i % 5) * 0.03; q.d = q.t; this.volando.push(i); } }); this.cae = r.limpias; }
    if (this.volando.length) { this.volando = this.volando.filter(i => { const q = this.pp[i]; q.t -= dt; const a = Math.min(1, 1 - Math.max(0, q.t) / q.d), u = a * a, gi = q.g + a * 5, ra = Math.sin(a * Math.PI) * 0.7, lejos = Math.hypot(q.x - p.x, q.z - p.z) > 5; if (lejos) this.mete(i, q, q.x, q.s * 0.35 + u * 2.4, q.z, 1 - a); else this.mete(i, q, q.x + (p.x - q.x) * u + Math.cos(gi) * ra, q.s * 0.35 + u * 0.55 + ra * 0.5, q.z + (p.z - q.z) * u + Math.sin(gi) * ra, q.t <= 0 ? 0 : 1 - a * 0.75); return q.t > 0; }); this.pelo.instanceMatrix.needsUpdate = true; }
    this.pelo.visible = !r.flor || this.onda < 99 || this.volando.length > 0; this.suelo.visible = this.onda < 60;
    // brotes
    for (const b of this.brotes) { let c = false; b.l.forEach((o, i) => { const q = this.mv[o.k] > 0.6 && (!o.solo || r.flor && this.onda > this.dist[o.k]) ? 1 : 0; if (o.e === q) return; o.e = o.e < 0 ? (this.onda === 99 ? q : 0) : Math.min(1, o.e + dt * 1.8); const s = o.s * (o.e + Math.sin(o.e * Math.PI) * 0.35); this.EU.set(0, o.g, 0); this.M.compose(this.P.set(o.x, 0, o.z), this.Q.setFromEuler(this.EU), this.K.set(s, s, s)); b.im.setMatrixAt(i, this.M); c = true; }); if (c) b.im.instanceMatrix.needsUpdate = true; }
    for (const a of this.arboles) { const q = r.flor && this.onda > Math.hypot(a.x + 2, a.z) || !r.flor && r.limpia(a.x, a.z) ? 1 : 0.0; a.e = a.e === undefined || this.onda === 99 ? q : a.e + (q - a.e) * Math.min(1, dt * 3); a.m.visible = a.e > 0.02; a.m.scale.setScalar(Math.max(0.01, a.e)); }
    for (const q of this.tinte) q.m.color.copy(q.g).lerp(q.v, r.flor ? this.vida : this.vida * 0.9);
    this.enr.forEach((e, i) => { const d = r.enr[i], q = d.vida > 0 ? 0.7 + 0.3 * d.vida / REST.GOLPES : 0; e.k += (q - e.k) * Math.min(1, dt * 8); e.golpe = Math.max(0, e.golpe - dt * 4); e.g.visible = e.k > 0.03; e.g.scale.set(e.k * (1 + e.golpe * 0.25), e.k * (1 - e.golpe * 0.3), e.k * (1 + e.golpe * 0.25)); });
    this.v.mad.forEach((m, i) => { const c = m.userData.color || (m.userData.color = m.material.color.clone()); if (r.mad[i]) m.material.color.lerp(c, Math.min(1, dt * 3)); else m.material.color.set('#8a808a'); });
    // piezas de las obras
    for (const k in this.obras) { const f = this.obras[k]; f.forEach((q, i) => { const m = q.m, y = this.toca(k, i); if (y && q.e < 1) { const a = q.e; q.e = Math.min(1, q.e + dt * 2.1); if (a < 1 && q.e === 1) { this.v.api.Son.toc(0.9); this.v.api.chispa(VALLE_O.x + q.p.x, q.p.y + 0.3, VALLE_O.z + q.p.z, 5, '#ffe9b8'); q.bote = 1; } } else if (!y) q.e = 0;
      const u = q.e * q.e * (3 - 2 * q.e); m.visible = q.vis || q.e > 0; m.position.lerpVectors(q.p2, q.p, u); m.position.y += Math.sin(u * Math.PI) * 1.5; const z = k === 'telar' && m === this.v.rueda && q.e === 1; if (!z) m.rotation.set(q.r2.x + (q.r.x - q.r2.x) * u, q.r2.y + (q.r.y - q.r2.y) * u, q.r2.z + (q.r.z - q.r2.z) * u); q.bote = Math.max(0, (q.bote || 0) - dt * 4); const s = 1 + q.bote * 0.12; if (m.userData.s0 === undefined) m.userData.s0 = m.scale.clone(); m.scale.copy(m.userData.s0).multiplyScalar(s); }); }
    const la = 0.5 + Math.sin(t * 4) * 0.3; this.aroT.visible = !r.hecha('telar') && r.hecha('alm'); this.aroR.visible = r.obra === 'refu'; this.aroT.material.opacity = this.aroR.material.opacity = la;
    // ovejas y mariposas
    for (const o of this.ovejas) { o.g.visible = r.estado === 5; if (!o.g.visible) continue; const ax = o.dx - o.x, az = o.dz - o.z, d = Math.hypot(ax, az); let an = 0; o.sal = Math.max(0, o.sal - dt * 0.8); if (o.esp > 0) { o.esp -= dt; o.come = o.sal > 0 ? 0 : Math.min(1, o.come + dt * 2); } else { o.come = Math.max(0, o.come - dt * 3); if (d < 0.25) { o.esp = 2 + Math.random() * 5; if (Math.random() < 0.18) this.sonidoOveja(o.i); const F = VALLE.PRADO; o.dx = F.x0 + 1 + Math.random() * (F.x1 - F.x0 - 2); o.dz = F.z0 + 1 + Math.random() * (F.z1 - F.z0 - 2); } else if (o.come < 0.1) { const v = o.z < -9 ? 3 : 1.15; o.x += ax / d * v * dt; o.z += az / d * v * dt; an = 1; let e = Math.atan2(ax, az) - o.dir; e = Math.atan2(Math.sin(e), Math.cos(e)); o.dir += e * Math.min(1, dt * 5); } }
      o.g.position.set(o.x, Math.abs(Math.sin(o.sal * 12)) * 0.4 * o.sal + an * Math.abs(Math.sin(t * 8 + o.i)) * 0.05, o.z); o.g.rotation.y = o.dir; o.pa.forEach((m, i) => { m.rotation.x = an * Math.sin(t * 8 + o.i + (i % 3 ? Math.PI : 0)) * 0.5; }); o.c.position.y = 0.98 - o.come * 0.5; o.c.rotation.x = o.come * (0.7 + Math.sin(t * 7) * 0.08); }
    this.mari.forEach((m, i) => { m.visible = r.flor && this.onda === 99; if (!m.visible) return; const a = t * 0.35 + i * 1.7; m.position.set(5 + Math.sin(a) * (3 + i), 1.1 + Math.sin(t * 1.7 + i) * 0.4, Math.cos(a * 1.3) * 5); m.rotation.y = a; m.children.forEach((e, k) => { e.rotation.y = (k ? 1 : -1) * Math.abs(Math.sin(t * 11 + i)) * 1.1; }); });
  }
}
