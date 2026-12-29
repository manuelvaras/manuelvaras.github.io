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
const K = { liso: 0, ladrillo: 1, tabla: 2, chapa: 3, piedra: 4, teja: 5, hoja: 6, tela: 7, metal: 8, blindado: 10 };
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
const RELIEVE = `
vec3 relieve(vec3 n,vec3 vp,vec2 uv,vec3 m){vec3 a=dFdx(-vp),b=dFdy(-vp);vec2 s=dFdx(uv),t=dFdy(uv);vec3 q=cross(b,n),p=cross(n,a);vec3 T=q*s.x+p*t.x,B=q*s.y+p*t.y;float d=max(dot(T,T),dot(B,B));float k=d==0.?0.:inversesqrt(d);return normalize(T*(m.x*k)+B*(m.y*k)+n*max(m.z,.25));}`;
/* Texturas fotográficas (Poly Haven, CC0) en dos atlas de 4x3 que se cargan como capas:
   0 ladrillo, 1 tablas, 2 chapa, 3 hormigón, 4 tejas, 5 adobe, 6 corteza, 7 arena, 8 barro, 9 tierra, 10 pasto, 11 tela */
const TEX = { color: { value: null }, relieve: { value: null } };
function capas(url, srgb) {
  return new Promise((ok, no) => { const im = new Image(); im.onload = () => {
    const N = 512, c = document.createElement('canvas'), x = (c.width = c.height = N, c.getContext('2d', { willReadFrequently: true })), d = new Uint8Array(N * N * 4 * 12);
    for (let i = 0; i < 12; i++) { x.drawImage(im, (i % 4) * N, (i / 4 | 0) * N, N, N, 0, 0, N, N); d.set(x.getImageData(0, 0, N, N).data, i * N * N * 4); }
    const t = new THREE.DataArrayTexture(d, N, N, 12); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; ok(t); }; im.onerror = no; im.src = url; });
}
const cargaTex = () => Promise.all([capas('color.jpg', true), capas('relieve.jpg', false)]).then(([a, b]) => { TEX.color.value = a; TEX.relieve.value = b; });
const U = { uSnow: { value: 0 }, uWet: { value: 0 }, uSand: { value: 0 }, uTime: { value: 0 }, uTop: { value: new C3(1, 1, 1) } };
function solidMat() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .88, metalness: 0, envMapIntensity: .6 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { tC: TEX.color, tN: TEX.relieve });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float kind;uniform float uTime;varying float vK;varying vec3 vWP,vWN;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vK=kind; vWN=normalize(mat3(modelMatrix)*normal); vec4 wq=modelMatrix*vec4(position,1.); vWP=wq.xyz;
        if(kind>5.5&&kind<6.5){float s=sin(uTime*1.3+wq.x*.7+wq.z*.5)*.035*max(0.,position.y-.4)*.4;transformed.x+=s;transformed.z+=s*.6;}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vK;varying vec3 vWP,vWN;uniform float uSnow,uWet,uSand;uniform vec3 uTop;uniform highp sampler2DArray tC,tN;float gH,gR,gMe;vec2 gQ;vec3 gN;' + NOISE + RELIEVE)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 an=abs(vWN); vec2 q=an.y>.8?vWP.xz:(an.x>an.z?vec2(vWP.z,vWP.y):vec2(vWP.x,vWP.y));
        float n1=fb(q*1.7),n2=fb(q*9.); gH=0.; gR=.88; int k=int(vK+.5);
        float g=mix(.78,1.16,n1)*mix(.9,1.1,n2);
        gN=vec3(0.,0.,1.);gMe=0.;gQ=q;float ly=-1.,fz=1.;
        if(k==1){ly=0.;gQ=q*.62;fz=1.5;}
        else if(k==2){ly=1.;gQ=(an.y>.8?q.yx:q)*vec2(.62,.62);fz=1.6;}
        else if(k==3){ly=2.;gQ=(an.y>.8?q.yx:q)*.55;fz=1.7;}
        else if(k==4){ly=uSand>.5?5.:3.;gQ=q*(uSand>.5?.5:.36);fz=1.4;g*=1.-.35*smoothstep(.9,0.,vWP.y)*n1;}
        else if(k==5){ly=4.;gQ=(an.y>.8?q.yx:q)*vec2(.55,.62);fz=1.7;}
        else if(k==6||k==9){g*=mix(.6,1.35,vn(vWP.xz*7.+vWP.y*5.));gH=n2*.05;gR=.95;}
        else if(k==7){ly=11.;gQ=q*2.6;fz=1.;gH=n1*.05;}
        else if(k==10){gR=.55;gMe=.2;g*=mix(.75,1.1,n2)*(uSnow>.5?1.:2.3);}
        else if(k==8){gR=.42;gMe=.35;g*=mix(.8,1.1,n2);}
        if(k==0||k==8){vec3 tw=vec3(q*.9,3.);diffuseColor.rgb*=mix(1.,texture(tC,tw).g*2.5,.5);gN=vec3((texture(tN,tw).xy*2.-1.)*.5,1.);float ru=smoothstep(.62,.85,fb(q*2.3+5.)+.12*smoothstep(.6,.0,vWP.y));if(k==8){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.06,.03),ru*.6);gR=mix(gR,.9,ru);gMe*=1.-ru;}}
        if(ly>=0.){vec3 tx=texture(tC,vec3(gQ,ly)).rgb*2.5;vec3 tn=texture(tN,vec3(gQ,ly)).xyz;g=mix(1.,g,.55);diffuseColor.rgb*=k==1||k==5?mix(vec3(dot(tx,vec3(.33))),tx,.55):tx;gR=mix(.35,1.,tn.b);gN=vec3((tn.rg*2.-1.)*fz,1.);if(k==3){gR*=.8;gMe=.3;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.07,.03),smoothstep(.55,.8,n1)*.75);}}
        diffuseColor.rgb*=g;
        float up=smoothstep(.35,.75,vWN.y+(n1-.5)*.35);
        float top=up*max(uSnow,uSand*.55); if(k==8||k==0)top*=.75;if(k==9)top*=.3;if(k==10)top*=.7*smoothstep(.56,.74,n1);gN.xy*=1.-top*.75;gMe*=1.-top;
        diffuseColor.rgb=mix(diffuseColor.rgb,uTop*mix(.88,1.05,n2),top); gH*=1.-top; gR=mix(gR,.8,top);
        if(k<=5||k==8){float wl=1.-smoothstep(.4,.7,an.y),bs=smoothstep(.9,0.,vWP.y)*wl,st=smoothstep(.52,.86,fb(vec2(q.x*2.2,vWP.y*.16)+3.))*wl;
          if(uWet>.5){diffuseColor.rgb*=1.-.3*st-.22*bs;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.1,.13,.07),bs*.4*n1);gR=mix(gR,.38,st*.6);float ms=smoothstep(.58,.8,fb(q*1.3+7.))*up*(k==8?.3:1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.2,.09)*mix(.8,1.2,n2),ms*.55);}
          if(uSand>.5){diffuseColor.rgb=mix(diffuseColor.rgb,uTop*.92,bs*.5+st*.16);gR=mix(gR,.95,bs);}
          if(uSnow>.5){float dr=smoothstep(.38,.05,vWP.y+(n1-.5)*.3)*wl;diffuseColor.rgb=mix(diffuseColor.rgb,uTop*mix(.9,1.03,n2),dr);gR=mix(gR,.8,dr);gN.xy*=1.-dr;diffuseColor.rgb*=1.-.12*st;}}
        diffuseColor.rgb*=1.-.28*uWet; gR=mix(gR,.5,uWet*(.5+.5*n1));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gMe;')
      .replace('#include <normal_fragment_maps>', `vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);float hx=dFdx(gH),hy=dFdy(gH);
        vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);
        normal=normalize(abs(dt)*normal-sign(dt)*(hx*r1+hy*r2)*1.);normal=relieve(normal,vViewPosition,gQ,gN);`);
  };
  return m;
}
const matSolid = solidMat();
const matGlow = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });

function groundMat(map) {
  const m = new THREE.MeshStandardMaterial({ map, roughness: .95, envMapIntensity: .55 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { tC: TEX.color, tN: TEX.relieve });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;uniform float uSnow,uWet,uSand,uTime;uniform highp sampler2DArray tC,tN;float gH,gR;vec2 gQ;vec3 gN;' + NOISE + RELIEVE)
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec2 q=vWP.xz;float a=fb(q*1.1),b=fb(q*7.);
        float rip=sin((q.x*.8+q.y*2.+a*3.2)*3.2);
        gH=b*.045+a*.10+uSand*rip*.022; gR=.93;
        gQ=q*.30;vec2 q2=mat2(.8,.6,-.6,.8)*q*.115;float road=smoothstep(.03,.12,distance(diffuseColor.rgb/max(.01,dot(diffuseColor.rgb,vec3(1.))),vec3(.333))*.0+smoothstep(.42,.62,fb(q*.55+3.)));
        float la=uSnow>.5?7.:uSand>.5?7.:10.,lb=uSnow>.5?9.:uSand>.5?9.:8.;
        vec3 ca=texture(tC,vec3(gQ,la)).rgb*2.5,cb=texture(tC,vec3(gQ*1.15,lb)).rgb*2.5;vec3 na=texture(tN,vec3(gQ,la)).xyz,nb=texture(tN,vec3(gQ*1.15,lb)).xyz;
        vec3 cc=texture(tC,vec3(q2,la)).rgb*2.5;float mx=uSnow>.5?road*.35:road;vec3 tx=mix(ca*mix(vec3(1.),cc,.6),cb,mx);vec3 tn=mix(na,nb,mx);
        float am=uSnow>.5?.38:.92;float pl=dot(diffuseColor.rgb,vec3(.33));if(uSnow>.5)am=mix(.95,.38,smoothstep(.12,.42,pl));diffuseColor.rgb*=mix(vec3(1.),tx,am);
        gN=vec3((tn.xy*2.-1.)*(uSnow>.5?1.5:1.7),1.);gR=mix(.6,1.,tn.z);
        diffuseColor.rgb*=mix(.92,1.06,b)*mix(.92,1.08,a);
        if(uWet>.5){float lw=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(vec3(lw),diffuseColor.rgb,.62)*mix(.8,.92,a);}
        float lum=dot(diffuseColor.rgb,vec3(.33));
        float sp=step(.988,h21(floor(q*26.)));gR=mix(gR,.35,sp*uSnow*step(.3,lum));
        float pud=uWet*smoothstep(.63,.71,fb(q*.42+9.));
        diffuseColor.rgb*=1.-.35*pud;gR=mix(gR,.62,pud);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.085,.07),pud*.45);gH*=1.-pud;gN.xy*=1.-pud;
        vec2 rc=floor(q*2.5),rf=fract(q*2.5)-.5;float rt=fract(uTime*1.4+h21(rc));float ring=sin((length(rf)-rt*.5)*42.)*smoothstep(.5,.1,length(rf))*(1.-rt);
        gH+=pud*ring*.0055;gR=mix(gR,.2,pud*smoothstep(.3,1.,ring)*.5);
        float shore=smoothstep(-.02,-.5,vWP.y)*step(vWP.y,0.);diffuseColor.rgb*=1.-.55*shore;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
      .replace('#include <normal_fragment_maps>', `vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);float hx=dFdx(gH),hy=dFdy(gH);
        vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);
        normal=normalize(abs(dt)*normal-sign(dt)*(hx*r1+hy*r2)*1.);normal=relieve(normal,vViewPosition,gQ,gN);`);
  };
  m.customProgramCacheKey = () => 'ground';
  return m;
}
/* Agua: olas de Gerstner (cuatro trenes que se cruzan, más bajas en la orilla), espuma, gotas de lluvia,
   reflejo del cielo o de la escena (en calidad alta) y destellos de los faroles cercanos sobre la superficie */
