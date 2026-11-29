# Guía de montaje del cuaderno

**Resumen (conclusión).** Montar el cuaderno son **unos 25 minutos de ordenador la primera vez**: crear una hoja de cálculo, pegar dos archivos, pulsar «Preparar», publicar la puerta y dar de alta una clase. Después, **cada clase son unos 20 minutos** (crearla, imprimir y recortar sus tarjetas) y **cada actualización del programa, 3 minutos**. Todo lo que hay aquí está probado en este repositorio contra un Google de mentira, pero **nada se ha hecho todavía en Google de verdad**: por eso cada paso dice qué tienes que ver y qué hacer si ves otra cosa. Empieza siempre por el libro **«Cuaderno PRUEBA»**, con alumnos inventados y la cuenta que quieras; el libro de verdad, con la cuenta del centro, solo cuando tengas el permiso de la dirección y la nota a las familias.

Fecha: 29/11/2026. Sigue el diseño `docs/cuaderno-comun/05-diseno.md` (apartado 10).

**Cómo leer esta guía.**

- **Comprobado** quiere decir que lo he ejecutado hoy aquí, con las hojas de Google de mentira, o que lo he leído hoy en la documentación oficial de Google. **(supuesto)** es algo que doy por bueno sin haberlo podido comprobar. **Sin probar en real** es lo que depende de hacerlo en Google.
- **Los nombres de menús y botones de Google.** Los de Google Drive y los de Hojas de cálculo los he leído hoy en la ayuda oficial en español. Los del editor de Apps Script solo he podido leerlos hoy **en inglés**; el nombre en español lo escribo como lo traduce la documentación oficial o como lo recuerdo, y entre paréntesis va el inglés, que es el seguro. Si tu pantalla dice otra palabra parecida, es esa. La tabla completa está en el apartado 9.
- Necesitas un **ordenador**. El menú de un programa no aparece en el móvil (comprobado hoy en la documentación de Google para los botones con programa: «no se ejecuta si se pulsa en el móvil»; para los menús, supuesto muy probable).

---

## 0. De un vistazo

| Qué | Cuándo | Minutos |
|---|---|---|
| **A. La prueba que decide** (apartado 1) | Una vez, con la cuenta del centro, antes de nada más | 15 |
| **B. Montar el libro «Cuaderno PRUEBA»** (apartado 2) | Una vez, para ensayar | 25 |
| **C. Ensayar con alumnos inventados** (apartado 3) | Una vez | 30 |
| **D. El libro de verdad** (apartado 4) | Cada curso, con los papeles hechos | 25, y 20 por clase |
| **Actualizar el programa** (apartado 5) | Cada vez que cambie el código | 3 |
| **Comprobar que funciona** (apartado 6) | Cuando dudes | 2 |
| **Cerrar y borrar el curso** (apartado 8) | En septiembre | 30 |

**Los dos archivos que vas a pegar** están en este repositorio. No se editan a mano:

| Archivo | Qué es |
|---|---|
| `backend/cuaderno/apps-script/listo-para-pegar/cuaderno.gs` | El programa: la puerta, las pestañas y el menú «Cuaderno» |
| `backend/cuaderno/maestro/listo-para-pegar/maestro.gs` | La página del maestro, que se abre dentro del libro |

**La página de comprobación** es `backend/cuaderno/maestro/comprobar-puerta.html`. Es un solo archivo: funciona publicada en GitHub (que es como la abrirán las tabletas) y también haciendo doble clic sobre ella en tu ordenador. Su dirección publicada es la de tu repositorio en GitHub Pages seguida de `/backend/cuaderno/maestro/comprobar-puerta.html` (supuesto: que Pages publique esa carpeta igual que publica los juegos; sin probar).

---

## 1. Parte A · La prueba que decide (15 minutos, con la cuenta del centro)

Tres cosas pueden tumbar el plan entero y se saben en un cuarto de hora. Hazla **antes** de imprimir una sola tarjeta. Se hace con el programa completo y un libro vacío: no hay ningún alumno dentro.

