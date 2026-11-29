# Matemópolis · 08 · Cómo está hecho por dentro

**Resumen.** El juego se puede construir como dice el concepto: una web sin instalación ni piezas de terceros, con las reglas separadas de la pantalla y vigiladas por pruebas automáticas (a las 10:30 del 29-11-2026, 767 pruebas en 19 archivos: 756 pasan y 11 están pendientes a propósito; la cifra crece cada día y la da `node --test`). Este documento fija qué hace cada pieza, los dos contratos que más se van a repetir (el de un generador de cuentas y el de una forma de responder), el formato campo a campo de las tres piezas del guardado y lo que se registra en el piloto. La noticia mala es el **código del barrio**: hecho de verdad, con programa y pruebas, y con un plano para cada curso (decisión 2 de Pablo), el barrio de la primera calle con sus medallas ocupa **48 caracteres en 3.º y 50 en 4.º**, no los 16 a 20 que estimaba el concepto. Teclearlo cada semana no parece realista, y la partida con su perfil tampoco cabe en un código QR. **Aviso:** la última decisión de Pablo (el «cuaderno común», con usuario y contraseña para todos sus juegos, `BITACORA.md`, 29-11-2026) cambia de raíz cómo viaja la partida y el alias; no está encajada todavía en esta especificación, y mientras no lo esté vale lo que aquí se dice (apartado 7.1).

Escrito el 29-11-2026 y puesto al día ese mismo día, hacia las 10:30 (hora UTC), con el código de las demás secciones tal como estaba a esa hora: las cifras que aquí se dan por comprobadas se midieron entonces, con las órdenes del anexo C. Los archivos de esta sección son:

| Archivo | Qué es |
|---|---|
| `diseno/08-tecnica.md` | Este documento |
| `nucleo/codigo-barrio.js` | El programa que convierte un barrio en un código y al revés, con un plano para 3.º y otro para 4.º |
| `pruebas/codigo-barrio.test.js` | Sus 66 pruebas, entre ellas las dos que hacen fallar `node --test` si el mapa de destrezas o las plantillas de problemas se descuadran |
| `diseno/09-entrega-0-prototipo.md` | El plan del prototipo de cajas grises y la hoja de observación |

---

## 1. Cómo leer este documento

**«Comprobado»** quiere decir que se ha ejecutado o calculado el 29-11-2026, a la hora que dice el principio; el anexo C trae las órdenes para repetirlo. **«(supuesto)»** quiere decir decisión técnica sin probar en los ordenadores del centro ni con alumnado. Nada de lo que aquí se dice del navegador (guardar, descargar un archivo, funcionar sin internet) se ha probado en un ordenador de un colegio.

Palabras que se repiten:

- **Módulo:** un archivo de programa que hace una sola cosa y dice qué necesita de los demás.
- **Función pura:** un trozo de programa que, con los mismos datos de entrada, devuelve siempre lo mismo y no toca nada de fuera (ni la pantalla, ni el reloj, ni lo guardado). Se puede probar sin navegador.
- **Semilla:** el número de partida de un sorteo. Con la misma semilla salen siempre los mismos números, y así una cuenta se puede volver a fabricar idéntica.
- **Memoria del navegador:** el sitio del propio ordenador donde una página guarda datos (`localStorage`). No sale a internet.
- **Bit:** la unidad con la que se mide cuánta información cabe en un código. Un dato que puede valer dos cosas ocupa 1 bit; uno que puede valer 10 000, algo más de 13.

**Lo que ya existe en la carpeta** y este documento da por bueno, porque lo han escrito otras secciones de la especificación o el prototipo, que ya se está construyendo. El estado se midió ejecutándolo a la hora que dice el principio; como otras sesiones siguen trabajando, las cifras de pruebas solo valen para esa hora:

| Archivo | Qué hace | Estado |
|---|---|---|
| `sim/economia.js` y `datos/economia.json` | Reglas y números de la economía y del reloj (sección 01) | 72 pruebas: 66 pasan y 6 son cotas pendientes a propósito |
| `dominio/motor.js` | Motor de dominio (sección 04), con el reto con tiempo, el taller recomendado y la nota | 86 pruebas, todas pasan |
| `datos/mapa-destrezas.json` | El mapa único de destrezas (sección 02), con las listas de 3.º y de 4.º | `herramientas/comprobar-mapa.js` dice «Todo cuadra: 23 comprobaciones, 0 errores» |
| `datos/problemas-tablon.json` | Las plantillas de problemas (sección 03) | `herramientas/comprobar-problemas.js` dice «Todo cuadra: 0 errores» |
| `datos/textos-calle-1.json` | Todos los textos de la primera calle (sección 05) | Lo vigilan las pruebas de otras secciones |
| `datos/arte.json` y `arte/` | El inventario y la cadena de arte | 33 pruebas, todas pasan |
| `herramientas/simular-economia.js` y `simular-aprendizaje.js` | Los alumnos robot de las secciones 01 y 04 | Se usan aquí para medir (apartados 7, 8 y 9) |
| `nucleo/reloj.js`, `nucleo/azar.js`, `nucleo/registro.js`, `sim/jornada.js`, `actividades/`, `prototipo/` y `herramientas/robot-prototipo.js` | Las piezas del prototipo (sección 09, tareas 1 a 16) | Con sus pruebas: reloj 13, azar 15, registro 41, cinco generadores 105, formas de responder 77, bandejas 38, escalones 23, datos del prototipo 48, hilo y robot del prototipo 86 (81 pasan y 5 pendientes a propósito), lo que se puede vigilar de las pantallas sin navegador 20, limpieza 44 |
| `diseno/maquetas/` | Trece maquetas de cajas grises (sección 07) | — |
| `imprimibles/` | Las hojas para imprimir (sección 06) | — |
| `prueba-ordenadores/` | La página que comprueba si los ordenadores del centro conservan lo guardado | Publicada; su formato de guardado ya no se puede cambiar (`BITACORA.md`) |

---

## 2. Las piezas y qué hace cada una

La carpeta sigue la estructura del anexo del concepto. La columna «Hay» dice si el archivo existe hoy.

| Carpeta | Archivos | Qué hace | Hay |
|---|---|---|---|
| `nucleo/` | `reloj.js` | El único sitio que mira la hora del ordenador. Da la hora en milisegundos y la fecha del día (apartado 4) | **Sí** |
| | `cargar-datos.js` | Lee los archivos de `datos/` una sola vez, al abrir, y se los pasa a quien los necesite (apartado 3). Es la única pieza de `nucleo/` que usa la red | No |
| | `azar.js` | Sorteos con semilla (anexo B) | **Sí** |
| | `almacen.js` | Guardar, cargar y repasar lo cargado. Trabaja sobre un almacén que se le pasa: en el juego, la memoria del navegador; en las pruebas, uno de mentira | No |
| | `cambios-de-version.js` | Pone al día una pieza guardada con un formato antiguo (apartado 7.6) | No |
| | `codigo-barrio.js` | El código del barrio (apartado 8) | **Sí** |
| | `registro.js` | Lleva la cuenta de lo que se mide: segundos con tarea, respuestas, decisiones (apartado 12) | **Sí** |
| `sim/` | `economia.js` | Ladrillos, chispas, obras, llaves, estrellas, caja de la noche, timbre | **Sí** |
| | `jornada.js` | **El hilo de la jornada.** Une la economía, el motor, los generadores y el registro. Recibe acciones («compra el Huerto», «responde 24») y devuelve la partida nueva y lo que la pantalla tiene que enseñar. Es la única puerta por la que juegan la pantalla y el alumno robot | **Sí**, la del prototipo: la regla de los escalones se le pasa desde fuera |
| `dominio/` | `motor.js` | Qué sabe cada niño, qué le toca y qué hay que repasar | **Sí** |
| `actividades/` | `generadores/<bloque>/<destreza>.js` | Una destreza, un archivo: fabrica sus cuentas (apartado 5) | **Sí**, los cinco del prototipo |
| | `respuestas/<forma>.js` | Las formas de responder: seis en la primera calle, dos en el prototipo (apartado 6) | **Sí**, las dos del prototipo |
| | `visuales/<dibujo>.js` | Lo exacto que se dibuja por programa: bandejas, monedas, reloj, barras, cuadrícula, gráfico. Cada uno recibe datos y devuelve el dibujo como texto, sin tocar la pantalla | **Sí**, las bandejas |
| `ui/` | `app.js`, `entrada.js`, `mapa.js`, `tarea.js`, `talleres.js`, `libreta.js`, `timbre.js` | Las pantallas. Es la única carpeta que toca el navegador | No |
| | `maestro/` | Montaje, fichas, informe, galería de momentos, borrado | No |
| `datos/` | `economia.json`, `mapa-destrezas.json`, `textos-calle-1.json` | Números, destrezas y textos. Se cambian sin tocar programas | **Sí** |
| `herramientas/` | simulaciones, `comprobar-mapa.js`, `comprobar-problemas.js`, `robot-prototipo.js` | Programas que se usan al construir, no al jugar | **Sí** |
| | `alumno-robot.js`, `lista-de-archivos.js`, `analizar-piloto.js` | El robot que juega la calle entera por el hilo de la jornada; la lista para funcionar sin internet; la tabla del piloto | No |
| `pruebas/` | `*.test.js`, `apoyo/`, `copias/` y `partidas/` | Pruebas automáticas, sus piezas comunes, los dibujos de referencia y una partida guardada de cada versión | **Sí**, 19 archivos de pruebas; `partidas/` todavía no |
| `prototipo/` | `index.html`, `escalones.js`, `ui/` | Las pantallas de cajas de la entrega 0. Es una carpeta de usar y tirar: no está en el anexo del concepto y se borra cuando exista la calle jugable (sección 09) | **Sí** |
| raíz | `index.html`, `sw.js`, `pizarra.html` | El juego; el programa que lo deja funcionar sin internet (lo escribe una herramienta, apartado 10); la página de pizarra (entrega 1b) | No |

**Quién puede usar a quién.** Es la regla que permite probar el juego sin navegador y trabajar en dos piezas a la vez sin pisarse:

| Capa | Puede usar | No puede usar |
|---|---|---|
| `nucleo/` | Nada más que el propio lenguaje. Tres excepciones con nombre: `reloj.js` lee la hora, `almacen.js` recibe la memoria del navegador desde fuera y `cargar-datos.js` pide los archivos | Pantalla |
| `sim/economia.js`, `dominio/`, `actividades/` (menos la parte de pantalla de `respuestas/`) | `nucleo/` y los datos que se le pasan | Pantalla, hora del ordenador, azar sin semilla, memoria del navegador |
| `sim/jornada.js` | Todo lo anterior | Lo mismo |
| `ui/` y `prototipo/` | Todo | — |

Una prueba automática, `pruebas/limpieza.test.js` (44 pruebas, todas pasan), busca en esas carpetas las palabras que delatan una trampa (`Date.now`, `Math.random`, `document`, `localStorage`), se salta los comentarios y deja pasar solo las excepciones con nombre de la tabla. Antes de darla por buena mete una trampa en cada capa y comprueba que la caza.

**Por qué hace falta «el hilo de la jornada».** Los dos alumnos robot de las secciones 01 y 04 no se tocan: el de la economía no pasa por el motor y el del motor no pasa por la economía, y ninguno de los dos responde una cuenta fabricada de verdad. El hilo es la pieza que lo une: pide una cuenta al generador, la responde por la misma forma de responder y cobra con las mismas reglas. Ya existe el del prototipo (`sim/jornada.js`), con la regla fija de los escalones en lugar del motor, y el robot del prototipo (`herramientas/robot-prototipo.js`) juega por él. Las cotas del apartado 7 del concepto para la calle entera se probarán ahí cuando el hilo reciba el motor.

**Tamaño de los archivos.** La investigación proponía no pasar de unas 300 líneas por archivo. A la hora del principio, `dominio/motor.js` tenía 2 401 líneas, `sim/jornada.js` 1 231, `sim/economia.js` 829 y `nucleo/codigo-barrio.js` 703, con muchos comentarios (comprobado). No es urgente partirlos; lo que sí conviene mantener es **un generador por archivo**, porque de esos habrá cerca de cien.

---

## 3. Cómo se carga, sin paso de fabricación

El juego son archivos que el navegador lee tal cual. No hay ningún paso que los junte o los transforme (lo que se llama *build*), ni se instala nada.

