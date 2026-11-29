# Matemópolis · 06 · El maestro, la evaluación y la capa de aula

**Resumen.** La zona del maestro tiene once pantallas: ocho llegan con la primera calle y tres (hoja de ajustes, informe y día de revisión) con la entrega del maestro. Con la primera calle el maestro solo recibe el resguardo de papel: una línea siempre y otra si hay un atasco o algo apartado. La tabla «tipo de tarea → criterio», hecha para 3.º y para 4.º con el texto oficial, deja a la vista un límite: **con la primera calle el informe solo podrá proponer grado en cuatro criterios (1.2, 2.2, 5.2 y 6.1)**, y hay cinco que el juego no puntúa nunca. Las 19 hojas imprimibles están hechas, caben en un A4 y sus 215 cuentas están repasadas con un programa.

Escrito el 29-11-2026. Los archivos de esta sección son:

| Archivo | Qué es |
|---|---|
| `diseno/06-maestro-y-aula.md` | Este documento |
| `imprimibles/*.html` | Nueve archivos con 19 hojas para imprimir en A4 |
| `imprimibles/comprobar-hojas.js` | La herramienta que repasa las cuentas de las hojas y mide si caben |
| `imprimibles/README.md` | Índice de las hojas y cuándo se usa cada una |

**Cómo leer este documento.** «Comprobado» significa que se ha ejecutado o calculado en esta sesión; el apartado 13 dice qué y cómo. «(supuesto)» significa decisión de diseño que nadie ha medido ni ha visto Pablo: **lo son todos los valores por defecto, los umbrales de la regla de grados, el número de bombillas y la forma de las pantallas**. Nada se ha probado con alumnado. Los nombres son los del concepto (`diseno/00-concepto.md`), que es la fuente de verdad. Cada pantalla lleva la entrega en la que aparece: **1a** es la calle jugable y **1b** es la parte del maestro, que solo empieza cuando la 1a lleve dos semanas en clase.

**Lo que Pablo contestó después del concepto.** La bitácora del juego recoge sus respuestas al formulario. Cuatro tocan a esta sección y no coinciden con la opción que el concepto daba por defecto. Aquí se detalla el concepto tal como está y se dice, en cada sitio, cómo encaja la respuesta:

| Respuesta de Pablo | Qué dice el concepto | Qué se hace aquí |
|---|---|---|
| «Quiero una nota automática» | Evidencias que el maestro confirma, nunca una nota automática (apartado 9) | La regla de grados queda como en el concepto. La nota se describe aparte, como propuesta sin programar (apartado 7.4) |
| Sí quiere recomendar un taller a un alumno concreto | Lo dejaba como pregunta; la opción B era «como cartel en su puerta, sin fecha y sin marca de pendiente» | Va en la hoja de ajustes de la ficha, con esos tres límites (apartado 3.5) |
| Un ordenador por alumno o por parejas, «depende del día» | Las parejas eran el caso de «si falta un ordenador» | El modo de parejas se detalla entero y se pide para la entrega 1a (apartado 10) |
| En los ordenadores se entra con un usuario por niño | El montaje se hace «una vez por ordenador» | No se cambia nada, pero se avisa de que el montaje deja de caber en diez minutos (apartado 14, punto 2) |

---

## 1. Qué puede hacer el maestro y qué no

La regla de partida del concepto es que el juego no depende del maestro para arrancar. Todo lo de este documento es opcional: con sustituto, sin proyector o sin ningún ajuste, el niño abre el juego y juega una jornada completa con el plan por defecto.

La raya con una plataforma de deberes se cumple porque **las pantallas que harían falta para cruzarla no existen**. No es una norma de uso: no hay dónde pulsar.

| El maestro puede | Cómo | El maestro no puede | Por qué no puede |
|---|---|---|---|
| Abrir contenidos antes de que les toque por el plan | Montaje: «bloques abiertos» | Cerrar el cole de nadie ni bloquear una ficha | No hay ningún ajuste que cierre: el maestro abre, no cierra |
| Decir el tema de la semana | De palabra o en la pizarra; el niño lo elige en los carteles del Aula | Asignar una tarea a un alumno | Ninguna pantalla tiene una lista de alumnos con casillas de tareas |
| Recomendar un taller a la clase | De palabra, o con un cartel en la puerta de los talleres (montaje) | Poner fechas de entrega | Ningún ajuste lleva fecha, salvo la de inicio de la clase |
| Recomendar un taller a un alumno (respuesta de Pablo) | Hoja de ajustes de su ficha: un cartel en su puerta, sin fecha | Ver quién «no ha hecho lo de casa» | La partida de casa es otra y no llega al maestro; el cartel no tiene marca de «hecho» ni de «pendiente» |
| Convocar un día de revisión | De palabra, con hojas impresas o abriéndolo en cada ordenador | Mandar el juego como deberes | La nota a las familias dice que en casa es voluntario y no cuenta |
| Acomodar el juego a un alumno | Hoja de ajustes de su ficha | Ver ladrillos, estrellas o el tamaño del barrio de nadie | Esos datos no están en ninguna pantalla del maestro ni en el informe |

---

## 2. Mapa de la zona del maestro

| N.º | Pantalla | Para qué | Entrega |
|---|---|---|---|
| 0 | Entrada | Pasar de la portada a la zona; aviso de uso | 1a |
| 1 | Portada de la zona | Menú y avisos | 1a |
| 2 | Montaje | Los ajustes de ese ordenador | 1a |
| 3 | Fichas de este ordenador | Ver las fichas, restablecer una, borrar una | 1a |
| 4 | Hoja de ajustes de una ficha | Acomodar el juego a un alumno | 1b |
| 5 | Partida de rescate | Dar partida a quien llega tarde o ha perdido la suya | 1a |
| 6 | Informe de una ficha | Lo que sabe y lo que le cuesta; evidencias por criterio | 1b |
| 7 | Día de revisión | Preparar e imprimir una revisión de dificultad fija | 1b |
| 8 | Galería de momentos | Ver y medir cada animación sin jugar | 1a |
| 9 | Borrado de fin de curso | Borrar las fichas de la clase | 1a |
| 10 | Qué cubre esta versión | Lista de saberes y criterios con contenido programado | 1a |

Las pantallas 4, 6 y 7 son de la entrega 1b porque así lo fija el concepto (apartado 12.1). Hasta entonces, los turnos y pedidos cortos los decide el motor solo, por el ritmo de cada niño, y el maestro no puede marcarlos a mano.

El panel de toda la clase no está en la lista. El concepto lo condiciona a una prueba: que el maestro recoja 25 informes en menos de cinco minutos. Mientras esa prueba no salga bien, no se diseña.

---

## 3. La zona del maestro, pantalla por pantalla

Todas las pantallas de la zona comparten tres reglas. No tienen ningún campo de texto libre: todo se elige de listas o con botones. No enseñan nunca ladrillos, chispas, estrellas ni edificios. Y llevan arriba, siempre, la misma franja: «Zona del maestro · Los datos de la clase se miran solo en un ordenador del centro».

### 3.0 Entrada (1a)

- **Dónde está.** Un enlace pequeño en una esquina de la portada del juego: «Zona del maestro». No aparece dentro de una partida.
- **La clave.** La primera vez que se entra en un ordenador, la zona pide elegir una clave de cuatro cifras. Es la misma que el maestro ponga en los demás; el juego no la comprueba entre ordenadores. La clave disuade, no protege: quien sepa abrir las herramientas del navegador puede leer lo guardado.
- **Si se olvida.** Botón «He olvidado la clave». La pantalla se queda 60 segundos con un cartel a toda pantalla («Zona del maestro. Si eres alumno, avisa a tu maestro o maestra») y después deja elegir una clave nueva. No se borra nada. Un minuto con ese cartel, en clase, se ve. (supuesto)
- **Rastro.** La portada de la zona dice cuándo se entró por última vez («Última entrada: 12 de enero»), para que el maestro note una entrada que no es suya.
- **La puerta de la familia.** En un ordenador sin montaje, que es lo normal en casa, la portada del juego enseña además «Para la familia». Se abre sin clave, tras diez segundos de espera, y solo tiene cuatro cosas: bajar el tope de jornadas por semana (de tres a dos o a una), bajar los minutos por jornada, encender el sonido y «Borrar la partida de este ordenador». No enseña ningún dato de aprendizaje. En cuanto se hace el montaje y se marca «Este ordenador es del centro», esa puerta desaparece. El concepto dice que la familia puede bajar el tope, pero no dice dónde: esta puerta es la respuesta más pequeña que se ha encontrado. (supuesto)

### 3.1 Portada de la zona (1a)

Lo que se ve, de arriba abajo:

1. La franja de aviso y la fecha de la última entrada.
2. Una línea de estado: «Este ordenador: n.º 12 · 3.º · la clase empezó el 11 de enero · semana 6 · 4 fichas». Si no hay montaje: «Sin montaje: este ordenador sigue el plan de 3.º y cuenta las semanas desde su primera jornada».
3. El menú, con un botón por pantalla de la tabla del apartado 2. Los botones de la entrega 1b no aparecen hasta que existan; no hay botones apagados que prometan nada.
4. La versión del juego y un enlace a «Qué cubre esta versión».

### 3.2 Montaje (1a)

Se hace una vez por ordenador, la primera tarde. Es opcional: si no se hace, cada ordenador sigue el plan de 3.º y cuenta las llaves desde su primera jornada. Todo cabe en una pantalla, sin pestañas.

| Ajuste | Opciones | Por defecto | Qué cambia |
|---|---|---|---|
| Curso | 3.º · 4.º | 3.º | El plan de contenidos y el curso con el que se etiquetan los criterios |
| Fecha de inicio de la clase | Un día del calendario | Vacío: cuenta desde la primera jornada de ese ordenador | La semana de la clase: de ella salen las llaves y los estrenos |
| Trimestre del plan | Según la fecha · 1.º · 2.º · 3.º | Según la fecha | Qué destrezas abre el plan. Sirve si el libro va por otro orden (supuesto) |
| Minutos por jornada | 15 · 20 · 25 · 30 · 35 · 40 | 25 | Cuándo suena el timbre |
| Jornadas | Una o dos al día; una, dos o tres por semana | Una al día y tres por semana | El tope. Fuera de jornada quedan los talleres, el álbum, mirar y decorar |
| Cómo se calcula | Tradicional · ABN | Tradicional | Solo el ejemplo resuelto. En la 1a solo existe el estilo tradicional, que es el que ha dicho Pablo |
| Techo de contenidos | El del currículo · Ampliación de libro | El del currículo | Si la dificultad puede pasar de 9 999 y de dividir entre una cifra. La ampliación no existe en la 1a |
| Bloques abiertos | Por cada bloque: «según el plan» o «abierto ya» | Todos «según el plan» | Abre en los lugares las destrezas de ese bloque que ya estén programadas. No hay opción de cerrar |
| Taller recomendado a la clase | Ninguno · una destreza de la lista | Ninguno | Un cartel en la puerta de los talleres. Sin fecha y sin registro de quién entra |
| El dire | Tratamiento (nueve de la lista) y figura | «el dire» y la figura única de la primera calle | Cómo se le nombra en los textos |
| Número de este ordenador | Vacío · del 1 al 40 | Vacío | Lo que enseña la pantalla «Tu carné». Si está vacío, el carné no enseña número y el niño copia el de la pegatina del ordenador |
| Cartel de la clase | No · Sí, con 1, 2, 3, 4 o 5 bombillas por jornada | No | Si el timbre enseña «Colorea {n} bombillas en el cartel de la clase» |
| Parejas | Permitidas · No | Permitidas | Si la pantalla de entrada enseña «Hoy somos dos» |
| Clave en las fichas | No · Sí | No | Si cada ficha pide una clave de tres dibujos. Si se enciende, el maestro la restablece desde «Fichas» |
| Sonido | Apagado · Encendido | Apagado | — |
| Este ordenador es del centro | Sí · No | Sí, al guardar el montaje | Esconde la puerta «Para la familia» |

Qué pasa al guardar:

- Los cambios valen desde la siguiente jornada que se abra. Una jornada a medias no cambia de reglas.
- Cambiar la fecha de inicio puede abrir llaves de golpe, pero nunca quita una llave ya entregada ni un lugar ya construido.
- Cambiar el curso con fichas ya creadas no borra nada: desde ese día el plan y las etiquetas de criterio son los del curso nuevo, y el informe dice desde qué fecha.
- No hay botón para copiar el montaje a otro ordenador. El concepto deja para más adelante las dos formas de repartir ajustes (un código de la semana y un archivo de ajustes de la clase) y pide prototiparlas antes de diseñar nada que dependa de ellas. Hasta entonces, lo que se quiera cambiar se cambia ordenador por ordenador.

Qué no hay en el montaje: nombre del maestro, nombre del centro, nombre o letra del grupo, lista de alumnos. Ninguno hace falta y los cuatro serían datos de más.

### 3.3 Fichas de este ordenador (1a)

Una fila por ficha guardada en ese ordenador.

| Lo que enseña de cada ficha | Lo que no enseña |
|---|---|
| Alias y figurita | Ladrillos, chispas, estrellas, edificios, nombre del cole |
| Día de la última jornada y cuántas jornadas lleva | Aciertos, porcentajes y tiempos |
| Las líneas de su último resguardo (el hueso y, si las hubo, «pide ayuda con» y «he apartado») | El detalle de sus respuestas |
| Si es una partida de rescate o una ficha de pareja | — |

Las líneas del último resguardo están aquí para el día en que una tira se pierde. Es la misma información que el niño copió, no un informe.

Botones por ficha:

- **«Restablecer la entrada»:** para cuando el niño no encuentra su ficha o no puede entrar. Quita la clave de dibujos, si la tenía, y marca la ficha para que salga la primera en la lista de entrada la próxima vez. No toca el barrio ni el perfil.
- **«Abrir su hoja de ajustes»** (1b).
- **«Ver su informe»** (1b).
- **«Borrar esta ficha»:** dos pasos. El segundo botón nombra lo que se borra («Sí, borrar la ficha de Lince 7 para siempre»).

Las fichas sin ninguna jornada en 30 días se pliegan al final de la lista, para que una sala compartida no enseñe una lista interminable. No se borran solas.

### 3.4 Lo que no hay: una tabla con toda la clase

Se deja escrito porque es lo primero que se echa de menos: no hay ninguna pantalla que junte a toda la clase, ni siquiera a las fichas de un mismo ordenador en una tabla comparativa. Cada ficha se mira por separado. Es así a propósito: el panel de clase espera a su prueba y, en un ordenador compartido, una tabla comparativa a la vista expondría a quien va peor.

### 3.5 Hoja de ajustes de una ficha (1b)

Se abre desde «Fichas». Los compañeros no la ven: no hay ningún camino hasta ella desde dentro de una partida.

