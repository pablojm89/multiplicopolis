# Matemópolis · 08 · Cómo está hecho por dentro

**Resumen.** El juego se puede construir como dice el concepto: una web sin instalación ni piezas de terceros, con las reglas separadas de la pantalla y vigiladas por pruebas automáticas (hoy hay 217 en la carpeta: 211 pasan y 6 son cotas de la economía que están pendientes a propósito). Este documento fija qué hace cada pieza, los dos contratos que más se van a repetir (el de un generador de cuentas y el de una forma de responder), el formato campo a campo de las tres piezas del guardado y lo que se registra en el piloto. La noticia mala es el **código del barrio**: hecho de verdad, con programa y pruebas, el barrio de una calle con sus medallas ocupa **48 caracteres** (doce grupos de cuatro), no los 16 a 20 que estimaba el concepto. En 20 caracteres solo cabe un esqueleto sin obras en marcha, sin nombres, sin toldos y sin hucha. Teclearlo cada semana no parece realista y nadie lo ha medido; y la partida con su perfil, guardada como texto, tampoco cabe en un código QR. Si los niños rotan de ordenador, lo sensato es que la partida viaje en un archivo (carpeta de red o Moodle Centros).

Escrito el 29-11-2026 y repasado el mismo día en una segunda pasada, en la que se volvió a ejecutar todo lo que aquí se da por comprobado, con las versiones de la economía y del motor de dominio que había a esa hora. La segunda pasada encontró y arregló un fallo del código del barrio (apartado 8.6) y puso al día el perfil y el informe con las respuestas de Pablo (reto con tiempo, taller recomendado a un alumno, nota automática). Los archivos de esta sección son:

| Archivo | Qué es |
|---|---|
| `diseno/08-tecnica.md` | Este documento |
| `nucleo/codigo-barrio.js` | El programa que convierte un barrio en un código y al revés |
| `pruebas/codigo-barrio.test.js` | Sus 56 pruebas |
| `diseno/09-entrega-0-prototipo.md` | El plan del prototipo de cajas grises y la hoja de observación |

---

## 1. Cómo leer este documento

**«Comprobado»** quiere decir que se ha ejecutado o calculado en esta sesión; el anexo C trae las órdenes para repetirlo. **«(supuesto)»** quiere decir decisión técnica sin probar en los ordenadores del centro ni con alumnado. Nada de lo que aquí se dice del navegador (guardar, descargar un archivo, funcionar sin internet) se ha probado en un ordenador de un colegio.

Palabras que se repiten:

- **Módulo:** un archivo de programa que hace una sola cosa y dice qué necesita de los demás.
- **Función pura:** un trozo de programa que, con los mismos datos de entrada, devuelve siempre lo mismo y no toca nada de fuera (ni la pantalla, ni el reloj, ni lo guardado). Se puede probar sin navegador.
- **Semilla:** el número de partida de un sorteo. Con la misma semilla salen siempre los mismos números, y así una cuenta se puede volver a fabricar idéntica.
- **Memoria del navegador:** el sitio del propio ordenador donde una página guarda datos (`localStorage`). No sale a internet.
- **Bit:** la unidad con la que se mide cuánta información cabe en un código. Un dato que puede valer dos cosas ocupa 1 bit; uno que puede valer 10 000, algo más de 13.

**Lo que ya existe en la carpeta** y este documento da por bueno, porque lo han escrito otras secciones de la especificación:

| Archivo | Qué hace | Estado (comprobado ejecutándolo) |
|---|---|---|
| `sim/economia.js` y `datos/economia.json` | Reglas y números de la economía y del reloj (sección 01) | 64 pruebas: 58 pasan y 6 son cotas pendientes a propósito |
| `dominio/motor.js` | Motor de dominio (sección 04), ya con el reto con tiempo y el taller recomendado a un alumno | 64 pruebas, todas pasan |
| `datos/mapa-destrezas.json` | El mapa único de destrezas (sección 02) | `herramientas/comprobar-mapa.js` dice «Todo cuadra: 15 comprobaciones, 0 errores» |
| `datos/textos-calle-1.json` | Todos los textos de la primera calle (sección 05) | — |
| `datos/arte.json` y `arte/` | El inventario y la cadena de arte | 33 pruebas, todas pasan |
| `herramientas/simular-economia.js` y `simular-aprendizaje.js` | Los alumnos robot de cada sección | Se usan aquí para medir (apartados 7, 8 y 9) |
| `diseno/maquetas/` | Trece maquetas de cajas grises (sección 07) | — |
| `imprimibles/` | Las hojas para imprimir (sección 06) | — |
| `prueba-ordenadores/` | La página que comprueba si los ordenadores del centro conservan lo guardado | — |

---

## 2. Las piezas y qué hace cada una

La carpeta sigue la estructura del anexo del concepto. La columna «Hay» dice si el archivo existe hoy.

| Carpeta | Archivos | Qué hace | Hay |
|---|---|---|---|
| `nucleo/` | `reloj.js` | El único sitio que mira la hora del ordenador. Da la hora en milisegundos y la fecha del día (apartado 4) | No |
| | `cargar-datos.js` | Lee los archivos de `datos/` una sola vez, al abrir, y se los pasa a quien los necesite (apartado 3). Es la única pieza de `nucleo/` que usa la red | No |
| | `azar.js` | Sorteos con semilla (anexo B) | No |
| | `almacen.js` | Guardar, cargar y repasar lo cargado. Trabaja sobre un almacén que se le pasa: en el juego, la memoria del navegador; en las pruebas, uno de mentira | No |
| | `cambios-de-version.js` | Pone al día una pieza guardada con un formato antiguo (apartado 7.6) | No |
| | `codigo-barrio.js` | El código del barrio (apartado 8) | **Sí** |
| | `registro.js` | Lleva la cuenta de lo que se mide: segundos con tarea, respuestas, decisiones (apartado 12) | No |
| `sim/` | `economia.js` | Ladrillos, chispas, obras, llaves, estrellas, caja de la noche, timbre | **Sí** |
| | `jornada.js` | **El hilo de la jornada.** Une la economía, el motor, los generadores y el registro. Recibe acciones («compra el Huerto», «responde 24») y devuelve la partida nueva y lo que la pantalla tiene que enseñar. Es la única puerta por la que juegan la pantalla y el alumno robot | No |
| `dominio/` | `motor.js` | Qué sabe cada niño, qué le toca y qué hay que repasar | **Sí** |
| `actividades/` | `generadores/<bloque>/<destreza>.js` | Una destreza, un archivo: fabrica sus cuentas (apartado 5) | No |
| | `respuestas/<forma>.js` | Las formas de responder: seis en la primera calle, dos en el prototipo (apartado 6) | No |
| | `visuales/<dibujo>.js` | Lo exacto que se dibuja por programa: bandejas, monedas, reloj, barras, cuadrícula, gráfico. Cada uno recibe datos y devuelve el dibujo como texto, sin tocar la pantalla | No |
| `ui/` | `app.js`, `entrada.js`, `mapa.js`, `tarea.js`, `talleres.js`, `libreta.js`, `timbre.js` | Las pantallas. Es la única carpeta que toca el navegador | No |
| | `maestro/` | Montaje, fichas, informe, galería de momentos, borrado | No |
| `datos/` | `economia.json`, `mapa-destrezas.json`, `textos-calle-1.json` | Números, destrezas y textos. Se cambian sin tocar programas | **Sí** |
| `herramientas/` | simulaciones, `comprobar-mapa.js` | Programas que se usan al construir, no al jugar | **Sí** |
| | `alumno-robot.js`, `lista-de-archivos.js`, `analizar-piloto.js` | El robot que juega por el hilo de la jornada; la lista para funcionar sin internet; la tabla del piloto | No |
| `pruebas/` | `*.test.js` y `partidas/` | Pruebas automáticas y una partida guardada de cada versión | **Sí** (tres archivos de pruebas) |
| `prototipo/` | — | Las pantallas de cajas de la entrega 0. Es una carpeta de usar y tirar: no está en el anexo del concepto y se borra cuando exista la calle jugable (sección 09) | No |
| raíz | `index.html`, `sw.js`, `pizarra.html` | El juego; el programa que lo deja funcionar sin internet (lo escribe una herramienta, apartado 10); la página de pizarra (entrega 1b) | No |

**Quién puede usar a quién.** Es la regla que permite probar el juego sin navegador y trabajar en dos piezas a la vez sin pisarse:

| Capa | Puede usar | No puede usar |
|---|---|---|
| `nucleo/` | Nada más que el propio lenguaje. Tres excepciones con nombre: `reloj.js` lee la hora, `almacen.js` recibe la memoria del navegador desde fuera y `cargar-datos.js` pide los archivos | Pantalla |
| `sim/economia.js`, `dominio/`, `actividades/` (menos la parte de pantalla de `respuestas/`) | `nucleo/` y los datos que se le pasan | Pantalla, hora del ordenador, azar sin semilla, memoria del navegador |
| `sim/jornada.js` | Todo lo anterior | Lo mismo |
| `ui/` y `prototipo/` | Todo | — |

