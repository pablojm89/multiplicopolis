# Referentes de gestión, construcción e «idle» jugados de verdad en el navegador

**Resumen (conclusión):** Se han abierto y jugado 10 juegos web con Playwright (28-11-2026); 5 a fondo (Kittens Game, A Dark Room, Universal Paperclips, Trimps y Evolve, entre 11 y 22 minutos cada uno) y 5 en sesiones cortas (Theresmore, Idle Magic Academy Tycoon —un «tycoon» de escuela en español—, micropolisJS, CivClicker e IsoCity).
Los que enganchan hacen todos lo mismo: empiezan con **un único botón**, la primera compra llega en **2-21 segundos**, la primera automatización antes del **minuto 1**, y durante los 5 primeros minutos aparece algo nuevo cada **10-60 segundos**; los precios crecen con una razón pequeña (×1,10-1,15 por unidad) y la interfaz dice siempre «cuánto falta».
El juego de escuela es el que confirma la mecánica que pide Pablo: obra con temporizador de **5 minutos** y dos botones «Reducir» (ver un vídeo o pagar gemas), más un «+100 % de ganancias durante 10 min» por ver un anuncio. **Esos dos huecos (acelerar una obra y activar un turbo temporal) son exactamente donde debe ir la actividad de matemáticas.**
Lo que no hay que copiar: castigos (gatitos que mueren de hambre, aldea parada por inanición), todo visible desde el segundo 0, reglas ocultas, letra diminuta y esperas de 10 minutos sin nada que hacer.

---

## 1. Cómo se ha hecho (y sus límites)

- **Herramienta:** Playwright (Chromium sin cabeza), ventana 1280×800, `deviceScaleFactor` 1. Cada juego se abrió desde cero (sin partida guardada), se interactuó con clics reales y se hicieron capturas en cada cambio de interfaz, que se han revisado una a una. Las capturas y registros son temporales (no están en el repo).
- **Ritmo de clic:** el «jugador» automático pulsa unas **4-5 veces por segundo**, parecido a un adulto impaciente. Un niño de 8-9 años en tableta irá más lento, así que **los tiempos de este documento son un mínimo**, no una media.
- **Tiempos:** segundos reales desde el primer clic. Cuando el retraso es culpa de mi jugador automático y no del juego, se indica.
- **Código fuente:** se han leído los ficheros abiertos de Universal Paperclips (`main.js`, `projects.js`), A Dark Room (`room.js`, `outside.js`), Trimps (`config.js`) y Evolve (`actions.js`); en Kittens Game se han leído los datos de precio del propio objeto del juego en ejecución. Las fórmulas de la sección 4 salen de ahí y coinciden con los precios observados.
- **Lo que no se pudo:** Cookie Clicker devuelve 403; el CivClicker original (SourceForge) lo bloquea Cloudflare y se jugó un «fork» en GitHub Pages; en Evolve la fase de civilización solo se vio el arranque (el navegador se cerró por límite de tiempo); en Trimps mi jugador se atascó en el minuto 5 por un «tooltip» que tapaba un botón.
- **No verificado:** las ganancias sin conexión y los anuncios de Idle Magic Academy Tycoon (no se vio ningún vídeo ni se cerró y reabrió la partida); las razones de coste de Theresmore (inferidas de 2-3 precios, sin leer su código); los juegos de construcción de itch.io (no se probó ninguno).

## 2. Juegos probados

| # | Juego | URL | Tipo | Tiempo jugado | Estado |
|---|---|---|---|---|---|
| 1 | Kittens Game | kittensgame.com/web | Aldea de recursos, texto | 14 min + 5 min previos | A fondo |
| 2 | A Dark Room (en español) | adarkroom.doublespeakgames.com/?lang=es | Narrativo con recursos | 14 min + 3 min previos | A fondo |
| 3 | Universal Paperclips | decisionproblem.com/paperclips | Fábrica y precios | 12 min | A fondo |
| 4 | Trimps | trimps.github.io | Aldea + cola de obras + combate | 11 min (útiles los 5 primeros) | A fondo |
| 5 | Evolve | pmotschmann.github.io/Evolve | Evolución y luego civilización | 22 min | A fondo (fase 1) |
| 6 | Theresmore | theresmoregame.com/play | Aldea con investigación | 5 min + 9 min sin tocar | Media |
| 7 | Idle Magic Academy Tycoon | crazygames.com/game/idle-magic-academy-tycoon | «Tycoon» de escuela, isométrico, en español | 14 min | Media |
| 8 | micropolisJS | graememcc.github.io/micropolisJS | Simulador de ciudad con mapa (SimCity clásico) | 4 min | Corta |
| 9 | CivClicker 1.4.0 («fork») | deathraygames.github.io/civ-clicker | Aldea de recursos, todo en tablas | 7 min | Corta |
| 10 | IsoCity | victorribeiro.com/isocity | Maqueta isométrica sin economía | 3 min | Corta |
| — | Cookie Clicker | orteil.dashnet.org/cookieclicker | — | — | Bloqueado (403), no jugado |

## 3. Cómo se vive cada uno

### 3.1 Kittens Game (jugado a fondo)

**Primer minuto.** Pantalla casi vacía: dos botones («Gather catnip» activo y «Refine catnip» en gris) y una frase: «You are a kitten in a catnip forest». A los primeros clics aparece el contador de hierba gatera y un tercer botón, «Catnip Field». Con 12 clics (segundo 3) se compra el primer campo y la hierba empieza a subir sola. En 37 segundos ya había 15 campos; en el minuto 1, 21 campos y +19,69 por segundo.