| Ajuste | Opciones | Por defecto | Qué cambia para el niño |
|---|---|---|---|
| Acierto buscado | 85 de cada 100 · 90 de cada 100 | 85 | Con 90, el motor tarda más en subir de escalón (seis aciertos seguidos en vez de cuatro) |
| Turnos | Los decide el motor · Siempre cortos | Los decide el motor | Turnos de tres clientes, que reparten la misma caja |
| Pedidos | Los decide el motor · De dos problemas · De uno solo y dibujado | Los decide el motor | El tamaño del pedido del tablón; vale lo mismo |
| Letra grande | No · Sí | No | Enunciados y botones más grandes |
| Apoyos que tardan más en retirarse | No · Sí | No | El dibujo que deja contar dura hasta seis aciertos limpios |
| Modo tranquilo | No · Sí | No | En tablas y cálculo de cabeza, el oro pide exactitud en tres días distintos en vez de respuesta ágil |
| Destrezas apartadas | Lista de lo que el niño apartó, con el día en que vuelve, y un botón «Abrir ya» por cada una | — | «Abrir ya» la devuelve a sus lugares sin esperar las dos semanas |
| Destrezas atascadas | Lista, solo para leer | — | Nada: es información |
| Taller recomendado a este alumno | Ninguno · una destreza de la lista | Ninguno | Un cartel en su puerta de los talleres |
| Clave de la ficha | «Quitar la clave» | — | Solo si el montaje tiene las claves encendidas |

Cuatro límites que se fijan aquí:

1. **El taller recomendado a un alumno** es la respuesta de Pablo a la pregunta 12 del concepto. Lleva los tres límites de la opción B: es un cartel y no una ventana, no tiene fecha y no tiene marca de «pendiente» ni de «hecho». El cartel desaparece solo cuando esa destreza llega a plata o cuando el maestro lo quita. La hoja de ajustes no dice si el niño entró: lo que haya practicado se ve en el informe, como cualquier otra práctica, y no como un encargo cumplido o sin cumplir.
2. **Ningún ajuste se anuncia en la pantalla del niño.** No hay icono de «modo tranquilo» ni rótulo de «turno corto». La letra grande sí la ve quien se siente al lado: no tiene remedio y conviene saberlo.
3. **Los ajustes de la ficha no salen del ordenador.** No van en el informe descargable (apartado 5). Un ajuste de este tipo dice de un niño más que una medalla.
4. **No hay «bajar de nivel».** El concepto es claro: el motor no rebaja una destreza a escondidas, sino que trabaja las anteriores con su nombre. La hoja no tiene ningún mando de dificultad.

### 3.6 Partida de rescate (1a)

Para quien llega en enero, para quien ha perdido su partida y, mientras no se sepa cómo guardan los ordenadores del centro, para quien se sienta en un ordenador que no es el suyo.

Tres pasos en una sola pantalla:

1. **«¿Para quién es?»** No se escribe nada: el maestro pulsa «Crear partida de rescate» y deja el ordenador al niño.
2. **El niño elige** figurita, alias (de los que queden libres en ese ordenador; puede repetir el que tenía en otro) y nombre del cole, y copia su carné nuevo.
3. **Reme lo recibe** con la frase prevista en el guion: «Partida nueva con las llaves de la clase. Todo en orden».

Con qué empieza la partida de rescate:

| Pieza | Con qué empieza | De dónde sale |
|---|---|---|
| Lugares | Los que el calendario de la clase ya ha abierto, construidos en su primer nivel | Concepto, apartado 9 |
| Arreglos, mejoras y solar libre | Sin hacer. El solar libre, el nombre de las tiendas y el color de los toldos quedan por elegir | Decisión de esta sección: son las elecciones que hacen distinto su barrio (supuesto) |
| Estrellas | Las que tendría a esa altura del calendario quien ha jugado una jornada por semana | Concepto, apartados 3.4 y 9. Es la misma cuenta que usa el juego para saber quién va por debajo |
| Nivel del cole | El 1. Con sus estrellas, lo sube en cuanto haga los arreglos que pide | Decisión de esta sección (supuesto) |
| Ladrillos | Ninguno guardado: lo primero que hace al entrar es recoger la caja de la noche de sus tiendas | Decisión de esta sección (supuesto) |
| Medallas y perfil | Vacíos. Las dos primeras jornadas son de calentamiento, para que el motor lo sitúe | Concepto, apartado 9 |
| Papeles de Tachón y álbum | Desde el principio: van por jornada jugada, no por calendario | Documento 05, apartado 16 |

Lo que conviene saber antes de usarla:

- **Lo perdido no vuelve.** Si la ficha vieja tenía medallas, la de rescate no las tiene: el motor las vuelve a certificar. El informe dice «partida de rescate, con datos desde el día…».
- **Si la ficha vieja aparece,** en ese ordenador o en otro, quedan dos. No se juntan. El maestro borra una desde «Fichas».
- **Solo se crea desde la zona del maestro.** Así nadie se hace una partida «adelantada» por su cuenta.
- **No lleva las estrellas dobles** de quien se pone al día: ya empieza con las que le tocan.

### 3.7 Informe de una ficha (1b)

Una pantalla larga, de arriba abajo, con las mismas partes que el archivo descargable (apartado 5):

1. **Cabecera:** alias, curso, jornadas jugadas, desde qué día hay datos, y un aviso si es partida de rescate o si ha jugado en pareja.
2. **Lo urgente:** destrezas atascadas y destrezas apartadas, con su fecha.
3. **Destrezas por estado:** dominadas, por sacarles brillo, le salen, aprendiendo, y las de «datos insuficientes» aparte, en gris, para que no parezcan no sabidas. Las de 1.er ciclo van en un bloque propio, con su rótulo.
4. **Los errores que más repite,** por destreza: como mucho dos, con una frase («olvida la llevada»).
5. **En qué paso de los problemas falla:** entender, elegir la operación, calcular o poner la unidad, con cuántos intentos y cuántos fallos en cada uno.
6. **Cómo trabaja** (indicadores, sin grado): si corrige tras el error, si pide ayuda después de intentarlo, revanchas hechas, usos de «Esto aún no lo hemos dado», si eligió el tema de la semana.
7. **Dosis:** respuestas y minutos con tarea por jornada. El número de respuestas va siempre al lado del tiempo.
8. **Evidencias por criterio:** una fila por criterio de su curso, con el recuento y, si hay datos bastantes, el grado propuesto (apartado 7). Cada grado tiene tres botones: «Lo confirmo», «Lo cambio» (y elige otro de los cuatro) y «Todavía no opino».
9. **Días de revisión,** si los ha hecho en pantalla.

Botones: «Descargar» (un archivo con la lista cerrada de campos) e «Imprimir». Antes de descargar, un aviso: «Este archivo lleva resultados con alias. Guárdalo solo en un ordenador del centro y bórralo cuando ya no lo necesites».

### 3.8 Día de revisión (1b)

Ver el apartado 8. La pantalla tiene tres pasos: elegir las destrezas (hasta seis, de las que tienen contenido programado), elegir el formato (imprimir cuatro versiones con sus soluciones, o «Abrir la revisión en este ordenador para la próxima entrada») y confirmar.

### 3.9 Galería de momentos (1a)

Existe porque una captura no enseña una animación y porque nadie debería jugar veinte minutos para ver una cinta cortarse.

- **Qué tiene.** Una lista de momentos, cada uno con un botón «Reproducir». En la primera calle: la ola de color de una inauguración; el corte de cinta; la llegada de vecinos; la caja de la noche; el salto de la franja de obra al confirmar una cuenta; una luz del farol de Reme; la medalla de plata y la de oro; el vecino que llega de visita; la carta de Tachón y el cartel tachado; la subida de nivel del cole; el timbre con su resumen; y las luces de la chocolatada.
- **Con qué datos.** Con una partida de ejemplo que viene con el juego. No toca ninguna ficha.
- **Medir.** Cada momento tiene «Repetir diez veces y medir». Al acabar enseña una línea para copiar: cuánto dura y cuántas imágenes por segundo ha dado ese ordenador. Sirve para probar el más flojo del centro.
- **Variantes.** Un interruptor «con el filtro gris» y otro «con otro color de toldo», que son las dos cosas que el lote de prueba de arte tiene que decidir.
- **Si va a tirones.** El concepto ya dice qué se hace: la ola se cambia por un fundido simple. La galería tiene el interruptor «En este ordenador, fundido en vez de ola» y lo guarda con el montaje. El umbral de partida es de 20 imágenes por segundo (supuesto).

### 3.10 Borrado de fin de curso (1a)

Es la regla 6 de privacidad y tiene que existir desde el primer guardado.

1. **Lo que hay.** «En este ordenador hay 4 fichas. La más antigua empezó el 11 de enero.» Con la lista de alias.
2. **Qué se borra.** Tres botones: «Borrar las fichas elegidas», «Borrar todas las fichas» y «Dejar este ordenador como nuevo» (fichas, montaje y clave de la zona).
3. **Dos pasos.** El segundo botón nombra lo que se borra y hay que mantenerlo pulsado tres segundos: «Sí, borrar 4 fichas para siempre».
4. **Comprobación a la vista.** Al terminar: «Quedan 0 fichas en este ordenador». No se dice «borrado» sin haber vuelto a mirar.
5. **El papel.** Un recordatorio: «Rompe también las tarjetas de carné, la lista de carnés y las tiras de resguardo».

Con la entrega 1b, el paso 1 ofrece antes «Descargar los informes», solo si la dirección ha autorizado recogerlos.

Las pruebas automáticas que vigilan el borrado (para quien programe):

- Después de «Borrar todas las fichas» no queda en la memoria del navegador ninguna clave con el prefijo `matemopolis-` que no sea la del montaje y la de la clave de la zona.
- Después de «Dejar este ordenador como nuevo» no queda ninguna clave con ese prefijo.
- Borrar una ficha no cambia ningún byte de las demás.
- La copia para jugar sin conexión guarda solo archivos del juego, nunca datos de fichas.

Un límite: el borrado es por ordenador, y por usuario del ordenador si cada niño entra con el suyo. No existe un «borrar la clase entera» a distancia.

### 3.11 Qué cubre esta versión (1a)

Una lista que se genera sola a partir del mapa de destrezas y de lo que está programado de verdad: qué destrezas tienen generador en la versión instalada, qué saberes tocan y de qué criterios dan evidencia. Lo que no está programado se dice: «todavía no». Es la promesa del apartado 6.2 del concepto: el maestro sabe qué puede usar como tema del Aula antes de decirlo en clase.

---

## 4. El resguardo de salida

Es una tira de papel. Al sonar el timbre, la pantalla del resumen dice qué copiar; el niño lo copia y entrega la tira al salir. No necesita red ni códigos. Es lo único que el maestro recibe con la primera calle.

### 4.1 Las líneas que puede dar

| Línea | Texto | Cuándo sale |
|---|---|---|
| **Primera** | «Mi hueso de hoy: {destreza}.» | La jornada tuvo cuentas y alguna no salió a la primera. El hueso es **uno solo**: la destreza con más respuestas no limpias del día |
| | «Mi hueso de hoy: ninguno.» | La jornada tuvo cuentas y todas salieron a la primera |
| | «Hoy no he hecho cuentas.» | La jornada no tuvo ninguna cuenta. Es una línea nueva de esta sección (ver apartado 14, punto 6) |
| **Segunda** | «Pide ayuda con: {destreza}.» | Hoy una destreza ha quedado atascada: dos jornadas seguidas, con cuatro respuestas o más, sin salir del escalón más bajo y con menos de 60 aciertos de cada 100 |
| | «He apartado: {destreza}.» | Hoy el niño ha usado «Esto aún no lo hemos dado» |
| | *(nada)* | Ninguna de las dos cosas. Es lo normal |

Los textos de las líneas con «destreza» son los del guion (documento 05, apartado 11) y los umbrales son los del motor (documento 04, apartados 3.8 y 3.9).

### 4.2 Las reglas

1. **Dos líneas como mucho,** que es lo que dice el concepto y lo que cabe en la tira.
2. **Si el mismo día hay atasco y hay algo apartado,** en la tira va «Pide ayuda con…», que es lo que no puede esperar. Lo apartado sigue apartado catorce días y se ve en «Fichas» y, con la 1b, en el informe. (supuesto)
3. **Una sola destreza por línea.** Si el niño apartó dos o tres, la línea nombra la primera y añade «y otra» o «y otras dos».
4. **El texto de la destreza es un nombre corto,** de 32 letras como mucho, para que quepa en un renglón escrito por un niño de ocho años. El mapa de destrezas todavía no tiene ese nombre corto: de las 24 destrezas de la primera calle, 9 tienen un nombre más largo (comprobado; la más larga, «Leer y descomponer números hasta 9 999 (el del camión)», tiene 54). Hay que añadirlo al mapa.
5. **Sale al timbre, sea como sea el timbre:** el de la campana, el de «Tocar el timbre ya» o el de cerrar el juego sin más. En este último caso el resumen sale al volver, con su fecha, y el niño lo copia entonces.
6. **En el modo de parejas** salen dos resguardos seguidos, cada uno con su alias (apartado 10).
7. **La línea «Pide ayuda con» sale el día en que la destreza se atasca,** no todos los días que sigue atascada. Si esa tira se pierde, la línea está en «Fichas».

### 4.3 Lo que no lleva nunca

Ni nombre, ni número de lista, ni ladrillos, ni estrellas, ni número de aciertos, ni porcentaje, ni tiempo, ni nota. En la tira el niño escribe su alias y el día. Quién es cada alias lo sabe el maestro por la lista de carnés, que está en papel.

### 4.4 Qué hace el maestro con las tiras

- Las que solo tienen la primera línea le dicen qué está costando a la clase: si diez tiras dicen «dar la vuelta», ese es el tema de la semana que viene.
- Las que tienen «Pide ayuda con…» son para esa misma semana: es el aviso de atasco que el concepto promete «desde la segunda sesión».
- Las de «He apartado…» le dicen qué cree el niño que no se ha dado. Puede abrirle esa destreza cuando la dé (con la 1b) o esperar a que vuelva sola a los catorce días.
- Las tiras se tiran al acabar el trimestre. No son un registro.

---

## 5. El informe por alumno: la lista cerrada de campos

El informe es un paquete de datos con una lista cerrada de campos. Lo que no está en esta lista no sale del ordenador, ni en el archivo descargable ni, si un día se enciende la nube, en lo que se envíe: son el mismo paquete (concepto, apartado 11.3).

En el ordenador del alumno se guarda lo justo; las partes F y G se calculan en el momento de mirar o de descargar el informe.

### 5.1 Los campos

**A. Cabecera** (una vez)

