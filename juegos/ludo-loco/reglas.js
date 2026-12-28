/* Reglas de Ludo Loco: tablero de 4 a 8 brazos, dos dados y poderes por combinación.
   Lo usan el anfitrión, los bots y la pantalla de cada jugador, para que todos calculen lo mismo. */
'use strict';
const POD=[
 {n:'Escudo',c:[1,1],d:'Una ficha tuya queda protegida por dos vueltas.',p:'¿Qué ficha tuya proteges?'},
 {n:'Ventarrón',c:[2,2],d:'Sopla una ficha rival 6 casillas hacia atrás.',p:'¿Qué ficha rival soplas?'},
 {n:'Cambiazo',c:[3,3],d:'Una ficha tuya cambia de lugar con una rival.',p:'¿Qué ficha tuya cambias?',p2:'¿Con qué ficha rival?'},
 {n:'Hielo',c:[4,4],d:'Un rival pierde su próximo turno.',p:'Toca una ficha del rival que quieres congelar.'},
 {n:'Cohete',c:[5,5],d:'Una ficha tuya avanza 10 casillas.',p:'¿Qué ficha tuya despega?'},
 {n:'Rayo',c:[6,6],d:'Manda una ficha rival de vuelta a su casa.',p:'¿Qué ficha rival recibe el rayo?'},
 {n:'Cáscaras',c:[1,2],d:'Deja 3 cáscaras de plátano detrás de tu ficha. Quien pise una resbala 5 atrás.',p:'¿Detrás de qué ficha tuya las dejas?'},
 {n:'Turbo',c:[1,6],d:'Tu próximo tiro vale el doble.'}];
/* Casillas sorpresa: w es cuántas papeletas tiene cada una en el sorteo; b marca las bromas */
const SOR=[
 {n:'Regalo',w:3,d:'Trae un poder al azar.'},
 {n:'Trampolín',w:2,d:'La ficha salta 4 casillas adelante.'},
 {n:'Otro tiro',w:2,d:'Se tira de nuevo.'},
 {n:'Escudo gratis',w:1,d:'La ficha queda protegida por dos vueltas.'},
 {n:'Guante de resorte',w:2,b:1,d:'¡Paf! La ficha retrocede 4 casillas.'},
 {n:'Mareo',w:1,b:1,d:'La ficha cambia de lugar con una rival al azar.'},
 {n:'Mono ladrón',w:1,b:1,d:'Un mono se lleva un poder.'},
 {n:'¡A bailar!',w:1,b:1,d:'No pasa nada, pero todos bailan.'}],BRINCO=4;
