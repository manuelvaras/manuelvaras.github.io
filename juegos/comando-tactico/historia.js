/* Historia de Comando Táctico: un solo hilo de las 20 misiones.
   La Legión de Hierro del Mariscal Kresch invadió el país y prepara la Operación Martillo, el golpe final contra el sur libre.
   Cada misión desarma una pieza del Martillo y deja una pista que lleva a la siguiente. */
const HISTORIA = {
  premisa: 'Hace ocho meses, la Legión de Hierro del Mariscal Kresch desembarcó en el norte y avanzó hasta ocupar la capital. Solo el sur resiste. El Coronel Aldana, desde un búnker escondido en los canales del sur, forma el Grupo Austral: unos pocos comandos que operan tras las líneas enemigas, de noche y sin ser vistos.',
  capitulos: {
    fiordo: { t: 'Capítulo 1 · El norte helado', p: 'La Legión controla el norte con radares, depósitos y radios. Mientras pueda ver y hablar, nuestras lanchas no pueden acercarse a la costa. Primero hay que dejarla ciega y sorda.' },
    faro: { t: 'Capítulo 2 · La costa', p: 'Los planos del tren blindado lo confirmaron: la Legión prepara la Operación Martillo, un ataque final contra el sur. Sus armas llegan por mar. El Coronel manda al Grupo Austral a cortar la ruta de la costa.' },
    paso: { t: 'Capítulo 3 · La cordillera', p: 'La bitácora del carguero señalaba un destino: la cordillera. Allá arriba, lejos de todo, la Legión esconde las piezas del Martillo: bombarderos, energía, metales raros y un cuartel en la cumbre. Hay que subir.' },
    barrio: { t: 'Capítulo 4 · La ciudad ocupada', p: 'El general capturado en la cumbre habló: el Martillo se arma en la capital, en la Fundición Norte, y se paga con el oro del Banco Central. Si cae el oro, cae la Legión. El Grupo Austral entra a la ciudad ocupada.' }
  },
  m: {
    fiordo: { antes: 'Una lancha aliada debe desembarcar al Grupo Austral en el norte, pero el radar del fiordo la detectaría a kilómetros. Es la primera misión: sin ese radar, la Legión queda ciega en toda la costa norte.',
      radio: ['Aquí Aldana. Si nos ven llegar, la guerra se acaba antes de empezar. Silencio total.', 'Radar y generador abajo. La costa norte está ciega. Vuelvan al bote.'],
      despues: 'Sin radar, nuestras lanchas entran al norte. Pero los exploradores informan que una columna blindada de la Legión avanza hacia el sur. Se abastece en un oasis del desierto.' },
    cobre: { antes: 'La columna blindada de la Legión baja hacia el sur. Para seguir, necesita el combustible del oasis. Si lo quemamos, los tanques quedan varados en el desierto.',
      radio: ['Aldana. La columna llega al oasis esta noche. Que no encuentren ni una gota.', 'Tres depósitos en llamas. La columna no se mueve. Bien hecho.'],
      despues: 'Los tanques quedaron detenidos en el desierto. Esa misma noche, la resistencia avisa por radio: un piloto aliado derribado, el Teniente Ríos, cayó prisionero en el puerto del este. Antes de caer vio algo que nadie más vio.' },
    puerto: { antes: 'El Teniente Ríos fue derribado mientras fotografiaba la costa. Lo interrogarán al amanecer. Sabe la ruta de los convoyes de la Legión y dice haber visto una construcción secreta en la cordillera.',
      radio: ['Aldana. Ríos es más valioso que cualquier depósito. Lo quiero vivo.', 'Tenemos a Ríos. Salgan de ahí antes de que suene la sirena.'],
      despues: 'Ríos llegó a salvo. Contó que los convoyes del norte se coordinan desde una repetidora de radio escondida en un aserradero del bosque, y que en la cordillera vio pistas de aterrizaje nuevas.' },
    bosque: { antes: 'La repetidora del aserradero une al norte con el mando de la Legión. Sin ella, sus convoyes viajan a ciegas. El bosque está lleno de perros rastreadores.',
      radio: ['Aldana. Cuidado con los perros: huelen lo que la vista no ve.', 'Repetidora caída. El norte quedó incomunicado.'],
      despues: 'Sin la repetidora, la Legión tuvo que mover sus planes por tierra: un tren blindado los lleva desde Valle Hondo. Se une al grupo Sombra, una espía que trabajó meses dentro de la Legión.' },
    tren: { antes: 'El tren blindado de Valle Hondo lleva los planos del próximo ataque. Sombra, nuestra espía infiltrada, viste uniforme enemigo y conoce la estación. Esos planos dirán qué prepara Kresch.',
      radio: ['Aldana. Los planos primero. Todo lo demás es secundario.', 'Planos en nuestras manos. Ahora sabemos el nombre: Operación Martillo.'],
      despues: 'Los planos revelaron la Operación Martillo: un ataque final con bombarderos y carros de combate para aplastar al sur. Las armas llegan por mar. El norte quedó ciego, pero la costa sigue abierta para el enemigo.' },
    faro: { antes: 'Un submarino amigo trae a Marea, nuestro buzo, y suministros para la resistencia. Para entrar a la bahía necesita oscuridad total, pero el faro de la isla lo delataría.',
      radio: ['Aldana. El submarino espera mar adentro. Apaguen ese faro.', 'Faro apagado. El submarino entra. Bienvenido, Marea.'],
      despues: 'El submarino descargó armas para la resistencia. Pero en la base de Puerto Hondo, dos submarinos de la Legión cargan torpedos para cazar a nuestros barcos de suministro.' },
    submarinos: { antes: 'Los submarinos de la Legión hunden todo barco que lleva ayuda al sur. Están en los muelles de Puerto Hondo cargando torpedos. Si zarpan, el sur pasa hambre.',
      radio: ['Aldana. Dos submarinos, un depósito. Ninguno debe zarpar.', 'Los dos al fondo. El mar vuelve a ser nuestro.'],
      despues: 'Sin submarinos, nuestros barcos navegan otra vez. Aldana lanza una ofensiva para recuperar Río Claro, pero la Legión manda un convoy de refuerzos por el único puente del río.' },
    puente: { antes: 'La ofensiva aliada sobre Río Claro empieza al amanecer. Si el convoy de refuerzos de la Legión cruza el puente, nuestras tropas quedarán rodeadas. No hay tiempo: el convoy ya está en camino.',
      radio: ['Aldana. El convoy está a minutos. Ese puente tiene que caer.', 'Puente abajo. El convoy no pasa. La ofensiva avanza.'],
      despues: 'Río Claro fue liberado. Entre los papeles del convoy aparece una lista: tres operadores de radio de la resistencia serán fusilados en la Isla Desolación. Ellos conocen el código del Martillo.' },
    prision: { antes: 'En la cárcel de la Isla Desolación esperan tres de los nuestros: los operadores que descifraban las radios de la Legión. Sin ellos, no podemos leer sus mensajes. Los fusilan al amanecer.',
      radio: ['Aldana. Son tres. Vuelven los tres o no vuelve nadie.', 'Los tres libres. Ahora podremos escuchar al enemigo.'],
      despues: 'Los operadores descifraron la primera radio de la Legión: un carguero lleno de armas para el Martillo zarpa de Bahía Inútil. Es la misión más grande hasta ahora: los cinco comandos juntos.' },
    tormenta: { antes: 'El carguero de Bahía Inútil lleva las armas pesadas del Martillo. Zarpa al amanecer, en pleno temporal. Su bitácora dirá hacia dónde va todo eso.',
      radio: ['Aldana. Hundan el carguero y traigan la bitácora. Ojo con los relámpagos.', 'Carguero hundido y bitácora en mano. Leámosla.'],
      despues: 'La bitácora apuntaba a un solo lugar: la cordillera. Allí, en pistas y fábricas escondidas, la Legión arma el Martillo. Para llegar hay que cruzar el Paso Las Águilas, y se une Rueda, el mejor conductor de la resistencia.' },
    paso: { antes: 'El único camino a la cordillera es el Paso Las Águilas, cerrado por un control con barrera. A pie no se pasa. Rueda puede robar un jeep de la Legión y cruzar como si fuera uno de ellos.',
      radio: ['Aldana. Rueda, consigue ese jeep. Los demás, que no los vean llegar.', 'Radio y combustible del paso abajo. La cordillera es nuestra.'],
      despues: 'Al otro lado del paso, los operadores escucharon que todas las fábricas del Martillo dependen de una sola fuente de energía: la represa del Maule Alto.' },
    represa: { antes: 'La represa del Maule Alto alimenta las fábricas secretas del Martillo. Si revientan las compuertas y caen las turbinas, toda la cordillera queda a oscuras. La explosión atraerá refuerzos de inmediato.',
      radio: ['Aldana. Cuando revienten las compuertas, tendrán muy poco tiempo. Tengan el jeep listo.', 'Las fábricas de la cordillera se quedaron sin luz. ¡Salgan ya!'],
      despues: 'Sin energía, las fábricas se detuvieron, pero los planos del Martillo siguen en una sola cabeza: la del ingeniero jefe de la mina Cerro Rojo, que fabrica el metal de los proyectiles.' },
    mina: { antes: 'El ingeniero jefe de la mina de wolframio diseñó las piezas del Martillo y sabe dónde se arman. Lo necesitamos vivo: muerto no nos sirve de nada. Su escolta no lo deja solo nunca.',
      radio: ['Aldana. Al ingeniero, ni un rasguño. Lo quiero hablando.', 'Tenemos al ingeniero. Ahora, a la quebrada.'],
      despues: 'El ingeniero habló: los bombarderos del Martillo esperan en el aeródromo de la Meseta del Volcán, listos para despegar. El general que dirige la operación vive en un cuartel en la cumbre.' },
    aerodromo: { antes: 'Tres bombarderos del Martillo despegan al amanecer desde la Meseta del Volcán, hacia las ciudades del sur. Saltamos en paracaídas dentro del aeródromo, en plena ventisca. Nadie ha entrado ahí antes.',
      radio: ['Aldana. Esos aviones no pueden despegar. Ni uno.', 'Los tres bombarderos destruidos. El sur respira esta noche.'],
      despues: 'Sin bombarderos, el Martillo pierde su ala aérea. El plan de vuelo menciona al general que dirige todo desde la cumbre: el Nido del Cóndor. Es la última misión de la cordillera.' },
    nido: { antes: 'En el Nido del Cóndor, el cuartel general de la cumbre, vive el general a cargo del Martillo. Si lo capturamos vivo, sabremos dónde se arma el golpe final y cómo se paga.',
      radio: ['Aldana. El general vale más que todo el cuartel. Vivo, comandos.', 'Tenemos al general. La cumbre queda sorda y ciega. ¡Al jeep!'],
      despues: 'El general confesó: los carros del Martillo se fabrican en la capital, en la Fundición Norte, y la Legión paga a sus tropas con el oro guardado en el Banco Central. Hay que entrar a la ciudad ocupada.' },
    barrio: { antes: 'Para operar en la ciudad necesitamos a la resistencia urbana, pero la Legión tiene la lista de todos sus contactos en la caja fuerte de la comandancia del puerto viejo. Si no la sacamos, los detendrán a todos. Se une Gato, una ladrona que conoce cada cerradura de la ciudad.',
      radio: ['Aldana. Esa lista vale la vida de cientos. Gato, es tu noche.', 'Lista en nuestras manos. La resistencia está a salvo.'],
      despues: 'Con la lista a salvo, la resistencia urbana se puso a nuestras órdenes. Avisan que la Legión prepara deportaciones masivas desde el centro, detrás del muro que levantó en medio de la ciudad.' },
    cloacas: { antes: 'La Legión partió la ciudad con un muro. Del otro lado prepara deportaciones y guarda los gasómetros que calientan sus cuarteles. La resistencia conoce las alcantarillas: son el único camino.',
      radio: ['Aldana. Por debajo de la ciudad, comandos. Que no sepan por dónde llegaron.', 'Lista de deportación robada y gasómetros en llamas. Nadie será deportado.'],
      despues: 'Las deportaciones se suspendieron. Por las alcantarillas, la resistencia llegó hasta la Fundición Norte, donde se terminan los carros de combate del Martillo.' },
    fabrica: { antes: 'La Fundición Norte termina los carros de combate del Martillo. Dos están listos para salir. Entramos por una alcantarilla: la fábrica está amurallada y solo tiene una salida, con barrera.',
      radio: ['Aldana. Carros y prensa. Que esa fábrica no vuelva a producir.', 'La fundición está detenida. Los carros no saldrán nunca.'],
      despues: 'Sin carros nuevos, a Kresch solo le quedan los que ya están en camino al frente, en trenes que salen de la Estación Central.' },
    estacion: { antes: 'Desde la Estación Central salen los últimos trenes del Martillo hacia el frente, y por el canal llegan las barcazas de municiones. Los horarios de los trenes dirán cuándo saldrá el ataque final.',
      radio: ['Aldana. La estación es el último eslabón del Martillo. Rómpanlo.', 'Locomotora, polvorín y barcaza. El Martillo quedó sin ruedas.'],
      despues: 'Los horarios confirmaron que el ataque final era en tres días. Ya no podrá salir. Pero mientras Kresch tenga el oro del Banco Central, podrá pagar otro ejército. Es la última misión.' },
    golpe: { antes: 'El oro del Banco Central paga a cada soldado de la Legión. Sin él, el ejército de Kresch se desarma solo. Los siete comandos juntos, por primera vez. Es la noche más importante de la guerra.',
      radio: ['Aldana. Siete comandos, una noche. Hagamos historia.', 'Tenemos el oro. ¡Todos al jeep, ahora!'],
      despues: '' }
  },
  epilogo: 'Sin oro, la Legión de Hierro no pudo pagar a sus tropas. En una semana, sus soldados empezaron a rendirse en todo el país. El Mariscal Kresch huyó en un barco al amanecer y la capital fue liberada. Nadie supo nunca los nombres de Lince, Búho, Chispa, Sombra, Marea, Rueda y Gato. Pero el sur libre los recuerda.'
};

