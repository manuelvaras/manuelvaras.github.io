/* Motor común de los juegos de fiesta en línea (Mentira la Verdad, Basta).
   Nació en Dibújalo: salas con código, relevo de anfitrión, lista de espera, bots, reacciones y voz.
   Cada juego define JUEGO (nombre, reglas, pantallas) y al final llama a arranca(). */
'use strict';
/* ───────── Utilidades ───────── */
const $=i=>document.getElementById(i),app=$('app');
const h=(t,p,...k)=>{const e=document.createElement(t);for(const a in p||{}){const v=p[a];if(a==='on')for(const n in v)e.addEventListener(n,v[n]);else if(a==='cls')e.className=v;else if(a in e&&a!=='style'&&a!=='list')e[a]=v;else e.setAttribute(a,v)}e.append(...k.flat().filter(x=>x!=null&&x!==false));return e};
const svg=s=>{const d=document.createElement('div');d.innerHTML=s;return d.firstElementChild};
const store=(o,k,v)=>{try{if(v===undefined)return JSON.parse(o().getItem(k));v===null?o().removeItem(k):o().setItem(k,JSON.stringify(v))}catch(e){return null}};
const LS=()=>localStorage,SS=()=>sessionStorage;
const rnd=n=>Math.floor(Math.random()*n),shuf=a=>{a=[...a];for(let i=a.length;i-->1;){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9ñ ]/g,'').replace(/\b(un|una|el|la|los|las|unos|unas)\b/g,'').replace(/\s+/g,' ').trim();
const clean=(s,n)=>String(s??'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,'').replace(/\s+/g,' ').trim().slice(0,n);
const uid=()=>Array.from({length:7},()=>'abcdefghijkmnpqrstuvwxyz23456789'[rnd(32)]).join('');

/* Filtro para mantener el juego apto para todos */
const FEO=/\b(m+i+e+r+d\w*|put[ao]s?|put[ií]\w+|we+[oó]n\w*|huev?[oó]n\w*|aweona\w*|ahueona\w*|weas?|qlo|qla|ql|culia\w*|culea\w*|culos?|ctm|csm|conchetu\w*|conchatu\w*|chucha\w*|pich[ui]la\w*|pichula|verga\w*|tetas?|tetona\w*|sexo|sexual\w*|sexy|porno\w*|cabron\w*|mari[ck]on\w*|pendej\w*|jod[ei]\w*|follar\w*|drogas?|cocaina|marihuana|borrach\w*|desnud\w*|suicid\w*|violad\w*|nazi\w*|fuck\w*|shit\w*|bitch\w*|sex|penes?|vagina\w*)\b/;
const feo=t=>FEO.test(String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/0/g,'o').replace(/3/g,'e').replace(/4|@/g,'a').replace(/1|!/g,'i').replace(/[^a-zñ]+/g,' '));

/* ───────── Bichos (personajes propios) ───────── */
const COL=['#f0442e','#2b50e0','#12a05c','#ff6fa5','#ff8a1f','#10a3b5','#8a4fd8','#8c5a2b'];
const NOM=['Cono','Cuernos','Poroto','Nubarrón','Cubo','Gota','Astro','Botín'];
const ojo=(x,y,r=9)=>`<g class="eye"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke-width="3"/><circle cx="${x+1.5}" cy="${y+1}" r="${r*.45}" fill="#20164a" stroke="none"/></g>`;
const boca=d=>`<path d="${d}" fill="none" stroke-width="4"/>`,pies=(a,b,y=88)=>`<path d="M${a} ${y}v8h-8M${b} ${y}v8h8" fill="none"/>`;
const CUERPO=[
 c=>pies(38,62)+`<path d="M50 6C58 30 88 66 84 84q-34 12-68 0C12 66 42 30 50 6Z" fill="${c}"/>`+ojo(50,52,14)+boca('M40 74q10 8 20 0'),
 c=>pies(36,64)+`<path d="M24 34C10 30 8 14 12 6q8 14 24 16M76 34C90 30 92 14 88 6q-8 14-24 16" fill="#fffdf6"/><circle cx="50" cy="54" r="36" fill="${c}"/>`+ojo(37,48)+ojo(63,48)+`<path d="M34 66h32q-4 14-16 14T34 66Z" fill="#20164a"/><path d="M42 67v6h7v-6" fill="#fff" stroke-width="2"/>`,
 c=>pies(42,62)+`<path d="M34 24C36 4 74 2 76 30c2 24-8 30-4 46 0 14-40 20-46 2-4-18 6-32 8-54Z" fill="${c}"/>`+ojo(44,28,7)+ojo(63,25,7)+ojo(54,42,7)+boca('M42 60q10-8 18 0'),
 c=>pies(38,62,82)+`<path d="M22 80C4 80 2 58 16 54 8 36 28 24 38 32 42 14 68 14 70 32c16-6 28 12 18 24 12 8 6 24-10 24Z" fill="${c}"/>`+ojo(40,52)+ojo(62,52)+`<path d="M28 38l16 6M74 38l-16 6" fill="none"/>`+boca('M42 70h18'),
 c=>pies(34,66)+`<path d="M50 24V8" fill="none"/><circle cx="50" cy="8" r="6" fill="#ffcf33"/><rect x="14" y="24" width="72" height="62" rx="10" fill="${c}"/>`+ojo(34,48,11)+ojo(68,46,7)+`<path d="M30 66h40v10H30Z" fill="#fff"/><path d="M40 66v10M50 66v10M60 66v10" stroke-width="3"/>`,
 c=>pies(40,60)+`<path d="M58 4C52 26 86 42 84 64 82 100 18 100 16 64 14 40 44 32 58 4Z" fill="${c}"/>`+ojo(38,58,10)+ojo(62,58,10)+`<circle cx="50" cy="77" r="6" fill="#20164a"/>`,
 c=>`<path d="M50 4l13 26 30 2-22 22 8 38-29-18-29 18 8-38L7 32l30-2Z" fill="${c}"/>`+ojo(41,42,7)+ojo(59,42,7)+boca('M38 56q12 14 24 0'),
 c=>`<path d="M26 8h34v42c4 10 32 8 32 26v14H20C28 60 22 30 26 8Z" fill="${c}"/><path d="M20 90h72" stroke-width="7"/><path d="M26 20h34" fill="none"/>`+ojo(36,36,7)+ojo(54,36,7)+boca('M38 54q8 6 16 0')];
const bicho=a=>svg(`<svg class="bicho" viewBox="0 0 100 100" aria-hidden="true" stroke="#20164a" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">${CUERPO[a&7](COL[a&7])}</svg>`);

