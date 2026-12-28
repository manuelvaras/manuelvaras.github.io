/* Acabado visual de Ludo Loco: materiales PBR hechos en el momento, mar con olas procedurales,
   reflejos, brillo, rayos de luz y corrección de color. Lo usa escena.js. */
'use strict';
const PBR=(()=>{const C={};
 const malla=(p,s)=>{const a=new Float32Array(p*p);let x=s*9301+49297;for(let i=0;i<a.length;i++){x=(x*1103515245+12345)&0x7fffffff;a[i]=x/0x7fffffff}return(u,v)=>{const X=u*p,Y=v*p,i=Math.floor(X),j=Math.floor(Y),f=X-i,g=Y-j,s_=f*f*(3-2*f),t=g*g*(3-2*g),q=(a_,b)=>a[((b%p+p)%p)*p+(a_%p+p)%p];return(q(i,j)*(1-s_)+q(i+1,j)*s_)*(1-t)+(q(i,j+1)*(1-s_)+q(i+1,j+1)*s_)*t}};
 const nubes=(p,o,s)=>{const L=Array.from({length:o},(_,i)=>malla(p<<i,s+i*7));return(u,v)=>{let r=0,a=.5,z=0;for(const f of L){r+=f(u,v)*a;z+=a;a*=.5}return r/z}};
 /* color(u,v)→[r,g,b] 0..255, alto(u,v) y rugosidad(u,v) 0..1 → tres lienzos que se repiten sin costura */
 function hoja(n,color,alto,rug,fuerza){const mk=()=>{const c=document.createElement('canvas');c.width=c.height=n;return c},cs=[mk(),mk(),mk()],D=cs.map(c=>c.getContext('2d').createImageData(n,n)),H=new Float32Array(n*n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)H[y*n+x]=alto(x/n,y/n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4,u=x/n,v=y/n,c=color(u,v),dx=(H[y*n+(x+1)%n]-H[y*n+(x-1+n)%n])*fuerza,dy=(H[(y+1)%n*n+x]-H[(y-1+n)%n*n+x])*fuerza,l=Math.hypot(dx,dy,1),r=rug(u,v)*255;
   D[0].data.set([c[0],c[1],c[2],255],i);D[1].data.set([(-dx/l*.5+.5)*255,(dy/l*.5+.5)*255,(1/l*.5+.5)*255,255],i);D[2].data.set([0,r,0,255],i)}
  cs.forEach((c,i)=>c.getContext('2d').putImageData(D[i],0,0));return cs}
 const mez=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k),H={
  madera(){const a=nubes(3,4,5),b=nubes(40,2,11),v=(u,w)=>{const k=a(u,w)*7+w*5;return Math.abs((k-Math.floor(k))*2-1)};return hoja(384,(u,w)=>mez([74,34,18],[126,66,34],v(u,w)*.75+b(u*.25,w)*.3),(u,w)=>v(u,w)*.5+b(u*.25,w)*.5,(u,w)=>.3+b(u,w)*.25,1.4)},
  marmol(){const a=nubes(3,5,21),b=nubes(24,3,31);return hoja(384,(u,w)=>{const k=Math.abs(a(u,w)-.5)*2,x=Math.pow(1-Math.min(1,k*5),3);const c=250-b(u,w)*9-x*34;return[c,c-1-x*3,c-3-x*8]},(u,w)=>b(u,w),(u,w)=>.16+b(u,w)*.22,.5)},
  oro(){const a=nubes(4,3,41),b=nubes(90,2,43);return hoja(256,()=>[255,255,255],(u,w)=>b(u*.1,w)*.7+a(u,w)*.6,(u,w)=>.16+b(u*.1,w)*.3,1.1)},
  pano(){const b=nubes(64,2,51),a=nubes(6,3,53);return hoja(256,(u,w)=>{const c=205+a(u,w)*50;return[c,c,c]},(u,w)=>b(u,w)+.3*Math.sin((u+w)*200)*Math.sin((u-w)*200),(u,w)=>.85+b(u,w)*.15,1.8)}};
 return(T,nom,rep)=>{const cs=C[nom]??=H[nom](),t=cs.map((c,i)=>{const x=new T.CanvasTexture(c);x.wrapS=x.wrapT=T.RepeatWrapping;x.repeat.set(rep,rep);x.anisotropy=4;x.colorSpace=i?T.NoColorSpace:T.SRGBColorSpace;return x});return{map:t[0],normalMap:t[1],roughnessMap:t[2]}}})();

