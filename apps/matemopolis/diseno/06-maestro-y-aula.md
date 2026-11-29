# Matemópolis · 06 · El maestro, la evaluación y la capa de aula

**Resumen.** El juego **propone una nota automática** por criterio y por trimestre, en la escala de Séneca (del 1 al 10, con IN, SU, BI, NT y SB), que el maestro ve y corrige ficha a ficha antes de copiarla a mano en Séneca; no hay forma oficial de importarla. La nota no sale del porcentaje de aciertos, sino de la medalla o el estado que cada niño ha alcanzado en cada destreza de su curso, en el escalón que marca el currículo (las principales del trimestre pesan el triple que las de práctica), y de los días de revisión, que son iguales para todos. Probada con el motor de verdad y alumnos robot, la nota distingue (8,5, 6,0 y 3,5 de media en el criterio 1.2 para el rápido, el medio y el lento) y **ir despacio con lo mismo aprendido cuesta menos de un punto (entre 0,5 y 0,7), mientras que no dominar cuesta dos puntos y medio**; sin días de revisión, casi ningún criterio tendrá nota en el primer trimestre. La zona del maestro pasa a tener doce pantallas (ocho en la primera calle y cuatro en la entrega del maestro), el modo de parejas es un caso normal desde la primera calle y las hojas imprimibles son ahora 21.

Escrito el 29-11-2026, revisado en una segunda pasada y puesto al día en una tercera, el mismo día, con las decisiones de Pablo posteriores al concepto (apartado siguiente). En la tercera pasada se ha diseñado la nota automática (apartado 7), se ha añadido su pantalla (3.12), se han ampliado los campos del informe (apartado 5), se ha rehecho el modo de parejas para el caso de un usuario por niño (apartado 10), se ha cambiado la nota a las familias, el aviso a la dirección y el guion de sesión, y se ha añadido la hoja de notas para Séneca. Los archivos de esta sección son:

| Archivo | Qué es |
|---|---|
| `diseno/06-maestro-y-aula.md` | Este documento |
| `imprimibles/*.html` | Diez archivos con 21 hojas para imprimir en A4 |
| `imprimibles/comprobar-hojas.js` | La herramienta que repasa las cuentas de las hojas y mide si caben |
| `imprimibles/README.md` | Índice de las hojas y cuándo se usa cada una |
| `diseno/08-tecnica.md`, apartado 7.5 | Solo el formato del informe para el maestro: qué se guarda y cómo se vigila |

**Cómo leer este documento.** «Comprobado» significa que se ha ejecutado o calculado en esta sesión; el apartado 13 dice qué y cómo. «(supuesto)» significa decisión de diseño que nadie ha medido ni ha visto Pablo: **lo son todos los valores por defecto, los puntos y los pesos de la nota automática, el peso de los días de revisión, el número de bombillas y la forma de las pantallas**. Los alumnos robot con los que se ha probado la nota son inventados: sirven para comparar reglas, no para predecir notas de una clase. Nada se ha probado con alumnado. Los nombres son los del concepto (`diseno/00-concepto.md`), que es la fuente de verdad. Cada pantalla lleva la entrega en la que aparece: **1a** es la calle jugable y **1b** es la parte del maestro, que solo empieza cuando la 1a lleve dos semanas en clase.

**Las decisiones de Pablo del 29-11-2026.** Llegaron después del concepto y mandan sobre él (están también en `BITACORA.md`). Estas son las que tocan a esta sección y dónde se aplican:

| Decisión de Pablo | Qué decía el concepto | Qué se hace aquí |
|---|---|---|
| **10. Nota automática.** No puede salir del porcentaje; sale de lo dominado en el escalón del currículo de su curso y de los días de revisión. Escala de Séneca, por criterio y trimestre, corregible. Sin nota con datos insuficientes. Lo de casa no cuenta. Lo de 1.er ciclo no sube la nota | «Evidencias, no nota automática» (apartado 9) | La fórmula completa, tres alumnos de ejemplo y lo que da con los robots (apartado 7); la pantalla donde se ve y se corrige (3.12); cómo se copia a Séneca (7.8) y la hoja de papel para hacerlo |
| **11. Taller recomendado a un alumno,** como cartel en su puerta, sin fecha, sin marca de «pendiente» y sin que nadie más lo vea | Pregunta abierta | Hoja de ajustes de la ficha (3.5). En el modo de parejas el cartel no se enseña, para que no lo vea el compañero (10.3) |
| **1. Ordenadores: un ordenador por alumno o por parejas, según el día;** un usuario por niño | Las parejas eran el caso de «si falta un ordenador» | El modo de parejas es un caso normal desde la primera calle (apartado 10). Con un usuario por niño, el trabajo del niño invitado queda en una «ficha de visita» dentro del usuario del otro, y eso parte su informe y su nota en dos (10.2 y apartado 14). La cuarta salida de la comprobación de ordenadores (que el perfil del usuario viaje por la red) está en el apartado 11 |
| **2. Curso distinto cada año** | Un único ajuste inicial, «curso: 3.º o 4.º» | La nota funciona igual para 3.º y para 4.º, con la lista de destrezas del plan de cada curso (7.3). Las rutinas y la prueba corta impresas siguen siendo de 3.º; lo que falta para 4.º está en el apartado 14 |
| **3. Una jornada semanal** es el caso de diseño | Lo daba como opción por defecto | Todas las cuentas de este documento se hacen con una jornada semanal |
| **9. Cálculo tradicional** en el centro | Pregunta abierta | El montaje trae «Tradicional» por defecto y ABN como opción (3.2) |
| **12. Un título por calle terminada,** que no cambia la paga | Pregunta abierta | No llega al maestro ni al informe, igual que los ladrillos (5.2) |
| **13. Reto con tiempo,** voluntario y privado, solo con destrezas en plata o más, nunca para el dominio ni para la nota, y nunca en «modo tranquilo» | Pregunta abierta, con «no» por defecto | Interruptor en el montaje; fuera del informe y de la nota (3.2, 5.2 y 7.2) |
| **14. En casa es otra partida** que no cuenta | Opción por defecto | La nota solo existe en los ordenadores marcados como «del centro» (7.2) |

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
| 2 | Montaje | Los ajustes de ese ordenador | 1a |
| 3 | Fichas de este ordenador | Ver las fichas, restablecer una, borrar una | 1a |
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
| Parejas | Permitidas · No | Permitidas | Si la pantalla de entrada enseña «Hoy somos dos». Pablo ha dicho que habrá parejas según el día, así que lo normal es dejarlo encendido |
| Clave en las fichas | No · Sí | No | Si cada ficha pide una clave de tres dibujos. Si se enciende, el maestro la restablece desde «Fichas» |
| Sonido | Apagado · Encendido | Apagado | — |
| Este ordenador es del centro | Sí · No | Sí, al guardar el montaje | Esconde la puerta «Para la familia». Solo en un ordenador marcado así hay nota: es la manera de que lo de casa no cuente |
| Reto con tiempo | Disponible · No | Disponible (decisión 13 de Pablo) | Si los talleres enseñan la puerta del reto: voluntario, privado, solo con destrezas que el niño ya tiene en plata o más, y nunca para quien tiene marcado el «modo tranquilo». Su marca es contra uno mismo, no sale del ordenador y no cuenta ni para el dominio ni para la nota. (supuesto: el concepto no dice quién lo apaga) |
| Nota automática (1b) | Encendida · Apagada | Encendida (decisión 10 de Pablo) | Si las fichas de este ordenador tienen la pantalla «Notas del trimestre». Apagada, el informe sigue enseñando lo de cada destreza, sin nota |
| Días de revisión en la nota (1b) | No cuentan · 25 % · 40 % · 50 % | 40 % | Cuánto pesa la revisión frente al juego dentro de cada destreza revisada (apartado 7.2, paso 4) |
| Pasos del calendario por semana | 1 · 2 · 3 | 1 | Cuántas veces por semana avanza el calendario de llaves y estrenos. Es una propuesta del documento 01 (apartado 9), ya programada y apagada: solo sirve si la clase juega dos o tres jornadas por semana. Pablo ha dicho una, así que no se enseña en el montaje mientras no lo pida |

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

Un límite: el borrado es por ordenador, y por usuario del ordenador si cada niño entra con el suyo. No existe un «borrar la clase entera» a distancia.

### 3.11 Qué cubre esta versión (1a)

Una lista que se genera sola a partir del mapa de destrezas y de lo que está programado de verdad: qué destrezas tienen generador en la versión instalada, qué saberes tocan y de qué criterios dan evidencia. Lo que no está programado se dice: «todavía no». Es la promesa del apartado 6.2 del concepto: el maestro sabe qué puede usar como tema del Aula antes de decirlo en clase. Con la entrega 1b dice además, para el curso y el trimestre del montaje, qué criterios pueden llegar a tener nota del juego y cuáles no la tendrán nunca.

### 3.12 Notas del trimestre (1b)

Es la pantalla donde el maestro ve la nota que propone el juego, la corrige si quiere y la deja lista para copiarla a Séneca. Se abre desde «Fichas» («Ver sus notas») y desde el informe. Es de una sola ficha: no hay ninguna pantalla con las notas de toda la clase (3.4).

Lo que se ve, de arriba abajo:

1. **Cabecera.** «Lince 7 · 3.º · 2.º trimestre · notas calculadas hoy, 19 de marzo». Un selector de trimestre (1.º, 2.º, 3.º), que por defecto es el del plan. Si el ordenador no está marcado como «del centro», la pantalla solo dice «En este ordenador no hay nota: lo jugado fuera del centro no cuenta» y no enseña nada más.
2. **Avisos, si los hay,** en una franja: «Ha trabajado sobre todo destrezas de 1.er ciclo: el juego no propone nota; los criterios los pones tú» (7.2, paso 0); «Partida de rescate, con datos desde el 8 de febrero»; «Tiene otra ficha de visita en el usuario de Búho 12: sus notas están por separado» (10.2).
3. **Apuntar una revisión de papel.** Si el maestro preparó un día de revisión impreso en este trimestre (3.8), sale una fila por destreza de la hoja con botones del 0 al número de ejercicios de esa destreza («Tablas del 3, del 4 y del 6: 0 · 1 · 2 · 3») y un botón «No la hizo». No hay que teclear nada.
4. **La tabla de notas.** Una fila por criterio de su curso:

