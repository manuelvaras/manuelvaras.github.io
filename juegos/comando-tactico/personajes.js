'use strict';
/* Personajes: malla continua con esqueleto, y animación calculada en cada cuadro.
   Los pies se apoyan de verdad (cinemática inversa), así que no resbalan al caminar. */
const matChar = (() => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, envMapIntensity: .75 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { tC: TEX.color, tN: TEX.relieve });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float mat;varying float vM;varying vec3 vR,vRN,vWN2;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=mat;vR=position;vRN=normal;')
      .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\nvWN2=normalize(mat3(modelMatrix)*objectNormal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vM;varying vec3 vR,vRN,vWN2;uniform float uSnow,uWet,uSand;uniform vec3 uTop;uniform highp sampler2DArray tC,tN;float gR,gMe;vec2 gQ;vec3 gN;' + NOISE + RELIEVE)
      .replace('#include <color_fragment>', `#include <color_fragment>
        int k=int(vM+.5);vec3 an=abs(vRN);gQ=an.x>an.z&&an.x>an.y?vR.zy:(an.y>an.z?vR.xz:vR.xy);gR=.9;gMe=0.;gN=vec3(0.,0.,1.);
        float n1=fb(gQ*9.+vR.z*3.),n2=fb(gQ*46.);
        if(k==0||k==4){vec4 t=vec4(gQ*(k==4?5.:7.),11.,0.);diffuseColor.rgb*=mix(1.,texture(tC,t.xyz).g*2.5,.6)*mix(.86,1.1,n1);gN=vec3(texture(tN,t.xyz).xy*2.-1.,1.);gN.xy*=k==4?1.7:.9;gR=k==4?1.:.93;}
        else if(k==1){diffuseColor.rgb*=mix(.95,1.05,n2);gR=.5+.12*n2;}
        else if(k==2){float w=smoothstep(.52,.75,n1);diffuseColor.rgb*=mix(.82,1.18,n2)*(1.+.35*w);gR=mix(.42,.7,w);gN.xy=(vec2(n2,fb(gQ*46.+4.))-.5)*.5;}
        else {float w=smoothstep(.6,.85,n1);gMe=.75;gR=mix(.34,.55,n2);diffuseColor.rgb*=1.+.6*w;}
        float up=smoothstep(.38,.85,vWN2.y+(n2-.5)*.8)*uSnow*(k==1?.15:.85);up=max(up,step(.93,n2)*uSnow*.6*(k==1?0.:1.));diffuseColor.rgb=mix(diffuseColor.rgb,uTop*.95,up);gR=mix(gR,.85,up);gMe*=1.-up;gN.xy*=1.-up*.7;
        if(uWet>.5){float dr=smoothstep(.45,.8,fb(vec2(gQ.x*14.,vR.y*2.5)));if(k!=1){diffuseColor.rgb*=.7-.12*dr;gR=mix(gR,.24,.75+.2*dr);}else gR=.28;}
        if(uSand>.5){float du=smoothstep(.75,.0,vR.y)*(k==1?.25:.6)+smoothstep(.6,.9,n1)*.15;diffuseColor.rgb=mix(diffuseColor.rgb,uTop*.85,du*.55);gR=mix(gR,1.,du);}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gMe;')
      .replace('#include <normal_fragment_maps>', 'normal=relieve(normal,vViewPosition,gQ,gN);')
      .replace('#include <emissivemap_fragment>', `float fr=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);totalEmissiveRadiance+=diffuseColor.rgb*fr*(k==1?vec3(.5,.18,.1):vec3(.30,.34,.40))+vec3(.02,.025,.035)*fr;`);
  };
  return m;
})();
const SIL = c => new THREE.MeshBasicMaterial({ color: c, depthFunc: THREE.GreaterDepth, depthWrite: false }), matSil = { men: SIL('#7fd0a0'), foe: SIL('#8a2a1c') };

const HU = { hips: [0, .95, 0], spine: [0, 1.07, 0], chest: [0, 1.22, 0], head: [0, 1.53, -.015], uarmL: [.182, 1.435, -.012], farmL: [.352, 1.215, -.03], uarmR: [-.182, 1.435, -.012], farmR: [-.352, 1.215, -.03], thighL: [.093, .93, 0], shinL: [.105, .5, .012], footL: [.112, .085, -.025], thighR: [-.093, .93, 0], shinR: [-.105, .5, .012], footR: [-.112, .085, -.025], gun: [0, 0, 0] };
const HN = Object.keys(HU), WRI = [.495, 1.012, .012], GEN = {};
const ARMADO = { lince: 'cuchillo', buho: 'fusil', soldado: 'fusil', oficial: 'pistola', sombra: 'fusil', marea: 'cuchillo', rueda: 'pistola', gato: 'cuchillo' };
function cuerpo(kind) {
  if (GEN[kind]) return GEN[kind]; const D = CUERPOS[kind === 'gato' ? 'chispa' : kind] || CUERPOS.piloto, raw = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
  const g = new THREE.BufferGeometry(), p = new Int16Array(raw(D.p)), P = new Float32Array(p.length); for (let i = 0; i < p.length; i++) P[i] = p[i] / 32767 * 2;
  const c = new Uint8Array(raw(D.c)), Cc = new Float32Array(c.length); for (let i = 0; i < c.length; i++) Cc[i] = (c[i] / 255) ** 2;
  if (kind === 'preso') { const mm = new Uint8Array(raw(D.m)); for (let i = 0; i < mm.length; i++) if (mm[i] === 0 || mm[i] === 4) { const l = (Cc[i * 3] + Cc[i * 3 + 1] + Cc[i * 3 + 2]) / 3; Cc[i * 3] = Cc[i * 3 + 1] = l * 1.1 + .03; Cc[i * 3 + 2] = l * 1.2 + .04; } } // ropa gris de prisionero
  if (kind === 'rueda') { const mm = new Uint8Array(raw(D.m)); for (let i = 0; i < mm.length; i++) if (mm[i] === 0 || mm[i] === 4) { const l = (Cc[i * 3] + Cc[i * 3 + 1] + Cc[i * 3 + 2]) / 3; Cc[i * 3] = l * .95 + .07; Cc[i * 3 + 1] = l * .6 + .035; Cc[i * 3 + 2] = l * .36 + .015; } } // chaqueta de cuero del conductor
  if (kind === 'gato') { const mm = new Uint8Array(raw(D.m)); for (let i = 0; i < mm.length; i++) if (mm[i] !== 1) { const l = (Cc[i * 3] + Cc[i * 3 + 1] + Cc[i * 3 + 2]) / 3, k = .1 + l * .35; Cc[i * 3] = k * .9; Cc[i * 3 + 1] = k * .82; Cc[i * 3 + 2] = k * 1.05; } } // malla oscura de la ladrona
  if (kind === 'marea') { const mm = new Uint8Array(raw(D.m)); for (let i = 0; i < mm.length; i++) if (mm[i] !== 1) { const k = mm[i] === 3 ? 1 : .18 + .1 * (Cc[i * 3] + Cc[i * 3 + 1]); Cc[i * 3] = .028 * k * 4; Cc[i * 3 + 1] = .04 * k * 4; Cc[i * 3 + 2] = .05 * k * 4; } } // traje de neopreno del buzo
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(raw(D.n)), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(Cc, 3)); g.setAttribute('mat', new THREE.BufferAttribute(new Float32Array(new Uint8Array(raw(D.m))), 1));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(raw(D.s)), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(raw(D.w)), 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(raw(D.i)), 1));
  g.boundingSphere = new THREE.Sphere(new V3(0, .9, 0), 1.5); g.userData.fijo = true;
  const l = new THREE.BufferGeometry(); for (const n in g.attributes) l.setAttribute(n, g.attributes[n]); l.setIndex(D.j ? new THREE.BufferAttribute(new Uint16Array(raw(D.j)), 1) : g.index); l.boundingSphere = g.boundingSphere; l.userData.fijo = true; g.userData.lejos = l;
  return GEN[kind] = g;
}
function person(kind, foe) {
  const g = new THREE.Group(), geo = cuerpo(kind === 'sombra' ? 'soldado' : kind); /* la espía viste el uniforme enemigo */ g.pose = new THREE.Group(); g.add(g.pose); g.pose.scale.setScalar(1.08);
  const bones = HN.map(n => { const b = new THREE.Bone(); b.position.fromArray(HU[n]); g.pose.add(b); return b; }), inv = HN.map(n => new THREE.Matrix4().makeTranslation(-HU[n][0], -HU[n][1], -HU[n][2]));
  g.b = Object.fromEntries(HN.map((n, i) => [n, bones[i]])); g.sk = new THREE.Skeleton(bones, inv);
  const mk = (mat, ord) => { const m = new THREE.SkinnedMesh(geo, mat); m.bindMode = 'attached'; m.bind(g.sk, new THREE.Matrix4()); m.boundingSphere = new THREE.Sphere(new V3(0, .9, 0), 1.9); m.renderOrder = ord; g.pose.add(m); return m; };
  g.body = mk(matChar, 2); g.body.castShadow = g.body.receiveShadow = true; g.sil = mk(foe ? matSil.foe : matSil.men, 1); g.sil.geometry = geo.userData.lejos; g.geoC = geo; g.geoL = geo.userData.lejos;
  Object.assign(g, { kind, arma: ARMADO[kind], fem: kind === 'chispa' || kind === 'gato', ph: Math.random() * 6.28, sp: 0, cr: 0, dd: 0, bz: 0, am: 0, st: 0, th: 0, rec: 0, hd: 0, t: Math.random() * 50, seed: Math.random(), lx: 0 }); animate(g, 0, false, false, 0); return g;
}

/* --- utilidades de pose (espacio del cuerpo, z hacia delante, izquierda = +x) --- */
const qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), mA = new THREE.Matrix4(), mB = new THREE.Matrix4(), eA = new THREE.Euler(0, 0, 0, 'YXZ'), vX = new V3(), vY = new V3(), vZ = new V3();
const eul = (q, x, y = 0, z = 0) => q.setFromEuler(eA.set(x, y, z));
function base(m, d, pole) { vY.copy(d).normalize(); vX.crossVectors(vY, pole).normalize(); vZ.crossVectors(vX, vY); return m.makeBasis(vX, vY, vZ); }
const REST = {}; for (const [a, b, q, pole] of [['uarmL', HU.uarmL, HU.farmL, [0, 0, -1]], ['farmL', HU.farmL, WRI, [0, 0, -1]], ['thighL', HU.thighL, HU.shinL, [0, 0, 1]], ['shinL', HU.shinL, HU.footL, [0, 0, 1]]]) for (const s of [1, -1]) { const d = new V3(...q).sub(new V3(...b)); d.x *= s; REST[a.slice(0, -1) + (s > 0 ? 'L' : 'R')] = { len: d.length(), inv: base(new THREE.Matrix4(), d, new V3(...pole)).clone().transpose() }; }
const iD = new V3(), iE = new V3(), iP = new V3(), iU = new V3(), iF = new V3();
function limb(g, up, lo, S, T, pole) { // dos huesos: del hombro o la cadera al objetivo, con el codo o la rodilla hacia "pole"
  const a = REST[up].len, b = REST[lo].len, U = g.b[up], O = g.b[lo]; iD.subVectors(T, S); let d = iD.length(); const mx = (a + b) * .9985; if (d > mx) { iD.multiplyScalar(mx / d); d = mx; } if (d < .12) d = .12; iD.normalize();
  iP.copy(pole).addScaledVector(iD, -pole.dot(iD)); if (iP.lengthSq() < 1e-5) iP.set(0, 0, 1); iP.normalize(); const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x)); iE.copy(S).addScaledVector(iD, x).addScaledVector(iP, h);
  U.position.copy(S); O.position.copy(iE); iU.subVectors(iE, S); iF.copy(S).addScaledVector(iD, d).sub(iE); const pl = up[0] === 'u' ? iP : iP; U.quaternion.setFromRotationMatrix(base(mA, iU, pl).multiply(REST[up].inv)); O.quaternion.setFromRotationMatrix(base(mA, iF, pl).multiply(REST[lo].inv)); return O;
}
const hB = new V3(), T1 = new V3(), T2 = new V3(), T3 = new V3(), PO = new V3(), qC = new THREE.Quaternion(), qH = new THREE.Quaternion(), qS = new THREE.Quaternion(), qG = new THREE.Quaternion(), qI = new THREE.Quaternion();
const local = (o, bone, rest) => o.sub(T3.fromArray(HU[rest])).applyQuaternion(bone.quaternion).add(bone.position);
const mix3 = (o, a, b, t) => o.set(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));
/* posturas del arma respecto al pecho: posición y giro */
const GUN = { porte: [[-.05, 1.135, .235], [.10, 1.02, .50]], correr: [[-.03, 1.17, .225], [-.30, 1.10, .62]], apunta: [[-.115, 1.445, .30], [0, .02, 0]] };
const qg1 = new THREE.Quaternion(), qg2 = new THREE.Quaternion();

function animate(g, speed, crouch, dead, dt, busy) {
  const B = g.b, k = r => 1 - Math.exp(-dt * r); g.t += dt; g.sp += (speed - g.sp) * k(9); if (g.sp < .02) g.sp = 0;
  g.cr += ((crouch ? 1 : 0) - g.cr) * k(7); g.bz += ((busy ? 1 : 0) - g.bz) * k(6); g.am += ((g.aim ? 1 : 0) - g.am) * k(9); g.hd += ((g.held ? 1 : 0) - g.hd) * k(12); g.ca = (g.ca || 0) + ((g.carry ? 1 : 0) - (g.ca || 0)) * k(7);
  g.dd = dead ? Math.min(1, g.dd + dt / .95) : Math.max(0, g.dd - dt * 3); g.st = Math.max(0, g.st - dt / .62); g.th = Math.max(0, g.th - dt / .7); g.rec *= Math.exp(-dt * 11);
  const sp = g.sp, run = smooth((sp - 3) / 1.6), mv = smooth(sp / .9), cr = Math.max(g.cr, 0), kn = g.bz, dd = g.dd, step = lerp(lerp(.52, .74, smooth(sp / 2.8)), 1.12, run) * (1 - cr * .22) * (g.fem ? .95 : 1);
  g.ph = (g.ph + dt * sp / 1.08 / (2 * step) * 6.2832) % 6.2832; const ph = g.ph, br = Math.sin(g.t * 1.7 + g.seed * 6), id = 1 - mv, st = lerp(.63, .40, run), D = 2 * step * st;
  const fall = dd <= 0 ? 0 : smooth((dd - .22) / .62) ** 1.4, buck = smooth(dd / .4), lim = smooth(dd / .7), way = g.seed > .5 ? 1 : -1;
  /* caderas */
  const hy = .945 - .022 * mv - run * .035 + Math.cos(ph * 2) * lerp(.014, .036, run) * mv - cr * .30 - kn * .40 * (1 - cr * .5) + br * .003 * id - buck * (1 - fall) * .30, sway = Math.sin(ph) * .020 * mv * (1 - run * .5) + Math.sin(g.t * .55 + g.seed * 9) * .016 * id;
  B.hips.position.set(sway, hy, -cr * .05 - kn * .04 + g.st * 0); const tw = -Math.sin(ph) * lerp(.10, .17, run) * mv, roll = Math.cos(ph) * .035 * mv; eul(B.hips.quaternion, cr * .30 + run * .10 + kn * .12, tw * -.7, roll * -1);
  /* tronco: columna y pecho giran al revés que la cadera */
  const lean = .03 + run * .14 + mv * .035 + cr * .34 + kn * .42 + g.ca * .16 - g.am * .02 * id, stab = Math.sin(g.st * Math.PI), thr = g.th, wind = thr > .55 ? (1 - thr) / .45 : thr / .55;
  T1.set(0, .12, 0).applyQuaternion(B.hips.quaternion); B.spine.position.copy(B.hips.position).add(T1); eul(B.spine.quaternion, B_x(cr * .30 + run * .10 + kn * .12, lean, .6), tw * .4 + stab * -.15, roll * .4);
  T1.set(0, .15, 0).applyQuaternion(B.spine.quaternion); B.chest.position.copy(B.spine.position).add(T1); eul(B.chest.quaternion, lean + cr * .14 + br * .012 * id + g.rec * -.05, tw * 1.5 + g.am * (g.arma === 'fusil' ? .10 : 0) + stab * .42 - (thr > 0 ? (thr > .55 ? -.5 : .5) * wind : 0), -roll * .6);
  if (dd > 0) { qC.copy(B.chest.quaternion); eul(qS, lerp(0, way * -.10, lim), .22 * (g.seed - .5) * lim, .10 * way * lim); B.chest.quaternion.slerp(qS, fall); B.spine.quaternion.slerp(qS, fall * .8); B.hips.quaternion.slerp(qI, fall); }
  if (g.hd > .01) { eul(qS, .55); B.spine.quaternion.slerp(qS, g.hd); T1.set(0, .15, 0).applyQuaternion(B.spine.quaternion); B.chest.position.copy(B.spine.position).add(T1); eul(qS, 1.15); B.chest.quaternion.slerp(qS, g.hd); }
  /* cabeza: mantiene la vista estable y mira alrededor */
  T1.set(0, .31, -.015).applyQuaternion(B.chest.quaternion); B.head.position.copy(B.chest.position).add(T1); g.lk = (g.lk || 0) + ((Math.sin(g.t * .43 + g.seed * 20) * .5 + Math.sin(g.t * .19 + g.seed * 7) * .4) * id * (1 - g.am) * (1 - kn) - (g.lk || 0)) * k(2.5);
  eul(B.head.quaternion, lean * .35 + kn * .35 + g.am * .06 - cr * .05, g.lk + (g.am && g.arma === 'fusil' ? .04 : 0), g.am * (g.arma === 'fusil' ? -.12 : 0)); if (dd > 0 || g.hd > .01) { eul(qS, g.hd * 1.45 + .15 * way * fall, .5 * way * fall, .25 * fall); B.head.quaternion.slerp(qS, Math.max(lim, g.hd)); }
  /* piernas */
  for (const [s, L] of [[1, 'L'], [-1, 'R']]) {
    const p = ((ph / 6.2832) + (s > 0 ? 0 : .5)) % 1; let z, y = 0, pit = 0; if (p < st) { const u = p / st; z = lerp(D / 2, -D / 2, u); pit = lerp(-.32, 0, smooth(u / .16)) * (1 - run * .6) + smooth((u - .62) / .38) * lerp(.55, .8, run); } else { const u = (p - st) / (1 - st), e = smooth(u); z = lerp(-D / 2, D / 2, lerp(u, e, .7)); y = Math.sin(u * Math.PI) ** 1.2 * lerp(.075, .24, run) + (1 - u) ** 3 * .05; pit = lerp(lerp(.55, .95, run), -.32 * (1 - run * .5), smooth(u * 1.1)); }
    const wide = .012 + cr * .055 + g.am * .03 * id, sx = s * (.108 - .022 * mv + wide), sz = id * (s * (cr * .16 + g.am * .11 * (g.arma === 'fusil' ? 1 : .6) + .02)) + kn * (s > 0 ? .20 : -.22) * id - .02;
    T2.set(lerp(sx, s * .085 + s * cr * .03, mv), .085 + y * mv + smooth(Math.abs(pit) * mv) * .035 * (pit > 0 ? 1 : .4) + (kn > 0 && s < 0 ? kn * .05 : 0), z * mv + sz - .025 + sp * .008); let toe = s * (.16 + cr * .1) * id + s * .06, pi = pit * mv + (s < 0 ? kn * .75 : 0);
    if (dd > 0) { const w = s * way > 0; mix3(T1, [T2.x, T2.y, T2.z], [s * (.13 + g.seed * .10), w ? .13 : .20, w ? .02 : -way * .16 * 0 + .12], fall); T2.copy(T1); pi = lerp(pi, .75, fall); toe = lerp(toe, s * .6, fall); }
    T1.set(s * .093, -.02, 0).applyQuaternion(B.hips.quaternion).add(B.hips.position); if (g.hd > .01) { mix3(hB, [T2.x, T2.y, T2.z], [s * .11, .24, .62], g.hd); T2.copy(hB); } PO.set(s * (.10 + cr * .42 * id), 0, 1);
    limb(g, 'thigh' + L, 'shin' + L, T1, T2, PO); T3.fromArray(HU.footL); const F = B['foot' + L], shin = B['shin' + L]; hB.set(HU['foot' + L][0] - HU['shin' + L][0], HU['foot' + L][1] - HU['shin' + L][1], HU['foot' + L][2] - HU['shin' + L][2]).applyQuaternion(shin.quaternion).add(shin.position); F.position.copy(hB); eul(F.quaternion, pi, toe); if (g.hd > .01) F.quaternion.slerp(shin.quaternion, g.hd);
  }
  /* brazos y arma */
  const C = B.chest, rif = g.arma === 'fusil', sw = Math.sin(ph) * mv * lerp(.20, .34, run), bend = lerp(.05, .30, run), lx = Math.max(lim * .999, g.hd);
  if (rif) {
    const [p0, r0] = GUN.porte, [p1, r1] = GUN.correr, [p2, r2] = GUN.apunta; eul(qg1, ...r0); eul(qg2, ...r1); qg1.slerp(qg2, run); eul(qg2, ...r2); qB.copy(C.quaternion).invert(); qg2.premultiply(eul(qC, 0, 0)).premultiply(qB); qg1.slerp(qg2, g.am);
    mix3(T1, p0, p1, run); mix3(T2, [T1.x, T1.y + Math.cos(ph * 2) * .008 * mv + br * .003, T1.z], p2, g.am); T2.z -= g.rec * .06; T2.y += g.rec * .012; local(T2, C, 'chest'); B.gun.position.copy(T2); B.gun.quaternion.copy(C.quaternion).multiply(qg1); if (g.rec > .02) B.gun.quaternion.multiply(eul(qS, -g.rec * .09));
  }
  for (const [s, L] of [[1, 'L'], [-1, 'R']]) {
    T1.set(s * .182, 1.435, -.012); if (g.th > 0 && s < 0) T1.y += .02; local(T1, C, 'chest'); const S = iS[s > 0 ? 0 : 1].copy(T1);
    if (rif && lx < .5) { T2.set(s > 0 ? .012 : -.012, s > 0 ? -.075 : -.115, s > 0 ? .225 : -.125).applyQuaternion(B.gun.quaternion).add(B.gun.position); PO.set(s * lerp(.75, .55, g.am), -1, -.35).applyQuaternion(C.quaternion); }
    else {
      const a = s * -sw, up = s > 0 ? 1 : -1; mix3(T2, [s * (.238 - run * .03), .965 + Math.abs(sw) * .10 + bend * .85, .065 + bend * .75], [s * .236, .955, .055], id); T2.z += a * 1.15; T2.y += Math.max(0, a) * .45 * (1 + run); T2.y += br * .004 * id;
      if (cr > 0) { T2.y += cr * .10; T2.z += cr * .10; } if (g.arma === 'cuchillo' && s < 0) { T2.y += .10 * cr + .02; T2.z += .05 + .08 * cr; }
      if (kn > .01) { const w = Math.sin(g.t * 9 + s) * .018; mix3(hB, [T2.x, T2.y, T2.z], [s * .095, .865 + w, .40 + w], kn); T2.copy(hB); }
      if (g.am > .01 && !rif) { mix3(hB, [T2.x, T2.y, T2.z], s < 0 ? [-.045, 1.405 + g.rec * .05, .50 - g.rec * .06] : [.015, 1.370, .455], g.am); T2.copy(hB); }
      if (g.ca > .01 && s > 0) { mix3(hB, [T2.x, T2.y, T2.z], [.17, 1.44, .20], g.ca); T2.copy(hB); }
      if (g.st > 0) { const f = g.st, o = f > .6 ? (1 - f) / .4 : f / .6; mix3(hB, [T2.x, T2.y, T2.z], s < 0 ? (f > .72 ? [-.30, 1.18, .02] : [-.02, 1.30, .56]) : [.06, 1.42, .47], smooth(o * 1.6)); T2.copy(hB); }
      if (g.th > 0 && s < 0) { const f = g.th; mix3(hB, [T2.x, T2.y, T2.z], f > .55 ? [-.34, 1.66, -.20] : [-.10, 1.52, .50], smooth(wind * 1.5)); T2.copy(hB); }
      local(T2, C, 'chest'); PO.set(s * (.55 + cr * .3), -.35, -1).applyQuaternion(C.quaternion);
    }
    if (lx > 0) { if (g.hd > .5) hB.copy(S).add(vDn.set(s * .03, -.10, .50)); else { hB.set(s * (.42 + g.seed * .10), 1.22 + s * way * .24, way * -.02 + .02); local(hB, C, 'chest'); } T2.lerp(hB, lx); PO.set(s, -.2, -.6); }
    const F = limb(g, 'uarm' + L, 'farm' + L, S, T2, PO);
    if (s < 0 && !rif && g.arma) { T1.set(-.545 + .352, .94 - 1.215, .03 + .03).applyQuaternion(F.quaternion); B.gun.position.copy(F.position).add(T1); iF.subVectors(B.gun.position, F.position).normalize(); const aim = g.arma === 'pistola' ? 1 : .55; vFw.set(0, 0, 1).applyQuaternion(C.quaternion); iF.lerp(vFw, g.arma === 'pistola' ? .35 + .65 * g.am : .75).normalize(); vUp.set(0, 1, 0).applyQuaternion(C.quaternion); vX.crossVectors(vUp, iF).normalize(); vY.crossVectors(iF, vX); B.gun.quaternion.setFromRotationMatrix(mA.makeBasis(vX, vY, iF)); if (g.arma === 'pistola' && g.am < .5 && !g.alerta) B.gun.position.y -= 50; }
  }
  if (rif && lx > 0) { T1.set(-.42, .02, .35 * way); B.gun.position.lerp(T1, lx * .9); eul(qS, -1.45, .7); if (dd > .2) B.gun.quaternion.slerp(qS, lx); if (g.hd > .3) B.gun.position.y = -60; }
  /* caída: el cuerpo pivota desde los pies y rebota apenas al llegar al suelo */
  const bo = dd > .84 && dd < 1 ? Math.sin((dd - .84) / .16 * Math.PI) * .05 : 0, an = -way * (1.53 - bo) * fall; g.pose.rotation.x = lerp(an, 1.5, g.hd); g.pose.position.set(0, lerp((.185 + bo * .4) * fall, 1.52, g.hd), lerp(way * .55 * fall, -.98, g.hd)); if (g.hd > .5) g.pose.position.x = -.02;
}
const B_x = (a, b, t) => lerp(a, b, t), iS = [new V3(), new V3()], vDn = new V3(), vFw = new V3(), vUp = new V3();
