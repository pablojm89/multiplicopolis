# Lo que ya existe en Educación Física (El Pabellón) y en Verbópolis

**Resumen.** El juego de Educación Física ya tiene, escrito y probado en local, casi todo lo que pide el cuaderno común: una sola hoja de Google con una pestaña de alumnos y otra de notas, envíos que no se pierden ni se duplican, una regla única para convertir lo jugado en nota y un contrato escrito para compartirlo con La Lupa. Le faltan dos cosas: nunca se ha probado con Google de verdad y no tiene contraseñas (hoy las prohíbe a propósito). Verbópolis es lo contrario: ya tiene el «entra con tu personaje y tu contraseña» que Pablo quiere, pero lo hace de una forma que no protege nada, usa nombres escritos a mano, lleva una dirección real de Google y el código del maestro dentro del código público, y da los envíos por buenos sin saber si llegaron. La conclusión es clara: el cuaderno común debe construirse sobre el sistema de Educación Física y tomar de Verbópolis solo la experiencia de entrada y las herramientas del maestro, rehechas con seguridad.

Fecha de este inventario: 29/11/2026.

**Cómo leer este documento.** Todo lo que se afirma está **comprobado**, es decir, leído hoy en el código o ejecutado hoy en esta sesión, salvo lo que lleva la marca **(supuesto)**. En el apartado 1.9 se detalla qué pruebas se han ejecutado y con qué resultado. No se ha tocado ningún servicio real de Google.

---

## 1. Educación Física: El Pabellón

Carpeta: `/home/user/pablojm89/ef-diasdelluvia`. Las piezas que importan aquí son `registro.js` (quién juega, qué ha hecho y cómo se envía), `notas.js` (qué da nota), `backend/apps-script/aula.gs` (el programa que vive dentro de la hoja de Google y recibe los datos), `intercambio/CONTRATO.md` (lo acordado con el otro repositorio), `PRIVACY.md` y `docs/10-registro-y-notas.md`.

### 1.1 Cómo identifica al alumno

No hay nombres ni contraseñas. El archivo de privacidad lo dice con estas palabras: «No hay cuentas con contraseña de alumnos, nombres libres, chat…». Tampoco hay ninguna casilla donde el niño pueda escribir. Hay dos formas de entrar, y el maestro elige cuál en el despacho:

- **Código de lista.** El niño elige curso (1.º a 6.º), grupo (A a D) y número de lista (1 a 35). Eso forma un código como `5B-12`.
- **Alias del paquete de clase de La Lupa.** Si en ese navegador el maestro ya importó en La Lupa su paquete de clase (una lista de alias inventados, con su dibujo), El Pabellón enseña esos alias para que el niño toque el suyo.

En los dos casos el niño elige además uno de ocho personajes ficticios, que solo sirve para jugar.

A partir del código o del alias se calcula un identificador limpio, llamado `studentId`: todo en minúsculas, sin tildes y con guiones en lugar de espacios y signos (por ejemplo, `5B-12` pasa a ser `5b-12`, y un alias como «Agente Relámpago» pasa a ser `agente-relampago`). Esa misma operación está escrita igual en tres sitios: en El Pabellón, en La Lupa y en el programa de la hoja. Por eso un niño que usa el mismo alias en los dos juegos ocupa **una sola fila** en la hoja.

Consecuencias que conviene tener presentes:

- Un niño puede elegir el número o el alias de otro. Nada se lo impide.
- El código de lista y el alias son dos identidades distintas. Si un niño entra un día con `5B-12` y otro con su alias, aparece dos veces en la hoja, y hay que relacionarlo a mano.
- Lo que se juega en la pantalla digital de clase no pertenece a ningún niño: se guarda con el identificador `pantalla`.

### 1.2 Qué guarda en el ordenador

Todo queda primero en el navegador del ordenador que se está usando. Lo principal:

| Dónde (clave del navegador) | Qué contiene |
|---|---|
| `pabellon-jugador` | Quién está jugando: curso, grupo y número, o alias; y el personaje elegido |
| `pabellon-registro` | La lista de anotaciones (hasta 800). Cada una dice cuándo, quién, en qué lugar, qué actividad, qué pasó y unos pocos datos |
| `pabellon-clave` | La clave del despacho del maestro (de 4 a 8 números), guardada de forma que no se puede leer directamente |
| `aula-nube` | La dirección de la hoja y el código de aula. Es una clave **compartida** con los demás juegos |
| `pabellon-nube-…` | El estado de los envíos: último envío confirmado, último aviso de error, cuántas anotaciones se perdieron por falta de sitio |

