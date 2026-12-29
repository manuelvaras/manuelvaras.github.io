// ===== Dibujo: terreno, sprites, niebla y minimapa =====
const $=q=>document.querySelector(q), cv=$('#c'), cx=cv.getContext('2d',{alpha:true}), mm=$('#mm'), mx=mm.getContext('2d');
let W=0,H=0,DPR=1,rot=false,A=null,SPR={},BSP={},NSP={},TEXI={};
const cam={x:0,y:0,z:1}, IMG={};
const touch=matchMedia('(pointer:coarse)').matches;
function resize(){const w=innerWidth,h=innerHeight;rot=touch&&h>w;W=rot?h:w;H=rot?w:h;DPR=Math.min(2,devicePixelRatio||1);
 document.body.classList.toggle('rot',rot);const r=document.documentElement.style;r.setProperty('--W',W+'px');r.setProperty('--H',H+'px');cv.width=W*DPR;cv.height=H*DPR;}
addEventListener('resize',resize);addEventListener('orientationchange',()=>setTimeout(resize,250));
const loadI=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error(s));i.src=s});
async function loadArt(prog){A=await(await fetch('g/atlas.json')).json();const L=[];for(const s of['um','ue','ua','b','n'])for(let i=0;i<A[s][1];i++)L.push([s+i,`g/${s}${i}.webp`]);for(const t of['grass','dirt','forest','sand','shallow','water'])L.push([t,`g/${t}.webp`]);
 let n=0;await Promise.all(L.map(async([k,s])=>{IMG[k]=await loadI(s).catch(()=>loadI(s));prog(++n/L.length)}));
 for(const s of['um','ue','ua'])for(const k in A[s][0]){const m=k.match(/^(.*)_(\D+)(\d)_(\d)$/),d=A[s][0][k];(((SPR[m[1]]??={})[m[2]]??=[])[+m[3]]??=[])[+m[4]]=[IMG[s+d[0]],...d.slice(1)]}
 for(const k in A.b[0]){const d=A.b[0][k];BSP[k]=[IMG['b'+d[0]],...d.slice(1)]}for(const k in A.n[0]){const d=A.n[0][k];NSP[k]=[IMG['n'+d[0]],...d.slice(1)]}}
const PX=(x,y)=>(x-y)*32, PY=(x,y)=>(x+y)*16;             // casilla -> mundo (px css a zoom 1)
const HP=39; // px de pantalla por unidad de altura
// punto del suelo que se ve en una posición plana del mundo (el cerro de adelante tapa)
function grd(X,Y){let x=Y/32+X/64,y=Y/32-X/64;if(!HMAX)return[x,y];let k=HMAX*HP;for(;k>0;k-=1.5){const h=Hg(x+k/32,y+k/32)*HP;if(h>=k)break}k=Math.max(0,k);return[x+k/32,y+k/32]}
const s2t=(sx,sy)=>grd((sx-W/2)/cam.z+cam.x,(sy-H/2)/cam.z+cam.y);
const t2s=(x,y,z=0)=>[(PX(x,y)-cam.x)*cam.z+W/2,(PY(x,y)-(z+Hg(x,y))*HP-cam.y)*cam.z+H/2];
const look=(x,y)=>{cam.x=PX(x,y);cam.y=PY(x,y)-Hg(x,y)*HP};
function spr(c,s,X,Y,k){c.drawImage(s[0],s[1],s[2],s[3],s[4],X-s[5]*k,Y-s[6]*k,s[3]*k,s[4]*k)}
// un edificio girado se dibuja espejado sobre su propio centro; la huella es cuadrada y no cambia
function sprB(c,s,X,Y,k,fl){if(!fl)return spr(c,s,X,Y,k);c.save();c.translate(X,0);c.scale(-1,1);spr(c,s,0,Y,k);c.restore()}
const canRot=k=>!['wall','gate','farm'].includes(k);
// ---- terreno por bloques
const CW=512,CH=256,CQ=touch?1.5:2,CMIN=28;let CMAX=28,chunks=new Map(),masks=null,tmp=null,tm2=null;
let fogR=null,wt=[];
function buildMasks(){chunks.clear();fogR=null;if(HMAX){fogR=new Uint16Array(NN);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const[a,b]=grd(PX(x+.5,y+.5),PY(x+.5,y+.5));fogR[idx(x,y)]=idx(Math.max(0,Math.min(N-1,a|0)),Math.max(0,Math.min(N-1,b|0)))}}const n=vnoise(G.o.seed+9),M=8,S=N*M,mk={};const lay={dirt:t=>t===1,forest:t=>t===2,sand:t=>t>=3,shallow:t=>t>=4,water:t=>t===5};
 const fld=f=>{const a=new Float32Array(NN);for(let i=0;i<NN;i++)a[i]=f(G.ter[i])?1:0;const b=new Float32Array(NN);for(let y=0;y<N;y++)for(let x=0;x<N;x++){let s=0,c=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if(inb(x+i,y+j)){const w=(i?1:2)*(j?1:2);s+=a[idx(x+i,y+j)]*w;c+=w}b[idx(x,y)]=s/c}return b};
 const nz=new Float32Array(S*S);for(let y=0;y<S;y++)for(let x=0;x<S;x++)nz[y*S+x]=n(x*.11,y*.11)*.6+n(x*.31,y*.31)*.4-.5;
 for(const k in lay){const f=fld(lay[k]),c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),d=g.createImageData(S,S),D=d.data;const soft=k==='water'?.34:k==='dirt'||k==='forest'?.2:.1,am=k==='water'||k==='shallow'?.14:.5;
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=Math.max(0,Math.min(N-1.001,x/M-.5)),v=Math.max(0,Math.min(N-1.001,y/M-.5)),i=u|0,j=v|0,a=u-i,b=v-j,q=idx(i,j);const w=(f[q]*(1-a)+f[q+1]*a)*(1-b)+(f[q+N]*(1-a)+f[q+N+1]*a)*b;let e=(w+nz[y*S+x]*am-.5+soft)/(2*soft);e=w<=0?0:e<0?0:e>1?1:e;D[(y*S+x)*4+3]=e*e*(3-2*e)*255}(mk.raw??={})[k]=Uint8Array.from({length:S*S},(_,i)=>D[i*4+3]);
  g.putImageData(d,0,0);mk[k]=c;
  if(k==='shallow'){const c2=document.createElement('canvas');c2.width=c2.height=S;const g2=c2.getContext('2d'),e2=g2.createImageData(S,S),E=e2.data;for(let i=0;i<S*S;i++){const a=D[i*4+3]/255,b=4*a*(1-a);E[i*4]=250;E[i*4+1]=250;E[i*4+2]=235;E[i*4+3]=Math.pow(b,2)*150*(.45+Math.max(0,nz[i]+.5))}g2.putImageData(e2,0,0);mk.foam=c2}}
 const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d'),d=g.createImageData(160,160);for(let y=0;y<160;y++)for(let x=0;x<160;x++){const v=n(x*.06+50,y*.06)*.65+n(x*.17,y*.17+9)*.35-.5,i=(y*160+x)*4;const L=v>0;d.data[i]=L?255:8;d.data[i+1]=L?235:22;d.data[i+2]=L?120:14;d.data[i+3]=Math.min(1,Math.abs(v)*2.1)*(L?52:92)}g.putImageData(d,0,0);mk.shade=c;masks=mk;glMap()}