| Criterio | Nota que propone el juego | De dónde sale | Tu nota | |
|---|---|---|---|---|
| 1.2.a Representar | **6 · BI** | 4 destrezas (1 de este trimestre) y 2 de la revisión | 6 | «Cambiar» |
| 2.2.a Obtener soluciones | Sin nota: datos insuficientes | 1 destreza con datos; hacen falta 2 | — | «Poner una» |
| 5.2.a Matemáticas en la vida diaria | **7 · NT** | 5 destrezas (2 de este trimestre) y 3 de la revisión | 7 | «Cambiar» |
| 6.1.a Lenguaje matemático | Sin nota: datos insuficientes | 1 destreza con datos | — | «Poner una» |
| 1.1.a, 4.2.a, 5.1.a | Sin nota: con la primera calle el juego solo tiene una destreza de este criterio | — | — | «Poner una» |
| 2.1.a, 3.1.a, 3.2.a, 4.1.a | Sin nota: el juego aún no tiene contenido para este criterio | — | — | «Poner una» |
| 6.2.a, 7.1.a, 7.2.a, 8.1.a, 8.2.a | La pones tú: el juego no puntúa este criterio | — | — | «Poner una» |

   - **«De dónde sale»** se despliega con un clic y enseña la cuenta entera: cada destreza con su medalla o estado, su escalón, su peso y sus puntos, y los aciertos de la revisión. Así el maestro ve por qué sale ese número antes de cambiarlo.
   - **«Cambiar» o «Poner una»** abre una fila de botones: del 1 al 10 y «Sin nota». Al elegir uno, la fila enseña las dos notas: «Juego: 7 · NT → Tuya: 6 · BI (19 de marzo)». No hay que escribir ningún motivo, y el juego no pregunta por qué.
   - **Una marca,** «Mucho en pareja», al lado de la nota cuando más de la mitad de las respuestas que la sostienen se dieron en el modo de parejas (10.5). La nota no se rebaja por eso: se avisa.
   - **El término** (IN, SU, BI, NT o SB) sale siempre al lado del número, porque no se sabe todavía si la actividad de Séneca será numérica o con términos (7.8).
5. **Una línea informativa:** «Media de los criterios con nota: 6,5. Séneca hace su propia media con todas las actividades». Es solo para orientarse; no se copia a ningún sitio.
6. **Botones.** «Marcar como copiada a Séneca» (guarda la nota que hay en la columna «Tu nota», con su día, y la fila pasa a decir «Copiada el 19 de marzo»); «Imprimir esta ficha» (una tira con alias, criterios y notas, para quien prefiera tenerla en papel); y «Borrar mis cambios de este trimestre».

Reglas que se fijan aquí:

- **La nota propuesta no se guarda:** se calcula cada vez que se abre la pantalla, con el estado de ese día. Lo que se guarda es lo que el maestro decide: la nota que pone, la que había propuesto el juego en ese momento y el día. Así, si el maestro corrige un 7 por un 6 y después el niño sigue aprendiendo, la pantalla le enseña «Juego hoy: 8 · Tuya: 6, del 19 de marzo», y decide él.
- **Una nota de un trimestre pasado** se ve tal como quedó marcada al copiarla. Si nunca se marcó, la pantalla la recalcula con el estado de hoy y lo dice: «calculada hoy, no al final del trimestre».
- **El niño no ve nunca esta pantalla** ni ninguna nota: la zona del maestro tiene clave. En «Mi libreta» siguen solo las medallas.
- **Cuánto tarda, para toda la clase (supuesto, sin medir):** abrir la zona, apuntar la revisión de papel, mirar la tabla y copiar la fila en la hoja de papel lleva unos dos minutos por ficha, es decir, **unos 50 minutos por trimestre para 25 alumnos**, ordenador por ordenador. Es el precio de no tener panel de clase (3.4). Lo cómodo es hacerlo al final de la última jornada del trimestre: cada niño deja su ordenador en la pantalla del timbre y el maestro pasa.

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

En el ordenador del alumno se guarda lo justo; las partes F, G y la nota propuesta de la parte H se calculan en el momento de mirar o de descargar el informe. De la parte H solo se guarda lo que decide el maestro.

**Lo que se ha añadido en la tercera pasada,** por la nota automática (decisión 10), y nada más: en la cabecera, «del centro» y «trimestre»; en las revisiones, «origen» y los aciertos por destreza; en las evidencias, el peso y los puntos de cada destreza; y la parte H entera. La lista sigue cerrada: una prueba automática la vigila (documento 08, apartado 7.5).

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
| Ficha de visita | Sí o no: si es la ficha de un niño que juega en pareja en el usuario de otro (apartado 10.2), y el alias de ese otro | No |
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
| Destrezas que cuentan | Por cada una: su identificador, su peso (3, 2 o 1), sus puntos (del 2 al 10, apartado 7.2) y, si la hay, su parte de la revisión |
| Destrezas sin datos | Las que son de ese criterio y de ese trimestre pero no llegan a diez respuestas válidas, para que se vea que no se han contado como suspensas |
| Practicado | Las destrezas que salen bajo ese criterio solo como «practicado» |

**H. Notas del trimestre** (una fila por criterio de su curso y trimestre)

| Campo | Qué es |
|---|---|
| Criterio y trimestre | Por ejemplo, 5.2.a del 2.º trimestre |
| Nota propuesta | Del 1 al 10, con su término (IN, SU, BI, NT o SB) y su valor con un decimal; o «sin nota», con el motivo: datos insuficientes, sin contenido en esta versión, no lo puntúa el juego, trabaja sobre todo 1.er ciclo u ordenador que no es del centro |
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

Un informe de ejemplo con 25 destrezas (las 24 de la primera calle y el pedido abierto), 12 jornadas, una revisión en pantalla y otra de papel, los 16 criterios de 3.º con sus evidencias y sus notas, escrito con la lista cerrada de campos, ocupa **25 687 bytes** como texto y **1 631** comprimido (comprobado en la tercera pasada con datos inventados). Antes de añadir la nota eran 14 739 y 1 693. El comprimido sale tan pequeño porque los datos inventados se repiten mucho: con datos de verdad será mayor, y la cuenta de si cabe en un código QR (máximo de 2 953 bytes según el documento de privacidad) ya no se puede dar por buena. Veinticinco informes son menos de un megabyte. Es un cálculo sobre un ejemplo, no un prototipo.

### 5.4 Cuándo se puede sacar del ordenador

Sacar informes de los ordenadores para juntarlos convierte al ordenador del maestro en un registro de la clase. Según el documento de privacidad, eso pide autorización de la dirección, un ordenador del centro y borrar los archivos después. Por eso el botón «Descargar» lleva su aviso, y el borrador de aviso a la dirección que hay en los imprimibles dice expresamente que eso **no** se hará sin una autorización nueva.

---

## 6. La tabla «tipo de tarea → criterio»

### 6.1 Cómo se ha hecho y cómo se lee

- **Un tipo de tarea es una destreza del mapa** (`datos/mapa-destrezas.json`). El concepto habla de «tipos de tarea» y el mapa, de destrezas; aquí son lo mismo. Es la lectura más prudente y tiene una consecuencia que se explica en los apartados 7.3 y 7.4.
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

## 7. La nota automática

Pablo quiere una nota automática (decisión 10 del 29-11-2026). Lo que sigue la define entera: de dónde sale, la fórmula, qué da en tres alumnos inventados y en los alumnos robot, cómo la ve y la corrige el maestro y cómo se copia a Séneca. Sustituye a la «regla de grados» de las pasadas anteriores: los cuatro grados en palabras siguen existiendo, pero ahora salen de la misma cuenta que la nota.

**Qué es, en una frase.** Por cada criterio de su curso y por cada trimestre, el juego propone una nota entera del 1 al 10 con su término, o dice «sin nota» y por qué; el maestro la ve, la cambia si quiere y la copia él a mano en Séneca.

**La escala es la oficial** (comprobado en el texto del BOJA núm. 104, de 2 de junio de 2023, que está en el repositorio de normativa): la Orden de 30 de mayo de 2023 dice en su artículo 12.5 que los resultados se expresan como «Insuficiente (IN), para las calificaciones negativas y Suficiente (SU), Bien (BI), Notable (NT) o Sobresaliente (SB)», y en el 12.6, que el boletín lleva «Insuficiente (IN): 1, 2, 3 o 4. Suficiente (SU): 5. Bien (BI): 6. Notable (NT): 7 u 8. Sobresaliente (SB): 9 o 10». El artículo 10.5 añade que los criterios «tendrán el mismo valor»: por eso la nota se da criterio a criterio y el juego no pesa unos criterios más que otros; la media del área la hace Séneca.

### 7.1 Por qué no sale del porcentaje, y de qué sale

El motor busca que cada niño acierte unas 85 de cada 100, subiéndole la dificultad al que acierta. Por eso el porcentaje de aciertos sale parecido para todos: en la simulación, el alumno rápido acierta a la primera el 94 %, el medio el 90 % y el lento el 83 % (comprobado, apartado 7.5). Convertido en nota daría 9, 9 y 8: no distingue a nadie.

Lo que sí distingue es **hasta dónde ha llegado cada uno**: en qué escalón trabaja cada destreza (el tercero es el que marca el currículo), qué medalla tiene y si la ha demostrado en días distintos. El que va por el escalón 1 acierta tanto como el que va por el 3, pero no ha llegado al mismo sitio. Y lo que distingue sin ninguna duda es **el día de revisión**: los mismos ejercicios, con la misma dificultad, para todos.

La nota sale de esas dos cosas y de nada más. Los cuatro grados en palabras son franjas de la misma escala:

| Nota | Término | Grado en palabras | Qué suele haber detrás |
|---|---|---|---|
| 1 y 2 | IN | Todavía no | Destrezas atascadas, o con muchas respuestas y menos de la mitad bien a la primera |
| 3, 4 y 5 | IN o SU | Con apoyo | Destrezas que aprende en los escalones bajos, o que practica sin soltura |
| 6, 7 y 8 | BI o NT | Lo hace | Plata: le salen sin apoyos y mezcladas con otras; o «le sale» en las de práctica |
| 9 y 10 | SB | Lo hace con soltura | Oro y diamante: demostradas en días distintos y confirmadas después |

