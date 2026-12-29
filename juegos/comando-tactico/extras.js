'use strict';
/* Herramientas y enemigos inspirados en el Commandos original:
   pala y radio señuelo (Lince), uniformes robados (Lince y Sombra), jeringa (Sombra), granada y mina (Chispa), arpón (Marea),
   tanque manejable con cañón (Rueda), tanques enemigos que patrullan, soldados con lanzallamas,
   guardias que corren a tocar la sirena y el cono de un solo guardia. */

Object.assign(ICON, {
  pala: 'M17 2l5 5M19.5 4.5L12 12M9 9l6 6-3 3c-2 2-5 2-7 0s-2-5 0-7z',
  radio: 'M4 9h16v11H4zM7 9l10-5M7 13h6M7 16h6M16.5 13a1.8 1.8 0 1 0 .1 0',
  uniforme: 'M8 3l4 3 4-3 5 3-2 5h-3v10H7V11H4L2 6zM12 6v15',
  jeringa: 'M17 2l5 5M19.5 4.5l-8 8M14 5l5 5M12 7l5 5-8 8H5v-4zM5 19l-3 3',
  granada: 'M12 8.5a6 6 0 1 0 .1 0M10 8.5V5h4v3.5M14 5l3-2M7 14h10M12 10v8',
  trampa: 'M3 18h18M5.5 18a6.5 4 0 0 1 13 0M12 10V6M8.5 11L6 8.5M15.5 11L18 8.5',
  arpon: 'M3 21L18 6M14 3h7v7M18 6l-4-3M18 6l3 4M6 15l3 3',
  canon: 'M2 15h10l2-3h8M5 15v4h9v-4M9 12V8h5v4M14 10H2',
  ojo: 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zM12 9.5a2.5 2.5 0 1 0 .1 0M12 1v3M12 20v3M1 12h2M21 12h2'
});
Object.assign(ANAME, { pala: 'Pala', radio: 'Radio', uniforme: 'Uniforme', jeringa: 'Jeringa', granada: 'Granada', trampa: 'Mina', arpon: 'Arpón', canon: 'Cañón' });
Object.assign(AHELP, {
  radio: 'Toca el suelo: Lince deja la radio allí. Después, el botón Encender la hace sonar y los guardias van a ver qué pasa.',
  uniforme: 'Toca el cuerpo de un enemigo para ponerte su uniforme. Lince pasa por soldado; Sombra, con el de un oficial, engaña también a los oficiales. Correr, cargar cuerpos o atacar delata.',
  jeringa: 'Toca a un guardia: Sombra lo duerme de un pinchazo, sin ruido. Ideal mientras lo distrae conversando.',
  granada: 'Toca dónde lanzarla, a menos de 10 metros. Elimina todo lo que esté cerca, incluso un tanque, pero suena en todo el campamento.',
  trampa: 'Toca el suelo: Chispa entierra una mina. Estalla cuando pasa un guardia, un perro o un tanque.',
  arpon: 'Toca a un guardia a menos de 7 metros: Marea dispara el arpón casi sin ruido. Funciona también desde el agua.',
  canon: 'Toca un blanco a menos de 16 metros. El cañón destruye guardias, tanques y objetivos, pero se oye en todo el mapa.'
});
ACC.lince = ['cuchillo', 'piedra', 'cuerpo', 'pala', 'radio', 'uniforme', 'pistola'];
ACC.sombra = ['charla', 'jeringa', 'uniforme', 'pistola'];
ACC.chispa = ['bomba', 'granada', 'trampa', 'alicate', 'pistola'];
ACC.marea = ['cuchillo', 'arpon', 'lapa', 'pistola'];
ACC.rueda = ['volante', 'canon', 'bocina', 'pistola'];

/* ---------- sonidos sintetizados ---------- */
function sfx(tipo, x, z, vol = 1) {
  const c = Snd.ctx; if (!c || !Snd.on) return; let g0 = vol, pan = 0;
  if (x !== undefined) { const [d, p] = Snd.place(x, z), r = d / 30; g0 *= 1 / (1 + r * r * 5); pan = p; if (g0 < .01) return; }
  const t = c.currentTime, out = c.createGain(); out.gain.value = g0; let o = out; if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; out.connect(p); o = p; } o.connect(Snd.out);
  const ruido = dur => { const b = c.createBuffer(1, Math.max(1, c.sampleRate * dur | 0), c.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; return s; };
  const env = (s, f, a0, a1, d) => { const e = c.createGain(); e.gain.setValueAtTime(.0001, t); e.gain.exponentialRampToValueAtTime(a0, t + a1); e.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f); f.connect(e); e.connect(out); s.start(t); s.stop(t + d + .05); };
  if (tipo === 'llama') { const s = ruido(.5), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; env(s, f, .7, .04, .48); }
  else if (tipo === 'arpon') { const s = ruido(.3), f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(2600, t); f.frequency.exponentialRampToValueAtTime(500, t + .25); env(s, f, .45, .01, .26); }
  else if (tipo === 'cava') { const s = ruido(.22), f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = L.th.nieve ? 2600 : 1300; f.Q.value = .8; env(s, f, .35, .02, .2); }
  else if (tipo === 'motor') { const os = c.createOscillator(), f = c.createBiquadFilter(); os.type = 'sawtooth'; os.frequency.value = 38 + Math.random() * 6; f.type = 'lowpass'; f.frequency.value = 220; env(os, f, .3, .1, .9); }
  else if (tipo === 'radio') {
    const s = ruido(6.2), f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = .7; const e = c.createGain(); e.gain.value = .05; s.connect(f); f.connect(e); e.connect(out); s.start(t);
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1150; bp.Q.value = 1.1; const m = c.createGain(); m.gain.value = .16; bp.connect(m); m.connect(out);
    [392, 392, 523, 523, 587, 523, 494, 440, 392, 392, 523, 659, 587, 523, 494, 523, 440, 392].forEach((n, i) => { const os = c.createOscillator(), g = c.createGain(), t0 = t + .2 + i * .32; os.type = 'square'; os.frequency.value = n; g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.6, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + .28); os.connect(g); g.connect(bp); os.start(t0); os.stop(t0 + .3); });
  }
}

