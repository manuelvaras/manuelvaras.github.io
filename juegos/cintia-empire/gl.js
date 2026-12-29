// ===== Gráfica avanzada: terreno PBR, olas, reflejos, luz volumétrica y brillos (WebGL2) =====
// #g (abajo) dibuja suelo y agua; #c dibuja sprites; #p (arriba) suma rayos, neblina y brillos.
const GX={on:false,ok:false,q:1,top:1,wet:0,ph:0,lock:0};
const gC=$('#g'),pC=$('#p');let g1=null,g2=null,P1,P2,P3,VT,VD,nD=0,TXG={},rC=null,rX=null;
const HEAD=`#version 300 es
precision highp float;precision highp sampler2D;
uniform float t,night,gold,rainy;uniform sampler2D tN;
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture(tN,(i+f+.5)/256.).r;}
float fb(vec2 p){return n2(p)*.5+n2(p*2.03+17.3)*.3+n2(p*4.1+5.1)*.2;}
`;
const VS1=`#version 300 es
layout(location=0)in vec3 a;layout(location=1)in vec2 b;uniform vec4 cam;uniform vec2 res;out vec2 T;out vec2 S;out vec2 Wp;out float Hh;
void main(){T=a.xy;S=b;Hh=a.z;Wp=vec2((a.x-a.y)*32.,(a.x+a.y)*16.-a.z*39.);vec2 s=(Wp-cam.xy)*cam.z/res*2.;gl_Position=vec4(s.x,-s.y,1.-(a.x+a.y)/80.*.98-.01,1.);}`;
const FS1=HEAD+`in vec2 T,S,Wp;in float Hh;out vec4 o;
uniform vec4 cam;uniform vec2 res;uniform float wet;uniform sampler2D m1,m2,tR,aG,aD,aF,aS,aW,aO,nG,nD,nF,nS;uniform vec4 L[16];uniform int nL;
const vec3 SUN=vec3(-.60,.235,.765),V=vec3(.612,.612,.5);
vec2 gx,gy;vec3 al;vec3 nm;float hg;
void mat(sampler2D a,sampler2D b,float w,float k){if(w<.004)return;vec2 u=T*k;vec3 c=textureGrad(a,u,gx*k,gy*k).rgb,q=textureGrad(b,u,gx*k,gy*k).rgb;
 float e=clamp((w-.5)*1.5+.5+(q.z-hg)*2.2*4.*w*(1.-w),0.,1.);al=mix(al,c,e);nm=mix(nm,vec3(q.xy*2.-1.,1.),e);hg=mix(hg,q.z,e);}
float wh(vec2 p){float k=t;vec2 w=p+.55*vec2(n2(p*.7+k*.13),n2(p*.7+9.-k*.11));
 float a=sin(dot(w,vec2(2.6,4.1))-k*1.5)*.30+sin(dot(w,vec2(5.9,2.3))-k*2.1+1.)*.17+sin(dot(w,vec2(-3.7,7.7))-k*2.6)*.10;
 a+=(1.-abs(2.*n2(p*2.7+vec2(k*.5,k*.32))-1.))*.34+(1.-abs(2.*n2(p*6.1-vec2(k*.62,-k*.4))-1.))*.17;
 return a+rainy*.22*n2(p*17.+vec2(k*7.,-k*5.));}
vec3 sky(vec3 n){float c=smoothstep(.42,.72,fb(T*.22+n.xy*1.1+t*.012));vec3 d=mix(vec3(.20,.42,.66),vec3(.62,.72,.80),clamp(.35+n.y*.8,0.,1.));
 d=mix(d,vec3(.90,.52,.28),gold*.6);d=mix(d,vec3(.86,.88,.9)*(1.-gold*.15),c*.65);d=mix(d,vec3(.40,.46,.52),rainy*.75);return mix(d,vec3(.07,.11,.22)+c*.04,night*.85);}
void main(){gx=dFdx(T);gy=dFdy(T);vec4 A=texture(m1,T/80.),B=texture(m2,T/80.);
 hg=.5;al=textureGrad(aG,T*.125,gx*.125,gy*.125).rgb;vec3 al2=textureGrad(aG,(T.yx+3.7)*.071,gx.yx*.071,gy.yx*.071).rgb;vec3 q0=textureGrad(nG,T*.125,gx*.125,gy*.125).rgb;nm=vec3(q0.xy*2.-1.,1.);hg=q0.z;
 al=mix(al,al2,.55*smoothstep(.35,.65,n2(T*.45)));
 mat(aD,nD,A.r,.125);mat(aF,nF,A.g,.125);mat(aS,nS,A.b,.1667);
 // cerros: tierra a la vista en lo empinado
 float st=length(S);if(st>.2){float k=smoothstep(.42,.85,st+(hg-.5)*.5)*.75;vec3 r=textureGrad(aD,T*.125,gx*.125,gy*.125).rgb;al=mix(al,r,k);nm.xy*=1.+k;}
 float sh=B.b*2.-1.;al*=1.+sh*(sh>0.?.34:.42);
 float w=A.a,dW=B.g*4.,dL=B.a*4.;
 float moist=clamp(max(wet*.8,(1.-smoothstep(.0,.55,dL))*step(.02,A.b)),0.,1.);
 float ro=clamp(.92-(hg-.5)*.5,.45,1.);ro=mix(ro,.32,moist*.8);al*=1.-moist*.36;
 vec3 N=normalize(vec3(nm.xy*1.15-S,1.));
 float ndl=max(dot(N,SUN),0.),cav=clamp(.62+hg*.76,.5,1.15);
 vec3 sc=mix(vec3(1.03,.985,.93),vec3(1.24,.92,.66),gold*.75);sc=mix(sc,vec3(.86,.93,1.04),max(rainy,night));
 vec3 am=mix(vec3(.30,.33,.37),vec3(.36,.31,.35),gold);
 vec3 H=normalize(SUN+V);float nh=max(dot(N,H),0.),a2=ro*ro*ro*ro,dn=nh*nh*(a2-1.)+1.,sp=a2/(3.14159*dn*dn)*.045*ndl;
 vec3 c=al*cav*(am+sc*ndl*.93)+sc*min(sp,1.4)*(.25+moist);c*=1.+Hh*.03;
 // charcos con lluvia
 float pu=smoothstep(.60,.70,n2(T*1.15)*.75+n2(T*3.3)*.25)*wet*(1.-smoothstep(.05,.25,st))*(1.-w)*mix(.45,1.,A.r)*(1.-A.g*.6);
 vec2 suv=vec2(gl_FragCoord.x,gl_FragCoord.y);
 if(pu>.01){vec3 n=normalize(vec3((n2(T*9.+t*2.5)-.5)*.35*rainy,(n2(T*9.-t*2.1+4.)-.5)*.35*rainy,1.));c=mix(c,al*.30+sky(n)*.42,pu*.85);}
 if(w>.003){float e=.045;vec2 p=T*1.15;float h0=wh(p),hx=wh(p+vec2(e,0.)),hy=wh(p+vec2(0.,e));float calm=mix(.35,1.,smoothstep(0.,1.6,dW));vec3 n=normalize(vec3((h0-hx)/e*.075*calm,(h0-hy)/e*.075*calm,1.));
  float deep=B.r;vec2 u=T*.1667+n.xy*.05;vec3 bed=texture(aO,u).rgb,dp=texture(aW,u*.8).rgb*vec3(.50,.80,.92);
  float dd=clamp(deep*.8+smoothstep(.4,2.6,dW)*.45,0.,1.);
  float ca=pow(1.-abs(2.*n2(p*2.9+n.xy*2.+t*.35)-1.),5.)*pow(1.-abs(2.*n2(p*3.7-t*.28+6.)-1.),2.);
  vec3 b=mix(bed*vec3(.62,.84,.82)+ca*vec3(.75,.9,.7)*(1.-night)*(1.-rainy*.8)*(1.-dd),dp,dd);
  b*=.78+.40*max(dot(n,SUN),0.)/.765+(h0-.35)*.22;
  float F=.07+.46*pow(1.-max(dot(n,V),0.),3.);b=mix(b,sky(n),clamp(F,0.,.8));
  vec2 r=gl_FragCoord.xy/res/cam.w+n.xy*vec2(.016,.03);vec4 R=texture(tR,vec2(r.x,1.-r.y));b=mix(b,pow(R.rgb/max(R.a,.01),vec3(2.2))*vec3(.82,1.,.98)+vec3(.0,.010,.016),R.a*.72*(1.-rainy*.45));
  // destellos del sol o la luna
  vec3 h=normalize(vec3(-.42,-.50,.72)+V);float g=pow(max(dot(n,h),0.),mix(520.,230.,gold));float sk=smoothstep(.45,.8,n2(p*7.+t*1.7));
  b+=mix(vec3(1.,.96,.86),vec3(1.,.70,.38),gold)*g*(.06+.62*sk*sk)*(1.-night*.55)*(1.-rainy*.85);
  // espuma: orilla y olas que llegan
  float nn=n2(p*5.+n.xy*3.),fo=smoothstep(.20,.02,dW+(nn-.5)*.22+sin(t*.8+T.x*.9+T.y*.6)*.045);
  float ph=dW*4.6+t*1.05+n2(p*.9)*4.2,ro2=smoothstep(.80,1.,sin(ph))*exp(-dW*1.25)*smoothstep(.32,.62,nn);
  float cr=smoothstep(.86,1.06,h0)*.22*dd*smoothstep(.4,.75,n2(p*9.+t));
  float f=clamp(fo*.8+ro2*.75+cr,0.,.92);b=mix(b,vec3(.93,.96,.95)*mix(vec3(1.),vec3(1.05,.88,.72),gold*.6),f);
  for(int i=0;i<nL;i++){vec2 d=Wp+n.xy*vec2(26.,40.)-L[i].xy;float k=exp(-d.x*d.x/260.)*smoothstep(-8.,20.,d.y)*exp(-max(d.y,0.)/(L[i].z*.9));b+=vec3(1.,.55,.20)*k*L[i].w*.9;}
  c=mix(c,b,smoothstep(0.,.55,w));N=n;}
 // luz de fogones sobre el relieve del suelo
 for(int i=0;i<nL;i++){vec2 d=L[i].xy-Wp;d.y*=2.;float q=length(d)/L[i].z;if(q>1.)continue;float k=(1.-q)*(1.-q);vec2 dt=normalize(vec2(d.x+d.y,d.y-d.x)+.001);float nl=.45+.75*max(dot(N,normalize(vec3(dt*.8,.55))),0.);c+=(c*1.6+.02)*vec3(1.,.58,.24)*k*nl*L[i].w;}
 c=max(c,0.);c=c/(1.+max(c-.72,0.)*.75);o=vec4(pow(c,vec3(1./2.2)),1.);}`;
