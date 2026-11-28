# Didáctica de las Matemáticas de 3.º y 4.º: problemas, cálculo y secuenciación real de aula

**Resumen (conclusión):** La dificultad de un problema la marca sobre todo su **estructura semántica** (qué cantidad se desconoce y cómo se nombra la relación), no la cuenta: «cambio» con incógnita final lo resuelve casi todo el mundo y el mismo cálculo con incógnita inicial o en una comparación baja a la mitad de aciertos. Un generador de problemas debe modelar *situación + cantidad oculta + sentido* (20 tipos aditivos, 11-15 multiplicativos, más problemas de dos operaciones) y no «sumas con texto». En Andalucía conviven dos culturas de cálculo (tradicional y **ABN**, nacido en Cádiz y con libros propios de Anaya): el juego debe validar **resultados y decisiones**, nunca un algoritmo concreto. El currículo andaluz del 2.º ciclo es más corto que los libros (tope 9 999, sin decimales salvo euros y céntimos, sin área ni medida de ángulos), así que hace falta un **doble techo**: «currículo» (por defecto, lo evaluable) y «ampliación de libro» (5-6 cifras, décimas y centésimas, división por dos cifras). El juego puede aportar evidencias sólidas para los criterios 1.1-6.1 y solo indicios o apoyo para 6.2, 7.x y 8.x.

Convenciones del documento: **(P)** fuente primaria leída en esta investigación; **(S)** fuente secundaria; **(no verificado)** dato que no he podido comprobar. Los códigos `MAT.2.x.y.z` son los saberes de la Orden de 30 de mayo de 2023 (repo `normativa-primaria-andalucia`).

---

## 1. Tipología semántica de los problemas aritméticos

### 1.1 Estructura aditiva (una operación): 20 tipos

Cuatro categorías (Carpenter y Moser; Riley, Greeno y Heller; en España Puig y Cerdán, Echenique, Martínez Montero). Cada una relaciona tres cantidades; se ocultan por turno y se cambia el sentido (aumento/disminución, más/menos).

| Cód. | Estructura | Se conoce → se pregunta | Op. | Dific. (1-4) |
|---|---|---|---|---|
| **CA1** | Cambio, aumento | inicial y cambio → final | + | 1 |
| **CA2** | Cambio, disminución | inicial y cambio → final | − | 1 |
| **CA3** | Cambio, aumento | inicial y final → cambio | − | 2 |
| **CA4** | Cambio, disminución | inicial y final → cambio | − | 2 |
| **CA5** | Cambio, aumento | cambio y final → inicial | − | 4 |
| **CA6** | Cambio, disminución | cambio y final → inicial | + | 4 |
| **CO1** | Combinación | las dos partes → todo | + | 1 |
| **CO2** | Combinación | todo y una parte → otra parte | − | 2-3 |
| **CM1** | Comparación «más que» | las dos cantidades → diferencia | − | 2 |
| **CM2** | Comparación «menos que» | las dos cantidades → diferencia | − | 2 |
| **CM3** | Comparación «más que» | referente y diferencia → comparada | + | 3 |
| **CM4** | Comparación «menos que» | referente y diferencia → comparada | − | 3 |
| **CM5** | Comparación «más que» | comparada y diferencia → referente | − | 4 |
| **CM6** | Comparación «menos que» | comparada y diferencia → referente | + | 4 |
| **IG1** | Igualación, la menor crece | las dos cantidades → cuánto añadir | − | 2 |
| **IG2** | Igualación, la mayor decrece | las dos cantidades → cuánto quitar | − | 2 |
| **IG3** | Igualación | una cantidad y lo que hay que **añadir a la otra** → la otra | − | 3 |
| **IG4** | Igualación | una cantidad y lo que hay que **quitar a la otra** → la otra | + | 3 |
| **IG5** | Igualación | una cantidad y lo que hay que **añadirle** → la otra | + | 4 |
| **IG6** | Igualación | una cantidad y lo que hay que **quitarle** → la otra | − | 4 |

Notas imprescindibles:

- **La numeración no es universal.** CA1-CA6 coincide en todas las fuentes. En comparación e igualación, la tabla sigue la convención Riley/ABN (1-2 = diferencia desconocida); **Echenique (Gobierno de Navarra) numera distinto** (su «Comparar 1-2» es la comparada desconocida y «Comparar 3-4» la diferencia) (P). La correspondencia exacta de CM/IG con las fichas ABN no la he podido cotejar (actiludis.com y el banco de problemas de Averroes no respondían) **(no verificado)**. → En los datos del juego, guardar campos explícitos (`categoria`, `incognita`, `sentido`) y usar el código solo como etiqueta.
- La columna «Dific.» es **propuesta propia** apoyada en los datos de abajo.
- Martínez Montero habla de «cinco categorías en las estructuras aditivas y cuatro en las multiplicativas, que generan un total de 38 problemas diferentes» (P). La quinta aditiva parece ser el **reparto igualatorio** (inferencia mía; desglose de los 38 **no verificado**): pasar de una cantidad a otra hasta igualarlas («Ana tiene 20 cromos y Luis 8, ¿cuántos le da Ana para tener los mismos?»). En los libros ABN aparece en 3.º (tipos 1 y 4) y en 4.º con tres o cuatro cantidades (P, blog ABN).

**Datos de dificultad** (porcentaje de aciertos; Puig y Cerdán cap. 3, tabla 2) (P):

| Tipo | Nesher 1982 (2.º-6.º) | Riley 1983, 1.º | Riley 1983, 2.º |
|---|---|---|---|
| Combinar 1 / 2 | 79 / 52 | 100 / 39 | 100 / 70 |
| Cambio 1 / 2 | 82 / 75 | 100 / 100 | 100 / 100 |
| Cambio 3 / 4 | 72 / 77 | 56 / 78 | 100 / 100 |
| Cambio 5 / 6 | 48 / 49 | 28 / 39 | 80 / 70 |
| Comparar 1 / 2 (diferencia) | 76 / 66 | 28 / 22 | 85 / 75 |
| Comparar 3 / 4 (comparada) | 65 / 66 | 17 / 28 | 80 / 90 |
| Comparar 5 / 6 (referente) | 60 / 54 | 11 / 6 | 65 / 35 |

Lecturas útiles para diseñar:

1. Orden general: cambio < combinación < comparación; dentro de cada categoría, **la incógnita en la cantidad inicial o en el referente** (los «5 y 6») es lo más difícil porque no se puede simular la acción en el orden del texto (P). Echenique pide retomarlos en 2.º ciclo (P); los libros ABN de 3.º dedican un bloque a «los problemas difíciles de comparación e igualación» (P).
2. La estructura semántica pesa más que la longitud del enunciado; también influyen **el tamaño de los números** y **el orden de los datos** (dar el dato de la resta antes que el minuendo induce a sumar) (P).
3. **Lenguaje inconsistente**: en CA5/CA6, CM5/CM6 e IG3-IG6 la palabra clave («más», «gana», «faltan») apunta a la operación contraria. Echenique advierte del alumnado que asocia «más que» con sumar (P). Son los ítems que distinguen entre comprender y aplicar la palabra clave.
4. Bruno, Martinón y Velázquez (alumnado de 3.º a 6.º): la dificultad depende de **cómo se expresa la diferencia o la variación** y del orden de los datos (P, resumen del artículo).
5. Una ordenación global «cambio > igualación (91 %) > combinación (88 %) > comparación (81 %)» atribuida a Carpenter (1981) aparece en un resultado de búsqueda **(no verificado)**.

### 1.2 Estructura multiplicativa (una operación)

Clasificación de Vergnaud/Nesher recogida por Puig y Cerdán (P); el modelo ABN la organiza en 3 grupos y **11 categorías** (isomorfismo de medidas, escalares grandes y pequeños, producto cartesiano) (P, blog ABN); Echenique separa además «razón o tasa» y numera 6 tipos de «factor N» (P).

| Cód. | Categoría | Se conoce → se pregunta | Op. | Dific. |
|---|---|---|---|---|
| **IM1** | Isomorfismo de medidas (grupos iguales, tasa, precio) | n.º de grupos y tamaño → total | × | 1 |
| **IM2** | División **partitiva** (reparto) | total y n.º de grupos → tamaño de cada grupo | ÷ | 2 |
| **IM3** | División **cuotitiva** (agrupamiento, medida) | total y tamaño → n.º de grupos | ÷ | 3 |
| **EC1** | Escalar creciente («n veces más», doble, triple) | referente y factor → comparada | × | 2 |
| **EC2** | Escalar creciente | referente y comparada → factor | ÷ | 3 |
| **EC3** | Escalar creciente | comparada y factor → referente | ÷ | 4 |
| **ED1** | Escalar decreciente («n veces menos», mitad, tercio) | referente y factor → comparada | ÷ | 3 |
| **ED2** | Escalar decreciente | referente y comparada → factor | ÷ | 3 |
| **ED3** | Escalar decreciente | comparada y factor → referente | × | 4 |
| **PC1** | Producto cartesiano (combinatoria) | elementos de cada conjunto → combinaciones | × | 3 |
| **PC2** | Producto cartesiano inverso | combinaciones y un conjunto → el otro | ÷ | 4 |
| **RE1/RE2** | Disposición rectangular (filas × columnas) | filas y columnas → total / inverso | × / ÷ | 1 / 2 |

