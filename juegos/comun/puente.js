/* Puente: respaldo para cuando dos equipos no logran conectarse directo (pasa seguido con datos móviles).
   Envuelve a Peer sin cambiar su uso: primero intenta la conexión directa de siempre y, si en 2,5 s no abre,
   pasa los mensajes por un servidor MQTT público y gratuito
   (se buscan varios a la vez y se usa el primero que responda; los dos primeros van por el puerto 443, que casi ninguna red bloquea). Van cifrados con una clave que sale del código de la sala.
   Hace falta porque los servidores TURN que trae PeerJS (*.turn.peerjs.com) ya no existen. */
;(()=>{'use strict';
const Base=window.Peer;if(!Base||!window.crypto?.subtle)return;
const URLS=window.PUENTE_URLS||['wss://public:public@public.cloud.shiftr.io/mqtt','wss://iot.coreflux.cloud/mqtt','wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const TE=new TextEncoder,TD=new TextDecoder,TROZO=30000,MUDO=15000;
const azar=()=>[...crypto.getRandomValues(new Uint8Array(8))].map(b=>b.toString(16).padStart(2,'0')).join('');
const junta=(...p)=>{const o=new Uint8Array(p.reduce((n,x)=>n+x.length,0));let i=0;for(const x of p){o.set(x,i);i+=x.length}return o};
const claves={};
const clave=id=>claves[id]??=(async()=>{const b=await crypto.subtle.importKey('raw',TE.encode(id),'PBKDF2',false,['deriveBits']),
  r=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:TE.encode('juegos-waren-puente-1'),iterations:60000},b,384));
  return{tema:'jwaren1/'+[...r.slice(0,16)].map(b=>b.toString(16).padStart(2,'0')).join(''),k:await crypto.subtle.importKey('raw',r.slice(16),'AES-GCM',false,['encrypt','decrypt'])}})();
const cifra=async(k,o)=>{const iv=crypto.getRandomValues(new Uint8Array(12));return junta(iv,new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,TE.encode(JSON.stringify(o)))))};
const abre=async(k,b)=>JSON.parse(TD.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12))));

/* Cliente MQTT 3.1.1 mínimo (calidad 0) sobre WebSocket */
class Linea{
 constructor(url,alRecibir){const u=new URL(url);this.cl=u.username?[u.username,u.password]:[];u.username=u.password='';this.url=u.href;this.al=alRecibir;this.subs=new Set();this.esp=800;this.va();this.iv=setInterval(()=>{const t=Date.now();if(this.ok&&t-this.rx>24000)this.corta();else if(this.ok)this.raw(Uint8Array.of(0xc0,0))},8000)}
 va(){if(this.fin)return;let w;try{w=new WebSocket(this.url,'mqtt')}catch(e){return}this.w=w;w.binaryType='arraybuffer';this.buf=new Uint8Array(0);
  this.tc=setTimeout(()=>{if(!this.ok&&this.w===w)this.corta()},9000);
  w.onopen=()=>{const id=this.txt('jw'+azar());this.raw(this.paq(0x10,junta(this.txt('MQTT'),Uint8Array.of(4,this.cl.length?0xc2:2,0,60),id,...this.cl.map(x=>this.txt(x)))))};
  w.onmessage=e=>{if(this.w!==w)return;this.rx=Date.now();this.buf=junta(this.buf,new Uint8Array(e.data));this.lee()};
  w.onclose=()=>{if(this.w===w)this.corta()};w.onerror=()=>{}}
 corta(){const w=this.w;this.w=null;this.ok=false;clearTimeout(this.tc);if(w){w.onclose=null;try{w.close()}catch(e){}}if(!this.fin){clearTimeout(this.tr);this.tr=setTimeout(()=>this.va(),this.esp);this.esp=Math.min(this.esp*1.7,8000)}}
 txt(s){const b=TE.encode(s);return junta(Uint8Array.of(b.length>>8,b.length&255),b)}
 paq(tipo,c){const l=[];let n=c.length;do{let d=n%128;n=n>>7;if(n)d|=128;l.push(d)}while(n);return junta(Uint8Array.of(tipo,...l),c)}
 raw(b){if(this.w?.readyState===1)this.w.send(b)}
 sus(t){this.subs.add(t);if(this.ok)this.raw(this.paq(0x82,junta(Uint8Array.of(0,1),this.txt(t),Uint8Array.of(0))))}
 des(t){if(this.subs.delete(t)&&this.ok)this.raw(this.paq(0xa2,junta(Uint8Array.of(0,2),this.txt(t))))}
 pub(t,b){if(this.ok)this.raw(this.paq(0x30,junta(this.txt(t),b)))}
 lee(){for(;;){const b=this.buf;let n=0,m=1,i=1,d;do{if(i>=b.length)return;d=b[i++];n+=(d&127)*m;m*=128}while(d&128);if(b.length<i+n)return;const c=b.slice(i,i+n),t=b[0]>>4;this.buf=b.slice(i+n);
   if(t===2){if(c[1]!==0){this.corta();return}this.ok=true;this.esp=800;clearTimeout(this.tc);for(const s of this.subs)this.sus(s)}
   else if(t===3){const l=c[0]*256+c[1],q=b[0]>>1&3;this.al(TD.decode(c.slice(2,2+l)),c.slice(2+l+(q?2:0)),this)}}}
 cierra(){if(this.fin)return;this.fin=1;clearInterval(this.iv);clearTimeout(this.tr);clearTimeout(this.tc);const w=this.w;if(w){w.onclose=null;try{w.close()}catch(e){}}this.ok=false}
}

