# Matemópolis · 09 · La entrega 0: el prototipo de cajas grises

**Resumen.** Este es el plan para construir el prototipo sin dibujos y para la hora de clase en la que lo prueban diez alumnos. Son 21 tareas en orden, cada una con su criterio de «hecho». El prototipo mide solo y descarga un archivo anónimo por ordenador; el maestro solo mira lo que una máquina no ve, con una hoja de una página. Al detallar han salido dos problemas. Jugando desde cero, una sola sesión no deja medir dos de las siete cosas que pide el concepto (el Huerto no se llega a comprar y casi no hay decisiones); la salida que se propone es partir la sesión en dos: «el primer día», guiado, y «tres semanas después», con un barrio ya preparado igual para todos. Y aun así, con una sola obra a la vez, el robot medio solo encuentra dos momentos con dos compras posibles, no los tres que pide el concepto: esa fila del piloto se leerá contra el robot, no contra el número a secas. El prototipo no está programado: aquí solo está el plan.

Escrito el 29-11-2026 y repasado el mismo día en una segunda pasada, en la que se volvieron a hacer los dos ensayos con la economía de esa hora y se ajustó dónde sale cada destreza al mapa de destrezas. Fuente de verdad: `diseno/00-concepto.md`, apartados 2.4, 4.5 y 12.1. Lo técnico (contratos, registro, comprobaciones) está en `diseno/08-tecnica.md` y aquí solo se cita.

---

## 1. Cómo leer este documento

**«Comprobado»** quiere decir ejecutado o calculado en esta sesión. **«(supuesto)»** quiere decir decisión de plan sin probar. Nada de este documento lo ha visto un niño.

Hay dos ensayos que se citan varias veces. Son cuentas hechas en esta sesión con las reglas de verdad de `sim/economia.js` y con los robots rápido, medio y lento de la sección 01 (`herramientas/simular-economia.js`, la función que juega una jornada), 200 partidas cada vez, sobre una copia de los datos recortada a lo que tiene el prototipo: sin Aula, sin tablón y sin papeles de Tachón, y con las llaves de cada parte. Sirven para ver si el plan cabe en una hora; **no son el alumno robot definitivo** (ese robot no responde cuentas fabricadas por un generador) y sus cifras son órdenes de magnitud.

No se dan fechas. El ritmo lo marcan las pruebas con alumnado y los lotes de arte, no el código.

---

## 2. Qué es la entrega 0 y qué no

Lo fija el concepto (apartado 12.1), y aquí no se amplía:

| Tiene | No tiene |
|---|---|
| Un mapa de cajas con tres lugares | Dibujos: todo son cajas con su nombre |
| Ladrillos y chispas | Motor de dominio: los escalones suben y bajan con una regla fija |
| Una obra a la vez | Estrellas, niveles del cole, segunda cuadrilla |
| Campana y timbre | Tablón, talleres, libreta, Tachón |
| Dos formas de responder: teclear un número y llenar bandejas | Las otras cuatro formas |
| Cinco destrezas de cálculo en tres escalones | Zona del maestro |
| Una variante sin cuentas | Guardado entre semanas, alias y carné |
| Registro de segundos por cuenta, turnos y decisiones, que se descarga en un archivo | Sonido |

**Para qué sirve.** Para contestar, antes de encargar un solo dibujo, las siete preguntas de la tabla del apartado 12.1 del concepto. Y para medir cuántas horas cuesta de verdad una destreza completa.

**Tres piezas de medida que van aparte.** Tres de esas siete preguntas no se pueden contestar con lo de la columna izquierda: piden enunciados escritos, una tanda de «¿Qué operación es?» y un cajón de monedas. Se construyen como **piezas sueltas, fuera del juego**, lo más pequeñas posible (apartado 6). No son la tercera y la cuarta forma de responder del prototipo: son instrumentos de medida, y son lo primero que se quita si no caben.

---

## 3. Lo que ya hay y se aprovecha

| Qué | Dónde | Para qué sirve aquí |
|---|---|---|
| Las reglas de la economía y del reloj, con 64 pruebas | `sim/economia.js`, `datos/economia.json` | Son las del prototipo, tal cual. No se escriben otras ni se inventa ningún precio |
| El robot de la economía | `herramientas/simular-economia.js` | Juega jornadas con esas reglas. Es la base del robot del prototipo (tarea 10) |
| Los textos de los primeros cinco minutos | `datos/textos-calle-1.json` | El guion de la primera parte |
| Las maquetas de cajas grises y su hoja de estilos | `diseno/maquetas/` | La disposición de cada pantalla y las medidas mínimas |
| Las cinco destrezas, con sus tres escalones y un ejemplo resuelto | `datos/mapa-destrezas.json` | Lo que tiene que fabricar cada generador |
| Un generador completo y probado | Anexo A de `diseno/08-tecnica.md` | Plantilla de los otros cuatro |
| El código del barrio | `nucleo/codigo-barrio.js` | Solo para la prueba opcional del apartado 6.4 |

---

## 4. Cómo es el prototipo

### 4.1 Una sesión en dos partes, y por qué

El concepto describe el prototipo como una jornada. Al hacer las cuentas, una jornada jugada desde cero no deja medir lo que el piloto tiene que medir. Primer ensayo (comprobado: jornadas de 20 y de 25 minutos, empezando con los 80 ladrillos del concepto y con Panadería, Papelería, Huerto, cancela, fuente y porche):

