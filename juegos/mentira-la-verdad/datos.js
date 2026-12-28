/* Datos reales. Formato: texto con ___|respuesta|otras formas de decir la respuesta|mentiras de reserva (separadas por ;) */
const PACKS=['Animales','Ciencia y espacio','Historia','Mundo','Comida','Chile'];
const DATOS=[
`Los wombats hacen caca con forma de ___.|cubo|cubos,cuadrado,cuadrados,dado,dados|estrella;espiral;anillo;moneda
Los pulpos tienen tres ___.|corazones|corazon|cerebros;estómagos;narices;lenguas
En inglés, a un grupo de búhos se le llama «un ___ de búhos».|parlamento||hospital;tribunal;coro;campeonato
Las nutrias marinas a veces se toman de ___ para no separarse mientras duermen.|las manos|manos,mano,patas,patitas,manitos|la cola;una misma alga;las orejas;los bigotes
El pingüino papúa conquista a su pareja regalándole ___.|una piedra|piedras,piedrita,piedritas,roca|un pescado;una pluma;un trozo de hielo;una concha
Según un estudio inglés, las vacas se estresan menos cuando están con su ___.|mejor amiga|amiga,amigas,mejor amigo|manta favorita;dueño;música preferida;hermana mayor
En los caballitos de mar, quien queda embarazado es ___.|el macho|macho,padre,papa,hombre,esposo|la abuela;el más joven;el líder del grupo;toda la familia
Las mariposas sienten los sabores con ___.|las patas|patas,pies,patitas|las alas;las antenas;los ojos;la panza
Los koalas tienen ___ casi iguales a las de las personas.|huellas digitales|huellas,huellas dactilares|pesadillas;pestañas;cuerdas vocales;muelas del juicio
El perezoso baja del árbol más o menos una vez por semana para ___.|hacer caca|ir al baño,cagar,defecar,al baño,hacer sus necesidades,caca,popo|cambiar de novia;bañarse;buscar a su mamá;tomar agua
Las abejas les avisan a sus compañeras dónde hay flores con ___.|un baile|baile,bailando,bailar,danza|un silbido;un mapa de cera;un cabezazo;un olor a menta
Bajo su pelaje, la piel del oso polar es de color ___.|negro|negra|rosado;celeste;amarillo;gris
Los delfines duermen con la mitad ___ despierta.|del cerebro|cerebro|de la cola;de la familia;del cuerpo;de la lengua
Los cuervos pueden recordar durante años ___ de una persona.|la cara|cara,rostro|el olor;el nombre;la patente del auto;el peinado
Las ratas emiten sonidos parecidos a la risa cuando les hacen ___.|cosquillas|cosquilla|bromas;un nudo en la cola;masajes en los pies;morisquetas
Todos los peces payaso nacen ___.|machos|macho,hombres|transparentes;sin aletas;de noche;con hipo
El colibrí es la única ave capaz de volar de forma sostenida ___.|hacia atrás|atras,para atras,en reversa,reversa|dormida;de cabeza;bajo el agua;con un ojo tapado
El ojo del avestruz es más grande que su ___.|cerebro||corazón;pico;hígado;estómago
Los gatos no pueden sentir el sabor ___.|dulce||salado;del pescado;amargo;de la leche
Nils Olav, un pingüino que vive en un zoológico de Escocia, tiene un cargo en la Guardia Real de ___.|Noruega||Argentina;Inglaterra;Dinamarca;Islandia
Las cabras tienen las pupilas con forma de ___.|rectángulo|rectangulares,rectangular|corazón;triángulo;luna;cruz
Para espantar a sus enemigos, el lagarto cornudo lanza ___ por los ojos.|sangre||tinta;lágrimas de sal;arena;espuma
El hipopótamo tiene su propio protector solar: un líquido de color ___.|rojo|rojizo,roja|verde;azul;dorado;blanco`,
`En Venus, un día dura más que ___.|un año|año|una teleserie turca;un siglo;un invierno en Marte;un viaje a Júpiter
En la Luna, ___ de los astronautas pueden durar millones de años.|las huellas|huellas,pisadas|los estornudos;los guantes;los gritos;las sombras
Los astronautas cuentan que el espacio deja un olor parecido al metal caliente y ___.|la carne asada|carne asada,carne,asado,bistec,carne quemada|el pan tostado;los calcetines;la menta;el pasto mojado
Un rayo puede ser unas cinco veces más caliente que ___.|la superficie del Sol|sol|la lava;un horno de pizza;el desierto del Sahara;un cohete
Saturno es tan poco denso que, si existiera una piscina gigante, el planeta ___.|flotaría|flota,flotar|se derretiría;haría burbujas;se pondría verde;explotaría
Los científicos creen que en Neptuno y Urano llueven ___.|diamantes|diamante|clavos;pelotas de hielo rosado;perlas;meteoritos de sal
En el espacio, a los astronautas se les ___ la columna.|estira|alarga,crece|dobla;enfría;duerme;enrosca
En Marte, los atardeceres se ven de color ___.|azul|azules,celeste|verde;morado;negro;blanco
En 1971, el astronauta Alan Shepard jugó ___ en la Luna.|golf||ajedrez;tenis;a la escondida;bádminton
Los bebés nacen con más ___ que los adultos.|huesos|hueso|dientes;pelo;músculos;dedos
El olor a tierra mojada después de la lluvia se llama ___.|petricor||pluviaroma;humedalia;terralina;nimbosis
Los plátanos son ligeramente ___.|radiactivos|radioactivos,radiactivo,radioactivo|magnéticos;eléctricos;carnívoros;explosivos
La triscaidecafobia es el miedo a ___.|el número 13|13,trece,numero trece|los triciclos;las escaleras;los payasos;los peces
El miedo a quedarse sin celular se llama ___.|nomofobia||celufobia;telepánico;desconectitis;wififobia
En la Tierra hay más árboles que ___ en la Vía Láctea.|estrellas|estrella|planetas con agua;cometas;astronautas;satélites
En 1947, una computadora de Harvard falló porque tenía dentro ___.|una polilla|polilla,insecto,bicho,mariposa|un sándwich;un ratón;una moneda;un chicle
La primera cámara web del mundo vigilaba ___.|una cafetera|cafetera,cafe|un acuario;la puerta de un banco;un semáforo;a un hámster
El primer mouse de computador estaba hecho de ___.|madera||cartón;hueso;vidrio;goma
El Bluetooth se llama así por ___.|un rey vikingo|rey,vikingo,rey danes,harald|un pez azul;el perro del inventor;una banda de rock;un dentista famoso`,
`En 1932, el ejército australiano le declaró la «guerra» a ___.|los emúes|emu,emus,emues,pajaros,aves,avestruces|los canguros;las medusas;los conejos;Nueva Zelanda
Según una famosa anécdota, Napoleón tuvo que arrancar de una multitud de ___.|conejos|conejo|gansos;panaderos;suegras;abejas
Entre 1912 y 1948, en los Juegos Olímpicos también se ganaban medallas por ___.|arte|pintura,pintar,musica,literatura,escultura,poesia,arquitectura|cocinar;contar chistes;jugar dominó;dormir siesta
En la antigua Roma se usaba ___ para lavar la ropa.|orina|pipi,pis,orines|vinagre de uva;miel;leche de burra;ceniza de volcán
Según Heródoto, en el antiguo Egipto, cuando moría el gato de la casa, la familia se afeitaba ___.|las cejas|cejas,ceja|la barba;las piernas;un lado de la cabeza;los brazos
Antes de los despertadores, en Inglaterra había personas que trabajaban ___ para despertar a la gente.|golpeando ventanas|golpear ventanas,tocando ventanas,golpeando la ventana,golpeando puertas,tocando puertas|soltando gallos;tocando la trompeta;tirando agua;friendo tocino
En la década de 1830, en Estados Unidos se vendía ___ como remedio.|kétchup|ketchup,salsa de tomate|mostaza;agua de lluvia;mermelada;jugo de pepinillos
Cleopatra vivió más cerca de la llegada a la Luna que de la construcción de ___.|las pirámides de Guiza|piramides,gran piramide,piramide,piramides de egipto|la Torre Eiffel;el Coliseo;la Estatua de la Libertad;el primer barco
La guerra más corta de la historia, entre el Reino Unido y Zanzíbar, duró cerca de ___.|40 minutos|38 minutos,45 minutos,cuarenta minutos,media hora,una hora|tres días;seis horas;una semana;un almuerzo
En 1518, la ciudad de Estrasburgo sufrió una extraña epidemia de ___.|baile|baile descontrolado,bailar,danza|estornudos;risa;sueño;hipo
En 1919, una calle de Boston quedó cubierta por una ola de ___.|melaza|miel,melasa,caramelo|cerveza de jengibre;sopa;pintura azul;espuma de jabón
El primer producto vendido con código de barras, en 1974, fue un paquete de ___.|chicles|chicle,goma de mascar|calcetines;fideos;pilas;galletas
Aunque en las películas salgan así, los cascos de los vikingos no tenían ___.|cuernos|cachos,cuerno|visera;plumas;correa;orejeras
Cuando robaron la Mona Lisa en 1911, la policía interrogó a ___.|Picasso|pablo picasso|Einstein;Charles Chaplin;el alcalde de París;un mago
Abraham Lincoln está en el Salón de la Fama de ___.|la lucha libre|lucha,lucha libre|el béisbol;los barberos;el ajedrez;los sombrereros
Antes de que existiera la goma de borrar, los errores de lápiz se borraban con ___.|miga de pan|pan,migas,migas de pan|una cáscara de limón;saliva de caballo;un calcetín;queso duro
En la Segunda Guerra Mundial, los británicos contaron que sus pilotos veían de noche gracias a que comían ___.|zanahorias|zanahoria|ojos de pescado;ajo;huevos crudos;arándanos
En la Edad Media europea hubo juicios, con abogado y todo, contra ___.|animales|cerdos,chanchos,cerdo,animal,ratas|árboles;fantasmas;espejos;campanas`,
`El animal nacional de Escocia es ___.|el unicornio|unicornio|la oveja;el monstruo del lago Ness;el zorro;el salmón
En Suiza es ilegal tener un solo ___ como mascota.|cuy|conejillo de indias,cuyo,cobayo,cobaya,cuye|pez payaso;gato negro;caballo enano;loro
La isla japonesa de Okunoshima es famosa porque está llena de ___.|conejos|conejo|espantapájaros;robots;ranas;paraguas
En verano, la Torre Eiffel puede ___ unos 15 centímetros.|crecer|aumentar,estirarse,agrandarse,subir,alargarse|hundirse;encogerse;girar;doblarse
En Finlandia se celebra un campeonato mundial de cargar ___.|a la esposa|esposa,esposas,mujeres,señora,a la mujer|sandías;colchones;troncos con la boca;suegras
En Oulu, Finlandia, se hace cada año el Mundial de guitarra ___.|imaginaria|invisible,de aire,aire,de mentira,sin guitarra|de cartón;bajo el agua;con guantes;de una cuerda
En un pueblo de Gales se hace cada año una carrera de personas contra ___.|caballos|caballo|ovejas;bicicletas;perros;trenes
La bandera de Nepal es la única de un país que no es ___.|rectangular|rectangulo,cuadrada,cuadrilatero|lavable;de tela;simétrica;colorida
En Inglaterra, cada año una multitud baja corriendo un cerro detrás de ___.|un queso|queso|un chancho;una rueda de tractor;un barril;el alcalde
En Nueva Zelanda hay un cerro cuyo nombre tiene ___ letras.|85|ochenta y cinco|41;27;112;63
En Suecia hay un hotel que se construye de nuevo cada invierno con ___.|hielo|nieve,hielo y nieve|libros viejos;troncos;cartón;latas
En Islandia hicieron una aplicación para saber si la persona que te gusta es ___.|tu pariente|pariente,primo,prima,tu primo,familiar,de tu familia,tu familiar|un elfo;casada;buena cocinera;del signo correcto
En Lopburi, Tailandia, se prepara cada año un gran banquete para ___.|los monos|monos,mono|los fantasmas;las hormigas;los elefantes bebés;los turistas perdidos
Aunque está lleno de desiertos, Arabia Saudita ha comprado ___ en Australia.|camellos|camello,arena|cactus;palmeras;canguros;serpientes
En Países Bajos hay más ___ que personas.|bicicletas|bicicleta,bicis|tulipanes en macetas;zapatos de madera;molinos;gatos
En Nueva Zelanda hay varias ___ por cada habitante.|ovejas|oveja|playas;vacas voladoras;canoas;camionetas
En Dinamarca, si cumples 25 años y sigues soltero, tus amigos te lanzan ___.|canela|canela en polvo|huevos;zapatos viejos;harina con agua;flores secas
Un estudio de la Universidad de Glasgow encontró que en escocés hay 421 palabras para hablar de ___.|la nieve|nieve|la lluvia;las papas;las faldas;el aburrimiento
En partes de la Gran Muralla China, la mezcla para pegar los ladrillos llevaba ___.|arroz|arroz pegajoso,arroz glutinoso|té verde;huevo de pato;miel;salsa de soya
En Japón se venden sandías con forma de ___.|cubo|cubos,cuadradas,cuadrado,cuadrada|plátano;estrella;pelota de rugby;zapato`,
`En las tumbas del antiguo Egipto se han encontrado vasijas de miles de años con ___ adentro.|miel||mermelada;helado seco;chocolate;pepinillos
Antes de volverse naranjas, las zanahorias cultivadas eran sobre todo ___ y amarillas.|moradas|morado,morada,purpura|celestes;negras;transparentes;verdes
Para la botánica, la frutilla no es una baya, pero ___ sí.|el plátano|platano,sandia,tomate,palta,uva,banana|la mora;la frambuesa;la manzana;la cereza
Las manzanas flotan porque cerca de un cuarto de ellas es ___.|aire||cera;azúcar;corcho natural;vapor
Los mayas y los aztecas usaban ___ como moneda.|granos de cacao|cacao,semillas de cacao,chocolate|choclos;ajíes secos;pepas de palta;frijoles pintados
Según un estudio británico, el alimento más robado del mundo es ___.|el queso|queso|el chocolate;el pan;el jamón;la miel
Gran parte del wasabi que se sirve en el mundo es en realidad ___ teñido de verde.|rábano picante|rabano,raiz picante|puré de papas;jengibre;mostaza;nabo dulce
La máquina moderna de algodón de azúcar fue inventada, entre otros, por ___.|un dentista|dentista|un peluquero;un bombero;una monja;un astronauta
Parte de las cenizas del inventor del envase de Pringles está enterrada en ___.|un tubo de Pringles|tubo de pringles,tarro de pringles,envase de pringles,lata de pringles,tarro de papas fritas|un campo de papas;una caja de galletas;un estadio;una bolsa de papas
El helado de palito lo inventó sin querer ___.|un niño de 11 años|niño,un niño|un cartero;un carpintero;una pastelera apurada;un heladero de Alaska
Los agricultores saben que un arándano rojo está bueno si ___.|rebota|bota,salta,rebotan|flota de lado;silba;huele a rosas;brilla de noche
El maní no es un fruto seco: es ___.|una legumbre|legumbre,leguminosa|una raíz;un cereal;una flor;un hongo
La Fanta se inventó en ___.|Alemania||Brasil;México;Italia;Japón
La pizza hawaiana se inventó en ___.|Canadá||Hawái;Italia;Filipinas;Australia
Los aros de cereal Froot Loops de distintos colores tienen todos ___.|el mismo sabor|mismo sabor,igual sabor,sabor igual|el mismo peso;un número escondido;vitamina Z;sabor a naranja
En Japón, una tradición de Navidad es comer ___.|pollo frito|pollo,kfc,pollo kentucky|sushi de frutilla;sopa de algas;pizza con miel;huevos azules
La almendra es pariente cercana ___.|del durazno|durazno,duraznos,ciruela,de la ciruela|del maní;del coco;de la aceituna;del poroto
La vainilla viene de ___.|una orquídea|orquidea,flor|un hongo;una corteza de pino;un cactus;una alga
El croissant desciende de un pan de ___.|Austria|viena|Bélgica;Marruecos;Portugal;Suiza`,
`La NASA prueba sus robots en el desierto de Atacama porque se parece a ___.|Marte||la Luna de Júpiter;Venus;el fondo del mar;Mercurio
Las momias hechas por personas más antiguas del mundo son de la cultura ___.|Chinchorro|chinchorros|Diaguita;Selknam;Aymara;Chango
El terremoto más fuerte que se ha registrado ocurrió en 1960 en ___.|Valdivia||Chillán;Valparaíso;Iquique;Concepción
Muchos moái de Rapa Nui tienen enterrado ___.|el cuerpo|cuerpo,torso,cuerpo completo|un tesoro;un túnel;otro moái más chico;un sombrero de oro
Antes de significar «novio», en Chile un pololo era ___.|un insecto|insecto,bicho,escarabajo,abejorro|un bastón;un sombrero;un tipo de pan;un caballo joven
En Chiloé, los vecinos se juntan para trasladar ___ completa, a veces por el mar.|una casa|casa|una iglesia de piedra;una cancha;una vaca;una panadería
En el escudo de Chile, el huemul y el cóndor llevan ___.|una corona|corona,coronas|una bufanda;una flecha;un copihue;un collar
La frutilla que hoy se come en todo el mundo nació al cruzar una planta de Norteamérica con otra de ___.|Chile||Francia;China;Egipto;Perú
Uno de los alerces más viejos que se han estudiado en Chile vivió cerca de ___ años.|3.600|3600,tres mil seiscientos|500;900;1.200;12.000
El marinero que inspiró a Robinson Crusoe vivió solo en una isla del archipiélago ___.|Juan Fernández||de Chiloé;de las Guaitecas;Diego Ramírez;de Humboldt
En la mitología de Chiloé, el Caleuche es ___.|un barco fantasma|barco,buque fantasma,barco encantado|un gigante de barro;una serpiente de agua;un pájaro nocturno;un caballo marino
En 1964, Violeta Parra expuso sus arpilleras en un museo del palacio del ___.|Louvre|luvre|Vaticano;Prado;Kremlin;Rey de Suecia
El monito del monte es pariente más cercano de ___ que de los ratones.|los canguros|canguros,canguro,marsupiales,koalas,koala|los gatos;los monos;los osos;los murciélagos
En mapudungun, la palabra que dio origen a «cahuín» significaba ___.|una reunión|reunion,fiesta,una fiesta,junta,celebracion,carrete|un secreto;una mentira;una olla;un vecino
China compra la gran mayoría de las ___ frescas que exporta Chile.|cerezas|cereza|paltas;manzanas;uvas rosadas;algas
El verdadero nombre de Gabriela Mistral era ___.|Lucila Godoy|lucila,lucila godoy alcayaga|Rosa Elena Vicuña;Carmen Gloria Soto;Violeta Godoy;Marta Brunet
En el desierto, al sur de Antofagasta, hay una escultura gigante de ___.|una mano|mano|un zapato;un lápiz;una guitarra;un huemul
El nombre legal con que nació Pablo Neruda era ___ Reyes.|Ricardo|neftali,ricardo neftali,ricardo eliecer,ricardo eliecer neftali|Hernán;Pablo;Vicente;Arturo`
].map(p=>p.split('\n').map(l=>{const[t,r,a,m]=l.split('|');return{t,r,a:a?a.split(','):[],m:m.split(';')}}));
