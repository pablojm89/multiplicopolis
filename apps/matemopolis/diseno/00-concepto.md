# Matemópolis: el cole y su barrio · Concepto del juego

Documento del que saldrá toda la especificación. Escrito el 28-11-2026 a partir de la síntesis de la investigación, de cuatro propuestas de juego (A, B, C y D, guardadas en `diseno/propuestas/`), de la valoración de esas propuestas y de seis revisiones críticas de este mismo concepto. **Actualizado el 29-11-2026 con las respuestas de Pablo** (están, tal cual, en `BITACORA.md`): mandan sobre lo que aquí se proponía. Lo que cambian, en breve: la primera calle sirve para 3.º y para 4.º, porque el curso cambia cada año; el caso de diseño es una jornada semanal; las parejas son un caso normal; hay **nota automática** que sale de lo dominado y de los días de revisión, no del porcentaje; hay títulos por calle, reto con tiempo voluntario y taller recomendado a un alumno; y el ejemplo resuelto va en estilo tradicional.

**Quién ha valorado qué.** Pablo ha visto un resumen de este concepto en una página y ha contestado sus preguntas; ningún alumno ha visto nada. «El jurado» que se cita en el apartado 14 fueron cuatro revisores simulados: el mismo asistente, leyendo las propuestas con un papel asignado (maestra, especialista en aprendizaje, jugador y productor). Después, seis revisores simulados más (los cuatro anteriores, uno de currículo y uno que hacía de Pablo) buscaron los fallos del concepto. Sus textos están en `diseno/propuestas/jurado-y-criticas.md`; lo que cambiaron está incorporado aquí. Sirven para encontrar errores, no para saber qué opinará una clase.

**Sobre el nombre.** El nombre de trabajo era «Matépolis», pero ya existe una aplicación rumana de matemáticas llamada *Matepolis*, activa y en las mismas tiendas. Este documento usa **Matemópolis**, con el subtítulo «el cole y su barrio», y Pablo lo ha confirmado. La carpeta es `apps/matemopolis/` y se puede renombrar sin coste mientras no haya partidas guardadas; el registro de marcas no se ha podido consultar.

**Cómo leer este documento.** «Comprobado» significa que consta en la investigación del repositorio con fuente o con prueba, o que es una cuenta repasada aquí. «(supuesto)» significa decisión de diseño sin medir: **todos los tiempos, precios y porcentajes lo son**, y nada se ha probado con alumnado. Palabras que se usan mucho:

- **Jornada:** una sesión de juego con principio y final. Dura los minutos reales que fije el maestro (25 por defecto) y acaba cuando suena el timbre. Si se corta, se retoma donde quedó.
- **La campana y el reloj de las obras:** son dos relojes distintos. La campana cuenta los minutos reales de la jornada. El reloj de las obras cuenta cuánto le falta a cada obra y es el que se acelera.
- **Ladrillos:** lo que se gana y se gasta para construir. Son números enteros y no son dinero: los euros y céntimos solo aparecen dentro de las cuentas de las tiendas.
- **Chispa:** lo que da un acierto a la primera. Cada chispa quita un minuto de obra.
- **Turno:** unos pocos clientes seguidos en un mismo lugar (cinco, o tres en el turno corto). **Ronda de obra:** cinco cuentas rápidas para adelantar una obra.
- **Pedido del tablón:** un encargo con enunciado, es decir, uno o varios problemas escritos.
- **Destreza:** una cosa concreta que se sabe hacer («dar la vuelta», «la tabla del 4»). **Motor de dominio:** la parte del programa que lleva la cuenta de lo que sabe cada niño, elige qué le toca y decide qué hay que repasar.
- **Generador:** el programa que fabrica cuentas de un tipo, con su pista y su ejemplo resuelto.
- **Resguardo de salida:** una tira de papel en la que el niño copia, al sonar el timbre, dos líneas que le da la pantalla y que entrega al maestro al salir.

---

## 0. Resumen: qué es, qué hay que decidir y qué tiene que hacer Pablo

**Qué es.**

1. *Matemópolis* es un juego de gestión para ordenador. El niño recibe las llaves de un colegio que reabre y de su barrio, dormido y en gris. Decide qué se arregla y qué se abre, las obras tardan, y cada lugar terminado recupera el color, empieza a dejar ladrillos cada día y trae vecinos.
2. Las matemáticas entran por cuatro sitios que el niño empieza por su cuenta: el trabajo de cada lugar (despachar es hacer la cuenta), los problemas del tablón, las cuentas optativas de la propia gestión y la ronda de obra. Resolver da ladrillos y, sobre todo, **acelera**: un minuto echando una mano adelanta una obra al menos el doble que un minuto mirando, también para quien calcula despacio.
3. El modo Entrenamiento (los talleres de tarde) practica una sola cosa. No da ladrillos ni chispas; da medallas y prepara la llegada de un vecino.
4. Funciona entero sin maestro, sin proyector, sin códigos y sin nube. Lo de clase es una capa que se enciende.
5. Se construye en tres entregas: un prototipo sin dibujos, la primera calle jugable y, después, la parte del maestro. **Este curso habrá una calle, no seis.**

**Lo que no está resuelto y manda sobre lo demás.** Todo «este barrio es mío» y todo el repaso con días de por medio dependen de que cada niño encuentre su partida en el ordenador en el que se sienta. Nadie lo ha comprobado. El apartado 11 dice qué juego sale según lo que se encuentre; hasta tener esa respuesta no se especifica el guardado ni nada que cuelgue de él. El prototipo sin dibujos sí puede empezar, porque no lo necesita.

**Lo que ha decidido Pablo y lo que queda.** Pablo ha contestado las preguntas del apartado 15: un solo recurso para construir (los ladrillos), la frutería en la calle 2, el nombre, Tachón pequeño, el dire con su avatar, cálculo tradicional, nota automática, un curso distinto cada año y una sesión semanal. Quedan dos dudas pequeñas (apartado 15) y, sobre todo, la comprobación de los ordenadores.

**Lo que tiene que hacer Pablo.** Está contado en minutos en el apartado 12.4. Lo primero son dos visitas de cinco minutos a la sala de ordenadores, con una semana entre ellas, entrando con el usuario de un alumno y probando ese mismo usuario en otro ordenador (apartado 11.1).

---

## 1. El juego en una frase, en un párrafo y la fantasía

**En dos frases, como lo contaría un niño.** «Me han dado las llaves de un cole y de su barrio, que estaban dormidos y en gris: yo decido qué se abre y las obras tardan. Cuando echo una mano con las cuentas de las tiendas, las obras vuelan y el barrio se llena de color y de gente.»

**En un párrafo.** El colegio del barrio cerró hace años y, detrás de él, fueron bajando la persiana la panadería, la papelería, la frutería. Todo está en gris. El director nuevo reabre el colegio y entrega las llaves al delegado o delegada de clase, que es el jugador. Con Reme, la conserje, va comprando arreglos del colegio y reabriendo negocios; cada obra tarda y, cuando termina, el lugar recupera el color delante de sus ojos, llegan vecinos y la tienda empieza a dejar ladrillos cada día. Todo eso avanza solo, despacio. La manera rápida es **echar una mano**: atender un turno en una tienda con las cuentas de verdad de ese sitio (la hornada, la vuelta, el lote de lápices), resolver un pedido del tablón o ayudar a Reme con cinco cuentas rápidas. Cada acierto da **chispas**, y cada chispa quita un minuto de obra. Los talleres de tarde del cole son el modo Entrenamiento. Al sonar el timbre el barrio se duerme hasta la próxima vez, pasen dos días o veinte.

**La fantasía.** «Soy quien ha despertado un barrio entero. Esto estaba gris y ahora mira. Todas las tiendas me piden que les eche una mano porque, donde yo trabajo, la cosa vuela.» No es un alcalde que mira números desde arriba ni un alumno que hace deberes: es alguien con llavero a quien los mayores del barrio tratan como a un igual.

**Por qué es un solo juego y no una lista de funciones.** Hay un único ciclo (comprar, esperar, echar una mano, inaugurar), una única razón para hacer cuentas (son la forma rápida, y se ve) y una única regla de ausencia (el barrio duerme cuando no estás, así que nada se pierde).

**Cuánta gestión hay, dicho claro.** Pablo pidió un juego de gestión clásico: comprar material, construir, obras que tardan, ciudadanos. Aquí hay compras, obras con reloj, tiendas que rinden más cuando se abren y se mejoran, dos cuadrillas que repartir y vecinos. No hay un segundo material que comprar aparte, ni nada que se estropee o haya que mantener. Es una gestión ligera a propósito, pensada para 25 minutos una vez por semana, y es la decisión que más se aparta de las palabras de Pablo: por eso se le preguntó, y Pablo ha confirmado un solo recurso para construir, los ladrillos.

---

## 2. Una sesión, la vuelta días después y los primeros cinco minutos

### 2.1 Una jornada de 25 minutos, minuto a minuto

Vera es una alumna inventada de 3.º. Es enero y es su tercera jornada, en la sala de ordenadores, con ratón y teclado. El motor lleva con ella tres destrezas en aprendizaje (las tablas del 3, el 4 y el 6 en bandejas; dar la vuelta; y los problemas de comparar); todo lo demás que le sale es repaso de cosas que ya sabe. Las cifras son un ejemplo coherente con las reglas del apartado 3 (supuesto); los precios y minutos de las obras son los que ha fijado la simulación en `datos/economia.json`.

| Minuto | Lo que pasa, desde la silla de Vera | ¿Tarea en pantalla? |
|---|---|---|
| 0:00 | Abre el juego con el acceso directo del escritorio y elige su ficha, «Lince 7». | No |
| 0:20 | Reme le recuerda en una línea dónde lo dejó: «Dejaste en obras la Papelería. Ya está». Vera corta la cinta con la barra espaciadora: el color sale de la puerta y recorre la fachada. Llegan Yoli, la papelera, y tres vecinos. | No |
| 1:10 | **La caja de la noche**, igual tras un día o tras un mes: 30 ladrillos de los vecinos, 10 de la Panadería y 10 de la Papelería. Son 50; tenía 230 y ahora tiene 280. La llave de esta semana abre el Huerto y el Aula, que ya tienen su puesto provisional, y dos arreglos del cole (la fuente y el porche). | No |
| 2:00 | Compra el Huerto: clic en el solar, clic en «Construir». Cuesta 240 y le quedan 40. La obra dura 24 minutos. En el panel hay un botón, «Lo calculo yo: las lechugas». Lo pulsa: «4 bancales con 6 lechugas cada uno. ¿Cuántas pido?». Teclea 24. Pedido justo: 2 chispas, 2 minutos menos de obra. | Sí (30 s) |
| 2:40 | Rafa, el panadero, tiene un bocadillo sobre la cabeza: «¿Me echas una mano?». **Turno en la Panadería, cinco clientes.** Arriba hay una franja con la obra del huerto, quieta mientras ella piensa. (1) El cole pide 24 molletes y en cada bandeja caben 6: va llenando bandejas con clics hasta que no queda ninguno, cuatro. Al confirmar, la grúa de la franja da un salto. (2) Doña Angustias, que paga siempre con billete grande, debe 1 € 60 cts y da 5 €: Vera pone la vuelta moneda a moneda, 3 € 40 cts. (3) Las mellizas Vega: «lo mismo que mi hermana, pero el doble»; la hermana lleva 7 picos: 14. | Sí |
| 4:30 | (4) «3 bandejas de 6 molletes: ¿cuántos van?». Teclea 16. No sale ningún cartel rojo: las tres bandejas se ven con sus filas y Rafa dice «cuéntalos por filas». Teclea 18. Cobra la mitad de ese cliente y no gana chispas. (5) Don Evaristo, que lo pide todo por docenas: dos docenas de magdalenas, 24. **Revancha** al final del turno: 4 bandejas de 6; teclea 24 y recupera las chispas. | Sí (3 min 10 s en total) |
| 5:50 | Fin del turno. Cinco aciertos a la primera, contando la revancha: 10 chispas, 10 minutos menos de huerto. Además, la obra ha contado a su favor los tres minutos que ha estado pensando. Rafa le deja 45 ladrillos; tiene 85. | No |
| 6:30 | **Tablón de la plaza:** tres pedidos con su premio a la vista. Elige «El desayuno del viernes», tres problemas distintos entre sí. (a) «Rafa vendió ayer 55 molletes. Hoy ha vendido 30 más que ayer. ¿Cuántos ha vendido hoy?». Es de los primeros de comparar que hace, así que lleva la guía completa: elige cuál de dos dibujos de barras representa lo que pasa y responde «85 molletes». (b) «Hay 6 mesas. En cada mesa desayunan 8 niños. ¿Cuántos niños desayunan?». En el dibujo hay un cartel, «El autobús sale a las 9:30», que no hace falta. 48 niños. (c) «Yoli tenía 120 cuadernos y ha vendido 45. ¿Cuántos le quedan?». Teclea 85. Se ven las barras: «a 120 le quitas 40 y son 80; ¿y si quitas 5 más?». Corrige: 75 cuadernos. | Sí (4 min) |
| 10:30 | Durante el problema (b) ha terminado el Huerto; su inauguración ha esperado a que acabe el pedido. La valla se cierra tramo a tramo y Céntimo, el gato, que dormía entre las lechugas, se queda fuera con cara de fastidio. Sin echar una mano, el huerto no habría terminado hoy. El pedido paga 50 ladrillos (20 por problema, y la mitad por el corregido) y la **estrella del tablón**. Tiene 135 ladrillos y 3 chispas en el farol de Reme. | No |
| 10:50 | Decide: el Aula (100 ladrillos, 24 minutos) o los dos arreglos (la fuente, 40, y el porche, 50). Solo tiene una cuadrilla. Compra el Aula, le quedan 35 y le pone las 3 chispas del farol. | No |
| 11:10 | **Turno en la Papelería.** (1) Llega un camión: apila con clics 2 cajas de 1 000 folios, 3 paquetes de 100 y 4 de 10, y teclea 2 340. (2) Ordena cuatro pedidos de menor a mayor. (3) Un cliente debe 3 € 20 cts y paga con 5 €: 1 € 80 cts en monedas. (4) «4 estantes con 8 cuadernos cada uno»: 32. (5) Otro debe 70 cts y paga con 2 €. Pone 1 € 20 cts. Se abre el cajón: «cuenta desde 70 hasta 2 €». Corrige: 1 € 30 cts. Revancha: debe 60 cts y paga con 2 €; 1 € 40 cts. | Sí (3 min) |
| 14:10 | Segundo turno bien atendido, en un lugar distinto del primero: **estrella de mostrador**. Yoli le deja 45 ladrillos; tiene 80. Al Aula le quedan menos de ocho minutos. | No |
| 14:20 | En el buzón hay una carta de don Próspero Tachón, que quiere el solar de la plaza para un aparcamiento: «¡Te doy 9 cajas de 100 ladrillos! Es más de lo que vale». Reme enseña la tasación: 1 000. «¿Cuela?» No. «¿Cuánto falta?» 100. La carta, tachada, va al álbum como trofeo. | Sí (1 min) |
| 15:20 | Rato suyo: elige el color de los toldos de la Papelería, coloca un banco que Rafa le ha regalado sin avisar y mueve con las flechas el mando «antes y después»: a un lado el gris del primer día, al otro lo que ya ha despertado. Se lo enseña al de al lado. | No |
| 17:10 | **Ronda de obra**, «Échale una mano a Reme»: cinco cuentas rápidas (lo que le falta a 63 para llegar a 100, 6 × 5…). Cada acierto coloca una hilera de azulejos. Acierta cuatro. El Aula termina. | Sí (1 min 30 s) |
| 18:40 | Inauguración del Aula. Compra la fuente (40; le quedan 40). | No |
| 19:00 | **Turno en el Aula.** La maestra ha dicho que esta semana toca la tabla del 4, y es uno de los carteles de la puerta. Cinco cuentas en la pizarra, las cinco bien. La fuente termina a mitad del turno. El Aula le deja 50 ladrillos; tiene 90. | Sí (2 min 30 s) |
| 21:30 | Sale el agua de la fuente. Reme: «¿Dejas algo en marcha?». Vera mira precios: el porche (50 ladrillos, 10 minutos) o el albero del patio (80, 20 minutos), que la dejaría casi sin ladrillos. Elige el porche, le pone las 6 chispas del farol, que le quitan 6 minutos de obra, y le quedan 40 ladrillos. | No |
| 23:00 | Aviso tranquilo en una esquina: «En dos minutos suena el timbre». Mira el mapa. | No |
| 25:00 | **Timbre.** Resumen en una pantalla: «Hoy has hecho 27 cuentas: 23 a la primera y 4 corregidas. Ya te salen las bandejas de 6. Tu hueso de hoy: la vuelta cuando hay que pasar de un euro. La próxima vez: estrenar el porche». Al porche le falta medio minuto de obra; Reme lo termina por la noche. Botón de salir, grande. Ningún «¿una más?». | No |

**Cuenta de la sesión (supuesto, hay que medirlo):** 15 minutos y 40 segundos con una tarea delante (el 63 %), de ellos 4 minutos de problemas escritos; 27 respuestas con un 85 % a la primera; 46 chispas; cuatro inauguraciones; y cuatro decisiones con renuncia (qué compra primero, qué pedido coge de los tres, el Aula o los dos arreglos, qué deja en marcha).

**La comprobación que importa.** El Huerto se compra en el minuto 2 con 24 minutos de obra. Mirando, no termina en la jornada. Echando una mano, se inaugura en el minuto 10:30. Esa diferencia es la promesa del juego y tiene que cumplirse con cualquier ritmo; el apartado 3 dice cómo y el 7 la convierte en prueba automática.

### 2.2 La misma jornada para quien va despacio

Dani es otro alumno inventado: tarda cerca de un minuto por cuenta, acierta dos de cada tres a la primera y lee despacio. El motor le da **turnos cortos** (tres clientes) y **pedidos cortos** (un solo problema, dibujado), que valen lo mismo que los normales. Cuenta hecha a mano con las mismas reglas (supuesto; es la primera que debe repetir la simulación):

| | Vera | Dani |
|---|---|---|
| Respuestas en la jornada | 27 | Unas 14 |
| Minutos con tarea | Unos 15 | Unos 15 |
| Turnos y pedidos | 3 turnos, 1 pedido y 1 ronda | 3 turnos cortos y 1 pedido corto |
| Ladrillos ganados (con la caja de la noche) | 240 | Unos 220 |
| Chispas | 46 | Unas 29 |
| Estrellas del día | 2 | 2 |
| Inauguraciones hoy | 4 | 2, y otra al volver |

Dani va un arreglo por detrás, no un lugar por detrás, y tiene las mismas estrellas. Su Huerto termina hacia el minuto 16: más tarde que el de Vera, pero mucho antes que mirando. Si la simulación o el piloto dieran una diferencia mayor, se corrige el tamaño de los turnos cortos antes que ninguna otra cosa.

### 2.3 Lo que encuentra al volver cinco días después (o veinte)

