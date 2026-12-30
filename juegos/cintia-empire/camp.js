// ===== Campaña: Guerra de Arauco, 1550-1557 =====
const hm=sd=>[G.pl[sd].hx,G.pl[sd].hy];
function mPut(k,sd,cx,cy,r0=3,r=14){const s=spot(k,cx|0,cy|0,1,r0,r);return s?mkB(k,sd,s[0],s[1],1):null}
function mWave(sd,list,x,y,tx,ty){const L=[];for(const[k,n]of list)for(let i=0;i<n;i++){const f=freeNear(x+Math.random()*4-2,y+Math.random()*4-2);const u=mkU(k,sd,f[0]+.5,f[1]+.5);if(tx!=null){const g=freeNear(tx+Math.random()*4-2,ty+Math.random()*4-2);order(u,{t:'amove',x:g[0]+.5,y:g[1]+.5})}L.push(u.id)}recount();return L}
function mClear(x,y){const r=resAt[idx(x,y)];if(r){G.res.splice(G.res.indexOf(r),1);resAt[idx(x,y)]=null;blk[idx(x,y)]=0}}
function mRing(sd,x0,y0,x1,y1,gates){const cx=(x0+x1)>>1,cy=(y0+y1)>>1,G_=[];const wall=(x,y)=>{if(!inb(x,y)||G.ter[idx(x,y)]>=4)return;mClear(x,y);if(!blk[idx(x,y)]&&!bldAt[idx(x,y)])mkB('wall',sd,x,y,1)};
 for(const g of gates){let x,y,or,sh;if(g==='x0'){x=x0;y=cy;or='y';sh=-.5}if(g==='x1'){x=x1;y=cy;or='y';sh=-.5}if(g==='y0'){x=cx;y=y0;or='x';sh=-.5}if(g==='y1'){x=cx;y=y1;or='x';sh=-.5}for(let j=0;j<2;j++)for(let i=0;i<2;i++)if(inb(x+i,y+j))mClear(x+i,y+j);if(placeOk('gate',x,y,1)){const b=mkB('gate',sd,x,y,1);b.or=or;b.sh=sh}}
 for(let x=x0;x<=x1;x++){wall(x,y0);wall(x,y1)}for(let y=y0;y<=y1;y++){wall(x0,y);wall(x1,y)}}
