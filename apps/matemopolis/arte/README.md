# Matemópolis · La zona de arte

**Resumen.** Esta carpeta es el sitio donde se le pasa trabajo al creador de imágenes de ChatGPT y donde vuelve hecho. Funciona como la de La Lupa, con un encargo por lote: el catálogo (`datos/arte.json`) dice qué imágenes hacen falta, un programa escribe el encargo con un texto completo por imagen, ChatGPT las dibuja, otro programa las comprueba y las integra, y Pablo decide viéndolas desde el móvil. El **lote 0** (16 imágenes para elegir estilo y tono) está escrito y **se puede lanzar en cuanto Claude suba el encargo a GitHub**: entonces el texto del issue sale completo, con el repositorio, la rama y el commit, y Pablo no tiene que rellenar nada. Las 48 imágenes de la primera calle (las 47 de la tabla del concepto y una hoja más con los otros cinco arreglos del cole) están descritas y esperan a que el lote 0 decida el estilo. Los programas se han probado de principio a fin con entregas de mentira; **todavía no existe ninguna imagen real** del juego.

«Comprobado» significa ejecutado en la sesión en que se escribió esta página (29-11-2026). «(supuesto)» significa sin probar con imágenes de verdad.

---

## 1. Qué se encarga y qué no

Se encargan los edificios, las láminas, los personajes, las figuritas, los fondos de mostrador, el cartel de la portada y el icono. **No se encarga nada exacto:** monedas, relojes, balanzas, cuadrículas, gráficos, bandejas, iconos de la pantalla y todos los textos los dibuja el juego por programa. Si una imagen necesita un rótulo o un reloj, va en blanco. El detalle está en `GUIA-DE-ESTILO.md`.

---

## 2. El circuito completo

| Paso | Quién | Qué hace | Dónde queda |
|---|---|---|---|
| 1. Catálogo | Claude | Añade cada imagen al catálogo: nombre, lote, tipo, tamaño, fondo, descripción, dónde se usa y estado | `datos/arte.json` |
| 2. Encargo del lote | Claude | Ejecuta `python3 herramientas/encargo_arte.py <lote>`. El programa monta el texto completo de cada imagen y escribe el encargo y el texto del issue | `arte/lote-<n>/ENCARGO.md` y `arte/lote-<n>/ISSUE.md` |
| 3. Lanzar | Claude; Pablo solo lo revisa | Claude sube el encargo a GitHub y ejecuta `encargo_arte.py --subido <lote>`, que escribe en `ISSUE.md` el repositorio, la rama y el commit. Sube ese cambio y crea el issue (o le da a Pablo el título y el cuerpo ya completos, para pegarlos tal cual). Después lo apunta con `encargo_arte.py --lanzado <lote> <n.º de issue>` | Un issue por lote |
| 4. Generar | ChatGPT | Lee el encargo y dibuja las imágenes en el orden indicado, cada una con su texto, copiado tal cual | — |
| 5. Entrega | ChatGPT (o Pablo, a mano) | Deja los PNG con su nombre exacto y un `MANIFIESTO.json` | `arte/entrega/`, en la rama `gpt/matemopolis-lote-<n>` del repositorio que nombra el issue |
| 6. Integración | Claude | Saca los PNG de esa rama sin fusionarla, los copia a `arte/entrega/` y ejecuta `python3 herramientas/integrar_arte.py --borrar`. El programa comprueba, convierte a `.webp` y apunta los avisos | `arte/<id>.webp` (las muestras del lote 0, en `arte/lote-0/`) |
| 7. Revisión | Pablo, desde el móvil | Mira las imágenes en `arte/revision.html` o en las capturas que le enseña Claude, y decide una a una. En el lote 0, además, con tres o cuatro alumnos y la hoja `arte/lote-0/REVISION.md` | Sus veredictos, en el issue o dictados a Claude |
| 8. Correcciones | Claude y ChatGPT | Claude apunta cada veredicto con `integrar_arte.py --veredicto …`. Lo que hay que editar o repetir vuelve a salir solo en el encargo, con un recuadro propio que ya lleva la nota de Pablo; ChatGPT lo rehace y se vuelve al paso 5 | `datos/arte.json`, `ENCARGO.md` y, para editar, `arte/referencias/para-editar/` |
| 9. Cierre | Claude | Cuando todo está aprobado o descartado, el lote queda «cerrado». Las imágenes que fijan el estilo se guardan en PNG como referencia. Al cerrar el lote 0, además, se fijan el estilo y el tono de todo el juego (`--elegir-estilo` y `--elegir-tono`) | `arte/referencias/aprobadas/` |

