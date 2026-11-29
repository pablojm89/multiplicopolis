# Matemópolis · 02 · El mapa único de destrezas de todo el ciclo

**Resumen.** El mapa tiene **95 destrezas de 2.º ciclo** (34 con medalla, 52 de práctica y 9 que valora el maestro) y **9 de 1.er ciclo** como escalón previo, cada una con sus saberes, su criterio, su plan, su lugar, su forma de responder y tres escalones con un ejemplo resuelto **en estilo tradicional**. Desde el 29-11-2026 lleva **las dos listas de la primera calle**, porque Pablo da un curso distinto cada año: 24 destrezas para 3.º y **30 para 4.º** (10 principales, 10 de práctica y 10 de 3.º como escalón previo, que no suben la nota de 4.º), todas con las seis formas de responder de la calle. Cada destreza que ve el niño trae además un **nombre corto** para el timbre y el resguardo («las vueltas», «los repartos en cajas y bolsas»), y las 22 con medalla de la primera calle traen las **variantes que pide el oro** y si piden respuesta ágil, cotejadas con los generadores que ya existen. La herramienta que lo coteja con el currículo oficial, con el concepto, con los generadores y con los vecinos del guion dice que **todo cuadra** (23 comprobaciones, ejecutada el 29-11-2026 sobre el archivo que hay en disco). Al detallar han salido **trece puntos del concepto o de otras secciones que no encajan entre sí** (apartado 10).

Escrito el 28-11-2026 y actualizado el 29-11-2026 con las decisiones de Pablo de ese día (bitácora): la primera calle para 4.º (apartado 2.4), el ejemplo resuelto en estilo tradicional con el ABN como opción del montaje, y «cuarto y mitad» como tres cuartos de kilo, 750 g, solo en la calle 2 (apartado 10.1). Los archivos de esta sección son tres:

- `apps/matemopolis/datos/mapa-destrezas.json`: el mapa. Es la fuente de verdad; se edita a mano.
- `apps/matemopolis/herramientas/comprobar-mapa.js`: la herramienta que lo vigila.
- Este documento, que lo explica. Sus tablas no están escritas a mano: las imprime la herramienta a partir del mapa.

**Cómo leer este documento.** «Comprobado» significa que lo ha calculado o ejecutado la herramienta en esta sesión. «(supuesto)» significa decisión de diseño que nadie ha medido ni ha visto Pablo: **lo son el reparto por trimestres, qué destrezas llevan medalla, el criterio que se asigna a cada una y los nombres**. Nada de esto se ha probado con alumnado.

---

## 1. Qué es el mapa y cómo se lee

El concepto pide «un único archivo que diga, para cada destreza, a qué saber y a qué criterio pertenece, en qué lugar sale y con qué forma de responder» (apartado 11.4 y anexo). Es este. De él cuelgan después el motor de dominio, los generadores de cuentas, «Mi libreta», los talleres de tarde y el informe del maestro.

Una **destreza** es una cosa concreta que se sabe hacer: «dar la vuelta», «las tablas del 3, del 4 y del 6». El currículo oficial es mucho más grueso (un solo saber, el A.3.4, cubre las cuatro operaciones), así que cada saber se reparte entre varias destrezas y cada destreza puede tocar más de un saber.

Cada destreza lleva estos datos:

| Dato | Qué dice | Ejemplo: «Dar la vuelta» |
|---|---|---|
| Identificador | Nombre interno, estable, en minúsculas y con guiones. No se cambia nunca | `dar-la-vuelta` |
| Nombre | Como lo ve el niño en «Mi libreta» y en los talleres | Dar la vuelta |
| Nombre corto | Lo que dice el timbre («Ya te salen…», «Tu hueso de hoy:…») y lo que el niño copia en el resguardo («Mi hueso de hoy:…»). En plural, empieza por «los» o «las» y tiene 32 letras como mucho, para que quepa en un renglón | las vueltas |
| Bloque | Uno de trece bloques del juego (números, multiplicar, medida…) | Dinero |
| Tipo | Principal (con medalla), de práctica, de 1.er ciclo, o del maestro | Principal |
| Primera calle | Si es una de las 24 de la lista de 3.º del apartado 12.2 del concepto (★ en las tablas) | Sí |
| Primera calle en 4.º | Si es una de las 30 de la lista de 4.º (◆ en las tablas) | Sí |
| En 4.º | Solo en las destrezas del plan de 3.º: si en 4.º vuelven en su escalón alto (y en qué trimestre) o son solo un escalón previo, que no sube la nota de 4.º | Vuelve en el primer trimestre, como principal |
| Saberes | Códigos oficiales completos | MAT.2.A.5.1 y MAT.2.A.3.1 |
| Criterios | De qué criterio da evidencia, según lo que hace el niño, en 3.º y en 4.º | 5.2 en los dos cursos |
| Vínculo oficial | Los criterios que la Orden liga a esos saberes. Se guarda aparte y no se usa para evaluar | 1.1 |
| Plan | Curso y trimestre en que se abre por defecto, y si vuelve en 4.º | 3.º, primer trimestre |
| Capítulo | Con qué capítulo se entrega su contenido | 1 |
| Lugares | Dónde sale | Panadería y Papelería |
| Entrada | Turno (T), pedido del tablón (P), cuenta de la gestión (G), ronda (R) o capa de aula (A) | Turno |
| Vecinos con manía | Solo en las seis destrezas que trae un vecino del guion: qué vecino y a qué mostradores. Allí la destreza llega solo con él, aunque el mostrador no esté en sus lugares | Doña Angustias, en la Panadería y la Papelería |
| Forma de responder | Una de las seis de la primera calle o una pieza nueva | Poner monedas |
| Prerrequisitos | Qué hay que tener antes; a ellas baja el motor si esta se atasca | Juntar una cantidad con monedas; lo que falta hasta 100 |
| Variantes del oro | Solo en las destrezas con medalla de la primera calle: en qué variantes del escalón alto hay que acertar al menos una vez para el oro (concepto, apartado 8: «con resto y sin resto», «7 × 8 y también ¿56 entre 7?»). Donde ya hay generador, son las suyas | Paga con 10 € y paga con 20 € |
| Respuesta ágil | En las 40 de la primera calle: si el oro pide responder con soltura (tablas y cálculo de cabeza) | No |
| Opciones | Cuántas opciones hay cuando se responde eligiendo | — |
| Escalones | Tres, de menos a más, con un ejemplo resuelto en estilo tradicional. El oro se certifica en el tercero. Algunas destrezas que vuelven en 4.º traen además los números de 4.º de su escalón alto | Ver abajo |

Los tres escalones de tres destrezas de la primera calle, tal como están en el mapa:

**Dar la vuelta** (`dar-la-vuelta`)

| Escalón | Qué cambia | Ejemplo | Respuesta | Cómo se resuelve |
| --- | --- | --- | --- | --- |
| 1 | Sin pasar de un euro. | Debe 70 cts y paga con 1 €. ¿Cuánto le devuelves? | 30 cts | De 70 cts a 1 € (100 cts) faltan 30 cts. |
| 2 | Con euros y céntimos y un billete de 5 €. | Doña Angustias debe 1 € 60 cts y paga con 5 €. Pon la vuelta moneda a moneda. | 3 € 40 cts | 5 € son 500 cts. En columna, 500 − 160 = 340: son 3 € 40 cts. |
| 3 | Con una cantidad no redonda y un billete grande. | Debe 3 € 85 cts y paga con 10 €. ¿Cuánto le devuelves? | 6 € 15 cts | 10 € son 1 000 cts. En columna, 1 000 − 385 = 615: son 6 € 15 cts. |
| 3, en 4.º | En 4.º: paga con un billete de 20 € o de 50 € una cantidad con céntimos. | Debe 13 € 45 cts y paga con 20 €. ¿Cuánto le devuelves? | 6 € 55 cts | 20 € son 2 000 cts. En columna, 2 000 − 1 345 = 655: son 6 € 55 cts. |

**Repartir en cajas y bolsas, con lo que sobra** (`repartir-en-cajas-con-resto`)

| Escalón | Qué cambia | Ejemplo | Respuesta | Cómo se resuelve |
| --- | --- | --- | --- | --- |
| 1 | Reparto exacto, llenando las bolsas con clics. | 24 molletes en bolsas de 6. ¿Cuántas bolsas llenas salen? | 4 bolsas | 24 ÷ 6 = 4. |
| 2 | Con resto, en dos casillas. | 30 molletes en bolsas de 4. ¿Cuántas bolsas llenas puedes vender? ¿Cuántos molletes sobran? | 7 bolsas llenas y sobran 2 molletes | 30 ÷ 4 = 7 y sobran 2; 7 × 4 + 2 = 30. |
| 3 | Cuántas hacen falta para que nadie se quede sin nada. | 25 alumnos y cajas de 12 lápices. ¿Cuántas cajas hacen falta para que todos tengan lápiz? | 3 cajas | Con 2 cajas hay 24 lápices y falta uno; con 3 cajas hay 36 y llega para todos. |

**Problema de un paso** (`problema-de-un-paso`)

| Escalón | Qué cambia | Ejemplo | Respuesta | Cómo se resuelve |
| --- | --- | --- | --- | --- |
| 1 | Juntar o quitar, con la guía completa: primero se elige cuál de dos dibujos de barras lo representa. | Yoli tenía 120 cuadernos y ha vendido 45. ¿Cuántos le quedan? | 75 cuadernos | 120 − 45 = 75. |
| 2 | Comparar dos cantidades. | Rafa vendió ayer 55 molletes. Hoy ha vendido 30 más que ayer. ¿Cuántos ha vendido hoy? | 85 molletes | 55 + 30 = 85. |
| 3 | Grupos iguales, sin guía y con un dato que sobra en el dibujo (cuando ya se han dado las tablas). | Hay 6 mesas. En cada mesa desayunan 8 niños. En el dibujo, un cartel dice «El autobús sale a las 9:30». ¿Cuántos niños desayunan? | 48 niños | 6 × 8 = 48. La hora del autobús no hace falta. |

**Cuatro aclaraciones para no leer mal las tablas.**

1. **El plan y el capítulo son cosas distintas,** como en el concepto (apartado 6.2). El *plan* dice en qué trimestre se abre una destreza en los lugares; el *capítulo* dice con qué entrega se programa. Una destreza puede estar programada (capítulo 2) y no salir todavía en los lugares porque su trimestre no ha llegado: mientras tanto está solo en los talleres de tarde.
2. **«Vuelve en 4.º»** marca las destrezas de 3.º que el plan repite en 4.º en su escalón alto (leer números, las tablas del 7, del 8 y del 9, multiplicar por una cifra, dar la vuelta, «¿qué operación es?»…). Es la «segunda vuelta» del concepto. Desde el 29-11-2026 sigue la lista de 4.º del concepto: las tablas del 2 al 6, sumar y restar de cabeza hasta 100 y el problema de un paso ya no vuelven en 4.º, porque allí son escalón previo; y dar la vuelta, comparar y ordenar, multiplicar por 10, 100 y 1 000 y leer el reloj sí vuelven, como propone el concepto. El campo «en 4.º» lo dice para cada destreza.
3. **Un lugar puede ser de un capítulo posterior al de la destreza.** «Leer y descomponer números» se entrega con el capítulo 1 (Papelería) y reaparece en el Ayuntamiento del capítulo 5 con el padrón.
4. **«Se comprueba con cuenta» o «mirando».** Cada ejemplo con números lleva escritas las cuentas que lo justifican, y la herramienta las vuelve a hacer. Los ejemplos sin nada que calcular (tocar el triángulo, decidir si un suceso es seguro) están marcados «mirando» y solo los ha repasado quien los escribió.

---

## 2. Las cuentas del mapa

Todo lo de este apartado está **comprobado**: son recuentos que hace la herramienta.

### 2.1 Por bloque

| Bloque | Principales (con medalla) | De práctica | Del maestro | Total de 2.º ciclo | De 1.er ciclo |
| --- | --- | --- | --- | --- | --- |
| Números | 1 | 5 | 0 | 6 | 3 |
| Sumar, restar y cálculo de cabeza | 3 | 6 | 0 | 9 | 3 |
| Multiplicar | 6 | 3 | 0 | 9 | 0 |
| Dividir | 2 | 1 | 0 | 3 | 0 |
| Fracciones | 3 | 1 | 0 | 4 | 0 |
| Dinero | 2 | 3 | 0 | 5 | 1 |
| Problemas y comprobaciones | 5 | 8 | 3 | 16 | 1 |
| Medida | 3 | 10 | 0 | 13 | 0 |
| Tiempo | 1 | 2 | 0 | 3 | 1 |
| Geometría y espacio | 5 | 6 | 1 | 12 | 0 |
| Series, igualdades y programas | 0 | 3 | 0 | 3 | 0 |
| Datos y azar | 3 | 4 | 0 | 7 | 0 |
| Equipo y actitud (capa de aula) | 0 | 0 | 5 | 5 | 0 |
| **Total** | **34** | **52** | **9** | **95** | **9** |

Las 95 destrezas de 2.º ciclo caben en la horquilla del concepto (entre 80 y 100). Las principales son 34 y, con las 9 de 1.er ciclo, que también tienen medalla propia, son 43: el concepto estimaba «unas 40».

### 2.2 Por trimestre del plan

| Curso y trimestre | Principales | De práctica | Del maestro | Cuáles son las principales |
| --- | --- | --- | --- | --- |
| 3.º, trimestre 1 | 8 | 8 | 5 | Leer y descomponer números hasta 9 999 (el del camión); Sumar y restar de cabeza hasta 100; Resta con llevadas hasta 999; Filas por columnas: el de las bandejas y los bancales; Las tablas del 2, del 5 y del 10; Dar la vuelta; ¿Qué operación es?; Problema de un paso |
| 3.º, trimestre 2 | 6 | 10 | 1 | Las tablas del 3, del 4 y del 6; Las tablas del 7, del 8 y del 9; Multiplicar por una cifra; Repartir en cajas y bolsas, con lo que sobra; Medios y cuartos; Problema de repartir y de hacer grupos |
| 3.º, trimestre 3 | 7 | 15 | 0 | Medir con la regla y con la cinta; Pesar en la balanza: kilos y gramos; Figuras planas: lados y vértices; Simetría: la otra mitad del azulejo; Órdenes con flechas: el circuito; Recontar y hacer el gráfico; Seguro, posible o imposible: la tómbola |
| 4.º, trimestre 1 | 4 | 6 | 0 | Sumas y restas con números de cuatro cifras; Multiplicar por dos cifras; Ingresos, gastos y ahorro: la hucha del cole; Problema de dos pasos, sin ayuda |
| 4.º, trimestre 2 | 4 | 5 | 0 | Dividir entre una cifra; Fracciones: leerlas, escribirlas y pintarlas; ¿Qué fracción es mayor?; Problema con el dato escondido |
| 4.º, trimestre 3 | 5 | 8 | 3 | De kilómetros a metros y de metros a centímetros; Horarios: cuánto dura y a qué hora llega; Seguir un itinerario en el plano; Programar y corregir programas; Comparar dos gráficos y sacar conclusiones |

Ningún trimestre pasa de diez principales, que es el tope del concepto (apartado 8), tampoco en 4.º contando las de 3.º que vuelven: 8 en el primer trimestre, 5 en el segundo y 6 en el tercero. El reparto sigue la tabla del apartado 6.2 y el orden que comparten casi todos los libros.

**Un aviso que sale de la tabla.** El tercer trimestre de 3.º junta 22 destrezas (7 principales y 15 de práctica): toda la medida, la geometría, los gráficos y el azar. Con una jornada semanal de 15 a 30 respuestas no hay respuestas para todas. No es un fallo del mapa: es lo que pasa en las aulas con ese trimestre, y el documento de didáctica ya avisa de que es «lo que más veces se queda sin dar». Es una pregunta para Pablo (apartado 11).

### 2.3 Por capítulo de entrega

| Capítulo | Del plan de 3.º | Del plan de 4.º | De 1.er ciclo | Total |
| --- | --- | --- | --- | --- |
| 1 | 33 | 10 | 4 | 47 |
| 2 | 14 | 7 | 5 | 26 |
| 3 | 13 | 8 | 0 | 21 |
| 4 | 0 | 7 | 0 | 7 |
| 5 | 0 | 2 | 0 | 2 |
| 6 | 0 | 1 | 0 | 1 |

Los capítulos 1 a 3 llevan todo lo que el plan pone en 3.º (60 destrezas) y 25 de las 35 de 4.º. Encaja con el orden de entrega del concepto: «empezando por los dos capítulos que dan más matemáticas de 3.º». El capítulo 1 ha crecido de 31 a 47 destrezas porque lleva las dos listas de la primera calle: 16 destrezas que antes se entregaban con los capítulos 2 a 4 se adelantan al 1 (las de la lista de 4.º que no están en la de 3.º).

### 2.4 La primera calle, en 3.º y en 4.º

Pablo da un curso distinto cada año, así que la primera calle sale con **dos listas** y el ajuste «curso» del montaje elige cuál se usa (concepto, apartados 6.2 y 12.2). Las dos están en el mapa: cada destreza dice si es de la de 3.º (`primera_calle`, ★) y si es de la de 4.º (`primera_calle_cuarto`, ◆), y la cabecera del mapa las trae escritas (`primera_calle_por_curso`), para que se puedan leer de un vistazo. La herramienta comprueba que la cabecera y las marcas coinciden.

Comprobado:

- **3.º:** 24 destrezas, 10 principales, 10 de práctica y 4 de 1.er ciclo, todas abiertas antes del tercer trimestre.
- **4.º:** 30 destrezas, 10 principales, 10 de práctica y 10 de 3.º como escalón previo (las de 1.er ciclo no entran). Las principales y las de práctica son del plan de 4.º en el primer o el segundo trimestre, o vuelven en 4.º en esos trimestres.
- **Las dos:** todas se entregan con el capítulo 1, tienen sitio en un lugar de la calle (Conserjería, Aula, Huerto, Panadería, Papelería, tablón, ronda de obra, papeles con trampa o botones de gestión) y usan solo las seis formas de responder. Ninguna depende de una destreza de 2.º ciclo que no esté en alguna de las dos listas. **14 están en las dos y entre las dos suman 40,** que son las cifras del concepto.
- **Para llegar ahí se ha cambiado el mapa:** se han adelantado al capítulo 1 dieciséis destrezas; a las dos que no tenían sitio en la calle se les ha dado uno, como propone el concepto (redondear, en la Papelería; los números romanos, en las llaves de la Conserjería), y a otras cuatro se les ha añadido una tienda de la calle (estimar, sumar y restar con cuatro cifras y multiplicar por dos cifras, en la Papelería; dividir, en la Panadería); los dos problemas de 4.º que se respondían montando las barras (una pieza del capítulo 2) se responden en la calle eligiendo entre dos dibujos y guardan la otra forma en `respuestas_mas_adelante`; y los ejemplos de varias destrezas de 4.º que estaban en el comedor, la caja de ahorros o el mercadillo se han pasado a la Panadería y la Papelería.
- **Lo que leen el motor de dominio y el timbre** (comprobado). Las 40 llevan su nombre corto y dicen si piden respuesta ágil (7 sí). Las 22 con medalla dicen qué variantes del escalón alto pide el oro: en las cinco que ya tienen generador (sumar y restar de cabeza, filas por columnas, las tablas del 2, 5 y 10 y del 3, 4 y 6 y repartir en cajas) son exactamente las del generador, y la herramienta lo vigila; en las demás salen de las fichas del documento 03 (apartados 2.7 y 14.3) y son un supuesto. «Multiplicar por dos cifras» no tiene variantes que exigir. Tres destrezas llegan además a un mostrador que no está en sus lugares, de la mano de su vecino con manía: sumar y restar de cabeza (Nora) y la resta con llevadas (don Fermín) a la Panadería y la Papelería, y las tablas del 2, 5 y 10 (las mellizas Vega) a la Papelería (apartado 10.2, punto 12).

| Destreza | En 3.º | En 4.º | Lugares de la primera calle | Responde | Para el niño (timbre y resguardo) | Variantes que pide el oro | Ágil |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sumar y restar sin llevadas<br>`sumas-y-restas-sin-llevadas` | 1.er ciclo | — | aula, obra | Teclear un número | las cuentas sin llevadas | suma, resta | no |
| Dobles y mitades<br>`dobles-y-mitades` | 1.er ciclo | — | panaderia, obra | Teclear un número | los dobles y las mitades | doble, mitad-de-decena-par, mitad-de-decena-impar | sí |
| Pagar y dar la vuelta con euros enteros<br>`euros-enteros` | 1.er ciclo | — | panaderia, papeleria | Poner monedas | las cuentas con euros enteros | paga-con-5, paga-con-10, paga-con-20 | no |
| El reloj: las horas en punto y las horas y media<br>`reloj-en-punto-y-media` | 1.er ciclo | — | conserjeria | Poner la hora | las horas en punto y las medias | desde-en-punto, desde-y-media | no |
| Leer y descomponer números hasta 9 999 (el del camión)<br>`leer-y-descomponer-hasta-9999` | principal | principal | papeleria | Llenar o marcar en un dibujo · Teclear un número | los números de cuatro cifras | en-paquetes-de-100, en-paquetes-de-10, con-cajas-ya-contadas | no |
| Comparar y ordenar números<br>`comparar-y-ordenar-hasta-9999` | práctica | práctica | papeleria, mapa | Ordenar con clics · Elegir entre opciones | las comparaciones de números | — (sin medalla) | no |
| Leer números romanos hasta el XII<br>`numeros-romanos` | — | práctica | conserjeria | Elegir entre opciones · Teclear un número | los números romanos | — (sin medalla) | no |
| Redondear a la decena, a la centena y al millar<br>`redondear` | — | práctica | papeleria | Elegir entre opciones · Teclear un número | los redondeos | — (sin medalla) | no |
| Sumar y restar de cabeza hasta 100<br>`sumar-y-restar-de-cabeza-hasta-100` | principal | — | obra, aula (y panaderia, papeleria, solo con su vecino) | Teclear un número | las cuentas de cabeza hasta 100 | suma-pasando-de-decena, resta-pasando-de-decena (las del generador) | sí |
| Lo que falta hasta 100 y hasta 1 000<br>`completar-a-100-y-a-1000` | práctica | — | obra, aula, mapa | Teclear un número | las cuentas de lo que falta | — (sin medalla) | sí |
| Sumar y restar decenas, centenas y millares completos<br>`sumar-y-restar-con-ceros` | — | de 3.º, previa | obra, aula | Teclear un número | las cuentas con ceros | — (sin medalla) | no |
| Suma con llevadas hasta 999<br>`suma-con-llevadas-hasta-999` | práctica | — | aula | Teclear un número | las sumas con llevadas | — (sin medalla) | no |
| Resta con llevadas hasta 999<br>`resta-con-llevadas-hasta-999` | principal | de 3.º, previa | aula (y papeleria, panaderia, solo con su vecino) | Teclear un número | las restas con llevadas | cero-en-las-decenas, cero-en-las-unidades, centena-completa | no |
| Sumas y restas con números de cuatro cifras<br>`sumar-y-restar-hasta-9999` | — | principal | papeleria, aula | Teclear un número | las cuentas de cuatro cifras | un-cero, dos-ceros, tres-ceros | no |
| Sumar y restar 9, 11, 19 y 99 de cabeza<br>`calculo-mental-por-compensacion` | — | práctica | obra, aula | Teclear un número | los trucos del 9, el 11 y el 99 | — (sin medalla) | sí |
| Estimar antes de calcular<br>`estimar-una-cuenta` | — | práctica | papeleria, tablon | Elegir entre opciones | las cuentas aproximadas | — (sin medalla) | no |
| ¿Me llega?<br>`me-llega` | práctica | — | mapa, papeleria | Elegir entre opciones · Teclear un número | las cuentas de si llega | — (sin medalla) | no |
| Filas por columnas: el de las bandejas y los bancales<br>`filas-por-columnas` | principal | de 3.º, previa | panaderia, huerto, mapa | Llenar o marcar en un dibujo · Teclear un número | las bandejas y los bancales | tal-cual, girada, al-reves (las del generador) | no |
| Las tablas del 2, del 5 y del 10<br>`tablas-del-2-5-y-10` | principal | de 3.º, previa | panaderia, aula, obra (y papeleria, solo con su vecino) | Teclear un número | las tablas del 2, del 5 y del 10 | al-reves-del-2, al-reves-del-5, al-reves-del-10 (las del generador) | sí |
| Las tablas del 3, del 4 y del 6<br>`tablas-del-3-4-y-6` | principal | de 3.º, previa | panaderia, papeleria, aula, obra | Teclear un número | las tablas del 3, del 4 y del 6 | al-reves-del-3, al-reves-del-4, al-reves-del-6 (las del generador) | sí |
| Las tablas del 7, del 8 y del 9<br>`tablas-del-7-8-y-9` | — | principal | panaderia, aula, obra | Teclear un número | las tablas del 7, del 8 y del 9 | al-reves-del-7, al-reves-del-8, al-reves-del-9 | sí |
| Multiplicar por 10, por 100 y por 1 000<br>`multiplicar-por-10-100-y-1000` | — | práctica | papeleria, obra | Teclear un número | las cuentas por 10, 100 y 1 000 | — (sin medalla) | no |
| Multiplicar por una cifra<br>`multiplicar-por-una-cifra` | — | principal | papeleria, aula | Teclear un número | las cuentas por una cifra | una-llevada, dos-llevadas | no |
| Multiplicar por dos cifras<br>`multiplicar-por-dos-cifras` | — | principal | papeleria, aula | Teclear un número | las cuentas por dos cifras | ninguna que exigir | no |
| Repartir en cajas y bolsas, con lo que sobra<br>`repartir-en-cajas-con-resto` | principal | de 3.º, previa | panaderia, papeleria, mapa | Llenar o marcar en un dibujo · Teclear un número | los repartos en cajas y bolsas | hace-falta-una-mas, sale-justo, llenas-y-sobran (las del generador) | no |
| Dividir entre una cifra<br>`dividir-entre-una-cifra` | — | principal | panaderia, aula | Teclear un número | las divisiones entre una cifra | dividendo-de-tres-cifras, dividendo-de-cuatro-cifras | no |
| Comprobar una división<br>`prueba-de-la-division` | — | práctica | papeles-con-trampa, aula | Teclear un número · Elegir entre opciones | las pruebas de la división | — (sin medalla) | no |
| Juntar una cantidad con monedas<br>`juntar-una-cantidad-con-monedas` | práctica | — | panaderia, papeleria | Poner monedas | los pagos con monedas | — (sin medalla) | no |
| Dar la vuelta<br>`dar-la-vuelta` | principal | principal | panaderia, papeleria | Poner monedas | las vueltas | paga-con-10, paga-con-20 | no |
| ¿Qué operación es?<br>`que-operacion-es` | principal | principal | tablon | Elegir entre opciones | las operaciones de los problemas | palabra-de-juntar, palabra-de-quitar, grupos-iguales, dato-que-sobra | no |
| Problema de un paso<br>`problema-de-un-paso` | principal | de 3.º, previa | tablon | Teclear un número · Elegir entre opciones | los problemas de un paso | juntar-o-quitar, comparar-o-igualar, grupos-iguales, dato-que-sobra | no |
| Problema de repartir y de hacer grupos<br>`problema-de-repartir-y-agrupar` | — | de 3.º, previa | tablon | Teclear un número · Elegir entre opciones | los problemas de repartir | llenas-y-sobran, hacen-falta | no |
| Problema de dos pasos, con pregunta intermedia<br>`problema-de-dos-pasos-guiado` | — | de 3.º, previa | tablon | Ordenar con clics · Teclear un número | los dos pasos con ayuda | — (sin medalla) | no |
| Problema de dos pasos, sin ayuda<br>`problema-de-dos-pasos` | — | principal | tablon | Teclear un número · Elegir entre opciones | los problemas de dos pasos | multiplicar-y-juntar, multiplicar-y-quitar | no |
| Problema con el dato escondido<br>`problema-con-el-dato-escondido` | — | principal | tablon | Teclear un número · Elegir entre opciones | los problemas del dato escondido | palabra-mas, palabra-menos, palabra-total | no |
| ¿Cuela? Revisar una cuenta<br>`cuela-cuentas` | práctica | práctica | papeles-con-trampa | Elegir entre opciones · Teclear un número | los papeles con trampa | — (sin medalla) | no |
| Leer el reloj y duraciones sencillas<br>`leer-el-reloj-y-duraciones` | práctica | práctica | conserjeria, mapa | Poner la hora · Teclear un número | las horas del reloj | — (sin medalla) | no |
| Vallar el huerto: el borde en la cuadrícula<br>`perimetro-en-cuadricula` | práctica | de 3.º, previa | huerto | Llenar o marcar en un dibujo · Teclear un número | las vallas del huerto | — (sin medalla) | no |
| Igualdad con hueco<br>`igualdad-con-hueco` | práctica | práctica | aula, obra | Teclear un número | las igualdades con hueco | — (sin medalla) | no |
| Leer un gráfico de barras<br>`leer-un-grafico-de-barras` | práctica | — | panaderia, mapa | Teclear un número · Elegir entre opciones | los gráficos de barras | — (sin medalla) | no |

**La nota con la primera calle** (comprobado; concepto, apartado 9). Cuentan solo las principales y las de práctica de la lista del curso del niño. Con la primera calle, en 3.º tienen una sola destreza que cuente los criterios 1.1, 2.2, 4.2 y 5.1, y no tienen ninguna principal el 4.2 y el 5.1; en 4.º tienen una sola el 1.1, el 2.1 y el 4.2, y no tienen ninguna principal el 2.3 y el 4.2. En esos criterios la nota de lo dominado no se puede calcular y sale solo del día de revisión, que es lo que dice el concepto.

---

## 3. Cobertura saber por saber

El concepto dejaba esto pendiente: «hay que repasar la tabla saber por saber preguntando "¿qué hace el niño exactamente?"» (apartado 6.3). Aquí está, para los 68. La columna «Quién lo valora» dice «juego» cuando al menos una destreza se corrige sola, «maestro» cuando ninguna pantalla lo trabaja de verdad, y «maestro, con una rutina del juego» cuando el juego pone la rutina y el maestro la dirige y la evalúa.

Comprobado: los 68 saberes tienen al menos una destreza; 56 tienen alguna que se corrige sola; los otros 12 son exactamente los doce que el concepto deja para el maestro en el apartado 4.2.

