# Plan de Matemópolis

**Resumen.** *Matemópolis: el cole y su barrio* es un juego web de gestión para trabajar todas las matemáticas de 2.º ciclo (3.º y 4.º). El concepto y la especificación de la primera calle están escritos y comprobados con programas; ahora se construye el **prototipo de cajas grises** (entrega 0), que diez alumnos probarán una hora. Este curso se hace una calle, no seis. Lo que manda sobre lo demás sigue sin saberse: si los ordenadores del centro conservan la partida de cada niño. Nada de esto lo ha probado todavía ningún alumno: todos los tiempos, precios y porcentajes son supuestos hasta el piloto.

Las decisiones están aquí; lo hablado con Pablo, por fechas, en `BITACORA.md`; el detalle, en `diseno/`.

---

## 1. El juego en cuatro líneas

- El niño recibe las llaves de un colegio que reabre y de su barrio, dormido y en gris. Compra obras, las obras tardan y, cuando terminan, el lugar recupera el color, llegan vecinos y la tienda deja ladrillos cada día.
- **Modo normal:** todo avanza solo, despacio. La forma rápida es *echar una mano*: atender un turno en una tienda con las cuentas de ese sitio, resolver un pedido del tablón (problemas escritos), calcular algo de la propia compra o hacer una ronda de obra. Cada acierto a la primera da chispas, y cada chispa quita un minuto de obra.
- **Modo Entrenamiento (los talleres de tarde):** practicar una sola cosa («solo multiplicaciones», «la tabla del 7»). Da medallas, no ladrillos ni chispas.
- Un solo **motor de dominio** lleva lo que sabe cada niño en los dos modos, ajusta la dificultad y mete repasos con días de por medio.

## 2. Decisiones firmes

### De Pablo

| Decisión | Fecha |
|---|---|
| Gestión clásica ambientada en un colegio **y su barrio** (panadería, carnicería, frutería…), con modo normal y modo entrenamiento | 28-11-2026 |
| Primero 2.º ciclo; después se sube a 3.er ciclo y se baja a 1.º | 28-11-2026 |
| Se juega sobre todo **desde el ordenador**, como aplicación web, en **sesiones sueltas** (ni todo el día ni todos los días) | 28-11-2026 |
| No basarse en el juego antiguo de multiplicar | 28-11-2026 |
| Las ilustraciones las genera ChatGPT a partir de encargos que salen del repo | 28-11-2026 |
| Nombre: **Matemópolis: el cole y su barrio**. Repo propio: `pablojm89/Matem-polis`, público | 29-11-2026 |
| Un solo recurso para construir: los **ladrillos** | 29-11-2026 |
| La frutería es la primera tienda de la calle 2 (necesita la balanza) | 29-11-2026 |
| Entra **Tachón**, el tramposo de los números, pequeño, y se enseña antes a tres o cuatro alumnos | 29-11-2026 |
| El dire es Pablo, con su avatar | 29-11-2026 |
| En el centro se calcula de forma **tradicional**: es el estilo del ejemplo resuelto | 29-11-2026 |
| **Nota automática** (ver apartado 5) | 29-11-2026 |
| El maestro puede **recomendar un taller a un alumno concreto**: un cartel en su puerta, sin fecha | 29-11-2026 |
| **Un título por calle terminada**, que no cambia lo que se gana | 29-11-2026 |
| **Reto con tiempo**, voluntario y privado, sobre lo que ya se sabe | 29-11-2026 |
| En casa es otra partida, que no cuenta | 29-11-2026 |
| «Cuarto y mitad» son tres cuartos de kilo (750 g) | 29-11-2026 |
| Cada año da un curso distinto: la primera calle tiene que servir para 3.º y para 4.º | 29-11-2026 |
| Una sesión de ordenadores por semana y asignatura; un ordenador por alumno o por parejas, según el día; se entra con un usuario por niño | 29-11-2026 |
| **Prototipo, antes del piloto** (las 13 propuestas de la página «Prueba del prototipo», «todo ok»): en el rato final, más cajas, más pequeñas y más seguidas, con los mismos ladrillos, y una llave de obra corta para quien lo tiene todo abierto; sin «Tocar el timbre ya» en el rato final; una puerta del maestro (`#saltar`, tecleando una palabra) que lleva a los enunciados; segundo escalón de las tablas del 3, 4 y 6 sin 7, 8 ni 9 en el piloto; pista y problema pequeño con el mismo camino («empieza por 5 estantes de 8 y suma uno más»); los ejemplos de sumar y restar de cabeza, porque esa destreza es de cálculo mental (el estilo tradicional sigue para lo escrito); se aceptan el problema pequeño que se acierta copiando en el escalón 1, el repuesto de tablas del 3, 4 y 6 en la Papelería y «Léelo con calma» tal como está; se rehace la hoja de observación. **Esperan a que Pablo pruebe el prototipo él solo:** si la cancela se abre a tiempo, el tamaño de los botones a 1024 × 600 (según la resolución de los portátiles del carrito) y las teclas F2 y F4 | 30-11-2026 |
| **Pendiente de Pablo tras aplicarlas (30-11)** | (1) **La obra de la llave corta.** Se usó el Aula (24 min, la más corta que el prototipo no usaba). Sin cuentas solo se inaugura llegando con 40 ladrillos o más y 5 luces o más; jugando se llega con unos 30, así que no se inaugura. Hace falta una obra que quepa en el rato (unos 12 min); es de `datos/economia.json`. (2) La pista de «da la vuelta a las unidades» en el escalón 3 de sumar y restar manda «por partes» y la segunda parte vuelve a tropezar; propuesta: «Ve por partes: primero 74 − 20; luego, por paradas». (3) El texto de la decisión 8 quedó «y luego uno más» en las tiendas (no nombran la operación) y «y suma una más» en la ronda. Decisiones 1-3 siguen esperando su prueba. |