Cada lugar del juego apunta lo que ocurre con una única orden, `record(lugar, actividad, evento, datos)`. Hoy se anota esto:

- La entrada del alumno al pabellón.
- En el gimnasio (la aventura Equipment Rescue): cada fase terminada y el final, con los intentos y las pistas usadas; y la entrega del balón.
- En la pista (balón prisionero): cada partido, con resultado, puntos, dianas, atrapadas, esquivas, asistencias y rescates.
- En la pantalla de clase: cada reto de la ruleta.
- En el tatami (yoga): cada postura vista y cada secuencia creada o practicada.
- En la pizarra: cada partida del rosco.
- En el aula: cada partida de la oca y del bingo.

Cuando el registro se llena, se borran primero las anotaciones que la hoja ya ha confirmado. Si aun así hubiera que borrar una no enviada, se cuenta y se avisa al maestro.

El despacho permite además descargar el registro de ese ordenador como archivo de hoja de cálculo y borrarlo.

### 1.3 Qué envía y cuándo: el registro en la nube

**Por defecto no sale nada del ordenador.** Solo empieza a enviar cuando el maestro, en el despacho, pega la dirección de su hoja y escribe un código de aula. Esa dirección y ese código se guardan en el navegador, nunca en el código del juego.

Cuando hay hoja conectada, el juego envía **paquetes** (en el código se llaman lotes) con tres clases de cosas:

1. **Alumno** (`student`): el identificador, el código o alias tal como lo ve el maestro, y el curso.
2. **Nota** (`grade`): solo cuando una anotación da nota (ver 1.5). Lleva el criterio, la nota, la calificación, los aciertos y los intentos.
3. **Progreso** (`progress`): las anotaciones tal cual, como evidencia.

Lo que hace bien, y que es justo lo difícil de conseguir:

- **Solo da algo por enviado cuando la hoja contesta «recibido».** Si la hoja contesta con un error, contesta algo ilegible, tarda más de 45 segundos o no hay internet, no se borra nada.
- **Reintenta sola**, esperando cada vez más: 1 minuto, 2, 4, 8 y como mucho 10. También reintenta al volver la conexión, y el maestro tiene un botón «Enviar ahora» que no espera.
- **Repetir un envío no duplica filas.** Cada anotación y cada nota llevan su propio identificador, y la hoja reconoce lo que ya tiene. Si una nota vuelve a llegar, se actualiza su fila en vez de añadir otra.
- **Paquetes pequeños**: como mucho 40 elementos y unas 300 000 letras por envío, para no atascar la hoja.
- **«Probar conexión»** hace dos comprobaciones: que la hoja contesta a una pregunta y que confirma un envío vacío. Si la hoja es una versión antigua que no conoce El Pabellón, lo dice con una frase clara.
- **«Volver a enviar todo»** marca todo como pendiente y lo reenvía; como la hoja no duplica, no pasa nada por pulsarlo.
- **«Recuperar mi progreso»**: desde otro ordenador, el alumno puede traer de la hoja lo que ya tenía (hasta las 800 últimas anotaciones). Lo que llega de la hoja se revisa antes de guardarlo.

### 1.4 Las hojas que usa

Una sola hoja de cálculo de Google con un solo programa dentro (`aula.gs`). El programa crea solo las pestañas que necesita:

| Pestaña | Una fila es… | Columnas | Quién escribe |
|---|---|---|---|
| **Alumnos** | un niño de un aula | fecha, aula, studentId, alias, curso, app | Los dos juegos. `app` dice qué juego lo dio de alta |
| **Notas** | una nota de un criterio en un resultado | fecha, aula, studentId, alias, curso, tipo, unidad, titulo, criterio, calificacion, resultId, nivel, nota, aciertos, intentos, libreta, diagnostico, app | Los dos juegos |
| **Progreso** | todo el progreso de un niño en La Lupa, guardado en trozos | aula, studentId, alias, actualizado, datos… | Solo La Lupa |
| **Registro EF** | una anotación de El Pabellón, legible | fecha, aula, studentId, alias, curso, lugar, actividad, evento, datos, id | Solo El Pabellón |

Detalles que valen mucho:

- Todas las filas llevan el **aula**. Por eso una misma hoja admite varias clases sin mezclarlas (hay una prueba que lo comprueba), aunque el contrato hable de «una hoja por clase».
- El programa obliga a tratar como texto lo que podría estropearse: un «007» no se convierte en 7, un «5-11» no se convierte en una fecha y nada que empiece por «=» se convierte en una fórmula.
- Pablo puede añadir **columnas suyas a la derecha de «Alumnos»** (nombre real, número de Séneca): el programa no las toca.
- Si encuentra una pestaña con el formato antiguo de La Lupa, le añade la columna `app` sin borrar nada. Si encuentra una pestaña con otro formato, no la borra: la aparta con otro nombre.
- Para añadir otro juego hay una tabla dentro del programa (`APPS`) donde cada juego dice qué hace con su progreso. Hoy solo admite dos: `lalupa` y `pabellon`.
- Para Séneca, el propio repositorio propone hacer una tabla dinámica de «Notas» por alumno y criterio, filtrando por juego.

### 1.5 Cómo calcula las notas

Hay **un único sitio** donde se decide qué da nota: la tabla `NOTAS` del archivo `notas.js`. Cada línea de esa tabla dice qué anotación da nota, para qué criterio de evaluación, para qué cursos y cómo se cuentan los aciertos y los intentos. Todo lo que no está en esa tabla viaja a la hoja como evidencia, sin nota.

La escala es la misma que la de La Lupa:

- **Nota = aciertos ÷ intentos × 10**, con un decimal, y **nunca menos de 1**.
- **Calificación**: menos de 5 es IN; de 5 a menos de 6, SU; de 6 a menos de 7, BI; de 7 a menos de 9, NT; 9 o más, SB.
- Para Séneca, el contrato dice que se usa la media redondeada a un número entero de 1 a 10.

Hoy la tabla tiene **una sola línea**: terminar la aventura Equipment Rescue da una nota orientativa del criterio 1.3 de Educación Física (reconocer riesgos y usar el material con seguridad). Los aciertos son las 24 acciones mínimas para terminar y los intentos son las acciones que el niño ha hecho. Ejemplos ejecutados hoy: 24 intentos dan un 10; 25 dan un 9,6 (SB); 30 dan un 8 (NT); 60 dan un 4 (IN).

El código del criterio lleva una letra según el curso: `1.3.a` en 5.º y `1.3.b` en 6.º. **Solo están definidos 5.º y 6.º**: un alumno de 1.º a 4.º no recibe nota de ninguna actividad, solo evidencia.

El propio documento del juego insiste en que estas notas son orientativas: terminar un juego no equivale a superar un criterio, y queda pendiente que Pablo decida qué cuenta y con qué peso.

### 1.6 El contrato de intercambio

`intercambio/CONTRATO.md` es un documento corto, vigente desde el 20/11/2026, que deben leer los dos repositorios (el de Educación Física y el de Multiplicópolis y La Lupa) antes de tocar el registro, las notas o la hoja. Fija ocho cosas:

1. **Para qué**: una sola hoja, un solo programa, una sola dirección y un código de aula; cada niño, una sola fila; todas las notas, en la misma pestaña y con la misma escala. Dice además que **Notion no puede ser el destino**, porque para escribir en Notion desde una página web habría que dejar a la vista su clave secreta.
2. **Identidad**: nunca un nombre; el identificador se calcula igual en los tres sitios; se prefiere el alias del paquete de clase y, si no lo hay, el código de lista.
3. **Código de aula**: lo inventa el maestro (por ejemplo, `5B-2027`), es el mismo en todos los ordenadores y juegos de esa clase, **no es una contraseña** y nunca se escribe en un repositorio.
4. **El idioma en que hablan el juego y la hoja** (lo llaman protocolo, versión 2): qué se envía, qué contesta la hoja, que solo un «recibido» cuenta, que repetir no duplica, cómo se prueba la conexión y cómo se recupera el progreso. También los límites de tamaño.
5. **La hoja**: las cuatro pestañas y sus columnas.
6. **Lo que comparten los juegos dentro del navegador**: como todas las webs se publican bajo la misma dirección de GitHub, comparten la memoria del navegador. Se reserva el prefijo `aula-` para lo común: `aula-nube` (la conexión con la hoja) y `aula-clase` (el paquete de clase). Regla: cada juego puede leer lo común y lo suyo, y **nunca escribe en lo de otro juego**.
7. **Privacidad**: qué sale del ordenador y qué no (ver 1.7).
8. **El encargo de ilustraciones**, que no afecta al cuaderno.

Junto al contrato hay una lista, `PARA-MULTIPLICOPOLIS.md`, con siete cambios que El Pabellón pide al otro repositorio (usar el programa único, leer y escribir la conexión compartida, guardar el paquete de clase en el sitio compartido…). La lista termina con «Hecho: nada todavía». **Comprobado hoy**: sigue sin aplicarse. En el repositorio de Multiplicópolis solo existe el programa antiguo de La Lupa, y La Lupa no lee ni escribe las claves compartidas. Es decir, hoy el sistema «común» solo existe en el lado de Educación Física.