Una prueba automática busca en esas carpetas las palabras que delatan una trampa (`Date.now`, `Math.random`, `document`, `localStorage`). Comprobado hoy con una búsqueda: en `nucleo/`, `sim/` y `dominio/` solo aparece una vez, y dentro de un comentario de `sim/economia.js` que explica qué reloj se le pasa. La prueba, por tanto, tiene que saltarse los comentarios.

**Por qué hace falta «el hilo de la jornada».** Hoy hay dos alumnos robot, uno por sección: el de la economía no pasa por el motor y el del motor no pasa por la economía, y ninguno de los dos responde una cuenta fabricada de verdad. El hilo es la pieza que falta para que un robot juegue una jornada entera igual que un niño: pide una cuenta al generador, la responde por la misma forma de responder y cobra con las mismas reglas. Las cotas del apartado 7 del concepto se prueban ahí.

**Tamaño de los archivos.** La investigación proponía no pasar de unas 300 líneas por archivo. Hoy `dominio/motor.js` tiene 1 891, `sim/economia.js` 795 y `nucleo/codigo-barrio.js` 614, con muchos comentarios (comprobado). No es urgente partirlos; lo que sí conviene mantener es **un generador por archivo**, porque de esos habrá cerca de cien.

---

## 3. Cómo se carga, sin paso de fabricación

El juego son archivos que el navegador lee tal cual. No hay ningún paso que los junte o los transforme (lo que se llama *build*), ni se instala nada.

1. `index.html` carga un solo programa, `ui/app.js`, como módulo. Ese archivo pide los que necesita, y cada uno pide los suyos. El navegador los va trayendo.
2. **Todo lo que hace falta para una jornada se carga al abrir,** no a mitad. Si la red de la sala se cae en el minuto 12, nada de lo que el niño vaya a pulsar está sin traer. Lo único que puede cargarse más tarde es lo que se usa fuera de la jornada (la zona del maestro, la galería de momentos).
3. **Los datos se leen en un solo sitio** (`nucleo/cargar-datos.js`, que llama `ui/app.js` al abrir, con la orden `fetch`) y se pasan como parámetro a quien los necesita. Ningún módulo de reglas lee un archivo por su cuenta: así las pruebas le pasan los datos que quieran. Los datos no se cargan con `import`, porque los navegadores antiguos de tabletas no lo admiten (dato de la investigación).
4. **Para probar en casa o en clase hace falta un servidor,** aunque sea el del repositorio (`node .claude/serve.js`): los módulos no se cargan abriendo el archivo con doble clic (comprobado en la investigación). En el colegio se entra por la dirección de la web publicada, con un acceso directo en el escritorio.
5. **Las pruebas y las herramientas se ejecutan con Node,** que ya está instalado, sin `package.json` ni nada de npm. Comprobado: Node 22.23.5 ejecuta estos archivos como módulos solo con verlos, y `node --test` desde la carpeta del juego encuentra los cuatro archivos de pruebas y los pasa en unos 14 segundos.
6. **Suelo de navegadores (supuesto, heredado de la investigación):** Chrome 109, Firefox 115 y el Safari de un iPad con iOS 15. Una prueba automática buscará en el código lo que esos navegadores no entienden. Falta saber qué navegador hay en los ordenadores del centro: es parte de la comprobación del apartado 11.1 del concepto.
7. **Peso.** Sin dibujos, lo que se descarga es pequeño. Medido hoy: el mapa de destrezas pesa 256 KB (42 KB comprimido, que es como viaja), los textos 129 KB (26 KB), el motor 92 KB (25 KB) y la economía, programa y datos, 57 KB (16 KB). El mapa lleva explicaciones que el juego no necesita; una herramienta puede sacar de él una copia aligerada para jugar si hiciera falta.
8. **El sonido** viene apagado y no entra en el prototipo. Cuando entre, se usará `shared/sonido.js`, que ya existe y se carga aparte.

---

## 4. El tiempo: un reloj que se pasa desde fuera

### 4.1 La idea

Ninguna regla del juego mira la hora por su cuenta. La hora **se le pasa** desde fuera. En el juego, quien la pasa es `nucleo/reloj.js`, que lee la del ordenador. En las pruebas, quien la pasa es un reloj de mentira al que se le dice «ahora han pasado ocho minutos». Por eso los alumnos robot juegan trimestres enteros en un momento (comprobado: 10 800 jornadas de robot, pasando además cada partida por el código del barrio, en menos de 5 segundos).

Contrato de `nucleo/reloj.js` (por escribir; son unas veinte líneas):

| Función | Qué devuelve |
|---|---|
| `relojDeVerdad()` | Un reloj con `ahoraMs()` (milisegundos del ordenador) y `hoy()` (la fecha local, «2027-01-11») |
| `relojDePrueba(inicioMs, fecha)` | Lo mismo, pero quieto: solo avanza cuando la prueba llama a `avanzar(ms)` o a `ponerFecha(fecha)` |
| `diaEntero(fecha)` | Los días pasados desde el 1 de septiembre de 2026. Es el número que pide el motor de dominio y el «día» del código del barrio |

### 4.2 Poner la partida al día

La función ya existe y está probada: `ponerAlDia(partida, datos, ahoraMs)`, en `sim/economia.js`. Recibe la partida y la hora, y devuelve **una partida nueva** con todo lo que ha pasado desde la última vez (segundos de campana, minutos de obra, obras terminadas) y la lista de cosas que la pantalla tiene que enseñar. La pantalla la llama una vez por segundo. No hay nada más que mueva el tiempo. Al abrir el juego, o al volver a la pestaña, se llama antes a `pararElReloj`, para que el hueco no cuente.

Cómo se portan los dos relojes del concepto en cada caso. Lo que toca a las reglas está comprobado en esta sesión llamando al programa de la sección 01 (30 segundos jugando cuentan 30 y le quitan 30 a la obra; 500 segundos de golpe cuentan 120; con el reloj atrasado una hora no cuenta nada; tras parar el reloj y volver dos días después no cuenta nada y la jornada sigue abierta para retomarse; tras el timbre no deja abrir otra ese mismo día, con el motivo «tope del día»; al abrir una jornada nueva otro día, Reme termina una obra a la que le faltaban cinco minutos). Lo que toca a la pantalla (que la franja esté quieta, que ocultar la pestaña pare el reloj, los cinco minutos sin tocar nada) es supuesto:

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

Un generador es un archivo que fabrica las cuentas de **una** destreza. Todos tienen la misma forma. El anexo A trae uno entero, el de «repartir en cajas, con lo que sobra», que se ha ejecutado en esta sesión con 45 000 cuentas.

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
| `texto.situacion` | Una o dos frases cortas | «11 molletes en bolsas de 4.» |
| `texto.pregunta` | La pregunta, que va en línea aparte | «¿Cuántas bolsas llenas puedes vender? ¿Cuántos molletes sobran?» |
| `dibujo` | Qué dibujo y con qué datos, o nada | bandejas: caben 4, hay 11, se pueden contar |
| `responder` | La forma de responder y sus casillas, cada una con su unidad | llenar en el dibujo; casillas «llenas» (bolsas) y «sobran» (molletes) |
| `solucion` | La respuesta buena, casilla por casilla | llenas 2, sobran 3 |
| `comprobacion` | La misma respuesta, sacada por otro camino | «2 × 4 + 3 = 11» |
| `errores` | Como mucho **dos** respuestas equivocadas que se pueden calcular, cada una con su código | 3 llenas y 0 sobran: «cuenta la que no se llena» |
| `pista` | Una sola frase, que no da el resultado | «Llena bolsas de 4 hasta que no llegue para otra.» |
| `masPequeno` | El mismo problema hecho más pequeño con los mismos datos: es en lo que se convierte un error. Lleva su texto y su solución, casilla por casilla | «Con 2 bolsas llenas llevas 8. ¿Cuántos faltan hasta 11?» (faltan 3) |

Además de `generar`, cada archivo ofrece cinco cosas: la **lista de lugares** donde sale, que es la del mapa de destrezas; su **lista de variantes** por escalón; su **catálogo de errores típicos**, con la pista de cada uno; `reconocerError`, que dice si una respuesta dada es uno de esos errores; y `ejemplo`, el **ejemplo resuelto** de «Enséñame uno», paso a paso y con los mismos números que el mapa de destrezas. El ejemplo va en estilo tradicional, que es lo que ha contestado Pablo.

### 5.3 Lo que un generador no hace

No decide la dificultad, no sabe quién es el niño, no paga, no dibuja y no elige al vecino que trae la cuenta. Tampoco corrige: eso es cosa de la forma de responder.

### 5.4 Lo que se le exige a todos, con pruebas

Cada generador se prueba con 5 000 semillas por escalón y por lugar. La prueba del anexo A comprueba esto, y es la plantilla de las demás. Antes de darla por buena se ha estropeado el generador a propósito dos veces (una solución mal calculada y una frase demasiado larga) para ver que la prueba lo caza: lo cazó las dos veces (comprobado).

