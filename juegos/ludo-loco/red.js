/* Conexión más firme para Ludo Loco. Ajusta el motor común (comun/fiesta.js) solo en este juego:
   el anfitrión avisa cuando sale, el relevo es casi inmediato y quien no logra entrar sabe por qué. */
'use strict';
(()=>{
const P0=RedDirecta.prototype,PISTA={};/* última generación de anfitrión vista en cada sala */
/* Busca al anfitrión en varias generaciones a la vez: así el cambio de anfitrión no deja a nadie afuera */
P0.link=function(){if(this.dead||this.host||this.c?.open||this.busca)return;const P=this.P;if(!P||P.destroyed)return;
 if(P.disconnected){try{P.reconnect()}catch(e){}return void setTimeout(()=>this.link(),900)}
 const h=PISTA[this.code],G=h==null||(this.nada|0)>1?[...new Set([0,1,2,3,4,5,...(h==null?[]:[h,h+1,h+2])])]:[h,h+1,h+2],L=[];let fin=0,sin=0;this.busca=1;
 const corta=gana=>{fin=1;this.busca=0;clearTimeout(tm);for(const c of L)if(c!==gana)try{c.close()}catch(e){}},
  otra=()=>{if(fin)return;corta();if(sin>=L.length)this.nada=(this.nada|0)+1;else this.bloq=(this.bloq|0)+1;setTimeout(()=>this.link(),700)},tm=setTimeout(otra,8000);
 this.nadie=()=>{if(++sin>=L.length)otra()};
 for(const g of G){let c;try{c=P.connect(this.hid(g),{reliable:true})}catch(e){}if(!c)continue;L.push(c);
  c.on('open',()=>{if(fin||this.dead)return c.close();corta(c);this.c=c;this.gen=this.ult=g;PISTA[this.code]=g;this.nada=this.bloq=0;if(this.m)c.send({t:'m',o:this.m});for(const k in this.B)c.send({t:'b',...this.B[k]})});
  c.on('data',d=>{if(this.host||this.c!==c)return;if(d?.t==='s'){this.reciente=1;this.cb.st(d.o)}else if(d?.t==='b')this.cb.blob(d.id,d.s);else if(d?.t==='f')this.cb.fx(d.p,d.x)});
  c.on('close',()=>{if(this.c===c)setTimeout(()=>this.link(),500)})}
 if(!L.length)otra()};
/* ¿Hay otro anfitrión más nuevo? Se pregunta por los tres siguientes a la vez */
P0.hayOtro=async function(){for(let i=0;i<30&&this.P?.disconnected&&!this.dead;i++){if(i%8===0)try{this.P.reconnect()}catch(e){}await duerme(200)}if(this.dead)return false;const g=this.gen;
 return new Promise(ok=>{const L=[];let z=0;const fin=v=>{if(z)return;z=1;this.nadie=null;clearTimeout(t);for(const c of L)try{c.close()}catch(e){}ok(v)},t=setTimeout(()=>fin(0),3500);
  for(let k=1;k<4;k++)try{const c=this.P.connect(this.hid(g+k),{reliable:true});L.push(c);c.on('open',()=>{PISTA[this.code]=g+k;fin(1)})}catch(e){}if(!L.length)fin(0)}).then(v=>!!v)};
const prom=P0.promote;P0.promote=async function(g){const ok=await prom.call(this,g);if(ok)PISTA[this.code]=g;return ok};

/* El anfitrión avisa que salió; mientras su teléfono lo deje, sigue dirigiendo */
let salio=0,late=null;
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){salio=Date.now();if(!game||!sala)return;const j=game,av=c=>{if(game!==j||!document.hidden)return clearInterval(late);j.S.sale=1;j.pub(c)};av(1);clearInterval(late);late=setInterval(av,1000)}
 else{clearInterval(late);const f=Date.now()-salio;ultimo=Math.max(ultimo,Date.now()-500);
  if(game&&sala){const j=game;j.S.sale=0;j.pub(1);if(f>2500)net.hayOtro().then(v=>{if(v&&game===j)degrada(j)})}
  else if(net?.link&&!net.c?.open)net.link()}});
/* Relevo: si el anfitrión avisó que salía, basta con 3 segundos de silencio */
const vig=vigila;let vt=Date.now(),corte=0;
vigila=function(){const n=Date.now();if(n-vt>3000)ultimo=Math.max(ultimo,n-500);vt=n;if(game||!net?.listo||!st||promo)return;const q=n-ultimo;
 if(st.sale){if(st.ph==='lobby'){if(q>2500)aviso('El anfitrión salió un momento, quizás a compartir el enlace. Esperen aquí.')}
  else if(q>3200&&resp.z){aviso('El anfitrión salió. Otro jugador toma el control…');const c=st.pl.filter(p=>!p.b&&p.on&&p.id!==st.hid).map(p=>p.id),i=c.indexOf(me.pid);if(i>=0&&q>3200+i*5000)return promueve();if(n-corte>3500){corte=n;net.cae()}if(q<13000)return}
  else if(q<9000)return}
 return vig()};
const prv=promueve;promueve=function(){if(st)st.sale=0;return prv()};
const deg=degrada;degrada=function(j){if(j&&j!==game||!game)return;deg(j);setTimeout(()=>toast('Mientras no estabas, otro jugador tomó el control. Sigues en la partida.'),600)};
const rec=recibe;recibe=function(s){if(s&&net?.code&&!(st&&(s.gen||0)<st.gen))PISTA[net.code]=s.gen||0;if(s&&!s.sale&&avE&&!game)aviso('');return rec(s)};

/* Quien no logra entrar ve qué pasa y qué puede hacer */
const ent=entrar;entrar=function(code,sp){const r=ent(code,sp),n=net,t0=Date.now(),caja=h('div',{cls:'ayuda',role:'status'});let k='';
 const iv=setInterval(()=>{if(net!==n||n.vio){clearInterval(iv);caja.remove();return}const s=(Date.now()-t0)/1000;
  const L=n.bloq>0?['Encontramos la sala, pero una de las dos redes no deja conectar los teléfonos.','Cambia a wifi, o pásate de wifi a datos móviles.','Si usas VPN o el Relay privado de iCloud, apágalo.','Si sigue igual, que cree la sala quien tenga la mejor conexión.']
   :n.nada>0||s>10?['Todavía no aparece la sala '+code+'. Seguimos intentando.','Revisa que las 4 letras estén bien.','Pide al anfitrión que tenga el juego abierto en pantalla: si está en WhatsApp, la sala se pausa.']:null;
  if(!L)return;const c=L.join();if(c!==k){k=c;caja.replaceChildren(h('b',{},L[0]),h('ul',{},L.slice(1).map(x=>h('li',{},x))))}const e=document.querySelector('#app .stage');if(e&&!caja.isConnected)e.append(caja)},700);
 return r};
})();