### 1.7 Cómo trata la privacidad

Es, con diferencia, el repositorio más cuidadoso:

- **Qué sale del ordenador**, y solo con la hoja conectada: el identificador, el alias o código de lista, el curso, las notas por criterio y las anotaciones del juego. **No salen**: nombres, los dibujos del paquete de clase, la clave del despacho ni las partidas a medias.
- **El código de lista y el alias siguen siendo datos personales** para quien tenga la lista de clase. El documento lo reconoce.
- **La correspondencia con los nombres reales** vive solo en la hoja de Pablo o en papel.
- **La clave del despacho** solo sirve para que el alumnado no abra el despacho en ese ordenador. El documento dice expresamente que no es una protección de datos.
- **Antes de publicar** se ejecuta una comprobación automática (`scripts/check-public-content.mjs`) que rechaza hojas de cálculo, bases de datos, carpetas con nombres como «alumnos», correos personales y claves conocidas. Se ejecuta antes de cada confirmación de cambios y otra vez al publicar. El propio documento avisa de que no sustituye a la revisión a mano.
- **Antes de usarlo con alumnado real** pide: hoja en la cuenta educativa del centro, permiso de la dirección, consulta al delegado de protección de datos y familias informadas.
- Deja escritas dos debilidades sin resolver: el código de aula no es una contraseña (quien conozca la dirección puede añadir filas falsas) y «recuperar mi progreso» solo pide el código o el alias.

### 1.8 Qué reglas de trabajo tiene

Web sin dependencias, en módulos, como los demás juegos. Dos diferencias con el repositorio de Multiplicópolis: los comentarios del código están en inglés, y existe un archivo `package.json` que no instala nada y solo guarda las órdenes para lanzar las pruebas.

### 1.9 Qué está probado y qué no

Ejecutado hoy, con Node 22:

| Prueba | Qué comprueba | Resultado hoy |
|---|---|---|
| Batería completa (`npm test`) | 133 pruebas de todo el juego | 132 pasan, 1 se salta, 0 fallan |
| `tests/registro-nube.test.js` (12 pruebas) | La forma exacta de cada envío; que solo un «recibido» borra de la lista de espera; las esperas crecientes; el rechazo parcial; que sin hoja conectada no sale nada; los paquetes de 40; el recorrido completo contra el programa de la hoja sin duplicar; la recuperación en otro dispositivo y su revisión; la identidad por alias o por código; el límite de 800 | Pasan las 12 |
| `tests/aula-gs.test.js` (9 pruebas) | El programa real de la hoja, ejecutado sobre unas hojas simuladas que imitan lo que hace Google con números, fechas y fórmulas: una fila por niño venga del juego que venga; una nota por resultado y criterio; límites; hoja ocupada; textos peligrosos; ampliación de una hoja antigua | Pasan 8 y 1 se salta |
| La misma, indicándole dónde está el repositorio de Multiplicópolis | Que el programa nuevo responde y escribe **lo mismo** que el antiguo de La Lupa | Pasan las 9 |
| `tests/notas-browser.mjs` (recorrido en un navegador real contra una hoja simulada; ejecutado sobre una copia para no tocar el repositorio) | Despacho, conexión, entrada con alias, una misión, envío, reenvío, fallo y recuperación | **Falla a mitad.** Pasa la primera parte (el despacho ofrece la conexión de La Lupa, «Conexión correcta», entrada con alias sin ninguna casilla de texto). Se detiene al llegar al gimnasio porque busca un botón (`#switch-room`) que ya no existe en el juego: la prueba se quedó anticuada cuando cambió el gimnasio |

Hay además un servidor de pruebas, `tests/servidor-hoja.mjs`, que se arranca en el propio ordenador y contesta igual que la hoja de Google, ejecutando el programa real. Es exactamente la herramienta que el cuaderno común necesita para probarse sin Google.

**Lo que no está probado**: nada se ha probado con Google de verdad. Lo dicen el `backend/README.md` y `PRIVACY.md` con fecha 20/11/2026, y no hay nada posterior en el repositorio que lo cambie. El punto más delicado es justo el primero de su lista de comprobaciones pendientes: que el navegador pueda **leer** la respuesta de la hoja. Si en Google real no pudiera, la lista de espera no se vaciaría nunca (no se perdería nada, pero habría que confirmar de otra manera). Tampoco está probado con 25 ordenadores a la vez.