### De diseño (propuestas por Claude; Pablo puede cambiarlas)

- **Nunca hay una pregunta delante de una puerta.** Comprar, construir y decorar no piden resolver nada; las cuentas las empieza siempre el niño.
- **Fallar nunca quita nada.** El error se ve en el mundo (las bandejas con sus filas) y se convierte en un problema más pequeño; lo corregido cobra la mitad y no da chispas.
- **Un minuto echando una mano adelanta la obra al menos el doble que un minuto mirando.** Va escrito como prueba automática.
- **Dos relojes.** La campana cuenta los minutos reales de la jornada; el reloj de las obras solo corre dentro de la jornada. Entre sesiones no pasa nada: ni rachas, ni cosas que caducan.
- **Economía que se puede leer:** todos los precios son números redondos por debajo de 9 999, casi lineales. Los euros y céntimos solo aparecen dentro de las cuentas de las tiendas.
- **Quien va despacio** tiene turnos de tres clientes que valen lo mismo que los de cinco.
- **Las llaves son de la clase** (llegan por semanas); las estrellas, de cada uno (salen del trabajo).
- **Sin clasificaciones.** Lo común es un cartel de papel en la pared.
- **Funciona sin maestro, sin proyector, sin códigos y sin nube.** La nube queda apagada: exige a la dirección, a la persona delegada de protección de datos y avisar a las familias.
- **El juego nunca pide un nombre real:** alias de una lista cerrada y ningún campo de texto libre.
- **Solares fijos y una sola cámara;** lo exacto (monedas, relojes, bandejas, gráficos) se dibuja por código.

## 3. Las entregas

| Entrega | Qué tiene | Estado |
|---|---|---|
| **Especificación de la primera calle** | Economía simulada, mapa de las 95 destrezas del ciclo, actividades, motor de dominio, guion, maestro, pantallas, técnica, arte | **Escrita, revisada por seis revisores y corregida.** Sirve para 3.º y para 4.º. Queda una pasada de cierre (apartado 6 bis) y meterle el cuaderno común |
| **0. Prototipo de cajas grises** | Tres lugares sin dibujos, cinco destrezas, campana y timbre, variante sin cuentas; mide solo y descarga un archivo anónimo por puesto | **En construcción** |
| **Piloto** | Una sesión de sala con diez alumnos | Depende de Pablo |
| **1a. La calle jugable** | Cinco lugares, tablón, talleres, 24 destrezas por curso, motor de dominio, parejas, Tachón, resguardo en papel. 48 ilustraciones | Después del piloto |
| **1b. La parte del maestro** | Informe por alumno, nota por criterio, página de pizarra, días de revisión | Cuando la 1a lleve dos semanas en clase |
| **Calles 2 a 6** | Una cada vez: primero sus cuentas, después sus dibujos; cuatro semanas en clase antes de encargar la siguiente | — |
| **1.er y 3.er ciclo** | El mismo barrio con otras cuentas | — |

No se dan fechas: el ritmo lo marcan las pruebas con alumnado y los lotes de arte, no el código.

### Qué decide el piloto

El prototipo contesta siete preguntas antes de encargar un solo dibujo. Cada una tiene su umbral escrito de antemano en `diseno/09-entrega-0-prototipo.md`:

1. Cuántos segundos tarda de verdad un niño por cuenta y cuántas hace en una jornada.
2. Si la misma obra se inaugura antes echando una mano que mirando.
3. Cuántos atienden un segundo turno sin que nadie se lo diga (si son menos de 6 de 10, se rehace el bucle).
4. Qué eligen tras el timbre cuando nada paga (si menos de un tercio elige matemáticas, se cambia la forma de pagar).
5. Cuánto tarda en leer un enunciado el cuarto más lento.
6. Cuántas decisiones con dos opciones toman, y si la gestión entretiene sola.
7. Clic frente a arrastre en el cajón de monedas.

## 4. Lo que tiene que hacer Pablo

