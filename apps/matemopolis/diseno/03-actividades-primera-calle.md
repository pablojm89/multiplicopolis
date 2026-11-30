# Matemópolis · 03 · Las actividades de la primera calle, al detalle

**Resumen.** La primera calle sirve **para 3.º y para 4.º** desde el principio, porque Pablo da un curso distinto cada año: las **24 destrezas de 3.º** están detalladas una a una en el apartado 3 y las **30 de 4.º**, con lo que cambia en cada lugar, en el apartado 14 (16 de ellas son nuevas y tienen ficha propia). Cada ficha dice qué ve el niño, cómo responde, qué números salen en cada escalón, los dos errores que se reconocen con su pista y en qué problema más pequeño se convierte el error; el ejemplo resuelto va en **estilo tradicional**, y el ABN queda como opción del montaje para más adelante. Los problemas escritos salen de **45 plantillas**, cada una con un tamaño de números de 4.º: la herramienta que las vigila ha fabricado 39 200 casos sin encontrar un error y detecta los 43 estropicios que se le han hecho a propósito. Los ocho botones de gestión pasan la prueba del concepto (lo que responde el niño es lo que se hace), y al menos dos de cada cinco clientes de un turno se atienden con clics, también en 4.º, donde las cuentas de cuaderno largas van al Aula y al tablón y no a los mostradores. **Nada de esto lo ha probado un niño:** los rangos, las pistas y los errores elegidos son supuestos hasta el piloto. Han salido **quince puntos del concepto que no encajan** (apartado 11); el que más pesa en 3.º es que los problemas con lenguaje que engaña y los de repartir solo sirven para decidir la operación, y en 4.º, que el Huerto no tiene ninguna destreza propia.

Escrito el 29-11-2026 y revisado el mismo día con un recuento nuevo de todas las reglas de números (apartado 9): se han completado reglas en seis fichas, corregido recuentos en cinco y ampliado la ficha de las tablas del 3, del 4 y del 6. Ampliado después, también el 29-11-2026, con las decisiones de Pablo de ese día (bitácora): la calle para 4.º (apartado 14), el ejemplo resuelto en estilo tradicional con el ABN como opción del montaje (apartado 2.6) y «cuarto y mitad» como tres cuartos de kilo, 750 g, que solo afecta a la calle 2 (apartado 10). Los archivos de esta sección son cuatro, más el mapa de destrezas, que se ha actualizado a la vez (documento 02):

- Este documento.
- `apps/matemopolis/datos/problemas-tablon.json`: las plantillas de problemas del tablón y los tres pedidos abiertos. Es la fuente de verdad de los problemas; se edita a mano.
- `apps/matemopolis/herramientas/comprobar-problemas.js`: la herramienta que vigila ese archivo.
- `apps/matemopolis/datos/mapa-destrezas.json` y `apps/matemopolis/herramientas/comprobar-mapa.js`: el mapa, con las dos listas de la calle, y su herramienta.

---

## 1. Cómo leer este documento

**«Comprobado» y «(supuesto)».** «Comprobado» significa que se ha ejecutado o calculado en esta sesión; el apartado 9 dice con qué programa y cuántos casos. «(supuesto)» significa decisión de diseño que nadie ha medido: lo son **todos los rangos de números, el reparto entre escalones, las pistas, qué errores se consideran los dos más frecuentes y todo lo que se dice de pantallas**. Las frecuencias de los errores no están medidas en ninguna parte: el documento de ciencia del aprendizaje, de donde sale el catálogo, avisa de lo mismo y pide que Pablo las ordene con su experiencia.

**De dónde sale cada cosa.**

- Los identificadores, los nombres, los lugares, la forma de responder y la descripción de los tres escalones de cada destreza son los de `datos/mapa-destrezas.json` (documento 02). Aquí no se inventa ninguna destreza ni se cambia ningún identificador.
- Los personajes, los seis vecinos con manía y los papeles de Tachón son los del documento 05. Las pantallas, las del 07. Lo que paga cada tarea, lo del 01.
- Los códigos de error entre paréntesis (por ejemplo `RES_MENOR_DE_MAYOR`) son los del catálogo de `docs/investigacion/mates-ciencia-del-aprendizaje.md`, apartado 7.

**Palabras que se usan aquí.**

- **R** es la respuesta correcta y **x** es lo que responde el niño. «x = R + 10» se lee «el niño ha respondido diez más de lo que es».
- **Escalón** (1, 2 o 3) es el de la destreza, como en el mapa: el oro se certifica en el tercero.
- **Cuenta** es lo que tiene delante el niño. **Cliente** es quien la trae en un turno.
- **Cliente gemelo** (o cuenta gemela) es otra cuenta con la misma forma y otros números. Se usa después del segundo fallo y en la revancha del final del turno.

---

## 2. Lo que comparten todas las actividades

### 2.1 Las seis formas de responder y qué da por buena cada una

Son las seis del concepto (apartado 6.3) y ninguna destreza de la calle usa otra.

| Forma | Cómo se maneja | Qué se da por bueno |
|---|---|---|
| **Teclear un número** | Teclado de verdad o teclado en pantalla; se escribe de izquierda a derecha, como se lee; Intro confirma. Hasta cuatro cifras. Puede llevar una segunda casilla (lo que sobra, los céntimos, los minutos) y una lista corta de tres unidades | El número exacto. Los ceros a la izquierda no cuentan. Con dos casillas, las dos; con unidad, también la unidad |
| **Elegir entre opciones** | Clic o las teclas 1 a 4 | La opción. Si son dos opciones (sí o no), solo vale acompañada de su número |
| **Ordenar con clics** | Se pulsan las tarjetas en orden; un clic sobre una ya colocada la devuelve | El orden completo |
| **Poner monedas** | Un clic (o la tecla de la moneda) la pasa del cajón al platillo; un clic en el platillo la devuelve | Que lo puesto sume la cantidad, con las piezas que sea. Solo cuando se pide «con las menos monedas», además el número de piezas |
| **Poner la hora** | Dos parejas de botones: la aguja larga salta de 5 en 5 minutos (flechas ← y →) y la corta de hora en hora (flechas ↓ y ↑). Las agujas van enlazadas: cuando la larga pasa por el 12, la corta llega a la hora siguiente | La hora exacta que marca el reloj |
| **Llenar o marcar en un dibujo** | Un clic llena una bandeja, apila una caja, planta una fila o coloca un tramo de valla | El estado del dibujo al pulsar «Listo» |

Tres reglas para todas (del concepto, apartado 4.1): el método no se corrige nunca, solo el resultado; una respuesta equivocada dada en menos de un segundo y medio no cuenta ni paga y sale el aviso «léelo con calma»; y mientras hay una cuenta delante nada se mueve y la campana no se ve.

### 2.2 Qué pasa al fallar, paso a paso

Es la secuencia del concepto (apartado 7), con lo que faltaba por decidir marcado como supuesto. Nunca se pierde nada.

| Paso | Qué pasa | Qué cobra y qué cuenta |
|---|---|---|
| **Primer fallo** | No sale ningún cartel rojo ni la palabra «mal». La primera respuesta se queda a un lado, en gris. **El error se ve en el mundo:** el lugar enseña lo que pasaría con ese número (las bandejas con sus filas, el cajón abierto, la valla con un hueco). Si el error es uno de los dos que la destreza reconoce, el personaje dice su pista. Y la cuenta **se convierte en un problema más pequeño con los mismos datos**: una o dos preguntas cortas. Después, casilla nueva para la cuenta entera | Lo corregido cobra la mitad, no da chispas y no cuenta como acierto para el dominio |
| **Segundo fallo** (otra vez la cuenta entera, o el problema pequeño) | Llega **la seño de apoyo** con su material (bloques, recta o barras) y resuelve esa misma cuenta a la vista, paso a paso, en el estilo de cálculo de la clase. Después el niño resuelve un **cliente gemelo** | Si resuelve el gemelo, el cliente cobra la mitad, como cualquier cuenta corregida. Si tampoco sale, no cobra: es el «falla y no llega a corregir» del documento 04. El gemelo no es un cliente más de la cola (supuesto) |
| **Final del turno** | **La revancha:** una cuenta gemela de la primera que se falló o se resolvió con ayuda. Una por turno | A la primera, devuelve las chispas de aquel cliente. No cambia la caja |

- **«Ayuda»** hace lo mismo que el primer fallo, sin haber fallado: enseña el dibujo y el problema más pequeño. **«Enséñame uno»** enseña el ejemplo resuelto de otra cuenta del mismo escalón y deja la original en pantalla. Lo resuelto con cualquiera de los dos cobra entero, pero no cuenta como acierto y tiene derecho a revancha.
- **Si hay varias cuentas para la revancha,** se elige la de la destreza que el niño tiene en aprendizaje; si son varias, la primera que falló (supuesto).
- **En la ronda de obra no hay revancha** (así está en el documento 01: cinco chispas como mucho). El gemelo del segundo fallo se guarda y abre la siguiente ronda o el siguiente turno del Aula (supuesto).

### 2.3 El segundo camino

El concepto pide que cada respuesta esté «comprobada por un segundo camino». Aquí significa esto: **el programa que fabrica una cuenta calcula la respuesta de dos maneras que no comparten pasos, y solo la da por buena si coinciden.** Por ejemplo, la vuelta se calcula restando en céntimos y también contando hacia delante desde lo que se debe hasta lo que se paga. Sirve para que una errata en una regla no llegue nunca a un niño como «respuesta correcta». En cada ficha se dice cuál es. Muchas veces ese mismo camino es la prueba que el niño puede hacer en su cuaderno (la prueba de la resta, la de la división).

### 2.4 Cómo se reconoce un error y qué pista dispara

Cada ficha trae dos errores con su **fórmula**: una cuenta que el programa hace con los mismos datos y que da el número que escribiría un niño con ese error. Si lo que responde el niño coincide, sale la pista de ese error; si no coincide con ninguno, sale la pista general de la destreza, que es su problema más pequeño.

- **Orden.** Primero se mira si es una respuesta precipitada; después el primer error de la ficha; después el segundo. Si los dos dan el mismo número, manda el primero.
- **Sin choques.** Las reglas de generación descartan los números con los que los dos errores darían el mismo resultado, o con los que un error daría la respuesta correcta. Donde no se puede evitar (unos pocos hechos de las tablas), la ficha lo dice.
- **Las pistas no hablan de un método.** No dicen «llévate una» ni «baja el cero»: hablan de tiras de diez, de sueltos, de filas y de saltos, que sirven igual a quien calcula de forma tradicional y a quien calcula con ABN. Tampoco nombran la operación en los problemas escritos.
- **Lo que se apunta.** Cada error reconocido suma uno en la ficha de esa destreza, con su código del catálogo. Con tres del mismo, el resguardo de salida lo nombra («pide ayuda con…»). Es lo que el informe del maestro llamará «errores que más repite».
- **Un código del catálogo, aunque haya dos pistas.** Todos los códigos son los del catálogo, sin inventar ninguno, para que el recuento no parta un mismo error en dos nombres. Cuando los dos errores de una ficha son dos formas del mismo error del catálogo (en las tablas del 7, del 8 y del 9 los dos son `MUL_VECINA`; al multiplicar por una cifra, los dos son `MUL_LLEVADA`), llevan el mismo código y suman juntos; lo único que cambia es la pista, que elige la fórmula que ha coincidido.

### 2.5 El cliente gemelo, en general

Una cuenta gemela cumple cuatro cosas: es del mismo escalón; tiene la misma **forma** (la misma operación, el mismo sentido y el mismo tipo de dificultad: si la fallada pedía pasar de decena, la gemela también); no repite ningún número de la fallada; y su respuesta es distinta. En las cuentas de sí o no, el sentido se vuelve a sortear, para que no se pueda copiar. Cada ficha dice qué es «la misma forma» en su caso.

### 2.6 El ejemplo resuelto: tradicional por defecto, ABN como opción

**Decisión de Pablo** (bitácora, 28 y 29-11-2026): en su centro se calcula de forma **tradicional**, así que el ejemplo resuelto por defecto va en estilo tradicional, que es el que se programa en la entrega 1a, y el **ABN** queda como opción del ajuste «estilo del ejemplo resuelto» del montaje, para cuando exista (no entra en la primera calle). En el mapa está escrito así (`ejemplo_resuelto`), y la herramienta del mapa comprueba que ningún ejemplo resuelto del mapa tiene forma de ABN.

En las fichas del apartado 3, el texto tradicional va siempre el primero. El texto ABN se ha dejado escrito para que, cuando llegue la opción, solo haya que cambiar el texto del ejemplo. Los formatos ABN (la rejilla de la suma, la resta por detracción, la escalera ascendente) son los que recoge el documento de didáctica; **no los ha revisado nadie que enseñe con ABN** (supuesto). Las fichas nuevas de 4.º (apartado 14.3) solo traen el tradicional. Donde la destreza no tiene cuenta que hacer (leer el reloj, ordenar números), el ejemplo es el mismo en los dos estilos y la ficha lo dice.

### 2.7 Lo que cada ficha le da al motor de dominio

El documento 04 avisa de que al mapa le faltan tres datos por destreza: las variantes del escalón alto (lo que hay que acertar al menos una vez para el oro), si pide respuesta ágil y cuántas opciones tiene cuando se responde eligiendo. Son estos (supuesto):

| Destreza | Variantes del escalón alto | ¿Respuesta ágil? | Opciones |
|---|---|---|---|
| `sumas-y-restas-sin-llevadas` | suma · resta | no | — |
| `dobles-y-mitades` | doble · mitad de decena par · mitad de decena impar | sí | — |
| `euros-enteros` | paga con 5 € · con 10 € · con 20 € | no | — |
| `reloj-en-punto-y-media` | desde una hora en punto · desde una hora y media | no | — |
| `leer-y-descomponer-hasta-9999` | en paquetes de 100 · en paquetes de 10 · con cajas ya contadas | no | — |
| `comparar-y-ordenar-hasta-9999` | de menor a mayor · de mayor a menor | no | 3 (los signos) |
| `sumar-y-restar-de-cabeza-hasta-100` | suma pasando de decena · resta pasando de decena | sí | — |
| `completar-a-100-y-a-1000` | con hueco · con frase | sí | — |
| `suma-con-llevadas-hasta-999` | tres sumandos de tres cifras · con uno de dos cifras | no | — |
| `resta-con-llevadas-hasta-999` | cero en las decenas · cero en las unidades · centena completa | no | — |
| `me-llega` | sí llega · no llega | no | 2, con su número |
| `filas-por-columnas` | con filas tapadas · con la bandeja girada · al revés (¿cuántas filas?) | no | — |
| `tablas-del-2-5-y-10` | al revés en la tabla del 2 · del 5 · del 10 · con hueco | sí | — |
| `tablas-del-3-4-y-6` | al revés en la tabla del 3 · del 4 · del 6 · con hueco | sí | — |
| `repartir-en-cajas-con-resto` | hacen falta, con resto · hacen falta, justo · llenas y sobran | no | — |
| `juntar-una-cantidad-con-monedas` | con dos monedas iguales · sin monedas repetidas | no | — |
| `dar-la-vuelta` | paga con 10 € · paga con 20 € | no | — |
| `que-operacion-es` | palabra que empuja a juntar · palabra que empuja a quitar · grupos iguales · con dato que sobra | no | 4 |
| `problema-de-un-paso` | juntar o quitar · comparar o igualar · grupos iguales · con dato que sobra | no | 3 (la unidad) |
| `cuela-cuentas` | papel con trampa · papel verdadero | no | 2, con su número |
| `leer-el-reloj-y-duraciones` | hora de fin · cuánto dura | no | — |
| `perimetro-en-cuadricula` | rollos con resto · rollos justos | no | — |
| `igualdad-con-hueco` | hueco más un número · hueco por un número | no | — |
| `leer-un-grafico-de-barras` | bandejas justas · hay que redondear hacia arriba | no | 3, cuando se elige |

---

## 3. Las 24 destrezas de 3.º, una a una

Es la lista de 3.º de la primera calle. La de 4.º, con sus 16 destrezas nuevas, está en el apartado 14; las 14 que comparten las dos listas se cuentan aquí y el apartado 14.4 dice qué cambia en 4.º. Cada ficha tiene las mismas partes y en el mismo orden. El número de «cuentas posibles» de cada escalón sale de recorrer todas con un programa (apartado 9); donde no aparece, no se ha contado. Las cuatro primeras fichas son las destrezas de 1.er ciclo, para quien las necesita; después van las veinte de 2.º ciclo en el orden del mapa.

### 3.1 Sumar y restar sin llevadas (`sumas-y-restas-sin-llevadas`)

De 1.er ciclo · ronda de obra y Aula · se responde tecleando un número.

- **Qué ve.** La cuenta desnuda, en horizontal y en grande («42 + 5»), una casilla y el teclado de números. A la izquierda, Reme y la pared de azulejos (en la ronda) o la pizarra (en el Aula). El cuaderno está en la mesa.
- **Escalones.**

| Escalón | Números y reglas | Qué se evita | Cuentas posibles | Ejemplo |
|---|---|---|---|---|
| 1 | Un número de dos cifras (11 a 88) y otro de una (1 a 8). En la suma, las unidades no pasan de 9. En la resta, se quitan menos unidades de las que hay | Ceros, pasar de decena, resultados acabados en cero | 512 | 42 + 5 = 47 |
| 2 | Dos números de dos cifras, con cifras del 1 al 8. En la suma, ninguna columna pasa de 9. En la resta, cada cifra de arriba es mayor que la de abajo | Lo mismo | 2 080 | 68 − 23 = 45 |
| 3 | Dos números de tres cifras, con las mismas reglas | Lo mismo; el resultado nunca pasa de 999 | 68 608 | 342 + 156 = 498 |

- **Segundo camino.** La operación contraria: en la suma, R − b tiene que dar a; en la resta, R + b tiene que dar a.
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| El signo cambiado | En una suma, x = a − b (o b − a). En una resta, x = a + b. Ejemplo: 68 − 23 → 91 | «Mira el signo. Aquí se quita.» (o «Aquí se junta.») |
| La columna corrida (solo escalón 1; `SUM_ALINEA_IZQ`) | x = a + 10 × b, o x = a − 10 × b. Ejemplo: 42 + 5 → 92 | «El 5 son cinco sueltos. Van con los 2 sueltos, no con las tiras de diez.» |

- **El error se ve.** En la mesa de Reme aparecen los azulejos de la cuenta, en tiras de diez y sueltos: 4 tiras y 2 sueltos, y 5 sueltos más. Al lado, montado igual, el número que ha dicho el niño. Se ve si sobran o faltan tiras. La hilera de la pared todavía no se coloca.
- **Problema más pequeño.** «Solo los sueltos: 2 y 5. ¿Cuántos son?» y después «¿Y las tiras de diez?».
- **Cuenta gemela.** La misma operación y números igual de largos; cambian todas las cifras.
- **Ejemplo resuelto: 342 + 156.** *Tradicional:* en columna, de derecha a izquierda: 2 + 6 = 8; 4 + 5 = 9; 3 + 1 = 4. Son 498. *ABN:* a 342 le paso 100 y son 442 (quedan 56 por pasar); le paso 50 y son 492 (quedan 6); le paso 6 y son 498.

### 3.2 Dobles y mitades (`dobles-y-mitades`)

De 1.er ciclo · Panadería (turno) y ronda de obra · se responde tecleando un número.

- **Qué ve.** En la Panadería, una de las mellizas Vega con su papel: «Lo mismo que mi hermana, pero el doble. Ella lleva 7 picos.» En el centro, una bolsa con su cartel («7») y otra bolsa igual, vacía. En el escalón 1 los picos de la primera bolsa se ven; después, solo el cartel. En la ronda: «El doble de 7» o «La mitad de 16».
- **Escalones.**

| Escalón | Números y reglas | Qué se evita | Cuentas posibles | Ejemplo |
|---|---|---|---|---|
| 1 | El doble de un número del 3 al 10 | El 1 y el 2 (con el 2, sumar 2 y doblar dan lo mismo) | 8 | El doble de 7 es 14 |
| 2 | La mitad de un número par del 6 al 20 | El 2 y el 4 | 8 | La mitad de 16 es 8 |
| 3 | El doble de 15, 20, 25… hasta 50. La mitad de 30, 40, 50… hasta 100 | Resultados mayores que 100 | 16 | El doble de 35 es 70 |

- **Segundo camino.** El doble es el número sumado consigo mismo. La mitad, sumada consigo misma, tiene que dar el número de partida.
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| Doble por mitad | Se pedía el doble y x = n ÷ 2; se pedía la mitad y x = 2 × n | «El doble es lo mismo y otra vez lo mismo: sale más. La mitad es partirlo en dos montones iguales: sale menos.» |
| Se queda a medias | Escalón 1: x = n + 2. Escalón 2: x = n − 2. Escalón 3, doble de un número acabado en 5: x = R − 10 (35 → 60). Escalón 3, mitad de 30, 50, 70 o 90: x = R − 5 o R + 5 (70 → 30 o 40) | «Hazlo en dos trozos: primero las decenas y después lo que falta.» En los escalones 1 y 2: «El doble no es dos más: es otra bolsa igual.» |

- **El error se ve.** Rafa pone sobre el mostrador dos bolsas iguales, cada una con sus picos a la vista, y la melliza coloca al lado la de su hermana. Con una mitad, la bandeja se parte en dos montones.
- **Problema más pequeño.** «Una bolsa tiene 7. Pon otra igual: 7 y 7.» En el escalón 3: «El doble de 30. Ahora, el doble de 5.»
- **Cuenta gemela.** El mismo tipo (doble, mitad de decena par o mitad de decena impar) con otro número que no sea el vecino del fallado.
- **Ejemplo resuelto: el doble de 35.** *Tradicional:* 35 + 35 en columna: 5 + 5 = 10, escribo 0 y llevo 1; 3 + 3 + 1 = 7. Son 70. *ABN:* el doble de 30 es 60 y el doble de 5 es 10; 60 + 10 = 70.

### 3.3 Pagar y dar la vuelta con euros enteros (`euros-enteros`)

De 1.er ciclo · Panadería y Papelería (turno) · se responde poniendo monedas.

- **Qué ve.** «El de la vuelta» (apartado 4.2) con un cajón pequeño. A la izquierda, el papel: «Son 7 €.» o «Debe 13 € y paga con 20 €», con el billete dibujado.
- **Escalones.**

| Escalón | Números y reglas | En el cajón | Cuentas posibles | Ejemplo |
|---|---|---|---|---|
| 1 | Cobrar de 3 € a 9 € | Monedas de 2 € y de 1 € | 7 | 7 € = 2 + 2 + 2 + 1 |
| 2 | Cobrar una cantidad acabada en 0 o en 5, de 15 € a 95 €, que no se pague con un solo billete (ni 20 € ni 50 €) | Billetes de 50, 20, 10 y 5 € | 15 | 35 € = 20 + 10 + 5 |
| 3 | Dar la vuelta: paga con 5, 10 o 20 €; debe 2 € o más; la vuelta va de 1 € a 9 €; nunca debe justo la mitad de lo que paga | Billete de 5 € y monedas de 2 € y de 1 € | 19 | Debe 13 € y paga con 20 €: 7 € |

- **Segundo camino.** Lo puesto en el platillo, sumado pieza a pieza, da la cantidad. En la vuelta: lo que debe más la vuelta da lo que pagó.
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| Cuenta monedas, no euros (`DIN_MONEDAS`) | El número de piezas puestas es la cantidad pedida y su valor no lo es (siete monedas de 2 € para cobrar 7 €) | «No cuentes monedas: mira lo que vale cada una.» |
| Pone lo que cuesta (solo escalón 3) | Lo puesto suma lo que debe (13 €) | «Eso es lo que cuesta. La vuelta es lo que va desde 13 hasta 20.» |

- **El error se ve.** Las piezas puestas se alinean sobre una regla de euros dibujada en el mostrador: cada una ocupa lo que vale, y se ve si se quedan cortas o se pasan. En la vuelta se abre el cajón y el cliente junta lo que debía con lo que le han dado: «13 y 13 son 26. Yo te di 20.»
- **Problema más pequeño.** «De 13 a 15, ¿cuántos euros van?» y «¿Y de 15 a 20?».
- **Cliente gemelo.** En el escalón 3, el mismo billete y otro precio.
- **Ejemplo resuelto: debe 13 € y paga con 20 €.** *Tradicional:* 20 − 13 en columna: de 0 no se pueden quitar 3; de 10 quito 3 y quedan 7, y me llevo una; 1 + 1 = 2 y 2 − 2 = 0. Son 7 €. *ABN (escalera hacia arriba):* de 13 a 15 van 2; de 15 a 20 van 5; 2 + 5 = 7. Sale tal cual del cajón: una moneda de 2 € y un billete de 5 €.

### 3.4 El reloj: las horas en punto y las horas y media (`reloj-en-punto-y-media`)

De 1.er ciclo · Conserjería (turno y gestión) · se responde poniendo la hora.

- **Qué ve.** «El del reloj» (apartado 4.4). A la izquierda, el parte de Reme: «Abro la cancela a las 9 y media. Pon el reloj.» En el centro, el reloj grande, que empieza siempre en las 12 en punto.
- **Escalones.**

| Escalón | Números y reglas | Qué se evita | Cuentas posibles | Ejemplo |
|---|---|---|---|---|
| 1 | Una hora en punto, de la 1 a las 11 | Las 12 en punto, que es donde empieza el reloj | 11 | Las 4 en punto |
| 2 | Una hora y media, de la 1 a las 12 | Las 6 y media: con las agujas cambiadas sale lo mismo | 11 | Las 9 y media |
| 3 | Media hora después de una hora en punto o de una hora y media (de la 1 a las 11) | — | 22 | Son las 10 en punto: media hora después, las 10 y media |

- **Segundo camino.** Los minutos que han pasado desde las 12 (la hora por 60, más los minutos) tienen que ser los que marca el reloj puesto. En el escalón 3, los del inicio más 30.
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| Las agujas cambiadas (`TIE_AGUJAS`) | Para «las h en punto» marca las 12 y 5 × h minutos (las 4 → las 12:20). Para «las h y media» marca las 6 y 5 × h minutos (las 9 y media → las 6:45) | «La corta dice la hora. La larga, los minutos.» |
| La hora de al lado (`TIE_HORA_SIGUIENTE`) | Marca justo una hora más o una hora menos | «A las 9 y media la aguja corta ya ha salido del 9 y va camino del 10.» En el escalón 3: «Media hora es media vuelta de la aguja larga, no una vuelta entera.» |

- **El error se ve.** Reme lee en voz alta el reloj que ha puesto el niño y lo enseña en su reloj de cifras: «Así la cancela se abriría a las 12 y 20.» No suena ningún timbre ni se abre nada a deshora.
- **Problema más pequeño.** «Primero la aguja larga: en punto, ¿a qué número señala?» Se coloca solo la larga y después solo la corta.
- **Cuenta gemela.** Otra hora del mismo tipo (en punto, y media o media hora después).
- **Ejemplo resuelto: son las 10 en punto y la obra acaba media hora después.** Es igual en los dos estilos, porque no hay cuenta que hacer: media hora es media vuelta de la aguja larga, del 12 al 6; la corta queda entre el 10 y el 11. Son las 10 y media.

### 3.5 Leer y descomponer números hasta 9 999: el del camión (`leer-y-descomponer-hasta-9999`)

Principal, con medalla · Papelería (turno) · se responde apilando cajas en el dibujo y, desde el escalón 2, tecleando.

- **Qué ve.** «El del camión» (apartado 4.3). Hay dos tareas que se alternan. **Recibir:** el camión ha dejado las pilas en el muelle (tantas cajas de 1 000, tantos paquetes de 100…) y hay que teclear cuántos folios son. **Servir:** el papel dice «Yoli ha pedido 2 345 folios» y hay que apilar los bultos justos.
- **Escalones.**

| Escalón | Números y reglas | Qué se evita | Números posibles | Ejemplo |
|---|---|---|---|---|
| 1 | Cuatro cifras, todas del 1 al 6, que entre las cuatro no sumen más de 15 (para que servir no pase de 15 clics) | Ceros; dos cifras vecinas iguales | 516 | 2 cajas de 1 000, 3 paquetes de 100, 4 de 10 y 5 folios sueltos: 2 345 |
| 2 | Cuatro cifras con uno o dos ceros detrás del millar; las demás, del 1 al 6 | Dos cifras vecinas iguales | 546 | 3 cajas de 1 000 y 4 paquetes de 10: 3 040 |
| 3 | Descomponer de otra manera, sin dibujo: (a) un número de cuatro cifras acabado en dos ceros (de 1 100 a 9 900), solo con paquetes de 100 (81 números); (b) uno de tres cifras acabado en cero (de 110 a 990), solo con paquetes de 10 (81); (c) uno de los de (a) con algunas cajas de 1 000 ya contadas, menos de las que hacen falta, y el resto en paquetes de 100 (324) | Números redondos (3 000 o 400), que no obligan a pensar | 486 | Yoli necesita 3 400 folios y solo quedan paquetes de 100: pide 34 |

- **Segundo camino.** El número se monta de dos maneras: sumando lo que vale cada tipo de bulto (2 × 1 000 + 3 × 100 + 4 × 10 + 5) y escribiendo las cuatro cifras una detrás de otra. En el escalón 3, los paquetes por lo que trae cada uno tienen que dar el número pedido.
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| El cero comido (`NUM_CERO`; escalón 2) | x es el número sin alguno de sus ceros (3 040 → 340, 304 o 34). En el escalón 3, un cero de más: x = 10 × R (3 400 → 340 paquetes) | «Cada tipo de bulto tiene su sitio. Si de un tipo no hay ninguno, en su sitio va un 0.» |
| Dos sitios cambiados (`NUM_CIFRA_VALOR`) | x es el número con dos cifras vecinas cambiadas (2 345 → 2 435). En el escalón 3, la cifra en vez de la cantidad: x es la última cifra de R (3 400 → 4) | «Mira otra vez cuáles son los paquetes de 100 y cuáles los de 10.» En el escalón 3: «Los 4 paquetes sueltos ya los tienes. Ahora abre las cajas de 1 000: en cada una caben 10 paquetes.» |

- **El error se ve.** En el muelle hay cuatro columnas rotuladas (1 000, 100, 10 y 1) y debajo de cada una, su cifra; la columna sin bultos se ve vacía. Al lado, Yoli monta otra fila de pilas con el número que ha dicho el niño: «Con 340 folios habría llegado esto.»
- **Problema más pequeño.** «Mira solo una columna: ¿cuántos paquetes de 100 hay?» En el escalón 3: «Una caja de 1 000 son 10 paquetes de 100. ¿Y 3 cajas?»
- **Cliente gemelo.** Otro número con los ceros en los mismos sitios y con otras cifras.
- **Ejemplo resuelto: 3 cajas de 1 000 y 4 paquetes de 10.** *Tradicional:* en el casillero de millares, centenas, decenas y unidades se escribe 3, 0, 4, 0: el número es 3 040. *ABN:* 3 000 + 40 = 3 040, que también son 30 centenas y 4 decenas (30 × 100 + 4 × 10 = 3 040). En el escalón 3: 3 400 son 34 centenas, porque 34 × 100 = 3 400.