| Campo | Qué es | Ejemplo |
|---|---|---|
| Formato y versión del formato | Para poder leer informes antiguos | `matemopolis-informe`, 1 |
| Versión del juego | Qué contenido existía | 1a.0 |
| Ficha | Un identificador al azar, creado con la ficha. Sirve para que dos informes de la misma ficha se fundan en vez de duplicarse. No dice nada del niño | `k3f9x2mq` |
| Alias | De la lista cerrada | Lince 7 |
| Curso | 3 o 4 | 3 |
| Ordenador | El número puesto en el montaje, o vacío | 12 |
| Inicio de la clase | La fecha del montaje, o vacío | 2027-01-11 |
| Generado | El día en que se hizo el informe | 2027-03-19 |
| Tamaño de turno y de pedido | Cinco o tres clientes; tres, dos o un problema | 5 y 3 |
| Partida de rescate | Sí o no, y desde qué día hay datos | No |

**B. Jornadas** (una fila por jornada jugada)

| Campo | Qué es |
|---|---|
| Día | La fecha, sin hora |
| Minutos de jornada y minutos con tarea | Los segundos con una cuenta delante, con el tope de 90 por cuenta, pasados a minutos |
| Respuestas, a la primera, corregidas y con ayuda | Cuatro recuentos |
| Ayudas pedidas después de un intento y sin intento | Dos recuentos |
| Revanchas ofrecidas y hechas | Dos recuentos |
| Usos de «Esto aún no lo hemos dado» | De 0 a 3 |
| En pareja | Sí o no |
| Tema del Aula | Qué cartel eligió en la puerta del Aula, o ninguno |
| Hueso del día y hueso superado | La destreza, y si acertó a la primera el hueso de la jornada anterior |

**C. Destrezas** (una fila por destreza con alguna respuesta, o abierta por el plan)

| Campo | Qué es |
|---|---|
| Destreza | El identificador del mapa |
| Ciclo | 1 o 2. Lo de 1.er ciclo se marca aparte |
| Estado | Uno de los trece del motor: sin empezar; datos insuficientes; parece sabida de antes; aprendiendo; le sale sin apoyos; pendiente de confirmar; dominada; dominada semanas después; por sacarle brillo; atascada; apartada; le sale; practicada sin soltura |
| Medalla y brillo | Ninguna, bronce, plata, oro o diamante; y si conserva el brillo |
| Escalón | 1, 2 o 3 |
| Respuestas válidas, limpias, corregidas y con ayuda | Cuatro recuentos |
| Respuestas en pareja y en taller | Dos recuentos, para saber cuánta de la evidencia se hizo con un compañero al lado o entrenando |
| Días distintos y último día | Un recuento y una fecha |
| Errores | Hasta dos códigos de error típico, de la lista de su generador |
| Apartada hasta, atascada hasta | Fechas, o vacío |

**D. Problemas por paso** (cuatro filas fijas: entender, elegir la operación, calcular y poner la unidad)

| Campo | Qué es |
|---|---|
| Intentos y fallos | Dos recuentos por paso |

**E. Días de revisión hechos en pantalla** (una fila por revisión)

| Campo | Qué es |
|---|---|
| Día, hoja y versión | Cuándo, qué revisión y con qué números |
| Ejercicios | Por cada uno de los doce: la destreza y si acertó |

**F. Evidencias por criterio** (se calculan al generar el informe)

| Campo | Qué es |
|---|---|
| Criterio | El código de la Orden, con su letra de curso (por ejemplo, 5.2.a) |
| Tipos de tarea con datos | Cuántos tienen diez respuestas válidas o más, y cuáles |
| Grado propuesto | «Sin datos bastantes», «todavía no», «con apoyo», «lo hace» o «lo hace con soltura» |
| Practicado | Las destrezas que salen bajo ese criterio solo como «practicado» |
| Lo que ha decidido el maestro | Confirmado, cambiado (y a cuál) o sin opinar. Solo existe en el ordenador donde lo marcó |

**G. Indicadores de actitud** (se calculan; sin grado)

| Campo | Qué es |
|---|---|
| Corrige tras el error | De las cuentas falladas, cuántas corrigió |
| Pide ayuda después de intentarlo | De las ayudas pedidas, cuántas fueron después de un intento |
| Revanchas | De las ofrecidas, cuántas hizo |
| Huesos superados | Cuántas veces acertó a la primera el hueso de la jornada anterior |

### 5.2 Lo que no está y no puede estar

| No sale | Por qué |
|---|---|
| Ladrillos, chispas, estrellas, lugares construidos, adornos, vecinos, nombre del cole y de las tiendas | El concepto: el maestro «nunca ve ladrillos ni tamaño del barrio» |
| Las respuestas una a una y sus tiempos | Regla del documento de privacidad: el diario de respuestas no sale. El tiempo «se registra en silencio y no se enseña nunca» |
| Porcentaje de aciertos | Con la dificultad ajustada a cada uno sale parecido para todos y se leería como una nota |
| Los ajustes de la ficha (letra grande, modo tranquilo, 90 de cada 100) | Dicen del niño más que una medalla; se quedan en el ordenador |
| Nombre, número de lista, grupo, centro | No están en el juego |
| Cualquier texto escrito por el niño | No existe: el juego no tiene texto libre |
| La clave de la ficha y la de la zona | — |

### 5.3 Cuánto ocupa

Un informe de ejemplo con 25 destrezas (las de la primera calle que se corrigen solas), 12 jornadas y una revisión ocupa **13 555 bytes** escrito como texto y **1 586** comprimido (comprobado con datos inventados, apartado 13). Veinticinco informes así son menos de medio megabyte. El comprimido cabría en un código QR, cuyo máximo es de 2 953 bytes según el documento de privacidad, pero con poco margen: con dos calles ya no cabría. Es un cálculo sobre un ejemplo, no un prototipo.

### 5.4 Cuándo se puede sacar del ordenador

Sacar informes de los ordenadores para juntarlos convierte al ordenador del maestro en un registro de la clase. Según el documento de privacidad, eso pide autorización de la dirección, un ordenador del centro y borrar los archivos después. Por eso el botón «Descargar» lleva su aviso, y el borrador de aviso a la dirección que hay en los imprimibles dice expresamente que eso **no** se hará sin una autorización nueva.

---

## 6. La tabla «tipo de tarea → criterio»

### 6.1 Cómo se ha hecho y cómo se lee

- **Un tipo de tarea es una destreza del mapa** (`datos/mapa-destrezas.json`). El concepto habla de «tipos de tarea» y el mapa, de destrezas; aquí son lo mismo. Es la lectura más prudente y tiene una consecuencia que se explica en el apartado 7.3.
- **El criterio se pone por lo que el niño hace,** no por el vínculo oficial entre saberes y criterios, que daría absurdos (concepto, apartado 9). La etiqueta de cada destreza está en el mapa y es **(supuesto)** hasta que Pablo la revise. Estas tablas no la cambian: la leen.
- **El texto de cada criterio es el literal** del currículo oficial del repositorio de normativa (`datos/curriculo-primaria-andalucia.json`, Anexo II de la Orden de 30 de mayo de 2023). El código es el de la Orden: letra «a» para 3.º y letra «b» para 4.º.
- **Las tablas las ha escrito un programa** a partir de esos dos archivos, para que no se descuadren (comprobado, apartado 13).
- En la columna «Entra por»: T = turno de oficio, P = pedido del tablón, G = cuenta de la gestión, R = ronda, A = capa de aula. La ★ marca las 24 destrezas de la primera calle.
- En la columna «Clase»: «Medalla» es una destreza principal; «Práctica» se corrige sola pero no lleva medalla; «Maestro» no se corrige en pantalla.
- «Practicado en 6.2» quiere decir que el informe la enseña bajo ese criterio sin proponer grado. «Ninguno · practicado» son las cuentas sin contexto de la ronda de obra: se ve su medalla, pero no dan evidencia de ningún criterio.
- Las nueve destrezas de 1.er ciclo no están en estas tablas: no cuentan como evidencia de criterios de 2.º ciclo y el informe las enseña aparte.

**Lo que guarda el juego de cada tipo de tarea,** según su clase. En las tablas se abrevia como «medalla y recuentos» o «estado y recuentos»:

| Clase | Qué queda guardado y sirve de evidencia |
|---|---|
| Medalla | El estado real y la medalla; cuántas respuestas válidas, cuántas limpias (a la primera y sin ayuda), cuántas corregidas y cuántas con ayuda; el escalón; en cuántos días distintos; y hasta dos errores típicos |
| Práctica | Lo mismo, sin medalla: el estado es «le sale» (6 de las últimas 8 en el escalón alto) o «practicada sin soltura» |
| Maestro | Nada que puntúe. Como mucho, un indicador (ayudas, revanchas) o la ocasión impresa. La evidencia es lo que el maestro observe |

Una respuesta solo es «válida» si no fue un fallo dado en menos de segundo y medio ni una pregunta de dos opciones sin su número. Solo es «limpia» si se acertó a la primera y sin ayuda. Son las reglas del motor (documento 04, apartado 3.2).

### 6.2 Tercero: los 16 criterios

En la última columna, tres números: cuántos tipos de tarea que se corrigen solos dan evidencia de ese criterio en todo el mapa, cuántos de ellos son del plan de 3.º y cuántos llegan con la primera calle.

| Criterio | Texto literal de la Orden | Lo que hace el niño en el juego y sirve de evidencia | Lo que queda para el maestro | Tipos de tarea que se corrigen solos: en todo el mapa · en el plan de este curso · en la primera calle |
|---|---|---|---|---|
| **1.1.a** | Reconocer de forma verbal o gráfica, problemas de la vida cotidiana, comprendiendo las preguntas planteadas a través de diferentes estrategias o herramientas, incluidas las tecnológicas, y comenzar a interpretar mensajes verbales, escritos o visuales. | Decide qué operación resuelve un pedido sin calcularla («¿Qué operación es?») y señala el dato que sobra o el que falta. | — | 2 · 2 · 1 |
| **1.2.a** | Comprender y comenzar a producir representaciones matemáticas, con recursos manipulativos y a través de esquemas o diagramas, que ayuden en la resolución de una situación problematizada, individualmente y cooperando entre iguales. | Elige cuál de dos dibujos de barras representa el problema; llena bandejas, cajas y la recta para representar una cantidad; hace el gráfico de un recuento. | Los esquemas propios del cuaderno. | 8 · 7 · 4 |
| **2.1.a** | Comenzar a comparar y a emplear diferentes estrategias para resolver un problema de forma pautada, implicándose en la resolución. | Ordena los pasos de un problema de dos pasos y elige entre dos planes. | La comparación de estrategias en la puesta en común. | 2 · 1 · 0 |
| **2.2.a** | Obtener posibles soluciones de un problema siguiendo alguna estrategia conocida, manipulando y tanteando analogías sencillas. | Resuelve pedidos del tablón a la primera, con el resultado y su unidad; pedidos abiertos, con más de una solución. | — | 9 · 4 · 2 |
| **3.1.a** | Realizar y comenzar a analizar conjeturas matemáticas sencillas, investigando patrones, propiedades y relaciones de forma pautada, explorando fenómenos y ordenando ideas con sentido. | Predice en una serie, en la tómbola y a partir de un gráfico. | Argumentar; la rutina «siempre, a veces o nunca». | 4 · 2 · 0 |
| **3.2.a** | Ejemplificar problemas sobre situaciones cotidianas que se resuelven matemáticamente, comenzando a plantear preguntas y avanzando posibles conclusiones. | Monta un pedido con piezas de enunciado. | Plantear preguntas y sacar conclusiones; el texto libre de la tarjeta. | 1 · 1 · 0 |
| **4.1.a** | Comenzar a automatizar situaciones sencillas de la vida cotidiana que se realicen paso a paso o sigan una rutina, utilizando de forma pautada principios básicos del pensamiento computacional, realizando procesos simples en formato digital. | Ordena flechas y un «repite» sobre el plano y corrige el paso que falla. | — | 2 · 1 · 0 |
| **4.2.a** | Iniciarse en el manejo de las herramientas adecuadas en el proceso de resolución de problemas. | Usa la calculadora de Reme para comprobar un papel. | — | 2 · 1 · 1 |
| **5.1.a** | Comenzar a realizar conexiones entre los diferentes elementos matemáticos, aplicando conocimientos y experiencias propias, iniciando la aplicación y gestión matemática en su contexto cotidiano. | Une medida, geometría y cálculo: vallas, listones, estimaciones, simetrías y cenefas. | El dibujo con regla y escuadra, en papel. | 13 · 8 · 1 |
| **5.2.a** | Comenzar a Identificar situaciones en contextos diversos, reconociendo las conexiones entre las matemáticas y la vida cotidiana, interpretando la información gráfica de diferentes medios. | Hace el trabajo de un oficio: dinero, tiempo, medida, tablas en el mostrador y leer un gráfico para decidir. | — | 30 · 19 · 8 |
| **6.1.a** | Reconocer el lenguaje matemático sencillo e identificar mensajes presentes en la vida cotidiana en diferentes formatos, adquiriendo vocabulario específico básico, utilizando terminología matemática apropiada de forma oral. | Lee y escribe números, fracciones, ordinales, signos y series, y reconoce figuras, líneas y cuerpos por su nombre. | El uso oral del vocabulario: ninguna pantalla oye. | 15 · 9 · 3 |
| **6.2.a** | Comenzar a analizar y explicar, de forma verbal o gráfica, ideas y procesos matemáticos sencillos, los pasos seguidos en la resolución de un problema o los resultados matemáticos, empleando el lenguaje verbal a través de medios tradicionales o digitales. | Nada puntuable. Aquí se informan como «practicado» las tablas, los números y los gráficos. | El cuaderno y la puesta en común. | 0 · 0 · 0 |
| **7.1.a** | Reconocer y comenzar a identificar las emociones propias al abordar nuevos retos matemáticos, pidiendo ayuda solo cuando sea necesario y mostrando autoconfianza y perseverancia en el control de sus emociones. | Solo indicadores: si la ayuda se pidió después de intentarlo y cuántas veces se usó «Esto aún no lo hemos dado». | Rúbrica de una línea. | 0 · 0 · 0 |
| **7.2.a** | Expresar y mostrar actitudes positivas ante nuevos retos matemáticos tales como el esfuerzo y la flexibilidad, valorando el error como una oportunidad de aprendizaje, superando la frustración y desarrollando actitudes participativas. | Solo indicadores: revanchas hechas, huesos superados y reintentos. | Rúbrica de una línea y sello. | 0 · 0 · 0 |
| **8.1.a** | Participar y comenzar a colaborar respetuosamente en el trabajo en equipo, comunicándose adecuadamente, respetando la diversidad del grupo y estableciendo relaciones saludables basadas en la igualdad y la resolución pacífica de conflictos, afianzando la autoconfianza en relaciones vividas en entornos coeducativos. | Nada. | El problema del día por equipos; las tarjetas «las matemáticas de cada oficio». | 0 · 0 · 0 |
| **8.2.a** | Adoptar alguna decisión en el reparto de tareas, respetando las responsabilidades individuales asignadas y comenzando a emplear estrategias sencillas de trabajo en equipo dirigidas a la consecución de objetivos compartidos y a desarrollar una escucha activa. | Nada. El saber F.2.7 se informa aquí. | El problema del día por equipos y la patrulla del agua. | 0 · 0 · 0 |