- Dificultad contrastada (P, Puig y Cerdán cap. 4): el isomorfismo de medidas es más fácil que el producto de medidas; **el producto cartesiano es «mucho más difícil»** que los demás modelos de multiplicación (estudio de Hart); **la partición es más fácil que la cuotición** (Bell, Fischbein y Greer); el alumnado arrastra modelos implícitos («multiplicar hace más grande», «el dividendo es mayor que el divisor»).
- Secuencia ABN: 3.º → IM1, IM2, IM3 e iniciación a la escala decreciente; 4.º → escala creciente, decreciente y producto cartesiano (P). Los códigos EC/ED son etiquetas propias; el blog ABN habla de «escalares grandes y pequeños».
- **«Veces más / veces menos» es ambiguo en español** («3 veces más» = ¿triple o cuádruple?). En el uso escolar equivale a «el triple». Recomendación: redactar con «el doble / el triple / {f} veces lo que…» y «la mitad / la tercera parte», y reservar «veces menos» para un nivel avanzado, siempre con apoyo gráfico.
- **Área**: el cálculo de áreas es saber del 3.er ciclo (`MAT.3.C.4.1`). En 2.º ciclo sí caben la **disposición en cuadrículas** como modelo de la multiplicación (`MAT.2.A.3.3`), la superficie como atributo medible (`MAT.2.B.1.1`) y medir con cuadrículas (`MAT.2.B.2.1`). → Usar «filas de sillas», «baldosas», «bancales»; no «m²» ni fórmulas.
- La división con **resto** obliga a interpretar: ignorarlo (cajas llenas), redondear hacia arriba (autobuses necesarios) o preguntar por él (libros sueltos). Es una fuente de ítems de mucha calidad para la fase de comprobación.

### 1.3 Problemas de dos o más operaciones

Dos clasificaciones complementarias, ambas útiles como parámetros del generador:

**a) Echenique (problemas de «segundo nivel» o combinados)** (P): por presentación → *fraccionados* (preguntas intermedias que dan el plan) / *compactos* (una sola pregunta final); por operaciones → *puros* (mismo campo: solo +/− o solo ×/÷) / *mixtos*; por orden de los datos → *directos* / *indirectos* (hay que reordenar). Los inicia al final de 3.º y son el núcleo de 4.º, exigiendo escribir el plan («primero calculo…, después…»).

**b) Martínez Montero (estructuras subyacentes, a partir de Nesher y Hershkovitz)** (P para la lista; definiciones resumidas por mí): 4 estructuras × 4 combinaciones (aditiva-aditiva, aditiva-multiplicativa, multiplicativa-aditiva, multiplicativa-multiplicativa).

| Estructura | Idea (la cantidad intermedia oculta es…) | Ejemplo escolar | Curso ABN |
|---|---|---|---|
| **Jerárquica** | el *todo* de una operación y una *parte* de la otra | 3 cajas de 12 lápices y 5 sueltos: ¿cuántos lápices? | iniciación 3.º, 4.º |
| **Compartir el todo** | el *todo* de las dos operaciones | 5 estantes de 12 libros se guardan en cajas de 10: ¿cuántas cajas? | 4.º |
| **Compartir la parte** | una *parte* de las dos operaciones | El huerto tiene 24 plantas; 15 son tomateras y el resto lechugas. El bancal 2 tiene esas lechugas y 6 zanahorias: ¿cuántas plantas tiene? | 3.er ciclo (no verificado) |
| **Doble inclusión** | según el blog ABN, las dos operaciones «incluyen dos datos comunes»; mi lectura: un dato interviene dos veces | Ana tiene 8 cromos y Luis 5 más que Ana: ¿cuántos tienen entre los dos? (ejemplo propio, no verificado) | 3.er ciclo; el blog la muestra en 5.º, en tres niveles |

Los ejemplos de la tabla son propios; las definiciones exactas están en Martínez Montero y Sánchez Cortés, *Resolución de problemas y método ABN* (Wolters Kluwer), que no he consultado.

Heurísticos de los libros ABN de 3.º y 4.º, convertibles en minijuegos (P): preguntas intermedias; buscar la **pregunta oculta**; de dos problemas de una operación hacer uno de dos (y al revés); problemas encadenados; inventar preguntas distintas con los mismos datos; inventar el texto a partir de la operación.

### 1.4 Otros tipos que pide el currículo

| Tipo | Qué es | Saber |
|---|---|---|
| Datos sobrantes | El enunciado trae datos que no hacen falta | `MAT.2.A.3.7` |
| Datos que faltan | No se puede resolver; hay que decir qué falta | `MAT.2.A.3.7` |
| Problemas abiertos / investigaciones | Varias soluciones válidas o hay que decidir | `MAT.2.A.3.6` |
| Recuento sistemático | Hallar *todas* las soluciones ordenadamente (novedad de 4.º en Echenique) | `MAT.2.A.1.1` |
| Invención de problemas | Crear pregunta, datos o enunciado; elegir la operación pertinente | `MAT.2.D.2.2` |
| Razonamiento lógico, inductivo, azar | Tipologías no aritméticas de Echenique | `MAT.2.D.1.1`, `MAT.2.E.2.x` |

Los libros los tratan como «estrategias» unidad a unidad. Santillana 4.º (Saber Hacer Contigo) (P): pasos para resolver un problema, completar y reconstruir el enunciado, sacar conclusiones, averiguar e inventar los datos que faltan, ordenar los datos, cambiar datos para obtener otra solución, inventar preguntas con los datos que sobran, elegir las preguntas que se pueden responder, elegir la pregunta que se responde con unos cálculos, elegir los cálculos que resuelven un problema. **Es prácticamente una lista de mecánicas de juego.**

### 1.5 Plantillas parametrizables ambientadas en el colegio

Principio: una **situación** con tres cantidades ligadas genera todos los subtipos según la variable que se oculte (`?`) y el sentido elegido. Variables entre llaves; `{x|y}` son alternativas ligadas al sentido.

**Techos numéricos** (válidos para todas, salvo indicación):

| | 3.º | 4.º |
|---|---|---|
| Naturales | T1: hasta 999 · T2-T3: hasta 9 999 | hasta 9 999 (currículo) · hasta 99 999 (ampliación libro) |
| Suma y resta | hasta 4 cifras; graduar sin/con llevadas | 4 cifras con llevadas y ceros intermedios |
| Multiplicación | tablas → 2-3 cifras × 1 cifra; ×10, ×100 | × 2 cifras; producto ≤ 9 999 (currículo) |
| División | de tabla → 2-3 cifras ÷ 1 cifra, exacta y con resto | 3-4 cifras ÷ 1 cifra; ÷ 2 cifras (ampliación libro) |
| Dinero | euros enteros; céntimos múltiplos de 5 o 10 | euros y céntimos cualesquiera (2 decimales solo como dinero) |

