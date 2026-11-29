# Matemópolis · 06 · El maestro, la evaluación y la capa de aula

**Resumen.** El juego **propone una nota automática** por criterio y por trimestre, en la escala de Séneca (del 1 al 10, con IN, SU, BI, NT y SB), que el maestro ve y corrige ficha a ficha antes de copiarla a mano en Séneca. La regla es la del concepto, que es la que calcula el motor: cada destreza principal del curso vale por su medalla (2, 4, 6, 8 o 10), las del trimestre pesan el doble, y el día de revisión, igual para todos, cuenta la mitad; una regla alternativa, programada y apagada, queda para que la elija Pablo (7.6). Con el motor y los alumnos robot, la nota ordena como lo que saben de verdad (del 2,3 al 8,1 en el criterio 5.2), pero sin día de revisión casi no hay nota y el alumno medio suspende el 5.2 el 46 % de las veces, así que sale marcada «sin calibrar» hasta contrastarla con alumnos de verdad. El modo de parejas es normal desde la primera calle y cada niño juega en su barrio; con un usuario por niño, el montaje viaja en el acceso directo y el invitado juega en una ficha de visita que no cuenta, las dos cosas provisionales hasta la comprobación de los ordenadores. Las hojas imprimibles son 30 y ya sirven para 3.º y para 4.º.

Escrito el 29-11-2026 y puesto al día el mismo día con las decisiones de Pablo posteriores al concepto (apartado siguiente) y con el mapa de destrezas versión 2, que trae la lista de 4.º de la primera calle. Los archivos de esta sección son:

| Archivo | Qué es |
|---|---|
| `diseno/06-maestro-y-aula.md` | Este documento |
| `imprimibles/*.html` | Las hojas para imprimir en A4 (el índice está en su `README.md`). La hoja de notas para Séneca está en la misma carpeta, pero no es de esta pasada |
| `imprimibles/comprobar-hojas.js` | La herramienta que repasa las cuentas de las hojas y mide si caben |
| `imprimibles/README.md` | Índice de las hojas y cuándo se usa cada una |
| `diseno/08-tecnica.md`, apartado 7.5 | Solo el formato del informe para el maestro: qué se guarda y cómo se vigila |

**Cómo leer este documento.** «Comprobado» significa que se ha ejecutado o calculado; el apartado 13 dice qué, cómo y en qué pasada. «(supuesto)» significa decisión de diseño que nadie ha medido ni ha visto Pablo: **lo son todos los valores por defecto, los puntos y los pesos de la nota automática, el peso de los días de revisión, el número de bombillas y la forma de las pantallas**. Los alumnos robot con los que se ha probado la nota son inventados: sirven para comparar reglas, no para predecir notas de una clase. Nada se ha probado con alumnado. Los nombres son los del concepto (`diseno/00-concepto.md`), que es la fuente de verdad. Cada pantalla lleva la entrega en la que aparece: **1a** es la calle jugable y **1b** es la parte del maestro, que solo empieza cuando la 1a lleve dos semanas en clase.

**Las decisiones de Pablo del 29-11-2026.** Mandan sobre el concepto (están también en `BITACORA.md`, y el concepto ya las recoge). Estas son las que tocan a esta sección y dónde se aplican:

| Decisión de Pablo | Qué dice el concepto | Qué se hace aquí |
|---|---|---|
| **10. Nota automática.** No puede salir del porcentaje; sale de lo dominado en el escalón del currículo de su curso y de los días de revisión. Escala de Séneca, por criterio y trimestre, corregible. Sin nota con datos insuficientes. Lo de casa no cuenta. Lo de 1.er ciclo no sube la nota | Su regla: puntos por medalla de las principales del curso, las del trimestre al doble, y la revisión mitad y mitad (apartado 9, punto 3) | La misma regla, paso a paso, con tres alumnos de ejemplo y los robots (apartado 7); la alternativa, para que decida Pablo (7.6); la pantalla donde se ve y se corrige (3.12); y cómo se copia a Séneca (7.9) |
| **11. Taller recomendado a un alumno,** como cartel en su puerta, sin fecha, sin marca de «pendiente» y sin que nadie más lo vea | Lo mismo (apartados 5 y 9) | Hoja de ajustes de la ficha (3.5). En el modo de parejas el cartel no se enseña, para que no lo vea el compañero (10.3) |
| **1. Ordenadores: un ordenador por alumno o por parejas, según el día;** un usuario por niño | Parejas como caso normal; cada niño conserva su barrio y su perfil; con un usuario por niño, salida por decidir con la comprobación (apartados 9 y 11.1) | Cada uno juega en su barrio; el invitado, en su ficha si la comprobación lo permite o, provisionalmente, en una ficha de visita que no cuenta (apartado 10). El montaje viaja en el acceso directo, porque con un usuario por niño no se puede hacer ordenador por ordenador (3.2). La cuarta salida (el perfil del usuario viaja por la red) está en el apartado 11 |
| **2. Curso distinto cada año** | La primera calle sale con dos listas, una para 3.º y otra para 4.º, y el ajuste «curso» elige (apartados 6.2 y 12.2) | La nota funciona con la lista de cada curso (7.3). Las rutinas de pizarra, la prueba corta y las tarjetas «ponerle nombre» tienen su parte de 4.º (apartado 9 e `imprimibles/README.md`) |
| **3. Una jornada semanal** es el caso de diseño | Lo mismo | Todas las cuentas de este documento se hacen con una jornada semanal |
| **9. Cálculo tradicional** en el centro | Ejemplo resuelto tradicional; ABN como opción del montaje | El montaje trae «Tradicional» por defecto y ABN como opción (3.2). Las tarjetas y las rutinas dan primero la forma tradicional |
| **12. Un título por calle terminada,** que no cambia la paga | Lo mismo (apartado 8) | No llega al maestro ni al informe, igual que los ladrillos (5.2) |
| **13. Reto con tiempo,** voluntario y privado, solo con destrezas en plata o más, nunca para el dominio ni para la nota, y nunca en «modo tranquilo» | Lo mismo (apartado 5) | Interruptor en el montaje; fuera del informe y de la nota (3.2, 5.2 y 7.2) |
| **14. En casa es otra partida** que no cuenta | Lo mismo | La nota solo existe en los usuarios y ordenadores marcados como «del centro» (3.2 y 7.2) |

**Una decisión posterior que todavía no se aplica.** Después de esas respuestas, Pablo ha pedido un **cuaderno común** para todos sus juegos: cada alumno entra con usuario y contraseña y las notas se guardan en un sitio común (`BITACORA.md`, 29-11-2026). Se diseña aparte (`docs/cuaderno-comun/` y `backend/cuaderno/`). Si llega a Matemópolis, la partida viaja con el usuario y dejan de hacer falta la ficha de visita, el montaje por usuario, la ronda de notas ordenador por ordenador y el borrado usuario por usuario. Este documento sigue escrito para el caso sin él, que es el que manda mientras no exista.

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
| Ver y corregir la nota que propone el juego, antes de pasarla a Séneca | Pantalla «Notas del trimestre» de cada ficha (3.12) | Que la nota salga del porcentaje de aciertos, del tiempo o de lo jugado en casa | La fórmula no los usa (7.2) y la pantalla no tiene ningún mando para meterlos |
| Acomodar el juego a un alumno | Hoja de ajustes de su ficha | Ver ladrillos, estrellas o el tamaño del barrio de nadie | Esos datos no están en ninguna pantalla del maestro ni en el informe |

---

## 2. Mapa de la zona del maestro

| N.º | Pantalla | Para qué | Entrega |
|---|---|---|---|
| 0 | Entrada | Pasar de la portada a la zona; aviso de uso | 1a |
| 1 | Portada de la zona | Menú y avisos | 1a |
| 2 | Montaje | Los ajustes de la clase: los que trae el acceso directo y los demás | 1a |
| 3 | Fichas de este ordenador | Ver las fichas (también las de visita), restablecer una, borrar una | 1a |
| 4 | Hoja de ajustes de una ficha | Acomodar el juego a un alumno | 1b |
| 5 | Partida de rescate | Dar partida a quien llega tarde o ha perdido la suya | 1a |
| 6 | Informe de una ficha | Lo que sabe y lo que le cuesta; evidencias por criterio | 1b |
| 7 | Día de revisión | Preparar e imprimir una revisión de dificultad fija | 1b |
| 8 | Galería de momentos | Ver y medir cada animación sin jugar | 1a |
| 9 | Borrado de fin de curso | Borrar las fichas de la clase | 1a |
| 10 | Qué cubre esta versión | Lista de saberes y criterios con contenido programado | 1a |
| 11 | Notas del trimestre | La nota que propone el juego, por criterio; corregirla y marcarla como copiada | 1b |

Las pantallas 4, 6, 7 y 11 son de la entrega 1b porque así lo fija el concepto (apartado 12.1): el informe, las evidencias por criterio y el día de revisión llegan con la parte del maestro, y la nota sale de ellos. Hasta entonces, los turnos y pedidos cortos los decide el motor solo, por el ritmo de cada niño, y el maestro no puede marcarlos a mano. **Con la primera calle no hay nota automática:** solo el resguardo de papel.

El panel de toda la clase no está en la lista. El concepto lo condiciona a una prueba: que el maestro recoja 25 informes en menos de cinco minutos. Mientras esa prueba no salga bien, no se diseña.

---

## 3. La zona del maestro, pantalla por pantalla

Todas las pantallas de la zona comparten tres reglas. No tienen ningún campo de texto libre: todo se elige de listas o con botones. No enseñan nunca ladrillos, chispas, estrellas ni edificios. Y llevan arriba, siempre, la misma franja: «Zona del maestro · Los datos de la clase se miran solo en un ordenador del centro».

### 3.0 Entrada (1a)

- **Dónde está.** Un enlace pequeño en una esquina de la portada del juego: «Zona del maestro». No aparece dentro de una partida.
- **La clave.** La primera vez que se entra en un ordenador (y, con un usuario por niño, en cada usuario), la zona pide elegir una clave de cuatro cifras. Es la misma que el maestro ponga en los demás; el juego no la comprueba entre ordenadores. Se teclea sin alumnos mirando: la zona no se abre con la clase delante (3.12). La clave disuade, no protege: quien sepa abrir las herramientas del navegador puede leer lo guardado.
- **Si se olvida.** Botón «He olvidado la clave». La pantalla se queda 60 segundos con un cartel a toda pantalla («Zona del maestro. Si eres alumno, avisa a tu maestro o maestra») y después deja elegir una clave nueva. No se borra nada. Un minuto con ese cartel, en clase, se ve. (supuesto)
- **Rastro.** La portada de la zona dice cuándo se entró por última vez («Última entrada: 12 de enero»), para que el maestro note una entrada que no es suya.
- **La puerta de la familia.** En un ordenador sin montaje, que es lo normal en casa, la portada del juego enseña además «Para la familia». Se abre sin clave, tras diez segundos de espera, y solo tiene cuatro cosas: bajar el tope de jornadas por semana (de tres a dos o a una), bajar los minutos por jornada, encender el sonido y «Borrar la partida de este ordenador». No enseña ningún dato de aprendizaje. Esa puerta no aparece cuando el acceso directo del centro trae `centro=1` (3.2) ni cuando el montaje marca «Este ordenador es del centro»: así no sale en clase aunque nadie haya entrado en la zona. El concepto dice que la familia puede bajar el tope, pero no dice dónde: esta puerta es la respuesta más pequeña que se ha encontrado. (supuesto)

### 3.1 Portada de la zona (1a)

Lo que se ve, de arriba abajo:

1. La franja de aviso y la fecha de la última entrada.
2. Una línea de estado: «Este ordenador: n.º 12 · 3.º · la clase empezó el 11 de enero · semana 6 · 4 fichas · montaje del acceso directo». Si no hay montaje: «Sin montaje: aquí se sigue el plan de 3.º y se cuentan las semanas desde la primera jornada».
3. El menú, con un botón por pantalla de la tabla del apartado 2. Los botones de la entrega 1b no aparecen hasta que existan; no hay botones apagados que prometan nada.
4. La versión del juego y un enlace a «Qué cubre esta versión».

### 3.2 Montaje (1a)

El concepto lo pensaba como una cosa de diez minutos por sala, hecha una vez en cada ordenador. **Con un usuario por niño (decisión 1) eso no sirve:** la memoria del navegador es distinta para cada usuario, así que el montaje habría que repetirlo en el usuario de cada alumno y en cada ordenador donde se siente, y nadie va a hacer 25 montajes, ni más. Y sin montaje pasan cuatro cosas: el curso se queda en 3.º, de modo que un grupo de 4.º juega con cuentas de 3.º (contra la decisión 2); no hay nota, porque falta «del centro»; aparece la puerta «Para la familia» en clase; y las llaves cuentan desde la primera jornada de cada usuario.

**Por eso el montaje viaja en el acceso directo del escritorio** (supuesto, por probar en la misma visita de la comprobación de ordenadores). El acceso directo, que es igual para todos los usuarios del alumnado, abre una dirección que lleva los ajustes de la clase, por ejemplo:

> `…/matemopolis/?curso=4&inicio=2027-01-11&centro=1&min=20`

El juego los lee cada vez que se abre y los guarda como montaje de ese usuario. El coordinador TIC del centro pone ese acceso directo de una vez en todos los usuarios del alumnado; en casa no existe, porque allí se entra por la dirección sin ajustes. Solo admite una lista cerrada de cuatro ajustes (`curso`, `inicio`, `centro` y `min`, los minutos por jornada); cualquier otra cosa en la dirección se ignora. Lleva ajustes de clase y ningún dato de alumnos. Lo demás del montaje (el dire, el cartel, las claves, el reto…) sigue en esta pantalla, con sus valores por defecto si nadie los toca. Un límite: quien copie esa dirección en casa haría que lo de casa contara; es una norma de uso, igual que la clave de la zona disuade y no protege (apartado 12). Tiene que recogerlo el documento 08 (técnica).

Mientras no exista ese acceso directo, el montaje se hace en esta pantalla, en el usuario y el ordenador donde se juega, y sin él cada usuario sigue el plan de 3.º y cuenta las llaves desde su primera jornada. Todo cabe en una pantalla, sin pestañas.

| Ajuste | Opciones | Por defecto | Qué cambia |
|---|---|---|---|
| Curso | 3.º · 4.º | 3.º, o el que traiga el acceso directo (`curso`) | El plan de contenidos, la lista de destrezas de la primera calle y el curso con el que se etiquetan los criterios |
| Fecha de inicio de la clase | Un día del calendario | La del acceso directo (`inicio`); si no la trae, vacío: cuenta desde la primera jornada de ese usuario | La semana de la clase: de ella salen las llaves y los estrenos |
| Trimestre del plan | Según la fecha · 1.º · 2.º · 3.º | Según la fecha | Qué destrezas abre el plan. Sirve si el libro va por otro orden (supuesto) |
| Minutos por jornada | 15 · 20 · 25 · 30 · 35 · 40 | 25, o los del acceso directo (`min`) | Cuándo suena el timbre. Con un usuario por niño, entrar lleva unos minutos de la sesión: el guion de 40 minutos usa 20 (imprimible `guion-sesion-40-minutos.html`) |
| Jornadas | Una o dos al día; una, dos o tres por semana | Una al día y tres por semana | El tope. Fuera de jornada quedan los talleres, el álbum, mirar y decorar |
| Cómo se calcula | Tradicional · ABN | Tradicional | Solo el ejemplo resuelto. En la 1a solo existe el estilo tradicional, que es el que ha dicho Pablo |
| Techo de contenidos | El del currículo · Ampliación de libro | El del currículo | Si la dificultad puede pasar de 9 999 y de dividir entre una cifra. La ampliación no existe en la 1a |
| Bloques abiertos | Por cada bloque: «según el plan» o «abierto ya» | Todos «según el plan» | Abre en los lugares las destrezas de ese bloque que ya estén programadas. No hay opción de cerrar |
| Taller recomendado a la clase | Ninguno · una destreza de la lista | Ninguno | Un cartel en la puerta de los talleres. Sin fecha y sin registro de quién entra |
| El dire | Tratamiento (nueve de la lista) y figura | «el dire» y la figura única de la primera calle | Cómo se le nombra en los textos |
| Número de este ordenador | Vacío · del 1 al 40 | Vacío | Lo que enseña la pantalla «Tu carné». Si está vacío, el carné no enseña número y el niño copia el de la pegatina del ordenador |
| Cartel de la clase | No · Sí, con 1, 2, 3, 4 o 5 bombillas por jornada | No | Si el timbre enseña «Colorea {n} bombillas en el cartel de la clase» |
| Parejas | Permitidas · No | Permitidas | Si la pantalla de entrada enseña «Hoy somos dos». Pablo ha dicho que habrá parejas según el día, así que lo normal es dejarlo encendido |
| Clave en las fichas | No · Sí | No | Si cada ficha pide una clave de tres dibujos. Si se enciende, el maestro la restablece desde «Fichas» |
| Sonido | Apagado · Encendido | Apagado | — |
| Este ordenador es del centro | Sí · No | Sí, si el acceso directo trae `centro=1` o al guardar el montaje | Esconde la puerta «Para la familia». Solo en un usuario y un ordenador marcados así hay nota: es la manera de que lo de casa no cuente |
| Reto con tiempo | Disponible · No | Disponible (decisión 13 de Pablo) | Si los talleres enseñan la puerta del reto: voluntario, privado, solo con destrezas que el niño ya tiene en plata o más, y nunca para quien tiene marcado el «modo tranquilo». Su marca es contra uno mismo, no sale del ordenador y no cuenta ni para el dominio ni para la nota. (supuesto: el concepto no dice quién lo apaga) |
| Nota automática (1b) | Encendida · Apagada | Encendida (decisión 10 de Pablo), con la franja «Propuesta sin calibrar» | Si las fichas tienen la pantalla «Notas del trimestre». Mientras el maestro no pulse «Ya la he contrastado con mis alumnos» (3.12), cada pantalla de notas lleva arriba la franja «Propuesta sin calibrar: no la copies a Séneca sin mirarla», porque los números de la regla no se han calibrado con ninguna clase (apartado 7.5). Apagada, el informe sigue enseñando lo de cada destreza, sin nota |
| Días de revisión en la nota (1b) | Cuentan · No cuentan | Cuentan | Con «cuentan», la revisión vale la mitad de la nota en cada criterio que tenga al menos cinco ejercicios de ella (apartado 7.2, pasos 5 y 6) |
| Pasos del calendario por semana | 1 · 2 · 3 | 1 | Cuántas veces por semana avanza el calendario de llaves y estrenos. Es una propuesta del documento 01 (apartado 9), ya programada y apagada: solo sirve si la clase juega dos o tres jornadas por semana. Pablo ha dicho una, así que no se enseña en el montaje mientras no lo pida |

Qué pasa al guardar:

- Los cambios valen desde la siguiente jornada que se abra. Una jornada a medias no cambia de reglas.
- Cambiar la fecha de inicio puede abrir llaves de golpe, pero nunca quita una llave ya entregada ni un lugar ya construido.
- Cambiar el curso con fichas ya creadas no borra nada: desde ese día el plan y las etiquetas de criterio son los del curso nuevo, y el informe dice desde qué fecha.
- Lo que trae el acceso directo manda sobre lo que se haya puesto a mano en esta pantalla, y se vuelve a leer cada vez que se abre el juego; si un día el acceso directo cambia de curso, vale lo dicho en el punto anterior. Abrir el juego sin ajustes en la dirección no borra el montaje ya guardado.
- No hay botón para copiar el montaje a otro ordenador. El concepto deja para más adelante dos formas de repartir ajustes (un código de la semana y un archivo de ajustes de la clase) y pide prototiparlas antes de diseñar nada que dependa de ellas; el acceso directo con ajustes es una tercera, más pequeña, que no la teclea nadie y que se prueba en la visita de los ordenadores. Lo que no viaja en él se cambia usuario por usuario.

