/* Pantalla de Ludo Loco: tablero, dados, poderes y gestos */
'use strict';
/* Colores propios de este juego: más vivos, y amarillo en lugar de café */
COL.splice(0,8,'#ff2a2a','#1f5cff','#10c848','#ff4aa6','#ff7f0a','#00c4e6','#9b38ff','#ffd60a');
const NS=c=>`<svg viewBox="0 0 100 100" aria-hidden="true" stroke="#20164a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${c}</svg>`;
const IP=['<path d="M50 8l36 12c2 34-10 60-36 72C24 80 12 54 14 20Z" fill="#5fb4ff"/><path d="M50 22v54" fill="none"/>',
'<path d="M10 38h50c18 0 18-24 2-22M10 56h66c20 0 18 28 0 24M18 74h30" fill="none" stroke="#10a3b5" stroke-width="10"/>',
'<path d="M12 36h54V20l24 24-24 22V52H12Z" fill="#ff6fa5" transform="translate(0 -10)"/><path d="M88 68H34V52L10 74l24 22V84h54Z" fill="#ffcf33"/>',
'<path d="M50 8v84M14 29l72 42M86 29L14 71M38 14l12 12 12-12M38 86l12-12 12 12M14 46l16-6-2-18M86 54l-16 6 2 18M86 46l-16-6 2-18M14 54l16 6-2 18" fill="none" stroke="#2b8fe0" stroke-width="7"/>',
'<path d="M36 74l-8 18 22-10 22 10-8-18" fill="#ffcf33"/><path d="M50 6c22 16 24 44 16 70H34C26 50 28 22 50 6Z" fill="#f0442e"/><circle cx="50" cy="40" r="10" fill="#fff"/><path d="M32 52L16 72l18 2M68 52l16 20-18 2" fill="#2b50e0"/>',
'<path d="M58 4L18 56h26l-8 40 46-56H54Z" fill="#ffcf33"/>',
'<path d="M50 20c4 22 2 34 0 44 12-4 26 0 38 14-16 4-26 2-36-4-6 10-20 18-40 14 6-14 18-22 28-24-4-14-2-30 10-44Z" fill="#ffdf4d"/><path d="M50 20l-3-9h8l-1 9" fill="#8c5a2b"/>',
'<path d="M8 50h20M4 68h22M14 32h18" fill="none" stroke-width="7"/><rect x="36" y="22" width="56" height="56" rx="12" fill="#8a4fd8" transform="rotate(10 64 50)"/><path d="M50 40l12 20M63 38L49 62M70 44q8-8 12 0c2 6-10 12-13 20l14 2" fill="none" stroke="#fff" stroke-width="6"/>'];
const ipod=i=>svg(NS(IP[i]));
/* Dibujos de las sorpresas; escudo y mareo reutilizan los de sus poderes */
const REG='<rect x="16" y="44" width="68" height="46" rx="6" fill="#ff2f8e"/><rect x="10" y="30" width="80" height="20" rx="6" fill="#ff6fb5"/><path d="M50 30v60" stroke="#20164a" stroke-width="18"/><path d="M50 32v56" stroke="#ffd93d" stroke-width="10"/><path d="M50 30C34 6 16 14 24 26c4 6 16 5 26 4ZM50 30C66 6 84 14 76 26c-4 6-16 5-26 4Z" fill="#ffd93d"/>';
const ISOR=[REG,'<path d="M24 60l52 6-52 6 52 6" fill="none" stroke-width="7"/><rect x="14" y="84" width="72" height="10" rx="4" fill="#8a4fd8"/><path d="M50 6l22 24H60v20H40V30H28Z" fill="#12c06a"/>',
'<rect x="8" y="30" width="46" height="46" rx="10" fill="#fff" transform="rotate(-10 31 53)"/><rect x="50" y="22" width="42" height="42" rx="10" fill="#ffd93d" transform="rotate(12 71 43)"/><path d="M22 45h.1M31 53h.1M41 62h.1M64 34h.1M78 52h.1" stroke-width="11"/>',IP[0],
'<path d="M8 70l10-22 10 22 10-22 10 22" fill="none" stroke-width="7"/><path d="M48 34c0-18 40-22 44 4 3 24-8 36-24 36H48Z" fill="#f0442e"/><path d="M52 54c10 6 20 2 20-8" fill="none"/><rect x="42" y="38" width="12" height="38" rx="4" fill="#fff"/>',IP[2],
'<circle cx="18" cy="46" r="12" fill="#c98a55"/><circle cx="82" cy="46" r="12" fill="#c98a55"/><circle cx="50" cy="48" r="36" fill="#8c5a2b"/><path d="M50 40C40 24 22 34 28 52c-6 22 50 22 44 0 6-18-12-28-22-12Z" fill="#f0c79a"/><circle cx="40" cy="46" r="4" fill="#20164a"/><circle cx="60" cy="46" r="4" fill="#20164a"/><path d="M36 60q14 14 28 0" fill="none"/>',
'<path d="M36 74V20l44-10v54" fill="none" stroke-width="8"/><ellipse cx="26" cy="76" rx="14" ry="11" fill="#ff5fae"/><ellipse cx="70" cy="66" rx="14" ry="11" fill="#ff5fae"/>'];
/* Gestos: los 5 de siempre y 5 propios del ludo */
const cara='<circle cx="50" cy="50" r="40" ',ojos='<circle cx="35" cy="48" r="4" fill="#20164a"/><circle cx="65" cy="48" r="4" fill="#20164a"/>';
ICO.push(cara+'fill="#f0442e"/><path d="M22 32l22 10M78 32L56 42" fill="none" stroke-width="7"/>'+ojos+'<path d="M32 74q18-16 36 0" fill="none"/>',
 cara+'fill="#ffcf33"/><path d="M24 38l18-4M76 38l-18-4M28 48q8 6 16 0M56 48q8 6 16 0M36 76q14-14 28 0" fill="none"/><path d="M30 56c-12 16-8 26 0 26s12-10 0-26ZM70 56c12 16 8 26 0 26s-12-10 0-26Z" fill="#5fb4ff"/>',
 '<path d="M24 10h52M24 90h52" stroke-width="9"/><path d="M30 14c0 22 16 26 16 36S30 64 30 86h40c0-22-16-26-16-36s16-14 16-36Z" fill="#fff"/><path d="M36 82q14-20 28 0Z" fill="#ff8a1f"/>',
 '<path d="M36 74V20l44-10v54" fill="none" stroke-width="8"/><ellipse cx="26" cy="76" rx="14" ry="11" fill="#8a4fd8"/><ellipse cx="70" cy="66" rx="14" ry="11" fill="#8a4fd8"/>',
 '<path d="M14 80L8 28l24 20L50 14l18 34 24-20-6 52Z" fill="#ffcf33"/><circle cx="50" cy="64" r="6" fill="#f0442e"/><circle cx="30" cy="66" r="4" fill="#12a05c"/><circle cx="70" cy="66" r="4" fill="#12a05c"/>');
NICO.push('Enojo','Llanto','¡Apúrate!','Baile','Rey');

