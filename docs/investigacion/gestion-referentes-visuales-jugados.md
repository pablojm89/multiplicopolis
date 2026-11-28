# Referentes visuales jugados: constructores con esperas, negocios de barrio y «tycoons» de hoy

**Resumen (conclusión):** el 28-11-2026 se jugaron de verdad, con ratón y teclado en ventana de 1366×768, seis juegos web: un constructor de ciudad con obras que tardan (Empire City, 26,6 min), una granja con esperas (Country Life Meadows, 18 min), una panadería (Idle Bakery Cafe, 15 min), un «tycoon» al estilo Roblox (Obby Tycoon, 15,8 min), un supermercado (Monkey Mart, 7 min) y un simulador de maestro (Teacher Simulator, 6 min).
La conclusión principal es que **las esperas largas del género no caben en sesiones sueltas de 20-30 minutos**: las obras medidas duran 5-10 segundos (para enseñar), 5 minutos (la primera «de verdad», que el propio juego regala saltar) o 4 horas (la granja, que en el minuto 17 ya no dejaba hacer nada más). Nuestro juego necesita obras de 20 segundos a 5 minutos de tiempo de juego y que la sesión se cierre sola, como el timbre de Teacher Simulator.
La segunda: **los «tycoons» a los que juega hoy un niño no se manejan con un cursor sobre un mapa, sino con un personaje que camina y pisa botones con el precio pintado en el suelo**; empiezan en menos de 20 segundos, sin texto, y la primera compra llega antes del minuto 1. Conviene copiar esa inmediatez y el precio a la vista, no el caminar continuo (no deja ni un hueco para las matemáticas).
La tercera: lo «épico» a los 9 años es, sobre todo, **tener algo propio que se ve y se enseña, un personaje personalizado, sorpresas y humor**; los números gigantes de los tycoons no los podemos usar (tope de 9 999), así que el crecimiento tiene que verse en el dibujo y en la gente.
Sigue sin jugarse Hay Day, Township, Two Point Campus, Pocket Academy ni Roblox (piden aplicación, cuenta o pago): el hueco queda reducido, no cerrado.

---

## 1. Método y límites

**Palabras que se usan.** *Tycoon*: juego de montar un negocio y hacerlo crecer. *Idle*: juego que sigue produciendo aunque no toques nada. *Temporizador*: reloj de cuenta atrás de una obra o una cosecha. *Tutorial*: los primeros minutos guiados. *Avatar*: el personaje del jugador. *Obby*: carrera de obstáculos de Roblox.

**Cómo se jugó.**
- Navegador Chromium manejado con Playwright, ventana de 1366×768, ratón y teclado. Cada juego se abrió sin partida guardada. Se hizo una captura cada pocos segundos (unas 300 en total) y **se miró cada una antes de decidir el siguiente clic**, como jugaría una persona. Guiones, registro de acciones con la hora y capturas quedaron en una carpeta temporal fuera del repo (no se conservan).
- Los tiempos son minutos y segundos de reloj real **desde que se abre la página**, e incluyen la carga (entre 8 y 60 segundos según el juego).
- Dos juegos se jugaron a la vez en dos navegadores (uno esperaba mientras se atendía el otro), como haría un niño con dos pestañas.

**Límites que afectan a las cifras (léelos antes de usar un número).**
- **Mi ritmo es más lento que el de un niño.** Cada «mirada» me cuesta varios segundos, así que los tiempos de este documento son un **máximo**, al revés que en `gestion-referentes-jugados.md`, donde eran un mínimo. La verdad para un alumno de 9 años estará entre los dos.
- **Sin sonido y sin tarjeta gráfica.** El navegador dibuja el 3D por programa: los juegos iban a tirones y Empire City se volvió muy lento hacia el minuto 25. No puedo opinar de música ni de efectos.
- **Tres torpezas son mías y no del juego:** en Country Life Meadows tardé 2 minutos en acertar el gesto de la llave y cosechaba muy despacio; en Monkey Mart mi recorrido con las flechas dejó de cobrar y el dinero se quedó en 80 durante 4 minutos; en Obby Tycoon la cámara se descontrolaba hasta que impedí que el juego «capturase» el ratón (dos intentos fallidos, unos 8 minutos, no contados).
- **No se vio ningún anuncio en vídeo** (el navegador no los carga) ni se pulsó ningún botón de pago. No se cerró y reabrió ninguna partida, así que **lo que pasa al volver otro día no está verificado en ningún juego**.
- Un solo jugador adulto, una sola sesión por juego, ningún niño delante.

**Portales probados.**

| Portal | Resultado |
|---|---|
| CrazyGames | Funciona sin registro. El juego va en un recuadro pequeño; hubo que agrandarlo por código. No existen las categorías «city-building» ni «school» (error 404); sí «tycoon», «farming», «management», «idle» y «restaurant» |
| Poki | Funciona sin registro (Monkey Mart). Recuadro de 836×472 rodeado de anuncios |
| itch.io, Kongregate, GameDistribution | La portada carga; no se jugó ninguno (falta de tiempo) |
| Armor Games | Bloqueado (403, Cloudflare) |
| Miniclip | Carga, pero ya es una web corporativa, no un portal de juegos |

