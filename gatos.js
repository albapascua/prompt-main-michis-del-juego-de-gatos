// Hecho por hacer_b.py: no tocar a mano. Protagonistas de Catopia, opción B, con los rasgos de sus fotos.
// Los tres gatos: forma, pelo, manchas y gestos. Todo hecho con código, sin nada descargado.
'use strict';
const V3 = THREE.Vector3;
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mezcla = (a, b, t) => a + (b - a) * t;
const acerca = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const col = h => new THREE.Color(h);

const FICHAS = {
  esponjita: {
    nombre: 'Esponjita', el: 'Esponjita', caracter: 'Cariñoso y pesadísimo', borde: '#2b2322', abre: 0.88, naso: 1, linea: '#4a3a36', labio: '#c98f86', grito: '¡Miau!', queja: 0, golpe: 'Abrazo pesado', explica: 'Te agarra, ronronea y te lanza.',
    tinte: '#8fb7e8', peso: 1.06, vel: 6, tam: 1, gordo: 1.16, tono: 1.18, cd: 5.4,
    nariz: '#2a2525', oreja: ['#5b4e46', '#5b4e46'], dentro: '#94807b', ojo: ['#84b3cf', '#44789c'], pupila: [37, 42], redondo: 1, ojoP: [0.103, 0.024, 0.154, 0.03],
    cab: { m: 0.92, ch: 1, an: 0.97 }, or: { alto: 0.262, ancho: 0.124, exp: 0.58, tizne: 1, x: 0.118, y: 0.132, abre: 0.17 }, cuello: 1.12, bigote: 1, pelitos: 20, parpado: 0.1, pata: '#ecdfcc', pelos: '#eadcc6',
  },
  kira: {
    nombre: 'Kira', el: 'Kira', caracter: 'El mayor, y muy mimoso', borde: '#a9705f', abre: 0.95, naso: 1.14, linea: '#b98272', labio: '#eab0a4', grito: '¡Mau!', queja: 0, golpe: 'Cabezazo de mimo', explica: 'Coge carrerilla y embiste.',
    tinte: '#ffb27a', peso: 1.1, vel: 5.3, tam: 1.05, gordo: 1.34, tono: 0.82, cd: 5.5,
    nariz: '#db9790', oreja: ['#ebc797', '#ebc797'], dentro: '#edcbc5', punta: '#f6e8da', ojo: ['#7fb1e0', '#3c71aa'], pupila: [17, 43], redondo: 1, ojoP: [0.112, 0.036, 0.148, 0.02],
    cab: { m: 1.17, ch: 1.15, an: 1 }, or: { alto: 0.268, ancho: 0.152, exp: 0.62, x: 0.14, y: 0.112, abre: 0.4 }, cuello: 1.34, bigote: 1.3, pelitos: 36, parpado: 0.05, pata: '#fbf1e4', pelos: '#fbeedd',
  },
  octavia: {
    nombre: 'Octavia', el: 'Octavia', caracter: 'Quejica y tragona', borde: '#2e2622', abre: 0.86, naso: 1, linea: '#4a3a36', labio: '#c98f86', grito: '¡Miaaau!', queja: 1, dosOrejas: 1, golpe: 'La gran queja', explica: 'Protesta tan alto que aparta a todos. La sardina le cunde el doble.',
    tinte: '#7fd6b4', peso: 1.16, vel: 5.1, tam: 1, gordo: 2.8, panza: 0.075, grosor: 1.6, tono: 1, cd: 6.5,
    nariz: '#dd8763', oreja: ['#4a372c', '#d9ae74'], dentro: '#e0a59c', ojo: ['#7a9dbd', '#3f6188'], pupila: [27, 38], redondo: 0, ojoP: [0.102, 0.022, 0.162, 0.05],
    cab: { m: 1.24, ch: 1.6, an: 1.13 }, or: { alto: 0.262, ancho: 0.118, exp: 0.62, x: 0.124, y: 0.128, abre: 0.34 }, cuello: 2.05, bigote: 1, pelitos: 20, parpado: 0.36, pata: '#ffffff', pelos: '#f3ece2',
  },
};