| Cuándo | Qué | Dónde está |
|---|---|---|
| Ya | **Comprobar los ordenadores:** dos visitas de cinco minutos con una semana entre ellas, entrando con un usuario de alumno, y probar ese mismo usuario en otro ordenador | <https://pablojm89.github.io/Matem-polis/prueba-ordenadores/> (publicada y comprobada el 29-11). Con el cuaderno común ya no decide si hay juego: se hace si pilla a mano |
| Hecho | Lote 0 de arte: entregado por GPT e integrado. **Estilo elegido: cartulina. Tono: B** (provisional, lo puso Claude) | `arte/lote-0/` en `Matem-polis` |
| Ya | **Probar el prototipo tú solo** (sin alumnos, de momento): dos vueltas, puesto impar y par, una con solo teclado, apuntando dónde te atascas. Y contestar las 13 decisiones de antes del piloto (cada una trae propuesta) | <https://pablojm89.github.io/Matem-polis/prototipo/> (versión p0.17) y la página «Prueba del prototipo» (<https://claude.ai/artifact/Tz9K7BMevhf7HY9cjT6yav>) |
| Hecho | Lote 1 de arte: las 24 imágenes pedidas, aprobadas (29-11). Las 7 en espera se piden después del piloto | `arte/lote-1/REVISION.md` en `Matem-polis` |
| Con el prototipo | Una sesión de sala con diez alumnos | `diseno/09-entrega-0-prototipo.md`, apartado 9 |
| Cuando pueda | Repasar los errores típicos de las 24 destrezas (media hora) y la tabla de criterios | `diseno/03-…` y `diseno/06-…` |

## 5. La nota automática

Pablo quiere nota. La nota **no puede salir del porcentaje de aciertos**: el motor ajusta la dificultad para que cada niño acierte unas 85 de cada 100, así que todos rondarían el mismo número. Sale de dos cosas:

- **Lo que cada niño ha llegado a dominar** en el escalón que marca el currículo de su curso (las medallas de las destrezas principales del trimestre).
- **Los días de revisión:** unos doce ejercicios de dificultad fija, iguales para todos, sin ayudas y sin premio, que el maestro activa cuando quiere un resultado comparable.

Va por criterio y por trimestre, en la escala de Séneca, y el maestro la corrige antes de copiarla. Donde no hay datos bastantes, no hay nota. Lo hecho en casa no cuenta, y lo trabajado a nivel de 1.er ciclo no sube la nota de 2.º ciclo. El detalle está en `diseno/06-maestro-y-aula.md`.

**Aviso:** con una jornada semanal, en la primera evaluación casi todos los criterios dirán «sin datos bastantes». Los días de revisión son lo que cubre ese hueco.

## 6. Lo que la especificación ha encontrado

Al pasar el concepto a números han salido cosas que no encajaban. Las que más pesan:

- **Con una jornada por semana hay menos medallas de oro de las que decía el concepto.** La simulación da unas cuatro por trimestre al alumno medio y dos al lento (con 20 respuestas por jornada), no «entre cinco y diez». Con dos jornadas cortas salen el doble. Y casi todas son de lo ya dado: lo que se está explicando ese trimestre se queda en bronce o plata. Es un modelo de alumno inventado; sirve para comparar reglas, no para predecir una clase.
- **Las 24 destrezas de la primera calle no caben en un trimestre** con una jornada semanal: la mitad acaba con «datos insuficientes». Hay que elegir entre 24 poco trabajadas o unas doce bien trabajadas.
- **El «código del barrio» mide 48 caracteres, no 16 a 20.** Teclearlo cada semana no es viable. Si los ordenadores no conservan la partida, hace falta carpeta de red, Moodle Centros o el perfil del usuario en la red.
- **Quien va despacio gana el 70-76 % de los ladrillos del alumno medio,** no lo mismo; en edificios llega al 88-91 %, que cumple la cota por poco.
- **Cinco cotas de la economía no se cumplen** y quedan como pruebas pendientes: no hay tres compras con dos opciones en cada una de las 12 jornadas (harían falta 36 obras y la calle tiene 20); al alumno más rápido se le acaba la calle en la jornada 10 u 11; a dos minutos por cuenta, echar una mano adelanta 1,9 veces y no 2; y con dos o tres jornadas por semana hay días sin nada nuevo que comprar.
- **La mitad de los botones «Lo calculo yo» no cambian nada en el barrio,** solo dan chispas. El piloto dirá si se quedan.
- **Una sola jornada desde cero no deja medir** ni el Huerto ni las decisiones. Por eso el piloto se parte en dos: «el primer día» y «tres semanas después», con un barrio ya preparado.

Cada documento de `diseno/` tiene al final su lista completa de «lo que no encaja y la salida que se ha tomado».

### Lo que encontró la revisión cruzada (29-11)

Seis revisores (coherencia, matemáticas, ejecución, maestra, jugador, privacidad y encargo) leyeron la especificación entera y ejecutaron todo lo que dice que funciona. Encontraron 113 problemas, 9 de ellos bloqueantes. Lo corregido:

