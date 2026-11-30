# El servidor del cuaderno: qué hay construido y cómo se prueba

**Resumen (conclusión).** Aquí está construida la parte del servidor del cuaderno común: el programa que irá dentro de la hoja de Google y un servidor de pruebas que habla el mismo idioma sin Google. Las dos cosas usan exactamente el mismo código para decidir qué se acepta y qué fila se escribe, así que lo que se prueba aquí es lo que se pegará en la hoja. Las pruebas automáticas de toda la carpeta (servidor, biblioteca y página del maestro) pasan todas; el número exacto está en el apartado 4. Después de una primera ronda de pruebas hechas por tres probadores (alguien que ataca, una clase entera y un maestro que sigue la guía) se han cambiado varias cosas: están en el apartado 8. **Nada de esto se ha ejecutado en Google de verdad:** eso sigue pendiente de la prueba de quince minutos del diseño (apartado 10.1) y de la prueba completa (apartado 10.3). El diseño que se ha seguido es `docs/cuaderno-comun/05-diseno.md`.

Fecha: 29/11/2026. Todos los usuarios, contraseñas y direcciones que aparecen en el código y en las pruebas son inventados.

**Cómo leer este documento.** «Comprobado» quiere decir que lo he ejecutado hoy aquí. «(supuesto)» es una decisión mía que nadie ha confirmado. «Sin probar en real» quiere decir que depende de publicar el programa en Google.

---

## 1. Qué hay en cada carpeta

| Carpeta o archivo | Qué es | Quién lo usa |
|---|---|---|
| `nucleo/` | Toda la lógica, sin nada de Google: comprobar un envío, usuarios y contraseñas, permisos, cada acción del protocolo y qué fila va a qué pestaña. Son doce archivos pequeños | El programa de la hoja y el servidor de pruebas |
| `apps-script/adaptador.js` | La capa fina de Google: la puerta, las hojas, los cerrojos, la memoria rápida, la caja de secretos y el menú «Cuaderno» | Solo el programa de la hoja |
| `apps-script/listo-para-pegar/cuaderno.gs` | **El archivo que se pega en Apps Script.** Se genera solo, juntando lo anterior. No se edita a mano | Pablo, al montar la hoja |
| `herramientas/empaquetar.js` | Genera `cuaderno.gs` | Quien cambie el código |
| `herramientas/generar-criterios.js` | Vuelve a sacar la lista de los 612 criterios del repositorio de normativa. Solo hace falta si cambia la Orden | Casi nunca |
| `servidor-de-pruebas.js` | Un servidor para probar los juegos sin Google | Quien construya la biblioteca y los juegos |
| `pruebas/` | Las pruebas, unas hojas de Google de mentira y un almacén en memoria | `node --test` |

El núcleo no sabe nada de Google. Recibe desde fuera seis cosas: el **almacén** (leer y escribir filas de una pestaña), la **caja de secretos**, la **memoria rápida**, el **cerrojo**, el **reloj** y el **azar**. En Google son las hojas, las propiedades del programa, la memoria de Apps Script, los cerrojos de Apps Script, el reloj de Google y su generador de identificadores. En las pruebas son piezas de mentira que se pueden parar, adelantar y estropear a propósito.

## 2. Cómo se usa

Todo se hace desde la carpeta `backend/cuaderno/`. No hay nada que instalar.

| Para… | Orden |
|---|---|
| Pasar todas las pruebas | `node --test` |
| Volver a generar el archivo que se pega, después de cambiar el código | `node herramientas/empaquetar.js` |
| Comprobar que el archivo que se pega está al día | `node herramientas/empaquetar.js --comprobar` (también lo comprueba una prueba) |
| Arrancar el servidor de pruebas con una clase inventada | `node servidor-de-pruebas.js --clase 5B:5:25` |

**El servidor de pruebas** escribe al arrancar la dirección de su puerta, la credencial de aula y las tarjetas de la clase inventada. Opciones:

| Opción | Para qué |
|---|---|
| `--puerto 8787` | El puerto. Con `0` elige uno libre |
| `--clase 5B:5:25` | Crea una clase al arrancar: grupo, curso y número de alumnos |
| `--latencia 300` | Milisegundos que tarda cada respuesta |
| `--latencia-escritura 800` | Milisegundos que cada guardado tiene cogido el turno. Los guardados van de uno en uno, como en Google, y hacen cola |
| `--fallos 0.1` | Parte de las peticiones que fallan (0.1 es una de cada diez). Unas se cortan antes de atenderse, otras se atienden pero la respuesta se pierde, y otras devuelven una página de error |
| `--simultaneas 30` | Peticiones a la vez que se admiten. Las que pasan reciben una página de error |
| `--archivo prueba.datos.json` | Guarda las hojas **y los secretos del libro de prueba** en un archivo, para que sobrevivan a apagar el servidor. Llámalo siempre `algo.datos.json`: el repositorio tiene mandado no subir los archivos con ese nombre (`backend/cuaderno/.gitignore`) |
| `--semilla 7` | Hace que usuarios y contraseñas salgan siempre iguales |
| `--sin-redireccion` | Contesta directamente. Sin esto contesta como Google, con una redirección |

**En el servidor de pruebas no se cargan nunca datos reales:** ni nombres, ni notas, ni la dirección de la puerta de verdad. Es para ensayar con alumnos inventados.

