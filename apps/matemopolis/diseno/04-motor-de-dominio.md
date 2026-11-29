# Matemópolis · 04 · El motor de dominio y el modo Entrenamiento

**Resumen.** El motor de dominio (`dominio/motor.js`) cumple las reglas del concepto y ya lleva tres decisiones de Pablo del 29-11-2026: el **reto con tiempo** como tanda opcional de los talleres (solo con destrezas en plata o más, nunca en modo tranquilo y sin escribir nada en el dominio ni en la nota), el **taller recomendado a un alumno** como primera entrada de su puerta de los talleres (sin fecha ni «pendiente») y la **nota automática** por criterio y trimestre en la escala de Séneca, en la que lo apartado con «Esto aún no lo hemos dado» sigue contando; 86 pruebas automáticas pasan. Los turnos y pedidos cortos se deciden con los umbrales de `datos/economia.json` (40 segundos por cliente para el turno corto; 36 y 48 para el pedido de dos y de uno), sin otro juego de números en el motor. Con una jornada semanal de 20 respuestas y un día de revisión al final del 2.º trimestre de 3.º, los alumnos robot sacarían en el criterio 5.2 un 8 (rápido), un 5 (medio, y el 46 % de las veces suspende), un 2 (lento) y un 3 (con lagunas y el que adivina); la nota se aparta alrededor de un punto de lo que el robot sabe de verdad. Sin día de revisión, la nota del 5.2 solo existe para el 25 % de los alumnos medios. El concepto y el documento 06 proponen fórmulas distintas: el motor trae las dos (la del concepto por defecto), con revisión dan casi lo mismo, y elegir una es una pregunta para Pablo.

**Cómo leer este documento.** «Comprobado» quiere decir que se ha ejecutado en esta sesión: una prueba automática, la simulación o la traza del motor. «(supuesto)» quiere decir valor o regla de partida que no se ha medido con alumnado. **Todos los números de los parámetros son supuestos.** Las palabras son las del concepto: jornada, turno, ronda de obra, pedido del tablón, destreza, medalla, talleres de tarde.

**Las decisiones de Pablo del 29-11-2026** (están en `BITACORA.md` y mandan sobre el concepto). Las que tocan a esta sección:

| Decisión | Qué se hace aquí |
|---|---|
| **3. Una jornada semanal** es el caso de diseño | Todas las tablas que se citan primero son de una jornada semanal; la simulación se ha vuelto a pasar así (apartados 8.2 y 8.8) |
| **10. Nota automática,** de lo dominado y de los días de revisión, nunca del porcentaje | Función pura en el motor, con el formato de campos del documento 06 (apartado 4.8) y las notas de los robots (apartado 8.8) |
| **11. Taller recomendado a un alumno,** como cartel en su puerta, sin fecha ni «pendiente» y sin que nadie más lo vea | Primera entrada del selector de talleres de ese niño (apartado 4.2) |
| **13. Reto con tiempo,** voluntario y privado, solo con plata o más, fuera del dominio y de la nota, y nunca en modo tranquilo | Tanda opcional de los talleres, con sus cinco cierres (apartado 4.6) |
| **2. Un curso distinto cada año** | La nota funciona para 3.º y para 4.º; el mapa de ejemplo dice qué papel tiene en 4.º cada una de sus 24 destrezas (apartados 4.8 y 6). La selección de destrezas sigue simulada solo para 3.º |
| **1. Parejas según el día; 14. En casa, otra partida** | La puerta del reto y el cartel recomendado no salen en pareja; la partida de casa no tiene nota |

Los tamaños del turno y del pedido salen de los números de `datos/economia.json` (documento 01), que es el archivo que lee el juego: el motor los recibe con `parametrosDeLaEconomia` y una prueba vigila que sus valores de partida sean los mismos (apartado 3.7).

| Archivo | Qué es |
|---|---|
| `dominio/motor.js` | El motor: implementación de referencia, sin pantalla |
| `herramientas/simular-aprendizaje.js` | La simulación con alumnos robot, la traza de Vera y los experimentos de este documento |
| `pruebas/motor.test.js` | Las 86 pruebas de las reglas |
| `diseno/04-motor-de-dominio.md` | Este documento |

Para repetir lo comprobado, desde `apps/matemopolis/`: `node --test pruebas/motor.test.js` (un segundo); `node herramientas/simular-aprendizaje.js` (algo más de medio minuto; imprime todas las tablas de las que salen los números de este documento); `node herramientas/simular-aprendizaje.js --traza` (solo el ejemplo de Vera del apartado 2); y `node herramientas/simular-aprendizaje.js --notas --semillas 100` (solo las notas de los robots del apartado 8.8, dos segundos).

---

## 1. Qué hace el motor, en una página

El motor lleva una ficha por niño y por destreza. Con esa ficha hace cinco cosas:

1. **Apunta cada respuesta** y distingue cinco casos: acierto a la primera y sin ayuda («limpio»), acierto después de ver la consecuencia («corregido»), acierto con ayuda, fallo, y fallo dado en menos de segundo y medio («precipitado»). Solo el acierto limpio cuenta para las medallas y da chispas. El precipitado no cuenta ni paga.
2. **Elige el escalón** de cada destreza (hay tres: fácil, medio y el que marca el currículo) para que el niño acierte unas 85 de cada 100.
3. **Da las medallas**: bronce, plata, oro y diamante. La medalla no baja nunca; puede quedar «por sacarle brillo».
4. **Lleva el calendario de repasos**: a los 2, 7, 16, 35 y 70 días.
5. **Compone lo que le sale al niño**: los clientes de un turno, las cinco cuentas de una ronda de obra, los problemas de un pedido del tablón, una cuenta de gestión («Lo calculo yo»), las diez cuentas de una tanda de taller y las diez del reto con tiempo. Aquí es donde se cumplen «como mucho tres destrezas en aprendizaje» y «repasos como mucho un tercio».

Y, para el maestro, dos cosas más: **las puertas de los talleres** de cada niño, con el cartel del taller que le haya recomendado, y **la nota que propone el juego** por criterio y trimestre (apartado 4.8).

El mismo motor sirve al modo normal y a los talleres de tarde, y los dos escriben en la misma ficha. El reto con tiempo no escribe en ella.

Lo que el motor **no** hace: no fabrica las cuentas (eso son los generadores), no reparte ladrillos ni estrellas (eso es la economía; el motor solo dice si la respuesta se paga entera, a medias o nada, si da chispas y cuándo hay una estrella de oro o de mejora), no toca la pantalla y no guarda las notas que corrige el maestro (eso es la zona del maestro, documento 06).

---

## 2. Un ejemplo con una niña concreta

Vera es la alumna inventada del concepto. Aquí juega una jornada por semana y en cada una hace un turno en la Panadería, una ronda de obra y un turno en la Papelería: 15 respuestas. La clase es un 3.º en el segundo trimestre. Seguimos una sola destreza, **«Las tablas del 3, del 4 y del 6»**, que tiene dos variantes («3 bandejas de 6: ¿cuántos?» y la inversa, «18 molletes en bandejas de 6: ¿cuántas bandejas?») y es de respuesta ágil.

Lo que sigue es la salida real del motor (comprobado: `node herramientas/simular-aprendizaje.js --traza`). Las respuestas de Vera en las tablas las hemos elegido nosotros: tres fallos que corrige, uno en la jornada 1, otro en la 3 y otro en la 4; todo lo demás lo acierta. Lo que le sale, en qué escalón y qué medalla gana lo decide el motor.

| Jornada | Lo que le sale de las tablas | Lo que responde | Lo que hace el motor |
|---|---|---|---|
| 1 | 5 cuentas en el escalón 1: las tres primeras **con apoyos** (las bandejas se ven y se pueden contar) | 4 bien y 1 corregida | Al tercer acierto limpio: **bronce**. Desde ahí retira el dibujo que deja contar. Su hueso del día: las tablas |
| 2 | 3 en el escalón 1 y 2 en el escalón 2 | 5 bien | Con cuatro aciertos seguidos sube al **escalón 2**. Al acertar la primera gana la **estrella de mejora** (era su hueso) |
| 3 | 4 en el escalón 2, 2 en el 3 y otras 2 en el 2 | 7 bien y 1 corregida | Sube al escalón 3, falla una, y el motor la baja otra vez al 2. Gana la **plata** (le sale sin apoyos fuera del escalón más bajo) |
| 4 | 4 en el escalón 2 y 4 en el 3 | 7 bien y 1 corregida | Vuelve a subir al **escalón 3** |
| 5 | 4 en el escalón 3 | 4 bien | Lleva 30 respuestas válidas, 9 de las últimas 10 bien en el escalón alto, las dos variantes acertadas, dos días distintos y respuesta ágil: **cumple los criterios del oro**. Sigue siendo plata: falta el repaso posterior, que no puede ser antes de dos días |
| 6 | El **primer cliente** del turno de la Panadería es la confirmación | Bien | **Oro.** El motor avisa al resto del juego para la estrella y la placa del lugar. La destreza deja su hueco y entra otra: «Repartir en cajas» |
| 7 | Un cliente habitual trae el repaso de los 7 días | Bien | Repaso superado. El siguiente, a los 16 días |
| 8 y 9 | Nada de tablas | — | No toca repasar |
| 10 | El repaso de los 16 días (vencido desde el día 58, se hace el 63) | Bien | **Diamante.** El siguiente repaso, a los 35 días |

Tres cosas que se ven en el ejemplo:

- De la primera cuenta al oro pasan **seis jornadas** y 31 respuestas, con un 90 % de aciertos limpios. Con menos respuestas por jornada o con más fallos, se alarga.
- El oro **nunca llega el mismo día** en que le sale todo bien: hace falta volver otro día.
- El escalón se decide al componer cada turno. Por eso, en la jornada 3, la cuenta de escalón 3 que ya estaba en la cola sale aunque el fallo anterior la haya bajado al 2.

**El mismo motor con Dani,** el alumno inventado que tarda cerca de un minuto por cuenta:

- En cuanto el motor ha visto ocho clientes suyos con una mediana de 40 segundos o más, sus turnos pasan a ser **de tres clientes**; y desde 48 segundos, sus pedidos del tablón son **de un solo problema, dibujado** (de 36 a 48, de dos). Son los umbrales de `datos/economia.json`. En la simulación, el alumno lento (60 segundos por cliente) tiene turnos cortos en el 92 % de las jornadas, también en la repetición más baja, y el 98 % de sus pedidos son de un problema (comprobado). El maestro puede marcarlo desde el primer día en su ficha.
- Si al situarlo falla lo del curso anterior, el motor deja de darle por sabido lo de antes y **baja a los pasos previos**, también de 1.er ciclo, con su nombre y su medalla.
- Si una destreza le sale mal dos jornadas seguidas en el escalón más bajo, queda **atascada**: sale de sus lugares dos semanas, el motor trabaja sus pasos previos y el resguardo de salida lleva la línea «pide ayuda con…».
- Y tiene el botón **«Esto aún no lo hemos dado»** (apartado 3.8).

---

## 3. Las reglas, una a una

### 3.1 Qué guarda la ficha de cada destreza

En palabras: una estimación interna de lo que sabe (un número que el niño no ve nunca); el escalón en el que trabaja; cuántas respuestas válidas lleva; las últimas 8 respuestas sin apoyos y las últimas 10 en el escalón alto; los aciertos por variante; los días distintos en que ha acertado en el escalón alto; los tiempos de sus últimos aciertos; su medalla y si conserva el brillo; la fecha desde la que tiene un repaso vencido; si está apartada o atascada; el recuento de errores diagnosticados; y, para el informe del maestro, dónde ha respondido (modo normal, taller, en pareja) y cuántas veces ha pedido ayuda antes de intentarlo y después. Son unos 700 caracteres por destreza y unos 14 000 por niño al final de un trimestre (comprobado con un robot). No hay ningún dato personal.

### 3.2 Cómo se apunta cada respuesta