/* ---------- mallas ---------- */
const EXG = { bola: new THREE.SphereGeometry(.11, 10, 8), mina: new THREE.CylinderGeometry(.24, .28, .09, 14), radio: new THREE.BoxGeometry(.42, .3, .24), loma: new THREE.SphereGeometry(.58, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), vara: new THREE.CylinderGeometry(.02, .02, .9, 5) };
const EXM = { gran: new THREE.MeshStandardMaterial({ color: '#3b4a2c', roughness: .6, metalness: .3 }), mina: new THREE.MeshStandardMaterial({ color: '#33352e', roughness: .5, metalness: .5 }), radio: new THREE.MeshStandardMaterial({ color: '#4a4436', roughness: .7, metalness: .2 }), bala: new THREE.MeshBasicMaterial({ color: '#ffd27a' }), vara: new THREE.MeshStandardMaterial({ color: '#8a8a86', metalness: .8, roughness: .3 }) };
function tanqueM() { // tanque mediano: casco, orugas con ruedas, torreta con cañón
  const g = new THREE.Group(), b = new Builder(), col = '#454d33', osc = '#23271c';
  for (const x of [-1.02, 1.02]) { b.box(x, 0, 0, .52, .66, 3.9, '#22241f', K.blindado); for (const z of [-1.45, -.72, 0, .72, 1.45]) b.cyl(x * 1.06, .3, z, .25, .25, .5, '#3c3e38', K.blindado, 10, 0, 0, Math.PI / 2); }
  b.box(0, .3, 0, 1.6, .5, 3.5, col, K.blindado); b.box(0, .8, -.15, 2.2, .3, 3.3, col, K.blindado); b.box(0, .72, 1.6, 1.8, .2, .4, osc, K.blindado); b.box(-.6, 1.1, -1.4, .5, .25, .5, osc, K.blindado);
  const m = b.mesh(matSolid); m.castShadow = true; g.add(m);
  const t = new THREE.Group(), c = new Builder(); c.box(0, 0, -.1, 1.45, .55, 1.7, col, K.blindado); c.cyl(.3, .62, -.35, .3, .3, .16, osc, K.blindado, 12); c.cyl(0, .3, 1.55, .085, .1, 1.9, osc, K.blindado, 8, Math.PI / 2); c.box(-.45, .55, .2, .2, .1, .2, '#ffe2a0');
  const tm = c.mesh(matSolid); tm.castShadow = true; t.add(tm); t.position.y = 1.1; g.add(t); g.torre = t; return g;
}