/* ───────── Sonido ───────── */
let AC,mudo=!!store(LS,'gb_mudo'),paso=0;
const nota=(f,d=.15,tipo='triangle',v=.12,t=0,f2)=>{if(!AC||mudo)return;const o=AC.createOscillator(),g=AC.createGain(),T=AC.currentTime+t;o.type=tipo;o.frequency.setValueAtTime(f,T);if(f2)o.frequency.exponentialRampToValueAtTime(f2,T+d);g.gain.setValueAtTime(v,T);g.gain.exponentialRampToValueAtTime(.001,T+d);o.connect(g).connect(AC.destination);o.start(T);o.stop(T+d)};
const SFX={pop:()=>nota(420,.12,'sine',.18,0,760),ok:()=>[523,659,784].forEach((f,i)=>nota(f,.18,'triangle',.13,i*.07)),mal:()=>nota(220,.3,'sawtooth',.07,0,110),tic:()=>nota(900,.05,'square',.04),fase:()=>[392,523,659,1046].forEach((f,i)=>nota(f,.2,'square',.045,i*.08)),enganio:()=>[311,293,277,220].forEach((f,i)=>nota(f,.3,'sawtooth',.06,i*.16)),verdad:()=>[523,659,784,1046,1318].forEach((f,i)=>nota(f,.35,'triangle',.14,i*.09)),fin:()=>[523,523,523,698,880,784,880,1046].forEach((f,i)=>nota(f,.28,'triangle',.13,i*.15))};
let paso_=0;setInterval(()=>{const m=typeof JUEGO==='object'&&JUEGO.musica;if(!m||!AC||mudo||document.hidden||m.calla?.includes(document.body.dataset.p))return;const i=paso_++%16;if(m.bajo[i])nota(m.bajo[i],.2,'triangle',.05);if(m.mel[i]&&paso_%64<32)nota(m.mel[i],.13,'sine',.03)},200);
addEventListener('pointerdown',()=>{try{AC??=new(window.AudioContext||webkitAudioContext)();AC.resume()}catch(e){}});
const pintaSnd=()=>{$('snd').replaceChildren(svg(`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#20164a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l6 5V4L8 9Z" fill="#20164a"/>${mudo?'<path d="M17 9l5 6M22 9l-5 6"/>':'<path d="M18 8q3 4 0 8"/>'}</svg>`));$('snd').setAttribute('aria-label',mudo?'Activar sonido':'Silenciar')};
$('snd').onclick=()=>{mudo=!mudo;store(LS,'gb_mudo',mudo);pintaSnd()};pintaSnd();

/* ───────── Red: conexión directa entre navegadores (PeerJS) ───────── */
const duerme=ms=>new Promise(r=>setTimeout(r,ms)),espera=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error('tiempo')),ms))]);
const enz=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))),dez=s=>JSON.parse(decodeURIComponent(escape(atob(s))));
class RedDirecta{
 constructor(){this.B={};this.C=new Set();this.opt=window.FIESTA_PEER||{}}
 hid(g){return JUEGO.id+'-v1-'+this.code+(g?'-g'+g:'')}
 crea(id){return new Promise((ok,no)=>{const p=id?new Peer(id,this.opt):new Peer(this.opt);p.on('open',()=>ok(p));p.on('error',e=>{if(!p.open&&!p.listo){p.destroy();no(e)}else if(e.type==='peer-unavailable')this.nadie?.()});p.on('disconnected',()=>{if(!this.dead&&!p.destroyed)setTimeout(()=>{try{p.destroyed||p.reconnect()}catch(e){}},1500)})}).then(p=>(p.listo=1,p))}
 async open(code,host,cb,gen=0){Object.assign(this,{code:code.toLowerCase(),host,cb,gen});
  for(let i=0;i<60&&!window.Peer;i++)await duerme(150);if(!window.Peer)throw new Error('sinsala');
  for(let i=0;;i++)try{this.P=await espera(this.crea(host?this.hid(gen):0),12000);break}catch(e){if(i>4||!host)throw e;await duerme(2500)}
  if(this.dead)return this.P.destroy();host?this.atiende():this.link()}
 atiende(){this.P.on('connection',c=>{c.on('open',()=>{this.C.add(c);if(this.s)c.send({t:'s',o:this.s});for(const k in this.B)c.send({t:'b',...this.B[k]})});c.on('data',d=>{if(d?.t==='m'&&d.o&&typeof d.o.pid==='string'){c.pid=d.o.pid;this.cb.me(d.o)}else if(d?.t==='b')this.cb.blob(d.id,d.s);else if(d?.t==='f'&&c.pid){if(!this.cb.pasa(c.pid,d.x))return;this.cb.fx(c.pid,d.x);for(const o of this.C)if(o!==c&&o.open)o.send({t:'f',p:c.pid,x:d.x})}});c.on('close',()=>this.C.delete(c))})}
 link(){if(this.dead||this.host||this.c?.open)return;const g=this.gen,P=this.P;let visto=0;const c=this.c=P.connect(this.hid(g),{reliable:true}),
   otra=()=>{if(visto||this.c!==c)return;visto=1;clearTimeout(tm);this.falla=(this.falla||0)+1;const b=this.ult||0;this.gen=b+this.falla%3;setTimeout(()=>this.link(),700)},tm=setTimeout(otra,7000);this.nadie=otra;
  c.on('open',()=>{visto=1;clearTimeout(tm);this.falla=0;this.ult=g;if(this.m)c.send({t:'m',o:this.m});for(const k in this.B)c.send({t:'b',...this.B[k]})});
  c.on('data',d=>{if(this.host)return;if(d?.t==='s'){this.reciente=1;this.cb.st(d.o)}else if(d?.t==='b')this.cb.blob(d.id,d.s);else if(d?.t==='f')this.cb.fx(d.p,d.x)});
  c.on('close',()=>{if(this.c===c)setTimeout(()=>this.link(),1200)})}
 tx(d){if(this.host){for(const c of this.C)if(c.open)c.send(d)}else if(this.c?.open)this.c.send(d)}
 me(m){this.m=JSON.parse(JSON.stringify(m));this.tx({t:'m',o:this.m})}
 st(s){this.s=s;this.tx({t:'s',o:s})}
 fx(x,p){this.tx({t:'f',p,x})}
 blob(k,id,s){if(this.B[k]?.id===id)return;this.B[k]={id,s};this.tx({t:'b',id,s})}
 stopBlob(k){delete this.B[k]}
 online(){return new Set([...this.C].filter(c=>c.open).map(c=>c.pid))}
 perdido(){return!this.c?.open}
 /* La conexión puede figurar abierta aunque el anfitrión ya no esté: se corta y se busca de nuevo */
 cae(){this.reciente=0;if(this.c?.open){try{this.c.close()}catch(e){}setTimeout(()=>this.link(),300)}}
 async promote(g){this.reciente=0;let p;try{p=await espera(this.crea(this.hid(g)),9000)}catch(e){return false}if(this.dead||this.reciente){p.destroy();return false}const v=this.P;this.host=true;this.gen=g;this.P=p;this.B={};this.C.clear();this.atiende();v?.destroy();return true}
 hayOtro(){return new Promise(r=>{let c;const fin=v=>{this.nadie=null;clearTimeout(t);try{c?.close()}catch(e){}r(v)},t=setTimeout(()=>fin(false),3500);this.nadie=()=>fin(false);try{c=this.P.connect(this.hid(this.gen+1));c.on('open',()=>fin(true))}catch(e){fin(false)}})}
 close(){this.dead=1;this.P?.destroy()}
}
class RedNula{async open(){}me(){}st(){}fx(){}blob(){}stopBlob(){}online(){return new Set()}perdido(){return false}cae(){}async hayOtro(){return false}close(){}}