// ---------- pintura por vértice: devuelve [color, largo del pelo 0..1] ----------
const C = {
  crema: col('#f0e1ca'), cremaOsc: col('#d6bf9f'), gris: col('#7b716c'), grisOsc: col('#544c4a'),
  nata: col('#f6e8d4'), nata2: col('#efd6b0'), naranja: col('#e9a566'),
  topo: col('#b09c87'), topoOsc: col('#6a5c51'), rabo: col('#83746a'), rabo2: col('#55483f'), pie: col('#83766c'), cara: col('#8f8378'), corona: col('#ddbb8e'), melo: col('#ebcfae'), naranjita: col('#db995a'), claro: col('#f6ecdd'), dorado: col('#dd9f5e'), arena: col('#e7c9a2'), parda: col('#978270'), calida: col('#a98863'), negra: col('#352c28'),
  blanco: col('#fdfaf6'), pardo: col('#b09c87'), pardo2: col('#cdb9a2'), raya: col('#54483f'), miel: col('#d9ab78'),
};
const ondula = (a, b, c) => Math.sin(a * 3.1 + b * 5.3) * 0.5 + Math.sin(b * 4.7 - c * 3.9) * 0.5;
// mancha suave de borde irregular: 1 dentro, 0 fuera
const mancha = (p, z, y, a, b, blando = 0.35) => suave(1 + blando, 1 - blando, Math.hypot((p.z - z) / a, (p.y - y) / b) + 0.16 * Math.sin(p.z * 31 + p.y * 23) + 0.08 * Math.sin(p.y * 47 - p.z * 19));
// salpicado irregular entre 0 y 1
const salpica = (p, f = 1) => 0.5 + 0.5 * Math.sin((p.z * 23 + Math.sin(p.y * 17 + p.x * 13) * 1.6) * f) * Math.sin((p.y * 29 + p.z * 11 + Math.sin(p.z * 19 - p.x * 7) * 1.3) * f + 1);
const PINTA = { // n: punto de la cabeza dividido por su tamaño; p: punto del cuerpo (z hacia delante). x > 0 es el lado izquierdo del gato
  esponjita: {
    cabeza(n, out) {
      const ax = Math.abs(n.x), y = n.y, del = suave(-0.05, 0.35, n.z), fino = suave(-0.3, 0.6, Math.sin(n.x * 34 + Math.sin(y * 11) * 0.5));
      const mas = 1 - suave(0.62, 1.04, Math.hypot(ax * 0.92, (y + 0.12) * 1.05, (n.z - 1) * 0.5)), oso = 1 - suave(0.18, 0.66, Math.hypot(ax * 1.3, (y + 0.22) * 0.9, n.z - 1)), frente = suave(0.98, 0.62, y + ax * 0.55 + (1 - fino) * 0.2) * suave(0.1, 0.25, y) * suave(0.62, 0.4, ax) * del;
      const ceja = 1 - suave(0.04, 0.2, Math.hypot(ax - 0.4, y - 0.46));
      out.copy(C.crema).lerp(C.claro, suave(0.45, 0.8, y) * 0.8).lerp(C.gris, Math.max(mas * 0.95 * del, frente * (0.5 + 0.5 * fino))); if (n.z > 0) out.lerp(C.crema, ceja * 0.22);
      out.lerp(C.grisOsc, oso * 0.9);
    },
    cuerpo(p, out) {
      const tras = suave(0.62, 0.42, p.z), alto = suave(-0.06, 0.12, p.y), q = salpica(p, 0.8); out.copy(C.claro).lerp(C.crema, tras * 0.75).lerp(C.topo, tras * alto * (0.18 + 0.36 * q));
      out.lerp(C.topo, Math.max(mancha(p, 0.43, 0.15, 0.09, 0.09) * 0.5, mancha(p, 0.04, 0.12, 0.17, 0.12) * 0.72, mancha(p, -0.1, 0.0, 0.1, 0.13) * 0.5));
    },
    muslo(v, s, out) { out.copy(C.crema).lerp(C.topo, 0.2 + 0.5 * suave(-0.06, 0.12, v.y) * (0.4 + 0.6 * salpica(v)) + suave(-0.05, -0.17, v.y) * 0.4); },
    pata(y, out, atras) { out.copy(C.claro).lerp(C.crema, 0.6).lerp(C.pie, atras ? 0.22 + suave(0.35, 0.9, y) * 0.66 : suave(0.72, 1, y) * 0.86); },
    cola(i, out, v) { out.copy(C.rabo).lerp(C.topoOsc, 0.7 * suave(0.2, 0.8, Math.sin(i * 38))).lerp(C.rabo2, 0.75 * suave(0.2, 0.05, i) * suave(-0.01, 0.02, v.y)); },
  },
  kira: {
    cabeza(n, out) {
      const ax = Math.abs(n.x), y = n.y, del = suave(0.2, 0.6, n.z), ojo = Math.hypot((ax - 0.42) * 0.95, y - 0.17), ancho = mezcla(0.13, 0.07, suave(0, 0.34, y));
      const pu = suave(ancho + 0.17, ancho, ax) * suave(-0.36, -0.2, y - ax * 0.25) * suave(0.44, 0.08, y) * del, corta = suave(-0.35, 0.35, Math.sin(y * 25 + n.x * 19 + Math.sin(n.x * 31)));
      const raya = suave(0.15, 0.85, Math.sin(n.x * 45 + Math.sin(y * 13) * 0.8)) * suave(0.24, 0.4, y) * suave(0.55, 0.3, ax) * suave(-0.1, 0.3, n.z) * (0.25 + 0.75 * corta), moflete = 1 - suave(0.1, 0.36, Math.hypot(ax - 0.56, (y + 0.14) * 1.15));
      out.copy(C.nata).lerp(C.arena, suave(0.24, 0.62, y) * suave(1, 0.55, ax) * 0.5 + moflete * del * 0.75).lerp(C.naranjita, raya * 0.5);
      out.lerp(C.blanco, suave(0.33, 0.25, ojo) * suave(0.17, 0.2, ax) * del * 0.62 + suave(-0.24, -0.38, y) * del * 0.8); out.lerp(C.naranjita, pu * 0.72); out.lerp(C.calida, suave(0.075, 0.03, Math.hypot(ax - 0.19, (y + 0.1) * 0.7)) * del * 0.24);
    },
    cuerpo(p, out) { const q = salpica(p, 0.6); out.copy(C.blanco).lerp(C.nata, suave(0.66, 0.44, p.z)).lerp(C.arena, suave(-0.1, 0.1, p.y) * suave(0.62, 0.42, p.z) * (0.5 + 0.42 * q)).lerp(C.naranjita, mancha(p, 0.4, 0.13, 0.12, 0.09) * 0.3 + suave(0.1, 0.16, p.y) * suave(0.6, 0.4, p.z) * 0.18); },
    muslo(v, s, out) { out.copy(C.nata).lerp(C.arena, 0.24 + 0.4 * salpica(v, 0.8)); },
    pata(y, out) { out.copy(C.nata).lerp(C.arena, 0.2 + suave(0.75, 1, y) * 0.35).lerp(C.naranjita, suave(0.11, 0.03, Math.abs(y - 0.4)) * 0.32); },
    cola(i, out) { const claro = suave(0.45, 0.95, Math.sin(i * 25 + Math.sin(i * 8) * 1.4 + 2)); out.copy(C.naranjita).lerp(C.nata2, claro * 0.85).lerp(C.arena, suave(0.88, 0.97, i) * 0.9); },
  },
  octavia: {
    cabeza(n, out) {
      const x = n.x, y = n.y, ax = Math.abs(x), del = suave(0, 0.25, n.z), iz = suave(-0.05, 0.05, x), ojo = Math.hypot((ax - 0.41) * 0.9, y - 0.1);
      const fr = 0.05 + suave(0.4, -0.12, y) * 0.1 + Math.max(0, -0.08 - y) * 1.9; let m = suave(fr, fr + 0.06, ax) * suave(-0.3, -0.19, y + ax * 0.1); m = Math.max(m, suave(0.4, 0.55, y), suave(0.05, -0.25, n.z) * suave(-0.5, -0.2, y));
      out.copy(C.blanco).lerp(C.cara, m * 0.9); const cor = suave(0.58, 0.84, y) * suave(0.62, 0.2, Math.abs(x - 0.14)) * suave(-0.7, -0.2, n.z); out.lerp(C.corona, cor * 0.85);
      const fina = suave(0.05, 0.6, Math.sin(ax * 41 - y * 7 + Math.sin(y * 19 + x * 6) * 0.9)) * suave(0.3, 0.42, y) * suave(0.84, 0.66, y) * suave(0.07, 0.13, ax) * suave(0.66, 0.5, ax);
      const l = (y0, k, g, a) => suave(g, g * 0.3, Math.abs(y - y0 + (ax - 0.55) * k + Math.sin(ax * 17) * 0.018)) * suave(a, a + 0.08, ax) * suave(-0.55, -0.3, n.z);
      let c = Math.max(l(0.15, 0.55, 0.055, 0.56), l(0.0, 0.5, 0.06, 0.5) * mezcla(0.75, 1, iz), l(-0.11, 0.35, 0.045, 0.46) * mezcla(0.35, 1, iz), l(-0.2, 0.2, 0.035, 0.5) * iz * 0.8);
      out.lerp(C.blanco, suave(0.33, 0.28, ojo) * suave(0.21, 0.25, ojo) * del * 0.32); c = Math.max(c, fina * del * 0.95, suave(0.235, 0.205, ojo) * suave(0.15, 0.19, ojo) * del * 0.8);
      out.lerp(C.negra, Math.min(1, c) * 0.88 * Math.max(m, suave(0.24, 0.17, ojo))); out.lerp(C.cara, suave(0.19, 0.15, ojo) * del * 0.75);
      // mechón naranja roto con su mancha negra al lado; lagrimal y lunar del hocico, en el lado derecho del gato
      out.lerp(C.negra, suave(0.09, 0.03, Math.hypot(x + 0.17, (y - 0.6) * 0.62)) * del * 0.9);
      const me = suave(0.075, 0.025, Math.abs(x + 0.035 + Math.sin(y * 17) * 0.025)) * suave(0.32, 0.46, y) * suave(1, 0.8, y); out.lerp(C.dorado, me * del * (0.62 + 0.38 * Math.sin(y * 31 + x * 40)) * 0.95);
      if (n.z > 0.3 && x < 0) { out.lerp(C.dorado, suave(0.1, 0.04, Math.hypot(x + 0.21, y + 0.05)) * 0.7); out.lerp(C.cara, suave(0.1, 0.04, Math.hypot(x + 0.27, y + 0.42)) * 0.95); }
    },
    cuerpo(p, out) {
      const iz = suave(-0.05, 0.05, p.x), tras = suave(0.62, 0.46, p.z), q = salpica(p, 1.5), espina = suave(0.08, 0.14, p.y) * tras;
      // lado izquierdo: blanco, melocotón en medio y en el hombro, y dos manchas pardas grandes más la de la grupa
      const d = Math.abs(p.z - (0.17 - p.y * 0.7)) / 0.125 + 0.22 * Math.sin(p.y * 38 + p.z * 16), I = Math.max(mancha(p, 0.41, 0.14, 0.14, 0.1, 0.25), suave(1.2, 0.8, d) * suave(-0.16, -0.1, p.y), mancha(p, -0.13, 0.05, 0.085, 0.13, 0.25));
      const melo = suave(-0.08, 0.03, p.y) * tras * 0.75 + mancha(p, 0.5, -0.05, 0.1, 0.12) * 0.55;
      // lado derecho: capa caramelo en el hombro hasta el codo, hueco crema, bandas en el costado con una mancha más oscura, y anca crema
      const D = Math.max(mancha(p, 0.48, 0.01, 0.125, 0.18, 0.22), mancha(p, 0.27, 0.075, 0.062, 0.12, 0.25), mancha(p, 0.12, 0.05, 0.075, 0.12, 0.25), suave(0.07, 0.12, p.y) * tras * 0.85), osc = mancha(p, 0.1, 0.05, 0.07, 0.07);
      out.copy(C.blanco).lerp(C.crema, suave(-0.12, 0.02, p.y) * tras * 0.7 * (1 - iz));
      out.lerp(C.melo, Math.min(1, melo) * iz); out.lerp(C.parda, Math.max(I * iz, espina * 0.5) * 0.9); out.lerp(C.calida, D * 0.92 * (1 - iz)); out.lerp(C.topoOsc, osc * 0.6 * (1 - iz));
      out.lerp(C.topoOsc, suave(0.52, 0.85, q) * Math.max(I * 0.5 * iz, D * 0.55 * (1 - iz), espina * 0.4));
    },
    muslo(v, s, out) { const q = suave(0.52, 0.85, salpica(v, 1.5)); out.copy(C.blanco); if (s > 0) { const a = suave(0.0, 0.1, v.y + v.z * 0.3); out.lerp(C.parda, a * 0.85).lerp(C.topoOsc, a * q * 0.45); } else { const a = suave(0.06, 0.15, v.y + Math.sin(v.z * 30) * 0.02); out.lerp(C.crema, 0.55).lerp(C.calida, a * 0.8).lerp(C.topoOsc, a * q * 0.4); } },
    pata(y, out, atras, s, v) { out.copy(C.blanco); if (atras || !v) return; const b = Math.sin(v.x * 60 + v.z * 45) * 0.05, a = s > 0 ? suave(0.42, 0.2, y + b) * 0.6 : suave(0.56, 0.38, y + b) * 0.9; out.lerp(s > 0 ? C.melo : C.calida, a); if (s < 0) out.lerp(C.topoOsc, a * 0.45 * suave(0.2, 0.8, Math.sin(v.y * 60 + v.x * 50))); },
    cola(i, out, v) { const a = Math.atan2(v.y, v.x), f = Math.sin(i * 23 + a * 1.3) + 0.6 * Math.sin(i * 51 - a * 2); out.copy(C.parda).lerp(C.dorado, suave(0.06, 0.16, i) * suave(0.5, 0.36, i) * 0.8).lerp(C.negra, Math.max(suave(0.34, 0.5, i), suave(0.35, 0.8, f) * 0.75) * 0.95); out.lerp(C.corona, suave(0.045, 0.02, Math.abs(i - 0.6 - Math.sin(a) * 0.02)) * suave(-0.3, 0.5, Math.cos(a - 0.6)) * 0.8); },
  },
};

