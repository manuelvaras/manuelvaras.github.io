// ===== Datos del juego: unidades, edificios, tecnologías y mapas =====
const RES=['wood','food','gold','stone'];
const RN={wood:'madera',food:'comida',gold:'oro',stone:'piedra'};
const RC={wood:'#c98d4e',food:'#e2574c',gold:'#f3c93f',stone:'#c3c6c9'};
const FAC={
 m:{n:'Mapuches',col:'#3d7bff',lead:'Toki',b:'Tropas a pie 10 % más rápidas. Aldeanos traen 10 % más comida.',mus:'mus_m',s:'m'},
 e:{n:'Españoles',col:'#ff4a3d',lead:'Capitán',b:'Edificios 20 % más resistentes. Infantería con +1 de armadura.',mus:'mus_e',s:'e'}};
// hp, a=ataque, ar=[melé,proyectil], r=alcance, rl=recarga, sp=velocidad, t=entrenamiento, c=costo, bo=bonos
const UN={
 vil:{n:['Aldeano','Colono'],hp:32,a:3,ar:[0,0],r:0,rl:1.6,sp:1.2,t:13,c:{food:50},los:5,age:1,cl:'inf',at:'bld',d:'Recolecta, construye y repara.'},
 inf:{n:['Kona macero','Rodelero'],hp:60,a:7,ar:[1,1],r:0,rl:1.6,sp:1.15,t:13,c:{food:55,gold:20},los:5,age:1,cl:'inf',bo:{bld:3},d:'Infantería firme y barata.'},
 spe:{n:['Lancero de colihue','Piquero'],hp:52,a:4,ar:[0,0],r:.35,rl:1.9,sp:1.15,t:12,c:{food:35,wood:25},los:5,age:2,cl:'inf',bo:{cav:17},d:'Detiene a la caballería.'},
 arc:{n:['Flechero','Ballestero'],hp:36,a:6,ar:[0,0],r:5,rl:2,sp:1.15,t:16,c:{wood:30,gold:35},los:7,age:2,cl:'arc',p:'arrow',d:'Hiere de lejos. Teme a jinetes.'},
 cav:{n:['Jinete weichafe','Jinete lancero'],hp:105,a:10,ar:[1,2],r:.3,rl:1.8,sp:2.0,t:19,c:{food:70,gold:50},los:7,age:2,cl:'cav',bo:{arc:3,sie:8},d:'Veloz. Caza arqueros y asedio.'},
 mon:{n:['Machi','Fraile'],hp:38,a:0,ar:[0,0],r:3.5,rl:1,sp:1.0,t:20,c:{gold:80},los:7,age:2,cl:'arc',d:'Sana a las tropas heridas. Toca un enemigo para convertirlo a tu bando.'},
 uni:{n:['Toki','Arcabucero'],hp:[110,48],a:[13,19],ar:[[2,2],[0,0]],r:[0,6.2],rl:[1.7,3.3],sp:[1.3,1.1],t:20,c:[{food:80,gold:50},{food:60,gold:65}],los:8,age:3,cl:['inf','arc'],p:[null,'ball'],d:['Tropas cercanas golpean con +2.','Su disparo atraviesa armaduras.']},
 fis:{n:['Wampo pesquero','Bote pesquero'],hp:60,a:0,ar:[0,2],r:0,rl:1.6,sp:1.5,t:16,c:{wood:75},los:6,age:1,cl:'shp',sea:1,civ:1,d:'Pesca en el agua y lleva la comida al muelle.'},
 war:{n:['Wampo de guerra','Galera'],hp:[125,165],a:[6,7],ar:[[0,3],[1,5]],r:5.5,rl:2.2,sp:[1.9,1.6],t:24,c:[{wood:90,gold:30},{wood:110,gold:40}],los:8,age:2,cl:'shp',sea:1,p:'arrow',bo:{shp:3},d:'Barco de guerra: dispara desde el agua.'},
 trd:{n:['Recua de chilihueques','Recua de mulas'],hp:70,a:0,ar:[0,1],r:0,rl:2,sp:1.4,t:25,c:{wood:100,food:50},los:5,age:2,cl:'trd',civ:1,d:'Va y viene entre dos de tus mercados y trae oro. Mientras más lejos estén, más oro.'},
 sco:{n:['Ballesta de colihue','Escorpión'],hp:70,a:8,ar:[0,6],r:7,rl:3.6,sp:.9,t:28,c:{wood:75,gold:75},los:9,age:3,cl:'sie',bo:{inf:4},p:'arrow',d:'Dardos pesados. Fuerte contra la infantería.'},
 tre:{n:['Lanzapiedras','Trabuco'],hp:150,a:2,ar:[2,8],r:12,rl:7,sp:.6,t:40,c:{wood:200,gold:200},los:10,age:4,cl:'sie',bo:{bld:190},p:'rock',bOnly:1,d:'Derriba edificios desde muy lejos. No ataca tropas.'},
 hon:{n:['Hondero lafkenche','Hondero'],hp:40,a:6,ar:[0,1],r:5.5,rl:2,sp:1.2,t:15,c:{food:35,gold:30},los:7,age:3,cl:'arc',bo:{inf:3},p:'rock',d:'Tropa única lafkenche: su honda es fuerte contra la infantería.'},
 jpe:{n:['Jinete pehuenche','Jinete'],hp:90,a:7,ar:[1,1],r:4.5,rl:2,sp:2.1,t:22,c:{food:60,gold:60},los:8,age:3,cl:'cav',p:'arrow',d:'Tropa única pehuenche: jinete arquero muy veloz.'},
 ghu:{n:['Guerrero huilliche','Guerrero'],hp:95,a:11,ar:[1,2],r:0,rl:1.8,sp:1.2,t:16,c:{food:60,gold:35},los:6,age:3,cl:'inf',bo:{bld:6},d:'Tropa única huilliche: su mazo de piedra rompe edificios.'},
 lon:{n:['Arquero inglés','Arquero de arco largo'],hp:40,a:6,ar:[0,1],r:7,rl:2,sp:1.15,t:16,c:{wood:35,gold:40},los:9,age:3,cl:'arc',p:'arrow',d:'Tropa única inglesa: arco largo de gran alcance.'},
 her:{n:['Lautaro','Valdivia'],hp:480,a:18,ar:[4,4],r:.3,rl:1.5,sp:1.9,t:35,c:{food:300,gold:250},los:9,age:2,cl:'cav',hero:1,d:'Héroe. Se recupera solo fuera del combate.'},
 sie:{n:['Ariete de tronco','Cañón'],hp:[210,75],a:[4,42],ar:[[0,20],[0,4]],r:[0,7.8],rl:[2.4,4.6],sp:[.95,.75],t:28,c:[{wood:150,gold:50},{wood:140,gold:125}],los:7,age:3,cl:'sie',bo:{bld:[75,65]},p:[null,'cannon'],d:['Derriba edificios. Resiste flechas.','Largo alcance y daño en área.']}};
