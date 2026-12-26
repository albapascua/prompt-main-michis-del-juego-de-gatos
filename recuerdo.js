// Los que el Árbol guarda: Trapito, dormida en la rama más baja, y Carbón, que pasea por los tejados de noche.
// Son un homenaje: no se controlan ni cambian la partida.
'use strict';

class Recuerdos {
  constructor(E) {
    this.E = E; const T = THREE, liso = (c, r = 0.7) => new T.MeshStandardMaterial({ color: c, roughness: r });
    const bola = (m, r, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new T.Mesh(new T.SphereGeometry(r, 20, 14), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); return o; };
    const oreja = (m, x, y, z, g) => { const o = new T.Mesh(new T.ConeGeometry(0.075, 0.15, 10), m); o.position.set(x, y, z); o.rotation.z = g; return o; };

    // ---- Trapito: tricolor, hecha un ovillo en su trapito blanco ----
    const tela = (ancho, pinta) => { const c = document.createElement('canvas'); c.width = ancho; c.height = ancho / 2; pinta(c.getContext('2d'), c.width, c.height); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
    const pelo = tela(256, (q, w, h) => { q.fillStyle = '#1f1a1c'; q.fillRect(0, 0, w, h); const man = (x, y, rx, ry, c) => { q.fillStyle = c; q.beginPath(); q.ellipse(x, y, rx, ry, 0, 0, 7); q.fill(); }; man(60, 40, 44, 26, '#e59a4f'); man(200, 78, 50, 24, '#e59a4f'); man(128, 108, 70, 26, '#fbf6ee'); man(20, 100, 34, 22, '#fbf6ee'); man(236, 30, 26, 18, '#fbf6ee'); });
    const cara = tela(128, (q, w, h) => { q.fillStyle = '#1f1a1c'; q.fillRect(0, 0, w / 2, h); q.fillStyle = '#e59a4f'; q.fillRect(w / 2, 0, w / 2, h); q.fillStyle = '#fbf6ee'; q.fillRect(w / 2 - 5, 0, 10, h); q.beginPath(); q.ellipse(w / 2, h, 34, 30, 0, 0, 7); q.fill(); });
    const tr = this.trapito = new T.Group(), nido = this.nido = new T.Group(); tr.add(nido);
    const trapo = liso('#f7f4ee', 0.95); nido.add(bola(trapo, 0.36, 0, 0.02, 0, 1.25, 0.28, 1.1));
    const manta = new T.Mesh(new T.SphereGeometry(0.33, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), trapo); manta.position.set(-0.1, 0.1, -0.04); manta.scale.set(1.05, 0.62, 1.05); manta.rotation.z = 0.35; nido.add(manta);
    const cuerpo = this.cuerpoT = bola(new T.MeshStandardMaterial({ map: pelo, roughness: 0.85 }), 0.26, 0, 0.19, 0, 1.15, 0.72, 0.95); nido.add(cuerpo);
    const cab = new T.Group(); cab.position.set(0.24, 0.2, 0.14); cab.rotation.set(0.2, -0.5, 0.25); const mc = new T.MeshStandardMaterial({ map: cara, roughness: 0.85 }), cb = bola(mc, 0.135, 0, 0, 0); cb.rotation.y = -Math.PI / 2; cab.add(cb);
    cab.add(oreja(liso('#1f1a1c'), -0.085, 0.13, 0, 0.3), oreja(liso('#e59a4f'), 0.085, 0.13, 0, -0.3), bola(liso('#f2a0a8'), 0.02, 0, -0.03, 0.13)); nido.add(cab);
    const cola = new T.Mesh(new T.TorusGeometry(0.21, 0.04, 8, 18, Math.PI * 1.1), liso('#1f1a1c')); cola.rotation.x = Math.PI / 2; cola.position.set(0.02, 0.1, 0.05); cola.rotation.z = -0.3; nido.add(cola);
    // flores que salen alrededor cuando despierta un cristal
    this.flores = []; const mf = [liso('#ffb3c7', 0.6), liso('#fff2a8', 0.6), liso('#ffffff', 0.6)];
    for (let i = 0; i < 9; i++) { const a = i * 2.4, f = bola(mf[i % 3], 0.055, Math.cos(a) * (0.5 + (i % 3) * 0.14), 0.04 + (i % 2) * 0.1, Math.sin(a) * (0.42 + (i % 2) * 0.12)); f.scale.setScalar(0); this.flores.push(f); tr.add(f); }
    this.halo = new T.PointLight('#ffd9a0', 0, 5, 2); this.halo.position.set(0, 0.6, 0.3); tr.add(this.halo);
    tr.position.set(ARBOL.x - 2.35, 6.62, ARBOL.z + 1.6); tr.rotation.y = 0.5; tr.scale.setScalar(1.25); tr.visible = false; E.add(tr);
    PLANO.rama = { c: [ARBOL.x - 1.3, 7.7, ARBOL.z + 5.9], l: [ARBOL.x - 2.35, 6.85, ARBOL.z + 1.6] };

    // ---- Carbón: negro, sentado, con dos lunas ámbar por ojos ----
    const negro = this.negro = new T.MeshStandardMaterial({ color: '#17131c', roughness: 0.45, transparent: true, opacity: 0 }), ambar = this.ambar = new T.MeshBasicMaterial({ color: '#ffc23d', transparent: true, opacity: 0 });
    const ca = this.carbon = new T.Group(), torso = new T.Mesh(new T.LatheGeometry([[0, 0], [0.29, 0.02], [0.34, 0.2], [0.3, 0.46], [0.2, 0.72], [0.15, 0.9], [0, 0.93]].map(v => new T.Vector2(v[0], v[1])), 22), negro); torso.scale.set(0.95, 1, 1.1); torso.position.z = -0.04; ca.add(torso); for (const x of [-0.09, 0.09]) { const pt = new T.Mesh(new T.CylinderGeometry(0.055, 0.065, 0.5, 10), negro); pt.position.set(x, 0.25, 0.25); ca.add(pt, bola(negro, 0.075, x, 0.04, 0.29, 1, 0.6, 1.3)); }
    const cc = this.cabC = new T.Group(); cc.position.set(0, 1.04, 0.06); cc.add(bola(negro, 0.2, 0, 0, 0, 1.08, 0.95, 1)); const oc = (x, g) => { const o = new T.Mesh(new T.ConeGeometry(0.1, 0.25, 10), negro); o.position.set(x, 0.21, -0.02); o.rotation.z = g; return o; };
    cc.add(oc(-0.12, 0.25), oc(0.12, -0.25), bola(ambar, 0.05, -0.08, 0.02, 0.165, 1, 1, 0.6), bola(ambar, 0.05, 0.08, 0.02, 0.165, 1, 1, 0.6)); ca.add(cc);
    const colaC = this.colaC = new T.Mesh(new T.TorusGeometry(0.3, 0.04, 8, 18, Math.PI * 0.9), negro); colaC.rotation.x = Math.PI / 2; colaC.position.set(0.12, 0.08, -0.12); ca.add(colaC);
    ca.scale.setScalar(1.25); ca.visible = false; E.add(ca); this.sitios = null; this.cual = 0; this.tC = 0; this.aC = 0;
    PLANO.tejado = { c: [4.2, 8.3, 3.2], l: [4.8, 7.5, -3.9] };
  }
  // busca sitios en lo alto de los tejados mirando hacia abajo desde el cielo
  busca() {
    const R = new THREE.Raycaster(), abajo = new THREE.Vector3(0, -1, 0), s = []; const mallas = []; this.E.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.visible) mallas.push(o); });
    for (const [x, z] of [[-1, -5], [8.5, -5.2], [-10.5, -5], [3, -6]]) { R.set(new THREE.Vector3(x, 40, z), abajo); let hs = []; try { hs = R.intersectObjects(mallas, false); } catch (_) { } const h = hs.find(o => o.point.y > 3 && o.point.y < 13 && !this.carbon.getObjectById(o.object.id) && !this.trapito.getObjectById(o.object.id) && o.face && o.face.normal.y > 0.2); if (h) s.push([x, h.point.y, z]); }
    this.sitios = s.length ? s : [[4.8, 7.1, -3.9]]; this.pon(0);
  }
  pon(i) { this.cual = i % this.sitios.length; const [x, y, z] = this.sitios[this.cual]; this.carbon.position.set(x, y - 0.03, z); this.carbon.rotation.y = -0.16; PLANO.tejado = { c: [x - 1.2, y + 1.6, z + 7.5], l: [x, y + 0.75, z] }; }
  anima(dt, t, noche, S, quieto) {
    // Trapito aparece con la primera hoja verde y respira dormida
    const tr = this.trapito; tr.visible = S.hor > 0;
    if (tr.visible) { const r = 1 + Math.sin(t * 1.5) * 0.035; this.cuerpoT.scale.set(1.15, 0.72 * r, 0.95); this.halo.intensity = 0.5 + noche * 1.6 + Math.sin(t * 1.5) * 0.12; const k = Math.min(1, 0.45 + S.luz * 0.2 + S.flo * 0.2 + (S.fie ? 0.4 : 0)); for (let i = 0; i < this.flores.length; i++) { const f = this.flores[i], q = i < this.flores.length * k ? 1 : 0; f.scale.setScalar(f.scale.x + (q - f.scale.x) * Math.min(1, dt * 1.5)); } }
    // Carbón solo se deja ver de noche; de vez en cuando cambia de tejado
    if (!this.sitios) { if (noche < 0.05) return; this.busca(); }
    this.tC += dt; let quiere = noche > 0.15 ? 1 : 0; if (!quieto && this.tC > 38) { quiere = 0; if (this.aC < 0.02) { this.pon(this.cual + 1); this.tC = 0; } }
    this.aC += (quiere - this.aC) * Math.min(1, dt * 0.9); if (quiere && this.aC > 0.97) this.aC = 1; this.negro.opacity = this.aC; this.negro.transparent = this.aC < 0.98; this.ambar.opacity = this.aC * (Math.sin(t * 0.7) > 0.985 ? 0.1 : 1); this.carbon.visible = this.aC > 0.01;
    this.cabC.rotation.y = Math.sin(t * 0.23) * 0.3; this.cabC.rotation.x = Math.sin(t * 0.17) * 0.08; this.colaC.rotation.z = Math.sin(t * 0.9) * 0.18;
  }
}
