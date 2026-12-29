/* Reglas de Minga: archipiélago al azar, dos dados, marea y trueque.
   Las usan el anfitrión, los bots y la pantalla de cada jugador, para que todos calculen lo mismo. */
'use strict';
const REC=[{n:'alerce',c:'#4f9a5b'},{n:'papas',c:'#d9a441'},{n:'lana',c:'#f1ece0'},{n:'piedra',c:'#93a0ad'},{n:'cobre',c:'#e07b45'}];
/* Costos en el orden de REC */
const OBRA={
 ruta:{n:'Pasarela',c:[1,0,1,0,0],max:15,d:'Une tus construcciones y te deja llegar más lejos.'},
 casa:{n:'Palafito',c:[2,1,0,1,0],max:5,d:'1 punto. Recibe 1 recurso de cada terreno que toca.'},
 igl:{n:'Iglesia',c:[1,0,0,2,2],max:4,d:'2 puntos. Reemplaza un palafito y recibe el doble.'},
 faro:{n:'Faro',c:[0,1,1,1,1],max:2,d:'1 punto. Aleja al Caleuche de sus terrenos y mejora tu cambio en la feria.'},
 ley:{n:'Leyenda',c:[0,2,0,0,1],max:99,d:'Una carta sorpresa. Se usa desde tu próximo turno.'}};
const TIPO={casa:1,igl:2,faro:3};
const LEY=[
 {n:'La Pincoya',w:5,d:'Baila en la playa y trae abundancia: elige 2 recursos gratis.'},
 {n:'El Camahueto',w:4,d:'Abre camino con su cuerno: 2 pasarelas gratis.'},
 {n:'El Caleuche',w:8,d:'Mueves el barco fantasma y le quitas una carta a alguien.'},
 {n:'La Tiradura',w:4,d:'Los vecinos te ayudan a tirar tu casa: cada rival te da 1 del recurso que pidas, si tiene.'},
 {n:'Tesoro hundido',w:4,d:'1 punto secreto. Se cuenta solo.'}];
const MAREA=['Marea baja','Marea media','Marea alta'];
const PUENTES=3,VECINO=3,TOPE=9;
const suma5=a=>a.reduce((x,y)=>x+y,0),alcanza=(m,c)=>c.every((n,i)=>m[i]>=n);

/* ───────── Mapa ───────── */
const VEC6=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
const MAPAS=[['Archipiélago',[5,4,4,3,2],[6,6,5,4,4,3]],['Isla grande',[10,3,3,2],[15,5,4,4]],['Fiordos',[7,6,5],[10,9,9]]];
function haceMapa(tipo,grande,al=Math.random){
 const R=grande?4:3,k=(q,r)=>q+','+r,az=n=>Math.floor(al()*n),mez=a=>{a=[...a];for(let i=a.length;i-->1;){const j=az(i+1);[a[i],a[j]]=[a[j],a[i]]}return a},tod=[];
 for(let q=-R;q<=R;q++)for(let r=-R;r<=R;r++)if(Math.abs(q+r)<=R)tod.push([q,r]);
 const tam=MAPAS[tipo][grande?2:1],meta=suma5(tam);let mejor=null;
 for(let v=0;v<500&&(!mejor||mejor.length<meta);v++){const D={};let ok=[];
  tam.forEach((n,i)=>{const libre=([q,r])=>D[k(q,r)]===undefined&&Math.abs(q)<=R&&Math.abs(r)<=R&&Math.abs(q+r)<=R&&VEC6.every(([a,b])=>{const o=D[k(q+a,r+b)];return o===undefined||o===i});
   const s=mez(tod).find(libre);if(!s)return;const fr=[s];let c=0;while(c<n&&fr.length){const t=fr.splice(tipo===2?Math.max(0,fr.length-1-az(2)):az(fr.length),1)[0];if(!libre(t))continue;D[k(...t)]=i;ok.push([...t,i]);c++;for(const[a,b]of mez(VEC6))fr.push([t[0]+a,t[1]+b])}});
  if(!mejor||ok.length>mejor.length)mejor=ok}
 const n=mejor.length,ve=mejor.map(([q,r])=>mejor.map(([a,b],j)=>VEC6.some(([x,y])=>q+x===a&&r+y===b)?j:-1).filter(j=>j>=0));let T,N,ms=1e9;
 /* Reparto parejo de terrenos y números, evitando vecinos iguales */
 for(let v=0;v<260&&ms>0;v++){const t=mez(Array.from({length:n},(_,i)=>i%5)),u=mez(Array.from({length:n},(_,i)=>1+i%6));let s=0;for(let i=0;i<n;i++)for(const j of ve[i])s+=(t[i]===t[j]?2:0)+(u[i]===u[j]?3:0);
  for(let a=0;a<5;a++)s+=u.filter((x,i)=>t[i]===a).length-new Set(u.filter((x,i)=>t[i]===a)).size;if(s<ms){ms=s;T=t;N=u}}
 /* Un tercio de los terrenos son bajos: se inundan con marea alta y rinden doble con marea baja */
 const costa=mez(mejor.map((_,i)=>i)).sort((a,b)=>ve[a].length-ve[b].length),B=new Set();for(const i of costa)if(B.size<Math.round(n/3)&&![...B].some(j=>N[j]===N[i]&&T[j]===T[i])&&!ve[i].some(j=>B.has(j)&&al()<.6))B.add(i);
 return mejor.map(([q,r,i],j)=>[q,r,T[j],N[j],B.has(j)?1:0,i])}
