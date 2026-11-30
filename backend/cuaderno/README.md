# El cuaderno

**Resumen (conclusión).** El cuaderno es el sistema común de usuarios, contraseñas y notas de todos los juegos: un libro de Hojas de cálculo de Google por curso, con un programa dentro que hace de portero, una biblioteca que llevan todos los juegos y una página para el maestro que se abre dentro del propio libro. En esta carpeta está todo el código y se prueba entero sin Google, con `node --test`. **Nada se ha ejecutado todavía en Google de verdad:** para montarlo se sigue [`GUIA-DE-MONTAJE.md`](GUIA-DE-MONTAJE.md), que empieza por una prueba de quince minutos que decide si el camino vale. Con alumnado real, solo con la cuenta del centro, el permiso de la dirección y la nota a las familias.

Fecha: 29/11/2026, revisado ese mismo día tras dos rondas de pruebas hechas por tres probadores (lo que cambió está en los apartados 7 y 8). **El 30/11/2026, por decisión de Pablo, el libro lleva también las iniciales de cada alumno, solo para el maestro** (apartado 9), **y se puede dar de alta una clase desde su lista, con el número de lista de cada alumno; la página del maestro se abre también en una pestaña, solo para él** (apartado 10). **Dos cosas siguen pendientes y solo las puede hacer Pablo:** llevar esta carpeta a la rama principal del repositorio, y cerrar las dos puertas antiguas de Multiplicópolis y Verbópolis (apartado 8, «No arreglado»). El diseño que se sigue es [`docs/cuaderno-comun/05-diseno.md`](../../docs/cuaderno-comun/05-diseno.md). Todos los usuarios, contraseñas y direcciones que aparecen en el código, en las pruebas y en las capturas son inventados.

---

## 1. Qué es, en un minuto

```
   EN CADA DISPOSITIVO                         EN GOOGLE (la cuenta del maestro)
 ┌───────────────────────────┐          ┌──────────────────────────────────────────┐
 │ un juego                  │  envío   │ LIBRO «Cuaderno 2026-27» (sin nombres)   │
 │   └ biblioteca cuaderno.js│─────────▶│   programa cuaderno.gs = la puerta       │
 │      entrar, guardar,     │◀─────────│   pestañas: Clases, Alumnos, Notas…      │
 │      «Guardado ✔»         │«recibido»│                                          │
 └───────────────────────────┘          │   menú «Cuaderno» y página del maestro   │◀── el maestro, con su
                                        └──────────────────────────────────────────┘    cuenta de Google
```

- **Cada alumno** tiene un usuario inventado (`lince-27`) y una contraseña generada (`cometa47`), los mismos en todos los juegos. La contraseña la comprueba Google; en el libro solo queda su huella.
- **Los juegos** no hablan con Google directamente: usan la biblioteca, que guarda primero en el dispositivo y sube cuando puede.
- **El maestro** no entra por la puerta de los alumnos. Lo suyo se hace dentro del libro, identificado con su cuenta de Google: el menú «Cuaderno» y la **página del maestro**. No existe ninguna «clave de maestro» que alguien pueda robar.
- **Los nombres** no están en el libro. **Las iniciales y el número de lista sí** (desde el 30/11/2026, columnas `iniciales` y `lista` de «Alumnos»): los pone el maestro y la puerta no los da nunca. La hoja de papel que imprime con las tarjetas sigue siendo la llave y la copia.

## 2. Dónde está cada cosa

| Carpeta o archivo | Qué es | Para quién |
|---|---|---|
| [`GUIA-DE-MONTAJE.md`](GUIA-DE-MONTAJE.md) | Qué hacer en Google, paso a paso y en minutos, y qué hacer si algo sale distinto | El maestro |
| [`SERVIDOR.md`](SERVIDOR.md) | Qué hay construido en el servidor, los detalles del protocolo que quedaron fijados y qué está comprobado | Quien toque el código |
| `apps-script/listo-para-pegar/cuaderno.gs` | **El programa que se pega en la hoja.** Se genera solo; no se edita a mano | El maestro, al montar |
| `maestro/listo-para-pegar/maestro.gs` | **La página del maestro para pegar** como segundo archivo. Se genera sola | El maestro, al montar |
| `maestro/comprobar-puerta.html` | Página de comprobación: dice si un dispositivo puede hablar con la puerta y si una tarjeta vale | El maestro |
| `maestro/` | La página del maestro: `index.html`, `maestro.css` y tres módulos (`maestro.js` pinta, `vista.js` hace las cuentas, `conexion.js` habla con el libro), más `enganche.js`, que es el trozo de Apps Script que la une a la hoja | Quien toque el código |
| `maestro/capturas/` | Capturas de la página, hechas por las pruebas con datos inventados | Para verla sin montarla |
| `nucleo/` | Toda la lógica del servidor, sin nada de Google | Quien toque el código |
| `apps-script/adaptador.js` | La capa fina de Google: la puerta, las hojas y el menú «Cuaderno» | Quien toque el código |
| `cliente/` | La biblioteca que llevan los juegos (`cuaderno.js`) | Quien conecte un juego |
| `servidor-de-pruebas.js` | Un servidor que habla como la puerta, sin Google, para probar juegos y páginas | Quien toque el código |
| `pruebas/` y `maestro/pruebas/` | Las pruebas automáticas, unas hojas de Google de mentira y un almacén en memoria. `maestro/pruebas/receta.test.js` juega el ejemplo del documento `06` contra la biblioteca de hoy | `node --test` |
| `herramientas/` y `maestro/herramientas/` | Generan los dos archivos para pegar | Quien toque el código |