/* Mapa del país: posiciones de cada misión (x 0-100, y 0-140, norte arriba) y regiones de cada capítulo */
const MAPA = { pos: { fiordo: [28, 12], cobre: [52, 22], puerto: [70, 13], bosque: [40, 30], tren: [60, 36], faro: [16, 48], submarinos: [24, 57], puente: [42, 52], prision: [8, 66], tormenta: [26, 72], paso: [70, 48], represa: [80, 58], mina: [66, 66], aerodromo: [82, 76], nido: [72, 86], barrio: [38, 96], cloacas: [46, 100], fabrica: [54, 95], estacion: [44, 106], golpe: [50, 102] },
  reg: [[8, 2, 80, 40, 'El norte helado'], [2, 42, 40, 38, 'La costa'], [58, 42, 38, 52, 'La cordillera'], [30, 88, 34, 26, 'La ciudad']] };
function mapaSVG(hasta) { // hasta: índice de la misión actual (las anteriores aparecen liberadas)
  const d = (typeof store !== 'undefined' && store.get('done')) || {}, ids = MISIONES.map(m => m.id);
  let s = `<svg class="mapa" viewBox="0 0 100 140" role="img" aria-label="Mapa de la campaña"><defs><pattern id="leg" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.4" height="3" fill="#a22"/></pattern><radialGradient id="mar"><stop offset="0" stop-color="#2a4a5e"/><stop offset="1" stop-color="#16283a"/></radialGradient></defs><rect width="100" height="140" fill="url(#mar)"/>`;
  s += `<path d="M14 2 L86 2 L92 18 L88 34 L95 52 L90 70 L94 92 L84 112 L72 126 L58 138 L40 138 L30 128 L24 114 L14 104 L8 92 L4 78 L2 62 L6 48 L4 34 L10 20 Z" fill="#c9b98e" stroke="#5a4a2a" stroke-width=".8"/>`;
  for (let y = 6; y < 120; y += 7) s += `<path d="M${80 + (y % 3)} ${y} l3 -4 l3 4" fill="#8a7a58" stroke="#5a4a2a" stroke-width=".3"/>`;
  MAPA.reg.forEach(([x, y, w, h, n], i) => { const libre = ids.slice(i * 5, i * 5 + 5).every(k => d[k]); s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${libre ? '#3a7a3a33' : 'url(#leg)'}" opacity="${libre ? 1 : .32}" stroke="${libre ? '#2a6a2a' : '#8a2222'}" stroke-width=".5" stroke-dasharray="1.5 1"/><text x="${x + 1.5}" y="${y + 4.5}" font-size="3.4" fill="#2a2010" font-weight="700">${n}</text>`; });
  s += `<circle cx="50" cy="101" r="7" fill="none" stroke="#2a2010" stroke-width=".5"/><text x="58" y="114" font-size="3" fill="#2a2010">La capital</text><path d="M40 128 l3 -4 l3 4 z" fill="#2a6a2a"/><text x="47" y="129" font-size="3" fill="#2a2010">Búnker de Aldana</text>`;
  ids.forEach((k, i) => { const p = MAPA.pos[k]; if (!p) return; const ok = d[k], cur = i === hasta; s += cur ? `<circle cx="${p[0]}" cy="${p[1]}" r="3.4" fill="none" stroke="#e8b020" stroke-width="1"><animate attributeName="r" values="2.2;4.2;2.2" dur="1.6s" repeatCount="indefinite"/></circle>` : ''; s += `<circle cx="${p[0]}" cy="${p[1]}" r="1.9" fill="${ok ? '#2a7a2a' : cur ? '#e8b020' : '#7a1a1a'}" stroke="#fff" stroke-width=".4"/><text x="${p[0]}" y="${p[1] + .9}" font-size="2.2" text-anchor="middle" fill="#fff" font-weight="700">${i + 1}</text>`; });
  const hechos = ids.filter(k => d[k]).length; s += `<text x="50" y="137" font-size="3.4" text-anchor="middle" fill="#f2e3b0">Misiones cumplidas: ${hechos} de ${ids.length}</text></svg>`; return s;
}