/* Topología: terrenos H, esquinas V y bordes E. Se guarda para no recalcularla */
const topoM=new Map();
function topo(S){const cl=JSON.stringify(S.hx);if(topoM.has(cl))return topoM.get(cl);
 const H=S.hx.map(([q,r,t,n,b,i])=>({q,r,t,n,b,i,x:Math.sqrt(3)*(q+r/2),z:1.5*r,v:[]})),V=[],E=[],iv={},ie={},ti={},u=new Map();H.forEach((h,i)=>ti[h.q+','+h.r]=i);
 for(const h of H)for(const[a,b]of[[0,0],...VEC6])u.set((h.q+a)+','+(h.r+b),[h.q+a,h.r+b]);
 for(const[key,[q,r]]of u){const x=Math.sqrt(3)*(q+r/2),z=1.5*r,c=[],i=ti[key];
  for(let a=0;a<6;a++){const t=Math.PI/3*a+Math.PI/6,vx=x+Math.cos(t),vz=z+Math.sin(t),k=Math.round(vx*20)+','+Math.round(vz*20);let j=iv[k];if(j===undefined){j=iv[k]=V.length;V.push({x:vx,z:vz,h:[],e:[],v:[]})}c.push(j);if(i!==undefined){V[j].h.push(i);H[i].v.push(j)}}
  for(let a=0;a<6;a++){const p=c[a],w=c[(a+1)%6],k=Math.min(p,w)+'_'+Math.max(p,w);if(ie[k]===undefined){const e=ie[k]=E.length;E.push({a:p,b:w,x:(V[p].x+V[w].x)/2,z:(V[p].z+V[w].z)/2});V[p].e.push(e);V[w].e.push(e);V[p].v.push(w);V[w].v.push(p)}}}
 const o={H,V,E,W:Math.max(...H.map(h=>Math.hypot(h.x,h.z)))+1.6};if(topoM.size>6)topoM.clear();topoM.set(cl,o);return o}

/* ───────── Qué se puede hacer ───────── */
const cuantas=(S,id,k)=>k==='ruta'?Object.values(S.ru).filter(p=>p===id).length:Object.values(S.ca).filter(c=>c[0]===id&&c[1]===TIPO[k]).length;
const distante=(S,v)=>{const T=topo(S);return!S.ca[v]&&T.V[v].h.length>0&&T.V[v].v.every(w=>!(S.ca[w]&&S.ca[w][1]<3))};
const tocaRed=(S,id,v)=>topo(S).V[v].e.some(e=>S.ru[e]===id);
function puestos(S,id,k){const T=topo(S);
 if(k==='ruta'){const ok=v=>{const c=S.ca[v];if(c)return c[0]===id;return tocaRed(S,id,v)};return T.E.map((_,i)=>i).filter(i=>S.ru[i]===undefined&&(ok(T.E[i].a)||ok(T.E[i].b)))}
 if(k==='igl')return Object.keys(S.ca).filter(v=>S.ca[v][0]===id&&S.ca[v][1]===1).map(Number);
 return T.V.map((_,i)=>i).filter(v=>k==='casa'?distante(S,v)&&tocaRed(S,id,v):!S.ca[v]&&T.V[v].h.length>0&&tocaRed(S,id,v))}