Hay dos maneras de hacer los pasos 4 y 5, y el encargo vale para las dos:

- **ChatGPT con acceso al repositorio** (como en La Lupa): lee el encargo, genera y sube a su rama.
- **Pablo, a mano, desde la aplicación de ChatGPT:** abre `ENCARGO.md`, copia el recuadro de una imagen, lo pega, adjunta las imágenes de entrada que nombre el texto, descarga el resultado y le pone el nombre exacto. Después sube los PNG a `arte/entrega/` o se los pasa a Claude en un zip. Sin manifiesto, el integrador avisa («entrega a mano») y sigue.

---

## 3. Quién hace qué

| | Hace | No hace |
|---|---|---|
| **Pablo** | Revisa el issue antes de que salga, mira las imágenes y decide. En el lote 0, se las enseña a tres o cuatro alumnos | No renombra, no convierte y no edita `arte.json` |
| **ChatGPT** | Dibuja y entrega en `arte/entrega/`. Anota sus dudas en el campo `notas` del manifiesto o en el issue | No toca nada fuera de `arte/entrega/`: ni el catálogo, ni los `.webp`, ni los encargos |
| **Claude** | Mantiene el catálogo, genera los encargos, los sube y prepara el issue, integra, mide lo que la imagen necesita (puerta, toldos, solares) y apunta los veredictos | No decide si una imagen gusta. No sube a ningún sitio fotos ni datos de alumnado |

---

## 4. Dónde está cada cosa

```
apps/matemopolis/
├── datos/arte.json              El catálogo: la única lista válida. Estilos, vistas, prohibiciones, lotes y una entrada por imagen
├── arte/
│   ├── README.md                Esta página
│   ├── GUIA-DE-ESTILO.md        Cámara, base con medidas, escala, paleta, estilos candidatos y lo que nunca debe aparecer
│   ├── revision.html            Página para mirar un lote: gris, ola de color, toldos y montaje (arte/revision.html?lote=0)
│   ├── lote-0/
│   │   ├── ENCARGO.md           El encargo del lote, generado: un texto completo por imagen
│   │   ├── ISSUE.md             El texto del issue de GitHub, generado
│   │   ├── REVISION.md          La hoja con la que Pablo y los alumnos eligen
│   │   └── l0-….webp            Las muestras del lote 0, cuando se integren (no se usan en el juego)
│   ├── lote-1/, lote-2/…        Los encargos de los lotes siguientes, cuando se generen
│   ├── entrega/                 Aquí llegan los PNG y el MANIFIESTO.json. Normalmente está vacía
│   ├── referencias/             Lo que se adjunta a los encargos, siempre en PNG
│   │   ├── plantilla-base.png   La base de los edificios, dibujada por programa
│   │   ├── aprobadas/           Imágenes aprobadas que fijan el estilo (aparece con la primera)
│   │   ├── para-editar/         Las entregas que Pablo manda editar, en PNG, para adjuntarlas (se vacía sola)
│   │   └── rechazadas/          Ejemplos de «así no» (aparece con la primera)
│   └── <id>.webp                Las imágenes del juego, integradas
├── herramientas/
│   ├── encargo_arte.py          Catálogo → encargo e issue de un lote
│   └── integrar_arte.py         Entrega → comprobaciones → .webp; y los veredictos
└── pruebas/arte.test.js         Compara el inventario del concepto y las obras de economia.json con el catálogo, vigila los encargos y prueba las dos herramientas
```

---

## 5. Nombres, tamaños, formato y transparencia