| Lo que pasa | ¿Se paga? | ¿Da chispas? | ¿Mueve la estimación? | ¿Cuenta para las medallas? |
|---|---|---|---|---|
| Acierta a la primera y sin ayuda («limpio») | Entera | **Sí** | Sube | **Sí, como acierto** |
| Falla, ve la consecuencia y corrige | A medias | No | Baja | Cuenta como respuesta, **no como acierto** |
| Acierta después de pedir «Ayuda» o «Enséñame uno» | Entera | No (la revancha las recupera) | Baja | Cuenta como respuesta, **no como acierto** |
| Falla y no llega a corregir | Nada | No | Baja | Cuenta como respuesta, no como acierto |
| Falla en menos de 1,5 segundos | Nada | No | No | **No cuenta para nada.** Aviso «léelo con calma» y la cuenta sigue en pantalla. A la tercera seguida, el motor avisa a la pantalla para que tarde en dejar responder |
| Pregunta de dos opciones sin su número | Sí | Sí | Sí, poco | **No cuenta** |
| Acierta con un dibujo que deja contar de uno en uno | Entera | Sí | Sube menos | Vale para el bronce; **no** para la plata ni para el oro |
| Cualquier respuesta del reto con tiempo | Nada | No | No | **No se apunta** (apartado 4.6) |

Comprobado con pruebas: lo corregido y lo acertado con ayuda no dan ni bronce aunque se repitan 30 veces; la respuesta precipitada deja la ficha exactamente igual; un acierto rápido sí cuenta, porque quien se sabe la tabla responde deprisa; solo el acierto limpio da chispas.

Pedir ayuda «no resta» en el sentido del concepto: se cobra entero y la revancha del final del turno permite recuperar las chispas. Lo que hace el motor es tomarlo como señal de que la cuenta era difícil.

### 3.3 El escalón: acertar unas 85 de cada 100

Cada destreza tiene tres escalones. El tercero es el que marca el currículo y es el único en el que se gana el oro.

- **Sube** un escalón con **cuatro aciertos limpios seguidos** en el que está (seis si la ficha está marcada con el 90 %).
- **Baja** un escalón con **dos fallos seguidos**, o con un fallo si la estimación dice que ahí acierta menos de 75 de cada 100.
- Por debajo lleva una estimación que sube un poco con cada acierto y baja más con cada fallo (la fórmula es la de las puntuaciones de ajedrez adaptada a alumnos y cuentas, la que recomienda el documento de ciencia del aprendizaje). Sirve para decidir la bajada, para ordenar «mis huesos» y para tener en cuenta las preguntas con opciones, donde se puede acertar por azar.
- Una destreza nueva empieza en el escalón 1. Una **de un trimestre ya pasado** empieza probando el escalón alto: si falla, baja enseguida.
- Los **apoyos** (el dibujo que deja contar) duran hasta el bronce y vuelven dos cuentas después de dos fallos seguidos. Con «apoyos que tardan más en retirarse» en la ficha, duran hasta seis aciertos limpios.

**Por qué no basta la fórmula sola** (comprobado, 300 repeticiones): a un niño que acierta 95 de cada 100 en todos los escalones, la estimación sola tarda de media 27 respuestas en subirlo del escalón 1 al 2 y 99 más en subirlo al 3. Con cinco respuestas por destreza y semana, eso es más de un trimestre. Con la racha de cuatro, llega al 3 en unas 10 respuestas (4,6 + 5,5).

**Lo que sale en la simulación** (comprobado; el alumno es inventado): el acierto a la primera, contando todas las cuentas, es del **94-95 % en el alumno rápido, 90-93 % en el medio y 82-88 % en el lento y en el que tiene lagunas**. No es 85 para todos. El rápido se queda arriba porque no hay nada más difícil que el techo del currículo; el lento queda cerca de 85 porque en el escalón alto, el de las medallas, aguanta con un 77 %.

| Robot (1 jornada semanal de 20 respuestas) | Aprendizaje | Repaso | Relleno cómodo | Situar | Escalón 1 | Escalón 2 | Escalón 3 |
|---|---|---|---|---|---|---|---|
| Rápido | 95 % | 96 % | 97 % | 89 % | 94 % | 95 % | 94 % |
| Medio | 90 % | 94 % | 95 % | 79 % | 92 % | 91 % | 90 % |
| Lento | 84 % | 91 % | 93 % | 62 % | 86 % | 87 % | 77 % |
| Con lagunas de 1.er ciclo | 85 % | 88 % | 92 % | 28 % | 90 % | 86 % | 78 % |
| El que adivina | 76 % | 71 % | 76 % | 66 % | 77 % | 76 % | 73 % |

Acierto a la primera por tipo de cuenta y, en las de aprendizaje, por escalón.

**El ajuste que se ha hecho, y el que no.** El alumno medio acierta 90 de cada 100: el motor podría apretarle más. Se ha probado (comprobado, sensibilidad de la simulación): con una racha de tres para subir, o bajando de escalón más tarde, el medio gana entre 0,1 y 0,3 oros por trimestre, pero el alumno lento (dos jornadas de 20) baja del 84 % al 81-82 % de acierto en aprendizaje y sus oros falsos pasan del 5 % al 9 %. Se han dejado **cuatro aciertos para subir y el 75 % para bajar**: el que manda es el alumno lento, no el medio.

### 3.4 Las medallas, con su definición completa

| Medalla | Qué hace falta | Dónde se puede ganar |
|---|---|---|
| **Bronce** | 3 aciertos limpios (con apoyos vale) | Modo normal y talleres |
| **Plata** | 8 respuestas válidas y 6 de las últimas 8 bien, sin apoyos y **fuera del escalón más bajo** | Modo normal y talleres. Si es en un taller, llega un vecino de visita |
| **Oro** | Todo lo de la lista de abajo y, después, un repaso superado | Solo en el modo normal |
| **Diamante** | Superar los repasos de los 2, los 7 y los 16 días: como poco 25 días después de cumplir los criterios | Solo en el modo normal |

**El oro, punto por punto.** Es la definición del apartado 8 del concepto; cada punto tiene su prueba (comprobado).

1. Tener ya la plata.
2. Al menos **15 respuestas válidas** en la destreza.
3. **9 de las últimas 10** en el **escalón alto**, bien a la primera, sin ayuda y sin dibujo que deje contar.
4. **Lo hecho en un escalón más bajo no entra en esa cuenta.** Si ese escalón es, en realidad, el escalón alto de una destreza anterior (en el mapa de ejemplo: el escalón 1 de «sumar y restar de cabeza», que es 56 + 3, es el de «sumar y restar sin llevadas»), lo que se responde ahí **cuenta también para la anterior**, con su propia medalla. Solo si el niño ya la estaba trabajando; si se suponía sabida, no se le abre ficha, para no quitarle esa suposición.
5. Al menos **un acierto en cada variante**, incluido el sentido inverso. Quien sabe 7 × 8 y nunca ha respondido «¿56 entre 7?» no tiene oro. El selector se encarga de pedir la variante que falta.
6. **Desde plata, el dibujo enseña la situación pero no deja contar** la respuesta de uno en uno: el selector lo marca en cada cuenta y la pantalla lo cumple.
7. Aciertos en el escalón alto en **dos días distintos, en el modo normal** (los talleres no cuentan como día).
8. Solo en tablas y cálculo mental: **respuesta ágil**, que es una mediana de 6 segundos o menos en los aciertos. El tiempo se registra en silencio y no se enseña. En «modo tranquilo» se cambia por tres días distintos.
9. Con todo lo anterior la destreza queda **pendiente de confirmar** y sigue siendo plata. A partir de dos días después, el motor pone **la confirmación como primer cliente** del turno siguiente en un lugar donde encaje (o en la ronda de obra, si es cálculo sin tienda). Si la acierta limpia: oro. Si no, vuelve a aprendizaje con su plata.

**La medalla no se quita** (comprobado: 40 fallos seguidos después del oro no la bajan). Con **dos repasos fallados seguidos**, o **después del verano**, queda «por sacarle brillo» hasta que supere un repaso. «Mi libreta» sigue enseñando el oro, con esa marca; el informe del maestro dice «por sacarle brillo». Si el brillo se perdió fallando repasos, la destreza vuelve a ser candidata a uno de los tres huecos.

**Las destrezas de práctica** no llevan medalla. Ocupan un hueco hasta que al niño le salen 6 de 8 en su escalón alto, o hasta 20 respuestas, lo que llegue antes; después pasan a relleno.

**Las de 1.er ciclo** llevan medalla de verdad, pero solo entran en los huecos de quien las necesita.

**Cuántos oros son falsos** (comprobado en la simulación, 300 trimestres por fila; «falso» es un oro ganado cuando el robot acertaba de verdad menos de 80 de cada 100 en el escalón alto):

| Robot | Jornadas × respuestas | Confirmación | Oros por trimestre | Oros falsos | Saber real al ganar el oro (mediana; el 10 % más flojo) |
|---|---|---|---|---|---|
| Medio | 1 × 20 | 1 cuenta | 3,9 | 0,1 % | 94 %; 91 % |
| Lento | 1 × 20 | 1 cuenta | 1,9 | 4,1 % | 92 %; 85 % |
| Lento | 1 × 20 | 2 cuentas | 1,8 | 2,8 % | 92 %; 87 % |
| Lento | 2 × 20 | 1 cuenta | 5,0 | 5,1 % | 92 %; 84 % |
| Lento | 2 × 20 | 2 cuentas | 4,8 | 3,1 % | 92 %; 85 % |
| Con lagunas | 2 × 20 | 1 cuenta | 5,6 | 2,5 % | 93 %; 87 % |
| Con lagunas | 2 × 20 | 2 cuentas | 5,4 | 1,3 % | 93 %; 88 % |
| El que adivina | 3 × 20 | 1 cuenta | 3,7 | 0 % | 95 %; 94 % |

El oro certifica lo que dice: quien lo gana acierta de verdad más de 90 de cada 100 en la mediana. Los falsos aparecen en el alumno lento y son casi todos «casi oros» (entre 70 y 80 de cada 100; por debajo de 70, un 0,5 % de sus oros con una jornada de 20). Confirmar con dos cuentas en vez de una los baja entre un tercio y la mitad y cuesta entre una y cinco décimas de oro por trimestre. Se ha dejado **una cuenta**, que es lo que dice el concepto («el primer cliente del turno siguiente»); es una pregunta para Pablo.

### 3.5 Los repasos

- Calendario: **2, 7, 16, 35 y 70 días**, y después cada 70. Se cuenta como «vencido desde»: si el niño tarda en volver, el repaso espera, y el siguiente intervalo empieza el día en que se hace.
- El de los 2 días es la confirmación del oro. Un repaso es **una sola cuenta**, en el escalón alto y sin apoyos.
- En una tienda llega con un **cliente habitual**. Los repasos de cálculo que no caben en ninguna tienda van a la ronda de obra o al Aula. Los de problemas, al tablón.
- Si lo falla: se le vuelve a preguntar a los dos días y el intervalo retrocede un paso. Al segundo fallo seguido, la medalla queda por sacarle brillo.
- **Como mucho un tercio.** Al componer cada turno, ronda o pedido, los repasos de la jornada no pasan de un tercio de las respuestas. En la práctica: uno en el primer turno de cinco y hasta dos por actividad después. Comprobado: en 3 600 trimestres simulados, la jornada con más repasos tuvo un 33 %.
- Un trimestre normal tiene pocos repasos: entre el 1 % y el 6 % de las respuestas. El tope solo aprieta a la vuelta del verano.

### 3.6 El selector: qué le sale al niño

**Las tres destrezas en aprendizaje.** Se eligen al abrir la jornada y **no cambian hasta el timbre**. Si una termina a media jornada, su hueco se queda vacío ese día (comprobado). Orden de preferencia:

1. Las que ya estaban en aprendizaje: no se cambia a medias.
2. Las lagunas: lo de 1.er ciclo que se suponía sabido y no lo estaba, las medallas que han perdido el brillo fallando repasos y los pasos previos de una destreza atascada.
3. Lo que trae bronce o plata de los talleres, y el tema que eligió en un cartel del Aula.
4. Las demás destrezas abiertas por el plan, **por el orden del mapa**. Si a una le falta un paso previo, entra el paso previo.

Con cuatro condiciones (supuesto; la simulación dice cuánto cuesta cada una, apartado 8.6):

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