Mientras está encendido se le puede pedir, solo para pruebas y **solo desde este mismo ordenador** (una página de otro sitio abierta en el mismo navegador recibe un «no»: ni lee las hojas ni puede mandar órdenes): `GET /_pruebas/hojas` (ver las pestañas), `GET /_pruebas/estado`, `GET /_pruebas/conexion` (la credencial de aula), `POST /_pruebas/ajustes` (cambiar latencia, fallos y límite sobre la marcha, o dictar con `guion` qué le pasa a cada una de las próximas peticiones), `POST /_pruebas/maestro` (hacer de maestro: `{"orden":"nuevaClase","datos":{"grupo":"5B","curso":5,"alumnos":25}}`) y `POST /_pruebas/reloj` (adelantar el reloj).

El servidor de pruebas se porta como Google en tres cosas que importan a la biblioteca: contesta con una redirección; no atiende la pregunta previa que hace el navegador cuando un envío lleva cabeceras propias; y rechaza cualquier envío que no vaya como texto plano. Un cliente que solo funcione saltándose una de las tres falla aquí, en vez de fallar el primer día con Google.

## 3. Lo que el diseño dejaba abierto y aquí ha quedado fijado

Quien construya la biblioteca de los juegos tiene que conocer estos detalles. Todos son decisiones mías **(supuesto)**, tomadas con la salida más simple, y todos están cubiertos por pruebas.

**Respuestas.**

- Toda respuesta, también las de error, trae `ok`, `v` (3), `hora` y, si es un error, `error` y `mensaje` (una frase en español). `bloqueado` y `despacio` traen además `espera` en segundos. `columnas` trae `pestana`.
- `guardar` contesta `recibidos` (un número), `rechazados`, `aplazados`, `conflictos` y `ritmo`. Un elemento está recibido si no aparece en ninguna de las tres listas.
  - `rechazados`: `{ id, tipo, motivo, mensaje }`. Motivos: `forma`, `id`, `codigo`, `area`, `clase`, `numeros`, `titulo`, `sello`, `propuesta`, `trimestre`, `copiada`, `estado`, `dia`, `datos`, `hueco`, `grande`, `campo`, `pantalla`, `casa` y `demasiadas`.
  - `aplazados`: `{ id, tipo, motivo, mensaje }`. Motivos: `tope` (se pasó el tope de hoy), `conflicto` (partida distinta, con resguardo, cuando ya hay tres esperando), `entrada` (una destreza sin `mas` que llega con resguardo: espera a que el alumno entre), `partida` (destrezas que esperan a su partida) y `tipo` (un tipo de elemento que este programa todavía no conoce: espera a que se actualice el programa).
  - `conflictos` (solo con pase): `{ id, hueco, guardado, avance, actualizado, datos }`, con la partida que hay en la hoja.
- `entrar` trae, además de lo que dice el diseño, `estado` (`activo` o `pantalla`). Cada destreza trae también `area`, `nombre`, `dias` y `ultimo_dia`.
- `entrar` trae también `en_espera`: las partidas de ese juego que subieron con resguardo y no continuaban la de la hoja, con la misma forma que `partidas` y el hueco de verdad (`principal`, no `espera-principal`). La biblioteca las junta y pone sus identificadores en el `sobre` del guardado siguiente; al aceptar ese guardado, el programa borra esas filas.
- `entrar` puede contestar `ocupado` cuando no ha podido apuntar en la hoja un fallo de contraseña (espera el turno diez segundos). Mientras ese usuario tenga un fallo sin apuntar, toda entrada suya contesta `ocupado` sin comprobar nada.
- `hola` con `"credencial"` contesta además `"aula": true` o `false`.
- `trimestre` es `null` mientras las fechas de «Clases» no estén bien: si faltan, si alguna no se entiende o si la primera no es anterior a la segunda.

**Envíos.**

- Los identificadores tienen de 4 a 60 caracteres: letras, cifras, guiones, puntos y guiones bajos, empezando por letra o cifra. El punto hace falta para `propuesta-MAT.3.1.2-t2`.
- En una nota, `clase` es una de: `caso`, `encargo`, `academia`, `examen`, `evaluacion`, `aventura`, `reto`, `mision`, `practica`, `inicial` o `propuesta`. Si falta, vale `practica`. El `area` sale del código del criterio; si no hay código, de `datos.area`; y si tampoco, del juego.
- Una nota de un perfil antiguo (apartado 6.5 del diseño) se manda con `"antes": true` dentro de `datos`.
- Los datos de una evidencia son una lista plana: como mucho veinte campos, y cada valor es un número, sí o no, o un identificador corto.
- Huecos de partida: `principal` y `casa`. El hueco `con-<usuario>` y `"invitado": true` se rechazan por ahora, porque las parejas llegan con Matemópolis.
- Si la partida de un envío no entra (conflicto con pase, o rechazo), las destrezas de ese mismo envío vuelven aplazadas. Si la partida queda «en espera» (conflicto con resguardo), sus destrezas entran.
- Una partida que llega con resguardo y no continúa la de la hoja se guarda en una fila con el hueco `espera-<hueco>` y se contesta «recibido». Caben tres por usuario, juego y hueco; el mismo dispositivo puede seguir guardando sobre la suya (si su `sobre` la nombra); un reenvío no añade otra. No cuentan para el tope de cinco huecos.
- Una destreza puede traer `mas`: una lista de hasta cuarenta añadidos `{ id, aciertos, intentos }`, que es lo que ese dispositivo ha sumado desde su último guardado confirmado. Con `mas`, la hoja **suma** en lugar de sustituir, y recuerda los identificadores con su día (columna `sumados`: `k3f9x2@270112`) para que un reenvío no cuente dos veces: siempre los últimos 150 y, por encima, todos los de los últimos 36 días (como mucho 400). Con `"auto": true`, el estado y el nivel los recalcula la hoja con sus totales. Sin `mas`, la fila se sustituye entera, **pero solo con pase**: con resguardo vuelve aplazada (`entrada`).
- `dias` de una destreza lo cuenta la hoja: suma uno cuando llega algo de un día que no tenía contado. El `dias` que mande el dispositivo no se usa.
- Un `titulo` o un `nombre` no puede empezar por `=`, `+`, `-`, `@` ni por un apóstrofo, ni llevar caracteres invisibles: se rechaza con el motivo `titulo`.
- Una nota `propuesta` solo se admite si el juego está escrito en la columna `propuestas` de esa clase, si el criterio es del área del juego y si su trimestre es el de hoy (o el anterior, durante 21 días y mientras su fila del «Resumen» no tenga `copiada`). Si no, motivo `propuesta`, `trimestre` o `copiada`. Una propuesta con fecha anterior a la que ya hay en la hoja se da por recibida y no se escribe.
- Una evidencia que llega con la fecha cambiada (fuera del plazo de 35 días) se busca en toda la pestaña antes de escribirla.
- El tiempo mínimo entre envíos solo cuenta los envíos que traen algún elemento válido.
- Después de un conflicto de partida, el siguiente envío de ese usuario se admite a los 3 segundos en lugar de a los 20.

