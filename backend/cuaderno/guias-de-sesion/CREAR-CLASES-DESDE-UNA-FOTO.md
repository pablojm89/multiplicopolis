# Crear una clase desde una foto de la lista, con una sesión de Claude

**Resumen (conclusión).** Pablo le da a una sesión de Claude, en **su ordenador** (aplicación de escritorio), **una foto de la lista de una clase** y le pide «créame la clase 4A» o «añade estos alumnos a 5B». La sesión lee la foto, calcula las **iniciales** de cada alumno con las reglas de esta guía, le enseña a Pablo una tabla para que la apruebe y, con su «sí», abre en el Chrome de Pablo la **página del maestro** (la aplicación web propia, solo suya) y pega las iniciales, una por línea y **en el orden de la lista**, en la caja «Lista de la clase». El cuaderno crea un usuario por línea con sus iniciales y su **número de lista** (1, 2, 3…). Pablo imprime las tarjetas y la hoja del maestro. **Los nombres solo existen en la foto y en la conversación:** nunca se escriben en ningún archivo.

Fecha: 30/11/2026. Decisión de Pablo del mismo día: «este paso lo va a hacer siempre una sesión, no yo». **Nada de esto se ha hecho todavía con una clase de verdad.** Lo marcado *(supuesto)* no se ha podido comprobar.

> **Para Pablo, antes de mandar la foto.** En cuanto adjuntas la foto, la imagen entera sube a Claude (a los servidores de Anthropic) y la sesión la ve entera, con todo lo que tenga. Por eso: **recórtala o tápala antes de mandarla, para que solo se vean el número de lista y el nombre** (nada de fechas de nacimiento, teléfonos, direcciones, marcas de apoyo o de NEAE, observaciones). Y mira en los ajustes de privacidad de Claude si tienes activado que tus conversaciones se usen para mejorar el modelo: con listas de alumnos, mejor desactivado. Esto es un tratamiento de datos nuevo (los nombres pasan por un servicio de fuera): tiene que constar en los papeles del paso 1.2 (ver `docs/cuaderno-comun/04-proteccion-de-datos.md`, nota del 30/11).

---

## Antes que nada: los nombres (reglas estrictas)

Esto se lee **antes de mirar la foto** y se cumple de principio a fin.

1. **Los nombres de los alumnos no se escriben en ningún sitio que no sea esta conversación:** ni en un archivo, ni en el repositorio, ni en el `BITACORA.md`, ni en Notion, ni en Google Drive, ni en el portapapeles, ni en la página del maestro, ni en la memoria de la aplicación de Claude, ni en una nota. Tampoco en el texto de una orden de la terminal.
2. **En la página del maestro solo entran iniciales.** Nunca un nombre, ni siquiera «para probar».
3. **De la foto solo se usan el número de lista y el nombre.** La sesión ve la foto entera (no puede no verla): si trae más cosas (fecha de nacimiento, DNI o NIE, teléfonos, direcciones, marcas de apoyo o de NEAE, observaciones), no las repite en el chat, no las usa para nada y **le dice a Pablo que la foto traía más de lo necesario**, para que la próxima vez la recorte (nota de arriba).
4. **La foto ya está en la conversación; de ahí no sale.** La sesión no la copia a ningún otro sitio, no la guarda en ningún archivo y no crea archivos con ella (ni girada, ni recortada, ni ampliada). Si no se lee bien, **pide otra foto** a Pablo.
5. **Nada de herramientas de memoria** («recuerda esto», memoria de Notion, archivos de memoria de la aplicación): esta tarea no deja recuerdos.
6. **Las tarjetas no se miran.** Llevan las contraseñas. Desde que se pulsa el botón de crear hasta que Pablo ha cerrado las tarjetas, la sesión no hace capturas de pantalla ni lee la página (lo mismo que dice [`MONTAR-EL-CUADERNO.md`](MONTAR-EL-CUADERNO.md), regla 7).
7. **La dirección de la página del maestro no se escribe en ningún sitio** (ni en el repositorio, ni en un archivo, ni en la memoria). Pablo la tiene en su marcador «Cuaderno · maestro».
8. **Las contraseñas de Google son de Pablo.** Si la página pide entrar en Google o dar un permiso, lo hace él. La sesión nunca escribe una contraseña ni pulsa «Permitir».
9. **Al terminar**, la sesión le recuerda a Pablo que la foto es suya y que puede borrarla (del chat, del móvil o de donde la tenga), y que esta conversación queda en su historial de Claude hasta que él la borre.

En el `BITACORA.md` del cuaderno solo se apunta algo como «Clase 4A dada de alta con 24 alumnos»: **sin iniciales, sin usuarios, sin nombres** (paso 7).