- **El Huerto no se compra nunca.** Cuesta 240 ladrillos y en una primera sesión no se reúnen: 0 de 200 partidas, con cualquiera de los tres robots y con jornadas de 20 o de 25 minutos.
- **Casi no hay decisiones.** Después de la parte guiada, el robot medio y el lento encuentran, en la mediana de sus partidas, una sola vez dos compras posibles a la vez; el rápido, una con 20 minutos y dos con 25. El concepto pide tres y dice que con menos «se añade gestión antes de dibujar»: el resultado estaría decidido antes de sentar a los niños.
- **«La misma obra con ayuda y sin ella» no es la misma.** Cada niño compra cosas distintas en minutos distintos, y el lento casi nunca termina la segunda tienda, la de 25 minutos, dentro de la sesión (13 de 200 partidas con una jornada de 20 minutos y 64 de 200 con una de 25).

La salida (supuesto): partir la sesión en dos partes que suman los 25 minutos de una jornada.

| Parte | Qué es | Minutos |
|---|---|---|
| **A. «El primer día»** | Los primeros cinco minutos del concepto: el barrio dormido, la figurita, la primera tienda a elegir, el primer acierto, la cancela y la primera ronda con Reme. No hay alias ni carné, porque el prototipo no guarda entre semanas; en ese rato el niño elige el nombre del cole de la lista. Acaba cuando se abre la cancela, con un timbre corto | Unos 7, con margen (supuesto). En la simulación de la sección 01, que juega esta parte con tiempos fijos, la cancela se abre en el minuto 4:48 para los tres robots (comprobado); la sección 01 la calculaba hacia el 5:50 con la jornada de Vera, y con niños de verdad, que leen y prueban botones, será más |
| **B. «Tres semanas después»** | El juego salta a un barrio preparado, **el mismo para todos**: las dos tiendas abiertas (la que el niño eligió primero sigue siendo «la primera»), la cancela hecha, 230 ladrillos y una caja de la noche de 50 (la calcula sola la economía: 30 de los vecinos y 10 de cada tienda). Hay llaves nuevas: el Huerto, la fuente, el porche, el albero y los naranjos. Jornada libre, con campana y timbre | 18 |

Es la situación de la tercera jornada de Vera en el concepto y la que la sección 01 usó para «la comprobación que importa». Segundo ensayo, con esa parte B (comprobado; la compra del Huerto cae en el minuto 1:20, después de entrar, mirar la novedad y recoger la caja):

| Quién | Inaugura el Huerto en el minuto… (mediana; peor caso) | Veces que encuentra dos compras posibles (mediana; peor caso) | Parte de la jornada con una tarea delante (mediana) |
|---|---|---|---|
| Mirando, sin echar una mano | No lo inaugura: al timbre le faltan 7 minutos | 1; 1 | 0 % |
| Robot rápido | 6,0; 9,3 | 3; 2 | 43 % |
| Robot medio | 7,8; 13,3 | **2; 2** | 54 % |
| Robot lento | 10,4; 17,3. Lo inaugura en 196 de 200 partidas; en las otras cuatro le falta un minuto y pico | 2; 1 | 59 % |

Con solo dos arreglos (fuente y porche), el robot medio se queda sin nada que comprar antes del timbre en 62 de 200 partidas; con los cuatro, en ninguna. Por eso la parte B lleva cuatro. Con 15 minutos en vez de 18, el lento deja de inaugurar el Huerto en 20 de cada 200.

**Lo que este ensayo deja claro antes de empezar.** El robot medio encuentra dos momentos con dos compras posibles, no tres. Se ha probado a abrir además la pista pintada y el reloj de la fachada, y a empezar con 280 ladrillos en vez de 230: solo con 280 ladrillos y sin llaves nuevas la mediana sube a tres, y vuelve a dos en cuanto se abre también la pista (comprobado). Es un resultado que depende de un detalle, no algo en lo que apoyarse. La razón es de fondo: con una sola obra a la vez, en 18 minutos solo hay tres o cuatro momentos en que la cuadrilla está libre. No se ha tocado nada para forzarlo; está contado en el apartado 12.

Lo que se gana: todos compran en las mismas condiciones, así que la obra es de verdad la misma; hay decisiones que tomar; y el prototipo enseña de paso el momento de «volver» (el recordatorio y la caja de la noche). Lo que se pierde: el barrio de la parte B no es el que el niño dejó en la parte A, salvo en la tienda que eligió primero.

### 4.2 El mapa de cajas

Una sola pantalla, con la disposición de la maqueta `02-mapa.html`: barra de arriba (ladrillos, chispas, la campana, «Tocar el timbre ya»), el mapa en el centro y la columna «Lo siguiente» a la derecha.

| Caja | Qué es | Precio y obra (de `datos/economia.json`) |
|---|---|---|
| Conserjería de Reme | Siempre encendida. Aquí están el farol y la ronda de obra | — |
| Panadería de Rafa | Lugar. «El de las bandejas» | 50 ladrillos. La primera tienda tarda 2 minutos; la otra, 25 |
| Papelería de Yoli | Lugar. Lotes, cajas y estantes | 50 ladrillos |
| Huerto | Lugar. «El de los bancales» | 240 ladrillos, 24 minutos |
| El cole | La cancela, y en la parte B la fuente, el porche, el albero y los naranjos | Cancela 60 y 8 minutos; fuente 40 y 5; porche 50 y 10; albero 80 y 20; naranjos 100 y 20 |

Cada caja enseña su estado con palabras (DORMIDO, CON LLAVE, EN OBRAS con su reloj, ABIERTO), su precio y «te faltan N». «Inaugurar» es pasar la caja de rayas grises a banda azul, con la cinta que se corta con la barra espaciadora. No hay ola de color: no hay dibujo sobre el que hacerla.

**Los tres lugares** son la Panadería, la Papelería y el Huerto. La Conserjería y el cole no cuentan como lugares donde se atiende.

### 4.3 Las cinco destrezas y dónde salen

