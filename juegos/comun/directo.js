/* Conexión directa para juegos en tiempo real (Bomber Laly). Mensajes cortos en JSON, sin orden garantizado:
   cada uno trae el estado completo, así que si uno se atrasa se ignora y nada se traba. Usa PeerJS. */
(()=>{'use strict';
const FEO=/\b(m+i+e+r+d\w*|put[ao]s?|put[ií]\w+|we+[oó]n\w*|huev?[oó]n\w*|aweona\w*|ahueona\w*|weas?|qlo|qla|ql|culia\w*|culea\w*|culos?|ctm|csm|conchetu\w*|conchatu\w*|chucha\w*|pich[ui]la\w*|pichula|verga\w*|tetas?|tetona\w*|sexo|sexual\w*|sexy|porno\w*|cabron\w*|mari[ck]on\w*|pendej\w*|jod[ei]\w*|follar\w*|drogas?|cocaina|marihuana|borrach\w*|desnud\w*|suicid\w*|violad\w*|nazi\w*|fuck\w*|shit\w*|bitch\w*|sex|penes?|vagina\w*)\b/;
const feo=t=>FEO.test(String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/0/g,'o').replace(/3/g,'e').replace(/4|@/g,'a').replace(/1|!/g,'i').replace(/[^a-zñ]+/g,' '));
const duerme=ms=>new Promise(r=>setTimeout(r,ms));
class Directo{
 constructor(pref,cb){this.pref=pref;this.cb=cb;this.C=new Set();this.opt=window.FIESTA_PEER||{}}
 async lib(){for(let i=0;i<60&&!window.Peer;i++)await duerme(150);if(!window.Peer)throw new Error('sin conexión')}
 par(id){return new Promise((ok,no)=>{const p=id?new Peer(id,this.opt):new Peer(this.opt),t=setTimeout(()=>{p.destroy();no(new Error('tiempo'))},12000);
  p.on('open',()=>{p.ya=1;clearTimeout(t);ok(p)});p.on('error',e=>{if(!p.ya){clearTimeout(t);p.destroy();no(e)}else if(e.type==='peer-unavailable')this.nadie?.()});
  p.on('disconnected',()=>{if(!this.dead&&!p.destroyed)setTimeout(()=>{try{p.destroyed||p.reconnect()}catch(e){}},1500)})})}
 async crea(code){this.h=1;await this.lib();const p=await this.par(this.pref+code.toLowerCase());if(this.dead){p.destroy();return}this.P=p;
  p.on('connection',c=>{c.on('open',()=>this.C.add(c));c.on('data',d=>{if(d&&typeof d==='object'){if(typeof d.p==='string')c.pid=d.p.slice(0,12);this.cb(d,c)}});c.on('close',()=>this.C.delete(c))})}
 async entra(code){this.code=code.toLowerCase();await this.lib();const p=await this.par();if(this.dead){p.destroy();return}this.P=p;this.une()}
 une(){if(this.dead||this.c?.open)return;let v=0;const c=this.c=this.P.connect(this.pref+this.code,{reliable:false,serialization:'json'}),otra=()=>{if(v||this.c!==c)return;v=1;clearTimeout(t);setTimeout(()=>this.une(),900)},t=setTimeout(otra,7000);this.nadie=otra;
  c.on('open',()=>{v=1;clearTimeout(t);this.abre?.()});c.on('data',d=>{if(d&&typeof d==='object')this.cb(d,c)});c.on('close',()=>{if(this.c===c)setTimeout(()=>this.une(),900)})}
 /* Si la red de alguien va lenta, se saltan estados en vez de acumularlos */
 tx(o){for(const c of this.h?this.C:[this.c])if(c?.open&&(c.dataChannel?.bufferedAmount||0)<24000)try{c.send(o)}catch(e){}}
 corta(){try{this.c?.close()}catch(e){}}
 cierra(){this.dead=1;this.P?.destroy()}
}
window.Directo=Directo;window.nombreFeo=feo;
})();