Para conectar un juego al cuaderno: [`docs/cuaderno-comun/06-como-conectar-un-juego.md`](../../docs/cuaderno-comun/06-como-conectar-un-juego.md).

## 3. Cómo se prueba en local

No hay nada que instalar: hace falta Node 22 y nada más. Todo se hace desde esta carpeta (`backend/cuaderno/`).

| Para… | Orden |
|---|---|
| Pasar todas las pruebas | `node --test` |
| Pasar solo las de la página del maestro | `node --test maestro/pruebas/*.test.js` |
| Volver a hacer las capturas | `CAPTURAS=1 node --test maestro/pruebas/pagina.test.js maestro/pruebas/comprobar-puerta.test.js` |
| Regenerar el programa para pegar | `node herramientas/empaquetar.js` |
| Regenerar la página del maestro para pegar | `node maestro/herramientas/empaquetar-pagina.js` |

Las pruebas de la página se hacen en un navegador de verdad con Playwright. Playwright no es una dependencia del repositorio: se usa si está instalado en el ordenador y, si no, esas pruebas se saltan y lo dicen.

**Ver la página del maestro funcionando, sin Google** (comprobado hoy, tal cual):

1. En una terminal, desde `backend/cuaderno/`: `node servidor-de-pruebas.js --clase PRUEBA:5:5 --semilla 7`. Escribe la dirección de su puerta y las tarjetas de una clase inventada.
2. En otra terminal, desde la raíz del repositorio: `node .claude/serve.js`.
3. Abre en el navegador `http://localhost:4321/backend/cuaderno/maestro/index.html?pruebas=http://127.0.0.1:8787`.
4. Para el ensayo completo: «Clases y tarjetas» → «Enlaces de esta clase», deja la puerta que viene puesta, escribe como juego `http://localhost:4321/backend/cuaderno/ejemplo/` y pulsa «Sacar los dos enlaces». Abre el **enlace del aula** en otra pestaña, conecta, entra con una tarjeta de las que escribió el servidor al arrancar y juega una ronda.
5. Para ver la nota resumida: de vuelta en la página del maestro, en la caja de la clase escribe las dos fechas de los trimestres (por ejemplo, un día del mes pasado y otro de dentro de tres meses), pulsa «Guardar las fechas» y, más abajo, «Actualizar resumen». En `http://127.0.0.1:8787/_pruebas/hojas` verás la fila en «Resumen» y la pestaña «Para Séneca». (Comprobado hoy con una prueba automática que solo usa los botones de la página; antes este camino no se podía recorrer a mano.)

**En el servidor de pruebas no se cargan nunca datos reales.** Si usas `--archivo`, llama al archivo `algo.datos.json`: guarda también los secretos del libro de prueba, y con ese nombre el repositorio no lo sube.

Arriba sale una franja amarilla: «Estás en el servidor de pruebas». Lo que sigue a `?pruebas=` solo puede ser una dirección de este mismo ordenador; con cualquier otra, la página no se conecta. Sin esa coletilla, y fuera del libro de Google, la página solo explica cómo se entra.

**Ver la página de comprobación:** con los dos servidores de antes encendidos, abre `http://localhost:4321/backend/cuaderno/maestro/comprobar-puerta.html`, pega `http://127.0.0.1:8787/exec` y pulsa «Probar». Tiene que decir «Respuesta leída».

## 4. La página del maestro

Hace estas cosas, todas sin escribir nunca el nombre de un alumno (como mucho, sus iniciales):

