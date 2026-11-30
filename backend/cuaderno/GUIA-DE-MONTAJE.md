# Guía de montaje del cuaderno

**Resumen (conclusión).** Montar el cuaderno son **unos 25 minutos de ordenador la primera vez**: crear una hoja de cálculo, pegar dos archivos, pulsar «Preparar», publicar la puerta y dar de alta una clase. Después, **cada clase son unos 20 minutos** (crearla, imprimir y recortar sus tarjetas) y **cada actualización del programa, 3 minutos**. Todo lo que hay aquí está probado en este repositorio contra un Google de mentira, pero **nada se ha hecho todavía en Google de verdad**: por eso cada paso dice qué tienes que ver y qué hacer si ves otra cosa. Empieza siempre por el libro **«Cuaderno PRUEBA»**, con alumnos inventados y la cuenta que quieras; el libro de verdad, con la cuenta del centro, solo cuando tengas el permiso de la dirección y la nota a las familias.

Fecha: 29/11/2026, revisada ese mismo día después de dos rondas de pruebas (en las dos, un probador siguió esta guía paso a paso y lo que encontró está corregido aquí). Sigue el diseño `docs/cuaderno-comun/05-diseno.md` (apartado 10).

**Antes de empezar: hoy todavía no puedes seguir esta guía tal cual. Falta una cosa, y se decide fuera de ella.**

1. **La carpeta no está en la rama principal.** `backend/cuaderno` vive solo en la rama de trabajo `claude/eloquent-lovelace-44z7uc`, no en la principal (`main`), que es la que se ve por defecto en GitHub y la que publica GitHub Pages (comprobado hoy: en `main` no hay ningún archivo de `backend/cuaderno`). Mientras sea así, **la página de comprobación no está publicada** (la dirección del paso 0 da «página no encontrada») y los dos archivos para pegar no están donde un enlace normal de GitHub los busca.
2. **La rama de trabajo sí lleva ya lo último probado.** Los arreglos de la segunda ronda están subidos a `claude/eloquent-lovelace-44z7uc` (29/11/2026). Lo que falta es solo el punto 1: pasar la carpeta a la rama principal.

**La cuenta (decisión tuya del 30/11/2026):** el libro va en **tu cuenta personal de Google**, no en la `@g.educaand.es`. Donde esta guía dice «cuenta del centro», léelo como **la cuenta en la que va a vivir el libro**: haz con ella la parte A y todo lo demás. El cuidado: verificación en dos pasos activada, un perfil del navegador solo con esa cuenta, el libro sin compartir con nadie y borrado cada curso. Con una cuenta personal saldrá la pantalla «Google no ha verificado esta aplicación» (paso 4 del apartado 2).

**Para hacerlo con una sesión de Claude en tu ordenador:** `guias-de-sesion/MONTAR-EL-CUADERNO.md` (montar) y `guias-de-sesion/PASAR-NOTAS-A-NOTION.md` (pasar notas a tu Notion).

**Cómo saber si el archivo que vas a pegar es el bueno:** en `cuaderno.gs`, busca con Ctrl+F el texto `Para Séneca`. Si no aparece, es la versión anterior: no la pegues.

**Mientras la carpeta no esté en la rama principal,** los dos archivos se copian desde la rama de trabajo, en estas direcciones (cambia de rama arriba a la izquierda, en el desplegable que dice `main`, o ábrelas directamente):

- `https://github.com/pablojm89/multiplicopolis/blob/claude/eloquent-lovelace-44z7uc/backend/cuaderno/apps-script/listo-para-pegar/cuaderno.gs`
- `https://github.com/pablojm89/multiplicopolis/blob/claude/eloquent-lovelace-44z7uc/backend/cuaderno/maestro/listo-para-pegar/maestro.gs`

Y la página de comprobación se abre descargando `backend/cuaderno/maestro/comprobar-puerta.html` de esa rama y haciendo doble clic sobre ella. Eso sirve para tu ordenador; **para probar desde las tabletas del aula (parte A, paso 3) hace falta que esté publicada**, es decir, la carpeta en la rama principal. (Supuesto: esas dos direcciones las escribo con la forma habitual de GitHub; no he podido abrirlas desde aquí.)

**Cómo leer esta guía.**

- **Comprobado** quiere decir que lo he ejecutado hoy aquí, con las hojas de Google de mentira, o que lo he leído hoy en la documentación oficial de Google. **(supuesto)** es algo que doy por bueno sin haberlo podido comprobar. **Sin probar en real** es lo que depende de hacerlo en Google.
- **Los nombres de menús y botones de Google.** Los de Google Drive y los de Hojas de cálculo los he leído hoy en la ayuda oficial en español. Los del editor de Apps Script solo he podido leerlos hoy **en inglés**; el nombre en español lo escribo como lo traduce la documentación oficial o como lo recuerdo, y entre paréntesis va el inglés, que es el seguro. Si tu pantalla dice otra palabra parecida, es esa. La tabla completa está en el apartado 9.
- Necesitas un **ordenador**. El menú de un programa no aparece en el móvil (comprobado hoy en la documentación de Google para los botones con programa: «no se ejecuta si se pulsa en el móvil»; para los menús, supuesto muy probable).

---

## 0. De un vistazo

| Qué | Cuándo | Minutos |
|---|---|---|
| **A. La prueba que decide** (apartado 1) | Una vez, con la cuenta que va a tener el libro, antes de nada más | 15 |
| **B. Montar el libro «Cuaderno PRUEBA»** (apartado 2) | Una vez, para ensayar | 25 |
| **C. Ensayar con alumnos inventados** (apartado 3) | Una vez | 30 |
| **D. El libro de verdad** (apartado 4) | Cada curso, con los papeles hechos | 25, y 20 por clase |
| **Actualizar el programa** (apartado 5) | Cada vez que cambie el código | 3 |
| **Comprobar que funciona** (apartado 6) | Cuando dudes | 2 |
| **Cerrar y borrar el curso** (apartado 8) | En septiembre | 30 |

**Paso 0 · Comprueba que lo que vas a usar está publicado (1 minuto).** Abre esta dirección en el navegador:

`https://pablojm89.github.io/multiplicopolis/backend/cuaderno/maestro/comprobar-puerta.html`

*Qué tienes que ver:* una página titulada «Comprobar la puerta del cuaderno», con una casilla para pegar una dirección. *Si sale «página no encontrada» (404):* la carpeta todavía no está en la rama principal (es lo que pasa hoy; mira el recuadro de arriba). Puedes montar el libro de prueba y hacer el ensayo desde tu ordenador con los archivos de la rama de trabajo, pero **la parte A no se da por hecha** hasta haberla probado con la página publicada desde las tabletas. (Supuesto: la dirección sale de la que ya usan tus juegos en GitHub Pages; no he podido abrirla desde aquí.)

**Los dos archivos que vas a pegar** están en este repositorio. No se editan a mano:

| Archivo | Qué es |
|---|---|
| `backend/cuaderno/apps-script/listo-para-pegar/cuaderno.gs` | El programa: la puerta, las pestañas y el menú «Cuaderno» |
| `backend/cuaderno/maestro/listo-para-pegar/maestro.gs` | La página del maestro, que se abre dentro del libro |

**Cómo se copia un archivo entero desde GitHub** (son archivos de miles de líneas; con Ctrl+A en la página de GitHub se seleccionaría la página entera, no solo el archivo):

1. En GitHub, entra en el repositorio y navega hasta el archivo (por ejemplo `backend/cuaderno/apps-script/listo-para-pegar/cuaderno.gs`).
2. Arriba a la derecha del texto del archivo hay un botón con dos hojitas, **«Copiar archivo sin procesar»** (Copy raw file). Púlsalo: el archivo entero queda copiado.
3. Si no encuentras ese botón: pulsa **«Raw»** (se abre el archivo solo, sin nada alrededor), y ahí sí Ctrl+A para seleccionarlo todo y Ctrl+C para copiarlo.

(Supuesto: los nombres de esos dos botones los escribo de memoria; no he podido abrir GitHub desde aquí.)

**La página de comprobación** es `backend/cuaderno/maestro/comprobar-puerta.html`. Es un solo archivo: funciona publicada en GitHub (que es como la abrirán las tabletas) y también haciendo doble clic sobre ella en tu ordenador. Su dirección publicada es la del paso 0. (La **página del maestro**, en cambio, no se abre con doble clic: se abre desde el libro. Si la abres suelta, ella misma te lo dice a los tres segundos.)

---

## 1. Parte A · La prueba que decide (15 minutos, con la cuenta que va a tener el libro)

Tres cosas pueden tumbar el plan entero y se saben en un cuarto de hora. Hazla **antes** de imprimir una sola tarjeta. Se hace con el programa completo y un libro vacío: no hay ningún alumno dentro.

