# 01 · Lo que ya hay en Multiplicópolis y en La Lupa

**Resumen (conclusión).** Los dos juegos guardan casi todo en el propio dispositivo y cada uno tiene su manera de mandar datos a una hoja de Google, pero las dos maneras son incompatibles entre sí. Multiplicópolis ya tiene «usuario y contraseña», pero mal resueltos: la contraseña se guarda sin proteger, viaja a Google junto al nombre, y el juego da por enviado lo que nadie ha confirmado. La Lupa tiene la parte de envío bien hecha (confirma, no duplica y junta lo de dos dispositivos), pero no tiene contraseña: con saber el alias de un compañero basta para bajarse su ficha. **La nube de La Lupa no se ha probado nunca con un Apps Script de verdad**, y de la de Multiplicópolis no tenemos ni el programa de servidor: no está en el repositorio. El cuaderno común puede tomar el protocolo de La Lupa como base y añadirle lo que le falta (contraseña por alumno, clave de aula, grupos y exámenes del maestro), sin tocar lo que ya hay guardado en las tabletas.

Fecha: 29/11/2026.

**Cómo leer este documento.**

- **Comprobado** = lo he ejecutado hoy o lo he leído hoy en el archivo que se cita.
- **(supuesto)** = deducción mía que nadie ha comprobado.
- **Sin probar en real** = funciona contra un servidor de pruebas en este ordenador, pero no contra Google.

Palabras que se usan (se definen una vez):

- **Memoria del navegador:** el sitio del propio dispositivo donde una página web guarda datos (`localStorage`). No viaja a internet. Si se borran los datos del navegador, se pierde.
- **Apps Script:** un programa pequeño que vive dentro de una hoja de cálculo de Google y recibe lo que le mandan los juegos.
- **Cola:** la lista de envíos que están esperando a salir (por ejemplo, porque no había internet).
- **Alias:** el nombre inventado con el que el alumno aparece en el juego.
- **Código de aula:** una palabra que escribe el maestro en cada dispositivo para separar una clase de otra dentro de la misma hoja.

**Qué he ejecutado hoy** (detalle en el anexo):

1. El programa de servidor de La Lupa (`backend/apps-script/la-lupa.gs`), tal cual está en el repo, sobre unas hojas simuladas: 6 comprobaciones, las 6 correctas.
2. La Lupa en un navegador, jugando un caso entero con el jugador automático contra ese servidor de pruebas, sellándolo y recuperando al detective en un «segundo dispositivo».
3. Multiplicópolis en un navegador, con todo lo que saliera hacia internet cortado y anotado (para ver qué intenta enviar **sin que llegue nada** a la hoja real de Pablo): crear perfil, entrar, un entrenamiento y un examen.
4. Una pregunta de solo lectura a la dirección del servidor de Multiplicópolis que está escrita en el juego (la misma pregunta que hace el juego al abrirse).

Todos los nombres y claves de las pruebas son inventados. Este documento no contiene direcciones de hojas, contraseñas ni identificadores de despliegue.

---

## 1. Vista rápida

| | Multiplicópolis | La Lupa |
|---|---|---|
| Qué es | Tablas y multiplicación, de 1.º a 6.º | Detectives de Lengua, 5.º y 6.º |
| Carpeta | `apps/multiplicopolis/` | `apps/la-lupa/` |
| Estado | Publicado. Pablo lo llama «un borrador» (28/11). Pendiente de mudarse a un repo propio | Publicado. La nube está hecha pero «todavía NO está lista para usarla con alumnado real» (`NUBE.md`) |
| Cómo se llama a sí mismo al enviar | `app: "multiplicopolis"` | `app: "lalupa"` |
| Prefijo de lo guardado en el navegador | `multiplicopolis-` | `lalupa-` |
| Quién es el alumno | Un perfil con **nombre o alias + grupo + contraseña** | Un perfil con **alias + curso**. Sin contraseña |
| Identificador que viaja | Un código al azar que se crea en cada dispositivo | El alias «normalizado» (sin mayúsculas ni tildes) |
| Cómo entra el maestro | Un código de maestro **escrito en el programa**, que es público | Un PIN **opcional** que el maestro pone en cada dispositivo |
| Envío a la hoja | Protocolo 1: no puede saber si llegó | Protocolo 2: solo da por hecho lo que el servidor confirma |
| Programa de servidor | **No está en el repo** | `backend/apps-script/la-lupa.gs` |
| Nota | Solo la de los exámenes (0 a 10, sin criterio) | Por criterio de evaluación (1 a 10), en casos, encargos y Academia |
| Séneca | Nada | Tabla ordenada por n.º de lista y botón para copiar cada columna |

Los dos juegos se sirven desde la misma dirección de internet (`pablojm89.github.io`), y por eso comparten el mismo «cajón» de memoria del navegador, separados solo por el prefijo. Esto vale también para los juegos que están en otros repos de Pablo (leído en `docs/mudanza-multiplicar/README.md`; es la norma general de los navegadores; no lo he probado en la web publicada). Tiene dos consecuencias: una sesión común podría servir para todos los juegos sin volver a escribir la contraseña, y cualquier juego puede leer lo que guardan los demás.