| Qué | Cómo |
|---|---|
| **Dar de alta una clase desde la lista** | Grupo, curso y, en «Lista de la clase», las iniciales de cada alumno, una por línea, en el orden de la lista. «Ver la lista» enseña la tabla numerada y lo que no vale; al confirmar, cada usuario sale con sus iniciales y su número de lista, y la tarjeta 1 es la del número 1. Igual en «Añadir alumnos» (la lista sigue desde el mayor número de la clase). Lo suele hacer una sesión de Claude con una foto de la lista (`guias-de-sesion/CREAR-CLASES-DESDE-UNA-FOTO.md`) |
| **Dar de alta una clase** | Grupo, curso y número de alumnos. Crea los usuarios y las contraseñas y enseña, una sola vez, las tarjetas para imprimir y recortar (diez por hoja) y la hoja del maestro, con una columna en blanco para escribir a mano el número de lista o el nombre. Si ya hay una clase con ese grupo, o el grupo no casa con el curso, lo pregunta antes |
| **Tarjetas nuevas y alumnos añadidos** | «Tarjetas nuevas para toda la clase» da contraseñas nuevas: los usuarios no cambian y las tarjetas salen **sin número**, por orden de usuario. «Añadir alumnos» también da tarjetas sin número. Solo las de una clase recién creada van numeradas |
| **Quitar una clase** | La que nadie ha usado se borra entera; la que ya tiene partidas o notas se archiva y se puede volver a abrir |
| **Fechas de los trimestres y resumen de notas** | Dos casillas por clase («El primer trimestre acaba el…», «El segundo acaba el…»), que el programa comprueba antes de guardar; y el botón «Actualizar resumen», que calcula «Resumen» y rehace «Para Séneca» |
| **Contraseña nueva** | Tocar el usuario, «Dar una contraseña nueva», «Sí». La antigua deja de valer al momento |
| **Desbloquear** | A un usuario o a toda la clase. La ficha dice hasta qué hora está bloqueado |
| **Poner las iniciales** | En la ficha de un alumno (casilla «Iniciales») o de golpe para una clase («Clases y tarjetas» → «Poner iniciales»: una línea por alumno, `ardilla-87 A.G.M.`). Antes de guardar enseña qué cambia y qué líneas no entiende (usuarios que no son de la clase, líneas sin usuario, iniciales que no valen). Salen junto al usuario en la lista, en la ficha, en «Quién ha jugado», en las tarjetas nuevas y en la hoja del maestro, y se puede buscar por ellas |
| **Ver quién ha jugado** | Por clase: hoy, en los últimos siete días, en el aula o en casa, **a qué hora llegó hoy lo último de cada uno** (para el final de la clase) y los avisos del programa |
| **Cerrar el curso** | Cierra la puerta y enseña los siete pasos para borrar el libro, que se hacen a mano. También deja corregir la fecha de fin de curso |

Se abre **dentro del libro** (menú «Cuaderno → Abrir la página del maestro»; la línea aparece sola en cuanto está pegado el segundo archivo), y por eso no tiene usuario ni contraseña: quien abre el libro ya ha entrado con su cuenta de Google. **También en una pestaña normal del navegador**, con el marcador «Cuaderno · maestro» (la dirección de una segunda implementación, «Página del maestro», solo para él, terminada en `?pagina=maestro`): solo se le enseña a la cuenta dueña del libro, y a cualquier otro la puerta le contesta lo de siempre. Cómo se instala está en la guía de montaje, apartado 2 (pasos 3 y 6 bis).

Las capturas están en [`maestro/capturas/`](maestro/capturas/): `02` son las tarjetas recién creadas, `03` y `04` lo que sale por la impresora, `06` la contraseña nueva, `07` quién ha jugado, `14` las fechas de los trimestres y el resumen de notas, `15` «Poner iniciales» con su vista previa, `16` las iniciales en «Quién ha jugado», `17` las iniciales en un móvil, `18` la vista previa del alta desde la lista, `19` sus tarjetas y la hoja del maestro por número de lista, `20` «Añadir alumnos» desde la lista y `21` el alta desde la lista en un móvil.

## 5. Reglas de la casa

- Español en el código, en los comentarios y en lo que se ve.
- Sin `npm` ni dependencias: módulos de JavaScript tal cual.
- **Ningún dato real en el repositorio:** ni nombres, ni notas, ni la dirección de la puerta, ni códigos de clase, ni contraseñas.
- **Capturas, ayuda y pruebas, siempre con el libro «Cuaderno PRUEBA»** o con el servidor de pruebas. El libro real no se enseña en capturas ni se pega en ningún sitio. **Una sesión de Claude solo lo toca cuando Pablo lo pide y siguiendo [`guias-de-sesion/`](guias-de-sesion/)** (decisión de Pablo del 30/11/2026): para montarlo, sin leer su contenido; para pasar notas a Notion, leyendo solo «Para Séneca» y «Resumen». Nunca `read_file_content` sobre el libro real (trae también «Accesos»), nunca capturas de él, y a Notion no van nunca contraseñas, huellas, secretos, la credencial, los enlaces de clase ni la dirección de la puerta.
- **El libro vive en la cuenta personal de Google de Pablo** (decisión del 30/11/2026), con verificación en dos pasos, sin compartir y borrado cada curso.
- Los dos archivos de `listo-para-pegar` no se editan a mano. Si cambia el código y no se regeneran, una prueba falla.
- El protocolo es la versión 3 y dentro de ella solo se añade: nunca se cambia el nombre ni el significado de un campo.

