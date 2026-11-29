# Matemópolis · 05 · El mundo, los personajes y el guion de la primera calle

**Resumen.** La primera calle se puede contar entera con 355 textos cortos, y aquí están todos: fichas de los personajes, guion literal de los cinco primeros minutos, calendario de las doce jornadas, papeles de Tachón, solar libre, chocolatada, vuelta y timbre y, desde el 29-11-2026, los **seis títulos de calle** con la frase con la que los entrega el dire, el **cartel del taller recomendado** y el **reto con tiempo** (apartados 18 a 20). Ningún bocadillo pasa de doce palabras, ninguna frase de tarea anuncia la operación y todos los números caben en el 2.º ciclo (comprobado con un programa, apartado 15). El dire es el avatar de Pablo y todas sus frases valen para él. Lo que más conviene que Pablo sepa: con la regla «título cuando están abiertos los cinco lugares», el título de la primera calle llega hacia la jornada 4 a 7, no al final de la calle (apartado 18.2).

Todos los textos están también como datos en `datos/textos-calle-1.json` (versión 2), con su clave, quién lo dice y el texto. Este documento y ese archivo dicen lo mismo palabra por palabra (comprobado). El archivo tiene un bloque «textos» con todas las frases y, alrededor, bloques que las ordenan citándolas por su clave: personajes, vecinos, calendario, papeles de Tachón, contrato, solar, chocolatada, volver, resumen del timbre, muestras de tono, listas y, desde la versión 2, títulos por calle y talleres de tarde.

**Los apartados 18 a 20 son del 29-11-2026** y aplican las decisiones 8, 11, 12 y 13 de Pablo (están en `BITACORA.md`). Van al final para no cambiar los números de apartado que ya citan otros documentos.

---

## 1. Cómo leer este documento

**«Comprobado»** quiere decir que se ha contado o calculado con un programa en esta sesión, o que es una cita literal del concepto. **«(supuesto)»** quiere decir decisión de guion sin probar: que una frase haga gracia, que un personaje caiga bien o que una escena se entienda no lo sabe nadie hasta que lo lea una clase. Ninguna frase de este documento la ha leído todavía un niño.

Las frases que vienen tal cual del concepto llevan la marca *(concepto)*. Las demás son nuevas.

**Reglas con las que está escrito todo.** Las siete primeras las vigila un programa; las tres últimas se han repasado a mano.

1. Un bocadillo, un rótulo o una tarea tienen **doce palabras como mucho**. Un botón, seis.
2. Una carta de Tachón o un pedido del tablón tienen **tres frases y treinta palabras como mucho**, con la pregunta en línea aparte.
3. **Nadie anuncia la operación.** En tareas, preguntas, cartas, pedidos, pistas y frases de vecinos no salen las palabras sumar, restar, multiplicar, dividir ni «veces», ni signos de operación. La única excepción es la ronda de obra, que enseña la cuenta desnuda porque el concepto dice que «no finge ser otra cosa».
4. **Sin decimales y sin fracciones escritas.** El dinero va siempre en dos unidades: «3 € 50 cts». Ningún número pasa de 9 999.
5. **Sin reproche al volver.** Ninguna frase dice cuánto tiempo ha pasado ni que se echara de menos a nadie.
6. **Sin moralejas, sin religión y sin tópicos.** Nadie dice «hay que», «debes» ni «lo importante es».
7. **El jugador no tiene género en los textos.** Se le habla de tú y por su alias. En pantalla el carné se titula «Tu carné», no «carné de delegado».
8. **El humor está en las consecuencias y en los mayores, nunca en el fallo del niño.** Cuando el niño falla, el personaje enseña algo (las filas de la bandeja, el plano) y no comenta.
9. **Los vecinos tratan al niño como a un igual.** Le piden cosas, le dan las gracias y le dejan decidir.
10. **Una frase, una idea.** Si hacen falta dos ideas, son dos bocadillos.

**Marcadores.** Algunas frases llevan un hueco entre llaves que el juego rellena. Para contar palabras, cada hueco cuenta por lo más largo que puede llegar a ser.

| Marcador | Qué es | Ejemplo | Palabras que cuenta |
|---|---|---|---|
| `{alias}` | El alias que eligió el niño, de la lista cerrada. | «Lince 7» | 2 |
| `{dire}` | El tratamiento del dire con artículo, en minúscula. | «el dire» | 2 |
| `{Dire}` | El tratamiento del dire con artículo, a principio de frase. | «El dire» | 2 |
| `{cole}` | El nombre que el niño puso al colegio. | «Colegio La Llave Maestra» | 5 |
| `{plaza}` | El nombre de la plaza que ganó la votación. | «Plaza del Timbre» | 5 |
| `{tienda}` | El nombre que el niño puso a una tienda. | «Buenas Migas» | 4 |
| `{lugar}` | Un lugar del mapa, con artículo. | «la Papelería» | 2 |
| `{vecino}` | Un vecino con manía, en minúscula inicial. | «doña Angustias» | 3 |
| `{arreglo}` | El arreglo pequeño que Reme hace por su cuenta. | «un banco» | 2 |
| `{n}` | Un número entero. | «3» | 1 |
| `{a}` | Cuentas acertadas a la primera. | «23» | 1 |
| `{c}` | Cuentas corregidas. | «4» | 1 |
| `{destreza}` | Nombre de una destreza dicho para el niño. Sale del archivo de destrezas, no de este. | «las bandejas de 6» | no se cuenta |
| `{hueso}` | Nombre del hueso del día dicho para el niño. Sale del archivo de destrezas. | «la vuelta cuando hay que pasar de un euro» | no se cuenta |
| `{estreno}` | Lo que se estrenará la próxima vez. | «el horno nuevo de Rafa» | no se cuenta |
| `{titulo}` | El último título de calle que ha ganado el niño (apartado 18). | «Despertador de la calle del Colegio» | 6 |
| `{marca}` | Un tiempo del reto con tiempo, en minutos y segundos enteros; por debajo del minuto, solo segundos («58 s»). | «1 min 12 s» | 4 |
| `{taller}` | El taller que recomienda el maestro, dicho para el niño: el nombre de una destreza (apartado 19). Sale del archivo de destrezas. | «dar la vuelta» | no se cuenta |

`{destreza}`, `{hueso}`, `{estreno}` y `{taller}` no se cuentan porque sus nombres salen de otro archivo, el de las destrezas. Queda como encargo para ese archivo: cada destreza necesita un nombre dicho para el niño, de seis palabras como mucho, que suene bien detrás de «Ya te salen…» y de «Tu hueso de hoy:…».

---

## 2. El mundo de la primera calle, en una página

**Lo que pasó.** El colegio del barrio cerró hace años y detrás fueron bajando la persiana la panadería, la papelería y la frutería. Todo quedó en gris. Llega un dire nuevo, reabre el colegio y le entrega las llaves a quien manda de verdad: el delegado o delegada de clase, que es el jugador. Reme, la conserje, nunca se fue: su ventana es la única luz de la portada.

**Lo que se ve.** Una sola calle andaluza reconocible: el colegio en el centro, con su cancela, su porche y su fuente; albero en el patio, naranjos, toldos y zócalos de azulejo. Alrededor, cinco lugares (Conserjería, Aula, Huerto, Panadería y Papelería), la plaza con el tablón, el buzón y un solar libre, y los talleres de tarde. Al fondo de la calle se ve la Frutería, dormida: es del capítulo siguiente y está ahí para que se note que el barrio sigue.

**Quién quiere el gris (supuesto de guion).** Megagrís S. L. compra barrios dormidos para hacer aparcamientos. Mientras una calle está en gris, a don Próspero Tachón le interesa; en cuanto toma color, se le escapa. Por eso cada inauguración le fastidia el negocio sin que nadie tenga que decirlo, y por eso en esta calle se encapricha del único sitio que sigue vacío: el solar de la plaza.

**Cómo suena.** Vecinos que se conocen de toda la vida y hablan poco y claro. El modelo es el bocadillo de un tebeo, no el cuento: frases de una línea, con una sola idea y, cuando se puede, con un remate. Se dice «el cole», «la seño», «el recreo», «molletes» y «picos», y no se escribe ningún acento imitado.

| Sí | No |
|---|---|
| Refranes arreglados por Reme | Refranes de verdad con moraleja |
| Mayores que se lían y lo reconocen | Mayores que riñen o dan lecciones |
| Manías de vecino que todo el mundo ha visto | Motes, burlas o imitar acentos |
| Un gato que estorba | Una mascota que anima o felicita |
| Un tramposo con corbata que no da miedo | Un malo que asusta o un tonto del que reírse |
| Chocolatada de reapertura, farolillos, banda en el templete | Fiestas religiosas, toros, trajes regionales |
| «Gracias por avisar» | «¡Muy bien!», «¡Tú puedes!», caritas |

---

## 3. Fichas de personaje

Cada ficha trae lo que necesita el dibujante (dos líneas de aspecto y tres gestos, que son las tres imágenes de cada personaje en el inventario de arte), cómo habla y tres frases de muestra. Las frases de muestra son textos reales del juego.


### Reme, la conserje

- **Papel.** Jefa de obras y dueña del reloj, del farol y del timbre. Es quien recibe al niño cada jornada.
- **Aspecto, para el dibujante.** Mujer de unos sesenta años, baja y fuerte, de pelo gris muy corto; mono de trabajo azul remangado, un llavero enorme al cinto y un lápiz en la oreja. Lleva siempre su farol de mano. Brazos en jarras y media sonrisa: manda sin levantar la voz.
- **Tres gestos.** Brazos en jarras; señalando con el lápiz; farol en alto.
- **Cómo habla.** Frases cortas y secas, siempre de tú. Refranes arreglados a su manera. Habla de obras, de llaves y de tiempo. Nunca riñe ni cuenta los días que el niño ha faltado. Le llama por su alias.
- **Tres frases.** «A quien echa una mano, la obra le cunde.» *(concepto)* · «No por mucho mirar se acaba más temprano.» · «Más vale chispa en mano que ciento esperando.»

### El dire

- **Papel.** Es el avatar del maestro de la clase: en la de Pablo, **Pablo con su avatar** (decisión 8, confirmada). Entrega las llaves, cuelga los pedidos del cole en el tablón, aparece en las inauguraciones, entrega el título de cada calle (apartado 18) y firma los carteles de los talleres (apartado 19). Su tratamiento se elige de una lista; nunca lleva nombre escrito.
- **Aspecto, para el dibujante.** Maestro de treinta y tantos años, con chándal y zapatillas porque también da Educación Física; silbato al cuello y una carpeta bajo el brazo. Lleva el llavero del cole en la mano, a punto de entregarlo. Sonrisa franca; se agacha un poco para hablar de tú a tú.
- **Tres gestos.** Entregando el llavero; con la cinta y las tijeras de inaugurar; aplaudiendo.
- **Cómo habla.** De igual a igual, corto y con vocabulario de equipo. Pregunta y da las gracias. Nunca habla de notas, de exámenes ni de portarse bien. Recomienda, nunca manda: sus carteles dicen «No es obligatorio». Sus frases no llevan género, para que valgan con cualquier tratamiento.
- **Tres frases.** «Este cole es tuyo. Ponle nombre.» *(concepto)* · «Tú decides el orden. Yo traigo la cinta.» · «¿Abrimos? Tú cortas. Yo aplaudo.»

### La seño de apoyo

- **Papel.** Es el sistema de ayudas con cara: trae las barras, la recta numérica y los bloques. Pedirle ayuda es lo normal y no resta nada.
- **Aspecto, para el dibujante.** Mujer de unos treinta y cinco años, con peto vaquero y zapatillas y las gafas subidas a la cabeza; tira de un carrito de ruedas lleno de barras de colores y bloques. Del carrito asoma una recta numérica enrollada como una cinta métrica. Se inclina hacia la mesa con gesto de «a ver, enséñamelo».
- **Tres gestos.** Ofreciendo una barra; desenrollando la recta numérica; recogiendo el carrito.
- **Cómo habla.** Pregunta más que afirma. Nunca dice «es fácil» ni «te has equivocado»: ofrece material y otro camino con los mismos números. Ella también usa los bloques.
- **Tres frases.** «¿Lo dibujamos? Traigo las barras.» · «Yo también cuento con bloques. Por eso los llevo.» · «Mismos números, otro camino. ¿Qué sabemos seguro?»

### Rafa, el panadero

- **Papel.** Lleva la Panadería: «el de las bandejas» y «el de la vuelta». Se lía contando, a veces a favor del niño, y agradece que le corrijan.
- **Aspecto, para el dibujante.** Hombre grandullón de unos cuarenta y cinco años, con delantal blanco, harina hasta en las cejas, gorro de tela ladeado y un trapo al hombro. Siempre con una bandeja en las manos. Cejas muy expresivas: se le nota todo en la cara.
- **Tres gestos.** Ofreciendo la bandeja; rascándose la cabeza; brazos abiertos.
- **Cómo habla.** Cercano y exagerado. Habla de sus molletes como si fueran de la familia. Cuando se equivoca lo dice él mismo y da las gracias. Regala cosas sin avisar.
- **Tres frases.** «¿Me echas una mano?» *(concepto)* · «Mis molletes no se venden solos. Bueno, casi.» · «¿Te he dado de más? Gracias por avisar.»

### Yoli, la papelera

- **Papel.** Lleva la Papelería: «el del camión», los lotes y los presupuestos. Es la que pasa las cuentas a limpio.
- **Aspecto, para el dibujante.** Mujer de unos treinta años, con el moño sujeto con dos lápices, gafas de pasta de color y sudadera remangada; riñonera llena de rotuladores y celo. Siempre con una caja a medio abrir. Habla con las manos y le pone etiqueta a todo.
- **Tres gestos.** Señalando una caja; etiqueta en alto; brazos cruzados, satisfecha.
- **Cómo habla.** Rápida y ordenada, con palabras de papelería: pasar a limpio, punto y aparte, etiqueta. Humor de quien lo tiene todo controlado menos una cosa.
- **Tres frases.** «Llega camión. Yo cuento cajas; tú, folios.» · «Eso lo paso a limpio. Siguiente cliente.» · «Aquí todo lleva etiqueta. Hasta la silla.»

### Céntimo, el gato de Reme

- **Papel.** No habla. Es el humor de las consecuencias: duerme en la obra que más prisa corre y se cuela por donde falta valla. Lo que hace lo comenta Reme.
- **Aspecto, para el dibujante.** Gato callejero de pelo color cobre, como las monedas de céntimo; una oreja doblada y la cola en gancho. Cara de pocos amigos que no engaña a nadie. Tres posturas: hecho un rosco, a medio colarse por un hueco y sentado con cara de fastidio.
- **Tres gestos.** Hecho un rosco; a medio colarse; sentado con cara de fastidio.
- **Cómo habla.** Ninguna. Sus tres «frases» son las que Reme dice de él.
- **Tres frases.** «Céntimo duerme en tu obra. Buena señal: corre prisa.» · «Por ahí falta valla. Lo dice el gato.» · «Céntimo se ha sentado en la carta. Opina igual.»

### Don Próspero Tachón, de Megagrís S. L.

- **Papel.** Quiere el barrio para hacer un aparcamiento y en esta calle se encapricha del solar de la plaza. Sabe contar perfectamente: sus «errores» caen siempre a su favor. No da miedo y no hace el ridículo.
- **Aspecto, para el dibujante.** Hombre de unos cincuenta años, alto y estirado; traje, corbata, pelo engominado y maletín, todo gris. La pluma de tachar que asoma del bolsillo es la única cosa con forma llamativa: gorda y con capuchón. Sonrisa de anuncio y tarjeta de visita siempre lista. Cuando lo pillan no se enfada: se recoloca la corbata y saca otro papel.
- **Tres gestos.** Ofreciendo un papel con sonrisa; mirando su reloj con suficiencia; recolocándose la corbata con el papel tachado en la mano.
- **Cómo habla.** De vendedor educadísimo que tutea con confianza: oferta, redondeo, de nada, créeme. Nunca insulta ni amenaza. Escribe más de lo que habla: cartas, carteles y contratos.
- **Tres frases.** «¡Te doy 9 cajas de 100 ladrillos por el solar de la plaza! Es más de lo que vale.» · «Los números no mienten. Para eso estoy yo.» · «Un despiste lo tiene cualquiera. Mañana te mando otro papel.»

