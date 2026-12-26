// Hacer una hornada en tres pasos: amasar con las patas, rellenar de un zarpazo y sacarla cuando levanta las orejas.
'use strict';
const Hornada = (() => {
  const caja = document.getElementById('horn'), cv = document.getElementById('hc'), q = cv.getContext('2d'), tit = document.getElementById('ht'), sub = document.getElementById('hs');
  const SABOR = { v: { n: 'valiente', c: '#f0943e', c2: '#d4742a' }, a: { n: 'alegre', c: '#ef6f86', c2: '#cf4d68' } };
  let fase = '', t = 0, tf = 0, F = null, fin = null, pts = 0, golpes = 0, aplasta = [0, 0], masa = 0, tipo = '', cae = null, fallos = 0, pico = 2, txt = '', txtT = 0, bola = 0, chis = [], corto = 0, final = null;
  const PASO = 0.62, N = 8, W = 640, H = 440;
  const di = (a, b) => { tit.textContent = a; sub.textContent = b; }, dice = (x, c = '#ffe08a') => { txt = [x, c]; txtT = 0.8; };
  function abre(ficha, listo) { F = ficha; fin = listo; fase = 'amasa'; t = tf = 0; pts = golpes = 0; aplasta = [0, 0]; masa = 0; tipo = ''; cae = null; fallos = 0; pico = 2 + Math.random() * 1.1; corto = 0; final = null; chis = []; txtT = 0; caja.classList.remove('oculto'); di('Amasa', 'Toca el lado que brilla, una pata y luego la otra'); }
  function cierra() { fase = ''; caja.classList.add('oculto'); }
  const lado = () => golpes % 2, momento = () => 0.7 + golpes * PASO; // cuándo toca el siguiente golpe
  function pulsa(l) { // l: 0 izquierda, 1 derecha
    if (!fase || tf < 0.25) return;
    if (fase === 'amasa') { const e = Math.abs(t - momento()); aplasta[l] = 1; Son.toc(0.5); if (l !== lado()) { dice('La otra pata', '#ffd2c4'); return; } if (t < momento() - 0.34) return; pts += e < 0.14 ? 1 : e < 0.3 ? 0.6 : 0.3; if (e < 0.14) dice(['¡Prr!', '¡Miau!', '¡Eso!'][golpes % 3]); golpes++; t = momento() - PASO; masa = golpes / N; for (let i = 0; i < 5; i++) chis.push({ x: W / 2 + (l ? 80 : -80), y: 270, vx: (Math.random() - 0.5) * 260, vy: -120 - Math.random() * 140, t: 0.6, c: '#fff7e6' }); if (golpes >= N) { fase = 'rellena'; tf = 0; di('Rellena', 'Tira un tarro cuando la masa pase por debajo'); Son.logro(); } }
    else if (fase === 'rellena') { if (cae) return; cae = { l, y: 128, k: l ? 'a' : 'v' }; Son.zas(); }
    else if (fase === 'hornea') { if (final) return; const e = tf - pico; let n = e < -0.45 ? 0 : e < 0 ? 0.5 : e < 0.75 ? 1 : e < 1.4 ? 0.5 : 0; final = { n, m: e < -0.1 ? 'Un poco pronto' : e < 0.75 ? '¡Perfecto!' : 'Algo tostado' }; dice(final.m, n === 1 ? '#8ff0c4' : '#ffd2c4'); corto = 1.1; Son.come(); }
  }
  const bx = () => W / 2 + Math.sin(tf * 1.75) * 205;
  function paso(dt) {
    if (!fase) return; t += dt; tf += dt; txtT -= dt; for (const i of [0, 1]) aplasta[i] = Math.max(0, aplasta[i] - dt * 4.5); for (const c of chis) { c.t -= dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 700 * dt; } chis = chis.filter(c => c.t > 0);
    if (fase === 'amasa' && t > momento() + 0.55) t = momento() - 0.5; // espera: el ritmo vuelve a empezar, nadie falla
    if (cae) { cae.y += dt * 620; if (cae.y > 292) { const X = cae.l ? 450 : 190; if (Math.abs(bx() - X) < 86) { tipo = cae.k; pts += fallos ? 1.5 : 3; dice('Relleno ' + SABOR[tipo].n, SABOR[tipo].c); Son.logro(); fase = 'hornea'; tf = 0; di('Al horno', 'Sácalo justo cuando levante las orejas'); } else { fallos++; dice('¡Casi! Prueba otra vez', '#ffd2c4'); Son.pum(0.3); for (let i = 0; i < 9; i++) chis.push({ x: X, y: 330, vx: (Math.random() - 0.5) * 300, vy: -Math.random() * 200, t: 0.6, c: SABOR[cae.k].c }); } cae = null; } }
    if (final && (corto -= dt) <= 0) { const v = pts / N * 0 + Math.min(1, (pts - (fallos ? 1.5 : 3)) / N) * 0.4 + (fallos ? 0.12 : 0.25) + final.n * 0.35, q3 = v > 0.8 ? 3 : v > 0.5 ? 2 : 1, f = fin, k = tipo; cierra(); f({ t: k, q: q3 }); return; }
    pinta();
  }
  const elip = (x, y, a, b, c, r = 0) => { q.fillStyle = c; q.beginPath(); q.ellipse(x, y, a, b, r, 0, 7); q.fill(); };
  function pata(x, y, k, c) { q.save(); q.translate(x, y + k * 46); q.fillStyle = c; q.beginPath(); q.roundRect(-40, 0, 80, 260, 40); q.fill(); elip(0, 6, 50, 38, c); q.strokeStyle = '#2b1d3340'; q.lineWidth = 4; q.lineCap = 'round'; for (const a of [-17, 17]) { q.beginPath(); q.moveTo(a, -26); q.lineTo(a * 1.05, -4); q.stroke(); } q.restore(); }
  function bolla(x, y, a, b, c, ore, sab) { if (ore > 0) for (const s of [-1, 1]) { q.fillStyle = c; q.beginPath(); q.moveTo(x + s * a * 0.72, y - b * 0.5); q.lineTo(x + s * a * 0.62, y - b * 0.75 - ore * 62); q.lineTo(x + s * a * 0.16, y - b * 0.88); q.fill(); } elip(x, y, a, b, c); elip(x - a * 0.25, y - b * 0.4, a * 0.4, b * 0.22, '#ffffff66'); if (sab) elip(x, y - b * 0.25, a * 0.3, b * 0.24, sab); }
  function pinta() {
    q.clearRect(0, 0, W, H); const g = q.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffdca6'); g.addColorStop(1, '#f4b77a'); q.fillStyle = g; q.fillRect(0, 0, W, H); q.fillStyle = '#b97c4a'; q.fillRect(0, 300, W, 140); q.fillStyle = '#c98d58'; q.fillRect(0, 300, W, 12); const c = F.pata || F.pelos || '#fff';
    if (fase === 'amasa') {
      const l = lado(), e = momento() - t, cerca = Math.max(0, 1 - Math.abs(e) / 0.5); for (const i of [0, 1]) { const X = i ? 480 : 160, on = i === l; q.strokeStyle = on ? '#fff' : '#ffffff55'; q.lineWidth = 7; q.beginPath(); q.arc(X, 130, 46, 0, 7); q.stroke(); if (on) { elip(X, 130, 46 * cerca, 46 * cerca, '#ffe08a'); q.strokeStyle = '#d2643d'; q.lineWidth = 6; q.beginPath(); q.arc(X, 130, 46 + Math.max(0, e) * 95, 0, 7); q.stroke(); } q.fillStyle = '#6b4028'; q.font = '400 34px "Lilita One",sans-serif'; q.textAlign = 'center'; q.fillText(i ? '›' : '‹', X, 142); }
      const s = 1 + masa * 0.22; bolla(W / 2 + (aplasta[1] - aplasta[0]) * 14, 292, 118 * s + (aplasta[0] + aplasta[1]) * 16, 74 - (aplasta[0] + aplasta[1]) * 18, '#fbe8c4', 0); pata(250, 262 - (l === 0 ? cerca * 22 : 0), aplasta[0], c); pata(390, 262 - (l === 1 ? cerca * 22 : 0), aplasta[1], c); q.fillStyle = '#ffffff70'; q.beginPath(); q.roundRect(170, 24, 300, 16, 8); q.fill(); q.fillStyle = '#d2643d'; q.beginPath(); q.roundRect(170, 24, Math.max(16, 300 * masa), 16, 8); q.fill();
    } else if (fase === 'rellena') {
      q.fillStyle = '#8a5a34'; q.fillRect(80, 128, 480, 16); for (const [X, k] of [[190, 'v'], [450, 'a']]) { const S = SABOR[k]; if (!(cae && cae.k === k)) { q.fillStyle = S.c; q.beginPath(); q.roundRect(X - 36, 52, 72, 76, 14); q.fill(); q.fillStyle = '#6b4028'; q.beginPath(); q.roundRect(X - 40, 42, 80, 18, 8); q.fill(); } q.fillStyle = '#6b4028'; q.font = '400 27px "Lilita One",sans-serif'; q.textAlign = 'center'; q.fillText(S.n, X, 174); q.setLineDash([6, 12]); q.strokeStyle = '#ffffffaa'; q.lineWidth = 4; q.beginPath(); q.moveTo(X, 186); q.lineTo(X, 262); q.stroke(); q.setLineDash([]); }
      bolla(bx(), 300, 104, 58, '#fbe8c4', 0); elip(bx(), 278, 40, 17, '#e9cf9f'); if (cae) elip(cae.l ? 450 : 190, cae.y, 24, 24, SABOR[cae.k].c); const v = cae ? cae.l : (bx() > W / 2 ? 1 : 0); pata(v ? 560 : 80, 300 - (cae ? 120 : 0), 0, c);
    } else {
      q.fillStyle = '#c56f4c'; q.beginPath(); q.roundRect(110, 26, 420, 330, [190, 190, 20, 20]); q.fill(); q.fillStyle = '#3d1c18'; q.beginPath(); q.roundRect(160, 84, 320, 250, [150, 150, 10, 10]); q.fill(); for (let i = 0; i < 7; i++) { const h = 34 + Math.sin(tf * 7 + i * 1.7) * 12; q.fillStyle = i % 2 ? '#ffb04a' : '#ff7a3a'; q.beginPath(); q.moveTo(182 + i * 40, 334); q.quadraticCurveTo(202 + i * 40, 334 - h * 2, 222 + i * 40, 334); q.fill(); }
      const k = Math.min(1, tf / pico), o = tf < pico ? Math.max(0, (tf - pico + 0.5) / 0.5) * 0.45 : 1, tos = Math.max(0, Math.min(1, (tf - pico - 0.7) / 0.9)), m = new THREE.Color('#fbe8c4').lerp(new THREE.Color('#e2a452'), k * 0.8).lerp(new THREE.Color('#6e4325'), tos); const tt = tf > pico && !final ? Math.sin(tf * 40) * 3 : 0; bolla(320 + tt, 286 - k * 10 - (final ? (1.1 - corto) * 60 : 0), 84 + k * 22, 40 + k * 26, '#' + m.getHexString(), o, SABOR[tipo].c); if (tf > pico && !final && tf < pico + 0.75) { q.fillStyle = '#fff'; q.font = '400 46px "Lilita One",sans-serif'; q.textAlign = 'center'; q.fillText('¡Ya!', 320, 70); }
      pata(320, 392 - (final ? 60 : 0), 0, c);
    }
    for (const s of chis) { q.globalAlpha = Math.min(1, s.t * 3); elip(s.x, s.y, 7, 7, s.c); } q.globalAlpha = 1; if (txtT > 0) { q.font = '400 46px "Lilita One",sans-serif'; q.textAlign = 'center'; q.lineJoin = 'round'; q.lineWidth = 11; q.strokeStyle = '#2b1d33'; const y = 226 - (0.8 - txtT) * 34; q.strokeText(txt[0], W / 2, y); q.fillStyle = txt[1]; q.fillText(txt[0], W / 2, y); }
  }
  cv.addEventListener('pointerdown', e => { e.preventDefault(); const r = cv.getBoundingClientRect(); pulsa(e.clientX > r.left + r.width / 2 ? 1 : 0); });
  return { abre, cierra, pulsa, paso, SABOR, get abierta() { return !!fase; }, get estado() { return { fase, t, tf, golpes, lado: lado(), momento: momento(), pico, bx: bx(), final }; } };
})();