**Permisos.** Dentro de cada permiso no va el día de la contraseña, como dice el diseño, sino **una marca de su huella** (ocho letras de la sal). Con el día, dos contraseñas nuevas dadas el mismo día no se distinguirían y «Nueva contraseña» no echaría a quien estuviera dentro. Comprobado: con la marca, lo echa al instante.

**Lo de casa.** De un envío sin credencial de aula se guarda la partida, las destrezas y la sesión con solo el día. La hora no se escribe en ninguna pestaña: tampoco en `actualizado` de «Destrezas» y «Partidas». Por eso, a quien jugó en casa, la entrada le dice «Tu última partida guardada: ayer», sin hora. El diseño ponía un ejemplo con hora (las 17:02) y a la vez prohibía guardar la hora de casa (apartado 9.2); he seguido la prohibición.

**El resumen.** La nota entera sale de la media que se ve, que tiene un decimal. Una media de 4,45 se ve como 4,5 y da un 5. Es coherente con lo que el maestro lee en la hoja, pero redondea dos veces; si se prefiere redondear una sola vez, es un cambio de una línea.

**Los dos enlaces de una clase** tienen esta forma, con la conexión detrás de la almohadilla:

```
<dirección del juego>#cuaderno=3&puerta=<dirección de la puerta>&aula=5B-k7m2&credencial=<solo en el enlace del aula>
```

**Las columnas.** El programa recuerda, en su caja de secretos, qué columnas ha creado en cada pestaña. Así distingue dos casos que por fuera parecen iguales: una columna que falta porque el programa es más nuevo (la inserta en su sitio) y una columna que falta porque alguien le cambió el nombre (no toca nada y contesta `columnas`).

## 4. Qué está comprobado

Comprobado hoy, con `node --test` en `backend/cuaderno/` (517 pruebas pasan y una más se salta sola y lo dice; ejecutado tres veces seguidas con el mismo resultado después de la segunda ronda; qué pasó con la prueba que fallaba de vez en cuando está en el `README.md`, apartado 6):

- **Cada acción y cada error del protocolo**, con los ejemplos del diseño ejecutados tal cual. Los trece errores: `formato`, `version`, `juego`, `aula`, `clave`, `bloqueado`, `pase`, `despacio`, `ocupado`, `grande`, `columnas`, `cerrado` e `interno`.
- **Casi todas las pruebas se pasan dos veces:** una con el núcleo sobre un almacén en memoria y otra ejecutando el archivo `cuaderno.gs` tal como se pegará, sobre unas hojas de mentira.
- **Contraseñas:** en el libro solo queda la huella; los bloqueos crecen como dice el diseño y van aparte para el aula y para fuera; repetir la misma equivocada no cuenta; la casilla `desbloquear` abre antes; «Nueva contraseña» y «Cerrar todas las sesiones» anulan los permisos al instante.
- **Sesiones caducadas:** el pase deja de valer a las dos horas y el resguardo a los treinta y cinco días; un permiso con una sola letra cambiada se rechaza.
- **Peticiones repetidas:** reenviar no duplica en ninguna pestaña; una respuesta perdida y un reenvío no dan un conflicto falso de partida.
- **Dos peticiones a la vez sobre la misma fila:** se cuela una segunda petición entera en cada momento posible de la primera (cada vez que toca la hoja o la memoria). Nunca queda una fila repetida, perdida ni a medias. Treinta contraseñas falladas lanzadas a la vez se cuentan de una en una.
- **Las hojas:** dos alumnos con el mismo identificador son dos filas; un título que empieza por `=` no entra (y, si un texto así llegara a la hoja por otro camino, la capa de Google lo escribe como texto); `0007` no se convierte en 7; el programa con una columna más deja «Notas» en su sitio con sus filas y las columnas del maestro; el maestro puede ordenar las filas y meter columnas suyas en medio.
- **Lo que no debe entrar:** una partida con un campo prohibido se rechaza; un envío sin credencial que dice ser del aula se guarda como `casa`; en «Avisos» no aparece nunca una contraseña, un permiso ni el texto de un envío.
- **El programa lleva la anotación** que limita su permiso al libro en el que vive, no llama a ningún otro sitio de internet y no apunta nada en ningún registro.
- **El archivo que se pega está al día:** una prueba falla si alguien cambia el código y no vuelve a empaquetar.
- **Las pruebas detectan los fallos:** he estropeado a propósito veintitrés piezas, una cada vez (quitar un cerrojo, aceptar una firma falsa, dejar pasar una nota de casa…), y en los veintitrés casos alguna prueba ha fallado.