### 6.3 Tercero: cada tipo de tarea con su criterio

Las 60 destrezas del plan de 3.º, ordenadas por criterio. Las 35 del plan de 4.º están en la tabla del apartado 6.5: si el maestro abre una de ellas a un grupo de 3.º, su criterio es el mismo número con la letra «a», salvo el 2.3, que en 3.º no existe.

| Tipo de tarea (destreza del mapa) | Entra por | Clase | Criterio de 3.º | Lo que hace el niño en el escalón alto | Lo que guarda el juego | Plan | Cap. |
|---|---|---|---|---|---|---|---|
| ¿Qué operación es? ★ | P | Medalla | 1.1 | Con palabras que engañan. | Medalla y recuentos | 3.º, T1 (vuelve en 4.º, T2) | 1 |
| El dato que sobra y el dato que falta | P | Práctica | 1.1 | Dos datos que sobran, uno parecido a los que valen. | Estado y recuentos | 3.º, T2 | 2 |
| Contar a saltos y colocar números en la recta | T | Práctica | 1.2 · practicado en 6.2 | Colocar un número en la recta. | Estado y recuentos | 3.º, T1 | 2 |
| Filas por columnas: el de las bandejas y los bancales ★ | T, G | Medalla | 1.2 · practicado en 6.2 | Con filas tapadas, que no se pueden contar de una en una. | Medalla y recuentos | 3.º, T1 | 1 |
| Recontar y hacer el gráfico | T, G | Medalla | 1.2 · practicado en 6.2 | Un pictograma en el que cada dibujo vale 2. | Medalla y recuentos | 3.º, T3 (vuelve en 4.º, T3) | 3 |
| Problema de dos pasos, con pregunta intermedia | P | Práctica | 2.1 y 2.2 | Ordenar los pasos y resolver. | Estado y recuentos | 3.º, T3 | 2 |
| Problema de un paso ★ | P | Medalla | 2.2 y 1.2 | Grupos iguales, sin guía y con un dato que sobra en el dibujo (cuando ya se han dado las tablas). | Medalla y recuentos | 3.º, T1 (vuelve en 4.º, T1) | 1 |
| Problema de repartir y de hacer grupos | P | Medalla | 2.2 y 1.2 | Con resto que hay que interpretar. | Medalla y recuentos | 3.º, T2 | 2 |
| Pedido abierto: vale más de una solución | P | Práctica | 2.2 | Con medidas. | Estado y recuentos | 3.º, T2 | 1 |
| Siempre, a veces o nunca | A | Maestro | 3.1 | Una frase que no se cumple nunca, con su explicación. | La frase de la rutina de pizarra. No guarda nada. | 3.º, T1 (vuelve en 4.º, T3) | 1 |
| Seguro, posible o imposible: la tómbola | T | Medalla | 3.1 | Preparar un bombo que cumpla una condición. | Medalla y recuentos | 3.º, T3 | 2 |
| Redactar un pedido para el tablón | P, A | Práctica | 3.2 | Montar un problema de dividir y decir de qué clase es. | Estado y recuentos | 3.º, T3 (vuelve en 4.º, T3) | 3 |
| Órdenes con flechas: el circuito | T | Medalla | 4.1 | Órdenes dadas desde el personaje, con giros. | Medalla y recuentos | 3.º, T3 | 3 |
| ¿Cuela? Revisar una cuenta ★ | G, T | Práctica | 4.2 | Una oferta de don Próspero Tachón. | Estado y recuentos | 3.º, T2 (vuelve en 4.º, T1) | 1 |
| Vallar el huerto: el borde en la cuadrícula ★ | G | Práctica | 5.1 | Pedir la valla por rollos. | Estado y recuentos | 3.º, T2 | 1 |
| ¿Esa medida puede ser? | T, G | Práctica | 5.1 | Comparar la estimación con la medida. | Estado y recuentos | 3.º, T3 | 3 |
| Medir a pasos y con cuadrícula | T | Práctica | 5.1 | La misma medida con una unidad más pequeña. | Estado y recuentos | 3.º, T3 | 3 |
| El precio por kilo | T | Práctica | 5.1 | Un cuarto de kilo. | Estado y recuentos | 3.º, T3 | 2 |
| Estimar largos, pesos y capacidades | T | Práctica | 5.1 | Estimar con un referente a la vista. | Estado y recuentos | 3.º, T3 | 2 |
| El perímetro: el borde de una figura | T | Práctica | 5.1 | Hallar un lado sabiendo el borde. | Estado y recuentos | 3.º, T3 (vuelve en 4.º, T3) | 3 |
| Simetría: la otra mitad del azulejo | T | Medalla | 5.1 | Predecir dónde cae un punto. | Medalla y recuentos | 3.º, T3 | 3 |
| Cenefas: repetir y trasladar | T | Práctica | 5.1 | Predecir un azulejo lejano. | Estado y recuentos | 3.º, T3 | 3 |
| ¿Me llega? ★ | G, T | Práctica | 5.2 | Un presupuesto en tabla, con tres líneas. | Estado y recuentos | 3.º, T1 | 1 |
| Las tablas del 2, del 5 y del 10 ★ | T, R | Medalla | 5.2 · practicado en 6.2 | Al revés: de la tabla a la división. | Medalla y recuentos | 3.º, T1 (vuelve en 4.º, T1) | 1 |
| Juntar una cantidad con monedas ★ | T | Práctica | 5.2 | Con las menos monedas posibles. | Estado y recuentos | 3.º, T1 | 1 |
| Dar la vuelta ★ | T | Medalla | 5.2 | Con una cantidad no redonda y un billete grande. | Medalla y recuentos | 3.º, T1 | 1 |
| Leer el reloj y duraciones sencillas ★ | T, G | Práctica | 5.2 | Una duración que pasa de hora. | Estado y recuentos | 3.º, T1 | 1 |
| Las tablas del 3, del 4 y del 6 ★ | T, R | Medalla | 5.2 · practicado en 6.2 | Al revés: de la tabla a la división. | Medalla y recuentos | 3.º, T2 (vuelve en 4.º, T1) | 1 |
| Las tablas del 7, del 8 y del 9 | T, R | Medalla | 5.2 · practicado en 6.2 | Al revés: de la tabla a la división. | Medalla y recuentos | 3.º, T2 (vuelve en 4.º, T1) | 2 |
| El doble, el triple y la mitad | T, R | Práctica | 5.2 | La mitad de un número de tres cifras. | Estado y recuentos | 3.º, T2 | 2 |
| Multiplicar por 10, por 100 y por 1 000 | T, R | Práctica | 5.2 | Por decenas completas. | Estado y recuentos | 3.º, T2 | 2 |
| Multiplicar por una cifra | T, R | Medalla | 5.2 | Tres cifras por una. | Medalla y recuentos | 3.º, T2 (vuelve en 4.º, T1) | 2 |
| Repartir en cajas y bolsas, con lo que sobra ★ | T, G | Medalla | 5.2 y 1.2 | Cuántas hacen falta para que nadie se quede sin nada. | Medalla y recuentos | 3.º, T2 | 1 |
| Leer un gráfico de barras ★ | G | Práctica | 5.2 · practicado en 6.2 | Usar el gráfico para decidir. | Estado y recuentos | 3.º, T2 (vuelve en 4.º, T3) | 1 |
| Hacer la cuenta de un tique | T | Práctica | 5.2 | Varias unidades de lo mismo y otra cosa. | Estado y recuentos | 3.º, T3 | 2 |
| ¿Qué se mide y con qué? | T | Práctica | 5.2 | Lo que se mide cuando no es un largo ni un peso. | Estado y recuentos | 3.º, T3 | 3 |
| Medir con la regla y con la cinta | T | Medalla | 5.2 | Cuando el objeto no empieza en el cero. | Medalla y recuentos | 3.º, T3 | 3 |
| Pesar en la balanza: kilos y gramos | T | Medalla | 5.2 | Lo que falta hasta el kilo. | Medalla y recuentos | 3.º, T3 | 2 |
| Litros y mililitros: la jarra | T | Práctica | 5.2 | Pasar de un litro. | Estado y recuentos | 3.º, T3 | 2 |
| El calendario: días, semanas y meses | T, G | Práctica | 5.2 | Semanas y días sueltos. | Estado y recuentos | 3.º, T3 | 2 |
| Leer tablas y pictogramas | G, T | Práctica | 5.2 · practicado en 6.2 | Comparar dos filas del pictograma. | Estado y recuentos | 3.º, T3 | 2 |
| Leer y descomponer números hasta 9 999 (el del camión) ★ | T | Medalla | 6.1 y 1.2 · practicado en 6.2 | Descomponer de otra manera, sin dibujo que deje contar. | Medalla y recuentos | 3.º, T1 (vuelve en 4.º, T1) | 1 |
| Comparar y ordenar números ★ | T, G | Práctica | 6.1 | Cuatro números con las mismas cifras cambiadas de sitio. | Estado y recuentos | 3.º, T1 | 1 |
| El turno: los números ordinales | T | Práctica | 6.1 | Hallar tu número. | Estado y recuentos | 3.º, T2 | 2 |
| Medios y cuartos | T | Medalla | 6.1 | Medios y cuartos de kilo, en gramos. | Medalla y recuentos | 3.º, T2 | 2 |
| Series: ¿qué viene después? | T, G | Práctica | 6.1 y 3.1 | Predecir un término lejano en una serie de formas. | Estado y recuentos | 3.º, T2 | 2 |
| Igualdad con hueco ★ | R, T | Práctica | 6.1 | Con el hueco al otro lado del signo igual. | Estado y recuentos | 3.º, T2 (vuelve en 4.º, T2) | 1 |
| Figuras planas: lados y vértices | T | Medalla | 6.1 | Encontrar el intruso. | Medalla y recuentos | 3.º, T3 | 3 |
| Líneas paralelas, perpendiculares y oblicuas | T | Práctica | 6.1 | En el plano, con derecha e izquierda. | Estado y recuentos | 3.º, T3 | 3 |
| Cajas y botes: caras, aristas y vértices | T | Práctica | 6.1 | Contar cubos, también los que no se ven. | Estado y recuentos | 3.º, T3 | 3 |
| Contar cómo lo has hecho | A | Maestro | 6.2 | Lo explica sin guía a un compañero y compara dos caminos. | La ocasión: un pedido recién resuelto. No guarda nada. | 3.º, T1 (vuelve en 4.º, T1) | 1 |
| Pedir ayuda después de intentarlo | A | Maestro | 7.1 | Decide por su cuenta cuándo necesita la ayuda. | Indicador: ayudas pedidas después de un intento y sin intento; usos de «Esto aún no lo hemos dado». | 3.º, T1 (vuelve en 4.º, T1) | 1 |
| Elegir encargo, volver a intentarlo y hacer la revancha | A | Maestro | 7.2 | Vuelve sobre su hueso y sabe decir qué ha cambiado. | Indicador: revanchas ofrecidas y hechas; huesos superados. | 3.º, T1 (vuelve en 4.º, T1) | 1 |
| El problema del día por equipos de cuatro | A | Maestro | 8.1 y 8.2 | El equipo se reparte solo los papeles y acuerda una respuesta. | El problema y los papeles impresos. No guarda nada. | 3.º, T1 (vuelve en 4.º, T1) | 1 |
| Las matemáticas de cada oficio | A | Maestro | 8.1 | Buscar ejemplos fuera del juego. | Las tarjetas impresas. No guarda nada. | 3.º, T2 (vuelve en 4.º, T2) | 1 |
| Sumar y restar de cabeza hasta 100 ★ | R | Medalla | Ninguno · practicado | Dos números de dos cifras. | Medalla y recuentos | 3.º, T1 (vuelve en 4.º, T1) | 1 |
| Lo que falta hasta 100 y hasta 1 000 ★ | R, G | Práctica | Ninguno · practicado | Hasta 1 000. | Estado y recuentos | 3.º, T1 | 1 |
| Sumar y restar decenas, centenas y millares completos | R | Práctica | Ninguno · practicado | Millares y centenas. | Estado y recuentos | 3.º, T1 | 2 |
| Suma con llevadas hasta 999 ★ | R | Práctica | Ninguno · practicado | Tres sumandos. | Estado y recuentos | 3.º, T1 | 1 |
| Resta con llevadas hasta 999 ★ | R | Medalla | Ninguno · practicado | Con un cero en el número de arriba. | Medalla y recuentos | 3.º, T1 | 1 |

### 6.4 Cuarto: los 17 criterios

Los 16 criterios de 3.º cambian de texto en 4.º (comprobado: los 16 tienen un texto distinto) y aparece el 2.3. En la última columna, «en el plan de este curso» cuenta las destrezas del plan de 4.º y las de 3.º que el plan repite en 4.º.