const BL={
 tc:{n:['Gran ruka','Plaza mayor'],s:4,hp:2200,c:{wood:300,stone:150},t:90,age:2,drop:RES,tr:['vil'],tx:['age2','age3','age4','cart'],pop:10,los:9,a:6,r:6.5,rl:1.8,key:1,d:'Centro de tu pueblo.'},
 house:{n:['Ruka','Casa'],s:2,hp:550,c:{wood:30},t:14,age:1,pop:8,los:4,d:'+8 de población.'},
 mill:{n:['Granero','Molino'],s:2,hp:600,c:{wood:80},t:18,age:1,drop:['food'],tx:['farm'],los:5,d:'Los aldeanos dejan aquí la comida.'},
 camp:{n:['Acopio','Acopio'],s:2,hp:600,c:{wood:80},t:18,age:1,drop:['wood','gold','stone'],tx:['axe','pick'],los:5,d:'Recibe madera, oro y piedra. Ponlo junto al recurso.'},
 farm:{n:['Chacra','Trigal'],s:3,hp:250,c:{wood:60},t:9,age:1,flat:1,los:2,d:'Comida sin fin. Trabaja un aldeano.'},
 cor:{n:['Corral','Corral'],s:3,hp:[450,450],c:{wood:60},t:14,age:1,flat:1,drop:['food'],los:4,d:'Guarda hasta 8 animales a salvo del robo. Con 2 o más, se crían.'},
 bar:{n:['Casa de konas','Cuartel'],s:3,hp:1200,c:{wood:150},t:30,age:1,tr:['inf','spe'],los:6,key:1,d:'Aquí entrenas soldados de a pie.'},
 arc:{n:['Campo de flecheros','Campo de tiro'],s:3,hp:1100,c:{wood:160},t:30,age:2,tr:['arc'],los:6,key:1,d:'Aquí entrenas arqueros y otros tiradores.'},
 sta:{n:['Casa de jinetes','Caballeriza'],s:3,hp:1100,c:{wood:160},t:30,age:2,tr:['cav'],los:6,key:1,d:'Aquí entrenas soldados a caballo.'},
 smi:{n:['Taller de armas','Herrería'],s:3,hp:1100,c:{wood:130},t:28,age:2,tx:['atk1','atk2','atk3','arm1','arm2','arm3','arr1','arr2','arr3'],los:6,key:1,d:'Mejora armas y armaduras.'},
 wall:{n:['Empalizada','Muralla'],s:1,hp:[420,800],c:[{wood:4},{stone:4}],t:4,age:1,los:2,d:'Arrastra para trazarla. Nadie la cruza.'},
 gate:{n:['Portón','Puerta'],s:2,hp:[800,1500],c:[{wood:30},{stone:30}],t:12,age:1,los:4,d:'Solo pasan tus tropas. Ponla sobre tu muralla.'},
 mar:{n:['Trafkintu','Mercado'],s:3,hp:1000,c:{wood:140},t:26,age:2,tr:['trd'],los:6,d:'Compra y vende recursos por oro.'},
 tow:{n:['Atalaya','Torre'],s:2,hp:900,c:{wood:40,stone:110},t:32,age:2,los:10,a:8,r:7.5,rl:1.6,d:'Defensa que dispara sola.'},
 tem:{n:['Rewe','Capilla'],s:3,hp:1000,c:{wood:150,gold:40},t:30,age:2,tr:['mon'],tx:['sant','fer','illu','faith','redm'],los:7,key:1,d:'Entrena sanadores y guarda reliquias.'},
 sie:{n:['Taller de asedio','Fundición'],s:3,hp:1200,c:{wood:200,gold:50},t:34,age:3,tr:['sie','sco'],los:6,key:1,d:'Aquí haces armas para derribar edificios.'},
 cas:{n:['Malal','Fuerte'],s:4,hp:3600,c:{stone:450,wood:100},t:75,age:3,tr:['uni','tre'],tx:['eli'],los:11,a:12,r:8.5,rl:1.1,key:1,d:'Fortaleza que dispara. Aquí entrenas tu tropa de élite.'},
 dock:{n:['Muelle','Puerto'],s:3,hp:1500,c:{wood:150},t:35,age:1,drop:['food'],tr:['fis','war'],tx:['gill','hull'],los:7,shore:1,d:'Va en la orilla del agua. Hace botes y recibe el pescado.'},
 won:{n:['Gran rewe','Catedral'],s:5,hp:4500,c:{wood:1000,stone:1000,gold:1000},t:240,age:4,los:9,key:1,d:'Maravilla: si la mantienes en pie 5 minutos, ganas la partida.'},
 unv:{n:['Ruka del saber','Colegio real'],s:3,hp:1100,c:{wood:200,gold:50},t:40,age:3,tx:['mas','arq','gtow','chem','sieng'],los:6,key:1,d:'Investiga mejoras para edificios, torres y asedio.'}};