Una medida, para tener una idea (contado con las hojas de mentira; **no es una medida de Google**, y no es un tiempo): entrar con la contraseña buena son 12 lecturas de la hoja y ninguna escritura; el guardado del timbre (partida, dos destrezas, nota, sesión y dos evidencias) son 15 lecturas y 12 escrituras tal como se ejecuta en Google (6 escrituras en el núcleo: en Google cada una son dos llamadas, formato y valor); guardar una nota y la sesión, 7 y 4; solo la partida, 2 y 2. Antes de la segunda ronda el guardado del timbre eran 29 lecturas y 12 escrituras. Las columnas de la clave se leen por bloques (`columnasDe` en `nucleo/tablas.js`). Lo que crece con el libro es el tamaño de cada lectura, no el número.

## 5. Qué queda sin probar en real

Todo lo que depende de Google. Las hojas de mentira imitan lo que se sabe de Google, pero no son Google.

1. Que la puerta se pueda publicar y que el navegador lea su respuesta. Es la prueba de quince minutos del diseño.
2. Cuánto tarda de verdad cada lectura y cada escritura, con el libro vacío y con el libro lleno. Si los guardados pasan de dos segundos, lo primero que conviene probar es leer las columnas de la clave de una sola vez en lugar de una a una.
3. Que Hojas respete los textos tal cual: el formato de «texto sin formato», el apóstrofo delante de `=`, y el formato «General» que el programa pone a las celdas de números.
4. Que el cerrojo corto de las contraseñas (el «cerrojo de usuario» de Apps Script) sea de verdad distinto del de guardar y común a todos los alumnos. Si Google no lo da, el programa usa el otro, y entonces entrar sí hace cola con los guardados.
5. Que la memoria rápida aguante los contadores de contraseñas durante la jornada. (Desde la primera ronda de pruebas ya no depende de eso: los bloqueos de hoy están también en la hoja, apartado 8.)
6. Que la casilla `desbloquear` se atienda al marcarla desde el móvil. Si no, el bloqueo se quita igualmente cuando ese alumno vuelve a intentar entrar, porque el programa mira la casilla en ese momento.
7. Que el resumen se actualice solo cada noche y que el cuadro de tarjetas se abra. Si el cuadro no se abre, el programa enseña las contraseñas en un aviso sencillo, para no perderlas.
8. Qué devuelve Hojas cuando el maestro escribe a mano en una celda. Está probado que una fecha, un número, un `Sí ` con espacio y una fecha con barras se leen bien; no está probado con las hojas de verdad. Un caso dudoso: una nota del maestro escrita como `7.5`, con punto, en una hoja en español puede convertirse en una fecha, y entonces el programa no la entiende y usa la nota del juego. Con coma (`7,5`) funciona.
9. Qué contesta Google cuando se pasa de treinta peticiones a la vez. El servidor de pruebas contesta una página de error, que es una suposición.

10. Que el aviso de una edición a mano (`onEdit`) pueda tocar la caja de secretos. De eso depende que una baja o una clase cerrada escritas a mano valgan al momento; si Google no lo permitiera, tardarían hasta cinco minutos.
11. Que Hojas respete el formato de «texto sin formato» si un texto que empieza por `=` llegara a una celda. Por la puerta ya no puede entrar (lo rechaza el núcleo, comprobado); queda como segunda barrera, y se mira en el paso 3 bis del ensayo de la guía de montaje.

## 6. Lo que no está construido

- **El libro «Mi vista» y sus fórmulas.** Son fórmulas de Hojas que no se pueden probar aquí; escribirlas a ciegas era arriesgado. En su lugar hay una pestaña «Para Séneca» dentro del propio libro, por usuario (apartado 9).
- **El plan B de la capacidad** (una pestaña de entrada con una sola escritura por guardado). Se construye si la medida en Google del guardado del timbre pasa de dos segundos (diseño, apartado 11).
- **«Tareas» y las parejas.** El diseño las deja fuera de la primera entrega.
- **La biblioteca de los juegos, el juego de ejemplo y la prueba mínima de quince líneas.** No eran parte de este encargo.

## 7. En qué se aparta de la letra del diseño

- **Las carpetas.** El diseño (apartado 14) proponía `servidor/cuaderno.gs` y meter el servidor de pruebas dentro de `pruebas/`. Aquí el programa está partido en `nucleo/` y `apps-script/`, y el archivo para pegar se genera en `apps-script/listo-para-pegar/`. Es lo que pedía el encargo, y permite que el servidor de pruebas y la hoja usen el mismo código.
- **La marca en los permisos** en lugar del día, **la hora de casa** que no se guarda en ningún sitio y **el resumen** que redondea desde la media visible: explicados en el apartado 3.
- **«Preparar» con un libro copiado.** El diseño dice que avisa y no hace nada más. Aquí avisa y, si el maestro lo confirma, genera secretos nuevos; sin esa salida, un libro copiado no se podría volver a usar.

## 8. Lo que cambió después de la primera ronda de pruebas (29/11/2026)