/* Con muchos títulos que mostrar, la revelación se acelera sola (p: ms por paso, f: ms del último, s: segundo del timbre) */
const ritmo=n=>{const[p,f]=n<4?[5200,7300]:n<6?[4200,6800]:[3400,6400];return{p,s:p/2000,tot:(n-1)*p+f}};
/* ───────── Anfitrión base: presencia, lista de espera, bots y fases ───────── */
class Anfitrion{
 constructor(net,yo,saved,gen=0){this.net=net;this.yo=yo;this.vis={};this.M={};this.bt={};
  this.S=saved?.S||{v:0,k:1,ph:'lobby',dl:0,pl:[],dn:[],aud:0,esp:[],set:JSON.parse(JSON.stringify(JUEGO.set))};this.Z=saved?.Z||{};
  this.S.gen=gen;this.S.hid=yo;this.lt=this.t0=Date.now();if(saved)this.plazos();this.iv=setInterval(()=>this.tick(),250)}
 me(m){if(typeof m?.pid==='string'&&m.pid.length<12&&!this.S.out?.includes(m.pid))this.M[m.pid]=m}
 stop(){clearInterval(this.iv)}
 jug(id){return this.S.pl.find(p=>p.id===id)}
 /* Ausentes: quien no participa dos veces seguidas deja de hacer esperar al resto, y vuelve con solo tocar la pantalla */
 activos(){const on=this.S.pl.filter(p=>p.on),v=on.filter(p=>!p.af);return v.some(p=>!p.b)?v:on}
 falta(f){if(this.forza)return;for(const p of this.S.pl)if(!p.b&&p.on&&!p.af){const v=f(p);if(v===null)continue;p.mi=v?0:(p.mi||0)+1;if(p.mi>1)p.af=1}}
 saca(id){const S=this.S,p=this.jug(id);if(!p||id===this.yo)return;if(S.ph==='lobby')S.pl=S.pl.filter(q=>q!==p);else{p.fu=1;p.on=0}if(!p.b)S.out=[...(S.out||[]),id].slice(-12);delete this.M[id];this.pub(1)}
 plazos(){for(const p of this.S.pl)if(p.b)this.bt[p.id]=Date.now()+2500+rnd(8000)}
 fase(ph,seg,extra={}){const o={};for(const c of ['pl','set','gen','hid','aud','esp','out',...JUEGO.fijos])if(this.S[c]!==undefined)o[c]=this.S[c];
  this.S={v:0,k:this.S.k+1,ph,dl:seg?Date.now()+seg*1000:0,...o,dn:[],...extra};this.forza=this.todos=0;this.plazos();this.pub(1);return'fin'}
 pub(cambio){this.S.v++;this.S.now=this.pubT=Date.now();const s=JSON.parse(JSON.stringify(this.S));this.net.st(s);
  if(cambio){this.net.blob('z','z'+[s.gen,s.k,s.v].join('.'),enz(this.Z));store(SS,JUEGO.id+'_host',{S:this.S,Z:this.Z,t:Date.now()})}recibe(s)}
 addBot(){const S=this.S;if(S.pl.length>=JUEGO.max||S.pl.filter(p=>p.b).length>3)return;const a=this.libre(rnd(8));S.pl.push({id:'b'+uid().slice(1),n:NOM[a]+' (bot)',a,s:0,on:1,b:1});this.pub(1)}
 delBot(){const i=this.S.pl.findLastIndex(p=>p.b);if(i>=0){this.S.pl.splice(i,1);this.pub(1)}}
 libre(a){a&=7;const u=new Set(this.S.pl.map(p=>p.a));for(let i=0;i<8&&u.has(a);i++)a=(a+1)&7;return a}
 empezar(){if(this.S.pl.length<JUEGO.min)return;for(const p of this.S.pl){p.s=0;p.st={};p.mi=p.af=0}this.inicia()}
 suma(id,n){const j=this.jug(id);if(j)j.s+=n;return j}
 cuenta(id,c){const j=this.jug(id);if(j){j.st??={};j.st[c]=(j.st[c]||0)+1}}
 mejores(c){const pl=this.S.pl,m=Math.max(0,...pl.map(p=>p.st?.[c]||0));return m?pl.filter(p=>p.st?.[c]===m).map(p=>p.id).slice(0,2):[]}
 lobby(){for(const p of this.S.pl){p.s=0;p.mi=p.af=0;delete p.st}this.S.pl=this.S.pl.filter(p=>p.on);this.fase('lobby',0)}
 saltar(){this.forza=1;if(this.S.dl>Date.now()){this.S.dl=Date.now();this.pub(1)}}
 tick(){const S=this.S,now=Date.now();let ch=0;
  if(now-this.lt>8000||(now-(this.sd||this.t0)>15000&&!this.net.online().size)){this.sd=now;this.net.hayOtro().then(v=>v&&degrada(this))}this.lt=now;
  const on=this.net.online();on.add(this.yo);for(const id of on)this.vis[id]=now;const cerca=id=>now-(this.vis[id]||0)<8000;let aud=0;
  const cola=(S.esp||[]).map(e=>e.id),esp=[];
  for(const id of [...cola.filter(i=>this.M[i]),...Object.keys(this.M).filter(i=>!cola.includes(i))]){const m=this.M[id],p=this.jug(id);let n=clean(m.nm,12)||'Jugador';if(feo(n))n='Jugador';
   if(p){if(m.ac&&m.ac!==p.ac){p.ac=m.ac;if(p.af||p.mi){p.af=p.mi=0;ch=1}}if(S.ph==='lobby'){if(p.n!==n){p.n=n;ch=1}if(m.av!==p.w){p.w=m.av;const a=p.a;p.a=-1;p.a=this.libre(m.av|0);if(a!==p.a)ch=1}}}
   else if(cerca(id)&&!m.sp){if(S.ph==='lobby'&&S.pl.length<JUEGO.max){S.pl.push({id,n,a:this.libre(m.av|0),w:m.av,s:0,on:1});ch=1}else{aud++;if(esp.length<16)esp.push({id,n})}}}
  if(S.aud!==aud||JSON.stringify(S.esp)!==JSON.stringify(esp)){S.aud=aud;S.esp=esp;ch=1}
  for(const p of S.pl)if(!p.b&&!p.fu){const o=now-(this.vis[p.id]??(this.vis[p.id]=now))<8000?1:0;if(p.on!==o){p.on=o;ch=1}}
  if(S.ph==='lobby'){const n=S.pl.length;S.pl=S.pl.filter(p=>p.on);if(n!==S.pl.length)ch=1}
  else if(S.ph!=='end'){const r=this.paso({now,cerca,aud,act:this.activos(),val:id=>{const m=this.M[id];return m?.k===S.k?m.v:undefined},bot:p=>p.b&&now>this.bt[p.id],tarde:now>S.dl});if(r==='fin')return;if(r)ch=1}
  if(ch||now-(this.pubT||0)>4000)this.pub(ch)}
}