| Robot | Aprendizaje (las tres) | Repasos | Relleno cómodo | Situar | Acierto a la primera (todas) |
|---|---|---|---|---|---|
| Rápido | 65 % | 5 % | 15 % | 15 % | 94 % |
| Medio | 70 % | 4 % | 15 % | 11 % | 90 % |
| Lento | 72 % | 2 % | 21 % | 5 % | 85 % |
| Con lagunas | 81 % | 3 % | 14 % | 3 % | 84 % |
| El que adivina | 82 % | 1 % | 11 % | 6 % | 75 % |

Entre dos tercios y cuatro quintos de lo que responde el niño son sus tres destrezas. Eso depende de que entre donde le propone «Lo siguiente»: si entra siempre donde le apetece, baja al 55 % y pierde algo más de un oro por trimestre (apartado 8.6).

### 3.7 Quien va despacio

Todo sale de una sola medida: la **mediana de segundos por cliente** de sus últimos 20 clientes de turno (sin contar tablas ni cálculo mental, que son rápidos por naturaleza; tampoco los problemas del tablón).

- **Turno corto (tres clientes):** lo marca el maestro en la ficha o lo decide el motor cuando esa mediana llega a 40 segundos, con al menos ocho clientes medidos. Vuelve al turno normal cuando baja a 30 segundos.
- **Pedido corto:** con la misma medida, tres problemas por debajo de 36 segundos por cliente; dos, de 36 a 48; uno solo y dibujado, desde 48 o si el maestro lo marca. Mientras no haya ocho medidas, tres problemas, o dos si el maestro le ha marcado turnos cortos.
- **De dónde salen los números.** Los tres umbrales de entrada son los de `datos/economia.json` (`turnos.corto_desde_seg_por_cuenta`, `pedidos.dos_desde_seg_por_cuenta` y `pedidos.uno_desde_seg_por_cuenta`), que es el archivo que lee el juego y el que usa el documento 01 para medir la paga. El motor no tiene otros: el juego se los pasa con `parametrosDeLaEconomia(economia)` al preparar el mapa, y una prueba comprueba que los valores de partida del motor son esos mismos (comprobado). La vuelta a los 30 segundos es solo del motor, porque `economia.json` no dice cuándo se vuelve al turno normal: tiene que pasar a ese archivo (documento 01). El tercer tamaño, el turno de dos clientes que `economia.json` tiene apagado (`muy_corto_desde_seg_por_cuenta`), no está en el motor: la misma prueba avisa si se enciende.
- El motor solo dice el tamaño. Que el turno corto valga lo mismo es cosa de la economía (documento 01).

En la simulación (comprobado; 40 trimestres por robot):

| Robot | Segundos por cliente | Jornadas con turno corto: 1 × 20 (2 × 20) | Pedidos de tres, dos y un problema (1 × 20) |
|---|---|---|---|
| Rápido | 20 | 0 % (0 %) | 100 %, 0 %, 0 % |
| Medio | 35 | 27 % (33 %) | 64 %, 36 %, 0 % |
| Lento | 60 | 92 % (96 %) | 0 %, 2 %, 98 % |
| Con lagunas de 1.er ciclo | 50 | 92 % (96 %) | 0 %, 33 %, 67 % |
| El que adivina | 35 | 6 % (7 %) | 90 %, 10 %, 0 % |

**El alumno medio también tiene turnos cortos algunos días.** Tarda 35 segundos de media, y algunos días su mediana llega a 40 por azar; como para volver tiene que bajar a 30, se queda en turno corto un tiempo. Con el mismo robot, 30 trimestres por fila (comprobado): con la vuelta en 30 segundos, turnos cortos en el 27 % de sus jornadas; con la vuelta en 35, el 19 %; sin margen (vuelve en cuanto baja de 40), el 12 %. Al lento y al que tiene lagunas casi no les cambia (91-92 %). El turno corto paga la misma caja, así que no le quita ladrillos; qué vuelta se usa es una pregunta para el documento 01 y para Pablo (apartado 10).

### 3.8 «Esto aún no lo hemos dado»

- El botón existe en las destrezas que el niño **no tiene en plata**. Primero abre el ejemplo resuelto (eso lo hace la pantalla). Si aun así se pulsa, el motor **aparta** la destreza.
- Apartar: la destreza sale de sus lugares **14 días** o hasta que el maestro la abra; sigue disponible en los talleres; y queda anotada para el resguardo («he apartado…»).
- **Tres usos por jornada** como mucho.
- La cuenta que la sustituye es **un repaso que el niño tenía pendiente**, en el escalón alto. Si no cabe en el tercio de repasos, sale igual pero como «repaso adelantado»: es la misma cuenta y no mueve el calendario. Si aún no tiene ninguna destreza en oro (las primeras semanas), sale otra de sus destrezas en aprendizaje, en su escalón; nunca una más fácil.
- El hueco de la destreza apartada no se rellena hasta la jornada siguiente.
- **Apartar no saca nada de la nota.** La destreza apartada entra en la nota del trimestre con su estado real y con sus ejercicios del día de revisión, y la pantalla del maestro lo avisa (apartado 4.8).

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

En la simulación (comprobado; un trimestre de dos jornadas semanales de 20 respuestas, 80 días sin jugar y cuatro jornadas):

| Robot | Oros en junio | Por sacarles brillo al volver | Con brillo tras 2 jornadas | Tras 4 | Repasos en la 1.ª jornada | En la 3.ª |
|---|---|---|---|---|---|---|
| Rápido | 9,9 | 9,9 | 8,9 | 9,0 | 44 % | 0 % |
| Medio | 8,2 | 8,2 | 7,7 | 8,1 | 38 % | 1 % |
| Lento | 4,8 | 4,8 | 4,7 | 5,1 | 24 % | 1 % |

Dos jornadas bastan para repasar casi todo, porque cada medalla pide una sola cuenta. Ni siquiera llenan media jornada: «jornadas de repaso» quiere decir repasos y seguir con lo empezado, no veinte repasos seguidos. Que casi todas recuperen el brillo depende del olvido que se le ha puesto al robot, que es suave con lo bien aprendido: no es un dato sobre el verano de verdad.

### 3.11 Lo que ve el niño y lo que ve el maestro

- **Mi libreta** (el motor da la lista): solo las destrezas con medalla, por lugar, con la marca de «por sacarle brillo» y la del vecino de visita. Sin porcentajes, sin tiempos y sin casillas vacías. Las de práctica no salen.
- **El timbre** (el motor da los datos): cuántas cuentas, cuántas a la primera y cuántas corregidas; las medallas del día; **un solo hueso**, que es la destreza con más respuestas no limpias; los temas del Aula elegidos; y las líneas del **resguardo de salida**: «mi hueso de hoy» y, si lo hay, «pide ayuda con…» o «he apartado…». Si en toda la jornada no ha habido ninguna cuenta, el resguardo lo dice: «Hoy no he hecho cuentas».
- **La estrella de mejora:** el motor recuerda el hueso y avisa la primera vez que el niño acierta limpia una cuenta de esa destreza en la jornada siguiente.
- **El informe del maestro** usa el estado real. Los estados: sin empezar; **datos insuficientes** (menos de 10 respuestas válidas); parece sabida de antes (acertó las tres de situar); aprendiendo; le sale sin apoyos; pendiente de confirmar; dominada; dominada semanas después; por sacarle brillo; atascada; apartada; y, en las de práctica, «le sale» o «practicada sin soltura». Además, por destreza: los dos errores que más repite, cuántas respuestas fueron en el modo normal, en el taller, en pareja o por equivalencia, cuántas veces pidió ayuda sin intentarlo y cuántas después de intentarlo, y cuántas veces eligió esa destreza en un cartel del Aula. Son los datos que pide el documento 06.
- **La nota del trimestre** (decisión 10) sale de estos mismos estados y de los días de revisión: apartado 4.8. El niño no la ve nunca.

---

## 4. El modo Entrenamiento: los talleres de tarde

Lo que dice el apartado 5 del concepto, convertido en reglas del motor, con dos añadidos que salen de las respuestas de Pablo: el taller recomendado a un alumno concreto y el reto con tiempo.

### 4.1 Cuándo

Siempre: dentro de la jornada, fuera de ella y con el barrio dormido. El motor no necesita jornada abierta para componer una tanda. El juego lo ofrece, sin insistir, tras dos fallos seguidos, mientras dura una obra larga y en el resumen del timbre (eso es de la pantalla).

### 4.2 Qué se elige (una de cinco cosas)

| Elección | Qué compone el motor |
|---|---|
| Una destreza concreta («la tabla del 7», «solo dar la vuelta») | Las seis cuentas centrales son de esa destreza |
| Un lugar («lo de la panadería») | Hasta tres destrezas de ese lugar: primero las que están en aprendizaje, después las más trabajadas sin oro |
| «Mis huesos» | Las tres que peor lleva de entre las que ha trabajado y no domina, dos cuentas de cada una |
| Repaso mezclado de lo dominado | Diez cuentas alternadas de lo que tiene en plata o más. Si aún no tiene nada, el taller dice que no hay nada que mezclar |
| El taller recomendado | Como «una destreza concreta». Hay dos carteles posibles: el que el maestro pone **a la clase** en el montaje y el que pone **a este niño** en su ficha (decisión 11). Los dos están abiertos aunque falten pasos previos, porque los ha abierto el maestro, y **ninguno lleva fecha ni marca de «pendiente» o de «hecho»** (comprobado con una prueba) |

Además de esas cinco, para quien tiene alguna destreza en plata y no está en modo tranquilo, la puerta del **reto con tiempo** (apartado 4.6).

**El taller recomendado a un alumno, como entrada del selector** (decisión 11). El motor da la lista de puertas de los talleres de cada niño (`puertasDeLosTalleres`), en el orden en que se enseñan: primero los carteles, después las cinco elecciones y, al final, el reto. Las reglas, todas con su prueba (comprobado):

- **Lo pone y lo quita el maestro** desde la hoja de ajustes de la ficha (`recomendarTaller`). Solo se guarda qué destreza es: ni fecha, ni quién lo puso, ni si se ha hecho.
- **Es la primera entrada de su puerta** y lleva solo el tipo, «a ti», la destreza y su nombre. Ninguna pantalla que lea el motor (la puerta, el informe, la libreta o la nota) contiene «fecha», «pendiente», «hecho» ni «plazo», y **el informe no dice si el niño entró en lo recomendado**.
- **Nadie más lo ve.** Va en la ficha de ese niño. En el modo de parejas no se enseña, porque los dos miran la misma pantalla (documento 06, apartado 10.3); el cartel de la clase, sí.
- **Deja de verse cuando la destreza llega a plata** (documento 06, apartado 3.5). El ajuste sigue puesto hasta que el maestro lo quite, así que si la medalla pierde brillo el cartel no vuelve solo: vuelve si el maestro lo pone otra vez.
- **No cambia nada del modo normal.** Comprobado con dos fichas iguales, una con cartel y otra sin él, durante cuatro jornadas: el motor elige las mismas tres destrezas y compone los mismos turnos. Lo que sí pasa, como con cualquier taller, es que si el niño entra y saca bronce o plata, esa destreza tiene preferencia para entrar entre sus tres cuando haya hueco (apartado 3.6).

### 4.3 Qué está abierto

Las destrezas cuyos pasos previos el niño ya tiene. Lo de 1.er ciclo y lo de trimestres pasados se supone sabido mientras no se demuestre lo contrario; lo del mismo trimestre tiene que tenerlo ya en plata o darlo por sabido el motor. Las demás se ven como «todavía no», con la lista de lo que falta, salvo que el maestro las abra o las recomiende (comprobado: un 3.º en septiembre ve «todavía no» en repartir con resto). Lo que el niño ha apartado con «Esto aún no lo hemos dado» sigue abierto aquí.

### 4.4 Cómo es una tanda

Diez cuentas, sin reloj y con la pantalla limpia:

1. **Dos de calentamiento:** la misma destreza un escalón por debajo; si está en el primero, con apoyos.
2. **Seis a su nivel:** en el escalón en el que está. Con apoyos solo si aún no tiene bronce.
3. **Dos finales de otra cosa:** algo que ya sabe, mejor si es un paso previo o del mismo lugar, a nivel cómodo. Si todavía no sabe nada más, son dos cuentas más de lo mismo.

Si la destreza es nueva para el niño, el motor avisa de que la tanda **empieza con un ejemplo resuelto**.

**Los problemas** no se entrenan por operación: eso se resuelve en el mapa de destrezas, donde las de problemas van por tipo de situación y con «¿Qué operación es?». Dentro de una tanda de problemas, el motor va rotando las variantes (juntar, quitar, comparar), así que el bloque no delata la operación.

### 4.5 Qué da y qué no da

**El mismo día.**

- Avance real: es la misma ficha. Las respuestas del taller cuentan para las 15 del oro y para las 9 de 10.
- **Bronce y plata.** Si la plata llega en un taller, queda marcado que hay un **vecino de visita**.
- Una ventana encendida por tanda terminada y la **marca personal** de esa destreza («tu mejor tanda: 9 de 10»), privada y sin reloj.

**Después.** El vecino se queda cuando la destreza llega a oro. Para eso hacen falta dos cosas fuera del taller: aciertos en el escalón alto en **dos días distintos del modo normal** y la **confirmación**. El motor lo facilita: lo entrenado en un taller tiene preferencia para entrar entre las tres destrezas en cuanto haya hueco.

**Qué no da.** Ni ladrillos, ni chispas, ni estrellas: el cierre de la tanda devuelve cero de las dos primeras, y el motor no avisa de oro ni de diamante dentro de un taller. Los repasos del calendario tampoco se hacen ni se fallan aquí (comprobado: 60 aciertos en cuatro días de taller dejan la destreza en plata, y una «confirmación» respondida en el taller no confirma nada).

### 4.6 El reto con tiempo (decisión 13 de Pablo)

Pablo quiere un reto con tiempo, voluntario y privado, sobre lo que ya se sabe. Es una **tanda opcional de los talleres** y la única tarea del juego con un reloj a la vista. Va con los cinco cierres del concepto (apartado 5), cada uno con su prueba (comprobado):

| Cierre | Cómo lo cumple el motor |
|---|---|
| **1. Voluntario** | Es una puerta más de los talleres (`puertasDeLosTalleres`). El motor nunca lo propone: no sale en «Lo siguiente», ni en el resumen del timbre ni en el resguardo, ni tras un fallo. El montaje puede apagarlo en un ordenador (documento 06, apartado 3.2) |
| **2. Solo sobre lo que ya se sabe** | Solo se pueden elegir destrezas con medalla que el niño tiene **en plata o más**. Las demás no salen en la lista. Tampoco las de problemas escritos (las del tablón), aunque estén en plata: leer deprisa no puede ser la barrera (concepto, apartado 4.1, regla 8). Esto último es una salida prudente de esta sección |
| **3. Contra uno mismo** | Una tanda de **diez cuentas de esa destreza**, en su escalón alto, sin apoyos y con el dibujo que no deja contar; las variantes van rotando. El reloj cuenta hacia arriba (lo pone la pantalla). La marca es **el mejor tiempo con al menos 9 de 10 bien**, de esa destreza: «tu mejor marca en la tabla del 4: 10 de 10 en 1 min 12 s». Con 8 bien no hay marca, por rápido que sea. Se guarda aparte del perfil de aprendizaje (`perfil.retos`) y no sale en el informe, ni en la nota, ni en «Mi libreta», ni en ninguna pantalla que vea otro. En pareja, la puerta no se enseña |
| **4. No cuenta para nada** | Sus respuestas no se apuntan: ni medallas, ni repasos, ni escalón, ni ritmo, ni jornada, ni nota. Comprobado con un niño que tiene un oro y un repaso a punto de vencer: diez respuestas del reto (fallos, fallos precipitados, corregidas, aciertos con ayuda) dejan el perfil, el informe y la nota exactamente iguales. Basta con que la cuenta diga «reto», aunque la pantalla se equivoque de modo. Cerrar el reto da cero ladrillos, chispas, estrellas y vecinos |
| **5. No existe en modo tranquilo** | Ni la puerta, ni la lista, ni la tanda, ni la marca. Si el maestro quita el modo tranquilo, la puerta aparece |

Por qué no escribe en el perfil: un reto mete prisa, y lo respondido con prisa no dice nada fiable de lo que se sabe. Si contara, una tanda con prisa podría estropear un oro bien ganado, y la regla de la nota («nunca del tiempo») se rompería por la puerta de atrás.

Qué ha cambiado respecto a la versión anterior de este apartado, que se escribió antes de la decisión 13: antes el reto era de **un minuto con treinta cuentas mezcladas** y solo de tablas y cálculo mental con oro (o con 9 de las últimas 10); ahora es lo que dice el concepto: **diez cuentas de una destreza elegida**, cualquiera con medalla en plata o más, y la marca es un tiempo, no un recuento. El campo del perfil pasa de `reto` (una marca) a `retos` (una por destreza): el documento 08 tiene que cambiar ese nombre.

### 4.7 Qué aporta entrenar, en números

Ver el apartado 8.4.

### 4.8 La nota que propone el juego (decisión 10 de Pablo)

Pablo quiere una nota automática. El motor la calcula con una **función pura**: recibe la ficha del niño, el mapa de destrezas y los días de revisión del trimestre, y devuelve una propuesta por criterio. No escribe nada en el perfil, no aprende de la corrección del maestro y no guarda la nota: la zona del maestro la calcula cada vez que se abre (documento 06, apartado 3.12). Hay dos maneras de llamarla, que hacen lo mismo: `proponerNotas(perfil, mapa, opciones)` y `notaDelTrimestre({ perfil, mapaMotor, … })`, que es la firma que pide el anexo del documento 06.

**Lo común a las dos reglas** (las dos tienen pruebas; comprobado):

- **Nunca sale del porcentaje de aciertos.** Comprobado con dos niños con las mismas medallas, uno de ellos con veinte respuestas corregidas más y en pareja: la misma nota. Y quien solo ha llegado a bronce saca menos que quien tiene oro.
- **La escala de Séneca:** de 1 a 4, IN; 5, SU; 6, BI; 7 y 8, NT; 9 y 10, SB. Se redondea al entero, el medio hacia arriba (6,5 da 7), y nunca baja de 1 ni pasa de 10. Al lado va el grado en palabras del documento 06 («todavía no», «con apoyo», «lo hace», «lo hace con soltura»).
- **Por criterio y por trimestre,** con los 16 criterios de 3.º y los 17 de 4.º (los de la Orden de 30 de mayo de 2023, copiados del repositorio de normativa).
- **Sin nota, con su motivo:** datos insuficientes; sin contenido en esta versión (2.1, 3.1, 3.2 y 4.1 con la primera calle); no lo puntúa el juego (6.2, 7.1, 7.2, 8.1 y 8.2); u ordenador que no es del centro. Nunca un cero.
- **Lo que no cuenta nunca:** lo de casa (es otra partida: con `delCentro: false`, o en una ficha marcada como partida de casa, no hay nota); el reto con tiempo (no escribe en el perfil); lo corregido o resuelto con ayuda (no mueve la medalla); lo de 1.er ciclo (cuatro diamantes de 1.er ciclo no mueven la nota, comprobado); lo de un trimestre posterior, aunque se haya entrenado en un taller; y en 4.º, lo de 3.º que solo es escalón previo (un diamante en las tablas del 2, 5 y 10 no cuenta para un 4.º, comprobado).
- **Lo apartado sí cuenta.** Una destreza apartada con «Esto aún no lo hemos dado» entra con su estado real, como cualquier otra, y sus ejercicios del día de revisión cuentan siempre. Si tiene menos de diez respuestas no tiene puntos, igual que cualquier otra destreza con pocos datos: no es un suspenso. Si quedara fuera, apartar lo que peor se lleva subiría la nota: Búho 12, el alumno del documento 06, pasaría en el 5.2 de 51,7 ÷ 10 = 5,17 (SU) a 41,7 ÷ 7 = 5,96 (BI) apartando «repartir en cajas», y su 1 de 3 en la revisión dejaría de contar. Comprobado con una prueba: con Búho 12, apartar no cambia la nota en ninguna de las dos reglas.
- **El maestro decide.** `corregirNota` guarda su nota al lado de la propuesta, que no se toca; puede poner otra del 1 al 10, «sin nota», o una nota donde el juego no la propone. `notaParaSeneca` dice cuál se copia: la suya si la ha cambiado; si no, la del juego.
- **Avisos** que enseña la pantalla: «sin día de revisión», «solo del día de revisión», «revisión con menos de cinco ejercicios», «mucho en pareja» (más de la mitad de las respuestas que la sostienen), «con destrezas apartadas» (alguna destreza del criterio está apartada ese día: el maestro decide si la nota vale) y «trabaja sobre todo 1.er ciclo».

**Las dos reglas.** El concepto (apartado 9, punto 3) y el documento 06 (apartado 7.2) no dicen lo mismo. Las dos cumplen la decisión de Pablo; se diferencian en cinco cosas:

| | Regla del concepto (por defecto) | Regla del documento 06 |
|---|---|---|
| Puntos de cada destreza | Por su medalla en su estado real: todavía sin bronce 2, bronce 4, plata 6, oro 8, diamante 10. La que está «por sacarle brillo» vale como la anterior | Por su estado y su escalón, del 2 al 10: aprendiendo en el escalón 1, 2 o 3 vale 3, 4 o 5; plata, 6 o 7; pendiente de confirmar, 8; oro, 9; diamante, 10 |
| Pesos | Principal del trimestre, 2; de un trimestre anterior, 1. Las de práctica no suman puntos | 3, 2 y 1 (la de práctica, 1) |
| Día de revisión | Aparte: aciertos por 10 entre ejercicios del criterio, si hay al menos cinco, y mitad y mitad con lo dominado | Dentro de cada destreza: 60 % juego y 40 % revisión |
| Cuándo hay nota | Al menos dos destrezas del curso con diez respuestas (o atascadas) y una de ellas principal; o un día de revisión con cinco ejercicios del criterio | Al menos dos destrezas con valor (diez respuestas, atasco o tres ejercicios de revisión) |
| Si casi todo es de 1.er ciclo | Propone la nota y avisa | No propone ninguna |

Se elige con un solo ajuste (`notaRegla` en los parámetros, o `regla` al llamarla). Los dos ejemplos escritos dan lo que dicen sus documentos (comprobado con pruebas): el del concepto (34 entre 6 de lo dominado y 9 de 12 en la revisión) da **7, notable**, y sin revisión **6, bien**; Lince 7, el alumno del documento 06, da **6,67 en el 5.2 y 6,33 en el 1.2** con la regla del 06. Con los robots, las dos reglas dan casi lo mismo cuando hay día de revisión (apartado 8.8).

**Lo que ha decidido esta sección, para que la regla se pueda programar** (supuesto):

1. **Qué es «bajada del motor».** El concepto dice que una destreza que no salía y obligó al motor a bajar a las anteriores cuenta como «todavía sin bronce», aunque tenga pocas respuestas. En el motor eso es el **atasco** (dos jornadas flojas en el escalón más bajo; apartado 3.9), y solo eso. Se probó una lectura más ancha («tiene algún paso previo a medias»): en el alumno lento, 104 de las 188 destrezas que entraban en su nota del 5.2 lo hacían así, con una o dos respuestas y 2 puntos cada una. Se descartó porque convertía en suspenso algo de lo que no había datos (comprobado en la simulación).
2. **Qué es «del trimestre».** Las que el plan pone en ese trimestre de su curso. Lo de un trimestre posterior no cuenta, aunque el maestro lo haya abierto o el niño lo haya entrenado.
3. **El papel de cada destreza en 4.º** sale del campo `enCuarto` del mapa (apartado 6). Si no está, se deduce de «vuelve_en_cuarto». El mapa de ejemplo sigue las listas del apartado 12.2 del concepto, que no coinciden del todo con ese campo del mapa del juego (apartado 9).
4. **Qué días de revisión cuentan:** los del mismo curso y trimestre. Valen los hechos en pantalla (ejercicio a ejercicio) y los de papel que apunta el maestro (aciertos de cada destreza). La revisión no escribe en el perfil.
5. **Las medallas que llegaran por un código tecleado** (concepto, apartado 11.2, regla 7) no pueden guardarse dentro de las fichas de las destrezas, porque la nota las leería. Es una condición para quien programe el guardado (documento 08).
6. **Lo apartado cuenta con su estado real, sin castigo añadido.** Se pensó en darle 2 puntos («todavía sin bronce», como la bajada del motor) a la apartada con menos de diez respuestas. No se ha hecho: castigaría al niño que la aparta porque de verdad aún no se ha dado en clase, y convertiría en suspenso algo de lo que no hay datos, que es lo que se descartó en el punto 1. Lo que la nota no ve, lo ve el maestro: el aviso «con destrezas apartadas» y la lista de lo apartado del informe.