| ID | Categoría | Plantilla | Subtipos según `?` | Restricciones |
|---|---|---|---|---|
| CA-a | Cambio | «El lunes había {a} libros en la biblioteca del cole. Esta semana {se han devuelto\|se han prestado} {b}. El viernes hay {c}.» | ?c → CA1/CA2 · ?b → CA3/CA4 · ?a → CA5/CA6 | a, c ≤ techo; b < a; c = a ± b. 3.º: b ≤ 500. 4.º: forzar llevadas |
| CA-b | Cambio | «La clase tenía {a} € en la hucha de la excursión. {Ha ganado en el mercadillo\|Ha pagado del autobús} {b} €. Ahora tiene {c} €.» | ídem | 3.º: a ≤ 500, euros enteros. 4.º: a ≤ 2 000 |
| CO-a | Combinación | «En el patio hay {a} niñas y {b} niños. En total hay {t} escolares.» | ?t → CO1 · ?a o ?b → CO2 | t ≤ 600 (plausible para un colegio); a ≠ b |
| CO-b | Combinación | «En la feria del libro se han vendido {a} cuentos y {b} cómics: {t} libros en total.» | ídem; 4.º: tercera parte {c} atlas (CO con 3 partes) | 3.º: t ≤ 999. 4.º: t ≤ 9 999 |
| CM-a | Comparación | «El huerto de 3.º ha dado {a} kg de tomates y el de 4.º, {b} kg. El de 4.º ha dado {d} kg {más\|menos} que el de 3.º.» | ?d → CM1/CM2 · ?b → CM3/CM4 · ?a → CM5/CM6 | a, b ≤ 300; d ≥ 2; a ≠ b |
| CM-b | Comparación | «Lucía ha leído {a} páginas este mes y Hugo, {b}. Hugo ha leído {d} páginas {más\|menos} que Lucía.» | ídem | 3.º: ≤ 999. 4.º: ≤ 2 500 |
| IG-a | Igualación | «El equipo Rojo tiene {a} puntos y el Azul, {b}. Si el Rojo {gana\|pierde} {d} puntos, tendrá los mismos que el Azul.» | ?d → IG1/IG2 · ?a o ?b → IG3-IG6 según a quién se aplica el cambio | 3.º: ≤ 999. 4.º: ≤ 9 999 |
| IG-b | Igualación | «En el aula A hay {a} sillas y en la B, {b}. Para que haya las mismas hay que {llevar\|quitar} {d} sillas {a\|de} la B.» | ídem | a, b ≤ 40 (aula real) |
| IM1-a | Multiplicación (grupos) | «Han llegado {n} cajas de rotuladores con {k} rotuladores cada una. ¿Cuántos rotuladores han llegado?» | IM1 | 3.º: n 2-9, k 2-10 → k 11-99. 4.º: n 11-49, k 12-99 |
| IM1-b | Multiplicación (precio) | «La entrada al museo cuesta {p} € por persona. Vamos {n} escolares. ¿Cuánto pagamos en total?» | IM1 | 3.º: p 2-9, n 20-99. 4.º: p 3-15, n 26-120 |
| IM2-a | División partitiva | «En el comedor se reparten {t} croquetas a partes iguales entre {n} mesas. ¿Cuántas van a cada mesa?» | IM2; con resto: «¿cuántas sobran?» | 3.º: t = n·q, n 2-9, q 2-10 → t ≤ 999 con resto. 4.º: t ≤ 9 999, n 1 cifra (2 cifras = ampliación) |
| IM2-b | División partitiva | «Tenemos {t} plantones para {n} bancales del huerto, los mismos en cada uno. ¿Cuántos plantamos en cada bancal?» | ídem | ídem; t ≤ 500 |
| IM3-a | División cuotitiva | «Vamos {t} personas de excursión. En cada autobús caben {k}. ¿Cuántos autobuses hacen falta?» | IM3 con **resto → redondeo hacia arriba** | 3.º: k múltiplo de 10 (20-60). 4.º: k 25-55, t ≤ 600 |
| IM3-b | División cuotitiva | «Hay que guardar {t} libros en cajas de {k}. ¿Cuántas cajas se llenan? ¿Cuántos libros quedan sueltos?» | IM3 con cociente y resto | 3.º: k 2-9. 4.º: k 6-9, o 12-25 (ampliación) |
| ES-a | Escalar | «En el recreo, Leo ha dado {a} saltos a la comba. Sara ha dado {el doble\|el triple\|la mitad\|{f} veces lo que Leo}: {b} saltos.» | ?b → EC1/ED1 · ?f («¿cuántas veces…?») → EC2/ED2 · ?a → EC3/ED3 | f 2-5 (3.º: 2, 3, mitad); a ≤ 100; división exacta |
| ES-b | Escalar | «Un cómic cuesta {a} €. Un atlas cuesta {f} veces lo que el cómic: {b} €.» | ídem | a 3-12; f 2-6; 4.º admite a con céntimos (,50) |
| PC-a | Producto cartesiano | «Para la función hay {m} camisetas de colores distintos y {n} gorros distintos. ¿Cuántos disfraces diferentes se pueden formar?» | ?total → PC1 · ?n → PC2 | m, n 2-6; siempre con tabla o diagrama de árbol visible la primera vez |
| PC-b | Producto cartesiano | «El menú del comedor tiene {m} primeros y {n} segundos (y {r} postres). ¿Cuántos menús distintos se pueden elegir?» | PC1; tres factores solo en 4.º | m, n 2-5; r 2-3 |
| RE-a | Disposición rectangular | «En el salón de actos hay {f} filas con {c} sillas cada una. ¿Cuántas sillas hay?» | ?total → RE1 · ?f o ?c → RE2 | 3.º: f, c 2-10. 4.º: f 8-25, c 10-30 |
| RE-b | Disposición rectangular | «El suelo del porche tiene {f} filas de {c} baldosas. Se han roto {r}. ¿Cuántas están enteras?» | RE1 + cambio (dos operaciones) | cuadrícula visible; r < f·c |
| 2OP-a | Dos op., jerárquica (M→A) | «El cole compra {n} cajas de {k} cuadernos y además {s} cuadernos sueltos. ¿Cuántos cuadernos compra?» · variante «Tenemos {d} € y compramos {n} libros a {p} €. ¿Cuánto sobra?» | fraccionado ↔ compacto | 3.º: n, k de tabla; fraccionado. 4.º: compacto; k 12-48 |
| 2OP-b | Dos op., compartir el todo (A→M) | «Van de excursión {a} escolares de 3.º y {b} de 4.º en autobuses de {k} plazas. ¿Cuántos autobuses hacen falta?» | directo ↔ indirecto (dar k primero) | a + b ≤ 220; k 40-55; interpretar el resto |
| DS-a | Dato sobrante | «La biblioteca abre a las {h}. Tiene {a} cuentos y {b} cómics. Hoy han venido {v} escolares. ¿Cuántos libros hay?» | 1.º tocar los datos que NO hacen falta; 2.º resolver | 1 dato sobrante en 3.º; 2 en 4.º (uno con la misma unidad que los útiles) |
| DF-b | Dato que falta | «En el comedor hay {m} mesas iguales. ¿Cuántos escolares caben?» | Elegir «se puede / no se puede» y qué dato falta entre 3-4 opciones | distractores: datos reales pero irrelevantes (hora, precio) |
| AB-a | Abierto (presupuesto) | «Tienes {d} € para el rincón de lectura. Cuento {p1} €, cómic {p2} €, atlas {p3} €. Compra sin pasarte y gastando al menos {m} €.» | muchas soluciones; se valida por restricciones | 3.º: d ≤ 50, precios enteros. 4.º: d ≤ 200, precios con ,50 |
| AB-b | Recuento sistemático | «¿De cuántas formas puedes pagar {c} céntimos con monedas de 10, 20 y 50?» · «Sentamos a {t} escolares en mesas iguales: ¿qué mesas son posibles?» | hallar todas; premiar el orden | c ≤ 100; t con 4-8 divisores (24, 30, 36) |
| IN-a | Invención (pregunta) | Situación con datos y una operación dada ({a} × {b}): elegir, entre 4 preguntas, las que se responden con esa operación | 1-2 preguntas válidas | incluir una pregunta de otra estructura (trampa suma/producto) |
| IN-b | Invención (enunciado) | «Monta un problema que se resuelva con {a} − {b}»: tarjetas de contexto, datos y pregunta para ordenar; versión libre de texto para corrección entre iguales o del maestro | validar estructura, no redacción | 3.º: una operación. 4.º: dos operaciones |

Reglas del generador: (1) resultados nunca negativos y cantidades **plausibles** para el contexto (un aula no tiene 3 000 sillas); (2) variar **nombres, objetos y orden de los datos** entre repeticiones; (3) etiquetar cada ítem con `categoria/incognita/sentido/consistencia_lenguaje/n_operaciones/presentacion`; (4) nombres propios variados y sin estereotipos de género, y contextos «personal, escolar, social, científico y humanístico» como pide la CE1; (5) mismo enunciado, tres tamaños de número (pequeño para comprender, del curso, ampliación).

---

## 2. Cálculo: ABN, algoritmos tradicionales, barras de Singapur y cálculo mental

### 2.1 Método ABN (algoritmos Abiertos Basados en Números)

- **Autor y origen**: Jaime Martínez Montero, inspector de educación de Cádiz. Primer grupo en el curso 2008-2009 en los CEIP «Andalucía» y «Carlos III» de Cádiz (P). El autor afirmaba en 2018 que lo seguían «más de doscientos mil niños» (P, dato del propio autor). Anaya edita «Matemáticas ABN» (Primaria) y «Método ABN» (Infantil), adaptados a la LOMLOE (P, menú del catálogo de Anaya y blog del método); la existencia de edición andaluza de 4.º la da una fuente secundaria (S). **Cuántos centros andaluces lo usan: (no verificado).**
- **Idea**: *abiertos* = cada niño llega al resultado por pasos distintos según su dominio; *basados en números* = se opera con números completos (300, 40, 7), no con cifras sueltas; el formato deja a la vista todos los pasos intermedios. Desaparecen «las llevadas» y «los ceros al cociente» (P). Principios: igualdad, experiencia, números completos, transparencia, ritmo individual, autoaprendizaje y autocontrol (P). Marco: Enseñanza Matemática Realista (Freudenthal) (P).
- **Evidencia**: el estudio del autor (Bordón, 2011; 2.º de Primaria, 2 grupos ABN frente a 94 alumnos de 2 colegios concertados) da ventaja a ABN en cálculo mental, operaciones y problemas (P). Aragón, Canto, Marchena, Navarro y Aguilar (Revista de Psicodidáctica, 2017) comparan perfiles cognitivos ABN/tradicional y señalan mejor manejo de la memoria de trabajo en ABN (S, resumen). Faltan evaluaciones externas a gran escala **(no verificado)**.

**Formatos** (según Bordón 2011; los ejemplos numéricos de pasos son ilustrativos):

| Operación | Rejilla | Ejemplo |
|---|---|---|
| **Suma** | 3 columnas: lo que paso · sumando que crece · sumando que se agota | 389 + 149 → paso 100: 489 \| 49 → paso 11: 500 \| 38 → paso 38: **538** \| 0 |
| **Resta por detracción** (y comparación) | 3 columnas: quito · queda del minuendo · queda del sustraendo | 437 − 294 → quito 200: 237 \| 94 → quito 90: 147 \| 4 → quito 4: **143** \| 0 |
| **Resta en escalera ascendente** (igualación, «las vueltas») | 2 columnas: añado · llego a | 138 → 364: +2 (140), +60 (200), +164 (364) → 2 + 60 + 164 = **226** |
| **Resta en escalera descendente** | 2 columnas: bajo · llego a | 364 → 138: −200 (164), −20 (144), −6 (138) → **226** |
| **Producto** | 3 columnas: parte del multiplicando · producto parcial · acumulado | 213 × 4 → 200: 800 \| 800 → 10: 40 \| 840 → 3: 12 \| **852** |
| **División** | 3 columnas: por repartir · cantidad que reparto · cociente parcial | 633 ÷ 2 → 633: reparto 600 → 300; 33: reparto 20 → 10; 13: reparto 12 → 6; resto 1 → **316 r 1** |

Otras operaciones propias: *sumirresta* (suma y resta combinadas en una rejilla), *doble resta* o multirresta, *reparto igualatorio* (P). Cada formato va unido a un tipo de problema: detracción ↔ CA2; comparación ↔ CM; escalera ascendente ↔ IG1 (P).

**Convivencia con el algoritmo tradicional.** El currículo andaluz no impone algoritmo: pide operaciones «resueltas con flexibilidad y sentido», «estrategias y herramientas de resolución» (`MAT.2.A.3.4`) y cálculo mental (`MAT.2.A.3.1`). En la práctica hay centros 100 % ABN, centros tradicionales y mixtos; las familias suelen conocer solo el tradicional, y un alumno ABN no sabe (ni necesita) «llevarse una».

**Qué implica para el juego:**

1. **Validar el resultado, no el camino.** Nunca pedir «la llevada» ni casillas cifra a cifra como requisito.
2. Entrada con **teclado numérico propio** (botones grandes) que escriba de izquierda a derecha como al leer el número. El algoritmo tradicional produce las cifras de derecha a izquierda: ofrecer un modo opcional «escribir desde las unidades», no obligarlo.
3. **Borrador opcional** con dos pieles: «rejilla ABN» (filas libres con acumulado automático) y «cuenta en columnas». Quien calcule de cabeza o en papel no lo abre. El borrador no puntúa.
4. Las **ayudas** deben ser estrategias válidas para todos: descomponer, redondear y compensar, recta numérica, bloques de base 10. Evitar textos como «súmale la que te llevas».
5. En la división, aceptar **cociente y resto en dos campos** y, en problemas, la respuesta interpretada.
6. Ajuste del maestro: «Cálculo de la clase: ABN / tradicional / ambos», que solo cambia la piel del borrador y los ejemplos resueltos.