const BO=['house','mill','camp','farm','cor','bar','wall','gate','tow','arc','sta','smi','mar','tem','sie','cas','unv','dock','won','tc'];
const fv=(v,f)=>Array.isArray(v)?v[f==='m'?0:1]:v, bcost=(k,f)=>{const c=fv(BL[k].c,f),p=typeof G!=='undefined'&&G&&G.pl&&G.pl.find(q=>q.f===f),u=p&&p.pu;if(!u||u==='maj'||u==='esp')return c;const m=u==='laf'&&k==='dock'?.67:u==='ing'&&k==='dock'?.75:u==='hui'&&!c.stone&&!c.gold?.85:1;if(m===1)return c;const o={};for(const r in c)o[r]=Math.round(c[r]*m);return o}, bhp=(k,f)=>fv(BL[k].hp,f);
const FORM=[['linea','Línea'],['caja','Cuadro'],['cuna','Cuña'],['libre','Libre']];
const TX={
 age2:{n:'Edad de la Frontera',ic:'age2',c:{food:400},t:36,age:1,d:'Desbloquea jinetes, arqueros, lanceros, torres y herrería.'},
 age3:{n:'Edad de la Guerra',ic:'age3',c:{food:700,gold:350},t:50,age:2,d:'Desbloquea fortaleza, asedio y unidad de élite.'},
 cart:{n:'Carretilla',ic:'t_cart',c:{food:150,wood:60},t:28,age:2,d:'Aldeanos más rápidos y cargan +5.'},
 axe:{n:'Hacha de doble filo',ic:'t_wood',c:{food:90,wood:50},t:22,age:1,d:'Talan 25 % más rápido.'},
 pick:{n:'Picos reforzados',ic:'t_mine',c:{food:120,wood:80},t:25,age:2,d:'Extraen oro y piedra 25 % más rápido.'},
 farm:{n:'Mejor siembra',ic:'t_farm',c:{food:80,wood:80},t:22,age:1,d:'Las siembras rinden 25 % más.'},
 atk1:{n:'Armas afiladas',ic:'t_atk',c:{food:140},t:30,age:2,d:'+2 de ataque cuerpo a cuerpo.'},
 atk2:{n:'Armas de maestro',ic:'t_atk',c:{food:220,gold:140},t:40,age:3,req:'atk1',d:'+3 de ataque cuerpo a cuerpo.'},
 arm1:{n:'Cueros endurecidos',ic:'t_arm',c:{food:130},t:30,age:2,d:'+1 de armadura a todas las tropas.'},
 arm2:{n:'Corazas',ic:'t_arm',c:{food:240,gold:120},t:40,age:3,req:'arm1',d:'+2 de armadura a todas las tropas.'},
 arr1:{n:'Puntas de proyectil',ic:'t_arr',c:{food:100,gold:60},t:30,age:2,d:'+1 de ataque y alcance a distancia y torres.'},
 arr2:{n:'Tiro certero',ic:'t_arr',c:{food:220,gold:150},t:40,age:3,req:'arr1',d:'+2 de ataque a distancia y torres.'},
 age4:{n:'Edad de la Gloria',ic:'age4',c:{food:1000,gold:800},t:60,age:3,d:'Trae las mejoras finales. Necesitas un fuerte o un edificio del saber terminado.'},
 atk3:{n:'Armas legendarias',ic:'t_atk',c:{food:300,gold:220},t:50,age:4,req:'atk2',d:'+2 de ataque cuerpo a cuerpo.'},
 arm3:{n:'Armaduras de gala',ic:'t_arm',c:{food:320,gold:200},t:50,age:4,req:'arm2',d:'+2 de armadura a todas las tropas.'},
 arr3:{n:'Puntería maestra',ic:'t_arr',c:{food:300,gold:240},t:50,age:4,req:'arr2',d:'+2 de ataque a distancia y torres.'},
 eli:{n:'Tropa de élite',ic:'#_uni',c:{food:600,gold:450},t:55,age:4,d:'Tu unidad de élite gana +25 % de vida y +3 de ataque.'},
 mas:{n:'Albañilería',ic:'b_#_house',c:{wood:175,stone:100},t:40,age:3,d:'Todos tus edificios con +10 % de vida.'},
 arq:{n:'Arquitectura',ic:'b_#_tc',c:{wood:300,stone:200},t:50,age:4,req:'mas',d:'Otro +10 % de vida a tus edificios.'},
 gtow:{n:'Torre de guardia',ic:'b_#_tow',c:{food:100,stone:250},t:40,age:3,d:'Torres con +40 % de vida y +2 de ataque.'},
 chem:{n:'Química',ic:'t_arr',c:{food:300,gold:200},t:45,age:4,d:'+1 de ataque a distancia, torres y cañones.'},
 sieng:{n:'Ingeniería de asedio',ic:'b_#_sie',c:{food:250,wood:350},t:45,age:4,d:'Asedio de largo alcance con +1 de alcance y todo el asedio hace +20 % a edificios.'},
 gill:{n:'Redes de pesca',ic:'b_#_dock',c:{food:100,wood:100},t:30,age:2,d:'Los botes pescan 25 % más rápido.'},
 hull:{n:'Casco reforzado',ic:'#_war',c:{wood:200,gold:100},t:40,age:3,d:'Barcos con +20 % de vida y +1 de ataque.'},
 sant:{n:'Santidad',ic:'#_mon',c:{gold:120},t:30,age:2,d:'Sanadores con +50 % de vida.'},
 fer:{n:'Fervor',ic:'#_mon',c:{gold:140},t:30,age:2,d:'Sanadores 15 % más rápidos.'},
 illu:{n:'Iluminación',ic:'#_mon',c:{gold:200},t:40,age:3,d:'Recuperan la fe para convertir en 18 s en vez de 30 s.'},
 faith:{n:'Fe',ic:'b_#_tem',c:{food:500,gold:300},t:45,age:3,d:'Al rival le cuesta el doble convertir a tus tropas.'},
 redm:{n:'Redención',ic:'b_#_tem',c:{gold:450},t:45,age:3,d:'Convierten también asedio y edificios, salvo centros, fuertes y murallas.'}};