| Paso | Qué haces | Qué tienes que ver | Min |
|---|---|---|---|
| 1 | Con la cuenta en la que va a vivir el libro (tu cuenta personal), sigue los pasos 1 a 5 del apartado 2 (crear la hoja, pegar el programa, «Preparar» e implementar) | En el paso de implementar, **mira qué opciones ofrece «Quién tiene acceso»** (Who has access). Tiene que dejarte elegir **«Cualquier usuario»** (Anyone), no solo «Cualquier usuario con una cuenta de Google» ni «Cualquier usuario de» tu centro | 8 |
| 2 | Abre `comprobar-puerta.html` **publicada en GitHub** (la dirección del paso 0), pega la dirección que termina en `/exec` y pulsa «Probar» | **«Respuesta leída»**, en verde, con el identificador del libro | 2 |
| 3 | Repite el paso 2 desde **un ordenador del colegio con la red del colegio** y desde **una tableta** de las que usará la clase (y un iPad, si los hay) | Lo mismo | 4 |
| 4 | En Apps Script: «Implementar → Gestionar implementaciones» (Deploy → Manage deployments), elige la implementación y pulsa «Archivar» (Archive). Vuelve a pulsar «Probar» | Ya **no** dice «Respuesta leída» | 1 |

**Si sale distinto:**

| Lo que ves | Qué significa | Qué haces |
|---|---|---|
| En «Quién tiene acceso» no está «Cualquier usuario» | Esa cuenta no deja publicar la puerta para quien no ha iniciado sesión | Para aquí. Con una cuenta personal de Google debería salir; si no sale, apunta exactamente qué opciones ves y no sigas |
| «Enviado, pero no puedo leer la respuesta» | El navegador o la red no dejan leer lo que contesta Google. Los juegos no sabrían si se guardó | Apunta en qué dispositivo y en qué red. Si pasa en todos, el camino no vale tal cual; si pasa solo en el colegio, es el filtro del centro |
| «No llega» | No hay conexión con esa dirección | Mira que la dirección esté entera y que haya internet |
| «La dirección contesta, pero no es el cuaderno» | Ha contestado una página de Google, casi siempre la de iniciar sesión | El acceso no está puesto en «Cualquier usuario», o has pegado otra dirección |

Si falla el paso 1, el 2 o el 3, no se tira el diseño de las hojas: los juegos seguirían guardando en cada dispositivo y habría que pasar los datos a mano (diseño, apartado 10.6). Pero no sigas montando sin hablarlo.

---

## 2. Parte B · Montar el libro (25 minutos)

Hazlo primero con un libro llamado **«Cuaderno PRUEBA»** y la cuenta que quieras. Para el libro de verdad se repite igual (apartado 4).

### Paso 1 · Crear la hoja (1 minuto)

1. En Google Drive: «Nuevo → Hojas de cálculo de Google».
2. Ponle de nombre **Cuaderno PRUEBA**. Que el nombre no lleve el del colegio ni el de la localidad.

### Paso 2 · Pegar el programa (3 minutos)

1. En la hoja, menú **«Extensiones → Apps Script»** (Extensions → Apps Script). Se abre el editor en otra pestaña del navegador.
2. Verás un archivo con tres líneas (`function myFunction() {…}`). Selecciónalo todo (Ctrl+A) y bórralo.
3. Copia entero el archivo `backend/cuaderno/apps-script/listo-para-pegar/cuaderno.gs` de este repositorio, con el botón «Copiar archivo sin procesar» (cómo se hace está en el apartado 0), y pégalo en el editor.
4. Pulsa el icono de guardar («Guardar proyecto») o Ctrl+S.
5. Arriba, donde pone «Proyecto sin título» (Untitled project), ponle **Cuaderno**. Ese nombre es el que verás al dar permiso.

*Qué tienes que ver:* ningún aviso en rojo al guardar. Si sale uno, casi seguro que el archivo no se ha copiado entero: bórralo todo y vuelve a pegar.

### Paso 3 · Pegar la página del maestro (2 minutos)

1. En el editor, a la izquierda, junto a «Archivos», pulsa el **«+»** (Add a file) y elige **«Secuencia de comandos»** (Script). Llámalo **maestro**.
2. Borra lo que traiga, pega entero `backend/cuaderno/maestro/listo-para-pegar/maestro.gs` (copiado igual, con «Copiar archivo sin procesar») y guarda.

*Qué tienes que ver:* dos archivos en la lista de la izquierda. El orden no importa.

### Paso 4 · «Preparar» y dar permiso (5 minutos)

1. Vuelve a la pestaña de la hoja y **recárgala** (F5). A los pocos segundos aparece, al final de los menús, el menú **«Cuaderno»**.
2. Pulsa **«Cuaderno → Preparar»**.
3. Google pide permiso, una sola vez. Sale un cuadro «Autorización necesaria»: pulsa «Aceptar» o «Continuar», elige tu cuenta y, si te enseña una lista de permisos con casillas, **márcalas todas** (comprobado hoy en la documentación: ahora Google deja conceder los permisos uno a uno, y al programa le hacen falta todos), **también «ver tu dirección de correo electrónico»**: sin ese, la página del maestro no abre nada y dice «Falta un permiso del programa…» (apartado 7). Pulsa «Permitir».
   - **Con una cuenta personal** (`@gmail.com`) sale antes una pantalla que asusta: «Google no ha verificado esta aplicación». Es normal: el programa es tuyo y no está publicado en ninguna tienda. Pulsa «Configuración avanzada» y después «Ir a Cuaderno (no seguro)». (Supuesto: los nombres de esos dos enlaces los escribo de memoria; la documentación de hoy confirma que la pantalla existe, no cómo se llaman.)
   - **Con la cuenta del centro** esa pantalla no debería salir (comprobado hoy en la documentación: no hace falta verificación cuando el programa y quien lo usa son de la misma organización de Google Workspace). Sin probar en real.
4. Si después de dar el permiso no pasa nada, vuelve a pulsar **«Cuaderno → Preparar»**: la primera vez suele servir solo para dar el permiso (supuesto).
5. Te pregunta **qué día acaba este curso**. Déjalo vacío para que sea el 30 de septiembre que cierra este curso, o escríbelo como `30/09/2027` (también vale `2027-09-30`). Si escribes una fecha que ya ha pasado, de otro año o que no se entiende, **no la cambia por otra en silencio: te dice por qué no vale y vuelve a preguntar** (comprobado hoy con las hojas de mentira). **Para qué sirve esa fecha:** ese día el programa empieza a recordarte, al abrir el libro y en la página del maestro, que toca cerrar el curso y borrar el libro. **Los dispositivos no borran nada por la fecha: solo borran lo suyo cuando tú cierras el curso** (apartado 7). Una versión anterior de esta guía decía lo contrario; un probador puso la fecha en «mañana», adelantó tres días el reloj y no se borró nada (comprobado). Si te equivocas, se corrige en la página del maestro, pestaña «Fin de curso»; si la fecha nueva queda a menos de un mes, te pide que la confirmes.

*Qué tienes que ver:* un aviso «Pestañas creadas: Clases, Alumnos, Accesos, Notas, Destrezas, Sesiones, Evidencias, Partidas, Resumen, Avisos. Secretos del libro generados. Fin de curso: …», que termina mandándote a seguir esta guía desde el paso 5 (comprobado hoy con las hojas de mentira). Abajo aparecen las diez pestañas; «Accesos» y «Partidas», en gris, son del programa y no se tocan a mano. (La pestaña «Para Séneca» aparece más adelante, la primera vez que se actualiza el resumen.)

**Un solo menú, y qué hay en él.** Arriba: «Abrir la página del maestro» (es donde se hace casi todo: clases, tarjetas, fechas de los trimestres, contraseñas, quién ha jugado, fin de curso) y lo que la página no hace: «Preparar», «Actualizar resumen», «Cambiar el ritmo de los envíos», «Credencial de aula nueva» y «Llenar de prueba». Abajo, en **«Sin la página (camino de reserva)»**, están las mismas órdenes de la página hechas con cuadros de preguntas. **Usa siempre la página**; el camino de reserva es para el día en que la página no abra. Hacen lo mismo sobre las mismas hojas, así que no pasa nada por mezclarlos, pero es más fácil equivocarse con los cuadros.

Lo que pide permiso el programa: ver y cambiar **solo esta hoja de cálculo** (no puede abrir ninguna otra cosa de tu Drive: comprobado en el código, lleva la anotación que lo limita), enseñar cuadros dentro de la hoja, ejecutarse solo cada noche para actualizar el resumen y **ver tu dirección de correo electrónico**. Este último sirve **solo** para comprobar que quien abre la página del maestro eres tú, la cuenta dueña del libro (paso 6 bis): el programa compara tu correo con el de quien abre la página y nada más; no lo guarda ni lo manda a ningún sitio (comprobado en el código; que Google lo llame exactamente así, de memoria). Si un día ese permiso falta, «Cuaderno → Preparar» y «Abrir la página del maestro» se lo vuelven a pedir a Google (supuesto: lo dice la documentación de Google; sin probar en real).

### Paso 5 · Publicar la puerta (3 minutos)

1. En el editor de Apps Script, arriba a la derecha: **«Implementar → Nueva implementación»** (Deploy → New deployment).
2. Junto a «Seleccionar tipo» (Select type) pulsa la rueda dentada y elige **«Aplicación web»** (Web app).
3. Rellena:
   - «Descripción»: `Cuaderno PRUEBA`.
   - **«Ejecutar como»** (Execute as): **«Yo»** (Me).
   - **«Quién tiene acceso»** (Who has access): **«Cualquier usuario»** (Anyone). No vale «Cualquier usuario con una cuenta de Google»: los alumnos no inician sesión en Google.