/* ---------- carga del nivel ---------- */
function extLoad() {
  G.radio = null; G.minas = []; G.proy = []; G.ojo = false; G.avisos = 0; $('#bOjo')?.classList.remove('on');
  for (const m of G.men) { if (m.id === 'lince') m.ammo.radio = 1; if (m.id === 'sombra') m.ammo.jeringa = 3; if (m.id === 'chispa') { m.ammo.granada = 2; m.ammo.trampa = 2; } if (m.id === 'marea') m.ammo.arpon = 3; if (m.id === 'rueda') m.ammo.canon = 8; }
  (L.tanques || []).forEach(([x, z, a]) => { const g = tanqueM(); g.position.set(x, 0, z); g.rotation.y = a; G.root.add(g); G.jeeps.push({ x, z, a, g, drv: null, pas: [], tanque: 1, hp: 100, cd: 0, tta: a }); });
}
function marcarLlamas() { // convierte algunos patrulleros en soldados con lanzallamas (los más lejos del punto de inicio)
  const n = L.def.llamas || 0; if (!n || L.foes.some(f => f.llamas)) return; const [sx, sz] = L.def.inicio[0];
  L.foes.filter(f => f.kind === 'soldado' && !f.alto && !f.rehen && f.route.length > 1).sort((a, b) => Math.hypot(b.route[0][0] - sx, b.route[0][1] - sz) - Math.hypot(a.route[0][0] - sx, a.route[0][1] - sz)).slice(0, n).forEach(f => { f.llamas = 1; });
}
function llamasSetup(o) {
  o.llamas = 1; o.range = 8.5 * dif(1, .86); const b = new Builder(); for (const x of [-.11, .11]) b.cyl(x, 1.12, -.26, .1, .1, .5, '#7a2a1c', K.metal, 10); b.box(0, .9, -.26, .34, .06, .14, '#2a2a28', K.metal); b.cyl(0, 1.42, -.26, .03, .03, .1, '#2a2a28', K.metal, 6);
  const m = b.mesh(matSolid); m.castShadow = true; o.g.pose.add(m);
}
function ancho(v, f, bar) { // el tanque es ancho: solo pasa por donde cabe, a una casilla de muros, torres y cajas
  const g = L.g, n = g.slice(), b = g.slice(); if (bar) for (const i of L.barI || []) b[i] = n[i] = 0; const vx = Math.floor(v.x), vz = Math.floor(v.z);
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) if (b[z * W + x]) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const u = x + i, w = z + j; if (u >= 0 && w >= 0 && u < W && w < H && !n[w * W + u] && (Math.abs(u - vx) > 1 || Math.abs(w - vz) > 1)) n[w * W + u] = 2; }
  L.g = n; try { return f(); } finally { L.g = g; }
}
function addTanque(f) { const g = tanqueM(); G.root.add(g); { f.route = f.route.map(q => ancho({ x: -9, z: -9 }, () => { let b = null, d = 9; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const a = Math.floor(q[0]) + i + .5, c = Math.floor(q[1]) + j + .5, e = Math.hypot(a - q[0], c - q[1]); if (e < d && clear(a, c)) { d = e; b = [a, c]; } } return b || q; })); } const [x, z] = f.route[0]; const o = { kind: 'tanque', tanque: 1, x, z, a: f.look, look: f.look, tor: f.look, route: f.route, ri: 0, wait: 1, g, cone: coneMesh(), state: 'patrol', meter: 0, hp: 1, range: 12 * dif(1, .84), path: null, cd: 2, t: 0, step: 0, ph: Math.random() * 6 }; g.position.set(x, 0, z); g.rotation.y = f.look; o.sp = new THREE.Sprite(bQ); o.sp.scale.setScalar(1.1); o.sp.renderOrder = 10; o.sp.visible = false; G.root.add(o.cone, o.sp); G.foes.push(o); return o; }

/* ---------- el guardia corre a la sirena ---------- */
function avisar(f, x, z) {
  if (f.alto || f.perro || f.lancha || f.tanque || f.extra || G.alarm > 0) return false; let p = null, pd = 30; for (const a of L.alarmas || []) if (!a.off) { const d = Math.hypot(a.x - f.x, a.z - f.z); if (d < pd) { pd = d; p = a; } } if (!p) return false;
  const path = near(p.x, p.z, f.x, f.z, 1.4); if (!path) return false; f.state = 'aviso'; f.path = path; f.post = p; f.lx = x; f.lz = z; f.meter = 1; f.tAv = 0;
  for (const g of G.foes) if (g !== f && !g.dead && !g.perro && !g.tanque && g.state === 'patrol' && dist(g, f) < 8) invest(g, x + rr(-1, 1), z + rr(-1, 1), true);
  G.avisos++; say(G.avisos === 1 ? '¡Un guardia corre a tocar la sirena! Detenlo antes de que llegue.' : '¡Otro guardia corre a la sirena!', 3.5); if (!G.culpa) G.culpa = { x: f.x, z: f.z, k: f.kind }; return true;
}
function avisoTick(f, dt) {
  const p = f.post; if (!p || p.off || G.alarm > 0) { f.state = 'combat'; f.cd = .6; f.path = null; if (G.alarm <= 0) alarm(f.x, f.z); return; }
  const d = Math.hypot(p.x - f.x, p.z - f.z); if (d < 1.9) { f.path = null; f.v = 0; f.a += clamp(angd(Math.atan2(p.x - f.x, p.z - f.z), f.a), -dt * 8, dt * 8); if ((f.tAv += dt) > .7) { f.state = 'combat'; f.cd = .6; alarm(f.lx ?? f.x, f.lz ?? f.z); } return; }
  if (!f.path || !f.path.length) { f.path = near(p.x, p.z, f.x, f.z, 1.4); if (!f.path) { f.state = 'combat'; alarm(f.x, f.z); return; } }
  if (move(f, 3.9, dt) === 2) Snd.play(floor(f), f.x, f.z, 1.6, 1.7);
}