Son cinco de las diez principales del apartado 12.2 del concepto, con los identificadores del mapa. Dónde sale cada una es lo que dice el mapa de destrezas, quitando los sitios que el prototipo no tiene (el Aula y el Comedor):

| Destreza | Forma de responder | Dónde sale |
|---|---|---|
| `filas-por-columnas` | Llenar bandejas; en el escalón alto, teclear | Panadería (bandejas), Huerto (bancales) y el botón «Lo calculo yo» del Huerto («4 bancales con 6 lechugas cada uno») |
| `tablas-del-2-5-y-10` | Teclear un número | Panadería y ronda de obra |
| `tablas-del-3-4-y-6` | Teclear un número | Panadería, Papelería y ronda de obra |
| `repartir-en-cajas-con-resto` | Llenar bandejas, con la segunda casilla para lo que sobra; en el escalón alto, teclear | Panadería (bolsas), Papelería (cajas) y el botón «Lo calculo yo» de una obra (cajas de azulejos, bancos para que nadie se quede de pie) |
| `sumar-y-restar-de-cabeza-hasta-100` | Teclear un número | Ronda de obra |

Las cinco usan solo las dos formas del prototipo, y el dibujo de bandejas sirve también para los bancales del Huerto. El Huerto tiene una sola destreza en el prototipo; sus turnos alternan los escalones, no las destrezas. (Un primer borrador de este plan ponía el reparto en el Huerto y las tablas del 2, el 5 y el 10 en la Papelería; el mapa no lo dice y se ha seguido el mapa.)

Los botones «Lo calculo yo» (supuesto) entran porque el concepto los pone en el bucle (apartado 4.1, tercera entrada), porque el registro ya prevé la «cuenta de gestión» y porque los robots de los ensayos los pulsan. Son optativos, como en el juego: si no se pulsan, la compra sigue igual. El apartado 12.1 del concepto no los nombra, así que son lo primero que se quita del prototipo si no cabe; quitarlos no deja sin medir ninguna de las siete preguntas.

**Sin motor de dominio.** Cada destreza empieza en el escalón 1. Tres aciertos seguidos a la primera suben un escalón; dos fallos seguidos bajan uno (supuesto). En un turno, los clientes van alternando las destrezas de ese lugar. No se guarda ningún perfil.

**Lo que sí se respeta de las reglas del concepto,** porque es lo que se quiere medir: las cuentas las empieza el niño pulsando un bocadillo; mientras hay una cuenta delante la franja está quieta y la campana no se ve; el efecto llega después; el error enseña las bandejas con sus filas y se convierte en un problema más pequeño; lo corregido cobra la mitad y no da chispas; hay revancha al final del turno; y una respuesta errónea en menos de segundo y medio no cuenta.

### 4.4 La variante sin cuentas

Sirve para ver si la gestión entretiene por sí sola. Para que la comparación sea justa, lo único que cambia son las cuentas; el ritmo de ladrillos y de obras tiene que ser el mismo (supuesto):

| | Con cuentas | Sin cuentas |
|---|---|---|
| Los tenderos | Tienen un bocadillo: «¿Me echas una mano?» | Despachan solos |
| Los ladrillos | La caja de cada turno | Cada tienda deja sola la caja de un turno medio (45 ladrillos) cada tres minutos y pico; el niño la recoge con un clic |
| Las chispas | De los aciertos a la primera | Reme enciende una luz del farol cada cierto rato; el niño decide en qué obra las gasta |
| Lo que hace el niño | Comprar, decidir, echar una mano, inaugurar | Comprar, decidir, recoger, gastar el farol, inaugurar |

Los dos ritmos («cada tres minutos y pico», «cada cierto rato») se ajustan con el robot antes de la sesión: la tarea 15 está hecha cuando el robot sin cuentas termina con las mismas inauguraciones que el robot medio, una arriba o una abajo. Una primera versión del ensayo, con clientes que se despachaban en cuatro segundos, lo terminaba todo en la mitad de tiempo: así no se compara nada.

**Cuándo se juega.** No sustituye a la jornada, porque dos de las preguntas del concepto tienen su umbral escrito sobre diez niños («menos de 6 de 10», «menos de un tercio») y los diez tienen que haber jugado con cuentas. Va en un **rato final de 8 minutos**: los puestos impares siguen con cuentas y los pares pasan a sin cuentas. Todos reciben tres llaves nuevas (la pista pintada, el reloj de la fachada y las persianas) para que haya qué comprar. Se comparan los dos grupos en el mismo momento de la hora, igual de cansados. Con cinco y cinco es una impresión, no una medida.

---

## 5. Lo que el juego mide solo y el archivo que descarga

El formato del registro y la lista cerrada de sucesos están en `diseno/08-tecnica.md`, apartado 12. En resumen:

- **Un archivo por ordenador,** `matemopolis-piloto-P07-AAAA-MM-DD.json`, con el número de puesto y sin alias ni nombres. Se descarga con el botón «Terminar» de la última pantalla.
- **Se va guardando en el navegador con cada suceso.** Si un ordenador se reinicia, la sesión se retoma y el registro no se pierde.
- **La pantalla de datos** enseña, ya calculados, los números que hacen falta para la hoja del apartado 9, por si la descarga falla:

| Número | Para qué pregunta |
|---|---|
| Respuestas, cuántas a la primera, y mediana de segundos por cuenta (turno y ronda aparte) | 1 |
| Minutos con tarea y su parte del total | 1 y el indicador del 60 % |
| De cada obra: minuto de compra, minuto de inauguración y minuto en que se habría inaugurado mirando | 2 |
| Minutos de obra adelantados por cada minuto de tarea | 2 |
| Tareas empezadas por su cuenta en la parte B | 3 |
| Puerta elegida tras el timbre y segundos en cada una | 4 |
| Segundos hasta la primera pulsación en cada enunciado | 5 |
| Compras hechas con dos o más obras posibles | 6 |
| En el rato final: acciones por minuto y segundos sin tocar nada | 6 |
| Monedas: segundos y correcciones con clic y con arrastre | 7 |
| Primer acierto y primera inauguración de la parte A, en segundos | Los objetivos del apartado 2.4 del concepto |

