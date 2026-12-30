// ===== Simulación: mapa, rutas, economía, combate y rival =====
const N=80, NN=N*N; let G=null;           // G = estado completo de la partida
const idx=(x,y)=>y*N+x, inb=(x,y)=>x>=0&&y>=0&&x<N&&y<N;
let ents=new Map(), units=[], blds=[], cells=[]; // índices derivados de G
let resAt=new Array(NN).fill(null), bldAt=new Array(NN).fill(null);
const blk=new Uint8Array(NN);
const shut=(i,sd)=>{if(W_)return G.ter[i]<4||!!bldAt[i];const v=blk[i];return v===1||(v===2&&sd!==0)||(v===3&&sd!==1)}; // 2/3 = puerta del bando 0/1
let W_=0; // 1 mientras se mueve un barco: el agua es su camino
let shots=[], fx=[], corpses=[], rubble=[], pathBudget=0;
const POPMAX=200;let EPI=0,stuck=[],falls=[]; // EPI: efectos épicos encendidos por la interfaz
let evt=()=>{}; // la interfaz lo reemplaza: evt(tipo,datos)
function rngf(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function vnoise(seed){const r=rngf(seed),g=new Float32Array(65536);for(let i=0;i<65536;i++)g[i]=r();const s=t=>t*t*(3-2*t);
 return(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),u=s(x-X),v=s(y-Y),q=(a,b)=>g[((b&255)<<8)|(a&255)];return(q(X,Y)*(1-u)+q(X+1,Y)*u)*(1-v)+(q(X,Y+1)*(1-u)+q(X+1,Y+1)*u)*v}}
// ---- generación simétrica (x,y)<->(y,x)
function genMap(seed,type){
 const r=rngf(seed),n1=vnoise(seed+1),ter=new Uint8Array(NN),res=[],deco=new Uint8Array(NN); let rid=1;
 const B=[{x:15,y:61},{x:61,y:15}], used=new Uint8Array(NN);
 const near=(x,y,R)=>B.some(b=>Math.hypot(x-b.x-2,y-b.y-2)<R);
 const both=(x,y,f)=>{x=Math.round(x);y=Math.round(y);f(x,y);f(y,x)};
 // río por la diagonal x=y (de arriba a abajo en pantalla)
 if(type==='rio'){const vad=[16+r()*5|0,40+(r()*5-2|0),62-r()*5|0];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const s=(x+y)/2,d=Math.abs(x-y),w=4.2+2.2*n1(s*.13,7);const v=vad.some(q=>Math.abs(s-q)<2.6);
   if(d<w)ter[idx(x,y)]=v?4:5;else if(d<w+1.3)ter[idx(x,y)]=v?1:3}}
 else if(type==='lago'){for(let y=0;y<N;y++)for(let x=0;x<N;x++){const s=(x+y)/2,d=Math.abs(x-y)*.9+Math.abs(s-40)*.62+n1(Math.min(x,y)*.17,Math.max(x,y)*.17)*3;if(d<19)ter[idx(x,y)]=5;else if(d<20.4)ter[idx(x,y)]=3}}
 else{ // lagunas pequeñas
  for(let k=0;k<2;k++){const cx=k?68:11,cy=cx,R=4+r()*2;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const d=Math.hypot(x-cx,y-cy)+n1(x*.5,y*.5)*1.6*(x>y?1:1);const d2=Math.hypot(x-cx,y-cy)+n1(Math.min(x,y)*.5,Math.max(x,y)*.5)*1.6;if(d2<R)ter[idx(x,y)]=5;else if(d2<R+1.2)ter[idx(x,y)]=3}}}
 const free=(x,y)=>inb(x,y)&&x>0&&y>0&&x<N-1&&y<N-1&&ter[idx(x,y)]<3&&!used[idx(x,y)];
 const add=(k,x,y)=>{if(!free(x,y))return;used[idx(x,y)]=1;res.push({id:rid++,k,x,y,a:RK[k].a,v:r()*100|0})};
 const clump=(k,cx,cy,n)=>{let L=[[Math.round(cx),Math.round(cy)]],c=0;while(L.length&&c<n){const[x,y]=L.splice(r()*L.length|0,1)[0];if(!free(x,y)||!free(y,x))continue;add(k,x,y);add(k,y,x);c++;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])L.push([x+a,y+b])}};
 const b=B[0],cx=b.x+2,cy=b.y+2,a0=r()*6.28,at=(a,R)=>[cx+Math.cos(a)*R,cy+Math.sin(a)*R];
 clump('ber',...at(a0,8.5),6);clump('gold',...at(a0+1.7,9.5),5);clump('stone',...at(a0+3.3,10),4);clump('gold',...at(-.785+.5,20),5);clump('stone',...at(-.785-.5,21),4);
 clump('tree',...at(a0+2.5,11.5),26);clump('tree',...at(a0+4.4,11.5),30);clump('tree',...at(a0+5.4,13),18);
 // recursos disputados al centro
 clump('gold',30,50,6);clump('gold',14,30,5);clump('stone',24,34,5);clump('ber',34,60,6);
 const den={rio:.60,valle:.68,bosque:.47,lago:.62}[type];
 for(let y=0;y<N;y++)for(let x=0;x<=y;x++){const v=n1(x*.16,y*.16+40)*.7+n1(x*.45,y*.45)*.3;const edge=Math.min(x,y,N-1-x,N-1-y)<2?.25:0;
  if(v+edge>den&&!near(x,y,15)&&r()<.93){add('tree',x,y);if(x!==y)add('tree',y,x)}else if(!near(x,y,9)&&r()<.012){add('tree',x,y);add('tree',y,x)}}
 // rebaños
 for(let i=0;i<9;i++){const R=i<5?4.6+i*.35:13+r()*6,a=i<5?a0+4.6+i*.33:r()*6.28,p=at(a,R);const x=p[0],y=p[1];if(inb(x|0,y|0)&&ter[idx(x|0,y|0)]<3)for(const[q,w]of[[x,y],[y,x]])res.push({id:rid++,k:'ani',x:q,y:w,a:RK.ani.a,v:r()*100|0,hx:q,hy:w})}
 // suelos
 const tr=new Uint8Array(NN);for(const q of res)if(q.k==='tree')tr[idx(q.x,q.y)]=1;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=idx(x,y);if(ter[i])continue;let c=0;for(let a=-1;a<2;a++)for(let d=-1;d<2;d++)if(inb(x+a,y+d))c+=tr[idx(x+a,y+d)];if(c>2)ter[i]=2;else if(near(x,y,5.2)||n1(x*.21+90,y*.21)>.74)ter[i]=1;
  if(!used[i]&&!near(x,y,4)){const q=r();if(q<.05)deco[i]=1;else if(q<.075)deco[i]=2;else if(q<.095)deco[i]=3;else if(q<(ter[i]===2?.3:.105))deco[i]=4;else if(q>.985)deco[i]=5+(r()*2|0)}}
 // peces en el agua honda junto a la orilla
 for(let y=1;y<N-1;y++)for(let x=1;x<=y;x++){const i=idx(x,y);if(ter[i]!==5||ter[idx(y,x)]!==5)continue;let sh=0;for(let a=-2;a<3;a++)for(let b=-2;b<3;b++)if(inb(x+a,y+b)&&ter[idx(x+a,y+b)]<4)sh=1;if(sh&&r()<(type==='lago'?.07:.045))for(const[q,w]of x===y?[[x,y]]:[[x,y],[y,x]])res.push({id:rid++,k:'fish',x:q,y:w,a:RK.fish.a,v:r()*100|0})}
 return{ter,res,deco,B}}
function newGame(o){newGame0(o);initHerds();initWild()}
function newGame0(o){
 const m=genMap(o.seed,o.map); const f0=o.fac,f1=f0==='m'?'e':'m';
 G={v:1,o,time:0,nid:1,ter:m.ter,deco:m.deco,res:m.res,stump:{},ex:new Uint8Array(NN),pl:[],E:[],over:null,hl:1,auto:0,hint:0,rel:[],mk:{wood:100,food:100,stone:100},fm:'linea',gr:[[],[],[]],ms:{},
  ai:{next:DIF[o.dif].wave,wave:0,att:[],t:0,alert:0}};
 const sw=o.mis!=null?[0,1]:rngf(o.seed+5)()<.5?[1,0]:[0,1];
 const rpu=rngf(o.seed+11);for(let i=0;i<2;i++)G.pl.push({pu:(f=>o.mis!=null?(i?o.pu1:o.pu)||puDef(f):i===0?(o.pu&&PU[o.pu]&&PU[o.pu].f===f?o.pu:puDef(f)):(f==='m'?['maj','laf','peh','hui'][rpu()*4|0]:['esp','ing'][rpu()*2|0]))(i?f1:f0),f:i?f1:f0,wood:260,food:260,gold:100,stone:150,age:1,tx:{},pop:0,cap:0,st:{k:0,l:0,b:0,g:0},hx:m.B[sw[i]].x+2,hy:m.B[sw[i]].y+2});
 // cerros despejados: queda uno que otro árbol
 buildH();if(HMAX)for(const r of[...G.res])if(r.k==='tree'&&Hg(r.x+.5,r.y+.5)>.12){const a=Math.min(r.x,r.y),b=Math.max(r.x,r.y);if((a*37+b*91)%13<11)G.res.splice(G.res.indexOf(r),1)}
 for(let i=0;i<NN;i++)if(G.ter[i]===2&&Hg(i%N+.5,(i/N|0)+.5)>.12)G.ter[i]=0;
 rebuild();
 if(o.mis!=null){MIS[o.mis].setup();recount();return}
 for(const[x,y]of[[40,40],[17,33],[33,17]]){const f=freeNear(x,y,14);G.rel.push({x:f[0]+.5,y:f[1]+.5,by:0,in:0})}
 for(let i=0;i<2;i++){const b=m.B[sw[i]];const t=mkB('tc',i,b.x,b.y,1);for(let k=0;k<4;k++)mkU('vil',i,b.x+.5+k*1,b.y+4.7);mkU('inf',i,b.x+5,b.y+3.5)}
 // partida rápida: más recursos, más aldeanos y dos casas desde el comienzo
 if(o.rap){G.ai.next*=.75;for(let i=0;i<2;i++){const p=G.pl[i],b=m.B[sw[i]];Object.assign(p,{wood:900,food:900,gold:500,stone:400});for(let k=0;k<6;k++){const f=freeNear(b.x+1+k%3,b.y+6+(k/3|0));mkU('vil',i,f[0]+.5,f[1]+.5)}for(let k=0;k<2;k++){const s=spot('house',b.x+2,b.y+2,1,4,10);if(s){mkB('house',i,s[0],s[1],1);recount()}}}}
 // tutorial: sin ataques del rival y con lo justo para aprender
 if(o.tut){G.ai.off=1;G.tut=0;Object.assign(G.pl[0],{wood:420,food:420,gold:120})}
 recount()}
function rebuild(){ // índices a partir de G
 buildH();G.ct??={steal:0,born:0,tc:0,hill:0,wall:0};G.hs??=[];G.ev??=[];
 for(const r of G.res)if(r.k==='ani'){r.pa=null}
 G.rel??=[];G.mk??={wood:100,food:100,stone:100};G.fm??='linea';G.gr??=[[],[],[]];G.ms??={};
 ents=new Map();units=[];blds=[];resAt.fill(null);bldAt.fill(null);blk.fill(0);shots=[];fx=[];corpses=[];rubble=[];stuck=[];falls=[];
 for(let i=0;i<NN;i++)if(G.ter[i]===5)blk[i]=1;
 for(const r of G.res){if(r.k!=='ani'){resAt[idx(r.x,r.y)]=r;blk[idx(r.x,r.y)]=1}}
 for(const e of G.E){ents.set(e.id,e);if(e.b){blds.push(e);stamp(e,1)}else units.push(e)}}
const resById=id=>{for(const r of G.res)if(r.id===id)return r;return null};
function stamp(b,on){for(let y=b.y;y<b.y+b.s;y++)for(let x=b.x;x<b.x+b.s;x++){const i=idx(x,y);bldAt[i]=on?b:null;if(!BL[b.k].flat)blk[i]=on?(b.k==='gate'?2+b.sd:1):(G.ter[i]===5?1:0)}}
function mkU(k,sd,x,y){const f=G.pl[sd].f,u={id:G.nid++,k,sd,f,x,y,hp:uv(k,f,'hp')*hpM(k,sd),d:0,o:{t:'idle'},cd:0,ft:Math.random()*2,an:'idle',c:0};u.mhp=u.hp;G.E.push(u);units.push(u);ents.set(u.id,u);return u}
function mkB(k,sd,x,y,done){const f=G.pl[sd].f,D=BL[k],h=Math.round(bhp(k,f)*(f==='e'?1.2:1)*bM(k,sd)),b={id:G.nid++,b:1,k,sd,f,x,y,s:D.s,mhp:h,hp:done?h:Math.max(1,h*.05|0),pr:done?1:0,q:[],qt:0,cd:0,g:[]};
 G.E.push(b);blds.push(b);ents.set(b.id,b);stamp(b,1);return b}
const can=(p,c)=>RES.every(r=>!c[r]||p[r]>=c[r]), pay=(p,c,s=1)=>{for(const r in c)p[r]-=c[r]*s};
const isUU=(k,p)=>k==='uni'||!!(p&&k===puOf(p).uu);
const hpM=(k,sd)=>{const p=G.pl[sd];return(k==='mon'&&p.tx.sant?1.5:1)*(isUU(k,p)&&p.tx.eli?1.25:1)*(UN[k].sea&&p.tx.hull?1.2:1)*(p.pu==='peh'&&UN[k].cl==='cav'?1.15:1)*(p.pu==='ing'&&UN[k].sea?1.2:1)};
const bM=(k,sd)=>{const p=G.pl[sd];return(p.tx.mas?1.1:1)*(p.tx.arq?1.1:1)*(k==='tow'&&p.tx.gtow?1.4:1)};
// al terminar una mejora de vida, sube la vida de lo que ya existe
function applyTx(sd,k){const sc=(e,f)=>{e.mhp=Math.round(e.mhp*f);e.hp=Math.min(e.mhp,e.hp*f)};
 if(k==='hull')for(const u of units)if(u.sd===sd&&UN[u.k].sea)sc(u,1.2);
 if(k==='sant'||k==='eli')for(const u of units)if(u.sd===sd&&(k==='sant'?u.k==='mon':isUU(u.k,G.pl[sd])))sc(u,k==='sant'?1.5:1.25);
 if(k==='mas'||k==='arq')for(const b of blds)if(b.sd===sd)sc(b,1.1);if(k==='gtow')for(const b of blds)if(b.sd===sd&&b.k==='tow')sc(b,1.4)}