- **El mapa de destrezas se había pisado con una versión vieja** durante el trabajo en paralelo, y las pruebas seguían en verde. Está recuperado (versión 2) y ahora `node --test` falla si el mapa o los problemas se descuadran.
- **Había dos fórmulas de nota.** Queda una: la del concepto (puntos por medalla de las destrezas principales, más los días de revisión), que es la que calcula el motor.
- **Apartar una destreza («Esto aún no lo hemos dado») subía la nota.** Ya no: lo apartado sigue contando y la pantalla avisa al maestro.
- **La calle no servía de verdad para 4.º.** Ahora guion, código del barrio (48 caracteres en 3.º, 50 en 4.º), imprimibles y primera ronda tienen las dos versiones. La primera ronda deja de ser de 1.º: en 3.º lleva cuentas de 2.º y en 4.º, de 3.º.
- **Errores de cuentas:** la aguja corta a las 10:40, una igualdad con la respuesta a la vista, un problema con dos lecturas, repartos de don Evaristo fuera de las tablas y dos ejemplos de error mal calculados.
- **Parejas:** cada niño juega en su barrio, como dice el concepto; el invitado va en una ficha de visita.
- **Lo que dejaba en evidencia al que va mal:** el timbre ya no enseña cuántas cuentas salieron a la primera (queda en el informe del maestro).
- **Economía:** la hucha de la fiesta tiene tope (9 999) y hay una séptima cota medida: el alumno lento abre los cinco lugares como tarde en la jornada 8.
- **Arte:** cinco arreglos del cole se compraban en el juego y no tenían dibujo; ahora son 64 imágenes en el catálogo (16 del lote 0 y 48 de la calle). El mapa se dibuja como una calle con solares en rombo, no como una rejilla de tarjetas.
- **Privacidad:** el archivo del piloto no es «anónimo» (el maestro sabe quién se sienta dónde): pide aviso previo a la dirección y se borra tras el análisis.

Estado de las pruebas: 771, de las que 760 pasan y 11 quedan pendientes a propósito (cotas que no se cumplen y están explicadas). Comprobadores del mapa, de los problemas, de los textos y del arte: 0 errores.

## 6 bis. Pasada de cierre pendiente

Cada corrector solo podía tocar los archivos de su sección, así que quedan arreglos que cruzan secciones. Se hacen en una pasada cuando termine el prototipo (comparte archivos con ellos):

- Que los generadores acepten la Panadería y la Papelería para los vecinos con manía (Nora, don Fermín y las mellizas Vega), o llevarlos a otro sitio.
- Quitar del guion el botón del recuento de la jornada 7 y corregir en el 03 el reloj romano de la ficha 14.3.12.
- Poner al día el 01 y `economia.json` con la vuelta al turno normal, y el 06 con las cifras de los robots del motor actual.
- Hoja de notas para Séneca: 30 filas y los criterios de 4.º que tocan.
- El 07: pantallas «Hoy somos dos» y «Le toca a…», y la maqueta del timbre sin aciertos a la vista.
- El concepto: 48 imágenes en la tabla 12.3 y las duraciones de obra que usa la simulación.
- Igualar la Vera del concepto y la de la simulación (llegan a la semana 3 con distintos arreglos).
- **Portátiles compartidos:** «Cambio de jugador» a la vista, jornada que quepa en media sesión (15-20 minutos) y que el juego no se rompa en una tableta.
- **El cuaderno común** (usuario y contraseña): rehacer sobre él el guardado, el alias, el carné, la ficha de visita, el montaje por usuario y la copia en archivo. Hace innecesaria buena parte del 06 y del 08.

## 6 ter. El prototipo tras la segunda ronda de pruebas (29-11)

Cuatro probadores (jugar como un niño, las reglas del concepto, las matemáticas de los generadores y lo que mide el piloto) encontraron 50 problemas, 3 de ellos bloqueantes. Cada uno se reprodujo antes de tocarlo. Lo decidido al arreglarlos (lo puede cambiar Pablo):

- **La fila 6 («aburre») ya no se decide con los segundos quietos a secas.** Sin cuentas casi todo el rato no hay nada que pulsar, y ese número salía el triple hicieran lo que hicieran los niños. Ahora cada rato quieto dice si había algo que hacer delante, y se compara solo eso. Lo demás, con la hoja y la pregunta a mano alzada.
- **Las cajas del rato sin cuentas llegan de una en una** (a los 2:15 y a los 5:15), no tres de golpe a los cuatro minutos. Con eso los dos grupos ganan los mismos ladrillos, una caja arriba o abajo, y la prueba que estaba pendiente ya pasa.
- **La tecla de un lugar (1, 2, 3) cuenta como tarea empezada por su cuenta.** Antes se apuntaba como propuesta de «Lo siguiente» y la fila 3 no la contaba: con seis niños de teclado la tabla habría dicho «se rehace el bucle». Se apunta además con qué se pulsa (teclado o ratón).
- **«Lo siguiente» dice también que se puede comprar** («Elige una obra nueva»), para no proponer solo cuentas en el rato sin consigna. No elige la obra: lleva el foco al mapa.
- **El reloj de cada fase arranca con el «Seguir» de su lámina** (la parte B, las puertas y el rato final): leer despacio ya no le quita tiempo a nadie.
- **Dos marcas del maestro por ordenador,** en la pantalla de datos: «hace el cajón de monedas» y «"Terminar" no descarga el archivo» (para la sesión sin visto bueno de la dirección). El pie de la entrada las enseña y «Borrar del todo» no las quita.
- **La pantalla de datos solo se abre con `#datos` en la dirección.** Tras «Terminar» el niño ve «Guardado», sin botón ni tecla. «Borrar del todo» y «Empezar otra» piden teclear una palabra.
- **Reparto, escalón 2: con el saco cerrado,** como dice la ficha 3.15. Con el montón a la vista se acertaba llenando hasta vaciarlo, sin dividir.
- **Filas por columnas, escalón 3: ningún factor pasa de 6,** y **reparto, escalón 3: sin cajas de 12 y con 7 alumnos o más.** Son recortes solo del piloto (`datos/prototipo.json`, «ajustes_del_piloto»), porque el prototipo no trabaja las tablas del 7, el 8 y el 9. Los generadores siguen fabricando lo de sus fichas (3.12 y 3.15) si no se les pide otra cosa.
- **«Enséñame uno» enseña un ejemplo de la misma pregunta:** una resta a una resta, «sale justo» a «sale justo», «¿cuántas filas hay?» a «¿cuántas filas hay?». Los ejemplos que faltaban están escritos en cada generador.