### 2.2 Modelo de barras (método Singapur)

- Enfoque **concreto → pictórico → abstracto** (CPA), heredero de las etapas de Bruner; el «modelado» con barras es la estrategia central de resolución de problemas (S, Wikipedia). La tipología habitual (parte-todo, comparación, antes-después) la describo de conocimiento general, sin fuente primaria leída en esta sesión **(no verificado)**.
- Correspondencia directa con las categorías semánticas:

| Modelo de barras | Dibujo | Categorías que resuelve |
|---|---|---|
| Parte-todo | una barra partida en trozos, con llave para el todo | CO1, CO2, CA1-CA6, IM1-IM3 (trozos iguales) |
| Comparación | dos barras alineadas a la izquierda; la diferencia es el tramo que sobresale | CM1-CM6, IG1-IG6 |
| Comparación multiplicativa | la barra del referente repetida *f* veces | EC1-ED3, fracción de una cantidad |
| Antes-después | dos estados de la misma barra | CA con incógnita inicial, dos operaciones |

- Para el juego es la mejor **representación intermedia** entre el texto y la operación: «arrastra los datos a la barra y marca con ? lo que buscas» comprueba la comprensión sin cálculo, sirve igual a ABN y a tradicional, y evidencia el criterio 1.2 («producir representaciones matemáticas… a través de esquemas o diagramas»).

### 2.3 Cálculo mental por estrategias y estimación

Lista contrastada con el cuadro de contenidos de Santillana 4.º (P) y los contenidos de los libros ABN (P):

| Estrategia | Ejemplos | Curso |
|---|---|---|
| Decenas, centenas y millares completos | 300 + 400; 2 000 − 500; 356 + 30 | 3.º |
| Complementos («amigos» del 100 y del 1 000) | 100 − 37; 1 000 − 250 | 3.º |
| Descomposición | 46 + 37 = 40 + 30 + 6 + 7 | 3.º |
| Completar la decena | 38 + 7 = 38 + 2 + 5 | 3.º |
| Compensación | +9 = +10 − 1; +19, +29, +99; +11 = +10 + 1; +21, +101 | 3.º-4.º |
| Dobles y mitades | doble de 36; mitad de 90; ×4 = doble del doble | 3.º-4.º |
| ×10, ×100, ×1 000 y ÷10, ÷100 | 37 × 100; 4 500 ÷ 10 | 3.º-4.º |
| Tablas extendidas | 6 × 70; 300 × 4; números terminados en 0 | 4.º |
| Propiedades del producto | ×5 = ×10 y mitad; factores cercanos a 100 (99 × 6) | 4.º |
| Estimación por redondeo | 487 + 312 ≈ 500 + 300; elegir el resultado razonable | 3.º-4.º |

- La estimación es saber propio (`MAT.2.A.2.2`) y parte de «tantear soluciones antes de realizar operaciones» (`MAT.2.A.3.7`). Formatos que funcionan en pantalla: elegir entre tres órdenes de magnitud («unos 80 / unos 800 / unos 8 000»), colocar en una recta numérica, «¿más o menos de…?». Puntuar por **intervalo de tolerancia**, nunca por exactitud.
- El cálculo mental se entrena en sesiones cortas y frecuentes (los libros lo llevan en una sección fija por unidad; SM Revuela intercala un «Laboratorio de cálculo mental» entre situaciones (S)). Encaja con «acelerar una obra» del modo normal: 5-10 ítems, 1-2 minutos.
- No cronometrar por defecto: la presión de tiempo mide velocidad de recuperación, perjudica a quien tiene ansiedad matemática (CE7) y castiga las estrategias ABN de varios pasos. Mejor racha y precisión; el tiempo, como reto opcional.

---

## 3. Fases de resolución de problemas y su traducción a una interfaz

El currículo andaluz fija cuatro fases (`MAT.2.A.3.5`): comprensión del enunciado, elaboración de un plan, ejecución del plan y comprobación de la solución; son las de Polya (comprender, concebir un plan, ejecutar, visión retrospectiva) que Echenique desarrolla para Primaria (P). Añade `MAT.2.A.3.7` (tantear antes de operar, datos que sobran), `MAT.2.A.2.5` (pruebas de las operaciones) y `MAT.2.A.2.6` (explicar proceso y resultado).

| Fase | Qué hace el alumno en el aula | Microinteracción (1 toque o arrastre) | Evidencia registrable |
|---|---|---|---|
| 1. Comprender | Lee, separa datos y pregunta, descarta lo sobrante, lo cuenta con sus palabras | Tocar la pregunta · tocar los datos útiles (los sobrantes se apagan) · elegir «¿qué nos piden?» entre 3 paráfrasis | 1.1, 2.2 |
| 2. Planificar | Decide operación(es) y orden; hace un esquema | Arrastrar datos a un modelo de barras · elegir operación (+ − × ÷) o **armar la expresión** con fichas · en dos pasos, ordenar «primero… después…» | 1.2, 2.1 |
| 2b. Estimar | Anticipa el orden de magnitud | Elegir entre 3 rangos o marcar en la recta (opcional, con bonus) | 2.2, saber A.2.2 |
| 3. Ejecutar | Calcula con su método | Teclado numérico; borrador opcional (ABN o columnas) | 2.2, cálculo |
| 4. Comprobar | ¿Responde a la pregunta? ¿Es razonable? ¿Lleva unidad? | Completar la frase respuesta eligiendo **unidad** («… autobuses») · «¿tiene sentido?» sí/no cuando el juego propone una solución absurda · prueba de la operación | 2.3 (4.º), 6.1 |

**Cómo evitar que sea pesado**

1. **Andamiaje decreciente**: guía completa solo en las 2-3 primeras apariciones de cada tipo de problema y cuando hay fallo; después, «modo exprés» con dos decisiones obligatorias: **expresión** (qué operación con qué datos) y **respuesta con unidad**. Las demás fases reaparecen como retos sueltos con premio.
2. **Fases como minijuegos independientes** (modo entrenamiento): «Caza el dato que sobra», «¿Qué operación es?» (sin calcular), «Estima», «¿Tiene sentido?», «Ponle la pregunta». Entrenan comprensión y plan en 20 segundos por ítem.
3. **Diagnóstico por fase**: guardar en qué paso falla (operación mal elegida / cálculo / unidad o interpretación del resto). Es justo lo que el maestro necesita y lo que un resultado final no dice.
4. **Retroalimentación del error con la estructura**, no con la respuesta: mostrar la barra o la escena («Hugo tiene MÁS que Lucía, y buscamos a Lucía…») y dejar reintentar con los mismos datos.
5. **Nada de palabras clave** como ayuda («si pone *más*, suma»): es la heurística que hunde los tipos 5-6 e inconsistentes. La ayuda debe ser «represéntalo».
6. **Lectura**: enunciados de 2-3 frases cortas, pregunta en línea aparte, audio opcional (botón «escuchar») para que la lectura no tape la competencia matemática; el criterio 1.1 incluye mensajes «verbales, escritos o visuales».
7. En problemas de dos operaciones, el paso «plan» es obligatorio aunque sea por orden de fichas: Echenique exige en 4.º explicitar «qué pienso hacer primero, con qué operación y para qué» (P).
8. Comprobación con sentido: de vez en cuando el juego da una solución ya hecha (de un personaje) con un error típico para **corregirla**; es comprobación sin repetir la cuenta y alimenta 2.3.b.

---

## 4. Secuenciación real: libros de 3.º y 4.º frente al currículo andaluz

### 4.1 Aclaración sobre los proyectos editoriales

- **Anaya «Pieza a Pieza» no es LOMLOE**: es el proyecto anterior (LOMCE, Andalucía 2019; su programación cita el RD 126/2014 y la Orden de 17-3-2015) (P). El proyecto LOMLOE de Anaya es **«Operación Mundo»** (2022-2023, con edición «para centros educativos de Andalucía»); además el catálogo actual ofrece «Matemáticas ABN», «Mates EnForma» y «MiRA Primaria» (P).
- Santillana: «Saber Hacer Contigo» (LOMCE) → **«Construyendo mundos»** (LOMLOE) → «Construyendo nuevos mundos» (2026) (S).
- SM: «Savia / Más Savia» (LOMCE) → **«Revuela»** (LOMLOE, 2022-2023) (P/S).
- Edelvives: **«FanFest»** (LOMLOE) y el más reciente «Viaje al Centro de la Curiosidad» (S).
- Vicens Vives: **«Comunidad Zoom»** y, para Andalucía, «Abanico» (S); también edita el método finlandés «Tuhattaituri» (S).

### 4.2 Índices

**Santillana «Construyendo mundos»** (P: índice del libro digital oficial en Blinklearning)

| Trim. | 3.º | 4.º |
|---|---|---|
| 1.º | 1 Números de cuatro cifras · 2 Sumas y restas · 3 Rectas y ángulos · 4 La multiplicación | 1 Números de cuatro y de cinco cifras · 2 Sumas y restas · 3 La multiplicación · 4 Ángulos y polígonos |
| 2.º | 5 Práctica de la multiplicación · 6 La división · 7 Práctica de la división · 8 Las figuras planas | 5 La división · 6 Práctica de la división · 7 Fracciones · 8 Los cuerpos geométricos |
| 3.º | 9 Medidas de longitud · 10 La capacidad y la masa · 11 El tiempo y el dinero · 12 Los cuerpos geométricos | 9 Números decimales · 10 El tiempo y el dinero · 11 Longitud · 12 Capacidad y masa |