4. Pulsa **«Implementar»** (Deploy). Si vuelve a pedir permiso, dáselo.
5. Copia la **«URL de la aplicación web»**, la que termina en **`/exec`**. Guárdala en un sitio tuyo (un documento tuyo, o una nota): la vas a necesitar. No es secreta, pero no va en ningún repositorio.

*Qué tienes que ver:* una dirección que empieza por `https://script.google.com/macros/s/` y termina en `/exec`.

### Paso 6 · Ver que la puerta está viva (1 minuto)

Pega esa dirección en una pestaña nueva del navegador.

*Qué tienes que ver:* un texto corto que empieza por `{"ok":true,"abierto":true,"libro":"b-…` (comprobado hoy con las hojas de mentira). Si empieza por `{"ok":false` y habla de «Preparar», te has saltado el paso 4.

### Paso 6 bis · Publicar la página del maestro, solo para ti, y guardar el marcador (3 minutos)

Decisión tuya del 30/11/2026: la página del maestro también se abre **en una pestaña normal de Chrome**, sin pasar por el cuadro de la hoja. Así una sesión de Claude que maneja tu navegador puede usarla (por ejemplo, para dar de alta una clase desde la foto de la lista: `guias-de-sesion/CREAR-CLASES-DESDE-UNA-FOTO.md`). Es el mismo programa: se publica **otra vez**, en una segunda implementación que solo te deja entrar a ti.

1. En el editor de Apps Script: **«Implementar → Nueva implementación»** (Deploy → New deployment). Aquí sí es «Nueva»: es otra implementación, no la de la puerta.
2. Rueda dentada → **«Aplicación web»** (Web app).
3. Rellena:
   - «Descripción»: `Página del maestro`.
   - **«Ejecutar como»** (Execute as): **«Yo»** (Me).
   - **«Quién tiene acceso»** (Who has access): **«Solo yo»** (Only myself).
4. «Implementar». Copia su «URL de la aplicación web» (también termina en `/exec`, pero **es otra dirección**: no la confundas con la de la puerta).
5. En una pestaña nueva de **tu** Chrome (el perfil con la cuenta del libro), pega esa dirección y **añade al final `?pagina=maestro`**. Pulsa Intro.
6. Guárdala como **marcador del navegador** con el nombre **«Cuaderno · maestro»** (la estrella de la barra de direcciones). **No la escribas en ningún otro sitio**: ni en el repositorio, ni en Notion, ni en un correo. No la mandes a nadie.

*Qué tienes que ver:* la página del maestro, igual que en el cuadro, ocupando toda la pestaña, con la pestaña del navegador titulada «Cuaderno · página del maestro» (comprobado hoy con las hojas de mentira; sin probar en real). *Si ves un texto corto que empieza por `{"ok":`:* o le falta `?pagina=maestro` al final, o es la dirección de la puerta, o Chrome está con otra cuenta de Google.

**Por qué es seguro.** Aunque alguien conociera esta dirección, «Solo yo» hace que Google no le deje pasar. Y aunque alguien pidiera `?pagina=maestro` en la dirección de la **puerta** (que sí está abierta a cualquiera), el programa solo enseña la página si quien la abre es la cuenta dueña del libro; a cualquier otro le contesta exactamente lo mismo que la puerta contesta siempre, sin pistas de que la página existe. Las órdenes de la página (leer el libro, crear clases…) también comprueban que eres tú. Todo esto, comprobado hoy con las hojas de mentira; cómo da Google el correo de quien visita, **sin probar en real** (supuesto: con «Ejecutar como: yo», Google solo da el correo del visitante cuando es el dueño; a los demás, vacío).

**Cuando cambie el programa** (apartado 5), esta implementación también se edita con «Nueva versión», igual que la de la puerta.

### Paso 7 · Dar de alta la clase de prueba (4 minutos)

(Aquí había antes un paso para instalar un menú «Maestro» ejecutando una función en el editor. Ya no hace falta: con el segundo archivo pegado, el menú «Cuaderno» trae la página como primera línea.)

1. **«Cuaderno → Abrir la página del maestro»**. Se abre un cuadro grande dentro de la hoja. *Si esa línea no está en el menú:* el archivo **maestro** no está pegado o no se ha guardado (paso 3); pégalo, guarda y recarga la hoja. *Si la línea está pero el cuadro no se abre:* todo lo que hace la página lo hace también «Cuaderno → Sin la página (camino de reserva)», con preguntas sencillas (sin probar en real).
2. En «Dar de alta tu primera clase»: grupo **PRUEBA**, curso **5.º**, **5** alumnos. Pulsa «Crear la clase y sus tarjetas». (Para el ensayo también puedes probar la caja **«Lista de la clase»**: pega cinco iniciales inventadas, una por línea, pulsa «Ver la lista», mira la vista previa numerada y «Sí, crear la clase con 5 alumnos». Lo explica el paso 2 del apartado 4.)
3. Salen las tarjetas. **Esta página se enseña una sola vez.** Para el ensayo basta con apuntar dos tarjetas a mano; con una clase de verdad, imprime las tarjetas y la hoja del maestro (apartado 4).
4. En la casilla «Dirección de la puerta» pega la del paso 5: sus tres últimas letras salen en cada tarjeta.
5. Pulsa «He terminado con las tarjetas».

**No cierres ni recargues con las tarjetas a la vista.** Las contraseñas solo existen en esa página: si la recargas o la cierras por otro camino que no sea su botón, se pierden y hay que generar otras. En un navegador corriente, la página pregunta antes de salir (comprobado hoy). Dentro del cuadro de Google, sin probar en real: es posible que el aspa del cuadro o la tecla Escape lo cierren sin preguntar. Si te pasa, no hay nada roto: en «Clases y tarjetas» pulsa «Tarjetas nuevas para toda la clase». Los usuarios son los mismos; como no llegaste a repartir las anteriores, **esa hoja nueva es tu llave**: reparte como quieras y apunta al lado de cada usuario de quién es.

*Qué tienes que ver:* ocho tarjetas (cinco alumnos, dos de reserva y la de la pantalla de la clase), cada una con un usuario como `lince-27` y una contraseña como `cometa47`. En la pestaña «Alumnos» de la hoja, los usuarios; en «Accesos», solo huellas ilegibles: **ninguna contraseña queda escrita en el libro** (comprobado hoy). Dentro de una clase no se repite el animal, y en pantalla los nombres se leen con su tilde («Búho 52»), aunque el usuario se teclee sin ella (`buho-52`).

*Si ya existe una clase con ese grupo*, la página te lo pregunta antes de crear otra: casi siempre lo que quieres no es otra clase, sino «Tarjetas nuevas para toda la clase». Y si creas una clase de más, «Quitar esta clase» la borra entera mientras nadie haya jugado en ella.

---

## 3. Parte C · Ensayar con alumnos inventados (30 minutos)

| Paso | Qué haces | Qué tienes que ver | Min |
|---|---|---|---|
| 1 | Abre `comprobar-puerta.html`, pega la dirección de la puerta y pulsa «Probar» | «Respuesta leída» | 1 |
| 2 | En la misma página, apartado 2: escribe el código de la clase (está en la pestaña «Clases», algo como `PRUEBA-h2d6k7m2`: el grupo, un guion y ocho letras o cifras al azar), pulsa «Ver los usuarios de la clase», elige un usuario y escribe la contraseña de su tarjeta | «Tarjeta correcta: … ha entrado». Dirá «en casa»: es lo normal sin el enlace del aula | 3 |
| 3 | En la página del maestro, pestaña «Clases y tarjetas» → «Enlaces de esta clase». Pega la dirección de la puerta y la de un juego (para el ensayo vale la de cualquiera de tus juegos publicados). Copia el **enlace del aula** y pégalo entero en la primera casilla de `comprobar-puerta.html`. Repite el paso 2 | Ahora dice **«en el aula»** | 4 |
| 3 bis | **La prueba de la fórmula.** En el juego de ejemplo no se puede escribir un título, así que esta prueba se hace mirando: después de jugar una ronda (más abajo, «El ensayo con un juego de verdad»), abre la pestaña «Notas» y pulsa sobre la celda `titulo` y sobre la celda `id` de esa fila | Arriba, en la barra de fórmulas, se lee el mismo texto que en la celda («Tabla del 7», o la tabla que te haya tocado: el ejemplo la elige al azar; y `ronda-…`), sin un signo `=` delante, y la celda `id` no se ha convertido en un número ni en una fecha. Además, desde hoy el programa **no deja entrar** por la puerta un título o un nombre que empiece por `=`, `+`, `-`, `@` o un apóstrofo: lo rechaza y lo apunta en «Avisos» (comprobado hoy). Lo que sigue sin probar en real es la segunda barrera, la de Hojas (el formato de «texto sin formato»), que solo haría falta si un texto así llegara por otro camino | 2 |
| 4 | Repite los pasos 1 y 2 desde el **móvil** y desde una **tableta del aula** | Lo mismo | 5 |
| 5 | En `comprobar-puerta.html`, entra cinco veces seguidas con contraseñas equivocadas **distintas**. Después, con la buena | A la quinta, «Demasiados intentos». Con la buena, tampoco entra | 3 |
| 6 | En la página del maestro: «Alumnos y contraseñas», toca ese usuario y pulsa «Desbloquear». Vuelve a entrar con la buena | Entra. En «Quién ha jugado», abajo, sale el aviso del bloqueo | 2 |
| 7 | En la aplicación de Hojas del **móvil**: repite el paso 5 y marca la casilla `desbloquear` de ese usuario en la pestaña «Alumnos» | Puede entrar otra vez. *Sin probar en real:* si desde el móvil no se desbloquea al marcarla, se desbloquea igual en su siguiente intento | 4 |
| 8 | En la página del maestro, toca un usuario → «Dar una contraseña nueva» → «Sí» | Sale la contraseña nueva en grande. La antigua ya no entra | 1 |
| 9 | **«Cuaderno → Llenar de prueba»** y, cuando acabe, repite el paso 2 | Mete un curso entero inventado. **Apunta cuántos milisegundos tarda ahora** entrar: un libro vacío siempre va rápido; lo que importa es cómo va lleno. *Sin probar en real:* puede tardar varios minutos, y Google corta cualquier programa a los seis (comprobado hoy en su tabla de límites). Si lo corta, apúntalo: habrá que llenarlo por partes | 8 |
| 10 | **La medida que decide si una clase cabe: el guardado del timbre, con el libro lleno.** Después del paso 9, haz «El ensayo con un juego de verdad» de aquí abajo: juega una ronda en el juego de ejemplo y pulsa «Salir». Luego, en Apps Script, a la izquierda, abre **«Ejecuciones»** (Executions) y mira la duración de las últimas filas `doPost` | **Apunta los segundos de la más larga.** Ese envío lleva a la vez la partida, las destrezas, la nota, la sesión y la evidencia, y toca la hoja 27 veces (contado aquí; el tiempo, sin medir). Si dura **2 segundos o menos**, una clase de 25 termina de guardar en un minuto tras el timbre. Si dura **3 o más**, la mitad de la clase verá «no cierres todavía» durante uno a tres minutos: no se pierde nada, pero hay que decírmelo antes de usarlo con una clase, porque entonces toca construir el plan B (diseño, apartado 11) | 5 |

