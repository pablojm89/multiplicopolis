# Matemópolis · Guía de estilo del arte

**Resumen.** Todo el arte de Matemópolis se dibuja con **una sola cámara** (desde arriba, en tres cuartos, sin perspectiva) y cada edificio trae **su propia base**, un rombo de 900 × 450 píxeles colocado siempre en el mismo sitio de una imagen de 1024 × 1024. Hay una paleta común de ocho colores, comprobada para que se distingan también en gris, y una lista corta de cosas que no pueden aparecer nunca (texto, números, marcas, símbolos religiosos, personas reales y todo lo exacto, que lo dibuja el programa). El estilo **no está decidido**: hay tres candidatos, cada uno con su texto exacto, y lo elige el lote 0. Nada de esta guía se ha probado todavía con una imagen de verdad: es lo que el lote 0 tiene que confirmar o corregir.

Esta guía la leen dos lectores: quien dibuja (ChatGPT) y quien revisa (Pablo). Los textos que van entre comillas largas o en recuadro son **literales**: son los mismos que la herramienta mete en cada encargo, y una prueba automática vigila que esta guía y el catálogo (`datos/arte.json`) digan lo mismo.

«Comprobado» significa calculado o ejecutado en la sesión en que se escribió esta guía. «(supuesto)» significa decisión sin probar con imágenes reales.

---

## 1. Qué dibuja la IA y qué dibuja el programa

| Lo dibuja ChatGPT | Lo dibuja el juego por programa (nunca se encarga) |
|---|---|
| Edificios, cada uno con su base | Monedas y billetes |
| Láminas de la calle y del barrio | Relojes, con sus cifras y sus agujas |
| Personajes grandes, en tres gestos | Balanzas, jarras y cintas de medir |
| Figuritas de vecinos y de delegado | Bandejas, cajas y cuadrículas |
| Céntimo, el gato | Gráficos, barras, rectas numéricas y bloques |
| Fondos de mostrador | Todos los textos: rótulos, precios, nombres, bocadillos, carteles de Tachón |
| El cartel de la portada (sin título) y el icono | Los iconos de la pantalla, la campana, el farol con sus chispas, la franja de la obra |
| Obras pequeñas y adornos, en hojas de piezas (el reloj de la fachada, con la esfera en blanco: las agujas las pone el juego) | La sombra de cada edificio en el suelo, el gris de lo dormido y el color de los toldos |

La regla viene del concepto (apartado 10): la ilustración es el marco y el personaje; todo lo que hay que leer o contar con exactitud lo dibuja el programa. El programa **no** dibuja personas.

---

## 2. La cámara: una sola, en tres cuartos

Todo lo que va sobre el mapa (edificios, piezas, láminas) se ve como una maqueta mirada desde arriba y desde una esquina:

- **Proyección isométrica, sin perspectiva.** Las líneas paralelas no se juntan a lo lejos. Un edificio del fondo se dibuja igual de grande que uno de delante.
- **La esquina delantera apunta hacia abajo,** al centro de la imagen. De cada edificio se ven dos fachadas (la izquierda y la derecha) y el tejado.
- **La puerta va siempre en la fachada derecha.** Así la ola de color sale del mismo lado en todos los edificios.
- **La luz viene siempre de arriba a la izquierda.** La fachada izquierda queda un poco más clara que la derecha.
- **Los mostradores son la excepción:** se ven de frente, a la altura de los ojos de un niño (concepto, apartado 10).

Por qué una sola cámara y no una rejilla donde colocar libremente: ningún generador de imágenes mantiene el ángulo y la escala entre treinta edificios solo con palabras (comprobado en la investigación de arte del repositorio, con fuentes; no con imágenes propias). Por eso cada edificio trae su base y se coloca en un solar fijo.

---

## 3. La base de cada edificio, con medidas

La base es una baldosa de color gris piedra claro con forma de **rombo apaisado**, el doble de ancha que de alta, con un grosor pequeño, como una peana. Es idéntica en todos los edificios. En una imagen de 1024 × 1024 píxeles (las coordenadas se cuentan desde la esquina de arriba a la izquierda):