class Emite{constructor(){this.ev={}}on(e,f){(this.ev[e]??=[]).push(f);return this}emit(e,...a){for(const f of this.ev[e]||[])f(...a)}}

/* Canal por el puente entre un invitado y el anfitrión; se usa igual que una conexión de PeerJS */
class Canal extends Emite{
 constructor(k,linea,tema,cid,fiel=true){super();Object.assign(this,{k,linea,tema,cid,fiel,open:false,n:0,r:0,cola:Promise.resolve(),oido:Date.now(),partes:null,puente:true});
  this.dataChannel={get bufferedAmount(){return linea.w?.bufferedAmount||0}};cifra(k,{t:'x',c:cid}).then(b=>this.adios=b)}
 manda(o){this.cola=this.cola.then(async()=>{if(!this.fin)this.linea.pub(this.tema,await cifra(this.k,{...o,c:this.cid}))}).catch(()=>{})}
 abrir(){if(this.open||this.fin)return;this.open=true;this.oido=Date.now();this.iv=setInterval(()=>{if(Date.now()-this.oido>MUDO)this.close();else if(this.late)this.manda({t:'p'})},4000);this.emit('open')}
 send(d){if(!this.open)return;const s=JSON.stringify(d);for(let i=0,T=Math.ceil(s.length/TROZO);i<T;i++)this.manda({t:'d',n:this.n++,i,T,d:s.slice(i*TROZO,(i+1)*TROZO)})}
 llega(o){if(this.fin)return;this.oido=Date.now();if(o.t==='x')return this.close(1);if(o.t==='p')return this.manda({t:'q'});if(o.t!=='d'||!this.open)return;
  if(o.n!==this.r){if(o.n<this.r)return;if(this.fiel)return this.close()}this.r=o.n+1;
  if(o.T>1){if(!o.i)this.partes=[];if(!this.partes||this.partes.length!==o.i){this.partes=null;return}this.partes.push(o.d);if(o.i<o.T-1)return;o.d=this.partes.join('');this.partes=null}
  let d;try{d=JSON.parse(o.d)}catch(e){return}this.emit('data',d)}
 close(callado){if(this.fin)return;this.fin=1;const era=this.open;this.open=false;clearInterval(this.iv);if(!callado&&this.adios)this.linea.pub(this.tema,this.adios);this.alCerrar?.();if(era)this.emit('close')}
}

