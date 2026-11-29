# Matemópolis · 01 · Economía y reloj de la primera calle

**Resumen.** Las reglas y todos los números de la primera calle ya son un programa, jugado por alumnos robot durante 12 semanas. La promesa se cumple: el Huerto que mirando no termina, echando una mano se inaugura hacia el minuto 9 (robot medio) o el 13 (robot lento).
Con una jornada semanal, que es lo que tendrá Pablo, cuatro de las siete cotas del concepto se cumplen sin reservas (también la de que el alumno lento abra los cinco lugares y gane su título, como tarde en la jornada 8), dos salvo para el alumno rápido de una clase rápida, y una («tres momentos con dos compras posibles en cada jornada») no cabe en una calle de 20 obras: desde la semana 5 se compra una sola cosa por jornada.
La propuesta para eso está medida y lista (una obra pequeña más en cada llave de las semanas 5 a 10, 26 obras), pero no se ha pasado a los datos porque obliga a cambiar el código del barrio y el inventario de arte. Ningún contador pasa de 9 999: la hucha de la fiesta tiene ese tope.
Con dos o tres jornadas por semana, las llaves por semanas no bastan: entre un tercio y la mitad de las jornadas empiezan sin nada abierto que comprar, y fallan las cotas 5 y 6.

---

## 1. Cómo leer este documento

**«Comprobado»** quiere decir que la cuenta se ha ejecutado (el 28-11-2026 y otra vez, entera, el 29-11-2026) con los programas de esta carpeta y que cualquiera puede repetirla con las órdenes del apartado 12. **«(supuesto)»** quiere decir decisión de diseño sin medir con niños. Todo lo que sale de la simulación está comprobado como cuenta y es supuesto como predicción: los robots tardan y aciertan lo que se les ha dicho que tarden y acierten, no lo que hará una clase.

Qué hay en cada archivo:

| Archivo | Qué es |
|---|---|
| `datos/economia.json` | Todos los números, con un comentario por bloque que dice cuáles vienen del concepto y cuáles son nuevos |
| `sim/economia.js` | Las reglas, como funciones que el juego reutilizará. No tienen pantalla ni reloj propio |
| `herramientas/simular-economia.js` | Los alumnos robot y las tablas |
| `pruebas/economia.test.js` | 72 pruebas automáticas: los datos, las reglas, «la comprobación que importa» y las siete cotas |
| Este documento | Las reglas en lenguaje llano y lo que ha salido |

Palabras que se usan aquí además de las del concepto. **Obra:** cualquier cosa que se compra y tarda (abrir un lugar, una mejora, un arreglo, la pieza del solar o subir el cole de nivel). **Momento de compra:** cada vez que el niño está en el mapa con una cuadrilla libre. **Robot:** un alumno inventado que tarda unos segundos fijos por cuenta y acierta con una probabilidad fija.

---

## 2. Las reglas, en lenguaje llano

Cada regla dice de dónde sale: *(concepto)* si está en `00-concepto.md` y *(nuevo)* si se ha decidido aquí para poder programar. Lo nuevo es todo supuesto.

### 2.1 Qué se gana y en qué se gasta

| | Se gana | Se gasta | Tope |
|---|---|---|---|
| **Ladrillos** | Caja de la noche, caja de cada turno, pedidos del tablón *(concepto)* | Obras y adornos *(concepto)* | El almacén: 400 al empezar y 100 más por cada arreglo hecho *(nuevo)*. Lo que no cabe va a la hucha de la fiesta *(concepto)*, que guarda hasta 9 999 *(nuevo)* |
| **Chispas** | Solo aciertos a la primera y la revancha *(concepto)* | Cada una quita un minuto de obra *(concepto)* | El farol guarda 6; lo que no cabe va a la hucha *(concepto)*, y allí cada chispa vale 5 ladrillos *(nuevo)* |
| **Estrellas** | Hasta tres por jornada y una por cada destreza que llega a oro *(concepto)* | No se gastan: abren los niveles del cole | — |

Todas las cantidades de ladrillos acaban en 0 o en 5, y todos los precios en 0 (comprobado por una prueba). El precio más alto de la calle es 300 y el almacén, con los ocho arreglos hechos, guarda 1 200.

### 2.2 Los dos relojes

1. **La campana** cuenta los minutos de la jornada: 25 *(concepto)*. **El reloj de cada obra** cuenta lo que le falta.
2. Los dos corren solo con el juego abierto y dentro de una jornada *(concepto)*. Entre sesiones no pasa nada: ni un día ni un mes mueven una obra (comprobado por una prueba).
3. **Pensar no cuesta.** Mientras hay una cuenta delante, la pantalla está quieta, pero por debajo la obra sigue contando ese tiempo a favor del niño *(concepto)*. El programa lo hace con una sola función, «poner la partida al día»: recibe la hora desde fuera, cuenta los segundos que han pasado desde la última vez y se los quita a todas las obras en marcha.
4. Si entre dos lecturas del reloj pasan más de 2 minutos (el ordenador se durmió o alguien cerró la tapa), solo cuentan 2 *(nuevo)*. Si alguien atrasa el reloj del ordenador, no cuenta nada y se sigue desde ahí *(nuevo)*.
5. La obra nunca avanza más allá del timbre. La cuenta o el turno que estén abiertos al sonar se pueden terminar y se pagan *(concepto)*; sus chispas llegan a la obra, pero los minutos de después del timbre no.
6. Con dos cuadrillas, el reloj corre para las dos obras a la vez. Las chispas van a una sola, la que el niño elija *(concepto)*. Si la obra elegida termina y sobran chispas, van al farol y no saltan solas a la otra obra: decidir dónde se ponen es cosa del niño *(nuevo)*.

### 2.3 Abrir la jornada: lo que ha pasado «por la noche»

Al abrir una jornada nueva pasan tres cosas, siempre las mismas *(concepto)*:

1. **El adelanto de Reme:** 15 minutos menos a cada obra que quedó en marcha, una sola vez. La que tenía 15 minutos o menos aparece terminada y espera a que el niño corte la cinta.
2. Si con eso no se inaugura nada, y no quedaba nada por inaugurar de la vez anterior, **Reme regala un arreglo pequeño** (un banco, una farola o un naranjo, por turno). No cuesta ladrillos. Lo que queda por inaugurar de la vez anterior sale cuando un turno abierto al sonar el timbre se termina y sus chispas acaban una obra *(la excepción es nueva del 29-11: el concepto pide el regalo solo cuando la jornada no empieza con una inauguración)*.
3. **La caja de la noche:** 30 de los vecinos, 10 por cada tienda abierta y 5 por cada mejora. La Conserjería no cuenta como tienda *(nuevo; sale del ejemplo del concepto, donde dos tiendas dan 50)*. La primera jornada no tiene caja: se empieza con 80 ladrillos.

Una jornada cortada no es una jornada nueva: al volver se retoma con los minutos que le quedaban, sin otro adelanto y sin otra caja (comprobado por una prueba). El hueco entre el corte y la vuelta no cuenta. Topes: una jornada al día y tres por semana *(concepto)*, que el maestro o la familia pueden cambiar.

### 2.4 Comprar y construir

- Para comprar hace falta que la obra esté **abierta** por el calendario de la clase, tener los ladrillos y tener una **cuadrilla libre**. Hay una cuadrilla; la segunda llega con el nivel 2 del cole *(concepto)*.
- Con la llave, cada lugar tiene su **puesto provisional**: se puede despachar desde el primer día, a caja de puesto *(concepto)*.
- **Abrir un lugar** sube la caja de sus turnos de 30 a 50, lo mete en la caja de la noche y trae tres vecinos. **Una mejora** deja 5 ladrillos más cada noche y pide que el lugar esté abierto; la caja de los turnos de ese lugar sigue en 50 (`caja_tienda_mejorada`; el apartado 8.9 mide qué pasaría si subiera). **Un arreglo** cuenta para subir el cole de nivel, trae un vecino y amplía el almacén *(concepto)*.
- **El solar libre** pide el nivel 2 y elegir una de tres piezas, que cuestan y tardan lo mismo *(concepto y guion)*.
- **Los adornos** no usan cuadrilla, no tardan y no hacen nada *(concepto)*.
- Al comprar, el niño puede ponerle a la obra las chispas guardadas en el farol *(concepto)*.

### 2.5 Echar una mano: las chispas

Cada acierto a la primera da chispas en el acto, y cada chispa quita un minuto a la obra de la franja *(concepto)*:

| Tarea | Chispas por acierto | En total, si todo sale a la primera |
|---|---|---|
| Ronda de obra (5 cuentas) | 1 | 5 |
| Cuenta de gestión («Lo calculo yo») | 2 | 2 |
| Turno normal (5 clientes) | 2 por cliente | 10, y 2 más si hay revancha |
| Turno corto (3 clientes) | 3 por cliente | 9, y 3 más si hay revancha |
| Pedido de tres problemas | 4 por problema | 12 |
| Pedido de dos problemas | 6 por problema *(nuevo: el concepto no daba cifra)* | 12 |
| Pedido corto (un problema dibujado) | 8 | 8 |

Si no hay ninguna obra en marcha, las chispas encienden luces del farol. La revancha del final del turno, acertada a la primera, devuelve las chispas del cliente fallado, pero no cambia la caja (así sale en el ejemplo de Vera: 45 ladrillos y 10 chispas). La misión guiada del primer día, «Atiende a 3 clientes», no da chispas *(nuevo)*: si las diera, el farol llegaría lleno a la cancela y la primera obra «que tarda de verdad» se acabaría sola.

### 2.6 Lo que paga cada tarea

- **Turno:** 30 ladrillos en un puesto y 50 en un lugar abierto, igual para el turno de cinco que para el de tres *(concepto)*. Cada cliente a la primera cobra su parte entera y cada cliente corregido, la mitad *(concepto)*. El total se redondea al múltiplo de 5 más cercano *(nuevo)*: en el turno corto, tres aciertos son 50; dos y un corregido, 40; uno y dos corregidos, 35; tres corregidos, 25.
- **Pedido:** 60 ladrillos repartidos entre sus problemas (tres de 20, dos de 30 o uno de 60); el corregido cobra la mitad *(concepto)*.
- **Ronda de obra:** solo chispas *(concepto)*.
- **Cuenta de gestión:** 2 chispas, o 10 ladrillos menos cuando es la de elegir entre tres presupuestos *(la cifra es nueva)*.
- **Tope de paga completa:** cuatro turnos y dos pedidos por jornada; después, la caja es la mitad y las chispas siguen igual *(concepto)*.
- **Tamaño del turno y del pedido** *(los umbrales son nuevos)*: el motor mira la mediana propia de segundos por cliente. Por debajo de 40 segundos, turno de cinco; desde 40, turno corto. Por debajo de 36, pedido de tres problemas; de 36 a 48, de dos; desde 48, uno solo y dibujado. El maestro puede marcarlo a mano en la ficha. **Aviso:** el motor de dominio (`04-motor-de-dominio.md`) usa otros umbrales (turno corto desde 45 segundos y vuelta al normal con 30; pedido según los segundos por problema, 100 y 150) y dice que el tamaño lo decide él. Los dos juegos de umbrales cumplen las mismas cotas (apartado 8.6), así que no es un problema de economía, pero el juego tiene que leer uno solo.
- **Un tercer tamaño, apagado.** `economia.json` trae un turno de dos clientes para quien tarde mucho (`muy_corto_desde_seg_por_cuenta`), con el valor `null`: no se usa. Está para poder medir la palanca que nombra el concepto si Dani se queda atrás (apartado 7).

### 2.7 Estrellas y niveles del cole

- **Mostrador:** dos turnos bien atendidos en dos lugares distintos. Un turno está bien atendido si al menos la mitad de sus clientes salen a la primera, contando la revancha *(concepto)*.
- **Tablón:** un pedido terminado con al menos la mitad de sus problemas a la primera. En el pedido de un solo problema vale también si sale tras la primera corrección *(nuevo)*: sin esa regla, quien va despacio ganaría esta estrella un tercio menos de veces.
- **Mejora:** el hueso de la jornada anterior, a la primera. Una por jornada *(concepto)*.
- **Oro:** una por cada destreza que llega a oro *(concepto)*. La simulación no las cuenta: dependen del motor de dominio.
- **Ponerse al día** *(concepto; la tabla es nueva)*: el juego sabe cuántas estrellas tendría al empezar cada semana quien juega una jornada semanal y gana una el primer día y dos cada día siguiente: 0, 1, 3, 5, 7… Quien está por debajo gana cada estrella doble hasta alcanzar esa cifra.
- **Nivel 2:** 5 estrellas, 2 arreglos, 100 ladrillos y 60 minutos de obra. Da la segunda cuadrilla y abre el solar. **Nivel 3:** 14 estrellas, 5 arreglos, 300 ladrillos y 100 minutos. Abre la preparación de la fiesta. (Qué da cada nivel es del concepto; lo que pide es nuevo.)

### 2.8 Almacén, hucha y chocolatada

- Lo que no cabe en el almacén o en el farol va a la **hucha de la fiesta** y no se pierde *(concepto)*. La hucha guarda desde el primer día, pero solo se ve con el cole en nivel 3 *(nuevo)*.
- **La hucha no pasa de 9 999** *(nuevo)*, el número más alto del ciclo, como todos los contadores que ve el niño. Con una jornada semanal no se llega nunca: como mucho 1 450 en la jornada 12 (comprobado, 40 partidas por robot y escenario). Con dos o tres por semana, sí: el robot rápido de la clase de 30 respuestas la llena hacia la jornada 20 o 23, y a partir de ahí lo que rebosa ya no se apunta en ningún contador (la partida lo guarda aparte, en `cuenta.ladrillos_sin_sitio`, y la pantalla puede decir «la hucha está llena hasta arriba»). Es la única excepción al «nunca se pierde» del concepto, y solo la ve quien ya tiene 33 chocolatadas guardadas.
- Desde la semana 10 hay **pedidos de la fiesta** en el tablón: mientras la hucha no esté llena, su caja va entera a la hucha *(nuevo)*.
- **La chocolatada** se celebra con el cole en nivel 3, la hucha en 300 y el calendario en la semana 12 *(la cifra y la semana son nuevas; el concepto pone la fiesta en la jornada 12)*. Lo que sobra de la hucha se queda para repetirla, **una vez por jornada como mucho** *(nuevo)*: es el estreno del día. Sin ese tope, con tres jornadas semanales salían hasta 9 chocolatadas seguidas en una misma jornada y 27 en la semana 12 (comprobado con la regla anterior).

### 2.9 El calendario de la clase

Las llaves van por semanas desde la fecha de inicio que pone el maestro, no por jornadas jugadas *(concepto)*. Cada semana abre obras nuevas; la tabla está en el apartado 3. Los niveles del cole y el solar piden, además, lo suyo.

### 2.10 Sin matemáticas y al fallar

- Quien no hace cuentas recoge la caja de la noche, compra y construye a ritmo de reloj, pero no gana estrellas y el cole no pasa del nivel 1 *(concepto; comprobado: el robot que no hace cuentas tiene 8 obras de 20 en la jornada 12 y ninguna estrella)*.
- Fallar no quita nada: ni ladrillos, ni chispas, ni estrellas, ni tiempo de obra *(concepto; comprobado por una prueba)*.

---

## 3. Tablas de precios

**Regla que ha salido de ajustar** *(nueva)*: cada minuto de obra viene a costar unos 5 ladrillos. La calle entera son 20 obras, 3 520 ladrillos y 786 minutos de obra. Los números marcados con * son los del concepto.

### Por semana del calendario

| Semana | Se abre | Ladrillos | Minutos de obra | Además pide |
|---|---|---|---|---|
| 1 | Panadería de Rafa y Papelería de Yoli | 50* cada una | 2* la que se elige primero y 25 la otra | — |
| 1 | La cancela del cole | 60* | 8* | — |
| 2 | El albero del patio *(nombre provisional)* | 80 | 20 | — |
| 2 | Los naranjos del patio *(nombre provisional)* | 100 | 20 | — |
| 3 | Aula | 100* | 24* | — |
| 3 | Huerto | 240* | 24* | — |
| 3 | La fuente | 40* | 5 | — |
| 3 | El porche | 50* | 10* | — |
| 4 | El cole sube a nivel 2 | 100 | 60 | 5 estrellas y 2 arreglos |
| 5 | La pista pintada | 150 | 25 | — |
| 5 | El solar libre (quiosco, petanca o templete) | 300 | 65 | Cole en nivel 2 |
| 6 | El horno nuevo de Rafa y las estanterías de Yoli | 300 cada una | 60 | El lugar abierto |
| 7 | El reloj de la fachada y las persianas del cole *(nombres provisionales)* | 200 cada uno | 30 | — |
| 8 | La pizarra nueva del Aula y el riego del Huerto *(nombres provisionales)* | 300 cada una | 65 | El lugar abierto |
| 9 | El cole sube a nivel 3 | 300 | 100 | 14 estrellas y 5 arreglos |
| 10 | El taller de Reme *(nombre provisional)*; pedidos de la fiesta | 300 | 65 | — |
| 11 | Nada que comprar: la escena de Tachón | — | — | — |
| 12 | La chocolatada | Hucha en 300 | Sin reloj | Cole en nivel 3 |

La Conserjería está encendida y es gratis desde el primer minuto. Adornos: un banco, 20; un naranjo, 30; una farola, 40.

