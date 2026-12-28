'use strict';
/* Motor del mundo: geometría por piezas, materiales procedurales, agua, partículas y revelado final. */
const W = 60, H = 44, MARG = 22;           // tamaño del campo en metros (1 casilla = 1 m)
const V3 = THREE.Vector3, C3 = THREE.Color;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
let seed = 1;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const rr = (a, b) => a + (b - a) * rnd();
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function vnoise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j);
  return lerp(lerp(h2(i, j), h2(i + 1, j), u), lerp(h2(i, j + 1), h2(i + 1, j + 1), u), v);
}
const fbm = (x, y) => vnoise(x, y) * .55 + vnoise(x * 2.1, y * 2.1) * .3 + vnoise(x * 4.3, y * 4.3) * .15;

/* ---------- constructor de geometría fusionada ---------- */
const K = { liso: 0, ladrillo: 1, tabla: 2, chapa: 3, piedra: 4, teja: 5, hoja: 6, tela: 7, metal: 8 };
class Builder {
  constructor() { this.p = []; this.n = []; this.c = []; this.k = []; this.base = new THREE.Matrix4(); }
  add(geo, m, color, kind = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo, mm = this.base.clone().multiply(m);
    const nm = new THREE.Matrix3().getNormalMatrix(mm), P = g.attributes.position, N = g.attributes.normal;
    const v = new V3(), c = new C3(color), j = 1 + (rnd() - .5) * .1;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(mm); this.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z);
      this.c.push(c.r * j, c.g * j, c.b * j); this.k.push(kind);
    }
    return this;
  }
  mesh(mat) {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3));
    g.setAttribute('color', f(this.c, 3)); g.setAttribute('kind', f(this.k, 1));
    const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
  }
  static M(x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    return new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new V3(sx, sy, sz));
  }
  box(x, y, z, w, h, d, col, kind = 0, ry = 0, rx = 0, rz = 0) { return this.add(GEO.box, Builder.M(x, y + h / 2, z, rx, ry, rz, w, h, d), col, kind); }
  cyl(x, y, z, r1, r2, h, col, kind = 0, seg = 10, rx = 0, ry = 0, rz = 0) {
    return this.add(new THREE.CylinderGeometry(r2, r1, h, seg), Builder.M(x, y + h / 2, z, rx, ry, rz), col, kind);
  }
  ball(x, y, z, r, col, kind = 0, sx = 1, sy = 1, sz = 1, det = 10) { return this.add(new THREE.SphereGeometry(r, det, Math.max(5, det * .7 | 0)), Builder.M(x, y, z, 0, 0, 0, sx, sy, sz), col, kind); }
  limb(a, b, r1, r2, col, kind = 0) {
    const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), L = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize());
    this.add(new THREE.CylinderGeometry(r2, r1, L, 8), new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(.5), q, new V3(1, 1, 1)), col, kind);
    this.ball(...a, r1, col, kind, 1, 1, 1, 8); this.ball(...b, r2, col, kind, 1, 1, 1, 8); return this;
  }
  prism(x, y, z, w, h, d, col, kind = 0, ry = 0) {      // techo o tienda a dos aguas; cumbrera a lo largo de z
    const s = w / 2, t = d / 2, q = [[-s, 0, t], [s, 0, t], [0, h, t], [s, 0, -t], [-s, 0, -t], [0, h, -t],
      [-s, 0, -t], [-s, 0, t], [0, h, t], [-s, 0, -t], [0, h, t], [0, h, -t], [s, 0, t], [s, 0, -t], [0, h, -t], [s, 0, t], [0, h, -t], [0, h, t]];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.flat(), 3)); g.computeVertexNormals();
    return this.add(g, Builder.M(x, y, z, 0, ry), col, kind);
  }
}
const GEO = { box: new THREE.BoxGeometry(1, 1, 1) };