**El formato de la salida** usa los nombres del documento 06 (apartados 3.12 y 5, parte H, y su anexo):

| Campo | Qué es |
|---|---|
| `formato`, `version`, `regla`, `curso`, `trimestre`, `dia` | Cabecera: `matemopolis-notas`, 1, la regla usada, y para qué curso, trimestre y día se ha calculado |
| `sinNota` | Vacío, u «ordenador que no es del centro» o «trabaja sobre todo 1.er ciclo» si no hay nota en ningún criterio |
| `avisos` | Los de toda la ficha |
| `criterios` | Una fila por criterio del curso, con los campos de abajo |
| `criterio`, `codigo` | «5.2» y «MAT.3.5.2» (la pantalla le pone la letra de curso: 5.2.a) |
| `estado`, `motivo` | «con nota» o «sin nota»; y, si no hay nota, por qué |
| `valor`, `nota`, `termino`, `grado` | El valor con dos decimales, la nota entera, su término (IN, SU, BI, NT o SB) y el grado en palabras |
| `destrezas` | De qué sale: cada destreza con su medalla, escalón, puntos, peso, respuestas, si es del trimestre, si está apartada y, en la regla del 06, su parte de revisión |
| `deLoDominado`, `deLaRevision` | Solo en la regla del concepto: las dos partes por separado, con su valor |
| `avisos`, `muchoEnPareja` | Los avisos de ese criterio |
| `notaDelMaestro`, `terminoDelMaestro` | Vacíos hasta que el maestro la cambia. Dónde y con qué día se guardan es cosa de la zona del maestro |

---

## 5. Tabla de parámetros

Todos son valores de partida (supuesto). Están juntos al principio de `dominio/motor.js` y se pueden cambiar sin tocar nada más. «Ciencia» es `docs/investigacion/mates-ciencia-del-aprendizaje.md`.

| Parámetro | Valor | De dónde sale |
|---|---|---|
| Acierto buscado | 85 de cada 100; 90 con la ficha marcada | Concepto, apartado 8. Ciencia, apartado 3.1 |
| Dificultad interna de los tres escalones | −1,5; 0; 1,5 | Ciencia, apartado 3.2 (dificultades fijadas a mano). Solo importan las distancias |
| Cuánto se mueve la estimación | Mucho al principio y, como poco, 0,15 por respuesta | Ciencia, apartado 3.2 |
| Racha para subir de escalón | 4 aciertos limpios seguidos (6 con el 90 %) | **Ajustado con la simulación** (apartado 3.3): con 3, el alumno lento acierta menos y saca el doble de oros falsos; con 6, el primer oro se retrasa una jornada |
| Bajar de escalón | 2 fallos seguidos, o un fallo con acierto estimado menor de 75 de cada 100 | Ciencia, apartado 4 (2-3 fallos seguidos). El 75 está **ajustado con la simulación**: con 65, el alumno lento acierta el 81 % y saca un 9 % de oros falsos |
| Fallo precipitado | Menos de 1,5 segundos | Concepto, apartado 4.1. Ciencia, apartado 8.4 |
| Bronce | 3 aciertos limpios | Decisión de esta sección: el concepto no lo define |
| Plata | 6 de las últimas 8, sin apoyos, desde el escalón 2 | Ciencia, apartado 10.1 (6 de 8). El escalón mínimo es decisión de esta sección |
| Oro: respuestas, ventana y días | 15 respuestas; 9 de las últimas 10; 2 días | Concepto, apartado 8 |
| Escalón que equivale a otra destreza | Cuenta para la anterior solo si ya se estaba trabajando | Concepto, apartado 8. La condición es decisión de esta sección |
| Respuesta ágil | Mediana de 6 segundos | Ciencia, apartado 2.2: propone 4 segundos en tableta y cita los 6 de la prueba inglesa de tablas. Con teclado se toma 6 |
| Modo tranquilo | 3 días en vez de respuesta ágil | Concepto, apartado 8 («exactitud en más días») |
| Cuentas de la confirmación del oro | 1 | Concepto, apartado 5. Con 2, entre un tercio y la mitad menos de oros falsos (apartado 3.4) |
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
| Turno corto | Mediana de 40 segundos por cliente, 8 medidas; vuelve con 30 | `datos/economia.json` (`turnos.corto_desde_seg_por_cuenta`; documento 01). La vuelta con 30 es solo del motor, porque ese archivo no la tiene (apartado 3.7) |
| Pedido de dos; pedido de uno | Mediana de 36 segundos por cliente; de 48 | `datos/economia.json` (`pedidos.dos_desde_seg_por_cuenta` y `uno_desde_seg_por_cuenta`; documento 01). Con eso, Vera (unos 35 segundos) tiene pedidos de tres y Dani (cerca de un minuto), de uno dibujado, como en los apartados 2.1 y 2.2 del concepto |
| Situar | 3 aciertos seguidos; 1 fallo; 2 jornadas de calentamiento | Concepto, apartados 2.4 y 9. Los números son decisión de esta sección |
| No dar nada por sabido | 3 fallos al situar y más fallos que aciertos | Decisión de esta sección |
| «Esto aún no lo hemos dado» | 3 usos por jornada; 14 días | Concepto, apartado 7 |
| Atasco | 2 jornadas, 4 respuestas, menos del 60 % en el escalón 1; 14 días | Concepto, apartado 7 («en la segunda sesión»). Los números son decisión de esta sección |
| Destreza de práctica | Sale de su hueco con 6 de 8 en el escalón alto o a las 20 respuestas | Decisión de esta sección |
| Datos insuficientes | Menos de 10 respuestas válidas | Concepto, apartado 9 («diez respuestas válidas») |
| Parón largo | 45 días; 2 jornadas de repaso | Concepto, apartado 8. Los 45 días son decisión de esta sección: más que la Navidad, menos que el verano |
| Reto con tiempo | 10 cuentas de una destreza; plata o más; marca con 9 de 10 o más | Decisión 13 de Pablo y concepto, apartado 5 (los tres números) |
| Taller recomendado | El cartel deja de verse desde plata | Documento 06, apartado 3.5 |
| Nota, regla del concepto: puntos por medalla | Sin bronce 2, bronce 4, plata 6, oro 8, diamante 10 | Concepto, apartado 9, punto 3 |
| Nota, regla del concepto: pesos | Principal del trimestre 2; de antes 1; de práctica 0 | Concepto, apartado 9, punto 3 |
| Nota: datos bastantes | 10 respuestas por destreza (o atasco); 2 destrezas por criterio; 5 ejercicios de revisión por criterio | Concepto, apartado 9, punto 3 |
| Nota, regla del documento 06 | Pesos 3, 2 y 1; revisión al 40 %; 3 ejercicios de revisión si no hay 10 respuestas | Documento 06, apartado 7.2 |
| Qué regla se usa | La del concepto | Es la fuente de verdad. Pregunta para Pablo (apartado 10) |

---

## 6. Qué datos necesita el motor de cada destreza

El motor no depende del mapa final. Le basta esto por destreza:

| Campo | Para qué |
|---|---|
| Identificador y nombre (y, si se quiere, un nombre corto) | La ficha, lo que se enseña y el resguardo |
| Tipo: principal, de práctica o de 1.er ciclo | Si lleva medalla y cuándo entra en los huecos |
| Ciclo y plan (curso y trimestre) | Cuándo se abre en los lugares y qué es «de antes» |
| Lugares, incluidos «obra», «tablon», «aula» y «mapa» | Dónde encaja |
| Pasos previos | Qué tiene que estar antes y a qué se baja |
| Escalones (tres) | La dificultad. Pueden traer su dificultad interna; si no, se reparten |
| **Escalón que equivale a otra destreza** (opcional) | Que lo hecho en un escalón bajo cuente para la destreza anterior. **El mapa actual no lo trae** |
| **Variantes del escalón alto** | Lo que hay que acertar al menos una vez para el oro. **El mapa actual no lo trae** |
| **Respuesta ágil: sí o no** | Tablas y cálculo mental. **El mapa actual no lo trae** |
| **Número de opciones**, si se responde eligiendo | Para descontar el azar. **El mapa actual no lo trae** |
| Criterios de cada curso (`criterios`) | La nota. El mapa del juego ya los trae, y el adaptador los pasa |
| Papel en 4.º (`enCuarto`, o «vuelve_en_cuarto») | La nota de un 4.º: si una destreza del plan de 3.º vuelve en 4.º en su escalón alto, como principal o de práctica y en qué trimestre, o si es solo escalón previo. **El mapa actual solo trae «vuelve_en_cuarto»**, que no coincide con el concepto en siete destrezas (apartado 9) |

El **orden de la lista** es el orden en que el motor va cogiendo destrezas nuevas: es una decisión pedagógica y conviene que la mire Pablo.

Comprobado: `datos/mapa-destrezas.json`, tal como está hoy, se carga con el adaptador que trae el motor (24 destrezas de la primera calle, sin ningún aviso; y las 104 enteras para la nota de 3.º y de 4.º) y la simulación corre con él (`--mapa-del-juego`). Lo que falta se deduce de forma prudente: una sola variante por destreza, respuesta ágil si el identificador es de tablas, dobles o cálculo «de cabeza», y tres opciones donde se responde eligiendo. Ninguna de sus destrezas trae variantes, y con una sola variante el oro es más fácil de lo que debe, así que **las variantes hay que añadirlas al mapa**. Las pruebas y los números de este documento usan un mapa de ejemplo con las 24 destrezas del apartado 12.2 del concepto, que va dentro del motor. Sus criterios son los del mapa del juego, copiados tal cual, y una prueba vigila que no se descuadren.

---

## 7. La simulación: cómo está hecha

**El motor es el de verdad. El alumno es inventado.** Cada robot tiene, por destreza, un «saber» que es un número. De ese número sale su probabilidad de acertar cada escalón. El modelo completo está escrito y comentado al principio de la herramienta:

- **Aprender:** cada cuenta trabajada sube un poco el saber; si la falló y la corrigió, vez y media. Si le falta un paso previo, solo un 30 %.
- **La clase:** lo que el maestro explica esa semana sube el saber de golpe. El juego no es lo único que enseña.
- **Olvidar:** cada día sin practicar una destreza se pierde una parte de lo ganado; cada día distinto de práctica la hace más firme.
- **Despistes:** un 3 % de fallos aunque se sepa. Y la dificultad real de cada escalón no es exactamente la que el motor supone.
- **Escalones equivalentes:** en el escalón 1 de «sumar y restar de cabeza», el robot acierta con lo que sabe de «sumar y restar sin llevadas», y practicarlo le enseña las dos.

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

Cada fila es la media de 40 trimestres (300 en los oros falsos y en el experimento de la estimación; 100 a mitad de trimestre).

---

## 8. Resultados, comparados con el apartado 8 del concepto

Todo lo de este apartado está comprobado en el sentido de que sale de ejecutar la herramienta en esta sesión. **Nada de esto es un dato sobre niños.**

### 8.1 Lo que afirma el concepto y lo que sale

