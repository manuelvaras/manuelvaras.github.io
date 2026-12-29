/* Sonidos y música de Islas del Caleuche, hechos en el momento con Web Audio (sin archivos) */
'use strict';
const SON=(()=>{let bus,ru,mar;
 const listo=()=>{if(!AC)return false;if(!bus){const c=AC.createDynamicsCompressor(),v=AC.createConvolver(),w=AC.createGain(),n=AC.sampleRate*2.2|0,b=AC.createBuffer(2,n,AC.sampleRate);bus=AC.createGain();for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3.2}v.buffer=b;w.gain.value=.26;bus.connect(c);bus.connect(v).connect(w).connect(c);c.connect(AC.destination);
   ru=AC.createBuffer(1,AC.sampleRate*3,AC.sampleRate);const d=ru.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return !mudo};
 const env=(g,T,d,v,a=.004)=>{g.gain.setValueAtTime(.0001,T);g.gain.exponentialRampToValueAtTime(v,T+a);g.gain.exponentialRampToValueAtTime(.0001,T+d)};
 const tono=(f,d,v=.15,o={})=>{if(!listo())return;const T=AC.currentTime+(o.t||0),s=AC.createOscillator(),g=AC.createGain();s.type=o.w||'sine';s.frequency.setValueAtTime(f,T);if(o.f2)s.frequency.exponentialRampToValueAtTime(o.f2,T+(o.d2||d));if(o.vib){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=o.vib;lg.gain.value=f*(o.vp||.012);l.connect(lg).connect(s.frequency);l.start(T);l.stop(T+d)}env(g,T,d,v,o.a);s.connect(g).connect(bus);s.start(T);s.stop(T+d+.05)};
 const soplo=(d,v,o={})=>{if(!listo())return;const T=AC.currentTime+(o.t||0),s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=ru;s.loop=true;f.type=o.k||'bandpass';f.Q.value=o.q||1;f.frequency.setValueAtTime(o.f||1000,T);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,T+(o.d2||d));env(g,T,d,v,o.a);s.connect(f).connect(g).connect(bus);s.start(T,Math.random()*2);s.stop(T+d+.05)};
 /* Acordeón: dos lengüetas apenas desafinadas */
 const acor=(f,d,v=.05,t=0)=>{for(const k of[1,1.006])tono(f*k,d,v*.5,{w:'sawtooth',t,a:.05,vib:5.5,vp:.003});tono(f*2,d,v*.18,{w:'square',t,a:.05})};
 const cuerda=(f,v=.1,t=0,d=.7)=>{tono(f,d,v,{w:'triangle',t});tono(f*2.01,d*.5,v*.3,{t});tono(f*3,d*.2,v*.18,{t})};
 const campana=(f,v=.1,t=0)=>[1,2.76,5.4].forEach((k,i)=>tono(f*k,1.6/(i+1),v/(i*1.6+1),{t}));
 const golpe=(v=.3,t=0)=>{soplo(.05,v,{t,f:900,q:2});tono(190,.09,v*.7,{t,f2:85})};
 const S={
  dados:()=>{for(let i=0;i<9;i++)soplo(.03,.17,{t:i*.05+Math.random()*.02,f:1500+Math.random()*1600,q:4})},cae:()=>{golpe(.32);golpe(.26,.11)},
  ruta:()=>[0,.11,.22].forEach(t=>golpe(.24,t)),casa:()=>{[0,.13,.26].forEach(t=>golpe(.32,t));[523,659,784].forEach((f,i)=>cuerda(f,.12,.36+i*.08))},
  igl:()=>{[0,.13,.26].forEach(t=>golpe(.32,t));campana(587,.16,.4);campana(784,.14,.75);campana(587,.12,1.1)},faro:()=>{golpe(.3);golpe(.3,.13);tono(98,1.3,.16,{w:'sawtooth',t:.35,a:.15,vib:4});tono(147,1.3,.08,{w:'sawtooth',t:.35,a:.15})},
  recurso:i=>cuerda(587*2**([0,2,4,7,9,12,14,16][i%8]/12),.11,0,.4),sube:()=>{soplo(1.4,.22,{k:'lowpass',f:300,f2:1200,a:.5})},baja:()=>{soplo(1.4,.18,{k:'lowpass',f:1200,f2:260,a:.3})},
  trueno:()=>{soplo(.12,.6,{f:4200,k:'highpass',a:.002});soplo(2.4,.7,{t:.05,f:900,f2:60,k:'lowpass',a:.01});tono(62,1.4,.4,{t:.05,f2:28})},
  barco:()=>{[196,233,294,349].forEach((f,i)=>tono(f,2.1,.06,{w:'triangle',t:i*.16,a:.4,vib:6,vp:.02}));tono(1175,1.5,.035,{t:.5,a:.3,f2:880,vib:7,vp:.03});soplo(1.9,.14,{f:500,f2:1700,q:5,a:.6})},
  leyenda:()=>{[440,554,659,831,988].forEach((f,i)=>cuerda(f,.12,i*.09,1.1));soplo(1,.05,{f:5000,k:'highpass',a:.3})},trato:()=>{cuerda(659,.14);cuerda(880,.14,.1);golpe(.14,.02)},oferta:()=>{cuerda(740,.12);cuerda(740,.1,.14)},
  turno:()=>{campana(784,.13);campana(1047,.11,.16)},titulo:()=>[523,659,784,1047].forEach((f,i)=>acor(f,.5,.09,i*.1)),mal:()=>tono(200,.25,.1,{w:'triangle',f2:140}),feria:()=>{cuerda(880,.1);cuerda(1175,.1,.08)}};
 /* Rumor del mar siempre de fondo y un vals lento en la partida */
 const olas=()=>{if(!listo()||document.hidden){if(mar)mar.g.gain.setTargetAtTime(0,AC.currentTime,.2);return}if(!mar){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=ru;s.loop=true;f.type='lowpass';f.frequency.value=420;g.gain.value=0;s.connect(f).connect(g).connect(AC.destination);s.start();mar={g,f}}const t=AC.currentTime,k=.5+.5*Math.sin(t*.55)*Math.sin(t*.21+1);mar.g.gain.setTargetAtTime(.022+.032*k,t,.6);mar.f.frequency.setTargetAtTime(300+380*k,t,.6);
  if(Math.random()<.012){const f=1500+Math.random()*500;[0,.22,.4].forEach(q=>tono(f,.18,.012,{t:q,f2:f*.72,a:.03}))}};setInterval(olas,300);
 const AC4=[[147,220,294,370],[196,247,294,392],[220,277,330,440],[147,220,294,370],[165,247,330,392],[196,247,294,392],[220,277,330,392],[147,220,294,370]],
  MEL=[[587,0,740],[784,740,659],[659,0,554],[587,0,0],[659,0,784],[740,659,587],[554,659,440],[587,0,0],[880,0,740],[784,0,988],[880,784,659],[740,0,0],[784,0,659],[740,587,494],[554,0,659],[587,0,0]];let p=0,prox=0;
 setInterval(()=>{if(document.body.dataset.p!=='juego'||document.hidden||!listo())return void(prox=0);if(prox<AC.currentTime)prox=AC.currentTime+.05;while(prox<AC.currentTime+.4){const c=p/3|0,b=p%3,a=AC4[c%8],t=prox-AC.currentTime,vu=(c/16|0)%3;if(!b)tono(a[0]/2*(a[0]<160?1:.5)*1,.8,.07,{w:'triangle',t});else{cuerda(a[1],.018,t,.35);cuerda(a[2],.018,t,.35);cuerda(a[3],.014,t,.35)}const m=MEL[c%16][b];if(m&&vu<2)vu?acor(m/2,.62,.026,t):cuerda(m,.034,t,.9);p++;prox+=.42}},120);
 return S})();