/* ---------- materiales ---------- */
const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.5+vn(p*2.03+7.1)*.3+vn(p*4.1+3.7)*.2;}`;
const U = { uSnow: { value: 0 }, uWet: { value: 0 }, uSand: { value: 0 }, uTime: { value: 0 }, uTop: { value: new C3(1, 1, 1) } };
function solidMat() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .88, metalness: 0 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float kind;uniform float uTime;varying float vK;varying vec3 vWP,vWN;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vK=kind; vWN=normalize(mat3(modelMatrix)*normal); vec4 wq=modelMatrix*vec4(position,1.); vWP=wq.xyz;
        if(kind>5.5&&kind<6.5){float s=sin(uTime*1.3+wq.x*.7+wq.z*.5)*.035*max(0.,position.y-.4)*.4;transformed.x+=s;transformed.z+=s*.6;}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vK;varying vec3 vWP,vWN;uniform float uSnow,uWet,uSand;uniform vec3 uTop;float gH,gR;' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 an=abs(vWN); vec2 q=an.y>.8?vWP.xz:(an.x>an.z?vec2(vWP.z,vWP.y):vec2(vWP.x,vWP.y));
        float n1=fb(q*1.7),n2=fb(q*9.); gH=0.; gR=.88; int k=int(vK+.5);
        float g=mix(.78,1.16,n1)*mix(.9,1.1,n2);
        if(k==1){vec2 b=q*vec2(2.2,5.2);b.x+=.5*mod(floor(b.y),2.);vec2 f=fract(b);float e=smoothstep(0.,.09,f.x)*smoothstep(0.,.16,f.y);
          g*=mix(.62,mix(.8,1.18,h21(floor(b))),e);gH=e*.02;}
        else if(k==2){float b=q.x*4.;if(an.y>.8)b=q.y*4.;float e=smoothstep(0.,.1,fract(b))*smoothstep(1.,.9,fract(b));
          g*=mix(.5,mix(.78,1.15,h21(vec2(floor(b),3.))),e)*mix(.85,1.1,vn(q*vec2(26.,2.)));gH=e*.015;}
        else if(k==3){float w=sin(q.x*22.);g*=.9+.16*w;gH=w*.012;gR=.55;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.07,.03),smoothstep(.58,.8,n1)*.7);}
        else if(k==4){gH=n2*.02;g*=mix(.85,1.1,smoothstep(.35,.6,fb(q*.6)));g*=1.-.35*smoothstep(.9,0.,vWP.y)*n1;}
        else if(k==5){vec2 b=q*vec2(3.4,4.6);b.x+=.5*mod(floor(b.y),2.);vec2 f=fract(b);g*=mix(.55,1.1,smoothstep(0.,.3,f.y))*mix(.8,1.15,h21(floor(b)));gH=f.y*.014;}
        else if(k==6||k==9){g*=mix(.6,1.35,vn(vWP.xz*7.+vWP.y*5.));gH=n2*.05;gR=.95;}
        else if(k==7){g*=.95+.05*sin(q.x*60.)*sin(q.y*60.);gH=n1*.05;}
        else if(k==8){gR=.45;g*=mix(.8,1.1,n2);}
        diffuseColor.rgb*=g;
        float up=smoothstep(.35,.75,vWN.y+(n1-.5)*.35);
        float top=up*max(uSnow,uSand*.55); if(k==8||k==0)top*=.75;if(k==9)top*=.3;
        diffuseColor.rgb=mix(diffuseColor.rgb,uTop*mix(.88,1.05,n2),top); gH*=1.-top; gR=mix(gR,.8,top);
        diffuseColor.rgb*=1.-.28*uWet; gR=mix(gR,.5,uWet*(.5+.5*n1));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
      .replace('#include <normal_fragment_maps>', `vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);float hx=dFdx(gH),hy=dFdy(gH);
        vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);
        normal=normalize(abs(dt)*normal-sign(dt)*(hx*r1+hy*r2)*1.);`);
  };
  return m;
}
const matSolid = solidMat();
const matChar = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 });
const matGlow = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });

function groundMat(map) {
  const m = new THREE.MeshStandardMaterial({ map, roughness: .95 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;uniform float uSnow,uWet,uSand,uTime;float gH,gR;' + NOISE)
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec2 q=vWP.xz;float a=fb(q*1.1),b=fb(q*7.);
        float rip=sin((q.x*.8+q.y*2.+a*3.2)*3.2);
        gH=b*.045+a*.10+uSand*rip*.022; gR=.93;
        diffuseColor.rgb*=mix(.84,1.13,b)*mix(.92,1.08,a);
        float lum=dot(diffuseColor.rgb,vec3(.33));
        float sp=step(.988,h21(floor(q*26.)));gR=mix(gR,.35,sp*uSnow*step(.3,lum));
        float pud=uWet*smoothstep(.56,.64,fb(q*.42+9.));
        diffuseColor.rgb*=1.-.5*pud;gR=mix(gR,.62,pud);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.095,.1),pud*.6);gH*=1.-pud;
        vec2 rc=floor(q*2.5),rf=fract(q*2.5)-.5;float rt=fract(uTime*1.4+h21(rc));float ring=sin((length(rf)-rt*.5)*42.)*smoothstep(.5,.1,length(rf))*(1.-rt);
        gH+=pud*ring*.0015;
        float shore=smoothstep(-.02,-.5,vWP.y)*step(vWP.y,0.);diffuseColor.rgb*=1.-.55*shore;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
      .replace('#include <normal_fragment_maps>', `vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);float hx=dFdx(gH),hy=dFdy(gH);
        vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);
        normal=normalize(abs(dt)*normal-sign(dt)*(hx*r1+hy*r2)*1.);`);
  };
  m.customProgramCacheKey = () => 'ground';
  return m;
}
function waterMat(th) {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { t: U.uTime, deep: { value: new C3(th.agua[0]) }, shal: { value: new C3(th.agua[1]) }, sky: { value: new C3(th.agua[2]) }, sun: { value: new V3(...th.sol).normalize() }, sunC: { value: new C3(th.solC).multiplyScalar(th.solI) },
      fogC: { value: new C3(th.niebla) }, fogN: { value: 40 }, fogF: { value: 100 } },
    vertexShader: `attribute float dep;varying float d;varying vec3 w;varying float fz;void main(){d=dep;w=position;vec4 v=modelViewMatrix*vec4(position,1.);fz=-v.z;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `uniform float t,fogN,fogF;uniform vec3 deep,shal,sky,sun,sunC,fogC;varying float d,fz;varying vec3 w;${NOISE}
      float hh(vec2 p){return fb(p*.55+vec2(t*.16,t*.1))*.7+fb(p*1.15-vec2(t*.22,-t*.13))*.3;}
      void main(){vec2 p=w.xz;float e=.12;float a=hh(p);vec3 n=normalize(vec3((a-hh(p+vec2(e,0)))*.8,e*2.4,(a-hh(p+vec2(0,e)))*.8));
      vec3 v=normalize(cameraPosition-w);float fr=.03+.97*pow(1.-max(dot(n,v),0.),4.);
      vec3 c=mix(shal,deep,smoothstep(0.,1.5,d));c=mix(c,sky,clamp(fr*.8,0.,1.));
      float s=pow(max(dot(n,normalize(sun+v)),0.),180.);c+=min(sunC*s,vec3(.7))*.28;
      float f=smoothstep(.42,0.,d+(fb(p*2.6+t*.1)-.5)*.5+sin(t*.9+a*6.)*.06);c=mix(c,sky*1.6+.06,f*.6);
      c=mix(c,fogC,smoothstep(fogN,fogF,fz));gl_FragColor=vec4(c,smoothstep(-.05,.35,d)*.55+.42);}` });
}