| El concepto dice | Sale en la simulación | Veredicto |
|---|---|---|
| «Cada destreza dominada pide unas 20 respuestas válidas y unas 5 de repaso» | La del ejemplo llega al oro con 31. De repaso piden mucho menos: una cuenta de confirmación y dos o tres repasos en el trimestre | Las respuestas, algo más; los repasos, menos de lo previsto |
| Primer oro «hacia la cuarta jornada si las respuestas son 30» | Jornada 4 (rápido y medio); jornada 5 (lento y con lagunas) | **Se sostiene** |
| Primer oro «hacia la séptima si son 15» | Jornada 6 el rápido y 7 el medio; 8 el lento y 9 el que tiene lagunas; uno de cada seis lentos no ve ninguno en el trimestre | **Se sostiene** para el medio; el lento va más tarde |
| «Entre cinco y diez destrezas con medalla de oro por trimestre» | Con una jornada semanal: 5,4 (medio) y 7,3 (rápido) **solo con 30 respuestas**. Con 20: 4,0 y 4,7. Con 15: 2,9 y 3,8. El lento: 1,1 con 15; 1,8 con 20; 2,9 con 30 | **No se sostiene** con 15 o 20 respuestas, ni para el alumno lento |
| «El oro será raro en la primera evaluación» | Al acabar la semana 6, con 20 respuestas, el alumno medio tiene 1,2 oros de media: seis de cada diez tienen uno y uno de cada ocho no tiene ninguno. Con 15 respuestas, casi la mitad no tiene ninguno | **Se sostiene** |
| «Unas diez principales con medalla; el resto se practican» | Con una jornada de 20 respuestas, el medio acaba con 11 de las 24 destrezas en «datos insuficientes» | **Las 24 no caben** en un trimestre con una jornada semanal |
| «Lo recomendable son dos jornadas cortas por semana» | Con dos jornadas de 20: 8,3 oros el medio y 4,9 el lento | **Se sostiene, y con fuerza** |

### 8.2 Una jornada por semana, sin entrenar en casa

Pasada el 29-11-2026, después de la decisión 3 de Pablo, con el motor tal como queda en este documento: con los umbrales de los turnos y pedidos cortos de `datos/economia.json` (apartado 3.7), que cambian lo que le sale al alumno medio algunos días y los pedidos de todos los que van despacio (comprobado).

| Robot | Respuestas por jornada | Respuestas por destreza en aprendizaje y semana | Primer oro (jornada) | Lo logran | Oros al final (media; entre qué valores cae el 80 %) | De lo que se explica ese trimestre | Se quedan en plata | Datos insuficientes (de 24) |
|---|---|---|---|---|---|---|---|---|
| Rápido | 15 | 3,6 | 6 | 100 % | 3,8 (3 a 5) | 0,7 | 1,3 | 11,4 |
| Rápido | 20 | 4,5 | 5 | 100 % | 4,7 (4 a 6) | 0,8 | 1,8 | 8,3 |
| Rápido | 30 | 6,2 | 4 | 100 % | 7,3 (6 a 9) | 1,3 | 1,4 | 5,6 |
| Medio | 15 | 3,9 | 7 | 100 % | 2,9 (2 a 4) | 0,4 | 1,3 | 14,0 |
| Medio | 20 | 4,8 | 5 | 100 % | 4,0 (3 a 5) | 0,4 | 1,5 | 11,3 |
| Medio | 30 | 6,5 | 4 | 100 % | 5,4 (4 a 7) | 0,4 | 2,0 | 8,3 |
| Lento | 15 | 3,8 | 8 | 83 % | 1,1 (0 a 2) | 0,0 | 2,0 | 16,0 |
| Lento | 20 | 4,9 | 8 | 95 % | 1,8 (1 a 3) | 0,0 | 1,6 | 14,0 |
| Lento | 30 | 7,1 | 5 | 100 % | 2,9 (2 a 4) | 0,0 | 2,3 | 11,8 |
| Con lagunas | 15 | 4,3 | 9 | 100 % | 1,5 (1 a 2) | 0,0 | 2,1 | 16,5 |
| Con lagunas | 20 | 5,4 | 7 | 98 % | 2,4 (2 a 3) | 0,0 | 1,9 | 15,3 |
| Con lagunas | 30 | 7,9 | 5 | 100 % | 3,8 (3 a 5) | 0,1 | 1,4 | 12,4 |
| El que adivina | 15 | 4,4 | 9 | 45 % | 0,5 (0 a 1) | 0,0 | 2,4 | 16,9 |
| El que adivina | 20 | 5,7 | 8 | 57 % | 0,8 (0 a 2) | 0,0 | 2,5 | 15,6 |
| El que adivina | 30 | 8,1 | 7 | 98 % | 2,0 (1 a 3) | 0,1 | 2,3 | 14,1 |

Lo que hay que leer en esta tabla:

1. **La dosis es de 4 a 8 respuestas por destreza y semana.** Con eso, un oro tarda entre cuatro y nueve jornadas.
2. **Casi todos los oros son de lo ya dado.** De las seis destrezas que se explican ese trimestre, el alumno medio saca oro en media destreza. El juego, con una jornada semanal, consolida lo anterior; lo nuevo lo deja en bronce o plata.
3. **La mitad de las destrezas se quedan sin datos.** No es que no las sepan: es que no ha habido respuestas para preguntarlas. El estado «datos insuficientes» es imprescindible.
4. **El que adivina no gana oros que no sabe,** pero tampoco avanza: pierde un tercio de sus respuestas.
5. Los oros del alumno con lagunas incluyen los de 1.er ciclo, que son medallas de verdad.
6. La tabla completa, con el reparto de respuestas y el detalle de dos trimestres semana a semana («respuestas por destreza y semana»), sale al ejecutar la herramienta.

### 8.3 Dos y tres jornadas por semana

| Robot | 2 × 15 | 2 × 20 | 2 × 30 | 3 × 15 | 3 × 20 | 3 × 30 | Datos insuficientes con 2 × 20 |
|---|---|---|---|---|---|---|---|
| Rápido | 8,1 | 9,9 | 10,9 | 10,4 | 10,9 | 11,1 | 2,7 |
| Medio | 6,2 | 8,3 | 10,3 | 9,3 | 10,7 | 11,5 | 6,2 |
| Lento | 3,3 | 4,9 | 7,5 | 5,6 | 7,6 | 10,4 | 9,8 |
| Con lagunas | 4,3 | 5,6 | 8,3 | 6,7 | 8,7 | 11,3 | 10,2 |
| El que adivina | 1,8 | 2,6 | 4,1 | 3,2 | 3,8 | 6,0 | 12,5 |

Oros al final del trimestre. El primer oro llega más o menos en la misma jornada que con una semanal (la quinta con 20 respuestas para el medio y el rápido), que ahora es la tercera semana.

- **Dos jornadas de 20 dan más del doble de oros que una de 20**, y más que una de 30. Repartir es mejor que alargar, también aquí, porque el oro pide días distintos.
- **La calle se acaba.** Con dos jornadas de 30 o tres de 20, el alumno medio y el rápido llegan a diez u once oros (las principales son diez) antes de terminar el trimestre, y entre un tercio y más de dos quintos de lo que responden pasa a ser relleno cómodo. Es el aviso del apartado 6.2 del concepto, con cifra.

### 8.4 Con entrenamiento en casa

Dos tandas de taller cada sábado **en otra partida**: el niño aprende, pero la ficha de clase no ve esas respuestas.

| Robot (1 jornada semanal) | 15 respuestas: sin casa → con casa | 20 respuestas | 30 respuestas | Primer oro con 15 | Oros falsos con 15 |
|---|---|---|---|---|---|
| Rápido | 3,8 → 3,6 | 4,7 → 5,1 | 7,3 → 7,6 | J6 → J6 | 0 % → 0 % |
| Medio | 2,9 → 2,9 | 4,0 → 4,5 | 5,4 → 6,4 | J7 → J6 | 0 % → 0 % |
| Lento | 1,1 → 2,5 | 1,8 → 3,3 | 2,9 → 4,5 | J8 → J6 | 7 % → 0 % |
| Con lagunas | 1,5 → 2,8 | 2,4 → 4,1 | 3,8 → 5,0 | J9 → J6 | 5 % → 0 % |
| El que adivina | 0,5 → 0,8 | 0,8 → 1,1 | 2,0 → 2,0 | J9 → J8 | 0 % → 0 % |

- A quien más le sirve es **al lento y al que tiene lagunas**: con 15 respuestas casi doblan o más que doblan sus oros, su primer oro se adelanta dos o tres jornadas y los oros falsos desaparecen, porque llegan a clase sabiendo más. Al rápido no le cambia nada.
- **Si el taller escribiera en la misma ficha** (el mismo ordenador, o una partida que viaja), el alumno medio con una jornada de 20 pasaría de 4,0 oros a **6,0**, con el primero en la jornada 4. La ficha recibe 20 respuestas más por semana. Es el argumento más fuerte a favor de que lo entrenado cuente, y depende del guardado (apartado 11 del concepto).

### 8.5 Otro punto de partida: todo nuevo

Un primer trimestre: nada se ha dado antes y el maestro explica dos destrezas por semana.

| Robot | 1 × 15 | 1 × 20 | 1 × 30 | 2 × 20 | Acierto en aprendizaje (1 × 20) |
|---|---|---|---|---|---|
| Rápido | 2,4 (primer oro en la jornada 5) | 3,4 (5) | 5,4 (4) | 7,8 | 94 % |
| Medio | 1,3 (8) | 2,2 (7) | 3,7 (5) | 5,2 | 86 % |
| Lento | 0,9 (5; lo logra el 68 %) | 1,0 (5; el 73 %) | 1,8 (6) | 2,9 | 77 % |

Cuando todo es nuevo salen **la mitad de oros**, y el acierto del alumno lento baja al 77 %, por debajo del 85 que busca el motor: no hay nada más fácil que darle sin bajar a 1.er ciclo. Aquí «entre cinco y diez» no se alcanza con una jornada semanal ni con 30 respuestas, salvo el alumno rápido.

### 8.6 Qué pasa si se cambian las reglas

Alumno medio, una jornada semanal de 20 respuestas. De referencia: 4,0 oros, primer oro en la jornada 5, acierto del 90 %.

| Cambio | Oros | Otros efectos |
|---|---|---|
| Confirmar el oro con dos cuentas | 3,6 | En el lento, entre un tercio y la mitad menos de oros falsos (apartado 3.4) |
| No exigir dos días distintos | 4,0 | Ninguno: con una jornada semanal, las 15 respuestas ya obligan a venir dos días. La regla protege sobre todo de los atracones de taller |
| Oro con 8 de las últimas 10 | 4,2 | — |
| Racha de 3 para subir | 4,1 | En el lento (2 × 20): 5,4 oros, pero un 9 % falsos y un 82 % de acierto en aprendizaje |
| Bajar de escalón más tarde | 4,3 | En el lento (2 × 20): 5,7 oros, un 9 % falsos y un 81 % de acierto |
| Racha de 6 para subir | 3,6 | Primer oro en la jornada 6 |
| Acierto buscado del 90 % | 3,4 | Acierto del 91 %; en el lento, del 87 % en aprendizaje |
| **Cuatro** destrezas en aprendizaje | 4,0 | Mismos oros; más destrezas a medias |
| **Dos** destrezas en aprendizaje | 3,8 | Solo el 57 % de las respuestas son de aprendizaje (con tres, el 70 %) |
| Sin guardar un hueco para lo del trimestre | 4,6 | **Ningún** oro de lo nuevo (0,0 frente a 0,4) |
| El niño **nunca** sigue «Lo siguiente» | 2,8 | Solo el 55 % de las respuestas son de aprendizaje |
| El niño siempre sigue «Lo siguiente» | 4,2 | El 73 % |
| Sin escalones equivalentes (alumno con lagunas, 1 × 20 y 2 × 20) | 2,4 y 5,6 | Igual que con ellos. La regla está por coherencia de la medalla, no porque dé más oros |

Tres es un buen número: con dos se desaprovechan respuestas y con cuatro no hay más oros. Y «Lo siguiente» importa más que casi cualquier parámetro.

### 8.7 Qué depende del alumno inventado