| Criterio | Texto literal de la Orden | Lo que hace el niño en el juego y sirve de evidencia | Lo que queda para el maestro | Tipos de tarea que se corrigen solos: en todo el mapa · en el plan de este curso · en la primera calle |
|---|---|---|---|---|
| **1.1.b** | Reconocer e Interpretar, de forma verbal o gráfica, problemas de la vida cotidiana, comprendiendo las preguntas planteadas a través de diferentes estrategias o herramientas, incluidas las tecnológicas, e interpretar mensajes verbales, escritos o visuales. | Decide qué operación resuelve un pedido sin calcularla («¿Qué operación es?») y señala el dato que sobra o el que falta. | — | 2 · 1 · 1 |
| **1.2.b** | Producir representaciones matemáticas, con recursos manipulativos y a través de esquemas o diagramas, que ayuden en la resolución de una situación problematizada, individualmente y cooperando entre iguales. | Lo mismo que en 3.º. Montar las barras uno mismo, que es lo que pide «producir», llega más adelante: no está en la primera calle. | Los esquemas propios del cuaderno. | 8 · 4 · 4 |
| **2.1.b** | Comparar y emplear diferentes estrategias para resolver un problema de forma pautada, implicándose en la resolución y tomando decisiones. | Ordena los pasos de un problema de dos pasos y elige entre dos planes. | La comparación de estrategias en la puesta en común. | 2 · 1 · 0 |
| **2.2.b** | Obtener posibles soluciones de un problema siguiendo alguna estrategia conocida, manipulando, tanteando y realizando analogías. | Resuelve pedidos del tablón a la primera, con el resultado y su unidad; pedidos abiertos, con más de una solución. | — | 9 · 6 · 2 |
| **2.3.b** | Demostrar y describir la corrección matemática de las soluciones de un problema y su coherencia en el contexto planteado, argumentando la respuesta. | «¿Cuela?» dando el número corregido; completa la prueba de una resta o de una división; comprueba con la calculadora. | Argumentar la respuesta: el juego solo ve el número. | 3 · 3 · 1 |
| **3.1.b** | Realizar y analizar conjeturas matemáticas sencillas investigando patrones, propiedades y relaciones de forma pautada, explorando fenómenos, ordenando ideas con sentido y argumentando conclusiones. | Predice en una serie, en la tómbola y a partir de un gráfico. | Argumentar; la rutina «siempre, a veces o nunca». | 4 · 2 · 0 |
| **3.2.b** | Dar ejemplos de problemas sobre situaciones cotidianas que se resuelven matemáticamente, planteando preguntas y comenzando a argumentar sobre las conclusiones. | Monta un pedido con piezas de enunciado. | Plantear preguntas y sacar conclusiones; el texto libre de la tarjeta. | 1 · 1 · 0 |
| **4.1.b** | Automatizar situaciones sencillas de la vida cotidiana que se realicen paso a paso o sigan una rutina, utilizando de forma pautada principios básicos del pensamiento computacional, realizando procesos simples en formato digital y definiendo la actividad o rutina. | Ordena flechas, programa y corrige programas. | — | 2 · 1 · 0 |
| **4.2.b** | Emplear herramientas tecnológicas adecuadas en el proceso de resolución de problemas. | Usa la calculadora de Reme para comprobar un papel. | — | 2 · 2 · 1 |
| **5.1.b** | Realizar conexiones entre los diferentes elementos matemáticos, aplicando conocimientos y experiencias propias, resolviendo situaciones matemáticas en su contexto cotidiano. | Une medida, geometría y cálculo: vallas, listones, estimaciones, simetrías y cenefas. | El dibujo con regla y escuadra, en papel. | 13 · 6 · 1 |
| **5.2.b** | Identificar e interpretar situaciones en contextos diversos, reconociendo las conexiones entre las matemáticas y la vida cotidiana, interpretando la información gráfica de diferentes medios y su interrelación con situaciones contextuales. | Hace el trabajo de un oficio: dinero, tiempo, medida, tablas en el mostrador y leer un gráfico para decidir. | — | 30 · 16 · 8 |
| **6.1.b** | Reconocer el lenguaje matemático sencillo e identificar y comprender mensajes presentes en la vida cotidiana en diferentes formatos, adquiriendo vocabulario específico básico, utilizando dicho lenguaje para expresar ideas matemáticas elementales de forma oral y escrita. | Lee y escribe números, fracciones, ordinales, signos y series, y reconoce figuras, líneas y cuerpos por su nombre. | Expresar ideas de palabra y por escrito con sus propias frases. | 15 · 8 · 3 |
| **6.2.b** | Analizar y explicar, de forma verbal o gráfica, ideas y procesos matemáticos sencillos, los pasos seguidos en la resolución de un problema o los resultados matemáticos, empleando el lenguaje verbal y gráfico a través de medios tradicionales o digitales. | Nada puntuable. Aquí se informan como «practicado» las tablas, los números y los gráficos. | El cuaderno y la puesta en común. | 0 · 0 · 0 |
| **7.1.b** | Reconocer e identificar las emociones propias al abordar nuevos retos matemáticos, pidiendo ayuda solo cuando sea necesario y desarrollando así la autoconfianza, la perseverancia y el control de sus emociones. | Solo indicadores: si la ayuda se pidió después de intentarlo y cuántas veces se usó «Esto aún no lo hemos dado». | Rúbrica de una línea. | 0 · 0 · 0 |
| **7.2.b** | Expresar y mostrar actitudes positivas y colaborativas ante nuevos retos matemáticos tales como el esfuerzo y la flexibilidad, valorando el error como una oportunidad de aprendizaje, superando la frustración y desarrollando una actitud participativa. | Solo indicadores: revanchas hechas, huesos superados y reintentos. | Rúbrica de una línea y sello. | 0 · 0 · 0 |
| **8.1.b** | Participar y colaborar activa y respetuosamente en el trabajo en equipo, comunicándose adecuadamente, respetando la diversidad del grupo y estableciendo relaciones saludables basadas en la igualdad y la resolución pacífica de conflictos, afianzando la autoconfianza para participar en situaciones de convivencia coeducativa. | Nada. | El problema del día por equipos; las tarjetas «las matemáticas de cada oficio». | 0 · 0 · 0 |
| **8.2.b** | Participar en el reparto de tareas, asumiendo y respetando las responsabilidades individuales asignadas y empleando estrategias sencillas de trabajo en equipo dirigidas a la consecución de objetivos compartidos, desarrollando destrezas de escucha activa y una comunicación efectiva. | Nada. El saber F.2.7 se informa aquí. | El problema del día por equipos y la patrulla del agua. | 0 · 0 · 0 |

### 6.5 Cuarto: cada tipo de tarea con su criterio

Las 95 destrezas del ciclo, porque un grupo de 4.º que empieza de cero juega la misma calle con cuentas de 4.º. Tres destrezas cambian de criterio respecto a 3.º (comprobado): «¿Cuela? Revisar una cuenta» y «La calculadora» añaden el 2.3, y «Comprobar una división», que en 3.º no da evidencia de nada, da evidencia del 2.3.

| Tipo de tarea (destreza del mapa) | Entra por | Clase | Criterio de 4.º | Lo que hace el niño en el escalón alto | Lo que guarda el juego | Plan | Cap. |
|---|---|---|---|---|---|---|---|
| ¿Qué operación es? ★ | P | Medalla | 1.1 | Con palabras que engañan. | Medalla y recuentos | 3.º, T1 (vuelve en 4.º, T2) | 1 |
| El dato que sobra y el dato que falta | P | Práctica | 1.1 | Dos datos que sobran, uno parecido a los que valen. | Estado y recuentos | 3.º, T2 | 2 |
| Contar a saltos y colocar números en la recta | T | Práctica | 1.2 · practicado en 6.2 | Colocar un número en la recta. | Estado y recuentos | 3.º, T1 | 2 |
| Filas por columnas: el de las bandejas y los bancales ★ | T, G | Medalla | 1.2 · practicado en 6.2 | Con filas tapadas, que no se pueden contar de una en una. | Medalla y recuentos | 3.º, T1 | 1 |
| Recontar y hacer el gráfico | T, G | Medalla | 1.2 · practicado en 6.2 | Un pictograma en el que cada dibujo vale 2. | Medalla y recuentos | 3.º, T3 (vuelve en 4.º, T3) | 3 |
| Problema de dos pasos, con pregunta intermedia | P | Práctica | 2.1 y 2.2 | Ordenar los pasos y resolver. | Estado y recuentos | 3.º, T3 | 2 |
| Problema de dos pasos, sin ayuda | P | Medalla | 2.1 y 2.2 | Con los datos desordenados. | Medalla y recuentos | 4.º, T1 | 3 |
| Problema de un paso ★ | P | Medalla | 2.2 y 1.2 | Grupos iguales, sin guía y con un dato que sobra en el dibujo (cuando ya se han dado las tablas). | Medalla y recuentos | 3.º, T1 (vuelve en 4.º, T1) | 1 |
| Problema de repartir y de hacer grupos | P | Medalla | 2.2 y 1.2 | Con resto que hay que interpretar. | Medalla y recuentos | 3.º, T2 | 2 |
| Pedido abierto: vale más de una solución | P | Práctica | 2.2 | Con medidas. | Estado y recuentos | 3.º, T2 | 1 |
| Estimar antes de calcular | T, P | Práctica | 2.2 | Estimar un tique de tres líneas. | Estado y recuentos | 4.º, T1 | 4 |
| Problema con el dato escondido | P | Medalla | 2.2 y 1.2 | Comparación con palabras que engañan. | Medalla y recuentos | 4.º, T2 | 3 |
| Problemas de el doble, el triple y la mitad | P | Práctica | 2.2 | Al revés: se sabe el triple. | Estado y recuentos | 4.º, T2 | 3 |
| ¿Cuántas combinaciones salen? | P, T | Práctica | 2.2 | Al revés. | Estado y recuentos | 4.º, T2 | 4 |
| ¿Cuela? Revisar una cuenta ★ | G, T | Práctica | 2.3 y 4.2 | Una oferta de don Próspero Tachón. | Estado y recuentos | 3.º, T2 (vuelve en 4.º, T1) | 1 |
| Comprobar una división | G, R | Práctica | 2.3 | Encontrar el error de otro y corregirlo. | Estado y recuentos | 4.º, T2 | 2 |
| Siempre, a veces o nunca | A | Maestro | 3.1 | Una frase que no se cumple nunca, con su explicación. | La frase de la rutina de pizarra. No guarda nada. | 3.º, T1 (vuelve en 4.º, T3) | 1 |
| Seguro, posible o imposible: la tómbola | T | Medalla | 3.1 | Preparar un bombo que cumpla una condición. | Medalla y recuentos | 3.º, T3 | 2 |
| Comparar dos gráficos y sacar conclusiones | T | Medalla | 3.1 y 5.2 · practicado en 6.2 | Predecir el dato siguiente. | Medalla y recuentos | 4.º, T3 | 5 |
| ¿Qué es más probable? | T | Práctica | 3.1 | Dos bombos con distinto número de bolas, y comprobarlo con tiradas. | Estado y recuentos | 4.º, T3 | 2 |
| Investigaciones abiertas del Observatorio | A | Maestro | 3.1 y 3.2 | Hacer una conjetura con datos y comprobarla. | Nada todavía: es una idea aplazada. | 4.º, T3 | 6 |
| Redactar un pedido para el tablón | P, A | Práctica | 3.2 | Montar un problema de dividir y decir de qué clase es. | Estado y recuentos | 3.º, T3 (vuelve en 4.º, T3) | 3 |
| Órdenes con flechas: el circuito | T | Medalla | 4.1 | Órdenes dadas desde el personaje, con giros. | Medalla y recuentos | 3.º, T3 | 3 |
| Programar y corregir programas | T | Medalla | 4.1 | Seguir los pasos de un truco de magia. | Medalla y recuentos | 4.º, T3 | 4 |
| La calculadora: para comprobar y para explorar | T, G | Práctica | 4.2 y 2.3 | Corregir un tique largo. | Estado y recuentos | 4.º, T1 | 4 |
| Vallar el huerto: el borde en la cuadrícula ★ | G | Práctica | 5.1 | Pedir la valla por rollos. | Estado y recuentos | 3.º, T2 | 1 |
| ¿Esa medida puede ser? | T, G | Práctica | 5.1 | Comparar la estimación con la medida. | Estado y recuentos | 3.º, T3 | 3 |
| Medir a pasos y con cuadrícula | T | Práctica | 5.1 | La misma medida con una unidad más pequeña. | Estado y recuentos | 3.º, T3 | 3 |
| El precio por kilo | T | Práctica | 5.1 | Un cuarto de kilo. | Estado y recuentos | 3.º, T3 | 2 |
| Estimar largos, pesos y capacidades | T | Práctica | 5.1 | Estimar con un referente a la vista. | Estado y recuentos | 3.º, T3 | 2 |
| El perímetro: el borde de una figura | T | Práctica | 5.1 | Hallar un lado sabiendo el borde. | Estado y recuentos | 3.º, T3 (vuelve en 4.º, T3) | 3 |
| Simetría: la otra mitad del azulejo | T | Medalla | 5.1 | Predecir dónde cae un punto. | Medalla y recuentos | 3.º, T3 | 3 |
| Cenefas: repetir y trasladar | T | Práctica | 5.1 | Predecir un azulejo lejano. | Estado y recuentos | 3.º, T3 | 3 |
| De kilómetros a metros y de metros a centímetros | T | Medalla | 5.1 | Con dos unidades a la vez. | Medalla y recuentos | 4.º, T3 | 3 |
| De kilos a gramos y de litros a mililitros | T | Práctica | 5.1 | Cambiar de unidad para poder restar. | Estado y recuentos | 4.º, T3 | 2 |
| Comparar y ordenar medidas | T | Práctica | 5.1 | Tres medidas en unidades distintas. | Estado y recuentos | 4.º, T3 | 3 |
| Cortar listones a medida | T | Práctica | 5.1 | Cambiando antes de unidad. | Estado y recuentos | 4.º, T3 | 3 |
| Armar figuras con piezas | T | Práctica | 5.1 | Construir una figura que cumpla una condición. | Estado y recuentos | 4.º, T3 | 3 |
| Dibujar figuras con regla y escuadra, en papel | A | Maestro | 5.1 | Partir una figura en otras. | La hoja impresa. No guarda nada. | 4.º, T3 | 3 |
| ¿Me llega? ★ | G, T | Práctica | 5.2 | Un presupuesto en tabla, con tres líneas. | Estado y recuentos | 3.º, T1 | 1 |
| Las tablas del 2, del 5 y del 10 ★ | T, R | Medalla | 5.2 · practicado en 6.2 | Al revés: de la tabla a la división. | Medalla y recuentos | 3.º, T1 (vuelve en 4.º, T1) | 1 |
| Juntar una cantidad con monedas ★ | T | Práctica | 5.2 | Con las menos monedas posibles. | Estado y recuentos | 3.º, T1 | 1 |
| Dar la vuelta ★ | T | Medalla | 5.2 | Con una cantidad no redonda y un billete grande. | Medalla y recuentos | 3.º, T1 | 1 |
| Leer el reloj y duraciones sencillas ★ | T, G | Práctica | 5.2 | Una duración que pasa de hora. | Estado y recuentos | 3.º, T1 | 1 |
| Las tablas del 3, del 4 y del 6 ★ | T, R | Medalla | 5.2 · practicado en 6.2 | Al revés: de la tabla a la división. | Medalla y recuentos | 3.º, T2 (vuelve en 4.º, T1) | 1 |
| Las tablas del 7, del 8 y del 9 | T, R | Medalla | 5.2 · practicado en 6.2 | Al revés: de la tabla a la división. | Medalla y recuentos | 3.º, T2 (vuelve en 4.º, T1) | 2 |
| El doble, el triple y la mitad | T, R | Práctica | 5.2 | La mitad de un número de tres cifras. | Estado y recuentos | 3.º, T2 | 2 |
| Multiplicar por 10, por 100 y por 1 000 | T, R | Práctica | 5.2 | Por decenas completas. | Estado y recuentos | 3.º, T2 | 2 |
| Multiplicar por una cifra | T, R | Medalla | 5.2 | Tres cifras por una. | Medalla y recuentos | 3.º, T2 (vuelve en 4.º, T1) | 2 |
| Repartir en cajas y bolsas, con lo que sobra ★ | T, G | Medalla | 5.2 y 1.2 | Cuántas hacen falta para que nadie se quede sin nada. | Medalla y recuentos | 3.º, T2 | 1 |
| Leer un gráfico de barras ★ | G | Práctica | 5.2 · practicado en 6.2 | Usar el gráfico para decidir. | Estado y recuentos | 3.º, T2 (vuelve en 4.º, T3) | 1 |
| Hacer la cuenta de un tique | T | Práctica | 5.2 | Varias unidades de lo mismo y otra cosa. | Estado y recuentos | 3.º, T3 | 2 |
| ¿Qué se mide y con qué? | T | Práctica | 5.2 | Lo que se mide cuando no es un largo ni un peso. | Estado y recuentos | 3.º, T3 | 3 |
| Medir con la regla y con la cinta | T | Medalla | 5.2 | Cuando el objeto no empieza en el cero. | Medalla y recuentos | 3.º, T3 | 3 |
| Pesar en la balanza: kilos y gramos | T | Medalla | 5.2 | Lo que falta hasta el kilo. | Medalla y recuentos | 3.º, T3 | 2 |
| Litros y mililitros: la jarra | T | Práctica | 5.2 | Pasar de un litro. | Estado y recuentos | 3.º, T3 | 2 |
| El calendario: días, semanas y meses | T, G | Práctica | 5.2 | Semanas y días sueltos. | Estado y recuentos | 3.º, T3 | 2 |
| Leer tablas y pictogramas | G, T | Práctica | 5.2 · practicado en 6.2 | Comparar dos filas del pictograma. | Estado y recuentos | 3.º, T3 | 2 |
| Redondear a la decena, a la centena y al millar | T | Práctica | 5.2 | Al millar. | Estado y recuentos | 4.º, T1 | 4 |
| Sumas y restas con números de cuatro cifras | T, R | Medalla | 5.2 | Resta con ceros. | Medalla y recuentos | 4.º, T1 | 2 |
| Multiplicar por dos cifras | T, R | Medalla | 5.2 | Tres cifras por dos cifras, sin pasar de 9 999. | Medalla y recuentos | 4.º, T1 | 4 |
| Ingresos, gastos y ahorro: la hucha del cole | T | Medalla | 5.2 | Con euros y céntimos. | Medalla y recuentos | 4.º, T1 | 2 |
| Dividir entre una cifra | T, R | Medalla | 5.2 | Con un cero en el cociente. | Medalla y recuentos | 4.º, T2 | 2 |
| La mitad, un tercio y un cuarto de una cantidad | T | Práctica | 5.2 | Tres cuartos. | Estado y recuentos | 4.º, T2 | 2 |
| ¿Qué oferta conviene? | T | Práctica | 5.2 | Dos ofertas distintas. | Estado y recuentos | 4.º, T3 | 4 |
| Horarios: cuánto dura y a qué hora llega | T | Medalla | 5.2 | Una duración que pasa de hora. | Medalla y recuentos | 4.º, T3 | 4 |
| Seguir un itinerario en el plano | T | Medalla | 5.2 | Elegir el camino más corto. | Medalla y recuentos | 4.º, T3 | 4 |
| La moda: lo que más se repite | T, G | Práctica | 5.2 · practicado en 6.2 | Cambiar la moda. | Estado y recuentos | 4.º, T3 | 3 |
| Leer y descomponer números hasta 9 999 (el del camión) ★ | T | Medalla | 6.1 y 1.2 · practicado en 6.2 | Descomponer de otra manera, sin dibujo que deje contar. | Medalla y recuentos | 3.º, T1 (vuelve en 4.º, T1) | 1 |
| Comparar y ordenar números ★ | T, G | Práctica | 6.1 | Cuatro números con las mismas cifras cambiadas de sitio. | Estado y recuentos | 3.º, T1 | 1 |
| El turno: los números ordinales | T | Práctica | 6.1 | Hallar tu número. | Estado y recuentos | 3.º, T2 | 2 |
| Medios y cuartos | T | Medalla | 6.1 | Medios y cuartos de kilo, en gramos. | Medalla y recuentos | 3.º, T2 | 2 |
| Series: ¿qué viene después? | T, G | Práctica | 6.1 y 3.1 | Predecir un término lejano en una serie de formas. | Estado y recuentos | 3.º, T2 | 2 |
| Igualdad con hueco ★ | R, T | Práctica | 6.1 | Con el hueco al otro lado del signo igual. | Estado y recuentos | 3.º, T2 (vuelve en 4.º, T2) | 1 |
| Figuras planas: lados y vértices | T | Medalla | 6.1 | Encontrar el intruso. | Medalla y recuentos | 3.º, T3 | 3 |
| Líneas paralelas, perpendiculares y oblicuas | T | Práctica | 6.1 | En el plano, con derecha e izquierda. | Estado y recuentos | 3.º, T3 | 3 |
| Cajas y botes: caras, aristas y vértices | T | Práctica | 6.1 | Contar cubos, también los que no se ven. | Estado y recuentos | 3.º, T3 | 3 |
| Leer números romanos hasta el XII | T | Práctica | 6.1 | Una letra pequeña delante, que se resta. | Estado y recuentos | 4.º, T1 | 3 |
| Trucos para multiplicar: cambiar el orden y partir la cuenta | R | Práctica | 6.1 | Partir la cuenta. | Estado y recuentos | 4.º, T1 | 4 |
| Fracciones: leerlas, escribirlas y pintarlas | T | Medalla | 6.1 | Con doceavos y con una colección. | Medalla y recuentos | 4.º, T2 | 2 |
| ¿Qué fracción es mayor? | T | Medalla | 6.1 | Ordenar tres fracciones, una de ellas la mitad. | Medalla y recuentos | 4.º, T2 | 2 |
| ¿Es igual o no es igual? | T | Práctica | 6.1 | Con mayor y menor. | Estado y recuentos | 4.º, T2 | 2 |
| El ángulo recto: más abierto o más cerrado | T | Práctica | 6.1 | Buscar ángulos rectos en una figura. | Estado y recuentos | 4.º, T3 | 3 |
| Contar cómo lo has hecho | A | Maestro | 6.2 | Lo explica sin guía a un compañero y compara dos caminos. | La ocasión: un pedido recién resuelto. No guarda nada. | 3.º, T1 (vuelve en 4.º, T1) | 1 |
| Pedir ayuda después de intentarlo | A | Maestro | 7.1 | Decide por su cuenta cuándo necesita la ayuda. | Indicador: ayudas pedidas después de un intento y sin intento; usos de «Esto aún no lo hemos dado». | 3.º, T1 (vuelve en 4.º, T1) | 1 |
| Elegir encargo, volver a intentarlo y hacer la revancha | A | Maestro | 7.2 | Vuelve sobre su hueso y sabe decir qué ha cambiado. | Indicador: revanchas ofrecidas y hechas; huesos superados. | 3.º, T1 (vuelve en 4.º, T1) | 1 |
| El problema del día por equipos de cuatro | A | Maestro | 8.1 y 8.2 | El equipo se reparte solo los papeles y acuerda una respuesta. | El problema y los papeles impresos. No guarda nada. | 3.º, T1 (vuelve en 4.º, T1) | 1 |
| Las matemáticas de cada oficio | A | Maestro | 8.1 | Buscar ejemplos fuera del juego. | Las tarjetas impresas. No guarda nada. | 3.º, T2 (vuelve en 4.º, T2) | 1 |
| La patrulla del agua: repartirse las tareas | A | Maestro | 8.2 | Proponer una medida de ahorro con los datos. | Los datos y la corrección del gráfico (capítulo 5). El reparto de tareas no lo ve. | 4.º, T3 | 5 |
| Sumar y restar de cabeza hasta 100 ★ | R | Medalla | Ninguno · practicado | Dos números de dos cifras. | Medalla y recuentos | 3.º, T1 (vuelve en 4.º, T1) | 1 |
| Lo que falta hasta 100 y hasta 1 000 ★ | R, G | Práctica | Ninguno · practicado | Hasta 1 000. | Estado y recuentos | 3.º, T1 | 1 |
| Sumar y restar decenas, centenas y millares completos | R | Práctica | Ninguno · practicado | Millares y centenas. | Estado y recuentos | 3.º, T1 | 2 |
| Suma con llevadas hasta 999 ★ | R | Práctica | Ninguno · practicado | Tres sumandos. | Estado y recuentos | 3.º, T1 | 1 |
| Resta con llevadas hasta 999 ★ | R | Medalla | Ninguno · practicado | Con un cero en el número de arriba. | Medalla y recuentos | 3.º, T1 | 1 |
| Sumar y restar 9, 11, 19 y 99 de cabeza | R | Práctica | Ninguno · practicado | Sumar o restar 99. | Estado y recuentos | 4.º, T1 | 2 |