## 2. Juegos jugados

| # | Juego | Dónde | Tipo | Idioma | Tiempo |
|---|---|---|---|---|---|
| 1 | Empire City | crazygames.com/game/empire-city | Constructor de ciudad romana con obras que tardan | Español | **26,6 min** |
| 2 | Country Life Meadows | crazygames.com/game/country-life-meadows | Granja con cosechas que tardan (tipo Hay Day) | Español | 18,2 min |
| 3 | Idle Bakery Cafe | crazygames.com/game/idle-bakery-cafe | Negocio de barrio: panadería con personaje | Inglés | 15,2 min |
| 4 | Obby Tycoon Build the City | crazygames.com/game/obby-tycoon-build-the-city | Tycoon al estilo Roblox | Inglés | 15,8 min |
| 5 | Monkey Mart | poki.com/es/g/monkey-mart | Negocio de barrio: supermercado con personaje | Casi sin texto | 7,3 min |
| 6 | Teacher Simulator | crazygames.com/game/teacher-simulator | Simulador de maestro (no es de gestión) | Inglés | 6,4 min |

Idle Magic Academy Tycoon (el tycoon de escuela) ya está descrito en `gestion-referentes-jugados.md`; aquí solo se comprobó que sigue cargando.

## 3. Ficha de cada juego

### 3.1 Empire City (26,6 min): el constructor clásico con obras que tardan

Ciudad romana en vista inclinada, dibujo realista y detallado. Eres el «Prefecto».

| Tiempo | Qué pasa |
|---|---|
| 0:00-0:21 | Carga |
| 0:28 | **Primer personaje:** retrato grande de Julia con un bocadillo: «¡Bienvenido, Prefecto! […] contigo se convertirá en la joya del imperio». Detrás ya hay una ciudad a medio hacer, con carros y gente diminuta moviéndose |
| 0:40-0:54 | **Primera compra:** «mueve el edificio al mapa». Se arrastra la tarjeta «Casa de Campo» (50 monedas) a una parcela iluminada en verde. Obra instantánea |
| 1:50-2:27 | Cantera de arcilla y camino, también instantáneos. Al terminar la cantera aparece sobre ella un globo «×1» que se recoge con un clic |
| 2:48-2:58 | **Primera obra con espera: 5 segundos.** Panel «Casa de Campo, fase 2/3», pide 1 de arcilla y enseña el reloj «05 s». Al pulsar «Mejorar» sale una barra azul «Mejorando: Casa · 02 s» |
| 3:02 | **Primera subida de nivel:** número 2 brillante, «¡Subes de nivel! Disponible para ti:» con tres cosas nuevas, 3 gemas de premio y botón «Solicitar» |
| 4:02 | **Primera espera larga: 4 min 56 s** (construir el taller). El juego aprovecha para enseñar a saltarla: botón «Gratis» y Julia dice «¡No esperes para empezar a usar los cristales! Su brillo acelerará cualquier proceso […] Pero por primera vez no se van a necesitar» |
| 4:27-4:57 | Primera fabricación: se arrastra el icono «mezcla de arcilla» a una cola de producción con 2 huecos, un tercero por 10 gemas y un cuarto «VIP» |
| 5:38 | Nivel 3. Un segundo personaje (Flavius) entrega un «pergamino» de tareas con «recompensas del Emperador» |
| 5:56 | **Fin del tutorial.** Lista de tareas con barra «Día 1 · 0/15» y un cofre al final; pestañas «Proyectos», «Fuertes» y «Pedidos» con candado |
| 6:30 | Salta sola una pantalla de venta: «Beneficios del Pase Imperial», 8 niveles, «pruébalo 1 día» |
| 7:16-7:51 | Primer edificio colocado por mi cuenta. Al soltarlo el mapa se pone gris con rejilla y hay que confirmar con ✓ (o girar, o cancelar) |
| 8:00-9:04 | Falta material: el panel marca «arcilla 0/2» y una **lupa** me lleva a la cantera. Fabricar una mezcla tarda **10 s**; saltarla cuesta 1 gema |
| 10-26 | Tareas de una en una, todas del mismo tipo («Empieza a mejorar: Casa lujosa», «Construye un edificio: Casa de la ciudad»), cada una paga 10 de experiencia y 30 monedas |
| 26:36 | Final: sigo en nivel 3, 44 habitantes, unas 1 200 monedas, 16 gemas |