Qué no hay en el montaje: nombre del maestro, nombre del centro, nombre o letra del grupo, lista de alumnos. Ninguno hace falta y los cuatro serían datos de más. Tampoco se elige aquí la regla de la nota: es una pregunta para Pablo (apartado 7.6).

### 3.3 Fichas de este ordenador (1a)

Una fila por ficha guardada en ese ordenador.

| Lo que enseña de cada ficha | Lo que no enseña |
|---|---|
| Alias y figurita | Ladrillos, chispas, estrellas, edificios, nombre del cole |
| Día de la última jornada y cuántas jornadas lleva | Aciertos, porcentajes y tiempos |
| Las líneas de su último resguardo (el hueso y, si las hubo, «pide ayuda con» y «he apartado») | El detalle de sus respuestas |
| Si es una partida de rescate o una ficha de visita, y de quién es la visita («visita de Búho 12») | — |
| Las líneas que no salieron en la pantalla de pareja («pide ayuda con», «he apartado»), con su día (apartado 10.4) | — |

Las líneas del último resguardo están aquí para el día en que una tira se pierde. Es la misma información que el niño copió, no un informe. Las fichas de visita van en un bloque aparte, al final: no salen en la lista de entrada del juego (apartado 10.1), así que este es el único sitio donde se ven sueltas.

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

1. **El taller recomendado a un alumno** es la decisión 11 de Pablo. Es un cartel en la puerta de los talleres de ese niño, no una ventana que haya que cerrar; no tiene fecha; no tiene marca de «pendiente» ni de «hecho»; y **no lo ve nadie más**: no sale en la pantalla de otra ficha, ni en la lista de fichas, ni en el informe, ni en el resguardo, y no se enseña en el modo de parejas, porque el compañero está mirando la misma pantalla (apartado 10.3). Uno solo por ficha. El cartel desaparece cuando esa destreza llega a plata o cuando el maestro lo quita. Si la destreza todavía no está abierta para ese niño (le falta un paso previo), el cartel la abre en los talleres, igual que «Abrir ya». La hoja de ajustes no dice si el niño entró: lo que haya practicado se ve en el informe, como cualquier otra práctica, y no como un encargo cumplido o sin cumplir. Lo practicado en el taller cuenta para la nota igual que lo demás, ni más ni menos.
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
8. **Evidencias por criterio:** una fila por criterio de su curso, con las destrezas que cuentan, su estado y su peso. La nota y su corrección no están aquí, sino en su propia pantalla (3.12), a la que lleva un botón «Ver sus notas».
9. **Días de revisión,** los hechos en pantalla y los de papel que el maestro haya apuntado.

Botones: «Descargar» (un archivo con la lista cerrada de campos) e «Imprimir». Antes de descargar, un aviso: «Este archivo lleva resultados con alias. Guárdalo solo en un ordenador del centro y bórralo cuando ya no lo necesites».

### 3.8 Día de revisión (1b)

Ver el apartado 8. La pantalla tiene tres pasos: elegir las destrezas (hasta seis, de las que tienen contenido programado), elegir el formato (imprimir cuatro versiones con sus soluciones, o «Abrir la revisión en este ordenador para la próxima entrada») y confirmar. El juego recuerda la revisión preparada (destrezas, versiones y día), para que después, en la pantalla «Notas del trimestre» de cada ficha, el maestro solo tenga que apuntar cuántos aciertos sacó ese niño en cada destreza de la hoja.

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

**El límite, y cómo se hace de verdad con un usuario por niño.** La pantalla borra lo que hay en un usuario de un ordenador, y nada más: una página web no puede borrar a distancia. Con un usuario por niño, lo de la clase está repartido por los usuarios del alumnado en cada ordenador donde se han sentado, y además hay fichas de visita en el usuario de otro niño (apartado 10.1). El procedimiento de fin de curso, de más a menos cómodo:

1. **Pedirlo al coordinador TIC:** que borre los datos del navegador (o los perfiles) de los usuarios del alumnado de la clase en los ordenadores del centro. Es lo único que llega a todo de una vez, también a las fichas de visita y a lo que haya quedado en la carpeta de descargas. La comprobación de los ordenadores pregunta si el centro ya los borra en verano (concepto, apartado 11.1, pregunta 5).
2. **Si no se puede:** entrar con el usuario de cada alumno en cada ordenador donde haya jugado y pulsar «Dejar este ordenador como nuevo». La pantalla «Fichas» de cada usuario dice qué fichas hay en él, incluidas las de visita, para no dejarse ninguna. Y mirar su carpeta de descargas por si quedan informes o archivos de prueba.
3. **El papel,** siempre: tarjetas, lista de carnés, tiras y hojas de notas.

Los borradores de aviso a la dirección y de nota a las familias prometen solo esto, con un hueco para lo que diga la prueba de los ordenadores.

### 3.11 Qué cubre esta versión (1a)

Una lista que se genera sola a partir del mapa de destrezas y de lo que está programado de verdad: qué destrezas tienen generador en la versión instalada, qué saberes tocan y de qué criterios dan evidencia. Lo que no está programado se dice: «todavía no». Es la promesa del apartado 6.2 del concepto: el maestro sabe qué puede usar como tema del Aula antes de decirlo en clase. Con la entrega 1b dice además, para el curso y el trimestre del montaje, qué criterios pueden llegar a tener nota del juego y cuáles no la tendrán nunca.

### 3.12 Notas del trimestre (1b)

Es la pantalla donde el maestro ve la nota que propone el juego, la corrige si quiere y la deja lista para copiarla a Séneca. Se abre desde «Fichas» («Ver sus notas») y desde el informe. Es de una sola ficha: no hay ninguna pantalla con las notas de toda la clase (3.4).

Lo que se ve, de arriba abajo:

0. **La franja «Propuesta sin calibrar: no la copies a Séneca sin mirarla»,** mientras el maestro no haya pulsado «Ya la he contrastado con mis alumnos» (está al pie de la pantalla y vale para todas las fichas de ese usuario y ordenador; con el montaje en el acceso directo, también se puede pasar en él). Y, siempre a la vista, el botón **«Tapar»**, que oculta la tabla al instante si alguien se acerca.
1. **Cabecera.** «Lince 7 · 3.º · 2.º trimestre · notas calculadas hoy, 19 de marzo». Un selector de trimestre (1.º, 2.º, 3.º), que por defecto es el del plan. Si el usuario y el ordenador no están marcados como «del centro», la pantalla solo dice «Aquí no hay nota: lo jugado fuera del centro no cuenta» y no enseña nada más. Si es una ficha de visita, dice «Ficha de visita: no cuenta para la nota» (apartado 10.1).
2. **Avisos de la ficha, si los hay,** en una franja: «Ha trabajado sobre todo destrezas de 1.er ciclo: la nota sale solo de lo de 2.º ciclo; si tiene adaptación significativa, la pones tú» (7.2, paso 0); «Partida de rescate, con datos desde el 8 de febrero»; «Sin día de revisión en este trimestre: casi ningún criterio tendrá nota, y la que haya se fía de poco» (apartado 8).
3. **Apuntar una revisión de papel.** Si el maestro preparó un día de revisión impreso en este trimestre (3.8), sale una fila por destreza de la hoja con botones del 0 al número de ejercicios de esa destreza («Tablas del 3, del 4 y del 6: 0 · 1 · 2 · 3») y un botón «No la hizo». No hay que teclear nada.
4. **La tabla de notas.** Una fila por criterio de su curso:

| Criterio | Nota que propone el juego | De dónde sale | Tu nota | |
|---|---|---|---|---|
| 1.2.a Representar | **5 · SU** | Lo dominado: 4 principales (1 de este trimestre), 5,6. Revisión: 3 de 6, 5,0 | 5 | «Cambiar» |
| 2.2.a Obtener soluciones | Sin nota: datos insuficientes | 1 destreza con datos; hacen falta 2. La revisión tiene 3 ejercicios de este criterio; hacen falta 5 | — | «Poner una» |
| 5.2.a Matemáticas en la vida diaria | **6 · BI** | Lo dominado: 4 principales (2 de este trimestre), 5,67. Revisión: 6 de 9, 6,67 | 6 | «Cambiar» |
| 6.1.a Lenguaje matemático | Sin nota: datos insuficientes | 1 destreza con datos | — | «Poner una» |
| 1.1.a | Sin nota: con la primera calle el juego solo tiene una destreza de este criterio; la revisión no lo pregunta | — | — | «Poner una» |
| 4.2.a, 5.1.a | Sin nota: una sola destreza, de práctica; solo con cinco ejercicios de revisión | — | — | «Poner una» |
| 2.1.a, 3.1.a, 3.2.a, 4.1.a | Sin nota: el juego aún no tiene contenido para este criterio | — | — | «Poner una» |
| 6.2.a, 7.1.a, 7.2.a, 8.1.a, 8.2.a | La pones tú: el juego no puntúa este criterio | — | — | «Poner una» |

Es Lince 7, el alumno del apartado 7.4, con la regla del concepto (las cifras son las que da el motor).

   - **«De dónde sale»** se despliega con un clic y enseña la cuenta entera: cada principal con su medalla, sus puntos y su peso; las de práctica que cuentan para que haya datos, con sus respuestas; las que no entran por tener menos de diez respuestas; y los aciertos de la revisión de ese criterio. Así el maestro ve por qué sale ese número antes de cambiarlo.
   - **Los avisos de cada criterio** van debajo de su nota (apartado 7.2): «sin día de revisión», «solo del día de revisión», «revisión con menos de cinco ejercicios», «con destrezas apartadas» y «falta una principal del trimestre», con su nombre y sus respuestas («Falta: repartir en cajas, 5 respuestas»). Una nota con «sin día de revisión» o con «falta…» no debería copiarse a Séneca sin mirarla.
   - **«Cambiar» o «Poner una»** abre una fila de botones: del 1 al 10 y «Sin nota». Al elegir uno, la fila enseña las dos notas: «Juego: 7 · NT → Tuya: 6 · BI (19 de marzo)». No hay que escribir ningún motivo, y el juego no pregunta por qué.
   - **Una marca,** «Mucho en pareja», al lado de la nota cuando más de la mitad de las respuestas que la sostienen se dieron en el modo de parejas (10.5). La nota no se rebaja por eso: se avisa.
   - **El término** (IN, SU, BI, NT o SB) sale siempre al lado del número, porque no se sabe todavía si la actividad de Séneca será numérica o con términos (7.9).
5. **Una línea informativa:** «Media de los criterios con nota: 5,5. Séneca hace su propia media con todas las actividades». Es solo para orientarse; no se copia a ningún sitio.
6. **Botones.** «Marcar como copiada a Séneca» (guarda la nota que hay en la columna «Tu nota», con su día, y la fila pasa a decir «Copiada el 19 de marzo»); «Imprimir esta ficha» (una tira con alias, criterios y notas, para quien prefiera tenerla en papel); y «Borrar mis cambios de este trimestre».

Reglas que se fijan aquí:

- **La nota propuesta no se guarda:** se calcula cada vez que se abre la pantalla, con el estado de ese día. Lo que se guarda es lo que el maestro decide: la nota que pone, la que había propuesto el juego en ese momento y el día. Así, si el maestro corrige un 7 por un 6 y después el niño sigue aprendiendo, la pantalla le enseña «Juego hoy: 8 · Tuya: 6, del 19 de marzo», y decide él.
- **Una nota de un trimestre pasado** se ve tal como quedó marcada al copiarla. Si nunca se marcó, la pantalla la recalcula con el estado de hoy y lo dice: «calculada hoy, no al final del trimestre».
- **El niño no ve nunca esta pantalla** ni ninguna nota: la zona del maestro tiene clave. En «Mi libreta» siguen solo las medallas.
- **La ronda de notas se hace sin alumnos en la sala.** Con la clase delante, el niño y el de al lado verían la nota, y la clave se teclearía delante de todos. Por eso no se hace al final de una jornada, y la pantalla tiene el botón «Tapar».
- **Cómo se llega a cada ficha con un usuario por niño.** La ficha y su nota están en el usuario de ese niño, en el ordenador donde juega. Para verlas hay que entrar con su usuario, y eso pide al coordinador TIC una forma de hacerlo sin pedirle la contraseña a cada alumno (pregunta para la visita de los ordenadores). La vía buena es otra: que esta pantalla pueda leer el informe descargado de cada ficha en el ordenador del maestro; pero sacar informes de los ordenadores pide antes la autorización de la dirección y la prueba de recoger informes (apartados 3.4 y 5.4), así que no se diseña hasta tenerlas.
- **Cuánto tarda, para toda la clase (supuesto, sin medir):** apuntar la revisión de papel, mirar la tabla y copiar la fila en la hoja de papel lleva unos dos minutos por ficha, más lo que se tarde en entrar en cada usuario. Para 25 alumnos, **más de una hora por trimestre**. Es el precio de no tener panel de clase (3.4).

---

## 4. El resguardo de salida

Es una tira de papel. Al sonar el timbre, la pantalla del resumen dice qué copiar; el niño lo copia y entrega la tira al salir. No necesita red ni códigos. Es lo único que el maestro recibe con la primera calle.

### 4.1 Las líneas que puede dar

| Línea | Texto | Cuándo sale |
|---|---|---|
| **Primera** | «Mi hueso de hoy: {destreza}.» | La jornada tuvo cuentas y alguna no salió a la primera. El hueso es **uno solo**: la destreza con más respuestas no limpias del día |
| | «Mi hueso de hoy: ninguno.» | La jornada tuvo cuentas y todas salieron a la primera |
| | «Hoy no he hecho cuentas.» | La jornada no tuvo ninguna cuenta. Es una línea nueva de esta sección (ver apartado 14, punto 8) |
| **Segunda** | «Pide ayuda con: {destreza}.» | Hoy una destreza ha quedado atascada: dos jornadas seguidas, con cuatro respuestas o más, sin salir del escalón más bajo y con menos de 60 aciertos de cada 100 |
| | «He apartado: {destreza}.» | Hoy el niño ha usado «Esto aún no lo hemos dado» |
| | *(nada)* | Ninguna de las dos cosas. Es lo normal |

Los textos de las líneas con «destreza» son los del guion (documento 05, apartado 11) y los umbrales son los del motor (documento 04, apartados 3.8 y 3.9).

### 4.2 Las reglas

1. **Dos líneas como mucho,** que es lo que dice el concepto y lo que cabe en la tira.
2. **Si el mismo día hay atasco y hay algo apartado,** en la tira va «Pide ayuda con…», que es lo que no puede esperar. Lo apartado sigue apartado catorce días y se ve en «Fichas» y, con la 1b, en el informe. (supuesto)
3. **Una sola destreza por línea.** Si el niño apartó dos o tres, la línea nombra la primera y añade «y otra» o «y otras dos».
4. **El texto de la destreza es un nombre corto,** de 32 letras como mucho, para que quepa en un renglón escrito por un niño de ocho años. El mapa de destrezas ya lo tiene (`nombre_corto`, en plural y de 32 letras como mucho, en las 95 destrezas que lo necesitan; comprobado con `node herramientas/comprobar-mapa.js`).
5. **Sale al timbre, sea como sea el timbre:** el de la campana, el de «Tocar el timbre ya» o el de cerrar el juego sin más. En este último caso el resumen sale al volver, con su fecha, y el niño lo copia entonces.
6. **En el modo de parejas** salen dos resúmenes, uno detrás de otro, y cada uno solo con «Mi hueso de hoy» (apartado 10.4). La segunda línea no se enseña delante del compañero: se guarda en «Fichas» y sale en la siguiente tira que ese niño copie jugando solo.
7. **La línea «Pide ayuda con» sale el día en que la destreza se atasca,** no todos los días que sigue atascada (o el siguiente día en solitario, si se atascó en pareja). Si esa tira se pierde, la línea está en «Fichas».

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

En el ordenador del alumno se guarda lo justo; las partes F, G y la nota propuesta de la parte H se calculan en el momento de mirar o de descargar el informe. De la parte H solo se guarda lo que decide el maestro.

**Lo que lleva por la nota automática** (decisión 10), y nada más: en la cabecera, «del centro» y «trimestre»; en las revisiones, «origen» y los aciertos por destreza; en las evidencias, la medalla, los puntos y el peso de cada principal, y las dos partes de la nota (lo dominado y la revisión); y la parte H entera. La lista sigue cerrada: una prueba automática la vigila (documento 08, apartado 7.5).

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
| Ficha de visita | Sí o no: si es la ficha de un niño que juega en pareja en el usuario de otro (apartado 10.1), y el alias de ese otro. Una ficha de visita no cuenta: no tiene partes F ni H | No |
| Del centro | Si el montaje de este ordenador dice «Este ordenador es del centro». Sin eso no hay parte H | Sí |
| Trimestre | El del plan en el día en que se hace el informe: 1, 2 o 3 | 2 |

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

**E. Días de revisión** (una fila por revisión: las hechas en pantalla y las de papel que el maestro apunta)

| Campo | Qué es |
|---|---|
| Día, hoja y versión | Cuándo, qué revisión y con qué números |
| Origen | «Pantalla» o «papel» |
| Trimestre | Al que pertenece, por su día |
| Ejercicios | En pantalla: por cada uno de los doce, la destreza y si acertó. En papel: por cada destreza de la hoja, cuántos ejercicios tenía y cuántos acertó, o «no la hizo» |

**F. Evidencias por criterio** (se calculan al generar el informe)

| Campo | Qué es |
|---|---|
| Criterio | El código de la Orden, con su letra de curso (por ejemplo, 5.2.a) |
| Destrezas que cuentan | Por cada principal: su identificador, su medalla en su estado real, sus puntos (2, 4, 6, 8 o 10), su peso (2 si es del trimestre, 1 si es de antes) y sus respuestas. Por cada una de práctica: su identificador y sus respuestas, porque solo sirve para saber si hay datos (apartado 7.2) |
| Lo dominado y la revisión | El valor de cada parte, y de la revisión los aciertos y los ejercicios de ese criterio |
| Destrezas sin datos | Las que son de ese criterio y de ese trimestre pero no llegan a diez respuestas válidas, para que se vea que no se han contado como suspensas |
| Practicado | Las destrezas que salen bajo ese criterio solo como «practicado» |

**H. Notas del trimestre** (una fila por criterio de su curso y trimestre)

| Campo | Qué es |
|---|---|
| Criterio y trimestre | Por ejemplo, 5.2.a del 2.º trimestre |
| Nota propuesta | Del 1 al 10, con su término (IN, SU, BI, NT o SB) y su valor con un decimal; o «sin nota», con el motivo: datos insuficientes, sin contenido en esta versión, no lo puntúa el juego u ordenador que no es del centro. Con sus avisos (apartado 7.2), entre ellos «sin día de revisión» y «falta una principal del trimestre» |
| Grado en palabras | «Todavía no», «con apoyo», «lo hace» o «lo hace con soltura», que es la franja en la que cae la nota (apartado 7.1) |
| Mucho en pareja | Sí o no (apartado 3.12) |
| Nota del maestro | La que ha puesto él, o vacío si no la ha cambiado; con el día y con la que proponía el juego ese día. Solo existe en el ordenador donde la puso |
| Copiada | El día en que la marcó como copiada a Séneca, o vacío |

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
| Porcentaje de aciertos | Con la dificultad ajustada a cada uno sale parecido para todos (en la simulación, entre el 83 % del lento y el 94 % del rápido) y se leería como una nota. La nota de verdad está en la parte H y no sale de él |
| Los ajustes de la ficha (letra grande, modo tranquilo, 90 de cada 100) y el taller recomendado a ese alumno | Dicen del niño más que una medalla, y el taller recomendado no lo puede ver nadie más que él (decisión 11); se quedan en el ordenador |
| Nombre, número de lista, grupo, centro | No están en el juego |
| Cualquier texto escrito por el niño | No existe: el juego no tiene texto libre |
| El reto con tiempo y su marca | Es voluntario y privado, y nunca cuenta para el dominio ni para la nota (decisión 13); además es lo único con reloj, y el tiempo «no se enseña nunca» |
| Lo jugado en casa | Es otra partida, en otro ordenador, y no cuenta (decisión 14). Ni siquiera llega: el informe se hace en el ordenador donde está la ficha |
| El título de calle terminada | Depende de lo construido, que el maestro no ve |
| La clave de la ficha y la de la zona | — |

