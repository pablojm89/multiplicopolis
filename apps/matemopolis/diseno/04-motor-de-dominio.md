# Matemópolis · 04 · El motor de dominio y el modo Entrenamiento

**Resumen.** El motor de dominio ya funciona como programa sin pantalla (`dominio/motor.js`), con 56 pruebas automáticas que pasan, y cumple las reglas del concepto: tres destrezas en aprendizaje como mucho, repasos como mucho un tercio, oro solo con dos días distintos y un repaso posterior, y medallas que no se quitan. La simulación con alumnos robot confirma cuándo llega el primer oro (hacia la cuarta jornada con 30 respuestas y hacia la sexta con 15), pero **no confirma «entre cinco y diez oros por trimestre» con una jornada semanal**: salen de tres a cinco con 15 o 20 respuestas, uno o dos para el alumno lento, y la mitad de las 24 destrezas acaba con «datos insuficientes». Con dos jornadas por semana los oros se doblan. El alumno de la simulación es inventado: sirve para comparar reglas, no para predecir a una clase.

**Cómo leer este documento.** «Comprobado» significa que se ha ejecutado en esta sesión: una prueba automática, la simulación o una traza del propio motor. «(supuesto)» significa valor o regla de partida sin medir con alumnado. **Todos los números de los parámetros son supuestos.** Las palabras son las del concepto: jornada, turno, ronda de obra, pedido del tablón, destreza, medalla, talleres de tarde.

Archivos de esta sección:

| Archivo | Qué es |
|---|---|
| `dominio/motor.js` | El motor: implementación de referencia, sin pantalla |
| `herramientas/simular-aprendizaje.js` | La simulación con alumnos robot |
| `pruebas/motor.test.js` | Las pruebas de las reglas |
| `diseno/04-motor-de-dominio.md` | Este documento |

Para repetir lo comprobado, desde `apps/matemopolis/`: `node --test pruebas/motor.test.js` (medio segundo) y `node herramientas/simular-aprendizaje.js` (medio minuto; imprime todas las tablas de las que salen los números del apartado 8).

---

## 1. Qué hace el motor, en una página

El motor lleva una ficha por niño y por destreza. Con esa ficha hace cinco cosas:

1. **Apunta cada respuesta** y distingue cuatro casos: acierto a la primera y sin ayuda («limpio»), acierto después de ver la consecuencia («corregido»), acierto con ayuda, y fallo. Solo el acierto limpio cuenta para las medallas. Un fallo dado en menos de segundo y medio no cuenta ni paga.
2. **Elige el escalón** de cada destreza (hay tres: fácil, medio y el que marca el currículo) para que el niño acierte unas 85 de cada 100.
3. **Da las medallas**: bronce, plata, oro y diamante. La medalla no baja nunca; puede quedar «por sacarle brillo».
4. **Lleva el calendario de repasos**: a los 2, 7, 16, 35 y 70 días.
5. **Compone lo que le sale al niño**: los cinco clientes de un turno, las cinco cuentas de una ronda de obra, los problemas de un pedido del tablón y las diez cuentas de una tanda de taller. Aquí es donde se cumplen «como mucho tres destrezas en aprendizaje» y «repasos como mucho un tercio».

El mismo motor sirve al modo normal y a los talleres de tarde, y los dos escriben en la misma ficha.

Lo que el motor **no** hace: no fabrica las cuentas (eso son los generadores), no reparte ladrillos ni chispas (eso es la economía; el motor solo dice si la respuesta se paga entera, a medias o nada) y no toca la pantalla.

---

## 2. Un ejemplo con una niña concreta

Vera es la alumna inventada del concepto. Aquí juega una jornada por semana y en cada una hace un turno en la Panadería, una ronda de obra y un turno en la Papelería: 15 respuestas. La clase es un 3.º en el segundo trimestre. Seguimos una sola destreza, **«Las tablas del 3, del 4 y del 6»**, que tiene dos variantes («3 bandejas de 6: ¿cuántos?» y la inversa, «18 molletes en bandejas de 6: ¿cuántas bandejas?») y es de respuesta ágil.

Lo que sigue es la salida real del motor con esas respuestas (comprobado: traza ejecutada en esta sesión con el mapa de ejemplo). Las respuestas de Vera las hemos elegido nosotros; todo lo demás lo decide el motor.

| Jornada | Lo que le sale de las tablas | Lo que responde | Lo que hace el motor |
|---|---|---|---|
| 1 | 4 cuentas en el escalón 1, **con apoyos** (las bandejas se ven y se pueden contar) y 1 ya sin apoyos | 4 bien y 1 corregida | Al tercer acierto limpio: **bronce**. Desde ahí retira el dibujo que deja contar. Su hueso del día: las tablas |
| 2 | 3 cuentas en el escalón 1 y, tras cuatro aciertos seguidos, 2 en el escalón 2 | 5 bien | Sube al **escalón 2**. Al acertar la primera gana la estrella de mejora (era su hueso) |
| 3 | 4 en el escalón 2 y 4 en el escalón 3 | 7 bien y 1 corregida | Sube al **escalón 3** y gana la **plata** (le sale sin apoyos fuera del escalón más bajo) |
| 4 | 6 en el escalón 3 | 5 bien y 1 corregida | Lleva 24 respuestas válidas, 9 de las últimas 10 bien en el escalón alto, las dos variantes acertadas, dos días distintos y respuesta ágil: **cumple los criterios del oro**. Todavía es plata: falta el repaso posterior, que no puede ser antes de dos días |
| 5 | El **primer cliente** del turno de la Panadería es la confirmación | Bien | **Oro.** El motor avisa al resto del juego para la estrella y la placa del lugar. La destreza deja de ocupar uno de los tres huecos y entra otra: «Repartir en cajas» |
| 6 | Un cliente habitual trae el repaso de los 7 días | Bien | Repaso superado. El siguiente, a los 16 días |
| 7 y 8 | Nada de tablas | — | No toca repasar |
| 9 | El repaso de los 16 días (vencido desde el día 51, se hace el 56) | Bien | **Diamante.** El siguiente repaso, a los 35 días |

Tres cosas que se ven en el ejemplo:

- De la primera cuenta al oro pasan **cinco jornadas** y 25 respuestas, con un acierto limpio del 88 %. Con menos respuestas por jornada o con más fallos, se alarga.
- El oro **nunca llega el mismo día** en que le sale todo bien: hace falta volver otro día.
- El escalón se decide al componer cada turno. Por eso en la jornada 3 un fallo a mitad de turno no cambia las cuentas que ya estaban en la cola.

**El mismo motor con Dani,** el alumno inventado que tarda cerca de un minuto por cuenta:

- En cuanto el motor ha visto ocho clientes suyos con una mediana de 45 segundos o más, sus turnos pasan a ser **de tres clientes** y sus pedidos, de dos problemas; si en los problemas pasa de dos minutos y medio, **de uno solo y dibujado**. En la simulación, el alumno lento tiene turnos cortos entre el 86 % y el 100 % de las jornadas (comprobado). El maestro puede marcarlo desde el primer día en su ficha.
- Si al situarlo falla lo del curso anterior, el motor deja de darle por sabido lo de antes y **baja a los pasos previos**, también de 1.er ciclo, con su nombre y su medalla.
- Si una destreza le sale mal dos jornadas seguidas en el escalón más bajo, queda **atascada**: sale de sus lugares dos semanas, el motor trabaja sus pasos previos y el resguardo de salida lleva la línea «pide ayuda con…».
- Y tiene el botón **«Esto aún no lo hemos dado»** (apartado 3.8).