### 7.2 La fórmula, paso a paso

Todos los números son **(supuesto)**: puntos, pesos, el 40 % de la revisión y los mínimos. Son el punto de partida para que Pablo los mire con sus alumnos.

**Paso 0. Cuándo no hay nota en ningún criterio.**

- Si el ordenador no está marcado como «del centro» en el montaje: lo de casa no cuenta (decisión 14).
- Si el maestro ha apagado la nota en el montaje.
- Si más de la mitad de las respuestas válidas de la ficha son de destrezas de 1.er ciclo. La pantalla dice: «Ha trabajado sobre todo destrezas de 1.er ciclo: el juego no propone nota; los criterios los pones tú». Es la manera de que lo trabajado a nivel de 1.er ciclo no suba la nota de 2.º ciclo y de respetar lo que dice el concepto sobre la adaptación significativa, sin que el juego tenga que saber quién la tiene.

**Paso 1. Qué destrezas entran en la nota de un criterio.** Las del mapa (`datos/mapa-destrezas.json`) que cumplen todo esto:

- dan evidencia de ese criterio en el curso de la ficha (el campo `criterios` del mapa, para «3» o para «4»);
- son de 2.º ciclo y se corrigen solas (tipo «principal» o «práctica»);
- son **del plan de su curso** y de este trimestre o de uno anterior. Para 3.º, las que el mapa pone en 3.º. Para 4.º, las que pone en 4.º y las de 3.º que el mapa dice que vuelven en 4.º (`vuelve_en_cuarto`), en el trimestre en que vuelven.

No entran: lo de 1.er ciclo; lo de otro curso (una destreza de 4.º que el maestro haya abierto a un 3.º, o una de 3.º que no vuelve en 4.º, se ve en el informe pero no cambia la nota); lo de un trimestre posterior; las que solo salen como «practicado» bajo el 6.2; las de cálculo de la ronda que el mapa no liga a ningún criterio; y las que el niño tiene **apartadas** con «Esto aún no lo hemos dado».

**Paso 2. Los puntos de cada destreza (P),** según el estado real que da el motor. Una destreza con **menos de diez respuestas válidas** no tiene puntos y **no se cuenta**: no es un suspenso, es que no hay datos. Así, quien ha llegado a menos destrezas por ir despacio no pierde nota por las que no ha tocado.

| Estado real de la destreza (documento 04, apartado 3.11) | Puntos |
|---|---|
| Atascada (cuenta aunque tenga menos de diez respuestas, porque para atascarse hacen falta al menos ocho); o diez respuestas o más y menos de la mitad bien a la primera y sin ayuda | 2 |
| Aprendiendo, o practicada sin soltura, en el escalón 1 | 3 |
| Lo mismo en el escalón 2 | 4 |
| Lo mismo en el escalón 3, el del currículo | 5 |
| Le sale sin apoyos (plata) en el escalón 1 o 2 | 6 |
| Le sale sin apoyos (plata) en el escalón 3; «le sale» (las de práctica, y las que traía sabidas, con diez respuestas o más); oro «por sacarle brillo» | 7 |
| Pendiente de confirmar (cumple todo lo del oro y le falta el repaso posterior); o plata que cumpliría el oro si no se pidiera respuesta ágil | 8 |
| Dominada (oro con brillo) | 9 |
| Dominada semanas después (diamante) | 10 |

La penúltima fila es la regla **«la nota nunca pide rapidez»**. En las tablas y el cálculo de cabeza, el oro pide respuesta ágil (documento 04, apartado 3.4). La medalla sigue así, pero para la nota esa condición se cambia por la del «modo tranquilo» (tres días distintos), que el motor ya sabe comprobar. Así, al que se sabe las tablas pero va despacio no le cuesta nota la lentitud.

**Paso 3. El peso de cada destreza (w).**

| Destreza | Peso |
|---|---|
| Principal (con medalla) de **este** trimestre | 3 |
| Principal de un trimestre anterior del mismo curso | 2 |
| De práctica (sin medalla), de este trimestre o de uno anterior | 1 |

Es la ponderación que pide la decisión 10: lo principal del trimestre es lo que más cuenta, y lo ya dominado de antes sigue contando, porque la evaluación es continua.

**Paso 4. El día de revisión, dentro de cada destreza.** Si en ese trimestre el niño ha hecho uno o más días de revisión (en pantalla, o en papel y apuntados por el maestro, apartado 3.12), cada destreza revisada tiene además su parte de revisión:

> R = 10 × aciertos ÷ ejercicios de esa destreza, y como poco 1.

Y el valor de la destreza (V) es:

- si tiene puntos y revisión: **V = 0,6 × P + 0,4 × R** (el 40 % se cambia en el montaje: 0, 25, 40 o 50 %);
- si solo tiene puntos: V = P;
- si solo tiene revisión (no llega a diez respuestas en el juego, pero ha hecho al menos tres ejercicios de ella en la revisión): V = R.

La revisión se junta destreza a destreza, y no aparte, para que el rápido y el lento se comparen en lo mismo. Se probó también a hacer una nota del juego y otra de la revisión y mezclarlas al final: castigaba más ir despacio, porque a quien tiene pocas destrezas con datos le quedaba casi solo la revisión, que pregunta también lo que aún no ha practicado (comprobado, apartado 7.5).

**Paso 5. Si hay datos bastantes.** Hace falta que **dos destrezas o más** del criterio tengan valor. Si no, la nota de ese criterio es «sin nota: datos insuficientes». Es la regla del concepto («al menos dos tipos de tarea»), con un añadido: también cuenta como destreza con datos la que se ha revisado al menos con tres ejercicios.

**Paso 6. La nota del criterio.**

> **N = (suma de w × V) ÷ (suma de w)**, con las destrezas que tienen valor.

N se redondea al entero más cercano (los medios, hacia arriba) y queda entre 1 y 10. Al lado va su término (IN, SU, BI, NT o SB) y su grado en palabras.

**Paso 7. Los criterios que nunca tienen nota del juego.** El 6.2, el 7.1, el 7.2, el 8.1 y el 8.2 (apartado 6.6). La pantalla dice «La pones tú». Y los criterios sin ninguna destreza programada en la versión instalada dicen «Sin nota: el juego aún no tiene contenido para este criterio».

**Lo que no entra nunca en la cuenta:** el porcentaje de aciertos; el tiempo de cada respuesta (salvo lo dicho en el paso 2, que va a favor de quien va despacio); ladrillos, chispas, estrellas, lo construido y el título de la calle; lo jugado en casa; el reto con tiempo; lo de 1.er ciclo y lo de otro curso; y las rutinas de pizarra. Las respuestas en pareja sí entran, pero se avisa (apartado 3.12).

### 7.3 Qué destrezas cuentan en cada curso y trimestre

Contado con un programa sobre el mapa de destrezas del 28-11-2026, con la regla del paso 1 (comprobado). «Principales del trimestre» son las que pesan 3. Las cifras de cada criterio son cuántas destrezas pueden entrar en su nota, en todo el mapa y solo con las 24 de la primera calle.

| Curso y trimestre | Principales del trimestre | Destrezas por criterio, en todo el mapa | Solo con la primera calle |
|---|---|---|---|
| 3.º, 1.º | 8 | 1.1: 1 · 1.2: 4 · 2.2: 1 · 5.2: 5 · 6.1: 2 | 1.1: 1 · 1.2: 3 · 2.2: 1 · 5.2: 5 · 6.1: 2 |
| 3.º, 2.º | 6 | 1.1: 2 · 1.2: 6 · 2.2: 3 · 3.1: 1 · 4.2: 1 · 5.1: 1 · 5.2: 12 · 6.1: 6 | 1.1: 1 · 1.2: 4 · 2.2: 1 · 4.2: 1 · 5.1: 1 · 5.2: 8 · 6.1: 3 |
| 3.º, 3.º | 7 | 1.1: 2 · 1.2: 7 · 2.1: 1 · 2.2: 4 · 3.1: 2 · 3.2: 1 · 4.1: 1 · 4.2: 1 · 5.1: 8 · 5.2: 19 · 6.1: 9 | Igual que en el 2.º trimestre |
| 4.º, 1.º | 11 | 1.2: 2 · 2.1: 1 · 2.2: 3 · 2.3: 2 · 4.2: 2 · 5.2: 8 · 6.1: 3 | 1.2: 2 · 2.2: 1 · 2.3: 1 · 4.2: 1 · 5.2: 2 · 6.1: 1 |
| 4.º, 2.º | 5 | 1.1: 1 · 1.2: 3 · 2.1: 1 · 2.2: 6 · 2.3: 3 · 4.2: 2 · 5.2: 10 · 6.1: 7 | 1.1: 1 · 1.2: 2 · 2.2: 1 · 2.3: 1 · 4.2: 1 · 5.2: 2 · 6.1: 2 |
| 4.º, 3.º | 6 | 1.1: 1 · 1.2: 4 · 2.1: 1 · 2.2: 6 · 2.3: 3 · 3.1: 2 · 3.2: 1 · 4.1: 1 · 4.2: 2 · 5.1: 6 · 5.2: 16 · 6.1: 8 | 1.1: 1 · 1.2: 2 · 2.2: 1 · 2.3: 1 · 4.2: 1 · 5.2: 3 · 6.1: 2 |

Tres cosas que se ven en la tabla:

1. **Con la primera calle, un 3.º puede tener nota en cuatro criterios (1.2, 2.2, 5.2 y 6.1)** si hay respuestas bastantes. El 2.2, solo si además del problema de un paso tiene datos del pedido abierto, que llega con la primera calle aunque el mapa no lo cuenta entre sus 24 destrezas; y el pedido abierto solo le sale a quien ya tiene plata en las destrezas base (apartado 6.6). El 1.1, el 4.2 y el 5.1 tienen una sola destreza y se quedan sin nota.
2. **Para un 4.º, la primera calle tal como está casi no da nota:** solo entran las destrezas de 3.º que vuelven en 4.º, y ningún criterio pasa de dos. La decisión 2 de Pablo pide que la primera calle sirva para 4.º desde el principio, con su propia lista de destrezas; esa lista no es de esta sección. La fórmula no cambia: en cuanto el mapa tenga las destrezas de 4.º en la primera calle, entran solas.
3. **En el 1.er trimestre de 4.º el mapa tiene 11 principales,** una más que el tope de diez que fija el propio mapa, porque se suman las 4 propias y 7 que vuelven de 3.º. Está en el apartado 14.

