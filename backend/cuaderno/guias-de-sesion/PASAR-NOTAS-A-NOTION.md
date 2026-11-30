# Pasar las notas del cuaderno a Notion, con una sesión de Claude

**Resumen (conclusión).** Cuando Pablo diga «pasa las notas del cuaderno a Notion», una sesión de Claude en su ordenador lee dos pestañas del libro del cuaderno («Para Séneca» y «Resumen») y deja las notas en una base de datos de su Notion privado: **una fila por alumno, trimestre y criterio, con las iniciales**. No duplica nada: cada fila tiene una «Clave» y, si ya existe, se actualiza. No borra nada ni toca lo que Pablo escriba en Notion (la casilla «Revisado», sus columnas y el texto de cada página). Antes de escribir, enseña a Pablo cuántas filas son nuevas y cuántas cambian, y espera su «sí».

Fecha: 30/11/2026. **Nada de esto se ha hecho todavía con Notion ni con el libro de verdad.** El programa que prepara las filas sí está probado aquí, con libros inventados (apartado 11). Lo marcado *(supuesto)* no se ha podido comprobar.

---

## Si eres una sesión de Claude: lee esto primero

1. **Solo cuando Pablo lo pida.** Del libro solo lees. No escribes nunca en el libro ni en su Drive.
2. **A Notion van notas, no llaves.** Nunca: contraseñas, huellas (pestaña «Accesos»), secretos, credencial de aula, enlaces de clase o de familias, la dirección de la puerta (la que acaba en `/exec`) ni la del libro, el código de clase completo, el número de lista, el detalle de «Sesiones» ni «Avisos». La lista entera está en el apartado 2.
3. **Pide el «sí» de Pablo antes de escribir en Notion, sea lo que sea:** crear la base (paso 6), añadir una opción a «Grupo» (paso 6) y escribir filas (resumen previo del paso 9). Sin un «sí» dicho, no se escribe nada: el silencio no es un «sí».
4. **Se actualiza por «Clave», nunca se duplica.** Nunca borres una fila de Notion sin que Pablo lo pida. **Nunca toques «Revisado»**, ni las columnas que Pablo haya añadido, ni el texto de dentro de las páginas.
5. **Nada de datos de alumnos fuera de la conversación y de Notion:** ni en el repositorio, ni en tu memoria (ni la de Claude ni la de Notion), ni en el `BITACORA.md`. Ni usuarios, ni iniciales, ni notas.
6. **Los archivos de trabajo, en tu carpeta temporal**, nunca dentro de un repositorio ni en una carpeta que se sincronice con la nube. Se borran al terminar (paso 12).
7. **Del libro de verdad no se trae nunca el libro entero:** ni con `read_file_content` ni con `download_file_content` (los dos traen todas las pestañas, también «Accesos» con las huellas), ni descargándolo como `.xlsx`. Con el libro de verdad, solo el camino B del paso 4: Pablo descarga las dos pestañas como `.csv`.
8. **Para ante cualquier error de permisos.** El libro vive en la cuenta personal de Google de Pablo (decisión suya del 30/11/2026). No lo compartas ni pidas que se comparta con otra cuenta.
9. **Ejemplos, siempre inventados.** En esta guía: `ardilla-87`, `lince-27`, `A.G.M.`, grupo `4B`.
10. **La primera vez, ensayo** con el libro «Cuaderno PRUEBA» y una base «Notas del cuaderno PRUEBA». Después, el libro de verdad.

Necesitas: el conector de Google Drive, el de Notion y una terminal con **Node** (Claude Code en el ordenador de Pablo, o una herramienta de terminal). El programa que prepara las filas está junto a esta guía: [`leer-libro-para-notion.mjs`](leer-libro-para-notion.mjs). Si no tienes el repositorio en el ordenador, ábrelo en GitHub, en la misma carpeta que esta guía, y cópialo a tu carpeta temporal. **Ojo:** mientras `backend/cuaderno` no pase a `main`, la carpeta solo está en la rama de trabajo `claude/eloquent-lovelace-44z7uc` (en GitHub, elige esa rama arriba a la izquierda). Si esa rama ya no existe, está en `main`.

---

## 0. De un vistazo