---

## 3. Las reglas, una a una

### 3.1 Qué guarda la ficha de cada destreza

En palabras: una estimación interna de lo que sabe (un número que el niño no ve nunca); el escalón en el que trabaja; cuántas respuestas válidas lleva; las últimas 8 respuestas sin apoyos y las últimas 10 en el escalón alto; los aciertos por variante; los días distintos en que ha acertado en el escalón alto; los tiempos de sus últimos aciertos; su medalla y si conserva el brillo; la fecha desde la que tiene un repaso vencido; si está apartada o atascada; y el recuento de errores diagnosticados. Son unos 300 caracteres por destreza. No hay ningún dato personal.

### 3.2 Cómo se apunta cada respuesta

| Lo que pasa | ¿Se paga? | ¿Mueve la estimación? | ¿Cuenta para las medallas? |
|---|---|---|---|
| Acierta a la primera y sin ayuda («limpio») | Entera | Sube | **Sí, como acierto** |
| Falla, ve la consecuencia y corrige | A medias | Baja | Cuenta como respuesta, **no como acierto** |
| Acierta después de pedir «Ayuda» o «Enséñame uno» | Entera | Baja | Cuenta como respuesta, **no como acierto** |
| Falla y no llega a corregir | Nada | Baja | Cuenta como respuesta, no como acierto |
| Falla en menos de 1,5 segundos | Nada | No | **No cuenta para nada.** Aviso «léelo con calma» y la cuenta sigue en pantalla. A la tercera seguida, el motor avisa a la pantalla para que tarde en dejar responder |
| Pregunta de dos opciones sin su número | Sí | Sí, poco | **No cuenta** |
| Acierta con un dibujo que deja contar de uno en uno | Entera | Sube menos | Vale para el bronce; **no** para la plata ni para el oro |

Comprobado con pruebas: lo corregido y lo acertado con ayuda no dan ni bronce aunque se repitan 30 veces; la respuesta precipitada deja la ficha exactamente igual; un acierto rápido sí cuenta, porque quien se sabe la tabla responde deprisa.

Pedir ayuda «no resta» en el sentido del concepto: se cobra entero y la revancha del final del turno permite recuperar las chispas. Lo que hace el motor es tomarlo como señal de que la cuenta era difícil.

### 3.3 El escalón: acertar unas 85 de cada 100

Cada destreza tiene tres escalones. El tercero es el que marca el currículo y es el único en el que se gana el oro.

- **Sube** un escalón con **cuatro aciertos limpios seguidos** en el que está (seis si la ficha está marcada con el 90 %).
- **Baja** un escalón con **dos fallos seguidos**, o con un fallo si la estimación dice que ahí acierta menos de 75 de cada 100.
- Por debajo lleva una estimación que sube un poco con cada acierto y baja más con cada fallo (la fórmula es la de las puntuaciones de ajedrez adaptada a alumnos y cuentas, la que recomienda el documento de ciencia del aprendizaje). Sirve para decidir la bajada, para ordenar «mis huesos» y para tener en cuenta las preguntas con opciones, donde se puede acertar por azar.
- Una destreza nueva empieza en el escalón 1. Una **de un trimestre ya pasado** empieza probando el escalón alto: si falla, baja enseguida.
- Los **apoyos** (el dibujo que deja contar) duran hasta el bronce y vuelven dos cuentas después de dos fallos seguidos. Con «apoyos que tardan más en retirarse» en la ficha, duran hasta seis aciertos limpios.

Por qué no basta la fórmula sola (comprobado con el motor, 300 repeticiones): a un niño que acierta 95 de cada 100 en todos los escalones, la estimación sola tarda de media 27 respuestas en subirlo del escalón 1 al 2 y 58 más en subirlo al 3. Con 5 respuestas por destreza y semana, eso es más de un trimestre. Con la racha llega al escalón 3 en 10 respuestas.

Lo que sale en la simulación (comprobado; el alumno es inventado): el acierto a la primera, contando todas las cuentas, es del **94 % en el alumno rápido, 89-91 % en el medio, 83-87 % en el lento y en el que tiene lagunas**. No es 85 para todos. El rápido se queda arriba porque no hay nada más difícil que el techo del currículo; el lento queda algo por debajo porque en el escalón alto, el de las medallas, aguanta con un 76 %.

| Robot (1 jornada semanal de 20 respuestas) | Aprendizaje | Repaso | Relleno cómodo | Situar | Escalón 1 | Escalón 2 | Escalón 3 |
|---|---|---|---|---|---|---|---|
| Rápido | 95 % | 96 % | 97 % | 89 % | 95 % | 95 % | 94 % |
| Medio | 90 % | 93 % | 96 % | 80 % | 92 % | 91 % | 89 % |
| Lento | 84 % | 90 % | 93 % | 63 % | 88 % | 86 % | 76 % |
| Con lagunas de 1.er ciclo | 84 % | 90 % | 93 % | 28 % | 89 % | 87 % | 77 % |
| El que adivina | 76 % | 71 % | 76 % | 65 % | 77 % | 76 % | 72 % |

Acierto a la primera por tipo de cuenta y, en las de aprendizaje, por escalón.

### 3.4 Las medallas, con su definición completa

| Medalla | Qué hace falta | Dónde se puede ganar |
|---|---|---|
| **Bronce** | 3 aciertos limpios (con apoyos vale) | Modo normal y talleres |
| **Plata** | 8 respuestas válidas y 6 de las últimas 8 bien, sin apoyos y **fuera del escalón más bajo** | Modo normal y talleres. Si es en un taller, llega un vecino de visita |
| **Oro** | Todo lo de abajo, y después un repaso superado | Solo en el modo normal |
| **Diamante** | Superar los repasos de los 2, los 7 y los 16 días: como poco 25 días después de cumplir los criterios | Solo en el modo normal |

**El oro, punto por punto** (es la definición del apartado 8 del concepto; comprobado con una prueba para cada punto):

1. Tener ya la plata.
2. Al menos **15 respuestas válidas** en la destreza.
3. **9 de las últimas 10** en el **escalón alto**, bien a la primera, sin ayuda y sin dibujo que deje contar. Lo hecho en un escalón más bajo no entra en esa cuenta.
4. Al menos **un acierto en cada variante**, incluido el sentido inverso. Quien sabe 7 × 8 y nunca ha respondido «¿56 entre 7?» no tiene oro. El selector se encarga de pedir la variante que falta.
5. Aciertos en el escalón alto en **dos días distintos, en el modo normal** (los talleres no cuentan como día).
6. Solo en tablas y cálculo mental: **respuesta ágil**, que es una mediana de 6 segundos o menos en los aciertos. El tiempo se registra en silencio y no se enseña. En «modo tranquilo» se cambia por tres días distintos.
7. Con todo lo anterior la destreza queda **pendiente de confirmar** y sigue siendo plata. A partir de dos días después, el motor pone **la confirmación como primer cliente** del turno siguiente en un lugar donde encaje (o en la ronda de obra, si es cálculo sin tienda). Si la acierta limpia: oro. Si no, vuelve a aprendizaje con su plata.