function mTC(sd,vil,age,res){const p=G.pl[sd],x=p.hx-2,y=p.hy-2;Object.assign(p,res);p.age=age;const b=mkB('tc',sd,x,y,1);for(let i=0;i<vil;i++)mkU('vil',sd,x+.5+(i%5)*.9,y+4.7+(i/5|0)*.8);return b}
const hero=(sd,x,y,nom)=>{const f=freeNear(x,y),u=mkU('her',sd,f[0]+.5,f[1]+.5);const k=Object.keys(HER).find(k=>HER[k].f===u.f&&(nom===HER[k].n||nom==='Villagra'&&k==='vil'))||(u.f==='m'?'cau':'val');return setH(u,k,nom)};
const alive=id=>ents.has(id), nU=sd=>units.filter(u=>u.sd===sd).length, dn=(k,sd=0)=>blds.some(b=>b.sd===sd&&b.k===k&&b.pr>=1);
const mTxt=t=>evt('say',t);
const once=(k,t,f)=>{if(!G.ms[k]&&G.time>=t){G.ms[k]=1;f()}};
const MIS=[
{n:'El fuerte de Penco',nom:'Valdivia',y:'Marzo de 1550',fac:'e',o:{fac:'e',map:'valle',dif:'facil',seed:4110},
 brief:'Pedro de Valdivia levanta un fuerte junto a la bahía de Penco. El toqui Ainavillo reúne a sus guerreros para expulsarlo. Prepara la defensa antes de que lleguen.',
 fin:'El fuerte resistió. El 5 de octubre de 1550 se fundó allí la ciudad de Concepción. Entre los sirvientes de Valdivia había un joven mapuche que observaba todo: Lautaro.',
 setup(){mTC(0,8,2,{wood:520,food:420,gold:260,stone:420});G.pl[1].age=2;G.ai.off=1;const[x,y]=hm(0);G.ms.h=hero(0,x+3,y+3.5,'Valdivia').id;mPut('house',0,x,y,5);mPut('house',0,x,y,5);mWave(0,[['inf',3],['arc',2]],x+3,y+5)},
 obj:[['Construye un cuartel',()=>dn('bar')],['Levanta una torre',()=>dn('tow')],['Rechaza los tres asaltos',()=>G.ms.w3&&nU(1)===0]],
 lose:()=>!dn('tc')?'Perdiste la plaza mayor.':0,
 tick(){const[x,y]=hm(0),[a,b]=hm(1);once('a1',6,()=>mTxt('Exploradores: Ainavillo atacará en pocos minutos. Arrastra para trazar una muralla.'));once('w1',210,()=>{mWave(1,[['inf',4],['spe',1]],a,b,x,y);evt('wave');mTxt('¡Primer asalto!')});once('w2',360,()=>{mWave(1,[['inf',6],['spe',3],['arc',4]],a,b,x,y);evt('wave');mTxt('¡Segundo asalto!')});once('w3',520,()=>{mWave(1,[['inf',8],['spe',4],['arc',6],['uni',2]],a,b,x,y);evt('wave');mTxt('¡Ainavillo ataca con todo!')});mHunt(1,x,y)}},
{n:'Tucapel',nr:1,y:'Diciembre de 1553',fac:'m',o:{fac:'m',map:'bosque',dif:'facil',seed:5253},
 brief:'Lautaro sirvió a Valdivia y conoce cómo pelean los españoles. Ahora es toqui. Tomará el fuerte de Tucapel, y allí esperará a su antiguo señor.',
 fin:'Valdivia murió en Tucapel. Lautaro venció atacando con escuadrones frescos, uno tras otro, hasta agotar a la caballería.',
 setup(){const[x,y]=hm(0),[a,b]=hm(1);G.ai.off=1;G.pl[0].age=G.pl[1].age=3;G.pl[1].cap=99;for(let j=b-9;j<b+10;j++)for(let i=a-9;i<a+10;i++)if(inb(i,j))mClear(i,j);
  G.ms.h=hero(0,x,y,'Lautaro').id;mWave(0,[['inf',9],['spe',5],['arc',6],['sie',2],['mon',1]],x+1,y+2);
  G.ms.b=mPut('bar',1,a,b,0,5).id;G.ms.t=[mPut('tow',1,a-4,b+4,0,4).id,mPut('tow',1,a+4,b-3,0,4).id];mPut('house',1,a,b,2,6);mPut('sta',1,a,b,2,7);mRing(1,a-8,b-8,Math.min(78,a+8),b+8,['x0','y1']);mWave(1,[['inf',6],['arc',4]],a-1,b+5)},
 obj:[['Destruye el cuartel y las torres del fuerte',()=>!alive(G.ms.b)&&!G.ms.t.some(alive)],['Derrota a Valdivia',()=>G.ms.v&&!alive(G.ms.v)]],
 lose:()=>!alive(G.ms.h)?'Lautaro cayó en combate.':0,
 tick(){const M=G.ms;once('a1',5,()=>mTxt('Los arietes abren las murallas. Protégelos de los ballesteros.'));if(!M.toma&&!alive(M.b)&&!M.t.some(alive)){M.toma=G.time;mTxt('El fuerte es tuyo. Valdivia viene en camino: prepárate.')}
  const h=ents.get(M.h);if(M.toma&&!M.v&&G.time>M.toma+45&&h){const e=freeNear(40,40,20);const v=hero(1,e[0],e[1],'Valdivia');M.v=v.id;order(v,{t:'amove',x:h.x,y:h.y});mWave(1,[['cav',6],['inf',5],['uni',3]],e[0],e[1],h.x,h.y);evt('wave');mTxt('¡Valdivia ataca con su caballería!')}
  if(M.v&&h&&(M.fr=(M.fr||0)+1)%45===0&&M.fr<230){mWave(0,[['spe',3],['inf',2]],hm(1)[0]-12,hm(1)[1]+6,h.x,h.y);mTxt('Llega un escuadrón fresco')}if(M.v&&h)mHunt(1,h.x,h.y)}},
{n:'La cuesta de Marihueñu',nom:'Lautaro',y:'Febrero de 1554',fac:'m',o:{fac:'m',map:'bosque',dif:'facil',seed:9041},
 brief:'Francisco de Villagra marcha al sur con cañones para vengar a Valdivia. Lautaro elige el terreno: la cuesta de Marihueñu.',
 fin:'Villagra perdió la batalla y sus cañones. En Concepción cundió el miedo y los vecinos abandonaron la ciudad.',
 setup(){mTC(0,10,2,{wood:600,food:600,gold:350,stone:300});G.pl[1].age=3;G.ai.off=1;const[x,y]=hm(0);G.ms.h=hero(0,x+3,y-3,'Lautaro').id;for(const k of['bar','house','house','sta'])mPut(k,0,x,y,5);mWave(0,[['inf',4],['spe',4],['arc',4]],x+4,y-4)},
 obj:[['Resiste la vanguardia',()=>G.ms.w2&&G.time>330],['Destruye los tres cañones',()=>G.ms.c&&!G.ms.c.some(alive)],['Vence al resto de la columna',()=>G.ms.c&&nU(1)===0]],
 lose:()=>!dn('tc')?'Perdiste la gran ruka.':0,
 tick(){const M=G.ms,[x,y]=hm(0),[a,b]=hm(1);once('a1',5,()=>mTxt('Villagra trae cañones. Los jinetes son lo mejor contra ellos.'));once('w1',170,()=>{mWave(1,[['cav',5]],a,b,x,y);evt('wave');mTxt('La caballería de Villagra se adelanta')});once('w2',300,()=>{mWave(1,[['inf',7],['arc',5]],a,b,x,y);evt('wave')});once('w3',450,()=>{M.c=mWave(1,[['sie',3]],a,b,x,y);mWave(1,[['uni',5],['spe',4],['cav',3]],a,b,x,y);hero(1,a,b,'Francisco de Villagra');evt('wave');mTxt('¡Villagra llega con los cañones! Destrúyelos.')});mHunt(1,x,y)}},
{n:'La caída de Concepción',nom:'Lautaro',y:'1554',fac:'m',o:{fac:'m',map:'rio',dif:'facil',seed:1554,dm:{vil:11,army:15,w0:5,grow:1,wave:420}},
 brief:'Tras Marihueñu, el camino a Concepción queda abierto. La ciudad tiene murallas, torres y un fuerte. Lleva arietes: sin ellos no caerá.',
 fin:'Concepción fue saqueada y destruida. Los españoles la reconstruyeron y Lautaro volvió a tomarla.',
 setup(){mTC(0,12,2,{wood:700,food:700,gold:400,stone:300});const[x,y]=hm(0),[a,b]=hm(1);G.ms.h=hero(0,x+3,y-3,'Lautaro').id;for(const k of['bar','house','house','smi'])mPut(k,0,x,y,5);mWave(0,[['inf',5],['spe',3],['arc',4]],x+4,y-4);
  G.ms.tc=mTC(1,9,3,{wood:500,food:500,gold:400,stone:200}).id;for(const k of['house','house','house','bar','tem','mill'])mPut(k,1,a,b,4,9);G.ms.cas=(mPut('cas',1,a-6,b+5,0,6)||mPut('cas',1,a,b,4,12)).id;mPut('tow',1,a-8,b,0,6);mRing(1,Math.max(1,a-12),Math.max(1,b-11),Math.min(78,a+12),Math.min(78,b+12),['x0','y1']);mWave(1,[['inf',3],['arc',3]],a-4,b+4);G.ai.next=660},
 obj:[['Avanza a la Edad de la Guerra',()=>G.pl[0].age>2],['Derriba el fuerte',()=>!alive(G.ms.cas)],['Derriba la plaza mayor',()=>!alive(G.ms.tc)]],
 lose:()=>!dn('tc')&&nU(0)<4?'Tu pueblo fue vencido.':0,
 tick(){once('a1',5,()=>mTxt('Fortalece tu pueblo primero. Al llegar a la tercera edad recibirás arietes.'));if(!G.ms.ar&&G.pl[0].age>2&&dn('tc')){G.ms.ar=1;const[x,y]=hm(0);mWave(0,[['sie',3],['uni',2]],x+5,y-4);mTxt('Llegan tres arietes. Protégelos y úsalos contra la puerta, las murallas y el fuerte.')}if(G.ms.ar&&dn('tc')&&!units.some(u=>u.sd===0&&u.k==='sie')){if(!G.ms.rt)G.ms.rt=G.time+75;else if(G.time>G.ms.rt){G.ms.rt=0;const[x,y]=hm(0);mWave(0,[['sie',2]],x+5,y-4);mTxt('Tu gente terminó dos arietes más')}}}},
{n:'Mataquito',nr:1,cd:480,ct:'Faltan',y:'Abril de 1557',fac:'m',o:{fac:'m',map:'valle',dif:'normal',seed:1557,t0:DAY*.84},
 brief:'Lautaro acampa junto al río Mataquito. Antes del amanecer, los españoles bajan de los cerros. No hay tiempo para huir: resiste.',
 fin:'Lautaro murió en Mataquito, con poco más de veinte años. La guerra no terminó con él: el pueblo mapuche mantuvo su independencia al sur del Biobío por generaciones.',
 setup(){mTC(0,9,3,{wood:500,food:500,gold:350,stone:250});G.pl[1].age=3;G.ai.off=1;const[x,y]=hm(0);G.ms.h=hero(0,x+3,y+3,'Lautaro').id;for(const k of['bar','house','house','house'])mPut(k,0,x,y,4,9);mPut('tow',0,x+6,y-6,0,5);mPut('tow',0,x-6,y+5,0,5);mRing(0,Math.max(1,x-10),y-10,x+11,Math.min(78,y+11),['x1','y0']);mWave(0,[['inf',4],['spe',4],['arc',5],['uni',2],['mon',1]],x+3,y+4)},
 obj:[['Defiende la gran ruka durante 8 minutos',()=>G.time>=480&&dn('tc')]],
 lose:()=>!dn('tc')?'El campamento cayó.':0,
 tick(){const M=G.ms,[x,y]=hm(0),P=[[x+24,y-8],[x+12,y-26],[x+26,y-24]];once('a1',4,()=>mTxt('¡Ataque sorpresa! Refuerza las puertas.'));if(!M.hd&&!alive(M.h)){M.hd=1;mTxt('Lautaro ha caído. ¡Resistan por él!')}
  M.n??=0;if(G.time<465&&G.time>22+M.n*62){const p=P[M.n%3].map(v=>Math.max(3,Math.min(76,v))),n=M.n++;mWave(1,[['inf',2+(n*.8|0)],['arc',1+(n>>1)],['cav',n%2?2:0],['uni',n>3?1:0],['sie',n>1&&n%2===0?1:0]],p[0],p[1],x,y);evt('wave')}mHunt(1,x,y)}},
{n:'Millarapue',p:2,nom:'Caupolicán',y:'Noviembre de 1557',fac:'m',o:{fac:'m',map:'bosque',dif:'facil',seed:3011,t0:DAY*.9},
 brief:'García Hurtado de Mendoza avanza por Arauco con cañones y arcabuces. Galvarino, a quien mandó mutilar, vuelve junto al toqui Caupolicán. Al amanecer caerán sobre su campamento.',
 fin:'En la historia real la emboscada fue descubierta y Galvarino murió. Su valor quedó en la memoria de los dos bandos.',
 setup(){mTC(0,11,3,{wood:650,food:700,gold:450,stone:250});const[x,y]=hm(0),[a,b]=hm(1);G.pl[1].age=3;G.ai.off=1;G.ms.h=hero(0,x+3,y-3,'Caupolicán').id;hero(0,x+4,y-2,'Galvarino');for(const k of['bar','house','house','sta','smi'])mPut(k,0,x,y,5);mWave(0,[['inf',6],['spe',5],['arc',4]],x+4,y-4);
  G.ms.c=mWave(1,[['sie',3]],a-3,b+4);G.ms.g=hero(1,a,b+3,'Hurtado de Mendoza').id;mPut('tow',1,a-5,b+3,0,5);mPut('house',1,a,b,0,6);mPut('house',1,a,b,2,7);mPut('bar',1,a,b,0,6);mWave(1,[['uni',6],['spe',4],['cav',4],['inf',4]],a-2,b+3)},
 obj:[['Destruye los tres cañones',()=>!G.ms.c.some(alive)],['Derrota a Hurtado de Mendoza',()=>!alive(G.ms.g)]],
 lose:()=>!dn('tc')?'Perdiste la gran ruka.':0,
 tick(){const[x,y]=hm(0),[a,b]=hm(1);once('a1',5,()=>mTxt('Junta fuerzas antes de atacar. De noche te verán desde menos lejos.'));once('w1',260,()=>{mWave(1,[['cav',4],['inf',3]],a,b,x,y);evt('wave')});once('w2',480,()=>{mWave(1,[['cav',4],['uni',3],['spe',3]],a,b,x,y);evt('wave')})}},
{n:'El fuerte de Cañete',p:2,nom:'Alonso de Reinoso',y:'1558',fac:'e',o:{fac:'e',map:'bosque',dif:'facil',seed:1558},
 brief:'Caupolicán quiere tomar el fuerte de Cañete. Un yanacona llamado Andresillo le promete las puertas abiertas, pero ya avisó a los españoles. Prepara la defensa.',
 fin:'La trampa funcionó. Poco después Caupolicán fue capturado y ejecutado en Cañete. Su figura inspiró La Araucana, de Alonso de Ercilla.',
 setup(){mTC(0,10,3,{wood:600,food:600,gold:450,stone:450});G.pl[1].age=3;G.ai.off=1;const[x,y]=hm(0);G.ms.h=hero(0,x+3,y+3,'Alonso de Reinoso').id;for(const k of['bar','house','house','arc'])mPut(k,0,x,y,4,9);mPut('tow',0,x+6,y-6,0,5);mRing(0,Math.max(1,x-11),y-11,x+11,Math.min(78,y+11),['x1','y0']);mWave(0,[['inf',4],['spe',3],['arc',4],['uni',3]],x+3,y+3)},
 obj:[['Resiste cuatro asaltos',()=>G.ms.w4],['Derrota a Caupolicán',()=>G.ms.v&&!alive(G.ms.v)]],
 lose:()=>!dn('tc')?'Cañete cayó.':0,
 tick(){const M=G.ms,[x,y]=hm(0),[a,b]=hm(1),W=(k,t,l,m)=>once(k,t,()=>{mWave(1,l,a,b,x,y);evt('wave');mTxt(m)});once('a1',5,()=>mTxt('Cierra los pasos y pon arcabuceros detrás de la muralla.'));W('w1',150,[['inf',6],['spe',3]],'¡Primer asalto!');W('w2',270,[['inf',6],['arc',5],['cav',3]],'¡Segundo asalto!');W('w3',390,[['inf',7],['spe',4],['sie',2]],'¡Traen arietes!');once('w4',520,()=>{M.v=hero(1,a,b,'Caupolicán').id;order(ents.get(M.v),{t:'amove',x,y:y});mWave(1,[['inf',8],['uni',3],['cav',4],['sie',1]],a,b,x,y);evt('wave');mTxt('¡Caupolicán encabeza el ataque!')});mHunt(1,x,y)}},
{n:'El pucará de Quiapo',p:2,nom:'Lemucaguin',y:'Diciembre de 1558',fac:'m',o:{fac:'m',map:'valle',dif:'normal',seed:1312},
 brief:'Tras la muerte de Caupolicán, los guerreros se fortifican en Quiapo para cerrar el paso a Hurtado de Mendoza. Vienen cañones: los muros no aguantarán para siempre.',
 fin:'En la historia real el pucará cayó tras una dura batalla. Pero la resistencia no terminó: siguió por generaciones.',
 setup(){mTC(0,10,3,{wood:700,food:600,gold:400,stone:350});G.pl[1].age=3;G.ai.off=1;const[x,y]=hm(0);G.ms.h=hero(0,x+3,y+3,'Lemucaguin').id;for(const k of['bar','house','house','arc','sta'])mPut(k,0,x,y,4,9);mPut('tow',0,x+6,y-6,0,5);mPut('tow',0,x+7,y+3,0,5);mRing(0,Math.max(1,x-11),y-11,x+11,Math.min(78,y+11),['x1','y0']);mWave(0,[['inf',5],['spe',4],['arc',6],['cav',5]],x+3,y+3)},
 obj:[['Destruye seis cañones',()=>(G.ms.cn||[]).length>=6&&!G.ms.cn.some(alive)],['Defiende la gran ruka',()=>(G.ms.cn||[]).length>=6&&!G.ms.cn.some(alive)&&dn('tc')]],
 lose:()=>!dn('tc')?'El pucará cayó.':0,
 tick(){const M=G.ms,[x,y]=hm(0),[a,b]=hm(1);M.cn??=[];once('a1',5,()=>mTxt('Sal con jinetes a cazar los cañones antes de que abran los muros.'));[[140,1,4,2],[270,2,5,3],[420,1,6,4],[540,2,7,4]].forEach(([t,c,i,u],n)=>once('w'+n,t,()=>{M.cn.push(...mWave(1,[['sie',c]],a,b,x,y));mWave(1,[['inf',i],['arc',i-2],['uni',u-1]],a,b,x,y);evt('wave');mTxt(c>1?'¡Vienen dos cañones!':'¡Viene un cañón!')}));mHunt(1,x,y)}},
{n:'Curalaba',p:2,nr:1,cd:330,ct:'Amanece en',y:'23 de diciembre de 1598',fac:'m',o:{fac:'m',map:'bosque',dif:'facil',seed:2312,t0:DAY*.68},
 brief:'El gobernador Martín García Óñez de Loyola acampa en Curalaba sin poner defensas. Pelantaro lo ha seguido en silencio. Ataca antes de que amanezca.',
 fin:'El gobernador murió en Curalaba. En los años siguientes cayeron siete ciudades al sur del Biobío, y ese río quedó como frontera.',
 setup(){const[x,y]=hm(0),[a,b]=hm(1);G.ai.off=1;G.pl[0].age=G.pl[1].age=3;G.ms.h=hero(0,x,y,'Pelantaro').id;G.ms.h2=hero(0,x+2,y+1,'Anganamón').id;mWave(0,[['cav',9],['inf',8],['spe',4],['arc',6]],x+1,y+2);G.ms.g=hero(1,a,b,'Óñez de Loyola').id;for(let i=0;i<4;i++)mPut('house',1,a,b,1,8);mWave(1,[['inf',5],['uni',3]],a-4,b+3);mWave(1,[['spe',3],['arc',4]],a+4,b-4);mWave(1,[['cav',3]],a+3,b+5);mWave(1,[['mon',1]],a,b+1);for(const u of units)if(u.sd===1)u.slp=1},
 obj:[['Vence al gobernador Óñez de Loyola',()=>!alive(G.ms.g)],['Derrota a toda su escolta',()=>nU(1)===0]],
 lose:()=>!alive(G.ms.h)&&!alive(G.ms.h2)?'Pelantaro y Anganamón cayeron.':G.time>330?'Amaneció y la columna escapó hacia Angol.':0,
 tick(){once('a1',4,()=>mTxt('Duermen sin guardia. Ataca por un costado: despiertan de a poco.'));once('a2',240,()=>mTxt('Queda poco para el amanecer'))}},
{n:'Drake en la isla Mocha',lib:1,nr:1,im:'ing',y:'Noviembre de 1578',fac:'e',o:{fac:'e',pu:'ing',pu1:'laf',map:'lago',dif:'facil',seed:1578},
 brief:'El corsario inglés Francis Drake llega a la isla Mocha en busca de agua y alimentos. Los mapuches de la isla no confían en los extraños. Reúne provisiones y vuelve al muelle.',
 fin:'En la historia real, los isleños rechazaron el desembarco: Drake perdió a dos hombres y una flecha lo hirió en la cara. Siguió al norte y en diciembre saqueó Valparaíso.',
 setup(){const[x,y]=hm(0);Object.assign(G.pl[0],{wood:120,food:80,gold:120,stone:0});G.pl[0].age=G.pl[1].age=2;G.ai.off=1;const d=mPut('dock',0,x,y,0,40);G.ms.d=d.id;const f=freeNear(d.x+(x>d.x?5:-3),d.y+(y>d.y?5:-3));for(const k of['mill','camp','house'])mPut(k,0,f[0],f[1],1,9);G.ms.h=hero(0,f[0],f[1],'Francis Drake').id;mWave(0,[['vil',9],['lon',7],['inf',6]],f[0],f[1]);G.ms.f=[f[0],f[1]]},
 obj:[['Reúne 500 de comida',()=>G.pl[0].food>=500],['Reúne 450 de madera',()=>G.pl[0].wood>=450],['Lleva a Drake de vuelta al muelle',()=>{const h=ents.get(G.ms.h),d=ents.get(G.ms.d);return G.ms.ok[0]&&G.ms.ok[1]&&h&&d&&eDist(h,d)<2.2&&G.time>60}]],
 lose:()=>!alive(G.ms.h)?'Drake cayó en la isla.':!alive(G.ms.d)?'Perdiste el muelle: no hay cómo volver al barco.':!units.some(u=>u.sd===0&&u.k==='vil')&&!(G.ms.ok||[])[1]?'Sin tripulantes no hay provisiones.':0,
 tick(){const M=G.ms,[x,y]=M.f,h=ents.get(M.h),E=()=>{const a=Math.random()*6.28;return[Math.max(4,Math.min(75,x+Math.cos(a)*20)),Math.max(4,Math.min(75,y+Math.sin(a)*20))]};once('a1',4,()=>mTxt('Manda a tu gente por bayas y madera. Los arqueros vigilan.'));M.n??=0;if(G.time>85+M.n*80&&M.n<9){const[a,b]=E(),n=M.n++;mWave(1,[['inf',2+(n>>1)],['hon',1+(n*.5|0)],['spe',n>>2]],a,b,x,y);evt('wave');const d=ents.get(M.d);if(d&&n>0&&n<6&&n%2){mWave(0,[['inf',2],['lon',2]],d.x+1,d.y+1,x,y);mTxt('Llegan más marineros del barco')}if(!n)mTxt('Los isleños creen que son españoles y atacan')}
  if(M.ok&&M.ok[0]&&M.ok[1]&&!M.em){M.em=1;const[a,b]=E();mWave(1,[['inf',6],['hon',4],['spe',3]],a,b,x,y);evt('wave');mTxt('¡Emboscada! Lleva a Drake al muelle')}mHunt(1,h?h.x:x,h?h.y:y)}},
{n:'Janequeo en Puchunqui',lib:1,nom:'Janequeo',im:'peh',y:'1587',fac:'m',o:{fac:'m',pu:'peh',map:'bosque',dif:'facil',seed:1587},
 brief:'El lonco Huepotaén fue ejecutado por orden del gobernador Alonso de Sotomayor. Janequeo, su esposa, toma el mando de mapuches y pehuenches. Ante ella está el fuerte de Puchunqui.',
 fin:'Según las crónicas, el comandante Aranda murió en aquel ataque y Janequeo siguió la guerra hasta 1590. Las crónicas la recuerdan como una mujer al mando de un ejército.',
 setup(){mTC(0,11,3,{wood:650,food:700,gold:500,stone:250});const[x,y]=hm(0),[a,b]=hm(1);G.pl[1].age=3;G.ai.off=1;G.ms.h=hero(0,x+3,y-3,'Janequeo').id;for(const k of['bar','house','house','sta','smi'])mPut(k,0,x,y,5);mWave(0,[['jpe',5],['inf',5],['spe',4],['cav',4],['sie',2]],x+4,y-4);
  for(let j=b-10;j<b+11;j++)for(let i=a-10;i<a+11;i++)if(inb(i,j))mClear(i,j);G.ms.c=(mPut('cas',1,a,b,0,5)||mPut('bar',1,a,b,0,8)).id;mPut('tow',1,a-6,b+5,0,4);mPut('tow',1,a+5,b-6,0,4);mPut('house',1,a,b,3,8);mPut('bar',1,a,b,3,8);mRing(1,Math.max(1,a-10),Math.max(1,b-9),Math.min(78,a+9),Math.min(78,b+9),['x0','y1']);G.ms.g=hero(1,a-3,b+3,'Aranda').id;mWave(1,[['inf',8],['arc',6],['uni',5],['spe',4],['cav',3]],a-3,b+4)},
 obj:[['Derriba el fuerte',()=>!alive(G.ms.c)],['Derrota al comandante Aranda',()=>!alive(G.ms.g)]],
 lose:()=>!dn('tc')?'Perdiste la gran ruka.':0,
 tick(){const M=G.ms,[x,y]=hm(0),[a,b]=hm(1);once('a1',5,()=>mTxt('Tus jinetes pehuenches disparan al galope. Usa el grito de Janequeo al atacar.'));once('w1',240,()=>{mWave(1,[['cav',4],['inf',3]],a-13,b+5,x,y);evt('wave')});once('w2',430,()=>{mWave(1,[['cav',4],['uni',3],['spe',3]],a-13,b+5,x,y);evt('wave')});if(G.time>200&&dn('tc')&&!alive(M.c)===false&&!units.some(u=>u.sd===0&&u.k==='sie')){if(!M.rt)M.rt=G.time+70;else if(G.time>M.rt){M.rt=0;mWave(0,[['sie',2]],x+5,y-4);mTxt('Tu gente terminó dos arietes más')}}}}];