1. Con la misma semilla sale la misma cuenta.
2. La solución es correcta, calculada por un segundo camino que no comparte programa con el primero (en el anexo A, quitando grupos de uno en uno en vez de dividir). Y el problema más pequeño también.
3. Ningún número pasa de 9 999 ni lleva decimales.
4. **Leer no puede ser la barrera:** como mucho tres frases y 30 palabras entre la situación y la pregunta.
5. **Ningún reparto con resto tiene doble lectura:** la pregunta dice «llenas» o «hacen falta para…».
6. Las casillas de la respuesta son las de la solución.
7. Los errores típicos son como mucho dos, distintos entre sí y de la solución, sin números negativos, y cada uno tiene su pista.
8. La variante pedida se respeta y, entre todas las semillas, salen todas las variantes.
9. El ejemplo resuelto coincide, palabra por palabra y número por número, con el del mapa de destrezas, y los lugares del generador son los del mapa.

Una cosa que solo se ve al escribir el generador: **la concordancia.** «¿Cuántas cajas llenas…?», pero «¿Cuántos bancos…?». Si las palabras de cada lugar se cambian sin más, sale «¿cuántas bancos?». Por eso cada lugar del anexo A lleva escritas sus formas («Cuántos» o «Cuántas», «llenas» o «llenos»), y es una regla para todos los generadores.

**Las variantes las declara el generador.** La sección 04 avisa de que el mapa de destrezas no las trae y de que sin ellas el oro sale más fácil de lo que debe. La salida que se propone: que cada generador las declare y que una prueba copie esa lista al mapa o, al menos, compruebe que dicen lo mismo.

**La cuenta gemela** (la revancha y el cliente gemelo) es la misma destreza, el mismo escalón y la misma variante con otra semilla; una prueba vigila que no salgan los mismos números.

---

## 6. El contrato de una forma de responder

Una forma de responder es la manera en que el niño dice su respuesta: teclear un número, llenar bandejas, poner monedas. La primera calle tiene **seis** y el prototipo **dos** (teclear un número y llenar bandejas). Los nombres son los del mapa de destrezas: `teclear-numero`, `elegir-opcion`, `ordenar-clics`, `poner-monedas`, `poner-hora` y `marcar-dibujo`.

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

El concepto dice que el guardado no se especifica hasta saber cómo son los ordenadores del centro. Pablo ha contestado «no lo sé» a si cada niño vuelve al mismo ordenador, así que la pregunta sigue abierta. Lo que sigue es **lo que vale para las tres salidas** del apartado 11.1 del concepto: qué piezas hay, qué lleva cada una y cómo cambian de versión. Lo que no se fija es **cómo viaja** la partida de un ordenador a otro; el apartado 8 dice lo que cuesta cada manera.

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
| `matemopolis-piloto` | El registro del piloto (solo en el prototipo; apartado 12) |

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
| `colocados` | — | Dónde está cada adorno | **Sin definir** (apartado 14, punto 6) | No |

**El título de calle terminada** (respuesta de Pablo: un título por calle terminada, que no cambia la paga) no lleva campo propio: se deduce de lo que ya está guardado. La salida que se toma (supuesto, hasta que la sección del guion diga cuándo está «terminada» una calle) es que el título de la primera calle se gana al celebrar la chocolatada, es decir, con `fiestas` mayor que 0. Así viaja también en el código del barrio sin ocupar nada. Si Pablo prefiere que cuente haber construido todo, también se deduce: de las obras hechas.

Lo que el programa de la economía no acota todavía y esta tabla sí: la hucha y las fiestas no tienen tope en `sim/economia.js` (apartado 14, punto 5).

### 7.4 Pieza 2: el perfil de aprendizaje

Es, tal cual, el perfil de `dominio/motor.js`, que ya existe y lleva su número de versión.

| Campo | Qué es | ¿Viaja en el código? |
|---|---|---|
| `v` | Versión del formato | — |
| `ajustes` | La hoja de ajustes de la ficha: curso y trimestre del plan, acierto buscado del 90 %, turnos cortos, pedido corto, modo tranquilo, apoyos largos, destrezas que el maestro ha abierto antes de tiempo y **el taller recomendado a este alumno** (respuesta de Pablo: un cartel en su puerta, sin fecha y sin marca de «pendiente») | Solo el curso |
| `reto` | El reto con tiempo (respuesta de Pablo: voluntario y privado): solo la mejor marca y cuántas veces lo ha hecho. Lo que se responde en el reto no se apunta en ningún otro sitio | No |
| `temasElegidos` | Cuántas veces ha elegido cada destreza en un cartel del Aula | No |
| `enAprendizaje` | Las destrezas que el motor lleva ahora con este niño (tres como mucho) | No: se vuelven a elegir |
| `jornada` | La jornada abierta: día, destrezas fijadas y lo respondido hoy por destreza | No |
| `jornadas`, `ultimoDia` | Jornadas cerradas y último día jugado | El día |
| `jornadasDeRepasoPendientes` | Las de septiembre | No |
| `hueso` | El hueso de la última jornada y su día | Sí |
| `ritmo` | Los últimos segundos por cuenta y por problema, y si le tocan turnos cortos | No |
| `situar`, `precipitadasSeguidas` | Cómo va la colocación inicial; respuestas precipitadas seguidas | No |
| `destrezas` | Una ficha por destreza con alguna respuesta (tabla siguiente) | Solo la medalla |

Cada destreza guarda 36 datos (comprobado en los perfiles que deja el robot del aprendizaje). Agrupados:

| Grupo | Campos | Qué son |
|---|---|---|
| Lo que sabe | `th`, `nEst`, `esc`, `racha`, `fallosSeg` | La estimación interna, con cuántas respuestas se ha hecho, el escalón en el que trabaja, los aciertos seguidos y los fallos seguidos |
| Recuentos | `n`, `limpios`, `dias`, `ultDia`, `mejorTanda` | Respuestas válidas, aciertos a la primera y sin ayuda, días distintos, último día y mejor tanda de taller |
| Para la plata y el oro | `ult8`, `ult10`, `tms`, `variantes`, `diasAlto`, `criterioDia`, `oroDia`, `confirmadas` | Las últimas respuestas sin apoyos, los milisegundos de los últimos aciertos, los aciertos por variante, los días con acierto en el escalón alto y la confirmación del oro |
| La medalla | `medalla`, `brillo`, `plataEnTaller`, `fase` | La que ve el niño (no baja nunca), si conserva el brillo, si hay un vecino de visita y el estado de verdad |
| Repasos | `caja`, `prox`, `fallosRepaso` | En qué punto del calendario de repasos está, desde qué día tiene uno vencido y cuántos ha fallado |
| Avisos | `apartadaHasta`, `atascadaHasta`, `jornadasFlojas`, `laguna`, `sinTocar`, `sit`, `apoyoHasta`, `tema`, `errores` | Lo apartado con «Esto aún no lo hemos dado», los atascos, la colocación, hasta cuándo lleva apoyos, si la eligió en un cartel del Aula y el recuento de cada error típico |
| Para el informe | `dondeRespondio`, `ayudas` | Cuántas respuestas fueron en el modo normal, en el taller, en pareja o en una cuenta equivalente; y cuántas ayudas se pidieron sin intentarlo y después de intentarlo. No intervienen en ninguna regla |

De todo eso, en el código del barrio solo viaja la medalla en ocho estados (apartado 8.2). El resto es «el detalle fino del perfil» que el concepto ya daba por perdido si la partida viaja tecleada.

**Cuánto ocupa** (comprobado con 45 perfiles del robot del aprendizaje: tres robots, una, dos y tres jornadas por semana, cinco tiradas, un trimestre): entre 8,7 y 21 KB, con entre 10 y 24 destrezas tocadas; es decir, entre 0,8 y 0,9 KB por destreza. Un detalle para quien programe: `tms` guarda los milisegundos con trece decimales («3744.0412748818276»). Redondearlos a milisegundos enteros quita entre un 8 y un 12 % del perfil y no cambia ninguna regla.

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

El concepto la pide en la salida 1 («copia en archivo al cerrar cada capítulo») y es la manera de viajar de la salida 2 cuando hay carpeta de red o Moodle Centros. Es un solo archivo de texto por ficha, que se descarga con un botón y se vuelve a cargar con otro. No se programa hasta saber en qué salida se está; lo que se fija ya es su forma, para que sea la misma en las tres.

| Parte | Qué lleva |
|---|---|
| Cabecera | `formato: "matemopolis-copia"`, versión del formato, versión del juego y día en que se hizo |
| Ficha | La línea de esa ficha en `matemopolis-fichas`: identificador, puesto del alias, figurita, día de creación, si es de rescate. Nunca la clave de dibujos |
| Las tres piezas | La partida, el perfil y la pieza del informe, tal cual, cada una con su versión |
| Suma de control | Un número sacado de todo lo anterior, para que al cargar se sepa si el archivo se ha cortado o estropeado. No protege de nada: igual que el código del barrio, cualquiera puede fabricarlo |