/* Ritmo rápido: cuánto duran las animaciones respecto del normal */
const RAPIDO=.55;
const MANO=3,VUELO=10,SOPLO=6,RESBALON=5;
const combo=(a,b)=>POD.findIndex(p=>p.c[0]===Math.min(a,b)&&p.c[1]===Math.max(a,b));
/* Medidas del recorrido: A casillas por brazo, T en total, M es la meta */
const med=S=>{const A=2*S.L+1,T=A*S.N;return{A,T,M:T+S.L-2}};
const celda=(S,id,pr)=>{const{A,T}=med(S);return(S.as[id]*A+S.L+2+pr)%T};
const segura=(S,c)=>{const k=c%(2*S.L+1);return k===S.L+2||k===(S.L>5?3:2)};
const enPista=(S,pr)=>pr>=0&&pr<=med(S).T-2;
const cubierta=(S,id,f)=>(S.es[id+':'+f]||0)>0;
const vivos=S=>S.or.filter(id=>!S.pl.find(p=>p.id===id)?.fu);
/* Equipos: S.eq guarda el equipo de cada jugador; sin equipos, cada uno va por su cuenta */
const aliado=(S,a,b)=>a!==b&&!!S.eq&&S.eq[a]===S.eq[b];
const completo=(S,id)=>S.t[id].every(p=>p===med(S).M);
const gano=(S,id)=>S.eq?vivos(S).filter(q=>S.eq[q]===S.eq[id]).every(q=>completo(S,q)):completo(S,id);
/* De quién son las fichas que mueve: las propias o, si ya las llevó todas, las de un compañero */
const dueno=(S,id)=>{if(!S.eq||!completo(S,id))return id;const n=S.or.length,i=S.or.indexOf(id);for(let k=1;k<n;k++){const q=S.or[(i+k)%n];if(aliado(S,id,q)&&vivos(S).includes(q)&&!completo(S,q))return q}return id};
const equiposOk=(n,eq)=>!eq||n>=4&&n%2===0;
const repartoEq=(pl,eq)=>{const T=eq===1?pl.length/2:2;return Array.from({length:Math.ceil(T)},(_,t)=>pl.filter((_,i)=>(eq===1?i/2|0:i%2)===t))};
const sale=(S,d)=>S.set.sal===2||d===6||(S.set.sal===0&&d===5);
const valor=(S,i)=>S.d[i]*(S.x2?2:1);
/* A dónde llega una ficha con ese dado; null si no puede */
function destino(S,id,f,i){const pr=S.t[id][f],{M}=med(S);if(pr===M||S.us[i])return null;if(pr<0)return sale(S,S.d[i])?0:null;const a=pr+valor(S,i);return a>M?(S.set.ex?null:M):a}
function jugadas(S,id){const o=[];if(!S.d)return o;for(const i of S.d[0]===S.d[1]&&!S.us[0]?[0]:[0,1])S.t[id].forEach((pr,f)=>{const a=destino(S,id,f,i);if(a!=null&&!o.some(x=>x.i===i&&S.t[id][x.f]===pr))o.push({i,f,a})});return o}
/* Rivales que se comería esa ficha al caer en pr */
function presas(S,id,pr){if(!enPista(S,pr))return[];const c=celda(S,id,pr),r=[];if(segura(S,c))return r;for(const q of vivos(S))if(q!==id&&!aliado(S,id,q)){const L=S.t[q].map((x,f)=>enPista(S,x)&&celda(S,q,x)===c?f:-1).filter(f=>f>=0);if(L.length===1&&!cubierta(S,q,L[0]))r.push([q,L[0]])}return r}
/* Posición del recorrido de id que corresponde a una casilla; null si nunca pasa por ahí */
const desde=(S,id,c)=>{const{A,T}=med(S),x=(c-S.as[id]*A-S.L-2+2*T)%T;return x===T-1?null:x};
/* Fichas a las que se puede apuntar con un poder: [jugador, ficha] */
function blancos(S,id,x,f){const o=[],{M}=med(S);id=dueno(S,id);const mias=ok=>S.t[id].forEach((pr,i)=>ok(pr,i)&&o.push([id,i])),riv=ok=>{for(const q of vivos(S))if(q!==id&&!aliado(S,id,q))S.t[q].forEach((pr,i)=>ok(pr,i,q)&&o.push([q,i]))},libre=(pr,i,q)=>enPista(S,pr)&&!cubierta(S,q,i);
 if(x===0)mias((pr,i)=>enPista(S,pr)&&!cubierta(S,id,i));
 else if(x===1)riv((pr,i,q)=>libre(pr,i,q)&&pr>0);
 else if(x===2){const par=(g,q,i)=>desde(S,id,celda(S,q,S.t[q][i]))!=null&&desde(S,q,celda(S,id,S.t[id][g]))!=null&&celda(S,q,S.t[q][i])!==celda(S,id,S.t[id][g]);
  if(f==null)mias((pr,g)=>enPista(S,pr)&&vivos(S).some(q=>q!==id&&!aliado(S,id,q)&&S.t[q].some((p,i)=>libre(p,i,q)&&par(g,q,i))));else if(enPista(S,S.t[id][f]))riv((pr,i,q)=>libre(pr,i,q)&&par(f,q,i))}
 else if(x===3)riv((pr,i,q)=>!S.fr[q]&&pr<M);
 else if(x===4)mias(pr=>pr>=0&&pr<M);
 else if(x===5)riv((pr,i,q)=>libre(pr,i,q)&&!segura(S,celda(S,q,pr)));
 else if(x===6)mias(pr=>enPista(S,pr)&&cascaras(S,id,pr).length>0);
 return o}