### 5.3 Cuánto ocupa

Un informe de ejemplo con 25 destrezas (las 24 de la primera calle y el pedido abierto), 12 jornadas, una revisión en pantalla y otra de papel, los 16 criterios de 3.º con sus evidencias y sus notas, escrito con la lista cerrada de campos, ocupaba **25 687 bytes** como texto y **1 631** comprimido (calculado en una pasada anterior con datos inventados y un programa que no se guardó; no se ha repetido). Sin la nota eran 14 739 y 1 693. El comprimido sale tan pequeño porque los datos inventados se repiten mucho: con datos de verdad será mayor, y la cuenta de si cabe en un código QR (máximo de 2 953 bytes según el documento de privacidad) ya no se puede dar por buena. Veinticinco informes son menos de un megabyte. Es un cálculo sobre un ejemplo, no un prototipo.

### 5.4 Cuándo se puede sacar del ordenador

Sacar informes de los ordenadores para juntarlos convierte al ordenador del maestro en un registro de la clase. Según el documento de privacidad, eso pide autorización de la dirección, un ordenador del centro y borrar los archivos después. Por eso el botón «Descargar» lleva su aviso, y el borrador de aviso a la dirección que hay en los imprimibles dice expresamente que eso **no** se hará sin una autorización nueva.

---

## 6. La tabla «tipo de tarea → criterio»

### 6.1 Cómo se ha hecho y cómo se lee

- **Un tipo de tarea es una destreza del mapa** (`datos/mapa-destrezas.json`). El concepto habla de «tipos de tarea» y el mapa, de destrezas; aquí son lo mismo. Es la lectura más prudente y tiene una consecuencia que se explica en los apartados 7.3 y 7.4.
- **El criterio se pone por lo que el niño hace,** no por el vínculo oficial entre saberes y criterios, que daría absurdos (concepto, apartado 9). La etiqueta de cada destreza está en el mapa y es **(supuesto)** hasta que Pablo la revise. Estas tablas no la cambian: la leen.
- **El texto de cada criterio es el literal** del currículo oficial del repositorio de normativa (`datos/curriculo-primaria-andalucia.json`, Anexo II de la Orden de 30 de mayo de 2023). El código es el de la Orden: letra «a» para 3.º y letra «b» para 4.º.
- **Las tablas las ha escrito un programa** a partir de esos dos archivos, para que no se descuadren (comprobado, apartado 13).
- En la columna «Entra por»: T = turno de oficio, P = pedido del tablón, G = cuenta de la gestión, R = ronda, A = capa de aula. La ★ marca las destrezas de la lista de la primera calle de ese curso (`primera_calle_por_curso` del mapa): en la tabla de 3.º, las 20 de 2.º ciclo de su lista de 24 (las otras cuatro son de 1.er ciclo y no están en estas tablas); en la de 4.º, las 30 de la suya, incluidas las diez de 3.º que allí son escalón previo.
- En la columna «Clase»: «Medalla» es una destreza principal; «Práctica» se corrige sola pero no lleva medalla; «Maestro» no se corrige en pantalla. En la tabla de 4.º, «Escalón previo» es una destreza de 3.º que en 4.º solo está para quien la necesita y no sube la nota de 4.º.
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
| **2.2.a** | Obtener posibles soluciones de un problema siguiendo alguna estrategia conocida, manipulando y tanteando analogías sencillas. | Resuelve pedidos del tablón a la primera, con el resultado y su unidad; pedidos abiertos, con más de una solución. | — | 9 · 4 · 1 |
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

Las 60 destrezas del plan de 3.º, ordenadas por criterio y por trimestre, sacadas del mapa versión 2. Las 35 del plan de 4.º están en la tabla del apartado 6.5: si el maestro abre una de ellas a un grupo de 3.º, su criterio es el mismo número con la letra «a», salvo el 2.3, que en 3.º no existe.

| Tipo de tarea (destreza del mapa) | Entra por | Clase | Criterio de 3.º | Lo que hace el niño en el escalón alto | Lo que guarda el juego | Plan | Cap. |
|---|---|---|---|---|---|---|---|
| ¿Qué operación es? ★ | P | Medalla | 1.1 | Con palabras que engañan. | Medalla y recuentos | 3.º, T1 (vuelve en 4.º, T2) | 1 |
| El dato que sobra y el dato que falta | P | Práctica | 1.1 | Dos datos que sobran, uno parecido a los que valen. | Estado y recuentos | 3.º, T2 | 2 |
| Contar a saltos y colocar números en la recta | T | Práctica | 1.2 · practicado en 6.2 | Colocar un número en la recta. | Estado y recuentos | 3.º, T1 | 2 |
| Filas por columnas: el de las bandejas y los bancales ★ | T, G | Medalla | 1.2 · practicado en 6.2 | Con filas tapadas, que no se pueden contar de una en una. | Medalla y recuentos | 3.º, T1 | 1 |
| Recontar y hacer el gráfico | T, G | Medalla | 1.2 · practicado en 6.2 | Un pictograma en el que cada dibujo vale 2. | Medalla y recuentos | 3.º, T3 (vuelve en 4.º, T3) | 3 |
| Problema de dos pasos, con pregunta intermedia | P | Práctica | 2.1 y 2.2 | Ordenar los pasos y resolver. | Estado y recuentos | 3.º, T3 | 1 |
| Problema de un paso ★ | P | Medalla | 2.2 y 1.2 | Grupos iguales, sin guía y con un dato que sobra en el dibujo (cuando ya se han dado las tablas). | Medalla y recuentos | 3.º, T1 | 1 |
| Problema de repartir y de hacer grupos | P | Medalla | 2.2 y 1.2 | Con resto que hay que interpretar. | Medalla y recuentos | 3.º, T2 | 1 |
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
| Las tablas del 2, del 5 y del 10 ★ | T, R | Medalla | 5.2 · practicado en 6.2 | Al revés: de la tabla a la división. | Medalla y recuentos | 3.º, T1 | 1 |
| Juntar una cantidad con monedas ★ | T | Práctica | 5.2 | Con las menos monedas posibles. | Estado y recuentos | 3.º, T1 | 1 |
| Dar la vuelta ★ | T | Medalla | 5.2 | Con una cantidad no redonda y un billete grande. | Medalla y recuentos | 3.º, T1 (vuelve en 4.º, T1) | 1 |
| Leer el reloj y duraciones sencillas ★ | T, G | Práctica | 5.2 | Una duración que pasa de hora. | Estado y recuentos | 3.º, T1 (vuelve en 4.º, T1) | 1 |
| Las tablas del 3, del 4 y del 6 ★ | T, R | Medalla | 5.2 · practicado en 6.2 | Al revés: de la tabla a la división. | Medalla y recuentos | 3.º, T2 | 1 |
| Las tablas del 7, del 8 y del 9 | T, R | Medalla | 5.2 · practicado en 6.2 | Al revés: de la tabla a la división. | Medalla y recuentos | 3.º, T2 (vuelve en 4.º, T1) | 1 |
| El doble, el triple y la mitad | T, R | Práctica | 5.2 | La mitad de un número de tres cifras. | Estado y recuentos | 3.º, T2 | 2 |
| Multiplicar por 10, por 100 y por 1 000 | T, R | Práctica | 5.2 | Por decenas completas. | Estado y recuentos | 3.º, T2 (vuelve en 4.º, T1) | 1 |
| Multiplicar por una cifra | T, R | Medalla | 5.2 | Tres cifras por una. | Medalla y recuentos | 3.º, T2 (vuelve en 4.º, T1) | 1 |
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
| Comparar y ordenar números ★ | T, G | Práctica | 6.1 | Cuatro números con las mismas cifras cambiadas de sitio. | Estado y recuentos | 3.º, T1 (vuelve en 4.º, T1) | 1 |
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
| Sumar y restar de cabeza hasta 100 ★ | R, T | Medalla | Ninguno · practicado | Dos números de dos cifras. | Medalla y recuentos | 3.º, T1 | 1 |
| Lo que falta hasta 100 y hasta 1 000 ★ | R, G | Práctica | Ninguno · practicado | Hasta 1 000. | Estado y recuentos | 3.º, T1 | 1 |
| Sumar y restar decenas, centenas y millares completos | R | Práctica | Ninguno · practicado | Millares y centenas. | Estado y recuentos | 3.º, T1 | 1 |
| Suma con llevadas hasta 999 ★ | R | Práctica | Ninguno · practicado | Tres sumandos. | Estado y recuentos | 3.º, T1 | 1 |
| Resta con llevadas hasta 999 ★ | R, T | Medalla | Ninguno · practicado | Con un cero en el número de arriba. | Medalla y recuentos | 3.º, T1 | 1 |

### 6.4 Cuarto: los 17 criterios

Los 16 criterios de 3.º cambian de texto en 4.º (comprobado: los 16 tienen un texto distinto) y aparece el 2.3. En la última columna, «en el plan de este curso» cuenta las destrezas del plan de 4.º y las de 3.º que el plan repite en 4.º.

| Criterio | Texto literal de la Orden | Lo que hace el niño en el juego y sirve de evidencia | Lo que queda para el maestro | Tipos de tarea que se corrigen solos: en todo el mapa · en el plan de este curso · en la primera calle |
|---|---|---|---|---|
| **1.1.b** | Reconocer e Interpretar, de forma verbal o gráfica, problemas de la vida cotidiana, comprendiendo las preguntas planteadas a través de diferentes estrategias o herramientas, incluidas las tecnológicas, e interpretar mensajes verbales, escritos o visuales. | Decide qué operación resuelve un pedido sin calcularla («¿Qué operación es?») y señala el dato que sobra o el que falta. | — | 2 · 1 · 1 |
| **1.2.b** | Producir representaciones matemáticas, con recursos manipulativos y a través de esquemas o diagramas, que ayuden en la resolución de una situación problematizada, individualmente y cooperando entre iguales. | Lo mismo que en 3.º. Montar las barras uno mismo, que es lo que pide «producir», llega más adelante: no está en la primera calle. | Los esquemas propios del cuaderno. | 8 · 3 · 2 |
| **2.1.b** | Comparar y emplear diferentes estrategias para resolver un problema de forma pautada, implicándose en la resolución y tomando decisiones. | Ordena los pasos de un problema de dos pasos y elige entre dos planes. | La comparación de estrategias en la puesta en común. | 2 · 1 · 1 |
| **2.2.b** | Obtener posibles soluciones de un problema siguiendo alguna estrategia conocida, manipulando, tanteando y realizando analogías. | Resuelve pedidos del tablón a la primera, con el resultado y su unidad; pedidos abiertos, con más de una solución. | — | 9 · 5 · 3 |
| **2.3.b** | Demostrar y describir la corrección matemática de las soluciones de un problema y su coherencia en el contexto planteado, argumentando la respuesta. | «¿Cuela?» dando el número corregido; completa la prueba de una resta o de una división; comprueba con la calculadora. | Argumentar la respuesta: el juego solo ve el número. | 3 · 3 · 2 |
| **3.1.b** | Realizar y analizar conjeturas matemáticas sencillas investigando patrones, propiedades y relaciones de forma pautada, explorando fenómenos, ordenando ideas con sentido y argumentando conclusiones. | Predice en una serie, en la tómbola y a partir de un gráfico. | Argumentar; la rutina «siempre, a veces o nunca». | 4 · 2 · 0 |
| **3.2.b** | Dar ejemplos de problemas sobre situaciones cotidianas que se resuelven matemáticamente, planteando preguntas y comenzando a argumentar sobre las conclusiones. | Monta un pedido con piezas de enunciado. | Plantear preguntas y sacar conclusiones; el texto libre de la tarjeta. | 1 · 1 · 0 |
| **4.1.b** | Automatizar situaciones sencillas de la vida cotidiana que se realicen paso a paso o sigan una rutina, utilizando de forma pautada principios básicos del pensamiento computacional, realizando procesos simples en formato digital y definiendo la actividad o rutina. | Ordena flechas, programa y corrige programas. | — | 2 · 1 · 0 |
| **4.2.b** | Emplear herramientas tecnológicas adecuadas en el proceso de resolución de problemas. | Usa la calculadora de Reme para comprobar un papel. | — | 2 · 2 · 1 |
| **5.1.b** | Realizar conexiones entre los diferentes elementos matemáticos, aplicando conocimientos y experiencias propias, resolviendo situaciones matemáticas en su contexto cotidiano. | Une medida, geometría y cálculo: vallas, listones, estimaciones, simetrías y cenefas. | El dibujo con regla y escuadra, en papel. | 13 · 6 · 0 |
| **5.2.b** | Identificar e interpretar situaciones en contextos diversos, reconociendo las conexiones entre las matemáticas y la vida cotidiana, interpretando la información gráfica de diferentes medios y su interrelación con situaciones contextuales. | Hace el trabajo de un oficio: dinero, tiempo, medida, tablas en el mostrador y leer un gráfico para decidir. | — | 30 · 17 · 9 |
| **6.1.b** | Reconocer el lenguaje matemático sencillo e identificar y comprender mensajes presentes en la vida cotidiana en diferentes formatos, adquiriendo vocabulario específico básico, utilizando dicho lenguaje para expresar ideas matemáticas elementales de forma oral y escrita. | Lee y escribe números, fracciones, ordinales, signos y series, y reconoce figuras, líneas y cuerpos por su nombre. | Expresar ideas de palabra y por escrito con sus propias frases. | 15 · 9 · 4 |
| **6.2.b** | Analizar y explicar, de forma verbal o gráfica, ideas y procesos matemáticos sencillos, los pasos seguidos en la resolución de un problema o los resultados matemáticos, empleando el lenguaje verbal y gráfico a través de medios tradicionales o digitales. | Nada puntuable. Aquí se informan como «practicado» las tablas, los números y los gráficos. | El cuaderno y la puesta en común. | 0 · 0 · 0 |
| **7.1.b** | Reconocer e identificar las emociones propias al abordar nuevos retos matemáticos, pidiendo ayuda solo cuando sea necesario y desarrollando así la autoconfianza, la perseverancia y el control de sus emociones. | Solo indicadores: si la ayuda se pidió después de intentarlo y cuántas veces se usó «Esto aún no lo hemos dado». | Rúbrica de una línea. | 0 · 0 · 0 |
| **7.2.b** | Expresar y mostrar actitudes positivas y colaborativas ante nuevos retos matemáticos tales como el esfuerzo y la flexibilidad, valorando el error como una oportunidad de aprendizaje, superando la frustración y desarrollando una actitud participativa. | Solo indicadores: revanchas hechas, huesos superados y reintentos. | Rúbrica de una línea y sello. | 0 · 0 · 0 |
| **8.1.b** | Participar y colaborar activa y respetuosamente en el trabajo en equipo, comunicándose adecuadamente, respetando la diversidad del grupo y estableciendo relaciones saludables basadas en la igualdad y la resolución pacífica de conflictos, afianzando la autoconfianza para participar en situaciones de convivencia coeducativa. | Nada. | El problema del día por equipos; las tarjetas «las matemáticas de cada oficio». | 0 · 0 · 0 |
| **8.2.b** | Participar en el reparto de tareas, asumiendo y respetando las responsabilidades individuales asignadas y empleando estrategias sencillas de trabajo en equipo dirigidas a la consecución de objetivos compartidos, desarrollando destrezas de escucha activa y una comunicación efectiva. | Nada. El saber F.2.7 se informa aquí. | El problema del día por equipos y la patrulla del agua. | 0 · 0 · 0 |

### 6.5 Cuarto: cada tipo de tarea con su criterio

Las 95 destrezas del ciclo, porque un grupo de 4.º que empieza de cero juega la misma calle con cuentas de 4.º. La columna «Clase» dice el papel que tiene cada una **en 4.º**: las de 3.º que vuelven en 4.º en su escalón alto conservan su clase, y las demás son «Escalón previo». Tres destrezas cambian de criterio respecto a 3.º (comprobado): «¿Cuela? Revisar una cuenta» y «La calculadora» añaden el 2.3, y «Comprobar una división», que en 3.º no da evidencia de nada, da evidencia del 2.3.