- **Nombre del archivo:** `matemopolis-copia-Lince7-2027-03-19.json`. Lleva el alias para que el niño reconozca el suyo en una carpeta llena. Es un dato seudonimizado: según el documento de privacidad, guardarlo en una carpeta de red o en Moodle pide antes el visto bueno de la dirección.
- **Tamaño:** como mucho unos 30 KB (cálculo con los tamaños medidos en los apartados 7.4 y 9).
- **Al cargarlo,** el juego enseña de quién es y de qué día («Lince 7 · copia del 19 de marzo. ¿Eres tú?») y lo repasa como cualquier pieza cargada (apartado 7.6). Si en ese ordenador ya hay una ficha con el mismo identificador, pregunta cuál se queda, la del ordenador o la del archivo, diciendo cuántas jornadas lleva cada una. **Nunca las junta:** dos barrios no se pueden sumar sin duplicar ladrillos, y es lo mismo que la sección 06 decide para la partida de rescate.
- **El archivo de la prueba de los ordenadores** (`prueba-ordenadores/`) ya mide si la carpeta de descargas conserva un archivo de una semana para otra. Si no lo conserva, esta copia solo sirve con una carpeta de red o con Moodle.

---

## 8. El código del barrio: el cálculo de verdad

### 8.1 Qué se ha hecho

El concepto calculaba, sin programa, que el barrio de una calle ocuparía unos 70 u 80 bits y cabría en un código de 16 a 20 caracteres. Aquí está hecho: `nucleo/codigo-barrio.js` convierte un barrio en un código y el código en el mismo barrio, y `pruebas/codigo-barrio.test.js` lo comprueba con 56 pruebas que pasan.

**Resultado (comprobado): 203,1 bits. Son 48 caracteres: una letra que dice el formato, 45 de datos y 2 de control. Doce grupos de cuatro.** Este es el código de la Vera del concepto al acabar su tercera jornada:

```
C5JT W7FV 4MW2 XXP9 X7XD HMRF HT6W XPM4 73PJ PYHY 4JCT F634
```

### 8.2 Qué viaja y cuánto ocupa cada cosa

Viaja lo que el concepto dice («el barrio y las medallas») y lo imprescindible para que el barrio que llega sea el mismo que salió. Son 73 datos en ocho bloques (comprobado):

| Bloque | Qué lleva | Bits |
|---|---|---|
| Ficha | Alias (uno de 40), figurita (una de 6) y curso (3.º o 4.º) | 8,9 |
| Elecciones | Nombre del cole, primera tienda, pieza del solar, nombre de la plaza, y nombre y toldo de las dos tiendas | 23,1 |
| Adornos | Cuántos bancos, naranjos y farolas (hasta 15 de cada) y qué regalo de Reme toca | 13,6 |
| Tachón | Los ocho papeles que pueden estar en el álbum, el cartel y el contrato | 10,0 |
| Medallas | Las 14 destrezas con medalla, cada una en ocho estados, y el hueso de la última jornada | 46,6 |
| Obras | Las 20 obras (hecha o no), las dos que pueden estar en marcha con sus minutos y cuál recibe las chispas | 43,8 |
| Contadores | Ladrillos, chispas del farol, estrellas, hucha y fiestas | 39,4 |
| Calendario | Día en que se dio el código, semana de la clase y jornadas jugadas esa semana | 17,7 |
| **Total** | | **203,1** |

Los ocho estados de una medalla son: ninguna, bronce, plata, plata con vecino de visita, oro, oro por sacarle brillo, diamante y diamante por sacarle brillo.

Por qué está cada bloque que el concepto no nombraba:

- **Las obras en marcha, con sus minutos.** Sin ellas habría dos salidas y las dos son malas: o la obra pagada se pierde, o llega terminada. Si el código se teclea cada semana, la segunda regalaría todas las obras y las chispas dejarían de valer para nada.
- **El día del código.** Sirve para que la pantalla diga «este código es del 25 de enero» antes de aceptarlo (un niño puede traer el de hace tres semanas), para el tope de jornadas y para que el motor sepa cuántos días han pasado.
- **La semana de la clase.** Si el ordenador al que llega no tiene puesto el montaje, sin ella las llaves volverían a la semana 1.
- **El hueso.** Sin él, quien viaja no podría ganar nunca la estrella de mejora.

**Lo que no viaja:** el perfil fino (la tabla del apartado 7.4), la jornada a medias, los ajustes de la ficha (letra grande, turnos cortos, modo tranquilo), el orden en que se terminaron las obras, los segundos sueltos de cada obra (se redondea a favor del niño) y dónde está colocado cada adorno.

### 8.3 Cómo está hecho

1. **Un plano** es la lista ordenada de los datos que viajan y cuántos valores puede tomar cada uno. Con todos se forma un solo número enorme, sin desperdiciar sitio (una medalla de ocho estados ocupa exactamente lo que ocupan ocho estados, no un hueco redondo).
2. **Ese número se escribe con 23 signos:** `23456789CDFHJKLMPRTVWXY`. Cada signo lleva 4,5 bits.
3. **La primera letra dice qué plano es.** El de la primera calle es la C. Si un día hay otro formato, llevará otra letra y este se seguirá leyendo.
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
- **Precio:** con 32 signos, que es lo que suponía la investigación, el código tendría 44 caracteres en vez de 48 (comprobado). Se pagan cuatro caracteres por no tener ninguna pareja que se confunda.
- Qué letras confunden de verdad los niños de 8 años al copiar es un **supuesto**; la lista de grupos se cambia en un sitio si el piloto dice otra cosa.

### 8.5 El control: qué errores de copia delata

Comprobado con las pruebas, sobre seis códigos distintos:

| Error al copiar o teclear | ¿Lo delata? | Cómo se ha comprobado |
|---|---|---|
| Un carácter cambiado por otro, en cualquier puesto | **Siempre,** y dice en qué grupo mirar | Los 6 336 cambios posibles |
| Dos vecinos cambiados de orden | **Siempre,** y dice dónde | Todos los posibles en los seis códigos |
| Dos caracteres cambiados de orden, a menos de 23 puestos | **Siempre** | Todos los posibles en un código |
| Dos caracteres mal a la vez, a menos de 23 puestos | **Siempre** | Las 388 652 combinaciones en un código |
| Dos fallos a 23 puestos justos que además se compensan | **No** | Es el límite conocido: pasa 1 de cada 22 de esos casos |
| Falta o sobra un carácter | Siempre: dice cuántos esperaba y cuántos hay | — |
| Un código inventado al azar | Pasa el control 1 de cada 529, en teoría | 1 916 de 1 000 000 en la segunda pasada: 1 de cada 522 |

A los que pasan el control por casualidad les espera otra criba: las reglas que cumple todo barrio (no puede haber una obra hecha y en marcha a la vez, ni el cole en nivel 3 sin haber pasado por el 2, ni un solar construido sin pieza, ni la franja señalando una obra ya terminada). De 1 000 000 de códigos al azar, solo 50 llegaron a ser un barrio: 1 de cada 20 000.

**La pista nunca corrige sola.** El programa dice «repasa el tercer grupo», no cambia el carácter por su cuenta: si los fallos fueran dos, acertaría con un barrio equivocado.

**No protege de nada.** Cualquiera puede fabricar un código con los ladrillos que quiera. El concepto lo acepta (apartado 11.2, regla 7) y por eso ningún código vale para nota.

### 8.6 Lo que dicen los robots

Se han pasado por el código las 10 800 partidas que dejan los alumnos robot de la sección 01 (cinco robots, nueve escenarios, diez tiradas, todas las jornadas de doce semanas), con la economía tal como estaba en la segunda pasada. Comprobado:

- **La primera vez salieron 11 partidas que no volvían iguales.** Era un fallo del código, no de la economía: cuando una de las dos obras en marcha llegaba con menos de un minuto (y por eso viajaba como terminada), el código seguía diciendo que las chispas iban a ella; y cuando el niño no había elegido obra, el código y la economía no escogían la misma. El barrio que llegaba era jugable, pero **el mismo barrio daba dos códigos distintos.** Se ha arreglado de dos maneras: el código elige la obra de la franja con la misma regla que la economía (`obraDeLaFranja`), y hay una regla nueva del barrio, «la franja no puede señalar una obra terminada». Dos pruebas nuevas lo vigilan: una con los tres casos y otra que pasa por el código, ida y vuelta dos veces, 480 partidas de los cinco robots.
- **Después del arreglo, todas se codifican y vuelven iguales** en lo que viaja, y la partida que vuelve da el mismo código que la que salió.
- Con **una jornada por semana,** de 1 800 partidas solo 10 necesitan un recorte: el robot rápido, en la jornada 12, ha celebrado más de tres fiestas y el código dice «tres o más».
- Con **dos y tres jornadas por semana** hay recortes en 2 688 de 9 000 partidas, y enseñan tres cosas que no son del código sino de la economía: los robots que ya no tienen qué comprar acumulan hasta 47 bancos; **la hucha de la fiesta llega a 18 750 ladrillos,** por encima del tope de 9 999 que el concepto pone a todos los números; y la chocolatada se puede celebrar una y otra vez, hasta 27 veces en doce semanas con tres jornadas semanales (apartado 14, punto 5).
- Nunca se recorta en silencio: la función devuelve la lista de lo que no ha cabido para que la pantalla lo diga.

