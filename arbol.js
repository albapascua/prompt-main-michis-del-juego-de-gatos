// El Árbol de la Vida Felina: marchito al llegar, revive poco a poco con cada cristal.
// Crece detrás del muro, entre la casa amarilla y la lila. Una raíz salta el muro y llega a la calle.
'use strict';
const ARBOL = { x: 12.3, z: -8.7, raiz: { x: 10.5, z: -5.3 }, muro: { x: 13.2, z: -5.7 }, CRISTALES: 7 };
class Arbol {
  constructor(E) {
    const G = this.g = new THREE.Group(); G.position.set(ARBOL.x, 0, ARBOL.z); E.add(G);
    this.vida = -1; this.seca = col('#8f857d'); this.sana = col('#8a5a34');
    const cz = this.corteza = new THREE.MeshStandardMaterial({ color: this.seca.clone(), roughness: 1 }), Y = new V3(0, 1, 0);
    // un tramo de rama o de raíz entre dos puntos
    const rama = (a, b, r0, r1) => {
      const A = new V3(...a), d = new V3(...b).sub(A), L = d.length(), m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, L, 9), cz);
      m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(Y, d.normalize()); m.castShadow = m.receiveShadow = true; G.add(m);
      const j = new THREE.Mesh(new THREE.SphereGeometry(r1, 9, 7), cz); j.position.set(...b); j.castShadow = true; G.add(j);
    };
    G.add(torno([[0, 0], [1.7, 0], [1.15, 0.9], [0.85, 2.6], [0.78, 4.4], [0.6, 5.6], [0, 5.8]], cz, 18));
    // ramas: arranque, codo y puntas. Las primeras son las que reviven antes
    const RAMAS = [
      [[-0.3, 4.4, 0.4], [-2.6, 6.6, 1.7], [[-4.3, 8.9, 2.3], [-2.4, 8.6, 0.5], [-3.4, 7.6, 3.0]]],
      [[0.3, 4.6, 0.3], [2.7, 6.8, 1.4], [[4.4, 8.3, 2.2], [3.0, 8.9, 0.2], [2.2, 7.8, 2.9]]],
      [[0, 5.2, 0], [0.2, 8.2, 0.5], [[-1.2, 10.1, 0.9], [1.5, 10.2, 0.2], [0.2, 10.6, -0.9]]],
      [[-0.2, 4.7, -0.3], [-2.5, 7.4, -1.7], [[-3.6, 9.0, -2.2], [-1.6, 9.2, -2.6]]],
      [[0.2, 4.8, -0.3], [2.7, 7.6, -1.5], [[3.8, 9.2, -2.0], [1.7, 9.4, -2.5]]],
    ];
    let s = 977; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const verdes = ['#6fb35c', '#86c46a', '#5fa055', '#9bd07a'], hojas = this.hojas = [];
    for (const [a, b, puntas] of RAMAS) { rama(a, b, 0.42, 0.22); for (const p of puntas) { rama(b, p, 0.2, 0.08); for (let i = 0; i < 3; i++) hojas.push({ p: new V3(p[0] + (r() - 0.5) * 1.5, p[1] + (r() - 0.3) * 0.9, p[2] + (r() - 0.5) * 1.5), k: 0.95 + r() * 0.5, seco: col('#a59a8c').multiplyScalar(0.9 + r() * 0.2), verde: col(verdes[hojas.length % 4]) }); } }
    hojas.forEach((h, i) => { h.u = i / hojas.length; });
    const copa = this.copa = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true }), hojas.length); copa.castShadow = copa.receiveShadow = true; copa.frustumCulled = false; G.add(copa);
    // siete huecos para siete cristales
    this.cris = []; const geoC = new THREE.OctahedronGeometry(0.24, 0);
    for (let i = 0; i < ARBOL.CRISTALES; i++) { const a = (i - 3) * 0.3, y = 3.2 + ((i * 3) % 7) * 0.3, R = 0.84 - (y - 3.2) * 0.05, c = new THREE.Mesh(geoC, new THREE.MeshStandardMaterial({ color: '#7d778a', roughness: 0.35, emissive: '#ffb84a', emissiveIntensity: 0 })); c.position.set(Math.sin(a) * R, y, Math.cos(a) * R); c.scale.set(1, 1.5, 1); c.rotation.y = a; c.on = 0; G.add(c); this.cris.push(c); }
    this.luz = new THREE.PointLight('#ffc878', 0, 12, 1.4); this.luz.position.set(0, 4.2, 2.4); G.add(this.luz);
    // raíces: una salta el muro y acaba en un nudo que late hasta que alguien lo amasa
    const raiz = (pts, rs) => { for (let i = 1; i < pts.length; i++) rama(pts[i - 1], pts[i], rs[i - 1], rs[i]); };
    raiz([[-0.9, 0.5, 1.0], [-1.5, 2.72, 2.2], [-1.75, 1.3, 3.0], [-1.8, 0.1, 3.4]], [0.34, 0.28, 0.22, 0.18]); raiz([[0.9, 0.5, 1.0], [2.4, 2.72, 2.25], [2.95, 1.2, 3.0], [3.05, 0.05, 3.3]], [0.3, 0.24, 0.19, 0.14]);
    this.nudoM = new THREE.MeshStandardMaterial({ color: '#9a7a62', roughness: 0.8, emissive: '#ffb45a', emissiveIntensity: 0.6 }); const n = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), this.nudoM); n.position.set(-1.8, 0.1, 3.45); n.scale.y = 0.55; n.castShadow = true; G.add(n);
    // el mensaje del muro: solo se ve con las farolas encendidas
    const t = lienzo(512, 256, (q, w, h) => { q.clearRect(0, 0, w, h); q.strokeStyle = q.fillStyle = '#fff'; q.lineCap = 'round'; q.lineWidth = 7; let k = 31; const z = () => (k = (k * 16807) % 2147483647) / 2147483647; for (let j = 0; j < 3; j++) for (let i = 0; i < 9 - j * 2; i++) { const x = 44 + i * 50 + j * 46, y = 58 + j * 70; q.beginPath(); if (z() < 0.3) { q.arc(x, y + 6, 9, 0, 7); q.fill(); for (const a of [-1, 0, 1]) { q.beginPath(); q.arc(x + a * 11, y - 10 - (a ? 0 : 5), 5, 0, 7); q.fill(); } } else { q.moveTo(x - 10, y - 16 + z() * 8); q.lineTo(x + z() * 12 - 4, y + 14); if (z() < 0.6) { q.moveTo(x - 12, y + z() * 10); q.lineTo(x + 12, y - z() * 12); } q.stroke(); } } });
    this.mensaje = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.15), new THREE.MeshBasicMaterial({ map: t, color: '#ffc56b', transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); this.mensaje.position.set(ARBOL.muro.x - ARBOL.x, 1.5, 2.375); G.add(this.mensaje);
    this.pinta(0);
  }
  pinta(v) { // v: cuánta vida tiene, de 0 a 1
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new V3(), P = new V3(), c = new THREE.Color();
    this.hojas.forEach((h, i) => { const k = suave(h.u, h.u + 0.1, v * 1.1), s = h.k * (0.34 + 0.66 * k); P.copy(h.p); P.y += k * 0.15; M.compose(P, Q, S.set(s, s * 0.82, s)); this.copa.setMatrixAt(i, M); this.copa.setColorAt(i, c.copy(h.seco).lerp(h.verde, k)); });
    this.copa.instanceMatrix.needsUpdate = true; this.copa.instanceColor.needsUpdate = true; this.corteza.color.copy(this.seca).lerp(this.sana, Math.min(1, v * 1.6));
  }
  // vida: 0..1 · n: cristales despiertos · tocado: ya amasaron la raíz · farolas: 0..1 · leido: ya leyeron el muro
  anima(dt, t, vida, n, tocado, farolas, leido) {
    const v = this.vida < 0 ? vida : acerca(this.vida, vida, 0.7, dt); if (Math.abs(v - this.vida) > 1e-4) { this.vida = v; this.pinta(v); }
    let suma = 0; this.cris.forEach((c, i) => { c.on = acerca(c.on, i < n ? 1 : 0, 1.2, dt); suma += c.on; c.material.emissiveIntensity = c.on * (1.5 + Math.sin(t * 2.4 + i) * 0.5); c.material.color.set('#7d778a').lerp(col('#ffe9a8'), c.on); c.scale.setScalar(1 + c.on * (0.15 + Math.sin(t * 2.4 + i) * 0.05)); c.scale.y *= 1.5; });
    this.luz.intensity = suma * 9; this.nudoM.emissiveIntensity = tocado ? 0.2 : 0.75 + Math.sin(t * 3) * 0.5;
    this.mensaje.material.opacity = farolas * (leido ? 0.45 : 0.75 + Math.sin(t * 3.2) * 0.25);
  }
}