### 7.4 Tres alumnos inventados

Un 3.º, al final del 2.º trimestre, con una jornada semanal: doce jornadas desde el 11 de enero. Los tres hicieron el mismo día de revisión de papel, de doce ejercicios: tres de las tablas del 3, del 4 y del 6, tres de repartir en cajas con resto, tres de dar la vuelta y tres de problemas de un paso. Los perfiles están escritos a mano para que se vean bien las reglas; las cuentas están hechas con el programa de comprobación (apartado 13).

- **Halcón 3** va rápido: unas 30 respuestas por jornada, 292 válidas en el trimestre. Casi todo en oro o diamante.
- **Lince 7** va a ritmo medio: unas 20 por jornada, 184 válidas. Mucha plata, algún oro y una destreza nueva (repartir) todavía en el escalón 2.
- **Búho 12** va despacio: el motor le da turnos cortos de tres clientes desde la segunda jornada, y hace unas 14 respuestas por jornada, 117 válidas. Lo que ha trabajado mucho lo domina (leer y descomponer números, en oro); de lo nuevo del trimestre ha llegado a menos.

| Revisión de papel (aciertos de 3) | Halcón 3 | Lince 7 | Búho 12 |
|---|---|---|---|
| Tablas del 3, del 4 y del 6 | 3 | 3 | 2 |
| Repartir en cajas con resto | 3 | 1 | 1 |
| Dar la vuelta | 3 | 2 | 2 |
| Problema de un paso | 2 | 2 | 1 |

**El criterio 5.2.a, destreza a destreza.** En cada casilla: estado y escalón → puntos P; si se revisó, R; y el valor V con el que entra. «Sin datos» quiere decir menos de diez respuestas: no entra.

| Destreza (peso) | Halcón 3 | Lince 7 | Búho 12 |
|---|---|---|---|
| Tablas del 3, del 4 y del 6 (3) | Oro → 9; R 10; **V 9,4** | Plata, escalón 3 → 7; R 10; **V 8,2** | Aprendiendo, escalón 2 → 4; R 6,7; **V 5,1** |
| Repartir en cajas con resto (3) | Oro → 9; R 10; **V 9,4** | Aprendiendo, escalón 2 → 4; R 3,3; **V 3,7** | Sin datos (5 respuestas); R 3,3; **V 3,3** |
| Tablas del 2, del 5 y del 10 (2) | Diamante → **10** | Oro → **9** | Plata, escalón 3 → **7** |
| Dar la vuelta (2) | Plata, escalón 3 → 7; R 10; **V 8,2** | Plata, escalón 2 → 6; R 6,7; **V 6,3** | Plata, escalón 2 → 6; R 6,7; **V 6,3** |
| ¿Me llega? (1) | Le sale → **7** | Le sale → **7** | Sin datos (0) |
| Leer el reloj (1) | Le sale → **7** | Sin datos (4) | Sin datos (0) |
| Leer un gráfico de barras (1) | Le sale → **7** | Sin datos (0) | Sin datos (0) |
| Juntar una cantidad con monedas (1) | Sin datos (6) | Sin datos (7) | Sin datos (4) |
| **Cuenta** | 113,8 ÷ 13 = 8,75 | 73,3 ÷ 11 = 6,67 | 51,7 ÷ 10 = 5,17 |
| **Nota de 5.2.a** | **9 · SB** | **7 · NT** | **5 · SU** |

**El criterio 1.2.a, igual.**

| Destreza (peso) | Halcón 3 | Lince 7 | Búho 12 |
|---|---|---|---|
| Repartir en cajas con resto (3) | Oro → 9; R 10; **V 9,4** | Aprendiendo, escalón 2 → 4; R 3,3; **V 3,7** | Sin datos; R 3,3; **V 3,3** |
| Leer y descomponer hasta 9 999 (2) | Diamante → **10** | Oro → **9** | Oro → **9** |
| Filas por columnas (2) | Oro → **9** | Plata, escalón 3 → **7** | Sin datos (7) |
| Problema de un paso (2) | Oro → 9; R 6,7; **V 8,1** | Plata, escalón 3 → 7; R 6,7; **V 6,9** | Aprendiendo, escalón 2 → 4; R 3,3; **V 3,7** |
| **Cuenta** | 82,3 ÷ 9 = 9,15 | 56,9 ÷ 9 = 6,33 | 35,5 ÷ 7 = 5,07 |
| **Nota de 1.2.a** | **9 · SB** | **6 · BI** | **5 · SU** |

Las demás destrezas de los tres, para quien quiera repetir la cuenta: Halcón 3 tiene «¿qué operación es?» en diamante, «comparar y ordenar», «igualdad con hueco» y el pedido abierto con «le sale» (10 a 14 respuestas cada una); Lince 7, «¿qué operación es?» en plata y «comparar y ordenar» con 6 respuestas; Búho 12, «¿qué operación es?» en plata en el escalón 2 y nada más con datos.

**Todos sus criterios.**

| Criterio | Halcón 3 | Lince 7 | Búho 12 |
|---|---|---|---|
| 1.1.a | Sin nota: una sola destreza en la primera calle | Igual | Igual |
| 1.2.a | 9,15 → **9 · SB** | 6,33 → **6 · BI** | 5,07 → **5 · SU** |
| 2.2.a | 7,71 → **8 · NT** (problema de un paso y pedido abierto) | Sin nota: datos insuficientes (solo una destreza) | Sin nota: datos insuficientes |
| 4.2.a y 5.1.a | Sin nota: una sola destreza | Igual | Igual |
| 5.2.a | **9 · SB** | **7 · NT** | **5 · SU** |
| 6.1.a | 8,50 → **9 · SB** | Sin nota: datos insuficientes | Sin nota: datos insuficientes |
| 2.1, 3.1, 3.2, 4.1 | Sin contenido en la primera calle | Igual | Igual |
| 6.2, 7.1, 7.2, 8.1, 8.2 | La pone el maestro | Igual | Igual |
| Media de los que tienen nota (solo informativa) | 8,75 | 6,5 | 5,0 |
| Si la nota saliera del porcentaje de aciertos | 9 | 9 | 8 |

**Lo que enseñan los tres:**

- **La nota distingue:** 9, 7 y 5 en el mismo criterio, donde el porcentaje habría dado 9, 9 y 8.
- **Ir despacio no resta.** Búho tiene leer y descomponer números en oro igual que Lince, y la destreza le da los mismos 9 puntos, aunque le haya costado más jornadas y la mitad de respuestas. Sus cuatro destrezas sin datos del 5.2 no le cuentan como suspensas: si contaran con 0, su 5,17 bajaría a 3,7 (4 · IN). Y sus turnos cortos valen lo mismo que los normales.
- **Lo que resta es no dominar.** El 5 de Búho sale de las tablas del 3, del 4 y del 6, que aún trabaja en el escalón 2, y de que en la revisión acertó uno de tres repartos. El 7 de Lince, del reparto en el escalón 2 y de la misma revisión floja en repartir. Si Búho llega a plata en el escalón 3 de las tablas del 3, del 4 y del 6 y acierta tres de tres en la revisión, su 5,17 sube a 6,11 (6 · BI) sin hacer ni una respuesta más en las otras destrezas (cálculo).
- **Por qué hace falta la revisión.** Sin ella, los tres tendrían nota igualmente en el 1.2 y en el 5.2, porque tienen dos destrezas o más con datos; pero Búho sacaría un 7 en el 1.2, más que Lince (6), porque solo contarían las dos destrezas que ha trabajado mucho (leer números, en oro, y el problema de un paso). La revisión pregunta a todos lo mismo, también el reparto que Búho aún no ha practicado, y lo deja en 5. Con pocos datos, la parte del juego sola se fía demasiado de lo poco que hay (cálculo con el mismo programa).

### 7.5 Lo que da con los alumnos robot

Se ha aplicado la fórmula a los perfiles que deja **el motor de verdad** (`dominio/motor.js`) con los alumnos robot de la simulación del documento 04: un 3.º en el 2.º trimestre, una jornada semanal durante 12 semanas y, al final, un día de revisión de doce ejercicios como el del apartado anterior, en el que cada robot acierta con la probabilidad que de verdad tiene en el escalón alto de cada destreza. 300 trimestres por robot (comprobado). Además de los tres robots de siempre, hay dos de control: **«medio que va despacio»** aprende igual que el medio, pero tarda 60 segundos por cliente y hace 14 respuestas por jornada; y **«rápido que adivina»** contesta tanto como el rápido pero responde a ciegas una de cada tres veces.

| Robot | Respuestas en el trimestre | Acierto a la primera | Lo que sabe de verdad de las destrezas del 5.2 | Nota de 1.2 | Nota de 5.2 | 6.1: cuántos tienen nota y la media |
|---|---|---|---|---|---|---|
| Rápido | 360 | 94 % | 84 % | **8,5** | **8,4** | 92 % · 8,7 |
| Medio | 240 | 90 % | 57 % | **6,0** | **4,9** | 34 % · 7,5 |
| Lento (turnos cortos) | 169 | 83 % | 26 % | **3,5** | **2,2** | 2 % · 5,1 |
| Medio que va despacio | 168 | 89 % | 55 % | **5,3** | **4,4** | 18 % · 6,7 |
| Rápido que adivina | 360 | 77 % | 54 % | **5,0** | **4,0** | 3 % · 7,3 |

Las notas de 1.2 y de 5.2 son la media de los trimestres; las tienen el 97 % o más de los trimestres de cada robot, gracias a la revisión.

Lo que dicen los robots:

1. **La nota sigue a lo que se sabe de verdad,** no al porcentaje: el porcentaje va del 83 al 94 %, la nota del 5.2, del 2,2 al 8,4, en el mismo orden que el saber real.
2. **Ir despacio con lo mismo aprendido cuesta poco:** entre 0,5 y 0,7 puntos (medio frente a «medio que va despacio»), y parte de esa diferencia es que, con menos respuestas, aprende algo menos (55 % frente a 57 %). **No dominar cuesta mucho más:** el lento saca 2,5 puntos menos que el medio en el 1.2 y 2,7 en el 5.2. Y contestar mucho sin saber no sube la nota: el que adivina saca menos que el medio.
3. **Sin días de revisión, casi no hay nota.** Con el juego solo, el medio tiene nota del 5.2 en el 28 % de los trimestres, el «medio que va despacio» en el 5 % y el lento en el 2 %. Es lo que ya decía el documento 04: con una jornada semanal, la mitad de las destrezas acaban el trimestre con datos insuficientes. **La nota automática necesita al menos un día de revisión por trimestre.**
4. **Un solo día de revisión mete ruido.** Con el mismo perfil del alumno medio y 500 revisiones distintas, la nota del 5.2 sale 4 el 7 % de las veces, 5 el 24 %, 6 el 36 %, 7 el 25 % y 8 el 6 %: un punto arriba o abajo es normal. Con dos días de revisión, sale 5 o 6 en el 87 % de los casos. Por eso conviene hacer dos por trimestre y por eso la nota es una propuesta que el maestro mira.
5. **La regla «la nota nunca pide rapidez» no cambia nada en la simulación,** porque los robots contestan las tablas a buen ritmo. Se deja porque cuesta poco y protege al niño real que va despacio.
6. **Qué se probó y se descartó** (las mismas 200 o 300 repeticiones): mezclar al final una nota del juego y otra de la revisión hacía que el «medio que va despacio» sacara 1,5 puntos menos que el medio en el 1.2; juntarlas destreza a destreza lo baja a 0,7. Contar como sabidas, con 7 puntos, las destrezas que el motor da por sabidas con menos de diez respuestas apenas movía la media (una décima), así que no se cuentan, como dice el motor.

El alumno robot es inventado: estas cifras sirven para comparar reglas entre sí, no para saber qué notas sacará una clase.

### 7.6 Lo que el maestro ve, cambia y copia

- **Dónde:** en la pantalla «Notas del trimestre» de cada ficha (apartado 3.12), en el ordenador de ese niño.
- **Qué cambia:** la nota de cualquier criterio, a otro número del 1 al 10 o a «sin nota», y también pone nota a los criterios que el juego no puntúa. Cambiar una nota no toca el perfil ni las medallas del niño: el juego no aprende de la corrección.
- **Qué se guarda:** solo lo que decide el maestro, con su día y con la nota que proponía el juego en ese momento (apartado 5, parte H).
- **Por trimestre:** la nota de un trimestre se calcula con el estado del día en que se mira. Lo que no se pierde es lo que el maestro marca como copiado.

### 7.7 Avisos que hay que dar a Pablo sin rodeos

1. **Con una sesión semanal, sin días de revisión, la nota automática estará casi siempre vacía.** Con uno, habrá nota en dos o tres criterios por niño en la primera calle; con dos, la nota es más fiable.
2. **La nota tiene un punto de ruido.** Es una propuesta: el maestro la conoce y la corrige.
3. **Con la primera calle, como mucho cuatro criterios** (1.2, 2.2, 5.2 y 6.1) pueden tener nota en 3.º; en 4.º, casi ninguno hasta que exista la lista de 4.º.
4. **Algunas destrezas principales no dan nota de ningún criterio:** «sumar y restar de cabeza hasta 100», «resta con llevadas hasta 999» y las demás de cálculo de la ronda de obra, porque el mapa no las liga a ningún criterio (el vínculo oficial las manda al 6.2, que el juego no puntúa). Se ven en el informe con su medalla. Es una pregunta para Pablo.
5. **En pareja, el juego no sabe quién teclea** (apartado 10.5). Esas respuestas cuentan, con la marca «Mucho en pareja».
6. **Pasarla a Séneca sigue siendo a mano,** ficha a ficha, con la hoja de papel (apartado 7.8). Son unos 50 minutos por trimestre para pasar por los ordenadores, más el tecleo en Séneca (supuesto, sin medir).

### 7.8 Cómo se copia a Séneca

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
| **En papel** | La hoja nueva `imprimibles/hoja-de-notas-para-seneca.html`: una para 3.º y otra para 4.º, con **28 filas numeradas del 1 al 28** y una columna por criterio que el juego puede llegar a puntuar. El maestro escribe cada alias en la fila de su número de lista (lo saca de su lista de carnés) y copia ahí las notas de la pantalla. Así la hoja queda en el orden de la lista sin que el número de lista entre nunca en el juego |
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
| De qué | De hasta seis destrezas que el maestro elige entre las que tienen contenido programado. Por defecto, cuatro destrezas principales del trimestre, con tres ejercicios cada una |
| Dificultad | Fija e igual para todos: de cada destreza, un ejercicio del escalón 2 y el resto del escalón 3, que es el que marca el currículo |
| Los números | Distintos en cada pantalla o en cada hoja, para que no se copie. Salen de una semilla: en pantalla, el número del ordenador y la fecha; en papel, cuatro versiones (A, B, C y D), cada una con su hoja de soluciones |
| El orden | El mismo para todos, con los tipos mezclados |
| Ayudas | Ninguna: ni «Ayuda», ni «Enséñame uno», ni consecuencia a la vista, ni revancha, ni «Esto aún no lo hemos dado» |
| Reloj | Ninguno |
| Premio | Ninguno: ni ladrillos, ni chispas, ni estrellas, ni medallas, ni bombillas |
| Qué ve el niño al acabar | «Has terminado la revisión.» Sin puntuación en pantalla: la da el maestro si quiere |
| Dónde queda | En la parte E del informe, aparte. La de pantalla se apunta sola; la de papel la apunta el maestro, destreza por destreza, en «Notas del trimestre» (3.12). **No escribe en el perfil de aprendizaje:** el motor no la usa para medallas ni para elegir cuentas |
| Para qué cuenta | **Para la nota automática** del trimestre en que se hace (decisión 10): dentro de cada destreza revisada pesa el 40 % (apartado 7.2, paso 4), y una destreza revisada con tres ejercicios o más cuenta como destreza con datos aunque en el juego no llegue a diez respuestas. El maestro puede bajar ese peso o quitarlo en el montaje |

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

Pablo ha dicho que habrá un ordenador por alumno o por parejas «según el día» (decisión 1). Así que este modo es **un caso normal desde la primera calle** (entrega 1a), no un remedio para cuando falta un ordenador: una misma clase jugará unas semanas sola y otras en pareja, y todo lo de este documento (resguardo, informe y nota) tiene que funcionar en los dos casos. Pablo ha dicho también que en los ordenadores se entra **con un usuario por niño**, y eso cambia cómo se guarda lo de la pareja.

### 10.1 Cómo se entra

1. **La pareja abre el ordenador con el usuario de uno de los dos.** Lo llamamos el **anfitrión**; el otro es el **invitado**. Mientras no se sepa cómo guardan los ordenadores del centro (concepto, apartado 11.1), la memoria del navegador es distinta para cada usuario: la ficha de siempre del invitado no está en el usuario del anfitrión.
2. En la pantalla de entrada, el anfitrión elige su ficha y pulsa **«Hoy somos dos»**.
3. El juego pregunta: «¿Quién es tu compañero o compañera?». El invitado elige su ficha si ya tiene una en este usuario, o crea una **ficha de visita** con su mismo alias y su misma figurita. La ficha de visita es una ficha normal, con una marca: «visita en el usuario de Lince 7».
4. Empieza la jornada de la pareja. No hace falta el maestro.

**Lo que se recomienda en el aula (supuesto, por probar):** que las parejas de los días de parejas sean siempre las mismas y entren siempre con el usuario del mismo anfitrión. Así cada niño tiene como mucho dos fichas (la suya y, si es invitado, una de visita) y el barrio de la pareja es siempre el mismo. El guion de sesión lo dice así (imprimible `guion-sesion-40-minutos.html`).

Si la comprobación de los ordenadores encuentra un usuario común, o que cada niño puede entrar con su usuario en cualquier ordenador y su perfil le sigue (la cuarta salida, apartado 11), el paso 1 cambia: con un usuario común las dos fichas están en el mismo sitio y no hay ficha de visita; con perfiles que viajan, la ficha de visita sigue existiendo, porque la pareja solo puede entrar con uno de los dos usuarios.

### 10.2 De quién es cada cosa

| Pieza | De quién es en el modo de parejas |
|---|---|
| El barrio | **De la pareja.** Es una partida aparte, con el nombre de los dos alias («Lince 7 y Búho 12»), guardada en el usuario del anfitrión. La primera vez empieza como una partida de rescate: con los lugares que el calendario de la clase ya ha abierto |
| Las cuentas | De cada uno. Cada turno, cada pedido, cada ronda y cada cuenta de la gestión es de **uno** de los dos, y lleva sus destrezas y su escalón |
| El perfil de aprendizaje y las medallas | De cada uno. Lo del anfitrión va a su ficha de siempre; lo del invitado, a su ficha de visita. Todo marcado como «en pareja» |
| El informe y la nota | Por ficha. **El invitado tiene dos:** el de su ficha de siempre y el de su ficha de visita. Cada uno calcula su nota con lo suyo, y la pantalla «Notas del trimestre» de las dos avisa: «Tiene otra ficha de visita en el usuario de Lince 7: sus notas están por separado». Las fichas no se juntan nunca (es la misma regla que la partida de rescate, apartado 3.6). El maestro mira las dos y decide; lo normal es que la de visita diga «datos insuficientes» y la de siempre lleve casi todo |
| Las decisiones de compra | De los dos. Se hablan |
| El resguardo | Uno para cada uno |

### 10.3 Cómo se turnan