1. `index.html` carga un solo programa, `ui/app.js`, como módulo. Ese archivo pide los que necesita, y cada uno pide los suyos. El navegador los va trayendo.
2. **Todo lo que hace falta para una jornada se carga al abrir,** no a mitad. Si la red de la sala se cae en el minuto 12, nada de lo que el niño vaya a pulsar está sin traer. Lo único que puede cargarse más tarde es lo que se usa fuera de la jornada (la zona del maestro, la galería de momentos).
3. **Los datos se leen en un solo sitio** (`nucleo/cargar-datos.js`, que llama `ui/app.js` al abrir, con la orden `fetch`) y se pasan como parámetro a quien los necesita. Ningún módulo de reglas lee un archivo por su cuenta: así las pruebas le pasan los datos que quieran. Los datos no se cargan con `import`, porque los navegadores antiguos de tabletas no lo admiten (dato de la investigación).
4. **Para probar en casa o en clase hace falta un servidor,** aunque sea el del repositorio (`node .claude/serve.js`): los módulos no se cargan abriendo el archivo con doble clic (comprobado en la investigación). En el colegio se entra por la dirección de la web publicada, con un acceso directo en el escritorio.
5. **Las pruebas y las herramientas se ejecutan con Node,** que ya está instalado, sin `package.json` ni nada de npm. Comprobado: Node 22.23.5 ejecuta estos archivos como módulos solo con verlos, y `node --test` desde la carpeta del juego encuentra los 19 archivos de pruebas y los pasa en unos 35 segundos.
6. **Suelo de navegadores (supuesto, heredado de la investigación):** Chrome 109, Firefox 115 y el Safari de un iPad con iOS 15. Una prueba automática buscará en el código lo que esos navegadores no entienden. Falta saber qué navegador hay en los ordenadores del centro: es parte de la comprobación del apartado 11.1 del concepto.
7. **Peso.** Sin dibujos, lo que se descarga es pequeño. Medido a la hora del principio: el mapa de destrezas pesa 272 KB (45 KB comprimido, que es como viaja), los textos 191 KB (37 KB), el motor 120 KB (33 KB), el hilo de la jornada 64 KB (17 KB) y la economía, programa y datos, 58 KB (16 KB). El mapa lleva explicaciones que el juego no necesita; una herramienta puede sacar de él una copia aligerada para jugar si hiciera falta.
8. **El sonido** viene apagado y no entra en el prototipo. Cuando entre, se usará `shared/sonido.js`, que ya existe y se carga aparte.

---

## 4. El tiempo: un reloj que se pasa desde fuera

### 4.1 La idea

Ninguna regla del juego mira la hora por su cuenta. La hora **se le pasa** desde fuera. En el juego, quien la pasa es `nucleo/reloj.js`, que lee la del ordenador. En las pruebas, quien la pasa es un reloj de mentira al que se le dice «ahora han pasado ocho minutos». Por eso los alumnos robot juegan trimestres enteros en un momento (comprobado: 10 800 jornadas de robot, pasando además cada partida por el código del barrio con los dos planos, en unos 8 segundos).

Contrato de `nucleo/reloj.js` (ya escrito, con 13 pruebas que pasan):

| Función | Qué devuelve |
|---|---|
| `relojDeVerdad()` | Un reloj con `ahoraMs()` (milisegundos del ordenador) y `hoy()` (la fecha local, «2027-01-11») |
| `relojDePrueba(inicioMs, fecha)` | Lo mismo, pero quieto: solo avanza cuando la prueba llama a `avanzar(ms)` o a `ponerFecha(fecha)` |
| `diaEntero(fecha)` | Los días pasados desde el 1 de septiembre de 2026. Es el número que pide el motor de dominio y el «día» del código del barrio |

### 4.2 Poner la partida al día

La función ya existe y está probada: `ponerAlDia(partida, datos, ahoraMs)`, en `sim/economia.js`. Recibe la partida y la hora, y devuelve **una partida nueva** con todo lo que ha pasado desde la última vez (segundos de campana, minutos de obra, obras terminadas) y la lista de cosas que la pantalla tiene que enseñar. La pantalla la llama una vez por segundo. No hay nada más que mueva el tiempo. Al abrir el juego, o al volver a la pestaña, se llama antes a `pararElReloj`, para que el hueco no cuente.

Cómo se portan los dos relojes del concepto en cada caso. Lo que toca a las reglas lo vigilan las pruebas de la sección 01 (`pruebas/economia.test.js`, que pasan): un hueco largo solo cuenta el salto máximo, el reloj hacia atrás no cuenta y fuera de jornada no pasa nada; una jornada cortada se retoma donde quedó, con sus minutos y sin otra caja de la noche; una jornada al día y tres por semana; y por la noche Reme adelanta 15 minutos de cada obra, una sola vez. Lo que toca a la pantalla (que la franja esté quieta, que ocultar la pestaña pare el reloj, los cinco minutos sin tocar nada) es supuesto:

| Situación | La campana (minutos de la jornada) | El reloj de las obras |
|---|---|---|
| El niño está en el mapa | Avanza | Avanza |
| Hay una cuenta delante | Avanza, pero no se ve | Avanza por debajo, a favor del niño. La franja está quieta y salta al confirmar: lo pasado más las chispas |
| Se cierra el navegador, se va la luz o se cambia de pestaña | Se para. La jornada se retoma con los minutos que quedaban, ese día u otro | Se para: el hueco no cuenta |
| El ordenador se queda dormido con el juego abierto | Al volver cuentan 2 minutos como mucho (`salto_maximo_seg`) | Lo mismo |
| Alguien atrasa el reloj del ordenador | No pasa nada: se toma la hora nueva como referencia y ese salto no cuenta | Lo mismo |
| El niño no toca nada en 5 minutos (supuesto) | El juego guarda y vuelve a la pantalla de fichas, como si se hubiera cerrado | Se para |
| Suena el timbre | Jornada cerrada | Lo que quedó en marcha espera a la noche |
| Se abre otro día | Jornada nueva (si el tope de jornadas por día y por semana lo deja) | Reme adelanta 15 minutos de cada obra, una sola vez; después, la caja de la noche |

**El día y la semana.** Hay tres cosas que usan el calendario de verdad, y todas salen de la fecha que da el reloj: el tope de una jornada al día y tres por semana, la semana del calendario de la clase (de la que salen las llaves) y los repasos con días de por medio. La semana se calcula con `semanaDeClase(fechaDeInicio, hoy)`, que ya existe.

**Una lectura que se hereda.** El apartado 7 del concepto dice a la vez que cerrar el juego «equivale a un timbre» y que una jornada cortada «se retoma donde quedó». La sección 01 lo ha resuelto así, y aquí se sigue: cerrar guarda y para los relojes; si al volver quedan minutos de esa jornada, se retoma; el timbre de verdad solo lo dan la campana o el botón.

---

## 5. El contrato de un generador de cuentas

Un generador es un archivo que fabrica las cuentas de **una** destreza. Todos tienen la misma forma. Ya hay cinco, los del prototipo; el anexo A resume el primero, el de «repartir en cajas, con lo que sobra» (`actividades/generadores/division/repartir-en-cajas-con-resto.js`). Los ejemplos de este apartado salen de él.

### 5.1 Lo que recibe

| Entrada | Qué es | Quién la decide |
|---|---|---|
| `semilla` | Un número entero. Con la misma semilla sale la misma cuenta | El hilo de la jornada, a partir de la semilla de la partida y de un contador |
| `escalon` | 1, 2 o 3 | El motor de dominio (en el prototipo, una regla fija) |
| `variante` | Una de las que el generador declara para ese escalón («con resto» y «sale justo»). Si no se dice, se sortea | El motor, que necesita un acierto en cada variante para dar el oro |
| `lugar` | Dónde pasa: solo cambia las palabras (molletes y bolsas, lápices y cajas). Tiene que ser uno de los lugares que el mapa de destrezas da a esa destreza; si no, el generador se niega | El hilo |
| `sinContar` | Si el dibujo no debe dejar contar la respuesta de uno en uno | El motor, desde plata |

### 5.2 Lo que devuelve: la cuenta

La cuenta es **un dato**, no una pantalla. Lleva lo que hay que decir, lo que hay que dibujar y cómo se responde; cómo se pinta lo decide la pantalla.

| Campo | Qué lleva | Ejemplo |
|---|---|---|
| `id` | Destreza, escalón, variante y semilla. Con eso se vuelve a fabricar la misma cuenta | `repartir-en-cajas-con-resto:2:llenas-y-sobran:839201` |
| `texto.situacion` | Una o dos frases cortas | «33 molletes en bolsas de 4.» |
| `texto.pregunta` | La pregunta, que va en línea aparte | «¿Cuántas bolsas llenas puedes vender? ¿Cuántos molletes sobran?» |
| `dibujo` | Qué dibujo y con qué datos, o nada | bandejas: caben 4, hay 33, se pueden contar |
| `responder` | La forma de responder y sus casillas, cada una con su unidad | llenar en el dibujo; casillas «llenas» (bolsas, en el dibujo) y «sobran» (molletes, con el teclado) |
| `solucion` | La respuesta buena, casilla por casilla | llenas 8, sobran 1 |
| `comprobacion` | La misma respuesta, sacada por otro camino | «8 × 4 + 1 = 33» |
| `errores` | Como mucho **dos** respuestas equivocadas que se pueden calcular, cada una con su código y su pista con los números de esa cuenta | 9 llenas y 0 sobran: «cuenta la que no se llena» («La última bolsa no está llena: esa no se vende.») |
| `pista` | Una sola frase, que no da el resultado | «Llena bolsas de 4 hasta que no llegue para otra.» |
| `masPequeno` | El mismo problema hecho más pequeño con los mismos datos: es en lo que se convierte un error. Lleva su texto, su solución casilla por casilla y su unidad | «Con 8 bolsas llenas llevas 32. ¿Cuántos faltan hasta 33?» (falta 1 mollete) |

Además de `generar`, cada archivo ofrece cinco cosas: la **lista de lugares** donde sale, que es la del mapa de destrezas; su **lista de variantes** por escalón; su **catálogo de errores típicos**, con la pista de cada uno; `reconocerError`, que dice si una respuesta dada es uno de esos errores; y `ejemplo`, el **ejemplo resuelto** de «Enséñame uno», paso a paso y con los mismos números que el mapa de destrezas. El ejemplo va en estilo tradicional, que es lo que ha contestado Pablo.

### 5.3 Lo que un generador no hace

No decide la dificultad, no sabe quién es el niño, no paga, no dibuja y no elige al vecino que trae la cuenta. Tampoco corrige: eso es cosa de la forma de responder.

### 5.4 Lo que se le exige a todos, con pruebas

Cada generador se prueba con 5 000 semillas por escalón y por lugar, con las exigencias comunes de `pruebas/apoyo/` (los cinco de hoy las pasan). Para ver que la prueba caza un generador estropeado, se estropeó a propósito una copia del de repartir, dos veces: con lo que sobra mal calculado fallan 11 de sus 22 pruebas, y con una frase demasiado larga fallan 13 (comprobado a la hora del principio, en una copia fuera del repositorio).

1. Con la misma semilla sale la misma cuenta.
2. La solución es correcta, calculada por un segundo camino que no comparte programa con el primero (en el de repartir, metiendo las cosas de una en una y cerrando cada bolsa cuando se llena, en vez de dividir). Y el problema más pequeño también.
3. Ningún número pasa de 9 999 ni lleva decimales.
4. **Leer no puede ser la barrera:** como mucho tres frases y 30 palabras entre la situación y la pregunta.
5. **Ningún reparto con resto tiene doble lectura:** la pregunta dice «llenas» o «hacen falta para…».
6. Las casillas de la respuesta son las de la solución.
7. Los errores típicos son como mucho dos, distintos entre sí y de la solución, sin números negativos, y cada uno tiene su pista.
8. La variante pedida se respeta y, entre todas las semillas, salen todas las variantes.
9. El ejemplo resuelto coincide, palabra por palabra y número por número, con el del mapa de destrezas, y los lugares del generador son los del mapa.

Una cosa que solo se ve al escribir el generador: **la concordancia.** «¿Cuántas cajas llenas…?», pero «¿Cuántos bancos…?». Si las palabras de cada lugar se cambian sin más, sale «¿cuántas bancos?». Por eso cada lugar del generador de repartir lleva escritas sus formas («Cuántos» o «Cuántas», «llenas» o «llenos»), y es una regla para todos los generadores.

**Las variantes las declara el generador.** Sin ellas el oro sale más fácil de lo que debe (sección 04). Cada generador las declara, el mapa de destrezas las lleva para las 22 destrezas con medalla de la primera calle, y `herramientas/comprobar-mapa.js` comprueba que, donde hay generador, dicen lo mismo.

**La cuenta gemela** (la revancha y el cliente gemelo) es la misma destreza, el mismo escalón y la misma variante con otra semilla; una prueba vigila que no salgan los mismos números.

---

## 6. El contrato de una forma de responder

Una forma de responder es la manera en que el niño dice su respuesta: teclear un número, llenar bandejas, poner monedas. La primera calle tiene **seis** y el prototipo **dos** (teclear un número y llenar bandejas), que ya existen con 77 pruebas. Los nombres son los del mapa de destrezas: `teclear-numero`, `elegir-opcion`, `ordenar-clics`, `poner-monedas`, `poner-hora` y `marcar-dibujo`.

Cada forma es un archivo con dos mitades. La primera no toca la pantalla, y por eso la usan las pruebas y el alumno robot. La segunda sí.