**La medalla no se quita** (comprobado: 40 fallos seguidos después del oro no la bajan). Con **dos repasos fallados seguidos**, o **después del verano**, queda «por sacarle brillo» hasta que supere un repaso. «Mi libreta» sigue enseñando el oro, con esa marca; el informe del maestro dice «por sacarle brillo». Si el brillo se perdió fallando repasos, la destreza vuelve a ser candidata a uno de los tres huecos.

**Las destrezas de práctica** no llevan medalla. Ocupan un hueco hasta que al niño le salen 6 de 8 en su escalón alto, o hasta 20 respuestas, lo que llegue antes; después pasan a relleno.

**Las de 1.er ciclo** llevan medalla de verdad, pero solo entran en los huecos de quien las necesita.

Cuántos oros son falsos (comprobado en la simulación, 300 trimestres por fila; «falso» es un oro ganado cuando el robot acertaba de verdad menos de 80 de cada 100 en el escalón alto):

| Robot | Jornadas × respuestas | Confirmación | Oros por trimestre | Oros falsos | Saber real al ganar el oro (mediana; el 10 % más flojo) |
|---|---|---|---|---|---|
| Medio | 1 × 20 | 1 cuenta | 3,8 | 0 % | 94 %; 91 % |
| Lento | 1 × 20 | 1 cuenta | 1,9 | 8,9 % | 91 %; 81 % |
| Lento | 1 × 20 | 2 cuentas | 1,8 | 5,5 % | 92 %; 84 % |
| Lento | 2 × 20 | 1 cuenta | 5,1 | 4,9 % | 92 %; 84 % |
| Lento | 2 × 20 | 2 cuentas | 4,9 | 3,0 % | 92 %; 85 % |
| Con lagunas | 2 × 20 | 1 cuenta | 5,4 | 2,3 % | 93 %; 86 % |
| Con lagunas | 2 × 20 | 2 cuentas | 5,3 | 1,0 % | 93 %; 88 % |
| El que adivina | 3 × 20 | 1 cuenta | 3,8 | 0 % | 95 %; 94 % |

El oro certifica lo que dice: quien lo gana acierta de verdad más de 90 de cada 100 en la mediana. Los falsos aparecen en el alumno lento y son casi todos «casi oros» (entre 70 y 80 de cada 100; por debajo de 70 hay menos del 2 %). Confirmar con dos cuentas en vez de una los baja más o menos a la mitad y cuesta entre una y cinco décimas de oro por trimestre. Se ha dejado **una cuenta**, que es lo que dice el concepto («el primer cliente del turno siguiente»); es una pregunta para Pablo.

### 3.5 Los repasos

- Calendario: **2, 7, 16, 35 y 70 días**, y después cada 70. Se cuenta como «vencido desde»: si el niño tarda en volver, el repaso espera, y el siguiente intervalo empieza el día en que se hace.
- El de los 2 días es la confirmación del oro. Un repaso es **una sola cuenta**, en el escalón alto y sin apoyos.
- En una tienda llega con un **cliente habitual**. Los repasos de cálculo que no caben en ninguna tienda van a la ronda de obra o al Aula. Los de problemas, al tablón.
- Si lo falla: se le vuelve a preguntar a los dos días y el intervalo retrocede un paso. Al segundo fallo seguido, la medalla queda por sacarle brillo.
- **Como mucho un tercio.** Al acabar cada turno, ronda o pedido, los repasos de la jornada no pasan de un tercio de las respuestas. En la práctica: uno en el primer turno de cinco y hasta dos por actividad después. Comprobado: en 3 600 trimestres simulados, la jornada con más repasos tuvo un 31 %.
- Un trimestre normal tiene pocos repasos: entre el 1 % y el 6 % de las respuestas. El tope solo aprieta a la vuelta del verano.

### 3.6 El selector: qué le sale al niño

**Las tres destrezas en aprendizaje.** Se eligen al abrir la jornada y **no cambian hasta el timbre**. Si una termina a media jornada, su hueco se queda vacío ese día (comprobado). Orden de preferencia:

1. Las que ya estaban en aprendizaje: no se cambia a medias.
2. Las lagunas: lo de 1.er ciclo que se suponía sabido y no lo estaba, las medallas que han perdido el brillo fallando repasos y los pasos previos de una destreza atascada.
3. Lo que trae bronce o plata de los talleres, y el tema que eligió en un cartel del Aula.
4. Las demás destrezas abiertas por el plan, **por el orden del mapa**. Si a una le falta un paso previo, entra el paso previo.

Con cuatro condiciones (supuesto; la simulación dice cuánto cuesta cada una):

- **Variedad de sitios:** si se puede, una para las tiendas, una para el tablón y una para la ronda. Así casi cualquier cosa que el niño empiece tiene algo que aprender.
- **Un hueco para lo del trimestre en curso,** si hay algo y el niño va al día. Sin esta regla, un 3.º que empieza en enero se pasaría el trimestre certificando lo de otoño y no llegaría a las tablas que está dando.
- **Como mucho una «de certificar»** (algo que ya ha demostrado saber al situarlo).
- **Quien no pisa un lugar no bloquea un hueco:** si una destreza lleva dos jornadas sin una sola respuesta porque el niño no entra en su tienda, cede el hueco y vuelve al final de la cola.

**Un turno** (cinco clientes, o tres), por este orden de preferencia: la confirmación de un oro, si la hay, es el primer cliente; los repasos vencidos que caben en el tercio; en las dos primeras jornadas, una o dos cuentas del curso anterior para situar al niño; las de aprendizaje que **encajan en ese lugar**, alternadas; y, si queda sitio, relleno. **El lugar solo pone el escenario:** si ninguna de las tres encaja allí, todo el turno es relleno (comprobado).

**El relleno** son, primero, cuentas de «situar» (lo del curso anterior que el motor aún no ha visto, en su escalón alto: tres aciertos seguidos y se da por sabida; un fallo y pasa a la cola de aprendizaje) y, después, destrezas ya sabidas a nivel cómodo, que es un escalón por debajo del suyo. El relleno no da medallas.

**Una ronda de obra:** cinco cuentas de las destrezas de cálculo que salen en «obra». Nunca lleva problemas escritos (comprobado).

**Un pedido del tablón:** tres problemas distintos entre sí (el motor reparte las variantes: juntar, quitar, comparar…), dos, o uno. El motor marca qué problemas admiten lenguaje que engaña o dato que sobra: solo los de las destrezas que el niño ya tiene en plata.

**Una cuenta de gestión** («Lo calculo yo»): el botón solo se ofrece si esa destreza es una de las tres o si ya la sabe.

**«Lo siguiente»:** el motor devuelve los lugares ordenados por lo que le falta: primero donde espera una confirmación de oro y después donde encajan las destrezas en aprendizaje con menos respuestas hoy.

**La revancha:** una cuenta gemela en el escalón en el que el niño está en ese momento. **Un turno con menos de la mitad de aciertos** no cuenta para la estrella y baja un escalón las destrezas en aprendizaje falladas.