- `herramientas/analizar-piloto.js` lee los diez archivos y escribe la tabla del apartado 10 con lo que toca decidir.

---

## 6. Las piezas de medida

### 6.1 Las tres puertas (pregunta 4)

Después del timbre, una pantalla con tres puertas del mismo tamaño y en orden distinto en cada puesto: **Decorar** (elegir el color del borde de cada caja abierta y poner tres bancos), **Mirar el álbum** (la lista de lo inaugurado con su minuto y el mando «antes y después») y **¿Qué operación es?** (enunciados cortos en los que se elige la operación sin calcular). Arriba, una sola frase: «Quedan cinco minutos. Ninguna puerta da nada.» Se puede cambiar de puerta. El juego apunta la primera elección, el orden y los segundos en cada una.

### 6.2 Tres enunciados para todos (pregunta 5)

La puerta de las operaciones solo la abren los que quieren, y el tiempo de lectura hay que medirlo en los diez. Por eso, al final, todos leen **tres enunciados** de «¿Qué operación es?»: 20, 25 y 30 palabras, con cuatro botones (sumar, restar, multiplicar, repartir). El juego mide los segundos desde que aparece el enunciado hasta la primera pulsación. **Es una aproximación:** mide leer y decidir, no solo leer.

Los enunciados salen de las doce plantillas de problemas de un paso de la primera calle. Hacen falta ocho: cinco para la puerta y tres para el final. Si las plantillas no existen todavía cuando se programe, se escriben ocho para el piloto con las reglas del concepto: tres frases como mucho, la pregunta aparte y ninguna palabra que anuncie la operación.

### 6.3 El cajón de monedas (pregunta 7)

Una página suelta, `prototipo/monedas.html`. Pide juntar cuatro cantidades con monedas: dos con clic y dos arrastrando, en orden distinto según el puesto. La hacen **tres o cuatro alumnos**, como dice el concepto, no los diez. Mide segundos, monedas quitadas y monedas soltadas fuera.

### 6.4 Opcional y en otra visita: copiar y teclear un código

El cálculo de `diseno/08-tecnica.md` dice que el código del barrio tiene 48 caracteres, y nadie sabe cuánto tarda un niño de 8 años en copiarlos y teclearlos. Una página suelta, `prototipo/codigo.html`, enseña un código de doce grupos, lo esconde, pide teclearlo desde el papel y mide los segundos y los fallos con el programa que ya existe. **No cabe en la hora del piloto.** Se propone para la visita de la semana siguiente, la de comprobar si los ordenadores han conservado lo guardado: tres niños, cinco minutos.

---

## 7. La lista de tareas, en orden

Cada tarea está hecha cuando se cumple su criterio, no cuando «ya funciona». Las tareas 1 a 10 no tienen pantalla y se comprueban con `node --test`.