### 8.7 Por qué no salen los 16 a 20 caracteres

En 20 caracteres caben 76,9 bits (comprobado). La estimación del concepto, 70 u 80 bits, sale casi clavada para un **esqueleto**: alias, figurita, las 20 obras como hechas o no hechas, ladrillos, estrellas y las 14 medallas en cuatro estados. Eso son 77,2 bits y 21 caracteres con este alfabeto (19 con uno de 32 signos).

A ese esqueleto le falta casi todo lo que hace que el barrio sea «mío» y que el juego siga funcionando: las obras en marcha, las chispas del farol, la hucha, el nombre del cole, de la plaza y de las tiendas, los toldos, la pieza del solar, los adornos, los trofeos, el hueso, el brillo de las medallas y la fecha.

Lo que cuesta cada cosa, por si hay que recortar (comprobado con el mismo programa):

| Plano | Bits | Caracteres |
|---|---|---|
| **Entero (el que está programado)** | 203,1 | **48** |
| Sin adornos ni trofeos de Tachón | 179,6 | 43 |
| Además, sin calendario | 161,9 | 39 |
| Además, con medallas de cinco estados (sin brillo ni vecino de visita) | 152,4 | 37 |
| Entero, más los seis ajustes de la ficha | 209,1 | 50 |
| Entero, con sitio para 31 fiestas y 63 adornos de cada tipo | 212,1 | 50 |
| Esqueleto (lo que cabía en la estimación) | 77,2 | 21 |
| Dos calles (cálculo aproximado: otras 20 obras, 10 medallas más y la plaza y las dos tiendas de la calle nueva con nombre y toldo) | 271,0 | 63 |

No hay término medio barato: quitando todo lo que se puede quitar sin romper una regla del concepto se baja a unos 37 caracteres, no a 20. Y cada calle nueva añade unos 15.

### 8.8 Qué cambia en las tres salidas del concepto

| Salida del apartado 11.1 | Qué decía el concepto | Qué queda después de este cálculo |
|---|---|---|
| 1. Se conserva y cada niño tiene puesto fijo | No hace falta código | Igual. El código sirve como **copia de emergencia en papel**: se copia una vez al cerrar el capítulo, no cada semana |
| 2. Se conserva, pero los niños rotan | Carpeta de red o Moodle; QR; o código de 16 a 20 caracteres | El código tecleado es de 48 caracteres. Pasa a ser el último recurso, para casos sueltos (un ordenador roto, un niño que cambia de grupo), no la manera normal de viajar |
| 3. No se conserva nada | Teclear el código cada vez, «alrededor de un minuto por niño» | **No se sostiene sin medirlo.** Es muy difícil que doce grupos, copiados y tecleados cada semana por 25 niños de 8 años, quepan en un minuto (supuesto: cuánto tardan de verdad no lo sabe nadie, y la sección 09 propone medirlo con tres niños). Aquí lo que funciona es un archivo en una carpeta de red, Moodle Centros o un QR |

**Sobre el QR.** Un QR admite como mucho 2 953 bytes (dato del documento de privacidad). La partida más grande de un robot y su perfil, guardados como texto y comprimidos, ocupan entre 2 826 y 5 250 bytes después de un trimestre (comprobado con los 45 perfiles del apartado 7.4): **solo cabe el perfil más pequeño, el de un niño con 10 destrezas tocadas.** Redondeando los milisegundos, entre 2 457 y 3 954: sigue sin caber en la mayoría. Además, según las tablas de compatibilidad (no se ha comprobado aquí), el navegador más antiguo del suelo, el de un iPad con iOS 15, no sabe comprimir por sí solo, así que habría que escribir también el compresor. La salida que queda es la que ya apuntaba la investigación: un formato hecho a medida, como el de este código, que llevara el perfil resumido (calculaba entre 300 y 450 bytes). Ese cálculo sigue sin prototipo, y el QR necesita además una cámara en el ordenador que lee.

**Una pista nueva.** Pablo ha contestado que en su centro se entra con un usuario por niño. Si el centro guarda el perfil de cada usuario en la red, la memoria del navegador podría seguir al niño sola de un ordenador a otro, y eso depende del navegador: Firefox guarda sus datos en la parte del perfil que suele viajar y Chrome en la que suele quedarse en cada equipo. Es un dato general de cómo funcionan esos programas en Windows, **sin comprobar** en los equipos del centro. La comprobación de las dos visitas tiene que hacerse entrando con un usuario de alumno y repitiendo en un segundo ordenador.

### 8.9 Qué hace el juego al recibir un código (supuesto)

1. Enseña de quién es antes de aceptarlo: «Lince 7 · Colegio La Llave Maestra · código del 25 de enero. ¿Eres tú?».
2. Crea la ficha con ese alias y esa figurita, monta la partida con `partidaDesdeCampos` y abre la jornada como cualquier otro día: Reme adelanta quince minutos y está la caja de la noche (comprobado: la partida que vuelve del código abre jornada y compra con las reglas de verdad).
3. Crea un perfil nuevo a partir de las medallas. Esa función **no existe todavía** en el motor de dominio. La propuesta: bronce empieza en el primer escalón con apoyos; plata, en el segundo y sin apoyos; oro y diamante se dan por dominadas, con un repaso vencido a los siete días del día del código; «por sacarle brillo» pide ese repaso ya. El motor vuelve a situar al niño con las primeras respuestas, como avisa el concepto.
4. Si en ese ordenador ya hay un «Lince 7», son dos fichas con el mismo alias: los alias solo son únicos dentro de un ordenador (apartado 14, punto 7).

---

## 9. Varias fichas por ordenador

- **La lista.** `matemopolis-fichas` guarda, por cada ficha: su identificador, el puesto de su alias en la lista de 40, su figurita, el día en que se creó, el último día que jugó, si es una partida de rescate y, solo si el maestro la enciende, su clave revuelta. Guarda también las parejas que se han formado.
- **Cuántas caben.** El alias no se repite dentro de un ordenador y la lista tiene 40, así que el tope real es de **40 fichas por ordenador**. Por sitio cabrían más: una partida ocupa entre 0,66 y 1,09 KB (comprobado en 10 800 partidas de robot) y un perfil entre 0,8 y 0,9 KB por destreza con respuestas (comprobado), es decir, unos 21 KB con las 24 de la primera calle. Con la copia anterior de cada pieza y el informe, unos 50 KB por ficha (cálculo); 40 fichas serían unos 2 000 KB. La memoria del navegador da unos 5 000 KB, compartidos con los demás juegos de la misma web, así que el perfil de la segunda calle ya pide redondear los milisegundos (apartado 7.4) o guardar la copia anterior solo de la partida.
- **La entrada.** Las fichas se enseñan con su figurita grande y su alias, primero las que jugaron hace menos. Un botón, «Ficha nueva»; otro, «Hoy somos dos» (sección 06); y, si la comprobación de los ordenadores lo pide, «Traigo un código».
- **Con un usuario por niño,** que es lo que hay en el centro de Pablo, cada usuario del ordenador tiene su propia memoria del navegador: lo normal será que cada niño vea solo su ficha. La lista sigue haciendo falta para las parejas y para casa.
- **Que nadie juegue en la ficha de otro.** Tras cinco minutos sin tocar nada, el juego guarda y vuelve a la pantalla de fichas (supuesto). La clave por ficha viene apagada, como manda el concepto.
- **El carné** de papel lleva alias, figurita y número de ordenador. El número de ordenador es el del montaje; si no hay montaje, la casilla se queda en blanco.

---

## 10. Funcionar sin internet

Un pequeño programa del navegador (lo que se llama *service worker*) guarda una copia del juego la primera vez que se abre. Desde entonces, el juego se abre desde esa copia, haya red o no.

Cómo se propone hacerlo aquí (supuesto: no se ha probado en esta sesión):

1. **Una herramienta escribe la lista.** `herramientas/lista-de-archivos.js` recorre la carpeta y escribe `sw.js` a partir de una plantilla, con la lista de todos los archivos que hacen falta para jugar y un número de versión. Nadie mantiene esa lista a mano.
2. **La copia se guarda entera o no se guarda.** Al instalarse una versión, se descargan todos sus archivos; si falla uno, se sigue con la versión anterior completa. Nunca se mezclan archivos de dos versiones.
3. **Se juega siempre desde la copia.** El arranque no depende de la red de la sala, que es lo que más puede fallar con 25 ordenadores a la vez.
4. **Una versión nueva se ve la segunda vez que se abre.** La portada enseña el número de versión en pequeño. En la zona del maestro hay un botón, «Buscar versión nueva», que la trae y recarga en el acto.
5. **Una prueba vigila que la lista esté al día:** compara los archivos de la carpeta con los que nombra `sw.js` y falla si alguien ha añadido un archivo sin volver a pasar la herramienta.