- **Turno a turno.** Al empezar una actividad, una franja a todo lo ancho dice de quién es: «Le toca a Lince 7. Búho 12 comprueba en el cuaderno». La figurita de quien responde está en el mostrador.
- **Se alterna sola.** La siguiente actividad, del tipo que sea, es del otro. No se puede hacer dos seguidas, salvo que el compañero pulse «Paso».
- **El tope de paga es del barrio:** cuatro turnos y dos pedidos por jornada entre los dos. Cada uno hace, por tanto, unos dos turnos y un pedido: la dosis de cada uno se parte por dos, como dice el concepto.
- **Las estrellas son del barrio:** la de mostrador pide dos turnos bien atendidos en dos lugares distintos, que pueden ser uno de cada uno; la del tablón, un pedido; la de mejora se gana cuando cualquiera de los dos acierta a la primera su hueso de la jornada anterior. (supuesto)
- **Los talleres de tarde** también se alternan: una tanda cada uno.
- **Lo que es privado no sale en pareja,** porque los dos miran la misma pantalla: ni «Mi libreta», ni el cartel del taller recomendado a uno de los dos (decisión 11: «sin que nadie más lo vea»), ni la puerta del reto con tiempo (decisión 13: es privado). El cartel del taller recomendado a la clase sí sale.

### 10.4 El timbre

Un solo resumen con las cuentas de los dos y, debajo, las líneas de cada uno con su alias. Cada niño copia las suyas en su tira. Los dos ven el hueso del otro: sentados juntos no tiene arreglo, y el hueso nombra una destreza, no un número de fallos.

### 10.5 Lo que se pierde y lo que hay que vigilar

1. **La mitad de la dosis.** Con 15 respuestas por jornada para los dos, cada uno hace siete u ocho. El informe tardará el doble en tener datos, y la nota también: en las semanas de parejas, la revisión pesa más en la nota porque el juego tiene menos destrezas con diez respuestas.
2. **El juego no sabe quién teclea.** Si el rápido responde por los dos, las medallas del lento serán falsas. Por eso el informe cuenta aparte las respuestas «en pareja» de cada destreza y la nota lleva la marca «Mucho en pareja» cuando más de la mitad de lo que la sostiene se hizo así. No se descuentan: se dicen. Restarlas castigaría a quien no tiene ordenador propio ese día.
3. **«Mi libreta» no se abre** en el modo de parejas: las medallas de cada uno no se enseñan con el otro al lado.
4. **Varias fichas y varios barrios por niño.** Quien unos días juega solo y otros en pareja tiene su barrio y el de la pareja, y cada jornada hace crecer solo uno. Si es invitado, además su trabajo de esos días queda en una ficha de visita, separada de la suya. Si cambia de pareja o de anfitrión, tiene más. Esto debilita el «este barrio es mío», que es la promesa del juego, y parte en dos el informe y la nota del invitado. Es el punto más flojo del modo; las alternativas están en las preguntas (apartado 15).

---

## 11. Si falta una pieza

Los siete casos de la tabla del concepto, con lo que hace el juego, lo que hace el maestro y lo que se pierde.

| Falta | Qué hace el juego | Qué hace el maestro | Qué se pierde |
|---|---|---|---|
| **El maestro** (hay sustituto) | Nada especial: se juega una jornada normal con el plan por defecto o con el montaje que ya tenga el ordenador. El timbre suena solo a los 25 minutos | El sustituto solo necesita el acceso directo del escritorio y, si quiere, el guion de una hoja. No necesita la clave de la zona | El tema de la semana, si nadie lo dice. Las tiras, si nadie las reparte: las dos líneas se copian en el cuaderno |
| **El proyector** | Nada: la página de pizarra ni siquiera existe hasta la entrega 1b | Hace las rutinas con la hoja de papel y la pizarra de tiza | Nada. La hoja está pensada para leerla en voz alta |
| **Los ajustes de montaje** | Cada ordenador sigue el plan de 3.º y cuenta las semanas desde su primera jornada | Nada, o hacer el montaje más adelante: poner entonces la fecha de inicio no quita nada a nadie | Si los ordenadores se estrenaron en días distintos, sus llaves no irán a la vez. Un grupo de 4.º jugará con cuentas de 3.º hasta que alguien cambie el curso. El carné no enseña número de ordenador |
| **Tiempo: la sesión se corta** | Cerrar el juego equivale a un timbre: guarda. Al volver, ese día u otro, enseña el resumen pendiente y la jornada sigue donde quedó, con sus minutos sin gastar. La cuenta o el turno abiertos se pueden terminar y se pagan | Dice «cerrad» y ya está. No hace falta tocar el timbre | El resguardo de ese día llega con retraso: se copia al volver |
| **Un ordenador por niño** (algunos días, según Pablo) | Modo de parejas (apartado 10): «Hoy somos dos», con el usuario del anfitrión | Decide las parejas, mejor fijas y con el mismo anfitrión. Conviene que no sean siempre un rápido con un lento | La mitad de la dosis de cada uno, la limpieza de la evidencia y, para el invitado, que su trabajo de esos días queda en una ficha de visita aparte |
| **El mismo ordenador de siempre** | Depende de la comprobación del apartado 11.1 del concepto, que sigue sin hacer. Pablo ha dicho que se entra con un usuario por niño y no sabe si cada niño se sienta siempre en el mismo, así que la comprobación se hace entrando con el usuario de un alumno y probando ese mismo usuario en otro ordenador. Mientras tanto: el niño busca su ficha por el número de ordenador de su carné; si no puede sentarse ahí, partida de rescate | Guarda las tarjetas de los carnés y crea la partida de rescate desde la zona del maestro | Con una partida de rescate se pierden las medallas y el barrio anteriores. Si pasa a menudo, el repaso con días de por medio deja de funcionar, el informe no llega a tener datos y la nota se queda en la revisión |
| **…pero el perfil del usuario viaja por la red** (la cuarta salida: si el centro guarda el perfil de cada usuario en un servidor, la memoria del navegador le sigue a cualquier ordenador) | Nada especial: el niño entra con su usuario donde se siente y encuentra su ficha. Es la mejor salida de las cuatro | El montaje se hace una vez por usuario, no por ordenador (apartado 14, punto 2) | Nada, salvo lo del modo de parejas: el invitado sigue dejando su trabajo en una ficha de visita (apartado 10.1) |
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
| 2. El número de lista y quién es cada alias, fuera del juego | Van en la tarjeta del carné y en la «Lista de carnés», que son de papel. La hoja de notas para Séneca lleva las filas numeradas del 1 al 28 para que el maestro escriba cada alias en la fila de su número de lista, en papel: el juego no guarda ningún número de lista (apartado 7.8). Las fichas no llevan clave por defecto; si se enciende, el maestro la quita desde «Fichas» | El informe y el guardado no tienen ningún campo fuera de la lista cerrada del apartado 5 |
| 3. Nada a terceros | Las hojas imprimibles no cargan nada de fuera: ni tipografías, ni imágenes, ni programas | Ningún archivo del juego ni de los imprimibles contiene una dirección de otro sitio |
| 4. Sin fotos, voz ni cámara | Nada de esta sección las usa. El código QR para recoger informes queda fuera hasta su prueba | — |
| 5. En pantalla proyectada, solo datos de clase | La página de pizarra (1b) no tiene partida. No existe ninguna pantalla comparativa. El guion dice que no se proyecta la pantalla de ningún niño | La página de pizarra no lee nada de lo guardado |
| 6. Todo se puede borrar | «Borrar esta ficha», «Borrado de fin de curso» y, en casa, «Borrar la partida de este ordenador» | Las cuatro pruebas del apartado 3.10 |
| 7. Ningún código tecleado vale para nota | Esta sección no usa ningún código. La revisión se abre desde la zona o va en papel. La nota se calcula en el ordenador donde está la ficha, con lo que ha pasado en ese ordenador, y ningún código del barrio la lleva | El código del barrio no tiene ningún campo de la parte H del informe |
| 8. Los datos de la clase, solo en un ordenador del centro | La franja fija de la zona, el aviso antes de descargar y el borrador de aviso a la dirección. Es una norma de uso: una página web no puede saber dónde está | — |

Además, del documento de privacidad: un alias con resultados es dato personal mientras el maestro sepa de quién es. Por eso los imprimibles incluyen un borrador de aviso a la dirección y otro de nota a las familias, y los dos dicen lo que el juego guarda y dónde.

---

## 13. Lo que se ha comprobado

Las filas marcadas «2.ª pasada» se ejecutaron en la segunda pasada del 29-11-2026, con el mapa de destrezas y el motor tal como estaban ese día, y no se han vuelto a repetir. Las marcadas «3.ª pasada» se han ejecutado en la tercera, el mismo día, después de las decisiones de Pablo. Los programas de comprobación de las tablas, del informe y de la nota son de un solo uso y no se han dejado en el repositorio (la fórmula de la nota, para quien programe, está escrita en el anexo); la herramienta de las hojas sí (`imprimibles/comprobar-hojas.js`).

