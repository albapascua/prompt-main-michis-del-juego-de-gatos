// Copia de casa-01/michi.js con el muslo que piden los gatos nuevos.
// Tu michi: de unas cuantas elecciones sale una ficha y una forma de pintar el pelo.
'use strict';
const TINTES = { blanco: ['Blanco', '#fdfaf6'], nata: ['Nata', '#f4dfc2'], canela: ['Canela', '#cf9a66'], naranja: ['Naranja', '#e58f45'], gris: ['Gris', '#a09c9f'], azul: ['Gris azulado', '#68758a'], cacao: ['Cacao', '#74523d'], negro: ['Negro', '#322d36'], rosa: ['Rosa', '#f0a3b8'], lila: ['Lila', '#b39ad8'], menta: ['Menta', '#94d1b8'] };
const OJOS = { azul: ['Azul', '#8dbde0', '#477fb0'], verde: ['Verde', '#a6d08a', '#4f8a4d'], ambar: ['Ámbar', '#f2c65c', '#b87a22'], cobre: ['Cobre', '#dc8f4e', '#8f4a20'], gris: ['Gris', '#a9bccb', '#5f7689'], violeta: ['Violeta', '#b9a3e6', '#6b51a8'] };
const TELAS = { rojo: ['Rojo', '#d8453f'], amarillo: ['Amarillo', '#f0b93c'], verde: ['Verde', '#3f9a78'], azul: ['Azul', '#3f74b8'], rosa: ['Rosa', '#ec7fa4'], negro: ['Negro', '#2f2a36'] };
const MICHI = { // cada fila del creador: [título, opciones]
  pelo: ['Color del pelo', TINTES], dibujo: ['Dibujo', { liso: ['Liso'], rayas: ['Atigrado'], manchas: ['Manchas'], tres: ['Tres colores'], botas: ['Botas y pechera'], punta: ['Siamés'] }], otro: ['Segundo color', TINTES],
  ojos: ['Ojos', OJOS], ojo2: ['El otro ojo', { igual: ['Igual'], ...OJOS }], orejas: ['Orejas', { chicas: ['Pequeñas'], medias: ['Normales'], grandes: ['Enormes'] }], mofletes: ['Mofletes', { finos: ['Finos'], medios: ['Normales'], gordos: ['Muy gordos'] }],
  cuerpo: ['Cuerpo', { flaco: ['Flaquito'], medio: ['Normal'], gordo: ['Gordito'] }], talla: ['Tamaño', { mini: ['Pequeño'], media: ['Normal'], maxi: ['Grandote'] }], cola: ['Cola', { fina: ['Fina'], peluda: ['Peluda'] }], voz: ['Maullido', { agudo: ['Agudo'], medio: ['Normal'], grave: ['Grave'], quejica: ['Quejica'] }],
  ropa: ['Qué lleva', { nada: ['Nada'], cascabel: ['Cascabel'], panuelo: ['Pañuelo'], pajarita: ['Pajarita'], flor: ['Flor'] }], tela: ['Color', TELAS],
};
const PESTANAS = { Pelo: ['pelo', 'dibujo', 'otro'], Cara: ['ojos', 'ojo2', 'orejas', 'mofletes'], Cuerpo: ['cuerpo', 'talla', 'cola', 'voz'], Ropa: ['ropa', 'tela'] };
const MICHI0 = { nombre: 'Michi', pelo: 'naranja', dibujo: 'rayas', otro: 'cacao', ojos: 'verde', ojo2: 'igual', orejas: 'medias', mofletes: 'medios', cuerpo: 'medio', talla: 'media', cola: 'peluda', voz: 'medio', ropa: 'panuelo', tela: 'azul' };
const limpiaMichi = d => { const r = { ...MICHI0 }; if (d && typeof d === 'object') { for (const k in MICHI) if (Object.prototype.hasOwnProperty.call(MICHI[k][1], d[k])) r[k] = d[k]; if (typeof d.nombre === 'string') r.nombre = d.nombre.replace(/[^\p{L}\p{N} .'-]/gu, '').trim().slice(0, 12) || 'Michi'; } return r; };
const michiAlAzar = nombre => { const r = { nombre }, al = o => { const k = Object.keys(o); return k[Math.random() * k.length | 0]; }; for (const k in MICHI) r[k] = al(MICHI[k][1]); if (Math.random() < 0.75) r.ojo2 = 'igual'; while (r.otro === r.pelo) r.otro = al(TINTES); return r; };

function fichaMichi(d, clave = 'mio') {
  const A = col(TINTES[d.pelo][1]), B = col(TINTES[d.otro][1]), W = col('#fdfaf6'), lum = A.r * 0.3 + A.g * 0.6 + A.b * 0.1, A2 = A.clone().multiplyScalar(0.8), raya = d.otro === d.pelo ? A.clone().multiplyScalar(0.45) : B, n0 = new V3();
  const cara = d.dibujo === 'botas' ? B : A, lc = d.dibujo === 'punta' ? B.r * 0.3 + B.g * 0.6 + B.b * 0.1 : cara.r * 0.3 + cara.g * 0.6 + cara.b * 0.1, clara = lc > 0.42;
  const borron = (x, y, z) => Math.sin(x * 7.1 + 1.3) * Math.cos(z * 8.3 - x * 2.2) + Math.sin(y * 9.2 + z * 6.1 + 0.6) * 0.75 + Math.sin(x * 4.1 - z * 3.3 + 2) * 0.5;
  const tres = (out, x, y, z) => { const a = borron(x, y, z), b = borron(x + 3.7, y - 1.2, z + 5.1); out.copy(W).lerp(A, suave(0.0, 0.14, a)).lerp(B, suave(0.25, 0.39, b)); };
  const P = {
    cabeza(n, out) {
      const ax = Math.abs(n.x), y = n.y; out.copy(A).lerp(A2, suave(0.35, 0.95, y) * 0.35);
      if (d.dibujo === 'rayas') {
        out.lerp(W, suave(-0.16, -0.36, y) * suave(0.62, 0.3, ax) * suave(0.2, 0.6, n.z) * 0.7); let r = 0; const del = suave(0, 0.25, n.z);
        for (const [k, a, b] of [[0.0, 0.42, 0.85], [0.2, 0.3, 0.78], [0.4, 0.3, 0.55]]) r = Math.max(r, suave(0.1, 0.03, Math.abs(ax - k - (y - 0.4) * 0.3 - Math.sin(y * 17 + n.x * 5) * 0.03)) * suave(a, a + 0.08, y) * suave(b + 0.1, b, y));
        r = Math.max(r * del, suave(0.06, 0.02, Math.abs(y - 0.12 + (ax - 0.58) * 0.5)) * suave(0.55, 0.62, ax), suave(0.06, 0.02, Math.abs(y + 0.08 + (ax - 0.5) * 0.55)) * suave(0.46, 0.56, ax), suave(0.4, 0.8, Math.sin(n.z * 13)) * suave(0.1, -0.2, n.z) * suave(-0.1, 0.3, y)); out.lerp(raya, r * 0.85);
      } else if (d.dibujo === 'manchas') { out.lerp(B, suave(0.12, 0.2, borron(n.x * 0.55 + 0.35, y * 0.6, n.z * 0.5))); }
      else if (d.dibujo === 'tres') { tres(out, n.x * 0.5 + 0.35, y * 0.6, n.z * 0.4 + 0.2); out.lerp(W, suave(-0.05, -0.28, y) * suave(0.55, 0.3, ax) * suave(0.2, 0.6, n.z)); }
      else if (d.dibujo === 'botas') { const fr = 0.05 + suave(0.42, -0.12, y) * 0.1 + Math.max(0, -0.08 - y) * 1.9; out.lerp(B, suave(fr + 0.06, fr, ax) * suave(0.5, 0.3, y) * suave(0.1, 0.4, n.z)); }
      else if (d.dibujo === 'punta') { const mas = 1 - suave(0.42, 1.0, Math.hypot(ax * 1.02, (y - 0.02) * 0.92, (n.z - 1) * 0.9)); out.lerp(B, mas * 0.92); }
    },
    cuerpo(p, out) {
      out.copy(A).lerp(A2, suave(0, 0.16, p.y) * 0.4);
      if (d.dibujo === 'rayas') { out.lerp(W, suave(-0.05, -0.13, p.y) * 0.45); out.lerp(raya, suave(0.25, 0.7, Math.sin(p.z * 34 + Math.abs(p.x) * 9 + Math.sin(p.y * 22) * 0.7)) * suave(-0.1, 0, p.y) * suave(0.62, 0.45, p.z) * 0.8); out.lerp(raya, suave(0.03, 0.012, Math.abs(p.x)) * suave(0.1, 0.14, p.y) * suave(0.6, 0.5, p.z) * 0.7); }
      else if (d.dibujo === 'manchas') out.lerp(B, suave(0.35, 0.45, borron(p.x * 3.2, p.y * 3, p.z * 2.4))); else if (d.dibujo === 'tres') { tres(out, p.x * 3, p.y * 2.6, p.z * 2.2); out.lerp(W, suave(-0.06, -0.13, p.y)); }
      else if (d.dibujo === 'botas') out.lerp(B, Math.max(suave(-0.05, -0.12, p.y), suave(0.55, 0.64, p.z + Math.max(0, 0.08 - p.y) * 0.8) * suave(0.13, 0.05, p.y) * suave(0.13, 0.08, Math.abs(p.x)))); else if (d.dibujo === 'punta') out.lerp(B, suave(0.02, -0.18, p.z) * 0.3);
    },
    muslo(v, s, out) { n0.set(v.x + s * 0.1, v.y - 0.04, v.z + 0.05); P.cuerpo(n0, out); },
    pata(y, out, atras) { out.copy(A); if (d.dibujo === 'rayas') { out.lerp(raya, suave(0.2, 0.6, Math.sin(y * 24)) * suave(0.85, 0.6, y) * 0.75); out.lerp(W, suave(0.8, 0.95, y) * 0.6); } else if (d.dibujo === 'botas') out.lerp(B, suave(0.52, 0.6, y)); else if (d.dibujo === 'punta') out.lerp(B, suave(0.35, 0.85, y) * 0.95); else if (d.dibujo === 'manchas') out.lerp(B, atras ? suave(0.6, 0.5, y) * suave(0.3, 0.4, y) : 0); else if (d.dibujo === 'tres') out.copy(W).lerp(atras ? B : A, suave(0.5, 0.4, y)); },
    cola(i, out) { out.copy(A); if (d.dibujo === 'rayas') out.lerp(raya, Math.sin(i * 34 + 1) > 0 || i > 0.86 ? 0.88 : 0); else if (d.dibujo === 'botas') out.lerp(B, suave(0.8, 0.86, i)); else if (d.dibujo === 'punta') out.lerp(B, 0.35 + suave(0, 0.4, i) * 0.6); else if (d.dibujo === 'manchas') out.lerp(B, suave(0.45, 0.5, i)); else if (d.dibujo === 'tres') out.lerp(B, suave(0.55, 0.6, i)); },
  };
  const ch = { finos: 0.88, medios: 1, gordos: 1.2 }[d.mofletes], or = { chicas: [0.2, 0.108], medias: [0.262, 0.122], grandes: [0.345, 0.155] }[d.orejas], o = OJOS[d.ojos], ext = d.dibujo === 'punta' ? B : P.cabeza(n0.set(0.45, 0.85, 0.3), new THREE.Color()) || A2, hx = c => '#' + c.getHexString();
  const v = { agudo: [1.3, '¡Miu!'], medio: [1, '¡Miau!'], grave: [0.74, '¡Mrrau!'], quejica: [1.05, '¡Miaaau!'] }[d.voz], t = { mini: 0.84, media: 1, maxi: 1.12 }[d.talla], g = { flaco: 0.9, medio: 1.04, gordo: 1.36 }[d.cuerpo];
  PINTA[clave] = P; FICHAS[clave] = {
    nombre: d.nombre, el: d.nombre, caracter: 'Tu michi', tinte: { rojo: '#f0a49a', amarillo: '#f7d58a', verde: '#9ad4b8', azul: '#9cc0ea', rosa: '#f5b5ca', negro: '#b9aecb' }[d.tela], peso: 1.1, vel: 5.7 - (g - 1) * 1.6, tam: t, gordo: g, tono: v[0] / Math.sqrt(t), grito: v[1], queja: d.voz === 'quejica' ? 1 : 0,
    nariz: clara ? '#e0897f' : '#33282b', oreja: [hx(ext), hx(ext)], dentro: lum > 0.2 || d.dibujo === 'punta' ? '#e2a79c' : '#a87e7c', ojo: [o[1], o[2]], ojo2: d.ojo2 === 'igual' || d.ojo2 === d.ojos ? null : [OJOS[d.ojo2][1], OJOS[d.ojo2][2]], pupila: [30, 46], redondo: 1, ojoP: [0.106, 0.028, 0.139, 0.03],
    borde: clara ? '#5a3f38' : '#1c161a', abre: d.voz === 'quejica' ? 0.7 : 0.92, naso: 1.05, linea: clara ? '#8a5a50' : '#1f181b', labio: '#d99a90', cab: { m: ch, ch, an: 0.98 }, or: { alto: or[0], ancho: or[1], exp: 0.5, x: 0.122, y: d.orejas === 'chicas' ? 0.138 : 0.128, abre: d.orejas === 'grandes' ? 0.34 : 0.24 },
    cuello: { flaco: 0.98, medio: 1.04, gordo: 1.2 }[d.cuerpo], bigote: 1.1, pelitos: 14, parpado: 0.1, pelos: hx(d.dibujo === 'punta' || lum < 0.2 ? A.clone().lerp(W, 0.35) : A.clone().lerp(W, 0.6)), cola: d.cola === 'peluda' ? 1.65 : 1, ropa: d.ropa, ropaColor: TELAS[d.tela][1],
  };
}