/* ───────── Efectos: reacciones, confeti, redoble y voz ───────── */
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cap=h('div',{id:'fx'});document.body.append(cap);
const ICO=['<circle cx="50" cy="50" r="40" fill="#ffcf33"/><path d="M24 40q8-12 16 0M60 40q8-12 16 0" fill="none"/><path d="M24 54h52q-4 26-26 26T24 54Z" fill="#20164a"/><path d="M38 72q12-10 24 0" fill="#f0442e" stroke="none"/>',
'<circle cx="50" cy="56" r="36" fill="#f0442e"/><path d="M50 24l-16-8 4 14-14 6 18 2 8 12 8-12 18-2-14-6 4-14Z" fill="#12a05c"/>',
'<path d="M50 86C10 58 8 34 20 24c12-10 26-2 30 10 4-12 18-20 30-10 12 10 10 34-30 62Z" fill="#ff6fa5"/>',
'<circle cx="50" cy="50" r="40" fill="#8fd6ff"/><circle cx="35" cy="42" r="9" fill="#fff"/><circle cx="65" cy="42" r="9" fill="#fff"/><circle cx="35" cy="42" r="3" fill="#20164a"/><circle cx="65" cy="42" r="3" fill="#20164a"/><ellipse cx="50" cy="69" rx="10" ry="13" fill="#20164a"/>',
'<path d="M50 8l12 27 30 3-22 20 7 30-27-16-27 16 7-30L8 38l30-3Z" fill="#ffcf33"/>'];
const NICO=['Risa','Tomate','Corazón','Sorpresa','Estrella'];
const icono=i=>svg(`<svg viewBox="0 0 100 100" aria-hidden="true" stroke="#20164a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${ICO[i]}</svg>`);
const MANCHA='<svg viewBox="0 0 100 100"><path d="M48 14c8 0 8 12 16 14 8 0 20-10 24-2 4 10-12 14-10 24 0 8 16 14 10 24-8 8-18-6-26-2-6 4-4 20-14 20s-8-16-16-20c-8-2-20 8-24-2-2-10 14-12 14-20S6 34 12 26c8-8 16 6 24 4 6-2 4-16 12-16Z" fill="#f0442e"/><circle cx="42" cy="44" r="5" fill="#ff8a7a"/><circle cx="58" cy="58" r="4" fill="#ffd9a0"/></svg>';
function lanza(x,pid){x|=0;if(!ICO[x]||!st||cap.childElementCount>40)return;const p=st.pl.find(q=>q.id===pid),e=h('div',{cls:'vuela'},icono(x),p?h('span',{},p.n):null),W=innerWidth,H=innerHeight,papel=x===1&&document.querySelector('#app .blanco');cap.append(e);
 let X=W*(.12+Math.random()*.76),Y=H*.28;if(papel){const r=papel.getBoundingClientRect();X=r.left+r.width*(.15+Math.random()*.7);Y=r.top+r.height*(.15+Math.random()*.7)}
 if(papel){const a=e.animate(RM?[{transform:`translate(${X-24}px,${Y-24}px)`},{transform:`translate(${X-24}px,${Y-24}px)`}]:[{transform:`translate(${W/2}px,${H}px) scale(1.7) rotate(0)`},{transform:`translate(${X-24}px,${Y-24}px) scale(.9) rotate(500deg)`}],{duration:RM?60:460,easing:'ease-in',fill:'forwards'});
  a.onfinish=()=>{e.remove();const m=h('div',{cls:'vuela mancha',style:`transform:translate(${X-45}px,${Y-45}px)`},svg(MANCHA));cap.append(m);nota(130,.18,'sine',.2,0,60);m.animate([{opacity:1},{opacity:1,offset:.6},{opacity:0}],{duration:2600}).onfinish=()=>m.remove()}}
 else{const d=(Math.random()-.5)*120;e.animate(RM?[{transform:`translate(${X}px,${H*.6}px)`,opacity:1},{transform:`translate(${X}px,${H*.6}px)`,opacity:0}]:[{transform:`translate(${X}px,${H-90}px) scale(.3)`,opacity:0},{transform:`translate(${X+d/3}px,${H*.62}px) scale(1.25)`,opacity:1,offset:.25},{transform:`translate(${X+d}px,${Y}px) scale(1)`,opacity:0}],{duration:RM?1200:2300,easing:'ease-out'}).onfinish=()=>e.remove();nota(500+x*90,.07,'sine',.06)}}