### 3.6 Comparar y ordenar números (`comparar-y-ordenar-hasta-9999`)

De práctica · Papelería (turno) y el botón de los tres presupuestos (gestión) · se responde ordenando con clics; en el escalón 1, eligiendo el signo.

- **Qué ve.** En la Papelería, Yoli tiene sobre el mostrador las tarjetas de varios pedidos, cada una con su número de folios, y una estantería con huecos numerados: «Colócalos de menor a mayor.» En el escalón 1, dos tarjetas con un hueco en medio y tres signos para elegir: <, > e =.
- **Escalones.**

| Escalón | Números y reglas | Qué se evita | Ejemplo |
|---|---|---|---|
| 1 | Dos números de cuatro cifras con distinto millar. Una vez de cada cuatro, uno de tres cifras que empieza por 8 o por 9 frente a uno de cuatro que empieza por 1. Una vez de cada diez, el mismo número a los dos lados, para que el signo = no sea un adorno | Números redondos | 2 350 < 3 120 · 989 < 1 002 |
| 2 | Tres números con el mismo millar, hechos con las mismas dos cifras y el cero cambiados de sitio, o el millar con tres ceros | Que el orden se vea por el millar | 2 000 < 2 305 < 2 350 |
| 3 | Cuatro números con el mismo millar y las mismas tres cifras detrás (una es el cero), cambiadas de sitio. Se pide de menor a mayor o de mayor a menor | Lo mismo | 4 017 < 4 071 < 4 107 < 4 701 |

- **Segundo camino.** Se ordenan como números y se ordenan como textos de cuatro caracteres (rellenando con ceros por delante): los dos órdenes tienen que coincidir.
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| Al revés | El orden contrario entero. Con signos: el signo contrario (`NUM_MAS_CIFRAS` cuando dice 989 > 1 002) | «Empieza por el más pequeño.» Con signos: «La punta señala al pequeño.» o «989 no tiene millares; 1 002 sí.» |
| Dos vecinos cambiados | El orden es el bueno salvo dos tarjetas seguidas, cambiadas entre sí | La pista nombra a la pareja: «Mira estos dos: 4 071 y 4 107. Empiezan igual. ¿En qué cifra dejan de parecerse?» |

- **El error se ve.** Yoli coloca las cajas en la estantería en el orden que ha dicho el niño. Debajo de cada caja aparece su número en un casillero de millares, centenas, decenas y unidades, con las columnas alineadas. La pareja que está al revés queda con un marco (sin rojo).
- **Problema más pequeño.** Solo la pareja confundida: «¿Cuál es menor, 4 071 o 4 107?»
- **Cliente gemelo.** Las mismas tarjetas y el mismo sentido, con otro millar y otras cifras.
- **Ejemplo resuelto: ordenar 4 071, 4 701, 4 017 y 4 107.** Es igual en los dos estilos: se compara de izquierda a derecha. Los millares son iguales (4). En las centenas hay dos con 0 (4 071 y 4 017), uno con 1 y uno con 7. Entre los dos primeros deciden las decenas: 1 es menor que 7. Queda 4 017 < 4 071 < 4 107 < 4 701.

### 3.7 Sumar y restar de cabeza hasta 100 (`sumar-y-restar-de-cabeza-hasta-100`)

Principal, con medalla · ronda de obra y Aula; en las tiendas la trae Nora, la de «espera, espera» · se responde tecleando un número.

- **Qué ve.** En la ronda, la cuenta desnuda («82 − 35»). En una tienda, Nora cambia su pedido: «Ponme 35 sobres. Espera, espera: 8 menos. ¿Cuántos llevo?», con el paquete dibujado y su cartel.
- **Escalones.**

| Escalón | Números y reglas | Qué se evita | Cuentas posibles | Ejemplo |
|---|---|---|---|---|
| 1 | Uno de dos cifras, del 11 al 89, y otro de una cifra (del 1 al 9), sin pasar de decena | Ceros, en los datos y en el resultado | 576 | 56 + 3 = 59 |
| 2 | Uno de dos cifras, del 11 al 89, y otro de una cifra (del 2 al 9), pasando de decena. La suma no pasa de 98 | Llegar justo a la decena (38 + 2), que es otra destreza; restas en las que las unidades de abajo llevan 5 más que las de arriba (61 − 6) | 544 | 38 + 7 = 45 |
| 3 | Dos números de dos cifras sin ceros; el primero no pasa de 89. La suma no pasa de 100. En la resta quedan 11 o más | Unidades que suman justo 10; restas con las mismas unidades; restas que pasan de decena en las que las unidades de abajo llevan 5 más que las de arriba (61 − 26) | 3 984 | 82 − 35 = 47 |

En el escalón 3, tres de cada cuatro cuentas piden pasar de decena (supuesto). De las 3 984 posibles, 1 008 son sumas pasando de decena y 672 son restas pasando de decena.

- **Segundo camino.** La operación contraria, y la cuenta hecha por trozos (primero las decenas del segundo número y después sus unidades).
- **Errores que se reconocen** (los dos solo cuando hay que pasar de decena).

| Error | Fórmula | Pista |
|---|---|---|
| La decena se queda como estaba (`SUM_SIN_LLEVADA`, `RES_NO_DESCUENTA`) | En la suma, x = R − 10 (38 + 7 → 35). En la resta, x = R + 10 (82 − 35 → 57) | «Al pasar por la decena, la decena cambia. Ve por paradas: de 38 a 40, y lo que queda.» |
| Da la vuelta a las unidades (`RES_MENOR_DE_MAYOR`; solo en la resta) | Resta las decenas y, en las unidades, quita la pequeña de la grande: 82 − 35 → 53 | «A 2 sueltos no se les pueden quitar 5. Ve por partes: tiras de diez y sueltos.» En el escalón 2: «A 3 sueltos no se les pueden quitar 6. Ve por paradas: de 43 a 40, y lo que queda.» (Decisión 8 de Pablo, 30-11-2026: la pista va por el mismo camino que el problema pequeño; antes decía «Abre una tira de diez».) |

Los dos errores darían el mismo número justo cuando las unidades se llevan 5 (61 − 26): por eso esas restas no salen.

- **El error se ve.** En la ronda, los azulejos en tiras de diez y sueltos sobre la mesa de Reme. Con Nora, los sobres en paquetes de diez y sueltos sobre el mostrador: se ve que para quitar 8 hay que abrir un paquete.
- **Problema más pequeño.** «A 82 quítale primero 30. ¿Cuánto queda?» y después «Ahora quítale 5.»
- **Cuenta gemela.** La misma operación y también pasando de decena, con otras cifras.
- **Ejemplo resuelto: 82 − 35.** *De cabeza, por defecto* (decisión 10 de Pablo, 30-11-2026: la destreza es «de cabeza»): primero las tiras de diez, 82 − 30 = 52; luego los sueltos, 52 − 5 = 47. En el escalón 2, por paradas (38 + 7: de 38 a 40 sumo 2, y de 40 a 45); en el 1, solo los sueltos. *Tradicional (en columna, ya no por defecto):* de 5 a 12 van 7, y me llevo una; 3 y 1 son 4; de 4 a 8 van 4. Son 47. *ABN (quitando por trozos):* a 82 le quito 30 y quedan 52; le quito 2 y quedan 50; le quito 3 y quedan 47.

### 3.8 Lo que falta hasta 100 y hasta 1 000 (`completar-a-100-y-a-1000`)

De práctica · ronda de obra y Aula · se responde tecleando un número.

- **Qué ve.** En la ronda, «65 + ☐ = 100» o «¿Cuánto le falta a 640 para llegar a 1 000?». En el Aula, lo mismo en la pizarra. En el mapa, cada solar enseña sin preguntar cuánto le falta al niño («Te faltan 35»): es la misma cuenta, hecha por la pantalla (apartado 6).
- **Escalones.**

| Escalón | Números y reglas | Qué se evita | Cuentas posibles | Ejemplo |
|---|---|---|---|---|
| 1 | Hasta 100 desde una decena completa (10, 20… 90) | — | 9 | 60 + 40 = 100 |
| 2 | Hasta 100 desde un número del 11 al 89 que no acabe en cero | Del 91 al 99: se llega en un solo paso | 72 | 65 + 35 = 100 |
| 3 | Hasta 1 000 desde un número del 110 al 890 acabado en un solo cero | Centenas completas; del 910 en adelante | 72 | 640 + 360 = 1 000 |

- **Segundo camino.** El número más la respuesta da 100 (o 1 000), y la resta directa da lo mismo.
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| Una decena de más | Escalón 2: x = R + 10 (65 → 45). Escalón 3: x = R + 100 (640 → 460) | «Ve por paradas: de 65 a 70, y de 70 a 100.» |
| Se queda en la primera parada | Escalón 2: x es lo que falta hasta la decena siguiente (65 → 5). Escalón 3: lo que falta hasta la centena siguiente (640 → 60) | «Has llegado a 70. Falta seguir hasta 100.» |

- **El error se ve.** En la ronda, una tira de 100 azulejos con los 65 ya puestos y, encima, los que ha dicho el niño: se ve si se pasan de la raya o no llegan. En el Aula, la seño de apoyo pone la misma tira en la pizarra.
- **Problema más pequeño.** «De 65 a 70, ¿cuánto falta?» y «De 70 a 100, ¿cuánto falta?»
- **Cuenta gemela.** El mismo tope (100 o 1 000) y otro número de la misma forma.
- **Ejemplo resuelto: lo que le falta a 640 para llegar a 1 000.** *Tradicional:* 1 000 − 640 en columna: 0 − 0 = 0; de 0 no se pueden quitar 4: de 10 quito 4 y quedan 6, y me llevo una; 6 + 1 = 7, y de 10 quito 7 y quedan 3, y me llevo una; 1 − 1 = 0. Son 360. *ABN (escalera hacia arriba):* de 640 a 700 van 60; de 700 a 1 000 van 300; 60 + 300 = 360.

### 3.9 Suma con llevadas hasta 999 (`suma-con-llevadas-hasta-999`)

De práctica · Aula · se responde tecleando un número. La cuenta se hace en el cuaderno.

- **Qué ve.** La pizarra del Aula con la cuenta en horizontal («389 + 149»), la casilla y el teclado. No hay cuenta montada en columnas en pantalla: quien calcula en columnas lo hace en el cuaderno y quien calcula con ABN también.
- **Escalones.**

| Escalón | Números y reglas | Qué se evita | Cuentas posibles | Ejemplo |
|---|---|---|---|---|
| 1 | Dos números de tres cifras con una sola llevada (en las unidades o en las decenas) | Ceros en los sumandos; sumas mayores que 999 | 90 720 | 347 + 125 = 472 |
| 2 | Dos números de tres cifras con llevada en las unidades y en las decenas | Lo mismo | 66 780 | 389 + 149 = 538 |
| 3 | Tres sumandos: dos de tres cifras y otro de dos o de tres | Sumas mayores que 999 | No se ha contado | 256 + 178 + 94 = 528 |

- **Segundo camino.** La resta: R − b tiene que dar a. Y la suma hecha por trozos (centenas con centenas, decenas con decenas y unidades con unidades, y después todo junto).
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| Se deja la llevada (`SUM_SIN_LLEVADA`) | Cada cifra de x es la suma de su columna, sin pasar nada a la siguiente: 347 + 125 → 462; 389 + 149 → 428 | «7 sueltos y 5 sueltos son 12. Con diez se hace una tira nueva: ¿dónde va esa tira?» |
| Escribe la suma entera de cada columna (`SUM_LLEVADA_ESCRITA`) | x son las sumas de las columnas escritas una detrás de otra: 347 + 125 → 4 612 | «En cada sitio solo cabe una cifra. Con diez sueltos se hace una tira.» |

El segundo error solo se reconoce cuando ese número cabe en la casilla de cuatro cifras, que es casi siempre cuando hay una sola llevada (comprobado: en el escalón 1 cabe siempre; en el 2, en 10 080 de las 66 780 cuentas).

- **El error se ve.** En la pizarra, la seño de apoyo deja los dos números en placas de cien, tiras de diez y sueltos. Los 12 sueltos se ven juntos, sin agrupar, y el número del niño montado al lado.
- **Problema más pequeño.** «Solo los sueltos: 7 y 5. ¿Cuántas tiras de diez puedes hacer? ¿Cuántos sueltos quedan?»
- **Cuenta gemela.** Las mismas llevadas en las mismas columnas, con otras cifras.
- **Ejemplo resuelto: 389 + 149.** *Tradicional:* 9 + 9 = 18, escribo 8 y llevo 1; 8 + 4 + 1 = 13, escribo 3 y llevo 1; 3 + 1 + 1 = 5. Son 538. *ABN:* a 389 le paso 100 y son 489 (quedan 49); le paso 11 y son 500 (quedan 38); le paso 38 y son 538.

### 3.10 Resta con llevadas hasta 999 (`resta-con-llevadas-hasta-999`)

Principal, con medalla · Aula; en las tiendas la trae don Fermín, el tesorero de los vecinos · se responde tecleando un número. La cuenta se hace en el cuaderno.

- **Qué ve.** En el Aula, la cuenta en horizontal («503 − 248»). En una tienda, don Fermín con su libreta: «Me llevé 304 sobres y devuelvo 128. ¿Cuántos gasté?»
- **Escalones.**

| Escalón | Números y reglas | Qué se evita | Cuentas posibles | Ejemplo |
|---|---|---|---|---|
| 1 | Dos números de tres cifras con una sola llevada, en las unidades o en las decenas | Ceros en los dos números (el resultado sí puede tenerlos) | 103 680 | 472 − 138 = 334 |
| 2 | Llevada en las unidades y en las decenas | Ceros | 56 448 | 523 − 248 = 275 |
| 3 | Con ceros en el número de arriba: cero en las decenas y llevada que lo atraviesa (503 − 248); cero en las unidades (530 − 248); o centena completa (400 − 137) | Ceros en el número de abajo | 41 472 | 503 − 248 = 255 |

En los tres escalones se descartan las restas en las que los dos errores de abajo darían el mismo número: son el 11 %, el 3 % y el 5 % de las que cumplen el resto de reglas (comprobado: 12 960 de 116 640, 1 872 de 58 320 y 2 268 de 43 740). Las cuentas del mapa (472 − 138, 523 − 248 y 503 − 248) siguen dentro.

- **Segundo camino.** La prueba de la resta: R + b tiene que dar a. Es la que pide el currículo y la que hace don Fermín en su libreta.
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| Quita la cifra pequeña de la grande en cada columna (`RES_MENOR_DE_MAYOR`) | Cada cifra de x es la diferencia de las dos cifras de su columna, sin mirar cuál va arriba: 523 − 248 → 325; 503 − 248 → 345 | «A 3 sueltos no se les pueden quitar 8. Abre una tira de diez: ¿cuántos sueltos tienes ahora?» |
| Abre la tira y no la descuenta (`RES_NO_DESCUENTA`, `RES_CERO_PRESTA`) | x = R + 10, R + 100 o R + 110 (503 − 248 → 355) | «Has abierto una tira para tener más sueltos. Entonces ya no tienes las mismas tiras que antes.» |

- **El error se ve.** Don Fermín hace la prueba en su libreta con el número del niño: «325 y 248 hacen 573. En mi libreta pone 523.» No dice cuál es el bueno. En el Aula, las placas, tiras y sueltos de la seño de apoyo.
- **Problema más pequeño.** «Empieza por los sueltos: tienes 3 y hay que quitar 8. Abre una tira de diez. ¿Cuántos sueltos tienes ahora?» (13) y «Ahora quita 8.»
- **Cuenta gemela.** Las mismas llevadas y los ceros en los mismos sitios, con otras cifras.
- **Ejemplo resuelto: 503 − 248.** *Tradicional:* de 8 a 13 van 5, y me llevo una; 4 y 1 son 5; de 5 a 10 van 5, y me llevo una; 2 y 1 son 3; de 3 a 5 van 2. Son 255. *ABN (quitando por trozos):* a 503 le quito 200 y quedan 303; le quito 40 y quedan 263; le quito 3 y quedan 260; le quito 5 y quedan 255. *ABN (escalera hacia arriba):* de 248 a 250 van 2; a 300, 50; a 500, 200; a 503, 3; 2 + 50 + 200 + 3 = 255.

### 3.11 ¿Me llega? (`me-llega`)

De práctica · el botón «¿me llega para las dos?» (gestión) y la Papelería (turno, con un presupuesto) · se responde eligiendo sí o no **y** tecleando cuánto sobra o cuánto falta.

- **Qué ve.** En el panel de compra, las dos obras marcadas con su precio y los ladrillos que tiene: «Tienes 135. El Aula cuesta 100 y la fuente 40. ¿Te llega para las dos?» Dos botones, «Sí, me llega» y «No me llega», y al pulsar uno aparece la casilla: «Me sobran ☐» o «Me faltan ☐». En la Papelería, el presupuesto de Yoli en una tabla de tres líneas.
- **Escalones.**

| Escalón | Números y reglas | Qué se evita | Ejemplo |
|---|---|---|---|
| 1 | Una compra. Lo que tiene y lo que cuesta acaban en 0 o en 5 y van de 20 a 200 | Que llegue justo | Tienes 65 y la fuente cuesta 40: sí; sobran 25 |
| 2 | Dos compras de 20 a 200 acabadas en cero; lo que tiene va de 40 a 300, de 5 en 5; sobran o faltan de 5 a 40 | Que llegue justo; que quitando una sola compra salga el mismo número que la respuesta o que el total (4 395 cuentas posibles) | Tienes 135; 100 y 40: no; faltan 5 |
| 3 | Un presupuesto de tres líneas de 30 a 400, acabadas en cero, que sumen 950 como mucho; sobran o faltan de 10 a 90 | Lo mismo | 260 + 130 + 90 = 480 y tienes 500: sí; sobran 20 |

La mitad de las veces llega y la mitad no, al azar.

- **Segundo camino.** Lo que tiene menos lo que cuesta todo, con su signo; y la prueba: lo que cuesta más lo que sobra da lo que tiene (o lo que tiene más lo que falta da lo que cuesta).
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| El número bien y el sentido al revés | El botón contrario y x = R | «Compara: ¿qué es mayor, lo que tienes o lo que cuesta todo?» |
| Solo cuenta una compra (`PRO_UN_PASO`) | x es lo que tiene menos uno solo de los precios (135, 100 y 40 → «sobran 35») | «Ya has pagado una cosa. ¿Y la otra?» |

- **El error se ve.** En el panel aparecen dos pilas: los ladrillos del niño y lo que cuesta todo. Reme hace la prueba sin comprar nada: marca la primera obra, lleva el material de la segunda a la puerta de su solar y allí sale el cartel «te faltan 5» (apartado 6).
- **Problema más pequeño.** «¿Cuánto cuestan las dos cosas juntas?»
- **Cuenta gemela.** El mismo número de compras, con otros números; si llega o no se vuelve a sortear.
- **Ejemplo resuelto: tienes 135; el Aula cuesta 100 y la fuente 40.** *Tradicional:* 100 + 40 = 140. Como 140 es más que 135, no llega. 140 − 135 en columna: de 5 a 10 van 5, y me llevo una; 3 y 1 son 4; de 4 a 4, 0; de 1 a 1, 0. Faltan 5. *ABN:* 100 + 40 = 140; de 135 a 140 van 5.

### 3.12 Filas por columnas: el de las bandejas y los bancales (`filas-por-columnas`)

Principal, con medalla · Panadería y Huerto (turno) y el botón «las lechugas» (gestión) · se responde llenando filas en el dibujo y, desde el escalón 2, tecleando.

- **Qué ve.** En la Panadería, una bandeja de horno con huecos en filas; en el Huerto, un bancal en cuadrícula (apartados 4.1 y 4.5). El papel dice cuántas filas y cuántos en cada fila.
- **Escalones.**

| Escalón | Números y reglas | Cómo se responde | Dibujos posibles | Ejemplo |
|---|---|---|---|---|
| 1 | De 2 a 4 filas con 2 a 5 en cada una; nunca tantas filas como molletes por fila | Un clic llena una fila entera; después se teclea el total. Las filas se ven enteras | 9 | 3 filas de 4 molletes: 12 |
| 2 | De 3 a 5 filas con 3 a 6 en cada una | El dibujo ya está lleno y debajo está escrita la suma («6 + 6 + 6 + 6»). Se completa «☐ × 6 = ☐» con dos casillas | 9 | 4 bancales con 6 lechugas: 4 × 6 = 24 |
| 3 | De 3 a 9 filas con 3 a 9 en cada una. Se ve una sola fila; las demás están tapadas con un paño y un cartel dice cuántas filas hay | Se teclea el total. Tres variantes: tal cual; con la bandeja girada (7 filas de 5 en lugar de 5 de 7); y al revés («35 molletes en filas de 7: ¿cuántas filas hay?») | 42 | 5 filas de 7 molletes: 35 |

- **Segundo camino.** Sumar el número de la fila tantas veces como filas hay, y hacerlo al revés (sumar el número de filas tantas veces como molletes tiene una fila): tiene que dar lo mismo.
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| Junta los dos números (`MUL_SUMA`) | x = filas + los de cada fila (5 y 7 → 12) | «No son 5 molletes y 7 más. Son 5 filas, y en cada una hay 7.» |
| Una fila de más o de menos | x = (filas + 1) × los de cada fila, o (filas − 1) × los de cada fila (5 filas de 7 → 42 o 28) | «Cuenta las filas señalándolas: una, dos… El cartel cuenta también la que se ve.» |

Los dos errores dan el mismo número en un solo dibujo, 4 filas de 2 (4 + 2 = 6 y 3 × 2 = 6): ahí manda la primera pista.

- **El error se ve.** Rafa levanta el paño y las filas se ven enteras, numeradas en el margen, sin el total: «Cuéntalos por filas.» En el Huerto se planta lo que se ha pedido: si faltan lechugas queda una fila vacía, y Céntimo se tumba en ella; si sobran, se quedan en la carretilla.
- **Problema más pequeño.** «Una fila tiene 7. ¿Cuántos hay en dos filas?» (14), «¿Y en cuatro?» (28), «Te falta una fila más.»
- **Cliente gemelo.** La misma variante con otras filas y otro número por fila, que no den el mismo total.
- **Ejemplo resuelto: 5 filas de 7 molletes.** *Tradicional:* 7 + 7 + 7 + 7 + 7 = 35, o por la tabla: 5 × 7 = 35. *ABN:* se parte el 7 en 5 y 2: 5 × 5 = 25 y 5 × 2 = 10; 25 + 10 = 35.

### 3.13 Las tablas del 2, del 5 y del 10 (`tablas-del-2-5-y-10`)

Principal, con medalla · Panadería (turno, con las mellizas Vega), ronda de obra y Aula · se responde tecleando un número.

- **Qué ve.** En la Panadería, «el de las bandejas» (apartado 4.1): «2 bandejas de 5 molletes: ¿cuántos molletes?». En la ronda, la cuenta desnuda («7 × 5»). Las mellizas la traen a su manera: «Ella lleva 6. Yo, cinco bolsas como la suya.»
- **Escalones.**

| Escalón | Números y reglas | Qué se ve | Hechos posibles | Ejemplo |
|---|---|---|---|---|
| 1 | Una de las tres tablas, con 2 a 5 bandejas | Todas las bandejas, con sus molletes: se pueden contar | 12 | 2 bandejas de 5: 10 |
| 2 | Una de las tres tablas por un número del 2 al 10, en los dos órdenes. En la ronda y en el Aula entran también × 0 y × 1 | Una bandeja y un cartel («7 bolsas»), o nada | 27 | 7 bolsas de 5 picos: 35 |
| 3 | Al revés: se da el total y lo que cabe en cada una. En la ronda, con hueco («☐ × 5 = 45») | Nada que se pueda contar | 27 | 45 magdalenas en bandejas de 5: 9 bandejas |

- **Segundo camino.** La suma repetida (el 5 sumado siete veces) y el producto con los factores cambiados de sitio. Al revés: la respuesta por lo que cabe en cada una tiene que dar el total.
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| Junta los dos números (`MUL_SUMA`). Al revés: quita una sola vez | x = a + b (7 y 5 → 12). Al revés: x = total − lo de cada una (45 y 5 → 40) | «No son 7 picos y 5 más: son 7 bolsas, y en cada una hay 5.» Al revés: «No se quitan 5 una sola vez: se van llenando bandejas de 5 hasta que no quede ninguno.» |
| El de al lado en la tabla (`MUL_VECINA`) | x = a × (b + 1), a × (b − 1), (a + 1) × b o (a − 1) × b (7 × 5 → 28, 30, 40 o 42). Al revés: x = R + 1 o R − 1 | «Casi. Cuenta de 5 en 5, una bolsa cada vez.» Al revés: «Compruébalo: ¿8 bandejas de 5 son 45?» |

Los dos errores dan el mismo número en 2 × 4 (2 + 4 = 6 = 2 × 3) y, al revés, con 6 en grupos de 2 (6 − 2 = 4 = 3 + 1): manda la primera pista. Con 2 × 2 juntar y multiplicar dan lo mismo y no se puede distinguir.

- **El error se ve.** Las bandejas se ven con sus filas y Rafa dice «cuéntalos por filas». Al revés, los molletes se meten en bandejas con el número que ha dicho el niño: con 8 bandejas de 5 solo caben 40 y quedan 5 en la mesa.
- **Problema más pequeño.** «Una bolsa tiene 5. ¿Y dos? ¿Y tres?», contando a saltos hasta la que toca. O partido en dos: «5 bolsas de 5. Ahora, 2 bolsas más.»
- **Cliente gemelo.** La misma tabla y el mismo sentido, con otro número que no sea el vecino del fallado.
- **Ejemplo resuelto: 7 bolsas de 5 picos.** *Tradicional:* la tabla del 5: 5, 10, 15, 20, 25, 30, 35; 7 × 5 = 35. *ABN:* 7 × 10 = 70 y la mitad de 70 es 35; o 5 × 5 = 25 y 2 × 5 = 10, y 25 + 10 = 35. Al revés, 45 en bandejas de 5: *tradicional,* se busca en la tabla del 5 el que da 45: 9 × 5 = 45; *ABN,* con 40 se llenan 8 bandejas y con los 5 que quedan, 1 más: 8 + 1 = 9.

### 3.14 Las tablas del 3, del 4 y del 6 (`tablas-del-3-4-y-6`)

Principal, con medalla · Panadería y Papelería (turno, con don Evaristo), ronda de obra y Aula · se responde tecleando un número.

- **Qué ve.** Lo mismo que en la ficha anterior. Don Evaristo la trae en docenas: «Una docena de magdalenas. En bandejas de 4, por favor.» En pantalla siempre está escrito que una docena son 12.
- **Escalones.**

| Escalón | Números y reglas | Qué se ve | Hechos posibles | Ejemplo |
|---|---|---|---|---|
| 1 | Una de las tres tablas (3, 4 o 6), con 2 a 5 bandejas | Todas las bandejas, con sus molletes: se pueden contar | 12 | 3 bandejas de 6 molletes: 18 |
| 2 | Una de las tres tablas por un número del 2 al 10, en los dos órdenes. En la ronda y en el Aula entran también × 0 y × 1 | Una bandeja y un cartel («4 estantes»), o nada | 27 | 4 estantes con 8 cuadernos: 32 |
| 3 | Al revés: se da el total y lo que cabe en cada una. En la ronda, con hueco («☐ × 6 = 42») | Nada que se pueda contar | 27 | 24 molletes en bandejas de 6: 4 bandejas |

Con don Evaristo los totales son siempre docenas (12, 24, 36 o 48) y las bandejas, de 3, 4 o 6, pero solo en las parejas que dejan el número de bandejas en 10 o menos, porque si no ya no es un hecho de la tabla sino una división de 4.º: 12 en bandejas de 3, de 4 o de 6; 24 en bandejas de 3, de 4 o de 6; 36 en bandejas de 4 o de 6; y 48 en bandejas de 6. Son nueve parejas, y valen en los dos sentidos («8 bandejas de 3», 24; «dos docenas en bandejas de 4», 6). Quedan fuera 36 en bandejas de 3 (12 bandejas), 48 en bandejas de 3 (16) y 48 en bandejas de 4 (12). **Hechos que se sacan más veces** en los escalones 2 y 3 (supuesto; el documento de ciencia del aprendizaje los da como los más difíciles sin verificarlo): 6 × 7, 6 × 8, 6 × 9, 4 × 7 y 4 × 8.

- **Segundo camino.** La suma repetida (el 8 sumado cuatro veces) y el producto con los factores cambiados de sitio. Al revés: la respuesta por lo que cabe en cada bandeja tiene que dar el total.
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| Junta los dos números (`MUL_SUMA`). Al revés: quita una sola vez | x = a + b (4 y 8 → 12). Al revés: x = total − lo de cada una (24 y 6 → 18) | «No son 4 cuadernos y 8 más: son 4 estantes, y en cada uno hay 8.» Al revés: «No se quitan 6 una sola vez: se van llenando bandejas de 6 hasta que no quede ninguno.» |
| El de al lado en la tabla (`MUL_VECINA`) | x = a × (b + 1), a × (b − 1), (a + 1) × b o (a − 1) × b (6 × 8 → 54, 42, 56 o 40). Al revés: x = R + 1 o R − 1 (24 en bandejas de 6 → 5 o 3) | «Casi. Cuenta de 6 en 6, una bandeja cada vez.» Con 6 bandejas de 8 (7, 8 o 9 en cada una), el camino de su problema pequeño: «Casi. Empieza por 5 bandejas de 8 y luego una más» (decisión 8 de Pablo, 30-11-2026). Al revés: «Compruébalo: ¿5 bandejas de 6 son 24?» |

Los dos errores dan el mismo número en 3 × 3 (3 + 3 = 6 = 3 × 2) y en 4 × 2 (4 + 2 = 6 = 3 × 2); al revés, con 6 en grupos de 3 (6 − 3 = 3 = 2 + 1). En esos tres manda la primera pista. En las nueve parejas de don Evaristo los dos errores no chocan nunca entre sí ni con la respuesta (comprobado: por ejemplo, «una docena en bandejas de 6» da 2, quitar una vez da 6 y el vecino da 1 o 3).