/* ───────── Tablero ───────── */
const g2=n=>+n.toFixed(3);
function geo(N,L,yo){const ap=1.5/Math.tan(Math.PI/N),A=2*L+1,R=(a,x,y)=>{const t=(a-yo)*2*Math.PI/N+Math.PI,c=Math.cos(t),s=Math.sin(t);return[x*c-y*s,x*s+y*c]},ang=a=>(a-yo)*360/N+180;
 const uv=(a,u,v)=>R(a,u,-(ap+v+.5)),cel=c=>{const a=c/A|0,k=c%A;return k<L?uv(a,-1,k):k===L?uv(a,0,L-1):uv(a,1,2*L-k)};
 const D=({4:6.15,5:7,6:7.4,7:7.55,8:7.95})[N],r=Math.min(2.6,D*Math.sin(Math.PI/N)-1.62),casa=a=>R(a+.5,0,-D);
 let x0=0,x1=0,y0=0,y1=0;const ve=(x,y,m)=>{x0=Math.min(x0,x-m);x1=Math.max(x1,x+m);y0=Math.min(y0,y-m);y1=Math.max(y1,y+m)};
 for(let a=0;a<N;a++){ve(...casa(a),r+.15);for(const u of[-1.5,1.5])ve(...R(a,u,-(ap+L)),.08)}
 return{N,L,yo,A,T:A*N,M:A*N+L-2,ap,r,R,ang,uv,cel,casa,vb:[x0,y0,x1-x0,y1-y0].map(g2)}}
/* Lugar de una ficha según su avance */
function lugar(G,arm,pr,f,n){if(pr<0){const[x,y]=G.casa(arm),e=n<2?0:G.r*.47,t=f*2*Math.PI/n-Math.PI/2-(n===2?Math.PI/2:0);return[x+e*Math.cos(t),y+e*Math.sin(t),Math.min(1.75,G.r*(n>2?.72:.85))]}
 if(pr<=G.T-2)return[...G.cel((arm*G.A+G.L+2+pr)%G.T),1.12];if(pr<G.M)return[...G.uv(arm,0,G.L-2-(pr-(G.T-1))),1.12];
 const h_=G.ap*.66;return[...G.R(arm,n<2?0:(f-(n-1)/2)*Math.min(.62,1.7/n),-h_),.85]}
function dibuja(G,cols){const{N,L,A,T}=G,tr=([x,y],a)=>`transform="translate(${g2(x)} ${g2(y)}) rotate(${g2(G.ang(a))})"`,S={N,L};let o='';
 for(let a=0;a<N;a++){const[x,y]=G.casa(a),c=cols[a];o+=`<g class="casa" data-a="${a}"><circle class="borde" cx="${g2(x)}" cy="${g2(y)}" r="${g2(G.r)}" fill="${c||'#0d6b5a'}" stroke="${c?'#ffcf33':'none'}" stroke-width="0"/><circle cx="${g2(x)}" cy="${g2(y)}" r="${g2(G.r)}" fill="none" stroke="#20164a" stroke-width=".12"/>${c?`<circle cx="${g2(x)}" cy="${g2(y)}" r="${g2(G.r*.82)}" fill="#fffdf4"/>`:''}</g>`}
 const celd=(p,a,fill,ex='')=>`<g ${tr(p,a)}><rect x="-.5" y="-.5" width="1" height="1" rx=".14" fill="${fill}" stroke="#20164a" stroke-width=".07"/>${ex}</g>`;
 const est='<path d="M0-.34l.1 .22 .24 .03-.18 .17 .05 .24L0 .2l-.21 .12 .05-.24-.18-.17 .24-.03Z" fill="#ffcf33" stroke="#20164a" stroke-width=".05" stroke-linejoin="round"/>',fle=c=>`<path d="M-.24-.12L0 .16l.24-.28" fill="none" stroke="#fff" stroke-width=".14" stroke-linecap="round" stroke-linejoin="round"/>`;
 for(let c=0;c<T;c++){const a=c/A|0,k=c%A;o+=celd(G.cel(c),a,k===L+2&&cols[a]?cols[a]:'#fffdf4',k===L+2&&cols[a]?fle():segura(S,c)?est:'')}
 for(let a=0;a<N;a++)for(let v=0;v<L-1;v++)o+=celd(G.uv(a,0,v),a,cols[a]||'#cfe3dc');
 for(let a=0;a<N;a++){const p=G.R(a,-1.5,-G.ap),q=G.R(a,1.5,-G.ap);o+=`<path d="M0 0L${g2(p[0])} ${g2(p[1])}L${g2(q[0])} ${g2(q[1])}Z" fill="${cols[a]||'#cfe3dc'}" stroke="#20164a" stroke-width=".08" stroke-linejoin="round"/>`}
 return o}