const cascaras=(S,id,pr)=>{const{T}=med(S),o=[];for(let k=1;k<4;k++){const c=(celda(S,id,pr)-k+T)%T;if(!segura(S,c)&&!S.tr.some(t=>t[0]===c)&&!S.so?.includes(c))o.push(c)}return o};
const avance=(S,id)=>{const{M}=med(S);return Math.round(100*S.t[id].reduce((a,p)=>a+Math.max(0,p),0)/(M*S.t[id].length))};
/* Cuántos rivales podrían alcanzar esa posición con un tiro */
function peligro(S,id,pr){if(!enPista(S,pr))return 0;const{T}=med(S),c=celda(S,id,pr);if(segura(S,c))return 0;let n=0;for(const q of vivos(S))if(q!==id&&!aliado(S,id,q))for(const x of S.t[q])if(enPista(S,x)){const d=(c-celda(S,q,x)+T)%T;if(d>0&&d<7&&x+d<=T-2)n++}return n}

/* ───────── Bots ───────── */
function pesa(S,id,m){const pr=S.t[id][m.f],{T,M}=med(S);let v=(m.a-Math.max(0,pr))*.8;if(pr<0)v+=38;if(m.a===M)v+=45;if(pr<=T-2&&m.a>T-2)v+=26;
 for(const[q,f]of presas(S,id,m.a))v+=40+S.t[q][f]*.6;const c=enPista(S,m.a)&&celda(S,id,m.a);if(c!==false){if(segura(S,c))v+=12;if(S.so?.includes(c))v+=7;if(S.tr.some(t=>t[0]===c&&t[1]!==id&&!aliado(S,id,t[1]))&&!cubierta(S,id,m.f))v-=22}
 if(!cubierta(S,id,m.f))v+=(peligro(S,id,pr)-peligro(S,id,m.a))*(8+Math.max(0,pr)*.25);return v}
function botMueve(S,id,niv){const J=jugadas(S,id);if(!J.length)return null;if(Math.random()<[.55,.15,0][niv])return J[Math.floor(Math.random()*J.length)];return J.map(m=>[pesa(S,id,m),m]).sort((a,b)=>b[0]-a[0])[0][1]}
/* Elige si conviene usar un poder ahora: devuelve {x,f,q,g} o null */
function botPoder(S,id,niv){if(Math.random()<[.7,.35,.1][niv])return null;const yo_=id;id=dueno(S,id);const pr=(q,f)=>S.t[q][f],{T}=med(S);let mejor=null,mv=0;const pon=(v,o)=>{if(v>mv){mv=v;mejor=o}};
 for(const x of new Set(S.po[yo_])){const B=blancos(S,id,x);
  if(x===7)pon(18,{x});
  if(x===0)for(const[q,f]of B){const p=peligro(S,q,pr(q,f));if(p)pon(p*12+pr(q,f)*.4,{x,f})}
  if(x===1)for(const[q,f]of B)if(pr(q,f)>T*.3)pon(pr(q,f)*.3,{x,q,g:f});
  if(x===2)for(const[,f]of B)for(const[q,g]of blancos(S,id,2,f)){const v=desde(S,id,celda(S,q,pr(q,g)))-pr(id,f);if(v>9)pon(v,{x,f,q,g})}
  if(x===3)for(const[q,f]of B){const a=avance(S,q);if(a>35)pon(a*.4,{x,q,g:f})}
  if(x===4)for(const[,f]of B)pon(12+presas(S,id,pr(id,f)+VUELO).length*45+(pr(id,f)+VUELO>T-2?14:0),{x,f});
  if(x===5)for(const[q,f]of B)if(pr(q,f)>T*.2)pon(pr(q,f)*.7,{x,q,g:f});
  if(x===6)for(const[,f]of B){const p=peligro(S,id,pr(id,f));if(p)pon(p*14,{x,f})}}
 return mejor}