| N.º | Tarea | Archivos nuevos | Está hecha cuando… | Sirve para |
|---|---|---|---|---|
| 1 | Preparar la carpeta y la prueba de limpieza | `CLAUDE.md` y `PLAN.md` del juego; `pruebas/limpieza.test.js` | La prueba falla si alguien mete la hora del ordenador o el azar sin semilla en las reglas (se comprueba metiéndolo y quitándolo), y pasa | Todo lo demás |
| 2 | El reloj y el azar | `nucleo/reloj.js`, `nucleo/azar.js` | Con el reloj de prueba, una jornada de 18 minutos pasa en milésimas y da el timbre en su segundo | El alumno robot |
| 3 | Los datos del prototipo | `datos/prototipo.json` | Una prueba comprueba que todo lo que nombra existe en `datos/economia.json` y que no trae ningún precio ni duración propios. Lleva el guion de la parte A, el barrio preparado de la parte B y las tres llaves del rato final | Apartado 4 |
| 4 | Los cinco generadores, uno por archivo | `actividades/generadores/…` y su prueba | Cada uno pasa las nueve exigencias del apartado 5.4 de la sección 08 con 5 000 semillas por escalón y lugar. **Se apuntan las horas de cada uno** (apartado 8) | Pregunta 1 y el coste por destreza |
| 5 | El dibujo de las bandejas | `actividades/visuales/bandejas.js` | Recibe datos y devuelve el dibujo como texto; una prueba lo compara con una copia guardada; con «tapadas» no se puede contar la respuesta | Las dos formas |
| 6 | Las dos formas de responder, mitad sin pantalla | `actividades/respuestas/teclear-numero.js`, `marcar-dibujo.js` | Para cualquier cuenta de los cinco generadores, los gestos de la respuesta buena dan «bien» y los de cada error típico dan «mal»; una respuesta vacía no se puede confirmar | Todo |
| 7 | La regla fija de los escalones | `prototipo/escalones.js` | Tres aciertos seguidos suben, dos fallos bajan, y nunca se sale del 1 al 3 | Pregunta 1 |
| 8 | El registro | `nucleo/registro.js` | De una sesión fabricada a mano salen los números del apartado 5, calculados por otro camino en la prueba; ningún suceso lleva alias | Las siete preguntas |
| 9 | El hilo de la jornada | `sim/jornada.js` | Recibe acciones y devuelve la partida y los avisos para la pantalla. La regla que elige el escalón se le pasa desde fuera: hoy la fija, mañana el motor. Ninguna acción deja una partida que la economía rechace | Todo |
| 10 | El robot del prototipo y sus cotas | `herramientas/robot-prototipo.js`, `pruebas/prototipo.test.js` | El robot juega por el hilo de la jornada (tarea 9), con cuentas fabricadas por los generadores. Pasan estas pruebas, con 200 partidas por robot: (a) parte A: primer acierto antes del minuto 1 y primera inauguración antes del minuto 2 con el robot medio; (b) parte B: quien compra el Huerto en el primer minuto y solo mira no lo inaugura; el rápido, el medio y el lento sí, en 19 de cada 20 partidas; (c) se apunta cuántas veces encuentra el robot medio dos compras posibles: es la línea de base de la fila 6 del apartado 10; (d) nadie se queda sin nada que comprar antes del timbre; (e) se apunta qué parte del tiempo pasa el robot medio con una tarea delante, y se avisa si sale del 55 al 65 %; (f) un minuto de tarea adelanta la obra al menos el doble que un minuto mirando, también para el lento. Hoy, con el robot de la economía, (b) y (d) se cumplen; (c) da 2; (e), un 54 %; y en (a) la primera inauguración cae en el 1:05, pero el primer acierto también, cinco segundos tarde: se arregla acortando lo que va antes de la primera compra, no cambiando el objetivo (apartado 12) | Que la sesión pueda medir algo |
| 11 | Las pantallas de cajas | `prototipo/index.html`, `prototipo/ui/…` | Con solo ratón y con solo teclado se recorre una sesión entera; a 1366 × 768 y a 1024 × 600 no se corta ningún texto y nada que se pulse mide menos de 64 píxeles; la consola no enseña fallos | Todo |
| 12 | La parte A, con «Lo siguiente» como datos | Dentro de `datos/prototipo.json` | Una persona que no lo ha visto llega sola a la primera inauguración; cada instrucción tiene doce palabras como mucho (lo comprueba una prueba) | Objetivos del apartado 2.4 del concepto |
| 13 | El salto a la parte B | — | Tras el timbre corto: una línea de Reme, la caja de la noche y las llaves nuevas. La tienda elegida en la parte A sigue marcada como la primera | Preguntas 2, 3 y 6 |
| 14 | Guardar dentro del día, descargar y la pantalla de datos | — | Cerrar el navegador en mitad de la parte B y volver a abrir retoma la jornada con sus minutos; «Terminar» descarga el archivo; `analizar-piloto.js` lo lee sin fallos | Todo |
| 15 | La variante sin cuentas y el rato final | — | El robot sin cuentas termina con las mismas inauguraciones que el robot medio, una arriba o una abajo; los puestos pares e impares caen cada uno en su variante sin tocar nada | Pregunta 6 |
| 16 | Las piezas de medida | `prototipo/puertas…`, `prototipo/monedas.html` y, si se quiere, `prototipo/codigo.html` | Las tres puertas salen en orden distinto en cada puesto; los tres enunciados tienen 20, 25 y 30 palabras; el cajón funciona con clic y con arrastre | Preguntas 4, 5 y 7 |
| 17 | Funcionar sin internet | `herramientas/lista-de-archivos.js`, `sw.js` | Con la red quitada, recargar la página funciona; la portada enseña el número de versión; una prueba falla si la lista no está al día | Que un corte de red no estropee la hora |
| 18 | La herramienta que lee los archivos | `herramientas/analizar-piloto.js` | Con diez archivos jugados por robots escribe la tabla del apartado 10 y marca qué filas salen mal | El día después |
| 19 | Ensayo general | — | Una persona juega la sesión completa con un cronómetro al lado y cabe en la hora; pasa la lista de comprobaciones de la sección 08 (apartado 13); la hoja de observación se ha rellenado una vez de prueba | La sesión |
| 20 | La sesión con diez alumnos | — | Hay diez archivos y una hoja de observación rellena | — |
| 21 | Analizar y decidir | — | La tabla del apartado 10 está rellena, las decisiones están en `PLAN.md` y lo hablado en `BITACORA.md`; las dos simulaciones se han vuelto a pasar con los segundos reales | Lo que venga después |

**Por qué este orden.** Primero lo que se prueba sin pantalla, que es lo que se queda para la calle jugable (tareas 1 a 10). Después las pantallas, que son de usar y tirar (11 a 16). Lo último, lo que rodea a la sesión. La tarea 10 va antes que ninguna pantalla a propósito: si el robot dice que la sesión no puede medir algo, se arregla en los datos, no con diez niños delante.

**Qué se queda y qué se tira.** Se quedan los generadores, las formas de responder, el dibujo de bandejas, el registro, el reloj, el azar, el hilo de la jornada y las pruebas. Se tira la carpeta `prototipo/` entera.

---

## 8. Medir lo que cuesta una destreza

El concepto pide medir las horas reales de las cinco primeras destrezas y rehacer con ese número la cuenta del ciclo, que hoy son entre 80 y 100 destrezas sin haber medido ninguna. Al acabar cada destreza se apunta una línea en `BITACORA.md`:

| Destreza | Generador y sus pruebas | Forma de responder y dibujo que ha hecho falta | Textos y ejemplo resuelto | Arreglos después del ensayo | Total |
|---|---|---|---|---|---|
| (una fila por destreza) | horas | horas | horas | horas | horas |

Se apunta aparte lo que se hace una sola vez y sirve para todas (las dos formas de responder, el dibujo de bandejas), para no cargárselo a la primera destreza.

---

## 9. La sesión con diez alumnos

### 9.1 Antes