---

## 2. Multiplicópolis

Fuentes: `apps/multiplicopolis/app.js`, `index.html` y `CLAUDE.md`; `backend/README.md`; `docs/mudanza-multiplicar/`. El juego **no tiene `PLAN.md` ni `BITACORA.md`** (comprobado): lo que Pablo ha dicho de él está en la bitácora de La Lupa y en la nota de la mudanza.

### 2.1 Qué guarda en el navegador

Comprobado ejecutando el juego y leyendo después la memoria del navegador.

| Clave | Qué es | Forma |
|---|---|---|
| `multiplicopolis-students` | Todos los perfiles de ese dispositivo, con todo su historial | Lista. Cada alumno: `id`, `name`, `group`, **`password` (sin proteger)**, `avatar` (un emoji), `xp`, `attempts` (cada reto, con todas las respuestas), `mistakes` (`{"7x8": 2}`), `mastery` (porcentaje por tabla), `levels` (estrellas y mejor marca por nivel), `bestStreak`, `days` (racha de días), `examsDone`, `badges`, `createdAt`, `updatedAt` |
| `multiplicopolis-groups` | Los grupos | Lista de textos. Por defecto, ocho: de «3.ºA» a «6.ºB» |
| `multiplicopolis-settings` | Ajustes del dispositivo | `backendUrl` (dirección del servidor), `classCode` (código de aula), `accessible`, `quiet` |
| `multiplicopolis-missions` | La misión del día de cada grupo | Un objeto por grupo: `title`, `tables`, `rounds`, `content`, `spec` |
| `multiplicopolis-exams` | Los exámenes que crea el maestro | Lista: `id`, `title`, `group`, `tables`, `n` (preguntas), `content`, `spec`, `timer`, `createdAt` |
| `multiplicopolis-grades` | Las notas de los exámenes | Lista: `id`, `examId`, `title`, `studentId`, `name`, `group`, `at`, `tables`, `total`, `correct`, `grade`, `answers` (leído en el código: en la prueba quedó vacía, ver 2.6) |
| `multiplicopolis-sync-queue` | La cola de envíos | Lista con **copias enteras** de lo que falta por enviar |
| `multiplicopolis-limits` | Hasta qué curso puede llegar cada grupo | `{"4.ºA": 4}` |

Además, mientras la pestaña está abierta, guarda una marca de «el maestro ya ha entrado» (`multiplicopolis-teacher`, leído en el código).

### 2.2 Qué envía y cómo

Comprobado anotando lo que el juego intentaba enviar (sin dejar que saliera).

| Cuándo | Qué envía |
|---|---|
| Al abrirse | Pide la configuración del aula (misiones, exámenes, grupos y límites). También pide las letras a Google Fonts: es la única llamada a otro sitio |
| Al entrar un alumno | Envía lo pendiente. La primera vez va **la ficha entera del alumno, con el nombre y la contraseña**. Después pide el progreso guardado de ese alumno |
| Al terminar un reto | Envía el intento (con todas las respuestas, el nombre y el grupo) y una foto del progreso (nombre, grupo, avatar, puntos, estrellas, errores, dominio, insignias) |
| Al terminar un examen | Envía además la nota (leído en el código) |
| Al salir | Envía otra foto del progreso |
| Desde la zona del maestro | «Publicar configuración» (misiones, exámenes, grupos y límites para todos los dispositivos del aula) y «Probar conexión» (leído en el código) |

El protocolo (el 1, descrito en `backend/README.md`):

- Para **leer**: una dirección con `app`, `classCode`, `type` (`config` o `progress`) y, para el progreso, `studentId`.
- Para **enviar**: un paquete `{ app, classCode, type: "batch", items: [...] }`, donde cada elemento es de tipo `student`, `attempt`, `grade` o `progress`. La configuración va con `type: "config"` y la prueba con `type: "ping"`.

Tres defectos de este protocolo:

1. **No sabe si lo enviado se guardó.** El envío se hace de un modo (`no-cors`) en el que el navegador no deja leer la respuesta (leído en `app.js`, función `post`). El juego vacía la cola en cuanto el envío «no da error». Comprobado: en la prueba, la cola quedó vacía aunque ningún servidor había guardado nada. Si la hoja falla, los datos se pierden sin aviso.
2. **El progreso que baja sustituye al del dispositivo** si es más reciente (función `mergeProgress`): no se juntan los dos. Los intentos no bajan nunca.
3. **Seguir en otro dispositivo no funciona de verdad** (leído en el código). El progreso se pide por el identificador del perfil, y ese identificador se inventa en cada dispositivo. Un alumno que crea su perfil en otra tableta tiene otro identificador, así que no encuentra nada.

### 2.3 Cómo identifica al alumno y al grupo

