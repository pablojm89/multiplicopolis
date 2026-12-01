# Bitácora de Matemópolis

Lo hablado con Pablo, por fechas. Las decisiones firmes se pasan además a `PLAN.md`.

## 28-11-2026 · El encargo

Pablo pide, con un mensaje que él mismo llama «supergenérico»:

- Un juego «épico» y «definitivo» de **gestión de recursos y mantenimiento de ciudad** (comprar edificios, ciudadanos…) **ambientado en un colegio**, para trabajar **todas las matemáticas**.
- **Modo normal:** gestión clásica (compras material, construyes, las obras tardan) donde resolver actividades de matemáticas es la forma de acelerar y de conseguir recursos más rápido.
- **Modo entrenamiento:** practicar una cosa concreta (solo multiplicaciones, solo divisiones…).
- Una **zona dentro del repo para pasar trabajo al creador de imágenes de ChatGPT**.
- Basarse en el repo de normativa (`pablojm89/normativa-primaria-andalucia`).
- Primero **2.º ciclo**; después se sube a 3.er ciclo o se baja a 1.º.

Ajustes posteriores del mismo día:

- El juego antiguo de multiplicar era un borrador: **no basarse en él**.
- Ampliar el colegio al **barrio**: negocios (panadería, carnicería…) y juegos de cuentas con ellos.
- Se jugará **sobre todo desde el ordenador, como aplicación web**, y **no todo el día ni todos los días**.

## 28-11-2026 · Respuestas de Pablo al concepto

Pablo ve el concepto resumido en una página y contesta el formulario. Sus respuestas, tal cual:

| N.º | Pregunta | Respuesta de Pablo |
|---|---|---|
| 1 | ¿Un ordenador por alumno o por parejas? | Depende del día |
| 2 | ¿Cada niño se sienta siempre en el mismo ordenador? | No lo sé |
| 3 | ¿Con qué usuario se entra? | Uno por niño |
| 4 | ¿Carpeta de red o Moodle Centros a mano? | No lo sé |
| 5 | ¿Qué curso das, cuántos alumnos, en qué mes, qué libro? | «Cada año uno distinto» |
| 6 | ¿Cuántas sesiones con ordenadores por semana? | «Normalmente 1 por semana de cada asignatura» |
| 7 | ¿Vale un solo recurso para construir (ladrillos)? | Sí, un solo recurso |
| 8 | ¿Entra ya la frutería en la primera calle? | No: es la primera de la calle 2, porque necesita la balanza |
| 9 | ¿Vale «Matemópolis: el cole y su barrio»? | Sí |
| 10 | ¿Entra Tachón? | Sí, pequeño, y se enseña antes a tres o cuatro alumnos |
| 11 | ¿El dire eres tú, con tu avatar? | Sí |
| 12 | ¿Cómo se calcula en tu centro? | Tradicional |
| 13 | ¿Qué cuenta para nota? | **Quiero una nota automática** |
| 14 | ¿Recomendar un taller a un alumno concreto? | **Sí**, como cartel en su puerta, sin fecha |
| 15 | ¿Rangos o títulos visibles? | **Un título por calle terminada** |
| 16 | ¿Reto con tiempo, voluntario y privado? | **Sí** |
| 17 | ¿Imprescindible seguir en casa el barrio de clase? | No: en casa es otra partida, que no cuenta |
| 18 | ¿Se dice «cuarto y mitad» en tu zona? | «Tres cuartos» |
| 19 | Nombre del repo nuevo para el juego de multiplicar | «Otro · Matemopolis» |

Lo que cambia respecto al concepto (las cuatro en negrita se apartan de la opción que se proponía por defecto):