const VS2=`#version 300 es
layout(location=0)in vec4 a;layout(location=1)in vec2 b;uniform vec4 cam;uniform vec2 res;uniform float t;out vec2 U;void main(){vec2 w=a.xy+a.zw;w.x+=-a.w*.06*sin(t*1.4+a.x*.02)*step(a.w,0.);vec2 s=(w-cam.xy)*cam.z/res*2.;gl_Position=vec4(s.x,-s.y,0.,1.);U=b;}`;
const FS2=`#version 300 es
precision mediump float;in vec2 U;uniform sampler2D tx;out vec4 o;void main(){o=texture(tx,U);}`;
const VS3=`#version 300 es
void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0.,1.);}`;
// capa de arriba: premultiplicada, el color suma luz y el alfa oscurece o vela
const FS3=HEAD+`out vec4 o;uniform vec4 cam;uniform vec2 res;uniform sampler2D fog,m1;uniform vec4 L[24];uniform vec4 C[24];uniform int nL;uniform float day;
void main(){vec2 s=vec2(gl_FragCoord.x,res.y*cam.w-gl_FragCoord.y)/cam.w;vec2 W=(s-res*.5)/cam.z+cam.xy;vec2 T=vec2(W.y/32.+W.x/64.,W.y/32.-W.x/64.);vec2 u=T/80.;
 float ex=1.-texture(fog,u).a,vis=smoothstep(.0,.75,ex);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)vis=0.;vec4 M=texture(m1,u,3.);
 float cl=smoothstep(.50,.74,fb(W*vec2(.0019,.0034)+t*vec2(.020,.008)));float sh=cl*mix(.24,.10,max(night,rainy));
 // rayos: bandas a lo largo de la dirección del sol, cortadas por las nubes
 vec2 D=normalize(vec2(.80,.60));float q=dot(W,vec2(-D.y,D.x)),a=dot(W,D);
 float r=smoothstep(.46,.86,n2(vec2(q*.0135+t*.018,a*.0011+3.)))*.6+smoothstep(.50,.9,n2(vec2(q*.041-t*.026,a*.0016+t*.02)))*.4;
 r*=(1.-cl*.8)*smoothstep(.25,.65,n2(W*.0032+vec2(t*.03,9.)));
 float k=mix(.34,.60,gold)*(1.-night*.82)*(1.-rainy)*(.55+.75*M.g);
 vec3 sc=mix(mix(vec3(1.,.95,.78),vec3(1.,.70,.38),gold),vec3(.50,.66,1.),night);
 vec3 c=sc*r*k*vis;
 // neblina baja al amanecer, de noche y tras la lluvia
 float mi=smoothstep(.40,.78,fb(W*vec2(.0042,.0085)+vec2(t*.030,t*.006)))*(.35+.65*max(M.a,M.g))*(gold*.11+night*.13+rainy*.13)*vis;
 vec3 mc=mix(mix(vec3(.80,.84,.88),vec3(1.,.80,.62),gold),vec3(.24,.31,.46),night);
 for(int i=0;i<nL;i++){vec2 d=s-L[i].xy;float l=length(d*vec2(1.,1.15)),R=L[i].z;float g=exp(-l*l/(R*R*.018))*.55+exp(-l/(R*.20))*.32+max(0.,1.-l/R)*.13*(.6+.8*n2(W*.03+vec2(t*.3,-t*.7)));c+=C[i].rgb*g*L[i].w;}
 float al=1.-(1.-sh*vis)*(1.-mi);c+=mc*mi;c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/255.;o=vec4(max(c,0.),al);}`;