| Segundo | Qué pasa |
|---|---|
| 0 | 2 botones, ningún recurso a la vista |
| 1 | Aparece el recurso «catnip» y el botón «Catnip Field» |
| 3 | 1.ª compra (campo n.º 1, 10 de catnip) |
| 62 | 1.er recurso nuevo: madera (se «refina»: 100 catnip → 1 madera) |
| 72 | Aparece «Hut» (cabaña) al tener 2 de madera |
| 83 | 1.ª cabaña (5 de madera) |
| 84 | Aparece una **pestaña nueva** («Outpost») y el recurso «kittens 0/2» |
| 103 | Llega el primer gatito; la pestaña pasa a llamarse «Small Village (1)» |
| 121 | Aparece «Library» (25 de madera) |
| 214 | 1.ª biblioteca → pestaña «Science» |
| 601 | Pestaña «Achievements» (primer logro) |

**Qué números suben.** Columna fija a la izquierda con una fila por recurso: cantidad, tope en gris («/5000»), ritmo por segundo («+8.31/s») y modificador de estación en verde («[+50%]»). La cantidad se pone naranja cuando llega al tope.

**Cómo enseña.** Sin tutorial. Cada botón tiene un «tooltip» con descripción, precio, efecto («Catnip production: 0.63/sec») y una frase de humor. Los botones que no se pueden pagar están en gris pero **se ven** (sabes qué viene después). Hay filtros «All · Available · Enabled…» cuando la lista crece.

**Esperas.** No hay temporizadores: se espera a que el número llegue. La primera espera de verdad es la madera (cada cabaña y biblioteca pide más y solo entra a +0,36/s con 4 leñadores).

**Lo malo.** Hay estaciones: en invierno la producción de hierba baja un 75 %. Mi jugador puso todos los gatitos de leñadores y **murieron de hambre al menos 15 veces** («1 kitten starved to death»). Para un adulto es parte de la gracia; para un niño de 8 años es frustración pura. En 14 minutos hicieron falta 3.708 clics.

**Lo que hace volver.** Los gatitos van llegando solos con el tiempo, el siguiente edificio siempre está a la vista y hay un botón sorpresa con cuenta atrás («Observe the sky») que solo dura unos segundos.

### 3.2 A Dark Room, en español (jugado a fondo)

**Primer minuto.** Un solo botón: «encender hoguera». Al pulsarlo aparece «avivar el fuego», que se queda gris 10 segundos mientras una barra se vacía dentro del propio botón. A la izquierda, un diario de frases cortas que se van difuminando («la habitación está fría», «un extraño en harapos se tropieza en la puerta»). A los 45 segundos aparece en la cabecera un segundo lugar, «Un Bosque Silencioso», con el botón «recoger madera» (+10 de madera, 60 segundos de recarga).

| Tiempo desde encender la hoguera | Qué pasa |
|---|---|
| 1 s | 2.º botón (avivar, recarga 10 s) |
| 31 s | Llega «un extraño en harapos» (solo texto) |
| 45 s | 2.ª pantalla: el bosque; 1.er recurso visible (caja «almacén») |
| ~2 min 15 s | 1.er evento con elección: «Ruidos» → investigar / ignorar |
| ~3 min | El extraño resulta ser constructor y ofrece ayuda: botones «trampa» (10 de madera) y «carro» (30) |
| ~4 min | «verificar trampas» (recarga 90 s): carne, pelaje |
| ~6 min | Se ofrece la «cabaña» (100 de madera) |
| ~9 min | Evento «El Vagabundo Misterioso»: dar 100, dar 500 o rechazar |
| ~10 min 30 s | 1.ª cabaña construida; el lugar pasa a llamarse «Una Cabaña Solitaria» |
| ~13 min | Llega la primera familia (población 4/8); el lugar se llama «Una Aldea Pequeña» |

**Cómo comunica.** Todo es texto en blanco y negro. Los temporizadores **están dentro de los botones** (barra que se vacía). Cuando no llega, el diario dice «no hay suficiente madera». Los nombres de los lugares cambian según progresas, y eso se siente como premio.

**Ritmo.** Muy lento y deliberado: el primer trabajador automático llega al minuto 13. Sostiene el interés con misterio, no con números. Sirve como lección de narrativa y de eventos con elección, no de ritmo.

### 3.3 Universal Paperclips (jugado a fondo)

**Primer minuto.** Un botón («Make Paperclip») y debajo, ya visible, un panel de negocio: fondos, existencias sin vender, precio por clip con botones «lower / raise» y «Public Demand: 32%». Cada clic fabrica 1 clip y se vende solo. Al llegar a 5 $ (segundo 21, 120 clips) aparece «AutoClippers».

| Segundo | Qué pasa |
|---|---|
| 21 | Aparece el 1.er edificio automático (5 $) |
| 82 | Mensaje: «500 clips created in 1 minute 19 seconds» |
| 130 | «1,000 clips created in 2 minutes 7 seconds» |
| 203 | A los 2.000 clips aparecen **de golpe 5 paneles nuevos** (confianza, procesadores, memoria, operaciones, proyectos) |
| 263, 365, 469, 611 | Sube la confianza al llegar a 3.000, 5.000, 8.000 y 13.000 clips |
| 530 | «10,000 clips created in 8 minutes 44 seconds» |
| 696 | Proyecto «WireBuyer»: automatiza la última tarea manual |