// los atacantes ociosos vuelven a buscar el objetivo
function mHunt(sd,x,y){if((G.ms.hn=(G.ms.hn||0)+1)%4)return;for(const u of units)if(u.sd===sd&&u.o.t==='idle'&&G.time>20){const f=freeNear(x+Math.random()*4-2,y+Math.random()*4-2);order(u,{t:'amove',x:f[0]+.5,y:f[1]+.5})}}
let misA=0;function misTick(dt){if((misA-=dt)>0)return;misA=1;const m=MIS[G.o.mis],M=G.ms;
 if(!m.nr&&!alive(M.h)){const nom=m.nom;if(!M.rv){M.rv=G.time+50;mTxt(nom+' cayó herido. Volverá a tu centro en 50 segundos.')}else if(G.time>M.rv&&dn('tc')){const t=blds.find(b=>b.sd===0&&b.k==='tc');M.h=hero(0,t.x+4.5,t.y+4.5,nom).id;M.rv=0;recount();mTxt(nom+' ha vuelto al combate')}}
 m.tick&&m.tick()}
function misJudge(){const m=MIS[G.o.mis],l=m.lose();G.ms.ok??=[];m.obj.forEach((o,i)=>{if(!G.ms.ok[i]&&o[1]()){G.ms.ok[i]=1;evt('obj',o[0])}});if(l){G.over='lose';G.why=l;evt('over','lose')}else if(m.obj.every((o,i)=>G.ms.ok[i])){G.over='win';evt('over','win')}}