/* ───────── Anfitrión ───────── */
class Ludo extends Anfitrion{
 me(m){super.me(m);if(this.S?.ph==='juego'&&m.v?.n===this.S.sq)setTimeout(()=>game===this&&this.tick(),0)}
 addBot(){const S=this.S;if(S.pl.length>=JUEGO.max)return;const a=this.libre(rnd(8));S.pl.push({id:'b'+uid().slice(1),n:NOM[a]+' (bot)',a,s:0,on:1,b:1});this.pub(1)}
 saca(id){super.saca(id);const S=this.S;if(S.ph!=='juego'||!S.t[id])return;S.t[id]=S.t[id].map(()=>-1);S.po[id]=[];if(vivos(S).length<2||S.eq&&new Set(vivos(S).map(q=>S.eq[q])).size<2)return this.final();if(S.or[S.tu]===id)this.sigue();this.pub(1)}
 empezar(){const S=this.S;if(!equiposOk(S.pl.length,S.set.eq))return;const c=S.set.copa|0;if(!c)S.cp=null;else if(!S.cp||S.cp.i>=S.cp.n)S.cp={n:c,i:0,pt:{},nm:{},g:[]};else S.cp.n=Math.max(c,S.cp.i+1);super.empezar()}
 lobby(){if(this.S.cp&&this.S.cp.i>=this.S.cp.n)this.S.cp=null;super.lobby()}
 /* Copa: otra partida con los mismos, más quienes estaban en espera */
 siguiente(){const S=this.S;S.pl=S.pl.filter(p=>p.b||p.on&&!p.fu);for(const e of S.esp||[])if(S.pl.length<JUEGO.max&&this.M[e.id]&&!S.pl.some(p=>p.id===e.id)){const w=this.M[e.id].av|0;S.pl.push({id:e.id,n:e.n,a:this.libre(w),w,s:0,on:1})}if(S.pl.length<JUEGO.min||!equiposOk(S.pl.length,S.set.eq))return this.lobby();this.empezar()}
 /* Puntos por lugar: 5, 3, 2 y 1. En equipos, cada integrante recibe los de su equipo; los empates reciben lo mismo */
 puntos(){const S=this.S,cp=S.cp;if(!cp)return{};const P=S.pl.filter(p=>!p.fu&&S.t[p.id]),g={},E=S.eq?Object.values(P.reduce((o,p)=>((o[S.eq[p.id]]??=[]).push(p),o),{})):P.map(p=>[p]),m=L=>L.reduce((a,p)=>a+p.s,0)/L.length;
  for(const L of E){const l=E.filter(K=>m(K)>m(L)).length;for(const p of L){g[p.id]=[5,3,2,1][l]||0;cp.pt[p.id]=(cp.pt[p.id]||0)+g[p.id];cp.nm[p.id]=[p.n,p.a];if(!l)cp.g.push([cp.i,p.id])}}cp.i++;return{cpg:g}}
 inicia(){const S=this.S,n=S.pl.length,N=Math.max(4,n);let J=shuf(S.pl.map(p=>p.id)),eq=null;
  /* Los compañeros se sientan alternados, para que los turnos se repartan entre equipos */
  if(S.set.eq){const E=shuf(repartoEq(S.pl,S.set.eq)).map(g=>shuf(g.map(p=>p.id)));J=Array.from({length:n},(_,i)=>E[i%E.length][i/E.length|0]);eq={};E.forEach((g,t)=>g.forEach(id=>eq[id]=t))}
  const as={},t={},po={},lib=POD.map((_,i)=>i).filter(i=>S.set.p[i]);
  J.forEach((id,i)=>{as[id]=n===2?i*2:i;t[id]=Array.from({length:S.set.f},(_,f)=>S.set.ini&&!f?0:-1);po[id]=S.set.reg&&lib.length?[lib[rnd(lib.length)]]:[]});
  this.esp=Date.now()+1500;this.Z={};
  this.fase('juego',0,{N,L:N>6?5:6,so:null,eq,as,t,po,or:J,tu:-1,es:{},fr:{},tr:[],ev:[],en:0,sq:0,fn:S.set.lim?Date.now()+S.set.lim*6e4:0,d:null,us:[0,0],x2:0,tp:'tira'});if(S.set.so){const Q=this.S;Q.so=[];for(let a=0;a<N;a++)Q.so.push(this.hueco(a))}this.sigue();this.pub(1)}
 /* Casilla libre para una sorpresa, en un brazo o en todo el recorrido */
 hueco(a){const S=this.S,{A,T}=med(S),oc=new Set([...S.so,...S.tr.map(t=>t[0])]);for(const q of S.or)for(const p of S.t[q])if(enPista(S,p))oc.add(celda(S,q,p));const L=[];for(let c=a==null?0:a*A;c<(a==null?T:(a+1)*A);c++)if(!segura(S,c)&&!oc.has(c))L.push(c);return L[rnd(L.length)]}
 ev(o,ms){const S=this.S;S.ev=[...S.ev,{i:++S.en,...o}].slice(-26);this.esp=Math.max(Date.now(),this.esp||0)+ms*(S.set.vel?RAPIDO:1)}
 /* Nuevo punto de decisión: se reinicia el reloj del jugador y el tiempo de "pensar" de los bots */
 decide(tp){const S=this.S;this.esp=Math.max(Date.now(),this.esp||0);S.tp=tp;S.sq++;S.dl=this.esp+S.set.t*1000;this.pi=this.esp+(150+rnd(450))*(S.set.vel?RAPIDO:1)}
 sigue(){const S=this.S;if(S.fn&&Date.now()>S.fn){this.ev({t:'tiempo'},1200);return this.final()}for(let v=0;v<40;v++){S.tu=(S.tu+1)%S.or.length;const id=S.or[S.tu];if(this.jug(id)?.fu||!this.jug(id))continue;
   for(let f=0;f<S.t[id].length;f++){const k=id+':'+f;if(S.es[k]&&--S.es[k]<=0)delete S.es[k]}
   if(S.fr[id]){delete S.fr[id];this.ev({t:'salta',p:id},1200);continue}break}
  S.d=null;S.us=[0,0];S.x2=0;S.re=0;S.ex=0;S.up=0;this.decide('tira')}
 tira(id){const S=this.S,[a,b]=this.fijos?.shift()||[1+rnd(6),1+rnd(6)],x=combo(a,b);let g=-1;if(x>=0&&S.set.p[x]){if(S.po[id].length<MANO){S.po[id].push(x);g=x;this.cuenta(id,'g')}else g=-2}
  S.d=[a,b];S.us=[0,0];S.x2=S.x2===1?2:0;if(a===b&&S.set.dob)S.ex=1;this.ev({t:'tira',p:id,d:[a,b],g,x2:S.x2},g>=0?2250:1250);
  if(!jugadas(S,dueno(S,id)).length){this.ev({t:'nada',p:id},900);this.cierra(id)}else this.decide('mueve')}
 /* Terminó el tiro: con dobles, al comer o al llegar a la meta se tira de nuevo (hasta 2 veces) */
 cierra(id){const S=this.S;if(gano(S,id))return this.final();if(S.ex&&S.re<2){S.re++;S.ex=0;S.d=null;S.us=[0,0];S.x2=0;S.up=0;this.ev({t:'otra',p:id},500);return this.decide('tira')}this.sigue()}
 casa(id,q,f){const S=this.S;S.t[q][f]=-1;delete S.es[q+':'+f];this.ev({t:'come',p:id,q,f},1200);this.cuenta(id,'c');this.cuenta(q,'r');
  const V=this.jug(q),A=this.jug(id);if(V?.b&&Math.random()<.65)this.gesto(V,[1,5,6][rnd(3)],id);if(A?.b&&Math.random()<.4)this.gesto(A,[0,8,9][rnd(3)])}
 gesto(p,g,a){const T=this.esp-Date.now()+300;setTimeout(()=>{if(game!==this)return;const x=g+10*(a?this.S.pl.findIndex(q=>q.id===a)+1:0);lanza(x,p.id);this.net.fx(x,p.id)},Math.max(0,T))}
 aterriza(yo,f,id=yo,sinCaja=0){const S=this.S,o=id===yo?{}:{o:id},pr=S.t[id][f],{M}=med(S);if(pr===M){S.ex=1;this.ev({t:'meta',p:yo,f,...o},1000);return}if(!enPista(S,pr))return;
  const c=celda(S,id,pr),k=S.tr.findIndex(t=>t[0]===c&&t[1]!==id&&!aliado(S,id,t[1]));if(k>=0&&!cubierta(S,id,f)){const de=pr,a=Math.max(0,pr-RESBALON);this.cuenta(S.tr[k][1],'k');S.tr.splice(k,1);S.t[id][f]=a;this.ev({t:'resbala',p:yo,f,de,a,...o},1100);return}
  for(const[q,g]of presas(S,id,pr)){S.ex=1;/* La mejor captura se guarda para la repetición */if(S.t[q][g]>=(this.Z.mj?.pr||0))this.Z.mj={p:id,yo,f,de:this.de_??-1,q,g,pr:S.t[q][g],t:JSON.parse(JSON.stringify(S.t))};this.casa(yo,q,g)}
  if(!sinCaja&&S.so?.includes(c))this.sorpresa(yo,f,id,c)}
 sorpresa(yo,f,id,c){const S=this.S,o=id===yo?{}:{o:id},{M}=med(S),lib=POD.map((_,i)=>i).filter(i=>S.set.p[i]),riv=blancos(S,yo,2,f).filter(([q])=>q!==id);
  let k=shuf(SOR.flatMap((s,i)=>Array(s.w).fill(i)))[0],x;if(k===0&&(!lib.length||S.po[yo].length>=MANO))k=2;if(k===5&&!riv.length||k===6&&!S.po[yo].length)k=7;if(k===4&&S.t[id][f]===0)k=7;
  if(k===0)S.po[yo].push(x=lib[rnd(lib.length)]);if(k===6)x=S.po[yo].splice(rnd(S.po[yo].length),1)[0];if(k===2)S.ex=1;if(k===3)S.es[id+':'+f]=2;
  const n=this.hueco();S.so=S.so.filter(z=>z!==c);if(n!=null)S.so.push(n);this.cuenta(yo,'j');this.ev({t:'caja',p:yo,f,k,x,c,...o},2100);const de=S.t[id][f];
  if(k===1){const a=Math.min(M,de+BRINCO);S.t[id][f]=a;this.ev({t:'vuela',p:yo,f,de,a,...o},1150);this.aterriza(yo,f,id,1)}
  if(k===4){const a=Math.max(0,de-BRINCO);S.t[id][f]=a;this.ev({t:'vuelve',p:id,f,de,a},600)}
  if(k===5){const[q,g]=riv[rnd(riv.length)],a=desde(S,id,celda(S,q,S.t[q][g])),b=desde(S,q,celda(S,id,de));S.t[id][f]=a;S.t[q][g]=b;this.ev({t:'cambia',p:yo,o:id,f,a,q,g,b},1050)}}
 mueve(id,i,f){const S=this.S,o=dueno(S,id),de=S.t[o][f],a=destino(S,o,f,i);this.de_=de;S.us[i]=1;S.t[o][f]=a;this.ev({t:'mueve',p:id,f,de,a,...(o===id?{}:{o})},de<0?520:(a-de)*100+150);this.aterriza(id,f,o);this.cuentaS();
  if(gano(S,id)||!jugadas(S,dueno(S,id)).length)this.cierra(id);else this.decide('mueve')}
 poder(id,o){const S=this.S,{x,f,q,g}=o,D=dueno(S,id),k=S.po[id].indexOf(x);if(k<0||S.up||S.tp!=='tira'||S.x2)return false;const en=(L,a,b)=>L.some(z=>z[0]===a&&z[1]===b);
  if(x===2?!(en(blancos(S,id,2),D,f)&&en(blancos(S,id,2,f),q,g)):[1,3,5].includes(x)?!en(blancos(S,id,x),q,g):x!==7&&!en(blancos(S,id,x),D,f))return false;
  S.po[id].splice(k,1);S.up=1;this.cuenta(id,'w');this.ev({t:'poder',p:id,x,f,q,g,...(D===id?{}:{o:D}),...(x===6?{c:cascaras(S,D,S.t[D][f])}:{})},1300);
  if(x===0)S.es[D+':'+f]=2;
  if(x===1){const de=S.t[q][g],a=Math.max(0,de-SOPLO);S.t[q][g]=a;this.ev({t:'vuelve',p:q,f:g,de,a},700)}
  if(x===2){const a=desde(S,D,celda(S,q,S.t[q][g])),b=desde(S,q,celda(S,D,S.t[D][f]));S.t[D][f]=a;S.t[q][g]=b;this.ev({t:'cambia',p:id,o:D,f,a,q,g,b},1050)}
  if(x===3)S.fr[q]=1;
  if(x===4){const de=S.t[D][f],a=Math.min(med(S).M,de+VUELO);this.de_=de;S.t[D][f]=a;this.ev({t:'vuela',p:id,o:D,f,de,a},1150);this.aterriza(id,f,D)}
  if(x===5)this.casa(id,q,g);
  if(x===6)for(const c of cascaras(S,D,S.t[D][f]))S.tr.push([c,id]);
  if(x===7)S.x2=1;
  this.cuentaS();if(gano(S,id))this.final();else this.decide('tira');return true}
 cuentaS(){for(const p of this.S.pl)if(this.S.t[p.id])p.s=avance(this.S,p.id)}
 final(){this.cuentaS();this.S.fz=1;this.S.dl=0}
 premios(){return[['Terror del tablero','se comió más fichas','c'],['Hechicero','usó más poderes','w'],['Imán de desgracias','volvió más veces a casa','r'],['Curioso','abrió más sorpresas','j'],['Rey del plátano','hizo resbalar a más rivales','k']].map(([a,b,c])=>[a,b,this.mejores(c)]).filter(a=>a[2].length)}
 paso({now,val}){const S=this.S;if(now<(this.esp||0))return 0;if(S.fz)return this.fase('end',0,{aw:this.premios(),fz:0,eq:S.eq,...this.puntos(),rp:this.Z.mj?{...this.Z.mj,N:S.N,L:S.L,as:S.as,or:S.or}:null});
  const id=S.or[S.tu],p=this.jug(id);if(!p||p.fu){this.sigue();return 1}
  const v=p.b?null:val(id),D=dueno(S,id),solo=S.tp==='mueve'&&jugadas(S,D),auto=p.b||!p.on||p.af,niv=p.b?S.set.b:1;
  if(v&&v.n===S.sq){p.mi=0;
   if(v.a==='tira'&&S.tp==='tira'){this.tira(id);return 1}
   if(v.a==='mueve'&&S.tp==='mueve'&&solo.some(m=>m.a===destino(S,D,v.f,v.i))&&(v.i===0||v.i===1)&&destino(S,D,v.f,v.i)!=null){this.mueve(id,v.i,v.f);return 1}
   if(v.a==='poder'&&this.poder(id,v))return 1}
  if(solo&&solo.length===1&&!this.tuto&&now>this.esp+250){this.mueve(id,solo[0].i,solo[0].f);return 1}
  const tarde=!this.tuto&&now>S.dl+400;if(!(auto?now>(this.pi||0):tarde))return 0;
  if(!auto){p.mi=(p.mi||0)+1;if(p.mi>1)p.af=1}
  if(S.tp==='tira'){const o=auto&&!S.up&&!S.x2?botPoder(S,id,niv):null;if(!o||!this.poder(id,o))this.tira(id)}else{const m=botMueve(S,D,niv);this.mueve(id,m.i,m.f)}return 1}
}