| Paso | Qué haces | Qué tienes que ver | Min |
|---|---|---|---|
| 1 | Con la cuenta `@g.educaand.es`, sigue los pasos 1 a 5 del apartado 2 (crear la hoja, pegar el programa, «Preparar» e implementar) | En el paso de implementar, **mira qué opciones ofrece «Quién tiene acceso»** (Who has access). Tiene que dejarte elegir **«Cualquier usuario»** (Anyone), no solo «Cualquier usuario con una cuenta de Google» ni «Cualquier usuario de» tu centro | 8 |
| 2 | Abre `comprobar-puerta.html` **publicada en GitHub**, pega la dirección que termina en `/exec` y pulsa «Probar» | **«Respuesta leída»**, en verde, con el identificador del libro | 2 |
| 3 | Repite el paso 2 desde **un ordenador del colegio con la red del colegio** y desde **una tableta** de las que usará la clase (y un iPad, si los hay) | Lo mismo | 4 |
| 4 | En Apps Script: «Implementar → Gestionar implementaciones» (Deploy → Manage deployments), elige la implementación y pulsa «Archivar» (Archive). Vuelve a pulsar «Probar» | Ya **no** dice «Respuesta leída» | 1 |

**Si sale distinto:**

| Lo que ves | Qué significa | Qué haces |
|---|---|---|
| En «Quién tiene acceso» no está «Cualquier usuario» | La cuenta del centro no deja publicar la puerta para quien no ha iniciado sesión | Para aquí. Hay que preguntar a quien administra las cuentas del centro. No uses una cuenta personal con alumnado real |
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
3. Abre en este repositorio `backend/cuaderno/apps-script/listo-para-pegar/cuaderno.gs`, selecciónalo todo, cópialo y pégalo en el editor.
4. Pulsa el icono de guardar («Guardar proyecto») o Ctrl+S.
5. Arriba, donde pone «Proyecto sin título» (Untitled project), ponle **Cuaderno**. Ese nombre es el que verás al dar permiso.

*Qué tienes que ver:* ningún aviso en rojo al guardar. Si sale uno, casi seguro que el archivo no se ha copiado entero: bórralo todo y vuelve a pegar.

### Paso 3 · Pegar la página del maestro (2 minutos)

1. En el editor, a la izquierda, junto a «Archivos», pulsa el **«+»** (Add a file) y elige **«Secuencia de comandos»** (Script). Llámalo **maestro**.
2. Borra lo que traiga, pega entero `backend/cuaderno/maestro/listo-para-pegar/maestro.gs` y guarda.

*Qué tienes que ver:* dos archivos en la lista de la izquierda. El orden no importa.

### Paso 4 · «Preparar» y dar permiso (5 minutos)

1. Vuelve a la pestaña de la hoja y **recárgala** (F5). A los pocos segundos aparece, al final de los menús, el menú **«Cuaderno»**.
2. Pulsa **«Cuaderno → Preparar»**.
3. Google pide permiso, una sola vez. Sale un cuadro «Autorización necesaria»: pulsa «Aceptar» o «Continuar», elige tu cuenta y, si te enseña una lista de permisos con casillas, **márcalas todas** (comprobado hoy en la documentación: ahora Google deja conceder los permisos uno a uno, y al programa le hacen falta todos). Pulsa «Permitir».
   - **Con una cuenta personal** (`@gmail.com`) sale antes una pantalla que asusta: «Google no ha verificado esta aplicación». Es normal: el programa es tuyo y no está publicado en ninguna tienda. Pulsa «Configuración avanzada» y después «Ir a Cuaderno (no seguro)». (Supuesto: los nombres de esos dos enlaces los escribo de memoria; la documentación de hoy confirma que la pantalla existe, no cómo se llaman.)
   - **Con la cuenta del centro** esa pantalla no debería salir (comprobado hoy en la documentación: no hace falta verificación cuando el programa y quien lo usa son de la misma organización de Google Workspace). Sin probar en real.