function chunk(i,j){const k=i+'_'+j;let c=chunks.get(k);if(c){chunks.delete(k);chunks.set(k,c);return c}
 if(chunks.size>=CMAX){const o=chunks.keys().next().value;c=chunks.get(o);chunks.delete(o)}else{c=document.createElement('canvas');c.width=CW*CQ;c.height=CH*CQ}
 const EX=Math.ceil(HMAX*HP)+2,R_=CH+EX;let hill=0,GH,GF,GS;const S_=8,nc=CW/S_+1,nr=Math.ceil(R_/S_)+1;
 if(HMAX){GH=new Float32Array(nc*nr);GF=new Float32Array(nc*nr);GS=new Float32Array(nc*nr);for(let b=0;b<nr;b++)for(let a=0;a<nc;a++){const X=i*CW+a*S_,Y=j*CH+b*S_,x=Y/32+X/64,y=Y/32-X/64,q=b*nc+a;GF[q]=1;if(x<0||y<0||x>N||y>N)continue;const h=Hg(x,y);GH[q]=h*HP;const gx=Hg(x+.5,y-.5)-Hg(x-.5,y+.5),gy=Hg(x+.5,y+.5)-Hg(x-.5,y-.5);if(h>.004)hill=1;GF[q]=Math.max(.5,Math.min(1.45,1+gx*.85+gy*.3+h*.04));GS[q]=Math.max(0,Math.min(.62,(Math.hypot(gx,gy)-.42)*1.25))}}
 const hh=(hill?R_:CH)*CQ|0;if(!tmp){tmp=document.createElement('canvas');tm2=document.createElement('canvas')}if(tmp.width!==CW*CQ||tmp.height<hh){tmp.width=tm2.width=CW*CQ;tmp.height=tm2.height=Math.ceil((CH+EX)*CQ)}
 const T=(g)=>g.setTransform(32*CQ,16*CQ,-32*CQ,16*CQ,-i*CW*CQ,-j*CH*CQ);
 const fill=(g,t)=>{T(g);const w=IMG[t].width,q=(w>600?8:6)/w;g.scale(q,q);g.fillStyle=g.createPattern(IMG[t],'repeat');g.fillRect(0,0,N/q,N/q)};
 let g=(hill?tm2:c).getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.fillStyle='#0a0c08';g.fillRect(0,0,c.width,hill?hh:c.height);fill(g,'grass');
 const h=tmp.getContext('2d');for(const t of['dirt','forest','sand','shallow','water']){h.setTransform(1,0,0,1,0,0);h.globalCompositeOperation='source-over';h.clearRect(0,0,tmp.width,tmp.height);fill(h,t);h.globalCompositeOperation='destination-in';T(h);h.drawImage(masks[t],0,0,N,N);h.setTransform(1,0,0,1,0,0);g.setTransform(1,0,0,1,0,0);g.drawImage(tmp,0,0)}
 T(g);g.drawImage(masks.foam,0,0,N,N);g.drawImage(masks.shade,0,0,N,N);
 if(hill){const w=c.width,hd=c.height,src=g.getImageData(0,0,w,hh).data,out=c.getContext('2d').createImageData(w,hd),O=new Uint32Array(out.data.buffer),D=out.data,q8=1/(S_*CQ);
  for(let x=0;x<w;x++){const u=x*q8,a=Math.min(nc-2,u|0),fa=u-a;let pd=-1;for(let y=0;y<hh;y++){const t=y*q8,b=Math.min(nr-2,t|0),fb=t-b,q=b*nc+a,L=(A_)=>(A_[q]*(1-fa)+A_[q+1]*fa)*(1-fb)+(A_[q+nc]*(1-fa)+A_[q+nc+1]*fa)*fb;const d=Math.round(y-L(GH)*CQ);if(d<0){continue}let e=Math.max(0,Math.min(pd+1,d));if(e>=hd)break;const f=L(GF),s=(y*w+x)*4,k=L(GS)*Math.min(1,.55+(src[s+1]&31)/40),r=Math.min(255,(src[s]*(1-k)+138*k)*f),gg=Math.min(255,(src[s+1]*(1-k)+112*k)*f),bb=Math.min(255,(src[s+2]*(1-k)+76*k)*f),v=0xff000000|(bb<<16)|(gg<<8)|r;for(;e<=d&&e<hd;e++)O[e*w+x]=v;if(d>pd)pd=d}}
  g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.putImageData(out,0,0)}
 // detalles del suelo
 g.setTransform(CQ,0,0,CQ,-i*CW,-j*CH);g.setTransform(CQ,0,0,CQ,-i*CW*CQ,-j*CH*CQ);const DN=[,'tuf0','tuf1','tuf2','fer0','rok0','rok1'];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const q=G.deco[idx(x,y)];if(!q)continue;const X=PX(x+.5,y+.5),Y=PY(x+.5,y+.5)-Hg(x+.5,y+.5)*HP;if(X<i*CW-50||X>i*CW+CW+50||Y<j*CH-50||Y>j*CH+CH+50)continue;spr(g,NSP[DN[q]],X+((x*7+y*13)%17-8),Y+((x*5+y*3)%9-4),.5)}
 chunks.set(k,c);return c}