| Paso | Quién | Qué | Minutos |
|---|---|---|---|
| 1 | Los dos | Qué curso, qué clases y qué trimestre | 1 |
| 2 | Pablo | «Actualizar resumen» en la página del maestro, **siempre** | 1 |
| 3 | La sesión | Encontrar el libro en Drive | 1 |
| 4 | Pablo (libro de verdad) o la sesión (solo «Cuaderno PRUEBA») | Traer las dos pestañas al ordenador | 2 |
| 5 | La sesión | Leerlas con el programa | 1 |
| 6 | La sesión, con el «sí» de Pablo para crear | Encontrar la base de Notion (o crearla, la primera vez) | 2 |
| 7 | La sesión | Ver qué hay ya en Notion, y comprobar que ha venido entero | 2 |
| 8 | La sesión | Preparar el plan: nuevas, cambian, iguales | 1 |
| 9 | Los dos | Resumen previo y «sí» de Pablo | 2 |
| 10 | La sesión | Escribir en Notion | 5 a 15 |
| 11 | La sesión | Comprobar contando filas | 2 |
| 12 | La sesión | Borrar los archivos de trabajo | 1 |
| 13 | La sesión | Informe a Pablo y línea en el `BITACORA.md` | 2 |

---

## 1. Qué decidió Pablo y qué cambia

El 30/11/2026 Pablo decidió:

- **Iniciales en el libro, solo para el maestro.** Columna `iniciales` en «Alumnos», y copiada justo después de `usuario` en «Resumen» y en «Para Séneca». Los juegos y la puerta nunca las ven.
- **Notas a su Notion privado, con las iniciales.** En sus palabras: «En Notion yo lo tengo privado y no hay problema con los nombres igual que en Drive. Desde inspección nos lo permiten con cuidado».

**Esto cambia lo escrito antes** y se respeta: el diseño decía «Notion solo enlaza» (`docs/cuaderno-comun/05-diseno.md`, apartado 7, y decisiones 17 y 33) y el documento de protección de datos pedía no llevar filas por alumno a Notion (`docs/cuaderno-comun/04-proteccion-de-datos.md`, apartado 3.8).

Lo que **no** cambia:

- **Ningún programa del libro habla con Notion.** La puerta sigue sin poder llamar a otros sitios. La copia la hace una sesión de Claude, a mano, cuando Pablo lo pide.
- **El libro manda.** Las notas se deciden en el libro (`nota_maestro` del «Resumen»). Notion es una copia para consultar y controlar.

**La primera vez con alumnos de verdad**, recuérdale a Pablo una sola vez, sin bloquear nada: los textos de los papeles del centro (documento 04, apartado 6) ya dicen desde el 30/11/2026 que hay una copia en su Notion; si mandó alguno antes de esa fecha, conviene avisar del cambio. Si dice que ya está o que sigue, se sigue.

---

## 2. Qué va a Notion y qué no

| Va a Notion | No va nunca |
|---|---|
| Iniciales y usuario inventado | Contraseñas y tarjetas |
| Grupo (`4B`), curso, trimestre | Huellas y bloqueos (pestaña «Accesos») |
| Área, criterio (código y forma corta) | Secretos del programa y credencial de aula |
| Nota (1 a 10), calificación, de dónde sale | Enlaces del aula y de familias |
| Juegos que la dan y nota del maestro | Dirección de la puerta (`/exec`) y dirección del libro |
| Fecha en que cambió en el libro | **Código de clase completo** (`4B-` y su cola al azar): por eso la «Clave» usa el grupo, no el código |
| | Número de lista (la columna `lista` de «Alumnos» y de «Para Séneca», desde el alta desde la lista del 30/11/2026) |
| | «Sesiones» con su detalle, «Avisos», «Partidas», «Evidencias», «Destrezas» y las notas una a una de «Notas» |
| | La marca `copiada` del «Resumen»: es de Pablo, en el libro |

Nombres completos: la sesión no los tiene y no los pone. Lo que Pablo escriba a mano en Notion es cosa suya.

---

## 3. La base de Notion

**Una base por curso escolar:** «Notas del cuaderno 2026-27». Para el ensayo, «Notas del cuaderno PRUEBA».

**Dónde se crea.** La primera vez, pregunta a Pablo en qué página la quiere (que te diga el nombre o pegue el enlace) **y espera su respuesta**. Le puedes proponer crearla **sin página padre**, que la deja como página privada suya, fuera de los espacios compartidos; pero se crea así solo si él lo dice. Si la página que da está en un espacio de equipo que ven otras personas, díselo y pregunta otra vez antes de crear.

**No apuntes en ningún sitio dónde está.** La próxima vez se busca por su nombre (paso 6).

### 3.1 Las propiedades

Una fila por **alumno, trimestre y criterio**: la misma nota que la casilla de «Para Séneca».