- **Nota automática (13).** El concepto proponía solo evidencias que el maestro confirma. Pablo quiere nota. Hay que diseñarla de modo que distinga a unos alumnos de otros: con la dificultad ajustada a cada niño, el porcentaje de aciertos sale parecido para todos, así que la nota tiene que salir de lo que cada uno ha llegado a dominar y de los días de revisión de dificultad fija, no del porcentaje.
- **Taller recomendado a un alumno (14):** cartel en su puerta, sin fecha y sin marca de «pendiente».
- **Título por calle terminada (15),** que no cambia la paga.
- **Reto con tiempo (16):** voluntario, privado y solo sobre lo que ya se sabe.
- **Curso distinto cada año (5):** la primera calle tiene que servir para 3.º y para 4.º desde el principio; no se puede cerrar la lista de destrezas pensando solo en 3.º.
- **Parejas según el día (1):** el modo de parejas hace falta desde la primera calle, no es un caso raro.
- **Un usuario por niño (3):** cambia la comprobación de los ordenadores. Hay que hacerla entrando con un usuario de alumno, y probar también ese mismo usuario en otro ordenador: si el centro guarda el perfil de cada usuario en la red, la partida podría seguir al niño sola.

Dos respuestas que hay que aclarar con Pablo:

- **«Cuarto y mitad» = «tres cuartos» (18).** Interpretación de Claude, sin confirmar: en su zona se dice y significa un cuarto más medio kilo, es decir, tres cuartos de kilo (750 g). Solo afecta a la calle 2 (frutería y carnicería).
- **Repo «Matemopolis» (19).** La pregunta era el nombre del repo nuevo para el juego de multiplicar. Llamar así al repo del juego de multiplicar chocaría con el nombre del juego nuevo. Pendiente de aclarar: quizá Pablo quiere que el repo «Matemopolis» sea el del juego nuevo (ya tiene un repo por juego: `la-lupa`, `verbopolis`).

## 29-11-2026 · El repo y la página de prueba

- Pablo aclara: «cuarto y mitad» son tres cuartos de kilo (750 g), y el repo nuevo es **para este juego**. Lo crea como `pablojm89/Matem-polis` (GitHub cambió la «ó» por un guion) y lo hace público. El juego de multiplicar se queda en `multiplicopolis`; la mudanza que estaba preparada ya no hace falta.
- Pablo da permiso para subir directamente a `main` de `Matem-polis`.
- **Publicada la página de prueba de los ordenadores** en `main` (carpeta `prueba-ordenadores/`), antes que el resto, para que la semana de espera empiece cuanto antes. **Ojo, para quien la toque después:** desde este momento Pablo puede haber hecho la primera visita. No se pueden cambiar las claves ni el formato de lo que la página guarda (memoria del navegador, base de datos, galleta y archivo) sin que la segunda visita siga leyendo lo guardado por esta versión.
- Pablo: «Dale caña». Se empieza a construir el prototipo de cajas grises sin esperar a que termine la revisión de la especificación.

## 29-11-2026 · El cuaderno común: usuarios y notas para todos los juegos

Pablo cambia una decisión de fondo. Con sus palabras:

> «Mi idea realmente sería que cada alumno loguee con su usuario y contraseña, que como es para mi propio uso como docente estarán almacenados, pues no sé si en Google Drive o en Notion o en una especie de mezcla, porque mi cuaderno de profe que yo utilizo últimamente es Notion. Al final, todos estos repos que estoy haciendo educativos quiero que tengan el mismo sistema de almacenamiento de notas. Y es que vayan, yo no sé si por Google Apps Script o de qué manera, pero que se vayan almacenando ahí en hojas de Excel, que tú encuentres la mejor forma optimizable de organizarlo. Todo lo que tengo de La Lupa, lo que tengo de Multiplicópolis, lo que tengo de Educación Física, quiero que utilice el mismo sistema y que puedan estar interconectados. Va a ser muy de uso personal. Después utilizaré otra herramienta que tengo por aquí para pasar esas notas a Séneca.»

Qué cambia en Matemópolis:

- La decisión «nube apagada» deja de valer: el juego entra con **usuario y contraseña** y guarda en un sistema común a todos los juegos.
- La partida viaja con el usuario, así que el problema del guardado (apartado 11.1 del concepto) cambia de forma: la comprobación de los ordenadores deja de decidir si hay juego y pasa a decidir solo qué ocurre cuando no hay internet.
- El alias de lista cerrada y el carné de papel se sustituyen por el usuario del sistema común.

Se diseña y se construye aparte, para todos los juegos: `docs/cuaderno-comun/` (diseño) y `backend/cuaderno/` (código) del repo `multiplicopolis`, hasta decidir si va a un repo propio.

## 29-11-2026 · La especificación, revisada y corregida