---

## 0. Qué hace cada uno

| Quién | Hace | No hace |
|---|---|---|
| **La sesión** | Leer la foto, calcular las iniciales, enseñar la tabla, manejar la página del maestro con Claude en Chrome o con el control del ordenador, comprobar el resultado, escribir la línea del `BITACORA.md` | Escribir nombres fuera del chat, mirar las tarjetas, escribir contraseñas, aceptar permisos de Google, imprimir |
| **Pablo** | Dar la foto y decir qué clase es, aprobar la tabla («sí» o correcciones), abrir su marcador si hace falta, pulsar el «Sí» que crea la clase cuando la sesión le dice que la vista previa casa (5A.4), entrar en Google si lo pide, imprimir tarjetas y hoja del maestro, cerrar las tarjetas | — |

Si la sesión no tiene Claude en Chrome ni el control del ordenador, Pablo hace los clics y la sesión le dice, paso a paso, qué pulsar y qué pegar (las iniciales se las da en el chat, en un bloque listo para copiar).

---

## 1. Antes de empezar (2 minutos)

- [ ] **1.1 · Qué clase y qué se quiere.** De lo que diga Pablo saca: el **grupo** (`4A`: número y letra, sin «.º» ni espacios, hasta 8 letras o cifras), el **curso** (1 a 6; normalmente la cifra del grupo) y si es **crear** una clase nueva o **añadir** alumnos a una que ya existe. Si no está claro, pregúntalo antes de mirar la foto.
- [ ] **1.2 · Los papeles.** Con alumnos de verdad, pregunta una vez: «¿Tienes ya el permiso de la dirección, la consulta a la persona delegada y la nota a las familias? ¿Dicen que la lista de clase pasa por una sesión de Claude para sacar las iniciales?» ([`MONTAR-EL-CUADERNO.md`](MONTAR-EL-CUADERNO.md), paso 6.1). Sin un sí, no se mete ningún alumno real. Recuérdale también la nota del principio: la foto, recortada para que solo se vean el número y el nombre.
- [ ] **1.3 · El libro.** Los alumnos reales van **solo** al libro de verdad («Cuaderno 2026-27», en la cuenta personal de Google de Pablo), nunca a «Cuaderno PRUEBA». Para un ensayo con una lista inventada vale el libro de prueba.
- [ ] **1.4 · La herramienta.** Si vas a usar Claude en Chrome, carga antes su habilidad (`chrome-browser`); si vas a usar el control del ordenador, la suya (`computer-use`). Si no tienes ninguna de las dos, sigue igual: Pablo hará los clics (apartado 0).

---

## 2. Leer la foto

- [ ] **2.1 · Saca, en el orden de la lista, el número y el nombre tal cual.** Copia el nombre como está escrito, con sus tildes. Si la lista trae número, usa el suyo; si no, numera por orden de aparición, de arriba abajo.
- [ ] **2.2 · Lo que no se lee bien, se marca; no se inventa.** Una letra dudosa, un apellido cortado, una mancha: pon `(?)` en esa palabra y dilo en la columna «Nota». Mejor preguntar que adivinar.
- [ ] **2.3 · Formato «Apellidos, Nombre».** Las listas de Séneca suelen venir así («García Martín, Ana»): lo que va detrás de la coma es el nombre. Si no hay coma y no está claro qué es nombre y qué es apellido, márcalo «¿orden?» y pregunta.
- [ ] **2.4 · Tachados.** Un alumno tachado o marcado como baja **no se cuenta** y no recibe número. Dilo en la tabla (fila aparte, sin iniciales, con «tachado: no se da de alta») para que Pablo lo vea.
- [ ] **2.5 · Huecos en la numeración.** El cuaderno numera **seguido** (1, 2, 3…, sin huecos). Si la lista de la foto salta un número (por un tachado, por ejemplo), avísalo: desde ese punto, el número del cuaderno no será el de la foto. Lo normal es numerar seguido. Si Pablo quiere el de la foto, se crea igual y después se corrige **en la página**, alumno por alumno: «Alumnos y contraseñas» → el alumno → casilla «N.º de lista» (`lista-ficha`) → «Guardar las iniciales» (`guardar-iniciales`; guarda también el número). La página no deja dos números iguales en la clase. Lo hace Pablo, o la sesión con su «sí». Escribirlo a mano en la columna `lista` de «Alumnos» es solo el camino de reserva: ahí nadie comprueba que no se repita.
- [ ] **2.6 · Añadir alumnos.** Si la foto es la lista entera de una clase que ya existe, pregunta a Pablo cuáles son los nuevos. Los añadidos reciben número **a continuación del mayor de la clase** (si la clase llega al 24, el primero nuevo es el 25), aunque en la lista de Séneca estén en medio. Díselo si es el caso. **Si la clase se dio de alta sin la lista** (nadie tiene número), la página no sigue sola: pide el número de lista del primero que llega (paso 5B.3). Ese número sale de la foto; si la foto no lo trae, pregunta a Pablo.