**En qué se aparta de La Lupa.** El otro juego del repositorio pide primero a la red y, si tarda más de cuatro segundos, usa la copia. Eso está bien para un juego de un solo archivo grande; aquí, con decenas de módulos, podría mezclar versiones si se publica algo a mitad de una clase, y hace que abrir el juego dependa de la red cada vez. Se pierde una cosa: ver un cambio recién publicado exige abrir dos veces o usar el botón.

**Lo que no arregla.** El guardado sigue estando en ese ordenador. Y la primera vez hace falta red: por eso el guion del primer día dice que el maestro abre el juego una vez en cada ordenador antes de la sesión.

El prototipo lleva ya este mecanismo, para probarlo pronto y porque un ordenador que se reinicia a mitad del piloto tiene que poder volver a abrir sin red.

---

## 11. El alumno robot y la pirámide de pruebas

De abajo arriba. Cuanto más abajo, más pruebas hay y más rápido se ejecutan.

| Nivel | Qué se prueba | Cómo | Hoy |
|---|---|---|---|
| 1. Piezas sueltas | Economía, motor, código del barrio, guardado, cambios de versión | `node --test` | 217 pruebas en unos 14 segundos (211 pasan y 6 son cotas pendientes) |
| 2. Generadores | Las nueve exigencias del apartado 5.4, con miles de semillas | `node --test` | Probado con el ejemplo del anexo A (45 000 cuentas); los de verdad están por escribir |
| 3. Que los datos no se descuadren | El mapa con el currículo; el plano del código con la economía, el mapa y las listas; la lista de archivos; el inventario de arte | `node --test` y `herramientas/comprobar-mapa.js` | El mapa, el plano del código y el inventario de arte, sí |
| 4. Limpieza | Que las reglas no miren el reloj, ni el azar, ni la pantalla; que no se use nada que los navegadores del suelo no entiendan; que el informe no lleve ningún campo fuera de la lista | Búsquedas de texto dentro de `node --test` | Por escribir |
| 5. **El alumno robot** | Jornadas enteras por el hilo de la jornada, con cuentas de verdad | `herramientas/alumno-robot.js` | Hay dos robots parciales (economía y motor) |
| 6. Recorrido por las pantallas | Crear ficha, comprar, responder, inaugurar, cerrar y volver a abrir, en tres tamaños de ventana | Un navegador manejado por programa, donde lo haya | Por hacer |
| 7. Lo que solo se juzga mirando | Las animaciones (galería de momentos), si una frase se entiende, si una cuenta es buena | Pablo y el piloto | — |

**Qué es el alumno robot.** Un programa que juega como un niño al que se le han dicho tres cosas: cuánto tarda por cuenta, cuántas acierta a la primera y qué le gusta hacer. Recibe la cuenta que fabrica el generador, la responde con los gestos de la forma de responder (bien, o con uno de los errores típicos) y sigue. Juega con el reloj de mentira, así que una jornada le dura milésimas. Robots previstos: rápido, medio, lento («Dani»), el que no hace cuentas, el que solo acelera, el que lo falla todo, y el que sigue al pie de la letra el guion de los primeros cinco minutos.

**Las cotas del concepto que el robot convierte en pruebas:**

- Un turno adelanta la obra al menos el doble que esperar ese mismo rato, también a 60 segundos por cuenta y con el 65 % de aciertos. (Ya es prueba en la sección 01.)
- Primer acierto antes del minuto 1 y primera inauguración antes del minuto 2.
- Entre el 55 y el 65 % de la jornada con una tarea delante.
- El robot que lo falla todo va igual que el que mira, nunca peor.
- Nada de lo que hace un robot en doce semanas deja una partida que no se pueda guardar, cargar y pasar a código. (Ya es prueba para el código, y la primera vez que se pasó cazó un fallo de verdad: apartado 8.6.)

**Lo que el robot no sabe,** y por eso no sustituye al piloto: si un niño empieza un turno sin que nadie se lo diga, si se aburre, si entiende una frase.

---

## 12. Qué se registra en el piloto y cómo se descarga

Vale para el prototipo de la entrega 0. El plan de la sesión y lo que se decide con cada número están en la sección 09.

### 12.1 Sin nombres y sin alias

El concepto pide que el prototipo registre los segundos de cada cuenta y los descargue en un archivo. Los documentos de privacidad dicen que las respuestas con sus tiempos no salen del ordenador, y que un alias con resultados es un dato personal en cuanto el maestro sabe de quién es. Para que las dos cosas quepan, **el registro del piloto no lleva alias ni nada que identifique al niño: solo el número de puesto,** del 1 al 10. La hoja de observación del maestro usa ese mismo número y tampoco lleva nombres. Si Pablo apuntara en algún sitio qué niño estaba en cada puesto, el archivo pasaría a ser un dato personal y haría falta el visto bueno de la dirección (apartado 15).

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
3. El maestro recoge los diez archivos con una memoria del centro, o los deja ahí hasta la visita siguiente: el registro sigue además dentro del navegador y se puede volver a descargar abriendo el prototipo.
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
- [ ] `node herramientas/comprobar-mapa.js` dice que el mapa cuadra con el currículo.
- [ ] El plano del código del barrio cuadra con la economía, el mapa y las listas (está dentro de las pruebas).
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
- [ ] En el repositorio no ha entrado ningún archivo de piloto ni ningún informe.

**Antes de llevarlo a clase:**

- [ ] Abierto una vez en cada ordenador de la sala, con el usuario con el que entran los niños.
- [ ] Probado en el ordenador más flojo: la galería de momentos va fluida.
- [ ] Las hojas de papel que tocan están impresas.
- [ ] `PLAN.md` y `BITACORA.md` están al día.

---

## 14. Lo que no encaja y la salida que se ha tomado

**Del concepto:**

1. **El código del barrio no mide 16 a 20 caracteres, sino 48** (apartado 8). El concepto ya avisaba de que su cifra era una estimación sin probar. Salida: se ha programado el plano entero, que es el que respeta las reglas del concepto, y se dan los números de lo que costaría recortar. No se ha recortado nada por cuenta propia. Afecta a las salidas 2 y 3 del apartado 11.1 del concepto.
2. **El concepto dice que el guardado no se especifica hasta saber cómo son los ordenadores; este encargo pide especificarlo.** Salida: se fija lo que vale en las tres salidas (piezas, campos, versiones) y se deja sin fijar cómo viaja la partida.
3. **El registro del piloto con los segundos de cada cuenta choca con la regla de que las respuestas con sus tiempos no salen del ordenador.** Salida: el registro del piloto es anónimo, por número de puesto.
4. **«Cerrar equivale a un timbre» y «una jornada cortada se retoma»** no pueden ser verdad a la vez. Salida: la de la sección 01, que ya es programa (apartado 4.2).
5. **La hucha de la fiesta no tiene tope y el concepto pone 9 999 a todos los números.** Con tres jornadas por semana, el robot rápido la lleva a 18 750 (comprobado). Y la chocolatada, que el concepto describe como el estreno de la jornada 12, se puede celebrar una y otra vez en cuanto la hucha vuelve a llenarse: hasta 27 veces en doce semanas con tres jornadas semanales (comprobado con los robots de la sección 01). No se ha tocado la economía: en el código del barrio la hucha se recorta a 9 999 y las fiestas a «tres o más», y se dice. Le toca decidirlo a la sección 01.
6. **Los adornos «se colocan», pero no hay una lista de sitios donde colocarlos,** y tampoco está dicho cuántos colores de toldo hay. Sin una lista cerrada de sitios, la colocación no se puede guardar con tamaño cerrado ni puede viajar. Salida: en el código viajan contados y no colocados; se han supuesto ocho colores.
7. **Los alias son únicos en cada ordenador, no en la clase.** Si los niños rotan, pueden coincidir dos «Lince 7» en el mismo equipo. Salida: son dos fichas distintas con el mismo alias y se distinguen por la figurita; no se ha añadido nada más.
8. **Lo que el piloto tiene que medir pide piezas que el prototipo no tiene** (enunciados escritos, «¿Qué operación es?», el cajón de monedas). Está contado en la sección 09.

**Entre secciones de la especificación** (no son fallos del concepto, pero quien junte las piezas se los va a encontrar):