En 3.º no hay unidad de fracciones ni de decimales (las fracciones pasan a 4.º) y en ninguno de los dos cursos hay unidad propia de estadística y probabilidad: en el proyecto anterior iban como «tratamiento de la información» dentro de las unidades (P para Saber Hacer Contigo; para Construyendo mundos, no verificado).

**Santillana «Saber Hacer Contigo» (LOMCE), como contraste.** 4.º (P, muestra oficial): 1 Números de hasta **siete** cifras · 2 Suma, resta y multiplicación (por 2 y 3 cifras) · 3 División · 4 Práctica de la división (divisor de 2 cifras) · 5 Ángulos y circunferencias (medida y trazado) · 6 Fracciones (propias e impropias, fracción de un número) · 7 Números decimales. Operaciones · 8 Tiempo y dinero (horas, minutos y segundos) · 9 Polígonos (perímetro, **área con un cuadrado unidad**) · 10 Longitud · 11 Capacidad y masa · 12 Cuerpos geométricos. 3.º (S): Números de cuatro y cinco cifras · Sumas y restas · Rectas y ángulos · Multiplicación · Práctica de la multiplicación · División · Práctica de la división · Figuras planas · Fracciones y decimales · Unidades de medida · Medida del tiempo · Cuerpos geométricos.

**Anaya**

- «Operación Mundo» 3.º Andalucía (P, programación de la editorial): situación 1 «Es igual, pero no es lo mismo», 10-12 sesiones, 1.er trimestre: números de tres cifras, de cuatro cifras, comparación, redondeo, ordinales y sección de problemas «Lo resuelvo sin problema»; cita los saberes andaluces con «hasta el 9999». Resto del índice de 3.º y 4.º: **(no verificado)**; la secuenciación completa está en Issuu (enlazada en Fuentes), sin texto extraíble.
- «Pieza a Pieza» 3.º Andalucía (P): unidad 1 «Los números de hasta cinco cifras», 12-15 sesiones.
- Edición anterior de 4.º (S; ISBN 978-84-698-5084-8): Los números de cinco cifras · La suma y la resta · La multiplicación · Estadística · La división · Las fracciones · Los números decimales y el dinero · Geometría plana · La medida del tiempo · La medida de la longitud · La medida de la capacidad y de la masa · Figuras planas y cuerpos geométricos; repaso trimestral tras la 4.ª, 8.ª y 12.ª.
- «Matemáticas ABN» LOMLOE (P, blog del método): **3.º** hasta 10 000; fracciones (concepto, equivalentes, recta); sumas y restas, dobles restas, sumirrestas, reparto igualatorio; tablas «sencillas y extendidas», doble-triple-cuádruple, productos con dinero; iniciación a la división por una cifra; tiempo, billetes hasta 200 €, km-m-dm-cm, tonelada, L-dL-cL-mL; rectas, polígonos hasta el decágono, perímetro, circunferencia, cuerpos; diagramas de barras dobles y pictogramas; álgebra con letras, probabilidad, calculadora. **4.º** hasta 100 000; fracciones (ordenación, fracción como división, suma y resta con igual denominador) y **decimales hasta las centésimas**; base dos; numeración egipcia y romana; producto por una y dos cifras; división por una cifra (también con decimales en el dividendo); operaciones combinadas.

**SM «Revuela»** (P para la estructura de 3.º, índice en librería; S para los contenidos): no hay unidades con nombre de contenido sino **24 situaciones de aprendizaje en 3 bloques**: sentido numérico (9), sentido de la medida y espacial (6), sentido estocástico y resolución de problemas (9), con títulos temáticos («¿Un planeta superpoblado…?», «Historia de un batido», «Divide y vencerás»); se vende por bloques o en trimestres. Contenidos de 4.º (S): números de cuatro cifras y entrada a los de cinco; sumas y restas, signo ≠; multiplicar por una, dos y tres cifras; división entre una, dos y tres cifras; fracciones con denominador hasta 12 y relación fracción-décima; fracciones equivalentes; planos e itinerarios; rectas, simetrías; circunferencia, ángulos, polígonos, perímetros; cuerpos; tiempo, precios y cambio; longitud, masa y capacidad; diagrama de barras (simple, doble, horizontal), sectores, histograma y polígono de frecuencias; moda; seguro, posible, imposible. 3.º (S): números hasta cuatro cifras; división exacta e inexacta; rectas, ángulos, cuerpos, circunferencia; barras, pictogramas, gráficos de líneas.

**Edelvives «Viaje al Centro de la Curiosidad»** (S): 9 unidades, tres por trimestre. 3.º: Números de 4 cifras · La multiplicación · Propiedades de la multiplicación · La división · Las fracciones · La medida · Elementos del plano · Figuras y cuerpos geométricos · Estadística y probabilidad. 4.º: Números de 4 y 5 cifras · La multiplicación · La división · División por 2 y 3 cifras · Las fracciones · La medida · Elementos de geometría · Figuras y cuerpos geométricos · Estadística y probabilidad. Índice de «FanFest»: **(no verificado)**.

**Vicens Vives «Comunidad Zoom» 4.º** (S): Números de cuatro a seis cifras · Suma, resta y multiplicación · Práctica de la multiplicación · La división · Las fracciones · Los números decimales · Longitud y tiempo · Masa y capacidad · Ángulos y movimientos · Figuras geométricas · Cuerpos geométricos · Estadística y probabilidad. Índice de 3.º y de «Abanico»: **(no verificado)**.

### 4.3 Patrón común y qué cambia de 3.º a 4.º

Orden casi universal: **1.er trimestre** numeración, suma y resta, inicio de la multiplicación (y un tema de geometría para airear); **2.º trimestre** multiplicación y división (y fracciones en 4.º); **3.er trimestre** medida (longitud, masa, capacidad, tiempo, dinero), geometría de cuerpos y estadística/probabilidad, que es lo que más veces se queda sin dar.

| Contenido | 3.º (libros LOMLOE) | 4.º (libros LOMLOE) |
|---|---|---|
| Numeración | hasta 9 999 (ABN: 10 000) | 5 cifras (Santillana, Edelvives, SM); hasta 6 (Vicens Vives); 100 000 (ABN) |
| Suma y resta | hasta 4 cifras, con llevadas | combinadas, paréntesis, estimación |
| Multiplicación | tablas, × 1 cifra, ×10/100 | × 2 cifras (y 3 en SM); propiedades |
| División | de tabla; ÷ 1 cifra, exacta y con resto | ÷ 1 cifra con ceros en el cociente; ÷ 2 cifras (y 3 en SM/Edelvives) |
| Fracciones | iniciación (o nada: Santillana) | propias, comparación, fracción de una cantidad, equivalentes |
| Decimales | solo dinero | décimas y centésimas; suma y resta (Santillana, Vicens Vives, ABN) |
| Medida | m, cm, km; kg, g; l; reloj y calendario | equivalencias, forma compleja/incompleja, intervalos de tiempo |
| Geometría | rectas, ángulos (tipos), polígonos, perímetro, cuerpos | clasificación de triángulos y cuadriláteros, circunferencia, simetría y traslación, cuerpos |
| Estadística y azar | tablas, barras, pictogramas; seguro/posible/imposible | barras dobles, moda (y sectores/histograma en SM); comparar probabilidades |
| Problemas | una operación de todas las categorías; inicio de dos operaciones | dos operaciones compactos; escalares y combinatoria |

### 4.4 Desajustes entre el currículo andaluz (2.º ciclo) y los libros

| Tema | Orden de 30-5-2023, 2.º ciclo | Libros | Decisión sugerida |
|---|---|---|---|
| Tope numérico | **9 999** para todo el ciclo (`A.1.1`, `A.2.3`, `A.3.1`, `A.4.1`) | 4.º llega a 5-6 cifras (7 en LOMCE) | Techo «currículo» por defecto; 5 cifras como ampliación activable |
| Decimales | No aparecen; solo **euros y céntimos** (`A.5.1`). Decimales hasta milésimas: 3.er ciclo (`MAT.3.A.2.3`) | Unidad de decimales en 4.º | Decimales solo como dinero; «décimas y centésimas» en ampliación |
| Fracciones | Propias, denominador ≤ 12, comparar y ordenar (`A.2.4`, `A.4.2`) | Impropias, equivalentes, suma con igual denominador (ABN 4.º) | Núcleo: representar, comparar, fracción de cantidad sencilla |
| Multiplicación y división | Sin número de cifras; «con flexibilidad y sentido»; división «como reparto y partición» (`A.3.2`, `A.3.4`) | ×2-3 cifras; ÷2-3 cifras | × 2 cifras sí en 4.º; ÷ 2 cifras como ampliación |
| Operaciones combinadas | «Simples o combinadas» es redacción de 3.er ciclo (`MAT.3.A.3.2`) | Jerarquía y paréntesis en 4.º | Dentro de problemas de dos pasos; sin drill de jerarquía |
| Área | Superficie como atributo; **perímetro** (`C.4.1`). Áreas: 3.er ciclo (`MAT.3.C.4.1`) | «Área con un cuadrado unidad» (Santillana LOMCE 4.º) | Contar cuadrados (`B.2.1`), sin fórmulas |
| Ángulos | Amplitud como atributo (`B.1.1`); grados e instrumentos: 3.er ciclo (`MAT.3.B.1.1`, `B.2.1`) | Medida y trazado con transportador en 4.º | Clasificar comparando con el recto; sin grados |
| Unidades | km, m, cm, mm; kg, g; l, ml; convertir **a unidades más pequeñas** (`B.1.2`, `B.3.1`) | dm, dam, hm, dl, cl, t; complejo/incomplejo | Solo las del currículo y conversión «hacia abajo» en el núcleo |
| Tiempo | año, mes, semana, día, hora, minutos (`B.1.3`) | añaden segundos | Segundos fuera del núcleo |
| Movimientos | Traslaciones y simetrías (`C.3.1`, `C.3.2`); giros en 3.er ciclo | algún libro añade giros | Sin giros |
| Coordenadas | Itinerarios en planos (`C.2.3`); cartesianas en 3.er ciclo (`MAT.3.C.2.2`) | «coordenadas de casillas/puntos» (Santillana LOMCE) | Cuadrícula tipo «barcos» sí; ejes no |
| Estadística | Pictogramas, barras, lectura de histogramas, frecuencia absoluta, **moda**, comparar dos conjuntos (`E.1.x`) | sectores, polígono de frecuencias (SM) | Media y sectores fuera (3.er ciclo) |
| Probabilidad | Seguro/posible/imposible; comparación intuitiva (`E.2.x`) | alineado | — |
| Propios del currículo andaluz | Ordinales hasta 99.º, números romanos «como vestigio del Patrimonio Cultural Andaluz», magia educativa y juegos de mesa (`A.2.7`, `A.2.8`, `A.3.4`), ODS (`F.2.7`), pensamiento computacional (`D.4.1`) | cobertura desigual | Oportunidad: el juego puede cubrir lo que el libro deja flojo |