- **Alumno:** el propio alumno crea su perfil escribiendo «Nombre o alias», eligiendo grupo y poniendo una contraseña. Nada impide escribir el nombre real. No puede haber dos perfiles con el mismo nombre en el mismo grupo **de ese dispositivo**.
- **Entrada:** pulsa su tarjeta y escribe la contraseña en una ventanita del navegador.
- **Contraseña:** se guarda sin proteger en el dispositivo, se ve en la zona del maestro (columna «Clave») y viaja a la hoja de Google dentro de la ficha (comprobado: el envío llevaba el campo `password`).
- **Grupo:** un texto libre de la lista de grupos («3.ºA»…). El alumno elige el suyo.
- **Aula:** el código de aula es el mismo para todos por defecto («Multiplicópolis Aula») y se cambia en los ajustes del maestro.
- **Avatar:** un emoji. Ocho de inicio y seis más que se abren con puntos.

### 2.4 Cómo entra el maestro y qué tiene

- Entra con un **código de maestro escrito en el programa**. El repositorio es público y el programa se descarga en cada tableta, así que cualquier alumno curioso puede leerlo. Ya está anotado como problema en `apps/multiplicopolis/CLAUDE.md`.
- Tiene: resumen del aula (con las contraseñas a la vista), mapa de dominio por curso, avisos de tablas flojas, misión del día por grupo, exámenes por grupo, grupos, límite de curso por grupo, dirección del servidor y código de aula, fichas para imprimir y dos exportaciones en CSV (progreso y notas de examen).
- **Exámenes:** por grupo, un solo intento, nota de 0 a 10 con un decimal, sin puntos de experiencia. No llevan criterio de evaluación.
- **Podio semanal:** cada alumno ve los cinco primeros de su grupo esa semana, con nombre y puntos. Se calcula solo con los perfiles de ese dispositivo.

### 2.5 El Apps Script y sus hojas

**El programa de servidor de Multiplicópolis no está en el repo** (comprobado: en `backend/apps-script/` solo está `la-lupa.gs`; `backend/README.md` dice que «vive en el proyecto de Apps Script de Pablo»). Por tanto **no se sabe desde aquí qué hojas ni qué columnas usa**. El protocolo que hay documentado se dedujo mirando el juego, no el servidor.

La dirección del servidor sí está escrita en el juego. Hoy, desde este entorno, esa dirección contesta «acceso denegado» en vez de contestar con datos (comprobado, con una pregunta de solo lectura). Puede ser que el despliegue esté archivado o restringido, o que Google no deje entrar desde este entorno (supuesto: no puedo distinguirlo). Pablo lo puede comprobar en un minuto: ver la pregunta 1 del final.

### 2.6 Qué está probado y qué no

- No tiene pruebas automáticas (lo dice su `CLAUDE.md`).
- **Comprobado hoy:** crear perfil, entrar, un entrenamiento de 10 preguntas y la forma de todo lo que guarda y envía.
- **Fallo encontrado hoy:** el **examen de tablas se queda parado**. Comprobado: al contestar bien una pregunta de «verdadero o falso», el juego da un error interno y no pasa a la siguiente. En la prueba se atascó en la segunda pregunta y no llegó a poner nota. La misma línea del programa falla con cualquier pregunta de «elige respuesta» y en los modos de entrenamiento «Elige respuesta» y «Verdadero o falso» (leído en el código, sin ejecutar). No he probado los niveles del mapa ni los exámenes de multiplicación en columna.
- **Sin comprobar:** que la hoja real exista, qué contiene y si hay alumnado con datos guardados en ella o en las tabletas.

---

## 3. La Lupa

Fuentes: `apps/la-lupa/nube.js`, `clase.js`, `app.js`, `motor.js`, `academia.js`, `NUBE.md`, `PLAN.md` y `BITACORA.md`; `backend/apps-script/la-lupa.gs`.

### 3.1 Qué guarda en el navegador

Comprobado jugando un caso entero y leyendo después la memoria del navegador.

| Clave | Qué es | Forma |
|---|---|---|
| `lalupa-perfiles` | Los detectives de ese dispositivo | Lista: `id`, `nombre` (el alias), `curso` («5» o «6»), `creado`, `avatar` (el alias de su dibujo, si hay paquete de clase) y `lista` (n.º de lista de Séneca, si el maestro lo ha puesto) |
| `lalupa-resultados` | Un registro por caso o encargo terminado | Lista: `id`, `perfilId`, `nombre`, `curso`, `unidad`, `caso`, `titulo`, `reglas`, `fecha`, `minutos`, `pistas`, `consultas`, `modoLibreta`, `notas` (una por criterio: `criterio`, `aciertos`, `intentos`, `nota`, `calificacion`, `codigo`), `repasar` (palabras falladas), `libreta` (el sello del maestro: cuatro casillas, puntos y fecha), `diagnostico`, `eventos` (cada respuesta, una a una) |
| `lalupa-academia-registros` | Un registro por ronda de la Academia | Lista: como los resultados, con `sala`, `actividad`, `nivel`, `aciertos`, `intentos` |
| `lalupa-academia-<id del perfil>` | El estado de la Academia de cada detective | `sesion`, `puntos`, `puntosDia`, `cola` (palabras por repasar), `archivadas`, `turno`, `leccionVista`, `niveles` (las lupas), `prep` |
| `lalupa-nivel-<id>-<ejercicio>` | El nivel elegido en cada ejercicio | Un número |
| `lalupa-partidas-<id del perfil>` | Los casos a medias | Uno por unidad |
| `lalupa-ajustes` | Los ajustes que pone el maestro | `libreta`, `codigoSello`, `preparacion`, `orden`, `sonido`, `revision`, **`pin`**, `cuentanNota`, `notaDesde`, `notaHasta` y **`nube`** (`url` y `aula`) |
| `lalupa-nube-cola` | La cola de envíos | Solo apunta **qué** falta por subir (no guarda copias) |
| `lalupa-nube-estado`, `lalupa-nube-ultimo` | Cómo fue el último envío y cuándo se confirmó el último | Texto corto |
| `lalupa-centralita-modo`, `lalupa-deletreo-modo` | Preferencias de dos ejercicios | Texto corto |