| Mitad | Función | Qué hace |
|---|---|---|
| Sin pantalla | `nueva(cuenta)` | Devuelve la respuesta vacía: las casillas en blanco, ninguna bandeja llena |
| | `aplicar(estado, gesto)` | Devuelve la respuesta después de un gesto: una cifra, un borrado, otra bandeja |
| | `lista(estado)` | Dice si ya se puede confirmar. Una respuesta vacía o a medias no se puede confirmar, y por tanto nunca cuenta como fallo |
| | `leer(estado)` | Devuelve lo que el niño ha dicho, con la misma forma que la solución de la cuenta: «llenas 7, sobran 2» |
| | `corregir(cuenta, respuesta)` | Dice si está bien y, si no, por qué: el valor o la unidad. Nunca mira cómo se ha llegado |
| | `gestosPara(cuenta, respuesta)` | La lista de gestos que llevan a esa respuesta. Es como responde el robot |
| | `decir(estado)` | La respuesta en palabras, para un lector de pantalla |
| Con pantalla | `montar(sitio, cuenta, avisos)` | Pinta la forma en su sitio, escucha el ratón y el teclado y avisa cuando cambia algo y cuando el niño confirma. Devuelve cómo quitarla, cómo darle el foco y cómo **enseñar una respuesta** (para que el error se vea en el dibujo) |

Reglas que cumplen todas, vigiladas por pruebas donde se puede:

1. **Toda destreza usa una de las formas que declara en el mapa,** y ninguna de la primera calle usa una séptima.
2. **Todo se hace con clics y todo se hace con teclado.** Nada se arrastra por defecto. Las teclas son las de la sección 07 (apartado 5): las cifras escriben, Retroceso deshace el último gesto, Intro confirma, y ninguna respuesta pide una letra.
3. **La forma no decide qué pasa después.** Devuelve la respuesta; el hilo de la jornada corrige, mide los milisegundos, da las chispas y elige la consecuencia.
4. **Lo que se mide** lo mide el hilo, igual para todas: milisegundos hasta el primer gesto y hasta confirmar. Con eso el motor sabe si una respuesta errónea fue «precipitada» (menos de segundo y medio) y el registro cuenta el tiempo con tarea, con su tope de 90 segundos sin tocar nada.
5. **Lo que el niño ve al fallar** sale de la cuenta (`masPequeno` y la pista del error reconocido), no de la forma.

---

## 7. El guardado

### 7.1 Qué se puede fijar ya y qué espera

> **Decisión de Pablo pendiente de encajar: el cuaderno común.** El 29-11-2026 Pablo decidió que todos sus juegos entren con **usuario y contraseña** y guarden las notas en un sistema común a todos (Pablo habla de hojas de cálculo con Google Apps Script y de su cuaderno de Notion; cómo se hace lo estudia `docs/cuaderno-comun/`). Lo apunta `BITACORA.md`: la «nube apagada» deja de valer, la partida viaja con el usuario, la comprobación de los ordenadores pasa a decidir solo qué ocurre sin internet, y el alias de lista cerrada y el carné de papel se sustituyen por el usuario del sistema común. Ese sistema se diseña aparte para todos los juegos (`docs/cuaderno-comun/` y `backend/cuaderno/`). **Esta especificación todavía no lo recoge**, y hay que decidir si el guardado, el alias, el carné, la copia en archivo y el código del barrio de la entrega 1a se rehacen sobre él. Mientras no se decida, vale lo de abajo: las tres piezas se guardan igual en la memoria del navegador, sea cual sea el sistema que las lleve después de un ordenador a otro.

El concepto dice que el guardado no se especifica hasta saber cómo son los ordenadores del centro. Pablo ha contestado «no lo sé» a si cada niño vuelve al mismo ordenador, así que la pregunta sigue abierta. Lo que sigue es **lo que vale para todas las salidas** del apartado 11.1 del concepto (y para la cuarta que abre la respuesta de Pablo sobre los usuarios, apartado 8.8): qué piezas hay, qué lleva cada una y cómo cambian de versión. Lo que no se fija es **cómo viaja** la partida de un ordenador a otro; el apartado 8 dice lo que cuesta cada manera.

### 7.2 Las tres piezas y las demás claves

Todo se guarda en la memoria del navegador con el prefijo `matemopolis-`. `<ficha>` es el identificador de la ficha: ocho letras y cifras al azar que no dicen nada del niño.

| Clave | Qué guarda |
|---|---|
| `matemopolis-fichas` | La lista de fichas de ese ordenador (apartado 9) |
| `matemopolis-partida-<ficha>` | **Pieza 1: la partida,** es decir, el barrio |
| `matemopolis-perfil-<ficha>` | **Pieza 2: el perfil de aprendizaje** |
| `matemopolis-informe-<ficha>` | **Pieza 3: lo justo para el informe del maestro** |
| `…-partida-<ficha>-ant` y `…-perfil-<ficha>-ant` | La copia anterior de las piezas 1 y 2, por si la última se estropea |
| `matemopolis-partida-<fichaA>+<fichaB>` | El barrio de una pareja (sección 06, apartado 10): una partida aparte. Cada niño conserva su perfil y su informe |
| `matemopolis-montaje` | Los ajustes del ordenador que pone el maestro: curso, fecha de inicio, minutos, número de ordenador |
| `matemopolis-zona` | La clave de la zona del maestro, guardada revuelta, no tal cual |
| `matemopolis-sesion` | Una marca para saber si el juego está abierto en dos pestañas a la vez |
| `matemopolis-p0-sesion` y `matemopolis-p0-anterior` | La sesión del piloto y su copia anterior, con el registro dentro (solo en el prototipo, comprobado en `prototipo/ui/guardado.js`; apartado 12) |

Las tres piezas van separadas desde el primer guardado, como manda el concepto. La razón práctica: el barrio se puede enseñar, copiar y llevar a otro sitio sin llevarse lo que el niño sabe; y el informe tiene una lista cerrada que se puede vigilar.

### 7.3 Pieza 1: la partida

Es un objeto con cinco bloques. El bloque `economia` es, tal cual, la partida de `sim/economia.js`, que ya existe; los otros cuatro son nuevos.

**Qué quiere decir aquí «formato compacto».** El concepto pide guardar el barrio en formato compacto desde el primer guardado, para que el día que tenga que viajar no haya que rehacer nada. Aquí se cumple así: **todo campo de la partida tiene un tamaño cerrado** (un número entre tanto y tanto, o un puesto en una lista), y hay una función ya escrita y probada, `camposDeLaPartida`, que saca de la partida los números que viajan. La última columna dice qué viaja en el código del barrio.

| Bloque | Campo | Qué es | Valores | ¿Viaja en el código? |
|---|---|---|---|---|
| — | `v` | Versión del formato de esta pieza | 1 | La letra del plano |
| — | `ficha` | De quién es | Identificador | No |
| — | `semilla` y `contador` | De ellos sale la semilla de la cuenta siguiente | Enteros | No |
| `economia` | `ladrillos` | Ladrillos en el almacén | 0 a 9 999 | Sí |
| | `chispas_farol` | Chispas guardadas en el farol de Reme | 0 a 6 | Sí |
| | `estrellas` | Estrellas ganadas | 0 en adelante | Sí, hasta 255 |
| | `hucha` | Hucha de la fiesta | 0 en adelante | Sí, hasta 9 999 |
| | `fiestas` | Fiestas celebradas | 0 en adelante | Sí, hasta 3 («tres o más») |
| | `nivel_cole` | Nivel del cole | 1 a 3 | Se deduce de las obras hechas |
| | `hechas` | Obras terminadas, por orden | Lista de identificadores | Sí, sin el orden |
| | `por_inaugurar` | Terminadas sin cortar la cinta | Lista | Sí, hasta dos |
| | `obras` | En marcha: cuál, segundos que faltan y segundos totales | Como mucho dos | Sí, en minutos enteros |
| | `obra_elegida` | La obra de la franja, la que recibe las chispas | Identificador o nada | Sí |
| | `primera_tienda` | Cuál abrió primero | Panadería, papelería o nada | Sí |
| | `pieza_del_solar` | Quiosco, petanca o templete | Una de tres o nada | Sí |
| | `adornos` | Cuántos tiene de cada uno | Enteros | Sí, hasta 15 de cada |
| | `regalos_de_reme` | Cuántos regalos ha hecho ya Reme | Entero | Solo cuál toca ahora |
| | `jornadas_jugadas` | Jornadas abiertas | Entero | No |
| | `dias_jugados` | Fecha y semana de cada jornada, para los topes | Lista | Solo las de esta semana |
| | `jornada` | La jornada abierta o la última: número, semana, duración, segundos gastados, si está abierta, si sonó el timbre, caja de la noche por recoger, turnos y pedidos cobrados, lugares bien atendidos y estrellas de hoy | — | No: el código se da al timbre |
| | `reloj_ms` | Última hora leída | Milisegundos o nada | No |
| | `cuenta` | Sumas de la partida: ladrillos y chispas ganados, y lo mandado a la hucha | Enteros | No |
| `elecciones` | `cole`, `plaza` | Nombre del colegio y de la plaza | Puesto en su lista; 0 = sin elegir | Sí |
| | `nombre.panaderia`, `nombre.papeleria` | Nombre de cada tienda | Puesto en su lista de 8; 0 = sin elegir | Sí |
| | `toldo.panaderia`, `toldo.papeleria` | Color del toldo | 1 a 8; 0 = sin elegir (supuesto: ocho colores) | Sí |
| | `candidatas_plaza` | Los cuatro nombres que salen a votación | Cuatro puestos | No |
| `album` | `trofeos` | Papeles de Tachón que están en el álbum | Ocho casillas de sí o no | Sí |
| | `cartel` | El cartel de Tachón está plantado | Sí o no | Sí |
| | `contrato` | Ya se le desmontó el plan del capítulo | Sí o no | Sí |
| `guion` | `paso` | Por dónde va de los primeros cinco minutos | Entero | No: quien trae un código ya los ha pasado |
| | `estrenos` | Novedades del calendario que ya ha visto | Lista | No |
| `colocados` | — | Dónde está cada adorno | **Sin definir** (apartado 14, punto 7) | No |

**El título de calle terminada** (decisión 12 de Pablo: un título por calle terminada, que no cambia la paga) no lleva campo propio: se deduce de las obras hechas. El concepto (apartado 8) lo da «cuando están abiertos todos los lugares de una calle», y la sección del guion (05, apartado 18) fija el momento: al cortar la cinta del último de los cinco lugares (Conserjería, Panadería, Papelería, Aula y Huerto), hacia la jornada 4 a 7. Como la Conserjería está abierta desde el principio, la regla es que la Panadería, la Papelería, el Aula y el Huerto estén en `hechas` y no en `por_inaugurar`. La función `tieneElTituloDeLaCalle` de `nucleo/codigo-barrio.js` la aplica a los campos del código, así que el título viaja sin ocupar nada (comprobado con una prueba: no llega con el Huerto en obras ni con la cinta sin cortar, llega al cortarla y no pide chocolatada).

La hucha ya tiene tope en la economía (9 999, `datos/economia.json`), y la chocolatada se celebra como mucho una vez por jornada; en el código caben las dos (apartado 8.6).

### 7.4 Pieza 2: el perfil de aprendizaje

Es, tal cual, el perfil de `dominio/motor.js`, que ya existe y lleva su número de versión.

| Campo | Qué es | ¿Viaja en el código? |
|---|---|---|
| `v` | Versión del formato | — |
| `ajustes` | La hoja de ajustes de la ficha: curso y trimestre del plan, acierto buscado del 90 %, turnos cortos, pedido corto, modo tranquilo, apoyos largos, destrezas que el maestro ha abierto antes de tiempo, **el taller recomendado a este alumno** (decisión 11: un cartel en su puerta, sin fecha y sin marca de «pendiente») y si es la partida de casa, que no propone nota (decisión 14) | Solo el curso, que lo dice la letra del plano |
| `retos` | El reto con tiempo (decisión 13: voluntario y privado), por destreza: solo la mejor marca y cuántas veces lo ha hecho. Lo que se responde en el reto no se apunta en ningún otro sitio | No |
| `temasElegidos` | Cuántas veces ha elegido cada destreza en un cartel del Aula | No |
| `enAprendizaje` | Las destrezas que el motor lleva ahora con este niño (tres como mucho) | No: se vuelven a elegir |
| `jornada` | La jornada abierta: día, destrezas fijadas y lo respondido hoy por destreza | No |
| `jornadas`, `ultimoDia` | Jornadas cerradas y último día jugado | El día |
| `jornadasDeRepasoPendientes` | Las de septiembre | No |
| `hueso` | El hueso de la última jornada y su día | Sí |
| `ritmo` | Los segundos de las últimas cuentas y si le tocan turnos cortos | No |
| `situar`, `precipitadasSeguidas` | Cómo va la colocación inicial; respuestas precipitadas seguidas | No |
| `destrezas` | Una ficha por destreza con alguna respuesta (tabla siguiente) | Solo la medalla |