### 1.10 Puntos débiles encontrados

- Sin contraseña, cualquiera puede entrar como otro y cualquiera puede pedir el progreso de otro.
- Quien conozca la dirección de la hoja puede escribir filas falsas en cualquier aula. No hay lista de aulas válidas.
- La pestaña «Alumnos» solo añade: si un niño cambia de curso o de alias, su fila antigua no se actualiza.
- Las notas solo existen para 5.º y 6.º.
- El juego recorta el código de aula a 20 letras, pero la hoja y el contrato admiten 30. Un código largo se guardaría recortado.
- Para recuperar el progreso de un niño, el programa lee entera la pestaña «Registro EF». Con muchas filas puede volverse lento **(supuesto)**.
- `registro.js` mezcla lo que serviría a cualquier juego (identidad, lista de espera, envío) con lo que es solo de Educación Física (el resumen de partidos y posturas). Para reutilizarlo hay que separar las dos partes.

---

## 2. Verbópolis

Carpeta: `/home/user/pablojm89/verbopolis`. Son tres archivos (`index.html`, `app.js`, `styles.css`) y un solo cambio guardado en el historial, del 12/06/2026. **No hay pruebas, ni documentación, ni documento de privacidad, ni el programa de la hoja**: el programa que recibe los datos solo existe, si existe, dentro de la hoja de Google de Pablo.

### 2.1 Cómo identifica al alumno

Es el único de los juegos revisados que ya tiene «usuario y contraseña»:

- En la pantalla de entrada aparecen las tarjetas de **todos** los personajes creados, con su nombre a la vista, y un filtro por grupo (5.ºA, 5.ºB, 6.ºA, 6.ºB).
- El propio niño crea su personaje escribiendo «Tu nombre o alias» (hasta 32 letras) y «Tu contraseña secreta» (hasta 24). El texto de ayuda dice: «Usa tu nombre de pila, iniciales o un alias». La contraseña es opcional.
- Para entrar, el niño toca su tarjeta y escribe la contraseña. Si la olvida, el mensaje le dice que se la pida al maestro, y el maestro puede verla y cambiarla desde su zona.
- Por dentro, cada personaje tiene un identificador al azar que no tiene relación con el nombre, ni con el número de lista, ni con los alias de los otros juegos.

Problemas de esta forma de hacerlo:

- **La contraseña no protege.** Se guarda en el navegador con un disfraz que se deshace en un segundo (el propio código lo admite: «evita el cotilleo casual, no es cifrado fuerte»). La comprobación la hace el navegador, no la hoja.
- **La contraseña viaja a la hoja tal cual**, en un campo llamado `clave`, cada vez que se crea o se cambia un personaje.
- **La hoja devuelve las contraseñas.** Para que los personajes aparezcan en todos los ordenadores, el juego pide a la hoja la lista de alumnos, y esa lista incluye la contraseña de cada uno. Cualquiera que conozca la dirección puede pedir la misma lista.
- **Nombres escritos a mano.** Es muy probable que los niños escriban su nombre real **(supuesto)**, y ese nombre viaja en cada envío.
- **El código de la zona del maestro está escrito dentro del código público.** Cualquiera que abra el archivo lo lee.

### 2.2 Qué guarda en el ordenador

Todo con el prefijo `verbopolis-`: los ajustes (dirección de la hoja y código de aula), los grupos, la lista de personajes con sus contraseñas disfrazadas, las misiones y las evaluaciones que crea el maestro, el nivel máximo permitido a cada grupo, la lista de espera de envíos y, por cada personaje, su progreso completo.

El progreso de un personaje incluye: puntos de experiencia, aciertos e intentos totales, rachas, estrellas por nivel, **dominio de cada tiempo verbal** (aciertos e intentos), aciertos por verbo, la lista de errores pendientes de repasar, insignias, un diario de actividad y las evaluaciones hechas, con cada respuesta dada.

### 2.3 Qué envía y cómo