**Antes del piloto, añadir a la lista «Antes» del apartado 9.1 del plan** (el documento es de solo lectura para quien programa):

- [ ] En los tres o cuatro ordenadores elegidos: abrir `…/prototipo/#datos` (sin elegir ningún puesto: desde la ronda 3 abre siempre, también en un ordenador sin partida), pulsar «Cajón de monedas» y teclear CAMBIAR. Volver con Esc: el pie de la entrada lo confirma.
- [ ] Sin visto bueno de la dirección: en los diez, lo mismo con «Descarga al terminar» hasta que diga NO. Al acabar, `#datos` en cada ordenador y copiar los números a mano.
- [ ] Tras cualquier ensayo: `#datos`, «Borrar del todo» (pide teclear BORRAR). Si no, el niño de ese puesto se encuentra «Seguimos donde lo dejaste». (Un puesto elegido sin pulsar «Empezar» ya no se queda: al volver a abrir, el juego pide otra vez el número.)

**Lo que sigue pendiente y es de Pablo:** los 64 píxeles a 1024 × 600 (pregunta 9); el tope de la parte A y si la sesión cabe en la hora (preguntas 2 y 18); el signo de la división en los ejemplos (÷ o :); ~~la hoja de observación~~ (hecha el 30-11) ni fila de «teclado o ratón»; y las chispas de la ronda de obra para quien va despacio. Están en «Problemas conocidos» del `CLAUDE.md` del juego.

## 6 quater. El prototipo tras la tercera ronda de pruebas (29-11)

Cuatro probadores más (los mismos papeles) dejaron 46 hallazgos, 2 bloqueantes; varios se repetían entre ellos. La ronda de arreglos se cortó a medias (un relevo de sesión) y se terminó después: cada hallazgo se reprodujo antes de darlo por arreglado o por no aplicable. Lo decidido (lo puede cambiar Pablo):