**El ensayo con un juego de verdad.** El juego de ejemplo está en `backend/cuaderno/ejemplo/` (su dirección publicada es la del paso 0 cambiando el final por `/backend/cuaderno/ejemplo/`). En «Enlaces de esta clase» pega esa dirección como «dirección del juego», abre el **enlace del aula** en un ordenador, entra con una tarjeta, juega una ronda y espera a «Guardado ✔». Después mira las pestañas «Sesiones», «Notas» y «Partidas». Las notas del ejemplo llevan un criterio de Matemáticas (el 2.2, puesto solo como ejemplo). Para verlas resumidas: en la página del maestro, «Clases y tarjetas», escribe en la caja de la clase las dos fechas («El primer trimestre acaba el…» y «El segundo acaba el…»), pulsa «Guardar las fechas» y, más abajo, **«Actualizar resumen»**. *Qué tienes que ver:* «Resumen actualizado: 1 fila…», una fila en la pestaña «Resumen» y una pestaña nueva, «Para Séneca», con una fila por cada usuario de la clase. Pulsa «Salir» en el juego y fíjate en que la pantalla dice **«Todo guardado ✔ Ya puedes cerrar»**: es lo que tienen que esperar los alumnos antes de bajar la tapa. (Comprobado hoy de punta a punta sin Google, con el servidor de pruebas y **solo con los botones de la página**: alta de la clase → enlaces → juego → fechas → resumen → «Para Séneca». En la versión anterior ese camino no se podía recorrer a mano: las fechas solo se escribían en una celda y el resumen solo estaba en el menú de Google. Con Google, sin probar.)

**Dos cosas más que conviene ver en el ensayo:**

- **En casa no hay nota.** Abre el **enlace para familias** en otro navegador (o en una ventana privada), entra con la misma tarjeta y juega una ronda. Al acabar dice «Práctica: 4 de 5 (en casa no cuenta para nota)», y en «Notas» no aparece ninguna fila nueva: de casa solo sube el progreso y el día.
- **Dos ordenadores, una partida.** Con el mismo usuario, juega una ronda en cada uno de dos navegadores con el enlace del aula. La pestaña «Partidas» acaba con las rondas de los dos, no con las de uno. El segundo navegador se entera de lo del primero en su siguiente guardado.

Para ensayar **sin Google en absoluto**, con el servidor de pruebas, mira el `README.md`, apartado 3.

**Al terminar el ensayo, borra el libro «Cuaderno PRUEBA»** (apartado 8, pasos 3 y 4) o déjalo solo para probar. Nunca metas alumnado real en él.

---

## 4. Parte D · El libro de verdad

Solo con el permiso de la dirección y la nota a las familias hechos (documento `docs/cuaderno-comun/04-proteccion-de-datos.md`, apartado 6, con sus textos ya ajustados a tu cuenta personal y a Notion), y con la misma cuenta de la parte A.

| Paso | Qué haces | Minutos |
|---|---|---|
| 1 | Pasos 1 a 6 del apartado 2, con un libro llamado **«Cuaderno 2026-27»**. Activa antes la verificación en dos pasos de tu cuenta: es la protección de verdad de todo esto | 25 |
| 2 | **Una clase:** «Cuaderno → Abrir la página del maestro» (o tu marcador «Cuaderno · maestro», paso 6 bis) → «Clases y tarjetas» → grupo (`5B`), curso y número de alumnos. El programa añade dos tarjetas de reserva y la de la pizarra digital. Las de reserva no se cuentan como alumnos: la página dice «25 alumnos y 2 tarjetas de reserva sin estrenar» | 2 |
| 2 bis | **O desde la lista de clase** (decisión tuya del 30/11/2026; lo normal es que lo haga una sesión de Claude con una foto de la lista, siguiendo `guias-de-sesion/CREAR-CLASES-DESDE-UNA-FOTO.md`): grupo y curso, y en **«Lista de la clase»** las iniciales de cada alumno, **una por línea y en el orden de la lista** (vale `A.G.M.`, `1. A.G.M.` o `1 A.G.M.`: el número de delante se quita). «¿Cuántos alumnos?» se puede dejar vacía. Pulsa **«Ver la lista»**: sale una tabla con el número de lista de cada uno (el primero es el 1), y avisos si una línea no vale (no lleva número: los de debajo se quedan con uno de menos si era de un alumno), si hay iniciales repetidas (se pueden guardar) o si algo «¿parece un nombre?». Si la clase ya existe o el grupo no casa con el curso, la vista previa lo avisa y ese botón sale **apagado**: si de verdad la quieres así, hay otro, «Crear la clase de todos modos». Si todo casa, **«Sí, crear la clase con N alumnos»**. Cada alumno sale ya con sus iniciales y su **número de lista** (columna `lista` de «Alumnos», solo para ti), la tarjeta 1 es de verdad la del número 1, las tarjetas llevan «n.º 7» y sus iniciales en «Es de:», y la hoja del maestro va por número de lista. Las dos de reserva salen sin nada. **Para añadir alumnos** después, lo mismo en «Añadir alumnos»: su número sigue desde el mayor de la clase. Si la clase se dio de alta **sin** la lista (nadie tiene número), la página te pide el número de lista del primero que llega («N.º de lista del primero que llega»): no empieza en el 1, que es el de otro alumno. Un número mal puesto se corrige en la ficha del alumno («N.º de lista») | 2 |
| 3 | **Imprime** «Imprimir tarjetas» (diez por hoja, se recortan por las líneas de puntos) e «Imprimir hoja del maestro» (con una columna en blanco; una clase de hasta unos 30 alumnos cabe en una hoja: comprobado hoy con 25 alumnos, sus dos tarjetas de reserva y la de la pantalla). Debajo de la tabla, la hoja trae los mismos usuarios **por orden alfabético** con su número de tarjeta: sirve para buscar en el papel a quien veas en la página, que ordena por usuario. Imprime en el centro y no guardes la página como archivo | 10 |
| 4 | **A mano, en el papel:** en la hoja del maestro, escribe junto a cada tarjeta el número de lista o el nombre (si la diste de alta desde la lista, el número y las iniciales ya vienen impresos: escribe el nombre, si quieres). La tarjeta 1 es para el número 1 de lista. Esa hoja es tu llave y tu copia de las contraseñas: al cajón con llave. **En la página no se escribe ningún nombre** (las iniciales sí, si quieres: paso 4 ter) | 5 |
| 4 bis | **Ojo: el número de tarjeta solo existe en esta primera hoja.** El libro no lo guarda. Si más adelante pulsas «Tarjetas nuevas para toda la clase», **los usuarios no cambian, solo las contraseñas**. **Sin números de lista** en la clase, las tarjetas nuevas salen **sin número**, por orden de usuario: se reparten **por usuario**, mirando en tu llave de quién es cada uno, y apuntas la contraseña nueva junto a su usuario. **Con números de lista** (paso 2 bis), salen **por número de lista**, cada una con su «n.º» y sus iniciales, y la hoja del maestro también. Lo mismo con «Añadir alumnos»: sin la lista, sus tarjetas van sin número y apuntas a mano de quién es cada una; **desde la lista**, cada tarjeta lleva su n.º de lista y sus iniciales | — |
| 4 ter | **Las iniciales, si las quieres** (decisión tuya del 30/11/2026): en la página del maestro, «Clases y tarjetas» → en la caja de la clase, «Poner iniciales». Sale una línea por usuario: escribe detrás de cada uno sus iniciales (`ardilla-87 A.G.M.`) o pega tus líneas desde tu llave, pulsa «Ver qué cambia», mira la tabla y los avisos de líneas que no se entienden, y «Sí, guardar». Para un solo alumno: tócalo en «Alumnos y contraseñas» y usa la casilla «Iniciales» de su ficha. Solo letras, puntos y espacios, hasta 12. **Solo las ves tú** (en el libro y en la página): los juegos no las reciben nunca. Desde entonces salen junto al usuario en la lista, en «Quién ha jugado», en las tarjetas nuevas y en «Resumen» y «Para Séneca». Tu hoja de papel sigue siendo la copia | 5 |
| 5 | Recorta y, si quieres, escribe en la línea «Es de:» de cada tarjeta | 5 |
| 6 | **Las fechas de los trimestres:** en la página del maestro, «Clases y tarjetas», en la caja de cada clase: «El primer trimestre acaba el…» y «El segundo acaba el…», escritas como `22/12/2026`, y «Guardar las fechas». El programa comprueba que se entienden, que la primera es anterior a la segunda y que caen en este curso; si no, te dice por qué y no guarda nada. Sin fechas no se calcula el resumen de notas. **No las escribas a mano en la pestaña «Clases»:** si quedan mal, el programa no las da por buenas, y te enteras tarde | 2 |
| 6 bis | La columna `propuestas` de la pestaña «Clases» déjala vacía, salvo en las clases que usen Matemópolis: en esas escribe `matemopolis`, y solo entonces el programa admite la nota del trimestre que calcula ese juego. **En esas clases, antes de pasar nada a Séneca mira siempre la columna `del_juego` del «Resumen»** (apartado 11): el programa no puede saber si esa nota la ha calculado el juego o la ha escrito un alumno; cuando no cuadra con lo jugado la deja en «revisar», pero la última palabra es tuya | — |
| 7 | «Enlaces de esta clase», por cada juego: copia el **enlace del aula** y ábrelo **tú** una vez en cada dispositivo del aula; el **enlace para familias** se manda por el canal oficial del centro | 1 por dispositivo |
| 8 | Reparte las tarjetas | 5 |
| 8 bis | **El día de clase, al sonar el timbre:** los alumnos pulsan «Salir» y **no cierran hasta que la pantalla diga «Todo guardado ✔ Ya puedes cerrar»** (mientras sube dice «Guardando lo de Lince 27… no cierres todavía»). En tu página, «Quién ha jugado» → «Actualizar»: la columna «Último guardado de hoy» dice a qué hora llegó lo último de cada uno | — |
| 9 | En Notion, en la página de cada clase, pega la dirección de tu libro como una dirección normal (no como bloque de Google Drive). Para llevar las notas a tu Notion, pídeselo a una sesión de Claude en tu ordenador: `guias-de-sesion/PASAR-NOTAS-A-NOTION.md` | 2 |
| 10 | **Si un día generas una credencial de aula nueva** («Cuaderno → Credencial de aula nueva»): vuelve a sacar los enlaces y abre el enlace del aula nuevo en cada dispositivo. Mientras no lo hagas, ese dispositivo cuenta como «casa» y **no guarda notas**; ahora lo dice: el alumno ve en rojo «Este ordenador ya no cuenta como del aula. Avisa a tu maestro» | 1 por dispositivo |