Aparte, en otro almacén del navegador (`lalupa-clase`), se guarda el **paquete de clase**: los avatares dibujados del alumnado, que el maestro importa en cada dispositivo. No van al repo ni a la nube.

Hay **copia de seguridad en un archivo**: descarga todas las claves `lalupa-` y las restaura (sustituyendo lo que haya).

### 3.2 Qué envía y cómo

Sin la dirección del servidor y el código de aula puestos en la zona del maestro, **no envía nada** (comprobado: el juego no hizo ninguna llamada fuera de este ordenador).

Con la nube puesta (comprobado contra el servidor de pruebas):

| Cuándo | Qué envía |
|---|---|
| Al crear una ficha | El alumno: alias normalizado, alias y curso |
| Al terminar un caso, un encargo o una ronda de la Academia | La nota (una por criterio) y el progreso del detective |
| Al sellar un caso | Otra vez esa nota y ese progreso, ahora con el sello |
| Al pulsar «☁️ Recuperar mi detective» | Pide el progreso de un alias |
| Desde la zona del maestro | «Probar conexión», «Enviar ahora» y «Volver a enviar todo» |

El protocolo (el 2, descrito en `backend/README.md` y en la cabecera del `.gs`):

- Para **enviar**: `{ app: "lalupa", classCode, type: "batch", items: [{ id, type, payload, at }] }`, con elementos de tipo `student`, `grade` o `progress`. Un paquete vacío sirve de prueba de conexión.
- La respuesta se **puede leer**: `{ ok: true, recibidos, rechazados, version: 2 }` o `{ ok: false, error }`.
- Para **leer**: `type=ping` (prueba) y `type=progress` con `studentId` (recuperar).

Lo que hace bien y el cuaderno común debería conservar:

1. **La cola solo se vacía cuando el servidor confirma.** Si no confirma, reintenta al minuto, a los dos, a los cuatro… hasta cada diez.
2. **Repetir un envío no duplica nada.** Comprobado: el mismo paquete enviado dos veces dejó las mismas filas.
3. **Nada se sustituye: todo se junta.** Comprobado: dos envíos con resultados distintos dejaron los dos, y el sello actualizó la fila que ya había.
4. **Lo que baja se revisa campo a campo** antes de guardarlo.
5. **La hoja no interpreta nada:** un alias «007» sigue siendo «007» y lo que empieza por `=` no se convierte en fórmula (leído en el código; depende de Hojas de Google, sin probar en real).

**Qué no sale nunca del dispositivo:** el n.º de lista, los avatares, las partidas a medias, lo escrito en la libreta digital, el detalle de cada respuesta, el PIN y el código de sello. Comprobado para el n.º de lista: puse un 7 a un detective y no llegó ni a la hoja ni al segundo dispositivo.

### 3.3 Cómo identifica al alumno y al grupo

- **Alumno:** el alumno inventa su **alias** («no hace falta tu nombre real») y elige curso. Con paquete de clase, pulsa su avatar y el alias ya viene puesto por el maestro.
- **Sin contraseña.** Para entrar, pulsa su ficha.
- **Identificador que viaja:** el alias sin mayúsculas ni tildes y con guiones en vez de espacios. «Águila Roja» es `aguila-roja`. El cliente y el servidor usan la misma regla. En un mismo dispositivo no se pueden crear dos fichas que den el mismo identificador.
- **Grupo:** el perfil solo tiene el **curso** («5» o «6»). No hay letra de grupo. La clase la marca el **código de aula** que el maestro escribe en cada dispositivo (por ejemplo, `5A-2027`); el servidor lo pasa a mayúsculas.
- **Recuperar en otro dispositivo:** comprobado, funciona escribiendo solo el alias. Ese es también el problema: **con saber el alias de un compañero basta para bajarse su ficha**, y dos alumnos con el mismo alias en dispositivos distintos se mezclan en la hoja (comprobado en el servidor; avisado en `NUBE.md`).
- **Si un alumno cambia de alias,** para la hoja es otro alumno.