| Medida | Valor |
|---|---|
| Imagen | 1024 × 1024 píxeles, fondo transparente |
| Rombo de la base | 900 de ancho × 450 de alto |
| Punta izquierda | (62, 737) |
| Punta trasera | (512, 512) |
| Punta derecha | (962, 737) |
| Punta delantera | (512, 962) |
| Margen libre a izquierda, derecha y abajo | 62 píxeles |
| **Ancla** (el punto con el que el juego coloca el edificio en su solar) | La punta delantera: el centro del ancho y el 0,94 del alto de la imagen |
| Alto de una planta | 180 píxeles: la quinta parte del ancho de la base |
| Alto de una puerta | 120 píxeles: dos tercios de una planta |
| Huella del edificio sobre la base | Como mucho, el rombo encogido al 80 %: queda un borde de acera alrededor |
| Alto máximo de lo construido | Dos plantas y el tejado; nada sube por encima del píxel 60 desde arriba |

Comprobado: las cuatro puntas, el margen y el ancla salen de las mismas cuentas en el catálogo (`_base`) y en la herramienta que dibuja la plantilla, y una prueba automática las compara.

**La plantilla.** `arte/referencias/plantilla-base.png` es el dibujo de esa base con una caja de dos plantas encima. La dibuja el programa (`python3 herramientas/encargo_arte.py --plantilla`), no la IA, y se adjunta a cada encargo de edificio como «imagen 1: solo geometría». Dar la geometría como imagen y no solo con palabras es lo que recomienda la investigación; que ChatGPT la respete es **(supuesto)** y es lo primero que mide el lote 0.

**Reglas de la base.**

1. El rombo no se mueve ni cambia de tamaño. Si el edificio no cabe, el edificio se hace más pequeño.
2. Nada sobresale de la base por los lados ni por delante: ni toldos, ni macetas, ni escalones.
3. **Sin sombra en el suelo.** Dentro de la imagen solo va la sombra propia del edificio y la que hace sobre su base. La sombra sobre la calle la pinta el juego, igual para todos.
4. El nivel 2 de un edificio se **edita** a partir de su nivel 1 y conserva la base, la cámara, la luz y los colores.
5. Lo que no es un edificio pero ocupa un solar (el Huerto, el tablón, el puesto provisional, el andamio) usa la misma base y la misma plantilla.

**El colegio** ocupa dos solares. Su base es un rombo alargado, como dos bases unidas por un lado, en una imagen apaisada de 1536 × 1024. Sus medidas exactas y su plantilla se fijan al cerrar el lote 0 **(supuesto: pendiente)**.

**Las láminas** (la calle) traen dibujados los solares vacíos con la misma forma de rombo. Como la IA no acierta medidas al píxel, la posición y el ancho de cada solar se miden después sobre la lámina entregada y se apuntan en el catálogo; el juego coloca cada edificio haciendo coincidir su ancla con la punta delantera del solar **(supuesto)**.

---

## 4. Escala y tamaño de los personajes

El concepto pide personajes **pocos, grandes y expresivos**. De los juegos probados en la investigación, las figuras realistas y diminutas fueron lo menos atractivo.

| Qué | Cómo se dibuja | Cómo se ve en pantalla (a 1366 × 768) |
|---|---|---|
| **Personajes grandes** (Reme, el dire, la seño de apoyo, Rafa, Yoli, Tachón) | De cuerpo entero, de pie, en 1024 × 1536, fondo transparente. Cabeza grande: el cuerpo mide entre cuatro y cinco cabezas. Girados un poco hacia la derecha de la imagen y mirando al espectador; el juego los voltea si hace falta | Junto a su bocadillo y en la pantalla de trabajo, de unos 430 píxeles de alto (supuesto) |
| **Figuritas** (vecinos con manía, población, delegados, Céntimo) | En hojas de 1536 × 1024 con hasta seis, bien separadas y a la misma escala. Silueta muy clara y cabeza grande | En el mapa, de unos 64 píxeles de alto (supuesto) |
| **Edificios** | En 1024 × 1024, con su base | En el mapa, cada solar mide unos 150 píxeles de ancho (cálculo: la zona del mapa mide 974 píxeles y tiene seis columnas); en la inauguración se ve mucho más grande, a pantalla entera, y por eso se guarda a 1024 |