- Las 16 decisiones de Pablo están aplicadas a los documentos (concepto, maestro, motor, destrezas, prueba y guion).
- Seis revisores independientes leyeron todo y ejecutaron lo que dice que funciona: 113 problemas, 9 bloqueantes. Once correctores, uno por sección, comprobaron cada uno antes de arreglarlo. El resumen está en `PLAN.md`, apartado 6; lo que cruza secciones, en el 6 bis.
- **Incidente:** durante el trabajo en paralelo, `datos/mapa-destrezas.json` se pisó con la versión del 28-11 (una orden de git de otra tanda) y nadie lo notó porque las pruebas no lo miraban. Recuperado. Desde ahora `pruebas/codigo-barrio.test.js` (grupo 7) ejecuta los comprobadores del mapa y de los problemas. **Lección:** cuando haya varias tandas a la vez sobre la misma carpeta, ninguna usa `git checkout`, `git stash` ni `git restore`.
- La página de prueba de los ordenadores está publicada y responde: <https://pablojm89.github.io/Matem-polis/prueba-ordenadores/> (Pages activo). Se subió una segunda versión con dos cambios de texto; no toca ni claves ni formato de lo guardado.
- El comprobador de los textos, que vivía en una carpeta temporal, queda guardado en `herramientas/comprobar_textos.py`.
- Pendiente: la pasada de cierre (cuando acabe el prototipo), meter el cuaderno común en la especificación y mover todo a `Matem-polis`.

## 29-11-2026 · Los ordenadores de verdad y quién dibuja

Pablo aclara cómo será el aula y quién hace el arte:

- **Equipos:** un carrito de portátiles y alguna tableta. En el mejor caso hay 26 o 27 portátiles y cada niño tiene el suyo. **Muchas veces no llegará:** un niño juega media sesión y le pasa el portátil a otro. Casi ningún centro tiene el carrito completo.
- **Cómo entran:** con el navegador que traiga el portátil (Chrome, Firefox, Chromium…), y guardan la página del juego en marcadores.
- **Las imágenes las genera GPT,** como en La Lupa. Pablo pide que se le vaya dejando el material preparado para decirle «tienes tarea ahí».

Qué cambia (interpretación de Claude):

- La pregunta al coordinador TIC (un acceso directo igual en todos los usuarios) **se retira**: no hay «usuario del ordenador» que valga, los portátiles se comparten. El curso, la fecha de inicio y los demás ajustes de la clase tienen que venir de la cuenta del niño en el cuaderno común, no del ordenador.
- **Nada importante puede vivir solo en el navegador.** El barrio va con el usuario y la contraseña del niño. Refuerza la decisión del cuaderno común.
- **El relevo a media sesión es un caso normal,** no una excepción: hace falta un «Cambio de jugador» a la vista que cierre la sesión del primero sin perder nada, y una jornada que quepa en media sesión (unos 15 o 20 minutos). La economía ya se simuló con jornadas de 20 respuestas; falta comprobarla con el timbre adelantado.
- **Tabletas:** no son el objetivo (se diseña para portátil con teclado), pero el juego no debe romperse al tocar: teclado numérico en pantalla y nada que dependa de pasar el ratón por encima. Se comprueba en la pasada de cierre.
- La comprobación de los ordenadores en dos visitas pasa a segundo plano: ya no decide si hay juego. Lo que sí hay que comprobar, cuando exista el cuaderno común, es que la red del centro deja llegar a Google.
- El lote 0 de arte se lanza ya, como issue en el repo del juego (`pablojm89/Matem-polis`). Para eso se adelanta la mudanza del juego a ese repo.


## 29-11-2026 · El juego ya está en su repo