// conversión: qué puede convertir un sanador
function convOk(u,t){if(!t||t.sd===u.sd||t.hp<=0||t.k==='her'||t.nom||t.gar)return 0;const p=G.pl[u.sd];if(t.b)return p.tx.redm&&t.pr>=1&&!['tc','cas','wall','gate','farm'].includes(t.k);if(t.k==='sie')return p.tx.redm;return 1}
function convert(u,t){const was=t.sd;t.sd=u.sd;G.pl[u.sd].st.cv=(G.pl[u.sd].st.cv||0)+1;u.fz=G.time+(G.pl[u.sd].tx.illu?18:30);
 if(t.b){for(const id of t.g||[]){const q=ents.get(id);if(q){q.gar=0;const f=freeNear(q.x,q.y);q.x=f[0]+.5;q.y=f[1]+.5;order(q,{t:'idle'})}}t.g=[];t.q=[];t.qt=0;t.rep=null;t.rx=undefined;stamp(t,1)}
 else{t.slp=0;t.st=undefined;order(t,{t:'idle'})}
 for(let i=0;i<10;i++)fx.push({x:t.x+(t.b?t.s/2:0)+(Math.random()-.5)*.6,y:t.y+(t.b?t.s/2:0)+(Math.random()-.5)*.6,z:.3+Math.random()*.6,k:'heal',s:1.2,t:0,vx:0,vy:0,vz:.8,l:1.2});recount();evt('conv',{t,was,sd:u.sd})}
// qué entrena un edificio: el fuerte mapuche entrena la tropa única de su pueblo
function trOf(b){const D=BL[b.k];if(!D.tr)return null;if(b.k!=='cas')return D.tr;const u=puOf(G.pl[b.sd]);return u?[u.uu,'tre']:D.tr}
const tradeGold=(a,b)=>{const p=ctr(a),q=ctr(b),d=Math.hypot(p[0]-q[0],p[1]-q[1]);return Math.round(d*d/60+d*.3)};
// recua de comercio: une el mercado más cercano con el más lejano
function autoTrade(u,dest){const M=blds.filter(b=>b.sd===u.sd&&b.k==='mar'&&b.pr>=1);if(M.length<2){if(dest&&u.sd===0)evt('oneMar',u);return 0}
 let b=dest||M.reduce((a,c)=>Math.hypot(c.x-u.x,c.y-u.y)<Math.hypot(a.x-u.x,a.y-u.y)?c:a);let o=null,od=-1;for(const c of M)if(c!==b){const d=Math.hypot(c.x-b.x,c.y-b.y);if(d>od){od=d;o=c}}if(dest){let h=null,hd=1e9;for(const c of M)if(c!==b){const d=Math.hypot(c.x-u.x,c.y-u.y);if(d<hd){hd=d;h=c}}o=h}
 order(u,{t:'trade',m:[o.id,b.id],i:0,ld:0});return 1}
// maravillas: la que resiste WON_T segundos gana
function wonders(dt){G.wnT??=[0,0];for(let s=0;s<2;s++){const w=blds.some(b=>b.sd===s&&b.k==='won'&&b.pr>=1);if(!w){G.wnT[s]=0;continue}if(!G.wnT[s]){evt('wonder',s);if(s===0)G.ai.next=Math.min(G.ai.next,G.time+25)}G.wnT[s]+=dt;if(G.wnT[s]>=WON_T&&!G.over&&G.o.mis==null){G.over=s?'lose':'win';G.why='won';evt('over',G.over)}}}
function recount(){for(const p of G.pl){p.pop=0;p.cap=0}for(const u of units)G.pl[u.sd].pop++;for(const b of blds)if(b.pr>=1&&BL[b.k].pop)G.pl[b.sd].cap+=BL[b.k].pop+(b.sd?0:popL(b));for(const p of G.pl)p.cap=Math.min(POPMAX,p.cap);if(G.capX)G.pl[0].cap=Math.min(260,G.pl[0].cap+G.capX)}
// ---- relieve: altura en cada esquina de casilla (se recalcula desde la semilla)
let HGT=new Float32Array((N+1)*(N+1)),HMAX=0;
function buildH(){HGT.fill(0);HMAX=0;if(!G.hl)return;const r=rngf(G.o.seed+77),M=N+1,L=[],wat=(x,y,R)=>{for(let b=Math.max(0,y-R|0);b<=Math.min(N-1,y+R);b++)for(let a=Math.max(0,x-R|0);a<=Math.min(N-1,x+R);a++)if(G.ter[idx(a,b)]>=3&&Math.hypot(a+.5-x,b+.5-y)<R)return Math.hypot(a+.5-x,b+.5-y);return R};
 if(G.o.map==='valle')L.push([40,40,11,2.1]);for(let k=0,t=0;k<(G.o.map==='bosque'?4:3)&&t<200;t++){const x=6+r()*68,y=6+r()*68,R=7+r()*4,h=1.25+r()*.8;if(y<x+R*.8||G.pl.some(p=>Math.hypot(p.hx-x,p.hy-y)<13.5+R||Math.hypot(p.hx-y,p.hy-x)<13.5+R)||L.some(q=>Math.hypot(q[0]-x,q[1]-y)<q[2]+R-2)||wat(x,y,R*.6)<R*.6)continue;k++;L.push([x,y,R,h]);L.push([y,x,R,h])}
 for(let y=0;y<M;y++)for(let x=0;x<M;x++){let h=0;for(const[a,b,R,H]of L){const d=Math.hypot(x-a,y-b)+Math.sin(Math.atan2(y-b,x-a)*3+a+b)*.6;if(d<R){let t=Math.min(1,(1-d/R)*1.9);t=t*t*(3-2*t);h=Math.max(h,H*t)}}if(h>0){h*=Math.min(1,Math.max(0,(wat(x,y,4.5)-1)/3.5));const e=Math.min(x,y,N-x,N-y);h*=Math.min(1,e/4)}HGT[y*M+x]=h;if(h>HMAX)HMAX=h}}
function Hg(x,y){if(!HMAX)return 0;const M=N+1;x=x<0?0:x>N-.001?N-.001:x;y=y<0?0:y>N-.001?N-.001:y;const i=x|0,j=y|0,a=x-i,b=y-j,q=j*M+i;return(HGT[q]*(1-a)+HGT[q+1]*a)*(1-b)+(HGT[q+M]*(1-a)+HGT[q+M+1]*a)*b}
function steep(x,y,s){if(!HMAX)return 0;let a=9,b=-9;for(let j=0;j<=s;j++)for(let i=0;i<=s;i++){const h=HGT[(y+j)*(N+1)+x+i];if(h<a)a=h;if(h>b)b=h}return b-a}
// ---- día, noche y lluvia
function night(){if(G.o.wx===0)return 0;const p=((G.time+(G.o.t0??50))%DAY)/DAY,S=(a,b)=>{const t=Math.max(0,Math.min(1,(p-a)/(b-a)));return t*t*(3-2*t)};return S(.56,.67)*(1-S(.9,.99))}
function rain(){if(G.o.wx===0)return 0;const k=Math.floor(G.time/310),r=rngf(G.o.seed+k*31+5),on=r()<.62,st=70+r()*110,du=55+r()*40,t=G.time-k*310-st;return!on||t<0||t>du?0:Math.min(1,t/8,(du-t)/8)}
// ---- rutas A*
const gS=new Float32Array(NN),fS=new Float32Array(NN),par=new Int32Array(NN),mark=new Uint32Array(NN),clo=new Uint32Array(NN);let gen=0;const heap=new Int32Array(NN*8);
function route(sx,sy,x0,y0,x1,y1,adj,sd){ // rectángulo destino; adj=basta quedar pegado
 gen++;let hn=0;const h=(x,y)=>{const dx=Math.max(x0-x,0,x-x1),dy=Math.max(y0-y,0,y-y1);return Math.max(dx,dy)+.414*Math.min(dx,dy)};
 const push=i=>{let c=hn++;while(c){const p=(c-1)>>1;if(fS[heap[p]]<=fS[i])break;heap[c]=heap[p];c=p}heap[c]=i};
 const pop=()=>{const t=heap[0],l=heap[--hn];let c=0;for(;;){let k=c*2+1;if(k>=hn)break;if(k+1<hn&&fS[heap[k+1]]<fS[heap[k]])k++;if(fS[heap[k]]>=fS[l])break;heap[c]=heap[k];c=k}heap[c]=l;return t};
 const s=idx(sx,sy);gS[s]=0;fS[s]=h(sx,sy);par[s]=-1;mark[s]=gen;push(s);let best=s,bh=h(sx,sy),end=-1,it=0;
 while(hn){const i=pop();if(clo[i]===gen)continue;clo[i]=gen;const x=i%N,y=(i/N)|0,hh=h(x,y);if(hh<bh){bh=hh;best=i}
  if(hh<=(adj?1.42:0)){end=i;break}if(++it>5200)break;
  for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){if(!dx&&!dy)continue;const X=x+dx,Y=y+dy;if(!inb(X,Y))continue;const j=idx(X,Y);if(clo[j]===gen||shut(j,sd))continue;if(dx&&dy&&(shut(idx(X,y),sd)||shut(idx(x,Y),sd)))continue;
   const g=gS[i]+(dx&&dy?1.414:1);if(mark[j]!==gen||g<gS[j]){mark[j]=gen;gS[j]=g;fS[j]=g+h(X,Y)*1.001;par[j]=i;push(j)}}}
 const ok=end>=0;if(!ok)end=best;const P=[];for(let i=end;i>=0;i=par[i])P.push([i%N+.5,((i/N)|0)+.5]);P.reverse();return{P,ok}}
function clear(x0,y0,x1,y1,sd){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/.22)||1,ox=-(y1-y0)/d*.27||0,oy=(x1-x0)/d*.27||0;
 for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;if(shut(idx((x+ox)|0,(y+oy)|0),sd)||shut(idx((x-ox)|0,(y-oy)|0),sd))return false}return true}
function smooth(P,ux,uy,sd){const O=[];let c=[ux,uy],i=0;while(i<P.length){let j=Math.min(P.length-1,i+14);while(j>i&&!clear(c[0],c[1],P[j][0],P[j][1],sd))j--;O.push(P[j]);c=P[j];i=j+1}return O}
function freeNear(x,y,R=9){x|=0;y|=0;for(let r=0;r<=R;r++){let b=null,bd=1e9;for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r||!inb(x+dx,y+dy)||(W_?shut(idx(x+dx,y+dy)):blk[idx(x+dx,y+dy)]))continue;const d=dx*dx+dy*dy-(dx+dy)*.1;if(d<bd){bd=d;b=[x+dx,y+dy]}}if(b)return b}return[x,y]}
const spd=u=>{const v=spd0(u)*bfv(u,'sp');return u.o&&u.o.v?Math.min(v,u.o.v):v};
const spd0=u=>{const p=G.pl[u.sd];let s=uv(u.k,u.f,'sp');if(u.f==='m'&&UN[u.k].cl!=='cav'&&u.k!=='sie'&&u.k!=='vil')s*=1.1;if(u.k==='vil'&&p.tx.cart)s*=1.12;if(u.k==='mon'&&p.tx.fer)s*=1.15;if(UN[u.k].sea&&p.pu==='laf')s*=1.15;if(u.h&&HER[u.h].foot&&u.sp_)s*=.72;return s};
// avanza hacia un rectángulo; devuelve 1 si llegó (o quedó lo más cerca posible)
function nav(u,x0,y0,x1,y1,adj,dt,fx_,fy_){
 const key=x0+'_'+y0+'_'+x1+'_'+y1;
 if(u.nk!==key){if(G.time<(u.nt||0)||pathBudget<=0){if(u.pa)walk(u,dt);return 0}
  pathBudget--;u.nk=key;u.nt=G.time+.45+Math.random()*.2;let sx=u.x|0,sy=u.y|0;if(shut(idx(sx,sy),u.sd))[sx,sy]=freeNear(u.x,u.y);
  const r=route(sx,sy,x0,y0,x1,y1,adj,u.sd);u.ok=r.ok;let P=smooth(r.P,u.x,u.y,u.sd);if(!adj&&r.ok&&fx_!==undefined&&P.length)P[P.length-1]=[fx_,fy_];u.pa=P;u.pi=0;u.sk=0}
 if(!u.pa)return 1;return walk(u,dt)}
function face(u,dx,dy){const X=dx-dy,Y=dx+dy;if(X*X+Y*Y<1e-6)return;u.d=(Math.round(Math.atan2(-X,Y)/(Math.PI/4))+8)%8}
function walk(u,dt){const p=u.pa[u.pi];if(!p){u.pa=null;return 1}
 const dx=p[0]-u.x,dy=p[1]-u.y,d=Math.hypot(dx,dy),s=spd(u)*dt,last=u.pi===u.pa.length-1;
 if(d<=s+(last?.04:.16)){if(last&&d<.3&&!shut(idx(p[0]|0,p[1]|0),u.sd)){u.x=p[0];u.y=p[1]}u.pi++;if(u.pi>=u.pa.length){u.pa=null;return 1}return 0}
 const ox=u.x,oy=u.y;tryMove(u,dx/d*s,dy/d*s);u.an='walk';u.mv=1;
 // atasco
 u.sk=(u.sk||0)+dt;if(u.sk>.8){const m=Math.hypot(u.x-(u.lx||0),u.y-(u.ly||0));u.lx=u.x;u.ly=u.y;u.sk=0;if(m<.25){if(last&&d<1.6){u.pa=null;return 1}u.jam=(u.jam||0)+1;if(u.jam>2){u.jam=0;u.nk=null}else tryMove(u,(Math.random()-.5)*.5,(Math.random()-.5)*.5)}}
 u.fa=(u.fa||0)-dt;if(u.fa<=0||!u.pw){u.pw=1;face(u,dx,dy);u.fa=.12}return 0}
function tryMove(u,dx,dy){const w0=W_;W_=UN[u.k].sea?1:0;tryMove0(u,dx,dy);W_=w0}
function tryMove0(u,dx,dy){const nx=u.x+dx,ny=u.y+dy;if(nx<.2||ny<.2||nx>N-.2||ny>N-.2)return;const sd=u.sd,cur=shut(idx(u.x|0,u.y|0),sd);
 if(cur||!shut(idx(nx|0,ny|0),sd)){u.x=nx;u.y=ny}else if(!shut(idx(nx|0,u.y|0),sd))u.x=nx;else if(!shut(idx(u.x|0,ny|0),sd))u.y=ny}