1. Su ficha en la lista y, al entrar, **una línea de recordatorio** de dónde lo dejó.
2. **Una inauguración nada más entrar.** Mientras el barrio duerme, Reme adelanta 15 minutos de cada obra que quedó en marcha, una sola vez, pasen los días que pasen. Una obra a la que le quedaran 15 minutos o menos aparece terminada. Si con eso no termina ninguna, o no había ninguna en marcha, Reme ha arreglado algo pequeño por su cuenta (un banco, una farola), sin tocar los ladrillos del niño.
3. **La caja de la noche:** lo que dejan los vecinos y cada tienda abierta, idéntico tras un día o tras un mes.
4. **Algo nuevo,** según el calendario de novedades del capítulo (apartado 6.2).
5. En su primer turno, uno o dos clientes habituales traen cuentas que tocaba repasar. Es lo único que ha contado los días.

Nada se ha estropeado, nada ha caducado y nadie le dice que la echaban de menos. No hay rachas ni postales «porque llevas tiempo sin pasar».

### 2.4 Los primeros cinco minutos de la primera vez

Objetivos tomados de los juegos jugados (comprobado: en los tres más rápidos de los seis se empieza a jugar entre los 8 y los 28 segundos y se compra antes del minuto 1, y todos empiezan con algo moviéndose): algo se mueve antes de tocar nada, primer acierto con efecto visible antes del minuto 1, primera inauguración antes del minuto 2, ninguna pantalla de alias, código o explicación por delante, una instrucción cada vez de doce palabras como mucho.

| Minuto | Qué pasa |
|---|---|
| 0:00 | Portada: todo el barrio dormido y en gris en una sola lámina, y un botón grande, «Empezar» (o Intro). Céntimo cruza la calle; en una ventana hay luz. |
| 0:10 | Reme saluda desde la ventana de la Conserjería: «¡Por fin alguien con llaves! Dale a la luz». Un clic y la conserjería toma color: primera ola de color. |
| 0:30 | «¿Quién eres tú?» Seis figuritas de delegado; un clic y la suya aparece en la calle. Sin alias todavía. |
| 0:40 | Primera elección: «Tienes 80 ladrillos. ¿Qué abrimos primero, la panadería de Rafa o la papelería de Yoli? Cuesta 50». La otra queda para después. Clic en el solar y clic en «Abrir». La obra dura 2 minutos. |
| 0:55 | El tendero ya despacha en su puesto provisional y tiene un bocadillo: «¿Me echas una mano?». Clic. «2 bandejas de 5 molletes: ¿cuántos?» Teclea 10 e Intro. La grúa da un salto y la obra termina: primer acierto con efecto. |
| 1:20 | Primera inauguración: cinta, color por la fachada, tres vecinos. |
| 1:50 | Aparece la lista «Lo siguiente» con una misión corta: «Atiende a 3 clientes». Tres clientes fáciles. Cobra 30 ladrillos. |
| 2:50 | Segunda obra, la primera que tarda de verdad: la cancela del cole, 60 ladrillos y 8 minutos. Reme: «Cada chispa le quita un minuto. ¿Me ayudas?». Primera ronda de obra, que tiene que salir bien seguro: cinco cuentas muy fáciles. Quedan 2 minutos. |
| 4:00 | Mientras termina: «¿Cómo te apunto en el llavero?». Elige un alias de una lista cerrada («Lince 7»). El juego le enseña su **carné de delegado** para que lo copie en una tarjeta de papel: alias, figurita y número de ordenador. Es a la vez la personalización y el guardado. |
| 4:50 | La cancela se abre y el color llega al colegio. El director le da el llavero: «Este cole es tuyo. Ponle nombre» (de una lista). |
| 5:00 | Juego libre. «Lo siguiente» enseña la otra tienda, en gris y con su precio. |

En cinco minutos: unas nueve respuestas, dos compras, dos inauguraciones, una elección que ya hace distinto su barrio del de al lado, y figurita y nombre propios. Las dos primeras jornadas sirven además para que el motor sitúe a cada niño: empieza por cuentas del curso anterior y sube según responde. El guion se construye con la misma lista «Lo siguiente» y con datos, sin programa aparte, y lo vigila un robot («primer acierto antes del minuto 1; primera inauguración antes del minuto 2»). Todo es supuesto y es lo primero que hay que probar.

---

## 3. El bucle central y los recursos

El bucle es el de siempre en el género, con una pieza cambiada: donde los juegos comerciales ponen «paga o mira un anuncio», aquí va «echa una mano».

**Recoger la caja de la noche → decidir y comprar → la obra tarda → echar una mano (acelera y da ladrillos) → inaugurar (vuelve el color, la tienda rinde más, llegan vecinos) → se abre algo nuevo → dejar algo en marcha → timbre.**

| Recurso | Cómo se gana | En qué se gasta | Tope |
|---|---|---|---|
| **Ladrillos** (enteros) | La caja de la noche al abrir la jornada; la caja de cada turno; los pedidos del tablón | Abrir y mejorar lugares, arreglos del cole, adornos | El almacén de Reme: de unos cientos al principio a 9 999 al final. Lo que no cabe va a la hucha de la fiesta; nunca se pierde |
| **Chispas** | **Solo** de aciertos a la primera (y de la revancha) | Acortar obras: 1 chispa = 1 minuto. Durante una tarea van directas a la obra de la franja; si no hay obra, se guardan en el farol de Reme | El farol guarda 6. Lo que no cabe va a la hucha de la fiesta |
| **Estrellas** (no se gastan) | Hasta tres por jornada, por trabajo válido al nivel de cada uno. Y una más cuando una destreza llega a oro | Son la puerta para subir de nivel el cole | — |
| *Población* (marcador en la placa del cole) | Cada lugar y cada arreglo inaugurado trae vecinos | No se gasta | Lo fija el nivel del cole |
| *Bombillas* (de la clase, en papel; solo si el maestro usa el cartel) | Las mismas para todo el que ha jugado la jornada | Rellenan el cartel de la fiesta de la clase | El cartel |

Son tres contadores para el niño y un marcador. Se llaman ladrillos, y no monedas, para que nadie confunda lo que cuesta un edificio con los euros de verdad: dentro de un mostrador solo hay euros y céntimos («2 € 35 cts»), y fuera solo hay ladrillos. Un edificio no puede costar euros realistas sin salirse del tope de 9 999.

### 3.1 Cómo acelera una cuenta (la regla que sostiene el encargo de Pablo)

1. **Hay dos relojes y no se mezclan.** La campana de la jornada cuenta minutos reales y no se para nunca. El reloj de cada obra cuenta lo que le falta.
2. **Pensar no cuesta.** Mientras hay una cuenta delante, la pantalla está quieta y la campana no se ve. Por debajo, la obra sigue contando el tiempo que pasa, a favor del niño. Al confirmar la respuesta, la franja da un salto: lo que ha pasado mientras pensaba y, si ha acertado a la primera, las chispas.
3. **Las chispas se pagan por tipo de tarea (supuesto):** 1 por cada cuenta de una ronda, 2 por cada cliente de un turno y por cada cuenta de gestión, y 4 por cada problema del tablón. En el turno corto, 3 por cliente; en el pedido corto, 8 por su único problema.
4. **La garantía, escrita como cota:** un minuto de trabajo válido adelanta la obra al menos el doble que un minuto mirando, sea cual sea la tarea y vaya el niño rápido o despacio. Cuenta repasada: a un minuto por cuenta y dos aciertos de cada tres, un turno corto adelanta casi el triple que esperar; un problema dibujado de tres minutos y medio, dos veces y media. Quien lo falla todo va igual que mirando, nunca peor.
5. **Las obras duran lo bastante para que eso se note (supuesto):** un lugar corriente no cabe en una jornada sin ayuda y cabe de sobra con ella.

Por qué estas reglas y no otras más sencillas: si el reloj de la obra se parase mientras se piensa y una chispa valiera lo mismo que se tarda en ganarla, echar una mano no adelantaría nada, y a quien calcula despacio le retrasaría la obra (cuenta repasada: con chispas de medio minuto y cuentas de 32 segundos, quien trabaja inaugura más tarde que quien mira). Por eso la garantía va escrita como cota y la vigila una prueba automática (apartado 7).

### 3.2 Que nadie cobre la mitad por ir despacio

- **Se paga el turno, no la velocidad.** El turno normal tiene cinco clientes. Quien va despacio (lo detecta el motor por su propio ritmo, o lo marca el maestro en su ficha) tiene turnos de tres clientes que reparten la misma caja y casi las mismas chispas. Lo mismo el pedido: tres problemas, dos, o uno solo y dibujado.
- **Hay un tope de paga completa por jornada (supuesto: cuatro turnos y dos pedidos).** Pasado el tope, seguir trabajando sigue dando chispas, medallas y hucha de la fiesta, pero la caja es la mitad. Así el más rápido no deja atrás al resto.
- **La paga no sube con la dificultad.**
- **Cota para la simulación:** en la semana 8, el alumno lento tiene al menos el 85 % de los edificios del alumno medio.

La investigación proponía «pagar el minuto de trabajo» con un factor de ritmo personal, y aun así su alumno lento llegaba al nivel 5 en 13 de 21 pruebas frente a 20 de 21 (comprobado en el documento de economía). Los turnos cortos son la misma idea en una forma que el niño no nota y que se puede explicar.

### 3.3 Qué compras y qué cambia

Construir tiene que cambiar algo más que el color. Con la llave, cada lugar tiene un **puesto provisional** (un toldo y una mesa) donde ya se despacha, para que el contenido nunca espere a la obra; pero el puesto rinde menos.

| Qué compras | Qué cambia |
|---|---|
| Abrir un lugar (de puesto a tienda) | La caja del turno pasa de 30 a 50 ladrillos; la tienda entra en la caja de la noche (10 ladrillos cada jornada); llegan tres vecinos; el lugar toma color |
| Mejorar un lugar (horno nuevo, estanterías) | Deja 5 ladrillos más cada noche; sus pedidos del tablón son mayores; llega un cliente con manía nuevo; cambia de aspecto |
| Un arreglo del cole (cancela, fuente, porche, pista pintada) | Cuenta para subir el cole de nivel; trae un vecino; amplía el almacén |
| Subir el cole de nivel (pide estrellas y arreglos) | Nivel 2: la **segunda cuadrilla** (dos obras a la vez) y el solar libre de la plaza. Nivel 3: empieza la preparación de la fiesta del capítulo |
| El solar libre de la plaza | Se elige una de tres cosas (quiosco, pista de petanca o templete); las otras dos ya no caben |
| Un adorno | Nada. Es un adorno y se llama así |

**La caja de la noche** es la suma de lo que dejan los vecinos (30) y cada tienda abierta. Es igual tras un día o tras un mes, la recoge el niño sumándola, y es lo que «trabaja para él»: quien abre y mejora, ingresa más. Con el reloj de las obras y el timbre no hace falta nada que produzca en tiempo real.

**La hucha de la fiesta.** La fiesta de cada capítulo es una obra larga y sin reloj que se llena con lo que rebosa del almacén y del farol y con los pedidos de la fiesta. Es el destino sin fondo del juego: quien va deprisa nunca se queda sin nada que hacer con lo que gana, y nada de lo trabajado se pierde.

### 3.4 Dos puertas distintas

- **Las llaves deciden qué lugares están abiertos, y son de la clase.** Llegan por el calendario de la clase (semanas desde la fecha de inicio que pone el maestro; si no pone ninguna, desde la primera jornada de ese ordenador), de dos en dos, y no por jornadas jugadas: quien faltó dos semanas tiene las mismas llaves que los demás. El orden de construcción dentro de lo abierto es libre.
- **Las estrellas deciden cuánto ha crecido el cole de cada uno.** Salen solo del trabajo válido, medido al nivel de cada niño:
  - la **estrella de mostrador**, por dos turnos bien atendidos en dos lugares distintos;
  - la **estrella del tablón**, por un pedido resuelto, del tamaño que le toque;
  - la **estrella de mejora**, por acertar a la primera el «hueso» de la jornada anterior. La gana igual quien va despacio que quien va deprisa.
- **Quien ha faltado se pone al día.** El juego sabe cuántas estrellas habría a estas alturas del calendario con una jornada semanal. Quien va por debajo (por enfermedad, o porque llegó en enero) gana cada estrella doble hasta alcanzarlo. No es una racha: nunca se pierde nada por no venir.

### 3.5 Las piezas del género y las decisiones

El documento de referentes recoge, de wikis y análisis de diseño (solo llegó a abrir un juego), que los constructores con esperas comparten seis piezas. Se copian las seis: recurso corriente (ladrillos), recurso que salta esperas (chispas, ganadas y no compradas), almacén con tope, pocas obras a la vez (una cuadrilla; la segunda, al subir el cole a nivel 2), edificio llave (el cole) y tablón de pedidos. Se quita lo que sirve para vender o para obligar a volver: pagar, perder lo no recogido, ofertas con cuenta atrás, sobres de azar, premios por minutos conectado, calendario de siete días y clasificaciones.

Se dejan fuera a propósito el segundo material de obra y la producción triple de dos minutos («a toda marcha»): un segundo almacén es ruido en 25 minutos semanales y una ventana de «ahora todo rinde el triple» mete prisa. El material sigue estando, pero como lista de la obra que se puede calcular (cuántos lotes de sillas, cuántos rollos de valla), no como algo que haya que comprar aparte. Pablo lo ha confirmado: un solo recurso.

**Decisiones con renuncia.** Cada jornada tiene que ofrecer al menos tres momentos con dos o más compras posibles. Las decisiones que existen de verdad son: cuál de las dos llaves construyo primero; lugar nuevo, mejora o arreglos; a cuál de las dos obras le pongo las chispas (desde la segunda cuadrilla); qué pedido cojo de los tres; cuántas bandejas horneo hoy (la única cuenta que cambia lo que rinde un turno); qué dejo en marcha al irme; y, una vez por calle, qué pongo en el solar libre, cómo se llama mi tienda y de qué color son sus toldos. Cada llave abre a la vez dos lugares y dos arreglos de precio parecido, para que nunca haya un camino único. **Criterio para el piloto:** tras cuatro jornadas, dos niños tienen barrios distintos a simple vista y cada uno sabe contar una decisión que le salió bien.

---

## 4. Cómo entran las matemáticas en el modo normal

### 4.1 Cuatro entradas y ocho reglas

1. **El oficio de cada lugar (turnos).** Unos pocos clientes en un lugar. La cuenta es la acción: no se despacha sin hacerla. Cada lugar tiene un **juego propio que el niño puede nombrar** («el de las bandejas», «el de la vuelta», «el del camión») y que se hace con clics, no tecleando: llenar bandejas, apilar cajas, poner monedas, mover las agujas. Al menos dos de cada cinco clientes se atienden así. El resto son **clientes habituales**, vecinos con una manía que es una destreza (doña Angustias y su billete grande, don Evaristo y sus docenas), y es el motor quien los manda a la cola cuando toca repasar.
2. **Los pedidos del tablón.** Problemas escritos que unen el colegio con un negocio. Van siempre aquí y siempre mezclados, para que el lugar no delate la operación. Solo ellos, y el juego «¿Qué operación es?», cuentan como resolución de problemas: lo que se hace en un mostrador es cálculo en contexto, porque allí el propio sitio dice qué operación toca.
3. **Las cuentas de la propia gestión.** Son un botón optativo dentro del panel de una compra («Lo calculo yo: las lechugas»). Si no se pulsa, no aparece nada y la compra sigue igual. Si se pulsa y se acierta, pasa algo pequeño y real: el pedido sale justo y la obra empieza con dos minutos hechos, o se paga el presupuesto más barato.
4. **La ronda de obra,** que es el encargo literal de Pablo y no se disfraza de otra cosa (apartado 4.3).

Las ocho reglas, cada una con su única excepción dicha:

1. **Nunca una pregunta delante de una puerta.** Comprar, construir, recoger y decorar no piden resolver nada.
2. **Los turnos, los pedidos y las rondas los empieza siempre el niño,** pulsando un bocadillo o un botón. Ninguna cuenta se abre en una ventana que haya que cerrar. Excepción: en los primeros cinco minutos el juego señala con una mano el primer bocadillo.
3. **Cada cuenta tiene dueño y motivo.** No hay cuentas sueltas con una frase delante dentro de una tienda: los repasos de cálculo entran con un vecino cuya manía los explica, o van a la ronda de obra o al Entrenamiento, que no fingen.
4. **Mientras hay una cuenta delante, nada se mueve y la campana no se ve.** El efecto llega después de responder, dura menos de un segundo y es sobrio. Antes y después sí hay vida: el cliente entra, pone cara, se va contento, las monedas caen al cajón, se ve la cola. Las olas de color se reservan para las inauguraciones.
5. **Una cuenta, un efecto.** Si hay obra, salta la franja; si no la hay, se enciende una luz del farol de Reme, que se ve en el mapa.
6. **La cuenta decide lo que pasa.** El error se ve en el mundo (las bandejas con sus filas, el cajón abierto) y se convierte en un problema más pequeño con los mismos datos. Lo corregido se cobra a medias y no cuenta para el dominio.
7. **En los problemas escritos nadie anuncia la operación y nadie puede adivinar la trampa.** Ni el personaje ni el lugar dicen qué hay que hacer. El lenguaje que engaña («30 más que ayer», cuando hay que restar) y el dato que sobra salen al azar: hay pedidos sin ninguno, con uno o con dos. Y solo le llegan al niño que ya resuelve los directos de ese tipo. La ayuda es siempre «represéntalo» (el dibujo de barras), nunca una palabra clave.
8. **Leer no puede ser la barrera.** Como mucho tres frases cortas y unas 30 palabras, con la pregunta en línea aparte; una prueba automática lo mide en todos los enunciados. El dato que sobra puede ir en el dibujo (un cartel con el horario) en vez de en el texto. Quien lee despacio tiene el pedido corto, con la situación dibujada. No hay lectura en voz alta fiable ni cascos; la lectura larga se queda en «el problema del día» de la pizarra, donde lee el maestro.

Tres reglas más pequeñas para que no se gane sin aprender: una pregunta de sí o no solo vale con su número («no; faltan 5»); todo reparto con resto lleva la pregunta completa y sin doble lectura («¿cuántas bolsas llenas puedes vender?», «¿cuántas mesas hacen falta para que todos se sienten?»), con dos casillas si se piden llenas y sobrantes; y una respuesta errónea dada en menos de un segundo y medio no cuenta ni paga, con un aviso amable de «léelo con calma».

### 4.2 Qué cuenta lleva cada acción

Catálogo de partida. La última columna dice por dónde entra: G = botón de gestión, T = turno de oficio, P = pedido del tablón, R = ronda, A = capa de aula (pizarra, papel y maestro). Los códigos van sin el prefijo «MAT.2.». Los ejemplos están repasados. Que un saber aparezca aquí no significa que su actividad exista ya: dice dónde tendrá sitio. Comprobado con un programa contra la lista oficial: aparecen los 68 saberes del ciclo y ningún código inventado.