const inicioV=S=>topo(S).V.map((_,i)=>i).filter(v=>distante(S,v)&&topo(S).V[v].h.length>1);
const inicioE=S=>topo(S).V[S.uv].e.filter(e=>S.ru[e]===undefined);
/* El Caleuche no se acerca a un terreno con faro */
const alumbrado=(S,h)=>topo(S).H[h].v.some(v=>S.ca[v]?.[1]===3);
const blancosC=S=>topo(S).H.map((_,i)=>i).filter(i=>i!==S.cl&&!alumbrado(S,i));
const vivos=S=>S.or.filter(id=>!S.pl.find(p=>p.id===id)?.fu);
const victimas=(S,id,h)=>[...new Set(topo(S).H[h].v.map(v=>S.ca[v]).filter(c=>c&&c[0]!==id&&c[1]<3).map(c=>c[0]))].filter(q=>suma5(S.ma[q])>0&&vivos(S).includes(q));
const cambio=(S,id)=>4-cuantas(S,id,'faro');
const rinde=(S,h,m=S.mr)=>{const t=topo(S).H[h];return h===S.cl?0:t.b?[2,1,0][m]:1};
/* La marea la mueve el dado que no se eligió: par sube, impar baja */
const mareaCon=(S,d)=>Math.max(0,Math.min(2,S.mr+(d%2?-1:1)));
function cosecha(S,n,m){const T=topo(S),o=[];T.H.forEach((h,i)=>{if(h.n!==n)return;const r=rinde(S,i,m);if(r)for(const v of h.v){const c=S.ca[v];if(c&&c[1]<3&&vivos(S).includes(c[0]))o.push([i,c[0],h.t,r*c[1]])}});return o}
const islas=(S,id)=>new Set(Object.keys(S.ca).filter(v=>S.ca[v][0]===id).flatMap(v=>topo(S).V[v].h.map(h=>topo(S).H[h].i))).size;
const puntos=(S,id)=>Object.values(S.ca).reduce((a,c)=>a+(c[0]===id?[0,1,2,1][c[1]]:0),0)+(S.nv===id?2:0)+(S.bv===id?2:0);
const total=(S,id)=>puntos(S,id)+(S.te[id]||0);

/* ───────── Bots ───────── */
const PESO=[1.2,1,.95,1.15,1.05];
function valeV(S,id,v){const T=topo(S),mios=Object.keys(S.ca).filter(x=>S.ca[x][0]===id&&S.ca[x][1]<3).flatMap(x=>T.V[x].h),ti=new Set(mios.map(h=>T.H[h].t)),nu=new Set(mios.map(h=>T.H[h].n)),is=new Set(mios.map(h=>T.H[h].i));let s=0;const vt=new Set(),vn=new Set();
 for(const h of T.V[v].h){const t=T.H[h];s+=PESO[t.t]*(t.b?.95:1);if(!ti.has(t.t)&&!vt.has(t.t))s+=.55;if(!nu.has(t.n)&&!vn.has(t.n))s+=.35;vt.add(t.t);vn.add(t.n);if(mios.length&&!is.has(t.i))s+=.3}return s}
const maxDe=(L,f)=>{let m=-1e9,o=null;for(const x of L){const v=f(x);if(v>m){m=v;o=x}}return o};
/* Mejor pasarela: camina por bordes libres hacia la mejor esquina */
function botRuta(S,id){const T=topo(S);let mejor=null,mv=-1;for(const e of puestos(S,id,'ruta')){const vis=new Set();let fr=[T.E[e].a,T.E[e].b].filter(v=>!S.ca[v]&&!tocaRed(S,id,v));for(let d=1;d<5&&fr.length;d++){const sig=[];for(const v of fr){if(vis.has(v))continue;vis.add(v);if(distante(S,v)){const x=valeV(S,id,v)/(d+.6)+Math.random()*.05;if(x>mv){mv=x;mejor=e}}for(const f of T.V[v].e)if(S.ru[f]===undefined){const w=T.E[f].a===v?T.E[f].b:T.E[f].a;if(!S.ca[w])sig.push(w)}}fr=sig}}return mejor}
function botMeta(S,id){const L=[],m=S.ma[id],falta=c=>suma5(c.map((n,i)=>Math.max(0,n-m[i])));const pon=(k,v)=>cuantas(S,id,k)<OBRA[k].max&&L.push([k,v-falta(OBRA[k].c)*.9]);
 if(puestos(S,id,'igl').length)pon('igl',6);const cs=puestos(S,id,'casa').length;if(cs)pon('casa',6.4);else if(cuantas(S,id,'casa')<5&&botRuta(S,id)!=null)pon('ruta',4.4);if(puestos(S,id,'faro').length)pon('faro',4.6);if(S.mz.length)pon('ley',3.6);
 return maxDe(L,x=>x[1])?.[0]??null}