**Para pasar las notas a Séneca: la pestaña «Para Séneca».** La rellena el programa cada noche y cuando pulsas «Actualizar resumen»: una fila por alumno y trimestre, una columna por criterio, con los juegos juntos. **Si diste de alta la clase desde la lista** (paso 2 bis), la primera columna es `lista` y las filas van **por número de lista**, como en Séneca. Si no, va **por usuario y en orden alfabético**, con las iniciales detrás del usuario si las has puesto (paso 4 ter), que es el mismo orden del índice que trae tu hoja del maestro en papel («los mismos usuarios, por orden alfabético → tarjeta 7»): si repartiste la tarjeta 1 al número 1 de lista, lees el número de lista de cada fila de arriba abajo. Qué es cada columna está en el apartado 11.

**Lo que todavía no está:** el libro «Mi vista» (la llave y las notas con número de lista en un libro aparte) no está construido, ni el menú que daba sus fórmulas; ningún texto del programa manda ya a él. Desde el 30/11/2026 el número de lista sí puede estar en el libro del cuaderno (paso 2 bis), solo para ti; qué cambia eso está en el apartado 11. Y qué formato exacto espera tu herramienta de Séneca sigue sin saberse: cuando lo digas, la pestaña se ajusta. Si prefieres la llave en una hoja de cálculo tuya en vez de en papel, el botón «Copiar para la llave» de la página de tarjetas deja lista la tabla tarjeta, usuario y aula para pegarla allí.

**Si das clase a varios grupos**, los pasos 2 a 8 se repiten por cada uno.

---

## 5. Cada vez que cambie el programa (3 minutos)

Cuando el código de este repositorio cambie, quien lo cambie deja al día los dos archivos de `listo-para-pegar` (lo vigila una prueba). Tú solo pegas:

1. En la hoja: «Extensiones → Apps Script».
2. Abre el primer archivo (el del programa), selecciona todo (Ctrl+A), pega encima el `cuaderno.gs` nuevo y guarda.
3. Haz lo mismo con el archivo **maestro** y el `maestro.gs` nuevo.
4. Vuelve a la hoja, recárgala y pulsa **«Cuaderno → Preparar»**: si el programa nuevo trae alguna columna más, la añade en su sitio sin tocar tus filas ni tus columnas (comprobado hoy con las hojas de mentira). **Y si trae algún permiso nuevo, Google te lo pide ahora: márcalo** (la versión del 30/11/2026, la de la página del maestro en una pestaña, trae uno: «ver tu dirección de correo electrónico»; paso 4 del apartado 2). Va **antes** de publicar la versión nueva, para que la puerta nunca quede publicada con un permiso sin dar (qué haría la puerta entonces, sin probar en real).
5. **«Implementar → Gestionar implementaciones»** (Deploy → Manage deployments). Elige la implementación que ya tenías, pulsa el **lápiz** («Editar», Edit), en «Versión» elige **«Nueva versión»** (New version) y pulsa «Implementar» (Deploy). **Haz lo mismo con la implementación «Página del maestro»** (paso 6 bis), si la tienes: si no, tu marcador seguiría abriendo la página vieja.
6. Comprueba con el apartado 6.

**Nunca «Nueva implementación» para actualizar.** Cambiaría la dirección de la puerta y habría que volver a abrir el enlace del aula en todos los dispositivos y mandar otro enlace a las familias. Editar la que hay **conserva la dirección** (comprobado hoy en la documentación de Google: «actualiza la aplicación para todos los usuarios manteniendo la misma URL»).

- *Si lo has pulsado por error:* no pasa nada grave. En «Gestionar implementaciones» verás dos; archiva la nueva y edita la antigua como dice el paso 5.
- *Si solo ha cambiado la página del maestro* (el archivo `maestro.gs`), basta con los pasos 1, 3 y guardar para el cuadro de la hoja: los cuadros usan lo último guardado y no necesitan versión nueva (comprobado hoy en la documentación). **Para tu marcador sí:** edita la implementación «Página del maestro» con «Nueva versión» (paso 5); la de la puerta no hace falta tocarla.
- Entre el paso 2 y el 5, el menú ya usa el programa nuevo y la puerta todavía el viejo. No se rompe nada, pero no lo dejes así: haz los pasos seguidos y fuera del horario de clase.

---

## 6. Cómo comprobar que funciona (2 minutos)

| Comprobación | Cómo | Bien si… |
|---|---|---|
| La puerta está viva | Pega su dirección en el navegador | Sale `{"ok":true,"abierto":true,…` |
| Un juego podrá leer la respuesta | `comprobar-puerta.html` → «Probar», desde el dispositivo y la red que dudes | «Respuesta leída» |
| Una tarjeta vale | `comprobar-puerta.html`, apartado 2, con una tarjeta de la clase PRUEBA | «Tarjeta correcta» |
| Un dispositivo cuenta como «del aula» | Lo mismo, pegando antes el enlace del aula | «en el aula» |
| El programa ve las pestañas | «Cuaderno → Abrir la página del maestro» | Salen tus clases y sus usuarios |
| Llegan datos de los juegos | Pestañas «Sesiones» y «Notas» de la hoja, o «Quién ha jugado» en la página del maestro | Filas de hoy |
| Algo va mal y no sabes qué | Pestaña **«Avisos»** de la hoja | Ahí apunta el programa lo que rechaza y los bloqueos |
| El programa falla | En Apps Script, a la izquierda, «Ejecuciones» (Executions) | Ninguna en rojo |

---

## 7. Si algo sale distinto