| N.º | Acción | Tarea (ejemplo) | Saberes | Entra |
|---|---|---|---|---|
| 1 | Mirar un solar y apuntar la meta | «Aula: 100. Tienes 65. ¿Cuánto te falta?» (35) | A.3.1, A.4.3 | G |
| 2 | Decidir entre dos compras | «Tienes 135. El Aula cuesta 100 y la fuente 40. ¿Te llega para las dos?» (no; faltan 5) | A.2.2, A.3.7 | G |
| 3 | Pedir el material justo de una obra | «4 bancales con 6 lechugas cada uno» (24). «25 sillas en lotes de 6: ¿cuántos lotes hacen falta para que nadie se quede de pie?» (5) | A.3.4, A.4.3 | G |
| 4 | Vallar el huerto | «Mide 6 m por 4 m. ¿Cuántos metros de valla?» (20). «Viene en rollos de 8 m: ¿cuántos rollos hacen falta?» (3) | C.4.1, A.3.4 | G |
| 5 | Repartir las chispas entre dos obras | «Al Aula le faltan 9 minutos y a la fuente 4. Tienes 6 chispas. Si acabas la fuente, ¿cuántos minutos le quedan al Aula?» (7) | B.1.3, A.3.4 | G |
| 6 | Poner el timbre de fin de obra | «Reme empieza a las 10:40 y tarda 35 minutos. Pon el reloj» (11:15) | B.1.3, B.2.2 | G |
| 7 | Leer el tablón de peticiones de los vecinos | Pictograma (cada carita, 5 votos): «¿Qué piden más? ¿Cuántos votos más que la fuente?». Si se construye lo más pedido, llega un vecino más | E.1.1, E.1.4 | G |
| 8 | Elegir entre tres presupuestos | Ordenar 2 350, 2 305 y 2 000 de menor a mayor con < y >; se paga el que se elige | A.4.2, D.3.3 | G |
| 9 | Decidir la hornada del día | Gráfico de barras con los pedidos: «¿Cuántas bandejas de 8 horneas?». Si faltan, un cliente se va sin pan; lo que sobra va al comedor | E.1.1, E.3.1, D.2.1 | G |
| 10 | Poner nombre a la plaza con una votación | Recuento con palotes de 20 papeletas, subir las barras y marcar la moda; el nombre ganador se queda | E.1.2, E.1.3, E.1.4 | G |
| 11 | Colgar los farolillos de la fiesta | Serie redondo, estrella, estrella…: «¿Cómo es el 14.º?» (estrella). Formas y no solo colores | D.1.1 | G |
| 12 | Revisar un papel antes de firmarlo | Un tique mal sumado, una valla «de 3 km», la oferta de Tachón: «¿Cuela?» y, si no, el número correcto. Con la calculadora de Reme, o completando la prueba: «para comprobar 120 − 45 = 75, suma 75 + ☐» | A.2.5, B.3.3, D.3.1, D.4.2 | G y T |
| 13 | Hornear por bandejas | «3 bandejas de 6: ¿cuántos molletes?» (18). «24 molletes y 6 por bandeja: ¿cuántas bandejas?» (4) | A.3.3, A.4.3 | T |
| 14 | Cobrar y dar la vuelta | «Debe 1 € 60 cts y paga con 5 €» (3 € 40 cts, con monedas) | A.5.1, A.3.1 | T |
| 15 | Embolsar | «30 molletes en bolsas de 4. ¿Cuántas bolsas llenas puedes vender? ¿Cuántos molletes sobran?» (7 y 2) | A.3.4, A.4.3 | T |
| 16 | Recibir un camión | «2 cajas de 1 000 folios, 3 paquetes de 100 y 4 de 10. ¿Cuántos folios?» (2 340) | A.1.1, A.2.1, A.2.3, A.4.1 | T |
| 17 | Preparar el lote de un aula | «25 alumnos y cajas de 12 lápices. ¿Cuántas cajas hacen falta para que todos tengan lápiz?» (3) | A.3.4, A.4.3 | T |
| 18 | Estimar y pesar | «¿Cuál de estas bolsas pesa más o menos un kilo?». Añadir naranjas hasta 1 500 g. «2 kilos a 1 € 50 cts el kilo» (3 €) | B.3.2, B.2.2, B.1.2, B.3.1 | T |
| 19 | Despachar medios y cuartos, y dar el turno | «¿Qué pesa más, 1/4 de kilo o 1/2 kilo?». «Va por el 37.º y tú tienes el 41.º: ¿cuántos hay delante?» (3) | A.2.4, A.4.2, A.2.7 | T |
| 20 | Partir la empanada del comedor | 8 porciones iguales: «Aparta 3/8. ¿Qué fracción queda?» (5/8) | A.2.4 | T |
| 21 | Montar el comedor | «52 comensales y mesas de 8. ¿Cuántas mesas hacen falta para que todos se sienten?» (7) | A.3.4, A.4.3 | T |
| 22 | Servir jarras y vasos | «Jarra de 2 litros, vasos de 250 ml. He servido 5. ¿Cuánto queda?» (750 ml) | B.1.2, B.3.1 | T |
| 23 | Cortar listones a medida | «Listón de 2 m y baldas de 45 cm: ¿cuántas salen y cuánto sobra?» (4 y 20 cm) | B.1.2, B.2.2, B.3.1 | T |
| 24 | Elegir con qué se mide y medir a pasos | «¿Qué mides con la cinta, con la balanza y con la jarra?». «La esquina de la baldosa es un ángulo recto: ¿este es más abierto o más cerrado?». Medir el huerto a pasos sobre la cuadrícula | B.1.1, B.2.1 | T |
| 25 | Pintar las líneas de la pista | Señalar las paralelas, las perpendiculares y las oblicuas; elegir la figura que falta por su nombre | C.2.1, C.1.1, C.1.3 | T |
| 26 | Ordenar el almacén de la ferretería | Cajas y botes: caras y aristas, «¿cuál rueda?»; contar los cubos de una pila; armar un marco con piezas | C.1.1, C.1.2, C.1.4 | T |
| 27 | Diseñar el zócalo de azulejos | Completar la mitad simétrica de un azulejo y repetirlo a lo largo de la pared | C.3.1, C.3.2, C.4.3 | T |
| 28 | Organizar el reparto del pan | Ordenar flechas y un «repite 3 veces» sobre el plano; corregir el paso que falla; seguir un itinerario | C.2.2, C.2.3, D.4.1 | T |
| 29 | Programar una excursión | «47 alumnos y 3 maestras; microbuses de 20 plazas. ¿Cuántos hacen falta?» (3). «Pasa cada 12 minutos: 8:00, 8:12, 8:24…» (8:36) | A.3.4, B.1.3, D.1.1 | T |
| 30 | Llevar la hucha del cole | «64 + ☐ = 120» (56); decidir si una línea del libro «es igual o no es igual» | D.3.2, D.3.1, A.5.1 | T |
| 31 | Leer placas y relojes antiguos | Números romanos hasta el XII en el reloj de la plaza y en los tomos de la biblioteca, con la tabla delante | A.2.8 | T |
| 32 | Montar la tómbola | «Prepara un bombo donde ganar sea posible pero no seguro»; comparar dos bombos y hacer 20 tiradas a la vista | E.2.1, E.2.2, E.2.3 | T |
| 33 | Comparar el agua de dos meses | Dos gráficos de barras del consumo del cole: «¿Qué mes se gastó más? ¿Qué ha cambiado?». La patrulla del agua se reparte las tareas | E.1.5, E.3.1, F.2.7 | T y A |
| 34 | Atender un pedido del tablón | «Rafa vendió ayer 55 molletes. Hoy ha vendido 30 más que ayer. ¿Cuántos ha vendido hoy?» (85 molletes), decidiendo la operación, con barras y con unidad | A.3.2, A.3.5, A.3.7, C.4.2 | P |
| 35 | Atender un pedido abierto | «Gasta entre 45 € y 50 € en la merienda»: valen varias soluciones | A.3.6, A.5.1 | P |
| 36 | Redactar un pedido para el tablón | Montar un problema con piezas de enunciado y copiarlo en una tarjeta para la clase | D.2.2 | P y A |
| 37 | Adelantar una obra echando una mano | Cinco cuentas rápidas: complementos a 100, tablas, sumas y restas de cabeza | A.3.1, A.3.4 | R |
| 38 | «Siempre, a veces o nunca» (rutina de pizarra) | «Si sumo dos números impares, sale un número par»: buscar ejemplos y decidir | A.3.8 | A |
| 39 | Contar cómo se ha hecho | En el cuaderno y en la puesta en común; lo valora el maestro | A.2.6 | A |
| 40 | Elegir encargo, pedir ayuda después de intentarlo y hacer la revancha | No se puntúa en pantalla: el juego lo anota y lo valora el maestro | F.1.1, F.1.2, F.1.3 | A |
| 41 | El problema del día por equipos de cuatro | Con papeles impresos (lector, calculista, comprobador y portavoz) y una rúbrica de una línea; el maestro observa | F.2.1, F.2.2, F.2.3, F.2.5, F.2.6 | A |
| 42 | Tarjetas «las matemáticas de cada oficio» | Imprimibles para hablar en clase de para qué las usa cada tendero | F.2.4 | A |

**Lo que queda para el maestro, fuera del juego.** Ninguna pantalla trabaja de verdad estos saberes; el juego solo da la ocasión, el papel o un indicador: A.2.6 (explicar el proceso), F.1.1 (emociones), F.2.1 (respeto a las diferencias), F.2.3 (emociones de los demás) y F.2.4 (valorar la aportación de las matemáticas). Y solo en parte, con una rutina que el maestro dirige y evalúa: A.3.8, F.1.2, F.1.3, F.2.2, F.2.5, F.2.6 y F.2.7. Son doce de los 68.

Además, la pantalla enseña siempre matemáticas que nadie pregunta: el precio pintado en cada solar, «te faltan 35», el reloj de cada obra, la suma de la caja de la noche.

### 4.3 Qué va como «oficio» y qué va como «ronda»

- **Oficio** (turnos, botones de gestión y pedidos del tablón): la cuenta es la acción de un lugar y decide lo que pasa. Es la pieza principal. Aquí va lo que tiene una acción natural: dinero, tablas en bandejas, repartos con resto, medida, tiempo, perímetro, lectura de datos y los problemas.
- **Ronda:** cinco cuentas seguidas que no fingen ser otra cosa. Hay dos. La **ronda de obra** («Échale una mano a Reme») lleva cálculo rápido y los repasos de cálculo que no caben en ninguna tienda, así que la práctica de fluidez tiene un rato dentro de la jornada. El **turno del Aula** es el comodín del maestro: el niño elige entre los carteles de la puerta y el maestro dice en clase cuál toca esta semana. El Aula puede usar cualquier pantalla de trabajo ya programada, no solo el teclado; lo que no está programado no puede ser tema.

Reparto previsto del tiempo de matemáticas (supuesto): la mitad en turnos y gestión, una cuarta parte en pedidos del tablón y otra cuarta parte en rondas. Los problemas escritos nunca van en una ronda. Para que el juego no sea «cálculo con decorado», las estrellas piden cosas distintas: una se gana en los mostradores y otra solo en el tablón.

Lo que en la prueba con alumnado se sienta ejercicio disfrazado se saca del oficio y se manda, sin disfraz, a la ronda o al Entrenamiento. Cada botón de gestión tiene que pasar una pregunta: «si el niño responde otra cosa, ¿pasa algo distinto en el barrio?».

### 4.4 El indicador: tiempo con matemáticas

**Objetivo: alrededor del 60 % de la jornada con una tarea matemática en pantalla (entre el 55 y el 65 %) y, dentro de ese tiempo, al menos una cuarta parte en problemas escritos.** Este es el número que manda, y se dice sin rodeos: el juego es para clase y el maestro necesita que la mayor parte de la hora sea trabajo. El juego registra él mismo los segundos, con un máximo de 90 por cuenta sin tocar nada, para que un niño mirando por la ventana no sume tiempo de matemáticas. Al lado del tiempo va siempre el número de respuestas, que es el dato útil para el maestro. Si el tiempo con tarea baja, se acortan las esperas; las inauguraciones no se recortan.

### 4.5 Por qué no es un peaje, y cómo se sabrá si lo es

Un peaje es una pregunta que hay que pagar para volver a lo divertido; es lo que hunde a Prodigy, un juego de matemáticas muy extendido (según la investigación del repositorio: 4 problemas en 19 minutos de juego). Aquí: todo avanza sin cuentas, despacio; las cuentas las empieza el niño; el trabajo y su premio están en la misma pantalla; cada cuenta es el trabajo de alguien con nombre; son cortas y acaban; casi siempre salen, porque el motor busca que acierte unas 85 de cada 100 (valor de partida razonable, no un óptimo demostrado); y fallar no quita nada.

Lo que **no** se puede afirmar: que esto baste para que un niño al que no le gustan las matemáticas las elija. La columna del juego sigue siendo «matemáticas que pagan», el patrón con peor pronóstico para el interés a largo plazo: los premios esperados lo reducen, y más en niños que en adultos (dato de experimentos de laboratorio que recoge el documento de ciencia del aprendizaje). Que un niño empiece turnos «sin que nadie se lo pida» tampoco prueba que le gusten, porque los turnos pagan y los tenderos llaman.

Por eso el gusto se mide aparte, con una elección que no paga. En el piloto, después del timbre, hay cinco minutos con tres puertas: decorar, mirar el álbum o una tanda de «¿Qué operación es?» que ese día no da nada. Se cuenta quién elige qué. Se añade una pregunta en papel sobre si les gustan las matemáticas, antes y a las cuatro semanas, y tres preguntas a mano alzada (qué harían si se quitaran las cuentas, quién querría seguir tras el timbre, quién lo ha abierto en casa). **Umbral escrito antes de probar:** si menos de un tercio elige las matemáticas sin premio, se quitan las chispas por cuenta (se paga solo el turno entero) y se dan más premios que no se anuncian, como el banco que Rafa regala sin avisar tras un turno redondo.

---

## 5. El modo Entrenamiento: los talleres de tarde

Las actividades extraescolares de un colegio andaluz van por la tarde; ese es el modo Entrenamiento. Aquí se dice sin disfraz: esto es practicar.

- **Cómo se entra.** Por el edificio «Talleres de tarde» del mapa y por un botón fijo de la barra de arriba. Está abierto siempre, dentro y fuera de la jornada, y también cuando el barrio ya duerme. El juego lo ofrece sin insistir en tres momentos: tras dos fallos seguidos, mientras dura una obra larga y en el resumen del timbre.
- **Qué se elige.** Una de cinco cosas: una destreza concreta («solo multiplicaciones», «la tabla del 7», «solo divisiones con resto», «solo dar la vuelta»), que es lo que pidió Pablo; un lugar («lo de la panadería»); «mis huesos» (las tres que peor lleva, que calcula el motor); un repaso mezclado de lo ya dominado; o el taller que el maestro recomiende, que aparece como un cartel en la puerta y no como una tarea pendiente. Además, para quien ya tiene alguna destreza en plata, el **reto con tiempo** (ver más abajo).
- **El taller recomendado (decisión de Pablo).** El maestro puede recomendar un taller a toda la clase o **a un alumno concreto**. El de un alumno aparece como un cartel en la puerta de los talleres de ese niño y de nadie más: sin fecha, sin marca de «pendiente», sin tachón de «hecho» y sin aviso que insista. Lo pone y lo quita el maestro desde la hoja de ajustes de la ficha (apartado 9). El informe enseña lo que el niño ha entrenado, como siempre, pero no tiene una columna de «hizo o no hizo lo recomendado» (supuesto: así no se convierte en deberes). Si el alumno trabaja en otro ordenador, el cartel solo le sigue si le sigue la partida (apartado 11.1).
- **Qué está abierto.** Las destrezas que ya existen en esa versión del juego y cuyos pasos previos el niño ya tiene. Las demás se ven como «todavía no», salvo que el maestro las abra. Así nadie de 3.º se mete en septiembre en «divisiones con resto» con un ejemplo resuelto como única enseñanza.
- **Cómo es.** Tandas de 10 con la pantalla de trabajo limpia, sin clientes ni decorado: dos de calentamiento, seis a su nivel y dos finales de otra cosa, para no acostumbrarse al bloque. Si la destreza es nueva, empieza con un ejemplo resuelto. Sin ningún reloj (la única excepción es el reto con tiempo, que se pide aparte).
- **Los problemas no se entrenan por operación,** porque regalaría la decisión. Se entrenan por tipo de situación (juntar, quitar, comparar, repartir) o con el juego «¿Qué operación es?», en el que se decide sin calcular.
- **Qué da, el mismo día.** Avance real en la destreza (es el mismo motor y el mismo perfil que el modo normal). Las medallas de **bronce y plata** se pueden ganar entrenando, con su sello en «Mi libreta». Cada tanda terminada enciende una ventana del edificio de los talleres. Una marca personal, privada y sin reloj («tu mejor tanda: 9 de 10»). Y al llegar a plata, **un vecino viene de visita**: se le ve en la plaza.
- **Qué da después.** El vecino de visita se queda a vivir cuando la destreza llega a oro, y el oro se confirma otro día, fuera del taller: el motor pone esa confirmación como primer cliente del turno siguiente (o en una ronda o en el Aula, si la destreza no tiene tienda). *Trabajar trae ladrillos; entrenar prepara la llegada de un vecino.*
- **Qué no da.** Ni ladrillos, ni chispas, ni estrellas de constancia. El barrio solo crece en las jornadas.
- **El reto con tiempo (decisión de Pablo).** Es la única tarea del juego con un reloj a la vista, y por eso va con cinco cierres:
  1. **Voluntario:** es una puerta más de los talleres. El juego nunca lo ofrece por su cuenta (ni tras un fallo, ni en el resumen del timbre).
  2. **Solo sobre lo que ya se sabe:** se puede elegir una destreza que el niño tenga en plata o más. Las demás no salen en la lista.
  3. **Contra uno mismo:** una tanda de 10 cuentas de esa destreza con un reloj que cuenta hacia arriba. La marca personal es el mejor tiempo con al menos 9 aciertos («tu mejor marca en la tabla del 4: 10 de 10 en 1 min 12 s») (supuesto). No hay clasificación, ni comparación con nadie, ni marca de otro que batir, y la marca no sale en el álbum ni en ninguna pantalla que vea otro.
  4. **No cuenta para nada:** no escribe en el perfil de aprendizaje, así que nunca sube ni baja una medalla ni la nota, y no da ladrillos, chispas, estrellas ni vecinos.
  5. **No existe para quien tiene marcado el «modo tranquilo»:** a ese niño no se le enseña la puerta.
- **Relación con el modo normal.** El Entrenamiento sirve para aprender algo nuevo o que cojea, en bloque; el modo normal lo mezcla con todo lo demás y lo repasa con días de por medio.

---

## 6. El mundo

### 6.1 Una sola vista

El colegio está en el centro del mapa y el barrio crece a su alrededor por calles. Desde la portada se ve el barrio entero, dormido: la meta grande está a la vista desde el primer minuto. Los edificios van en **solares fijos** ya dibujados: el niño decide qué construye y en qué orden, no dónde, salvo en el solar libre de cada calle. Cada solar lleva su precio pintado y dice cuánto falta. Regla de origen, tomada de la investigación del barrio: ningún negocio existe sin un pedido del colegio que lo justifique. Así el barrio no se come al cole.

Cada lugar pasa por cuatro estados: **dormido** (en gris, con la persiana bajada), **con llave** (puesto provisional: ya se despacha, a media caja), **en obras** (andamio y reloj) y **abierto** (a color, con dos aspectos según su nivel). El gris es un filtro del navegador sobre la misma imagen, igual que el color de los toldos que elige el niño, y el puesto y el andamio son un único dibujo cada uno para todo el juego.

### 6.2 Capítulos, plan de contenidos y calendario de novedades

Son dos cosas distintas y no van pegadas.

**El capítulo es una calle:** cuatro o cinco lugares, precios que vuelven a ser pequeños, una pieza grande del colegio y una fiesta final que deja algo que se queda. Lo anterior se conserva entero. El maestro puede cambiar el orden de los capítulos 2 a 6.