Tres probadores buscaron fallos: uno atacando la puerta, otro simulando una clase entera con sus timbres y sus ordenadores compartidos, y otro haciendo de maestro que sigue la guía. Cada problema se reprodujo antes de tocar nada y cada arreglo tiene su prueba. Esto es lo que toca al servidor; lo de la biblioteca y la página del maestro está en el diseño (`05-diseno.md`) y en el `README.md`.

| Qué pasaba | Qué hace ahora | Dónde |
|---|---|---|
| El contador de contraseñas falladas vivía solo en la memoria rápida, que olvida a las seis horas: parando a tiempo cabían 56 contraseñas al día desde fuera en lugar de 15 | Los bloqueos y los fallos sueltos de hoy se apuntan también en la hoja (columna nueva `bloqueos` de «Accesos»), con la hora hasta la que dura el bloqueo. Medido con el mismo guion del probador: 15 desde fuera y 20 desde el aula, parando o sin parar | `nucleo/acceso.js` |
| Con la casilla `desbloquear` marcada y la hoja ocupada, no había límite de contraseñas | La casilla perdona una sola vez. Si no se consigue desmarcar, se da por atendida diez minutos y se sigue contando | `nucleo/acceso.js` |
| Cualquiera con un pase podía guardar «como Matemópolis» una nota ya calculada de 10, para el trimestre que quisiera, y tapar sus notas reales | Solo se admite en las clases donde el maestro escribe el juego en la columna nueva `propuestas` de «Clases» (vacía: en ninguna), solo del trimestre de hoy, y el resumen avisa cuando esa nota y la media se separan tres puntos o más | `nucleo/validar.js`, `nucleo/maestro.js` |
| Las evidencias repetidas se buscaban en las últimas 2.000 filas: con más filas ajenas por medio, un reenvío se duplicaba | Se buscan por fecha, en todo lo recibido en los últimos 36 días | `nucleo/guardar.js` |
| Un título `=1+1` entraba y quedaba protegido solo dentro de Hojas | No entra (motivo `titulo`). La defensa de la capa de Google se mantiene como segunda barrera | `nucleo/utiles.js` |
| En una evidencia pasaban una lista o un número donde va un texto corto | Se exige que sean textos | `nucleo/validar.js` |
| El código de una clase tenía una cola de cuatro letras: se podía dar con él probando | Ocho letras en las clases nuevas (las de cuatro siguen valiendo), y un aviso cuando llegan doscientos códigos que no existen en una hora | `nucleo/maestro.js`, `nucleo/acceso.js` |
| Una baja escrita a mano tardaba hasta cinco minutos | Si el programa se entera de la edición (`onEdit`), vale al momento (sin probar en real) | `apps-script/adaptador.js` |
| El resguardo duraba siete días justos: una clase semanal lo perdía por minutos | Treinta y cinco días. La fecha de un elemento se respeta también hasta treinta y cinco días atrás (antes diez) | `nucleo/constantes.js` |
| Las destrezas se sustituían enteras: lo practicado en casa borraba lo de clase, o al revés | Suben como añadidos y la hoja suma (campo `mas`, columna nueva `sumados` de «Destrezas») | `nucleo/guardar.js` |
| Regenerar las tarjetas las numeraba otra vez, y «Añadir alumnos» volvía a empezar en «Tarjeta 1» | Solo llevan número las tarjetas de una clase recién creada. Las demás van sin número, por orden de usuario | `nucleo/maestro.js` |
| La fecha de fin de curso no se comprobaba ni se podía cambiar | Se admite `30/09/2027` o `2027-09-30`; se rechaza si ya ha pasado o si queda a más de catorce meses; hay una orden para cambiarla | `nucleo/maestro.js` |
| Se podía crear dos veces la misma clase sin aviso y no había forma de quitar la que sobraba | Se pregunta antes de crear una clase repetida o con un curso que no casa; «Quitar esta clase» borra la que nadie ha usado y archiva la que sí | `nucleo/maestro.js` |
| Los enlaces no se podían sacar con la puerta del servidor de pruebas | Se admite `http://127.0.0.1` y `http://localhost`, y el mensaje dice qué dirección falla | `nucleo/maestro.js` |
| El archivo de datos del servidor de pruebas (con sus secretos) podía acabar subido, y sus direcciones de pruebas contestaban a cualquier página | `backend/cuaderno/.gitignore`, y solo contestan a este ordenador | `servidor-de-pruebas.js` |

**Tres columnas nuevas en las hojas:** `propuestas` en «Clases», `bloqueos` en «Accesos» y `sumados` en «Destrezas». En un libro ya preparado con la versión anterior, el programa las añade solo en su sitio la primera vez que escribe (o al pulsar «Preparar»).

## 9. Lo que cambió después de la segunda ronda de pruebas (29/11/2026)

Los mismos tres probadores volvieron a atacar lo arreglado. Cada problema se reprodujo antes de tocar nada (los guiones de los probadores se volvieron a ejecutar después) y cada arreglo tiene su prueba. Esto es lo que toca al servidor.