**Notas a las fichas.**

- **El dire.** Pablo ha confirmado que el dire es él, con su avatar (decisión 8). El concepto dice que en otra clase su figura y su tratamiento se eligen, pero el inventario de arte cuenta un solo dire en tres gestos. Aquí se describe esa figura única, que es la de Pablo: en La Lupa pidió salir como director, con ropa de deporte porque también da Educación Física (comprobado en el documento de lecciones). Que su avatar aquí sea el mismo de La Lupa es un supuesto y va en las preguntas. Una segunda figura serían tres imágenes más. **Repaso hecho el 29-11-2026:** las 27 frases que dice el dire o que lo nombran (25 suyas y los dos carteles de los talleres) (listadas por un programa) valen dichas por el maestro de la clase: ninguna le pone nombre, ninguna habla de notas ni de portarse bien, y las únicas que hablan de él en primera persona («El Aula es cosa mía», «Encargo la placa hoy mismo») son las de un maestro que organiza su cole.
- **La seño de apoyo.** Si el maestro elige «la seño» como tratamiento del dire, habría dos «seños» en pantalla. Por eso en los textos ella es siempre «la seño de apoyo», con las tres palabras.
- **Tachón.** Tutea, igual que en la frase del concepto. No lleva nada que solo se distinga por el color: su pluma de tachar se reconoce por la forma.
- **Céntimo.** No tiene bocadillos. La acotación de la jornada 11 es lo que se ve, no un texto en pantalla.

---

## 4. Los seis vecinos con manía de la primera calle

Son los clientes habituales: el motor los manda a la cola cuando toca repasar la destreza de su manía. Cada manía corresponde a **una destreza con medalla** de la lista de la primera calle (apartado 12.2 del concepto), porque el vecino pasa a ser amigo, y el lugar gana su placa, cuando esa destreza llega a oro. Solo traen cálculo; los problemas escritos van al tablón.

| Vecino | Su manía | Destreza que representa | Cuándo llega | Placa al llegar a oro |
|---|---|---|---|---|
| Doña Angustias | Paga siempre con el billete más grande que lleva. | Dar la vuelta | Jornada 2 | «Aquí se dan las vueltas mejor que en ningún sitio.» |
| Las mellizas Vega | Se pican entre ellas: lo que pide una, la otra lo pide doble, o en cinco o diez bolsas iguales. | Tablas del 2, 5 y 10 | Jornada 3 | «Aquí nadie se lía con el doble.» |
| Don Evaristo | Lo compra todo por docenas y medias docenas. | Tablas del 3, 4 y 6 | Jornada 3 | «Aquí las docenas salen redondas.» |
| El entrenador Quique | Lo quiere todo para once, y las cosas no vienen de once en once. | Repartir en cajas, con resto | Jornada 4 | «Aquí nadie del equipo se queda sin lo suyo.» |
| Nora, la de «espera, espera» | Cambia el pedido cuando ya está hecho: añade o quita a última hora. | Sumar y restar de cabeza hasta 100 | Con la primera mejora de una tienda (jornada 6 en adelante) | «Aquí los cambios de idea se cuentan al vuelo.» |
| Don Fermín, el tesorero de los vecinos | Lo apunta todo en su libreta y siempre viene a devolver lo que le sobró. | Resta con llevadas hasta 999 | Con la mejora de la otra tienda (jornada 6 en adelante) | «Aquí las cuentas grandes cuadran.» |

Cuatro vienen del concepto con su nombre y su manía. **Nora y don Fermín son nuevos** (supuesto): hacían falta para llegar a seis y para que las dos destrezas de suma y resta tuvieran vecino. **Doña Paca no está en esta calle:** su manía son los medios y los cuartos, que no tienen destreza en la primera calle; se queda para la plaza del Mercado, con la carnicería y la frutería.

**Encaje con el archivo de destrezas.** Cada vecino lleva en los datos el identificador de su destreza en `datos/mapa-destrezas.json`, que escribe otra sección. En ese archivo, hoy, «sumar y restar de cabeza hasta 100» y «resta con llevadas hasta 999» solo salen en la ronda de obra y en el Aula. Si se aceptan Nora y don Fermín, esas dos destrezas pasan a salir también en la Panadería y la Papelería, traídas por ellos, que es justo lo que el concepto pide a un vecino con manía. Es un cambio de una línea en aquel archivo y queda avisado aquí.

Reparto: dos mujeres, dos niñas y tres hombres; de diez a setenta y tantos años; Quique entrena desde su silla de ruedas y nadie lo comenta. Para el dibujante: orígenes variados sin subrayarlos y sin que ningún personaje se defina por eso.


### Doña Angustias

- **Manía.** Paga siempre con el billete más grande que lleva. **Destreza que representa:** dar la vuelta.
- **Aspecto, para el dibujante.** Señora mayor, menuda y muy arreglada, con un bolso enorme agarrado con las dos manos. Su monedero de clic solo tiene billetes; lo abre con mucha ceremonia.
- **Cómo habla.** Preocupada por todo menos por las cuentas, que le encantan vistas despacio.
- **Tres frases.** «Buenos días. Solo llevo un billete de 20.» · «Las monedas pesan mucho. Yo, billetes.» · «Dame la vuelta moneda a moneda. Me gusta verla.»
- **Dentro del ciclo.** Billetes de 5, 10, 20 y 50 €; importes en euros y céntimos, sin decimales.
- **Placa al llegar a oro.** «Aquí se dan las vueltas mejor que en ningún sitio.» *(concepto)*

### Las mellizas Vega

- **Manía.** Se pican entre ellas: lo que pide una, la otra lo pide doble, o en cinco o diez bolsas iguales. **Destreza que representa:** tablas del 2, 5 y 10.
- **Aspecto, para el dibujante.** Dos niñas de diez años, iguales salvo el peinado: una lleva coleta alta y la otra dos trenzas. Chándal del equipo del barrio y mochilas idénticas. Hablan a la vez y cada una señala a la otra.
- **Cómo habla.** Frases que empiezan por «pues yo». Compiten entre ellas, nunca con el niño.
- **Tres frases.** «Lo mismo que mi hermana, pero el doble.» *(concepto)* · «Ella lleva 6. Yo, cinco bolsas como la suya.» · «¿Diez picos? Pues yo, diez bolsas de diez.»
- **Dentro del ciclo.** Productos de las tablas del 2, 5 y 10; el mayor, 10 × 10 = 100.
- **Placa al llegar a oro.** «Aquí nadie se lía con el doble.»

### Don Evaristo

- **Manía.** Lo compra todo por docenas y medias docenas. **Destreza que representa:** tablas del 3, 4 y 6.
- **Aspecto, para el dibujante.** Señor mayor, alto y tieso, con chaleco de punto y gorra; tira de un carrito de la compra de cuadros. Lleva bajo el brazo una huevera de cartón vacía, «por si acaso».
- **Cómo habla.** Solemne y antiguo, de buenos días y por favor. Para él una cosa suelta no es una compra.
- **Tres frases.** «Buenos días. Yo compro por docenas. Siempre.» · «Media docena también es una docena. Media.» · «Dos docenas de magdalenas. Bien contadas, por favor.»
- **Dentro del ciclo.** Una docena son 12 y media docena, 6; una docena se coloca en 3 filas de 4 o en 2 de 6. Hasta 4 docenas (48).
- **Placa al llegar a oro.** «Aquí las docenas salen redondas.»

### El entrenador Quique

- **Manía.** Lo quiere todo para once, y las cosas no vienen de once en once. **Destreza que representa:** repartir en cajas, con resto.
- **Aspecto, para el dibujante.** Hombre de unos treinta y cinco años, en silla de ruedas deportiva, con la sudadera del equipo del barrio y un silbato. Lleva una pizarra de tácticas en el regazo. Brazos fuertes y gesto de ir siempre camino del entreno.
- **Cómo habla.** De entrenador: equipo, banquillo, que nadie se quede sin. La prisa es suya, nunca del niño.
- **Tres frases.** «Entreno al equipo del barrio. Somos once. Siempre once.» · «Botellas en paquetes de 4. ¿Cuántos paquetes para que beban los once?» · «El que sobra, al banquillo. Y el banquillo también merienda.»
- **Dentro del ciclo.** Repartos con divisor de una cifra y la pregunta completa, sin doble lectura: «¿cuántos paquetes hacen falta para que…?».
- **Placa al llegar a oro.** «Aquí nadie del equipo se queda sin lo suyo.»

### Nora, la de «espera, espera» *(nuevo)*

- **Manía.** Cambia el pedido cuando ya está hecho: añade o quita a última hora. **Destreza que representa:** sumar y restar de cabeza hasta 100.
- **Aspecto, para el dibujante.** Mujer de unos cuarenta años, con auriculares al cuello, el móvil en una mano y una bolsa de tela llena de listas tachadas. Un dedo siempre en alto, pidiendo un momento.
- **Cómo habla.** Empieza por «espera, espera» y acaba por «seguro». Se ríe de sí misma.
- **Tres frases.** «Espera, espera. ¿Esto es nuevo? Entonces cambio mi pedido.» · «Ponme 35 sobres. Espera, espera: 8 menos. ¿Cuántos llevo?» · «Eran 40 picos. Espera: 15 más. ¿Cuántos llevo?»
- **Dentro del ciclo.** Sumas y restas de cabeza con resultado hasta 100.
- **Placa al llegar a oro.** «Aquí los cambios de idea se cuentan al vuelo.»

### Don Fermín, el tesorero de los vecinos *(nuevo)*

- **Manía.** Lo apunta todo en su libreta y siempre viene a devolver lo que le sobró. **Destreza que representa:** resta con llevadas hasta 999.
- **Aspecto, para el dibujante.** Hombre de unos setenta años, bajito, con rebeca de coderas y las gafas en la punta de la nariz. Libreta de tapas negras con goma y un bolígrafo colgado del cuello con un cordón.
- **Cómo habla.** Preciso, de números exactos. Dice «apunta» y espera a que se apunte.
- **Tres frases.** «Vengo a devolver lo que me sobró. Apunta.» · «Me llevé 304 sobres y devuelvo 128. ¿Cuántos gasté?» · «En mi libreta no sobra ni una chincheta.»
- **Dentro del ciclo.** Restas con llevadas de números de hasta tres cifras, con cero y sin cero.
- **Placa al llegar a oro.** «Aquí las cuentas grandes cuadran.»

**Cuando llegan de visita y cuando se quedan.** Si una de estas seis destrezas llega a plata entrenando en los talleres de tarde, su vecino aparece en la plaza: «Mira la plaza: ha venido de visita {vecino}.» y «Viene por lo que entrenaste en los talleres de tarde.» Cuando llega a oro: «Hay placa nueva. Y {vecino} ya es de casa.» Las otras cuatro destrezas con medalla no tienen vecino (leer números es el juego de Yoli; las bandejas, el de Rafa; y las dos de problemas son del tablón). Para ellas el oro lo celebra el tendero: «Esto ya te sale. Mi mostrador estrena placa.»

---

## 5. Guion literal de los primeros cinco minutos

Los tiempos son los del concepto (apartado 2.4) y son un supuesto: lo primero que hay que medir con alumnado. Aquí está **cada texto que sale en pantalla**, con sus palabras contadas. Los botones enseñan su tecla.

Hay dos versiones de algunos textos según la tienda que el niño abra primero. En la tabla van las dos.

| Minuto | Qué se ve | Quién | Texto en pantalla | Palabras | Qué hace el niño |
|---|---|---|---|---|---|
| 0:00 | Portada: el barrio entero dormido y en gris, en una sola lámina. Céntimo cruza la calle y en una ventana hay luz. | Juego | «Matemópolis» | 1 | Pulsa «Empezar» o la tecla Intro. |
|  |  | Juego | «El cole y su barrio» | 5 |  |
|  |  | Juego | «Empezar (Intro)» | 2 |  |
| 0:10 | Reme se asoma a la ventana de la Conserjería. Una mano señala el interruptor. | Reme | «¡Por fin alguien con llaves! Dale a la luz.» *(concepto)* | 9 | Un clic. La Conserjería toma color: primera ola de color. |
|  |  | Juego | «Luz» | 1 |  |
| 0:20 | Reme sale a la puerta. | Reme | «Soy Reme, la conserje. Las obras son cosa mía.» | 9 | Nada. El bocadillo se va solo o con un clic. |
| 0:30 | Seis figuritas de delegado en fila. | Reme | «¿Quién eres tú?» *(concepto)* | 3 | Un clic en una figurita, que aparece en la calle. Todavía sin alias. |
|  |  | Juego | «Elige tu figurita» | 3 |  |
|  |  | Reme | «Hecho. Ya se te ve en la calle.» | 8 |  |
| 0:40 | Dos solares, cada uno con su cartel y su precio pintado. Al pulsar uno, su panel con un solo botón. | Reme | «Tienes 80 ladrillos. ¿Qué abrimos primero?» | 6 | Clic en un solar y clic en «Abrir». Primera compra. La otra tienda se queda en gris. |
|  |  | Juego | «Panadería de Rafa · 50 ladrillos» | 5 |  |
|  |  | Juego | «Papelería de Yoli · 50 ladrillos» | 5 |  |
|  |  | Juego | «Abrir» | 1 |  |
|  |  | Reme | «Obra en marcha: 2 minutos. La otra tienda, para luego.» | 10 |  |
|  |  | Juego | «Te quedan 30 ladrillos» | 4 |  |
| 0:55 | El tendero ya despacha en su puesto provisional y tiene un bocadillo. Una mano lo señala (es la única vez). Arriba, la franja de la obra. | Tendero | «¿Me echas una mano?» *(concepto)* | 4 | Clic en el bocadillo, teclea el número y pulsa Intro. La grúa de la franja da un salto y la obra termina: primer acierto con efecto. |
|  |  | Rafa (si abre la Panadería) | «2 bandejas de 5 molletes: ¿cuántos?» *(concepto)* → 10 | 6 |  |
|  |  | Yoli (si abre la Papelería) | «2 cajas de 10 lápices: ¿cuántos lápices?» → 20 | 7 |  |
|  |  | Juego | «Escribe el número y pulsa Intro» | 6 |  |
|  |  | Rafa (si abre la Panadería) | «¡Diez! Mira la grúa: obra terminada.» | 6 |  |
|  |  | Yoli (si abre la Papelería) | «¡Veinte! Mira la grúa: obra terminada.» | 6 |  |
| 1:20 | Primera inauguración: la cinta, el color que sale de la puerta y recorre la fachada, el dire y tres vecinos. | Juego | «Corta la cinta (barra espaciadora)» | 5 | Barra espaciadora para cortar la cinta. |
|  |  | Rafa (si abre la Panadería) | «¡Abierto! Llevaba años con ganas de decirlo.» | 7 |  |
|  |  | Yoli (si abre la Papelería) | «¡Persiana arriba! Qué bien suena eso.» | 6 |  |
|  |  | El dire | «Primera tienda despierta. Y la has abierto tú.» | 8 |  |
|  |  | Juego | «Llegan 3 vecinos» | 3 |  |
| 1:50 | Aparece la lista «Lo siguiente» con una misión corta. Tres clientes fáciles, cada uno con un juego del lugar. | Juego | «Atiende a 3 clientes» *(concepto)* | 4 | Llena bandejas o apila paquetes con clics, pone monedas y ordena tarjetas. Cobra 30 ladrillos. |
|  |  | Rafa (si abre la Panadería) | «3 bandejas de 2 molletes: ¿cuántos van?» → 6 | 7 |  |
|  |  | Rafa (si abre la Panadería) | «Debe 3 € y paga con 5 €.» → 2 € | 6 |  |
|  |  | Rafa (si abre la Panadería) | «10 molletes en bolsas de 5. ¿Cuántas bolsas llenas salen?» → 2 | 10 |  |
|  |  | Yoli (si abre la Papelería) | «Llegan 2 paquetes de 10 folios y 3 sueltos. ¿Cuántos folios?» → 23 | 11 |  |
|  |  | Yoli (si abre la Papelería) | «Ordena estos tres pedidos de menor a mayor.» → 18, 80, 81 (Tarjetas: 81, 18 y 80) | 8 |  |
|  |  | Yoli (si abre la Papelería) | «Debe 4 € y paga con 10 €.» → 6 € | 6 |  |
|  |  | Juego | «Pon la vuelta, moneda a moneda» | 6 |  |
|  |  | Tendero | «Tres clientes atendidos. Toma: 30 ladrillos.» | 6 |  |
| 2:50 | «Lo siguiente» propone la cancela: la primera obra que tarda de verdad. Después, la primera ronda de obra. | Juego | «Arregla la cancela del cole» | 5 | Clic en «Construir» (segunda compra) y en el botón de Reme. Cinco cuentas muy fáciles; cada acierto quita un minuto. |
|  |  | Juego | «Cancela del cole. 60 ladrillos. Tarda 8 minutos.» | 8 |  |
|  |  | Juego | «Construir» | 1 |  |
|  |  | Reme | «Cada chispa le quita un minuto. ¿Me ayudas?» *(concepto)* | 8 |  |
|  |  | Juego | «Échale una mano a Reme» *(concepto)* | 5 |  |
|  |  | Reme | «Una chispa. Un minuto menos de obra.» | 7 |  |
|  |  | Reme | «Ronda hecha. A la cancela le quedan {n} minutos.» | 9 |  |
| 4:00 | Mientras termina la cancela: lista de alias y carné en pantalla. | Reme | «¿Cómo te apunto en el llavero?» *(concepto)* | 6 | Elige un alias y copia el carné en su tarjeta de papel. |
|  |  | Juego | «Elige tu alias» | 3 |  |
|  |  | Juego | «Tu carné» | 2 |  |
|  |  | Juego | «Alias: {alias}» | 3 |  |
|  |  | Juego | «Ordenador n.º {n}» | 3 |  |
|  |  | Reme | «Cópialo en tu tarjeta: alias y número de ordenador.» | 9 |  |
|  |  | Juego | «Ya lo he copiado» | 4 |  |
| 4:50 | La cancela está lista. Al abrirla, el color llega al colegio. Aparece el dire con el llavero. | Juego | «Abre la cancela (barra espaciadora)» | 5 | Barra espaciadora (segunda inauguración) y un clic en un nombre de la lista. |
|  |  | El dire | «Este cole es tuyo. Ponle nombre.» *(concepto)* | 6 |  |
|  |  | Juego | «Elige el nombre del cole» | 5 |  |
|  |  | El dire | «{cole}. Suena bien. Toma el llavero.» | 10 |  |
| 5:00 | Juego libre. «Lo siguiente» enseña la otra tienda, en gris y con su precio. | Juego | «Abre {lugar} · 50 ladrillos» | 5 | Lo que quiera. |
|  |  | Juego | «Te faltan {n} ladrillos» | 4 |  |
|  |  | Reme | «Ya sabes cómo va. El orden lo decides tú.» | 9 |  |