| Cap. | Zona | Lugares nuevos | Lo que deja la fiesta |
|---|---|---|---|
| 1 | La calle del Colegio | Conserjería, Aula, Huerto, Panadería, Papelería; tablón de la plaza y talleres de tarde | Chocolatada de reapertura: las luces de la calle se quedan encendidas |
| 2 | La plaza del Mercado | Comedor y cocina, Frutería, Carnicería-charcutería, Caja de ahorros | Mercadillo: la tómbola se queda en la plaza y se puede usar |
| 3 | El patio y los oficios | Pista y gimnasio, Ferretería-carpintería, Taller de azulejos, Biblioteca | Desayuno andaluz: el zócalo de azulejos diseñado por el niño |
| 4 | La calle Ancha | Churrería-bar, Parada del autobús, Ultramarinos, Taller del robot | Carnaval |
| 5 | La plaza del Ayuntamiento | Ayuntamiento, Radio y estación del tiempo, Punto limpio, Almazara | Excursión y bandera verde |
| 6 | La Feria | Recinto ferial, Observatorio | La feria, con todo el barrio encendido |

**El plan de contenidos dice qué cuentas salen en cada momento del curso,** en cualquier calle. Cada lugar tiene cuentas de nivel de 3.º y de nivel de 4.º, y el plan por defecto da dos vueltas, una por curso, con el orden por trimestres que siguen casi todos los libros (comprobado en el documento de didáctica; cada editorial tiene variantes y el maestro puede reordenarlo). Hay un único ajuste inicial, **«curso: 3.º o 4.º»**. Un grupo de 4.º que empiece de cero juega la misma calle del Colegio con cuentas de 4.º.

**La primera calle sirve para los dos cursos desde el principio (decisión de Pablo: «cada año uno distinto»).** No se puede saber de antemano si la primera clase que la juegue será de 3.º o de 4.º, así que la calle del Colegio se entrega con las dos listas de destrezas del apartado 12.2, una por curso, y el ajuste «curso» elige cuál se usa. Los lugares, la economía, los dibujos y el calendario de novedades son los mismos; cambian las cuentas que traen los clientes, los pedidos del tablón y las rondas. Lo que de la lista de 4.º necesita una pantalla de otra calle (las fracciones, que piden la pantalla de partes iguales del comedor) espera a esa calle y, mientras, queda para el maestro.

| Trimestre | 3.º | 4.º |
|---|---|---|
| 1.º | Dos jornadas de repaso de 2.º; números hasta 9 999; suma y resta; primeras tablas; dinero sencillo; el reloj; problemas de juntar, quitar y comparar | Números a fondo y números romanos; suma, resta y multiplicación; estimar; problemas de dos pasos |
| 2.º | Todas las tablas; multiplicar; repartir y agrupar, con resto; medios y cuartos; problemas de multiplicar y dividir | Dividir a fondo; fracciones hasta doceavos y compararlas; igualdades con hueco; problemas con el dato escondido |
| 3.º | Longitud, masa y capacidad; figuras y cuerpos; perímetro y simetría; tablas y gráficos; seguro, posible e imposible; órdenes con flechas | Medida con cambios de unidad; ángulos; itinerarios y programas; comparar gráficos y la moda; comparar probabilidades; conjeturas |

**Regla por defecto.** Una destreza no sale en los lugares hasta que le toca por el plan o el maestro la abre; antes solo está en el Entrenamiento. El maestro abre; no tiene que ir cerrando lo que aún no ha dado.

**Qué garantiza el juego sobre el contenido, dicho con honradez.** El contenido ya programado no espera a que el niño compre (para eso está el puesto provisional) ni a que su calle esté dibujada: una cuenta puede existir en los Talleres y en el Aula, con la pantalla limpia, antes de que exista su tienda. Lo que no está programado no existe en ningún modo. **El contenido va por delante del dibujo:** de cada capítulo se entregan primero sus pantallas de trabajo limpias y después su calle. La zona del maestro publica la lista de saberes y criterios que cubre la versión instalada.

Con ese orden de entrega, cada criterio que se evalúa en 3.º tiene contenido en los capítulos 1 a 3. Por eso el capítulo 2 trae la capacidad (jarras del comedor) y un primer trozo de azar (la tómbola del mercadillo), y el 3 trae las órdenes con flechas (el circuito del gimnasio) y los números romanos (los tomos de la biblioteca). Queda por comprobar con un programa, igual que se hizo con los saberes.

**Calendario de novedades del capítulo 1.** Un capítulo dura **12 jornadas** (una sola cifra, de la que salen precios y duraciones): un trimestre con una sesión semanal, que es lo que Pablo tiene («normalmente una por semana de cada asignatura») y, por tanto, el caso de diseño. Cada jornada tiene un estreno garantizado (supuesto; es la plantilla de los demás capítulos):

| Jornada | Estreno |
|---|---|
| 1 | La Conserjería, la primera tienda (a elegir entre dos), la cancela y la figurita propia |
| 2 | La otra tienda, el tablón de la plaza y el primer cliente con manía |
| 3 | Las llaves del Aula y del Huerto; primera carta de Tachón |
| 4 | El cole sube a nivel 2: segunda cuadrilla |
| 5 | El solar libre de la plaza: elegir una de tres cosas |
| 6 | Primeras mejoras (el horno nuevo); un vecino llega de visita desde los talleres |
| 7 | La votación del nombre de la plaza |
| 8 | Toldos de color y nombre para las tiendas; Tachón planta su cartel en un solar |
| 9 | El cole sube a nivel 3: empieza la preparación de la fiesta |
| 10 | Los pedidos grandes de la chocolatada |
| 11 | Se desmonta el plan de Tachón para este capítulo |
| 12 | La chocolatada; la calle se queda con las luces encendidas |

**La calle terminada.** La primera clase irá por delante de la producción desde el segundo trimestre: acabará su calle antes de que exista la siguiente. Cuando no queda nada que construir, el juego sigue ofreciendo turnos, pedidos que se renuevan, pedidos abiertos, medallas que suben a diamante, adornos y una hucha de la fiesta que se puede volver a llenar para repetirla. Reme lo dice sin prometer fechas: «La calle está despierta. La plaza del Mercado todavía duerme». Con dos o tres jornadas por semana la calle se agota antes; la simulación tiene que decir cuándo.

### 6.3 Tabla única de lugares

Son 23 lugares, la fiesta del capítulo 2 y cuatro piezas comunes. La última columna dice qué hay que programar: **D** = solo datos nuevos sobre pantallas que ya existen; **N** = hace falta una pieza nueva de pantalla (entre paréntesis, cuál); **A** = no se corrige solo y depende de la capa de aula. Los códigos van sin el prefijo «MAT.2.».

| Lugar | Cap. | Qué se hace allí | Saberes | Programa |
|---|---|---|---|---|
| Conserjería de Reme | 1 | «El del reloj»: hora de inicio y de fin de las obras, duraciones, calendario; llaves numeradas en serie | B.1.3, B.2.2, D.1.1 | N (reloj) |
| Aula (comodín del maestro) | 1 | El tema de la semana, con cualquier pantalla ya hecha; cálculo mental, suma y resta | A.3.1, A.3.4, A.4.1, A.4.3 | D |
| Huerto | 1 | «El de los bancales»: plantar por filas y columnas, vallar (perímetro), medir a pasos y con cuadrícula | A.3.3, C.4.1, B.2.1 | N (cuadrícula) |
| Panadería | 1 | «El de las bandejas» y «el de la vuelta»: tablas en bandejas, docenas, bolsas con resto, vuelta sencilla; la hornada del día | A.3.3, A.3.4, A.5.1, E.1.1 | N (bandejas, monedas) |
| Papelería | 1 | «El del camión»: números hasta 9 999 por cajas, descomponer y ordenar; lotes; presupuesto en tabla y «¿me llega?» | A.1.1, A.2.1, A.2.2, A.2.3, A.4.2, D.2.1 | D |
| Comedor y cocina | 2 | Mesas y turnos con resto; porciones de empanada; jarras y vasos | A.2.4, A.4.2, B.1.2, B.3.1 | N (partes iguales, jarra) |
| Frutería | 2 | «El de la balanza»: kilos y gramos, medio y cuarto de kilo, precio por kilo, estimar pesos | B.1.2, B.2.2, B.3.1, B.3.2 | N (balanza) |
| Carnicería-charcutería | 2 | Medios y cuartos de kilo, comparar fracciones, el turno (ordinales) | A.2.4, A.2.7, A.4.2 | D |
| Caja de ahorros (la hucha del cole) | 2 | Ingresos, gastos y ahorro con meta; igualdades con hueco; mayor y menor | A.5.1, D.3.1, D.3.2, D.3.3 | D |
| El mercadillo (fiesta del capítulo) | 2 | La tómbola: seguro, posible e imposible | E.2.1, E.2.2 | N (bombo) |
| Pista y gimnasio | 3 | Metros y kilómetros, estimar largos, qué se mide con qué, el ángulo recto; líneas paralelas, perpendiculares y oblicuas; figuras; el circuito con flechas y «repite» | B.1.1, B.3.2, C.1.1, C.1.3, C.2.1, C.2.2, D.4.1 | N (cinta, flechas) |
| Ferretería-carpintería | 3 | Metros, centímetros y milímetros; cortar a medida; marcos; armar figuras; cajas y botes; «¿esa medida puede ser?» | B.1.2, B.2.2, B.3.1, B.3.3, C.1.2, C.1.4, C.4.1 | N (cuerpos) |
| Taller de azulejos | 3 | Simetrías y traslaciones, cenefas, geometría en el arte andaluz | C.3.1, C.3.2, C.4.3, D.1.1 | N (simetría) |
| Biblioteca | 3 | Recuento de préstamos, construir gráficos, la moda; tomos en números romanos; pedidos abiertos y redactar pedidos | E.1.2, E.1.3, E.1.4, A.2.8, A.3.6, D.2.2 | N (construir gráfico, redactar) |
| Churrería-bar | 4 | Litros y mililitros, comandas | B.1.2, B.3.1, B.3.2 | D |
| Parada del autobús | 4 | Horarios y frecuencias, duración de viajes, itinerarios, autobuses de 55 plazas | B.1.3, C.2.3, D.1.1, A.3.4 | N (itinerario) |
| Ultramarinos | 4 | Tique largo, ofertas, lista con presupuesto, compra responsable | A.5.1, A.2.2, A.2.5, A.3.6 | D |
| Taller del robot | 4 | Programar y corregir programas, policubos, la calculadora | D.4.1, D.4.2, C.2.2, C.1.4 | N (programa) |
| Ayuntamiento y plaza | 5 | Reloj y placas en números romanos, padrón, votaciones y recuento | A.2.8, A.2.3, E.1.1, E.1.2 | D |
| Radio y estación del tiempo | 5 | Leer y comparar dos gráficos, sacar conclusiones, predecir | E.1.1, E.1.5, E.3.1 | N (dos gráficos) |
| Punto limpio (la patrulla del agua) | 5 | Pesar lo reciclado, gráfico del consumo de agua, reparto de tareas | B.3.3, E.1.5, F.2.7 | D y A |
| Almazara | 5 | Garrafas y botellas, litros y mililitros, estimar | B.1.2, B.3.1, A.2.2 | D |
| Recinto ferial | 6 | Comparar dos tómbolas, castillo de fuegos simétrico, presupuesto de la caseta | E.2.1, E.2.2, E.2.3, C.3.2, A.3.6 | D |
| Observatorio (idea aplazada) | 6 | Investigaciones abiertas con datos y conjeturas | A.3.6, A.3.8, E.3.1 | A |
| Tablón de la plaza (común) | 1 | Problemas mezclados, por fases, con «¿qué operación es?» | A.3.2, A.3.5, A.3.7, C.4.2 | N (barras) |
| Papeles con trampa, «¿cuela?» (común) | 1 | Comprobar una cuenta, una medida absurda o una igualdad falsa, y corregirla; con calculadora | A.2.5, B.3.3, D.3.1, D.4.2 | D |
| La seño de apoyo (en todas partes) | 1 | Representar para resolver; pedir ayuda; la revancha | C.4.2, A.2.3, F.1.1, F.1.3 | N (recta y bloques) |
| La capa de aula (pizarra, cartel, equipos, cuaderno) | 1 | Explicar cómo se ha hecho; «siempre, a veces o nunca»; el problema del día por equipos; las matemáticas de cada oficio | A.2.6, A.3.8, F.1.2, F.2.1, F.2.2, F.2.3, F.2.4, F.2.5, F.2.6 | A |

Comprobado con un programa contra la lista oficial del repositorio de normativa: en esta tabla aparecen los 68 saberes del ciclo y ningún código inventado. Lo que **no** está comprobado es que cada uno tenga una actividad buena detrás: hay que repasar la tabla saber por saber preguntando «¿qué hace el niño exactamente?».

**Cuántas pantallas de trabajo son.** Contadas de una en una, el ciclo necesita unas veinte piezas de pantalla (balanza, jarra, cinta, simetría, flechas, itinerario, construir un gráfico…), no media docena. La primera calle usa **seis formas de responder**, y ninguna destreza puede pedir otra: (1) teclear un número, con una segunda casilla para el resto o los céntimos y la unidad elegida de una lista corta; (2) elegir entre opciones; (3) ordenar con clics; (4) poner monedas; (5) poner la hora; (6) llenar o marcar en un dibujo (bandejas, cajas, cuadrícula). Cada destreza declara cuál usa y una prueba automática lo vigila. Hay piezas nuevas en todos los capítulos, también del 4 en adelante.

**Límites del ciclo que los generadores deben respetar.** Precio por kilo solo con kilos enteros, medios y cuartos y con precios que den céntimos exactos. «Cuarto y mitad» solo en la calle 2 y siempre en gramos, nunca como suma de fracciones. Pablo ha contestado «tres cuartos»; la lectura provisional, pendiente de que la confirme (apartado 15), es que en su zona se dice y son tres cuartos de kilo: 750 g, un cuarto (250 g) más medio (500 g). En otras zonas «cuarto y mitad» es un cuarto más la mitad de un cuarto (375 g), y por eso no se escribe ningún enunciado con esa expresión hasta tener la confirmación. Los números romanos solo se reconocen, hasta el XII y con la tabla delante. Ninguna tarea usa el color como único dato (la serie de farolillos va por formas): el rojo y el verde son la pareja que más se confunde con daltonismo.

### 6.4 Personajes

Pocos, grandes, expresivos y con función. Nombres inventados; oficios repartidos sin tópicos.

- **Reme, la conserje.** Jefa de obras y dueña del reloj, del farol y del timbre. Refranes arreglados a su manera («a quien echa una mano, la obra le cunde»).
- **El dire.** Es Pablo, con su avatar (lo ha confirmado); en otra clase, el avatar de su maestro, con un tratamiento elegido de una lista («el dire», «la dire», «la seño», «el profe»): el juego no admite nombres escritos. Entrega las llaves y aparece en las inauguraciones.
- **La seño de apoyo.** Es el sistema de ayudas: trae las barras, la recta numérica y los bloques. Pedirle ayuda es lo normal y no resta.
- **Los tenderos:** Rafa (panadería), Yoli (papelería), Carmela (frutería), Loli (carnicería), Encarni (ferretería y carpintería), Rocío (conductora del autobús). También se equivocan, a veces a favor del niño, y agradecen que se les corrija.
- **Los vecinos con manía,** que son los clientes habituales y el repaso con cara: doña Angustias paga siempre con el billete más grande, las mellizas Vega lo piden todo doble, don Evaristo compra por docenas, el entrenador Quique lo quiere todo para once, doña Paca pide medios y cuartos. Son seis por calle, con dibujo propio. Cuando el niño lleva a oro la destreza de su manía, ese vecino pasa a ser **amigo** en el álbum y el lugar gana una placa («aquí se dan las vueltas mejor que en ningún sitio»). Solo traen cálculo y medida: un problema escrito nunca llega con un personaje que anuncie la operación.
- **La población.** El resto de los vecinos son figuritas sencillas que se repiten, sin nombre: se ven en la calle y se cuentan en la placa del cole. Dependen de lo construido, no de lo que sabe cada uno, para que la placa no sirva para compararse. El álbum enseña lo conseguido y lo que está en marcha, sin siluetas ni huecos de «te falta».
- **Céntimo, el gato de Reme.** No habla. Es el humor de las consecuencias: se cuela por donde falta valla y duerme en la obra que más prisa corre.
- **Don Próspero Tachón,** de Megagrís S. L., que quiere comprar el barrio para hacer un aparcamiento. No da miedo y no es torpe con los números: **hace trampas a sabiendas** (ofertas, carteles, contratos), y el juego nunca se ríe de quien calcula mal. Es el hilo de cada calle: se encapricha de un solar concreto y, hacia el final del capítulo, se le desmonta el plan. Lo que diga el niño tiene una consecuencia que no castiga: si la trampa cuela, Tachón planta en el solar un cartel feo de «Próximamente: aparcamiento» hasta la jornada siguiente; si se le pilla, el cartel tachado va al álbum como trofeo. Entra pequeño y se puede quitar: si no hace gracia, las tareas de «¿cuela?» siguen con tiques y presupuestos de los vecinos. Pablo lo ha confirmado así: entra pequeño y antes de escribir más se enseña a tres o cuatro alumnos.

### 6.5 Tono, y qué es «épico» aquí

Un colegio y un barrio andaluces que cualquier niño reconoce (albero, naranjos, porche, toldos, azulejos, molletes), sin religión ni tópicos, con humor de vecindario. El humor está en las consecuencias, nunca en el fallo del niño. Nada de escenas de «elige cómo ayudar» ni de caritas puntuadas.

Según los juegos jugados y los datos sobre a qué juega este alumnado, lo épico a los nueve años es tener algo propio que se ve y se enseña, un personaje propio, sorpresa y humor, elegir uno mismo y que algo trabaje para ti (fuentes de 10 años en adelante; no hay datos españoles de 8-9 años). Los números gigantes no caben en el tope de 9 999, así que aquí lo épico es:

1. **El gris que vuelve al color,** con el barrio entero dormido a la vista desde la portada y el mando «antes y después» para enseñarlo.
2. **Cada jornada empieza con una inauguración.**
3. **Mi barrio no es como el tuyo:** qué abrí primero, qué puse en el solar libre, cómo se llama mi tienda y de qué color son sus toldos, el nombre de la plaza que salió de mi votación.
4. **Las tiendas trabajan para mí:** cada una que abro deja ladrillos cada noche.
5. **Pillarle las trampas a un adulto** que miente con los números, y desmontarle el plan al final de cada calle.

Aviso doble. Primero: esto es correcto y acogedor, pero «épico» es una idea de adultos hasta que se pregunte; cinco minutos en clase («¿a qué juegas y qué es lo que más te mola?») valen más que este apartado. Segundo: el tono tampoco se decide leyendo. El lote de prueba de arte llevará dos muestras de texto y de personaje (vecindario amable, y otra más actual y con más tensión) para que Pablo y unos pocos alumnos elijan viendo.

---

## 7. El reloj y la economía en grande

Todo son órdenes de magnitud (supuesto). No se dan precios: se dan cotas que la simulación tiene que cumplir.