| Qué | Cómo | Resultado |
|---|---|---|
| Los textos de los criterios son los oficiales (2.ª pasada) | Un programa los copia del archivo del repositorio de normativa | 16 criterios de 3.º y 17 de 4.º. Los 16 que comparten número tienen texto distinto en cada curso |
| Los códigos de criterio del mapa existen (2.ª pasada) | El mismo programa cruza el mapa con el archivo oficial | Ningún código inventado; ningún criterio oficial sin destreza; ninguna destreza de 1.er ciclo con criterio de 2.º ciclo |
| Las tablas del apartado 6 (2.ª pasada) | Las escribe el programa | 60 filas en 3.º y 95 en 4.º. Tres destrezas cambian de criterio entre cursos. Las 33 filas de criterios y las 155 de tipos de tarea coinciden con el mapa del 28-11-2026 |
| Cuántos tipos de tarea tiene cada criterio (2.ª pasada) | Recuento del programa | Con la primera calle: dos o más en 1.2, 2.2, 5.2 y 6.1; uno en 1.1, 4.2 y 5.1 (y en 2.3 en 4.º); ninguno que se corrija solo, nunca, en 6.2, 7.1, 7.2, 8.1 y 8.2 |
| Nombres de destreza para el resguardo (2.ª pasada) | Recuento sobre el mapa | 9 de las 24 de la primera calle pasan de 32 letras; el mapa no tiene nombre corto |
| Bombillas del cartel (2.ª pasada) | Calculado | 25 × 2 + 2 × 5 = 60 por semana; 60 × 12 = 720 por capítulo |
| Las frases de «siempre, a veces o nunca» (2.ª pasada) | Un programa prueba cada frase con todos los números naturales del 0 al 199 (del 0 al 99 en los productos) y cada tabla del × 1 al × 10 | Los 10 veredictos son correctos |
| Cada cuenta escondida de las hojas dice lo mismo que el texto visible (2.ª pasada) | Un programa cruza los números de cada cuenta con el texto que tiene al lado; lo que no casa se ha repasado a mano | De 149 trozos de texto con cuenta, 85 casan solos; los otros 64 se han leído uno a uno |
| **La escala de la nota es la oficial** (3.ª pasada) | Lectura del PDF oficial que guarda el repositorio de normativa (BOJA núm. 104, de 2 de junio de 2023), pasado a texto | Orden de 30 de mayo de 2023, artículo 12.5 (términos IN, SU, BI, NT, SB), artículo 12.6 («Insuficiente (IN): 1, 2, 3 o 4. Suficiente (SU): 5. Bien (BI): 6. Notable (NT): 7 u 8. Sobresaliente (SB): 9 o 10») y artículo 10.5 (los criterios «tendrán el mismo valor») |
| **Qué destrezas cuentan en la nota, por curso y trimestre** (3.ª pasada) | Un programa aplica la regla del paso 1 (apartado 7.2) al mapa | La tabla del apartado 7.3. En el 1.er trimestre de 4.º salen 11 principales, una más que el tope del mapa |
| **La nota de los tres alumnos del apartado 7.4** (3.ª pasada) | Un programa con la fórmula del apartado 7.2, sobre los perfiles escritos a mano | Halcón 3: 9, 8, 9 y 9 en 1.2, 2.2, 5.2 y 6.1. Lince 7: 6 en 1.2 y 7 en 5.2. Búho 12: 5 y 5. Las cuentas destreza a destreza de la tabla del 5.2 salen del mismo programa. Sin revisión, Búho sacaría 7 en el 1.2 |
| **La nota con el motor de verdad y los alumnos robot** (3.ª pasada) | La simulación del documento 04 (`herramientas/simular-aprendizaje.js`, que usa `dominio/motor.js`), 300 trimestres por robot, un día de revisión al final, y la fórmula aplicada a los perfiles que deja el motor | La tabla del apartado 7.5: rápido 8,5 y 8,4; medio 6,0 y 4,9; lento 3,5 y 2,2; «medio que va despacio» 5,3 y 4,4; «rápido que adivina» 5,0 y 4,0 (criterios 1.2 y 5.2). Sin revisión, nota del 5.2 en el 28 %, el 5 % y el 2 % de los trimestres del medio, el «medio que va despacio» y el lento |
| **Las variantes descartadas** (3.ª pasada) | La misma simulación, 200 trimestres por robot, cambiando una regla cada vez | Mezclar al final la nota del juego y la de la revisión: el «medio que va despacio» saca 1,5 menos que el medio en el 1.2 (con la fórmula elegida, 0,7). Contar lo «sabido de antes» con menos de diez respuestas: una décima de diferencia. Pedir o no rapidez para la nota: ninguna diferencia con estos robots |
| **El ruido de un día de revisión** (3.ª pasada) | Un mismo perfil del robot medio con 500 revisiones distintas | Nota del 5.2: 4 (7 %), 5 (24 %), 6 (36 %), 7 (25 %), 8 (6 %), 9 (1 %). Con dos revisiones: 5 o 6 en el 87 % |
| **Tamaño del informe con los campos nuevos** (3.ª pasada) | Un informe de ejemplo con datos inventados y la lista cerrada del apartado 5 | 25 687 bytes como texto y 1 631 comprimido; el comprimido no es de fiar porque los datos inventados se repiten mucho |
| **Las hojas imprimibles** (3.ª pasada) | `node imprimibles/comprobar-hojas.js --a4`, que repasa las cuentas, abre cada hoja con el navegador Chromium, la mide y la fotografía | 10 archivos, 21 hojas de 210 × 297 mm y 214 cuentas, todo cierto; ningún número con decimales ni mayor de 9 999; al imprimir sale una página por hoja; la letra más pequeña es de 7,6 puntos. Las cuatro hojas cambiadas o nuevas tienen entre 3,4 y 10,6 mm libres antes del pie, y sus cinco capturas se han mirado una a una |
| Lo que el motor ya da para la nota (3.ª pasada) | Lectura de `dominio/motor.js` | El estado real de cada destreza con su escalón y sus respuestas válidas (`informe`), los aciertos limpios de cada destreza (`limpios` en el perfil) y la comprobación del oro sin pedir rapidez (`cumpleCriteriosDeOro` con el modo tranquilo), que es la que usa la regla «la nota nunca pide rapidez» |

**Lo que no se ha comprobado:** que los puntos, los pesos y el 40 % den notas que Pablo reconozca en sus alumnos (es lo primero que hay que mirar con él, con alumnos de verdad); que un maestro haga el montaje en diez minutos por sala; que pase la ronda de notas de 25 fichas en unos 50 minutos; que un niño de ocho años copie dos líneas en la tira en menos de un minuto; que las hojas salgan igual en la impresora del centro (se han medido con un navegador, no impresas); cómo enseña Séneca los códigos de los criterios de Primaria, en qué orden salen los alumnos y si admite número o solo términos (la investigación lo deja pendiente de una cuenta docente); y nada de lo que depende de cómo guardan los ordenadores del centro, incluido el modo de parejas con un usuario por niño.

---

## 14. Lo que no encaja del concepto y la salida que se ha tomado

Ninguna de estas salidas cambia una decisión del concepto ni de Pablo. En cada punto se ha tomado la lectura más prudente.

| N.º | Lo que dice el concepto (o Pablo) | Por qué no encaja | Salida tomada |
|---|---|---|---|
| 1 | Se propone un grado si el criterio tiene «al menos dos tipos de tarea con diez respuestas válidas» (9). El juego da evidencia fiable de 1.1, 1.2, 2.2, 5.2 y 6.1 | Con la primera calle, el 1.1 solo tiene un tipo de tarea y el 2.2 depende del pedido abierto. Con una jornada semanal, la mitad de las destrezas no llega a diez respuestas en un trimestre | Se mantiene la regla de dos destrezas. Para la nota, una destreza revisada con tres ejercicios o más cuenta también como destreza con datos, porque la decisión 10 manda usar los días de revisión (apartado 7.2, paso 5) |
| 2 | El montaje se hace «una vez por ordenador», unos diez minutos por sala (9) | Pablo dice que se entra con un usuario por niño. La memoria del navegador es distinta para cada usuario: el montaje habría que hacerlo en cada usuario de cada ordenador, y lo mismo el borrado. Y sin el montaje («del centro») no hay nota | No se cambia nada. Sin montaje, el juego funciona con el plan por defecto, pero no da nota. El archivo de ajustes de la clase, que el concepto deja para un prototipo, pasa a ser lo que decide si el montaje es posible |
| 3 | El montaje fija un curso y una fecha de inicio por ordenador (9) | Una sala que usen un 3.º y un 4.º no puede tener los dos. El concepto no prevé varias clases en un ordenador | Con un usuario por niño deja de ser problema: el montaje va por usuario. Con usuario común, una sala sirve a una clase. Es una pregunta para Pablo |
| 4 | El modo de parejas juega con «dos fichas abiertas que se turnan, cada una con sus cuentas y su perfil, sobre un barrio que es de la pareja» (9) | Pablo dice que habrá parejas según el día y que hay un usuario por niño. Con un usuario por niño, la ficha de siempre del invitado no está en el usuario del anfitrión | El invitado usa una ficha de visita en el usuario del anfitrión, y su informe y su nota quedan en dos sitios (apartado 10). Se recomiendan parejas fijas con anfitrión fijo. Las alternativas, en las preguntas |
| 5 | «Evidencias, no nota automática» (9 y decisión 11 del concepto) | Pablo quiere una nota automática (decisión 10) | La decisión de Pablo manda: nota automática completa (apartado 7). Los grados en palabras siguen, como franjas de la misma nota |
| 6 | Los días de revisión «solo cuentan si él lo decide» (9) | La decisión 10 dice que la nota sale también de ellos | Cuentan por defecto, con un 40 % dentro de cada destreza revisada, y el maestro puede quitarlos en el montaje (3.2) |
| 7 | El oro de las tablas y del cálculo de cabeza pide «respuesta ágil» (8) | La decisión 10 pide que la nota no castigue ir despacio | La medalla no se toca. Para la nota, esa condición se cambia por la del modo tranquilo (apartado 7.2, paso 2) |
| 8 | El resguardo da «mi hueso de hoy» y, si lo hay, «pide ayuda con…» o «he apartado…» (9) | No dice qué sale si el mismo día hay las dos cosas, ni si la jornada no tuvo cuentas. Y los nombres de las destrezas no caben en un renglón | Dos líneas como mucho; el atasco va antes; se añade «Hoy no he hecho cuentas.»; hace falta un nombre corto por destreza en el mapa (apartado 4.2) |
| 9 | La hoja de ajustes por ficha y el informe llegan con la entrega 1b (12.1) | En la 1a el maestro no puede marcar nada, y no hay nota | En la 1a los turnos cortos los decide solo el motor y no hay nota automática: solo el resguardo (apartado 2) |
| 10 | «La familia puede bajar el tope en casa» (7 y 11.3) | No dice dónde, y la zona del maestro tiene clave | Una puerta «Para la familia» con cuatro ajustes, que desaparece en los ordenadores del centro (apartado 3.0) |
| 11 | El día de revisión tiene «números distintos en cada pantalla» (9) y ningún código tecleado vale para nota (11.2) | Sin código no hay forma de abrir la revisión en 25 pantallas a la vez | La revisión imprimible es la principal; sus aciertos los apunta el maestro en «Notas del trimestre» (3.12). En pantalla se abre ordenador por ordenador (apartado 8) |
| 12 | Cada pantalla dice cuántas bombillas se colorean y hay un cartel de papel (9) | No dice cuántas, y con cualquier número razonable salen cientos | Dos por jornada y cinco por rutina, y un cartel por tramos de diez, que queda pendiente (apartado 9.4) |
| 13 | El informe incluye «los minutos con tarea» (9) y el tiempo «no se enseña nunca» (8) | Podría leerse como una contradicción | El tiempo que no se enseña es el de cada respuesta. Los minutos con tarea de la jornada sí van en el informe, siempre junto al número de respuestas, y no entran en la nota |
| 14 | Pablo da «cada año un curso distinto» (decisión 2) | Las rutinas de pizarra y la prueba corta impresas son de 3.º, 2.º trimestre. Y con el mapa de hoy, la primera calle casi no da nota a un 4.º | La nota ya funciona para los dos cursos y la hoja de notas trae una cara para cada uno. La lista de destrezas de 4.º de la primera calle no es de esta sección; en cuanto exista, entra sola en la nota. Las rutinas y la prueba de 4.º quedan pendientes (`imprimibles/README.md`) |
| 15 | Pablo quiere el reto con tiempo; el concepto no dice si el maestro puede apagarlo | Es la única pantalla con reloj, y en una clase concreta puede no convenir | Un interruptor en el montaje, encendido por defecto, y fuera del informe y de la nota (3.2) |
| 16 | La investigación de Séneca recomienda guardar en el juego un número de lista por alias, para sacar la tabla en el orden de Séneca | La regla 2 de privacidad del concepto dice que el número de lista no entra en el juego | No entra. La hoja de notas de papel tiene las filas numeradas y el maestro escribe cada alias en la suya (apartado 7.8) |
| 17 | El panel de toda la clase solo existe si se recogen 25 informes en cinco minutos (9) | Sin panel, la nota se mira ficha a ficha, en el ordenador de cada niño | Se acepta: unos 50 minutos por trimestre (supuesto). Si el panel llega a existir, la tabla para Séneca sale en un archivo (7.8) |
| 18 | Unas diez destrezas principales por trimestre (8), y el mapa fija ese tope | En el 1.er trimestre de 4.º, con las que vuelven de 3.º, son 11 | No se toca el mapa, que no es de esta sección. La nota funciona igual; se avisa (7.3) |
| 19 | El mapa no liga a ningún criterio las destrezas de cálculo de la ronda (02) | Hay destrezas principales, con medalla, que no dan nota de ningún criterio | Se ven en el informe con su medalla, sin nota. Es una pregunta para Pablo (7.7) |