En qué se van las respuestas (comprobado en la simulación, una jornada semanal de 20 respuestas):

| Robot | Aprendizaje (las tres) | Repasos | Relleno cómodo | Situar |
|---|---|---|---|---|
| Rápido | 65 % | 5 % | 15 % | 15 % |
| Medio | 71 % | 4 % | 13 % | 12 % |
| Lento | 74 % | 2 % | 19 % | 5 % |
| Con lagunas | 82 % | 2 % | 13 % | 3 % |

Entre dos tercios y cuatro quintos de lo que responde el niño son sus tres destrezas. Eso depende de que entre donde le propone «Lo siguiente»: si entra siempre donde le apetece, baja al 54 % y pierde un oro por trimestre (apartado 8.6).

### 3.7 Quien va despacio

- **Turno corto (tres clientes):** lo marca el maestro en la ficha o lo decide el motor cuando la mediana de los últimos clientes de turno es de 45 segundos o más, con al menos ocho medidos. Vuelve al turno normal si baja a 30 segundos. Las tablas y el cálculo mental no entran en esa medida.
- **Pedido corto:** tres problemas si tarda hasta 100 segundos por problema; dos si tarda hasta 150; uno solo y dibujado si tarda más, o si el maestro lo marca. Mientras no haya medidas de problemas, quien va de turno corto empieza por el pedido de dos.
- El motor solo dice el tamaño. Que el turno corto valga lo mismo es cosa de la economía.

### 3.8 «Esto aún no lo hemos dado»

- El botón existe en las destrezas que el niño **no tiene en plata**. Primero abre el ejemplo resuelto (eso lo hace la pantalla). Si aun así se pulsa, el motor **aparta** la destreza.
- Apartar: la destreza sale de sus lugares **14 días** o hasta que el maestro la abra; sigue disponible en los talleres; y queda anotada para el resguardo («he apartado…»).
- **Tres usos por jornada** como mucho.
- La cuenta que la sustituye es **un repaso que el niño tenía pendiente**, en el escalón alto. Si no cabe en el tercio de repasos, sale igual pero como «repaso adelantado»: es la misma cuenta, no mueve el calendario. Si aún no tiene ninguna destreza en oro (las primeras semanas), sale otra de sus destrezas en aprendizaje, en su escalón; nunca una más fácil.
- El hueco de la destreza apartada no se rellena hasta la jornada siguiente.

### 3.9 Cuando va por detrás

- **Situar.** En las dos primeras jornadas, cada turno empieza con una o dos cuentas del curso anterior en su escalón alto. Con tres aciertos seguidos, la destreza se da por sabida, sin medalla. Con un fallo, deja de darse por sabida.
- **No dar nada por sabido.** Con tres destrezas falladas al situar, y más falladas que acertadas, el motor deja de probar: ya no supone que lo anterior está y baja a los pasos previos, uno a uno, con su medalla. Tampoco le guarda el hueco de lo nuevo.
- **Atasco.** Dos jornadas seguidas con al menos cuatro respuestas, en el escalón 1 y con menos del 60 % de aciertos: la destreza queda atascada 14 días, sale en el resguardo y sus pasos previos pasan delante.
- El informe del maestro dice de qué ciclo es cada destreza.

### 3.10 Ponerse al día tras el verano

Si pasan **45 días o más** sin jugar (o el maestro abre curso nuevo):

- Todas las medallas de oro y de diamante quedan **por sacarles brillo** y sus repasos, vencidos.
- **Las dos primeras jornadas son de repaso:** en ellas no rige el tope de un tercio y no se estrena ninguna destreza nueva.
- Cada medalla recupera el brillo con **un repaso superado**. La que lo falla dos veces vuelve a aprendizaje.
- Lo que estaba a medias conserva su medalla, baja un escalón y tiene que volver a demostrar las 9 de 10.
- Un parón corto, como la Navidad, no cambia nada (comprobado).

En la simulación (un trimestre de dos jornadas semanales de 20 respuestas, 80 días sin jugar y cuatro jornadas):

| Robot | Oros en junio | Por sacarles brillo al volver | Con brillo tras 2 jornadas | Repasos en la 1.ª jornada | En la 3.ª |
|---|---|---|---|---|---|
| Rápido | 9,9 | 9,9 | 8,9 | 44 % | 0 % |
| Medio | 8,5 | 8,5 | 7,7 | 38 % | 1 % |
| Lento | 4,6 | 4,6 | 4,6 | 23 % | 1 % |

Dos jornadas bastan para repasar todo, porque cada medalla pide una sola cuenta. Ni siquiera llenan media jornada: «jornadas de repaso» quiere decir repasos y seguir con lo empezado, no veinte repasos seguidos. Que casi todas recuperen el brillo depende del olvido que se le ha puesto al robot, que es suave con lo bien aprendido: no es un dato sobre el verano de verdad.

### 3.11 Lo que ve el niño y lo que ve el maestro

- **Mi libreta** (el motor da la lista): solo las destrezas con medalla, por lugar, con la marca de «por sacarle brillo» y la del vecino de visita. Sin porcentajes, sin tiempos y sin casillas vacías. Las de práctica no salen.
- **El timbre** (el motor da los datos): cuántas cuentas, cuántas a la primera y cuántas corregidas; las medallas del día; **un solo hueso**, que es la destreza con más respuestas no limpias; y las dos líneas del **resguardo de salida**: «mi hueso de hoy» y, si lo hay, «pide ayuda con…» o «he apartado…».
- **La estrella de mejora:** el motor recuerda el hueso y avisa la primera vez que el niño acierta limpia una cuenta de esa destreza en la jornada siguiente.
- **El informe del maestro** usa el estado real. Los estados: sin empezar; **datos insuficientes** (menos de 10 respuestas válidas); parece sabida de antes (acertó las tres de situar); aprendiendo; le sale sin apoyos; pendiente de confirmar; dominada; dominada semanas después; por sacarle brillo; atascada; apartada; y, en las de práctica, «le sale» o «practicada sin soltura».

---

## 4. El modo Entrenamiento: los talleres de tarde

Lo que dice el apartado 5 del concepto, convertido en reglas del motor.

**Cuándo.** Siempre: dentro de la jornada, fuera de ella y con el barrio dormido. El motor no necesita jornada abierta para componer una tanda.

**Qué se elige** (una de cinco cosas):

| Elección | Qué compone el motor |
|---|---|
| Una destreza concreta («la tabla del 7», «solo dar la vuelta») | Las seis cuentas centrales son de esa destreza |
| Un lugar («lo de la panadería») | Hasta tres destrezas de ese lugar: primero las que están en aprendizaje, después las más trabajadas sin oro |
| «Mis huesos» | Las tres que peor lleva de entre las que ha trabajado y no domina, dos cuentas de cada una |
| Repaso mezclado de lo dominado | Diez cuentas alternadas de lo que tiene en plata o más. Si aún no tiene nada, el taller dice que no hay nada que mezclar |
| El taller que recomienda el maestro | Como «una destreza concreta», y está abierto aunque falten pasos previos, porque lo ha abierto él |