El rótulo «Pon la vuelta, moneda a moneda» acompaña a los dos clientes que pagan («Debe 3 €…» y «Debe 4 €…»).

**La primera ronda de obra.** Son cinco cuentas de 1.er ciclo que tienen que salir bien seguro. Se enseñan desnudas, con su signo, de una en una:

| Cuenta | Respuesta |
|---|---|
| 5 + 5 | 10 |
| 10 − 2 | 8 |
| 4 + 3 | 7 |
| 8 − 4 | 4 |
| 6 + 4 | 10 |

**Si falla la primera cuenta.** No sale ningún cartel rojo. Las bandejas (o las cajas) se ven con sus filas y el tendero dice «Cuéntalos por filas.» *(concepto)* o «Cuéntalos caja a caja.» La obra termina igual, un poco más tarde.

**Lo que suma el guion (comprobado por cálculo).** Nueve respuestas (1 + 3 + 5). Los ladrillos cuadran con las cifras del concepto: 80 − 50 = 30 tras abrir la tienda; 30 + 30 = 60 tras los tres clientes; 60 − 60 = 0 tras la cancela. Por eso «Lo siguiente» enseña la otra tienda con «Te faltan 50 ladrillos»: es la primera resta que el mapa le pone delante sin preguntársela.

**Cuatro cosas que cambian respecto a la tabla del concepto.**

1. La frase de la primera elección medía diecinueve palabras («Tienes 80 ladrillos. ¿Qué abrimos primero, la panadería de Rafa o la papelería de Yoli? Cuesta 50»). Se ha partido: Reme pregunta en un bocadillo y el nombre y el precio van pintados en cada solar, que además es la regla del concepto.
2. La primera cuenta («2 bandejas de 5 molletes») no es una multiplicación para quien viene de 2.º: las dos bandejas se ven enteras y se pueden contar. El 1.er ciclo no tiene tablas en su currículo (comprobado en la lista oficial de saberes).
3. Los tres clientes fáciles son los juegos propios del lugar (bandejas, vuelta con euros enteros y bolsas; o paquetes, ordenar y vuelta), no cuentas sueltas con una frase delante.
4. El texto del carné no promete nada sobre otros ordenadores: solo pide copiar el alias y el número de ordenador.

**Lo que tiene que vigilar el robot** (del concepto): primer acierto con efecto antes del minuto 1; primera inauguración antes del minuto 2; ninguna pantalla de alias, código o explicación por delante; y, añadido aquí, ningún texto de más de doce palabras.

---

## 6. El calendario de las doce jornadas

El concepto promete un estreno en cada jornada. Al escribir las frases se ve que hay **dos clases de estreno**:

- **Los que llegan solos con el calendario de la clase:** una llave, un vecino, un papel de Tachón, una escena. Están garantizados.
- **Los que dependen de lo que haya hecho el niño:** subir el cole de nivel, comprar una mejora, llenar la hucha. No se pueden garantizar sin regalar estrellas o ladrillos.

Por eso cada jornada lleva aquí una columna «llega seguro» y otra «depende del niño», y las frases de la segunda clase se dicen **cuando la cosa pasa**, sea en la jornada que sea. Mientras no pasa, Reme lo dice sin meter prisa. Es una salida conservadora a un hueco del concepto (apartado 16, punto 1).

Otro supuesto: «jornada 5» quiere decir la quinta semana del calendario de la clase, igual que las llaves, para que quien faltó no reciba los estrenos con retraso. Los papeles de Tachón son la excepción: llegan en su orden, uno por jornada jugada, porque algunos se apoyan en el anterior.

| Jornada | Estreno según el concepto | Llega seguro | Depende del niño |
|---|---|---|---|
| 1 | La Conserjería, la primera tienda (a elegir entre dos), la cancela y la figurita propia | Todo: es el guion de los primeros cinco minutos. | Nada. |
| 2 | La otra tienda, el tablón de la plaza y el primer cliente con manía | El tablón y doña Angustias. | Abrir la otra tienda: hay que tener 50 ladrillos. Mientras, se despacha en su puesto provisional. |
| 3 | Las llaves del Aula y del Huerto; primera carta de Tachón | Las dos llaves, las mellizas Vega, don Evaristo y la carta. | Construir el Aula o el Huerto. |
| 4 | El cole sube a nivel 2: segunda cuadrilla | El entrenador Quique y la segunda carta. | Subir de nivel: hacen falta las estrellas y los arreglos. |
| 5 | El solar libre de la plaza: elegir una de tres cosas | La tercera carta, con el plano del solar. | El solar se abre con el nivel 2 del cole. |
| 6 | Primeras mejoras (el horno nuevo); un vecino llega de visita desde los talleres | Las mejoras quedan a la venta; el tique de Tachón. | Comprar una mejora (con ella llegan Nora y don Fermín) y entrenar una destreza hasta plata (con ella llega la visita). |
| 7 | La votación del nombre de la plaza | La urna con 20 papeletas y el pago de Tachón, que esta vez cuela. | Que el niño haga el recuento: si no, lo hace Reme y el nombre sale igual. |
| 8 | Toldos de color y nombre para las tiendas; Tachón planta su cartel en un solar | Los toldos, los nombres y el cartel. | Nada: los toldos y el nombre son gratis. |
| 9 | El cole sube a nivel 3: empieza la preparación de la fiesta | El aviso de obras de Tachón. | Subir de nivel. |
| 10 | Los pedidos grandes de la chocolatada | Los pedidos de la fiesta en el tablón y el regalo de Tachón. | Nada. |
| 11 | Se desmonta el plan de Tachón para este capítulo | La escena del contrato. | Nada: no se puede perder. |
| 12 | La chocolatada; la calle se queda con las luces encendidas | La postal de Tachón. | La fiesta: la hucha tiene que estar llena. |

**Lo que dice cada personaje en cada estreno.**


**Jornada 1. La Conserjería, la primera tienda (a elegir entre dos), la cancela y la figurita propia**

| Cuándo | Quién | Qué dice |
|---|---|---|
| Al sonar el primer timbre | Reme | «Ese es el timbre. El barrio duerme hasta que vuelvas.» |

El resto de la jornada 1 es el guion del apartado 5. Al final, antes del timbre, Reme hace por primera vez su pregunta de siempre: «¿Dejas algo en marcha?» *(concepto)*.

**Jornada 2. La otra tienda, el tablón de la plaza y el primer cliente con manía**

| Cuándo | Quién | Qué dice |
|---|---|---|
| Al entrar | Reme | «Hoy toca la tienda que dejaste para luego.» |
| Al inaugurar la otra tienda, su tendero | Yoli | «¡Persiana arriba! Qué bien suena eso.» |
| (o, si la otra era la Panadería) | Rafa | «¡Abierto! Llevaba años con ganas de decirlo.» |
| En la misma inauguración | El dire | «Dos tiendas abiertas. El cole ya tiene a quién pedir.» |
| Al pulsar el tablón por primera vez | Reme | «Ese es el tablón de la plaza. Ahí cuelgan los pedidos.» |
| A continuación | El dire | «El cole necesita cosas del barrio. Elige un pedido.» |
| Entra doña Angustias | Doña Angustias | «Buenos días. Solo llevo un billete de 20.» |
| El tendero, por lo bajo | Tendero | «Doña Angustias paga siempre con el billete más grande.» |

Doña Angustias es el primer cliente con manía. El tendero la presenta en una frase para que se entienda que su billete grande no es un despiste: es su manera.

**Jornada 3. Las llaves del Aula y del Huerto; primera carta de Tachón**

| Cuándo | Quién | Qué dice |
|---|---|---|
| Al entrar | Reme | «Llaves nuevas: el Aula y el Huerto. Tú eliges el orden.» |
| Al pulsar el Aula | El dire | «El Aula es cosa mía. Mira los carteles de la puerta.» |
| Al pulsar el Huerto | Reme | «El Huerto pide valla. Céntimo ya encontró el hueco.» |
| Entran las mellizas Vega | Mellizas Vega | «Lo mismo que mi hermana, pero el doble.» *(concepto)* |
| Entra don Evaristo | Don Evaristo | «Buenos días. Yo compro por docenas. Siempre.» |
| Aparece el sobre en el buzón | Reme | «Hay carta en el buzón. Sobre gris: mala pinta.» |

En esta jornada llega el papel 1 de Tachón (apartado 7). Céntimo aparece dormido entre los bancales del Huerto en cuanto empieza su obra.

**Jornada 4. El cole sube a nivel 2: segunda cuadrilla**

| Cuándo | Quién | Qué dice |
|---|---|---|
| Cuando el cole sube a nivel 2 | El dire | «El cole sube a nivel 2. Se nota desde la calle.» |
| A continuación | Reme | «Segunda cuadrilla: ya caben dos obras a la vez.» |
| Con dos obras en marcha | Reme | «¿A qué obra le pongo tus chispas? Tú mandas.» |
| Si aún faltan estrellas | Reme | «La segunda cuadrilla espera en la puerta. Sin prisa.» |
| Cartel de la puerta de nivel | Reme | «Te faltan {n} estrellas. Se ganan echando una mano.» |
| Entra el entrenador Quique | Quique | «Entreno al equipo del barrio. Somos once. Siempre once.» |

Llega el papel 2. La frase de las chispas es la primera decisión con dos obras a la vez.

**Jornada 5. El solar libre de la plaza: elegir una de tres cosas**

| Cuándo | Quién | Qué dice |
|---|---|---|
| Cuando se abre el solar | Reme | «El solar de la plaza es tuyo. Cabe una cosa.» |
| Al pulsarlo | Reme | «Quiosco, petanca o templete. Las otras dos ya no caben.» |

Llega el papel 3, que trae el plano del solar. Las frases de cada pieza están en el apartado 8.

**Jornada 6. Primeras mejoras (el horno nuevo); un vecino llega de visita desde los talleres**

| Cuándo | Quién | Qué dice |
|---|---|---|
| Al entrar | Reme | «Ya puedes mejorar las tiendas. Mira el precio en la puerta.» |
| Al inaugurar el horno nuevo | Rafa | «Horno nuevo: pedidos más grandes y un cliente más.» |
| Al inaugurar las estanterías | Yoli | «Estanterías nuevas. Ya sé dónde está todo. Casi todo.» |
| Con la primera mejora entra Nora | Nora | «Espera, espera. ¿Esto es nuevo? Entonces cambio mi pedido.» |
| Con la otra mejora entra don Fermín | Don Fermín | «Vengo a devolver lo que me sobró. Apunta.» |
| Cuando hay visita | Reme | «Mira la plaza: ha venido de visita {vecino}.» |
| A continuación | Reme | «Viene por lo que entrenaste en los talleres de tarde.» |

Llega el papel 4, que no es una carta: es un tique que Rafa le enseña al niño. Nora y don Fermín llegan con las mejoras porque el concepto dice que cada mejora trae un cliente con manía nuevo.

**Jornada 7. La votación del nombre de la plaza**

| Cuándo | Quién | Qué dice |
|---|---|---|
| Al entrar | Reme | «La plaza no tiene nombre. Hay 20 papeletas en la urna.» |
| Botón de la urna | Juego | «Lo calculo yo: el recuento» |
| Si no lo pulsa | Reme | «Si no las cuentas tú, las cuento yo.» |
| Con el resultado | El dire | «Gana {plaza}. Encargo la placa hoy mismo.» |

Llega el papel 5, el primero que cuela. La votación es un botón optativo: el nombre de la plaza sale aunque el niño no cuente.

**Jornada 8. Toldos de color y nombre para las tiendas; Tachón planta su cartel en un solar**

| Cuándo | Quién | Qué dice |
|---|---|---|
| Yoli, en su puerta | Yoli | «Mi tienda quiere nombre y toldo. Elige tú.» |
| Rafa, en la suya | Rafa | «El toldo, del color que digas. El pan no cambia.» |
| Al elegir nombre | Tendero | «{tienda}. Me gusta. Lo pinto en el toldo.» |
| Al mirar la plaza | Reme | «Hay un cartel feo en la plaza. Adivina de quién.» |

El cartel de Tachón es el papel 6. Lo planta por calendario, sin que nada haya colado: esta vez el cartel mismo es el papel.

**Jornada 9. El cole sube a nivel 3: empieza la preparación de la fiesta**

| Cuándo | Quién | Qué dice |
|---|---|---|
| Cuando el cole sube a nivel 3 | El dire | «Nivel 3. Toca preparar la chocolatada de reapertura.» |
| A continuación | Reme | «La hucha de la fiesta está en la conserjería.» |
| La primera vez que rebosa el almacén | Reme | «Lo que no quepa en el almacén va a la hucha.» |
| Si aún faltan estrellas | Reme | «La fiesta espera al nivel 3. No se va.» |

Llega el papel 7: un aviso de que piensa medir el solar el día de la fiesta.

**Jornada 10. Los pedidos grandes de la chocolatada**

