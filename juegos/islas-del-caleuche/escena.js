/* Mundo 3D de Islas del Caleuche. Todo se genera en el equipo: terreno, texturas PBR, mar y cielo.
   Orden de cada cuadro: reflejo plano → escena en HDR → luz volumétrica → brillo → corrección de color. */
'use strict';
const hay3D=()=>{try{const c=document.createElement('canvas').getContext('webgl2');return!!(window.THREE&&c&&c.getExtension('EXT_color_buffer_float')||c?.getExtension('EXT_color_buffer_half_float'))}catch(e){return false}};
const NIVEL=[-.1,0,.15];
/* Paletas del día: sol, cielo, niebla y corrección de color (sombras, medios, luces) */
const HORAS=[
 {n:'Amanecer',sol:[-.75,.42,-.5],sc:[1.0,.62,.4],si:3.2,cen:[.16,.26,.5],hor:[1.0,.56,.42],hi:.75,am:[.42,.44,.62],nie:.5,exp:1.02,som:[.012,.0,.03],med:[1.02,.99,1.0],luz:[1.08,1.0,.93],sat:1.14,ven:.75,est:.12,hon:[.02,.13,.2],baj:[.16,.5,.52]},
 {n:'Día',sol:[-.5,.8,.42],sc:[1.0,.94,.82],si:3.7,cen:[.08,.27,.62],hor:[.55,.76,.92],hi:.95,am:[.5,.62,.72],nie:.24,exp:.92,som:[.0,.006,.016],med:[1.0,1.0,1.0],luz:[1.04,1.01,.97],sat:1.2,ven:.12,est:0,hon:[.0,.13,.24],baj:[.08,.56,.58]},
 {n:'Atardecer',sol:[.8,.36,-.42],sc:[1.0,.62,.38],si:3.5,cen:[.12,.12,.34],hor:[1.15,.42,.2],hi:.7,am:[.44,.44,.58],nie:.36,exp:1.02,som:[.02,.0,.035],med:[1.02,1.0,1.0],luz:[1.07,1.0,.92],sat:1.14,ven:1.0,est:.2,hon:[.03,.09,.17],baj:[.2,.4,.45]},
 {n:'Noche',sol:[-.55,.62,-.45],sc:[.5,.68,1.0],si:2.9,cen:[.012,.028,.075],hor:[.07,.16,.27],hi:1.5,am:[.24,.38,.58],nie:.5,exp:1.75,som:[.0,.008,.03],med:[.97,1.0,1.05],luz:[.96,1.02,1.06],sat:1.1,ven:1.8,est:1,hon:[.0,.03,.07],baj:[.02,.2,.25]}];

const GL_RUIDO=`
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p,vec2 T){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h1(mod(i,T)),h1(mod(i+vec2(1,0),T)),f.x),mix(h1(mod(i+vec2(0,1),T)),h1(mod(i+1.,T)),f.x),f.y);}
float fbm(vec2 p,vec2 T){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p,T);p*=2.;T*=2.;a*=.5;}return s;}
vec3 wor(vec2 p,vec2 T){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,T);vec2 r=g+h2(c+7.)-f;float d=dot(r,r);if(d<a){b=a;a=d;id=h1(c+3.);}else if(d<b)b=d;}return vec3(sqrt(a),sqrt(b),id);}`;
/* Uniformes compartidos del cielo y la luz */
const GL_CIELO=`
uniform vec3 uSol,uSolC,uCen,uHor;uniform float uT;uniform sampler2D uRui;
vec3 cielo(vec3 d){float h=max(d.y,0.);vec3 c=mix(uCen,uHor,pow(1.-h,4.));float s=max(dot(d,uSol),0.);return c+uSolC*(pow(s,7.)*.13+pow(s,70.)*.35);}
float nube(vec3 p){vec2 q=p.xz-uSol.xz/max(uSol.y,.25)*p.y;float a=texture2D(uRui,q*.034+uT*vec2(.0035,.0016)).r,b=texture2D(uRui,q*.083-uT*vec2(.002,.004)).g;return smoothstep(.4,.62,a*.68+b*.36);}`;