- **El error se ve.** Rafa (o Yoli, con los estantes) pone las bandejas con sus filas y dice «cuéntalos por filas». Al revés, los molletes se meten en bandejas con el número que ha dicho el niño: con 3 bandejas de 6 solo caben 18 y quedan 6 en la mesa; con 5, la última bandeja se queda vacía.
- **Problema más pequeño.** Partir el hecho en dos que ya sabe: «6 × 8: primero 5 bandejas de 8 (40). Ahora, 1 bandeja más.» Con la tabla del 4: «El doble de 8. Ahora, el doble de eso.» La pista va por ese mismo camino (decisión 8 de Pablo, 30-11-2026): «Empieza por 5 bandejas de 8 y luego una más» (en la ronda, «y suma una más»), y con 3 o 4 bandejas, «Empieza por 2 bandejas de 8 y luego una más / otras 2». Ya no dice «cuenta de 6 en 6».
- **Cliente gemelo.** La misma tabla y el mismo sentido, con otro número que no sea el vecino del fallado (si falló 6 × 8, no sale 6 × 7 ni 6 × 9).
- **Ejemplo resuelto: 4 estantes con 8 cuadernos.** *Por defecto, por el camino de la pista* (decisión 8 de Pablo, 30-11-2026: «Enséñame uno» no abre un tercer camino): empiezo por 2 estantes de 8, 8 y 8 son 16; luego otros 2, 16 y 16 son 32; 4 × 8 = 32. Sin 7, 8 ni 9 se cuenta de lo que cabe en lo que cabe: 4 estantes con 6, de 6 en 6, 6, 12, 18, 24. *Tradicional (ya no por defecto):* por la tabla del 4: 4, 8, 12, 16, 20, 24, 28, 32; 4 × 8 = 32. *ABN:* el doble de 8 es 16 y el doble de 16 es 32. Al revés, 24 molletes en bandejas de 6: *tradicional,* se busca en la tabla del 6 el que da 24: 4 × 6 = 24, así que 4 bandejas; *ABN,* con 12 se llenan 2 bandejas y con los otros 12, otras 2: 2 + 2 = 4.

### 3.15 Repartir en cajas y bolsas, con lo que sobra (`repartir-en-cajas-con-resto`)

Principal, con medalla · Panadería y Papelería (turno, con el entrenador Quique) y el botón «las sillas» (gestión) · se responde llenando bolsas en el dibujo; desde el escalón 2, tecleando en una o dos casillas.

- **Qué ve.** «El de las bandejas» en su modo de llenar (apartado 4.1): un montón de molletes y bolsas vacías. Quique lo pide para su equipo: «Botellas en paquetes de 4. ¿Cuántos paquetes para que beban los once?»
- **Escalones.**

| Escalón | Números y reglas | Cómo se responde | Cuentas posibles | Ejemplo |
|---|---|---|---|---|
| 1 | Reparto justo. Bolsas de 2, 3, 4, 5, 6 o 10; salen de 2 a 6 bolsas | Un clic llena una bolsa. Se ofrecen dos bolsas más de las que hacen falta | 30 | 24 molletes en bolsas de 6: 4 bolsas |
| 2 | Con resto. Bolsas de 2 a 6; de 2 a 9 bolsas llenas; siempre sobra algo. El total no pasa de 59 | En la Panadería, clics en las bolsas con el saco cerrado (apartado 4.1) y una casilla para lo que sobra. Fuera de ella, dos casillas | 120 | 30 molletes en bolsas de 4: 7 llenas y sobran 2 |
| 3 | «¿Cuántas hacen falta para que…?» Cajas de 2, 3, 4, 5, 6, 10 o 12. Casi siempre hay que redondear hacia arriba; más o menos una vez de cada cinco sale justo. Se mezcla con preguntas del escalón 2, para que haya que leer | Una casilla | 259 (46 justas) | 25 alumnos y cajas de 12 lápices: 3 cajas |

**Sin doble lectura.** La pregunta lleva siempre una de estas dos formas completas: «¿Cuántas bolsas llenas puedes vender? ¿Cuántos molletes sobran?» o «¿Cuántas cajas hacen falta para que todos tengan lápiz?». Nunca «¿cuántas bolsas?» a secas cuando puede sobrar algo.

- **Segundo camino.** La prueba de la división: bolsas llenas por lo que cabe en cada una, más lo que sobra, da el total, y lo que sobra es menos que una bolsa. En «hacen falta»: con una caja menos no llega y con esas sí.
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| No mira qué se pregunta con lo que sobra (`DIV_RESTO_CONTEXTO`) | Escalón 3: x es el cociente sin redondear (25 y 12 → 2). Escalón 2: en bolsas llenas pone una más (30 y 4 → 8) | «Con 2 cajas hay 24 lápices. ¿Y el alumno que queda?» En el escalón 2: «La última bolsa no está llena: esa no se vende.» |
| Deja de sobra lo que aún llena otra bolsa (`DIV_RESTO_MAYOR`) | Escalón 2: una bolsa menos y un resto mayor (30 y 4 → 6 llenas y sobran 6). Escalón 1: deja una bolsa sin llenar | «Con los 6 que sobran todavía se llena otra bolsa.» |

- **El error se ve.** Sobre el mostrador quedan las bolsas llenas que ha dicho el niño y, al lado, los molletes sueltos; si ha contado una de más, la última bolsa se ve a medio llenar. En «hacen falta», se ve quién se queda sin lo suyo: un alumno sin lápiz, un niño de pie, un jugador sin botella («el que sobra, al banquillo»).
- **Problema más pequeño.** «Con 2 cajas hay 24 lápices. ¿Llega para 25?» (no: falta 1) y «¿Y con 3 cajas?»
- **Cliente gemelo.** La misma pregunta (llenas y sobran, o hacen falta) y, si en la fallada sobraba algo, en la gemela también.
- **Ejemplo resuelto: 30 molletes en bolsas de 4.** *Tradicional:* se busca en la tabla del 4 el que más se acerca a 30 sin pasarse: 7 × 4 = 28; de 28 a 30 van 2. Son 7 bolsas llenas y sobran 2; la prueba, 7 × 4 + 2 = 30. *ABN:* reparto 20 y lleno 5 bolsas (quedan 10); reparto 8 y lleno 2 bolsas (quedan 2, que no llenan otra): 5 + 2 = 7 bolsas y sobran 2.

### 3.16 Juntar una cantidad con monedas (`juntar-una-cantidad-con-monedas`)

De práctica · Panadería y Papelería (turno) · se responde poniendo monedas.

- **Qué ve.** «El de la vuelta» (apartado 4.2) en su modo de cobrar: el cliente pide que le enseñen lo que tiene que pagar. «Son 2 € 35 cts. Ponlos en el mostrador.»
- **Escalones.**

| Escalón | Números y reglas | En el cajón | Cuentas posibles | Ejemplo |
|---|---|---|---|---|
| 1 | Solo céntimos: 30, 40, 60, 70, 80 o 90 cts (las cantidades que piden más de una moneda) | 50, 20 y 10 cts | 6 | 70 cts = 50 + 20 |
| 2 | Euros y céntimos: de 1 € 05 cts a 4 € 95 cts, de 5 en 5 céntimos, nunca euros justos | 2 €, 1 €, 50, 20, 10 y 5 cts | 76 | 2 € 35 cts = 2 € + 20 + 10 + 5 cts |
| 3 | Lo mismo, **con las menos monedas posibles** (entre 3 y 6 monedas) | Las mismas seis | 68 | 4 € 70 cts con 4 monedas: 2 € + 2 € + 50 + 20 cts |

- **Segundo camino.** Lo puesto, sumado en céntimos, da la cantidad. El menor número de monedas se calcula de dos maneras: cogiendo siempre la mayor moneda que quepa, y probando todas las combinaciones. Comprobado: con las monedas de euro las dos dan lo mismo para todas las cantidades de 5 cts a 9 € 95 cts.
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| Se queda a una moneda | Lo puesto se diferencia de la cantidad justo en lo que vale una de las monedas del cajón (para 2 € 35 cts pone 2 € 25 cts) | «Casi. Cuenta desde la moneda mayor: 2 euros… y ahora los céntimos.» |
| Bien de valor, pero sobran monedas (solo escalón 3) | Lo puesto suma la cantidad y son más monedas que el mínimo | «De valor está bien. ¿Puedes cambiar dos monedas por una mayor?» |

- **El error se ve.** Las monedas se alinean sobre una regla dibujada en el mostrador y el cliente dice lo que ve: «Aquí hay 2 € 25 cts.» En el escalón 3, las dos monedas que caben en una mayor quedan juntas, con un marco.
- **Problema más pequeño.** «Primero los euros: pon 2 €.» y «Ahora solo los 35 cts.»
- **Cliente gemelo.** Otra cantidad del mismo escalón; en el 3, con el mismo número mínimo de monedas.
- **Ejemplo resuelto: 4 € 70 cts con las menos monedas.** Es igual en los dos estilos: se va de la moneda mayor a la menor. Dos de 2 € hacen 4 €; para los 70 cts, una de 50 y una de 20. En céntimos: 200 + 200 + 50 + 20 = 470. Son 4 monedas, y con 3 no se puede.

### 3.17 Dar la vuelta (`dar-la-vuelta`)

Principal, con medalla · Panadería y Papelería (turno, con doña Angustias) · se responde poniendo monedas.

- **Qué ve.** «El de la vuelta» (apartado 4.2). A la izquierda, el tique con lo que debe y el billete que entrega: «Debe 1 € 60 cts y paga con 5 €.» En el centro, el platillo de la vuelta y el cajón.
- **Escalones.** Todas las cantidades van en dos unidades, sin coma.

| Escalón | Números y reglas | Qué se evita | Cuentas posibles | Ejemplo |
|---|---|---|---|---|
| 1 | La vuelta no llega a un euro: debe 10, 20… 90 cts y paga con 1 €; o debe de 1 € 10 cts a 1 € 90 cts y paga con 2 € | Que la vuelta y lo que debe lleven los mismos céntimos (debe 50 cts y paga con 1 €; debe 1 € 50 cts y paga con 2 €) | 16 | Debe 70 cts y paga con 1 €: 30 cts |
| 2 | Debe una cantidad de 10 en 10 céntimos, nunca euros justos, y paga con 2 € (debe hasta 1 € 90 cts) o con 5 € (debe hasta 4 € 90 cts). En 40 de las 56 la vuelta pasa de un euro | Lo mismo (las que acaban en 50 cts) | 56 | Debe 1 € 60 cts y paga con 5 €: 3 € 40 cts |
| 3 | Debe una cantidad acabada en 5 céntimos y paga con 10 € (debe de 1 € 05 cts a 9 € 95 cts) o con 20 € (debe de 10 € 05 cts a 19 € 95 cts) | Céntimos redondos | 190 | Debe 3 € 85 cts y paga con 10 €: 6 € 15 cts |

En el cajón hay monedas de 50, 20 y 10 cts en el escalón 1; las seis de la maqueta 04 (2 €, 1 €, 50, 20, 10 y 5 cts) en el 2; y se añade el billete de 5 € en el 3 (siete piezas).

- **Segundo camino.** La vuelta se calcula restando en céntimos y contando hacia delante en dos saltos (hasta el euro siguiente y hasta lo que pagó). Tienen que coincidir, y lo que debe más la vuelta tiene que dar lo que pagó.
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| Un euro de más (`DIN_CAMBIO`) | x = R + 1 €: resta los euros por un lado y completa los céntimos por otro (5 € menos 1 € 60 cts → 4 € 40 cts) | «Cuenta desde lo que debe. De 1 € 60 cts a 2 €, ¿cuánto? Y de 2 € a 5 €, ¿cuánto?» |
| Diez céntimos de más o de menos | x = R + 10 cts o R − 10 cts: se equivoca al completar hasta el euro (debe 70 cts, paga con 2 € y da 1 € 20 cts) | «Cuenta desde 70 hasta 2 €: primero hasta el euro.» |

- **El error se ve.** «Se abre el cajón»: lo que dio el niño queda arriba, en gris, y doña Angustias junta en la mano lo que debía con la vuelta que le han dado: «1 € 60 cts y 4 € 40 cts son 6 €. Yo te di 5.» Debajo, una recta con dos saltos, vacíos.
- **Problema más pequeño.** Los dos saltos: «De 1 € 60 cts a 2 €, ¿cuánto falta?» (40 cts) y «De 2 € a 5 €, ¿cuánto falta?» (3 €).
- **Cliente gemelo.** El mismo billete y otro precio con los céntimos del mismo tipo. Es el caso del concepto: falla «debe 70 cts y paga con 2 €» y la revancha es «debe 60 cts y paga con 2 €».
- **Ejemplo resuelto: debe 3 € 85 cts y paga con 10 €.** *Tradicional:* en céntimos y en columna, 1 000 − 385: de 5 a 10 van 5, y me llevo una; 8 y 1 son 9, y de 9 a 10 va 1, y me llevo una; 3 y 1 son 4, y de 4 a 10 van 6; me llevo una y 1 − 1 = 0. Son 615 cts: 6 € 15 cts. *ABN (escalera hacia arriba):* de 3 € 85 cts a 4 € van 15 cts; de 4 € a 10 € van 6 €. Son 6 € 15 cts.

### 3.18 ¿Qué operación es? (`que-operacion-es`)

Principal, con medalla · tablón de la plaza · se responde eligiendo una de cuatro tarjetas. **No se calcula nada.**

El juego entero está en el apartado 7.3. Aquí va lo de la ficha.

- **Qué ve.** A la izquierda, el papel de un pedido: una o dos frases y la pregunta aparte. En el centro, cuatro tarjetas con una cuenta escrita y sin resultado: «120 + 45», «120 − 45», «120 × 45» y «120 ÷ 45».
- **Escalones.** Salen de las plantillas de `datos/problemas-tablon.json`; la tabla del apartado 7.5 dice en qué escalón entra cada una.

| Escalón | Qué problemas | Plantillas | Ejemplo |
|---|---|---|---|
| 1 | Juntar y quitar con las palabras de siempre o sin ninguna palabra clave | 8 | Yoli tenía 120 cuadernos y ha vendido 45. ¿Cuántos le quedan? → 120 − 45 |
| 2 | Se añaden los grupos iguales y las comparaciones en las que la palabra clave no engaña. Cuando el plan abra la división, también los repartos | 16 más (dos de ellas, de repartir) | Hay 6 mesas. En cada mesa desayunan 8 niños. ¿Cuántos niños desayunan? → 6 × 8 |
| 3 | Se añaden los problemas en los que la palabra clave falla: los seis de lenguaje que engaña y otros siete que piden lo contrario de lo que «suena» | 13 más (cinco de ellas, de repartir) | Hoy Rafa ha vendido 85 molletes, que son 30 más que ayer. ¿Cuántos vendió ayer? → 85 − 30 |

- **Segundo camino.** Cada plantilla lleva escrita su operación y, aparte, una comprobación que no es esa operación (para «85 − 30», que la respuesta más 30 dé 85) y un dibujo de barras que se resuelve solo. La herramienta exige que las tres cosas coincidan en todos los casos.
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| Se deja llevar por la palabra (`PRO_PALABRA_CLAVE`) | Elige la tarjeta de la operación a la que empuja la palabra clave de la plantilla, y no es la buena («más» → 85 + 30) | No se nombra la palabra ni la operación: «Represéntalo. ¿Cuándo vendió más, ayer u hoy?» |
| Usa los números sin mirar la situación (`MUL_SUMA`, `PRO_TODOS_NUMEROS`) | En grupos iguales elige la tarjeta de juntar (6 + 8). Con dato que sobra, elige la tarjeta que lo usa | «¿Qué hay en cada mesa? ¿Y cuántas mesas hay?» o «¿Qué dato no hace falta para contestar?» |

- **El error se ve.** La seño de apoyo pone junto al papel el dibujo de barras de la tarjeta elegida: «Con 85 + 30, ayer habría vendido más que hoy. ¿Qué dice el papel?»
- **Problema más pequeño.** Una pregunta de comprensión con dos opciones («¿Cuándo vendió más?»); después se elige otra vez la tarjeta.
- **Gemelo.** Otra plantilla con la misma situación, la misma operación y la misma clase de lenguaje; si no la hay, la misma con otros números.
- **Ejemplo resuelto.** Es igual en los dos estilos, porque no hay cuenta: «85 son los de hoy. Hoy son 30 más que ayer, así que ayer fueron menos: a 85 hay que quitarle 30.»

### 3.19 Problema de un paso (`problema-de-un-paso`)

Principal, con medalla · tablón de la plaza · se responde tecleando un número y eligiendo su unidad; con guía completa, antes se elige uno de dos dibujos de barras.

El funcionamiento del tablón está en el apartado 7. Aquí va lo de la ficha.

- **Qué ve.** El papel del pedido a la izquierda, con el dibujo de la situación debajo. En el centro, con guía completa, «¿Qué dibujo cuenta lo que pasa?» y dos dibujos de barras; después, la casilla del número y la lista de tres unidades.
- **Escalones.** El escalón decide qué situaciones salen; el tamaño de los números lo decide otra regla (apartado 7.2).

| Escalón | Qué situaciones entran | Guía | Plantillas | Ejemplo |
|---|---|---|---|---|
| 1 | Juntar o quitar: cambio con la pregunta al final o en lo que ha cambiado, y combinación | Completa: primero se elige el dibujo de barras | 8 | Yoli tenía 120 cuadernos y ha vendido 45. ¿Cuántos le quedan? 75 cuadernos |
| 2 | Comparar e igualar dos cantidades, y un cambio en el que la palabra no ayuda («¿cuánto ha ganado?») | Completa las tres primeras veces de cada situación y después de un fallo | 8 más | Rafa vendió ayer 55 molletes. Hoy ha vendido 30 más que ayer. ¿Cuántos ha vendido hoy? 85 molletes |
| 3 | Grupos iguales y filas, sin guía y, a veces, con un dato que sobra | Solo tras un fallo | 8 más | Hay 6 mesas. En cada mesa desayunan 8 niños. ¿Cuántos niños desayunan? 48 niños |

- **Segundo camino.** La comprobación de la plantilla y el dibujo de barras correcto (apartado 7.5).
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| Hace la operación contraria (`PRO_PALABRA_CLAVE`) | x es lo que sale de juntar cuando había que quitar, o al revés (120 y 45 → 165). En grupos iguales, x = la suma de los dos datos | Las barras con los mismos datos: «A 120 le quitas 40 y son 80. ¿Y si quitas 5 más?» |
| Usa el dato que sobra (`PRO_TODOS_NUMEROS`) | x sale de meter en la cuenta el dato que sobra | «¿Qué dato no hace falta para contestar?» |

Además se apunta **en qué paso falla**, que es lo que el concepto promete al maestro: *entender* (elige mal el dibujo), *elegir la operación* (el número coincide con otra operación hecha con esos datos), *calcular* (el dibujo está bien y el número no coincide con nada) o *la unidad* (el número está bien y la unidad no).

- **El error se ve.** Aparecen las barras con los datos del problema y el número del niño en su sitio: una barra de «quedan» más larga que la de «tenía» se ve que no puede ser.
- **Problema más pequeño.** El mismo, con los números partidos («a 120 le quitas 40…») o, si falló al entender, la pregunta de comprensión.
- **Gemelo.** Otra plantilla de la misma situación y la misma operación, con otros números.
- **Ejemplo resuelto: Yoli tenía 120 cuadernos y ha vendido 45.** *Tradicional:* 120 − 45 en columna: de 5 a 10 van 5, y me llevo una; 4 y 1 son 5, y de 5 a 12 van 7. Son 75 cuadernos. *ABN:* a 120 le quito 40 y quedan 80; le quito 5 y quedan 75.

### 3.20 ¿Cuela? Revisar una cuenta (`cuela-cuentas`)

De práctica · el buzón y los papeles de los vecinos (gestión) · se responde eligiendo «Sí, cuela» o «No cuela» **y** tecleando un número.

Los papeles de Tachón están en el apartado 8. Aquí van los que fabrica el generador.

- **Qué ve.** Un papel (un tique, una hoja de libreta, una carta) con una cuenta ya hecha. Debajo, «¿Cuela?» con dos botones y, después, la casilla del número. En los escalones 1 y 3 hay un botón más, «La calculadora de Reme».
- **Escalones.** Uno de cada cuatro papeles es verdadero, al azar, para que nadie aprenda que nunca cuela.

| Escalón | Números y reglas | Qué se pregunta | Ejemplo |
|---|---|---|---|
| 1 | Un tique con tres sumandos acabados en 0 o en 5, de 10 a 60. El total que trae el papel está bien o se va 10 o 20 arriba o abajo | «¿Cuela?» y «¿Cuánto es el total?» | 35 + 20 + 15 = 80. No cuela; son 70 |
| 2 | Una resta ya hecha (de 60 a 200 menos de 15 en adelante) y su prueba a medias: «para comprobar 120 − 45 = 75, junta 75 y ☐». El resultado del papel está bien o se va 10 arriba o abajo | El número que falta en la prueba y «¿cuela?» | 75 y 45 hacen 120: sí cuela |
| 3 | Una oferta en cajas de 100 frente a una tasación en centenas completas, de 600 a 2 000, con la frase «es más de lo que vale» | «¿Cuela?» y «¿Cuánto falta?» o «¿Cuánto sobra?» | 9 cajas de 100 frente a 1 000: no cuela; faltan 100 |

- **Segundo camino.** La cuenta del papel se rehace por la operación contraria: el total menos dos sumandos da el tercero; el resultado de la resta más lo quitado da el número de partida.
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| Se fía del papel, o desconfía sin mirar | Pulsa «Sí, cuela» en un papel con trampa, o «No cuela» en uno verdadero | «Haz la cuenta tú. ¿Sale lo mismo que en el papel?» En uno verdadero: «Cuéntalo otra vez: esta vez cuadra.» |
| Pilla la trampa y da el número cambiado | Se pide el total y x es la diferencia entre el papel y la verdad (10 en vez de 70); o se pide lo que falta y x es lo ofrecido (900 en vez de 100) | «Eso es lo que se ha colado de más. ¿Cuánto es el total de verdad?» |

- **El error se ve.** Si un papel de Tachón cuela, planta en el solar su cartel de «Próximamente: aparcamiento» hasta la jornada siguiente; si se le pilla, el papel tachado va al álbum (documento 05). Si el papel es de un vecino, el vecino cuenta las monedas delante del niño: «Pues a mí me salen 70.»
- **Problema más pequeño.** «Suma solo los dos primeros: 35 y 20.» (55) y «¿Y 15 más?»
- **Gemelo.** Otro papel del mismo escalón; si es verdadero o no se vuelve a sortear.
- **Ejemplo resuelto: el tique 35 + 20 + 15 = 80.** *Tradicional:* en columna: 5 + 0 + 5 = 10, escribo 0 y llevo 1; 3 + 2 + 1 + 1 = 7. Son 70, y el papel dice 80: no cuela. *ABN:* 35 + 15 = 50 y 50 + 20 = 70.

### 3.21 Leer el reloj y duraciones sencillas (`leer-el-reloj-y-duraciones`)

De práctica · Conserjería (turno) y el botón «el timbre de la obra» (gestión) · se responde poniendo la hora; en una variante del escalón 3, tecleando los minutos.

- **Qué ve.** «El del reloj» (apartado 4.4). A la izquierda, el parte de Reme y, cuando hace falta, un reloj de cifras pequeño: «Empiezo a las 10:40 y tardo 35 minutos. Pon el reloj a la hora en que acabo.»
- **Escalones.**

| Escalón | Números y reglas | Qué se evita | Cuentas posibles | Ejemplo |
|---|---|---|---|---|
| 1 | Una hora «y cuarto» o «menos cuarto» | Las 3 y cuarto y las 10 menos cuarto: con las agujas cambiadas sale lo mismo | 22 | Las 4 y cuarto |
| 2 | Del reloj de cifras al de agujas, de cinco en cinco minutos (y 5, y 10, y 20, y 25, y 35, y 40, y 50 e y 55) | Las horas en las que las dos agujas señalan el mismo número (la 1:05, las 2:10…) | 88 | Las 10:40 |
| 3 | Una duración que pasa de hora: empieza entre las 8:20 y las 11:55 y dura de 15 a 50 minutos, de cinco en cinco. Dos variantes: poner la hora de fin, o teclear cuánto dura dados el principio y el final | Que acabe justo en punto; horas de tarde; en «cuánto dura», la media hora justa | 175 y 155 | De las 10:40, 35 minutos después: las 11:15 |

En el escalón 3 el reloj empieza en las 12 en punto, no en la hora de salida: si empezara en las 10:40 bastaría con contar siete clics.

- **Segundo camino.** Todo se pasa a minutos desde las 12 (10 × 60 + 40 + 35 = 675, que son 11 × 60 + 15) y se compara con dos saltos: hasta la hora en punto y lo que queda.
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| Las agujas cambiadas (`TIE_AGUJAS`) | La corta donde va la larga y al revés: para las 10:40 marca las 8:50 | «La corta dice la hora. La larga, los minutos: cada número son cinco.» |
| La hora no cambia (`TIE_MENOS`) o, en «cuánto dura», una hora no son cien minutos (`TIE_DURACION`) | Marca justo una hora menos o una hora más (las 10:15 en lugar de las 11:15; las 6:45 por «las 6 menos cuarto»). En «cuánto dura»: x = R + 40, que es restar las horas como si fueran números (1 115 − 1 040 = 75) | «Al pasar por el 12, la aguja corta salta a la hora siguiente.» En «cuánto dura»: «De las 10:40 a las 11:00, ¿cuántos minutos? ¿Y de las 11:00 a las 11:15?» |

- **El error se ve.** Reme cuelga en la obra el cartel con la hora que ha puesto el niño: «Empieza a las 10:40. Acaba a las 10:15.» Se ve que acabaría antes de empezar.
- **Problema más pequeño.** «De las 10:40 a las 11:00, ¿cuántos minutos van?» (20) y «Te quedan 15 de los 35. Pon las 11:00 y 15 minutos más.»
- **Cuenta gemela.** La misma variante, con otra hora y otra duración que también pase de hora.
- **Ejemplo resuelto: empieza a las 10:40 y tarda 35 minutos.** *Tradicional:* 40 + 35 = 75 minutos; 75 − 60 = 15: es una hora y 15 minutos más, así que acaba a las 11:15. *ABN (por saltos):* de las 10:40 a las 11:00 van 20 minutos; quedan 15 de los 35; acaba a las 11:15.

### 3.22 Vallar el huerto: el borde en la cuadrícula (`perimetro-en-cuadricula`)

De práctica · el botón «la valla» del Huerto (gestión) · se responde marcando el borde en la cuadrícula y tecleando.

- **Qué ve.** «El de los bancales» en su modo de vallar (apartado 4.5): el bancal dibujado sobre la cuadrícula y la pregunta «¿Cuántos metros de valla hacen falta?».
- **Escalones.**

| Escalón | Números y reglas | Cómo se responde | Cuentas posibles | Ejemplo |
|---|---|---|---|---|
| 1 | Un bancal de 3 a 6 cuadros de largo y de 2 a 4 de ancho, siempre más largo que ancho | Un clic en cada lado del bancal coloca su valla, con un poste por cada lado de cuadro. Después se teclea cuántos lados de cuadro son | 8 | 3 de largo y 2 de ancho: 10 lados de cuadro |
| 2 | Sin cuadrícula y con las medidas escritas solo en dos lados: de 3 a 12 m de largo y de 2 a 9 m de ancho | Se teclea, con la unidad | 51 (hasta 42 m) | 6 m por 4 m: 20 m |
| 3 | Dos preguntas seguidas: los metros y, después, los rollos de 5, 8 o 10 m que hacen falta. Nunca basta con un solo rollo. Casi siempre hay que redondear hacia arriba | Se teclea | 50 parejas de metros y rollo (11 justas) | 20 m en rollos de 8 m: 3 rollos |

En los tres escalones se evita el bancal de 6 por 3, que es el único en el que el borde y los cuadros de dentro dan el mismo número (18), y los bancales cuadrados; el largo es siempre mayor que el ancho. En el escalón 1, con 2 cuadros de ancho, contar los cuadros del borde (x = R − 4) da lo mismo que contar los cuadros de dentro (x = largo × ancho): son cuatro bancales y no importa, porque los dos van en la misma fila de errores y disparan la misma pista.

- **Segundo camino.** El borde se calcula sumando los cuatro lados, doblando la suma de largo y ancho y, en la cuadrícula, contando uno a uno los lados de cuadro que dan fuera. Tienen que coincidir.
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| Solo los lados que tienen número (`GEO_PERIM_DOS`) | x = largo + ancho (6 y 4 → 10) | «Recorre el borde entero con el dedo: ¿cuántos lados tiene el bancal?» |
| Cuenta lo de dentro (`GEO_PERIM_AREA`, `GEO_PERIM_CUADROS`) | x = largo × ancho (6 y 4 → 24). En el escalón 1, también los cuadros que tocan el borde: x = R − 4 | «La valla va por fuera. No cuentes cuadros: cuenta lados.» |

En el escalón 3, con los rollos, el error que se reconoce es el de la ficha 3.15: quedarse corto (20 m y rollos de 8 → 2 rollos).

- **El error se ve.** La valla se monta con lo que se ha pedido. Si se queda corta, queda un hueco y **Céntimo se cuela por él**; si sobra, el trozo de rollo se queda apoyado en la tapia.
- **Problema más pequeño.** «El lado de arriba mide 6. ¿Y el de abajo?» y «¿Cuánto miden los dos lados cortos?»
- **Cuenta gemela.** Otro bancal de la misma variante.
- **Ejemplo resuelto: un huerto de 6 m por 4 m.** *Tradicional:* 6 + 4 + 6 + 4 = 20 m. *ABN:* 6 + 4 = 10 y el doble de 10 es 20. Los rollos de 8 m: con 2 rollos hay 16 m y no llega; con 3 hay 24 m. Hacen falta 3.

### 3.23 Igualdad con hueco (`igualdad-con-hueco`)

De práctica · ronda de obra y Aula · se responde tecleando un número.

- **Qué ve.** La igualdad con una casilla en el sitio del hueco: «64 + ☐ = 120». En la ronda, Reme la monta con dos hileras de azulejos, una por cada lado del signo igual, que tienen que acabar a la misma altura.
- **Escalones.**

| Escalón | Números y reglas | Qué se evita | Cuentas posibles | Ejemplo |
|---|---|---|---|---|
| 1 | Una suma con el hueco al final y resultado hasta 50; el primer número va de 6 a 40 y el hueco, de 3 a 30 | Que el hueco sea igual que el primer número | 750 | 25 + 15 = 40 |
| 2 | Lo mismo con resultados de 60 a 200; el primer número va de 25 a 150 y el hueco vale 12 o más | Lo mismo | 12 442 | 64 + 56 = 120 |
| 3 | El hueco al otro lado del igual: (a) «a + b = ☐ + c», con a, b y c del 6 al 40, a + b hasta 60 y el hueco de 3 en adelante; (b) «a + b = ☐ × c», con a y b del 3 al 30, c igual a 2, 3, 4, 5, 6 o 10 y el hueco del 3 al 10 | Que el hueco coincida con uno de los números escritos | 27 576 y 540 | 12 + 9 = 7 × 3 |