| Cuándo | Quién | Qué dice |
|---|---|---|
| Al entrar | El dire | «Los pedidos de la fiesta ya cuelgan del tablón.» |
| Rafa, con bocadillo | Rafa | «Bizcochos para toda la calle. Toca contar bien.» |
| Yoli, con bocadillo | Yoli | «Vasos, servilletas y farolillos. Cada cosa con su número.» |

Llega el papel 8. Los tres pedidos grandes de muestra están en el apartado 9.

**Jornada 11. Se desmonta el plan de Tachón para este capítulo**

| Cuándo | Quién | Qué dice |
|---|---|---|
| Al entrar | Reme | «Tachón está en la plaza. Trae un contrato.» |

La escena entera está en el apartado 7.4.

**Jornada 12. La chocolatada; la calle se queda con las luces encendidas**

| Cuándo | Quién | Qué dice |
|---|---|---|
| Con la hucha llena | Reme | «Hucha llena. Hoy hay chocolatada de reapertura.» |
| Si aún no lo está | Reme | «A la hucha le faltan {n}. La fiesta espera.» |

La escena entera está en el apartado 9.

**Frases que se repiten en todas las jornadas.** No son de ningún estreno: salen cuando toca.

| Quién | Frase | Cuándo, si no es evidente |
|---|---|---|
| Tendero | «¿Me echas una mano?» *(concepto)* |  |
| Reme | «¿Dejas algo en marcha?» *(concepto)* |  |
| Juego | «En dos minutos suena el timbre.» *(concepto)* |  |
| Juego | «Tocar el timbre ya» *(concepto)* |  |
| Juego | «Ayuda» *(concepto)* |  |
| Juego | «Enséñame uno» *(concepto)* |  |
| Juego | «Esto aún no lo hemos dado» *(concepto)* |  |
| Juego | «Léelo con calma.» *(concepto)* | Respuesta errónea dada en menos de un segundo y medio. |
| Juego | «Escribe el número y pulsa Intro» |  |
| Juego | «Pon la vuelta, moneda a moneda» |  |
| Juego | «Corta la cinta (barra espaciadora)» |  |
| Reme | «A quien echa una mano, la obra le cunde.» *(concepto)* |  |
| Reme | «No por mucho mirar se acaba más temprano.» |  |
| Reme | «Más vale chispa en mano que ciento esperando.» |  |
| Reme | «Te faltan {n} estrellas. Se ganan echando una mano.» | Cartel de la puerta de nivel del cole, cuando faltan estrellas. |
| Reme | «Céntimo duerme en tu obra. Buena señal: corre prisa.» |  |
| Reme | «Por ahí falta valla. Lo dice el gato.» |  |
| Reme | «Céntimo se ha sentado en la carta. Opina igual.» |  |
| El dire | «Tú decides el orden. Yo traigo la cinta.» |  |
| El dire | «¿Abrimos? Tú cortas. Yo aplaudo.» |  |
| Seño de apoyo | «¿Lo dibujamos? Traigo las barras.» |  |
| Seño de apoyo | «Yo también cuento con bloques. Por eso los llevo.» |  |
| Seño de apoyo | «Mismos números, otro camino. ¿Qué sabemos seguro?» |  |
| Rafa | «Cuéntalos por filas.» *(concepto)* | Primer fallo en «el de las bandejas»: las bandejas se ven con sus filas. |
| Rafa | «Mis molletes no se venden solos. Bueno, casi.» |  |
| Rafa | «¿Te he dado de más? Gracias por avisar.» | El niño corrige un error de Rafa, también cuando era a su favor. |
| Rafa | «Turno redondo. Toma un banco para la calle.» | Regalo sin avisar tras un turno de cinco a la primera. |
| Yoli | «Llega camión. Yo cuento cajas; tú, folios.» |  |
| Yoli | «Eso lo paso a limpio. Siguiente cliente.» |  |
| Yoli | «Cuéntalos caja a caja.» | Primer fallo en «el del camión»: las cajas se ven apiladas. |
| Yoli | «Aquí todo lleva etiqueta. Hasta la silla.» |  |
| Tendero | «¿La revancha? Mismos pasos, otros números.» |  |
| Tachón | «Un despiste lo tiene cualquiera. Mañana te mando otro papel.» |  |
| Tachón | «Los números no mienten. Para eso estoy yo.» |  |

**Cuando la calle se acaba.** Después de la chocolatada, o cuando ya no queda nada que construir, Reme lo dice sin prometer fechas: «La calle está despierta. La plaza del Mercado todavía duerme.» *(concepto)*

**El título de la calle no va por calendario.** Es de los estrenos que «dependen del niño»: llega cuando abre el último de los cinco lugares, sea la jornada que sea, y la escena está en el apartado 18. Tampoco son de calendario el cartel del taller recomendado (lo pone el maestro cuando quiere) ni la puerta del reto con tiempo (aparece con la primera plata): apartados 19 y 20.

---

## 7. Los papeles de Tachón en el capítulo 1

### 7.1 Cómo funciona un papel

1. **Llega un papel por jornada, como mucho,** y lo abre el niño: el buzón enseña un sobre gris, o hay un cartel en la plaza, o Rafa tiene un tique en la mano. Dura alrededor de un minuto. Las cartas empiezan por «A quien lleva el llavero:» y acaban con la firma «Don Próspero Tachón, Megagrís S. L.»
2. **Siempre hay dos preguntas.** Primero «¿Cuela?» *(concepto)*, con dos botones: «Sí, cuela» y «No cuela». Después, un número: cuánto falta, cuánto es de verdad, cuántos son. El «sí» o el «no» solos no valen nada: lo que cuenta es el número, como manda el concepto.
3. **No todos los papeles son falsos.** De las doce cuentas que presenta Tachón en el capítulo (ocho papeles y las cuatro líneas del contrato), dos son verdad. Así nadie aprende que con Tachón la respuesta es siempre «no»: hay que hacer la cuenta cada vez. En un papel verdadero, el número se pide igual.
4. **Si se le pilla,** el papel tachado va al álbum como trofeo: «Carta tachada, al álbum. De trofeo.»
5. **Si cuela,** Tachón planta en el solar de la plaza su cartel, «Próximamente: aparcamiento» *(concepto)*, hasta la jornada siguiente: «Ha colado. El cartel feo se queda hasta la próxima jornada.» No se pierde nada. A la jornada siguiente: «El cartel feo ya no está. Hacía buen tope de puerta.» Aquí se supone que «colar» es pulsar «Sí, cuela» en un papel con trampa (supuesto).
6. **Si el niño acierta que no cuela pero falla el número,** pasa lo de siempre: Reme enseña su papel o da la pista, el problema se hace más pequeño y lo corregido cobra la mitad. El papel va al álbum igual (supuesto).
7. **Tachón no se enfada nunca.** Su respuesta, cuando la hay, es «Un despiste lo tiene cualquiera. Mañana te mando otro papel.»

Qué paga un papel lo decide la economía; aquí se supone que paga como una cuenta de gestión.

### 7.2 Los ocho papeles y las cuatro líneas del contrato, de un vistazo

| N.º | Jornada | Papel | Número tramposo | La cuenta que lo desmonta | Respuesta |
|---|---|---|---|---|---|
| 1 | 3 | La oferta | 900 ladrillos, presentados como «más de lo que vale» un solar tasado en 1 000 | 9 cajas de 100 son 900; de 900 a 1 000 faltan 100 | No cuela; faltan 100 ladrillos |
| 2 | 4 | El papeleo | 735 ladrillos: se queda 100 de más | 900 menos 265 son 635; la prueba: 735 y 265 hacen 1 000, no 900 | No cuela; serían 635 ladrillos |
| 3 | 5 | La valla | 3 km de valla (cobraría 3 000 ladrillos de transporte) para un solar que se rodea con 40 m | el borde: 12 + 8 + 12 + 8 = 40 m; 3 km son 3 000 m | No cuela; hacen falta 40 m |
| 4 | 6 | El tique | Total de 3 €: le quita 50 cts a Rafa | en céntimos: 120 + 150 + 80 = 350, que son 3 € 50 cts; faltan 50 cts | No cuela; el total es 3 € 50 cts |
| 5 | 7 | El pago | Ninguno: esta vez la cuenta es verdad | 5 monedas de 10 cts son 50 cts | Sí cuela; son 50 cts |
| 6 | 8 | El cartel | «Gana el aparcamiento» porque tiene 6 dibujos, cuando sus dibujos valen 1 y los otros valen 5 | sombra: 4 caritas de 5 son 20; bancos: 3 caritas de 5 son 15; aparcamiento: 6 coches de 1 son 6 | No cuela; sombra, 20 vecinos; aparcamiento, 6 |
| 7 | 9 | El aviso de obras | «Ni dos horas» para un rato que dura dos horas y media | de las 10:00 a las 12:30 van 150 minutos; dos horas son 120 minutos: sobran 30 | No cuela; son 2 horas y 30 minutos |
| 8 | 10 | El regalo | 84 pasteles: el resultado con las cifras cambiadas de sitio | 6 bandejas de 8 son 48 | No cuela; son 48 pasteles |
| 9 | 11 | El contrato, línea 1 | Ninguno: la medida es verdad | 12 + 8 + 12 + 8 = 40 m | Sí cuela; 40 m |
| 10 | 11 | El contrato, línea 2 | Total de 1 000 con tres plazos que solo hacen 750 | 250 + 250 + 250 = 750; faltan 250 | No cuela; son 750 ladrillos |
| 11 | 11 | El contrato, línea 3 | El signo «>» puesto al revés: 205 no es mayor que 250 | 250 menos 205 son 45 | No cuela; faltan 45 plazas |
| 12 | 11 | El contrato, línea 4 | El 30 de febrero, un día que no existe: el plazo no llega nunca | al 30 le sobra un día: febrero llega, como mucho, al 29 | No cuela; febrero tiene 29 días como mucho |

Son **diez trampas y dos verdades** (comprobado). Cada cuenta de la columna «La cuenta que lo desmonta» se ha recalculado con un programa.

### 7.3 Cada papel, con su texto literal


**Papel 1 · La oferta · jornada 3** (carta en el buzón)

- Papel: «¡Te doy 9 cajas de 100 ladrillos por el solar de la plaza! Es más de lo que vale.» *(concepto, con el solar añadido)*
- Reme: «Yo tengo la tasación del solar: 1 000 ladrillos.»
- Preguntas: «¿Cuela?» «¿Cuántos ladrillos faltan?» **Respuesta:** No cuela; faltan 100 ladrillos.
- Pista si hace falta (Reme): «Apila sus cajas: 100, 200, 300… ¿Llegan a 1 000?»
- **Número tramposo:** 900 ladrillos, presentados como «más de lo que vale» un solar tasado en 1 000.
- **La cuenta que lo desmonta:** 9 cajas de 100 son 900; de 900 a 1 000 faltan 100.
- **Dentro del ciclo:** Números de hasta cuatro cifras (el mayor, 1 000). Cajas de 100: orden de magnitud. Sin decimales. Saberes: A.2.1, A.4.2, D.3.3. Destreza de la calle: leer y descomponer números hasta 9 999; comparar y ordenar. Se responde con: elegir entre opciones y teclear un número.
- Si se quita a Tachón: Un vecino trae la oferta de un comprador de fuera por su local.
- Nota: es la frase del concepto, a la que se le ha añadido «por el solar de la plaza» para que la carta se entienda sola.

**Papel 2 · El papeleo · jornada 4** (carta en el buzón)

- Papel: «Segunda oferta: 900 ladrillos. Me quedo 265 por el papeleo. Tú recibes 735.»
- Preguntas: «¿Cuela?» «¿Cuántos ladrillos recibirías de verdad?» **Respuesta:** No cuela; serían 635 ladrillos.
- Pista si hace falta (Reme): «Junta lo que recibes y el papeleo. ¿Sale 900?»
- **Número tramposo:** 735 ladrillos: se queda 100 de más.
- **La cuenta que lo desmonta:** 900 menos 265 son 635; la prueba: 735 y 265 hacen 1 000, no 900.
- **Dentro del ciclo:** Resta de números de tres cifras con llevadas. La comprobación es la prueba de la resta, que el currículo pide. Saberes: A.2.5, A.3.4, A.4.3. Destreza de la calle: resta con llevadas hasta 999; «¿cuela?». Se responde con: elegir entre opciones y teclear un número.
- Si se quita a Tachón: Un presupuesto de Yoli con el descuento mal hecho.


**Papel 3 · La valla · jornada 5** (carta en el buzón, con el plano del solar en cuadrícula)

- Papel: «Te vallo el solar gratis. Solo cobro el transporte: un ladrillo por metro. Son 3 km de valla.»
- Reme: «El solar mide 12 m por 8 m. Mira el plano.»
- Preguntas: «¿Cuela?» «¿Cuántos metros de valla rodean el solar?» **Respuesta:** No cuela; hacen falta 40 m.
- Pista si hace falta (Reme): «Recorre el borde del plano, lado a lado.»
- **Número tramposo:** 3 km de valla (cobraría 3 000 ladrillos de transporte) para un solar que se rodea con 40 m.
- **La cuenta que lo desmonta:** el borde: 12 + 8 + 12 + 8 = 40 m; 3 km son 3 000 m.
- **Dentro del ciclo:** Perímetro por recuento en cuadrícula, sin fórmula de área. De kilómetros a metros es pasar a la unidad más pequeña, y 3 000 no pasa de 9 999. El niño no tiene que hacer la conversión: la dice Reme. Saberes: B.3.3, C.4.1, B.3.1. Destreza de la calle: perímetro en cuadrícula; «¿cuela?». Se responde con: elegir entre opciones y teclear un número con su unidad.
- Si se quita a Tachón: El presupuesto de una valla para el Huerto con la unidad cambiada.
- Nota: Reme remata con «3 km son 3 000 metros. Menuda valla.»

**Papel 4 · El tique · jornada 6** (tique de la Panadería con el total emborronado y reescrito a mano)

- Rafa: «Tachón desayunó aquí y me dejó el tique corregido.»
- Tique: «Mollete: 1 € 20 cts. Zumo: 1 € 50 cts. Magdalena: 80 cts. Total: 3 €. Redondeo yo. De nada.»
- Preguntas: «¿Cuela?» «¿Cuánto es el total de verdad?» **Respuesta:** No cuela; el total es 3 € 50 cts.
- Pista si hace falta (Reme): «Primero los euros. Luego los céntimos.»
- **Número tramposo:** Total de 3 €: le quita 50 cts a Rafa.
- **La cuenta que lo desmonta:** en céntimos: 120 + 150 + 80 = 350, que son 3 € 50 cts; faltan 50 cts.
- **Dentro del ciclo:** Dinero en dos unidades («3 € 50 cts»), con precios que son decenas de céntimos y sin ningún decimal. Saberes: A.5.1, A.2.5. Destreza de la calle: juntar una cantidad con monedas; «¿cuela?». Se responde con: elegir entre opciones y teclear un número con una segunda casilla para los céntimos.
- Si se quita a Tachón: Un tique de la Panadería que Rafa sumó mal con las manos llenas de harina.
- Nota: el total viejo está emborronado y no se puede leer; si se viera debajo del tachón, la respuesta estaría en el papel. Rafa lo agradece: «¿Me faltaban 50 cts? Gracias. Con harina no veo.»

**Papel 5 · El pago · jornada 7** (sobre gris con cinco monedas)

- Papel: «Pago mi deuda con la panadería: 5 monedas de 10 cts. Son 50 cts justos.»
- Preguntas: «¿Cuela?» «¿Cuánto hay en total?» **Respuesta:** Sí cuela; son 50 cts.
- **Número tramposo:** Ninguno: esta vez la cuenta es verdad.
- **La cuenta que lo desmonta:** 5 monedas de 10 cts son 50 cts.
- **Dentro del ciclo:** Monedas de 10 cts y tabla del 10. Saberes: A.5.1, A.3.3. Destreza de la calle: tablas del 2, 5 y 10; juntar una cantidad con monedas. Se responde con: elegir entre opciones y teclear un número.
- Si se quita a Tachón: Un vecino paga una deuda pequeña con monedas iguales.
- Nota: si el niño dice que no cuela, Reme no corrige con un «no»: «Cuéntalo otra vez: esta vez cuadra.» Y al acertar: «Esta cuela. Hasta Tachón acierta cuando le conviene.»