- **Cómo se enseña.** Una instrucción cada vez, una mano blanca que señala dónde pulsar y el resto de botones escondidos. Los botones de abajo y los contadores de arriba van apareciendo; la interfaz completa no se ve hasta el minuto 6. Lo malo: mucho texto en letra pequeña (pulsé «Continuar» 16 veces en seis minutos).
- **Cómo se aceleran las esperas.** Con gemas (cristales), la moneda escasa. El botón de saltar está en el mismo panel del reloj.
- **Qué se hace mientras se espera.** Con obras de 5-10 s, nada. La espera real es otra: reunir arcilla de una en una. La lista de tareas dice siempre qué toca.
- **Sensación de progreso.** El dibujo de la casa cambia en cada fase; contador de habitantes junto al retrato; barra del día con cofre; catálogo donde se ven en gris los edificios futuros con «Nivel necesario: 11, 20, 27, 37, 50».
- **Precios vistos** (útiles para nuestra economía): casa 50; bebedero 60; talleres 200 y 300; pozo 3 000 (nivel 11); herramientas 2 300 (nivel 15); minería 2 500 (nivel 16); a partir del nivel 18 ya salen 10 000, 24 000, 85 000 y 500 000.
- **Cuando se acaba la novedad.** Durante el tutorial pasa algo nuevo cada 30-60 s. Desde el minuto 6, una tarea cada 1-3 minutos y todas del mismo tipo. Hacia el minuto 12 ya era repetición: del 6 al 26 no subí de nivel y lo único nuevo fue otro modelo de casa. Parte de esa lentitud es mía (jugaba dos juegos a la vez y el navegador iba a tirones), pero la monotonía de las tareas es del juego.
- **Ratón y teclado.** Todo es ratón; no hay ni una tecla. Arrastrar la tarjeta desde el catálogo me falló varias veces (si el arrastre empieza en horizontal, mueve el catálogo en vez de sacar el edificio) y un edificio lejos del camino no se puede confirmar sin que el juego explique por qué.

### 3.2 Country Life Meadows (18,2 min): la granja que te manda a casa

Granja en vista inclinada, dibujo realista.

| Tiempo | Qué pasa |
|---|---|
| 0:00-0:47 | Carga |
| 0:47-1:40 | Película de presentación (una granjera, una vaca, una caravana). Hay botón «Omitir» |
| 2:01 | Primera instrucción: «¡Ahora, toma! Esta es la Llave de la trampa. ¡Libera tú a las gallinas!» |
| 2:12-4:10 | **Atasco.** El dibujo de la llave se pega al cursor, pero ni el clic ni el arrastre abren las jaulas; funcionó el doble clic. Casi dos minutos perdidos en un gesto que nadie explica |
| 4:10-6:50 | Más escenas guiadas, que no anoté con detalle |
| 6:52 | **Primera subida de nivel:** cinta «Level UP!», «Ahora disponible en el nivel 2»: 150 monedas, un manzano y una bolsa de moneda especial, más un juego de adivinar una carta «para ganar el doble» |
| 7:11 | Aparece de golpe **toda la interfaz**: unos 25 botones (siete cajas de regalo, pestañas «Chat», «Vecinos», «Mentores» y «Competiciones», mapa, correo, lupas…) y la misión «Cosecha todas las plantas 0/18» |
| 7:11-16:50 | Cosechar «haciendo clic y arrastrando» sobre el trigo. Entre medias saltan avisos de «Vecinos» y «Correo nuevo» |
| 17:00 | **Primera compra por mi cuenta:** semillas de trébol, 15 monedas cada una |
| 17:21 | **Primera espera: «Trébol, etapa 1/5. Quedan 3 h 59 min».** |
| 17:44-18:00 | Tienda: todo lo demás está cerrado por nivel (trigo nivel 3, maíz 5, gallina 6, corral 6, vaca 9, invernadero 10, molino 15…) |

- **La lección principal.** En el minuto 17 lo único que podía plantar tardaba **cuatro horas**. El juego está hecho para entrar un rato varias veces al día; en una sesión suelta de clase el alumno se quedaría sin nada que hacer antes de acabar.
- **Cómo se acelera.** Junto al tiempo que falta hay un icono de bidón; no llegué a comprobar qué hace **(no verificado)**.
- **Lo que sí funciona.** Pasar el ratón por encima de un cultivo enseña cuánto falta y en qué etapa va («etapa 1/5»): el reloj está en el propio objeto, no en un menú.
- **Lo que no.** La avalancha de botones del minuto 7, las ventanas sociales que tapan el juego, el gesto de la llave y el arrastre para cosechar (con ratón es lento e impreciso; está pensado para pasar el dedo).

### 3.3 Idle Bakery Cafe (15,2 min): la panadería del barrio

Panadería en 3D de colores, vista inclinada. Llevas a un panadero con gorro.

| Tiempo | Qué pasa |
|---|---|
| 0:00-1:00 | Carga (lenta en mi navegador) |
| 1:06 | **Primer segundo de juego:** ya estás dentro, con el horno sacando pan solo, clientes haciendo cola en la calle y una misión arriba **casi terminada**: «Hornea 5 panes: 4/5». Un rótulo: «Arrastra o usa WASD / las flechas para andar» |
| 1:32 | Cobro la primera misión (25 $) sin haber hecho casi nada |
| 1:56-2:28 | Primera vuelta completa: horno → vitrina → caja. Cada cliente lleva un bocadillo con su pedido («pan ×2») y al cobrar deja billetes sobre el mostrador |
| ≈4:50 | **Primera compra:** una mesa. Se compra poniéndose encima de una casilla marcada en el suelo; la misión que la pide paga 40 $ |
| 5:24 | **Primera mejora:** precio del pan de 5 $ a 6 $ (38 $). Otras: tiempo de horneado 2,2 s → 1,9 s (30 $), tamaño de la bandeja 6 → 9 (24 $) |
| 14:50 | Final: sigo en nivel 1 (9 de 12 estrellas), 88 $. El horno de galletas se abre en el nivel 2 y no llegué |