/* Lo que recibe el invitado: por fuera una conexión, por dentro la que abra primero */
class Enlace extends Emite{
 get open(){return!this.fin&&!!this.c?.open}
 get dataChannel(){return this.c?.dataChannel}
 usa(c){if(this.fin||this.c){try{c.close()}catch(e){}return}this.c=c;c.on('data',d=>{if(!this.fin)this.emit('data',d)});c.on('close',()=>{if(!this.fin){this.fin=1;this.emit('close')}});this.limpia?.(c);this.emit('open')}
 send(d){this.c?.send(d)}
 close(){if(this.fin)return;this.fin=1;this.limpia?.();const c=this.c;if(c){try{c.close()}catch(e){}this.emit('close')}}
}

window.Peer=class extends Base{
 constructor(...a){super(...a);this.pte={L:[],anf:new Map(),inv:new Map(),pend:new Set(),cola:Promise.resolve()};if(typeof a[0]==='string')this.on('open',()=>this.escucha(a[0]))}
 lineas(){const P=this.pte;if(!P.L.length&&!this.destroyed)P.L=URLS.map(u=>new Linea(u,(t,b,l)=>{P.cola=P.cola.then(()=>this.recibe(t,b,l)).catch(()=>{})}));return P.L}
 async recibe(t,b,l){const P=this.pte;if(this.destroyed)return;
  if(P.yo&&t===P.yo.tema+'/h'){const o=await abre(P.yo.k,b),id=o.c+l.url;let c=P.anf.get(id);
   if(o.t==='h'){if(typeof o.c!=='string'||o.c.length>20||P.anf.size>40)return;if(c){c.oido=Date.now();c.manda({t:'a'});return}
    c=new Canal(P.yo.k,l,P.yo.tema+'/'+o.c,o.c,o.f!==0);P.anf.set(id,c);c.alCerrar=()=>P.anf.delete(id);c.iv0=setTimeout(()=>{if(!c.open)c.close()},9000);c.manda({t:'a'});return}
   if(!c)return;if(o.t==='o'){if(!c.open){clearTimeout(c.iv0);this.emit('connection',c);c.abrir()}return}c.llega(o);return}
  const v=P.inv.get(t+l.url);if(!v)return;const o=await abre(v.k,b);if(o.c!==v.cid)return;if(o.t==='a')v.acepta?.();else v.llega(o)}
 async escucha(id){const P=this.pte;if(P.yo)return;const k=await clave(id);if(this.destroyed||P.yo)return;P.yo=k;for(const l of this.lineas())l.sus(k.tema+'/h')}
 connect(id,o){const P=this.pte;const E=new Enlace,ya=Date.now();
  /* Un intento nuevo reemplaza a los viejos que no abrieron; los que se lanzan juntos conviven */
  for(const v of[...P.pend])if(ya-v.t0>250)v.close();E.t0=ya;P.pend.add(E);let real,tm;const ca=[];
  E.limpia=g=>{clearTimeout(tm);for(const f of ca)f(g);if(real&&real!==g)try{real.close()}catch(e){}P.pend.delete(E)};
  try{real=super.connect(id,o)}catch(e){}
  real?.on('open',()=>{P.lento=0;E.usa(real)});
  tm=setTimeout(async()=>{const{k,tema}=await clave(id);if(E.fin||E.c||this.destroyed)return;P.lento=1;
   for(const l of this.lineas()){if(o?.reliable===false&&l.url.includes('shiftr'))continue;/* se satura con juegos de acción */
    const cid=azar(),t=tema+'/'+cid,c=new Canal(k,l,tema+'/h',cid,o?.reliable!==false);c.late=1;P.inv.set(t+l.url,c);l.sus(t);
    const hola=()=>{if(l.ok)c.manda({t:'h',f:o?.reliable===false?0:1})},iv=setInterval(hola,900);hola();
    c.alCerrar=()=>{clearInterval(iv);P.inv.delete(t+l.url);l.des(t)};
    c.acepta=()=>{if(c.open||c.fin)return;clearInterval(iv);if(E.c||E.fin)return c.close();c.manda({t:'o'});c.abrir();E.usa(c)};ca.push(g=>{if(g!==c)c.close()})}},P.lento?0:2500);
  return E}
 destroy(){const P=this.pte;if(P){for(const c of[...P.anf.values(),...P.inv.values()])c.close();for(const v of[...P.pend])v.close();const L=P.L;P.L=[];setTimeout(()=>L.forEach(l=>l.cierra()),150)}super.destroy()}
};
})();