Cada destreza guarda 37 datos (comprobado en los perfiles que deja el robot del aprendizaje). Agrupados:

| Grupo | Campos | Qué son |
|---|---|---|
| Lo que sabe | `th`, `nEst`, `esc`, `racha`, `fallosSeg` | La estimación interna, con cuántas respuestas se ha hecho, el escalón en el que trabaja, los aciertos seguidos y los fallos seguidos |
| Recuentos | `n`, `limpios`, `dias`, `ultDia`, `mejorTanda` | Respuestas válidas, aciertos a la primera y sin ayuda, días distintos, último día y mejor tanda de taller |
| Para la plata y el oro | `ult8`, `ult10`, `tms`, `variantes`, `diasAlto`, `criterioDia`, `oroDia`, `confirmadas` | Las últimas respuestas sin apoyos, los milisegundos de los últimos aciertos, los aciertos por variante, los días con acierto en el escalón alto y la confirmación del oro |
| La medalla | `medalla`, `brillo`, `plataEnTaller`, `fase` | La que ve el niño (no baja nunca), si conserva el brillo, si hay un vecino de visita y el estado de verdad |
| Repasos | `caja`, `prox`, `fallosRepaso` | En qué punto del calendario de repasos está, desde qué día tiene uno vencido y cuántos ha fallado |
| Avisos | `apartadaHasta`, `atascadaHasta`, `atascos`, `jornadasFlojas`, `laguna`, `sinTocar`, `sit`, `apoyoHasta`, `tema`, `errores` | Lo apartado con «Esto aún no lo hemos dado», los atascos y cuántas veces se ha atascado (la nota lo lee), la colocación, hasta cuándo lleva apoyos, si la eligió en un cartel del Aula y el recuento de cada error típico |
| Para el informe | `dondeRespondio`, `ayudas` | Cuántas respuestas fueron en el modo normal, en el taller, en pareja o en una cuenta equivalente; y cuántas ayudas se pidieron sin intentarlo y después de intentarlo. No intervienen en ninguna regla |

De todo eso, en el código del barrio solo viaja la medalla en ocho estados (apartado 8.2). El resto es «el detalle fino del perfil» que el concepto ya daba por perdido si la partida viaja tecleada.

**Cuánto ocupa** (comprobado con 45 perfiles del robot del aprendizaje: tres robots, una, dos y tres jornadas por semana, cinco tiradas, un trimestre de 3.º, 20 respuestas por jornada): entre 6,6 y 20,4 KB, con entre 8 y 24 destrezas tocadas; es decir, entre 0,77 y 0,86 KB por destreza. Con las 30 destrezas de 4.º serían unos 26 KB (cálculo). Un detalle para quien programe: `tms` guarda los milisegundos con todos sus decimales («3744.0412748818276»). Redondearlos a milisegundos enteros quita entre un 4 y un 11 % del perfil y no cambia ninguna regla.

### 7.5 Pieza 3: el informe para el maestro

La lista cerrada de lo que puede salir del ordenador la fija la sección 06 (apartado 5) y aquí no se toca. Aquí se dice cómo se guarda y cómo se vigila. En la tercera pasada de la sección 06 (29-11-2026) la lista ha crecido por la nota automática que pide Pablo (decisión 10): este apartado está puesto al día con ella.

**En el ordenador del alumno se guarda solo lo que no se puede volver a calcular:**

| Campo | Qué es |
|---|---|
| `v` | Versión del formato. Pasa a 2 con la nota |
| `jornadas` | Una fila por jornada: día; minutos de jornada y minutos con tarea; respuestas, a la primera, corregidas y con ayuda; ayudas pedidas después de un intento y sin intento; revanchas ofrecidas y hechas; usos de «Esto aún no lo hemos dado»; si fue en pareja; el cartel elegido en el Aula; el hueso del día y si superó el de la jornada anterior |
| `pasos` | Cuatro filas fijas (entender, elegir la operación, calcular, poner la unidad) con intentos y fallos |
| `revisiones` | Una fila por día de revisión: día, hoja, versión, **origen** («pantalla» o «papel») y **trimestre**. Si es de pantalla, por cada ejercicio la destreza y si acertó. Si es de papel, por cada destreza de la hoja, cuántos ejercicios tenía y cuántos acertó, o «no la hizo»: lo apunta el maestro con botones en «Notas del trimestre» (sección 06, apartado 3.12) |
| `decisiones` | Lo que el maestro decide en «Notas del trimestre» de esta ficha, en este ordenador: por trimestre y criterio, la nota que pone él (del 1 al 10, o «sin nota»), el día, **la nota que proponía el juego ese día** y, si la ha marcado como copiada a Séneca, el día en que lo hizo. Es lo único parecido a una nota que queda escrito, y lo escribe una persona |
| `visita` | Solo en una ficha de visita del modo de parejas (sección 06, apartado 10): el alias del anfitrión en cuyo usuario está. Vacío en las demás |

Las respuestas en pareja y en taller y las ayudas ya no hace falta guardarlas aquí: las lleva el propio perfil (`dondeRespondio` y `ayudas`, apartado 7.4).

**La nota automática** (sección 06, apartado 7) **no se guarda:** se calcula cada vez que el maestro abre «Notas del trimestre» o descarga el informe. Es una función pura que recibe:

- el estado real de cada destreza, con su escalón y sus respuestas válidas (`informe` del motor), y del perfil, los aciertos limpios de cada una y la comprobación del oro sin pedir rapidez (`cumpleCriteriosDeOro` con el modo tranquilo);
- el mapa de destrezas (criterios por curso, tipo, ciclo, plan y `vuelve_en_cuarto`);
- las `revisiones` de esta pieza;
- y del montaje del ordenador (`matemopolis-montaje`): el curso, si el ordenador es del centro, si la nota está encendida y el peso de la revisión (por defecto, 40 %).

Devuelve, por criterio, el valor con un decimal, la nota entera del 1 al 10, su término (IN, SU, BI, NT o SB), el grado en palabras, las destrezas con su peso y sus puntos, o «sin nota» con su motivo. La fórmula paso a paso y sus casos de prueba están en la sección 06 (apartado 7.2 y anexo). Así, si el motor o el mapa cambian, la nota cambia con ellos, y en el ordenador del alumno no queda escrita ninguna nota que nadie haya mirado. La revisión de papel que prepara el maestro (destrezas y número de ejercicios de cada una) se recuerda con el montaje, para que apuntar los aciertos de cada niño sea pulsar botones.

**El archivo que se descarga** (entrega 1b) se monta en el momento, con esta pieza, el perfil, el mapa y el montaje. Lleva los ocho bloques de la sección 06: cabecera, jornadas, destrezas, problemas por paso, días de revisión, evidencias por criterio, indicadores de actitud y notas del trimestre. Su primera línea dice `matemopolis-informe` y su versión. La cabecera dice si el ordenador es del centro: si no lo es, el bloque de notas va vacío.

**Si un día existe el panel de clase** (solo si sale bien su prueba, concepto, apartado 9), la tabla para pasar a Séneca saldría con el formato de la investigación sobre Séneca: una fila por alumno, ordenada por alias; columnas `N.º;Alias;` y una por criterio con su código y su letra de curso (`5.2.a`); separador punto y coma; UTF-8 con marca inicial; nota entera o vacío, nunca 0; y la columna `N.º` vacía, porque el número de lista no entra en el juego (regla 2 de privacidad). Hasta entonces, la nota se copia a mano con la hoja de papel `imprimibles/hoja-de-notas-para-seneca.html` (sección 06, apartado 7.8).

**Cómo se vigila la lista cerrada.** Una prueba automática monta el informe de una ficha de ejemplo y compara, uno a uno, los nombres de todos sus campos con la lista de la sección 06. Si aparece un campo que no está en la lista, la prueba falla. Otra prueba comprueba que en el archivo no hay ladrillos, ni estrellas, ni tiempos de respuesta, ni ajustes de la ficha, ni el taller recomendado, ni la marca del reto con tiempo, ni ningún número de lista. Y una tercera, que con el montaje «Este ordenador es del centro: No» la función de la nota devuelve «sin nota» en todos los criterios.

### 7.6 Versiones y cambios de formato

1. **Cada pieza lleva su número de versión,** que empieza en 1 y sube de uno en uno. (Hoy la partida lo llama `version` y el perfil `v`: conviene igualarlo antes del primer guardado de verdad.)
2. **Cada subida trae su función de cambio** en `nucleo/cambios-de-version.js`: recibe la pieza en la versión *n* y la devuelve en la *n + 1*. Al cargar se aplican en cadena.
3. **En `pruebas/partidas/` se guarda para siempre una pieza de ejemplo de cada versión.** Una prueba las carga todas, las pone al día y comprueba que el resultado es una partida con la que se puede jugar.
4. **Antes de escribir, la versión anterior pasa a la copia `-ant`.** Si la principal no se puede leer, se usa la copia y se avisa.
5. **Lo cargado se repasa** antes de usarlo: tipos, tamaños e identificadores que existan en los datos. Lo que no cuadre se descarta con un aviso; nunca se rompe el juego. Si una obra desaparece de los datos en una versión nueva, se devuelven sus ladrillos.
6. **Si lo guardado es de una versión más nueva que el programa** (un ordenador que no se ha actualizado), no se toca: se avisa y se deja jugar en otra ficha.
7. **Los identificadores no se cambian ni se reutilizan nunca:** los de las obras, los de las destrezas y los puestos de las listas cerradas (alias, nombres). Las listas solo crecen por el final.
8. **El código del barrio tiene su propio sistema:** cada plano tiene una letra y no se cambia jamás; si hace falta otro, se añade con otra letra y el viejo se sigue leyendo (apartado 8.3).

### 7.7 Cuándo se guarda, y otras reglas

- Se guarda a los dos segundos del último cambio, cada treinta segundos, al terminar cada tarea, en cada compra, al timbre y en el momento en que la pestaña se oculta o se cierra (supuesto, tomado de la investigación: la escritura en la memoria del navegador es inmediata y le da tiempo a terminar).
- **La cuenta a medias no se guarda.** Si se va la luz con un cliente delante, lo ya respondido queda en el perfil, el turno se cobra con los clientes atendidos y ese cliente se pierde (supuesto).
- **Dos pestañas:** la segunda que se abre avisa y no deja jugar, para que no se pisen.
- **Si el ordenador no deja guardar** (navegación privada, memoria llena), se dice en la portada antes de empezar, no al final.
- **Borrar.** Borrar una ficha quita sus tres piezas, las copias y su línea en la lista. Desde la zona del maestro se borran todas las de la clase. Una prueba automática lo vigila, como pide el concepto: después de borrar, en el almacén no queda ninguna clave con ese identificador.

### 7.8 La copia en archivo

El concepto la pide en la salida 1 («copia en archivo al cerrar cada capítulo») y es la manera de viajar de la salida 2 cuando hay carpeta de red o Moodle Centros. Es un solo archivo de texto por ficha, que se descarga con un botón y se vuelve a cargar con otro. No se programa hasta saber en qué salida se está (y hasta decidir qué pasa con el cuaderno común, apartado 7.1); lo que se fija ya es su forma, para que sea la misma en todas.

Este archivo es el que puede acabar en una carpeta de red, en Moodle o en manos del niño. Por eso **no lleva las tres piezas tal cual**, sino una lista cerrada de campos, que es la misma que hay que poner en la petición a la dirección (el aviso a la dirección dice que no se sacará nada de los ordenadores sin una autorización nueva con «la lista exacta de datos»):

| Parte | Qué lleva | Qué se queda en el ordenador |
|---|---|---|
| Cabecera | `formato: "matemopolis-copia"`, versión del formato, versión del juego y día en que se hizo | — |
| Ficha | La línea de esa ficha en `matemopolis-fichas`: identificador, puesto del alias, figurita, día de creación, si es de rescate | La clave de dibujos |
| Partida (pieza 1) | Entera: es el barrio, sin nada de lo que el niño sabe | — |
| Perfil (pieza 2) | Todo lo que el motor necesita para seguir jugando: el plan y los ajustes de la ficha, y por destreza lo que sabe, sus recuentos, la medalla, los repasos y los avisos. En lugar de los milisegundos de los últimos aciertos (`tms`), un solo «sí» o «no» por destreza: si ya cumple la respuesta ágil que pide el oro. De `ritmo`, solo si le tocan turnos cortos | `tms` y los segundos de `ritmo` (son tiempos de respuesta: la regla 3 del documento de privacidad dice que no salen); la marca del reto con tiempo (`retos`), que es privada (decisión 13) |
| Informe (pieza 3) | Las filas de `jornadas` y `pasos`: recuentos por sesión, sin tiempos de cada respuesta | `revisiones` (los días de revisión) y `decisiones` (las notas que pone el maestro y la que proponía el juego), que se quedan en el ordenador donde las apuntó el maestro; y `visita`, que solo vale en ese ordenador |
| Suma de control | Un número sacado de todo lo anterior, para que al cargar se sepa si el archivo se ha cortado o estropeado | — |