**Lo interesante.** La gestión **ya es matemática**: si bajas el precio de 0,25 a 0,04, la demanda sube del 32 % al 200 %; hay que mirar existencias, coste del cable y decidir. El juego muestra siempre la siguiente meta con número exacto («+1 Trust at: 13,000 clips») y te dice lo rápido que vas. A partir del minuto 4 dejé de pulsar el botón principal y el juego siguió solo: de 1.400 clips hechos a mano se pasó a 15.980 en total.

**Lo malo.** Sin un solo dibujo, letra pequeña, inglés técnico.

### 3.4 Trimps (jugado a fondo, los 5 primeros minutos)

Es el referente más cercano a «construir tarda y tú puedes acelerar».

**Primer minuto.** La pantalla tiene **una sola caja**: «Food 0/500» con el botón «Gather». No hay nada más. Cada hito añade una caja con una frase de historia.

| Segundo | Qué aparece | Situación en ese momento |
|---|---|---|
| 0 | Caja de comida | — |
| 6 | Caja de madera («You'll need some wood to build stuff…») | 5 de comida |
| 11 | Edificio «Trap» y la zona «Build» con cola de obras | 5 de madera |
| 21 | 1.ª compra (trampa: 10 comida + 10 madera) | — |
| 22-27 | **1.ª espera: la obra tarda 5 s** y solo avanza si el jugador elige «Build» | — |
| 33 | 1.er trimp capturado → aparece el oficio «Farmer» | — |
| 41 | 1.ª automatización (granjero, 5 de comida, +0,5/s) y aparece «Lumberjack» | — |
| 89-90 | Caja de ciencia y mejora «Battle» | 3 granjeros contratados |
| 168 | 1.er combate: mapa de zona de 10×10 casillas | — |
| 291 | «The food stores are getting pretty full…» → edificio «Barn» | 351 de 500 de comida (70 %) |

**La idea clave.** El jugador es **un trabajador más** y solo puede hacer una cosa a la vez: recoger comida, cortar madera, investigar, revisar trampas o construir. El botón activo cambia de texto («Gather» → «Chopping»). Construir consume su tiempo, así que hay que decidir.

**Cómo comunica.**
- Barra bajo cada recurso con **el tiempo que falta para llenar el almacén** («13 Secs», «7 Mins 47 Secs»); se pone roja cuando está a punto.
- Cola de obras con texto «Nothing in queue…» cuando está vacía.
- Signo de exclamación amarillo en las pestañas y botones con novedades.
- «Tooltip» con el precio y **qué porcentaje de lo que tienes representa** («food: 5 (1.10%)»).
- Selector de cantidad: +1, +10, +25, +100, Max.
- Panel «ADVISOR (2/16)»: un asesor con 16 consejos numerados que se van desbloqueando.
- En el mapa de combate, cada casilla enseña con un icono el premio que da.

**Lo malo.** Sin etiqueta de «viewport»: en móvil la letra queda en 4 píxeles. A los 5 minutos hay ya más de una docena de cajas y botones en pantalla.

### 3.5 Evolve (22 minutos; fase de evolución completa)

**Primer minuto.** Un botón, «RNA» (+1 por clic). En los 12 primeros clics aparecen «Form DNA» (2 RNA → 1 DNA) y «Membrane», que se compra con 2 de RNA: se puede comprar a los 2 segundos. Los precios de esta fase suben **de forma lineal** (membrana 2, 4, 6, 8…), no exponencial: se nota amable.

- El «tooltip» dice el precio, marca en qué recurso te atascas («(blocking resource)») y **cuánto falta para poder pagarlo** («Affordable in [8s]», «[1m 2s]», «[Never]» si no produces).
- Hay **bifurcaciones**: animal / planta / hongo; después mamífero / huevo / artrópodo; después humanoide / gigante / enano / bestia. Elegir se siente importante.
- Tardé unos **15 minutos y medio** de juego activo en llegar a «Sentience» (300 RNA + 300 DNA). Entonces la pantalla se vacía y **vuelve a empezar con un solo botón**, «Gather Lumber», y los distritos como títulos (Outskirts, Commercial District, Military Complex, Industrial Park). Tras la primera madera aparece la pestaña «Research» con «Club» (5 de madera).
- En móvil la página se adapta, pero el único botón queda **fuera de pantalla**, debajo del diario de mensajes.

### 3.6 Theresmore (5 minutos + 9 sin tocar)

- **Antes de jugar hay dos ventanas** con mucho texto: elegir antepasado (3 tarjetas) y dificultad (5 tarjetas). Un niño no sabe qué elegir.
- Luego: tres botones redondos (Food, Wood, Stone), +1 por clic, y la pestaña «Research» con un globo rojo «1». La primera investigación («Housing») es gratis y abre la «Common House» (15 de madera + 10 de piedra → 25 clics).
- **El mejor «tooltip» de todos:** precio de cada recurso, **lo que te falta en rojo («−15»)**, **el tiempo hasta poder pagarlo («17s», «8m 15s», «∞»)** y, en verde, lo que te dará («Food −1/s, Gold +0,2/s, Research +0,3/s, Population +1»).
- Cada desbloqueo sale en un aviso emergente con barra de tiempo («We can now build the Common House») y queda en el diario.
- La pestaña «Population» lleva un globo con los habitantes sin trabajo; se asignan con botones − y +.
- **Dejado solo 9 minutos:** «Your settlement is starving, produce food!», toda la producción a 0/s. Al volver no había nada nuevo. El juego castiga no haber montado la economía antes de irte.

### 3.7 Idle Magic Academy Tycoon (14 minutos; el único de tema escolar)

Juego comercial con anuncios, en 3D isométrico, traducido al español. Eres el «Director» de una academia de magia. Los tiempos de la tabla cuentan desde que se abre la página (la carga tarda unos 14 s) y a mi ritmo, mirando cada captura: un jugador real pasa el tutorial algo más rápido.

| Tiempo | Qué pasa |
|---|---|
| 0-55 s | Un mentor («Mentor Superior Harry») habla en 6 bocadillos; una **mano blanca señala dónde tocar** |
| 63 s | 1.ª compra guiada: «Magister de Admisiones #01» (87 monedas de las 136 iniciales). Empiezan a entrar alumnos: 22 monedas cada uno, 7,27 por minuto |
| 95 s | 2.ª compra guiada: «Vestuario #01» (65) |
| 150 s | 3.ª compra guiada: aula «Teoría de la Magia #01» (unas 470; obra de 0 minutos) |
| 165 s | Fin del tutorial: aparece **toda la interfaz** (tienda, bono por vídeo, misiones, 4 menús) |
| 7 min 15 s | 4.470 monedas sin tocar nada |
| 7 min 30 s | Aula #02: **4.140 monedas y 5 minutos de obra** |

**Estructura.** Los alumnos recorren una cadena de estaciones (inscripción → vestuario → aulas). Cada estación tiene puestos que se compran y mejoran (nivel 1/10, «8,25 s −0,25» por alumno), y el aula tiene «Lugares» (4 pupitres libres y 6 con candado) y «Calidad del aprendizaje» (44 %). Encima de quien atiende hay un círculo de progreso.

**Las tres piezas que nos interesan:**
1. **Obra con temporizador.** Reloj «04:57» sobre el solar y dos botones: «Reducir −30 min» (ver un vídeo) y «Reducir · 59 gemas».
2. **Bono de ganancias.** «Vea un vídeo corto y obtenga un bono temporal: +100 % en 10 min».
3. **Misiones.** Pestañas «Diario» y «Regular», cofre con barra 0/20 y tres misiones del día con su progreso («Gestiona la Academia durante 15 min», «Obtén ganancias 4,00K», «Acepta a los estudiantes: 2/50»), 25 gemas cada una.

Además hay un «Árbol Mágico» de 6 mejoras permanentes pagadas con una segunda moneda (ganancias +5 %, velocidad de los alumnos +2 %, ganancias sin conexión +5 %…).

**Lo malo.** Los 2 minutos y medio de tutorial obligatorio no dejan decidir nada. La tienda con globo rojo y las ofertas flotantes de gemas empujan a pagar. No hay nada que aprender: solo esperar o ver anuncios.

### 3.8 micropolisJS, CivClicker e IsoCity (sesiones cortas)

| Juego | Cómo empieza | Qué pasó | Lección |
|---|---|---|---|
| micropolisJS | 20.000 $ y **16 herramientas a la vez** (zonas a 100 $, carretera 10 $, cable 5 $, central de carbón 3.000 $) | Coloqué central, carretera y 6 zonas: **población 0 y ninguna reacción durante unos 40 s** porque faltaba un cable de 5 $ que nadie avisa. Con el cable puesto: 20 habitantes a los 30 s y 100 a los 75 s. Un año de juego dura unos 40 s | El mapa libre es atractivo, pero la regla oculta mata el arranque. La franja de avisos («More residential zones needed») y el informe de «peores problemas» sí son útiles |
| CivClicker | **Todo visible desde el segundo 0**: 11 recursos con icono, 5 pestañas, 5 edificios, 3 oficios | Costes fijos (tienda: 2 de madera + 2 pieles; cabaña: 20 de madera + 1 piel). Al recolectar caen premios al azar («Found skin while harvesting»). Con 6 ciudadanos sin oficio la comida baja 5 por segundo | Los iconos por recurso ayudan; la avalancha inicial no. Los premios al azar al recolectar dan chispa |
| IsoCity | Tablero isométrico de 7×7 y 72 piezas | Clic para elegir pieza, clic para colocarla. Sin dinero ni metas. La ciudad se guarda **en la propia URL** | Colocar piezas bonitas es placentero aunque no haya economía. Guardar el estado en la URL permite compartir sin servidor |

## 4. Tiempos reales comparados

| Juego | Botones al empezar | 1.ª compra | 1.ª producción automática | 1.er recurso o pantalla nueva | 1.ª espera | 1.er habitante |
|---|---|---|---|---|---|---|
| Kittens Game | 2 (1 activo) | 3 s | 3 s | 62 s / 84 s | ~60 s (acumular madera) | 103 s |
| Trimps | 1 | 21 s | 41 s | 6 s / 11 s | 22 s (obra de 5 s) | 33 s |
| Universal Paperclips | 1 + panel de precios | 21 s (disponible) | 21 s | 203 s | No hay | — |
| Evolve | 1 | 2 s | ~10 s (disponible) | 15 min 30 s | No hay al principio | — |
| A Dark Room | 1 | ~3 min | ~13 min | 45 s | 1 s (recarga de 10 s) | ~13 min |
| Theresmore | 3 (tras 2 ventanas) | ~70 s | ~70 s | ~75 s | ~3 min (investigación a 0,6/s) | ~70 s |
| Idle Magic Academy | 0 (tutorial) | 63 s (guiada) | 63 s | 165 s (interfaz completa) | 7 min 30 s (obra de 5 min) | 63 s |
| micropolisJS | 16 | 5 s | ~1 min 20 s | — | ~40 s sin respuesta | ~1 min 20 s |

**Ritmo de novedades en los primeros 5 minutos** (segundos en que aparece algo nuevo):
- Trimps: 6, 11, 27, 33, 41, 89, 90, 101, 168, 189, 235, 291 → **12 novedades**.
- Kittens Game: 1, 62, 72, 84, 103, 121, 214 → 7 novedades.
- Universal Paperclips: 21, 58, 108, 203 (cinco a la vez), 255 → 9 novedades.
- A Dark Room: 1, 31, 45, 136, 177 → 5 novedades (todas narrativas).

## 5. Curvas de coste (observadas y del código)

| Juego | Edificio | Precios observados | Fórmula | Fuente de la fórmula |
|---|---|---|---|---|
| Kittens | Campo | 10 · 11,20 · 12,54 · 14,05 · 15,74 · 17,62 · 19,74 · 22,11 … n.º 28: 213,25 | 10 × 1,12ⁿ | Datos del juego en ejecución |
| Kittens | Cabaña | 5 · 12,5 · 31,25 | 5 × 2,5ⁿ | Ídem |
| Kittens | Biblioteca | 25 · 28,75 · 33,06 · 38,02 · 43,73 · 50,28 | 25 × 1,15ⁿ | Ídem |
| Kittens | Granero, mina, taller, acueducto | — | razón 1,75 · 1,15 · 1,15 · 1,12 | Ídem |
| Paperclips | AutoClipper | 5,00 · 6,10 · 6,21 · 6,33 · 6,46 · 6,61 · 6,77 · 6,95 · 7,14 · 7,36 … n.º 20: 11,12 · n.º 30: 20,86 | 5 + 1,1ⁿ | `main.js` |
| Paperclips | MegaClipper | — | 1.000 × 1,07ⁿ | `main.js` |
| Paperclips | Marketing | 100 → 200 | ×2 por nivel | `main.js` |
| Paperclips | Confianza (meta) | 3.000 · 5.000 · 8.000 · 13.000 clips | Fibonacci × 1.000 | `main.js` |
| A Dark Room | Trampa | 10 · 20 · 30 | 10 + 10n (máximo 10) | `room.js` |
| A Dark Room | Cabaña | 100 · 150 | 100 + 50n (máximo 20) | `room.js` |
| Trimps | Trampa | 10 + 10 siempre | Fijo; obra 5 s | `config.js` |
| Trimps | Cabaña (Hut) | — | 125 comida y 75 madera × 1,24ⁿ; obra 10 s | `config.js` |
| Trimps | Casa / Mansión / Hotel | — | razón 1,22 / 1,20 / 1,18; obra 20 / 60 / 120 s | `config.js` |
| Trimps | Granero | 125 | 25 % del tope del almacén; dobla el tope | `config.js` |
| Trimps | Oficios | 5 · 5 · 20 · 100 de comida | Fijo; cada trabajador +0,5/s | `config.js` |
| Evolve (evolución) | Membrana | 2 · 4 · 6 · 8 · 10 | 2 + 2n | `actions.js` |
| Evolve (evolución) | Orgánulos | 12 · 20 · 28 · 36 · 44 de RNA | 12 + 8n | `actions.js` |
| Evolve (civilización) | Vivienda básica | — (no jugado) | 20 × 1,17ⁿ de dinero; 10 × 1,23ⁿ de madera | `actions.js` |
| Evolve (civilización) | Granja | — (no jugado) | 50 × 1,32ⁿ; madera 20 × 1,36ⁿ | `actions.js` |
| Theresmore | Casa común | madera 15 · 19 · 25; piedra 10 · 13 · 16 | ≈ ×1,3 (inferido de 3 precios) | Observación |
| Theresmore | Granja | oro 10 · 14; madera 24 · 33 | ≈ ×1,4 (inferido de 2 precios) | Observación |
| Idle Magic Academy | Puesto n.º 1 → mejora → puesto n.º 2 | 87 → 157 → 675 · 65 → 139 → 549 | Sin acceso al código | Observación |
| Idle Magic Academy | Aula n.º 1 → n.º 2 | ~470 (0 min) → 4.140 (5 min) | ≈ ×9 | Observación |
| CivClicker, micropolisJS | Todo | Precios fijos | El límite es el terreno o el dinero | Observación |

**Lectura:**
1. Los edificios que **producen** suben poco (×1,07 a ×1,15): se compran muchos y cada compra es una pequeña alegría.
2. Los que **dan población o capacidad** suben mucho (×1,24 a ×2,5): son hitos espaciados.
3. Los juegos más amables al principio usan subida **lineal** (A Dark Room, fase 1 de Evolve) o precios fijos con tope de unidades.
4. Las metas grandes usan saltos crecientes y anunciados (Fibonacci en Paperclips).
5. El artículo «The Math of Idle Games» (Kongregate) da la misma forma general: coste siguiente = coste base × razónⁿ, con razón 1,07 en el primer generador de AdVenture Capitalist.

## 6. Cómo comunican recursos y temporizadores

| Recurso de interfaz | Quién lo hace mejor | Detalle |
|---|---|---|
| Fila de recurso con «tengo / tope / por segundo» | Kittens, Theresmore, Evolve | Siempre visible, siempre en el mismo sitio |
| Tiempo hasta poder pagar | Theresmore («17s», «∞»), Evolve («Affordable in [8s]») | Convierte la espera en una cuenta atrás concreta |
| Lo que falta, en rojo | Theresmore («−15») | Es una resta hecha delante del jugador |
| Tiempo hasta llenar el almacén | Trimps (barra «13 Secs») | Avisa de que hay que gastar o ampliar |
| Temporizador dentro del botón | A Dark Room | La barra se vacía en el propio botón; no hay que buscar el reloj |
| Reloj sobre el solar en obras | Idle Magic Academy («04:57») | Se ve en el mapa sin abrir nada |
| Botón gris pero visible | Kittens, Theresmore (texto rojo) | Enseña lo siguiente antes de que se pueda comprar |
| Globo de novedad en pestañas | Trimps («!»), Theresmore (número) | Dice dónde hay algo nuevo |
| Aviso emergente + diario | Theresmore, Paperclips | «We can now build…», «1,000 clips created in 2 minutes 7 seconds» |
| Siguiente meta con número | Paperclips («+1 Trust at: 13,000 clips») | Nunca hay duda de a qué se aspira |
| Mano que señala | Idle Magic Academy | Tutorial sin leer |
| Números abreviados | Idle Magic Academy («4.47K») | Ojo: 4,47K no es legible para un niño de 3.º |

**En móvil (ventana de 390×844):** Kittens se desborda a 1.239 píxeles de ancho; A Dark Room, a 920; Trimps reduce la letra a 4 píxeles; Theresmore y Evolve se apilan en vertical, pero en Evolve el botón de acción queda fuera de la primera pantalla. Ninguno de los cinco clásicos está pensado para el pulgar.

## 7. Patrones que se repiten en todos los que funcionan

1. **Empezar con una sola acción.** Trimps, Evolve, A Dark Room y Paperclips arrancan con un botón. Evolve lo repite al cambiar de fase, tras 15 minutos.
2. **Primera compra en menos de 25 segundos** y con 10-12 pulsaciones.
3. **La primera compra automatiza** lo que hacías a mano. El clic manual pierde peso en 2-4 minutos (en Paperclips dejé de pulsar en el minuto 4).
4. **Cada umbral desbloquea algo y lo cuenta con una frase.** El disparador suele ser «tener X de algo» (5 de comida, 2 de madera, 2.000 clips), no un nivel abstracto.
5. **Capas:** recurso → edificio → habitante → oficio → segundo recurso → pestaña nueva → investigación. Una capa nueva cada 1-3 minutos.
6. **Los habitantes llegan solos con el tiempo** si hay sitio; el jugador decide a qué se dedican.
7. **Almacenes con tope.** El tope obliga a gastar y crea el edificio «almacén» como compra natural.
8. **Conversión entre recursos** (100 de hierba → 1 de madera; 2 RNA → 1 DNA): la primera decisión de verdad.
9. **El siguiente objetivo siempre está a la vista** y con número.
10. **Sorpresas con caducidad o con elección:** «Observe the sky» en Kittens; «investigar / ignorar» y el vagabundo en A Dark Room.
11. **Los nombres crecen contigo:** «Outpost» → «Small Village»; «Un Bosque Silencioso» → «Una Cabaña Solitaria» → «Una Aldea Pequeña».
12. **En el modelo comercial, toda espera tiene un atajo de pago** (vídeo o gemas). Ese atajo es el hueco de las matemáticas.

## 8. Dónde cabe «resolver una actividad de matemáticas» sin romper el ritmo

| Momento del bucle | Dónde lo he visto | Cómo sería con matemáticas | Duración | Encaje |
|---|---|---|---|---|
| Acelerar una obra | Idle Magic Academy: «Reducir −30 min» por vídeo | «Acelerar»: cada acierto resta tiempo a la obra | 20-60 s | **El mejor.** Es opcional y el premio se ve en el reloj |
| Turbo temporal | Idle Magic Academy: «+100 % en 10 min» | Racha de cálculo: 5 aciertos = producción doble unos minutos | 30-45 s | **Muy bueno.** Sustituye al anuncio |
| Recolección a mano | Botón «Gather» de todos | Pulsar da 1; responder bien da 10 | 3-8 s por pregunta | Bueno al principio; debe perder peso cuando llega la automatización |
| Evento con cuenta atrás | Kittens: «Observe the sky» | Aparece un reto relámpago que dura poco | 10-20 s | Bueno, con moderación (no debe castigar si se ignora) |
| Evento con elección | A Dark Room: vagabundo que pide 100 o 500 | Problema con contexto: «si le das 100 y vuelve con el triple…» | 30-60 s | Muy bueno para problemas escritos |
| Conversión de recursos | Kittens (100 → 1), Evolve (2 → 1) | Cambios, equivalencias de medida y de dinero | 5-15 s | Natural: la matemática es la propia mecánica |
| Fijar precios y repartir | Paperclips (precio y demanda), oficios con − y + | Comparar, estimar, repartir habitantes | Continuo | Matemática dentro de la gestión, sin «pregunta» |
| Almacén lleno | Trimps (barra de llenado) | El juego sugiere: «mientras esperas, entrena» | — | Puente natural al modo entrenamiento |
| Obra larga en marcha | Idle Magic Academy (5 min) | Ídem: enlace directo al entrenamiento del contenido flojo | 2-5 min | Puente natural al modo entrenamiento |
| Umbral para abrir una zona | Paperclips (confianza), bifurcaciones de Evolve | «Prueba de nivel» de un bloque del currículo para abrir un ala del colegio | 2-4 min | Bueno como hito, no como peaje frecuente |
| Misiones del día | Idle Magic Academy (3 diarias + cofre 0/20) | «Hoy: 10 divisiones, 1 problema de medida, 5 fracciones» | Toda la sesión | Muy bueno: da al maestro la palanca del contenido |

**Dónde no:** delante de cada compra (corta el placer de comprar), como castigo al fallar (quitar recursos) ni como condición para que el juego funcione (que nada produzca si no respondes).

## 9. Propuesta de «primeros 10 minutos» para un niño de 8-9 años

Es una propuesta de ritmo, construida con los tiempos medidos y alargada para dedos más lentos. Los nombres del colegio son ejemplos, no diseño cerrado.

| Minuto | Qué ve y qué hace | Referente |
|---|---|---|
| 0:00 | Un patio vacío y **un botón grande**. Tocar da 1 de material. Sin ventanas previas, sin elegir nada | Trimps, Evolve |
| 0:10 | Con 5 de material aparece el segundo recurso con una frase corta de un personaje | Trimps (segundo 6) |
| 0:20-0:30 | Aparece el primer edificio (cuesta 10). **Primera compra.** Empieza a producir solo | Kittens (segundo 3), Trimps (21) |
| 0:40 | Una mano señala un botón nuevo: «Responde y gana ×10». **Primera pregunta**, muy fácil. Acierto = 10 de golpe y animación | Mano de Idle Magic Academy |
| 1:00-1:30 | Segundo y tercer edificio del mismo tipo (10 → 12 → 14: subida lineal). Llega el **primer alumno** | Kittens (103 s), fase 1 de Evolve |
| 2:00 | Se abre una pestaña o zona nueva (por ejemplo, «Aulas»). El lugar cambia de nombre | Kittens (84 s), A Dark Room |
| 2:30-3:00 | **Primera obra con reloj: 30 segundos**, con el botón «Acelerar» (3 operaciones la terminan). La mano lo señala | Trimps (obra de 5 s), Idle Magic Academy |
| 3:30 | Primer oficio: asignar un alumno o ayudante con − y + | Kittens, Theresmore |
| 4:30 | **Primer evento con elección**: un problema corto con contexto y dos salidas, ninguna castiga | A Dark Room |
| 5:30 | Almacén casi lleno: barra «se llena en 20 s» → primera ampliación | Trimps (291 s) |
| 6:30 | Se ofrece el **turbo**: 5 aciertos seguidos = producción doble durante 3 minutos | Idle Magic Academy |
| 7:30 | **Primera obra larga: 3 minutos.** Dos opciones visibles: «Acelerar» o «Ir a entrenar mientras tanto» | Idle Magic Academy (5 min) |
| 9:00 | Aparecen las **misiones de hoy** (3) y un cofre con barra | Idle Magic Academy |
| 10:00 | Termina la obra larga con celebración. El colegio sube de nombre y se ve, en gris y con su precio, lo siguiente | Paperclips, Kittens |

**Cuenta de novedades:** 14 en 10 minutos, más densas al principio (7 en los 3 primeros minutos), entre el ritmo de Kittens (7 en 5 minutos) y el de Trimps (12 en 5 minutos).

## Implicaciones para el juego

**Qué hacer**

1. **Arrancar con un solo botón y cero ventanas.** Nada de elegir dificultad, avatar o nombre antes de tocar. El nombre del colegio puede pedirse en el minuto 2 como premio.
2. **Primera compra antes del segundo 30 y primera pregunta antes del minuto 1.** Medirlo con cronómetro en una prueba real con alumnos.
3. **Desbloqueos por umbral de recurso con frase de personaje**, no por nivel. Apuntar a 6-8 novedades en los 3 primeros minutos y una cada 45-60 segundos hasta el minuto 10.
4. **Dos huecos principales para las matemáticas:** «Acelerar» una obra y «Turbo» de producción. Son opcionales, cortos y con premio visible al instante.
5. **Recolección doble:** tocar da 1; responder bien da mucho más (×10 al principio). Así el juego nunca se bloquea si el niño no sabe, pero responder siempre compensa.
6. **Curvas de coste:** lineal en los 5-10 primeros edificios (10, 12, 14…); después ×1,12-1,15 en los productores y ×1,25-1,30 en los que dan capacidad o alumnos; hitos grandes con saltos anunciados.
7. **Escalera de tiempos de obra:** 5 s → 30 s → 3 min → 10 min → horas, como en Trimps (5/10/20/60/120 s) y en el juego de escuela (0 → 5 min). La primera obra de más de 1 minuto no debe llegar antes del minuto 6-7.
8. **«Tooltip» al estilo de Theresmore:** precio, lo que falta en rojo y tiempo hasta poder pagarlo. Enseña restas y estimación sin decirlo.
9. **Barra «se llena en…»** en cada almacén y **reloj sobre el edificio en obras**. El temporizador de recarga, dentro del propio botón.
10. **Botones grises visibles con su precio:** el niño debe ver siempre los 1-2 edificios siguientes.
11. **Globo de novedad en pestañas** y aviso emergente breve con cada desbloqueo; diario de mensajes corto y con hitos de velocidad («100 alumnos en 4 minutos»).
12. **El jugador como un trabajador más** (idea de Trimps): una fila «¿qué hago yo ahora?» con recoger, construir o estudiar. Da sentido a que responder matemáticas sea «trabajar».
13. **Conversión de recursos como contenido:** cambios de moneda, unidades de medida y fracciones encajan como mecánica, no como pregunta añadida.
14. **Eventos con elección** cada 3-5 minutos para los problemas escritos, con dos salidas válidas y ninguna pérdida.
15. **Misiones del día** como palanca del maestro para dirigir el contenido, con un cofre de progreso.
16. **Puente al modo entrenamiento** en las esperas largas y con el almacén lleno: «mientras termina la obra, entrena divisiones».
17. **Nombres que crecen** (del colegio y de sus zonas) como premio barato y muy eficaz.
18. **Diseñar primero para móvil vertical:** la acción principal siempre dentro de la primera pantalla, letra de 16 píxeles o más, sin desplazamiento horizontal.
19. **Tutorial con mano que señala y frases de una línea**, pero dejando decidir desde la segunda compra y sin pasar de 60-90 segundos.
20. **Que el tiempo fuera cuente a favor:** al volver, mostrar lo ganado y las obras terminadas. Nunca encontrar el colegio parado.

**Qué evitar**

21. Castigos de simulación: hambre, muertes, producción a cero, invierno que resta un 75 %.
22. Mostrar todo desde el principio (CivClicker, micropolisJS).
23. Reglas ocultas que dejan al jugador sin respuesta más de 20-30 segundos (el cable de micropolisJS).
24. Esperas largas sin nada que hacer al principio (A Dark Room: 13 minutos hasta el primer trabajador).
25. Números abreviados («4.47K») y decimales en los primeros compases de 2.º ciclo: enteros y hasta 4 cifras al principio; los grandes, más adelante y como contenido.
26. Tienda, gemas, ofertas flotantes y cualquier imitación del modelo de anuncios.
27. Exigir miles de pulsaciones: la automatización debe relevar al dedo en 2-3 minutos.
28. Poner una pregunta delante de cada compra o como peaje para que el juego avance.

## Dudas abiertas para Pablo

1. **¿Cuánto dura una sesión en clase?** Con 10-15 minutos, las obras de horas no tienen sentido dentro de la sesión; habría que decidir si el reloj sigue corriendo entre sesiones (lo construido hoy está listo mañana) o solo mientras se juega.
2. **¿Puede existir el toque «gratis» sin matemáticas** (tocar da 1, responder da 10), o prefieres que todo material se gane respondiendo? Lo primero es más amable; lo segundo, más exigente.
3. **¿Qué pasa al fallar?** Los referentes no castigan nunca el atajo. Propongo que un fallo no reste nada y solo no sume; ¿te vale o quieres alguna consecuencia?
4. **¿Mapa o paneles?** Un colegio dibujado en el que se colocan edificios (como el juego de escuela o IsoCity) pide mucho más arte de ChatGPT que una interfaz de tarjetas (como Theresmore). ¿Hasta dónde quieres llegar en la primera versión?
5. **¿Texto o voz?** Los desbloqueos se cuentan con frases. En 3.º se leen bien frases de una línea; para bajar a 1.er ciclo haría falta locución o iconos.
6. **¿Comparación entre compañeros?** Paperclips muestra «1.000 en 2 minutos 7 segundos». ¿Quieres marcas personales solamente, o también algo visible en la pizarra de clase?

## Fuentes

Juegos abiertos y jugados (28-11-2026):
- Kittens Game — https://kittensgame.com/web/
- A Dark Room (español) — https://adarkroom.doublespeakgames.com/?lang=es
- Universal Paperclips — https://www.decisionproblem.com/paperclips/index2.html
- Trimps — https://trimps.github.io/
- Evolve — https://pmotschmann.github.io/Evolve/
- Theresmore — https://www.theresmoregame.com/play/
- Idle Magic Academy Tycoon — https://www.crazygames.com/game/idle-magic-academy-tycoon
- micropolisJS — https://graememcc.github.io/micropolisJS/
- CivClicker 1.4.0 («fork») — https://deathraygames.github.io/civ-clicker/
- IsoCity — https://victorribeiro.com/isocity/

Código fuente leído:
- Universal Paperclips — https://www.decisionproblem.com/paperclips/main.js y https://www.decisionproblem.com/paperclips/projects.js
- A Dark Room — https://raw.githubusercontent.com/doublespeakgames/adarkroom/master/script/room.js y https://raw.githubusercontent.com/doublespeakgames/adarkroom/master/script/outside.js
- Trimps — https://trimps.github.io/config.js
- Evolve — https://raw.githubusercontent.com/pmotschmann/Evolve/master/src/actions.js

Lectura de apoyo:
- «The Math of Idle Games, Part I» (Anthony Pecorella, Kongregate) — https://www.gamedeveloper.com/design/the-math-of-idle-games-part-i

No accesibles:
- Cookie Clicker — https://orteil.dashnet.org/cookieclicker/ (403)
- CivClicker original — https://civclicker.sourceforge.net/civclicker/civclicker.html (bloqueado por Cloudflare)
- Wiki de Cookie Clicker — https://cookieclicker.fandom.com/wiki/Building (402)