const AGEN=['','Edad de los Pueblos','Edad de la Frontera','Edad de la Guerra','Edad de la Gloria'];
const RK={fish:{r:'food',n:'Peces',a:260,v:.62},tree:{r:'wood',n:'Árbol',a:110,v:.58},ber:{r:'food',n:'Murtas',a:160,v:.62},gold:{r:'gold',n:'Mina de oro',a:600,v:.52},stone:{r:'stone',n:'Cantera',a:420,v:.48},ani:{r:'food',n:'Rebaño',a:120,v:.8}};
const DIF={facil:{n:'Fácil',g:.7,vil:15,wave:570,w0:5,grow:3,army:22},normal:{n:'Normal',g:1,vil:26,wave:400,w0:8,grow:6,army:48},dificil:{n:'Difícil',g:1.3,vil:36,wave:285,w0:10,grow:9,army:80}};
const MAPS={rio:{n:'Río',d:'Un río separa los bandos: se cruza por los vados'},valle:{n:'Valle',d:'Campo ancho, ataques rápidos'},bosque:{n:'Bosque',d:'Araucarias y senderos estrechos'},lago:{n:'Lago',d:'Un gran lago al centro: pesca, barcos y dos pasos por tierra'}};
const WON_T=300; // segundos que debe resistir la maravilla
// pueblos mapuches: cada uno con su ventaja y su tropa única
const PU={maj:{f:'m',n:'Mapuches',b:'Tropas a pie 10 % más rápidas. Aldeanos traen 10 % más comida.',uu:'uni'},laf:{f:'m',n:'Lafkenches',b:'Pescan 25 % más rápido, barcos 15 % más veloces y muelle 33 % más barato. Más lo mapuche.',uu:'hon'},peh:{f:'m',n:'Pehuenches',b:'Recolectan y cazan 20 % más rápido; caballería con +15 % de vida. Más lo mapuche.',uu:'jpe'},hui:{f:'m',n:'Huilliches',b:'Talan 15 % más rápido y sus edificios de madera cuestan 15 % menos. Más lo mapuche.',uu:'ghu'},
 esp:{f:'e',n:'Españoles',b:'Edificios 20 % más resistentes. Infantería con +1 de armadura.',uu:'uni'},
 ing:{f:'e',n:'Ingleses',b:'Arqueros con +1 de alcance, barcos con +20 % de vida y muelle 25 % más barato. Más lo español.',uu:'lon'}};