| Qué pasaba | Qué hace ahora | Dónde |
|---|---|---|
| Con la hoja ocupada más de tres segundos, un fallo de contraseña quedaba solo en la memoria rápida: provocándolo, 56 contraseñas al día | El fallo se apunta esperando el turno hasta diez segundos; si no se consigue, se contesta `ocupado` y no se comprueba nada más de ese usuario hasta que esté escrito. El mismo guion da 15, todas apuntadas | `nucleo/acceso.js` |
| En «Accesos» quedaba la hora de un bloqueo de casa, y seguía ahí veinte días después | De casa no se escribe hora. Lo de días pasados se quita al entrar bien y en «Actualizar resumen» | `nucleo/acceso.js`, `nucleo/maestro.js` |
| En una clase con `propuestas`, una sola fila ponía un 10 en cualquier criterio del curso, también de otra área y del trimestre anterior | La propuesta solo se admite para criterios del área del juego; la del trimestre anterior, no si ya está `copiada`. Y el «Resumen» no la da por buena sin respaldo o si se separa tres puntos de la media: `origen` = `revisar` y `nota` vacía | `nucleo/validar.js`, `nucleo/guardar.js`, `nucleo/maestro.js` |
| Una propuesta antigua que subía tarde pisaba a la nueva | Se sustituye solo por una de fecha igual o posterior | `nucleo/guardar.js` |
| Notas atrasadas cambiaban en silencio una fila ya pasada a Séneca | Aviso `copiada` y aviso `atrasada` en «Avisos», y en el mensaje final. «Notas sin sesión» mira los 35 días | `nucleo/maestro.js` |
| La hoja recordaba solo los ocho últimos añadidos de una destreza: un reenvío tardío contaba dos veces. Una evidencia reintentada a los 37 días se escribía otra vez | Añadidos recordados por fecha (150 siempre; los de 36 días, hasta 400). La evidencia con fecha fuera de plazo se busca en toda la pestaña | `nucleo/guardar.js` |
| `dias` de una destreza lo contaba el reloj de cada dispositivo, y se inflaba | Lo cuenta la hoja | `nucleo/guardar.js` |
| Con un resguardo copiado se podía dejar a cero la destreza de otro, y un envío basura frenaba veinte segundos al dueño | Con resguardo, una destreza solo suma; el «último envío» se apunta después de validar | `nucleo/guardar.js` |
| Una partida que subía con resguardo y chocaba con la de la hoja volvía a su dispositivo y se quedaba allí | Se guarda en una fila `espera-<hueco>` y se entrega en la siguiente entrada, desde cualquier dispositivo | `nucleo/guardar.js`, `nucleo/acceso.js` |
| El guardado del timbre tocaba la hoja 41 veces | 27: las columnas de la clave se leen por bloques, las filas de las destrezas juntas, y añadir filas no vuelve a preguntar el tamaño | `nucleo/tablas.js`, `nucleo/guardar.js` |
| Las fechas de los trimestres solo se escribían a mano y no se comprobaban; «Actualizar resumen» solo estaba en el menú | Órdenes `ponerTrimestres` y `actualizarResumen` para la página; fechas cambiadas de sitio o ilegibles no valen y se dice cuál es el problema | `nucleo/maestro.js`, `nucleo/acceso.js`, `maestro/enganche.js` |
| «Resumen» por usuario, sin orden y con una fila por juego: no servía para pasar notas | Pestaña «Para Séneca», que se rehace en cada «Actualizar resumen» | `nucleo/maestro.js` |
| Un título con un carácter invisible delante de `=` pasaba el filtro | Se rechaza cualquier carácter invisible | `nucleo/utiles.js` |
| 24 animales de los usuarios estaban también entre las palabras de las contraseñas | Quitados (siguen siendo 500 palabras) y vigilado por una prueba | `nucleo/palabras.js` |
| Un enlace del aula con una credencial inventada sustituía a la buena | `hola` con credencial dice si es la del libro; la biblioteca pregunta antes de guardarla | `nucleo/acceso.js`, `cliente/cuaderno.js` |
| Las direcciones de pruebas atendían una petición sin origen y con otro nombre de servidor | Solo si el nombre pedido es `127.0.0.1` o `localhost` | `servidor-de-pruebas.js` |
| Una prueba fallaba una vez de cada cuarenta | Era la de la cola de guardados del servidor de pruebas, que medía con el reloj de pared. Ahora mira la cuenta del propio servidor | `pruebas/servidor.test.js` |

**Cambios en las hojas:** columna nueva `alumnos` en «Clases» (el programa la añade sola); la columna `sumados` de «Destrezas» lleva ahora un día detrás de cada identificador (los antiguos, sin día, siguen valiendo); en «Partidas» pueden aparecer filas con el hueco `espera-principal`; y hay una pestaña nueva, «Para Séneca», que no crea «Preparar» sino «Actualizar resumen».

**Cambios en el protocolo, todos añadidos dentro de la versión 3:** `en_espera` en la respuesta de `entrar`; `aula` en la de `hola` cuando el saludo trae `credencial`; los motivos `copiada` y `entrada`; y hasta cuarenta añadidos por destreza.

**Lo que se pidió y no se ha hecho, y por qué:** atar el pase al juego por el que se entró. No cierra nada (quien tiene la contraseña pide el pase diciendo el juego que quiera) y obligaría a que lo pendiente de otro juego subiera siempre con resguardo. La defensa está en no dar por buena una propuesta sin respaldo.

## 10. Las iniciales (30/11/2026)

Decisión de Pablo: las iniciales de cada alumno van en el libro, solo para el maestro (diseño, apartado 2.3 bis).