| Tipo de tarea (destreza del mapa) | Entra por | Clase | Criterio de 4.º | Lo que hace el niño en el escalón alto | Lo que guarda el juego | Plan | Cap. |
|---|---|---|---|---|---|---|---|
| ¿Qué operación es? ★ | P | Medalla | 1.1 | Con palabras que engañan. | Medalla y recuentos | 3.º, T1 (vuelve en 4.º, T2) | 1 |
| El dato que sobra y el dato que falta | P | Escalón previo | 1.1 | Dos datos que sobran, uno parecido a los que valen. | Estado y recuentos | 3.º, T2 (en 4.º, escalón previo) | 2 |
| Contar a saltos y colocar números en la recta | T | Escalón previo | 1.2 · practicado en 6.2 | Colocar un número en la recta. | Estado y recuentos | 3.º, T1 (en 4.º, escalón previo) | 2 |
| Filas por columnas: el de las bandejas y los bancales ★ | T, G | Escalón previo | 1.2 · practicado en 6.2 | Con filas tapadas, que no se pueden contar de una en una. | Medalla y recuentos | 3.º, T1 (en 4.º, escalón previo) | 1 |
| Recontar y hacer el gráfico | T, G | Medalla | 1.2 · practicado en 6.2 | Un pictograma en el que cada dibujo vale 2. | Medalla y recuentos | 3.º, T3 (vuelve en 4.º, T3) | 3 |
| Problema de dos pasos, con pregunta intermedia ★ | P | Escalón previo | 2.1 y 2.2 | Ordenar los pasos y resolver. | Estado y recuentos | 3.º, T3 (en 4.º, escalón previo) | 1 |
| Problema de dos pasos, sin ayuda ★ | P | Medalla | 2.1 y 2.2 | Multiplicar y después juntar o quitar, o con los datos en otro orden que el de la cuenta. | Medalla y recuentos | 4.º, T1 | 1 |
| Problema de un paso ★ | P | Escalón previo | 2.2 y 1.2 | Grupos iguales, sin guía y con un dato que sobra en el dibujo (cuando ya se han dado las tablas). | Medalla y recuentos | 3.º, T1 (en 4.º, escalón previo) | 1 |
| Problema de repartir y de hacer grupos ★ | P | Escalón previo | 2.2 y 1.2 | Con resto que hay que interpretar. | Medalla y recuentos | 3.º, T2 (en 4.º, escalón previo) | 1 |
| Pedido abierto: vale más de una solución | P | Escalón previo | 2.2 | Con medidas. | Estado y recuentos | 3.º, T2 (en 4.º, escalón previo) | 1 |
| Estimar antes de calcular ★ | T, P | Práctica | 2.2 | Estimar un tique de tres líneas. | Estado y recuentos | 4.º, T1 | 1 |
| Problema con el dato escondido ★ | P | Medalla | 2.2 y 1.2 | Con palabras que engañan («más», «menos», «total»). | Medalla y recuentos | 4.º, T2 | 1 |
| Problemas de el doble, el triple y la mitad | P | Práctica | 2.2 | Al revés: se sabe el triple. | Estado y recuentos | 4.º, T2 | 3 |
| ¿Cuántas combinaciones salen? | P, T | Práctica | 2.2 | Al revés. | Estado y recuentos | 4.º, T2 | 4 |
| ¿Cuela? Revisar una cuenta ★ | G, T | Práctica | 2.3 y 4.2 | Una oferta de don Próspero Tachón. | Estado y recuentos | 3.º, T2 (vuelve en 4.º, T1) | 1 |
| Comprobar una división ★ | G, R | Práctica | 2.3 | Encontrar el error de otro y corregirlo. | Estado y recuentos | 4.º, T2 | 1 |
| Siempre, a veces o nunca | A | Maestro | 3.1 | Una frase que no se cumple nunca, con su explicación. | La frase de la rutina de pizarra. No guarda nada. | 3.º, T1 (vuelve en 4.º, T3) | 1 |
| Seguro, posible o imposible: la tómbola | T | Escalón previo | 3.1 | Preparar un bombo que cumpla una condición. | Medalla y recuentos | 3.º, T3 (en 4.º, escalón previo) | 2 |
| Comparar dos gráficos y sacar conclusiones | T | Medalla | 3.1 y 5.2 · practicado en 6.2 | Predecir el dato siguiente. | Medalla y recuentos | 4.º, T3 | 5 |
| ¿Qué es más probable? | T | Práctica | 3.1 | Dos bombos con distinto número de bolas, y comprobarlo con tiradas. | Estado y recuentos | 4.º, T3 | 2 |
| Investigaciones abiertas del Observatorio | A | Maestro | 3.1 y 3.2 | Hacer una conjetura con datos y comprobarla. | Nada todavía: es una idea aplazada. | 4.º, T3 | 6 |
| Redactar un pedido para el tablón | P, A | Práctica | 3.2 | Montar un problema de dividir y decir de qué clase es. | Estado y recuentos | 3.º, T3 (vuelve en 4.º, T3) | 3 |
| Órdenes con flechas: el circuito | T | Escalón previo | 4.1 | Órdenes dadas desde el personaje, con giros. | Medalla y recuentos | 3.º, T3 (en 4.º, escalón previo) | 3 |
| Programar y corregir programas | T | Medalla | 4.1 | Seguir los pasos de un truco de magia. | Medalla y recuentos | 4.º, T3 | 4 |
| La calculadora: para comprobar y para explorar | T, G | Práctica | 4.2 y 2.3 | Corregir un tique largo. | Estado y recuentos | 4.º, T1 | 4 |
| Vallar el huerto: el borde en la cuadrícula ★ | G | Escalón previo | 5.1 | Pedir la valla por rollos. | Estado y recuentos | 3.º, T2 (en 4.º, escalón previo) | 1 |
| ¿Esa medida puede ser? | T, G | Escalón previo | 5.1 | Comparar la estimación con la medida. | Estado y recuentos | 3.º, T3 (en 4.º, escalón previo) | 3 |
| Medir a pasos y con cuadrícula | T | Escalón previo | 5.1 | La misma medida con una unidad más pequeña. | Estado y recuentos | 3.º, T3 (en 4.º, escalón previo) | 3 |
| El precio por kilo | T | Escalón previo | 5.1 | Un cuarto de kilo. | Estado y recuentos | 3.º, T3 (en 4.º, escalón previo) | 2 |
| Estimar largos, pesos y capacidades | T | Escalón previo | 5.1 | Estimar con un referente a la vista. | Estado y recuentos | 3.º, T3 (en 4.º, escalón previo) | 2 |
| El perímetro: el borde de una figura | T | Práctica | 5.1 | Hallar un lado sabiendo el borde. | Estado y recuentos | 3.º, T3 (vuelve en 4.º, T3) | 3 |
| Simetría: la otra mitad del azulejo | T | Escalón previo | 5.1 | Predecir dónde cae un punto. | Medalla y recuentos | 3.º, T3 (en 4.º, escalón previo) | 3 |
| Cenefas: repetir y trasladar | T | Escalón previo | 5.1 | Predecir un azulejo lejano. | Estado y recuentos | 3.º, T3 (en 4.º, escalón previo) | 3 |
| De kilómetros a metros y de metros a centímetros | T | Medalla | 5.1 | Con dos unidades a la vez. | Medalla y recuentos | 4.º, T3 | 3 |
| De kilos a gramos y de litros a mililitros | T | Práctica | 5.1 | Cambiar de unidad para poder restar. | Estado y recuentos | 4.º, T3 | 2 |
| Comparar y ordenar medidas | T | Práctica | 5.1 | Tres medidas en unidades distintas. | Estado y recuentos | 4.º, T3 | 3 |
| Cortar listones a medida | T | Práctica | 5.1 | Cambiando antes de unidad. | Estado y recuentos | 4.º, T3 | 3 |
| Armar figuras con piezas | T | Práctica | 5.1 | Construir una figura que cumpla una condición. | Estado y recuentos | 4.º, T3 | 3 |
| Dibujar figuras con regla y escuadra, en papel | A | Maestro | 5.1 | Partir una figura en otras. | La hoja impresa. No guarda nada. | 4.º, T3 | 3 |
| ¿Me llega? | G, T | Escalón previo | 5.2 | Un presupuesto en tabla, con tres líneas. | Estado y recuentos | 3.º, T1 (en 4.º, escalón previo) | 1 |
| Las tablas del 2, del 5 y del 10 ★ | T, R | Escalón previo | 5.2 · practicado en 6.2 | Al revés: de la tabla a la división. | Medalla y recuentos | 3.º, T1 (en 4.º, escalón previo) | 1 |
| Juntar una cantidad con monedas | T | Escalón previo | 5.2 | Con las menos monedas posibles. | Estado y recuentos | 3.º, T1 (en 4.º, escalón previo) | 1 |
| Dar la vuelta ★ | T | Medalla | 5.2 | Con una cantidad no redonda y un billete grande. | Medalla y recuentos | 3.º, T1 (vuelve en 4.º, T1) | 1 |
| Leer el reloj y duraciones sencillas ★ | T, G | Práctica | 5.2 | Una duración que pasa de hora. | Estado y recuentos | 3.º, T1 (vuelve en 4.º, T1) | 1 |
| Las tablas del 3, del 4 y del 6 ★ | T, R | Escalón previo | 5.2 · practicado en 6.2 | Al revés: de la tabla a la división. | Medalla y recuentos | 3.º, T2 (en 4.º, escalón previo) | 1 |
| Las tablas del 7, del 8 y del 9 ★ | T, R | Medalla | 5.2 · practicado en 6.2 | Al revés: de la tabla a la división. | Medalla y recuentos | 3.º, T2 (vuelve en 4.º, T1) | 1 |
| El doble, el triple y la mitad | T, R | Escalón previo | 5.2 | La mitad de un número de tres cifras. | Estado y recuentos | 3.º, T2 (en 4.º, escalón previo) | 2 |
| Multiplicar por 10, por 100 y por 1 000 ★ | T, R | Práctica | 5.2 | Por decenas completas. | Estado y recuentos | 3.º, T2 (vuelve en 4.º, T1) | 1 |
| Multiplicar por una cifra ★ | T, R | Medalla | 5.2 | Tres cifras por una. | Medalla y recuentos | 3.º, T2 (vuelve en 4.º, T1) | 1 |
| Repartir en cajas y bolsas, con lo que sobra ★ | T, G | Escalón previo | 5.2 y 1.2 | Cuántas hacen falta para que nadie se quede sin nada. | Medalla y recuentos | 3.º, T2 (en 4.º, escalón previo) | 1 |
| Leer un gráfico de barras | G | Práctica | 5.2 · practicado en 6.2 | Usar el gráfico para decidir. | Estado y recuentos | 3.º, T2 (vuelve en 4.º, T3) | 1 |
| Hacer la cuenta de un tique | T | Escalón previo | 5.2 | Varias unidades de lo mismo y otra cosa. | Estado y recuentos | 3.º, T3 (en 4.º, escalón previo) | 2 |
| ¿Qué se mide y con qué? | T | Escalón previo | 5.2 | Lo que se mide cuando no es un largo ni un peso. | Estado y recuentos | 3.º, T3 (en 4.º, escalón previo) | 3 |
| Medir con la regla y con la cinta | T | Escalón previo | 5.2 | Cuando el objeto no empieza en el cero. | Medalla y recuentos | 3.º, T3 (en 4.º, escalón previo) | 3 |
| Pesar en la balanza: kilos y gramos | T | Escalón previo | 5.2 | Lo que falta hasta el kilo. | Medalla y recuentos | 3.º, T3 (en 4.º, escalón previo) | 2 |
| Litros y mililitros: la jarra | T | Escalón previo | 5.2 | Pasar de un litro. | Estado y recuentos | 3.º, T3 (en 4.º, escalón previo) | 2 |
| El calendario: días, semanas y meses | T, G | Escalón previo | 5.2 | Semanas y días sueltos. | Estado y recuentos | 3.º, T3 (en 4.º, escalón previo) | 2 |
| Leer tablas y pictogramas | G, T | Escalón previo | 5.2 · practicado en 6.2 | Comparar dos filas del pictograma. | Estado y recuentos | 3.º, T3 (en 4.º, escalón previo) | 2 |
| Redondear a la decena, a la centena y al millar ★ | T | Práctica | 5.2 | Al millar. | Estado y recuentos | 4.º, T1 | 1 |
| Sumas y restas con números de cuatro cifras ★ | T, R | Medalla | 5.2 | Resta con ceros. | Medalla y recuentos | 4.º, T1 | 1 |
| Multiplicar por dos cifras ★ | T, R | Medalla | 5.2 | Tres cifras por dos cifras, sin pasar de 9 999. | Medalla y recuentos | 4.º, T1 | 1 |
| Ingresos, gastos y ahorro: la hucha del cole | T | Medalla | 5.2 | Con euros y céntimos. | Medalla y recuentos | 4.º, T1 | 2 |
| Dividir entre una cifra ★ | T, R | Medalla | 5.2 | Con un cero en el cociente. | Medalla y recuentos | 4.º, T2 | 1 |
| La mitad, un tercio y un cuarto de una cantidad | T | Práctica | 5.2 | Tres cuartos. | Estado y recuentos | 4.º, T2 | 2 |
| ¿Qué oferta conviene? | T | Práctica | 5.2 | Dos ofertas distintas. | Estado y recuentos | 4.º, T3 | 4 |
| Horarios: cuánto dura y a qué hora llega | T | Medalla | 5.2 | Una duración que pasa de hora. | Medalla y recuentos | 4.º, T3 | 4 |
| Seguir un itinerario en el plano | T | Medalla | 5.2 | Elegir el camino más corto. | Medalla y recuentos | 4.º, T3 | 4 |
| La moda: lo que más se repite | T, G | Práctica | 5.2 · practicado en 6.2 | Cambiar la moda. | Estado y recuentos | 4.º, T3 | 3 |
| Leer y descomponer números hasta 9 999 (el del camión) ★ | T | Medalla | 6.1 y 1.2 · practicado en 6.2 | Descomponer de otra manera, sin dibujo que deje contar. | Medalla y recuentos | 3.º, T1 (vuelve en 4.º, T1) | 1 |
| Comparar y ordenar números ★ | T, G | Práctica | 6.1 | Cuatro números con las mismas cifras cambiadas de sitio. | Estado y recuentos | 3.º, T1 (vuelve en 4.º, T1) | 1 |
| El turno: los números ordinales | T | Escalón previo | 6.1 | Hallar tu número. | Estado y recuentos | 3.º, T2 (en 4.º, escalón previo) | 2 |
| Medios y cuartos | T | Escalón previo | 6.1 | Medios y cuartos de kilo, en gramos. | Medalla y recuentos | 3.º, T2 (en 4.º, escalón previo) | 2 |
| Series: ¿qué viene después? | T, G | Escalón previo | 6.1 y 3.1 | Predecir un término lejano en una serie de formas. | Estado y recuentos | 3.º, T2 (en 4.º, escalón previo) | 2 |
| Igualdad con hueco ★ | R, T | Práctica | 6.1 | Con el hueco al otro lado del signo igual. | Estado y recuentos | 3.º, T2 (vuelve en 4.º, T2) | 1 |
| Figuras planas: lados y vértices | T | Escalón previo | 6.1 | Encontrar el intruso. | Medalla y recuentos | 3.º, T3 (en 4.º, escalón previo) | 3 |
| Líneas paralelas, perpendiculares y oblicuas | T | Escalón previo | 6.1 | En el plano, con derecha e izquierda. | Estado y recuentos | 3.º, T3 (en 4.º, escalón previo) | 3 |
| Cajas y botes: caras, aristas y vértices | T | Escalón previo | 6.1 | Contar cubos, también los que no se ven. | Estado y recuentos | 3.º, T3 (en 4.º, escalón previo) | 3 |
| Leer números romanos hasta el XII ★ | T | Práctica | 6.1 | Una letra pequeña delante, que se resta. | Estado y recuentos | 4.º, T1 | 1 |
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
| Sumar y restar de cabeza hasta 100 | R, T | Escalón previo | Ninguno · practicado | Dos números de dos cifras. | Medalla y recuentos | 3.º, T1 (en 4.º, escalón previo) | 1 |
| Lo que falta hasta 100 y hasta 1 000 | R, G | Escalón previo | Ninguno · practicado | Hasta 1 000. | Estado y recuentos | 3.º, T1 (en 4.º, escalón previo) | 1 |
| Sumar y restar decenas, centenas y millares completos ★ | R | Escalón previo | Ninguno · practicado | Millares y centenas. | Estado y recuentos | 3.º, T1 (en 4.º, escalón previo) | 1 |
| Suma con llevadas hasta 999 | R | Escalón previo | Ninguno · practicado | Tres sumandos. | Estado y recuentos | 3.º, T1 (en 4.º, escalón previo) | 1 |
| Resta con llevadas hasta 999 ★ | R, T | Escalón previo | Ninguno · practicado | Con un cero en el número de arriba. | Medalla y recuentos | 3.º, T1 (en 4.º, escalón previo) | 1 |
| Sumar y restar 9, 11, 19 y 99 de cabeza ★ | R | Práctica | Ninguno · practicado | Sumar o restar 99. | Estado y recuentos | 4.º, T1 | 1 |

### 6.6 Lo que estas tablas dejan a la vista

1. **Cinco criterios no tienen ningún tipo de tarea que se corrija solo,** ni en 3.º ni en 4.º: 6.2, 7.1, 7.2, 8.1 y 8.2 (comprobado). El juego no los puntúa. Para ellos están las rutinas de pizarra, los papeles de equipo y la hoja de observación de los imprimibles.
2. **El 5.2 lo recibe casi todo:** 30 tipos de tarea. Es la consecuencia de leer «los turnos de oficio» en sentido amplio, y ya está avisado en el documento 02.
3. **Con la primera calle, la evidencia es estrecha** (comprobado, con la lista de cada curso). En 3.º, tres criterios tienen dos o más tipos de tarea en ella: 1.2, 5.2 y 6.1; cuatro tienen uno solo: 1.1, 2.2, 4.2 y 5.1. En 4.º, cinco tienen dos o más: 1.2, 2.2, 2.3, 5.2 y 6.1; tres tienen uno solo: 1.1, 2.1 y 4.2. Los demás no tienen ninguno hasta otras calles. El apartado 7.3 dice qué supone para la nota.
4. **En 3.º, el 2.2 de la primera calle tiene una segunda destreza en el pedido abierto,** que llega con la calle aunque el mapa lo deje fuera de la lista, y que solo le sale a quien ya tiene plata en las destrezas base. Para el resto de la clase, el 2.2 cuelga de un único tipo de tarea.

---

## 7. La nota automática

Pablo quiere una nota automática (decisión 10 del 29-11-2026). Lo que sigue la define entera: de dónde sale, la regla, qué da en tres alumnos inventados y en los alumnos robot, cómo la ve y la corrige el maestro y cómo se copia a Séneca.

**La regla es la del concepto** (apartado 9, punto 3), que es la fuente de verdad y la que calcula el motor por defecto (`dominio/motor.js`, parámetro `notaRegla: 'concepto'`). El motor trae además otra regla, programada y apagada, que pesa también las destrezas de práctica y junta la revisión destreza a destreza. No se usa mientras Pablo no la elija: está en el apartado 7.6, comparada con la del concepto, y es la primera pregunta del apartado 15.

**Qué es, en una frase.** Por cada criterio de su curso y por cada trimestre, el juego propone una nota entera del 1 al 10 con su término, o dice «sin nota» y por qué; el maestro la ve, la cambia si quiere y la copia él a mano en Séneca.

**La escala es la oficial** (comprobado en el texto del BOJA núm. 104, de 2 de junio de 2023, que está en el repositorio de normativa): la Orden de 30 de mayo de 2023 dice en su artículo 12.5 que los resultados se expresan como «Insuficiente (IN), para las calificaciones negativas y Suficiente (SU), Bien (BI), Notable (NT) o Sobresaliente (SB)», y en el 12.6, que el boletín lleva «Insuficiente (IN): 1, 2, 3 o 4. Suficiente (SU): 5. Bien (BI): 6. Notable (NT): 7 u 8. Sobresaliente (SB): 9 o 10». El artículo 10.5 añade que los criterios «tendrán el mismo valor»: por eso la nota se da criterio a criterio y el juego no pesa unos criterios más que otros; la media del área la hace Séneca.

### 7.1 Por qué no sale del porcentaje, y de qué sale

El motor busca que cada niño acierte unas 85 de cada 100, subiéndole la dificultad al que acierta. Por eso el porcentaje de aciertos sale parecido para todos: en la simulación del documento 04 (apartado 3.3), el acierto a la primera de los alumnos robot va del 84 al 94 %. Convertido en nota daría un 8 o un 9 a casi todos: no distingue a nadie.

Lo que sí distingue es **hasta dónde ha llegado cada uno**: qué medalla tiene en cada destreza principal de su curso, en su estado real, y si la ha demostrado en días distintos. Y lo que distingue sin ninguna duda es **el día de revisión**: los mismos ejercicios, con la misma dificultad, para todos.

La nota sale de esas dos cosas y de nada más. Los cuatro grados en palabras son franjas de la misma escala:

| Nota | Término | Grado en palabras | Qué suele haber detrás |
|---|---|---|---|
| 1 y 2 | IN | Todavía no | Destrezas sin bronce o atascadas, y una revisión floja |
| 3, 4 y 5 | IN o SU | Con apoyo | Bronce: las está aprendiendo, con apoyos |
| 6, 7 y 8 | BI o NT | Lo hace | Plata: le salen sin apoyos y mezcladas con otras; algún oro |
| 9 y 10 | SB | Lo hace con soltura | Oro y diamante: demostradas en días distintos y confirmadas después |

### 7.2 La regla, paso a paso

La regla es de Pablo y del concepto; todos sus números son **(supuesto)** y hay que calibrarlos con el piloto: los puntos de cada medalla, los pesos, las diez respuestas, las dos destrezas y los cinco ejercicios de revisión.

**Paso 0. Cuándo no hay nota en ningún criterio.**

- Si el ordenador no está marcado como «del centro» (apartado 3.2): lo de casa no cuenta (decisión 14).
- Si el maestro ha apagado la nota en el montaje.
- Si la ficha es una ficha de visita del modo de parejas (apartado 10.1): no cuenta para el perfil del niño, como dice el concepto (apartado 11.1).

Si más de la mitad de las respuestas de la ficha son de destrezas de 1.er ciclo, la nota se calcula igual, solo con lo de 2.º ciclo, y la pantalla avisa: «Ha trabajado sobre todo destrezas de 1.er ciclo». Lo de 1.er ciclo no entra nunca en la cuenta, así que no sube la nota de 2.º ciclo; y con una adaptación curricular significativa la nota orienta, pero la pone el maestro (concepto, apartado 9).

**Paso 1. Qué destrezas son de un criterio.** Las del mapa (`datos/mapa-destrezas.json`) que cumplen todo esto:

- dan evidencia de ese criterio en el curso de la ficha (el campo `criterios` del mapa, para «3» o para «4»);
- son de 2.º ciclo y se corrigen solas (tipo «principal» o «práctica»);
- son **del plan de su curso** y de este trimestre o de uno anterior. Para 3.º, las que el mapa pone en 3.º. Para 4.º, las que pone en 4.º y las de 3.º que vuelven en 4.º en su escalón alto (campo `en_cuarto` con papel «principal» o «práctica»), desde el trimestre en que vuelven.