| Propiedad | Tipo | Qué lleva | De dónde sale |
|---|---|---|---|
| **Título** | título | `A.G.M. · MAT.4.3.1 · 1.er trim.` (sin iniciales: `lince-27 · MAT.4.3.1 · 1.er trim.`) | Las tres de abajo |
| Iniciales | texto | `A.G.M.` o vacío | «Para Séneca», `iniciales` |
| Usuario | texto | `ardilla-87` | «Para Séneca», `usuario` |
| Grupo | selección | `4B` | «Para Séneca», `grupo` |
| Curso | selección | `1.º` … `6.º` | El código del criterio (`MAT.4.3.1` → `4.º`) |
| Trimestre | selección | `1.er trim.`, `2.º trim.`, `3.er trim.` | «Para Séneca», `trimestre` |
| Área | selección | `MAT`, `LCL`, `LEX`, `CMN`, `EFI`, `EAR`, `VCE` | El código del criterio |
| Criterio | texto | `MAT.4.3.1` | La cabecera de la columna de «Para Séneca» |
| Forma corta | texto | `3.1.b` | «Resumen», `criterio` |
| Nota | número | Del 1 al 10, entera. Vacía si hay que revisar | La casilla de «Para Séneca» |
| Calificación | selección | `IN`, `SU`, `BI`, `NT`, `SB` | La nota, con la tabla oficial (abajo) |
| Origen | selección | `media`, `juego`, `maestro`, `varios`, `revisar` | «Resumen», `origen` y `nota_maestro` (abajo) |
| Juegos | texto | `lalupa, matemopolis` | «Resumen», `juego` de las filas que cuentan |
| Nota del maestro | texto | `matemopolis: 6` (vacía si no hay) | «Resumen», `nota_maestro` |
| Actualizado en el libro | fecha | El último día en que el programa recalculó esa nota en el libro. **No cambia** cuando Pablo pone o cambia una `nota_maestro`: para eso, mira «Pasado a Notion» | «Resumen», `actualizado` (la más nueva) |
| Pasado a Notion | fecha | El día en que la sesión creó o cambió la fila | La sesión |
| Clave | texto | `4B\|ardilla-87\|T1\|MAT.4.3.1` | Grupo, usuario, trimestre y criterio |
| Control | texto | 12 letras y cifras | El programa: cambia si cambia algo de la fila |
| **Revisado** | casilla | Lo marca Pablo | **De Pablo. La sesión nunca la toca** |

**La calificación** sale de la nota entera con la tabla oficial, la misma del programa (`calificacionDe` en `nucleo/utiles.js`): IN del 1 al 4, SU el 5, BI el 6, NT el 7 y el 8, SB el 9 y el 10.

**El origen:**

| Valor | Quiere decir |
|---|---|
| `media` | La media de las notas de los juegos |
| `juego` | La nota que propone el juego, dada por buena por el programa |
| `maestro` | Pablo escribió su `nota_maestro` en el «Resumen» |
| `varios` | Juegos distintos con orígenes distintos (por ejemplo, uno con nota del maestro y otro por media) |
| `revisar` | La casilla de «Para Séneca» dice `revisar`: un juego propone una nota que el programa no da por buena. **La nota va vacía.** Se decide en el libro, en `nota_maestro` |

### 3.2 Por qué así

- **Por alumno, trimestre y criterio, y no por juego.** Es lo que va a Séneca: la casilla de «Para Séneca» ya junta todos los juegos y ya usa la `nota_maestro` de Pablo (`rehacerParaSeneca` en `nucleo/maestro.js`). El detalle por juego sigue en el «Resumen» del libro.
- **La calificación la pone la sesión.** «Para Séneca» no la trae, y la `calificacion` del «Resumen» es de cada juego y no tiene en cuenta la `nota_maestro`.
- **La «Clave» usa el grupo y no el código de clase.** El código lleva una cola al azar que hace que los enlaces de clase no se adivinen: no sale del libro. Dentro de un libro cada usuario es único, así que la clave no se repite. No lleva el curso escolar porque hay una base por curso.
- **«Juegos» es texto y no selección múltiple.** Así no falla por el formato de escritura, y se filtra igual con «contiene».
- **«Control»** deja saber si una fila ha cambiado sin leer toda la base de Notion: basta con la clave y el control de cada fila.
- **Para cambiar una nota, se cambia en el libro.** Lo que Pablo escriba en Notion en las columnas de la sesión se pisa la próxima vez que esa fila cambie en el libro. Lo suyo va en «Revisado», en columnas que él añada o dentro de la página.

### 3.3 Cómo se crea (solo la primera vez)

Solo después del «sí» de Pablo al nombre y al sitio. Con `notion-create-database`: `title` «Notas del cuaderno 2026-27», `parent` la página que diga Pablo (o sin `parent`, si él lo ha dicho), y este `schema`. En «Grupo», pon como opciones los grupos que haya en el libro (el paso 5 los dice en `grupos_en_el_libro`):

