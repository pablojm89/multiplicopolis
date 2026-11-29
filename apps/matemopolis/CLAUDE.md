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
`pestana-unica.js`, `textos.js`.

## Cómo se prueba

- **Las pruebas** (desde esta carpeta): `node --test 'pruebas/*.test.js'`.
  Ojo: `node --test pruebas/` no funciona con Node 22 (toma la carpeta por un módulo).
- **El robot:** `node herramientas/robot-prototipo.js` (200 partidas por robot, con semilla).
- **En un navegador de verdad** (Playwright y Chromium instalados; servidor: `node .claude/serve.js`):
  `node prototipo/herramientas/jugar.js --camino=raton --capturas=/ruta/fuera/del/repo`
  y `--camino=teclado --ancho=1024 --alto=600 --puesto=4`. Recorre la sesión entera, pasa por
  las tres páginas de medida y da pega si ve relleno o si el archivo no trae puertas y enunciados.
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
  `anterior` (la apartada con «Empezar otra») y `monedas` (la marca del maestro para el cajón).
  «Borrar del todo» (pantalla de datos) quita las tres.
- El archivo del piloto: `matemopolis-piloto-P07-AAAA-MM-DD-xxxxxx.json` (puesto, fecha e
  identificador de sesión al azar). Es un dato seudonimizado: no va al repositorio.

## Problemas conocidos / pendientes

- A 1024 × 600 lo que se pulsa mide 48 px (4 rem de 12 px), no los 64 del criterio de la tarea 11:
  hay que decidirlo mirando los ordenadores del piloto.
- La sesión no cabe en la hora del guion para el alumno lento, y la parte A no llega a la
  cancela con su tope de 7 minutos (preguntas 2 y 8 del plan).
- Los escalones 1 y 2 de repartir se aciertan llenando hasta vaciar el montón (ficha 3.15 contra
  apartado 4.1: el saco cerrado).
- La campana de la parte B y la del rato final corren mientras se lee la lámina de entrada.