4. Si después de dar el permiso no pasa nada, vuelve a pulsar **«Cuaderno → Preparar»**: la primera vez suele servir solo para dar el permiso (supuesto).
5. Te pregunta **qué día se borra este curso**. Déjalo vacío para que sea el 30 de septiembre.

*Qué tienes que ver:* un aviso «Pestañas creadas: Clases, Alumnos, Accesos, Notas, Destrezas, Sesiones, Evidencias, Partidas, Resumen, Avisos. Secretos del libro generados. Fin de curso: …» (comprobado hoy con las hojas de mentira). Abajo aparecen las diez pestañas; «Accesos» y «Partidas», en gris, son del programa y no se tocan a mano.

Lo que pide permiso el programa: ver y cambiar **solo esta hoja de cálculo** (no puede abrir ninguna otra cosa de tu Drive: comprobado en el código, lleva la anotación que lo limita), enseñar cuadros dentro de la hoja y ejecutarse solo cada noche para actualizar el resumen.

### Paso 5 · Publicar la puerta (3 minutos)

1. En el editor de Apps Script, arriba a la derecha: **«Implementar → Nueva implementación»** (Deploy → New deployment).
2. Junto a «Seleccionar tipo» (Select type) pulsa la rueda dentada y elige **«Aplicación web»** (Web app).
3. Rellena:
   - «Descripción»: `Cuaderno PRUEBA`.
   - **«Ejecutar como»** (Execute as): **«Yo»** (Me).
   - **«Quién tiene acceso»** (Who has access): **«Cualquier usuario»** (Anyone). No vale «Cualquier usuario con una cuenta de Google»: los alumnos no inician sesión en Google.
4. Pulsa **«Implementar»** (Deploy). Si vuelve a pedir permiso, dáselo.
5. Copia la **«URL de la aplicación web»**, la que termina en **`/exec`**. Guárdala en un sitio tuyo (por ejemplo, en una celda de tu libro «Mi vista»): la vas a necesitar. No es secreta, pero no va en ningún repositorio.

*Qué tienes que ver:* una dirección que empieza por `https://script.google.com/macros/s/` y termina en `/exec`.

### Paso 6 · Ver que la puerta está viva (1 minuto)

Pega esa dirección en una pestaña nueva del navegador.

*Qué tienes que ver:* un texto corto que empieza por `{"ok":true,"abierto":true,"libro":"b-…` (comprobado hoy con las hojas de mentira). Si empieza por `{"ok":false` y habla de «Preparar», te has saltado el paso 4.

### Paso 7 · Poner el menú «Maestro» (2 minutos, una sola vez por libro)

1. En el editor de Apps Script, abre el archivo **maestro**.
2. Arriba, en el desplegable de funciones que hay junto a «Depurar», elige **`instalarMenuDelMaestro`** y pulsa **«Ejecutar»** (Run).
3. Vuelve a la hoja y recárgala.

*Qué tienes que ver:* un menú nuevo, **«Maestro»**, con una sola línea: **«Abrir la página del maestro»**.

*Si el menú «Maestro» no aparece:* se puede abrir la página igual. En el editor, elige la función **`abrirPaginaDelMaestro`**, pulsa «Ejecutar» y cambia a la pestaña de la hoja: el cuadro se abre allí (supuesto, sin probar en real). Y si tampoco, todo lo que hace la página lo hace también el menú «Cuaderno», con preguntas sencillas.

### Paso 8 · Dar de alta la clase de prueba (4 minutos)