function botCaleuche(S,id){const T=topo(S),h=maxDe(blancosC(S),h=>{let s=Math.random()*.6;for(const v of T.H[h].v){const c=S.ca[v];if(c&&c[1]<3)s+=c[0]===id?-4*c[1]:c[1]*(1+puntos(S,c[0])*.25)}return s});if(h==null)return null;return{h,q:maxDe(victimas(S,id,h),q=>puntos(S,q)*2+suma5(S.ma[q])*.3)}}
function botDado(S,id){const f=(n,o)=>{let s=0;const m=mareaCon(S,o);for(const[,p,t,c]of cosecha(S,n,m))s+=p===id?c*(1.4+(S.ma[id][t]?0:.6)):-c*.45;return s};return f(S.d[0],S.d[1])>=f(S.d[1],S.d[0])?0:1}
/* Lo que sobra y lo que falta para la meta */
function botCuentas(S,id){const k=botMeta(S,id);if(!k)return null;const c=OBRA[k].c,m=S.ma[id];return{k,fal:c.map((n,i)=>Math.max(0,n-m[i])),sob:c.map((n,i)=>Math.max(0,m[i]-n))}}
function botAcepta(S,id,of,niv){const q=S.or[S.tu];if(!alcanza(S.ma[id],of.w))return false;const b=botCuentas(S,id);if(!b)return false;if(total(S,q)>=S.set.pts-2)return false;let v=0;of.g.forEach((n,i)=>v+=n*(b.fal[i]?2:.95));of.w.forEach((n,i)=>v-=n*(b.sob[i]>=n?.75:2.4));return v>[-.4,0,.3][niv]}
/* Siguiente paso de un bot en su turno: devuelve una acción */
function botPaso(S,id,niv,mem){const m=S.ma[id];
 if(S.gr){const e=botRuta(S,id)??puestos(S,id,'ruta')[0];return e==null?{a:'nogr'}:{a:'ruta',e}}
 if(!S.ul&&Math.random()<[.3,.7,1][niv]){const L=S.le[id];if(L.includes(2)&&(S.cl>=0&&topo(S).H[S.cl].v.some(v=>S.ca[v]?.[0]===id)||Math.random()<.4)){const c=botCaleuche(S,id);if(c)return{a:'usa',c:2,...c}}
  if(L.includes(0)){const b=botCuentas(S,id),f=b?b.fal.flatMap((n,i)=>Array(n).fill(i)):[];while(f.length<2)f.push(rnd(5));return{a:'usa',c:0,r:f.slice(0,2)}}
  if(L.includes(1)&&cuantas(S,id,'ruta')<13&&puestos(S,id,'ruta').length>1)return{a:'usa',c:1};
  if(L.includes(3)){const b=botCuentas(S,id),r=b&&b.fal.findIndex(n=>n>0);return{a:'usa',c:3,r:r>=0&&r!=null?r:0}}}
 const b=botCuentas(S,id);if(!b)return{a:'fin'};
 const paga=k=>alcanza(m,OBRA[k].c)&&cuantas(S,id,k)<OBRA[k].max;
 if(paga('igl')){const v=maxDe(puestos(S,id,'igl'),v=>valeV(S,id,v));if(v!=null)return{a:'igl',v}}
 if(paga('casa')){const v=maxDe(puestos(S,id,'casa'),v=>valeV(S,id,v));if(v!=null)return{a:'casa',v}}
 if(b.k==='faro'&&paga('faro')){const T=topo(S),v=maxDe(puestos(S,id,'faro'),v=>-T.V[v].h.length*.2-(distante(S,v)?2:0)+T.V[v].h.filter(h=>T.H[h].v.some(w=>S.ca[w]?.[0]===id)).length);if(v!=null)return{a:'faro',v}}
 if(b.k==='ley'&&paga('ley')&&S.mz.length)return{a:'ley'};
 if(b.k==='ruta'&&paga('ruta')){const e=botRuta(S,id);if(e!=null)return{a:'ruta',e}}
 const r=cambio(S,id),nf=suma5(b.fal);
 if(nf){const w=b.fal.findIndex(n=>n>0);
  if(!mem.of&&!S.of&&Math.random()<[.3,.6,.8][niv]&&vivos(S).some(q=>q!==id&&suma5(S.ma[q]))){mem.of=1;const g=b.sob.indexOf(Math.max(...b.sob));if(b.sob[g]>0&&g!==w){const A=[0,0,0,0,0],B=[0,0,0,0,0];A[g]=b.sob[g]>4?2:1;B[w]=1;return{a:'of',g:A,w:B}}}
  const g=b.sob.findIndex(n=>n>=r);if(g>=0&&niv+Math.random()>.3)return{a:'feria',g,w}}
 if(suma5(m)>TOPE-1&&paga('ley')&&S.mz.length)return{a:'ley'};
 return{a:'fin'}}