```sql
CREATE TABLE (
  "Título" TITLE,
  "Iniciales" RICH_TEXT,
  "Usuario" RICH_TEXT,
  "Grupo" SELECT('4B':blue),
  "Curso" SELECT('1.º':gray, '2.º':brown, '3.º':orange, '4.º':yellow, '5.º':green, '6.º':blue),
  "Trimestre" SELECT('1.er trim.':blue, '2.º trim.':purple, '3.er trim.':pink),
  "Área" SELECT('MAT':blue, 'LCL':red, 'LEX':pink, 'CMN':green, 'EFI':orange, 'EAR':purple, 'VCE':brown),
  "Criterio" RICH_TEXT,
  "Forma corta" RICH_TEXT,
  "Nota" NUMBER,
  "Calificación" SELECT('IN':red, 'SU':orange, 'BI':yellow, 'NT':blue, 'SB':green),
  "Origen" SELECT('media':gray, 'juego':blue, 'maestro':green, 'varios':purple, 'revisar':red),
  "Juegos" RICH_TEXT,
  "Nota del maestro" RICH_TEXT,
  "Actualizado en el libro" DATE,
  "Pasado a Notion" DATE,
  "Clave" RICH_TEXT COMMENT 'Grupo|usuario|trimestre|criterio. La usa la sesión para no duplicar. No la cambies.',
  "Control" RICH_TEXT COMMENT 'La usa la sesión para saber si una fila ha cambiado. No la cambies.',
  "Revisado" CHECKBOX COMMENT 'Tuya. La sesión nunca la toca.'
)
```

Descripción de la base: «Copia de las notas del cuaderno. Manda el libro: las notas se cambian allí.» Después, `notion-fetch` de la base para tener su `collection://` y su `<sqlite-table>`. **No crees vistas** salvo que Pablo las pida.

---

## 4. Paso a paso

Pon en tu carpeta temporal una carpeta de trabajo nueva (en adelante, `TRABAJO`) y copia allí el programa `leer-libro-para-notion.mjs`.

- [ ] **Paso 1 · Los dos. Qué se pasa.** Pregunta a Pablo: ¿qué libro (curso escolar o «PRUEBA»)?, ¿qué clases (grupos, o todas)?, ¿qué trimestre o trimestres?
- [ ] **Paso 2 · Pablo, siempre. «Actualizar resumen».** El libro calcula el resumen solo cada noche, y la `nota_maestro` y las iniciales que Pablo haya escrito hoy solo pasan a «Para Séneca» al recalcular. Sin este paso, Notion podría recibir una «Nota del maestro» nueva junto a una «Nota» vieja. Dónde: en el libro, página del maestro, pestaña «Clases y tarjetas», **abajo del todo, caja «Resumen de notas» → «Actualizar resumen»** (es uno para todo el libro), o menú «Cuaderno → Actualizar resumen». Que lea el mensaje que sale: si habla de notas que hay que revisar o de notas ya copiadas a Séneca que han cambiado, conviene mirarlo antes.
- [ ] **Paso 3 · La sesión. Encontrar el libro.** `search_files` con `query`: `title contains 'Cuaderno 2026-27' and mimeType = 'application/vnd.google-apps.spreadsheet'`, `includeRichMetadata: true`, `excludeContentSnippets: true`.
  - Tiene que salir **uno**. Si salen varios, enseña a Pablo el título y la fecha de cambio de cada uno y que elija.
  - Mira el dueño: `search_files` solo da su nombre, así que usa `get_file_permissions` con su `fileId` (el permiso de dueño trae el correo). Dile a Pablo **solo el dominio** («está en una cuenta `@gmail.com`») y que confirme que es la cuenta del libro. No apuntes el correo. Si no sale ninguno, mira el apartado 9.
- [ ] **Paso 4 · Traer las dos pestañas al ordenador.** Con el libro de verdad, **siempre el camino B**. El camino A es solo para «Cuaderno PRUEBA», con alumnos inventados.
  - **Camino A, con el conector (solo «Cuaderno PRUEBA»).** `download_file_content` con el `fileId` y `exportMimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"`. Trae el libro entero en base64.
    - Si la aplicación **guarda el resultado en un archivo** y te da su ruta *(supuesto: pasa con los resultados grandes)*, conviértelo en `TRABAJO/libro.xlsx` **sin leerlo tú**:
      ```sh
      node -e 'const fs=require("fs");const t=fs.readFileSync(process.argv[1],"utf8");const m=(t.match(/[A-Za-z0-9+\/=]{1000,}/g)||[]).sort((x,y)=>y.length-x.length)[0];if(!m)throw new Error("No hay base64 en ese archivo");const b=Buffer.from(m,"base64");if(b.toString("latin1",0,2)!=="PK")throw new Error("No es un .xlsx");fs.writeFileSync(process.argv[2],b);console.log("Guardado:",b.length,"bytes")' RUTA_DEL_RESULTADO TRABAJO/libro.xlsx
      ```
      Después borra el archivo del resultado.
    - Si el base64 llega **dentro de la conversación**, no lo copies a mano (es largo y un solo error lo estropea) y ve al camino B. Si el conector da error o dice que es demasiado grande, también.
  - **Camino B, Pablo descarga solo dos pestañas** (el normal con el libro de verdad, y el que menos datos deja en el disco). En el libro, abre la pestaña «Para Séneca» → **Archivo → Descargar → Valores separados por comas (.csv)** *(supuesto: nombre del menú de memoria)*. Lo mismo con la pestaña «Resumen». Solo se descarga la pestaña que está abierta. Que te diga dónde han quedado los dos archivos. **No descargues el libro entero como `.xlsx`:** dejaría «Accesos», con las huellas, en la carpeta de descargas.
  - La pestaña «Clases» no hace falta: el grupo y el trimestre ya van en «Para Séneca», y el curso sale del código del criterio.