| Lo que pasa | Qué hacer |
|---|---|
| No aparece el menú «Cuaderno» | Recarga la hoja y espera diez segundos. Mira que el archivo esté guardado en Apps Script. En el móvil no aparece nunca |
| El menú «Cuaderno» no tiene la línea «Abrir la página del maestro» | Falta el segundo archivo (`maestro`), o no está guardado. Pégalo (apartado 2, paso 3), guarda y recarga la hoja |
| En la página, una clase dice «Una de las fechas… no la entiendo» o «están cambiadas de sitio» | Alguien las ha escrito a mano en la pestaña «Clases». Vuelve a ponerlas en la página, en la caja de esa clase, y «Guardar las fechas» |
| «Actualizar resumen» dice «OJO: 1 nota que ya habías pasado a Séneca ha cambiado» | Han llegado notas atrasadas de ese trimestre (un ordenador que no subió a tiempo) o has corregido alguna. Mira la pestaña «Avisos»: dice qué criterio y cuánto era antes. Si hace falta, corrígela también en Séneca |
| En «Resumen», una fila dice `revisar` en `origen` y no tiene `nota` | Un juego propone una nota que el programa no da por buena (se separa tres puntos de la media, o ese alumno no tiene nada de ese juego en ese trimestre). Mira `del_juego` y `media` y escribe tu decisión en `nota_maestro` |
| Un alumno ve en rojo «Este ordenador ya no cuenta como del aula» | Ese dispositivo tiene un enlace del aula que ya no vale (generaste una credencial nueva, o alguien abrió un enlace que no era). Abre otra vez en él el enlace del aula. Lo que se jugó mientras tanto guardó el progreso, pero no notas |
| Al abrir un enlace del aula, la pantalla dice «Este enlace del aula no vale» | Ese enlace no es de este cuaderno (está cortado, es antiguo o lo ha escrito alguien). El dispositivo sigue como estaba. Saca los enlaces otra vez en la página del maestro |
| Al entrar, «El cuaderno está muy ocupado ahora mismo» | La hoja estaba guardando y no pudo apuntar un intento con contraseña equivocada. No ha comprobado nada: que pruebe otra vez dentro de unos segundos |
| «Preparar» dice que **el libro es una copia** | Has hecho «Archivo → Hacer una copia» de otro libro: la copia tiene los usuarios pero no los secretos, y ninguna contraseña vale. Si aceptas, genera secretos nuevos; después, «Tarjetas nuevas para toda la clase» en cada clase |
| La puerta contesta `{"ok":false,"error":"interno",…«Preparar»` | Falta «Cuaderno → Preparar» |
| La dirección que tengo termina en `/dev` | Es la de pruebas del editor: solo te funciona a ti y lleva otras letras. La buena está en «Implementar → Gestionar implementaciones» y termina en `/exec` |
| La página del maestro propone una dirección de la puerta que no es la tuya | Bórrala y pega la tuya. La página solo puede preguntársela a Google, y Google no siempre contesta la de los alumnos (sin probar en real). Por eso te la enseña para que la mires antes de usarla |
| He cerrado las tarjetas sin imprimirlas | Las contraseñas no se pueden volver a enseñar. **No crees la clase otra vez.** «Clases y tarjetas» → «Tarjetas nuevas para toda la clase» da otras a todos: los usuarios son los mismos; las tarjetas salen sin número y por orden de usuario, o, si la clase tiene números de lista, por número de lista (apartado 4, paso 4 bis) |
| He creado la misma clase dos veces | «Clases y tarjetas» → en la que sobra, «Quitar esta clase». Si nadie ha jugado en ella, se borra entera; si alguien ha jugado, se archiva y sus notas se quedan. Se distinguen por el código que va junto al grupo |
| La fecha de fin de curso está mal | Página del maestro → «Fin de curso» → «Cambiar la fecha». Esa fecha solo sirve para que el programa te recuerde que toca cerrar el curso: los dispositivos no borran nada por ella, así que con corregirla basta |
| Un alumno ha cerrado con «Pendiente de guardar» | No se pierde: lo suyo se queda en ese dispositivo y sube solo en cuanto alguien abra allí cualquier juego, durante cinco semanas. Para subirlo ya: zona del maestro del juego → «Enviar ahora». Si mientras tanto el alumno ha jugado en otro ordenador, su partida de aquel día no se pierde ni hay que volver a sentarlo allí: al subir queda «en espera» en la hoja y se junta sola la próxima vez que entre, donde sea |
| He escrito «baja» a mano en la pestaña «Alumnos» y ese alumno sigue guardando | Debería valer al momento (el programa se entera de la edición; sin probar en real). Si no, tarda como mucho cinco minutos. Para echarlo al instante sin esperar: «Dar una contraseña nueva» |
| El cuadro no deja imprimir | En la página de tarjetas, marca «con la contraseña», pulsa «Copiar para la llave» y pégalo en una hoja tuya para imprimirlo desde allí. O apunta las tarjetas a mano antes de cerrar (sin probar en real que se pueda imprimir desde el cuadro) |
| La página del maestro dice «El libro no ha contestado» | Pulsa «Volver a intentarlo» o «Actualizar». Si dice «La hoja está ocupada», hay una clase guardando: espera un momento |
| Un alumno no puede entrar: «Demasiados intentos» | Página del maestro → toca su usuario → «Desbloquear». O la casilla `desbloquear` de su fila en «Alumnos». O «Desbloquear toda la clase» |
| Un alumno ha olvidado la contraseña | Mira tu hoja del maestro. Solo si alguien se la ha visto: «Dar una contraseña nueva», y apúntala en tu hoja |
| Las tabletas del aula salen como «en casa» | Se conectaron con el enlace de familias. Abre en cada una el **enlace del aula** |
| «No reconozco las cabeceras de la pestaña…» | Alguien ha cambiado el nombre de una columna del programa. Vuelve a ponerle su nombre. No se ha perdido nada. (Las columnas `iniciales` y `lista` de «Alumnos» son la excepción: si **borras** una, los juegos siguen y el programa la vuelve a poner vacía. **No les cambies el nombre:** si le pones el de otra columna, como `curso` o `estado`, es este mismo error hasta que vuelvas a llamarla `iniciales` o `lista`) |
| La página del maestro dice «Falta un permiso del programa: «ver tu dirección de correo electrónico»» (también dentro del libro) | Al dar permiso al programa quedó esa casilla sin marcar. En el libro, «Cuaderno → Preparar» y, cuando Google lo pida, marca todas las casillas. Después, vuelve a abrir la página. Ese permiso solo sirve para comprobar que la página la abres tú (apartado 2, paso 4) |
| Quiero quitar todas las iniciales | Vacía la columna `iniciales` de «Alumnos» (o quítalas en la página) y pulsa «Actualizar resumen»: desaparecen también de «Resumen» y «Para Séneca». Las versiones antiguas del libro las guardan hasta que se borra el libro entero |
| La hoja va lenta («Guardando…» mucho rato) | «Cuaderno → Cambiar el ritmo de los envíos» y súbelo, por ejemplo a 180 |
| Alguien ha podido ver el enlace del aula | «Cuaderno → Credencial de aula nueva», saca los enlaces otra vez y vuelve a abrir el del aula en cada dispositivo |
| Sospechas que alguien usa sesiones ajenas | Página del maestro → «Fin de curso» → «Cerrar todas las sesiones». No borra nada: todos vuelven a entrar con su contraseña |
| Has compartido el libro por error, o temes una fuga | Archiva la implementación (la puerta deja de contestar), díselo a la dirección ese mismo día y apunta qué pasó |

---

## 8. Cerrar y borrar un curso (30 minutos, en septiembre)

La página del maestro, pestaña **«Fin de curso»**, cierra el curso y enseña estos mismos pasos. No puede borrar el libro: el programa solo tiene permiso sobre sus pestañas, y borrar filas no basta porque Google guarda el historial de versiones.

1. Pasa a Séneca lo que cuente y espera a que acabe el plazo de reclamaciones.
2. Página del maestro → «Fin de curso» → escribe `CERRAR` → **«Cerrar el curso»**. La puerta deja de admitir nada (comprobado hoy) y los dispositivos, al saberlo, borran lo que tengan del cuaderno. Si te equivocas, el botón «volver a abrirlo» abre la puerta otra vez, **pero no lo deshace todo**: cada dispositivo que se haya encendido mientras el curso estaba cerrado habrá borrado su conexión y lo que tuviera pendiente de subir. En esos hay que volver a abrir el enlace del aula (comprobado hoy con el servidor de pruebas).
3. En Apps Script: «Implementar → Gestionar implementaciones», elige la implementación y **«Archivar»** (Archive). La dirección deja de contestar (sin probar en real).
4. En Google Drive: botón derecho sobre el libro → **«Mover a la papelera»**. Después, a la izquierda, **«Papelera»** → arriba a la derecha, **«Vaciar papelera»** → **«Eliminar definitivamente»** (nombres leídos hoy en la ayuda de Google en español). Si no la vacías, Google la vacía sola a los 30 días.
5. Borra igual cualquier copia o descarga, y la hoja de cálculo tuya donde hayas pegado la llave, si la hiciste. La hoja del maestro, a la trituradora del centro.
6. En los dispositivos del aula que no se hayan vuelto a encender: zona del maestro del juego → «Borrar este dispositivo».
7. Apunta la fecha del borrado.

**El curso siguiente** es todo nuevo: libro nuevo, los dos archivos pegados, «Preparar», puerta publicada (la dirección es otra), clases y tarjetas nuevas, y enlaces nuevos en cada dispositivo. Por eso es un libro por curso: borrar un curso es borrar un archivo.

**Borrar a un solo alumno** (se va del centro, o su familia se opone): página del maestro → toca su usuario → «Borrar a este alumno». Antes, si la familia lo pide, «Copia de lo suyo» crea una pestaña con todas sus filas. Al terminar, la página te dice lo que queda a mano: borrarlo de tu hoja del maestro, borrar las descargas y apuntar la fecha.