### Lo que se cobra

| De dónde | Ladrillos |
|---|---|
| Al empezar la partida | 80* |
| Misión «Atiende a 3 clientes» | 30* |
| Turno en un puesto provisional | 30* |
| Turno en un lugar abierto | 50* |
| Pedido del tablón | 60* |
| Caja de la noche | 30* de los vecinos, 10* por tienda abierta y 5* por mejora: de 30 a 95 |

### Dónde se aparta esta tabla de la del concepto, y por qué

| Obra | Concepto (apartado 7) | Aquí | Por qué |
|---|---|---|---|
| Arreglos desde la semana 2 | De 5 a 10 minutos | De 20 a 30 | Con 5-10, el farol pasa lleno la mitad de la jornada (apartado 8) |
| Mejoras y solar | De 15 a 25 minutos (el horno de Vera: 60 ladrillos y 18 minutos) | 300 ladrillos y 60-65 minutos | Lo mismo, y con los precios del ejemplo la calle se acaba hacia la jornada 6 |
| Subir el cole de nivel | De 40 a 60 minutos | 60 y 100 | Para que esas semanas haya una obra larga a la que echar una mano |
| La otra tienda | «Lugar corriente»: 15-25 | 25 | Así suele quedar en marcha el primer día y se inaugura al empezar el segundo, que es su estreno |

Los lugares de la semana 3, la cancela, la fuente y el porche se quedan como en el concepto: «la comprobación que importa» se hace con ellos.

---

## 4. Los alumnos robot y los escenarios

Cinco robots juegan 12 semanas de calendario con las mismas reglas que usará el juego. Cada tabla es la media de 40 partidas con azar de semilla fija: con los mismos datos sale siempre lo mismo.

| Robot | Segundos por cliente de turno | Por cuenta de ronda | Por problema | Acierta a la primera | Qué hace |
|---|---|---|---|---|---|
| Rápido | 20 | 12 | 50 | 92 % | Todo |
| Medio | 30 | 18 | 75 | 85 % | Todo. Es la Vera del concepto |
| Lento («Dani») | 60 | 36 | 150 (210 el dibujado) | 67 % | Todo, con turnos y pedidos cortos |
| No hace cuentas | — | — | — | — | Recoge, compra y mira |
| Solo acelera | — | 18 | — | 85 % | Solo rondas de obra cuando hay obra |

Los segundos son los de una clase que da unas 26 respuestas por jornada al robot medio, que es lo que sale de la jornada de Vera. En los escenarios de **30, 20 y 15 respuestas por jornada** todos los robots tardan 26/30, 26/20 o 26/15 de ese tiempo: el escenario mide una clase que va más deprisa o más despacio, no una que trabaja menos rato. El de 15 sirve también para pensar en los días de parejas, en los que la dosis de cada niño se parte por dos.

Lo que hacen todos igual (supuesto): compran en cuanto pueden; si pueden subir el cole de nivel y no les llega, ahorran para eso; alternan turno, pedido, turno, papel de Tachón, un rato suyo, ronda de obra y más turnos; no empiezan tareas nuevas en los tres últimos minutos; una cuenta corregida les lleva la mitad más de tiempo. Con eso el robot medio pasa entre el 58 y el 65 % de la jornada con una tarea delante (comprobado), que es el indicador que pide el concepto.

**Lo que la simulación no sabe.** No aprende nadie, nadie se cansa, nadie decora veinte minutos y nadie elige mal. No hay estrellas de oro. Sirve para ver órdenes de magnitud y errores gruesos, no para fijar el precio de la fuente.

---

## 5. Resultado: la comprobación que importa

Tercera jornada, las dos tiendas abiertas, 230 ladrillos guardados y 50 de la caja de la noche. El Huerto se compra hacia el minuto 2 con 24 minutos de obra (comprobado, 40 partidas por robot):

| Quién | Cuándo termina el Huerto |
|---|---|
| Mirando | No termina: al sonar el timbre le queda 1 minuto |
| Robot rápido | Minuto 7,2 de media; en el peor caso, 8,5 |
| Robot medio | Minuto 9,1 de media; en el peor caso, 11,8 |
| Robot lento | Minuto 12,8 de media; en el peor caso, 19,5 |

**Con cualquier ritmo.** Se ha repetido con diez ritmos distintos, de 20 a 120 segundos por cuenta, acertando solo el 65 % a la primera, 60 partidas cada uno. El Huerto termina siempre dentro de la jornada; el peor caso de las 600 partidas es el minuto 21,8, a dos minutos por cuenta. La promesa del concepto («mirando no termina hoy; echando una mano, sí») se cumple.

---

## 6. Resultado: las siete cotas

| N.º | Cota del concepto | ¿Se cumple? | Con qué margen |
|---|---|---|---|
| 1 | Un turno adelanta la obra al menos el doble que esperar, también a 60 segundos por cuenta y 65 % de aciertos | **Sí** | A ese ritmo, 2,7 veces. Deja de cumplirse hacia los 100 segundos por cuenta (1,9 veces a 120) |
| 2 | En la semana 8, el lento tiene al menos el 85 % de los edificios del medio | **Sí, justo** | 88-91 % con una jornada semanal; 95-100 % con dos o tres. En ladrillos la distancia es mayor: gana el 70-76 % |
| 3 | En cada jornada, tres momentos con dos o más compras posibles, y siempre algo asequible | **No** la primera parte; **sí** la segunda | Tres momentos con dos obras que se pueden pagar, como mucho en 1 jornada de cada 12. Al menos un momento así, en 5-9 de cada 12. Leyendo «compras posibles» de forma más suelta (dos obras con la llave puesta y al menos una que se puede pagar): tres momentos así, en 1 jornada de 12 como mucho; uno, en 7-10 de 12. Algo que se puede pagar, en las 12 |
| 4 | La compra más cara no pide más de dos jornadas de ahorro | **Sí** | 300 ladrillos son 1,7 jornadas del robot lento en la clase más lenta y 1,0-1,3 del medio |
| 5 | En la jornada 12 queda algo que comprar y que inaugurar; con tres jornadas por semana la calle no se agota antes de la semana 4 | Con una jornada por semana, **sí** para el lento y el medio y **no** para el rápido de la clase más rápida. Con dos o tres por semana, **no** la primera parte | Una por semana: lento y medio, en todas las partidas; el rápido con 30 respuestas termina la calle en la jornada 10 u 11. Con dos o tres por semana, la jornada 12 cae en la semana 6 o en la 4 y casi nunca queda nada abierto que comprar (0-3 % de las partidas); con tres, tampoco nada que inaugurar (0 %). La segunda parte sí: con tres por semana nadie termina la calle antes de la jornada 28 (apartado 9) |
| 6 | El farol no pasa lleno más de un tercio de la jornada | **Sí** para el lento y el medio con una jornada semanal; **no** con dos o tres | Lento, 20-24 %; medio, 24-29 %; rápido, 27-29 % y 39 % con 30 respuestas. Con dos por semana, 32-67 %; con tres, 58-82 % |
| 7 | Con una jornada semanal, el alumno lento también abre todos los lugares de la calle, y gana su título, dentro de las 12 jornadas | **Sí** | En las 40 partidas de cada robot y escenario. El lento tiene los cinco lugares abiertos en la jornada 6 (mediana) y en la 8 en la peor partida; el medio, en la 3-5 y la 6; el rápido, en la 3 y la 5. Con dos o tres por semana, en la jornada 5-8 |

Además, **ningún contador que ve el niño pasa de 9 999** en ninguno de los nueve escenarios (ladrillos, farol, estrellas, hucha, fiestas y vecinos; comprobado y vigilado por una prueba). Con una jornada semanal el más alto es la hucha del robot rápido: 1 450. Con dos o tres por semana la hucha llega a su tope (apartado 2.8).

### Cota 1, con detalle (comprobado, 4 000 turnos por fila)

| Segundos por cliente | Acierto | Clientes del turno | Chispas del turno | Segundos del turno, con correcciones y revancha | Veces que adelanta frente a mirar |
|---|---|---|---|---|---|
| 20 | 92 % | 5 | 9,8 | 111 | 6,3 |
| 30 | 85 % | 5 | 9,4 | 178 | 4,2 |
| 39 | 65 % | 5 | 7,6 | 263 | 2,7 |
| 40 | 65 % | 3 | 7,2 | 169 | 3,6 |
| 60 | 65 % | 3 | 7,2 | 254 | 2,7 |
| 90 | 65 % | 3 | 7,2 | 381 | 2,1 |
| 120 | 65 % | 3 | 7,2 | 508 | 1,9 |