### 3.4 Cómo entra el maestro y qué tiene

- **PIN opcional**, que el maestro pone en cada dispositivo y se guarda en los ajustes de ese dispositivo. Sin PIN, se entra directamente y el juego avisa.
- **Código de sello:** el maestro lo escribe en la tableta del alumno para sellar su libreta con una rúbrica de cuatro puntos. Viene con uno por defecto que es público («LUPA»), y el juego avisa de que hay que cambiarlo.
- Tiene: ajustes del aula, evaluación inicial, imprimibles, resultados, **qué cuenta para la nota** (casos, encargos, Academia) con un **periodo** (por ejemplo, el trimestre), paquete de clase, nube, uso sin internet, copia de seguridad y modo revisión.
- **Notas:** por criterio de evaluación. Solo cuenta el primer intento de cada pregunta. Nota = aciertos entre intentos, por 10, con un decimal y un mínimo de 1. Calificación IN/SU/BI/NT/SB. El código del criterio lleva `.a` en 5.º y `.b` en 6.º (por ejemplo, `5.1.a`).
- **Séneca:** tabla con una fila por alumno ordenada por n.º de lista, una columna por criterio y nota **entera de 1 a 10**; un botón copia cada columna y otro la descarga en CSV. También hay un CSV detallado con una fila por nota.
- **No hay podio ni clasificación** entre compañeros. Hay rangos de detective y lupas, que son personales.

### 3.5 Qué está probado y qué no

- **Comprobado hoy:** un caso entero, el sello, el envío, la recuperación en otro dispositivo y las seis comprobaciones del servidor. Todo contra un servidor de pruebas.
- Según `BITACORA.md` (9/11), se hicieron 58 comprobaciones del servidor y 44 del juego, pero **esas pruebas no están en el repo**.
- **Nunca se ha probado con un Apps Script de verdad** (lo dicen `NUBE.md`, `PLAN.md`, `BITACORA.md` y el `CLAUDE.md` del juego). `NUBE.md` trae la lista de 8 comprobaciones pendientes. La más importante es la primera: que el navegador pueda **leer** la respuesta de Google. Si no pudiera, la cola no se vaciaría nunca y habría que confirmar de otra forma.
- **Pendiente antes de usarla con alumnado real** (`NUBE.md`): un código por alumno, que el código de aula sea una clave de verdad, qué cuenta de Google usar con permiso del centro y avisar a las familias.

---

## 4. El Apps Script que hay en el repo: hojas y columnas

En `backend/apps-script/` solo hay **un** programa: `la-lupa.gs`. Solo acepta envíos con `app: "lalupa"` (comprobado: rechaza `multiplicopolis`). Usa la hoja de cálculo en la que está pegado y crea él solo tres pestañas. Columnas comprobadas ejecutándolo:

| Pestaña | Una fila por… | Columnas, en orden |
|---|---|---|
| **Alumnos** | alumno de cada aula | `fecha`, `aula`, `studentId`, `alias`, `curso` |
| **Notas** | criterio de cada partida | `fecha`, `aula`, `studentId`, `alias`, `curso`, `tipo` (caso, encargo o academia), `unidad`, `titulo`, `criterio`, `calificacion`, `resultId`, `nivel`, `nota`, `aciertos`, `intentos`, `libreta`, `diagnostico` |
| **Progreso** | alumno de cada aula | `aula`, `studentId`, `alias`, `actualizado`, `datos` |

- En **Progreso**, la columna `datos` es un texto largo pensado para el programa, partido en trozos de 45.000 caracteres en celdas seguidas. No es para leerlo ni tocarlo a mano.
- **Notas** es la pestaña útil para el maestro: de ella sale una tabla dinámica por alumno y criterio.
- Si encuentra una pestaña con columnas de una versión anterior, no la borra: le cambia el nombre y crea otra.
- Límites: 1 MB por envío, 60 elementos por envío, 30 criterios por resultado y 900.000 caracteres de progreso por alumno.
- **Seguridad, tal como está** (comprobado): acepta cualquier código de aula y no pide ninguna clave ni para escribir ni para leer.

Dos frases del repo se contradicen. `backend/README.md` empieza diciendo que «un único despliegue sirve a todos los juegos, que se distinguen por el campo `app`». Pero el programa de La Lupa es «un proyecto propio, que no sustituye al de Multiplicópolis». Hoy son **dos servidores distintos con dos hojas distintas**, y de uno de ellos no tenemos el programa.

---

## 5. Lo que Pablo ha dicho que quería