## 6. Qué está comprobado y qué no

**Comprobado hoy** (ejecutado aquí, después de la segunda ronda): pasan las 517 pruebas, y una más se salta sola y lo dice. Las he pasado tres veces seguidas en esta carpeta y doce veces más en bucle, en una copia: las quince pasadas, sin ningún fallo. **No digo «todas, siempre»:** en la segunda ronda un probador vio fallar una prueba una vez de cuarenta y una. La cacé repitiendo las pruebas en bucle (falló a la segunda de treinta): era la de la cola de guardados del servidor de pruebas, que medía con el reloj de pared y fallaba cuando la máquina iba cargada. Ahora mira la cuenta del propio servidor. Las pruebas de las páginas usan un navegador de verdad y temporizadores, así que no puedo prometer que no quede otra así.

Después de los arreglos de la segunda ronda he estropeado a propósito diecinueve de ellos, uno cada vez, en una copia (aceptar una propuesta de otra área, contestar «contraseña incorrecta» sin apuntarla, juntar con la foto enviada, dar por bueno un latido futuro, guardar una credencial sin preguntar, tirar lo pendiente al desconectarse solo, fundir añadidos ya viajados, atender otro nombre de servidor, quitar el contraste…). En diecisiete casos alguna prueba ha fallado. Los otros dos no cambian nada porque hay dos defensas, una detrás de otra (la hora de casa se quita al calcularla y otra vez al escribirla; la partida viva tiene detrás la copia más nueva), y al quitar las dos a la vez la prueba sí falla.

De la primera ronda: estropeé veintinueve piezas de lo arreglado entonces y once de la página del maestro, una cada vez, y en todos los casos alguna prueba falló (una se escapó la primera vez y está corregida). Las pruebas de la página del maestro se hacen de dos maneras que tienen que portarse igual: contra el servidor de pruebas, y con la página en una sola pieza hablando con `cuaderno.gs` y `maestro.gs` ejecutados sobre las hojas de mentira, que es lo que se pegará en Google.

**Sin probar en real:** todo lo que depende de Google. Las hojas de mentira imitan lo que se sabe de Google, pero no son Google. La lista está al final de la guía de montaje y en `SERVIDOR.md`, apartado 5.

**Lo que no está construido todavía:** el libro «Mi vista» con sus fórmulas, la pestaña «Tareas», las parejas y el plan B de la capacidad. La tabla «Para Séneca» sí está, dentro del propio libro y por usuario (apartado 8). La llave es la hoja del maestro en papel; qué es cada pestaña y cada columna está en la guía de montaje, apartado 11.

## 7. Lo que cambió después de la primera ronda de pruebas

Tres probadores buscaron fallos el 29/11/2026: uno atacando la puerta, otro simulando una clase entera y otro haciendo de maestro que sigue la guía. Encontraron 32 problemas (uno que bloqueaba, catorce importantes y diecisiete menores). Cada uno se reprodujo antes de tocar nada.

**Arreglados, con una prueba que los habría cazado** (29 enteros y 2 a medias):

- *El que bloqueaba:* «Tarjetas nuevas para toda la clase» volvía a numerar las tarjetas y la hoja seguía diciendo «la tarjeta 1 es para el número 1 de lista». Ahora los usuarios no cambian, las tarjetas nuevas no llevan número y se reparten por usuario.
- *En el servidor:* los bloqueos por contraseñas falladas se apuntan también en la hoja; la nota ya calculada por un juego solo entra en las clases apuntadas y del trimestre de hoy; las evidencias repetidas se buscan por fecha; un título no puede empezar por `=`; la casilla «desbloquear» perdona una sola vez; el código de clase tiene ocho letras al azar; una baja a mano vale al momento; el resguardo y las fechas, treinta y cinco días. El detalle está en `SERVIDOR.md`, apartado 8.
- *En la biblioteca de los juegos:* no se borra nada por lo que diga el reloj del dispositivo un día (se pregunta a la puerta; solo si la puerta ya no existe se limpia sola al tercer día de uso, pasada una semana); las destrezas se suman en vez de sustituirse; «Salir» insiste y, después, la pantalla dice «Guardando lo de Lince 27… no cierres todavía» y «Todo guardado ✔ Ya puedes cerrar»; el envío de cierre sale también después de «Salir»; cada pestaña lleva su marca de partida; la partida se copia en el dispositivo mientras se juega; pedir la lista y entrar reintentan solas; y un salto del reloj no expulsa al alumno.
- *En la página del maestro y la guía:* enlaces con la puerta del servidor de pruebas; fecha de fin de curso comprobada y corregible; clase repetida preguntada y «Quitar esta clase»; nombres con tilde («Búho 52»); animales sin repetir y lista por orden alfabético; hoja del maestro en una hoja y con índice por usuario; «Último guardado de hoy»; aviso si la página se abre con doble clic; y la guía corregida, con una página nueva sobre qué es cada pestaña y cada columna.

