// La historia de Catopia World, primera parte: Isla Central.
// Aquí están los textos, las huellas que se buscan, las escenas habladas, el cuaderno y la partida guardada.
'use strict';

// ---------- dónde está cada huella antigua ----------
const HUELLAS = [{ x: -18.6, z: -0.35, n: 'el horno' }, { x: 2.6, z: 0.55, n: 'la fuente' }, { x: -5.3, z: -2.55, n: 'el callejón' }];

// ---------- planos de cámara: desde dónde se mira (c) y hacia dónde (l) ----------
const PLANO = {
  arbol: { c: [12.3, 5.5, 8.5], l: [12.3, 5.2, -8.7] }, cristales: { c: [12.3, 4.7, -1.2], l: [12.3, 4.3, -8.7] }, raiz: { c: [8.9, 2.3, -0.6], l: [10.8, 1.1, -6] },
  obrador: { c: [-15.2, 3.2, 8.2], l: [-15.6, 1.2, -0.5] }, horno: { c: [-17.3, 1.9, 3.8], l: [-18.6, 0.9, -1.5] }, fuente: { c: [5.8, 2.5, -1.7], l: [2.6, 0.3, 0.9] }, callejon: { c: [-5.2, 2.7, 2.6], l: [-5.2, 0.4, -3.4] },
  muro: { c: [11.9, 3.0, -2.4], l: [13.1, 1.4, -6.4] }, lejos: { c: [12.3, 9, 7], l: [1, 6.4, -12] },
};

// ---------- guion: q es quien habla (vacío, el narrador), x lo que dice, p el plano ----------
const GUION = {
  llegada: [
    { p: 'arbol', q: '', x: 'Hace miles de años, los gatos de este archipiélago vivían al calor del Árbol de la Vida Felina.' },
    { p: 'cristales', q: '', x: 'Una noche, el Árbol se apagó. Las calles se vaciaron y nadie volvió a saber por qué.' },
    { p: 'obrador', q: 'Kira', x: 'Aquí no queda nadie… pero todavía huele a pan.' },
    { p: 'obrador', q: 'Octavia', x: 'Yo solo digo que no hemos comido nada desde la barca.' },
    { p: 'obrador', q: 'Esponjita', x: '¿Lo notáis? Algo me ronronea bajo las patas. Viene de aquel árbol.' },
  ],
  brasa: [
    { p: 'raiz', q: '', x: 'La raíz está tibia. Al amasarla, una brasa diminuta echa a correr bajo la calle.' },
    { p: 'horno', q: 'Kira', x: '¡El horno! Se ha encendido solo.' },
    { p: 'horno', q: 'Esponjita', x: 'Y mirad el suelo: hay huellas brillando. Huellas de otros gatos.' },
  ],
  huella: [
    [{ p: 'horno', q: 'Huella del horno', x: '«Aquí se amasaba para todos. Quien amasa, despierta.»' }],
    [{ p: 'fuente', q: 'Huella de la fuente', x: '«Siete islas, siete luces, un solo ronroneo.»' }],
    [{ p: 'callejon', q: 'Huella del callejón', x: '«Que nadie se quede fuera cuando caiga la noche.»' }],
  ],
  tresHuellas: [
    { p: 'obrador', q: 'Octavia', x: '«Quien amasa, despierta». Pues a amasar, que para eso hay horno.' },
    { p: 'obrador', q: 'Kira', x: 'Las tres huellas están en el cuaderno. Vamos a la mesa del obrador.' },
  ],
  cristal: [
    { p: 'cristales', q: '', x: 'El calor de la primera hornada vuelve por la raíz. En el tronco despierta un cristal: el Cristal del Hogar.' },
    { p: 'arbol', q: 'Esponjita', x: '¡Ha salido una hoja verde! Solo una rama, pero está viva.' },
    { p: 'cristales', q: 'Octavia', x: 'Hay seis huecos más. Esos cristales no se cayeron solos.' },
    { p: 'obrador', q: 'Kira', x: 'Coge un bocado de la cesta y llévalo calentito. Por los tejados se llega antes.' },
  ],
  mensaje: [
    { p: 'muro', q: 'Mensaje del muro', x: '«Lo apagamos nosotros. Perdonadnos. Era la única manera de…»' },
    { p: 'muro', q: '', x: 'El resto está arañado, como si alguien lo hubiera borrado con prisa.' },
    { p: 'muro', q: 'Kira', x: 'Entonces no fue un accidente.' },
    { p: 'arbol', q: 'Esponjita', x: '¿Quién apaga algo que da calor a todos?' },
  ],
  trapito: [
    { p: 'rama', q: '', x: 'En la rama que ha reverdecido duerme una gatita de tres colores, envuelta en un trapito blanco.' },
    { p: 'rama', q: 'Esponjita', x: '¿Quién es? No se despierta, pero ronronea.' },
    { p: 'rama', q: 'Kira', x: 'Dejadla dormir. El Árbol guarda a los que llegaron tarde al calor… y aun así lo encontraron.' },
  ],
  carbon: [
    { p: 'tejado', q: '', x: 'Con las farolas encendidas, algo se recorta en lo alto de un tejado: un gato negro con dos lunas ámbar por ojos.' },
    { p: 'tejado', q: 'Octavia', x: '¿Y ese? Ni baja a por comida. Qué raro.' },
    { p: 'tejado', q: 'Kira', x: 'Es de los que salen a ver mundo. No está perdido: sabe que aquí tiene la puerta abierta.' },
  ],
  fiesta: [
    { p: 'arbol', q: '', x: 'Con toda la calle ronroneando a la vez, el Árbol responde.' },
    { p: 'lejos', q: '', x: 'Una raíz nueva se estira hacia el mar. Señala una isla cubierta de árboles.' },
    { p: 'lejos', q: 'Kira', x: 'El Bosque Bigotes. Si queda otro cristal, estará allí.' },
    { p: 'obrador', q: 'Octavia', x: 'Mañana. Hoy hay fiesta, y en las fiestas se come.' },
  ],
};