// ---- distancias y búsqueda
const eDist=(u,t)=>t.b?Math.hypot(Math.max(t.x-u.x,0,u.x-t.x-t.s),Math.max(t.y-u.y,0,u.y-t.y-t.s)):Math.max(0,Math.hypot(t.x-u.x,t.y-u.y)-.35);
const reach=(u,t)=>{const r=uv(u.k,u.f,'r');return r>1?r+(HMAX&&t!==u&&Hg(u.x,u.y)-Hg(t.x,t.y)>.5?1:0)+(u.k!=='mon'&&G.pl[u.sd].tx.arr1?1:0)+(u.k==='sie'&&G.pl[u.sd].tx.sieng?1:0)+(G.pl[u.sd].pu==='ing'&&UN[u.k].cl==='arc'&&u.k!=='mon'?1:0):.62+r+(t.b?.25:0)};
const ctr=e=>e.b?[e.x+e.s/2,e.y+e.s/2]:[e.x,e.y];
function around(x,y,R,fn){const a=Math.max(0,(x-R)|0),b=Math.min(N-1,(x+R)|0),c=Math.max(0,(y-R)|0),d=Math.min(N-1,(y+R)|0);for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){const L=cells[idx(i,j)];if(L)for(const u of L)fn(u)}}
function foe(u,R,bldg){let b=null,bd=1e9;const mel=uv(u.k,u.f,'r')<1.2,bo=UN[u.k].bOnly;around(u.x,u.y,R,t=>{if(t.sd===u.sd||t.hp<=0||bo||(mel&&!UN[u.k].sea&&UN[t.k].sea))return;const d=Math.hypot(t.x-u.x,t.y-u.y)+(t.k==='vil'?1.5:0);if(d<bd&&d<R+1.5){bd=d;b=t}});
 if(u.k==='sie'||(!b&&bldg)){let q=null;bd=1e9;for(const t of blds)if(t.sd!==u.sd&&t.hp>0){const d=eDist(u,t)+(t.k==='farm'||t.k==='wall'||t.k==='cor'?7:t.k==='gate'?5:0)-(BL[t.k].a?1.5:0);if(d<R&&d<bd){bd=d;q=t}}if(q)b=q}return b}
const dropFor=(u,r)=>{let b=null,bd=1e9;const sea=UN[u.k].sea;for(const t of blds)if(t.sd===u.sd&&t.pr>=1&&BL[t.k].drop&&BL[t.k].drop.includes(r)&&(!sea||t.k==='dock')){const d=eDist(u,t);if(d<bd){bd=d;b=t}}return b};
const open_=r=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(inb(r.x+a,r.y+b)&&!blk[idx(r.x+a,r.y+b)])return 1;return 0};
function nearRes(k,x,y,R=12,skip,sd){let b=null,bd=R;const kinds=k==='food'?['ani','ber']:k==='wood'?['tree']:k==='fish'?['fish']:[k];for(const r of G.res){if(!kinds.includes(r.k)||r.a<=0||r===skip||(r.ty==='pum'&&!r.dd))continue;if(r.k==='ani'&&((sd!==undefined&&r.sd!=null&&r.sd!==sd)||(r.pen&&!r.dd&&(sd===undefined||penned(r.pen).length<=2))))continue;const d=Math.hypot(r.x-x,r.y-y)+(r.w||0)*.7;if(d<bd&&(r.k==='ani'||open_(r))){bd=d;b=r}}return b}
const farmFree=(u,x,y,R=14)=>{let b=null,bd=R;for(const t of blds)if(t.sd===u.sd&&t.k==='farm'&&t.pr>=1){const w=t.w&&ents.get(t.w);if(w&&w!==u&&w.o.fid===t.id)continue;const d=Math.hypot(t.x+1.5-x,t.y+1.5-y);if(d<bd){bd=d;b=t}}return b};
// ---- órdenes
function order(u,o){u.o=o;u.nk=null;u.pa=null;u.nt=0;u.sw=0;u.jam=0}
function gather(u,r){order(u,{t:'gather',rid:r.id,rk:r.k});if(u.cr&&u.cr!==RK[r.k].r){u.c=0;u.cr=null}}
function farmIt(u,b){b.w=u.id;order(u,{t:'gather',fid:b.id,rk:'farm'});if(u.cr&&u.cr!=='food'){u.c=0;u.cr=null}}
function workAfter(u,b){ // qué hacer al terminar una construcción
 const o=u.o.prev;while(u.bq&&u.bq.length){const n=ents.get(u.bq.shift());if(n&&n.pr<1&&n.hp>0)return order(u,{t:'build',id:n.id,prev:o})}let t=null,bd=9;for(const q of blds)if(q.sd===u.sd&&q.pr<1&&eDist(u,q)<bd){bd=eDist(u,q);t=q}
 if(b.k==='farm'&&(!b.w||!ents.get(b.w)||ents.get(b.w).o.fid!==b.id))return farmIt(u,b);
 if(t)return order(u,{t:'build',id:t.id,prev:o});
 const c=ctr(b);if(b.k==='camp'){let r=null,bd=9;for(const k of['wood','gold','stone']){const q=nearRes(k,c[0],c[1],7);if(q){const d=Math.hypot(q.x-c[0],q.y-c[1]);if(d<bd){bd=d;r=q}}}if(r)return gather(u,r)}
 if(b.k==='mill'){const r=nearRes('food',c[0],c[1],8,null,u.sd);if(r)return gather(u,r)}
 if(o&&o.t==='gather'){if(o.fid){const f=ents.get(o.fid);if(f)return farmIt(u,f)}const r=resById(o.rid)||nearRes(RK[o.rk]?RK[o.rk].r:'wood',u.x,u.y,20,null,u.sd);if(r)return gather(u,r)}
 order(u,{t:'idle'})}
function placeOk(k,x,y,sd){const s=BL[k].s;if(x<0||y<0||x+s>N||y+s>N)return 0;if(BL[k].shore&&!shoreOk(x,y,s))return 0;if(k!=='wall'&&steep(x,y,s)>.34)return 0;for(let j=y;j<y+s;j++)for(let i=x;i<x+s;i++){if(!inb(i,j))return 0;const q=idx(i,j);const w=bldAt[q];if(k==='gate'&&w&&w.k==='wall'&&w.sd===sd)continue;if(blk[q]||w||G.ter[q]>=4||(sd===0&&!G.ex[q]))return 0}
 for(const u of units)if(u.sd!==sd&&u.x>x&&u.y>y&&u.x<x+s&&u.y<y+s)return 0;return 1}
const shoreOk=(x,y,s)=>{let n=0;for(let j=y-1;j<=y+s;j++)for(let i=x-1;i<=x+s;i++)if((i<x||j<y||i>=x+s||j>=y+s)&&inb(i,j)&&G.ter[idx(i,j)]===5)n++;return n>=2};
function train(b,k){const p=G.pl[b.sd],c=uv(k,p.f,'c');if(!(trOf(b)||[]).includes(k))return'No disponible';if(b.q.length>=8)return'La cola está llena';if(!can(p,c))return lack(p,c);if(p.age<UN[k].age)return'Necesitas la '+AGEN[UN[k].age];pay(p,c);b.q.push({u:k});return 0}
const heroOf=sd=>units.find(u=>u.sd===sd&&u.k==='her');
const heroQ=sd=>blds.some(b=>b.sd===sd&&b.q.some(q=>q.h));
function setH(u,h,nom){const D=HER[h];u.h=h;u.nom=nom||D.n;if(!nom||nom===D.n){if(D.sk)u.sp_=D.sk}evt('hero',u);return u}
// héroes disponibles: algunos se ganan en la campaña
const puhD=pu=>(PUH[pu]||[]).filter(h=>!HER[h].lk||typeof cpX!=='undefined'&&cpX.includes(HER[h].lk));
function trainH(b,h){const p=G.pl[b.sd],c=UN.her.c;if(G.o.mis!=null&&G.o.mis!==PUE||!puhD(p.pu).includes(h))return'No disponible';if(p.age<UN.her.age)return'Necesitas la '+AGEN[UN.her.age];if(heroOf(b.sd)||heroQ(b.sd))return'Solo puedes tener un héroe a la vez';if((p.hcd||0)>G.time)return`Podrás llamar a otro héroe en ${Math.ceil(p.hcd-G.time)} s`;if(b.q.length>=8)return'La cola está llena';if(!can(p,c))return lack(p,c);pay(p,c);b.q.push({u:'her',h});return 0}
const cryIn=u=>Math.max(0,(u.cy||0)-G.time);
function cry(u){if(!u||u.hp<=0||cryIn(u)>0)return 0;const D=HER[u.h]||HER[u.f==='m'?'cau':'val'];let n=0;u.cy=G.time+CRY_CD;around(u.x,u.y,CRY_R,q=>{if(q.sd!==u.sd||q.gar||q.hp<=0||q.k==='vil'||UN[q.k].civ||Math.hypot(q.x-u.x,q.y-u.y)>CRY_R)return;n++;q.bf={t:G.time+CRY_T,at:D.at||1,df:D.df||1,sp:D.sp||1,rl:D.rl||1};if(D.heal)q.hp=Math.min(q.mhp,q.hp+q.mhp*D.heal);if(EPI)puff(q.x,q.y,.3,'heal',1.6)});if(u.sd===0)G.ct.cry=Math.max(G.ct.cry||0,n);evt('hcry',{u,n});return n||1}
const bfv=(u,k)=>u.bf&&u.bf.t>G.time?u.bf[k]:1;
const lack=(p,c)=>{for(const r in c)if(p[r]<c[r])return'Falta '+RN[r]};
function txOk(p,k){const t=TX[k];if(p.tx[k]||p.age<t.age||(t.req&&!p.tx[t.req]))return 0;if(k==='age2')return p.age===1;if(k==='age3')return p.age===2;if(k==='age4'){const sd=G.pl.indexOf(p);return p.age===3&&blds.some(b=>b.sd===sd&&b.pr>=1&&(b.k==='cas'||b.k==='unv'))}return 1}
const txBusy=(sd,k)=>blds.some(b=>b.sd===sd&&b.q.some(q=>q.x===k));
function research(b,k){const p=G.pl[b.sd];if(!txOk(p,k)||txBusy(b.sd,k))return'No disponible';if(!can(p,TX[k].c))return lack(p,TX[k].c);if(b.q.length>=8)return'La cola está llena';pay(p,TX[k].c);b.q.push({x:k});return 0}
function cancelQ(b,i){const q=b.q[i];if(!q)return;const p=G.pl[b.sd];pay(p,q.u?uv(q.u,p.f,'c'):TX[q.x].c,-1);b.q.splice(i,1);if(!i)b.qt=0}
// ---- combate
function atkOf(u){const p=G.pl[u.sd];let a=uv(u.k,u.f,'a');if(u.k==='vil')return a;if(uv(u.k,u.f,'r')>1){if(p.tx.arr1)a+=1;if(p.tx.arr2)a+=2;if(p.tx.arr3)a+=2;if(p.tx.chem)a+=1}else if(u.k!=='mon'){if(p.tx.atk1)a+=2;if(p.tx.atk2)a+=3;if(p.tx.atk3)a+=2}if(isUU(u.k,p)&&p.tx.eli)a+=3;if(UN[u.k].sea&&p.tx.hull)a+=1;return a}
function armOf(u,i){const p=G.pl[u.sd];let a=uv(u.k,u.f,'ar')[i];if(u.k!=='vil'){if(p.tx.arm1)a+=1;if(p.tx.arm2)a+=2;if(p.tx.arm3)a+=2;if(u.f==='e'&&(u.k==='inf'||u.k==='spe'))a+=1}return a}
const alt=(u,t)=>HMAX?Hg(u.x,u.y)-Hg(t.x,t.y):0;
function dmgTo(u,t){const h=t.b?0:alt(u,t),d=dmg0(u,t)*bfv(u,'at')*(u.pw||1);return h>.5?d*1.25:h<-.5?Math.max(1,d*.8):d}
function dmg0(u,t){let a=atkOf(u);const B=UN[u.k].bo||{},rg=uv(u.k,u.f,'r')>1,cl=t.b?'bld':uv(t.k,t.f,'cl');let bo=B[cl]||0;if(Array.isArray(bo))bo=bo[u.f==='m'?0:1];
 if(u.f==='m'&&u.k!=='uni'&&!rg&&u.k!=='vil'){let near=0;around(u.x,u.y,4,q=>{if(q.k==='uni'&&q.sd===u.sd)near=1});if(near)a+=2}
 if(t.b){if(rg&&u.k!=='sie')return u.k==='uni'?5:2;return (a+bo)*(u.k==='sie'&&G.pl[u.sd].tx.sieng?1.2:1)}
 const ar=u.k==='uni'&&u.f==='e'?armOf(t,1)*.4:armOf(t,rg?1:0);return Math.max(1,a+bo-ar)}
function hurt(t,d,by){if(t.hp<=0||t.dead)return;if(t.bf)d*=bfv(t,'df');if(t.k==='tc'&&t.sd===0&&G.pb&&t.hp-d<1)return saqueo(t);t.hp-=d;t.ht=G.time;if(by){t.by=by.id;if(t.b&&G.time-(t.hp_||0)>1.5&&by.hp>0){t.hp_=G.time;const c=ctr(t);around(c[0],c[1],13,q=>{if(q.sd===t.sd&&q.o.t==='idle'&&q.k!=='vil'&&q.k!=='mon'&&q.st!=='pas'&&q.st!=='hold'&&!(q.k==='sie'&&!by.b))order(q,{t:'atk',id:by.id,au:1,hx:q.x,hy:q.y})})}if(!t.b&&t.o.t==='idle'&&t.k!=='mon'&&by.hp>0&&!t.gar&&t.st!=='pas'&&!(t.st==='hold'&&eDist(t,by)>reach(t,by)+.3)){if((t.k!=='vil'||t.sd===1)&&!UN[t.k].civ&&!(uv(t.k,t.f,'r')<1.2&&UN[by.k]&&UN[by.k].sea))order(t,{t:'atk',id:by.id,au:1,hx:t.x,hy:t.y})}
  if(t.sd===1){G.ai.alert=G.time;G.ai.ax=t.x;G.ai.ay=t.y}else{if(t.k==='tc')G.ct.tc=1;evt('hit',t)}}
 if(t.hp<=0)kill(t,by)}