- **«Quieto teniendo algo que hacer» ya no sale mal por construcción** (fila 6). Un trozo quieto solo cuenta como «con algo que hacer» si lo ofrecido llevaba veinte segundos o más sin tocar; el rato de reaccionar a una luz recién salida se apunta aparte. Jugado en Chromium sin cuentas, pulsando cada cosa al salir: 0 s (antes, 41 a 60 s).
- **La pantalla del maestro solo se abre con `#datos`, también en un ordenador sin partida** (solo con las dos marcas). La entrada y la lámina de la vuelta tras un corte ya no tienen botón ni tecla D: dicen «avisa a tu maestro». Cambiar una marca pide teclear CAMBIAR, y en un ordenador marcado «no descarga» la tecla D y el botón preguntan antes (DESCARGAR).
- **La fila 3 se juzga como dice el plan:** niños que empiezan por su cuenta al menos un turno o una ronda en la parte B, por donde sea. Antes se dejaba fuera la línea de «Lo siguiente», pero esa misma línea con el ratón contaba «no» y con su tecla «sí»: el veredicto dependía del aparato. La cuenta de «Lo calculo yo» no cuenta. El reparto por vía (bocadillo, tecla, panel, lista) sale al lado como dato. **Supuesto que conviene enseñar a Pablo.**
- **La fila 2 no sale mal por un niño que lo falla todo:** «compró el Huerto, hizo dos tareas y no lo terminó» solo cuenta si acertó a la primera la mitad o más, como la otra condición de esa fila. A los demás se les nombra en la casilla. **Se aparta de la letra del plan.**
- **«El más lento»** se busca entre los que hicieron dos tareas o más en la parte B; quien solo mira se nombra aparte. La herramienta lee además los `.json` con otro nombre y deja fuera, nombrándolas, las sesiones que no pasan de la parte A.
- **«Léelo con calma» vale una vez por pregunta** (la cuenta, su problema pequeño, la vuelta a la cuenta), no una por cliente. La casilla se vacía en el acto, se ve en gris con la frase al lado, y lo tecleado en ese segundo y medio no se pierde. El concepto dice «una errónea en menos de segundo y medio no cuenta»; aquí la segunda errónea deprisa en la misma pregunta sí cuenta, para que no se pueda tantear. **Diferencia con el concepto.**
- **«Ahora, la cuenta de antes» deja puesto de verdad lo que el niño llenó.** Seguir la pista y llenar dos más da lo que se ve. La casilla y el teclado no salen hasta «Listo».
- **Recortes nuevos del piloto** (`datos/prototipo.json`): reparto del escalón 2 con 5 bolsas llenas como mucho (el primer saco cerrado era «59 molletes en bolsas de 6»), y reparto del escalón 3 con 3 cajas como poco en «¿cuántas hacen falta?». Recortan la ficha 3.15.
- **Pistas y problemas pequeños:** las tablas del 3, el 4 y el 6 ya no mandan contar de 7, 8 o 9 en 9 («Es como 8 estantes de 6: cuenta de 6 en 6»); con el saco cerrado la pista cuenta a saltos; «al revés» con 3 filas y el reparto con 2 bolsas ya no preguntan lo que dice el enunciado; «Llena 4 filas» cuando son 2 tiene su pista («Son 2 filas, no 4»).
- **En una tarea no se repite un hecho** aunque cambie el dueño, y en la ronda sale como mucho una cuenta por 0 o por 1.
- **Detalles de pantalla:** tres Intros en el mapa ya no compran; «¿Qué abrimos primero?» lleva el foco a una tienda, cada una con su número, y la cancela dice «Primero, una tienda»; el timbre tiene la tecla T y no aparece ni desaparece con una cuenta delante; la cinta se corta también con un clic (Intro sigue sin cortarla, a propósito); las puertas avisan diez segundos antes de cerrarse; el timbre final nombra el cajón de monedas donde lo hay; el farol lleno sin obra dice «Guárdalo para la próxima obra»; en el cajón de monedas, Intro es solo «Listo» y un gesto de la otra manera se dice.

**Lo que sigue pendiente y es de Pablo** (además de lo del apartado 6 ter, que sigue igual: 64 píxeles a 1024 × 600, tope de la parte A, la hora; la hoja de observación ya está hecha):

- **El rato sin cuentas casi no tiene nada que hacer:** de 8 a 18 cosas en ocho minutos, con ratos de 40 s o más sin nada que pulsar. La fila 6 ya no sale mal por eso, pero la raya de la hoja («mira a otro lado») puede saltar por pura espera. ¿Más cajas, más pequeñas y más seguidas, con los mismos ladrillos? Avisar en la hoja de que los pares tienen esperas largas.
- **Acortar la sesión cuando falta tiempo:** hoy no hay forma de saltar fases (el timbre solo sale en los dos últimos minutos y las puertas duran sus cinco). Quien no llega a los enunciados se queda sin ellos, y su archivo se saca con `#datos`. ¿Una puerta del maestro (`#saltar`, con palabra tecleada) que lleve a los enunciados?
- **Un niño rápido lo tiene todo abierto en el minuto 12 de los 18** de la parte B. ¿Una llave más para quien acaba pronto?
- **El escalón 2 de las tablas del 3, el 4 y el 6 sube de golpe** (casi la mitad de sus cuentas llevan un 7, un 8 o un 9, y salen 6 × 7, 6 × 8… el doble, como pide la ficha 3.14). ¿Un recorte del piloto como el de filas? Y el 2 × 2 sale en el escalón 2 al lado de 10 × 9.
- **El repuesto de la primera cuenta depende de la tienda:** en la Papelería es de las tablas del 3, el 4 y el 6, porque el mapa no pone las del 2, el 5 y el 10 en la Papelería. Cambiarlo es cambiar el mapa o el guion.
- **Sumar y restar mezcla dos estilos** en sus ejemplos (los del mapa, en columna; los nuevos, de cabeza). ¿Cuál por defecto? Y en una hora casi nadie verá sus escalones 2 y 3, ni el «al revés» de las tablas del 2, el 5 y el 10: o se acepta y se dice, o la ronda empieza por sumar.
- **Los ejemplos de «Enséñame uno» hablan de la Panadería** también en la Papelería (son textos escritos a mano, del mapa y de los generadores).

## 6 quinquies. El prototipo tras la cuarta ronda de pruebas (29-11)

Cuatro probadores (jugar como un niño, reglas del concepto, matemáticas de los generadores, lo que mide el piloto) dejaron 29 hallazgos, ninguno bloqueante. Cada uno se reprodujo antes de arreglarlo. Lo decidido (lo puede cambiar Pablo):