---

## 9. Los nombres de menús y botones, y de dónde salen

| Lo que digo en esta guía | En inglés | Dónde lo he comprobado hoy |
|---|---|---|
| Hojas: «Extensiones → Apps Script» | Extensions → Apps Script | La ruta, en la documentación oficial en inglés. Que el menú se llama «Extensiones» en español, en la ayuda oficial en español. (Una página antigua de esa ayuda todavía dice «Herramientas → Editor de secuencias de comandos»: es el nombre viejo) |
| «Implementar → Nueva implementación» | Deploy → New deployment | Inglés, documentación oficial. Español, tal como lo traduce la documentación oficial para Hispanoamérica |
| «Seleccionar tipo» → «Aplicación web» | Select type → Web app | Igual |
| «Ejecutar como: Yo» | Execute as: Me | Inglés, documentación oficial. Español, de memoria |
| «Quién tiene acceso: Cualquier usuario» | Who has access: Anyone | Que existe la opción para quien no ha iniciado sesión, en la documentación oficial. El nombre en español, de memoria |
| «Quién tiene acceso: Solo yo» | Who has access: Only myself | De memoria (la opción existe en el inglés de la documentación oficial que leí el 29/11; el nombre en español, de memoria) |
| «Implementar → Gestionar implementaciones» → lápiz → «Nueva versión» | Deploy → Manage deployments → Edit → New version | Inglés, documentación oficial. En español puede decir «Administrar implementaciones» |
| «Archivar» | Archive | Inglés, documentación oficial. Español, de memoria |
| «+» → «Secuencia de comandos» | Add a file → Script | Que existe el botón, en la documentación oficial en inglés. Los nombres en español, de memoria |
| «Ejecutar» y el desplegable de funciones | Run | De memoria |
| «Ejecuciones» | Executions | De memoria |
| «Google no ha verificado esta aplicación» → «Configuración avanzada» → «Ir a … (no seguro)» | Google hasn’t verified this app → Advanced → Go to … (unsafe) | Que la pantalla existe y cuándo sale, en la documentación oficial. Los nombres de los enlaces, de memoria |
| Drive: «Mover a la papelera», «Papelera», «Vaciar papelera», «Eliminar definitivamente», 30 días | — | Ayuda oficial de Google Drive **en español**, leída hoy |

---

## 10. Qué está comprobado y qué no

**Comprobado hoy, aquí** (ejecutando `cuaderno.gs` y `maestro.gs` tal como se pegan, sobre unas hojas de Google de mentira, y con un navegador de verdad):

- «Preparar» crea las diez pestañas y los secretos, y la puerta contesta `{"ok":true…` después y un error claro antes.
- La página del maestro da de alta una clase desde el número de alumnos; las tarjetas que enseña entran de verdad por la puerta; en el libro no queda ninguna contraseña escrita.
- Desde la lista de clase (30/11/2026): una prueba hace de sesión de Claude, rellena grupo, curso y 24 iniciales inventadas (con dos repetidas y una línea que no vale), mira la vista previa, confirma y comprueba usuarios, iniciales, números de lista, tarjetas en orden, la hoja del maestro y «Para Séneca» por número de lista. La puerta no da ni las iniciales ni el número.
- La página en una pestaña (paso 6 bis): la dueña del libro la ve; sin cuenta, con otra cuenta o si Google no dice quién es, sale lo mismo que la puerta contesta siempre; y las órdenes de la página tampoco contestan a otro. Todo con las hojas de mentira: cómo da Google el correo de quien visita, sin probar en real.
- Las tarjetas salen diez por hoja en A4 y la hoja del maestro trae la columna en blanco y cabe en una hoja con una clase de 25.
- «Tarjetas nuevas para toda la clase» y «Añadir alumnos» no numeran las tarjetas; sin números de lista, tampoco prometen el orden de lista; con números de lista, salen por número de lista, con su «n.º» y sus iniciales; una clase repetida se pregunta antes de crearla (también desde la lista: el «Sí» se apaga y hace falta «Crear la clase de todos modos»); añadir desde la lista a una clase sin números pide el número del primero; «Quitar esta clase» borra la que nadie ha usado.
- La fecha de fin de curso se comprueba al preparar y se puede cambiar después; una a menos de un mes se pregunta; y cambiarla no hace que ningún dispositivo borre nada.
- Las fechas de los trimestres se ponen en la página y se comprueban (que se entienden, su orden y que caen en el curso); escritas a mano y mal, el programa no las da por buenas y dice qué les pasa.
- El ensayo completo sin Google y **solo con los botones de la página**: alta de la clase, enlaces, un alumno que entra con ellos en el juego de ejemplo, fechas de los trimestres, «Actualizar resumen», y su nota en «Resumen» y en «Para Séneca».
- Con el segundo archivo pegado, el menú «Cuaderno» trae «Abrir la página del maestro» sin instalar nada.
- En un navegador corriente, recargar con las tarjetas a la vista pregunta antes.
- Una contraseña nueva son tres toques, la antigua deja de valer y se cierra la sesión que hubiera.
- Desbloquear, sacar los dos enlaces, cerrar el curso, volver a abrirlo y borrar a un alumno.
- `comprobar-puerta.html` distingue «Respuesta leída», «Enviado, pero no puedo leer la respuesta», «No llega» y «no es el cuaderno».

**Sin probar en real** (hay que hacerlo en Google, y esta guía es el guion):

1. Que la cuenta del libro (tu cuenta personal) deje elegir «Cualquier usuario», que el navegador lea la respuesta desde GitHub y que la red del colegio la deje pasar. Es la parte A.
2. Las pantallas de permiso, tal como las describo.
3. Que la línea «Abrir la página del maestro» aparezca en el menú «Cuaderno» al recargar la hoja (depende de que Google deje a un menú puesto al abrir llamar a una función de otro archivo del mismo proyecto: es lo normal, pero no está probado), que el submenú «Sin la página» se vea, y que el cuadro se abra con ese tamaño.
3 bis. Que el cuadro de Google pregunte antes de cerrarse con las tarjetas a la vista (lo más probable es que **no**: por eso la guía dice qué hacer si pasa).
4. Que desde el cuadro se pueda imprimir y copiar al portapapeles.
5. Qué dirección de la puerta propone la página dentro del libro.
6. Cuánto tarda la página del maestro en leer el libro cuando está lleno.
7. Que «Llenar de prueba» termine dentro de los seis minutos que Google deja a cada ejecución.
8. Todos los minutos de esta guía: son una estimación.

---

## 11. Qué es cada pestaña y cada columna

Las pestañas las crea «Preparar». En cada una, las columnas del programa van a la izquierda y las tuyas a la derecha; el programa nunca escribe en las tuyas. **No cambies el nombre de una cabecera del programa.** En ninguna pestaña hay nombres: solo usuarios inventados (`lince-27`) y, si los pones, sus iniciales (`A.G.M.`) y su número de lista (columna `lista` de «Alumnos», y en «Para Séneca»), los dos desde el 30/11/2026, solo para ti: la puerta no los da nunca. Quién es cada uno lo dicen las iniciales, el número de lista o tu hoja del maestro.

| Pestaña | Para qué sirve | ¿La tocas tú? |
|---|---|---|
| **Clases** | Una fila por clase | Sí: `de_casa` y `propuestas`. Las fechas de los trimestres se ponen desde la página del maestro |
| **Alumnos** | Una fila por usuario | Poco: `iniciales` y `lista` (mejor desde la página), la casilla `desbloquear`, y `baja` en `estado` si un alumno se va |
| **Accesos** (gris) | La huella de cada contraseña y los bloqueos | No |
| **Notas** | Una fila por resultado de un alumno en un juego | Solo `cuenta` y `nota_maestro` |
| **Destrezas** | Cómo va cada alumno en cada cosa que practica | Solo `nivel_maestro` |
| **Sesiones** | Quién ha jugado, qué día, dónde y cuánto | No |
| **Evidencias** | Hechos sueltos (un partido, un turno), sobre todo de Educación Física | No |
| **Partidas** (gris) | El guardado de cada juego, para seguir en otro dispositivo | No |
| **Resumen** | La nota de cada alumno por criterio, trimestre y juego | Solo `nota_maestro` y `copiada` |
| **Para Séneca** | Las mismas notas en una tabla para copiar: una fila por alumno y trimestre, una columna por criterio, los juegos juntos. No la crea «Preparar»: aparece la primera vez que se actualiza el resumen, y el programa la rehace entera cada vez | No. La columna `lista` la pone el programa cuando los alumnos tienen número de lista (mira abajo) |
| **Avisos** | Lo que el programa quiere que veas | Léela de vez en cuando |

**Las columnas con nombre raro, una por una:**

