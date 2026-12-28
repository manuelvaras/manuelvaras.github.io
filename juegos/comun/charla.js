/* Chat de los juegos de fiesta. Los mensajes van directo entre los jugadores y no se guardan en ninguna parte.
   Se abre solo cuando el juego lo permite (revelaciones, puntajes y final) para que nadie sople respuestas. */
window.creaCharla=({h,bicho,feo,clean,nota,quien,envia,barra,permite,veta})=>{
 const MAX=70,RAP=['¡Jajaja!','¡Nooo!','¡Lo sabía!','¿Quién puso eso?','¡Qué buena!','¡Caí!'],T={};let L=[],libre=false,sinLeer=0;
 const icono=()=>{const d=document.createElement('div');d.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"><path d="M14 18h72v50H48L28 86V68H14Z"/><path d="M32 43h.1M50 43h.1M68 43h.1" stroke-width="11"/></svg>';return d.firstChild};
 const num=h('span',{cls:'num'}),abre=h('button',{type:'button',cls:'abre','aria-label':'Abrir el chat','aria-expanded':'false',on:{click:()=>abierto(true)}},icono(),num);barra.prepend(abre);num.hidden=true;
 const globos=h('div',{id:'globos',role:'log','aria-live':'polite','aria-label':'Mensajes'}),lista=h('div',{cls:'lista-ch'}),av=h('p',{cls:'av',role:'status'});
 const inp=h('input',{maxLength:MAX,placeholder:'Escribe un mensaje',autocomplete:'off',enterKeyHint:'send','aria-label':'Mensaje para la sala'});
 const manda=t=>{t=clean(t,MAX);if(!t)return false;av.textContent='';if(feo(t)){av.textContent='Este chat es para toda la familia. Prueba con otras palabras.';return false}const no=veta?.(t);if(no){av.textContent=no;return false}if(!envia(t)){av.textContent='Un segundo, vas muy rápido.';return false}return true};
 const panel=h('div',{id:'charla',role:'region','aria-label':'Chat'},lista,av,h('div',{cls:'rap'},RAP.map(t=>h('button',{type:'button',on:{click:()=>manda(t)}},t))),
  h('form',{on:{submit(e){e.preventDefault();if(manda(inp.value))inp.value='';inp.focus()}}},inp,h('button',{type:'submit',cls:'env'},'Enviar'),h('button',{type:'button',cls:'cie','aria-label':'Cerrar el chat',on:{click:()=>abierto(false)}},'×')));
 panel.hidden=true;document.body.append(globos,panel);
 const fila=m=>h('div',{cls:'ms'},bicho(m.a),h('p',{},h('b',{},m.n),' ',m.t));
 const pinta=()=>{lista.replaceChildren(...(L.length?L.map(fila):[h('p',{cls:'vacio'},'Comenta lo que está pasando. Lo leen todos en la sala.')]));lista.scrollTop=1e6};
 function abierto(v){if(v&&!libre)return;panel.hidden=!v;document.body.classList.toggle('charlando',v);abre.setAttribute('aria-expanded',String(v));if(v){sinLeer=0;num.hidden=true;globos.replaceChildren();pinta();av.textContent=''}else if(libre)abre.focus({preventScroll:true})}
 panel.addEventListener('keydown',e=>{if(e.key==='Escape')abierto(false)});
 /* El teclado del celular tapa lo que está fijo abajo: se sube el panel lo que mida el teclado */
 const vv=window.visualViewport;if(vv){const f=()=>panel.style.setProperty('--tec',Math.max(0,innerHeight-vv.height-vv.offsetTop)+'px');vv.addEventListener('resize',f);vv.addEventListener('scroll',f)}
 return{
  /* Lo usa el anfitrión para decidir qué reenvía: formato, palabras, momento y ritmo de cada jugador */
  pasa(pid,x){const t=Date.now(),texto=typeof x==='string';if(texto?(!permite()||!x||x.length>MAX||feo(x)):!(Number.isInteger(x)&&x>=0&&x<5))return false;const k=pid+(texto?'t':'r');if(t-(T[k]||0)<(texto?650:120))return false;T[k]=t;return true},
  recibe(pid,x){x=clean(x,MAX);if(!x||feo(x)||!permite())return;const q=quien(pid);if(!q)return;const m={n:q.n,a:q.a,t:x};L=[...L,m].slice(-30);nota(660,.07,'sine',.06);
   if(!panel.hidden)return pinta();sinLeer++;num.textContent=sinLeer>9?'9+':sinLeer;num.hidden=false;const g=fila(m);globos.append(g);while(globos.children.length>3)globos.firstChild.remove();setTimeout(()=>g.remove(),6500)},
  muestra(v){libre=v;abre.hidden=!v;if(!v){if(!panel.hidden)abierto(false);globos.replaceChildren()}},
  limpia(){L=[];sinLeer=0;num.hidden=true;inp.value='';this.muestra(false)}
 }};