| Saber | Qué dice la Orden (resumido) | ¿Qué hace el niño exactamente? | Quién lo valora | Destrezas |
| --- | --- | --- | --- | --- |
| A.1.1 | Estrategias variadas de conteo, recuento sistemático y adaptación del conteo al tamaño… | Apila cajas de 1 000, de 100 y de 10 y cuenta cuántos folios hay; sigue series de 100 en 100 o de 250 en 250; cuenta todas las combinaciones con orden. | juego | `leer-y-descomponer-hasta-9999`, `contar-a-saltos-y-recta`, `combinaciones` |
| A.2.1 | Estrategias y técnicas de interpretación y manipulación del orden de magnitud de los… | Dice cuánto vale cada cifra, cambia 10 paquetes por una caja y redondea a la decena, a la centena o al millar. | juego | `leer-y-descomponer-hasta-9999`, `redondear` |
| A.2.2 | Estimaciones y aproximaciones razonadas de cantidades en contextos de resolución de… | Decide si le llega antes de comprar y elige, entre tres, el resultado «más o menos» de una cuenta. | juego | `redondear`, `estimar-una-cuenta`, `me-llega`, `comparar-ofertas` |
| A.2.3 | Lectura, representación (incluida la recta numérica y con materiales manipulativos),… | Lee un número, lo forma con cajas y paquetes, lo descompone de dos maneras y lo coloca en la recta. | juego | `leer-y-descomponer-hasta-9999`, `contar-a-saltos-y-recta` |
| A.2.4 | Fracciones propias con denominador hasta 12 en contextos de la vida cotidiana. | Parte una empanada en partes iguales, aparta una fracción y dice cuál queda; despacha medios y cuartos de kilo. | juego | `medios-y-cuartos`, `fracciones-hasta-doceavos`, `comparar-fracciones`, `fraccion-de-una-cantidad` |
| A.2.5 | Comprobación del resultado en problemas matemáticos mediante pruebas de las operaciones. | Revisa una cuenta hecha por otro: completa la prueba (la suma que comprueba la resta; cociente por divisor más resto) y pone el número correcto. | juego | `prueba-de-la-division`, `cuela-cuentas`, `la-calculadora` |
| A.2.6 | Explicación del proceso de resolución y resultado. | Cuenta en el cuaderno o en voz alta cómo lo ha hecho. Ninguna pantalla lo corrige: el juego solo da la ocasión. | maestro | `contar-como-lo-has-hecho` |
| A.2.7 | Lectura de números ordinales (hasta 99º) y utilización en contextos reales. | Lee el número de turno («vigésimo tercero») y calcula cuántas personas tiene delante. | juego | `ordinales` |
| A.2.8 | Reconocimiento de los números romanos formando parte de la vida cotidiana como vestigio… | Lee los tomos de la biblioteca y el reloj de la plaza en números romanos hasta el XII, con la tabla delante. | juego | `numeros-romanos` |
| A.3.1 | Estrategias de cálculo mental con números naturales y fracciones hasta el 9999. | Responde de cabeza sumas, restas, lo que falta hasta 100 y hasta 1 000, dobles y mitades, y la mitad o el cuarto de una cantidad. | juego | `sumar-y-restar-de-cabeza-hasta-100`, `completar-a-100-y-a-1000`, `sumar-y-restar-con-ceros`, `calculo-mental-por-compensacion`, `doble-triple-y-mitad`, `multiplicar-por-10-100-y-1000`, `fraccion-de-una-cantidad`, `dar-la-vuelta` |
| A.3.2 | Estrategias de reconocimiento de qué operaciones simples (suma, resta, multiplicación,… | Elige, sin calcular, qué operación resuelve un pedido del tablón. | juego | `que-operacion-es`, `problema-de-un-paso`, `problema-de-repartir-y-agrupar`, `problema-de-dos-pasos-guiado`, `problema-de-dos-pasos`, `problema-con-el-dato-escondido`, `problemas-de-doble-triple-y-mitad`, `combinaciones` |
| A.3.3 | Construcción de las tablas de multiplicar apoyándose en número de veces, suma repetida… | Llena bandejas por filas, pasa de la suma repetida al producto y responde las tablas con la bandeja delante y sin ella. | juego | `filas-por-columnas`, `tablas-del-2-5-y-10`, `tablas-del-3-4-y-6`, `tablas-del-7-8-y-9` |
| A.3.4 | Suma, resta, multiplicación y división de números naturales resueltas con flexibilidad… | Suma, resta, multiplica y divide con el método que quiera, en el cuaderno o de cabeza; en pantalla solo escribe el resultado y, si lo hay, el resto. | juego | `sumar-y-restar-de-cabeza-hasta-100`, `suma-con-llevadas-hasta-999`, `resta-con-llevadas-hasta-999`, `sumar-y-restar-hasta-9999`, `multiplicar-por-una-cifra`, `multiplicar-por-dos-cifras`, `trucos-para-multiplicar`, `repartir-en-cajas-con-resto`, `dividir-entre-una-cifra`, `problemas-de-doble-triple-y-mitad`, `cortar-a-medida`, `perimetro-en-cuadricula` |
| A.3.5 | Fases de resolución de un problema: comprensión del enunciado; elaboración de un plan… | Resuelve un pedido por pasos: elige el dibujo, decide la operación, calcula y responde con su unidad; en los de dos pasos ordena el plan. | juego | `que-operacion-es`, `problema-de-un-paso`, `problema-de-repartir-y-agrupar`, `dato-que-sobra-o-falta`, `problema-de-dos-pasos-guiado`, `problema-de-dos-pasos`, `problema-con-el-dato-escondido` |
| A.3.6 | Resolución de problemas referidos a situaciones abiertas e investigaciones matemáticas… | Resuelve un pedido en el que valen varias soluciones («gasta entre 45 € y 50 €»); el juego comprueba que cumple las condiciones. | juego | `pedido-abierto`, `investigaciones-del-observatorio` |
| A.3.7 | Desarrollo de estrategias para tantear soluciones antes de realizar operaciones:… | Toca el dato que sobra, dice cuál falta y descarta resultados imposibles antes de hacer la cuenta. | juego | `estimar-una-cuenta`, `me-llega`, `problema-de-un-paso`, `dato-que-sobra-o-falta` |
| A.3.8 | Elaboración de conjeturas y búsqueda de argumentos que las validen o las refuten, en… | Busca ejemplos para una frase («si sumo dos impares, sale par») y decide si pasa siempre, a veces o nunca. Lo dirige y lo valora el maestro. | maestro, con una rutina del juego | `siempre-a-veces-o-nunca`, `investigaciones-del-observatorio` |
| A.4.1 | Sistema de numeración de base diez (hasta el 9999): aplicación de las relaciones que… | Usa que diez unidades hacen una decena: multiplica por 10, por 100 y por 1 000 y hace las llevadas como cambios. | juego | `leer-y-descomponer-hasta-9999`, `sumar-y-restar-con-ceros`, `suma-con-llevadas-hasta-999`, `resta-con-llevadas-hasta-999`, `sumar-y-restar-hasta-9999`, `multiplicar-por-10-100-y-1000`, `multiplicar-por-una-cifra` |
| A.4.2 | Números naturales y fracciones en contextos de la vida cotidiana: comparación y… | Ordena presupuestos de menor a mayor y decide cuál de dos fracciones es mayor. | juego | `comparar-y-ordenar-hasta-9999`, `comparar-fracciones` |
| A.4.3 | Relaciones entre la suma y la resta; y la multiplicación y la división: aplicación en… | Usa la suma para comprobar la resta y la tabla para dividir; completa la cuenta que falta. | juego | `completar-a-100-y-a-1000`, `tablas-del-2-5-y-10`, `tablas-del-3-4-y-6`, `tablas-del-7-8-y-9`, `repartir-en-cajas-con-resto`, `dividir-entre-una-cifra`, `prueba-de-la-division`, `problema-de-repartir-y-agrupar`, `problema-de-dos-pasos`, `problema-con-el-dato-escondido`, `igualdad-con-hueco` |
| A.5.1 | Cálculo y estimación de cantidades y cambios (euros y céntimos de euro) en problemas de… | Junta un precio con monedas, da la vuelta, suma un tique, lleva la hucha del cole y compara dos ofertas. | juego | `juntar-una-cantidad-con-monedas`, `dar-la-vuelta`, `el-tique`, `ingresos-gastos-y-ahorro`, `comparar-ofertas`, `pedido-abierto`, `precio-por-kilo` |
| B.1.1 | Atributos mensurables de los objetos (longitud, masa, capacidad, superficie, volumen y… | Dice qué se mide en cada caso (largo, peso, capacidad, superficie, abertura de un ángulo) y con qué. | juego | `que-se-mide-y-con-que`, `el-angulo-recto` |
| B.1.2 | Unidades convencionales (km, m, cm, mm; kg, g; l y ml) y no convencionales en… | Elige la unidad adecuada (km, m, cm, mm; kg, g; l, ml) y la usa al pesar, servir y cortar. | juego | `que-se-mide-y-con-que`, `medir-con-regla-y-cinta`, `pesar-en-la-balanza`, `precio-por-kilo`, `leer-la-jarra`, `cambiar-de-unidad-longitud`, `cambiar-de-unidad-masa-y-capacidad`, `cortar-a-medida` |
| B.1.3 | Medida del tiempo (año, mes, semana, día, hora y minutos) y determinación de la… | Pone el reloj, calcula cuándo acaba una obra y cuánto dura un viaje, y usa el calendario. | juego | `leer-el-reloj-y-duraciones`, `calendario`, `horarios-y-duraciones` |
| B.2.1 | Estrategias para realizar mediciones con instrumentos y unidades no convencionales… | Mide el huerto a pasos y contando cuadros de la cuadrícula. | juego | `medir-a-pasos-y-con-cuadricula`, `perimetro-en-cuadricula` |
| B.2.2 | Procesos de medición mediante instrumentos convencionales (regla, cinta métrica,… | Lee la regla, la cinta, la balanza, la jarra y el reloj dibujados en pantalla. | juego | `medir-con-regla-y-cinta`, `pesar-en-la-balanza`, `leer-la-jarra`, `leer-el-reloj-y-duraciones` |
| B.3.1 | Estrategias de comparación y ordenación de medidas de la misma magnitud (km, m, cm, mm;… | Pasa a la unidad más pequeña (de kilos a gramos, de metros a centímetros) para comparar, ordenar y cortar a medida. | juego | `cambiar-de-unidad-longitud`, `cambiar-de-unidad-masa-y-capacidad`, `comparar-y-ordenar-medidas`, `cortar-a-medida` |
| B.3.2 | Estimación de medidas de longitud, masa y capacidad por comparación. | Elige cuál de tres medidas es razonable para un objeto, con un referente a la vista. | juego | `estimar-medidas` |
| B.3.3 | Evaluación de resultados de mediciones y estimaciones o cálculos de medidas. | Detecta una medida imposible en un papel («valla de 3 km») y la corrige. | juego | `cuela-medidas` |
| C.1.1 | Figuras geométricas de dos o tres dimensiones en objetos de la vida cotidiana:… | Toca y nombra figuras planas y cuerpos en la pista y en el almacén, y encuentra el intruso. | juego | `figuras-planas`, `cuerpos-geometricos` |
| C.1.2 | Estrategias y técnicas de construcción de figuras geométricas de dos dimensiones por… | Arma una figura juntando piezas en la cuadrícula. El dibujo con regla y escuadra se hace en papel y lo mira el maestro. | juego | `armar-figuras`, `dibujar-con-regla-y-escuadra` |
| C.1.3 | Vocabulario geométrico: descripción verbal de los elementos y las propiedades de… | Usa las palabras lado, vértice, cara, arista, ángulo recto, paralela y perpendicular para elegir o señalar. | juego | `el-angulo-recto`, `figuras-planas`, `lineas-paralelas-y-perpendiculares`, `cuerpos-geometricos` |
| C.1.4 | Propiedades de figuras geométricas de dos y tres dimensiones: exploración mediante… | Cuenta los cubos de una pila y las caras, aristas y vértices de cajas y botes. | juego | `cuerpos-geometricos`, `armar-figuras` |
| C.2.1 | Descripción de la posición relativa de objetos en el espacio o de sus representaciones,… | Señala en la pista y en el plano las líneas paralelas, perpendiculares y oblicuas, y lo que queda a la derecha o a la izquierda. | juego | `lineas-paralelas-y-perpendiculares` |
| C.2.2 | Descripción verbal e interpretación de movimientos, en relación a uno mismo o a otros… | Guía a un personaje con flechas («avanza 3, gira a tu derecha») y dice dónde acaba. | juego | `ordenes-con-flechas`, `itinerarios-en-el-plano`, `programar-y-corregir` |
| C.2.3 | Interpretación de itinerarios en planos utilizando soportes físicos y virtuales. | Sigue una ruta en el plano del barrio, localiza una casilla y elige el camino más corto. | juego | `itinerarios-en-el-plano` |
| C.3.1 | Identificación de figuras transformadas mediante traslaciones y simetrías en… | Decide si un azulejo está trasladado o reflejado y marca el eje de simetría. | juego | `simetria`, `cenefas-y-traslaciones` |
| C.3.2 | Generación de figuras transformadas a partir de simetrías y traslaciones de un patrón… | Completa la mitad simétrica de un azulejo y lo repite para hacer la cenefa; predice dónde cae una pieza. | juego | `simetria`, `cenefas-y-traslaciones` |
| C.4.1 | Estrategias para el cálculo de perímetros de figuras planas y utilización en la… | Cuenta o suma el borde del huerto o de un marco y calcula cuántos rollos de valla hacen falta. | juego | `perimetro-en-cuadricula`, `perimetro-de-figuras` |
| C.4.2 | Modelos geométricos en la resolución de problemas relacionados con los otros sentidos. | Elige el dibujo de barras que representa un problema y usa filas por columnas para multiplicar. | juego | `filas-por-columnas`, `problema-de-un-paso`, `problema-de-repartir-y-agrupar`, `problema-de-dos-pasos`, `problema-con-el-dato-escondido` |
| C.4.3 | Reconocimiento de relaciones geométricas en campos ajenos a la clase de matemáticas,… | Reconoce simetrías y repeticiones en los azulejos del taller, como los de los zócalos andaluces. | juego | `simetria`, `cenefas-y-traslaciones` |
| D.1.1 | Identificación, descripción verbal, representación y predicción razonada de términos a… | Continúa una serie de números o de formas y dice cómo será el término 14.º. | juego | `horarios-y-duraciones`, `cenefas-y-traslaciones`, `series-y-patrones` |
| D.2.1 | Proceso pautado de modelización, usando representaciones matemáticas (gráficas, tablas,… | Lee la tabla o el gráfico que resume una situación y lo usa para decidir (la hornada, el presupuesto). | juego | `me-llega`, `leer-un-grafico-de-barras`, `leer-tablas-y-pictogramas` |
| D.2.2 | Invención de problemas de la vida cotidiana en los que intervengan sumas, restas,… | Monta un problema con piezas de enunciado para una cuenta dada y lo copia en una tarjeta para la clase. | juego | `redactar-un-pedido` |
| D.3.1 | Relaciones de igualdad y desigualdad y uso de los signos = y ≠ entre expresiones que… | Decide si dos cuentas valen lo mismo y pone = o ≠. | juego | `trucos-para-multiplicar`, `cuela-cuentas`, `igual-o-no-es-igual` |
| D.3.2 | La igualdad como expresión de una relación de equivalencia entre dos elementos y… | Halla el número que falta en una igualdad, esté a un lado o al otro del signo igual. | juego | `igualdad-con-hueco` |
| D.3.3 | Representación de la relación «mayor que» y «menor que», y uso de los signos < y >. | Pone < o > entre dos números o entre dos cuentas. | juego | `comparar-y-ordenar-hasta-9999`, `igual-o-no-es-igual` |
| D.4.1 | Estrategias para la interpretación y modificación de algoritmos sencillos (reglas de… | Ordena flechas, usa «repite 3 veces», encuentra el paso que falla en un programa y sigue los pasos de un truco de magia. | juego | `ordenes-con-flechas`, `programar-y-corregir` |
| D.4.2 | Utilización de medios tecnológicos en el proceso de aprendizaje para la comprensión y… | Usa la calculadora de Reme para comprobar un tique y para ver qué se repite en unas cuentas. | juego | `cuela-cuentas`, `la-calculadora` |
| E.1.1 | Gráficos estadísticos de la vida cotidiana (pictogramas, gráficas de barras,… | Lee un gráfico de barras, una tabla o un pictograma y contesta cuánto, cuánto más y cuánto en total. | juego | `leer-un-grafico-de-barras`, `leer-tablas-y-pictogramas`, `comparar-dos-graficos` |
| E.1.2 | Estrategias sencillas para la recogida, clasificación y organización de datos… | Hace un palote por cada papeleta y completa la tabla del recuento. | juego | `recontar-y-hacer-el-grafico` |
| E.1.3 | Gráficos estadísticos sencillos (diagrama de barras y pictogramas) para representar… | Sube las barras o coloca los dibujos del pictograma a partir de la tabla. | juego | `recontar-y-hacer-el-grafico` |
| E.1.4 | La moda: interpretación como el dato más frecuente. | Señala lo que más se repite en una lista o en un gráfico. | juego | `la-moda` |
| E.1.5 | Comparación gráfica de dos conjuntos de datos para establecer relaciones y extraer… | Mira dos gráficos del agua de dos meses y dice qué ha cambiado y cuánto. | juego | `comparar-dos-graficos`, `la-patrulla-del-agua` |
| E.2.1 | La probabilidad como medida subjetiva de la incertidumbre. Reconocimiento de la… | Predice qué saldrá del bombo y lo comprueba con 20 tiradas a la vista. | juego | `seguro-posible-imposible`, `mas-probable-o-menos-probable` |
| E.2.2 | Identificación de suceso seguro, suceso posible y suceso imposible. | Clasifica un suceso como seguro, posible o imposible y prepara un bombo que lo cumpla. | juego | `seguro-posible-imposible` |
| E.2.3 | Comparación de la probabilidad de dos sucesos de forma intuitiva. | Elige en cuál de dos bombos es más fácil ganar. | juego | `mas-probable-o-menos-probable` |
| E.3.1 | Formulación de conjeturas a partir de los datos recogidos y analizados, dándoles… | Predice el dato siguiente a partir de un gráfico y decide con él (cuántas bandejas hornear, cuánta agua se gastará). | juego | `leer-un-grafico-de-barras`, `comparar-dos-graficos`, `investigaciones-del-observatorio` |
| F.1.1 | Gestión emocional: estrategias de identificación y manifestación de las propias… | Reconoce cuándo se atasca y pide ayuda después de intentarlo. El juego solo lo anota; lo valora el maestro. | maestro | `pedir-ayuda-cuando-hace-falta` |
| F.1.2 | Fomento de la autonomía y estrategias para la toma de decisiones en situaciones de… | Elige encargo y decide por su cuenta qué hace primero. El juego lo anota; lo valora el maestro. | maestro, con una rutina del juego | `la-revancha-y-el-hueso` |
| F.1.3 | Espíritu de superación frente a la frustración, los retos, dificultades y errores… | Vuelve a intentarlo tras un fallo y hace la revancha. El juego lo anota; lo valora el maestro. | maestro, con una rutina del juego | `pedir-ayuda-cuando-hace-falta`, `la-revancha-y-el-hueso` |
| F.2.1 | Sensibilidad y respeto ante las diferencias individuales presentes en el aula:… | Respeta los ritmos distintos dentro del equipo. Se trabaja en clase, no en pantalla. | maestro | `el-problema-del-dia-por-equipos` |
| F.2.2 | Participación activa en el trabajo en equipo, escucha activa y respeto por el trabajo… | Cumple su papel en el equipo de cuatro y escucha a los demás. Lo observa el maestro con la rúbrica. | maestro, con una rutina del juego | `el-problema-del-dia-por-equipos` |
| F.2.3 | Reconocimiento y comprensión de las emociones y experiencias de los demás ante las… | Entiende que a un compañero le cueste y le ayuda sin darle la respuesta. Se trabaja en clase. | maestro | `el-problema-del-dia-por-equipos` |
| F.2.4 | Valoración de la contribución de las matemáticas a los distintos ámbitos del… | Habla en clase, con las tarjetas, de para qué usa las matemáticas cada tendero. | maestro | `las-matematicas-de-cada-oficio` |
| F.2.5 | Desarrollo de estrategias personales para resolver problemas, investigaciones y… | Usa una estrategia propia en el problema del día y se la cuenta al equipo. Lo valora el maestro. | maestro, con una rutina del juego | `el-problema-del-dia-por-equipos` |
| F.2.6 | Iniciativa, participación respetuosa y colaboración activa en el trabajo cooperativo… | Aporta al problema del día y acuerda con su equipo una respuesta común. Lo valora el maestro. | maestro, con una rutina del juego | `el-problema-del-dia-por-equipos` |
| F.2.7 | Reparto y aceptación de tareas en proyectos relacionados con los Objetivos de… | Se reparte con su equipo las tareas de la patrulla del agua. El gráfico lo corrige el juego; el reparto lo valora el maestro. | maestro, con una rutina del juego | `la-patrulla-del-agua` |

**Lo que esta tabla no dice.** Que un saber tenga destreza no significa que esté bien cubierto. Tres casos en los que la parte de pantalla es pequeña frente a lo que pide el texto oficial:

- **B.2.1 y B.2.2 (medir):** en pantalla se mide con instrumentos dibujados. Medir objetos reales con regla, cinta y balanza de verdad no lo hace el juego.
- **C.1.2 (construir figuras):** la pantalla arma figuras con piezas; el dibujo con regla y escuadra va en papel, con una hoja que imprime el juego, y lo mira el maestro.
- **D.2.2 (inventar problemas):** la pantalla corrige el problema montado con piezas; el texto libre lo lee el maestro.

---

## 4. Cobertura por criterio

### 4.1 La regla que se ha seguido

El concepto manda etiquetar cada destreza **por lo que el niño hace** y guardar aparte el vínculo oficial entre saberes y criterios, porque seguirlo sin más da absurdos (apartado 9). El criterio de cada destreza se ha puesto a mano con la tabla de ese apartado. Donde la tabla no alcanzaba se ha tomado la lectura más prudente, y las tres ampliaciones son **(supuesto)** hasta que Pablo las revise:

| Criterio | Lo que dice la tabla del concepto | Cómo se ha aplicado aquí |
|---|---|---|
| 1.1 Comprender | «¿Qué operación es?», elegir el dibujo, leer tiques y carteles | «¿Qué operación es?» y el dato que sobra o que falta |
| 1.2 Representar | Elegir y montar las barras; usar la recta y los bloques | Los problemas en los que se elige el dibujo de barras; el camión de cajas; la recta; filas por columnas; repartir con clics; **y hacer un gráfico a partir de un recuento (supuesto)** |
| 2.1 Comparar estrategias | Elegir entre dos planes en un problema de dos pasos | Los dos tipos de problema de dos pasos |
| 2.2 Obtener soluciones | Resolver pedidos del tablón; pedidos abiertos | Todos los problemas del tablón y estimar una cuenta antes de hacerla |
| 2.3 Comprobar (solo 4.º) | «¿Cuela?» con el número corregido; completar la prueba | «¿Cuela?», la calculadora y la prueba de la división |
| 3.1 Conjeturas | La tómbola, las series, predecir a partir de un gráfico | Lo mismo |
| 3.2 Inventar problemas | Redactar pedidos | Redactar un pedido |
| 4.1 Paso a paso | Ordenar pasos y flechas, corregir programas | Órdenes con flechas; programar y corregir |
| 4.2 Herramientas | Elegir y usar la calculadora, la recta o las barras | «¿Cuela?» (con la calculadora de Reme) y la calculadora |
| 5.1 Conectar | Medida con geometría y con cálculo: vallas, listones, estimaciones | Perímetros, cortar a medida, cambios de unidad, estimar, medir a pasos, «¿esa medida puede ser?», precio por kilo y armar figuras; **y simetrías y cenefas, por la relación con el arte (supuesto)** |
| 5.2 Vida diaria | Los turnos de oficio: dinero, tiempo, medida, leer un gráfico para decidir | Eso mismo; **y también las tablas, la multiplicación y la división cuando se hacen en el mostrador de un oficio (supuesto)** |
| 6.1 Lenguaje | Leer y escribir números, fracciones, ordinales, signos y series | Eso mismo; **y el vocabulario de figuras, líneas, cuerpos y ángulos (supuesto)** |
| 6.2, 7.1, 7.2, 8.1 y 8.2 | Nada puntuable; lo valora el maestro | Solo destrezas del maestro. Las tablas, los números y los gráficos salen en el 6.2 como «practicado», sin grado |

### 4.2 Qué destrezas alimentan cada criterio

Comprobado: los 16 criterios de 3.º tienen alguna destreza del plan de 3.º en los capítulos 1 a 3, que era la comprobación pendiente del apartado 6.2 del concepto; y los 17 de 4.º tienen alguna destreza. Cinco criterios (6.2, 7.1, 7.2, 8.1 y 8.2) solo tienen destrezas del maestro, como dice el concepto.

| Criterio | Destrezas que se corrigen solas (plan de 3.º, capítulos 1 a 3) | Además, en 4.º o en capítulos posteriores | Del maestro |
| --- | --- | --- | --- |
| 1.1 | 2: `que-operacion-es`, `dato-que-sobra-o-falta` | — | — |
| 1.2 | 7: `leer-y-descomponer-hasta-9999`, `contar-a-saltos-y-recta`, `filas-por-columnas`, `repartir-en-cajas-con-resto`, `problema-de-un-paso`, `problema-de-repartir-y-agrupar`, `recontar-y-hacer-el-grafico` | 1: `problema-con-el-dato-escondido` | — |
| 2.1 | 1: `problema-de-dos-pasos-guiado` | 1: `problema-de-dos-pasos` | — |
| 2.2 | 4: `problema-de-un-paso`, `problema-de-repartir-y-agrupar`, `problema-de-dos-pasos-guiado`, `pedido-abierto` | 5: `estimar-una-cuenta`, `problema-de-dos-pasos`, `problema-con-el-dato-escondido`, `problemas-de-doble-triple-y-mitad`, `combinaciones` | — |
| 2.3 (solo 4.º) | — | 3: `prueba-de-la-division`, `cuela-cuentas`, `la-calculadora` | — |
| 3.1 | 2: `series-y-patrones`, `seguro-posible-imposible` | 2: `comparar-dos-graficos`, `mas-probable-o-menos-probable` | 2: `siempre-a-veces-o-nunca`, `investigaciones-del-observatorio` |
| 3.2 | 1: `redactar-un-pedido` | — | 1: `investigaciones-del-observatorio` |
| 4.1 | 1: `ordenes-con-flechas` | 1: `programar-y-corregir` | — |
| 4.2 | 1: `cuela-cuentas` | 1: `la-calculadora` | — |
| 5.1 | 8: `cuela-medidas`, `medir-a-pasos-y-con-cuadricula`, `precio-por-kilo`, `estimar-medidas`, `perimetro-en-cuadricula`, `perimetro-de-figuras`, `simetria`, `cenefas-y-traslaciones` | 5: `cambiar-de-unidad-longitud`, `cambiar-de-unidad-masa-y-capacidad`, `comparar-y-ordenar-medidas`, `cortar-a-medida`, `armar-figuras` | 1: `dibujar-con-regla-y-escuadra` |
| 5.2 | 19: `me-llega`, `tablas-del-2-5-y-10`, `tablas-del-3-4-y-6`, `tablas-del-7-8-y-9`, `doble-triple-y-mitad`, `multiplicar-por-10-100-y-1000`, `multiplicar-por-una-cifra`, `repartir-en-cajas-con-resto`, `juntar-una-cantidad-con-monedas`, `dar-la-vuelta`, `el-tique`, `que-se-mide-y-con-que`, `medir-con-regla-y-cinta`, `pesar-en-la-balanza`, `leer-la-jarra`, `leer-el-reloj-y-duraciones`, `calendario`, `leer-un-grafico-de-barras`, `leer-tablas-y-pictogramas` | 11: `redondear`, `sumar-y-restar-hasta-9999`, `multiplicar-por-dos-cifras`, `dividir-entre-una-cifra`, `fraccion-de-una-cantidad`, `ingresos-gastos-y-ahorro`, `comparar-ofertas`, `horarios-y-duraciones`, `itinerarios-en-el-plano`, `la-moda`, `comparar-dos-graficos` | — |
| 6.1 | 9: `leer-y-descomponer-hasta-9999`, `comparar-y-ordenar-hasta-9999`, `ordinales`, `medios-y-cuartos`, `figuras-planas`, `lineas-paralelas-y-perpendiculares`, `cuerpos-geometricos`, `series-y-patrones`, `igualdad-con-hueco` | 6: `numeros-romanos`, `trucos-para-multiplicar`, `fracciones-hasta-doceavos`, `comparar-fracciones`, `el-angulo-recto`, `igual-o-no-es-igual` | — |
| 6.2 | — | — | 1: `contar-como-lo-has-hecho` |
| 7.1 | — | — | 1: `pedir-ayuda-cuando-hace-falta` |
| 7.2 | — | — | 1: `la-revancha-y-el-hueso` |
| 8.1 | — | — | 2: `el-problema-del-dia-por-equipos`, `las-matematicas-de-cada-oficio` |
| 8.2 | — | — | 2: `el-problema-del-dia-por-equipos`, `la-patrulla-del-agua` |

Tres cosas que esta tabla enseña y que conviene decir claras:

1. **El 5.2 lo recibe casi todo** (30 destrezas). Es consecuencia de leer «los turnos de oficio» en sentido amplio. Si Pablo prefiere la lectura estrecha (solo dinero, tiempo, medida y gráficos), trece destrezas de cálculo en mostrador pierden el 5.2 y doce de ellas se quedan sin ningún criterio.
2. **En 3.º, cuatro criterios cuelgan de una sola destreza que se corrige sola** en los capítulos 1 a 3: el 2.1 (problema de dos pasos con pregunta intermedia), el 3.2 (redactar un pedido), el 4.1 (órdenes con flechas) y el 4.2 («¿cuela?»). El concepto pide «al menos dos tipos de tarea con diez respuestas válidas cada uno» para proponer un grado (apartado 9). Con una sola destreza, el informe de esos cuatro criterios dirá siempre «sin datos bastantes», salvo que «tipo de tarea» se entienda como escalón o variante dentro de una destreza. Está en las preguntas.
3. **El 2.3 solo existe en 4.º,** y así está: las tres destrezas que lo evidencian no lo llevan en 3.º.

### 4.3 Destrezas sin criterio propio y destrezas «practicadas»

Seis destrezas de cálculo sin contexto (las que solo salen en la ronda de obra y en el Aula) no dan evidencia de ningún criterio, porque la tabla del concepto no les asigna ninguno y la Orden las liga a criterios que no describen lo que el niño hace. Dos de ellas son principales de la primera calle. En el informe se ven con su medalla y como «practicado». Otras once dan evidencia de un criterio y, además, salen como «practicado» en el 6.2, que es donde la Orden cuelga las tablas, los números y los gráficos.

| Destreza | Tipo | Cómo sale en el informe |
| --- | --- | --- |
| `leer-y-descomponer-hasta-9999` | principal | Evidencia de 6.1 y 1.2; además «practicado» en 6.2 |
| `contar-a-saltos-y-recta` | práctica | Evidencia de 1.2; además «practicado» en 6.2 |
| `sumar-y-restar-de-cabeza-hasta-100` | principal | Sin criterio propio: se ve su medalla y sale como «practicado» |
| `completar-a-100-y-a-1000` | práctica | Sin criterio propio: sale como «practicado» |
| `sumar-y-restar-con-ceros` | práctica | Sin criterio propio: sale como «practicado» |
| `suma-con-llevadas-hasta-999` | práctica | Sin criterio propio: sale como «practicado» |
| `resta-con-llevadas-hasta-999` | principal | Sin criterio propio: se ve su medalla y sale como «practicado» |
| `calculo-mental-por-compensacion` | práctica | Sin criterio propio: sale como «practicado» |
| `filas-por-columnas` | principal | Evidencia de 1.2; además «practicado» en 6.2 |
| `tablas-del-2-5-y-10` | principal | Evidencia de 5.2; además «practicado» en 6.2 |
| `tablas-del-3-4-y-6` | principal | Evidencia de 5.2; además «practicado» en 6.2 |
| `tablas-del-7-8-y-9` | principal | Evidencia de 5.2; además «practicado» en 6.2 |
| `leer-un-grafico-de-barras` | práctica | Evidencia de 5.2; además «practicado» en 6.2 |
| `leer-tablas-y-pictogramas` | práctica | Evidencia de 5.2; además «practicado» en 6.2 |
| `recontar-y-hacer-el-grafico` | principal | Evidencia de 1.2; además «practicado» en 6.2 |
| `la-moda` | práctica | Evidencia de 5.2; además «practicado» en 6.2 |
| `comparar-dos-graficos` | principal | Evidencia de 3.1 y 5.2; además «practicado» en 6.2 |

### 4.4 Dónde el criterio asignado no coincide con el vínculo oficial

Comprobado: en 37 de las 95 destrezas, el criterio puesto «por lo que hace el niño» no es ninguno de los que la Orden liga a sus saberes. El vínculo oficial está guardado en cada destreza, sin tocar, por si el centro quiere informar con él. La Orden permite al equipo de ciclo ajustar esa vinculación en su programación (artículo 2.4 de la Orden de 30 de mayo de 2023, según el documento de currículo del repositorio).

| Destreza | Saberes | Criterio según lo que hace el niño | Criterios que la Orden liga a esos saberes |
| --- | --- | --- | --- |
| `contar-a-saltos-y-recta` | A.1.1, A.2.3 | 1.2 | 2.2, 6.2 |
| `redondear` | A.2.2, A.2.1 | 5.2 | 1.1, 2.2 |
| `sumar-y-restar-hasta-9999` | A.3.4, A.4.1 | 5.2 | 1.2, 4.2, 6.1 |
| `me-llega` | A.2.2, A.3.7, D.2.1 | 5.2 | 1.1, 2.2 |
| `filas-por-columnas` | A.3.3, C.4.2 | 1.2 | 2.1, 6.2 |
| `tablas-del-2-5-y-10` | A.3.3, A.4.3 | 5.2 | 3.2, 6.2 |
| `tablas-del-3-4-y-6` | A.3.3, A.4.3 | 5.2 | 3.2, 6.2 |
| `tablas-del-7-8-y-9` | A.3.3, A.4.3 | 5.2 | 3.2, 6.2 |
| `doble-triple-y-mitad` | A.3.1 | 5.2 | 1.1 |
| `multiplicar-por-10-100-y-1000` | A.3.1, A.4.1 | 5.2 | 1.1, 6.1 |
| `multiplicar-por-una-cifra` | A.3.4, A.4.1 | 5.2 | 1.2, 4.2, 6.1 |
| `multiplicar-por-dos-cifras` | A.3.4 | 5.2 | 1.2, 4.2 |
| `dividir-entre-una-cifra` | A.3.4, A.4.3 | 5.2 | 1.2, 3.2, 4.2 |
| `fraccion-de-una-cantidad` | A.3.1, A.2.4 | 5.2 | 1.1, 6.1 |
| `juntar-una-cantidad-con-monedas` | A.5.1 | 5.2 | 1.1 |
| `dar-la-vuelta` | A.5.1, A.3.1 | 5.2 | 1.1 |
| `el-tique` | A.5.1 | 5.2 | 1.1 |
| `ingresos-gastos-y-ahorro` | A.5.1 | 5.2 | 1.1 |
| `comparar-ofertas` | A.5.1, A.2.2 | 5.2 | 1.1, 2.2 |
| `que-operacion-es` | A.3.2, A.3.5 | 1.1 | 2.1, 4.2 |
| `problema-de-repartir-y-agrupar` | A.3.2, A.4.3, A.3.5, C.4.2 | 2.2, 1.2 | 2.1, 3.2, 4.2 |
| `dato-que-sobra-o-falta` | A.3.7, A.3.5 | 1.1 | 2.1, 2.2 |
| `problema-con-el-dato-escondido` | A.3.2, A.4.3, C.4.2, A.3.5 | 2.2, 1.2 | 2.1, 3.2, 4.2 |
| `problemas-de-doble-triple-y-mitad` | A.3.2, A.3.4 | 2.2 | 1.2, 2.1, 4.2 |
| `pedido-abierto` | A.3.6, A.5.1 | 2.2 | 1.1, 3.2 |
| `precio-por-kilo` | A.5.1, B.1.2 | 5.1 | 1.1, 5.2 |
| `el-angulo-recto` | B.1.1, C.1.3 | 6.1 | 3.2, 5.1 |
| `perimetro-de-figuras` | C.4.1 | 5.1 | 2.1 |
| `figuras-planas` | C.1.1, C.1.3 | 6.1 | 5.1 |
| `lineas-paralelas-y-perpendiculares` | C.2.1, C.1.3 | 6.1 | 5.1, 5.2 |
| `cuerpos-geometricos` | C.1.1, C.1.4, C.1.3 | 6.1 | 4.1, 5.1 |
| `leer-un-grafico-de-barras` | E.1.1, E.3.1, D.2.1 | 5.2 | 1.1, 3.1, 6.2 |
| `leer-tablas-y-pictogramas` | E.1.1, D.2.1 | 5.2 | 1.1, 6.2 |
| `recontar-y-hacer-el-grafico` | E.1.2, E.1.3 | 1.2 | 6.2 |
| `la-moda` | E.1.4 | 5.2 | 6.2 |
| `contar-como-lo-has-hecho` | A.2.6 | 6.2 | ninguno |
| `la-patrulla-del-agua` | F.2.7, E.1.5 | 8.2 | 6.2 |

---

## 5. Lo que queda para el maestro

**Doce saberes** no se pueden corregir en pantalla. Son los mismos doce del apartado 4.2 del concepto (comprobado):

- **Fuera del juego** (ninguna pantalla los trabaja de verdad): A.2.6 explicar el proceso, F.1.1 emociones, F.2.1 respeto a las diferencias, F.2.3 emociones de los demás y F.2.4 valorar la aportación de las matemáticas.
- **Solo en parte,** con una rutina que el juego pone y el maestro dirige: A.3.8 conjeturas, F.1.2 autonomía, F.1.3 superación, F.2.2 trabajo en equipo, F.2.5 estrategias personales, F.2.6 cooperación y F.2.7 reparto de tareas en proyectos.

**Nueve destrezas son «del maestro».** Tienen sus tres escalones, pero lo que describen es una progresión que se observa, no una dificultad que el motor ajuste. No dan medalla ni cuentan para el dominio:

| Destreza del maestro | Saberes | Criterio | Qué pone el juego | Qué hace el maestro |
|---|---|---|---|---|
| Contar cómo lo has hecho | A.2.6 | 6.2 | La ocasión: un pedido recién resuelto | Escucha o lee el cuaderno |
| Siempre, a veces o nunca | A.3.8 | 3.1 | La frase de la rutina de pizarra | Dirige la búsqueda de ejemplos y valora el argumento |
| Pedir ayuda después de intentarlo | F.1.1, F.1.3 | 7.1 | Un indicador: si la ayuda se pidió tras un intento; el hueso en el resguardo | Rúbrica de una línea |
| Elegir encargo, volver a intentarlo y hacer la revancha | F.1.2, F.1.3 | 7.2 | Indicadores: qué eligió, si hizo la revancha, la estrella de mejora | Rúbrica de una línea y sello |
| El problema del día por equipos de cuatro | F.2.1, F.2.2, F.2.3, F.2.5, F.2.6 | 8.1 y 8.2 | El problema y los papeles impresos | Observa con la rúbrica |
| Las matemáticas de cada oficio | F.2.4 | 8.1 | Las tarjetas imprimibles | Conduce la conversación |
| Dibujar figuras con regla y escuadra, en papel | C.1.2 | 5.1 | La hoja impresa | Mira el dibujo y pone el sello |
| La patrulla del agua | F.2.7, E.1.5 | 8.2 | Los datos y la corrección del gráfico (capítulo 5) | Valora el reparto de tareas y la presentación |
| Investigaciones abiertas del Observatorio | A.3.6, A.3.8, E.3.1 | 3.1 y 3.2 | Nada todavía: es una idea aplazada (capítulo 6) | Todo |

**Y tres trozos de destrezas que sí se corrigen solas** quedan también para el maestro: el texto libre de «redactar un pedido», la explicación hablada de cualquier problema y la medida de objetos reales.

Los criterios 6.2, 7.1, 7.2, 8.1 y 8.2 no tienen ninguna destreza que se corrija sola. El juego no los puntúa en ningún caso.

---

## 6. Piezas de pantalla nuevas por capítulo

La primera calle usa **seis formas de responder** y ninguna de sus 24 destrezas pide otra (comprobado). Del capítulo 2 al 5 hacen falta **catorce piezas nuevas**: veinte en total, que es la cifra que estimaba el concepto («unas veinte piezas de pantalla»). La herramienta comprueba que ninguna destreza pide una pieza de un capítulo posterior al suyo y que no hay ninguna pieza sin destreza que la use.

| Capítulo | Pieza | Para qué | Destrezas que la usan |
| --- | --- | --- | --- |
| 1 | Teclear un número (`teclear-numero`) | Con una segunda casilla para el resto o los céntimos y la unidad elegida de una lista corta. | 45 como forma principal y 27 como segunda forma |
| 1 | Elegir entre opciones (`elegir-opcion`) | Dos, tres o cuatro opciones. Una pregunta de sí o no solo vale con su número. | 16 como forma principal y 22 como segunda forma |
| 1 | Ordenar con clics (`ordenar-clics`) | Números, medidas o pasos que se colocan en orden. | 4 como forma principal y 1 como segunda forma |
| 1 | Poner monedas (`poner-monedas`) | El cajón de monedas y billetes: juntar una cantidad o dar la vuelta. | 3 como forma principal y 0 como segunda forma |
| 1 | Poner la hora (`poner-hora`) | Las agujas del reloj se mueven con clics o con las flechas. | 2 como forma principal y 1 como segunda forma |
| 1 | Llenar o marcar en un dibujo (`marcar-dibujo`) | Bandejas, cajas, cuadrícula y recta numérica. | 9 como forma principal y 2 como segunda forma |
| 2 | Partes iguales (`partes-iguales`) | Partir una empanada o una bandeja en partes iguales y apartar o pintar una fracción. | `medios-y-cuartos`, `fracciones-hasta-doceavos` |
| 2 | La jarra (`jarra`) | Jarra graduada: leer el nivel, llenar hasta una marca y servir vasos. | `leer-la-jarra` |
| 2 | La balanza (`balanza`) | Balanza y báscula: leer el peso, añadir género o pesas hasta equilibrar. | `pesar-en-la-balanza` |
| 2 | El bombo de la tómbola (`bombo`) | Preparar un bombo con bolas, clasificar sucesos y hacer tiradas a la vista. | `seguro-posible-imposible`, `mas-probable-o-menos-probable` |
| 2 | Montar las barras (`montar-barras`) | Llevar los datos a un dibujo de barras y marcar con un interrogante lo que se busca. El concepto la deja para «después de medir»: el capítulo es un supuesto. | `problema-de-dos-pasos` (más adelante), `problema-con-el-dato-escondido` (más adelante) |
| 3 | La regla y la cinta (`cinta`) | Regla y cinta métrica sobre un objeto: leer centímetros y milímetros, medir tramos. | `medir-con-regla-y-cinta` |
| 3 | Las flechas (`flechas`) | Ordenar flechas y un «repite» para mover un personaje por un circuito. | `ordenes-con-flechas` |
| 3 | Cajas y botes (`cuerpos`) | Cuerpos geométricos y pilas de cubos que se giran para contar caras, aristas, vértices y cubos. | `cuerpos-geometricos` |
| 3 | El azulejo (`simetria`) | Cuadrícula con eje: completar la mitad simétrica y trasladar un azulejo para hacer una cenefa. | `simetria`, `cenefas-y-traslaciones` |
| 3 | Construir un gráfico (`construir-grafico`) | Hacer palotes, completar la tabla y subir barras o colocar dibujos de un pictograma. | `recontar-y-hacer-el-grafico` |
| 3 | Redactar un pedido (`redactar`) | Montar un problema con piezas de enunciado: contexto, datos y pregunta. | `redactar-un-pedido` |
| 4 | El plano (`itinerario`) | Seguir y trazar rutas en el plano del barrio; localizar casillas. | `itinerarios-en-el-plano` |
| 4 | El programa (`programa`) | Bloques de órdenes con «repite»: escribir, acortar y corregir un programa. | `programar-y-corregir` |
| 5 | Dos gráficos (`dos-graficos`) | Dos gráficos de barras uno junto a otro para compararlos. | `comparar-dos-graficos` |

Por capítulo y por lugar:

| Capítulo | Piezas nuevas | Lugar que las estrena |
|---|---|---|
| 1 | Ninguna más allá de las seis | Panadería (bandejas y monedas), Papelería (cajas), Huerto (cuadrícula), Conserjería (reloj), tablón (elegir entre dos dibujos de barras) |
| 2 | Partes iguales, la jarra, la balanza, el bombo y montar las barras | Comedor (partes iguales y jarra), Frutería (balanza), el mercadillo (bombo), tablón (barras) |
| 3 | La regla y la cinta, las flechas, cajas y botes, el azulejo, construir un gráfico y redactar un pedido | Ferretería y Pista (cinta), Pista (flechas), Ferretería (cajas y botes), Taller de azulejos (azulejo), Biblioteca (gráfico y redactar) |
| 4 | El plano y el programa | Parada del autobús (plano), Taller del robot (programa) |
| 5 | Dos gráficos | Radio y estación del tiempo |
| 6 | Ninguna | — |

Dos notas:

- **«Montar las barras»** no tiene capítulo en el concepto, que solo dice que llega «después de medir». Aquí está en el capítulo 2 **(supuesto)** y solo como segunda forma de dos destrezas de problemas de 4.º, para que nada dependa de ella.
- **La recta numérica y los bloques** de la seño de apoyo figuran en el concepto como pieza nueva del capítulo 1. Aquí no son una forma de responder, sino dibujos de ayuda: cuando el niño contesta sobre la recta lo hace con «marcar en un dibujo», que ya es una de las seis.

Las destrezas del maestro usan una séptima forma que no es de pantalla, «fuera de la pantalla» (cuaderno, papel, pizarra y equipo), para que también ellas declaren cómo se responde.

---

## 7. Las tablas del concepto, pasadas al mapa

El anexo del concepto pide que las tablas de los apartados 4.2 y 6.3 «se pasen a ese archivo» y que una prueba vigile que no se descuadran. Hecho y comprobado:

- **El catálogo acción-cuenta (apartado 4.2).** Sus 42 acciones están en el mapa con sus saberes y su entrada. Cada destreza dice a qué acciones da contenido. La herramienta comprueba que las 42 tienen destreza, que cada saber de cada acción lo lleva alguna de sus destrezas y que entra por donde dice el concepto.
- **La tabla única de lugares (apartado 6.3).** Sus 28 filas están en el mapa con sus saberes: son 118 parejas de lugar y saber. La herramienta comprueba que, en cada lugar, cada saber de la tabla lo lleva alguna destreza que sale allí.

Al mapa se le han añadido dos «lugares» que no están en la tabla 6.3 porque no son edificios: **cualquier obra en marcha** (la ronda de obra con Reme) y **el mapa y el panel de compra** (los botones «Lo calculo yo», el tablón de peticiones y la plaza). La seño de apoyo aparece como lugar en las destrezas en las que su material (barras, recta o bloques) forma parte de la tarea.

---

## 8. Qué comprueba la herramienta y qué no

Se ejecuta así, desde la carpeta del repositorio:

```
node apps/matemopolis/herramientas/comprobar-mapa.js
node apps/matemopolis/herramientas/comprobar-mapa.js --tablas
```

La primera orden comprueba y dice si todo cuadra. La segunda imprime las tablas de este documento. No necesita instalar nada. Lee el currículo oficial del repositorio `normativa-primaria-andalucia`, que tiene que estar junto a este; si no, se le da la ruta con `--curriculo=`.

Salida de hoy (ejecutada el 29-11-2026 sobre el archivo que hay en disco, versión 2 del mapa): **23 comprobaciones, 0 errores** y cinco notas, que están explicadas en el apartado 10. Con ese mismo archivo, la herramienta de los problemas del tablón (`herramientas/comprobar-problemas.js`, de la sección de actividades) también dice 0 errores, y su autoprueba detecta los 42 estropicios.

**Cuidado: esta herramienta no está dentro de `node --test`.** Las pruebas del juego pasan aunque el mapa esté roto, así que después de tocar el mapa (o de cualquier operación de git que lo pueda devolver a una versión antigua) hay que ejecutarla a mano.

| N.º | Qué comprueba | Resultado de hoy |
|---|---|---|
| 1 | Estructura: identificadores únicos y bien escritos, todos los datos presentes, tres escalones con su ejemplo, entre 80 y 100 destrezas de 2.º ciclo | 104 destrezas: 95 y 9 |
| 2 | Ningún código inventado: cada saber y cada criterio existe en la lista oficial de su ciclo o de su curso | 208 citas de saberes, todas válidas |
| 3 | Cada uno de los 68 saberes tiene destreza; los que solo tienen destrezas del maestro son los doce del apartado 4.2 | 56 con pantalla y 12 solo con el maestro |
| 4 | El vínculo oficial guardado en cada destreza coincide con el de la Orden | Coincide en las 95 |
| 5 | Cada destreza dice de qué criterio da evidencia o explica por qué de ninguno; el 2.3 no aparece en 3.º; los criterios del maestro no los da ninguna destreza que se corrija sola | 89 con criterio y 6 sin él |
| 6 | Cada criterio de 3.º tiene alguna destreza del plan de 3.º en los capítulos 1 a 3 | Los 16 |
| 7 | Cada criterio de 4.º tiene alguna destreza | Los 17 |
| 8 | Los prerrequisitos existen, no forman ciclos, llegan antes en el plan y no se entregan en un capítulo posterior | 129 enlaces, ningún ciclo |
| 9 | Cada destreza usa una forma de responder conocida; las de las dos listas de la primera calle, solo las seis; ninguna pide una pieza de un capítulo posterior (salvo como forma «más adelante») | 6 y 14 |
| 10 | La tabla 6.3 del concepto queda cubierta lugar por lugar | 118 parejas |
| 11 | El catálogo del apartado 4.2 queda cubierto acción por acción | 42 acciones |
| 12 | La lista de 3.º de la primera calle tiene exactamente 10, 10 y 4, todas en el capítulo 1, con sitio en un lugar de la calle y abiertas en 3.º antes del tercer trimestre; la cabecera del mapa coincide con las marcas | 24 |
| 13 | La lista de 4.º tiene exactamente 10, 10 y 10 previas de 3.º, en el capítulo 1, con sitio en la calle, abiertas en 4.º en el primer o el segundo trimestre; 14 en las dos listas y 40 distintas | 30 |
| 14 | Qué criterios pueden tener nota con cada lista (al menos dos destrezas que cuentan, y una principal) | Las notas del apartado 2.4 |
| 15 | No hay más de diez principales en ningún trimestre, contando en 4.º las de 3.º que vuelven, ni ningún trimestre sin principales | 8, 6, 7, 8, 5 y 6 |
| 16 | Límites del ciclo en todos los textos, también en los ejemplos de 4.º: ningún número mayor de 9 999 (999 en 1.er ciclo), ningún decimal, fracciones propias con denominador hasta 12 | 1 364 textos |
| 17 | Las cuentas de los ejemplos (también los de 4.º) están bien y cada número de la respuesta sale del enunciado o de esas cuentas | 265 ejemplos con 456 cuentas; 50 «mirando» |
| 18 | El ejemplo resuelto va en estilo tradicional: así lo dice la cabecera y ningún ejemplo resuelto tiene forma de ABN («le paso…», «le quito… y quedan…», la escalera) | 315 ejemplos resueltos |
| 19 | «Cuarto y mitad» vale 750 g, solo en la calle 2 y en gramos; mientras Pablo no lo confirme, ningún texto la usa | 0 textos la usan |
| 20 | Los números romanos de los ejemplos no pasan del XII | 11 |
| 21 | Nombre corto: lo llevan todas las destrezas que ve el niño (y ninguna del maestro), empieza por «los» o «las», tiene 32 letras como mucho, no se repite y respeta los límites del ciclo | 95; el más largo, 32 letras |
| 22 | Variantes del oro: las llevan las 22 destrezas con medalla de la primera calle (y ninguna sin medalla), sin repetir y nunca una sola; donde ya hay generador, coinciden con las de su escalón alto. Respuesta ágil dicha en las 40. Opciones solo donde se responde eligiendo. Un escalón que «equivale» a otra destreza no puede ser el alto y tiene que apuntar a un paso previo con medalla | 22, 5 cotejadas con su generador; 7 ágiles |
| 23 | Vecinos con manía: los seis del guion (`datos/textos-calle-1.json`) están apuntados en su destreza con los mismos mostradores, esos mostradores existen y no son de un capítulo posterior, y la destreza entra por turno | 6; 3 llegan a un mostrador fuera de sus lugares |

**Además, el 28-11-2026** las 435 cuentas de entonces se volvieron a calcular con un segundo programa escrito aparte (en Python): ninguna falsa. Y se estropeó el mapa a propósito de catorce maneras (un código inventado, una cuenta mal hecha, un número de cinco cifras, un decimal, una fracción impropia, un ciclo de prerrequisitos, una forma de responder desconocida, un criterio de 3.º sin capítulo…): la herramienta las detectó las catorce. **El 29-11-2026**, para las comprobaciones nuevas, se ha estropeado de otras catorce maneras (un «cuarto y mitad» de 375 g, otro en la calle 1, un ejemplo resuelto en ABN, una destreza de 4.º que pide montar las barras, un XIV, una destreza que falta en la lista de 4.º, otra en el capítulo 3, otra sin lugar de la calle, un «en 4.º» que no cuadra, una previa de 1.er ciclo, la cabecera descuadrada, un ejemplo de 4.º mal calculado…), con un programa de usar y tirar que no está en el repositorio: las ha detectado las catorce. Para las comprobaciones 21 a 23 se ha estropeado de dieciséis maneras más (un nombre corto de 43 letras, otro sin artículo, otro repetido, otro que falta, uno puesto a una destreza del maestro; unas variantes que faltan, otras distintas de las del generador, una sola variante, variantes en una destreza sin medalla; la respuesta ágil sin decir; opciones donde no se elige; un «equivale» en el escalón alto y otro que apunta a una destreza que no es paso previo; un vecino con otro mostrador, otro que falta y otro cuya destreza no entra por turno): las ha detectado las dieciséis.

**Lo que la herramienta no puede comprobar,** y sigue siendo trabajo de personas:

- Que cada destreza sea una buena actividad, que los tres escalones estén bien graduados y que el criterio asignado sea el justo.
- Los 50 ejemplos marcados «mirando».
- Que el nombre corto suene bien en boca de un niño y diga lo mismo que el nombre largo. La herramienta solo mira su forma.
- Que las variantes del oro de las destrezas que todavía no tienen generador sean las que acabará fabricando su generador: hoy salen de las fichas del documento 03.
- Que la cuenta escrita corresponda de verdad al enunciado: comprueba que la cuenta está bien y que la respuesta sale de ella, no que el problema pida esa cuenta. Se han repasado a mano los 42 ejemplos en los que algún número del enunciado no entra en las cuentas (dinero en dos unidades, series, opciones y datos que sobran): todos tienen explicación.
- Que los enunciados que fabriquen después los generadores respeten los límites. Aquí solo se vigilan los ejemplos del mapa.

---

## 9. Lista completa de destrezas

La ★ marca las 24 de la lista de 3.º de la primera calle y el ◆, las 30 de la de 4.º. Debajo del nombre, entre comillas, va el nombre corto del timbre y del resguardo. «Entra»: T turno, P pedido del tablón, G cuenta de la gestión, R ronda, A capa de aula. Los saberes van sin el prefijo «MAT.2.» (o «MAT.1.» en las de 1.er ciclo) y los criterios sin el prefijo del curso; en el archivo van completos. Los ejemplos resueltos de cada escalón están en el archivo de datos.

**Números**

| Destreza | Tipo | Plan | Cap. | Lugares | Entra | Responde | Saberes | Criterios | Antes hace falta |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Leer y descomponer números hasta 999<br>«los números hasta 999»<br>`numeros-hasta-999` | 1.er ciclo | 1.er ciclo | 2 | papeleria | T | Llenar o marcar en un dibujo | A.2.2, A.4.1 | — | — |
| Comparar y ordenar números hasta 999<br>«las comparaciones hasta 999»<br>`comparar-hasta-999` | 1.er ciclo | 1.er ciclo | 2 | papeleria | T | Ordenar con clics | A.2.2, D.3.3 | — | `numeros-hasta-999` |
| Contar de 2 en 2, de 5 en 5 y de 10 en 10<br>«los saltos de 2, de 5 y de 10»<br>`contar-a-saltos` | 1.er ciclo | 1.er ciclo | 2 | conserjeria, obra | R | Teclear un número | A.1.2, D.1.1 | — | — |
| ★◆ Leer y descomponer números hasta 9 999 (el del camión)<br>«los números de cuatro cifras»<br>`leer-y-descomponer-hasta-9999` | principal | 3.º T1 (y 4.º T1) | 1 | papeleria, ayuntamiento, seno-de-apoyo | T | Llenar o marcar en un dibujo | A.2.3, A.2.1, A.1.1, A.4.1 | 6.1, 1.2 (+ 6.2 practicado) | `numeros-hasta-999` |
| ★◆ Comparar y ordenar números<br>«las comparaciones de números»<br>`comparar-y-ordenar-hasta-9999` | práctica | 3.º T1 (y 4.º T1) | 1 | papeleria, mapa | T G | Ordenar con clics | A.4.2, D.3.3 | 6.1 | `comparar-hasta-999`, `leer-y-descomponer-hasta-9999` |
| Contar a saltos y colocar números en la recta<br>«los saltos en la recta»<br>`contar-a-saltos-y-recta` | práctica | 3.º T1 | 2 | papeleria, seno-de-apoyo | T | Teclear un número | A.1.1, A.2.3 | 1.2 (+ 6.2 practicado) | `contar-a-saltos`, `leer-y-descomponer-hasta-9999` |
| El turno: los números ordinales<br>«los números ordinales»<br>`ordinales` | práctica | 3.º T2 | 2 | carniceria | T | Teclear un número | A.2.7 | 6.1 | `numeros-hasta-999` |
| ◆ Leer números romanos hasta el XII<br>«los números romanos»<br>`numeros-romanos` | práctica | 4.º T1 | 1 | conserjeria, biblioteca, ayuntamiento | T | Elegir entre opciones | A.2.8 | 6.1 | — |
| ◆ Redondear a la decena, a la centena y al millar<br>«los redondeos»<br>`redondear` | práctica | 4.º T1 | 1 | papeleria, ultramarinos, almazara | T | Elegir entre opciones | A.2.2, A.2.1 | 5.2 | `leer-y-descomponer-hasta-9999` |

**Sumar, restar y cálculo de cabeza**

| Destreza | Tipo | Plan | Cap. | Lugares | Entra | Responde | Saberes | Criterios | Antes hace falta |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Sumar y restar de cabeza hasta 20<br>«las sumas y restas hasta 20»<br>`sumar-y-restar-hasta-20` | 1.er ciclo | 1.er ciclo | 2 | obra, aula | R | Teclear un número | A.3.1 | — | — |
| ★ Sumar y restar sin llevadas<br>«las cuentas sin llevadas»<br>`sumas-y-restas-sin-llevadas` | 1.er ciclo | 1.er ciclo | 1 | aula, obra | R | Teclear un número | A.3.2, A.4.1 | — | `sumar-y-restar-hasta-20` |
| ★ Dobles y mitades<br>«los dobles y las mitades»<br>`dobles-y-mitades` | 1.er ciclo | 1.er ciclo | 1 | panaderia, obra | T R | Teclear un número | A.3.1 | — | `sumar-y-restar-hasta-20` |
| ★ Sumar y restar de cabeza hasta 100<br>«las cuentas de cabeza hasta 100»<br>`sumar-y-restar-de-cabeza-hasta-100` | principal | 3.º T1 | 1 | obra, aula | R T | Teclear un número | A.3.1, A.3.4 | sin criterio | `sumar-y-restar-hasta-20`, `sumas-y-restas-sin-llevadas` |
| ★ Lo que falta hasta 100 y hasta 1 000<br>«las cuentas de lo que falta»<br>`completar-a-100-y-a-1000` | práctica | 3.º T1 | 1 | obra, aula, mapa | R G | Teclear un número | A.3.1, A.4.3 | sin criterio | `sumar-y-restar-de-cabeza-hasta-100` |
| ◆ Sumar y restar decenas, centenas y millares completos<br>«las cuentas con ceros»<br>`sumar-y-restar-con-ceros` | práctica | 3.º T1 | 1 | obra, aula | R | Teclear un número | A.3.1, A.4.1 | sin criterio | `sumar-y-restar-de-cabeza-hasta-100`, `leer-y-descomponer-hasta-9999` |
| ★ Suma con llevadas hasta 999<br>«las sumas con llevadas»<br>`suma-con-llevadas-hasta-999` | práctica | 3.º T1 | 1 | aula | R | Teclear un número | A.3.4, A.4.1 | sin criterio | `sumas-y-restas-sin-llevadas`, `sumar-y-restar-de-cabeza-hasta-100` |
| ★◆ Resta con llevadas hasta 999<br>«las restas con llevadas»<br>`resta-con-llevadas-hasta-999` | principal | 3.º T1 | 1 | aula | R T | Teclear un número | A.3.4, A.4.1 | sin criterio | `suma-con-llevadas-hasta-999` |
| ◆ Sumas y restas con números de cuatro cifras<br>«las cuentas de cuatro cifras»<br>`sumar-y-restar-hasta-9999` | principal | 4.º T1 | 1 | papeleria, caja-de-ahorros, aula | T R | Teclear un número | A.3.4, A.4.1 | 5.2 | `resta-con-llevadas-hasta-999`, `leer-y-descomponer-hasta-9999` |
| ◆ Sumar y restar 9, 11, 19 y 99 de cabeza<br>«los trucos del 9, el 11 y el 99»<br>`calculo-mental-por-compensacion` | práctica | 4.º T1 | 1 | obra, aula | R | Teclear un número | A.3.1 | sin criterio | `sumar-y-restar-con-ceros` |
| ◆ Estimar antes de calcular<br>«las cuentas aproximadas»<br>`estimar-una-cuenta` | práctica | 4.º T1 | 1 | papeleria, ultramarinos, tablon | T P | Elegir entre opciones | A.2.2, A.3.7 | 2.2 | `redondear`, `suma-con-llevadas-hasta-999` |
| ★ ¿Me llega?<br>«las cuentas de si llega»<br>`me-llega` | práctica | 3.º T1 | 1 | mapa, papeleria | G T | Elegir entre opciones | A.2.2, A.3.7, D.2.1 | 5.2 | `sumar-y-restar-de-cabeza-hasta-100` |

**Multiplicar**

| Destreza | Tipo | Plan | Cap. | Lugares | Entra | Responde | Saberes | Criterios | Antes hace falta |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ★◆ Filas por columnas: el de las bandejas y los bancales<br>«las bandejas y los bancales»<br>`filas-por-columnas` | principal | 3.º T1 | 1 | panaderia, huerto, mapa | T G | Llenar o marcar en un dibujo | A.3.3, C.4.2 | 1.2 (+ 6.2 practicado) | `contar-a-saltos`, `sumas-y-restas-sin-llevadas` |
| ★◆ Las tablas del 2, del 5 y del 10<br>«las tablas del 2, del 5 y del 10»<br>`tablas-del-2-5-y-10` | principal | 3.º T1 | 1 | panaderia, aula, obra | T R | Teclear un número | A.3.3, A.4.3 | 5.2 (+ 6.2 practicado) | `filas-por-columnas`, `dobles-y-mitades` |
| ★◆ Las tablas del 3, del 4 y del 6<br>«las tablas del 3, del 4 y del 6»<br>`tablas-del-3-4-y-6` | principal | 3.º T2 | 1 | panaderia, papeleria, aula, obra | T R | Teclear un número | A.3.3, A.4.3 | 5.2 (+ 6.2 practicado) | `tablas-del-2-5-y-10` |
| ◆ Las tablas del 7, del 8 y del 9<br>«las tablas del 7, del 8 y del 9»<br>`tablas-del-7-8-y-9` | principal | 3.º T2 (y 4.º T1) | 1 | comedor, panaderia, aula, obra | T R | Teclear un número | A.3.3, A.4.3 | 5.2 (+ 6.2 practicado) | `tablas-del-3-4-y-6` |
| El doble, el triple y la mitad<br>«los dobles, triples y mitades»<br>`doble-triple-y-mitad` | práctica | 3.º T2 | 2 | panaderia, obra | T R | Teclear un número | A.3.1 | 5.2 | `dobles-y-mitades`, `tablas-del-2-5-y-10` |
| ◆ Multiplicar por 10, por 100 y por 1 000<br>«las cuentas por 10, 100 y 1 000»<br>`multiplicar-por-10-100-y-1000` | práctica | 3.º T2 (y 4.º T1) | 1 | papeleria, obra | T R | Teclear un número | A.3.1, A.4.1 | 5.2 | `leer-y-descomponer-hasta-9999`, `tablas-del-2-5-y-10` |
| ◆ Multiplicar por una cifra<br>«las cuentas por una cifra»<br>`multiplicar-por-una-cifra` | principal | 3.º T2 (y 4.º T1) | 1 | papeleria, comedor, aula | T R | Teclear un número | A.3.4, A.4.1 | 5.2 | `tablas-del-7-8-y-9`, `suma-con-llevadas-hasta-999`, `multiplicar-por-10-100-y-1000` |
| ◆ Multiplicar por dos cifras<br>«las cuentas por dos cifras»<br>`multiplicar-por-dos-cifras` | principal | 4.º T1 | 1 | papeleria, ultramarinos, aula | T R | Teclear un número | A.3.4 | 5.2 | `multiplicar-por-una-cifra` |
| Trucos para multiplicar: cambiar el orden y partir la cuenta<br>«los trucos para multiplicar»<br>`trucos-para-multiplicar` | práctica | 4.º T1 | 4 | taller-del-robot, aula, obra | R | Teclear un número | A.3.4, D.3.1 | 6.1 | `tablas-del-7-8-y-9`, `multiplicar-por-10-100-y-1000` |

**Dividir**

| Destreza | Tipo | Plan | Cap. | Lugares | Entra | Responde | Saberes | Criterios | Antes hace falta |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ★◆ Repartir en cajas y bolsas, con lo que sobra<br>«los repartos en cajas y bolsas»<br>`repartir-en-cajas-con-resto` | principal | 3.º T2 | 1 | panaderia, papeleria, comedor, mapa | T G | Llenar o marcar en un dibujo | A.3.4, A.4.3 | 5.2, 1.2 | `tablas-del-2-5-y-10`, `filas-por-columnas` |
| ◆ Dividir entre una cifra<br>«las divisiones entre una cifra»<br>`dividir-entre-una-cifra` | principal | 4.º T2 | 1 | panaderia, comedor, parada-del-autobus, aula | T R | Teclear un número | A.3.4, A.4.3 | 5.2 | `multiplicar-por-una-cifra`, `repartir-en-cajas-con-resto`, `resta-con-llevadas-hasta-999` |
| ◆ Comprobar una división<br>«las pruebas de la división»<br>`prueba-de-la-division` | práctica | 4.º T2 | 1 | papeles-con-trampa, aula | G R | Teclear un número | A.2.5, A.4.3 | 2.3 | `repartir-en-cajas-con-resto`, `tablas-del-7-8-y-9` |

**Fracciones**

| Destreza | Tipo | Plan | Cap. | Lugares | Entra | Responde | Saberes | Criterios | Antes hace falta |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Medios y cuartos<br>«los medios y los cuartos»<br>`medios-y-cuartos` | principal | 3.º T2 | 2 | comedor, carniceria, fruteria | T | Partes iguales | A.2.4 | 6.1 | `dobles-y-mitades` |
| Fracciones: leerlas, escribirlas y pintarlas<br>«las fracciones»<br>`fracciones-hasta-doceavos` | principal | 4.º T2 | 2 | comedor | T | Partes iguales | A.2.4 | 6.1 | `medios-y-cuartos` |
| ¿Qué fracción es mayor?<br>«las comparaciones de fracciones»<br>`comparar-fracciones` | principal | 4.º T2 | 2 | carniceria, comedor | T | Elegir entre opciones | A.4.2, A.2.4 | 6.1 | `fracciones-hasta-doceavos` |
| La mitad, un tercio y un cuarto de una cantidad<br>«las fracciones de una cantidad»<br>`fraccion-de-una-cantidad` | práctica | 4.º T2 | 2 | fruteria, carniceria | T | Teclear un número | A.3.1, A.2.4 | 5.2 | `medios-y-cuartos`, `tablas-del-3-4-y-6` |

**Dinero**

| Destreza | Tipo | Plan | Cap. | Lugares | Entra | Responde | Saberes | Criterios | Antes hace falta |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ★ Pagar y dar la vuelta con euros enteros<br>«las cuentas con euros enteros»<br>`euros-enteros` | 1.er ciclo | 1.er ciclo | 1 | panaderia, papeleria | T | Poner monedas | A.5.1, A.3.2 | — | `sumas-y-restas-sin-llevadas` |
| ★ Juntar una cantidad con monedas<br>«los pagos con monedas»<br>`juntar-una-cantidad-con-monedas` | práctica | 3.º T1 | 1 | panaderia, papeleria | T | Poner monedas | A.5.1 | 5.2 | `euros-enteros` |
| ★◆ Dar la vuelta<br>«las vueltas»<br>`dar-la-vuelta` | principal | 3.º T1 (y 4.º T1) | 1 | panaderia, papeleria | T | Poner monedas | A.5.1, A.3.1 | 5.2 | `juntar-una-cantidad-con-monedas`, `completar-a-100-y-a-1000` |
| Hacer la cuenta de un tique<br>«las cuentas del tique»<br>`el-tique` | práctica | 3.º T3 | 2 | fruteria, carniceria, ultramarinos | T | Teclear un número | A.5.1 | 5.2 | `juntar-una-cantidad-con-monedas`, `suma-con-llevadas-hasta-999` |
| Ingresos, gastos y ahorro: la hucha del cole<br>«las cuentas de la hucha»<br>`ingresos-gastos-y-ahorro` | principal | 4.º T1 | 2 | caja-de-ahorros | T | Teclear un número | A.5.1 | 5.2 | `el-tique`, `resta-con-llevadas-hasta-999` |
| ¿Qué oferta conviene?<br>«las cuentas de las ofertas»<br>`comparar-ofertas` | práctica | 4.º T3 | 4 | ultramarinos | T | Elegir entre opciones | A.5.1, A.2.2 | 5.2 | `el-tique`, `multiplicar-por-una-cifra` |

**Problemas y comprobaciones**

| Destreza | Tipo | Plan | Cap. | Lugares | Entra | Responde | Saberes | Criterios | Antes hace falta |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Problemas de juntar y de quitar con números pequeños<br>«los problemas fáciles»<br>`problemas-de-juntar-y-quitar-faciles` | 1.er ciclo | 1.er ciclo | 2 | tablon | P | Teclear un número | A.3.3, D.2.3, A.4.3 | — | `sumas-y-restas-sin-llevadas` |
| ★◆ ¿Qué operación es?<br>«las operaciones de los problemas»<br>`que-operacion-es` | principal | 3.º T1 (y 4.º T2) | 1 | tablon | P | Elegir entre opciones | A.3.2, A.3.5 | 1.1 | `problemas-de-juntar-y-quitar-faciles` |
| ★◆ Problema de un paso<br>«los problemas de un paso»<br>`problema-de-un-paso` | principal | 3.º T1 | 1 | tablon, seno-de-apoyo | P | Teclear un número | A.3.2, A.3.5, A.3.7, C.4.2 | 2.2, 1.2 | `que-operacion-es`, `sumar-y-restar-de-cabeza-hasta-100` |
| ◆ Problema de repartir y de hacer grupos<br>«los problemas de repartir»<br>`problema-de-repartir-y-agrupar` | principal | 3.º T2 | 1 | tablon | P | Teclear un número | A.3.2, A.4.3, A.3.5, C.4.2 | 2.2, 1.2 | `problema-de-un-paso`, `repartir-en-cajas-con-resto` |
| El dato que sobra y el dato que falta<br>«los datos que sobran o faltan»<br>`dato-que-sobra-o-falta` | práctica | 3.º T2 | 2 | tablon | P | Elegir entre opciones | A.3.7, A.3.5 | 1.1 | `problema-de-un-paso` |
| ◆ Problema de dos pasos, con pregunta intermedia<br>«los dos pasos con ayuda»<br>`problema-de-dos-pasos-guiado` | práctica | 3.º T3 | 1 | tablon | P | Ordenar con clics | A.3.5, A.3.2 | 2.1, 2.2 | `problema-de-un-paso`, `tablas-del-3-4-y-6` |
| ◆ Problema de dos pasos, sin ayuda<br>«los problemas de dos pasos»<br>`problema-de-dos-pasos` | principal | 4.º T1 | 1 | tablon | P | Teclear un número | A.3.5, A.3.2, A.4.3, C.4.2 | 2.1, 2.2 | `problema-de-dos-pasos-guiado`, `problema-de-repartir-y-agrupar` |
| ◆ Problema con el dato escondido<br>«los problemas del dato escondido»<br>`problema-con-el-dato-escondido` | principal | 4.º T2 | 1 | tablon, seno-de-apoyo | P | Teclear un número | A.3.2, A.4.3, C.4.2, A.3.5 | 2.2, 1.2 | `problema-de-un-paso`, `resta-con-llevadas-hasta-999` |
| Problemas de el doble, el triple y la mitad<br>«los problemas de doble y mitad»<br>`problemas-de-doble-triple-y-mitad` | práctica | 4.º T2 | 3 | tablon | P | Teclear un número | A.3.2, A.3.4 | 2.2 | `doble-triple-y-mitad`, `problema-de-repartir-y-agrupar` |
| ¿Cuántas combinaciones salen?<br>«las combinaciones»<br>`combinaciones` | práctica | 4.º T2 | 4 | tablon, churreria | P T | Teclear un número | A.3.2, A.1.1 | 2.2 | `tablas-del-3-4-y-6` |
| Pedido abierto: vale más de una solución<br>«los pedidos abiertos»<br>`pedido-abierto` | práctica | 3.º T2 | 1 | tablon, biblioteca, ultramarinos, recinto-ferial | P | Llenar o marcar en un dibujo | A.3.6, A.5.1 | 2.2 | `me-llega`, `problema-de-un-paso` |
| Redactar un pedido para el tablón<br>«los pedidos para el tablón»<br>`redactar-un-pedido` | práctica | 3.º T3 (y 4.º T3) | 3 | biblioteca, tablon, capa-de-aula | P A | Redactar un pedido | D.2.2 | 3.2 | `problema-de-un-paso`, `que-operacion-es` |
| ★◆ ¿Cuela? Revisar una cuenta<br>«los papeles con trampa»<br>`cuela-cuentas` | práctica | 3.º T2 (y 4.º T1) | 1 | papeles-con-trampa, ultramarinos | G T | Elegir entre opciones | A.2.5, D.3.1, D.4.2 | 2.3 (4.º), 4.2 | `sumar-y-restar-de-cabeza-hasta-100` |
| La calculadora: para comprobar y para explorar<br>«las cuentas con calculadora»<br>`la-calculadora` | práctica | 4.º T1 | 4 | taller-del-robot, papeles-con-trampa | T G | Teclear un número | D.4.2, A.2.5 | 4.2, 2.3 | `cuela-cuentas`, `multiplicar-por-una-cifra` |
| Contar cómo lo has hecho<br>`contar-como-lo-has-hecho` | maestro | 3.º T1 (y 4.º T1) | 1 | capa-de-aula | A | Fuera de la pantalla | A.2.6 | 6.2 | — |
| Siempre, a veces o nunca<br>`siempre-a-veces-o-nunca` | maestro | 3.º T1 (y 4.º T3) | 1 | capa-de-aula, observatorio | A | Fuera de la pantalla | A.3.8 | 3.1 | — |
| Investigaciones abiertas del Observatorio<br>`investigaciones-del-observatorio` | maestro | 4.º T3 | 6 | observatorio, capa-de-aula | A | Fuera de la pantalla | A.3.6, A.3.8, E.3.1 | 3.1, 3.2 | — |

**Medida**

| Destreza | Tipo | Plan | Cap. | Lugares | Entra | Responde | Saberes | Criterios | Antes hace falta |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ¿Qué se mide y con qué?<br>«los instrumentos de medir»<br>`que-se-mide-y-con-que` | práctica | 3.º T3 | 3 | pista, ferreteria | T | Elegir entre opciones | B.1.1, B.1.2 | 5.2 | — |
| ¿Esa medida puede ser?<br>«las medidas que no cuelan»<br>`cuela-medidas` | práctica | 3.º T3 | 3 | ferreteria, punto-limpio, papeles-con-trampa | T G | Elegir entre opciones | B.3.3 | 5.1 | `que-se-mide-y-con-que` |
| Medir con la regla y con la cinta<br>«las medidas con regla y cinta»<br>`medir-con-regla-y-cinta` | principal | 3.º T3 | 3 | ferreteria, pista | T | La regla y la cinta | B.2.2, B.1.2 | 5.2 | `que-se-mide-y-con-que` |
| Medir a pasos y con cuadrícula<br>«las medidas a pasos y cuadros»<br>`medir-a-pasos-y-con-cuadricula` | práctica | 3.º T3 | 3 | huerto, pista | T | Llenar o marcar en un dibujo | B.2.1 | 5.1 | — |
| Pesar en la balanza: kilos y gramos<br>«los pesos en la balanza»<br>`pesar-en-la-balanza` | principal | 3.º T3 | 2 | fruteria | T | La balanza | B.2.2, B.1.2 | 5.2 | `leer-y-descomponer-hasta-9999`, `medios-y-cuartos` |
| El precio por kilo<br>«los precios por kilo»<br>`precio-por-kilo` | práctica | 3.º T3 | 2 | fruteria, carniceria | T | Teclear un número | A.5.1, B.1.2 | 5.1 | `medios-y-cuartos`, `dobles-y-mitades`, `juntar-una-cantidad-con-monedas` |
| Litros y mililitros: la jarra<br>«los litros de la jarra»<br>`leer-la-jarra` | práctica | 3.º T3 | 2 | comedor, churreria | T | La jarra | B.1.2, B.2.2 | 5.2 | — |
| Estimar largos, pesos y capacidades<br>«las medidas a ojo»<br>`estimar-medidas` | práctica | 3.º T3 | 2 | fruteria, pista, churreria | T | Elegir entre opciones | B.3.2 | 5.1 | — |
| De kilómetros a metros y de metros a centímetros<br>«los metros y los centímetros»<br>`cambiar-de-unidad-longitud` | principal | 4.º T3 | 3 | pista, ferreteria | T | Teclear un número | B.3.1, B.1.2 | 5.1 | `medir-con-regla-y-cinta`, `multiplicar-por-10-100-y-1000` |
| De kilos a gramos y de litros a mililitros<br>«los kilos, gramos y mililitros»<br>`cambiar-de-unidad-masa-y-capacidad` | práctica | 4.º T3 | 2 | fruteria, comedor, churreria, almazara | T | Teclear un número | B.3.1, B.1.2 | 5.1 | `pesar-en-la-balanza`, `leer-la-jarra`, `multiplicar-por-10-100-y-1000` |
| Comparar y ordenar medidas<br>«las medidas en orden»<br>`comparar-y-ordenar-medidas` | práctica | 4.º T3 | 3 | ferreteria, almazara | T | Ordenar con clics | B.3.1 | 5.1 | `cambiar-de-unidad-longitud`, `cambiar-de-unidad-masa-y-capacidad` |
| Cortar listones a medida<br>«los listones a medida»<br>`cortar-a-medida` | práctica | 4.º T3 | 3 | ferreteria | T | Teclear un número | B.3.1, B.1.2, A.3.4 | 5.1 | `cambiar-de-unidad-longitud`, `repartir-en-cajas-con-resto` |
| El ángulo recto: más abierto o más cerrado<br>«los ángulos rectos»<br>`el-angulo-recto` | práctica | 4.º T3 | 3 | pista | T | Elegir entre opciones | B.1.1, C.1.3 | 6.1 | `lineas-paralelas-y-perpendiculares` |

**Tiempo**

| Destreza | Tipo | Plan | Cap. | Lugares | Entra | Responde | Saberes | Criterios | Antes hace falta |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ★ El reloj: las horas en punto y las horas y media<br>«las horas en punto y las medias»<br>`reloj-en-punto-y-media` | 1.er ciclo | 1.er ciclo | 1 | conserjeria | T G | Poner la hora | B.1.5, B.1.4 | — | — |
| ★◆ Leer el reloj y duraciones sencillas<br>«las horas del reloj»<br>`leer-el-reloj-y-duraciones` | práctica | 3.º T1 (y 4.º T1) | 1 | conserjeria, mapa | T G | Poner la hora | B.1.3, B.2.2 | 5.2 | `reloj-en-punto-y-media` |
| El calendario: días, semanas y meses<br>«las cuentas del calendario»<br>`calendario` | práctica | 3.º T3 | 2 | conserjeria | T G | Teclear un número | B.1.3 | 5.2 | `tablas-del-7-8-y-9` |
| Horarios: cuánto dura y a qué hora llega<br>«los horarios del autobús»<br>`horarios-y-duraciones` | principal | 4.º T3 | 4 | parada-del-autobus, conserjeria | T | Teclear un número | B.1.3, D.1.1 | 5.2 | `leer-el-reloj-y-duraciones`, `resta-con-llevadas-hasta-999` |

**Geometría y espacio**

| Destreza | Tipo | Plan | Cap. | Lugares | Entra | Responde | Saberes | Criterios | Antes hace falta |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ★◆ Vallar el huerto: el borde en la cuadrícula<br>«las vallas del huerto»<br>`perimetro-en-cuadricula` | práctica | 3.º T2 | 1 | huerto | G | Llenar o marcar en un dibujo | C.4.1, B.2.1, A.3.4 | 5.1 | `sumar-y-restar-de-cabeza-hasta-100` |
| El perímetro: el borde de una figura<br>«los bordes de las figuras»<br>`perimetro-de-figuras` | práctica | 3.º T3 (y 4.º T3) | 3 | ferreteria | T | Teclear un número | C.4.1 | 5.1 | `perimetro-en-cuadricula`, `suma-con-llevadas-hasta-999` |
| Figuras planas: lados y vértices<br>«las figuras planas»<br>`figuras-planas` | principal | 3.º T3 | 3 | pista | T | Elegir entre opciones | C.1.1, C.1.3 | 6.1 | — |
| Líneas paralelas, perpendiculares y oblicuas<br>«las paralelas y perpendiculares»<br>`lineas-paralelas-y-perpendiculares` | práctica | 3.º T3 | 3 | pista | T | Llenar o marcar en un dibujo | C.2.1, C.1.3 | 6.1 | — |
| Cajas y botes: caras, aristas y vértices<br>«las cajas y los botes»<br>`cuerpos-geometricos` | práctica | 3.º T3 | 3 | ferreteria, taller-del-robot | T | Cajas y botes | C.1.1, C.1.4, C.1.3 | 6.1 | `figuras-planas` |
| Armar figuras con piezas<br>«las figuras con piezas»<br>`armar-figuras` | práctica | 4.º T3 | 3 | ferreteria | T | Llenar o marcar en un dibujo | C.1.2, C.1.4 | 5.1 | `figuras-planas` |
| Simetría: la otra mitad del azulejo<br>«las simetrías»<br>`simetria` | principal | 3.º T3 | 3 | taller-de-azulejos, recinto-ferial | T | El azulejo | C.3.1, C.3.2, C.4.3 | 5.1 | — |
| Cenefas: repetir y trasladar<br>«las cenefas»<br>`cenefas-y-traslaciones` | práctica | 3.º T3 | 3 | taller-de-azulejos | T | El azulejo | C.3.1, C.3.2, C.4.3, D.1.1 | 5.1 | `simetria`, `series-y-patrones` |
| Órdenes con flechas: el circuito<br>«las órdenes con flechas»<br>`ordenes-con-flechas` | principal | 3.º T3 | 3 | pista | T | Las flechas | C.2.2, D.4.1 | 4.1 | — |
| Seguir un itinerario en el plano<br>«los caminos en el plano»<br>`itinerarios-en-el-plano` | principal | 4.º T3 | 4 | parada-del-autobus | T | El plano | C.2.3, C.2.2 | 5.2 | `ordenes-con-flechas`, `lineas-paralelas-y-perpendiculares` |
| Programar y corregir programas<br>«los programas del robot»<br>`programar-y-corregir` | principal | 4.º T3 | 4 | taller-del-robot | T | El programa | D.4.1, C.2.2 | 4.1 | `ordenes-con-flechas` |
| Dibujar figuras con regla y escuadra, en papel<br>`dibujar-con-regla-y-escuadra` | maestro | 4.º T3 | 3 | capa-de-aula, ferreteria | A | Fuera de la pantalla | C.1.2 | 5.1 | — |

**Series, igualdades y programas**

| Destreza | Tipo | Plan | Cap. | Lugares | Entra | Responde | Saberes | Criterios | Antes hace falta |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Series: ¿qué viene después?<br>«las series»<br>`series-y-patrones` | práctica | 3.º T2 | 2 | conserjeria, mapa, taller-de-azulejos | T G | Teclear un número | D.1.1 | 6.1, 3.1 | `contar-a-saltos` |
| ★◆ Igualdad con hueco<br>«las igualdades con hueco»<br>`igualdad-con-hueco` | práctica | 3.º T2 (y 4.º T2) | 1 | aula, obra, caja-de-ahorros | R T | Teclear un número | D.3.2, A.4.3 | 6.1 | `sumar-y-restar-de-cabeza-hasta-100`, `tablas-del-3-4-y-6` |
| ¿Es igual o no es igual?<br>«los signos igual y distinto»<br>`igual-o-no-es-igual` | práctica | 4.º T2 | 2 | caja-de-ahorros | T | Elegir entre opciones | D.3.1, D.3.3 | 6.1 | `igualdad-con-hueco`, `comparar-y-ordenar-hasta-9999` |

**Datos y azar**

| Destreza | Tipo | Plan | Cap. | Lugares | Entra | Responde | Saberes | Criterios | Antes hace falta |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ★ Leer un gráfico de barras<br>«los gráficos de barras»<br>`leer-un-grafico-de-barras` | práctica | 3.º T2 (y 4.º T3) | 1 | panaderia, mapa, ayuntamiento | G | Teclear un número | E.1.1, E.3.1, D.2.1 | 5.2 (+ 6.2 practicado) | `sumar-y-restar-de-cabeza-hasta-100`, `tablas-del-3-4-y-6` |
| Leer tablas y pictogramas<br>«las tablas y los pictogramas»<br>`leer-tablas-y-pictogramas` | práctica | 3.º T3 | 2 | mapa, papeleria | G T | Teclear un número | E.1.1, D.2.1 | 5.2 (+ 6.2 practicado) | `tablas-del-2-5-y-10` |
| Recontar y hacer el gráfico<br>«los recuentos y los gráficos»<br>`recontar-y-hacer-el-grafico` | principal | 3.º T3 (y 4.º T3) | 3 | biblioteca, ayuntamiento, mapa | T G | Construir un gráfico | E.1.2, E.1.3 | 1.2 (+ 6.2 practicado) | `leer-un-grafico-de-barras` |
| La moda: lo que más se repite<br>«los datos que más se repiten»<br>`la-moda` | práctica | 4.º T3 | 3 | biblioteca, mapa, ayuntamiento | T G | Elegir entre opciones | E.1.4 | 5.2 (+ 6.2 practicado) | `leer-un-grafico-de-barras` |
| Comparar dos gráficos y sacar conclusiones<br>«las comparaciones de gráficos»<br>`comparar-dos-graficos` | principal | 4.º T3 | 5 | radio, punto-limpio | T | Dos gráficos | E.1.5, E.3.1, E.1.1 | 3.1, 5.2 (+ 6.2 practicado) | `leer-un-grafico-de-barras`, `resta-con-llevadas-hasta-999` |
| Seguro, posible o imposible: la tómbola<br>«las bolas de la tómbola»<br>`seguro-posible-imposible` | principal | 3.º T3 | 2 | mercadillo, recinto-ferial | T | El bombo de la tómbola | E.2.2, E.2.1 | 3.1 | — |
| ¿Qué es más probable?<br>«las probabilidades del bombo»<br>`mas-probable-o-menos-probable` | práctica | 4.º T3 | 2 | mercadillo, recinto-ferial | T | El bombo de la tómbola | E.2.3, E.2.1 | 3.1 | `seguro-posible-imposible` |

**Equipo y actitud (capa de aula)**

| Destreza | Tipo | Plan | Cap. | Lugares | Entra | Responde | Saberes | Criterios | Antes hace falta |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Pedir ayuda después de intentarlo<br>`pedir-ayuda-cuando-hace-falta` | maestro | 3.º T1 (y 4.º T1) | 1 | seno-de-apoyo, capa-de-aula | A | Fuera de la pantalla | F.1.1, F.1.3 | 7.1 | — |
| Elegir encargo, volver a intentarlo y hacer la revancha<br>`la-revancha-y-el-hueso` | maestro | 3.º T1 (y 4.º T1) | 1 | capa-de-aula, seno-de-apoyo | A | Fuera de la pantalla | F.1.2, F.1.3 | 7.2 | — |
| El problema del día por equipos de cuatro<br>`el-problema-del-dia-por-equipos` | maestro | 3.º T1 (y 4.º T1) | 1 | capa-de-aula | A | Fuera de la pantalla | F.2.1, F.2.2, F.2.3, F.2.5, F.2.6 | 8.1, 8.2 | — |
| Las matemáticas de cada oficio<br>`las-matematicas-de-cada-oficio` | maestro | 3.º T2 (y 4.º T2) | 1 | capa-de-aula | A | Fuera de la pantalla | F.2.4 | 8.1 | — |
| La patrulla del agua: repartirse las tareas<br>`la-patrulla-del-agua` | maestro | 4.º T3 | 5 | punto-limpio, capa-de-aula | A | Fuera de la pantalla | F.2.7, E.1.5 | 8.2 | — |

---

## 10. Lo que ha salido al detallar

### 10.1 Decisiones tomadas en esta sección (supuesto, para revisar)

1. **Trece bloques** en lugar de los seis sentidos oficiales, porque «multiplicar» o «dinero» dicen más a un niño y a un maestro que «sentido numérico». El sentido oficial se saca del código del saber.
2. **Tres escalones por destreza y el oro en el tercero,** como pide el paquete mínimo del apartado 12.2. Lo que queda por debajo del primer escalón es otra destreza, con su nombre.
3. **Un criterio de evidencia por destreza, dos como mucho.** Así el informe no reparte la misma respuesta entre cuatro criterios.
4. **La plaza de «práctica» o «principal»** se ha decidido por dos reglas: lo que el concepto ya había fijado para la primera calle se respeta, y en lo demás es principal lo que ocupa semanas de aula y tiene escalones claros.
5. **Nueve destrezas de 1.er ciclo:** las cuatro de la primera calle y cinco más, para que las destrezas principales de la calle tengan a dónde bajar.
6. **Las destrezas del maestro también están en el mapa,** con tipo propio. Sin ellas, cinco criterios y doce saberes no tendrían dónde anotarse y la cobertura se comprobaría a medias.
7. **Los problemas se han partido por tipo de situación,** no por operación, como manda el concepto: un paso, repartir y agrupar, dato escondido, doble y mitad, combinaciones, dos pasos.
8. **Los ejemplos de azar no usan colores** (bolas con estrella y bolas lisas), por la regla del concepto de no usar el color como único dato.
9. **Las dos listas de la primera calle se guardan dos veces:** como marca en cada destreza y escritas en la cabecera. Es redundante a propósito, para que se lean de un vistazo; la herramienta vigila que no se descuadren.
10. **«En 4.º» va en todas las destrezas del plan de 3.º que se corrigen solas,** con el papel que tienen en 4.º (principal o de práctica si vuelven; previa si no), en el formato que ya lee el motor de dominio (`enCuarto`). Con este cambio, el mapa coincide con el mapa de ejemplo del motor, que seguía las dos listas del concepto (documento 04, apartado 9).
11. **El ejemplo resuelto va en estilo tradicional** (decisión 9 de Pablo). Se han reescrito los cuatro ejemplos que tenían forma de escalera hacia arriba (dar la vuelta en los escalones 2 y 3, leer el reloj y los horarios en el 3). La cabecera lo dice (`ejemplo_resuelto`) y el ABN queda como opción del montaje, que no entra en la primera calle.
12. **«Cuarto y mitad» son 750 g** (decisión 15 de Pablo, lectura provisional: tres cuartos de kilo, un cuarto más medio). Está en los límites del mapa (`limites.cuarto_y_mitad`), solo para la calle 2, siempre en gramos y sin confirmar. En el mapa no salía en ningún texto, ni con ese valor ni con otro, así que no había nada que corregir; la herramienta impide escribirlo hasta que Pablo lo confirme.
13. **La lista de 4.º tiene 30 destrezas, como fija el apartado 12.2 del concepto** (10 principales, 10 de práctica y 10 previas de 3.º), aunque el encargo de esta tarea hablaba de «unas 24».
14. **Algunas destrezas que vuelven en 4.º traen los números de 4.º de su escalón alto** (dar la vuelta con 20 € y 50 €, el «¿cuela?» con una multiplicación por dos cifras, la igualdad con hueco con números de cuatro cifras), en el campo `cuarto` del escalón 3. Las demás no cambian de números en 4.º.
15. **Un solo nombre corto por destreza, en plural y con artículo,** que sirve a la vez para el timbre («Ya te salen las vueltas»), el hueso («Tu hueso de hoy: las vueltas») y el resguardo («Mi hueso de hoy: las vueltas»). Va en el campo `nombre_corto`, que es el que ya lee el motor de dominio para el resguardo y el informe. Se cuenta con los espacios y el tope son 32 letras (documento 06, apartado 4.2); el documento 05 pedía «seis palabras como mucho», y las 95 cumplen las dos cosas. Las destrezas del maestro no lo llevan, porque no salen en el timbre. Los nombres son un supuesto, para que los revise Pablo.
16. **Las variantes del oro solo van en las 22 destrezas con medalla de la primera calle.** Son las que el motor necesita ya; las demás se añadirán con la ficha de su capítulo, y mientras tanto el motor no les exige variantes (su valor por defecto). Donde hay generador mandan las variantes de su escalón alto: en las tablas son «al revés» de cada tabla, que es el sentido inverso que pide el concepto («¿56 entre 7?»); en sumar y restar de cabeza, las dos que el generador marca para el oro (la suma y la resta pasando de decena). La respuesta ágil va dicha en las 40; las de 4.º que piden soltura (las tablas del 7, 8 y 9 y el cálculo con 9, 11, 19 y 99) son un supuesto.
17. **Ningún escalón «equivale» a otra destreza** (apartado 10.2, punto 13). El campo está descrito en el mapa y la herramienta lo vigila, pero repasados los 129 enlaces de prerrequisitos, en ninguno el escalón bajo de una destreza es la misma tarea que el escalón alto de su paso previo.
18. **Los vecinos con manía se apuntan en su destreza** (`vecinos_con_mania`), con los mostradores en que la traen, y la herramienta los coteja con el guion. Las dos destrezas de cálculo que llegan con vecino (sumar y restar de cabeza, con Nora; la resta con llevadas, con don Fermín) entran también por turno.

### 10.2 Puntos del concepto que no encajan entre sí

En cada uno se ha tomado la salida más conservadora y se ha seguido. Ninguno se ha arreglado en silencio.

1. **Tres destrezas de la primera calle están, según el plan, en un trimestre posterior.** El apartado 12.2 pone en la primera calle de un 3.º en el segundo trimestre el perímetro en cuadrícula, leer un gráfico de barras y la igualdad con hueco. La tabla del plan (apartado 6.2) pone perímetro y gráficos en el tercer trimestre de 3.º e igualdades con hueco en el segundo de 4.º, y la regla por defecto dice que una destreza no sale en los lugares hasta que le toca. *Salida tomada:* las tres se abren en el segundo trimestre de 3.º como práctica, en sus escalones bajos, y vuelven más tarde (los gráficos y el perímetro en el tercer trimestre; la igualdad con hueco, a fondo, en 4.º).
2. **El pedido abierto está en la primera calle y no está en las 24.** Los apartados 7 y 12.1 lo dan con la primera calle; el 12.2 no lo cuenta. *Salida tomada:* está en el capítulo 1, fuera de la lista de 24, con una nota en el mapa.
3. **La votación del nombre de la plaza (jornada 7 del capítulo 1) pide lo que la primera calle no tiene.** La acción 10 del catálogo pide recuento con palotes, subir barras y la moda. Ninguna de esas destrezas está en las 24, y «construir un gráfico» es una pieza nueva del capítulo 3. Lo mismo pasa con el pictograma del tablón de peticiones (acción 7). *Salida tomada:* recuento, gráfico y moda se entregan con la Biblioteca (capítulo 3) y los pictogramas con el capítulo 2. En la primera calle, la votación solo puede ser leer un gráfico ya hecho.
4. **El criterio 2.1 no tendría contenido en 3.º.** La tabla de criterios dice que su única evidencia son los problemas de dos pasos, «más adelante», y el plan los pone en el primer trimestre de 4.º. Pero el apartado 6.2 afirma que cada criterio de 3.º tiene contenido en los capítulos 1 a 3. *Salida tomada:* un problema de dos pasos con pregunta intermedia, de práctica, en el tercer trimestre de 3.º, como propone el documento de didáctica. El de dos pasos sin ayuda sigue en 4.º.
5. **El cálculo sin contexto no tiene criterio en la tabla del apartado 9.** Afecta a seis destrezas; dos son principales de la primera calle (sumar y restar de cabeza hasta 100 y la resta con llevadas). *Salida tomada:* se quedan sin criterio y el informe las enseña como «practicado». No se les ha inventado uno.
6. **«Dos tipos de tarea» frente a criterios con una sola destreza.** Con este mapa, en 3.º los criterios 2.1, 3.2, 4.1 y 4.2 solo tienen una destreza que se corrige sola en los capítulos 1 a 3, así que el informe nunca podría proponer grado en ellos. *Salida tomada:* ninguna; se deja como nota de la herramienta y como pregunta.
7. **La primera calle promete escalones de 1.er ciclo que no trae.** El concepto dice que quien va muy por detrás trabaja destrezas anteriores «con su nombre y su medalla», pero la primera calle solo lleva cuatro. A siete enlaces del mapa les falta el escalón previo en esa entrega (números hasta 999, comparar hasta 999, sumar y restar hasta 20, contar a saltos y problemas fáciles). *Salida tomada:* esas cinco destrezas existen en el mapa con capítulo 2; hasta entonces, a quien le falten solo se le puede bajar al primer escalón.
8. **Una acción de turno es en realidad un problema de dos pasos.** La acción 29 («47 alumnos y 3 maestras; microbuses de 20 plazas») va como turno de la Parada, pero el concepto dice que los problemas escritos van siempre al tablón. *Salida tomada:* en el turno queda la división (las plazas y las personas ya sumadas) y el problema de dos pasos, con esos mismos números, va al tablón.

9. **El concepto pide que las cuatro destrezas de los mostradores «vuelvan en 4.º» y el mapa no las marcaba;** a la vez, el mapa marcaba como «vuelve en 4.º» las tablas del 2 al 6, sumar y restar de cabeza hasta 100 y el problema de un paso, que la lista de 4.º pone como previas. Con «vuelve en 4.º», la nota de 4.º contaría las tablas del 2 al 6, que el concepto dice que no cuentan. *Salida tomada:* se sigue la lista del concepto en los dos sentidos.
10. **En 4.º, el Huerto no tiene ninguna destreza propia** y casi todos los botones de gestión traen destrezas de 3.º. *Salida tomada:* se deja así, porque cambiarlo es cambiar la lista del concepto (documento 03, apartado 11).
11. **El ejemplo de la acción 29 del concepto** («47 alumnos y 3 maestras; microbuses de 20 plazas») no pasa las reglas de los problemas del tablón: la respuesta, 3, es uno de los datos, y quien se olvida de las maestras también acierta. *Salida tomada:* el ejemplo del mapa usa 56 alumnos y 5 maestras.
12. **Tres vecinos con manía atienden en mostradores donde su destreza no sale.** El concepto dice que los repasos de cálculo entran con un vecino cuya manía los explica, y el guion (`datos/textos-calle-1.json`) manda a Nora (sumar y restar de cabeza hasta 100) y a don Fermín (resta con llevadas) a la Panadería y la Papelería, y a las mellizas Vega (tablas del 2, 5 y 10) también a la Papelería. En el mapa esas destrezas no tienen esos mostradores entre sus lugares, y los generadores que ya existen (sumar y restar de cabeza solo en la obra; las tablas del 2, 5 y 10 en la Panadería y la obra) tampoco los aceptan; sus pruebas exigen que los lugares del mapa sean los suyos. *Salida tomada:* los lugares no se tocan y cada destreza apunta su vecino y sus mostradores en `vecinos_con_mania`, que la herramienta coteja con el guion. Para que esos vecinos lleguen de verdad al mostrador, el generador de cada una tendrá que aceptar esos lugares en su turno (sección de actividades), o el guion tendrá que llevarlos a otro sitio.
13. **El escalón equivalente del documento 04 no coincide con el mapa.** El motor de dominio pone de ejemplo que el escalón 1 de «sumar y restar de cabeza» (56 + 3) es el escalón alto de «sumar y restar sin llevadas». En el mapa, el escalón alto de esta última son números de tres cifras (342 + 156); 56 + 3 es su escalón 1. Si se marcara «equivale», el motor apuntaría 56 + 3 como si fuera 342 + 156. *Salida tomada:* no se marca ninguna equivalencia. La salida buena es que el motor admita «equivale a tal escalón de tal destreza», no solo a su escalón alto (sección del motor).

Tres detalles menores, que no son contradicciones: «organizar el reparto del pan» (acción 28) pide flechas, plano y programa, piezas de los capítulos 3 y 4, así que no puede estrenarse en la Panadería; las tablas del 7, del 8 y del 9 no están en la lista de 3.º de la primera calle aunque el plan pone «todas las tablas» en el segundo trimestre (sí están en la de 4.º); y el «problema de un paso» de la primera calle incluye ya grupos iguales (el pedido de Vera, «6 mesas de 8 niños»), que el plan sitúa un trimestre después: aquí es su tercer escalón, «cuando ya se han dado las tablas».

### 10.3 Las cinco notas que imprime la herramienta

No son errores. Las tres primeras coinciden con los puntos 6, 7 y 2 de la lista anterior: los cuatro criterios de 3.º con una sola destreza, los siete escalones previos de 1.er ciclo que llegan después que la destreza que los necesita, y el pedido abierto fuera de las dos listas. Las dos últimas dicen, para cada curso, qué criterios no pueden tener nota de lo dominado con la primera calle (apartado 2.4). Si Pablo decide sobre ellos, las notas desaparecen o cambian.

---

## 11. Preguntas para Pablo

Por orden de importancia. La opción recomendada va en negrita; si no hay respuesta, se sigue con ella.

| N.º | Pregunta | Opciones |
|---|---|---|
| 1 | ¿Te vale que las tablas y las cuentas hechas en un mostrador cuenten como evidencia del criterio 5.2 (matemáticas en la vida diaria)? | **A) Sí.** B) No: solo dinero, tiempo, medida y gráficos; entonces doce destrezas de cálculo quedan sin criterio, como «practicado» |
| 2 | Seis destrezas de cálculo sin contexto no tienen criterio. ¿Lo dejamos así? | **A) Sí: medalla y «practicado».** B) Ponerles el criterio que les liga la Orden (1.1, 1.2 o 4.2), aunque no describa lo que el niño hace |
| 3 | Para proponer un grado en un criterio, ¿hacen falta dos destrezas distintas o valen dos escalones de una misma? | **A) Valen dos escalones o variantes.** B) Dos destrezas: entonces en 3.º los criterios 2.1, 3.2, 4.1 y 4.2 quedan siempre «sin datos bastantes» hasta añadir contenido |
| 4 | ¿Entran en 3.º los problemas de dos pasos con pregunta intermedia, en el tercer trimestre? | **A) Sí, como práctica.** B) No: todo lo de dos pasos a 4.º, y el criterio 2.1 de 3.º lo valoras tú |
| 5 | El pedido abierto, ¿es la destreza número 25 de la primera calle? | **A) Sí, de práctica y solo para quien tiene plata en las de base.** B) No: se entrega con el capítulo 2 |
| 6 | ¿Qué se hace con la votación del nombre de la plaza en la primera calle? | **A) Solo leer el gráfico ya hecho.** B) Adelantar «construir un gráfico» al capítulo 1: una pieza de pantalla más y dos destrezas más |
| 7 | El tercer trimestre de 3.º lleva 22 destrezas. ¿Cuáles sobran si solo hay una jornada semanal? | **Marcar tú las que tu programación deja para 4.º;** por defecto se quedan todas abiertas y el motor reparte |
| 8 | ¿Revisas la lista de principales? En 4.º hay 8, 5 y 6 por trimestre contando las de 3.º que vuelven | **Sí, con el libro delante.** Candidatas a subir a principal: la prueba de la división, el tique y el perímetro |
| 9 | ¿Programamos con la primera calle los cinco escalones de 1.er ciclo que faltan? | A) Sí: cinco destrezas más de teclear y ordenar. **B) No: se ve en el piloto cuántos los necesitan** |
| 10 | ¿Te valen los nombres de las destrezas tal como los verá el niño, y los nombres cortos del timbre y del resguardo («Ya te salen las vueltas»)? | **Revisar la lista del apartado 9;** se cambian sin coste (el identificador interno no cambia) |
| 11 | ¿Te vale la lista de 4.º de la primera calle (apartado 2.4)? | **Sí, como está en el concepto.** Si sobran, se quitan antes las de práctica |
| 12 | En 4.º, las tablas del 2 al 6 y el problema de un paso son escalón previo y no suben la nota de 4.º. ¿De acuerdo? | **A) Sí, como dice el concepto.** B) Que cuenten en el primer trimestre de 4.º, como repaso de lo de 3.º |

---

## 12. Fuentes

- Concepto del juego: `apps/matemopolis/diseno/00-concepto.md`, apartados 4.2, 6.2, 6.3, 8, 9 y 12.2.
- Decisiones de Pablo del 28 y del 29-11-2026: `apps/matemopolis/BITACORA.md`.
- Currículo oficial con códigos: `normativa-primaria-andalucia/datos/curriculo-primaria-andalucia.json` (Orden de 30 de mayo de 2023, BOJA núm. 104, Anexo II). De ahí salen los 68 saberes, los 33 criterios y el vínculo entre ellos.
- `docs/investigacion/curriculo-matematicas-segundo-ciclo-andalucia.md`: cómo se juega cada saber y qué es autocorregible.
- `docs/investigacion/mates-didactica-problemas-y-calculo.md`: la propuesta de 80 destrezas con sus prerrequisitos, los tipos de problema y el orden de los libros, que ha servido de punto de partida.