/* ---------- partículas ---------- */
class Parts {
  constructor(n, add) {
    this.n = n; this.i = 0; this.a = Array.from({ length: n }, () => ({ l: 0 }));
    const g = this.g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('col', new THREE.BufferAttribute(new Float32Array(n * 4), 4)); g.setAttribute('siz', new THREE.BufferAttribute(new Float32Array(n), 1));
    this.m = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { px: Parts.px },
      vertexShader: 'attribute vec4 col;attribute float siz;uniform float px;varying vec4 c;varying float r;void main(){c=col;r=siz*7.+position.x;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(siz*px/-v.z,420.);}',
      fragmentShader: `varying vec4 c;varying float r;${NOISE}void main(){vec2 p=gl_PointCoord*2.-1.;float d=length(p);float a=smoothstep(1.,.1,d+(fb(p*1.6+r)-.5)*.8);if(a*c.a<.004)discard;gl_FragColor=vec4(c.rgb*(1.12-.35*p.y*-1.*.6),a*c.a);}` }));
    this.m.frustumCulled = false; this.m.renderOrder = 8;
  }
  emit(x, y, z, vx, vy, vz, life, s0, s1, r, g, b, a, grav = 0) {
    Object.assign(this.a[this.i = (this.i + 1) % this.n], { x, y, z, vx, vy, vz, l: life, L: life, s0, s1, r, g, b, a, grav });
  }
  update(dt) {
    const P = this.g.attributes.position.array, C = this.g.attributes.col.array, S = this.g.attributes.siz.array;
    this.a.forEach((p, i) => {
      if (p.l <= 0) { S[i] = 0; C[i * 4 + 3] = 0; return; }
      p.l -= dt; p.vy -= p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .05 && p.grav > 0) { p.y = .05; p.vy *= -.3; p.vx *= .6; p.vz *= .6; }
      const k = clamp(p.l / p.L, 0, 1); P[i * 3] = p.x; P[i * 3 + 1] = p.y; P[i * 3 + 2] = p.z;
      C[i * 4] = p.r * (.35 + .65 * k); C[i * 4 + 1] = p.g * (.2 + .8 * k); C[i * 4 + 2] = p.b * (.2 + .8 * k); C[i * 4 + 3] = p.a * Math.min(1, k * 2, (1 - k) * 8); S[i] = lerp(p.s1, p.s0, k);
    });
    for (const k of ['position', 'col', 'siz']) this.g.attributes[k].needsUpdate = true;
  }
}
Parts.px = { value: 1000 };