Conclusión operativa: **los saberes son de ciclo**; el reparto 3.º/4.º lo decide cada centro (normalmente, el libro). La diferencia oficial entre cursos está en los **criterios** (letra `a` = 3.º, «comenzar a…», «de forma pautada»; letra `b` = 4.º, mayor autonomía; el criterio 2.3 solo existe en 4.º).

---

## 5. Evaluación en Andalucía y lo que puede aportar el juego

### 5.1 Marco normativo (Orden de 30 de mayo de 2023, cap. III) (P)

- Art. 9: evaluación «continua, global, competencial, formativa, integradora, diferenciada y objetiva»; referentes = **criterios de evaluación**, que miden el grado de consecución de las competencias específicas.
- Art. 10.1: se evalúa «preferentemente, a través de la observación continuada».
- Art. 10.2: los criterios «han de ser medibles», con «mecanismos objetivos de observación».
- Art. 10.4: instrumentos variados («cuestionarios, formularios, presentaciones, exposiciones orales, edición de documentos, pruebas, escalas de observación, rúbricas o portfolios»); se fomentan **coevaluación, evaluación entre iguales y autoevaluación**.
- Art. 10.5: todos los criterios de una competencia específica **valen lo mismo**.
- Calificación del área en términos cualitativos: IN, SU, BI, NT, SB; el boletín informativo para las familias añade la escala numérica (IN 1-4, SU 5, BI 6, NT 7-8…) (P).
- En Séneca el cuaderno del profesorado asocia actividades evaluables a criterios (S, guías de centros; no he revisado la versión actual). Existe en este repo `docs/investigacion/seneca-exportacion.md`, que no he abierto.

### 5.2 Criterios del 2.º ciclo: qué evidencia puede dar el juego

Son 8 competencias específicas y 17 criterios (16 en 3.º).

| Criterio | Resumen | Evidencia del juego | Fiabilidad |
|---|---|---|---|
| 1.1 | Comprender problemas y preguntas (verbal, escrito, visual) | Aciertos en «¿qué nos piden?», datos útiles y sobrantes, elección de operación sin calcular | Alta |
| 1.2 | Producir representaciones (esquemas, diagramas) | Modelos de barras, tablas y rectas montados correctamente | Alta |
| 2.1 | Comparar y emplear estrategias | Uso de estrategias distintas (estima, descompone, usa barra); elegir entre dos resoluciones dadas | Media |
| 2.2 | Obtener soluciones | Problemas resueltos por categoría semántica y número de operaciones | Alta |
| 2.3 (4.º) | Demostrar la corrección y la coherencia con el contexto | Pruebas de operaciones, «¿tiene sentido?», interpretación del resto, unidad | Media-alta (falta argumentar) |
| 3.1 | Conjeturas sobre patrones y propiedades | Series, «¿qué pasará si…?», regularidades de las tablas | Media |
| 3.2 | Plantear problemas y preguntas | Minijuegos de invención (pregunta, datos, enunciado) | Media; texto libre → revisión humana |
| 4.1 | Automatizar paso a paso (pensamiento computacional) | Programar rutinas del colegio: secuencias y bucles de producción | Media-alta |
| 4.2 | Herramientas tecnológicas en la resolución | Uso pertinente de calculadora, borrador, recta | Media |
| 5.1 | Conexiones entre ideas matemáticas | Tareas de gestión que mezclan dinero, medida y cálculo | Media |
| 5.2 | Matemáticas en la vida cotidiana e información gráfica | Leer gráficos de la propia escuela-ciudad para decidir | Alta |
| 6.1 | Reconocer lenguaje y vocabulario matemático | Vocabulario, signos, lectura de números, ordinales, romanos | Alta (reconocer); baja (expresión oral) |
| 6.2 | Explicar procesos y resultados | Ordenar los pasos de una resolución; explicación oral → la valora el maestro | Baja |
| 7.1 | Identificar las propias emociones, pedir ayuda solo cuando hace falta | Check-in emocional; patrón de uso de pistas | Indicio |
| 7.2 | Actitud ante el error, perseverancia | Reintentos tras fallo, vuelta a retos difíciles | Indicio |
| 8.1 | Trabajo en equipo respetuoso | Nada automático; modo equipos con rúbrica del maestro | Solo apoyo |
| 8.2 | Reparto de tareas y responsabilidades | Roles asignados en retos cooperativos | Solo apoyo |

Pautas para el registro:

1. Etiquetar **cada actividad** con criterio(s) y saber(es); un mismo ítem puede alimentar 1.1 y 2.2.
2. Guardar **evidencias, no notas**: intentos, aciertos, ayuda usada, fase del fallo, fecha. El juego ofrece al maestro un «grado de logro orientativo» por criterio (iniciado / en proceso / conseguido / destacado) con el recuento que lo justifica, y el maestro decide.
3. Distinguir «con ayuda» de «sin ayuda»: el propio currículo gradúa así («de forma pautada», «comenzar a»).
4. Informe por alumno y por grupo: mapa de calor criterios × alumnado y otro categorías de problema × alumnado (dónde se atasca la clase).
5. Privacidad: alias o número de lista, datos en el dispositivo o en la hoja del centro; nada de nombres reales en el repo.

### 5.3 Lo que un juego NO puede evaluar y cómo contribuir

- **No puede** observar la comunicación oral, la argumentación (6.2, parte de 2.3 y 3.x), la escucha activa, el respeto ni la gestión real de la frustración (CE7 y CE8). Un contador de reintentos no es «perseverancia»: puede ser tanteo al azar.
- **Sí puede** crear las situaciones y dejar huella para la observación del maestro:
  1. **Check-in emocional** de 1 toque al empezar y al terminar un reto difícil («¿cómo te sientes ante este reto?», 4-5 caras con nombre). Trabaja `MAT.2.F.1.1` y da material para 7.1. No se puntúa.
  2. **Error como parte del juego**: nunca perder recursos por fallar; segundo intento con apoyo; mensajes de proceso («has probado otra estrategia»); logro «Lo conseguí al tercer intento». Coherente con 7.2 y `MAT.2.F.1.3`.
  3. **Pedir ayuda con criterio**: pistas graduadas y gratuitas, registrando si se piden tras intentarlo (7.1: «pidiendo ayuda solo cuando sea necesario»).
  4. **Autoevaluación** al cerrar una misión: «¿qué me ha costado?», «¿qué estrategia he usado?» (diana o semáforo), exportable al porfolio. La norma la fomenta (art. 10.4).
  5. **Modo equipos en clase** (pizarra digital o una tablet por pareja): retos de colegio compartido con **roles asignados** (lector, calculista, comprobador, portavoz) que rotan, como pide literalmente la CE8, y una **rúbrica de observación** imprimible para 8.1 y 8.2.
  6. **Coevaluación**: problemas inventados por un equipo que resuelve y valora otro (3.2 y 8.x).
  7. **Proyectos con ODS** (`MAT.2.F.2.7`): consumo de agua del colegio en gráficas de barras, huerto, reciclaje, como misiones cooperativas.
  8. Mujeres y hombres matemáticos como personajes del colegio (`MAT.2.F.2.4`, contribución de las matemáticas).

---

## 6. Propuesta de mapa de destrezas de 3.º y 4.º (80 destrezas)

Curso = cuándo se introduce según el patrón de los libros (los saberes son de ciclo). «Ampl.» = fuera del currículo andaluz del 2.º ciclo pero presente en los libros de 4.º. Los saberes se citan sin el prefijo `MAT.2.`.