**A medias:**

- *Notas hacia Séneca.* Hecho: el ejemplo manda criterio y su nota llega al «Resumen», «Actualizar resumen» dice cuántas notas se quedan fuera por no tener criterio, y la guía explica cada columna. **No hecho entonces:** la tabla «Para Séneca» y la llave dentro de «Mi vista». (La tabla se hizo en la segunda ronda, apartado 8; «Mi vista» sigue sin hacer.)
- *La guía pide abrir archivos que todavía no están publicados.* Hecho: la guía lo dice, trae la dirección entera y explica cómo copiar un archivo desde GitHub. **No hecho, y no se puede hacer desde aquí:** llevar esta carpeta a la rama principal del repositorio. Lo decide Pablo.

**No arreglado** (uno):

- *La dirección de la puerta antigua y el código de maestro escritos en `apps/multiplicopolis/app.js` y en Verbópolis.* No son de esta carpeta y el arreglo empieza en Google, con la cuenta de Pablo: mirar esas dos hojas, archivar las dos implementaciones y solo después quitar las dos líneas del código (diseño, apartado 6.1).
**Lo que queda del timbre, aunque esté arreglado lo principal:**

- *Quien cierra la tapa sin pulsar «Salir» justo después de un guardado.* El envío de cierre recibe «despacio» y lo último se queda en el dispositivo. No se pierde: sube en cuanto alguien abre allí un juego, durante cinco semanas. Pero si los ordenadores del centro borran lo guardado al apagarse, eso sí se pierde. Es la razón de enseñar a esperar a «Todo guardado ✔ Ya puedes cerrar».
- *Con la hoja lenta, parte de la clase sigue saliendo con algo por subir.* Medido hoy con el guion del probador (25 alumnos pulsando «Salir» a la vez y dos segundos por guardado): antes de los arreglos, 22 de 25 volvían de «Salir» con algo pendiente y la pantalla en blanco; ahora son 6 de 25, ven «Guardando lo de…» y todos terminan de subir en menos de cincuenta segundos, sin ningún dato perdido ni repetido. Cuánto tarda Google de verdad está sin medir.

## 8. Lo que cambió después de la segunda ronda de pruebas

Los mismos tres probadores volvieron el 29/11/2026 con 34 problemas (varios repetidos entre ellos: son 28 distintos). Cada uno se reprodujo con el guion del probador antes de tocar nada, y los guiones se volvieron a ejecutar después.

**Arreglados, con una prueba que los habría cazado:**