- **Segundo camino.** Se pone la respuesta en el hueco y se calcula cada lado por separado: los dos tienen que valer lo mismo.
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| El igual como «pon el resultado» (`IGUAL_OPERADOR`) | Escalón 3: x es lo que vale el lado izquierdo (12 + 9 = ☐ × 3 → 21). Escalones 1 y 2: x es la suma de los dos números que se ven (64 + ☐ = 120 → 184) | «El igual no dice “pon el resultado”: dice que los dos lados valen lo mismo. ¿Cuánto vale el lado que está entero?» |
| Lo junta todo, o se va una decena | Escalón 3: x es el lado izquierdo más (o por) el número del lado derecho (12 + 9 = ☐ × 3 → 63 o 24). Escalones 1 y 2: x = R + 10 o R − 10 | «Ya sabes que el lado izquierdo vale 21. Ahora: ¿qué número por 3 da 21?» |

- **El error se ve.** Reme pone las dos hileras con el número del niño: una queda más larga que la otra.
- **Problema más pequeño.** «¿Cuánto vale 12 + 9?» (21) y «Ahora: ☐ × 3 = 21.»
- **Cuenta gemela.** La misma forma de igualdad con otros números.
- **Ejemplo resuelto: 64 + ☐ = 120.** *Tradicional:* 120 − 64 en columna: de 4 a 10 van 6, y me llevo una; 6 y 1 son 7, y de 7 a 12 van 5. Son 56. *ABN (escalera hacia arriba):* de 64 a 70 van 6; de 70 a 100, 30; de 100 a 120, 20; 6 + 30 + 20 = 56. En el escalón 3, 12 + 9 = ☐ × 3: 12 + 9 = 21, y 21 es 7 × 3; el hueco vale 7.

**Aviso sobre el ejemplo del mapa.** El mapa pone como ejemplo del escalón 3 «12 + 6 = ☐ × 3», cuya respuesta (6) ya está escrita en la igualdad: un niño que copie el número que ve acierta sin entender el signo igual. La regla de esta ficha lo descarta; por eso aquí se usa 12 + 9 = ☐ × 3. Conviene cambiar el ejemplo del mapa (documento 02), que no es de esta sección.

### 3.24 Leer un gráfico de barras (`leer-un-grafico-de-barras`)

De práctica · el botón «la hornada de hoy» de la Panadería (gestión) · se responde tecleando un número; alguna vez, eligiendo una barra.

- **Qué ve.** Un gráfico de barras dibujado por el programa, con el nombre de cada barra debajo y la escala a la izquierda. Las barras se distinguen por su rótulo y por su trama, no por el color. Al lado, la pregunta.
- **Escalones.**

| Escalón | Números y reglas | Qué se pregunta | Ejemplo |
|---|---|---|---|
| 1 | Tres barras. La escala va de 2 en 2 o de 5 en 5 y todos los valores caen en una raya con número | Lo que marca una barra, o cuál es la más alta | Lunes 12, martes 18 y miércoles 24: el martes, 18 molletes |
| 2 | Cuatro barras. Hay rayas de 5 en 5, pero números solo de 10 en 10: algún valor cae en una raya sin número | Cuántos más hay en una barra que en otra | Del lunes al miércoles: 24 − 12 = 12 molletes más |
| 3 | Tres barras con valores pares y distintos de 8 a 30 que suman 80 como mucho, y bandejas de 6 o de 8. Hay 436 combinaciones de tres valores y bandeja, sin contar el orden de las barras; en 130 las bandejas salen justas | Cuántas bandejas hay que hornear para servirlo todo | 12 + 18 + 24 = 54; en bandejas de 6: 9 bandejas |

- **Segundo camino.** El valor de cada barra se lee de la tabla con la que se dibujó y, aparte, de la altura dibujada y la escala; tienen que coincidir. En el escalón 3, la prueba de la división.
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| Cuenta rayas, no lo que valen (`DAT_ESCALA`) | x es el valor dividido entre lo que vale cada raya (una barra que llega a 15 con rayas de 5 en 5 → 3) | «Mira los números de la izquierda: cada raya vale 5.» |
| Se queda a medio camino (`PRO_UN_PASO`, `DIV_RESTO_CONTEXTO`) | Escalón 2: x es una de las dos barras, o las dos juntas (24 y 12 → 36). Escalón 3: x es el total de molletes (54), o las bandejas sin redondear | «Eso son los molletes. Ahora, ¿cuántas bandejas de 6 hacen falta para tantos?» |

- **El error se ve.** En la hornada: si se hornea de menos, el último vecino de la cola se va sin pan; si se hornea de más, Rafa manda lo que sobra al comedor (apartado 6).
- **Problema más pequeño.** «Mira solo la barra del martes. ¿Entre qué dos números está?» En el escalón 3: «¿Cuántos molletes piden entre los tres días?»
- **Cuenta gemela.** Otro gráfico con la misma escala y la misma clase de pregunta.
- **Ejemplo resuelto: lunes 12, martes 18 y miércoles 24, en bandejas de 6.** *Tradicional:* 12 + 18 + 24 en columna: 2 + 8 + 4 = 14, escribo 4 y llevo 1; 1 + 1 + 2 + 1 = 5. Son 54 molletes. Por la tabla del 6, 9 × 6 = 54: 9 bandejas. *ABN:* 12 + 18 = 30 y 30 + 24 = 54. Con 30 molletes se llenan 5 bandejas y con 24, otras 4: 5 + 4 = 9.

---

## 4. El juego propio de cada lugar, paso a paso

Son los cinco juegos que el niño puede nombrar. Todos comparten el marco de la maqueta 03 del documento 07: arriba, la franja de la obra, quieta; a la izquierda, quién pide y su papel; en el centro, el juego; a la derecha, «Ayuda», «Enséñame uno» y, cuando toca, «Esto aún no lo hemos dado». Todo lo exacto (bandejas, monedas, reloj, cuadrícula) lo dibuja el programa. Cada botón enseña su tecla.

Una regla vale para los cinco: **mientras el niño aprende, el dibujo deja contar; desde la plata, enseña la situación pero no la respuesta.** Cada juego dice cómo lo hace.

Y otra, que es del concepto (apartado 4.1) y **la tiene que cumplir el motor al montar cada turno:** **al menos dos de cada cinco clientes se atienden con clics** (llenar o marcar en un dibujo, poner monedas, ordenar con clics o poner la hora; teclear un número y elegir entre opciones no cuentan). En el turno corto de tres, al menos uno (supuesto). Si las destrezas en aprendizaje del niño que caben en ese lugar no llegan, el motor completa con clientes de clics de destrezas que el niño ya sabe, a nivel cómodo, dentro del tope de repasos. Se puede cumplir en los cuatro lugares de turno y en los dos cursos:

| Lugar | Con clics en 3.º | Con clics en 4.º |
|---|---|---|
| Panadería | Llenar bandejas y bolsas (filas por columnas, repartir), dar la vuelta, juntar una cantidad | Dar la vuelta; llenar bandejas y bolsas (escalón previo o repaso); juntar una cantidad (repaso) |
| Papelería | Servir en el camión, ordenar pedidos, dar la vuelta, juntar una cantidad, llenar bolsas | Servir en el camión, cargar «cajas iguales», ordenar pedidos, dar la vuelta |
| Conserjería | Poner la hora (la variante «¿cuánto dura?» se teclea) | Poner la hora (ídem) |
| Huerto | Plantar filas (vallar es un botón de gestión, no un cliente; pregunta 7) | Plantar filas (escalón previo o repaso) |

El turno del Aula no entra en la regla: es el comodín del maestro y no finge ser una tienda (concepto, apartado 4.3). Quien la programa y la prueba es el motor de dominio (documento 04): al montar un turno, cuenta los clientes de clics, y una prueba automática monta turnos de los dos cursos en cada lugar y exige que se cumpla.

### 4.1 «El de las bandejas» (Panadería)

Tiene dos modos. El papel del cliente decide cuál toca.

**Modo de llenar** (repartir en bolsas y bandejas; las tablas «al revés»).

1. Entra el cliente y deja su papel: «El cole pide 24 molletes. Caben 6 en cada bandeja.»
2. En el centro aparecen **el montón** de molletes y una fila de bandejas vacías, siempre dos más de las que hacen falta, para que el número de bandejas dibujadas no dé la respuesta.
3. **Un clic en una bandeja vacía** (o la barra espaciadora, que llena la siguiente) la llena de golpe con sus 6 molletes.
4. Mientras el niño aprende, el montón se ve y baja con cada clic: se acaba cuando ya no queda ninguno. **Desde la plata, el montón es un saco cerrado con su cartel («24»)**: no se ve cuánto queda, así que hay que saber cuántas bandejas llenar antes de pulsar.
5. Si en el montón quedan menos molletes de los que caben, la bandeja se queda a medio llenar, con el borde de rayas: no cuenta como llena. Es lo que hace visible el resto.
6. «Vaciar la última» (tecla Retroceso) devuelve los molletes al montón.
7. «Listo» (Intro). Si puede sobrar algo, sale una casilla: «¿Cuántos sobran?».
8. Efecto: la franja de la obra da su salto, o el error se ve en las bandejas (ficha 3.15). El cliente se va.

**Modo de contar** (filas por columnas, las tablas, dobles).

1. El papel dice cuántas bandejas y cuántos en cada una: «3 bandejas de 6 molletes: ¿cuántos van?»
2. En el centro, las bandejas ya llenas, con los molletes en filas. Mientras el niño aprende se ven todas. **Desde la plata se ve una sola; las demás están bajo un paño, con un cartel que dice cuántas son.**
3. Se teclea el total y se confirma con Intro.

**Tercer uso: la hornada de hoy.** Es una cuenta de gestión y está en el apartado 6.

### 4.2 «El de la vuelta» (Panadería y Papelería)

Es el cajón de monedas de la maqueta 04. Sirve para cobrar (juntar una cantidad) y para dar la vuelta.

1. A la izquierda, el tique con lo que debe y, dibujado, el billete o la moneda con que paga. El dinero va siempre en dos unidades y sin coma: «1 € 60 cts».
2. En el centro, arriba, **el platillo**, vacío. Debajo, **el cajón** con las piezas del escalón (de tres a siete), cada una con su tecla.
3. Un clic en una pieza del cajón pone una igual en el platillo. Se puede repetir la misma pieza.
4. Un clic en una pieza del platillo la devuelve; «Quitar la última» (Retroceso) también.
5. **La pantalla no suma lo que hay en el platillo** (así está en el documento 07): la cuenta es del niño. Las piezas quedan ordenadas de mayor a menor para que se puedan repasar de un vistazo.
6. En el platillo caben doce piezas. A la decimotercera, el tendero dice: «Cambia varias por una mayor.»
7. «Listo» (Intro). Vale cualquier combinación que sume lo justo. Solo en el escalón 3 de «juntar una cantidad» se pide además que sean las menos monedas posibles.
8. Efecto: el salto de la franja, o «se abre el cajón» (fichas 3.3, 3.16 y 3.17).

Si el piloto dice que arrastrar les sale bien, cada clic del paso 3 se puede hacer también arrastrando; el resto no cambia.

### 4.3 «El del camión» (Papelería)

Tiene tres modos, los tres sobre el muelle de Yoli.

**Servir** (descomponer un número).

1. El papel dice: «Yoli ha pedido 2 345 folios.»
2. En el centro, el muelle con **cuatro columnas vacías**, cada una con su rótulo: cajas de 1 000, paquetes de 100, paquetes de 10 y folios sueltos. Debajo de cada columna, un botón con el dibujo del bulto y su tecla (del 1 al 4; las teclas son un supuesto de este documento).
3. Cada clic apila un bulto en su columna. Un clic en la pila quita el de arriba.
4. En una columna caben nueve bultos. Al décimo, la pila no crece y Yoli dice: «Diez de estos caben en uno del siguiente.» El juego no hace el cambio por el niño.
5. No hay ningún número que vaya cambiando mientras se apila.
6. «Listo» (Intro).

**Recibir** (componer un número).

1. El camión ha dejado las pilas ya hechas: «Llega un camión. ¿Cuántos folios trae?»
2. Mientras el niño aprende, los bultos de cada pila se ven y se pueden contar. **Desde la plata, cada pila es un solo bulto con un cartel que dice cuántos hay.** Una columna sin bultos se ve vacía.
3. Se teclea el total.

**Ordenar** (comparar y ordenar).

1. Sobre el mostrador hay dos, tres o cuatro tarjetas de pedido, cada una con su número, y una estantería con huecos numerados.
2. Se pulsan las tarjetas en el orden que se pide; cada una va al primer hueco libre. Un clic en una ya colocada la devuelve al mostrador.
3. «Listo» (Intro) cuando están todas.

### 4.4 «El del reloj» (Conserjería)

1. A la izquierda, **el parte de Reme**, que es quien encarga la cuenta: «Abro la cancela a las 9 y media. Pon el reloj.» Cuando la hora viene en cifras, hay además un reloj de cifras pequeño.
2. En el centro, **el reloj grande de agujas**, que empieza siempre en las 12 en punto.
3. Debajo, dos parejas de botones. «Aguja larga» la mueve de 5 en 5 minutos (flechas ← y →). «Aguja corta» la mueve de hora en hora (flechas ↓ y ↑).
4. **Las agujas van enlazadas,** como en un reloj de verdad: mientras la larga da la vuelta, la corta avanza poco a poco hacia la hora siguiente.
5. La pantalla no escribe en cifras la hora que marca el reloj.
6. Mientras el niño aprende, por fuera de la esfera se ven en pequeño los minutos de cada número (5, 10, 15…). Desde la plata se quitan.
7. «Listo» (Intro).
8. Efecto: el salto de la franja, o Reme lee en voz alta la hora que ha quedado puesta (fichas 3.4 y 3.21).

En la variante «¿cuánto dura?» se ven dos relojes ya puestos, el del principio y el del final, y se teclean los minutos.

### 4.5 «El de los bancales» (Huerto)

Es una cuadrícula vista desde arriba. Cada cuadro es un hueco para una lechuga y cada lado de cuadro mide un metro.

**Plantar** (filas por columnas).

1. El papel dice: «3 filas de 4 lechugas.»
2. En el centro, un bancal con más filas de las que hacen falta.
3. **Un clic en el margen de una fila la planta entera,** con las lechugas que dice el papel. Otro clic en la misma fila la arranca.
4. Mientras el niño aprende se ven todas las lechugas. **Desde la plata, una lona tapa el bancal salvo una fila** y un cartel dice cuántas filas hay.
5. Se teclea el total y se confirma con Intro.

**Vallar** (el borde).

1. El papel dice: «Hay que vallar el bancal. ¿Cuántos metros de valla hacen falta?»
2. Un clic en cada lado del bancal coloca la valla de ese lado, con un poste en cada metro. Mientras el niño aprende se ven la cuadrícula y los postes; después, solo el bancal con dos medidas escritas.
3. Se teclean los metros, con su unidad.
4. Con lo que se ha pedido se monta la valla: si falta, queda un hueco y Céntimo se cuela.

Un aviso: en el mapa, el Huerto solo tiene una destreza que entre por turno (filas por columnas); vallar entra como cuenta de gestión. Un turno de cinco encargos en el Huerto sale por eso muy repetido. Está en el apartado 11.

---

## 5. La ronda de obra

Es «Échale una mano a Reme»: cinco cuentas rápidas que no fingen ser otra cosa (concepto, apartado 4.3; maqueta 06 del documento 07).

**Cuándo se ofrece.** Solo cuando hay una obra en marcha. Tiene un botón en el panel de la obra y sale en «Lo siguiente». La empieza siempre el niño.

**Qué cuentas entran.** Las de las siete destrezas que el mapa pone en «cualquier obra en marcha»: sumar y restar sin llevadas, dobles y mitades, sumar y restar de cabeza hasta 100, lo que falta hasta 100 y hasta 1 000, las dos de tablas y la igualdad con hueco. **No entran** la suma y la resta con llevadas, que piden cuaderno y van al Aula, ni ningún problema escrito.

**Cómo se eligen las cinco** (supuesto; la proporción es la de los talleres de tarde, reducida).

| Puesto | Qué cuenta |
|---|---|
| 1.ª | Una cómoda, de algo que ya le sale, para arrancar |
| 2.ª, 3.ª y 4.ª | De las destrezas que tiene en aprendizaje y que caben en la ronda, y los repasos de cálculo que le tocan y no tienen tienda |
| 5.ª | De otra destreza que ya sabe, para que la ronda no sea un bloque |

No salen dos cuentas seguidas con la misma operación y la misma forma, y no se repite ningún hecho dentro de una ronda. La **primera ronda de la partida** es fija y tiene que salir bien: 5 + 5, 10 − 2, 4 + 3, 8 − 4 y 6 + 4 (están en `datos/textos-calle-1.json`).

**Qué ve.** A la izquierda, Reme y una pared a medio alicatar. En el centro, la cuenta desnuda, con su signo, la casilla y el teclado. Arriba, cinco puntos que dicen por cuál va. No hay reloj ni cuenta atrás, y no hay «Esto aún no lo hemos dado», porque aquí solo llega cálculo ya trabajado.

**Qué pasa con cada respuesta.**

| Lo que pasa | En la pared | En la obra |
|---|---|---|
| Acierta a la primera | Reme coloca una hilera de azulejos | Una chispa: un minuto menos, además del tiempo que ha pasado pensando |
| Falla | La hilera no se coloca todavía. En la mesa de Reme aparecen los azulejos de la cuenta, en tiras de diez y sueltos, con el problema más pequeño de su ficha | Nada todavía |
| Corrige | Una hilera gris y de rayas (sin rojo) | Cuenta el tiempo pasado; no hay chispa |
| Falla dos veces | Reme lo hace con los azulejos, despacio, y se pasa a la siguiente. La cuenta gemela se guarda para abrir la próxima ronda o el próximo turno del Aula | Cuenta el tiempo pasado |

**Lo que no hay.** Revancha (documento 01), ladrillos y paga por velocidad. El tiempo de cada acierto se apunta en silencio para la «respuesta ágil» de las medallas y no se enseña nunca.

**Si la obra termina a mitad de ronda,** la ronda se acaba igual y las chispas que sobran van al farol de Reme.

**Los azulejos son el material de la ronda.** Son los bloques de base diez con otra piel: una placa de cien, una tira de diez y un azulejo suelto. Con ellos se ve el error en todas las fichas de cálculo sin tienda, y con dos hileras, una por cada lado del signo, se ve la igualdad con hueco.

---

## 6. Las cuentas optativas de la gestión y su efecto real

Son los botones «Lo calculo yo» del panel de una compra. Si no se pulsan no pasa nada y la compra sigue igual. Lo que paga está en el documento 01: **dos chispas** por acertar a la primera (la obra empieza con dos minutos hechos; si no hay obra, van al farol) o, en los presupuestos, **10 ladrillos menos**. Fallar no quita nada: se corrige como cualquier cuenta y la compra se hace igual.

El concepto pone una prueba a cada botón, y dice que cada uno «tiene que pasar»: «si el niño responde otra cosa, ¿pasa algo distinto en el barrio?». Son ocho botones (nueve contando por separado «las lechugas» y «las sillas») y los ocho la pasan: en todos, **lo que responde el niño es lo que se hace**. Lo que pasa con una respuesta equivocada no quita nada, se ve y se puede arreglar con la corrección de siempre; si el niño corrige, el barrio se pone como dice la respuesta corregida. La última columna lo dice sin adornos (supuesto, como todo lo de este apartado).

| Botón | Dónde sale | Destreza y ejemplo | Si acierta a la primera | ¿Qué pasa distinto si responde otra cosa? |
|---|---|---|---|---|
| «¿Me llega para las dos?» | Con dos obras a la vista y una cuadrilla | ¿Me llega? «Tienes 135. El Aula cuesta 100 y la fuente 40.» (no; faltan 5) | Dos chispas para la obra que compre a continuación | **Sí.** La respuesta decide lo que prepara Reme. Con «sí», lleva el material de la segunda obra a la puerta de su solar; si de verdad no llegaba, el material se queda allí con el cartel «te faltan 5» hasta que tenga los ladrillos. Con «no», no lleva nada y el niño elige cuál compra. Nunca se cobra nada por adelantado |
| «Las lechugas», «las sillas» | Al comprar el Huerto o el Aula | Filas por columnas: «4 bancales con 6 lechugas cada uno. ¿Cuántas pido?» (24). Repartir: «25 sillas en lotes de 6: ¿cuántos lotes hacen falta para que nadie se quede de pie?» (5) | El pedido sale justo y la obra empieza con dos minutos hechos | **Sí.** Llega lo que pide: si pide de menos, queda una fila sin plantar o un niño de pie, a la vista, hasta que lo corrige |
| «La valla» | Al comprar el Huerto | El borde en la cuadrícula: «Mide 6 m por 4 m. ¿Cuántos metros de valla?» (20) y «Viene en rollos de 8 m: ¿cuántos rollos?» (3) | Dos chispas | **Sí.** Con valla de menos, Céntimo se cuela por el hueco |
| «El timbre de la obra» | Al comprar una obra que dure 20, 25 o 30 minutos | Leer el reloj y duraciones: «Reme empieza a las 10:40 y tarda 25 minutos. Pon el reloj.» (11:05) | Dos chispas | **Sí.** La hora que pone el niño es la que Reme cuelga en la obra. Si es otra y no la corrige, el cartel la enseña mal mientras dura la obra, y Reme la cambia al terminar: «Ponía las 10:15 y he acabado a las 11:05» |
| «El reparto de chispas» | Con dos obras en marcha y chispas en el farol (desde la segunda cuadrilla) | Sumar y restar de cabeza: «Al Aula le faltan 9 minutos y a la fuente 4. Tienes 6 chispas y quieres acabar la fuente. ¿Cuántos minutos le quedarán al Aula?» (7) | Dos chispas más para el farol | **Sí.** La respuesta reparte: el Aula recibe las chispas que la dejan en los minutos que ha dicho el niño y la fuente, el resto. Con 7, la fuente termina y el Aula se queda en 7. Con 6, la fuente se queda a un minuto de terminar. Con 8, la fuente termina y la chispa que sobra vuelve al farol. Si la respuesta pide más chispas de las que hay, no se reparte nada y Reme dice «no tengo tantas» |
| «El presupuesto más barato» | Al comprar una mejora o la pieza del solar libre | Comparar y ordenar: tres presupuestos en ladrillos; se ordenan de menor a mayor | Paga el más barato: 10 ladrillos menos | **Sí.** Paga 10 ladrillos más o menos |
| «La hornada de hoy» | En la Panadería abierta, antes de empezar un turno | Leer un gráfico de barras: los pedidos del día y «¿Cuántas bandejas de 8 horneas?» | Hornada justa: dos chispas | **Sí, a la vista.** Si hornea de menos, el último vecino de la cola se va sin pan; si hornea de más, Rafa manda lo que sobra al comedor |
| «¿Cuela?» | En el buzón, un papel por jornada como mucho | ¿Cuela? (apartado 8) | Dos chispas y el papel tachado al álbum | **Sí.** Si cuela, el cartel de Tachón se queda hasta la jornada siguiente |

**Dos acciones del concepto ya no son botón,** porque con una respuesta distinta no pasaría nada distinto:

- **Lo que falta para un solar** (acción 1 del concepto). Cada solar ya enseña su precio y cuánto falta, se pregunte o no (concepto, apartado 6.1): el botón preguntaba lo que la pantalla ya dice. Queda como matemáticas que se ven sin que nadie pregunte, y la destreza (lo que falta hasta 100 y hasta 1 000) se practica sin disfraz en la ronda de obra y en el Aula, como pide el concepto para lo que se siente ejercicio disfrazado (apartado 4.3).
- **La votación del nombre de la plaza** (acción 10). El nombre sale igual cuente el niño o no, porque es la votación de los vecinos. En la jornada 7 Reme hace el recuento, el gráfico de barras queda pintado en un cartel de la plaza y el dire anuncia el nombre. La destreza de leer un gráfico de barras sigue en la hornada de hoy, donde la respuesta sí cambia algo.

Cuatro reglas más (supuesto):

- **Cada botón, una vez por compra** (el reparto de chispas, una vez por jornada). Si no, sería una fuente de chispas sin fin.
- **El botón solo aparece si la cuenta cae en una destreza que el niño tiene abierta** y en un escalón que ya le ha salido. Un botón de gestión nunca estrena contenido.
- **Los números son los de verdad de la partida** (lo que tiene, lo que cuesta, lo que tarda) siempre que caigan dentro de las reglas de la ficha. Si no caen, el botón no sale. Por eso «el timbre de la obra» solo sale en obras de 20, 25 o 30 minutos.
- **De las acciones de gestión del concepto, tres no caben en la primera calle:** el tablón de peticiones con pictograma (acción 7), el recuento con palotes de la votación (acción 10) y los farolillos en serie (acción 11). Sus destrezas se entregan con los capítulos 2 y 3, como ya dice el documento 02. Cuando llegue el recuento con palotes, la votación puede volver a ser un botón si el recuento del niño es el que decide (por ejemplo, si el dire anuncia el nombre que sale de su recuento y Reme lo repasa).

Dos de estas filas tienen un problema con el concepto o con la economía (los presupuestos y la hornada), y quitar dos botones y cambiar otros tres también es una salida tomada al detallar. Están en el apartado 11.

---

## 7. El tablón de la plaza

### 7.1 Cómo es un pedido y cómo se resuelve un problema

Un **pedido** son tres problemas distintos entre sí (o dos, o uno solo y dibujado, para quien va despacio: lo decide el documento 01). En el tablón hay siempre tres pedidos a la vista, con su premio. Nadie anuncia la operación: ni el título, ni un personaje, ni el lugar.

Cada problema se resuelve en estos pasos (maqueta 05):

1. **Leer.** El papel trae una o dos frases y la pregunta en línea aparte. Debajo, el dibujo de la situación, que nunca delata la operación y a veces lleva un cartel con un dato que sobra.
2. **Representar** (solo con guía completa). «¿Qué dibujo cuenta lo que pasa?»: dos dibujos de barras con los datos del problema y un interrogante en lo que se busca. Uno es el bueno; el otro es el de quien se deja llevar por la palabra clave o junta los números sin mirar. Salen en orden al azar.
3. **Calcular.** Se teclea el número. La cuenta se hace de cabeza o en el cuaderno.
4. **Poner la unidad.** Se elige entre tres: la buena, otra cosa que sale en el enunciado (bandejas donde se piden molletes) y una tercera.
5. **«Comprobar»** (Intro).

**Cuándo hay guía completa** (supuesto): las tres primeras veces que al niño le sale cada tipo de situación, y siempre después de un fallo en ese tipo. El resto de las veces el problema va en modo corto: número y unidad. La ayuda es siempre la misma, y es un botón: «Ayuda: represéntalo», que trae las barras.

**Qué cuenta como acertado a la primera:** el número y la unidad, a la primera y sin ayuda; si hubo paso de barras, también el dibujo. Elegir el dibujo, por sí solo, no cuenta para el dominio, porque son dos opciones; sí queda como evidencia de «representar» para el maestro.

**Al fallar** vale lo del apartado 2.2, con las barras como consecuencia visible y como problema más pequeño (fichas 3.18 y 3.19).

### 7.2 Qué problema sale y con qué números

Todos los problemas salen de las plantillas de `datos/problemas-tablon.json`. El motor decide la destreza y el escalón; estas reglas deciden el resto (supuesto).

1. **El escalón decide qué situaciones entran.** En «problema de un paso»: en el 1, juntar y quitar; en el 2, además, comparar e igualar; en el 3, además, grupos iguales. Cada plantilla dice desde qué escalón entra.
2. **El tamaño de los números va aparte.** Cada plantilla tiene tres tamaños para 3.º: pequeño, para que la cuenta no tape la comprensión; del curso; y el techo de 3.º. Para 4.º tiene un cuarto, el techo de 4.º (apartado 14.5). La primera vez que una situación le sale a un niño, le sale con números pequeños. El tamaño sube un punto por cada escalón que el niño lleva por encima de aquel en que entra la plantilla. Así, un problema de quitar le sale con números pequeños en el escalón 1, del curso en el 2 y altos en el 3; uno de comparar empieza con números pequeños en el escalón 2; y uno de grupos iguales, en el 3.
3. **Tres problemas distintos.** En un pedido de tres no se repite el tipo de situación ni, si se puede, la operación.
4. **Como mucho dos de los tres se dejan resolver con el atajo de la palabra clave.** El tercero no tiene palabra clave, o la tiene y falla.
5. **El dato que sobra sale al azar:** en una de cada cuatro apariciones de las plantillas que lo admiten, y nunca antes de que el niño haya resuelto bien dos problemas de ese tipo sin dato que sobra. Hay pedidos sin ninguno, con uno y con dos.
6. **El lenguaje que engaña** solo le llega a quien ya resuelve los directos de ese tipo. En la primera calle sale en «¿Qué operación es?»; como problema para calcular, espera a que el plan o el maestro abran la destreza «problema con el dato escondido» (apartado 11).
7. **En 3.º, el techo de las cuentas es el de 3.º** (el de 4.º está en el apartado 14.5). En una multiplicación, uno de los dos números no pasa de 10. En una división, el divisor es de una cifra, o es 10, o es 12 con un cociente que no pasa de 10 (una docena). Los problemas llevan solo euros enteros.
8. **Descartes.** Unos números se tiran y se vuelven a sacar si: no cumplen las condiciones de la plantilla; dos datos son iguales; la respuesta es uno de los datos; otra operación con esos datos da la misma respuesta (2 y 2 dan 4 juntándolos y por grupos); el dato que sobra, combinado con otro, da la respuesta; o la respuesta coincide con un número del cartel.
9. **El gemelo** de un problema es otra plantilla del mismo tipo, la misma operación y la misma clase de lenguaje; si no hay otra, la misma con números nuevos.
10. **Los pedidos de la fiesta** (desde la semana 10) usan las tres plantillas marcadas para la chocolatada (los vasos, los farolillos y las sillas) con los números de su tamaño alto.

### 7.3 El juego «¿Qué operación es?»

Es la destreza de la ficha 3.18 y la forma más rápida de trabajar lo que más cuesta de un problema: decidir.