const puOf=p=>p?PU[p.pu&&PU[p.pu]&&PU[p.pu].f===p.f?p.pu:p.f==='m'?'maj':'esp']:null;
const puDef=f=>f==='m'?'maj':'esp';
const uv=(k,f,p)=>{const v=UN[k][p];return Array.isArray(v)&&p!=='ar'?v[f==='m'?0:1]:p==='ar'&&Array.isArray(v[0])?v[f==='m'?0:1]:v};
const nm=(D,k,f)=>D[k].n[f==='m'?0:1];
const REL_T=300, REL_G=.7; // segundos para ganar con todas las reliquias, oro por segundo
const PEN=8, BREED=180, CORMAX=2; // cupo del corral, segundos por cría y corrales por bando
const ANI={chi:{n:'Chilihueque',a:120},ove:{n:'Oveja',a:150},gua:{n:'Guanaco',a:200,w:1},hue:{n:'Huemul',a:180,w:1},pum:{n:'Puma',a:100,w:1,hp:60}};
// héroes: uno a la vez por bando. Su grito fortalece a las tropas cercanas (at ataque, df daño recibido, sp velocidad, rl recarga a distancia)
const HER={
 lau:{n:'Lautaro',f:'m',v:'h_lau',p:'Escuadrones frescos',d:'Su grito cura un 35 % y acelera un 25 % a las tropas cercanas.',heal:.35,sp:1.25},
 cau:{n:'Caupolicán',f:'m',v:'h_cau',p:'Fuerza del toqui',d:'Su grito da 40 % más de ataque a las tropas cercanas.',at:1.4},
 gal:{n:'Galvarino',f:'m',sk:'gal',foot:1,v:'h_gal',p:'Sin miedo',d:'Su grito reduce a la mitad el daño que reciben las tropas cercanas.',df:.5},
 jan:{n:'Janequeo',f:'m',sk:'jan',v:'h_jan',p:'Emboscada',d:'Su grito da 40 % más de velocidad y 20 % más de ataque a las tropas cercanas.',sp:1.4,at:1.2},
 pel:{n:'Pelantaro',f:'m',lk:15,v:'h_pel',p:'Asalto nocturno',d:'Su grito da 30 % más de ataque y 25 % más de velocidad, y cura un 10 % a las tropas cercanas.',at:1.3,sp:1.25,heal:.1},
 val:{n:'Valdivia',f:'e',v:'h_val',p:'¡Santiago!',d:'Su grito da 40 % más de ataque a las tropas cercanas.',at:1.4},
 vil:{n:'Francisco de Villagra',f:'e',v:'h_vil',p:'Disciplina',d:'Su grito reduce un 40 % el daño y hace disparar más rápido a las tropas cercanas.',df:.6,rl:.75},
 dra:{n:'Francis Drake',f:'e',sk:'dra',foot:1,v:'h_dra',p:'Andanada',d:'Su grito hace que arqueros, cañones y barcos cercanos disparen mucho más rápido.',rl:.55,at:1.1}};