| Si el alumno medio… | Oros (referencia: 4,0) |
|---|---|
| aprende la mitad de deprisa | 2,9 |
| aprende el doble de deprisa | 4,5 |
| olvida el triple | 3,6 |
| traía peor lo ya dado (58 % en vez de 73 %) | 3,2 |
| no recibe clase: el juego es lo único que enseña | 3,9 |
| empieza con todo nuevo | 2,2 |

Dicho claro:

- **No dependen del modelo:** las reglas (tres destrezas, un tercio, ninguna medalla baja, lo corregido no cuenta, el reto no escribe), que ningún oro llega antes de la tercera jornada, y el orden de magnitud de la dosis (de 4 a 8 respuestas por destreza y semana), que sale solo de contar.
- **Dependen poco:** el número de oros del alumno medio. Cambiando a la mitad o al doble su velocidad de aprender se mueve entre 2,9 y 4,5. Lo que manda es la dosis, no el modelo.
- **Dependen mucho:** todo lo del alumno lento (cuánto tarda, cuántos oros falsos), el efecto de entrenar en casa, lo que pasa tras el verano y los porcentajes de acierto. Eso solo lo dirá el piloto.
- **No está en el modelo:** el cansancio, las ganas, el efecto de la pista y del ejemplo resuelto, que una destreza ayude a otra (salvo los escalones equivalentes), ni las diferencias entre destrezas. Tampoco hay tiempo real: las respuestas por jornada se fijan a mano.

---

### 8.8 La nota de cada robot al final del trimestre (decisión 10)

Un 3.º en el 2.º trimestre, **una jornada semanal** durante 12 semanas (decisión 3), y al final la nota que propondría el juego, sin día de revisión y con uno en la última semana: doce ejercicios de dificultad fija, tres de cada una de estas cuatro destrezas, uno del escalón 2 y dos del alto (las tablas del 3, del 4 y del 6, repartir en cajas con resto, dar la vuelta y el problema de un paso; el documento 06 propone la misma). El robot contesta la revisión con lo que sabe de verdad ese día, sin ayudas; la revisión no escribe en el perfil. 100 trimestres por fila (comprobado: `node herramientas/simular-aprendizaje.js --notas --semillas 100`).

**Con la regla del concepto.** En cada casilla, la nota media de quienes tienen nota en ese criterio y, entre paréntesis, cuántos la tienen; sin paréntesis, la tienen todos. La última columna es lo que el robot sabe de verdad de las principales de ese criterio, en la misma escala (acierto real en el escalón alto, por 10, con los mismos pesos): de un niño no se puede saber, pero en la simulación sirve para ver si la nota acierta.

| Robot | Respuestas por jornada | 1.2 sin revisión | 1.2 con revisión | 5.2 sin revisión | 5.2 con revisión | 6.1 | Lo que sabe de verdad (1.2 · 5.2) |
|---|---|---|---|---|---|---|---|
| Rápido | 15 | 6,2 (80 %) | 7,4 | 7,5 (46 %) | 8,0 | 7,4 (41 %) | 8,0 · 7,8 |
| Rápido | 20 | 7,1 (96 %) | 7,8 | 7,7 (66 %) | 8,1 | 8,6 (63 %) | 8,4 · 8,3 |
| Rápido | 30 | 8,1 | 8,5 | 8,2 (96 %) | 8,6 | 9,7 (91 %) | 8,7 · 8,7 |
| Medio | 15 | 5,8 (42 %) | 5,3 | 6,1 (8 %) | 5,1 | 7,1 (25 %) | 5,5 · 4,6 |
| Medio | 20 | 6,7 (89 %) | 6,0 | 4,9 (25 %) | 5,3 | 7,8 (41 %) | 6,0 · 4,9 |
| Medio | 30 | 7,4 | 6,9 | 6,3 (74 %) | 5,9 | 9,4 (76 %) | 6,5 · 5,5 |
| Lento | 15 | 4,9 (19 %) | 2,9 | 3,0 (4 %) | 2,2 | 6,0 (1 %) | 3,3 · 1,6 |
| Lento | 20 | 5,7 (29 %) | 3,4 | 2,7 (37 %) | 2,3 | 8,0 (1 %) | 3,5 · 1,6 |
| Lento | 30 | 7,3 (66 %) | 4,4 | 2,4 (56 %) | 2,4 | 8,3 (6 %) | 4,0 · 1,7 |
| Con lagunas | 15 | 6,1 (27 %) | 3,6 | 2,0 (5 %) | 2,5 | sin nota | 3,7 · 1,9 |
| Con lagunas | 20 | 6,8 (52 %) | 4,3 | 2,3 (22 %) | 2,7 | 10,0 (2 %) | 4,0 · 1,9 |
| Con lagunas | 30 | 7,7 (81 %) | 5,3 | 2,7 (66 %) | 2,8 | 10,0 (1 %) | 4,6 · 2,0 |
| El que adivina | 15 | 4,7 (28 %) | 3,7 | 3,0 (2 %) | 2,8 | 8,0 (2 %) | 5,3 · 3,9 |
| El que adivina | 20 | 5,5 (28 %) | 3,9 | 2,9 (29 %) | 2,8 | 9,0 (2 %) | 5,3 · 3,9 |
| El que adivina | 30 | 5,8 (51 %) | 4,2 | 2,6 (32 %) | 3,3 | 7,2 (5 %) | 5,5 · 4,1 |

**La respuesta corta, con 20 respuestas por jornada y un día de revisión:**

| Robot | 1.2 Representar | 5.2 Matemáticas en la vida diaria | 6.1 Lenguaje matemático | 1.1, 2.2, 4.2 y 5.1 |
|---|---|---|---|---|
| Rápido | 8 · NT (media 7,8) | 8 · NT (8,1) | 9 · SB, pero solo el 63 % tiene nota | Sin nota |
| Medio | 6 · BI (6,0) | 5 · SU (5,3); el 46 % saca IN | 8 · NT, solo el 41 % tiene nota | Sin nota |
| Lento | 3 · IN (3,4) | 2 · IN (2,3) | Casi nadie tiene nota | Sin nota |
| Con lagunas de 1.er ciclo | 4 · IN (4,3) | 3 · IN (2,7) | Casi nadie tiene nota | Sin nota |
| El que adivina | 4 · IN (3,9) | 3 · IN (2,8) | Casi nadie tiene nota | Sin nota |

**Con la regla del documento 06,** mismas tiradas, 20 respuestas por jornada: rápido 7,9 y 8,1; medio 6,2 y 5,2; lento 4,3 y 2,8; con lagunas 4,9 y 3,1; el que adivina 4,4 y 3,3 (1.2 y 5.2, con revisión). Sin revisión, tienen nota casi los mismos que con la del concepto, pero más alta: el medio, 7,8 en el 1.2 y 5,8 en el 5.2.

**En un primer trimestre con todo nuevo** (un 3.º que empieza; 20 respuestas, regla del concepto): sin revisión, nadie tiene nota en el 5.2, y en el 1.2 la tienen el 69 % de los rápidos (7,2), el 23 % de los medios (5,7) y el 12 % de los lentos (4,0). Con la misma revisión de doce ejercicios salen 6,2 y 5,3 el rápido, 3,0 y 2,1 el medio y 1,6 y 1,2 el lento (1.2 y 5.2), pero esa revisión pregunta dos destrezas del 2.º trimestre que en el primero aún no se han dado: un maestro no la pondría así, y esas cifras solo dicen que la revisión pesa mucho cuando hay pocos datos.

Lo que dicen estas tablas:

1. **La nota ordena bien y no sale del porcentaje.** El acierto a la primera de los robots va del 84 al 94 % (el 75 % el que adivina; apartado 3.3) y la nota del 5.2, del 2,3 al 8,1, en el mismo orden que lo que saben de verdad. De media, la nota se aparta alrededor de un punto de ese saber real, en las dos reglas: entre 0,6 y 1,3 puntos en el rápido, el medio, el lento y el que tiene lagunas, y hasta 1,9 en el que adivina, al que se le queda por debajo porque desperdicia respuestas.
2. **Sin día de revisión, casi no hay nota, y la que hay se fía de poco.** El medio tiene nota del 5.2 en el 25 % de los trimestres y el lento en el 37 %. Y quien la tiene es quien más ha trabajado esas destrezas: el lento saca 5,7 en el 1.2 sin revisión (solo el 29 % la tiene) y 3,4 con ella. **La nota automática necesita al menos un día de revisión por trimestre**, como ya decían el concepto y el documento 06.
3. **Con una jornada semanal, el 5.2 del 2.º trimestre queda bajo para casi todos.** El medio saca un 5 de media y suspende el 46 % de las veces (el 40 % con la regla del 06). No es un error de la fórmula: según el modelo, al acabar el trimestre ese robot acierta en el escalón alto menos de la mitad de lo nuevo del trimestre (las tablas del 3, del 4 y del 6 y repartir con resto), que pesa el doble. Es lo que ya avisaba el concepto («la nota de casi todos se quedará en 6 o por debajo»), pero más fuerte de lo que decía. Depende mucho del alumno inventado (cuánto enseña la clase y cuánto aprende con cada cuenta), así que la escala hay que calibrarla con el piloto antes de usar la nota para evaluar.
4. **El lento y el que tiene lagunas suspenden el 5.2 casi siempre** (100 y 96 %). La nota es fiel a lo que saben (1,6 y 1,9 de 10), y por eso mismo es la que el maestro más querrá mirar: son los alumnos para los que el concepto dice que «la nota orienta, pero la pone el maestro».
5. **Solo tres criterios llegan a tener nota en la simulación:** 1.2, 5.2 y 6.1. El 1.1, el 2.2, el 4.2 y el 5.1 tienen una sola destreza en la primera calle (o ninguna principal) y no tienen nota salvo que un día de revisión los pregunte con cinco ejercicios; la revisión de la simulación no lo hace. El 6.1 pide «leer y descomponer» y otra destreza de práctica con diez respuestas cada una, y con una jornada semanal pocos llegan.
6. **Las dos reglas dan casi lo mismo con revisión:** entre 0 y 1,2 puntos de diferencia; la del 06 sale de 0,3 a 1,2 puntos más alta para el lento, el que tiene lagunas y el que adivina, porque valora el escalón y no solo la medalla. Sin revisión, en el 1.2 y el 5.2 la del 06 da siempre más (de medio punto a dos).

El alumno robot es inventado: estas cifras sirven para comparar reglas, no para saber qué notas sacará una clase.

## 9. Lo que no encaja del concepto y cómo se ha resuelto

Nada del concepto se ha cambiado. En estos puntos había que elegir, y se ha tomado la salida más prudente (del 11 al 16, en la pasada del 29-11-2026 con las decisiones de Pablo):