function kill(t,by){t.dead=1;if(t.rel){const r=G.rel[t.rel-1];r.by=0;r.x=t.x;r.y=t.y}if(t.k==='tem')for(const r of G.rel)if(r.in===t.id){r.in=0;const f=freeNear(t.x+1+Math.random(),t.y+3.5);r.x=f[0]+.5;r.y=f[1]+.5}t.hp=0;ents.delete(t.id);G.E.splice(G.E.indexOf(t),1);const bs=by?by.sd:1-t.sd;
 if(t.b){blds.splice(blds.indexOf(t),1);stamp(t,0);for(const id of t.g||[]){const u=ents.get(id);if(u){u.gar=0;const f=freeNear(u.x,u.y);u.x=f[0]+.5;u.y=f[1]+.5;order(u,{t:'idle'})}}rubble.push({x:t.x,y:t.y,s:t.s,t:G.time,flat:BL[t.k].flat});if(EPI&&!BL[t.k].flat&&t.pr>=1){if(t.k!=='wall')falls.push({b:{...t},t:G.time});deb(t.x+t.s/2,t.y+t.s/2,.6,t.s*5,t.s*.35);for(let i=0;i<t.s*4;i++)puff(t.x+Math.random()*t.s,t.y+Math.random()*t.s,.2+Math.random(),i%2?'dark':'dust',2.6)}if(t.k!=='wall')evt('boom',[t.x+t.s/2,t.y+t.s/2,t.s*.26]);G.pl[bs].st.b++;for(let i=0;i<t.s*7;i++)puff(t.x+Math.random()*t.s,t.y+Math.random()*t.s,Math.random()*1.2,'dust',1.6);evt('sfx',[t.s>2&&!BL[t.k].flat?'derr':'fall',t.x,t.y,1]);evt('lostb',t)}
 else{units.splice(units.indexOf(t),1);G.pl[bs].st.k++;if(bs===0&&by&&!by.b&&by.hp>0&&alt(by,t)>.5)G.ct.hill++;G.pl[t.sd].st.l++;if(EPI)for(let i=0;i<3;i++)puff(t.x+Math.random()*.6-.3,t.y+Math.random()*.6-.3,.08,'dust',.8);if(t.k==='her'){G.pl[t.sd].hcd=G.time+HERO_CD;evt('hdie',t)}corpses.push({f:t.f,k:t.sp_||t.k,v:t.id%2,x:t.x,y:t.y,d:t.d,t:G.time});evt('sfx',[t.k==='vil'&&t.id%2?'dief':'die'+(t.id%3),t.x,t.y,.6])}recount()}
// chispas (sp) y escombros (deb): solo con los efectos épicos
function spark(x,y,z,n=5){if(!EPI||fx.length>800)return;for(let i=0;i<n;i++)fx.push({x,y,z,k:'sp',s:.7+Math.random()*.6,t:0,vx:(Math.random()-.5)*3.4,vy:(Math.random()-.5)*3.4,vz:.6+Math.random()*2.2,g:9,l:.18+Math.random()*.2})}
function deb(x,y,z,n,R){if(!EPI||fx.length>800)return;for(let i=0;i<n;i++)fx.push({x:x+(Math.random()-.5)*R*2,y:y+(Math.random()-.5)*R*2,z:z*Math.random()+.1,k:'deb',s:.5+Math.random()*1.1,c:Math.random()*4|0,a:Math.random()*6,t:0,vx:(Math.random()-.5)*3,vy:(Math.random()-.5)*3,vz:1.5+Math.random()*3.2,g:8,l:1.1+Math.random()*.9})}
function puff(x,y,z,k,s=1){if(fx.length<(EPI?900:420))fx.push({x,y,z,k,s,t:0,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35,vz:.25+Math.random()*.4,l:.8+Math.random()*.8})}
function shoot(from,x,y,z,t,p,dmg){if(EPI&&p==='arrow'&&dmg&&shots.length<260&&Math.random()<.65){const a=Math.random()*6.28,r=.35+Math.random()*.7,c=ctr(t);shoot({id:0,sd:from.sd},x+Math.random()*.3-.15,y+Math.random()*.3-.15,z,{x:c[0]+Math.cos(a)*r,y:c[1]+Math.sin(a)*r,id:0},p,0)}const c=ctr(t),tx=c[0]+(t.b?0:(Math.random()-.5)*.15),ty=c[1],d=Math.hypot(tx-x,ty-y),v=p==='ball'?26:p==='cannon'?11:p==='rock'?9:10;shots.push({x,y,z,sx:x,sy:y,sz:z,tx,ty,id:t.id,by:from.id,sd:from.sd,p,dmg,big:from.k==='tre'?1:0,T:Math.max(.08,d/v),t:0,h:p==='arrow'?d*.13:p==='cannon'?d*.09:p==='rock'?d*.12:0});}
function strike(u){const t=ents.get(u.o.id);if(!t)return;const p=uv(u.k,u.f,'p');const c=ctr(t);const dx=c[0]-u.x,dy=c[1]-u.y,d=Math.hypot(dx,dy)||1;
 if(p==='ball'&&rain()>.3&&Math.random()<.35){for(let i=0;i<4;i++)puff(u.x+dx/d*.6,u.y+dy/d*.6,.7,'smoke',.5);evt('sfx',['click',u.x,u.y,.8])}
 else if(p){shoot(u,u.x+dx/d*.45,u.y+dy/d*.45,u.k==='sie'?.42:.75,t,p,dmgTo(u,t));if(p==='ball'||p==='cannon'){for(let i=0;i<(p==='ball'?5:14);i++)puff(u.x+dx/d*(.7+Math.random()*.5),u.y+dy/d*(.7+Math.random()*.5),p==='ball'?.75:.45,'smoke',p==='ball'?.7:1.4);fx.push({x:u.x+dx/d*.8,y:u.y+dy/d*.8,z:p==='ball'?.75:.45,k:'flash',s:p==='ball'?.7:1.6,t:0,vx:0,vy:0,vz:0,l:.12})}
  evt('sfx',[p==='cannon'?'cannon':p==='ball'?'gun':u.f==='e'?'xbow':'bow',u.x,u.y,p==='cannon'?1:.6])}
 else{hurt(t,dmgTo(u,t),u);evt('sfx',[u.k==='sie'?'club0':u.f==='e'&&u.k!=='vil'?'sword'+(Math.random()*3|0):u.k==='cav'||u.k==='spe'?'sword'+(Math.random()*3|0):'club'+(Math.random()*2|0),u.x,u.y,.5]);if(EPI&&!t.b){const X=(u.x+c[0])/2,Y=(u.y+c[1])/2;if(u.f==='e'||u.k==='cav'||u.k==='spe'||t.f==='e')spark(X,Y,.62,4+(Math.random()*4|0));puff(X,Y,.06,'dust',.45);if(u.k==='cav'||u.k==='her')puff(u.x,u.y,.05,'dust',.8)}if(t.b)for(let i=0;i<(u.k==='sie'?6:1);i++)puff(u.x+dx/d*.6,u.y+dy/d*.6,.4,'dust',.5)}}
const DUR=.78;
function swing(u,t,dt){const c=ctr(t);face(u,c[0]-u.x,c[1]-u.y);if(u.cd<=0){u.sw=1;u.swt=0;u.hd=0;u.cd=uv(u.k,u.f,'rl')*(u.bf&&uv(u.k,u.f,'r')>1?bfv(u,'rl'):1)}}
function breach(u,o){let b=null,bd=3.4;for(const t of blds)if(t.sd!==u.sd&&!BL[t.k].flat&&t.id!==o.id){const d=eDist(u,t)+(t.k==='wall'?0:t.k==='gate'?.3:1);if(d<bd){bd=d;b=t}}if(!b)return 0;const bk=o.t==='atk'&&o.back?o.back:{...o};u.o={t:'atk',id:b.id,au:1,br:1,back:bk};u.nk=null;u.pa=null;u.nt=0;return 1}
function chase(u,t,dt){const R=reach(u,t);if(u.k==='sie'&&u.f==='e'&&eDist(u,t)<1.6&&!t.b){}
 if(eDist(u,t)<=R){u.pa=null;u.nk=null;swing(u,t,dt);return 1}
 if(t.b)nav(u,t.x,t.y,t.x+t.s-1,t.y+t.s-1,1,dt);else nav(u,t.x|0,t.y|0,t.x|0,t.y|0,0,dt);
 if(!u.pa&&u.nk&&u.ok===false&&eDist(u,t)>1.2&&u.k!=='mon'&&!u.o.br&&(u.bz=(u.bz||0)-dt)<=0){u.bz=1;if(breach(u,u.o))return 0}
 if(!u.pa&&u.nk&&!t.b&&eDist(u,t)<1.4)tryMove(u,(t.x-u.x)*dt*2,(t.y-u.y)*dt*2);return 0}