### 6.6 Lo que estas tablas dejan a la vista

1. **Cinco criterios no tienen ningún tipo de tarea que se corrija solo,** ni en 3.º ni en 4.º: 6.2, 7.1, 7.2, 8.1 y 8.2 (comprobado). El juego no los puntúa. Para ellos están las rutinas de pizarra, los papeles de equipo y la hoja de observación de los imprimibles.
2. **El 5.2 lo recibe casi todo:** 30 tipos de tarea. Es la consecuencia de leer «los turnos de oficio» en sentido amplio, y ya está avisado en el documento 02.
3. **Con la primera calle, la evidencia es estrecha.** Solo cuatro criterios tienen dos o más tipos de tarea en ella: 1.2, 2.2, 5.2 y 6.1. Tres más tienen uno solo: 1.1, 4.2 y 5.1 (y el 2.3 en 4.º). Los demás no tienen ninguno hasta los capítulos 2 y 3 (comprobado). El apartado 7.3 dice qué supone.
4. **El 2.2 de la primera calle depende del pedido abierto,** que solo le sale a quien ya tiene plata en las destrezas base. Para el resto de la clase, el 2.2 cuelga de un único tipo de tarea.

---

## 7. Cuándo se propone un grado

### 7.1 Las cuatro etiquetas

| Etiqueta | Qué quiere decir |
|---|---|
| **Todavía no** | Lo ha trabajado bastante y no le sale, ni con los apoyos |
| **Con apoyo** | Le sale con el dibujo que deja contar, con ayuda o en los escalones bajos |
| **Lo hace** | Le sale sin apoyos, en el escalón que marca el currículo o cerca |
| **Lo hace con soltura** | Lo ha demostrado en días distintos y lo ha confirmado en un repaso |

Hay una quinta salida que no es un grado: **«sin datos bastantes»**. El maestro confirma el grado, lo cambia o no opina, y lo traduce él a su escala. El juego no convierte un grado en número (salvo lo que se decida en el apartado 7.4).

### 7.2 La regla, paso a paso (supuesto, para revisar con Pablo)

**Paso 1. Qué tipos de tarea cuentan para un criterio.** Las destrezas del mapa que dan evidencia de ese criterio en el curso de la ficha, que se corrigen solas, que son de 2.º ciclo y en las que el niño lleva **diez respuestas válidas o más**. No cuentan las que solo salen como «practicado», las de 1.er ciclo, las del maestro ni las que el niño tiene apartadas.

**Paso 2. Si hay menos de dos, no se propone nada.** El informe dice «sin datos bastantes» y enseña lo que haya, sin etiqueta.

**Paso 3. Cada tipo de tarea que cuenta recibe una etiqueta,** según el estado real que le da el motor:

| Estado real de la destreza | Etiqueta de ese tipo de tarea |
|---|---|
| Atascada; o lleva diez respuestas o más y menos de la mitad son limpias | Todavía no |
| Aprendiendo (el resto de los casos); practicada sin soltura | Con apoyo |
| Le sale sin apoyos (plata); pendiente de confirmar; por sacarle brillo; «le sale» (las de práctica y las que ya sabía de antes) | Lo hace |
| Dominada (oro con brillo); dominada semanas después (diamante) | Lo hace con soltura |

**Paso 4. El grado del criterio es el del medio.** Se ordenan las etiquetas de menor a mayor y se toma la del centro; si son pares, la más baja de las dos del centro. Ejemplos: con «con apoyo», «lo hace», «lo hace» y «con soltura», se propone «lo hace»; con «con apoyo» y «con soltura», se propone «con apoyo».

**Paso 5. Al lado del grado va siempre el recuento:** cuántos tipos de tarea en cada etiqueta, cuántas respuestas con ayuda, cuántas en pareja, los errores que más repite y, si existe, el resultado del último día de revisión.

Cuatro consecuencias de la regla, dichas claras:

- **«Lo hace con soltura» solo sale con medallas de oro.** Una destreza de práctica no pasa de «lo hace», porque nadie la ha certificado en días distintos. Un criterio que solo tenga destrezas de práctica no llegará a la etiqueta más alta por el juego; para eso está el día de revisión.
- **La regla tira hacia abajo en caso de duda,** por tomar la más baja de las dos del centro. Es a propósito: el maestro sube un grado con más gusto que lo baja.
- **Nunca se usa el porcentaje de aciertos** ni el tiempo.
- **Lo trabajado a nivel de 1.er ciclo no cuenta.** Si más de la mitad de las respuestas válidas de una ficha son de destrezas de 1.er ciclo, el informe no propone ningún grado y pone arriba: «Trabaja sobre todo destrezas de 1.er ciclo. El informe orienta; los criterios los pones tú». Es la manera de cumplir lo que dice el concepto sobre la adaptación significativa sin que el juego tenga que saber quién la tiene. (supuesto)

### 7.3 Lo que la regla da con la primera calle

Comprobado contando en el mapa (apartado 13):

| Criterio | Tipos de tarea que se corrigen solos en la primera calle | Qué dirá el informe |
|---|---|---|
| 1.2, 5.2 y 6.1 | Cuatro, ocho y tres | Puede proponer grado, si hay respuestas |
| 2.2 | Dos, y uno de ellos es el pedido abierto | Puede proponer grado solo a quien llegue al pedido abierto |
| 1.1, 4.2 y 5.1 (y 2.3 en 4.º) | Uno | Siempre «sin datos bastantes» |
| 2.1, 3.1, 3.2 y 4.1 | Ninguno | Siempre «sin datos bastantes» |
| 6.2, 7.1, 7.2, 8.1 y 8.2 | Ninguno, nunca | El juego no los puntúa |

Y aunque el criterio tenga tipos de tarea, hacen falta respuestas. La simulación del motor (documento 04) dice que, con una jornada semanal, la mitad de las 24 destrezas de la primera calle acaba el trimestre con «datos insuficientes». **En la primera evaluación, lo normal será ver «sin datos bastantes» en casi todos los criterios.** Eso no es un fallo del informe: es lo que da una sesión por semana, y por eso existen los días de revisión.