function weather(type, n) {                        // nieve, lluvia o polvo que envuelve a la cámara
  const g = new THREE.BufferGeometry(), rain = type === 'lluvia', p = [], e = [];
  for (let i = 0; i < n; i++) { const a = [Math.random() * 44, Math.random() * 22, Math.random() * 44]; p.push(...a); e.push(0); if (rain) { p.push(...a); e.push(1); } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('e', new THREE.Float32BufferAttribute(e, 1));
  const vel = { nieve: '-.9,-1.9,.5', lluvia: '-2.,-24.,1.', polvo: '2.4,-.12,.7' }[type];
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t: U.uTime, px: Parts.px, o: { value: new V3() } },
    vertexShader: `attribute float e;uniform float t,px;uniform vec3 o;varying float a;void main(){vec3 b=vec3(44.,22.,44.),v=vec3(${vel});vec3 q=position+v*t;
      ${type === 'nieve' ? 'q.x+=sin(t*1.1+position.z)*.6;' : ''} vec3 c=vec3(o.x-22.,0.,o.z-22.);q=mod(q-c,b)+c;${rain ? 'q-=v*e*.022;' : ''}a=smoothstep(22.,17.,q.y);
      vec4 m=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=${type === 'nieve' ? '.11' : '.07'}*(1.+fract(position.x*7.))*px/-m.z;}`,
    fragmentShader: `varying float a;void main(){${rain ? 'gl_FragColor=vec4(.6,.72,.8,.2*a);' : `float d=length(gl_PointCoord-.5);gl_FragColor=vec4(${type === 'nieve' ? '.85,.92,1.,' : '1.,.75,.45,'}smoothstep(.5,.1,d)*a*${type === 'nieve' ? '.8' : '.35'});`}}` });
  const o = rain ? new THREE.LineSegments(g, m) : new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 9; return o;
}