// tropas dormidas: despiertan por contagio, no todas a la vez
function wake(u){if(!u.slp)return;u.slp=0;for(const q of units)if(q.slp&&q.sd===u.sd&&Math.hypot(q.x-u.x,q.y-u.y)<4.5)q.wk_=G.time+1.5+Math.random()*3}
function upUnit(u,dt){if(u.wk_&&G.time>u.wk_){u.wk_=0;wake(u)}u.cd-=dt;u.ft+=dt;u.mv=0;if(u.gar)return;
 if(u.sw){u.an='atk';u.swt+=dt;if(!u.hd&&u.swt>DUR*.62){u.hd=1;if(u.o.id)strike(u)}if(u.swt>=DUR)u.sw=0;return}
 u.an='idle';const o=u.o;u.pw=u.pa?u.pw:0;
 if(shut(idx(u.x|0,u.y|0),u.sd)){const f=freeNear(u.x,u.y);const dx=f[0]+.5-u.x,dy=f[1]+.5-u.y,d=Math.hypot(dx,dy)||1;u.x+=dx/d*dt*2.5;u.y+=dy/d*dt*2.5;return}
 switch(o.t){
 case'idle':{if(u.k==='fis'&&(u.sc=(u.sc||Math.random())-dt)<0){u.sc=2;const r=nearRes('fish',u.x,u.y,14);if(r)gather(u,r);break}
  if(u.k==='trd'&&(u.sc=(u.sc||Math.random())-dt)<0){u.sc=2;autoTrade(u);break}
  if(u.k==='mon'){heal(u,dt);if(!u.hl&&u.st!=='pas'&&u.st!=='hold'&&G.time>=(u.fz||0)&&(u.cs=(u.cs||Math.random())-dt)<0){u.cs=1.2;const t=foe(u,u.st==='def'?4:5.5,0);if(t&&convOk(u,t))order(u,{t:'conv',id:t.id,au:1,hx:u.x,hy:u.y})}break}
  if(u.st==='pas'&&u.k!=='vil')break;
  if((u.sc=(u.sc||Math.random())-dt)<0){u.sc=.45+Math.random()*.2;if(u.k!=='vil'&&!UN[u.k].civ){const R0=u.st==='hold'?reach(u,u)+.3:Math.max(6.5,reach(u,u));const t=foe(u,u.slp?Math.min(2.4,R0):R0,1);if(t)wake(u);if(t&&(u.st!=='hold'||eDist(u,t)<=reach(u,t)+.2)&&(!t.b||u.sd===1||eDist(u,t)<5))order(u,{t:'atk',id:t.id,au:1,hx:u.x,hy:u.y})}}break}
 case'move':case'amove':{if(o.t==='amove'&&u.k==='mon'){heal(u,dt,1);if(u.hl)break}
  if(o.t==='amove'&&u.k!=='mon'&&(u.sc=(u.sc||0)-dt)<0){u.sc=.4;const t=foe(u,Math.max(6.5,reach(u,u)),1);if(t){u.o={t:'atk',id:t.id,au:1,back:o};u.nk=null;u.pa=null;break}}
  if(nav(u,o.x|0,o.y|0,o.x|0,o.y|0,0,dt,o.x,o.y)){if(o.t==='amove'&&u.ok===false&&u.k!=='mon'&&u.k!=='vil'&&Math.hypot(o.x-u.x,o.y-u.y)>3&&breach(u,o))break;order(u,{t:'idle'})}break}
 case'pat':{o.x=o.leg?o.ax:o.bx;o.y=o.leg?o.ay:o.by;if(u.k==='mon'){heal(u,dt,1);if(u.hl)break}else if((u.sc=(u.sc||0)-dt)<0){u.sc=.4;const t=foe(u,Math.max(6.5,reach(u,u)),1);if(t&&(!t.b||eDist(u,t)<5)){u.o={t:'atk',id:t.id,au:1,back:o};u.nk=null;u.pa=null;break}}
  if(nav(u,o.x|0,o.y|0,o.x|0,o.y|0,0,dt,o.x,o.y)){o.leg=o.leg?0:1;u.nk=null;u.pa=null;u.nt=G.time+.6}break}
 case'exp':explore(u,o,dt);break;
 case'atk':{const t=ents.get(o.id);const end=()=>{if(o.back)order(u,o.back);else order(u,{t:'idle'})};if(!t||t.gar){const q=u.k!=='vil'&&foe(u,6.5,1);if(q)u.o={...o,id:q.id,au:1};else end();u.nk=null;u.pa=null;break}
  if(o.au&&!o.back&&u.sd===0&&Math.hypot(u.x-o.hx,u.y-o.hy)>(u.st==='def'?4:9)){order(u,{t:'move',x:o.hx,y:o.hy});break}
  if(o.au&&u.st==='hold'&&!u.sw&&eDist(u,t)>reach(u,t)+.2){end();break}
  chase(u,t,dt);
  if(o.au&&(!o.br||(u.sc>.1||1))&&(u.sc=(u.sc||0)-dt)<0){u.sc=.8;if(!u.sw&&eDist(u,t)>reach(u,t)||t.b){const q=foe(u,t.b?5.5:4,0);if(q&&q!==t&&(u.k!=='sie'||q.b)){o.id=q.id;u.nk=null}}}break}
 case'build':{const b=ents.get(o.id);if(!b||(b.pr>=1&&b.hp>=b.mhp)){order(u,{t:'idle'});break}
  const at=BL[b.k].flat?eDist(u,b)<=.3:eDist(u,b)<=.95;if(!at){if(nav(u,b.x,b.y,b.x+b.s-1,b.y+b.s-1,!BL[b.k].flat,dt)&&eDist(u,b)>1.5){o.f=(o.f||0)+1;u.nk=null;if(o.f>4)order(u,{t:'idle'})}break}
  u.pa=null;const c=ctr(b);face(u,c[0]-u.x,c[1]-u.y);u.an=BL[b.k].flat?'work':'atk';u.wk=1;tick(u,dt,'ham',.5);
  if(b.pr<1){b.wn=(b.wn||0)+1;const f=dt/BL[b.k].t*(b.wn===1?1:.55)*(u.sd===0&&G.ae?20:1);b.pr+=f;b.hp=Math.min(b.mhp,b.hp+f*b.mhp*.96);if(b.pr>=1){b.pr=1;if(b.k==='wall'&&b.sd===0)G.ct.wall++;recount();evt('built',b);for(const q of units)if(q.o.t==='build'&&q.o.id===b.id)workAfter(q,b)}}
  else{const p=G.pl[u.sd];const f=dt*b.mhp/70;if(p.wood>0){b.hp=Math.min(b.mhp,b.hp+f);p.wood=Math.max(0,p.wood-f*.05);if(b.hp>=b.mhp)workAfter(u,b)}else order(u,{t:'idle'})}break}
 case'gather':doGather(u,o,dt);break;
 case'gar':{const b=ents.get(o.id);if(!b){order(u,{t:'idle'});break}if(eDist(u,b)<1){if(b.g.length<20){u.gar=b.id;b.g.push(u.id);u.pa=null}else order(u,{t:'idle'});break}nav(u,b.x,b.y,b.x+b.s-1,b.y+b.s-1,1,dt);break}
 case'rel':{const r=G.rel[o.i];if(!r||r.by||r.in||u.rel){order(u,{t:'idle'});break}if(Math.hypot(r.x-u.x,r.y-u.y)<.95){r.by=u.id;u.rel=o.i+1;evt('relup',u);toTem(u)}else if(nav(u,r.x|0,r.y|0,r.x|0,r.y|0,0,dt)&&Math.hypot(r.x-u.x,r.y-u.y)>1.5)order(u,{t:'idle'});break}
 case'relin':{const b=ents.get(o.id);if(!b||!u.rel){order(u,{t:'idle'});break}if(eDist(u,b)<1){const r=G.rel[u.rel-1];r.by=0;r.in=b.id;u.rel=0;order(u,{t:'idle'});evt('relin',b)}else nav(u,b.x,b.y,b.x+b.s-1,b.y+b.s-1,1,dt);break}
 case'conv':{const t=ents.get(o.id);if(!t||!convOk(u,t)){order(u,{t:'idle'});break}
  if(G.time<(u.fz||0)){if(u.sd===0&&!o.au)evt('noFaith',u);order(u,{t:'idle'});break}
  if(o.au&&Math.hypot(u.x-o.hx,u.y-o.hy)>(u.st==='def'?5:9)){order(u,{t:'move',x:o.hx,y:o.hy});break}
  const R=t.b?1.9:3.6;if(eDist(u,t)>R){o.ct=Math.max(0,(o.ct||0)-dt*.5);if(t.b)nav(u,t.x,t.y,t.x+t.s-1,t.y+t.s-1,1,dt);else nav(u,t.x|0,t.y|0,t.x|0,t.y|0,0,dt);break}
  u.pa=null;u.nk=null;const c=ctr(t);face(u,c[0]-u.x,c[1]-u.y);u.an='atk';u.wk=1;o.ct=(o.ct||0)+dt;
  if((u.hs=(u.hs||0)-dt)<0){u.hs=.9;fx.push({x:c[0],y:c[1],z:.5,k:'heal',s:.8,t:0,vx:0,vy:0,vz:.5,l:.9});evt('sfx',['heal',u.x,u.y,.3])}
  if(o.ct>=4&&(o.rl=(o.rl||0)-dt)<=0){o.rl=1;const pr=(G.pl[t.sd].tx.faith?.11:.22)*(t.b?.5:1);if(Math.random()<pr||o.ct>=(t.b?18:(G.pl[t.sd].tx.faith?16:11))){convert(u,t);order(u,{t:'idle'})}}break}
 case'hunt':{const r=resById(o.rid);if(!r||r.dd){if(r&&r.dd&&u.k==='vil')gather(u,r);else if(o.back)order(u,o.back);else order(u,{t:'idle'});break}
  const R=uv(u.k,u.f,'r')>1?uv(u.k,u.f,'r'):.95,d=Math.hypot(r.x-u.x,r.y-u.y);if(d>R){nav(u,r.x|0,r.y|0,r.x|0,r.y|0,0,dt,r.x,r.y);break}
  u.pa=null;u.nk=null;face(u,r.x-u.x,r.y-u.y);if(u.cd<=0){u.sw=1;u.swt=0;u.hd=1;u.cd=uv(u.k,u.f,'rl');r.hp-=Math.max(1,atkOf(u)+(u.k==='vil'?3:0));r.hitT=G.time;evt('sfx',[uv(u.k,u.f,'r')>1?'bow':'club'+(Math.random()*2|0),u.x,u.y,.4])}break}
 case'trade':{const id=o.m[o.i],b=ents.get(id);if(!b||b.sd!==u.sd||b.k!=='mar'||b.pr<1){order(u,{t:'idle'});break}
  if(eDist(u,b)<=1){const a=ents.get(o.m[1-o.i]);if(o.ld&&a){const g=tradeGold(a,b);G.pl[u.sd].gold+=g;G.pl[u.sd].st.g+=g;if(u.sd===0){G.ct.trade=(G.ct.trade||0)+g;evt('trade',{u,g})}}o.ld=1;o.i=1-o.i;u.pa=null;u.nk=null;break}
  nav(u,b.x,b.y,b.x+b.s-1,b.y+b.s-1,1,dt);break}
 case'heal':{const t=ents.get(o.id);if(!t||t.hp>=t.mhp){order(u,{t:'idle'});break}if(Math.hypot(t.x-u.x,t.y-u.y)<3.4){u.pa=null;u.nk=null;doHeal(u,t,dt)}else nav(u,t.x|0,t.y|0,t.x|0,t.y|0,0,dt)}}}
function toTem(u){let b=null,bd=1e9;for(const t of blds)if(t.sd===u.sd&&t.k==='tem'&&t.pr>=1){const d=eDist(u,t);if(d<bd){bd=d;b=t}}if(b)order(u,{t:'relin',id:b.id});else{order(u,{t:'idle'});if(u.sd===0)evt('noTem')}}
// explorar: va al terreno desconocido más cercano, repartiéndose con los demás exploradores
function explore(u,o,dt){o.bad??={};const cel=(x,y)=>(x>>2)+'_'+(y>>2);
 if(o.x!==undefined){o.ch=(o.ch||0)-dt;if(o.ch<=0){o.ch=.7;if(G.ex[idx(o.x|0,o.y|0)]){o.x=undefined}}}
 if(o.x===undefined){if((o.w=(o.w||0)-dt)>0)return;o.w=.25;const T=[];for(const q of units)if(q!==u&&q.sd===u.sd&&q.o.t==='exp'&&q.o.x!==undefined)T.push(q.o);let b=null,bd=1e9;
  for(let y=1;y<N;y+=2)for(let x=1;x<N;x+=2){const i=idx(x,y);if(G.ex[i]||blk[i]||o.bad[cel(x,y)])continue;let d=Math.hypot(x-u.x,y-u.y);for(const t of T){const e=Math.hypot(t.x-x,t.y-y);if(e<16)d+=(16-e)*1.6}if(d<bd){bd=d;b=[x,y]}}
  if(!b){order(u,{t:'idle'});if(u.sd===0)evt('explored',u);return}o.x=b[0]+.5;o.y=b[1]+.5;u.nk=null;u.pa=null;u.nt=0;return}
 if(nav(u,o.x|0,o.y|0,o.x|0,o.y|0,0,dt)){if(!G.ex[idx(o.x|0,o.y|0)]&&(Math.hypot(o.x-u.x,o.y-u.y)>1.5||u.ok===false||1))o.bad[cel(o.x|0,o.y|0)]=1;o.x=undefined;u.nk=null}}
function doHeal(u,t,dt){u.an='atk';u.wk=1;face(u,t.x-u.x,t.y-u.y);t.hp=Math.min(t.mhp,t.hp+dt*4);if((u.hs=(u.hs||0)-dt)<0){u.hs=1.4;fx.push({x:t.x,y:t.y,z:.4,k:'heal',s:1,t:0,vx:0,vy:0,vz:.6,l:1});evt('sfx',['heal',u.x,u.y,.35])}}
function heal(u,dt,q){let b=null,bd=1;around(u.x,u.y,6,t=>{if(t.sd===u.sd&&t!==u&&t.hp<t.mhp&&t.hp>0&&t.k!=='sie'){const f=t.hp/t.mhp;if(f<bd){bd=f;b=t}}});u.hl=b;if(!b)return;if(Math.hypot(b.x-u.x,b.y-u.y)<3.5){u.pa=null;u.nk=null;doHeal(u,b,dt)}else nav(u,b.x|0,b.y|0,b.x|0,b.y|0,0,dt)}
function tick(u,dt,s,v){u.wt=(u.wt||0)+dt;if(u.wt>DUR){u.wt-=DUR;evt('sfx',[s==='farm'?s:s+(Math.random()*(s==='chop'?3:2)|0),u.x,u.y,v])}}
function doGather(u,o,dt){const p=G.pl[u.sd],cap=p.tx.cart?15:10;
 if(o.ret||u.c>=cap){o.ret=1;const b=dropFor(u,u.cr);if(!b){order(u,{t:'idle'});return}
  if(eDist(u,b)<=(UN[u.k].sea?1.6:.98)){let n=u.c;if(u.f==='m'&&u.cr==='food')n*=1.1;if(u.k==='fis')G.ct.fish=(G.ct.fish||0)+n;p[u.cr]+=n;p.st.g+=n;u.c=0;o.ret=0;u.pa=null;u.nk=null;if(u.sd===0)evt('drop',u);return}
  if(nav(u,b.x,b.y,b.x+b.s-1,b.y+b.s-1,1,dt)&&eDist(u,b)>1.5)u.nk=null;return}
 let v,rn,m=1;
 if(o.fid){const b=ents.get(o.fid);if(!b){const f=farmFree(u,u.x,u.y);if(f)farmIt(u,f);else order(u,{t:'idle'});return}b.w=u.id;
  if(o.px===undefined||Math.random()<dt*.12){o.px=b.x+.5+Math.random()*2;o.py=b.y+.5+Math.random()*2;u.nk=null;u.nt=0}
  if(Math.hypot(u.x-o.px,u.y-o.py)>.35&&!o.inn){if(nav(u,o.px|0,o.py|0,o.px|0,o.py|0,0,dt,o.px,o.py))o.inn=1;return}o.inn=0;if(eDist(u,b)>.4){o.px=undefined;return}
  rn='food';v=.5;if(p.tx.farm)m=1.25;u.an='work';u.wk=1;tick(u,dt,'farm',.25)}
 else{const r=o.r&&o.r.id===o.rid?o.r:(Object.defineProperty(o,'r',{value:resById(o.rid),enumerable:false,configurable:true,writable:true}),o.r);
  if(!r||r.a<=0){const q=nearRes(o.rk==='fish'?'fish':RK[o.rk].r==='food'?'food':RK[o.rk].r,o.lx??u.x,o.ly??u.y,13,null,u.sd);if(q){const c=u.c,cr=u.cr;gather(u,q);u.c=c;u.cr=cr}else if(u.c>0){o.ret=1;o.last=1}else{const f=RK[o.rk].r==='food'&&farmFree(u,u.x,u.y);if(f)farmIt(u,f);else order(u,{t:'idle'})}return}
  o.lx=r.x;o.ly=r.y;const cx=r.k==='ani'?r.x:r.x+.5,cy=r.k==='ani'?r.y:r.y+.5,d=Math.hypot(cx-u.x,cy-u.y);
  if(r.wild&&!r.dd){if(r.ty==='pum'){order(u,{t:'hunt',rid:r.id});return}if(d<2.6){r.dd=1;r.mv=0;r.gx=undefined;face(u,cx-u.x,cy-u.y);evt('sfx',['bow',u.x,u.y,.45])}}
  if(d>(r.k==='ani'?.95:1.45)){const X=r.k==='ani'?r.x|0:r.x,Y=r.k==='ani'?r.y|0:r.y;if(nav(u,X,Y,X,Y,r.k==='ani'?0:1,dt)&&d>1.7){o.f=(o.f||0)+1;u.nk=null;if(o.f>1){const q=nearRes(RK[r.k].r,u.x,u.y,14,r,u.sd);if(q&&o.f<5){const f=o.f;gather(u,q);u.o.f=f}else order(u,{t:'idle'})}}
   else if(r.k==='ani'&&!u.pa&&d<1.8)tryMove(u,(cx-u.x)*dt*2,(cy-u.y)*dt*2);return}
  u.pa=null;u.nk=null;face(u,cx-u.x,cy-u.y);if(r.k==='ani')r.dd=1;rn=RK[r.k].r;v=RK[r.k].v;if(r.k==='tree'&&p.tx.axe)m=1.25;if((r.k==='gold'||r.k==='stone')&&p.tx.pick)m=1.25;if(r.k==='fish'){if(p.tx.gill)m*=1.25;if(p.pu==='laf')m*=1.25}if(p.pu==='peh'&&(r.k==='ber'||r.wild))m*=1.2;if(p.pu==='hui'&&r.k==='tree')m*=1.15;
  u.an=rn==='food'?'work':'atk';u.wk=1;tick(u,dt,rn==='wood'?'chop':rn==='food'?'farm':'mine',.4);
  const g=Math.min(r.a,1.2*v*m*dt*(u.sd===1?DIF[G.o.dif].g:1));r.a-=g;if(r.a<=.01){r.a=0;G.res.splice(G.res.indexOf(r),1);if(r.k!=='ani'){const i=idx(r.x,r.y);resAt[i]=null;blk[i]=G.ter[i]===5?1:0;if(r.k==='tree')G.stump[i]=1}}
  u.cr=rn;u.c=Math.min(cap,u.c+g);return}
 u.cr=rn;u.c=Math.min(cap,u.c+1.2*v*m*dt*(u.sd===1?DIF[G.o.dif].g:1))}