let ulx=0;const reac=h('div',{id:'rx',role:'group','aria-label':'Reacciones'},ICO.map((_,i)=>h('button',{'aria-label':NICO[i],on:{click(){const t=Date.now();if(t-ulx<220||!net)return;ulx=t;lanza(i,me.pid);net.fx(i,me.pid)}}},icono(i))));reac.hidden=true;document.body.append(reac);
function confeti(n=130){if(RM)return;const c=h('canvas',{width:innerWidth,height:innerHeight,cls:'conf'}),g=c.getContext('2d'),t0=performance.now();cap.append(c);const P=Array.from({length:n},()=>({x:Math.random()*c.width,y:-20-Math.random()*c.height*.5,v:180+Math.random()*260,a:Math.random()*6,w:7+Math.random()*8,c:COL[rnd(7)]}));let u=t0;
 const f=t=>{const d=Math.min(.05,(t-u)/1000);u=t;g.clearRect(0,0,c.width,c.height);for(const p of P){p.y+=p.v*d;p.a+=d*5;g.save();g.translate(p.x+Math.sin(p.a)*18,p.y);g.rotate(p.a);g.fillStyle=p.c;g.fillRect(-p.w/2,-p.w/4,p.w,p.w/2);g.restore()}if(t-t0<3600)requestAnimationFrame(f);else c.remove()};requestAnimationFrame(f);setTimeout(()=>c.remove(),6000)}
let ruido;function redoble(t=0,d=1.4){if(!AC||mudo)return;if(!ruido){ruido=AC.createBuffer(1,2200,AC.sampleRate);const b=ruido.getChannelData(0);for(let i=0;i<2200;i++)b[i]=(Math.random()*2-1)*(1-i/2200)**2}for(let i=0,n=Math.floor(d/.05);i<n;i++){const s=AC.createBufferSource(),g=AC.createGain();s.buffer=ruido;s.playbackRate.value=.55+(i%2)*.08;g.gain.value=.05+.16*i/n;s.connect(g).connect(AC.destination);s.start(AC.currentTime+t+i*.05)}}
const SS_=window.speechSynthesis;let voz=store(LS,'dj_voz'),vozLista=0;const vozOn=()=>voz??!!(game||me.sp);
function habla(t){if(!SS_||!vozOn())return;try{SS_.cancel();const u=new SpeechSynthesisUtterance(t),V=SS_.getVoices();u.voice=V.find(v=>/^es[-_](CL|MX|US|419)/i.test(v.lang))||V.find(v=>/^es/i.test(v.lang))||null;u.lang=u.voice?.lang||'es-CL';u.rate=.98;SS_.speak(u)}catch(e){}}
if(SS_)addEventListener('pointerdown',()=>{if(vozLista)return;vozLista=1;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;SS_.speak(u)}catch(e){}});else $('voz').hidden=true;
const pintaVoz=()=>{const o=vozOn();$('voz').replaceChildren(svg(`<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="#20164a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H11l-5 4v-4H4Z" ${o?'fill="#ffcf33"':''}/>${o?'<path d="M8 10.500h8"/>':'<path d="M3 21L21 2"/>'}</svg>`));$('voz').setAttribute('aria-label',o?'Apagar la voz':'Encender la voz')};
$('voz').onclick=()=>{voz=!vozOn();store(LS,'dj_voz',voz);pintaVoz();voz&&habla('Yo leeré en voz alta')};

/* ───────── Cliente ───────── */
let net=null,game=null,st=null,off=Infinity,sala='',ultimo=0,promo=0,resp={},me={pid:store(SS,'gb_pid')||uid(),nm:store(LS,'gb_nm')||'',av:store(LS,'gb_av')??rnd(8),k:0,v:null};
store(SS,'gb_pid',me.pid);pintaVoz();
let clave='',upd=null,reloj=null;
const soyHost=()=>!!game,yo=()=>st?.pl.find(p=>p.id===me.pid),publico=()=>!yo()&&!me.sp,de=id=>st.pl.find(p=>p.id===id)||{n:'Alguien',a:0};
const manda=()=>{const m=JSON.parse(JSON.stringify(me));if(game)game.me(m);else net?.me(m)};
const act=v=>{me.k=st.k;me.v=v;manda()};
const left=()=>st?.dl?Math.max(0,st.dl-(Date.now()-off)):0;
const conChat=s=>!!s&&s.set?.ch!==0&&(['reveal','scores','end'].includes(s.ph)||!!JUEGO.conChat?.(s));
const charla=creaCharla({h,bicho,feo,clean,nota,barra:reac,permite:()=>conChat(st),veta:t=>JUEGO.veta?.(t),quien:id=>{const p=st?.pl.find(q=>q.id===id),e=st?.esp?.find(q=>q.id===id);return p||(e?{n:e.n,a:(id.charCodeAt(0)+id.charCodeAt(1))&7}:null)},
 envia:t=>{if(!net||!charla.pasa(me.pid,t))return false;charla.recibe(me.pid,t);net.fx(t,me.pid);return true}});
const FR_BOT=['¡Jajaja!','¡Nooo!','¡Lo sabía!','¡Qué buena!'],botHabla=(j,p)=>{const x=Math.random()<.22&&conChat(j.S)?FR_BOT[rnd(4)]:rnd(5);if(typeof x==='string')charla.recibe(p.id,x);else lanza(x,p.id);j.net.fx(x,p.id)};
function llega(i,s){if(typeof i!=='string'||typeof s!=='string')return;if(i[0]==='z'){if(!game)try{resp.z=dez(s)}catch(e){}}else JUEGO.llega?.(i,s)}
function recibe(s){if(!s||!Array.isArray(s.pl)||typeof s.ph!=='string')return;if(s.out?.includes(me.pid)){cierra();me.pid=uid();me.ac=0;store(SS,'gb_pid',me.pid);inicio('El anfitrión te sacó de la sala.');return}const g=s.gen||0;if(st&&g<st.gen)return;if(!st||g!==st.gen)off=Infinity;off=Math.min(off,Date.now()-s.now);ultimo=Date.now();st=s;render()}
/* Relevo: si el anfitrión desaparece, el primer jugador conectado de la lista toma el control */
function vigila(){if(game||!net?.listo||!st||promo)return;const q=Date.now()-ultimo;const lob=st.ph==='lobby',lim=lob?45000:net.perdido()?7500:13000;aviso(q>9000?lob?'El anfitrión salió un momento. Esperando que vuelva…':'Se fue el anfitrión. Buscando quién sigue…':'');if(q>9000&&Date.now()-(net.corte||0)>9000){net.corte=Date.now();net.cae()}if(q<lim||!resp.z)return;
 const c=st.pl.filter(p=>!p.b&&p.on&&p.id!==st.hid).map(p=>p.id),i=c.indexOf(me.pid);if(i<0||q<lim+i*6000)return;promueve()}