A 60 segundos y 65 %, las demás tareas también pasan del doble: el pedido corto, 2,3 veces; la cuenta de gestión, 2,1; la ronda de obra, 2,1 (contando que una cuenta de ronda le lleva 36 segundos; si le llevara más de 39, la ronda bajaría del doble). Quien lo falla todo va igual que mirando, nunca peor.

### Cotas 2 a 7, una jornada por semana (comprobado, 40 partidas)

Tres números seguidos son siempre lento · medio · rápido.

| | 15 respuestas | 20 respuestas | 30 respuestas |
|---|---|---|---|
| Respuestas por jornada | 9 · 16 · 24 | 11 · 22 · 29 | 16 · 29 · 36 |
| Ladrillos ganados por jornada | 175 · 251 · 260 | 181 · 240 · 313 | 214 · 293 · 383 |
| Chispas por jornada | 20 · 38 · 45 | 22 · 41 · 56 | 29 · 51 · 72 |
| Estrellas por jornada | 2,3 · 2,6 · 2,6 | 2,4 · 2,6 · 2,7 | 2,4 · 2,6 · 2,7 |
| Compras por jornada | 1,2 · 1,5 · 1,5 | 1,3 · 1,4 · 1,7 | 1,3 · 1,6 · 1,7 |
| Obras hechas tras la jornada 8 (de 20) | 12,4 · 14,0 · 14,1 | 12,6 · 13,9 · 15,0 | 13,1 · 14,9 · 16,9 |
| **Cota 2:** obras del lento frente al medio | 89 % | 91 % | 88 % |
| Obras hechas tras la jornada 12 | 14,5 · 16,9 · 17,2 | 14,7 · 16,6 · 19,3 | 15,4 · 18,6 · 20 |
| Jornada en que el cole llega a nivel 2 · a nivel 3 (medio) | 4 · 10 | 4 · 10 | 4 · 10 |
| Lo mismo, el lento | 5 · 11 | 5 · 11 | 5 · 10 |
| Partidas con chocolatada en la semana 12 | 98 % · 100 % · 100 % | 100 % · 100 % · 100 % | 100 % · 100 % · 100 % |
| **Cota 3:** jornadas de 12 con tres momentos de dos obras asequibles | 0,1 · 0,2 · 0,5 | 0 · 0,1 · 0,9 | 0 · 0,6 · 1 |
| Jornadas de 12 con al menos un momento así | 6,5 · 8,5 · 9 | 5,3 · 7,5 · 8,8 | 6,6 · 8,7 · 7,0 |
| Jornadas de 12 con algo asequible | 12 · 12 · 12 | 12 · 12 · 12 | 12 · 12 · 12 |
| Cota 3, lectura suelta: jornadas de 12 con tres momentos / con uno de dos obras con llave y una asequible | 0,3 / 9,1 · 0,8 / 9,9 · 0,8 / 10,3 | 0,7 / 9 · 0,6 / 9,8 · 1 / 9,1 | 0,9 / 9,2 · 0,9 / 10,1 · 1 / 7 |
| **Cota 5:** partidas con algo abierto que comprar al empezar la jornada 12 | 100 % · 100 % · 100 % | 100 % · 100 % · 100 % | 100 % · 100 % · 0 % |
| **Cota 6:** parte de la jornada con el farol lleno | 20 % · 24 % · 29 % | 22 % · 29 % · 27 % | 24 % · 26 % · 39 % |
| Parte de la jornada con una obra en marcha | 62 % · 63 % · 58 % | 58 % · 57 % · 61 % | 61 % · 60 % · 53 % |
| **Cota 7:** jornada en que están abiertos los cinco lugares, mediana / peor partida | 6 / 8 · 5 / 6 · 3 / 5 | 6 / 7 · 5 / 6 · 3 / 4 | 6 / 7 · 3 / 5 · 3 / 3 |
| Contador más alto que ve el niño en las 12 semanas (siempre la hucha) | 735 | 945 | 1 450 |

Dos cosas que se ven en esta tabla y no estaban en el concepto:

- **El robot medio gana menos con 20 respuestas que con 15** (240 frente a 251). A 39 segundos por cliente le tocan todavía turnos de cinco; a 52, turnos cortos, que cunden más por minuto. Es el escalón entre los dos tamaños de turno. Con el umbral en 45 segundos el bache era mayor (comprobado antes del último ajuste de precios: 226-229 ladrillos a 38-42 segundos); en 40 es el más pequeño que se ha encontrado (comprobado con doce ritmos: de 30 a 50 segundos por cliente la paga va de 241 a 273 ladrillos por jornada).
- **Los dos robots que casi no trabajan se quedan donde dice el concepto.** El que no hace cuentas gana 50 ladrillos por jornada, tiene 8 obras en la jornada 12 y no sube de nivel. El que solo hace rondas tiene 9 obras y 0,3 estrellas por jornada: tampoco llega al nivel 2 en doce semanas.

---

## 7. La jornada de Vera y la de Dani

Se ha montado la tercera jornada como en el concepto y se ha jugado 200 veces con el robot medio (Vera) y 200 con el lento (Dani). Comprobado.

| | Vera, concepto | Vera, robot | Dani, concepto | Dani, robot |
|---|---|---|---|---|
| Respuestas | 27 | 23 | Unas 14 | 12 |
| Minutos con tarea | Unos 15 | 14,0 | Unos 15 | 15,8 |
| Turnos, pedidos y rondas | 3, 1 y 1 | 2,6, 1 y 0,7 | 3 cortos y 1 pedido corto | 2,1 cortos, 1 pedido corto y 0,4 rondas |
| Ladrillos ganados, con la caja de la noche | 240 | 225 | Unos 220 | 185 |
| Chispas | 46 | 42 | Unas 29 | 24 |
| Estrellas del día | 2 | 2,8 | 2 | 2,5 |
| Obras terminadas en la jornada | 4 inauguraciones (una venía de la noche) | 2,4 | 2, y otra al volver | 1,3 |
| El Huerto termina | Minuto 10:30 | Minuto 9,3 (entre 7,9 y 13,8) | Hacia el minuto 16 | Minuto 12,7 (entre 8,9 y 19,5) |

**En qué se parecen.** La secuencia es la misma: caja de la noche de 50, Huerto en el minuto 2, turno, pedido, Huerto inaugurado, Aula, un arreglo. El turno con un cliente corregido deja 45 ladrillos y el pedido con un problema corregido, 50, como en el concepto. El Huerto se inaugura incluso antes de lo que decía la cuenta a mano. Los minutos con tarea coinciden.

**En qué no.**

1. **Vera no llega a cuatro inauguraciones.** En el concepto su última compra es el horno nuevo (60 ladrillos, 18 minutos), pero el calendario del mismo concepto pone las mejoras en la jornada 6, y aquí el horno cuesta 300. El robot termina el Huerto, el Aula y, a veces, un arreglo.
2. **Dani gana menos de lo calculado a mano:** 185 ladrillos, no 220; el 82 % de lo que gana Vera, no el 92 %. La cuenta del concepto daba por hechos tres turnos cortos y un pedido en quince minutos. Con uno de cada tres clientes corregido (medio minuto más cada uno) y una revancha en casi todos los turnos, caben dos turnos y el pedido.
3. **Dani va casi dos obras por detrás en la semana 8, no «un arreglo»:** 13,1 frente a 14,9. Está dentro de la cota del 85 %.
4. **Las estrellas salen más altas** porque el robot acierta casi siempre su hueso del día anterior; el concepto no contaba esa estrella en la jornada de Vera.

El concepto dice que, si la diferencia entre Dani y Vera sale mayor de lo previsto, «se corrige el tamaño de los turnos cortos antes que ninguna otra cosa». Se ha probado de dos maneras (comprobado):

- **Todos los turnos cortos de dos clientes** (28-11; sin variante guardada, contado a mano en el programa): el robot lento pasa de 214 a 254 ladrillos por jornada en la clase de 30 respuestas (del 74 % al 88 % de lo que gana el medio). Pero en la clase de 15 respuestas también el robot medio, a 52 segundos por cliente, tendría turnos de dos, y la distancia en obras crece (del 89 % al 84 %).
- **Un tercer tamaño solo para quien va muy despacio** (29-11; variante `turno-de-dos`: dos clientes, 4 chispas cada uno y la misma caja, desde 75 segundos por cliente). No toca al robot medio en ninguna clase. Al lento le sube la paga en las clases de 15 y 20 respuestas (de 175 a 180 y de 181 a 197 ladrillos por jornada) y casi nada las obras (89 % y 93 % de las del medio en la semana 8, frente a 89 % y 91 %). Pero no llega al Dani del concepto, que tarda unos 60 segundos: con el umbral en 75 su jornada es idéntica. Con el umbral en 55 sí le llega: pasa de 185 a 199 ladrillos y de 2,1 a 2,3 turnos, y el Huerto termina en el minuto 11,8 en vez del 12,7 (200 tiradas). Sigue lejos de los 220 del concepto.