- **Lleva escrita en el código una dirección real de una hoja de Google**, que se usa si el maestro no pone otra. Este repositorio es público. Esa dirección no se copia en este documento.
- El código de aula es opcional y viene vacío.
- **Envía mucho**: un aviso por cada entrada, por **cada respuesta** (verbo, tiempo, persona, lo que escribió el niño, la solución y si acertó), por cada nivel, partida y evaluación terminados, y además una «foto» completa del progreso. Cada aviso lleva el nombre del alumno, su grupo y su dibujo. Salen en paquetes de 25.
- **Da el envío por bueno sin saber si llegó.** Usa una forma de enviar en la que el navegador no puede leer la respuesta, y borra el paquete de la lista de espera en cuanto sale. Si la hoja lo rechaza o falla, esos datos se pierden sin aviso. Solo se conservan si no hay conexión en absoluto.
- **Lee de la hoja** con una técnica antigua que consiste en cargar la respuesta como si fuera un trozo de programa. Así pide la lista de alumnos, el progreso de un alumno, el progreso de toda la clase y la configuración del maestro.
- **Cuando hay dos versiones del progreso, gana la más reciente y sustituye entera a la otra.** No se mezclan. Si un niño juega en dos ordenadores sin conexión, lo de uno de los dos se pierde.
- Al cerrar la pestaña hace un último envío de la «foto» del progreso.
- El maestro puede **publicar su configuración** (misiones, evaluaciones, límites por grupo) para que llegue a todos los ordenadores.

### 2.4 Las hojas que usa

**No se puede saber desde el repositorio**: el programa de la hoja no está guardado en él. Por lo que el juego pide y envía, la hoja tiene que guardar al menos la lista de alumnos con su contraseña, el progreso de cada alumno, los avisos recibidos y la configuración del maestro **(supuesto)**.

### 2.5 Cómo calcula las notas

- En las evaluaciones que crea el maestro: **nota = aciertos ÷ preguntas × 10**, con un decimal. Puede ser 0. No hay mínimo de 1.
- No hay criterios de evaluación, ni calificación IN/SU/BI/NT/SB, ni ninguna mención a Séneca.
- El maestro ve una tabla por evaluación (alumno, nota, aciertos, fecha) con la media del grupo, y puede descargar dos archivos: las notas y un resumen del aula.

### 2.6 Qué está probado

Nada dentro del repositorio: no hay ninguna prueba. **No he abierto Verbópolis en un navegador, a propósito**: nada más arrancar pide la lista de alumnos y la configuración a la dirección real que lleva escrita, y eso sería consultar datos que pueden ser de niños reales. Todo lo dicho de Verbópolis sale de leer su código.

---

## 3. Los dos juegos, lado a lado

| | Educación Física (El Pabellón) | Verbópolis |
|---|---|---|
| Cómo entra el alumno | Elige código de lista o alias; no escribe nada | Escribe su nombre y una contraseña |
| Identificador | Calculado a partir del código o alias; igual en todos los juegos | Al azar; no coincide con nada |
| Contraseña | No hay (prohibida a propósito) | Sí, pero no protege y viaja a la vista |
| Nombres reales | Nunca | Probablemente sí **(supuesto)** |
| Dirección de la hoja | La pega el maestro; nunca en el código | Escrita en el código público |
| Clave del maestro | Propia de cada ordenador, guardada de forma ilegible | La misma para todos, escrita en el código público |
| Envío | Solo borra de la lista de espera con el «recibido» de la hoja | Borra al salir, sin saber si llegó |
| Repetir un envío | No duplica | No se sabe (depende de un programa que no está en el repositorio) |
| Progreso en dos ordenadores | Se suman las anotaciones | Gana el más reciente; lo otro se pierde |
| Qué envía | Una anotación por cada hito del juego | Un aviso por cada respuesta, más la foto del progreso |
| Notas | Aciertos ÷ intentos × 10, mínimo 1, con criterio y calificación | Aciertos ÷ preguntas × 10, sin criterio |
| Hojas | Alumnos, Notas, Progreso, Registro EF | Desconocidas |
| Pruebas | 21 pruebas del registro y la hoja, todas pasan; la de navegador está anticuada | Ninguna |
| Probado con Google real | No | Parece que sí está en uso **(supuesto)** |
| Documentación | Contrato, privacidad, guía de puesta en marcha | Ninguna |

---

## 4. Lo mejor de cada uno que debería heredar el cuaderno común

### De Educación Física (la base)