**Los dos relojes.** La campana cuenta los minutos reales de la jornada. El reloj de las obras solo corre con el juego abierto y dentro de una jornada. Nada se mide en horas ni en días reales; el calendario real se usa solo para decidir qué toca repasar, para las llaves de la clase y para contar jornadas.

| Obra | Cuánto tarda (minutos de obra) | Para qué |
|---|---|---|
| Las del primer día | 2 minutos | Enseñar a comprar y a acelerar |
| Arreglos pequeños | De 5 a 10 | Varias cosas terminadas cada jornada |
| Lugar corriente o mejora | De 15 a 25 | No cabe sin ayuda; con ayuda se inaugura hoy |
| Obra grande (subir el cole de nivel) | De 40 a 60 | Pide ayuda, las dos cuadrillas o dos noches |
| La noche | Reme adelanta 15 minutos de cada obra en marcha | Que al volver haya algo que estrenar, sin que la noche sustituya a las chispas |

**Cuando la sesión real no dura lo planeado.**

1. Cerrar el juego en cualquier momento equivale a un timbre: guarda y, al volver, enseña el resumen.
2. Una jornada cortada (el ordenador que tarda en arrancar, el recreo, un corte de luz) se retoma donde quedó, ese día u otro: los minutos no jugados se conservan.
3. Hay un botón «Tocar el timbre ya», siempre a la vista, para que el maestro pueda cerrar la sesión de todos a la vez diciéndolo en voz alta.
4. La cuenta o el turno abiertos al sonar el timbre se pueden terminar y se pagan.
5. En los últimos minutos no hay nada que «tenga que acabarse hoy»: lo que queda en marcha avanza por la noche. «¿Dejas algo en marcha?» es una decisión para quien llega al final, no una obligación.

**Entre sesiones no pasa nada.** Al volver hay dos regalos fijos, iguales tras un día o tras un mes: la caja de la noche y el adelanto de Reme. El ritmo se calcula para una jornada semanal; el tope por defecto es de una jornada al día y tres por semana (lo ajusta el maestro, y la familia puede bajarlo en casa). Fuera de jornada quedan el Entrenamiento, el álbum, mirar y decorar. El contador va por la fecha del ordenador y se puede trampear un poco: se acepta.

**Forma de los precios.** Casi lineales, redondos y siempre por debajo de 9 999, porque cada precio tiene que poder leerse, compararse y restarse en 3.º. Una curva de las que se doblan revienta ese tope en 40-85 compras (comprobado por cálculo en la investigación), y los precios de un constructor comercial jugado caben en 9 999 hasta su nivel 16 (comprobado). Cada capítulo vuelve a empezar con números pequeños. Los adornos se compran y se colocan también dentro de la jornada, sin límite de número; si en el piloto se comen la sesión, se les pone un tope de tiempo.

**Qué pasa sin matemáticas.** Se puede jugar: recoger la caja de la noche, comprar, construir a ritmo de reloj, pasear y mirar. Las llaves llegan igual, porque son de la clase. Pero el cole no sube de nivel, porque las estrellas solo salen del trabajo válido: lento dentro del nivel, imposible entre niveles. Nadie insiste con ventanas; solo hay bocadillos sobre los personajes y el cartel honesto de la puerta de nivel («te faltan 2 estrellas; se ganan así»). El maestro lo ve como «tiempo sin tarea».

**Qué pasa al fallar.** Nunca se pierde nada: ni ladrillos, ni chispas, ni estrellas, ni tiempo de obra.

1. Primer fallo: se ve la consecuencia y el error se convierte en un problema más pequeño. Lo corregido cobra la mitad, no da chispas y no cuenta para el dominio.
2. Segundo fallo: la seño de apoyo trae material con los mismos datos, y después un cliente gemelo con otros números.
3. Al final del turno, la **revancha**: una cuenta gemela de la fallada o de la resuelta con ayuda; a la primera, recupera las chispas. Así pedir ayuda no sale peor que probar a ciegas.
4. Un turno con menos de la mitad de aciertos se queda con lo ganado, no cuenta para la estrella, y el motor baja de escalón.
5. Siempre a la vista: «Ayuda» y «Enséñame uno». En las destrezas que el niño aún no tiene en plata hay además **«Esto aún no lo hemos dado»**. Abre primero el ejemplo resuelto; si aun así se pulsa, aparta la cuenta, la cambia por un repaso que el niño tenía pendiente (no por una más fácil) y saca esa destreza de sus lugares: pasa a los talleres hasta que el maestro la abra o pasen dos semanas. Tres usos por jornada como mucho, y queda anotado en el resguardo para el maestro. Así no sirve para pescar cuentas fáciles.

**Cuando va muy por detrás.** El motor no rebaja una destreza a escondidas: trabaja destrezas anteriores, también de 1.er ciclo, con su nombre y su medalla propios, en la misma panadería y con clientes que pagan con euros enteros. Son medallas de verdad y traen su estrella igual; el informe del maestro dice a qué ciclo pertenecen. Mismas inauguraciones, porque se paga el turno y no la dificultad. Si una destreza sigue atascada en la segunda sesión, se ve una marca discreta en la pantalla del timbre y en el resguardo: el maestro se entera esa misma semana.

**Cuando va muy por delante.** La dificultad sube hasta el techo del currículo y, si el maestro lo activa, hasta la «ampliación de libro» (cinco cifras, división entre dos cifras). La paga no sube. Lo que recibe son cosas distintas: desde la primera calle, un **pedido abierto** por jornada para quien tiene plata en las destrezas base («gasta entre 45 € y 50 €»); y, cuando exista la Biblioteca, **redactar pedidos** con piezas de enunciado. Redactar no es un premio para los adelantados: inventar problemas es currículo para todos (saber D.2.2), cada uno a su nivel. El niño copia su pedido en una tarjeta y el maestro puede usarlo como problema del día sin decir de quién es; no viaja solo de un ordenador a otro. El aprendiz que sirve pedidos por su cuenta y el Observatorio quedan como ideas aplazadas, con decisión propia más adelante: son sistemas enteros.

**Lo que falta por hacer: dos simulaciones.** Ninguna de estas reglas ha pasado la simulación; la que hay en la investigación se hizo con otro reloj y otros premios. Hay que pasar una de la economía y otra del aprendizaje (respuestas por destreza y semana), con una, dos y tres jornadas semanales y con 15, 20 y 30 respuestas por jornada, y convertir estas cotas en pruebas automáticas con un alumno robot:

- un turno adelanta la obra al menos el doble que esperar ese mismo rato, también a 60 segundos por cuenta y con el 65 % de aciertos;
- en la semana 8, el alumno lento tiene al menos el 85 % de los edificios del medio;
- en cada jornada hay al menos tres momentos con dos o más compras posibles, y siempre algo asequible;
- la compra más cara de una calle no pide más de dos jornadas de ahorro;
- en la jornada 12 todavía queda algo que comprar y algo que inaugurar, y con tres jornadas por semana la calle no se agota antes de la semana 4;
- las chispas escasean: el farol no pasa lleno más de un tercio de la jornada;
- con una jornada semanal, el alumno lento también abre todos los lugares de la calle, y gana su título (apartado 8), dentro de las 12 jornadas del capítulo.

---

## 8. El motor de dominio y lo que ve el niño

**Un solo motor para los dos modos.** Lleva, por cada destreza, lo que sabe ese niño. Elige el escalón de dificultad para que acierte unas 85 de cada 100 veces (valor de partida; 90 para quien el maestro marque), mete repasos con días de por medio (a los 2, 7, 16, 35 y 70 días, contados como «vencido desde») y reconoce los dos errores más frecuentes de cada destreza para dar la pista adecuada. El Entrenamiento y el modo normal escriben en el mismo perfil.

**Quién decide qué cae, en una sola regla.** El maestro acota (el curso, el plan y lo que abre). Dentro de eso, **el motor lleva como mucho tres destrezas en aprendizaje por niño y decide cuáles**; ese tope vale para toda la jornada, no para cada turno. El lugar solo pone el escenario: si ninguna de las tres encaja allí, sus clientes traen destrezas ya sabidas, a nivel cómodo. Los repasos no pasan de un tercio de las respuestas de una jornada. La columna «Lo siguiente» propone el lugar donde al motor le faltan respuestas.

**Qué certifica una medalla de oro (supuesto de diseño tomado de la investigación):**

- al menos 15 respuestas válidas, 9 de las últimas 10 bien a la primera y sin ayuda, en dos días distintos, y un repaso posterior superado;
- en el escalón alto de esa destreza, el que marca el currículo: lo hecho en un escalón más bajo cuenta para la destreza anterior, que tiene su propia medalla;
- al menos un acierto en cada variante (con cero y sin cero, con resto y sin resto) y en el sentido inverso (saber 7 × 8 y también «¿56 entre 7?»);
- desde plata, el dibujo enseña la situación pero no deja contar la respuesta de uno en uno (una bandeja y «× 4», o bandejas tapadas);
- en las tablas y el cálculo mental, respuesta ágil: el tiempo se registra en silencio y no se enseña nunca. Para quien el maestro marque en «modo tranquilo», se cambia por exactitud en más días.

Nunca cuenta lo acertado con ayuda o después de ver la consecuencia, ni una pregunta de dos opciones sin su número, ni nada del reto con tiempo (que no escribe en el perfil). El método no se corrige nunca: solo el resultado, el resto y la unidad.

**La medalla no se quita, pero puede perder brillo.** Si falla los repasos, o después del verano, la medalla del niño queda «por sacarle brillo» hasta que supere un repaso; el informe del maestro usa el estado real. En septiembre, las dos primeras jornadas son de repaso.

**La cuenta de las respuestas, sin adornos.** Cada destreza dominada pide unas 20 respuestas válidas y unas 5 de repaso. Con una jornada semanal de 30 respuestas, un trimestre da unas 360; con 15 respuestas por jornada, que puede ser lo real, la mitad. Eso alcanza para **entre cinco y diez destrezas con medalla de oro por trimestre**, no para veinte. La primera medalla de oro llega hacia la cuarta jornada si las respuestas son 30 y hacia la séptima si son 15. Consecuencias:

- De las destrezas de cada trimestre, unas diez son **principales** y llevan medalla; el resto **se practican** sin medalla y se evalúan con los días de revisión del maestro.
- **Una jornada semanal es el caso de diseño,** porque es lo que tiene Pablo («normalmente una por semana de cada asignatura»). Con eso el juego es práctica y aplicación. El oro será raro en la primera evaluación, así que la nota automática (apartado 9) no puede apoyarse solo en él: cuenta también el bronce y la plata, y los días de revisión.
- El informe tiene el estado **«datos insuficientes»**, para que nunca parezca no sabido lo que no se ha preguntado bastante. Con «datos insuficientes» no hay nota en ese criterio.
- En los días de parejas cada niño responde la mitad (apartado 9), así que esos días suman la mitad a su perfil. Es un motivo más para las rutinas de pizarra como compromiso, no como adorno. Las rutinas de pizarra dan práctica pero no escriben en el perfil de nadie.

El documento de ciencia del aprendizaje pide de tres a cinco sesiones por semana («mejor cuatro días de 10 minutos que uno de 40»). El juego no llega a eso solo, y con una sesión semanal hay que decirlo así.

**Lo que ve el niño: una sola cara.**

| Medalla | Lo que significa por debajo |
|---|---|
| Bronce | La está aprendiendo, con apoyos |
| Plata | Le sale sin apoyos y ya se mezcla con otras. Se celebra en el momento; si fue entrenando, llega un vecino de visita |
| Oro | Dominada: demostrada en días distintos, fuera del taller. El vecino se queda, el lugar gana una placa y hay una estrella |
| Diamante | Sigue ahí semanas después |

- **Mi libreta:** sus destrezas agrupadas por lugar, con su medalla. Sin porcentajes, sin comparación con nadie, sin tiempo y sin casillas vacías.
- **El resumen del timbre** nombra lo aprendido y un solo hueso, no lo cobrado.
- **En el día:** un turno de cinco a la primera deja algo que se ve en la tienda (un rótulo, o un adorno que el tendero regala sin avisar).
- **Un título por calle terminada (decisión de Pablo).** Cuando están abiertos todos los lugares de una calle (en la primera, los cinco), aunque queden mejoras y arreglos, el dire le da un título con el nombre de esa calle: «Despertador de la calle del Colegio» (supuesto: el momento exacto y el texto se fijan en el guion). Se ve debajo del alias en la barra de arriba y en el carné, y todos los ganados se guardan en el álbum. No cambia la paga, ni el motor, ni la nota, y no dice nada de lo que el niño sabe: sale de lo construido, igual que la población.
- No hay rangos que se lleven puestos, ni cinturones, ni multiplicador por nivel: el título de calle es lo único que se lleva puesto.

**Un límite que hay que decir claro.** El perfil vive en el navegador de un ordenador y, como en el centro se entra con un usuario por niño, dentro de ese usuario. Si el niño cambia de puesto, se sienta en pareja con el usuario de otro, o juega en casa y en clase, el repaso se rompe y lo entrenado en un sitio no cuenta en el otro. Qué se hace en cada caso está en el apartado 11.

---

## 9. El maestro

**Regla de partida: el juego no depende de él para arrancar.** Con sustituto, sin proyector o sin ningún ajuste, el niño abre el juego y juega una jornada completa siguiendo el plan por defecto.

**Qué configura.**

- *El montaje, una vez por ordenador (unos diez minutos por sala la primera tarde, opcional):* el curso (3.º o 4.º; como Pablo cambia de curso cada año, es el ajuste que no conviene saltarse), la fecha de inicio de la clase (de ella salen las llaves), los minutos por jornada y las jornadas por semana, el estilo del ejemplo resuelto (tradicional por defecto, que es como se calcula en el centro de Pablo; ABN como opción cuando exista ese segundo estilo, que no entra en la primera calle), el techo de contenidos, qué bloques grandes están abiertos, y el tratamiento y la figura del dire. Se pone en la zona del maestro de cada ordenador.
- *Cada semana:* el **tema de la semana** no viaja por ningún código. El maestro lo dice en clase o lo escribe en la pizarra («esta semana, en el Aula, la tabla del 4») y el niño lo elige entre los carteles de la puerta del Aula; el juego anota si lo eligió.
- *Por alumno, cuando haga falta:* una **hoja de ajustes de su ficha**, que los compañeros no ven: acierto buscado del 90 %, turnos y pedidos cortos, letra grande, apoyos que tardan más en retirarse y modo tranquilo (que además esconde el reto con tiempo). Desde esa misma hoja, **recomendarle un taller** (apartado 5): sale como cartel en la puerta de sus talleres, sin fecha y sin marca de «pendiente», y nadie más lo ve. Restablecer una ficha si el niño no la encuentra. O crear una **partida de rescate** para quien llega en enero o ha perdido la suya: empieza con los lugares que el calendario de la clase ya ha abierto, construidos en su primer nivel, con las estrellas que tendría quien ha jugado una jornada por semana y con dos jornadas de calentamiento para que el motor lo sitúe.

**Lo que no se promete: un código que lo lleve todo.** El documento de privacidad calcula un código de 7 caracteres, pero para algo mucho más pequeño (comprobado: bloques abiertos, número de jornada y misión). Lo que aquí haría falta (llavero, destrezas cerradas, tema, ajustes) no cabe; además, un tema que cambia cada semana obligaría a 25 niños a teclear un código cada lunes. Por eso la primera calle funciona sin ninguno. Hay dos formas de repartir ajustes que se prototipan antes de diseñar ninguna pantalla que dependa de ellas, con su tamaño calculado sobre el contenido real: un **código de la semana** de cuatro o cinco caracteres escrito en la pizarra, y un **archivo de ajustes de la clase** publicado junto al juego (solo ajustes, ningún dato de alumnos) que cada ordenador lee con una palabra de clase. Mientras no exista ninguna, lo que el maestro quiera cambiar lo cambia ordenador por ordenador.

**Dónde está la raya con una plataforma de deberes.** El maestro puede abrir contenidos, decir el tema, recomendar un taller a la clase o a un alumno concreto (decisión de Pablo: como cartel, sin fecha ni marca de «pendiente») y convocar un día de revisión. No puede asignar tareas a un alumno, poner fechas de entrega, ver quién «no ha hecho lo de casa» o «no ha hecho lo recomendado», ni bloquear el cole de nadie.

**Qué le llega, por entregas.** Dicho sin vender nada:

- *Con la primera calle:* un **resguardo de salida** en papel. Al timbre, la pantalla da dos líneas para copiar en una tira («mi hueso de hoy» y, si lo hay, «pide ayuda con…» o «he apartado…») que el niño entrega al salir. No necesita red ni códigos, y avisa de una destreza atascada desde la segunda sesión. La nota y las evidencias por criterio, todavía no: llegan con la entrega del maestro.
- *Con la entrega del maestro:* el informe de cada alumno en su ordenador, descargable. Por alumno: destrezas por medalla y las que tienen datos insuficientes; las atascadas; los errores que más repite; en qué paso de los problemas falla (entender, elegir la operación, calcular o poner la unidad); si corrige tras el error; lo apartado; las respuestas y los minutos con tarea; y la **nota propuesta** por criterio y trimestre (punto 3 de más abajo), con aquello de lo que sale. **Nunca ve ladrillos ni tamaño del barrio.**
- *El panel de toda la clase* solo existirá si una prueba demuestra que el maestro recoge 25 informes en menos de cinco minutos (por carpeta del centro, por Moodle Centros o con un código QR leído desde su ordenador). Esa prueba se hace en la misma visita que la de los ordenadores. Si no sale, se dice por escrito que el juego no da evidencias de toda la clase en un solo sitio: la nota de cada alumno se lee en la zona del maestro de su ordenador y se copia a mano en Séneca, y no se anuncia ningún «informe para Séneca».

**Cómo evalúa por criterios.**

1. **Nota automática, que el maestro revisa (decisión de Pablo), y nunca sacada del porcentaje de aciertos:** con la dificultad ajustada a cada niño, ese porcentaje sale parecido para todos (alrededor de 85 de cada 100) y no distingue a nadie. La nota sale de lo que cada niño ha llegado a dominar en el escalón de su curso y de los días de revisión, que tienen dificultad fija. Cómo se calcula está en el punto 3.
2. **Cada tipo de tarea se etiqueta con el criterio según lo que el niño hace,** a mano y revisado por Pablo; el saber oficial se guarda como dato aparte. Seguir sin más el vínculo entre saberes y criterios de la Orden daría absurdos. Comprobado en la tabla oficial: las tablas de multiplicar, la lectura de números y todos los gráficos cuelgan solo del criterio 6.2 (explicar), de modo que saberse la tabla del 4 aparecería como «explica ideas y procesos». La ficha guarda el curso, porque los criterios de 3.º y de 4.º no son iguales (16 y 17; el 2.3 solo existe en 4.º; los de 3.º dicen «comenzar a…»).