function upBld(b,dt){b.wn=0;if(b.pr<1)return;const D=BL[b.k],p=G.pl[b.sd];
 if(D.a&&(b.cd-=dt)<0){b.cd=.3;const c=ctr(b),R=D.r+(p.tx.arr1?1:0)+b.s/2;let t=null,bd=1e9;around(c[0],c[1],R,q=>{if(q.sd!==b.sd&&q.hp>0&&!q.gar){const d=Math.hypot(q.x-c[0],q.y-c[1]);if(d<R&&d<bd){bd=d;t=q}}});
  if(t){b.cd=D.rl;const n=1+(b.k==='cas'?1:0)+Math.min(4,(b.g.length/2)|0);const dm=Math.max(1,D.a+(p.tx.arr1?1:0)+(p.tx.arr2?2:0)+(p.tx.arr3?2:0)+(p.tx.chem?1:0)+(b.k==='tow'&&p.tx.gtow?2:0)+(b.sd?(b.lv?b.lv*.4|0:0):atkL(b))-armOf(t,1));for(let i=0;i<n;i++)shoot(b,c[0]+(Math.random()-.5)*.8,c[1]+(Math.random()-.5)*.8,b.k==='tow'?2.1:1.4,t,'arrow',dm);evt('sfx',['bow',c[0],c[1],.5])}}
 if(b.rep&&!(trOf(b)||[]).includes(b.rep))b.rep=null;if(b.rep&&!b.q.length&&(b.rt=(b.rt||0)-dt)<=0){b.rt=1;if(p.pop<p.cap&&can(p,uv(b.rep,p.f,'c')))train(b,b.rep)}
 const q=b.q[0];if(q){const T=q.u?UN[q.u].t:TX[q.x].t;if(q.u&&p.pop>=p.cap){b.full=1;return}b.full=0;b.qt+=dt*(b.sd===1&&G.o.dif==='dificil'?1.15:1)*(b.sd===0&&G.ae?20:1)*(b.sd?1:trL(b));
  if(b.qt>=T){b.qt=0;b.q.shift();if(q.u){let f;if(UN[q.u].sea){W_=1;f=freeNear(b.x+b.s/2,b.y+b.s/2,8);W_=0}else f=freeNear(b.x+b.s/2+(b.rx!==undefined?Math.sign(b.rx-b.x-b.s/2)*b.s/2:0),b.y+b.s+.2);const u=mkU(q.u,b.sd,f[0]+.5,f[1]+.5);if(q.h)setH(u,q.h);if(G.pb)pbU(u,b);recount();
    if(b.rx!==undefined){const X=b.rx|0,Y=b.ry|0,r=resAt[idx(X,Y)]||G.res.find(r=>r.k==='ani'&&Math.hypot(r.x-b.rx,r.y-b.ry)<1.2),fb=bldAt[idx(X,Y)];if(q.u==='vil'&&r)gather(u,r);else if(q.u==='vil'&&fb&&fb.k==='farm'&&fb.sd===b.sd)farmIt(u,farmFree(u,b.rx,b.ry)||fb);else order(u,{t:'move',x:b.rx,y:b.ry})}evt('ready',u)}
   else{p.tx[q.x]=1;if(q.x==='age2')p.age=2;if(q.x==='age3')p.age=3;if(q.x==='age4')p.age=4;applyTx(b.sd,q.x);if(q.x.startsWith('age'))G.ev.push([G.time|0,b.sd,p.age]);evt(q.x.startsWith('age')?'age':'tech',{sd:b.sd,k:q.x})}}}}
function step(dt){G.time+=dt;pathBudget=9;
 cells=new Array(NN);for(const u of units){if(u.gar)continue;const i=idx(u.x|0,u.y|0);(cells[i]||(cells[i]=[])).push(u)}
 for(const u of units.slice())if(u.hp>0){u.wk=0;W_=UN[u.k].sea?1:0;upUnit(u,dt);W_=0}
 // separación suave
 for(const u of units){if(u.gar)continue;const still=u.wk||u.sw;around(u.x,u.y,1,v=>{if(v.id<=u.id)return;let dx=v.x-u.x,dy=v.y-u.y,d=Math.hypot(dx,dy);const R=(u.k==='sie'||v.k==='sie'||u.k==='cav'||v.k==='cav')?.72:.5;if(d<R){if(d<.01){dx=Math.random()-.5;dy=Math.random()-.5;d=.5}const f=(R-d)*Math.min(1,dt*7)*.5/d;if(!(u.k==='vil'&&u.wk))tryMove(u,-dx*f,-dy*f);if(!(v.k==='vil'&&v.wk))tryMove(v,dx*f,dy*f)}})}
 for(const b of blds.slice()){upBld(b,dt);if(G.pb&&!b.sd&&b.pr>=1&&!b.lv)pbB(b)}
 for(let i=shots.length-1;i>=0;i--){const s=shots[i];s.t+=dt;const q=s.t/s.T;if(q<1)continue;shots.splice(i,1);const t=ents.get(s.id),by=ents.get(s.by)||{id:0,sd:s.sd,hp:0};
  if(s.p==='arrow'&&EPI){stuck.push({x:s.tx,y:s.ty,a:Math.atan2(s.ty-s.sy,s.tx-s.sx),t:G.time});if(stuck.length>140)stuck.shift()}if(s.big){for(let k=0;k<10;k++)puff(s.tx,s.ty,.2,'dust',1.6);deb(s.tx,s.ty,.4,9,.5);evt('boom',[s.tx,s.ty,.7]);evt('sfx',['fall',s.tx,s.ty,.6])}
  if(s.p==='cannon'){for(let k=0;k<9;k++)puff(s.tx,s.ty,.15,'dust',1);if(EPI){deb(s.tx,s.ty,.2,8,.3);fx.push({x:s.tx,y:s.ty,z:.2,k:'flash',s:1.8,t:0,vx:0,vy:0,vz:0,l:.16})}evt('boom',[s.tx,s.ty,.55]);if(t)hurt(t,s.dmg,by);around(s.tx,s.ty,1.3,v=>{if(v!==t&&v.sd!==s.sd&&Math.hypot(v.x-s.tx,v.y-s.ty)<1.25)hurt(v,s.dmg*.5,by)});evt('sfx',['club0',s.tx,s.ty,.8])}
  else if(t&&!t.gar&&(t.b||Math.hypot(t.x-s.tx,t.y-s.ty)<1.1))hurt(t,s.dmg,by)}
 for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;if(f.g){f.vz-=f.g*dt;if(f.z<.02){f.z=.02;f.vz=f.vx=f.vy=0}}if(f.t>f.l)fx.splice(i,1)}
 // animales
 aniStep(dt);
 relics(dt);wonders(dt);for(const r in G.mk)G.mk[r]+=(100-G.mk[r])*dt*.004;for(const u of units)if(UN[u.k].hero&&u.hp<u.mhp&&G.time-(u.ht||-99)>7)u.hp=Math.min(u.mhp,u.hp+dt*5);

 if((G.hT_=(G.hT_||0)-dt)<=0){G.hT_=1;for(const u of units)if(u.sd===1&&u.k==='her'&&cryIn(u)<=0){let a=0,b=0;around(u.x,u.y,CRY_R,q=>{if(q.hp>0&&!q.gar&&q.k!=='vil')q.sd===1?a++:b++});if(a>3&&b>2)cry(u)}}
 if(G.o.mis!=null&&!G.over)misTick(dt);
 if((G.ht_=(G.ht_||0)-dt)<=0){const I_=G.hi||10;G.ht_=I_;const m=[0,0];for(const u of units)if(u.k!=='vil')m[u.sd]++;G.hs.push([G.time|0,G.pl[0].st.g|0,G.pl[1].st.g|0,m[0],m[1]]);if(G.hs.length>150){G.hs=G.hs.filter((_,i)=>i%2===0);G.hi=I_*2}}
 if(G.auto&&(G.at_=(G.at_||0)-dt)<=0){G.at_=1;const p=G.pl[0],c_={wood:0,food:0,gold:0,stone:0};for(const u of units)if(u.sd===0&&u.o.t==='gather')c_[u.o.rk==='farm'?'food':RK[u.o.rk].r]++;for(const u of units){if(u.sd||u.k!=='vil'||u.gar)continue;if(u.o.t!=='idle'){u.idt=0;continue}u.idt=(u.idt||0)+1;if(u.idt<3)continue;u.idt=0;const f=farmFree(u,u.x,u.y,18);if(f){farmIt(u,f);continue}for(const k of RES.map(k=>[k,(c_[k]+.5)/{wood:3.2,food:4,gold:p.age>1?2:.7,stone:p.age>1?.9:.35}[k]*(p[k]>900?3:1)]).sort((a,b)=>a[1]-b[1]).map(q=>q[0])){const r=nearRes(k,u.x,u.y,26,null,0);if(r&&(k==='food'||k==='wood'||dropFor(u,k))){gather(u,r);c_[k]++;break}}}}
 G.ai.t-=dt;if(G.ai.t<0){G.ai.t=1;if(!G.over){ai();judge()}}}
// ---- rebaños: dueño, arreo, corral y crianza
const penned=id=>G.res.filter(r=>r.k==='ani'&&r.pen===id&&!r.dd);
const herdOf=sd=>G.res.filter(r=>r.k==='ani'&&r.sd===sd&&!r.dd);
function penSpot(b){const p=[[1.5,1.9],[2.1,1.5],[.9,2.0],[2.2,2.1],[1.5,2.35],[1.9,1.0],[.8,1.6],[2.35,1.6]][Math.random()*8|0];return[b.x+p[0]+Math.random()*.2-.1,b.y+p[1]+Math.random()*.2-.1]}
function herd(L,x,y,b){L=L.filter(r=>!r.dd);if(!L.length)return 0;let cupo=b?PEN-penned(b.id).length-G.res.filter(r=>r.go&&r.go.b===b.id&&!L.includes(r)).length:0,fuera=0;L.forEach((r,i)=>{if(b&&r.pen===b.id)return;r.pa=null;r.gx=undefined;r.nt=0;
  if(b&&cupo>0){cupo--;r.pen=0;const q=penSpot(b);r.go={x:q[0],y:q[1],b:b.id};return}if(b)fuera++;r.pen=0;const a=i*2.4,d=.55*Math.sqrt(i);let X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d;X=Math.max(.5,Math.min(N-.5,X));Y=Math.max(.5,Math.min(N-.5,Y));if(blk[idx(X|0,Y|0)]){const f=freeNear(X,Y);X=f[0]+.5;Y=f[1]+.5}r.go={x:X,y:Y}});return fuera}
function claim(r){let b=null,bd=3.1,own=0;around(r.x,r.y,5,u=>{if(u.hp<=0)return;const d=Math.hypot(u.x-r.x,u.y-r.y);if(u.sd===r.sd&&d<5)own=1;if(d<bd&&u.sd!==r.sd){bd=d;b=u}});if(b&&!own){const was=r.sd;if(was===1&&b.sd===0)G.ct.steal++;r.sd=b.sd;r.go=null;r.pa=null;r.hx=r.x;r.hy=r.y;evt('herd',{r,was})}}
function aniStep(dt){const A=[];for(const r of G.res)if(r.k==='ani'&&!r.dd)A.push(r);
 for(const r of A){if(r.age!==undefined&&r.age<1)r.age=Math.min(1,r.age+dt/70);
  if(r.pen){const b=ents.get(r.pen);if(!b){r.pen=0;r.hx=r.x;r.hy=r.y}else{if(r.ty==='chi')G.pl[b.sd].gold+=.03*dt;r.sd=b.sd}}
  if(r.wild){wildStep(r,dt);continue}
  if(!r.pen&&(r.ct=(r.ct??Math.random())-dt)<0){r.ct=.6;claim(r)}
  r.mv=0;
  if(r.go){if(!r.pa){if(G.time<(r.nt||0)||pathBudget<=0)continue;pathBudget--;r.nt=G.time+1;let sx=r.x|0,sy=r.y|0;const sd=r.sd??0;if(shut(idx(sx,sy),sd))[sx,sy]=freeNear(r.x,r.y);const q=route(sx,sy,r.go.x|0,r.go.y|0,r.go.x|0,r.go.y|0,0,sd);r.pa=smooth(q.P,r.x,r.y,sd);if(q.ok&&r.pa.length)r.pa[r.pa.length-1]=[r.go.x,r.go.y];r.pi=0;r.sk=0}
   const p=r.pa[r.pi];let fin=!p;if(p){const dx=p[0]-r.x,dy=p[1]-r.y,d=Math.hypot(dx,dy),s=.98*dt;r.mv=1;if(d<=s+.08){if(++r.pi>=r.pa.length)fin=1}else{r.x+=dx/d*s;r.y+=dy/d*s;face(r,dx,dy)}r.sk+=dt;if(r.sk>50)fin=1}
   if(fin){const b=r.go.b&&ents.get(r.go.b);r.go=null;r.pa=null;r.hx=r.x;r.hy=r.y;r.mv=0;if(b&&b.pr>=1&&r.x>b.x&&r.y>b.y&&r.x<b.x+b.s&&r.y<b.y+b.s&&penned(b.id).length<PEN){r.pen=b.id;r.sd=b.sd;evt('penned',r)}}
   continue}
  r.wt=(r.wt||Math.random()*6)-dt;if(r.wt<0){r.wt=4+Math.random()*7;let x,y;const b=r.pen&&ents.get(r.pen);if(b)[x,y]=penSpot(b);else{const a=Math.random()*6.28;x=r.hx+Math.cos(a)*1.2;y=r.hy+Math.sin(a)*1.2}if(inb(x|0,y|0)&&!blk[idx(x|0,y|0)]&&!blk[idx((x+r.x)/2|0,(y+r.y)/2|0)]){r.gx=x;r.gy=y}}
  if(r.gx!==undefined){const dx=r.gx-r.x,dy=r.gy-r.y,d=Math.hypot(dx,dy);if(d<.05)r.gx=undefined;else{r.x+=dx/d*dt*.35;r.y+=dy/d*dt*.35;r.mv=1;face(r,dx,dy)}}}
 for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>.01&&d<.42){const f=(.42-d)*dt*2/d;for(const[r,s]of[[a,-1],[b,1]]){const X=r.x+dx*f*s,Y=r.y+dy*f*s;if(inb(X|0,Y|0)&&!shut(idx(X|0,Y|0),r.sd??0)){r.x=X;r.y=Y}}}}
 for(const b of blds)if(b.k==='cor'&&b.pr>=1){const L=penned(b.id);if(L.length>=2&&L.length<PEN){b.br=(b.br||0)+dt;if(b.br>=BREED){b.br=0;const m=L[Math.random()*L.length|0],q=penSpot(b);let id=1;for(const r of G.res)if(r.id>=id)id=r.id+1;const c={id,k:'ani',x:q[0],y:q[1],hx:q[0],hy:q[1],a:90,v:Math.random()*100|0,ty:m.ty,sd:b.sd,pen:b.id,age:0,d:0};G.res.push(c);evt('born',c)}}}}