9. `sim/economia.js` nunca cambia la partida que recibe y devuelve una nueva; `dominio/motor.js` cambia el perfil que recibe. El hilo de la jornada tiene que tratar las dos maneras; lo más sencillo es que le pase al motor una copia.
10. La economía quiere el día como fecha («2027-01-11») y el motor como número de días. `nucleo/reloj.js` da las dos.
11. La economía escribe sus nombres con guion bajo (`chispas_farol`) y el motor todo junto (`enAprendizaje`). No rompe nada; conviene elegir una para lo nuevo. Aquí se ha seguido la de los datos: guion bajo en lo que se guarda.
12. El motor pide a cada generador sus variantes y el mapa no las trae (apartado 5.4).
13. La carpeta `imprimibles/` está en la raíz del juego y el anexo del concepto la ponía dentro de la zona del maestro. Se deja donde está.
14. **Dónde sale cada destreza.** El mapa de destrezas (sección 02) dice que «repartir en cajas, con resto» sale en la Panadería, la Papelería, el Comedor y los botones «Lo calculo yo», no en el Huerto, y que las tablas del 2, el 5 y el 10 no salen en la Papelería. El primer borrador de la sección 09 y del anexo A los ponía allí. Se ha seguido el mapa, que es el archivo único que pide el concepto.
15. **Un título por calle terminada** no dice cuándo está terminada una calle. Se ha supuesto que al celebrar la chocolatada (apartado 7.3).
16. **La nota automática** que pide Pablo choca con la regla del concepto «evidencias, no nota automática». Manda la decisión 10 de Pablo: la sección 06 la diseña entera (apartado 7); aquí solo se fija que la nota propuesta no se guarda nunca y se calcula al mirar, y que lo único que se guarda es lo que decide el maestro (apartado 7.5).

---

## 15. Preguntas para Pablo

1. **Sigue siendo la primera: ¿cómo son los ordenadores?** La página para comprobarlo ya está en `prueba-ordenadores/`. Con lo que has contestado (un usuario por niño), hay que hacerla entrando con un usuario de alumno, y repetirla con ese mismo usuario en un segundo ordenador. Apunta también qué navegador abren.
2. **Si la partida tiene que viajar, ¿qué hay a mano: carpeta de red, Moodle Centros, o un ordenador de maestro con cámara?** Después de este cálculo, el código tecleado queda como último recurso.
3. **¿Aceptarías un código de doce grupos de cuatro como copia de emergencia en papel,** una vez por trimestre? Si prefieres uno más corto, hay que elegir qué se pierde (tabla del apartado 8.7).
4. **¿Quieres que los ajustes de una ficha (letra grande, turnos cortos, modo tranquilo) viajen en el código?** Son dos caracteres más. Se han dejado fuera porque dicen del niño más que una medalla.
5. **Para el piloto: ¿avisas antes a la dirección?** El registro es anónimo, por número de puesto; aun así se recogen archivos de ordenadores del centro.
6. **¿Los adornos se colocan donde el niño quiera o en sitios fijos?** Para guardarlos hace falta una lista de sitios. No es una pregunta técnica, pero la respuesta decide el formato.
7. **¿Cuándo está «terminada» una calle para darle su título:** al celebrar la chocolatada o al tenerlo todo construido? Se ha supuesto lo primero. Las dos se pueden calcular con lo que ya se guarda.

---

## Anexo A. Un generador completo

Es el de «Repartir en cajas y bolsas, con lo que sobra», una de las cinco destrezas del prototipo. Se ha ejecutado en esta sesión en una carpeta de pruebas, junto con el azar del anexo B, con 45 000 cuentas (5 000 semillas por cada uno de los tres escalones y de los tres lugares que le da el mapa en la primera calle: Panadería, Papelería y los botones «Lo calculo yo») y las nueve comprobaciones del apartado 5.4: todas pasan, y la prueba caza los dos fallos que se le metieron a propósito. **No está en la carpeta del juego,** porque el encargo de esta sección no incluye programar el prototipo; quien lo programe puede copiarlo de aquí. El Comedor, que el mapa también le da, es del capítulo 2 y no tiene todavía sus palabras.

```js
// actividades/generadores/division/repartir-en-cajas-con-resto.js
// Generador de «Repartir en cajas y bolsas, con lo que sobra».
// Una destreza, un archivo. No toca la pantalla, ni el reloj, ni el azar del navegador.
import { crearAzar } from '../../../nucleo/azar.js';

export const destreza = 'repartir-en-cajas-con-resto'; // el mismo id que en datos/mapa-destrezas.json
export const version = 1; // sube si cambian los números que salen de una misma semilla

/** Los lugares donde sale, como dice el mapa de destrezas. «mapa» es el botón «Lo calculo yo». */
export const lugares = Object.freeze(['panaderia', 'papeleria', 'mapa']);

/** Qué variantes hay en cada escalón. Las del escalón 3 son las que pide la medalla de oro. */
export const variantes = Object.freeze({
  1: ['exacto'],
  2: ['llenas-y-sobran'],
  3: ['hace-falta-una-mas', 'sale-justo'],
});

/** Los errores que este generador sabe reconocer, con la pista que se da en cada uno. */
export const errores = Object.freeze({
  'cuenta-la-que-no-se-llena': 'Mira la última: ¿está llena del todo?',
  'aun-cabe-otra': 'Con lo que te sobra todavía llenas otra.',
  'se-deja-a-alguien-fuera': 'Cuenta cuántos caben así. ¿Están todos?',
  'una-de-mas': 'Cuenta cuántos caben con una menos.',
});

// Las palabras de cada lugar, con su concordancia escrita (cuántos o cuántas, llenas o llenos).
// La pregunta va completa, para que un reparto con resto no tenga dos lecturas.
const ESCENAS = Object.freeze({
  panaderia: { cosas: 'molletes', cuantasCosas: 'Cuántos', grupos: 'bolsas', cuantosGrupos: 'Cuántas', llenos: 'llenas', verbo: 'puedes vender' },
  papeleria: { cosas: 'lápices', cuantasCosas: 'Cuántos', grupos: 'cajas', cuantosGrupos: 'Cuántas', llenos: 'llenas', verbo: 'puedes vender' },
  mapa: { cosas: 'azulejos', cuantasCosas: 'Cuántos', grupos: 'cajas', cuantosGrupos: 'Cuántas', llenos: 'llenas', verbo: 'puedes llevar a la obra' },
});
const NECESIDADES = Object.freeze({
  papeleria: { quienes: 'alumnos', cosas: 'lápices', cuantasCosas: 'cuántos', grupos: 'cajas', cuantosGrupos: 'Cuántas', para: 'para que todos tengan lápiz' },
  panaderia: { quienes: 'alumnos', cosas: 'molletes', cuantasCosas: 'cuántos', grupos: 'bolsas', cuantosGrupos: 'Cuántas', para: 'para que todos tengan mollete' },
  mapa: { quienes: 'alumnos', cosas: 'asientos', cuantasCosas: 'cuántos', grupos: 'bancos', cuantosGrupos: 'Cuántos', para: 'para que nadie se quede de pie' },
});

/**
 * Fabrica una cuenta.
 *   semilla    número entero: con la misma semilla sale la misma cuenta
 *   escalon    1, 2 o 3
 *   variante   una de las de «variantes[escalon]»; si no se dice, se sortea
 *   lugar      uno de «lugares»: solo cambia las palabras
 *   sinContar  true si el dibujo no debe dejar contar la respuesta de uno en uno
 */
export function generar({ semilla, escalon, variante = null, lugar = 'panaderia', sinContar = false }) {
  if (!variantes[escalon]) throw new RangeError(`Escalón desconocido: ${escalon}`);
  if (!lugares.includes(lugar)) throw new RangeError(`Esta destreza no sale en «${lugar}»`);
  const azar = crearAzar(semilla);
  const v = variante ?? azar.elegir(variantes[escalon]);
  if (!variantes[escalon].includes(v)) throw new RangeError(`La variante «${v}» no es del escalón ${escalon}`);
  const base = { id: `${destreza}:${escalon}:${v}:${semilla}`, destreza, version, escalon, variante: v, semilla, lugar };
  return escalon === 3 ? cuantasHacenFalta(base, azar) : llenasYSobran(base, azar, sinContar);
}

// Escalones 1 y 2: «30 molletes en bolsas de 4».
function llenasYSobran(base, azar, sinContar) {
  const e = ESCENAS[base.lugar];
  const cabe = azar.elegir([2, 3, 4, 5, 6, 10]); // lo que cabe en cada bolsa
  const llenas = azar.entero(2, 9);
  const sobran = base.escalon === 1 ? 0 : azar.entero(1, cabe - 1);
  const total = llenas * cabe + sobran;
  const dibujo = { tipo: 'bandejas', nombre: e.grupos, cabe, hay: total, contables: !sinContar };
  const situacion = [`${total} ${e.cosas} en ${e.grupos} de ${cabe}.`];
  if (base.escalon === 1) {
    return {
      ...base,
      texto: { situacion, pregunta: `¿${e.cuantosGrupos} ${e.grupos} ${e.llenos} salen?` },
      dibujo,
      responder: { forma: 'marcar-dibujo', casillas: [{ id: 'llenas', unidad: e.grupos }] },
      solucion: { llenas },
      comprobacion: `${llenas} × ${cabe} = ${total}`,
      errores: [],
      pista: `Llena ${e.grupos} de ${cabe} hasta que no quede nada.`,
      masPequeno: { texto: `Ya has llenado ${llenas - 1}. ¿${e.cuantasCosas} ${e.cosas} quedan por meter?`, solucion: { quedan: cabe } },
    };
  }
  return {
    ...base,
    texto: { situacion, pregunta: `¿${e.cuantosGrupos} ${e.grupos} ${e.llenos} ${e.verbo}? ¿${e.cuantasCosas} ${e.cosas} sobran?` },
    dibujo,
    responder: { forma: 'marcar-dibujo', casillas: [{ id: 'llenas', unidad: e.grupos }, { id: 'sobran', unidad: e.cosas }] },
    solucion: { llenas, sobran },
    comprobacion: `${llenas} × ${cabe} + ${sobran} = ${total}`,
    errores: [
      { respuesta: { llenas: llenas + 1, sobran: 0 }, codigo: 'cuenta-la-que-no-se-llena' },
      { respuesta: { llenas: llenas - 1, sobran: sobran + cabe }, codigo: 'aun-cabe-otra' },
    ],
    pista: `Llena ${e.grupos} de ${cabe} hasta que no llegue para otra.`,
    masPequeno: { texto: `Con ${llenas} ${e.grupos} ${e.llenos} llevas ${llenas * cabe}. ¿${e.cuantasCosas} faltan hasta ${total}?`, solucion: { faltan: sobran } },
  };
}

// Escalón 3: «25 alumnos y cajas de 12 lápices: ¿cuántas hacen falta para que todos tengan?».
function cuantasHacenFalta(base, azar) {
  const n = NECESIDADES[base.lugar];
  const cabe = azar.elegir([4, 5, 6, 8, 10, 12, 20]);
  const llenas = azar.entero(2, 6);
  const justo = base.variante === 'sale-justo';
  const sueltos = justo ? 0 : azar.entero(1, cabe - 1);
  const total = llenas * cabe + sueltos;
  const hacenFalta = justo ? llenas : llenas + 1;
  const error = justo
    ? { respuesta: { hacenFalta: llenas + 1 }, codigo: 'una-de-mas' }
    : { respuesta: { hacenFalta: llenas }, codigo: 'se-deja-a-alguien-fuera' };
  return {
    ...base,
    texto: {
      situacion: [`${total} ${n.quienes} y ${n.grupos} de ${cabe} ${n.cosas}.`],
      pregunta: `¿${n.cuantosGrupos} ${n.grupos} hacen falta ${n.para}?`,
    },
    dibujo: null, // en el escalón alto no hay dibujo que deje contar
    responder: { forma: 'teclear-numero', casillas: [{ id: 'hacenFalta', unidad: n.grupos }] },
    solucion: { hacenFalta },
    comprobacion: justo
      ? `${llenas} × ${cabe} = ${total}`
      : `${llenas} × ${cabe} = ${llenas * cabe}, que no llega a ${total}; ${llenas + 1} × ${cabe} = ${(llenas + 1) * cabe}, que sí`,
    errores: [error],
    pista: `Prueba con ${llenas} ${n.grupos}: ¿${n.cuantasCosas} ${n.cosas} son? ¿Llega para ${total}?`,
    masPequeno: { texto: `En ${llenas} ${n.grupos} hay ${llenas * cabe} ${n.cosas}. ¿A cuántos ${n.quienes} no les llega?`, solucion: { faltan: sueltos } },
  };
}

/** Si la respuesta dada es uno de los errores conocidos, devuelve su código y su pista. */
export function reconocerError(cuenta, dada) {
  const igual = (a, b) => Object.keys(a).every((k) => a[k] === b[k]);
  const visto = cuenta.errores.find((e) => igual(e.respuesta, dada));
  return visto ? { codigo: visto.codigo, pista: errores[visto.codigo] } : null;
}

/** El ejemplo resuelto de «Enséñame uno», paso a paso, en estilo tradicional y con los números del mapa. */
export function ejemplo(escalon) {
  if (escalon === 3) {
    return {
      texto: { situacion: ['25 alumnos y cajas de 12 lápices.'], pregunta: '¿Cuántas cajas hacen falta para que todos tengan lápiz?' },
      pasos: ['Con 2 cajas hay 2 × 12 = 24 lápices.', '24 no llega para 25: falta 1.', 'Hace falta otra caja: 3 cajas.'],
      solucion: { hacenFalta: 3 },
    };
  }
  if (escalon === 2) {
    return {
      texto: { situacion: ['30 molletes en bolsas de 4.'], pregunta: '¿Cuántas bolsas llenas puedes vender? ¿Cuántos molletes sobran?' },
      pasos: ['30 entre 4 da 7, porque 7 × 4 = 28 y 8 × 4 = 32 ya se pasa.', 'De 28 a 30 van 2: sobran 2 molletes.', 'Compruebo: 7 × 4 + 2 = 30.'],
      solucion: { llenas: 7, sobran: 2 },
    };
  }
  return {
    texto: { situacion: ['24 molletes en bolsas de 6.'], pregunta: '¿Cuántas bolsas llenas salen?' },
    pasos: ['24 entre 6 da 4, porque 4 × 6 = 24.', 'No sobra ninguno: 4 bolsas llenas.'],
    solucion: { llenas: 4 },
  };
}
```