**Cómo es.** El papel de un pedido a la izquierda y, en el centro, **cuatro tarjetas** con una cuenta escrita y sin resultado, siempre en el mismo orden: juntar (+), quitar (−), grupos iguales (×) y repartir (÷). En las de quitar y repartir, el número mayor va delante. El niño elige una (clic o teclas del 1 al 4) y confirma. No se calcula ni se teclea ningún número.

Cuando el problema lleva un dato que sobra, una de las cuatro tarjetas usa ese dato; cuando lleva lenguaje que engaña, la tarjeta de la palabra clave está siempre entre las cuatro. Son las dos que el juego reconoce como error.

**Dónde se juega.**

- **En los talleres de tarde,** como tanda de diez. Es la manera de entrenar problemas sin regalar la operación (concepto, apartado 5).
- **En un pedido del tablón:** el primero de los tres problemas puede venir «para decidir» en lugar de «para calcular», cuando esta destreza es una de las tres que el niño tiene en aprendizaje. Cuenta y paga como un problema más (supuesto; el concepto no dice cómo entra el juego en la jornada, y está en el apartado 11). Como mucho uno por pedido, y nunca en el pedido de un solo problema.
- **Después del timbre, en el piloto,** como una de las tres puertas que no dan nada (concepto, apartado 4.5).

**Qué plantillas usa.** Las 37 de un paso. No usa las tres de dos pasos, que no caben en una sola tarjeta.

### 7.4 El pedido corto, dibujado

Quien lee despacio tiene un pedido de un solo problema en el que **la situación está dibujada**. Cada plantilla trae su versión: de dos a cuatro piezas que el juego dibuja por programa, cada una con un icono, su número y una nota de pocas palabras. Entre todas las notas no pasan de doce palabras. La pregunta es la misma.

Hay seis piezas: un **grupo** con su número (una caja con «120»), algo que **entra**, algo que **sale**, un recipiente **repetido** (tres mesas iguales con «8» en cada una), un **cartel** con una frase corta y el **interrogante** sobre lo que se busca.

Por ejemplo, «Yoli tenía 120 cuadernos y ha vendido 45» se dibuja así: una pila de cuadernos con «120» y la nota «tenía»; una caja que sale por la puerta con «45» y la nota «vendidos»; y un interrogante con la nota «quedan».

La herramienta comprueba que el dibujo lleva todos los datos del problema, que marca lo que se busca y que nunca lleva la respuesta. Los iconos son 30 (dos de ellos, el libro y el microbús, para las plantillas de 4.º), todos de cosas de la calle (mollete, bandeja, caja, cuaderno, mesa…); los dibuja el programa y no están en el inventario de arte.

### 7.5 Las 45 plantillas

Son 45: 8 de cambio, 4 de combinación, 6 de comparación, 4 de igualación, 8 de grupos iguales, 2 de reparto, 5 de agrupamiento y 8 de dos pasos. Cinco de las de dos pasos se han escrito para 4.º (apartado 14.5); en 3.º no salen en la calle. Las tablas de este apartado las imprime la herramienta (`--tabla`); no están escritas a mano. Las columnas de las destrezas son las de la lista de 3.º; las de 4.º están en el apartado 14.5.

**Qué lleva cada plantilla.** El tipo de situación y qué se pregunta; la operación; si lleva lenguaje que engaña; la palabra clave que usaría de atajo quien no lee y si con ella acertaría; el dato que sobra, si lo admite, y dónde va; los huecos de los números con sus rangos en los tres tamaños de 3.º y en el de 4.º; las condiciones que tienen que cumplir; el enunciado y la pregunta; la unidad y las tres que se ofrecen; la comprobación por un segundo camino; el dibujo de barras correcto y el distractor; la versión dibujada; y desde qué escalón de cada destreza entra.

**Cómo leer la columna de la palabra clave.** «(acierta)» quiere decir que un niño que no leyera el problema y se guiara solo por esa palabra daría con la respuesta; «(falla)», que no. Las de lenguaje que engaña fallan siempre, que es lo que pide el concepto. Pero hay otras que también fallan sin ser de las difíciles: «¿cuántos molletes **más**…?» pide quitar, y «en **cada** bandeja caben 6» puede pedir repartir.

| N.º | Plantilla | Situación | Se pregunta | Operación | Palabra clave | ¿Engaña? | Dato que sobra | «¿Qué operación es?» | «Problema de un paso» |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `cuadernos-vendidos` | Cambio (CA2) | lo que hay al final | resta | «quedan» (acierta) | no | en el dibujo | escalón 1 | escalón 1 |
| 2 | `magdalenas-del-recreo` | Cambio (CA2) | lo que hay al final | resta | «quedan» (acierta) | no | en el dibujo | escalón 1 | escalón 1 |
| 3 | `molletes-del-horno` | Cambio (CA1) | lo que hay al final | suma | — | no | — | escalón 1 | escalón 1 |
| 4 | `cuentos-nuevos` | Cambio (CA1) | lo que hay al final | suma | «trae» (acierta) | no | en el dibujo | escalón 1 | escalón 1 |
| 5 | `folios-gastados` | Cambio (CA4) | lo que ha cambiado | resta | «gastado» (acierta) | no | — | escalón 1 | escalón 1 |
| 6 | `hucha-del-teatro` | Cambio (CA3) | lo que ha cambiado | resta | «ganado» (falla) | no | — | escalón 3 | escalón 2 |
| 7 | `lapices-del-camion` | Cambio (CA5) | lo que había al principio | resta | «recibe» (falla) | sí | — | escalón 3 | no (problema-con-el-dato-escondido) |
| 8 | `picos-al-abrir` | Cambio (CA6) | lo que había al principio | suma | «quedan» (falla) | sí | — | escalón 3 | no (problema-con-el-dato-escondido) |
| 9 | `desayuno-de-dos-cursos` | Combinación (CO1) | el total | suma | — | no | en el texto | escalón 1 | escalón 1 |
| 10 | `paquetes-del-camion` | Combinación (CO1) | el total | suma | — | no | en el texto | escalón 1 | escalón 1 |
| 11 | `plantas-del-huerto` | Combinación (CO2) | una parte | resta | — | no | en el dibujo | escalón 1 | escalón 1 |
| 12 | `rotuladores-en-total` | Combinación (CO2) | una parte | resta | «total» (falla) | sí | — | escalón 3 | no (problema-con-el-dato-escondido) |
| 13 | `molletes-de-hoy` | Comparación (CM3) | la cantidad que se compara | suma | «más» (acierta) | no | en el dibujo | escalón 2 | escalón 2 |
| 14 | `lapices-de-la-caja-pequena` | Comparación (CM4) | la cantidad que se compara | resta | «menos» (acierta) | no | — | escalón 2 | escalón 2 |
| 15 | `molletes-y-picos` | Comparación (CM1) | la diferencia | resta | «más» (falla) | no | en el texto | escalón 3 | escalón 2 |
| 16 | `folios-de-dos-aulas` | Comparación (CM2) | la diferencia | resta | «menos» (acierta) | no | — | escalón 2 | escalón 2 |
| 17 | `molletes-de-ayer` | Comparación (CM5) | la cantidad con la que se compara | resta | «más» (falla) | sí | — | escalón 3 | no (problema-con-el-dato-escondido) |
| 18 | `cuadernos-de-cuadros` | Comparación (CM6) | la cantidad con la que se compara | suma | «menos» (falla) | sí | — | escalón 3 | no (problema-con-el-dato-escondido) |
| 19 | `cuentos-para-igualar` | Igualación (IG1) | la diferencia | resta | «faltan» (acierta) | no | — | escalón 2 | escalón 2 |
| 20 | `lechugas-para-igualar` | Igualación (IG2) | la diferencia | resta | «quitar» (acierta) | no | — | escalón 2 | escalón 2 |
| 21 | `vasos-de-la-chocolatada` | Igualación (IG1) | la diferencia | resta | «falta» (acierta) | no | — | escalón 2 | escalón 2 |
| 22 | `cuentos-con-mas` | Igualación (IG3) | la otra cantidad | resta | «más» (falla) | sí | — | escalón 3 | no (problema-con-el-dato-escondido) |
| 23 | `mesas-del-desayuno` | Grupos iguales (IM1) | el total | multiplicación | «cada» (acierta) | no | en el dibujo | escalón 2 | escalón 3 |
| 24 | `bandejas-para-el-cole` | Grupos iguales (IM1) | el total | multiplicación | — | no | en el dibujo | escalón 2 | escalón 3 |
| 25 | `cajas-de-lapices` | Grupos iguales (IM1) | el total | multiplicación | — | no | en el texto | escalón 2 | escalón 3 |
| 26 | `filas-de-lechugas` | Grupos iguales (RE1) | el total | multiplicación | «cada» (acierta) | no | en el dibujo | escalón 2 | escalón 3 |
| 27 | `tiras-de-farolillos` | Grupos iguales (IM1) | el total | multiplicación | «cada» (acierta) | no | — | escalón 2 | escalón 3 |
| 28 | `paquetes-de-folios` | Grupos iguales (IM1) | el total | multiplicación | «cada» (acierta) | no | — | escalón 2 | escalón 3 |
| 29 | `azulejos-del-zocalo` | Grupos iguales (RE1) | el total | multiplicación | — | no | — | escalón 2 | escalón 3 |
| 30 | `precio-de-los-cuadernos` | Grupos iguales (IM1) | el total | multiplicación | — | no | — | escalón 2 | escalón 3 |
| 31 | `molletes-por-mesa` | Reparto (IM2) | lo que toca a cada grupo | división | «reparte» (acierta) | no | — | escalón 2 | no (problema-de-repartir-y-agrupar) |
| 32 | `plantones-por-bancal` | Reparto (IM2) | lo que toca a cada grupo | división | «cada» (falla) | no | — | escalón 3 | no (problema-de-repartir-y-agrupar) |
| 33 | `bolsas-de-molletes` | Agrupamiento (IM3) | cuántos grupos | división | «vender» (falla) | no | — | escalón 3 | no (problema-de-repartir-y-agrupar) |
| 34 | `filas-de-sillas` | Agrupamiento (IM3) | cuántos grupos | división | — | no | — | escalón 2 | no (problema-de-repartir-y-agrupar) |
| 35 | `cajas-para-todos` | Agrupamiento (IM3) | cuántos grupos | división | «falta» (falla) | no | — | escalón 3 | no (problema-de-repartir-y-agrupar) |
| 36 | `mesas-para-todos` | Agrupamiento (IM3) | cuántos grupos | división | «cada» (falla) | no | — | escalón 3 | no (problema-de-repartir-y-agrupar) |
| 37 | `bandejas-justas` | Agrupamiento (IM3) | cuántos grupos | división | «cada» (falla) | no | — | escalón 3 | no (problema-de-repartir-y-agrupar) |
| 38 | `cuadernos-en-cajas-y-sueltos` | Dos pasos (2OP-jerarquica) | el total | multiplicación y suma | «total» (falla) | no | — | no | no (problema-de-dos-pasos-guiado) |
| 39 | `mesas-de-dos-cursos` | Dos pasos (2OP-compartir-el-todo) | cuántos grupos | suma y división | «cada» (falla) | no | — | no | no (problema-de-dos-pasos-guiado) |
| 40 | `tizas-y-vuelta` | Dos pasos (2OP-jerarquica) | lo que hay al final | multiplicación y resta | «cada» (falla) | no | — | no | no (problema-de-dos-pasos-guiado) |
| 41 | `libros-prestados-y-devueltos` | Dos pasos (2OP-cambio-y-cambio) | lo que hay al final | resta y suma | — | no | — | no | no (problema-de-dos-pasos-guiado) |
| 42 | `hucha-de-la-excursion` | Dos pasos (2OP-cambio-y-cambio) | lo que hay al final | suma y resta | «quedan» (falla) | no | — | no | no (problema-de-dos-pasos-guiado) |
| 43 | `microbuses-de-la-excursion` | Dos pasos (2OP-compartir-el-todo) | cuántos grupos | suma y división | «falta» (falla) | no | — | no | no (problema-de-dos-pasos-guiado) |
| 44 | `bolsas-de-dos-hornadas` | Dos pasos (2OP-compartir-el-todo) | cuántos grupos | suma y división | — | no | — | no | no (problema-de-dos-pasos-guiado) |
| 45 | `folios-que-quedan` | Dos pasos (2OP-jerarquica) | lo que hay al final | multiplicación y resta | «quedan» (falla) | no | — | no | no (problema-de-dos-pasos-guiado) |

Un ejemplo de cada una, con números del tamaño pequeño. En el juego los números cambian cada vez; estos son los que saca la semilla de la herramienta.

| Plantilla | Ejemplo (escalón de tamaño 1) | Respuesta |
|---|---|---|
| `cuadernos-vendidos` | Yoli tenía 170 cuadernos y ha vendido 15. *¿Cuántos le quedan?* | 155 cuadernos |
| `magdalenas-del-recreo` | Rafa lleva 35 magdalenas al recreo del cole. Los niños se comen 10. *¿Cuántas magdalenas quedan?* | 25 magdalenas |
| `molletes-del-horno` | Rafa tenía 45 molletes en el mostrador. Saca 35 del horno para el recreo. *¿Cuántos molletes tiene ahora?* | 80 molletes |
| `cuentos-nuevos` | En la biblioteca del aula había 15 cuentos. Yoli trae 10 cuentos nuevos. *¿Cuántos cuentos hay ahora?* | 25 cuentos |
| `folios-gastados` | El lunes había 400 folios en la conserjería. El viernes Reme cuenta 100. *¿Cuántos folios se han gastado?* | 300 folios |
| `hucha-del-teatro` | La clase tenía 20 € en la hucha. Después del teatro tiene 80 €. *¿Cuántos euros ha ganado con el teatro?* | 60 euros |
| `lapices-del-camion` | Yoli recibe 20 lápices del camión. Ahora tiene 90 lápices en la tienda. *¿Cuántos lápices tenía antes?* | 70 lápices |
| `picos-al-abrir` | Rafa ha vendido 40 picos esta mañana. Le quedan 5 en la cesta. *¿Cuántos picos tenía al abrir?* | 45 picos |
| `desayuno-de-dos-cursos` | En el desayuno del cole hay 20 niños de tercero y 26 de cuarto. *¿Cuántos niños desayunan?* | 46 niños |
| `paquetes-del-camion` | El camión deja 15 paquetes de folios en la papelería y 10 en el colegio. *¿Cuántos paquetes ha dejado?* | 25 paquetes |
| `plantas-del-huerto` | En el huerto hay 60 plantas. 15 son lechugas y las demás, tomateras. *¿Cuántas tomateras hay?* | 45 tomateras |
| `rotuladores-en-total` | Entre el aula y la conserjería hay 45 rotuladores en total. En el aula hay 20. *¿Cuántos hay en la conserjería?* | 25 rotuladores |
| `molletes-de-hoy` | Rafa vendió ayer 25 molletes. Hoy ha vendido 50 más que ayer. *¿Cuántos ha vendido hoy?* | 75 molletes |
| `lapices-de-la-caja-pequena` | En la caja grande hay 35 lápices. En la pequeña hay 5 menos que en la grande. *¿Cuántos lápices hay en la caja pequeña?* | 30 lápices |
| `molletes-y-picos` | Rafa ha hecho 30 molletes y 20 picos. *¿Cuántos molletes más que picos ha hecho?* | 10 molletes |
| `folios-de-dos-aulas` | El aula de tercero ha gastado 80 folios y la de cuarto, 70. *¿Cuántos folios menos ha gastado la de cuarto?* | 10 folios |
| `molletes-de-ayer` | Hoy Rafa ha vendido 50 molletes, que son 5 más que ayer. *¿Cuántos vendió ayer?* | 45 molletes |
| `cuadernos-de-cuadros` | Yoli tiene 55 cuadernos de rayas. Son 20 menos que los de cuadros. *¿Cuántos cuadernos de cuadros tiene?* | 75 cuadernos |
| `cuentos-para-igualar` | En el aula de tercero hay 30 cuentos y en la de cuarto, 70. *¿Cuántos cuentos faltan en tercero para tener los mismos?* | 40 cuentos |
| `lechugas-para-igualar` | El bancal de tercero tiene 26 lechugas y el de cuarto, 18. *¿Cuántas lechugas hay que quitar en tercero para igualarlos?* | 8 lechugas |
| `vasos-de-la-chocolatada` | Para la chocolatada hacen falta 70 vasos. Yoli tiene 60 en el almacén. *¿Cuántos vasos faltan?* | 10 vasos |
| `cuentos-con-mas` | En el aula de cuarto hay 85 cuentos. Si la de tercero recibe 45 más, tendrá los mismos. *¿Cuántos cuentos hay en tercero?* | 40 cuentos |
| `mesas-del-desayuno` | Hay 6 mesas. En cada mesa desayunan 8 niños. *¿Cuántos niños desayunan?* | 48 niños |
| `bandejas-para-el-cole` | Rafa hornea 5 bandejas de 6 molletes para el cole. *¿Cuántos molletes hornea?* | 30 molletes |
| `cajas-de-lapices` | Yoli lleva al colegio 2 cajas de 5 lápices. *¿Cuántos lápices lleva?* | 10 lápices |
| `filas-de-lechugas` | El huerto tiene 5 filas de lechugas. En cada fila hay 4 lechugas. *¿Cuántas lechugas hay?* | 20 lechugas |
| `tiras-de-farolillos` | Reme cuelga 9 tiras de farolillos. Cada tira lleva 5 farolillos. *¿Cuántos farolillos cuelga?* | 45 farolillos |
| `paquetes-de-folios` | Reme guarda 5 paquetes de folios. Cada paquete tiene 10 folios. *¿Cuántos folios guarda?* | 50 folios |
| `azulejos-del-zocalo` | El zócalo del porche tiene 3 filas de 7 azulejos. *¿Cuántos azulejos tiene el zócalo?* | 21 azulejos |
| `precio-de-los-cuadernos` | Un cuaderno cuesta 2 €. El cole compra 6 cuadernos. *¿Cuántos euros paga?* | 12 euros |
| `molletes-por-mesa` | Rafa reparte 20 molletes a partes iguales entre 2 mesas. *¿Cuántos molletes van a cada mesa?* | 10 molletes |
| `plantones-por-bancal` | Hay 15 plantones para 3 bancales. Todos los bancales llevan el mismo número de plantones. *¿Cuántos plantones van en cada bancal?* | 5 plantones |
| `bolsas-de-molletes` | Rafa tiene 21 molletes. Los mete en bolsas de 6. *¿Cuántas bolsas llenas puede vender? ¿Cuántos molletes sobran?* | 3 bolsas y sobran 3 molletes |
| `filas-de-sillas` | Hay 23 sillas para la plaza. Reme las pone en filas de 4. *¿Cuántas filas completas salen? ¿Cuántas sillas sobran?* | 5 filas y sobran 3 sillas |
| `cajas-para-todos` | En tercero hay 23 alumnos. Los lápices vienen en cajas de 6. *¿Cuántas cajas hacen falta para que todos tengan lápiz?* | 4 cajas |
| `mesas-para-todos` | Al desayuno van 22 niños. En cada mesa caben 6. *¿Cuántas mesas hacen falta para que todos se sienten?* | 4 mesas |
| `bandejas-justas` | El cole pide 36 molletes. En cada bandeja caben 4. *¿Cuántas bandejas llena Rafa?* | 9 bandejas |
| `cuadernos-en-cajas-y-sueltos` | Yoli lleva al cole 3 cajas de 10 cuadernos. También lleva 7 cuadernos sueltos. *¿Cuántos cuadernos lleva en total?* | 37 cuadernos |
| `mesas-de-dos-cursos` | Desayunan 16 niños de tercero y 17 de cuarto. En cada mesa caben 10. *¿Cuántas mesas hacen falta para que todos se sienten?* | 4 mesas |
| `tizas-y-vuelta` | Reme compra 2 cajas de tizas a 3 € cada una. Paga con 10 €. *¿Cuántos euros le devuelven?* | 4 euros |
| `libros-prestados-y-devueltos` | El lunes había 35 libros en la biblioteca del cole. Se prestan 20 y se devuelven 10. *¿Cuántos libros hay ahora?* | 25 libros |
| `hucha-de-la-excursion` | La clase tenía 20 € en la hucha. Gana 25 € con la obra de teatro y paga 10 € del autobús. *¿Cuántos euros le quedan?* | 35 euros |
| `microbuses-de-la-excursion` | Van de excursión 23 alumnos y 2 maestras. Los microbuses tienen 8 plazas. *¿Cuántos microbuses hacen falta para que vayan todos?* | 4 microbuses |
| `bolsas-de-dos-hornadas` | Rafa hornea 23 molletes por la mañana y 67 por la tarde. Los mete todos en bolsas de 10. *¿Cuántas bolsas llena?* | 9 bolsas |
| `folios-que-quedan` | Yoli prepara 4 paquetes de 10 folios para el cole. Antes tenía 60 folios en la tienda. *¿Cuántos folios le quedan?* | 20 folios |

**Lo que dice la herramienta de estas 45** (comprobado; apartado 9):

- En 3.º, 37 pueden salir con la primera calle: las 37 en «¿Qué operación es?» y 24 de ellas, además, como problema para calcular. Las que no se calculan en 3.º están escritas y comprobadas, y esperan a su destreza: seis a «problema con el dato escondido», siete a «problema de repartir y de hacer grupos» y ocho a «problema de dos pasos, con pregunta intermedia». **En 4.º salen las 45 y todas se calculan** en alguna destreza de su lista (apartado 14.5).
- El enunciado más largo tiene 24 palabras y ninguno pasa de tres frases contando la pregunta.
- **El atajo de la palabra clave** acierta siempre en 14 de las 24 plantillas de «problema de un paso», falla siempre en 2 y no encuentra palabra en 8. Por escalones: no se dejan resolver con el atajo 4 de las 8 del escalón 1, 6 de las 16 disponibles en el 2 y 10 de las 24 del 3. En «¿Qué operación es?», de 37: acierta en 15, falla en 13 y no encuentra palabra en 9.
- En las seis de lenguaje que engaña, el atajo no acierta en ninguno de los 3 600 casos fabricados, ni con la palabra principal ni con ninguna otra palabra clave fuerte del texto.
- Trece plantillas no tienen gemela de otro escenario: su revancha es la misma plantilla con otros números.
- Los once problemas que ya estaban escritos en el concepto, en el mapa y en los textos de la calle (el pedido de Vera, los vasos de la chocolatada, las sillas de la plaza…) salen de su plantilla con esos mismos números, y también los tres ejemplos del mapa para «problema de dos pasos» en 4.º: catorce en total.

**Los dibujos de barras.** Hay tres, y cada plantilla dice cuál es el suyo y qué va en cada sitio:

| Dibujo | Cómo es | Para qué situaciones |
|---|---|---|
| Parte y todo | Una barra entera encima y, debajo, la misma barra partida en trozos | Cambio y combinación |
| Comparación | Dos barras que empiezan a la misma altura; el trozo que sobresale es la diferencia | Comparación e igualación |
| Grupos iguales | Una barra hecha de trozos iguales, con el número de trozos y lo que vale cada uno | Grupos iguales, reparto y agrupamiento |

Un ejemplo completo, con la plantilla `molletes-de-ayer` («Hoy Rafa ha vendido 85 molletes, que son 30 más que ayer. ¿Cuántos vendió ayer?»):

- **Dibujo correcto:** comparación. La barra larga es «hoy» y vale 85; la corta es «ayer» y lleva el interrogante; el trozo que sobresale es «de más» y vale 30. Resolviéndolo sale 85 − 30 = 55.
- **Distractor:** la misma comparación con los papeles cambiados: la barra larga es «ayer», con el interrogante, y la corta es «hoy», con 85. Es el dibujo de quien lee «más» y junta: 85 + 30 = 115.

### 7.6 El pedido abierto

El concepto lo da desde la primera calle: «un pedido abierto por jornada para quien tiene plata en las destrezas base». En el mapa es la destreza `pedido-abierto`, de práctica y fuera de las 24. Aquí queda así (supuesto):

- **A quién le sale.** A quien tiene plata en «problema de un paso» y en la destreza de cálculo que pide ese pedido. Uno por jornada como mucho.
- **Cómo se ve.** Es un papel más del tablón, con una marca: «Vale más de una respuesta.»
- **Cómo se responde.** Con las formas de siempre. El niño propone una solución y el programa mira si cumple las condiciones; no hay una única respuesta guardada.
- **Si no cumple,** se ve por qué en el dibujo (la cesta se pasa de precio, sobra una silla) y se puede cambiar. Cuenta como corregido.
- **Después de acertar** sale un botón, «¿Hay otra manera?». No paga nada; se apunta, porque es justo lo que el maestro quiere saber de un problema abierto.
- **Qué paga.** El documento 01 no lo recoge. Aquí cuenta y paga como un pedido de un solo problema (apartado 11).

Hay tres escritos en el archivo de datos. La herramienta cuenta todas las soluciones de cada uno:

| Pedido abierto | Qué pide | Cómo se responde | Ejemplo | Soluciones (comprobado) |
|---|---|---|---|---|
| `la-merienda` | «Prepara la merienda de la clase. Gasta entre 45 € y 50 €.» Hay bandejas de molletes a 6 €, cajas de magdalenas a 5 € y bolsas de picos a 3 € | Clics que llenan la cesta y una casilla con lo que cuesta todo | 5 bandejas y 3 cajas: 30 + 15 = 45 € | De 42 a 126 según el tamaño de los números; 91 en este |
| `mesas-iguales` | «Al desayuno van 24 niños. Siéntalos en mesas iguales, sin que sobre sitio.» De 2 a 12 mesas y de 2 a 10 niños en cada una | Dos casillas: mesas y niños por mesa | 4 mesas de 6, o 3 mesas de 8 | De 3 a 5; para 24 niños, 5 |
| `bancal-a-medida` | «Planta un bancal de filas iguales. Tiene que haber entre 20 y 24 lechugas.» De 2 a 8 filas y de 2 a 10 lechugas en cada una | Clics en «el de los bancales» y el total | 4 filas de 5, o 3 filas de 8 | De 3 a 9; para este, 9 |

---

## 8. Los «¿cuela?» de Tachón

Los ocho papeles de Tachón y las cuatro líneas de su contrato están escritos, con su texto literal y su cuenta, en el documento 05 (apartado 7) y en `datos/textos-calle-1.json`. Aquí se dice cómo es la actividad por dentro y qué pide cada papel a las destrezas de la calle.

### 8.1 Un papel, paso a paso

1. **Llega y lo abre el niño.** Un sobre gris en el buzón, un cartel en la plaza o un tique en la mano de Rafa. Uno por jornada como mucho.
2. **Se lee.** El papel ocupa el centro. Si Reme tiene un dato que hace falta (la tasación, las medidas del solar), lo dice a la izquierda.
3. **«¿Cuela?»** Dos botones: «Sí, cuela» y «No cuela». Solos no valen nada.
4. **El número.** Una casilla (o dos, si la respuesta lleva euros y céntimos u horas y minutos) con la pregunta que toca: cuánto falta, cuánto es de verdad, cuántos son. **También se pide cuando el papel es verdadero.**
5. **La calculadora de Reme** está a un clic en los papeles que tienen una cuenta larga. Hace las cuatro operaciones con números hasta 9 999 y sin decimales; en las divisiones da el cociente y lo que sobra. Usarla aquí no es pedir ayuda: es la herramienta de la tarea, y el juego apunta si se usa (es la evidencia del criterio 4.2).
6. **Lo que pasa.** Si se le pilla, el papel tachado va al álbum. Si cuela, el cartel de «Próximamente: aparcamiento» se queda en el solar hasta la jornada siguiente. Si acierta que no cuela pero falla el número, se corrige como cualquier cuenta y el papel va al álbum igual. Nada se pierde.
7. **Qué cuenta.** Para la destreza `cuela-cuentas`, que es de práctica y no lleva medalla. No se apunta además en la destreza de la cuenta que hay dentro, para no contar dos veces una respuesta (supuesto). Paga como una cuenta de gestión.

### 8.2 Qué pide cada papel a las destrezas de la calle

Las cuentas son las del documento 05; aquí se han vuelto a calcular.

| Papel | La cuenta que lo desmonta | Destreza de la calle que la cubre | ¿Está entre las 24? |
|---|---|---|---|
| 1 · La oferta | 9 × 100 = 900; de 900 a 1 000 faltan 100 | «¿Cuela?», escalón 3 | Sí |
| 2 · El papeleo | 900 − 265 = 635; la prueba: 735 + 265 = 1 000, que no son 900 | «¿Cuela?», escalón 2, y resta con llevadas, escalón 3 | Sí |
| 3 · La valla | 12 + 8 + 12 + 8 = 40 m | El borde en la cuadrícula, escalón 2 | Sí |
| 4 · El tique | En céntimos, 120 + 150 + 80 = 350: son 3 € 50 cts | Sumar precios cuando los céntimos pasan de un euro | **No** |
| 5 · El pago (verdadero) | 5 × 10 = 50 cts | Tabla del 10 y juntar una cantidad con monedas | Sí |
| 6 · El cartel | 4 × 5 = 20, 3 × 5 = 15 y 6 × 1 = 6 | Leer un pictograma con clave | **No:** los pictogramas se entregan con el capítulo 2 |
| 7 · El aviso de obras | De las 10:00 a las 12:30 van 150 minutos; dos horas son 120 | Una duración de más de una hora | **No:** la ficha 3.21 llega a 50 minutos |
| 8 · El regalo | 6 × 8 = 48, no 84 | Tabla del 6 | Sí |
| Contrato, línea 1 (verdadera) | 12 + 8 + 12 + 8 = 40 m | El borde en la cuadrícula | Sí |
| Contrato, línea 2 | 250 + 250 + 250 = 750, no 1 000 | Suma con llevadas, escalón 3 | Sí |
| Contrato, línea 3 | 205 es menor que 250; 250 − 205 = 45 | Comparar números de tres cifras y sumar y restar de cabeza | Sí, por debajo de su escalón |
| Contrato, línea 4 | Febrero no tiene 30 días | El calendario | **No** |

Cuatro de las doce cuentas piden algo que ninguna de las 24 destrezas entrena. No es grave, porque un papel de Tachón no da medalla y Reme tiene una pista para cada uno, pero conviene saberlo: en esos cuatro, lo normal será que el niño acierte con la pista. Está en el apartado 11.

### 8.3 Los papeles que fabrica el generador

Los papeles de Tachón son ocho y están contados por jornadas. Para el resto del tiempo (antes de la jornada 3, con la calle ya terminada, o si Pablo decide quitar a Tachón) están los de la ficha 3.20, que los traen los vecinos:

| Escalón | Quién lo trae | Qué papel |
|---|---|---|
| 1 | Rafa o Yoli | Un tique sumado con prisa |
| 2 | Don Fermín | Una resta de su libreta, con la prueba a medio hacer |
| 3 | Un comprador de fuera (o Tachón) | Una oferta en cajas de 100 frente a una tasación |