/* ───────── Tutorial: una partida corta con dados arreglados y un rival que espera ───────── */
class Tutorial extends Ludo{
 get tuto(){return 1}
 inicia(){this.et=0;this.fijos=[];super.inicia()}
 yoT(){return this.yo}rival(){return this.S.or.find(i=>i!==this.yo)}
 /* Siempre le toca a quien aprende */
 sigue(){const S=this.S;if(!this.et){S.t[this.yo]=[3,-1];S.t[this.rival()]=[10,-1]}S.tu=(S.or.indexOf(this.yo)+S.or.length-1)%S.or.length;super.sigue()}
 decide(tp){const S=this.S;if(tp==='tira'){this.et++;const y=this.yo,r=this.rival();this.meta_=null;
   if(this.et===1)this.fijos=[[6,3]];
   if(this.et===2){let ok=0;const L=S.t[y].map((p,f)=>[p,f]).sort((a,b)=>b[0]-a[0]);for(const[p,f]of L){for(const d of[4,5,3]){const c=celda(S,y,p+d),q=desde(S,r,c);if(enPista(S,p+d)&&!segura(S,c)&&q!=null){S.t[r]=[q,-1];this.fijos=[[d,d===3?4:3]];this.meta_=[0,f];ok=1;break}}if(ok)break}}
   if(this.et===3)this.fijos=[[6,6]];
   if(this.et===4&&S.po[y].includes(5)){for(let q=20;q<med(S).T-2;q++){const c=celda(S,r,q);if(!segura(S,c)&&!S.t[y].some(p=>enPista(S,p)&&celda(S,y,p)===c)){S.t[r]=[q,-1];break}}}
  }super.decide(tp);S.dl=0}
 mueve(id,i,f){this.meta_=null;super.mueve(id,i,f)}
 paso(a){return this.et>4||this.S.fz?0:super.paso({...a,now:Math.min(a.now,Date.now())})}
}
