/* Final de la partida: copa, repetición de la mejor captura y resumen para compartir */
'use strict';
const TROFEO='<path d="M28 12h44v26c0 18-10 28-22 28S28 56 28 38Z" fill="#ffd93d"/><path d="M28 18H12c0 20 8 28 20 28M72 18h16c0 20-8 28-20 28" fill="none"/><path d="M50 66v14" stroke-width="9"/><path d="M30 90c0-8 8-10 20-10s20 2 20 10Z" fill="#e8a50a"/><path d="M50 22l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z" fill="#fff" stroke-width="3"/>';
const trofeo=()=>svg(NS(TROFEO));
const tablaCopa=(cp,g)=>Object.entries(cp.nm).map(([id,[n,a]])=>({id,n:id===me.pid?'Tú':sinBot(n),a,p:cp.pt[id]||0,g:g?.[id]})).sort((x,y)=>y.p-x.p||x.n.localeCompare(y.n));
const copaLista=()=>st.cp&&st.cp.i>=st.cp.n;
const campeones=()=>{const L=tablaCopa(st.cp);return L.filter(x=>x.p===L[0].p)};
function panelCopa(){const cp=st.cp,L=tablaCopa(cp,st.cpg);return h('div',{cls:'copa'},h('div',{cls:'cab'},trofeo(),h('div',{},h('b',{},copaLista()?'Tabla final de la copa':'Copa familiar'),h('span',{},copaLista()?`${cp.n} partidas`:`${cp.i===1?'Va 1':'Van '+cp.i} de ${cp.n} partidas`))),h('ol',{},L.map((x,i)=>h('li',{cls:x.id===me.pid?'yo':''},h('i',{},String(L.findIndex(y=>y.p===x.p)+1)),bicho(x.a),h('span',{},x.n),x.g?h('em',{},'+'+x.g):h('em',{}),h('b',{},x.p+(x.p===1?' pt':' pts'))))))}

/* ── Repetición en cámara lenta ── */
function repeticion(){const r=st.rp;if(!r)return null;const G=geo(r.N,r.L,r.as[r.p]),ids=r.or.filter(i=>st.pl.some(p=>p.id===i)),cols=Array(r.N).fill(null),fig={},n=r.t[r.p].length;if(!ids.includes(r.p)||!ids.includes(r.q))return null;
 for(const id of ids){cols[r.as[id]]=COL[de(id).a];r.t[id].forEach((_,f)=>fig[id+':'+f]={a:de(id).a,c:COL[de(id).a],arm:r.as[id],n:r.t[id].length,e:st.eq?EQ[st.eq[id]]?.[1]:null})}
 const caja=h('div',{cls:'repe'}),bt=boton('Ver de nuevo',()=>corre(),'can'),tx=`${sinBot(de(r.yo||r.p).n)} mandó a casa una ficha de ${sinBot(de(r.q).n)} que llevaba ${Math.round(100*r.pr/(r.N*(2*r.L+1)+r.L-2))}% del camino.`;let V=null,oc=0;bt.disabled=true;
 const lugares=()=>{const o={};for(const id of ids)r.t[id].forEach((pr,f)=>{const q=id===r.p&&f===r.f?ini:pr,[x,y,s]=lugar(G,r.as[id],q,f,n);o[id+':'+f]={x,y,s,pr:q}});return o},fin=r.t[r.p][r.f],ini=r.de<0?Math.max(0,fin-3):Math.max(r.de,fin-5);
 async function corre(){if(oc||!caja.isConnected)return;oc=1;bt.disabled=true;V.pon(lugares(),1);const[x,y]=lugar(G,r.as[r.p],fin,r.f,n);V.acerca?.(x,y,.42);await duerme(900);for(let p=ini+1,i=0;p<=fin&&caja.isConnected;p++,i++)await V.paso(r.p,r.f,p,i);V.acerca?.(x,y,.42);if(caja.isConnected)await V.come(r.p,r.f,r.q,r.g);await duerme(900);oc=0;bt.disabled=false}
 setTimeout(()=>{if(!caja.isConnected)return;V=creaVista({G,cols,fig,caja,esc:st.set.esc,vel:2.3,recorte:1,ancla:caja,rect:()=>caja.getBoundingClientRect(),falla(){V.fuera()}});V.marca({ops:new Set(),escudos:{},hielo:{},trampas:[],cajas:[],turno:-1,fuera:[],dest:[]});V.pon(lugares(),1);
  /* Empieza sola cuando se ve en pantalla */
  const o=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){o.disconnect();setTimeout(corre,500)}},{threshold:.6});o.observe(caja)},1800);
 return h('div',{cls:'col repg'},h('h3',{},'La jugada de la partida'),h('p',{},tx),caja,bt)}

