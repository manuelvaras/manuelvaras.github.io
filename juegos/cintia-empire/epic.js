// ===== Efectos épicos: héroes en pantalla, música de batalla, narrador, gritos, intro y crónica final =====
const hIc=h=>HER[h].f+'_'+(HER[h].sk||'her');
let cpX=[];try{cpX=JSON.parse(localStorage.getItem('arauco_campx')||'[]')}catch{}
function extOk(i){if(!cpX.includes(i)){cpX.push(i);try{localStorage.setItem('arauco_campx',JSON.stringify(cpX))}catch{}}}
// ---- música: la tranquila y la de guerra suenan a la vez y se cruzan según el combate
let gC_=null,gW=null,warN=null,warK=0,lidG=null,heat=0,warL=0,warT=-99,batT=-999,batOn=0,criT={},hotA=0;
function gCalm(){if(!gC_){gC_=AC.createGain();gW=AC.createGain();gW.gain.value=0;gC_.connect(gM);gW.connect(gM)}return gC_}
function warStop(){warK++;if(warN){try{warN.stop()}catch{}warN=null}warL=0;if(gC_){const t=AC.currentTime;gC_.gain.cancelScheduledValues(t);gC_.gain.setValueAtTime(1,t);gW.gain.cancelScheduledValues(t);gW.gain.setValueAtTime(0,t)}}
async function warGo(){if(!AC||warN||!run)return;const k=++warK,n='war_'+F();gCalm();warN={stop(){}};if(!buf[n])await getB(n);if(k!==warK)return;if(!buf[n]){warN=null;return}warN=AC.createBufferSource();warN.buffer=buf[n];warN.loop=true;warN.connect(gW);warN.start()}
function mezcla(){if(!AC||!gC_)return;const t=AC.currentTime,on=run&&!paused,q=on?warL:0,d=narT>performance.now()?.55:1;gC_.gain.setTargetAtTime((1-q)*d,t,q>.5?.5:1.6);gW.gain.setTargetAtTime(q*1.05*d,t,q>.5?.5:1.8);
 if(!lidG&&buf.lid){const s=AC.createBufferSource();s.buffer=buf.lid;s.loop=true;lidG=AC.createGain();lidG.gain.value=0;s.connect(lidG).connect(gS_);s.start()}if(lidG)lidG.gain.setTargetAtTime(on&&EPI?Math.min(.42,Math.max(0,hotA-5)*.022):0,t,.7)}
// ---- narrador
const NAR={h_lau:'Lautaro ha llegado al campo de batalla',h_cau:'Caupolicán ha llegado al campo de batalla',h_gal:'Galvarino ha llegado al campo de batalla',h_jan:'Janequeo ha llegado al campo de batalla',h_val:'Pedro de Valdivia ha llegado al campo de batalla',h_vil:'Francisco de Villagra ha llegado al campo de batalla',h_dra:'Francis Drake ha llegado al campo de batalla',
 hd:'Tu héroe ha caído',hk:'El héroe enemigo ha caído',fk:'Su fuerte ha caído',fl:'Tu fuerte ha caído',tk:'Su centro ha caído. La victoria está cerca',tl:'Tu centro ha caído. ¡Resiste!',wv0:'Una fuerza enemiga se acerca',wv1:'Suenan tambores de guerra. Prepárate',bt0:'Comienza la gran batalla',bt1:'La tierra tiembla bajo sus pasos',a2:'Comienza una nueva edad',a3:'Ha llegado la Edad de la Guerra',a4:'La Edad de la Gloria. Que la historia recuerde tu nombre',wo:'Tu maravilla se alza sobre la tierra. ¡Defiéndela!',wr:'El rival ha terminado una maravilla. ¡Derríbala!',vi:'La victoria es tuya. Esta batalla no será olvidada',de:'Has caído. Pero la tierra recuerda'};