- [ ] Diez ordenadores, numerados del 1 al 10 con un papel pegado. Un niño por ordenador.
- [ ] El prototipo abierto una vez en cada uno, con el usuario con el que entran los niños, y cerrado. Así ya funciona sin red.
- [ ] La portada de los diez enseña el mismo número de versión.
- [ ] Papel y lápiz en cada mesa.
- [ ] La hoja de observación impresa y un reloj a la vista.
- [ ] Decidido qué tres o cuatro puestos harán el cajón de monedas.
- [ ] La dirección, avisada si Pablo lo ve necesario (el registro es anónimo; pregunta 4 del apartado 13).
- [ ] **Ningún papel con qué niño se sienta en qué puesto.**

### 9.2 El guion de la hora

| Minuto | Qué pasa | Qué dice el maestro |
|---|---|---|
| 0 a 5 | Se sientan, abren el acceso directo y teclean su número de puesto | «Hoy probáis un juego que está a medio hacer. No hay dibujos todavía. Me interesa saber qué os parece.» Nada más |
| 5 a 12 | **Parte A,** «el primer día». Guía el juego | Nada. Si alguien se atasca con el ratón o el teclado, se le ayuda y se apunta |
| 12 a 30 | **Parte B,** «tres semanas después». Dieciocho minutos de campana | **Nada.** Ni «echad una mano», ni «haced cuentas», ni «así va más rápido». Es el rato sin consigna |
| 30 | Timbre | — |
| 30 a 35 | Las tres puertas | «Quedan cinco minutos. Podéis entrar en la puerta que queráis. Ninguna da nada.» |
| 35 a 43 | Rato final: impares con cuentas, pares sin cuentas | «Ahora el juego cambia un poco. Seguid.» |
| 43 a 46 | Los tres enunciados y «Terminar», que descarga el archivo. En los tres o cuatro puestos elegidos sale antes el cajón de monedas, y esos acaban hacia el minuto 49 | «Leed con calma. No hay prisa.» |
| 49 a 52 | Las preguntas a mano alzada | Las del apartado 9.4 |
| 52 a 55 | Enseñar los estilos, los dos tonos y a Tachón a tres o cuatro alumnos (es de la sección de arte; va en esta misma hora porque así lo pide el concepto) | — |

**Si falta tiempo,** se quita por este orden: el cajón de monedas (pregunta 7), los estilos y Tachón (otro día), el rato final (se pierde la variante sin cuentas) y, lo último, las tres puertas. La parte B no se acorta: con menos de 18 minutos el alumno lento deja de inaugurar el Huerto.

**Si un ordenador falla,** el niño pasa a mirar con un compañero y ese puesto se tacha en la hoja. No se sienta de dos en dos a nadie que esté jugando: estropearía dos registros.

### 9.3 La hoja de observación

El maestro apunta solo lo que el juego no puede saber. Una raya en la casilla del puesto cada vez que lo ve. No se escribe ningún nombre.

Fecha: ________ · Versión del juego: ________ · Alumnos presentes: ____ · Curso: ____

| Qué mira | P1 | P2 | P3 | P4 | P5 | P6 | P7 | P8 | P9 | P10 |
|---|---|---|---|---|---|---|---|---|---|---|
| **Parte A** | | | | | | | | | | |
| Necesita ayuda para empezar o con el ratón y el teclado (no con las cuentas) | | | | | | | | | | |
| Enseña algo suyo al de al lado | | | | | | | | | | |
| **Parte B, sin consigna** | | | | | | | | | | |
| Pregunta «¿qué hago ahora?» | | | | | | | | | | |
| Mira la pantalla del vecino para saber qué hacer | | | | | | | | | | |
| Usa el papel para una cuenta | | | | | | | | | | |
| Protesta por una cuenta o suspira | | | | | | | | | | |
| Dice en voz alta algo de la obra («¡ya casi!», «¡ha saltado!») | | | | | | | | | | |
| **Las tres puertas** | | | | | | | | | | |
| Elige lo mismo que el de al lado después de mirarle | | | | | | | | | | |
| **Rato final** (rodea los pares: son los que van sin cuentas) | | | | | | | | | | |
| Mira a otro lado, se levanta o pregunta si ya ha terminado | | | | | | | | | | |
| Pide que le vuelvan las cuentas, o que se las quiten | | | | | | | | | | |
| **Enunciados** | | | | | | | | | | |
| Mueve los labios, sigue con el dedo o pide que se lo lean | | | | | | | | | | |
| **Cajón de monedas** (solo los que lo hacen) | | | | | | | | | | |
| Con arrastre se le cae la moneda o se enfada | | | | | | | | | | |

¿He dicho yo algo durante la parte B que empujara a hacer cuentas? Sí / No. ¿Qué? ________________

Incidencias (ordenadores que fallan, cortes, interrupciones): ________________

Dos preguntas sueltas, a dos niños cualesquiera, al acabar la parte B: «¿Por qué ha terminado antes tu Huerto?». Se apunta lo que digan, tal cual: ________________ / ________________

### 9.4 Las preguntas a mano alzada

El concepto (apartado 4.5) pide tres. Se cuentan manos y se apunta el número:

1. «Si quitáramos las cuentas del juego, ¿quién lo preferiría así?» ____ de ____
2. «Si no hubiera sonado el timbre, ¿quién habría seguido?» ____ de ____
3. «¿Quién lo ha abierto en casa?» **No se puede hacer en esta sesión:** es la primera vez que lo ven y no tienen la dirección. Se guarda para el piloto de la calle jugable.

Y una más, solo para los cinco que han jugado el rato final sin cuentas: «¿Cuál de las dos maneras os ha gustado más?» Con cuentas ____ · Sin cuentas ____

---

## 10. Qué se decide con cada resultado

Las siete filas y la última columna son las de la tabla del apartado 12.1 del concepto. Lo añadido es cómo se calcula cada número y cuándo se considera que «sale mal». Donde el concepto no da una cifra, la raya es un **supuesto** de este plan y se dice.

