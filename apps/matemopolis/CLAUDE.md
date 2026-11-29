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
tras un corte, final), `pantalla-datos.js` (la puerta del maestro: `#datos`), `guardado.js`,
`pestana-unica.js`, `que-hacer.js` (¿ofrece el juego algo que hacer ahora?), `textos.js`.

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
  (`recien_ofrecido`). Sin cuentas casi nunca hay nada que pulsar: la fila 6 compara lo quieto
  *teniendo algo que hacer*, no lo quieto a secas.
- **Los ajustes del piloto** (`datos/prototipo.json`, `destrezas.ajustes_del_piloto`): lo que el
  hilo le pide a un generador en un escalón (saco cerrado en el reparto del escalón 2; sin 7, 8,
  9 ni docena en los escalones 3). Los generadores, sin esas opciones, fabrican lo de su ficha.
- **Las dos marcas del maestro** (por ordenador, en la pantalla de datos): «hace el cajón de
  monedas» y «"Terminar" no descarga». El pie de la entrada las enseña. «Borrar del todo» no las quita.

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
  pasa además por el cajón de monedas (`--puesto=3 --monedas`). Recorre la sesión entera, pasa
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
- Los ejemplos del mapa de destrezas escriben la división con «÷» y los de sumar «de cabeza»
  van en columna («me llevo una»): son del mapa, de solo lectura.
- El problema pequeño del reparto del escalón 2 dice las bolsas llenas (viene del anexo A de la
  sección 08), y las cuentas del reparto y de filas del escalón 2 no tienen dueño ni motivo.
- En la hora del piloto casi nadie pasará del escalón 1 de sumar y restar (las cinco cuentas de
  la primera ronda son fijas y no mueven el escalón).
- La hoja de observación (apartado 9.3 del plan) no tiene sitio para copiar los números de la
  pantalla de datos, ni fila de «teclado o ratón», ni de qué puestos hacen el cajón de monedas.
- El dibujo del error se ve pequeño a 1024 × 600 (el teclado de números ocupa media pantalla).
  Por eso, debajo del dibujo el teclado va en dos filas (1 a 5 y 6 a 0) y al lado en tres.
- Lo que dejó la tercera ronda para Pablo (`PLAN.md`, apartado 6 quater): el rato sin cuentas casi
  vacío, no hay forma de acortar la sesión, el escalón 2 de las tablas del 3, 4 y 6 sube de golpe,
  el repuesto de la primera cuenta depende de la tienda, los dos estilos de sumar y restar, y los
  ejemplos de «Enséñame uno» que hablan de la Panadería también en la Papelería.
- Lo que dejó la cuarta ronda para Pablo (`PLAN.md`, apartado 6 quinquies): el rato final sin
  cuentas no tiene premio para quien llega con la parte B comprada, el botón del timbre en el rato
  final, las teclas F2 y F4 en los portátiles, la pista y el problema pequeño de «6 estantes con 8»
  que van por caminos distintos, y el problema pequeño de dos grupos que se acierta copiando.
- Un doble clic no debe deshacer lo que hace (los niños de 8 años hacen doble clic en todo):
  `marcar-dibujo.js` no hace caso del segundo clic (`ev.detail >= 2`) y «Enséñame uno» solo abre.