// ===== Las siete ciudades, 1599-1602 (los números 11 y 12 son de Mi pueblo) =====
MIS[13]={n:'La noche de Valdivia',nr:1,ante:8,cd:480,ct:'Amanece en',y:'Noviembre de 1599',fac:'m',o:{fac:'m',map:'rio',dif:'facil',seed:1599,t0:DAY*.66},
 brief:'Un año después de Curalaba, Pelantaro cruza en silencio hasta Valdivia, la ciudad del río. Los vecinos duermen confiados en sus casas. Entra de noche y quema la ciudad antes de que amanezca.',
 fin:'Valdivia fue tomada e incendiada en una sola noche. Los que escaparon lo hicieron en los barcos anclados en el río. Era la segunda de las siete ciudades en caer.',
 setup(){const[x,y]=hm(0),[a,b]=hm(1),M=G.ms;G.ai.off=1;G.pl[0].age=G.pl[1].age=3;G.pl[1].cap=150;for(let j=b-13;j<b+14;j++)for(let i=a-13;i<a+14;i++)if(inb(i,j))mClear(i,j);
  M.h=hero(0,x,y,'Pelantaro').id;hero(0,x+2,y+1,'Anganamón');mWave(0,[['cav',8],['inf',9],['spe',5],['arc',7],['sie',2],['mon',1]],x+2,y+2);
  M.tc=mTC(1,0,3,{}).id;M.c=[];for(let i=0;i<8;i++){const h=mPut('house',1,a,b,4,12);h&&M.c.push(h.id)}for(const k of['tem','mar','bar'])mPut(k,1,a,b,4,12);mPut('tow',1,a-8,b+7,0,5);mPut('tow',1,a+7,b-8,0,5);
  M.g=hero(1,a+1,b+4,'Gómez Romero').id;mWave(1,[['inf',6],['spe',4]],a-7,b+6);mWave(1,[['arc',6],['uni',3]],a+6,b-6);mWave(1,[['inf',6],['cav',4]],a-6,b-7);mWave(1,[['uni',4],['spe',3],['mon',1]],a+4,b+7);for(const u of units)if(u.sd===1)u.slp=1},
 obj:[['Quema seis casas',()=>G.ms.c.filter(alive).length<=Math.max(0,G.ms.c.length-6)],['Derriba la plaza mayor',()=>!alive(G.ms.tc)]],
 lose:()=>!units.some(u=>u.sd===0)?'Tu ejército cayó.':G.time>480?'Amaneció y llegaron refuerzos por el río.':0,
 tick(){const M=G.ms,[a,b]=hm(1);once('a1',4,()=>mTxt('La ciudad duerme. Entra por un costado y despertarán de a poco.'));once('a2',360,()=>mTxt('Quedan dos minutos para el amanecer'));
  once('w1',110,()=>{mWave(1,[['inf',6],['arc',4]],a+4,b+9,a,b);mTxt('¡Tocan las campanas! Los marineros bajan de los barcos')});once('w2',230,()=>{mWave(1,[['inf',5],['uni',4],['cav',3]],a+4,b+9,a,b);evt('wave')})}};