// ---------- pelo por capas ----------
const PELO = { capas: 10 };
const cap = { value: 10 };
function materialPelo(largo, denso) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
  m.onBeforeCompile = s => {
    s.uniforms.uLargo = { value: largo }; s.uniforms.uDenso = { value: denso }; s.uniforms.uN = cap;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float largo;uniform float uLargo;uniform float uN;varying float vCapa;varying vec3 vBase;')
      .replace('#include <begin_vertex>', `vCapa=float(gl_InstanceID+1)/uN;vBase=position;
        float L=uLargo*largo;vec3 transformed=position+normal*L*vCapa+vec3(0.,-.35,-.75)*L*vCapa;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float uDenso;varying float vCapa;varying vec3 vBase;
        float az(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 q=vBase*uDenso;q+=.55*sin(q.yzx*1.3+1.)+.3*sin(q.zxy*2.9);vec3 ce=floor(q);float h=.35+.65*az(ce);float r=length(fract(q)-.5);
        if(h<vCapa||r>.74*(1.-vCapa/h)+.12)discard;
        diffuseColor.rgb*=mix(.8,1.08,vCapa)*(.95+.1*az(ce+7.));`);
  };
  m.customProgramCacheKey = () => 'pelo';
  return m;
}
const matBase = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
const matPelo = { largo: materialPelo(0.027, 135), medio: materialPelo(0.02, 150), corto: materialPelo(0.012, 160) };
const pelosVivos = [];

function pieza(geo, pintar, mat) {
  const p = geo.attributes.position, c = new Float32Array(p.count * 3), l = new Float32Array(p.count), v = new V3(), k = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const largo = pintar(v, k);
    c[i * 3] = k.r; c[i * 3 + 1] = k.g; c[i * 3 + 2] = k.b; l[i] = largo === undefined ? 1 : largo;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); geo.setAttribute('largo', new THREE.BufferAttribute(l, 1));
  const g = new THREE.Group(), base = new THREE.Mesh(geo, matBase);
  base.castShadow = base.receiveShadow = true; g.add(base);
  if (mat) {
    const inst = new THREE.InstancedMesh(geo, mat, 14), I = new THREE.Matrix4();
    for (let i = 0; i < 14; i++) inst.setMatrixAt(i, I);
    inst.count = PELO.capas; inst.frustumCulled = false; inst.receiveShadow = true; g.add(inst); pelosVivos.push(inst);
  }
  return g;
}
function capasDePelo(n) { PELO.capas = n; cap.value = Math.max(1, n); for (const i of pelosVivos) { i.count = n; i.visible = n > 0; } }