| Criterio | Lo que hace el niño en el juego y sirve de evidencia | Lo que queda para el maestro | Desde |
|---|---|---|---|
| 1.1 Comprender el problema | «¿Qué operación es?»; elegir el dibujo que representa el enunciado; leer tiques y carteles | — | Primera calle |
| 1.2 Representar | Elegir y, más adelante, montar las barras; usar la recta y los bloques | Los esquemas propios del cuaderno | Primera calle |
| 2.1 Comparar estrategias | Elegir entre dos planes en un problema de dos pasos | La comparación en la puesta en común | Más adelante |
| 2.2 Obtener soluciones | Resolver pedidos del tablón; pedidos abiertos | — | Primera calle |
| 2.3 Comprobar la solución (solo 4.º) | «¿Cuela?» con el número corregido; completar la prueba | Argumentar la respuesta | Primera calle, en parte |
| 3.1 Conjeturas | La tómbola, las series, predecir a partir de un gráfico | Argumentar; «siempre, a veces o nunca» | Capítulos 2 y 3 |
| 3.2 Inventar problemas | Redactar pedidos | Plantear preguntas y sacar conclusiones | Capítulo 3 |
| 4.1 Paso a paso | Ordenar pasos y flechas, corregir programas | — | Capítulos 3 y 4 |
| 4.2 Herramientas | Elegir y usar la calculadora, la recta o las barras | — | Primera calle, en parte |
| 5.1 Conectar matemáticas entre sí | Medida con geometría y con cálculo: vallas, listones, estimaciones | — | Capítulos 2 y 3 |
| 5.2 Matemáticas en la vida diaria | Los turnos de oficio: dinero, tiempo, medida, leer un gráfico para decidir | — | Primera calle |
| 6.1 Lenguaje matemático | Leer y escribir números, fracciones, ordinales, signos y series | — | Primera calle |
| 6.2 Explicar | Nada puntuable. Aquí se informan como «practicado» las tablas, los números y los gráficos, y el saber A.2.6 | El cuaderno y la puesta en común | Maestro |
| 7.1 y 7.2 Actitud | Solo indicadores: reintentos, revanchas, ayuda pedida después de intentarlo | Rúbrica de una línea y sello | Maestro |
| 8.1 y 8.2 Equipo | Nada. El saber F.2.7 se informa aquí | El problema del día por equipos y la patrulla del agua | Maestro |

Según el documento de didáctica, el juego solo puede dar evidencia fiable de los criterios 1.1, 1.2, 2.2, 5.2 y 6.1; del resto, media o ninguna.

3. **Cómo se calcula la nota (la regla es de Pablo; los números son un supuesto que hay que calibrar con el piloto).** Una nota por criterio y por trimestre, en la escala de Séneca: de 1 a 4, insuficiente (IN); 5, suficiente (SU); 6, bien (BI); 7 y 8, notable (NT); 9 y 10, sobresaliente (SB). Se calcula así:
   - **Lo que ha llegado a dominar.** Cuentan solo las destrezas **principales del curso del niño** que dan evidencia de ese criterio, según el archivo único de destrezas. Cada una vale por su medalla en su estado real (la que está «por sacarle brillo» vale como la anterior): todavía sin bronce, 2; bronce, 4; plata, 6; oro, 8; diamante, 10. Las principales **del trimestre** pesan el doble que las de trimestres anteriores del mismo curso. Si el motor ha tenido que bajar a destrezas anteriores porque esta no salía, cuenta como «todavía sin bronce», no como si no hubiera datos. Las destrezas de práctica no tienen medalla y entran solo por los días de revisión.
   - **Los días de revisión** (punto 4). Aquí el porcentaje sí sirve, porque la dificultad es la misma para todos: la nota es los aciertos de los ejercicios de ese criterio por 10, entre el número de esos ejercicios.
   - **Cómo se juntan.** Si hay día de revisión con al menos cinco ejercicios de ese criterio, mitad y mitad; si no, solo lo dominado, y el informe lo avisa. Se redondea al entero (el medio, hacia arriba) y se traduce a la escala.
   - **Cuándo no hay nota.** La parte de lo dominado solo se calcula si el criterio tiene al menos dos destrezas del curso (principales o de práctica, como pedía la regla de los «dos tipos de tarea») con diez respuestas válidas cada una, o con bajada del motor, y al menos una de ellas es principal. Si no se calcula y tampoco hay un día de revisión con cinco ejercicios del criterio, el informe dice **«datos insuficientes»** y no pone nota. Comprobado con un programa sobre las dos listas del apartado 12.2: en 3.º, los criterios 1.1 y 2.2 tienen una sola destreza, y el 4.2 y el 5.1 ninguna principal; en 4.º, el 1.1 y el 2.1 tienen una sola, y el 2.3 y el 4.2 ninguna principal. En esos criterios, con la primera calle, la nota sale solo del día de revisión. Tampoco la pone en los criterios en los que el juego no da evidencia (6.2, 7.1, 7.2, 8.1 y 8.2, y los que la tabla deja para «más adelante» mientras no tengan actividad): esos los pone el maestro.
   - **Lo que no cuenta nunca.** Lo hecho en casa (es otra partida); el reto con tiempo; lo corregido o resuelto con ayuda (ya no cuenta para la medalla); lo trabajado a nivel de 1.er ciclo, que se marca aparte y no sube la nota de 2.º ciclo; y, en 4.º, las destrezas de 3.º que el niño repasa como escalón previo. Las medallas que lleguen por un código tecleado tampoco (apartado 11.2).
   - **El maestro decide.** Junto a cada nota se ve de qué sale (qué medallas, qué día de revisión, cuántas respuestas), y el maestro la puede cambiar antes de copiarla a Séneca; el informe guarda las dos, la propuesta y la suya. Con adaptación curricular significativa, la nota orienta pero la pone el maestro.
   - **Un ejemplo, con la cuenta hecha.** Criterio 5.2 de un niño de 3.º en el segundo trimestre. Del trimestre: tablas del 3, 4 y 6 en plata (6) y repartir con resto en bronce (4), que pesan dos cada una; de antes: tablas del 2, 5 y 10 en oro (8) y dar la vuelta en plata (6), que pesan uno. Lo dominado da 34 entre 6, unos 5,7. En el día de revisión acierta 9 de 12: 7,5. La media es 6,6, que se redondea a 7: **notable**. Sin día de revisión habría sido un 6, **bien**.
   - **Lo que hay que saber de esta regla.** Con una jornada semanal, en el primer trimestre casi nadie pasará de plata, así que sin día de revisión la nota de casi todos se quedará en 6 o por debajo (supuesto, sacado de la cuenta de respuestas del apartado 8). Por eso conviene un día de revisión por trimestre como mínimo. Y los días de parejas cuentan la mitad de respuestas para cada uno.
4. **Días de revisión.** Cuando quiera un resultado comparable: unos doce ejercicios de dificultad fija, del mismo tipo para todos pero con números distintos en cada pantalla, para que no se copie; o impresos. Sin ayudas, sin reloj y sin premio. No se disfrazan de combate final ni van pegados a una fiesta. Entran en la nota del punto 3 solo los que él activa en el juego; los impresos los corrige y los cuenta él.
5. **Papel de verdad.** Cuaderno y lápiz están siempre en la mesa: las cuentas largas se hacen ahí y en pantalla solo se escribe el resultado. El juego imprime tiques, presupuestos y horarios con los mismos formatos de la pantalla y tarjetas de «ponerle nombre» («lo del autobús se llama división con resto»), además de una hoja para dibujar figuras con regla y escuadra, que ninguna pantalla sustituye. El maestro pone su sello, que premia y no bloquea.

**Las rutinas de pizarra.** Cuatro rutinas de cinco minutos para los días sin ordenadores. Con la primera calle van en una hoja de papel; con la entrega del maestro, en una página para proyectar, sin partida y sin códigos, que reutiliza los generadores y nunca enseña resultados individuales.

- **El parte de Reme:** cinco preguntas de cálculo mental; la clase responde en pizarritas.
- **El problema del día:** se destapa por pasos, con sus barras. Una vez por semana se hace por equipos de cuatro con papeles impresos (lector, calculista, comprobador y portavoz).
- **La trampa del día:** un papel con un error. A veces está bien, para que no se aprenda que nunca cuela.
- **Siempre, a veces o nunca:** una frase («si sumo dos impares, sale par») para buscar ejemplos y decidir.

Además, una hoja con el **guion de una sesión de 40 minutos:** 5 de apertura con el problema del día, 25 de jornada, 5 de timbre («tocad el timbre») y resguardos, 5 de puesta en común con dos voluntarios. Y con lo práctico del primer día: un acceso directo en el escritorio, para que nadie teclee una dirección, y las tarjetas de papel para los carnés.

**La obra común de la clase.** Un **cartel de papel** en la pared con las bombillas de la fiesta del capítulo. Al timbre, cada pantalla dice cuántas se colorean: las mismas para todo el que ha jugado, de modo que nadie conoce la aportación de nadie. La suma la hace la clase en la pizarra, y cada rutina de pizarra añade bombillas de todos, así que el esfuerzo común sí mueve el cartel. No necesita internet ni códigos.

**Si falta una pieza.**

| Falta | Qué pasa |
|---|---|
| El maestro (hay sustituto) | Se juega una jornada normal con el plan por defecto |
| El proyector | Las rutinas se hacen con la hoja de papel |
| Los ajustes de montaje | Cada ordenador sigue el plan de 3.º y cuenta las llaves desde su primera jornada. Si el grupo es de 4.º, el curso hay que ponerlo |
| Tiempo: la sesión se corta | La jornada se retoma donde quedó; nada se pierde |
| Un ordenador por niño (hay días así: Pablo dice que «depende del día») | **Modo de parejas, que es un caso normal desde la primera calle y no una excepción.** Cada niño conserva su barrio y su perfil: los dos abren su ficha en el mismo ordenador, se turnan turno a turno y cada uno juega en su propio barrio con sus propias cuentas. La dosis de cada uno se parte por dos. Con un usuario por niño, la ficha del que no ha entrado con su usuario vive en el del compañero: lo que eso obliga está en el apartado 11.1 |
| El mismo ordenador de siempre | Depende de la comprobación del apartado 11; mientras no se resuelva, partida de rescate |
| Ordenador en casa | Nada: lo de casa es otra partida, voluntaria, y no cuenta |

---

## 10. Pantalla y arte

**Disposición en ordenador.** Una sola maquetación, apaisada, pensada para 1366 × 768 y que no se rompa desde 1024 × 600. La tableta tumbada es secundaria (debe funcionar con el dedo y un teclado numérico en pantalla). El móvil no es para jugar, pero Pablo revisa desde el móvil: en un móvil tumbado sale un aviso y un botón, «Verlo igualmente», que enseña la pantalla encogida.

| Zona | Qué hay |
|---|---|
| Barra de arriba | Figurita y alias, con el título de calle debajo si lo tiene; ladrillos, chispas y estrellas; **la campana de la jornada,** que se va llenando hasta el timbre; «Tocar el timbre ya»; botones de talleres y de «Mi libreta» |
| Centro | El mapa: el cole en el centro y la calle alrededor, con los solares fijos. Sobre cada lugar, su estado, su precio o su reloj. Los personajes que tienen algo llevan un bocadillo. El farol de Reme enseña las chispas guardadas |
| Columna derecha | «Lo siguiente»: tres cosas que se pueden hacer, sin barras que vengan ya empezadas; y el panel del lugar pulsado, con sus botones «Lo calculo yo» |
| Durante una tarea | Arriba, la franja con la obra en curso, quieta, y sin campana; en el centro, la pantalla de trabajo; a la derecha, «Ayuda», «Enséñame uno» y, cuando toca, «Esto aún no lo hemos dado» |

**Manejo.** Clic y clic por defecto: las monedas, las naranjas de la balanza, las bandejas, las agujas del reloj y el mando «antes y después» se manejan con clics o con las flechas. Cada botón enseña su tecla. Los números se escriben con el teclado y se confirman con Intro. Que arrastrar con el ratón falle es un supuesto: le falló a un adulto que manejaba el navegador con un programa, en dos juegos pensados para el dedo; con niños no se ha probado. En el piloto, tres o cuatro alumnos prueban el mismo cajón de monedas con clic y con arrastre, y el arrastre queda como opción si les sale bien. El sonido viene apagado por defecto (25 ordenadores sin cascos).

**Vista del mundo.** Una lámina ilustrada por zona, con una sola cámara en tres cuartos. Cada edificio trae su propia base y se coloca en su solar; no hay rejilla donde colocar libremente, porque ningún generador de imágenes mantiene ángulo y escala entre treinta edificios. Los mostradores se ven de frente. Todo lo exacto (monedas, relojes, balanza, cuadrículas, gráficos, bandejas, iconos) se dibuja por código; la ilustración es el marco y el personaje. No se dibujan personas por código.

**Tope de animaciones hechas a medida en la primera calle:** la ola de color y nada más. La figurita del niño salta al lugar que se pulsa, sin recorrer un camino; los vecinos son figuritas quietas en puntos fijos. Como una captura no enseña una animación, la zona del maestro tiene una **galería de momentos** que reproduce cada una suelta (inauguración, ola, timbre) con un botón: sirve para que Pablo las revise sin jugar veinte minutos y para medirlas en el ordenador más flojo del centro.

**Estilos candidatos.** No hay ni una imagen generada todavía, así que el estilo no se decide leyendo. El lote de prueba compara tres con los mismos motivos:

1. **Maqueta de cartulina:** el más tolerante a que dos imágenes no salgan idénticas; riesgo de parecer infantil.
2. **Juguete o diorama 3D:** el más vistoso; peor coherencia entre lotes.
3. **Ilustración plana actual, de contorno grueso y personajes grandes:** la más barata de mantener; menos volumen.

Dato para elegir: de los juegos jugados, el estilo realista de figuras diminutas fue el menos atractivo y los personajes grandes y expresivos, los que tenían chispa (impresión de adulto, no dato). Pablo ya rechazó una vez un estilo por «ñoño».

**Qué debe decidir el lote de prueba (unas 10 imágenes y 3 más por cada estilo alternativo).**

- Cuál de los tres estilos, visto por Pablo **y por tres o cuatro alumnos**.
- Cuál de los dos tonos, con dos muestras de personaje y de frase: vecindario amable, o más actual y con más tensión.
- Si dos edificios generados por separado conservan cámara, escala y base; y si el nivel 2 de un edificio sale bien por edición del nivel 1.
- Si el **filtro gris,** el cambio de color de los toldos y la ola de color quedan bien sobre ese estilo y van fluidos en el ordenador más flojo. Si no, la ola se cambia por un fundido simple.
- Si un personaje se mantiene igual en tres gestos y se lee grande a 1366 × 768.
- Un dibujo de Tachón para enseñarlo, con tres frases, a esos mismos alumnos.

Es la única parte del arte que se lanza ya: no depende del código. Las ilustraciones de la primera calle se encargan después del piloto.

---

## 11. Guardado, privacidad y técnica

### 11.1 El guardado: lo primero que hay que saber

El juego guarda en la memoria del navegador del propio ordenador, y el navegador la guarda dentro del usuario con el que se ha entrado. Eso solo vale si el niño vuelve al mismo ordenador, con su usuario, y este conserva lo guardado. Pablo decidió sesiones «en clase, en la sala de ordenadores o en casa»: pueden ser dos o tres ordenadores por niño. Nadie ha comprobado cómo se comportan los del centro.

**Lo que Pablo ya ha contestado.** Ordenadores: «un ordenador por alumno o por parejas: depende del día». ¿Cada niño se sienta siempre en el mismo?: «no lo sé». Usuario: «uno por niño». ¿Carpeta de red o Moodle Centros al alcance del alumnado?: «no lo sé». De ahí salen tres consecuencias:

- **El modo de parejas es normal** y tiene que estar en la primera calle (apartado 9).
- **Con un usuario por niño, la partida podría seguir al niño sola.** Si el centro guarda en un servidor la carpeta personal de cada usuario (lo que se suele llamar perfil de usuario en red), lo que el navegador guarda podría ir con ella a cualquier ordenador del centro. Depende del navegador y de cómo esté montada la red, y solo se sabe probándolo (supuesto).
- **Las parejas chocan con el usuario por niño.** Si la pareja entra con el usuario de uno, la ficha del otro queda guardada en el usuario del compañero. El día siguiente que se siente solo, con su usuario, no la encontrará, salvo que la partida pueda viajar (salidas 2 y 4 de la tabla). No hay todavía una salida buena y hay que decidirla antes de la primera calle, con lo que diga la comprobación. Las que hay: que el centro deje entrar a la pareja con un usuario de la clase, común, en el que estén las fichas de todos (hay que preguntarlo); que la ficha del segundo viaje como en la salida 2; o que, en los días de parejas, el segundo niño juegue en una ficha aparte que no es su barrio y que no cuenta para su perfil. Ninguna se da por buena sin probarla.

**La comprobación (dos visitas de cinco minutos, con una semana entre ellas).** Una página de prueba que guarda una fecha y descarga un archivo, en tres ordenadores, **entrando con el usuario de un alumno**, no con el del maestro. En la segunda visita se mira en los mismos tres ordenadores con el mismo usuario y, además, **se entra con ese mismo usuario en un cuarto ordenador** que no se haya usado: si allí aparece la fecha, el perfil viaja por la red. Quedan estas preguntas, que solo se contestan así o preguntando en el centro:

1. A la semana, ¿sigue la fecha guardada con el usuario del alumno? ¿Y el archivo en su carpeta de descargas?
2. Con ese mismo usuario en otro ordenador, ¿aparece la fecha? ¿Y el archivo?
3. ¿Los del aula y los de la sala son equipos distintos? ¿Se puede pedir que cada niño se siente siempre en el mismo?
4. ¿Hay una carpeta de red o Moodle Centros al alcance del alumnado? (Se pregunta al coordinador TIC del centro.)
5. ¿Se reinstalan los equipos en verano? ¿Se borran los perfiles de usuario?
6. ¿Tiene cámara el ordenador del maestro (para leer un código QR de otra pantalla)?

**Qué juego sale según la respuesta.** Las cuatro salidas quedan escritas ya; la especificación del guardado, de la noche y de los repasos espera a saber en cuál se está. Se conservan los números 1 a 3 que ya usan otros documentos; la 4 es nueva y es la mejor.

| Lo que se encuentre | Qué se hace | Qué se pierde |
|---|---|---|
| **1. Se conserva y cada niño tiene puesto fijo** | El diseño vale como está. El carné de papel (alias, figurita y número de ordenador) fija el puesto de cada uno. Copia en archivo al cerrar cada capítulo | Nada. Si los equipos se reinstalan en verano, el barrio de 3.º no llega a 4.º salvo por la salida 2 |
| **2. Se conserva, pero los niños rotan** (o usan aula y sala) | La partida tiene que viajar. Por orden de preferencia, según lo que haya: carpeta de red o Moodle Centros (un archivo, con autorización de la dirección); código QR si hay cámaras; o un **código del barrio** de unos 16 a 20 caracteres que el niño copia en su carné y teclea al llegar | Con el código del barrio viajan el barrio y las medallas, no el detalle fino del perfil: el motor tiene que volver a situar al niño y los repasos por días se vuelven aproximados |
| **3. No se conserva nada** | La partida tiene que viajar en cada sesión. Con carpeta de red o Moodle, guardar ahí pasa a ser obligatorio desde la primera calle. Sin ellas, queda teclear el código del barrio cada vez (alrededor de un minuto por niño; hay que probarlo) | Si tampoco eso funciona, sale **otro juego:** jornadas que se cierran en sí mismas, Entrenamiento y pizarra, sin barrio que crece ni medallas, y el repaso lo lleva el maestro. O se enciende la nube desde el principio, con sus trámites. En los dos casos, la decisión de Pablo de «nube opcional» deja de sostenerse y hay que decírselo así |
| **4. El perfil del usuario viaja por la red** (la fecha aparece en otro ordenador con el mismo usuario; la mejor) | La partida sigue al niño sola, se siente donde se siente, sin códigos ni archivos. El diseño vale como está; el carné de papel ya no necesita el número de ordenador. Copia en archivo al cerrar cada capítulo, por si el centro borra los perfiles. En los días de parejas sigue el problema de arriba: la ficha del que no entra con su usuario no está en el usuario del compañero | Nada, mientras el centro no borre los perfiles. Si lo hace en verano, el barrio de 3.º no llega a 4.º salvo por la copia en archivo |