Uno de cada cuatro es verdadero. En el capítulo, Tachón dice la verdad en dos de sus doce cuentas.

---

## 9. Qué se ha comprobado y cómo

**Con la herramienta `comprobar-problemas.js`** (ejecutada en esta sesión; se puede repetir):

```
node apps/matemopolis/herramientas/comprobar-problemas.js
node apps/matemopolis/herramientas/comprobar-problemas.js --muestra
node apps/matemopolis/herramientas/comprobar-problemas.js --tabla
node apps/matemopolis/herramientas/comprobar-problemas.js --fichas
node apps/matemopolis/herramientas/comprobar-problemas.js --autoprueba
```

| Qué comprueba | Resultado de hoy |
|---|---|
| Estructura de las 45 plantillas; que las destrezas que citan existen en el mapa, y las de 4.º, en su lista de 4.º | Sin errores |
| 200 casos por plantilla, por tamaño de número (los tres de 3.º y el de 4.º) y por variante (con el dato que sobra en el texto y sin él), con semilla | 39 200 casos, 9 800 de ellos en el tamaño de 4.º; 14 012 descartados y vueltos a sacar por las reglas del apartado 7.2 |
| La respuesta es entera y positiva; ningún dato ni resultado pasa de 9 999; no hay decimales | En todos. La respuesta mayor es 4 500 en los tamaños de 3.º y 9 756 en el de 4.º |
| Segundo camino: la comprobación de la plantilla y el dibujo de barras correcto dan la misma respuesta | En todos |
| El dibujo distractor da otro número | En todos |
| Ninguna otra operación con los mismos datos, ni el dato que sobra con otro, da la respuesta | En todos |
| Repartos sin doble lectura: los «exactos» lo son siempre y dicen «a partes iguales» o «el mismo número» («lo mismo» a secas no vale, porque se lee también «la misma planta»); los de dos casillas tienen siempre resto y preguntan «llenas» y «sobran»; los de «hacen falta» llevan la pregunta completa | En los 7 repartos y en el de dos pasos |
| Tres frases y 30 palabras como mucho, con la pregunta aparte y de 12 palabras como mucho | El más largo, 24 palabras |
| Nadie anuncia la operación; no hay signos | Sin errores |
| Ninguna cuenta pasa del techo de su curso: en los tamaños de 3.º no se multiplica por dos cifras ni se divide entre dos cifras (salvo entre 10, y entre 12 cuando el cociente no pasa de 10); en el de 4.º, el techo del apartado 14.5 | En todos |
| En 4.º, cada escalón de cada destreza de problemas de la lista tiene plantillas; en las propias de 4.º, al menos un tercio no se deja resolver con el atajo | En las seis destrezas |
| La palabra clave que declara cada plantilla es la que encuentra la herramienta, y acierta o falla como dice | En las 45 |
| En las seis de lenguaje que engaña, ninguna palabra clave lleva a la respuesta | En sus 3 600 casos |
| En cada escalón de «problema de un paso», al menos un tercio de las plantillas no se deja resolver con el atajo | 4 de 8, 6 de 16 y 10 de 24 |
| La unidad correcta está entre las tres; el pedido corto dibuja todos los datos, marca lo que se busca y no pasa de 12 palabras | En las 45 |
| Los problemas ya escritos en otros documentos salen de su plantilla | Los catorce |
| Los tres pedidos abiertos tienen siempre tres soluciones o más | De 3 a 126 |
| Con otra semilla y 500 casos por plantilla | También sin errores |
| **Autoprueba:** las plantillas estropeadas a propósito de 43 maneras (nueve de ellas, de la parte de 4.º) | Detectadas las 43 |

**Con un segundo programa, de usar y tirar** (en Python; no está en el repositorio). Se pasó dos veces: al escribir el documento y, otra vez y escrito de nuevo desde cero, en la revisión del 29-11-2026, leyendo cada regla tal como está escrita en su ficha.

- Se han recorrido **todas** las cuentas posibles de los escalones de las fichas 3.1, 3.2, 3.3, 3.5, 3.7, 3.8, 3.10, 3.12, 3.13, 3.14, 3.15, 3.16, 3.17, 3.21, 3.22 y 3.23; de los escalones 1 y 2 de la 3.4; del escalón 1 y del 2 de la 3.9; del escalón 2 de la 3.11 y del 3 de la 3.24. De ahí salen los números de «cuentas posibles».
- **Lo que cambió la revisión.** El segundo recuento no coincidió con el primero en nueve fichas. En seis era la regla la que no estaba escrita entera, y se ha completado sin cambiar el número (el primer número de la ficha 3.7 no pasa de 89; el bancal de la 3.22 es más largo que ancho y nunca basta un rollo; el primer número del escalón 2 de la 3.23 va de 25 a 150; las barras de la 3.24 llevan valores distintos; la 3.5 dice ya de dónde salen sus 486; la 3.17 aclara que se evitan los mismos céntimos). En los demás se ha corregido el número: la resta con llevadas (103 680 y 41 472 cuentas en los escalones 1 y 3, en lugar de 100 480 y 40 952), «¿me llega?» (4 395, con lo que tiene de 5 en 5), la vuelta (56 y 190) y las duraciones (175 y 155). En el escalón 3 de la 3.23 los rangos no estaban escritos: se han escrito y contado (27 576 y 540), y el ejemplo del mapa se ha cambiado aquí porque su propia regla lo descartaba (aviso al final de esa ficha).
- En todas, ninguno de los dos errores de la ficha da la respuesta correcta (salvo en 2 × 2, donde juntar y multiplicar no se distinguen), y los dos errores no dan el mismo número, salvo en los cinco casos de tablas, el dibujo de 4 filas de 2 y los cuatro bancales de 2 de ancho que las fichas señalan.
- Sin la regla de descarte de la ficha 3.10, los dos errores de la resta chocarían en 12 960, 1 872 y 2 268 cuentas de sus tres escalones; con ella, en ninguna.
- El menor número de monedas calculado «cogiendo siempre la mayor» coincide con el calculado probando todas las combinaciones, de 5 cts a 9 € 95 cts.
- Cada paso de cada ejemplo resuelto de las 24 fichas (los tradicionales y los ABN) se ha recalculado.

**Con un tercer programa,** todas las igualdades escritas en este documento («a + b = c») se han vuelto a calcular: 93 en la revisión, todas bien salvo las que están mal a propósito (el tique de 35 + 20 + 15 = 80 que no cuela).

La herramienta deja además seis **notas**, que no son errores: dos plantillas con pocos números distintos en algún tamaño (`paquetes-de-folios` y `tizas-y-vuelta`), una de «hacen falta» en la que nunca sale justo (`microbuses-de-la-excursion`, explicado en el apartado 14.5) y las trece que no tienen gemela de otro escenario.

Las comprobaciones de la parte de 4.º (la lista de 30, las fichas nuevas y el tablón) están en el apartado 14.6.

**Lo que no está comprobado,** y sigue siendo trabajo de personas:

- Que las pistas se entiendan, que los errores elegidos sean los que de verdad comete un grupo de 3.º y que los escalones estén bien graduados. Solo se sabrá con alumnado.
- Los formatos ABN de los ejemplos.
- Las reglas de las fichas que no se han recorrido (3.6, 3.18 a 3.20, los escalones 1 y 3 de la 3.11, los escalones 1 y 2 de la 3.24, el escalón 3 de la 3.4 y el escalón 3 de la 3.9). Están escritas; no contadas.
- El recuento de las fichas sigue fuera del repositorio. Cuando existan los generadores, cada uno tiene que traer el suyo como prueba automática (apartado 13).
- Que los generadores, cuando se programen, hagan lo que dice este documento. Las comprobaciones del segundo programa tienen que pasar a ser pruebas automáticas de cada generador.
- Todo lo que se dice de pantallas. No hay ninguna programada.

---

## 10. Decisiones tomadas al detallar (supuesto, para revisar)

1. **Los errores se reconocen con una fórmula y las reglas de números evitan los choques.** Cuesta algunos números (el 11 % de las restas del primer escalón) y a cambio cada pista dice una sola cosa.
2. **Las pistas hablan de material** (tiras, sueltos, filas, saltos), nunca de un método de cálculo ni de la operación.
3. **El material de la ronda son azulejos:** los bloques de base diez con la piel de la obra.
4. **Desde la plata hay clics, pero no se puede contar:** saco cerrado, paño y lona. Así se cumplen a la vez «el oficio se hace con clics» y «la medalla no se gana contando de uno en uno».
5. **En los relojes de duraciones, el reloj empieza en las 12,** no en la hora de salida.
6. **El escalón de un problema decide la situación y el tamaño de los números va aparte.** Es lo que pide el documento de didáctica: separar la dificultad de entender de la de calcular.
7. **Dos datos por plantilla en lugar de uno:** «lenguaje que engaña» (lo que dice la didáctica) y «el atajo de la palabra clave acierta o falla» (lo que mide la herramienta). No coinciden: siete plantillas directas también hacen fallar al atajo.
8. **En los problemas del tablón, solo euros enteros.** Los céntimos se quedan en los mostradores, donde hay monedas para verlos.
9. **En los enunciados no hay nombres de niños.** Salen Rafa, Yoli, Reme, «tercero» y «cuarto».
10. **40 plantillas y no 24,** para que las de la primera calle que se calculan sean 24 por sí solas y para dejar escritas las de repartir y las de dos pasos (con las cinco de 4.º, 45).
11. **La casilla admite cuatro cifras.** Por eso el error de escribir la suma de cada columna solo se reconoce con una llevada.
12. **Cada botón de gestión, una vez por compra,** y solo con cuentas que el niño ya tiene abiertas.
13. **En 4.º hay un cuarto tamaño de números, el e4,** y las destrezas propias de 4.º usan e1, e3 y e4; las previas de 3.º, los de 3.º. Así un problema nuevo sigue empezando con números pequeños.
14. **El techo de 4.º en las divisiones deja dividir entre una decena completa** cuando el cociente no pasa de 9 (los microbuses de 20 plazas del concepto), porque se saca con la tabla; dividir entre dos cifras de verdad queda para la ampliación.
15. **Cinco plantillas nuevas de dos pasos,** para que el problema de dos pasos de 4.º tenga plantillas en sus tres escalones; en doce plantillas que hablan de un aula, de un curso o de lo que vende o hornea la panadería en un día, el tamaño de 4.º no pasa del de 3.º, y en otras dos se ha cambiado para que los números sean creíbles.
16. **«Cuarto y mitad» son 750 g** (decisión 15 de Pablo, lectura provisional): solo en la calle 2, siempre dicho en gramos y nunca como suma de fracciones. En la primera calle no sale, y la herramienta del mapa no deja escribirlo mientras Pablo no lo confirme.
17. **En las 16 fichas nuevas de 4.º solo se escribe el ejemplo tradicional;** el ABN se escribirá cuando exista la opción del montaje.

---

## 11. Lo que no encajaba del concepto y la salida que se ha tomado

En cada punto se ha tomado la salida más conservadora y se ha seguido. Ninguno se ha arreglado en silencio.

1. **El lenguaje que engaña está en la primera calle y, a la vez, es de 4.º.** La regla 7 del apartado 4.1 del concepto y el escalón 3 de «¿Qué operación es?» lo ponen en la calle. Pero la destreza con la que se calculan esos problemas, «problema con el dato escondido», está en el mapa en el segundo trimestre de 4.º (desde el 29-11-2026 se entrega con el capítulo 1, porque es de la lista de 4.º). *Salida:* en 3.º, las seis plantillas que engañan salen solo para decidir la operación; como problema para calcular esperan a que el plan o el maestro abran esa destreza. En 4.º se calculan (apartado 14.3.7).
2. **Los problemas escritos de repartir no tienen destreza en la calle.** El plan pone «problemas de multiplicar y dividir» en el segundo trimestre de 3.º, que es el trimestre por defecto de la calle, pero «problema de repartir y de hacer grupos» no está entre las 24 de 3.º (se entrega con el capítulo 1 solo porque es previa en la lista de 4.º). Lo mismo pasa con los de dos pasos. Y uno de los tres pedidos grandes de la chocolatada que ya están escritos en el documento 05 (las sillas de la plaza, en filas de 6) es justo de esos. *Salida:* quedan escritas y comprobadas siete plantillas de repartir y ocho de dos pasos; en la calle de 3.º, las de repartir solo sirven para decidir la operación. En 4.º se calculan todas (apartado 14.5).
3. **«¿Qué operación es?» no tiene sitio en la jornada.** El concepto lo llama «juego» y lo cita en los talleres y tras el timbre; el mapa dice que entra por los pedidos; el documento 01 solo sabe pagar problemas. *Salida:* el primer problema de un pedido puede venir «para decidir» y paga como un problema. El riesgo es que decidir es más rápido que calcular y paga lo mismo.
4. **«Nadie puede adivinar la trampa», pero el atajo de la palabra clave acierta en 14 de las 24 plantillas que se calculan.** Es lo propio de los problemas directos: por definición, en ellos la palabra y la operación van juntas. *Salida:* ocho plantillas sin ninguna palabra clave, dos directas en las que la palabra falla, y la regla de que en un pedido de tres, como mucho dos se dejen resolver con el atajo. La herramienta vigila que haya plantillas bastantes en cada escalón. El lenguaje que engaña de verdad no llega a los pedidos de la calle (punto 1).
5. **Los tres presupuestos no pueden ser los del ejemplo.** El concepto pone «ordenar 2 350, 2 305 y 2 000» y «se paga el que se elige». En la economía, la obra más cara de la calle cuesta 300 ladrillos y acertar ahorra 10, siempre. *Salida:* tres presupuestos de tres cifras (el precio, el precio menos 10 y uno más caro) y 10 ladrillos menos si los ordena bien. Así el botón practica comparar números de tres cifras, que es de 1.er ciclo, y no la destreza de la calle en su escalón.
6. **La hornada «cambia lo que rinde un turno», pero fallar no puede quitar nada.** El concepto dice las dos cosas y la economía no trae ninguna cifra para la hornada. *Salida:* la hornada se ve (el vecino sin pan, lo que sobra al comedor) y paga las dos chispas de cualquier cuenta de gestión; la caja del turno no cambia.
7. **La mitad de los botones de gestión del catálogo no pasan la prueba del propio concepto.** El concepto dice que cada botón «tiene que pasar» la pregunta «si el niño responde otra cosa, ¿pasa algo distinto en el barrio?» (apartado 4.3) y, a la vez, su catálogo de acciones (apartado 4.2) pone como botón cosas en las que la respuesta solo cambia las chispas o un cartel: lo que falta para un solar, «¿me llega para las dos?», el timbre de la obra y el reparto de chispas; y en la votación de la plaza no cambia nada. *Salida:* manda la prueba, porque el concepto la escribe como obligación. Tres botones se han cambiado para que lo que responde el niño sea lo que se hace («¿me llega para las dos?», el timbre de la obra y el reparto de chispas) y dos dejan de ser botón: lo que falta para un solar, porque la pantalla ya lo enseña, y la votación, que sigue en la jornada 7 sin pregunta. Sus destrezas siguen en la calle (la ronda, el Aula y la hornada). Es lo que el concepto manda hacer con lo que se siente ejercicio disfrazado; aquí se hace antes del piloto. El guion de la jornada 7 (documento 05) tiene que quitar el botón del recuento (pregunta 14).
8. **El Huerto y la Conserjería tienen una sola destreza de turno cada uno.** En el mapa, en el Huerto solo entra por turno «filas por columnas» y en la Conserjería, el reloj (más su escalón de 1.er ciclo). Un turno de cinco clientes sale muy repetido, y el concepto quiere que cada lugar tenga su juego y que el motor reparta tres destrezas. *Salida:* el turno se rellena con las variantes de esa destreza y con repasos cómodos. Lo natural sería dejar que vallar y el timbre de la obra entraran también como encargos del turno; no se ha hecho porque es cambiar el mapa.
9. **«Dos de cada cinco clientes se atienden con clics» frente a «desde la plata, el dibujo no deja contar».** Si las bandejas se llenan con clics hasta vaciar el montón, la respuesta se cuenta sola. *Salida:* el saco cerrado, el paño y la lona (apartado 4).
10. **El pedido abierto no tiene paga.** El concepto lo da con la primera calle, el mapa lo deja fuera de las 24 y la economía no lo nombra. *Salida:* paga como un pedido de un solo problema.
11. **Cuatro de las doce cuentas de Tachón piden algo que ninguna de las 24 destrezas entrena** (un tique cuyos céntimos pasan de un euro, un pictograma con clave, una duración de más de una hora y el calendario). No es un fallo del guion: son matemáticas del ciclo. Pero la lista de 24 del apartado 12.2 del concepto no las cubre. *Salida:* se quedan como están, con la pista de Reme, y solo cuentan para «¿cuela?».

12. **El ejemplo de la acción 29 del concepto no pasa las reglas de los problemas.** «47 alumnos y 3 maestras; microbuses de 20 plazas» da 3 microbuses, que es uno de los datos, y quien se olvida de las maestras también responde 3. *Salida:* el ejemplo del mapa para «problema de dos pasos» usa 56 alumnos y 5 maestras (hacen falta 4); la plantilla descarta los números con los que olvidarse de una parte da lo mismo.
13. **En 4.º, el Huerto no tiene ninguna destreza propia.** Plantar por filas y vallar son previas de 3.º, y ninguna de las 20 destrezas de 4.º que cuentan sale allí. En un grupo de 4.º, sus turnos serán repaso a nivel cómodo. *Salida:* se deja así, porque meter una destreza de 4.º en el Huerto es cambiar el mapa. Lo natural sería que multiplicar por una cifra entrara también en el Huerto con su juego de clics: se plantan las filas de un bancal grande con un clic cada una («8 filas de 24 lechugas», con el cartel de cada fila) y se teclea el total. Es una línea en el mapa (pregunta 11). Multiplicar por dos cifras no, por lo que dice el punto 15.
15. **En 4.º, la Panadería y la Papelería se quedaban en «teclear con decorado».** El concepto pide que al menos dos de cada cinco clientes se atiendan con clics (apartado 4.1) y descarta las cuentas sueltas de cuaderno en una tienda (el «503 − 248» de la panadería, apartado 14). Pero de las principales de 4.º que el mapa pone en esos dos lugares, todas menos la vuelta y el camión se responden tecleando, y «34 paquetes de 126 pegatinas» es una cuenta de cuaderno de dos o tres minutos delante de un cliente. Además, nadie vigilaba la regla de los dos de cada cinco. *Salida:* las sumas y restas de cuatro cifras y multiplicar por dos cifras no van a los mostradores: salen en el Aula, que no finge ser una tienda, y dentro de los pedidos del tablón de 4.º. Multiplicar por una cifra y por 10, 100 y 1 000 se queda en la Papelería, pero con clics: se responde cargando el camión (apartado 14.2). Y la regla de los dos de cada cinco queda escrita como obligación del motor al montar cada turno (apartado 4), con su prueba. Pide dos cambios en el mapa y uno en el motor, que son de otras secciones (documentos 02 y 04).
14. **En 4.º, casi todos los botones de gestión traen destrezas de 3.º** («¿me llega?», la valla, las lechugas, las sillas, la hornada y el reparto de chispas), que en 4.º son previas y no cuentan para la nota. Los precios y las duraciones de la partida son pequeños y no cambian con el curso. *Salida:* se dejan como están; en 4.º son un repaso cómodo y siguen cambiando cosas en el barrio.

Dos avisos menores, que no son contradicciones:

- **Nora y don Fermín traen a un mostrador cuentas que piden cuaderno** (la resta con llevadas). El concepto dice que las cuentas largas se hacen en el cuaderno y en pantalla solo se escribe el resultado, así que cabe; pero el turno se alarga y el documento 05 ya avisó de que hay que añadir la Panadería y la Papelería a esas dos destrezas en el mapa.
- **La ronda de obra no tiene revancha** (documento 01) y el concepto no dice qué hacer con el gemelo del segundo fallo cuando la ronda tiene cinco cuentas justas. Aquí se guarda para la ronda siguiente.

---

## 12. Preguntas para Pablo

Por orden de importancia. La opción recomendada va en negrita; si no hay respuesta, se sigue con ella.

| N.º | Pregunta | Opciones |
|---|---|---|
| 1 | ¿Son estos los errores que ves en tu clase? Cada ficha del apartado 3 trae dos, con su pista. | **Leer las tablas de errores de las 24 fichas (media hora) y tachar los que no veas o añadir el que falte.** Es lo que más mejora este documento |
| 2 | Los problemas en los que la palabra engaña («30 más que ayer» y hay que quitar), ¿se calculan ya en la primera calle? | **A) No: en la calle solo se decide la operación; calcularlos queda para cuando se abra «el dato escondido».** B) Sí, para quien tenga plata en «problema de un paso»: las seis plantillas ya están |
| 3 | ¿Y los problemas escritos de repartir, en 3.º? | **A) Cuando el plan o tú abráis la destreza, como dice el mapa (en 4.º ya se calculan).** B) Ya en la calle: las siete plantillas están hechas y habría que adelantar una destreza con medalla |
| 4 | «¿Qué operación es?» dentro de un pedido, ¿te vale? | **A) Sí: el primer problema puede ser «para decidir» y paga igual.** B) Solo en los talleres de tarde |
| 5 | La hornada de hoy, ¿cambia lo que cobra el turno? | **A) No: se ve lo que pasa y nada más.** B) Sí, un poco: 5 ladrillos más si es justa |
| 6 | El botón de los tres presupuestos solo puede usar números de tres cifras. ¿Se queda? | **A) Sí, como repaso fácil que ahorra 10 ladrillos.** B) Se quita de la primera calle |
| 7 | El Huerto y la Conserjería solo tienen una destreza de turno. ¿Dejamos que vallar y el timbre de la obra entren también como encargos del turno? | **A) Sí** (es una línea en el mapa por destreza). B) No: se quedan como botones de gestión |
| 8 | ¿Te suenan bien los 40 enunciados? Están en el apartado 7.5. | **Leerlos (diez minutos)** y cambiar las palabras que en tu zona no se digan |
| 9 | ¿Conoces a alguien que enseñe con ABN y pueda mirar los ejemplos resueltos? | Si no, **se quedan como están, sin programar,** hasta que un centro los pida |
| 10 | Mientras un niño aprende, ¿el platillo de monedas le enseña cuánto lleva puesto? | **A) No: la cuenta es suya.** B) Sí, hasta el bronce. (Es la misma pregunta que deja abierta el documento 07) |
| 11 | En 4.º, el Huerto solo trae repaso. ¿Dejamos que multiplicar por una cifra entre también allí, plantando con clics las filas de un bancal grande («8 filas de 24 lechugas»)? | **A) Sí** (una línea en el mapa). B) No: el Huerto de 4.º es un rato cómodo |
| 12 | ¿Te suenan bien los números de 4.º del tablón? Están en la tabla del apartado 14.5. En la panadería, lo que se vende en un día llega a unos 900 molletes (en 3.º y en 4.º) | **Leerla (diez minutos)** y marcar los que no sean creíbles en tu barrio. Si 900 molletes al día es mucho, se bajan los de la panadería en los dos cursos |
| 13 | Con «tres cuartos», ¿quieres decir que en tu zona se dice «cuarto y mitad» y son 750 g? | **Confirmarlo.** Hasta entonces no se escribe ningún enunciado con esa expresión (solo afecta a la calle 2) |
| 14 | Los botones de gestión: «¿me llega para las dos?», el timbre de la obra y el reparto de chispas se han cambiado para que la respuesta sea lo que se hace, y «lo que me falta» y la votación de la plaza han dejado de ser botón (apartado 6). ¿Te vale? | **A) Sí: los ocho que quedan cambian algo en el barrio según lo que responde el niño.** B) Volver a los diez de antes y decidir en el piloto cuáles se sienten ejercicio disfrazado |
| 15 | En 4.º, las sumas y restas de cuatro cifras y multiplicar por dos cifras, ¿se quedan fuera de los mostradores? | **A) Sí: van al Aula y a los pedidos del tablón, y la Papelería multiplica por una cifra cargando el camión con clics (apartado 14.2).** B) También en la Papelería, tecleando el resultado de la cuenta del cuaderno |

---

## 13. Para quien programe

**El archivo `datos/problemas-tablon.json`.** Tiene las reglas (topes de frases y palabras, palabras que no se pueden usar, la lista de palabras clave), los ocho tipos de situación, los escenarios, los iconos (30: se han añadido el libro y el microbús), catorce ejemplos de referencia, las 45 plantillas y los tres pedidos abiertos. Su campo `como_se_lee` explica cada dato. Las fórmulas son texto y solo usan números, nombres de hueco, las cuatro operaciones, `%`, comparaciones, `&&`, `||`, paréntesis y las funciones `techo`, `suelo`, `min` y `max`.

**La herramienta `herramientas/comprobar-problemas.js`** es un módulo sin dependencias. Además de comprobar, exporta lo que el generador de problemas necesita, para que no haya dos implementaciones de las mismas reglas:

| Función | Qué hace |
|---|---|
| `crearAzar(semilla)` | Azar repetible |
| `calcular(formula, valores)` | Evalúa una fórmula del archivo |
| `fabricarCaso(plantilla, escalon, azar, { conSobrante })` | Devuelve los valores, la respuesta y el texto ya relleno, aplicando los descartes |
| `motivoDeDescarte(plantilla, valores, respuesta, conSobrante)` | Por qué unos números no valen, o `null` |
| `responder(plantilla, valores)` | La respuesta principal, la segunda casilla y el resultado intermedio |
| `resolverBarras(modelo, valores)` | Lo que vale el interrogante de un dibujo de barras |
| `palabraClaveDe(texto, reglas)` y `atajo(operacion, numeros)` | El atajo de quien no lee |
| `solucionesDeAbierto(abierto, valores)` | Todas las soluciones de un pedido abierto |
| `comprobarTodo(datos, { semilla, casos, mapa })` | Todas las comprobaciones, sin escribir nada |

Cuando exista `actividades/generadores/problemas/`, lo propio es mover estas funciones allí y que la herramienta las importe.

**Cada generador de cálculo** (una destreza, un archivo, como pide el anexo del concepto) tiene que devolver, a partir de una semilla y un escalón: la cuenta y cómo se enseña; la respuesta y su segundo camino; los dos errores de su ficha, cada uno con su valor para esos números y la clave de su pista; el problema más pequeño; una función que dé la cuenta gemela; y el ejemplo resuelto. Sus pruebas automáticas son las del segundo programa del apartado 9: recorrer todas las cuentas del escalón y exigir que ningún error dé la respuesta, que los dos errores no choquen y que todo quede dentro de los límites del ciclo. Además, **cada ejemplo de la tabla de errores de su ficha es un caso de prueba**: la fórmula del error, con esos números, tiene que dar el número que escribe la ficha. Por ejemplo, al multiplicar por una cifra, «suma la llevada antes de multiplicar» da 488 con 48 × 6 y 5 662 con 346 × 7; al multiplicar por dos cifras, «multiplica cifra con cifra» da 26 con 23 × 12 y 1 624 con 126 × 34. Y cada error devuelve su código del catálogo (apartado 2.4).

**Lo que le falta al mapa** y este documento aporta: las variantes del escalón alto, la respuesta ágil y el número de opciones (apartado 2.7). En esta misma tarea sí se ha tocado `datos/mapa-destrezas.json`, para la lista de 4.º (documento 02).

**La parte de 4.º, en los datos.** En `datos/problemas-tablon.json`, cada plantilla trae `primera_calle_cuarto`, `destrezas_cuarto` (desde qué escalón sale en cada destreza de problemas de la lista de 4.º) y el tamaño `e4` en cada hueco; `reglas.tamanos_por_curso` dice qué tres tamaños usa cada curso, y `reglas.techo_de_las_cuentas_cuarto`, el techo de 4.º. `fabricarCaso(plantilla, 'e4', azar)` ya fabrica casos de 4.º. En el mapa, `primera_calle_cuarto`, `en_cuarto` y el campo `cuarto` del escalón alto. El motor de dominio (`dominio/motor.js`, de otra sección) elige hoy la calle con `primera_calle`, que es la lista de 3.º: para un grupo de 4.º tendrá que usar `primera_calle_cuarto`.

---

## 14. La primera calle en 4.º

Pablo da un curso distinto cada año («cada año uno distinto»; bitácora, decisión 2 del 29-11-2026), así que la calle del Colegio tiene que servir desde el principio para un grupo de 4.º. Los lugares, la economía, los dibujos, el guion y el calendario de novedades son los mismos; el ajuste «curso» del montaje solo cambia **qué cuentas traen los clientes, qué problemas salen en el tablón y qué entra en las rondas**. Todo lo de este apartado sale de la lista de 4.º del apartado 12.2 del concepto, que está pasada al mapa (`primera_calle_cuarto`, `en_cuarto` y `primera_calle_por_curso`; documento 02).

Comprobado con `comprobar-mapa.js`: la lista de 4.º tiene 30 destrezas (10 principales, 10 de práctica y 10 de 3.º como escalón previo); las 30 se entregan con el capítulo 1, tienen sitio en un lugar de la calle y se responden solo con las seis formas de la calle; sus prerrequisitos de 2.º ciclo están en una de las dos listas; 14 están también en la lista de 3.º, y entre las dos listas suman 40 destrezas distintas.

**Por qué 30 y no 24.** El concepto (apartado 12.2) fija para 4.º diez principales, diez de práctica y **diez** de 3.º como escalón previo; para 3.º son diez, diez y cuatro de 1.er ciclo. Aquí se siguen esas cifras.

**Cómo se usan las previas.** Las diez previas de 3.º hacen en 4.º el papel que en 3.º hacen las de 1.er ciclo: el motor baja a ellas cuando una destreza de 4.º se atasca, con su nombre y su medalla, y **no suben la nota de 4.º** (concepto, apartado 9). Salen con los números de 3.º, porque son el escalón previo. El motor también puede bajar a las demás destrezas de la lista de 3.º que son paso previo de alguna de 4.º (sumar y restar de cabeza hasta 100, la suma con llevadas, juntar una cantidad con monedas, lo que falta hasta 100 y hasta 1 000): en el mapa llevan `en_cuarto: previa`.

### 14.1 Las 30 destrezas y dónde salen

La última columna dice en qué ficha está el detalle: las 14 que comparte con 3.º están en el apartado 3, y las 16 nuevas, en el 14.3.