async function promueve(){promo=1;const n=net,g=(st.gen||0)+1,ok=await n.promote(g);promo=0;if(net!==n||!ok){ultimo=Math.max(ultimo,Date.now()-6000);return}
 const S=JSON.parse(JSON.stringify(st));S.dl=S.dl?Date.now()+(JUEGO.conReloj.includes(S.ph)?left()+6000:Math.max(1500,left())):0;
 off=Infinity;game=new JUEGO.Anfitrion(n,me.pid,{S,Z:resp.z},g);guardaSes({code:sala,host:1});aviso('');pintaVoz();manda();game.pub(1);toast('El anfitrión se fue. Ahora tú diriges la partida.')}
function degrada(j){if(j&&j!==game||!game)return;const c=sala,n=net;game.stop();game=net=st=null;clave='';off=Infinity;n.close();store(SS,JUEGO.id+'_host',null);entrar(c)}
const guardaSes=o=>store(SS,JUEGO.id+'_ses',o&&{...o,t:Date.now()});
const boton=(t,f,c='')=>h('button',{type:'button',cls:c,on:{click:e=>{SFX.pop();f(e)}}},t);

function espTxt(){const E=st.esp||[],i=E.findIndex(e=>e.id===me.pid);if(i>=0)return`Estás en lista de espera (${i+1}.º). `+(i<JUEGO.max-st.pl.length?'Entras a jugar en la próxima partida.':'Entras cuando se libere un cupo.');return E.length?'En espera: '+E.slice(0,4).map(e=>e.n).join(', ')+(st.aud>4?` y ${st.aud-4} más`:''):''}
const espera1=()=>{const t=espTxt();return t?h('p',{cls:'note aud'},t):null};
const tira=()=>h('div',{cls:'strip'});
function pintaTira(d){d.replaceChildren(...st.pl.map(p=>sacable(h('div',{cls:(st.dn.includes(p.id)?'ok ':'')+(p.on?p.af?'af':'':'off')},bicho(p.a),h('span',{},p.on&&p.af?'ausente':p.n)),p)),espTxt()?h('p',{cls:'aud'},espTxt()):'')}
const saltarB=()=>soyHost()?boton('Saltar',()=>game?.saltar(),'flat'):null;
/* Ajustes de la sala: solo los toca el anfitrión */
const elige=(k,o)=>h('select',{id:'s'+k,on:{change:e=>{game.S.set[k]=+e.target.value;game.pub(1)}}},o.map(([v,t])=>h('option',{value:v,selected:st.set[k]===v},t)));
const ajuste=(k,t,o)=>[h('label',{htmlFor:'s'+k},t),elige(k,o)];
const fichas=(k,L,min,max,rot)=>h('div',{cls:'chips',role:'group','aria-label':rot},L.map((t,i)=>{const b=h('button',{type:'button','aria-pressed':String(!!st.set[k][i]),on:{click(){const P=game.S.set[k],n=P.filter(Boolean).length;if(P[i]?n<=min:n>=max)return SFX.mal();P[i]=P[i]?0:1;b.setAttribute('aria-pressed',String(!!P[i]));SFX.pop();game.pub(1)}}},t);return b}));
const tabla=(L,extra)=>h('div',{cls:'tab'},L.map((p,i)=>sacable(h('div',{style:`animation-delay:${i*.09}s`},bicho(p.a),h('span',{},p.n),h('span',{},extra?.(p)?h('em',{},'+'+extra(p)):null,h('b',{},String(p.s)))),p)));
const orden=()=>[...st.pl].sort((a,b)=>b.s-a.s);

const COMUNES={
lobby(){const g=h('div',{cls:'guests'}),n=h('p',{style:'font-weight:900'}),dur=h('p',{style:'font-weight:700'}),ini=boton('Empezar',()=>game.empezar(),'go'),aud=h('p',{cls:'note'});
 const link=location.href.split('#')[0]+'#sala-'+sala.toLowerCase(),tc='Copiar enlace',cp=boton(tc,async()=>{try{await navigator.clipboard.writeText(link);cp.textContent='Copiado'}catch(e){cp.textContent=sala}setTimeout(()=>cp.textContent=tc,1600)});
 const inv=navigator.share?boton('Invitar',()=>navigator.share({title:JUEGO.nombre,text:`Entra a mi sala de ${JUEGO.nombre}: ${sala}`,url:link}).catch(()=>{}),'alt'):null;
 const izq=h('div',{cls:'col'},sala?[h('p',{style:'font-weight:900'},'Código de la sala'),h('h2',{cls:'code'},sala),h('div',{cls:'row'},inv,cp),h('p',{},'Comparte el enlace, o que los demás abran esta página y escriban el código. Si la partida ya empezó, quedan en lista de espera.')]:[h('h2',{cls:'frase'},'Partida de práctica'),h('p',{},'Juega contra los bots, sin conexión con otros.')]);
 if(soyHost())izq.append(...JUEGO.ajustes(),h('div',{cls:'set'},ajuste('ch','Chat entre jugadores',[[1,'Sí'],[0,'No']])));
 upd=()=>{g.replaceChildren(...st.pl.map(p=>h('div',{},h('div',{cls:'bw'},bicho(p.a)),p.n)).map((e,i)=>sacable(e,st.pl[i])),...Array.from({length:Math.max(0,4-st.pl.length)},()=>h('div',{cls:'free'},h('div',{cls:'bw'},svg('<svg class="bicho" viewBox="0 0 100 100"><circle cx="50" cy="52" r="36" fill="none" stroke="currentColor" stroke-width="5" stroke-dasharray="10 12"/></svg>')),'Libre')));
  const f=JUEGO.min-st.pl.length;n.textContent=(f>0?`${f>1?'Faltan':'Falta'} ${f} para empezar (de ${JUEGO.min} a ${JUEGO.max} jugadores)`:`${st.pl.length} listos para jugar`)+(st.aud?`, ${st.aud} en espera`:'');ini.disabled=f>0;dur.textContent=f>0?'':`Con estos ajustes dura unos ${Math.max(3,Math.round(JUEGO.dura(st)/60))} minutos.`;
  aud.textContent=yo()?'Esperando a que el anfitrión empiece.':me.sp?'Estás mirando como pantalla.':st.pl.length>=JUEGO.max?'La sala está llena. '+espTxt():'Entrando…'};
 return h('div',{cls:'two arriba'},izq,h('div',{cls:'col'},g,n,dur,soyHost()?[h('p',{},'Toca a un jugador para sacarlo de la sala.'),h('div',{cls:'row'},boton('+ Bot',()=>game.addBot()),boton('− Bot',()=>game.delBot())),ini]:aud))},
end(){const L=orden(),emp=L.length>1&&L[0].s===L[1].s,alt=[150,100,66];setTimeout(()=>{confeti(200);habla(emp?'¡Empate!':'¡Ganó '+L[0].n.replace('(bot)','')+'!')},500);
 return h('div',{cls:'col',style:'gap:26px'},h('h2',{cls:'gana'},emp?'¡Empate!':'Gana '+L[0].n),
  h('div',{cls:'pod'},[1,0,2].filter(i=>L[i]).map(i=>h('div',{},h('div',{cls:'bw',style:`animation-delay:${i*-.4}s`},bicho(L[i].a)),L[i].n,h('div',{cls:'base',style:`min-height:${alt[i]}px;background:${COL[L[i].a]}`},h('span',{cls:'pt'},String(L[i].s)))))),
  L.length>3?h('div',{style:'max-width:620px;width:100%;margin:auto'},tabla(L.slice(3))):null,
  soyHost()?h('div',{cls:'row',style:'justify-content:center'},boton('Otra partida',()=>game.lobby(),'go')):h('p',{style:'text-align:center;font-weight:700'},'El anfitrión puede empezar otra partida.'),espera1(),
  h('div',{cls:'two arriba'},st.aw?.length?h('div',{cls:'col'},h('h3',{},'Premios'),h('div',{cls:'tab'},st.aw.map(a=>h('div',{},bicho(de(a[2][0]).a),h('span',{},a[0],h('br'),h('span',{style:'font-weight:600'},a[1])),h('span',{},a[2].map(i=>de(i).n).join(' y ')))))):null,JUEGO.recuerdo?.()))}
};
function mira(t,s){const d=tira();upd=()=>pintaTira(d);return h('div',{cls:'stage'},h('h2',{cls:'gana'},t),h('p',{},s),d)}