MIS[14]={n:'El hambre de La Imperial',nom:'Pelantaro',ante:13,y:'Abril de 1600',fac:'m',o:{fac:'m',map:'bosque',dif:'facil',seed:1600},
 brief:'La Imperial tiene muros y mucha gente armada. De frente costaría demasiada sangre. Pelantaro prefiere el hambre: quema los trigales y los molinos que están fuera de la muralla, y la ciudad se irá debilitando.',
 fin:'Tras meses de cerco y hambre, los españoles abandonaron La Imperial en abril de 1600. La ciudad quedó vacía por casi tres siglos.',
 setup(){mTC(0,11,3,{wood:700,food:700,gold:500,stone:250});const[x,y]=hm(0),[a,b]=hm(1),M=G.ms;G.pl[1].age=3;G.pl[1].cap=150;G.ai.off=1;M.h=hero(0,x+3,y-3,'Pelantaro').id;for(const k of['bar','house','house','sta','smi'])mPut(k,0,x,y,5);mWave(0,[['cav',7],['inf',5],['spe',4],['arc',4]],x+4,y-4);
  for(let j=b-17;j<b+18;j++)for(let i=a-19;i<a+18;i++)if(inb(i,j)&&Math.hypot(i-a,j-b)<18)mClear(i,j);
  M.tc=mTC(1,0,3,{}).id;for(const k of['house','house','house','tem'])mPut(k,1,a,b,4,8);M.cas=(mPut('cas',1,a-5,b+4,0,4)||mPut('bar',1,a,b,3,8)).id;mPut('tow',1,a-7,b-5,0,3);mPut('tow',1,a+5,b+6,0,3);mRing(1,Math.max(1,a-10),Math.max(1,b-10),Math.min(78,a+10),Math.min(78,b+10),['x0','y1']);
  M.f=[];for(const[k,dx,dy]of[['farm',-15,-6],['farm',-15,4],['farm',-3,14],['farm',5,14],['mill',-15,0],['mill',1,14]]){const p=mPut(k,1,Math.max(3,Math.min(74,a+dx)),Math.max(3,Math.min(74,b+dy)),0,4);if(p){M.f.push(p.id);mWave(1,[['inf',k==='mill'?3:1]],p.x+1,p.y+3)}}
  mWave(1,[['inf',8],['arc',7],['uni',4],['spe',5]],a-3,b+3);hero(1,a+2,b+3,'Francisco Galdames');M.gn=[];for(const u of units)if(u.sd===1&&Math.hypot(u.x-a,u.y-b)<10){u.st='hold';M.gn.push(u.id)}},
 obj:[['Quema los trigales y molinos de afuera',()=>!G.ms.f.some(alive)],['Derriba el fuerte',()=>!alive(G.ms.cas)],['Derriba la plaza mayor',()=>!alive(G.ms.tc)]],
 lose:()=>!dn('tc')?'Perdiste la gran ruka.':0,
 tick(){const M=G.ms,[x,y]=hm(0),[a,b]=hm(1),q=M.f.filter(i=>!alive(i)).length;once('a1',5,()=>mTxt('No ataques la muralla todavía. Los jinetes queman rápido los trigales de afuera.'));if(q>(M.q||0)){M.q=q;mTxt(q<M.f.length?`La Imperial pierde comida: quedan ${M.f.length-q} por quemar`:'Sin comida, la guarnición se debilita minuto a minuto')}
  // hambre: cada diez segundos la guarnición pierde vida según lo quemado, hasta quedar en un 30 %
  if(q&&(M.hb=(M.hb||0)+1)%10===0)for(const id of M.gn){const u=ents.get(id);if(u&&u.hp>u.mhp*.3)u.hp=Math.max(u.mhp*.3,u.hp-u.mhp*.018*q)}
  once('w1',240,()=>{mWave(1,[['cav',5],['inf',3]],a-13,b+3,x,y);evt('wave')});once('w2',430,()=>{mWave(1,[['cav',4],['uni',3],['spe',3]],a-13,b+3,x,y);evt('wave')});
  if(q>=M.f.length&&!M.ar){M.ar=1;mWave(0,[['sie',3]],x+5,y-4);mTxt('Llegan tres arietes para abrir la muralla')}else if(M.ar&&dn('tc')&&!units.some(u=>u.sd===0&&u.k==='sie')){if(!M.rt)M.rt=G.time+70;else if(G.time>M.rt){M.rt=0;mWave(0,[['sie',2]],x+5,y-4);mTxt('Tu gente terminó dos arietes más')}}}};