function prog(g,v,f){const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const q=g.createShader(t);g.shaderSource(q,s);g.compileShader(q);if(!g.getShaderParameter(q,g.COMPILE_STATUS))throw new Error('GLSL '+g.getShaderInfoLog(q));g.attachShader(p,q)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error('link '+g.getProgramInfoLog(p));
 const U={},n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const k=g.getActiveUniform(p,i).name.replace('[0]','');U[k]=g.getUniformLocation(p,k)}return{p,U}}
function texI(g,src,o={}){const x=g.createTexture();g.bindTexture(g.TEXTURE_2D,x);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!o.pm);if(o.d)g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,o.w,o.h,0,g.RGBA,g.UNSIGNED_BYTE,o.d);else g.texImage2D(g.TEXTURE_2D,0,o.srgb?g.SRGB8_ALPHA8:g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,src);
 const w=o.rep?g.REPEAT:g.CLAMP_TO_EDGE;g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,w);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,w);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);if(o.mip!==0){g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);const e=g.getExtension('EXT_texture_filter_anisotropic');if(e&&o.rep)g.texParameterf(g.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4)}else g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);return x}
let NZ=null;function noiseD(){if(NZ)return NZ;const r=rngf(77);NZ=new Uint8Array(65536*4);for(let i=0;i<NZ.length;i++)NZ[i]=r()*256;return NZ}
async function glInit(){try{
  g1=gC.getContext('webgl2',{alpha:false,antialias:false,depth:true,powerPreference:'high-performance'});g2=pC.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false});if(!g1||!g2)throw new Error('sin WebGL2');
  for(const t of['grass_n','dirt_n','forest_n','sand_n'])IMG[t]??=await loadI(`g/${t}.webp`);
  P1=prog(g1,VS1,FS1);P2=prog(g1,VS2,FS2);P3=prog(g2,VS3,FS3);const T=TXG={};for(const[k,n]of[['aG','grass'],['aD','dirt'],['aF','forest'],['aS','sand'],['aW','water'],['aO','shallow']])T[k]=texI(g1,IMG[n],{rep:1,srgb:1});for(const[k,n]of[['nG','grass_n'],['nD','dirt_n'],['nF','forest_n'],['nS','sand_n']])T[k]=texI(g1,IMG[n],{rep:1});
  T.n0=texI(g1,IMG.n0,{pm:1});T.tN=texI(g1,null,{d:noiseD(),w:256,h:256,rep:1,mip:0});T.tN2=texI(g2,null,{d:noiseD(),w:256,h:256,rep:1,mip:0});
  rC??=document.createElement('canvas');rX=rC.getContext('2d');T.tR=g1.createTexture();T.fog=g2.createTexture();
  VT={v:g1.createVertexArray(),b:g1.createBuffer(),i:g1.createBuffer()};VD={v:g1.createVertexArray(),b:g1.createBuffer()};GX.ok=true;GX.map=null;if(masks)glMap()}catch(e){GX.ok=false;console.warn('Gráfica simple:',e.message)}glSet()}