// ---- niebla
const vis=new Uint8Array(NN),fogA=new Float32Array(NN).fill(1);const fogC=document.createElement('canvas');fogC.width=fogC.height=N;const fogX=fogC.getContext('2d'),fogD=fogX.createImageData(N,N);let fogT=0,reveal=false;
function upFog(dt){if((fogT-=dt)<0){fogT=.25;const nv=1-.32*night();vis.fill(reveal?1:0);const st=(x,y,R)=>{for(let j=Math.max(0,y-R|0);j<=Math.min(N-1,y+R);j++)for(let i=Math.max(0,x-R|0);i<=Math.min(N-1,x+R);i++){const a=i+.5-x,b=j+.5-y;if(a*a+b*b<R*R)vis[idx(i,j)]=1}};
  for(const u of units)if(u.sd===0&&!u.gar)st(u.x,u.y,Math.max(3.2,uv(u.k,u.f,'los')*nv)+(HMAX?Math.min(2,Hg(u.x,u.y)*1.6):0));for(const r of G.res)if(r.k==='ani'&&r.sd===0&&!r.dd)st(r.x,r.y,3);for(const b of blds)if(b.sd===0)st(b.x+b.s/2,b.y+b.s/2,(b.pr<1?2:BL[b.k].los*(nv*.5+.5))+b.s/2);
  for(let i=0;i<NN;i++)if(vis[i])G.ex[i]=1;for(const b of blds)if(b.sd===1&&!b.seen){for(let y=b.y;y<b.y+b.s;y++)for(let x=b.x;x<b.x+b.s;x++)if(vis[idx(x,y)])b.seen=1}}
 const k=Math.min(1,dt*5),D=fogD.data;for(let i=0;i<NN;i++){const t=vis[i]?0:G.ex[i]?.46:1;fogA[i]+=(t-fogA[i])*k;D[i*4]=6;D[i*4+1]=9;D[i*4+2]=8;}for(let i=0;i<NN;i++)D[i*4+3]=fogA[fogR?fogR[i]:i]*255;fogX.putImageData(fogD,0,0)}
const seeU=u=>u.sd===0||vis[idx(u.x|0,u.y|0)], seeB=b=>b.sd===0||b.seen;
// ---- sprites precalculados
const GL={};function glow(k,st){if(GL[k])return GL[k];const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);st.forEach(([p,q])=>r.addColorStop(p,q));g.fillStyle=r;g.fillRect(0,0,64,64);return GL[k]=c}
const FXS={dust:()=>glow('dust',[[0,'rgba(150,125,90,.75)'],[1,'rgba(150,125,90,0)']]),smoke:()=>glow('smoke',[[0,'rgba(225,222,214,.7)'],[1,'rgba(225,222,214,0)']]),dark:()=>glow('dark',[[0,'rgba(50,46,42,.6)'],[1,'rgba(50,46,42,0)']]),flash:()=>glow('flash',[[0,'#fffbe0'],[.4,'#ffc53a'],[1,'rgba(255,110,20,0)']]),fire:()=>glow('fire',[[0,'#fff3a8'],[.35,'#ffa423'],[.7,'rgba(230,60,10,.55)'],[1,'rgba(200,30,0,0)']]),heal:()=>glow('heal',[[0,'rgba(230,255,190,.95)'],[1,'rgba(120,230,90,0)']]),cloud:()=>glow('cloud',[[0,'rgba(0,10,5,.30)'],[.55,'rgba(0,10,5,.18)'],[1,'rgba(0,10,5,0)']])};
let sel=[],ghost=null,ping_=null,hover=null;
function ring(x,y,r,col,w=1.6){const[a,b]=t2s(x,y);cx.beginPath();cx.ellipse(a,b,r*45*cam.z,r*22.5*cam.z,0,0,7);cx.strokeStyle='rgba(0,0,0,.55)';cx.lineWidth=w+1.6;cx.stroke();cx.strokeStyle=col;cx.lineWidth=w;cx.stroke()}
// casillas cercanas donde se puede construir (verde) y donde no (rojo)
function buildGrid(){let cx0,cy0;if(ghost){const s=BL[ghost.k].s;cx0=ghost.x+s/2;cy0=ghost.y+s/2}else[cx0,cy0]=s2t(W/2,(H-110)/2);const R=8,ok=new Path2D(),no=new Path2D();
 for(let j=Math.floor(cy0-R);j<cy0+R;j++)for(let i=Math.floor(cx0-R);i<cx0+R;i++){if(!inb(i,j)||Math.hypot(i+.5-cx0,j+.5-cy0)>R)continue;const q=idx(i,j);if(!G.ex[q])continue;const P=no;const good=G.ter[q]<4&&!blk[q]&&!bldAt[q]&&!resAt[q]&&!(HMAX&&steep(i,j,1)>.34);const T=good?ok:no,a=t2s(i+.06,j+.06),b=t2s(i+.94,j+.06),c=t2s(i+.94,j+.94),d=t2s(i+.06,j+.94);T.moveTo(...a);T.lineTo(...b);T.lineTo(...c);T.lineTo(...d);T.closePath()}
 cx.fillStyle='rgba(120,255,100,.13)';cx.fill(ok);cx.strokeStyle='rgba(150,255,130,.35)';cx.lineWidth=1;cx.stroke(ok);cx.fillStyle='rgba(255,70,50,.16)';cx.fill(no)}
function diamond(x,y,s,col,fill){const p=[t2s(x,y),t2s(x+s,y),t2s(x+s,y+s),t2s(x,y+s)];cx.beginPath();p.forEach((q,i)=>i?cx.lineTo(...q):cx.moveTo(...q));cx.closePath();if(fill){cx.fillStyle=fill;cx.fill()}cx.strokeStyle='rgba(0,0,0,.5)';cx.lineWidth=3.4;cx.stroke();cx.strokeStyle=col;cx.lineWidth=1.7;cx.stroke()}
function bar(X,Y,w,f,col){cx.fillStyle='rgba(0,0,0,.75)';cx.fillRect(X-w/2-1,Y-1,w+2,5);cx.fillStyle=col||(f>.6?'#57d64a':f>.3?'#f0c22e':'#ea4030');cx.fillRect(X-w/2,Y,w*Math.max(0,f),3)}
function uFrame(u){const vil=u.k==='vil'?(u.id%2?'vif':'vil'):u.k,S=SPR[u.f+'_'+vil];let an=u.an,F,t;if(an==='walk'){t=u.ft*(u.k==='cav'?1.7:1.25);F=S.walk;return F[(t%1*8)|0][u.d]}
 if(u.sw)return S.atk[Math.min(5,(u.swt/DUR*6)|0)][u.d];if(an==='atk'){t=(u.ft/DUR)%1;return S.atk[(t*6)|0][u.d]}if(an==='work'&&S.work){t=u.ft%1;return S.work[(t*4)|0][u.d]}return S.idle[0][u.d]}