- **No hay obras que tarden.** Todo es instantáneo; la «espera» es reunir dinero andando. El único reloj es un reto con cuenta atrás (un icono de diana que marcaba 4:43 y bajaba).
- **Cómo se acelera.** Con anuncios: botones fijos «×2 dinero» y «Velocidad», y casi cada mejora tiene dos botones, «GRATIS» (viendo un vídeo) o pagar con dinero del juego.
- **Retos del día:** «Juega 5 minutos: +3 gemas», «Atiende a 40 clientes», «Vende 80 dulces», «Completa todos hoy: +3 gemas», y debajo «Nuevos retos en 2 h 15 min».
- **Qué se hace mientras se espera.** No se espera nunca: las manos están ocupadas cada dos segundos.
- **Ratón y teclado.** Es el que mejor va con teclado (WASD). Con el ratón hay que arrastrar un mando redondo en pantalla, pensado para el pulgar.
- **Ritmo.** En 15 minutos solo vi un producto (pan), una mesa y cinco o seis mejoras de números. La novedad se acabó hacia el minuto 6.

### 3.4 Obby Tycoon Build the City (15,8 min): el tycoon al estilo Roblox

Muñeco de bloques visto desde atrás, en un solar amarillo. Es una copia web de los tycoons de Roblox.

| Tiempo | Qué pasa |
|---|---|
| 0:00-0:20 | Carga |
| 0:21 | **Primer segundo:** el muñeco, un solar vacío y **flechas verdes pintadas en el suelo** que llevan a un botón redondo. Ni menú ni texto de bienvenida |
| 0:34-0:43 | **Primera compra:** pisar el botón. Aparece al instante un cajero que suelta billetes |
| 0:51 | **Primer trabajador:** rótulo «Compra un trabajador para minar automáticamente». Pisas otro botón y aparece un muñeco con chistera que trabaja solo |
| 1:13 | Primera mejora: una alfombra amarilla con el precio escrito en letras enormes en el suelo («Upgrade 2 k») |
| 1:41-2:08 | Tres paneles: **premio diario** (día 1: 1 000 … día 7: 500 000), **premios por tiempo jugado** (500 al entrar, 1 000 a los 11 s, 5 000 a los 3 min, 100 000 a los 58 min, con el aviso «¡Salir reinicia el progreso!») y una **ruleta** (de 0 a 25 000) que se puede girar cada 5 minutos |
| 6:26 | 29 700 monedas; la mejora ya cuesta 20 000 |
| 15:30 | 70 000 monedas; la mejora cuesta 30 000. El solar sigue casi vacío |

- **No hay obras que tarden:** lo comprado aparece al instante. La espera es que suba el contador.
- **Cómo se «acelera».** Recogiendo a mano los billetes que caen al suelo, girando la ruleta y cobrando los premios por tiempo. Es decir, **quedándose más rato**.
- **Lo que engancha de entrada.** En 51 segundos ya hay algo que trabaja solo para ti. Los números se disparan (de 3 000 a 70 000 en un cuarto de hora).
- **Cuando se acaba la novedad.** Hacia el minuto 6: el resto es esperar y pisar la misma alfombra. Sin guía, me perdí en el césped buscando el siguiente botón.
- **Ratón y teclado.** WASD para andar, el ratón gira la cámara (el juego «captura» el cursor) y cada botón de la pantalla lleva dibujada su tecla (T, Y, Q, U). Es el manejo que un alumno que juega a Roblox ya conoce.

### 3.5 Monkey Mart (7,3 min): el supermercado

Dibujo plano y muy simpático. Un mono con sombrero lleva una tienda de plátanos.

| Tiempo | Qué pasa |
|---|---|
| 0:08 | **Primer segundo:** el mono, el cartel «Monkey Mart», una casilla en el suelo con el precio «100», una flecha verde y un único rótulo: «Usa las flechas para moverte». Empiezas con 350 monedas |
| 0:30-1:03 | **Tres compras** seguidas quedándose de pie sobre cada casilla (expositor, caja y platanera) |
| 1:13-1:28 | Primera vuelta: recoger plátanos, llenar el expositor (marcador «0/3»), cobrar en la caja. Los clientes son monos con cascos y sombreros distintos y un bocadillo con lo que quieren |
| 1:34 | Pantalla de mejoras: «Jugador: llevar más, nivel 1, GRATIS» y siluetas con «?» de los ayudantes que vendrán |
| 1:49 | **Personalización:** pantalla de sombreros. Uno es gratis; los demás, 30-100 gemas |
| Desde ≈4:30 | En el suelo, unas botas con el rótulo «2 min ▶» (vídeo a cambio de correr más dos minutos) y, más tarde, una hucha «+40 ▶» |
| 5:45 | Tienda: dinero a cambio de gemas y «Oferta diaria: se renueva en 2 h 1 min» |

- Es el que **antes deja jugar** (8 segundos) y el que menos lee: un niño que no sepa leer lo entiende.
- No hay obras que tarden. El dinero se me quedó en 80 por mi recorrido torpe, así que no vi el segundo cultivo ni los ayudantes **(no verificado)**.

### 3.6 Teacher Simulator (6,4 min): hacer de maestro