/* ───────── Mar ───────── */
const GLSL_RUIDO='float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}';
function creaMar(T,E,G,uG,sol){
 const br=Array.from({length:8},(_,a)=>{const p=a<G.N?G.R(a,0,-1):[0,1];return new T.Vector2(p[0],p[1])}),cs=Array.from({length:8},(_,a)=>{const p=a<G.N?G.casa(a):[99,99];return new T.Vector2(p[0],p[1])});
 const U={uT:{value:0},uG,uR:{value:null},uK:{value:0},uM:{value:new T.Matrix4()},br:{value:br},cs:{value:cs},uN:{value:G.N},uL:{value:G.ap+G.L+.14},uRa:{value:G.r+.16},uS:{value:sol.clone().normalize()},uO:{value:0}};
 const OLAS='const vec4 O1=vec4(.8,.6,.62,1.1),O2=vec4(-.5,.86,1.05,1.5),O3=vec4(.95,-.3,1.7,1.9),O4=vec4(.2,-.98,2.9,2.4);float ola(vec2 p,float t,inout vec2 g){float h=0.;vec4 O[4];O[0]=O1;O[1]=O2;O[2]=O3;O[3]=O4;float a=.05;for(int i=0;i<4;i++){float f=dot(p,O[i].xy)*O[i].z+t*O[i].w;h+=sin(f)*a;g+=O[i].xy*O[i].z*cos(f)*a;a*=.62;}return h;}';
 const m=new T.ShaderMaterial({uniforms:U,vertexShader:OLAS+'uniform float uT;uniform mat4 uM;varying vec3 w;varying vec4 q;void main(){vec4 p=modelMatrix*vec4(position,1.);vec2 g=vec2(0.);p.y+=ola(p.xz,uT,g);w=p.xyz;q=uM*vec4(p.x,modelMatrix[3].y,p.z,1.);gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:GLSL_RUIDO+OLAS+`uniform float uT,uG,uK,uL,uRa,uO;uniform int uN;uniform vec2 br[8];uniform vec2 cs[8];uniform vec3 uS;uniform sampler2D uR;varying vec3 w;varying vec4 q;
 float sd(vec2 p){float d=99.;for(int i=0;i<8;i++){if(i>=uN)break;vec2 b=br[i];float v=dot(p,b),u=abs(p.x*b.y-p.y*b.x);vec2 k=vec2(u-1.62,abs(v-uL*.5)-uL*.5);d=min(d,length(max(k,0.))+min(max(k.x,k.y),0.));d=min(d,length(p-cs[i])-uRa);}return d;}
 void main(){vec2 p=w.xz,g=vec2(0.);ola(p,uT,g);float e=.09;vec2 a=p*2.1+vec2(uT*.35,uT*.22),b=p*4.7-vec2(uT*.4,-uT*.3);
  g+=.055*vec2(vn(a+vec2(e,0))-vn(a-vec2(e,0)),vn(a+vec2(0,e))-vn(a-vec2(0,e)))/e*.6+.03*vec2(vn(b+vec2(e,0))-vn(b-vec2(e,0)),vn(b+vec2(0,e))-vn(b-vec2(0,e)))/e*.6;
  vec3 N=normalize(vec3(-g.x,1.,-g.y)),V=normalize(cameraPosition-w),R=reflect(-V,N);float d=sd(p),lej=length(p);
  float cer=exp(-max(d,0.)*.5);vec3 c=mix(vec3(.004,.075,.19),vec3(.012,.36,.46),cer);c=mix(c,vec3(.10,.62,.62),exp(-max(d,0.)*1.7)*.75);
  /* Redes de luz en el agua baja */
  float k1=vn(p*1.5+vec2(uT*.25,-uT*.18)+g*2.),k2=vn(p*1.9-vec2(uT*.2,uT*.24));float cau=pow(1.-abs(k1-k2),14.);c+=vec3(.25,.55,.5)*cau*cer*.55;
  c+=vec3(.0,.10,.12)*(dot(N.xz,uS.xz)*2.5);
  float F=.025+.8*pow(1.-max(dot(N,V),0.),4.);vec3 cie=mix(vec3(.55,.75,.95),vec3(.10,.32,.62),clamp(R.y,0.,1.));
  if(uK>.5){vec2 s=q.xy/q.w+N.xz*vec2(.055,.05);vec4 r=texture2D(uR,s);float den=step(.0,s.x)*step(s.x,1.)*step(.0,s.y)*step(s.y,1.);cie=mix(cie,r.rgb,r.a*den);F=mix(F,F+.26*r.a*den,1.);}
  c=mix(c,cie,min(F,.75));
  /* Sombra del tablero sobre el agua */
  c*=mix(.42,1.,smoothstep(-.1,.75,sd(p-vec2(.42,-.42))));
  float esp=pow(max(dot(R,uS),0.),260.)*7.+pow(max(dot(normalize(N+vec3(hs(floor(p*9.))-.5,0.,hs(floor(p*9.)+7.)-.5)*.28),normalize(uS+V)),0.),420.)*4.*step(.9,hs(floor(p*9.)+floor(uT*3.)))*smoothstep(.32,.05,length(fract(p*9.)-.5));c+=vec3(1.,.93,.78)*esp*(1.-uO);
  /* Espuma que rompe contra el borde */
  float n1=vn(p*3.2+vec2(uT*.3,0.)),n2=vn(p*8.-vec2(0.,uT*.4)),bor=d+.16*sin(uT*1.1+n1*5.)*.6-.1;float es=smoothstep(.34,.0,bor+n2*.28)*.95;float on=smoothstep(.93,1.,sin(d*5.2-uT*1.25+n1*3.))*exp(-max(d,0.)*1.1)*smoothstep(.35,.7,n2);c=mix(c,vec3(.93,.98,1.),clamp(es+on*.7,0.,1.));
  c=mix(c,vec3(.0015,.022,.05),smoothstep(9.,24.,lej));c*=1.-uO*.8;
  gl_FragColor=vec4(uG>.5?pow(c,vec3(.4545)):c,1.);}`});
 const o=new T.Mesh(new T.PlaneGeometry(76,76,110,110),m);o.rotation.x=-Math.PI/2;o.position.y=-.5;E.add(o);
 /* Reflejo real: la escena vista desde abajo del agua */
 const rt=new T.WebGLRenderTarget(640,640,{type:T.HalfFloatType}),vc=new T.PerspectiveCamera(40,1,1,140),pj=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);U.uR.value=rt.texture;
 return{U,o,refleja(R,cam,mira,oculta){const y=o.position.y;vc.position.set(cam.position.x,2*y-cam.position.y,cam.position.z);vc.up.set(0,-1,0);vc.fov=cam.fov*1.32/cam.zoom*Math.max(1,cam.aspect);vc.lookAt(mira.x,2*y-mira.y,mira.z);vc.updateMatrixWorld();vc.updateProjectionMatrix();U.uM.value.copy(pj).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
   const f=E.background,s=R.shadowMap.autoUpdate;E.background=null;R.shadowMap.autoUpdate=false;for(const x of oculta)x.visible=false;o.visible=false;R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(E,vc);R.setRenderTarget(null);for(const x of oculta)x.visible=true;o.visible=true;E.background=f;R.shadowMap.autoUpdate=s;U.uK.value=1},
  sinReflejo(){U.uK.value=0},fuera(){rt.dispose()}}}

/* ───────── Brillo, rayos de luz y corrección de color ───────── */
function creaPost(T,R){const gl=R.getContext();if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))return null;
 const S=new T.Scene(),K=new T.Camera(),M=new T.Mesh(new T.PlaneGeometry(2,2),null);M.frustumCulled=false;S.add(M);const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',mat=(u,f)=>new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false,toneMapped:false}),
  op={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false},rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4}),b=[0,1,2,3,4].map(()=>new T.WebGLRenderTarget(4,4,op));
 const claro=mat({t:{value:null},p:{value:new T.Vector2()}},'uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i%2)-.5,float(i/2)-.5)*2.;c+=min(texture2D(t,v+o*p).rgb,vec3(9.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.02,1.7,l),1.);}'),
  borra=mat({t:{value:null},d:{value:new T.Vector2()}},'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}'),
  /* Los puntos brillantes se estiran alejándose del sol, como luz en la bruma */
  rayos=mat({t:{value:null},s:{value:new T.Vector2(.1,1.25)}},'uniform sampler2D t;uniform vec2 s;void main(){vec2 d=(s-v)*.045;vec2 u=v;vec3 c=vec3(0.);float a=1.;for(int i=0;i<14;i++){c+=texture2D(t,u).rgb*a;u+=d;a*=.88;}gl_FragColor=vec4(c*.12,1.);}'),
  fin=mat({t:{value:null},a:{value:null},b:{value:null},r:{value:null},x:{value:0},as:{value:1},o:{value:0},vr:{value:1}},GLSL_RUIDO+`uniform sampler2D t,a,b,r;uniform float x,as,o,vr;
  vec3 neu(vec3 c){float S=.76,D=.15,m=min(c.r,min(c.g,c.b)),f=m<.08?m-6.25*m*m:.04;c-=f;float p=max(c.r,max(c.g,c.b));if(p<S)return c;float d=1.-S,n=1.-d*d/(p+d-S);c*=n/p;float g=1.-1./(D*(p-n)+1.);return mix(c,vec3(n),g);}
  void main(){vec3 c=texture2D(t,v).rgb;c+=texture2D(a,v).rgb*.75+texture2D(b,v).rgb*.95+texture2D(r,v).rgb*(.12+.75*o);
  /* Haces de luz desde arriba a la izquierda, con polvo que los hace respirar */
  vec2 q=(v-vec2(.02,1.22))*vec2(as,1.);float an=atan(q.x,-q.y),le=length(q);float h=vn(vec2(an*7.+x*.05,x*.07))*.6+vn(vec2(an*17.-x*.08,3.))*.4;h=pow(smoothstep(.42,.95,h),1.4)*smoothstep(1.55,.25,le)*smoothstep(.0,.25,an+.12)*(.8+.4*vn(v*vec2(as,1.)*3.+vec2(x*.12,-x*.05)));c+=vec3(1.,.8,.48)*h*.17*vr*(1.-o*.8);
  c=neu(c*1.03);
  /* Corrección de color: sombras frías, luces cálidas, contraste suave y viñeta */
  float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.13);c+=mix(vec3(-.006,.004,.016),vec3(.018,.007,-.014),smoothstep(.1,.75,l))*.9;c=pow(max(c,0.),vec3(.4545));c=mix(c,c*c*(3.-2.*c),.22);
  vec2 w=(v-.5)*vec2(min(as,1.),1.);c*=1.-dot(w,w)*.55;c+=(hs(v*917.+fract(x))-.5)/200.;gl_FragColor=vec4(c,1.);}`);
 const pasa=(m,d)=>{M.material=m;R.setRenderTarget(d);R.render(S,K)};let W=0,H=0;
 return{rt,mide(w,h){w=Math.max(4,w|0);h=Math.max(4,h|0);if(w===W&&h===H)return;W=w;H=h;rt.setSize(w,h);b.forEach((r,i)=>{const k=i<2||i===4?4:12;r.setSize(Math.max(2,w/k|0),Math.max(2,h/k|0))})},
  dibuja(t,osc,vr){const A=W/4,B_=H/4;claro.uniforms.t.value=rt.texture;claro.uniforms.p.value.set(1/W,1/H);pasa(claro,b[0]);const bl=(de,a,x,y)=>{borra.uniforms.t.value=de.texture;borra.uniforms.d.value.set(x,y);pasa(borra,a)};bl(b[0],b[1],1/A,0);bl(b[1],b[0],0,1/B_);bl(b[0],b[2],3/A,0);bl(b[2],b[3],0,3/B_);bl(b[3],b[2],6/A,0);bl(b[2],b[3],0,6/B_);
   rayos.uniforms.t.value=b[0].texture;pasa(rayos,b[4]);const u=fin.uniforms;u.t.value=rt.texture;u.a.value=b[0].texture;u.b.value=b[3].texture;u.r.value=b[4].texture;u.x.value=t%600;u.as.value=W/H;u.o.value=osc;u.vr.value=vr;pasa(fin,null)},
  fuera(){rt.dispose();b.forEach(x=>x.dispose())}}}