- **El doble clic ya no deshace lo que hace.** En una bandeja, bolsa, caja o bancal, el segundo clic de un doble clic no cuenta (antes la llenaba y la vaciaba: «no funciona»). «Enséñame uno» solo abre el ejemplo (se cierra con «Cerrar», Esc o F4) y «Cerrar» no hace caso de un clic que llegue antes de medio segundo: un doble clic ya no apunta una ayuda que el niño no ha visto. `jugar.js` lo hace con doble clic en el camino del ratón.
- **El problema pequeño de las tablas trae su dibujo**, con los grupos que nombra («¿cuántos hay en dos paquetes?» enseña dos paquetes llenos). Lo que se ve bajo «Míralo en el dibujo» es su respuesta; antes se veía la cuenta entera (18 sobres para una respuesta de 12).
- **«Léelo con calma» lo hace cumplir el hilo**, no solo la pantalla: durante el segundo y medio después del aviso, una errónea no se admite ni se apunta. Pasado ese rato, la siguiente errónea es un fallo (sigue sin poderse tantear). Una buena dentro de ese rato sí vale.
- **«Enséñame uno» del reparto, con el recorte del piloto, nunca es la cuenta de delante** ni da su misma respuesta (pasaba en el 3,5 % del escalón 2): dos ejemplos más de «llenas y sobran» con 5 bolsas como mucho. Y en el escalón 2 se sortea antes el tamaño de la bolsa: las de 6 salían cinco veces más que las de 2 (el generador pasa a la versión 2).
- **Textos:** el Huerto lo atiende Reme («Reme despacha en un puesto de la calle»); «Hay 5 obras que puedes pagar»; con el platillo vacío, «Pon monedas en el platillo»; «Lo calculo yo» del Huerto es un pedido («Vas a plantar…», «Cada bancal lleva…»); «pones» en vez de «gastas»; los ejemplos de filas hasta 6 dicen «Por la tabla» antes de «Al revés sale lo mismo».
- **La pantalla ocupa toda la ventana de alto** (a 1024 × 600 quedaba una franja gris de 24 px).
- **La herramienta del piloto:** la fila 4 no se juzga («no concluyente») si más de la mitad elige la puerta de su primer sitio (con el orden de los puestos, diez niños que pulsan la primera dan 3 de 10 y salía «mal» por construcción); la fila 6 compara lo quieto por minuto jugado y dice quién pidió el timbre del rato final antes, y avisa si nadie del grupo sin cuentas inaugura nada; la fila 3 da lo quieto de la parte B para cruzarlo con «¿qué hago ahora?»; con archivos de varios días entran solo los del día con más archivos (`--fecha=` para elegir). La pantalla de datos pone primero «Turnos y rondas por su cuenta (fila 3)». **Supuestos que conviene enseñar a Pablo.**

**Lo que sigue pendiente y es de Pablo** (además de lo de los apartados 6 ter y 6 quater):

- **El rato final sin cuentas de los rápidos no tiene premio.** Quien llega con toda la parte B comprada solo puede comprar las tres llaves nuevas (unos 25 minutos de obra): sin cuentas no inaugura nada en 8 minutos; con cuentas, sí. ¿Llaves de obra corta en el rato final, dejar un arreglo de la parte B sin abrir, o un farol que valga lo mismo que las cuentas? La herramienta ya lo avisa.
- **¿Quitar «Tocar el timbre ya» del rato final?** Así los dos grupos juegan sus ocho minutos. Mientras, la fila 6 compara por minuto.
- **Las teclas F2 y F4** de «Ayuda» y «Enséñame uno»: en muchos portátiles hacen falta con Fn. Probarlo en el ensayo general (tarea 19); si fallan, otra tecla que no escriba en la casilla.
- **La pista y el problema pequeño de «6 estantes con 8»** proponen caminos distintos («cuenta de 6 en 6» y «empieza por 5 estantes de 8», los dos de la ficha 3.14). ¿Uno solo por cuenta?
- **Con dos grupos, el problema pequeño pregunta un número del enunciado** («Mira un estante solo», con 2 estantes de 6). Se acierta copiando. ¿Otro paso, o se acepta en el escalón 1?
- ~~**La hoja de observación**~~ **Hecha (30-11):** `imprimibles/hoja-de-observacion-del-piloto.html`, dos caras de A4 (la 1 en clase, la 2 para copiar `#datos` solo si falta un archivo). Ver apartado 9.3.

## 7. Preguntas abiertas para Pablo

Las que cambian el juego, por orden. Hay más, menores, al final de cada documento de `diseno/`.

1. **¿Una jornada por semana o dos cortas?** Es lo que más cambia lo que da el juego.
2. **¿24 destrezas por trimestre o unas doce bien trabajadas?**
3. ~~En los días de parejas, ¿de quién es el barrio?~~ Resuelto: cada niño en el suyo. Con el cuaderno común, el invitado entra con su usuario y su parte también cuenta.
4. **¿Qué número de tu escala va con cada grado?** Por defecto: «todavía no» 3, «con apoyo» 5, «lo hace» 7, «lo hace con soltura» 9.
5. **¿Te vale partir la sesión del piloto en dos partes** («el primer día» y «tres semanas después»)?
6. ~~¿Quién genera las imágenes?~~ Resuelto: GPT, como en La Lupa. El material se le deja en issues del repo del juego.
7. **¿El dire se parece a tu director Robles de La Lupa?**
8. **¿Qué es para ti saberse una tabla?** Está puesto «la mitad de las respuestas en 6 segundos o menos, con teclado».
9. **¿Hay en el centro algún ordenador de 1024 × 600?** ¿Puede el acceso directo abrir el juego a pantalla completa?
10. **¿Aparece alguna vecina o alumna con hiyab?** La guía de estilo dice «nada de símbolos religiosos» y por defecto no aparece.