1. **«Entre cinco y diez oros por trimestre»** solo sale con 30 respuestas por jornada y alumnado medio o rápido, o con dos jornadas semanales. Se deja escrito lo que sale (apartado 8).
2. **Las 24 destrezas no caben** en un trimestre con una jornada semanal: la mitad acaba con datos insuficientes.
3. **Un tercio de repasos y «la confirmación es el primer cliente» chocan** si el timbre corta un turno que empezaba por una confirmación. El tope se comprueba al componer cada actividad. Por lo mismo, el primer turno de cinco lleva un cliente habitual, no «uno o dos» como dice el apartado 2.3.
4. **«Las dos primeras jornadas de septiembre son de repaso»** choca con el tercio: en esas dos jornadas no rige.
5. **El tema del Aula y el tope de tres.** Si el cartel que elige el niño no es una de sus tres, se le sirve en ese turno del Aula como «tema», fuera del cupo, y tiene preferencia cuando haya hueco. Es, ese rato, una cuarta destreza: se avisa aquí.
6. **Bronce, plata y diamante no tenían números.** Se han definido (apartado 3.4).
7. **«Fuera del taller».** Las respuestas del taller cuentan para las 15 y para las 9 de 10; los dos días y la confirmación tienen que ser del modo normal.
8. **«La cambia por un repaso pendiente»** no puede cumplirse las primeras semanas, cuando no hay nada en oro. Sale otra de sus destrezas en aprendizaje.
9. **El acierto no es 85 para todos:** 94 % el rápido, que no tiene nada más difícil que hacer, y 83-87 % el lento; y 77 % el lento cuando todo es nuevo.
10. **«Lo hecho en un escalón más bajo cuenta para la destreza anterior»** exige que el mapa diga qué escalón equivale a qué destreza. Se ha añadido como dato opcional; si se suponía sabida, no se le abre ficha.
11. **El reto con tiempo** (decisión 13) se ha hecho como dice el concepto: diez cuentas de una destreza en plata o más, con la marca del mejor tiempo con 9 de 10. Una cosa se ha añadido por prudencia: **no entran las destrezas de problemas escritos**, aunque estén en plata, porque un reloj sobre un enunciado haría de la lectura una barrera (regla 8 del apartado 4.1 del concepto). Si Pablo quiere también problemas con reloj, es quitar una línea.
12. **La nota: el concepto y el documento 06 tienen fórmulas distintas.** El concepto (apartado 9, punto 3) da puntos por medalla, pesa 2 y 1 solo las principales y junta la revisión aparte, mitad y mitad. El documento 06 (apartado 7.2) da puntos por estado y escalón, pesa 3, 2 y 1 también las de práctica y junta la revisión destreza a destreza. No se ha elegido en silencio: el motor trae las dos, usa la del concepto por defecto porque es la fuente de verdad, y la simulación dice que con un día de revisión dan casi lo mismo (apartado 8.8). Los nombres de los campos sí son los del 06.
13. **«Bajada del motor»** no está definida en el concepto. Se ha leído en sentido estrecho, como atasco; la lectura ancha metía en la nota, con 2 puntos, destrezas casi sin respuestas (apartado 4.8).
14. **El papel en 4.º de las destrezas de la primera calle no coincide entre el concepto y el mapa del juego.** El concepto (apartado 12.2) pone como solo escalón previo en 4.º las tablas del 2, 5 y 10 y del 3, 4 y 6, el problema de un paso y «sumar y restar de cabeza hasta 100», que el mapa marca como «vuelve en 4.º»; y pone en la lista de 4.º dar la vuelta, comparar y ordenar y leer el reloj, que el mapa no marca (el concepto ya lo avisaba de esas tres y de multiplicar por 10, 100 y 1 000). Para la nota de un 4.º eso cambia qué cuenta. El mapa de ejemplo sigue al concepto; el mapa del juego lo tiene que decidir el documento 02 con un campo como `en_cuarto`.
15. **Con una jornada semanal, la nota del 5.2 del 2.º trimestre deja al alumno medio en un 5** y le suspende el 46 % de las veces (apartado 8.8). El concepto ya decía que la nota de casi todos quedaría en 6 o por debajo; sale algo peor. La fórmula no se ha tocado: es la que pide la decisión 10, y los números son supuestos que hay que calibrar con el piloto.
16. **El taller recomendado deja de verse en plata.** No lo dice el concepto («lo pone y lo quita el maestro»), sino el documento 06 (apartado 3.5). Se ha seguido al 06 porque no contradice la decisión 11 y evita un cartel que ya no tiene sentido; el ajuste sigue puesto hasta que el maestro lo quite.
17. **Lo apartado y la nota.** El concepto no dice nada; el documento 06 (apartado 7.2, paso 1) deja fuera de la nota las destrezas apartadas. Así, apartar lo que peor se lleva subiría la nota y sacaría de ella sus ejercicios del día de revisión (apartado 4.8: Búho 12 pasaría de SU a BI). El motor hace lo contrario: lo apartado cuenta con su estado real, sin castigo añadido, y se avisa al maestro. El documento 06 tiene que cambiar ese paso.
18. **Dos juegos de umbrales para los turnos y pedidos cortos.** El documento 01 y `datos/economia.json` usan 40 segundos por cliente para el turno corto y 36 y 48 para el pedido; este documento usaba 45 (con vuelta a 30) y los segundos por problema. Ahora el motor usa los de `datos/economia.json`, que es lo que lee el juego, sin otros números propios salvo la vuelta a 30, que ese archivo no tiene. El documento 01 (apartado 8.6 y su tabla de problemas) todavía dice que debe mandar el umbral del motor y que hay dos juegos: tiene que ponerse al día y añadir la vuelta a `economia.json`.

---

## 10. Preguntas para Pablo

1. **¿Una jornada o dos?** Con una de 20 respuestas, el alumno medio saca unos cuatro oros y el lento, dos. Con dos de 20, ocho y cinco. Es la decisión que más cambia lo que da el juego.
2. **¿Las 24 destrezas en un trimestre, o menos?** Con una jornada semanal, la mitad se quedará sin datos. ¿Prefieres doce bien trabajadas?
3. **El orden.** El motor coge las destrezas por el orden del mapa. ¿Lo revisas con tu libro delante?
4. **¿Guardamos un hueco para lo que estás dando?** Con el hueco: 4,0 oros y alguno de lo nuevo. Sin él: 4,6, todos de lo anterior. Está puesto que sí.
5. **¿La confirmación del oro con una cuenta o con dos?** Con dos, entre un tercio y la mitad menos de oros dudosos en quien va justo y algo menos de medio oro menos por trimestre.
6. **¿Qué es para ti saberse una tabla?** Está puesto «la mitad de las respuestas en 6 segundos o menos, con teclado». Los tiempos de verdad saldrán del prototipo.
7. **Si el tema de la semana no es una de sus tres,** ¿te vale que salga solo en el turno del Aula?
8. **¿Podrían entrenar en el mismo ordenador fuera de la jornada?** Si el taller escribe en la misma ficha, los oros pasan de cuatro a seis.
9. **Cuando un niño falla lo del curso pasado,** el motor lo baja a los pasos previos, con medallas de 1.er ciclo a la vista en su libreta. ¿Te parece bien que se vean?
10. **El reto con tiempo:** está hecho como lo describe el concepto (diez cuentas de una destreza en plata o más; la marca es el mejor tiempo con 9 de 10). ¿Te vale que **no** haya reto con los problemas escritos?
11. **¿Qué fórmula de nota quieres?** La del concepto cuenta solo las medallas de las destrezas principales y junta el día de revisión aparte, mitad y mitad. La del documento 06 cuenta también el escalón y las destrezas de práctica, y mete la revisión dentro de cada destreza. Con un día de revisión dan casi lo mismo; sin él, la del 06 da entre medio punto y dos más. Está puesta la del concepto.
12. **Con una jornada semanal, el alumno medio saca un 5 en el 5.2 del 2.º trimestre** en la simulación, porque lo nuevo del trimestre pesa el doble y casi nadie llega a plata. ¿Quieres que lo del trimestre pese menos, o que la nota mire lo esperado para final de curso en vez de para final de trimestre? Se decide mejor con los datos del piloto.
13. **¿Uno o dos días de revisión por trimestre?** Sin ninguno, casi nadie tiene nota; con uno, sí, pero con ruido (el documento 06 lo mide: un punto arriba o abajo es normal).
14. **En 4.º, ¿las tablas y el problema de un paso cuentan para la nota?** El concepto dice que en 4.º son solo escalón previo; el mapa de destrezas dice que vuelven en 4.º. Hay que elegir uno de los dos.
15. **¿Cuándo vuelve al turno de cinco quien tuvo turnos cortos?** Se pasa al turno corto a los 40 segundos por cliente. Si se vuelve a los 30, el alumno medio de la simulación (35 segundos) tiene turnos cortos una de cada cuatro jornadas; si se vuelve en cuanto baja de 40, una de cada ocho. Paga lo mismo; cambia cuántos clientes ve seguidos. Está puesto 30.
16. **Lo apartado con «Esto aún no lo hemos dado» cuenta para la nota** con lo que el niño haya hecho, para que apartar no sirva para subirla. Si una destreza de verdad no se ha dado en clase, la nota de ese criterio la corriges tú (la pantalla te avisa). ¿Te vale así?

---

## Anexo para quien programe

- El motor es un módulo sin dependencias. No lee el reloj ni usa el azar: el día se le pasa como número entero. Las funciones modifican el perfil que reciben (el documento 08 aconseja pasarle una copia).
- Una jornada: `abrirJornada` → `componerTurno`, `componerRonda`, `componerPedido` o `componerCuentaDeGestion` → `registrarRespuesta` por cada cuenta → `cerrarActividad` → `cerrarJornada`. Los talleres: `puertasDeLosTalleres` (las puertas, con los carteles recomendados delante y el reto al final; opciones `recomendadoALaClase`, `enPareja` y `retoEncendido`), `talleresAbiertos`, `componerTanda`, `registrarRespuesta` con el modo «taller» y `cerrarTanda`. El reto: `destrezasDelReto`, `componerReto(perfil, mapa, { destreza })` (o `componerTanda` con la elección `{ tipo: 'reto', id }`) y `cerrarReto(perfil, mapa, { destreza, aciertos, ms })`; sus respuestas, con el modo o el papel «reto», no se apuntan.
- El maestro: `recomendarTaller(perfil, mapa, id)` (o `null` para quitarlo), `abrirDestreza`, y la nota: `proponerNotas(perfil, mapa, { hoy, curso, trimestre, revisiones, regla, pesoRevision, delCentro })` o `notaDelTrimestre({ perfil, mapaMotor, … })`, `corregirNota(notas, criterio, nota)` y `notaParaSeneca(fila)`. Además, `terminoDeSeneca`, `gradoDeLaNota`, `redondearNota`, `papelEnElCurso`, `CRITERIOS_DEL_CURSO` y `CRITERIOS_DEL_MAESTRO`.
- Cada cuenta compuesta lleva: destreza, escalón, variante, papel (aprendizaje, repaso, confirmación, cómodo, situar, tema, calentamiento, taller, otra cosa, mezcla, revancha, reto), si va con apoyos, si el dibujo no debe dejar contar, el número de opciones, el modo y el lugar. La pantalla devuelve esa misma cuenta con el resultado, si hubo ayuda antes o después de intentarlo, si fue en pareja, los milisegundos, el código del error y el día.
- `registrarRespuesta` devuelve si cuenta, cómo se paga, si da chispas y una lista de avisos para el resto del juego: medalla (con la estrella en el oro), criterios cumplidos, repaso superado o fallado, brillo perdido o recuperado, hueso superado, destreza situada o no situada, precipitadas seguidas. Los avisos que vienen de un escalón equivalente llevan `porEquivalencia`.
- Otras funciones: `apartarDestreza` y `puedeApartar`; `abrirDestreza` (el maestro); `ponerseAlDia`; `proponerLugares`; `componerRevancha`; `libreta`; `informe`; `erroresFrecuentes`; `misHuesos`; `tamanoDeTurno` y `tamanoDePedido`; `prepararMapa` y `adaptarMapaDelJuego`; y `parametrosDeLaEconomia(economia)`, que convierte `datos/economia.json` en los parámetros del motor: el juego prepara el mapa con `prepararMapa(destrezas, { ...parametrosDeLaEconomia(economia), ...otros })`. El motor no lee ese archivo él mismo, porque las reglas no cargan nada de la red.
- El perfil lleva un número de versión. Las fichas guardadas antes de añadir los recuentos del informe se completan solas al leerlas (comprobado con una prueba), y lo mismo el nuevo recuento de atascos (`atascos`). El perfil tiene ahora `retos` (la marca de cada destreza en el reto con tiempo: veces, milisegundos y aciertos) en vez de `reto`, y el ajuste `partidaDeCasa`. El ritmo (`ritmo`) guarda solo los segundos de los últimos 20 clientes de turno y si va de turno corto. Qué parte se guarda, y dónde, espera a la comprobación de los ordenadores. El documento 08 tiene que cambiar `reto` por `retos` en su lista de campos.
- El mapa del motor admite dos campos nuevos para la nota: `criterios` ({ 3: [...], 4: [...] }) y `enCuarto` ({ papel, trimestre }). `adaptarMapaDelJuego` pasa los criterios y «vuelve_en_cuarto» del mapa del juego, y `en_cuarto` si algún día existe.
- No está hecho, porque es de otras secciones: reconocer los dos errores más frecuentes (el motor solo guarda y ordena el código que le pase el generador), pagar, el pedido abierto, guardar las notas que corrige el maestro y generar los ejercicios del día de revisión.