/* ───────── Anfitrión ───────── */
class Islas extends Anfitrion{
 me(m){super.me(m);if(this.S?.ph==='juego'&&m.v&&(m.v.n===this.S.sq||m.v.o))setTimeout(()=>game===this&&this.tick(),0)}
 addBot(){const S=this.S;if(S.pl.length>=JUEGO.max)return;const a=this.libre(rnd(8));S.pl.push({id:'b'+uid().slice(1),n:NOM[a]+' (bot)',a,s:0,on:1,b:1});this.pub(1)}
 saca(id){super.saca(id);const S=this.S;if(S.ph!=='juego'||!S.ma[id])return;S.ma[id]=[0,0,0,0,0];if(S.of)delete S.of.r[id];if(vivos(S).length<2)return this.final();if(this.de()===id)this.turno();this.pub(1)}
 de(){const S=this.S;return S.tp==='pone'||S.tp==='poneR'?S.or[S.cp[S.ci]]:S.or[S.tu]}
 inicia(){const S=this.S,n=S.pl.length,or=shuf(S.pl.map(p=>p.id)),o=f=>Object.fromEntries(or.map(id=>[id,f()])),x=n>4?1.5:1;this.esp=Date.now()+1600;
  const ix=or.map((_,i)=>i);
  this.fase('juego',0,{hx:haceMapa(S.set.mapa,n>4),or,tu:0,ro:0,cp:[...ix,...[...ix].reverse()],ci:0,uv:null,ru:{},ca:{},ma:o(()=>[0,0,0,0,0]),le:o(()=>[]),nu:o(()=>[]),te:o(()=>0),tt:o(()=>0),mz:shuf(LEY.flatMap((l,i)=>Array(Math.round(l.w*x)).fill(i))),cl:-1,mr:1,d:null,nv:null,bv:null,of:null,oi:0,gr:0,ul:0,ev:[],en:0,sq:0});
  this.decide('pone',45);this.pub(1)}
 ev(o,ms=0){const S=this.S;S.ev=[...S.ev,{i:++S.en,...o}].slice(-22);this.esp=Math.max(Date.now(),this.esp||0)+ms*(S.set.vel?.55:1)}
 decide(tp,seg){const S=this.S;this.esp=Math.max(Date.now(),this.esp||0);S.tp=tp;S.sq++;if(seg)S.dl=this.esp+seg*1000;this.pi=this.esp+(450+rnd(650))*(S.set.vel?.5:1)}
 cuentaS(){for(const p of this.S.pl)if(this.S.ma[p.id])p.s=puntos(this.S,p.id)}
 da(id,r,n){this.S.ma[id][r]+=n}
 paga(id,c){c.forEach((n,i)=>this.S.ma[id][i]-=n)}
 titulos(){const S=this.S;for(const[k,f,min]of[['nv',id=>islas(S,id),PUENTES],['bv',id=>S.tt[id],VECINO]]){const V=vivos(S),m=Math.max(...V.map(f));if(m<min)continue;if(S[k]&&V.includes(S[k])&&f(S[k])>=m)continue;const g=V.filter(id=>f(id)===m);if(g.length===1&&S[k]!==g[0]){S[k]=g[0];this.ev({t:'tit',p:g[0],k},1300)}}this.cuentaS()}
 gana(){const S=this.S,id=S.or[S.tu];this.titulos();if(total(S,id)>=S.set.pts){this.final();return true}return false}
 turno(){const S=this.S;S.of=null;S.gr=0;S.ul=0;S.d=null;this.mem={};if(S.tp==='pone'||S.tp==='poneR')return this.coloca(1);
  for(let i=0;i<9;i++){S.tu=(S.tu+1)%S.or.length;if(S.tu===0)S.ro++;if(vivos(S).includes(S.or[S.tu]))break}
  if(S.set.lim&&S.ro>=S.set.lim&&S.tu===0)return this.final();
  const id=S.or[S.tu];S.le[id].push(...S.nu[id]);S.nu[id]=[];this.ev({t:'turno',p:id},350);if(this.gana())return;this.decide('tira',30)}
 coloca(salta){const S=this.S;if(salta||S.tp==='poneR'){do S.ci++;while(S.ci<S.cp.length&&!vivos(S).includes(S.or[S.cp[S.ci]]));if(S.ci>=S.cp.length){S.tu=-1;S.tp='';S.ro=-1;this.cuentaS();return this.turno()}return this.decide('pone',45)}this.decide('poneR',45)}
 construye(k,p,x,ms=900){this.ev({t:'obra',k,p,x},ms);this.cuentaS()}
 /* Cada acción devuelve true si era válida */
 hace(id,v){const S=this.S,T=topo(S),en=(L,x)=>L.includes(x);
  if(S.tp==='pone'){if(v.a!=='casa'||!en(inicioV(S),v.v))return;S.ca[v.v]=[id,1];S.uv=v.v;this.construye('casa',id,v.v);
   if(S.ci>=S.or.length){const l=T.V[v.v].h.map(h=>[h,id,T.H[h].t,1]);for(const[,p,r,n]of l)this.da(p,r,n);this.ev({t:'prod',l},900)}this.coloca();return true}
  if(S.tp==='poneR'){if(v.a!=='ruta'||!en(inicioE(S),v.e))return;S.ru[v.e]=id;this.construye('ruta',id,v.e,600);this.coloca();return true}
  if(S.tp==='tira'){if(v.a!=='tira')return;const d=S.d=[1+rnd(6),1+rnd(6)];this.ev({t:'dados',p:id,d},1900);
   if(d[0]===d[1]){const l=[];for(const q of vivos(S)){const m=S.ma[q],c=suma5(m);if(c>TOPE){let f=c>>1;l.push([q,f]);while(f--)m[m.indexOf(Math.max(...m))]--}}this.ev({t:'temporal',p:id,l},1500);if(blancosC(S).length)this.decide('cal',40);else{S.ud=[...d,0];this.produce(id,d[0],null)}}
   else this.decide('elige',30);return true}
  if(S.tp==='cal'){if(v.a!=='cal'||!this.barco(id,v.h,v.q))return;S.ud=[...S.d,0];this.produce(id,S.d[0],null);return true}
  if(S.tp==='elige'){if(v.a!=='dado'||(v.i!==0&&v.i!==1))return;S.ud=[...S.d,v.i];this.produce(id,S.d[v.i],S.d[1-v.i]);return true}
  if(S.tp!=='acc')return;
  const seguir=()=>{if(!this.gana()){S.dl=Math.max(S.dl,Date.now()+20000);this.decide('acc')}return true},c5=a=>Array.isArray(a)&&a.length===5&&a.every(n=>Number.isInteger(n)&&n>=0&&n<9);
  if(v.a==='fin'){this.turno();return true}
  if(v.a==='nogr'){S.gr=0;return seguir()}
  if(v.a==='ruta'){if(!en(puestos(S,id,'ruta'),v.e)||cuantas(S,id,'ruta')>=OBRA.ruta.max)return;if(S.gr)S.gr--;else{if(!alcanza(S.ma[id],OBRA.ruta.c))return;this.paga(id,OBRA.ruta.c)}S.ru[v.e]=id;S.of=null;this.construye('ruta',id,v.e,500);if(S.gr&&(!puestos(S,id,'ruta').length||cuantas(S,id,'ruta')>=OBRA.ruta.max))S.gr=0;return seguir()}
  if(TIPO[v.a]){const o=OBRA[v.a];if(!en(puestos(S,id,v.a),v.v)||cuantas(S,id,v.a)>=o.max||!alcanza(S.ma[id],o.c))return;this.paga(id,o.c);S.ca[v.v]=[id,TIPO[v.a]];S.of=null;this.construye(v.a,id,v.v,900);this.cuenta(id,v.a);if(v.a==='faro'&&S.cl>=0&&alumbrado(S,S.cl)){S.cl=-1;this.ev({t:'huye',p:id},900)}return seguir()}
  if(v.a==='ley'){if(!S.mz.length||!alcanza(S.ma[id],OBRA.ley.c))return;this.paga(id,OBRA.ley.c);S.of=null;const c=S.mz.pop();if(c===4)S.te[id]++;else S.nu[id].push(c);this.ev({t:'compra',p:id,c},700);return seguir()}
  if(v.a==='usa'){const i=S.le[id].indexOf(v.c);if(i<0||S.ul)return;let ex={};
   if(v.c===0){if(!Array.isArray(v.r)||v.r.length!==2||!v.r.every(r=>REC[r]))return;v.r.forEach(r=>this.da(id,r,1));ex={r:v.r}}
   if(v.c===1){if(!puestos(S,id,'ruta').length)return;S.gr=2}
   if(v.c===3){if(!REC[v.r])return;let n=0;for(const q of vivos(S))if(q!==id&&S.ma[q][v.r]){S.ma[q][v.r]--;n++}this.da(id,v.r,n);ex={r:v.r,n}}
   if(v.c===2&&(!en(blancosC(S),v.h)||(v.q!=null?!en(victimas(S,id,v.h),v.q):victimas(S,id,v.h).length)))return;
   S.le[id].splice(i,1);S.ul=1;S.of=null;this.cuenta(id,'ley');this.ev({t:'leyenda',p:id,c:v.c,...ex},1500);if(v.c===2)this.barco(id,v.h,v.q);return seguir()}
  if(v.a==='feria'){const r=cambio(S,id);if(!REC[v.g]||!REC[v.w]||v.g===v.w||S.ma[id][v.g]<r)return;S.ma[id][v.g]-=r;this.da(id,v.w,1);this.ev({t:'feria',p:id,g:v.g,w:v.w,r},600);return seguir()}
  if(v.a==='of'){if(!c5(v.g)||!c5(v.w)||!suma5(v.g)||!suma5(v.w)||v.g.some((n,i)=>n&&v.w[i])||!alcanza(S.ma[id],v.g))return;S.of={i:++S.oi,g:v.g,w:v.w,r:{}};this.ofT=Date.now();this.of_={};for(const q of vivos(S))this.of_[q]=Date.now()+900+rnd(1600);this.ev({t:'oferta',p:id,g:v.g,w:v.w},200);return seguir()}
  if(v.a==='quita'){S.of=null;return seguir()}
  if(v.a==='trato'){const o=S.of;if(!o||o.r[v.q]!==1||!alcanza(S.ma[id],o.g)||!alcanza(S.ma[v.q],o.w))return;this.paga(id,o.g);this.paga(v.q,o.w);o.w.forEach((n,i)=>this.da(id,i,n));o.g.forEach((n,i)=>this.da(v.q,i,n));S.tt[id]++;S.tt[v.q]++;this.cuenta(id,'tr');this.cuenta(v.q,'tr');S.of=null;this.ev({t:'trato',p:id,q:v.q,g:o.g,w:o.w},1100);return seguir()}}
 barco(id,h,q){const S=this.S;if(!blancosC(S).includes(h))return false;const V=victimas(S,id,h);if(q!=null?!V.includes(q):V.length)return false;S.cl=h;let r=null;if(q!=null){const m=S.ma[q],b=m.flatMap((n,i)=>Array(n).fill(i));r=b[rnd(b.length)];m[r]--;this.da(id,r,1);this.cuenta(q,'ro')}this.ev({t:'barco',p:id,h,q:q??null,r},1800);return true}
 produce(id,n,otro){const S=this.S;if(otro!=null){const m=mareaCon(S,otro);if(m!==S.mr){S.mr=m;this.ev({t:'marea',m},900)}}const l=cosecha(S,n);for(const[,p,r,c]of l){this.da(p,r,c);this.cuenta(p,'co')}this.ev({t:'prod',n,l},l.length?1300:700);S.dl=0;this.mem={};this.decide('acc',S.set.t)}
 final(){this.S.fz=1;this.S.dl=0;this.S.sq++;this.S.of=null}
 premios(){return[['Mano de feria','cerró más tratos con vecinos','tr'],['Cuentacuentos','usó más leyendas','ley'],['Blanco del Caleuche','perdió más cartas con el barco','ro'],['Guardafaros','levantó más faros','faro'],['Buena cosecha','recibió recursos más veces','co']].map(([a,b,c])=>[a,b,this.mejores(c)]).filter(a=>a[2].length)}
 auto(id,bot,niv){const S=this.S;if(S.tp==='pone'){const L=inicioV(S);return{a:'casa',v:niv<1&&bot?maxDe(shuf(L).slice(0,8),v=>valeV(S,id,v)):maxDe(L,v=>valeV(S,id,v)+Math.random()*.3)}}
  if(S.tp==='poneR'){const T=topo(S),e=maxDe(inicioE(S),e=>{const w=T.E[e].a===S.uv?T.E[e].b:T.E[e].a;return Math.max(...T.V[w].v.filter(x=>x!==S.uv).map(x=>distante(S,x)?valeV(S,id,x):0),0)+Math.random()*.2});return{a:'ruta',e}}
  if(S.tp==='tira')return{a:'tira'};if(S.tp==='elige')return{a:'dado',i:botDado(S,id)};if(S.tp==='cal'){const c=botCaleuche(S,id);return{a:'cal',...c}}
  return bot?botPaso(S,id,niv,this.mem??={}):S.gr?{a:'nogr'}:{a:'fin'}}
 paso({now,val}){const S=this.S;let ch=0;
  if(S.fz){if(now<(this.esp||0)+900)return 0;for(const p of S.pl)if(S.ma[p.id])p.s=total(S,p.id);const dg={};for(const q of S.or)dg[q]=[1,2,3].map(k=>Object.values(S.ca).filter(c=>c[0]===q&&c[1]===k).length).concat([S.nv===q?2:0,S.bv===q?2:0,S.te[q]||0]);return this.fase('end',0,{aw:this.premios(),fz:0,dg})}
  const id=this.de(),p=this.jug(id);if(!p||p.fu){this.turno();return 1}
  /* Respuestas a la oferta en curso */
  if(S.of)for(const q of vivos(S))if(q!==id&&S.of.r[q]===undefined){const j=this.jug(q),v=j.b?null:val(q);if(v&&v.o===S.of.i&&(v.r===1||v.r===0)){j.mi=0;S.of.r[q]=v.r&&alcanza(S.ma[q],S.of.w)?1:0;ch=1}else if(j.b&&now>(this.of_?.[q]??0)){S.of.r[q]=botAcepta(S,q,S.of,S.set.b)?1:0;ch=1}else if(!j.b&&(!j.on||j.af)){S.of.r[q]=0;ch=1}}
  const v=p.b?null:val(id);
  if(v&&v.n===S.sq&&!v.o){p.mi=0;if(this.hace(id,v))return 1;if(this.malo!==S.sq+JSON.stringify(v)){this.malo=S.sq+JSON.stringify(v);S.sq++;return 1}}
  if(now<(this.esp||0))return ch;
  const auto=p.b||!p.on||p.af,niv=p.b?S.set.b:1;
  if(p.b&&S.of){const R=Object.entries(S.of.r),si=R.filter(r=>r[1]===1).map(r=>r[0]);const rivales=vivos(S).length-1;if(si.length&&now>this.ofT+2600){const q=si.sort((a,b)=>puntos(S,a)-puntos(S,b))[0];if(this.hace(id,{a:'trato',q}))return 1;S.of=null;return 1}if(R.length>=rivales&&now>this.ofT+1500||now>this.ofT+9000){S.of=null;this.pi=now+300;return 1}return ch}
  if(!(auto?now>(this.pi||0):now>S.dl+500))return ch;
  if(!auto){p.mi=(p.mi||0)+1;if(p.mi>2)p.af=1}
  if(!this.hace(id,this.auto(id,p.b,niv))){if(S.tp==='acc')this.turno();else if(S.tp==='cal')this.produce(id,S.d[0],null);else this.turno()}return 1}
}