// animales salvajes: guanacos y huemules huyen; el puma ataca a quien se acerque
function wildStep(r,dt){r.mv=0;r.an=0;const near=(R,f)=>{let b=null,bd=R;around(r.x,r.y,R,u=>{if(u.hp<=0||u.gar||(f&&!f(u)))return;const d=Math.hypot(u.x-r.x,u.y-r.y);if(d<bd){bd=d;b=u}});return b};
 const mv=(dx,dy,s)=>{const d=Math.hypot(dx,dy)||1,X=r.x+dx/d*s*dt,Y=r.y+dy/d*s*dt;if(inb(X|0,Y|0)&&!blk[idx(X|0,Y|0)]&&!bldAt[idx(X|0,Y|0)]&&G.ter[idx(X|0,Y|0)]<3){r.x=X;r.y=Y}else{r.gx=undefined;r.ang=(r.ang||0)+1.3}r.mv=1;face(r,dx,dy)};
 if(r.ty==='pum'){if(r.hp<=0){r.dd=1;r.a=ANI.pum.a;G.ct.pum=(G.ct.pum||0)+1;evt('sfx',['die0',r.x,r.y,.5]);return}r.cd=(r.cd||0)-dt;
  const home=Math.hypot(r.x-r.hx,r.y-r.hy);let t=home<9?near(4.5,u=>u.k!=='sie'):null;
  if(t){const d=Math.hypot(t.x-r.x,t.y-r.y);if(d>.8){mv(t.x-r.x,t.y-r.y,1.55);r.fast=1}else{face(r,t.x-r.x,t.y-r.y);r.an=1;if(r.cd<=0){r.cd=1.5;r.at=G.time;hurt(t,4,null);evt('sfx',['club1',r.x,r.y,.4]);if(t.sd===0)evt('puma',t);if(t.o.t!=='hunt'&&t.k!=='mon')around(r.x,r.y,4.5,q=>{if(q.sd===t.sd&&q.k!=='mon'&&!q.gar&&q.hp>0&&q.o.t!=='hunt'&&q.st!=='pas'&&(q===t||['idle','gather','build'].includes(q.o.t)))order(q,{t:'hunt',rid:r.id,back:q.o.t==='gather'||q.o.t==='build'?{...q.o}:null})})}}return}
  r.fast=0;if(home>1.5&&!r.gx){r.gx=r.hx;r.gy=r.hy}}
 else{const t=near(3.4);if(t&&(r.fc=(r.fc??0)-dt)<=0){r.run=(r.run||0)+dt;if(r.run<2.6){mv(r.x-t.x+Math.sin(r.v+G.time)*.4,r.y-t.y+Math.cos(r.v+G.time)*.4,1.05);r.fast=1;return}r.fc=1.6;r.run=0}else{if(!t)r.run=0;r.fast=0}}
 r.wt=(r.wt||Math.random()*6)-dt;if(r.wt<0){r.wt=4+Math.random()*7;const a=Math.random()*6.28;r.gx=r.hx+Math.cos(a)*2.4;r.gy=r.hy+Math.sin(a)*2.4}
 if(r.gx!==undefined){const dx=r.gx-r.x,dy=r.gy-r.y,d=Math.hypot(dx,dy);if(d<.08)r.gx=undefined;else mv(dx,dy,r.ty==='pum'?.5:.35)}}
// coloca manadas salvajes en lugares parejos para ambos bandos
function initWild(){if(G.o.tut)return;let s=(G.o.seed||7)*9301+N;const rnd=()=>(s=(s*9301+49297)%233280)/233280;let id=1;for(const r of G.res)if(r.id>=id)id=r.id+1;const A=G.pl[0],B=G.pl[1];
 const P=[['gua',3],['gua',3],['hue',2],['hue',2]];if(G.o.mis==null)P.push(['pum',1]);
 for(const[ty,n]of P){for(let k=0;k<40;k++){const x=4+rnd()*(N-8),y=4+rnd()*(N-8),da=Math.hypot(x-A.hx,y-A.hy),db=Math.hypot(x-B.hx,y-B.hy);if(Math.min(da,db)<(ty==='pum'?20:15)||Math.abs(da-db)>(ty==='pum'?2:5))continue;let ok=1;for(let i=0;i<n&&ok;i++){const q=idx((x+i*.6)|0,y|0);if(!inb((x+i*.6)|0,y|0)||blk[q]||G.ter[q]>=3||bldAt[q])ok=0}if(!ok)continue;
  for(let i=0;i<n;i++){const X=x+(i%2)*.7,Y=y+(i>>1)*.7;G.res.push({id:id++,k:'ani',ty,wild:1,x:X,y:Y,hx:X,hy:Y,a:ANI[ty].a,hp:ANI[ty].hp||0,v:rnd()*100|0,d:0})}break}}}
function initHerds(){for(const r of G.res)if(r.k==='ani'&&!r.ty){let sd=null;for(let i=0;i<2;i++)if(Math.hypot(r.x-G.pl[i].hx,r.y-G.pl[i].hy)<9.5)sd=i;const f=sd===null?(r.v%2?'m':'e'):G.pl[sd].f;r.ty=f==='m'?'chi':'ove';r.a=r.dd?r.a:ANI[r.ty].a;if(sd!==null&&blds.some(b=>b.sd===sd&&b.k==='tc'))r.sd=sd}}
function relics(dt){const n=G.rel.length;if(!n)return;const c=[0,0];for(const r of G.rel){if(r.by){const u=ents.get(r.by);if(u){r.x=u.x;r.y=u.y}else r.by=0}if(r.in){const b=ents.get(r.in);if(b){c[b.sd]++;G.pl[b.sd].gold+=REL_G*dt}else r.in=0}}
 const h=c[0]===n?0:c[1]===n?1:-1;if(h<0){G.relT=null;return}if(!G.relT||G.relT.sd!==h){G.relT={sd:h,t:0};evt('relAll',h)}G.relT.t+=dt;if(G.relT.t>=REL_T&&!G.over&&G.o.mis==null){G.over=h?'lose':'win';G.why='rel';evt('over',G.over)}}
function trade(p,buy,r){const c=G.mk[r];if(buy){const g=Math.ceil(c*1.15);if(p.gold<g)return'Falta oro';p.gold-=g;p[r]+=100;G.mk[r]=Math.min(300,c+4)}else{if(p[r]<100)return'Falta '+RN[r];p[r]-=100;p.gold+=Math.floor(c*.7);G.mk[r]=Math.max(20,c-4)}return 0}
function judge(){if(G.o.mis!=null)return misJudge();for(let s=0;s<2;s++)if(!blds.some(b=>b.sd===s&&b.pr>=1&&BL[b.k].key)){G.over=s?'win':'lose';evt('over',G.over);return}}
// ---- rival
function spot(k,cx,cy,sd,R0,R,far){const s=BL[k].s;let b=null,bd=1e9;for(let y=Math.max(1,cy-R|0);y<Math.min(N-s-1,cy+R);y++)for(let x=Math.max(1,cx-R|0);x<Math.min(N-s-1,cx+R);x++){const d=Math.hypot(x+s/2-cx,y+s/2-cy);if(d<R0||d>R||d+Math.random()*1.5>=bd)continue;if(!placeOk(k,x,y,sd))continue;let ok=1;for(let j=y-1;j<=y+s&&ok;j++)for(let i=x-1;i<=x+s;i++)if(inb(i,j)&&(blk[idx(i,j)]&&(k!=='camp'&&k!=='mill'&&k!=='dock')||bldAt[idx(i,j)]&&k!=='farm')){ok=0;break}if(ok){bd=d;b=[x,y]}}return b}
// qué tropas convienen contra el ejército del jugador
function aiWant(){const c={inf:0,arc:0,cav:0,sie:0};let n=0;for(const u of units)if(u.sd===0&&u.k!=='vil'){const k=uv(u.k,u.f,'cl');c[k]=(c[k]||0)+1;n++}if(n<4||G.o.dif==='facil')return{};const q=k=>c[k]/n;return{spe:.7+q('cav')*4,cav:.8+q('arc')*3+q('sie')*4,arc:.9+q('inf')*1.6,inf:.9+q('arc')*.6,uni:1.4,sie:.9,mon:.5,hard:G.o.dif==='dificil'?1:0}}
// el rival traza una muralla con puertas donde pasan sus caminos y la levanta de a poco
function aiWalls(A,p,my,V,hx,hy,wipA){if(G.o.dif==='facil'||G.o.mis!=null||p.age<2||G.time<(G.o.dif==='dificil'?330:430))return;const f=p.f;
 if(!A.wl){const R=12,x0=Math.max(1,hx-R|0),y0=Math.max(1,hy-R|0),x1=Math.min(N-2,hx+R|0),y1=Math.min(N-2,hy+R|0),on=(x,y)=>x===x0||x===x1||y===y0||y===y1,gs=[];A.wl=[];
  for(const[tx,ty]of[[G.pl[0].hx,G.pl[0].hy],[40,40],[hx+(hx<40?26:-26),hy],[hx,hy+(hy<40?26:-26)]]){const a=freeNear(hx+3,hy+3),b=freeNear(Math.max(1,Math.min(78,tx)),Math.max(1,Math.min(78,ty)));const r=route(a[0],a[1],b[0],b[1],b[0],b[1],0,1);for(const[px,py]of r.P){const x=px|0,y=py|0;if(!on(x,y))continue;const v=x===x0||x===x1;const g=v?{x,y:Math.max(y0+1,Math.min(y1-2,y)),or:'y',sh:-.5}:{x:Math.max(x0+1,Math.min(x1-2,x)),y,or:'x',sh:-.5};if(gs.length<4&&!gs.some(q=>Math.hypot(q.x-g.x,q.y-g.y)<5))gs.push(g);break}}
  if(!gs.length){A.wl=[];A.wx=1;return}const inG=(x,y)=>gs.some(g=>x>=g.x&&x<g.x+2&&y>=g.y&&y<g.y+2);for(let x=x0;x<=x1;x++)for(const y of[y0,y1])if(!inG(x,y))A.wl.push(['wall',x,y]);for(let y=y0+1;y<y1;y++)for(const x of[x0,x1])if(!inG(x,y))A.wl.push(['wall',x,y]);for(const g of gs)A.wl.push(['gate',g.x,g.y,g])}
 const pend=wipA.filter(b=>b.k==='wall'||b.k==='gate');let bu=V.filter(u=>u.o.t==='build'&&pend.some(b=>b.id===u.o.id));if(pend.length&&bu.length<2&&V.length>12){let q=null,bd=1e9,w=null;for(const u of V)if(u.o.t==='gather'&&u.c<4)for(const b of pend.slice(0,6)){const d=Math.hypot(b.x-u.x,b.y-u.y);if(d<bd){bd=d;q=u;w=b}}if(q)order(q,{t:'build',id:w.id,prev:{t:'gather',rid:q.o.rid,fid:q.o.fid,rk:q.o.rk}})}
 const c=bcost('wall',f),r=Object.keys(c)[0],min=r==='wood'?210:40;let n=0;while(A.wl.length&&pend.length+n<8&&p[r]>min){const[k,x,y,g]=A.wl.shift();if(!placeOk(k,x,y,1)){continue}pay(p,bcost(k,f));const b=mkB(k,1,x,y,0);if(g){b.or=g.or;b.sh=g.sh}n++}}