**Conclusión:** el tamaño del turno corto no es lo que separa a Dani de Vera. Lo que le quita tiempo es que corregir y la revancha le llevan medio minuto más por cliente, y que los ratos fuera de tarea (entrar, recoger, inaugurar, comprar, los tres minutos del final) son los mismos para los dos y a él le dejan menos minutos de tarea. Por eso el tercer tamaño se deja apagado. Lo que hay que mirar en el piloto es cuánto tarda de verdad el cuarto más lento y cuánto se le va en correcciones.

---

## 8. Lo que no se cumple, por qué, y qué se propone ceder

### 8.1 Las obras de la tabla del concepto son demasiado cortas para que las chispas escaseen

Un robot medio produce en una jornada unos 75 minutos de obra: 25 de reloj y unas 50 chispas. Para que el farol no pase lleno más de un tercio del tiempo tiene que haber una obra en marcha casi siempre, y eso son unos 50-55 minutos de obra comprados por jornada: entre 600 y 800 en las doce. Con los minutos de la tabla del concepto, la calle entera suma 401.

Comprobado, con los mismos precios y las obras tan cortas como en la tabla del concepto (opción `--variante=tabla-del-concepto`):

| Parte de la jornada con el farol lleno (lento · medio · rápido) | 15 respuestas | 20 respuestas | 30 respuestas |
|---|---|---|---|
| Con los minutos de la tabla del concepto (401 en total) | 39 % · 51 % · 56 % | 41 % · 54 % · 58 % | 47 % · 58 % · 67 % |
| Con los minutos de `economia.json` (786 en total) | 20 % · 24 % · 30 % | 22 % · 29 % · 27 % | 24 % · 27 % · 39 % |

Por eso las obras de la segunda mitad de la calle duran aquí el doble o el triple. **Lo que se cede:** las mejoras, el solar y los niveles ya no son obras que «con ayuda se inauguran hoy». Comprobado para las mejoras y el solar: el robot medio las termina el mismo día entre el 20 y el 40 % de las veces y en la jornada siguiente el resto; el lento, casi siempre en la jornada siguiente (del 89 al 100 %). Ninguno necesita una tercera jornada. Los lugares de la semana 3 sí siguen cabiendo en una jornada con ayuda.

### 8.2 La cota 3 pide más obras de las que tiene la calle

Tres momentos por jornada con dos compras posibles son, para un niño que compra cuando puede, tres compras por jornada: 36 en doce jornadas, y alguna más para que en la última quede dónde elegir. La calle del concepto tiene 16 obras (cuatro lugares que se compran, cinco mejoras, cuatro arreglos con nombre, el solar y dos niveles). Aquí se le han añadido cuatro arreglos y tiene 20. **Con menos de 37 obras, la cota 3 y la cota 5 no pueden cumplirse a la vez**, se pongan los precios que se pongan: o se compra tres veces por jornada y la calle se acaba hacia la jornada 7, o dura las doce y se compra menos de dos veces por jornada.

Se ha probado qué pasa con más obras (comprobado, opción `--variante=mas-arreglos`: 23 arreglos más, de 60 a 120 ladrillos y 15 minutos; 43 obras en total):

| Una jornada por semana (lento · medio · rápido) | Calle de 20 obras | Calle de 43 obras |
|---|---|---|
| Compras por jornada | 1,2-1,3 · 1,4-1,6 · 1,5-1,7 | 1,9-2,2 · 2,4-2,8 · 2,5-3,2 |
| Jornadas de 12 con tres momentos de dos obras asequibles | 0-0,1 · 0,1-0,6 · 0,5-1 | 2-3,9 · 4,3-4,8 · 3,3-4,5 |
| Jornadas de 12 con al menos un momento así | 5,3-6,6 · 7,5-8,7 · 7-9 | 11,3-11,5 · 11,4 · 11-11,2 |
| Farol lleno | 20-24 % · 24-29 % · 27-39 % | 16-19 % · 20-27 % · 25-31 % |
| Al rápido le queda algo que comprar en la jornada 12 | Con 30 respuestas, no | Sí, siempre |
| Obras del lento frente al medio en la semana 8 | 88-91 % | 79-85 % |
| Cota 7: el lento abre los cinco lugares en 12 jornadas | Siempre, como tarde en la 8 | En ninguna de las clases: siempre queda alguna partida sin ellos |

Con 43 obras hay una decisión de compra en casi todas las jornadas, el farol se cumple para los tres robots y al rápido no se le acaba la calle. A cambio, la equidad se queda en el filo (79 % en la clase más lenta): con muchas obras pequeñas, el número de obras sigue de cerca a los ladrillos, y el lento gana unas tres cuartas partes de lo que gana el medio. Y se rompe la cota 7: un robot que compra lo que puede pagar en cuanto puede no junta nunca los 240 ladrillos del Huerto si siempre tiene algo de 60 a 120 a mano. Ni siquiera así hay tres momentos de dos compras en todas las jornadas: lo que se gana por jornada da para dos o tres compras, no para más.

**Qué se propone ceder.** La forma estricta de la cota 3. En su lugar, dos cosas que sí se pueden vigilar: que en todas las jornadas haya algo que se pueda pagar (se cumple) y que en la mayoría haya al menos un momento con dos obras asequibles (hoy, entre 5 y 9 de 12). Las «tres decisiones con renuncia por jornada» del concepto se completan con las que no son compras: qué pedido coger de los tres, a qué obra poner las chispas y qué dejar en marcha. Si en el piloto la gestión se queda corta, el remedio medido es añadir arreglos pequeños, no bajar precios.

### 8.3 La equidad y el farol tiran en sentidos opuestos

Para que el lento tenga casi los mismos edificios que el medio, lo que limite tiene que ser los ladrillos, que el juego reparte casi igual. Para que las chispas escaseen, lo que limite tiene que ser el tiempo de obra, y ahí el lento va por detrás, porque gana 29 chispas donde el medio gana 51. Los números de `economia.json` están en el punto en que las dos cotas se cumplen a la vez, y ninguna tiene mucho margen: 88-91 % donde se pide 85, y 24-29 % donde se pide menos de 33. Comprobado al ajustar: con 711 minutos de obra en la calle el farol del medio subía al 33-35 %, y con más de 1 000 minutos repartidos en obras pequeñas la equidad bajaba al 79-85 %.

### 8.4 Al alumno rápido de una clase rápida se le acaba la calle

El robot rápido con 30 respuestas gana 383 ladrillos por jornada y termina las 20 obras en la jornada 10 u 11. Desde entonces su farol está siempre lleno (de ahí su 39 %) y lo que gana va a la hucha. Es lo que el concepto llama «la calle terminada». Subir los precios para que le dure dejaría al lento con media calle. **Se propone ceder** las cotas 5 y 6 para este caso y dejar que la hucha haga su trabajo. La obra pequeña por llave del apartado 8.8 lo arregla casi del todo: con ella el farol de este robot baja al 29 %.

### 8.5 La hucha se llena sobre todo con lo que rebosa del farol

En la jornada 12 el robot lento ha mandado a la hucha entre 390 y 470 ladrillos; el medio, entre 590 y 750; el rápido, entre 710 y 1 530 (comprobado). La meta está en 300 para que el lento llegue: la chocolatada sale en la semana 12 en el 98-100 % de sus partidas. El robot lento llega a los 300 hacia la jornada 9 o 10; el medio, entre la 5 y la 8; el rápido, entre la 2 y la 6 (medianas, comprobado). Para estos dos la hucha está llena antes de que el cole llegue a nivel 3, así que «preparar la fiesta» no les pide nada. No se ha tocado: es la regla del concepto. Si se quiere que la fiesta cueste algo a todos, hay que llenarla solo con los pedidos de la fiesta.

---

### 8.6 Los umbrales de turno corto del motor y los de aquí no coinciden

El motor de dominio (`04-motor-de-dominio.md`, apartado del tamaño de turno) pasa a turnos de tres clientes cuando la mediana es de 45 segundos por cliente, con al menos ocho medidas, y vuelve a los de cinco si baja a 30. Los pedidos los decide por los segundos por problema (tres problemas hasta 100 segundos, dos hasta 150 y uno después). Este documento y el prototipo (`09-entrega-0-prototipo.md`) usan 40 segundos por cliente para todo. Se ha pasado la simulación con los umbrales del motor (variante `umbrales-del-motor`; los robots tardan 2,5 veces más en un problema que en un cliente, así que 100 y 150 segundos por problema son unos 40 y 60 por cliente). Con una jornada semanal, comprobado:

| Lento · medio · rápido | 15 respuestas | 20 respuestas | 30 respuestas |
|---|---|---|---|
| Cota 2 (obras del lento frente al medio, semana 8), umbrales de aquí | 89 % | 91 % | 88 % |
| Lo mismo, umbrales del motor | 89 % | 94 % | 87 % |
| Cota 6 (farol lleno), umbrales de aquí | 20 · 24 · 30 % | 22 · 29 · 27 % | 24 · 27 · 39 % |
| Lo mismo, umbrales del motor | 20 · 28 · 30 % | 22 · 31 · 27 % | 26 · 27 · 39 % |
| Ladrillos por jornada del medio, umbrales de aquí y del motor | 251 y 237 | 237 y 222 | 288 y 288 |

Las cotas salen igual con los dos. El robot medio de las clases de 15 y 20 respuestas gana algo menos con los del motor, porque le tocan pedidos de tres problemas en vez de dos. **Salida tomada:** no se cambian los números de aquí. El juego no puede tener dos reglas: la del motor (con su vuelta a los 30 segundos, que evita cambiar de tamaño a cada turno) es la que debe mandar, y la economía solo necesita saber el tamaño. Queda apuntado para quien junte las secciones.

### 8.7 Las obras cortas del concepto con muchos más arreglos

Si el problema de la tabla de duraciones del concepto (apartado 8.1) es que no hay obra en marcha, la otra salida es tener muchas más obras cortas, sin alargar ninguna. Se ha probado (variante `concepto-con-mas-arreglos`: las obras de la tabla del concepto y 27 arreglos más de 10 minutos y 50 ladrillos, tres por semana de la 2 a la 10; 47 obras y 671 minutos). Con una jornada semanal, comprobado:

| Lento · medio · rápido | 15 respuestas | 20 respuestas | 30 respuestas |
|---|---|---|---|
| Cota 3 estricta: jornadas de 12 con tres momentos de dos obras asequibles | 5,6 · 7,5 · 7,5 | 8,2 · 7,8 · 5,8 | 8,1 · 6,2 · 5,1 |
| Cota 2: obras del lento frente al medio en la semana 8 | 79 % | 85 % | 90 % |
| Cota 6: farol lleno | 20 · 29 · 35 % | 18 · 31 · 42 % | 20 · 40 · 45 % |

Es la única configuración probada en la que la cota 3 estricta se acerca a cumplirse (de 5 a 8 jornadas de 12), pero rompe la cota 2 en la clase más lenta, la cota 6 para el medio y el rápido de la clase más rápida, y la cota 7 por lo mismo que la variante de 43 obras (apartado 8.2). Los arreglos de 10 minutos se acaban con un solo turno de chispas, la cuadrilla queda libre y, si no hay ladrillos para el siguiente, el farol se llena mientras se ahorra. Además serían 27 dibujos y nombres más. No se adopta.

### 8.8 Desde la semana 5 se compra una sola cosa por jornada

Desde la semana 5 casi todo lo que se abre cuesta entre 150 y 300 ladrillos, y se ganan unos 250 por jornada. El resultado, comprobado con 40 partidas por robot y escenario: de la jornada 5 a la 12 el robot medio hace una compra por jornada (de 1,0 a 1,1 de media) y el lento algo menos (0,8-0,9); en esas ocho jornadas, el medio tiene como mucho una con dos compras o más. Lo que se compra es, casi siempre, lo único que se puede pagar.

Se ha medido la salida más pequeña (variante `una-pequena-por-llave`): desde la semana 5, cada llave abre además **una obra pequeña**, un arreglo de 60 a 80 ladrillos y de 15 a 20 minutos (el buzón de la plaza, las jardineras de la entrada, el aparcabicis, el toldo del patio, la rampa de la entrada y el mural de la tapia; nombres provisionales). Son 26 obras, 3 960 ladrillos y 896 minutos. Así cada jornada trae una pregunta de verdad: «¿compro ya lo pequeño o ahorro para lo grande?». Comprobado, una jornada por semana (lento · medio · rápido; las cifras van de la clase de 15 a la de 30 respuestas):

| | 20 obras (lo que hay) | 26 obras | 26 obras, y el robot ahorra para abrir un lugar que ya tiene la llave |
|---|---|---|---|
| Compras por jornada, de la 5 a la 12 | 0,8-0,9 · 1,0-1,1 · 1,0-1,3 | 1,4 · 1,5-1,7 · 1,6-2,0 | 1,6-1,7 · 1,6-1,7 · 1,6-2,0 |
| De esas ocho jornadas, con dos compras o más | 0,3-1 · 0,8-1,3 · 0,8-4 | 3,5-4 · 4,3-4,9 · 4,7-6,3 | 4,2-4,5 · 4,1-4,9 · 4,7-6,3 |
| Cota 2: obras del lento frente al medio en la semana 8 | 88-91 % | 88-90 % | 88-90 % |
| Cota 6: farol lleno | 20-24 % · 24-29 % · 27-39 % | 17-22 % · 24-30 % · 28-30 % | 19-25 % · 24-31 % · 28-29 % |
| Cota 5: al rápido de la clase de 30 le queda algo que comprar en la jornada 12 | 0 % de las partidas | 20 % | 20 % |
| Cota 7: el lento abre los cinco lugares, peor partida | Jornada 7-8 | Alguna partida no llega en ninguna clase | Jornada 6 |
| Chocolatada del lento en la semana 12 | 98-100 % | 78-100 % | 95-100 % |
| El lento sube el cole a nivel 3 (mediana) | Jornada 10-11 | 11 | 11-12 |

Lo que se gana: más del doble de jornadas con dos compras, el farol del rápido de la clase rápida dentro de la cota y la equidad igual. Lo que hay que vigilar: un niño que compra lo pequeño en cuanto puede no junta nunca los 240 ladrillos del Huerto, y se queda sin los cinco lugares (y sin título) y a veces sin chocolatada. Con un robot que ahorra para el lugar que falta por abrir, como haría quien sigue la lista «Lo siguiente», las cotas 7 y la de la fiesta vuelven a cumplirse; el nivel 3 del lento se retrasa a la jornada 12 en la clase de 20 respuestas.

**Por qué no está en `economia.json`.** Las cuatro primeras semanas no cambian, así que nada de lo que se mida antes depende de esto: ni el criterio del piloto («tras cuatro jornadas, dos barrios distintos a simple vista»), ni el piloto del prototipo, que no pasa de la semana 3. Y añadir obras a los datos obliga a la vez a otras tres cosas que no son de esta sección: la lista fija de las 20 obras del código del barrio (`nucleo/codigo-barrio.js` y su prueba, `diseno/08`), seis dibujos y nombres más (arte y guion) y que la lista «Lo siguiente» señale el lugar que falta por abrir (`diseno/07`). La variante está programada y medida; se recomienda pasarla a los datos (pregunta 1 del apartado 11) cuando se puedan cambiar las cuatro cosas juntas, y en cualquier caso antes de que la primera clase llegue a la semana 5.

### 8.9 La mejora no se paga sola dentro del capítulo

Una mejora cuesta 300 ladrillos y deja 5 más cada noche. Comprada en la semana 6, como pronto deja 30 ladrillos antes de la jornada 12: la décima parte de lo que cuesta (cuenta hecha). Los robots la compran aún más tarde: el medio, hacia la jornada 10 u 11; el lento, casi nunca dentro del capítulo (de 0 a 1,1 mejoras en doce jornadas; comprobado). Lo que sí trabaja para el niño es **abrir** un lugar: la Panadería cuesta 50 y deja 10 cada noche y 20 más en cada turno que se haga allí, así que con un turno por jornada se paga en dos jornadas; el Aula, en tres o cuatro; el Huerto, en unas ocho (cuentas hechas).

Se ha medido la propuesta de que la mejora rinda más (variante `mejoras-que-rinden`: 15 por noche y turnos de 60 en el lugar mejorado). Con un turno por jornada en ese lugar se paga en 12 jornadas (300 entre 15 y 10) y con dos, en unas 9: tampoco dentro del capítulo. Y aun así se nota en la economía del que va deprisa: el robot rápido de la clase de 30 pasa de 383 a 415 ladrillos por jornada, y el de la clase de 20 termina la calle antes, de modo que le queda algo que comprar en la jornada 12 en el 73 % de las partidas, no en todas (comprobado). Para que se pagara en unas cinco jornadas tendría que dejar unos 40 por noche además de los turnos de 60; medido con un `economia.json` con esos dos números (opción `--datos`), al robot medio de la clase de 30 se le acaba la calle antes de la jornada 12 en una partida de cada diez, y al rápido de la clase de 20, en casi todas (comprobado).

**Salida tomada:** la mejora se queda como en el concepto (5 más por noche) y la caja de sus turnos, en 50. Vale por lo que cambia (el aspecto, el cliente con manía nuevo y los pedidos mayores), y la idea de que «las tiendas trabajan para mí» la sostiene abrirlas. Si se quiere que la mejora sea una inversión que compense, hay que alargar la calle o abrir las mejoras antes, no solo subir lo que dejan (pregunta 7).