**Papel 6 · El cartel · jornada 8** (cartel plantado en la plaza, con un pictograma)

- Cartel: «Próximamente: aparcamiento»
- Título de la encuesta: «Encuesta Megagrís: ¿qué quiere el barrio en la plaza?»
- Pictograma y lema: «Sombra: 4 caritas. Bancos: 3 caritas. Aparcamiento: 6 coches. ¡Gana el aparcamiento!»
- Letra pequeña: «Cada carita: 5 vecinos. Cada coche: 1 vecino.»
- Preguntas: «¿Cuela?» «¿Cuántos vecinos piden sombra?» «¿Cuántos vecinos piden aparcamiento?» **Respuesta:** No cuela; sombra, 20 vecinos; aparcamiento, 6.
- Pista si hace falta (Reme): «Lee la letra pequeña: no todos los dibujos valen igual.»
- **Número tramposo:** «Gana el aparcamiento» porque tiene 6 dibujos, cuando sus dibujos valen 1 y los otros valen 5.
- **La cuenta que lo desmonta:** sombra: 4 caritas de 5 son 20; bancos: 3 caritas de 5 son 15; aparcamiento: 6 coches de 1 son 6.
- **Dentro del ciclo:** Pictograma con clave, que el currículo nombra. Los dibujos se distinguen por la forma (carita y coche), no solo por el color. Saberes: E.1.1, E.1.4, A.3.3. Destreza de la calle: leer un gráfico; tablas del 2, 5 y 10. Se responde con: elegir entre opciones y teclear dos números.
- Si se quita a Tachón: El tablón de peticiones de los vecinos con dos dibujos de distinto valor.
- Nota: el cartel lleva dos claves distintas en letra pequeña, que es una trampa de gráfico de las de verdad. Se pide el número de las dos filas que importan.

**Papel 7 · El aviso de obras · jornada 9** (aviso pegado en la puerta del cole)

- Papel: «Aviso: el día de la fiesta mido el solar con mis máquinas. De 10:00 a 12:30. Ni dos horas.»
- Preguntas: «¿Cuela?» «¿Cuánto tiempo es de verdad?» **Respuesta:** No cuela; son 2 horas y 30 minutos.
- Pista si hace falta (Reme): «De 10:00 a 12:00, ¿cuántas horas? ¿Y hasta las 12:30?»
- **Número tramposo:** «Ni dos horas» para un rato que dura dos horas y media.
- **La cuenta que lo desmonta:** de las 10:00 a las 12:30 van 150 minutos; dos horas son 120 minutos: sobran 30.
- **Dentro del ciclo:** Horas y minutos y duración de un periodo. Las horas son de mañana, para no depender del reloj de 24 horas. Saberes: B.1.3, B.3.3. Destreza de la calle: leer el reloj y duraciones sencillas. Se responde con: elegir entre opciones y teclear un número con una segunda casilla para los minutos.
- Si se quita a Tachón: El horario de un ensayo de la banda que «dura un momento».


**Papel 8 · El regalo · jornada 10** (tarjeta de invitación)

- Papel: «Megagrís invita a la fiesta: 6 bandejas de 8 pasteles. ¡84 pasteles! A cambio, mi cartel en la plaza.»
- Preguntas: «¿Cuela?» «¿Cuántos pasteles son?» **Respuesta:** No cuela; son 48 pasteles.
- Pista si hace falta (Rafa): «Cuéntalos por filas.»
- **Número tramposo:** 84 pasteles: el resultado con las cifras cambiadas de sitio.
- **La cuenta que lo desmonta:** 6 bandejas de 8 son 48.
- **Dentro del ciclo:** Tabla del 6, con las bandejas dibujadas por filas. Saberes: A.3.3, A.2.5. Destreza de la calle: tablas del 3, 4 y 6; filas por columnas en bandejas. Se responde con: elegir entre opciones y teclear un número.
- Si se quita a Tachón: Un pedido de Rafa apuntado con las cifras al revés.
- Nota: Reme remata con «Les ha dado la vuelta a las cifras. Qué casualidad.»

### 7.4 Jornada 11: cómo se le desmonta el plan

**El plan.** Tachón lleva ocho jornadas mandando papeles para poder decir una cosa: que nadie protestó. Con eso se presenta en la plaza la víspera de la fiesta, con un contrato de cuatro líneas y una pluma.

**La regla principal: no es un examen y no se puede perder.** No hay nota, no hay acta y no hay intentos contados. El contrato cae siempre en esta jornada. Lo que cambia es cuánto de eso ha hecho el niño con sus manos.

**La escena, paso a paso.**

1. Al entrar: «Tachón está en la plaza. Trae un contrato.» La figurita salta a la plaza. Están Tachón, Reme, el dire y los vecinos con manía que ya han llegado.
2. Tachón: «Nadie protestó mis números. El solar ya es casi mío.»
3. Si el niño tiene papeles tachados en el álbum, Reme contesta: «¿Nadie? En este álbum hay {n} papeles tuyos tachados.» Si no tiene ninguno: «Eso se mira línea a línea.»
4. Si algún papel anterior coló, Reme ofrece mirarlo otra vez antes de seguir: «Estos papeles colaron. ¿Los miramos otra vez?» Es optativo y no cambia el final.
5. Tachón enseña el contrato, que se titula «Contrato de Megagrís S. L. por el solar de la plaza», y dice: «Cuatro líneas y una firma. Lee con calma.» No hay ningún reloj en pantalla.
6. El niño repasa las cuatro líneas en el orden que quiera. Cada una funciona como un papel: «¿Cuela?» y su número.

| Línea | Lo que dice el contrato | Segunda pregunta | Respuesta | Lo que se oye después | Dentro del ciclo |
|---|---|---|---|---|---|
| 1 | «El solar mide 12 m por 8 m. Se rodea con 40 m.» | «¿Cuántos metros rodean el solar?» | Sí cuela; 40 m | Reme: «Esa cuela. Medir, sabe medir.» | Perímetro de un rectángulo sobre cuadrícula. Saberes: C.4.1. |
| 2 | «Megagrís paga 3 plazos de 250 ladrillos. Total: 1 000.» | «¿Cuántos ladrillos son los 3 plazos?» | No cuela; son 750 ladrillos | Reme: «Tres plazos de 250 no llegan a 1 000.» | Suma con llevadas de números de tres cifras. Saberes: A.2.5, A.3.4. |
| 3 | «Plazas: 205. Coches del barrio: 250. Como 205 > 250, sobran plazas.» | «¿Cuántas plazas faltan?» | No cuela; faltan 45 plazas | Yoli: «Ese signo está del revés. Lo paso a limpio.» | Comparar dos números de tres cifras con los signos < y >, que el currículo pide. Las cifras son las mismas cambiadas de sitio. Saberes: D.3.3, A.4.2. |
| 4 | «El barrio tiene hasta el 30 de febrero para contestar.» | «¿Cuántos días tiene febrero como mucho?» | No cuela; febrero tiene 29 días como mucho | Reme: «¿30 de febrero? Pues contestamos el 31.» | Medida del tiempo: meses y días del calendario, que es lo que se trabaja en la Conserjería. Saberes: B.1.3. |

7. Cuando las cuatro líneas están repasadas, con o sin ayuda: «Contrato con cuentas falsas no vale. A la papelera.»
8. Tachón se recoloca la corbata: «Esta calle, no. Pero el barrio tiene más calles.» Es el enlace con el capítulo 2.
9. El dire: «El solar de la plaza es del barrio. Y punto.» En el solar aparece una placa: «Solar del barrio. No se vende.»
10. Rótulo: «El contrato tachado va a tu álbum.» Y lo que se ve, sin texto en pantalla: «Céntimo se sube al maletín de Tachón y no se baja.»

**Si el niño se atasca en una línea,** es un fallo como cualquier otro: se ve la consecuencia (Reme saca la cuadrícula, las cajas o el almanaque), viene la seño de apoyo si hace falta y la línea se corrige. Ninguna línea se queda sin tachar.

**Por qué cada línea es la que es.** La primera es verdad, para que también aquí haya que contar y no baste decir «no». La segunda y la tercera repiten trampas de un tipo que el niño ya ha visto (un total que no llega y una comparación del revés), con números nuevos: es repaso, no materia nueva. La cuarta es la que tumba el contrato y es la más fácil de entender a los ocho años: un plazo que acaba un día que no existe.

**Lo que se ha dejado fuera a propósito:** el «Pleno» con acta que el concepto descartó, las letras del rótulo de Megagrís que caían una a una (sería una animación a medida, y el tope de la primera calle es la ola de color) y cualquier recuento de cuántas líneas pilló el niño.

### 7.5 Si Tachón no hace gracia

El concepto pide que se pueda quitar. Cada papel tiene escrita en los datos su versión sin él (un tique de Rafa, un presupuesto de Yoli, el tablón de peticiones). Lo que se perdería es el hilo: la jornada 11 pasaría a ser una jornada normal y haría falta otro estreno para ella.

---

## 8. Las tres piezas del solar libre

El solar de la plaza mide 12 m por 8 m. Se abre cuando el cole sube a nivel 2 y cabe **una** cosa: «El solar de la plaza es tuyo. Cabe una cosa.» y «Quiosco, petanca o templete. Las otras dos ya no caben.»

Las tres piezas cuestan lo mismo, tardan lo mismo y traen lo mismo (supuesto): así no hay una opción «buena» de la que arrepentirse y la elección es de gusto. Lo que cambia es lo que se ve, la frase de Reme, su botón «Lo calculo yo» y lo que pasa allí durante la chocolatada.

| Pieza | Aspecto, para el dibujante | Lo que se nota en la plaza | Reme, al inaugurarla | Su botón «Lo calculo yo» |
|---|---|---|---|---|
| El quiosco | Quiosco redondo de hierro pintado, con tejadillo y persiana; periódicos, cromos del barrio y una silla plegable. | Dos vecinos se paran siempre a leer los titulares. | «Quiosco puesto. Ya hay dónde enterarse de todo.» | «Lo calculo yo: el precio justo»: «El periódico del cole cuesta 1 € 30 cts. Ponlo justo.» → 1 € 30 cts (juntar una cantidad con monedas; 1 € 30 cts son 130 cts) |
| La pista de petanca | Rectángulo de albero de 10 m por 3 m con bordillo de madera, un banco largo y un marcador de pizarra. | Siempre hay dos vecinos jugando y uno opinando. | «Pista de petanca. Aquí se mide hasta el último palmo.» | «Lo calculo yo: el bordillo»: «La pista mide 10 m por 3 m. ¿Cuántos metros de bordillo?» → 26 m (perímetro en cuadrícula; 10 + 3 + 10 + 3 = 26 m) |
| El templete | Templete de música de ocho lados, de hierro y zócalo de azulejo, con tres escalones y atriles. | La banda del barrio ensaya: tres figuritas con instrumento. | «Templete montado. La banda del barrio ya ensaya.» | «Lo calculo yo: el ensayo»: «Ensayo a las 11:30. Dura 45 minutos. Pon el final.» → 12:15 (leer el reloj y duraciones sencillas; de las 11:30 a las 12:00 van 30 minutos, y 15 más: las 12:15) |

Los tres botones son cuentas de gestión como las del concepto: son optativos y, si se acierta, la obra de la pieza empieza con dos minutos hechos (supuesto). Las tres usan destrezas de práctica de la primera calle y formas de responder que ya existen.

Tachón sigue queriendo el solar aunque ya tenga algo encima: su cartel se planta delante de la pieza, no en su lugar.

---

## 9. La chocolatada

**Qué es.** La fiesta del capítulo: la chocolatada de reapertura de la calle. No tiene nada de religioso ni de fecha fija: se celebra que la calle vuelve a estar abierta. Deja una cosa que se queda: las luces de la calle encendidas.

**Cuándo.** El calendario la pone en la jornada 12. El concepto dice además que la fiesta es una obra sin reloj que se llena con la hucha. Aquí se escribe para las dos cosas: la escena empieza cuando la hucha está llena y, si en la jornada 12 aún no lo está, Reme lo dice y no pasa nada: «A la hucha le faltan {n}. La fiesta espera.»

**Las jornadas de antes.** En la 9 aparece la hucha: «La hucha de la fiesta está en la conserjería.» En la 10 cuelgan del tablón los pedidos grandes: «Los pedidos de la fiesta ya cuelgan del tablón.»

**Tres pedidos grandes de muestra.** Son problemas de un paso con números de fiesta. Las plantillas definitivas son de la sección de problemas; estos tres fijan el tono y se han comprobado.

| Enunciado | Pregunta, en línea aparte | Respuesta | Palabras |
|---|---|---|---|
| «Para la chocolatada hacen falta 350 vasos. Yoli tiene 185 en el almacén.» | «¿Cuántos vasos faltan?» | 165 vasos | 16 |
| «Reme cuelga 7 tiras de farolillos. Cada tira lleva 6 farolillos.» | «¿Cuántos farolillos cuelga?» | 42 farolillos | 14 |
| «Hay 50 sillas para la plaza. Reme las pone en filas de 6.» | «¿Cuántas filas completas salen? ¿Cuántas sillas sobran?» | 8 filas y sobran 2 sillas | 20 |

**La escena, en orden.**

| Momento | Quién | Texto |
|---|---|---|
| Al entrar, con la hucha llena | Reme | «Hucha llena. Hoy hay chocolatada de reapertura.» |
| Botón optativo en la plaza | Juego | «Lo calculo yo: los farolillos» |
| Si lo pulsa | Reme | «Redondo, estrella, estrella… ¿Cómo es el farolillo 14.º?» → estrella |
| Los tenderos y los vecinos, cada uno en su sitio, con su bocadillo | Rafa | «Chocolate para toda la calle. Y bizcocho, que no falte.» |
|  | Yoli | «Vasos contados, servilletas contadas. Ya puedo disfrutar.» |
|  | Doña Angustias | «¿Esto no se paga? Menos mal. Solo llevo billetes.» |
|  | Mellizas Vega | «Yo quiero dos bizcochos. ¡Pues yo, el doble!» |
|  | Don Evaristo | «Una docena de bizcochos. Para compartir, se entiende.» |
|  | Quique | «Mis once ya están en la cola. Qué casualidad.» |
|  | Nora | «Espera, espera. ¿Con bizcocho o sin? Con. Seguro.» |
|  | Don Fermín | «Apunto: una chocolatada. No ha sobrado nada.» |
| El dire, en el centro de la plaza | El dire | «Esta calle estaba en gris. La has despertado tú.» |
| Botón grande | Juego | «Enciende las luces (barra espaciadora)» |
| La calle se ve de noche, con todas las luces | Juego | «Las luces de la calle se quedan encendidas.» |
| Solo si la clase usa el cartel | Juego | «Colorea {n} bombillas en el cartel de la clase.» |
| En el buzón, un sobre gris sin pregunta | Tachón | «Buena fiesta. Nos vemos en la plaza del Mercado.» |
| Para cerrar | Reme | «La calle está despierta. La plaza del Mercado todavía duerme.» *(concepto)* |

La serie de los farolillos va por formas, no por colores, como pide el concepto. El farolillo 14.º es una estrella (comprobado: la serie se repite cada tres y el 14.º es el segundo de su grupo).

Según lo que el niño pusiera en el solar, Reme añade una frase: «Hoy el quiosco reparte el periódico de la fiesta.», «Campeonato de petanca. Don Fermín apunta los tantos.» o «La banda toca en el templete. Desafina poco.»

Los vecinos hablan con su manía y ninguno pregunta nada: en la fiesta no hay cuentas, salvo los farolillos, que son optativos.

---

## 10. Volver: lo que dice Reme

Al abrir el juego, Reme dice **una línea de recordatorio** y, si procede, un saludo. Después vienen la inauguración, la caja de la noche y lo nuevo.