- **La suma de control no protege de nada:** igual que el código del barrio, cualquiera puede fabricar o retocar el archivo. Por eso no lleva ninguna nota, y las medallas que llegan en una copia se marcan como «llegadas por copia» y no suben la nota automática hasta que el niño las confirma jugando en el ordenador al que llegan (supuesto: la regla de la nota es de la sección 06, que tiene que aceptarla).
- **Lo que cuesta:** la nota de un niño que cambia de ordenador queda partida, porque sus días de revisión y las decisiones del maestro no viajan. La copia en archivo no lo arregla; es uno de los motivos para encajar pronto el cuaderno común (apartado 14, punto 15).
- **Los ajustes de la ficha** (modo tranquilo, apoyos largos, turnos cortos, taller recomendado) dicen del niño más que una medalla. Van en la copia porque sin ellos pierde sus apoyos al cambiar de ordenador; si la dirección no lo acepta, se quitan y el maestro los vuelve a poner en cada ordenador.
- **Nombre del archivo:** `matemopolis-copia-Lince7-2027-03-19.json`. Lleva el alias para que el niño reconozca el suyo en una carpeta llena. Es un dato seudonimizado: según el documento de privacidad, guardarlo en una carpeta de red o en Moodle pide antes el visto bueno de la dirección.
- **Tamaño:** unos 35 KB como mucho (cálculo con los tamaños medidos en los apartados 7.4 y 9, con las 30 destrezas de 4.º).
- **Al cargarlo,** el juego enseña de quién es y de qué día («Lince 7 · copia del 19 de marzo. ¿Eres tú?») y lo repasa como cualquier pieza cargada (apartado 7.6). Si en ese ordenador ya hay una ficha con el mismo identificador, pregunta cuál se queda, la del ordenador o la del archivo, diciendo cuántas jornadas lleva cada una. **Nunca las junta:** dos barrios no se pueden sumar sin duplicar ladrillos, y es lo mismo que la sección 06 decide para la partida de rescate. Si se queda la del archivo, las revisiones y las decisiones que ya hubiera en ese ordenador para esa ficha se conservan.
- **El archivo de la prueba de los ordenadores** (`prueba-ordenadores/`) ya mide si la carpeta de descargas conserva un archivo de una semana para otra. Si no lo conserva, esta copia solo sirve con una carpeta de red o con Moodle.

---

## 8. El código del barrio: el cálculo de verdad

### 8.1 Qué se ha hecho

El concepto calculaba, sin programa, que el barrio de una calle ocuparía unos 70 u 80 bits y cabría en un código de 16 a 20 caracteres. Aquí está hecho: `nucleo/codigo-barrio.js` convierte un barrio en un código y el código en el mismo barrio, y `pruebas/codigo-barrio.test.js` lo comprueba con 66 pruebas que pasan.

Como la primera calle sirve para 3.º y para 4.º (decisión 2 de Pablo), hay **un plano para cada curso**. Los dos llevan el mismo barrio; solo cambian las medallas y el hueso, que salen de la lista de destrezas de ese curso en el mapa (`primera_calle_por_curso`). La primera letra del código dice el plano y, con él, el curso.

**Resultado (comprobado):**

| Curso | Bits | Caracteres | Cómo se enseña |
|---|---|---|---|
| 3.º (letra C) | 202,1 | **48**: una letra que dice el plano, 45 de datos y 2 de control | Doce grupos de cuatro |
| 4.º (letra K) | 211,4 | **50**: una letra, 47 de datos y 2 de control | Doce grupos de cuatro y uno de dos |

Este es el código de la Vera del concepto al acabar su tercera jornada, en 3.º; y el del mismo barrio en un grupo de 4.º, con sus medallas (las tablas del 7, 8 y 9 en plata con un vecino de visita, dividir entre una cifra en plata, multiplicar por dos cifras en bronce, y las tablas del 2, 5 y 10, previa de 3.º, en diamante):

```
C9VW X47X J9F2 YFCM FLFP 7VC7 RWKX FCVJ 4JVR VY7H 386D 747V
KVDH 4PYJ WLXY V39V 7C9C J42P F95D V2YK XDTR 6JWX YKVD TMM4 K7
```

### 8.2 Qué viaja y cuánto ocupa cada cosa

Viaja lo que el concepto dice («el barrio y las medallas») y lo imprescindible para que el barrio que llega sea el mismo que salió. Son 72 datos en ocho bloques en 3.º y 75 en 4.º (comprobado):

| Bloque | Qué lleva | Bits en 3.º | Bits en 4.º |
|---|---|---|---|
| Ficha | Alias (uno de 40) y figurita (una de 6). El curso no ocupa nada: lo dice la letra | 7,9 | 7,9 |
| Elecciones | Nombre del cole, primera tienda, pieza del solar, nombre de la plaza, y nombre y toldo de las dos tiendas | 23,1 | 23,1 |
| Adornos | Cuántos bancos, naranjos y farolas (hasta 15 de cada) y qué regalo de Reme toca | 13,6 | 13,6 |
| Tachón | Los ocho papeles que pueden estar en el álbum, el cartel y el contrato | 10,0 | 10,0 |
| Medallas | Las destrezas con medalla, cada una en ocho estados, y el hueso de la última jornada. En 3.º, 14 medallas (las 10 principales y las 4 de 1.er ciclo) y el hueso entre 24 destrezas. En 4.º, 17 medallas (las 10 principales y las 7 previas de 3.º que tienen medalla) y el hueso entre 30 | 46,6 | 56,0 |
| Obras | Las 20 obras (hecha o no), las dos que pueden estar en marcha con sus minutos y cuál recibe las chispas | 43,8 | 43,8 |
| Contadores | Ladrillos, chispas del farol, estrellas, hucha y fiestas | 39,4 | 39,4 |
| Calendario | Día en que se dio el código, semana de la clase y jornadas jugadas esa semana | 17,7 | 17,7 |
| **Total** | | **202,1** | **211,4** |

Los ocho estados de una medalla son: ninguna, bronce, plata, plata con vecino de visita, oro, oro por sacarle brillo, diamante y diamante por sacarle brillo. Las previas de 3.º viajan con su medalla igual que en 3.º viajan las de 1.er ciclo: el código no sabe de notas, y que no suban la nota de 4.º lo decide la nota (sección 06).

**El título de calle** no ocupa nada: sale de las obras hechas (apartado 7.3).

Por qué está cada bloque que el concepto no nombraba:

- **Las obras en marcha, con sus minutos.** Sin ellas habría dos salidas y las dos son malas: o la obra pagada se pierde, o llega terminada. Si el código se teclea cada semana, la segunda regalaría todas las obras y las chispas dejarían de valer para nada.
- **El día del código.** Sirve para que la pantalla diga «este código es del 25 de enero» antes de aceptarlo (un niño puede traer el de hace tres semanas), para el tope de jornadas y para que el motor sepa cuántos días han pasado.
- **La semana de la clase.** Si el ordenador al que llega no tiene puesto el montaje, sin ella las llaves volverían a la semana 1.
- **El hueso.** Sin él, quien viaja no podría ganar nunca la estrella de mejora.

**Lo que no viaja:** el perfil fino (la tabla del apartado 7.4), la jornada a medias, los ajustes de la ficha (letra grande, turnos cortos, modo tranquilo), el orden en que se terminaron las obras, los segundos sueltos de cada obra (se redondea a favor del niño) y dónde está colocado cada adorno.

### 8.3 Cómo está hecho

1. **Un plano** es la lista ordenada de los datos que viajan y cuántos valores puede tomar cada uno. Con todos se forma un solo número enorme, sin desperdiciar sitio (una medalla de ocho estados ocupa exactamente lo que ocupan ocho estados, no un hueco redondo).
2. **Ese número se escribe con 23 signos:** `23456789CDFHJKLMPRTVWXY`. Cada signo lleva 4,5 bits.
3. **La primera letra dice qué plano es:** la C, el de la primera calle en 3.º; la K, el de 4.º. Si un día hay otro formato, llevará otra letra y estos se seguirán leyendo. Hasta que el juego dé el primer código a un niño, los planos todavía se pueden rehacer; desde ese día, no.
4. **Los dos últimos caracteres son de control** (apartado 8.5).
5. Se enseña y se copia **en grupos de cuatro**. Al teclearlo da igual poner mayúsculas o minúsculas, espacios o guiones.

### 8.4 El alfabeto: ningún carácter que se confunda

De las 36 letras y cifras se han quitado las que se confunden entre sí al leerlas en una pantalla o en la letra de un niño, y las vocales:

| Se confunden | Se queda | Si el niño teclea otra del grupo |
|---|---|---|
| 0, O, Q, D | D | Se entiende D |
| 1, I, L | L | Se entiende L |
| 2, Z | 2 | Se entiende 2 |
| 5, S | 5 | Se entiende 5 |
| 6, G | 6 | Se entiende 6 |
| 8, B | 8 | Se entiende 8 |
| U, V | V | Se entiende V |
| M, N | M | Se entiende M |

- **Sin vocales,** para que un código no forme nunca una palabra. Con la A, la E y la U habrían podido salir palabrotas en el carné de un niño.
- Quedan **23 signos.** Que sean 23 no es casual: es un número primo, y eso permite hacer el control con sumas y restos, sin tablas.
- De las 36 letras y cifras, la A y la E son las únicas que el programa rechaza sin más (comprobado); lo dice y señala en qué grupo están. Lo mismo hace con cualquier otro signo, como la Ñ.
- **Precio:** con 32 signos, que es lo que suponía la investigación, el código tendría 44 caracteres en vez de 48 en 3.º, y 46 en vez de 50 en 4.º (comprobado). Se pagan cuatro caracteres por no tener ninguna pareja que se confunda.
- Qué letras confunden de verdad los niños de 8 años al copiar es un **supuesto**; la lista de grupos se cambia en un sitio si el piloto dice otra cosa.

### 8.5 El control: qué errores de copia delata

Comprobado con las pruebas, sobre ocho códigos distintos (seis de 3.º y dos de 4.º):

| Error al copiar o teclear | ¿Lo delata? | Cómo se ha comprobado |
|---|---|---|
| Un carácter cambiado por otro, en cualquier puesto | **Siempre,** y dice en qué grupo mirar | Los 8 536 cambios posibles |
| La letra del plano cambiada por la del otro curso (una K por una C) | **Siempre,** y dice que mire el primer grupo, no que «faltan dos» | En los dos sentidos |
| Dos vecinos cambiados de orden | **Siempre,** y dice dónde | Todos los posibles en los ocho códigos |
| Dos caracteres cambiados de orden, a menos de 23 puestos | **Siempre** | Todos los posibles en un código |
| Dos caracteres mal a la vez, a menos de 23 puestos | **Siempre** | Las 388 652 combinaciones en un código |
| Dos fallos a 23 puestos justos que además se compensan | **No** | Es el límite conocido: pasa 1 de cada 22 de esos casos |
| Falta o sobra un carácter | Siempre: dice cuántos esperaba y cuántos hay | — |
| Un código inventado al azar | Pasa el control 1 de cada 529, en teoría | 586 de 300 000 en la prueba: 1 de cada 512 |

A los que pasan el control por casualidad les espera otra criba: las reglas que cumple todo barrio (no puede haber una obra hecha y en marcha a la vez, ni el cole en nivel 3 sin haber pasado por el 2, ni un solar construido sin pieza, ni la franja señalando una obra ya terminada). De los 300 000 códigos al azar de la prueba, solo 9 llegaron a ser un barrio: 1 de cada 33 000.

**La pista nunca corrige sola.** El programa dice «repasa el tercer grupo», no cambia el carácter por su cuenta: si los fallos fueran dos, acertaría con un barrio equivocado.

**No protege de nada.** Cualquiera puede fabricar un código con los ladrillos y las medallas que quiera. El concepto lo acepta (apartado 11.2, regla 7) y por eso ningún código vale para nota (apartado 8.9).

### 8.6 Lo que dicen los robots

Se han pasado por el código, con los dos planos, las 10 800 partidas que dejan los alumnos robot de la sección 01 (cinco robots, nueve escenarios, diez tiradas, todas las jornadas de doce semanas), con la economía de la hora del principio. Comprobado:

- **Todas se codifican y vuelven iguales** en lo que viaja, con el plano de 3.º y con el de 4.º, y la partida que vuelve da el mismo código que la que salió.
- La primera vez que se hizo esta prueba, en la redacción de este documento, cazó un fallo del código: el mismo barrio daba dos códigos distintos cuando una de las dos obras en marcha llegaba con menos de un minuto o cuando el niño no había elegido obra. Se arregló haciendo que el código elija la obra de la franja con la misma regla que la economía (`obraDeLaFranja`) y con una regla nueva del barrio, «la franja no puede señalar una obra terminada». Dos pruebas lo vigilan: una con los tres casos y otra que pasa por el código, ida y vuelta dos veces, 480 partidas de los cinco robots.
- Con **una jornada por semana,** que es el caso de diseño, ninguna de las 1 800 partidas necesita recortar nada.
- Con **dos y tres jornadas por semana** hay un recorte en 2 662 de 9 000 partidas, y es siempre el mismo: los robots que ya no tienen qué comprar acumulan bancos, hasta 47, y en el código caben 15. Es cosa de la economía, no del código (apartado 14, punto 5). La hucha llega como mucho a 9 999, que es su tope en la economía, y las fiestas a 3, que caben.
- Nunca se recorta en silencio: la función devuelve la lista de lo que no ha cabido para que la pantalla lo diga.