Nuevas, de la revisión:

11. ~~Para el coordinador TIC~~ Retirada: los portátiles del carrito se comparten y los ajustes de la clase vendrán de la cuenta del niño en el cuaderno común.
12. **Sin día de revisión, ¿quieres nota igualmente (con aviso) o que no haya nota?** Sin revisión, un alumno lento puede salir igual o por encima de otro que domina más. Se recomiendan dos días de revisión por trimestre.
13. **¿Añadimos seis obras pequeñas** (buzón, jardineras, aparcabicis, toldo, rampa y mural)? Desde la semana 5 cada jornada solo da para una compra; con ellas hay dos en la mitad de las jornadas. Cuesta seis dibujos más. Recomendado.
14. **Las mejoras (el horno nuevo) no se pagan solas:** cuestan 300 y dejan 5 ladrillos por noche. Propuesta: dejarlo así; valen por lo que cambian, y lo que «trabaja para el niño» es abrir tiendas.
15. **Nora y don Fermín llegan por calendario** (semanas 5 y 6), no al comprar la mejora de la tienda, porque el alumno lento no compra ninguna mejora en doce jornadas. ¿Te vale?
16. **Botones «Lo calculo yo»: quedan ocho,** todos cambian algo. «Lo que me falta» y «La votación» dejan de ser botón. ¿O esperamos al piloto con los diez?
17. **¿Rafa vende 900 molletes en un día?** Es lo que puede salir en las cuentas. Si es mucho para una panadería de barrio, se baja.
18. **Piloto, «el primer día»:** con el tope de 7 minutos, el alumno lento no ve abrirse la cancela. ¿Subimos el tope o acortamos lo de antes?
19. **El título de la calle 5 pasa de «Altavoz» a «Campana»** («¡altavoz!» se presta a mote). ¿Te vale?
20. **Nombres cortos de las destrezas,** que es lo que el niño lee al timbre («Ya te salen las vueltas»). Están en el apartado 9 del 02; se cambian sin coste.

## 8. Riesgos que se vigilan

| Riesgo | Cómo se vigila |
|---|---|
| La partida no se conserva en los ordenadores, o el niño cambia de puesto | La comprobación de `prueba-ordenadores/`, con cuatro salidas escritas |
| Echar una mano no acelera de verdad | Prueba automática con alumnos robot; en el piloto, minuto de inauguración con ayuda y sin ella |
| Sigue siendo un peaje, mejor disimulado | La elección sin premio tras el timbre, con su umbral escrito antes |
| La gestión no divierte por sí sola | La variante sin cuentas del prototipo |
| Otro juego de cálculo con decorado | Un juego propio por lugar; una estrella que solo se gana en el tablón |
| Poca dosis con una sesión semanal | Simulación del aprendizaje; estado «datos insuficientes»; rutinas de pizarra |
| El tamaño nos come | Entregas con tope; se mide lo que cuesta cada una de las cinco primeras destrezas |
| «Épico» es una idea de adulto | Enseñar estilos, tonos y a Tachón a tres o cuatro alumnos |

## 9. Dónde está cada cosa

| Qué | Dónde |
|---|---|
| El concepto (fuente de verdad) | `diseno/00-concepto.md` |
| Economía y reloj, con su simulación | `diseno/01-…`, `datos/economia.json`, `sim/economia.js` |
| Mapa de destrezas del ciclo | `diseno/02-…`, `datos/mapa-destrezas.json` |
| Actividades de la primera calle y problemas del tablón | `diseno/03-…`, `datos/problemas-tablon.json` |
| Motor de dominio y Entrenamiento | `diseno/04-…`, `dominio/motor.js` |
| Mundo, personajes y guion | `diseno/05-…`, `datos/textos-calle-1.json` |
| Maestro, evaluación e imprimibles | `diseno/06-…`, `imprimibles/` |
| Pantallas y maquetas | `diseno/07-…`, `diseno/maquetas/` |
| Técnica y guardado | `diseno/08-…` |
| Plan del prototipo y de la sesión con alumnos | `diseno/09-…` |
| Zona de encargos de arte para ChatGPT | `arte/`, `datos/arte.json` |
| Página de prueba de los ordenadores | `prueba-ordenadores/` (publicada en `Matem-polis`) |
| Cuaderno común (usuarios y notas de todos los juegos) | `docs/cuaderno-comun/` y `backend/cuaderno/` del repo `multiplicopolis` |
| Las cuatro propuestas de partida, el jurado y las críticas | `diseno/propuestas/` |
| La investigación | `docs/investigacion/` (empezar por la síntesis) |