No es de gestión, pero es el único con un aula de verdad.

| Tiempo | Qué pasa |
|---|---|
| 0:18 | **Primera pantalla:** «Elige a tu profe» (dos personajes) |
| 1:44 | Aula vista desde la mesa del maestro, seis alumnos. Botón «Pregunta a la clase» |
| 2:20 | Sale la pregunta («¿Qué animal es rosa?»), los alumnos levantan la mano con flechas rojas encima y eliges a quién preguntar |
| 2:46 | El alumno contesta («¿La vaca?») y **tú corriges** con dos botones grandes, ✗ y ✓. La clase reacciona con caritas |
| 3:22 | Arriba hay una **barra con una campana** que se va llenando: cuando llega al final suena el timbre |
| 4:23-4:33 | Resumen: «Perfecto. 2 preguntas bien respondidas», confeti, «Sueldo ganado: 134 $» y dos botones: «Doble ×2» (con anuncio) o «Recoger». Arriba, «Día 1» con dos puntos (dos actividades por día) |
| 4:55-5:30 | Segunda actividad: corregir una ficha **dibujando con el ratón** un visto o una cruz en cada casilla |

- Dos ideas valiosas: **el jugador es quien corrige** las respuestas de otros, y la clase es un tramo corto con principio y final, marcado por una barra con campana y cerrado con un resumen.
- No vi tienda ni mejoras del aula en 6 minutos **(no verificado)**.

## 4. Tabla comparativa

Tiempos desde que se abre la página (incluyen la carga). «—» significa que no existe; «n. v.», no verificado.

| | Empire City | Country Life | Idle Bakery | Obby Tycoon | Monkey Mart | Teacher Sim. |
|---|---|---|---|---|---|---|
| Se empieza a jugar | 0:28 | 2:01 | 1:06 | 0:21 | **0:08** | 0:18 |
| Primera compra | 0:54 | 17:00 | ≈4:50 | 0:43 | **0:30** | n. v. |
| Primer personaje | 0:28 (guía) | 0:47 (película) | 1:06 (clientes) | 0:51 (trabajador) | 1:15 (clientes) | 0:18 (profe) |
| Primera obra con espera | 2:48 (5 s) | 17:21 (4 h) | — | — | — | — |
| Esperas vistas | 5 s, 10 s, 4 min 56 s | 4 h | 2 s por pan | — | — | — |
| Cómo se acelera | Gemas; la primera, gratis | n. v. | Anuncios | Quedarse más rato, ruleta | Anuncios | Anuncio (×2 sueldo) |
| Primera subida de nivel | 3:02 | 6:52 | No en 15 min | — | n. v. | — |
| Fin del tutorial | 5:56 | 7:11 | Sin tutorial aparte | Sin tutorial | Sin tutorial | Sin tutorial |
| Texto que hay que leer | Mucho, letra pequeña | Bastante | Poco | Casi nada | **Nada** | Poco |
| Se maneja con | Ratón (arrastrar) | Ratón (arrastrar) | Teclado o ratón | Teclado + ratón | Teclado | Ratón |
| Pensado para | Ordenador y móvil | Dedo | Dedo | Ordenador | Los dos | Dedo |
| La novedad dura | ~12 min | ~7 min | ~6 min | ~6 min | n. v. | n. v. |
| Ganchos para volver cada día | Cofre del día, pase | Vecinos, competiciones | Retos diarios | Calendario de 7 días, ruleta, «salir reinicia» | Oferta diaria | n. v. |

**Lo que se repite en todos:**
1. Algo se mueve en pantalla desde el primer segundo (carros, clientes, billetes).
2. La primera compra es obligada y está señalada con una flecha o una mano. En los juegos con personaje se compra **pisando una casilla que lleva el precio escrito**: el mundo es la tienda.
3. El dinero se ve físicamente: billetes en el mostrador, globo sobre la cantera, monedas que vuelan al contador.
4. Los personajes llevan un **bocadillo con lo que piden** («pan ×2», «plátanos 2/3»).
5. Subir de nivel es una pantalla entera con «ahora tienes disponible…».
6. Ninguno castiga un fallo, porque en ninguno se puede fallar nada.
7. Ninguno enseña nada: no hay una sola decisión que exija pensar.

## 5. Dónde cabe una actividad de matemáticas y dónde rompería el ritmo

**Cabe (huecos reales vistos en pantalla):**

| Hueco | Dónde se vio | Cómo sería en nuestro juego |
|---|---|---|
| El panel de la obra con su reloj y un botón al lado | Empire City, 4:02 («4 min 56 s» + «Gratis») | El mismo panel con un botón «Dar clase para adelantar»: una ronda corta y la barra salta |
| El momento «te falta material» | Empire City, 8:00 («arcilla 0/2» + lupa) | «Tienes 37, hacen falta 60: ¿cuánto falta?» antes de ir a buscarlo. Es matemática tácita, sin ronda |
| La casilla vacía con el precio pintado | Monkey Mart, Bakery, Obby Tycoon | Solar con su precio: «¿te alcanza?», «¿cuánto te sobra?» |
| El bocadillo del cliente | Bakery («pan ×2»), Monkey Mart | En el barrio, el bocadillo ES el enunciado: «3 barras a 85 cts» y el alumno cobra y da el cambio |
| La cola de fabricación | Empire City (2 huecos, 10 s cada uno) | Pedidos del tablón: «prepara 4 lotes de 6» |
| El resumen de fin de tramo | Teacher Simulator («Sueldo: 134 $», «Doble ×2») | El «doble» se gana con una ronda de matemáticas, no con un anuncio |
| El turbo temporal | Monkey Mart (botas «2 min ▶») | Turbo de 2 minutos de juego por una ronda bien hecha |
| Corregir a otro | Teacher Simulator (✓/✗) | Formato «¿está bien?»: un alumno del cole da un resultado y el jugador lo valida o lo arregla |