- [ ] **Paso 5 · La sesión. Leer.**
  ```sh
  node TRABAJO/leer-libro-para-notion.mjs --libro TRABAJO/libro.xlsx --grupos 4B,5A --trimestres 1 --salida TRABAJO
  # o, con los dos .csv:
  node TRABAJO/leer-libro-para-notion.mjs --seneca "RUTA/... - Para Séneca.csv" --resumen "RUTA/... - Resumen.csv" --grupos 4B,5A --trimestres 1 --salida TRABAJO
  ```
  `--grupos TODOS` pasa todas las clases. Dice en pantalla cuántas filas hay (`filas_del_libro`), qué grupos tiene el libro, cuántas casillas dicen `revisar`, qué usuarios no tienen iniciales y si el libro es de antes de las iniciales (`libro_sin_columna_iniciales`). Si algo de eso sale raro, mira el apartado 9 antes de seguir.
- [ ] **Paso 6 · La sesión. La base de Notion.** `notion-search` con «Notas del cuaderno 2026-27».
  - Si está: `notion-fetch` de la base y de su `collection://`. Comprueba que están las propiedades del apartado 3.1 con su tipo. **Si Pablo ha cambiado el nombre o ha borrado una de ellas, para y pregúntale**; no la vuelvas a crear por tu cuenta. Las propiedades de más son suyas: no las toques.
  - Si no está y es la primera vez: di a Pablo el nombre de la base y dónde quedará (privada, o en la página que él dijo) y **espera su «sí»**. Después, créala (apartado 3.3) y haz el `notion-fetch`.
  - Si el libro tiene un grupo que no está entre las opciones de «Grupo»: díselo a Pablo y, **con su «sí»**, añádelo con `notion-update-data-source`. Si prefiere, se lo preguntas junto al resumen previo del paso 9 y lo añades justo antes de escribir.
- [ ] **Paso 7 · La sesión. Lo que ya hay en Notion** de esas clases y trimestres. Necesitas, de cada fila, su `url`, su «Clave», su «Control» y su «Revisado».
  - **Con `--grupos TODOS`**, la consulta va **sin** filtro de grupo (solo el de trimestre): así salen también las filas de una clase que ya no está en el libro.
  - **Plan A, una consulta SQL** (`notion-query-data-sources`, modo `sql`). Copia los nombres de columna del `<sqlite-table>` que te dio el `fetch`, no los escribas de memoria:
    ```sql
    SELECT url, "Clave", "Control", "Revisado" FROM "collection://…" WHERE "Grupo" IN (?, ?) AND "Trimestre" IN (?) ORDER BY "Clave" LIMIT 100 OFFSET 0
    ```
    con `params` `["4B", "5A", "1.er trim."]`. Repite subiendo `OFFSET` de 100 en 100 hasta que vuelvan menos de 100.
  - **Y comprueba que ha venido entero,** antes del paso 8: `SELECT COUNT(*) FROM "collection://…"` con **el mismo** `WHERE`. Si no coincide con el número de filas que has juntado, **para**: no sigas, porque las que faltan saldrían como «nuevas» y se crearían repetidas. Vuelve a pedirlas o usa el plan B.
  - **Plan B, si el SQL da error de límite** (en los planes sin Notion AI hay un tope compartido): modo `rows`, **una llamada por alumno y trimestre**, con el filtro de la propiedad «Clave» (`propertyType: "text"`, `operator: "string_starts_with"`, valor `4B|ardilla-87|T1|`) y `limit: 100`. Con la primera llamada, comprueba que cada fila trae su `url` *(supuesto)*.
  - **Plan C:** modo `view` sobre la vista de la base que da el `fetch`, de 100 en 100 con `start_cursor` hasta que no haya más, quedándote con las filas de esas clases y trimestres. Al final, cuenta: si la vista dice cuántas filas tiene y no cuadra, para.
  - Escribe lo que salga en `TRABAJO/existentes.json`, así: `[{"url": "…", "Clave": "4B|ardilla-87|T1|MAT.4.3.1", "Control": "…", "Revisado": "__YES__"}]` (el valor de «Revisado» tal como venga). La primera vez, `[]`.