// ---------- cuaderno de huellas: lo que se va sabiendo ----------
const CUADERNO = [
  [s => s.arb, 'La raíz tibia', 'El Árbol está marchito, pero no muerto. Amasar su raíz encendió el horno de la calle.'],
  [s => s.hue & 1, 'Huella del horno', '«Aquí se amasaba para todos. Quien amasa, despierta.»'],
  [s => s.hue & 2, 'Huella de la fuente', '«Siete islas, siete luces, un solo ronroneo.»'],
  [s => s.hue & 4, 'Huella del callejón', '«Que nadie se quede fuera cuando caiga la noche.»'],
  [s => s.hor > 0, 'Cristal del Hogar', 'El primero de siete. Despertó con el calor de una hornada. Faltan seis, y alguien se los llevó.'],
  [s => s.men, 'El mensaje del muro', '«Lo apagamos nosotros. Perdonadnos. Era la única manera de…» El final está borrado a arañazos.'],
  [s => s.gat > 3, 'Miga', 'Vivía sola en una caja del callejón. Ahora duerme en la camita del obrador.'],
  [s => s.hor > 0, 'Trapito', 'Llegó de un garaje oscuro, pequeña y con frío. Tuvo pocos días, pero todos fueron de manta, baño tibio y manos que la querían. El Árbol la guarda dormida en su rama más baja, y cada cristal que despierta le calienta un poco más el sueño.'],
  [s => s.luz, 'Carbón', 'Negro como la noche, con dos lunas ámbar por ojos. Un día salió a recorrer los tejados del mundo y todavía no ha terminado. A veces se le ve de lejos, cuando se encienden las farolas. En esta calle siempre hay un cuenco lleno y una puerta abierta para él.'],
  [s => s.fie, 'La raíz que señala', 'En la Noche del ronroneo, una raíz nueva creció hacia el mar. Apunta al Bosque Bigotes.'],
];