function elipse(rx, ry, rz, a = 32, b = 24, deforma) {
  const g = new THREE.SphereGeometry(1, a, b), p = g.attributes.position, v = new V3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (deforma) deforma(v); p.setXYZ(i, v.x * rx, v.y * ry, v.z * rz); }
  g.computeVertexNormals();
  // costura del meridiano: iguala las normales del primer y último vértice de cada fila
  const n = g.attributes.normal;
  for (let j = 0; j <= b; j++) {
    const i0 = j * (a + 1), i1 = i0 + a, x = n.getX(i0) + n.getX(i1), y = n.getY(i0) + n.getY(i1), z = n.getZ(i0) + n.getZ(i1), L = Math.hypot(x, y, z) || 1;
    n.setXYZ(i0, x / L, y / L, z / L); n.setXYZ(i1, x / L, y / L, z / L);
  }
  return g;
}

// ---------- escultura: formas que se funden entre sí, como barro ----------
const eli = (p, x, y, z, a, b, c) => { const X = p.x - x, Y = p.y - y, Z = p.z - z, k0 = Math.hypot(X / a, Y / b, Z / c), k1 = Math.hypot(X / a / a, Y / b / b, Z / c / c); return k1 < 1e-6 ? -Math.min(a, b, c) : k0 * (k0 - 1) / k1; };
const une = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const quita = (a, b, k) => -une(-a, b, k);
function normalDe(f, p, n = new V3()) { const e = 0.003, q = new V3(); const d = (x, y, z) => f(q.set(p.x + x, p.y + y, p.z + z)); return n.set(d(e, 0, 0) - d(-e, 0, 0), d(0, e, 0) - d(0, -e, 0), d(0, 0, e) - d(0, 0, -e)).normalize(); }
// sale desde dentro (origen) en todas las direcciones hasta tocar la superficie
function esculpe(f, origen, a, b, lejos = 0.6) {
  const g = new THREE.SphereGeometry(1, a, b); g.rotateX(Math.PI / 2); const P = g.attributes.position, N = g.attributes.normal, d = new V3(), o = new V3(), q = new V3(), n = new V3();
  for (let i = 0; i < P.count; i++) { d.fromBufferAttribute(P, i).normalize(); origen(d, o); let t = 0; for (let k = 0; k < 40; k++) { const s = -f(q.copy(d).multiplyScalar(t).add(o)); if (s < 0.0004 || t > lejos) break; t += s * 0.85; } q.copy(d).multiplyScalar(t).add(o); normalDe(f, q, n); P.setXYZ(i, q.x, q.y, q.z); N.setXYZ(i, n.x, n.y, n.z); }
  return g;
}
const HR = [0.25, 0.2, 0.25];
const cabezaSDF = ({ m, ch, an }) => p => { const ax = Math.abs(p.x), q = { x: ax, y: p.y, z: p.z };
  let d = eli(p, 0, 0.035, -0.02, 0.215 * an, 0.18, 0.2); d = une(d, eli(q, 0.105 * m, -0.055, 0.045, 0.118 * m, 0.1, 0.12), 0.09); d = une(d, eli(p, 0, -0.01, 0.155, 0.05, 0.065, 0.085), 0.07);
  d = une(d, eli(p, 0, -0.075, 0.175, 0.078, 0.052, 0.07), 0.05); d = une(d, eli(q, 0.034, -0.082, 0.213, 0.042, 0.034, 0.036), 0.02); d = une(d, eli(p, 0, -0.128, 0.165, 0.045 * ch, 0.03, 0.048), 0.035);
  return quita(d, eli(q, 0.105, 0.022, 0.232, 0.052, 0.04, 0.045), 0.05); };