/* ---------- soldado con lanzallamas ---------- */
function llamasTick(f, dt, best, bd) {
  f.cd -= dt; let sp = 0;
  if (best) { f.t = 0; f.lx = best.x; f.lz = best.z; if (bd < 4.4 && los(f.x, f.z, best.x, best.z)) { f.path = null; f.a += clamp(angd(Math.atan2(best.x - f.x, best.z - f.z), f.a), -dt * 6, dt * 6); llama(f, dt); } else { f.rp = (f.rp || 0) - dt; if (f.rp <= 0 || !f.path) { f.rp = .45; f.path = near(best.x, best.z, f.x, f.z, 2.5); } sp = 3.1; } }
  else { if (!f.path) { if (!f.t) f.path = near(f.lx, f.lz, f.x, f.z); f.t += dt; f.a += Math.sin(f.t * 2.2) * dt * 1.6; if (f.t > 5) { f.state = 'search'; f.t = 0; f.n = 3; f.meter = .4; } } sp = 3; }
  if (f.path) { if (move(f, sp, dt) === 2) Snd.play(floor(f), f.x, f.z, 1.6, 1.7); } else f.v = 0;
}
function llama(f, dt) {
  const s = Math.sin(f.a), c = Math.cos(f.a); for (let i = 0; i < 5; i++) { const v = rr(5, 8), a = f.a + rr(-.16, .16); add.emit(f.x + s * .55, 1.05, f.z + c * .55, Math.sin(a) * v, rr(-.2, .9), Math.cos(a) * v, rr(.25, .5), rr(.5, .9), .25, 5, 1.8 + Math.random(), .35, .9); }
  if (Math.random() < dt * 6) smk.emit(f.x + s * 3, 1.3, f.z + c * 3, rr(-.4, .4), 1.2, rr(-.4, .4), 1.4, .4, 1.6, .12, .1, .09, .5); flash(f.x + s * 2, 1.2, f.z + c * 2, 60);
  if (f.cd <= 0) { f.cd = .25; sfx('llama', f.x, f.z); G.tirador = { x: f.x, z: f.z, k: 'llamas' }; for (const m of G.men) if (m.hp > 0 && !m.locked && Math.hypot(m.x - f.x, m.z - f.z) < 4.5 && Math.abs(angd(Math.atan2(m.x - f.x, m.z - f.z), f.a)) < .42 && los(f.x, f.z, m.x, m.z)) hurt(m, dif(30, 20)); }
}

/* ---------- tanque enemigo ---------- */
function tanqueTick(f, dt) {
  if (f.dead) { f.v = 0; return; } let best = null, bd = 99, bv = 0;
  for (const m of G.men) { if (m.hp <= 0 || m.locked) continue; let v = visible(f, m); const d = dist(f, m); if (m.agua) v = 0; if (v && (m.id === 'sombra' || m.disfraz) && !m.run && !m.carry && !(m.delata > 0)) v = 0; if (v && d < bd) { best = m; bd = d; bv = v; } }
  f.meter = clamp(f.meter + dt * (best ? (bv === 2 ? 1.6 : .8) * dif(1.3, .72) : -.3), 0, 1); f.cd -= dt; f.ph += dt;
  if (f.meter >= 1 && f.state !== 'combat') { f.state = 'combat'; f.cd = Math.max(f.cd, 1); Snd.play('hey', f.x, f.z); alarm(f.x, f.z); }
  if (f.state === 'combat') {
    if (best) { f.lx = best.x; f.lz = best.z; f.t = 0; } const tx = f.lx ?? f.x, tz = f.lz ?? f.z, aim = Math.atan2(tx - f.x, tz - f.z); f.tor += clamp(angd(aim, f.tor), -dt * 1.4, dt * 1.4);
    if (best && bd < 16) { f.path = null; f.v = 0; if (f.cd <= 0 && Math.abs(angd(aim, f.tor)) < .12) { f.cd = dif(3.4, 4.6); const e = best.run ? 1.6 : .9; disparo(f.x, f.z, f.tor, best.x + rr(-e, e), best.z + rr(-e, e), 2.2, f); } return; }
    if (!best && G.alarm <= 0) { f.t = (f.t || 0) + dt; if (f.t > 8) { f.state = 'patrol'; f.t = 0; f.path = null; } }
    if (!f.path && f.lx !== undefined && Math.hypot(f.lx - f.x, f.lz - f.z) > 5) f.path = ancho(f, () => near(f.lx, f.lz, f.x, f.z, 4));
  } else {
    f.tor += clamp(angd(f.a + Math.sin(f.ph * .45) * .7, f.tor), -dt * .8, dt * .8);
    if (best && f.meter > .15) { f.path = null; f.v = 0; f.a += clamp(angd(Math.atan2(best.x - f.x, best.z - f.z), f.a), -dt * .9, dt * .9); return; }
    if (!f.path) { const [x, z] = f.route[f.ri]; if (Math.hypot(x - f.x, z - f.z) > .8) f.path = ancho(f, () => near(x, z, f.x, f.z, 1)); if (!f.path || Math.hypot(x - f.x, z - f.z) <= .8) { f.wait -= dt; if (f.wait <= 0) { f.wait = rr(1.5, 3); f.ri = (f.ri + 1) % f.route.length; f.path = ancho(f, () => near(...f.route[f.ri], f.x, f.z, 1)); } } }
  }
  if (f.path) { const a0 = f.a; move(f, f.state === 'combat' ? 2.2 : 1.6, dt); f.a = a0 + clamp(angd(f.a, a0), -dt * 1.3, dt * 1.3); if ((f.mT = (f.mT || 0) - dt) <= 0) { f.mT = .85; sfx('motor', f.x, f.z, .8); } } else f.v = 0;
}
function tanqueAnim(f, dt) {
  const g = f.g; if (f.dead) { if (!f.wr) { f.wr = 1; f.cone.visible = false; g.traverse(m => { if (m.isMesh) m.material = wreckMat; }); g.torre.rotation.z = .3; g.torre.position.y = .95; } if (Math.random() < dt * 5) smk.emit(f.x + rr(-.4, .4), 1.6, f.z + rr(-.4, .4), rr(-.3, .3), rr(1.5, 2.5), rr(-.3, .3), rr(2, 3.5), .5, 2.6, .08, .07, .06, .55); return; }
  g.torre.rotation.y = angd(f.tor ?? f.a, f.a); if (f.v > 0 && Math.random() < dt * 8) smk.emit(f.x - Math.sin(f.a) * 2, .5, f.z - Math.cos(f.a) * 2, rr(-.3, .3), .5, rr(-.3, .3), .8, .3, .9, .3, .3, .3, .35);
}
function tanqueMuere(f) { explode(f.x, f.z, .1, true); say('¡Tanque destruido!', 2.5); }