MIS[15]={n:'El cerco de Villarrica',nom:'Pelantaro',ante:14,y:'1599 a febrero de 1602',fac:'m',o:{fac:'m',map:'lago',dif:'facil',seed:1602},
 brief:'Villarrica resiste desde hace casi tres años, junto al lago y al volcán. Los españoles del norte intentan socorrerla. Corta el paso a las columnas de auxilio y, cuando nadie más venga, toma el último fuerte.',
 fin:'Villarrica cayó el 7 de febrero de 1602, tras un cerco de casi tres años. Con las siete ciudades perdidas, el Biobío quedó como frontera.',
 setup(){mTC(0,12,3,{wood:800,food:800,gold:600,stone:350});const[x,y]=hm(0),[a,b]=hm(1),M=G.ms;G.pl[1].age=3;G.pl[1].cap=170;G.ai.off=1;M.h=hero(0,x+3,y-3,'Pelantaro').id;for(const k of['bar','house','house','house','sta','arc','smi'])mPut(k,0,x,y,5);mWave(0,[['cav',7],['inf',7],['spe',5],['arc',6],['uni',2]],x+4,y-4);
  for(let j=b-12;j<b+13;j++)for(let i=a-12;i<a+13;i++)if(inb(i,j))mClear(i,j);M.tc=mTC(1,0,3,{}).id;for(const k of['house','house','tem','bar'])mPut(k,1,a,b,4,8);M.cas=(mPut('cas',1,a-5,b+4,0,4)||mPut('cas',1,a,b,3,9)||mPut('bar',1,a,b,3,9)).id;mPut('tow',1,a-7,b-5,0,3);mPut('tow',1,a+5,b+6,0,3);mRing(1,Math.max(1,a-10),Math.max(1,b-10),Math.min(78,a+10),Math.min(78,b+10),['x0','y1']);
  mWave(1,[['inf',8],['arc',7],['uni',5],['spe',5]],a-3,b+3);hero(1,a+2,b+3,'Rodrigo de Bastidas');for(const u of units)if(u.sd===1)u.st='hold';M.det=0;M.col=[];M.n=0},
 obj:[['Detén tres columnas de auxilio',()=>G.ms.det>=3],['Derriba el fuerte',()=>!alive(G.ms.cas)],['Derriba la plaza mayor',()=>!alive(G.ms.tc)]],
 lose:()=>!dn('tc')?'Perdiste la gran ruka.':0,
 tick(){const M=G.ms,[x,y]=hm(0),[a,b]=hm(1);once('a1',5,()=>mTxt('La primera columna de auxilio saldrá en dos minutos y medio. Prepara a tu gente.'));
  const P=M.ps||(M.ps=llega(a,b,a+(x-a)*.5,b+(y-b)*.5)),pg=(p)=>{if(typeof pings!=='undefined')pings.push({x:p[0],y:p[1],t:0})},go=u=>{const k=u.pas?[a,b]:P,f=freeNear(k[0]+Math.random()*4-2,k[1]+Math.random()*4-2);order(u,{t:'amove',x:f[0]+.5,y:f[1]+.5})};
  once('a2',14,()=>{pg(P);mTxt('Todo auxilio cruza por el paso marcado en el mapa. Es el lugar para una emboscada.')});if(M.det<3&&(G.time|0)%9===0)pg(P);
  if(M.det<3&&!M.col.length&&G.time>(M.nx||150)){const n=M.n++,E=[[6,6],[73,6],[6,73],[73,73],[40,5],[40,74],[5,40],[74,40]].filter(q=>Math.hypot(q[0]-x,q[1]-y)>28&&Math.hypot(q[0]-P[0],q[1]-P[1])>20),q=E.length?E[n%E.length]:[40,40],e=llega(a,b,q[0],q[1]);M.col=mWave(1,[['cav',2+Math.min(3,n)],['inf',4+Math.min(4,n)],['uni',1+Math.min(3,n>>1)],['arc',2]],e[0],e[1]);M.col0=M.col.length;M.sal=G.time+30;for(const i of M.col)ents.get(i).st='hold';pg(e);evt('wave');mTxt('Se junta una columna de auxilio. Cruzará por el paso en menos de un minuto')}
  if(M.col.length){const L=M.col.map(i=>ents.get(i)).filter(Boolean);if(L.length<=M.col0*.25){M.det++;M.col=[];M.nx=G.time+90;for(const u of L){u.pas=1;u.st='agr';go(u)}mTxt(M.det<3?`Columna detenida. Van ${M.det} de 3`:'Nadie más vendrá a socorrerla. ¡Toma el fuerte!')}
   else if(G.time>M.sal){for(const u of L){if(u.st==='hold'){u.st='agr';go(u)}else if(!u.pas&&Math.hypot(u.x-P[0],u.y-P[1])<6){u.pas=1;go(u)}else if(u.o.t==='idle')go(u)}
    if(L.filter(u=>Math.hypot(u.x-a,u.y-b)<9).length>=L.length*.5){L.forEach((u,i)=>{if(i<4){u.st='hold';u.hp=u.mhp}else if(typeof rmU!=='undefined')rmU(u)});for(const q of blds)if(q.sd===1)q.hp=Math.min(q.mhp,q.hp+q.mhp*.2);M.col=[];M.nx=G.time+100;recount();mTxt('La columna entró a la ciudad con comida y refuerzos. Vendrá otra')}}}
  once('w1',330,()=>{mWave(1,[['cav',4],['inf',4]],a-13,b+3,x,y);evt('wave');mTxt('Los sitiados salen a buscar comida')});once('w2',620,()=>{mWave(1,[['cav',5],['uni',3],['spe',3]],a-13,b+3,x,y);evt('wave')});
  if(M.det>=3&&!M.ar){M.ar=1;mWave(0,[['sie',3],['uni',3]],x+5,y-4);mTxt('Llegan arietes y guerreros de élite')}else if(M.ar&&dn('tc')&&!units.some(u=>u.sd===0&&u.k==='sie')){if(!M.rt)M.rt=G.time+70;else if(G.time>M.rt){M.rt=0;mWave(0,[['sie',2]],x+5,y-4);mTxt('Tu gente terminó dos arietes más')}}}};