- **Nombre:** `<id>.png`, con el `<id>` exacto del catálogo: minúsculas, sin tildes ni eñes, palabras con guiones. Un nombre que no esté en el catálogo no se integra. Las del lote 0 empiezan por `l0-` (estilo 1), `l0e2-` (estilo 2) o `l0e3-` (estilo 3).
- **Rutas:** el encargo y el issue nombran las carpetas tal como están en el repositorio donde se sube el encargo (`apps/matemopolis/arte/...` en multiplicopolis; `arte/...` si el juego está en la raíz de su propio repositorio). La herramienta lo saca de git, así que no hay que cambiarlo a mano si el juego se muda.
- **Formato de entrega:** PNG. En el juego quedan en `.webp`, que pesa mucho menos; la conversión la hace el integrador.
- **Tamaños:** solo tres. Cuadrado de 1024 × 1024 (edificios e icono), apaisado de 1536 × 1024 (láminas, hojas, fondos, el colegio y el cartel de la portada) y vertical de 1024 × 1536 (personajes).
- **Transparencia:** edificios, personajes, hojas y el cartel de la portada van con **fondo transparente de verdad**: sin tablero de cuadros dibujado, sin sombra en el suelo y sin halo. Láminas, fondos de mostrador e icono van opacos y llenan todo el rectángulo.
- **Si ChatGPT no consigue transparencia:** entrega sobre **magenta liso (#FF00FF)** y lo dice en el manifiesto. El integrador quita el magenta y avisa para que se miren los bordes. Un tablero de cuadros dibujado se rechaza.
- **Margen:** el motivo entero, sin tocar ningún borde.
- **Hojas:** hasta seis elementos sueltos, bien separados y de una sola pieza cada uno. El integrador los recorta uno a uno (`<hoja>-1.webp`, `<hoja>-2.webp`…) si encuentra tantos como dice el catálogo. Un trocito suelto y muy pequeño (un llavero que flota, por ejemplo) no se recorta con su figura.

La tabla completa por tipo de imagen está en el apartado 10 de `GUIA-DE-ESTILO.md`.

### El manifiesto

`arte/entrega/MANIFIESTO.json` acompaña a la entrega y lleva la firma SHA-256 de cada archivo, para saber que lo que llega es lo que se generó:

```json
{ "lote": 0, "archivos": [ { "nombre": "l0-panaderia-n1.png", "sha256": "…", "ancho": 1024, "alto": 1024, "notas": "" } ] }
```

En `notas` ChatGPT cuenta lo que le haya costado («va sobre magenta», «el toldo me sale con flecos»). El integrador guarda esa nota junto a la imagen.

---

## 6. Qué comprueba el programa al integrar

Un **rechazo** deja la imagen sin integrar, en `arte/entrega/`. Un **aviso** la integra y lo apunta para que Pablo lo vea al revisarla.

| Comprobación | Si falla |
|---|---|
| El nombre está en el catálogo | Se deja sin tocar y se avisa |
| La imagen ya está encargada (no está «pendiente del estilo») y no está ya aprobada | Rechazo |
| La firma coincide con la del manifiesto | Rechazo |
| Se abre como imagen y mide al menos la mitad de lo pedido | Rechazo |
| Mide lo pedido y tiene su proporción | Aviso |
| Transparentes: tiene canal alfa y las cuatro esquinas transparentes | Rechazo (salvo que venga sobre magenta: se le quita y se avisa) |
| Transparentes: al menos el 15 % es fondo | Rechazo |
| Transparentes: menos del 5 % está a medio transparentar (halo, brillo, sombra) | Aviso |
| Transparentes: el motivo queda a más del 3 % de cada borde | Aviso: puede estar cortado |
| Edificios: la punta delantera de la base cae en su sitio y la base tiene su ancho (con un 2 % y un 3 % de margen) | Aviso |
| Edificios con pareja (el nivel 2 con su nivel 1; la Papelería con la Panadería): las bases coinciden al menos en un 90 % | Aviso |
| Hojas: se distinguen tantos elementos como dice el catálogo | Aviso, y no se recorta |
| Opacas: no tienen zonas transparentes | Aviso, y se ponen sobre blanco |

Los umbrales vienen de lo medido en el arte de La Lupa (investigación de arte, apartado 5.3) y son (supuesto) hasta ver imágenes de Matemópolis.

**Lo que ningún programa ve** y hay que mirar siempre: letras o números colados, que el estilo se parezca al de las demás, que la escala de puertas y ventanas sea la misma y que el personaje sea el mismo en sus tres gestos.

---

## 7. La revisión de Pablo, desde el móvil

`arte/revision.html?lote=<n>` enseña el lote entero en una página que cabe en el móvil:

- las comparaciones del lote, una al lado de otra en el ordenador y una debajo de otra en el móvil (en el lote 0: los tres estilos, los dos tonos, los tres gestos, nivel 1 y nivel 2, y los dos edificios, también uno encima del otro);
- un botón para **ver todo en gris**, otro para reproducir la **ola de color** y otro para el **fundido simple**, que además dicen cuántas imágenes por segundo ha dado el navegador;
- un mando para **girar el color de los toldos** (cuando Claude ha medido su contorno);
- un **montaje a tamaño de ordenador**, con la calle, los dos edificios y un personaje con su bocadillo;
- cada imagen con su estado, los avisos del programa y, si la hay, la corrección pedida.

La página necesita un servidor: en local, `node .claude/serve.js` y `http://localhost:4321/apps/matemopolis/arte/revision.html?lote=0`. Mientras el trabajo esté en una rama y no en la web publicada, Claude le enseña a Pablo la misma página en capturas.

---

## 8. Si una imagen no vale

Pablo dice una de estas cuatro cosas de cada imagen, y Claude la apunta:

| Veredicto | Qué significa | Orden |
|---|---|---|
| **Aprobada** | Vale | `python3 herramientas/integrar_arte.py --veredicto <id> aprobada` (con `--referencia` si además fija el estilo) |
| **Editar** | Vale casi todo: se le devuelve a ChatGPT la misma imagen con «cambia solo esto; conserva lo demás» | `… --veredicto <id> editar "Qué cambiar y qué conservar"` |
| **Repetir** | No vale: se hace de nuevo, desde cero, con la nota | `… --veredicto <id> repetir "Qué falla y qué conservar"` |
| **Descartada** | No se va a usar | `… --veredicto <id> descartada` |

Reglas:

1. «Editar» y «repetir» **piden siempre una nota** con qué cambiar y qué conservar. Sin nota, el programa no lo acepta.
2. La imagen vuelve a salir en el encargo de su lote, en una tabla de «Correcciones pedidas por Pablo», con su nota y su ronda, y con **su propio recuadro, listo para pegar** como los demás:
   - para **editar**, un texto de edición («cambia solo esto: …; conserva exactamente todo lo demás») que pide adjuntar la imagen entregada. El programa la deja en PNG en `arte/referencias/para-editar/<id>.png` y la borra cuando llega la corrección;
   - para **repetir**, el texto de siempre con la corrección añadida al final, porque se dibuja desde cero.
3. **Dos rondas de corrección como mucho.** A la tercera, el programa se niega: toca cambiar el texto del encargo en el catálogo o simplificar la imagen.
4. Lo que es de recorte, margen o fondo lo arregla Claude sin molestar a ChatGPT. **Nunca se le pide al modelo «quita el tablero» o «arregla el borde»:** es otra generación y cambia detalles.
5. Una imagen que se manda repetir se guarda en `arte/referencias/rechazadas/`, para poder enseñarla como ejemplo de «así no».
6. Si lo que falla es el texto del encargo (todas las imágenes de un tipo salen mal), se corrige el catálogo, se ejecuta `encargo_arte.py --recomponer` y se regenera el encargo.

---

## 9. Los estados

**De una imagen** (campo `estado` del catálogo):

| Estado | Qué significa |
|---|---|
| `pendiente-del-estilo` | Descrita, pero sin texto de encargo: espera a que el lote 0 decida el estilo |
| `lista-para-encargar` | Con el texto completo; su lote todavía no se ha lanzado |
| `encargada` | Su lote está lanzado |
| `entregada` | Integrada; espera la revisión de Pablo |
| `editar` / `repetir` | Pablo ha pedido una corrección |
| `aprobada` | Vale |
| `descartada` | No se va a usar |

**De cada lote, hoy.** La fuente es `_lotes` en el catálogo; esta tabla se actualiza a mano cuando cambie.

| Lote | Qué es | Imágenes | Estado |
|---|---|---|---|
| **0** | Prueba de estilo y de tono: 10 en el estilo 1 y 3 en cada uno de los otros dos | 16 | **Listo en cuanto Claude suba el encargo.** Encargo e issue escritos; falta subirlos, apuntar la subida (`--subido 0`) y crear el issue |
| 1 | La calle del Colegio: lo que se ve la primera jornada | 31 | Pendiente del estilo |
| 2 | La calle del Colegio: lo que llega después | 17 | Pendiente del estilo |

Los lotes 1 y 2 suman 48 imágenes: las 47 del apartado 12.3 del concepto y la hoja de obras del patio y de la fachada (el albero, los naranjos del patio, la pista pintada, el reloj de la fachada y las persianas). Esos cinco arreglos están en `datos/economia.json`, se compran, se inauguran y viajan en el código del barrio, y la tabla del concepto no les daba imagen; el propio concepto deja aquí la elección entre una hoja más o pintarlos por programa. Se ha elegido la hoja; el reloj y las persianas van sobre la fachada del colegio, en el sitio que Claude mida en sus dos aspectos (supuesto: que casen sin retocar; si no, se pintan por programa). Su reparto en dos lotes es provisional, y se lanzan después del piloto, como dice el concepto. Cuando Pablo elija tono y estilo:

1. `python3 herramientas/encargo_arte.py --elegir-tono a` (o `b`) fija el tono. Entra en el texto de los 18 personajes y de las tres hojas de figuritas de personas; no en los edificios, las láminas ni Céntimo.
2. `python3 herramientas/encargo_arte.py --elegir-estilo cartulina` (o `juguete`, o `plana`) monta el texto de las 48 y las deja listas para encargar. Si todavía no hay tono, avisa.
3. Antes de lanzar los lotes 1 y 2 hay que escribir en el catálogo (`_lotes`) su saludo, su presentación, sus grupos y su orden, como los del lote 0. Mientras falten, el `ISSUE.md` de esos lotes dice «Todavía no se puede lanzar».

El orden de los dos primeros pasos da igual. Si gana el estilo 2 o el 3, antes va el lote 0 bis que pide la hoja de revisión, y el tono no se fija hasta ver los dos Rafa de ese lote, dibujados en el estilo ganador.

---

## 10. Las órdenes, juntas

Desde `apps/matemopolis/`. Las dos herramientas son de Python 3; la segunda necesita Pillow, igual que en La Lupa.

| Orden | Para qué |
|---|---|
| `python3 herramientas/encargo_arte.py 0` | Escribe el encargo y el issue del lote 0 |
| `python3 herramientas/encargo_arte.py --comprobar` | Dice si el catálogo y los encargos están al día, sin escribir nada |
| `python3 herramientas/encargo_arte.py --recomponer` | Vuelve a montar los textos de encargo después de cambiar una pieza común |
| `python3 herramientas/encargo_arte.py --subido 0` | Después de subir el encargo: apunta el repositorio, la rama y el commit y deja el issue completo. Se niega si el commit no está en GitHub o no lleva el encargo de hoy |
| `python3 herramientas/encargo_arte.py --lanzado 0 <n.º>` | Apunta que el lote 0 se ha lanzado en ese issue |
| `python3 herramientas/encargo_arte.py --elegir-estilo <clave>` | Fija el estilo y prepara la primera calle |
| `python3 herramientas/encargo_arte.py --elegir-tono <a\|b>` | Fija el tono de los personajes y las figuritas de la calle |
| `python3 herramientas/encargo_arte.py --plantilla` | Vuelve a dibujar la plantilla de la base |
| `python3 herramientas/integrar_arte.py --borrar` | Integra lo que haya en `arte/entrega/` |
| `python3 herramientas/integrar_arte.py --veredicto <id> <veredicto> ["nota"]` | Apunta lo que ha decidido Pablo |
| `python3 herramientas/encargo_arte.py --help` (o `integrar_arte.py --help`) | La ayuda. Una opción mal escrita no hace nada: el programa avisa y termina |
| `node --test pruebas/arte.test.js` | Las pruebas automáticas del catálogo y de las dos herramientas |

El texto de cada encargo **no se escribe a mano**: lo monta el programa con el estilo, el mundo común, el tono (el de la muestra en el lote 0; el elegido, en los personajes de la calle), la vista, la descripción, las imágenes de entrada, el formato y las prohibiciones. Para cambiar lo que pide una imagen se cambia su `descripcion` en el catálogo y se ejecuta `--recomponer`.

---

## 11. Qué está comprobado y qué es supuesto

**Comprobado en la sesión en que se escribió esta página:**

- El encargo del lote 0 se genera desde el catálogo y trae las 16 imágenes, cada una con su texto completo.
- El catálogo tiene 64 imágenes: las 16 del lote 0 y las 48 de la primera calle. La prueba automática compara las 47 fila a fila con la tabla del apartado 12.3 del concepto, admite fuera de ella solo la hoja de obras del patio y comprueba que cada lugar, mejora, arreglo, adorno, nivel del cole y pieza del solar de `datos/economia.json` tiene su imagen.
- El integrador, sobre una copia del juego y con una entrega de mentira de 18 archivos (cajas y muñecos dibujados por programa): integró 14, rechazó 3 (un tablero de cuadros dibujado, una firma que no coincidía y una imagen todavía no encargada) y dejó sin tocar 1 con un nombre que no existe. Dio los avisos esperados: base movida y más pequeña, motivo pegado al borde, fondo magenta quitado y archivo fuera del manifiesto.
- Los veredictos: aprobar con referencia, pedir edición y repetición con nota, negarse sin nota y negarse con una imagen sin entregar. Una segunda entrega cerró las correcciones y dejó el encargo en «quedan 0».
- La elección de estilo sobre esa copia montó el texto de las imágenes de la calle y generó los encargos de los lotes 1 y 2.
- El recorte de hojas: tres y cuatro elementos recortados bien; cinco donde el catálogo decía seis, aviso y sin recortar.
- La página de revisión, abierta con un navegador manejado por programa a 1366 × 768 y en un móvil simulado: sin errores, sin desbordar a lo ancho, con el gris, la ola, el fundido y el giro de los toldos funcionando.

**Comprobado al repasar la zona (segunda sesión, el mismo día),** de nuevo sobre copias del juego y con entregas de mentira:

- La entrega de las 16 imágenes del lote 0: integradas las 16, sin avisos, con la base de los edificios medida en su sitio (punta delantera en 0,5 y 0,94; ancho, el 88 %) y las bases de la Papelería y del nivel 2 iguales a la de la Panadería.
- Los veredictos: aprobar con referencia, editar (deja la imagen en `para-editar/` y la borra al llegar la corrección), repetir (guarda la anterior en `rechazadas/`), negarse sin nota y negarse a una tercera ronda.
- El encargo con dos correcciones: cada una sale con su recuadro propio, listo para pegar, y el issue cuenta «2 imágenes».
- Elegir tono y estilo: el tono entra en los 21 textos con caras de la calle (18 personajes y tres hojas) y en ninguno más; las 16 muestras del lote 0 no cambian; los lotes 1 y 2 salen con su encargo y con el aviso de que todavía no se pueden lanzar.
- Las pruebas automáticas (`node --test pruebas/arte.test.js`): las de entonces, 33 de 33.
- `revision.html?lote=0`, abierta con un navegador manejado por programa sobre la copia con esa entrega: carga las 55 miniaturas sin ninguna rota, no desborda a lo ancho a 1366 × 768 ni a 390 de ancho, y enseña el estado de cada imagen. No se ha vuelto a medir la ola: esa medida es de la primera sesión.

**Comprobado al corregir la zona (tercera sesión, el mismo día):**

- Las pruebas automáticas: 37 de 37. Las cuatro últimas trabajan sobre copias temporales del juego y repiten en cada ejecución: elegir tono y estilo; pedir correcciones; integrar una entrega de mentira (un personaje transparente, otro sobre magenta y otro con la firma cambiada: entran los dos primeros, con el aviso del magenta, y el tercero se queda en la entrega) y apuntar veredictos; y apuntar la subida en un repositorio git de mentira con el juego en la raíz (el issue sale con la rama, el commit y rutas sin `apps/matemopolis/`, y vuelve a «Todavía no se puede crear» si el encargo cambia después).
- Una opción mal escrita (`--ayuda`, `--lanzado` sin issue, un lote que no existe) no toca nada en ninguna de las dos herramientas, y `--help` solo enseña la ayuda.
- `revision.html?lote=0` con una entrega de mentira de las 16, medida dentro de un marco de 360, 412 y 1024 píxeles de ancho y en ventanas de 1024 × 600 y 1366 × 768: nada se sale a lo ancho, los botones pasan a dos líneas en el móvil, las comparaciones van una debajo de otra en el móvil y las tres juntas desde 1024, y el montaje de 1366 × 768 cabe entero, encogido, en el ancho disponible.

**Supuesto, sin probar:**

- Todo lo que dependa de cómo responde ChatGPT: que respete la plantilla, los tamaños, la transparencia y el «cambia solo esto». En esta sesión no se ha generado ninguna imagen.
- Que el orden de las piezas del texto de encargo sea el que mejor funciona.
- Los umbrales de los avisos.
- Que la ola de color vaya fluida en el ordenador más flojo del centro. La medida de esta sesión (unas 59 imágenes por segundo) es de un navegador sin pantalla y no vale para eso.
- Que el catálogo, con el texto completo de cada encargo dentro, no pese demasiado para que el juego lo lea: hoy pesa unos 160 KB con 16 textos y pesará más del doble con los 64. Si molesta, el juego leerá un resumen sin los textos.