**Rompería el ritmo:**
- En mitad de un recorrido con personaje (panadería, supermercado): las manos están ocupadas cada dos segundos y no hay pausa natural. Por eso no conviene que nuestro juego sea de caminar.
- Mientras se coloca un edificio (mapa en gris, esperando el ✓).
- Encima de la pantalla de subida de nivel o de una inauguración: es el premio y no se interrumpe.
- Como peaje **antes** de la primera compra: en todos los juegos la primera compra es un regalo.
- Como ventana que salta sola. La única ventana que me saltó sin pedirla (el pase de pago de Empire City, minuto 6:30) fue lo más molesto de toda la tarde. La ronda de matemáticas la tiene que abrir siempre el alumno.

## 6. Qué significa «épico» a los 9 años

### 6.1 A qué juegan (datos con fuente)

- **España, encuesta oficial.** El estudio «Infancia, adolescencia y bienestar digital» (UNICEF España, Red.es, Universidad de Santiago y Consejo de Ingeniería Informática; presentado el 11-11-2025; 93 153 participantes, 75 329 tras depurar, de 5.º de Primaria a FP, es decir, **desde los 10 años**; solo el 26,9 % era de Primaria) dice que en Primaria el 62,5 % juega al menos una vez por semana y que los videojuegos más jugados son **Brawl Stars (47,4 %), Fortnite (45,9 %), Roblox (38,5 %), Minecraft (34,7 %) y EA Sports FC (30,2 %)**. Juegan sobre todo en consola (65,3 %) y móvil (64 %); en ordenador, el 36 %. Uno de cada cuatro jugadores (26,3 %) gasta dinero todos los meses en objetos del juego. El dato de juegos es de todas las edades de la muestra, no solo de Primaria.
- **España, datos de uso.** Informe anual 2025 de Qustodio (publicado el 26-1-2026; familias que usan su control parental, de 4 a 18 años, no es una muestra representativa): en el móvil, Roblox ocupa 63 minutos al día, Clash Royale 22, Brawl Stars 20, Among Us 15 y Stumble Guys 15. Un estudio suyo anterior (agosto de 2020) daba para los **4-9 años** el orden Roblox, Brawl Stars y Minecraft; es antiguo, pero es el único con ese tramo de edad.
- **Dentro de Roblox.** Según la propia Roblox (16-12-2025), lo más buscado de 2025 fue **Brookhaven** (juego de rol de vida en un pueblo), **Grow a Garden** (plantar, esperar y vender) y **Steal a Brainrot** (coleccionar personajes absurdos que dan dinero y robárselos a otros). Grow a Garden pasó de 21,6 millones de jugadores a la vez y Steal a Brainrot de 25 millones. Dos de los tres son juegos de gestión y colección.
- **No hay ningún dato español específico de 8-9 años** (3.º y 4.º). Todo lo anterior es de edades vecinas. Además, las fuentes no coinciden en cuántos usuarios de Roblox son niños (un 35 % de 13 años o menos según una, un 40 % menor de 12 según otra).

### 6.2 Qué rasgos les resultan épicos

| Rasgo | Dónde se ve | Fuente |
|---|---|---|
| **Lo mío se ve y se enseña** | En Steal a Brainrot cualquiera puede mirar tu base y ver cuánto vale tu colección; en Grow a Garden se presume de jardín | Tecnobits (21-10-2025); BBC citada por games.gg (22-6-2025): un niño de 10 años dice que le gusta competir por el mejor jardín |
| **Mi personaje** | En Roblox los avatares se cambian 274 millones de veces al día. En Monkey Mart el sombrero llega en el segundo 109; Teacher Simulator empieza eligiendo profe | Roblox (16-12-2025); visto al jugar |
| **Sorpresa y rarezas** | «Parte de la diversión es no saber qué planta va a salir»; personajes raros y «mutaciones»; en Brawl Stars, cajas con cinco grados de rareza | BBC/games.gg; Sportskeeda sobre Brawl Stars |
| **Humor absurdo** | Un tiburón con zapatillas, monos con casco, cangrejos paseando por la tienda | Tecnobits; visto al jugar |
| **Que trabaje solo para mí** | Comprar un trabajador en el segundo 51; ayudantes que se desbloquean; plantas que crecen sin estar conectado | Visto al jugar; games.gg |
| **Poder que crece a la vista** | De 3 000 a 70 000 monedas en 15 minutos; calendario que promete 500 000 | Visto al jugar |
| **Es el juego de mis amigos** | Un niño de 8 años lo define como «un juego tranquilo y divertido al que también juegan sus amigos del cole» | BBC/games.gg |
| **Elegir yo** | Autonomía, creatividad e identidad son tres de las ocho dimensiones del bienestar en el juego digital según el marco RITEC-8, hecho con 787 niños de 8 a 12 años en 18 países | UNICEF y Grupo LEGO |