| Fecha | Qué dijo o decidió | Dónde está |
|---|---|---|
| 3/11 | Montar en este repo un sistema de juegos educativos, «conectados en el futuro con su cuaderno de Séneca» | `apps/la-lupa/BITACORA.md` |
| 4/11 | **Todo puede contar para nota si el maestro lo decide.** Antes de cada caso el alumno se prepara en la Academia; el caso sirve de evaluación | `apps/la-lupa/PLAN.md`, decisiones |
| 4/11 | La Academia **se puede usar en casa** («en casa se las comen muy rápido») | `PLAN.md` y `BITACORA.md` |
| 4/11 | El sello del maestro **premia sin bloquear** | `PLAN.md` |
| 4/11 | **Avatares del alumnado**: alias en vez de nombre, dibujo y no foto, paquete privado solo en los dispositivos del aula, nunca en el repo, y autorización de las familias («adelante con todo») | `PLAN.md` y `BITACORA.md` |
| 4/11 | **Séneca**: se investigó. No admite importar archivos ni tiene conexión para programas. Se hizo la tabla por **n.º de lista** y el botón de copiar columna | `docs/investigacion/seneca-exportacion.md` |
| 4/11 | «No tengo prisa por la parte del colegio» | `BITACORA.md` |
| 9/11 | «Que funcione al 100 % como web o web app cargando desde GitHub» | `BITACORA.md` |
| 9/11 | Tras el repaso: del perfil **ya no sube el n.º de lista**. Queda pendiente el código por alumno | `BITACORA.md` |
| 28/11 | Multiplicópolis se va a un repo propio; lo que había «era un borrador». **No cambian** ni su prefijo ni su `app`, para que el alumnado conserve su progreso | `docs/mudanza-multiplicar/README.md` |
| 29/11 | Cada alumno entra con **usuario y contraseña**; un **mismo sistema de notas** para todos los juegos, en **hojas de cálculo**, quizá con Notion; juegos **interconectados**; otra herramienta suya pasará las notas a Séneca | El encargo de hoy |

Sobre las palabras que había que buscar:

- **Exámenes:** existen en Multiplicópolis (los crea el maestro por grupo). En La Lupa no hay exámenes: evalúa el caso.
- **Podio:** existe en Multiplicópolis (semanal, con nombres). No he encontrado ninguna frase de Pablo pidiéndolo ni quitándolo. La investigación `docs/investigacion/lecciones-de-la-lupa-y-multiplicopolis.md` recomienda no conservarlo y se lo deja como pregunta.
- **Número de lista:** solo en La Lupa, solo en el dispositivo del maestro, y se decidió a propósito que no viajara.
- **Contraseñas:** hasta hoy la recomendación escrita era la contraria («sin contraseñas; alias y un código de recuperación»). La petición del 29/11 la cambia. El «código por alumno» que `NUBE.md` tenía pendiente es, en la práctica, esa contraseña.

Lo que la investigación de privacidad (`docs/investigacion/privacidad-y-nube-juego-gestion.md`, 28/11) dejó escrito y sigue pesando: un alias con notas es dato personal mientras el maestro sepa de quién es; la hoja en una **cuenta personal** de Google es «la pieza con más riesgo»; la vía defendible es la cuenta corporativa con permiso de la dirección.

---

## 6. Tabla: dato → juego → forma actual

| Dato | Multiplicópolis | La Lupa |
|---|---|---|
| **Quién es el alumno** | Nombre o alias libre (puede ser el nombre real) | Alias inventado o repartido por el maestro |
| **Identificador** | Código al azar, distinto en cada dispositivo | El alias normalizado, igual en todos los dispositivos |
| **Contraseña** | Sí. Sin proteger, visible para el maestro y enviada a Google | No hay |
| **Curso** | No se guarda (se deduce del grupo) | «5» o «6», en el perfil |
| **Grupo** | Texto del perfil («4.ºA»), elegido por el alumno | No hay. La clase es el código de aula del dispositivo |
| **Código de aula** | Uno por defecto, igual para todos | Lo pone el maestro en cada dispositivo |
| **Avatar** | Un emoji, dentro del perfil; viaja a la hoja | Un dibujo del paquete de clase; no sale del dispositivo |
| **N.º de lista de Séneca** | No existe | En el perfil, solo en el dispositivo |
| **Progreso del juego** | Puntos, estrellas por nivel, dominio por tabla, racha de días, insignias. Viaja entero y el último que llega sustituye al anterior | Resultados por caso, estado de la Academia (puntos, lupas, cola de repaso). Viaja y se junta por identificador |
| **Práctica** | Cada reto con todas sus respuestas (`attempt`) | Registros de la Academia; el detalle de cada respuesta no viaja |
| **Qué hay que repasar** | Contador de fallos por operación (`"7x8": 2`) | Cola de repaso espaciado por palabra, con pista |
| **Nota** | Nota de examen, 0 a 10 con un decimal, **sin criterio** | Nota **por criterio**, 1 a 10 con un decimal, más IN/SU/BI/NT/SB |
| **Qué cuenta para nota** | Solo los exámenes | Lo que marque el maestro (casos, encargos, Academia) y en el periodo que elija |
| **Valoración del maestro** | No hay | Sello de la libreta: rúbrica de 0 a 4 |
| **Evaluación inicial** | No hay | El caso piloto, con resultado por regla; no cuenta para nota |
| **Tareas que pone el maestro** | Misión del día, exámenes y límite de curso, por grupo; se publican al aula | Orden de los casos y preparación obligatoria u opcional; solo en cada dispositivo |
| **Clasificación** | Podio semanal del grupo, con nombres | No hay |
| **Entrada del maestro** | Código escrito en el programa (público) | PIN opcional, guardado en el dispositivo |
| **Dirección del servidor** | Escrita en el programa (pública) | La escribe el maestro en cada dispositivo |
| **Cola de envíos** | Copias enteras; se vacía sin confirmación | Solo referencias; se vacía con confirmación |
| **Partida a medias** | No hay | Sí, solo en el dispositivo |
| **Copia de seguridad** | No hay | Archivo con todo lo del dispositivo |
| **Salida para el maestro** | Dos CSV (progreso y notas de examen), con nombre | CSV detallado y tabla para Séneca, con alias |
| **Hoja de Google** | Desconocida (el programa no está en el repo) | Tres pestañas: Alumnos, Notas y Progreso |
| **Probado con Google de verdad** | Sin comprobar | Nunca |