| Pestaña | Columna | Qué quiere decir |
|---|---|---|
| Clases | `aula` | El código de la clase: el grupo y una cola al azar (`5B-k7m2p4x9`). No se teclea: va dentro de los enlaces |
| Clases | `t1_hasta`, `t2_hasta` | El último día del primer y del segundo trimestre. Se ponen en la página del maestro, que las comprueba. Sin ellas no hay resumen |
| Clases | `alumnos` | Cuántos alumnos dijiste al crear la clase, sin las tarjetas de reserva. Es para que la página diga «2 de 25 han jugado hoy» y no «2 de 27» |
| Clases | `de_casa` | Qué se guarda de lo que se juega en casa. `progreso` (lo normal): solo la partida, las destrezas y el día. `todo`: también notas y minutos, marcados como de casa |
| Clases | `propuestas` | Vacía en casi todas las clases. Si escribes `matemopolis`, el programa admite en esa clase la nota del trimestre que calcula Matemópolis. Sin eso, la rechaza |
| Alumnos | `iniciales` | Las iniciales del alumno, que pones tú (paso 4 ter del apartado 4). Solo para ti: los juegos no las reciben. «Resumen» y «Para Séneca» las copian detrás de `usuario` al actualizar. Si escribes a mano algo que no son iniciales (solo letras, puntos y espacios, hasta 12), no se copia y «Actualizar resumen» te lo dice. Si borras la columna, no se rompe nada: vuelve, vacía. **No le cambies el nombre** (con el de otra columna, el programa para con el error de cabeceras). La página tampoco enseña ni imprime lo que no sean iniciales: en la ficha del alumno te avisa para que lo corrijas. Escribe iniciales, no nombres: si pones algo como «ANA RUIZ», la vista previa lo marca con «¿un nombre?» |
| Alumnos | `lista` | El **número de lista** del alumno (1, 2, 3…), si diste de alta la clase o añadiste alumnos desde la lista (paso 2 bis del apartado 4). Solo para ti, como las iniciales: los juegos no lo reciben nunca. «Para Séneca» lo pone delante y ordena por él. Se corrige en la ficha del alumno («N.º de lista»); a mano también vale, pero si escribes algo que no es un número del 1 al 99 no se copia y «Actualizar resumen» te lo dice. Dos alumnos de la clase no pueden tener el mismo número desde la página. Si borras la columna, vuelve vacía |
| Alumnos | `figura` | El número del dibujito que acompaña al usuario en la lista. No es un avatar suyo |
| Alumnos | `desbloquear` | Una casilla. Si la marcas, el alumno puede volver a intentar entrar, y el programa la desmarca |
| Accesos | `huella` | Lo que queda de la contraseña. No se puede leer ni sirve para entrar |
| Accesos | `cerrado`, `bloqueos` | Si hoy tiene la entrada cerrada por contraseñas falladas, desde dónde y (solo si fue desde el aula) hasta qué hora. De casa no se escribe ninguna hora. Se vacían al desbloquear, y lo de días pasados se quita solo |
| Notas | `codigo`, `criterio` | El criterio de evaluación: el código completo (`LCL.5.5.1`: área, curso, competencia y número) y la forma corta que se lee en la Orden (`5.1.a`). **Si están vacíos, esa nota se guarda pero no entra en el «Resumen»**: es lo que pasa hoy con Multiplicópolis y Verbópolis, que todavía no dicen criterio |
| Notas | `nota`, `calificacion` | La nota del 1 al 10, con un decimal, que calcula el programa con aciertos e intentos; y su Insuficiente, Suficiente, Bien, Notable o Sobresaliente |
| Notas | `tipo` | Qué era: un caso, un examen, una práctica… `inicial` es una prueba de nivel (no cuenta para nota) y `propuesta` es la nota del trimestre que calcula un juego |
| Notas | `donde` | `aula` si se hizo en un dispositivo del aula, `casa` si no. Lo decide el programa, no el juego. `antes` es un resultado antiguo que tú aceptaste enlazar |
| Notas | `sello` | Los puntos del sello del maestro de La Lupa (0 a 4), si lo hay |
| Notas | `cambios` | Cuántas veces ha vuelto esa misma nota con otros aciertos. El programa se queda con la primera. Si no es 0, mírala |
| Notas | `id`, `recibido` | El identificador que le puso el juego, y cuándo llegó a la hoja |
| Notas | `cuenta` (tuya) | Vacía quiere decir «lo que diga la regla»: cuenta lo hecho en el aula que no sea de tipo `inicial`. Escribe `sí` o `no` solo para llevarle la contraria |
| Notas | `nota_maestro` (tuya) | Si la escribes, manda sobre `nota` |
| Destrezas | `nivel`, `estado` | Cómo va: `sin-datos`, `aprendiendo`, `le-sale`, `dominada` o `por-repasar` |
| Destrezas | `aciertos`, `intentos` | El total, sumando lo hecho en clase y en casa, en todos los dispositivos |
| Destrezas | `dias`, `ultimo_dia` | En cuántos días distintos ha practicado eso, y el último. Los cuenta la hoja con las fechas de lo que llega, no el reloj de cada ordenador |
| Destrezas | `sumados` | Es del programa: le sirve para no contar dos veces lo mismo. Son códigos con una fecha detrás (`k3f9x2@270112`). No se toca |
| Destrezas | `nivel_maestro` (tuya) | Si la escribes, es lo que reciben los juegos en lugar de `nivel` |
| Sesiones | `minutos`, `actividades`, `respuestas`, `aciertos` | Lo jugado en esa entrada. De casa van vacíos: de casa solo se guarda el día |
| Partidas | `hueco` | Qué partida es: `principal`, o `casa` si el juego separa la de casa. Una fila con `espera-principal` es una partida que subió de un ordenador sin el alumno delante y espera a juntarse con la suya: se junta y desaparece sola la próxima vez que ese alumno entra |
| Partidas | `avance` | Un número que da el juego y que solo crece (rondas, puntos). Decide cuál vale cuando dos partidas no se pueden juntar |
| Resumen | `trimestre`, `juego` | Hay **una fila por alumno, criterio, trimestre y juego**. Si dos juegos tocan el mismo criterio, son dos filas: en Séneca lo cómodo es una actividad evaluable por juego |
| Resumen | `n_notas`, `media` | Cuántas notas cuentan y su media |
| Resumen | `del_juego` | La nota que propone el propio juego para ese criterio y trimestre, si la manda (solo Matemópolis, y solo si lo has permitido en «Clases») |
| Resumen | `nota`, `origen` | **El número entero que pide Séneca.** `origen` dice de dónde sale: `media` (la media redondeada, con los medios hacia arriba) o `juego` (la de `del_juego`, cuando el programa la da por buena). **`revisar`** quiere decir que el juego propone una nota y el programa **no** la da por buena: o se separa tres puntos o más de la media de las notas, o ese alumno no tiene en ese trimestre ninguna nota ni sesión de ese juego en el aula. Entonces `nota` está vacía a propósito: mira `del_juego` y `media`, y escribe tu decisión en `nota_maestro`. También queda apuntado en «Avisos» |
| Resumen | `nota_maestro` (tuya) | Tu decisión. **A Séneca va esta si la has escrito y, si no, `nota`** |
| Resumen | `copiada` (tuya) | El día en que la pasaste a Séneca. Si después esa fila cambia, «Actualizar resumen» te lo dice y lo apunta en «Avisos» |
| Para Séneca | `grupo`, `aula`, `trimestre`, `usuario` | De quién es la fila. Van por número de lista si los alumnos lo tienen (columna `lista`, abajo); si no, por orden alfabético de usuario: el mismo orden del índice de tu hoja del maestro en papel |
| Para Séneca | una columna por criterio (`LCL.5.5.1`…) | La nota entera de ese alumno en ese criterio y trimestre, **juntando todos los juegos**: la media de todas las notas que cuentan. Vacía: no tiene notas de ese criterio. **`revisar`**: hay una fila del «Resumen» en `revisar` y sin `nota_maestro`; no la pases a Séneca sin mirarla |
| Para Séneca | `lista` | Sale sola, la primera, en cuanto algún alumno tiene su número en la columna `lista` de «Alumnos» (alta desde la lista, 30/11/2026), y entonces las filas de cada clase y trimestre van por número de lista; los que no lo tienen (las tarjetas de reserva), al final. Si nadie tiene número, no está y las filas van por usuario, como antes. Si antes la habías añadido tú a mano, lo que escribiste vale para quien no tenga número en «Alumnos». Ten en cuenta que con el número de lista, quien vea el libro y tenga la lista de clase sabe de quién es cada nota (documento `04`) |
| Avisos | `veces` | Cuántas veces ha pasado lo mismo ese día: una fila que dice 40, no cuarenta filas |

**Por qué un alumno que jugó en casa no tiene nota.** Porque, salvo que tú pongas `todo` en `de_casa`, de lo que se juega en casa solo se guarda el progreso (la partida y las destrezas) y el día. Las notas son de lo que se hace en el aula.

**Lo que dice «Actualizar resumen» al terminar:** cuántas filas ha calculado y cuántas tiene «Para Séneca»; si ha cambiado alguna nota que ya habías pasado a Séneca; cuántos avisos hay de notas propuestas por un juego que no se dan por buenas; si han llegado notas con fecha atrasada; qué clases no ha podido calcular y por qué (faltan las fechas, no se entienden o están cambiadas de sitio); y **cuántas notas se han quedado fuera por no tener criterio**.

**Las notas de un trimestre ya cerrado pueden cambiar durante cinco semanas.** El programa admite notas con fecha de hasta treinta y cinco días atrás, para lo que se quedó sin subir en un ordenador antes de vacaciones. Por eso, después de pasar un trimestre a Séneca, escribe la fecha en `copiada`: si luego cambia algo, te enteras.