El concepto es tajante: nada caduca, nadie echa de menos a nadie y lo único que cuenta los días es el motor de repasos. Las frases de «tras semanas» no dicen cuánto ha pasado: solo insisten en que todo sigue igual, que es lo que necesita oír quien lleva tiempo sin entrar.

| Grupo | Cuándo se dice | Frase de Reme |
|---|---|---|
| Recordatorio | Una obra terminó con el adelanto de la noche. | «Dejaste en obras {lugar}. Ya está.» *(forma del concepto)* |
| Recordatorio | Una obra terminó con el adelanto de la noche. | «Anoche le di 15 minutos a {lugar}. Ha bastado.» |
| Recordatorio | La obra avanzó pero no terminó. | «Anoche le di 15 minutos a {lugar}. Le quedan {n}.» |
| Recordatorio | No había obra en marcha, o ninguna terminó. | «No había obra en marcha. He arreglado {arreglo} por mi cuenta.» |
| Recordatorio | Detrás de la anterior. | «Invita la casa: tus ladrillos siguen enteros.» |
| Recordatorio | Se retoma una jornada cortada. | «La jornada se cortó. Seguimos: quedan {n} minutos.» |
| Siempre | Siempre, igual tras un día o tras un mes. | «La caja de la noche: {n} ladrillos. Recógela.» |
| Siempre | El calendario de la clase ha abierto un lugar. | «Hay llave nueva: {lugar}.» |
| Saludo tras unos días | Vuelve a los pocos días. | «Buenas, {alias}. El barrio se despierta contigo.» |
| Saludo tras unos días | Vuelve a los pocos días. | «Llaves, farol y {alias}. Ya estamos todos.» |
| Saludo tras unos días | Vuelve a los pocos días. | «Persianas arriba, {alias}. Empieza la jornada.» |
| Saludo tras semanas | Vuelve tras semanas. | «Todo está como lo dejaste. Yo solo he barrido.» |
| Saludo tras semanas | Vuelve tras semanas. | «El barrio ha dormido a pierna suelta. Nada se ha movido.» |
| Saludo tras semanas | Vuelve tras semanas. | «Ni una persiana ha cambiado de sitio. Hasta el gato.» |
| Tras el verano | Primera jornada tras el verano. | «Curso nuevo, mismas llaves. El barrio te las guardó.» |
| Tras el verano | Hay medallas «por sacarle brillo». | «Hay medallas con polvo. Con un turno vuelven a brillar.» |
| Casos especiales | El niño va por debajo de las estrellas del calendario. | «Hoy tus estrellas valen doble. Cosas del calendario.» |
| Casos especiales | Partida de rescate. | «Partida nueva con las llaves de la clase. Todo en orden.» |

Palabras que no pueden salir en este grupo y que el programa busca: «por fin», «cuánto tiempo», «echar de menos», «ya era hora», «has faltado», «días sin», «racha». La portada de la primera vez sí dice «¡Por fin alguien con llaves!»: lo dice el barrio, que lleva años cerrado, y no se repite nunca.

---

## 11. El resumen del timbre y el resguardo

El resumen cabe en una pantalla y tiene siempre el mismo orden: cuentas, lo aprendido, **un solo hueso** y lo que viene. No enseña ladrillos, chispas ni estrellas, y el único botón es «Salir».

| Línea | Cuándo sale | Plantilla |
|---|---|---|
| Título | Siempre. | «Ha sonado el timbre.» |
| Cuentas | Dos cuentas o más y al menos dos corregidas. | «Hoy has hecho {n} cuentas: {a} a la primera y {c} corregidas.» *(concepto)* |
| Cuentas | Una sola corregida. | «Hoy has hecho {n} cuentas: {a} a la primera y 1 corregida.» |
| Cuentas | Ninguna corregida. | «Hoy has hecho {n} cuentas, todas a la primera.» |
| Cuentas | Una sola cuenta. | «Hoy has hecho 1 cuenta.» |
| Cuentas | Jornada sin ninguna cuenta. | «Hoy has comprado y paseado. Cuentas, ninguna.» |
| Cuentas | Detrás de la anterior. | «Las estrellas se ganan echando una mano.» |
| Lo aprendido | Una destreza ha subido de medalla. | «Ya te salen {destreza}.» *(concepto)* |
| Lo aprendido | Plata nueva. | «Medalla de plata: {destreza}.» |
| Lo aprendido | Oro nuevo. | «Medalla de oro: {destreza}.» |
| Lo aprendido | Ninguna destreza ha subido. | «Hoy has practicado {destreza}.» |
| Lo aprendido | Estrella de mejora: acertó a la primera el hueso anterior. | «El hueso del otro día ya te sale: {destreza}.» |
| El hueso | Hay hueso (uno solo). | «Tu hueso de hoy: {hueso}.» *(concepto)* |
| El hueso | No hay hueso. | «Hoy no hay hueso: todo salió a la primera.» |
| Lo que viene | Siempre. | «La próxima vez: {estreno}.» *(concepto)* |
| Lo que viene | Ofrecimiento sin insistir. Como mucho una vez por resumen. | «Los talleres de tarde siguen abiertos, si te apetece.» |
| Resguardo de salida | Siempre. | «Copia estas dos líneas en tu resguardo:» |
| Resguardo de salida | Hay hueso. | «Mi hueso de hoy: {hueso}.» *(concepto)* |
| Resguardo de salida | No hay hueso. | «Mi hueso de hoy: ninguno.» |
| Resguardo de salida | Una destreza sigue atascada en la segunda sesión. | «Pide ayuda con: {destreza}.» *(concepto)* |
| Resguardo de salida | El niño usó «Esto aún no lo hemos dado». | «He apartado: {destreza}.» *(concepto)* |
| Botón | Siempre. | «Salir» |

**Tres resúmenes montados con las plantillas.**

*Vera, la jornada del concepto:*

```text
Ha sonado el timbre.
Hoy has hecho 27 cuentas: 23 a la primera y 4 corregidas.
Ya te salen las bandejas de 6.
Tu hueso de hoy: la vuelta cuando hay que pasar de un euro.
La próxima vez: el horno nuevo de Rafa.
Copia estas dos líneas en tu resguardo:
Mi hueso de hoy: la vuelta cuando hay que pasar de un euro.
```

*Dani, que va despacio y lleva dos sesiones atascado en lo mismo:*

```text
Ha sonado el timbre.
Hoy has hecho 14 cuentas: 9 a la primera y 5 corregidas.
Hoy has practicado dar la vuelta.
Tu hueso de hoy: las bandejas de 6.
La próxima vez: el Aula.
Copia estas dos líneas en tu resguardo:
Mi hueso de hoy: las bandejas de 6.
Pide ayuda con: las bandejas de 6.
```

*Quien no ha hecho ninguna cuenta:*

```text
Ha sonado el timbre.
Hoy has comprado y paseado. Cuentas, ninguna.
Las estrellas se ganan echando una mano.
La próxima vez: el tablón de la plaza.
```

El tercero dice lo que ha pasado y cómo se ganan las estrellas, sin adjetivos. Es el «cartel honesto» del concepto llevado al timbre.

**Lo que el timbre nunca dice** (decisiones 11, 12 y 13): ni el título de calle, ni el cartel del taller recomendado, ni el reto con tiempo o su marca. La línea de los talleres es la de siempre y no nombra el reto: el concepto prohíbe ofrecerlo en el resumen del timbre.

---

## 12. Dos muestras de tono para elegir

La misma escena escrita de dos maneras: **la primera inauguración** (minuto 1:20 de la primera jornada) y **la primera carta de Tachón** (jornada 3). Las cuentas son idénticas; solo cambia cómo suena. Es para que Pablo y tres o cuatro alumnos elijan viéndolas, junto con el dibujo de Tachón del lote de prueba.

| Quién | A · Vecindario amable | B · Más actual y con más tensión |
|---|---|---|
| **La primera inauguración** |  |  |
| Rótulo | «Corta la cinta (barra espaciadora)» | «Corta la cinta (barra espaciadora)» |
| Rafa | «¡Abierto! Llevaba años con ganas de decirlo.» | «Años con la persiana bajada. Se acabó.» |
| Reme | «A quien echa una mano, la obra le cunde.» | «Dos despiertos. Quedan veintiuno en gris.» |
| El dire | «Primera tienda despierta. Y la has abierto tú.» | «Esto ya no hay quien lo pare.» |
| Rótulo | «Llegan 3 vecinos» | «+3 vecinos» |
| **La primera carta de Tachón** |  |  |
| Reme, ante el buzón | «Hay carta en el buzón. Sobre gris: mala pinta.» | «Sobre gris. Sin sello. Lo han traído en mano.» |
| La carta | «¡Te doy 9 cajas de 100 ladrillos por el solar de la plaza! Es más de lo que vale.» | «Sé que tienes las llaves. Yo tengo cajas: 9 de 100 ladrillos por el solar. Es más de lo que vale.» |
| Posdata | (no hay) | «P. D.: Todo lo gris de este barrio será mío.» |
| Firma | «Don Próspero Tachón, Megagrís S. L.» | «P. T. · Megagrís S. L.» |
| Reme | «Yo tengo la tasación del solar: 1 000 ladrillos.» | «Megagrís. Los del aparcamiento. Tasación: 1 000 ladrillos.» |
| Preguntas | «¿Cuela?» | «¿Cuela?» |
|  | «¿Cuántos ladrillos faltan?» | «¿Cuántos ladrillos faltan?» |
| Reme, si se le pilla | «Carta tachada, al álbum. De trofeo.» | «Tachada. Primer trofeo. No será su última carta.» |
| Tachón, después | «Un despiste lo tiene cualquiera. Mañana te mando otro papel.» | «Bien visto. Tengo más papeles. Muchos más.» |

**En qué se diferencian.**

- **A, vecindario amable.** Los vecinos están contentos y lo dicen. Tachón es un pesado educado que firma con todas sus letras. El humor es de remate.
- **B, más actual y con más tensión.** Frases más secas. Reme lleva la cuenta de lo que queda en gris (veintiuno de veintitrés lugares, comprobado), así que la meta grande está en cada inauguración. Tachón firma con iniciales, no usa sello y deja posdatas: no asusta, pero va en serio. Cada papel deja un cabo suelto para la próxima vez.

Ninguna de las dos mete prisa, ni reloj, ni se ríe del niño. La tensión de B está en lo que quiere Tachón, no en lo que puede perder el jugador, que sigue siendo nada.

**Qué preguntar a los alumnos (supuesto):** «¿Cuál leerías entera?», «¿Cuál de los dos Tachón te da más ganas de pillarlo?» y «¿Hay alguna frase que te suene a libro de texto?».

**El resto del documento está escrito en A,** quitándole todo lo que pudiera sonar ñoño, porque es la que menos arriesga hasta que alguien elija. Si gana B, cambian tres grupos de textos y nada más: lo que dice Reme en las inauguraciones (pasa a contar lo que queda en gris), las cartas de Tachón (iniciales y posdata) y la frase de despedida de cada papel. Las tareas, las cuentas y el calendario no se tocan.

Aquí no se ha metido ningún guiño a memes ni a juegos de moda, aunque a Pablo le gustaron en La Lupa: caducan en meses y el alumnado es más pequeño. Va como pregunta.

---

## 13. Los capítulos 2 a 6, en una línea

Una frase para la calle y otra para lo que trama Tachón. Son un supuesto de guion: sirven para saber que el hilo aguanta seis calles y que todas sus trampas caben en el ciclo, no para escribirlas ya.

| Cap. | Zona | La calle, en una línea | Lo que trama Tachón y cómo se le desmonta |
|---|---|---|---|
| 2 | La plaza del Mercado | El cole abre su comedor y la plaza vuelve a oler a fruta: se pesa, se parte y se ahorra para el mercadillo. | Tachón quiere el sitio del mercadillo. Trae pesas que marcan un kilo y pesan 900 g y una tómbola «en la que siempre toca». Se le desmonta pesando sus pesas en la balanza de Carmela y contando a la vista las bolas de su bombo. |
| 3 | El patio y los oficios | Se pinta la pista, se arma la biblioteca y el zócalo de azulejos lo diseña quien lleva el llavero. | Tachón dice que al patio «le sobra sitio». Sus planos cambian metros por centímetros. Se le desmonta midiendo su propio plano con la cinta de Encarni: en sus plazas de 150 cm no cabe un coche de 4 m. |
| 4 | La calle Ancha | Vuelve el autobús, abre el ultramarinos y el carnaval se programa paso a paso. | Tachón quiere quitar la parada porque «el autobús no pasa nunca». Reparte horarios con saltos trucados y ofertas de tres por dos que salen más caras. Se le desmonta siguiendo su horario minuto a minuto con Rocío, la conductora. |
| 5 | La plaza del Ayuntamiento | El barrio vota, mide la lluvia y el agua que gasta, y se va de excursión con la bandera verde. | Tachón lleva al pleno dos gráficos que no se pueden comparar y un recuento de votos que no suma. Se le desmonta recontando las papeletas delante de todos y dibujando sus dos gráficos con la misma medida. |
| 6 | La Feria | Con todo el barrio encendido se monta la feria: casetas con presupuesto, tómbolas que se comparan y fuegos simétricos. | Última jugada: «el aparcamiento de la feria», con una tómbola más difícil de lo que anuncia y un presupuesto hinchado. Al desmontárselo, su solar acaba de aparcabicis, que es lo único que el barrio le pide. |

En todos se repite el esquema de la primera calle: Tachón se encapricha de un sitio concreto, manda papeles con números tramposos del tipo de matemáticas de esa calle, y hacia el final se le desmonta con sus propios números. El final del capítulo 6 (un aparcabicis) va como pregunta.

---

## 14. Las listas cerradas

El juego no admite texto libre, así que todo nombre se elige de una lista. Están completas en el archivo de datos.

**Cuarenta alias de delegado.** Un animal y un número. El número va pegado al animal y no se elige aparte: así nadie puede poner «su» número de lista. Son animales de aquí, con nombres de una sola palabra, y se han quitado los que sirven para meterse con alguien (tortuga, lirón, burro y parecidos). Ningún número es 1, 3, 4, 13, 67 ni 69, y ninguno pasa de 99.

Lince 7 · Búho 12 · Nutria 25 · Gineta 31 · Camaleón 18 · Vencejo 44 · Abejaruco 53 · Halcón 9 · Lechuza 36 · Garza 62 · Cigüeña 15 · Delfín 28 · Orca 71 · Erizo 46 · Tejón 58 · Ciervo 23 · Gamo 84 · Azor 39 · Ardilla 16 · Corzo 92 · Lobo 27 · Zorro 65 · Cernícalo 48 · Milano 73 · Mochuelo 34 · Autillo 81 · Golondrina 19 · Grulla 56 · Lagarto 42 · Tritón 87 · Libélula 21 · Mariposa 75 · Luciérnaga 38 · Grillo 63 · Cachalote 94 · Calamón 52 · Águila 11 · Salamanquesa 29 · Jilguero 77 · Petirrojo 45

Se propone (supuesto) que la pantalla ofrezca seis alias al azar de los que queden libres en ese ordenador, en vez de los cuarenta.

**Doce nombres de colegio.** Todos empiezan por «Colegio» y están hechos con cosas del propio juego, para que no coincidan con un centro de verdad. Tres búsquedas en la web con los doce nombres y con «Megagrís», hechas en esta sesión, no han encontrado ningún colegio ni ninguna empresa que se llame así. No es una consulta al registro oficial de centros, así que sigue siendo un supuesto.

Colegio La Llave Maestra · Colegio El Farol Encendido · Colegio La Cancela Verde · Colegio El Recreo Largo · Colegio Chispa y Ladrillo · Colegio El Gato Céntimo · Colegio La Ola de Color · Colegio Azulejo y Tiza · Colegio Los Toldos Nuevos · Colegio El Timbre de Reme · Colegio Calle Despierta · Colegio Las Buenas Cuentas

**Ocho nombres de plaza para la votación.**