No entran: lo de 1.er ciclo; en 4.º, lo de 3.º que solo es escalón previo (`en_cuarto: previa`); lo de otro curso (una destreza de 4.º que el maestro haya abierto a un 3.º se ve en el informe, pero no cambia la nota); lo de un trimestre posterior, aunque se haya entrenado; las que solo salen como «practicado» bajo el 6.2; y las de cálculo de la ronda que el mapa no liga a ningún criterio. Las que el niño tiene **apartadas** con «Esto aún no lo hemos dado» sí entran, con su estado real, como cualquier otra: si quedaran fuera, apartar lo que peor se lleva subiría la nota (documento 04, apartado 4.8). La pantalla lo avisa.

**Paso 2. Si hay datos bastantes para «lo dominado».** Hacen falta **dos destrezas o más** del criterio (principales o de práctica) con **diez respuestas válidas** cada una, o con «bajada del motor», y que **al menos una sea principal**. La bajada del motor es que esa destreza no salía y el motor ha tenido que trabajar las anteriores; el motor la lee como atasco (documento 04, apartado 4.8). Una destreza con menos de diez respuestas y sin atasco no cuenta: no es un suspenso, es que no hay datos.

**Paso 3. Los puntos de cada principal.** Solo las principales suman puntos, por su medalla en su estado real:

| Medalla | Puntos |
|---|---|
| Todavía sin bronce (también la bajada del motor) | 2 |
| Bronce | 4 |
| Plata | 6 |
| Oro | 8 |
| Diamante | 10 |

La medalla que está «por sacarle brillo» vale como la anterior. Las destrezas de práctica no tienen medalla: sirven para el paso 2 y entran en la nota por los días de revisión.

**Paso 4. El peso de cada principal.** Las principales **del trimestre** pesan **2**; las de trimestres anteriores del mismo curso, **1**. Lo dominado es la media con esos pesos:

> **Lo dominado = (suma de peso × puntos) ÷ (suma de pesos)**, con las principales que tienen datos.

**Paso 5. El día de revisión.** Si en ese trimestre el niño ha hecho uno o más días de revisión (en pantalla, o en papel y apuntados por el maestro, apartado 3.12) con **al menos cinco ejercicios** de destrezas de ese criterio:

> **Revisión = 10 × aciertos ÷ ejercicios**, con todos los ejercicios de ese criterio. Aquí el porcentaje sí sirve, porque la dificultad es la misma para todos.

Con menos de cinco ejercicios del criterio, la revisión no entra en ese criterio y la pantalla lo avisa.

**Paso 6. La nota del criterio.**

- Con lo dominado y con revisión: **mitad y mitad.**
- Solo con lo dominado: lo dominado, con el aviso «sin día de revisión».
- Solo con revisión: la revisión, con el aviso «solo del día de revisión». Es lo que pasa en los criterios que la primera calle trae con una sola destreza (apartado 7.3).
- Sin ninguna de las dos: **«sin nota: datos insuficientes».**

Se redondea al entero más cercano (los medios, hacia arriba), queda entre 1 y 10, y al lado van su término (IN, SU, BI, NT o SB) y su grado en palabras.

**Paso 7. Los criterios que nunca tienen nota del juego.** El 6.2, el 7.1, el 7.2, el 8.1 y el 8.2 (apartado 6.6): la pantalla dice «La pones tú». Y los criterios sin ninguna destreza programada en la versión instalada dicen «Sin nota: el juego aún no tiene contenido para este criterio».

**Lo que no entra nunca en la cuenta:** el porcentaje de aciertos; el tiempo de cada respuesta; ladrillos, chispas, estrellas, lo construido y el título de la calle; lo jugado en casa; el reto con tiempo, que no escribe en el perfil; lo corregido o resuelto con ayuda, que no mueve la medalla; lo de 1.er ciclo y, en 4.º, lo de 3.º que es escalón previo; lo de una ficha de visita; y las rutinas de pizarra. Las respuestas en pareja de la ficha propia sí entran, pero se avisa (apartado 3.12).

**Dos efectos de la regla que conviene conocer.**

- **La rapidez.** En las tablas y el cálculo de cabeza, el oro pide respuesta ágil (documento 04, apartado 3.4). Con esta regla, el niño que se sabe las tablas pero va despacio se queda en plata (6 puntos) en vez de oro (8). Para él está el «modo tranquilo» de la hoja de ajustes (3.5): con él marcado, el oro pide exactitud en tres días distintos y no rapidez.
- **La plata por debajo del escalón alto.** La plata se puede ganar en el escalón 2 y vale 6, más que un bronce en el escalón 3, el del currículo (4). Es la regla del concepto, que da los puntos por medalla. El oro sí exige el escalón alto. Se avisa a Pablo (apartado 14).

**Avisos que da la pantalla junto a cada nota:** «sin día de revisión»; «solo del día de revisión»; «revisión con menos de cinco ejercicios»; «mucho en pareja» (más de la mitad de las respuestas que la sostienen se dieron en pareja); «con destrezas apartadas»; «trabaja sobre todo 1.er ciclo»; y **«falta una principal del trimestre»**, que nombra cada principal de este trimestre y de ese criterio que todavía no llega a diez respuestas («Falta: repartir en cajas, 5 respuestas»). Este último es de la pantalla: el motor ya da el estado y las respuestas de cada destreza (`informe`), y la pantalla lo cruza con el mapa. Existe porque, sin día de revisión, la nota del que va despacio se apoya solo en lo que ha trabajado mucho y puede salir más alta que la de quien domina más (apartado 7.4).

### 7.3 Qué destrezas cuentan en cada curso y trimestre

Contado con un programa sobre el mapa de destrezas versión 2 (del 29-11-2026), con la regla del paso 1 y las dos listas de la primera calle (`primera_calle_por_curso`, una para 3.º y otra para 4.º) (comprobado). «Principales del trimestre» son las que pesan 2. Las cifras de cada criterio son cuántas destrezas pueden entrar en su nota (principales y de práctica), en todo el mapa y solo con la lista de la primera calle de ese curso.

| Curso y trimestre | Principales del trimestre | Destrezas por criterio, en todo el mapa | Solo con la primera calle de ese curso |
|---|---|---|---|
| 3.º, 1.º | 8 | 1.1: 1 · 1.2: 4 · 2.2: 1 · 5.2: 5 · 6.1: 2 | 1.1: 1 · 1.2: 3 · 2.2: 1 · 5.2: 5 · 6.1: 2 |
| 3.º, 2.º | 6 | 1.1: 2 · 1.2: 6 · 2.2: 3 · 3.1: 1 · 4.2: 1 · 5.1: 1 · 5.2: 12 · 6.1: 6 | 1.1: 1 · 1.2: 4 · 2.2: 1 · 4.2: 1 · 5.1: 1 · 5.2: 8 · 6.1: 3 |
| 3.º, 3.º | 7 | 1.1: 2 · 1.2: 7 · 2.1: 1 · 2.2: 4 · 3.1: 2 · 3.2: 1 · 4.1: 1 · 4.2: 1 · 5.1: 8 · 5.2: 19 · 6.1: 9 | Igual que en el 2.º trimestre |
| 4.º, 1.º | 8 (4 propias y 4 que vuelven de 3.º) | 1.2: 1 · 2.1: 1 · 2.2: 2 · 2.3: 2 · 4.2: 2 · 5.2: 9 · 6.1: 4 | 1.2: 1 · 2.1: 1 · 2.2: 2 · 2.3: 1 · 4.2: 1 · 5.2: 8 · 6.1: 3 |
| 4.º, 2.º | 5 (4 propias y 1 que vuelve) | 1.1: 1 · 1.2: 2 · 2.1: 1 · 2.2: 5 · 2.3: 3 · 4.2: 2 · 5.2: 11 · 6.1: 8 | 1.1: 1 · 1.2: 2 · 2.1: 1 · 2.2: 3 · 2.3: 2 · 4.2: 1 · 5.2: 9 · 6.1: 4 |
| 4.º, 3.º | 6 (5 propias y 1 que vuelve) | 1.1: 1 · 1.2: 3 · 2.1: 1 · 2.2: 5 · 2.3: 3 · 3.1: 2 · 3.2: 1 · 4.1: 1 · 4.2: 2 · 5.1: 6 · 5.2: 17 · 6.1: 9 | Igual que en el 2.º trimestre |

**Con la primera calle, qué criterios pueden tener nota de lo dominado** (dos destrezas o más y al menos una principal), y cuáles solo con un día de revisión de cinco ejercicios:

| Curso | Con lo dominado | Solo con el día de revisión |
|---|---|---|
| 3.º, 1.er trimestre | 1.2, 5.2 y 6.1 | 1.1 y 2.2 (una sola destreza cada uno) |
| 3.º, 2.º trimestre | 1.2, 5.2 y 6.1 | 1.1 y 2.2 (una sola destreza); 4.2 y 5.1 (una de práctica y ninguna principal). El 2.2 tiene una segunda destreza en el pedido abierto, que llega con la calle aunque esté fuera de la lista y solo le sale a quien tiene plata en las destrezas base |
| 4.º, 1.er trimestre | 2.2, 5.2 y 6.1 | 1.2, 2.1 y 4.2 (una sola destreza); 2.3 (una de práctica) |
| 4.º, 2.º trimestre | 1.2, 2.2, 5.2 y 6.1 | 1.1, 2.1 y 4.2 (una sola destreza); 2.3 (dos de práctica y ninguna principal) |

Tres cosas que se ven:

1. **Un 4.º tiene nota con la primera calle igual que un 3.º:** en tres o cuatro criterios de lo dominado, más los que pregunte el día de revisión. La lista de 4.º del mapa (diez principales y diez de práctica, con sus diez de 3.º como escalón previo) cumple la decisión 2 de Pablo; las previas de 3.º no suben la nota de 4.º.
2. **El tope de diez principales por trimestre se cumple en los dos cursos:** el que más tiene es el 1.er trimestre de 3.º y el de 4.º, con 8 (comprobado también con `node herramientas/comprobar-mapa.js`, que da «4.º T1: 4 (+4 que vuelven)»).
3. **Para que el 1.1 o el 2.2 (y en 4.º el 2.3) tengan nota, el día de revisión tiene que preguntarlos con cinco ejercicios o más.** La revisión de doce ejercicios que se propone por defecto (tres de cada una de cuatro destrezas) no lo hace: el apartado 8 dice cómo montarla si se quieren esos criterios.

### 7.4 Tres alumnos inventados

Un 3.º, al final del 2.º trimestre, con una jornada semanal: doce jornadas desde el 11 de enero. Los tres hicieron el mismo día de revisión de papel, de doce ejercicios: tres de las tablas del 3, del 4 y del 6, tres de repartir en cajas con resto, tres de dar la vuelta y tres de problemas de un paso. Los perfiles están escritos a mano para que se vean bien las reglas; las notas las ha calculado **el motor de verdad** (`proponerNotas` de `dominio/motor.js`, con el mapa del juego) en esta pasada (comprobado).

- **Halcón 3** va rápido: unas 30 respuestas por jornada. Casi todo en oro o diamante.
- **Lince 7** va a ritmo medio: unas 20 por jornada. Mucha plata, algún oro y una destreza nueva del trimestre (repartir) todavía en bronce.
- **Búho 12** va despacio: el motor le da turnos cortos de tres clientes desde la segunda jornada, y hace unas 14 respuestas por jornada. Lo que ha trabajado mucho lo domina (leer y descomponer números, en oro); de lo nuevo del trimestre ha llegado a menos, y repartir en cajas solo tiene 5 respuestas.

| Revisión de papel (aciertos de 3) | Halcón 3 | Lince 7 | Búho 12 |
|---|---|---|---|
| Tablas del 3, del 4 y del 6 | 3 | 3 | 2 |
| Repartir en cajas con resto | 3 | 1 | 1 |
| Dar la vuelta | 3 | 2 | 2 |
| Problema de un paso | 2 | 2 | 1 |

**El criterio 5.2.a, destreza a destreza.** En cada casilla: medalla → puntos. Entre paréntesis, el peso. «Sin datos» quiere decir menos de diez respuestas: no entra. Las de práctica («¿me llega?», leer el reloj, leer un gráfico, juntar con monedas) no suman puntos; solo cuentan para saber si hay dos destrezas con datos.

| Destreza principal (peso) | Halcón 3 | Lince 7 | Búho 12 |
|---|---|---|---|
| Tablas del 3, del 4 y del 6 (2) | Oro → 8 | Plata → 6 | Bronce → 4 |
| Repartir en cajas con resto (2) | Oro → 8 | Bronce → 4 | Sin datos (5 respuestas) |
| Tablas del 2, del 5 y del 10 (1) | Diamante → 10 | Oro → 8 | Plata → 6 |
| Dar la vuelta (1) | Plata → 6 | Plata → 6 | Plata → 6 |
| **Lo dominado** | 48 ÷ 6 = **8,0** | 34 ÷ 6 = **5,67** | 20 ÷ 4 = **5,0** |
| **Revisión** (tablas, repartir y vuelta: 9 ejercicios) | 9 de 9 → **10** | 6 de 9 → **6,67** | 5 de 9 → **5,56** |
| **Mitad y mitad** | 9,0 → **9 · SB** | 6,17 → **6 · BI** | 5,28 → **5 · SU** |
| Sin día de revisión | 8 · NT | 6 · BI | 5 · SU |

**El criterio 1.2.a, igual.**

| Destreza principal (peso) | Halcón 3 | Lince 7 | Búho 12 |
|---|---|---|---|
| Repartir en cajas con resto (2) | Oro → 8 | Bronce → 4 | Sin datos (5 respuestas) |
| Leer y descomponer hasta 9 999 (1) | Diamante → 10 | Oro → 8 | Oro → 8 |
| Filas por columnas (1) | Oro → 8 | Plata → 6 | Sin datos (7 respuestas) |
| Problema de un paso (1) | Oro → 8 | Plata → 6 | Bronce → 4 |
| **Lo dominado** | 42 ÷ 5 = **8,4** | 28 ÷ 5 = **5,6** | 12 ÷ 2 = **6,0** |
| **Revisión** (repartir y problema: 6 ejercicios) | 5 de 6 → **8,33** | 3 de 6 → **5,0** | 2 de 6 → **3,33** |
| **Mitad y mitad** | 8,37 → **8 · NT** | 5,3 → **5 · SU** | 4,67 → **5 · SU** |
| Sin día de revisión | 8 · NT | 6 · BI | **6 · BI** |

Las demás destrezas de los tres, para quien quiera repetir la cuenta: Halcón 3 tiene «¿qué operación es?» en diamante y, de práctica con diez respuestas o más, «comparar y ordenar», «igualdad con hueco», «¿me llega?», leer el reloj, leer un gráfico y el pedido abierto; Lince 7, «¿qué operación es?» en plata y «comparar y ordenar» con 6 respuestas; Búho 12, «¿qué operación es?» en plata y nada más con datos.

**Todos sus criterios, con la revisión.**

| Criterio | Halcón 3 | Lince 7 | Búho 12 |
|---|---|---|---|
| 1.1.a | Sin nota: una sola destreza, y la revisión no lo pregunta | Igual | Igual |
| 1.2.a | **8 · NT** | **5 · SU** | **5 · SU** |
| 2.2.a | **8 · NT** (problema de un paso en oro, con el pedido abierto como segunda destreza; la revisión solo tiene tres ejercicios del 2.2 y no entra) | Sin nota: datos insuficientes | Sin nota: datos insuficientes |
| 4.2.a y 5.1.a | Sin nota: una destreza de práctica y ninguna principal | Igual | Igual |
| 5.2.a | **9 · SB** | **6 · BI** | **5 · SU** |
| 6.1.a | **10 · SB** (leer y descomponer en diamante, con dos de práctica con datos; sin revisión de ese criterio) | Sin nota: datos insuficientes | Sin nota: datos insuficientes |
| 2.1, 3.1, 3.2, 4.1 | Sin contenido en la primera calle | Igual | Igual |
| 6.2, 7.1, 7.2, 8.1, 8.2 | La pone el maestro | Igual | Igual |

**Lo que enseñan los tres:**

- **La nota distingue a quien domina mucho de quien domina poco:** 9, 6 y 5 en el 5.2.
- **Ir despacio no resta por sí mismo.** Búho tiene leer y descomponer en oro igual que Lince y le da los mismos 8 puntos, aunque le haya costado más jornadas. Sus destrezas sin datos no cuentan como suspensas. Y sus turnos cortos valen lo mismo que los normales.
- **Sin día de revisión, la nota se fía demasiado de lo poco que hay.** En el 1.2, Búho sacaría un 6 (6,0) y Lince también un 6 (5,6): Búho, que aún no domina el reparto, quedaría por delante en la cuenta, porque solo le cuentan las dos destrezas que ha trabajado mucho. Con la revisión, que pregunta a todos lo mismo, también el reparto, los dos quedan en 5 y Búho por detrás (4,67 frente a 5,3). Por eso la pantalla avisa «Falta: repartir en cajas, 5 respuestas» y por eso conviene no copiar a Séneca ninguna nota que diga «sin día de revisión» sin mirarla. Si Pablo quiere que en ese caso no haya nota, es un cambio de regla: es la pregunta 2 del apartado 15.
- **Un solo criterio puede salir de una sola principal.** El 6.1 de Halcón es un 10 que sale solo de leer y descomponer; las otras dos destrezas son de práctica y solo sirven para que haya datos. Así lo dice el concepto («al menos una de ellas es principal»).

### 7.5 Lo que da con los alumnos robot

Se ha pasado la simulación del documento 04, que usa **el motor de verdad**: un 3.º en el 2.º trimestre, una jornada semanal durante 12 semanas y, al final, la nota que propondría el juego, sin día de revisión y con uno en la última semana (doce ejercicios: tres de las tablas del 3, del 4 y del 6, tres de repartir en cajas, tres de dar la vuelta y tres del problema de un paso). El robot contesta la revisión con lo que sabe de verdad ese día. 100 trimestres por fila (comprobado en esta pasada: `node herramientas/simular-aprendizaje.js --notas --semillas 100`, desde `apps/matemopolis/`). Las cifras coinciden con las del documento 04 (apartado 8.8).

**Con 20 respuestas por jornada y la regla del concepto.** En cada casilla, la nota media de quienes tienen nota y, entre paréntesis, cuántos la tienen; sin paréntesis, la tienen todos. La última columna es lo que el robot sabe de verdad de las principales de esos criterios, en la misma escala: de un niño no se puede saber, pero en la simulación sirve para ver si la nota acierta.

| Robot | 1.2 sin revisión | 1.2 con revisión | 5.2 sin revisión | 5.2 con revisión | 6.1 | Lo que sabe de verdad (1.2 · 5.2) |
|---|---|---|---|---|---|---|
| Rápido | 7,1 (96 %) | 7,8 | 7,7 (66 %) | 8,1 | 8,6 (63 %) | 8,4 · 8,3 |
| Medio | 6,7 (89 %) | 6,0 | 4,9 (25 %) | 5,3 | 7,8 (41 %) | 6,0 · 4,9 |
| Lento | 5,7 (29 %) | 3,4 | 2,7 (37 %) | 2,3 | 8,0 (1 %) | 3,5 · 1,6 |
| Con lagunas de 1.er ciclo | 6,8 (52 %) | 4,3 | 2,3 (22 %) | 2,7 | 10,0 (2 %) | 4,0 · 1,9 |
| El que adivina | 5,5 (28 %) | 3,9 | 2,9 (29 %) | 2,8 | 9,0 (2 %) | 5,3 · 3,9 |