| Destreza | Papel en 4.º | Dónde sale en la calle | Cómo se responde | Ficha |
|---|---|---|---|---|
| Leer y descomponer números hasta 9 999 (el del camión) (`leer-y-descomponer-hasta-9999`) | principal | Papelería | llenar o marcar en un dibujo · teclear un número | 3.5 |
| Sumas y restas con números de cuatro cifras (`sumar-y-restar-hasta-9999`) | principal | Aula (y sus cuentas, dentro de los pedidos del tablón) | teclear un número | 14.3.1 |
| Las tablas del 7, del 8 y del 9 (`tablas-del-7-8-y-9`) | principal | Panadería, Aula, ronda de obra | teclear un número | 14.3.2 |
| Multiplicar por una cifra (`multiplicar-por-una-cifra`) | principal | Papelería (cargando el camión), Aula | llenar o marcar en un dibujo · teclear un número | 14.3.3 |
| Multiplicar por dos cifras (`multiplicar-por-dos-cifras`) | principal | Aula (y sus cuentas, dentro de los pedidos del tablón) | teclear un número | 14.3.4 |
| Dividir entre una cifra (`dividir-entre-una-cifra`) | principal | Panadería, Aula | teclear un número | 14.3.5 |
| Dar la vuelta (`dar-la-vuelta`) | principal | Panadería, Papelería | poner monedas | 3.17 |
| ¿Qué operación es? (`que-operacion-es`) | principal | tablón | elegir entre opciones | 3.18 |
| Problema de dos pasos, sin ayuda (`problema-de-dos-pasos`) | principal | tablón | teclear un número · elegir entre opciones | 14.3.6 |
| Problema con el dato escondido (`problema-con-el-dato-escondido`) | principal | tablón | teclear un número · elegir entre opciones | 14.3.7 |
| Comparar y ordenar números (`comparar-y-ordenar-hasta-9999`) | de práctica | Papelería, botones de gestión | ordenar con clics · elegir entre opciones | 3.6 |
| Redondear a la decena, a la centena y al millar (`redondear`) | de práctica | Papelería | elegir entre opciones · teclear un número | 14.3.8 |
| Estimar antes de calcular (`estimar-una-cuenta`) | de práctica | Papelería, tablón | elegir entre opciones | 14.3.9 |
| Sumar y restar 9, 11, 19 y 99 de cabeza (`calculo-mental-por-compensacion`) | de práctica | ronda de obra, Aula | teclear un número | 14.3.10 |
| Multiplicar por 10, por 100 y por 1 000 (`multiplicar-por-10-100-y-1000`) | de práctica | Papelería (cargando el camión), ronda de obra | llenar o marcar en un dibujo · teclear un número | 14.3.11 |
| Leer números romanos hasta el XII (`numeros-romanos`) | de práctica | Conserjería | elegir entre opciones · teclear un número | 14.3.12 |
| Leer el reloj y duraciones sencillas (`leer-el-reloj-y-duraciones`) | de práctica | Conserjería, botones de gestión | poner la hora · teclear un número | 3.21 |
| Igualdad con hueco (`igualdad-con-hueco`) | de práctica | Aula, ronda de obra | teclear un número | 3.23 |
| ¿Cuela? Revisar una cuenta (`cuela-cuentas`) | de práctica | papeles con trampa | elegir entre opciones · teclear un número | 3.20 |
| Comprobar una división (`prueba-de-la-division`) | de práctica | papeles con trampa, Aula | teclear un número · elegir entre opciones | 14.3.13 |
| Las tablas del 2, del 5 y del 10 (`tablas-del-2-5-y-10`) | previa de 3.º | Panadería, Aula, ronda de obra | teclear un número | 3.13 |
| Las tablas del 3, del 4 y del 6 (`tablas-del-3-4-y-6`) | previa de 3.º | Panadería, Papelería, Aula, ronda de obra | teclear un número | 3.14 |
| Sumar y restar decenas, centenas y millares completos (`sumar-y-restar-con-ceros`) | previa de 3.º | ronda de obra, Aula | teclear un número | 14.3.14 |
| Resta con llevadas hasta 999 (`resta-con-llevadas-hasta-999`) | previa de 3.º | Aula | teclear un número | 3.10 |
| Repartir en cajas y bolsas, con lo que sobra (`repartir-en-cajas-con-resto`) | previa de 3.º | Panadería, Papelería, botones de gestión | llenar o marcar en un dibujo · teclear un número | 3.15 |
| Filas por columnas: el de las bandejas y los bancales (`filas-por-columnas`) | previa de 3.º | Panadería, Huerto, botones de gestión | llenar o marcar en un dibujo · teclear un número | 3.12 |
| Vallar el huerto: el borde en la cuadrícula (`perimetro-en-cuadricula`) | previa de 3.º | Huerto | llenar o marcar en un dibujo · teclear un número | 3.22 |
| Problema de un paso (`problema-de-un-paso`) | previa de 3.º | tablón | teclear un número · elegir entre opciones | 3.19 |
| Problema de repartir y de hacer grupos (`problema-de-repartir-y-agrupar`) | previa de 3.º | tablón | teclear un número · elegir entre opciones | 14.3.15 |
| Problema de dos pasos, con pregunta intermedia (`problema-de-dos-pasos-guiado`) | previa de 3.º | tablón | ordenar con clics · teclear un número | 14.3.16 |

Cuatro filas de esta tabla no son todavía como las tiene el mapa, que es de otra sección (documento 02): en el mapa, las sumas y restas de cuatro cifras y multiplicar por dos cifras salen también en la Papelería, y multiplicar por una cifra y por 10, 100 y 1 000 solo se responden tecleando. Aquí se proponen así por lo que dice el apartado 11, punto 15: el mapa tiene que quitar la Papelería de las dos primeras y añadir «llenar o marcar en un dibujo» a las otras dos.

### 14.2 Lo que encuentra un niño de 4.º en cada lugar

Son los mismos cinco juegos del apartado 4, con estos cambios (supuesto, como todos los rangos). Vale la misma regla que en 3.º: al menos dos de cada cinco clientes de un turno se atienden con clics (apartado 4), y al lado de cada lugar se dice con qué.

- **Panadería, «el de las bandejas».** En modo de contar llegan las tablas del 7, del 8 y del 9: bandejas de 7, 8 o 9 magdalenas. Desde la plata se ve una bandeja y las demás están bajo el paño, igual que en 3.º. Llegan además los **pedidos grandes del cole** para dividir entre una cifra («175 molletes en bolsas de 6»): con números de tres cifras no se llenan bandejas una a una, así que el montón es siempre el saco cerrado con su cartel y se teclean las bolsas llenas y lo que sobra, en dos casillas. Las tablas del 2 al 6, filas por columnas y repartir con resto siguen ahí como escalón previo. *Con clics:* dar la vuelta (monedas) y, como repaso o escalón previo, llenar bandejas y bolsas.
- **Panadería y Papelería, «el de la vuelta».** Dar la vuelta llega a su escalón alto de 4.º: pagan con **billetes de 20 € y de 50 €** una cantidad con céntimos («debe 13 € 45 cts y paga con 20 €»). En el cajón entran los billetes de 20 €, de 10 € y de 5 €. Doña Angustias, la del billete grande, trae en 4.º el de 50 €.
- **Papelería, «el del camión».** Es el lugar con más cuentas nuevas. *Recibir* y *servir* siguen con leer y descomponer números hasta 9 999, en su escalón alto. Se añaden: **cajas iguales**, un cuarto modo del camión («Carga en el camión 6 cajas de 48 lápices»: multiplicar por una cifra, y por 10, 100 y 1 000 con los paquetes de 10 y de 100); **«¿a cuántos cientos se parece este pedido?»** (redondear) y **«¿son unos 300 o unos 3 000?»** antes de hacer la cuenta (estimar). Ordenar pedidos y presupuestos no cambia. Con números de cuatro cifras las pilas llevan siempre su cartel y no se pueden contar bulto a bulto. *Con clics:* servir, cargar cajas iguales, ordenar y dar la vuelta.
  - **Cómo es «cajas iguales».** El papel de Yoli dice cuántas cajas y cuántos lápices lleva cada una, y las cajas se ven en el muelle, cerradas y con su cartel («48»), sin que se puedan contar los lápices. La cuenta se hace de cabeza o en el cuaderno, y **se responde cargando el camión** igual que al servir (apartado 4.3): cajas de 1 000, paquetes de 100, paquetes de 10 y sueltos, hasta que lleve lo que llevan las cajas (288: 2 paquetes de 100, 8 de 10 y 8 sueltos). Lo que queda cargado es la respuesta, y con ese número se reconocen los errores de la ficha 14.3.3. El error se ve en el muelle: Yoli abre las cajas y se ve si en el camión falta o sobra. Como las cajas van cerradas, el dibujo nunca deja contar la respuesta de uno en uno. Mientras el niño aprende, Yoli abre una caja y se ve cómo van sus 48 (4 paquetes de 10 y 8 sueltos); desde la plata no abre ninguna.
  - **Lo que no va al mostrador.** Las sumas y restas de cuatro cifras («dos camiones», «lo que queda en el almacén») y multiplicar por dos cifras («34 paquetes de 126 pegatinas») son cuentas de cuaderno de dos o tres minutos, y el concepto descarta esas cuentas sueltas en una tienda (apartado 14, el «503 − 248» de la panadería). En 4.º salen en el **Aula**, que no finge ser una tienda, y **dentro de los pedidos del tablón** de 4.º (tamaño e4), donde un problema sí da tiempo y motivo para hacerlas.
- **Conserjería, «el del reloj».** El reloj y las duraciones no cambian, y siguen siendo clics (poner la hora). Se añaden los **números romanos**, con la tabla delante (I = 1, V = 5, X = 10): las llaves numeradas de Reme llevan grabado su número en romanos («la llave del almacén lleva un VII») y el reloj de la plaza tiene las horas en romanos. Solo hasta el XII, como pide el concepto.
- **Huerto, «el de los bancales».** Plantar es con clics. No tiene ninguna destreza propia de 4.º: plantar por filas y vallar son previas de 3.º. En un grupo de 4.º, sus turnos traen cuentas ya sabidas, a nivel cómodo (es la regla del motor cuando ninguna de las tres en aprendizaje encaja en un lugar). Está en el apartado 11 (punto 13).
- **Aula (el comodín del maestro).** Puede traer cualquier destreza de 4.º con pantalla de teclear: las cuatro operaciones con números grandes, el cálculo de cabeza por compensación, comprobar una división y la igualdad con hueco en su escalón alto de 4.º («250 + ☐ = 1 000 − 350»).
- **La ronda de obra.** En 4.º entran las tablas del 7, del 8 y del 9, sumar y restar 9, 11, 19 y 99 de cabeza, multiplicar por 10, 100 y 1 000 y la igualdad con hueco; como repaso, las tablas del 2 al 6 y sumar y restar decenas, centenas y millares completos. Sigue sin entrar nada que pida cuaderno. La primera ronda de la partida (5 + 5, 10 − 2…) es la misma en los dos cursos (supuesto: tiene que salir bien seguro y dura medio minuto).
- **Los botones de gestión.** Son los mismos que en 3.º (apartado 6) y casi todos traen destrezas de 3.º, que en 4.º cuentan como previas: «¿me llega?», las lechugas, las sillas, la valla, la hornada y el reparto de chispas. Los dos que traen destrezas de la lista de 4.º son el de los tres presupuestos (comparar y ordenar) y el timbre de la obra (el reloj). Los precios y las duraciones son los de la partida, que no cambian con el curso.
- **Los «¿cuela?».** La destreza `cuela-cuentas` tiene un escalón alto de 4.º: la oferta de Tachón lleva una multiplicación por dos cifras («12 cajas de 250 ladrillos» frente a una tasación de 3 500). Comprobar una división entra como papel con trampa («50 entre 6 son 8 y sobran 4»). Las dos son la evidencia del criterio 2.3, que solo existe en 4.º.
- **El tablón.** Está en el apartado 14.5.

### 14.3 Las 16 destrezas nuevas en 4.º, una a una

Cada ficha tiene las mismas partes que las del apartado 3, más cortas. El ejemplo resuelto va solo en estilo tradicional, que es el que se programa (apartado 2.6); el ABN de estas fichas no está escrito. Donde dice «cuentas posibles» se han recorrido todas con un programa; donde dice «en una muestra», se han sacado al azar (apartado 14.6).

#### 14.3.1 Sumas y restas con números de cuatro cifras (`sumar-y-restar-hasta-9999`)

Principal · Aula, y sus cuentas dentro de los pedidos del tablón de 4.º · se responde tecleando un número. La cuenta se hace en el cuaderno. No va a los mostradores (apartado 14.2).

- **Qué ve.** En el Aula, la cuenta en horizontal en la pizarra («2 468 + 1 375»). En el tablón, la misma cuenta dentro de un problema («El camión deja 1 986 paquetes en la papelería y 3 353 en el colegio»), que cuenta para la destreza del problema.
- **Escalones.**

| Escalón | Números y reglas | Ejemplo |
|---|---|---|
| 1 | Suma de dos números de cuatro cifras sin ceros, con una o dos llevadas; la suma no pasa de 9 999 | 2 468 + 1 375 = 3 843 |
| 2 | Resta de dos números de cuatro cifras sin ceros, con llevadas | 5 234 − 1 876 = 3 358 |
| 3 | Resta con uno, dos o tres ceros en el número de arriba; el de abajo, sin ceros | 6 000 − 2 475 = 3 525 |

- **Segundo camino.** La operación contraria: R − b = a en la suma; en la resta, la prueba, R + b = a.
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| Se deja la llevada (`SUM_SIN_LLEVADA`; en la suma) o quita la cifra pequeña de la grande (`RES_MENOR_DE_MAYOR`; en la resta) | Cada cifra de x sale de su columna sin mirar la de al lado: 2 468 + 1 375 → 3 733; 5 234 − 1 876 → 4 642 | «8 y 5 son 13 unidades: con diez se hace una decena. ¿Dónde va?» En la resta: «A 4 unidades no se les pueden quitar 6. Abre una decena.» |
| Abre la decena y no la descuenta (`RES_NO_DESCUENTA`; solo en la resta) | x = R + 10, + 100 o + 1 000, o la suma de varios, según las columnas en que se abrió (6 000 − 2 475 → 3 535, 3 625…) | «Has abierto un millar para tener más centenas. Entonces ya no te quedan los mismos millares.» |

En la suma solo se reconoce el primero. En las restas se descartan las cuentas en que los dos errores darían el mismo número: en una muestra, el 6 % de las del escalón 2 y el 4 % de las del 3.

- **El error se ve.** La seño de apoyo hace la prueba en la pizarra con el número del niño: «4 642 y 1 876 hacen 6 518. Arriba pone 5 234.» No dice cuál es el bueno.
- **Problema más pequeño.** Solo una columna: «Las unidades: 4 y hay que quitar 6. Abre una decena: ¿cuántas tienes ahora?»
- **Cuenta gemela.** Las mismas llevadas en las mismas columnas y los ceros en los mismos sitios, con otras cifras.
- **Ejemplo resuelto: 6 000 − 2 475.** En columna: de 5 a 10 van 5, y me llevo una; 7 y 1 son 8, de 8 a 10 van 2, y me llevo una; 4 y 1 son 5, de 5 a 10 van 5, y me llevo una; 2 y 1 son 3, de 3 a 6 van 3. Son 3 525.

#### 14.3.2 Las tablas del 7, del 8 y del 9 (`tablas-del-7-8-y-9`)

Principal · Panadería (el de las bandejas), Aula y ronda de obra · se responde tecleando un número.

- **Qué ve.** «3 bandejas de 8 magdalenas: ¿cuántas van?», como en la ficha 3.14.
- **Escalones.**

| Escalón | Números y reglas | Cuentas posibles | Ejemplo |
|---|---|---|---|
| 1 | De 2 a 5 bandejas de 7, de 8 o de 9, a la vista | 12 | 2 × 8 = 16 |
| 2 | De 2 a 10 bandejas, sin dibujo que deje contar | 27 | 7 × 8 = 56 |
| 3 | Al revés: cuántas bandejas, con el saco cerrado | 27 | 72 en bandejas de 9: 8 |

- **Segundo camino.** La suma repetida; al revés, el cociente por el tamaño de la bandeja tiene que dar el total.
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| Una bandeja de más o de menos (`MUL_VECINA`) | x = R + k o R − k (7 × 8 → 64 o 48). Al revés: el cociente de al lado | «Cuenta desde uno que sepas: 7 × 8 es 7 × 7 y 7 más.» |
| El producto de la otra tabla (`MUL_VECINA`) | x = n × (k + 1) o n × (k − 1) (7 × 8 → 63 o 49). Al revés: responde el tamaño de la bandeja (72 en bandejas de 9 → 9) | «Mira bien la bandeja: caben 8, no 9.» |

Los dos son formas del mismo error del catálogo, el producto de la tabla de al lado, y suman juntos en el recuento (apartado 2.4); se separan solo para dar la pista que toca. En 7 × 7, 8 × 8 y 9 × 9 los dos dan lo mismo, y al revés también chocan en 6 de las 27 cuentas (cuando el cociente y el tamaño de la bandeja son vecinos): en esos casos solo se reconoce el primero. Al revés, en 49 en bandejas de 7, 64 en bandejas de 8 y 81 en bandejas de 9 el tamaño de la bandeja es la respuesta, así que el segundo no se reconoce.

- **El error se ve.** Rafa destapa las bandejas y se ven las filas.
- **Problema más pequeño.** «5 bandejas de 8 son 40. ¿Y 2 bandejas más?»
- **Cuenta gemela.** Otra tabla de las tres y otro número de bandejas, nunca el vecino.
- **Ejemplo resuelto: 7 × 8.** Por la tabla del 8: 8, 16, 24, 32, 40, 48, 56. Son 56. Al revés, 72 en bandejas de 9: se busca el 72 en la tabla del 9, y 8 × 9 = 72.

#### 14.3.3 Multiplicar por una cifra (`multiplicar-por-una-cifra`)

Principal · Papelería («cajas iguales», en el camión) y Aula · en la Papelería se responde cargando el camión con clics (llenar o marcar en un dibujo); en el Aula, tecleando el número. La cuenta se hace de cabeza o en el cuaderno.

- **Qué ve.** En la Papelería, «Carga en el camión 6 cajas de 48 lápices», con las cajas cerradas y su cartel y el camión vacío (apartado 14.2). En el Aula, la cuenta en horizontal («48 × 6»).
- **Escalones.**

| Escalón | Números y reglas | Cuentas posibles | Ejemplo |
|---|---|---|---|
| 1 | Dos cifras sin ceros por una cifra del 2 al 9, sin llevadas | 126 | 23 × 3 = 69 |
| 2 | Dos cifras sin ceros por una, con llevada | 522 | 48 × 6 = 288 |
| 3 | Tres cifras sin ceros por una, con llevadas; el producto no pasa de 9 999 | 5 526 | 346 × 7 = 2 422 |

- **Segundo camino.** Por trozos: 48 × 6 = 40 × 6 + 8 × 6 = 240 + 48. Y la división: R ÷ 6 = 48.
- **Errores que se reconocen** (solo en los escalones 2 y 3; en el 1 no hay llevada y sale la pista general).

| Error | Fórmula | Pista |
|---|---|---|
| Se deja la llevada (`MUL_LLEVADA`) | Cada cifra se multiplica y se escribe sin pasar nada a la siguiente: 48 × 6 → 248; 346 × 7 → 2 182 | «8 × 6 son 48: escribes el 8 y te llevas 4 decenas. ¿Dónde van?» |
| Suma la llevada antes de multiplicar (`MUL_LLEVADA`) | La llevada se suma a la cifra de arriba y después se multiplica: 48 × 6 → 8 × 6 = 48, escribe 8 y se lleva 4; (4 + 4) × 6 = 48: 488. 346 × 7 → 6 × 7 = 42, escribe 2 y se lleva 4; (4 + 4) × 7 = 56, escribe 6 y se lleva 5; (3 + 5) × 7 = 56: 5 662 | «Primero se multiplica y después se suma lo que te llevabas.» |

Los dos son formas del mismo error del catálogo y suman juntos (apartado 2.4). Comprobado recorriendo todas las cuentas: en ninguna de los escalones 2 y 3 un error da la respuesta ni los dos dan lo mismo, así que no hay que descartar ninguna. En 815 de las 5 526 del escalón 3 el segundo error daría un número de cinco cifras, que no cabe en la casilla (apartado 10, punto 11): ahí solo se reconoce el primero.

- **El error se ve.** Yoli abre las cajas en el muelle y, al lado del camión, se ve si lo cargado llega, falta o sobra. En el Aula, la seño de apoyo pone las 6 cajas por trozos: 6 de 40 y 6 de 8.
- **Problema más pequeño.** «Solo las unidades: 8 × 6. ¿Cuántas decenas te llevas?»
- **Cuenta gemela.** El mismo número de cifras y llevadas en las mismas columnas.
- **Ejemplo resuelto: 346 × 7.** En columna: 6 × 7 = 42, escribo 2 y me llevo 4; 4 × 7 = 28, y 4 son 32, escribo 2 y me llevo 3; 3 × 7 = 21, y 3 son 24. Son 2 422.

#### 14.3.4 Multiplicar por dos cifras (`multiplicar-por-dos-cifras`)

Principal · Aula, y sus cuentas dentro de los pedidos del tablón de 4.º · se responde tecleando un número. La cuenta se hace en el cuaderno. No va a los mostradores (apartado 14.2).

- **Escalones.**

| Escalón | Números y reglas | Cuentas posibles | Ejemplo |
|---|---|---|---|
| 1 | Dos cifras sin ceros, salvo el 11, por una decena completa (20, 30… 90); el producto no pasa de 9 999 | 640 | 20 × 34 = 680 |
| 2 | Dos cifras por dos cifras, sin ceros y sin el 11 | 6 400 | 12 × 23 = 276 |
| 3 | Tres cifras por dos cifras, sin ceros; la de dos cifras no es el 11; el producto no pasa de 9 999 | 9 147 | 34 × 126 = 4 284 |

- **Segundo camino.** Por trozos (23 × 10 + 23 × 2) y cambiando el orden de los factores.
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| Olvida el cero (`MUL_X10`; escalón 1) o no corre el segundo producto (`MUL_DESPLAZA`; escalones 2 y 3) | 34 × 20 → 68; 23 × 12 → 46 + 23 = 69; 126 × 34 → 504 + 378 = 882 | «El 1 de 12 es una decena: 23 × 10, no 23 × 1.» |
| Multiplica cifra con cifra (`MUL_PARCIAL`; escalones 2 y 3) | Solo multiplica las cifras que están en la misma columna y escribe los resultados uno detrás de otro; la cifra que no tiene pareja abajo se baja tal cual: 23 × 12 → 2 × 1 y 3 × 2: 26; 126 × 34 → 1, 2 × 3 y 6 × 4: 1 624 | «Cada cifra de arriba se multiplica por las dos de abajo.» |

Comprobado recorriendo todas las cuentas: en ninguna de los tres escalones un error da la respuesta ni los dos dan lo mismo. El 11 no queda fuera por los errores (con él tampoco chocan): queda fuera porque por 11 basta con escribir el número dos veces, uno corrido, y sumar, que no es lo que se quiere practicar (supuesto). En 2 331 de las 9 147 cuentas del escalón 3 el segundo error daría un número de cinco cifras, que no cabe en la casilla: ahí solo se reconoce el primero.

- **El error se ve.** La seño de apoyo dibuja en la pizarra las cajas en filas de diez: 12 cajas son una fila de diez y dos sueltas, y se ve que faltan diez cajas en la cuenta del niño.
- **Problema más pequeño.** «23 × 2. Ahora, 23 × 10. Júntalos.»
- **Ejemplo resuelto: 126 × 34.** En columna: 126 × 4 = 504; 126 × 3 = 378, que se escribe corrido un lugar a la izquierda (3 780); 504 + 3 780 = 4 284.

#### 14.3.5 Dividir entre una cifra (`dividir-entre-una-cifra`)

Principal · Panadería (pedidos grandes del cole, con el saco cerrado) y Aula · se responde tecleando el cociente y, si sobra, lo que sobra en una segunda casilla. La cuenta se hace en el cuaderno.

- **Escalones.**

| Escalón | Números y reglas | Cuentas posibles | Ejemplo |
|---|---|---|---|
| 1 | Dos cifras entre una, exacta; el cociente, de dos cifras sin ceros | 92 | 84 ÷ 4 = 21 |
| 2 | Tres cifras entre una (del 3 al 9), con resto; el cociente sin ceros | 4 219 | 175 ÷ 6 = 29 y sobra 1 |
| 3 | Tres o cuatro cifras entre una, exacta, con un cero en el cociente (no en la primera cifra) | 4 545 | 824 ÷ 4 = 206 |

- **Segundo camino.** La prueba de la división: cociente por divisor más lo que sobra da el dividendo, y lo que sobra es menor que el divisor.
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| Se come el cero del cociente (`DIV_CERO_COCIENTE`; escalón 3) | x es el cociente sin su cero: 824 ÷ 4 → 26 | «Cuando la cifra que bajas no llega para el 4, en el cociente se escribe un 0.» |
| Se queda corto y le sobra demasiado (`DIV_RESTO_MAYOR`; escalón 2) | Cociente uno menos y lo que sobra, más grande que el divisor: 175 ÷ 6 → 28 y sobran 7 | «Te sobran 7, y con 6 se llena otra bolsa.» |

- **El error se ve.** Rafa hace la prueba con lo que dice el niño: «26 sacos de 4 son 104 picos. El pedido era de 824.»
- **Problema más pequeño.** «Empieza por la izquierda: 8 entre 4. Ahora baja el 2: ¿cabe el 4 alguna vez?»
- **Cuenta gemela.** El mismo número de cifras, con resto o sin él, y el cero del cociente en el mismo sitio.
- **Ejemplo resuelto: 175 ÷ 6.** 17 entre 6 a 2, y sobran 5; bajo el 5: 55 entre 6 a 9, y sobra 1. Son 29 bolsas llenas y sobra 1 mollete. La prueba: 29 × 6 + 1 = 175.

#### 14.3.6 Problema de dos pasos, sin ayuda (`problema-de-dos-pasos`)

Principal · tablón · se responde como cualquier problema del tablón (apartado 7.1): número y unidad; con guía completa, primero se elige entre dos dibujos de barras de dos pisos.

- **Qué ve.** Un problema de dos frases sin la pregunta intermedia. Con guía, el dibujo correcto enseña los dos pasos uno encima del otro y el distractor es el de quien junta todos los números en una sola barra.
- **Escalones** (las plantillas están en el apartado 14.5).

| Escalón | Qué situaciones | Plantillas | Ejemplo |
|---|---|---|---|
| 1 | Dos pasos de juntar y quitar | `libros-prestados-y-devueltos`, `hucha-de-la-excursion` | El lunes había 340 libros. Se prestan 125 y se devuelven 60: 275 |
| 2 | Juntar y después hacer grupos, justos o con resto | `mesas-de-dos-cursos`, `microbuses-de-la-excursion`, `bolsas-de-dos-hornadas` | 56 alumnos y 5 maestras; microbuses de 20 plazas: 4 |
| 3 | Multiplicar y después juntar o quitar, a veces con los datos en otro orden que el de la cuenta | `folios-que-quedan`, `cuadernos-en-cajas-y-sueltos`, `tizas-y-vuelta` | 12 paquetes de 250 folios; tenía 4 350: le quedan 1 350 |

- **Segundo camino.** El de la plantilla: su comprobación y el dibujo de barras correcto tienen que dar lo mismo.
- **Errores que se reconocen.**

| Error | Fórmula | Pista |
|---|---|---|
| Se queda en el primer paso | x es el resultado intermedio (61 personas, en vez de 4 microbuses) | «Eso es lo que hay después del primer paso. ¿Y después qué pasa?» |
| Junta todos los números | x es lo que da el dibujo distractor (340 + 125 + 60 = 525) | «Mira el dibujo: no todo se junta. ¿Qué se va y qué vuelve?» |

- **Problema más pequeño.** La pregunta intermedia de la plantilla («¿Cuántas personas van de excursión?»): el problema pasa a ser el de la ficha 14.3.16.
- **Cuenta gemela.** Otra plantilla del mismo escalón con las mismas dos operaciones; si no la hay, la misma con otros números.
- **Ejemplo resuelto: los folios de Yoli.** Primero los folios de los paquetes: 250 × 12 en columna, 250 × 2 = 500 y 250 × 10 = 2 500; 500 + 2 500 = 3 000. Después, lo que le queda: 4 350 − 3 000 = 1 350 folios.

#### 14.3.7 Problema con el dato escondido (`problema-con-el-dato-escondido`)

Principal · tablón · se responde como cualquier problema del tablón. Aquí, en 4.º, **sí se calculan** los problemas con lenguaje que engaña, que en 3.º solo sirven para decidir la operación (apartado 11, punto 1).

- **Escalones.**

| Escalón | Qué situaciones | Plantillas |
|---|---|---|
| 1 | Se sabe cómo empieza y cómo acaba; se busca el cambio | `folios-gastados`, `hucha-del-teatro` |
| 2 | Se sabe el cambio y cómo acaba; se busca cómo empezó | `lapices-del-camion`, `picos-al-abrir` |
| 3 | Palabras que engañan («más», «menos», «total») | `molletes-de-ayer`, `cuadernos-de-cuadros`, `cuentos-con-mas`, `rotuladores-en-total` |

- **Errores que se reconocen.** Uno solo: **la operación contraria**, que en estos problemas es la que empuja a hacer la palabra («85 molletes, que son 30 más que ayer» → 115). Pista: «¿Quién vendió más, hoy o ayer? Dibuja las dos barras antes de calcular.» Cualquier otra respuesta lleva a la pista general, que es el dibujo de barras.
- **Problema más pequeño.** Las dos barras con los datos puestos y la pregunta: «¿Cuál es la barra más corta?»
- **Ejemplo resuelto: «Hoy Rafa ha vendido 85 molletes, que son 30 más que ayer».** Ayer vendió menos que hoy: a 85 hay que quitarle 30. 85 − 30 = 55, y la prueba, 55 + 30 = 85.

#### 14.3.8 Redondear a la decena, a la centena y al millar (`redondear`)

De práctica · Papelería («¿a cuántos cientos se parece este pedido?») · en el escalón 1 se elige entre los dos números redondos; en el 2 y el 3 se teclea.

| Escalón | Números y reglas | Números posibles | Ejemplo |
|---|---|---|---|
| 1 | A la decena: dos o tres cifras que no acaban en 0 ni en 5 | 792 | 48 está más cerca de 50 que de 40 |
| 2 | A la centena: tres o cuatro cifras que no acaban en 00 ni en 50 | 9 653 | 372 → 400 |
| 3 | Al millar: cuatro cifras que no acaban en 000 ni en 500 | 8 483 | 4 620 → 5 000 |