/* ---------- disparos de cañón y proyectiles ---------- */
function disparo(x, z, a, tx, tz, r, quien) {
  const mx = x + Math.sin(a) * 2.7, mz = z + Math.cos(a) * 2.7; flash(mx, 1.5, mz, 160); Snd.play('boom', mx, mz, .75); view.sh = Math.max(view.sh, .25);
  for (let i = 0; i < 10; i++) smk.emit(mx, 1.4, mz, Math.sin(a) * rr(1, 3) + rr(-.5, .5), rr(0, 1), Math.cos(a) * rr(1, 3) + rr(-.5, .5), 1.2, .3, 1.4, .5, .48, .45, .4);
  if (quien && quien.kind) G.tirador = { x, z, k: 'tanque' }; const m = new THREE.Mesh(EXG.bola, EXM.bala); m.position.set(mx, 1.4, mz); G.root.add(m);
  G.proy.push({ x0: mx, z0: mz, y0: 1.4, x: tx, z: tz, t: 0, dur: .32, alto: .4, m, hit: () => { explode(tx, tz, r); if (!quien || !quien.kind) { for (const o of L.objs) if (!o.done && !o.agua && Math.hypot(o.x - tx, o.z - tz) < 3.3) { explode(o.x, o.z, 4, true); wreck(o); objUI(); G.auto = 2; } } alarm(tx, tz); } });
}
function proyTick(dt) {
  for (const p of G.proy) { p.t += dt / p.dur; const k = Math.min(1, p.t); p.m.position.set(lerp(p.x0, p.x, k), lerp(p.y0, .15, k) + Math.sin(k * Math.PI) * p.alto, lerp(p.z0, p.z, k)); if (p.vara) p.m.lookAt(p.x, .3, p.z), p.m.rotateX(Math.PI / 2);
    if (k >= 1 && !p.ok) { if (p.mecha) { p.mecha -= dt; p.t = 1; if (Math.random() < dt * 20) add.emit(p.x, .3, p.z, rr(-.4, .4), rr(.5, 1.5), rr(-.4, .4), .2, .4, .2, 4, 2, .5, .9); if (p.mecha > 0) continue; } p.ok = 1; p.m.removeFromParent(); p.hit(); } }
  G.proy = G.proy.filter(p => !p.ok);
}