Con 15 y con 30 respuestas por jornada, la misma tabla da lo esperable: el medio saca 5,3 y 5,1 (1.2 y 5.2, con revisión) con 15 respuestas y 6,9 y 5,9 con 30; el lento, 2,9 y 2,2 con 15 y 4,4 y 2,4 con 30.

Lo que dicen los robots:

1. **La nota sigue a lo que se sabe de verdad,** no al porcentaje: con revisión, la del 5.2 va del 2,3 al 8,1 en el mismo orden que el saber real, y de media se aparta de él menos de un punto en el rápido, el medio y el lento (de 0,8 a 1,1 puntos de distancia media, según la misma salida del programa).
2. **Sin día de revisión, casi no hay nota, y la que hay se fía de poco.** El medio tiene nota del 5.2 en el 25 % de los trimestres y el lento en el 37 %; y el lento que la tiene saca en el 1.2 un 5,7 sin revisión y un 3,4 con ella. Es lo mismo que enseña Búho en el apartado anterior. **La nota automática necesita al menos un día de revisión por trimestre.**
3. **Con una jornada semanal, el 5.2 del 2.º trimestre queda bajo:** el medio saca 5,3 de media y suspende el 46 % de las veces (reparto de términos de la misma salida). No es un error de la cuenta: según el modelo, ese robot acierta en el escalón alto menos de la mitad de lo nuevo del trimestre, que pesa el doble. Depende mucho del alumno inventado, así que **la nota sale marcada «propuesta sin calibrar»** hasta que Pablo la contraste con alumnos suyos (apartados 3.2 y 3.12).
4. **Contestar mucho sin saber no sube la nota:** el que adivina saca en el 1.2 un 3,9, por debajo del medio y 1,4 puntos por debajo de lo que sabe, porque desperdicia respuestas.
5. **Solo tres criterios llegan a tener nota en la simulación:** 1.2, 5.2 y 6.1. El 1.1, el 2.2, el 4.2 y el 5.1 necesitarían que la revisión los preguntara con cinco ejercicios, y la de la simulación no lo hace.
6. **Un solo día de revisión mete ruido** (calculado): con nueve ejercicios del 5.2 y un niño que acierta la mitad, la parte de la revisión tiene una desviación de 1,7 puntos y la nota, de 0,8. Con dos días de revisión (dieciocho ejercicios), de 0,6. Por eso conviene hacer dos por trimestre y por eso la nota es una propuesta que el maestro mira.

En un **primer trimestre con todo nuevo** (un 3.º que empieza, 20 respuestas por jornada), sin revisión nadie tiene nota en el 5.2, y en el 1.2 la tienen el 69 % de los rápidos (7,2), el 23 % de los medios (5,7) y el 12 % de los lentos (4,0).

El alumno robot es inventado: estas cifras sirven para comparar reglas entre sí, no para saber qué notas sacará una clase.

### 7.6 La otra regla, para que decida Pablo

En una pasada anterior, este documento propuso otra manera de hacer la cuenta. El motor la tiene programada (`notaRegla: 'documento-06'`), pero no se usa: cambia tres cosas que el concepto fija y no son números que se puedan ajustar. Se deja aquí, con sus números, para que Pablo elija sabiendo lo que hay.

| | Regla del concepto (la que se usa) | Regla alternativa |
|---|---|---|
| Puntos de cada destreza | Por su medalla: 2, 4, 6, 8 o 10 | Por su estado y su escalón, del 2 al 10: aprendiendo en el escalón 1, 2 o 3 vale 3, 4 o 5; plata en el escalón 1 o 2, 6, y en el 3, 7; «le sale» (las de práctica), 7; pendiente de confirmar, 8; oro, 9; diamante, 10 |
| Qué destrezas suman | Solo las principales | También las de práctica |
| Pesos | Principal del trimestre, 2; de antes, 1 | 3, 2 y 1 (la de práctica, 1) |
| Día de revisión | Aparte, por criterio, si hay cinco ejercicios: mitad y mitad | Dentro de cada destreza revisada: 60 % el juego y 40 % la revisión |
| Cuándo hay nota | Dos destrezas con datos y al menos una principal; o cinco ejercicios de revisión | Dos destrezas con valor, aunque las dos sean de práctica |
| Si casi todo es de 1.er ciclo | La propone y avisa | No la propone |
| Rapidez | El oro de las tablas la pide, salvo en «modo tranquilo» | Para la nota, nunca: la plata que cumpliría el oro sin rapidez vale 8 |

**Lo que cambia en números** (comprobado en esta pasada con el mismo motor y los mismos datos):

- **Los tres alumnos del apartado 7.4**, con la revisión: en el 5.2, 9, 7 y 5 (con la del concepto, 9, 6 y 5); en el 1.2, 9, 6 y 5 (8, 5 y 5). Sin revisión, Búho sacaría un 7 en el 1.2, más que Lince (6).
- **Los robots**, con 20 respuestas y revisión: rápido 7,9 y 8,1; medio 6,2 y 5,2; lento 4,3 y 2,8; con lagunas 4,9 y 3,1; el que adivina 4,4 y 3,3 (1.2 y 5.2). Con revisión, las dos reglas se separan entre 0 y 1,2 puntos; la alternativa da más al lento y al que tiene lagunas (de 0,8 a 1,2 puntos por encima de lo que saben de verdad, frente a 0,7 como mucho con la del concepto).
- **Un caso que la decide:** en 4.º, el 2.3 (comprobar la solución) solo tiene en la primera calle dos destrezas de práctica: «¿cuela?» y comprobar una división. Con la del concepto, ese criterio solo tiene nota si un día de revisión lo pregunta. Con la alternativa, tiene nota con lo jugado.

**Lo que tiene a favor la alternativa:** valora el escalón y no solo la medalla, cuenta lo que se practica sin medalla y no pide rapidez sin que el maestro tenga que marcar el modo tranquilo. **Lo que tiene en contra:** se aparta del concepto en tres reglas; da 6 a una plata del escalón 1 o 2 y solo 5 a quien aprende en el escalón 3, el del currículo, de modo que trabajar por debajo del nivel puede salir mejor; y sube la nota del que va peor por encima de lo que sabe. **Recomendación:** seguir con la del concepto y decidir con Pablo, con el ejemplo del 2.3 de 4.º delante, antes de programar la pantalla de notas (3.12).

### 7.7 Lo que el maestro ve, cambia y copia

- **Dónde:** en la pantalla «Notas del trimestre» de cada ficha (apartado 3.12), en el ordenador y el usuario donde está esa ficha.
- **Qué cambia:** la nota de cualquier criterio, a otro número del 1 al 10 o a «sin nota», y también pone nota a los criterios que el juego no puntúa. Cambiar una nota no toca el perfil ni las medallas del niño: el juego no aprende de la corrección.
- **Qué se guarda:** solo lo que decide el maestro, con su día y con la nota que proponía el juego en ese momento (apartado 5, parte H).
- **Por trimestre:** la nota de un trimestre se calcula con el estado del día en que se mira. Lo que no se pierde es lo que el maestro marca como copiado.

### 7.8 Avisos que hay que dar a Pablo sin rodeos

1. **Con una sesión semanal, sin días de revisión, la nota automática estará casi siempre vacía,** y la poca que haya se fía de lo poco que hay. Con uno, habrá nota en dos o tres criterios por niño en la primera calle; con dos, la nota es más fiable.
2. **La nota tiene un punto de ruido y no está calibrada.** Es una propuesta: sale con la franja «propuesta sin calibrar» hasta que Pablo la contraste con tres alumnos suyos.
3. **Con la primera calle, de tres a cuatro criterios** pueden tener nota de lo dominado, en 3.º y en 4.º (apartado 7.3); los demás que tienen alguna destreza, solo si el día de revisión los pregunta con cinco ejercicios.
4. **Algunas destrezas principales no dan nota de ningún criterio:** «sumar y restar de cabeza hasta 100», «resta con llevadas hasta 999» y las demás de cálculo de la ronda de obra, porque el mapa no las liga a ningún criterio (el vínculo oficial las manda al 6.2, que el juego no puntúa). Se ven en el informe con su medalla. Es una pregunta para Pablo.
5. **En pareja, el juego no sabe quién teclea** (apartado 10.5). Esas respuestas cuentan en la ficha propia, con la marca «Mucho en pareja». Lo que el invitado hace en una ficha de visita no cuenta.
6. **Pasarla a Séneca sigue siendo a mano, ficha a ficha,** con la hoja de papel (apartado 7.9). Con un usuario por niño, cada ficha y su nota están en el usuario de ese niño: para verlas hay que entrar con el usuario de cada alumno, sin alumnos en la sala, y eso pide al coordinador TIC una forma de hacerlo sin pedirle la contraseña a cada niño. Son unos dos minutos por ficha más lo que tarde en abrirse cada usuario (supuesto, sin medir): más de una hora por trimestre para 25 alumnos. La vía buena es leer los informes descargados en el ordenador del maestro, y eso espera a la autorización de la dirección y a la prueba de recoger informes (apartados 3.4 y 5.4).

### 7.9 Cómo se copia a Séneca

Lo que dice la investigación del repositorio (`docs/investigacion/seneca-exportacion.md`, hecha para La Lupa en noviembre de 2026 y comprobada allí con fuentes):

- **No hay ninguna forma oficial de importar un archivo** al cuaderno de Séneca, ni una API. La única vía oficial que lleva notas de fuera es Moodle Centros, y no se ha probado.
- **Se califica criterio a criterio:** desde 2023, Séneca pide pulsar primero el indicador de logro de cada criterio. La pantalla es «Calificar actividad criterial», con «guardar y continuar» para pasar al alumno siguiente.
- **Una nota por criterio,** entera, del 1 al 10, o con términos si la actividad es alfanumérica. Un criterio sin nota se deja **vacío, nunca con un 0**.
- **Lo recomendado:** una sola actividad evaluable «no diaria» por trimestre (por ejemplo, «Matemópolis · 2.º trimestre») con los criterios que tengan nota, y que Séneca haga su media con las demás actividades.
- **Sin comprobar todavía** (hace falta una cuenta docente): cómo enseña Séneca los códigos de los criterios de Primaria, en qué orden salen los alumnos y si los criterios de Primaria admiten número o solo términos.

Con eso, el formato de copia de Matemópolis queda así:

| Pieza | Cómo es |
|---|---|
| **En el juego** | La pantalla «Notas del trimestre» de cada ficha da, por criterio, el número y el término juntos («7 · NT»), y «—» cuando no hay nota. El código del criterio va con su letra de curso (5.2.a, 5.2.b), que es la forma del currículo; si Séneca lo enseña de otra manera, se cambia solo el rótulo |
| **En papel** | La hoja `imprimibles/hoja-de-notas-para-seneca.html`: una para 3.º y otra para 4.º, con filas numeradas y una columna por criterio que el juego puede llegar a puntuar. El maestro escribe cada alias en la fila de su número de lista (lo saca de su lista de carnés) y copia ahí las notas de la pantalla. Así la hoja queda en el orden de la lista sin que el número de lista entre nunca en el juego. Esa hoja hay que ponerla al día (no es de esta sección en esta pasada): hoy tiene 28 filas, y la lista de carnés llega a 30; y en la cara de 4.º marca en gris solo el 1.2 y el 5.2, cuando con la primera calle pueden tener nota los criterios del apartado 7.3 |
| **En Séneca** | Con la hoja al lado, columna a columna: se abre la actividad del trimestre, se elige el criterio, se pulsa su indicador de logro y se teclea de arriba abajo con «guardar y continuar». Si la actividad es alfanumérica, se teclea el término en vez del número |

**Por qué no hay número de lista en el juego,** aunque la investigación de Séneca lo recomendaba para La Lupa: la regla 2 de privacidad del concepto dice que el número de lista y la relación alias-alumno no entran en el juego, y van en papel. La hoja numerada consigue lo mismo (teclear sin buscar a nadie) sin romper esa regla. Es una diferencia con La Lupa que conviene saber.

**Si un día existe el panel de clase** (solo si sale bien la prueba de recoger 25 informes en cinco minutos, apartado 3.4), la misma tabla saldría en un archivo, con el formato que da la investigación: una fila por alumno, columnas `N.º;Alias;1.2.a;2.2.a;5.2.a;6.1.a`, separadas por punto y coma, en UTF-8 con marca inicial para que la abran bien las hojas de cálculo en español, nota entera o vacío, y un botón «Copiar columna» por criterio. La columna «N.º» saldría vacía, ordenada por alias, para que el maestro la rellene en su ordenador del centro. No se diseña más mientras no exista el panel. La vía de Moodle Centros no se diseña: hay que probarla antes con una cuenta docente.

**La hoja rellena es un documento con resultados y números de lista:** se guarda en el centro y se destruye en cuanto las notas están en Séneca. Lo dice la propia hoja.

---

## 8. Los días de revisión

Son la manera de tener un resultado comparable entre alumnos, que el juego normal no da porque ajusta la dificultad a cada uno.

| Qué | Cómo queda |
|---|---|
| Quién lo decide | El maestro, cuando quiera. El juego no lo propone ni lo pone en un calendario. Lo único que hace es avisar en la pantalla «Notas del trimestre» si en ese trimestre no hay ninguna: «Sin día de revisión, casi ningún criterio tendrá nota» |
| Cuántos ejercicios | Doce (supuesto, del concepto: «unos doce»). Para la nota conviene hacer **dos por trimestre**: con una sola, la nota de un criterio baila un punto arriba o abajo (apartado 7.5) |
| De qué | De hasta seis destrezas que el maestro elige entre las que tienen contenido programado. Por defecto, cuatro destrezas principales del trimestre, con tres ejercicios cada una. Un criterio solo recibe nota de la revisión si tiene **cinco ejercicios o más** de sus destrezas: con la de por defecto, en 3.º lo tienen el 1.2 (seis) y el 5.2 (nueve), pero no el 1.1 ni el 2.2. Si se quieren esos, la pantalla deja poner cinco o seis ejercicios de «¿qué operación es?» o del problema de un paso, y avisa de qué criterios quedan cubiertos con la revisión elegida |
| Dificultad | Fija e igual para todos: de cada destreza, un ejercicio del escalón 2 y el resto del escalón 3, que es el que marca el currículo |
| Los números | Distintos en cada pantalla o en cada hoja, para que no se copie. Salen de una semilla: en pantalla, el número del ordenador y la fecha; en papel, cuatro versiones (A, B, C y D), cada una con su hoja de soluciones |
| El orden | El mismo para todos, con los tipos mezclados |
| Ayudas | Ninguna: ni «Ayuda», ni «Enséñame uno», ni consecuencia a la vista, ni revancha, ni «Esto aún no lo hemos dado» |
| Reloj | Ninguno |
| Premio | Ninguno: ni ladrillos, ni chispas, ni estrellas, ni medallas, ni bombillas |
| Qué ve el niño al acabar | «Has terminado la revisión.» Sin puntuación en pantalla: la da el maestro si quiere |
| Dónde queda | En la parte E del informe, aparte. La de pantalla se apunta sola; la de papel la apunta el maestro, destreza por destreza, en «Notas del trimestre» (3.12). **No escribe en el perfil de aprendizaje:** el motor no la usa para medallas ni para elegir cuentas |
| Para qué cuenta | **Para la nota automática** del trimestre en que se hace (decisión 10): en cada criterio con cinco ejercicios o más, la revisión es la mitad de la nota, y en los que no tienen bastante de lo dominado es la nota entera (apartado 7.2, pasos 5 y 6). El maestro puede quitarla de la nota en el montaje |

**En papel o en pantalla.** La entrega 1b compromete la revisión **imprimible**: es la que funciona sin tocar ningún ordenador. La revisión en pantalla hay que abrirla ordenador por ordenador desde la zona del maestro («Abrir la revisión en este ordenador para la próxima entrada»), porque no hay ningún código que la reparta. Con 25 ordenadores no compensa; con un grupo pequeño de refuerzo, sí. Si algún día existe el código de la semana o el archivo de ajustes de la clase, la revisión en pantalla es lo primero que se beneficia.

**Lo que no es.** No se disfraza de combate final, no va pegada a una fiesta y no abre ni cierra nada en el barrio. Dentro del juego se llama «revisión», sin más. Y no es la prueba corta de las cuatro semanas que hay en los imprimibles: aquella sirve para saber si el juego ayuda y no evalúa a nadie.

**La regla 7 de privacidad** dice que ningún código tecleado vale para nota. La revisión cumple: no usa códigos. En papel la corrige el maestro; en pantalla, el resultado se queda en ese ordenador y se ve en el informe de esa ficha.

---

## 9. La capa de aula

Es lo que pasa fuera de la pantalla. Cada pieza funciona por separado y el juego está entero sin ninguna.

### 9.1 El tema de la semana

No viaja por ningún código. El maestro lo dice o lo escribe en la pizarra («Esta semana, en el Aula, la tabla del 4»). En la puerta del Aula hay carteles con las destrezas que tienen pantalla de trabajo programada; el niño elige uno. El juego anota cuál eligió (campo «tema del Aula» del informe) y nada más: no marca a quien no lo elige, y elegirlo no paga más.

### 9.2 Las cuatro rutinas de pizarra

Son para los días sin ordenadores. Cinco minutos cada una. Con la primera calle van en papel (`imprimibles/rutinas-de-pizarra.html`, con diez ejemplos de cada una para el segundo trimestre de 3.º y otros diez para el primer y el segundo trimestre de 4.º, todos calculados). Con la entrega 1b irán en una página para proyectar, sin partida y sin códigos, que usa los mismos generadores y nunca enseña resultados de nadie.

| Rutina | Qué es | Criterios para los que da ocasión |
|---|---|---|
| El parte de Reme | Cinco preguntas de cálculo de cabeza; la clase responde en pizarritas | Ninguno puntuable; es práctica de fluidez |
| El problema del día | Un problema destapado por pasos, con sus barras | 1.1, 1.2 y 2.2; por equipos, también 6.2, 8.1 y 8.2 |
| La trampa del día | Un papel con un error. Tres de cada diez están bien | 4.2 y, en 4.º, 2.3 |
| Siempre, a veces o nunca | Una frase para buscar ejemplos y decidir | 3.1 |

Las rutinas dan práctica, pero **no escriben en el perfil de nadie**. Lo que se vea en ellas lo valora el maestro.

### 9.3 El problema del día por equipos

Una vez por semana. Equipos de cuatro con papeles impresos: lector, calculista, comprobador y portavoz. Cada tarjeta lleva su rúbrica de una línea («Lo has hecho si…») y el maestro tiene una hoja de observación con una sola pregunta: «¿Ha hecho su papel y ha dejado hacer el suyo a los demás?», con tres marcas (todavía no, con ayuda, sí). No hay puntos ni equipo ganador. Es la evidencia de los criterios 8.1 y 8.2, que el juego no puede dar.

El 8.2 pide «adoptar alguna decisión en el reparto de tareas» (3.º) o «participar en el reparto» (4.º). Si los papeles los reparte siempre el maestro, el equipo nunca decide. Por eso las cuatro primeras semanas los papeles rotan por turno, para que todos pasen por los cuatro, y **desde la quinta el equipo se los reparte** y lo apunta en su hoja; la hoja de observación tiene una casilla por equipo, «¿Se han repartido los papeles ellos?». Y como leer en voz alta delante del equipo puede exponer al que lee despacio, el lector puede leer el problema a dos voces con el comprobador, o pedir que lo lea el maestro, sin dar explicaciones.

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
- **Las tarjetas «ponerle nombre»** unen lo jugado con el nombre del libro («el de las bolsas, cuando sobran, se llama división con resto»). Hay veinticuatro: diecisiete para la primera calle en los dos cursos (entre ellas, «¿cuántas hacen falta?: si sobra alguno, una más», que es el reparto en el que hay que redondear hacia arriba) y siete más de lo que solo trae la lista de 4.º. Las de la vuelta y de la resta dan primero la cuenta tradicional (la resta en céntimos) y después, como segunda forma, contar hacia delante (decisión 9).
- Los tiques, presupuestos y horarios impresos con el formato de la pantalla, y la hoja para dibujar con regla y escuadra, llegan con la entrega 1b y con los capítulos que los usan.