/* ---------- revelado: destello, foco de maqueta, color y grano ---------- */
class Post {
  constructor(r) {
    this.r = r; const o = { type: THREE.HalfFloatType, depthBuffer: false };
    this.a = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) }); this.o1 = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }); this.o2 = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }); this.ssao = true; this.b = new THREE.WebGLRenderTarget(4, 4, o); this.c = new THREE.WebGLRenderTarget(4, 4, o);
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new THREE.Scene();
    const mk = (u, f) => new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;' + f });
    this.blur = mk({ s: { value: null }, d: { value: new THREE.Vector2() }, th: { value: 0 } }, `uniform sampler2D s;uniform vec2 d;uniform float th;void main(){vec3 c=vec3(0);float w=0.;for(int i=-5;i<=5;i++){float g=exp(-float(i*i)*.09);vec3 x=min(texture2D(s,u+d*float(i)).rgb,vec3(12.));if(th>0.){float l=max(x.r,max(x.g,x.b));x*=smoothstep(th,th*2.2,l);}c+=x*g;w+=g;}gl_FragColor=vec4(c/w,1.);}`);
    this.ao = mk({ d: { value: null }, ip: { value: new THREE.Matrix4() }, pj: { value: new THREE.Matrix4() }, px: { value: new THREE.Vector2() } }, `uniform sampler2D d;uniform mat4 ip,pj;uniform vec2 px;
      vec3 P(vec2 q){vec4 v=ip*vec4(vec3(q,texture2D(d,q).r)*2.-1.,1.);return v.xyz/v.w;}
      void main(){vec3 p=P(u),r=P(u+vec2(px.x,0.)),l=P(u-vec2(px.x,0.)),t=P(u+vec2(0.,px.y)),b=P(u-vec2(0.,px.y));
      vec3 dx=abs(r.z-p.z)<abs(l.z-p.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(b.z-p.z)?t-p:p-b;vec3 n=normalize(cross(dx,dy));
      float a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,o=0.;
      for(int i=0;i<12;i++){float k=(float(i)+.5)/12.;float g=a+float(i)*2.4;float R=1.15*sqrt(k);vec2 q=u+vec2(cos(g),sin(g))*R*vec2(pj[0][0],pj[1][1])*.5/-p.z;vec3 v=P(q)-p;float m=dot(v,v);o+=max(0.,dot(v,n)-.03)/(m+.06)*smoothstep(3.2,.6,m);}
      gl_FragColor=vec4(vec3(clamp(1.-o/12.*1.75,0.,1.)),1.);}`);
    this.aob = mk({ s: { value: null }, d: { value: null }, px: { value: new THREE.Vector2() } }, `uniform sampler2D s,d;uniform vec2 px;void main(){float z=texture2D(d,u).r,a=0.,w=0.;for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++){vec2 q=u+(vec2(i,j)-.5)*px;float k=exp(-abs(texture2D(d,q).r-z)*900.)+.001;a+=texture2D(s,q).r*k;w+=k;}gl_FragColor=vec4(vec3(a/w),1.);}`);
    this.fin = mk({ ao: { value: null }, aoK: { value: 1 }, s: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() }, tint: { value: new C3(1, 1, 1) }, sh: { value: new C3(0, 0, 0) }, ex: { value: 1 }, sat: { value: 1 }, t: U.uTime, red: { value: 0 } },
      `uniform sampler2D s,b,ao;uniform float aoK;uniform vec2 px;uniform vec3 tint,sh;uniform float ex,sat,t,red;
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){float k=smoothstep(.24,.5,abs(u.y-.48))*2.6;vec3 c=texture2D(s,u).rgb;vec3 nb=min((texture2D(s,u+px*vec2(1.,0.)).rgb+texture2D(s,u-px*vec2(1.,0.)).rgb+texture2D(s,u+px*vec2(0.,1.)).rgb+texture2D(s,u-px*vec2(0.,1.)).rgb)*.25,vec3(4.));c=max(c+(min(c,vec3(4.))-nb)*.16,0.);
      if(k>.1){vec2 q=px*k;c+=texture2D(s,u+q*vec2(1.,.4)).rgb+texture2D(s,u+q*vec2(-.4,1.)).rgb+texture2D(s,u+q*vec2(-1.,-.4)).rgb+texture2D(s,u+q*vec2(.4,-1.)).rgb+texture2D(s,u+q*vec2(.5,.45)).rgb+texture2D(s,u+q*vec2(-.45,.5)).rgb+texture2D(s,u+q*vec2(-.5,-.45)).rgb+texture2D(s,u+q*vec2(.45,-.5)).rgb;c/=9.;}
      float A=mix(1.,texture2D(ao,u).r,aoK);c*=mix(vec3(A),vec3(1.),.18+.3*smoothstep(1.,5.,max(c.r,c.g)));c+=texture2D(b,u).rgb*.8;c=c*ex*tint+sh*.02;float l=dot(c,vec3(.25,.65,.1));c=max(mix(vec3(l),c,sat),0.);c=aces(c);
      vec2 v=u-.5;c*=1.-dot(v,v)*.85;c.r+=red*dot(v,v)*.55;c=pow(c,vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy+fract(t)*91.,vec2(12.9898,78.233)))*43758.5)-.5)*.022;gl_FragColor=vec4(c,1.);}`);
    this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.fin); this.q.frustumCulled = false; this.sc.add(this.q);
  }
  size(w, h) { this.a.setSize(w, h); const x = Math.max(2, w >> 2), y = Math.max(2, h >> 2); this.b.setSize(x, y); this.c.setSize(x, y); this.w = x; this.h = y; const ax = Math.max(2, w >> 1), ay = Math.max(2, h >> 1); this.o1.setSize(ax, ay); this.o2.setSize(ax, ay); this.ao.uniforms.px.value.set(1 / w, 1 / h); this.aob.uniforms.px.value.set(1 / ax, 1 / ay); this.fin.uniforms.px.value.set(1 / w, 1 / h); }
  pass(m, t) { this.q.material = m; this.r.setRenderTarget(t); this.r.render(this.sc, this.cam); }
  render(scene, cam) {
    const r = this.r, u = this.blur.uniforms; r.setRenderTarget(this.a); r.clear(); r.render(scene, cam); this.fin.uniforms.aoK.value = this.ssao ? 1 : 0;
    if (this.ssao) { const q = this.ao.uniforms; q.d.value = this.a.depthTexture; q.ip.value.copy(cam.projectionMatrixInverse); q.pj.value.copy(cam.projectionMatrix); this.pass(this.ao, this.o1); this.aob.uniforms.s.value = this.o1.texture; this.aob.uniforms.d.value = this.a.depthTexture; this.pass(this.aob, this.o2); }
    u.s.value = this.a.texture; u.th.value = 1; u.d.value.set(1.1 / this.w, 0); this.pass(this.blur, this.b);
    u.s.value = this.b.texture; u.th.value = 0; u.d.value.set(0, 1.1 / this.h); this.pass(this.blur, this.c);
    u.s.value = this.c.texture; u.d.value.set(2.4 / this.w, 0); this.pass(this.blur, this.b);
    u.s.value = this.b.texture; u.d.value.set(0, 2.4 / this.h); this.pass(this.blur, this.c);
    this.fin.uniforms.ao.value = this.o2.texture; this.fin.uniforms.s.value = this.a.texture; this.fin.uniforms.b.value = this.c.texture; this.pass(this.fin, null);
  }
}