/* ---------- acciones ---------- */
function enterrar(m) {
  if (G.k >= 15) return say('Aquí el suelo es de adoquines: no se puede cavar.', 3); if (m.carry) return say('Suelta primero el cuerpo.'); if (m.enJeep) return;
  if (L.wat(m.x, m.z) > .3) return say('En el agua no se puede cavar.'); m.path = null; m.ord = { type: 'cavar', x: m.x + Math.sin(m.a) * .6, z: m.z + Math.cos(m.a) * .6 }; m.busy = 0; Snd.ack(m.id, 'cavar');
}
function desenterrar(m) {
  if (!m.enterrado) return; m.enterrado = false; m.cro = true; noise(m.x, m.z, 1.5); sfx('cava', m.x, m.z); if (m.loma) { m.loma.removeFromParent(); m.loma = null; }
  for (let i = 0; i < 10; i++) smk.emit(m.x + rr(-.4, .4), .2, m.z + rr(-.4, .4), rr(-.8, .8), rr(.5, 1.5), rr(-.8, .8), .5, .25, .7, ...(L.th.nieve ? [.85, .9, .95] : [.6, .48, .35]), .4); if (m === cur()) acts();
}
function encender() {
  const r = G.radio; if (!r) return; if (r.t > 0) return say('La radio ya está sonando.'); if (r.cd > 0) return say('Espera unos segundos para volver a encenderla.', 2);
  r.t = 6.2; r.cd = 14; r.pulse = 0; sfx('radio', r.x, r.z, 1.3); say('La radio suena. Los guardias cercanos irán a ver.', 2.5);
}
function vestir(m, kind) {
  const geo = cuerpo(kind), g = m.g; g.body.geometry = geo; g.sil.geometry = geo.userData.lejos; g.geoC = geo; g.geoL = geo.userData.lejos; m.disfraz = kind; if (kind === 'oficial') m.rango = 1;
}
function granada(m, x, z) {
  if (!(m.ammo.granada > 0)) return say('No quedan granadas.'); if (m.cd > 0) return; const d = Math.hypot(x - m.x, z - m.z); if (d > 10) return say('Demasiado lejos para lanzarla.'); if (d < 3) return say('Demasiado cerca: la explosión te alcanzaría.');
  m.a = Math.atan2(x - m.x, z - m.z); m.cd = 1.5; m.g.th = 1; m.ammo.granada--; m.delata = 3; Snd.play('piedra', m.x, m.z, .5); const g = new THREE.Mesh(EXG.bola, EXM.gran); G.root.add(g);
  G.proy.push({ x0: m.x, z0: m.z, y0: 1.5, x, z, t: 0, dur: .9, alto: 2.6, mecha: .6, m: g, hit: () => { explode(x, z, 3.2); alarm(x, z); } }); acts();
}
function canon(m, x, z, foe) {
  const j = m.enJeep; if (!j || !j.tanque) return say('El cañón se usa desde un tanque.'); if (!(m.ammo.canon > 0)) return say('No quedan proyectiles.'); if (j.cd > 0) return say('El cañón se está recargando.', 1.5);
  const tx = foe ? foe.x : x, tz = foe ? foe.z : z, d = Math.hypot(tx - j.x, tz - j.z); if (d > 16) return say('Demasiado lejos para el cañón.'); if (d < 3.2) return say('Demasiado cerca: la explosión alcanzaría al tanque.');
  j.cd = 3; m.ammo.canon--; j.tta = Math.atan2(tx - j.x, tz - j.z); disparo(j.x, j.z, j.tta, tx, tz, 2.8, null); m.delata = 4; acts();
}
function arponFx(m, T) {
  const v = new THREE.Mesh(EXG.vara, EXM.vara); G.root.add(v); sfx('arpon', m.x, m.z);
  G.proy.push({ x0: m.x, z0: m.z, y0: m.agua ? .1 : 1.2, x: T.x, z: T.z, t: 0, dur: .18, alto: .05, vara: 1, m: v, hit: () => { for (let i = 0; i < 4; i++) smk.emit(T.x, 1, T.z, rr(-.5, .5), rr(0, .5), rr(-.5, .5), .6, .2, .5, .5, .1, .08, .4); } });
}