const muneco=a=>`<g class="cu"><g transform="translate(-.5 -.58) scale(.01)" stroke="#20164a" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${CUERPO[a&7](COL[a&7])}</g></g>`;
const lienzo=(G,cols,ex='')=>svg(`<svg class="tablero" viewBox="${G.vb.join(' ')}" role="group" aria-label="Tablero">${dibuja(G,cols)}<g class="marcas"></g><g class="fichas">${ex}</g></svg>`);
const PIP=[[],[[50,50]],[[28,28],[72,72]],[[26,26],[50,50],[74,74]],[[28,28],[72,28],[28,72],[72,72]],[[27,27],[73,27],[50,50],[27,73],[73,73]],[[28,24],[72,24],[28,50],[72,50],[28,76],[72,76]]];
const cubo=n=>`<svg viewBox="0 0 100 100" aria-hidden="true">${PIP[n].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="10" fill="${n===1?'#d5341f':'#20164a'}"/>`).join('')}</svg>`;
const listaP=(ex)=>h('div',{cls:'lista-p'},POD.map((p,i)=>!ex||ex[i]?h('div',{},ipod(i),h('span',{},h('b',{},p.n),p.d),h('span',{cls:'par','aria-label':p.c.join(' y ')},p.c.map(n=>svg(cubo(n))))):null));
function hoja(tit,...k){const d=h('dialog',{cls:'hoja'},h('h3',{},tit),...k);d.append(boton('Cerrar',()=>d.close(),'go'));d.onclose=()=>d.remove();d.onclick=e=>{if(e.target===d)d.close()};document.body.append(d);d.showModal();return d}

/* ───────── Partida en pantalla ───────── */
let B=null,plano=!!store(LS,'ll_2d');
/* Tablero plano: respaldo para equipos sin 3D. Tiene las mismas funciones que creaEscena */
function creaPlano({G,cols,fig,caja,vel=1}){
 const dz=ms=>duerme(ms*vel);const T=lienzo(G,cols),fic=T.querySelector('.fichas'),mar=T.querySelector('.marcas'),F={};caja.append(T);
 for(const k in fig){const e=document.createElementNS('http://www.w3.org/2000/svg','g');e.setAttribute('class','fi');e.innerHTML=`<circle class="aro" r=".62" fill="#ffffffb0" stroke="#f0442e" stroke-width=".2"/>${fig[k].e?`<ellipse cy=".42" rx=".5" ry=".17" fill="${fig[k].e}" stroke="#20164a" stroke-width=".06"/>`:''}${muneco(fig[k].a)}<circle class="esc" r=".62" fill="#5fb4ff55" stroke="#2b50e0" stroke-width=".1" visibility="hidden"/>`;fic.append(e);F[k]=e}
 const pone=(k,x,y,s)=>{F[k].P=[x,y];F[k].style.transform=`translate(${g2(x)}px,${g2(y)}px) scale(${g2(s)})`},va=(k,pr)=>{const[id,f]=k.split(':'),[x,y,s]=lugar(G,fig[k].arm,pr,+f,fig[k].n);pone(k,x,y,s)},salta=async(k,pr,ms)=>{F[k].classList.add('salto');fic.append(F[k]);va(k,pr);await dz(ms);F[k].classList.remove('salto')};
 return{pon(L){for(const k in L)pone(k,L[k].x,L[k].y,L[k].s)},
  marca(i){for(const k in F){const E=F[k],id=k.split(':')[0];E.classList.toggle('op',i.ops.has(k));E.querySelector('.esc').setAttribute('visibility',i.escudos[k]?'visible':'hidden');E.style.display=i.fuera.includes(id)?'none':'';E.style.filter=i.hielo[id]?'grayscale(1) brightness(1.4)':''}
   let m='';for(const c of i.trampas){const[x,y]=G.cel(c);m+=`<g transform="translate(${g2(x)} ${g2(y)}) scale(.0085) translate(-50 -50)" stroke="#20164a" stroke-width="6" stroke-linejoin="round">${IP[6]}</g>`}for(const c of i.cajas||[]){const[x,y]=G.cel(c);m+=`<g transform="translate(${g2(x)} ${g2(y)}) scale(.0082) translate(-50 -50)" stroke="#20164a" stroke-width="6" stroke-linejoin="round">${REG}</g>`}for(const d of i.dest)m+=`<circle cx="${g2(d.x)}" cy="${g2(d.y)}" r=".36" fill="#ffffffcc" stroke="${d.c}" stroke-width=".17" stroke-dasharray=".28 .14"/>`;mar.innerHTML=m;T.querySelectorAll('.casa').forEach(c=>c.classList.toggle('toca',+c.dataset.a===i.turno))},
  toca(px,py,O){const p=new DOMPoint(px,py).matrixTransform(T.getScreenCTM().inverse());let m=2.4,k=null;for(const o of O){const[x,y]=F[o[0]+':'+o[1]].P,d=Math.hypot(x-p.x,y-p.y);if(d<m){m=d;k=o}}return k},
  pantalla(a){const p=new DOMPoint(...G.casa(a)).matrixTransform(T.getScreenCTM());return[p.x,p.y]},baila(id){for(const k in F)if(k.startsWith(id+':')){F[k].classList.add('baila');setTimeout(()=>F[k].classList.remove('baila'),2500)}},
  async dados(){SON.dados();await dz(700);SON.choque()},premio(){SON.premio()},guarda(){},suelta(){},fuera(){T.remove()},
  async paso(id,f,pr,i){va(id+':'+f,pr);SON.paso(i);await dz(92)},async sale(id,f,pr){SON.sale();await salta(id+':'+f,pr,380)},async come(p,pf,id,f){SON.golpe();await salta(id+':'+f,-1,800);SON.aterriza()},
  async atras(id,f,pr){va(id+':'+f,pr);await dz(85)},resbala(){SON.resbala()},async caja(c,s,b){SON.caja();await dz(560);b?SON.broma():SON.bueno()},async vuela(id,f,pr){await salta(id+':'+f,pr,900)},async cambia(a,p,b,q){await Promise.all([salta(a,p,800),salta(b,q,800)])},meta(){SON.meta()},async poder(x){SON[['escudo','viento','cambio','hielo','cohete','rayo','cascara','turbo'][x]]();await dz(600)}}}
/* Equipos: nombre y color */
const EQ=[['Dorado','#ffc928'],['Celeste','#35c5ff'],['Rosado','#ff62b0'],['Verde','#7fe045']];
const sinBot=n=>n.replace(' (bot)',''),junta=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' y '+L.at(-1),mios=()=>st.eq&&st.or?st.or.filter(q=>aliado(st,me.pid,q)):[];
function creaVista(o){if(!plano&&hay3D())try{return creaEscena(o)}catch(e){console.warn('Sin 3D:',e)}o.caja.classList.add('plana');return creaPlano(o)}
function cartel(x,b,t,otro,ic){document.querySelector('.gana1')?.remove();const e=h('div',{cls:'gana1'+(otro?' otro':''),style:`--k:${ic?x:CPOD[x]}`},ic||ipod(x),h('b',{},b),t?h('span',{},t):null);(document.querySelector('.avisos')||document.body).append(e);setTimeout(()=>e.remove(),otro?1700:ic?2300:2800)}
function mesa(){
 const vel=st.set.vel?RAPIDO:1,dz=ms=>duerme(ms*vel);
 const S=st,mio=S.as[me.pid],G=geo(S.N,S.L,mio??0),cols=Array(S.N).fill(null);for(const id of S.or)cols[S.as[id]]=COL[de(id).a];
 const pos={},fig={},cola=[];let ult=S.en,ocup=false,sel=null,dado=0,girando=false,caras=S.d||[6,6],turno=S.or[S.tu],sqv=-1,env=-1,texto='',avisado=-1,O=[],rayo=0;
 for(const id of S.or){pos[id]=[...S.t[id]];S.t[id].forEach((_,f)=>fig[id+':'+f]={a:de(id).a,c:COL[de(id).a],arm:S.as[id],n:S.t[id].length,e:S.eq?EQ[S.eq[id]][1]:null})}
 const quien=h('div',{cls:'quienes'}),dd=[0,1].map(i=>h('button',{type:'button','aria-label':'Dado',on:{click(){if(!libre()||st.tp!=='mueve')return;dado=i;sel=null;SFX.pop();pinta()}}})),dados=h('div',{cls:'dados'},dd),bt=boton('Tirar dados',()=>pide({a:'tira'}),'go'),dice=h('div',{cls:'dice',role:'status'}),mano=h('div',{cls:'mano'}),narra=h('p',{cls:'narra','aria-live':'polite'}),teclas=h('div',{cls:'solo-teclas'}),caja=h('div',{cls:'tb'},teclas);
 const V=creaVista({G,cols,fig,caja,vel,esc:st.set.esc,eqs:S.eq?Object.fromEntries(S.or.map(id=>[S.as[id],EQ[S.eq[id]][1]])):null,ancla:caja,rect:()=>caja.getBoundingClientRect(),falla(){V.fuera();clave='';render()}});
 const mano_=()=>yo()?dueno(st,me.pid):null;/* de quién son las fichas que muevo ahora */
 const miTurno=()=>st.or[st.tu]===me.pid&&!!yo()&&!st.fz,libre=()=>miTurno()&&!ocup&&!cola.length&&env!==st.sq;
 const pide=o=>{if(!libre())return;env=st.sq;sel=null;act({n:st.sq,...o});if(o.a==='tira')gira(1);pinta()};
 const nom=id=>de(id).n.replace(' (bot)',''),fu=id=>st.pl.find(p=>p.id===id)?.fu;
 /* Lugar de cada ficha; las que comparten casilla se reparten para que se vean todas */
 function puestos(){const gr={},o={};for(const id in pos)pos[id].forEach((pr,f)=>{const en=pr<0?pos[id].map((q,i)=>q<0?i:-1).filter(i=>i>=0):null,n=en?en.length:pos[id].length,[x,y,s]=lugar(G,S.as[id],pr,en?en.indexOf(f):f,n),k=pr<0||pr===G.M?id+f+'x':x.toFixed(2)+','+y.toFixed(2);(gr[k]??=[]).push([id,f,x,y,s,pr])});
  for(const k in gr){const L=gr[k],n=L.length;L.forEach(([id,f,x,y,s,pr],i)=>{const r=n>1?.27:0,t=i*2*Math.PI/n-Math.PI/2+(n===2?Math.PI/2:0),q=n>1?Math.max(.5,.92-.13*n):1;o[id+':'+f]={x:x+r*Math.cos(t),y:y+r*Math.sin(t),s:s*q,pr}})}return o}
 const ubica=ya=>V.pon(puestos(),ya);
 function gira(v){girando=!!v;dd.forEach(b=>b.classList.toggle('rueda',girando))}
 const tdado=setInterval(()=>{if(!caja.isConnected)return clearInterval(tdado);if(girando)dd.forEach(b=>b.innerHTML=cubo(1+rnd(6)))},90);
 async function anima(e){const yoP=e.p===me.pid,N=e.p?nom(e.p):'',arm=S.as[e.p],D=e.o||e.p;if(e.p&&e.t!=='vuelve')turno=e.p;const di=t=>{texto=t;narra.textContent=t};
  const anda=async(id,f,a,fn)=>{const L=pos[id],d=Math.sign(a-L[f]);let i=0;while(L[f]!==a){L[f]+=d;await fn(L[f],i++)}ubica()},vaA=(id,f,a)=>{pos[id][f]=a;ubica()};
  if(e.t==='tira'){marca();gira(1);dados.classList.toggle('x2',!!e.x2);await V.dados(e.d[0],e.d[1],e.x2,arm,cols[arm]);gira(0);caras=e.d;dd.forEach((b,i)=>b.innerHTML=cubo(e.d[i]));const[a,b]=e.d;di((yoP?'Sacaste ':N+' sacó ')+(a===b?'un par de '+a:a+' y '+b)+(e.x2?', y vale doble':'')+(e.g===-2?'. Mano llena: no hay más espacio para poderes.':'.'));
   if(e.g>=0){V.premio(e.g,arm);cartel(e.g,POD[e.g].n,yoP?POD[e.g].d+(e.g===7?'':' Úsalo antes de tirar.'):'para '+N,!yoP);await dz(yoP?1500:950)}else await dz(260)}
  else if(e.t==='mueve'){if(e.de<0){di((yoP?'Sacas':N+' saca')+' una ficha de la casa.');pos[D][e.f]=e.a;await V.sale(D,e.f,e.a);ubica()}else await anda(D,e.f,e.a,(pr,i)=>V.paso(D,e.f,pr,i));e_ult=e.f;e_due=D}
  else if(e.t==='vuelve'||e.t==='resbala'){const r=e.t==='resbala';if(r){di((yoP?'¡Pisaste':'¡'+N+' pisó')+' una cáscara y '+(yoP?'resbalas':'resbala')+'!');trV.delete(celda(st,D,e.de));marca();V.resbala(D,e.f);await dz(180)}await anda(D,e.f,e.a,pr=>V.atras(D,e.f,pr,r))}
  else if(e.t==='caja'){const s=SOR[e.k],p=e.x==null?'':POD[e.x].n;const v=V.caja(e.c,e.k,!!s.b,D,e.f);cjV.delete(e.c);marca();await v;
   const t=e.k===0?(yoP?'¡Ganaste ':'¡ganó ')+p+'!':e.k===6?`Un mono ${yoP?'te robó':'le robó'} ${p}.`:s.d;di((yoP?'Abriste':N+' abrió')+' una sorpresa: '+s.n.replace(/[¡!]/g,'')+'.');cartel(s.b?'#a06bff':'#ffc928',s.n,yoP?t:N+': '+t,0,svg(NS(ISOR[e.k])));if(e.k===7)for(const q of S.or)V.baila(q);await dz(1300)}
  else if(e.t==='vuela'){pos[D][e.f]=e.a;await V.vuela(D,e.f,e.a);ubica();e_ult=e.f;e_due=D}
  else if(e.t==='come'){try{if(e.q===me.pid)navigator.vibrate?.([60,40,160])}catch(x){}di(e.q===me.pid?`¡${N} mandó tu ficha a casa!`:yoP?`¡Mandaste a casa una ficha de ${nom(e.q)}!`:`${N} mandó a casa una ficha de ${nom(e.q)}.`);pos[e.q][e.f]=-1;await V.come(e_due||e.p,e_ult,e.q,e.f,rayo);rayo=0;ubica()}
  else if(e.t==='cambia'){pos[D][e.f]=e.a;pos[e.q][e.g]=e.b;await V.cambia(D+':'+e.f,e.a,e.q+':'+e.g,e.b);ubica()}
  else if(e.t==='poder'){V.guarda();const o=e.q?nom(e.q):'',a=e.q===me.pid?'ti':o;rayo=e.x===5?1:0;di((yoP?'Usas ':N+' usa ')+POD[e.x].n+(e.q?(e.x===2?(a==='ti'?' contigo':' con '+a):e.x===3?(a==='ti'?' y te congela':' y congela a '+a):' contra '+a):'')+'.');cartel(e.x,POD[e.x].n,(yoP?'Tú':N)+(e.q?' → '+(e.q===me.pid?'tú':o):''),1);for(const c of e.c||[])trV.add(c);const t0=Date.now();await V.poder(e.x,{...e,p:D});await dz(Math.max(0,1050-(Date.now()-t0)))}
  else if(e.t==='salta'){di(yoP?'Estás congelado: pierdes este turno.':N+' está congelado y pierde el turno.');SON.hielo();await dz(1000)}
  else if(e.t==='nada'){di(yoP?'No tienes movimientos con esos dados.':N+' no puede mover.');SON.nada();await dz(700)}
  else if(e.t==='otra'){di(yoP?'¡Tiras otra vez!':N+' tira otra vez.');await dz(400)}
  else if(e.t==='meta'){if(yoP)confeti(60);di(yoP?'¡Una ficha tuya llegó a la meta!':N+' llevó una ficha a la meta.');V.meta(D,e.f);await dz(850)}
  else if(e.t==='tiempo'){di('Se acabó el tiempo. Gana quien va más adelante.');SFX.fin();await dz(900)}}
 let e_ult=null,e_due=null;
 async function corre(){if(ocup)return;ocup=true;try{while(cola.length&&caja.isConnected){if(cola.length>10||document.hidden){const u=cola.at(-1);cola.length=0;ult=u.i;break}await anima(cola.shift())}}catch(x){console.error(x)}finally{ocup=false}if(caja.isConnected){V.suelta();cuadra();pinta()}}
 /* Sin animaciones pendientes, la pantalla copia el estado real de la partida */
 function cuadra(ya){for(const id in pos)pos[id]=[...st.t[id]];turno=st.or[st.tu];if(env!==st.sq&&girando)gira(0);if(st.d&&!girando){caras=st.d;dd.forEach((b,i)=>b.innerHTML=cubo(caras[i]))}ubica(ya)}
 /* Fichas que se pueden tocar ahora: [jugador, ficha, acción, casilla de destino] */
 function opciones(){if(!libre())return[];if(sel){const x=sel.x;if(x===2&&sel.f!=null)return blancos(st,me.pid,2,sel.f).map(([q,g])=>[q,g,()=>pide({a:'poder',x,f:sel.f,q,g})]);return blancos(st,me.pid,x).map(([q,f])=>[q,f,()=>{if(x===2){sel.f=f;SFX.pop();pinta()}else pide({a:'poder',x,...(q===mano_()?{f}:{q,g:f})})}])}
  if(st.tp!=='mueve')return[];const mt_=game?.tuto&&game.meta_;if(mt_){dado=mt_[0];const a=destino(st,me.pid,mt_[1],dado);return a==null?[]:[[me.pid,mt_[1],()=>pide({a:'mueve',i:dado,f:mt_[1]}),a]]}const D=mano_(),J=jugadas(st,D);if(!J.some(m=>m.i===dado))dado=J[0]?.i??0;const o=[];st.t[D].forEach((_,f)=>{const a=destino(st,D,f,dado);if(a!=null)o.push([D,f,()=>pide({a:'mueve',i:dado,f}),a])});return o}
 caja.addEventListener('click',e=>{if(!O.length||e.target.closest('.solo-teclas'))return;const k=V.toca(e.clientX,e.clientY,O);if(k)k[2]()});
 function marca(){V.marca({ops:new Set(O.map(o=>o[0]+':'+o[1])),escudos:st.es,hielo:st.fr,trampas:ocup?[...trV]:st.tr.map(t=>t[0]),cajas:ocup?[...cjV]:st.so||[],turno:S.as[turno],fuera:S.or.filter(fu),dest:O.filter(o=>o[3]!=null).map(o=>{const[x,y]=lugar(G,S.as[o[0]],o[3],o[1],st.t[o[0]].length);return{x,y,pr:o[3],c:COL[de(o[0]).a]}})});if(!ocup){trV=new Set(st.tr.map(t=>t[0]));cjV=new Set(st.so||[])}}
 let cjV=new Set(S.so||[]);
 let trV=new Set(S.tr.map(t=>t[0]));
 function pinta(){const s=st,mt=miTurno()&&!ocup&&!cola.length;O=opciones();if(!ocup)marca();
  teclas.replaceChildren(...O.map(o=>h('button',{type:'button',on:{click:()=>o[2]()}},'Ficha '+(o[1]+1)+' de '+nom(o[0]))));
  quien.replaceChildren(...s.or.map(id=>{const p=de(id),n=s.po[id].length;return h('button',{type:'button',style:`--c:${COL[p.a]}`+(s.eq?`;--e:${EQ[s.eq[id]][1]}`:''),cls:(s.eq?'eq ':'')+(id===turno?'toca ':'')+(p.on&&!p.fu?'':'off ')+(s.fr[id]?'hielo':''),'aria-label':`${p.n}, ${s.eq?'equipo '+EQ[s.eq[id]][0]+', ':''}${p.s}%, ${n} poderes`,on:{click(){const o=O.find(o=>o[0]===id);if(sel?.x===3&&o)o[2]();else if(id!==me.pid)abreG(id)}}},bicho(p.a),h('span',{},id===me.pid?'Tú':p.n.replace(' (bot)','')),h('span',{cls:'av'},h('u',{style:`width:${p.s}%`})),h('span',{},p.fu?'salió':s.fr[id]?'helado':p.s+'%'),n?h('i',{'aria-hidden':'true'},String(n)):null)}));
  dd.forEach((b,i)=>{if(!girando&&!b.firstChild)b.innerHTML=cubo(caras[i]);const v=mt&&s.tp==='mueve'&&!!s.d;b.className=(girando?'rueda ':'')+(v&&s.us[i]?'usado ':'')+(v&&i===dado&&!sel?'sel':'');b.disabled=!v||s.us[i]||!jugadas(s,mano_()).some(m=>m.i===i||s.d[0]===s.d[1]);b.setAttribute('aria-label','Dado '+caras[i])});
  if(!ocup)dados.classList.toggle('x2',!!s.x2);
  const tira=mt&&s.tp==='tira'&&env!==s.sq&&!sel;bt.hidden=!tira;dice.hidden=tira;bt.textContent=s.x2?'Tirar, vale doble':s.re?'Tirar otra vez':'Tirar dados';
  dice.replaceChildren(!yo()?`Juega ${nom(turno)}. Estás mirando la partida.`:sel?h('span',{},sel.f!=null?POD[2].p2:POD[sel.x].p,' ',h('button',{type:'button',cls:'can',on:{click(){sel=null;SFX.pop();pinta()}}},'Cancelar')):mt&&s.tp==='mueve'?(jugadas(s,mano_()).length>1?`Toca la ficha${mano_()===me.pid?'':' de '+nom(mano_())} que avanza ${valor(s,dado)}.`:'Solo hay una jugada.'):turno===me.pid?'Tu turno…':'Juega '+nom(turno)+'…');
  const M=yo()?s.po[me.pid]:[],puede=mt&&s.tp==='tira'&&!s.up&&!s.x2;mano.replaceChildren(...(yo()?Array.from({length:MANO},(_,i)=>{const x=M[i];if(x==null)return h('div',{cls:'nada'},i===M.length&&!M.length?'Sin poderes':'');return h('button',{type:'button',style:`--k:${CPOD[x]}`,cls:(sel?.x===x?'sel ':'')+(puede?'puede':''),on:{click(){if(!libre()||s.tp!=='tira'||s.up||s.x2)return cartel(x,POD[x].n,POD[x].d+' Se usa en tu turno, antes de tirar'+(s.up?', uno por tiro.':'.'));if(x===7)return pide({a:'poder',x});if(!blancos(s,me.pid,x).length){SFX.mal();return cartel(x,POD[x].n,'Ahora no hay a quién aplicarlo. Guárdalo.')}sel=sel?.x===x?null:{x};SFX.pop();pinta()}}},ipod(x),POD[x].n)}):[]),h('button',{type:'button',cls:'lib','aria-label':'Ver todos los poderes',on:{click:()=>{const d=hoja('Poderes',h('p',{style:'margin-bottom:12px'},'Se ganan al sacar estos dados. Guardas hasta 3 y usas uno antes de tirar.'),listaP(s.set.p),s.so?[h('h3',{style:'margin:20px 0 6px'},'Sorpresas'),h('p',{style:'margin-bottom:12px'},'Al caer justo en un regalo sale una de estas, al azar.'),h('div',{cls:'lista-p'},SOR.map((q,i)=>h('div',{},svg(NS(ISOR[i])),h('span',{},h('b',{},q.n),q.d),q.b?h('small',{},'broma'):'')))]:null,hay3D()?boton(plano?'Cambiar a tablero 3D':'Cambiar a tablero plano',()=>{plano=!plano;store(LS,'ll_2d',plano?1:null);d.close();V.fuera();clave='';render()},'can'):null)}}},'?'));
  if(guia&&mt&&env!==s.sq)pintaGuia(guia,sel);
  if(mt&&env!==s.sq&&avisado!==s.sq){avisado=s.sq;if(s.tp==='tira'&&!s.re&&!s.up){SON.turno();try{navigator.vibrate?.(80)}catch(e){}if(!texto)narra.textContent='Te toca. '+(mios().length?'Juegas con '+junta(mios().map(nom))+'.':'Usa un poder o tira los dados.');else if(mano_()!==me.pid)narra.textContent='¡Llevaste todas tus fichas! Ahora ayudas a '+nom(mano_())+'.'}}}
 const guia=game?.tuto?h('div',{cls:'guia',role:'status'}):null;
 upd=()=>{if(st.ph!=='juego')return;for(const e of st.ev)if(e.i>ult){ult=e.i;cola.push(e)}if(st.sq!==sqv){sqv=st.sq;sel=null}if(cola.length)corre();if(!ocup){cuadra();pinta()}};
 B={centro:id=>V.pantalla(st.as[id]??0),baila:id=>V.baila(id),V};cuadra(1);if(mios().length)narra.textContent='Juegas con '+junta(mios().map(nom))+', equipo '+EQ[S.eq[me.pid]][0]+'.';
 return h('div',{cls:'mesa'},quien,caja,h('div',{cls:'avisos'},guia||narra),h('div',{cls:'mando'},dados,h('div',{},bt,dice)),mano)}

/* ───────── Gestos: a toda la mesa o lanzados a alguien ───────── */
const pasa0=charla.pasa,Tg={};charla.pasa=(pid,x)=>{if(!Number.isInteger(x)||x<5)return pasa0(pid,x);const t=Date.now();if(x>99||t-(Tg[pid]||0)<120)return false;Tg[pid]=t;return true};
const lanza0=lanza;lanza=function(x,pid){x|=0;const g=x%10,k=(x/10|0)-1;if(!ICO[g]||!st||cap.childElementCount>40)return;if(st.ph!=='juego'||!B||st.as?.[pid]==null)return g<5&&x<10?lanza0(x,pid):lanzaS(g,pid);
 const p=st.pl.find(q=>q.id===pid),a=st.pl[k],[x0,y0]=B.centro(pid),e=h('div',{cls:'vuela gr'},icono(g),h('span',{},p.n.replace(' (bot)','')));cap.append(e);const w=37;
 if(g===8)B.baila(pid);nota(g===5?160:420+g*60,.12,g===5?'sawtooth':'sine',.07,0,g===6?220:undefined);
 if(a&&st.as[a.id]!=null&&a.id!==pid){const[x1,y1]=B.centro(a.id);e.lastChild.remove();e.animate([{transform:`translate(${x0-w}px,${y0-w}px) scale(.4)`},{transform:`translate(${(x0+x1)/2-w}px,${Math.min(y0,y1)-90}px) scale(1.3) rotate(200deg)`,offset:.5},{transform:`translate(${x1-w}px,${y1-w}px) scale(.9) rotate(360deg)`}],{duration:RM?60:750,fill:'forwards'}).onfinish=()=>{
   if(g===1){e.remove();const m=h('div',{cls:'vuela mancha',style:`transform:translate(${x1-45}px,${y1-45}px)`},svg(MANCHA));cap.append(m);nota(130,.18,'sine',.2,0,60);m.animate([{opacity:1},{opacity:1,offset:.6},{opacity:0}],{duration:2400}).onfinish=()=>m.remove()}
   else{const t=`translate(${x1-w}px,${y1-w}px)`;e.animate([{transform:t+' scale(.9)',opacity:1},{transform:t+' scale(1.5)',opacity:1,offset:.3},{transform:t+' scale(1.2)',opacity:0}],{duration:1500}).onfinish=()=>e.remove()}}}
 else{const t=`translate(${Math.max(4,Math.min(innerWidth-78,x0-w))}px,${Math.max(60,y0-w-14)}px)`;e.animate([{transform:t+' scale(.2)',opacity:0},{transform:t+' scale(1.25)',opacity:1,offset:.12},{transform:t+' scale(1)',opacity:1,offset:.8},{transform:t+' scale(1)',opacity:0}],{duration:2300}).onfinish=()=>e.remove()}};
function lanzaS(g,pid){const p=st.pl.find(q=>q.id===pid),e=h('div',{cls:'vuela'},icono(g),p?h('span',{},p.n):null),X=innerWidth*(.12+Math.random()*.76);cap.append(e);e.animate([{transform:`translate(${X}px,${innerHeight-90}px) scale(.3)`,opacity:0},{transform:`translate(${X}px,${innerHeight*.6}px) scale(1.25)`,opacity:1,offset:.25},{transform:`translate(${X}px,${innerHeight*.28}px)`,opacity:0}],{duration:2300}).onfinish=()=>e.remove()}
let para=null,panelG=null,ulg=0;
function gesto(g){const t=Date.now();if(t-ulg<350||!net||!st)return;ulg=t;const k=para?st.pl.findIndex(p=>p.id===para)+1:0,x=g+10*k;lanza(x,me.pid);net.fx(x,me.pid)}
function abreG(id){const ab=!!panelG;panelG?.remove();panelG=null;if(ab&&id===undefined)return;para=id??null;const J=st.or&&st.ph==='juego'?st.or.filter(i=>i!==me.pid):[],fila=h('div',{cls:'a',role:'group','aria-label':'Para quién'});
 const pin=()=>fila.replaceChildren('Para:',h('button',{type:'button','aria-pressed':String(!para),style:'padding:3px 10px',on:{click(){para=null;pin()}}},'todos'),...J.map(i=>h('button',{type:'button','aria-label':de(i).n,'aria-pressed':String(para===i),on:{click(){para=i;pin()}}},bicho(de(i).a))));pin();
 panelG=h('div',{cls:'gestos',role:'region','aria-label':'Gestos'},J.length?fila:null,h('div',{cls:'g'},ICO.map((_,i)=>h('button',{type:'button',on:{click(){gesto(i);panelG?.remove();panelG=null}}},icono(i),NICO[i]))));document.body.append(panelG)}
document.addEventListener('pointerdown',e=>{if(panelG&&!panelG.contains(e.target)&&!reac.contains(e.target)&&!e.target.closest?.('.quienes')){panelG.remove();panelG=null}});
/* La barra queda con chat, gestos y tres reacciones rápidas */
const abreCh=reac.querySelector('.abre');reac.replaceChildren(abreCh,h('button',{type:'button',cls:'ges',on:{click:()=>abreG()}},'Gestos'),...[0,6,5].map(i=>h('button',{type:'button','aria-label':NICO[i],on:{click(){para=null;gesto(i)}}},icono(i))));
abreCh.addEventListener('click',()=>{panelG?.remove();panelG=null});
document.querySelector('#charla .rap').replaceChildren(...['¡Jajaja!','¡Nooo!','¡Te pillé!','¡Buena jugada!','¡Apúrate!','¡Venganza!','¡Qué suerte!'].map(t=>h('button',{type:'button',on:{click(){const f=document.querySelector('#charla form'),i=f.querySelector('input'),a=i.value;i.value=t;f.requestSubmit();i.value=a;document.activeElement.blur()}}},t)));

/* ───────── Tutorial ───────── */
function pintaGuia(e,sel){const j=game,t=j.et,m=st.tp==='mueve',r=sinBot(de(j.rival()).n),us=st.us.some(Boolean);
 const tx=t===1?(!m?['Empecemos','Toca **Tirar dados**.']:!us?['Salió un 6','Con un 5 o un 6 sacas una ficha de tu casa. Toca una de las que brillan.']:['Queda el otro dado','Cada dado mueve una ficha. Toca la que quieras mover.'])
  :t===2?(!m?['¡'+r+' está a tu alcance!','Si caes justo sobre su ficha, la mandas a su casa. **Tira los dados**.']:!us?['¡Cómetela!','Toca tu ficha: cae justo sobre la de '+r+'.']:['¡Eso! La mandaste a casa','Ahora mueve con el otro dado. Ojo: en las casillas con estrella nadie te come.'])
  :t===3?(!m?['Ganaste otro tiro','Comer a un rival te deja tirar de nuevo. **Tira los dados**.']:['¡Par de 6! Ganaste el Rayo','Algunas combinaciones regalan un poder. Quedó guardado abajo. Ahora mueve tus fichas.'])
  :sel?['Elige el blanco','Toca la ficha de '+r+'.']:['Usa tu poder','Los poderes se usan antes de tirar. Toca **Rayo**.'];
 const k=tx.join();if(e.k===k)return;e.k=k;const[a,b]=tx,[x,y,z]=b.split('**');e.replaceChildren(h('b',{},`${Math.min(t,4)} de 4. ${a}`),h('span',{},x,y?h('strong',{},y):null,z||''));e.classList.remove('nuevo');void e.offsetWidth;e.classList.add('nuevo');habla(a+'. '+b.replaceAll('**',''))}
let vigT=null;
async function tutorial(){store(LS,'ll_tuto',1);const A=JUEGO.Anfitrion;JUEGO.Anfitrion=Tutorial;try{await crear('',null,true)}finally{JUEGO.Anfitrion=A}if(!game?.tuto)return;const j=game,S=j.S;S.pl=S.pl.filter((p,i)=>i<2);Object.assign(S.set,{eq:0,so:0,copa:0,f:2,ini:1,sal:0,ex:0,dob:1,reg:0,vel:0,lim:0,p:POD.map(()=>1)});guardaSes(null);document.body.classList.add('entuto');j.empezar();guardaSes(null);
 clearInterval(vigT);vigT=setInterval(()=>{if(game!==j){clearInterval(vigT);document.body.classList.remove('entuto');return}if(j.et>4&&Date.now()>j.esp+500){clearInterval(vigT);finTuto()}},300)}
function finTuto(){SON.premio();confeti(140);const ir=f=>{d.onclose=null;d.remove();document.body.classList.remove('entuto');cierra();f()},d=h('dialog',{cls:'hoja'},h('h3',{},'¡Listo, ya sabes jugar!'),h('ol',{style:'margin-bottom:16px;font-weight:600;line-height:1.35'},h('li',{},'Gana quien lleva primero todas sus fichas al centro.'),h('li',{},'Hay 8 poderes. El botón ? de la partida los muestra todos.'),h('li',{},'Al crear una sala puedes elegir parejas, sorpresas y más.')),
  boton('Jugar contra bots',()=>ir(()=>crear('',null,true)),'go'),boton('Volver al inicio',()=>ir(inicio),'can'));d.oncancel=e=>{e.preventDefault();ir(inicio)};document.body.append(d);d.showModal()}
/* La entrada ofrece el tutorial; la primera vez, bien a la vista */
const inicio0=inicio;inicio=function(err){document.body.classList.remove('entuto');inicio0(err);const nuevo=!store(LS,'ll_tuto'),b=boton(nuevo?'¿Primera vez? Aprende en 1 minuto':'Tutorial',()=>{const n=$('nm').value.trim();if(n&&!feo(n)){me.nm=clean(n,12);store(LS,'gb_nm',me.nm)}tutorial()},nuevo?'aprende':'');if(nuevo)document.querySelector('#home .pick').after(b);else{const r=[...document.querySelectorAll('#home .row')].at(-1);r.insertBefore(b,r.children[1])}};

/* ───────── Equipos: armado en la sala y final ───────── */
let elegE=null;
function lobbyEq(){const e=COMUNES.lobby(),base=upd,p=h('div',{cls:'equipos'}),ini=e.querySelector('button.go');elegE=null;e.querySelector('.guests').after(p);
 const mas=e.querySelector('.mas-aj'),ch=$('sch')||e.querySelector('#sch'),mod=[...e.querySelectorAll('.modos button')],inf=h('p',{cls:'modo-inf'});if(mas&&ch)mas.append(ch.closest('.set'));e.querySelector('.guests').before(inf);
 const orden_=f=>{const L=game.S.pl;f(L);SFX.pop();elegE=null;game.pub(1)};
 const pin=()=>{base();const mo=modoDe(st.set);mod.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mo)));inf.textContent=`Modo ${mo<0?'a su medida':MODOS[mo].n}`+(st.set.copa?`, copa de ${st.set.copa}`:'')+(st.cp?`. Ya ${st.cp.i===1?'jugaron 1 partida':'jugaron '+st.cp.i+' partidas'} de la copa.`:'');const q=st.set.eq|0,n=st.pl.length;p.hidden=!q;if(!q)return;if(!equiposOk(n,q)){p.replaceChildren(h('p',{cls:'note'},`Para jugar ${q===1?'en parejas':'en dos equipos'} tienen que ser 4, 6 u 8 jugadores. Ahora ${n===1?'hay 1':'son '+n}.`+(game?' Agrega o quita un bot.':'')));if(ini)ini.disabled=true;return}
  p.replaceChildren(...repartoEq(st.pl,q).map((g,t)=>h('div',{cls:'eqp',style:`--e:${EQ[t][1]}`},h('b',{},'Equipo '+EQ[t][0]),h('div',{},g.map(j=>h(game?'button':'span',{...(game?{type:'button','aria-pressed':String(elegE===j.id),'aria-label':'Cambiar de equipo a '+j.n,on:{click(){if(!elegE||elegE===j.id){elegE=elegE?null:j.id;SFX.pop();return pin()}orden_(L=>{const a=L.findIndex(x=>x.id===elegE),b=L.findIndex(x=>x.id===j.id);if(a>=0&&b>=0)[L[a],L[b]]=[L[b],L[a]]})}}}:{}),cls:'jq'},bicho(j.a),h('span',{},j.id===me.pid?'Tú':sinBot(j.n)))))),),
   game?h('div',{cls:'row'},h('p',{style:'flex:1 1 180px'},elegE?'Ahora toca con quién lo cambias.':'Toca a dos jugadores para cambiarlos de equipo.'),boton('Mezclar',()=>orden_(L=>L.splice(0,L.length,...shuf(L))))):'')};
 upd=pin;return e}
function finEq(){const E=Object.values(st.pl.filter(p=>st.eq[p.id]!=null).reduce((o,p)=>((o[st.eq[p.id]]??={t:st.eq[p.id],L:[]}).L.push(p),o),{}));for(const e of E){const v=e.L.filter(p=>!p.fu);e.s=v.length?Math.round(v.reduce((a,p)=>a+p.s,0)/v.length):0;e.n=junta(e.L.map(p=>p.id===me.pid?'Tú':sinBot(p.n)))}
 E.sort((a,b)=>b.s-a.s);const emp=E.length>1&&E[0].s===E[1].s,alt=[150,100,66],yoG=!emp&&E[0].L.some(p=>p.id===me.pid),tit=emp?'¡Empate!':yoG?'¡Ganó tu equipo!':'Gana el equipo '+EQ[E[0].t][0];setTimeout(()=>{confeti(200);habla(tit)},500);
 return h('div',{cls:'col',style:'gap:24px'},h('h2',{cls:'gana'},tit),h('div',{cls:'pod',style:`width:100%;max-width:${E.length>2?620:420}px;grid-template-columns:repeat(${Math.min(3,E.length)},minmax(0,1fr))`},[1,0,2].filter(i=>E[i]).map(i=>h('div',{},h('div',{cls:'duo'},E[i].L.map((p,j)=>h('div',{cls:'bw',style:`animation-delay:${j*-.5}s`},bicho(p.a)))),E[i].n,h('div',{cls:'base',style:`min-height:${alt[i]}px;background:${EQ[E[i].t][1]}`},h('span',{cls:'pt'},E[i].s+'%'))))),
  E[3]?h('p',{style:'text-align:center;font-weight:800'},`4.º lugar: ${E[3].n}, ${E[3].s}%`):null,h('p',{style:'text-align:center;font-weight:700'},'El porcentaje es cuánto recorrido completó cada equipo.'),
  soyHost()?h('div',{cls:'row',style:'justify-content:center'},boton('Otra partida',()=>game.lobby(),'go')):h('p',{style:'text-align:center;font-weight:700'},'El anfitrión puede empezar otra partida.'),espera1(),
  st.aw?.length?h('div',{cls:'col',style:'max-width:620px;width:100%;margin:auto'},h('h3',{},'Premios'),h('div',{cls:'tab'},st.aw.map(a=>h('div',{},bicho(de(a[2][0]).a),h('span',{},a[0],h('br'),h('span',{style:'font-weight:600'},a[1])),h('span',{},a[2].map(i=>de(i).n).join(' y ')))))):null)}

/* ───────── Modos de la sala ───────── */
const BASEM={eq:0,so:0,vel:0,reg:0,f:2,sal:0,ini:1,ex:0,dob:1},MODOS=[
 {n:'Clásico',d:'Con poderes, cada uno por su cuenta',s:{},i:ISOR[2]},
 {n:'Fiesta',d:'Regalos, bromas, un poder al partir y ritmo rápido',s:{so:1,vel:1,reg:1},i:ISOR[0]},
 {n:'En parejas',d:'2 contra 2, o más parejas si son 6 u 8',s:{eq:1},i:'<circle cx="34" cy="36" r="18" fill="#ffc928"/><circle cx="66" cy="36" r="18" fill="#35c5ff"/><path d="M8 88c0-22 12-30 26-30s18 6 18 12M92 88c0-22-12-30-26-30s-18 6-18 12" fill="none" stroke-width="8"/>'}];
const modoDe=s=>MODOS.findIndex(m=>Object.entries({...BASEM,...m.s}).every(([k,v])=>(s[k]|0)===v));

/* ───────── Definición del juego ───────── */
const DUR=[0,0,4,6,8,12,16,17,22];
const JUEGO={id:'ludoloco',nombre:'Ludo Loco',lema:'El ludo de siempre, con poderes que se ganan con los dados. De 2 a 8 jugadores.',min:2,max:8,Anfitrion:Ludo,fijos:['cp'],conReloj:['juego'],
 set:{eq:0,so:0,esc:1,copa:0,vel:0,f:2,sal:0,ini:1,ex:0,dob:1,t:30,b:1,reg:0,lim:0,ch:1,p:[1,1,1,1,1,1,1,1]},
 musica:{bajo:[131,0,0,196,0,0,131,0,175,0,0,131,0,0,196,0],mel:[0,0,523,0,659,0,0,587,0,0,698,0,659,0,0,0],calla:['end']},
 conRisas:s=>s.ph==='juego'||s.ph==='lobby',conChat:s=>s.ph==='juego'||s.ph==='lobby',
 dura:s=>{const m=DUR[s.pl.length]*(s.set.f/2)**1.6*60*(s.set.vel?.65:1);return s.set.lim?Math.min(m,s.set.lim*60):m},
 marca:s=>s.ph==='juego'&&sala?'Sala '+sala:'',
 como:['Tira dos dados y mueve una ficha con cada uno, o la misma con los dos.','Sacas fichas de la casa con un 5 o un 6 (se puede cambiar al crear la sala).','Si caes justo sobre una ficha rival, la mandas a su casa y tiras de nuevo.','En las casillas con estrella y en las salidas nadie te come. Dos fichas tuyas juntas también se protegen.','Ciertas combinaciones de dados te dan un poder. Guardas hasta 3 y usas uno antes de tirar.','Con dobles, tiras otra vez. Gana quien lleva primero todas sus fichas al centro.','En la copa se juegan varias partidas seguidas: el primer lugar suma 5 puntos, el segundo 3, el tercero 2 y el cuarto 1.','Si activas las casillas sorpresa, aparecen regalos en el camino. Al caer justo en uno sale un premio o una broma, y el regalo se muda a otra casilla.','Al crear la sala puedes elegir jugar en parejas o en dos equipos, con 4, 6 u 8 jugadores. Los compañeros no se comen entre sí. Si terminas primero, tus tiros mueven las fichas de tu compañero, y ganan cuando llegan todas.'],
 heroe(){const G=geo(8,5,0),ej=[[0,3],[1,12],[2,40],[3,30],[4,25],[5,G.M-2],[6,55],[7,17],[0,-1],[1,-1],[2,-1],[3,-1],[4,-1],[5,-1],[6,-1],[7,-1]],caja=h('div',{cls:'hero','aria-hidden':'true'}),fig={},L={},pr={};
  ej.forEach(([a,p],i)=>{const k=a+':'+(i>7?1:0),[x,y,s]=lugar(G,a,p,0,1);pr[k]=p;fig[k]={a,c:COL[a],arm:a,n:1};L[k]={x,y,s,pr:p}});
  if(plano||!hay3D()){caja.append(lienzo(G,COL,Object.keys(L).map(k=>`<g transform="translate(${g2(L[k].x)} ${g2(L[k].y)}) scale(${pr[k]<0?1.7:1.35})">${muneco(fig[k].a)}</g>`).join('')));return caja}
  const V=creaEscena({G,cols:COL,fig,ancla:caja,demo:1,esc:1,q:window.LUDO_Q,rect:()=>caja.getBoundingClientRect()});V.pon(L,1);const sc=()=>V.marca({ops:new Set(),escudos:{'2:0':1},hielo:{},trampas:[],turno:-1,fuera:[],dest:[]});sc();B={V};
  /* Vitrina: la portada juega sola, en silencio, para mostrar los poderes */
  (async()=>{let n=0;const pasos=[async()=>{for(let i=0;i<5;i++)await V.paso('0',0,++pr['0:0'],i)},async()=>{await V.poder(5,{p:'3',q:'4',g:0});await V.come('3',null,'4',0,1);await duerme(600);await V.sale('4',0,25)},async()=>{await V.poder(4,{p:'7',f:0});await V.vuela('7',0,pr['7:0']=pr['7:0']>30?17:pr['7:0']+10)},async()=>{await V.dados(6,6,0,1,'#ffe37a');V.premio(5,1);await duerme(900);V.guarda()},async()=>V.poder(3,{p:'1',q:'6',g:0})];
   await duerme(1600);while(caja.isConnected){if(!document.hidden&&!RM){try{await pasos[n++%pasos.length]()}catch(e){}V.suelta();if(pr['0:0']>60)pr['0:0']=0}await duerme(1900)}})();
  return caja},
 ajustes(){st.set.eq??=0;st.set.so??=0;st.set.vel??=0;st.set.copa??=0;st.set.esc??=1;const L=h('div',{cls:'lista-p dos',role:'group','aria-label':'Poderes de la partida'},POD.map((p,i)=>{const b=h('button',{type:'button','aria-pressed':String(!!st.set.p[i]),on:{click(){const P=game.S.set.p;P[i]=P[i]?0:1;b.setAttribute('aria-pressed',String(!!P[i]));SFX.pop();game.pub(1)}}},ipod(i),h('span',{},h('b',{},p.n),p.d),h('span',{cls:'par','aria-label':'Con '+p.c.join(' y ')},p.c.map(n=>svg(cubo(n)))));return b}));
  const D=h('details',{cls:'mas-aj'},h('summary',{cls:'sum'},'Más ajustes'),h('div',{cls:'set'},ajuste('eq','Cómo se juega',[[0,'Cada uno por su cuenta'],[1,'En parejas'],[2,'Dos equipos']]),ajuste('f','Fichas por jugador',[[1,'1, muy rápido'],[2,'2 fichas'],[3,'3 fichas'],[4,'4, clásico']]),ajuste('sal','Para salir de la casa',[[0,'5 o 6'],[1,'Solo 6'],[2,'Cualquiera']]),ajuste('ini','Parten con una ficha afuera',[[1,'Sí'],[0,'No']]),ajuste('ex','Llegar a la meta',[[0,'Con lo que salga'],[1,'Número exacto']]),ajuste('dob','Con dobles tiras de nuevo',[[1,'Sí'],[0,'No']]),ajuste('so','Casillas sorpresa',[[0,'No'],[1,'Sí, regalos y bromas']]),ajuste('reg','Parten con un poder',[[0,'No'],[1,'Sí, al azar']]),ajuste('vel','Ritmo',[[0,'Normal'],[1,'Rápido']]),ajuste('t','Tiempo por jugada',[[15,'15 s'],[30,'30 s'],[60,'60 s']]),ajuste('lim','Límite de la partida',[[0,'Sin límite'],[10,'10 min'],[20,'20 min'],[30,'30 min']]),ajuste('b','Nivel de los bots',[[0,'Fácil'],[1,'Normal'],[2,'Difícil']])),
   h('details',{},h('summary',{cls:'sum'},'Poderes de la partida'),h('p',{style:'margin-bottom:10px'},'Cada uno se gana con esos dados. Toca los que quieras sacar.'),L));
  const M=h('div',{cls:'modos',role:'group','aria-label':'Modo de juego'},MODOS.map(m=>h('button',{type:'button',on:{click(){Object.assign(game.S.set,BASEM,m.s);for(const k in{...BASEM,...m.s}){const e=$('s'+k);if(e)e.value=game.S.set[k]}SFX.ok();game.pub(1)}}},svg(NS(m.i)),h('b',{},m.n),h('span',{},m.d))));
  return[h('p',{style:'font-weight:900'},'¿Cómo quieren jugar?'),M,h('div',{cls:'set'},ajuste('copa','Partidas',[[0,'Una sola'],[3,'Copa de 3'],[5,'Copa de 5']]),ajuste('esc','Escenario',[[1,'En el mar'],[0,'Mesa de paño']])),D]},
 pant:{juego:()=>mesa(),lobby:()=>lobbyEq(),end(){B=null;panelG?.remove();panelG=null;if(st.eq)return adorna(finEq());const e=COMUNES.end();e.querySelectorAll('.pt,.tab b').forEach(x=>x.textContent+='%');e.querySelector('.gana').after(h('p',{style:'text-align:center;font-weight:700'},'El porcentaje es cuánto recorrido completó cada uno.'));return adorna(e)}},
 alEntrar:{juego(){SFX.fase()}}
};
arranca();