/* ---------- personajes articulados ---------- */
const matSil = { men: new THREE.MeshBasicMaterial({ color: '#7fd0a0', depthFunc: THREE.GreaterDepth, depthWrite: false }), foe: new THREE.MeshBasicMaterial({ color: '#8a2a1c', depthFunc: THREE.GreaterDepth, depthWrite: false }) };
const LOOK = {
  lince: { coat: '#3d4a33', pants: '#33382c', skin: '#c58f68', hat: 'gorro', hatC: '#1f2723', gun: 0, vest: '#23271f', scarf: '#8d3a28' },
  buho: { coat: '#6a5a3c', pants: '#454231', skin: '#d8a883', hat: 'capucha', hatC: '#5b5438', gun: 2, vest: '#4b4229', scarf: '#5b5438' },
  chispa: { coat: '#51606a', pants: '#3a4147', skin: '#8f5f42', hat: 'gorra', hatC: '#a4552c', gun: 0, vest: '#8a6a35', scarf: '#c8b073', pack: 1 },
  piloto: { coat: '#6b4327', pants: '#5a5340', skin: '#dcb08c', hat: 'cuero', hatC: '#54341f', gun: -1, vest: '#54341f', scarf: '#e6dcc2' },
  soldado: { coat: '#68707a', pants: '#4a4f57', skin: '#d0a07c', hat: 'casco', hatC: '#4d5560', gun: 1, vest: '#2c2b29', scarf: '#4d5560' },
  oficial: { coat: '#39404c', pants: '#2c3039', skin: '#d0a07c', hat: 'plato', hatC: '#2a303b', gun: 0, vest: '#6b2a1d', scarf: '#a82f22' } };