## 9. Dos y tres jornadas por semana

Las llaves van por semanas. Quien juega dos o tres jornadas por semana gana el doble o el triple y encuentra las mismas obras abiertas (comprobado):

| | Una por semana | Dos por semana | Tres por semana |
|---|---|---|---|
| Jornadas sin nada abierto que comprar (medio) | 0 de 12 | 8-9 de 24 | 17-18 de 36 |
| Farol lleno (lento · medio · rápido) | 20-24 % · 24-29 % · 27-39 % | 32-42 % · 50-57 % · 54-67 % | 58-66 % · 70-75 % · 74-82 % |
| Jornada en que se termina la calle (medio) | Después de la 12 | 19 (semana 10) | 28 (semana 10) |
| Obras del lento frente al medio en la semana 8 | 88-91 % | 95-100 % | 100 % |
| Partidas con algo abierto que comprar al empezar la jornada 12 (lento · medio · rápido) | 100 · 100 · 100 % (0 % el rápido con 30 respuestas) | 0-3 · 0 · 0 % | 0 · 0 · 0 % |
| Partidas con algo que inaugurar en la jornada 12 | 100 % | 98-100 % | 0 % |

La segunda parte de la cota 5 («con tres jornadas por semana la calle no se agota antes de la semana 4») se cumple, pero por una razón que no es buena: nadie puede terminar la calle antes de la semana 10 porque el calendario no ha abierto lo que falta. Lo que pasa de verdad es que, con tres jornadas por semana, la mitad de las jornadas son de turnos y hucha, sin nada que construir. Y la primera parte («en la jornada 12 queda algo que comprar y algo que inaugurar») **no se cumple** con dos ni con tres jornadas por semana: la jornada 12 cae en la semana 6 o en la 4, y para entonces el robot ya ha hecho todo lo que la llave ha abierto. Hasta el 28-11 la simulación contaba como «algo que comprar» también lo que aún no tenía llave, y daba esta cota por buena; desde el 29-11 solo cuenta lo que tiene la llave puesta (comprobado, y vigilado por una prueba pendiente).

**Propuesta** *(nueva; ya está programada y apagada)*: un ajuste de montaje, «pasos del calendario por semana», que el maestro pone igual a las jornadas semanales de su clase. Con él, el calendario avanza un paso cada media semana o cada tercio, sigue siendo de la clase (quien falta tiene las mismas llaves) y las doce primeras jornadas salen iguales que con una jornada semanal (comprobado, opción `--pasos`: mismas cifras de farol, compras y cotas). Las primeras partidas que terminan la calle lo hacen entonces en la jornada 13-16 (medio), 17-21 (lento) o 10-15 (rápido): con tres jornadas por semana, entre las semanas 4 y 7, nunca antes de la 4. Pasada la jornada 12 la distancia entre el lento y el medio se abre algo (83-90 % de las obras en la jornada 16). El capítulo siguiente tendría que existir para entonces. Pablo ha dicho que lo normal es una sesión por semana, así que el ajuste se queda en 1.

---

## 10. Lo que no encajaba del concepto y la salida que se ha tomado

Ninguna salida cambia una decisión del concepto; donde había dos lecturas se ha tomado la que menos toca.

| N.º | Lo que dice el concepto | Por qué no encaja | Salida tomada |
|---|---|---|---|
| 1 | Las siete cotas del apartado 7 y la calle del apartado 6.2 | Tres compras por jornada durante doce jornadas piden 36 obras; la calle tiene 16 | Cuatro arreglos provisionales más (20 obras) y la cota 3 cedida (apartado 8.2). Una obra pequeña más por llave desde la semana 5 (26 obras) queda medida y recomendada, pendiente de pasarla a los datos junto con el código del barrio y el arte (apartado 8.8) |
| 2 | Tabla de duraciones del apartado 7 | Con esos minutos el farol pasa lleno entre el 39 y el 67 % de la jornada | Obras de 20 a 100 minutos desde la semana 2 (apartado 8.1) |
| 3 | La jornada de Vera (2.1) | Compra el horno en la jornada 3 por 60 ladrillos; el calendario abre las mejoras en la 6. Con sus precios, la calle dura unas seis jornadas | Se conservan Huerto, Aula, cancela, fuente y porche. El horno espera a la semana 6 y cuesta 300 |
| 4 | La jornada de Dani (2.2): 3 turnos cortos y 1 pedido, unos 220 ladrillos | La cuenta a mano no cuenta el tiempo de las correcciones ni de la revancha | Se deja el turno corto de tres clientes y se dice lo que sale: 2,1 turnos y 185 ladrillos |
| 5 | «Un minuto de trabajo adelanta al menos el doble, sea cual sea la tarea y vaya rápido o despacio» (3.1) | A más de unos 100 segundos por cliente el turno corto baja de 2 (1,9 a 120). La ronda bajaría de 2 si una cuenta de ronda llevara más de 39 segundos | Sin cambios: la cota del apartado 7 pide 60 segundos y se cumple. Queda como prueba pendiente |
| 6 | «Cada llave abre dos lugares y dos arreglos de precio parecido» (3.5) | El Aula cuesta 100 y el Huerto 240 en el propio ejemplo; y solo hay cuatro lugares que comprar | Los precios del ejemplo se mantienen. Desde la semana 5 se abren parejas del mismo precio |
| 7 | «Cerrar el juego equivale a un timbre» y «una jornada cortada se retoma donde quedó» (7) | Si cerrar es tocar el timbre, no queda nada que retomar | Cerrar guarda y para el reloj. Si quedaban minutos, al volver se retoma la misma jornada, sin otra caja ni otro adelanto. Solo el timbre o el botón la cierran |
| 8 | Primeros cinco minutos (2.4): la cancela, 8 minutos, se compra en el 2:50, «quedan 2 minutos» en el 4:00 y se abre en el 4:50 | Con 2 minutos por delante en el 4:00, se abre hacia el 6:00. Y si los tres clientes de la misión dieran chispas, se abriría al comprarla | La misión no da chispas. La cancela se abre cuando le toca, hacia el 5:50 |
| 9 | La hucha se llena «con lo que rebosa del almacén y del farol» (3.3) | No dice cuántos ladrillos vale una chispa que rebosa, y lo que rebosa depende de la velocidad | Cinco ladrillos por chispa; meta a la medida del lento (apartado 8.5) |
| 10 | La chocolatada es «el estreno de la jornada 12» y a la vez una obra «sin reloj» que se llena | El rápido la tendría llena en la jornada 6 | Se celebra con la hucha llena, el nivel 3 y la semana 12: toda la clase, el mismo día |
| 11 | Las llaves van por semanas (3.4) y «con tres jornadas por semana la calle no se agota antes de la semana 4» (7) | Con llaves por semanas no puede agotarse antes de la 10, pero la mitad de las jornadas no tienen nada que comprar | Calendario por semanas, como dice el concepto, y un ajuste de «pasos por semana» apagado (apartado 9) |
| 12 | «Se paga el turno, no la velocidad» (3.2) | Con solo dos tamaños de turno hay un escalón: quien tarda 38 segundos cobra menos que quien tarda 42 | Umbral en 40 segundos, que es donde el escalón es más pequeño |
| 13 | «Cinco lugares en dos aspectos» (12.3) y «cada mejora trae un cliente con manía nuevo» (3.3) | Son cinco mejoras y el guion solo tiene dos vecinos nuevos | Las cinco mejoras tienen precio. Qué vecino trae cada una es cosa del guion |
| 14 | «Si la diferencia [con Dani] es mayor, se corrige el tamaño de los turnos cortos antes que ninguna otra cosa» (2.2) | La diferencia sale mayor (185 ladrillos frente a 225; casi dos obras por detrás en la semana 8), pero acortar el turno apenas la cierra: de 185 a 199 como mucho | Turnos de tres, como en el concepto. El turno de dos queda programado y apagado, para volver a medir con los segundos del piloto (apartado 7) |
| 15 | Las cotas se piden «con una, dos y tres jornadas semanales» (7) | Con las llaves por semanas, la cota 5 y la 6 no pueden cumplirse con dos o tres jornadas: la calle no tiene nada abierto la mitad de las jornadas | Se mantienen las llaves por semanas (concepto, 3.4). El ajuste «pasos por semana», apagado, arregla las cotas 5 y 6 si el maestro lo enciende, a cambio de que la cota 2 baje al 83 % con dos jornadas por semana y 15 respuestas: la semana 8 es entonces la jornada 16, cuando el calendario ya se ha acabado (apartado 9; comprobado) |
| 16 | El tamaño del turno lo decide el motor (04) y la economía solo paga (concepto, 3.2) | Hay dos umbrales escritos: 45 s con vuelta a 30 en el motor y 40 s aquí y en el prototipo | No se cambia ninguno: los dos cumplen las cotas (apartado 8.6). Debe mandar el del motor |
| 17 | Lo que no cabe va a la hucha y «nunca se pierde» (3.3), y ningún número pasa de 9 999 (3 y 6.5) | La hucha no tenía tope: con tres jornadas semanales pasaba de 18 000 | Tope de 9 999 en la hucha; lo que rebosa a partir de ahí no se apunta en ningún contador, y una chocolatada por jornada como mucho (apartado 2.8). Con una jornada semanal no pasa nunca |
| 18 | La mejora «deja 5 ladrillos más cada noche» (3.3) y «las tiendas trabajan para mí» (6.5) | Con la mejora a 300 ladrillos (por las cotas 2 y 6), 5 por noche no la pagan dentro del capítulo | Se deja en 5: subirlo lo bastante para que se pague acaba antes la calle del alumno rápido. Las tiendas trabajan para el niño al abrirlas (apartado 8.9) |