function render(){if(!st)return;const c=[st.k,!!yo(),['lobby','end'].includes(st.ph)&&!!game].join('|');
 if(c!==clave){const f=clave.split('|')[0]!==String(st.k);clave=c;reloj=upd=null;document.body.dataset.p=st.ph;const P=Object.hasOwn(JUEGO.pant,st.ph)?JUEGO.pant:COMUNES;app.replaceChildren(Object.hasOwn(P,st.ph)?P[st.ph]():'');if(f){st.ph==='end'?SFX.fin():JUEGO.alEntrar?.[st.ph]?JUEGO.alEntrar[st.ph]():SFX.fase();scrollTo(0,0)}
  reac.hidden=!(['scores','end'].includes(st.ph)||JUEGO.conRisas(st));document.body.classList.toggle('conrx',!reac.hidden);charla.muestra(!reac.hidden&&conChat(st))}
 ausencias();
 $('brand').textContent=JUEGO.marca?.(st)||(sala?'Sala '+sala:JUEGO.nombre);upd?.()}
let segu=-1;
setInterval(()=>{vigila();if(!st)return;const c=$('clock'),v=JUEGO.conReloj.includes(st.ph);c.hidden=!v;if(v){const s=Math.ceil(left()/1000);if(s!==segu){segu=s;c.textContent=s;c.className=s<=5?'hot':'';if(s<=5&&s>0)SFX.tic()}}reloj?.()},200);
let avE=null;
function aviso(t){if(!t){avE?.remove();avE=null;return}if(avE)return;avE=h('div',{cls:'note err barra'},t,boton('Salir',()=>{cierra();inicio()}));document.body.append(avE)}
/* Pregunta corta abajo de la pantalla */
function pregunta(t,si,f){document.querySelector('.salida')?.remove();const q=h('div',{cls:'note barra salida',role:'alertdialog','aria-label':t},t,h('span',{style:'display:flex;gap:8px;flex:none'},boton('No',()=>q.remove()),boton(si,()=>{q.remove();f()},'alt')));document.body.append(q);q.querySelector('button').focus()}
$('sale').onclick=()=>pregunta(game&&sala?'¿Salir? Otro jugador dirigirá la partida.':'¿Salir de la sala?','Salir',()=>{cierra();inicio()});
/* El anfitrión toca a un jugador para sacarlo */
function sacable(e,p){if(!game||p.id===me.pid||p.fu||p.b&&st.ph!=='lobby')return e;e.classList.add('saca');e.tabIndex=0;e.setAttribute('role','button');e.setAttribute('aria-label','Sacar a '+p.n);const f=()=>pregunta('¿Sacar a '+p.n+'?','Sacar',()=>game?.saca(p.id));e.onclick=f;e.onkeydown=k=>{if(k.key==='Enter'||k.key===' '){k.preventDefault();f()}};return e}
/* Si me marcaron ausente, cualquier toque avisa que volví */
for(const ev of['pointerdown','keydown'])addEventListener(ev,()=>{if(yo()?.af&&Date.now()-(me.ac||0)>1500){me.ac=Date.now();manda()}});
let afE=null,avisados='';
function ausencias(){const a=!!yo()?.af;if(a&&!afE){afE=h('div',{cls:'note barra',role:'status'},'La partida sigue sin esperarte. Toca la pantalla para volver.');document.body.append(afE)}else if(!a&&afE){afE.remove();afE=null}
 if(game){const L=st.pl.filter(p=>p.af&&p.id!==me.pid),k=L.map(p=>p.id).join();const n=L.filter(p=>!avisados.includes(p.id));if(n.length)toast(n.map(p=>p.n).join(' y ')+(n.length>1?' parecen ausentes':' parece ausente')+'. Seguimos sin esperar.');avisados=k}}
function toast(t){const e=h('div',{cls:'note barra',role:'status'},t);document.body.append(e);SFX.ok();setTimeout(()=>e.remove(),4500)}
addEventListener('pagehide',e=>{if(!e.persisted)net?.close()});
let vela=null;const despierta=async()=>{if(!net||vela||document.hidden)return;try{vela=await navigator.wakeLock.request('screen');vela.addEventListener('release',()=>vela=null);if(!net)vela.release()}catch(e){}};
addEventListener('pointerdown',despierta);document.addEventListener('visibilitychange',despierta);