Dos reglas:

1. **El mismo personaje es el mismo en sus tres gestos.** El primero se dibuja solo; los otros dos se piden adjuntando el primero: misma cara, mismo pelo, misma ropa, mismos colores y mismo tamaño.
2. **Las figuritas del mapa no van a escala con las puertas.** Si se dibujaran a escala medirían unos 15 píxeles y no se verían. Son figuras de juguete, grandes a propósito, como las fichas de un juego de mesa sobre un tablero **(supuesto: decisión de esta guía)**.

---

## 5. Paleta y luz

La paleta es común a los tres estilos. La última columna dice con qué claridad deja cada color el filtro gris del navegador (0 es negro y 100 es blanco). Comprobado por cálculo: entre dos colores cualesquiera de la tabla hay al menos 7 puntos de diferencia, así que ninguno se confunde con otro cuando el lugar está dormido.

| Color | Código | Para qué | Claridad en gris |
|---|---|---|---|
| Blanco cal | #F6F1E7 | Paredes | 95 |
| Gris piedra claro | #CFCAC0 | Bases de los edificios, solares y aceras | 79 |
| Amarillo albero | #E3A93C | Suelo, zócalos y toldos | 68 |
| Naranja | #F08A24 | Naranjas y acentos pequeños | 60 |
| Rojo teja | #D05F45 | Toldos y detalles; los tejados, algo más claros | 46 |
| Verde hoja de naranjo | #356B3B | Plantas, puertas y zócalos | 36 |
| Azul añil | #2F4B8F | Zócalos, puertas y la ropa de Reme | 29 |
| Azul tinta | #26324A | Lo más oscuro y, en el estilo 3, el contorno | 19 |

- **Luz:** de media mañana, limpia y cálida, siempre de arriba a la izquierda; sombras cortas.
- **Saturación media.** Ni negro puro ni colores fluorescentes.
- **El gris es de Tachón.** Don Próspero Tachón va de gris de pies a cabeza (traje, corbata, pelo, maletín); solo su piel tiene color. Ningún otro personaje viste todo de gris: en un barrio a color, el gris es él.

El texto literal que lleva cada encargo sobre el mundo, la paleta y la luz:

> Un barrio andaluz de hoy, corriente y reconocible, alrededor de un colegio público: casas bajas encaladas con zócalo de color, tejas de barro, toldos, persianas, rejas sencillas, macetas, naranjos en sus alcorques, suelo de albero y aceras de baldosa. Es un barrio de vecinos de toda la vida, no una postal para turistas: sin trajes regionales, sin fiestas religiosas, sin toros y sin monumentos. Paleta común: blanco cal (#F6F1E7), amarillo albero (#E3A93C), azul añil (#2F4B8F), verde hoja de naranjo (#356B3B), rojo teja (#D05F45), naranja (#F08A24) y gris piedra claro (#CFCAC0) para las bases y las aceras. Colores limpios y vivos, de saturación media; nada de negro puro ni de colores fluorescentes. Luz de media mañana, limpia y cálida, que viene siempre de arriba a la izquierda; sombras cortas. Cada cosa se distingue de la de al lado también por lo clara u oscura que es, no solo por su color, porque el juego enseña la misma imagen en blanco y negro cuando el lugar está dormido. Tono cálido y con humor de vecindario; ni cursi ni de preescolar.

---

## 6. Cómo se dibuja un andaluz de barrio sin tópicos

El barrio de Matemópolis es un barrio andaluz **de hoy y corriente**, el que un niño ve al salir del colegio. No es una postal.

| Sí | No |
|---|---|
| Casas bajas encaladas con zócalo de color | Monumentos, patios de postal, rejas recargadas |
| Tejas de barro, azoteas con pretil, toldos y persianas | Casetas de feria como decorado permanente |
| Naranjos en alcorques, macetas, suelo de albero, aceras de baldosa | Farolillos, abanicos y mantones como adorno de todo |
| Panadería, papelería, quiosco, pista de petanca, templete de música | Tablaos, plazas de toros, bodegas |
| Ropa de calle normal: mono de trabajo, chándal, delantal, sudadera, rebeca | Trajes de flamenca, trajes de corto, sombreros cordobeses |
| Chocolatada de reapertura, banda en el templete | Procesiones, romerías, cruces de mayo y cualquier fiesta religiosa |
| Gente que trabaja: conserje, panadero, papelera, entrenador | Gente que canta, baila o duerme la siesta |

**Las personas.** Los modelos de imagen no dan variedad si no se les pide: hay que describir a cada personaje, uno a uno, y no escribir «vecinos diversos» (investigación de arte, apartado 8). Reglas para describirlos:

1. **Cada personaje se describe por lo que hace y lo que lleva,** no por su origen: Reme, por su mono, su llavero y su farol; Rafa, por la harina hasta en las cejas.
2. **Orígenes, edades y cuerpos variados, sin subrayarlos.** Ningún personaje se define por eso ni lleva un traje que lo señale.
3. **Oficios repartidos sin tópico:** la jefa de obras es la conserje; el panadero se lía con las cuentas y lo reconoce; la papelera es la ordenada.
4. **La discapacidad es un rasgo más.** El entrenador Quique entrena desde su silla de ruedas y una figurita de delegado va en silla; nadie lo comenta y ninguno posa de forma «inspiradora».
5. **Los mayores no son torpes ni los niños son monos.** Humor de vecindario: está en lo que les pasa, no en su aspecto.
6. **Nadie se parece a una persona real.** Tampoco el dire, que es el avatar del maestro: lleva chándal y silbato, y no una cara copiada de una foto.
7. **Ropa sin marcas ni escudos.** Los chándales de equipo son lisos.

El aspecto de cada personaje está en `diseno/05-mundo-y-guion.md` (apartados 3 y 4) y, pasado a texto de encargo, en el catálogo.

---

## 7. Los tres estilos candidatos

No hay ni una imagen generada, así que el estilo no se decide leyendo: lo decide el lote 0, que dibuja los mismos tres motivos (la Panadería, Reme y Tachón) en los tres. El estilo 1 lleva además el resto de las pruebas. Cada imagen lleva en su encargo **uno** de estos tres textos, tal cual:

### Estilo 1 · Maqueta de cartulina (archivos `l0-…`)

> Maqueta escolar hecha a mano con cartulina, papel recortado y cartón, como un trabajo de clase muy bien acabado: planos de color lisos y mates, capas de papel superpuestas con un pequeño grosor visible en los bordes, pliegues y solapas sencillos y textura suave de cartulina. Formas simples y de silueta clara, con proporciones un poco achatadas, de juguete. Las personas son figuras de papel recortado por capas, de cabeza grande y cara muy expresiva (ojos, cejas y boca grandes). Sombras cortas y suaves solo dentro del propio objeto. Todo nítido: sin desenfoque, sin profundidad de campo, sin viñeta, sin brillos ni destellos y sin aspecto de fotografía.

- **A favor:** El más tolerante a que dos imágenes no salgan idénticas (concepto, apartado 10); bordes duros, que se recortan limpios.
- **Riesgo:** Que parezca infantil, o que el modelo lo convierta en una foto de una maqueta, con desenfoque y sombras largas.

### Estilo 2 · Juguete o diorama 3D (archivos `l0e2-…`)

> Diorama de juguete en tres dimensiones, como la maqueta de plástico mate y madera pintada de un juego de construcción actual: volúmenes redondeados y macizos, esquinas suaves, materiales lisos con muy poco brillo y colores limpios. Las personas son muñecos de juguete de cabeza grande y manos grandes, con la cara muy expresiva (ojos, cejas y boca grandes); nunca figuras realistas ni diminutas. Iluminación de estudio suave y uniforme, la misma en todas las imágenes; sombras suaves solo dentro del propio objeto. Todo nítido de delante a atrás: sin desenfoque, sin profundidad de campo, sin viñeta, sin reflejos de cristal, sin destellos y sin aspecto de fotografía de producto.

- **A favor:** El más vistoso (concepto, apartado 10).
- **Riesgo:** Peor coherencia entre lotes: luz y materiales distintos de una tanda a otra; sombras y brillos suaves que se recortan mal.

### Estilo 3 · Ilustración plana actual, de contorno grueso y personajes grandes (archivos `l0e3-…`)

> Ilustración plana actual, como la de una serie de animación de hoy: contorno exterior grueso y uniforme de color azul tinta (#26324A), formas geométricas simples y redondeadas, colores lisos sin degradados ni texturas y una sola sombra propia, en un tono más oscuro del mismo color. Las personas son grandes y muy expresivas: cabeza grande, ojos, cejas y boca grandes, manos grandes y posturas que se entienden por la silueta. Sin sombra proyectada, sin volumen pintado, sin brillos y sin trazo de lápiz ni de acuarela.

- **A favor:** La más barata de mantener igual de un lote a otro (concepto, apartado 10); la que mejor se recorta y la que menos pesa.
- **Riesgo:** Menos volumen: puede parecer un banco de iconos y lucir menos al recuperar el color.

Dato para elegir, del concepto: Pablo ya rechazó una vez un estilo por «ñoño». Los tres textos piden personas grandes y expresivas y ninguno pide nada de preescolar.

Cuando se elija, ese texto pasa a ser el estilo de todo el juego (`python3 herramientas/encargo_arte.py --elegir-estilo <clave>`), las imágenes aprobadas del lote 0 pasan a `arte/referencias/aprobadas/` y los otros dos textos se quedan en el catálogo solo como archivo.

### Los dos tonos de personaje

El lote 0 dibuja al mismo Rafa en dos tonos. Son los dos tonos de texto de `diseno/05-mundo-y-guion.md` (apartado 12), llevados al dibujo. A cada imagen se le añade uno de estos dos textos:

> **Tono A.** «Vecindario amable». Formas redondeadas, postura abierta y relajada, sonrisa franca y mirada cálida; luz suave. El gesto dice «pasa, que estás en tu casa».

> **Tono B.** «Más actual y con más tensión». Formas más angulosas y postura dinámica y decidida (el peso en una pierna, los hombros hacia delante), una ceja levantada, media sonrisa y mirada directa al espectador; más contraste entre lo claro y lo oscuro de los colores, con las mismas sombras que pide el estilo. Decidido, con aire de protagonista, no de personaje de cuento. Sin enfado, sin amenaza y sin nada que dé miedo.

Los dos Rafa van en el mismo estilo (el 1), para que lo único que cambie entre ellos sea el tono. Como el estilo 1 es el que corre el riesgo de parecer infantil, el tono no se fija con ellos si gana otro estilo: el lote 0 bis vuelve a dibujar los dos Rafa en el estilo ganador y el tono se confirma con esa pareja (`arte/lote-0/REVISION.md`, decisión 2).

Cuando Pablo elija, el tono ganador entra solo (`python3 herramientas/encargo_arte.py --elegir-tono a` o `b`) en el texto de todo lo que tiene cara en la calle: los 18 personajes y las hojas de delegados, de vecinos con manía y de población. No entra en los edificios, las láminas, las piezas ni Céntimo, que es un gato con cara de pocos amigos y no debe sonreír por obligación.

---

## 8. Lo que no debe aparecer nunca

El texto literal que cierra todos los encargos:

> Nada de texto, letras ni números en ninguna parte: rótulos, carteles, pizarras, papeles, etiquetas, libros, relojes y pantallas van en blanco o con rayitas que no se pueden leer. Nada de monedas, billetes, relojes con cifras, balanzas con escala, reglas graduadas, calendarios, cuadrículas ni gráficos: todo lo que hay que leer o contar con exactitud lo dibuja el juego. Nada de marcas, logotipos, escudos ni banderas. Nada de símbolos religiosos. Nada de personas reales ni de parecidos con personas reales; nada de personajes de series, juegos o películas. Nada de armas, de violencia ni de cosas que den miedo. Nada de trajes regionales, toros ni tópicos de postal.

| No | Por qué |
|---|---|
| Texto, letras y números, ni grandes ni pequeños | El modelo no los escribe bien y el juego pone todos los textos. En La Lupa ya se coló un número dibujado que contradecía un caso |
| Monedas, billetes, relojes con cifras, balanzas con escala, reglas, calendarios, cuadrículas y gráficos | Tienen que ser exactos: los dibuja el programa |
| Marcas, logotipos, escudos y banderas | Derechos y neutralidad. Tampoco el logotipo de un buzón o de un autobús |
| Símbolos religiosos | El concepto pide un barrio «sin religión». Ni cruces, ni imágenes, ni hornacinas, ni espadañas con campanas |
| Personas reales y parecidos; personajes de series, juegos o películas | Privacidad y derechos. Tampoco una foto de nadie como referencia, y menos de alumnado |
| Armas, violencia y cosas que den miedo | Edad del alumnado. Tachón no da miedo |
| Trajes regionales, toros y tópicos de postal | Apartado 6 de esta guía |
| Sombra en el suelo, halo, brillo alrededor o tablero de cuadros dibujado | Rompen el recorte, el filtro gris y la ola de color |
| Personas o animales encima de un edificio o de una lámina | Los pone el juego, para poder moverlos |

Lo que el programa de integración no puede ver y hay que mirar siempre a mano en cada entrega: **letras o números colados**.

---

## 9. Para que el filtro gris, los toldos y la ola de color funcionen

En Matemópolis un lugar dormido es **la misma imagen** vista en gris, y al inaugurarlo el color sale de la puerta y recorre la fachada. El niño elige además el color de los toldos de sus tiendas. Nada de eso se dibuja aparte: lo hace el navegador sobre la imagen. Para que salga bien, las imágenes tienen que cumplir esto.

### El filtro gris

Lo que hace el juego (supuesto: los valores se ajustan en el lote 0):

```css
.dormido { filter: grayscale(1) brightness(1.05) contrast(0.9); }
```

Lo que tiene que cumplir la imagen:

1. **Cada cosa se distingue de la de al lado por lo clara u oscura que es,** no solo por su color. Una puerta verde sobre una pared roja de la misma claridad desaparece en gris. La paleta del apartado 5 ya está separada.
2. **Nada importante se dice solo con el color** (también por el daltonismo: el rojo y el verde son la pareja que más se confunde).
3. **Sin manchas grandes muy oscuras** y sin negro puro: en gris se vuelven un borrón.
4. **Se dibuja siempre a color,** también lo que en el juego solo se verá dormido (la Frutería, la lámina del barrio entero). El gris lo pone el juego.
5. **La imagen no lleva persianas bajadas** salvo donde se pide expresamente (la Frutería y la lámina del barrio dormido). El mismo dibujo sirve para dormido y para abierto.

### La ola de color

Lo que hace el juego: pone dos copias de la misma imagen, la gris debajo y la de color encima, y destapa la de color en un círculo que crece desde la puerta. No hace falta ninguna imagen más.

```css
.ola .color        { clip-path: circle(0% at var(--px) var(--py)); }
.ola.suelta .color { clip-path: circle(105% at var(--px) var(--py)); transition: clip-path 0.9s ease-in-out; }
```

Lo que tiene que cumplir la imagen:

1. **La puerta, en la fachada derecha, entera y a la vista,** sin nada delante. Su posición se mide sobre la imagen entregada y se apunta en el catálogo (campo `puerta`, en tantos por ciento).
2. **Fondo transparente de verdad, sin halo.** Con dos copias una encima de otra, un halo se ve el doble.
3. **Sin sombra en el suelo:** en gris se queda como una mancha alrededor del edificio.
4. **Peso contenido.** Si en el ordenador más flojo del centro la ola baja de 30 imágenes por segundo, se cambia por un fundido simple, como prevé el concepto. La página `arte/revision.html` mide ese número con las dos formas.

### El color de los toldos

Lo que hace el juego (supuesto: es la propuesta de esta guía y no se ha probado con arte real): pone una tercera copia de la imagen recortada al contorno del toldo y le gira el color.

```css
.toldo { clip-path: polygon(/* las esquinas del toldo, medidas a mano */); filter: hue-rotate(var(--giro)); }
```

Lo que tiene que cumplir la imagen:

1. **Un toldo por tienda, recto, liso y de bordes rectos,** sin flecos, sin rayas y sin dibujos: cuatro esquinas que se puedan medir.
2. **Nada delante del toldo:** ni una farola, ni una rama, ni un rótulo.
3. **De un color vivo de la paleta** (rojo teja o amarillo albero). Un toldo blanco, gris o negro no cambia al girarle el color.
4. El contorno del toldo se mide sobre la imagen entregada y se apunta en el catálogo (campo `toldos`).

Girar el color no es exacto: cambia un poco la claridad y no todos los colores salen igual de bonitos. Por eso el lote 0 lleva dos toldos de partida distintos (rojo en la Panadería y amarillo en la Papelería). Si no convence, la salida es ofrecer menos colores o pedir los toldos como imágenes aparte.

---

## 10. Formato de cada tipo de imagen

| Tipo | Se pide (PNG) | Fondo | En el juego (.webp) | Nombre |
|---|---|---|---|---|
| Edificio o pieza sobre un solar | 1024 × 1024 | Transparente | 1024 × 1024 como mucho | `<lugar>-n1`, `<lugar>-n2`, `andamio`… |
| El colegio | 1536 × 1024 | Transparente | 1536 × 1024 | `colegio-n1`, `colegio-n2` |
| Personaje grande | 1024 × 1536 | Transparente | 683 × 1024 | `<personaje>-<gesto>` |
| Hoja de figuritas o de piezas | 1536 × 1024 | Transparente | La hoja entera y cada elemento recortado (`<hoja>-1`, `<hoja>-2`…) | `hoja-<qué>` |
| Lámina de la calle | 1536 × 1024 | Opaco | 1536 × 1024 | `lamina-calle-colegio` |
| Lámina del barrio dormido | 1536 × 1024 | Opaco | 1920 × 1080, recortada a 16:9 | `lamina-barrio-dormido` |
| Fondo de mostrador | 1536 × 1024 | Opaco | 1024 × 683 | `mostrador-<tienda>` |
| Cartel de la portada | 1536 × 1024 | Transparente | 1536 × 1024 | `portada` |
| Icono | 1024 × 1024 | Opaco | 512 × 512 | `icono` |

Solo se piden los tres tamaños recomendados para el generador de imágenes de ChatGPT (1024 × 1024, 1536 × 1024 y 1024 × 1536, según la investigación de arte). Los nombres van en minúsculas, sin tildes, sin eñes y con guiones; el catálogo es la única lista válida. Las imágenes del lote 0 empiezan por `l0` y no se usan en el juego.

---

## 11. Qué está comprobado y qué es supuesto

**Comprobado en la sesión en que se escribió:**

- Las medidas de la base son coherentes entre sí y con la plantilla dibujada (prueba automática).
- La claridad en gris de los ocho colores de la paleta, calculada con la misma fórmula que usa el filtro del navegador: hay al menos 7 puntos entre dos colores cualesquiera.
- El filtro gris, la ola desde la puerta, el fundido y el giro de color del toldo funcionan en un navegador sobre imágenes de mentira (cajas dibujadas por programa), a 1366 × 768 y en un móvil simulado, sin errores.
- Los textos exactos de los tres estilos, de los dos tonos y de las prohibiciones son los mismos aquí y en el catálogo (prueba automática).

**Supuesto, hasta que llegue el lote 0:**

- Que ChatGPT respete la plantilla de la base, la cámara y la escala. Es el riesgo principal.
- Que el nivel 2 salga bien por edición sin mover la base.
- Que cualquiera de los tres estilos guste a alumnado de 8 a 10 años y no resulte «ñoño».
- Los valores del filtro gris, la técnica de los toldos y los tamaños en pantalla de personajes y figuritas.
- Que la ola vaya fluida en el ordenador más flojo del centro: en esta sesión solo se ha medido en un navegador sin pantalla, que no dice nada de un portátil escolar.
- Las medidas de la base doble del colegio.