for(const c of[gC,pC]){c.addEventListener('webglcontextlost',e=>{e.preventDefault();GX.ok=false;glSet()});c.addEventListener('webglcontextrestored',()=>glInit())}
function glSet(){const on=GX.ok&&cfg.gfx!==0;if(on!==GX.on){GX.on=on;chunks.clear()}gC.style.display=on?'block':'none';pC.style.display=on&&GX.top?'block':'none';if(!on)$('#v').style.filter=''}
// datos del mapa: capas, distancia a la orilla, malla con relieve y detalles del suelo
function glMap(){if(!GX.ok||!masks||!masks.raw)return;const S=N*8,R=masks.raw,n=S*S,a=new Uint8Array(n*4),b=new Uint8Array(n*4);
 const dist=f=>{const d=new Float32Array(n);for(let i=0;i<n;i++)d[i]=f(i)?1e3:0;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x;let v=d[i];if(!v)continue;if(x)v=Math.min(v,d[i-1]+1);if(y){v=Math.min(v,d[i-S]+1);if(x)v=Math.min(v,d[i-S-1]+1.41);if(x<S-1)v=Math.min(v,d[i-S+1]+1.41)}d[i]=v}
  for(let y=S-1;y>=0;y--)for(let x=S-1;x>=0;x--){const i=y*S+x;let v=d[i];if(!v)continue;if(x<S-1)v=Math.min(v,d[i+1]+1);if(y<S-1){v=Math.min(v,d[i+S]+1);if(x)v=Math.min(v,d[i+S-1]+1.41);if(x<S-1)v=Math.min(v,d[i+S+1]+1.41)}d[i]=v}return d};
 const dw=dist(i=>R.shallow[i]>127),dl=dist(i=>R.shallow[i]<=127),sn=vnoise(G.o.seed+9);
 for(let i=0;i<n;i++){const q=i*4,x=i%S/4,y=(i/S|0)/4;a[q]=R.dirt[i];a[q+1]=R.forest[i];a[q+2]=R.sand[i];a[q+3]=R.shallow[i];b[q]=R.water[i];b[q+1]=Math.min(255,dw[i]*8);const v=sn(x*.06+50,y*.06)*.65+sn(x*.17,y*.17+9)*.35-.5;b[q+2]=Math.max(0,Math.min(255,127+v*255));b[q+3]=Math.min(255,dl[i]*8)}
 for(const k of['m1','m2'])if(TXG[k])g1.deleteTexture(TXG[k]);TXG.m1=texI(g1,null,{d:a,w:S,h:S});TXG.m2=texI(g1,null,{d:b,w:S,h:S,mip:0});if(TXG.m12)g2.deleteTexture(TXG.m12);TXG.m12=texI(g2,null,{d:a,w:S,h:S});
 const M=160,V=new Float32Array((M+1)*(M+1)*5),I=new Uint16Array(M*M*6);let p=0;for(let y=0;y<=M;y++)for(let x=0;x<=M;x++){const u=x/2,v=y/2;V[p++]=u;V[p++]=v;V[p++]=Hg(u,v);V[p++]=HMAX?Hg(u+.5,v)-Hg(u-.5,v):0;V[p++]=HMAX?Hg(u,v+.5)-Hg(u,v-.5):0}p=0;for(let y=0;y<M;y++)for(let x=0;x<M;x++){const i=y*(M+1)+x;I[p++]=i;I[p++]=i+1;I[p++]=i+M+1;I[p++]=i+1;I[p++]=i+M+2;I[p++]=i+M+1}
 g1.bindVertexArray(VT.v);g1.bindBuffer(g1.ARRAY_BUFFER,VT.b);g1.bufferData(g1.ARRAY_BUFFER,V,g1.STATIC_DRAW);g1.enableVertexAttribArray(0);g1.vertexAttribPointer(0,3,g1.FLOAT,false,20,0);g1.enableVertexAttribArray(1);g1.vertexAttribPointer(1,2,g1.FLOAT,false,20,12);g1.bindBuffer(g1.ELEMENT_ARRAY_BUFFER,VT.i);g1.bufferData(g1.ELEMENT_ARRAY_BUFFER,I,g1.STATIC_DRAW);
 const D=[],w=IMG.n0.width,h=IMG.n0.height;for(let s=0;s<=2*N-2;s++)for(let x=Math.max(0,s-N+1);x<=Math.min(N-1,s);x++){const y=s-x,q=G.deco[idx(x,y)];if(!q)continue;const f=NSP[DECO[q]],X=PX(x+.5,y+.5)+((x*7+y*13)%17-8),Y=PY(x+.5,y+.5)-Hg(x+.5,y+.5)*HP+((x*5+y*3)%9-4),l=-f[5]*.5,t=-f[6]*.5,r=l+f[3]*.5,e=t+f[4]*.5,u=f[1]/w,v=f[2]/h,u2=(f[1]+f[3])/w,v2=(f[2]+f[4])/h;for(const[c,d,g,k]of[[l,t,u,v],[r,t,u2,v],[l,e,u,v2],[r,t,u2,v],[r,e,u2,v2],[l,e,u,v2]])D.push(X,Y,c,d,g,k)}
 nD=D.length/6;g1.bindVertexArray(VD.v);g1.bindBuffer(g1.ARRAY_BUFFER,VD.b);g1.bufferData(g1.ARRAY_BUFFER,new Float32Array(D),g1.STATIC_DRAW);g1.enableVertexAttribArray(0);g1.vertexAttribPointer(0,4,g1.FLOAT,false,24,0);g1.enableVertexAttribArray(1);g1.vertexAttribPointer(1,2,g1.FLOAT,false,24,16);g1.bindVertexArray(null);
 // casillas cerca del agua: solo esas se reflejan
 GX.near=new Uint8Array(NN);for(let y=0;y<N;y++)for(let x=0;x<N;x++){let c=0;for(let k=0;k<5&&!c;k++)for(const[i,j]of[[k,k],[k+1,k],[k,k+1]])if(inb(x+i,y+j)&&G.ter[idx(x+i,y+j)]>=4)c=1;GX.near[idx(x,y)]=c}}