**Tres avisos.**
1. Varios de estos rasgos son también los ganchos que hay que evitar: la sorpresa pagada con dinero real es un juego de azar, «robar» a otros hace llorar a niños (el artículo de Tecnobits cita un vídeo de un niño llorando con 36 millones de visitas) y los números gigantes son incompatibles con el tope de 9 999 del currículo.
2. De lo que jugué, **nada del estilo «realista y pequeño» (Empire City, Country Life) me pareció épico**: mucha letra, personas del tamaño de hormigas. Lo que tenía chispa eran los personajes grandes y expresivos de Monkey Mart y la panadería. Es una impresión de adulto, no un dato.
3. Lo que es épico para el alumnado de Pablo solo lo saben ellos. Una pregunta de cinco minutos en clase («¿a qué juegas y qué es lo que más te mola?») vale más que este apartado.

## 7. Consecuencias concretas para nuestro juego

Pensadas para sesiones sueltas de 20-30 minutos en ordenador, no diarias. Entre paréntesis, la relación con la síntesis (`juego-gestion-sintesis-y-critica.md`).

**El reloj y la sesión**
1. **Ninguna obra dura más de unos 5 minutos de juego**, y la mayoría entre 20 segundos y 2 minutos. Las esperas reales del género (4 h en la granja) dejan al alumno sin nada que hacer a mitad de sesión. Confirma el reloj de juego dentro de jornadas (contradicción 2).
2. **La primera obra tarda 5 segundos y la segunda unos 5 minutos**, como en Empire City. La segunda es el momento exacto de presentar «dar clase para adelantar», y esa primera vez tiene que salir bien seguro.
3. **La jornada lleva una barra con campana** que se llena, como en Teacher Simulator, y acaba con un resumen: qué se construyó, cuántas actividades salieron bien, qué se ganó. Es el final natural que piden los documentos de economía y de ética.
4. **Al abrir el juego, un recordatorio de dónde lo dejaste** («la última vez inauguraste el comedor; hoy toca…»). Ningún juego probado lo hace porque todos cuentan con que vuelves cada día; nosotros volvemos a los 2-7 días.
5. **Una cosa nueva garantizada en cada sesión** (un edificio, un personaje o una zona). En todos los juegos la novedad se agotó entre el minuto 6 y el 12; con sesiones separadas por días, cada una debe tener su estreno.
6. **La sesión en tres actos:** recoger y decidir (0-5 min), obras y rondas (5-20 min), inauguración y timbre (20-25 min). Empire City no tiene acto final y por eso los últimos 14 minutos fueron planos.

**Los primeros minutos**
7. **Se juega antes de 20 segundos y se compra antes del minuto 1** (Monkey Mart: 8 s y 30 s; Obby Tycoon: 21 s y 43 s; Empire City: 28 s y 54 s). Nada de película inicial: Country Life tardó 2 minutos en dejar tocar algo.
8. **La primera misión está casi hecha al llegar** («4 de 5 panes»): se cobra un premio en el primer minuto sin esfuerzo y se entiende cómo funcionan las misiones.
9. **Una instrucción cada vez, con una mano que señala, y los botones aparecen de uno en uno.** Tope de 12 palabras por bocadillo y letra grande: Empire City acierta en el método y falla en la cantidad de texto.
10. **Nunca un gesto que haya que adivinar** (la llave de la granja) ni reglas calladas (el edificio que no se deja confirmar lejos del camino). Si algo no se puede, el juego dice por qué.

**El manejo en ordenador**
11. **Clic y clic, no arrastrar.** Arrastrar me falló en los dos juegos que lo exigen. En un ordenador de aula: clic en el solar, sale qué se puede construir, clic para elegir. Colocar no pide confirmación aparte.
12. **Cada botón enseña su tecla**, como en Obby Tycoon (T, Y, Q, U). Las respuestas de matemáticas, con el teclado numérico y la tecla Intro; ninguno de los juegos probados aprovecha el teclado para otra cosa que andar.
13. **Mapa con solares fijos, no un personaje que camina con WASD.** Los tycoons de hoy son de caminar y eso tiene gancho, pero no dejan ni un segundo libre para pensar y obligan a 3D. Sí se puede copiar la sensación: un avatar del alumno visible en el mapa, que va andando solo al edificio que se pulsa (contradicción 8 y decisión 6).

