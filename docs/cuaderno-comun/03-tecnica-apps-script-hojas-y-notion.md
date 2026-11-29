# La técnica del cuaderno común: Apps Script, hojas de cálculo y Notion

**Resumen.** Lo que Pablo pide se puede hacer con lo que ya tiene a medias: una hoja de cálculo de Google con un pequeño programa dentro (Apps Script) que hace de portero, y todos los juegos hablando con ese portero de la misma manera. Las contraseñas de los alumnos se pueden guardar de forma decente (ilegibles en la hoja y comprobadas por el programa de Google, nunca por el navegador), pero hay que aceptar que la puerta es pública: se puede frenar a quien prueba contraseñas, no se puede impedir que alguien llame. Notion no debe recibir datos desde los juegos; lo sensato es enlazar la hoja desde Notion y, si más adelante compensa, que la propia hoja copie un resumen cada noche. Veinticinco alumnos guardando a la vez caben dentro del límite de Google (30 a la vez), pero pueden tardar entre medio minuto y cuatro minutos en quedar todos confirmados: el peligro real no es Google, sino que el niño cierre el ordenador antes de ver «Guardado». Nada de esto se ha probado todavía con Google de verdad, y al final hay una lista de quince comprobaciones que hay que hacer antes de construir.

Fecha: 29/11/2026.

**Cómo leer este documento.**

- **Comprobado** quiere decir una de dos cosas: que lo he leído hoy en la página oficial que se enlaza, o que lo he ejecutado hoy en esta sesión. Cuando es lo segundo, lo digo.
- **(supuesto)** quiere decir que es una deducción mía, algo que sé de memoria sin haberlo abierto hoy, o algo leído en un foro y no en una página oficial.
- **Sin probar en real** quiere decir que depende de publicar el programa en una cuenta de Google de verdad, y eso no se puede hacer desde aquí.

**Palabras que se usan** (se explican una vez y luego se usan sin más):

- **Apps Script**: programas pequeños que viven dentro de una cuenta de Google y pueden leer y escribir en una hoja de cálculo.
- **Aplicación web**: un programa de Apps Script publicado con una dirección de internet, para que otros programas (aquí, los juegos) puedan mandarle y pedirle cosas.
- **La puerta**: esa dirección. Es larga y difícil de adivinar, pero no es secreta.
- **Petición**: cada vez que un juego llama a la puerta, para guardar o para leer.
- **Cerrojo**: el mecanismo de Apps Script para que dos peticiones no escriban en la hoja a la vez (su nombre oficial es LockService).
- **Resumen de una contraseña**: una cadena de letras y números que se calcula a partir de la contraseña y de la que no se puede volver atrás para saber cuál era (los programadores lo llaman *hash*). **Sal** es un texto al azar, distinto para cada alumno, que se mezcla antes de calcularlo para que dos alumnos con la misma contraseña no tengan el mismo resumen.
- **Ficha de sesión**: un pase temporal que el programa de Google entrega al alumno cuando acierta la contraseña, firmado para que no se pueda falsificar (los programadores lo llaman *token*).

---

## 1. Apps Script como servidor de una web estática

### 1.1 Cómo se publica

