/* Sonidos y música de Ludo Loco, hechos en el momento con Web Audio (sin archivos) */
'use strict';
const SON=(()=>{let bus,ru;
 const listo=()=>{if(!AC||mudo)return false;if(!bus){bus=AC.createGain();const c=AC.createDynamicsCompressor(),v=AC.createConvolver(),w=AC.createGain(),n=AC.sampleRate*1.2|0,b=AC.createBuffer(2,n,AC.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3}v.buffer=b;w.gain.value=.2;bus.connect(c);bus.connect(v).connect(w).connect(c);c.connect(AC.destination);
   ru=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=ru.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return true};
 const env=(g,T,d,v,a=.004)=>{g.gain.setValueAtTime(.0001,T);g.gain.exponentialRampToValueAtTime(v,T+a);g.gain.exponentialRampToValueAtTime(.0001,T+d)};
 const tono=(f,d,v=.15,o={})=>{if(!listo())return;const T=AC.currentTime+(o.t||0),s=AC.createOscillator(),g=AC.createGain();s.type=o.w||'sine';s.frequency.setValueAtTime(f,T);if(o.f2)s.frequency.exponentialRampToValueAtTime(o.f2,T+(o.d2||d));if(o.vib){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=o.vib;lg.gain.value=f*.05;l.connect(lg).connect(s.frequency);l.start(T);l.stop(T+d)}env(g,T,d,v,o.a);s.connect(g).connect(bus);s.start(T);s.stop(T+d+.05)};
 const soplo=(d,v,o={})=>{if(!listo())return;const T=AC.currentTime+(o.t||0),s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=ru;s.loop=true;f.type=o.k||'bandpass';f.Q.value=o.q||1;f.frequency.setValueAtTime(o.f||1000,T);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,T+(o.d2||d));env(g,T,d,v,o.a);s.connect(f).connect(g).connect(bus);s.start(T,Math.random());s.stop(T+d+.05)};
 const marimba=(f,v=.12,t=0,d=.35)=>{tono(f,d,v,{t});tono(f*4,d*.25,v*.35,{t})};
 const S={
  paso:i=>{marimba(392*2**([0,2,4,7,9,12,14,16,19,21,24][i%11]/12),.13,0,.22);soplo(.04,.06,{f:1800})},
  sale:()=>{tono(260,.22,.2,{f2:780});marimba(784,.12,.14);marimba(1047,.12,.22)},
  dados:()=>{for(let i=0;i<7;i++)soplo(.035,.16,{t:i*.045+Math.random()*.02,f:1700+Math.random()*1500,q:4})},
  choque:(v=1)=>{soplo(.05,.35*v,{f:1300+Math.random()*900,q:3});tono(190+Math.random()*50,.07,.2*v,{f2:90})},
  premio:()=>[523,659,784,1047,1319].forEach((f,i)=>marimba(f,.14,i*.07,.5)),
  golpe:()=>{tono(170,.4,.55,{f2:38});soplo(.25,.4,{f:900,f2:120,k:'lowpass'});soplo(.08,.3,{f:3000});tono(950,.5,.09,{w:'triangle',f2:240,t:.12,vib:14})},
  aterriza:()=>{tono(130,.14,.28,{f2:60});[1760,2093,1760].forEach((f,i)=>tono(f,.12,.04,{t:.06+i*.09}))},
  escudo:()=>{[330,440,554,659].forEach((f,i)=>tono(f,1,.07,{t:i*.05,w:'triangle',a:.08}));tono(1760,.9,.04,{t:.2,f2:2200})},
  viento:()=>{soplo(1.3,.35,{f:300,f2:1500,d2:.6,q:3,a:.3});soplo(1.1,.2,{t:.2,f:900,f2:350,q:6,a:.2})},
  cambio:()=>{tono(300,.45,.12,{w:'triangle',f2:1200});tono(1200,.45,.12,{w:'triangle',f2:300,t:.3});marimba(880,.12,.75);marimba(1175,.12,.83)},
  hielo:()=>{for(let i=0;i<9;i++)tono(1900+Math.random()*2400,.35,.05,{t:i*.05});soplo(.6,.15,{f:6000,k:'highpass',a:.1});soplo(.07,.3,{t:.5,f:3500,q:2})},
  cohete:()=>{soplo(1.5,.5,{f:180,f2:1800,k:'lowpass',a:.25});tono(70,1.2,.25,{w:'sawtooth',f2:420,a:.2})},
  rayo:()=>{soplo(.5,.05,{f:5000,q:2});soplo(.12,.7,{t:.5,f:4500,k:'highpass',a:.002});soplo(1.9,.75,{t:.52,f:1400,f2:70,k:'lowpass',a:.01});tono(80,.9,.5,{t:.52,f2:28})},
  cascara:()=>[0,.13,.26].forEach((t,i)=>{tono(500+i*90,.14,.12,{t,f2:900+i*90});soplo(.05,.2,{t:t+.32,f:700})}),
  resbala:()=>{tono(1300,.65,.16,{f2:260,vib:9});soplo(.4,.1,{f:2500,f2:700,q:4});tono(120,.16,.3,{t:.68,f2:55})},
  caja:()=>{for(let i=0;i<9;i++)soplo(.04,.05+i*.018,{t:i*.055,f:1500+i*90,q:3});tono(300,.5,.08,{w:'triangle',f2:900})},
  bueno:()=>[659,784,988,1319].forEach((f,i)=>marimba(f,.16,i*.08,.5)),
  broma:()=>[311,294,277,247].forEach((f,i)=>tono(f,i===3?.7:.22,.13,{w:'sawtooth',t:i*.2,vib:i===3?7:0,a:.03})),
  turbo:()=>{[0,.12,.24,.36].forEach((t,i)=>tono(180*1.35**i,.2,.1,{t,w:'sawtooth',f2:260*1.35**i}));soplo(.7,.2,{f:500,f2:5000,q:2,a:.4})},
  meta:()=>{[523,659,784,1047,784,1047,1319].forEach((f,i)=>marimba(f,.17,i*.09,.6));[262,330,392].forEach(f=>tono(f,1.1,.06,{w:'triangle',t:.5}));[.3,.6,.85].forEach(t=>{soplo(.5,.25,{t,f:900,f2:200,k:'lowpass'});soplo(.6,.05,{t:t+.05,f:5000,k:'highpass'})})},
  turno:()=>{marimba(784,.15);marimba(1175,.15,.12,.5)},
  nada:()=>{tono(230,.2,.12,{w:'triangle',f2:180});tono(180,.3,.12,{w:'triangle',t:.18,f2:120})}};
 /* Música: marimba, bajo y sacudidor en cuatro acordes; se silencia con el botón de sonido */
 /* Olas suaves de fondo cuando se juega en el mar */
 setInterval(()=>{if(document.body.dataset.p==='juego'&&!document.hidden&&typeof st!=='undefined'&&st?.set?.esc&&listo()){soplo(4.6,.028,{f:420,f2:900,d2:2,k:'lowpass',a:2});soplo(2.6,.007,{t:1.6,f:3200,k:'highpass',a:.9})}},4300);
 const AC4=[[262,330,392],[220,262,330],[175,220,262],[196,247,294]],PAT=[0,-1,1,2,-1,1,2,-1,0,2,-1,1,2,1,-1,2];let p=0,prox=0;
 setInterval(()=>{if(document.body.dataset.p!=='juego'||document.hidden||!listo())return void(prox=0);if(prox<AC.currentTime)prox=AC.currentTime+.05;while(prox<AC.currentTime+.25){const i=p%16,b=(p/16|0)%8,c=AC4[b%4],t=prox-AC.currentTime,k=PAT[i];
   if(i%8===0||i===6)tono(c[0]/2,.32,.09,{t,w:'triangle'});if(k>=0)marimba(c[k]*(b>3&&i%3===0?4:2),.028,t,.25);if(i%2)soplo(.035,.018,{t,f:7000,k:'highpass'});if(i===4||i===12)soplo(.07,.03,{t,f:1900,q:2});p++;prox+=.134}},90);
 return S})();