El concepto dice que el juego puede dar evidencia fiable de cinco criterios: 1.1, 1.2, 2.2, 5.2 y 6.1. Con la regla de «dos tipos de tarea» y la primera calle, el 1.1 se queda fuera, porque solo tiene «¿Qué operación es?». Está en el apartado 14.

### 7.4 La nota automática que pide Pablo (propuesta sin programar)

El concepto dice «evidencias, no nota automática». Pablo ha contestado que quiere una nota. Las dos cosas se pueden conciliar sin tocar la regla de grados, con tres condiciones que salen del propio concepto:

1. **La nota no sale nunca del porcentaje de aciertos del juego,** porque con la dificultad ajustada sale parecido para todos y no distinguiría a nadie.
2. **Sale de dos sitios que sí distinguen:** el grado propuesto de cada criterio, que resume lo que cada uno ha llegado a dominar, y los días de revisión, que tienen la misma dificultad para todos.
3. **El maestro la ve antes de usarla y la puede cambiar.** Es «automática» porque el informe la propone sola, no porque nadie la mire.

Cómo sería (supuesto; no se programa hasta que Pablo la vea):

- En el montaje, el maestro pone una vez qué número de su escala corresponde a cada etiqueta. Por defecto: «todavía no», 3; «con apoyo», 5; «lo hace», 7; «lo hace con soltura», 9.
- Un día de revisión de doce ejercicios da una nota entera del 1 al 10 con esta tabla (comprobado: es la regla de tres redondeada, con un mínimo de 1):

| Aciertos de 12 | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Nota | 1 | 1 | 2 | 3 | 3 | 4 | 5 | 6 | 7 | 8 | 8 | 9 | 10 |

- Por criterio, el informe enseña las dos notas una al lado de la otra, la del grado y la de la revisión, y no las mezcla: el maestro elige cuál vale o las promedia él.
- Un criterio «sin datos bastantes» y sin revisión **no tiene nota**: la casilla queda vacía, nunca con un cero.
- Los criterios 6.2, 7.1, 7.2, 8.1 y 8.2 no tienen nota del juego en ningún caso.

Lo que hay que decirle a Pablo sin rodeos: con una sesión por semana, la nota automática del primer trimestre saldrá casi entera de los días de revisión, porque el grado propuesto dirá «sin datos bastantes» en la mayoría de los criterios. Y pasar esas notas a Séneca sigue siendo a mano: según el documento sobre Séneca del repositorio, no hay forma oficial de importar un archivo.

---

## 8. Los días de revisión

Son la manera de tener un resultado comparable entre alumnos, que el juego normal no da porque ajusta la dificultad a cada uno.

| Qué | Cómo queda |
|---|---|
| Quién lo decide | El maestro, cuando quiera. El juego no lo propone ni lo pone en un calendario |
| Cuántos ejercicios | Doce (supuesto, del concepto: «unos doce») |
| De qué | De hasta seis destrezas que el maestro elige entre las que tienen contenido programado. Por defecto, cuatro destrezas principales del trimestre, con tres ejercicios cada una |
| Dificultad | Fija e igual para todos: de cada destreza, un ejercicio del escalón 2 y el resto del escalón 3, que es el que marca el currículo |
| Los números | Distintos en cada pantalla o en cada hoja, para que no se copie. Salen de una semilla: en pantalla, el número del ordenador y la fecha; en papel, cuatro versiones (A, B, C y D), cada una con su hoja de soluciones |
| El orden | El mismo para todos, con los tipos mezclados |
| Ayudas | Ninguna: ni «Ayuda», ni «Enséñame uno», ni consecuencia a la vista, ni revancha, ni «Esto aún no lo hemos dado» |
| Reloj | Ninguno |
| Premio | Ninguno: ni ladrillos, ni chispas, ni estrellas, ni medallas, ni bombillas |
| Qué ve el niño al acabar | «Has terminado la revisión.» Sin puntuación en pantalla: la da el maestro si quiere |
| Dónde queda | En la parte E del informe, aparte. **No escribe en el perfil de aprendizaje:** el motor no la usa para medallas ni para elegir cuentas |
| Para qué cuenta | Para lo que decida el maestro. Si no la mira, no cuenta para nada |

**En papel o en pantalla.** La entrega 1b compromete la revisión **imprimible**: es la que funciona sin tocar ningún ordenador. La revisión en pantalla hay que abrirla ordenador por ordenador desde la zona del maestro («Abrir la revisión en este ordenador para la próxima entrada»), porque no hay ningún código que la reparta. Con 25 ordenadores no compensa; con un grupo pequeño de refuerzo, sí. Si algún día existe el código de la semana o el archivo de ajustes de la clase, la revisión en pantalla es lo primero que se beneficia.

**Lo que no es.** No se disfraza de combate final, no va pegada a una fiesta y no abre ni cierra nada en el barrio. Dentro del juego se llama «revisión», sin más. Y no es la prueba corta de las cuatro semanas que hay en los imprimibles: aquella sirve para saber si el juego ayuda y no evalúa a nadie.

**La regla 7 de privacidad** dice que ningún código tecleado vale para nota. La revisión cumple: no usa códigos. En papel la corrige el maestro; en pantalla, el resultado se queda en ese ordenador y se ve en el informe de esa ficha.

---

## 9. La capa de aula

Es lo que pasa fuera de la pantalla. Cada pieza funciona por separado y el juego está entero sin ninguna.

### 9.1 El tema de la semana

No viaja por ningún código. El maestro lo dice o lo escribe en la pizarra («Esta semana, en el Aula, la tabla del 4»). En la puerta del Aula hay carteles con las destrezas que tienen pantalla de trabajo programada; el niño elige uno. El juego anota cuál eligió (campo «tema del Aula» del informe) y nada más: no marca a quien no lo elige, y elegirlo no paga más.

### 9.2 Las cuatro rutinas de pizarra

Son para los días sin ordenadores. Cinco minutos cada una. Con la primera calle van en papel (`imprimibles/rutinas-de-pizarra.html`, con diez ejemplos de cada una para el segundo trimestre de 3.º, todos calculados). Con la entrega 1b irán en una página para proyectar, sin partida y sin códigos, que usa los mismos generadores y nunca enseña resultados de nadie.

| Rutina | Qué es | Criterios para los que da ocasión |
|---|---|---|
| El parte de Reme | Cinco preguntas de cálculo de cabeza; la clase responde en pizarritas | Ninguno puntuable; es práctica de fluidez |
| El problema del día | Un problema destapado por pasos, con sus barras | 1.1, 1.2 y 2.2; por equipos, también 6.2, 8.1 y 8.2 |
| La trampa del día | Un papel con un error. Tres de cada diez están bien | 4.2 y, en 4.º, 2.3 |
| Siempre, a veces o nunca | Una frase para buscar ejemplos y decidir | 3.1 |

Las rutinas dan práctica, pero **no escriben en el perfil de nadie**. Lo que se vea en ellas lo valora el maestro.

### 9.3 El problema del día por equipos

Una vez por semana. Equipos de cuatro con papeles impresos: lector, calculista, comprobador y portavoz. Cada tarjeta lleva su rúbrica de una línea («Lo has hecho si…») y el maestro tiene una hoja de observación con una sola pregunta: «¿Ha hecho su papel y ha dejado hacer el suyo a los demás?», con tres marcas (todavía no, con ayuda, sí). No hay puntos ni equipo ganador. Es la evidencia de los criterios 8.1 y 8.2, que el juego no puede dar.

### 9.4 El cartel de la fiesta

Es la obra común de la clase y es de papel.

- Solo existe si el maestro lo enciende en el montaje.
- Al timbre, la pantalla de **todo el que ha jugado** dice lo mismo: «Colorea {n} bombillas en el cartel de la clase». El número es el del montaje (por defecto, 2) y no depende de lo que haya hecho cada uno. Así nadie conoce la aportación de nadie.
- La suma la hace la clase en la pizarra: «somos 23 y cada uno pone 2».
- Cada rutina de pizarra hecha entre todos añade 5 bombillas de toda la clase.
- Con 25 alumnos, 2 bombillas por jornada y dos rutinas por semana salen 60 bombillas por semana y 720 en un capítulo de doce semanas (comprobado por cálculo; los números son un supuesto). El cartel, por tanto, no puede ser de bombillas sueltas: tiene que ir por tramos de diez.

El cartel imprimible no está entre las hojas de este encargo. Queda pendiente y debe salir del guion de la chocolatada (documento 05).

### 9.5 El sello y el papel de verdad

- **Cuaderno y lápiz están siempre en la mesa.** Las cuentas largas se hacen ahí y en pantalla solo se escribe el resultado.
- **El sello del maestro** va en el cuaderno o detrás de la tira. Premia y no bloquea: no hay ningún sitio en el juego donde teclearlo, porque no hay códigos.
- **Las tarjetas «ponerle nombre»** unen lo jugado con el nombre del libro («el de las bolsas, cuando sobran, se llama división con resto»). Hay dieciséis para la primera calle.
- Los tiques, presupuestos y horarios impresos con el formato de la pantalla, y la hoja para dibujar con regla y escuadra, llegan con la entrega 1b y con los capítulos que los usan.

---

## 10. El modo de parejas

Pablo ha dicho que habrá un ordenador por alumno o por parejas «según el día». Por eso este modo tiene que estar en la entrega 1a y no puede ser un caso raro.

### 10.1 Cómo se entra

En la pantalla de entrada, junto a la lista de fichas, hay un botón «Hoy somos dos». Se eligen dos fichas de ese ordenador (o se crea la que falte) y empieza la jornada. No hace falta el maestro.

### 10.2 De quién es cada cosa

| Pieza | De quién es en el modo de parejas |
|---|---|
| El barrio | **De la pareja.** Es una partida aparte, con el nombre de los dos alias («Lince 7 y Búho 12»). La primera vez empieza como una partida de rescate: con los lugares que el calendario de la clase ya ha abierto |
| Las cuentas | De cada uno. Cada turno, cada pedido, cada ronda y cada cuenta de la gestión es de **uno** de los dos, y lleva sus destrezas y su escalón |
| El perfil de aprendizaje y las medallas | De cada uno. Lo que responde cada niño se apunta en su ficha, marcado como «en pareja» |
| Las decisiones de compra | De los dos. Se hablan |
| El resguardo | Uno para cada uno |

### 10.3 Cómo se turnan

- **Turno a turno.** Al empezar una actividad, una franja a todo lo ancho dice de quién es: «Le toca a Lince 7. Búho 12 comprueba en el cuaderno». La figurita de quien responde está en el mostrador.
- **Se alterna sola.** La siguiente actividad, del tipo que sea, es del otro. No se puede hacer dos seguidas, salvo que el compañero pulse «Paso».
- **El tope de paga es del barrio:** cuatro turnos y dos pedidos por jornada entre los dos. Cada uno hace, por tanto, unos dos turnos y un pedido: la dosis de cada uno se parte por dos, como dice el concepto.
- **Las estrellas son del barrio:** la de mostrador pide dos turnos bien atendidos en dos lugares distintos, que pueden ser uno de cada uno; la del tablón, un pedido; la de mejora se gana cuando cualquiera de los dos acierta a la primera su hueso de la jornada anterior. (supuesto)
- **Los talleres de tarde** también se alternan: una tanda cada uno.

### 10.4 El timbre

Un solo resumen con las cuentas de los dos y, debajo, las líneas de cada uno con su alias. Cada niño copia las suyas en su tira. Los dos ven el hueso del otro: sentados juntos no tiene arreglo, y el hueso nombra una destreza, no un número de fallos.

### 10.5 Lo que se pierde y lo que hay que vigilar

1. **La mitad de la dosis.** Con 15 respuestas por jornada para los dos, cada uno hace siete u ocho. El informe tardará el doble en tener datos.
2. **El juego no sabe quién teclea.** Si el rápido responde por los dos, las medallas del lento serán falsas. Por eso el informe cuenta aparte las respuestas «en pareja» de cada destreza, y el recuento del grado las enseña. No se descuentan: se dicen.
3. **«Mi libreta» no se abre** en el modo de parejas: las medallas de cada uno no se enseñan con el otro al lado.
4. **Dos barrios por niño.** Quien unos días juega solo y otros en pareja tiene su barrio y el de la pareja, y cada jornada hace crecer solo uno. Si además cambia de pareja, tiene tres. Esto debilita el «este barrio es mío», que es la promesa del juego. Es el punto más flojo del modo y está en el apartado 14 con su alternativa.

---

## 11. Si falta una pieza

Los siete casos de la tabla del concepto, con lo que hace el juego, lo que hace el maestro y lo que se pierde.

| Falta | Qué hace el juego | Qué hace el maestro | Qué se pierde |
|---|---|---|---|
| **El maestro** (hay sustituto) | Nada especial: se juega una jornada normal con el plan por defecto o con el montaje que ya tenga el ordenador. El timbre suena solo a los 25 minutos | El sustituto solo necesita el acceso directo del escritorio y, si quiere, el guion de una hoja. No necesita la clave de la zona | El tema de la semana, si nadie lo dice. Las tiras, si nadie las reparte: las dos líneas se copian en el cuaderno |
| **El proyector** | Nada: la página de pizarra ni siquiera existe hasta la entrega 1b | Hace las rutinas con la hoja de papel y la pizarra de tiza | Nada. La hoja está pensada para leerla en voz alta |
| **Los ajustes de montaje** | Cada ordenador sigue el plan de 3.º y cuenta las semanas desde su primera jornada | Nada, o hacer el montaje más adelante: poner entonces la fecha de inicio no quita nada a nadie | Si los ordenadores se estrenaron en días distintos, sus llaves no irán a la vez. Un grupo de 4.º jugará con cuentas de 3.º hasta que alguien cambie el curso. El carné no enseña número de ordenador |
| **Tiempo: la sesión se corta** | Cerrar el juego equivale a un timbre: guarda. Al volver, ese día u otro, enseña el resumen pendiente y la jornada sigue donde quedó, con sus minutos sin gastar. La cuenta o el turno abiertos se pueden terminar y se pagan | Dice «cerrad» y ya está. No hace falta tocar el timbre | El resguardo de ese día llega con retraso: se copia al volver |
| **Un ordenador por niño** | Modo de parejas (apartado 10): «Hoy somos dos» | Decide las parejas. Conviene que no sean siempre un rápido con un lento | La mitad de la dosis de cada uno, y la limpieza de la evidencia |
| **El mismo ordenador de siempre** | Depende de la comprobación del apartado 11.1 del concepto, que sigue sin hacer. Mientras tanto: el niño busca su ficha por el número de ordenador de su carné; si no puede sentarse ahí, partida de rescate | Guarda las tarjetas de los carnés y crea la partida de rescate desde la zona del maestro | Con una partida de rescate se pierden las medallas y el barrio anteriores. Si pasa a menudo, el repaso con días de por medio deja de funcionar y el informe no llega a tener datos |
| **Ordenador en casa** | Nada: lo de casa es otra partida, voluntaria, con su tope de jornadas, que la familia puede bajar | Nada. No la ve, no la pide y no cuenta | Lo entrenado en casa no cuenta en clase. Es así a propósito |