- `apps/matemopolis/` se ha llevado, con su historial, a la raíz de `pablojm89/Matem-polis` (rama `main`). Allí tiene su `CLAUDE.md`, su `AGENTS.md`, el servidor local y la investigación que le toca (`docs/investigacion/`).
- **Mientras el prototipo siga en construcción hay dos copias.** La de `multiplicopolis` es la de trabajo y se vuelve a fusionar en `Matem-polis` al terminar cada tanda (`git subtree split --prefix=apps/matemopolis` y `git merge`). Excepción: la zona de arte (`arte/`, `datos/arte.json` y sus dos herramientas) se toca **solo en `Matem-polis`**, porque el encargo lleva las rutas y el commit de ese repo.
- Cuando acabe el prototipo: última fusión, `Matem-polis` pasa a ser la única copia, se quita `apps/matemopolis/` de `multiplicopolis` (queda un puntero) y se corrigen en los documentos las rutas que aún dicen `apps/matemopolis/`.
- El lote 0 de arte se lanza como issue en `Matem-polis`, después de una lectura en frío del encargo.
- **Lote 0 lanzado:** issue n.º 1 de `pablojm89/Matem-polis` (<https://github.com/pablojm89/Matem-polis/issues/1>). GPT empezó a dibujar en cuanto Pablo le avisó, antes de terminar la lectura en frío. Por eso los 16 textos del lote 0 quedan **congelados**: lo que la lectura encuentre en ellos se le dice a GPT en un comentario de aclaraciones en el issue, y se arregla de raíz después de la entrega, para los lotes siguientes.
- **Lote 0 entregado e integrado (29-11).** GPT entregó las 16 imágenes en `gpt/matemopolis-lote-0` (commit `a3a5d38`) antes de que acabara la lectura en frío. Integradas sin rechazos; se ven en <https://pablojm89.github.io/Matem-polis/arte/revision.html?lote=0>. Lo que se ve y viene del texto del encargo, no de GPT: los personajes llenan la imagen hasta el borde, los dos solares de la calle no tienen la forma de la base de los edificios y la pluma de Tachón es roja. La lectura en frío (tres lectores, 51 problemas, ninguno bloqueante) arregló la documentación y las herramientas sin tocar el encargo; los cambios a los textos de imagen quedan apuntados al final de `arte/README.md` para aplicarlos al cerrar el lote. Falta: que Pablo elija estilo y tono (hoja `arte/lote-0/REVISION.md`), medir puertas, toldos y solares, y corregir que apuntar dos veces un veredicto suma una ronda.
- **Estilo elegido: cartulina (estilo 1).** Lo elige Pablo al ver las imágenes («me convence el de cartulina»), sin enseñarlas a alumnos; manda parar el jurado que Claude había lanzado. **Tono B** (más actual y con más tensión): lo fija Claude por delegación de Pablo; se puede cambiar antes de que GPT dibuje los personajes. Lote 0 cerrado: aprobadas las del estilo 1 menos la calle (los solares no casan con la base; se rehace en el lote 1 con el texto corregido); la pluma roja de Tachón se acepta como su único color. Se prepara el lote 1 (31 imágenes de la primera jornada) **antes del piloto**, porque Pablo quiere ir dejándole trabajo a GPT: el riesgo es rehacer alguna imagen si el piloto cambia el juego.
- **Lote 1 lanzado (29-11):** issue n.º 2 de `pablojm89/Matem-polis` (<https://github.com/pablojm89/Matem-polis/issues/2>). Son las 31 imágenes de la primera jornada; **ahora se piden 24 y 7 esperan al piloto** (el puesto provisional, el andamio, la hoja de obras pequeñas, la lámina del barrio dormido, los dos mostradores y el cartel de la portada), porque dependen de pantallas que el piloto puede cambiar. Decisiones tomadas por Claude al preparar el encargo, que Pablo puede cambiar: los toldos se piden todos en amarillo albero y el color lo pone el juego (girar el tono no da los seis colores; teñir sobre un toldo claro sí, probado solo fuera del navegador); todos los edificios con la puerta cerrada (en gris, con la puerta abierta parecía una tienda abierta); el dire, con chándal verde y carpeta amarilla; Yoli, con sudadera amarilla y gafas rojas; la Panadería, la Papelería, Reme y Rafa se dibujan de nuevo con la aprobada como referencia; los Talleres de tarde, algo más pequeños para que quepan con dos plantas. Pendiente de decidir: cómo sale quien habla en la pantalla de trabajo (cara en un cuadrito o cuerpo entero), si el puesto provisional y el andamio se ven a la vez, y si en la portada hay un gato o dos. Falta programar el teñido de los toldos en el juego y en `arte/revision.html`.
- **Lote 1 entregado y revisado (29-11).** GPT entregó las 24 imágenes pedidas en seis tandas. Integradas sin rechazos, con 13 avisos de medida. Una tanda de diez agentes montó la calle, probó qué se arregla por programa, programó el teñido de los toldos en `arte/revision.html` y revisó cada imagen; un árbitro contrastó las propuestas. **Propuesta, a falta de que decida Pablo:** 5 valen tal cual, 16 valen con un arreglo de sitio y tamaño que hace el programa y 3 piden un retoque de un solo cambio (los ojos de la figurita 6 de delegados, que es la única con los ojos entornados y rasgados; el cuarto bancal del Huerto; la chimenea de la Frutería). Ninguna se repite. El colegio no sigue su plantilla, pero con medida propia tapa su solar: se propone quedárselo. Todo, con cinco hojas para el móvil, en `arte/lote-1/REVISION.md` de `Matem-polis`. **Lo aprendido:** GPT añade cosas que no se piden (chimenea, rejas, macetas, barba), dibuja las bases grandes y bajas y hace crecer los gestos segundo y tercero hasta un 11 %; se corrige en los textos de lo que queda por pedir y con el ajuste por programa. No se ha comentado nada en el issue: los retoques se piden cuando Pablo diga.
- **Pablo decide sobre el lote 1 (29-11),** al ver las cinco hojas: sí a los tres retoques; el colegio y el dire se quedan como llegaron; el icono, los toldos y el suelo de la calle los deja a criterio de Claude («lo que tú decidas sin complicarte»). Claude decide: el icono se queda tal cual, con el gato sonriente (la cara seria de Céntimo se pide en su propia hoja); los toldos tienen **seis colores** (el amarillo con que llega el dibujo, rojo teja, naranja, verde hoja, azul añil y morado), van todos en amarillo hasta que el niño elige en la jornada 8 y solo se eligen los de la Panadería y la Papelería; el suelo se queda tal cual. Apuntados los 24 veredictos (21 aprobadas, 3 «editar») y pedidos los retoques a GPT con un comentario en el issue n.º 2. Las 7 en espera siguen en espera. **Para la pasada de cierre:** `diseno/08-tecnica.md` supone ocho colores de toldo; son seis.
- **Cuarto retoque del lote 1, visto por Pablo:** la mano de Yoli con la etiqueta es del otro brazo (una izquierda dibujada como derecha). Se les pasó a los seis revisores y al árbitro, que contaron dedos pero no miraron de qué brazo era. `yoli-etiqueta` pasa de aprobada a «editar» y se pide en el issue n.º 2. Quedan 20 aprobadas y 4 en retoque.
- **Repaso de todas las manos del lote 1** (24 de personajes y 12 de figuritas), mirando de qué brazo es cada una, con dos escépticos por hallazgo: ninguna otra repite el fallo de Yoli. Queda una pega menor sin pedir: en la figurita 4 de delegados (chándal amarillo, brazos cruzados) la mano de encima está pintada del color de la manga y el niño no enseña piel en las manos; se lee como mangas largas y a tamaño de juego no se nota. Cuatro manos enseñan un dedo de menos al contarlas (dire-llavero, rafa-duda, la de la cadera de yoli-etiqueta y la figurita 3); pasan por meñique escondido y no se piden.

## 29-11-2026 · El prototipo, segunda ronda de pruebas y arreglos

- Cuatro probadores jugaron el prototipo y leyeron lo que mide: 50 problemas (3 bloqueantes, 14 importantes). Cada uno se reprodujo antes de arreglarlo; lo decidido está en `PLAN.md`, apartado 6 ter.
- Los tres bloqueantes eran de medida, no de juego: la fila 6 salía mal por construcción (sin cuentas no hay nada que pulsar el 90 % del rato) y la fila 3 dependía de si el niño usaba el ratón o la tecla. Con los archivos de los robots, la tabla habría mandado «añadir gestión» y «rehacer el bucle» sin que ningún niño hubiera hecho nada. **Lección:** antes de sentar a los niños, pasar la herramienta de análisis con robots que jueguen con teclado y con robots que no hagan nada, y mirar qué filas salen mal solas.
- No se ha tocado lo que es decisión de Pablo: los 64 píxeles a 1024 × 600, el tope de la parte A, el signo de la división y la hoja de observación.
- Comprobado en un navegador de verdad (Chromium): una sesión entera con ratón a 1366 × 768 y otra con teclado a 1024 × 600 y sin descarga (`prototipo/herramientas/jugar.js`).
- **Ronda 2 del lote 1 de arte (29-11).** GPT entregó los cuatro retoques. Pablo aprueba la Frutería sin chimenea y la sexta figurita con los ojos redondos. El Huerto no salió (cinco marcos en vez de cuatro bancales): se queda el de la primera entrega, con tres bancales, y el texto de su nivel 2 pasa a tres; lo exacto de las cuentas lo dibuja el programa, así que el dibujo no tiene que cuadrar con un número (**para la pasada de cierre:** el concepto dice «4 bancales con 6 lechugas»). La mano de Yoli siguió mal (lo vio Pablo); en la ronda 3, la última, se pidió como la de Reme con el lápiz y llegó como un puño bien puesto: falta el visto bueno de Pablo. A la vez terminó la tanda de arte: el ajuste de sitio y tamaño está en el integrador, los textos de las 24 imágenes que quedan por pedir están corregidos y tres verificadores lo revisaron (el integrador fallaba al volver una corrección; arreglado).

## 29-11-2026 · Relevo

- La sesión se para a mitad de dos tandas (la tercera ronda de arreglos del prototipo y la que ajusta y cataloga el arte del lote 1). Lo hecho, lo que quedó a medias y lo que toca está en `RELEVO.md`, en la raíz de este repositorio y de `Matem-polis`; el material de las tandas, en `docs/relevo/`.

## 29-11-2026 · El prototipo, tercera ronda de arreglos (terminada)

- La ronda de arreglos que se cortó a medias se ha terminado. De los 46 hallazgos de los cuatro probadores, el agente anterior había dejado arreglados casi todos los de pantalla y de los generadores; se reprodujeron uno a uno en Chromium y con `node` antes de darlos por buenos. Lo decidido está en `PLAN.md`, apartado 6 quater.
- Lo que faltaba y se ha hecho ahora: la fila 3 se juzga con los turnos y las rondas por cualquier vía (con el ratón la línea de «Lo siguiente» contaba «no» y con su tecla «sí»); la fila 2 ya no sale mal por un niño que lo falla todo; «el más lento» deja fuera a quien solo mira; la herramienta lee los `.json` con otro nombre y deja fuera las sesiones que no pasan de la parte A; en un ordenador «sin descarga» la tecla D de la pantalla de datos pregunta en vez de no hacer nada; el reparto del escalón 3 pide 3 cajas como poco; y `node --test pruebas/` ya funciona (abre `pruebas/index.js`).
- Pruebas nuevas: `pruebas/arreglos-ronda-3.test.js` (lo que el hilo admitía sin ofrecerlo, hechos repetidos en una tarea, «Léelo con calma» por pregunta, el panel que apuntaba `null`) y una guarda de que ninguna pantalla del niño abre la del maestro. Cada una se comprobó metiendo el fallo y viendo que salta.
- Lo que no se ha tocado, por ser de Pablo o por chocar con otra cosa: los 64 píxeles a 1024 × 600, el tope de la parte A y la hora, una salida del maestro para acortar la sesión, el rato sin cuentas casi vacío, la subida del escalón 2 de las tablas del 3, 4 y 6, el repuesto de la Papelería, los picos en bolsas de 2 (cambiar la escena deja a las tablas del 3, 4 y 6 sin uno de sus dueños) y el teclado de números en dos filas bajo el dibujo (darle siempre tres columnas encoge más el dibujo del error, que ya es pequeño).
- Comprobado en Chromium (`prototipo/herramientas/jugar.js`): con ratón a 1366 × 768 (puesto 7), con teclado a 1024 × 600 sin descarga (puesto 4) y con ratón a 1024 × 600 con el cajón de monedas (puesto 3), cero pegas. Sin cuentas, pulsando cada cosa al salir: 0 s «quieto teniendo algo que hacer».

## 29-11-2026 · El prototipo, cuarta ronda de arreglos

- Cuatro probadores (jugar como un niño, reglas del concepto, matemáticas de los generadores, lo que mide el piloto) dejaron 29 hallazgos, ninguno bloqueante; cada uno se reprodujo antes de arreglarlo. Lo decidido y lo pendiente para Pablo, en `PLAN.md`, apartado 6 quinquies.
- Lo que más pesaba: el doble clic (llenaba y vaciaba una bandeja; abría y cerraba el ejemplo dejando apuntada una ayuda no vista), el dibujo del problema pequeño de las tablas (enseñaba la cuenta entera bajo «Míralo en el dibujo»), «Enséñame uno» del reparto que podía enseñar la cuenta de delante, y dos filas de la tabla del piloto que salían mal o sesgadas por construcción (la 4 por el sitio de las puertas, la 6 por el timbre del rato final).
- Pruebas nuevas en `pruebas/arreglos-ronda-4.test.js`, y en `analizar-piloto.test.js`, `prototipo.test.js` y `pantallas-prototipo.test.js` (la guarda de `#datos` ya caza un `location.hash = '#datos'`). `jugar.js` hace doble clic en las bandejas y en «Enséñame uno» por el camino del ratón.
- Comprobado en Chromium con `prototipo/herramientas/jugar.js`: ratón a 1366 × 768 (puesto 7) y teclado a 1024 × 600 sin descarga (puesto 4), cero pegas.
- **Relevo cumplido (29-11).** La misma sesión siguió con otro modelo: retomó las dos tandas, las terminó (el prototipo con una cuarta ronda de ensayo y arreglos; el arte con sus verificadores) y se borraron `RELEVO.md` y `docs/relevo/`. Lo pendiente está en este plan (apartados 4, 6 ter, 6 quater y 6 quinquies) y, del arte, en `arte/lote-1/REVISION.md` de `Matem-polis`.
- **Lote 1 de arte cerrado (29-11):** Pablo da por buena la mano de Yoli del tercer intento. Las 24 imágenes pedidas, aprobadas; las 7 en espera, sin pedir.
- **Pablo probará el prototipo él solo, sin alumnos, de momento (29-11).** Se fusionó el prototipo al día en `Matem-polis` (versión p0.17, publicada; jugada entera en la dirección pública con `jugar.js`, sin pegas) y se le preparó una página con cómo probarlo, qué apuntar y las 13 decisiones pendientes de los apartados 6 ter a 6 quinquies, cada una con propuesta. Lo que no conteste se hace como se propone.

## 30 de noviembre de 2026

**Pablo aprueba las 13 propuestas («todo ok») y se aplican las que no esperan a su prueba (4 a 13).** Siete agentes: tres hacen, tres verifican (jugando, reglas y medida, matemáticas y textos) y uno arregla los 16 hallazgos. Versión p0.25.
- **Rato final sin cuentas:** cada caja es la de un cliente (10, 10, 10, 10 y 5, dos turnos: 90 ladrillos, los mismos de antes); algo nuevo cada 22-23 s si hay obra en marcha.
- **Llave corta:** quien llega con todo abierto (mirado después de la noche) recibe la llave del Aula nueva. **No cumple su fin para el grupo sin cuentas:** hace falta llegar con 40 ladrillos y 5 luces, y jugando se llega con 30. Queda para Pablo elegir una obra más corta (economía). Mientras, sin obra y sin poder comprar, hay hasta 45 s sin nada que pulsar.
- **Sin timbre en el rato final** (ni botón ni tecla T). Con cuentas, la campana espera a la tarea abierta: dura unos 9 min.
- **`#saltar`:** pantalla del maestro que pide teclear SALTAR y lleva a los enunciados; queda en el registro, en `#datos` y en `analizar-piloto.js` (que ya no toma por fantasma una sesión saltada).
- **Tablas del 3, 4 y 6 en el piloto:** escalón 2 sin 7, 8 ni 9. **Pista, problema pequeño y «Enséñame uno»** van por el mismo camino. Los ejemplos de sumar y restar, de cabeza.
- **Hoja de observación nueva**, dos caras de A4, con fila de ratón suelto o panel táctil.
- Comprobado: 1030 pruebas (1019 pasan, 11 por hacer), `comprobar-mapa` y `comprobar-problemas` en verde, `jugar.js` en Chromium sin pegas; capturas de `prototipo/capturas/` renovadas.
- Ese día se hizo también una página de vista general de todo el aula de juegos: https://claude.ai/artifact/VXw7Ce6fre3n26sCQ1A16L

- **Publicada la p0.25 en `Matem-polis` (30-11)** y jugada entera en la dirección pública con `jugar.js`: puesto 6 con ratón y puesto 5 solo con teclado, cero pegas y consola limpia. Se confirma lo de la llave corta: el puesto 6 (sin cuentas) llega con 30 ladrillos, ve «Aula nueva · Te faltan 10 ladrillos» y no inaugura nada en el rato final; el puesto 5 (con cuentas) inaugura dos obras.

## 1 de diciembre de 2026

- **Pablo decide encargar ya el arte que esperaba al piloto** («GPT me dice que no tiene nada que hacer aún de imágenes»): las 7 del lote 1 (puesto provisional, andamio, hoja de obras pequeñas, lámina del barrio dormido, los dos mostradores y el cartel de la portada) y el lote 2 entero; si el piloto cambia una pantalla, se pide un retoque. Las 24 aprobadas no se redibujan.
- Se releyeron los siete textos frente a las pantallas de hoy (`diseno/07-pantallas.md` y las maquetas 01 a 03). Quien pide sale en la zona de «quién pide», con el mostrador de fondo: los mostradores se quedan. El puesto y el andamio no se ven a la vez. **La portada, con un solo gato:** el cartel ya no lleva a Céntimo, que lo pone el juego con su hoja (criterio de Claude, apuntado como pregunta para Pablo en el plan). Las siete adjuntan ahora las aprobadas del lote 1 en lugar de las del lote 0, y la vista de los mostradores pide no pegarse a los lados del cuadrado central. El detalle, en `arte/lote-1/REVISION.md`, apartado «Se piden las 7».
- **El lote 2, listo para lanzar:** presentación escrita (lo que enseñó el lote 1 además del saludo: ediciones que piden poco, no rehacer lo hecho, cada mano de su brazo y el colegio tal cual) y cuatro grupos, uno por conversación. La hoja de adornos no adjuntaba nada; ahora, la Panadería aprobada. Falta subir los dos encargos (`--subido 1` y `--subido 2`), publicar el comentario del issue n.º 2 y crear el issue del lote 2.
- **Verificación de los dos encargos antes de lanzarlos** (lectura en frío como GPT y como el juego): 24 hallazgos, todos comprobados y arreglados. Los que más pesaban: el cartel de la portada no cabía en la pantalla con sus medidas (ahora el panel y la lámina llevan los mismos números), las manos solo estaban en la presentación del lote 2 (ahora van en el texto de cada personaje y figurita y en la lista final), el naranjo de la Panadería y la pizarra del Aula pedían sitios que no existen en las imágenes aprobadas, el albero del patio no se habría distinguido del suelo del colegio, y la hoja de obras del lote 1 no tomaba la inclinación del colegio. El encargo del lote 1 ya solo habla de las 7, y la entrega tiene una regla: no borrar nada de `arte/entrega/`. Detalle en `arte/lote-1/REVISION.md`.

**Pablo quiere ver el juego con los dibujos.** El juego con dibujos (entrega 1a) es para después del piloto, así que se viste el mismo prototipo con lo aprobado, aparte: `prototipo/?dibujos`. Sin `?dibujos` el piloto no cambia (pruebas, `jugar.js` y registro iguales). Con dibujos: el mapa sobre la lámina de la calle con cada lugar en su solar y su estado por filtros (dormido, con llave, en obras, abierto con la ola de color), caras de los personajes en los bocadillos según el momento, el tendero en «Quién pide», la inauguración con el dire y la cinta, la hoja de delegados y el icono. Lo que aún no está dibujado sale como hueco «dibujo en camino». El arte no entra en la descarga sin internet del piloto. Las sesiones con dibujos llevan `dibujos: true` en la cabecera, `analizar-piloto.js` las aparte y `#datos` lo avisa. Cinco agentes (construye; verifican jugando, dirección de arte y piloto intacto; arregla los 25 hallazgos). Queda para Pablo: los bocadillos del mapa aún tapan el tejado de edificios pequeños, y con dibujos las placas no enseñan «Te faltan N ladrillos».