1. **El envío con acuse de recibo.** Nada se da por enviado hasta que la hoja lo confirma; mientras tanto se guarda y se reintenta solo. Es lo más valioso de todo y ya está escrito.
2. **Repetir no duplica.** Cada nota y cada anotación llevan su identificador, y la hoja reconoce lo que ya tiene.
3. **Una hoja, un programa, una dirección**, con la columna `app` para saber de qué juego viene cada fila y la columna `aula` para que quepan varias clases.
4. **El reparto de pestañas**: «Alumnos» (una fila por niño), «Notas» (una fila por nota y criterio, todas con la misma escala) y una pestaña legible de evidencias por juego. La pestaña «Notas» ya tiene la forma que necesita la herramienta que lleva las notas a Séneca: alumno, criterio, nota.
5. **Una sola tabla que decide qué da nota** y una sola escala. Añadir una nota nueva es añadir una línea, su prueba y una fila en el documento con lo que Pablo ha decidido.
6. **Las columnas propias de Pablo a la derecha de «Alumnos»** (nombre real, número de Séneca), que el programa respeta. Es el puente natural hacia Séneca sin que los nombres pasen nunca por los juegos.
7. **La tabla `APPS`** del programa de la hoja: añadir Multiplicópolis, Matemópolis o Verbópolis es añadir una línea que dice qué hace ese juego con su progreso.
8. **La protección de la hoja**: todo como texto, nada se convierte en fórmula, límites de tamaño, y lo que no tiene buena forma se rechaza diciendo por qué.
9. **La forma de probar sin Google**: el programa real ejecutado sobre hojas simuladas, un servidor de pruebas en el propio ordenador que habla igual que la hoja, y una prueba que compara el programa nuevo con el antiguo para demostrar que no rompe nada.
10. **La conexión compartida entre juegos** (`aula-nube`): Pablo conecta la hoja una vez por navegador y vale para todos.
11. **Las reglas de privacidad**: nada sale hasta que el maestro conecta la hoja; la dirección y el código de aula nunca están en el código; hay una comprobación automática antes de publicar.
12. **La costumbre del contrato escrito**, con una lista de cambios pedidos al otro repositorio.
13. **Los botones del despacho**: probar conexión, enviar ahora, volver a enviar todo, quitar la conexión, pendientes y último envío confirmado.

### De Verbópolis (la experiencia, no el mecanismo)

1. **La entrada que Pablo pide**: el niño elige su personaje y escribe su contraseña secreta; si la olvida, se la pide al maestro, que puede cambiarla.
2. **La lista de clase vive en la hoja** y aparece sola en cualquier ordenador o tableta, sin importar ningún archivo antes. El paquete de clase de La Lupa obliga hoy a importarlo navegador por navegador.
3. **La configuración del maestro que llega a todos los ordenadores**: misiones, evaluaciones y límites por grupo.
4. **Las evaluaciones creadas por el maestro**, con nota automática sobre 10.
5. **El panel de aula**: resumen de la clase, tabla de colores con el dominio de cada tiempo verbal y aviso de los errores más repetidos.
6. **El perfil de aprendizaje**: aciertos e intentos por contenido (aquí, por tiempo verbal y por verbo). Es la misma idea que necesita Matemópolis.
7. **El último envío al cerrar la pestaña** y el mensaje «tu progreso ha viajado contigo».
8. **La descarga de notas** para el maestro.

---

## 5. Lo que chocaría