const DECO=[,'tuf0','tuf1','tuf2','fer0','rok0','rok1'];
function golden(){if(G.o.wx===0)return .22;const p=((G.time+(G.o.t0??50))%DAY)/DAY,B=(a,b,c,d)=>{const S=(x,y,v)=>{const q=Math.max(0,Math.min(1,(v-x)/(y-x)));return q*q*(3-2*q)};return S(a,b,p)*(1-S(c,d,p))};return Math.max(B(.40,.54,.60,.67),B(.90,.95,.99,1.01),p<.09?1-p/.09:0)}
const L1=new Float32Array(64),L2=new Float32Array(96),C2=new Float32Array(96);
function glDraw(dt,now,L,z){{const K=cam.x+'_'+cam.y+'_'+z+'_'+W+'_'+DPR+'_'+GX.q+GX.top;GX.dt=(GX.dt||0)+dt;if(K===GX.K&&!GX.lock&&(GX.sk=!GX.sk))return;GX.K=K;dt=GX.dt;GX.dt=0}const NL=NIV[RT.n].n;let nr=0;const n=night(),r=rain(),go=golden()*(1-r),t=(now*.001)%3600;GX.wet=Math.max(0,Math.min(1,GX.wet+(r>.2?dt/10:-dt/45)));
 // reflejos: sprites cercanos al agua dibujados al revés, a media resolución
 const rw=Math.ceil(W/2),rh=Math.ceil(H/2);if(rC.width!==rw||rC.height!==rh){rC.width=rw;rC.height=rh}rX.setTransform(1,0,0,1,0,0);rX.clearRect(0,0,rw,rh);const k=z/2,fl=(s,X,Y,kk)=>{nr++;rX.setTransform(.5,0,0,-.5,X*.5,Y*.5);spr(rX,s,0,0,kk)};
 for(const q of L){const o=q[2];let x=o.x,y=o.y;const m=q[1];if(m===4)continue;if(m===2){let c=0;for(let i=0;i<o.s&&!c;i++)c=GX.near[idx(x+i,y+o.s-1)]||GX.near[idx(x+o.s-1,y+i)];if(!c||o.k==='farm')continue;const s=BSP[bName(o)];if(s){if(o.fl){rX.save();rX.translate(q[3]*.5,0);rX.scale(-1,1);rX.translate(-q[3]*.5,0);fl(s,q[3],q[4]+o.s*9*z,k);rX.restore()}else fl(s,q[3],q[4]+o.s*9*z,k)}continue}
  if(!GX.near[idx(x|0,y|0)])continue;if(m===1){const[X,Y]=t2s(x+.5,y+.5),v=o.v;if(o.k==='tree')fl(NSP[(G.o.map==='bosque'?v%10<7:v%10<5)?'ara'+v%3:'coi'+v%3],X+(v%9-4)*z,Y+(v%5+2)*z,k*(.74+(v%7)*.025));else if(o.k!=='fish')fl(NSP[{ber:'ber',gold:'gol',stone:'sto'}[o.k]+v%2],X,Y+4*z,k*1.2)}
  else if(m===0)fl(uFrame(o),q[3],q[4],k/A.k)}
 // luces: fogones, ventanas de noche, disparos y reliquias
 let a=0,b=0;const add=(X,Y,R,I,c,gr)=>{if(b<NL*1.5){L2.set([X,Y,R*z,I],b*4);C2.set([...c,0],b*4);b++}if(gr&&a<NL)L1.set([(X-W/2)/z+cam.x,(gr-H/2)/z+cam.y,gr===Y?R*1.3:R*1.6,I],a++*4)},FC=[1,.52,.18];
 for(const f of fx)if(f.k==='flash'&&f.t<f.l){const[X,Y]=t2s(f.x,f.y,f.z),i=1-f.t/f.l;if(vis[idx(Math.max(0,Math.min(N-1,f.x|0)),Math.max(0,Math.min(N-1,f.y|0)))])add(X,Y,120*f.s,i*(.55+n*.6),[1,.72,.36],t2s(f.x,f.y)[1])}
 for(const q of L){const o=q[2];if(q[1]===2&&o.pr>=1&&(o.sd===0||vis[idx(o.x,o.y)])){const F=(A.fl||{})[baseN(o)]||[];for(const p of F)if(p.length>2){const f=1+Math.sin(now*.011+o.id)*.06+Math.sin(now*.027+o.id*3)*.04;add(q[3]+(o.fl?-p[0]:p[0])*z,q[4]-p[1]*z,(95+n*75)*p[2]*f,(.34+n*.62)*f,FC,q[4]-p[1]*z)}
   if(n>.05&&o.k!=='wall'&&!F.some(p=>p.length>2))add(q[3],q[4]-o.s*5*z,60+o.s*24,n*.34,[1,.60,.26],q[4]+o.s*7*z);if(o.hp/o.mhp<.62)add(q[3],q[4]-o.s*8*z,90+o.s*25,.5,FC,q[4]+o.s*6*z)}
  else if(q[1]===4)add(q[3],q[4]-14*z,70,.42,[.42,1,.55],0);else if(q[1]===0&&n>.05&&UN[o.k].hero)add(q[3],q[4]-22*z,85,n*.42,[1,.66,.32],q[4]);else if(q[1]===0&&o.rel)add(q[3],q[4]-52*z,55,.35,[.42,1,.55],0)}
 for(const s of shots)if(s.p==='ball'||s.p==='cannon'){const q=s.t/s.T,[X,Y]=t2s(s.sx+(s.tx-s.sx)*q,s.sy+(s.ty-s.sy)*q,s.sz*(1-q)+.4*q+4*s.h*q*(1-q));add(X,Y,30,.35,[1,.7,.35],0)}
 // suelo y agua
 const D=DPR*GX.q,w=Math.round(W*D),h=Math.round(H*D);if(gC.width!==w||gC.height!==h){gC.width=w;gC.height=h}
 g1.viewport(0,0,w,h);g1.clearColor(.024,.035,.031,1);g1.clear(g1.COLOR_BUFFER_BIT|g1.DEPTH_BUFFER_BIT);g1.enable(g1.DEPTH_TEST);g1.depthFunc(g1.LEQUAL);g1.disable(g1.BLEND);g1.useProgram(P1.p);
 g1.activeTexture(g1.TEXTURE0);g1.bindTexture(g1.TEXTURE_2D,TXG.tR);g1.pixelStorei(g1.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);if(nr||GX.nr!==0)g1.texImage2D(g1.TEXTURE_2D,0,g1.RGBA,g1.RGBA,g1.UNSIGNED_BYTE,rC);GX.nr=nr;for(const[p,v]of[[g1.TEXTURE_MIN_FILTER,g1.LINEAR],[g1.TEXTURE_MAG_FILTER,g1.LINEAR],[g1.TEXTURE_WRAP_S,g1.CLAMP_TO_EDGE],[g1.TEXTURE_WRAP_T,g1.CLAMP_TO_EDGE]])g1.texParameteri(g1.TEXTURE_2D,p,v);
 let i=0;for(const s of['tR','m1','m2','tN','aG','aD','aF','aS','aW','aO','nG','nD','nF','nS']){g1.activeTexture(g1.TEXTURE0+i);g1.bindTexture(g1.TEXTURE_2D,TXG[s]);g1.uniform1i(P1.U[s],i++)}
 const U=P1.U;g1.uniform4f(U.cam,cam.x,cam.y,z,D);g1.uniform2f(U.res,W,H);g1.uniform1f(U.t,t);g1.uniform1f(U.night,n);g1.uniform1f(U.gold,go);g1.uniform1f(U.rainy,r);g1.uniform1f(U.wet,GX.wet);g1.uniform4fv(U.L,L1);g1.uniform1i(U.nL,a);
 g1.bindVertexArray(VT.v);g1.drawElements(g1.TRIANGLES,153600,g1.UNSIGNED_SHORT,0);
 if(nD){g1.useProgram(P2.p);g1.disable(g1.DEPTH_TEST);g1.enable(g1.BLEND);g1.blendFunc(g1.ONE,g1.ONE_MINUS_SRC_ALPHA);g1.activeTexture(g1.TEXTURE0);g1.bindTexture(g1.TEXTURE_2D,TXG.n0);g1.uniform1i(P2.U.tx,0);g1.uniform4f(P2.U.cam,cam.x,cam.y,z,1);g1.uniform2f(P2.U.res,W,H);g1.uniform1f(P2.U.t,t);g1.bindVertexArray(VD.v);g1.drawArrays(g1.TRIANGLES,0,nD)}
 // rayos, neblina y brillos: un tercio de la resolución basta, son suaves
 if(GX.top){const E=.4,w=Math.ceil(W*E),h=Math.ceil(H*E),u=P3.U;if(pC.width!==w||pC.height!==h){pC.width=w;pC.height=h}g2.viewport(0,0,w,h);g2.useProgram(P3.p);g2.activeTexture(g2.TEXTURE0);g2.bindTexture(g2.TEXTURE_2D,TXG.fog);g2.pixelStorei(g2.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g2.texImage2D(g2.TEXTURE_2D,0,g2.RGBA,g2.RGBA,g2.UNSIGNED_BYTE,fogD);for(const[p,v]of[[g2.TEXTURE_MIN_FILTER,g2.LINEAR],[g2.TEXTURE_MAG_FILTER,g2.LINEAR],[g2.TEXTURE_WRAP_S,g2.CLAMP_TO_EDGE],[g2.TEXTURE_WRAP_T,g2.CLAMP_TO_EDGE]])g2.texParameteri(g2.TEXTURE_2D,p,v);
  g2.uniform1i(u.fog,0);g2.activeTexture(g2.TEXTURE1);g2.bindTexture(g2.TEXTURE_2D,TXG.m12);g2.uniform1i(u.m1,1);g2.activeTexture(g2.TEXTURE2);g2.bindTexture(g2.TEXTURE_2D,TXG.tN2);g2.uniform1i(u.tN,2);g2.uniform4f(u.cam,cam.x,cam.y,z,E);g2.uniform2f(u.res,W,H);g2.uniform1f(u.t,t);g2.uniform1f(u.night,n);g2.uniform1f(u.gold,go);g2.uniform1f(u.rainy,r);g2.uniform4fv(u.L,L2);g2.uniform4fv(u.C,C2);g2.uniform1i(u.nL,b);g2.drawArrays(g2.TRIANGLES,0,3)}
 // corrección de color según la hora y el clima
 const q=v=>Math.round(v*50)/50,f=NIV[RT.n].nf?'none':`contrast(${q(1.07+n*.05-r*.02)}) saturate(${q(1.13+go*.08-n*.14-r*.24)}) sepia(${q(go*.09)}) brightness(${q(1.05+n*.08)})`;if(GX.f!==f||!$('#v').style.filter){GX.f=f;$('#v').style.filter=f}}
// ---- ritmo: mide los cuadros y ajusta la calidad sola, y la devuelve cuando hay holgura
// d nitidez, q resolución del suelo, top rayos y brillos, n luces, e efectos épicos, st árboles quietos, nf sin corrección de color
const NIV=[{d:2,q:1,top:1,n:16,e:1},{d:1.5,q:1,top:1,n:8,e:1,st:1},{d:1.35,q:.8,top:1,n:6,e:1,st:1},{d:1.2,q:.7,top:0,n:4,e:0,st:1,nf:1},{d:1,q:.6,top:0,n:3,e:0,st:1,nf:1}];
const RT={n:0,a:0,s:0,k:0,bad:0,good:0,esp:8000,up:-1e9,cap:16.7,us:0,fr:0,peor:0};
function setNiv(i){i=Math.max(0,Math.min(NIV.length-1,i));const q=NIV[i];RT.n=i;RT.a=RT.s=RT.k=RT.bad=RT.good=0;GX.q=q.q;GX.top=q.top;EPI=cfg.epi===0||!q.e?0:1;const d=Math.min(2,devicePixelRatio||1,q.d);if(d!==DPR)resize();glSet()}
function ritmo(ms,now){if(GX.lock||!run||paused||ms>300||document.hidden){RT.a=RT.s=RT.k=0;return}RT.a+=ms;RT.s+=ms*ms;if(++RT.k<20)return;const m=RT.a/RT.k,sd=Math.sqrt(Math.max(0,RT.s/RT.k-m*m)),B=cfg.eco?33.4:RT.cap;RT.a=RT.s=RT.k=0;if(m<24)RT.cap=16.7;
 if(touch&&!RT.n&&RT.us>90)return setNiv(1); // batalla grande en el teléfono: se adelanta
 if(m>B*1.32){RT.good=0;if(m<B*2&&++RT.bad<2)return;
  if(now-RT.up<12000)RT.esp=Math.min(120000,RT.esp*2);
  if(RT.n<NIV.length-1)return setNiv(RT.n+(m>B*2.4&&RT.n<2?2:1));
  // el teléfono está limitado a 30 cuadros (modo de bajo consumo): bajar más no sirve, se devuelve la calidad
  if(!cfg.eco&&RT.cap<20&&m>31&&m<36&&sd<5){RT.cap=33.4;return setNiv(1)}
  if(m>55&&GX.on&&++RT.peor>5){RT.peor=0;cfg.gfx=0;glSet();msg('Gráfica simple para que corra más fluido')}RT.bad=0;return}
 RT.bad=0;if(m>B*1.12||!RT.n){RT.good=0;return}RT.good+=m*20;if(RT.good>RT.esp&&!(RT.n===1&&touch&&RT.us>60)){RT.up=now;setNiv(RT.n-1)}}