### 8.7 Por qué no salen los 16 a 20 caracteres

En 20 caracteres caben 76,9 bits (comprobado). La estimación del concepto, 70 u 80 bits, sale casi clavada para un **esqueleto**: alias, figurita, las 20 obras como hechas o no hechas, ladrillos, estrellas y las 14 medallas de 3.º en cuatro estados. Eso son 77,2 bits y 21 caracteres con este alfabeto (19 con uno de 32 signos).

A ese esqueleto le falta casi todo lo que hace que el barrio sea «mío» y que el juego siga funcionando: las obras en marcha, las chispas del farol, la hucha, el nombre del cole, de la plaza y de las tiendas, los toldos, la pieza del solar, los adornos, los trofeos, el hueso, el brillo de las medallas y la fecha.

Lo que cuesta cada cosa, por si hay que recortar. La tabla la calcula una prueba (`pruebas/codigo-barrio.test.js`, grupo 2) quitando bloques o cambiando tamaños al plano de verdad:

| Plano | Bits | Caracteres |
|---|---|---|
| **3.º entero (el que está programado)** | 202,1 | **48** |
| Sin adornos ni Tachón | 178,6 | 43 |
| Además, sin calendario | 160,9 | 39 |
| Además, con medallas de cinco estados (sin brillo ni vecino de visita) | 151,4 | 37 |
| Entero, más seis ajustes de la ficha de sí o no | 208,1 | 50 |
| Entero, con sitio para 31 fiestas y 63 adornos de cada tipo | 211,1 | 50 |
| Esqueleto (lo que cabía en la estimación) | 77,2 | 21 |
| Dos calles (cálculo aproximado: otras 20 obras, 10 medallas más y la plaza y las dos tiendas de la calle nueva con nombre y toldo) | 268,0 | 63 |
| **4.º entero (el que está programado)** | 211,4 | **50** |
| 4.º, esqueleto (17 medallas en cuatro estados) | 83,2 | 22 |
| 4.º, dos calles (el mismo cálculo aproximado) | 277,3 | 65 |

No hay término medio barato: quitando todo lo que se puede quitar sin romper una regla del concepto se baja a unos 37 caracteres, no a 20. Y cada calle nueva añade unos 15.

### 8.8 Qué cambia en las salidas del concepto

| Salida | Qué decía el concepto | Qué queda después de este cálculo |
|---|---|---|
| 1. Se conserva y cada niño tiene puesto fijo | No hace falta código | Igual. El código sirve como **copia de emergencia en papel**: se copia una vez al cerrar el capítulo, no cada semana |
| 2. Se conserva, pero los niños rotan | Carpeta de red o Moodle; QR; o código de 16 a 20 caracteres | El código tecleado es de 48 caracteres en 3.º y 50 en 4.º. Pasa a ser el último recurso, para casos sueltos (un ordenador roto, un niño que cambia de grupo), no la manera normal de viajar |
| 3. No se conserva nada | Teclear el código cada vez, «alrededor de un minuto por niño» | **No se sostiene sin medirlo.** Es muy difícil que doce grupos, copiados y tecleados cada semana por 25 niños de 8 o 9 años, quepan en un minuto (supuesto: cuánto tardan de verdad no lo sabe nadie, y la sección 09 propone medirlo con tres niños). Aquí lo que funciona es un archivo en una carpeta de red, Moodle Centros o un QR |
| 4. (nueva, de la respuesta de Pablo sobre los usuarios) El centro guarda el perfil de cada usuario en la red | — | La mejor: la memoria del navegador seguiría al niño sola de un ordenador a otro, sin código ni archivo. Solo se sabe con la comprobación hecha con un usuario de alumno en dos ordenadores |

Con el cuaderno común (apartado 7.1) la partida viajaría con el usuario y contraseña, y estas cuatro salidas pasarían a decidir solo qué hace el juego cuando no hay internet.

**Sobre el QR.** Un QR admite como mucho 2 953 bytes (dato del documento de privacidad). La partida más grande de los robots y cada uno de los 45 perfiles del apartado 7.4, guardados como texto y comprimidos, ocupan entre 2 260 y 5 092 bytes después de un trimestre (comprobado): **solo caben 6 de los 45.** Redondeando los milisegundos, entre 2 029 y 3 772 bytes: caben 17, sigue sin caber la mayoría. Además, según las tablas de compatibilidad (no se ha comprobado aquí), el navegador más antiguo del suelo, el de un iPad con iOS 15, no sabe comprimir por sí solo, así que habría que escribir también el compresor. La salida que queda es la que ya apuntaba la investigación: un formato hecho a medida, como el de este código, que llevara el perfil resumido (calculaba entre 300 y 450 bytes). Ese cálculo sigue sin prototipo, y el QR necesita además una cámara en el ordenador que lee.

**La cuarta salida, con más detalle.** Pablo ha contestado que en su centro se entra con un usuario por niño. Si el centro guarda el perfil de cada usuario en la red, la memoria del navegador podría seguir al niño, y eso depende del navegador: Firefox guarda sus datos en la parte del perfil que suele viajar y Chrome en la que suele quedarse en cada equipo. Es un dato general de cómo funcionan esos programas en Windows, **sin comprobar** en los equipos del centro. Por eso la comprobación de las dos visitas tiene que hacerse entrando con un usuario de alumno y repitiendo con ese mismo usuario en un segundo ordenador.

### 8.9 Qué hace el juego al recibir un código (supuesto)

1. Enseña de quién es antes de aceptarlo: «Lince 7 · Colegio La Llave Maestra · código del 25 de enero. ¿Eres tú?». Si el código es de un curso y el montaje del ordenador dice el otro («código de 3.º» en un ordenador montado para 4.º), lo dice y no lo acepta sin la clave del maestro.
2. Crea la ficha con ese alias y esa figurita, monta la partida con `partidaDesdeCampos` y abre la jornada como cualquier otro día: Reme adelanta quince minutos y está la caja de la noche (comprobado: la partida que vuelve del código abre jornada y compra con las reglas de verdad).
3. Crea un perfil nuevo a partir de las medallas, con el plan del curso que dice la letra. Esa función **no existe todavía** en el motor de dominio. La propuesta: bronce empieza en el primer escalón con apoyos; plata, en el segundo y sin apoyos; oro y diamante se dan por dominadas, con un repaso vencido a los siete días del día del código; «por sacarle brillo» pide ese repaso ya. El motor vuelve a situar al niño con las primeras respuestas, como avisa el concepto.
4. **Las medallas que llegan por código no suben la nota automática** hasta que el niño las confirma jugando en ese ordenador: el código no protege de nada y el concepto dice que nunca vale para nota (regla 7). La regla de la nota es de la sección 06, que tiene que recogerla.
5. Si en ese ordenador ya hay un «Lince 7», son dos fichas con el mismo alias: los alias solo son únicos dentro de un ordenador (apartado 14, punto 6).

---

## 9. Varias fichas por ordenador

- **La lista.** `matemopolis-fichas` guarda, por cada ficha: su identificador, el puesto de su alias en la lista de 40, su figurita, el día en que se creó, el último día que jugó, si es una partida de rescate y, solo si el maestro la enciende, su clave revuelta. Guarda también las parejas que se han formado.
- **Cuántas caben.** El alias no se repite dentro de un ordenador y la lista tiene 40, así que el tope real es de **40 fichas por ordenador**. Por sitio cabrían más: una partida ocupa entre 0,66 y 1,08 KB (comprobado en 10 800 partidas de robot) y un perfil entre 0,77 y 0,86 KB por destreza con respuestas (comprobado), es decir, unos 21 KB con las 24 destrezas de 3.º y unos 26 KB con las 30 de 4.º. Con la copia anterior de cada pieza y el informe, entre 50 y 60 KB por ficha (cálculo); 40 fichas serían entre 2 000 y 2 400 KB. La memoria del navegador da unos 5 000 KB, compartidos con los demás juegos de la misma web, así que el perfil de la segunda calle ya pide redondear los milisegundos (apartado 7.4) o guardar la copia anterior solo de la partida.
- **La entrada.** Las fichas se enseñan con su figurita grande y su alias, primero las que jugaron hace menos. Un botón, «Ficha nueva»; otro, «Hoy somos dos» (sección 06); y, si la comprobación de los ordenadores lo pide, «Traigo un código».
- **Con un usuario por niño,** que es lo que hay en el centro de Pablo, cada usuario del ordenador tiene su propia memoria del navegador: lo normal será que cada niño vea solo su ficha. La lista sigue haciendo falta para las parejas y para casa.
- **Que nadie juegue en la ficha de otro.** Tras cinco minutos sin tocar nada, el juego guarda y vuelve a la pantalla de fichas (supuesto). La clave por ficha viene apagada, como manda el concepto.
- **El carné** de papel lleva alias, figurita y número de ordenador. El número de ordenador es el del montaje; si no hay montaje, la casilla se queda en blanco. Con el cuaderno común, el alias y el carné se sustituirían por el usuario del sistema común (apartado 7.1).

---

## 10. Funcionar sin internet

Un pequeño programa del navegador (lo que se llama *service worker*) guarda una copia del juego la primera vez que se abre. Desde entonces, el juego se abre desde esa copia, haya red o no.

Cómo se propone hacerlo aquí (supuesto: no se ha probado):

1. **Una herramienta escribe la lista.** `herramientas/lista-de-archivos.js` recorre la carpeta y escribe `sw.js` a partir de una plantilla, con la lista de todos los archivos que hacen falta para jugar y un número de versión. Nadie mantiene esa lista a mano.
2. **La copia se guarda entera o no se guarda.** Al instalarse una versión, se descargan todos sus archivos; si falla uno, se sigue con la versión anterior completa. Nunca se mezclan archivos de dos versiones.
3. **Se juega siempre desde la copia.** El arranque no depende de la red de la sala, que es lo que más puede fallar con 25 ordenadores a la vez.
4. **Una versión nueva se ve la segunda vez que se abre.** La portada enseña el número de versión en pequeño. En la zona del maestro hay un botón, «Buscar versión nueva», que la trae y recarga en el acto.
5. **Una prueba vigila que la lista esté al día:** compara los archivos de la carpeta con los que nombra `sw.js` y falla si alguien ha añadido un archivo sin volver a pasar la herramienta.

**En qué se aparta de La Lupa.** El otro juego del repositorio pide primero a la red y, si tarda más de cuatro segundos, usa la copia. Eso está bien para un juego de un solo archivo grande; aquí, con decenas de módulos, podría mezclar versiones si se publica algo a mitad de una clase, y hace que abrir el juego dependa de la red cada vez. Se pierde una cosa: ver un cambio recién publicado exige abrir dos veces o usar el botón.

**Lo que no arregla.** El guardado sigue estando en ese ordenador. Y la primera vez hace falta red: por eso el guion del primer día dice que el maestro abre el juego una vez en cada ordenador antes de la sesión.

El plan del prototipo es que lo lleve (tarea 17 de la sección 09), para probarlo pronto y porque un ordenador que se reinicia a mitad del piloto tiene que poder volver a abrir sin red. A la hora del principio todavía no lo llevaba: no había ni `sw.js` ni `herramientas/lista-de-archivos.js`.

---

## 11. El alumno robot y la pirámide de pruebas

De abajo arriba. Cuanto más abajo, más pruebas hay y más rápido se ejecutan.

| Nivel | Qué se prueba | Cómo | Hoy |
|---|---|---|---|
| 1. Piezas sueltas | Economía, motor, código del barrio, reloj, azar, registro, guardado, cambios de versión | `node --test` | A la hora del principio, 767 pruebas en 19 archivos y unos 35 segundos: 756 pasan y 11 son cotas pendientes a propósito. Guardado y cambios de versión, por escribir |
| 2. Generadores | Las nueve exigencias del apartado 5.4, con 5 000 semillas por escalón y lugar | `node --test` | Los cinco del prototipo, con 105 pruebas |
| 3. Que los datos no se descuadren | El mapa con el currículo; las plantillas de problemas; el plano del código con la economía, el mapa y las listas; la lista de archivos; el inventario de arte | `node --test`, que ejecuta también `herramientas/comprobar-mapa.js` y `comprobar-problemas.js` y falla si alguno da errores (grupo 7 de `pruebas/codigo-barrio.test.js`) | Todo, menos la lista de archivos, que no existe todavía |
| 4. Limpieza | Que las reglas no miren el reloj, ni el azar, ni la pantalla; que no se use nada que los navegadores del suelo no entiendan; que no se llame a otro sitio de internet; que el informe no lleve ningún campo fuera de la lista | Búsquedas de texto dentro de `node --test` | `pruebas/limpieza.test.js`, con 44 pruebas; la del informe, por escribir (no hay informe todavía) |
| 5. **El alumno robot** | Jornadas enteras por el hilo de la jornada, con cuentas de verdad | `herramientas/alumno-robot.js` | El del prototipo ya juega así (`herramientas/robot-prototipo.js`); el de la calle entera, con el motor, está por escribir |
| 6. Recorrido por las pantallas | Crear ficha, comprar, responder, inaugurar, cerrar y volver a abrir, en tres tamaños de ventana | Un navegador manejado por programa, donde lo haya | Por hacer |
| 7. Lo que solo se juzga mirando | Las animaciones (galería de momentos), si una frase se entiende, si una cuenta es buena | Pablo y el piloto | — |