| Qué pasaba | Qué pasa ahora |
|---|---|
| Un enlace del aula hecho a mano dejaba un ordenador del aula contando como «casa», y las notas de quien jugara allí se perdían sin aviso | La credencial de un enlace se comprueba con la puerta antes de guardarla. Y si un ordenador con enlace del aula pasa a contar como «casa», lo dicen en rojo la entrada, la marca de guardado y la zona del maestro |
| Con la hoja ocupada, el tope de contraseñas falladas se podía saltar (56 al día en vez de 15) | Una contraseña equivocada no se contesta sin estar apuntada en la hoja; si no se puede, «ocupado». El mismo guion da 15 |
| En una clase con Matemópolis, una sola fila ponía un 10 en cualquier criterio | Solo criterios del área del juego; y el «Resumen» no la da por buena sin respaldo o si se separa tres puntos de la media: «revisar» |
| Una nota ya calculada antigua que subía tarde pisaba a la nueva | Gana la de fecha más nueva |
| Notas atrasadas cambiaban en silencio una fila ya pasada a Séneca | Aviso en «Avisos» y en el mensaje de «Actualizar resumen» |
| Un nivel jugado mientras un guardado iba de camino se perdía si volvía «conflicto» | Se junta con la partida que el juego tiene en ese momento, no con la foto enviada |
| Una partida sin subir solo se juntaba si el alumno volvía a ese mismo ordenador | Sube sola, espera en la hoja y se junta al entrar en cualquier sitio |
| El guardado del timbre tocaba la hoja 41 veces | 27. La cuenta del diseño (10) está corregida y la guía mide ese guardado con el libro lleno |
| Las fechas de los trimestres solo se escribían a mano y no se comprobaban; el resumen solo estaba en el menú de Google | Casillas y botón en la página del maestro, con comprobación. El ensayo sin Google llega al «Resumen» solo con botones |
| «Resumen» por usuario, sin orden y con una fila por juego | Pestaña «Para Séneca»: una fila por alumno y trimestre, una columna por criterio, juegos juntos, orden alfabético de usuario |
| Una destreza podía contarse dos veces (reenvío tardío; mucho rato sin wifi) y una evidencia reintentada a los 37 días se duplicaba | La hoja recuerda los añadidos por fecha; la biblioteca no funde añadidos ya viajados; la evidencia vieja se busca en toda la pestaña |
| Con un resguardo copiado se podía dejar a cero la destreza de otro | Con resguardo solo se suma. El coste real del resguardo está escrito en el diseño (3.5 y pregunta 11) |
| Quedaba escrita la hora de un bloqueo de casa | De casa no se escribe hora, y lo de días pasados se limpia |
| Con el reloj adelantado al jugar, lo pendiente no subía en días | Un latido con fecha futura no cuenta |
| El dispositivo, al desconectarse solo pasado el fin de curso, tiraba lo pendiente | Lo aparta, y se puede descargar desde la zona del maestro |
| La columna `dias` se inflaba con relojes que saltan | Los días los cuenta la hoja |
| Un título con un carácter invisible delante de `=` entraba | Se rechaza; la biblioteca los quita |
| 24 animales de los usuarios eran también palabras de contraseña | Quitados |
| Las direcciones de pruebas atendían otro nombre de servidor | Solo `127.0.0.1` y `localhost` |
| Una prueba fallaba una de cada cuarenta veces | Identificada y corregida (apartado 6) |
| El código de la clase marcada no se leía (gris sobre azul) | Blanco sobre azul (contraste comprobado en la prueba) |
| Las tarjetas se perdían al recargar sin preguntar | El navegador pregunta antes de salir; y las tarjetas nuevas dicen qué hacer si no tienes llave |
| La guía decía que al llegar la fecha de fin de curso los dispositivos borran | Corregido en la guía, la página y el menú; una fecha a menos de un mes se pregunta |
| Había que ejecutar una función en el editor para tener el menú «Maestro» | Un solo menú, «Cuaderno», con la página como primera línea |
| El juego de ejemplo no juntaba partidas y enseñaba en casa una nota que no se guarda | Junta las rondas de los dos dispositivos, y en casa dice «Práctica: 4 de 5 (en casa no cuenta para nota)». El documento `06` explica cómo escribir un `juntar` que no pierda nada |
| «27 usuarios de alumno» en una clase de 25; «Tabla del 7» en la guía; «Sin cuaderno» sin explicación con el curso cerrado | Las tarjetas de reserva se cuentan aparte; la guía dice «o la que te haya tocado»; la pantalla dice «El curso está cerrado: díselo a tu maestro» |

**Arreglado de otra manera que la pedida, y por qué:**

- *«Atar el pase al juego por el que se entró».* No se ha hecho: no cierra nada, porque quien tiene la contraseña pide el pase diciendo el juego que quiera. Lo que se ha hecho es que una nota propuesta ya no se dé por buena sola (fila anterior de la tabla).
- *«Descartar en el dispositivo los pendientes de más de 35 días».* No se descartan: con un reloj que ha saltado, lo de ayer parecería de hace años. En su lugar, la hoja recuerda lo ya contado por fecha y busca las evidencias viejas en toda la pestaña.
- *«Una columna vacía para el número de lista en "Para Séneca"».* No está por defecto: el diseño prohíbe el número de lista en el libro (apartado 9.2). Si Pablo añade él una columna `lista`, el programa la respeta y ordena por ella. Es la pregunta 15 del diseño.

**A medias:**

- *Capacidad.* Bajar de 41 a 27 accesos no es llegar a los 15 que proponía el probador, y cuánto tarda cada uno en Google sigue sin medir. Si el guardado del timbre con el libro lleno pasa de dos segundos (guía, parte C, paso 10), hay que construir el plan B del diseño (apartado 11), que no está hecho.
- *Notas hacia Séneca.* «Para Séneca» existe, pero va por usuario inventado: para saber quién es cada fila sigue haciendo falta la hoja del maestro. Y su formato es una suposición hasta que Pablo diga qué lee su herramienta (pregunta 6). El libro «Mi vista» sigue sin construir.
- *El resguardo.* Lo que permite se ha reducido, pero quien lo copie puede seguir subiendo notas falsas a nombre de ese alumno durante treinta y cinco días. Es una decisión de Pablo (pregunta 11): aceptarlo, dejarlo en quince días o quitarlo.
- *Notas atrasadas en un trimestre cerrado.* Siguen entrando durante cinco semanas, a propósito. Ahora se avisa; no se impide.
- *Tarjetas a la vista.* El aviso al recargar funciona en un navegador corriente. Dentro del cuadro de Google está sin probar, y lo más probable es que el aspa lo cierre sin preguntar.

**No arreglado, porque solo puede hacerlo Pablo:**

