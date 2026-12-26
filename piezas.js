// Formas y materiales que usa la calle (sacadas de casa-01/casa.js).
'use strict';
// ---------- formas y materiales ----------
const MATS = {};
const mat = (c, r = 0.8, o) => { const k = c + r + (o ? JSON.stringify(o) : ''); return MATS[k] || (MATS[k] = new THREE.MeshStandardMaterial({ color: c, roughness: r, ...o })); };
function cajaGeo(w, h, d, r = 0.06) { // caja con cantos redondeados; la base queda en y = 0
  r = Math.min(r, w / 2, h / 2, d / 2); const g = new THREE.BoxGeometry(1, 1, 1, 5, 5, 5), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, m = [w / 2, h / 2, d / 2], v = [0, 0, 0], q = [0, 0, 0];
  for (let i = 0; i < p.count; i++) {
    const a = [p.getX(i), p.getY(i), p.getZ(i)]; let L = 0;
    for (let k = 0; k < 3; k++) { const s = Math.sign(a[k]), e = Math.abs(a[k]); v[k] = s * (e > 0.45 ? m[k] : e > 0.2 ? m[k] - r * 0.42 : m[k] - r); q[k] = Math.max(-(m[k] - r), Math.min(m[k] - r, v[k])); L += (v[k] - q[k]) ** 2; }
    L = Math.sqrt(L) || 1; const N = [0, 1, 2].map(k => (v[k] - q[k]) / L); n.setXYZ(i, ...N); p.setXYZ(i, q[0] + N[0] * r, q[1] + N[1] * r + h / 2, q[2] + N[2] * r);
  }
  return g;
}
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
const malla = (g, m, x = 0, y = 0, z = 0, sombra = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = sombra; o.receiveShadow = true; return o; };
const cil = (a, b, h, m, x = 0, y = 0, z = 0, n = 24) => { const g = new THREE.CylinderGeometry(a, b, h, n); g.translate(0, h / 2, 0); return malla(g, m, x, y, z); };
const torno = (pts, m, n = 28) => malla(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n), m);