- [ ] **Paso 8 · La sesión. El plan.** Lo mismo que el paso 5, con `--notion TRABAJO/existentes.json`. Escribe `TRABAJO/plan.json` y dice en pantalla cuántas filas son nuevas (`nuevas`), cuántas cambian (`cambian`), cuántas están igual (`iguales`), cuántas están en Notion y ya no en el libro (`solo_en_notion`) y cuántas claves están repetidas en Notion (`repetidas_en_notion`). Además: `leidas_de_notion` (tiene que ser el número del `COUNT(*)` del paso 7: si no, para), `cambian_ya_revisadas` (filas que Pablo marcó «Revisado» y cuya nota ha cambiado en el libro) y `grupos_solo_en_notion` (clases que están en Notion y ya no en el libro).
- [ ] **Paso 9 · Los dos. Resumen previo** (plantilla en el apartado 10) **y esperar el «sí»**.
  - Lo que está en Notion y ya no en el libro, o repetido: **no se toca**. Se le enseña a Pablo y él dice (apartados 6 y 7).
  - Si cambian muchas filas, di por qué si lo sabes (lo normal: Pablo ha puesto iniciales y cambian los títulos) y cuántas llamadas son (una por fila que cambia).
  - **Si `cambian_ya_revisadas` no está vacío**, díselo con la lista (en la conversación): «Estas filas las tenías marcadas como revisadas y su nota ha cambiado en el libro». La casilla «Revisado» no se toca: él decide si la desmarca.
  - **Si `grupos_solo_en_notion` no está vacío** (sale con `--grupos TODOS`; hazlo así al menos una vez por trimestre), dile qué clases están en Notion y ya no en el libro. No se borra nada sin su «sí».
- [ ] **Paso 10 · La sesión. Escribir.**
  - **Las nuevas**, en tandas de hasta 100: `notion-create-pages` con `parent` `{ "data_source_id": "…" }` y `pages` = `[{ "properties": FILA }, …]`, cada `FILA` tal cual sale en `plan.json → nuevas`. Pon `allow_async: false`; si aun así vuelve una tarea en segundo plano, espera a que acabe con `notion-get-async-task` antes de seguir.
  - **Las que cambian**, una a una: `notion-update-page` con `command: "update_properties"`, `page_id` = su `url` y `properties` = sus `props` de `plan.json → cambian`. Un valor `null` vacía esa propiedad.
  - Nunca escribas «Revisado» ni otra propiedad que no esté en el plan, ni el contenido de la página.
  - **Si una tanda falla a medias, para.** Di a Pablo qué ha pasado y vuelve al paso 7: lo que ya se escribió sale como «igual» y no se duplica.
- [ ] **Paso 11 · La sesión. Comprobar.** Repite los pasos 7 (con su `COUNT(*)`) y 8. Tiene que dar **`nuevas: 0` y `cambian: 0`**, y en Notion tantas filas de esas clases y trimestres como `filas_del_libro`, más las que estaban solo en Notion o repetidas y se han dejado. Si no cuadra, díselo a Pablo con los números.
- [ ] **Paso 12 · La sesión. Limpiar.** Borra la carpeta `TRABAJO` entera (el libro o los `.csv`, `filas.json`, `existentes.json`, `plan.json`). Si Pablo descargó archivos (camino B), pregúntale y bórralos también; si van a la papelera del ordenador, recuérdale vaciarla.
- [ ] **Paso 13 · La sesión. Informe y bitácora** (apartado 10). Antes de dar por buena la línea del `BITACORA.md`, desde la raíz del repositorio:
  ```sh
  git diff | grep -nE "script\.google\.com|docs\.google\.com|notion\.so|/exec|[a-zA-Z0-9._-]+@[a-zA-Z0-9-]+\.|[a-z]{3,10}-[0-9]{1,3}|([A-ZÁÉÍÓÚÜÑ]\.){2,}"
  ```
  No debe salir nada de hoy: ni direcciones, ni correos, ni usuarios (`lince-27`), ni iniciales (`A.G.M.`). Si la rama abierta en la copia de Pablo no es la del cuaderno, no cambies de rama: dale la línea en el chat para que la pegue en una sesión del repositorio.

---

## 5. Alumnos sin iniciales