---

## 10. El modo de parejas

Pablo ha dicho que habrá un ordenador por alumno o por parejas «según el día» (decisión 1). Así que este modo es **un caso normal desde la primera calle** (entrega 1a), no un remedio para cuando falta un ordenador: una misma clase jugará unas semanas sola y otras en pareja, y todo lo de este documento (resguardo, informe y nota) tiene que funcionar en los dos casos.

La regla es la del concepto (apartado 9, tabla «Si falta una pieza»): **cada niño conserva su barrio y su perfil**; los dos abren su ficha en el mismo ordenador, se turnan turno a turno y cada uno juega en su propio barrio con sus propias cuentas. Pablo ha dicho también que en los ordenadores se entra **con un usuario por niño**, y eso choca con la regla: la ficha del que no ha entrado con su usuario no está en el usuario del compañero. El concepto (apartado 11.1) dice que ese choque no tiene todavía una salida buena y que hay que decidirla con lo que diga la comprobación de los ordenadores. Lo que sigue lo respeta: **el anfitrión no pierde nada nunca**, y para el invitado se dan las salidas del concepto, con la que se usará mientras tanto marcada como provisional.

### 10.1 Cómo se entra

1. **La pareja abre el ordenador con el usuario de uno de los dos.** Lo llamamos el **anfitrión**; el otro es el **invitado**.
2. En la pantalla de entrada, el anfitrión elige su ficha y pulsa **«Hoy somos dos»**.
3. El juego pregunta: «¿Quién es tu compañero o compañera?». Lo que pasa depende de la comprobación de los ordenadores:

| Lo que encuentre la comprobación (concepto, apartado 11.1) | Qué hace el invitado | ¿Cuenta para su perfil y su nota? |
|---|---|---|
| **Un usuario común de la clase,** en el que están las fichas de todos | Elige su ficha de siempre, que está ahí | Sí: es su ficha |
| **La ficha puede viajar** (salida 2, por carpeta de red, Moodle Centros o código; o la salida 4, si además el centro deja abrir su ficha desde el usuario del compañero) | Trae su ficha de siempre | Sí: es su ficha |
| **Ninguna de las dos (provisional, mientras no haya otra cosa)** | Crea o abre una **ficha de visita**: su alias, su figurita y un **barrio de visita** propio, que la primera vez empieza como una partida de rescate (apartado 3.6) | **No.** Es la tercera salida del concepto: «una ficha aparte que no es su barrio y que no cuenta para su perfil». El motor la usa para elegirle las cuentas de ese día, pero no da nota ni entra en el informe que cuenta |

4. Empieza la jornada de la pareja. No hace falta el maestro.

**La ficha de visita no sale en la lista de entrada.** Solo se abre dentro de «Hoy somos dos», con su anfitrión como pareja. Así el anfitrión, otro día y solo, no puede abrirla ni jugar con ella, ni mirar su libreta. En «Fichas» (apartado 3.3) el maestro la ve aparte, con la marca «visita de Búho 12 en el usuario de Lince 7».

**Lo que se recomienda en el aula (supuesto, por probar):** parejas fijas, y que **el anfitrión se alterne** de un día de parejas al siguiente. Con la salida provisional, el invitado ese día no suma a su perfil; si el anfitrión fuera siempre el mismo, sería siempre el mismo niño el que no suma. Alternando, cada uno suma la mitad de los días de parejas, y cada niño tiene como mucho dos fichas: la suya y una de visita en el usuario de su pareja.

**Si llega el cuaderno común** que Pablo ha pedido después (usuario y contraseña para todos sus juegos, `BITACORA.md`, 29-11-2026), la ficha del invitado viaja con su usuario y la ficha de visita deja de hacer falta. Se diseña aparte.

### 10.2 De quién es cada cosa

| Pieza | De quién es en el modo de parejas |
|---|---|
| El barrio | **De cada uno.** El anfitrión juega en su barrio de siempre; el invitado, en el suyo o, con la salida provisional, en su barrio de visita. La pantalla cambia de barrio con el turno: «Le toca a Búho 12» y se ve el barrio de Búho 12 |
| Las cuentas | De quien tiene el turno. Cada turno, cada pedido, cada ronda y cada cuenta de la gestión es de **uno** de los dos, y lleva sus destrezas y su escalón |
| El perfil de aprendizaje y las medallas | De cada uno. Lo del anfitrión va a su ficha de siempre, marcado «en pareja». Lo del invitado, a su ficha si está, o a la de visita, que no cuenta |
| El informe y la nota | De cada ficha que cuenta. La ficha de visita no tiene nota ni parte H en el informe; el maestro solo ve en «Fichas» sus líneas de resguardo |
| Las decisiones de compra | De cada uno, en su barrio. El otro puede opinar |
| Las estrellas, la caja y el tope de paga | De cada barrio. Como cada uno hace la mitad de los turnos, ninguno llega al tope de paga completa |
| El resguardo | Uno para cada uno (apartado 10.4) |

### 10.3 Cómo se turnan

- **Turno a turno.** Al empezar una actividad, una franja a todo lo ancho dice de quién es: «Le toca a Lince 7. Búho 12 comprueba en el cuaderno». La figurita de quien responde está en el mostrador y el mapa es el de su barrio.
- **Se alterna sola.** La siguiente actividad, del tipo que sea, es del otro. No se puede hacer dos seguidas, salvo que el compañero pulse «Paso».
- **La caja de la noche y la inauguración de la vuelta** llegan a cada barrio la primera vez que su dueño tiene el turno.
- **Los talleres de tarde** también se alternan: una tanda cada uno.
- **Lo que es privado no sale en pareja,** porque los dos miran la misma pantalla: ni «Mi libreta», ni el cartel del taller recomendado a uno de los dos (decisión 11: «sin que nadie más lo vea»), ni la puerta del reto con tiempo (decisión 13: es privado). El cartel del taller recomendado a la clase sí sale.

### 10.4 El timbre

Un resumen detrás de otro, no los dos a la vez. Primero el del anfitrión, con su alias y **solo** «Mi hueso de hoy»; lo copia en su tira y pulsa «Ya lo he copiado». Después, el del invitado, igual.

Las líneas **«Pide ayuda con…» y «He apartado…» no salen en la pantalla de pareja,** porque dicen quién va peor delante del compañero (concepto, riesgo 13). Se guardan en «Fichas» (apartado 3.3) y salen en la tira del siguiente timbre en que ese niño juegue solo. El hueso sí se ve: sentados juntos no tiene arreglo, y el hueso nombra una destreza, no un número de fallos.

### 10.5 Lo que se pierde y lo que hay que vigilar

1. **La mitad de la dosis.** Con 15 respuestas por jornada para los dos, cada uno hace siete u ocho. El informe tardará el doble en tener datos, y la nota también: en las semanas de parejas, el día de revisión pesa más, porque el juego tiene menos destrezas con diez respuestas.
2. **El juego no sabe quién teclea.** Si el rápido responde por los dos, las medallas del lento serán falsas. Por eso el informe cuenta aparte las respuestas «en pareja» de cada destreza y la nota lleva la marca «Mucho en pareja» cuando más de la mitad de lo que la sostiene se hizo así. No se descuentan: se dicen. Restarlas castigaría a quien no tiene ordenador propio ese día.
3. **«Mi libreta» no se abre** en el modo de parejas: las medallas de cada uno no se enseñan con el otro al lado.
4. **Con la salida provisional, el invitado no suma ese día.** Su trabajo queda en la ficha de visita, que no cuenta. Es el precio de no partir su informe y su nota en dos sitios. Su barrio de siempre no pierde nada (duerme, como cualquier día que no juega), pero tampoco crece; el barrio de visita sí crece los días de parejas. Es lo más flojo del modo y lo decide la comprobación de los ordenadores (pregunta 8 del apartado 15).
5. **Varias fichas por niño.** Con el anfitrión alternado, cada niño tiene la suya y una de visita en el usuario de su pareja. Si cambia de pareja, una más. Las de visita se borran con el resto a fin de curso (apartado 3.10).

---

## 11. Si falta una pieza

Los casos de la tabla del concepto, con lo que hace el juego, lo que hace el maestro y lo que se pierde.

| Falta | Qué hace el juego | Qué hace el maestro | Qué se pierde |
|---|---|---|---|
| **El maestro** (hay sustituto) | Nada especial: se juega una jornada normal con el plan por defecto o con el montaje que traiga el acceso directo. El timbre suena solo a los minutos del montaje | El sustituto solo necesita el acceso directo del escritorio y, si quiere, el guion de una hoja. No necesita la clave de la zona | El tema de la semana, si nadie lo dice. Las tiras, si nadie las reparte: las dos líneas se copian en el cuaderno |
| **El proyector** | Nada: la página de pizarra ni siquiera existe hasta la entrega 1b | Hace las rutinas con la hoja de papel y la pizarra de tiza | Nada. La hoja está pensada para leerla en voz alta |
| **Los ajustes de montaje** | Si el acceso directo no los lleva y nadie los ha puesto, cada usuario sigue el plan de 3.º y cuenta las semanas desde su primera jornada | Pide al coordinador TIC el acceso directo con los ajustes (apartado 3.2). Poner después la fecha de inicio no quita nada a nadie | Un grupo de 4.º jugará con cuentas de 3.º hasta que llegue el curso, y no habrá nota (falta «del centro»). Las llaves de cada usuario irán a su aire |
| **Tiempo: la sesión se corta** | Cerrar el juego equivale a un timbre: guarda. Al volver, ese día u otro, enseña el resumen pendiente y la jornada sigue donde quedó, con sus minutos sin gastar. La cuenta o el turno abiertos se pueden terminar y se pagan | Dice «cerrad» y ya está. No hace falta tocar el timbre | El resguardo de ese día llega con retraso: se copia al volver |
| **Un ordenador por niño** (algunos días, según Pablo) | Modo de parejas (apartado 10): «Hoy somos dos», con el usuario del anfitrión; cada uno en su barrio | Decide las parejas, mejor fijas, con el anfitrión alternado. Conviene que no sean siempre un rápido con un lento | La mitad de la dosis de cada uno, la limpieza de la evidencia y, mientras valga la salida provisional, lo que el invitado hace ese día |
| **El mismo ordenador de siempre** | Depende de la comprobación del apartado 11.1 del concepto, que sigue sin hacer. Pablo ha dicho que se entra con un usuario por niño y no sabe si cada niño se sienta siempre en el mismo, así que la comprobación se hace entrando con el usuario de un alumno y probando ese mismo usuario en otro ordenador. Mientras tanto: el niño busca su ficha por el número de ordenador de su carné; si no puede sentarse ahí, partida de rescate | Guarda las tarjetas de los carnés y crea la partida de rescate desde la zona del maestro | Con una partida de rescate se pierden las medallas y el barrio anteriores. Si pasa a menudo, el repaso con días de por medio deja de funcionar, el informe no llega a tener datos y la nota se queda en la revisión |
| **…pero el perfil del usuario viaja por la red** (la cuarta salida: si el centro guarda el perfil de cada usuario en un servidor, la memoria del navegador le sigue a cualquier ordenador) | Nada especial: el niño entra con su usuario donde se siente y encuentra su ficha. Es la mejor salida de las cuatro | El montaje, que viaja en el acceso directo, vale igual | Nada, salvo lo del modo de parejas: la ficha del invitado está en su usuario, no en el del anfitrión (apartado 10.1) |
| **Ordenador en casa** | Nada: lo de casa es otra partida, voluntaria, con su tope de jornadas, que la familia puede bajar | Nada. No la ve, no la pide y no cuenta | Lo entrenado en casa no cuenta en clase. Es así a propósito |

Tres casos más que no están en la tabla del concepto y que salen al detallar (supuesto):

| Falta | Qué pasa |
|---|---|
| **La impresora** | Las dos líneas del resguardo se copian en el cuaderno. Los carnés se hacen con media cuartilla. Las rutinas se leen de la pantalla del maestro |
| **Internet, un día** | El juego se abre sin conexión una vez que se ha cargado alguna vez en ese ordenador y ese usuario. Si nunca se cargó, ese ordenador no juega: modo de parejas con el de al lado |
| **El carné de un niño** | El maestro mira su lista de carnés (en papel) y le dice su alias y su ordenador. Si la lista tampoco está, partida de rescate |

---

## 12. Cómo cumple esta sección las reglas de privacidad

Las ocho reglas del apartado 11.2 del concepto, una a una.

| Regla | Dónde se cumple aquí | Qué prueba automática la vigila (para quien programe) |
|---|---|---|
| 1. Ningún nombre real ni texto libre | Ninguna pantalla de la zona tiene un campo de texto. El dire elige tratamiento y figura de una lista. El montaje no pide nombre de centro ni de grupo, y el acceso directo solo lleva ajustes (curso, fecha de inicio, «del centro», minutos) | Ninguna pantalla del juego contiene un campo de escritura que no sea numérico. El juego no acepta en la dirección ningún ajuste que no esté en su lista |
| 2. El número de lista y quién es cada alias, fuera del juego | Van en la tarjeta del carné y en la «Lista de carnés», que son de papel. La hoja de notas para Séneca lleva filas numeradas para que el maestro escriba cada alias en la fila de su número de lista, en papel: el juego no guarda ningún número de lista (apartado 7.9). Las fichas no llevan clave por defecto; si se enciende, el maestro la quita desde «Fichas» | El informe y el guardado no tienen ningún campo fuera de la lista cerrada del apartado 5 |
| 3. Nada a terceros | Las hojas imprimibles no cargan nada de fuera: ni tipografías, ni imágenes, ni programas | Ningún archivo del juego ni de los imprimibles contiene una dirección de otro sitio |
| 4. Sin fotos, voz ni cámara | Nada de esta sección las usa. El código QR para recoger informes queda fuera hasta su prueba | — |
| 5. En pantalla proyectada, solo datos de clase | La página de pizarra (1b) no tiene partida. No existe ninguna pantalla comparativa. El guion dice que no se proyecta la pantalla de ningún niño. La pantalla de notas tiene el botón «Tapar» y se mira sin alumnos en la sala (3.12) | La página de pizarra no lee nada de lo guardado |
| 6. Todo se puede borrar | «Borrar esta ficha», «Borrado de fin de curso» y, en casa, «Borrar la partida de este ordenador». Con un usuario por niño, el borrado de verdad es por usuario y por ordenador, o lo hace el coordinador TIC borrando los datos del navegador de los usuarios del alumnado (apartado 3.10). Los borradores para la dirección y las familias solo prometen eso | Las pruebas del apartado 3.10 |
| 7. Ningún código tecleado vale para nota | Esta sección no usa ningún código. La revisión se abre desde la zona o va en papel. La nota se calcula en el usuario donde está la ficha, con lo que ha pasado allí, y ningún código del barrio la lleva. Los ajustes del acceso directo no los teclea el niño y no llevan nada de su aprendizaje | El código del barrio no tiene ningún campo de la parte H del informe |
| 8. Los datos de la clase, solo en un ordenador del centro | La franja fija de la zona, el aviso antes de descargar y el borrador de aviso a la dirección. Es una norma de uso: una página web no puede saber dónde está. Lo mismo vale para «del centro» en el acceso directo: quien copiara esa dirección en casa haría que lo de casa contara, y no hay forma de impedirlo; se acepta, igual que la clave disuade y no protege | — |

Además, del documento de privacidad: un alias con resultados es dato personal mientras el maestro sepa de quién es. Por eso los imprimibles incluyen un borrador de aviso a la dirección y otro de nota a las familias, y los dos dicen lo que el juego guarda y dónde, con un hueco para lo que diga la prueba de los ordenadores (en el ordenador o en el perfil de usuario que el centro guarda en su red).

---

## 13. Lo que se ha comprobado

Las filas marcadas «esta pasada» se han ejecutado o calculado en la última puesta al día del 29-11-2026, con el mapa de destrezas versión 2 y el motor tal como están hoy. Las marcadas «pasada anterior» se hicieron antes ese mismo día con programas de un solo uso que no se dejaron en el repositorio, y no se han repetido. Lo que sí está en el repositorio y se puede repetir: el motor (`dominio/motor.js`), la simulación (`herramientas/simular-aprendizaje.js`), la comprobación del mapa (`herramientas/comprobar-mapa.js`) y la de las hojas (`imprimibles/comprobar-hojas.js`).

| Qué | Cómo | Resultado |
|---|---|---|
| Los textos de los criterios son los oficiales (pasada anterior) | Un programa los copió del archivo del repositorio de normativa | 16 criterios de 3.º y 17 de 4.º. Los 16 que comparten número tienen texto distinto en cada curso |
| Los códigos de criterio del mapa existen (esta pasada) | `node herramientas/comprobar-mapa.js` | «Códigos de saberes y criterios: ninguno inventado»; 23 comprobaciones y 0 errores |
| Las tablas del apartado 6 (esta pasada) | Las ha escrito un programa a partir del mapa versión 2 | 60 filas en 3.º y 95 en 4.º; 20 destrezas con ★ en la de 3.º y 30 en la de 4.º (las dos listas de `primera_calle_por_curso`). Los recuentos de los apartados 6.2 y 6.4 salen del mismo programa |
| **Qué destrezas cuentan en la nota, por curso y trimestre** (esta pasada) | Un programa aplica la regla del paso 1 (apartado 7.2) al mapa con `papelEnElCurso` del motor | La tabla del apartado 7.3. En el 1.er trimestre de 4.º salen 8 principales (4 propias y 4 que vuelven), igual que `comprobar-mapa.js` |
| **La nota de los tres alumnos del apartado 7.4** (esta pasada) | `proponerNotas` del motor, con el mapa del juego y los perfiles escritos a mano, con las dos reglas, con revisión y sin ella | Con la regla del concepto: Halcón 3, 8 en 1.2, 8 en 2.2, 9 en 5.2 y 10 en 6.1; Lince 7, 5 y 6 (1.2 y 5.2); Búho 12, 5 y 5. Sin revisión: 8 y 8; 6 y 6; 6 y 5. Con la alternativa: 9, 8, 9 y 9; 6 y 7; 5 y 5 (sin revisión, Búho 7 en el 1.2) |
| **La nota con el motor de verdad y los alumnos robot** (esta pasada) | `node herramientas/simular-aprendizaje.js --notas --semillas 100` | La tabla del apartado 7.5 y la comparación del 7.6. Coinciden con el documento 04, apartado 8.8 |
| **El ruido de un día de revisión** (esta pasada) | Calculado: desviación de una proporción con nueve y con dieciocho ejercicios | 1,7 puntos en la parte de la revisión con nueve ejercicios; 0,8 en la nota; 0,6 con dos días |
| **La escala de la nota es la oficial** (pasada anterior) | Lectura del PDF oficial que guarda el repositorio de normativa (BOJA núm. 104, de 2 de junio de 2023), pasado a texto | Orden de 30 de mayo de 2023, artículo 12.5 (términos IN, SU, BI, NT, SB), artículo 12.6 («Insuficiente (IN): 1, 2, 3 o 4. Suficiente (SU): 5. Bien (BI): 6. Notable (NT): 7 u 8. Sobresaliente (SB): 9 o 10») y artículo 10.5 (los criterios «tendrán el mismo valor») |
| Nombres de destreza para el resguardo (esta pasada) | `comprobar-mapa.js` | El mapa ya tiene `nombre_corto` en las 95 destrezas que lo necesitan; el más largo, de 32 letras |
| Bombillas del cartel (pasada anterior) | Calculado | 25 × 2 + 2 × 5 = 60 por semana; 60 × 12 = 720 por capítulo |
| **Las frases de «siempre, a veces o nunca»** (esta pasada, las de 4.º; pasada anterior, las de 3.º) | Un programa prueba cada frase con todos los números naturales de un tramo (del 0 al 999 en 4.º) y cada tabla del × 1 al × 10 | Los 10 veredictos de 4.º son correctos. Los 10 de 3.º lo fueron en la pasada anterior, con los números del 0 al 199 |
| **Las hojas imprimibles** (esta pasada) | `node imprimibles/comprobar-hojas.js --a4 --capturas=…`, que repasa las cuentas, abre cada hoja con el navegador Chromium, la mide y la fotografía | 10 archivos, 30 hojas de 210 × 297 mm y 444 cuentas, todo cierto; ningún número con decimales ni mayor de 9 999; los 20 enunciados del problema del día, con tres frases y 30 palabras como mucho; al imprimir sale una página por hoja; la letra más pequeña es de 7,6 puntos y en todas quedan al menos 2,6 mm libres antes del pie. Las capturas de las hojas cambiadas y nuevas se han mirado una a una |
| Tamaño del informe (pasada anterior) | Un informe de ejemplo con datos inventados y la lista cerrada del apartado 5 | 25 687 bytes como texto y 1 631 comprimido; el comprimido no es de fiar porque los datos inventados se repiten mucho |
| Lo que el motor ya da para la nota (esta pasada) | Lectura de `dominio/motor.js` | `proponerNotas` y `notaDelTrimestre` con las dos reglas, `corregirNota`, `notaParaSeneca`; el estado real y las respuestas de cada destreza (`informe`), que es lo que necesita el aviso «falta una principal del trimestre» |

