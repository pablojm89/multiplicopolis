# Relevo (29-11-2026)

Nota para la sesión que continúa. La anterior se paró a mitad de dos tandas de trabajo. Este archivo dice qué quedó hecho, qué quedó a medias y qué toca. Cuando todo lo de aquí esté retomado, **bórralo** (y la carpeta `docs/relevo/`).

Hay una copia igual en la raíz de `pablojm89/Matem-polis` (`main`).

## 1. Dónde está cada cosa

| Repositorio | Rama | Qué hay |
|---|---|---|
| `pablojm89/multiplicopolis` | `claude/eloquent-lovelace-44z7uc` (no está en `main`; no hay PR) | El prototipo de Matemópolis (`apps/matemopolis/`), el cuaderno común (`backend/cuaderno/`, `docs/cuaderno-comun/`) y este relevo |
| `pablojm89/Matem-polis` | `main` (Pablo dio permiso para subir directo) | El juego en su repo. **La zona de arte se edita solo aquí:** `arte/`, `datos/arte.json`, `herramientas/encargo_arte.py`, `herramientas/integrar_arte.py`, `herramientas/ajuste_arte.py`, `pruebas/arte.test.js`, `AGENTS.md` |
| `pablojm89/Matem-polis` | `gpt/matemopolis-lote-1` | Donde entrega ChatGPT (`arte/entrega/`) |

**Regla de las dos copias.** El resto del juego (prototipo, diseño, núcleo, pruebas) se edita en `multiplicopolis/apps/matemopolis` hasta la fusión final. El `PLAN.md` y la `BITACORA.md` de Matemópolis que están al día son los de `multiplicopolis/apps/matemopolis/`.

Para empezar: lee `apps/matemopolis/PLAN.md` (apartados 4 y 7) y el final de `apps/matemopolis/BITACORA.md`; para el arte, `arte/lote-1/REVISION.md` en `Matem-polis`; para el cuaderno, `backend/cuaderno/PLAN.md`.

## 2. Cómo trabaja Pablo

- Maestro de Primaria. Revisa desde el móvil: enséñale resultados con capturas o páginas, en frases cortas y sin jerga.
- «Dale caña»: avanzar sin esperar. Todo lo hablado queda en GitHub (plan y bitácora).
- Las imágenes las dibuja ChatGPT por issues. **Los veredictos de cada imagen son de Pablo.** Comentar en un issue, solo si él lo ha pedido; todo comentario acaba con el pie de Claude Code.
- No crear PR si no lo pide. Ningún dato personal de alumnado, ningún secreto ni dirección de hoja en los repos.

## 3. Arte de Matemópolis

### Hecho