---

## 7. Lo que el sistema común tiene que respetar para no romper nada

**Lo guardado en las tabletas**

1. **No tocar los prefijos `multiplicopolis-` y `lalupa-` ni la forma de sus claves.** El progreso que el alumnado tenga hoy está ahí. El cuaderno común guarda lo suyo con un prefijo propio y nuevo.
2. **No cambiar los nombres `app: "multiplicopolis"` y `app: "lalupa"`.** Ya está decidido para la mudanza (28/11).
3. **Enlazar, no volver a crear.** La primera vez que un alumno entre con su usuario nuevo, hay que poder unir ese usuario con el perfil que ya tiene en ese dispositivo (el perfil de La Lupa, por su alias; el de Multiplicópolis, por su código). Si no, empieza de cero.
4. **Los identificadores de los resultados de La Lupa no cambian** (entre 4 y 40 letras, números o guiones). Gracias a ellos, repetir un envío no duplica filas.

**Lo que ya funciona sin internet**

5. **El juego tiene que seguir funcionando sin nube y sin internet.** La Lupa se instala como aplicación y se juega sin conexión. Un inicio de sesión que exija internet rompería eso: hay que decidir qué pasa cuando no hay red.
6. **Conservar las cinco garantías del protocolo 2** (apartado 3.2): confirmar, no duplicar, juntar en vez de sustituir, revisar lo que baja y celdas que la hoja no interprete.
7. **El maestro no bloquea.** El sello premia, pero el alumno sigue jugando sin él.

**Lo que no debe salir, o no debe salir así**

8. **No llevar al cuaderno las contraseñas actuales de Multiplicópolis.** Están sin proteger y es posible que ya estén en una hoja. Mejor contraseñas nuevas.
9. **Decidir a propósito qué pasa con el n.º de lista.** Hoy no sale del dispositivo por decisión expresa (9/11). Si la herramienta que pasa notas a Séneca lo necesita en la hoja, es un cambio de decisión y hay que apuntarlo como tal.
10. **Los avatares dibujados y el paquete de clase siguen fuera** de la nube y del repo.
11. **Ningún secreto en el programa.** Todo lo que va en el código del navegador es público: el código de maestro y la dirección del servidor de Multiplicópolis ya lo son. La contraseña del alumno y la clave del maestro tienen que comprobarse en el servidor, no en el navegador.

**Lo que el maestro ya usa**

12. **Notas con y sin criterio.** La hoja común tiene que admitir la nota por criterio de La Lupa (con su código exacto, `5.1.a`) y la nota de examen de Multiplicópolis, que hoy no tiene criterio. Para Séneca hace falta **nota entera de 1 a 10 por criterio**.
13. **«Qué cuenta para nota» y el periodo** los decide el maestro, y hoy solo están en los ajustes de un dispositivo.
14. **Lo que el maestro publica al aula** en Multiplicópolis (misión del día, exámenes y límite de curso por grupo) necesita sitio en el sistema común. La Lupa no tiene nada parecido.
15. **Los grupos son distintos en cada juego:** un texto en el perfil (Multiplicópolis) o un código de aula en el dispositivo (La Lupa). El sistema común necesita **una sola lista de alumnos con su grupo**, y que el juego la reciba al entrar.

**La parte técnica**

16. **Los dos juegos están hechos con programas «clásicos», no con módulos.** El cliente común será un módulo, así que cada juego necesita una pequeña pieza de enganche. En La Lupa ya están los tres puntos donde engancharla: al crear la ficha, al terminar un resultado y al sellar.
17. **Multiplicópolis se va a otro repo.** El cliente común no puede depender de una ruta de este repo: cada juego tiene que poder cargarlo desde una dirección fija o llevar su copia.
18. **Una función del cliente y otra del servidor de La Lupa son gemelas** (las que juntan el estado de la Academia). Si el cuaderno común se queda con esa tarea, tiene que haber una sola, o las dos se irán separando.

---

## 8. Huecos y contradicciones que el diseño tiene que resolver

