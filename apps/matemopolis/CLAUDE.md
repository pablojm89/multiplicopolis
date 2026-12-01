# Matemópolis: el cole y su barrio

Juego web de gestión (un colegio y su barrio) para las matemáticas de 3.º y 4.º de Primaria.
Ahora se construye la **entrega 0**: un prototipo de cajas grises, sin dibujos, que diez alumnos
probarán una hora. El plan, con sus 21 tareas, es `diseno/09-entrega-0-prototipo.md`.
Decisiones en `PLAN.md`; lo hablado con Pablo, en `BITACORA.md`.

## Mapa del código

| Carpeta | Qué hay | Se queda o se tira |
|---|---|---|
| `diseno/` | Concepto y especificación (00 a 09) y maquetas. **Solo lectura** al programar | Se queda |
| `datos/` | `economia.json` (precios y duraciones), `mapa-destrezas.json`, `textos-calle-1.json` y `prototipo.json` (la hora del piloto, fase a fase) | Se queda |
| `sim/economia.js` | Las reglas del juego, ya probadas. No se escriben otras | Se queda |
| `sim/jornada.js` | El hilo de la jornada: la única puerta por la que juegan la pantalla y los robots (`aplicar`, `vista`, `retomar`) | Se queda |
| `nucleo/` | `reloj.js`, `azar.js` (el reloj y el azar se pasan desde fuera) y `registro.js` (lo que el piloto mide solo) | Se queda |
| `actividades/` | `generadores/` (una destreza, un archivo), `respuestas/` (teclear un número, marcar en un dibujo) y `visuales/bandejas.js` | Se queda |
| `prototipo/` | Las pantallas: `index.html` + `ui/` (el juego), `puertas.html`, `enunciados.html` y `monedas.html` + `medida/` (las piezas de medida), `sw.js` (jugar sin internet) | **Se tira entera** |
| `herramientas/` | `robot-prototipo.js` (juega la sesión en milésimas), `analizar-piloto.js` (lee los archivos del piloto), `lista-de-archivos.js` (pone al día `sw.js`) | Se queda |
| `pruebas/` | `node --test` | Se queda |

En `prototipo/ui/`: `arranque.js` (carga, guarda, elige pantalla y lleva a las piezas de medida),
`pantalla-mapa.js`, `pantalla-tarea.js`, `laminas.js` (inauguración, timbres, entradas, vuelta
tras un corte, final), `pantalla-datos.js` (la puerta del maestro: `#datos`), `pantalla-saltar.js`
(la otra puerta del maestro: `#saltar`), `guardado.js`, `pestana-unica.js`, `que-hacer.js`
(¿ofrece el juego algo que hacer ahora?), `textos.js`.

**Con dibujos:** `prototipo/?dibujos` juega el mismo prototipo vestido con el arte aprobado de `arte/` (`ui/con-dibujos.js` decide y conserva `?dibujos` entre páginas; `ui/dibujos.js` y `ui/dibujos.css`, solo con él). Marca `dibujos: true` en la cabecera, también si se sigue con `?dibujos` una partida empezada sin ellos, y no se desmarca (analizar-piloto.js aparta esas sesiones y `#datos` lo dice). Ni el arte ni `ui/dibujos.js`/`.css` entran en `sw.js` (`aparte` en `lista-de-archivos.js`): sin red se juega sin dibujos o con sus huecos. Se prueba con `jugar.js --dibujos` (y `--sin-arte`) en un árbol con `arte/*.webp`.

## Lo que hay que saber antes de tocar el hilo o las pantallas

- **El reloj de cada fase arranca con el «Seguir» de su lámina** (acción `empezar-fase`): la
  campana de la parte B y del rato final, y los cinco minutos de las puertas. Mientras se lee la
  lámina solo se puede recoger la caja de la noche. Quien juegue por el hilo (pruebas, robots)
  tiene que mandar `empezar-fase` tras entrar en `parte-b`, `puertas` y `rato-final`.
- **Por dónde se empieza una tarea** (`llego_por`): `bocadillo`, `panel`, `tecla` (el número del
  lugar: 1, 2, 3; la ronda, 4) y `lo-siguiente` (pulsar la línea de la lista). La fila 3 del
  piloto cuenta los turnos y las rondas por cualquier vía (`turnos_y_rondas`; la gestión no): la
  misma línea de la lista con el ratón es `lo-siguiente` y con su tecla es `tecla`. El reparto por
  vía sale al lado, como dato. Se apunta además con qué se pulsó (`con`: teclado o ratón).
- **«Quieto» dice si había algo que hacer desde hacía veinte segundos o más** (`con_algo_que_hacer`,
  `prototipo/ui/quieto.js`); el rato de reaccionar a algo recién salido va aparte
  (`recien_ofrecido`). Sin cuentas hay menos que pulsar: la fila 6 compara lo quieto
  *teniendo algo que hacer*, no lo quieto a secas.