No se confía en que 25 niños de 8 años descarguen y vuelvan a cargar un archivo a mano cada semana: el documento de privacidad ya avisa de que son «varios pasos para un niño de 8 años», de que el archivo «se queda en Descargas de un equipo compartido» y de que hace falta algo que lo transporte (comprobado). El código del barrio es un cálculo, no un prototipo: el barrio de una calle ocupa unos 70 u 80 bits (estimación sin probar) y la partida completa con su perfil no cabe en nada que se teclee (474 caracteres, según el documento de privacidad). Lo que no cuesta casi nada si se decide ahora: guardar el barrio en formato compacto desde el primer guardado.

Desde el primer guardado van separadas tres piezas: la **partida** (el barrio), el **perfil de aprendizaje** y el **informe para el maestro**, que tiene una lista cerrada de campos. Varias fichas por ordenador. Prefijo `matemopolis-`.

### 11.2 Reglas de privacidad que quedan fijadas

Un alias con resultados es dato personal mientras el maestro sepa de quién es (comprobado en el RGPD y en la guía andaluza, según el documento de privacidad).

1. El juego nunca pide ni admite un nombre real: alias de lista cerrada y ningún campo de texto libre. Tampoco para el dire, que elige tratamiento y figura.
2. El número de lista y la relación alias-alumno no entran en el juego: van en las tarjetas de papel de los carnés, que guarda el maestro. Las fichas no llevan clave por defecto: a los 8 años, una clave usada una vez por semana se olvida. Si el maestro la enciende, él la restablece.
3. Nada a terceros: sin analítica, sin tipografías ni bibliotecas de otros sitios.
4. Sin fotos, voz ni cámara del alumnado.
5. En pantalla proyectada, solo datos de clase.
6. Todo se puede borrar: la partida propia y, desde la zona del maestro, las de una clase a fin de curso. Una prueba automática lo vigila.
7. Ningún código tecleado vale para nota. Si acaba existiendo el código del barrio, llevará ladrillos y medallas, y se acepta que alguien pueda falsificarlo, precisamente porque no cuenta para nada que evalúe el maestro: las medallas que lleguen por un código se ven en «Mi libreta», pero la nota automática (apartado 9) solo usa lo que el perfil ha registrado jugando, y los días de revisión.
8. Los datos de la clase se miran solo en un ordenador del centro. Es una norma de uso que el maestro asume, con un aviso en pantalla; una página web no puede comprobar dónde está. La clave de la zona del maestro disuade, no protege. En el ordenador del alumno se guarda lo justo y el detalle se genera al exportar.

### 11.3 Tres niveles de intercambio

| Nivel | Qué es | Estado |
|---|---|---|
| (a) Solo local | Nada sale del ordenador | **Se construye entero con la primera calle** |
| (b) Intercambio a mano | Resguardo en papel; informe en archivo; ajustes de clase; código del barrio o QR si la comprobación los pide | Por partes, cada una tras su prototipo. Recoger informes requiere autorización de la dirección |
| (c) Nube | Un servidor guarda perfil y partida | **Apagada.** Solo prueba técnica con datos inventados. Exige dirección, consulta a la persona delegada de protección de datos e información a las familias; nunca una cuenta personal de Google; estudiar antes Moodle Centros |

El informe del nivel (b) y un futuro envío a la nube son el mismo paquete de datos, para que encender la nube sea cambiar el transporte y no rehacer el juego. Ningún texto promete «tu barrio en cualquier ordenador». La partida de casa es otra partida; la nota a las familias (el documento de privacidad trae un borrador) lo explica, junto con el tope de jornadas, que la familia puede bajar.

### 11.4 Cómo está hecho, en pocas frases

Es una web estática sin dependencias. Las reglas del juego (economía, obras, motor, generadores, corrección) van separadas de la pantalla y se comprueban solas con pruebas automáticas y con un alumno robot que juega jornadas enteras. Un único archivo dice, para cada destreza, a qué saber y a qué criterio pertenece, en qué lugar sale y con qué forma de responder; hace falta desde la primera calle y una prueba vigila que no se descuadre. Lo que solo se puede juzgar mirando debe ser poco. El detalle para quien programe está en el anexo.

---

## 12. Las entregas y el camino

### 12.1 Tres entregas, cada una con tope escrito

Todo lo que este documento describe para la primera calle suma unas treinta pantallas: demasiado para una sola entrega. Se parte en tres.

| Entrega | Qué tiene | Qué no tiene |
|---|---|---|
| **0. Prototipo de cajas grises** | Un mapa de cajas con tres lugares; ladrillos y chispas; una obra a la vez; campana y timbre; dos formas de responder (teclear un número y llenar bandejas); cinco destrezas de cálculo en tres escalones. Una variante sin cuentas, para ver si la gestión entretiene sola. Registra segundos por cuenta, turnos y decisiones, y lo descarga en un archivo | Motor de dominio, maestro, dibujos, guardado entre semanas |
| **1a. La calle jugable** | Los cinco lugares, el tablón y los talleres; las destrezas de las dos listas del apartado 12.2 (3.º y 4.º) en su paquete mínimo, y el ajuste «curso»; motor de dominio; turnos y pedidos cortos; **modo de parejas**; segunda cuadrilla, solar libre, toldos; un pedido abierto por jornada; Tachón; título de la calle; resumen del timbre y resguardo; carné; hoja con las rutinas y el guion | Informe, nota, página de pizarra, día de revisión, cualquier código, nube |
| **1b. La parte del maestro** | Informe por alumno, **nota automática por criterio y trimestre** que el maestro revisa, día de revisión en pantalla e imprimible, página de pizarra, hoja de ajustes por ficha (con el taller recomendado a un alumno y el modo tranquilo), reto con tiempo | Panel de toda la clase, salvo que su prueba salga bien |

La 1b solo empieza cuando la 1a lleve dos semanas en clase. El reto con tiempo va en la 1b y no antes porque depende del modo tranquilo, que está en la hoja de ajustes por ficha (supuesto de orden, no de importancia).

**Qué debe decir el piloto del prototipo (una sesión de sala con diez alumnos; el juego mide solo), y qué se hace con cada resultado:**

| Se mide | Si sale mal |
|---|---|
| Segundos reales por cuenta y respuestas por jornada | Se recalculan obras, chispas y el número de destrezas con medalla |
| A qué minuto se inaugura la misma obra con ayuda y sin ella | Se corrige la regla de las chispas antes de seguir |
| Cuántos atienden un segundo turno sin que nadie se lo diga, en un rato sin consigna | Si son menos de 6 de 10, se rehace el bucle |
| Qué eligen tras el timbre cuando nada paga | Si menos de un tercio elige matemáticas, se cambia la forma de pagar (apartado 4.5) |
| Cuánto tarda en leer un enunciado el cuarto más lento | Si pasa de unos 40 segundos, se acortan todos |
| Cuántas decisiones con dos opciones posibles toman, y si la variante sin cuentas aburre | Si son menos de tres, se añade gestión antes de dibujar |
| Clic frente a arrastre en el cajón de monedas | Se elige con lo que se vea |

### 12.2 Las destrezas de la primera calle y lo que cuesta cada una

Pablo da un curso distinto cada año, así que la primera calle sale con **dos listas, una para 3.º y otra para 4.º**, y el ajuste «curso» elige cuál se usa (apartado 6.2). Las dos están pensadas para jugar la calle en cualquier momento hasta el segundo trimestre de su curso; lo que el plan aún no ha abierto espera en los talleres.

**Para 3.º son 24:**

- **Diez principales, con medalla:** leer y descomponer números hasta 9 999; sumar y restar de cabeza hasta 100; resta con llevadas hasta 999; tablas del 2, 5 y 10; tablas del 3, 4 y 6; filas por columnas en bandejas; repartir en cajas, con resto; dar la vuelta; «¿qué operación es?»; y problema de un paso.
- **Diez de práctica, sin medalla:** comparar y ordenar; completar a 100 y a 1 000; suma con llevadas hasta 999; «¿me llega?»; juntar una cantidad con monedas; leer el reloj y duraciones sencillas; perímetro en cuadrícula; igualdad con hueco; leer un gráfico de barras; y «¿cuela?» sobre cuentas ya dominadas.
- **Cuatro de 1.er ciclo,** para quien las necesita: sumas y restas sin llevadas, euros enteros, reloj en punto y media, dobles y mitades.

**Para 4.º son 30,** sacadas del archivo único de destrezas (`datos/mapa-destrezas.json`) con tres condiciones: que el plan de 4.º las abra en el primer o el segundo trimestre, o que vuelvan en 4.º en su escalón alto (cuatro de ellas, dar la vuelta, comparar y ordenar, multiplicar por 10, 100 y 1 000 y leer el reloj, el archivo aún no las marca como «vuelve en 4.º», y aquí se proponen así porque los mostradores de la calle las necesitan); que tengan sitio en un lugar de la primera calle (la Conserjería, el Aula, el Huerto, la Panadería, la Papelería, el tablón, la ronda de obra o los papeles con trampa) y que usen una de las seis formas de responder de esta calle:

- **Diez principales, con medalla:** leer y descomponer números hasta 9 999, en su escalón alto; sumas y restas con números de cuatro cifras; las tablas del 7, del 8 y del 9; multiplicar por una cifra; multiplicar por dos cifras; dividir entre una cifra; dar la vuelta, con billetes grandes; «¿qué operación es?»; problema de dos pasos, sin ayuda; y problema con el dato escondido.
- **Diez de práctica, sin medalla:** comparar y ordenar; redondear a la decena, a la centena y al millar; estimar antes de calcular; sumar y restar 9, 11, 19 y 99 de cabeza; multiplicar por 10, por 100 y por 1 000; leer números romanos hasta el XII (en el reloj de la plaza, con la tabla delante); leer el reloj y duraciones; igualdad con hueco; «¿cuela?» sobre cuentas; y comprobar una división.
- **Diez de 3.º, como escalón previo,** para quien las necesita (hacen en 4.º el papel que en 3.º hacen las de 1.er ciclo y no suben la nota de 4.º): las tablas del 2, 5 y 10 y del 3, 4 y 6; sumar y restar decenas, centenas y millares completos; resta con llevadas hasta 999; repartir en cajas, con resto; filas por columnas; perímetro en cuadrícula; problema de un paso; problema de repartir y de hacer grupos; y problema de dos pasos con pregunta intermedia.

Comprobado con un programa sobre el archivo de destrezas: las 30 usan alguna de las seis formas de responder de la primera calle; 28 ya tienen en el archivo algún lugar de la primera calle, y las otras dos se proponen aquí en ella: redondear, en la Papelería (a cuántos cientos se parece un pedido), y los números romanos, en el reloj de la plaza y en las llaves numeradas de la Conserjería (supuesto); ninguna destreza de 2.º ciclo de las dos listas tiene un paso previo de 2.º ciclo que no esté en alguna de ellas; y, juntas, las dos listas suman 40 destrezas distintas, **16 más que la lista de 3.º sola**. Catorce de las 30 de 4.º ya están en la de 3.º. Quedan fuera las fracciones de 4.º, que necesitan la pantalla de partes iguales del comedor (calle 2), y los problemas de 4.º necesitan su propia tanda de plantillas escritas a mano, además de las unas doce de 3.º.

**Paquete mínimo por destreza en la entrega 1a:** tres escalones; la respuesta comprobada por un segundo camino; una pista; los dos errores más frecuentes, solo donde se puedan calcular; y un ejemplo resuelto en estilo tradicional, que es como se calcula en el centro de Pablo (el ABN queda como opción del montaje para más adelante). Quedan fuera: el borrador en pantalla (se calcula en el cuaderno), el segundo estilo de cálculo y la ampliación. Los problemas salen de una lista cerrada de unas doce plantillas escritas a mano (el documento de didáctica trae 28 ambientadas en el colegio), no de un generador general, y la ayuda de barras empieza por elegir entre dos dibujos; montarlas uno mismo llega después de medir.

Nadie ha medido lo que cuesta una destreza completa. El prototipo mide las horas reales de las cinco primeras, y con ese número se rehace la cuenta del ciclo antes de prometer «todas las matemáticas». Servir a los dos cursos sube la calle jugable de 24 a 40 destrezas: si esa cuenta no cabe, lo primero que se recorta son las de práctica de 4.º, nunca una de las dos listas entera (supuesto).

### 12.3 Las ilustraciones, contadas pieza a pieza

| Qué se ve | Imágenes |
|---|---|
| Lámina de la calle y lámina del barrio entero dormido | 2 |
| Cinco lugares en dos aspectos | 10 |
| El colegio, en dos aspectos | 2 |
| Puesto provisional y andamio | 2 |
| Talleres de tarde y tablón de la plaza | 2 |
| La Frutería dormida (se reutiliza en el capítulo 2) | 1 |
| Dos hojas de adornos y obras pequeñas (cancela, fuente, porche, naranjo, banco, farola, buzón, las tres piezas del solar libre) | 2 |
| Reme, el dire, la seño de apoyo, Rafa, Yoli y Tachón, en tres gestos | 18 |
| Hojas de seis: clientes con manía, figuritas de población y figuritas de delegado | 3 |
| Céntimo (una hoja con tres posturas) | 1 |
| Dos fondos de mostrador | 2 |
| Portada e icono | 2 |
| **Total de la primera calle** | **47,** además de las 16 del lote de prueba |

La tabla dibuja tres arreglos del cole: la cancela, la fuente y el porche. Los otros cinco que fija `datos/economia.json` (la pista pintada y cuatro de nombre provisional: el albero del patio, los naranjos del patio, el reloj de la fachada y las persianas del cole) todavía no tienen imagen. Hacen falta una hoja más de obras pequeñas, que subiría el total a 48, o que el juego los pinte sobre el colegio; lo decide el documento de arte (supuesto).

Con un lote por semana, unas 30 imágenes por lote y hasta dos rondas de corrección que pasan por Pablo (datos del documento de arte), son de cuatro a seis semanas de calendario. Una prueba automática compara esta tabla con los datos de arte del juego.

### 12.4 Lo que solo puede hacer Pablo

| Cuándo | Qué | Cuánto (estimado) |
|---|---|---|
| Esta semana | La página de prueba en tres ordenadores, entrando con el usuario de un alumno, y ese mismo usuario en un cuarto ordenador; las seis preguntas del apartado 11.1 | Dos visitas de 5 a 10 minutos |
| Esta semana | Las dos dudas que quedan del apartado 15 (el repositorio y «tres cuartos») | 2 minutos |
| Mientras se programa el prototipo | Pasar por ChatGPT el lote de prueba y elegir estilo y tono | Tres ratos de 20 minutos |
| Con el prototipo | Una sesión de sala con diez alumnos. En esa misma hora: enseñar estilos y a Tachón a tres o cuatro, y las tres preguntas a mano alzada | Una hora de clase |
| Antes de la calle jugable | Pasar los lotes de arte; avisar a la dirección; nota a las familias (hay borrador) | Un rato semanal durante 4 a 6 semanas; 30 minutos |
| Con la calle en clase | Decir el tema, recoger resguardos, dos rutinas de pizarra | Unos 15 minutos por semana |
| A las cuatro semanas de clase | Una prueba corta en papel que compare destrezas practicadas en el juego con otras del mismo trimestre que el juego aún no tiene | Una sesión |

Lo que no tiene que hacer: cronometrar (el juego mide solo); una prueba en papel en el piloto de una sola sesión (con una sesión el efecto esperable es casi nulo, según la síntesis); ni buscar el nombre en el registro de marcas, que intenta el asistente. Jugar Hay Day o Township en un móvil no se le llegó a preguntar en el formulario; queda la opción recomendada: se acepta por escrito que la gestión se ha diseñado sin jugarlos.

### 12.5 El orden y el calendario

1. Comprobar los ordenadores (decide el guardado) y aclarar las dos dudas que quedan.
2. Lanzar el lote de prueba de arte.
3. Prototipo de cajas grises, midiendo las horas de las cinco primeras destrezas, y las dos simulaciones.
4. Piloto con diez alumnos.
5. La calle jugable y cuatro semanas en clase; después, la parte del maestro.

Calendario aproximado, que es una estimación sin medir: el prototipo, tres o cuatro semanas de trabajo, en manos de alumnos hacia finales de enero de 2027; la calle jugable, en el tercer trimestre de este curso si el piloto sale bien; la parte del maestro, para el curso que viene.

### 12.6 Hasta el juego completo y los otros ciclos

Capítulo a capítulo, a razón de uno por trimestre de trabajo y empezando por los dos que dan más matemáticas de 3.º. De cada uno se entregan primero las pantallas de trabajo limpias (para los Talleres y el Aula) y después la calle, probada cuatro semanas en clase antes de encargar la siguiente. Estimación para el ciclo, sin contrastar: 23 lugares, entre 80 y 100 destrezas (unas 40 con medalla), unas veinte piezas de pantalla y entre 150 y 200 ilustraciones. **El ciclo completo es trabajo de dos cursos.**

El motor lee un «perfil de ciclo» (hasta qué número, qué operaciones, qué unidades), así que el mismo barrio sirve cambiando las cuentas y no el mapa. **Hacia 1.er ciclo:** las dos primeras calles, números hasta 999, euros enteros, reloj en punto y media. Exige enunciados leídos en voz alta y hoy no hay solución: el navegador de pruebas no tenía voces (comprobado) y la locución grabada está sin presupuestar; en el piloto se puede probar, donde haya auriculares, si una voz grabada para las doce plantillas compensa. **Hacia 3.er ciclo:** el mismo barrio más la comarca, con decimales, porcentajes y escalas.

---

## 13. Las doce decisiones de diseño