**Qué está abierto.** Las destrezas cuyos pasos previos el niño ya tiene. Lo de 1.er ciclo y lo de trimestres pasados se supone sabido mientras no se demuestre lo contrario; lo del mismo trimestre tiene que tenerlo ya en plata o darlo por sabido el motor. Las demás se ven como «todavía no», con la lista de lo que falta, salvo que el maestro las abra (comprobado: un 3.º en septiembre ve «todavía no» en repartir con resto). Lo que el niño ha apartado con «Esto aún no lo hemos dado» sigue abierto aquí.

**Cómo es una tanda.** Diez cuentas, sin reloj y con la pantalla limpia:

1. **Dos de calentamiento:** la misma destreza un escalón por debajo; si está en el primero, con apoyos.
2. **Seis a su nivel:** en el escalón en el que está. Con apoyos solo si aún no tiene bronce.
3. **Dos finales de otra cosa:** algo que ya sabe, mejor si es un paso previo o del mismo lugar, a nivel cómodo. Si todavía no sabe nada más, son dos cuentas más de lo mismo.

Si la destreza es nueva para el niño, el motor avisa de que la tanda **empieza con un ejemplo resuelto**.

**Los problemas** no se entrenan por operación: eso se resuelve en el mapa de destrezas, donde las de problemas van por tipo de situación y con «¿Qué operación es?». El motor no hace nada especial.

**Qué da, el mismo día.**

- Avance real: es la misma ficha. Las respuestas del taller cuentan para las 15 del oro y para las 9 de 10.
- **Bronce y plata.** Si la plata llega en un taller, queda marcado que hay un **vecino de visita**.
- Una ventana encendida por tanda terminada y la **marca personal** de esa destreza («tu mejor tanda: 9 de 10»), privada y sin reloj.

**Qué da después.** El vecino se queda cuando la destreza llega a oro. Para eso hacen falta dos cosas fuera del taller: aciertos en el escalón alto en **dos días distintos del modo normal** y la **confirmación**. El motor lo facilita: lo entrenado en un taller tiene preferencia para entrar entre las tres destrezas en cuanto haya hueco.

**Qué no da.** Ni ladrillos, ni chispas, ni estrellas: el cierre de la tanda devuelve cero de las dos primeras, y el motor no avisa de oro ni de diamante dentro de un taller. Los repasos del calendario tampoco se hacen ni se fallan aquí (comprobado: 60 aciertos en cuatro días de taller dejan la destreza en plata, y una «confirmación» respondida en el taller no confirma nada).

**Qué aporta entrenar, en números** (comprobado en la simulación; el alumno es inventado): ver el apartado 8.4.

---

## 5. Tabla de parámetros

Todos son valores de partida (supuesto). Están juntos al principio de `dominio/motor.js` y se pueden cambiar sin tocar nada más. «Ciencia» es `docs/investigacion/mates-ciencia-del-aprendizaje.md`.

| Parámetro | Valor | De dónde sale |
|---|---|---|
| Acierto buscado | 85 de cada 100; 90 con la ficha marcada | Concepto, apartado 8. Ciencia, apartado 3.1 |
| Dificultad interna de los tres escalones | −1,5; 0; 1,5 | Ciencia, apartado 3.2 (dificultades fijadas a mano). Solo importan las distancias |
| Cuánto se mueve la estimación | Mucho al principio y, como poco, 0,15 por respuesta | Ciencia, apartado 3.2 |
| Racha para subir de escalón | 4 aciertos limpios seguidos (6 con el 90 %) | **Ajustado con la simulación**: con 3 se acierta algo menos; con 6, el primer oro se retrasa una jornada |
| Bajar de escalón | 2 fallos seguidos, o un fallo con acierto estimado menor de 75 de cada 100 | Ciencia, apartado 4 (2-3 fallos seguidos). El 75 está **ajustado con la simulación**: con 65, el alumno lento acertaba el 77 % |
| Fallo precipitado | Menos de 1,5 segundos | Concepto, apartado 4.1. Ciencia, apartado 8.4 |
| Bronce | 3 aciertos limpios | Decisión de esta sección: el concepto no lo define |
| Plata | 6 de las últimas 8, sin apoyos, desde el escalón 2 | Ciencia, apartado 10.1 (6 de 8). El escalón mínimo es decisión de esta sección |
| Oro: respuestas, ventana y días | 15 respuestas; 9 de las últimas 10; 2 días | Concepto, apartado 8 |
| Respuesta ágil | Mediana de 6 segundos | Ciencia, apartado 2.2: propone 4 segundos en tableta y cita los 6 de la prueba inglesa de tablas. Con teclado se toma 6 |
| Modo tranquilo | 3 días en vez de respuesta ágil | Concepto, apartado 8 («exactitud en más días») |
| Cuentas de la confirmación del oro | 1 | Concepto, apartado 5. Con 2, la mitad de oros falsos (apartado 3.4) |
| Calendario de repasos | 2, 7, 16, 35 y 70 días | Concepto, apartado 8 |
| Diamante | Superados los repasos de 2, 7 y 16 días | Decisión de esta sección: el concepto dice «semanas después» |
| Perder el brillo | 2 repasos fallados seguidos | Ciencia, apartado 10.1 |
| Destrezas en aprendizaje | 3 como mucho, fijas toda la jornada | Concepto, apartado 8 |
| Repasos | Un tercio de la jornada como mucho; 2 por actividad | Concepto, apartado 8 |
| Turno, ronda, pedido | 5 (corto: 3); 5; 3 (corto: 2 o 1) | Concepto, apartados 0 y 3.2 |
| Tanda de taller | 2 + 6 + 2 | Concepto, apartado 5 |
| De las tres, de certificar | 1 como mucho | Decisión de esta sección |
| De las tres, del trimestre en curso | 1 como poco, si la hay | Decisión de esta sección (apartado 8.6) |
| Ceder el hueco | 2 jornadas sin ninguna respuesta | Decisión de esta sección |
| Turno corto | Mediana de 45 segundos por cliente (vuelve con 30), 8 medidas | Concepto, apartado 2.2: Dani tarda cerca de un minuto y Vera unos 35 segundos |
| Pedido de dos; pedido de uno | Más de 100 segundos por problema; más de 150 | Concepto, apartados 2.1 y 2.2: Vera, 80 segundos; Dani, tres minutos y medio |
| Situar | 3 aciertos seguidos; 1 fallo; 2 jornadas de calentamiento | Concepto, apartados 2.4 y 9. Los números son decisión de esta sección |
| No dar nada por sabido | 3 fallos al situar y más fallos que aciertos | Decisión de esta sección |
| «Esto aún no lo hemos dado» | 3 usos por jornada; 14 días | Concepto, apartado 7 |
| Atasco | 2 jornadas, 4 respuestas, menos del 60 % en el escalón 1; 14 días | Concepto, apartado 7 («en la segunda sesión»). Los números son decisión de esta sección |
| Destreza de práctica | Sale de su hueco con 6 de 8 en el escalón alto o a las 20 respuestas | Decisión de esta sección |
| Datos insuficientes | Menos de 10 respuestas válidas | Concepto, apartado 9 («diez respuestas válidas») |
| Parón largo | 45 días; 2 jornadas de repaso | Concepto, apartado 8. Los 45 días son decisión de esta sección: más que la Navidad, menos que el verano |

---

## 6. Qué datos necesita el motor de cada destreza

El motor no depende del mapa final. Le basta esto por destreza:

| Campo | Para qué |
|---|---|
| Identificador y nombre | La ficha y lo que se enseña |
| Tipo: principal, de práctica o de 1.er ciclo | Si lleva medalla y cuándo entra en los huecos |
| Ciclo y plan (curso y trimestre) | Cuándo se abre en los lugares y qué es «de antes» |
| Lugares, incluidos «obra», «tablon», «aula» y «mapa» | Dónde encaja |
| Pasos previos | Qué tiene que estar antes y a qué se baja |
| Escalones (tres) | La dificultad. Pueden traer su dificultad interna; si no, se reparten |
| **Variantes del escalón alto** | Lo que hay que acertar al menos una vez para el oro. **El mapa actual no lo trae** |
| **Respuesta ágil: sí o no** | Tablas y cálculo mental. **El mapa actual no lo trae** |
| **Número de opciones**, si se responde eligiendo | Para descontar el azar. **El mapa actual no lo trae** |

El **orden de la lista** es el orden en que el motor va cogiendo destrezas nuevas: es una decisión pedagógica y conviene que la mire Pablo.

Comprobado: `datos/mapa-destrezas.json`, tal como estaba al escribir esto, se carga con el adaptador que trae el motor y la simulación corre con él (`--mapa-del-juego`). Lo que falta se deduce de forma prudente: una sola variante por destreza, respuesta ágil si el identificador es de tablas, dobles o cálculo «de cabeza», y tres opciones donde se responde eligiendo. Con una sola variante el oro es más fácil de lo que debe, así que **las variantes hay que añadirlas al mapa**. Las pruebas y los números de este documento usan un mapa de ejemplo con las 24 destrezas del apartado 12.2 del concepto, que va dentro del motor.

---

## 7. La simulación: cómo está hecha

**El motor es el de verdad. El alumno es inventado.** Cada robot tiene, por destreza, un «saber» que es un número. De ese número sale su probabilidad de acertar cada escalón. El modelo completo, que está escrito y comentado al principio de la herramienta:

- **Aprender:** cada cuenta trabajada sube un poco el saber; si la falló y la corrigió, vez y media. Si le falta un paso previo, solo un 30 %.
- **La clase:** lo que el maestro explica esa semana sube el saber de golpe. El juego no es lo único que enseña.
- **Olvidar:** cada día sin practicar una destreza se pierde una parte de lo ganado; cada día distinto de práctica la hace más firme.
- **Despistes:** un 3 % de fallos aunque se sepa. Y la dificultad real de cada escalón no es exactamente la que el motor supone.

| Robot | Aprende por cuenta | Olvida al día | Acierta en el escalón alto, al empezar: lo ya dado; lo nuevo; lo de 1.er ciclo | Segundos por cliente |
|---|---|---|---|---|
| Rápido | 0,20 | 1 % | 88 %; 18 %; 95 % | 20 |
| Medio | 0,12 | 2 % | 73 %; 8 %; 92 % | 35 |
| Lento | 0,07 | 3 % | 38 %; 3 %; 82 % | 60 |
| Con lagunas de 1.er ciclo | 0,09 | 2,5 % | 38 %; 5 %; 18 % | 50 |
| El que adivina | Como el medio | Como el medio | Como el medio, pero en el 35 % de las cuentas contesta al azar, la mitad de las veces en menos de 1,5 segundos | 35 |

**El trimestre.** Doce semanas, con una, dos o tres jornadas por semana y 15, 20 o 30 respuestas por jornada. En cada jornada el robot hace lo que haría un niño que busca sus estrellas: un turno, un pedido del tablón (desde la segunda jornada), otro turno en un lugar distinto y una ronda de obra, y vuelta a empezar hasta el timbre. Tres de cada cuatro veces entra donde le propone «Lo siguiente». La actividad abierta al sonar el timbre se termina.

**El punto de partida** es el del apartado 12.2 del concepto: un 3.º en el segundo trimestre con las 24 destrezas. Lo del primer trimestre (14 destrezas) ya se ha dado en clase, y las seis del segundo se explican una cada dos semanas. Hay un segundo punto de partida, «todo nuevo», para ver un primer trimestre.

**El entrenamiento en casa** son dos tandas de taller cada sábado. Sigue lo que dice el concepto: **lo de casa es otra partida**, así que el robot aprende pero esas respuestas no se escriben en la ficha de clase. Aparte se prueba qué pasaría si el taller escribiera en la misma ficha.

Cada fila es la media de 40 trimestres.

---

## 8. Resultados, comparados con el apartado 8 del concepto

Todo lo de este apartado está comprobado en el sentido de que sale de ejecutar la herramienta. **Nada de esto es un dato sobre niños.**

### 8.1 Lo que afirma el concepto y lo que sale

| El concepto dice | Sale en la simulación | Veredicto |
|---|---|---|
| «Cada destreza dominada pide unas 20 respuestas válidas y unas 5 de repaso» | La del ejemplo llega al oro con 25. De repaso piden mucho menos: una cuenta de confirmación y dos o tres repasos en el trimestre | Se sostiene; los repasos cuestan menos de lo previsto |
| Primer oro «hacia la cuarta jornada si las respuestas son 30» | Jornada 4 (rápido y medio); jornada 6 (lento) | **Se sostiene** para el alumno medio |
| Primer oro «hacia la séptima si son 15» | Jornada 6 (rápido y medio); jornada 9 el lento, y uno de cada cinco lentos no ve ninguno en el trimestre | **Se sostiene** para el medio; el lento va más tarde |
| «Entre cinco y diez destrezas con medalla de oro por trimestre» | Con una jornada semanal: 5,7 (medio) y 7,3 (rápido) **solo con 30 respuestas**. Con 20: 3,8 y 4,7. Con 15: 2,7 y 3,8. El lento: 1,2 con 15; 1,8 con 20; 3,1 con 30 | **No se sostiene** con 15 o 20 respuestas, ni para el alumno lento |
| «El oro será raro en la primera evaluación» | Al acabar la semana 6, con 20 respuestas, el alumno medio tiene 1,1 oros de media: la mitad tiene uno, uno de cada cinco no tiene ninguno | Se sostiene |
| «Unas diez principales con medalla; el resto se practican» | Con una jornada de 20 respuestas, el medio acaba con 11 de las 24 destrezas en «datos insuficientes» | **Las 24 no caben** en un trimestre con una jornada semanal |
| «Lo recomendable son dos jornadas cortas por semana» | Con dos jornadas de 20: 8,5 oros el medio y 4,7 el lento | **Se sostiene, y con fuerza** |

### 8.2 Una jornada por semana, sin entrenar en casa