| N.º | Se mide | Lo mide el juego así | Lo mira el maestro | Sale mal si… | Qué se hace (lo que dice el concepto) |
|---|---|---|---|---|---|
| 1 | Segundos reales por cuenta y respuestas por jornada | Mediana de segundos por cliente y por cuenta de ronda de cada niño; respuestas en los 25 minutos de las partes A y B; cuántas a la primera; parte del tiempo con tarea | Quién se atasca con el manejo y no con las cuentas | (supuesto) La mediana de la clase cae fuera de los 20 a 60 segundos por cliente con los que se ha simulado, o la mitad de la clase no llega a 15 respuestas | Se recalculan obras, chispas y el número de destrezas con medalla. En cualquier caso, las dos simulaciones se vuelven a pasar con los segundos reales |
| 2 | A qué minuto se inaugura la misma obra con ayuda y sin ella | De cada obra: minuto de compra, minuto de inauguración y minuto en que se habría inaugurado mirando (compra más duración). Y los minutos de obra adelantados por cada minuto de tarea | Lo que contestan a «¿por qué ha terminado antes tu Huerto?» | Algún niño que ha acertado a la primera al menos la mitad de sus cuentas adelanta menos de dos minutos de obra por minuto de tarea; o alguno que compró el Huerto en los tres primeros minutos e hizo dos tareas no lo inaugura | Se corrige la regla de las chispas antes de seguir |
| 3 | Cuántos atienden un segundo turno sin que nadie se lo diga, en un rato sin consigna | Niños que en la parte B empiezan por su cuenta al menos una tarea (los turnos de la parte A son guiados y no cuentan). Se da también cuántos empiezan dos o más | Si él mismo ha dicho algo; si se copian entre vecinos | **Son menos de 6 de 10** | Se rehace el bucle |
| 4 | Qué eligen tras el timbre cuando nada paga | Primera puerta elegida y segundos en cada una | Quién elige mirando al vecino | **Menos de un tercio elige las matemáticas:** 3 o menos de 10 | Se cambia la forma de pagar: se quitan las chispas por cuenta, se paga solo el turno entero y se dan más premios que no se anuncian (apartado 4.5 del concepto) |
| 5 | Cuánto tarda en leer un enunciado el cuarto más lento | Segundos hasta la primera pulsación en los tres enunciados del final. Con diez niños, se mira el tercero más lento | Quién mueve los labios o pide que se lo lean | **Pasa de unos 40 segundos** | Se acortan todos los enunciados |
| 6 | Cuántas decisiones con dos opciones posibles toman, y si la variante sin cuentas aburre | Compras hechas en la parte B cuando había dos o más obras que se podían pagar; se mira la mediana, **al lado de la del robot medio** (hoy, 2). En el rato final: acciones por minuto y segundos sin tocar nada, grupo por grupo | Las rayas del rato final, grupo por grupo | **La mediana es menor de tres.** Ojo: el robot ya da dos, así que si los niños dan dos, el fallo es del prototipo con una sola cuadrilla y no dice nada de ellos; si dan menos que el robot, sí Para «aburre» no hay cifra en el concepto; (supuesto) aburre si tres de los cinco sin cuentas tienen rayas de mirar a otro lado, o si ese grupo pasa quieto el doble de tiempo que el otro | Se añade gestión antes de dibujar |
| 7 | Clic frente a arrastre en el cajón de monedas | Segundos, monedas quitadas y monedas soltadas fuera, con cada manera | Las manos de los tres o cuatro que lo prueban | No tiene raya | Se elige con lo que se vea. El arrastre queda como opción si les sale bien |

Tres cosas que no están en esa tabla y también se miran:

- **Los objetivos de los primeros cinco minutos** (apartado 2.4 del concepto): primer acierto antes del minuto 1 y primera inauguración antes del minuto 2, en la mediana de los diez. Si no salen, se recorta el arranque antes de nada.
- **El indicador del 60 %:** entre el 55 y el 65 % del tiempo con una tarea delante. Si baja, se acortan las esperas (apartado 4.4 del concepto).
- **La diferencia entre el más lento y la mediana** en lo inaugurado en la parte B. El concepto dice que, si es mayor de «un arreglo», lo primero que se corrige es el tamaño de los turnos cortos. En el prototipo los turnos cortos se activan con la misma regla de la economía (a partir de 40 segundos por cuenta).

**Lo que una sesión no puede decir.** Con diez niños y una hora, todo esto son señales para corregir el rumbo, no pruebas. Y no dice nada de si aprenden: el concepto ya avisa de que con una sola sesión el efecto esperable es casi nulo y de que no hay que pasar ninguna prueba en papel.

---

## 11. Después de la sesión

1. **Recoger los diez archivos** de la carpeta de descargas de cada ordenador, con una memoria del centro. Si no da tiempo, se quedan: el registro sigue dentro del navegador.
2. **Pasar la herramienta** (`node herramientas/analizar-piloto.js carpeta`) y rellenar la tabla del apartado 10 con sus números y las rayas de la hoja.
3. **Volver a pasar las dos simulaciones** con los segundos por cuenta reales. Es el dato del que dependen todos los precios y todas las duraciones.
4. **Escribir las decisiones** en `PLAN.md` y lo hablado en `BITACORA.md`. Los archivos del piloto no se suben al repositorio.
5. **La visita de la semana siguiente** (cinco o diez minutos): abrir el prototipo en esos mismos ordenadores con el mismo usuario. La pantalla de datos dice si lo guardado sigue ahí, y a simple vista se ve si los archivos siguen en la carpeta de descargas. Es repetir, en los diez ordenadores del piloto, la comprobación que el concepto pone por delante de todo lo demás (apartado 11.1). La comprobación de verdad tiene su propia página, `prueba-ordenadores/`, que es de otra sección y conviene haber pasado antes. En esa visita cabe la prueba opcional del código (apartado 6.4).