let narT=0,narU={},narQ=null;
// p: importancia. Si hay una línea sonando, solo espera la más importante
function nar(n,p=1,rep=0){if(fast)return;const t=performance.now();if(rep&&t-(narU[n]||-1e9)<rep*1000)return;if(t<narT){if(!narQ||p>narQ[1])narQ=[n,p,t];return}narU[n]=t;narT=t+3900;voxN(n,1);const e=$('#nar');e.textContent=NAR[n];e.classList.remove('hide');e.style.animation='none';void e.offsetWidth;e.style.animation=''}
function narTick(){const t=performance.now();if(t>narT){if(narQ){const[n,p,q]=narQ;narQ=null;if(t-q<9000)return nar(n,p)}if(t>narT+1300)$('#nar').classList.add('hide')}}
// ---- gritos de guerra
const GR={m:'¡Marrichiweu!',e:'¡Santiago!',i:'¡Por San Jorge!'},flo=[];
function grita(sd,x,y,v=.8){const p=G.pl[sd],k=p.pu==='ing'?'i':p.f,t=performance.now();if(t-(criT[sd]||-1e9)<15000)return 0;criT[sd]=t;voxN('g_'+k,v);flo.push({x,y,s:GR[k],t:0,c:sd?'#ffb09c':'#ffe08a'});return 1}
function grito(L){const A_=L.filter(u=>u.k!=='vil'&&u.k!=='mon'&&!UN[u.k].civ&&!UN[u.k].sea);if(A_.length<8)return;let x=0,y=0;for(const u of A_){x+=u.x;y+=u.y}if(grita(0,x/A_.length,y/A_.length))voxT=performance.now()/1000+1}
// ---- calor del combate: cuántos soldados pelean ahora
function calor(dt){const T=G.time;let a=0,b=0,vx=0,vy=0,n=0,hot=0;for(const u of units){if(u.k==='vil'||UN[u.k].civ||!(u.sw||T-(u.ht??-99)<2.2))continue;u.sd?b++:a++;if(seeU(u)){n++;if(u.sd){vx+=u.x;vy+=u.y}const[X,Y]=t2s(u.x,u.y);if(X>-60&&X<W+60&&Y>-60&&Y<H+60)hot++}}
 hotA+=(hot-hotA)*.35;heat=n;const tot=a&&b?a+b:0;if(tot>(G.ct.bat||0)){G.ct.bat=tot;G.ct.batT=T|0}
 if(n>=9){warT=performance.now();if(!warN)warGo()}const want=n>=9||performance.now()-warT<7000&&warL>0?1:0;warL=want;mezcla();
 if(n>=22&&a>=8&&b>=8){if(!batOn){batOn=1;const t=performance.now();if(t-batT>150000){batT=t;nar(Math.random()<.5?'bt0':'bt1',2);const m=units.filter(u=>u.sd===1&&u.sw&&seeU(u)).length||1;setTimeout(()=>run&&G&&grita(1,vx/Math.max(1,b),vy/Math.max(1,b),.7),2600)}}}else if(n<5)batOn=0}
// ---- temblor de cámara y dibujo de más
let shk=0,shT=0,zi=0,epB=0,epN=0,epH=0;
function boom(x,y,a){if(!EPI||calm)return;const[X,Y]=t2s(x,y),d=Math.hypot((X-W/2)/W,(Y-H/2)/H);if(d>.95||!vis[idx(Math.max(0,Math.min(N-1,x|0)),Math.max(0,Math.min(N-1,y|0)))])return;shk=Math.min(1.25,Math.max(shk,a*(1.05-d)))}
function drawE(dt,now){if(!paused){if(EPI){epN-=dt;if(epN<0){epN=.09;let c=0;for(let i=0;i<6&&c<3;i++){const u=units[Math.random()*units.length|0];if(u&&u.pa&&!u.gar&&(u.k==='cav'||u.k==='jpe'||u.k==='her'&&!u.sp_)&&G.ter[idx(u.x|0,u.y|0)]<4&&seeU(u)){puff(u.x,u.y,.05,'dust',.75);c++}}}}
  if((epH-=dt)<0){epH=.4;calor(.4);narTick()}if(zi>0){zi-=dt;const q=Math.max(0,zi/2.4),e=q*q*(3-2*q);if(pt.size||vel[0]||vel[1])zi=0;else cam.z=ziT*(1-.42*e)}shk=Math.max(0,shk-dt*1.7)}
 const ox=cam.x,oy=cam.y;if(shk>.01&&!paused){const a=shk*shk*11/cam.z;cam.x+=Math.sin(now*.071)*a+Math.sin(now*.113)*a*.5;cam.y+=Math.cos(now*.083)*a*.7}draw(dt,now);cam.x=ox;cam.y=oy;
 if(flo.length){cx.setTransform(DPR,0,0,DPR,0,0);cx.textAlign='center';for(let i=flo.length-1;i>=0;i--){const f=flo[i];if(!paused)f.t+=dt;const q=f.t/2.4;if(q>=1){flo.splice(i,1);continue}const[X,Y]=t2s(f.x,f.y),s=Math.round((calm?26:20+Math.min(1,q*7)*8)*Math.max(.85,Math.min(1.2,cam.z)));cx.globalAlpha=q>.7?(1-q)/.3:1;cx.font=`700 ${s}px Almendra,serif`;const x=Math.max(130,Math.min(W-130,X)),y=Math.max(90,Math.min(H-150,Y-(62+q*26)*cam.z));cx.lineWidth=5;cx.strokeStyle='#1a0d04';cx.lineJoin='round';cx.strokeText(f.s,x,y);cx.fillStyle=f.c;cx.fillText(f.s,x,y)}cx.globalAlpha=1;cx.textAlign='start'}}