- **El rato final** (decisiones 4 y 5 de Pablo, 30-11; `datos/prototipo.json`, `rato_final`): sin
  cuentas, cada caja de tienda es la de UN cliente de un turno medio (10, 10, 10, 10 y 5, dos
  turnos), y cajas y luces del farol se turnan: algo nuevo cada 22-23 s (sin obra en marcha, la
  primera luz no se gasta y lo primero es la caja del s 45). Quien llega con todo lo de las
  partes A y B abierto (mirado tras la noche: lo que ella termina cuenta) recibe la llave corta
  (el Aula nueva: su rato se abre en el paso 4 del calendario; la caja del mapa es
  `solo_con_llave`). En el rato final no hay «Tocar el timbre ya» (`puede.timbre` solo en la
  parte B); con cuentas, la campana espera a que acabe la tarea abierta (unos 9 min, no 8). Lo vigilan `pruebas/rato-final.test.js` y
  `pruebas/decisiones-rato-final-y-saltar.test.js`.
- **Los ajustes del piloto** (`datos/prototipo.json`, `destrezas.ajustes_del_piloto`): lo que el
  hilo le pide a un generador en un escalón (saco cerrado en el reparto del escalón 2; sin 7, 8,
  9 ni docena en los escalones 3; y, decisión 7 de Pablo, sin 7, 8 ni 9 en el escalón 2 de las
  tablas del 3, el 4 y el 6, `sinFactores`, también en la ronda). Los generadores, sin esas
  opciones, fabrican lo de su ficha.
- **Pista y problema pequeño van por un solo camino** (decisión 8 de Pablo, 30-11): la pista de
  siempre y las de los errores, que salen a la vez que el problema pequeño, cuentan de lo mismo
  en lo mismo («Empieza por 5 estantes de 8 y luego uno más»; en la ronda, «y suma una más»).
  En una tienda no se nombra la operación. «Enséñame uno» de las tablas del 3, 4 y 6 (escalón 2)
  va por ese mismo camino. Lo vigila `pruebas/decisiones-generadores.test.js`,
  que también vigila las decisiones 7 y 10 («Enséñame uno» de sumar y restar, de cabeza).
- **Las dos marcas del maestro** (por ordenador, en la pantalla de datos): «hace el cajón de
  monedas» y «"Terminar" no descarga». El pie de la entrada las enseña. «Borrar del todo» no las quita.
- **La hoja de observación del piloto** se imprime de `imprimibles/hoja-de-observacion-del-piloto.html`
  (apartado 9.3 del plan; dos hojas: la 1 en clase, la 2 para copiar `#datos` si falta un archivo;
  se comprueba con `node imprimibles/comprobar-hojas.js --a4`). Copia los
  rótulos de la pantalla de datos tal cual, con el número de su bloque: si cambias un rótulo o un
  bloque de `pantalla-datos.js`, cámbialo también en la hoja y en el apartado 9.3.

## Cómo se prueba

- **«En verde» son dos cosas:** las pruebas y las pasadas de `jugar.js` (abajo). Varias cosas de
  pantalla (la puerta del maestro, «Léelo con calma», la cuenta de antes, el cajón de monedas, lo
  quieto en el navegador) solo las caza `jugar.js`.
- **Las pruebas** (desde esta carpeta): `node --test 'pruebas/*.test.js'` (un proceso por archivo).
  `node --test pruebas/` también vale: con Node 22 abre `pruebas/index.js`, que las carga todas
  en un solo proceso.
- **El robot:** `node herramientas/robot-prototipo.js` (200 partidas por robot, con semilla).
- **En un navegador de verdad** (Playwright y Chromium instalados; servidor: `node .claude/serve.js`):
  `node prototipo/herramientas/jugar.js --camino=raton --capturas=/ruta/fuera/del/repo`
  y `--camino=teclado --ancho=1024 --alto=600 --puesto=4 --sin-descarga`; con `--monedas`
  pasa además por el cajón de monedas (`--puesto=3 --monedas`); con `--saltar=parte-b` (o `puertas`,
  o `rato-final`) el maestro usa `#saltar` a mitad de esa fase; con `--escala=2`, capturas a doble
  tamaño (las de `prototipo/capturas/` salen de una pasada con ratón en el puesto 7). Recorre la sesión entera, pasa
  por las puertas y los enunciados y da pega si ve relleno o si el archivo no trae puertas y enunciados.
  Al final dice cuánto mide lo más pequeño que se pulsa, contra los 64 píxeles de la tarea 11.
- **Después de tocar cualquier archivo del juego:** `node herramientas/lista-de-archivos.js`
  (si no, los ordenadores que ya tienen su copia sin internet siguen con la vieja).
- Se abre en `http://localhost:4321/apps/matemopolis/prototipo/`.

## Reglas de la casa

- Sin build ni dependencias: módulos ES. Identificadores, comentarios y textos en español.
- Textos para niños de 8 años: doce palabras por frase como mucho (seis en un botón).
- Ningún precio, paga ni duración fuera de `datos/economia.json`.
- Ni la hora del ordenador ni azar sin semilla dentro de las reglas (`pruebas/limpieza.test.js`).
- Ningún dato personal: el prototipo solo pide un número de puesto.

## Datos