1. **«Maestro → Abrir la página del maestro»**. Se abre un cuadro grande dentro de la hoja.
2. En «Dar de alta tu primera clase»: grupo **PRUEBA**, curso **5.º**, **5** alumnos. Pulsa «Crear la clase y sus tarjetas».
3. Salen las tarjetas. **Esta página se enseña una sola vez.** Para el ensayo basta con apuntar dos tarjetas a mano; con una clase de verdad, imprime las tarjetas y la hoja del maestro (apartado 4).
4. En la casilla «Dirección de la puerta» pega la del paso 5: sus tres últimas letras salen en cada tarjeta.
5. Pulsa «He terminado con las tarjetas».

*Qué tienes que ver:* ocho tarjetas (cinco alumnos, dos de reserva y la de la pantalla de la clase), cada una con un usuario como `lince-27` y una contraseña como `cometa47`. En la pestaña «Alumnos» de la hoja, los usuarios; en «Accesos», solo huellas ilegibles: **ninguna contraseña queda escrita en el libro** (comprobado hoy).

---

## 3. Parte C · Ensayar con alumnos inventados (30 minutos)

| Paso | Qué haces | Qué tienes que ver | Min |
|---|---|---|---|
| 1 | Abre `comprobar-puerta.html`, pega la dirección de la puerta y pulsa «Probar» | «Respuesta leída» | 1 |
| 2 | En la misma página, apartado 2: escribe el código de la clase (está en la pestaña «Clases», algo como `PRUEBA-h2d6`), pulsa «Ver los usuarios de la clase», elige un usuario y escribe la contraseña de su tarjeta | «Tarjeta correcta: … ha entrado». Dirá «en casa»: es lo normal sin el enlace del aula | 3 |
| 3 | En la página del maestro, pestaña «Clases y tarjetas» → «Enlaces de esta clase». Pega la dirección de la puerta y la de un juego (para el ensayo vale la de cualquiera de tus juegos publicados). Copia el **enlace del aula** y pégalo entero en la primera casilla de `comprobar-puerta.html`. Repite el paso 2 | Ahora dice **«en el aula»** | 4 |
| 4 | Repite los pasos 1 y 2 desde el **móvil** y desde una **tableta del aula** | Lo mismo | 5 |
| 5 | En `comprobar-puerta.html`, entra cinco veces seguidas con contraseñas equivocadas **distintas**. Después, con la buena | A la quinta, «Demasiados intentos». Con la buena, tampoco entra | 3 |
| 6 | En la página del maestro: «Alumnos y contraseñas», toca ese usuario y pulsa «Desbloquear». Vuelve a entrar con la buena | Entra. En «Quién ha jugado», abajo, sale el aviso del bloqueo | 2 |
| 7 | En la aplicación de Hojas del **móvil**: repite el paso 5 y marca la casilla `desbloquear` de ese usuario en la pestaña «Alumnos» | Puede entrar otra vez. *Sin probar en real:* si desde el móvil no se desbloquea al marcarla, se desbloquea igual en su siguiente intento | 4 |
| 8 | En la página del maestro, toca un usuario → «Dar una contraseña nueva» → «Sí» | Sale la contraseña nueva en grande. La antigua ya no entra | 1 |
| 9 | **«Cuaderno → Llenar de prueba»** y, cuando acabe, repite el paso 2 | Mete un curso entero inventado. **Apunta cuántos milisegundos tarda ahora** entrar: un libro vacío siempre va rápido; lo que importa es cómo va lleno. *Sin probar en real:* puede tardar varios minutos, y Google corta cualquier programa a los seis (comprobado hoy en su tabla de límites). Si lo corta, apúntalo: habrá que llenarlo por partes | 8 |

Cuando exista el juego de ejemplo y un juego esté conectado (ver `docs/cuaderno-comun/06-como-conectar-un-juego.md`), el ensayo se completa abriendo el enlace del aula en un ordenador, jugando, esperando a «Guardado ✔» y mirando las filas en las pestañas «Sesiones», «Notas» y «Partidas».

**Al terminar el ensayo, borra el libro «Cuaderno PRUEBA»** (apartado 8, pasos 3 y 4) o déjalo solo para probar. Nunca metas alumnado real en él.

---