/* ---------- toques en el mapa ---------- */
function describe(f) { const q = f.tanque ? 'tanque' : f.llamas ? 'soldado con lanzallamas' : f.perro ? 'perro' : f.lancha ? 'lancha' : f.kind === 'oficial' ? 'oficial' : 'guardia', e = { patrol: 'patrulla tranquilo', invest: 'investiga un ruido', search: 'busca intrusos', combat: 'está en combate', aviso: 'corre a la sirena' }[f.state] || ''; return 'Cono de este ' + q + (e ? ': ' + e + '.' : '.'); }
function ojoClick(px, py) { if (!G || !playing) return false; const f = pick(px, py, G.foes.filter(f => !f.dead), 42); if (!f) return false; G.solo = G.focus = unSolo() && G.solo === f ? null : f; say(G.focus ? describe(f) : 'Cono quitado.', 2.5); Snd.play('tap'); return true; }
function extTap(px, py, x, z, a, m, foe, body) {
  if (G.ojo) { G.ojo = false; $('#bOjo')?.classList.remove('on'); if (!ojoClick(px, py)) { G.solo = G.focus = null; say('Ningún guardia elegido.', 1.5); } return true; }
  if (a === 'canon') { canon(m, x, z, foe && !foe.dead ? foe : null); setAct(null); return true; }
  if (a === 'granada') { granada(m, x, z); setAct(null); return true; }
  if (a === 'trampa' || a === 'radio') { setAct(null); if (L.at(x, z) || L.wat(x, z) > .3) { say(a === 'radio' ? 'Ahí no se puede dejar la radio.' : 'Ahí no se puede enterrar la mina.'); return true; } if (a === 'radio' && !(m.ammo.radio > 0)) return say('La radio ya está colocada.'), true; if (a === 'trampa' && !(m.ammo.trampa > 0)) return say('No quedan minas.'), true; order(m, { type: a, x, z, R: .5 }); return true; }
  if (foe && foe.tanque && (!a || ['cuchillo', 'pistola', 'fusil', 'jeringa', 'arpon', 'charla', 'cuerpo'].includes(a))) { setAct(null); G.focus = foe; say('Es un tanque: no le hacen nada el cuchillo ni las balas. Lo detienen una carga, una granada, una mina o un cañonazo.', 4.5); return true; }
  if (a === 'jeringa') { setAct(null); if (!foe) return say('Toca a un guardia.'), true; if (foe.perro || foe.lancha) return say('Con ese no sirve la jeringa.'), true; if (foe.alto && !foe.balcon) return say('Está arriba de la torre: no alcanza.'), true; if (!(m.ammo.jeringa > 0)) return say('No quedan dosis.'), true; order(m, { type: 'jeringa', foe, x: foe.x, z: foe.z }); return true; }
  if (a === 'arpon') { setAct(null); if (!foe) return say('Toca a un guardia.'), true; if (foe.alto && !foe.balcon) return say('Está arriba de la torre: el arpón no llega.'), true; if (!(m.ammo.arpon > 0)) return say('No quedan arpones.'), true; order(m, { type: 'arpon', foe, x: foe.x, z: foe.z, R: 4.5 }); return true; }
  if (a === 'uniforme') { setAct(null); const b = body && !body.alto && !body.perro && !body.lancha && !body.tanque && !body.barco && !body.rehen ? body : null; if (!b) return say('Toca el cuerpo de un guardia caído.'), true; if (b.sinUni) return say('A ese ya le quitaron el uniforme.'), true;
    if (m.id === 'sombra' && b.kind !== 'oficial') return say('Sombra ya viste de soldado. Le sirve el uniforme de un oficial.', 3), true; if (m.disfraz === b.kind || (m.rango && b.kind !== 'oficial')) return say('Ya lleva ese uniforme.'), true; order(m, { type: 'uniforme', man: b, x: b.x, z: b.z, R: 1 }); return true; }
  if (!a && m.id === 'lince' && G.radio && G.radio.t <= 0 && (Math.hypot(G.radio.x - x, G.radio.z - z) < 1.1 || pick(px, py, [G.radio], 28, .3))) { order(m, { type: 'recoger', x: G.radio.x, z: G.radio.z, R: .6 }); return true; }
  return false;
}
function extBtn(k, m, bt) {
  if (k === 'pala') { bt(k, () => { if (m.enterrado) { desenterrar(m); say('Lince salió del hoyo.', 1.5); } else enterrar(m); }, undefined, m.enterrado ? 'on' : G.k >= 15 ? 'off' : '', m.enterrado ? 'Salir' : undefined); return true; }
  if (k === 'radio' && G.radio) { bt(k, encender, undefined, G.radio.t > 0 ? 'on' : '', 'Encender'); return true; }
  if (k === 'canon' && !(m.enJeep && m.enJeep.tanque)) return true;
  return false;
}
function extOrder(m, o, dt, T, d, face, hold) {
  const t = o.type;
  if (t === 'cavar') { if (Math.floor(m.busy * 2.5) !== Math.floor((m.busy + dt) * 2.5)) { sfx('cava', m.x, m.z); smk.emit(m.x + rr(-.3, .3), .2, m.z + rr(-.3, .3), rr(-.6, .6), rr(.5, 1.3), rr(-.6, .6), .4, .2, .6, ...(L.th.nieve ? [.85, .9, .95] : [.6, .48, .35]), .35); } if (hold(1.6)) { m.enterrado = true; m.cro = true; const l = new THREE.Mesh(EXG.loma, new THREE.MeshStandardMaterial({ color: L.th.nieve ? '#e4eaf0' : L.th.arena ? '#c9a676' : '#6a5a44', roughness: 1 })); l.scale.set(1, .34, 1); l.position.set(m.x, 0, m.z); l.receiveShadow = true; G.root.add(l); m.loma = l; say('Lince quedó enterrado. Nadie lo ve mientras no se mueva… a menos que lo pisen. Los perros sí lo huelen.', 4); acts(); } return true; }
  if (t === 'radio' || t === 'trampa' || t === 'recoger') { if (d < .9 || (!m.path && d < 1.7)) { if (hold(t === 'trampa' ? 1.3 : .8)) {
    if (t === 'radio') { const r = new THREE.Mesh(EXG.radio, EXM.radio); r.position.set(o.x, .15, o.z); r.rotation.y = m.a; r.castShadow = true; const an = new THREE.Mesh(EXG.vara, EXM.vara); an.scale.y = .7; an.position.set(.14, .5, 0); r.add(an); G.root.add(r); G.radio = { x: o.x, z: o.z, m: r, t: 0, cd: 0 }; m.ammo.radio = 0; Snd.play('carga', m.x, m.z, .5); say('Radio colocada. Aléjate y pulsa Encender: los guardias vendrán a ver.', 3.5); }
    else if (t === 'recoger') { if (G.radio) G.radio.m.removeFromParent(); G.radio = null; m.ammo.radio = 1; Snd.play('carga', m.x, m.z, .5); say('Lince recogió la radio.', 2); }
    else { const q = new THREE.Mesh(EXG.mina, EXM.mina); q.position.set(o.x, .02, o.z); const rg = ring(.42, '#ffb04a', .55, .05); rg.position.set(o.x, .07, o.z); G.root.add(q, rg); G.minas.push({ x: o.x, z: o.z, m: q, r: rg }); m.ammo.trampa--; Snd.play('plant', m.x, m.z); say('Mina enterrada. Estalla al pasar un guardia o un tanque.', 3); }
    acts(); } } else if (!m.path) m.ord = null; return true; }
  if (t === 'uniforme') { if (T.held) { m.ord = null; return true; } if (d < 1.3) { if (Math.floor(m.busy * 2) !== Math.floor((m.busy + dt) * 2)) Snd.play('papel', m.x, m.z, .4); if (hold(2.2)) { vestir(m, T.kind); T.sinUni = 1; Snd.hablar(m.id, 'ok'); say(m.id === 'sombra' ? 'Sombra viste ahora de oficial: ni los oficiales la reconocen.' : 'Lince viste el uniforme enemigo. Si camina tranquilo, pasa por soldado. Los perros y los oficiales de cerca no se dejan engañar.', 4.5); } } else if (!m.path) m.ord = null; return true; }
  if (t === 'jeringa') { if (o.foe.dead) { m.ord = null; m.path = null; return true; } if (d < 1.15) { face(); m.path = null; m.ord = null; m.g.st = 1; sfx('arpon', m.x, m.z, .3); m.ammo.jeringa--; m.delata = 2.5; killFoe(o.foe, 'jeringa'); acts(); return true; } o.t = (o.t || 0) - dt; if (o.t <= 0) { o.t = .35; m.path = near(T.x, T.z, m.x, m.z, 1.6) || m.path; } if (!m.path) m.ord = null; return true; }
  if (t === 'arpon') { if (o.foe.dead) { m.ord = null; m.path = null; return true; } if (d < 7 && los(m.x, m.z, T.x, T.z)) { m.path = null; face(); if (m.cd <= 0 && (m.busy += dt) > .45) { m.busy = 0; m.cd = 1.2; m.ord = null; m.ammo.arpon--; arponFx(m, T); killFoe(o.foe); noise(m.x, m.z, 2); acts(); } } else { o.t = (o.t || 0) - dt; if (o.t <= 0 || !m.path) { o.t = .6; m.path = nado(m, () => near(T.x, T.z, m.x, m.z, 4)); if (!m.path) m.ord = null; } } return true; }
  return false;
}