let ziT=1;
// flechas clavadas y edificios que se desploman (se dibuja sobre el suelo, antes de las unidades)
function epiSuelo(z,k,inV){for(let i=stuck.length-1;i>=0;i--){const s=stuck[i],e=G.time-s.t;if(e>14){stuck.splice(i,1);continue}if(!vis[idx(Math.max(0,Math.min(N-1,s.x|0)),Math.max(0,Math.min(N-1,s.y|0)))])continue;const[X,Y]=t2s(s.x,s.y);if(!inV(X,Y,20))continue;const dx=(Math.cos(s.a)-Math.sin(s.a))*4.2*z,dy=-8.5*z;cx.globalAlpha=Math.min(1,(14-e)/4);cx.strokeStyle='#3a2716';cx.lineWidth=1.5*z;cx.beginPath();cx.moveTo(X,Y);cx.lineTo(X-dx,Y+dy);cx.stroke();cx.strokeStyle='#f4efe2';cx.lineWidth=2.1*z;cx.beginPath();cx.moveTo(X-dx*.72,Y+dy*.72);cx.lineTo(X-dx,Y+dy);cx.stroke()}cx.globalAlpha=1;
 for(let i=falls.length-1;i>=0;i--){const f=falls[i],q=(G.time-f.t)/1.7,b=f.b;if(q>=1||q<0){falls.splice(i,1);continue}if(!seeB(b)||!vis[idx(b.x,b.y)]&&b.sd)continue;const[X,Y]=bPos(b);if(!inV(X,Y,260*z))continue;const S=BSP[bName(b)]||BSP[b.f+'_'+b.k];if(!S)continue;const g=Y+b.s*16*z;cx.save();cx.beginPath();cx.moveTo(X-b.s*46*z,Y-900);cx.lineTo(X+b.s*46*z,Y-900);cx.lineTo(X+b.s*46*z,Y);cx.lineTo(X,g);cx.lineTo(X-b.s*46*z,Y);cx.closePath();cx.clip();cx.globalAlpha=q>.8?(1-q)*5:1;cx.translate(X+(calm?0:Math.sin(G.time*70)*2.2*z*(1-q)),Y+q*q*b.s*62*z);cx.rotate((b.id%2?1:-1)*q*q*.16);sprB(cx,S,0,0,k,b.fl);cx.restore();if(!paused&&Math.random()<.5)puff(b.x+Math.random()*b.s,b.y+Math.random()*b.s,.1,'dust',2.2)}}