**Qué es el alumno robot.** Un programa que juega como un niño al que se le han dicho tres cosas: cuánto tarda por cuenta, cuántas acierta a la primera y qué le gusta hacer. Recibe la cuenta que fabrica el generador, la responde con los gestos de la forma de responder (bien, o con uno de los errores típicos) y sigue. Juega con el reloj de mentira, así que una jornada le dura milésimas. Robots previstos: rápido, medio, lento («Dani»), el que no hace cuentas, el que solo acelera, el que lo falla todo, y el que sigue al pie de la letra el guion de los primeros cinco minutos.

**Las cotas del concepto que el robot convierte en pruebas:**

- Un turno adelanta la obra al menos el doble que esperar ese mismo rato, también a 60 segundos por cuenta y con el 65 % de aciertos. (Ya es prueba en la sección 01.)
- Primer acierto antes del minuto 1 y primera inauguración antes del minuto 2.
- Entre el 55 y el 65 % de la jornada con una tarea delante.
- El robot que lo falla todo va igual que el que mira, nunca peor.
- Nada de lo que hace un robot en doce semanas deja una partida que no se pueda guardar, cargar y pasar a código, en los dos cursos. (Ya es prueba para el código, y la primera vez que se pasó cazó un fallo de verdad: apartado 8.6.)

**Lo que el robot no sabe,** y por eso no sustituye al piloto: si un niño empieza un turno sin que nadie se lo diga, si se aburre, si entiende una frase.

---

## 12. Qué se registra en el piloto y cómo se descarga

Vale para el prototipo de la entrega 0. El plan de la sesión y lo que se decide con cada número están en la sección 09.

### 12.1 Sin nombres y sin alias, pero no anónimo

El concepto pide que el prototipo registre los segundos de cada cuenta y los descargue en un archivo. El documento de privacidad dice que las respuestas con sus tiempos no salen del ordenador (regla 3) y que un alias con resultados es un dato personal en cuanto alguien sabe de quién es. El registro del piloto no lleva alias ni nada que identifique al niño: solo el número de puesto, del 1 al 10, y la hoja de observación usa ese mismo número. **Eso no lo hace anónimo.** Cada niño entra con su propio usuario del centro (la lista de la sección 09 pide abrir el prototipo con ese usuario), el archivo se descarga en la carpeta de descargas de ese usuario y el maestro está en la sala viendo quién se sienta en cada puesto: es el caso que el documento de privacidad llama anónimo «sobre el papel» (apartado 2.1). Por eso se trata como un **dato seudonimizado**:

1. **Aviso por escrito a la dirección antes del piloto, siempre,** con la lista de lo que lleva el archivo (apartado 12.2), para qué es y cuándo se borra. Vale solo para el piloto, no para el juego.
2. **Los archivos solo salen para analizarlos,** a una memoria del centro o al ordenador del centro del maestro; nunca al repositorio ni a un ordenador personal.
3. **Se borran en cuanto la tabla de la sección 09 (apartado 10) está rellena:** los diez archivos y el registro que queda en cada navegador. Lo que se guarda después son los números de esa tabla, que son de la clase y no de un niño. (A la hora del principio, el botón «Borrar y empezar otra» del prototipo apartaba la sesión a una copia en vez de borrarla; la tarea 14 de la sección 09 pide un borrado de verdad.)
4. **Si la dirección no da el visto bueno,** el piloto se hace igual, pero sin descargar el archivo: el maestro copia de la pantalla de datos el resumen de cada puesto (una docena de números, sin tiempos cuenta a cuenta) y el registro se borra al terminar. Se pierde el análisis fino con la herramienta, no las siete preguntas.

### 12.2 Qué lleva el archivo

Un archivo por ordenador, llamado `matemopolis-piloto-P07-2027-01-28.json` (puesto y fecha).

| Parte | Qué lleva |
|---|---|
| Cabecera | Formato y versión; versión del juego; número de puesto; fecha; ancho y alto de la ventana; familia y versión del navegador; minutos de la jornada; con qué variante jugó el rato final; cuántas veces se cortó y se retomó |
| Sucesos | Una línea por cada cosa que pasa, con los segundos desde el principio |
| Resumen | Los números de la hoja de observación ya calculados, para poder copiarlos a mano de la pantalla si la descarga falla |

Los sucesos son de una lista cerrada:

| Suceso | Qué apunta |
|---|---|
| Pantalla | A qué pantalla entra |
| Compra | Qué compra, cuánto cuesta, cuántos ladrillos tenía y **qué más podía comprar en ese momento** (de ahí salen las decisiones con dos opciones) |
| Panel sin compra | Abrió un panel y lo cerró; si le faltaban ladrillos, cuántos |
| Obra | Cuándo empieza, cuándo termina y de dónde salió cada minuto adelantado: de mirar, de pensar o de las chispas |
| Inauguración | Qué y en qué minuto |
| Tarea | Qué tarea empieza (turno, ronda, cuenta de gestión), dónde, y **cómo llegó a ella:** por un bocadillo, por «Lo siguiente» o guiado por la mano de los primeros minutos. Y al acabar: aciertos, chispas, ladrillos y segundos |
| Cuenta | Destreza, escalón, variante, semilla, forma de responder, milisegundos hasta el primer gesto y hasta confirmar, si acertó a la primera, si corrigió, si pidió ayuda, el error reconocido y las chispas |
| Farol | Chispa guardada y chispas usadas |
| Timbre | Si lo dio la campana o el botón |
| Puerta | Cuál de las tres eligió tras el timbre, en qué orden y cuántos segundos estuvo dentro |
| Enunciado | Qué enunciado, cuántas palabras tiene, milisegundos hasta la primera pulsación y si acertó |
| Monedas | Con clic o con arrastre, la cantidad pedida, los milisegundos, las monedas quitadas y las soltadas fuera |
| Quieto | Más de veinte segundos sin tocar nada, y en qué pantalla |
| Pestaña | Cuándo se oculta y cuándo vuelve |
| Fallo | Si el programa falla, el mensaje |

Tamaño esperado: unos 300 sucesos de unos 100 bytes, es decir, unos 30 KB por niño y sesión (cálculo, no medido).

### 12.3 Cómo se descarga

1. El registro se va guardando en la memoria del navegador con cada suceso. Si el ordenador se reinicia, no se pierde.
2. En la última pantalla, el botón «Terminar» descarga el archivo en la carpeta de descargas del ordenador. Es un solo clic del niño.
3. El maestro recoge los diez archivos con una memoria del centro, o los deja ahí hasta la visita siguiente: el registro sigue además dentro del navegador y se puede volver a descargar abriendo el prototipo. Cuando el análisis está hecho, se borran los archivos y el registro (apartado 12.1).
4. Si el ordenador no deja descargar, la **pantalla de datos** enseña el resumen (una docena de números) para copiarlo en la hoja de observación.
5. `herramientas/analizar-piloto.js` lee los diez archivos y escribe la tabla de la sección 09, con lo que toca decidir en cada fila.

De paso, esa misma pantalla de datos da una segunda ocasión de contestar la pregunta que manda sobre todo lo demás: al abrir el prototipo una semana después en el mismo ordenador, dice si el registro guardado **sigue ahí**. La comprobación de verdad es la página de `prueba-ordenadores/`, que es de otra sección y conviene hacer antes; esto solo la repite, sin trabajo añadido, en los diez ordenadores del piloto.

### 12.4 El tiempo con tarea, que se queda para siempre

Una parte del registro no es solo del piloto. El indicador del 60 % (apartado 4.4 del concepto) lo lleva `nucleo/registro.js` en todas las entregas: segundos con una tarea en pantalla, con un tope de 90 por cuenta sin tocar nada, y número de respuestas. En la calle jugable eso va a la fila de la jornada del informe (apartado 7.5), ya sin tiempos cuenta a cuenta.

---

## 13. Lista de comprobaciones antes de cada entrega

**Con una orden** (desde la carpeta del juego: `node --test`):

- [ ] Todas las pruebas pasan. Las cotas pendientes siguen marcadas como pendientes y son las que dice la sección 01.
- [ ] Las pruebas de limpieza pasan: las reglas no miran reloj, azar ni pantalla; no hay nada que el suelo de navegadores no entienda.
- [ ] `comprobar-mapa.js` y `comprobar-problemas.js` dicen que el mapa y las plantillas cuadran (ya lo comprueba `node --test`; dan el detalle si no).
- [ ] Los dos planos del código del barrio cuadran con la economía, el mapa y las listas (está dentro de las pruebas).
- [ ] La lista de archivos para jugar sin internet está al día y el número de versión ha subido.
- [ ] Hay en `pruebas/partidas/` una pieza guardada de esta versión, y las de las anteriores se siguen poniendo al día.
- [ ] El alumno robot ha jugado doce semanas sin dejar una partida que no se pueda guardar, cargar y pasar a código.

**En un navegador, a mano o con el navegador manejado por programa:**

- [ ] Los primeros cinco minutos, de principio a fin, con solo ratón y con solo teclado.
- [ ] A 1366 × 768 y a 1024 × 600 no se corta ningún texto y nada que se pulse mide menos de 64 píxeles (medidas de la sección 07).
- [ ] Cerrar a mitad de una jornada y volver a abrir: se retoma con los minutos que quedaban.
- [ ] Con la red quitada: se abre, se juega una jornada y se guarda.
- [ ] La portada enseña el número de versión nuevo.
- [ ] En dos pestañas, la segunda avisa.
- [ ] Borrar una ficha y borrar la clase no dejan nada.
- [ ] La consola del navegador no enseña ningún fallo en todo el recorrido.

**Privacidad:**

- [ ] El juego no pide ni admite un nombre: no hay ninguna casilla de texto libre.
- [ ] No se llama a ningún otro sitio de internet: ni tipografías, ni medidores de visitas, ni piezas de terceros.
- [ ] El informe que se descarga solo lleva los campos de la lista cerrada: ni ladrillos, ni tiempos, ni ajustes, ni el taller recomendado, ni la marca del reto con tiempo.
- [ ] En el ordenador del alumno no queda escrita ninguna nota propuesta: la nota automática se calcula al mirar el informe, y solo se guarda lo que el maestro decide (`decisiones`, apartado 7.5).
- [ ] La copia en archivo, cuando exista, solo lleva los campos de la tabla del apartado 7.8: ni notas, ni días de revisión, ni tiempos de respuesta, ni la marca del reto.
- [ ] Antes de un piloto: la dirección está avisada por escrito (apartado 12.1). Después: los archivos del piloto y los registros de los navegadores están borrados.
- [ ] En el repositorio no ha entrado ningún archivo de piloto ni ningún informe.

**Antes de llevarlo a clase:**

- [ ] Abierto una vez en cada ordenador de la sala, con el usuario con el que entran los niños.
- [ ] Probado en el ordenador más flojo: la galería de momentos va fluida.
- [ ] Las hojas de papel que tocan están impresas.
- [ ] `PLAN.md` y `BITACORA.md` están al día.

---

## 14. Lo que no encaja y la salida que se ha tomado

**Del concepto y de las decisiones de Pablo:**