---

## 12. Lo que no encaja del concepto y la salida que se ha tomado

1. **Lo que el piloto tiene que medir no cabe en lo que el prototipo tiene.** La tabla del apartado 12.1 pide medir el tiempo de lectura de un enunciado, qué se elige entre tres puertas (una es «¿Qué operación es?») y clic frente a arrastre en el cajón de monedas. El mismo apartado dice que el prototipo tiene dos formas de responder y cinco destrezas de cálculo. Salida: el juego se queda en lo que dice la lista y las tres medidas van en piezas sueltas, pequeñas y fuera del juego (apartado 6).
2. **Una sola jornada desde cero no deja medir dos de las siete preguntas** (apartado 4.1, con sus cifras). Salida: dos partes que suman 25 minutos, la segunda con un barrio preparado igual para todos. No se ha tocado ningún precio ni ninguna duración.
3. **«Una obra a la vez» y «tres decisiones».** Aun con el barrio preparado, el robot medio y el lento encuentran dos momentos con dos compras posibles y no tres (comprobado en la segunda pasada; en el primer borrador el medio daba tres). La sección 01 llegó a lo mismo con la calle entera: tres momentos con dos compras posibles no caben siempre con una sola cuadrilla, y el prototipo, por el concepto, tiene una sola obra a la vez. Si los niños dan menos de tres, puede ser el prototipo y no ellos. Salida: se deja la raya del concepto, se pone al lado el número del robot medio (fila 6 del apartado 10) y se avisa aquí de que el robot ya no la alcanza. No se ha añadido una segunda cuadrilla al prototipo, porque el concepto la deja fuera.
4. **La variante sin cuentas no está definida en el concepto.** «Sin cuentas» a secas, con las reglas de «qué pasa sin matemáticas», deja al niño sin ladrillos a los tres minutos: aburriría por falta de cosas que hacer, no por falta de cuentas. Salida: los tenderos despachan solos al ritmo de un alumno medio (apartado 4.4).
5. **«Un segundo turno» admite dos lecturas:** un turno más después del guiado, o dos por su cuenta. Salida: se decide con la primera y se da también la segunda.
6. **La tercera pregunta a mano alzada («quién lo ha abierto en casa») no se puede hacer** en una primera y única sesión.
7. **Los primeros cinco minutos duran algo más de cinco.** En la simulación de la sección 01, que juega esa parte con tiempos fijos, la cancela se abre en el 4:48; la propia sección 01 la calculaba hacia el 5:50 siguiendo a Vera; y con niños que leen y prueban botones será más (supuesto). Por eso la parte A tiene siete minutos. Y el objetivo de «primer acierto antes del minuto 1» no se cumple ni en la simulación: siguiendo la tabla del propio concepto (compra en el 0:40, bocadillo en el 0:55) y sumando los veinte segundos que la simulación da para entrar, el primer acierto cae en el 1:05 (comprobado). Salida: el objetivo se deja como está en la tarea 10; como el robot no lo cumple, se acorta lo que va antes de la primera compra, no se cambia el objetivo.
8. **El registro con los segundos de cada cuenta y la regla de privacidad** de que las respuestas con sus tiempos no salen del ordenador: se resuelve con un registro anónimo (sección 08, apartado 12.1).
9. **El indicador del 60 % ya va justo en el robot.** En la parte B, el robot medio pasa el 54 % del tiempo con una tarea delante, el rápido el 43 % y el lento el 59 % (comprobado). El concepto pide entre el 55 y el 65 %. Con el rápido por debajo, la parte B tiene más espera de la que conviene; si los niños dan lo mismo, la regla del concepto es acortar las esperas, no recortar las inauguraciones. Salida: no se toca nada antes del piloto; la tarea 10 lo apunta y avisa.
10. **Dónde sale cada destreza.** El primer borrador ponía el reparto con resto en el Huerto y las tablas del 2, el 5 y el 10 en la Papelería, y el mapa de destrezas no lo dice. Salida: se sigue el mapa (apartado 4.3), que es el archivo único del concepto. El Huerto se queda con una sola destreza.

---

## 13. Preguntas para Pablo

1. **¿Te vale partir la sesión en «el primer día» y «tres semanas después»?** Sin eso, el piloto no puede decir nada del Huerto ni de las decisiones. La otra salida es una sesión más larga o dos sesiones.
2. **¿Tienes una hora entera, de 55 minutos de reloj?** El guion ocupa 55. Si son 45, dime qué prefieres quitar; el orden propuesto está en el apartado 9.2.
3. **¿Puedes sentar a diez alumnos, uno por ordenador,** y dejar a los demás con otra tarea? Con parejas, el registro no sabría de quién es cada respuesta.
4. **¿Avisas a la dirección antes de la sesión?** El archivo no lleva alias ni nombres, solo el número de puesto, siempre que no apuntes quién se sienta dónde.
5. **¿Te cabe la visita de la semana siguiente,** con tres niños cinco minutos para la prueba del código? Es lo único que puede decir si un código de doce grupos se puede teclear.
6. **¿Quién elige a los diez?** Lo ideal es que haya de todo: dos o tres que calculan despacio y dos o tres que leen despacio. Si son los diez más rápidos, el piloto no dirá nada de lo que más importa.
7. **¿Te vale que la fila de las decisiones se lea contra el robot?** El concepto dice «menos de tres decisiones, se añade gestión», pero con una sola obra a la vez el robot medio ya da dos. Si los niños dan dos, lo que falla es el prototipo; si dan menos que el robot, son ellos. La otra salida es dar al prototipo la segunda cuadrilla, que el concepto deja fuera.