Plaza de los Naranjos · Plaza del Timbre · Plaza del Azahar · Plaza Despierta · Plaza del Gato Céntimo · Plaza de las Cuatro Farolas · Plaza del Recreo · Plaza de los Colores

Se propone (supuesto) que en cada partida salgan a votación cuatro de los ocho, para que el recuento de veinte papeletas sea cómodo y las plazas de dos niños no se llamen igual.

**Ocho nombres por tienda.** En la primera calle solo hay dos tiendas con nombre y toldo: la Panadería y la Papelería.

- Panadería: El Horno de Rafa · Buenas Migas · La Bandeja Llena · El Pico de Oro · Pan de Barrio · La Hornada · Molletes Rafa · El Mollete Madrugador
- Papelería: Papelería Yoli · Punto y Aparte · El Sacapuntas · Folio y Medio · La Tinta Fina · El Lápiz Afilado · Mil Folios · A Limpio

**Tratamientos del dire.**

«el dire» (por defecto) · «la dire» · «el profe» · «la profe» · «el maestro» · «la maestra» · «la seño» · «el director» · «la directora». Las frases que lo nombran usan un marcador, y las que dice él no llevan género, así que todas valen con cualquiera de los nueve.

---

## 15. Comprobaciones hechas en esta sesión

Salvo la última fila, todo lo de esta lista se ha ejecutado con un programa sobre el archivo `datos/textos-calle-1.json` ya escrito, y el programa se ha probado antes con textos malos a propósito para ver que los detecta. El programa no forma parte de esta entrega: conviene convertirlo en prueba automática del juego.

**Segunda pasada, 29-11-2026 (versión 2 del archivo, con los apartados 18 a 20).** Se ha escrito otro programa con las mismas reglas, se ha probado con un texto malo a propósito (detectó los nueve fallos que llevaba) y se ha pasado por el archivo entero, no solo por lo nuevo. Las filas marcadas *(29-11)* son de esta pasada; las marcadas *(28-11)* son de la primera versión y no se han vuelto a ejecutar.

| Qué se ha comprobado | Resultado |
|---|---|
| Los dos archivos dicen lo mismo | *(29-11)* Los 355 textos del archivo de datos (309 de antes y 46 nuevos) aparecen palabra por palabra en este documento; ninguna clave está repetida |
| Tope de doce palabras en bocadillos, rótulos y tareas | *(29-11)* El bocadillo más largo tiene 12 palabras; el rótulo, 11; la tarea, 12; el resumen, 12. De lo nuevo, lo más largo es la frase del dire de la calle 5 (12) y el resultado del reto (11). Ningún texto pasa de su tope |
| Tope de treinta palabras y tres frases en cartas y pedidos | *(29-11)* La carta más larga tiene 21 palabras; el pedido más largo, sin su pregunta, 13 (con ella, 20, contado el 28-11). Ninguno pasa de tres frases (el tique y el pictograma son listas y se cuentan aparte) |
| Ninguna frase de tarea anuncia la operación | *(28-11)* 94 frases revisadas (tareas, preguntas, cartas, pedidos, pistas y frases de vecinos). *(29-11)* 138 frases revisadas: tareas, preguntas, cartas y pedidos, más todo lo de la vuelta, el timbre, los títulos, los talleres y el reto. Ninguna tiene sumar, restar, multiplicar, dividir, «veces», un signo de operación ni «número por número» |
| Sin reproche al volver, en el timbre ni en los talleres | *(29-11)* 86 frases revisadas (vuelta, timbre, títulos, talleres y reto): ninguna tiene las palabras prohibidas |
| El cartel no lleva fecha ni «pendiente»; el reto no compara | *(29-11)* Ningún texto de los talleres tiene «fecha», «pendiente», «hecho», «plazo», «hasta el», «porque» ni «nuevo». Ningún texto del reto tiene «clase», «compañero», «los demás», «otros», «clasificación», «puesto», «récord» ni «ganador» |
| Sin decimales, sin fracciones escritas y sin pasar de 9 999 | *(29-11)* Ningún texto tiene una coma o un punto entre cifras ni una barra de fracción. El número más alto que aparece es 3 000. Los tiempos del reto van en minutos y segundos enteros |
| Sin moralejas, religión ni tópicos | *(29-11)* «hay que», «debes», «tienes que» y «lo importante es» no aparecen en ningún texto. *(28-11)* El resto de la lista de vigilancia |
| Género del jugador | *(28-11)* La lista de palabras con género solo salta en «Campeonato», que no va por el jugador. *(29-11)* En los títulos, los talleres y el reto no salta ninguna; los seis títulos son nombres de cosas. Repasado además a mano |
| Las cuentas | *(28-11)* 58 cuentas recalculadas: las de los doce papeles, las tres del solar, las de los vecinos, las de los pedidos, las de los cinco primeros minutos y la primera ronda. *(29-11)* Las 53 «expresion» que guarda el archivo dan su «valor» con Python y con Node, y ninguna pasa de 9 999. Lo nuevo no tiene cuentas: la única es la del reto (1 min 5 s son 65 segundos, menos que 72), hecha a mano en el apartado 20.4 |
| Las mismas cuentas, con otro programa | *(28-11)* Las 58 expresiones se han vuelto a evaluar con Node y dan lo mismo |
| Las trampas | *(28-11)* 10 trampas y 2 papeles que cuelan. Hacían falta ocho trampas como mínimo |
| Los saberes citados existen | *(28-11)* Los 14 códigos que se citan en los papeles están en la lista oficial de 68 saberes del ciclo |
| Las listas | *(28-11)* 40 alias con 40 animales y 40 números distintos (del 7 al 94); 12 colegios, 8 plazas y 8 nombres por tienda, sin repetidos; 9 tratamientos. *(29-11)* Seis títulos, uno por calle, sin repetidos |
| Los marcadores | *(29-11)* Cada marcador que sale en un texto está declarado (18, con los tres nuevos), y `{titulo}` (6 palabras) no es menor que el título más largo. Todas las claves que citan los bloques existen en «textos» |
| Las fichas y el calendario | *(28-11)* 13 fichas con dos líneas de aspecto y tres frases que existen; seis vecinos; doce jornadas del 1 al 12 |
| El archivo se puede leer | *(29-11)* Se abre sin error con Python y con Node, y las pruebas del juego, que lo leen, siguen pasando (`node --test pruebas/*.test.js`: 368 pasan, ninguna falla) |
| El dire es el avatar del maestro | *(29-11)* Las 25 frases del dire y los dos carteles que lo nombran, listados con un programa y leídos uno a uno: ninguno le pone nombre ni habla de notas |
| Encaje con el archivo de destrezas | *(28-11)* Los 14 identificadores de destreza y las 6 formas de responder que se citan existen en datos/mapa-destrezas.json y están marcados allí como de la primera calle, tal como estaba ese archivo al cerrar esta sección |
| Nombres inventados | *(28-11)* Tres búsquedas en la web con los doce nombres de colegio y con «Megagrís» no devuelven ningún centro ni empresa con ese nombre. Es una búsqueda general, no un registro oficial |

**Lo que el programa no puede decir:** que las frases hagan gracia, que el tono sea el bueno, que un niño de ocho años entienda «tasación», «papeleo» o «plazo» (son las tres palabras más difíciles de los papeles de Tachón; van siempre pegadas a un número), ni que los nombres propuestos no existan ya en algún sitio.

---

## 16. Lo que no encajaba del concepto y la salida que se ha tomado

Ninguna de estas salidas cambia una decisión del concepto; todas eligen la lectura que menos toca.

| N.º | Lo que dice el concepto | Por qué no encaja | Salida tomada |
|---|---|---|---|
| 1 | Cada jornada tiene un estreno garantizado (6.2), y entre ellos están subir el cole a nivel 2 y 3, las primeras mejoras, el vecino de visita y la chocolatada. | Esos cinco dependen de las estrellas, los ladrillos, el entrenamiento o la hucha de cada niño. No se pueden garantizar por calendario sin regalarlos. | Cada jornada tiene además algo que sí llega solo (un vecino, un papel, una llave). Las frases de nivel, mejora, visita y fiesta se dicen cuando la cosa pasa. La simulación tendrá que decir cuántos niños llegan a tiempo. |
| 2 | El calendario habla de «jornada 1, 2, 3…». | No dice si es la semana de la clase o la jornada que lleva jugada cada niño. Las llaves van por semana de la clase. | Los estrenos van por semana de la clase, como las llaves. Los papeles de Tachón van en su orden, uno por jornada jugada. |
| 3 | Tachón se encapricha del solar de la plaza (2.1 y 6.4) y en la jornada 8 planta su cartel «en un solar». | El solar libre se puede construir desde la jornada 5: en la 8 puede tener ya un quiosco encima. | Tachón quiere el solar de la plaza todo el capítulo, esté vacío o no. Su cartel se planta delante de la pieza. |
| 4 | Los vecinos con manía «son seis por calle» y el concepto nombra cinco; entre ellos, doña Paca con sus medios y cuartos. | Faltaba uno, y las fracciones no tienen destreza en la primera calle (12.2). | Doña Paca pasa al capítulo 2. Se añaden Nora y don Fermín, con nombres propuestos, para la suma y la resta. |
| 5 | Al llegar a plata entrenando «un vecino viene de visita» y al oro «se queda a vivir» (5); la población «no depende de lo que sabe cada uno» (6.4). | Las dos frases chocan si el vecino que se queda cuenta en la placa. Además hay diez destrezas con medalla y solo seis vecinos. | El vecino de visita es uno de los seis con manía y no cuenta en la placa de población. Las cuatro destrezas sin vecino las celebra el tendero. |
| 6 | La frase de la primera elección de tienda (2.4) y la regla de doce palabras por instrucción (2.4). | La frase tiene diecinueve palabras. | Se parte: Reme pregunta y el nombre y el precio van pintados en cada solar. |
| 7 | El maestro elige «el tratamiento y la figura del dire» (9); el inventario de arte cuenta un dire en tres gestos (12.3). Uno de los tratamientos es «la seño». | Con una sola figura no hay nada que elegir, y «la seño» se confunde con «la seño de apoyo». | Se describe una figura. La seño de apoyo se llama siempre así, con las tres palabras. Una segunda figura serían tres imágenes más. |
| 8 | Tachón «hace trampas a sabiendas» (6.4): se entiende que todo papel suyo lleva trampa. | El niño aprendería que con Tachón la respuesta es siempre «no», y el propio concepto avisa de ese riesgo en la rutina «la trampa del día». | Dos de los doce papeles dicen la verdad, y en todos se pide el número. |
| 9 | El tope de animaciones de la primera calle es la ola de color (10); en la portada «Céntimo cruza la calle» y la grúa «da un salto» (2.4). | Son dos movimientos más. | Céntimo cambia de postura y de sitio sin animación entre medias, y la grúa es parte de la franja, que se dibuja por código. |
| 10 | El carné se llama «carné de delegado» (2.4) y el juego no sabe si quien juega es niño o niña. | El texto en pantalla le pondría género al jugador. | En pantalla se titula «Tu carné». El nombre interno no cambia. Ningún otro texto lleva género. |
| 11 | Las dos primeras jornadas empiezan «por cuentas del curso anterior» (2.4) y la primera cuenta es «2 bandejas de 5 molletes». | El 1.er ciclo no tiene multiplicación ni tablas en su currículo. | Se mantiene la frase del concepto, con las dos bandejas dibujadas enteras para que se puedan contar. Las demás cuentas de los cinco minutos se resuelven contando o llenando en el dibujo, ordenando tarjetas, con euros enteros o con sumas y restas hasta 10. |
| 12 | Un título «por calle terminada» (decisión 12) que llega «cuando están abiertos todos los lugares de una calle» (8). | Las llaves del Aula y del Huerto llegan en la jornada 3: el título puede llegar entonces (Vera lo tendría en su tercera jornada) y, según la simulación, llega hacia la 4 o 5 al alumno medio y hacia la 6 o 7 al lento. No es el final de la calle, que el concepto pone donde no queda nada que construir (6.2). | Se mantiene la regla de la decisión: el título al abrir el último lugar. La chocolatada sigue cerrando la calle. Si Pablo quiere que el título la cierre, se da al terminar la chocolatada (pregunta 11). |
| 13 | El título de ejemplo es «Despertador de la calle del Colegio» (8). | «Despertador», leído como el que despierta, tiene femenino («despertadora»), y la regla 7 de este documento no deja ponerle género al jugador. | Se lee como el nombre de la cosa (un despertador), que no cambia con quien lo lleva, y los otros cinco títulos siguen la misma idea (una balanza, una escuadra, un reloj, un altavoz, una luz). El texto del concepto se queda tal cual. |
| 14 | El cartel del taller recomendado va «sin tachón de "hecho"» (5); el documento 06 dice que deja de verse cuando la destreza llega a plata. | Que el cartel desaparezca al llegar a plata se puede leer como una marca de «hecho». | Se respeta lo del documento 06 (es su decisión), pero sin ningún mensaje ni tachón: el cartel simplemente ya no está, igual que la destreza ya no es un hueso. |
| 15 | «Siempre a la vista: "Ayuda" y "Enséñame uno"» (7); el documento 04 hace el reto «sin apoyos». | Quitar la ayuda en una pantalla sería la única excepción del juego. | La pantalla del reto conserva los dos botones. Usarlos no da marca en esa cuenta («a la primera» ya no vale). «Sin apoyos» se entiende como el escalón y el dibujo de la cuenta, que es lo que decide el motor. |
| 16 | «Cada tanda terminada enciende una ventana» de los talleres (5) y el reto «no cuenta para nada» (5). | No dice si el reto es una tanda. | El reto no enciende ventana: es la lectura que menos le da. |

---

## 17. Preguntas para Pablo

Con la opción recomendada en negrita. Si no hay respuesta, se sigue con la recomendada.

| N.º | Pregunta | Opciones |
|---|---|---|
| 1 | ¿Qué tono eliges, y lo eligen contigo tres o cuatro alumnos? | **Enseñar las dos muestras del apartado 12 junto con el dibujo de Tachón.** Mientras tanto, todo está escrito en A. |
| 2 | Ya has dicho que el dire eres tú, con tu avatar. ¿Tu avatar es el de La Lupa, con chándal y silbato? | **Sí.** Si prefieres otra cosa, se cambia la ficha antes de encargar el dibujo. |
| 3 | ¿Valen Nora y don Fermín como vecinos nuevos, y que doña Paca espere al capítulo 2? | **Sí.** Los nombres se pueden cambiar sin tocar nada más. |
| 4 | ¿Tachón tutea, como en la frase del concepto, o trata de usted? | **Tutea.** De usted sonaría más antiguo y más cómico; habría que reescribir sus doce papeles. |
| 5 | ¿Te parece bien que dos papeles de Tachón digan la verdad? | **Sí.** Evita que se aprenda a contestar «no» sin contar. |
| 6 | ¿La seño de apoyo lleva nombre propio? | **No por ahora.** Si quieres uno, propuesta: «la seño Mati». |
| 7 | ¿Quieres guiños a memes y juegos de moda en los textos, como en La Lupa? | **No en la primera calle:** caducan pronto y el alumnado es más pequeño. Si los quieres, irían solo en frases de Reme. |
| 8 | ¿Quitas o cambias algún nombre de las listas? ¿Alguno coincide con un colegio o una tienda de tu zona? | **Se quedan como están** hasta que digas. Es la única comprobación que solo puedes hacer tú. |
| 9 | ¿El entrenador Quique en silla de ruedas, sin que nadie lo comente? | **Sí.** |
| 10 | ¿Tachón acaba el juego montando un aparcabicis? | **Sí,** como final sin sermón. La alternativa es que se marche sin más. |
| 11 | El título de la calle llega al abrir los cinco lugares, que es hacia la jornada 4 a 7 (apartado 18.2). ¿Lo quieres ahí o al terminar la chocolatada? | **Al abrir los cinco lugares,** que es lo que dijiste. La alternativa lo convierte en el cierre de la calle. |
| 12 | ¿Te gustan los seis títulos (Despertador, Balanza, Escuadra, Reloj, Altavoz, Luz) y que sean nombres de cosas, para que valgan igual para niños y niñas? | **Sí.** Se cambian sin tocar nada más. |
| 13 | El cartel que recomiendas a un alumno dice «Para ti» y «Te lo recomienda el dire. No es obligatorio.». ¿Te vale, o prefieres que sea idéntico al de la clase, para que el de al lado no note la diferencia? | **«Para ti»,** porque el niño sabe que has pensado en él y el cartel nunca dice por qué. |
| 14 | Durante el reto con tiempo, ¿se ve la marca que hay que mejorar, o solo el reloj? | **Se ven las dos.** Si mete demasiada prisa, se quita la marca de la franja y se deja solo al final. |