const RF = { rt: null, on: { value: 0 }, mat: { value: new THREE.Matrix4() }, cam: new THREE.PerspectiveCamera(), lp: { value: Array.from({ length: 10 }, () => new V3()) }, lc: { value: Array.from({ length: 10 }, () => new C3()) }, nl: { value: 0 } };
function waterMat(th, olas = .5) {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { t: U.uTime, amp: { value: olas }, deep: { value: new C3(th.agua[0]) }, shal: { value: new C3(th.agua[1]) }, sky: { value: new C3(th.agua[2]) }, sun: { value: new V3(...th.sol).normalize() }, sunC: { value: new C3(th.solC).multiplyScalar(th.solI) },
      fogC: { value: new C3(th.niebla) }, fogN: { value: 40 }, fogF: { value: 100 }, rain: { value: th.clima === 'lluvia' ? 1 : 0 }, refl: { value: null }, rOn: RF.on, rM: RF.mat, lp: RF.lp, lc: RF.lc, nl: RF.nl },
    vertexShader: `attribute float dep;uniform float t,amp;uniform mat4 rM;varying float d,cr;varying vec3 w,gn;varying float fz;varying vec4 vr;
      vec3 G(vec2 di,float wl,float st,vec3 p,inout vec3 T,inout vec3 B){float k=6.2832/wl,c=sqrt(9.8/k),f=k*(dot(di,p.xz)-c*t),a=st/k,s=sin(f),q=cos(f);
        T+=vec3(-di.x*di.x*st*s,di.x*st*q,-di.x*di.y*st*s);B+=vec3(-di.x*di.y*st*s,di.y*st*q,-di.y*di.y*st*s);return vec3(di.x*a*q,a*s,di.y*a*q);}
      void main(){d=dep;vec3 p=position,T=vec3(1.,0.,0.),B=vec3(0.,0.,1.);float e=amp*smoothstep(.15,2.2,dep);
        vec3 o=G(normalize(vec2(1.,.35)),11.,.11*e,p,T,B)+G(normalize(vec2(.6,1.)),7.3,.09*e,p,T,B)+G(normalize(vec2(-.8,.55)),4.6,.07*e,p,T,B)+G(normalize(vec2(.2,-1.)),2.9,.05*e,p,T,B);
        p+=o;cr=clamp(o.y*3.5/max(amp,.05),-1.,1.);gn=normalize(cross(B,T));w=p;vr=rM*vec4(p,1.);vec4 v=modelViewMatrix*vec4(p,1.);fz=-v.z;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `uniform float t,fogN,fogF,rain,rOn,amp;uniform vec3 deep,shal,sky,sun,sunC,fogC;uniform sampler2D refl;uniform vec3 lp[10],lc[10];uniform int nl;varying float d,fz,cr;varying vec3 w,gn;varying vec4 vr;${NOISE}
      float hh(vec2 p){return fb(p*.55+vec2(t*.16,t*.1))*.7+fb(p*1.15-vec2(t*.22,-t*.13))*.3;}
      void main(){vec2 p=w.xz;float e=.12;float a=hh(p);vec3 n=normalize(vec3((a-hh(p+vec2(e,0)))*.8,e*2.4,(a-hh(p+vec2(0,e)))*.8));n=normalize(vec3(gn.x+n.x*.9,gn.y,gn.z+n.z*.9));float rr0=0.;if(rain>.5){vec2 rc=floor(p*1.8),rf=fract(p*1.8)-.5+(vec2(h21(rc),h21(rc+7.))-.5)*.4;float rt=fract(t*1.1+h21(rc+3.)),l=length(rf);rr0=sin((l-rt*.5)*38.)*smoothstep(.42,.05,l)*(1.-rt)*(1.-rt)*step(.35,h21(rc+11.));n=normalize(n+vec3(rf.x,0.,rf.y)*rr0*.28);}
      vec3 v=normalize(cameraPosition-w);float fr=.03+.97*pow(1.-max(dot(n,v),0.),4.);
      vec3 c=mix(shal,deep,smoothstep(0.,1.5,d));c*=1.+cr*.08;vec3 rs=sky;if(rOn>.5){vec4 q=vr;q.xy+=n.xz*q.w*.045;rs=mix(sky,texture2DProj(refl,q).rgb,.85);}c=mix(c,rs,clamp(fr*.85+.08*rOn,0.,1.));
      float s=pow(max(dot(n,normalize(sun+v)),0.),180.);c+=min(sunC*s,vec3(.7))*.28;
      for(int i=0;i<10;i++){if(i>=nl)break;vec3 L=lp[i]-w;float dd=dot(L,L);vec3 hv=normalize(normalize(L)+v);c+=lc[i]*pow(max(dot(n,hv),0.),70.)*2.2/(1.+dd*.035);}
      float f=smoothstep(.55,0.,d+(fb(p*2.6+t*.1)-.5)*.5+sin(t*.9+a*6.)*.06);f+=smoothstep(.62,.8,fb(p*4.+vec2(t*.3,0.)))*smoothstep(1.2,.2,d)*.5;f+=smoothstep(.55,.95,cr)*smoothstep(.55,.8,fb(p*3.+t*.2))*amp*.9;c=mix(c,sky*1.6+.06,clamp(f,0.,1.)*.62);c+=rr0*.05;
      c=mix(c,fogC,smoothstep(fogN,fogF,fz));gl_FragColor=vec4(c,smoothstep(-.05,.35,d)*.55+.42+.12*rOn);}` });
}
/* Reflejo plano del agua (solo en imagen alta): la escena vista desde una cámara espejada bajo la superficie, a media resolución */
function reflejo(ren, scene, cam, water, h) {
  const sz = ren.getDrawingBufferSize(new THREE.Vector2()), w = Math.max(2, sz.x >> 1), hh = Math.max(2, sz.y >> 1);
  if (!RF.rt) RF.rt = new THREE.WebGLRenderTarget(w, hh, { type: THREE.HalfFloatType }); else if (RF.rt.width !== w || RF.rt.height !== hh) RF.rt.setSize(w, hh);
  const rc = RF.cam; rc.copy(cam); rc.position.y = 2 * h - cam.position.y; const f = new V3(0, 0, -1).applyQuaternion(cam.quaternion), up = new V3(0, 1, 0).applyQuaternion(cam.quaternion); f.y = -f.y; up.y = -up.y; rc.up.copy(up); rc.lookAt(rc.position.clone().add(f)); rc.updateMatrixWorld(); rc.projectionMatrix.copy(cam.projectionMatrix);
  RF.mat.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(rc.projectionMatrix).multiply(rc.matrixWorldInverse);
  const vis = water.visible, au = ren.shadowMap.autoUpdate, cp = ren.clippingPlanes, fog = scene.fog; water.visible = false; ren.shadowMap.autoUpdate = false; ren.clippingPlanes = [new THREE.Plane(new V3(0, 1, 0), -h + .05)];
  ren.setRenderTarget(RF.rt); ren.clear(); ren.render(scene, rc); ren.setRenderTarget(null); ren.clippingPlanes = cp; ren.shadowMap.autoUpdate = au; water.visible = vis; water.material.uniforms.refl.value = RF.rt.texture; RF.on.value = 1;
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
  const vel = { nieve: '-.9,-1.9,.5', lluvia: '-2.,-24.,1.', polvo: '2.4,-.12,.7', bruma: '.45,-.05,.3' }[type];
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
    this.a = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) }); this.o1 = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }); this.o2 = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }); this.ssao = true; this.b = new THREE.WebGLRenderTarget(4, 4, o); this.c = new THREE.WebGLRenderTarget(4, 4, o); this.e = new THREE.WebGLRenderTarget(4, 4, o); this.f = new THREE.WebGLRenderTarget(4, 4, o);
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
    this.fin = mk({ ao: { value: null }, aoK: { value: 1 }, s: { value: null }, b: { value: null }, b2: { value: null }, tS: { value: new C3(.92, .98, 1.08) }, tH: { value: new C3(1.06, 1, .92) }, px: { value: new THREE.Vector2() }, tint: { value: new C3(1, 1, 1) }, sh: { value: new C3(0, 0, 0) }, ex: { value: 1 }, sat: { value: 1 }, t: U.uTime, red: { value: 0 }, far: { value: 0 } },
      `uniform sampler2D s,b,b2,ao;uniform float aoK;uniform vec2 px;uniform vec3 tint,sh,tS,tH;uniform float ex,sat,t,red,far;
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){float k=smoothstep(.24,.5,abs(u.y-.48))*2.6*(1.-far);vec3 c=texture2D(s,u).rgb;vec3 nb=min((texture2D(s,u+px*vec2(1.,0.)).rgb+texture2D(s,u-px*vec2(1.,0.)).rgb+texture2D(s,u+px*vec2(0.,1.)).rgb+texture2D(s,u-px*vec2(0.,1.)).rgb)*.25,vec3(4.));c=max(c+(min(c,vec3(4.))-nb)*(.16+.34*far),0.);
      if(k>.1){vec2 q=px*k;c+=texture2D(s,u+q*vec2(1.,.4)).rgb+texture2D(s,u+q*vec2(-.4,1.)).rgb+texture2D(s,u+q*vec2(-1.,-.4)).rgb+texture2D(s,u+q*vec2(.4,-1.)).rgb+texture2D(s,u+q*vec2(.5,.45)).rgb+texture2D(s,u+q*vec2(-.45,.5)).rgb+texture2D(s,u+q*vec2(-.5,-.45)).rgb+texture2D(s,u+q*vec2(.45,-.5)).rgb;c/=9.;}
      float A=mix(1.,texture2D(ao,u).r,aoK);c*=mix(vec3(A),vec3(1.),.18+.3*smoothstep(1.,5.,max(c.r,c.g)));c+=texture2D(b,u).rgb*.75+texture2D(b2,u).rgb*.45;c=c*ex*tint+sh*.02;float l=dot(c,vec3(.25,.65,.1));c=max(mix(vec3(l),c,sat),0.);c*=mix(tS,tH,smoothstep(.02,.7,l));c=aces(c);c=mix(c,c*c*(3.-2.*c),.22);
      vec2 v=u-.5;c*=1.-dot(v,v)*.85;c.r+=red*dot(v,v)*.55;c=pow(c,vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy+fract(t)*91.,vec2(12.9898,78.233)))*43758.5)-.5)*.022;gl_FragColor=vec4(c,1.);}`);
    this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.fin); this.q.frustumCulled = false; this.sc.add(this.q);
  }
  size(w, h) { this.a.setSize(w, h); const x = Math.max(2, w >> 2), y = Math.max(2, h >> 2); this.b.setSize(x, y); this.c.setSize(x, y); this.e.setSize(Math.max(2, x >> 1), Math.max(2, y >> 1)); this.f.setSize(Math.max(2, x >> 1), Math.max(2, y >> 1)); this.w = x; this.h = y; const ax = Math.max(2, w >> 1), ay = Math.max(2, h >> 1); this.o1.setSize(ax, ay); this.o2.setSize(ax, ay); this.ao.uniforms.px.value.set(1 / w, 1 / h); this.aob.uniforms.px.value.set(1 / ax, 1 / ay); this.fin.uniforms.px.value.set(1 / w, 1 / h); }
  pass(m, t) { this.q.material = m; this.r.setRenderTarget(t); this.r.render(this.sc, this.cam); }
  render(scene, cam) {
    const r = this.r, u = this.blur.uniforms; r.setRenderTarget(this.a); r.clear(); r.render(scene, cam); this.fin.uniforms.aoK.value = this.ssao ? 1 : 0;
    if (this.ssao) { const q = this.ao.uniforms; q.d.value = this.a.depthTexture; q.ip.value.copy(cam.projectionMatrixInverse); q.pj.value.copy(cam.projectionMatrix); this.pass(this.ao, this.o1); this.aob.uniforms.s.value = this.o1.texture; this.aob.uniforms.d.value = this.a.depthTexture; this.pass(this.aob, this.o2); }
    u.s.value = this.a.texture; u.th.value = 1; u.d.value.set(1.1 / this.w, 0); this.pass(this.blur, this.b);
    u.s.value = this.b.texture; u.th.value = 0; u.d.value.set(0, 1.1 / this.h); this.pass(this.blur, this.c);
    u.s.value = this.c.texture; u.d.value.set(2.4 / this.w, 0); this.pass(this.blur, this.b);
    u.s.value = this.b.texture; u.d.value.set(0, 2.4 / this.h); this.pass(this.blur, this.c);
    u.s.value = this.c.texture; u.d.value.set(2.2 / (this.w >> 1), 0); this.pass(this.blur, this.e); u.s.value = this.e.texture; u.d.value.set(0, 2.2 / (this.h >> 1)); this.pass(this.blur, this.f); u.s.value = this.f.texture; u.d.value.set(4.4 / (this.w >> 1), 0); this.pass(this.blur, this.e); u.s.value = this.e.texture; u.d.value.set(0, 4.4 / (this.h >> 1)); this.pass(this.blur, this.f); // halo ancho de las luces
    this.fin.uniforms.ao.value = this.o2.texture; this.fin.uniforms.s.value = this.a.texture; this.fin.uniforms.b.value = this.c.texture; this.fin.uniforms.b2.value = this.f.texture; this.pass(this.fin, null);
  }
}

/* ---------- cielo para reflejos suaves ---------- */
let pm = null, envT = null;
function cielo(ren, scene, T) {
  pm ||= new THREE.PMREMGenerator(ren); const sc = new THREE.Scene(), d = new V3(...T.sol).normalize(), a = new C3(T.cielo).multiplyScalar(1.1), b = new C3(T.niebla).multiplyScalar(1.6), c = new C3(T.tierra).multiplyScalar(.5), k = new C3(T.solC).multiplyScalar(T.solI * 5);
  const m = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { d: { value: d }, a: { value: a }, b: { value: b }, c: { value: c }, k: { value: k } }, vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 v;uniform vec3 d,a,b,c,k;void main(){vec3 n=normalize(v);vec3 q=n.y>0.?mix(b,a,pow(n.y,.55)):mix(b*.6,c,smoothstep(0.,.35,-n.y));q+=k*pow(max(dot(n,d),0.),90.);gl_FragColor=vec4(q,1.);}' }));
  sc.add(m); const r = pm.fromScene(sc, .02, .1, 50); if (envT) envT.dispose(); envT = r; scene.environment = r.texture; m.geometry.dispose(); m.material.dispose();
}