const ageN=(n,b)=>{const a=Math.min(3,G.pl[b.sd].age),q=n+'_a'+a;return a!==2&&BSP[q]?q:n};
const isW=(x,y,sd)=>{if(!inb(x,y))return 0;const b=bldAt[idx(x,y)];return b&&b.sd===sd&&(b.k==='wall'||b.k==='gate')?1:0};
const wMask=(x,y,sd,f=isW)=>f(x-1,y,sd)|f(x+1,y,sd)<<1|f(x,y-1,sd)<<2|f(x,y+1,sd)<<3;
const baseN=b=>ageN(b.k==='gate'?b.f+(b.or==='y'?'_gate2':'_gate'):b.f+'_'+b.k+(b.k==='house'&&b.id%2?'2':''),b);
const bName=b=>b.pr<1?(b.k==='farm'?b.f+'_farm0':`x_con${b.s}${b.pr>.4?1:0}`):b.k==='wall'?`w_${b.f}_${wMask(b.x,b.y,b.sd)}`:b.k==='mill'&&b.f==='e'?ageN('e_mill'+(((performance.now()*.006+b.id*2)|0)%6||''),b):baseN(b);
const bPos=b=>{const h=b.s/2,q=b.sh||0;return t2s(b.x+h+(b.or==='y'?q:0),b.y+h+(b.or!=='y'?q:0))};
function draw(dt,now){const z=cam.z,k=z/2;cx.setTransform(DPR,0,0,DPR,0,0);cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='medium';const gx=GX.on;if(gx)cx.clearRect(0,0,W,H);else{cx.fillStyle='#060908';cx.fillRect(0,0,W,H)}
 const x0=cam.x-W/2/z,x1=cam.x+W/2/z,y0=cam.y-H/2/z,y1=cam.y+H/2/z;
 CMAX=Math.max(CMIN,(Math.ceil((x1-x0)/CW)+3)*(Math.ceil((y1-y0)/CH)+3));
 if(!gx)for(let j=Math.floor(y0/CH);j<=Math.floor(y1/CH);j++)for(let i=Math.floor(x0/CW);i<=Math.floor(x1/CW);i++){if(j<0||j>=N*32/CH||i<-N*32/CW||i>=N*32/CW)continue;const c=chunk(i,j),X=Math.floor((i*CW-cam.x)*z+W/2),Y=Math.floor((j*CH-cam.y)*z+H/2);cx.drawImage(c,X,Y,Math.ceil(CW*z)+1,Math.ceil(CH*z)+1)}
 // prepara de a uno los bloques vecinos mientras nadie mueve el mapa
 if(!gx&&!pt.size)P:for(let j=Math.floor(y0/CH)-1;j<=Math.floor(y1/CH)+1;j++)for(let i=Math.floor(x0/CW)-1;i<=Math.floor(x1/CW)+1;i++)if(!(j<0||j>=N*32/CH||i<-N*32/CW||i>=N*32/CW)&&!chunks.has(i+'_'+j)){chunk(i,j);break P}
 // reflejos del agua + objetos en pantalla
 const L=[],tY0=Math.floor(y0/16)-3,tY1=Math.ceil(y1/16)+8+Math.ceil(HMAX*HP/16),tX0=Math.floor(x0/32)-4,tX1=Math.ceil(x1/32)+4;
 for(let s=Math.max(0,tY0);s<=Math.min(2*N-2,tY1);s++)for(let d=tX0;d<=tX1;d++){if((s+d)&1)continue;const x=(s+d)>>1,y=(s-d)>>1;if(!inb(x,y))continue;const i=idx(x,y);if(!G.ex[i]&&fogA[i]>.98)continue;const r=resAt[i];if(r){L.push([x+y+1,1,r]);continue}
  if(G.ter[i]>=4){if(gx)continue;const h=((x*73+y*151)%97)/97,p=(now*.00033+h)%1,a=Math.sin(p*3.14)*(G.ter[i]===5?.34:.2);const[X,Y]=t2s(x+h,y+((h*7)%1));cx.strokeStyle=`rgba(225,245,250,${a})`;cx.lineWidth=1.3*z;cx.beginPath();cx.ellipse(X+p*10*z,Y,(7+h*6)*z,1.8*z,0,3.4,6);cx.stroke()}
  else if(G.stump[i])spr(cx,NSP.stu,...t2s(x+.5,y+.5),k)}
 const inV=(X,Y,m)=>X>-m&&X<W+m&&Y>-m&&Y<H+m;
 for(const r of rubble){const e=G.time-r.t;if(e>90)continue;const[X,Y]=t2s(r.x+r.s/2,r.y+r.s/2);if(!inV(X,Y,200)||r.flat)continue;cx.globalAlpha=Math.min(1,(90-e)/20);spr(cx,BSP['x_rub'+r.s],X,Y,k);cx.globalAlpha=1}
 for(const b of blds){if(!seeB(b))continue;const[X,Y]=bPos(b);if(!inV(X,Y,260*z))continue;if(BL[b.k].flat||(b.pr<=.4&&b.pr<1)){sprB(cx,BSP[bName(b)],X,Y,k,b.fl);if(b.k==='cor'&&b.pr>=1)live(b,X,Y,z,now)}else L.push([b.x+b.y+b.s,2,b,X,Y])}
 for(let i=corpses.length-1;i>=0;i--){const c=corpses[i],e=G.time-c.t;if(e>28){corpses.splice(i,1);continue}if(!vis[idx(c.x|0,c.y|0)])continue;const[X,Y]=t2s(c.x,c.y);if(!inV(X,Y,80))continue;const S=SPR[c.f+'_'+(c.k==='vil'&&c.v?'vif':c.k)].die;cx.globalAlpha=Math.min(1,(28-e)/8);spr(cx,S[Math.min(3,(e*6)|0)][((c.d+1)>>1)%4*2],X,Y,k/A.k);cx.globalAlpha=1}
 for(const e of sel){if(e.b)diamond(e.x,e.y,e.s,'#fff');else if(!e.gar)ring(e.x,e.y,e.k==='cav'||e.k==='sie'?.46:.3,'#fff')}
 if(sel.length===1&&sel[0].b&&sel[0].rx!==undefined){const b=sel[0],[a,c]=t2s(b.x+b.s/2,b.y+b.s/2),[d,e]=t2s(b.rx,b.ry);cx.setLineDash([5,5]);cx.strokeStyle='rgba(255,255,255,.7)';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(a,c);cx.lineTo(d,e);cx.stroke();cx.setLineDash([]);ring(b.rx,b.ry,.25,'#ffe27a')}
 for(const r of G.res)if(r.k==='ani'){const[X,Y]=t2s(r.x,r.y);if(inV(X,Y,60)&&vis[idx(r.x|0,r.y|0)])L.push([r.x+r.y,3,r,X,Y])}
 for(const r of G.rel)if(!r.in&&!r.by&&G.ex[idx(r.x|0,r.y|0)]){const[X,Y]=t2s(r.x,r.y);if(inV(X,Y,60))L.push([r.x+r.y,4,r,X,Y])}
 for(const u of units){if(u.gar||!seeU(u))continue;const[X,Y]=t2s(u.x,u.y);if(inV(X,Y,90*z))L.push([u.x+u.y,0,u,X,Y])}
 const US=L.filter(q=>q[1]===0);L.sort((a,b)=>a[0]-b[0]);if(gx)glDraw(dt,now,L,z);
 for(const q of L){const o=q[2];
  if(q[1]===0){if(UN[o.k].hero){ring(o.x,o.y,.5,o.sd?'#ff8a70':'#ffd86a',2)}spr(cx,uFrame(o),q[3],q[4],k/A.k);if(o.rel)relD(q[3],q[4]-52*z,z*.7,now)}
  else if(q[1]===4){relD(q[3],q[4],z,now)}
  else if(q[1]===1){const[X,Y]=t2s(o.x+.5,o.y+.5);const v=o.v;let n;if(o.k==='tree'){n=(G.o.map==='bosque'?v%10<7:v%10<5)?'ara'+v%3:'coi'+v%3;const f=.74+(v%7)*.025;const sw=o.a<RK.tree.a&&o.a>0?Math.sin(now*.02+v)*.4:0;const hid=US.some(q=>q[0]<o.x+o.y+1&&Math.abs(q[3]-X)<30*z&&Y-q[4]>-4*z&&Y-q[4]<84*z);if(hid)cx.globalAlpha=.42;const bx=X+(v%9-4)*z,by=Y+(v%5-2)*z,wi=Math.sin(now*.0011+o.x*.35+o.y*.2)*.016+Math.sin(now*.0027+v)*.007+sw*.05;cx.setTransform(DPR,0,-wi*DPR,DPR,(bx)*DPR,by*DPR);spr(cx,NSP[n],0,0,k*f);cx.setTransform(DPR,0,0,DPR,0,0);cx.globalAlpha=1}else{n={ber:'ber',gold:'gol',stone:'sto',fish:'fis'}[o.k]+v%2;spr(cx,NSP[n],X,Y+(o.k==='fish'?Math.sin(now*.002+v)*1.5*z:0),k*(o.k==='ber'?1.12:o.k==='fish'?1:1.25)*(.72+.28*o.a/RK[o.k].a));if(o.k==='gold'){const t=(now*.0006+v*.13)%1;if(t<.25){const s=Math.sin(t*12.56)*5*z,a=X+((v*7)%22-11)*z,b=Y-(4+(v*5)%14)*z;cx.strokeStyle='#fffbd8';cx.lineWidth=1.2*z;cx.beginPath();cx.moveTo(a-s,b);cx.lineTo(a+s,b);cx.moveTo(a,b-s);cx.lineTo(a,b+s);cx.stroke()}}}}
  else if(q[1]===2){sprB(cx,BSP[bName(o)]||BSP[o.f+'_'+o.k],q[3],q[4],k,o.fl);if(o.pr>=1)live(o,q[3],q[4],z,now);if(o.pr>=1)bldFx(o,q[3],q[4],z,now)}
  else{const S=SPR['a_'+(o.ty||'ove')],kk=k/A.k*(o.age!==undefined?.55+.45*o.age:1);const F=o.dd?S.die[0][0]:o.an&&S.atk?S.atk[(now*.006+o.v|0)%S.atk.length][o.d||0]:o.mv?S.walk[(now*(o.go||o.fast?.008:.004)+o.v|0)%S.walk.length][o.d||0]:(now*.0002+o.v)%2<1&&S.work?S.work[0][o.d||0]:S.idle[0][o.d||0];spr(cx,F,q[3],q[4],kk);if(o.sd!=null&&!o.dd&&!o.pen){const X=q[3],Y=q[4]-(o.ty==='chi'?44:30)*z;cx.fillStyle=(G.pl[o.sd].f==='m')?'#3d7bff':'#ff4a3d';cx.strokeStyle='rgba(0,0,0,.6)';cx.lineWidth=1;cx.beginPath();cx.moveTo(X-3.6*z,Y);cx.lineTo(X+3.6*z,Y);cx.lineTo(X,Y+5*z);cx.closePath();cx.fill();cx.stroke()}}}
 for(const s of shots){const q=s.t/s.T,f=t=>t2s(s.sx+(s.tx-s.sx)*t,s.sy+(s.ty-s.sy)*t,s.sz*(1-t)+.4*t+4*s.h*t*(1-t));if(!vis[idx(Math.min(N-1,s.tx)|0,Math.min(N-1,s.ty)|0)]&&s.sd)continue;const a=f(q);if(s.p==='cannon'||s.p==='rock'){cx.fillStyle=s.p==='rock'?'#6d675e':'#17181a';cx.beginPath();cx.arc(a[0],a[1],(s.p==='rock'?(s.T>1.2?4.4:2.2):3.6)*z,0,7);cx.fill()}else{const b=f(Math.max(0,q-(s.p==='ball'?.12:2.2/Math.max(3,s.T*10))));cx.strokeStyle=s.p==='ball'?'rgba(255,235,170,.9)':'#2b1c10';cx.lineWidth=(s.p==='ball'?1.4:1.9)*z;cx.beginPath();cx.moveTo(...b);cx.lineTo(...a);cx.stroke();if(s.p==='arrow'){cx.strokeStyle='#f4efe2';cx.lineWidth=2.2*z;cx.beginPath();cx.moveTo(...b);cx.lineTo(b[0]+(a[0]-b[0])*.25,b[1]+(a[1]-b[1])*.25);cx.stroke()}}}
 for(const f of fx){if(!vis[idx(Math.max(0,Math.min(N-1,f.x|0)),Math.max(0,Math.min(N-1,f.y|0)))])continue;const[X,Y]=t2s(f.x,f.y,f.z),q=f.t/f.l,r=(f.k==='flash'?26:f.k==='heal'?9:(8+q*22))*f.s*z;cx.globalAlpha=1-q;cx.drawImage(FXS[f.k](),X-r,Y-r,r*2,r*2)}cx.globalAlpha=1;
 // sombras de nubes
 if(!gx||!GX.top)for(let i=0;i<4;i++){const X=((now*.012+i*1700)%7600)-3800,Y=(i*730+400+Math.sin(i)*300)%2560;const a=(X-cam.x)*z+W/2,b=(Y-cam.y)*z+H/2,r=(420+i*70)*z;if(inV(a,b,r))cx.drawImage(FXS.cloud(),a-r,b-r*.5,r*2,r)}
 if(night()<.4&&rain()<.3)birds(z,now);
 // niebla
 cx.save();cx.translate(W/2-cam.x*z,H/2-cam.y*z);cx.transform(32*z,16*z,-32*z,16*z,0,0);cx.drawImage(fogC,0,0,N,N);cx.restore();
 sky(dt,now,L,z);grade();
 // barras de vida
 const hb=u=>{const s=sel.includes(u);return s||(G.time-(u.ht??-99)<3.5&&u.hp<u.mhp)};
 for(const u of units)if(!u.gar&&hb(u)&&seeU(u)){const[X,Y]=t2s(u.x,u.y);if(inV(X,Y,30))bar(X,Y-(u.k==='cav'?66:47)*z,(u.k==='cav'||u.k==='sie'?30:23)*Math.max(.8,z),u.hp/u.mhp,u.sd?(sel.includes(u)?0:'#ff5a45'):0)}
 for(const b of blds)if(seeB(b)&&(b.pr<1||hb(b))){const[X,Y]=t2s(b.x+b.s/2,b.y+b.s/2);if(inV(X,Y,90))bar(X,Y-(b.k==='farm'||b.k==='cor'?24:(b.k==='wall'?46:b.k==='gate'?80:b.s*17+(b.k==='tow'?70:38)))*z,Math.max(22,b.s*15)*Math.max(.8,z),b.pr<1?b.pr:b.hp/b.mhp,b.pr<1?'#6fc3ff':0)}
 {const S=new Set();for(const e of sel){const o=e.o&&(e.o.t==='pat'?e.o:e.o.back&&e.o.back.t==='pat'?e.o.back:null);if(!o||e.sd)continue;const q=[o.ax|0,o.ay|0,o.bx|0,o.by|0].join();if(S.size>3||S.has(q))continue;S.add(q);const[a,b]=t2s(o.ax,o.ay),[c,d]=t2s(o.bx,o.by);cx.setLineDash([6,6]);cx.lineDashOffset=-now*.02;cx.strokeStyle='rgba(255,226,122,.85)';cx.lineWidth=1.8;cx.beginPath();cx.moveTo(a,b);cx.lineTo(c,d);cx.stroke();cx.setLineDash([]);ring(o.ax,o.ay,.22,'#ffe27a');ring(o.bx,o.by,.22,'#ffe27a')}}
 if(ping_){ping_.t+=dt;const q=ping_.t/.55;if(q>1)ping_=null;else{cx.globalAlpha=1-q;ring(ping_.x,ping_.y,(ping_.r||.5)*(1.15-q*.75),ping_.c,2.4);cx.globalAlpha=1}}
 if(plc&&plc.k==='wall'&&plc.L){const T=wallLine(),S=new Set(T.map(t=>t[0]+'_'+t[1])),f=(x,y)=>S.has(x+'_'+y)||isW(x,y,0)?1:0;for(const[x,y,ok]of T){const[a,b]=t2s(x+.5,y+.5);diamond(x,y,1,ok?'#8dff7a':'#ff5a45',ok?'rgba(110,255,90,.2)':'rgba(255,60,40,.35)');if(ok){cx.globalAlpha=.8;spr(cx,BSP[`w_${G.pl[0].f}_${wMask(x,y,0,f)}`],a,b,k);cx.globalAlpha=1}}}
 if(plc&&plc.k!=='wall')buildGrid();
 if(ghost){const s=BL[ghost.k].s,ok=placeOk(ghost.k,ghost.x,ghost.y,0);diamond(ghost.x,ghost.y,s,ok?'#8dff7a':'#ff5a45',ok?'rgba(110,255,90,.22)':'rgba(255,60,40,.3)');cx.globalAlpha=.75;const gb={k:ghost.k,x:ghost.x,y:ghost.y,s,sd:0,f:G.pl[0].f,id:0,...(ghost.k==='gate'?gateDir(ghost.x,ghost.y):{})};sprB(cx,BSP[baseN(gb)],...bPos(gb),k,plc&&plc.fl&&canRot(ghost.k));cx.globalAlpha=1}
 if(boxS){cx.fillStyle='rgba(255,255,255,.1)';cx.strokeStyle='#fff';cx.lineWidth=1.5;const[a,b,c,d]=boxS;cx.fillRect(a,b,c-a,d-b);cx.strokeRect(a,b,c-a,d-b)}}