| Robot | Respuestas por jornada | Respuestas por destreza en aprendizaje y semana | Primer oro (jornada) | Lo logran | Oros al final (media; entre qué valores cae el 80 %) | De lo que se explica ese trimestre | Se quedan en plata | Datos insuficientes (de 24) |
|---|---|---|---|---|---|---|---|---|
| Rápido | 15 | 3,6 | 6 | 100 % | 3,8 (3 a 5) | 0,7 | 1,3 | 11,4 |
| Rápido | 20 | 4,5 | 5 | 100 % | 4,7 (4 a 6) | 0,8 | 1,8 | 8,3 |
| Rápido | 30 | 6,2 | 4 | 100 % | 7,3 (6 a 9) | 1,3 | 1,4 | 5,6 |
| Medio | 15 | 3,9 | 6 | 98 % | 2,7 (2 a 4) | 0,3 | 1,6 | 14,1 |
| Medio | 20 | 4,9 | 5 | 100 % | 3,8 (3 a 5) | 0,4 | 1,4 | 10,9 |
| Medio | 30 | 6,6 | 4 | 100 % | 5,7 (5 a 7) | 0,3 | 1,7 | 8,1 |
| Lento | 15 | 3,8 | 9 | 80 % | 1,2 (0 a 2) | 0,0 | 2,1 | 16,3 |
| Lento | 20 | 5,0 | 7 | 95 % | 1,8 (1 a 3) | 0,0 | 2,0 | 14,6 |
| Lento | 30 | 7,2 | 6 | 100 % | 3,1 (2 a 4) | 0,1 | 1,8 | 12,0 |
| Con lagunas | 15 | 4,4 | 9 | 100 % | 1,4 (1 a 2) | 0,0 | 2,4 | 16,8 |
| Con lagunas | 20 | 5,5 | 7 | 100 % | 2,4 (1 a 4) | 0,0 | 2,0 | 15,4 |
| Con lagunas | 30 | 7,9 | 6 | 100 % | 4,0 (3 a 5) | 0,1 | 1,1 | 12,5 |
| El que adivina | 15 | 4,4 | 7 | 42 % | 0,5 (0 a 1) | 0,0 | 2,6 | 16,6 |
| El que adivina | 20 | 5,7 | 8 | 60 % | 0,8 (0 a 2) | 0,0 | 2,5 | 15,7 |
| El que adivina | 30 | 8,1 | 6 | 88 % | 1,8 (0 a 3) | 0,0 | 2,5 | 14,6 |

Lo que hay que leer en esta tabla:

1. **La dosis es de 4 a 7 respuestas por destreza y semana.** Con eso, un oro tarda entre cuatro y seis jornadas.
2. **Casi todos los oros son de lo ya dado.** De las seis destrezas que se explican ese trimestre, el alumno medio saca oro en media destreza. El juego, con una jornada semanal, consolida lo anterior; lo nuevo lo deja en bronce o plata.
3. **La mitad de las destrezas se quedan sin datos.** No es que no las sepan: es que no ha habido respuestas para preguntarlas. El estado «datos insuficientes» es imprescindible.
4. **El que adivina no gana oros que no sabe,** pero tampoco avanza: pierde un tercio de sus respuestas.
5. Los oros del alumno con lagunas incluyen los de 1.er ciclo, que son medallas de verdad.

### 8.3 Dos y tres jornadas por semana

| Robot | 2 × 15 | 2 × 20 | 2 × 30 | 3 × 20 | Datos insuficientes con 2 × 20 |
|---|---|---|---|---|---|
| Rápido | 8,1 | 9,8 | 10,9 | 10,9 | 2,7 |
| Medio | 6,4 | 8,5 | 10,5 | 10,9 | 6,0 |
| Lento | 3,4 | 4,7 | 7,5 | 7,5 | 9,7 |
| Con lagunas | 4,2 | 5,3 | 8,3 | 8,5 | 10,6 |
| El que adivina | 1,9 | 2,4 | 4,0 | 3,5 | 12,7 |

Oros al final del trimestre. El primer oro llega más o menos en la misma jornada que con una semanal (la quinta con 20 respuestas para el medio y el rápido), que ahora es la tercera semana.

- **Dos jornadas de 20 dan más del doble de oros que una de 20**, y más que una de 30. Repartir es mejor que alargar, también aquí, porque el oro pide días distintos.
- **La calle se acaba.** Con dos jornadas de 30 o tres de 20, el alumno medio y el rápido llegan a diez u once oros (las principales son diez) antes de terminar el trimestre, y entre un tercio y más de la mitad de lo que responden pasa a ser relleno cómodo. Es el aviso del apartado 6.2 del concepto, con cifra.

### 8.4 Con entrenamiento en casa

Dos tandas de taller cada sábado **en otra partida**: el niño aprende, pero la ficha de clase no ve esas respuestas.

| Robot (1 jornada semanal) | 15 respuestas: sin casa → con casa | 20 respuestas | 30 respuestas |
|---|---|---|---|
| Rápido | 3,8 → 3,6 | 4,7 → 5,0 | 7,3 → 7,6 |
| Medio | 2,7 → 3,0 | 3,8 → 4,4 | 5,7 → 6,5 |
| Lento | 1,2 → 2,7 | 1,8 → 3,3 | 3,1 → 4,4 |
| Con lagunas | 1,4 → 3,0 | 2,4 → 3,9 | 4,0 → 5,1 |
| El que adivina | 0,5 → 0,7 | 0,8 → 1,1 | 1,8 → 1,5 |

- A quien más le sirve es **al lento y al que tiene lagunas**: con 15 respuestas doblan sus oros, su primer oro se adelanta de la jornada 9 a la 6 o 7, y los oros falsos casi desaparecen (1 % o menos), porque llegan a clase sabiendo más. Al rápido no le cambia nada.
- **Si el taller escribiera en la misma ficha** (el mismo ordenador, o una partida que viaja), el alumno medio con una jornada de 20 pasaría de 3,8 oros a **6,0**, con el primero en la jornada 4. La ficha recibe 20 respuestas más por semana. Es el argumento más fuerte a favor de que lo entrenado cuente, y depende del guardado (apartado 11 del concepto).

### 8.5 Otro punto de partida: todo nuevo

Un primer trimestre: nada se ha dado antes y el maestro explica dos destrezas por semana.

| Robot | 1 × 15 | 1 × 20 | 1 × 30 | 2 × 20 |
|---|---|---|---|---|
| Rápido | 2,5 (1.er oro en la jornada 5) | 3,4 (5) | 5,4 (4) | 7,9 |
| Medio | 1,3 (8) | 2,1 (7) | 3,9 (5) | 5,5 |
| Lento | 0,8 (6; lo logra el 65 %) | 1,1 (5; el 80 %) | 1,9 (5) | 3,5 |

Cuando todo es nuevo salen **la mitad de oros**, y el acierto del alumno lento baja al 78-81 %. Aquí «entre cinco y diez» no se alcanza con una jornada semanal ni con 30 respuestas, salvo el alumno rápido.

### 8.6 Qué pasa si se cambian las reglas

Alumno medio, una jornada semanal de 20 respuestas. De referencia: 3,8 oros, primer oro en la jornada 5, acierto del 90 %.

| Cambio | Oros | Otros efectos |
|---|---|---|
| Confirmar el oro con dos cuentas | 3,3 | En el lento, la mitad de oros falsos |
| No exigir dos días distintos | 3,8 | Ninguno: con una jornada semanal, las 15 respuestas ya obligan a venir dos días. La regla protege sobre todo de los atracones de taller |
| Oro con 8 de las últimas 10 | 4,1 | — |
| Racha de 3 para subir | 3,9 | Acierto del 89 % |
| Racha de 6 para subir | 3,3 | Primer oro en la jornada 6 |
| Acierto buscado del 90 % | 3,2 | Acierto del 91 %; en el lento, del 88 % |
| **Cuatro** destrezas en aprendizaje | 3,8 | Mismos oros; más destrezas a medias |
| **Dos** destrezas en aprendizaje | 3,6 | Solo el 58 % de las respuestas son de aprendizaje (con tres, el 71 %) |
| Sin guardar un hueco para lo del trimestre | 4,3 | **Ningún** oro de lo nuevo (0,0 frente a 0,4) |
| El niño **nunca** sigue «Lo siguiente» | 2,7 | Solo el 54 % de las respuestas son de aprendizaje |
| El niño siempre sigue «Lo siguiente» | 4,0 | El 75 % |