// ---- estrellas: una por ganar y dos desafíos propios de cada misión
const EB={per:n=>[`Pierde menos de ${n} unidades`,()=>G.pl[0].st.l<n],min:n=>[`Gana en menos de ${n} minutos`,()=>G.time<n*60],cen:()=>['Termina con tu centro casi intacto',()=>{const b=blds.find(b=>b.sd===0&&b.k==='tc');return!!b&&b.hp>=b.mhp*.75}],her:n=>[`Que ${n} siga en pie al final`,()=>alive(G.ms.h)]};
const EST={0:[EB.per(25),EB.cen()],1:[EB.per(10),EB.min(7)],2:[EB.per(45),EB.cen()],3:[EB.per(60),EB.min(15)],4:[EB.per(45),EB.her('Lautaro')],5:[EB.per(60),EB.min(13)],6:[EB.per(35),EB.cen()],7:[EB.per(45),EB.cen()],8:[EB.per(9),EB.min(2)],9:[EB.per(20),EB.min(12)],10:[EB.per(28),EB.min(7)],13:[EB.per(24),EB.min(4)],14:[EB.per(80),EB.min(20)],15:[EB.per(85),EB.min(18)]};
// ---- capítulos y lugares en el mapa (dibujo con el sur a la derecha)
const CAPS=[{n:'Lautaro',a:'1550-1557',m:[0,1,2,3,4]},{n:'De Caupolicán a Pelantaro',a:'1557-1598',m:[5,6,7,8]},{n:'Las siete ciudades',a:'1599-1602',m:[13,14,15]},{n:'Otras voces',a:'1578-1587',m:[9,10],lib:1}];
const LUG={0:['Penco',290,165],1:['Tucapel',622,288],2:['Marihueñu',485,148],3:['Concepción',352,300],4:['Mataquito',97,150],5:['Millarapue',400,172],6:['Cañete',602,292],7:['Quiapo',478,312],8:['Curalaba',668,150],9:['Isla Mocha',640,340],10:['Puchunqui',570,190],13:['Valdivia',868,292],14:['La Imperial',690,262],15:['Villarrica',786,158]};