- *La dirección de la puerta antigua y el código de maestro siguen escritos en `apps/multiplicopolis/app.js` (líneas 5 y 6) y en el `app.js` de Verbópolis (líneas 8 y 9), y por tanto publicados.* No son de esta carpeta, no los he tocado, no he copiado los valores y no he llamado a esas direcciones. El arreglo empieza en Google, con su cuenta: mirar esas dos hojas, **archivar las dos implementaciones** y solo después quitar las dos líneas del código (diseño, apartado 6.1). Quitar las líneas sin archivar no sirve: siguen en el historial de GitHub y la puerta seguiría contestando. **Ese código de maestro hay que darlo por conocido.**
- *Esta carpeta no está en la rama principal.* Los arreglos de esta ronda sí están ya subidos a la rama de trabajo (29/11/2026), pero hasta que la carpeta pase a `main` la página de comprobación no está publicada. La guía de montaje lo dice en su primer recuadro, da las direcciones de los dos archivos en la rama de trabajo y una forma de saber si el archivo que se va a pegar es el bueno (buscar `Para Séneca` dentro).

## 9. Lo que cambió el 30/11/2026: las iniciales

Decisión de Pablo: ver las iniciales de cada alumno (`A.G.M.`) junto a su usuario inventado, para controlar más rápido. Diseño en [`05-diseno.md`](../../docs/cuaderno-comun/05-diseno.md), apartado 2.3 bis; lo que cambia en protección de datos, en la nota del principio de [`04-proteccion-de-datos.md`](../../docs/cuaderno-comun/04-proteccion-de-datos.md).

- **Hojas.** Columna nueva `iniciales` justo después de `usuario` en «Alumnos» y en «Resumen»; en «Para Séneca», también detrás de `usuario` (el orden de las filas no cambia). En un libro de antes no hay que hacer nada: el programa pone la columna en su sitio la primera vez que escribe en esa pestaña (o con «Preparar»), sin mover ningún dato. Si el maestro la borra, los juegos siguen y vuelve vacía. Si le cambia el nombre por el de otra columna del programa o del maestro (`curso`, `estado`…), es el error «columnas», como con cualquier columna: dos cabeceras con el mismo nombre ya no se aceptan (antes se tomaba la primera, y la puerta habría leído las iniciales como si fueran el curso).
- **Orden nueva para la página:** `ponerIniciales` con `{ aula, lista: [{ usuario, iniciales }] }`. Solo letras (también Á É Í Ó Ú Ü Ñ), puntos y espacios, hasta 12; se guardan en mayúsculas; vacías, se borran. O todas o ninguna, y los mensajes de error no repiten lo tecleado.
- **La puerta no cambia.** El protocolo sigue igual: ninguna acción lee ni devuelve las iniciales, tampoco en un error, en «Avisos» o en la memoria rápida. Una prueba (`pruebas/iniciales.test.js`) las pone a toda una clase, hace todas las acciones de la puerta (también las que fallan) y comprueba que no salen en ninguna respuesta. He estropeado el código a propósito dos veces (las iniciales en la lista que recuerda la puerta y en la respuesta de `entrar`) y la prueba ha fallado las dos.
- **Qué pasa en cada orden:** tarjetas nuevas y contraseña nueva, se quedan; borrar a un alumno, se van; quitar una clase, se van si se borra entera y se quedan si se archiva; cerrar el curso, se quedan hasta borrar el libro; la copia de lo de un alumno las lleva (es lo que se da a su familia).
- **Página del maestro:** las enseña junto al usuario (lista, ficha, «Quién ha jugado» y sus avisos, tarjetas en la línea «Es de:», hoja del maestro con una columna «Iniciales» cuando alguna la tiene) y busca por ellas. Solo enseña lo que cumple la regla de las iniciales: si en la celda del libro hay otra cosa escrita a mano (un nombre entero), no sale en la página ni en las tarjetas, y la ficha avisa para corregirlo. La vista previa de «Poner iniciales» marca con «¿un nombre?» lo que parece un nombre («ANA RUIZ»), sin impedir guardarlo. Comprobado a 390 px de ancho, también la vista de las tarjetas (la tabla de la hoja del maestro se desliza de lado dentro de su caja; antes se salía 211 px).
- **Comprobado el 30/11/2026, después de los arreglos de la verificación:** `node --test` da 547 pruebas: 546 pasan y una se salta sola (la de un libro sin preparar, que no tiene sentido con el servidor de pruebas). Siete pasadas enteras seguidas: seis sin ningún fallo y la primera con un fallo que no se repitió y que no pude identificar (antes de los arreglos ya había pasado lo mismo una vez de siete, en una prueba de navegador del montaje «hoja»). Queda dicho: hay una prueba de navegador que falla muy de vez en cuando.

## 10. Lo que cambió el 30/11/2026: la lista de clase y la página en una pestaña

