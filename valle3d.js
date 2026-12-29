// El Valle de los Ovillos: lo que se ve y se toca. Las reglas están en valle.js (ValleNucleo).
// El valle es un prado aparte, lejos de la calle; se entra y se sale por una puerta.
const VALLE_O = { x: 70, z: 0 }; // dónde queda el valle en el mundo
const VALLE_M = { x0: VALLE_O.x + VALLE.LIM.x0, x1: VALLE_O.x + VALLE.LIM.x1, z0: VALLE.LIM.z0, z1: VALLE.LIM.z1 };
const VALLE_PUERTA = { x: 19.4, z: 3.3 }; // la puerta en la calle

class ValleVista {
  constructor(E, calle, api) {
    const T = THREE; this.api = api; this.n = new ValleNucleo(7, api.cartera); this.r = new RestauraNucleo(this.n); this.dentro = false; this.tGuarda = 0; this.tVenta = 0; this.ver = { mon: 0 }; this.pintado = '';
    const G = this.g = new T.Group(); G.position.set(VALLE_O.x, 0, VALLE_O.z); E.add(G);
    const tinte = [], arboles = [], mat = (c, o) => { const m = new T.MeshStandardMaterial({ color: c, roughness: 0.9, ...o }); tinte.push(m); return m; }, caja = (w, h, d, m, x, y, z) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), m); q.position.set(x, y + h / 2, z); G.add(q); return q; };
    const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
    this.lana = lienzo(128, 128, (q, w, h) => { q.fillStyle = '#fff'; q.fillRect(0, 0, w, h); q.strokeStyle = '#00000026'; q.lineWidth = 3; for (let i = -6; i < 14; i++) { q.beginPath(); q.moveTo(-10, i * 12); q.bezierCurveTo(40, i * 12 + 26, 90, i * 12 - 22, 138, i * 12 + 10); q.stroke(); } q.strokeStyle = '#ffffff'; q.lineWidth = 2; for (let i = -6; i < 14; i++) { q.beginPath(); q.moveTo(-10, i * 12 + 5); q.bezierCurveTo(40, i * 12 + 31, 90, i * 12 - 17, 138, i * 12 + 15); q.stroke(); } });
    // suelo: hierba, con el prado más claro y un camino de tierra
    const hierba = lienzo(512, 512, (q, w, h) => { q.fillStyle = '#8fc46a'; q.fillRect(0, 0, w, h); let r = 11; const az = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 900; i++) { q.fillStyle = az() < 0.5 ? '#84b961' : '#9bcf76'; q.beginPath(); q.ellipse(az() * w, az() * h, 3 + az() * 7, 2 + az() * 3, az() * 3, 0, 7); q.fill(); } }); hierba.wrapS = hierba.wrapT = T.RepeatWrapping; hierba.repeat.set(5, 4);
    const su = new T.Mesh(new T.PlaneGeometry(60, 44), new T.MeshStandardMaterial({ map: hierba, roughness: 1 })); su.rotation.x = -Math.PI / 2; G.add(su);
    const P = VALLE.PRADO, pr = new T.Mesh(new T.PlaneGeometry(P.x1 - P.x0 + 1.6, P.z1 - P.z0 + 1.2), mat('#b7e08a', { transparent: true, opacity: 0.55 })); pr.rotation.x = -Math.PI / 2; pr.position.set((P.x0 + P.x1) / 2, 0.02, (P.z0 + P.z1) / 2); G.add(pr);
    const cam = new T.Mesh(new T.PlaneGeometry(13.4, 8.4), mat('#e2c69a')); cam.rotation.x = -Math.PI / 2; cam.position.set(-6.5, 0.015, -3.2); G.add(cam);
    // colinas y árboles redondos alrededor, para cerrar el horizonte
    for (const [x, z, r, c] of [[-19, -19, 9, '#7fb866'], [-4, -21, 11, '#8cc470'], [10, -20, 10, '#7fb866'], [25, -13, 9, '#8cc470'], [26, 6, 10, '#7fb866'], [-26, 2, 10, '#8cc470'], [-22, 17, 8, '#7fb866'], [18, 20, 9, '#8cc470']]) { const c2 = new T.Mesh(new T.SphereGeometry(r, 18, 10), mat(c, { flatShading: true })); c2.scale.y = 0.42; c2.position.set(x, -0.6, z); G.add(c2); }
    for (const [x, z, k] of [[-12.6, -8.6, 1.2], [-1.5, -9.2, 1], [6, -9.4, 1.3], [13.6, -8.8, 1.1], [14.4, -1, 1.2], [14.6, 6, 1], [-14.2, 6.8, 1.1], [-14.4, -3.6, 0.9]]) { caja(0.36 * k, 1.5 * k, 0.36 * k, mat('#8a5a3c'), x, 0, z); const co = new T.Mesh(new T.IcosahedronGeometry(1.25 * k, 1), mat(['#5fa55a', '#6fb565', '#4f9a56'][Math.round(x + 20) % 3], { flatShading: true })); co.position.set(x, 2.1 * k, z); G.add(co); arboles.push({ m: co, x, z }); }
    // valla baja de madera en el borde
    const mv = mat('#f4ead8'); for (let x = -13.5; x <= 13.5; x += 1.5) for (const z of [-8.9, 8.9]) caja(0.14, 0.7, 0.14, mv, x, 0, z); for (const z of [-8.9, 8.9]) caja(27.2, 0.1, 0.08, mv, 0, 0.42, z);
    // edificios: almacén, telar, puesto de venta y tienda
    const A = VALLE.ALMACEN, madera = mat('#c98f5a'), teja = mat('#d5573f'), osc = mat('#7a4a2f');
    let marca = G.children.length; const trozos = () => { const l = G.children.slice(marca); marca = G.children.length; return l; };
    caja(3.4, 2.1, 2.6, madera, A.x, 0, A.z); const tj = new T.Mesh(new T.CylinderGeometry(0.02, 2.05, 1.2, 4, 1), teja); tj.rotation.y = Math.PI / 4; tj.scale.set(1.25, 1, 1); tj.position.set(A.x, 2.7, A.z); G.add(tj); caja(1.5, 1.5, 0.08, osc, A.x, 0, A.z + 1.31); const pzA = trozos();
    this.pila = []; for (let i = 0; i < 6; i++) { const b = new T.Mesh(new T.SphereGeometry(0.3, 12, 9), mat(['#ff9fb1', '#8fd3e8', '#ffd76a', '#b79cf2', '#9fe0a8'][i % 5])); b.position.set(A.x - 1.1 + (i % 3) * 0.55 + (i > 2 ? 0.27 : 0), i > 2 ? 0.72 : 0.28, A.z + 1.75); b.visible = false; G.add(b); this.pila.push(b); }
    const Te = VALLE.TELAR; trozos(); caja(2.6, 0.9, 1.8, mat('#6a5acd'), Te.x, 0, Te.z); caja(0.2, 2.2, 0.2, osc, Te.x - 1, 0, Te.z); caja(0.2, 2.2, 0.2, osc, Te.x + 1, 0, Te.z); caja(2.4, 0.18, 0.24, osc, Te.x, 2.1, Te.z);
    const rueda = this.rueda = new T.Group(); rueda.position.set(Te.x, 1.75, Te.z + 0.5); rueda.add(new T.Mesh(new T.TorusGeometry(0.72, 0.09, 8, 24), mat('#e8c26a', { metalness: 0.5, roughness: 0.4 }))); for (let i = 0; i < 4; i++) { const r = new T.Mesh(new T.BoxGeometry(1.4, 0.07, 0.07), mat('#e8c26a', { metalness: 0.5, roughness: 0.4 })); r.rotation.z = i * Math.PI / 4; rueda.add(r); } G.add(rueda); const pzT = trozos();
    const fm = this.fibraM = new T.Mesh(new T.OctahedronGeometry(0.34, 0), new T.MeshStandardMaterial({ color: '#7ff0d8', emissive: '#3fd0b8', emissiveIntensity: 0.9, roughness: 0.3 })); fm.position.set(Te.x + 1.9, 0.9, Te.z + 0.9); G.add(fm);
    const puesto = (p, toldo, c2) => { caja(2.4, 0.95, 1, madera, p.x, 0, p.z - 1.5); for (const a of [-1.1, 1.1]) caja(0.12, 2.3, 0.12, osc, p.x + a, 0, p.z - 1.5); const t = new T.Mesh(new T.BoxGeometry(2.8, 0.14, 1.6), mat(toldo)); t.position.set(p.x, 2.3, p.z - 1.3); t.rotation.x = 0.22; G.add(t); for (let i = 0; i < 4; i++) { const f = new T.Mesh(new T.SphereGeometry(0.2, 10, 8), mat(c2)); f.position.set(p.x - 0.75 + i * 0.5, 1.12, p.z - 1.5); G.add(f); } };
    puesto(VALLE.VENTA, '#e8a93a', '#7ff0d8'); puesto(VALLE.TIENDA, '#8f86f0', '#ffd76a');
    // sólidos para chocar (en coordenadas del mundo)
    const sol = (x, z, w, h, d) => calle.solido(VALLE_O.x + x, 0, VALLE_O.z + z, w, h, d); sol(A.x, A.z, 3.4, 2.1, 2.6); sol(Te.x, Te.z, 2.6, 0.9, 1.8); sol(VALLE.VENTA.x, VALLE.VENTA.z - 1.5, 2.4, 0.95, 1); sol(VALLE.TIENDA.x, VALLE.TIENDA.z - 1.5, 2.4, 0.95, 1);
    // rótulos y aros de las zonas
    const rotulo = (txt, x, y, z, k = 1) => { const s = new T.Sprite(new T.SpriteMaterial({ map: lienzo(512, 128, (q, w, h) => { q.font = '700 58px Unbounded,sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; const a = Math.min(w - 16, q.measureText(txt).width + 70); q.fillStyle = '#17133fee'; q.beginPath(); q.roundRect((w - a) / 2, 14, a, h - 28, 40); q.fill(); q.strokeStyle = '#e8c26a'; q.lineWidth = 5; q.stroke(); q.fillStyle = '#f6f0ff'; q.fillText(txt, w / 2, h / 2 + 4, w - 60); }), transparent: true, depthTest: false })); s.scale.set(2.3 * k, 0.575 * k, 1); s.position.set(x, y, z); s.renderOrder = 8; G.add(s); return s; };
    rotulo('Almacén', A.x, 3.75, A.z); rotulo('Telar', Te.x, 3.1, Te.z); rotulo('Venta', VALLE.VENTA.x, 3.05, VALLE.VENTA.z - 1.4); rotulo('Tienda', VALLE.TIENDA.x, 3.05, VALLE.TIENDA.z - 1.4); rotulo('A la calle', VALLE.ENTRADA.x + 0.6, 4.5, VALLE.ENTRADA.z);
    this.aros = []; const aro = (p, r, c) => { const a = new T.Mesh(new T.RingGeometry(r - 0.16, r, 40), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.7, depthWrite: false })); a.rotation.x = -Math.PI / 2; a.position.set(p.x, 0.04, p.z); G.add(a); this.aros.push(a); return a; };
    this.aroD = aro(VALLE.DESCARGA, VALLE.DESCARGA.r, '#7ff0d8'); this.aroV = aro(VALLE.VENTA, VALLE.VENTA.r, '#ffe596'); aro(VALLE.TIENDA, VALLE.TIENDA.r, '#b48cff');
    // puertas: un arco con un ovillo, aquí y en la calle
    const arco = (padre, x, z, giro) => { const a = new T.Group(); for (const s of [-0.95, 0.95]) { const p = new T.Mesh(new T.CylinderGeometry(0.16, 0.2, 2.5, 10), mat('#f4ead8')); p.position.set(s, 1.25, 0); a.add(p); } const c = new T.Mesh(new T.TorusGeometry(0.95, 0.16, 10, 20, Math.PI), mat('#f4ead8')); c.position.y = 2.5; a.add(c); const o = new T.Mesh(new T.SphereGeometry(0.42, 16, 12), new T.MeshStandardMaterial({ color: '#ff9fb1', map: this.lana, roughness: 0.9 })); o.position.y = 3.75; a.add(o); a.position.set(x, 0, z); a.rotation.y = giro; padre.add(a); return o; };
    this.emb = [arco(G, VALLE.ENTRADA.x, VALLE.ENTRADA.z, Math.PI / 2), arco(E, VALLE_PUERTA.x, VALLE_PUERTA.z, Math.PI / 2)];
    const rc = rotulo('Valle de los Ovillos', 0, 0, 0, 1.25); G.remove(rc); rc.position.set(VALLE_PUERTA.x - 1.3, 4.7, VALLE_PUERTA.z); E.add(rc);
    // ovillos del prado, ovillos sueltos y madejas gigantes
    const COL = this.COL = ['#ff9fb1', '#8fd3e8', '#ffd76a', '#b79cf2', '#9fe0a8'].map(c => new T.Color(c)), mo = new T.MeshStandardMaterial({ map: this.lana, roughness: 0.92 }), geo = new T.SphereGeometry(0.27, 12, 9);
    this.ov = new T.InstancedMesh(geo, mo, VALLE.OVILLOS); this.su = new T.InstancedMesh(geo, mo, VALLE.MAX_SUELTOS); this.M = new T.Matrix4(); this.esc = new Float32Array(VALLE.OVILLOS);
    for (const im of [this.ov, this.su]) { im.frustumCulled = false; for (let i = 0; i < im.count; i++) { im.setColorAt(i, COL[i % 5]); im.setMatrixAt(i, this.M.makeScale(0, 0, 0)); } G.add(im); } this.su.count = 0;
    this.mad = VALLE.MADEJAS.map(([x, z], i) => { const m = new T.Mesh(new T.SphereGeometry(0.95, 20, 14), new T.MeshStandardMaterial({ color: COL[(i + 1) % 5], map: this.lana, roughness: 0.92 })); m.position.set(x, 0.9, z); m.userData = { k: 1, golpe: 0 }; G.add(m); return m; });
    this.vuelo = []; for (let i = 0; i < 14; i++) { const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: this.lana, roughness: 0.92 })); m.visible = false; E.add(m); this.vuelo.push({ m, t: 0 }); }
    // la carretilla que recoge sola
    const ca = this.carro = new T.Group(); ca.add(new T.Mesh(new T.BoxGeometry(0.9, 0.42, 0.62), mat('#e8a93a'))); ca.children[0].position.y = 0.5; for (const s of [-0.34, 0.34]) { const r = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.1, 14), mat('#3a2a55')); r.rotation.x = Math.PI / 2; r.position.set(0.2, 0.2, s); ca.add(r); } const cb = new T.Mesh(new T.SphereGeometry(0.24, 10, 8), mat('#ff9fb1')); cb.position.set(0, 0.86, 0); ca.add(cb); ca.visible = false; ca.userData = { x: A.x, z: A.z + 2, ida: true, dx: 5, dz: 0 }; G.add(ca);
    rotulo('Refugio', REST.OBRAS.refu.x, 3.1, -10); this.rv = new RestauraVista(this, { alm: pzA, telar: pzT }, arboles, tinte);
    this.dom(); this.carga(null);
  }
  // ---------- interfaz ----------
  dom() {
    const h = this.hud = document.createElement('div'); h.id = 'vhud'; h.className = 'oculto';
    h.innerHTML = '<div id="vest"><b></b><small>pelusas por limpiar</small><span></span></div><div class="vc" id="vmoch"><i class="vi ov"></i><span><small>Mochila</small><b></b></span><u><s></s></u></div><div class="vc" id="valm"><i class="vi al"></i><span><small>Almacén</small><b></b></span></div><div class="vc" id="vfib"><i class="vi fi"></i><span><small>Fibra mágica</small><b></b></span></div><div class="vc" id="vmon"><i class="vi mo"></i><span><small>Monedas</small><b></b></span></div><button id="vmis"><span></span><b></b><u><s></s></u></button><p id="vpista"></p>';
    const t = this.tienda = document.createElement('div'); t.id = 'vti'; t.className = 'oculto'; t.setAttribute('role', 'dialog'); t.setAttribute('aria-label', 'Tienda del valle');
    t.innerHTML = '<div><h2>Tienda del valle</h2><p id="vtm"></p><div id="vtl"></div><button id="vtx">Cerrar</button></div>'; document.body.append(h, t);
    const L = t.querySelector('#vtl'); this.bot = {};
    for (const k in VALLE.MEJORAS) { const b = document.createElement('button'); b.className = 'vm'; b.innerHTML = '<span class="vn"><b></b><small></small></span><span class="vd"></span><span class="ve"></span><span class="vp"><i class="vi mo"></i><b></b></span>'; b.onclick = () => this.compra(k); L.append(b); this.bot[k] = b; }
    t.querySelector('#vtx').onclick = () => this.cierraTienda(); t.addEventListener('pointerdown', e => { if (e.target === t) this.cierraTienda(); });
    const f = this.vfu = document.createElement('div'); f.id = 'vfu'; f.className = 'oculto'; f.setAttribute('role', 'dialog'); f.setAttribute('aria-label', 'Mientras no estabas');
    f.innerHTML = '<div><h2>Mientras no estabas</h2><p id="vft"></p><div id="vfl"></div><button id="vfx" class="boton">¡Qué bien!</button></div>'; document.body.append(f); f.querySelector('#vfx').onclick = () => f.classList.add('oculto');
    this.q = id => h.querySelector('#' + id); this.q('vmis').onclick = () => { if (this.r.estado < 4 || !this.n.cobra()) this.api.Son.toc(0.25); };
  }
  efecto(k, n) { const d = v => v.toFixed(1).replace('.', ','); return { moch: n => ValleF.cifra(ValleF.capacidad(n)) + ' ovillos' + (ValleF.valor(n) > 1 ? ', ×' + ValleF.cifra(ValleF.valor(n)) + ' cada uno' : ''), asp: n => d(ValleF.radio(n)) + ' m', patas: n => '+' + Math.round((ValleF.velocidad(n) - 1) * 100) + ' %', telar: n => d(ValleF.telar(n)) + ' fibras/s', precio: n => ValleF.precio(n) + ' monedas', ayu: n => n ? (ValleF.ayudante(n) < 100 ? d(ValleF.ayudante(n)) : ValleF.cifra(ValleF.ayudante(n))) + ' ovillos/s' : 'sin comprar' }[k](n); }
  pintaTienda() {
    const n = this.n; this.tienda.querySelector('#vtm').textContent = `Tienes ${ValleF.cifra(n.s.mon)} monedas`;
    for (const k in VALLE.MEJORAS) { const b = this.bot[k], M = VALLE.MEJORAS[k], niv = n.s.niv[k], top = n.tope(k); b.querySelector('.vn b').textContent = M[0]; b.querySelector('.vn small').textContent = top ? 'Al máximo' : 'Nivel ' + niv; b.querySelector('.vd').textContent = M[1]; b.querySelector('.ve').textContent = top ? this.efecto(k, niv) : `${this.efecto(k, niv)} → ${this.efecto(k, niv + 1)}`; b.querySelector('.vp b').textContent = top ? '—' : ValleF.cifra(n.coste(k)); b.classList.toggle('no', !n.puede(k)); b.classList.toggle('top', top); b.setAttribute('aria-disabled', !n.puede(k)); }
  }
  abreTienda() { this.pintaTienda(); this.tienda.classList.remove('oculto'); this.abierta = true; }
  cierraTienda() { if (!this.abierta) return false; this.tienda.classList.add('oculto'); this.abierta = false; return true; }
  compra(k) { const n = this.n; if (!n.compra(k)) { this.api.Son.toc(0.3); const b = this.bot[k]; b.classList.remove('tiembla'); void b.offsetWidth; b.classList.add('tiembla'); return; } this.api.Son.gana(); const b = this.bot[k]; b.classList.remove('bien'); void b.offsetWidth; b.classList.add('bien'); this.pintaTienda(); this.api.guarda(); }
  pintaHud(dt) {
    const s = this.n.s, cap = this.n.cap; this.ver.mon += (s.mon - this.ver.mon) * Math.min(1, dt * 7); if (Math.abs(s.mon - this.ver.mon) < 0.5) this.ver.mon = s.mon;
    const barata = Object.keys(VALLE.MEJORAS).some(k => this.n.puede(k));
    const T = this.r.tarea(), est = this.r.estado;
    const pista = T && this.n.llena && !this.r.flor ? `Mochila llena: al ${this.r.obra === 'telar' ? 'telar' : 'almacén'}, sigue la flecha` : T ? (T.k ? (this.n.s[T.k === 'refu' ? 'fib' : 'moch'] >= 1 ? `Entra en el aro d${REST.OBRAS[T.k].nombre} para dejar ${REST.OBRAS[T.k].pide}` : T.k === 'refu' ? 'Hila fibra: ovillos al almacén' : 'Limpia más pelusas para hacer ovillos') : s.tot.ov < 1 ? 'Pasa por las pelusas: se hacen ovillos' : this.r.enr.some((e, i) => e.vida > 0) ? 'Los nudos de lana se rompen a zarpazos' : 'Busca los rincones grises') : this.n.llena ? 'Mochila llena: llévala al almacén' : s.fib >= 1 && s.moch === 0 ? 'Vende la fibra en el puesto de Venta' : barata ? 'Tienes monedas para una mejora en la Tienda' : s.tot.ov < 30 ? 'Recoge ovillos por el prado' : s.tot.ov < 80 ? 'Dale zarpazos a una madeja gigante' : '';
    const val = ValleF.valor(s.niv.moch), mi = this.vmision(T, est), pel = ValleF.cifra(this.rv.pel), c = [est, pel, this.r.ob.alm, this.r.ob.telar, this.r.ob.refu, s.moch, this.r.lana, cap, Math.floor(s.alm), Math.floor(s.fib), Math.round(this.ver.mon), pista, s.mis, Math.floor(mi.va), mi.hecha].join('|'); if (c === this.pintado) return; this.pintado = c;
    this.q('vmoch').querySelector('b').textContent = `${ValleF.cifra(s.moch)}/${ValleF.cifra(cap)}`; this.q('vmoch').querySelector('small').textContent = val > 1 ? `Mochila · ×${ValleF.cifra(val)} por ovillo` : 'Mochila'; this.q('vmoch').querySelector('s').style.width = Math.min(100, (s.moch + this.r.lana / REST.OVILLO) / cap * 100) + '%'; this.q('vmoch').classList.toggle('llena', this.n.llena);
    this.q('valm').querySelector('b').textContent = ValleF.cifra(s.alm); this.q('vfib').querySelector('b').textContent = ValleF.cifra(s.fib); this.q('vmon').querySelector('b').textContent = ValleF.cifra(Math.round(this.ver.mon)); this.q('vpista').textContent = pista; const vm = this.q('vmis'); vm.classList.toggle('hecha', mi.hecha); vm.querySelector('span').textContent = mi.hecha ? '¡Misión cumplida! Toca para cobrar' : mi.texto; vm.querySelector('b').textContent = mi.hecha ? '+' + ValleF.cifra(mi.premio) : mi.pct || `${ValleF.cifra(mi.va)}/${ValleF.cifra(mi.meta)}`; const ve = this.q('vest'); ve.classList.toggle('oculto', est >= 4); if (est < 4) { ve.querySelector('b').textContent = Math.round(this.rv.pel).toLocaleString('es-ES'); ve.querySelector('span').textContent = REST.ESTADOS[est]; } vm.querySelector('s').style.width = Math.min(100, mi.va / mi.meta * 100) + '%';
    for (let i = 0; i < this.pila.length; i++) this.pila[i].visible = s.alm > [0, 4, 12, 30, 80, 200][i];
    if (this.abierta) this.pintaTienda();
  }
  // Mientras el valle no está restaurado, la ficha de misión enseña lo que toca restaurar. Una misión acabada se puede cobrar cuando florece.
  vmision(T, est) { const mi = this.n.mision(); if (!T || est >= 4 && mi.hecha) return mi; return { texto: T.texto, va: T.va, meta: T.meta, hecha: false, premio: 0, pct: T.k ? '' : T.llena ? '¡Llena!' : Math.floor(T.va * 100) + ' %' }; }
  sube(id, txt) { const e = document.createElement('em'); e.className = 'vsube'; e.textContent = txt; this.q(id).append(e); setTimeout(() => e.remove(), 950); const c = this.q(id); c.classList.remove('late'); void c.offsetWidth; c.classList.add('late'); }
  // ---------- juego ----------
  loc(g) { return { x: g.x - VALLE_O.x, z: g.z - VALLE_O.z }; }
  contexto(g, enRed) {
    if (!g.enValle) return Math.abs(g.y) < 0.6 && Math.hypot(g.x - VALLE_PUERTA.x, g.z - VALLE_PUERTA.z) < 1.7 ? (enRed ? 'valle_solo' : 'valle_ir') : '';
    const p = this.loc(g); if (Math.hypot(p.x - VALLE.ENTRADA.x, p.z - VALLE.ENTRADA.z) < 1.6) return 'valle_volver'; if (Math.hypot(p.x - VALLE.TIENDA.x, p.z - VALLE.TIENDA.z) < VALLE.TIENDA.r) return 'valle_tienda'; return this.rv.arrulla(g) ? 'valle_mimo' : '';
  }
  texto(k) { return { valle_ir: 'Ir al Valle de los Ovillos', valle_solo: 'Al valle se va a solas, por ahora', valle_volver: 'Volver a la calle', valle_tienda: 'Abrir la tienda', valle_mimo: 'Mimar a la oveja' }[k] || ''; }
  corto(k) { return { valle_ir: 'Al valle', valle_solo: 'A solas', valle_volver: 'A la calle', valle_tienda: 'Tienda', valle_mimo: 'Mimar' }[k] || ''; }
  accion(k, g) {
    if (k === 'valle_ir') { this.entra(g, true); this.api.Son.logro(); } else if (k === 'valle_volver') { this.entra(g, false); this.api.Son.toc(0.5); }
    else if (k === 'valle_mimo') this.rv.mima(g);
    else if (k === 'valle_tienda') { if (this.abierta) this.cierraTienda(); else this.abreTienda(); } else if (k === 'valle_solo') { this.api.Son.toc(0.3); this.api.aviso('El valle se visita a solas, por ahora', 2.4); }
  }
  entra(g, si) {
    g.enValle = si; g.vx = g.vz = 0; if (si) { g.x = VALLE_O.x + VALLE.ENTRADA.x + 1.9; g.z = VALLE_O.z + VALLE.ENTRADA.z; g.dir = Math.PI / 2; } else { g.x = VALLE_PUERTA.x - 1.9; g.z = VALLE_PUERTA.z; g.dir = -Math.PI / 2; }
    g.y = 0; this.cierraTienda(); this.muestra(si); this.api.salta(); if (si && this.r.estado === 1) this.api.aviso('El valle lleva años abandonado', 3); this.api.guarda();
  }
  muestra(si) { this.dentro = si; if (!si) for (const v of this.vuelo) { v.t = 0; v.m.visible = false; } this.hud.classList.toggle('oculto', !si); document.body.classList.toggle('envalle', si); this.pintado = ''; }
  sal() { this.cierraTienda(); this.vfu.classList.add('oculto'); this.muestra(false); }
  golpe(g) { if (g.enValle) { const p = this.loc(g); const a = [p.x, p.z, Math.sin(g.dir), Math.cos(g.dir)]; this.n.golpe(...a) || this.r.golpe(...a); } }
  velocidad(g) { return g.enValle ? ValleF.velocidad(this.n.s.niv.patas) : 1; }
  paso(dt, g, activo) {
    if (!activo) return; const n = this.n, j = g && g.enValle ? this.loc(g) : null; this.r.paso(dt, j); n.paso(dt, j); const S = this.api.Son;
    if (j && n.s.fib >= 1 && Math.hypot(j.x - VALLE.VENTA.x, j.z - VALLE.VENTA.z) < VALLE.VENTA.r && (this.tVenta -= dt) <= 0) { this.tVenta = 0.5; n.vende(); }
    if (this.abierta && (!j || Math.hypot(j.x - VALLE.TIENDA.x, j.z - VALLE.TIENDA.z) > VALLE.TIENDA.r + 0.8)) this.cierraTienda();
    let guarda = this.rv.eventos(); this.tSon = (this.tSon || 0) - dt;
    for (const e of n.eventos()) {
      if (e[0] === 'coge') { const son = this.tSon <= 0; if (son) this.tSon = 0.05; const v = this.vuelo.find(v => v.t <= 0); if (v) { v.t = 0.24; v.x = VALLE_O.x + e[1]; v.z = VALLE_O.z + e[2]; v.m.material.color.copy(this.COL[e[3]]); v.m.visible = true; } if (son) S.tono(520 + Math.min(600, n.s.moch / n.cap * 500), 760 + n.s.moch / n.cap * 500, 0.1, 0.004, 0.07, 'triangle'); }
      else if (e[0] === 'llena') { S.toc(0.6); this.rv.llena(); this.api.aviso('¡Mochila llena!', 1.6); }
      else if (e[0] === 'descarga') { this.rv.lanza(VALLE.ALMACEN.x, VALLE.ALMACEN.z + 1); if (this.tSon <= 0) { this.tSon = 0.09; S.tono(330, 250, 0.1, 0.004, 0.06, 'triangle'); } if (n.s.moch === 0) guarda = true; }
      else if (e[0] === 'venta') { S.logro(); this.sube('vmon', '+' + ValleF.cifra(e[1])); this.api.chispa(VALLE_O.x + VALLE.VENTA.x, 1.4, VALLE_O.z + VALLE.VENTA.z - 1, 10, '#ffe596'); guarda = true; }
      else if (e[0] === 'mision') { S.gana(); this.sube('vmon', '+' + ValleF.cifra(e[1])); guarda = true; }
      else if (e[0] === 'golpe') { const m = this.mad.find(m => m.position.x === e[1] && m.position.z === e[2]); if (m) m.userData.golpe = 1; S.pum(0.45); this.api.chispa(VALLE_O.x + e[1], 1.2, VALLE_O.z + e[2], 6, '#ffffff'); }
      else if (e[0] === 'revienta') { S.pum(0.9); this.api.palabra('¡Pof!', VALLE_O.x + e[1], 2.4, VALLE_O.z + e[2], '#ffe08a'); this.api.chispa(VALLE_O.x + e[1], 1.2, VALLE_O.z + e[2], 14, '#ffd76a'); }
    }
    if ((this.tGuarda += dt) > 12) { this.tGuarda = 0; guarda = true; } if (guarda) this.api.guarda();
  }
  anima(dt, t, g) {
    const n = this.n, M = this.M; for (const o of this.emb) o.rotation.y = t * 0.8;
    if (!this.dentro) return; this.rv.anima(dt, t, g); this.pintaHud(dt);
    for (let i = 0; i < n.campo.length; i++) { const o = n.campo[i], q = o.t <= 0 && this.r.flor && this.rv.mv[this.r.celda(o.x, o.z)] > 0.6 ? 1 : 0, e = this.esc[i]; const gordo = 1 + Math.min(0.45, Math.log10(ValleF.valor(n.s.niv.moch)) * 0.12); if (Math.abs(q - e) < 1e-3 && this.puesto && gordo === this.gordo) continue; const v = this.esc[i] = Math.abs(q - e) < 0.02 ? q : e + (q - e) * Math.min(1, dt * 9); M.makeScale(v * gordo, v * gordo, v * gordo).setPosition(o.x, 0.27 * v * gordo, o.z); this.ov.setMatrixAt(i, M); this.ov.instanceMatrix.needsUpdate = true; } this.puesto = true; this.gordo = 1 + Math.min(0.45, Math.log10(ValleF.valor(n.s.niv.moch)) * 0.12);
    const L = Math.min(n.sueltos.length, VALLE.MAX_SUELTOS); for (let i = 0; i < L; i++) { const o = n.sueltos[i]; M.makeScale(1, 1, 1).setPosition(o.x, 0.27 + Math.abs(Math.sin(t * 5 + i)) * 0.1, o.z); this.su.setMatrixAt(i, M); this.su.setColorAt(i, this.COL[o.c]); } this.su.count = L; this.su.instanceMatrix.needsUpdate = true; if (this.su.instanceColor) this.su.instanceColor.needsUpdate = true;
    for (let i = 0; i < this.mad.length; i++) { const m = this.mad[i], d = n.madejas[i], u = m.userData, q = d.vida > 0 ? 0.62 + 0.38 * d.vida / VALLE.GOLPES : 0; u.k += (q - u.k) * Math.min(1, dt * 7); u.golpe = Math.max(0, u.golpe - dt * 4); m.visible = u.k > 0.03; m.scale.set(u.k * (1 + u.golpe * 0.25), u.k * (1 - u.golpe * 0.3), u.k * (1 + u.golpe * 0.25)); m.position.y = 0.9 * m.scale.y; m.rotation.y = t * 0.15 + i; }
    for (const v of this.vuelo) if (v.t > 0) { v.t -= dt; const a = 1 - Math.max(0, v.t) / 0.24; v.m.position.set(v.x + (g.x - v.x) * a, 0.3 + Math.sin(a * Math.PI) * 1.1 + (g.y + 0.6) * a, v.z + (g.z - v.z) * a); v.m.scale.setScalar(1 - a * 0.6); if (v.t <= 0) v.m.visible = false; }
    if (this.r.hecha('telar')) this.rueda.rotation.z -= dt * (n.hila ? 5 : 0.2); this.fibraM.rotation.y = t * 1.4; this.fibraM.position.y = 0.9 + Math.sin(t * 2) * 0.1; this.fibraM.visible = n.s.fib >= 1;
    const p = 0.55 + Math.sin(t * 4) * 0.25; this.aroD.material.opacity = n.s.moch > 0 && this.r.obra !== 'telar' ? p : 0.25; this.aroV.material.opacity = n.s.fib >= 1 ? p : 0.25;
    const c = this.carro, u = c.userData; c.visible = n.s.niv.ayu > 0; if (c.visible) { const tx = u.ida ? u.dx : VALLE.DESCARGA.x + 1.4, tz = u.ida ? u.dz : VALLE.DESCARGA.z, dx = tx - u.x, dz = tz - u.z, d = Math.hypot(dx, dz), vel = 3.2 + Math.min(4, n.s.niv.ayu * 0.25); if (d < 0.2) { u.ida = !u.ida; if (u.ida) { const P = VALLE.PRADO; u.dx = P.x0 + Math.random() * (P.x1 - P.x0); u.dz = P.z0 + Math.random() * (P.z1 - P.z0); } } else { u.x += dx / d * vel * dt; u.z += dz / d * vel * dt; c.rotation.y = Math.atan2(-dz, dx); } c.position.set(u.x, Math.abs(Math.sin(t * 9)) * 0.04, u.z); c.children[3].visible = !u.ida; }
  }
  // Al volver al juego: suma lo que el valle hizo solo y lo cuenta en un resumen.
  vuelve(seg) {
    const r = this.n.fuera(seg); if (!r) return null; const m = Math.round(r.seg / 60), cuanto = m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + m % 60 + ' min' : ''}` : `${m} min`;
    this.vfu.querySelector('#vft').textContent = `El Valle de los Ovillos ha seguido trabajando ${cuanto}${r.tope ? ' (el máximo sin ti son 2 h)' : ''}.`;
    this.vfu.querySelector('#vfl').innerHTML = (r.ov ? `<div class="vc"><i class="vi ov"></i><span><small>La carretilla trajo</small><b>+${ValleF.cifra(r.ov)}</b></span></div>` : '') + (r.fib ? `<div class="vc"><i class="vi fi"></i><span><small>El telar hiló</small><b>+${ValleF.cifra(r.fib)}</b></span></div>` : '');
    this.vfu.classList.remove('oculto'); this.pintado = ''; this.esc.fill(0); this.puesto = false; this.api.Son.logro(); this.api.guarda(); return r;
  }
  zoom() { return this.dentro ? this.rv.zoom() : 1; }
  cielo(E, sol, hemi) { if (this.dentro) this.rv.cielo(E, sol, hemi); }
  guarda() { return { ...this.n.guarda(), res: this.r.guarda() }; }
  carga(d) { this.n.carga(d); const x = d && typeof d === 'object' && !d.res, s = this.n.s; this.r.carga(d && d.res, !!x && (s.tot.ov > 0 || s.alm > 0 || s.fib > 0 || Object.values(s.niv).some(v => v > 0))); this.rv.pon(); this.ver.mon = this.n.s.mon; this.esc.fill(0); this.puesto = false; this.pintado = ''; this.sal(); }
}
