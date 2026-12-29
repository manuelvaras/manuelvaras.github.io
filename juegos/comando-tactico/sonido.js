'use strict';
/* Sonido: banco de tomas reales (CC0) y ambientes en bucle, con distancia, dirección y eco.
   Armas: The Free Firearm Sound Library. Pasos, telas, metales y golpes: Kenney. Ambos CC0 1.0. */
const LOOPS = ['nieve', 'polvo', 'lluvia', 'mar', 'fuego', 'motor', 'sirena'];
const FRASES = {
  sel: ['¿Sí, señor?', '¿Mande?', 'Aquí estoy.', '¿Qué necesita, señor?'],
  ok: ['Sí, señor.', 'Como usted diga.', 'A la orden.', 'Enseguida.', 'Entendido.'],
  atq: ['Sí, señor. Ahí voy.', 'Entendido. A la orden.', 'Como usted diga, señor.'],
  no: ['No, señor. No hay camino.', 'No puedo llegar, señor.']
};
const GUARDIA = {
  huh: ['¿Quién anda ahí?', '¿Qué fue eso?', 'Voy a mirar.', '¿Hay alguien?'],
  hey: ['¡Alto ahí!', '¡Intrusos!', '¡Alarma, alarma!', '¡Allí, disparen!'],
  nada: ['Habrá sido el viento.', 'Nada. Falsa alarma.', 'Me estoy poniendo nervioso.', 'Bah, no es nada.'],
  cuerpo: ['¡Un hombre caído!', '¡Han matado a uno de los nuestros!']
};
const TONO = { gato: 1.12, rueda: .88, marea: .95, sombra: 1.1, lince: 1.0, buho: .9, chispa: 1.15, soldado: .85, oficial: .8, piloto: 1.05 };
const Snd = {
  on: store.get('snd') !== false, ctx: null, raw: {}, buf: {}, loop: {}, off: {}, last: {},
  // volumen, variación de tono, envío a eco, alcance en metros
  mix: { rifle: [.85, .05, .5, 34], pistola: [.85, .04, .45, 34], fusil: [.6, .04, .16, 22], knife: [.6, .06, .06, 14], cae: [.5, .08, .06, 14], dolor: [.6, .08, .06, 20], carga: [.5, .08, .04, 14], nieve: [.3, .12, .03, 11], barro: [.26, .12, .03, 11], arena: [.24, .12, .03, 11], madera: [.34, .1, .06, 12], piedra: [.5, .1, .22, 18], cut: [.4, .08, .08, 14], plant: [.5, .03, .05, 16], hey: [.34, .04, .4, 30], huh: [.36, .08, .06, 15], boom: [1, .05, .45, 60], trueno: [.55, .1, .1, 0], tap: [.12, .04, 0, 0], sel: [.26, .05, 0, 0], papel: [.7, .05, 0, 0], sello: [.5, .02, 0, 0], gana: [.6, 0, .2, 0], pierde: [.7, 0, .25, 0] },
  load() { for (const n of ['banco', 'voces', 'historia', ...LOOPS]) this.raw[n] = fetch(n + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(() => null); },
  init() {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const c = this.ctx = new A(); this.out = c.createGain(); this.out.gain.value = this.on ? .95 : 0; const k = c.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 5; k.attack.value = .002; k.release.value = .22; this.out.connect(k); k.connect(c.destination);
    const n = c.sampleRate * 1.9 | 0, ir = c.createBuffer(2, n, c.sampleRate); for (let q = 0; q < 2; q++) { const d = ir.getChannelData(q); let y = 0; for (let i = 0; i < n; i++) { const t = i / c.sampleRate, a = clamp(.55 - t * .28, .06, .6); y += a * ((Math.random() * 2 - 1) - y); d[i] = y * Math.exp(-t * 3.1) * Math.min(1, t * 26) * .5; } for (const [t, g] of [[.11, .5], [.19, .38], [.33, .28], [.52, .18]]) { const s = (t + q * .013) * c.sampleRate | 0; for (let i = 0; i < 300; i++) d[s + i] += (Math.random() * 2 - 1) * g * Math.exp(-i / 70); } }
    this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .8; this.rev.connect(rg); rg.connect(this.out);
    for (const n in this.raw) this.raw[n].then(b => b && new Promise((ok, no) => { const p = c.decodeAudioData(b, ok, no); p && p.catch && p.catch(no); })).then(b => { if (b) { this.buf[n] = b; if (n === 'banco') this.align(b); if (n === 'voces' && typeof VOCES !== 'undefined') { const d = b.getChannelData(0), r = b.sampleRate; for (const w in VOCES) for (const k in VOCES[w]) VOCES[w][k] = VOCES[w][k].map(([t, len]) => { let i = Math.max(0, (t - .08) * r | 0); const e = Math.min(d.length, (t + .2) * r | 0); while (i < e && Math.abs(d[i]) < .012) i++; return [i / r + .02, len]; }); } } }).catch(() => { });
  },
  align(b) { const d = b.getChannelData(0), r = b.sampleRate; for (const k in BANCO) this.off[k] = BANCO[k].map(([t, len]) => { let i = Math.max(0, (t - .07) * r | 0); const e = Math.min(d.length, (t + .16) * r | 0); let pk = 0; for (let j = i; j < e; j++) pk = Math.max(pk, Math.abs(d[j])); while (i < e && Math.abs(d[i]) < pk * .03) i++; return [Math.max(0, i / r - .002), len]; }); },
  set(v) { this.on = v; store.set('snd', v); this.init(); if (!v && 'speechSynthesis' in window) speechSynthesis.cancel(); if (this.ctx) this.out.gain.setTargetAtTime(v ? .95 : 0, this.ctx.currentTime, .05); },
  place(x, z) { const dx = x - view.x, dz = z - view.z, d = Math.hypot(dx, dz), side = dx * Math.cos(view.yaw) - dz * Math.sin(view.yaw); return [d, clamp(side / 20, -.85, .85)]; },
  play(k, x, z, vol = 1, far = 1) {
    const c = this.ctx, L0 = this.off[k], m = this.mix[k]; if (!c || !this.on || !L0 || !m) return; let i = Math.random() * L0.length | 0; if (L0.length > 1 && i === this.last[k]) i = (i + 1) % L0.length; this.last[k] = i;
    let g = m[0] * vol, pan = 0, f = 20000, wet = m[2]; if (x !== undefined && m[3]) { const [d, p] = this.place(x, z), r = d / (m[3] * far); pan = p; g *= 1 / (1 + r * r * 5); f = 20000 / (1 + r * r * 9); wet *= 1 + r; if (g < .006) return; }
    const s = c.createBufferSource(), G0 = c.createGain(), [t, len] = L0[i]; s.buffer = this.buf.banco; s.playbackRate.value = 1 + (Math.random() * 2 - 1) * m[1]; G0.gain.value = g; let n = s;
    if (f < 15000) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = f; n.connect(q); n = q; } n.connect(G0); let o = G0; if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; o.connect(p); o = p; } o.connect(this.out); if (wet) { const w = c.createGain(); w.gain.value = wet; G0.connect(w); w.connect(this.rev); }
    s.start(0, t, len + .04);
  },
  // Respuesta de radio al recibir una orden: dos o tres tonos cortos y un clic, con tono propio por personaje
  // Tic-tac de una carga armada: tono agudo (tic) y grave (tac), con distancia y paneo
  tic(x, z, tic) {
    const c = this.ctx; if (!c || !this.on) return; const [d, p] = this.place(x, z), g = .2 / (1 + (d / 10) ** 2); if (g < .004) return;
    const t = c.currentTime, o = c.createOscillator(), e = c.createGain(), f = c.createBiquadFilter();
    o.type = 'triangle'; o.frequency.value = tic ? 2300 : 1500; f.type = 'bandpass'; f.frequency.value = tic ? 2300 : 1500; f.Q.value = 3;
    e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(.0005, t + .05);
    o.connect(f); f.connect(e);
    if (c.createStereoPanner) { const pn = c.createStereoPanner(); pn.pan.value = p; e.connect(pn); pn.connect(this.out); } else e.connect(this.out);
    o.start(t); o.stop(t + .06);
  },
  bocina(x, z) { // bocina de jeep: dos notas cuadradas un poco desafinadas, filtradas como un claxon viejo
    const c = this.ctx; if (!c || !this.on) return; const [d, p] = this.place(x, z), g = .16 / (1 + (d / 18) ** 2), t0 = c.currentTime;
    for (const [dt, du] of [[0, .32], [.42, .5]]) for (const f0 of [392, 494]) { const t = t0 + dt, o = c.createOscillator(), e = c.createGain(), f = c.createBiquadFilter(); o.type = 'square'; o.frequency.value = f0 * (1 + Math.random() * .006); f.type = 'lowpass'; f.frequency.value = 1900; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + .02); e.gain.setValueAtTime(g, t + du - .05); e.gain.linearRampToValueAtTime(0, t + du);
      o.connect(f); f.connect(e); if (c.createStereoPanner) { const pn = c.createStereoPanner(); pn.pan.value = p; e.connect(pn); pn.connect(this.out); } else e.connect(this.out); o.start(t); o.stop(t + du + .02); }
  },
  lastAck: 0,
  ack(id, tipo) {
    const c = this.ctx; if (!c || !this.on) return; const now = c.currentTime; if (now - this.lastAck < .3) return; this.lastAck = now;
    const base = { gato: 760, rueda: 500, marea: 600, sombra: 700, lince: 640, buho: 540, chispa: 740, soldado: 470, oficial: 410, piloto: 580 }[id] || 500;
    const notas = tipo === 'cuchillo' || tipo === 'pistola' || tipo === 'fusil' || tipo === 'bomba' ? [[0, 1], [.085, 1.25], [.17, 1.5]] : [[0, 1], [.09, 1.335]];
    for (const [dt, k] of notas) {
      const t = now + dt, o = c.createOscillator(), g = c.createGain(), bp = c.createBiquadFilter();
      o.type = 'square'; o.frequency.setValueAtTime(base * k * .93, t); o.frequency.exponentialRampToValueAtTime(base * k, t + .02);
      bp.type = 'bandpass'; bp.frequency.value = 1500 + base; bp.Q.value = 1.1;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.08, t + .006); g.gain.exponentialRampToValueAtTime(.001, t + .075);
      o.connect(bp); bp.connect(g); g.connect(this.out); o.start(t); o.stop(t + .09);
    }
    // clic de radio al abrir el canal
    const n = c.createBufferSource(), buf = c.createBuffer(1, c.sampleRate * .03 | 0, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * .004));
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2200; const g2 = c.createGain(); g2.gain.value = .35;
    n.buffer = buf; n.connect(hp); hp.connect(g2); g2.connect(this.out); n.start(now);
    setTimeout(() => this.hablar(id, tipo === 'sel' ? 'sel' : (tipo === 'cuchillo' || tipo === 'pistola' || tipo === 'fusil' || tipo === 'bomba' ? 'atq' : 'ok')), 260);
  },
  // Voz: frases cortas con la voz de síntesis del navegador o del teléfono (gratis, sin archivos)
  vozES: null,
  voces() {
    if (this.vozES || !('speechSynthesis' in window)) return this.vozES;
    const vs = speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang));
    this.vozES = vs.find(v => /-CL/i.test(v.lang)) || vs.find(v => /-(MX|419|US)/i.test(v.lang)) || vs.find(v => /-ES/i.test(v.lang)) || vs[0] || null;
    return this.vozES;
  },
  habla(frase, tono) {
    if (!this.on || !('speechSynthesis' in window)) return; const v = this.voces(); if (!v) return;
    const u = new SpeechSynthesisUtterance(frase); u.voice = v; u.lang = v.lang; u.pitch = tono; u.rate = 1.08; u.volume = .95;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  },
  vozG: null,
  guardia(f, tipo) { // los guardias hablan con otra voz, más grave, solo si están cerca de la cámara
    if (!this.on) return; const [d] = this.place(f.x, f.z); if (d > 24) return;
    const now = performance.now(); if (now - (this.tG || 0) < (tipo === 'hey' ? 1500 : 5000)) return; this.tG = now;
    if (this.clip(f.kind === 'oficial' ? 'oficial' : 'soldado', tipo, f.x, f.z, .95)) return; if (!('speechSynthesis' in window) || (tipo !== 'hey' && speechSynthesis.speaking)) return;
    if (!this.vozG) { const vs = speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang)); this.vozG = vs.find(v => v !== this.voces() && /-ES/i.test(v.lang)) || vs.find(v => v !== this.voces()) || this.voces(); }
    const v = this.vozG; if (!v) return; const L0 = GUARDIA[tipo], u = new SpeechSynthesisUtterance(L0[Math.random() * L0.length | 0]); u.voice = v; u.lang = v.lang; u.pitch = f.kind === 'oficial' ? .6 : .72; u.rate = tipo === 'hey' ? 1.2 : .98; u.volume = clamp(1.1 - d / 26, .3, 1);
    if (tipo === 'hey') speechSynthesis.cancel(); speechSynthesis.speak(u);
  },
  // Música de tensión: un colchón grave y un pulso que crecen con la sospecha y la alarma
  mus: null,
  estilo: 0,
  musica(t, on) {
    const c = this.ctx; if (!c) return; let M = this.mus; if (M && M.e !== this.estilo) { M.o.forEach(o => o.stop()); M.g.disconnect(); M = this.mus = null; }
    if (!M) { if (!on) return; M = this.mus = { e: this.estilo, g: c.createGain(), f: c.createBiquadFilter(), o: [], next: c.currentTime + .1, n: 0 }; M.g.gain.value = 0; M.f.type = 'lowpass'; M.f.frequency.value = 400; M.f.Q.value = .7; M.f.connect(M.g); M.g.connect(this.out);
      const DR = [ // norte frío: re menor con brillo agudo · costa: sol grave y redondo · cordillera: quintas huecas en mi · ciudad: disonancia de segunda menor
        [[73.42, 'sawtooth', .18], [73.9, 'sawtooth', .14], [110, 'triangle', .3], [174.6, 'sine', .22], [440, 'sine', .05], [659.3, 'sine', .03]],
        [[49, 'sawtooth', .24], [49.4, 'sawtooth', .2], [98, 'triangle', .3], [146.8, 'sine', .2], [196, 'sine', .08]],
        [[82.41, 'triangle', .3], [123.5, 'triangle', .26], [164.8, 'sine', .2], [246.9, 'sine', .1], [82.9, 'sawtooth', .1]],
        [[65.41, 'sawtooth', .2], [69.3, 'sawtooth', .16], [130.8, 'triangle', .26], [138.6, 'sine', .12], [196, 'sine', .08]]][M.e] || [];
      for (const [hz, ty, gv] of DR) { const o = c.createOscillator(), g = c.createGain(); o.type = ty; o.frequency.value = hz; g.gain.value = gv; o.connect(g); g.connect(M.f); o.start(); M.o.push(o); }
      const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = .07; lg.gain.value = 120; l.connect(lg); lg.connect(M.f.frequency); l.start(); M.o.push(l); }
    const T = c.currentTime, k = on && this.on ? t : -1; M.g.gain.setTargetAtTime(k < 0 ? 0 : .045 + .075 * k, T, k < 0 ? .8 : 1.2); M.f.frequency.setTargetAtTime(380 + 1400 * Math.max(0, k), T, 1);
    if (k > .15) while (M.next < T + .3) { const at = M.next, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(k > .9 ? 82 : 62, at); o.frequency.exponentialRampToValueAtTime(38, at + .18); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.16 * k, at + .01); g.gain.exponentialRampToValueAtTime(.001, at + .32); o.connect(g); g.connect(this.out); o.start(at); o.stop(at + .35);
      if (k > .9 && M.n % 2) { const h = c.createOscillator(), hg = c.createGain(); h.type = 'square'; h.frequency.setValueAtTime(587, at); hg.gain.setValueAtTime(.018, at); hg.gain.exponentialRampToValueAtTime(.0005, at + .12); h.connect(hg); hg.connect(this.out); h.start(at); h.stop(at + .13); }
      const e = M.e; // adornos de cada capítulo
      if (e === 0 && M.n % 3 === 0) { const b0 = c.createOscillator(), bg = c.createGain(); b0.type = 'sine'; b0.frequency.value = [880, 987.8, 1174.7][M.n / 3 % 3 | 0]; bg.gain.setValueAtTime(.02 * (.4 + k), at); bg.gain.exponentialRampToValueAtTime(.0004, at + 1.4); b0.connect(bg); bg.connect(this.out); b0.start(at); b0.stop(at + 1.45); }
      if (e === 1) { const d2 = c.createOscillator(), dg = c.createGain(), t2 = at + (k > .9 ? .21 : .3); d2.frequency.setValueAtTime(110, t2); d2.frequency.exponentialRampToValueAtTime(55, t2 + .12); dg.gain.setValueAtTime(.1 * k, t2); dg.gain.exponentialRampToValueAtTime(.001, t2 + .2); d2.connect(dg); dg.connect(this.out); d2.start(t2); d2.stop(t2 + .22); }
      if (e === 2 && M.n % 4 === 2) { const fl = c.createOscillator(), fg = c.createGain(), vb = c.createOscillator(), vg = c.createGain(); fl.type = 'sine'; fl.frequency.value = [329.6, 392, 440, 493.9, 587.3][M.n * 7 % 5]; vb.frequency.value = 5.2; vg.gain.value = 4; vb.connect(vg); vg.connect(fl.frequency); fg.gain.setValueAtTime(0, at); fg.gain.linearRampToValueAtTime(.035 * (.5 + k), at + .12); fg.gain.exponentialRampToValueAtTime(.0005, at + 1.1); fl.connect(fg); fg.connect(this.out); fl.start(at); vb.start(at); fl.stop(at + 1.15); vb.stop(at + 1.15); }
      if (e === 3) { const nb = c.createBuffer(1, 1100, c.sampleRate), dd = nb.getChannelData(0); for (let i = 0; i < dd.length; i++) dd[i] = (Math.random() * 2 - 1) * (1 - i / dd.length); const ns = c.createBufferSource(), nf = c.createBiquadFilter(), ng = c.createGain(); ns.buffer = nb; nf.type = 'highpass'; nf.frequency.value = 6000; ng.gain.value = .05 * (.3 + k); ns.connect(nf); nf.connect(ng); ng.connect(this.out); ns.start(at + .2); }
      M.n++; M.next = at + (k > .9 ? .42 : lerp(1.25, .62, k)); }
    else M.next = Math.max(M.next, T);
    if (k < 0 && M.g.gain.value < .002) { M.o.forEach(o => o.stop()); M.g.disconnect(); this.mus = null; }
  },
  hist(key, tras) { // voz grabada del Coronel Aldana (historia.mp3); corta la anterior
    this.hstop(); const c = this.ctx, b = this.buf.historia, q = typeof HVOZ !== 'undefined' && HVOZ[key]; if (!c || !b || !q || !this.on) return false;
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = 1.05; s.connect(g); g.connect(this.out); s.start(c.currentTime + .05, q[0], q[1]); this.hs = s; if (tras) s.onended = () => { if (this.hs === s) tras(); }; return true; },
  hstop() { if (this.hs) { try { this.hs.onended = null; this.hs.stop(); } catch (e) {} this.hs = null; } },
  clip(who, tipo, x, z, vol = 1) { // frase grabada desde voces.mp3; devuelve false si no hay
    const c = this.ctx, b = this.buf.voces, L0 = typeof VOCES !== 'undefined' && VOCES[who] && VOCES[who][tipo]; if (!c || !b || !L0 || !this.on) return false;
    const k = who + tipo; let i = Math.random() * L0.length | 0; if (L0.length > 1 && i === this.last[k]) i = (i + 1) % L0.length; this.last[k] = i; const [t, len] = L0[i];
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g); let o = g;
    if (x !== undefined) { const [d, p] = this.place(x, z); g.gain.value = vol * clamp(1.15 - d / 26, .15, 1); if (c.createStereoPanner) { const pn = c.createStereoPanner(); pn.pan.value = p; g.connect(pn); o = pn; } const w = c.createGain(); w.gain.value = .25; g.connect(w); w.connect(this.rev); }
    o.connect(this.out); s.start(0, Math.max(0, t - .02), len + .1); return s;
  },
  hablar(id, tipo) {
    if (id === 'preso') id = 'piloto';
    if (this.cur) { try { this.cur.stop(); } catch { } } const s = this.clip(id, tipo, undefined, undefined, 1.1); if (s) { this.cur = s; return; }
    const L = FRASES[tipo] || FRASES.ok; this.habla(L[Math.random() * L.length | 0], TONO[id] || 1);
  },
  bed(n, vol, pan = 0, tau = .4) { // enciende, mueve o apaga un ambiente
    const c = this.ctx; let l = this.loop[n]; if (!c || (!l && (vol < .004 || !this.buf[n]))) return;
    if (!l) { const s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : null; s.buffer = this.buf[n]; s.loop = true; s.loopStart = .25; s.loopEnd = 14.25; g.gain.value = 0; s.connect(g); if (p) { g.connect(p); p.connect(this.out); } else g.connect(this.out); s.start(0, .25 + Math.random() * 13); l = this.loop[n] = { s, g, p, v: 0 }; }
    if (Math.abs(l.v - vol) > .002) { l.v = vol; l.g.gain.setTargetAtTime(vol, c.currentTime, tau); } if (l.p) l.p.pan.setTargetAtTime(pan, c.currentTime, .3); if (vol < .004 && !l.dying) { l.dying = c.currentTime; } else if (vol >= .004) l.dying = 0; if (l.dying && c.currentTime - l.dying > tau * 6) { l.s.stop(); delete this.loop[n]; }
  },
  scene(on) { // mezcla de ambientes según lo que rodea a la cámara
    if (!this.ctx) return; const T = on && L ? L.th : null, w = {}; for (const n of LOOPS) w[n] = [0, 0];
    if (T) { if (w[T.clima]) w[T.clima][0] = { nieve: .5, polvo: .8, lluvia: .42 }[T.clima]; else w.polvo[0] = .3; // bruma: viento suave if (T.clima === 'lluvia') w.nieve[0] = .12;
      if (L.def.agua && L.def.id !== 'cobre') { let b = 99, bx = 0, bz = 0; for (let i = 0; i < 24; i++) { const a = i * .262, s = Math.sin(a), c = Math.cos(a); for (let d = 0; d < 26; d += 2) if (L.wat(view.x + s * d, view.z + c * d) > 0) { if (d < b) { b = d; bx = s * d; bz = c * d; } break; } } if (b < 99) w.mar = [.5 * smooth(1 - b / 28), this.place(view.x + bx, view.z + bz)[1]]; }
      let fd = 99, fo, md = 99, mo; for (const o of L.objs) { const d = Math.hypot(o.x - view.x, o.z - view.z); if (o.done && d < fd) { fd = d; fo = o; } if (!o.done && o.type === 'generador' && d < md) { md = d; mo = o; } } if (fo) w.fuego = [.6 * smooth(1 - fd / 24), this.place(fo.x, fo.z)[1]]; if (mo) w.motor = [.32 * smooth(1 - md / 20), this.place(mo.x, mo.z)[1]];
      for (const j of G.jeeps || []) if (j.drv) { const d = Math.hypot(j.x - view.x, j.z - view.z); if (d < 32) { const v = (j.drv.path ? .42 : .2) * smooth(1 - d / 32); if (v > w.motor[0]) w.motor = [v, this.place(j.x, j.z)[1]]; } }
      if (G.alarm > 0 && !G.over) w.sirena = [.2, .2]; }
    for (const n of LOOPS) this.bed(n, w[n][0], w[n][1], n === 'sirena' ? .9 : .5);
  }
};
Snd.load();