---

## 18. Los títulos de calle (decisión 12 de Pablo)

### 18.1 Qué es y cuándo llega

Pablo quiere un título visible por calle terminada, que no cambie la paga. El concepto (apartado 8) fija la regla: **el título llega cuando están abiertos todos los lugares de una calle** (en la primera, los cinco: Conserjería, Aula, Huerto, Panadería y Papelería), aunque queden mejoras, arreglos o la fiesta. Sale de lo construido, igual que la población: no dice nada de lo que el niño sabe y no cambia la paga, ni el motor, ni la nota.

**El momento exacto (decidido aquí, supuesto).** Justo después de la inauguración del último lugar, en la misma pantalla entera: el niño corta la cinta, ve la ola de color, pulsa «Seguir» y aparece el dire con el título. Si ese último lugar se inaugura al abrir la jornada (porque la obra terminó con el adelanto de la noche), el título va antes de la caja de la noche. Si se inaugura al acabar un turno o un pedido, va después de la inauguración, como todo lo que espera a que acabe una tarea. Nunca aparece con una cuenta delante.

Como la Conserjería está abierta desde el minuto 0:10 de la primera jornada, en la práctica el título llega al abrir el último de los otros cuatro.

### 18.2 Cuándo llega de verdad: antes de que la calle se acabe

La regla de Pablo («todos los lugares abiertos») no coincide con «la calle se acaba», que el concepto usa para el momento en que no queda nada que construir (apartado 6.2). Con las cuentas a la vista:

- Las llaves del Aula y del Huerto llegan en la jornada 3, así que **nadie puede tener el título antes de la jornada 3**. Vera, la alumna de ejemplo del concepto, abre los dos ese mismo día: lo tendría en su tercera jornada, a un cuarto del capítulo.
- Con la simulación de la economía (`herramientas/simular-economia.js`, una jornada semanal, semilla 7919), el alumno robot medio compra el último lugar (el Huerto) en la jornada 4 y el lento en la 6 (comprobado: ejecutado en esta sesión). Con la obra y la noche de por medio, **el título llega hacia la jornada 4 o 5 al medio y hacia la 6 o 7 al lento**. El robot compra en un orden fijo, así que es un orden de magnitud, no una predicción.

Consecuencias, sin cambiar la decisión: el título es un premio de mitad de capítulo, no de final; la cota del concepto «el alumno lento gana su título dentro de las 12 jornadas» se cumple con holgura; y la chocolatada sigue siendo el cierre de la calle. Si Pablo prefiere que el título cierre la calle, hay una salida sencilla: darlo al terminar la chocolatada. Va en las preguntas (apartado 17, n.º 11).

### 18.3 Los seis títulos y la frase con la que los entrega el dire

Cada título es **el nombre de una cosa de esa calle** y no un cargo: un despertador, una balanza, una escuadra, un reloj, un altavoz, una luz. Un nombre de cosa no cambia con quien lo lleva («Lucía es el despertador de la casa»), así que el título no le pone género al jugador, que es la regla 7 de este documento. Por eso no hay «despertadora», «guardiana» ni «campeón». El primero es el ejemplo del concepto, tal cual. Los de las calles 2 a 6 son un supuesto, como esas calles.

| Calle | Título | Frase del dire al entregarlo | Por qué ese |
|---|---|---|---|
| 1 · La calle del Colegio | «Despertador de la calle del Colegio» *(concepto)* | «Cinco lugares abiertos. En esta calle ya no queda persiana bajada.» | La calle estaba dormida y con las persianas bajadas |
| 2 · La plaza del Mercado | «Balanza de la plaza del Mercado» | «La plaza ya pesa, parte y ahorra. Y todo, bien medido.» | La balanza de la frutería y el reparto justo del comedor |
| 3 · El patio y los oficios | «Escuadra del patio y los oficios» | «Pista, taller y biblioteca abiertos. Todo derecho, como a escuadra.» | Las líneas de la pista, los cortes de la carpintería y los azulejos |
| 4 · La calle Ancha | «Reloj de la calle Ancha» | «Vuelve el autobús y llega a su hora. Cosa tuya.» | Los horarios del autobús que Tachón quería trucar |
| 5 · La plaza del Ayuntamiento | «Altavoz de la plaza del Ayuntamiento» | «El barrio vota, mide la lluvia y se escucha. Gracias a ti.» | La radio, las votaciones y el tiempo que se mide |
| 6 · La Feria | «Luz de la Feria» | «Todo el barrio encendido. La última luz la has puesto tú.» | Con la feria, todo el barrio queda encendido |

Las seis frases del dire tienen entre 10 y 12 palabras y ninguna le pone género al niño: los adjetivos van con «lugares», «persiana», «todo» o «barrio» (comprobado con el programa del apartado 15 y repasado a mano). Ninguna habla de lo que el niño sabe: hablan de la calle.

### 18.4 La escena de entrega, en orden

Es la plantilla de la inauguración (pantalla entera), con el dire en su gesto de aplaudir. No pregunta nada y no tiene ninguna animación hecha a medida: el título aparece escrito.

| Momento | Quién | Texto |
|---|---|---|
| Tras «Seguir» en la inauguración del último lugar | El dire | La frase de su calle (tabla de arriba). En la primera: «Cinco lugares abiertos. En esta calle ya no queda persiana bajada.» |
| A continuación | Reme | «Con título y todo. El llavero pesa más.» |
| Rótulo pequeño | Juego | «Título nuevo» |
| En grande | Juego | El título: «Despertador de la calle del Colegio» |
| Debajo | Juego | «Se ve debajo de tu alias y en tu carné.» |
| Botón | Juego | «Seguir (Intro)» |

Debajo del rótulo se enseña, además, cómo queda la figurita con el alias y el título debajo, igual que en la barra de arriba. La maqueta es la 07, estado 4 (documento 07).

### 18.5 Dónde se ve y dónde no

| Dónde | Qué |
|---|---|
| Barra de arriba | Debajo del alias, **solo el último título ganado**, en letra pequeña (supuesto: el niño no elige cuál; elegir sería otra pantalla) |
| El carné | Una línea más: «Título: {titulo}». El carné se puede volver a abrir desde «Mi libreta». El título no hace falta en la tarjeta de papel |
| El álbum | Todos los ganados, uno debajo de otro, bajo «Tus títulos». Sin huecos para los que faltan: no hay siluetas de «te falta» (concepto, apartado 6.4) |
| En ningún otro sitio | Ni en el resumen del timbre, ni en el resguardo, ni en el informe del maestro, ni en la nota (documento 06: el título no llega al maestro, como los ladrillos) |

**Partida de rescate (supuesto).** Si una partida de rescate empieza con los cinco lugares abiertos, porque el calendario de la clase ya los ha dado, el título llega en su primera jornada con la misma escena: sale de lo construido, y lo construido ya está.

---

## 19. El cartel del taller recomendado (decisión 11 de Pablo)

### 19.1 Qué dice

El maestro puede recomendar un taller a toda la clase (desde el montaje) o a un alumno concreto (desde la hoja de ajustes de su ficha). Los dos son carteles de la misma forma, con la figurita del dire al lado: es el maestro quien recomienda, y en la clase de Pablo esa figurita es su avatar.

| Cartel | Rótulo de arriba | Lo que se recomienda | Debajo |
|---|---|---|---|
| Para este niño | «Para ti» | `{taller}`, por ejemplo «Dar la vuelta» | «Te lo recomienda {dire}. No es obligatorio.» |
| Para la clase | «Para toda la clase» | `{taller}`, por ejemplo «La tabla del 4» | «Lo recomienda {dire}. No es obligatorio.» |

`{taller}` es el nombre de la destreza dicho para el niño, el mismo que sale en la lista de los talleres.

El cartel nunca dice por qué. No hay «porque te cuesta», ni «para mejorar», ni nada que el de al lado pueda leer como una nota. El cartel de la clase ya no dice «Esta semana», como decía la maqueta: no lleva fecha, así que tampoco una semana.

### 19.2 Dónde se ve, y en ningún otro sitio

- **Solo en la pantalla de las puertas de los talleres de ese niño,** arriba del todo y antes que las demás puertas (es el orden del motor, documento 04, apartado 4.2). Si hay dos carteles, van uno al lado del otro: primero el suyo y después el de la clase.
- **En ningún otro sitio:** ni en el mapa (el edificio de los talleres no cambia), ni en «Lo siguiente», ni en un bocadillo, ni en el resumen del timbre, ni en el resguardo, ni en la portada. Ningún personaje habla de él. Así no hay «aviso que insista» (concepto, apartado 5).
- **No cambia después de usarlo.** No se tacha, no pone «hecho», no pone «nuevo» y no cuenta cuántas veces se ha entrado.
- **Las puertas se numeran en el orden en que se ven,** así que el cartel lleva la tecla 1 (y el segundo, la 2).

Lo que deciden otras secciones y aquí se respeta (documentos 04 y 06): hay uno solo por ficha; deja de verse cuando esa destreza llega a plata o cuando el maestro lo quita, **sin ningún mensaje**; no se enseña en el modo de parejas, porque el compañero mira la misma pantalla (el de la clase sí); y si al niño le falta un paso previo de esa destreza, el cartel se la abre en los talleres.

**Si los dos carteles recomiendan lo mismo** (supuesto): solo se ve el de la clase. Así nada distingue a ese niño de los demás.

### 19.3 Lo que dice siempre la pantalla de los talleres

Al lado de las puertas, dicho sin disfraz, como pide el concepto: «Aquí se practica. No da ladrillos ni chispas.», «Da medallas de bronce y de plata.» y «Y prepara la llegada de un vecino.». Las dos últimas eran una sola frase de catorce palabras en la maqueta; se han partido para cumplir el tope de doce.

---

## 20. El reto con tiempo (decisión 13 de Pablo)

### 20.1 Cómo se ofrece

Es **una puerta más de los talleres**, la última. Se ve solo si se cumplen las cuatro cosas: el niño tiene alguna destreza en plata o más (sin contar las de problemas del tablón, documento 04), no tiene marcado el «modo tranquilo», no está jugando en pareja y el montaje no lo ha apagado (documento 06). Si falta una, **la puerta no existe**: no sale apagada ni con «todavía no», para que no sea un hueco de «te falta».

| Dónde | Texto |
|---|---|
| La puerta | «Reto con tiempo» y debajo «Contra tu propia marca, con lo que ya te sale.» |

El juego nunca lo ofrece por su cuenta: ni tras un fallo, ni en el timbre, ni en «Lo siguiente», ni con un bocadillo. Ningún personaje habla del reto: es una puerta y nada más.

### 20.2 Elegir con qué

Al pulsar la puerta sale una lista con **solo** las destrezas que el niño tiene en plata o más, cada una con su medalla y su marca.

| Dónde | Texto |
|---|---|
| Arriba | «Reto con tiempo» y «Elige algo que ya tengas en plata o más.» |
| En cada destreza, si ya tiene marca | «Tu marca: {n} de 10 en {marca}», por ejemplo «Tu marca: 10 de 10 en 1 min 12 s» |
| En cada destreza, si no la tiene | «Todavía sin marca» |
| Al lado de la lista, siempre | «El reloj cuenta hacia arriba. Solo compites contigo.» y «No cuenta para medallas ni da ladrillos.» |

### 20.3 Durante el reto

Diez cuentas de esa destreza en la pantalla de la tanda, con dos cambios en la franja de arriba: un reloj que cuenta hacia arriba, «Tu reloj: {marca}» (por ejemplo «Tu reloj: 41 s»), y la marca que hay que mejorar, que es la suya: «Tu marca: {marca}». Nunca hay cuenta atrás, ni una marca de otro, ni un sonido de prisa.

- **Si falla una cuenta,** pasa lo de siempre: se ve en el dibujo, sale una casilla nueva y la corrige. El reloj sigue. Esa cuenta no cuenta «a la primera» para la marca.
- **«Ayuda» y «Enséñame uno» siguen a la vista,** como en todo el juego (concepto, apartado 7). Si se usan, esa cuenta tampoco cuenta «a la primera».
- **La pausa para el reloj:** «Con la pausa, el reloj se para.» En la pausa hay un botón más, «Dejar el reto», con «Si lo dejas, tu marca sigue igual.» Dejarlo no guarda nada y no quita nada.

### 20.4 Al terminar: la marca, sin comparar con nadie

La pantalla final tiene siempre el mismo orden: el título, el resultado, una línea sobre la marca, que es privada, que no cuenta, y dos botones.

| Línea | Cuándo | Texto |
|---|---|---|
| Título | Siempre | «Reto terminado.» |
| Resultado | Siempre | «{n} de 10 a la primera, en {marca}.» |
| La marca | Ha mejorado su marca | «Nueva marca. La anterior era {marca}.» |
| La marca | Es la primera vez que llega a 9 | «Es tu primera marca en esto.» |
| La marca | No la mejora | «Tu marca sigue siendo {marca}.» |
| La marca | Menos de 9 a la primera | «La marca pide 9 a la primera. Esta vez, {n}.» |
| Privada | Siempre | «Esto es solo tuyo: no sale en ningún otro sitio.» |
| No cuenta | Siempre | «No cuenta para medallas ni da ladrillos.» |
| Botones | Siempre | «Otro reto (O)» y «Volver a los talleres (Intro)» |

La marca es **el mejor tiempo con al menos 9 de 10 a la primera** (concepto, apartado 5). La única comparación que se hace es con la marca anterior del propio niño en esa misma destreza. No hay clasificación, ni media de la clase, ni «más rápido que», ni marca de otro que batir.

**Tres finales montados con las plantillas** (las cuentas de tiempo están hechas: 1 min 5 s son 65 segundos y 1 min 12 s son 72, así que 65 mejora la marca):

```text
Reto terminado.
10 de 10 a la primera, en 1 min 5 s.
Nueva marca. La anterior era 1 min 12 s.
Esto es solo tuyo: no sale en ningún otro sitio.
No cuenta para medallas ni da ladrillos.
```

```text
Reto terminado.
9 de 10 a la primera, en 1 min 20 s.
Tu marca sigue siendo 1 min 12 s.
Esto es solo tuyo: no sale en ningún otro sitio.
No cuenta para medallas ni da ladrillos.
```

```text
Reto terminado.
8 de 10 a la primera, en 58 s.
La marca pide 9 a la primera. Esta vez, 8.
Esto es solo tuyo: no sale en ningún otro sitio.
No cuenta para medallas ni da ladrillos.
```

El tercero es el que más importa: ir muy deprisa y fallar no da marca, y se dice sin reproche.

### 20.5 Lo que el reto no tiene

- **No escribe en el perfil de aprendizaje,** así que nunca sube ni baja una medalla ni la nota (documento 04, apartado 4.6).
- **No da nada:** ni ladrillos, ni chispas, ni estrellas, ni vecinos. Tampoco enciende una ventana del edificio de los talleres, aunque las tandas sí la encienden (supuesto: el concepto dice que el reto «no cuenta para nada»).
- **Su marca no sale en ningún otro sitio:** ni en el álbum, ni en «Mi libreta», ni en el carné, ni en el timbre, ni en el informe. El recuadro «Solo para ti · Tu mejor tanda: 9 de 10» de los talleres es de las tandas normales, no del reto.
- **No tiene personaje.** Nadie celebra una marca ni anima a mejorarla.