// si el equipo se pone lento con muchos efectos, se apagan solos por esta partida
let eA=0,eK=0,eP=0;function ePace(ms){if(!EPI||!run||paused||ms>200)return;eA+=ms;if(++eK<80)return;const m=eA/eK;eA=eK=0;if(m<38||fx.length<120){eP=0;return}if(++eP<2)return;eP=0;EPI=0;msg('Efectos más simples para que corra fluido')}
function epiIni(o){EPI=cfg.epi===0?0:1;shk=0;flo.length=0;heat=hotA=0;batT=-999e3;batOn=0;criT={};narQ=null;narT=0;$('#nar').classList.add('hide');G.ct.bat??=0;warStop();ziT=cam.z;zi=o&&!o.tut||calm?0:2.4}
// ---- avisos del juego
function epiEvt(t,d){if(fast||!run&&t!=='over')return;
 if(t==='boom')boom(...d);
 else if(t==='hero'){if(d.nom!==HER[d.h].n||G.time<1)return;if(d.sd===0){sfx('hero',.8);dirty()}else msg('El rival llamó a '+d.nom,'r');setTimeout(()=>run&&nar(HER[d.h].v,3),d.sd?0:900)}
 else if(t==='hdie'){nar(d.sd?'hk':'hd',3);msg(d.nom+' ha caído',d.sd?'g':'r');dirty()}
 else if(t==='hcry'){const u=d.u;if(!seeU(u))return;sfxAt('hero',u.x,u.y,.9);criT[u.sd]=-1e9;grita(u.sd,u.x,u.y,.9);boom(u.x,u.y,.35);if(u.sd===0)msg(d.n>1?`${HER[u.h].p}: ${d.n} tropas fortalecidas por ${CRY_T} segundos`:'No hay tropas cerca: el grito solo te alcanzó a ti',d.n>1?'g':'r');dirty()}
 else if(t==='lostb'&&!G.over){if(d.k==='cas')nar(d.sd?'fk':'fl',3);else if(d.k==='tc')nar(d.sd?'tk':'tl',4)}
 else if(t==='wave')nar(Math.random()<.5?'wv0':'wv1',1,80);
 else if(t==='age'&&d.sd===0)nar('a'+me().age,3);
 else if(t==='wonder')nar(d?'wr':'wo',4)}
// ---- botones de héroe
function cryB(u){const c=Math.ceil(cryIn(u)),D=HER[u.h];return`<button class="bt cry ${c?'nc':'si'}" data-a="cry" aria-label="${D.p}. ${D.d}">${ic(u.sp_?u.f+'_'+u.sp_:u.f+'_her',42)}<i>${c?c+' s':'¡Grito!'}</i></button>`}
function heroBs(p){if(heroOf(0)||heroQ(0))return'';const w=Math.ceil((p.hcd||0)-G.time),c=UN.her.c;return(PUH[p.pu]||[]).map(h=>{const st=w>0?'poor':bst(UN.her.age,c);return`<button class="bt co ${st}" data-a="h:${h}" aria-label="${HER[h].n}. ${HER[h].d}">${ic(hIc(h),42)}<em>${HER[h].n.split(' ').pop()}</em>${st==='lock'?`<i>${LK} Edad II</i>`:w>0?`<i>${w} s</i>`:`<i>${cost(c)}</i>`}</button>`}).join('')}
function actE(k,v,b){if(k==='cry'){const u=mine_().find(u=>u.k==='her');if(u&&!cry(u)){msg('El grito estará listo en '+Math.ceil(cryIn(u))+' s','r');sfx('err',.5)}return 1}
 if(k==='h'){const e=trainH(b,v);if(!e)msg(HER[v].n+' viene en camino. '+HER[v].d,'g');else if(e.startsWith('Falta'))poor(UN.her.c);else{msg(e,'r');sfx('err',.5)}return 1}return 0}
function epiUI(){let l=$('#qu');if(!l){const e=document.createElement('label');e.className='ql hide';e.innerHTML='<button class="q" id="qu" aria-label="Tu héroe"></button><span>Héroe</span>';$('#qk').append(e);l=$('#qu');l.onclick=()=>{const u=heroOf(0);if(!u)return;if(sel.length===1&&sel[0]===u&&cryIn(u)<=0)act('cry');else{setSel([u]);look(u.x,u.y);if(cryIn(u)<=0)msg('Toca otra vez para lanzar su grito','g')}}}
 const u=heroOf(0),r=u&&cryIn(u),h=u?ic(u.sp_?u.f+'_'+u.sp_:u.f+'_her',38)+(r>0?`<b class="n">${Math.ceil(r)}</b>`:''):'';l.parentNode.classList.toggle('hide',!u);l.classList.toggle('lis',!!u&&r<=0);l.nextSibling.textContent=u&&r<=0?'¡Grito!':'Héroe';if(l.dataset.h!==h){l.dataset.h=h;l.innerHTML=h}}