- **Lote 1 entregado y decidido.** De 24 imágenes: 20 aprobadas y 4 en «editar» (ronda 2), pedidas a ChatGPT en dos comentarios del [issue n.º 2](https://github.com/pablojm89/Matem-polis/issues/2): `hoja-delegados` (ojos de la figurita 6), `huerto-n1` (cuarto bancal), `fruteria-dormida` (quitar la chimenea) y `yoli-etiqueta` (la mano de la etiqueta es del otro brazo; lo vio Pablo). Otras 7 del lote 1 siguen en espera y no se han pedido.
- Las decisiones de Pablo (colegio, dire, icono, seis colores de toldo, suelo) están en el recuadro del principio de `arte/lote-1/REVISION.md`.
- Repaso de todas las manos: ninguna otra con el fallo de Yoli. Queda una pega menor sin pedir (figurita 4 de delegados, mano del color de la manga). Se le ofreció a Pablo añadirla al retoque de la hoja y **no ha contestado**; por defecto, no se pide.

### A medias: la tanda «ajuste y catálogo» (subida a `main` sin verificar)

Tres de sus agentes terminaron y su trabajo está subido. Pasan las 59 pruebas de arte y `encargo_arte.py --comprobar`, y los estados, rondas y notas de las 24 imágenes no han cambiado. **Nadie lo ha verificado todavía.**

1. **Ajuste al integrar** (`herramientas/ajuste_arte.py`): recoloca personajes y edificios (traslación y escala, nunca agranda). Aplicado a 21 imágenes de `arte/`; diez referencias ajustadas en `arte/referencias/aprobadas/`.
2. **Hojas por silueta, catálogo y página:** los seis recortes de delegados rehechos, solares de la lámina, puertas y toldos apuntados, `_toldos` con los seis colores, `arte/icono-pestana.png`, calle montada en `arte/revision.html?lote=1`, README y guía al día.
3. **Propuesta de textos** para las 24 imágenes que faltan por pedir: escrita y **sin aplicar**. Está en `arte/lote-1/revision/textos-propuestos.json` y `TEXTOS-PROPUESTOS.md` (repo `Matem-polis`).

Los informes de esos tres agentes: `docs/relevo/arte-informes.json`. El guion de la tanda, con los encargos de cada agente: `docs/relevo/tanda-arte-ajuste-y-catalogo.workflow.js`.

### Lo que toca, por orden

1. **Aplicar la propuesta de textos** con criterio (cuarto agente del guion, «aplicar textos»): cambiar `datos/arte.json`, regenerar encargos, escribir el saludo del lote 2. **No tocar** el texto ni la nota de las cuatro correcciones en curso. No ejecutar `--subido` ni `--lanzado`.
2. **Verificar** lo de los puntos 1 a 3 de arriba con los tres verificadores del guion (imágenes, código y pruebas, textos y documentos) y arreglar lo que se confirme. Ojo al original: los PNG de ChatGPT ya no están en el disco; se sacan con `git fetch origin gpt/matemopolis-lote-1 && git archive 558925d arte/entrega | tar -x -C <carpeta fuera del repo>`.
3. **Cuando ChatGPT entregue los cuatro retoques** (Pablo avisa: «GPT ya entregó»): traer la entrega (`git fetch origin gpt/matemopolis-lote-1 && git archive FETCH_HEAD arte/entrega | tar -x`, después `git checkout arte/entrega/LEEME.md`), `python3 herramientas/integrar_arte.py --borrar`, mirar cada imagen (también de qué brazo es cada mano) y enseñárselas a Pablo. La rama conserva los 24 PNG antiguos: el integrador se salta los idénticos. Como mucho queda una ronda más de corrección por imagen.
4. **Lote 2 (17 imágenes):** sin lanzar. Se lanza cuando los textos estén aplicados y verificados, y Pablo diga.
5. Las **7 en espera** del lote 1 dependen del piloto. Preguntas abiertas: cómo sale quien habla en la pantalla de trabajo, si el puesto y el andamio se ven a la vez, uno o dos gatos en la portada.

## 4. Prototipo de Matemópolis (entrega 0)

- En `multiplicopolis/apps/matemopolis/` (lee su `CLAUDE.md`). Pruebas: `node --test 'pruebas/*.test.js'` → 952 pasan, 0 fallan, 11 pendientes marcadas.
- La tanda iba por la **tercera ronda de pruebas**. Los cuatro probadores terminaron (ningún bloqueante en reglas ni en generadores; quedan fallos en dos veredictos de lo que mide el piloto). El agente «arreglos (3)» **se interrumpió a medias**: lo que llegó a cambiar está subido y pasa las pruebas, pero no se sabe qué hallazgos quedaron sin arreglar.
- **Lo que toca:** leer `docs/relevo/prototipo-ronda-3-hallazgos.json`, comprobar hallazgo por hallazgo si está arreglado (reproducir antes de tocar), terminar los arreglos, jugarlo en navegador (`prototipo/herramientas/jugar.js`, ver `CLAUDE.md`), actualizar el apartado 6 ter del plan y enseñarle capturas a Pablo. El guion: `docs/relevo/tanda-prototipo.workflow.js`.
- La copia del prototipo en `Matem-polis` va por detrás y allí falla una prueba: se arregla con la fusión.

## 5. Cuaderno común (usuarios, contraseñas y notas)

Construido y probado sin Google; nada ejecutado en Google de verdad; ningún juego conectado. Está todo en `backend/cuaderno/PLAN.md`. **Espera a Pablo:** decir si pasa a `main`, la prueba de quince minutos con la cuenta del centro, mirar las hojas antiguas y las preguntas 3, 6, 8, 11 y 15 del diseño. No hay nada a medias.

## 6. Después de lo anterior

- **Pasada de cierre** de la especificación (`PLAN.md`, apartado 6 bis): incluye portátiles compartidos, el cuaderno común y que los toldos son seis colores, no ocho (`diseno/08-tecnica.md`).
- **Fusión final a `Matem-polis`** (`git subtree split` de `apps/matemopolis` y merge), declararlo única copia, dejar un puntero en `multiplicopolis` y corregir rutas, `CLAUDE.md` y `apps/README.md`.
- El plan publicado como página (<https://claude.ai/artifact/2AA5NhdZBmw5gm8Gr2pAVA>) está desactualizado.
- Sin tocar: el examen de tablas de Multiplicópolis se queda parado al acertar un «verdadero o falso» (`apps/multiplicopolis/app.js`, línea 277).

## 7. Avisos prácticos

- `node --test pruebas/` no funciona con Node 22: usar `node --test 'pruebas/*.test.js'`.
- El puerto 4321 puede estar ocupado: `python3 -m http.server <otro>`.
- El remoto del juego lleva mayúscula: `https://github.com/pablojm89/Matem-polis`.
- A los agentes: prohibido `git checkout`, `stash`, `restore` y `reset`; varios trabajan sobre el mismo árbol.
- Antes de apuntar veredictos o regenerar encargos, que no haya ninguna tanda escribiendo en `datos/arte.json`.