// ---------- las huellas que brillan en el suelo ----------
class Huellas {
  constructor(E) {
    const t = lienzo(128, 128, (q, w, h) => { q.clearRect(0, 0, w, h); q.fillStyle = '#fff'; q.beginPath(); q.ellipse(64, 80, 30, 25, 0, 0, 7); q.fill(); for (const [x, y, r] of [[26, 46, 12], [50, 26, 13], [78, 26, 13], [102, 46, 12]]) { q.beginPath(); q.ellipse(x, y, r, r * 1.2, 0, 0, 7); q.fill(); } });
    this.l = HUELLAS.map(p => {
      const g = new THREE.Group(); g.position.set(p.x, 0, p.z); E.add(g);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: t, color: '#ffe08a', transparent: true, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.03; m.renderOrder = 3;
      const haz = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.42, 2.6, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, fog: false })); haz.position.y = 1.3; haz.renderOrder = 3;
      g.add(m, haz); return { g, m, haz };
    });
  }
  // se ven cuando ya se amasó la raíz; las leídas se quedan, más apagadas y sin haz de luz
  anima(t, arb, hue) { this.l.forEach((h, i) => { const leida = hue >> i & 1; h.g.visible = !!arb; h.haz.visible = !leida; h.m.material.opacity = leida ? 0.3 : 0.75 + Math.sin(t * 3 + i) * 0.25; h.haz.material.opacity = 0.13 + Math.sin(t * 3 + i) * 0.05; }); }
}

// ---------- escenas habladas: una línea cada vez, con su plano de cámara ----------
const Escena = (() => {
  const el = i => document.getElementById(i), espera = [];
  let lineas = null, i = 0, alFinal = null, t0 = 0, plano = null;
  function pinta() { const d = lineas[i]; el('diaq').textContent = d.q || ''; el('diaq').classList.toggle('oculto', !d.q); el('diat').textContent = d.x; if (d.p && PLANO[d.p]) plano = PLANO[d.p]; el('dian').textContent = i === lineas.length - 1 ? 'Vale' : 'Seguir'; t0 = performance.now(); }
  function pon(l, fin) { if (!l || !l.length) { if (fin) fin(); return; } if (lineas) { espera.push([l, fin]); return; } lineas = l; i = 0; alFinal = fin || null; plano = null; document.body.classList.add('cine'); el('dia').classList.remove('oculto'); pinta(); }
  function acaba(callado) { if (!lineas) return; const f = alFinal; lineas = alFinal = plano = null; el('dia').classList.add('oculto'); document.body.classList.remove('cine'); if (callado) { espera.length = 0; return; } if (f) f(); if (!lineas && espera.length) pon(...espera.shift()); }
  function sig() { if (!lineas || performance.now() - t0 < 350) return; if (++i >= lineas.length) acaba(); else pinta(); }
  el('dian').onclick = sig; el('dias').onclick = () => acaba();
  return { pon, sig, salta: () => acaba(), cierra: () => acaba(true), get activa() { return !!lineas; }, get plano() { return plano; }, get linea() { return lineas ? lineas[i] : null; } };
})();

// ---------- partida guardada en este navegador ----------
const Guardado = {
  K: 'catopia-partida',
  lee() { try { const d = JSON.parse(localStorage.getItem(this.K)); return d && d.v === 1 && d.s && typeof d.s === 'object' ? d : null; } catch (_) { return null; } },
  pon(s, eleg, mas) { try { localStorage.setItem(this.K, JSON.stringify({ v: 1, s, eleg, t: Date.now(), ...mas })); } catch (_) { } },
  borra() { try { localStorage.removeItem(this.K); } catch (_) { } },
};