// ---- introducción
const LAU_=[['hero.webp','i0','Chile, fértil provincia y señalada,<br>en la región antártica famosa,',5400,'10% 32%'],['sc_laf.webp','i1','de remotas naciones respetada<br>por fuerte, principal y poderosa;',5000,'50% 32%'],['sc_peh.webp','i2','la gente que produce es tan granada,<br>tan soberbia, gallarda y belicosa,',5200,'50% 32%'],['sc_hui.webp','i3','que no ha sido por rey jamás regida<br>ni a extranjero dominio sometida.',5200,'50% 32%'],['hero.webp','i4','',5200,'50% 32%']];
let cineX=null;
function cineIni(){let v=1;try{v=localStorage.getItem('arauco_intro')}catch{}if(!v)cine(1)}
function cine(ask){const c=$('#cine');c.classList.remove('hide');let T=[],vz=null,mu=0,fin=0;c.innerHTML=`${LAU_.map((s,i)=>`<div class="im" style="background-image:url(g/${s[0]});background-position:${s[4]};--kx:${i%2?'-1.8%':'1.8%'}"></div>`).join('')}<div class="tx"></div><button class="sal">Saltar</button>`;const im=[...c.querySelectorAll('.im')],tx=c.querySelector('.tx');
 const end=()=>{if(fin)return;fin=1;T.forEach(clearTimeout);cineX=null;try{vz&&vz.stop()}catch{}if(mu&&!run)music(null);c.classList.add('hide');c.innerHTML='';try{localStorage.setItem('arauco_intro','1')}catch{}};cineX=end;c.querySelector('.sal').onclick=end;
 const go=async()=>{audio();if(AC&&!run){mu=1;getB('mus_m').then(()=>{if(!fin&&!run)music('mus_m')});await Promise.race([getB('tit'),new Promise(o=>setTimeout(o,1200))])}if(fin)return;let t=0;LAU_.forEach((s,i)=>{T.push(setTimeout(async()=>{im.forEach((e,j)=>{e.classList.toggle('on',j===i);if(j===i&&!calm)e.classList.add('kb')});tx.innerHTML=s[2]+(s[2]?'<small>Alonso de Ercilla, La Araucana</small>':'');if(i===4){sfx('tit',.9);const h=document.createElement('h1');h.textContent='Cintia Empire';c.append(h);tx.textContent='Esta es su historia. Elige tu pueblo.'}const z=await voxN(s[1],1);if(fin)try{z&&z.stop()}catch{}else vz=z},t));t+=s[3]});T.push(setTimeout(end,t))};
 im[0].classList.add('on');if(ask){const b=document.createElement('button');b.className='toc';b.textContent='Toca para comenzar';b.onclick=()=>{b.remove();go()};c.insertBefore(b,c.querySelector('.sal'))}else go()}
// ---- escenas de misión y final
const scI=(pu,f)=>pu&&pu!=='maj'&&pu!=='esp'?[`sc_${pu}.webp`,'50% 32%']:['hero.webp',f==='m'?'8% 32%':'94% 32%'];
const bgk=([u,p])=>`<div class="bgk ${calm?'':'kb'}" style="background-image:url(g/${u});background-position:${p}"></div>`;
const misBg=m=>bgk(scI(m.o.pu,m.fac)), finBg=()=>bgk(scI(me().pu,F()));
function finE(r){warStop();narQ=null;narT=0;setTimeout(()=>run&&nar(r==='win'?'vi':'de',9),1300);if(EPI&&!calm)shk=.6}
const cita=w=>`<p class="cit">${w?'«Pues no es el vencedor más estimado<br>de aquello en que el vencido es reputado»':'«Muchos hay en el mundo que han llegado<br>a la engañosa alteza desta vida»'}<small>Alonso de Ercilla, La Araucana</small></p>`;
function cronica(w){const p=me(),q=G.pl[1],t=Math.max(1,G.time/60|0),n=PU[p.pu].n,m=PU[q.pu].n,L=[];L.push(`${n} y ${m.toLowerCase()} pelearon durante ${t} ${t>1?'minutos':'minuto'}.`);if(p.st.k||p.st.l)L.push(`Cayeron ${p.st.k} rivales y ${p.st.l} de los tuyos.`);const b=G.ct.bat||0;if(b>=10)L.push(`En el choque más grande pelearon ${b} combatientes a la vez, a los ${G.ct.batT/60|0}:${String((G.ct.batT||0)%60).padStart(2,'0')}.`);const h=heroOf(0);if(h&&h.nom)L.push(`${h.nom} sobrevivió para contarlo.`);else if(p.hcd)L.push('Tu héroe cayó en combate.');return`<p class="cro">${L.join(' ')}</p>`}