function creaMundo(op={}){
 const T=THREE,cv=document.createElement('canvas');cv.id='mar';cv.setAttribute('aria-hidden','true');document.body.prepend(cv);
 const R=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});R.autoClear=false;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.NoToneMapping;R.info.autoReset=true;
 const movil=matchMedia('(pointer:coarse)').matches,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let cal=op.cal??2,esc_=1,W=1,H=1;
 const E=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.3,900);E.add(cam);cam.layers.enable(1);
 const U={uT:{value:0},uSol:{value:new T.Vector3(0,1,0)},uSolC:{value:new T.Color()},uCen:{value:new T.Color()},uHor:{value:new T.Color()},uNiv:{value:0},uVen:{value:.2},uEst:{value:0},uHon:{value:new T.Color()},uBaj:{value:new T.Color()},uAmb:{value:new T.Color()},uBar:{value:new T.Vector3(0,0,0)},uRay:{value:0},uMed:{value:12}};
 const pant=new T.OrthographicCamera(-1,1,1,-1,0,1),cuadro=new T.Mesh(new T.PlaneGeometry(2,2)),esP=new T.Scene();cuadro.frustumCulled=false;esP.add(cuadro);
 const pasa=(m,rt,capa)=>{cuadro.material=m;R.setRenderTarget(rt,capa);R.render(esP,pant)};
 const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const fs=(f,u={},x={})=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:'precision highp float;varying vec2 vUv;\n'+f,uniforms:u,depthTest:false,depthWrite:false,...x});

 /* ───────── Texturas PBR procedurales: color+altura y normal+rugosidad+metal ───────── */
 const TAM=op.tex||512,CAPAS=11,maxA=Math.min(8,R.capabilities.getMaxAnisotropy());
 const arr=()=>{const t=new T.WebGLArrayRenderTarget(TAM,TAM,CAPAS,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:maxA});t.texture.wrapS=t.texture.wrapT=T.RepeatWrapping;return t};
 const tAlb=arr(),tNor=arr(),rRui=new T.WebGLRenderTarget(256,256,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping});
 {pasa(fs(GL_RUIDO+`void main(){vec2 u=vUv;gl_FragColor=vec4(fbm(u*6.,vec2(6)),fbm(u*9.+3.,vec2(9)),fbm(u*24.,vec2(24)),vn(u*128.,vec2(128)));}`),rRui);
  const mA=fs(GL_RUIDO+`uniform float L;
void main(){vec2 u=vUv;vec3 c=vec3(.5);float h=.5;float g=fbm(u*8.,vec2(8)),f=fbm(u*48.,vec2(48)),q=vn(u*256.,vec2(256));
 if(L<.5){float b=vn(vec2(u.x*150.+g*9.,u.y*42.),vec2(150,42)),b2=vn(vec2(u.x*44.,u.y*130.+g*8.),vec2(44,130));h=.25+.5*max(b,b2)*(.6+.6*f);c=mix(vec3(.10,.22,.045),vec3(.36,.5,.12),h*1.15);c=mix(c,vec3(.55,.52,.2),smoothstep(.55,.75,g)*.45);c+=vec3(.5,.45,.3)*step(.992,h1(floor(u*150.)))*.7;}
 else if(L<1.5){float s=.5+.5*sin((u.y+.012*g)*6.2832*7.);h=s*.62+f*.4;c=mix(vec3(.12,.065,.035),vec3(.36,.215,.12),h);c*=.8+.4*q;}
 else if(L<2.5){vec3 w=wor(u*22.,vec2(22));h=.3*f+.45*(1.-w.x)*.8+.2*q;c=mix(vec3(.05,.085,.03),vec3(.2,.25,.075),h);c=mix(c,vec3(.24,.14,.07),smoothstep(.5,.62,g)*.6);}
 else if(L<3.5){vec3 w=wor(u*5.+g*.8,vec2(5)),w2=wor(u*17.,vec2(17));float e=smoothstep(.0,.16,w.y-w.x);h=e*.55+.25*w2.x+.3*f;c=mix(vec3(.1,.115,.13),vec3(.4,.42,.43),h);c*=.75+.4*w.z;c=mix(c,vec3(.3,.36,.2),smoothstep(.56,.7,g)*.35);}
 else if(L<4.5){vec3 w=wor(u*6.+g,vec2(6));float e=smoothstep(.02,.2,w.y-w.x);float v=smoothstep(.09,.02,abs(g-.5)+.03*f);h=e*.6+.3*f;c=mix(vec3(.13,.09,.08),vec3(.42,.3,.25),h);c=mix(c,vec3(.95,.42,.2),v);c=mix(c,vec3(.12,.52,.43),smoothstep(.55,.66,fbm(u*13.,vec2(13)))*.75*(1.-v));}
 else if(L<5.5){float s=.5+.5*sin((u.x+u.y*2.+.09*g)*6.2832*9.);h=.35+.25*s*g+.3*q;c=mix(vec3(.42,.31,.19),vec3(.8,.64,.42),h+.1*g);c*=.9+.2*step(.86,q);}
 else if(L<6.5){vec2 p=u*vec2(8.,10.);p.x+=.5*mod(floor(p.y),2.);vec2 i=floor(p),k=fract(p);float r=h1(mod(i,vec2(8.,10.)));float bo=min(k.x,1.-k.x),pu=k.y-.1*sin(k.x*3.1416);float v=vn(vec2(p.x*22.,p.y*2.),vec2(176,20));h=smoothstep(.0,.07,bo)*smoothstep(.0,.12,pu)*(1.-.45*k.y)+.12*v;c=vec3(.62+.3*r)*(.72+.35*v)*smoothstep(-.1,.18,min(bo*3.,pu));}
 else if(L<7.5){vec2 p=u*vec2(1.,7.);float i=floor(p.y),k=fract(p.y),r=h1(vec2(i,4.));float v=vn(vec2(u.x*10.+r*7.,u.y*190.),vec2(10,190));h=smoothstep(0.,.07,min(k,1.-k))*(.75+.25*v);c=mix(vec3(.3,.21,.14),vec3(.72,.56,.4),v*.6+r*.4)*(.35+.65*smoothstep(0.,.08,min(k,1.-k)));}
 else if(L<8.5){vec3 w=wor(u*26.,vec2(26));float v=vn(u*vec2(90.,30.),vec2(90,30));h=(1.-w.x)*.75+.25*v;c=vec3(.42+.75*h*h);}
 else if(L<9.5){vec3 w=wor(u*20.+f*.5,vec2(20));h=1.-w.x;c=vec3(.7+.35*h);}
 else{h=.5*fbm(u*7.+vec2(g*2.,0.),vec2(7))+.35*fbm(u*16.,vec2(16))+.15*f;c=vec3(h);}
 gl_FragColor=vec4(sqrt(clamp(c,0.,1.)),clamp(h,0.,1.));}`,{L:{value:0}});
  const mN=fs(`precision highp sampler2DArray;uniform sampler2DArray A;uniform float L,P;float a(vec2 o){return texture(A,vec3(vUv+o*P,L)).a;}
void main(){float f=L<.5?3.:L<1.5?4.5:L<2.5?3.5:L<4.5?6.:L<5.5?2.:L<6.5?3.2:L<7.5?2.4:L<9.5?3.5:9.;vec2 g=vec2(a(vec2(-1,0))-a(vec2(1,0)),a(vec2(0,-1))-a(vec2(0,1)))*f;vec3 n=normalize(vec3(g,1.));vec4 c=texture(A,vec3(vUv,L));float h=c.a,r=.85,m=0.;
 if(L<.5)r=.72+.2*h;else if(L<1.5)r=.95-.2*h;else if(L<2.5)r=.9;else if(L<3.5)r=.82-.3*h;else if(L<4.5){float cu=smoothstep(.1,.3,c.r*c.r-c.b*c.b*1.5-.15);m=cu;r=mix(.75,.26,cu);}else if(L<5.5)r=.9;else if(L<6.5)r=.62-.12*h;else if(L<7.5)r=.7;else if(L<8.5)r=.7;else if(L<9.5)r=.95;
 gl_FragColor=vec4(n.xy*.5+.5,r,m);}`,{A:{value:tAlb.texture},L:{value:0},P:{value:1/TAM}});
  for(let l=0;l<CAPAS;l++){mA.uniforms.L.value=l;pasa(mA,tAlb,l)}for(let l=0;l<CAPAS;l++){mN.uniforms.L.value=l;pasa(mN,tNor,l)}R.setRenderTarget(null);mA.dispose();mN.dispose()}
 Object.assign(U,{uRui:{value:rRui.texture},uAlb:{value:tAlb.texture},uNor:{value:tNor.texture}});
 const GL_CAPA=`precision highp sampler2DArray;uniform sampler2DArray uAlb,uNor;uniform float uNiv,uVen,uRay;vec4 capa(vec2 u,float l){vec4 a=texture(uAlb,vec3(u,l));a.rgb*=a.rgb;return a;}`;

 /* ───────── Cielo, reflejos de entorno y luces ───────── */
 const mCie=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{...U,uDis:{value:1}},vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'precision highp float;varying vec3 vD;uniform float uDis,uEst;uniform vec3 uHon;'+GL_CIELO+GL_RUIDO+`void main(){vec3 d=normalize(vD);vec3 c=cielo(d);if(uDis>.5){c+=uSolC*smoothstep(.9993,.9997,dot(d,uSol))*9.;vec2 g=d.xz/max(d.y+.08,.03)*26.;vec2 i=floor(g);float s=h1(i);vec2 o=h2(i)-.5;c+=vec3(.8,.9,1.)*uEst*smoothstep(.09,.0,length(fract(g)-.5-o*.7))*step(.8,s)*(.6+.4*sin(uT*2.+s*60.))*1.7*smoothstep(0.,.2,d.y);}
  if(d.y>.01){vec2 p=d.xz/(d.y+.12);float n=texture2D(uRui,p*.05+uT*.0012).r*.65+texture2D(uRui,p*.13+uT*.002).g*.38;float k=smoothstep(.47,.74,n)*smoothstep(.0,.22,d.y);c=mix(c,mix(uHor,uSolC,.35)*(.75+.7*pow(max(dot(d,uSol),0.),4.)),k*.75);}else c=mix(c,uHon*2.,smoothstep(0.,-.25,d.y));gl_FragColor=vec4(c,1.);}`});
 const domo=new T.Mesh(new T.SphereGeometry(500,32,20),mCie);domo.frustumCulled=false;domo.renderOrder=-10;E.add(domo);
 const pm=new T.PMREMGenerator(R),esEnv=new T.Scene();esEnv.add(new T.Mesh(new T.SphereGeometry(50,24,16),mCie));let env=null;
 const haceEnv=()=>{const a=R.autoClear;R.autoClear=true;mCie.uniforms.uDis.value=0;const n=pm.fromScene(esEnv,0,.1,100);mCie.uniforms.uDis.value=1;R.autoClear=a;env?.dispose();env=n;E.environment=n.texture};
 const sol=new T.DirectionalLight('#fff',3),hemi=new T.HemisphereLight('#fff','#345',.6),luzB=new T.PointLight('#4dffd2',0,6,1.4);sol.castShadow=true;sol.shadow.mapSize.set(movil?1536:2048,movil?1536:2048);sol.shadow.bias=-.0008;sol.shadow.normalBias=.025;sol.shadow.radius=3;E.add(sol,sol.target,hemi,luzB);R.shadowMap.autoUpdate=false;

 /* ───────── Materiales PBR ───────── */
 const comun=s=>{Object.assign(s.uniforms,U);s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  float som_=mix(.38,1.,nube(vW));reflectedLight.directDiffuse*=som_;reflectedLight.directSpecular*=som_;`)};
 const mTie=new T.MeshStandardMaterial({roughness:1,metalness:1});mTie.onBeforeCompile=s=>{comun(s);
  s.vertexShader='attribute vec4 aA;attribute vec2 aB;varying vec4 vA;varying vec2 vB;varying vec3 vW;varying vec3 vNo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvA=aA;vB=aB;vW=position;vNo=normal;');
  s.fragmentShader='varying vec4 vA;varying vec2 vB;varying vec3 vW;varying vec3 vNo;\n'+GL_CAPA+GL_CIELO+'vec4 gN;float gMoj;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   vec2 u=vW.xz;float gr=texture2D(uRui,u*.11).r;float w[6];w[0]=vA.x;w[1]=vA.y;w[2]=vA.z;w[3]=vA.w;w[4]=vB.x;w[5]=vB.y;vec3 co=vec3(0.);gN=vec4(0.);float to=0.;
   for(int i=0;i<6;i++){float e=i==1?.62:i==3||i==4?.7:.8;vec4 a=capa(u*e,float(i));float k=pow(max(w[i],0.)*(.35+a.a),3.)+1e-6*w[i];co+=a.rgb*k;gN+=texture(uNor,vec3(u*e,float(i)))*k;to+=k;}
   co/=to;gN/=to;co*=.72+.6*gr;gMoj=1.-smoothstep(.0,.1,vW.y-uNiv);gMoj=max(gMoj,.0);co*=mix(1.,.5,gMoj);
   float ag=uNiv-vW.y;if(ag>0.){vec2 q=u*.55;float ca=min(texture2D(uRui,q+uT*.021).g,texture2D(uRui,q*1.27-uT*.017).r);co+=vec3(.5,.9,.8)*pow(smoothstep(.36,.56,ca),3.)*.5*exp(-ag*4.)*smoothstep(0.,.05,ag);}
   diffuseColor.rgb=co*1.25;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(gN.b,.16,gMoj*.85);').replace('#include <metalnessmap_fragment>','float metalnessFactor=gN.a;')
   .replace('#include <normal_fragment_maps>','vec2 dn=(gN.xy*2.-1.)*mix(1.25,.5,gMoj);vec3 nW=normalize(vNo);normal=normalize((viewMatrix*vec4(normalize(nW+vec3(dn.x,0.,dn.y)),0.)).xyz);')};
 /* Un solo material para construcciones, árboles, ovejas y rocas: aX = capa, teñido, luz, vaivén */
 const mObj=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1});mObj.onBeforeCompile=s=>{comun(s);
  s.vertexShader='attribute vec4 aX;attribute vec3 iT;varying vec3 vW,vP,vQ,vC0,vT0;varying vec4 vX;uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vP=position;vQ=normal;vX=aX;vT0=iT;vec4 w0=instanceMatrix*vec4(0.,0.,0.,1.);transformed.xz+=aX.w*vec2(sin(uT*1.5+w0.x*1.7+w0.z),cos(uT*1.2+w0.z*1.9))*.035;`).replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvW=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader='varying vec3 vW,vP,vQ,vT0;varying vec4 vX;\n'+GL_CAPA+GL_CIELO+'vec4 gN;vec2 gQ;\n'+s.fragmentShader.replace('#include <map_fragment>',`vec3 an=abs(vQ);gQ=(an.y>.72?vP.xz:an.x>an.z?vP.zy:vP.xy)*2.3;float ly=floor(vX.x+.5);vec4 al=capa(gQ,ly);gN=texture(uNor,vec3(gQ,ly));`)
   .replace('#include <color_fragment>','diffuseColor.rgb=vColor.rgb*mix(vec3(1.),vT0,vX.y)*al.rgb*1.35;').replace('#include <roughnessmap_fragment>','float roughnessFactor=gN.b;').replace('#include <metalnessmap_fragment>','float metalnessFactor=gN.a;')
   .replace('#include <normal_fragment_maps>',`{vec3 p1=dFdx(vW),p2=dFdy(vW);vec2 q1=dFdx(gQ),q2=dFdy(gQ);float de=q1.x*q2.y-q1.y*q2.x;if(abs(de)>1e-9){vec3 ta=(p1*q2.y-p2*q1.y)*sign(de),bi=(p2*q1.x-p1*q2.x)*sign(de);float im=inversesqrt(max(max(dot(ta,ta),dot(bi,bi)),1e-12));vec2 m=(gN.xy*2.-1.)*.9;normal=normalize(normal+(viewMatrix*vec4((ta*m.x+bi*m.y)*im,0.)).xyz);}}`)
   .replace('#include <emissivemap_fragment>','if(vX.z>0.)totalEmissiveRadiance+=vColor.rgb*(vX.z>1.?vX.z:vX.z*uVen*3.2);')};

 /* ───────── Piezas ───────── */
 const M4=new T.Matrix4(),QU=new T.Quaternion(),V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),colr=new T.Color();
 const pz=(g,c,l=9,t=0,e=0,s=0)=>{if(g.index)g=g.toNonIndexed();g.deleteAttribute('uv');const n=g.attributes.position.count,a=new Float32Array(n*3),x=new Float32Array(n*4),p=g.attributes.position;colr.set(c);for(let i=0;i<n;i++){a.set([colr.r,colr.g,colr.b],i*3);x.set([l,t,e,typeof s==='function'?s(p.getY(i)):s],i*4)}g.setAttribute('color',new T.BufferAttribute(a,3));g.setAttribute('aX',new T.BufferAttribute(x,4));return g};
 const mv=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{g.scale(sx,sy,sz);g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);return g};
 const cj=(x,y,z)=>new T.BoxGeometry(x,y,z),ci=(a,b,h,n=12)=>new T.CylinderGeometry(a,b,h,n),co=(r,h,n=12)=>new T.ConeGeometry(r,h,n),une=L=>T.mergeGeometries(L);
 const techo=(w,h,d,o=.03)=>{const s=new T.Shape();s.moveTo(-w/2-o,0);s.lineTo(0,h);s.lineTo(w/2+o,0);s.lineTo(w/2+o-.02,-.015);s.lineTo(0,h-.03);s.lineTo(-w/2-o+.02,-.015);const g=new T.ExtrudeGeometry(s,{depth:d+o*2,bevelEnabled:false});g.translate(0,0,-d/2-o);return g};
 const front=(w,h,d)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(0,h);s.lineTo(w/2,0);const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return g};
 const LUZ='#ffb45a',pilar=(x,z,y=.03,h=.75)=>pz(mv(ci(.011,.014,h,6),x,y-h/2,z),'#5b4535',7);
 const abolla=(g,a,s=1)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+a*(Math.sin(x*23*s+z*17)+Math.sin(y*29*s+x*13+2))*.5;p.setXYZ(i,x*k,y*k,z*k)}g.computeVertexNormals();return g};
 const G={
  casa(){const L=[];for(const x of[-.14,0,.14])for(const z of[-.13,.13])L.push(pilar(x,z));L.push(pz(mv(cj(.4,.024,.36),0,.035,0),'#a98562',7));L.push(pz(mv(cj(.27,.19,.22),0,.14,-.02),'#ffffff',6,1),pz(mv(front(.22,.13,.27),0,.235,-.02,0,Math.PI/2),'#ffffff',6,1),pz(mv(techo(.22,.14,.27,.035),0,.24,-.02,0,Math.PI/2),'#5a5f68',6));
   for(const x of[-.075,.075])L.push(pz(mv(cj(.062,.07,.012),x,.15,.093),'#fff3dc',9),pz(mv(cj(.046,.054,.016),x,.15,.095),LUZ,9,0,1));L.push(pz(mv(cj(.05,.1,.012),0,.095,.093),'#5a3a28',7));for(const s of[-1,1])L.push(pz(mv(cj(.014,.06,.05),s*.136,.15,-.02),LUZ,9,0,1));L.push(pz(mv(cj(.035,.1,.035),.075,.34,-.06),'#8b5a48',3));
   for(const x of[-.19,-.1,.1,.19])L.push(pz(mv(ci(.006,.006,.07,5),x,.08,.17),'#d8c3a0',7));L.push(pz(mv(cj(.4,.008,.01),0,.115,.17),'#d8c3a0',7));return une(L)},
  igl(){const L=[];for(const x of[-.15,.15])for(const z of[-.2,0,.2])L.push(pilar(x,z));L.push(pz(mv(cj(.4,.03,.52),0,.035,0),'#8d7258',7));L.push(pz(mv(cj(.28,.22,.34),0,.16,-.06),'#ffffff',6,1),pz(mv(front(.28,.17,.34),0,.27,-.06),'#ffffff',6,1),pz(mv(techo(.28,.18,.34,.035),0,.275,-.06),'#6b4a3c',6));
   L.push(pz(mv(cj(.17,.42,.13),0,.26,.14),'#ffffff',6,1),pz(mv(cj(.21,.025,.17),0,.475,.14),'#fff4e0',7),pz(mv(ci(.07,.085,.13,8),0,.55,.14),'#ffffff',6,1),pz(mv(ci(.095,.095,.02,8),0,.62,.14),'#fff4e0',7),pz(mv(ci(.045,.055,.07,8),0,.66,.14),LUZ,9,0,.8),pz(mv(co(.075,.24,8),0,.81,.14),'#6b4a3c',6),pz(mv(new T.SphereGeometry(.017,8,6),0,.94,.14),'#ffd97a',4));
   for(const x of[-.1,0,.1])L.push(pz(mv(ci(.013,.013,.16,8),x,.13,.235),'#fff4e0',7));L.push(pz(mv(cj(.27,.03,.08),0,.215,.22),'#fff4e0',7),pz(mv(techo(.24,.06,.07,.02),0,.23,.225),'#6b4a3c',6));L.push(pz(mv(cj(.05,.11,.012),0,.11,.207),'#4a2f22',7),pz(mv(cj(.05,.08,.012),0,.34,.206),LUZ,9,0,1),pz(mv(ci(.024,.024,.012,14),0,.43,.207,Math.PI/2),'#fff4e0',9));
   for(const s of[-1,1])for(const z of[-.17,-.06,.05])L.push(pz(mv(cj(.012,.09,.045),s*.141,.17,z),LUZ,9,0,1));return une(L)},
  faro(){const L=[];L.push(pz(mv(abolla(new T.CylinderGeometry(.17,.21,.7,10,3),.12),0,-.3,0),'#c9cfd2',3));L.push(pz(mv(ci(.115,.13,.05,16),0,.07,0),'#e8e0d0',3));for(let i=0;i<5;i++){const a=.105-.0085*i,b=a-.0085;L.push(pz(mv(ci(b,a,.11,18),0,.15+i*.11,0),i%2?'#ffffff':'#f6f3ea',9,i%2))}
   L.push(pz(mv(ci(.1,.075,.03,16),0,.66,0),'#3d4650',7),pz(mv(ci(.045,.045,.09,12),0,.72,0),'#ffe2a0',9,0,7),pz(mv(co(.078,.08,14),0,.805,0),'#ffffff',9,1),pz(mv(new T.SphereGeometry(.014,8,6),0,.85,0),'#ffd97a',4));for(let i=0;i<8;i++){const t=i*Math.PI/4;L.push(pz(mv(ci(.004,.004,.045,4),Math.cos(t)*.093,.695,Math.sin(t)*.093),'#dfe6ea',9))}L.push(pz(mv(new T.TorusGeometry(.093,.004,5,20),0,.718,0,Math.PI/2),'#dfe6ea',9),pz(mv(cj(.05,.08,.02),0,.13,.105),'#5a3a28',7),pz(mv(cj(.028,.04,.02),0,.37,.086),LUZ,9,0,1));return une(L)},
  ruta(){const L=[],n=9;for(let i=0;i<n;i++)L.push(pz(mv(cj(.074,.018,.15),-.36+i*.09,.0,0,0,(i%3-1)*.05),i%2?'#ffffff':'#e6dccb',7,1));for(const z of[-.055,.055])L.push(pz(mv(cj(.82,.016,.014),0,-.017,z),'#5b4535',7));for(const x of[-.33,0,.33])for(const z of[-.075,.075]){L.push(pz(mv(ci(.009,.012,.75,6),x,-.29,z),'#5b4535',7));L.push(pz(mv(ci(.011,.011,.02,6),x,.09,z),'#ffffff',9,1))}for(const z of[-.075,.075])L.push(pz(mv(cj(.72,.007,.007),0,.07,z),'#ffffff',9,1));return une(L)},
  arbol(){const L=[pz(mv(ci(.014,.028,.2,7),0,.08,0),'#6a4630',7)];[[.15,.2,.2],[.125,.19,.31],[.095,.17,.42],[.06,.15,.53]].forEach(([r,h,y],i)=>L.push(pz(mv(abolla(new T.ConeGeometry(r,h,11,3),.17,2),0,y,0,0,i*1.3),['#2f6b3c','#377844','#43864b','#539553'][i],8,.35,0,q=>q>.1?q*1.4:0)));return une(L)},
  mata(){const L=[];for(let i=0;i<6;i++){const a=i*1.05;L.push(pz(mv(abolla(new T.IcosahedronGeometry(.034,1),.2),Math.cos(a)*.026,.035+(i%2)*.014,Math.sin(a)*.026,0,a,.3,1,.6,.8),i%2?'#5d9c3c':'#74b046',8,0,0,.25))}L.push(pz(mv(new T.IcosahedronGeometry(.011,0),.01,.068,.01),'#f7e9ff',9),pz(mv(new T.IcosahedronGeometry(.02,1),.055,.012,.03,0,0,0,1.2,.9,1),'#d8aa62',9));return une(L)},
  oveja(){const L=[pz(mv(abolla(new T.IcosahedronGeometry(.062,2),.13,2),0,.08,0,0,0,0,1.3,.92,.95),'#fffaf0',9),pz(mv(new T.SphereGeometry(.031,10,8),.095,.1,0,0,0,-.3,1.25,.9,.85),'#3a3336',9),pz(mv(new T.SphereGeometry(.03,10,8),.07,.125,0,0,0,0,1,.8,1),'#fffaf0',9)];for(const x of[-.04,.045])for(const z of[-.028,.028])L.push(pz(mv(ci(.008,.007,.06,6),x,.022,z),'#3a3336',9));for(const z of[-.03,.03])L.push(pz(mv(new T.SphereGeometry(.012,6,5),.085,.118,z,0,0,0,.6,.5,1.4),'#3a3336',9));return une(L)},
  roca(){return une([pz(mv(abolla(new T.IcosahedronGeometry(.09,2),.3,.6),0,.045,0,0,0,0,1.15,.9,.9),'#ffffff',3),pz(mv(abolla(new T.IcosahedronGeometry(.05,1),.3,.7),.09,.02,.05),'#e8ecef',3)])},
  mena(){const L=[pz(mv(abolla(new T.IcosahedronGeometry(.085,2),.3,.7),0,.03,0,0,0,0,1.2,.75,1),'#ffffff',4)];[[0,.12,0,0,.03],[.045,.09,.02,.5,.024],[-.05,.085,.01,-.5,.022],[.01,.08,-.05,.1,.02]].forEach(([x,y,z,r,s])=>L.push(pz(mv(new T.CylinderGeometry(s*.55,s,s*4.2,6),x,y,z,0,0,-r),'#ff9a5c',4)));return une(L)},
  pasto(){const L=[];for(let i=0;i<7;i++){const a=i*2.4,r=.02+.008*i,g=new T.ConeGeometry(.0065,.07+.02*(i%3),3);L.push(pz(mv(g,Math.cos(a)*r,.035,Math.sin(a)*r,Math.sin(a)*.3,0,-Math.cos(a)*.3),i%3?'#9dbb55':'#c9c46e',9,0,0,q=>Math.max(0,q)*3))}return une(L)}};
 const CAP={casa:30,igl:24,faro:12,ruta:90,arbol:200,mata:200,oveja:40,roca:80,mena:70,pasto:420},I={};
 for(const k in CAP){const g=G[k]();g.setAttribute('iT',new T.InstancedBufferAttribute(new Float32Array(CAP[k]*3).fill(1),3));const m=I[k]=new T.InstancedMesh(g,mObj,CAP[k]);m.count=0;m.castShadow=k!=='pasto';m.receiveShadow=true;m.frustumCulled=false;if(k==='pasto'||k==='mata')m.layers.set(1);E.add(m)}
 const pon=(k,i,x,y,z,ry=0,s=1,c,sy=s)=>{const m=I[k];if(i>=CAP[k])return;QU.setFromAxisAngle(V3(0,1,0),ry);m.setMatrixAt(i,M4.compose(V3(x,y,z),QU,V3(s,sy,s)));if(c){colr.set(c);m.geometry.attributes.iT.setXYZ(i,colr.r,colr.g,colr.b)}};
 const listo=k=>{I[k].instanceMatrix.needsUpdate=true;I[k].geometry.attributes.iT.needsUpdate=true};

 /* ───────── Mar: olas de Gerstner, reflejo plano, espuma y profundidad ───────── */
 const N=256,datA=new Uint16Array(N*N),tAlt=new T.DataTexture(datA,N,N,T.RedFormat,T.HalfFloatType);tAlt.minFilter=tAlt.magFilter=T.LinearFilter;tAlt.wrapS=tAlt.wrapT=T.ClampToEdgeWrapping;
 let rtR=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType});const camR=new T.PerspectiveCamera(),matR=new T.Matrix4();
 const uMar={...U,uAltT:{value:tAlt},uRef:{value:rtR.texture},uRM:{value:matR},uHayR:{value:1},uOla:{value:1}};
 const OLAS=`uniform sampler2D uAltT;uniform float uMed,uNiv,uOla;
float fondo(vec2 p){vec2 u=p/(uMed*2.)+.5;vec2 b=smoothstep(vec2(.5),vec2(.46),abs(u-.5));return mix(-1.4,texture2D(uAltT,u).r,b.x*b.y);}
void ola(vec2 p,float t,float a,inout vec3 d,inout vec2 g){vec4 O[6];O[0]=vec4(.8,.6,1.15,.034);O[1]=vec4(-.5,.87,1.9,.021);O[2]=vec4(.98,-.2,2.9,.013);O[3]=vec4(-.9,-.43,4.1,.0085);O[4]=vec4(.3,-.95,5.7,.0055);O[5]=vec4(.62,.78,.42,.05);
 for(int i=0;i<6;i++){vec2 D=O[i].xy;float k=O[i].z,A=O[i].w*a,f=k*dot(D,p)-sqrt(9.8*k)*.42*t;d.y+=A*sin(f);d.xz+=D*A*.75*cos(f);g-=D*k*A*cos(f);}}`;
 const mMar=new T.ShaderMaterial({transparent:true,uniforms:uMar,vertexShader:'varying vec3 vW;varying vec2 vG;varying float vAl;uniform float uT;'+OLAS+`void main(){vec2 p=(modelMatrix*vec4(position,1.)).xz;float pr=uNiv-fondo(p);float a=uOla*(.22+.78*smoothstep(.05,1.,pr))*exp(-max(length(p)-16.,0.)*.035);vec3 d=vec3(0.);vec2 g=vec2(0.);ola(p,uT,a,d,g);vG=g;vAl=d.y;vW=vec3(p.x+d.x,uNiv+d.y,p.y+d.z);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
  fragmentShader:'precision highp float;varying vec3 vW;varying vec2 vG;varying float vAl;uniform sampler2D uRef;uniform mat4 uRM;uniform float uHayR;uniform vec3 uHon,uBaj,uAmb,uBar;'+GL_CAPA.replace('uniform float uNiv,uVen,uRay;','uniform float uVen,uRay;')+OLAS+GL_CIELO+`
void main(){vec2 p=vW.xz;float pr=vW.y-fondo(p);if(pr<-.05)discard;vec3 V=cameraPosition-vW;float di=length(V);V/=di;float le=exp(-di*.018);
 vec2 r1=texture(uNor,vec3(p*.21+uT*vec2(.019,.011),10.)).xy*2.-1.,r2=texture(uNor,vec3(p*.47-uT*vec2(.014,.024),10.)).xy*2.-1.,r3=texture(uNor,vec3(p*.06+uT*vec2(.004,-.005),10.)).xy*2.-1.;
 vec2 g=vG*1.4+(r1*.2+r2*.13)*(.35+.65*le)*smoothstep(-.02,.3,pr)+r3*.1;vec3 n=normalize(vec3(g.x,1.,g.y));float nv=max(dot(n,V),.02);float fr=.02+.98*pow(1.-nv,5.);
 float so=nube(vW);vec3 lz=uAmb+uSolC*uSol.y*mix(.35,1.,so)*1.1;
 float ab=1.-exp(-max(pr,0.)*3.4);vec3 cu=mix(uBaj,uHon,ab)*lz;cu+=uBaj*uSolC*max(vAl*9.,0.)*pow(max(dot(-V,normalize(uSol*vec3(1,.2,1))),0.),2.)*so;
 vec3 rf=reflect(-V,n);rf.y=abs(rf.y);vec3 re=cielo(rf);
 if(uHayR>.5){vec4 c=uRM*vec4(p.x,uNiv,p.y,1.);vec2 u=c.xy/c.w+n.xz*vec2(.055,.075);vec4 q=texture2D(uRef,clamp(u,.002,.998));re=mix(re,q.rgb,q.a*.92);fr=max(fr,q.a*.16);}
 vec3 h=normalize(V+uSol);float nh=max(dot(n,h),0.),ro=.006;float dd=nh*nh*(ro-1.)+1.;float sp=min(ro/(3.1416*dd*dd),60.)*(.02+.98*pow(1.-max(dot(h,V),0.),5.));
 vec3 c=mix(cu,re,fr)+uSolC*sp*2.6*mix(.12,1.,so);
 float ru=texture2D(uRui,p*.35+uT*.01).b,rb=texture2D(uRui,p*.9-uT*.02).g;
 float or=smoothstep(.075,.0,pr+(ru-.5)*.12);float ba=smoothstep(.78,1.,sin(pr*30.+uT*1.35+ru*7.))*smoothstep(.27,.05,pr)*smoothstep(.36,.6,rb+.05);float rc=texture2D(uRui,p*vec2(.55,1.5)+uT*vec2(.05,.02)).b;float cr=smoothstep(.06,.11,vAl+(ru-.5)*.05)*smoothstep(.54,.72,rc)*le*.7;
 float es=clamp(or*smoothstep(.3,.55,rb+.1)+ba*.8+cr*.6,0.,1.);c=mix(c,vec3(.86,.93,.93)*lz*.72,es);
 float b=length(p-uBar.xy);c+=vec3(.12,.95,.75)*uBar.z*(exp(-b*2.2)*.9+.25*exp(-abs(b-fract(uT*.25)*1.8)*14.)*exp(-b*1.4));
 float al=clamp(max(max(1.-exp(-max(pr,0.)*6.5),fr*smoothstep(-.01,.05,pr)),es)*smoothstep(-.03,.012,pr),0.,1.);gl_FragColor=vec4(c,al);}`});
 const gMar=new T.PlaneGeometry(2,2,movil?200:260,movil?200:260);gMar.rotateX(-Math.PI/2);{const p=gMar.attributes.position,f=u=>{const a=Math.abs(u);return Math.sign(u)*(a*15+Math.max(0,a-.62)**3*7600)};for(let i=0;i<p.count;i++)p.setXYZ(i,f(p.getX(i)),0,f(p.getZ(i)))}
 const mar=new T.Mesh(gMar,mMar);mar.frustumCulled=false;mar.renderOrder=2;mar.layers.set(1);E.add(mar);

 /* ───────── Terreno ───────── */
 const azar=s=>()=>{s=Math.imul(s^s>>>15,s|1);s^=s+Math.imul(s^s>>>7,s|61);return((s^s>>>14)>>>0)/4294967296};
 const hr=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},rs=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,p=u*u*(3-2*u),q=v*v*(3-2*v);return(hr(a,b)*(1-p)+hr(a+1,b)*p)*(1-q)+(hr(a,b+1)*(1-p)+hr(a+1,b+1)*p)*q},fb=(x,y)=>rs(x,y)*.55+rs(x*2.1+5,y*2.1)*.3+rs(x*4.3,y*4.3+9)*.15;
 let mapa=null,tierra=null,clM='';const CP=[2,1,0,3,4];/* recurso → capa de suelo */
 const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
 function suelo(x,z,w){const wx=x+(fb(x*1.7,z*1.7)-.5)*.3,wz=z+(fb(x*1.7+40,z*1.7+7)-.5)*.3;let s=9,W=0,P=0,cr=0;if(w)w.fill(0);let ww=0;
  for(const h of mapa.H){const dx=Math.abs(wx-h.x),dz=Math.abs(wz-h.z);if(dx>2.2||dz>2.2)continue;const d=Math.max(dx,dx*.5+dz*.866)-.866;if(d<s)s=d;const e=Math.exp(-11*d);W+=e;P+=e*(h.b?.075:.29);
   if(h.t>2&&d<-.12){const r=Math.hypot(x-h.x,z-h.z),m=ss(.12,.34,-d+.02)*ss(.2,.42,r),n=1-Math.abs(fb(x*3.1+h.x,z*3.1)*2-1);cr+=m*(.12+.52*n*n)*(h.b?.75:1)}
   if(w){const k=Math.exp(-26*d);w[CP[h.t]]+=k;ww+=k}}
  let y;if(s<0)y=-.03+(P/W+.03)*ss(0,.25,-s)+(fb(x*3,z*3)-.5)*.07*ss(0,.2,-s)+cr;else y=-.03-ss(0,1.05,s)*1.15+(fb(x*2,z*2)-.5)*.1;
  if(w){if(ww>0)for(let i=0;i<5;i++)w[i]/=ww;const ar=s>0?1:1-ss(.06,.2,-s+(fb(x*5,z*5)-.5)*.1);for(let i=0;i<5;i++)w[i]*=1-ar;w[5]=ar;if(cr>.12){const k=ss(.12,.3,cr),c=w[4]>w[3]?4:3;w[c]=Math.max(w[c],k)}}return y}
 const altura=(x,z)=>suelo(x,z),pisoV=v=>Math.max(altura(v.x,v.z),.18);
 function ponMapa(S){const cl=JSON.stringify(S.hx);if(cl===clM)return;clM=cl;mapa=topo(S);U.uMed.value=mapa.W+2.2;const Mx=U.uMed.value;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++)datA[j*N+i]=T.DataUtils.toHalfFloat(suelo((i+.5)/N*2*Mx-Mx,(j+.5)/N*2*Mx-Mx));tAlt.needsUpdate=true;
  if(tierra){E.remove(tierra);tierra.geometry.dispose()}const n=movil?200:250,g=new T.PlaneGeometry(Mx*2,Mx*2,n,n);g.rotateX(-Math.PI/2);const p=g.attributes.position,A=new Float32Array(p.count*4),B=new Float32Array(p.count*2),w=new Float32Array(6);
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,suelo(x,z,w));A.set([w[0],w[1],w[2],w[3]],i*4);B.set([w[4],w[5]],i*2)}g.computeVertexNormals();g.setAttribute('aA',new T.BufferAttribute(A,4));g.setAttribute('aB',new T.BufferAttribute(B,2));
  tierra=new T.Mesh(g,mTie);tierra.receiveShadow=tierra.castShadow=true;tierra.frustumCulled=false;E.add(tierra);
  const k={arbol:0,mata:0,oveja:0,roca:0,mena:0,pasto:0},po=(t,x,z,r,s,c,sy)=>pon(t,k[t]++,x,altura(x,z)-.008,z,r,s,c,sy);
  mapa.H.forEach((h,ix)=>{const a=azar(ix*977+Math.round(h.x*50)*31+h.n*7+5),L=[],busca=(n,sep,r0,r1)=>{const o=[];for(let v=0;v<n*14&&o.length<n;v++){const x=(a()*2-1)*r1,z=(a()*2-1)*r1,d=Math.max(Math.abs(x),Math.abs(x)*.5+Math.abs(z)*.866);if(d>r1||Math.hypot(x,z)<r0||L.some(q=>Math.hypot(q[0]-x,q[1]-z)<sep))continue;L.push([x,z]);o.push([h.x+x,h.z+z])}return o};
   if(h.t===0)for(const[x,z]of busca(movil?11:14,.17,.27,.66)){const s=.72+a()*.55;po('arbol',x,z,a()*6,s,a()<.2?'#d6d08a':a()<.5?'#cfe6c0':'#ffffff',s*(.9+a()*.4))}
   if(h.t===1)for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const x=j*.17+(a()-.5)*.04,z=i*.17;if(Math.max(Math.abs(x),Math.abs(x)*.5+Math.abs(z)*.866)<.62&&Math.hypot(x,z)>.25)po('mata',h.x+x,h.z+z,a()*6,.85+a()*.45)}
   if(h.t===2){for(const[x,z]of busca(4,.26,.32,.58))po('oveja',x,z,a()*6.3,.95+a()*.3);for(const[x,z]of busca(movil?10:18,.09,.2,.7))po('pasto',x,z,a()*6,.9+a()*.7)}
   if(h.t===3)for(const[x,z]of busca(7,.2,.3,.62))po('roca',x,z,a()*6,.65+a()*.75,a()<.4?'#d9dfe6':'#ffffff');
   if(h.t===4)for(const[x,z]of busca(6,.21,.3,.6))po('mena',x,z,a()*6,.75+a()*.6);
   if(h.t<2)for(const[x,z]of busca(5,.09,.25,.72))po('pasto',x,z,a()*6,.7+a()*.5)});
  for(const t in k){I[t].count=Math.min(k[t],CAP[t]);listo(t)}
  const r=mapa.W+.4;Object.assign(sol.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:1,far:60});sol.shadow.camera.updateProjectionMatrix();haceFichas(S);vis={};ultE='';som=1;encuadra(1)}

 /* ───────── Números de los terrenos ───────── */
 const cvF=document.createElement('canvas');cvF.width=1024;cvF.height=1024;const tFi=new T.CanvasTexture(cvF);tFi.anisotropy=4;
 const gFi=new T.PlaneGeometry(.52,.52);gFi.setAttribute('aC',new T.InstancedBufferAttribute(new Float32Array(120),4));gFi.setAttribute('aE',new T.InstancedBufferAttribute(new Float32Array(90),3));
 const mFi=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,uTx:{value:tFi},uEx:{value:1}},vertexShader:`attribute vec4 aC;attribute vec3 aE;varying vec2 vUv;varying vec3 vE;varying vec2 vL;uniform float uT;void main(){vL=uv;vUv=(aC.zw+uv)/6.;vE=aE;vec4 m=viewMatrix*vec4(aC.x,aE.z,aC.y,1.);float s=(1.+aE.x*(.22+.06*sin(uT*7.)))*clamp(-m.z/15.,.85,1.45);vec4 q=projectionMatrix*m;m.z+=.8;vec4 c=projectionMatrix*m;gl_Position=q+vec4(projectionMatrix[0][0]*position.x*s,projectionMatrix[1][1]*position.y*s,0.,0.);gl_Position.z=c.z/c.w*q.w;}`,
  fragmentShader:`uniform sampler2D uTx;uniform float uEx;varying vec2 vUv,vL;varying vec3 vE;void main(){vec4 c=texture2D(uTx,vUv);if(c.a<.01)discard;vec3 k=pow(c.rgb,vec3(2.2))*mix(1.,.3,vE.y)*uEx;k+=vec3(1.,.62,.15)*vE.x*.9*smoothstep(.34,.48,length(vL-.5));gl_FragColor=vec4(k,c.a);}`});
 const fiM=new T.InstancedMesh(gFi,mFi,30);fiM.count=0;fiM.frustumCulled=false;fiM.layers.set(1);fiM.renderOrder=6;E.add(fiM);
 function haceFichas(S){const g=cvF.getContext('2d'),c=1024/6;g.clearRect(0,0,1024,1024);const C=gFi.attributes.aC,A=gFi.attributes.aE;
  mapa.H.forEach((h,i)=>{const X=(i%6)*c+c/2,Y=(i/6|0)*c+c/2,r=c*.44;g.save();g.translate(X,Y);g.beginPath();g.arc(0,0,r,0,7);g.fillStyle='#0a2e38';g.fill();g.beginPath();g.arc(0,0,r*.9,0,7);g.fillStyle=h.b?'#bfeef2':'#fff4dc';g.fill();
   if(h.b){g.beginPath();g.arc(0,0,r*.9,0,7);g.clip();g.fillStyle='#38a9b8';g.beginPath();g.moveTo(-r,r*.52);for(let x=-r;x<=r;x+=4)g.lineTo(x,r*.52+Math.sin(x/r*9)*r*.07);g.lineTo(r,r);g.lineTo(-r,r);g.fill()}
   g.restore();g.fillStyle='#0a2e38';g.font=`800 ${c*.5}px "Alegreya Sans",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(h.n,X-c*.155,Y-c*.0);
   C.setXYZW(i,h.x,h.z,i%6,5-(i/6|0));A.setXYZ(i,0,0,Math.max(altura(h.x,h.z),.1)+.33);
   const im=new Image();im.onload=()=>{g.drawImage(im,X+c*.0,Y-c*.17,c*.34,c*.34);tFi.needsUpdate=true};im.src=op.icono?.(h.t)||''});
  fiM.count=mapa.H.length;C.needsUpdate=A.needsUpdate=true;tFi.needsUpdate=true}

 /* ───────── Señales de lugares posibles ───────── */
 const mSe=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,uniforms:{...U,uC:{value:new T.Color(1,.72,.22)},uG:{value:1}},vertexShader:'uniform float uG;attribute float aS;varying float vS;varying vec3 vQ;uniform float uT;void main(){vS=aS;vQ=position;float s=(1.+aS*.35+.1*sin(uT*5.))*uG;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position*vec3(s,uG,s),1.);}',fragmentShader:'uniform vec3 uC;uniform float uT;varying float vS;varying vec3 vQ;void main(){vec3 c=mix(uC*(1.1+.5*sin(uT*5.)),vec3(.5,2.6,2.1),vS);gl_FragColor=vec4(c,.92);}'});
 const hexA=(()=>{const s=new T.Shape();for(let i=0;i<6;i++){const a=Math.PI/3*i+Math.PI/6;s[i?'lineTo':'moveTo'](Math.cos(a)*.9,Math.sin(a)*.9)}s.closePath();const o=new T.Path();for(let i=0;i<6;i++){const a=Math.PI/3*i+Math.PI/6;o[i?'lineTo':'moveTo'](Math.cos(a)*.81,Math.sin(a)*.81)}s.holes.push(o);const g=new T.ShapeGeometry(s);g.rotateX(Math.PI/2);g.index&&0;return g})();mSe.side=T.DoubleSide;
 const sen={v:[mv(new T.TorusGeometry(.13,.02,8,28),0,0,0,Math.PI/2),90],e:[mv(cj(.46,.02,.075)),110],h:[hexA,30]};
 for(const k in sen){const[g,n]=sen[k];g.setAttribute('aS',new T.InstancedBufferAttribute(new Float32Array(n),1));const m=new T.InstancedMesh(g,k==='v'?mSe.clone():mSe,n);if(k==='v'){for(const c in U)m.material.uniforms[c]=U[c]}m.count=0;m.frustumCulled=false;m.layers.set(1);m.renderOrder=8;E.add(m);sen[k]=m}
 let cand=[];
 /* L: [[tipo v|e|h, índice]], sel: "v12" */
 function marca(L,sel){cand=[];const n={v:0,e:0,h:0};for(const[k,i]of L){const m=sen[k],j=n[k]++;if(j>=m.instanceMatrix.count)continue;let x,y,z,r=0;if(k==='v'){const v=mapa.V[i];x=v.x;z=v.z;y=pisoV(v)+.1}else if(k==='e'){const e=mapa.E[i],a=mapa.V[e.a],b=mapa.V[e.b];x=e.x;z=e.z;y=(pisoV(a)+pisoV(b))/2+.12;r=-Math.atan2(b.z-a.z,b.x-a.x)}else{const h=mapa.H[i];x=h.x;z=h.z;y=.42}
   QU.setFromAxisAngle(V3(0,1,0),r);m.setMatrixAt(j,M4.compose(V3(x,y,z),QU,V3(1,1,1)));m.geometry.attributes.aS.setX(j,sel===k+i?1:0);cand.push([k,i,x,y,z])}
  for(const k in sen){sen[k].count=Math.min(n[k],sen[k].instanceMatrix.count);sen[k].instanceMatrix.needsUpdate=true;sen[k].geometry.attributes.aS.needsUpdate=true}}

 /* ───────── El Caleuche ───────── */
 const barco=new T.Group(),mBa=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:true,uniforms:{...U,uA:{value:0}},vertexShader:'attribute vec3 color;attribute vec4 aX;varying vec3 vN,vC,vP;varying float vL;varying vec3 vV;uniform float uT;void main(){vec3 p=position;p.z+=aX.w*sin(uT*1.7+p.y*7.)*.02;vP=p;vC=color;vL=aX.z;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(p,1.);vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'precision highp float;varying vec3 vN,vC,vP,vV;varying float vL;uniform float uA;'+GL_CIELO+'void main(){vec3 V=normalize(vV);float f=pow(1.-abs(dot(normalize(vN),V)),2.);float n=texture2D(uRui,vP.xy*.9+uT*.04).r,n2=texture2D(uRui,vP.zy*1.7-uT*.06).g;vec3 c=vC*(.22+.5*max(dot(normalize(vN),uSol),0.))+vec3(.1,1.,.78)*(f*1.5+smoothstep(.5,.66,n)*.75+.12);c+=vC*vL*2.4*(.8+.2*sin(uT*9.+vP.x*20.));float a=uA*clamp(.72+f*.3+vL-smoothstep(.45,.7,n2)*.5,0.,1.);gl_FragColor=vec4(c,a);}'});
 {const L=[],cas=new T.CylinderGeometry(.13,.05,.52,14,6,false);cas.rotateZ(Math.PI/2);{const p=cas.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const u=x/.26,k=Math.sqrt(Math.max(.05,1-u*u*.8));y=y>0?.055+u*u*.075:y*1.05*(.65+.35*k);z*=k*1.0;p.setXYZ(i,x*1.35,y,z)}cas.computeVertexNormals()}
  L.push(pz(cas,'#22454a',7));L.push(pz(mv(cj(.13,.1,.15),-.3,.17,0),'#2b5458',7));for(const z of[-.045,0,.045])L.push(pz(mv(cj(.01,.035,.028),-.368,.17,z),'#ffcf70',9,0,1));for(const x of[-.2,-.07,.06,.19])for(const s of[-1,1])L.push(pz(mv(new T.SphereGeometry(.011,6,5),x,.045,s*(.125-Math.abs(x)*.13)),'#ffcf70',9,0,1));
  const vela=(w,h)=>{const g=new T.PlaneGeometry(w,h,6,5),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/w*2,v=p.getY(i)/h*2;p.setZ(i,(1-u*u*.7)*(1-v*v*.6)*.055);p.setX(i,p.getX(i)*(1-(v+1)*.1))}g.rotateY(Math.PI/2);return g};
  for(const[x,h]of[[-.17,.46],[.03,.56],[.21,.42]]){L.push(pz(mv(ci(.007,.012,h,7),x,.06+h/2,0),'#3a6a6a',7));[[.3,.17,.36],[.24,.14,.68],[.16,.1,.93]].forEach(([w,t,y])=>L.push(pz(mv(vela(w,t),x,.06+h*y,0),'#a9fff0',9,0,.12,1),pz(mv(cj(.008,.008,w*1.05),x-.004,.06+h*y+t/2,0),'#3a6a6a',7)))}
  L.push(pz(mv(ci(.005,.009,.24,6),.42,.18,0,0,0,-1.15),'#3a6a6a',7),pz(mv(new T.SphereGeometry(.018,8,6),-.38,.27,0),'#ffcf70',9,0,2.4));const b=new T.Mesh(une(L),mBa);b.scale.setScalar(1.5);b.renderOrder=4;b.frustumCulled=false;b.layers.enable(1);barco.add(b)}
 const nBr=26,gBr=new T.BufferGeometry();gBr.setAttribute('position',new T.BufferAttribute(Float32Array.from({length:nBr*3},()=>Math.random()),3));
 const mBr=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{...U,uA:mBa.uniforms.uA,uPx:{value:1}},vertexShader:'uniform float uT,uPx;varying float vF;void main(){vec3 s=position;float t=fract(s.x+uT*(.05+.05*s.y)),a=s.z*6.283+uT*.35;float r=.25+t*.65;vF=sin(t*3.1416);vec4 m=modelViewMatrix*vec4(cos(a)*r,.02+s.y*.16,sin(a)*r,1.);gl_Position=projectionMatrix*m;gl_PointSize=uPx*(.35+.4*s.y)/-m.z;}',fragmentShader:'uniform float uA;varying float vF;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.16,.85,.68)*pow(max(1.-d,0.),2.)*vF*uA*.24,1.);}'});
 const bru=new T.Points(gBr,mBr);bru.frustumCulled=false;bru.layers.set(1);bru.renderOrder=5;barco.add(bru);barco.visible=false;E.add(barco);let viaje=null,barEn=-2;
 function mueveBarco(h,ya){if(h===barEn&&!ya)return;barEn=h;if(h==null||h<0){if(barco.visible)viaje={t:0,de:barco.position.clone(),a:barco.position.clone().add(V3(3,0,2)),va:0,d:1.8};return}const q=mapa.H[h],a=V3(q.x,0,q.z);a.x+=.02;a.z-=.12;if(ya){barco.position.copy(a);barco.visible=true;mBa.uniforms.uA.value=1;viaje=null;return}const de=barco.visible?barco.position.clone():a.clone().multiplyScalar(1).add(V3(q.x>=0?6:-6,0,q.z>=0?4:-4));viaje={t:0,de,a,va:1,d:quieto?.1:2.1};barco.visible=true}

 /* ───────── Haces de los faros ───────── */
 const gHa=new T.CylinderGeometry(.5,.012,1,20,1,true);gHa.translate(0,.5,0);gHa.rotateZ(-Math.PI/2);
 const mHa=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{...U},vertexShader:'varying float vX;varying vec3 vN,vW;void main(){vX=position.x;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'precision highp float;varying float vX;varying vec3 vN,vW;uniform float uVen;'+GL_CIELO+'void main(){vec3 V=normalize(cameraPosition-vW);float f=pow(abs(dot(normalize(vN),V)),1.6);float n=texture2D(uRui,vW.xz*.3+vec2(uT*.02,vW.y*.4)).r;gl_FragColor=vec4(vec3(1.,.82,.5)*f*pow(1.-vX,1.7)*(.45+n*1.1)*(.1+.42*min(uVen,1.6)),1.);}'});
 const haces=[];for(let i=0;i<12;i++){const g=new T.Group();for(const s of[0,Math.PI]){const m=new T.Mesh(gHa,mHa);m.scale.set(3.4,.62,.62);m.rotation.y=s;m.rotation.z=0;m.frustumCulled=false;m.layers.set(1);m.renderOrder=7;g.add(m)}g.visible=false;E.add(g);haces.push(g)}

 /* ───────── Gaviotas ───────── */
 const mGa=new T.MeshStandardMaterial({color:'#f4f7f7',roughness:.8,side:T.DoubleSide}),gav=Array.from({length:movil?4:6},(_,i)=>{const g=new T.Group(),al=s=>{const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(new Float32Array([.05,0,0,-.05,0,0,0,.03,s*.14,-.05,0,0,-.05,.02,s*.26,0,.03,s*.14]),3));b.computeVertexNormals();const m=new T.Mesh(b,mGa);return m};const c=new T.Mesh(mv(new T.SphereGeometry(.03,8,6),0,0,0,0,0,0,2.4,.8,.8),mGa);g.add(al(1),al(-1),c);g.traverse(m=>m.castShadow=true);g.u=[i*1.7,2.5+i*.9,1.5+.25*(i%3),i%2?1:-1];E.add(g);return g});

 /* ───────── Dados 3D ───────── */
 const dadG=new T.Group(),dad=[],mPip=(()=>{const c=document.createElement('canvas');c.width=384;c.height=256;const g=c.getContext('2d'),P=[[[1,1]],[[0,0],[2,2]],[[0,0],[1,1],[2,2]],[[0,0],[2,0],[0,2],[2,2]],[[0,0],[2,0],[1,1],[0,2],[2,2]],[[0,0],[2,0],[0,1],[2,1],[0,2],[2,2]]];
  for(let i=0;i<6;i++){const X=(i%3)*128,Y=(i/3|0)*128;g.fillStyle='#fdf3dd';g.fillRect(X,Y,128,128);g.strokeStyle='#e3cfa4';g.lineWidth=5;g.strokeRect(X+7,Y+7,114,114);for(const[a,b]of P[i]){g.beginPath();g.arc(X+32+a*32,Y+32+b*32,i?12.5:19,0,7);g.fillStyle=i?'#0b3a45':'#d8452e';g.fill()}}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t})();
 /* Caras: +x 1, -x 6, +y 2, -y 5, +z 3, -z 4 */
 const CAR=[1,6,2,5,3,4],NOR=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
 {const g=new T.RoundedBoxGeometry(1,1,1,4,.14),p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i+=3){const c=V3();for(let j=0;j<3;j++)c.add(V3(p.getX(i+j),p.getY(i+j),p.getZ(i+j)));const a=[Math.abs(c.x),Math.abs(c.y),Math.abs(c.z)],e=a.indexOf(Math.max(...a)),f=e*2+(c.getComponent(e)>0?0:1),k=CAR[f]-1;for(let j=0;j<3;j++){const q=[p.getX(i+j),p.getY(i+j),p.getZ(i+j)],[u,v]=e===0?[q[2],q[1]]:e===1?[q[0],q[2]]:[q[0],q[1]];uv.set([((k%3)+Math.min(.98,Math.max(.02,u+.5)))/3,(1-(k/3|0)+Math.min(.98,Math.max(.02,v+.5)))/2],(i+j)*2)}}
  g.setAttribute('uv',new T.BufferAttribute(uv,2));const m=new T.MeshPhysicalMaterial({map:mPip,roughness:.22,clearcoat:.7,clearcoatRoughness:.15,envMapIntensity:1.1});for(let i=0;i<2;i++){const d=new T.Mesh(g,m);d.layers.set(1);d.renderOrder=9;dad.push(d);dadG.add(d)}dadG.visible=false;cam.add(dadG)}
 let tiro=null;function dados(a,b){const f=[a,b].map(n=>{const k=NOR[CAR.indexOf(n)],q=new T.Quaternion().setFromUnitVectors(V3(...k),V3(0,0,1)),z=new T.Quaternion().setFromAxisAngle(V3(0,0,1),(Math.random()-.5)*.5),i=new T.Quaternion().setFromEuler(new T.Euler(.32,-.2,0));return i.multiply(z).multiply(q)});tiro={t:0,f,e:[0,1].map(()=>V3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize())};dadG.visible=true;return new Promise(r=>tiro.r=r)}

 /* ───────── Construcciones según el estado ───────── */
 let vis={},ultE='',som=1,S=null,quienC=()=>'#fff';
 function sinc(s,colorDe){ponMapa(s);S=s;quienC=colorDe;const n=performance.now()/1000,nuevo={},pri=!Object.keys(vis).length;
  for(const v in s.ca)nuevo['v'+v+'_'+s.ca[v][1]]=1;for(const e in s.ru)nuevo['e'+e]=1;for(const k in nuevo)nuevo[k]=vis[k]??(pri?-9:n);vis=nuevo;ultE='x';mueveBarco(s.cl,barEn===-2&&s.cl>=0)
  ;U.nivO=NIVEL[s.mr]}
 function arma(n){const c={casa:0,igl:0,faro:0,ruta:0};let viva=0;const sal=t=>{const u=Math.min(1,Math.max(0,(n-t)/.75));if(u<1)viva=1;return u>=1?1:u<=0?.001:1+2.2*(u-1)**3+1.2*(u-1)**2};
  let ih=0;for(const v in S.ca){const[id,k]=S.ca[v],q=mapa.V[v],t=['','casa','igl','faro'][k],s=sal(vis['v'+v+'_'+k]);let dx=0,dz=0;for(const h of q.h){dx+=mapa.H[h].x-q.x;dz+=mapa.H[h].z-q.z}const r=q.h.length<3?Math.atan2(-dx,-dz):(+v*2.4)%6.28,y=pisoV(q);pon(t,c[t]++,q.x,y,q.z,r,s*1.28,quienC(id));if(k===3&&ih<12){const g=haces[ih++];g.visible=s>.9;g.position.set(q.x,y+.72*1.28,q.z);g.fa=+v}}
  while(ih<12)haces[ih++].visible=false;
  for(const e in S.ru){const b=mapa.E[e],p=mapa.V[b.a],q=mapa.V[b.b],s=sal(vis['e'+e]),A=V3(p.x,pisoV(p)+.035,p.z),B=V3(q.x,pisoV(q)+.035,q.z),i=c.ruta++;if(i>=CAP.ruta)continue;QU.setFromUnitVectors(V3(1,0,0),B.clone().sub(A).normalize());I.ruta.setMatrixAt(i,M4.compose(A.add(B).multiplyScalar(.5),QU,V3(s,s,s)));colr.set(quienC(S.ru[e]));I.ruta.geometry.attributes.iT.setXYZ(i,colr.r,colr.g,colr.b)}
  for(const k in c){I[k].count=Math.min(c[k],CAP[k]);listo(k)}if(!viva)ultE='';som=1}

 /* ───────── Cámara ───────── */
 const C={x:0,z:.2,az:0,el:.95,d:16,D:16,min:4,max:40},O={...C};let marg=[0,0,0],paseo=0;
 function encuadra(ya){const a=cam.aspect*(1-marg[2]/Math.max(W,1)),X=mapa?mapa.H.map(h=>h.x):[-5,5],Z=mapa?mapa.H.map(h=>h.z):[-5,5],x0=Math.min(...X)-1.25,x1=Math.max(...X)+1.25,z0=Math.min(...Z)-1.3,z1=Math.max(...Z)+1.3,cx=(x0+x1)/2,cz=(z0+z1)/2,W0=(x1-x0)/2,Z0=(z1-z0)/2,vh=Math.tan(cam.fov*Math.PI/360),uh=Math.max(.35,1-(marg[0]+marg[1])/H);const d=Math.max(W0/(vh*a)*(a<.8?.98:1)+Z0*.35,Z0*.92/(vh*uh)+Z0*.3);C.base=d;C.max=d*1.35;Object.assign(O,{x:cx,z:cz+.1,d,el:a<.8?1.02:.9});if(ya)Object.assign(C,O)}
 function ajusta(){const w=innerWidth,h=innerHeight;W=w;H=h;const p=Math.min(devicePixelRatio||1,cal>1?(movil?2:1.75):cal?1.5:1)*esc_;R.setPixelRatio(p);R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?34:36;cam.setViewOffset(w,h,marg[2]/2,(marg[1]-marg[0])/2,w,h);cam.updateProjectionMatrix();
  const X=Math.max(2,Math.round(w*p)),Y=Math.max(2,Math.round(h*p));rtM?.dispose();rtM=new T.WebGLRenderTarget(X,Y,{type:T.HalfFloatType,samples:cal>1?4:cal?2:0});rtM.depthTexture=new T.DepthTexture(X,Y,T.UnsignedIntType);
  rtR.dispose();rtR=new T.WebGLRenderTarget(X>>1,Y>>1,{type:T.HalfFloatType});uMar.uRef.value=rtR.texture;uMar.uHayR.value=cal?1:0;
  rtV?.dispose();rtV=new T.WebGLRenderTarget(Math.ceil(X/3),Math.ceil(Y/3),{type:T.HalfFloatType,depthBuffer:false});
  for(const b of rtB)b.dispose();rtB=[];for(let i=0,a=X>>1,c=Y>>1;i<6&&a>4&&c>4;i++,a>>=1,c>>=1)rtB.push(new T.WebGLRenderTarget(a,c,{type:T.HalfFloatType,depthBuffer:false}));mBr.uniforms.uPx.value=Y*1.4}
 let rtM=null,rtV=null,rtB=[];

 /* ───────── Pases finales ───────── */
 const mBaja=fs(`uniform sampler2D t;uniform vec2 p;uniform float um;vec3 s(vec2 o){vec3 c=min(texture2D(t,vUv+o*p).rgb,vec3(24.));return c;}void main(){vec3 c=s(vec2(0))*.25+(s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.125+(s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,2))+s(vec2(0,-2)))*.0625;if(um>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(um,um*2.4,l);}gl_FragColor=vec4(c,1.);}`,{t:{value:null},p:{value:new T.Vector2()},um:{value:0}});
 const mSube=fs(`uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,vUv).rgb*4.;c+=(texture2D(t,vUv+vec2(1,0)*p).rgb+texture2D(t,vUv-vec2(1,0)*p).rgb+texture2D(t,vUv+vec2(0,1)*p).rgb+texture2D(t,vUv-vec2(0,1)*p).rgb)*2.;c+=texture2D(t,vUv+p).rgb+texture2D(t,vUv-p).rgb+texture2D(t,vUv+vec2(1,-1)*p).rgb+texture2D(t,vUv+vec2(-1,1)*p).rgb;gl_FragColor=vec4(c/16.*.82,1.);}`,{t:{value:null},p:{value:new T.Vector2()}},{transparent:true,blending:T.AdditiveBlending});
 const uP={tD:{value:null},uIV:{value:new T.Matrix4()},uCam:{value:new T.Vector3()},uNie:{value:.4}};
 const RECON='uniform sampler2D tD;uniform mat4 uIV;uniform vec3 uCam;vec3 mundo(vec2 u){float z=texture2D(tD,u).r;vec4 q=uIV*vec4(vec3(u,z)*2.-1.,1.);return q.xyz/q.w;}\n';
 const mVol=fs(RECON+GL_CIELO+`uniform float uNiv,uNie;void main(){vec3 w=mundo(vUv),d=w-uCam;float L=length(d);d/=L;const float TOP=3.4;float a=uCam.y>TOP?(d.y<-.001?(TOP-uCam.y)/d.y:1e6):0.;float b=min(L,a+26.);if(a>=b){gl_FragColor=vec4(0.);return;}
 float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=(b-a)/14.,ac=0.,de=0.;for(int i=0;i<14;i++){vec3 p=uCam+d*(a+(float(i)+j)*s);float r=exp(-max(p.y-uNiv,0.)*.75)*(.55+.9*texture2D(uRui,p.xz*.06+vec2(uT*.006,p.y*.1)).b)*smoothstep(24.,12.,length(p.xz));ac+=r*pow(nube(p),1.6)*s;de+=r*s;}
 float f=.3+1.9*pow(max(dot(d,uSol),0.),3.);gl_FragColor=vec4(uSolC*ac*f*uNie*.34,de*uNie*.055);}`,{...U,...uP});
 const mFin=fs(RECON+GL_CIELO+`uniform sampler2D tC,tB,tV;uniform vec2 uPx;uniform float uNie,uExp,uSat,uB,uVin,uRay,uDes,uMed;uniform vec3 uSom,uMedi,uLuz,uAmb;
vec3 tono(vec3 x){const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=A*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(B*x,0.,1.);}
void main(){vec3 c=texture2D(tC,vUv).rgb;vec3 w=mundo(vUv);float r=length(w.xz),z=texture2D(tD,vUv).r;
 if(z<1.){float n=1.-exp(-max(r-uMed*.95,0.)*.045*(1.+uNie));vec3 d=normalize(w-uCam);d.y=max(d.y,.02);c=mix(c,cielo(d)*.8,clamp(n,0.,1.));}
 vec4 v=vec4(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);v+=texture2D(tV,vUv+o*uPx*2.2);}v*=.25;c=c*(1.-min(v.a,.5))+v.rgb;
 c+=texture2D(tB,vUv).rgb*uB;c*=uExp*(1.+uRay*1.6);c+=vec3(.5,.7,1.)*uRay*.12;c=tono(c*1.35);
 /* Corrección de color: sombras, medios, luces, saturación y viñeta */
 c=pow(max(c*uLuz+uSom*(1.-c),0.),1./uMedi);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uSat);c=mix(c,c*c*(3.-2.*c),.18);vec2 q=vUv-.5;c*=1.-uVin*smoothstep(.25,.95,length(q*vec2(1.,.9))*1.35);
 c=pow(clamp(c,0.,1.),vec3(1./2.2));float g=fract(sin(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(12.9898,78.233)))*43758.5453);c+=(g-.5)*.022;gl_FragColor=vec4(c,1.);}`,{...U,...uP,tC:{value:null},tB:{value:null},tV:{value:null},uPx:{value:new T.Vector2()},uExp:{value:1},uSat:{value:1.1},uB:{value:.085},uVin:{value:.42},uSom:{value:new T.Vector3()},uMedi:{value:new T.Vector3(1,1,1)},uLuz:{value:new T.Vector3(1,1,1)}});

 /* ───────── Hora del día ───────── */
 let hA=null,hDe=0,hT=1,hEnv=-1;const lp=(a,b,t)=>Array.isArray(a)?a.map((x,i)=>x+(b[i]-x)*t):a+(b-a)*t;let hO=null;
 function hora(i,ya){if(hO===i&&!ya)return;hDe=hA?{...hA}:HORAS[i];hO=i;hT=ya||!hA?1:0;hEnv=-1;if(hT)aplicaH(1)}
 function aplicaH(t){const a=hDe,b=HORAS[hO],k=t*t*(3-2*t),o=hA={};for(const c in b)o[c]=c==='n'?b.n:lp(a[c],b[c],k);U.uSol.value.set(...o.sol).normalize();U.uSolC.value.setRGB(...o.sc).multiplyScalar(o.si/3);U.uCen.value.setRGB(...o.cen);U.uHor.value.setRGB(...o.hor);U.uVen.value=o.ven;U.uEst.value=o.est;U.uHon.value.setRGB(...o.hon);U.uBaj.value.setRGB(...o.baj);U.uAmb.value.setRGB(...o.am);
  sol.color.setRGB(...o.sc);sol.intensity=o.si;sol.position.copy(U.uSol.value).multiplyScalar(26);hemi.color.setRGB(...o.am);hemi.groundColor.setRGB(...o.hon);hemi.intensity=o.hi;E.environmentIntensity=.75;uP.uNie.value=o.nie;const f=mFin.uniforms;f.uExp.value=o.exp;f.uSat.value=o.sat;f.uSom.value.set(...o.som);f.uMedi.value.set(...o.med);f.uLuz.value.set(...o.luz);mFi.uniforms.uEx.value=.62/o.exp;
  const e=Math.floor(k*4);if(e!==hEnv){hEnv=e;haceEnv()}som=1}

 /* ───────── Cuadro ───────── */
 let ant=0,vivo=true,ms=16,cont=0,rayo=0,num=null,cua=0,lento=0;const VP=new T.Matrix4(),vR=V3(),vT=V3();
 function cuadroN(t){if(!vivo)return;requestAnimationFrame(cuadroN);if(document.hidden)return;t/=1000;let dt=t-ant;if(op.max30&&dt<.03)return;ant=t;if(dt>.5)dt=.016;dibuja(dt,t);
  /* Si el equipo no da, baja la resolución y después la calidad */
  ms+=(Math.min(dt,.2)*1000-ms)*.04;if(!op.fijo&&++cont>110){cont=0;if(ms>27){if(esc_>.68)esc_*=.86;else if(cal>0){cal--;esc_=.86}ajusta()}else if(ms<15.5&&esc_<.98&&lento<2){lento++;esc_=Math.min(1,esc_*1.1);ajusta()}}}
 function dibuja(dt,t){cua++;U.uT.value+=quieto?dt*.4:dt;const T_=U.uT.value;if(!mapa)return;
  if(hT<1){hT=Math.min(1,hT+dt/5);aplicaH(hT)}
  U.uNiv.value+=((U.nivO??0)-U.uNiv.value)*Math.min(1,dt*.9);if(ultE)arma(t);
  rayo=Math.max(0,rayo-dt*1.7);U.uRay.value=rayo>0?rayo*(.6+.4*Math.sin(t*70)):0;
  if(viaje){viaje.t+=dt/viaje.d;const u=Math.min(1,viaje.t),k=u*u*(3-2*u);barco.position.lerpVectors(viaje.de,viaje.a,k);barco.position.y=0;const dx=viaje.a.x-viaje.de.x,dz=viaje.a.z-viaje.de.z;if(u<.92&&Math.hypot(dx,dz)>.1){let r=-Math.atan2(dz,dx)-barco.rotation.y;r=Math.atan2(Math.sin(r),Math.cos(r));barco.rotation.y+=r*Math.min(1,dt*5)}mBa.uniforms.uA.value+=((viaje.va)-mBa.uniforms.uA.value)*Math.min(1,dt*2.4);if(u>=1){if(!viaje.va)barco.visible=false;mBa.uniforms.uA.value=viaje.va;viaje=null}}
  if(barco.visible){const y=Math.max(U.uNiv.value,altura(barco.position.x,barco.position.z)*.6)+.2+Math.sin(T_*1.3)*.035;barco.position.y=y;barco.children[0].rotation.set(Math.sin(T_*1.1)*.06,0,Math.sin(T_*.9)*.05);const a=mBa.uniforms.uA.value;luzB.position.set(barco.position.x,y+.5,barco.position.z+.2);luzB.intensity=a*(2.4+.5*Math.sin(T_*3));U.uBar.value.set(barco.position.x,barco.position.z,a*.55)}else{luzB.intensity=0;U.uBar.value.z=0}
  for(const g of haces)if(g.visible)g.rotation.y=-T_*.42+g.fa;
  for(const g of gav){const[a,r,y,s]=g.u,k=a+T_*.16*s;g.position.set(Math.cos(k)*r+1,y+Math.sin(k*2)*.2,Math.sin(k)*r*.8);g.rotation.y=-k+(s>0?-Math.PI/2:Math.PI/2);const f=Math.sin(T_*6+a)*.4*(Math.sin(T_*.6+a)>-.2?1:.12);g.children[0].rotation.x=-f;g.children[1].rotation.x=f}
  if(num!=null){const A=gFi.attributes.aE;mapa.H.forEach((h,i)=>{const a=num.n===h.n&&!num.off?1:0;A.setX(i,A.getX(i)+(a-A.getX(i))*Math.min(1,dt*7));A.setY(i,num.ap?.(i)?1:0);A.setZ(i,Math.max(altura(h.x,h.z),U.uNiv.value,.1)+.33)});A.needsUpdate=true}
  if(tiro){tiro.t+=dt*(op.rapido?1.7:1);const u=Math.min(1,tiro.t/1.05),k=1-(1-u)**3,hb=2*Math.tan(cam.fov*Math.PI/360)*7,an=hb*cam.aspect,s=Math.min(hb*.12,an*.17),of=((marg[1]-marg[0])/2/H)*hb;dad.forEach((d,i)=>{const x=(i?1:-1)*s*.78,b=Math.abs(Math.sin(u*Math.PI*2.5))*(1-u)*hb*.2;d.position.set(x+(1-k)*(i?1:-1)*an*.5+(1-k)*an*.2,of*0-hb*.02+b+(1-k)*-hb*.3,-7);d.scale.setScalar(s*(tiro.t>1.75?Math.max(.001,1-(tiro.t-1.75)*4):1));QU.setFromAxisAngle(tiro.e[i],(1-k)*15);d.quaternion.copy(tiro.f[i]).premultiply(QU)});if(u>=1&&tiro.r){tiro.r();tiro.r=null}if(tiro.t>2){dadG.visible=false;tiro=null}}
  /* Cámara suave */
  if(paseo){O.az=C.az+dt*.05;C.az=O.az}const kk=Math.min(1,dt*7);for(const c of['x','z','az','el','d'])C[c]+=(O[c]-C[c])*kk;const ce=Math.cos(C.el),se=Math.sin(C.el);cam.position.set(C.x+Math.sin(C.az)*ce*C.d,se*C.d,C.z+Math.cos(C.az)*ce*C.d);cam.lookAt(C.x,.1,C.z);cam.updateMatrixWorld();domo.position.copy(cam.position);mSe.uniforms.uG.value=1;sen.v.material.uniforms.uG.value=Math.min(1.7,Math.max(1,C.d/15));
  if(som||cua%3===0){R.shadowMap.needsUpdate=true;som=0}
  const niv=U.uNiv.value;
  if(cal&&uMar.uHayR.value){/* Reflejo: la misma escena vista desde abajo del agua */
   vR.copy(cam.position);vR.y=2*niv-vR.y;camR.position.copy(vR);camR.up.set(0,-1,0);vT.set(C.x,2*niv-.1,C.z);camR.up.set(0,1,0);camR.lookAt(vT);{/* arriba reflejado */const u=V3(0,1,0).applyQuaternion(cam.quaternion);u.y*=-1;camR.up.copy(u);camR.lookAt(vT)}camR.updateMatrixWorld();camR.projectionMatrix.copy(cam.projectionMatrix);camR.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
   matR.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(camR.projectionMatrix).multiply(camR.matrixWorldInverse);R.clippingPlanes=[new T.Plane(V3(0,1,0),-niv+.015)];domo.visible=false;R.setClearColor(0,0);R.setRenderTarget(rtR);R.clear();R.render(E,camR);R.clippingPlanes=[];domo.visible=true}
  R.setRenderTarget(rtM);R.setClearColor(0,1);R.clear();R.render(E,cam);
  VP.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).invert();uP.uIV.value.copy(VP);uP.uCam.value.copy(cam.position);uP.tD.value=rtM.depthTexture;
  if(cal)pasa(mVol,rtV);else{R.setRenderTarget(rtV);R.setClearColor(0,0);R.clear()}
  let f=rtM;rtB.forEach((b,i)=>{mBaja.uniforms.t.value=f.texture;mBaja.uniforms.p.value.set(1/f.width,1/f.height);mBaja.uniforms.um.value=i?0:1.05/(hA?.exp||1);pasa(mBaja,b);f=b});for(let i=rtB.length-1;i>0;i--){mSube.uniforms.t.value=rtB[i].texture;mSube.uniforms.p.value.set(1/rtB[i].width,1/rtB[i].height);pasa(mSube,rtB[i-1])}
  const u=mFin.uniforms;u.tC.value=rtM.texture;u.tB.value=rtB[0].texture;u.tV.value=rtV.texture;u.uPx.value.set(1/rtV.width,1/rtV.height);u.uB.value=.2;pasa(mFin,null)}

 /* ───────── Dedos y ratón ───────── */
 const P=new Map();let mov=0,pin=null,alTocar=null,activo=false;const deHUD=e=>e.target.closest?.('button,input,select,a,dialog,.tapa,#charla,#top,#rx,.note');
 addEventListener('pointerdown',e=>{if(!activo||deHUD(e))return;P.set(e.pointerId,[e.clientX,e.clientY]);mov=P.size>1?99:0;pin=null});
 addEventListener('pointermove',e=>{const a=P.get(e.pointerId);if(!a)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];mov+=Math.abs(dx)+Math.abs(dy);if(mov<9){return}a[0]=e.clientX;a[1]=e.clientY;
  if(P.size===1){if(e.buttons&2||e.shiftKey){O.az-=dx*.006;O.el=Math.min(1.45,Math.max(.32,O.el+dy*.005))}else{const k=C.d*2*Math.tan(cam.fov*Math.PI/360)/H,c=Math.cos(C.az),s=Math.sin(C.az),X=-dx*k,Z=-dy*k/Math.sin(C.el);O.x+=X*c+Z*s;O.z+=-X*s+Z*c;const r=Math.hypot(O.x,O.z),m=(mapa?.W||6);if(r>m){O.x*=m/r;O.z*=m/r}}}
  else{const[p,q]=[...P.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]),g=Math.atan2(q[1]-p[1],q[0]-p[0]),y=(p[1]+q[1])/2;if(pin){O.d=Math.min(C.max,Math.max(C.min,O.d*pin[0]/d));let r=g-pin[1];r=Math.atan2(Math.sin(r),Math.cos(r));O.az+=r;O.el=Math.min(1.45,Math.max(.32,O.el+(y-pin[2])*.004))}pin=[d,g,y]}});
 const suelta=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);pin=null;if(e.type==='pointerup'&&mov<9&&!P.size&&alTocar){let m=46,k=null;for(const c of cand){const[x,y]=pantalla(c[2],c[3],c[4]),d=Math.hypot(x-e.clientX,y-e.clientY)*(c[0]==='h'?.6:1);if(d<m){m=d;k=c}}k?alTocar(k[0],k[1]):alTocar(null,null,hexEn(e.clientX,e.clientY))}};
 addEventListener('pointerup',suelta);addEventListener('pointercancel',suelta);addEventListener('contextmenu',e=>{if(activo&&!deHUD(e))e.preventDefault()});
 addEventListener('wheel',e=>{if(!activo||deHUD(e))return;O.d=Math.min(C.max,Math.max(C.min,O.d*(1+Math.sign(e.deltaY)*.09)))},{passive:true});
 const hexEn=(x,y)=>{if(!mapa)return null;let m=1e9,o=null;for(let i=0;i<mapa.H.length;i++){const h=mapa.H[i],[a,b]=pantalla(h.x,.3,h.z),[c,d]=pantalla(h.x+.8,.3,h.z),r=Math.hypot(c-a,d-b),q=Math.hypot(a-x,b-y);if(q<r&&q<m){m=q;o=i}}return o};
 const pantalla=(x,y,z)=>{vT.set(x,y,z).project(cam);return[(vT.x+1)/2*W,(1-vT.y)/2*H]};
 let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{ajusta();encuadra()},120)});cv.addEventListener('webglcontextlost',e=>{e.preventDefault();vivo=false;op.falla?.()});
 hora(op.hora??2,1);ajusta();if(!op.manual)requestAnimationFrame(cuadroN);
 return{cv,sinc,marca,dados,mueveBarco,hora,encuadra,pantalla,cam:C,meta:O,dibuja,U,R,get cal(){return cal},get mapa(){return mapa},horas:HORAS,
  refresca:S=>{if(mapa)haceFichas(S)},terreno:h=>{const q=mapa.H[h];return pantalla(q.x,.5,q.z)},resalta(n,ap){num={n,ap};},relampago(){if(!quieto)rayo=1},margen(a,b,r=0){if(a===marg[0]&&b===marg[1]&&r===marg[2])return;marg=[a,b,r];cam.setViewOffset(W,H,r/2,(b-a)/2,W,H);cam.updateProjectionMatrix();encuadra()},
  juega(v,f){activo=v;alTocar=f||null;if(!v)P.clear()},paseo(v){paseo=v&&!quieto;if(!v&&paseo!==undefined){O.az=C.az=Math.round(C.az/(2*Math.PI))*2*Math.PI}},calidad(c){cal=c;esc_=1;op.fijo=1;ajusta()},olvida(){vis={};barEn=-2;barco.visible=false;viaje=null},enfoca(x,z,d){O.x=x;O.z=z;O.d=d??O.d}}}