// ojo almendrado dibujado; abre: 0 cerrado … 1 abierto
function texturaOjo({ ojo: [claro, oscuro], pupila, redondo }, borde, abre, enfado) {
  const c = document.createElement('canvas'); c.width = c.height = 192; const x = c.getContext('2d'), cx = 96, cy = 98; x.lineCap = x.lineJoin = 'round';
  // la esquina de dentro (nariz) queda a la izquierda y más baja; la de fuera, a la derecha y más alta
  const A = redondo ? [24, 112] : [22, 118], B = redondo ? [170, 88] : [172, 82], sup = 98 - 78 * abre, inf = 100 + 60 * Math.min(1, abre * 1.1);
  const forma = () => { x.beginPath(); x.moveTo(...A); if (enfado) x.bezierCurveTo(62, 100 - 20 * abre, 128, sup + 2, ...B); else if (redondo) x.bezierCurveTo(34, sup - 8, 134, sup - 22, ...B); else x.bezierCurveTo(48, sup + 10, 118, sup - 16, ...B); if (redondo && !enfado) x.bezierCurveTo(172, inf + 12, 62, inf + 26, ...A); else x.bezierCurveTo(160, inf + 2, 74, inf + 12, ...A); x.closePath(); };
  if (abre < 0.1) { x.strokeStyle = borde; x.lineWidth = 9; x.beginPath(); x.moveTo(...A); x.quadraticCurveTo(92, 134, ...B); x.stroke(); }
  else {
    forma(); x.fillStyle = oscuro; x.fill(); x.save(); forma(); x.clip();
    const g = x.createRadialGradient(cx, cy + 16, 8, cx, cy, 92); g.addColorStop(0, claro); g.addColorStop(0.55, claro); g.addColorStop(0.86, oscuro); g.addColorStop(1, '#33425c'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, 92, 0, 7); x.fill();
    x.fillStyle = '#0c0a0d'; x.beginPath(); x.ellipse(cx, cy, pupila[0], pupila[1], 0, 0, 7); x.fill();
    const s = x.createLinearGradient(0, sup - 6, 0, sup + 44); s.addColorStop(0, 'rgba(10,6,14,.6)'); s.addColorStop(1, 'rgba(10,6,14,0)'); x.fillStyle = s; x.fillRect(0, 0, 192, 192);
    x.fillStyle = '#fff'; x.beginPath(); x.arc(cx - 18, cy - 17, 11, 0, 7); x.fill(); x.globalAlpha = 0.5; x.beginPath(); x.arc(cx + 20, cy + 24, 5, 0, 7); x.fill(); x.restore();
    forma(); x.strokeStyle = borde; x.lineWidth = 6.5; x.stroke(); x.beginPath(); x.moveTo(A[0] + 2, A[1]); x.lineTo(A[0] - 10, A[1] + 11); x.lineWidth = 7; x.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// parche que se ajusta a la cara
function parche(f, x, y, w, giro, s) {
  const g = new THREE.PlaneGeometry(w, w, 14, 14), p = g.attributes.position, u = g.attributes.uv, n0 = new V3(s * 0.42, 0.06, 0.9).normalize(), ex = new V3(0, 1, 0).cross(n0).normalize(), ey = n0.clone().cross(ex), q = new V3(), c = new V3(s * x, y, 0.16), n = new V3(), N = g.attributes.normal;
  for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), ca = Math.cos(giro * s), sa = Math.sin(giro * s); q.copy(c).addScaledVector(ex, a * ca - b * sa).addScaledVector(ey, a * sa + b * ca).addScaledVector(n0, 0.2); for (let k = 0; k < 30; k++) { const d = f(q); if (d < 0.0005) break; q.addScaledVector(n0, -d * 0.9); } normalDe(f, q, n); q.addScaledVector(n, 0.004); n.lerp(n0, 0.5).normalize(); p.setXYZ(i, q.x, q.y, q.z); N.setXYZ(i, n.x, n.y, n.z); if (s < 0) u.setX(i, 1 - u.getX(i)); }
  return g;
}
function oreja(s, F, id) {
  const G = new THREE.Group(), A = 16, B = 16, { alto, ancho, exp } = F.or, an = w => ancho * Math.pow(Math.max(0, 1 - w), exp) * (0.74 + 0.26 * suave(0, 0.25, w)) + 0.003, hondo = (u, w) => (1 - u * u) * an(w) * 0.6 * (1 - w * 0.4) + w * 0.012;
  const hoja = (dz, k, pinta) => { const g = new THREE.PlaneGeometry(1, 1, A, B), p = g.attributes.position, uw = []; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, w0 = 0.5 - p.getY(i), w = (1 - w0 * w0) * 0.9988; uw.push([w, Math.abs(u)]); p.setXYZ(i, u * an(w) * k + s * w * 0.03, w * alto * 1.08 * (0.9 + 0.1 * k) - 0.052, dz - hondo(u, w)); } g.computeVertexNormals(); let i = 0; return pieza(g, (q, c) => { pinta(c, ...uw[i++]); return 0; }, null); };
  const nc = new V3(s * 0.45, 0.85, 0.3), base = new THREE.Color(); PINTA[id].cabeza(nc, base); const ext = col(F.oreja[s < 0 ? 0 : 1]), ros = col(F.dentro), punta = F.punta ? col(F.punta) : ext;
  const at = hoja(-0.006, 1, (c, w) => c.copy(base).lerp(ext, F.tizne ? suave(0.1, 0.24, w) : suave(0.08, 0.5, w))), de = hoja(0, 0.985, (c, w, u) => { c.copy(ros).multiplyScalar(mezcla(0.68, 1.05, suave(0, 0.85, Math.max(u, w * 0.8)))).lerp(base, suave(0.25, 0.03, w) * 0.85).lerp(punta, suave(F.tizne ? 0.62 : 0.76, 0.95, Math.max(u, w * 0.98)) * 0.92); });
  const m1 = matBase.clone(); m1.side = THREE.BackSide; at.children[0].material = m1; const m2 = matBase.clone(); m2.side = THREE.FrontSide; de.children[0].material = m2; G.add(at, de);
  // pelitos de dentro: nacen en el lado de la frente y caen hacia fuera
  const v = [], az = i => { const q = Math.sin(i * 91.7 + s) * 4375.5; return q - Math.floor(q); };
  for (let i = 0; i < F.pelitos; i++) { const w = 0.05 + az(i) * 0.42, u = -s * (0.9 - az(i + 50) * 0.5), x = u * an(w) + s * w * 0.03, y = w * alto * 1.08 - 0.052, z = 0.004 - hondo(u, w), L = 0.6 + az(i + 90) * 0.6, a = 0.002; v.push(x, y - a, z, x, y + a, z, x + s * 0.042 * L, y + 0.075 * L, z + 0.008); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); g.computeVertexNormals(); G.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: F.pelos, roughness: 1, side: THREE.DoubleSide, emissive: F.pelos, emissiveIntensity: 0.12 }))); return G;
}
// pata con sus cuatro dedos
const pieSDF = p => { const q = { x: Math.abs(p.x), y: p.y, z: p.z }; let d = eli(p, 0, 0, -0.012, 0.05, 0.041, 0.062); d = une(d, eli(q, 0.0145, -0.005, 0.05, 0.0165, 0.029, 0.034), 0.012); return une(d, eli(q, 0.0405, -0.008, 0.032, 0.0165, 0.026, 0.033), 0.012); };
const pie3D = (P, atras) => pieza(esculpe(pieSDF, (d, o) => o.set(0, 0, 0.012), 40, 26, 0.2), (v, k) => { P.pata(1, k, atras); const ax = Math.abs(v.x), h = Math.max(suave(0.0045, 0.001, ax), suave(0.0045, 0.001, Math.abs(ax - 0.0285))) * suave(0.03, 0.055, v.z + ax * 0.4) * suave(-0.034, -0.02, v.y); k.multiplyScalar(1 - h * 0.5); return 0; }, null);
const POSE = { alto: 0.485, atras: -0.34 };

// collar y pañuelo: siguen la forma del cuello sea como sea el michi
function ropa(F, tr, cuerpo, yo) {
  const c0 = new V3(0, 0.1, 0.665), arr = new V3(0, 0.86, 0.5).normalize(), del = new V3(0, -0.5, 0.86).normalize(), lado = new V3(1, 0, 0), m = new THREE.MeshStandardMaterial({ color: F.ropaColor, roughness: 0.75, side: THREE.DoubleSide }), oro = new THREE.MeshStandardMaterial({ color: '#f0c04a', roughness: 0.25, metalness: 0.75 });
  const piel = (a, baja, sale) => { const d = del.clone().multiplyScalar(Math.cos(a)).addScaledVector(lado, Math.sin(a)), q = c0.clone().addScaledVector(arr, -baja), n = new V3(); q.addScaledVector(d, 0.4); for (let i = 0; i < 40; i++) { const e = tr(q); if (e < sale) break; q.addScaledVector(d, -(e - sale) * 0.8); } return q; };
  const pts = []; for (let i = 0; i < 28; i++) pts.push(piel(i / 28 * Math.PI * 2, 0, 0.026)); const G = new THREE.Group(); cuerpo.add(G); const pon = (g, mm, p) => { const o = new THREE.Mesh(g, mm); if (p) o.position.copy(p); o.castShadow = o.receiveShadow = true; G.add(o); return o; };
  pon(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 60, F.ropa === 'panuelo' ? 0.022 : 0.015, 10, true), m); const fr = piel(0, 0.012, 0.045);
  if (F.ropa === 'cascabel') { const b = pon(new THREE.SphereGeometry(0.036, 20, 16), oro, fr); const r = pon(new THREE.TorusGeometry(0.036, 0.005, 8, 24), oro, fr); r.rotation.x = 1.1; pon(new THREE.SphereGeometry(0.009, 8, 6), new THREE.MeshStandardMaterial({ color: '#3a2a20' }), fr.clone().addScaledVector(del, 0.033)); }
  if (F.ropa === 'panuelo') { const A = 14, B = 12, P = [], I = []; for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const v = j / B, u = (i / A * 2 - 1) * (1 - v), q = piel(u * 1.25, v * 0.2 + 0.004, 0.034 + 0.004 * Math.sin(u * 9 + v * 4)); P.push(q.x, q.y, q.z); } for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = j * (A + 1) + i; I.push(a, a + A + 1, a + 1, a + 1, a + A + 1, a + A + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); pon(g, m); const lu = new THREE.MeshStandardMaterial({ color: '#fff6e4', roughness: 0.9 }); for (const [u, v] of [[0, 0.62], [-0.4, 0.22], [0.4, 0.22], [0, 0.3], [-0.2, 0.44], [0.2, 0.44]]) { const o = pon(new THREE.SphereGeometry(0.011, 10, 8), lu, piel(u * 1.1, v * 0.2, 0.038)); o.scale.setScalar(1); } }
  if (F.ropa === 'pajarita') { const X = new THREE.Group(); X.position.copy(fr); X.rotation.x = 0.5; G.add(X); for (const s of [-1, 1]) { const g = new THREE.SphereGeometry(0.05, 18, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 0.05, k = 0.3 + x * 9; p.setXYZ(i, s * x, p.getY(i) * k, p.getZ(i) * 0.42); } if (s < 0) { const q = g.index.array; for (let i = 0; i < q.length; i += 3) [q[i], q[i + 1]] = [q[i + 1], q[i]]; } g.computeVertexNormals(); const o = new THREE.Mesh(g, m); o.castShadow = true; X.add(o); } X.add(new THREE.Mesh(new THREE.SphereGeometry(0.019, 14, 10), m)); }
}
function flor(F, cab) { const G = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: F.ropaColor, roughness: 0.8 }); G.position.set(0.13, 0.185, 0.085); G.rotation.set(-0.55, 0.5, 0); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, p = new THREE.Mesh(new THREE.SphereGeometry(0.034, 14, 10), m); p.scale.set(1, 1, 0.45); p.position.set(Math.cos(a) * 0.036, Math.sin(a) * 0.036, 0); p.castShadow = true; G.add(p); } const c = new THREE.Mesh(new THREE.SphereGeometry(0.023, 14, 10), new THREE.MeshStandardMaterial({ color: '#f7d05a', roughness: 0.7 })); c.position.z = 0.012; G.add(c); cab.add(G); }