Tres es un buen número: con dos se desaprovechan respuestas y con cuatro no hay más oros. Y «Lo siguiente» importa más que casi cualquier parámetro.

### 8.7 Qué depende del alumno inventado

| Si el alumno medio… | Oros (referencia: 3,8) |
|---|---|
| aprende la mitad de deprisa | 3,1 |
| aprende el doble de deprisa | 4,4 |
| olvida el triple | 3,6 |
| traía peor lo ya dado (58 % en vez de 73 %) | 3,2 |
| no recibe clase: el juego es lo único que enseña | 3,6 |
| empieza con todo nuevo | 2,1 |

Dicho claro:

- **No dependen del modelo:** las reglas (tres destrezas, un tercio, ninguna medalla baja), que ningún oro llega antes de la tercera jornada, y el orden de magnitud de la dosis (de 4 a 7 respuestas por destreza y semana), que sale solo de contar.
- **Dependen poco:** el número de oros del alumno medio. Cambiando a la mitad o al doble su velocidad de aprender se mueve entre 3,1 y 4,4. Lo que manda es la dosis, no el modelo.
- **Dependen mucho:** todo lo del alumno lento (cuánto tarda, cuántos oros falsos), el efecto de entrenar en casa, lo que pasa tras el verano y los porcentajes de acierto. Eso solo lo dirá el piloto.
- **No está en el modelo:** el cansancio, las ganas, el efecto de la pista y del ejemplo resuelto, que una destreza ayude a otra, ni las diferencias entre destrezas. Tampoco hay tiempo: las respuestas por jornada se fijan a mano.

---

## 9. Lo que no encaja del concepto y cómo se ha resuelto

Nada del concepto se ha cambiado. En estos puntos había que elegir, y se ha tomado la salida más prudente:

1. **«Entre cinco y diez oros por trimestre»** solo sale con 30 respuestas por jornada y alumnado medio o rápido. Se deja escrito lo que sale (apartado 8).
2. **Las 24 destrezas no caben** en un trimestre con una jornada semanal: la mitad acaba con datos insuficientes.
3. **Un tercio de repasos y «la confirmación es el primer cliente» chocan** si el timbre corta un turno que empezaba por una confirmación. El tope se comprueba al acabar cada actividad. Por lo mismo, el primer turno de cinco lleva un cliente habitual, no «uno o dos».
4. **«Las dos primeras jornadas de septiembre son de repaso»** choca con el tercio: en esas dos jornadas no rige.
5. **El tema del Aula y el tope de tres.** Si el cartel que elige el niño no es una de sus tres, se le sirve en ese turno del Aula como «tema», fuera del cupo, y tiene preferencia cuando haya hueco.
6. **Bronce, plata y diamante no tenían números.** Se han definido (apartado 3.4).
7. **«Fuera del taller».** Las respuestas del taller cuentan para las 15 y para las 9 de 10; los dos días y la confirmación tienen que ser del modo normal.
8. **«La cambia por un repaso pendiente»** no puede cumplirse las primeras semanas, cuando no hay nada en oro. Sale otra de sus destrezas en aprendizaje.
9. **El acierto no es 85 para todos:** 94 % el rápido, que no tiene nada más difícil que hacer, y 83-87 % el lento.

---

## 10. Preguntas para Pablo

1. **¿Una jornada o dos?** Con una de 20 respuestas, el alumno medio saca unos cuatro oros y el lento, dos. Con dos de 20, ocho y cinco. Es la decisión que más cambia lo que da el juego.
2. **¿Las 24 destrezas en un trimestre, o menos?** Con una jornada semanal, la mitad se quedará sin datos. ¿Prefieres doce bien trabajadas?
3. **El orden.** El motor coge las destrezas por el orden del mapa. ¿Lo revisas con tu libro delante?
4. **¿Guardamos un hueco para lo que estás dando?** Con el hueco: 3,8 oros y alguno de lo nuevo. Sin él: 4,3, todos de lo anterior. Está puesto que sí.
5. **¿La confirmación del oro con una cuenta o con dos?** Con dos, la mitad de oros dudosos en quien va justo y algo menos de medio oro menos por trimestre.
6. **¿Qué es para ti saberse una tabla?** Está puesto «la mitad de las respuestas en 6 segundos o menos, con teclado». Los tiempos de verdad saldrán del prototipo.
7. **Si el tema de la semana no es una de sus tres,** ¿te vale que salga solo en el turno del Aula?
8. **¿Podrían entrenar en el mismo ordenador fuera de la jornada?** Si el taller escribe en la misma ficha, los oros pasan de cuatro a seis.
9. **Cuando un niño falla lo del curso pasado,** el motor lo baja a los pasos previos, con medallas de 1.er ciclo a la vista en su libreta. ¿Te parece bien que se vean?

---

## Anexo para quien programe

- El motor es un módulo sin dependencias. No lee el reloj ni usa el azar: el día se le pasa como número entero. Las funciones modifican el perfil que reciben.
- Una jornada: `abrirJornada` → `componerTurno`, `componerRonda`, `componerPedido` o `componerCuentaDeGestion` → `registrarRespuesta` por cada cuenta → `cerrarActividad` → `cerrarJornada`. Los talleres: `talleresAbiertos`, `componerTanda`, `registrarRespuesta` con el modo «taller» y `cerrarTanda`.
- Cada cuenta compuesta lleva: destreza, escalón, variante, papel (aprendizaje, repaso, confirmación, cómodo, situar, tema, calentamiento, taller, otra cosa, mezcla, revancha), si va con apoyos, si el dibujo no debe dejar contar, el número de opciones, el modo y el lugar. La pantalla devuelve esa misma cuenta con el resultado, si hubo ayuda, los milisegundos y el día.
- `registrarRespuesta` devuelve si cuenta, cómo se paga y una lista de avisos para el resto del juego: medalla (con la estrella en el oro), criterios cumplidos, repaso superado o fallado, brillo perdido o recuperado, hueso superado, destreza situada o no situada, y precipitadas seguidas.
- Otras funciones: `apartarDestreza` y `puedeApartar`; `abrirDestreza` (el maestro); `ponerseAlDia`; `proponerLugares`; `componerRevancha`; `libreta`; `informe`; `misHuesos`; `tamanoDeTurno` y `tamanoDePedido`; `prepararMapa` y `adaptarMapaDelJuego`.
- El perfil lleva un número de versión. Qué parte se guarda, y dónde, espera a la comprobación de los ordenadores.
- No está hecho, porque es de otras secciones: reconocer los dos errores más frecuentes (el motor solo guarda el código que le pase el generador), pagar, y el pedido abierto.