Tres casos más que no están en la tabla del concepto y que salen al detallar (supuesto):

| Falta | Qué pasa |
|---|---|
| **La impresora** | Las dos líneas del resguardo se copian en el cuaderno. Los carnés se hacen con media cuartilla. Las rutinas se leen de la pantalla del maestro |
| **Internet, un día** | El juego se abre sin conexión una vez que se ha cargado alguna vez en ese ordenador. Si nunca se cargó, ese ordenador no juega: modo de parejas con el de al lado |
| **El carné de un niño** | El maestro mira su lista de carnés (en papel) y le dice su alias y su ordenador. Si la lista tampoco está, partida de rescate |

---

## 12. Cómo cumple esta sección las reglas de privacidad

Las ocho reglas del apartado 11.2 del concepto, una a una.

| Regla | Dónde se cumple aquí | Qué prueba automática la vigila (para quien programe) |
|---|---|---|
| 1. Ningún nombre real ni texto libre | Ninguna pantalla de la zona tiene un campo de texto. El dire elige tratamiento y figura de una lista. El montaje no pide nombre de centro ni de grupo | Ninguna pantalla del juego contiene un campo de escritura que no sea numérico |
| 2. El número de lista y quién es cada alias, fuera del juego | Van en la tarjeta del carné y en la «Lista de carnés», que son de papel. Las fichas no llevan clave por defecto; si se enciende, el maestro la quita desde «Fichas» | El informe y el guardado no tienen ningún campo fuera de la lista cerrada del apartado 5 |
| 3. Nada a terceros | Las hojas imprimibles no cargan nada de fuera: ni tipografías, ni imágenes, ni programas | Ningún archivo del juego ni de los imprimibles contiene una dirección de otro sitio |
| 4. Sin fotos, voz ni cámara | Nada de esta sección las usa. El código QR para recoger informes queda fuera hasta su prueba | — |
| 5. En pantalla proyectada, solo datos de clase | La página de pizarra (1b) no tiene partida. No existe ninguna pantalla comparativa. El guion dice que no se proyecta la pantalla de ningún niño | La página de pizarra no lee nada de lo guardado |
| 6. Todo se puede borrar | «Borrar esta ficha», «Borrado de fin de curso» y, en casa, «Borrar la partida de este ordenador» | Las cuatro pruebas del apartado 3.10 |
| 7. Ningún código tecleado vale para nota | Esta sección no usa ningún código. La revisión se abre desde la zona o va en papel | — |
| 8. Los datos de la clase, solo en un ordenador del centro | La franja fija de la zona, el aviso antes de descargar y el borrador de aviso a la dirección. Es una norma de uso: una página web no puede saber dónde está | — |

Además, del documento de privacidad: un alias con resultados es dato personal mientras el maestro sepa de quién es. Por eso los imprimibles incluyen un borrador de aviso a la dirección y otro de nota a las familias, y los dos dicen lo que el juego guarda y dónde.

---

## 13. Lo que se ha comprobado en esta sesión

| Qué | Cómo | Resultado |
|---|---|---|
| Los textos de los criterios son los oficiales | Un programa los copia del archivo del repositorio de normativa | 16 criterios de 3.º y 17 de 4.º. Los 16 que comparten número tienen texto distinto en cada curso |
| Los códigos de criterio del mapa existen | El mismo programa cruza el mapa con el archivo oficial | Ningún código inventado; ningún criterio oficial sin destreza; ninguna destreza de 1.er ciclo con criterio de 2.º ciclo |
| Las tablas del apartado 6 | Las escribe el programa | 60 filas en 3.º y 95 en 4.º. Tres destrezas cambian de criterio entre cursos |
| Cuántos tipos de tarea tiene cada criterio | Recuento del programa | Con la primera calle: dos o más en 1.2, 2.2, 5.2 y 6.1; uno en 1.1, 4.2 y 5.1 (y en 2.3 en 4.º); ninguno que se corrija solo, nunca, en 6.2, 7.1, 7.2, 8.1 y 8.2 |
| Tamaño del informe | Un informe de ejemplo con datos inventados y la lista cerrada de campos | 13 555 bytes como texto; 1 586 comprimido. Ninguna de las palabras vigiladas (ladrillo, chispa, estrella, nombre, lista, clave, segundos) aparece en los nombres de los campos |
| Nombres de destreza para el resguardo | Recuento sobre el mapa | 9 de las 24 de la primera calle pasan de 32 letras; el mapa no tiene nombre corto |
| Tabla de nota del día de revisión | Calculada | La del apartado 7.4 |
| Bombillas del cartel | Calculado | 25 × 2 + 2 × 5 = 60 por semana; 60 × 12 = 720 por capítulo |
| Las cuentas de las hojas imprimibles | `node imprimibles/comprobar-hojas.js` | 215 cuentas, todas ciertas; ningún número con decimales ni mayor de 9 999 |
| Los enunciados del problema del día | La misma herramienta | Los 10 tienen tres frases y entre 12 y 23 palabras |
| Las frases de «siempre, a veces o nunca» | Un programa prueba cada frase con todos los números naturales de un tramo (hasta el 99 o más) | Los 10 veredictos son correctos |
| Las hojas caben en un A4 y se leen | `node imprimibles/comprobar-hojas.js --a4`, que las abre con el navegador Chromium, las mide y las fotografía | 9 archivos, 19 hojas de 210 × 297 mm; en todas quedan entre 4 y 41 mm libres antes del pie; la letra más pequeña es de 7,6 puntos; al imprimir sale una página por hoja. Las 19 capturas se han mirado una a una |
| La herramienta avisa cuando algo está mal | Se ha probado con una copia de las hojas con cuatro errores puestos a propósito | Los detecta los cuatro: una cuenta mal, un enunciado de seis frases, un decimal y un número mayor de 9 999 |
| Cada cuenta escondida dice lo mismo que el texto visible | Un programa cruza los números de cada cuenta con el texto que tiene al lado; lo que no casa solo se ha repasado a mano | De los 149 trozos de texto que llevan cuenta, 72 casan solos; los otros 77 (dinero en dos unidades, horas, dobles, docenas y respuestas pegadas a su pregunta) se han leído uno a uno |

**Lo que no se ha comprobado:** que un maestro haga el montaje en diez minutos por sala; que un niño de ocho años copie dos líneas en la tira en menos de un minuto; que las hojas salgan igual en la impresora del centro (se han medido con un navegador, no impresas); que la regla de grados dé etiquetas que Pablo reconozca en sus alumnos; y nada de lo que depende de cómo guardan los ordenadores del centro.

---

## 14. Lo que no encaja del concepto y la salida que se ha tomado

Ninguna de estas salidas cambia una decisión del concepto. En cada punto se ha tomado la lectura más prudente.

| N.º | Lo que dice el concepto | Por qué no encaja | Salida tomada |
|---|---|---|---|
| 1 | Se propone un grado si el criterio tiene «al menos dos tipos de tarea con diez respuestas válidas» (9). El juego da evidencia fiable de 1.1, 1.2, 2.2, 5.2 y 6.1 | Con la primera calle, el 1.1 solo tiene un tipo de tarea y el 2.2 depende del pedido abierto. Y con una jornada semanal, la mitad de las destrezas no llega a diez respuestas en un trimestre | Se mantiene la regla. El informe dirá «sin datos bastantes» casi siempre en la primera evaluación, y se dice así (apartado 7.3) |
| 2 | El montaje se hace «una vez por ordenador», unos diez minutos por sala (9) | Pablo dice que se entra con un usuario por niño. La memoria del navegador es distinta para cada usuario: el montaje habría que hacerlo en cada usuario de cada ordenador, y lo mismo el borrado | No se cambia nada. Sin montaje, el juego funciona con el plan por defecto. El archivo de ajustes de la clase, que el concepto deja para un prototipo, pasa a ser lo que decide si el montaje es posible |
| 3 | El montaje fija un curso y una fecha de inicio por ordenador (9) | Una sala que usen un 3.º y un 4.º no puede tener los dos. El concepto no prevé varias clases en un ordenador | No se añade nada. Con el concepto tal cual, un ordenador con usuario común sirve a una sola clase. Es una pregunta para Pablo |
| 4 | El modo de parejas juega «sobre un barrio que es de la pareja» (9) | Pablo dice que habrá parejas «según el día». Un niño acaba con dos o tres barrios, y eso debilita «este barrio es mío» | Se detalla como dice el concepto. La alternativa (que la pareja juegue en el barrio de uno de los dos, alternando) está en las preguntas |
| 5 | «Evidencias, no nota automática» (9 y decisión 11) | Pablo ha contestado que quiere una nota automática | La regla de grados no se toca. La nota va como propuesta aparte, con las condiciones del concepto (apartado 7.4) |
| 6 | El resguardo da «mi hueso de hoy» y, si lo hay, «pide ayuda con…» o «he apartado…» (9) | No dice qué sale si el mismo día hay las dos cosas, ni si la jornada no tuvo cuentas. Y los nombres de las destrezas no caben en un renglón | Dos líneas como mucho; el atasco va antes; se añade «Hoy no he hecho cuentas.»; hace falta un nombre corto por destreza en el mapa (apartado 4.2) |
| 7 | La hoja de ajustes por ficha llega con la entrega 1b (12.1); quien va despacio «lo marca el maestro en su ficha» (3.2) | En la 1a el maestro no puede marcar nada | En la 1a los turnos cortos los decide solo el motor. Se dice en el apartado 2 |
| 8 | «La familia puede bajar el tope en casa» (7 y 11.3) | No dice dónde, y la zona del maestro tiene clave | Una puerta «Para la familia» con cuatro ajustes, que desaparece en los ordenadores del centro (apartado 3.0) |
| 9 | El día de revisión tiene «números distintos en cada pantalla» (9) y la regla de que ningún código tecleado vale para nota (11.2) | Sin código no hay forma de abrir la revisión en 25 pantallas a la vez | La revisión imprimible es la principal. En pantalla se abre ordenador por ordenador (apartado 8) |
| 10 | Cada pantalla dice cuántas bombillas se colorean y hay un cartel de papel (9) | No dice cuántas, y con cualquier número razonable salen cientos | Dos por jornada y cinco por rutina, y un cartel por tramos de diez, que queda pendiente (apartado 9.4) |
| 11 | El informe por alumno incluye «los minutos con tarea» (9) y el tiempo «no se enseña nunca» (8) | Podría leerse como una contradicción | El tiempo que no se enseña es el de cada respuesta. Los minutos con tarea de la jornada sí van en el informe, siempre junto al número de respuestas |

---

## 15. Preguntas para Pablo

Con la opción recomendada en negrita. Si no hay respuesta, se sigue con la recomendada.

| N.º | Pregunta | Opciones |
|---|---|---|
| 1 | ¿Revisas la tabla de criterios (apartado 6) con tu programación delante? Sobre todo, que el 5.2 reciba casi todo | **Sí, antes de programar el informe.** Es la única pieza que no puede decidir nadie más |
| 2 | La nota automática: ¿te vale como está en el apartado 7.4, es decir, propuesta por el informe, hecha con los grados y los días de revisión, y con casillas vacías cuando no hay datos? | **A) Sí, así.** B) Solo la de los días de revisión. C) Quieres una nota aunque no haya datos: no se recomienda, porque sería inventarla |
| 3 | ¿Qué números de tu escala van con cada etiqueta? | **3, 5, 7 y 9** hasta que digas |
| 4 | Con una sesión por semana, casi todo dirá «sin datos bastantes» en la primera evaluación. ¿Prefieres bajar el listón a un solo tipo de tarea por criterio? | **A) No: se queda en dos, y los días de revisión cubren el hueco.** B) Sí, uno basta, sabiendo que un grado saldrá de una sola destreza |
| 5 | En los días de parejas, ¿el barrio es de la pareja o de uno de los dos? | **A) De la pareja, como dice el concepto.** B) Del anfitrión, que cambia cada día: cada niño conserva un solo barrio, pero el invitado ese día no hace crecer el suyo |
| 6 | ¿Usan la misma sala un 3.º y un 4.º, y entran con un usuario común o con uno por niño? | Sin respuesta no se puede decidir si hace falta que un ordenador admita dos clases |
| 7 | ¿Cuántas bombillas por jornada y por rutina? | **2 y 5** |
| 8 | ¿Pasas la prueba corta dos veces (antes de empezar y a las cuatro semanas) o solo una? | **Dos: es lo único que permite decir algo del juego.** Con una sola solo se tiene una foto de la clase |
| 9 | ¿Te vale la puerta «Para la familia» en los ordenadores de casa? | **Sí.** Si no, la nota a las familias no puede prometer que el tope se baja |
| 10 | ¿Quieres que el niño vea su resultado al acabar un día de revisión? | **No en pantalla:** se lo das tú. Evita comparaciones con el de al lado |
| 11 | ¿Lees los dos borradores (dirección y familias) y dices qué cambia tu centro? | **Sí, antes de la calle jugable.** Los valida el centro, no este documento |

---

## Anexo para quien programe

- **Dónde va cada cosa.** Las pantallas de la zona, en `ui/maestro/`. La regla de grados y el montaje del informe son reglas sin pantalla y van con el núcleo, con sus pruebas: reciben el perfil, el mapa y el curso, y devuelven el paquete del apartado 5. El motor ya ofrece el estado real de cada destreza (`informe` en `dominio/motor.js`) y las líneas del resguardo (`cerrarJornada`).
- **Lo que el motor todavía no da y este documento pide:** el recuento de respuestas en pareja y en taller por destreza; las ayudas con y sin intento previo; el tema elegido en el Aula; el nombre corto de cada destreza; y la línea «Hoy no he hecho cuentas».
- **La regla de grados** es una función pura: de una lista de destrezas con su estado y sus recuentos saca, por criterio, la lista de tipos con datos y una de cinco salidas. Conviene probarla con las tablas del apartado 7.2 como casos.
- **El guardado** separa tres piezas con el prefijo `matemopolis-`: partida, perfil e informe. Esta sección añade dos más pequeñas: el montaje del ordenador y la clave de la zona. Qué se guarda y dónde sigue esperando a la comprobación de los ordenadores.
- **La semilla del día de revisión** tiene que dar los mismos números en la hoja del alumno y en la de soluciones: versión y hoja bastan para regenerarlas.
- **Las hojas imprimibles** son HTML sin dependencias. Cada cuenta lleva al lado un atributo `data-cuenta` que `imprimibles/comprobar-hojas.js` vuelve a calcular. Cuando el juego imprima sus propias hojas (entrega 1b), conviene que use el mismo marcado para que la herramienta siga sirviendo.