Cuatro cuentas que salen de él (comprobado):

- Escalón 1, «Lo calculo yo», semilla 3: «10 azulejos en cajas de 2. ¿Cuántas cajas llenas salen?» Solución: 5. Si se equivoca, el problema más pequeño es «Ya has llenado 4. ¿Cuántos azulejos quedan por meter?».
- Escalón 2, Panadería, semilla 839201: «11 molletes en bolsas de 4. ¿Cuántas bolsas llenas puedes vender? ¿Cuántos molletes sobran?» Solución: 2 y 3. Errores reconocidos: «3 y 0» y «1 y 7». El problema más pequeño: «Con 2 bolsas llenas llevas 8. ¿Cuántos faltan hasta 11?».
- Escalón 3, Papelería, semilla 7: «27 alumnos y cajas de 4 lápices. ¿Cuántas cajas hacen falta para que todos tengan lápiz?» Solución: 7. Error reconocido: 6, «se deja a alguien fuera».
- Escalón 3, «Lo calculo yo», semilla 11: «40 alumnos y bancos de 8 asientos. ¿Cuántos bancos hacen falta para que nadie se quede de pie?» Solución: 5 (sale justo). Error reconocido: 6, «una de más». Aquí se ve la concordancia: «cuántos bancos», no «cuántas».

Qué errores son de verdad los dos más frecuentes en cada destreza es un **supuesto**: aquí se han puesto los que se pueden calcular. El piloto dirá cuáles salen.

## Anexo B. El azar con semilla

Es el que usa el generador del anexo A (ejecutado con él en esta sesión). Iría en `nucleo/azar.js`.

```js
// Azar con número de partida: con la misma semilla salen siempre los mismos números.
export function crearAzar(semilla) {
  let a = semilla >>> 0;
  const siguiente = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    siguiente, // un número entre 0 y 1
    entero: (desde, hasta) => desde + Math.floor(siguiente() * (hasta - desde + 1)), // los dos incluidos
    elegir: (lista) => lista[Math.floor(siguiente() * lista.length)],
  };
}
```

## Anexo C. Para repetir lo comprobado

```
node --test apps/matemopolis/pruebas/codigo-barrio.test.js     las 56 pruebas del código del barrio (unos dos segundos)
cd apps/matemopolis && node --test                             todas las pruebas de la carpeta: 217, en unos 14 segundos
node apps/matemopolis/herramientas/comprobar-mapa.js           el mapa de destrezas contra el currículo
```

Qué comprueba cada grupo de las 56:

| Grupo | Pruebas | Qué asegura |
|---|---|---|
| 1. El alfabeto | 6 | 23 signos, primo, sin vocales, sin dos del mismo grupo de parecidos, y cada parecido de fuera se entiende como el de dentro |
| 2. El plano | 12 | El tamaño (203,1 bits, 48 caracteres), el reparto por bloques, lo que cabe en 20 caracteres, lo que costaría con 32 signos, y que las 20 obras, las 24 destrezas, las 14 medallas y las listas cerradas son las de los datos del juego |
| 3. Ida y vuelta | 7 | 5 000 barrios al azar vuelven iguales; dos barrios distintos no dan el mismo código; el código de una semana no se parece al de la anterior; se niega a codificar lo que no cuadra, también una franja que señala una obra terminada |
| 4. El control | 8 | La tabla del apartado 8.5 |
| 5. Lo que el niño teclea | 12 | Minúsculas, espacios, letras parecidas y los siete motivos de rechazo, sin que el programa se rompa nunca |
| 6. El puente con la partida | 11 | Una partida jugada con las reglas de verdad vuelve igual, sirve para seguir jugando, lo que no cabe se dice, la franja sigue a la obra que recibe las chispas, y 480 partidas de los cinco robots de la sección 01 van y vuelven con el mismo código |

Las demás cifras de este documento (las 10 800 partidas de robot, el millón de códigos al azar, los tamaños de partida y de perfil, el QR, la tabla del apartado 8.7, el reloj del apartado 4.2 y el generador del anexo A con sus 45 000 cuentas) se han calculado en la segunda pasada con programas de un solo uso que llaman a estos mismos módulos y a los dos alumnos robot de las secciones 01 y 04. No se han guardado en el repositorio porque no eran parte del encargo; cada uno son unas decenas de líneas y se pueden rehacer con lo que dice cada apartado.