/* ── Resumen para compartir ── */
const URLJ='https://manuelvaras.github.io/juegos/ludo-loco/';
function datosFin(){const nm=id=>sinBot(de(id).n);let tit,av,L;
 if(copaLista()){const C=campeones();tit=(C.length>1?'¡Empate en la copa!':'¡Campeón de la copa!');av=C.map(c=>c.a);L=tablaCopa(st.cp).map(x=>[sinBot(st.cp.nm[x.id][0]),x.p+(x.p===1?' pt':' pts'),x.a]);return{tit,sub:junta(C.map(c=>sinBot(st.cp.nm[c.id][0]))),av,L}}
 const J=st.pl.filter(p=>!p.fu).sort((a,b)=>b.s-a.s);if(st.eq){const E={};for(const p of J)(E[st.eq[p.id]]??=[]).push(p);const O=Object.entries(E).map(([t,g])=>({t,g,s:Math.round(g.reduce((a,p)=>a+p.s,0)/g.length)})).sort((a,b)=>b.s-a.s);return{tit:'¡Ganó el equipo '+EQ[O[0].t][0]+'!',sub:junta(O[0].g.map(p=>nm(p.id))),av:O[0].g.map(p=>p.a),L:O.map(e=>[junta(e.g.map(p=>nm(p.id))),e.s+'%',e.g[0].a])}}
 return{tit:'¡Tenemos ganador!',sub:nm(J[0].id),av:[J[0].a],L:J.map(p=>[nm(p.id),p.s+'%',p.a])}}
const lugarDe=(L,i)=>L.findIndex(x=>x[1]===L[i][1])+1;
const textoFin=d=>`${d.tit.replace(/[¡!]/g,'')}: ${d.sub}\n${d.L.map((l,i)=>`${lugarDe(d.L,i)}. ${l[0]}, ${l[1]}`).join('\n')}${(st.aw||[]).slice(0,3).map(a=>`\n${a[0]}: ${a[2].map(i=>sinBot(de(i).n)).join(' y ')}`).join('')}`;
async function tarjeta(d){const W=1080,A=(st.aw||[]).slice(0,3),n=Math.min(8,d.L.length),H=690+n*78+(A.length?70+A.length*66:0)+90,c=h('canvas',{width:W,height:H}),g=c.getContext('2d'),f='"Rammetto One","Arial Black",sans-serif',t='Nunito,system-ui,sans-serif';
 try{await Promise.all([document.fonts.load('60px "Rammetto One"'),document.fonts.load('800 40px Nunito')])}catch(e){}
 const b=g.createRadialGradient(W/2,330,60,W/2,H/2,H*.75);b.addColorStop(0,'#7a49ee');b.addColorStop(1,'#1b1240');g.fillStyle=b;g.fillRect(0,0,W,H);for(let i=0;i<70;i++){g.save();g.translate(Math.random()*W,Math.random()*620);g.rotate(Math.random()*6);g.fillStyle=[...COL,'#ffd93d'][i%9];g.globalAlpha=.8;g.fillRect(-9,-5,18,10);g.restore()}
 const cab=(s,y,z,col,fz=f,max=W-120)=>{g.font=`${z}px ${fz}`;while(g.measureText(s).width>max&&z>24)g.font=`${z-=3}px ${fz}`;g.fillStyle=col;g.textAlign='center';g.fillText(s,W/2,y)};
 const cara=async(a,x,y,z)=>{const e=bicho(a);e.setAttribute('xmlns','http://www.w3.org/2000/svg');e.setAttribute('width',z);e.setAttribute('height',z);const i=new Image();i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(e.outerHTML);await i.decode();g.drawImage(i,x,y,z,z)};
 cab('Ludo Loco',110,76,'#ffd93d');cab(d.tit,205,54,'#fff');const k=d.av.slice(0,4),z=k.length>2?190:240,an=k.length*z+(k.length-1)*20;for(let i=0;i<k.length;i++)await cara(k[i],W/2-an/2+i*(z+20),245,z);cab(d.sub,585,72,'#ffd93d');
 let y=640;for(let i=0;i<n;i++){const l=d.L[i];g.fillStyle=i?'#ffffff22':'#fff8ea';g.beginPath();g.roundRect(90,y,W-180,68,18);g.fill();await cara(l[2],150,y+6,56);g.font=`900 36px ${t}`;g.fillStyle=i?'#fff':'#1b1240';g.textAlign='left';g.fillText(String(lugarDe(d.L,i)),112,y+46);g.fillText(l[0],224,y+46,W-520);g.textAlign='right';g.fillText(l[1],W-116,y+46);y+=78}
 if(A.length){y+=58;for(const a of A){g.textAlign='center';g.font=`800 36px ${t}`;g.fillStyle='#ffd93d';g.fillText(`${a[0]}: ${a[2].map(i=>sinBot(de(i).n)).join(' y ')}`,W/2,y,W-160);y+=66}}
 cab(URLJ.replace('https://','').replace(/\/$/,''),H-44,34,'#ffffffcc','Nunito,sans-serif');return new Promise(r=>c.toBlob(r,'image/png'))}