/* ───────── Entrada ───────── */
function cierra(){vela?.release().catch(()=>{});game?.stop();net?.close();SS_?.cancel();game=net=st=null;clave='';off=Infinity;sala='';upd=reloj=null;resp={};me.k=0;me.v=null;delete me.w;me.sp=0;reac.hidden=true;document.body.classList.remove('conrx');guardaSes(null);store(SS,JUEGO.id+'_host',null);charla.limpia();afE?.remove();afE=null;aviso('')}
const FALLA='No pudimos conectar. Revisa tu internet e inténtalo de nuevo.';
const cbs=n=>({st:s=>{if(net===n&&!game){n.vio=1;recibe(s)}},me:m=>{if(net===n)game?.me(m)},blob:(i,s)=>{if(net===n)llega(i,s)},fx:(p,x)=>{if(net===n)typeof x==='string'?charla.recibe(p,x):lanza(x,p)},pasa:(p,x)=>charla.pasa(p,x)});
async function crear(code,saved,local){cargando(local?'Preparando…':'Abriendo la sala…');const n=net=local?new RedNula():new RedDirecta(),gen=saved?.S.gen||0;
 try{await n.open(code,true,cbs(n),gen)}catch(e){if(net===n){cierra();inicio(FALLA)}return}
 if(net!==n)return n.close();if(saved&&await n.hayOtro()){net=null;n.close();store(SS,JUEGO.id+'_host',null);return entrar(code)}
 n.listo=1;sala=code;guardaSes({code,host:1});if(saved)st=null;
 game=new JUEGO.Anfitrion(n,me.pid,saved,gen);pintaVoz();manda();game.tick();game.pub(1);if(local&&!saved)for(let i=0;i<3;i++)game.addBot()}
async function entrar(code,sp){cargando('Buscando la sala '+code+'…');const n=net=new RedDirecta();me.sp=sp?1:0;sala=code;ultimo=Date.now();
 try{await n.open(code,false,cbs(n))}catch(e){if(net===n){cierra();inicio(FALLA)}return}
 if(net!==n)return n.close();n.listo=1;pintaVoz();manda();guardaSes({code,sp});
 setTimeout(()=>{if(!n.vio&&net===n)cargando('La sala '+code+' aún no responde. Si el anfitrión está mandando el enlace por otra aplicación, espera a que vuelva al juego.')},12000);
 setTimeout(()=>{if(!n.vio&&net===n){cierra();inicio('No encontramos la sala '+code+'. Revisa el código y que el anfitrión la tenga abierta. Si todo está bien, prueben con la misma red wifi.')}},75000)}
function cargando(t){$('sale').hidden=false;document.body.dataset.p='home';app.replaceChildren(h('div',{cls:'stage',style:'min-height:60dvh'},h('div',{style:'width:130px;animation:hop 1s infinite'},bicho(me.av)),h('h2',{cls:'frase'},t)))}
function inicio(err){$('sale').hidden=true;document.querySelector('.salida')?.remove();document.body.dataset.p='home';$('clock').hidden=true;$('brand').textContent='';
 const nm=h('input',{id:'nm',maxLength:12,placeholder:'Tu nombre',value:me.nm,autocomplete:'off','aria-label':'Tu nombre'}),bw=h('div',{}),cod=h('input',{id:'cod',maxLength:4,placeholder:'CÓDIGO','aria-label':'Código de la sala',autocomplete:'off',autocapitalize:'characters'}),msg=h('p',{cls:'note err',role:'alert'});msg.textContent=err||'';msg.hidden=!err;const di=t=>{msg.textContent=t;msg.hidden=false};
 const cambia=d=>{me.av=(me.av+d+8)&7;store(LS,'gb_av',me.av);bw.replaceChildren(bicho(me.av))};cambia(0);
 const listo=()=>{me.nm=clean(nm.value,12);if(!me.nm||feo(me.nm)){di(me.nm?'Elige un nombre apto para toda la familia.':'Primero escribe tu nombre.');nm.focus();return false}store(LS,'gb_nm',me.nm);return true};
 const ent=sp=>{const c=cod.value.toUpperCase().replace(/[^A-Z]/g,'');if(c.length!==4){di('El código tiene 4 letras.');cod.focus();return}if(sp||listo())entrar(c,sp)};
 const m=/^#sala-([a-z]{4})$/i.exec(location.hash);if(m)cod.value=m[1].toUpperCase();
 const nueva=boton('Crear sala',()=>{if(listo())crear(Array.from({length:4},()=>'ABCDEFGHJKLMNPRSTUVZ'[rnd(20)]).join(''))},m?'':'go');
 const comp=boton('Compartir',()=>{const u=location.href.split('#')[0];if(navigator.share)navigator.share({title:JUEGO.nombre,text:'Juega '+JUEGO.nombre+' conmigo en línea',url:u}).catch(()=>{});else navigator.clipboard.writeText(u).then(()=>{comp.textContent='¡Enlace copiado!';setTimeout(()=>comp.textContent='Compartir',2000)}).catch(()=>{})},'alt');
 app.replaceChildren(h('div',{id:'home',cls:'two'},JUEGO.heroe(),
  h('div',{cls:'col'},h('h1',{},JUEGO.titulo||JUEGO.nombre),h('p',{cls:'lead'},JUEGO.lema),
   h('div',{cls:'pick'},h('button',{type:'button','aria-label':'Personaje anterior',on:{click(){SFX.pop();cambia(-1)}}},'‹'),bw,h('button',{type:'button','aria-label':'Personaje siguiente',on:{click(){SFX.pop();cambia(1)}}},'›'),nm),msg,
   m?null:nueva,comp,h('form',{cls:'join',on:{submit(e){e.preventDefault();SFX.pop();ent()}}},cod,h('button',{cls:m?'go':'alt',type:'submit'},'Entrar')),m?nueva:null,
   h('div',{cls:'row'},boton('Practicar con bots',()=>{if(listo())crear('',null,true)}),boton('Entrar como pantalla',()=>ent(true),'flat'),h('a',{href:'../',cls:'mas'},'Más juegos')),
   h('details',{},h('summary',{cls:'sum'},'Cómo se juega'),h('ol',{},JUEGO.como.map(x=>h('li',{},x)))))))}
/* Volver solo a la partida si la página se recarga */
function arranca(){const s=store(SS,JUEGO.id+'_ses'),hs=store(SS,JUEGO.id+'_host'),l=/^#sala-([a-z]{4})$/i.exec(location.hash);if(s&&Date.now()-s.t<72e5&&me.nm&&(!l||l[1].toUpperCase()===s.code)){if(s.host){if(hs)crear(s.code,hs,!s.code);else inicio()}else entrar(s.code,s.sp)}else inicio()}