Nunca sale el número que está justo en medio (45, 350, 2 500), para no depender de la regla de «el 5 sube», que cada libro cuenta a su manera (supuesto).

- **Segundo camino.** Las dos distancias: de 4 620 a 5 000 van 380 y de 4 000 a 4 620 van 620.
- **Errores que se reconocen.** **Siempre hacia abajo** (corta las cifras: 372 → 300), que solo se distingue cuando tocaba subir (comprobado en el escalón 2: cortar acierta en 4 851 de los 9 653 números). **Redondea a otro sitio** (372 → 370 cuando se pedía la centena). Pista: «¿Está más cerca de 300 o de 400? Mira cuánto le falta a cada uno.»
- **Ejemplo resuelto: 4 620 al millar.** Es igual en los dos estilos: de 4 620 a 5 000 van 380; de 4 000 a 4 620 van 620. Está más cerca de 5 000.

#### 14.3.9 Estimar antes de calcular (`estimar-una-cuenta`)

De práctica · Papelería y tablón · se responde eligiendo una de tres.

| Escalón | Qué se estima | Ejemplo |
|---|---|---|
| 1 | El tamaño de una suma de dos números de tres cifras: unos 80, unos 800 o unos 8 000 | 487 + 312 → unos 800 |
| 2 | El tamaño de un producto de dos cifras por una: unos 30, unos 300 o unos 3 000 | 6 × 48 → unos 300 |
| 3 | Un tique de tres líneas: ¿más cerca de 900, de 1 000 o de 1 100? | 195 + 310 + 498 → 1 000 |

Reglas (supuesto, no contadas): en los escalones 1 y 2 las tres opciones van de diez en diez veces; en el 3, de cien en cien, y la suma exacta queda a menos de 30 de la buena.

- **Segundo camino.** La cuenta exacta, que el niño no hace, tiene que caer más cerca de la opción buena que de las otras dos.
- **Errores que se reconocen.** **Un cero de menos** o **un cero de más** (elige la opción de al lado). Pista: «48 se parece a 50. ¿Cuánto es 6 × 50?»
- **Ejemplo resuelto: 6 cajas de 48 lápices.** 48 se parece a 50; 6 × 50 = 300. Son unos 300 (la cuenta exacta da 288).

#### 14.3.10 Sumar y restar 9, 11, 19 y 99 de cabeza (`calculo-mental-por-compensacion`)

De práctica · ronda de obra y Aula · se responde tecleando un número.

| Escalón | Números y reglas | Cuentas posibles | Ejemplo |
|---|---|---|---|
| 1 | Sumar o restar 9 u 11 a un número de dos cifras que no acaba en 0 | 251 | 47 + 9 = 56 |
| 2 | Sumar o restar 19 o 21 a un número de tres cifras | 3 560 | 230 − 19 = 211 |
| 3 | Sumar o restar 99 o 101 a un número de tres o cuatro cifras | 39 398 | 456 + 99 = 555 |

- **Segundo camino.** La cuenta hecha en columna.
- **Errores que se reconocen.** **Compensa al revés** (x = R + 2 o R − 2: 47 + 9 → 58) y **no compensa** (x = R + 1 o R − 1: 47 + 9 → 57). Comprobado: nunca coinciden entre sí ni con la respuesta. Pista: «9 es uno menos que 10. Si sumas 10, te has pasado en uno.»
- **Ejemplo resuelto: 47 + 9.** Es una estrategia de cabeza y se enseña igual en los dos estilos: sumo 10, que son 57, y quito el 1 que me he pasado: 56.

#### 14.3.11 Multiplicar por 10, por 100 y por 1 000 (`multiplicar-por-10-100-y-1000`)

De práctica · Papelería (paquetes de 10 y de 100, cargados en el camión como en «cajas iguales») y ronda de obra · en la Papelería se responde cargando el camión; en la ronda, tecleando un número.

| Escalón | Números y reglas | Cuentas posibles | Ejemplo |
|---|---|---|---|
| 1 | Por 10, un número de dos o tres cifras que no acaba en 0 | 891 | 37 × 10 = 370 |
| 2 | Por 100 un número de dos cifras, o por 1 000 uno de una cifra | 90 | 24 × 100 = 2 400 |
| 3 | Una cifra por una decena completa | 64 | 6 × 70 = 420 |

- **Errores que se reconocen.** **Un cero de más o de menos** (x = R × 10 o R ÷ 10) y **suma en vez de multiplicar** (37 + 10 → 47). Comprobado: nunca coinciden. Pista: «Cada paquete de 10 trae diez. 37 paquetes son 37 decenas.»
- **Ejemplo resuelto: 6 × 70.** 6 × 7 = 42 y se añade el cero de las decenas: 420.

#### 14.3.12 Leer números romanos hasta el XII (`numeros-romanos`)

De práctica · Conserjería (las llaves numeradas) y el reloj de la plaza · se elige entre tres números o se teclea, siempre con la tabla delante (I = 1, V = 5, X = 10).

| Escalón | Qué números | Ejemplo |
|---|---|---|
| 1 | Letras que se repiten: I, II, III y X | La llave lleva grabado un III: el 3 |
| 2 | Letras que se suman: V, VI, VII, VIII, XI y XII | VII: el 7 |
| 3 | Una letra pequeña delante, que se resta: IV y IX | El reloj de la plaza marca el IX: las 9 |

Son los doce números del I al XII: el concepto pide solo reconocerlos, hasta el XII y con la tabla delante (la herramienta del mapa vigila que ningún ejemplo pase del XII).

- **Errores que se reconocen.** **Suma también la que resta** (IV → 6, IX → 11) y **cuenta las letras** (VII → 3; en I, II y III contar las letras da lo mismo y no se distingue). Pista: «Cuando la I va delante de la X, se quita: 10 − 1.»
- **Ejemplo resuelto: IX.** La I va delante de la X, así que se quita: 10 − 1 = 9.

#### 14.3.13 Comprobar una división (`prueba-de-la-division`)

De práctica · papeles con trampa y Aula · se teclea el número; en el escalón 3, además, «¿cuela?» con su número.

| Escalón | Qué se pide | Ejemplo |
|---|---|---|
| 1 | La prueba de una división exacta | 28 ÷ 4 = 7. Compruébalo: 7 × 4 = ☐ (28) |
| 2 | La prueba de una división con resto | 30 ÷ 4 = 7 y sobran 2: 7 × 4 + 2 = ☐ (30) |
| 3 | Un papel de Tachón con una división mal hecha, y corregirla | «50 entre 6 son 8 y sobran 4»: no cuela; sobran 2 |

Los números son los de los escalones 1 y 2 de dividir entre una cifra (supuesto; no contados).

- **Errores que se reconocen.** **Se olvida de lo que sobra** (x = cociente × divisor: 28 en vez de 30) y **suma lo que sobra antes de multiplicar** (x = (7 + 2) × 4 = 36). En el escalón 1 no sobra nada y sale la pista general. Pista: «Lo que sobra también estaba en el montón. Súmalo al final.»
- **Ejemplo resuelto: «50 entre 6 son 8 y sobran 4».** 8 × 6 = 48 y 48 + 4 = 52, que no es 50: no cuela. Bien hecha, 6 × 8 = 48 y de 48 a 50 van 2: son 8 y sobran 2.

#### 14.3.14 Sumar y restar decenas, centenas y millares completos (`sumar-y-restar-con-ceros`)

Previa de 3.º · ronda de obra y Aula · se responde tecleando un número.

| Escalón | Números y reglas | Cuentas posibles | Ejemplo |
|---|---|---|---|
| 1 | Centenas completas, el resultado hasta 999 | 68 | 300 + 400 = 700 |
| 2 | Decenas completas a un número de tres cifras que no acaba en 0 | 14 175 | 356 + 30 = 386 |
| 3 | Centenas completas a un número de cuatro cifras acabado en 00 | 1 575 | 2 000 − 500 = 1 500 |

- **Errores que se reconocen.** **La columna corrida** (356 + 30 → 359 o 656) y **el signo cambiado**. Comprobado: no coinciden nunca entre sí. Pista: «30 son 3 decenas. Van con las 5 decenas.»
- **Ejemplo resuelto: 356 + 30.** 30 son 3 decenas: 5 decenas y 3 decenas son 8. Son 386.

#### 14.3.15 Problema de repartir y de hacer grupos (`problema-de-repartir-y-agrupar`)

Previa de 3.º · tablón · como cualquier problema del tablón, con dos casillas cuando se piden las llenas y lo que sobra. En 4.º **sí se calculan**: en 3.º estas plantillas solo sirven para decidir la operación (apartado 11, punto 2).

| Escalón | Qué situaciones | Plantillas |
|---|---|---|
| 1 | Repartir a partes iguales | `molletes-por-mesa`, `plantones-por-bancal` |
| 2 | Hacer grupos de un tamaño, justos | `bandejas-justas` |
| 3 | Con resto que hay que interpretar: llenas y sobran, o cuántos hacen falta | `bolsas-de-molletes`, `filas-de-sillas`, `cajas-para-todos`, `mesas-para-todos` |

Salen con los números de 3.º, porque es escalón previo.

- **Errores que se reconocen.** **Se olvida de los que quedan** (en «hacen falta», responde la división sin redondear hacia arriba: 23 alumnos y cajas de 6 → 3 en vez de 4) y **sigue a la palabra** (el atajo del apartado 7.5, en las plantillas en que falla). Pista: «Con 3 cajas, ¿tienen lápiz los 23?»
- **Ejemplo resuelto: 25 alumnos y cajas de 12 lápices.** Con 2 cajas hay 24 lápices y falta uno; con 3 hay 36 y llega para todos: hacen falta 3 cajas.

#### 14.3.16 Problema de dos pasos, con pregunta intermedia (`problema-de-dos-pasos-guiado`)

Previa de 3.º · tablón · las mismas ocho plantillas de dos pasos, con los números de 3.º y con ayuda: en el escalón 1, el enunciado trae la pregunta intermedia; en el 2, se elige entre dos planes; en el 3, se ordenan los pasos con clics y se resuelve. Los errores son los de la ficha 14.3.6.

- **Ejemplo resuelto: «El cole compra 3 cajas de 12 lápices y 5 sueltos».** Primero, las cajas: 3 × 12 = 36. Después, todo: 36 + 5 = 41 lápices.

### 14.4 Las 14 que ya estaban en 3.º: qué cambia en 4.º

| Destreza | Papel en 4.º | Qué cambia |
|---|---|---|
| Leer y descomponer números (3.5) | principal | Nada en los números: en 4.º se trabaja y se certifica en su escalón 3, el alto, como en 3.º |
| Comparar y ordenar (3.6) | de práctica | Nada |
| Dar la vuelta (3.17) | principal | Su escalón alto de 4.º: pagan con 20 € o con 50 € una cantidad con céntimos, de 5 € 05 cts a 49 € 95 cts. Son 855 cantidades (contadas) |
| ¿Qué operación es? (3.18) | principal | Los números del tablón de 4.º (tamaños e1, e3 y e4, apartado 14.5) |
| ¿Cuela? (3.20) | de práctica | Su escalón alto de 4.º: una oferta con una multiplicación por dos cifras |
| Leer el reloj y duraciones (3.21) | de práctica | Nada |
| Igualdad con hueco (3.23) | de práctica | Su escalón alto de 4.º: números de tres y cuatro cifras con una cuenta a cada lado («250 + ☐ = 1 000 − 350») |
| Las tablas del 2, 5 y 10 y del 3, 4 y 6 (3.13 y 3.14) | previas | Nada; no suben la nota de 4.º |
| Resta con llevadas (3.10), repartir (3.15), filas por columnas (3.12), vallar (3.22) y problema de un paso (3.19) | previas | Nada; salen con los números de 3.º |

Los escalones altos de 4.º están en el mapa, en el campo `cuarto` del escalón 3 de cada destreza, con su ejemplo comprobado.

### 14.5 El tablón en 4.º

- **Los tamaños.** Cada plantilla trae un cuarto tamaño de números, el **e4**, que es el techo de 4.º. En 4.º, las destrezas propias del curso usan, de menos a más, los tamaños e1, e3 y e4; las previas de 3.º siguen con e1, e2 y e3. La primera vez que una situación le sale a un niño sigue saliendo con números pequeños (`reglas.tamanos_por_curso`).
- **El techo de 4.º** (`reglas.techo_de_las_cuentas_cuarto`): números hasta 9 999; en una multiplicación, uno de los dos números no pasa de 99 (multiplicar por dos cifras); en una división, el divisor es de una cifra, o es 10, o es 12 con un cociente que no pasa de 10, o es una decena completa (20, 30… 90) con un cociente que no pasa de 9, que se saca con la tabla («56 alumnos y 5 maestras en microbuses de 20 plazas»). Dividir entre dos cifras de verdad queda para la ampliación, como dice el concepto.
- **Cinco plantillas nuevas de dos pasos,** para que «problema de dos pasos» tenga plantillas en sus tres escalones: `libros-prestados-y-devueltos`, `hucha-de-la-excursion`, `microbuses-de-la-excursion`, `bolsas-de-dos-hornadas` y `folios-que-quedan`. Con ellas son 45 plantillas. En 3.º no salen en la calle, como las otras tres de dos pasos.
- **Números realistas.** Donde el texto habla de un aula, de una clase o de un curso («en tercero hay…», «la biblioteca del aula»), el e4 se queda en los números del e3, porque 2 325 cuentos en un aula no se los cree nadie y comprobar si un resultado «puede ser» también es currículo (supuesto). Pasa en siete plantillas: `cuentos-nuevos`, `hucha-del-teatro`, `cuentos-para-igualar`, `lechugas-para-igualar`, `cuentos-con-mas`, `molletes-por-mesa` y `cajas-para-todos`. Lo mismo con lo que la panadería del barrio vende, tiene o hornea en un día, porque 1 400 molletes al día no los vende una panadería de barrio: en cinco plantillas más el e4 es el e3 (`molletes-de-hoy`, `molletes-de-ayer`, `molletes-del-horno`, `picos-al-abrir` y `molletes-y-picos`). En `mesas-del-desayuno` el e4 sube el número de mesas (de 15 a 40) y no los niños por mesa, que se quedan de 6 a 10; y en `tizas-y-vuelta` Reme paga con 50 o con 100 €, no con 500. En otras se ha subido el tamaño, pero menos de lo que permite el techo. Aun así, el e3 de la panadería llega a unos 900 molletes vendidos en un día (pregunta 12).
- **En qué destreza sale cada plantilla en 4.º** lo dice el campo `destrezas_cuarto`. La tabla la imprime la herramienta (`--tabla-cuarto`), con un ejemplo de cada una en el tamaño e4:

| Plantilla | «que-operacion-es» | «problema-de-un-paso» | «problema-de-repartir-y-agrupar» | «problema-de-dos-pasos-guiado» | «problema-de-dos-pasos» | «problema-con-el-dato-escondido» | Ejemplo con números de 4.º (e4) | Respuesta |
|---|---|---|---|---|---|---|---|---|
| `cuadernos-vendidos` | escalón 1 | escalón 1 | — | — | — | — | Yoli tenía 2 810 cuadernos y ha vendido 1 859. *¿Cuántos le quedan?* | 951 cuadernos |
| `magdalenas-del-recreo` | escalón 1 | escalón 1 | — | — | — | — | Rafa lleva 310 magdalenas al recreo del cole. Los niños se comen 167. *¿Cuántas magdalenas quedan?* | 143 magdalenas |
| `molletes-del-horno` | escalón 1 | escalón 1 | — | — | — | — | Rafa tenía 181 molletes en el mostrador. Saca 248 del horno para el recreo. *¿Cuántos molletes tiene ahora?* | 429 molletes |
| `cuentos-nuevos` | escalón 1 | escalón 1 | — | — | — | — | En la biblioteca del aula había 272 cuentos. Yoli trae 197 cuentos nuevos. *¿Cuántos cuentos hay ahora?* | 469 cuentos |
| `folios-gastados` | escalón 1 | escalón 1 | — | — | — | escalón 1 | El lunes había 3 907 folios en la conserjería. El viernes Reme cuenta 3 029. *¿Cuántos folios se han gastado?* | 878 folios |
| `hucha-del-teatro` | escalón 3 | escalón 2 | — | — | — | escalón 1 | La clase tenía 177 € en la hucha. Después del teatro tiene 255 €. *¿Cuántos euros ha ganado con el teatro?* | 78 euros |
| `lapices-del-camion` | escalón 3 | — | — | — | — | escalón 2 | Yoli recibe 488 lápices del camión. Ahora tiene 1 922 lápices en la tienda. *¿Cuántos lápices tenía antes?* | 1 434 lápices |
| `picos-al-abrir` | escalón 3 | — | — | — | — | escalón 2 | Rafa ha vendido 214 picos esta mañana. Le quedan 177 en la cesta. *¿Cuántos picos tenía al abrir?* | 391 picos |
| `desayuno-de-dos-cursos` | escalón 1 | escalón 1 | — | — | — | — | En el desayuno del cole hay 70 niños de tercero y 110 de cuarto. *¿Cuántos niños desayunan?* | 180 niños |
| `paquetes-del-camion` | escalón 1 | escalón 1 | — | — | — | — | El camión deja 1 986 paquetes de folios en la papelería y 3 353 en el colegio. *¿Cuántos paquetes ha dejado?* | 5 339 paquetes |
| `plantas-del-huerto` | escalón 1 | escalón 1 | — | — | — | — | En el huerto hay 673 plantas. 506 son lechugas y las demás, tomateras. *¿Cuántas tomateras hay?* | 167 tomateras |
| `rotuladores-en-total` | escalón 3 | — | — | — | — | escalón 3 | Entre el aula y la conserjería hay 1 086 rotuladores en total. En el aula hay 456. *¿Cuántos hay en la conserjería?* | 630 rotuladores |
| `molletes-de-hoy` | escalón 2 | escalón 2 | — | — | — | — | Rafa vendió ayer 568 molletes. Hoy ha vendido 231 más que ayer. *¿Cuántos ha vendido hoy?* | 799 molletes |
| `lapices-de-la-caja-pequena` | escalón 2 | escalón 2 | — | — | — | — | En la caja grande hay 2 958 lápices. En la pequeña hay 1 351 menos que en la grande. *¿Cuántos lápices hay en la caja pequeña?* | 1 607 lápices |
| `molletes-y-picos` | escalón 3 | escalón 2 | — | — | — | — | Rafa ha hecho 292 molletes y 178 picos. *¿Cuántos molletes más que picos ha hecho?* | 114 molletes |
| `folios-de-dos-aulas` | escalón 2 | escalón 2 | — | — | — | — | El aula de tercero ha gastado 4 533 folios y la de cuarto, 754. *¿Cuántos folios menos ha gastado la de cuarto?* | 3 779 folios |
| `molletes-de-ayer` | escalón 3 | — | — | — | — | escalón 3 | Hoy Rafa ha vendido 583 molletes, que son 428 más que ayer. *¿Cuántos vendió ayer?* | 155 molletes |
| `cuadernos-de-cuadros` | escalón 3 | — | — | — | — | escalón 3 | Yoli tiene 3 746 cuadernos de rayas. Son 996 menos que los de cuadros. *¿Cuántos cuadernos de cuadros tiene?* | 4 742 cuadernos |
| `cuentos-para-igualar` | escalón 2 | escalón 2 | — | — | — | — | En el aula de tercero hay 218 cuentos y en la de cuarto, 651. *¿Cuántos cuentos faltan en tercero para tener los mismos?* | 433 cuentos |
| `lechugas-para-igualar` | escalón 2 | escalón 2 | — | — | — | — | El bancal de tercero tiene 58 lechugas y el de cuarto, 27. *¿Cuántas lechugas hay que quitar en tercero para igualarlos?* | 31 lechugas |
| `vasos-de-la-chocolatada` | escalón 2 | escalón 2 | — | — | — | — | Para la chocolatada hacen falta 3 586 vasos. Yoli tiene 3 416 en el almacén. *¿Cuántos vasos faltan?* | 170 vasos |
| `cuentos-con-mas` | escalón 3 | — | — | — | — | escalón 3 | En el aula de cuarto hay 451 cuentos. Si la de tercero recibe 319 más, tendrá los mismos. *¿Cuántos cuentos hay en tercero?* | 132 cuentos |
| `mesas-del-desayuno` | escalón 2 | escalón 3 | — | — | — | — | Hay 36 mesas. En cada mesa desayunan 10 niños. *¿Cuántos niños desayunan?* | 360 niños |
| `bandejas-para-el-cole` | escalón 2 | escalón 3 | — | — | — | — | Rafa hornea 22 bandejas de 16 molletes para el cole. *¿Cuántos molletes hornea?* | 352 molletes |
| `cajas-de-lapices` | escalón 2 | escalón 3 | — | — | — | — | Yoli lleva al colegio 14 cajas de 24 lápices. *¿Cuántos lápices lleva?* | 336 lápices |
| `filas-de-lechugas` | escalón 2 | escalón 3 | — | — | — | — | El huerto tiene 15 filas de lechugas. En cada fila hay 17 lechugas. *¿Cuántas lechugas hay?* | 255 lechugas |
| `tiras-de-farolillos` | escalón 2 | escalón 3 | — | — | — | — | Reme cuelga 39 tiras de farolillos. Cada tira lleva 15 farolillos. *¿Cuántos farolillos cuelga?* | 585 farolillos |
| `paquetes-de-folios` | escalón 2 | escalón 3 | — | — | — | — | Reme guarda 27 paquetes de folios. Cada paquete tiene 250 folios. *¿Cuántos folios guarda?* | 6 750 folios |
| `azulejos-del-zocalo` | escalón 2 | escalón 3 | — | — | — | — | El zócalo del porche tiene 26 filas de 32 azulejos. *¿Cuántos azulejos tiene el zócalo?* | 832 azulejos |
| `precio-de-los-cuadernos` | escalón 2 | escalón 3 | — | — | — | — | Un cuaderno cuesta 2 €. El cole compra 795 cuadernos. *¿Cuántos euros paga?* | 1 590 euros |
| `molletes-por-mesa` | escalón 2 | — | escalón 1 | — | — | — | Rafa reparte 112 molletes a partes iguales entre 7 mesas. *¿Cuántos molletes van a cada mesa?* | 16 molletes |
| `plantones-por-bancal` | escalón 3 | — | escalón 1 | — | — | — | Hay 155 plantones para 5 bancales. Todos los bancales llevan el mismo número de plantones. *¿Cuántos plantones van en cada bancal?* | 31 plantones |
| `bolsas-de-molletes` | escalón 3 | — | escalón 3 | — | — | — | Rafa tiene 823 molletes. Los mete en bolsas de 9. *¿Cuántas bolsas llenas puede vender? ¿Cuántos molletes sobran?* | 91 bolsas y sobran 4 molletes |
| `filas-de-sillas` | escalón 2 | — | escalón 3 | — | — | — | Hay 319 sillas para la plaza. Reme las pone en filas de 8. *¿Cuántas filas completas salen? ¿Cuántas sillas sobran?* | 39 filas y sobran 7 sillas |
| `cajas-para-todos` | escalón 3 | — | escalón 3 | — | — | — | En tercero hay 79 alumnos. Los lápices vienen en cajas de 6. *¿Cuántas cajas hacen falta para que todos tengan lápiz?* | 14 cajas |
| `mesas-para-todos` | escalón 3 | — | escalón 3 | — | — | — | Al desayuno van 267 niños. En cada mesa caben 10. *¿Cuántas mesas hacen falta para que todos se sienten?* | 27 mesas |
| `bandejas-justas` | escalón 3 | — | escalón 2 | — | — | — | El cole pide 384 molletes. En cada bandeja caben 8. *¿Cuántas bandejas llena Rafa?* | 48 bandejas |
| `cuadernos-en-cajas-y-sueltos` | — | — | — | escalón 1 | escalón 3 | — | Yoli lleva al cole 13 cajas de 12 cuadernos. También lleva 79 cuadernos sueltos. *¿Cuántos cuadernos lleva en total?* | 235 cuadernos |
| `mesas-de-dos-cursos` | — | — | — | escalón 1 | escalón 2 | — | Desayunan 92 niños de tercero y 72 de cuarto. En cada mesa caben 6. *¿Cuántas mesas hacen falta para que todos se sienten?* | 28 mesas |
| `tizas-y-vuelta` | — | — | — | escalón 1 | escalón 3 | — | Reme compra 18 cajas de tizas a 4 € cada una. Paga con 100 €. *¿Cuántos euros le devuelven?* | 28 euros |
| `libros-prestados-y-devueltos` | — | — | — | escalón 1 | escalón 1 | — | El lunes había 1 043 libros en la biblioteca del cole. Se prestan 342 y se devuelven 56. *¿Cuántos libros hay ahora?* | 757 libros |
| `hucha-de-la-excursion` | — | — | — | escalón 1 | escalón 1 | — | La clase tenía 628 € en la hucha. Gana 119 € con la obra de teatro y paga 390 € del autobús. *¿Cuántos euros le quedan?* | 357 euros |
| `microbuses-de-la-excursion` | — | — | — | escalón 1 | escalón 2 | — | Van de excursión 193 alumnos y 8 maestras. Los microbuses tienen 40 plazas. *¿Cuántos microbuses hacen falta para que vayan todos?* | 6 microbuses |
| `bolsas-de-dos-hornadas` | — | — | — | escalón 1 | escalón 2 | — | Rafa hornea 316 molletes por la mañana y 476 por la tarde. Los mete todos en bolsas de 8. *¿Cuántas bolsas llena?* | 99 bolsas |
| `folios-que-quedan` | — | — | — | escalón 1 | escalón 3 | — | Yoli prepara 13 paquetes de 100 folios para el cole. Antes tenía 3 131 folios en la tienda. *¿Cuántos folios le quedan?* | 1 831 folios |

- **Los pedidos abiertos** también tienen tamaño e4. En «la merienda», el presupuesto sube a «entre 180 € y 190 €» o «entre 190 € y 200 €». En «mesas iguales» y «un bancal a tu medida» el e4 es igual que el e3, porque con más niños o más lechugas se salen de la pantalla (de 2 a 12 mesas, de 2 a 8 filas).

**Lo que dice la herramienta de la parte de 4.º** (comprobado; apartado 14.6): las 45 plantillas salen en 4.º; se han fabricado y comprobado 9 800 casos en el tamaño e4, con las mismas reglas que en 3.º y con el techo de 4.º; la respuesta mayor es 9 756; cada escalón de cada una de las seis destrezas de problemas de la lista de 4.º tiene plantillas; en «problema de dos pasos» ninguna plantilla se deja resolver con el atajo de la palabra clave, y en «problema con el dato escondido» se dejan solo una de las dos del escalón 1 y una de las ocho del total. En «microbuses de la excursión» nunca sale un número justo de microbuses: si sale justo, quien se olvida de las maestras acierta igual, y esos casos se descartan.

### 14.6 Qué se ha comprobado de la parte de 4.º y cómo

| Qué | Con qué | Resultado |
|---|---|---|
| La lista de 30, su reparto, el capítulo 1, los lugares, las seis formas de responder, los prerrequisitos y que coincide con la del concepto | `comprobar-mapa.js` | Sin errores. 14 en las dos listas y 40 distintas |
| Los escalones altos de 4.º del mapa (dar la vuelta, «¿cuela?», igualdad con hueco) y los ejemplos nuevos o cambiados de las destrezas de 4.º | `comprobar-mapa.js`: límites del ciclo y cuentas recalculadas | Sin errores |
| Los tamaños e4 de las 45 plantillas y de los tres pedidos abiertos | `comprobar-problemas.js` | 9 800 casos en e4, sin errores; con otra semilla y 500 casos por plantilla, también |
| Las comprobaciones nuevas de las dos herramientas (lista de 4.º, techo de 4.º, «cuarto y mitad», estilo del ejemplo, romanos) | Estropeando los datos a propósito | `comprobar-problemas.js --autoprueba`: 43 de 43 detectados (nueve de la parte de 4.º). Mapa: 14 de 14 estropicios detectados, con un programa de usar y tirar que no está en el repositorio |
| Los números de «cuentas posibles», los choques entre errores y los descartes de las fichas 14.3.1 a 14.3.5, 14.3.8, 14.3.10, 14.3.11 y 14.3.14 | Un programa de usar y tirar (en Python; no está en el repositorio) que recorre todas las cuentas de cada escalón o, en las sumas y restas de cuatro cifras, una muestra al azar de 400 000 parejas | Los números de las fichas. Ejemplos resueltos recalculados |
| Las fichas 14.3.3 y 14.3.4 otra vez, escritas de nuevo desde las reglas y las fórmulas tal como están en la ficha; las nueve parejas de don Evaristo de la ficha 3.14 | Otro programa de usar y tirar (en Python), que recorre todas las cuentas | Los recuentos de las dos fichas (126, 522 y 5 526; 640, 6 400 y 9 147), ningún choque entre los dos errores ni con la respuesta, los ejemplos de sus tablas de errores y cuántas veces el segundo error no cabe en cuatro cifras (815 y 2 331). En don Evaristo, ningún choque |

**Lo que no está comprobado:** las reglas de las fichas 14.3.6, 14.3.7, 14.3.9, 14.3.12, 14.3.13, 14.3.15 y 14.3.16 (escritas, no contadas, salvo lo que ya cuenta la herramienta de problemas); que los errores elegidos sean los que de verdad comete un 4.º; que los escalones estén bien graduados; y todo lo que se dice de pantallas.

---

## 15. Fuentes

- Concepto del juego: `apps/matemopolis/diseno/00-concepto.md`, apartados 4, 5, 6.3, 7 («qué pasa al fallar»), 8 y 12.2.
- Mapa de destrezas: `apps/matemopolis/datos/mapa-destrezas.json` y `diseno/02-mapa-de-destrezas.md`.
- Economía (`diseno/01-economia-y-reloj.md`), motor de dominio (`diseno/04-motor-de-dominio.md`), mundo y guion (`diseno/05-mundo-y-guion.md` y `datos/textos-calle-1.json`) y pantallas (`diseno/07-pantallas.md`): para no contradecir lo que ya está escrito.
- `docs/investigacion/mates-didactica-problemas-y-calculo.md`: tipos de problema, datos de dificultad, plantillas ambientadas en el colegio, formatos ABN y modelo de barras.
- `docs/investigacion/mates-ciencia-del-aprendizaje.md`: catálogo de errores (apartado 7), protocolo por respuesta (apartado 4), material concreto y pictórico (apartado 6) y respuestas precipitadas (apartado 8.4).
- Respuestas de Pablo al concepto: `apps/matemopolis/BITACORA.md` (28-11-2026): cálculo tradicional. Decisiones del 29-11-2026: la calle para 3.º y para 4.º, el ejemplo resuelto tradicional con el ABN como opción y «cuarto y mitad» como 750 g.