**Lo que no se ha comprobado:** que los puntos, los pesos y los mínimos den notas que Pablo reconozca en sus alumnos (es lo primero que hay que mirar con él, con alumnos de verdad); que el acceso directo con los ajustes se pueda poner en todos los usuarios del alumnado y que el navegador del centro lo respete; que un maestro haga la ronda de notas en el tiempo calculado; que un niño de ocho años copie su línea en la tira en menos de un minuto; que las hojas salgan igual en la impresora del centro (se han medido con un navegador, no impresas); cómo enseña Séneca los códigos de los criterios de Primaria, en qué orden salen los alumnos y si admite número o solo términos; y nada de lo que depende de cómo guardan los ordenadores del centro, incluido el modo de parejas con un usuario por niño.

---

## 14. Lo que no encaja del concepto y la salida que se ha tomado

En cada punto se ha tomado la lectura más prudente. Los puntos 2, 4 y 20 añaden algo que el concepto no tiene (el montaje en el acceso directo, la ficha de visita que no se abre sola, el aviso de la principal que falta); ninguno cambia una decisión del concepto ni de Pablo, pero los tres tienen que verlos Pablo y la sección técnica (documento 08).

| N.º | Lo que dice el concepto (o Pablo) | Por qué no encaja | Salida tomada |
|---|---|---|---|
| 1 | La nota sale de las medallas de las principales del curso y de los días de revisión, con su regla (9, punto 3) | Este documento tuvo otra regla, que pesaba también las de práctica | Se usa la del concepto, que es la del motor. La otra queda como alternativa, con su comparación, para que decida Pablo (7.6 y pregunta 1) |
| 2 | El montaje se hace «una vez por ordenador», unos diez minutos por sala (9) | Con un usuario por niño, la memoria del navegador es distinta para cada usuario: habría que hacer el montaje en el usuario de cada alumno y en cada ordenador. Sin montaje, un 4.º juega con cuentas de 3.º (contra la decisión 2), no hay nota y en clase aparece la puerta «Para la familia» | El montaje viaja en el acceso directo del escritorio, que el coordinador TIC pone igual en todos los usuarios (3.2). Es una propuesta por probar en la comprobación de ordenadores; el documento 08 tiene que recogerla |
| 3 | El montaje fija un curso y una fecha de inicio (9) | Una sala que usen un 3.º y un 4.º no puede tener los dos | Con un usuario por niño y el montaje en el acceso directo, cada clase tiene el suyo. Con usuario común, una sala sirve a una clase. Es una pregunta para Pablo |
| 4 | En pareja «cada niño conserva su barrio y su perfil»; con un usuario por niño no hay todavía una salida buena, y una de las tres posibles es una ficha aparte «que no cuenta para su perfil» (9 y 11.1) | La ficha del invitado no está en el usuario del anfitrión | Cada uno juega en su barrio; el anfitrión no pierde nada. El invitado usa su ficha si la comprobación encuentra usuario común o una ficha que viaje; si no, una ficha de visita con barrio propio que no cuenta y que no se abre sola (apartado 10). Provisional hasta la comprobación |
| 5 | Nota automática, que el maestro revisa (decisión 10 y concepto, 9) | — | Se aplica tal cual. Los grados en palabras siguen, como franjas de la misma nota |
| 6 | Los días de revisión entran en la nota «solo los que él activa en el juego»; los impresos «los corrige y los cuenta él» (9, punto 4) | La decisión 10 dice que la nota sale también de ellos, y la revisión de papel es la que funciona sin tocar ningún ordenador | La de papel también entra si el maestro apunta sus aciertos en «Notas del trimestre» (3.12): es él quien la cuenta. El maestro puede quitar los días de revisión de la nota en el montaje |
| 7 | El oro de las tablas y del cálculo de cabeza pide «respuesta ágil» (8) | Con la regla del concepto, quien va despacio se queda en plata en esas destrezas | No se toca la medalla. Para ese niño está el «modo tranquilo» (3.5). La alternativa del 7.6 lo resuelve sola |
| 8 | El resguardo da «mi hueso de hoy» y, si lo hay, «pide ayuda con…» o «he apartado…» (9) | No dice qué sale si el mismo día hay las dos cosas, ni si la jornada no tuvo cuentas, ni qué pasa en pareja | Dos líneas como mucho; el atasco va antes; se añade «Hoy no he hecho cuentas.»; en pareja, solo el hueso, y la otra línea sale en la siguiente tira en solitario (apartados 4.2 y 10.4) |
| 9 | La hoja de ajustes por ficha y el informe llegan con la entrega 1b (12.1) | En la 1a el maestro no puede marcar nada, y no hay nota | En la 1a los turnos cortos los decide solo el motor y no hay nota automática: solo el resguardo (apartado 2) |
| 10 | «La familia puede bajar el tope en casa» (7 y 11.3) | No dice dónde, y la zona del maestro tiene clave | Una puerta «Para la familia» con cuatro ajustes, que no se enseña cuando el acceso directo dice «del centro» o el montaje lo marca (apartado 3.0) |
| 11 | El día de revisión tiene «números distintos en cada pantalla» (9) y ningún código tecleado vale para nota (11.2) | Sin código no hay forma de abrir la revisión en 25 pantallas a la vez | La revisión imprimible es la principal; sus aciertos los apunta el maestro en «Notas del trimestre» (3.12). En pantalla se abre ficha por ficha (apartado 8) |
| 12 | Cada pantalla dice cuántas bombillas se colorean y hay un cartel de papel (9) | No dice cuántas, y con cualquier número razonable salen cientos | Dos por jornada y cinco por rutina, y un cartel por tramos de diez, que queda pendiente (apartado 9.4) |
| 13 | El informe incluye «los minutos con tarea» (9) y el tiempo «no se enseña nunca» (8) | Podría leerse como una contradicción | El tiempo que no se enseña es el de cada respuesta. Los minutos con tarea de la jornada sí van en el informe, siempre junto al número de respuestas, y no entran en la nota |
| 14 | Pablo da «cada año un curso distinto» (decisión 2) | Hacían falta rutinas, prueba corta y tarjetas también de 4.º | Ya están: las rutinas de pizarra y la prueba corta tienen una parte de 4.º, y las tarjetas «ponerle nombre», ocho más para 4.º (`imprimibles/README.md`). La nota funciona para los dos cursos con la lista de cada uno (7.3) |
| 15 | Pablo quiere el reto con tiempo; el concepto no dice si el maestro puede apagarlo | Es la única pantalla con reloj, y en una clase concreta puede no convenir | Un interruptor en el montaje, encendido por defecto, y fuera del informe y de la nota (3.2) |
| 16 | La investigación de Séneca recomienda guardar en el juego un número de lista por alias, para sacar la tabla en el orden de Séneca | La regla 2 de privacidad del concepto dice que el número de lista no entra en el juego | No entra. La hoja de notas de papel tiene las filas numeradas y el maestro escribe cada alias en la suya (apartado 7.9) |
| 17 | El panel de toda la clase solo existe si se recogen 25 informes en cinco minutos (9) | Sin panel, la nota se mira ficha a ficha, y con un usuario por niño hay que entrar en el usuario de cada alumno | Se acepta y se dice cuánto cuesta (7.8). La ronda se hace sin alumnos en la sala (3.12). Si el panel llega a existir, la tabla para Séneca sale en un archivo (7.9) |
| 18 | Los números de la regla se calibran con el piloto antes de usarla para evaluar (riesgo 16) | Pablo quiere la nota encendida | Encendida, con la franja «propuesta sin calibrar» hasta que el maestro la contraste (3.2 y 3.12) |
| 19 | El mapa no liga a ningún criterio las destrezas de cálculo de la ronda (02) | Hay destrezas principales, con medalla, que no dan nota de ningún criterio | Se ven en el informe con su medalla, sin nota. Es una pregunta para Pablo (7.8) |
| 20 | Sin día de revisión, la nota sale «solo de lo dominado, y el informe lo avisa» (9, punto 3) | Una principal del trimestre con menos de diez respuestas no entra, y la nota del que va despacio puede salir más alta que la de quien domina más (Búho y Lince, 7.4) | Se respeta la regla y se añade el aviso «falta una principal del trimestre» con su nombre. Que no haya nota en ese caso es una pregunta para Pablo (pregunta 2) |
| 21 | La plata vale 6 y el bronce 4, sea cual sea el escalón (9, punto 3) | La plata se gana desde el escalón 2: una plata por debajo del nivel del curso vale más que un bronce en el nivel del curso | Se deja así, porque los puntos son por medalla y el oro sí exige el escalón alto. Se avisa (7.2) |

---

## 15. Preguntas para Pablo

Con la opción recomendada en negrita. Si no hay respuesta, se sigue con la recomendada.

| N.º | Pregunta | Opciones |
|---|---|---|
| 1 | **Antes de programar la pantalla de notas:** ¿qué regla quieres? La del concepto da puntos por medalla y solo cuenta las principales; la alternativa da puntos por estado y escalón y cuenta también las de práctica. Ejemplo: en 4.º, el criterio 2.3 solo tiene dos destrezas de práctica en la primera calle, así que con la del concepto solo tiene nota si lo pregunta un día de revisión (apartado 7.6) | **A) La del concepto (la que usa el motor).** B) La alternativa |
| 2 | Si una principal del trimestre no tiene datos todavía y no hay día de revisión, ¿la nota de ese criterio se propone igual, con el aviso «falta…», o no se propone? (el caso de Búho, 7.4) | **A) Se propone con el aviso, como dice el concepto,** y no se copia sin mirarla. B) No se propone hasta que haya un día de revisión en el trimestre |
| 3 | Con los tres alumnos del apartado 7.4 delante: ¿te parecen razonables sus notas (9, 6 y 5 en el 5.2)? ¿Cambiarías los puntos de alguna medalla? | **Mirarlo con tres alumnos tuyos de verdad** en cuanto haya informe; hasta entonces, la nota sale como «sin calibrar» |
| 4 | ¿Harías dos días de revisión por trimestre? | **Sí, dos:** con uno solo la nota baila casi un punto. Con ninguno, casi no hay nota |
| 5 | ¿Quieres que «sumar y restar de cabeza», «resta con llevadas» y el resto del cálculo de la ronda den nota de algún criterio? | **A) No, como ahora:** salen con su medalla en el informe. B) Que cuenten en el 5.2. C) Que cuenten en el 6.1 |
| 6 | ¿Revisas la tabla de criterios (apartado 6) con tu programación delante? Sobre todo, que el 5.2 reciba casi todo | **Sí, antes de programar el informe.** Es la única pieza que no puede decidir nadie más, y la nota sale de ella |
| 7 | ¿Puede el coordinador TIC poner en todos los usuarios del alumnado el mismo acceso directo, con el curso y la fecha de inicio en la dirección? | **Preguntarlo en la misma visita de la comprobación de ordenadores.** Si no se puede, el montaje habría que hacerlo usuario por usuario |
| 8 | En los días de parejas, con un usuario por niño y si la comprobación no encuentra usuario común ni ficha que viaje: ¿cómo prefieres que quede lo del invitado? | **A) En una ficha de visita con su barrio, que no cuenta ese día, con el anfitrión alternado.** B) El invitado solo comprueba en el cuaderno y no responde: no practica en pantalla. C) Lo del invitado cuenta en su ficha de visita y su informe queda en dos sitios |
| 9 | ¿Usan la misma sala un 3.º y un 4.º, y alguna vez se entra con un usuario común? | Sin respuesta no se puede decidir si hace falta que un ordenador admita dos clases |
| 10 | Los medios, al redondear (un 6,5): ¿hacia arriba o hacia abajo? | **Hacia arriba.** Tú corriges después |
| 11 | ¿Cuántas bombillas por jornada y por rutina? | **2 y 5** |
| 12 | ¿Pasas la prueba corta dos veces (al empezar la calle y a las cuatro semanas) o solo una? | **Dos: es lo único que permite decir algo del juego.** Con una sola solo se tiene una foto de la clase |
| 13 | ¿Te vale la puerta «Para la familia» en los ordenadores de casa? | **Sí.** Si no, la nota a las familias no puede prometer que el tope se baja |
| 14 | ¿Quieres que el niño vea su resultado al acabar un día de revisión? | **No en pantalla:** se lo das tú. Evita comparaciones con el de al lado |
| 15 | ¿Lees los dos borradores (dirección y familias) y dices qué cambia tu centro? | **Sí, antes de la calle jugable,** y después de la comprobación de ordenadores, porque los dos tienen un hueco para lo que se encuentre. Los valida el centro, no este documento |
| 16 | ¿Quieres poder apagar el reto con tiempo en un ordenador? | **Sí, en el montaje, encendido por defecto** |

---

## Anexo para quien programe

- **Dónde va cada cosa.** Las pantallas de la zona, en `ui/maestro/`. La nota y el montaje del informe son reglas sin pantalla y van con el núcleo, con sus pruebas: reciben el perfil, la pieza del informe, el mapa y el montaje, y devuelven el paquete del apartado 5. El motor ya ofrece la nota (`proponerNotas` y `notaDelTrimestre`), la corrección del maestro (`corregirNota`, `notaParaSeneca`), el estado real de cada destreza (`informe`), la comprobación del oro (`cumpleCriteriosDeOro`) y las líneas del resguardo (`cerrarJornada`).
- **La nota es una función pura del motor:** `notaDelTrimestre({ perfil, mapaMotor, curso, trimestre, revisiones, delCentro, regla })` → por criterio, `{ estado, motivo, valor, nota, termino, grado, destrezas, deLoDominado, deLaRevision, avisos, muchoEnPareja }`. La regla por defecto es la del concepto (`notaRegla: 'concepto'`); no hay que pasar `regla` salvo que Pablo elija la alternativa. En pseudocódigo, la del concepto:

```
si no delCentro, o la nota está apagada, o es una ficha de visita → «sin nota» en todo
si respuestas de 1.er ciclo > la mitad de todas → aviso «trabaja sobre todo 1.er ciclo» (y se sigue)
para cada criterio c del curso:
  si c es 6.2, 7.1, 7.2, 8.1 u 8.2 → «la pones tú»
  destrezas = las del mapa con c en d.criterios[curso], principales o de práctica, de 2.º ciclo,
              del plan de su curso (en 4.º, también las de 3.º con en_cuarto principal o práctica),
              de este trimestre o de uno anterior  (las apartadas entran, con su estado real)
  con datos = las de esas con 10 respuestas válidas o más, o atascadas
  si hay 2 con datos o más y alguna es principal:
    para cada principal con datos: puntos = [2, 4, 6, 8, 10][medalla en su estado real]
                                   peso = 2 si es del trimestre; 1 si es de antes
    dominado = suma(peso × puntos) ÷ suma(pesos)
  ejercicios = los de revisión del trimestre de destrezas de 2.º ciclo con c
  si hay 5 o más: revision = 10 × aciertos ÷ ejercicios
  valor = media de dominado y revision si están las dos; si no, la que haya; si ninguna → «datos insuficientes»
  nota = entre 1 y 10, redondeo con los medios hacia arriba; termino = IN (1-4), SU (5), BI (6), NT (7-8), SB (9-10)
```

- **El aviso «falta una principal del trimestre»** es de la pantalla: para cada criterio con nota, las principales de ese criterio y de ese trimestre que tienen menos de diez respuestas y no están atascadas, con su número de respuestas. Sale del `informe` del motor y del mapa.
- **Casos de prueba para la pantalla y la nota:** los tres alumnos del apartado 7.4 (sus perfiles están escritos en las tablas) tienen que dar, con la regla del concepto y la revisión, 8,37, 5,3 y 4,67 en el 1.2.a y 9,0, 6,17 y 5,28 en el 5.2.a, y sin revisión 8,4, 5,6 y 6,0 en el 1.2.a; Búho 12 sin revisión tiene que llevar el aviso «Falta: repartir en cajas, 5 respuestas» en el 1.2.a y en el 5.2.a; un alumno con todo «datos insuficientes» no tiene ninguna nota; una destreza de 4.º abierta a un 3.º no cambia la nota; un ordenador sin la marca «del centro» no da nota; una ficha de visita no da nota.
- **La ficha de visita** (apartado 10.1) no sale en la lista de entrada: solo se abre dentro de «Hoy somos dos» y con su anfitrión como pareja. Prueba automática: una ficha de visita no se puede abrir sola, ni desde la lista ni con su anfitrión jugando solo.
- **El montaje en el acceso directo** (apartado 3.2): el juego lee de la dirección una lista cerrada de ajustes (`curso`, `inicio`, `centro`, `min`), los comprueba, los guarda como montaje de ese usuario y no acepta ningún otro. Pruebas: un ajuste que no está en la lista se ignora; con `centro=1` no se enseña la puerta «Para la familia»; abrir sin ajustes no borra el montaje ya guardado.
- **Lo que todavía falta en el código:** el recuento de revanchas ofrecidas y hechas; los intentos y fallos por paso de los problemas (entender, elegir la operación, calcular y poner la unidad); por jornada, los minutos con tarea y las respuestas corregidas y con ayuda; la ficha de visita del modo de parejas (una marca en la lista de fichas, el alias del anfitrión y que no dé nota); y el montaje en el acceso directo.
- **El guardado** separa tres piezas con el prefijo `matemopolis-`: partida, perfil e informe. Esta sección añade dos más pequeñas: el montaje (que lleva además «nota encendida», «días de revisión en la nota» y «ya la he contrastado») y la clave de la zona. La pieza del informe guarda, además de lo que ya guardaba, las revisiones de papel apuntadas y lo que el maestro decide en «Notas del trimestre» (documento 08, apartado 7.5). La ficha de visita es una ficha más del usuario del anfitrión, con su propio barrio; no hay ninguna partida de pareja. Qué se guarda y dónde sigue esperando a la comprobación de los ordenadores.
- **La semilla del día de revisión** tiene que dar los mismos números en la hoja del alumno y en la de soluciones: versión y hoja bastan para regenerarlas. El juego recuerda qué revisión de papel preparó el maestro (destrezas y número de ejercicios de cada una), para que apuntar los aciertos sea pulsar botones.
- **Las hojas imprimibles** son HTML sin dependencias. Cada cuenta lleva al lado un atributo `data-cuenta` que `imprimibles/comprobar-hojas.js` vuelve a calcular, y los códigos de criterio van en `<span class="codigo">` para que la herramienta no los tome por decimales. Cuando el juego imprima sus propias hojas (entrega 1b), conviene que use el mismo marcado para que la herramienta siga sirviendo.