---

## 11. Preguntas para Pablo

La opción recomendada va en negrita; si no hay respuesta, se sigue con ella.

| N.º | Pregunta | Opciones |
|---|---|---|
| 1 | Desde la semana 5 se compra una sola cosa por jornada. ¿Se añade una obra pequeña a cada llave de las semanas 5 a 10? | **A) Sí: seis arreglos pequeños más (26 obras), con seis nombres y dibujos nuevos que caben en las hojas de obras pequeñas. Se pasa a los datos junto con el código del barrio y con «Lo siguiente» señalando el lugar que falta por abrir, antes de que la primera clase llegue a la semana 5** (apartado 8.8). B) No: 20 obras, una compra por jornada desde la semana 5. C) Unas 40 obras: más compras todavía, pero el lento se queda por debajo del 85 % y sin los cinco lugares (apartado 8.2) |
| 2 | ¿Te parece bien que el horno nuevo, las estanterías o el solar no se terminen en una sola sesión, aunque el niño eche una mano todo el rato? | **Sí: se dejan casi hechas y se inauguran al empezar la siguiente.** Si prefieres que todo se inaugure el mismo día, hacen falta más obras pequeñas (pregunta 1) |
| 3 | ¿Valen los cuatro arreglos provisionales (albero del patio, naranjos del patio, reloj de la fachada y persianas), los tres nombres de mejora (pizarra nueva, riego y taller de Reme) y, si se añaden, las seis obras pequeñas (buzón, jardineras, aparcabicis, toldo del patio, rampa y mural)? | **Sí, hasta que el guion o el arte digan otra cosa** |
| 4 | Si alguna vez una clase juega dos o tres jornadas por semana, ¿las llaves siguen llegando una vez por semana? | **A) Sí, como está: con una sesión semanal no cambia nada.** Con dos o tres por semana, la mitad de las jornadas no tendrían nada que construir. B) Que el calendario avance con las jornadas de la clase: la calle dura lo mismo en jornadas, se acaba en cinco o seis semanas y las cotas se cumplen igual que con una semanal |
| 5 | ¿Turnos todavía más cortos, de dos clientes, para quien tarda más de un minuto por cuenta? | **Esperar al piloto y decidir con los segundos reales.** En la simulación acerca al lento al 88 % de la paga del medio, pero no en todas las clases |
| 6 | ¿La chocolatada el mismo día para toda la clase (semana 12), aunque alguno tenga la hucha llena desde antes? | **Sí** |
| 7 | El horno nuevo cuesta 300 y deja 5 ladrillos más cada noche: dentro de la primera calle no se paga solo. ¿Se deja así? | **Sí: la mejora vale por lo que cambia (aspecto, cliente nuevo, pedidos mayores) y las tiendas «trabajan para el niño» al abrirlas.** Para que se pagara sola en unas cinco jornadas tendría que dejar unos 40 por noche, y al alumno rápido se le acabaría antes la calle (apartado 8.9) |

---

## 12. Para quien programe

Repetir todo lo de este documento:

```
node --test apps/matemopolis/pruebas/economia.test.js                         las 72 pruebas (unos 20 segundos)
node apps/matemopolis/herramientas/simular-economia.js --cotas                las nueve tablas y las cotas
node apps/matemopolis/herramientas/simular-economia.js --vera                 las jornadas de Vera y de Dani, minuto a minuto
node apps/matemopolis/herramientas/simular-economia.js --detalle=lento --respuestas=20      un robot, jornada a jornada
node apps/matemopolis/herramientas/simular-economia.js --cotas --variante=tabla-del-concepto
node apps/matemopolis/herramientas/simular-economia.js --cotas --variante=mas-arreglos
node apps/matemopolis/herramientas/simular-economia.js --cotas --variante=concepto-con-mas-arreglos
node apps/matemopolis/herramientas/simular-economia.js --cotas --variante=turno-de-dos
node apps/matemopolis/herramientas/simular-economia.js --cotas --variante=umbrales-del-motor
node apps/matemopolis/herramientas/simular-economia.js --cotas --variante=umbrales-del-motor,turno-de-dos   (las variantes se juntan con comas)
node apps/matemopolis/herramientas/simular-economia.js --cotas --pasos
node apps/matemopolis/herramientas/simular-economia.js --cotas --variante=una-pequena-por-llave            (apartado 8.8)
node apps/matemopolis/herramientas/simular-economia.js --cotas --variante=una-pequena-por-llave --ahorran  (el robot ahorra para abrir un lugar)
node apps/matemopolis/herramientas/simular-economia.js --cotas --variante=mejoras-que-rinden               (apartado 8.9)
```

De las 72 pruebas, 66 pasan y 6 están marcadas como pendientes: son las cotas que hoy no se cumplen (la forma estricta de la cota 3; el rápido de la clase rápida en las cotas 5 y 6; la cota 5 y el farol con dos y tres jornadas por semana; y el turno a 120 segundos por cuenta). Se ejecutan y enseñan su número cada vez, sin dar la tanda por fallada. Con todas las pruebas de la carpeta (`node --test apps/matemopolis/pruebas/*.test.js`) son 649: 643 pasan y 6 pendientes, las mismas (comprobado el 29-11).

Cómo se usa `sim/economia.js` desde el juego:

- **La partida** es un objeto sencillo que se puede guardar tal cual. Ninguna función la cambia: todas devuelven una partida nueva y una lista de eventos para la pantalla (obra terminada, luz del farol, estrella, timbre…).
- **`ponerAlDia(partida, datos, ahoraMs)`** es la única puerta del tiempo real. La pantalla la llama cada segundo con `Date.now()`, también mientras hay una cuenta delante. Al abrir el juego o volver de un corte se llama antes a `pararElReloj`, para que el hueco no cuente.
- **`abrirJornada`** hace el adelanto de Reme, el regalo (solo si no hay nada que inaugurar) y la caja de la noche; **`tocarElTimbre`** cierra.
- **`estadoDeLaFiesta`** dice si la chocolatada se ve, cuánto falta y si se puede celebrar (una vez por jornada); **`celebrarLaFiesta`** la celebra. La hucha no pasa de **`topeDeLaHucha`** (9 999); lo que ya no cabe lo anuncia el evento `hucha-llena`.
- **`clientesDelTurno`** y **`problemasDelPedido`** traen los umbrales de este documento. Si el juego usa los del motor de dominio (apartado 8.6), la economía no necesita estas dos funciones: le basta con el tamaño que le pase el motor a `cobrarTurno`, `cobrarPedido` y `anotarAcierto`.
- **`anotarAcierto`** da las chispas de un acierto en el acto; **`cobrarTurno`** y **`cobrarPedido`** pagan al final, aplican el tope y dan las estrellas de mostrador y de tablón; **`ganarEstrella`** es para la de mejora y la de oro, que decide el motor de dominio.
- **`estadoDeObra`**, **`obrasDisponibles`** y **`puedeComprar`** dicen qué pintar en cada solar y por qué algo está cerrado (falta la llave, el nivel, estrellas o arreglos, ladrillos o cuadrilla).
- La semana del calendario se le pasa siempre desde fuera (`semanaDeClase` la calcula a partir de dos fechas). El guardado, el motor de dominio y qué cuenta le toca a cada niño no están aquí.

Lo que queda por hacer en esta parte: volver a pasar la simulación con los segundos por cuenta reales del piloto (son el dato del que depende todo), contar las estrellas de oro cuando exista el motor de dominio, y decidir la pregunta 1 antes de encargar las hojas de arreglos; si sale que sí, pasar la variante `una-pequena-por-llave` a `economia.json` en el mismo cambio que la lista de obras del código del barrio.