## 4. Parte D · El libro de verdad

Solo con el permiso de la dirección y la nota a las familias hechos (documento `docs/cuaderno-comun/04-proteccion-de-datos.md`, apartado 6), y con la cuenta `@g.educaand.es`.

| Paso | Qué haces | Minutos |
|---|---|---|
| 1 | Pasos 1 a 7 del apartado 2, con un libro llamado **«Cuaderno 2026-27»**. Activa antes la verificación en dos pasos de tu cuenta: es la protección de verdad de todo esto | 25 |
| 2 | **Una clase:** «Maestro → Abrir la página del maestro» → «Clases y tarjetas» → grupo (`5B`), curso y número de alumnos. El programa añade dos tarjetas de reserva y la de la pizarra digital | 2 |
| 3 | **Imprime** «Imprimir tarjetas» (diez por hoja, se recortan por las líneas de puntos) e «Imprimir hoja del maestro» (toda la clase en una hoja, con una columna en blanco). Imprime en el centro y no guardes la página como archivo | 10 |
| 4 | **A mano, en el papel:** en la hoja del maestro, escribe junto a cada tarjeta el número de lista o el nombre. La tarjeta 1 es para el número 1 de lista. Esa hoja es tu llave y tu copia de las contraseñas: al cajón con llave. **En la página no se escribe ningún nombre** | 5 |
| 5 | Recorta y, si quieres, escribe en la línea «Es de:» de cada tarjeta | 5 |
| 6 | En la pestaña **«Clases»** de la hoja, escribe en `t1_hasta` y `t2_hasta` el último día del primer y del segundo trimestre, como `2026-12-22`. Sin eso no se calcula el resumen de notas (la página del maestro te lo recuerda) | 2 |
| 7 | «Enlaces de esta clase», por cada juego: copia el **enlace del aula** y ábrelo **tú** una vez en cada dispositivo del aula; el **enlace para familias** se manda por el canal oficial del centro | 1 por dispositivo |
| 8 | Reparte las tarjetas | 5 |
| 9 | En Notion, en la página de cada clase, pega la dirección de tu libro como una dirección normal (no como bloque de Google Drive) | 2 |

**Lo que todavía no está:** el libro «Mi vista» con sus tres fórmulas (el menú para sacarlas no está construido). Mientras tanto la llave es la hoja del maestro en papel. Si prefieres tenerla en una hoja de cálculo tuya, el botón «Copiar para la llave» de la página de tarjetas deja lista la tabla tarjeta, usuario y aula para pegarla allí y añadirle el número de lista.

**Si das clase a varios grupos**, los pasos 2 a 8 se repiten por cada uno.

---

## 5. Cada vez que cambie el programa (3 minutos)

Cuando el código de este repositorio cambie, quien lo cambie deja al día los dos archivos de `listo-para-pegar` (lo vigila una prueba). Tú solo pegas:

1. En la hoja: «Extensiones → Apps Script».
2. Abre el primer archivo (el del programa), selecciona todo (Ctrl+A), pega encima el `cuaderno.gs` nuevo y guarda.
3. Haz lo mismo con el archivo **maestro** y el `maestro.gs` nuevo.
4. **«Implementar → Gestionar implementaciones»** (Deploy → Manage deployments). Elige la implementación que ya tenías, pulsa el **lápiz** («Editar», Edit), en «Versión» elige **«Nueva versión»** (New version) y pulsa «Implementar» (Deploy).
5. Vuelve a la hoja, recárgala y pulsa **«Cuaderno → Preparar»**: si el programa nuevo trae alguna columna más, la añade en su sitio sin tocar tus filas ni tus columnas (comprobado hoy con las hojas de mentira).
6. Comprueba con el apartado 6.

**Nunca «Nueva implementación» para actualizar.** Cambiaría la dirección de la puerta y habría que volver a abrir el enlace del aula en todos los dispositivos y mandar otro enlace a las familias. Editar la que hay **conserva la dirección** (comprobado hoy en la documentación de Google: «actualiza la aplicación para todos los usuarios manteniendo la misma URL»).