**Cambios en las hojas:** columna `iniciales` después de `usuario` en «Alumnos» y «Resumen» (el programa la añade sola, como cualquier columna nueva) y en «Para Séneca». Es la única columna del programa que se puede perder sin el error «columnas» (`COLUMNAS_QUE_SE_PUEDEN_PERDER` en `nucleo/constantes.js`): si el maestro la borra, se vuelve a poner vacía. **Dos cabeceras con el mismo nombre** de una columna del programa o del maestro son el error «columnas» en cualquier pestaña (`comprobarRepetidas` en `nucleo/tablas.js`, y lo mismo al leer para la página en `maestro/enganche.js`). Antes se tomaba la primera: si el maestro renombraba `iniciales` como `curso` o `estado`, la puerta habría devuelto las iniciales en la respuesta de `entrar` y las habría escrito en «Sesiones» y «Destrezas». Lo vigila `pruebas/iniciales.test.js` con siete nombres.

**Cambios en el protocolo:** ninguno. `hola`, `lista`, `entrar` y `guardar` no leen ni devuelven las iniciales, tampoco en sus errores, y la memoria rápida no las guarda. Lo vigila `pruebas/iniciales.test.js`.

**Orden nueva del maestro:** `ponerIniciales` (`nucleo/maestro.js`), con turno de escritura como las demás; está en `ORDENES_DE_LA_PAGINA_` de `maestro/enganche.js`. La regla de las iniciales está dos veces, en `nucleo/utiles.js` y en `maestro/vista.js` (la página no carga el núcleo); una prueba comprueba que dicen lo mismo.

**Comprobado el 30/11/2026:** 547 pruebas, 546 pasan y una se salta sola. De siete pasadas enteras, una tuvo un fallo que no se repitió (README, apartado 9).


## 11. El alta desde la lista de clase y la página en una pestaña (30/11/2026)

Dos peticiones de Pablo del mismo día: «Cuando esté con una clase, le daré a una sesión una foto de las listas para que me cree los cuadernos» y «este paso lo va a hacer siempre una sesión, no yo». Diseño en `05-diseno.md`, decisiones 53 y 54.

**El número de lista, en «Alumnos».** Columna `lista` después de `iniciales` (`["usuario", "iniciales", "lista", "aula", …]`): un entero del 1 al 99, del maestro, que nunca sale por la puerta. Como `iniciales`, está en `COLUMNAS_QUE_SE_PUEDEN_PERDER`: un libro de antes la recibe en su sitio la primera vez que el programa escribe en «Alumnos», y si el maestro la borra vuelve vacía. La regla está dos veces, `listaLimpia` en `nucleo/utiles.js` y en `maestro/vista.js`; una prueba comprueba que dicen lo mismo.

**Órdenes del maestro (no hay nada nuevo en el protocolo):**

| Orden | Qué cambia |
|---|---|
| `nuevaClase(datos)` | Acepta `datos.iniciales: ["A.G.M.", …]` (opcional). Si viene, el número de alumnos es su longitud (si también viene `alumnos` y no casa, error claro y no se crea nada); el usuario `i` recibe `iniciales[i]` y `lista` `i + 1`; las tarjetas van en ese orden (la tarjeta 1 es la del número 1, de verdad) y traen `iniciales` y `lista`; las de reserva y la pantalla, sin nada. Responde también `conLista: true`. Una línea que no son unas iniciales es un error que no repite lo tecleado |
| `anadirAlumnos(datos)` | Lo mismo con `datos.iniciales`; la lista sigue desde el mayor número de la clase + 1 (también el de los de baja), sin pasar de 99, o desde `datos.desde` si viene (sin pisar un número que ya tenga otro alumno de la clase). En una clase con alumnos y **ninguno con número** (dada de alta sin la lista), `desde` es obligatorio: empezar en el 1 le daría al nuevo el número del primero de la lista. Si viene `cuantos` y no casa, error. Nada de esto se crea a medias |
| `borrarAlumno(datos)` | Además de lo de antes, resta uno a `alumnos` de su clase en «Clases», salvo si era la pantalla o parece una tarjeta de reserva (sin número de lista en una clase que sí los tiene y sin nada jugado) |
| `ponerIniciales(datos)` | Cada elemento acepta `lista` (opcional): un número para corregirlo, o vacío para quitarlo. Si un elemento trae `lista` y no trae `iniciales`, sus iniciales no se tocan. Dos alumnos de la clase con el mismo número, tal como quedaría, es un error y no se guarda nada (sí se pueden cambiar dos de sitio en la misma orden). Responde también `numeros` (cuántos números han cambiado) |
| `actualizarResumen` | Lee también `lista` de «Alumnos». En «Para Séneca», en cuanto algún alumno tiene número, sale la columna `lista` la primera y las filas de cada clase y trimestre van por ella (las de reserva, al final, por usuario). Sin ningún número, la pestaña es como antes. La columna que el maestro hubiera añadido a mano sigue valiendo para quien no tenga número en «Alumnos»; la que pone el programa lo recuerda en la caja (`listaEnSeneca`) para no leer después sus propios números como escritos a mano. Lo que no es un número de lista sale vacío y el mensaje lo cuenta (`listasRaras`), sin repetirlo |

**La página, después de la verificación.** En la vista previa del alta, si hay avisos de la clase (ya existe, o el grupo no casa con el curso: `alta-avisos`), `alta-confirmar` sale apagado y aparece `alta-de-todos-modos` («Crear la clase de todos modos»); «Cancelar» es `alta-cancelar` / `anadir-cancelar`. Al añadir a una clase sin números salen `anadir-sin-numeros` y `anadir-desde`. `pareceUnNombre` marca también un trozo de tres letras con vocal en medio o en las dos puntas («ANA», «LUZ», «GIL»), pero no «AGM» ni «JML».