function relD(X,Y,z,now){const g=(30+Math.sin(now*.003)*4)*z;cx.globalCompositeOperation='lighter';cx.globalAlpha=.4;cx.drawImage(FXS.heal(),X-g,Y-14*z-g,g*2,g*2);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';spr(cx,NSP.rel,X,Y,z/2*1.15)}
// banderas al viento y fogones
function flagD(x,y,f,z,now,ph){const w=19*z,h=12.5*z,n=7;const px=i=>x+w*i/n,py=i=>y+Math.sin(i*.95-now*.006+ph)*1.9*z*(i/n)+(i/n)*1.5*z;
 for(let i=0;i<n;i++){const a=px(i),b=px(i+1)+.4,c=py(i),d=py(i+1),s=Math.cos(i*.95-now*.006+ph);const q=(t0,t1,col)=>{cx.fillStyle=col;cx.beginPath();cx.moveTo(a,c+h*t0);cx.lineTo(b,d+h*t0);cx.lineTo(b,d+h*t1);cx.lineTo(a,c+h*t1);cx.fill()};if(f==='m')q(0,1,'#2558c4');else{q(0,1,'#c42323');q(.3,.7,'#ecb92f')}q(0,1,s>0?`rgba(255,255,255,${s*.22})`:`rgba(0,0,20,${-s*.28})`)}
 if(f==='m'){const a=px(3.3),b=py(3.3)+h*.5,r=4.1*z;cx.fillStyle='#fff';cx.beginPath();for(let i=0;i<16;i++){const t=i*Math.PI/8,R=i%2?r*.42:r;cx.lineTo(a+Math.cos(t)*R,b+Math.sin(t)*R)}cx.fill()}}
function live(b,X,Y,z,now){const L=(A.fl||{})[baseN(b)];if(!L)return;for(let i=0;i<L.length;i++){const p=L[i],x=X+(b.fl?-p[0]:p[0])*z,y=Y-p[1]*z;if(p.length===2)flagD(x,y,b.f,z,now,i*1.7+b.id);else{const s=p[2]*z;cx.globalCompositeOperation='lighter';const g=(16+Math.sin(now*.013+i)*2)*s;cx.globalAlpha=.35;cx.drawImage(FXS.fire(),x-g,y-g*.8,g*2,g*1.6);for(let j=0;j<5;j++){const t=(now*.0016+j*.2)%1,r=(5.2*(1-t)+1)*s;cx.globalAlpha=(1-t)*.9;cx.drawImage(FXS.fire(),x+Math.sin(j*2.4+now*.004)*2.4*s*(1-t)-r,y-t*13*s-r,r*2,r*2.3)}cx.globalCompositeOperation='source-over';cx.globalAlpha=1}}}
// ---- noche y lluvia
let nC=null,flash=0,flT=9;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function sky(dt,now,L,z){const n=night(),r=rain();if(n>.01){const Q=4,w=Math.ceil(W/Q),h=Math.ceil(H/Q);if(!nC)nC=document.createElement('canvas');if(nC.width!==w||nC.height!==h){nC.width=w;nC.height=h}const g=nC.getContext('2d');g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);const o=1-Math.abs(n*2-1);g.fillStyle=`rgba(${8+80*o|0},${13+22*o|0},${46-6*o|0},${.62*n})`;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-out';const P=[];
  for(const q of L){const e=q[2];if(q[1]===2){if(e.pr<1||e.k==='wall'||!(e.sd===0||vis[idx(e.x,e.y)]))continue;P.push([q[3],q[4]-e.s*9*z,(e.k==='gate'?46:60+e.s*30)*z,e.k==='gate'?.4:.8])}else if(q[1]===0&&!e.gar&&(e.id%3===0||UN[e.k].hero))P.push([q[3],q[4]-14*z,(UN[e.k].hero?105:62)*z,.6])}
  const G_=glow('lz',[[0,'rgba(0,0,0,1)'],[.45,'rgba(0,0,0,.6)'],[1,'rgba(0,0,0,0)']]),K=glow('lw',[[0,'rgba(255,176,80,.5)'],[.5,'rgba(255,140,50,.17)'],[1,'rgba(255,120,30,0)']]);for(const[x,y,R,a]of P){const f=1+Math.sin(now*.009+x)*.025;g.globalAlpha=a;g.drawImage(G_,(x-R*f)/Q,(y-R*.62*f)/Q,R*2*f/Q,R*1.24*f/Q)}g.globalAlpha=1;cx.drawImage(nC,0,0,W,H);
  cx.globalCompositeOperation='lighter';for(const[x,y,R,a]of P){cx.globalAlpha=n*a*(GX.on?.22:.55);cx.drawImage(K,x-R*.7,y-R*.45,R*1.4,R*.9)}cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
 if(r>.02){cx.fillStyle=`rgba(42,54,70,${.24*r})`;cx.fillRect(0,0,W,H);const m=(calm?35:110)*r|0;cx.strokeStyle='rgba(205,222,240,.38)';cx.lineWidth=1.1;cx.beginPath();for(let i=0;i<m;i++){const s=.75+(i%7)*.07,X=((i*137.5+now*-.16*s-cam.x*z*.3)%W+W)%W,Y=((i*71.3+now*.92*s-cam.y*z*.3)%(H+30)+H+30)%(H+30)-15;cx.moveTo(X,Y);cx.lineTo(X-3.2*s,Y+17*s)}cx.stroke();cx.beginPath();for(let i=0;i<m/4;i++){const t=(now*.0022+i*.31)%1,b=Math.floor(now*.0022+i*.31),X=((b*97+i*211-cam.x*z)%W+W)%W,Y=((b*53+i*149-cam.y*z)%H+H)%H;cx.moveTo(X+t*7*z,Y);cx.ellipse(X,Y,t*7*z,t*3.2*z,0,0,6.29)}cx.strokeStyle='rgba(215,230,245,.3)';cx.stroke();
  if(r>.6&&(flT-=dt)<0){flT=16+Math.random()*22;if(!calm)flash=.3;setTimeout(()=>sfx('thunder',.7),500)}}
 if(flash>0){cx.fillStyle=`rgba(225,235,255,${flash})`;cx.fillRect(0,0,W,H);flash-=dt*1.3}}
// bandadas y luz general
const flock=[];for(let i=0;i<9;i++)flock.push([(i%2?1:-1)*((i+1)>>1)*26+(i*13)%9,((i+1)>>1)*17+(i*7)%8,i*.9]);
function birds(z,now){for(let f=0;f<2;f++){const T=(now*(.045+f*.012)+f*4100)%7200-3600,bx=T*(f?-1:1),by=900+f*760+Math.sin(now*.0002+f)*160;for(const b of flock.slice(0,f?5:9)){const x=(bx+b[1]*(f?1:-1)-cam.x)*z+W/2,y=(by+b[0]-cam.y)*z+H/2;if(x<-40||x>W+40||y<-90||y>H+160)continue;const s=Math.sin(now*.011+b[2])*3.4*z,w=6.5*z;cx.strokeStyle='rgba(0,0,0,.16)';cx.lineWidth=2*z;cx.beginPath();cx.moveTo(x+60*z-w*.7,y+30*z);cx.lineTo(x+60*z+w*.7,y+30*z);cx.stroke();const Y=y-95*z;cx.strokeStyle='#23262b';cx.lineWidth=1.7*z;cx.beginPath();cx.moveTo(x-w,Y-s);cx.quadraticCurveTo(x-w*.4,Y-s*.55-1.5*z,x,Y);cx.quadraticCurveTo(x+w*.4,Y-s*.55-1.5*z,x+w,Y-s);cx.stroke()}}}
let grC=null;function grade(){if(!grC||grC.W!==W||grC.H!==H){grC=document.createElement('canvas');grC.W=W;grC.H=H;grC.width=Math.ceil(W/4);grC.height=Math.ceil(H/4);const g=grC.getContext('2d'),w=grC.width,h=grC.height;let r=g.createRadialGradient(w*.5,h*.45,h*.45,w*.5,h*.45,w*.72);r.addColorStop(0,'rgba(10,8,24,0)');r.addColorStop(1,'rgba(10,8,24,.42)');g.fillStyle=r;g.fillRect(0,0,w,h);r=g.createLinearGradient(0,0,w*.8,h);r.addColorStop(0,'rgba(255,214,140,.17)');r.addColorStop(.6,'rgba(255,214,140,0)');g.fillStyle=r;g.fillRect(0,0,w,h)}cx.drawImage(grC,0,0,W,H)}
function bldFx(b,X,Y,z,now){const h=b.hp/b.mhp;if(h<.62&&vis[idx(b.x,b.y)]){const n=h<.3?5:h<.45?3:2;for(let i=0;i<n;i++){const a=X+((i*37+b.id*11)%50-25)*(b.fl?-1:1)*b.s*.45*z,c=Y-((i*23)%22+8)*b.s*.45*z;for(let j=0;j<4;j++){const t=(now*.0014+j*.25+i*.37)%1,r=(12*(1-t)+4)*z;cx.globalAlpha=1-t;cx.drawImage(FXS.fire(),a-r+Math.sin(now*.01+j+i)*2,c-r-t*26*z,r*2,r*2)}for(let j=0;j<3;j++){const t=(now*.0004+j*.33+i*.2)%1,r=(8+t*24)*z;cx.globalAlpha=(1-t)*.7;cx.drawImage(FXS.dark(),a-r+t*22*z,c-r-(24+t*62)*z,r*2,r*2)}}cx.globalAlpha=1}
 else if(['house','tc','smi'].includes(b.k)){const o={m_house:[0,-46],m_tc:[-24,-72],m_smi:[-34,-10],e_house:[-22,-52],e_smi:[52,-72],e_tc:[0,0]}[b.f+'_'+b.k];if(o&&o[1])for(let j=0;j<3;j++){const t=(now*.00022+j*.33+b.id*.17)%1,r=(3+t*11)*z;cx.globalAlpha=(1-t)*.42;cx.drawImage(FXS.smoke(),X+(o[0]+t*15)*z-r,Y+(o[1]-t*40)*z-r,r*2,r*2)}cx.globalAlpha=1}}
// ---- minimapa
const mb=document.createElement('canvas');mb.width=mb.height=N;const mbx=mb.getContext('2d'),mbd=mbx.createImageData(N,N);let mT=0;const pings=[];
const TC=[[104,130,58],[142,115,70],[66,82,38],[196,172,118],[110,164,160],[42,102,126]];
function drawMini(dt){if((mT-=dt)>0)return;mT=.2;const D=mbd.data;for(let i=0;i<NN;i++){let c=TC[G.ter[i]];const r=resAt[i];if(r)c={tree:[38,62,30],ber:[214,60,90],gold:[250,205,60],stone:[205,208,212],fish:[150,215,235]}[r.k];let f=G.ex[i]?(vis[i]?1:.6):0;if(HMAX&&f){const x=i%N+.5,y=(i/N|0)+.5,h=Hg(x,y);if(h>.02)f*=1+h*.16+(Hg(x+.5,y-.5)-Hg(x-.5,y+.5))*.9}D[i*4]=c[0]*f;D[i*4+1]=c[1]*f;D[i*4+2]=c[2]*f;D[i*4+3]=255}
 const put=(x,y,c)=>{if(!inb(x,y))return;const i=idx(x,y)*4;D[i]=c[0];D[i+1]=c[1];D[i+2]=c[2]};const C=[G.pl[0].f,G.pl[1].f].map(f=>f==='m'?[70,140,255]:[255,64,50]);
 for(const b of blds)if(seeB(b))for(let y=b.y;y<b.y+b.s;y++)for(let x=b.x;x<b.x+b.s;x++)put(x,y,C[b.sd]);for(const u of units)if(!u.gar&&seeU(u)){put(u.x|0,u.y|0,C[u.sd]);put((u.x|0)+1,u.y|0,C[u.sd])}for(const r of G.res)if(r.k==='ani'&&!r.dd&&vis[idx(r.x|0,r.y|0)])put(r.x|0,r.y|0,r.sd===0?[255,255,255]:[190,180,150]);mbx.putImageData(mbd,0,0);
 const w=mm.width,h=mm.height;mx.setTransform(1,0,0,1,0,0);mx.clearRect(0,0,w,h);mx.setTransform(w/2/N,h/2/N,-w/2/N,h/2/N,w/2,0);mx.imageSmoothingEnabled=false;mx.drawImage(mb,0,0);mx.setTransform(1,0,0,1,0,0);
 const M=(X,Y)=>[w/2+X/(N*64)*w,Y/(N*32)*h],a=M(cam.x-W/2/cam.z,cam.y-H/2/cam.z),b=M(cam.x+W/2/cam.z,cam.y+H/2/cam.z);mx.strokeStyle='#fff';mx.lineWidth=2;mx.strokeRect(a[0],a[1],b[0]-a[0],b[1]-a[1]);
 for(const r of G.rel)if(G.ex[idx(r.x|0,r.y|0)]){const q=M(PX(r.x,r.y),PY(r.x,r.y));mx.fillStyle='#fff';mx.beginPath();mx.arc(q[0],q[1],5,0,7);mx.fill();mx.fillStyle='#1fae7a';mx.beginPath();mx.arc(q[0],q[1],3.4,0,7);mx.fill()}
 for(let i=pings.length-1;i>=0;i--){const p=pings[i];p.t+=.2;if(p.t>5){pings.splice(i,1);continue}const q=M(PX(p.x,p.y),PY(p.x,p.y));mx.strokeStyle='#ff3b2a';mx.lineWidth=3;mx.beginPath();mx.arc(q[0],q[1],4+(p.t*22)%18,0,7);mx.stroke()}}