1. **Contraseñas contra «sin cuentas».** Pablo pide usuario y contraseña. El Pabellón y La Lupa los prohíben por escrito. Hay que decidirlo una vez y cambiar los documentos de privacidad de los dos repositorios. Además, hacerlo bien exige lo contrario de lo que hace Verbópolis: la contraseña la tiene que comprobar la hoja, la hoja no puede devolverla nunca a un navegador, y la contraseña no puede viajar ni guardarse a la vista en el ordenador del aula.
2. **¿El maestro ve la contraseña o solo la cambia?** En Verbópolis el maestro la lee. Si Pablo necesita poder decirle a un niño cuál era, la hoja tiene que guardarla legible en una columna (solo para él). Si le basta con poner una nueva, se puede guardar de forma ilegible. Son dos diseños distintos.
3. **Nombres escritos contra «nunca un nombre».** Verbópolis deja escribir el nombre; los otros dos no tienen ni una casilla de texto. En el cuaderno común, el nombre real debería estar solo en la columna de Pablo.
4. **Tres identidades para el mismo niño.** Identificador al azar en Verbópolis, alias en La Lupa y código de lista en El Pabellón. Para que los juegos estén interconectados hace falta una sola: el usuario del cuaderno. Lo que Verbópolis ya tenga guardado habría que enlazarlo a mano, una vez, o darlo por perdido.
5. **Dos idiomas distintos para hablar con la hoja.** El de Verbópolis y el de El Pabellón no se entienden. Verbópolis tendría que pasarse al del contrato.
6. **Dirección y clave del maestro dentro del código** (Verbópolis) contra «nunca en el código» (contrato). Sin discusión posible: fuera del código.
7. **Dos escalas de nota.** Verbópolis permite un 0 y no usa criterios; la escala común tiene mínimo 1, criterio y calificación. Las evaluaciones de Verbópolis necesitarían un criterio de Lengua para poder ir a «Notas».
8. **Notas solo para 5.º y 6.º.** La regla de la letra del criterio no cubre 1.º a 4.º. Matemópolis (3.º y 4.º) y Multiplicópolis no podrían dar nota hasta ampliarla.
9. **Tres formas de guardar el progreso.** La Lupa lo guarda en trozos y lo mezcla dato a dato; El Pabellón, una fila legible por anotación; Verbópolis, una foto que sustituye a la anterior. La tabla `APPS` permite que cada juego tenga la suya, pero la de «gana el más reciente» pierde datos y no debería heredarse.
10. **Cantidad de envíos.** Un aviso por cada respuesta, con 25 niños y varios juegos, puede llenar la hoja y rozar los límites diarios de Google **(supuesto)**. Lo prudente es enviar resúmenes (como El Pabellón) y dejar el detalle de cada respuesta dentro del progreso.
11. **Una hoja por clase o una sola para todo.** El contrato dice una por clase; Pablo habla de un cuaderno. El programa ya admite varias aulas en una hoja, así que es una decisión de Pablo, no un obstáculo.
12. **El código de aula no protege.** Hoy cualquiera con la dirección puede escribir y puede leer el progreso de un alias. Con usuarios y contraseñas esto se puede cerrar, pero cambia el contrato.
13. **La memoria compartida del navegador** solo funciona si todos los juegos se publican bajo la misma dirección de GitHub. Y tiene un reverso: cualquier juego puede leer lo que guarda otro. Lo que sea secreto no puede vivir ahí.
14. **Ordenadores compartidos.** El Pabellón recuerda al último jugador hasta que pulsa «No soy yo». Con contraseña habría que cerrar la sesión de otra manera y no dejar el progreso de un niño al alcance del siguiente.
15. **Hoy hay cuatro receptores distintos**: el de Multiplicópolis, el antiguo de La Lupa, el nuevo `aula.gs` (que aún no está en el otro repositorio) y el de Verbópolis (que no está en ningún repositorio). El cuaderno común tiene que dejarlo en uno.
16. **Costumbres distintas entre repositorios**: comentarios en inglés y un `package.json` en El Pabellón; español y nada de eso en Multiplicópolis. La pieza común tiene que seguir una sola costumbre.
17. **Notion.** El contrato ya lo descarta como destino directo de los juegos. Si Pablo quiere ver las notas en su cuaderno de Notion, tendrá que ser un paso aparte que parta de la hoja, no de los juegos.

---

## 6. Lo que no se ha podido comprobar

- Nada con Google real: ni el programa de El Pabellón ni el de Verbópolis.
- Si la dirección escrita en Verbópolis sigue activa y si tiene datos de alumnos reales. No se ha consultado a propósito.
- Qué pestañas y columnas tiene la hoja de Verbópolis, porque su programa no está en el repositorio.
- Si Verbópolis funciona hoy en un navegador (no se ha abierto, por el motivo de 2.6).
- La segunda mitad del recorrido en navegador de El Pabellón (misión, envío, reenvío, fallo y recuperación), porque la prueba está anticuada. Esa misma lógica sí pasa en las pruebas sin navegador.
- El comportamiento con 25 ordenadores enviando a la vez.
- Si todos los juegos se publican bajo la misma dirección de GitHub. El contrato lo afirma para dos de ellos; para Verbópolis es **(supuesto)**.

## 7. Preguntas para Pablo

1. ¿Verbópolis se está usando ahora con alumnado real, con la dirección que lleva escrita en el código? Si es así, conviene desactivar esa dirección en Google cuanto antes, porque cualquiera que lea el código público puede pedirle la lista de alumnos con sus contraseñas.
2. ¿Puedes copiar al repositorio el programa que hay dentro de la hoja de Verbópolis (sin la dirección)? Sin él no se sabe qué guarda ni cómo.
3. Cuando un niño olvide su contraseña, ¿necesitas poder **verla** o te basta con **ponerle una nueva**?
4. ¿Con qué quieres que entre el niño: un alias que tú repartes, su código de lista o un usuario que él elige? En cualquier caso, sin nombre real.
5. ¿Una sola hoja para todas tus clases o una hoja por clase?
6. ¿Hay que conservar el progreso que ya exista en Verbópolis o se puede empezar de cero?
7. ¿Qué criterio de Lengua corresponde a las evaluaciones de Verbópolis, y cómo se nombran los criterios de 1.º a 4.º para Matemópolis y Multiplicópolis?
8. ¿Están todos los juegos publicados bajo la misma dirección de GitHub?