**La página: caja «Lista de la clase».** En «Dar de alta otra clase» y en «Añadir alumnos», con vista previa numerada (`leerListaDeClase` en `maestro/vista.js`: acepta `1. A.G.M.`, `1 A.G.M.`, `1) A.G.M.` y quita el número; las líneas que no valen no llevan número y se listan; avisa de iniciales repetidas, de «¿un nombre?» y de un número escrito que no casa con el puesto). Los elementos que maneja una sesión tienen `id` y `data-sesion` iguales y fijos: `alta-grupo`, `alta-curso`, `alta-lista`, `alta-ver`, `alta-confirmar`; `anadir-lista`, `anadir-ver`, `anadir-confirmar` (además, `alta-alumnos`, `alta-reserva`, `alta-vista`, `alta-seguir`, `anadir-vista`, `anadir-seguir`). Los antiguos `grupo`, `curso`, `alumnos` y `reserva` se llaman ahora `alta-…`. Las tarjetas llevan «n.º 7» en «Es de:», la hoja del maestro una columna «N.º de lista» y va por ella, la lista de alumnos va por número de lista, se busca por él, y la ficha tiene una casilla «N.º de lista».

**La página del maestro como aplicación web propia, solo del dueño.** Mismo proyecto de Apps Script:

- `doGet(e)` (en `apps-script/adaptador.js`): con `e.parameter.pagina === "maestro"`, si está pegado `maestro.gs` y `esElDueno_()`, devuelve `paginaDelMaestroEnPestana_()` (en `maestro/enganche.js`: la misma página que el cuadro, con `setTitle` y la etiqueta `viewport`). En cualquier otro caso, exactamente lo de siempre (`Cuaderno.saludar`), sin pistas.
- `esElDueno_()`: `Session.getActiveUser().getEmail()` no vacío e igual (sin mayúsculas ni espacios) a `Session.getEffectiveUser().getEmail()`. Si pedirlo falla, no. Esos dos métodos piden un permiso nuevo para el programa, `userinfo.email` («ver tu dirección de correo electrónico»; comprobado en la referencia de `Session`). `quienAbre_()` distingue `dueno`, `otro` y `sin-permiso` (pedir el correo lanza un error: casi seguro, esa casilla sin marcar al dar permiso).
- `maestroLeer` y `maestroOrden` también lo exigen (defensa en profundidad): sin ser el dueño, `{ ok: false, mensaje }` sin ningún dato y sin hacer nada. Con `sin-permiso`, el mensaje dice qué permiso falta y que se da con «Cuaderno → Preparar» (a esas funciones solo llega quien tiene la página abierta).
- `pedirLosPermisosQueFalten_()` (en el adaptador) llama a `ScriptApp.requireAllScopes(ScriptApp.AuthMode.FULL)` al principio de `menuPreparar` y de `abrirPaginaDelMaestro`: si falta algún permiso, Google lo vuelve a pedir antes de seguir (supuesto: lo dice la documentación de Google; sin probar en real). Si ese método no existe, no hace nada.
- Se publica en una **segunda implementación** «Página del maestro», «Ejecutar como: yo», «Quién tiene acceso: solo yo» (guía, paso 6 bis). Su dirección no se escribe nunca en el repositorio: Pablo la guarda como marcador «Cuaderno · maestro».
- `pruebas/google-de-mentira.js` imita ahora `Session` (`doble.cuentas`: `activa`, `efectiva`, `fallar`) y las páginas de `HtmlService` (`setTitle`, `addMetaTag`), y `getCrudo(e)` llama a `doGet` con lo que se quiera. `maestro/pruebas/ayudas.js` monta la página también como la abre la pestaña (`montajeDeHoja({ comoAplicacion: true })`).

**Pruebas nuevas:** `pruebas/lista.test.js` (núcleo y `.gs`: alta, añadir, corregir, «Para Séneca» por lista, la columna perdida, qué pasa en cada orden, y que ni el número ni la clave `lista` salen en ninguna respuesta de la puerta ni en la memoria; las órdenes nuevas pedidas por la puerta dan `ok: false` y no cambian nada), `pruebas/pagina-en-pestana.test.js` (dueña → página; sin cuenta, otra cuenta, correo vacío, fallo de `Session` o ejecución como otra cuenta → lo de siempre, idéntico; `maestroLeer`/`maestroOrden` sin ser dueña → `{ ok:false }`; doPost y doGet sin `pagina` iguales sea quien sea; solo con `cuaderno.gs` pegado, lo de siempre), y en `maestro/pruebas/pagina.test.js` (montajes «pruebas» y «hoja», este abierto como aplicación web) una prueba que hace de sesión con 24 iniciales inventadas, el caso de añadir y la ficha, y el móvil a 390 px. Capturas 18 a 21 en `maestro/capturas/`. Después de la verificación, más pruebas: en `pruebas/lista.test.js`, añadir a una clase sin números (`desde`) y la cuenta de alumnos al borrar; en `pruebas/pagina-en-pestana.test.js`, la dueña sin el permiso del correo y que el menú vuelve a pedir los permisos; en `maestro/pruebas/pagina.test.js`, la clase repetida desde la lista (el «Sí» apagado), añadir sin números y los dos a 390 px (capturas 22 y 23); en `maestro/pruebas/vista.test.js`, «¿un nombre?» con palabras de tres letras.

**Sin probar en real:** cómo da Google el correo de quien visita una aplicación web que se ejecuta como el dueño (supuesto: solo al dueño; a los demás, vacío), y que «Solo yo» deje entrar a Pablo desde su Chrome sin más.