| ID | Destreza | Curso | Prerrequisitos | Saber |
|---|---|---|---|---|
| N01 | Leer y escribir números hasta 9 999 | 3.º | (2.º: hasta 999) | A.2.3 |
| N02 | Valor posicional; componer y descomponer (UM, C, D, U) | 3.º | N01 | A.2.1, A.4.1 |
| N03 | Comparar y ordenar hasta 9 999 con <, >, = | 3.º | N01 | A.4.2, D.3.3 |
| N04 | Recta numérica y conteos de 10 en 10, de 100 en 100, de 1 000 en 1 000 | 3.º | N01 | A.1.1, A.2.3 |
| N05 | Redondear a la decena, la centena y el millar | 3.º | N02 | A.2.2 |
| N06 | Ordinales hasta 99.º | 3.º-4.º | N01 | A.2.7 |
| N07 | Números romanos | 4.º | N02 | A.2.8 |
| N08 | Números de 5 cifras | 4.º Ampl. | N02 | (sobre A.2.3) |
| S01 | Sumar y restar decenas, centenas y millares completos | 3.º | N02 | A.3.1 |
| S02 | Suma hasta 4 cifras con llevadas (cualquier algoritmo) | 3.º | N02 | A.3.4 |
| S03 | Resta hasta 4 cifras con llevadas (cualquier algoritmo) | 3.º | S02 | A.3.4 |
| S04 | Relación suma-resta; prueba de la resta | 3.º | S03 | A.4.3, A.2.5 |
| S05 | Complementos a 100 y a 1 000 | 3.º | S01 | A.3.1 |
| S06 | Cálculo mental por compensación (+9, +11, +19, +99) | 3.º-4.º | S01 | A.3.1 |
| S07 | Estimar el resultado de una operación por redondeo | 3.º-4.º | N05, S02 | A.2.2, A.3.7 |
| S08 | Sumas y restas encadenadas y con paréntesis | 4.º | S03 | A.3.4, D.3.1 |
| M01 | Multiplicación como suma repetida, grupos iguales y cuadrícula | 3.º | S02 | A.3.3 |
| M02 | Tablas del 2, 5 y 10 | 3.º | M01 | A.3.3 |
| M03 | Tablas del 3, 4 y 6 | 3.º | M02 | A.3.3 |
| M04 | Tablas del 7, 8 y 9 | 3.º | M03 | A.3.3 |
| M05 | Doble, triple y mitad | 3.º | M02 | A.3.1 |
| M06 | Multiplicar por 10, 100, 1 000 y por decenas completas | 3.º | M02, N02 | A.3.1, A.4.1 |
| M07 | Multiplicar 2-3 cifras por 1 cifra | 3.º | M04, S02 | A.3.4 |
| M08 | Usar las propiedades (conmutativa, asociativa, distributiva) para calcular | 4.º | M07 | A.3.4 |
| M09 | Multiplicar por 2 cifras | 4.º | M07, M06 | A.3.4 |
| D01 | División como reparto y como agrupamiento | 3.º | M01 | A.3.2 |
| D02 | Divisiones de tabla (inversa de la multiplicación) | 3.º | M04, D01 | A.4.3 |
| D03 | División exacta y entera: el resto | 3.º | D02 | A.3.4 |
| D04 | Dividir 2-4 cifras entre 1 cifra (ceros en el cociente en 4.º) | 3.º-4.º | D03, M07 | A.3.4 |
| D05 | Prueba de la división | 4.º | D04 | A.2.5 |
| D06 | Dividir entre 2 cifras | 4.º Ampl. | D04, M09 | (sobre A.3.4) |
| F01 | Fracción como parte de un todo (mitad, tercio, cuarto) | 3.º | D01 | A.2.4 |
| F02 | Leer, escribir y representar fracciones propias (denominador ≤ 12) | 3.º-4.º | F01 | A.2.4 |
| F03 | Comparar y ordenar fracciones (igual denominador o igual numerador; con la unidad) | 4.º | F02 | A.4.2 |
| F04 | Fracción de una cantidad en contextos (1/2, 1/4, 3/4 de…) | 4.º | F02, D02 | A.3.1, A.2.4 |
| E01 | Monedas y billetes: componer una cantidad | 3.º | N01 | A.5.1 |
| E02 | Sumar y restar precios en euros y céntimos | 3.º | S02, E01 | A.5.1 |
| E03 | Dar y comprobar el cambio | 3.º | E02, S05 | A.5.1 |
| E04 | Presupuesto, ahorro y compra responsable (comparar opciones) | 4.º | E02, M07 | A.5.1 |
| E05 | Décimas y centésimas como números decimales | 4.º Ampl. | E02, F02 | (MAT.3.A.2.3) |
| P01 | Identificar pregunta, datos útiles y datos que sobran o faltan | 3.º | — | A.3.5, A.3.7 |
| P02 | Problemas de cambio y combinación (CA1-CA4, CO1-CO2) | 3.º | S02, P01 | A.3.2 |
| P03 | Problemas de comparación e igualación directos (CM1-CM4, IG1-IG2) | 3.º | P02 | A.3.2 |
| P04 | Problemas aditivos inversos o inconsistentes (CA5-6, CM5-6, IG3-6) | 3.º-4.º | P03, S04 | A.3.2, A.4.3 |
| P05 | Problemas de grupos iguales: multiplicar, repartir y agrupar (IM1-IM3) | 3.º | M04, D02, P01 | A.3.2 |
| P06 | Interpretar el resto en un problema | 3.º-4.º | P05, D03 | A.2.5 |
| P07 | Problemas de «doble, triple, veces» (escalares) | 4.º | P05, M05 | A.3.2 |
| P08 | Combinaciones (producto cartesiano) y filas × columnas | 4.º | M04 | A.3.2, A.3.3 |
| P09 | Dos operaciones con preguntas intermedias (fraccionados) | 3.º | P02, P05 | A.3.5 |
| P10 | Dos operaciones compactos (plan propio) | 4.º | P09 | A.3.5 |
| P11 | Comprobar la solución: razonable, con unidad, responde a la pregunta | 3.º-4.º | S07 | A.2.5, A.2.6 |
| P12 | Inventar o completar problemas (pregunta, datos, enunciado) | 3.º-4.º | P02 | D.2.2 |
| P13 | Problemas abiertos y recuento sistemático | 4.º | P05 | A.3.6, A.1.1 |
| U01 | Medir y dibujar longitudes con regla (cm y mm) | 3.º | N01 | B.2.2 |
| U02 | Unidades de longitud (km, m, cm, mm) y paso a la unidad menor | 3.º-4.º | M06 | B.1.2, B.3.1 |
| U03 | Masa (kg, g) y capacidad (l, ml): equivalencias | 3.º-4.º | M06 | B.1.2, B.3.1 |
| U04 | Estimar medidas y elegir unidad e instrumento | 3.º | U01 | B.3.2, B.1.1 |
| U05 | Comparar y ordenar medidas; problemas de medida | 4.º | U02, U03 | B.3.1, B.3.3 |
| U06 | Leer el reloj analógico y digital | 3.º | (2.º: en punto y media) | B.2.2, B.1.3 |
| U07 | Calendario y equivalencias (año, mes, semana, día, hora, minuto) | 3.º | N01 | B.1.3 |
| U08 | Duraciones y horarios (intervalos de tiempo) | 4.º | U06, S03 | B.1.3 |
| G01 | Rectas, semirrectas, segmentos; paralelas y perpendiculares | 3.º | — | C.2.1, C.1.3 |
| G02 | Ángulos: recto, agudo y obtuso | 3.º-4.º | G01 | B.1.1, C.1.3 |
| G03 | Polígonos: lados y vértices; circunferencia y círculo | 3.º | G01 | C.1.1 |
| G04 | Clasificar triángulos y cuadriláteros | 4.º | G03, G02 | C.1.1, C.1.3 |
| G05 | Perímetro de figuras planas | 3.º-4.º | S02, U01 | C.4.1 |
| G06 | Cuerpos geométricos: prismas, pirámides, redondos; caras, aristas, vértices | 3.º-4.º | G03 | C.1.1, C.1.4 |
| G07 | Simetrías y traslaciones | 3.º-4.º | G03 | C.3.1, C.3.2 |
| G08 | Planos, cuadrículas e itinerarios | 3.º-4.º | — | C.2.2, C.2.3 |
| G09 | Componer y descomponer figuras; superficie contando cuadrados | 4.º | G03, M01 | C.1.2, B.2.1 |
| A01 | Series y patrones numéricos y geométricos | 3.º | N04 | D.1.1 |
| A02 | Igualdades con hueco (□ + 7 = 15; 4 × □ = 28) | 3.º-4.º | S04, D02 | D.3.2 |
| A03 | Comparar expresiones con =, ≠, < y > | 4.º | A02 | D.3.1, D.3.3 |
| A04 | Secuencias de instrucciones y bucles (algoritmos sencillos) | 3.º-4.º | — | D.4.1 |
| T01 | Leer tablas y pictogramas | 3.º | N01 | E.1.1 |
| T02 | Leer gráficos de barras | 3.º | T01 | E.1.1 |
| T03 | Recoger y recontar datos; frecuencia absoluta; construir el gráfico | 3.º-4.º | T02 | E.1.2, E.1.3 |
| T04 | La moda | 4.º | T03 | E.1.4 |
| T05 | Comparar dos conjuntos de datos (barras dobles) y sacar conclusiones | 4.º | T02 | E.1.5, E.3.1 |
| T06 | Seguro, posible, imposible; más y menos probable | 3.º-4.º | — | E.2.1, E.2.2, E.2.3 |

Cada destreza P se subdivide por subtipo de la tabla 1 (el dominio de «P04» son en realidad 8 contadores). Transversales no listadas (se registran en cualquier actividad): fases de resolución (`A.3.5`), explicación del proceso (`A.2.6`), uso de medios tecnológicos (`D.4.2`) y todo el sentido socioafectivo (`F`).

---

## Implicaciones para el juego