---

## 15. Preguntas para Pablo

Con la opción recomendada en negrita. Si no hay respuesta, se sigue con la recomendada.

| N.º | Pregunta | Opciones |
|---|---|---|
| 1 | ¿Revisas la tabla de criterios (apartado 6) con tu programación delante? Sobre todo, que el 5.2 reciba casi todo | **Sí, antes de programar el informe.** Es la única pieza que no puede decidir nadie más, y la nota sale de ella |
| 2 | Con los tres alumnos del apartado 7.4 delante: ¿te parecen razonables sus notas (9, 7 y 5 en el 5.2)? ¿Cambiarías los puntos de algún estado? | **Mirarlo con tres alumnos tuyos de verdad** en cuanto haya informe: es la única forma de saber si la escala se parece a la tuya |
| 3 | ¿Cuánto pesa el día de revisión dentro de cada destreza? | **40 %.** O 25 % o 50 %, o que no cuente (en el montaje) |
| 4 | ¿Harías dos días de revisión por trimestre? | **Sí, dos:** con uno solo la nota baila un punto. Con ninguno, casi no hay nota |
| 5 | ¿Quieres que «sumar y restar de cabeza», «resta con llevadas» y el resto del cálculo de la ronda den nota de algún criterio? | **A) No, como ahora:** salen con su medalla en el informe. B) Que cuenten en el 5.2. C) Que cuenten en el 6.1 |
| 6 | ¿Te vale que haga falta tener datos de dos destrezas para que un criterio tenga nota? | **A) Sí, dos (lo del concepto).** B) Una basta, sabiendo que la nota saldrá de una sola destreza |
| 7 | Los medios, al redondear (un 6,5): ¿hacia arriba o hacia abajo? | **Hacia arriba.** Tú corriges después |
| 8 | En los días de parejas, con un usuario por niño: ¿cómo prefieres que quede lo del invitado? | **A) En una ficha de visita, con parejas y anfitrión fijos.** B) El invitado solo comprueba ese día y no responde: no parte su ficha, pero no practica. C) El barrio es del anfitrión y el invitado juega en él con su ficha de visita, sin barrio de pareja |
| 9 | ¿Usan la misma sala un 3.º y un 4.º, y alguna vez se entra con un usuario común? | Sin respuesta no se puede decidir si hace falta que un ordenador admita dos clases |
| 10 | ¿Cuántas bombillas por jornada y por rutina? | **2 y 5** |
| 11 | ¿Pasas la prueba corta dos veces (antes de empezar y a las cuatro semanas) o solo una? | **Dos: es lo único que permite decir algo del juego.** Con una sola solo se tiene una foto de la clase |
| 12 | ¿Te vale la puerta «Para la familia» en los ordenadores de casa? | **Sí.** Si no, la nota a las familias no puede prometer que el tope se baja |
| 13 | ¿Quieres que el niño vea su resultado al acabar un día de revisión? | **No en pantalla:** se lo das tú. Evita comparaciones con el de al lado |
| 14 | ¿Lees los dos borradores (dirección y familias) y dices qué cambia tu centro? | **Sí, antes de la calle jugable.** Los valida el centro, no este documento. Ahora los dos cuentan que el juego propone una nota que revisas tú |
| 15 | ¿Quieres poder apagar el reto con tiempo en un ordenador? | **Sí, en el montaje, encendido por defecto** |

---

## Anexo para quien programe

- **Dónde va cada cosa.** Las pantallas de la zona, en `ui/maestro/`. La nota y el montaje del informe son reglas sin pantalla y van con el núcleo, con sus pruebas: reciben el perfil, la pieza del informe, el mapa y el montaje, y devuelven el paquete del apartado 5. El motor ya ofrece el estado real de cada destreza (`informe` en `dominio/motor.js`), los aciertos limpios (`limpios` en el perfil), la comprobación del oro (`cumpleCriteriosDeOro`) y las líneas del resguardo (`cerrarJornada`).
- **La nota es una función pura:** `notaDelTrimestre({ estados, perfil, mapaMotor, mapa, curso, trimestre, revisiones, pesoRevision = 0.4, delCentro })` → por criterio, `{ valor, nota, termino, grado, destrezas, motivo }`. En pseudocódigo:

```
si no delCentro o la nota está apagada → «sin nota» en todo
si respuestas de 1.er ciclo > la mitad de todas → «sin nota» en todo, con su aviso
para cada criterio c del curso:
  si c es 6.2, 7.1, 7.2, 8.1 u 8.2 → «la pones tú»
  para cada destreza d del mapa con c en d.criterios[curso]:
    t = trimestre de d en este curso (plan.curso == curso → plan.trimestre;
        curso 4 y plan.curso 3 con vuelve_en_cuarto → vuelve_en_cuarto; si no, nada)
    si d no es principal ni práctica, o ciclo ≠ 2, o t es nada o t > trimestre, o está apartada → saltar
    w = 3 si principal y t == trimestre; 2 si principal y t < trimestre; 1 si práctica
    P = puntos(estado, escalón, válidas, limpias, cumpleOroSinRapidez)   (tabla del apartado 7.2)
    R = revisiones del trimestre con d: si hay → máx(1, 10 × aciertos ÷ ejercicios); exige ≥ 3 si no hay P
    V = (1 − pesoRevision) × P + pesoRevision × R si hay los dos; si no, el que haya
  si menos de 2 destrezas con V → «sin nota: datos insuficientes» (o «sin contenido» si no hay ninguna programada)
  valor = suma(w × V) ÷ suma(w);  nota = entre 1 y 10, redondeo con los medios hacia arriba
  termino = IN (1-4), SU (5), BI (6), NT (7-8), SB (9-10);  grado por franjas (apartado 7.1)
```

- **Casos de prueba para esa función:** los tres alumnos del apartado 7.4 (sus perfiles están escritos en las tablas) tienen que dar exactamente 9,15, 6,33 y 5,07 en el 1.2.a y 8,75, 6,67 y 5,17 en el 5.2.a; un alumno con todo «datos insuficientes» no tiene ninguna nota; una ficha con el 60 % de las respuestas en 1.er ciclo no tiene ninguna; una destreza de 4.º abierta a un 3.º no cambia la nota; un ordenador sin la marca «del centro» no da nota.
- **Lo que todavía falta en el código:** el nombre corto en `datos/mapa-destrezas.json` (ninguna de las 104 destrezas lo tiene; 2.ª pasada); el recuento de revanchas ofrecidas y hechas; los intentos y fallos por paso de los problemas (entender, elegir la operación, calcular y poner la unidad); por jornada, los minutos con tarea y las respuestas corregidas y con ayuda; y la ficha de visita del modo de parejas (una marca en la lista de fichas y el alias del anfitrión).
- **El guardado** separa tres piezas con el prefijo `matemopolis-`: partida, perfil e informe. Esta sección añade dos más pequeñas: el montaje del ordenador (que ahora lleva además «nota encendida» y el peso de la revisión) y la clave de la zona. La pieza del informe guarda, además de lo que ya guardaba, las revisiones de papel apuntadas y lo que el maestro decide en «Notas del trimestre» (documento 08, apartado 7.5). Qué se guarda y dónde sigue esperando a la comprobación de los ordenadores.
- **La semilla del día de revisión** tiene que dar los mismos números en la hoja del alumno y en la de soluciones: versión y hoja bastan para regenerarlas. El juego recuerda qué revisión de papel preparó el maestro (destrezas y número de ejercicios de cada una), para que apuntar los aciertos sea pulsar botones.
- **Las hojas imprimibles** son HTML sin dependencias. Cada cuenta lleva al lado un atributo `data-cuenta` que `imprimibles/comprobar-hojas.js` vuelve a calcular, y los códigos de criterio van en `<span class="codigo">` para que la herramienta no los tome por decimales. Cuando el juego imprima sus propias hojas (entrega 1b), conviene que use el mismo marcado para que la herramienta siga sirviendo.