Se pasan igual, con el usuario en el título (`lince-27 · MAT.4.3.1 · 1.er trim.`) y «Iniciales» vacía. Dile a Pablo cuáles son (en la conversación, no en un archivo). Cuando las ponga en la página del maestro y se actualice el resumen, la próxima vez esas filas salen como «cambian» y se corrigen solas.

Lo mismo con unas iniciales mal escritas en el libro: el programa del libro las deja vacías en «Resumen» y «Para Séneca», y el mensaje de «Actualizar resumen» lo dice.

---

## 6. Lo que la sesión no hace nunca

- Borrar filas o páginas de Notion sin que Pablo lo pida.
- Tocar «Revisado», el contenido de una página o una propiedad que no sea de las suyas.
- Cambiar el esquema de la base, salvo añadir una opción a «Grupo».
- Escribir en el libro o en Drive, compartir nada o pedir acceso con otra cuenta.
- Guardar usuarios, iniciales, notas, direcciones o identificadores de páginas en el repositorio, en su memoria o en la bitácora.

---

## 7. Cuando un alumno se va o una familia se opone

En el libro se hace con la página del maestro: tocar su usuario → «Borrar a este alumno». **Sus filas de Notion no se van solas.** La próxima vez salen en `solo_en_notion`. Pregunta a Pablo si las borras; con su «sí», bórralas con la herramienta de Notion para borrar páginas, y recuérdale vaciar la papelera de Notion *(supuesto: Notion guarda lo borrado unos días antes de quitarlo del todo)*. Mejor hacerlo el mismo día que se borra en el libro.

Si una fila sale en `solo_en_notion` por otra razón (ya no tiene ninguna nota que cuente en el libro), se deja como está y se le dice a Pablo.

---

## 8. Fin de curso

En septiembre, después de pasar a Séneca y de que acabe el plazo de reclamaciones, Pablo cierra el curso en la página del maestro («Fin de curso») y borra el libro a mano (`GUIA-DE-MONTAJE.md`, apartado 8). Ese día, si Pablo lo pide, la sesión le propone qué hacer con la base de Notion **y lo decide él**:

| Opción | Qué es |
|---|---|
| **Borrarla** | Lo mismo que el libro: un curso, un archivo que se borra. Lo más coherente con los papeles del centro |
| **Quedarse con un resumen de clase** | La sesión hace una página con medias por grupo y criterio, sin alumnos (nunca de grupos de menos de cinco), y después se borra la base |
| **Archivarla tal cual** | Se queda en su Notion. Es una copia de datos de alumnos fuera del centro: conviene que los papeles lo digan |

Antes de borrar el libro se puede hacer una última pasada. El curso siguiente es una base nueva: «Notas del cuaderno 2027-28».

---

## 9. Problemas típicos

| Lo que pasa | Qué hacer |
|---|---|
| El conector de Drive no encuentra el libro | Lo más probable: el conector está con otra cuenta. **No pidas que se comparta.** Dos salidas: que Pablo reconecte el conector de Drive con la cuenta del libro (su cuenta personal), o el camino B del paso 4, que no necesita el conector |
| Salen varios libros con ese nombre | Que Pablo elija, viendo título y fecha. Ninguno se borra desde aquí |
| `download_file_content` da error, dice que es demasiado grande o trae el base64 en la conversación | Camino B del paso 4 (con el libro de verdad es siempre el B) |
| «FALTA la pestaña «Para Séneca»» | Aún no se ha calculado nunca el resumen: «Actualizar resumen» (paso 2) |
| «Para Séneca» o «Resumen» «no tiene la columna…» | El `.csv` es de otra pestaña. Que Pablo descargue la buena |
| `libro_sin_columna_iniciales: true` | El libro tiene un programa de antes de las iniciales. Pablo pega el programa nuevo y pulsa «Cuaderno → Preparar» (`GUIA-DE-MONTAJE.md`, apartado 5), pone las iniciales y «Actualizar resumen». Mientras tanto, si quiere, se pasa con los usuarios |
| Un grupo da 0 filas | Mira `grupos_en_el_libro`: ¿está bien escrito? Si está, a esa clase le faltan las fechas de los trimestres o aún no hay notas con criterio. El mensaje de «Actualizar resumen» lo dice |
| Casillas `revisar` | Van con la nota vacía y «Origen» `revisar`. Lo decide Pablo en el libro (`nota_maestro` del «Resumen»); la próxima vez se actualizan |
| La consulta SQL de Notion da error de límite | Planes B o C del paso 7 |
| Una tanda falla a medias | Para, avisa y repite desde el paso 7. Con la «Clave», repetir no duplica |
| `repetidas_en_notion` no es 0 | Alguien duplicó una fila en Notion. Esas claves no se tocan: Pablo dice cuál se queda |
| Falta o se llama distinto una propiedad de la base | Para y pregunta a Pablo. No la vuelvas a crear por tu cuenta |
| Notion no admite un grupo nuevo | Pregunta a Pablo y, con su «sí», añade la opción a «Grupo» con `notion-update-data-source` y repite |
| El `COUNT(*)` no coincide con las filas leídas (`leidas_de_notion`) | **Para.** No escribas: las que faltan saldrían como nuevas y se duplicarían. Pagina otra vez o usa el plan B |
| No hay `node` en el ordenador | Para y díselo a Pablo. Instalar algo es decisión suya |