Petición de Pablo: «Cuando esté con una clase, le daré a una sesión una foto de las listas para que me cree los cuadernos», y «este paso lo va a hacer siempre una sesión, no yo». Diseño en [`05-diseno.md`](../../docs/cuaderno-comun/05-diseno.md), decisiones 53 y 54; los detalles para quien toque el código, en [`SERVIDOR.md`](SERVIDOR.md), apartado 11; la guía para la sesión, en [`guias-de-sesion/CREAR-CLASES-DESDE-UNA-FOTO.md`](guias-de-sesion/CREAR-CLASES-DESDE-UNA-FOTO.md).

- **Alta desde la lista.** Al dar de alta una clase y al añadir alumnos se pegan las iniciales, una por línea, en el orden de la lista de clase. Cada línea es un usuario con sus iniciales y su **número de lista** (1, 2, 3…; al añadir, sigue desde el mayor de la clase), sin emparejar después. Las tarjetas salen en ese orden, con «n.º 7» y las iniciales en «Es de:»; la hoja del maestro, por número de lista; las de reserva, sin nada. La vista previa numera, lista las líneas que no valen (no llevan número), avisa de iniciales repetidas (se pueden guardar) y de lo que «¿parece un nombre?». Los elementos que usa una sesión tienen `id` y `data-sesion` fijos: `alta-grupo`, `alta-curso`, `alta-lista`, `alta-ver`, `alta-confirmar`; `anadir-lista`, `anadir-ver`, `anadir-confirmar`.
- **Hojas.** Columna nueva `lista` en «Alumnos», después de `iniciales`: del maestro, como las iniciales, y **la puerta no la lee ni la da nunca** (lo vigila `pruebas/lista.test.js` con todas las acciones, también las que fallan, y la memoria rápida). Un libro de antes la recibe sola. «Para Séneca» la pone la primera y ordena por ella en cuanto algún alumno tiene número; si nadie lo tiene, queda como antes. El número se corrige en la ficha del alumno («N.º de lista») o con `ponerIniciales` y su `lista`.
- **La página del maestro como aplicación web propia.** Mismo proyecto: `doGet` con `?pagina=maestro` devuelve la página solo si quien la abre es el dueño del libro (`esElDueno_`: el correo de quien visita, no vacío, igual al de la cuenta con que se ejecuta); si no, exactamente lo de siempre. `maestroLeer` y `maestroOrden` también lo exigen. Se publica en una segunda implementación «Página del maestro» con «solo yo» y Pablo la guarda como marcador «Cuaderno · maestro»: **la dirección no se escribe nunca en el repositorio**.
- **Protección de datos.** El número de lista es un dato del maestro, como las iniciales: con él, quien vea el libro y tenga la lista de clase sabe de quién es cada fila. Lo dice el documento `04`.
- **Después de la verificación (30/11/2026).** En la vista previa del alta, si la clase ya existe o el grupo no casa con el curso, `alta-confirmar` se apaga y hace falta otro botón, «Crear la clase de todos modos» (`alta-de-todos-modos`). Añadir desde la lista a una clase dada de alta sin la lista pide el número del primero (`anadir-desde`; en el núcleo, `datos.desde`), en vez de empezar en el 1. «¿un nombre?» marca también palabras de tres letras que se leen como un nombre («ANA», «LUZ»). «Borrar a este alumno» quita uno de la cuenta de alumnos de la clase. La pregunta de «Tarjetas nuevas para toda la clase» dice que salen por número de lista cuando la clase los tiene. Y el permiso nuevo que pide el programa, «ver tu dirección de correo electrónico» (lo necesita `esElDueno_`): si falta, la página lo dice con su nombre, y «Preparar» y «Abrir la página del maestro» se lo vuelven a pedir a Google (`ScriptApp.requireAllScopes`; supuesto, sin probar en real). La guía lo cuenta en el apartado 2, paso 4, y en el apartado 5. Comprobado después de esos arreglos: `node --test` da 596 pruebas, 595 pasan y una se salta sola (la de siempre), dos pasadas enteras seguidas sin ningún fallo; los dos `--comprobar` al día; a 390 px nada se sale (capturas 22 y 23).
- **Comprobado el 30/11/2026:** `node --test` da 585 pruebas: 584 pasan y una se salta sola (la de siempre). Dos pasadas enteras seguidas, sin ningún fallo. En una pasada anterior falló una prueba de navegador vieja que buscaba «lf» y casaba por azar con un usuario «delfin-…»: ahora busca «L.F.». Qué vigila cada prueba nueva, en el apartado 11 de `SERVIDOR.md`. La página, mirada en Chromium a 1280 y a 390 px de ancho (capturas 18 a 21); a 390 px nada se sale de la pantalla. **Sin probar en real:** cómo da Google el correo de quien visita la página en una pestaña.