const PUH={maj:['lau','cau','gal','pel'],laf:['cau','gal'],peh:['jan','lau'],hui:['gal','cau','pel'],esp:['val','vil'],ing:['dra']};
const CRY_T=12,CRY_CD=60,CRY_R=7,HERO_CD=60; // duración y espera del grito, alcance, y espera para volver a llamar al héroe
const STANCE=[['agr','Agresiva','Atacan a quien vean y lo persiguen.'],['def','Defensiva','Atacan cerca y no se alejan de su lugar.'],['hold','Firme','No se mueven: solo golpean lo que alcanzan.'],['pas','Pasiva','No atacan ni responden.']];
const PUE=11,ASA=12; // misiones especiales: mi pueblo y expedición
const DAY=540, SPD=[1,1.5,2]; // segundos de un día completo y velocidades
// ---- logros: f(partida, ganó) se revisa durante el juego y al terminar
const LOG=[
 ['primera','Primera victoria','Gana una partida',(g,w)=>w&&!g.o.tut],
 ['intacto','Centro intacto','Gana sin que dañen tu centro',(g,w)=>w&&!g.ct.tc&&g.o.mis==null],
 ['rayo','Como el rayo','Gana en menos de 12 minutos en Normal o Difícil',(g,w)=>w&&g.time<720&&g.o.mis==null&&g.o.dif!=='facil'&&!g.o.rap],
 ['dificil','Hueso duro','Gana en Difícil',(g,w)=>w&&g.o.mis==null&&g.o.dif==='dificil'],
 ['mundos','Dos mundos','Gana una vez con cada bando',(g,w,x)=>x.m&&x.e],
 ['pastor','Gran pastor','Junta 14 animales',g=>herdOf(0).length>=14],
 ['ladron','Cuatrero','Quítale 4 animales al rival',g=>g.ct.steal>=4],
 ['reliquia','Guardián','Gana por reliquias',(g,w)=>w&&g.why==='rel'],
 ['muralla','Gran muralla','Levanta 50 tramos de muralla',g=>g.ct.wall>=50],
 ['explora','Tierra conocida','Descubre el 85 % del mapa',g=>{let n=0;for(let i=0;i<NN;i++)n+=g.ex[i]?1:0;return n>NN*.85&&g.o.mis==null}],
 ['ejercito','Mil lanzas','Reúne 50 tropas',g=>units.filter(u=>u.sd===0&&u.k!=='vil').length>=50],
 ['cerro','Desde lo alto','Vence a 20 enemigos desde un cerro',g=>g.ct.hill>=20],
 ['gloria','Edad de la Gloria','Llega a la cuarta edad',g=>g.pl[0].age>=4],
 ['fe','Palabra que convence','Convierte 5 unidades o edificios del rival',g=>(g.pl[0].st.cv||0)>=5],
 ['cazador','Buen cazador','Caza un puma',g=>g.ct.pum>=1],
 ['puerto','Gente del mar','Junta 1000 de comida pescando',g=>(g.ct.fish||0)>=1000],
 ['ruta','Ruta del trafkintu','Gana 500 de oro comerciando',g=>(g.ct.trade||0)>=500],
 ['maravilla','Maravilla del mundo','Gana con una maravilla',(g,w)=>w&&g.why==='won'],
 ['parte1','Tras los pasos de Lautaro','Completa la primera parte de la campaña',(g,w,x)=>x.camp>=5],
 ['parte2','Guerra de Arauco','Completa las dos primeras campañas',(g,w,x)=>x.camp>=9],
 ['historias','Otras voces','Completa las historias de Drake y Janequeo',(g,w,x)=>x.ext>=2],
 ['ciudades','Las siete ciudades','Completa la campaña de Pelantaro',(g,w,x)=>x.sie],
 ['estrellas','Leyenda de Arauco','Junta 30 estrellas en las campañas',(g,w,x)=>x.est>=30],
 ['grito','Grito de guerra','Fortalece a 20 tropas con un solo grito de tu héroe',g=>(g.ct.cry||0)>=20],
 ['epica','Batalla épica','Vive un choque de 80 combatientes',g=>(g.ct.bat||0)>=80]];