class GatoVisto {
  constructor(id) {
    const F = this.F = FICHAS[id], P = PINTA[id]; this.id = id; const liso = (c, r = 0.6) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
    const raiz = this.raiz = new THREE.Group(), inclina = this.inclina = new THREE.Group(), cuerpo = this.cuerpo = new THREE.Group(); raiz.add(inclina); inclina.add(cuerpo); this.K = F.tam * 1.45; inclina.scale.setScalar(this.K); cuerpo.position.set(0, POSE.alto, POSE.atras);
    const G = F.gordo;
    // tronco: ancas, barriga, pecho y cuello
    const tr = p => { let d = eli(p, 0, 0, -0.02, 0.15 * G, 0.155 + (F.panza || 0) * 0.5, 0.17 + (F.panza || 0) * 0.3); d = une(d, eli(p, 0, -0.025 - (F.panza || 0), F.panza ? 0.185 : 0.25, 0.145 * G, 0.15 * (1 + (G - 1) * (F.panza ? 0.47 : 1.1)), 0.25), 0.12); d = une(d, eli(p, 0, 0.0, 0.52, 0.135 * (0.6 + 0.4 * G), 0.17, 0.17), 0.12); return une(d, eli(p, 0, 0.125, 0.665, 0.108 * F.cuello, 0.13, 0.12 * F.cuello), 0.12); };
    cuerpo.add(pieza(esculpe(tr, (d, o) => o.set(0, d.z > 0.4 ? (d.z - 0.4) * 0.1 : 0, 0.28 + d.z * 0.3), globalThis.FINO ? 110 : 60, globalThis.FINO ? 84 : 44), (v, k) => { P.cuerpo(v, k); return v.z > 0.42 && v.y < 0.12 ? 1.2 : 1; }, matPelo.largo));
    if (F.ropa && F.ropa !== 'nada' && F.ropa !== 'flor') ropa(F, tr, cuerpo, this);
    // cabeza
    const cab = this.cabeza = new THREE.Group(); cab.position.set(0, 0.225, 0.745); cab.scale.setScalar(1.2); cuerpo.add(cab); const sdf = cabezaSDF(F.cab), n = new V3();
    cab.add(pieza(esculpe(sdf, (d, o) => o.set(0, -0.02, 0.03), globalThis.FINO ? 190 : 92, globalThis.FINO ? 150 : 70), (v, k) => { n.set(v.x / HR[0], v.y / HR[1], v.z / HR[2]); P.cabeza(n, k); const oj = Math.hypot(Math.abs(v.x) - 0.1, v.y - 0.02); return v.z > 0.1 ? Math.min(0.5, suave(0.05, 0.1, oj) * 0.5) * (v.z > 0.2 ? 0.5 : 1) : 1; }, matPelo.medio));
    // ojos dibujados: abierto, entornado, enfadado y cerrado
    const borde = F.borde, ab = F.abre;
    const ojos = f => ({ a: texturaOjo(f, borde, ab), f: texturaOjo(f, borde, 0.62, 1), c: texturaOjo(f, borde, 0) }); this.tex = [ojos(F)]; if (F.ojo2) this.tex.push(ojos({ ...F, ojo: F.ojo2 }));
    this.matOjo = this.tex.map(x => new THREE.MeshStandardMaterial({ map: x.a, emissiveMap: x.a, emissive: '#fff', emissiveIntensity: 0.14, roughness: 0.85, transparent: true, depthWrite: false })); this.ojoAct = 'a';
    for (const s of [-1, 1]) { const o = new THREE.Mesh(parche(sdf, ...F.ojoP, s), this.matOjo[s > 0 && F.ojo2 ? 1 : 0]); o.renderOrder = 1; cab.add(o); }
    // nariz, boca y bigotes
    const nz = pieza(elipse(0.022 * F.naso, 0.0157 * F.naso, 0.014, 24, 16, v => { v.x *= 0.5 + 0.5 * suave(-0.9, 0.5, v.y); }), (v, k) => { k.set(F.nariz); if (F.dosOrejas) k.lerp(C.negra, suave(0.0045, 0.0095, Math.abs(v.x + 0.001)) * 0.92); return 0; }, null); nz.position.set(0, -0.05, 0.249); cab.add(nz);
    const li = liso(F.linea, 0.9); this.boquita = new THREE.Group(); cab.add(this.boquita);
    const tubo = (a, b, c2, r) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new V3(...a), new V3(...b), new V3(...c2)), 10, r, 5), li);
    this.boquita.add(tubo([0, -0.062, 0.252], [0, -0.07, 0.254], [0, -0.084, 0.25], 0.0028)); for (const s of [-1, 1]) this.boquita.add(tubo([0, -0.084, 0.25], [s * 0.024, -0.111, 0.25], [s * 0.054, -0.087, 0.236], 0.0028));
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const L = (0.2 + (i % 2) * 0.05) * F.bigote, y0 = -0.07 - i * 0.009, w = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new V3(s * 0.055, y0, 0.228), new V3(s * (0.055 + L * 0.55), y0 + 0.035 - i * 0.018, 0.25), new V3(s * (0.055 + L), y0 + 0.01 - i * 0.03, 0.19)), 8, 0.0011, 4), new THREE.MeshBasicMaterial({ color: '#fffaf0', transparent: true, opacity: 0.8 })); cab.add(w); }
    const bo = this.boca = new THREE.Group(); bo.position.set(0, -0.115, 0.205); cab.add(bo); bo.add(new THREE.Mesh(elipse(0.052, 0.052, 0.035, 20, 14), liso('#5d1f26', 0.7)));
    const la = new THREE.Mesh(new THREE.TorusGeometry(0.051, 0.006, 8, 24), liso(F.labio, 0.6)); la.position.z = 0.014; bo.add(la); const le = new THREE.Mesh(elipse(0.03, 0.026, 0.014, 14, 10), liso('#e58b90', 0.45)); le.position.set(0, -0.02, 0.027); bo.add(le);
    for (const s of [-1, 1]) for (const a of [1, -1]) { const d = new THREE.Mesh(new THREE.ConeGeometry(0.0055, a > 0 ? 0.027 : 0.019, 8), liso('#fffdf4', 0.3)); d.position.set(s * 0.024, a * 0.034, 0.03); if (a > 0) d.rotation.z = Math.PI; bo.add(d); } bo.visible = false;
    if (F.ropa === 'flor') flor(F, cab);
    // orejas
    this.orejas = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * F.or.x, F.or.y, 0.0); cab.add(e); const oj = oreja(s, F, id); e.add(oj); this.orejas.push({ e, s }); }
    // patas delanteras
    this.patas = []; const LP = this.LP = 0.4;
    for (const s of [-1, 1]) {
      const g = new THREE.Group(); g.position.set(s * 0.092 * (0.72 + 0.28 * G), -0.06, 0.54); cuerpo.add(g); const geo = new THREE.CapsuleGeometry(1, 1, 10, 18), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const y = p.getY(i), w = Math.min(1, Math.max(0, (1.5 - y) / 3)), r = mezcla(0.074, 0.052, suave(0, 0.75, w)); p.setXYZ(i, p.getX(i) * r * (F.grosor || 1), 0.05 - w * (LP + 0.055), p.getZ(i) * r * 1.08 * (F.grosor || 1)); } geo.computeVertexNormals();
      g.add(pieza(geo, (v, k) => { P.pata(-v.y / LP, k, 0, s, v); return 1; }, matPelo.corto)); const pie = pie3D(P, 0); pie.position.set(0, -LP + 0.004, 0.02); g.add(pie); this.patas.push({ g, pie, s, atras: 0 });
    }
    // patas traseras: muslo, caña y pie
    for (const s of [-1, 1]) {
      const g = new THREE.Group(); g.position.set(s * 0.098 * G, -0.02, 0); g.scale.setScalar(0.885); cuerpo.add(g); const mu = pieza(elipse(0.094 * (F.grosor || 1), 0.178, 0.148 * (F.grosor || 1), 26, 20, v => { v.z += (v.y < 0 ? v.y * -0.25 : 0); }), (v, k) => { P.muslo(v, s, k); return 1; }, matPelo.medio); mu.position.set(s * 0.015, -0.1, 0.02); g.add(mu);
      const c = new THREE.Group(); c.position.set(0, -0.235, 0.07); g.add(c); const ca = new THREE.CapsuleGeometry(0.054, 0.18, 10, 18); ca.translate(0, -0.085, 0); const cm = pieza(ca, (v, k) => { P.pata(0.35 - v.y * 2, k, 1); return 1; }, matPelo.corto); cm.rotation.x = 0.55; c.add(cm);
      const t = new THREE.Group(); t.position.set(0, -0.165, -0.105); c.add(t); const tm = new THREE.CapsuleGeometry(0.048, 0.1, 10, 18); tm.translate(0, -0.045, 0); const tp = pieza(tm, (v, k) => { P.pata(0.9, k, 1); return 1; }, matPelo.corto); tp.rotation.x = -0.25; t.add(tp); const pie = pie3D(P, 1); pie.position.set(0, -0.125, 0.05); t.add(pie); this.patas.push({ g, c, t, pie, s, atras: 1 });
    }
    // cola
    this.cola = []; let padre = cuerpo; const N = 10; for (let i = 0; i < N; i++) { const g = new THREE.Group(); g.position.set(0, i ? 0 : 0.07, i ? -0.082 : -0.15); padre.add(g); const r = mezcla(0.05, 0.038, i / N) * (F.cola ? 1 + (F.cola - 1) * suave(0, 0.35, i / N) : 1), geo = new THREE.CapsuleGeometry(r, 0.08, 6, 14); geo.rotateX(Math.PI / 2); geo.translate(0, 0, -0.04); g.add(pieza(geo, (v, k) => { P.cola((i + 0.5 - v.z * 5) / N, k, v); return 1.1; }, F.cola > 1.2 ? matPelo.largo : matPelo.medio)); this.cola.push(g); padre = g; }
    this.fase = Math.random() * 6; this.parp = 1 + Math.random() * 3; this.guino = 0; this.bocaA = 0; this.sent = 0; this.tumb = 0;
  }
  suelta() { this.raiz.removeFromParent(); this.raiz.traverse(o => { if (!o.isMesh) return; o.geometry.dispose(); const i = pelosVivos.indexOf(o); if (i >= 0) pelosVivos.splice(i, 1); if (o.isInstancedMesh) o.dispose(); }); for (const x of this.tex) for (const k in x) x[k].dispose(); }
  anima(g, dt, t) {
    const F = this.F, v = Math.hypot(g.vx, g.vz), r = this.raiz, K = this.K; r.position.set(g.x, g.y, g.z); let dy = g.dir - r.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); r.rotation.y += dy * (1 - Math.exp(-18 * dt));
    this.sent = acerca(this.sent, g.pose === 'sentado' ? 1 : 0, 9, dt); this.tumb = acerca(this.tumb, g.pose === 'tumbado' ? 1 : 0, 6, dt); const S = this.sent, D = this.tumb, corre = g.suelo && !g.stun ? Math.min(1, v / 5) : 0; this.fase += dt * (4.5 + v * 2.2) * (corre > 0.05 ? 1 : 0.2); const f = this.fase, aire = g.suelo ? 0 : 1, m = this.inclina;
    let px = 0, pz = 0; if (g.suelo && g.pend) { const a = r.rotation.y; px = g.pend * Math.cos(a) * (1 - S * 0.55); pz = -g.pend * Math.sin(a) * (1 - S * 0.5); } m.rotation.x = acerca(m.rotation.x, px, 14, dt); m.rotation.z = acerca(m.rotation.z, pz, 14, dt);
    const atk = g.atkT >= 0 ? g.atkT / 0.34 : -1, zar = atk >= 0 ? Math.sin(Math.min(1, atk) * Math.PI) : 0, grita = g.esp === 'queja' || g.maulla > 0;
    let bx = Math.sin(f * 2 + 0.6) * 0.1 * corre + aire * (g.vy > 0 ? -0.35 : 0.2) - zar * 0.5, bz = 0, cy = POSE.alto + Math.abs(Math.sin(f)) * 0.045 * corre + Math.sin(t * 2 + this.parp * 0) * 0.004;
    if (g.esp === 'prepara') { bx = 0.14; cy -= 0.1; } if (g.esp === 'embiste') bx = 0.16; if (g.esp === 'abraza') { bx = -0.95; cy -= 0.12; } if (g.esp === 'queja') bx = -0.35; if (g.esp === 'come') { bx = 0.2; cy -= 0.12; } if (g.esp === 'rasca') { bx = -0.98; cy -= 0.1; }
    bx = mezcla(bx, -0.74, S); cy = mezcla(cy, 0.19, S); bx = mezcla(bx, -0.03, D); cy = mezcla(cy, 0.185 + Math.sin(t * 1.7) * 0.006, D); if (g.stun > 0 && !g.preso) { bz = Math.sin(t * 24) * 0.25; if (aire) bx += t * 9 % 6.283; }
    const c = this.cuerpo; c.rotation.x = g.stun > 0 && aire ? bx : acerca(c.rotation.x % 6.283, bx, 20, dt); c.rotation.z = acerca(c.rotation.z, bz, 20, dt); c.position.y = acerca(c.position.y, cy, 20, dt); c.position.z = acerca(c.position.z, POSE.atras + zar * 0.14 + S * 0.06, 22, dt); const est = g.aplasta || 0; m.scale.set(K * (1 + est * 0.25), K * (1 - est * 0.35), K * (1 + est * 0.25));
    const rx = c.rotation.x, apoya = g.suelo && !(g.stun > 0), hombro = c.position.y - 0.54 * Math.sin(rx) - 0.06 * Math.cos(rx);
    for (const p of this.patas) {
      const ph = f + (p.s > 0 ? 0.5 : 0) + (p.atras ? 2.6 : 0), paso = Math.sin(ph) * 0.75 * corre;
      if (!p.atras) { let x = paso - (apoya ? rx : rx * 0.4), z = 0, L = apoya ? Math.min(1.45, Math.max(0.62, (hombro - 0.035) / this.LP)) : 1; if (aire) x = -0.9; if (atk >= 0 && (p.s > 0 ? 1 : 0) === g.mano) { x = mezcla(-2.5, -0.9, suave(0.2, 0.75, atk)); z = p.s * mezcla(0.9, -0.8, suave(0.2, 0.75, atk)); L = 1.15; } if (g.esp === 'abraza' || g.esp === 'busca') { x = -1.5; L = 1.1; z = -p.s * 0.1; } if (g.esp === 'rasca') { x = -1.75 + Math.sin(t * 15 + p.s * 1.57) * 0.42; L = 1.12; z = 0; } if (g.esp === 'come') L = Math.max(0.62, L); if (D > 0.01) { x = mezcla(x, -1.5, D); L = mezcla(L, 0.72, D); } p.g.rotation.x = acerca(p.g.rotation.x, x, 30, dt); p.g.rotation.z = acerca(p.g.rotation.z, z, 30, dt); p.g.scale.y = acerca(p.g.scale.y, L, 25, dt); p.pie.scale.y = 1 / p.g.scale.y; p.pie.rotation.x = -(p.g.rotation.x + rx) * (apoya && atk < 0 ? 1 : 0.2); }
      else { let x = paso - (apoya ? rx : 0) + (aire ? 0.9 : 0), k = corre * Math.max(0, Math.sin(ph + 1.4)) * 0.6 + (aire ? 0.3 : 0), q = 0; const Q = Math.max(S, D); x = mezcla(x, -rx - 1.1, Q); k = mezcla(k, 1.36, Q); q = mezcla(-k * 0.5, -1.36, Q); p.pie.rotation.x = acerca(p.pie.rotation.x, Q * 1.1, 28, dt); p.g.rotation.x = acerca(p.g.rotation.x, x, 28, dt); p.c.rotation.x = acerca(p.c.rotation.x, k, 28, dt); p.t.rotation.x = acerca(p.t.rotation.x, q, 28, dt); p.g.rotation.z = p.s * Q * 0.12; }
    }
    const tenso = g.esp && g.esp !== 'rasca' && g.esp !== 'come' && g.esp !== 'abraza'; const h = this.cabeza, hx = -rx * (g.stun > 0 ? 0 : 0.92) - (grita ? 0.3 : 0) + (g.esp === 'embiste' || g.esp === 'prepara' ? 0.6 : 0) + (g.esp === 'come' ? 0.95 + Math.sin(t * 11) * 0.12 : 0) + D * (g.duerme ? 0.3 : 0) + Math.sin(t * 1.3) * 0.02; h.rotation.x = acerca(h.rotation.x, hx, 18, dt); h.rotation.y = acerca(h.rotation.y, g.mira || 0, 8, dt); h.rotation.z = acerca(h.rotation.z, g.stun > 0 ? Math.sin(t * 18) * 0.3 : (g.ladea || 0), 10, dt);
    this.bocaA = acerca(this.bocaA, grita ? 1 : g.stun > 0 ? 0.5 : 0, 24, dt); const b = this.bocaA; this.boca.visible = b > 0.06; this.boca.scale.set(0.6 + b * 0.5, Math.max(0.05, b * 1.1), 0.8 + b * 0.35); this.boca.position.y = -0.095 - b * 0.022; this.boquita.visible = b < 0.3;
    this.parp -= dt; if (this.parp < 0) { this.parp = 2 + Math.random() * 3.6; this.guino = 0.12; } this.guino -= dt;
    let o = 'a'; if (g.stun > 0 || this.guino > 0 || g.esp === 'abraza') o = 'c'; else if (g.duerme) o = 'c'; else if (atk >= 0 || tenso || g.pose === 'enfadado') o = 'f'; if (o !== this.ojoAct) { this.ojoAct = o; this.matOjo.forEach((m, i) => { m.map = m.emissiveMap = this.tex[i][o]; }); }
    for (const q of this.orejas) { const tum = g.stun > 0 || tenso || atk >= 0 || g.pose === 'enfadado' ? 1 : this.F.queja * 0.5; q.e.rotation.set(-0.1 - tum * 0.35, q.s * (0.35 + tum * 0.3), -q.s * (this.F.or.abre + tum * 0.3) + Math.sin(t * 2.7 + q.s * 2) * 0.02); }
    this.cola.forEach((s, i) => { const er = g.stun > 0 || tenso ? 1 : 0, w = Math.sin(t * (1.8 + corre * 4 + er * 6) - i * 0.5) * (0.09 + 0.02 * i), up = i === 0 ? mezcla(0.45, D > 0.5 ? -0.05 : 0.8, Math.max(S, D)) + aire * 0.3 : i < 5 ? 0.2 * (1 - Math.max(S, D)) : -0.2 * (1 - Math.max(S, D)); s.rotation.x = acerca(s.rotation.x, up, 10, dt); s.rotation.y = mezcla(w, i ? 0.33 + w * 0.25 : 0.75, Math.max(S, D)); });
  }
}
