# Juegos WaR3n

Pantalla de bienvenida: https://manuelvaras.github.io/juegos/

| Juego | Dirección |
|---|---|
| Dibújalo | https://manuelvaras.github.io/juegos/dibujalo/ |
| Mentira la Verdad | https://manuelvaras.github.io/juegos/mentira-la-verdad/ |
| Basta | https://manuelvaras.github.io/juegos/basta/ |
| El Impostor | https://manuelvaras.github.io/juegos/el-impostor/ |
| Minga | https://manuelvaras.github.io/juegos/minga/ |
| Ludo Loco | https://manuelvaras.github.io/juegos/ludo-loco/ |
| Bomber Laly | https://manuelvaras.github.io/juegos/bomber-laly/ |
| ¡Qué Desorden! | https://manuelvaras.github.io/juegos/que-desorden/ |
| Cintia Empire | https://manuelvaras.github.io/juegos/cintia-empire/ |
| Mawel al rescate | https://manuelvaras.github.io/juegos/mawel-al-rescate/ |
| Pun!!! | https://manuelvaras.github.io/juegos/pun/ |
| Comando Táctico | https://manuelvaras.github.io/juegos/comando-tactico/ |
| Fórmula GT | https://manuelvaras.github.io/juegos/formula-gt/ |
| Marea Estelar | https://manuelvaras.github.io/juegos/marea-estelar/ |
| Mawetris | https://manuelvaras.github.io/juegos/mawetris/ |
| Ratón en el laberinto | https://manuelvaras.github.io/juegos/raton-en-el-laberinto/ |

Cada juego vive en su propia carpeta dentro de `juegos/`, con su portada (`portada.jpg`) y su ícono. Comando Táctico, Ludo Loco y Minga incluyen [three.js](https://threejs.org) (licencia MIT). Mentira la Verdad, Basta, El Impostor, Ludo Loco y Minga comparten el motor de salas en línea de `juegos/comun/`, que incluye [PeerJS](https://peerjs.com) (licencia MIT). La batalla en línea de Bomber Laly usa `juegos/comun/directo.js`.

**Conexión en línea:** los juegos cargan `juegos/comun/red.js`, que es `peerjs.min.js` seguido de `puente.js` (al cambiar `puente.js` hay que volver a unirlos: `cat peerjs.min.js puente.js > red.js`, y subir el `?v=` en cada juego). El puente entra solo cuando dos equipos no logran conectarse directo y pasa los mensajes, cifrados, por un servidor MQTT público. Para revisar una red: `juegos/comun/prueba-red.html`.