Comprobado en la [guía oficial de aplicaciones web](https://developers.google.com/apps-script/guides/web) y en la de [implementaciones](https://developers.google.com/apps-script/concepts/deployments):

- El programa tiene que tener una función llamada `doGet` (atiende las peticiones de lectura sencillas) o `doPost` (atiende los envíos), y tiene que devolver un texto.
- Se publica desde el editor: **Implementar → Nueva implementación → Aplicación web**. Google entrega una dirección que termina en `/exec`.
- Hay otra dirección, que termina en `/dev`, que solo funciona para quien puede editar el programa y siempre ejecuta lo último guardado. Sirve para probar, no para los alumnos.
- Para cambiar el programa **sin que cambie la dirección** hay que crear una versión nueva y editar la implementación que ya existe para que apunte a ella. Si en lugar de eso se crea una implementación nueva, la dirección cambia y habría que volver a ponerla en todos los ordenadores.
- Un programa admite como mucho 200 versiones ([tabla de límites](https://developers.google.com/apps-script/guides/services/quotas)). Con una versión por cada cambio hay para años, pero no conviene publicar por publicar.
- Las implementaciones no se pueden borrar; se archivan. **(supuesto)** Al archivar una, su dirección deja de responder: sería la forma de «cambiar la cerradura» si alguien abusa de la dirección. Hay que verlo en real.
- Si el programa cambia de dueño hacia una unidad compartida o hacia una cuenta de otro dominio, la aplicación web deja de funcionar y hay que volver a publicarla. Esto importa: **pasar de la cuenta de pruebas a la cuenta del centro significa dirección nueva.**

### 1.2 Quién lo ejecuta y con qué permisos

Comprobado en la guía oficial y en la [referencia del archivo de configuración](https://developers.google.com/apps-script/manifest/web-app-api-executable):

- Al publicar se eligen dos cosas. La primera es **como quién se ejecuta**: «como yo» (el programa actúa siempre con la cuenta de quien lo publicó, sea quien sea el que llame) o «como la persona que accede». La segunda es **quién puede llamar**: solo yo, solo las cuentas de mi dominio, cualquiera con cuenta de Google, o cualquiera aunque no haya iniciado sesión.
- Para que un juego abierto en una tableta sin cuenta de Google pueda guardar, hace falta la combinación **«como yo» + «cualquiera, aunque no haya iniciado sesión»**. No hay otra.
- Consecuencia: todo lo que llega se escribe con los permisos de Pablo. El programa puede hacer lo que Pablo le haya autorizado, y nada más. Por eso conviene pedir el permiso más pequeño posible: la [guía de autorización](https://developers.google.com/apps-script/guides/services/authorization) explica que una anotación al principio del programa (`@OnlyCurrentDoc`) hace que Google solo le dé acceso **a la hoja en la que vive**, y no a todas las hojas y documentos de la cuenta.
- El administrador del dominio puede apagar Apps Script para sus usuarios, y entonces las aplicaciones web dejan de ejecutarse ([ayuda de administración de Google](https://knowledge.workspace.google.com/admin/users/access/turn-apps-script-on-or-off-for-users)). Viene encendido por defecto.
- **(supuesto, leído en foros)** En muchos dominios educativos el administrador no deja publicar para «cualquiera», solo para las cuentas del dominio. Si en la cuenta del centro pasa eso, esta vía no sirve con esa cuenta, porque una página servida desde GitHub no puede llamar a un servicio que exige haber iniciado sesión en Google. Es la primera cosa que hay que comprobar (apartado 7).

### 1.3 Cómo lo llama el juego sin que el navegador lo bloquee

Los navegadores no dejan que una página (el juego, servido desde GitHub) lea lo que contesta otro sitio (Google) salvo que ese otro sitio lo permita expresamente. Además, antes de ciertos envíos el navegador hace una «pregunta previa» al otro sitio, y si no recibe permiso, no envía nada.

Lo comprobado:

- La [guía oficial del servicio de contenido](https://developers.google.com/apps-script/guides/content) dice que, por seguridad, lo que devuelve el programa **no se sirve desde la dirección de la puerta**, sino que Google redirige a una dirección de un solo uso en otro dominio suyo (`script.googleusercontent.com`), y que quien llama tiene que estar preparado para seguir esa redirección.
- Un artículo de julio de 2025 del [equipo de Google Workspace para desarrolladores](https://dev.to/googleworkspace/youre-probably-using-curl-wrong-with-your-google-apps-script-web-app-1ed8) lo detalla: el envío llega a la puerta, **el programa se ejecuta**, y la respuesta es una redirección que hay que recoger con una petición de lectura normal. De aquí sale una consecuencia importante: **el programa puede haber guardado aunque el juego no llegue a leer la respuesta.** Por eso todo envío tiene que poder repetirse sin duplicar nada.
- La [documentación de Mozilla sobre este permiso entre sitios](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS) dice que el navegador **no hace la pregunta previa** si el envío es «sencillo»: sin cabeceras propias y con el tipo de contenido declarado como texto plano (`text/plain`), entre otros dos tipos. También avisa de que algunos navegadores no siguen redirecciones después de una pregunta previa.
- La misma documentación explica la alternativa mala: el modo `no-cors` deja enviar, pero la respuesta llega «opaca», es decir, el juego no puede leer ni si salió bien ([opciones de envío](https://developer.mozilla.org/en-US/docs/Web/API/RequestInit)). Es lo que hacen hoy Multiplicópolis y Verbópolis, y por eso no saben si han guardado.

De ahí sale «el truco», que ya usan La Lupa y Educación Física (comprobado leyendo `apps/la-lupa/nube.js` y `registro.js`): mandar los datos como texto plano, aunque por dentro sean datos estructurados, y sin ninguna cabecera propia. Así el navegador no pregunta antes, envía, sigue la redirección y lee la respuesta.

Lo que **no** está comprobado:

- **(supuesto, sin probar en real)** Que la respuesta de Google llegue con el permiso para que el juego la lea. Ninguna página oficial lo promete; lo dan por hecho los foros y el código de los dos juegos. La Lupa lleva escrito en su propio documento que esta es la primera comprobación pendiente.
- **(supuesto)** Que el programa no sabe contestar a la pregunta previa. Por eso no se puede enviar con el tipo de contenido habitual de los datos estructurados ni añadir cabeceras (por ejemplo, una cabecera con la ficha de sesión). **La ficha de sesión tiene que viajar dentro del propio texto del envío.**
- Qué recibe el navegador cuando Google contesta con una página de error suya (programa caído, demasiadas peticiones a la vez). **(supuesto)** Es una página, no una respuesta del programa, y puede que el navegador ni la deje leer. El juego tiene que tratar cualquier cosa que no sea un «guardado» claro como «no confirmado».

Tres reglas prácticas que salen de la documentación oficial:

1. **Nada secreto en la dirección.** Lo que va en la dirección (después del signo `?`) queda en el historial del navegador. La contraseña y la ficha de sesión van siempre dentro del envío, nunca en la dirección.
2. La guía oficial avisa de que los nombres `c` y `sid` están reservados: usarlos como nombre de un dato en la dirección o en un envío puede provocar un error. No hay que llamar así a ningún campo.
3. Lo que el programa recibe de cada petición es el texto enviado y los datos de la dirección. **No recibe quién llama ni desde dónde** (la lista oficial de datos disponibles no incluye la dirección de red del que llama). Esto limita mucho lo que se puede hacer contra quien abusa (apartado 2.5).

### 1.4 Límites vigentes

Comprobado hoy en la [tabla oficial de cuotas](https://developers.google.com/apps-script/guides/services/quotas). «Cuenta de centro» es lo que Google llama Google Workspace; la página no distingue las ediciones educativas.

| Límite | Cuenta personal (gmail) | Cuenta de centro (Workspace) |
|---|---|---|
| Ejecuciones a la vez, por usuario | 30 | 30 |
| Ejecuciones a la vez, por programa | 1.000 | 1.000 |
| Duración máxima de una ejecución | 6 minutos | 6 minutos |
| Lecturas y escrituras de propiedades (la «caja de secretos») | 50.000 al día | 500.000 al día |
| Tamaño de una propiedad / de toda la caja | 9 KB / 500 KB | 9 KB / 500 KB |
| Llamadas a otros servicios de internet (por ejemplo, Notion) | 20.000 al día | 100.000 al día |
| Tiempo total de tareas programadas | 90 minutos al día | 6 horas al día |
| Tareas programadas | 20 por usuario y programa | 20 por usuario y programa |
| Versiones de un programa | 200 | 200 |

Cómo leerla:

- **El límite que manda es el primero: 30 ejecuciones a la vez por usuario.** Como el programa se ejecuta «como yo», todas las peticiones de todos los alumnos de todos los juegos cuentan como del mismo usuario: Pablo. Una petición que está esperando su turno para escribir también cuenta.
- **La tabla no tiene ninguna fila de «llamadas por día» a una aplicación web.** Lo que limita no es cuántas veces se llama en un día, sino cuántas hay a la vez y cuánto dura cada una.
- La página dice que las cuotas son por usuario, que se reinician a las 24 horas de la primera petición y que **pueden cambiar sin aviso**.
- Los límites que importan aquí son iguales para la cuenta personal y la de centro. La cuenta de centro no se elige por capacidad, sino por protección de datos (lo explica `docs/investigacion/privacidad-y-nube-juego-gestion.md`, apartado 4).

### 1.5 Velocidad

Google no publica ninguna cifra de cuánto tarda una petición. Lo que hay:

- La [guía oficial de buenas prácticas](https://developers.google.com/apps-script/guides/support/best-practices) dice que lo lento no es el programa, sino cada vez que el programa toca la hoja, y da un ejemplo: la misma tarea tarda unos 70 segundos tocando la hoja celda a celda y 1 segundo escribiendo todo de una vez.
- **Ejecutado hoy:** he contado cuántas veces toca la hoja el programa común de Educación Física (`aula.gs`) al recibir el envío típico de un alumno (su ficha, una nota y tres anotaciones), con el programa real funcionando sobre las hojas simuladas de sus pruebas, cargadas con 25 alumnos, 500 notas y 1.500 anotaciones. Resultado: **10 accesos a la hoja por envío, 2 de ellos escrituras**. El envío ocupa unas 1.250 letras.
- **(supuesto)** Si cada acceso tarda entre una y tres décimas de segundo, un envío ocupa la hoja entre 1 y 3 segundos. A eso hay que sumar el viaje de ida y vuelta, con la redirección, y el arranque del programa cuando lleva un rato sin usarse.
- Una medida ajena, de 2021 ([informe de Tanaike](https://tanaikech.github.io/2021/09/15/benchmark-concurrent-writing-to-google-spreadsheet-using-form/)), con una operación más sencilla que la nuestra: sin cerrojo se pierden datos en cuanto coinciden 2 envíos; con cerrojo y 20 segundos de espera, aguantó hasta 26 envíos a la vez sin perder ninguno. Eso son menos de 0,8 segundos por envío. No es oficial y es antigua, pero es la única medida publicada que he encontrado.

- **Corregido el 29/11/2026, con el cuaderno ya construido.** Esos 10 accesos eran los del programa de Educación Física con un envío pequeño. El cuaderno, en el guardado que importa (el del timbre, con partida, dos destrezas, nota, sesión y dos evidencias a la vez), tocaba la hoja **41 veces**; tras bajar lecturas, **27** (15 lecturas y 12 escrituras, contadas sobre las hojas simuladas). Con el mismo supuesto de una a tres décimas por acceso, eso son **de 3 a 8 segundos por guardado del timbre**, no de 1 a 3. Sigue siendo un supuesto: la cuenta de accesos está ejecutada; el tiempo por acceso, no.

**La cifra real hay que medirla** en el panel «Ejecuciones» del editor de Apps Script, con el guardado completo del timbre y el libro lleno (guía de montaje, paso 11). De ella depende todo el apartado 5.

### 1.6 Las cuatro herramientas que ofrece Apps Script

**El cerrojo (LockService).** Comprobado en la [referencia oficial](https://developers.google.com/apps-script/reference/lock/lock-service): el cerrojo «de programa» impide que dos ejecuciones entren a la vez en el mismo trozo, sea quien sea el que llama. Hay dos formas de pedirlo: una que espera hasta un tiempo máximo y contesta «sí» o «no» (`tryLock`), y otra que, si no lo consigue, da un error. El cerrojo se suelta solo cuando la ejecución termina. Los dos programas existentes ya lo usan bien: esperan hasta 25 segundos y, si no lo consiguen, contestan «ocupado, reintenta» en vez de fallar. La página no dice que el cerrojo se entregue por orden de llegada **(supuesto: no hay orden garantizado)**.

**La memoria rápida (CacheService).** Comprobado en la [referencia oficial](https://developers.google.com/apps-script/reference/cache/cache): guarda datos sueltos durante un rato. Cada dato puede ocupar hasta 100 KB, dura 10 minutos si no se dice otra cosa y 6 horas como máximo, y caben 1.000 datos; si se pasa de ahí, se queda con los 900 que más tardan en caducar. La página avisa de que la duración es «solo una sugerencia»: Google puede borrar antes. Conclusión: sirve para **cosas que se pueden perder** (el contador de contraseñas falladas, una copia de la lista de la clase para no leer la hoja en cada entrada). No sirve para guardar nada que importe.

**La caja de secretos (PropertiesService).** Comprobado en la [guía oficial](https://developers.google.com/apps-script/guides/properties): guarda textos con un nombre, que no caducan. Las «propiedades del programa» son las mismas para todos los que usan la aplicación web, y no se comparten con otros programas. Se pueden escribir a mano en la configuración del proyecto (hasta 50) o desde el propio programa. Es el sitio donde viven los secretos: la clave para firmar las fichas de sesión, el ingrediente secreto de las contraseñas y, si llega el caso, la llave de Notion. **(supuesto)** Quien pueda editar la hoja puede abrir el programa y leer esa caja; por eso la hoja del cuaderno no se debe compartir con permiso de edición con nadie.

**Escribir muchas filas de una vez.** La regla de la guía de buenas prácticas es leer todo de una vez, trabajar en la memoria del programa y escribir todo de una vez. Los dos programas existentes ya lo hacen así (comprobado leyendo `la-lupa.gs` y `aula.gs`): juntan todas las filas nuevas de un envío y las escriben con una sola orden.

### 1.7 Límites de una hoja de cálculo

Comprobado hoy en la [ayuda de Google Drive](https://support.google.com/drive/answer/37603?hl=en): una hoja de cálculo admite **hasta 20 millones de celdas o 100 MB**. La misma página solo menciona un tope por celda al hablar de archivos de Excel convertidos: las celdas con más de 50.000 caracteres se eliminan. **(supuesto)** Ese es también el tope general de una celda; La Lupa ya trocea el progreso en pedazos de 45.000 para no rozarlo.

Las cuentas, para una clase de 25 alumnos y un curso de 35 semanas:

| Qué se guarda | Filas al año | Celdas al año | Parte del límite |
|---|---|---|---|
| Notas: 5 resultados por alumno y semana, 2 criterios cada uno, 18 columnas | 8.750 | 157.500 | menos del 1 % |
| Anotaciones de juego: 30 por alumno y semana, 10 columnas | 26.250 | 262.500 | algo más del 1 % |
| Una fila **por cada respuesta**, como hace hoy Verbópolis: 200 respuestas por alumno y sesión, una sesión al día | 875.000 | 8.750.000 | **el 44 %** |

Dos conclusiones:

1. El sitio sobra, **siempre que no se guarde una fila por cada respuesta**. El detalle de cada respuesta debe viajar resumido (aciertos e intentos por contenido), no fila a fila.
2. El límite que se nota antes no es el de celdas, sino el de velocidad **(supuesto)**: para no duplicar, el programa lee la columna de identificadores cada vez que guarda, y esa lectura crece con la hoja. Por eso conviene **una hoja de cálculo por curso escolar**: la del curso anterior se archiva. Además, eso facilita cumplir con el borrado de datos cuando acaba el curso.

---

## 2. Usuarios y contraseñas sin servidor propio

### 2.1 Qué ofrece Apps Script para esto

Comprobado en la [referencia oficial de utilidades](https://developers.google.com/apps-script/reference/utilities/utilities) y en la [lista de algoritmos](https://developers.google.com/apps-script/reference/utilities/digest-algorithm):

- Calcular resúmenes con varios métodos; los que sirven hoy son SHA-256 y SHA-512.
- Calcular **firmas con clave secreta** (su nombre técnico es HMAC-SHA256): un resumen que solo puede calcular quien conoce la clave. Sirve para dos cosas: para firmar las fichas de sesión y para que el resumen de las contraseñas dependa de un secreto que no está en la hoja.
- Pasar esos resultados a texto que se puede guardar en una celda o mandar por internet.
- Generar identificadores al azar (`getUuid`).
- Hacer una pausa (`sleep`), de 5 minutos como mucho.

Lo que **no** ofrece (comprobado: no aparece en la lista de funciones): ninguno de los métodos pensados expresamente para guardar contraseñas, que son lentos a propósito (los programadores los conocen como PBKDF2, bcrypt, scrypt o Argon2), ni una función para pedir números al azar «de calidad». Hay que apañarse con lo que hay.

### 2.2 Cómo guardar las contraseñas de forma decente

La propuesta, en cuatro piezas:

1. **Una sal distinta por alumno**, generada al azar cuando se crea o se cambia su contraseña.
2. **Un ingrediente secreto** (los programadores lo llaman «pimienta»), igual para todos, generado al azar una sola vez y guardado en la caja de secretos del programa. **Nunca está en la hoja ni en ningún repositorio.**
3. El resumen se calcula con la función de firma con clave: la clave es el ingrediente secreto y el texto es la sal más la contraseña. El resultado se vuelve a pasar por la misma función muchas veces seguidas, para que cada intento de adivinar cueste más.
4. En la hoja se guarda, en una pestaña aparte de la lista de alumnos, una sola celda por alumno con cuatro cosas: la versión del método, el número de vueltas, la sal y el resumen. Guardar la versión y las vueltas permite endurecer el método más adelante sin obligar a nadie a cambiar de contraseña.

**Ejecutado hoy**, fuera de Google: un prototipo del mismo cálculo tarda 5 milésimas de segundo con 1.000 vueltas y 33 con 10.000. **(supuesto)** En Apps Script será bastante más lento, porque cada vuelta es una llamada a un servicio de Google. El número de vueltas se decide **midiendo en real**: el mayor con el que entrar no pase de unas tres décimas de segundo.

Lo que esto consigue y lo que no, dicho con honradez:

- **Consigue** que quien vea la hoja (proyectada en la pizarra digital por descuido, en una copia, en una descarga) no vea ninguna contraseña.
- **Consigue** que una copia de la hoja no sirva para adivinar contraseñas probando en casa, porque falta el ingrediente secreto.
- **Consigue** que el programa no pueda devolver una contraseña a nadie, ni por error: no la tiene.
- **No consigue** proteger frente a quien entre en la cuenta de Google de Pablo. Las contraseñas de niños son cortas; con la hoja y el ingrediente secreto se sacan en minutos, se haga lo que se haga. La protección de verdad de todo el cuaderno es la cuenta de Google de Pablo, que debe tener la verificación en dos pasos activada.

Tres decisiones que vienen pegadas a esta:

- **El maestro no puede ver una contraseña; solo puede poner una nueva.** Es la consecuencia directa de guardarlas bien. Si Pablo necesita poder decirle a un niño cuál era, habría que guardarla legible en una celda, y lo desaconsejo: cualquiera que vea esa hoja las vería todas.
- **Es mejor que las contraseñas las reparta el maestro** que dejar que las invente el niño. Un niño que elige suele escribir la que oye en casa, y esa puede ser la del correo de su madre. Una contraseña generada, del estilo «una palabra de una lista y dos cifras», es fácil de teclear, no revela nada y tiene una fuerza conocida. Se imprimen en tarjetas en el momento de crearlas y no se guardan en ningún sitio.
- **La contraseña viaja a Google dentro del envío**, por una conexión cifrada. El programa no debe escribirla nunca en ningún registro.

### 2.3 La ficha de sesión

Cuando el alumno acierta, el programa le entrega una ficha con cinco datos: quién es, de qué aula, qué papel tiene, cuándo caduca y un número de versión. La ficha va firmada con una clave que solo está en la caja de secretos. A partir de ahí, cada envío del juego lleva la ficha dentro, y el programa la comprueba recalculando la firma.

- **Comprobar una ficha no necesita leer la hoja.** Es un cálculo, y por eso es rápido y no hace cola.
- **Ejecutado hoy**, fuera de Google: una ficha así ocupa unas 140 letras; la buena se acepta; una a la que se le cambia el nombre del alumno o el papel se rechaza, porque la firma ya no coincide.
- **Caducidad corta**: unas horas, lo que dura una jornada. Así, si una ficha se queda en un ordenador compartido, al día siguiente ya no vale.
- **Dónde la guarda el juego.** Todos los juegos publicados bajo la misma dirección de GitHub comparten la memoria del navegador (lo dice el contrato de intercambio de Educación Física). Eso permite «entrar una vez y valer para todos los juegos», pero también que el siguiente niño que se siente en ese ordenador se encuentre la sesión abierta. Para ordenadores compartidos propongo guardarla en la memoria de la pestaña, que se borra al cerrarla, y un botón «Salir» bien visible. **(supuesto)** Al pasar de un juego a otro dentro de la misma pestaña, la ficha se conserva.
- **Cerrar todas las sesiones de golpe** es cambiar la clave de firma: todas las fichas repartidas dejan de valer al instante. Es el botón de emergencia.
- Como el programa no sabe contestar a la pregunta previa del navegador (apartado 1.3), la ficha no puede ir en una cabecera: va dentro del texto del envío.

### 2.4 Cómo frenar a quien prueba contraseñas

El programa no sabe quién llama (apartado 1.3). Solo puede contar **por alumno** y **en total**:

- **Por alumno**: después de 5 fallos seguidos, esa cuenta no admite más intentos durante 15 minutos. El contador vive en la memoria rápida, que es veloz y no necesita cerrojo. Cuando se llega al bloqueo, se apunta además en la hoja, para que Pablo lo vea.
- **En total**: si en un minuto hay muchos más fallos de los que caben en una clase normal, se cierra la entrada unos minutos para todos. Los que ya estaban dentro siguen trabajando, porque su ficha no necesita la hoja.
- **El aula como primer filtro**: para entrar hay que decir también el código de aula. No es un secreto, pero quien no lo tenga ni siquiera puede empezar a probar.
- **El mismo mensaje** para «ese usuario no existe» y para «contraseña equivocada», para no ayudar a quien busca nombres.
- **No hacer pausas largas** como castigo: una petición en pausa ocupa uno de los 30 sitios, y un gracioso podría llenarlos todos.

Cuánto protege, calculado hoy con ese bloqueo (5 intentos cada 15 minutos son 480 al día por alumno):

| Tipo de contraseña | Combinaciones | Tiempo medio para adivinar la de un alumno |
|---|---|---|
| Cuatro cifras | 10.000 | unos 10 días |
| Una palabra de una lista de 500 y dos cifras | 50.000 | unos 52 días |
| Dos palabras de una lista de 500 y dos cifras | 25.000.000 | más de 70 años |

Durante todo ese tiempo el alumno estaría bloqueado casi siempre, así que se notaría el primer día. Con «una palabra y dos cifras» es más que suficiente para un aula. El coste de este freno es que **un compañero puede bloquear a otro a propósito** fallando cinco veces; por eso el maestro necesita un botón para desbloquear.

### 2.5 Lo que no se puede conseguir con una puerta pública

Conviene tenerlo claro antes de prometer nada a la dirección o a las familias:

1. **No se puede esconder la dirección.** Está guardada en cada ordenador del aula y viaja en cada petición. La seguridad no puede depender de que nadie la conozca.
2. **No se sabe quién llama ni desde dónde.** No se puede bloquear a una persona concreta, solo a una cuenta de alumno o a todos.
3. **No se puede impedir que alguien llame muchas veces.** Con 30 peticiones a la vez, cualquiera deja el cuaderno sin servicio un rato. No hay forma de evitarlo desde el programa; solo se puede detectar en el panel de ejecuciones y, si se repite, archivar la implementación y publicar otra con dirección nueva.
4. **No se puede saber si quien teclea es quien dice ser.** Una contraseña que un niño le cuenta a su amigo deja de proteger.
5. **No se puede impedir que un alumno se ponga un 10.** La nota la calcula el juego, y el juego es código a la vista en el navegador. Un alumno con conocimientos puede mandar con su propia ficha una nota que no ha sacado. El programa puede rechazar lo imposible (más aciertos que intentos, notas fuera de 1 a 10, veinte resultados en un minuto) y guardar las anotaciones como evidencia, pero no puede demostrar que el ejercicio se hizo. Estas notas son, como ya dicen los documentos de los juegos, orientativas, y el maestro las mira antes de llevarlas a Séneca.
6. **No se puede entrar sin internet.** La contraseña la comprueba Google. Sin conexión el juego puede seguir funcionando en ese ordenador y enviar después, pero la primera entrada del día necesita red.
7. **No protege frente a quien entre en la cuenta de Google de Pablo**, ni frente a quien tenga permiso de edición en la hoja.

Y lo que **sí** se gana respecto a hoy: con usuarios y fichas de sesión, el programa deja de aceptar filas de cualquiera que conozca la dirección, y deja de entregar el progreso de un alumno a quien solo sabe su alias. Son justo las dos debilidades que La Lupa y Educación Física tienen apuntadas como pendientes.

### 2.6 Las herramientas del maestro, dentro de la hoja

Propongo que **el maestro no entre nunca por la puerta pública**. Todo lo que hace Pablo (crear los usuarios de una clase, imprimir las tarjetas, poner una contraseña nueva, desbloquear, cerrar todas las sesiones, archivar el curso) puede ser un menú dentro de la propia hoja de cálculo. Ahí ya está identificado con su cuenta de Google, que es mucho más fuerte que cualquier contraseña de maestro escrita en un juego.

La ventaja es grande: si por la puerta pública no existe el papel de maestro, **no hay ninguna petición que devuelva las notas de toda la clase**, y no hay nada que robar adivinando una contraseña de maestro. El precio es que los paneles de aula dentro de los juegos (como el de Verbópolis) tendrían que sustituirse por pestañas de resumen en la hoja, al menos al principio.

---

## 3. Notion

### 3.1 Qué se puede hacer desde una web estática

Comprobado hoy en la [guía de Notion sobre sus llaves](https://developers.notion.com/docs/best-practices-for-handling-api-keys): Notion ya permite que una página web llame a su servicio directamente, pero la misma guía dice que nunca se publique la llave de una conexión en el código de una página que cualquiera puede abrir, porque quien la vea puede actuar como esa conexión. Como todo el código de los juegos es público, **desde los juegos no se puede escribir en Notion**. El contrato de intercambio de Educación Física ya lo decía, y sigue siendo cierto.

### 3.2 Cómo podría copiar la hoja un resumen a Notion

Sí se puede, por otro camino: que sea el programa de la hoja, y no los juegos, quien hable con Notion.

- La llave de Notion se guarda en la caja de secretos del programa. En Notion se crea una «conexión interna» y se comparte con ella **solo** la base de datos de destino.
- Una tarea programada (por ejemplo, cada noche) lee la pestaña de resumen y, por cada fila, crea o actualiza una página en esa base de datos.
- Comprobado en la referencia de Notion: se crea con una petición por página ([crear una página](https://developers.notion.com/reference/post-page)) y se actualiza con otra ([actualizar una página](https://developers.notion.com/reference/patch-page)). **No existe «crea o actualiza según exista»**, así que la hoja tiene que guardar, en una columna, el identificador de la página de Notion de cada fila.
- Comprobado en la [página de límites de Notion](https://developers.notion.com/reference/request-limits): 180 peticiones por minuto en los planes normales (3 por segundo de media) y 600 en los de empresa; si se pasa, Notion contesta que se espere y dice cuánto. Cada texto admite 2.000 caracteres y cada envío, 500 KB.
- Por el lado de Google (apartado 1.4): 20.000 llamadas al día a otros servicios y 90 minutos al día de tareas programadas en una cuenta personal, y 6 minutos por ejecución.
- La cuenta: 25 alumnos por 5 juegos son 125 filas de resumen, es decir, 125 peticiones cada noche. A 2 por segundo es alrededor de un minuto. **Cabe de sobra.**
- Nunca dentro de una petición de un alumno: mientras el programa habla con Notion, el alumno estaría esperando y ocupando la hoja.

Las pegas:

- Para llamar a Notion el programa necesita un permiso más, el de conectarse a servicios externos (comprobado en la [referencia oficial](https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app)). Deja de ser un programa que solo puede tocar su hoja.
- **Es una segunda copia de datos de menores en otra empresa.** Aunque solo viajen alias, sigue siendo dato personal para quien tiene la lista, y Notion no es una plataforma aprobada por el centro **(supuesto: ver el documento de privacidad)**. Habría que contárselo también a la dirección.
- Notion cambia su forma de hablar con cierta frecuencia. Comprobado: en septiembre de 2025 cambió la manera de dirigirse a una base de datos ([guía del cambio](https://developers.notion.com/docs/upgrade-guide-2025-09-03)) y la versión que hoy enseña su documentación es de marzo de 2026. Es mantenimiento para un maestro solo.
- Dos sitios con los mismos números acaban discrepando, y entonces no se sabe cuál es el bueno.

### 3.3 ¿Compensa frente a enlazar o incrustar la hoja?

| Opción | Qué se ve en Notion | Qué cuesta | Datos que salen de Google |
|---|---|---|---|
| **Enlazar** la hoja desde la página de cada clase | Un enlace; un toque y se abre la hoja | Nada | Ninguno |
| **Incrustar** la hoja en una página | La hoja dentro de la página | Nada de programa. Comprobado en la [ayuda de Notion](https://www.notion.com/help/embed-and-connect-other-apps): lo incrustado que pide iniciar sesión en otro sitio no funciona en las aplicaciones de Notion de escritorio ni de móvil, solo en el navegador | Ninguno (se muestra, no se copia) |
| **Copiar un resumen** cada noche | Una base de datos de Notion con una fila por alumno y juego, que se puede filtrar y relacionar con sus otras notas | Programa, llave, permiso extra, mantenimiento, y contárselo al centro | Alias y notas resumidas |

**Recomendación: enlazar, y no copiar nada al principio.** Para que el enlace valga la pena, la hoja debe tener una pestaña «Resumen» pensada para leerse de un vistazo (una fila por alumno, una columna por juego y criterio). Esa misma pestaña es la que leerá la herramienta que lleva las notas a Séneca. Si después de un trimestre Pablo echa de menos tener los números dentro de Notion, la copia nocturna se puede añadir sin tocar los juegos, porque sale de la hoja y no de ellos.

No he encontrado en la documentación de Notion una sincronización propia con Hojas de Google que evite escribir el programa **(no comprobado a fondo)**.

---

## 4. Alternativas reales, con sus pegas para un maestro solo

| Alternativa | Qué da | Pegas |
|---|---|---|
| **Apps Script + Hojas de Google** (lo que hay) | Los datos quedan en una hoja que Pablo abre y entiende; gratis; ya hay dos programas escritos y probados en local | Puerta pública sin identidad de quien llama; 30 a la vez; lento (segundos por petición); sin probar en real |
| **Firebase** (de Google) | Usuarios y contraseñas de verdad, rápido, pensado para muchos a la vez. Comprobado en su [página de cuotas](https://firebase.google.com/docs/firestore/quotas): gratis hasta 1 GiB, 50.000 lecturas y 20.000 escrituras al día | **No es una hoja de cálculo**: para ver las notas haría falta otro programa que las exporte. El inicio de sesión está pensado para correos electrónicos ([guía](https://firebase.google.com/docs/auth/web/start)), y los alumnos no tienen por qué tener uno **(supuesto: habría que inventar correos falsos)**. Hay que aprender su lenguaje de reglas de seguridad; un error en ellas deja los datos abiertos. Obliga a cargar una biblioteca externa en cada juego; se puede sin instalar nada, pero Google «recomienda encarecidamente» el otro camino ([guía](https://firebase.google.com/docs/web/alt-setup)). Es un servicio aparte del de la cuenta educativa **(supuesto)** |
| **Supabase** | Base de datos con usuarios y permisos por fila | Comprobado en su [página de precios](https://supabase.com/pricing): los proyectos gratuitos **se pausan tras una semana sin actividad** (después de Navidad habría que ir a despertarlo), con un máximo de 2 proyectos y 500 MB. Tampoco es una hoja de cálculo. Hay que saber de bases de datos. Otra empresa más con datos de menores |
| **Hoja publicada de solo lectura** | Cualquier página puede leerla sin programa | Comprobado en la [ayuda de Google](https://support.google.com/docs/answer/183965?hl=en): publicar una hoja la hace visible para cualquiera, los cambios pueden tardar unos minutos en verse y el administrador puede tenerlo desactivado. **Nunca para notas ni listas de clase.** Solo valdría para algo que no sea de nadie, como la lista de misiones de la semana |
| **Archivos** (copia de seguridad, códigos, descarga de notas) | Lo más privado: nada sale del ordenador si no lo saca el maestro. Ya existe en La Lupa y está diseñado en Matemópolis | Es trabajo manual, ordenador por ordenador. No da «entro con mi usuario en cualquier ordenador» |
| **Formulario de Google** como buzón | Escribir sin programa | Solo escribe, no lee; sin usuarios; no evita duplicados |
| **Moodle Centros** | La plataforma propia de la Consejería, con los usuarios oficiales del alumnado | La más limpia en lo legal y la menos estudiada en lo técnico (ver el documento de privacidad). No es una hoja ni se integra sola con juegos externos **(supuesto)** |

**Conclusión.** Para lo que Pablo ha pedido con sus palabras («que se vayan almacenando en hojas», «uso muy personal», un maestro solo), Apps Script con Hojas de Google sigue siendo la opción que mejor encaja. Firebase sería mejor servidor y peor cuaderno. Los archivos deben seguir existiendo como red de seguridad, porque son lo único que funciona sin permiso de nadie.

---

## 5. Veinticinco alumnos que guardan a la vez al sonar el timbre

### 5.1 El cálculo

Datos de partida:

- Límite de Google: 30 ejecuciones a la vez por usuario (comprobado, apartado 1.4).
- El programa atiende los envíos **de uno en uno** (el cerrojo). Los demás esperan hasta 25 segundos; si no les llega el turno, reciben «ocupado» y el juego reintenta más tarde (comprobado leyendo el código).
- Cada ordenador manda **una sola petición cada vez** (comprobado leyendo el código de La Lupa y de Educación Física).
- Cada envío toca la hoja 10 veces (ejecutado hoy, apartado 1.5). Cuánto tarda eso en Google de verdad es la incógnita. **(Corregido después: en el cuaderno construido, el guardado del timbre toca la hoja 27 veces, apartado 1.5. De la tabla de abajo, las filas que cuentan son las de 3 y 5 segundos.)**

**Ejecutado hoy:** una simulación de la cola, repetida 200 veces por caso. Los alumnos pulsan repartidos al azar en 5 segundos; cada envío tarda lo que dice la primera columna, con una variación de un 30 % arriba o abajo.

| Si cada envío tarda… | Alumnos | Respuestas «ocupado» | La mitad de la clase está confirmada a los… | El último está confirmado a los… | Peticiones a la vez (máximo) |
|---|---|---|---|---|---|
| 0,5 s | 25 | ninguna | 7 s | 13 s | 18 |
| 1 s | 25 | ninguna | 13 s | 25 s | 22 |
| 2 s | 25 | unas 10 | 26 s | 1 min 50 s | 24 |
| 3 s | 25 | unas 19 | 1 min 35 s | 4 min | 24 |
| 5 s | 25 | unas 38 | 2 min 50 s | 13 min | 25 |
| 1 s | 50 (dos clases a la vez) | unas 20 | 26 s | 1 min 50 s | **47** |
| 2 s | 50 | unas 60 | 1 min 50 s | 8 min 30 s | **49** |

La misma simulación, cambiando la forma de reintentar del juego (esperar menos por el turno, reintentar antes y con un poco de azar para que no vuelvan todos a la vez), deja al último alumno en algo más de 1 minuto con envíos de 2 segundos, y en menos de 2 minutos con envíos de 3 segundos.

### 5.2 La respuesta

**Sí, aguanta, con cuatro condiciones.**

1. **Una clase cada vez.** Con 25 alumnos el máximo es de 25 peticiones a la vez, por debajo de las 30. Con dos clases a la vez se pasa del límite. **(supuesto)** Lo que Google contesta entonces es una página de error; el juego la trata como «no confirmado» y reintenta, así que no se perdería nada, pero todo iría más lento. Hay que verlo en real.
2. **Una sola petición por ordenador cada vez, y todo en un mismo envío.** Si al entrar cada juego pidiera tres cosas por separado y a la vez, 25 alumnos serían 75 peticiones. Entrar, traer el progreso y traer la configuración debe ser **una** petición.
3. **Que no se pierda nada mientras se espera.** Esto ya está resuelto en La Lupa y en Educación Física: lo pendiente se queda apuntado en el ordenador hasta que la hoja contesta «recibido», y repetir no duplica.
4. **Que cada envío tarde poco.** Con 1 segundo, toda la clase está guardada en medio minuto. Con 3 segundos son cuatro minutos, y eso ya es más de lo que un niño espera cuando suena el timbre.

**El peligro real no es Google: es que el niño cierre el ordenador antes de que su envío se confirme.** Si eso pasa, lo suyo se queda en ese ordenador y sale la próxima vez que alguien abra allí un juego, siempre que el ordenador conserve lo guardado de un día para otro. Esa es justo la duda que el documento de privacidad dejó abierta sobre los ordenadores del centro.

### 5.3 Lo que hay que hacer para que el timbre no importe

1. **Guardar sobre la marcha, no al final.** Si el juego envía cada resultado cuando se produce, al sonar el timbre a cada alumno le queda, como mucho, lo último. La avalancha desaparece.
2. **Un indicador a la vista del alumno**: «Guardando…» y «Guardado ✔». La consigna de clase pasa a ser «no cierres hasta ver la marca».
3. **Un último envío al cerrar la pestaña.** Los navegadores permiten marcar un envío para que termine aunque la página se cierre, con un límite de 64 KB ([documentación de Mozilla](https://developer.mozilla.org/en-US/docs/Web/API/RequestInit)); un envío típico ocupa 1,2 KB. Como repetir no duplica, no pasa nada si luego se reintenta. **Sin probar** en tabletas.
4. **Reintentos con un poco de azar y más prontos.** Hoy, tras un «ocupado», el juego espera un minuto justo. Mejor esperar entre 5 y 15 segundos la primera vez, y que cada ordenador espere un tiempo ligeramente distinto.
5. **Medir el tiempo real de un envío.** Si pasa de 1 segundo, hay una forma de bajarlo mucho: que la puerta no ordene nada mientras el alumno espera. Solo comprueba la ficha (sin leer la hoja), **añade lo recibido al final de una pestaña «Buzón»** con una única escritura y contesta «recibido». Una tarea programada, cada pocos minutos, pasa lo del buzón a las pestañas ordenadas y quita lo repetido. Es más trabajo de programa, y por eso propongo no hacerlo hasta tener la medida.
6. **Si algún día lo usan dos maestros**, cada uno con su copia de la hoja en su propia cuenta: el límite de 30 es por cuenta.

Al **entrar** en clase pasa lo contrario que al salir: 25 entradas casi a la vez, pero entrar solo lee, no necesita cerrojo, y las 25 peticiones se atienden en paralelo. No debería haber cola **(supuesto, sin probar en real)**.

---

## 6. Arquitectura recomendada

En una frase: **una hoja de cálculo por curso escolar, con un único programa dentro que hace de portero, y un único módulo de código que comparten todos los juegos para entrar, guardar y leer.**

**La hoja y el programa**

- Una hoja de cálculo de Google por curso escolar, en la cuenta que autorice el centro. Las pruebas técnicas se hacen antes en una cuenta personal, **solo con alumnos inventados**.
- Un único programa dentro de esa hoja, heredero del `aula.gs` de Educación Física (que ya admite varios juegos y varias aulas, y tiene 21 pruebas que pasan). Con permiso solo sobre su hoja.
- Publicado como aplicación web «como yo» y para «cualquiera».
- Los secretos, en la caja de secretos del programa, generados por el propio programa la primera vez: el ingrediente de las contraseñas y la clave de firma de las fichas. **Nunca tecleados, nunca en un repositorio, nunca en una celda.**
- Las herramientas del maestro, en un menú de la hoja (apartado 2.6).
- **La hoja no se comparte con permiso de edición con nadie.** Para enseñar datos a un compañero se le pasa una copia o una descarga.

**Lo que la técnica impone a las pestañas** (su organización detallada es materia de otro documento de esta carpeta)

- La lista de alumnos, con columnas de Pablo a la derecha (nombre real, número de Séneca) que el programa no toca ni envía jamás.
- Una pestaña aparte para los accesos (resumen de la contraseña, bloqueos, última entrada), para que nunca se proyecte por descuido junto a la lista.
- Las notas, una fila por resultado y criterio, con una columna que dice de qué juego vienen.
- El progreso de cada alumno en cada juego, guardado en trozos de menos de 50.000 caracteres.
- Nada de una fila por respuesta.
- Una pestaña «Resumen», hecha con fórmulas, que es la que se enlaza desde Notion y la que lee la herramienta de Séneca.

**La forma de hablar entre los juegos y la hoja** (sería la versión 3 del protocolo que ya existe)

- Todo lo que lleve contraseña o ficha de sesión viaja como envío de texto plano, nunca en la dirección.
- Tres peticiones, no más: **entrar** (aula, usuario y contraseña; devuelve la ficha y, en la misma respuesta, el progreso de ese juego y la configuración del maestro), **guardar** (un paquete con la ficha dentro; devuelve «recibido» y la lista de lo rechazado) y **leer** (el progreso propio, con la ficha).
- El programa saca el usuario **de la ficha**, no de lo que diga el envío: así nadie puede guardar ni leer en nombre de otro.
- Se conserva todo lo bueno de la versión 2: solo cuenta el «recibido», repetir no duplica, lo que llega se fusiona y nunca sustituye.
- El programa rechaza lo imposible (apartado 2.5, punto 5).

**El lado de los juegos**

- Un solo módulo común, sin dependencias, que hace la pantalla de entrada, guarda la ficha, lleva la lista de pendientes, envía, reintenta y enseña «Guardado ✔». Cada juego solo le dice qué quiere guardar.
- **(supuesto)** Si todos los juegos se publican bajo la misma dirección de GitHub, los de otros repositorios pueden cargar ese módulo directamente desde el repositorio principal, y así hay una sola copia. Si no, habrá que copiarlo y vigilar con una prueba que las copias sean idénticas.
- La dirección de la puerta y el código de aula se siguen pegando en cada ordenador desde la zona del maestro, como hoy. Para casa, el maestro puede repartir un enlace que los lleve dentro. Ya no importa que las familias lo vean, porque la seguridad ya no depende de él.
- Sin conexión, el juego sigue funcionando y envía cuando vuelve la red.
- La copia en archivo se mantiene como red de seguridad.

**Notion y Séneca**

- Notion: un enlace a la pestaña «Resumen». Copia nocturna solo si se decide más adelante (apartado 3.3).
- Séneca: la herramienta de Pablo lee la pestaña «Resumen» o una descarga de ella. Los juegos no saben nada de Séneca.

**Orden de trabajo que propongo**

1. Las comprobaciones en real del apartado 7, con una hoja de prueba y alumnos inventados. Son una tarde de trabajo y deciden si el camino es viable.
2. Construir el programa nuevo y el módulo común, probándolos aquí con el servidor de pruebas que ya existe en el repositorio de Educación Física (`tests/servidor-hoja.mjs`), que ejecuta el programa real sobre hojas simuladas.
3. Pasar un juego (el más sencillo) y usarlo con datos inventados.
4. Autorización del centro, y solo entonces alumnado real.

---

## 7. Lo que hay que probar en real

Con una cuenta de Google, una hoja de prueba y alumnos inventados. Por orden de importancia: las tres primeras pueden tumbar el plan.

1. **¿Deja la cuenta del centro publicar para «cualquiera»?** Abrir Apps Script con la cuenta `@g.educaand.es`, publicar un programa mínimo y mirar qué opciones ofrece «Quién tiene acceso». Si solo ofrece el dominio, hay que hablar con quien administra antes de seguir.
2. **¿Puede el juego leer la respuesta?** Desde una página servida por GitHub Pages, mandar un envío de texto plano y comprobar que se lee «recibido». En Chrome, Edge, Firefox y Safari de iPad.
3. **¿Lo deja pasar la red del centro?** Repetir la prueba 2 desde un ordenador del colegio, con la red del colegio. La respuesta llega desde un segundo dominio de Google y el filtro del centro podría cortarlo **(supuesto)**.
4. **¿Cuánto tarda un envío?** Mirar en «Ejecuciones» la duración de 20 envíos típicos, con la hoja vacía y con la hoja cargada con 10.000 filas de notas. Apuntar también el primer envío tras media hora sin uso.
5. **¿Cuánto tarda el resumen de la contraseña?** Con 100, 1.000 y 5.000 vueltas. Elegir el mayor que no pase de tres décimas de segundo.
6. **Veinticinco a la vez.** 25 pestañas o tabletas que guardan en el mismo minuto: todas terminan con «pendientes: 0», no hay filas repetidas y no falta ninguna.
7. **Treinta y cinco a la vez.** Para ver qué contesta Google al pasar de 30 y si el juego lo trata como «no confirmado».
8. **Veinticinco entradas a la vez**, para confirmar que entrar no hace cola.
9. **El freno.** Fallar la contraseña 5 veces: la sexta se rechaza aunque sea la buena; a los 15 minutos vuelve a dejar. Mirar si el contador sobrevive mientras tanto.
10. **Las fichas.** Una ficha caducada se rechaza; una con el nombre cambiado se rechaza; tras «cerrar todas las sesiones», ninguna vale.
11. **El último envío al cerrar la pestaña** llega a la hoja, en ordenador y en tableta.
12. **Publicar una versión nueva** editando la implementación: la dirección no cambia y los juegos siguen funcionando sin tocar nada. Y **archivar** una implementación de prueba: su dirección deja de responder.
13. **¿Conservan los ordenadores del centro lo guardado** de un día para otro? (Duda heredada del documento de privacidad.)
14. **¿Se ve la hoja incrustada en Notion** en el navegador, en el ordenador y en el móvil de Pablo? Si no, se queda en enlace.
15. Solo si se decide la copia a Notion: crear y actualizar 125 filas desde una tarea programada y mirar cuánto tarda.

---

## 8. Lo que no he podido comprobar

- Nada con Google real ni con Notion real: ni la publicación, ni la lectura de la respuesta desde el navegador, ni los tiempos, ni el comportamiento al pasar de 30 peticiones a la vez.
- Que la respuesta de Apps Script lleve el permiso para leerla desde otra web: ninguna página oficial lo dice; se apoya en foros y en el código ya escrito.
- Si la tabla de cuotas de «Workspace» vale tal cual para las cuentas educativas: la página no las menciona.
- Si la cuenta `@g.educaand.es` deja usar Apps Script y publicar para cualquiera.
- El límite general de caracteres por celda: la página oficial solo da la cifra de 50.000 para archivos convertidos.
- Que el generador de identificadores de Apps Script sea lo bastante imprevisible para fabricar secretos: la página solo dice que no garantiza que no se repitan **(supuesto: sirve)**.
- Que quien edita la hoja pueda leer la caja de secretos del programa **(supuesto: sí)**.
- La parte final de dos páginas de referencia muy largas (la de las pestañas de una hoja y la de crear páginas en Notion): solo se leyó la primera mitad.
- Firebase y Supabase están valorados con sus páginas oficiales, no probados.
- La simulación del timbre es un modelo de cola, no una medida: sus resultados dependen por completo de cuánto tarde un envío en Google.

**Cómo se hicieron las pruebas de esta sesión.** Tres programas pequeños ejecutados con Node 22, que no se han guardado en ningún repositorio. El primero carga el `aula.gs` real sobre las hojas simuladas de las pruebas de Educación Física y cuenta los accesos a la hoja por envío. El segundo simula la cola: un único cerrojo, llegadas al azar en 5 segundos, 25 segundos de espera máxima, reintentos al minuto, a los dos y a los cuatro, y 200 repeticiones por caso. El tercero calcula un resumen de contraseña y una ficha firmada con las mismas operaciones que ofrece Apps Script, para medir tamaños y comprobar que una ficha manipulada se rechaza.

## 9. Preguntas para Pablo

1. ¿Con qué cuenta de Google se haría? ¿Puedes entrar con la del centro en script.google.com y decirnos qué opciones te da al publicar una aplicación web?
2. Cuando un niño olvide la contraseña, ¿te basta con ponerle una nueva? (Es lo que permite guardarlas bien.)
3. ¿Te parece bien repartir tú las contraseñas en tarjetas (una palabra y dos cifras) en vez de que las inventen ellos?
4. ¿Los ordenadores o tabletas del aula son compartidos entre grupos? De eso depende que la sesión se cierre sola al cerrar la pestaña.
5. ¿Te vale que tus herramientas de maestro (crear usuarios, cambiar contraseñas, ver la clase) estén en un menú de la hoja y no dentro de cada juego?
6. Para Notion, ¿te basta de momento con un enlace a la pestaña de resumen? ¿Tu cuaderno de Notion tiene nombres reales de alumnos?
7. ¿Van a jugar también desde casa? Cambia cuántos pueden coincidir y cómo se reparte la dirección.
8. ¿Lo va a usar algún compañero? Si es así, cada maestro necesita su propia copia.

## Fuentes

Todas abiertas el 29/11/2026.

Google Apps Script y Hojas de Google (oficiales):

- [Aplicaciones web](https://developers.google.com/apps-script/guides/web)
- [Servicio de contenido y redirección](https://developers.google.com/apps-script/guides/content)
- [Implementaciones y versiones](https://developers.google.com/apps-script/concepts/deployments)
- [Quién puede llamar y como quién se ejecuta](https://developers.google.com/apps-script/manifest/web-app-api-executable)
- [Cuotas y límites](https://developers.google.com/apps-script/guides/services/quotas)
- [Autorización y permisos](https://developers.google.com/apps-script/guides/services/authorization)
- [Buenas prácticas](https://developers.google.com/apps-script/guides/support/best-practices)
- Cerrojo: [servicio](https://developers.google.com/apps-script/reference/lock/lock-service) y [funciones](https://developers.google.com/apps-script/reference/lock/lock)
- [Memoria rápida](https://developers.google.com/apps-script/reference/cache/cache)
- [Propiedades](https://developers.google.com/apps-script/guides/properties)
- [Utilidades](https://developers.google.com/apps-script/reference/utilities/utilities) y [algoritmos de resumen](https://developers.google.com/apps-script/reference/utilities/digest-algorithm)
- [Llamadas a otros servicios](https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app)
- [Tamaño máximo de los archivos de Drive](https://support.google.com/drive/answer/37603?hl=en)
- [Publicar una hoja en la web](https://support.google.com/docs/answer/183965?hl=en)
- [Activar o desactivar Apps Script (administración)](https://knowledge.workspace.google.com/admin/users/access/turn-apps-script-on-or-off-for-users)
- [Artículo del equipo de Google Workspace sobre la redirección](https://dev.to/googleworkspace/youre-probably-using-curl-wrong-with-your-google-apps-script-web-app-1ed8) (julio de 2025)

Navegadores:

- [Permiso entre sitios (Mozilla)](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)
- [Opciones de un envío (Mozilla)](https://developer.mozilla.org/en-US/docs/Web/API/RequestInit)

Notion (oficiales):

- [Límites de peticiones](https://developers.notion.com/reference/request-limits)
- [Buenas prácticas con las llaves](https://developers.notion.com/docs/best-practices-for-handling-api-keys)
- [Crear una página](https://developers.notion.com/reference/post-page) y [actualizar una página](https://developers.notion.com/reference/patch-page)
- [Cambio de septiembre de 2025](https://developers.notion.com/docs/upgrade-guide-2025-09-03)
- [Incrustar y conectar otras aplicaciones](https://www.notion.com/help/embed-and-connect-other-apps)

Alternativas (oficiales):

- Firebase: [cuotas](https://firebase.google.com/docs/firestore/quotas), [carga sin instalación](https://firebase.google.com/docs/web/alt-setup), [inicio de sesión](https://firebase.google.com/docs/auth/web/start)
- [Precios de Supabase](https://supabase.com/pricing)

No oficiales (se citan como tales):

- [Informe de Tanaike sobre escrituras simultáneas](https://tanaikech.github.io/2021/09/15/benchmark-concurrent-writing-to-google-spreadsheet-using-form/) (2021)
- [Hilo del foro de Apps Script sobre usuarios a la vez](https://groups.google.com/g/google-apps-script-community/c/qUUGk6G1AnA) (2020)

Dentro de los repositorios (leído hoy): `backend/README.md`, `backend/apps-script/la-lupa.gs`, `apps/la-lupa/NUBE.md`, `apps/la-lupa/nube.js`, `docs/investigacion/privacidad-y-nube-juego-gestion.md`, `docs/cuaderno-comun/02-lo-que-hay-educacion-fisica-y-verbopolis.md` y, en el repositorio de Educación Física, `backend/apps-script/aula.gs`, `tests/servidor-hoja.mjs` y `tests/doble-google.mjs`.