---

## 10. Plantillas

**Resumen previo (en la conversación, antes del «sí»):**

> Libro: Cuaderno 2026-27. Clases: 4B. Trimestre: 1.º.
> En el libro hay 412 notas por criterio. En Notion: 380 nuevas, 12 cambian, 20 igual.
> 3 casillas dicen «revisar»: van con la nota vacía.
> Sin iniciales: lince-27 y otro más. Van con el usuario.
> En Notion pero ya no en el libro: 1 fila. No la toco salvo que me digas.
> Ya revisadas por ti y con la nota cambiada en el libro: 4B|lince-27|T1|MAT.4.3.1. No toco tu casilla «Revisado».
> ¿Las paso? (Son unas 16 llamadas a Notion.)

**Informe final:**

> Hecho. Notas del cuaderno 2026-27: 380 filas nuevas y 12 actualizadas (4B, 1.er trimestre). Comprobado: Notion tiene las 412 del libro y ninguna pendiente.
> Para mirar: 3 notas en «revisar» (se deciden en el libro) y 2 alumnos sin iniciales.
> No he tocado «Revisado» ni nada tuyo. He borrado los archivos de trabajo.

(Los números son de ejemplo.)

**Línea para `backend/cuaderno/BITACORA.md`** (sin usuarios, iniciales, notas, direcciones ni enlaces):

> - DD/MM/AAAA · Notas pasadas a Notion (base del curso AAAA-AA): N clases, trimestre T. Nuevas N, actualizadas N, sin cambios N. Incidencias: ninguna / [qué pasó, sin datos de alumnos].

---

## 11. Qué está comprobado y qué no

**Comprobado hoy (30/11/2026):**

- Los nombres de columnas y pestañas de esta guía, contra el código: `PESTANAS` y `PARA_SENECA` en `nucleo/constantes.js` («Resumen»: `aula`, `usuario`, `iniciales`, `curso`, `area`, `codigo`, `criterio`, `trimestre`, `juego`, `n_notas`, `media`, `del_juego`, `nota`, `calificacion`, `origen`, `actualizado`, `nota_maestro`, `copiada`; «Para Séneca»: `grupo`, `aula`, `trimestre`, `usuario`, `iniciales` y una columna por criterio, más `lista` si Pablo la añade). Los valores de `origen` (`media`, `juego`, `revisar`) y la casilla `revisar`, en `actualizarResumen` y `rehacerParaSeneca` (`nucleo/maestro.js`). La tabla de calificaciones, en `calificacionDe` (`nucleo/utiles.js`). El resumen de cada noche, en `resumenDeNoche` (`apps-script/adaptador.js`).
- El programa `leer-libro-para-notion.mjs`, con Node 22, sobre libros **inventados**: un `.xlsx` normal, otro con textos dentro de las celdas y celdas vacías, los mismos datos en `.csv`, y un libro de antes sin la columna `iniciales`. Saca las mismas filas por los tres caminos, no lee la pestaña «Accesos» (puesta a propósito en la prueba), separa bien nuevas, cambian, iguales, solo en Notion y repetidas, y convierte las fechas guardadas como número. También la orden del paso 4 que pasa el base64 a `.xlsx`.
- Las herramientas de Drive y de Notion, en sus descripciones: nombres, parámetros, tandas de hasta 100 páginas, el formato de las fechas (`date:Propiedad:start`), los números como número y el límite del SQL de Notion en los planes sin Notion AI.

**Sin probar:**

- Nada contra Google ni contra Notion de verdad: ni la exportación real del libro a `.xlsx` o `.csv` (supongo que tiene la misma forma que la de la prueba), ni ninguna llamada a Notion.
- Si la aplicación guarda en un archivo los resultados grandes del conector, y a partir de qué tamaño el conector deja de poder traer el libro.
- Si el modo `rows` de Notion devuelve la `url` de cada fila, y cuántas filas devuelve como mucho el modo `sql` en una respuesta (por eso se pagina y se cuenta).
- El programa con «Revisado» y con `grupos_solo_en_notion`: probado aquí con un `existentes.json` inventado, no con una respuesta real de Notion (cómo llega el valor de una casilla).
- El nombre exacto del menú «Descargar» de Hojas de cálculo en español.