- *Si lo has pulsado por error:* no pasa nada grave. En «Gestionar implementaciones» verás dos; archiva la nueva y edita la antigua como dice el paso 4.
- *Si solo ha cambiado la página del maestro* (el archivo `maestro.gs`), basta con los pasos 1, 3 y guardar: los cuadros de la hoja usan lo último guardado y no necesitan versión nueva (comprobado hoy en la documentación).
- Entre el paso 2 y el 4, el menú ya usa el programa nuevo y la puerta todavía el viejo. No se rompe nada, pero no lo dejes así: haz los pasos seguidos y fuera del horario de clase.

---

## 6. Cómo comprobar que funciona (2 minutos)

| Comprobación | Cómo | Bien si… |
|---|---|---|
| La puerta está viva | Pega su dirección en el navegador | Sale `{"ok":true,"abierto":true,…` |
| Un juego podrá leer la respuesta | `comprobar-puerta.html` → «Probar», desde el dispositivo y la red que dudes | «Respuesta leída» |
| Una tarjeta vale | `comprobar-puerta.html`, apartado 2, con una tarjeta de la clase PRUEBA | «Tarjeta correcta» |
| Un dispositivo cuenta como «del aula» | Lo mismo, pegando antes el enlace del aula | «en el aula» |
| El programa ve las pestañas | «Maestro → Abrir la página del maestro» | Salen tus clases y sus usuarios |
| Llegan datos de los juegos | Pestañas «Sesiones» y «Notas» de la hoja, o «Quién ha jugado» en la página del maestro | Filas de hoy |
| Algo va mal y no sabes qué | Pestaña **«Avisos»** de la hoja | Ahí apunta el programa lo que rechaza y los bloqueos |
| El programa falla | En Apps Script, a la izquierda, «Ejecuciones» (Executions) | Ninguna en rojo |

---

## 7. Si algo sale distinto

| Lo que pasa | Qué hacer |
|---|---|
| No aparece el menú «Cuaderno» | Recarga la hoja y espera diez segundos. Mira que el archivo esté guardado en Apps Script. En el móvil no aparece nunca |
| «Preparar» dice que **el libro es una copia** | Has hecho «Archivo → Hacer una copia» de otro libro: la copia tiene los usuarios pero no los secretos, y ninguna contraseña vale. Si aceptas, genera secretos nuevos; después, «Tarjetas nuevas para toda la clase» en cada clase |
| La puerta contesta `{"ok":false,"error":"interno",…«Preparar»` | Falta «Cuaderno → Preparar» |
| La dirección que tengo termina en `/dev` | Es la de pruebas del editor: solo te funciona a ti y lleva otras letras. La buena está en «Implementar → Gestionar implementaciones» y termina en `/exec` |
| La página del maestro propone una dirección de la puerta que no es la tuya | Bórrala y pega la tuya. La página solo puede preguntársela a Google, y Google no siempre contesta la de los alumnos (sin probar en real). Por eso te la enseña para que la mires antes de usarla |
| He cerrado las tarjetas sin imprimirlas | Las contraseñas no se pueden volver a enseñar. «Clases y tarjetas» → «Tarjetas nuevas para toda la clase» da otras a todos |
| El cuadro no deja imprimir | En la página de tarjetas, marca «con la contraseña», pulsa «Copiar para la llave» y pégalo en una hoja tuya para imprimirlo desde allí. O apunta las tarjetas a mano antes de cerrar (sin probar en real que se pueda imprimir desde el cuadro) |
| La página del maestro dice «El libro no ha contestado» | Pulsa «Volver a intentarlo» o «Actualizar». Si dice «La hoja está ocupada», hay una clase guardando: espera un momento |
| Un alumno no puede entrar: «Demasiados intentos» | Página del maestro → toca su usuario → «Desbloquear». O la casilla `desbloquear` de su fila en «Alumnos». O «Desbloquear toda la clase» |
| Un alumno ha olvidado la contraseña | Mira tu hoja del maestro. Solo si alguien se la ha visto: «Dar una contraseña nueva», y apúntala en tu hoja |
| Las tabletas del aula salen como «en casa» | Se conectaron con el enlace de familias. Abre en cada una el **enlace del aula** |
| «No reconozco las cabeceras de la pestaña…» | Alguien ha cambiado el nombre de una columna del programa. Vuelve a ponerle su nombre. No se ha perdido nada |
| La hoja va lenta («Guardando…» mucho rato) | «Cuaderno → Cambiar el ritmo de los envíos» y súbelo, por ejemplo a 180 |
| Alguien ha podido ver el enlace del aula | «Cuaderno → Credencial de aula nueva», saca los enlaces otra vez y vuelve a abrir el del aula en cada dispositivo |
| Sospechas que alguien usa sesiones ajenas | Página del maestro → «Fin de curso» → «Cerrar todas las sesiones». No borra nada: todos vuelven a entrar con su contraseña |
| Has compartido el libro por error, o temes una fuga | Archiva la implementación (la puerta deja de contestar), díselo a la dirección ese mismo día y apunta qué pasó |