**El mundo y la economía**
14. **Cada solar vacío lleva su precio pintado y dice cuánto falta** («faltan 37»). El mundo es la tienda, como en Monkey Mart, y cada vistazo al mapa es una resta (idea 1 de la síntesis).
15. **Los clientes del barrio llevan el pedido en un bocadillo, y ese bocadillo es el enunciado del problema.** La panadería y el supermercado ya lo hacen con «pan ×2»; nosotros añadimos precio y cambio. Es la forma más natural de los «juegos de cuentas» que pidió Pablo.
16. **Los precios de un constructor comercial caben en 9 999 hasta su nivel 16, más o menos** (50, 60, 200, 300, 2 300, 2 500, 3 000) y se disparan después (10 000 en el nivel 18, 500 000 en el 37). Apoya la economía casi lineal con capítulos (contradicción 5): un capítulo nuestro equivale a ese primer tramo.
17. **El crecimiento se ve en el dibujo y en la gente, no en la cifra.** No podemos dar la emoción de pasar de 3 000 a 70 000; sí la de ver cambiar el edificio en cada fase (Empire City) y llenarse el patio de alumnado. Confirma los tres aspectos por edificio principal.
18. **Subir de nivel o inaugurar es una pantalla entera** con «ahora tienes disponible…» y tres cosas nuevas a la vista. Ahí va el espectáculo (cinta, confeti, placa con el nombre del alumno) y ahí no se pregunta nada.
19. **Una lista de tareas corta con un botón «llévame»** (la lupa de Empire City) que centra el mapa donde hay que actuar. Tras varios días sin jugar es lo que evita el «¿y ahora qué hago?» que me dejó perdido en Obby Tycoon.

**Lo épico y lo que se descarta**
20. **Personalizar el avatar en los dos primeros minutos** (un sombrero gratis, como en Monkey Mart) y que los adornos se ganen con matemáticas, nunca por azar ni pagando.
21. **Personajes grandes, expresivos y con humor** (caritas, bocadillos, algún animal absurdo por el patio). El estilo realista de letra pequeña fue el menos atractivo de los seis. Dato para el lote 0 de arte (contradicción 8 y hueco 7).
22. **El alumno también corrige.** Añadir el formato «¿está bien?» de Teacher Simulator: un alumno del cole da un resultado y el jugador lo marca con ✓ o ✗ y, si está mal, lo arregla. Encaja con los criterios de comprobar y validar soluciones y con el maestro como director.
23. **Se quedan fuera, sin versión «suave»:** calendario de premios de 7 días, premios por minutos conectado, el aviso «salir reinicia el progreso», la ruleta con reloj, las ofertas que se renuevan en dos horas, los retos «juega 5 minutos», las ventanas que saltan solas y el «doble» por ver un anuncio. Son justo lo que castiga a quien no se conecta (contradicción 16).

## 8. Lo que sigue sin verificar

- Hay Day, Township, Two Point Campus, Pocket Academy, DragonBox Big Numbers y Roblox: no se han jugado. Habría que hacerlo en un móvil o tableta de verdad, o con Pablo.
- Qué pasa al volver al día siguiente en cualquiera de los seis juegos (producción con el juego cerrado, premios de regreso).
- Cómo se acelera una cosecha en Country Life Meadows y cuánto cuesta.
- El segundo cultivo y los ayudantes de Monkey Mart, la tienda de Teacher Simulator y el nivel 2 de Idle Bakery Cafe.
- Sonido y música de todos.
- Los tiempos con un niño real: los míos son un máximo.
- Qué considera épico el alumnado de Pablo: el apartado 6 se apoya en datos de 10 años en adelante y en prensa.

## Fuentes

Juegos (jugados el 28-11-2026): direcciones en la tabla del apartado 2.

Datos sobre a qué juegan:
- UNICEF España, Red.es, Universidad de Santiago de Compostela y Consejo General de Colegios de Ingeniería Informática, «Infancia, adolescencia y bienestar digital» (noviembre de 2025), capítulo 8: https://www.lamoncloa.gob.es/presidente/actividades/Documents/2025/111125-Informe-InfanciaDigital-Alumnado.pdf
- Qustodio, informe anual 2025 «Perdidos en el scroll» (26-1-2026): https://www.qustodio.com/es/research/annual-report-2025/
- Qustodio, «Aumenta en un 45 % el tiempo que pasan los menores españoles en apps de videojuegos» (27-8-2020): https://www.qustodio.com/es/research/menores-tiempo-en-apps-videojuegos
- Roblox, resumen de búsquedas de 2025 (16-12-2025): https://about.roblox.com/es/newsroom/2025/12/roblox-replay-decoded-search-style
- games.gg, «¿Es Grow a Garden el juego más popular de Roblox?» (22-6-2025, recoge un reportaje de la BBC): https://games.gg/es/news/es-grow-a-garden-el-juego-mas-popular-de-roblox/
- Tecnobits, «Steal a Brainrot: qué es y por qué enloquece a millones de niños» (21-10-2025): https://tecnobits.net/steal-a-brainrot-que-es-y-por-que-enloquece-a-millones-de-ninos/
- Sportskeeda, probabilidades de las cajas de Brawl Stars: https://sportskeeda.com/esports/starr-drop-rates-brawl-stars-explained
- UNICEF y Grupo LEGO, proyecto RITEC (marco RITEC-8): https://www.unicef.org/childrightsandbusiness/workstreams/responsible-technology/online-gaming/ritec-design-toolbox
- Ofcom (Reino Unido), tendencias 2025 de la vida en línea de los menores (Roblox llega al 61 % de los de 8 a 14 años; solo como contexto): https://www.ofcom.org.uk/media-use-and-attitudes/media-habits-children/top-trends-from-our-latest-look-at-uk-childrens-online-lives