- `localStorage`, prefijo `matemopolis-p0-`: `sesion` (la partida de ahora, con su registro),
  `anterior` (la apartada con «Empezar otra») y las dos marcas del maestro, `monedas` y
  `sin-descarga`. «Borrar del todo» (pantalla de datos; pide teclear «BORRAR») quita las dos
  sesiones y deja las marcas, que son ajustes del ordenador.
- La pantalla de datos se abre SOLO con `#datos` al final de la dirección, también en un
  ordenador sin partida (solo con las dos marcas). Ninguna pantalla del niño lleva a ella: ni
  «Guardado», ni la entrada, ni la lámina de la vuelta tras un corte (lo vigila
  `pruebas/pantallas-prototipo.test.js`). Cambiar una marca pide teclear CAMBIAR.
- **`#saltar`** (decisión 6 de Pablo, 30-11) es la otra puerta del maestro, para cuando falta
  tiempo: abre `pantalla-saltar.js` y, tecleando SALTAR, el niño pasa directo a los tres
  enunciados (sin el cajón de monedas). Vale desde la parte A, la parte B, las puertas, el rato
  final y el cajón; escrita en una pieza de medida, lleva al juego sin contar un corte. Lo de la
  fase que se deja queda guardado (una tarea a medias se cierra sin cobrar) y se apunta el suceso
  `salto` (`desde`, `quedaban_seg`, `con_tarea`): lo enseñan la pantalla de datos (bloque «El
  registro») y `analizar-piloto.js` (en sus avisos; quien salta desde la parte A entra en la
  tabla con sus enunciados, no se descarta como sesión fantasma). Ninguna pantalla del niño lleva a ella.
- El archivo del piloto: `matemopolis-piloto-P07-AAAA-MM-DD-xxxxxx.json` (puesto, fecha e
  identificador de sesión al azar). Es un dato seudonimizado: no va al repositorio.

## Problemas conocidos / pendientes

Para decidir con Pablo (están contados en `PLAN.md`, apartado 6 ter):

- A 1024 × 600 lo que se pulsa mide 48 px (4 rem de 12 px), no los 64 del criterio de la tarea 11.
  Subirlo pide recolocar casi todas las pantallas: se decide mirando los portátiles del piloto.
  `jugar.js` lo mide y lo dice en su última línea.
- La sesión no cabe en la hora del guion para el alumno lento, y la parte A no llega a la
  cancela con su tope de 7 minutos (preguntas 2 y 8 del plan).
- En la ronda de obra, a quien tarda un minuto por cuenta un minuto de tarea le adelanta justo
  el doble, y menos si falla (es de `datos/economia.json`, que aquí no se toca).
- Los ejemplos del mapa de destrezas escriben la división con «÷» (son del mapa). Los de sumar
  y restar ya van de cabeza (decisión 10): el mapa solo trae su enunciado y su última línea.
- El problema pequeño del reparto del escalón 2 dice las bolsas llenas (viene del anexo A de la
  sección 08), y las cuentas del reparto y de filas del escalón 2 no tienen dueño ni motivo.
- En la hora del piloto casi nadie pasará del escalón 1 de sumar y restar (las cinco cuentas de
  la primera ronda son fijas y no mueven el escalón).
- El dibujo del error se ve pequeño a 1024 × 600 (el teclado de números ocupa media pantalla).
  Por eso, debajo del dibujo el teclado va en dos filas (1 a 5 y 6 a 0) y al lado en tres.
- Lo que dejó la tercera ronda para Pablo (`PLAN.md`, apartado 6 quater; el rato sin cuentas casi
  vacío, la forma de acortar la sesión, el escalón 2 de las tablas del 3, 4 y 6 y los dos estilos
  de sumar y restar ya están hechos, decisiones 4, 6, 7 y 10): el repuesto de la primera cuenta
  depende de la tienda (aceptado, decisión 11) y los ejemplos de «Enséñame uno» que hablan de la
  Panadería también en la Papelería.
- Lo que dejó la cuarta ronda para Pablo (`PLAN.md`, apartado 6 quinquies; el premio del rato
  final, el botón del timbre y la pista de «6 estantes con 8» ya están hechos, decisiones 4, 5 y
  8): las teclas F2 y F4 en los portátiles, y el problema pequeño de dos grupos que se acierta
  copiando (aceptado en el escalón 1, decisión 9).
- **La llave corta no es corta de verdad.** Es el Aula (la obra más corta del catálogo que el
  prototipo no usaba; las demás pasan de una hora) y tarda casi lo mismo que la pista: sin cuentas
  solo se termina si el niño llega con 40 ladrillos o más (la compra nada más empezar: cuesta 100
  y la noche da 60) y con 5 luces o más en el farol. Jugando en Chromium se llegó con 30: no se
  termina. Una obra que quepa en el rato es cosa de `datos/economia.json`, que aquí no se toca:
  es de Pablo. Los robots nunca llegan con todo abierto: solo `jugar.js` y el piloto lo miden.
- Un doble clic no debe deshacer lo que hace (los niños de 8 años hacen doble clic en todo):
  `marcar-dibujo.js` no hace caso del segundo clic (`ev.detail >= 2`) y «Enséñame uno» solo abre.