1. **El código del barrio no mide 16 a 20 caracteres, sino 48 en 3.º y 50 en 4.º** (apartado 8). El concepto ya avisaba de que su cifra era una estimación sin probar. Salida: se han programado los dos planos enteros, que son los que respetan las reglas del concepto, y se dan los números de lo que costaría recortar. No se ha recortado nada por cuenta propia. Afecta a las salidas 2 y 3 del apartado 11.1 del concepto.
2. **El concepto dice que el guardado no se especifica hasta saber cómo son los ordenadores; este encargo pide especificarlo.** Salida: se fija lo que vale en todas las salidas (piezas, campos, versiones) y se deja sin fijar cómo viaja la partida.
3. **El registro del piloto con los segundos de cada cuenta choca con la regla de que las respuestas con sus tiempos no salen del ordenador,** y sin alias no basta para que sea anónimo, porque cada niño entra con su usuario y el maestro ve quién se sienta dónde. Salida: se trata como dato seudonimizado, con aviso obligatorio a la dirección y borrado después del análisis; sin visto bueno, no se descarga y solo se copia el resumen (apartado 12.1).
4. **«Cerrar equivale a un timbre» y «una jornada cortada se retoma»** no pueden ser verdad a la vez. Salida: la de la sección 01, que ya es programa (apartado 4.2).
5. **Los adornos no tienen tope.** Con dos y tres jornadas por semana, los robots que ya no tienen qué comprar llegan a 47 bancos (comprobado); en el código caben 15 de cada adorno. No se ha tocado la economía: en el código se recortan a 15 y se dice. Le toca decidirlo a la sección 01, igual que ya decidió el tope de la hucha.
6. **Los alias son únicos en cada ordenador, no en la clase.** Si los niños rotan, pueden coincidir dos «Lince 7» en el mismo equipo. Salida: son dos fichas distintas con el mismo alias y se distinguen por la figurita; no se ha añadido nada más.
7. **Los adornos «se colocan», pero no hay una lista de sitios donde colocarlos,** y tampoco está dicho cuántos colores de toldo hay. Sin una lista cerrada de sitios, la colocación no se puede guardar con tamaño cerrado ni puede viajar. Salida: en el código viajan contados y no colocados; se han supuesto ocho colores.
8. **Lo que el piloto tiene que medir pide piezas que el prototipo no tiene** (enunciados escritos, «¿Qué operación es?», el cajón de monedas). Está contado en la sección 09.

**Entre secciones de la especificación** (no son fallos del concepto, pero quien junte las piezas se los va a encontrar):

9. `sim/economia.js` nunca cambia la partida que recibe y devuelve una nueva; `dominio/motor.js` cambia el perfil que recibe. El hilo de la jornada tiene que tratar las dos maneras; lo más sencillo es que le pase al motor una copia.
10. La economía quiere el día como fecha («2027-01-11») y el motor como número de días. `nucleo/reloj.js` da las dos.
11. La economía escribe sus nombres con guion bajo (`chispas_farol`) y el motor todo junto (`enAprendizaje`). No rompe nada; conviene elegir una para lo nuevo. Aquí se ha seguido la de los datos: guion bajo en lo que se guarda.
12. La carpeta `imprimibles/` está en la raíz del juego y el anexo del concepto la ponía dentro de la zona del maestro. Se deja donde está.
13. **Dónde sale cada destreza.** El mapa de destrezas (sección 02) dice que «repartir en cajas, con resto» sale en la Panadería, la Papelería, el Comedor y los botones «Lo calculo yo», no en el Huerto, y que las tablas del 2, el 5 y el 10 no salen en la Papelería. Se ha seguido el mapa, que es el archivo único que pide el concepto.
14. **La nota automática** que pide Pablo choca con la regla del concepto «evidencias, no nota automática». Manda la decisión 10 de Pablo: la sección 06 la diseña entera (apartado 7); aquí solo se fija que la nota propuesta no se guarda nunca y se calcula al mirar, y que lo único que se guarda es lo que decide el maestro (apartado 7.5).
15. **El cuaderno común** (decisión de Pablo del 29-11-2026, en `BITACORA.md`) no está en la lista de decisiones con la que se ha escrito esta especificación y cambia el guardado, el alias, el carné, la copia en archivo y el sentido del código del barrio. Salida: no se aplica en silencio; se avisa en los apartados 7.1, 8.8 y 9, y lo demás sigue valiendo hasta que se decida si la entrega 1a se rehace sobre él. Mientras tanto, la nota de un niño que rota de ordenador queda partida (apartado 7.8), y el cuaderno común es la salida natural.
16. **Las medallas que llegan por código o por copia en archivo** se pueden haber fabricado. Salida (supuesto): no suben la nota automática hasta que el niño las confirma jugando (apartados 7.8 y 8.9). Lo tiene que recoger la regla de la nota de la sección 06.
17. **El comentario de `nucleo/registro.js` llama «anónimo» al archivo del piloto.** Aquí y en la sección 09 se trata como seudonimizado (apartado 12.1). El comentario lo tiene que cambiar quien mantiene ese programa.

---

## 15. Preguntas para Pablo

1. **El cuaderno común: ¿se rehace sobre él el guardado de la primera calle?** Si sí, sobran el alias de lista, el carné, la copia en archivo y casi todo el uso del código del barrio; si no, vale lo que dice este documento hasta que el cuaderno común exista.
2. **Sigue siendo muy importante: ¿cómo son los ordenadores?** La página para comprobarlo ya está en `prueba-ordenadores/`. Con lo que has contestado (un usuario por niño), hay que hacerla entrando con un usuario de alumno, y repetirla con ese mismo usuario en un segundo ordenador. Apunta también qué navegador abren. Con el cuaderno común, esa prueba decide qué pasa cuando no hay internet.
3. **Si la partida tiene que viajar sin cuaderno común, ¿qué hay a mano: carpeta de red, Moodle Centros, o un ordenador de maestro con cámara?** Después de este cálculo, el código tecleado queda como último recurso.
4. **¿Aceptarías un código de doce grupos de cuatro (trece en 4.º) como copia de emergencia en papel,** una vez por trimestre? Si prefieres uno más corto, hay que elegir qué se pierde (tabla del apartado 8.7).
5. **¿Quieres que los ajustes de una ficha (letra grande, turnos cortos, modo tranquilo) viajen en el código?** Son dos caracteres más. Se han dejado fuera porque dicen del niño más que una medalla. En la copia en archivo sí van, para que no pierda sus apoyos (apartado 7.8).
6. **Para el piloto: el aviso a la dirección es obligatorio.** El archivo no lleva nombres, pero como los niños entran con su usuario y tú los ves, es un dato seudonimizado (apartado 12.1). ¿Lo puedes entregar antes de la sesión? Si no, el piloto se hace copiando el resumen de la pantalla.
7. **¿Los adornos se colocan donde el niño quiera o en sitios fijos?** Para guardarlos hace falta una lista de sitios. No es una pregunta técnica, pero la respuesta decide el formato.

---

## Anexo A. Un generador completo

El primero que se escribió es el de «Repartir en cajas y bolsas, con lo que sobra», una de las cinco destrezas del prototipo. Ya está en la carpeta del juego: `actividades/generadores/division/repartir-en-cajas-con-resto.js`, con sus 22 pruebas en `pruebas/generador-repartir-en-cajas-con-resto.test.js`, que pasan. Es la plantilla de los demás, y este anexo no copia su programa para que no haya dos versiones que digan cosas distintas; aquí se resume lo que enseña.

- **Lo que declara además de `generar`:** `lugares` (Panadería, Papelería y los botones «Lo calculo yo», que son los que le da el mapa en la primera calle; el Comedor es del capítulo 2), `variantes` por escalón (1: reparto justo; 2: llenas y sobran; 3: hace falta una más, sale justo y llenas y sobran), `errores` con su pista, `reconocerError`, la cuenta gemela y `ejemplo`, el ejemplo resuelto en estilo tradicional con los números del mapa.
- **La concordancia escrita en cada lugar:** «¿Cuántas cajas…?», pero «¿Cuántos bancos…?».
- **Sin doble lectura:** la pregunta dice siempre «llenas» o «hacen falta para que…».

Cuatro cuentas que salen de él (comprobado a la hora del principio):

- Escalón 1, «Lo calculo yo», semilla 3: «6 azulejos en cajas de 2. ¿Cuántas cajas llenas salen?» Solución: 3. Error reconocido: 2, «aún cabe otra». Si se equivoca, el problema más pequeño es «Ya has llenado 2. ¿Cuántos azulejos quedan por meter?».
- Escalón 2, Panadería, semilla 839201: «33 molletes en bolsas de 4. ¿Cuántas bolsas llenas puedes vender? ¿Cuántos molletes sobran?» Solución: 8 y 1. Errores reconocidos: «9 y 0» y «7 y 5». El problema más pequeño: «Con 8 bolsas llenas llevas 32. ¿Cuántos faltan hasta 33?».
- Escalón 3, Papelería, semilla 7: «10 alumnos y cajas de 3 lápices. ¿Cuántas cajas hacen falta para que todos tengan lápiz?» Solución: 4. Error reconocido: 3, «se deja a alguien fuera».
- Escalón 3, «Lo calculo yo», semilla 11: «43 alumnos y bancos de 6 asientos. ¿Cuántos bancos hacen falta para que nadie se quede de pie?» Solución: 8. Error reconocido: 7, «se deja a alguien fuera». Aquí se ve la concordancia: «cuántos bancos», no «cuántas».

Qué errores son de verdad los dos más frecuentes en cada destreza es un **supuesto**: se han puesto los que se pueden calcular. El piloto dirá cuáles salen.

## Anexo B. El azar con semilla

Está en `nucleo/azar.js`, con 15 pruebas que pasan. Es un sorteo de 32 bits conocido (mulberry32) que da `siguiente()`, `entero(desde, hasta)`, `elegir(lista)` y `barajar(lista)`, y se niega a trabajar sin una semilla entera. Además, `semillaDe(semilla, ...partes)` saca de la semilla de la partida la de cada cuenta («la cuenta número 17 de esta partida»), para que con las mismas entradas salga siempre la misma.

## Anexo C. Para repetir lo comprobado

Desde la carpeta del juego (`apps/matemopolis/`):

```
node --test pruebas/codigo-barrio.test.js     las 66 pruebas del código del barrio (unos cinco segundos)
node --test                                   todas las pruebas de la carpeta (unos 35 segundos)
node herramientas/comprobar-mapa.js           el mapa de destrezas contra el currículo
node herramientas/comprobar-problemas.js      las plantillas de problemas
```

Qué comprueba cada grupo de las 66:

| Grupo | Pruebas | Qué asegura |
|---|---|---|
| 1. El alfabeto | 6 | 23 signos, primo, sin vocales, sin dos del mismo grupo de parecidos, y cada parecido de fuera se entiende como el de dentro |
| 2. Los planos | 15 | El tamaño de los dos (202,1 bits y 48 caracteres en 3.º; 211,4 y 50 en 4.º), el reparto por bloques, que solo se distinguen en las medallas, lo que cabe en 20 caracteres, lo que costaría con 32 signos, la tabla del apartado 8.7, y que las obras, las destrezas y medallas de cada curso, los lugares del título y las listas cerradas son las de los datos del juego |
| 3. Ida y vuelta | 9 | 5 000 barrios al azar de cada curso vuelven iguales; un barrio de 4.º con sus medallas; cada plano rechaza las medallas del otro; dos barrios distintos no dan el mismo código; el código de una semana no se parece al de la anterior; se niega a codificar lo que no cuadra |
| 4. El control | 9 | La tabla del apartado 8.5, sobre ocho códigos de los dos cursos |
| 5. Lo que el niño teclea | 12 | Minúsculas, espacios, letras parecidas y los siete motivos de rechazo, sin que el programa se rompa nunca |
| 6. El puente con la partida | 13 | Una partida jugada con las reglas de verdad vuelve igual con los dos planos y sirve para seguir jugando; lo que no cabe se dice; la franja sigue a la obra que recibe las chispas; el título de calle llega al cortar la cinta del último lugar; 480 partidas de los cinco robots de la sección 01, y 12 más con el plano de 4.º, van y vuelven con el mismo código |
| 7. Los comprobadores de datos | 2 | `comprobar-mapa.js` y `comprobar-problemas.js` terminan sin errores. Si el mapa o las plantillas se descuadran, `node --test` falla (comprobado en una copia con el mapa estropeado a propósito) |

Lo que no está en las pruebas se calculó a la hora del principio con tres programas cortos de usar y tirar, que no están en el repositorio porque no son parte del juego. Cada uno son unas treinta líneas que llaman a estos mismos módulos y se pueden rehacer así:

- **Las 10 800 partidas de robot por el código (apartado 8.6):** para cada robot de `herramientas/simular-economia.js` (`ROBOTS`), cada escenario (`ESCENARIOS`) y las semillas 7 919 × 1 a 10, juega con `jugarJornada` todas las jornadas de doce semanas; después de cada una, pasa la partida por `camposDeLaPartida`, `codificar` (con los dos planos), `decodificar` y `partidaDesdeCampos`, comprueba que vuelve lo mismo, y apunta los recortes, la hucha, las fiestas, los bancos y el tamaño de la partida como texto.
- **Los tamaños del perfil (apartado 7.4):** `simular` de `herramientas/simular-aprendizaje.js` con los robots rápido, medio y lento, una, dos y tres jornadas por semana, 20 respuestas por jornada y semillas 1 a 5; de cada perfil, su tamaño como texto, el número de destrezas y de datos por destreza, y el tamaño con `tms` redondeado.
- **El QR (apartado 8.8):** la partida más grande del primer programa junto a cada uno de esos 45 perfiles, como texto y comprimidos con `zlib.deflateRawSync` al nivel 9, contra los 2 953 bytes de un QR.

Los ensayos con el robot del prototipo que cita la sección 09 se repiten con `node herramientas/robot-prototipo.js`.