/* ---------- daño al tanque de Rueda ---------- */
function tanqueDano(j, m, d) {
  if (d < 40) { add.emit(j.x, 1.4, j.z, rr(-2, 2), rr(1, 3), rr(-2, 2), .1, .4, .2, 4, 2.4, 1, .9); return; } j.hp -= d * .5; say(j.hp > 0 ? 'El tanque resiste el impacto (blindaje ' + Math.max(0, Math.round(j.hp)) + ' %).' : '', 2);
  if (j.hp <= 0) { j.roto = 1; bajar(m); explode(j.x, j.z, .1, true); j.g.traverse(q => { if (q.isMesh) q.material = wreckMat; }); m.hp = Math.min(m.hp, 45); say('¡Destruyeron el tanque! Rueda alcanzó a saltar.', 3); }
}

/* ---------- cada cuadro ---------- */
function extStep(dt) {
  for (const j of G.jeeps || []) if (j.tanque) { j.cd -= dt; if (!j.roto) { if (!(j.cd > 1)) j.tta += clamp(angd(j.a, j.tta), -dt * 1.2, dt * 1.2); j.g.torre.rotation.y = angd(j.tta, j.a); if (j.drv && j.drv.path && (j.mT = (j.mT || 0) - dt) <= 0) { j.mT = .8; sfx('motor', j.x, j.z, .7); } } else if (Math.random() < dt * 4) smk.emit(j.x, 1.5, j.z, rr(-.3, .3), 2, rr(-.3, .3), 2.5, .5, 2.5, .08, .07, .06, .5); }
  for (const m of G.men) if (m.id !== 'marea') { const ty = m.enterrado ? -1.75 : 0; if (m.enterrado || m.y) { m.y = (m.y || 0) + (ty - (m.y || 0)) * Math.min(1, dt * 4); if (Math.abs(m.y) < .01 && !m.enterrado) m.y = 0; if (!m.enJeep) m.g.visible = !(m.enterrado && m.y < -1.1); } }
  const r = G.radio; if (r) { r.cd -= dt; if (r.t > 0) { r.t -= dt; r.pulse -= dt; r.m.rotation.z = Math.sin(G.t * 30) * .03; if (r.pulse <= 0) { r.pulse = 1.5; noise(r.x, r.z, dif(11, 13)); } for (const f of G.foes) if (!f.dead && !f.perro && !f.tanque && !f.alto && dist(f, r) < 1.3) { r.t = 0; f.meter = Math.max(f.meter, .45); say('Un guardia apagó la radio. Desconfía.', 2.5); break; } } }
  for (const q of G.minas) { if (q.boom) continue; for (const f of G.foes) if (!f.dead && !f.alto && !f.lancha && Math.hypot(f.x - q.x, f.z - q.z) < (f.tanque ? 1.7 : .75)) { q.boom = 1; q.m.removeFromParent(); q.r.removeFromParent(); explode(q.x, q.z, 2.3); alarm(q.x, q.z); break; } }
  G.minas = G.minas.filter(q => !q.boom); proyTick(dt);
}

$('#bOjo').onclick = () => { if (!G || !playing) return; G.ojo = !G.ojo; $('#bOjo').classList.toggle('on', G.ojo); Snd.play('tap'); say(G.ojo ? 'Toca a un guardia para ver solo su cono.' : (G.solo = G.focus = null, 'Vuelven los conos de antes.'), 2.5); };