| N.º | Decisión | Elección | Motivo | ¿La confirma Pablo? |
|---|---|---|---|---|
| 1 | Cómo entran las matemáticas | El oficio por delante: turnos con un juego propio por lugar, pedidos del tablón, botones optativos de gestión y la ronda de obra. Un minuto de trabajo adelanta la obra al menos el doble que un minuto mirando. Indicador del 60 % | Es lo que pidió Pablo (acelerar resolviendo), y solo se cumple si la cota está escrita y se vigila | **Pendiente de verlo** en el prototipo |
| 2 | Reloj y sesión | Dos relojes: la campana (minutos reales) y el de las obras, que cuenta a favor mientras se piensa. Jornada que se retoma si se corta. Caja de la noche y adelanto de Reme. Nada en tiempo real. **Una jornada semanal es el caso de diseño** | Sesiones sueltas, nada que castigue la ausencia y ninguna prisa al final | **Contestado:** «normalmente una por semana de cada asignatura». Los minutos reales se medirán en el piloto |
| 3 | Quién decide el contenido | El maestro acota (curso, plan por trimestres, lo que abre); las llaves son de la clase y van por calendario; el motor lleva tres destrezas por niño; el lugar pone el escenario; los problemas, al tablón; el Aula es el comodín. **La primera calle sirve para 3.º y para 4.º** según el ajuste «curso» | Coincide con cómo se dan 3.º y 4.º, el juego arranca sin maestro y Pablo cambia de curso cada año | **Contestado:** «cada año uno distinto». Mes de la prueba y libro, sin respuesta: se sigue el orden por trimestres de casi todos los libros |
| 4 | Forma de la economía | Casi lineal y por debajo de 9 999; un solo recurso para construir, los ladrillos; euros y céntimos solo en los mostradores; tiendas que rinden más al abrirlas y mejorarlas; hucha de la fiesta | Cada precio debe poder leerse y restarse en 3.º; construir tiene que cambiar algo | **Confirmado:** un solo recurso, los ladrillos |
| 5 | Sin matemáticas, al fallar y al entrenar | Lento dentro del nivel e imposible entre niveles; fallar no quita nada; lo corregido no cuenta para el dominio; se paga el turno y no la velocidad; el Entrenamiento da bronce, plata y un vecino de visita, nunca ladrillos ni chispas; el maestro puede recomendar un taller a un alumno, como cartel sin fecha | Nadie se queda en blanco, nadie avanza sin trabajar y quien va despacio no cobra la mitad | No hacía falta. **Contestado** lo del taller recomendado a un alumno: sí |
| 6 | Vista y pantalla | Solares fijos y un solar libre por calle; una cámara; **solo apaisado;** clic por defecto y arrastre a prueba; seis formas de responder en la primera calle | Pablo ya decidió ordenador; una sola maquetación; tope de piezas que programar | No; el arrastre se decide en el piloto |
| 7 | Estilo y tono | Lote de prueba con tres estilos y dos tonos, visto por Pablo y por alumnos; barrio andaluz con humor de vecinos; Tachón como hilo de cada calle, con consecuencias que no castigan; el dire es Pablo con su avatar | Ni el estilo ni el tono se deciden leyendo | **Confirmados** Tachón (pequeño, y antes se enseña a tres o cuatro alumnos) y el dire. Estilo y tono, viendo el lote de prueba |
| 8 | Alcance | Colegio y barrio juntos desde el primer minuto; gestión ligera; tres entregas; una calle este curso y el ciclo en dos cursos; la frutería abre la calle 2 | Lo pequeño y probado enseña más que lo grande y pensado | **Confirmado** el nombre, el recurso único y la frutería en la calle 2 |
| 9 | Guardado, nube y unidad de juego | Un barrio por alumno si la comprobación lo permite; cuatro salidas escritas (la mejor, que el perfil del usuario viaje por la red); **modo de parejas como caso normal**; nube apagada; obra común en papel | Es lo único sin trámites, pero nadie ha comprobado que funcione en el centro | **Contestado en parte:** parejas «según el día», un usuario por niño, puesto fijo y carpeta de red «no lo sé». **Manda sobre lo demás:** la comprobación de los ordenadores |
| 10 | Dominio y progreso visible | Un solo motor; cuatro medallas con definición completa (escalón, variantes, agilidad); unas diez destrezas principales por trimestre y el resto de práctica; medallas que pierden brillo pero no se quitan; un título por calle terminada, que no cambia la paga | Evita el falso dominio y no promete más de lo que da una sesión semanal | **Contestado** lo de los títulos: uno por calle terminada |
| 11 | Evaluación y capa de aula | **Nota automática** por criterio y trimestre en la escala de Séneca, que sale de las medallas de las destrezas principales de su curso y de los días de revisión, nunca del porcentaje; «datos insuficientes» sin nota; el maestro la corrige antes de copiarla; no cuentan casa ni 1.er ciclo. Resguardo en papel con la primera calle; informe y nota después; rutinas de pizarra primero en papel | Con la dificultad ajustada, el porcentaje no distingue a nadie, y el vínculo oficial entre saberes y criterios da absurdos | **Contestado:** «quiero una nota automática». Queda que revise la tabla de criterios y los números de la regla con el piloto |
| 12 | Cálculo, techo y tiempo | Se corrige el resultado, nunca el método; ejemplo resuelto en estilo tradicional (ABN, opción del montaje); techo del currículo por defecto; ninguna cuenta lleva tiempo salvo el **reto con tiempo,** voluntario, privado, solo sobre destrezas en plata o más y fuera del dominio y de la nota; el timbre no hace perder nada | Conviven dos formas de calcular en Andalucía; nada obligatorio debe meter prisa | **Contestado:** cálculo tradicional y sí al reto con tiempo |

---

## 14. Lo que se descartó de cada propuesta y por qué

**Por qué la base es la A.** Sumando las notas de los cuatro revisores simulados que hicieron de jurado, A tiene 26 puntos de 40, C tiene 23, B tiene 22 y D tiene 21,5 (sus textos están en `diseno/propuestas/jurado-y-criticas.md`). A era la única sin ninguna nota por debajo de 6. La propuesta pensada para ser épica, la D, quedó la última en un jurado donde solo uno juzgaba como jugador: es un sesgo que conviene tener presente y por eso varias cosas suyas han vuelto.

**De la A (la base) se descarta:**

- El segundo material de obra y el acelerón «a toda marcha», por ruido y por prisa.
- Que el reloj de la obra se vea moverse mientras se responde: la franja se queda quieta y salta al confirmar. Lo que no se descarta, porque rompía la promesa del juego, es que ese tiempo cuente.
- Las cuentas sueltas dentro de una tienda (el «503 − 248» de la panadería).
- «Cada sitio se trabaja con un gesto distinto», sin tope: cada lugar tiene su juego propio, pero dentro de una lista cerrada de formas de responder.
- La postal de los vecinos «cuando llevas tiempo sin pasar».
- Que el contenido se abra según lo que cada niño haya construido: las llaves son de la clase.
- Los 26 lugares y las 170-190 ilustraciones. De la previsión de ventas, que cambiaba lo que rendía una tienda al día siguiente, queda solo una cuenta dentro del mismo turno: cuántas bandejas se hornean hoy.

**De la B se descarta:**

- «No hay camino sin cuentas» y el cole parado a los dos días: las cuentas aceleran, no bloquean.
- Las cadenas de cinco cuentas antes de que pase algo.
- Los euros reales para construir.
- El reloj de ficción de 9:00 a 14:00 y «cuadrar la caja» como cierre obligado.
- La ausencia de ronda.
- La escena de «elige cómo ayudar a Hugo» y las cuatro caritas.
- Se queda lo mejor: el catálogo acción-cuenta, las pantallas de trabajo reutilizables, el error que se vuelve problema pequeño, los clientes habituales como repaso, el paso en que falla cada alumno y los papeles de verdad.

**De la C se descarta:**

- Que el barrio sea de la clase y el cole de cada uno: aquí todo el barrio es del niño y lo común es un cartel.
- El código de seis letras por sesión, el «vale de casa» y el boletín de veinte letras: ninguno está prototipado. Tampoco un código de clase que lo lleve todo (apartado 9).
- El recuento hablado por equipos y la cuota por cabeza a la vista: descubren la aportación de cada uno. El problema del día por equipos es otra cosa: papeles impresos, sin puntos.
- Los rituales del maestro como suelo del juego. Las rutinas de pizarra entran primero en papel y después como página.

**De la D se descarta:**

- El Pleno «en modo acta», que funde el momento más emocionante con un examen. Lo que sí vuelve es el hilo: a Tachón se le desmonta el plan al final de cada calle, sin que sea una prueba.
- Olas, platillos y fuegos en cada acierto: el efecto del acierto es sobrio.
- Sus cinco contadores, y las tiendas que producían solas al dominar un oficio (enriquecían a quien más sabe). Las tiendas de aquí dejan ladrillos por estar abiertas, sepa lo que sepa el niño.
- Los rangos que se llevan puestos, los cinturones, las visitas a los barrios de los demás y el «llave 1 de 12».
- La figura del jugador montada por piezas y el plano dibujado por código.
- La mascota a elegir, la postal y los doce candados. De la noche queda una sola cosa: las luces encendidas de la calle terminada.
- Tachón como alguien torpe con los números, y «cuela o no cuela» como pregunta de dos opciones que sirva de prueba.

---

## 15. Preguntas para Pablo

Pablo contestó el formulario del concepto; sus respuestas, tal cual, están en `BITACORA.md`. Aquí queda cada pregunta con lo que contestó y lo que cambia. Solo quedan dos pendientes, al final, y ninguna frena el trabajo.

**Contestadas**

| N.º | Pregunta | Respuesta de Pablo | Qué cambia |
|---|---|---|---|
| 1 | ¿Cómo son los ordenadores? | Un ordenador por alumno o por parejas: «depende del día». ¿Siempre el mismo?: «no lo sé». Usuario: «uno por niño». ¿Carpeta de red o Moodle?: «no lo sé» | Parejas como caso normal; la comprobación se hace con el usuario de un alumno y en otro ordenador; cuarta salida en el apartado 11.1. **La comprobación sigue por hacer** (apartado 12.4) y sin ella no se especifica el guardado |
| 2 | ¿Qué curso das, con cuántos alumnos, en qué mes lo probarías, qué libro? | «Cada año uno distinto» | La primera calle sirve para 3.º y para 4.º, con dos listas (apartado 12.2). Mes y libro, sin respuesta: se toma la recomendada |
| 3 | ¿Cuántas sesiones con ordenadores por semana? | «Normalmente una por semana de cada asignatura» | Una jornada semanal es el caso de diseño (apartados 6.2 y 8) |
| 4 | ¿Un solo recurso para construir? | Sí, un solo recurso | Ninguno: los ladrillos |
| 5 | ¿Entra ya la frutería? | No: es la primera de la calle 2, porque necesita la balanza | Ninguno |
| 6 | ¿«Matemópolis: el cole y su barrio»? ¿Y «ladrillos»? | Sí | Ninguno |
| 7 | ¿Entra Tachón? | Sí, pequeño, y se enseña antes a tres o cuatro alumnos | Ninguno |
| 8 | ¿Qué tono quieres? | No se le preguntó en el formulario | Se sigue decidiendo viendo las dos muestras del lote de prueba |
| 9 | ¿El dire eres tú, con tu avatar? | Sí | Ninguno |
| 10 | ¿Cómo se calcula en tu centro? | Tradicional | El ejemplo resuelto va en estilo tradicional; el ABN queda como opción del montaje |
| 11 | ¿Qué cuenta para nota? | «Quiero una nota automática» | Nota por criterio y trimestre en la escala de Séneca, sacada de lo dominado y de los días de revisión, nunca del porcentaje (apartado 9). La revisión de la tabla de criterios queda para cuando vea el informe |
| 12 | ¿Recomendar un taller a un alumno concreto? | Sí, como cartel en su puerta, sin fecha | Cartel solo para ese niño, sin marca de «pendiente» (apartados 5 y 9) |
| 13 | ¿Rangos o títulos que se vean? | Un título por calle terminada | Título que no cambia la paga (apartado 8) |
| 14 | ¿Reto con tiempo, voluntario y privado? | Sí | Reto con tiempo solo sobre destrezas en plata o más, fuera del dominio y de la nota, y sin él en el modo tranquilo (apartado 5) |
| 15 | ¿Seguir en casa el barrio de clase? ¿Tope de jornadas? | No: en casa es otra partida, que no cuenta | Ninguno. El tope de tres por semana no se le preguntó aparte: se toma el recomendado |
| 16 | ¿Se dice «cuarto y mitad» y qué cantidad es? | «Tres cuartos» | Lectura provisional: 750 g, siempre en gramos y solo en la calle 2 (apartado 6.3). Falta confirmarla |
| 17 | ¿Jugar Hay Day o Township? | No se le preguntó en el formulario | Se toma la recomendada: se acepta por escrito que la gestión se ha diseñado sin jugarlos |

**Pendientes (dos; ninguna frena el trabajo)**

| N.º | Pregunta | Por qué |
|---|---|---|
| A | Cuando dices «Otro · Matemopolis» para el repositorio, ¿es el repositorio de este juego nuevo o el del juego de multiplicar? | La pregunta era el nombre del repositorio del juego de multiplicar, pero «Matemopolis» es el nombre de este juego. No se decide hasta que lo aclare |
| B | Con «tres cuartos», ¿quieres decir que en tu zona se dice «cuarto y mitad» y son 750 g (un cuarto más medio kilo)? | En otras zonas son 375 g. Solo afecta a la calle 2; hasta confirmarlo no se escribe ningún enunciado con esa expresión |

---

## 16. Riesgos principales y cómo se vigilan

| N.º | Riesgo | Cómo se vigila |
|---|---|---|
| 1 | **La partida no se conserva** en los ordenadores del centro o el niño cambia de puesto. Todo «esto es mío» depende de eso | Es la primera comprobación, con el usuario de un alumno y en otro ordenador. Las cuatro salidas están escritas en el apartado 11.1, incluida la de que salga otro juego. Los días de parejas chocan con el usuario por niño y no tienen todavía salida buena |
| 2 | **Echar una mano no acelera de verdad,** o solo a quien calcula rápido | Cota escrita y prueba automática con el alumno robot; en el piloto, minuto de inauguración con ayuda y sin ella |
| 3 | **Sigue siendo un peaje, mejor disimulado,** y pagar las cuentas les quita interés | La elección sin premio tras el timbre, la pregunta en papel y el umbral del apartado 4.5, escritos antes del piloto |
| 4 | **La gestión no divierte por sí sola.** Además, los referentes más parecidos siguen sin jugarse | La variante sin cuentas del prototipo; al menos tres momentos por jornada con dos compras posibles; dos barrios distintos a simple vista tras cuatro jornadas |
| 5 | **Otro juego de cálculo con decorado,** con turnos que son teclear | Un juego propio por lugar y dos de cada cinco clientes atendidos con clics; una estrella que solo se gana en el tablón; una cuarta parte del tiempo en problemas |
| 6 | **Poca dosis:** una sesión semanal da entre 15 y 30 respuestas | Simulación del aprendizaje; unas diez destrezas principales por trimestre; estado «datos insuficientes»; rutinas de pizarra; decírselo claro a Pablo |
| 7 | **No es parejo:** quien lee o calcula despacio se queda atrás, y la pantalla del vecino está al lado | Turnos y pedidos cortos; tope de paga completa; población que no depende de lo que se sabe; cota del 85 % en la simulación; la jornada de Dani repetida con datos reales |
| 8 | **La calle se acaba antes que el trimestre** y el capítulo siguiente no existe | Calendario de novedades de 12 jornadas, hucha de la fiesta y estado de «calle terminada»; cotas de la simulación con una, dos y tres jornadas |
| 9 | **El tamaño nos come:** nadie ha medido lo que cuesta una destreza y no hay ni una imagen | Tres entregas con tope; paquete mínimo por destreza; medir las horas de las cinco primeras; inventario de arte pieza a pieza; lote de prueba ya |
| 10 | **Los datos no llegan al maestro** a tiempo de ayudar al que se atasca | Resguardo en papel desde la primera calle; aviso de atasco en la segunda sesión; prueba de recoger 25 informes en cinco minutos antes de prometer nada más |
| 11 | **Las medallas certifican algo falso** | Definición del apartado 8 (escalón, variantes, agilidad, dibujo que no deja contar); el informe usa el estado real |
| 12 | **«Épico» es una idea de adulto** y Tachón puede no hacer gracia | Enseñar el dibujo, las dos muestras de tono y la ola de color a tres o cuatro alumnos; la pregunta de cinco minutos en clase |
| 13 | **La capa de aula expone al que va mal** o se abandona por complicada | Mismas bombillas para todos, nada individual proyectado; cada pieza funciona por separado y el juego está entero sin ninguna |
| 14 | **El trabajo de Pablo no cabe** en la vida de un maestro en activo | La tabla del apartado 12.4, reducida a lo imprescindible y juntando pruebas en una misma sesión |
| 15 | **Privacidad:** el informe con alias es dato personal en cuanto el maestro sabe de quién es | Reglas del apartado 11.2; aviso a la dirección antes de recoger informes; la nube, apagada |
| 16 | **La nota automática parece más exacta de lo que es,** o deja a casi todos en el mismo número porque con una jornada semanal casi nadie pasa de plata | La nota nunca sale del porcentaje; enseña siempre de qué sale y el maestro la corrige antes de copiarla; «datos insuficientes» sin nota; días de revisión de dificultad fija; los números de la regla se calibran con el piloto antes de usarla para una evaluación |
| 17 | **Servir a 3.º y a 4.º a la vez** sube la calle jugable de 24 a 40 destrezas | Medir en el prototipo lo que cuesta una destreza; si no cabe, se recortan primero las de práctica de 4.º |

Todas las cifras de este documento (segundos por cuenta, 85 % de acierto, 60 % de tiempo con tarea, valor de las chispas, duración de las obras, ritmo de dominio, número de ilustraciones, plazos) son supuestos hasta que pasen el prototipo y el piloto.

---

## Anexo para quien programe

**Código.** Módulos pequeños de JavaScript, sin dependencias. El núcleo (economía, obras, motor de dominio, generadores, corrección) no toca la pantalla y se prueba sin navegador. El tiempo se calcula con una función que pone la partida al día a partir de un reloj que se le pasa desde fuera; así el alumno robot juega jornadas enteras en segundos y las cotas del apartado 7 son pruebas automáticas. Cada generador tiene la misma forma: a partir de un número de partida y de un escalón fabrica la cuenta, con sus errores típicos, su pista y su ejemplo resuelto, y se prueba con miles de casos (también que ningún reparto con resto tenga doble lectura y que ningún enunciado pase de tres frases). Un pequeño programa del navegador (lo que se llama *service worker*) permite abrir el juego sin internet una vez cargado. El recorrido por las pantallas se prueba en parte con un navegador manejado por programa; las animaciones y todo lo pedagógico, no.

**Estructura de carpetas prevista:**

```
apps/matemopolis/
├── CLAUDE.md · PLAN.md · BITACORA.md      mapa de la carpeta · decisiones · lo hablado con Pablo
├── diseno/                                 este concepto, las propuestas y la especificación
├── index.html · pizarra.html               el juego · la página de pizarra (entrega 1b)
├── estilos/                                base, mapa, tarea, maestro
├── nucleo/                                 reloj, azar, guardado compacto, cambios de versión
├── sim/                                    economía, obras, llaves, estrellas
├── dominio/                                motor de dominio, repasos, selector de cuentas
├── actividades/
│   ├── generadores/<bloque>/<destreza>.js  una destreza, un archivo
│   ├── respuestas/                         las formas de responder (seis en la primera calle)
│   └── visuales/                           monedas, recta, barras, reloj, cuadrícula, gráfico (por código)
├── ui/                                     entrada y fichas, mapa, tarea, talleres, libreta
│   └── maestro/                            montaje, informe, galería de momentos, imprimibles
├── datos/                                  lugares, precios, textos, arte y mapa-destrezas.json
├── arte/                                   encargos por lotes, entregas, imágenes integradas
├── herramientas/                           simulaciones, alumno robot, cadena de arte
└── pruebas/                                pruebas automáticas y partidas de ejemplo
```

`datos/mapa-destrezas.json` es el archivo único destreza → saber → criterio → lugar → forma de responder → generador. Las tablas de los apartados 4.2 y 6.3 se pasan a ese archivo, y pruebas automáticas vigilan que no se descuadre, que cada criterio de 3.º tenga actividad en los capítulos 1 a 3 y que el inventario de arte coincida con lo que el juego enseña.