---

## 8. Cerrar y borrar un curso (30 minutos, en septiembre)

La página del maestro, pestaña **«Fin de curso»**, cierra el curso y enseña estos mismos pasos. No puede borrar el libro: el programa solo tiene permiso sobre sus pestañas, y borrar filas no basta porque Google guarda el historial de versiones.

1. Pasa a Séneca lo que cuente y espera a que acabe el plazo de reclamaciones.
2. Página del maestro → «Fin de curso» → escribe `CERRAR` → **«Cerrar el curso»**. La puerta deja de admitir nada (comprobado hoy) y los dispositivos, al saberlo, borran lo que tengan del cuaderno. Si te equivocas, el botón «volver a abrirlo» lo deshace.
3. En Apps Script: «Implementar → Gestionar implementaciones», elige la implementación y **«Archivar»** (Archive). La dirección deja de contestar (sin probar en real).
4. En Google Drive: botón derecho sobre el libro → **«Mover a la papelera»**. Después, a la izquierda, **«Papelera»** → arriba a la derecha, **«Vaciar papelera»** → **«Eliminar definitivamente»** (nombres leídos hoy en la ayuda de Google en español). Si no la vacías, Google la vacía sola a los 30 días.
5. Borra igual «Mi vista» y cualquier copia o descarga. La hoja del maestro, a la trituradora del centro.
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
- Las tarjetas salen diez por hoja en A4 y la hoja del maestro trae la columna en blanco.
- Una contraseña nueva son tres toques, la antigua deja de valer y se cierra la sesión que hubiera.
- Desbloquear, sacar los dos enlaces, cerrar el curso, volver a abrirlo y borrar a un alumno.
- `comprobar-puerta.html` distingue «Respuesta leída», «Enviado, pero no puedo leer la respuesta», «No llega» y «no es el cuaderno».

**Sin probar en real** (hay que hacerlo en Google, y esta guía es el guion):

1. Que la cuenta del centro deje elegir «Cualquier usuario», que el navegador lea la respuesta desde GitHub y que la red del colegio la deje pasar. Es la parte A.
2. Las pantallas de permiso, tal como las describo.
3. Que el menú «Maestro» aparezca con el activador que instala el paso 7, y que el cuadro se abra con ese tamaño.
4. Que desde el cuadro se pueda imprimir y copiar al portapapeles.
5. Qué dirección de la puerta propone la página dentro del libro.
6. Cuánto tarda la página del maestro en leer el libro cuando está lleno.
7. Que «Llenar de prueba» termine dentro de los seis minutos que Google deja a cada ejecución.
8. Todos los minutos de esta guía: son una estimación.