1. **Dos servidores y uno a ciegas.** Sin el programa de servidor de Multiplicópolis ni su hoja, no se puede prometer que sus datos antiguos pasen al cuaderno. Lo que sí se puede migrar seguro es lo que hay en cada tableta.
2. **Usuario y contraseña frente a alias sin contraseña.** La Lupa se diseñó para no pedir nada secreto; Multiplicópolis lo pide y lo guarda mal. El cuaderno común tiene que dar una única respuesta.
3. **«Interconectados» frente a identificadores incompatibles.** Hoy el mismo niño es un código al azar en un juego y un alias en el otro, y nada dice que sean la misma persona.
4. **El examen de tablas no se puede terminar** (2.6). Las notas de Multiplicópolis que entrarían en el cuaderno dependen de arreglarlo.
5. **Nada está probado con Google.** Cualquier diseño que se apoye en que el navegador puede leer la respuesta de Apps Script hereda la duda n.º 1 de `NUBE.md`.
6. **La cuenta de Google.** La investigación de privacidad descarta la cuenta personal con alumnado real. Pablo dice ahora «uso personal». Hay que hablarlo antes de poner datos de verdad.

---

## 9. Preguntas para Pablo

1. ¿Hay alumnos que ya usen Multiplicópolis con perfiles de verdad? ¿Sigue existiendo su hoja de Google? Para saber si el servidor está vivo, abre en una ventana privada la dirección que aparece en la zona del maestro del juego, en «Ajustes», añadiéndole al final `?app=multiplicopolis&type=config`. Si sale un texto corto entre llaves `{ }`, está vivo; si pide iniciar sesión o dice «acceso denegado», no.
2. ¿Puedes copiar aquí el programa de Apps Script de Multiplicópolis y decir qué pestañas tiene su hoja? Sin eso, sus datos antiguos de la nube se quedan fuera.
3. ¿Se ha usado ya La Lupa con alumnos (alias creados en las tabletas)? Si es así, hay que enlazar esos alias con los usuarios nuevos.
4. ¿El usuario será un alias (como en La Lupa) o algo que lleve el nombre? ¿Lo crea el alumno o lo creas tú en la hoja?
5. ¿Quieres poder **ver** las contraseñas de los alumnos (como ahora en Multiplicópolis) o te basta con poder ponerles una nueva cuando la olviden?
6. ¿El n.º de lista puede estar en la hoja común, para que tu herramienta de Séneca lo use, o prefieres que siga solo en tu ordenador?
7. ¿El podio semanal de Multiplicópolis se queda, se cambia por uno de clase o se quita?
8. La nota de los exámenes de Multiplicópolis, ¿a qué criterio de Matemáticas va?
9. ¿Arreglo ya el examen de tablas que se atasca, o se espera a la mudanza del juego?

---

## Anexo: cómo se hicieron las comprobaciones

Los programas de prueba están en la carpeta temporal de esta sesión, **no en el repo**, y pueden desaparecer:
`/tmp/claude-0/-home-user/cdd7cb5e-981f-5879-96b2-e496d9dbecc5/scratchpad/inventario/`

| Archivo | Qué hace |
|---|---|
| `hojas-simuladas.js` | Unas hojas de cálculo de mentira. Guardan lo que se les escribe, sin imitar los cambios de formato de Hojas de Google |
| `servidor-lalupa.js` | Ejecuta el `la-lupa.gs` real del repo sobre esas hojas y lo ofrece como servidor de pruebas en este ordenador |
| `prueba-gs.test.js` | Las 6 comprobaciones del servidor (`node --test`): prueba de conexión; rechazo de otra app y de aula vacía; cabeceras de las tres pestañas y una fila por criterio; repetir no duplica y el sello actualiza; el progreso se junta y el n.º de lista no se guarda; con el alias basta para leer y cualquier aula vale para escribir |
| `jugar-con-nube.js` | Copia del jugador automático de La Lupa (`herramientas/jugar_caso.js`) con la nube apuntando al servidor de pruebas. Juega el caso 1 de 5.º, lo sella, espera a que la cola quede vacía y recupera al detective en un navegador limpio |
| `navegar-multiplicar.js` | Abre Multiplicópolis con todo lo que no sea este ordenador cortado y anotado, crea un perfil inventado, juega un entrenamiento y un examen por la pantalla (como un alumno) y anota lo guardado y lo que se intentó enviar |

Límites de estas pruebas:

- Las hojas simuladas **no** son Hojas de Google: no demuestran que un «007» siga siendo texto, ni que el navegador pueda leer la respuesta de Google, ni que aguante 25 tabletas a la vez.
- De Multiplicópolis solo se ha visto lo que **sale** del juego. Qué hace su servidor con ello no se sabe.
- La pregunta a la dirección real del servidor de Multiplicópolis fue una sola, de solo lectura y sin datos de ningún alumno. Contestó «acceso denegado».
- Los dos juegos son idénticos aquí y en la copia de la rama publicada (`main`) que hay en este ordenador: comprobado comparando las carpetas `apps/multiplicopolis`, `apps/la-lupa` y `backend`.