1. **Modelar problemas como datos estructurados** (`situación`, tres cantidades, `incógnita`, `sentido`, `consistencia`) y generar el texto desde plantillas; nunca escribir problemas sueltos ni guiarse solo por los códigos CA/CM/IG (hay numeraciones distintas).
2. **Progresión por estructura, no por operación**: CA1/CA2/CO1/IM1 → CO2/CA3/CA4/CM1-2/IG1-2/IM2 → CM3-4/IM3/escalares directos → inversos (los «5 y 6») y producto cartesiano → dos operaciones. Los tipos difíciles reaparecen espaciados durante todo el curso.
3. **Separar las dos dificultades**: mismo enunciado con números pequeños (comprensión pura) y luego con números del curso. Si falla con pequeños, el problema es de comprensión; si solo con grandes, de cálculo. Registrar ambos.
4. **Minijuego «¿Qué operación es?» sin calcular** como pieza central del entrenamiento: es lo que más discrimina y lo más rápido de jugar.
5. **Incluir siempre un porcentaje de ítems inconsistentes** y de datos sobrantes en cualquier tanda de problemas, para que la estrategia de la palabra clave no funcione.
6. **No usar «veces más/veces menos»** en los niveles básicos: «doble, triple, mitad, {f} veces lo que…».
7. **Validar resultado y decisiones, nunca el algoritmo.** Borrador opcional con piel ABN y piel tradicional; ajuste por clase.
8. **Teclado numérico propio**, entrada de izquierda a derecha, campos separados para cociente y resto, y respuesta final con **unidad** elegida.
9. **Modelo de barras interactivo** como representación común (evidencia del criterio 1.2 y ayuda principal ante el error).
10. **Fases de Polya con andamiaje decreciente**: guía completa al conocer cada tipo y tras fallo; modo exprés (expresión + respuesta con unidad) cuando hay dominio; estimación como bonus.
11. **Guardar la fase del fallo** (comprensión / plan / cálculo / comprobación) y mostrarla al maestro por alumno y por grupo.
12. **Doble techo de contenidos**: «currículo andaluz» (por defecto y único evaluable por criterio) y «ampliación de libro» (5 cifras, décimas y centésimas, ÷ 2 cifras, área por cuadrados), activable por el maestro.
13. **Desbloqueo alineado con el curso real**: T1 numeración, suma, resta e inicio de multiplicación; T2 multiplicación y división (fracciones en 4.º); T3 medida, geometría, estadística. Permitir al maestro reordenar o abrir todo (cada editorial ordena distinto y SM va por bloques).
14. **Dar peso a lo que el libro deja para el final**: medida, estadística, probabilidad, romanos, ordinales, pensamiento computacional. En un juego de gestión salen solos (horarios, comedor, censo del cole, turnos automáticos).
15. **Cálculo mental en dosis cortas** (5-10 ítems) ligado a «acelerar» tareas, por estrategias con nombre («compensación», «amigos del 100»); sin cronómetro por defecto.
16. **La división con resto como mecánica de gestión** (autobuses, mesas, cajas): obliga a interpretar y es un saber del currículo.
17. **Etiquetar cada actividad con criterio y saber** desde el primer día (los códigos están en `datos/curriculo-primaria-andalucia.json`); el informe por criterios sale después casi gratis.
18. **Informe de evidencias, no de notas**: grado de logro orientativo por criterio con el recuento que lo justifica; los 17 criterios pesan igual dentro de su competencia.
19. **CE7**: check-in emocional, error sin castigo, pistas graduadas, autoevaluación final. **CE8**: modo equipos con roles rotatorios y rúbrica imprimible. No fingir que el juego puntúa estas competencias.
20. **Invención de problemas** en dos niveles: por construcción con tarjetas (autocorregible) y texto libre para coevaluación.
21. **Contextos escolares plausibles** con cantidades realistas, nombres variados y sin estereotipos; contextos sociales, científicos y ODS en los «eventos» del juego.
22. **Audio y enunciados cortos**: la lectura no debe ser la barrera (criterio 1.1 admite mensajes orales y visuales).
23. **Para bajar a 1.er ciclo**: tope 999, solo estructura aditiva (los tipos fáciles), unidades metro-kilo-litro, reloj en punto y media. **Para subir a 3.er ciclo**: decimales hasta milésimas, fracción-decimal-porcentaje, proporcionalidad, áreas, media y rango. El mapa de destrezas debe admitir esas extensiones sin rehacer el modelo de datos.

**Qué evitar**: problemas-ejercicio siempre con la incógnita al final; pistas por palabra clave; exigir llevadas o un formato de cuenta; cronómetro obligatorio; penalizar el error con pérdida de recursos; decimales, áreas con fórmula o grados como contenido obligatorio de 2.º ciclo; cantidades inverosímiles; notas numéricas automáticas por competencia; presentar CE7 y CE8 como «evaluadas por el juego».

---

## Dudas abiertas para Pablo

1. **¿Cómo calculáis en tu centro: ABN, tradicional o mezcla?** Decide la piel por defecto del borrador y los ejemplos resueltos.
2. **¿Qué libro usáis en 3.º y 4.º** (editorial y proyecto)? Con él se fija el orden de desbloqueo por defecto.
3. **Techo de 4.º**: ¿currículo estricto (9 999, sin decimales) o «nivel libro» (5 cifras, décimas y centésimas, división por 2 cifras) activado de serie?
4. **Registro para evaluar**: ¿quieres informe por criterio exportable para el cuaderno de Séneca? ¿Con qué identificación del alumnado (alias, número de lista)?
5. **Tiempo**: ¿admites retos cronometrados opcionales (récords de tablas) o prefieres que no exista el reloj?
6. **Modo equipos**: ¿lo usarías en clase (pizarra digital o parejas con tablet) con roles y rúbrica, o el juego es sobre todo individual?
7. **Texto libre** (inventar problemas, explicar cómo lo he hecho): ¿lo revisarías tú o entre iguales, o lo dejamos solo en versiones autocorregibles?

---

## Fuentes

Normativa y currículo
- Orden de 30 de mayo de 2023 (BOJA 104, 2-6-2023), arts. 9-10 y Anexo II: https://www.juntadeandalucia.es/boja/2023/104/39
- Extracción local: `/home/user/normativa-primaria-andalucia/areas/matematicas/curriculo.md` (líneas 262-445 para el 2.º ciclo; 1.er y 3.er ciclo para el contraste).

Tipología y dificultad de los problemas
- Puig, L. y Cerdán, F., *Problemas aritméticos escolares*, cap. 3 (adición y sustracción; tablas de Nesher 1982 y Riley 1983): https://www.uv.es/puigl/lpae3.pdf
- Ídem, cap. 4 (multiplicación y división; Vergnaud, Hart, Bell-Fischbein-Greer): https://www.uv.es/puigl/lpae4.pdf
- Echenique Urdiain, I. (2006), *Matemáticas. Resolución de problemas. Educación Primaria*, Gobierno de Navarra (tipología, fases de Polya, taller por ciclos): https://www.orientacionandujar.es/wp-content/uploads/2014/12/RESOLUCI%C3%93N-DE-PROBLEMAS-PRIMARIA-ISABEL-ECHENIQUE.pdf
- Bruno, A., Martinón, A. y Velázquez, F. (2001), «Algunas dificultades en los problemas aditivos», *Suma* 37: https://revistasuma.fespm.es/sites/revistasuma.fespm.es/IMG/pdf/37/083-094.pdf
- Universitat de València, «Problemas aritméticos verbales»: https://www.uv.es/videodidmat/25-26/DARP_IGB_3C/g-problemas_verbales/html/problemas-aritmeticos-verbales.html
- No accesibles en esta sesión: banco de problemas de Averroes (https://blogsaverroes.juntadeandalucia.es/bpmoya/files/2025/05/CLASIFICACION-y-BANCO-DE-PROBLEMAS-para-Ed-Primaria.pdf) y actiludis.com.

ABN
- Martínez Montero, J. (2011), «El método de cálculo abierto basado en números (ABN) como alternativa de futuro…», *Bordón* 63(4), 95-110: https://recyt.fecyt.es/index.php/BORDON/article/download/29070/15514/91909
- Martínez Montero, J. (2018), «El cálculo ABN», *Padres y Maestros* 376: https://revistas.comillas.edu/index.php/padresymaestros/article/download/10666/10063/23131
- Blog oficial del método, «Novedades libros de texto Matemáticas ABN 2.º Ciclo» (2023): https://algoritmosabn.blogspot.com/2023/05/novedades-libros-de-texto-matematicas_18.html
- Ídem, «Tipología de problemas multiplicativos I» (2017): https://algoritmosabn.blogspot.com/2017/02/tipologia-de-problemas-multiplicativos-i.html
- Ídem, «Resolución de problemas de doble inclusión» (2019), vía búsqueda del blog: https://algoritmosabn.blogspot.com/search?q=%22doble+inclusi%C3%B3n%22
- Aragón et al. (2017), *Revista de Psicodidáctica* 22(1) (solo resumen): https://ojs.ehu.eus/index.php/psicodidactica/article/view/16396

Singapur
- Wikipedia, «Método Singapur» (enfoque CPA, modelado): https://es.wikipedia.org/wiki/M%C3%A9todo_Singapur

Libros de texto
- Santillana, Construyendo mundos 3.º, índice del libro digital: https://www.blinklearning.com/coursePlayer/curso2.php?idcurso=4335354
- Santillana, Construyendo mundos 4.º, índice del libro digital: https://www.blinklearning.com/coursePlayer/curso2.php?idcurso=4840934
- Santillana, Saber Hacer Contigo 4.º, muestra oficial (índice y cuadro de contenidos): https://back-edupack.santillana.es/file/repository/934643.pdf
- Anaya, Matemáticas 3 Operación Mundo, propuesta didáctica Andalucía: https://www.anayaeducacion.es/catalogo/primaria/matematicas-3-propuesta-didactica-9788469899748
- Anaya, programación de la situación de aprendizaje 1 (Andalucía): https://www.anayaeducacion.es/descargas/anaya_educacion/demos/7880851_DPG_5905.docx
- Anaya, secuenciación de contenidos Operación Mundo (Issuu, no extraída): https://issuu.com/grupoanayasa/docs/secuenciacion_o.mundo_ep_mec
- Anaya, Pieza a Pieza 3.º Andalucía, programación de la unidad 1: https://grc.anaya.es/grw/4401122/docs/Mat3p_and_u01.pdf
- SM, Revuela 3.º, índice en ficha de librería: https://ammonralibreria.com/libro/9788413925318-matematicas-3-primaria-revuela-comunidad-de-madrid/
- Fichas de solucionario.es (secundarias; declaran haber leído las muestras oficiales): https://solucionario.es/3-primaria-matematicas-santillana-soluciones/ · https://solucionario.es/4-primaria-matematicas-anaya-soluciones/ · https://solucionario.es/3-primaria-matematicas-sm-revuela-solucionario/ · https://solucionario.es/4-primaria-matematicas-sm-revuela-solucionario/ · https://solucionario.es/3-primaria-matematicas-edelvives-soluciones/ · https://solucionario.es/4-primaria-matematicas-edelvives-soluciones/ · https://solucionario.es/4-primaria-matematicas-vicens-vives-soluciones/ · https://solucionario.es/3-primaria-matematicas-vicens-vives-soluciones/