function botonCompartir(){const d=datosFin(),tx=textoFin(d);let im=null;setTimeout(()=>tarjeta(d).then(b=>im=b&&new File([b],'ludo-loco-resultado.png',{type:'image/png'})).catch(()=>{}),900);const tt='Compartir resultado',avisa=t=>{b.textContent=t;setTimeout(()=>b.textContent=tt,2200)};
 const b=boton(tt,async()=>{try{if(im&&navigator.canShare?.({files:[im]}))return await navigator.share({files:[im],text:tx+'\n'+URLJ});if(navigator.share)return await navigator.share({title:'Ludo Loco',text:tx,url:URLJ});if(im){const u=URL.createObjectURL(im);h('a',{href:u,download:im.name}).click();setTimeout(()=>URL.revokeObjectURL(u),4000);return avisa('Imagen descargada')}await navigator.clipboard.writeText(tx+'\n'+URLJ);avisa('Copiado')}catch(e){if(e?.name!=='AbortError')avisa('No se pudo compartir')}},'alt');return b}

/* ── Arma la pantalla final sobre la de siempre ── */
function adorna(e){const cp=st.cp,g=e.querySelector('button.go'),fila=g?.parentNode,tit=e.querySelector('.gana');
 if(cp){if(copaLista()){const C=campeones(),yoG=C.some(c=>c.id===me.pid),pr=h('div',{cls:'campeon'},h('div',{cls:'tr'},trofeo()),h('h2',{cls:'gana'},C.length>1?'¡Copa empatada!':yoG?'¡Ganaste la copa!':'¡'+C[0].n+' gana la copa!'),h('div',{cls:'duo'},C.slice(0,4).map(c=>h('div',{cls:'bw'},bicho(c.a)))),C.length>1?h('p',{},junta(C.map(c=>c.n))):null);e.prepend(pr,panelCopa());tit.className='frase';tit.style.textAlign='center';tit.textContent='Última partida: '+tit.textContent;setTimeout(()=>{SON.meta();confeti(220)},900)}else{const pie=fila||[...e.querySelectorAll('p')].find(p=>p.textContent.startsWith('El anfitrión puede'));pie?pie.before(panelCopa()):e.append(panelCopa())}
  if(g){if(copaLista())g.textContent='Otra copa';else{g.replaceWith(boton(`Siguiente partida (${cp.i+1} de ${cp.n})`,()=>game.siguiente(),'go'),boton('Cambiar ajustes',()=>game.lobby()))}}
  else if(!copaLista())for(const p of e.querySelectorAll('p'))if(p.textContent.startsWith('El anfitrión puede'))p.textContent='El anfitrión empieza la siguiente partida de la copa.'}
 const c=botonCompartir();if(fila)fila.append(c);else e.append(h('div',{cls:'row',style:'justify-content:center'},c));const r=repeticion();if(r)e.append(r);return e}