const nearWater=(x,y,R)=>{for(let j=Math.max(0,y-R|0);j<Math.min(N,y+R);j++)for(let i=Math.max(0,x-R|0);i<Math.min(N,x+R);i++)if(G.ter[idx(i,j)]===5&&Math.hypot(i-x,j-y)<R)return 1;return 0};
function ai(){if(G.ai.off)return;const A=G.ai,p=G.pl[1],D={...DIF[G.o.dif],...G.o.dm},T=G.time;const my=blds.filter(b=>b.sd===1),cnt=k=>my.filter(b=>b.k===k).length,has=k=>my.some(b=>b.k===k&&b.pr>=1);
 const V=units.filter(u=>u.sd===1&&u.k==='vil'&&!u.gar),M=units.filter(u=>u.sd===1&&u.k!=='vil'&&!UN[u.k].civ&&!UN[u.k].sea);const tc=my.find(b=>b.k==='tc');const hx=p.hx,hy=p.hy;
 const wipA=my.filter(b=>b.pr<1),wip=wipA.filter(b=>b.k!=='wall'&&b.k!=='gate');
 // constructores
 for(const b of wip){const n=V.filter(u=>u.o.t==='build'&&u.o.id===b.id).length,need=b.s>=4?4:b.s===3&&b.k!=='farm'?2:1;if(n<need){let q=null,bd=1e9;for(const u of V)if(u.o.t!=='build'){const d=eDist(u,b)+(u.c>5?3:0);if(d<bd){bd=d;q=u}}if(q)order(q,{t:'build',id:b.id,prev:q.o.t==='gather'?{t:'gather',rid:q.o.rid,fid:q.o.fid,rk:q.o.rk}:null})}}
 const put=(k,cx,cy,r0,r)=>{if(p.age<BL[k].age||!can(p,bcost(k,p.f))||!V.length)return 0;const s=spot(k,cx,cy,1,r0,r);if(!s)return 0;pay(p,bcost(k,p.f));mkB(k,1,s[0],s[1],0);return 1};
 aiWalls(A,p,my,V,hx,hy,wipA);
 // aldeanos y edad
 const ageGoal=p.age===1?(V.length>=(G.o.dif==='facil'?10:G.o.dif==='normal'?14:16)):p.age===2?(V.length>=D.vil*.68&&M.length>=4):p.age===3?(G.o.dif!=='facil'&&V.length>=D.vil*.85&&M.length>=10&&txOk(p,'age4')&&p.gold>500):0;const calmo=G.o.rap&&G.o.dif==='facil'&&G.time<(p.age===1?85:p.age===2?370:0);const saving=ageGoal&&!calmo&&!txBusy(1,'age'+(p.age+1));
 if(tc&&tc.pr>=1){if(saving)research(tc,'age'+(p.age+1));if(V.length+tc.q.filter(q=>q.u).length<D.vil&&tc.q.length<(G.o.dif==='dificil'?2:1)&&!(saving&&V.length>D.vil*.6))train(tc,'vil');if(p.age>1&&V.length>14&&p.food>300&&txOk(p,'cart'))research(tc,'cart')}
 if(V.length>=9&&!cnt('dock')&&!wip.some(b=>b.k==='dock')&&p.wood>200&&nearWater(hx,hy,26))put('dock',hx,hy,3,26);
 {const dk=my.find(b=>b.k==='dock'&&b.pr>=1),nf=units.filter(u=>u.sd===1&&u.k==='fis').length;if(dk&&!dk.q.length&&nf<(G.o.dif==='facil'?2:4)&&p.food>60&&G.res.some(r=>r.k==='fish'&&Math.hypot(r.x-dk.x,r.y-dk.y)<14))train(dk,'fis');
  if(dk&&!dk.q.length&&p.age>1&&units.filter(u=>u.sd===1&&u.k==='war').length<Math.min(5,units.filter(u=>u.sd===0&&UN[u.k].sea&&u.k!=='fis').length+1)&&p.wood>200&&p.gold>80)train(dk,'war')}
 if(p.cap-p.pop<(p.age>1?7:4)&&p.cap<POPMAX&&!wip.some(b=>b.k==='house'))put('house',hx,hy,4,14);
 const resNear=(k,R)=>nearRes(k,hx,hy,R);
 if(!cnt('mill')){const r=G.res.filter(r=>r.k==='ber'&&Math.hypot(r.x-hx,r.y-hy)<16)[0];if(r&&p.wood>90)put('mill',r.x,r.y,0,5)}
 if(V.length>6&&wip.length<3)for(const k of['wood','gold','stone']){if(k==='stone'&&p.age<2)continue;const r=resNear(k,24);if(r&&!my.some(b=>BL[b.k].drop&&BL[b.k].drop.includes(k)&&Math.hypot(b.x+1-r.x,b.y+1-r.y)<6.5)&&!wip.some(b=>b.k==='camp')){put('camp',r.x,r.y,0,5);break}}
 // reparto de trabajo
 const W={wood:p.age===1?.38:.37,food:.42,gold:p.age===1?.1:.24,stone:p.age>1&&p.stone<460?.09:0};if(p.f==='e'&&A.wl&&A.wl.length&&!saving){W.stone=.17;W.wood-=.08}if(saving)W.food=.62;
 const by={wood:0,food:0,gold:0,stone:0};for(const u of V)if(u.o.t==='gather')by[u.o.rk==='farm'?'food':RK[u.o.rk].r]++;
 const send=u=>{let bk=null,bv=-1e9;for(const k of RES){const v=W[k]*V.length-by[k];if(v>bv){bv=v;bk=k}}
  for(const k of[bk,'wood','food','gold']){if(k==='food'){const r=nearRes('food',hx,hy,15,null,1);if(r){by.food++;return gather(u,r)}const f=farmFree(u,hx,hy,18);if(f){by.food++;return farmIt(u,f)}if(!wip.some(b=>b.k==='farm')&&p.wood>=60&&put('farm',hx,hy,3.6,13))return}else{const r=nearRes(k,u.x,u.y,16)||resNear(k,34);if(r){by[k]++;return gather(u,r)}}}};
 for(const u of V)if(u.o.t==='idle')send(u);
 if((A.rb=(A.rb||0)+1)%14===0){for(const k of RES)if(by[k]>W[k]*V.length+2){const u=V.find(u=>u.o.t==='gather'&&!u.o.ret&&u.c<3&&(u.o.rk==='farm'?'food':RK[u.o.rk].r)===k);if(u){by[k]--;send(u)}break}
  if(by.food<W.food*V.length&&!nearRes('food',hx,hy,15,null,1)&&!wip.some(b=>b.k==='farm'))put('farm',hx,hy,3.6,14)}
 // edificios militares
 if(!saving||p.wood>320){const S=p.age===1?[['bar',1,7]]:[['bar',1,7],['smi',1,14],[p.f==='m'?'sta':'arc',1,13],[p.f==='m'?'arc':'sta',1,17],['tow',1,16],['tem',1,20],['mar',1,21],['cas',1,18],['unv',1,24],['sie',1,20],['bar',2,24],['tow',G.o.dif==='facil'?1:3,22]];
  for(const[k,n,v]of S)if(cnt(k)<n&&V.length>=v&&p.age>=BL[k].age&&!wip.some(b=>b.k!=='farm'&&b.k!=='house')){const m=k==='tow'||k==='cas'?.35:0;put(k,hx+(40-hx)*m*.5,hy+(40-hy)*m*.5,k==='tow'?3:6,18);break}}
 // héroe: en Fácil solo responde si tú llamaste al tuyo
 let ah=0;if(tc&&tc.pr>=1&&!saving&&p.age>=(G.o.dif==='dificil'?2:3)&&V.length>13&&!heroOf(1)&&!heroQ(1)&&(p.hcd||0)<T&&(G.o.dif!=='facil'||heroOf(0))&&PUH[p.pu]){if(can(p,UN.her.c)&&tc.q.length<2){const H_=puhD(p.pu);trainH(tc,H_[Math.random()*H_.length|0])}else if(M.length>9&&A.alert<T-20)ah=1}
 // ejército
 const lim=D.army*(p.age===1?.35:p.age===2?.7:1);
 if(!(saving&&p.food<TX['age'+(p.age+1)].c.food*1.1)||A.alert>T-25){if(M.length<lim&&!ah){const W_=aiWant(),BB=my.filter(b=>b.pr>=1&&BL[b.k].tr&&b.k!=='tc'&&b.k!=='dock'&&b.k!=='mar'&&b.q.length<1).map(b=>{const L=trOf(b).filter(k=>UN[k].age<=p.age&&!UN[k].civ).map(k=>[k,(W_[k]??1)*(.6+Math.random()*.8)]).sort((a,c)=>c[1]-a[1]);return[b,L[0]]}).filter(q=>q[1]).sort((a,c)=>c[1][1]-a[1][1]);for(const[b,[k]]of BB){if(k==='mon'&&M.filter(u=>u.k==='mon').length>=3)continue;if(k==='sie'&&M.filter(u=>u.k==='sie').length>=4)continue;if(BB[0][0]!==b&&W_.hard&&!can(p,uv(BB[0][1][0],p.f,'c')))break;train(b,k)}}}
 const sm=my.find(b=>b.k==='smi'&&b.pr>=1);if(sm&&!sm.q.length&&!saving){for(const k of BL.smi.tx)if(txOk(p,k)&&can(p,TX[k].c)){research(sm,k);break}}
 if(p.age>=3&&!saving&&(A.tx_=(A.tx_||0)+1)%6===0)for(const b of my)if(b.pr>=1&&(b.k==='unv'||b.k==='tem'||b.k==='cas')&&!b.q.length){const k=BL[b.k].tx.find(k=>txOk(p,k)&&!txBusy(1,k)&&RES.every(r=>p[r]>=(TX[k].c[r]||0)*1.6));if(k){research(b,k);break}}
 for(const b of my)if(b.pr>=1&&(b.k==='camp'||b.k==='mill')&&!b.q.length&&V.length>12&&!saving)for(const k of BL[b.k].tx)if(txOk(p,k)&&!txBusy(1,k)&&p.food>200){research(b,k);break}
 // mercado y reliquias
 if(my.some(b=>b.k==='mar'&&b.pr>=1)&&!saving){for(const r of['wood','food'])if(p[r]<70&&p.gold>330){trade(p,1,r);break}if(p.gold<60)for(const r of['wood','food','stone'])if(p[r]>650){trade(p,0,r);break}}
 if(has('tem')&&(G.o.dif!=='facil'||T>900)){const f=M.find(u=>u.k==='mon'&&!u.rel&&u.o.t!=='rel'&&!A.att.includes(u.id));if(f&&!M.some(u=>u.o.t==='rel'||u.rel)){let bi=-1,bd=60;G.rel.forEach((r,i)=>{if(r.by||r.in)return;const d=Math.hypot(r.x-hx,r.y-hy);if(d<bd){bd=d;bi=i}});if(bi>=0)order(f,{t:'rel',i:bi})}for(const u of M)if(u.rel&&u.o.t==='idle')toTem(u)}
 // rebaño del rival
 {const H_=herdOf(1).filter(r=>!r.pen&&!r.go),cor=my.find(b=>b.k==='cor'&&b.pr>=1);if(cor&&penned(cor.id).length<PEN&&H_.length)herd(H_,0,0,cor);else if(H_.length){const L=H_.filter(r=>Math.hypot(r.x-hx,r.y-hy)>7.5);if(L.length){const f=freeNear(hx+3.5,hy+3.5);herd(L,f[0]+.5,f[1]+.5)}}
  if(!cor&&V.length>=9&&herdOf(1).length>=2&&!wip.some(b=>b.k==='cor')&&!saving&&p.wood>110)put('cor',hx,hy,4,14);
  if((A.sc=(A.sc||0)+1)%20===0&&A.alert<T-20){const u=M.find(u=>u.o.t==='idle'&&!A.att.includes(u.id)&&u.k!=='mon'&&u.k!=='sie');let b=null,bd=34;if(u)for(const r of G.res)if(r.k==='ani'&&!r.dd&&!r.pen&&r.sd==null){const d=Math.hypot(r.x-hx,r.y-hy);if(d<bd){bd=d;b=r}}if(b){const f=freeNear(b.x,b.y);order(u,{t:'move',x:f[0]+.5,y:f[1]+.5})}}}
 // defensa
 if(A.alert>T-4&&Math.hypot(A.ax-hx,A.ay-hy)<24){for(const u of M)if(u.o.t==='idle'||(u.o.t==='move'))order(u,{t:'amove',x:A.ax,y:A.ay})}
 // oleadas: grupo principal, flanco contra aldeanos y retirada
 A.gp??=[];A.att=A.att.filter(id=>ents.has(id));const foes=blds.filter(t=>t.sd===0&&!BL[t.k].flat&&t.k!=='wall'&&t.k!=='gate');
 const goalB=()=>{let b=null,bd=1e9;for(const t of foes){const d=Math.hypot(t.x-hx,t.y-hy)+(BL[t.k].key?0:6)+(BL[t.k].a?5:0)-(t.k==='won'?200:0);if(d<bd){bd=d;b=t}}return b&&[b.x,b.y]};
 const goalV=()=>{const G_=foes.filter(t=>BL[t.k].a);let b=null,bv=-1;for(const u of units)if(u.sd===0&&u.k==='vil'&&!u.gar){let m=40;for(const t of G_)m=Math.min(m,Math.hypot(t.x+1-u.x,t.y+1-u.y));m+=Math.random()*3;if(m>bv){bv=m;b=u}}return b&&bv>7?[b.x,b.y]:goalB()};
 const send_=(L,tg)=>{const g=tg==='v'?goalV():goalB();if(!g||!L.length)return;const v=tg==='v'?0:Math.min(...L.map(spd0));for(const u of L){const f=freeNear(g[0]-1+Math.random()*4,g[1]-1+Math.random()*4);order(u,{t:'amove',x:f[0]+.5,y:f[1]+.5,...(v?{v}:{})})}};
 if(T>A.next){const home=M.filter(u=>!A.att.includes(u.id)&&!u.rel&&u.o.t!=='rel'),need=Math.min(D.army*.8,D.w0+A.wave*D.grow);if(home.length>=need||T>A.next+150&&home.length>=D.w0){
  let fl=[];if(G.o.dif!=='facil'&&home.length>=11&&(A.wave>0||G.o.dif==='dificil')){fl=home.filter(u=>u.k==='cav');if(fl.length<3)fl=fl.concat(home.filter(u=>u.k==='inf'||u.k==='arc').slice(0,5-fl.length));fl=fl.slice(0,Math.ceil(home.length*.35))}
  const mn=home.filter(u=>!fl.includes(u));for(const[L,tg]of[[mn,'b'],[fl,'v']])if(L.length){send_(L,tg);A.gp.push({ids:L.map(u=>u.id),n:L.length,tg});for(const u of L)A.att.push(u.id)}A.wave++;A.next=T+D.wave*.45;evt('wave',home.length)}}
 A.gp=A.gp.filter(g=>{const L=g.ids.map(id=>ents.get(id)).filter(Boolean);if(!L.length)return false;let x=0,y=0;for(const u of L){x+=u.x;y+=u.y}x/=L.length;y/=L.length;
  if(G.o.dif!=='facil'&&L.length<=g.n*(G.o.dif==='dificil'?.5:.4)&&g.n>4){let a=0,b=0;for(const u of units)if(Math.hypot(u.x-x,u.y-y)<9)(u.sd===1?a+=u.hp*(atkOf(u)+2):b+=u.k==='vil'?u.hp*2:u.hp*(atkOf(u)+2));for(const t of foes)if(BL[t.k].a&&Math.hypot(t.x-x,t.y-y)<9)b+=900;if(b>a*1.15){const f=freeNear(hx+(40-hx)*.12,hy+(40-hy)*.12);for(const u of L){order(u,{t:'move',x:f[0]+.5,y:f[1]+.5});A.att.splice(A.att.indexOf(u.id),1)}evt('retreat');return false}}
  const I_=L.filter(u=>u.o.t==='idle');if(I_.length)send_(I_,g.tg);return true});
 for(const id of A.att){const u=ents.get(id);if(u&&u.o.t==='idle'&&!A.gp.some(g=>g.ids.includes(id)))send_([u],'b')}
 for(const u of M)if(u.o.t==='idle'&&!A.att.includes(u.id)&&Math.hypot(u.x-hx,u.y-hy)>13){const a=Math.random()*6.28,f=freeNear(hx+(40-hx)*.22+Math.cos(a)*3,hy+(40-hy)*.22+Math.sin(a)*3);order(u,{t:'move',x:f[0]+.5,y:f[1]+.5})}
 for(const b of my)if(b.pr>=1&&b.hp<b.mhp*.6&&T>(b.ht||0)+8&&!V.some(u=>u.o.id===b.id)&&p.wood>150){const u=V.find(u=>u.o.t==='gather'&&u.c<2);if(u)order(u,{t:'build',id:b.id,prev:{t:'gather',rid:u.o.rid,fid:u.o.fid,rk:u.o.rk}})}}