---

## 3. Calcular las iniciales

### 3.1 · Las reglas, en este orden

1. **Nombre de pila primero, apellidos después**, cada parte en su orden.
2. **Una inicial por palabra.** Las palabras se separan por espacios; un **guion** separa dos palabras («Sánchez-Arjona» cuenta como dos).
3. **No cuentan** estas palabras sueltas, se escriban como se escriban (es una lista cerrada): `de`, `del`, `la`, `las`, `los`, `y`, `i`, `e`, `da`, `das`, `do`, `dos`, `di`, `du`, `van`, `von`, `der`, `den`, `ter`, `ten`. Solo cuando van sueltas: «Delgado», «Ivars» o «Dosal» sí cuentan.
   - **Sí cuentan** (son parte del apellido o del nombre, como en Séneca): `el`, `al`, `le`, `ben`, `bin`, `ibn`, `abu`, `mac`, `mc`, `san`, `santa`.
   - **Cualquier otra palabra suelta de 1 a 3 letras** que no esté en ninguna de las dos listas: **pregunta a Pablo** antes de decidir.
4. **Cada inicial, en mayúscula y con un punto detrás**, todas seguidas, sin espacios: `A.G.M.`
5. **Tildes, diéresis y eñe se conservan** (Á É Í Ó Ú Ü Ñ). Cualquier otra marca (À, Ç, Ö, Ø, Ã…) no la admite el cuaderno: se escribe la letra sin la marca (Ç → C, Ö → O) y se avisa en la «Nota». Un nombre en otro alfabeto: pregunta a Pablo.
6. **Apóstrofo:** la inicial es la primera letra de la palabra («D'Ángelo» → D).
7. **Hasta 12 caracteres**, que es el tope del cuaderno (seis iniciales con su punto). Si un alumno pasa de 12, no recortes por tu cuenta: díselo a Pablo y que él elija qué dejar fuera.

### 3.2 · Ejemplos (inventados)

| Así viene en la lista | Iniciales | Por qué |
|---|---|---|
| Ana García Martín | `A.G.M.` | Una por palabra |
| García Martín, Ana | `A.G.M.` | Séneca: el nombre va detrás de la coma, y en las iniciales va delante |
| María José Pérez de la Rosa | `M.J.P.R.` | Dos nombres; «de» y «la» no cuentan |
| Íñigo Núñez Ávila | `Í.N.Á.` | Tildes y eñe se quedan |
| Lucía Sánchez-Arjona Ruiz | `L.S.A.R.` | Apellido con guion: dos |
| Juan de Dios Ortega Vela | `J.D.O.V.` | «de» no cuenta, tampoco dentro del nombre |
| Pau Ferrer i Vidal | `P.F.V.` | «i» no cuenta |
| Emma van Dijk | `E.D.` | «van» no cuenta; un solo apellido |
| Zoe Van der Berg López | `Z.B.L.` | «Van» y «der» no cuentan |
| Mohamed El Amrani Benali | `M.E.A.B.` | «El» sí cuenta (es parte del apellido) |
| Yerai Lozano | `Y.L.` | Un solo apellido |
| Çağla Öztürk Ruiz | `C.O.R.` | Ç y Ö no caben en el cuaderno: sin la marca, y se avisa |

### 3.3 · Dos iguales en la misma clase

Dentro de una clase no se repiten iniciales (en clases distintas da igual). Si coinciden:

1. Se queda como está **el primero en la lista**.
2. Al **siguiente** se le añade a su última inicial la **segunda letra de su último apellido**, en mayúscula (si el último apellido lleva guion, la de su última parte).
3. Si aun así coincide con alguna ya dada, se le añade **además** a su primera inicial la **segunda letra de su primer nombre**.
4. Si sigue coincidiendo, o la palabra tiene una sola letra, o se pasa de 12: pregunta a Pablo.
5. **Dilo siempre** en la «Nota» de la tabla («distinguido de la n.º 3»).

Ejemplo inventado: n.º 3 «Ana García Martín» → `A.G.M.`; n.º 9 «Alba Gómez Marín» → `A.G.MA.` (segunda letra de «Marín»); n.º 15 «Alicia Gil Mateos» → `A.G.MA.` coincidiría con la 9, así que `AL.G.MA.` (segunda letra de «Alicia»).

Al **añadir** alumnos, compara también con las iniciales que ya tiene esa clase: se ven en la página, pestaña «Alumnos y contraseñas», eligiendo la clase. (La página, además, avisa de las repetidas en la vista previa.)

### 3.4 · Comprobar que el cuaderno las acepta

La regla del cuaderno (`inicialesLimpias`, en `nucleo/utiles.js` y en `maestro/vista.js`): **solo letras (A-Z y Á É Í Ó Ú Ü Ñ), puntos y espacios, con alguna letra, hasta 12 caracteres**, y se guardan en mayúsculas. Las que salen de 3.1 la cumplen siempre; aun así, compruébalo.

Si la sesión tiene terminal y la copia del repositorio en el ordenador de Pablo, puede pasarlas por la misma función del cuaderno. **Solo las iniciales, nunca los nombres**, y sin guardarlas en un archivo:

```
cd "$(git rev-parse --show-toplevel)/backend/cuaderno"
printf 'A.G.M.\nM.J.P.R.\nÍ.N.Á.\n' | node --input-type=module -e 'import { inicialesLimpias } from "./nucleo/utiles.js"; let t = ""; process.stdin.on("data", d => t += d).on("end", () => t.split(/\r?\n/).filter(Boolean).forEach((l, i) => console.log(i + 1, inicialesLimpias(l) === l ? "vale" : "NO VALE")))'
```

(Con las iniciales de la clase en lugar de esas tres.) Cada línea tiene que decir `vale`. Si no hay terminal o no hay copia del repositorio, se comprueba a ojo con la regla de arriba: la vista previa de la página lo vuelve a comprobar.

---

## 4. Enseñar la tabla a Pablo y esperar su «sí»

- [ ] **4.1 · La tabla.** Una fila por alumno, en el orden de la lista, con el número **que le dará el cuaderno**:

  | n.º | Nombre leído | Iniciales | Nota |
  |---|---|---|---|
  | 1 | Ana García Martín | A.G.M. | |
  | 2 | Bruno Díaz L(?)ora | B.D.L. | no se lee bien la segunda letra del apellido |
  | 3 | Alba Gómez Marín | A.G.MA. | distinguida de la n.º 1 |
  | — | ~~Carla Ruiz Peña~~ | — | tachado: no se da de alta |

  (Nombres inventados.) Debajo, en una línea: cuántos alumnos son, el grupo, el curso y si es crear o añadir. Por ejemplo: «24 alumnos, grupo 4A, curso 4.º, clase nueva».
- [ ] **4.2 · Espera.** Nada se toca en la página hasta que Pablo diga **«sí»** a esa tabla. Si corrige algo, se rehace la tabla **entera** y se vuelve a preguntar.
- [ ] **4.3 · Los nombres se quedan aquí.** La tabla solo vive en la conversación. A la página van las iniciales y nada más.

---

## 5. Crear la clase en la página del maestro

La página del maestro tiene dos formas de abrirse: dentro de la hoja («Cuaderno → Abrir la página del maestro») y como **aplicación web propia, solo de Pablo**, en una pestaña normal de Chrome. Esta guía usa la segunda, que es la que una sesión puede manejar. Cómo se publica y cómo se guarda el marcador: [`MONTAR-EL-CUADERNO.md`](MONTAR-EL-CUADERNO.md), pasos 5.1 bis (ensayo) y 6.3 bis (libro de verdad).

- [ ] **5.1 · Abrir la página.** Pide a Pablo que abra su marcador **«Cuaderno · maestro»** **dentro de la pestaña que manejas tú** (con Claude en Chrome, la de tu grupo de pestañas; o que arrastre su pestaña a ese grupo), en el perfil de Chrome con su cuenta personal de Google. *(supuesto: Claude en Chrome solo maneja las pestañas de su propio grupo.)* Solo si no hay otra forma, Pablo pega la dirección en el chat, sabiendo que queda en el historial de la conversación; tú no la repites, no la escribes en ningún archivo y no la guardas en ninguna memoria.
  - *Bien si:* sale la página del maestro, con sus pestañas «Alumnos y contraseñas», «Clases y tarjetas», «Quién ha jugado» y «Fin de curso».
  - Si sale un texto corto que empieza por `{"ok":`, **no es la página**: o la dirección es la de la puerta, o le falta `?pagina=maestro` al final, o Chrome está con otra cuenta de Google. Para y díselo.
  - Si pide entrar en Google o elegir cuenta, lo hace Pablo (con la cuenta del libro).
- [ ] **5.2 · Que sea el libro bueno.** Pregunta a Pablo, en una frase: «¿Es el libro de verdad, «Cuaderno 2026-27»?». Con alumnos reales, nunca «Cuaderno PRUEBA».
- [ ] **5.3 · Pestaña «Clases y tarjetas».** Mira los títulos de las cajas de clase («Clase 4A», «Clase 5B»…):
  - Para **crear**: si ya hay una caja «Clase 4A», **para** y pregunta. Casi siempre lo que Pablo quiere es añadir alumnos, no otra clase.
  - Para **añadir**: tiene que haber **una** caja con ese grupo. Si no hay ninguna o hay dos, para y pregunta.

Los elementos de la página tienen un `id` fijo y un atributo `data-sesion` con el mismo nombre, para encontrarlos sin dudar (por ejemplo `#alta-lista` o `[data-sesion="alta-lista"]`). *(supuesto)* La página de una aplicación web de Apps Script va dentro de un marco de otro dominio: si buscar por `id` con JavaScript no la encuentra, usa las herramientas que leen la página por elementos (buscar, leer la página) o los clics en pantalla. No busques otro camino.

### 5A · Crear una clase nueva

- [ ] **5A.1** Ve a la caja «Dar de alta otra clase» (o «Dar de alta tu primera clase», si el libro aún no tiene ninguna).
- [ ] **5A.2** Rellena:
  - `alta-grupo`: el grupo (`4A`).
  - `alta-curso`: el curso (`4.º`).
  - `alta-lista` («Lista de la clase»): **las iniciales de la tabla aprobada, una por línea, en el mismo orden**, sin números, sin nombres y sin líneas vacías.
  - `alta-alumnos` («¿Cuántos alumnos?»): **déjala vacía**; si tiene un número, bórralo (con la lista no hace falta, y un número que no casa no deja seguir). `alta-reserva` («Tarjetas de reserva»): como venga (2), salvo que Pablo diga otra cosa.
- [ ] **5A.3** Pulsa `alta-ver` («Ver la lista»). Sale la vista previa (`alta-vista`). Léela y compárala con la tabla aprobada, línea a línea:
  - el **mismo número** de alumnos (el título dice «Vista previa: 24 alumnos de la clase 4A (4.º)»);
  - el **mismo orden**: el n.º 1 con las iniciales del 1, el 2 con las del 2… hasta el último;
  - **ningún aviso**. Los avisos tienen su `id`: `alta-pega` (algo impide seguir: falta el grupo, «Una clase tiene entre 1 y 40 alumnos.», un número en «¿Cuántos alumnos?» que no casa), `alta-malas` (líneas que no valen), `alta-repetidas` (iniciales repetidas), `alta-nombre` («¿un nombre?»), `alta-descuadres` (un número escrito que no casa con su puesto) y `alta-avisos` («Ya existe la clase 4A…» o «El grupo 4A empieza por 4 y has elegido el curso 5.º…»).

  Si algo no casa o hay un aviso, **para**: no confirmes y cuéntale a Pablo qué ha salido. Con `alta-avisos`, el botón `alta-confirmar` sale **apagado** y aparece otro, «Crear la clase de todos modos» (`alta-de-todos-modos`): **no lo pulses**. Pulsa «Cancelar» (`alta-cancelar`) o «Seguir cambiando» (`alta-seguir`) y pregunta a Pablo. Solo si Pablo dice expresamente que quiere esa clase así (otra 4A, o ese curso), se usa `alta-de-todos-modos`.
- [ ] **5A.4** Todo casa: dile a Pablo «la vista previa casa con la tabla: 24 alumnos, del 1 al 24; ya puedes crear la clase» y **pídele que pulse él** «Sí, crear la clase con 24 alumnos» (`alta-confirmar`). Así ninguna herramienta tuya devuelve una captura con las tarjetas. Si Pablo prefiere que lo pulses tú, hazlo solo con una herramienta que **no devuelva captura de pantalla** al hacer clic *(supuesto: algunas herramientas de clic devuelven una captura; si no estás segura de la tuya, que lo pulse Pablo)*.
- [ ] **5A.5** Salen las tarjetas. **Desde aquí no mires la pantalla** (regla 6): ni capturas ni leer la página, ni ninguna otra llamada a la herramienta del navegador o del ordenador, hasta que Pablo diga que ha cerrado las tarjetas.

### 5B · Añadir alumnos a una clase

- [ ] **5B.1** En la caja de esa clase, «Añadir alumnos». **No pulses «Crear sus tarjetas»** (el botón de arriba, junto a «¿Cuántos alumnos añado?»): crea alumnos sin iniciales ni número. El camino de la lista es solo `anadir-lista` → `anadir-ver` → `anadir-confirmar`.
- [ ] **5B.2** En `anadir-lista`, las iniciales de los nuevos, una por línea, en el orden de la tabla aprobada.
- [ ] **5B.3** Si sale el aviso `anadir-sin-numeros` («Esta clase se dio de alta sin la lista…»), escribe en `anadir-desde` («N.º de lista del primero que llega») el número de lista del primero de los nuevos (el de la foto, el que aprobó Pablo). Pulsa `anadir-ver` («Ver la lista») y compara: mismo número de alumnos, mismo orden, y los números **siguen al mayor de la clase** (si la clase llegaba al 24, empiezan en el 25), o empiezan en el que escribiste en `anadir-desde`. Ningún aviso (`anadir-pega`, `anadir-malas`, `anadir-repetidas` —también con las que ya había—, `anadir-nombre`, `anadir-descuadres`). Si algo no casa, para: «Seguir cambiando» (`anadir-seguir`) o «Cancelar» (`anadir-cancelar`).
- [ ] **5B.4** Como en 5A.4: pide a Pablo que pulse él «Sí, añadir N alumnos» (`anadir-confirmar`). Salen las tarjetas de los añadidos, cada una con su n.º de lista y sus iniciales: no mires la pantalla (regla 6).

---

## 6. Las tarjetas: las imprime Pablo

- [ ] **6.1 · Pablo.** Imprime **«Imprimir tarjetas»** y **«Imprimir hoja del maestro»**, en el centro y sin guardar la página como archivo. Las tarjetas llevan las iniciales en «Es de:»; la hoja del maestro va **ordenada por número de lista**.
- [ ] **6.2 · Pablo, si quiere.** En «Dirección de la puerta», la dirección de la puerta (la que acaba en `/exec`, de su nota): sus últimas letras salen en cada tarjeta. La pega él, no la sesión.
- [ ] **6.3 · Pablo.** **No cerrar ni recargar con las tarjetas a la vista.** Cuando las tenga impresas: «He terminado con las tarjetas» → «Sí, ya las tengo: cerrar». Si se pierden antes de imprimirlas, no se crea otra clase: «Tarjetas nuevas para toda la clase» (con alumnos añadidos, «Dar una contraseña nueva» en la ficha de cada uno).
- [ ] **6.4 · Pablo.** La hoja del maestro es su llave y su copia de las contraseñas: al cajón. Si quiere, escribe a mano los nombres en el papel; en la página, nunca.

### 6.5 · Comprobar (la sesión, cuando Pablo ha cerrado las tarjetas)

- [ ] En «Clases y tarjetas», la caja de la clase dice **«Clase 4A»**, curso 4, con **N alumnos** (más las tarjetas de reserva sin estrenar, que no cuentan como alumnos).
- [ ] En «Alumnos y contraseñas», con esa clase elegida: **cada alumno con sus iniciales y su número de lista**, del 1 al N sin huecos (o del primero añadido al último), en el orden de la tabla aprobada. Las tarjetas de reserva, sin iniciales ni número.
- [ ] Dile a Pablo solo el resultado: «Clase 4A: 24 alumnos, 24 con iniciales y número, del 1 al 24». No repitas usuarios ni iniciales en el chat.

---

## 7. Al terminar

- [ ] **7.1 · Ningún archivo.** Comprueba que no has creado ningún archivo con la foto ni con nombres (regla 4). Si por error lo hiciste, bórralo y díselo a Pablo.
- [ ] **7.2 · Recuérdale a Pablo:** «La foto es tuya: puedes borrarla del chat y de donde la tengas. Esta conversación queda en tu historial de Claude hasta que la borres».
- [ ] **7.3 · El `BITACORA.md`** (`backend/cuaderno/BITACORA.md`). Pregunta antes a Pablo si quiere que lo apuntes. Escríbelo solo si la sesión tiene la copia del repositorio **y** la rama abierta tiene ese archivo **y** no hay cambios a medias de otra cosa (`git status`); si no, o si Pablo no quiere, dale la línea en el chat (como en [`MONTAR-EL-CUADERNO.md`](MONTAR-EL-CUADERNO.md), paso 7.3). **Solo** algo como:

  ```
  - 30/11/2026 · Clase 4A dada de alta con 24 alumnos (desde la lista, con una sesión).
  ```

  O «3 alumnos añadidos a la clase 5B». Si algo salió distinto de esta guía (un botón con otro nombre, un aviso nuevo), se apunta también, sin datos. **Nunca** iniciales, usuarios, nombres, códigos de clase ni direcciones. Antes de darla por buena, la comprobación de [`MONTAR-EL-CUADERNO.md`](MONTAR-EL-CUADERNO.md), paso 7.2 (el `git diff` con `grep`): no debe salir nada de hoy. Se sube al repositorio solo si Pablo lo dice (mismo documento, paso 7.3).

---

## 8. Si algo falla

| Lo que pasa | Qué hacer |
|---|---|
| **La foto está torcida, borrosa o cortada** (falta el final de la lista, o un margen con los apellidos) | Lee lo que se pueda, marca con `(?)` lo dudoso y pide a Pablo otra foto de lo que falta. No completes nombres de memoria ni por parecido |
| **Hay alumnos tachados o dados de baja** | No se dan de alta. Salen en la tabla como «tachado» para que Pablo lo vea. Ojo con los huecos de numeración (paso 2.5) |
| **Dos fotos de la misma clase** | Si son dos páginas de la misma lista, se juntan en orden y se comprueba la costura (que no se repita ni falte el alumno del corte). Si son dos versiones de la misma lista, pregunta cuál vale; normalmente la más reciente. Nunca se mezclan |
| **La clase ya existe** (hay una caja «Clase 4A», o la vista previa avisa en `alta-avisos` «Ya existe la clase 4A (código …)») | `alta-confirmar` está apagado: no pulses «Crear la clase de todos modos». «Cancelar» (`alta-cancelar`) o «Seguir cambiando» (`alta-seguir`) y preguntar. Casi siempre es añadir alumnos (5B) o, si se perdieron las tarjetas, «Tarjetas nuevas para toda la clase». Una clase de más se quita con «Quitar esta clase» (mientras nadie haya jugado se borra entera), **solo con el «sí» de Pablo** |
| **El número de alumnos no casa** (la vista previa tiene más o menos líneas que la tabla, o la página dice que no casa con «¿Cuántos alumnos?») | No confirmar. Mira si se coló una línea vacía, un tachado o una línea partida en dos. Corregir y volver a pulsar «ver» |
| **El orden no casa** con la tabla | No confirmar. Vaciar la caja, volver a pegar las iniciales en orden y volver a pulsar «ver» |
| **La vista previa avisa** (línea que no vale, iniciales repetidas, «¿un nombre?») | No confirmar. Repasar las reglas del apartado 3 con esa línea; si hay que cambiar unas iniciales, se cambia en la tabla y Pablo vuelve a decir «sí» |
| **El grupo no casa con el curso** (en `alta-avisos`: «El grupo 4A empieza por 4 y has elegido el curso 5.º») | No pulses «Crear la clase de todos modos»: «Seguir cambiando» (`alta-seguir`) y preguntar a Pablo qué curso es |
| **No está la caja «Lista de la clase»** (ni `alta-lista` ni `anadir-lista`) | La versión pegada en el libro es anterior: hay que pegar la nueva ([`MONTAR-EL-CUADERNO.md`](MONTAR-EL-CUADERNO.md), paso 3.3, y la guía humana, apartado 5) y **editar también la implementación «Página del maestro»** a la versión nueva. Hoy no se crea la clase |
| **La extensión Claude en Chrome no está** (o no responde) | Si hay control del ordenador, se usa ese (cargando su habilidad). Si no, Pablo hace los clics y la sesión le dicta: qué caja, qué pegar (las iniciales, en un bloque del chat) y qué comprobar en la vista previa |
| **La página pide entrar en Google** o elegir cuenta | Lo hace Pablo, con la cuenta personal del libro. La sesión nunca escribe contraseñas ni pulsa «Permitir» |
| **Sale un texto que empieza por `{"ok":`** en vez de la página | No es la página del maestro: falta `?pagina=maestro`, es la dirección de la puerta, o Chrome está con otra cuenta. Pablo revisa su marcador ([`MONTAR-EL-CUADERNO.md`](MONTAR-EL-CUADERNO.md), paso 6.3 bis) |
| **Google dice que no puede abrir el archivo** | *(supuesto)* Varias cuentas de Google abiertas en ese Chrome. Pablo usa el perfil que solo tiene la cuenta del libro |
| **Se cerraron las tarjetas sin imprimir** | No crear la clase otra vez: «Tarjetas nuevas para toda la clase» en su caja. Los usuarios, las iniciales y los números de lista no cambian |
| **Un alumno no tiene iniciales posibles** (nombre ilegible, otro alfabeto, más de 12 caracteres) | No se crea la clase sin él ni con unas iniciales inventadas: se pregunta a Pablo y se rehace la tabla |
| **Más de 40 alumnos de una vez**, o números de lista por encima de 99 | La página no lo admite. Al crear dice, en `alta-pega`, «Una clase tiene entre 1 y 40 alumnos.»; al añadir, en `anadir-pega`, «Son demasiados: de una vez se añaden entre 1 y 40, y el número de lista llega como mucho al 99.». Ninguna clase debería llegar: lo más probable es que se hayan juntado dos listas. Preguntar a Pablo |
| **Al añadir, sale «Esta clase se dio de alta sin la lista»** (`anadir-sin-numeros`) | Nadie de la clase tiene número de lista. Escribe en `anadir-desde` el número del primero que llega (de la foto, aprobado por Pablo). Sin ese número no se puede añadir desde la lista (5B.3) |
| **La página dice «Falta un permiso del programa: «ver tu dirección de correo electrónico»»** | Al dar permiso al programa quedó sin marcar esa casilla. Lo arregla Pablo: en el libro, «Cuaderno → Preparar», marcando todas las casillas. La sesión no pulsa «Permitir» |
| **La vista previa dice que un número escrito no casa con su puesto** | Se ha colado un número delante de unas iniciales. Las iniciales se pegan sin número: vaciar la caja y volver a pegar |
| **Pablo quiere los números de la foto, con huecos** | Se crea seguida y después se corrige en la página: ficha del alumno → «N.º de lista» (`lista-ficha`) → «Guardar las iniciales» (`guardar-iniciales`), con el «sí» de Pablo (paso 2.5) |

---

## 9. De dónde sale lo que dice esta guía

- **Comprobado en el código el 30/11/2026** (`maestro/maestro.js`, y con las pruebas de `maestro/pruebas/pagina.test.js`, que hacen de sesión): la caja «Lista de la clase» y estos `id`, cada uno con su atributo `data-sesion` igual. Para crear: `alta-grupo`, `alta-curso`, `alta-alumnos`, `alta-reserva`, `alta-lista`, `alta-ver` («Ver la lista»), `alta-vista`, `alta-confirmar` («Sí, crear la clase con N alumnos»), `alta-seguir` («Seguir cambiando»), `alta-cancelar` («Cancelar»), `alta-avisos` y `alta-de-todos-modos` («Crear la clase de todos modos», solo cuando hay avisos). Para añadir: `anadir-sin-numeros`, `anadir-desde`, `anadir-lista`, `anadir-ver`, `anadir-vista`, `anadir-confirmar` («Sí, añadir N alumnos»), `anadir-seguir`, `anadir-cancelar`. Los avisos de la vista previa, con `id` (sin `data-sesion`): `alta-pega`, `alta-malas`, `alta-repetidas`, `alta-nombre`, `alta-descuadres` (y los mismos con `anadir-`). En la ficha del alumno: `lista-ficha` y `guardar-iniciales`. La lectura de la caja (`leerListaDeClase` en `maestro/vista.js`) admite «1. A.G.M.», «1 A.G.M.» y «1) A.G.M.», no cuenta las líneas vacías y avisa de repetidas (también con las que ya tiene la clase) y de números escritos que no casan con su puesto. La página del maestro como aplicación web solo del dueño (`?pagina=maestro`, `esElDueno_` en `apps-script/adaptador.js`), la columna `lista` de «Alumnos» y `nuevaClase` / `anadirAlumnos` con `iniciales` (y `desde`), también en el código.
- Ya comprobados en el código el 30/11/2026: «Clases y tarjetas», «Alumnos y contraseñas», «Quién ha jugado», «Fin de curso», «Dar de alta otra clase», «Dar de alta tu primera clase», «¿Cuántos alumnos?», «Tarjetas de reserva», «Añadir alumnos», «Ya existe la clase …», «El grupo … empieza por … y has elegido el curso …», «Imprimir tarjetas», «Imprimir hoja del maestro», «Dirección de la puerta», «He terminado con las tarjetas», «Sí, ya las tengo: cerrar», «Tarjetas nuevas para toda la clase», «Quitar esta clase», «Es de:», «¿un nombre?» (`pareceUnNombre`, `maestro/vista.js`) y la regla de las iniciales (`inicialesLimpias`, en `nucleo/utiles.js` y `maestro/vista.js`; el tope de 12 está en `nucleo/constantes.js`, `INICIALES`).
- Las reglas para calcular las iniciales (partículas, guion, tildes, cómo distinguir dos iguales) son las fijadas el 30/11/2026; la lista cerrada de partículas, completada el mismo día. Los ejemplos están pasados por `inicialesLimpias`: todos valen y ninguno da «¿un nombre?» (que desde el 30/11 también marca palabras de tres letras que se leen como un nombre, como «ANA» o «LUZ»).
- El libro en la cuenta personal de Google de Pablo: su decisión del 30/11/2026 (`PLAN.md`, apartado 2).