function person(kind, foe) {
  const L = LOOK[kind], g = new THREE.Group(), b = new Builder(), leg = new Builder(), arm = new Builder(), knife = new Builder(), dark = '#23211e';
  g.pose = new THREE.Group(); g.add(g.pose);
  b.ball(0, .92, 0, .21, L.pants, 0, 1.05, .8, .85); b.cyl(0, .88, 0, .2, .25, .52, L.coat, 0, 12); b.ball(0, 1.38, 0, .26, L.coat, 0, 1.08, .62, .8, 12);
  b.cyl(0, .9, 0, .225, .222, .08, dark, 0, 12); b.box(0, .91, .21, .08, .06, .04, '#b59a55');
  b.cyl(0, .98, 0, .232, .262, .34, L.vest, 0, 12); b.box(-.13, .96, .22, .1, .12, .08, dark); b.box(.13, .96, .22, .1, .12, .08, dark); b.box(.2, .86, -.08, .08, .16, .12, dark);
  b.cyl(0, 1.47, 0, .13, .1, .1, L.scarf, 0, 10); b.ball(0, 1.68, .01, .155, L.skin, 0, .95, 1.1, 1, 12); b.ball(0, 1.67, .165, .028, L.skin); b.box(-.055, 1.7, .148, .035, .02, .02, dark); b.box(.055, 1.7, .148, .035, .02, .02, dark);
  b.limb([-.2, 1.42, .17], [.14, 1.0, .235], .022, .022, dark); if (L.gun > 0 || foe) b.limb([.2, 1.42, .17], [-.14, 1.0, .235], .022, .022, dark); b.limb([-.2, 1.43, -.12], [.16, 1.0, -.235], .022, .022, dark);
  b.cyl(0, .7, 0, .285, .225, .24, L.coat, 0, 12); b.box(-.17, 1.24, .215, .13, .1, .03, L.coat); b.box(.17, 1.24, .215, .13, .1, .03, L.coat); for (const y of [1.05, 1.17, 1.29]) b.ball(0, y, .262, .014, '#b59a55', 0, 1, 1, 1, 6); for (const q of [-1, 1]) { b.ball(q * .152, 1.68, 0, .035, L.skin, 0, .5, 1, 1, 6); b.box(q * .27, 1.43, 0, .13, .03, .1, foe ? '#2c2b29' : L.vest); }
  if (kind === 'lince' || kind === 'piloto') b.ball(0, 1.6, .06, .125, '#4a3527', 0, .95, .6, 1, 10); if (kind === 'buho') b.box(0, 1.9, .06, .2, .03, .1, '#46402a');
  const hemi = (r, y, c, sy = 1, cut = .5) => b.add(new THREE.SphereGeometry(r, 14, 8, 0, 7, 0, Math.PI * cut), Builder.M(0, y, 0, 0, 0, 0, 1, sy, 1), c);
  if (L.hat === 'casco') { hemi(.2, 1.7, L.hatC, 1, .55); b.cyl(0, 1.67, 0, .235, .2, .05, L.hatC, 0, 14); }
  if (L.hat === 'gorro') { hemi(.175, 1.71, L.hatC, 1.05); b.cyl(0, 1.7, 0, .18, .18, .06, '#2e3a33', 0, 14); }
  if (L.hat === 'capucha') { b.add(new THREE.SphereGeometry(.21, 14, 10), Builder.M(0, 1.7, -.055, 0, 0, 0, 1, 1.05, 1), L.hatC); b.cyl(0, 1.36, -.02, .33, .17, .18, L.hatC, 0, 12); }
  if (L.hat === 'gorra') { hemi(.175, 1.71, L.hatC, .95); b.box(0, 1.71, .2, .24, .025, .16, L.hatC); b.ball(0, 1.62, -.16, .1, '#2b1a12'); }
  if (L.hat === 'cuero') { hemi(.178, 1.7, L.hatC, 1.05, .6); b.box(0, 1.78, .13, .26, .07, .07, '#2c3a3e'); }
  if (L.hat === 'plato') { b.cyl(0, 1.74, 0, .165, .165, .07, L.hatC, 0, 14); b.cyl(0, 1.8, 0, .17, .24, .06, L.hatC, 0, 14); b.box(0, 1.74, .19, .2, .02, .1, '#111'); b.ball(0, 1.79, .2, .03, '#c9a94e'); }
  if (L.gun === 1 || L.gun === 2) {
    b.limb([-.27, 1.4, 0], [-.3, 1.13, .12], .085, .07, L.coat); b.limb([-.3, 1.13, .12], [-.08, 1.16, .3], .07, .055, L.coat); b.limb([.27, 1.4, 0], [.33, 1.15, .1], .085, .07, L.coat); b.limb([.33, 1.15, .1], [.12, 1.2, .52], .07, .055, L.coat);
    b.ball(-.08, 1.16, .32, .06, L.skin); b.ball(.12, 1.21, .54, .06, L.skin);
    const q = Builder.M(-.02, 1.19, .42, -.12, .16, 0), old = b.base; b.base = q; b.box(0, -.05, -.3, .05, .13, .32, '#5a3a22'); b.box(0, 0, .1, .055, .07, .6, '#5a3a22'); b.cyl(0, -.31, .58, .017, .017, .7, '#1d1d1f', 0, 6, Math.PI / 2);
    b.box(0, .07, 0, .03, .03, .2, '#1d1d1f'); if (L.gun === 2) b.cyl(0, 0, .04, .028, .028, .3, '#15161a', 0, 8, Math.PI / 2); b.base = old;
    b.box(0, 1.02, -.27, .34, .34, .16, foe ? '#5a4a32' : L.vest); b.cyl(0, 1.3, -.27, .07, .07, .4, '#7b7255', 0, 8, 0, 0, Math.PI / 2);
  } else { const body = b; { const b = arm; b.limb([0, 0, 0], [.04, -.28, .02], .085, .07, L.coat); b.limb([.04, -.28, .02], [.0, -.43, .2], .07, .055, L.coat); b.cyl(.0, -.47, .19, .06, .06, .05, L.vest); b.ball(0, -.45, .24, .06, L.skin); }
    if (0) b.limb([-.27, 1.4, 0], [-.33, 1.12, .03], .085, .07, L.coat); if (kind === 'lince') { knife.box(0, -.48, .38, .025, .05, .26, '#c9d2d4'); knife.box(0, -.48, .27, .035, .045, .1, '#3a2a1c'); } if (kind === 'oficial') knife.box(0, -.42, .3, .05, .09, .2, '#1d1d1f');
    if (L.pack) { b.box(0, .98, -.31, .42, .46, .24, '#7a5b30'); b.cyl(-.08, 1.44, -.3, .05, .05, .24, '#b5301b', 0, 8); b.cyl(.06, 1.44, -.3, .05, .05, .24, '#b5301b', 0, 8); b.box(0, 1.1, -.44, .3, .16, .06, '#5e4524'); }
  }
  leg.limb([0, 0, 0], [0, -.4, .03], .115, .09, L.pants); leg.limb([0, -.4, .03], [0, -.74, 0], .09, .075, L.pants); leg.cyl(0, -.84, 0, .085, .09, .22, dark, 0, 9); leg.box(0, -.9, .05, .15, .11, .3, dark);
  const parts = [[b, 0], [leg, -.12], [leg, .12]].map(([q, x], i) => { const m = q.mesh(matChar); m.renderOrder = 2; if (i) m.position.set(x, .9, 0); m.receiveShadow = true; g.pose.add(m); if (!foe || !i) { const s = new THREE.Mesh(m.geometry, foe ? matSil.foe : matSil.men); s.renderOrder = 1; m.add(s); } return m; });
  [g.body, g.l1, g.l2] = parts; if (arm.p.length) { g.arms = [-1, 1].map(q => { const m = arm.mesh(matChar); m.renderOrder = 2; m.position.set(q * .27, 1.4, 0); m.rotation.z = q * .12; if (q < 0 && knife.p.length) { const k = knife.mesh(matChar); k.renderOrder = 2; m.add(k); } if (!foe) { const s = new THREE.Mesh(m.geometry, matSil.men); s.renderOrder = 1; m.add(s); } g.body.add(m); return m; }); } g.pose.scale.setScalar(1.12); g.ph = Math.random() * 6; return g;
}
function animate(g, speed, crouch, dead, dt, busy) {
  g.ph += dt * (3 + speed * 2.6); const s = speed > .05 ? Math.sin(g.ph) * Math.min(.85, .25 + speed * .14) : 0, k = Math.min(1, dt * 9);
  g.cr = lerp(g.cr || 0, crouch ? 1 : 0, k); g.dd = lerp(g.dd || 0, dead ? 1 : 0, Math.min(1, dt * 7)); g.bz = lerp(g.bz || 0, busy ? 1 : 0, k);
  const c = Math.max(g.cr, g.bz * .8); g.l1.rotation.x = s - c * 1.25 + g.dd * .12; g.l2.rotation.x = -s - c * .35 - g.dd * .2; g.l1.scale.y = 1 - c * .28; g.l2.scale.y = 1 - c * .34;
  g.body.position.set(0, -c * .36 + Math.abs(s) * .05 + (speed < .05 ? Math.sin(g.ph * .5) * .008 : 0), -c * .12); g.body.rotation.x = c * .42 + Math.min(.16, speed * .03); g.body.rotation.y = -s * .14; g.l1.position.y = g.l2.position.y = .9 - c * .34;
  if (g.arms) { g.arms[0].rotation.x = -s * .9 - g.bz * .6 - g.dd * .9; g.arms[1].rotation.x = s * .9 - g.bz * .7 + g.dd * .3; } g.pose.rotation.x = -g.dd * 1.5; g.pose.position.y = g.dd * .24; g.pose.position.z = g.dd * .6;
}
