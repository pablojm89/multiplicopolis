# El barrio y sus negocios: cuentas auténticas, cadenas con el colegio y encaje curricular

**Resumen (conclusión):** El barrio encaja en el currículo andaluz, pero no como «escalón del 2.º ciclo»: como lugar aparece literalmente en el 1.er ciclo (CMN.1.C.3.3 «El barrio, la localidad y el municipio»). Lo que sí es propio de 3.º y 4.º son las cuentas que se hacen en él: céntimos y cambio (MAT.2.A.5.1), kilos y gramos, fracciones como «cuarto y mitad», sectores de producción y «el valor, el control del dinero y los medios de pago» (CMN.2.C.1.5).
La escala del mapa (colegio → barrio → comarca) no debe marcar la progresión entre ciclos; debe marcarla la complejidad de las cuentas: euros enteros en 1.er ciclo, euros y céntimos sin decimales en 2.º, decimales, porcentajes y préstamos en 3.º.
De los juegos de tienda probados, los que mejor enseñan son aquellos donde la cuenta decide el resultado (Lemonade Stand, la balanza con precio de PhET) y los peores son los que convierten al niño en mecanógrafo de una calculadora (Grocery Cashier).
Recomendación: el colegio sigue siendo el centro y el único sitio donde se «gasta»; el barrio se abre por calles de 3-4 negocios y cada negocio existe porque el colegio le pide algo. Empezar con 12 negocios, sin marcas, y con metas colectivas en lugar de «hacerse rico».

---

## 0. Método y fiabilidad

| Bloque | Qué se hizo | Fiabilidad |
|---|---|---|
| Currículo | Lectura directa de la Orden de 30 de mayo de 2023 ya extraída en `/home/user/normativa-primaria-andalucia` (Matemáticas y Conocimiento del Medio, los tres ciclos). Las citas entre comillas son literales. | Alta |
| Juegos probados | Jugados con un navegador automatizado (Playwright) el 28-11-2026: **Money Master** (Maths Is Fun, en euros), **Grocery Cashier** (alojado en Cokitos), **Lemonade Stand** (Coolmath Games, un día completo de venta), **Razón unitaria / De compras** (PhET, en español). **Papa's Pizzeria** solo hasta el tutorial del primer día. Capturas en `/tmp/claude-0/-home-user-multiplicopolis/cdd7cb5e-981f-5879-96b2-e496d9dbecc5/scratchpad/barrio/` (carpeta temporal). | Alta en lo descrito; son partidas cortas |
| Juegos no probados | Motion Math: Pizza!, Coffee Shop, caja registradora de Digipuzzle (el servidor no cargó), Toy Shop Money de Topmarks (error 403), Hay Day, Township, Animal Crossing, Stardew Valley, Good Pizza Great Pizza, tycoons de Roblox. Descritos a partir de Wikipedia, fichas y reseñas. | Media; se marca cada caso |
| Precios | Panel de consumo del Ministerio de Agricultura (junio 2026, hogares) y Observatorio de Precios de Castilla-La Mancha (mayo 2026, supermercados). No se encontró fuente andaluza equivalente ni precios de tienda de barrio. | Media: son medias de supermercado, no de panadería o mercado |
| Educación financiera | Marco UE/OCDE de competencias financieras para niños y jóvenes (PDF oficial en español, leído) y la sección de Primaria de Finanzas para Todos (leída). | Alta |
| Catálogo, cadenas y propuestas | Elaboración propia a partir de lo anterior. Las cuentas «auténticas» de cada negocio son conocimiento común del comercio español; no se han contrastado con comerciantes. | Propuesta, no dato |

No se ha podido leer `docs/investigacion/mundo-colegio-andaluz-como-ciudad.md` porque aún no existe; lo que aquí se dice del colegio habrá que casarlo con ese documento.

---

## 1. Encaje curricular del barrio

### 1.1 Qué dice Conocimiento del Medio, ciclo a ciclo

| Tema | 1.er ciclo (1.º-2.º) | 2.º ciclo (3.º-4.º) | 3.er ciclo (5.º-6.º) |
|---|---|---|---|
| Barrio, localidad, municipio | **CMN.1.C.3.3** «La vida en sociedad. Espacios, recursos y servicios del entorno. El barrio, la localidad y el municipio. Formas y modos de interacción social en espacios públicos.» | **CMN.2.C.1.4** «La organización del territorio en Andalucía, España y en Europa.» · **CMN.2.C.3.3** provincias y comunidades. El barrio ya no se nombra; el foco sube a localidad y provincia. | **CMN.3.C.4.6** «Agenda Urbana. El desarrollo urbano sostenible. La ciudad como espacio de convivencia.» |
| Trabajo y profesiones | **CMN.1.C.3.6** «Ocupación y trabajo. Identificación de las principales actividades profesionales y laborales de hombres y mujeres en el entorno.» | **CMN.2.C.2.2** «Las huellas de la historia en lugares, edificios, objetos, oficios o tradiciones de la localidad y de Andalucía.» | **CMN.3.C.1.6** «Hombres y mujeres en los distintos ámbitos: académico, profesional, social y cultural.» · **CMN.3.C.4.4** «Los agentes económicos y los derechos laborales.» |
| Economía, sectores y dinero | No aparece. | **CMN.2.C.1.5** «Usos del espacio por el ser humano y evolución de las actividades productivas. Los sectores de producción en España y Andalucía. El valor, el control del dinero y los medios de pago.» · **CMN.2.C.2.3** «los intercambios comerciales (de dónde viene el dinero, los trabajos no remunerados)». | **CMN.3.C.4.3** «Las actividades económicas y los sectores productivos de Andalucía, España y Europa.» · **CMN.3.C.4.4** «La influencia de los mercados (de bienes, financiero y laboral)… El valor social de los impuestos… Publicidad, consumo responsable (necesidades y deseos)… planificación de los ingresos, gastos, ahorro». |
| Consumo responsable | **CMN.1.C.4.3** uso responsable del agua, residuos, «reducción, reutilización y reciclaje». | **CMN.2.C.4.3** «El consumo y la producción responsables, la alimentación equilibrada y sostenible, el uso eficiente del agua y la energía… la prevención y la gestión de los residuos.» | **CMN.3.C.4.4** (necesidades y deseos, derechos del consumidor) · **CMN.3.C.4.5** huella ecológica. |
| Servicios públicos e instituciones | **CMN.1.C.3.6** «Conocimiento del Ayuntamiento y los servicios públicos.» | **CMN.2.C.3.4** «Las principales instituciones y entidades del entorno local, regional y nacional y los servicios públicos que prestan.» Criterio 9.2 de 3.º: «órganos de gobierno y funciones de la administración local». | **CMN.3.C.3.4** entidades políticas y administrativas del entorno local, andaluz y nacional. |
| Plano, mapa e itinerarios | **CMN.1.C.1.4** «Itinerarios y trayectos, desplazamientos y viajes.» | **CMN.2.C.1.2** «Mapas y planos en distintas escalas. Técnicas de orientación.» | **CMN.3.C.1.3** representación cartográfica con TIG, Europa y el mundo. |
| Movilidad | **CMN.1.C.3.8** peatones y transporte. | **CMN.2.C.3.5** «La ciudad como espacio de convivencia. Normas de circulación, señales y marcas viales. Movilidad segura, saludable y sostenible.» | Dentro de CMN.3.C.4.6. |

### 1.2 Qué saberes de Matemáticas conectan

| Saber | Texto (resumido o literal) | Dónde vive en un barrio |
|---|---|---|
| **MAT.1.A.5.1** (1.er ciclo) | «Sistema monetario europeo: monedas (1, 2 euros) y billetes de euro (5, 10, 20, 50 y 100), valor y equivalencia.» **No hay céntimos.** | Tienda con precios en euros enteros. |
| **MAT.2.A.5.1** | «Cálculo y estimación de cantidades y cambios (euros y céntimos de euro) en problemas de la vida cotidiana: ingresos, gastos y ahorro. Decisiones de compra responsable.» | Cobrar, dar la vuelta, hacer caja, hucha del barrio. |
| **MAT.3.A.6.1** (3.er ciclo) | «consumo responsable (valor/precio, calidad/precio y mejor precio)… precios, intereses y rebajas… Planificación del gasto personal. Préstamos y depósitos.» | Rebajas en porcentaje, banco con intereses, mejor oferta. |
| MAT.2.A.2.4 | Fracciones propias con denominador hasta 12. | Medio kilo, un cuarto, «cuarto y mitad», media docena, porciones. |
| MAT.2.A.3.1-3.4 | Cálculo mental, elegir operación, tablas, las cuatro operaciones. | Varias unidades al mismo precio, repartir en bandejas, pedidos por cajas. |
| MAT.2.A.2.2 / A.3.7 | Estimación y tanteo antes de operar. | «¿Me llega con 10 €?» antes de pasar por caja. |
| MAT.2.A.2.5 / A.4.3 | Comprobar con la operación inversa; relación suma-resta. | Dar el cambio contando hacia delante; cuadrar la caja. |
| MAT.2.A.2.7 / A.2.8 | Ordinales hasta 99.º; números romanos. | El turno en la carnicería; el reloj del ayuntamiento. |
| MAT.2.B.1.2 / B.2.2 / B.3.1 | km, m, cm, mm; kg, g; l, ml; balanzas, cinta métrica, reloj; equivalencias a la unidad menor. | Pesar fruta, medir tela o listones, servir zumo. |
| MAT.2.B.1.3 | Horas y minutos; duración de periodos. | Horarios de apertura, hornadas, autobuses. |
| MAT.2.C.2.3 / C.4.1 | Itinerarios en planos; perímetros. | Reparto por el barrio; vallar el huerto. |
| MAT.2.D.1.1 / D.3.2 | Patrones; dato desconocido en una igualdad. | Cenefas de la mercería; «¿cuánto me falta para…?». |
| MAT.2.E.1.1-1.5 / E.2 | Gráficos de barras y pictogramas, moda, comparación; suceso seguro, posible, imposible. | Ventas de la semana; tómbola de la feria. |
| MAT.2.F.2.7 | Proyectos ODS: «gráficas de barras sobre el consumo de agua». | Punto limpio, huerto. |

Dos límites del 2.º ciclo que condicionan todo el diseño:

- **No hay números decimales.** Aparecen en 3.er ciclo (MAT.3.A.2.3 «números naturales y decimales hasta las milésimas»). En 3.º y 4.º el dinero se trabaja como «euros y céntimos de euro», dos unidades. No cabe «1,5 kg a 2,30 €/kg» resuelto con decimales; sí cabe «un kilo y medio» resuelto por partes.
- **Los números llegan a 9999.** Cualquier importe del juego expresado en céntimos cabe en ese rango hasta 99 € 99 cts. Es una coincidencia útil: la aritmética interna puede ir siempre en céntimos sin salirse del currículo.

### 1.3 ¿Encaja «colegio → barrio → localidad → comarca/Andalucía» con 1.er → 2.º → 3.er ciclo?

Solo a medias, y conviene no forzarlo.

- **En Conocimiento del Medio la escala va un paso por delante de lo que se suponía.** El barrio es contenido explícito del 1.er ciclo, junto con la familia, el colegio, el ayuntamiento y las profesiones. El 2.º ciclo ya mira a la localidad, la provincia, Andalucía y España (sectores, instituciones, planos a escala). El 3.º mira a Andalucía, España, Europa y el mundo (mercados, impuestos, empresas).
- **En Matemáticas ocurre lo contrario: el barrio «con cuentas» es de 2.º ciclo.** Un alumno de 1.er ciclo conoce el barrio, pero su currículo de dinero solo tiene monedas de 1 y 2 euros y billetes. No puede dar la vuelta de 2 € 35 cts. Un alumno de 3.º y 4.º ya tiene céntimos, cambio, gramos, fracciones y multiplicación: lo necesario para llevar una tienda.
- **Conclusión de diseño.** El barrio vale para los tres ciclos. Lo que cambia entre ciclos es la complejidad económica, y el mapa puede crecer algo con ella sin que sea una regla rígida:

| Ciclo | El barrio como… | Cuentas | Hasta dónde llega el mapa |
|---|---|---|---|
| 1.er | Lugar: quién trabaja dónde, qué se compra en cada tienda, cómo se llega. | Contar, euros enteros, sumar y restar hasta 999, reloj en punto y media. | Colegio y su calle. |
| 2.º | Economía pequeña: tiendas que cobran, pesan, piden género y hacen caja; sectores (huerto → obrador → tienda). | Euros y céntimos, cambio, kg y g, l y ml, fracciones, multiplicar y dividir, gráficos. | Colegio, barrio y dos o tres proveedores «de fuera» (huerta, almazara, molino). |
| 3.er | Barrio conectado: mayoristas, cooperativas, banco con intereses, impuestos municipales, rebajas. | Decimales, porcentajes, proporcionalidad, escalas, presupuesto. | Localidad, comarca y Andalucía (rutas, mapas a escala). |

El 2.º ciclo, que es el primero que se va a hacer, es justo el punto donde colegio y barrio se necesitan: los tres sectores de producción de CMN.2.C.1.5 se pueden ver sin salir de un barrio andaluz con huerto, obrador y tiendas.

---

## 2. Catálogo de negocios y servicios de un barrio andaluz (34)

Lectura de las tablas: **Cuentas auténticas** = lo que de verdad se calcula allí. **Mini-juegos** = cómo se responde en tablet. **Papel** = qué hace en el bucle de gestión. Todos los códigos son MAT.2.*.

### 2.1 Alimentación

| Negocio | Cuentas auténticas | Saberes | Mini-juegos (respuesta) | Papel en la gestión |
|---|---|---|---|---|
| **Panadería** | Barras y bollos por unidades y docenas; hornadas con hora de salida; encargos del día siguiente; vuelta de importes pequeños. | A.3.3, A.3.4, A.5.1, B.1.3 | «La hornada»: 4 bandejas de 6 molletes, ¿cuántos salen? (teclado). «El encargo»: el cole pide 3 docenas y media (tocar bandejas hasta completar). «La vuelta»: pagan 2 € por 1 € 60 cts (arrastrar monedas). | Primer negocio. Recibe harina, produce pan. Sirve bocadillos al recreo y al comedor. |
| **Obrador / pastelería** | Recetas y proporciones (doble, mitad); porciones de tarta; pesar ingredientes; encargos con fecha. | A.2.4, A.3.4, B.1.2, B.3.1 | «Doble receta»: 250 g de harina para 1 bizcocho, ¿para 2? (dial de gramos). «Parte la tarta»: 8 porciones, se llevan 3 (tocar porciones y elegir la fracción). «Pesa justo»: llegar a 750 g con pesas de 500, 250 y 100 (arrastrar). | Pide harina, huevos, leche. Produce tartas para cumpleaños y fiestas del cole (evento). |
| **Frutería** | Pesar y cobrar al peso; precio por kilo; medio kilo y cuarto; fruta de temporada; cajas de género. | A.5.1, A.2.4, B.1.2, B.2.2, B.3.1 | «La balanza»: echar naranjas hasta 1 kg 500 g (arrastrar piezas, la aguja se mueve). «¿Cuánto es?»: medio kilo a 2 € 20 cts el kilo (teclado en euros y céntimos). «De temporada»: ordenar frutas por mes (arrastrar al calendario). | Compra al huerto y a la huerta de fuera. Sirve fruta del recreo y al comedor. |
| **Carnicería-charcutería** | «Cuarto y mitad» (375 g, uso popular; no verificado en fuente), filetes por unidades, precio por kilo y por 100 g, número de turno. | A.2.4, A.2.7, A.5.1, B.3.1 | «Su turno»: van por el 37.º, tienes el 42.º, ¿cuántos faltan? (teclado). «Cuarto y mitad»: elegir el peso correcto en gramos (tocar opción o dial). «Loncha a loncha»: 100 g cuestan 1 € 40 cts, ¿y 300 g? (teclado). | Sirve al comedor (menú semanal). Pide por kilos. |
| **Pescadería** | Peso, limpiar y trocear (rodajas iguales), hielo, pescado del día según lonja. | A.3.2, B.1.2, A.5.1 | «En rodajas»: una merluza de 1 kg 200 g en 6 rodajas iguales (teclado). «El más barato hoy»: comparar tres carteles (tocar). | Puesto del mercado. Sirve al comedor los viernes. |
| **Mercado de abastos** | Varios puestos, comparar precios, lista con presupuesto, horario de mañana. | A.5.1, A.2.2, A.4.2, E.1.1 | «La lista»: comprar 5 cosas sin pasar de 10 € (arrastrar al capazo; el total no se ve hasta confirmar). «¿Dónde está más barato?» (tocar puesto). | Edificio agrupador: frutería, carnicería y pescadería pueden ser puestos suyos y ahorrar arte. |
| **Ultramarinos / súper de barrio** | Tique de compra, ofertas 2×1 y 3×2, packs frente a unidades, reponer estanterías, caducidades. | A.5.1, A.3.4, A.2.5, B.1.3 | «Revisa el tique»: hay un error, ¿en qué línea? (tocar). «¿Sale a cuenta el 3×2?» (elegir y justificar con una cuenta). «Reponer»: caben 24 botes en 4 filas iguales (teclado). | Proveedor general del comedor: aceite, leche, legumbres. |
| **Churrería-bar** | Raciones y medias raciones, chocolate en ml, comandas de mesa, tiempos de fritura. | B.1.2, B.3.1, A.3.4, B.1.3 | «La comanda»: 3 chocolates y 2 raciones (sumar tocando la carta). «Sirve 250 ml» (deslizar el nivel de la jarra). «Cuánto queda»: de 2 l se han servido 5 tazas de 250 ml (teclado). | Evento de domingo y de feria. Pide harina, aceite, leche. |
| **Heladería** | Bolas y tarrinas, combinaciones de sabores, litros de cubeta, temporada. | A.3.3, D.1.1, B.1.2, E.1.4 | «Combina»: 3 sabores y 2 tamaños, ¿cuántos helados distintos? (construirlos tocando). «El sabor de moda» (leer un gráfico de barras y tocar). | Estacional (verano). Genera datos de ventas para gráficos. |
| **Quiosco** | Golosinas a céntimos, cromos por sobres, pagar con monedas pequeñas, colecciones. | A.5.1, A.3.4, A.1.1 | «Con 1 €»: ¿qué combinación de chuches llega justo? (arrastrar). «El álbum»: tengo 96 cromos de 240, ¿cuántos faltan? ¿cuántos sobres de 6? (teclado). | Importes muy pequeños: ideal para iniciar el cambio en 3.º. Sin marcas reales. |

### 2.2 Comercio de calle

| Negocio | Cuentas auténticas | Saberes | Mini-juegos (respuesta) | Papel en la gestión |
|---|---|---|---|---|
| **Papelería-copistería** | Material por unidades y por cajas, fotocopias a tantos céntimos, lotes para una clase, presupuesto. | A.3.4, A.5.1, D.2.1 | «Lote para 25»: lápices en cajas de 12, ¿cuántas cajas? ¿cuántos sobran? (teclado). «Fotocopias»: 30 copias a 5 cts (teclado). «El presupuesto»: rellenar una tabla cantidad × precio (tocar celdas). | El gran proveedor del colegio: cada aula nueva necesita su lote. |
| **Librería** | Precio fijo, colecciones numeradas, encargos, semanas de espera. | A.2.7, A.5.1, B.1.3 | «La colección»: faltan los tomos 4.º, 7.º y 9.º (ordenar en la estantería). «¿Me llega?»: tengo 20 €, quiero dos libros (estimar y tocar sí o no). | Surte a la biblioteca escolar. Evento: Día del Libro. |
| **Ferretería** | Tornillos por cajas o al peso, metros de cuerda o cadena, medidas en mm y cm, pintura por litros y superficie. | B.1.2, B.2.2, B.3.1, A.3.4 | «Corta a medida»: 2 m 40 cm de cuerda (arrastrar la tijera sobre una cinta métrica). «¿Cuál encaja?»: tornillo de 35 mm frente a 4 cm (tocar). «Botes de pintura»: hacen falta 12 l, hay botes de 4 l y de 750 ml (teclado). | Materiales para construir y mejorar el colegio. |
| **Mercería / telas** | Tela por metros y centímetros, cinta, botones por docenas, cenefas. | B.1.2, B.3.1, D.1.1, C.3.2 | «Mide la tela»: 1 m 75 cm (deslizar la tela sobre el metro del mostrador). «La cenefa»: continuar el patrón (tocar la pieza siguiente). «Botones»: 3 docenas y media (teclado). | Disfraces de carnaval, trajes de la función, banderines de feria. |
| **Zapatería** | Tallas (serie numérica), pares, rebajas en euros (no en porcentaje en 2.º ciclo), cajas en almacén. | A.4.2, D.1.1, A.5.1 | «El almacén»: ordenar cajas por talla (arrastrar). «Rebaja»: costaba 34 €, baja 6 € (teclado). | Secundario. En 3.er ciclo pasa a rebajas en porcentaje. |
| **Floristería / vivero** | Ramos con número fijo de flores, macetas por bandejas, riego en ml, días de crecimiento. | A.3.4, B.1.2, B.1.3 | «Ramos iguales»: 36 claveles en ramos de 6 (repartir arrastrando). «El riego»: 200 ml por maceta y 8 macetas (teclado). | Decora el patio. Cruces de Mayo y patios como evento andaluz. |
| **Farmacia** | Dosis en ml, cada cuántas horas, días de tratamiento, guardia. | B.1.2, B.1.3, A.3.4 | «Cada 8 horas»: primera toma a las 7:00, ¿cuándo las siguientes? (mover las agujas del reloj). «¿Para cuántos días?»: 100 ml a 5 ml tres veces al día (teclado). | Servicio, no tienda de consumo. Surte el botiquín del cole. Tratarla con cuidado: nada de medicamentos reales. |

### 2.3 Oficios y talleres

| Negocio | Cuentas auténticas | Saberes | Mini-juegos (respuesta) | Papel en la gestión |
|---|---|---|---|---|
| **Peluquería** | Citas y duración, tarifa por servicio, agenda del día, simetría del corte. | B.1.3, A.5.1, C.3.1 | «La agenda»: encajar 4 citas de 30 y 45 minutos entre las 10:00 y las 13:00 (arrastrar bloques). «Simétrico»: completar el flequillo (tocar cuadrícula). | Secundario. Buen contexto de tiempo. |
| **Taller de bicis** | Piezas por pares (ruedas, pedales), presión, presupuesto de reparación (piezas más mano de obra). | A.3.4, A.5.1, D.3.2 | «El presupuesto»: cámara 4 €, cable 2 € 50 cts, mano de obra 6 € (sumar). «¿Cuántas ruedas?»: 7 bicis y 2 triciclos (teclado). | Mantiene las bicis del cole. Bicibús y excursiones. |
| **Taller mecánico** | Litros de aceite, kilómetros entre revisiones, horas de trabajo. | A.2.3, B.1.2, A.3.4 | «La revisión»: cada 5000 km, marca 3740, ¿cuánto falta? (teclado). | Mantiene el autobús escolar. Prescindible en la primera versión. |
| **Carpintería** | Listones por metros, cortes iguales, perímetro de marcos, tableros por rectángulos. | B.2.2, B.3.1, C.4.1, C.1.2 | «Sin desperdiciar»: de un listón de 2 m, ¿cuántas patas de 45 cm? (teclado). «El marco»: perímetro de un tablón de corcho de 120 × 80 cm (teclado). «Arma la estantería» (componer rectángulos arrastrando). | Fabrica pupitres, estanterías y bancos: es la «fábrica de muebles» de las mejoras del cole. |

### 2.4 Servicios públicos y dinero

| Servicio | Cuentas auténticas | Saberes | Mini-juegos (respuesta) | Papel en la gestión |
|---|---|---|---|---|
| **Caja de ahorros / banco** | Ingresar y sacar, saldo, cambiar monedas por billetes, ahorrar para una meta. Intereses y préstamos quedan para 3.er ciclo. | A.5.1, A.2.3, A.4.1 | «Cambia»: 37 monedas de 10 cts, ¿cuántos euros y céntimos? (teclado). «La meta»: tenemos 64 € de 120 €, ¿cuánto falta? ¿cuántas semanas a 8 €? (teclado). «Cuadra la libreta»: encontrar el apunte mal sumado (tocar). | Hucha del colegio con metas visibles (excursión, patio nuevo). |
| **Correos** | Peso del paquete y tarifa por tramos, sellos, código postal, plazos. | B.2.2, A.4.2, A.2.3 | «¿Qué tarifa?»: pesa 350 g, tabla de tramos (tocar la fila). «Reparto»: ordenar cartas por número de portal, pares e impares (arrastrar). | Trae pedidos de fuera con espera. Cartas entre colegios. |
| **Centro de salud** | Citas y horas, percentiles sencillos (altura, peso), calendario de vacunas. | B.1.3, B.2.2, E.1.1 | «La cita»: es a las 10:40 y son las 10:15 (teclado en minutos). «Mide y pesa»: leer el tallímetro y la báscula (tocar el valor). | Servicio público. Revisión escolar como evento. Sin dinero. |
| **Biblioteca municipal** | Préstamo a 15 días, signaturas ordenadas, recuento de fondos, estadísticas de préstamo. | B.1.3, A.4.2, E.1.2, E.1.4 | «¿Cuándo se devuelve?»: sacado el 9 de marzo, 15 días (tocar en el calendario). «Ordena el estante» (arrastrar lomos numerados). «Lo más leído» (gráfico de barras, tocar la moda). | Presta lotes al cole. Enseña que no todo servicio se paga en caja. |
| **Polideportivo / piscina** | Marcas y tiempos, largos de 25 m, turnos de pista, clasificaciones. | B.1.2, B.1.3, A.2.7, A.4.2 | «Largos»: 8 largos de 25 m (teclado). «El podio»: ordenar tiempos (arrastrar a 1.º, 2.º, 3.º). «Reserva»: pista de 17:30 a 18:45, ¿cuánto dura? (teclado). | Sede de las olimpiadas escolares (evento). |
| **Parada de autobús / estación** | Horarios, frecuencia, duración del trayecto, billete y bonobús, itinerarios. | B.1.3, C.2.3, D.1.1, A.5.1 | «El próximo»: pasa cada 12 minutos desde las 8:00, son las 8:40 (tocar en la tabla). «La ruta»: marcar en el plano el itinerario con menos paradas (trazar con el dedo). «Bono de 10»: 7 € el bono frente a 90 cts el billete (elegir y justificar). | Abre las excursiones y conecta con la comarca (3.er ciclo). |
| **Ayuntamiento** | Padrón (habitantes), presupuesto por partidas, votaciones, reloj con números romanos. | A.2.3, A.2.8, E.1.1, E.1.5 | «El reloj de la plaza» (leer la hora en romanos, tocar). «Presupuesto participativo»: repartir 1000 € entre 3 propuestas vecinales (deslizar barras). «El recuento»: contar votos y hacer el gráfico (tocar para apilar). | Edificio llave: abre calles nuevas. Da la versión cívica del dinero común. |
| **Punto limpio / reciclaje** | Clasificar por contenedor, pesar por kilos, gráficas semanales. | B.1.2, E.1.2, E.1.3, F.2.7 | «Cada cosa a su contenedor» (arrastrar; solo calentamiento). «La semana»: construir el gráfico de barras de kilos recogidos (tocar para subir barras). «¿Cuánto hemos ahorrado?» (comparar dos gráficos). | Devuelve materiales (papel, compost). Cierra cadenas. |

### 2.5 Campo, espacios y eventos

| Lugar | Cuentas auténticas | Saberes | Mini-juegos (respuesta) | Papel en la gestión |
|---|---|---|---|---|
| **Parque** | Medir caminos, bancos y farolas a intervalos iguales, zonas y figuras. | C.4.1, B.2.2, C.1.1, D.1.1 | «Farolas»: un paseo de 60 m con una cada 12 m (colocar tocando). «La valla del arenero» (perímetro, teclado). | Sin dinero. Bienestar del barrio. |
| **Huerto urbano / escolar** | Bancales en cuadrícula, marco de plantación, días hasta la cosecha, kilos recogidos, litros de riego. | A.3.3, C.4.1, B.1.3, B.1.2 | «Planta el bancal»: 4 filas de 6 lechugas (tocar la cuadrícula; refuerza la multiplicación como área). «¿Cuándo se recoge?»: sembrado el 3 de abril, 45 días (calendario). «Pesa la cosecha» (balanza). | Sector primario dentro del cole. Vende a la frutería y al comedor. |
| **Almazara / cooperativa de aceite** | Kilos de aceituna que entran, litros de aceite que salen, garrafas de 5 l y botellas de 750 ml, campaña de noviembre a febrero. La proporción aceituna-aceite es de unos 5 kg por litro (aproximada, no verificada). | B.1.2, B.3.1, A.3.4, A.2.2 | «Envasar»: 60 l en garrafas de 5 l (teclado). «¿Cuántas botellas?»: 3 l en botellas de 750 ml (arrastrar botellas hasta vaciar el depósito). «La pesada» (leer la báscula del remolque). | Proveedor «de fuera». Seña andaluza. Desayuno con pan y aceite del 28 de febrero. |
| **Mercadillo semanal** | Precios redondos, lotes («3 pares, 5 €»), regateo en euros enteros, un solo día a la semana. | A.5.1, A.3.4, A.2.2 | «El lote»: 3 por 5 € o 2 € cada uno, ¿qué conviene si quiero 4? (elegir y comprobar). «Monta el puesto»: 48 camisetas en montones de 8 (repartir). | Evento semanal con ofertas rotatorias. Arte barato: toldos sobre la plaza. |
| **Feria** | Fichas o tiques, tómbola (seguro, posible, imposible), casetas, farolillos en serie. | E.2.1, E.2.2, E.2.3, D.1.1, A.5.1 | «La tómbola»: ¿de qué bombo es más fácil sacar premio? (tocar). «Farolillos»: continuar la serie de colores (tocar). «La caseta del cole»: presupuesto de bebida y comida para 40 personas (tabla). | Gran evento anual. Meta colectiva del curso. |

---

## 3. Cadenas de producción y pedidos entre el colegio y el barrio

Regla común: cada eslabón es una actividad breve (30-60 segundos) y la cadena completa termina en algo que el colegio usa.

| N.º | Cadena | Eslabones y la cuenta de cada uno | Sectores (CMN.2.C.1.5) |
|---|---|---|---|
| 1 | **El bocadillo del recreo** | Campo: sacos de trigo de 25 kg (multiplicar) → molino: de cada 10 kg de trigo salen unos 7 kg de harina (dato aproximado, no verificado; tabla de proporción) → panadería: bandejas de 6 molletes (tabla del 6) → recreo: repartir entre las clases (división). | Primario → secundario → terciario |
| 2 | **La ensalada del comedor** | Huerto escolar: 4 × 6 lechugas (cuadrícula) → pesar la cosecha (kg y g) → la frutería paga al peso (euros y céntimos) → el comedor pide para 120 menús (multiplicar raciones). | Primario → terciario |
| 3 | **El desayuno andaluz** | Olivar: remolques de aceituna (leer la báscula) → almazara: envasar en garrafas de 5 l (división) → ultramarinos: precio por litro → comedor: 20 ml por tostada y 150 tostadas (ml a l). | Primario → secundario → terciario |
| 4 | **El lote del aula nueva** | Dirección cuenta alumnos (25) → papelería: cajas de 12 lápices, paquetes de 5 cuadernos (división con resto) → presupuesto en tabla (cantidad × precio) → pagar y comprobar el tique. | Terciario |
| 5 | **La tarta de fin de curso** | Ultramarinos: huevos por docenas, leche por litros → obrador: receta para 8 que hay que hacer para 24 (triple) → cortar en porciones iguales (fracciones) → repartir. | Secundario → terciario |
| 6 | **El zumo del desayuno saludable** | Frutería: 3 naranjas dan unos 250 ml (aproximado) → bar o comedor: jarras de 1 l en vasos de 200 ml → ¿cuántas naranjas para 30 vasos? | Primario → terciario |
| 7 | **Los pupitres** | Ferretería: tornillos en cajas de 50 → carpintería: listones de 2 m cortados a 70 cm (cuántos salen y qué sobra) → entrega en 3 días (calendario) → colocar en filas iguales en el aula. | Secundario |
| 8 | **Los disfraces de carnaval** | Mercería: 1 m 20 cm de tela por disfraz y 18 disfraces (m y cm) → botones por docenas → cenefa (patrón) → desfile en el patio. | Terciario y artesanía |
| 9 | **Los libros viajeros** | Biblioteca municipal: lote de 30 libros a 15 días (calendario) → reparto 5 por equipo → recuento de leídos (gráfico de barras y moda) → devolución en fecha. | Servicio público |
| 10 | **Del plato al huerto** | Comedor: pesar restos (kg) → punto limpio o compostera: 10 kg de restos dan unos 3 kg de compost (aproximado, no verificado) → huerto: 500 g por bancal → vuelve a la cadena 2. | Economía circular (CMN.2.C.4.3) |

Cómo se usan: las cadenas 1, 2 y 4 bastan para arrancar; cada una enseña una familia de cuentas distinta (multiplicar y repartir; pesar y cobrar; presupuestar). Las cantidades «aproximadas» son inventadas con criterio y hay que validarlas o declararlas ficticias.

---

## 4. Referentes: juegos de tienda, caja, restaurante y negocio

El documento `gestion-referentes-movil-y-escuela.md` ya analiza la plantilla de los city builders. Aquí solo interesa la **mecánica de cuentas**.

### 4.1 Lo que se ha jugado de verdad

| Juego | Cómo se vive | Qué cuenta se hace | Lección para nosotros |
|---|---|---|---|
| **Money Master** (Maths Is Fun) | Se elige zona (Europa) y aparece un objetivo: 2,02 €. Se arrastran monedas a un tapete y un marcador «Total» va sumando. Arrastré dos monedas de 1 € y una de 2 cts. Seis modos: llegar al objetivo, contar un puñado, dar el cambio, y cada uno con o sin totales. Cuatro niveles. | Composición de cantidades y cambio. En «dar el cambio» muestra «el cliente da 2,00 €, cuesta 1,86 €». | El marcador que suma es un andamio que se puede retirar («sin totales»): buena idea para graduar. Es un ejercicio pelado, sin tienda ni motivo. |
| **Grocery Cashier** (en Cokitos) | Una caja registradora con teclado. Pasa un producto con etiqueta (4,50 $), hay que teclear el precio y pulsar «+»; luego otro (6,80 $); «TOTAL» muestra 11,30. El cliente paga con un vale de 20 $; se teclea y se pulsa «−»; se abre el cajón y se tocan billetes y monedas para devolver. | Casi ninguna: la máquina suma y resta. El niño copia cifras. Lo único suyo es componer el cambio. | Di 8,70 $ de cambio (5 + 1 + 1 + 1 + 0,50 + 0,10 + 0,10) y no lo aceptó ni explicó por qué; marcador a 0. Puede ser un fallo de mi manejo automatizado, pero el juego no da ninguna pista. En inglés y dólares. **Es el antimodelo**: mecanografía en vez de cálculo, y error sin explicación. |
| **Lemonade Stand** (Coolmath Games) | 20 $ y 7 días. Pantalla de compras: vasos (25 por 0,94 $, 50 por 1,71 $, 100 por 3,05 $), limones, azúcar, hielo. Luego precio por vaso y receta (limones y azúcar por jarra, hielos por vaso). Se ve el día pasar con clientes. Compré 50 vasos, 10 limones, 8 tazas de azúcar y 100 hielos (me quedaron 15,87 $). Vendí 24 vasos y apareció «Sold out»: el azúcar solo daba para 2 jarras de 12 vasos. Informe: «vendiste 24 vasos a 96 clientes posibles… Pitiful!», satisfacción 73 %, popularidad 2 %. Acabé con 21,87 $. | Ninguna cuenta se pide, pero todas importan: 8 tazas ÷ 4 por jarra = 2 jarras × 12 vasos = 24. Quien no divide antes, se queda sin género. También precio unitario en los lotes. | **El mejor modelo de «la cuenta decide»**: la consecuencia enseña sin enunciado. A evitar: el tono humillante («Pitiful!»), la publicidad alrededor, el inglés y los grados Fahrenheit. Un niño de 8 años necesitaría que alguien le haga ver por qué se quedó sin azúcar. |
| **Razón unitaria: De compras** (PhET, en español) | Una balanza con visor de precio, bolsas de 5 naranjas en una balda y una doble recta numérica (dólares arriba, naranjas abajo). Al arrastrar dos bolsas el visor marca 7,50 $ y la recta se rellena sola: 3,75 ↔ 5 y 7,50 ↔ 10. A la derecha, preguntas: «¿Costo de 15 naranjas?», «¿Naranjas por 9,00 $?». | Proporcionalidad y precio por unidad, con apoyo visual. | **El mejor modelo de «pesar y cobrar»**: balanza que responde al gesto y doble recta numérica como andamio. No tiene meta ni premio: es un laboratorio. Pensado para proporcionalidad de 3.er ciclo, pero el formato sirve en 4.º con cantidades enteras. |
| **Papa's Pizzeria** (Flipline, vía emulador de Flash) | Cargó, creé partida y llegué al «Día 1» y al tutorial del mostrador de pedidos, con cuatro estaciones arriba (pedido, ingredientes, horno, corte). No conseguí completar un pedido con el navegador automatizado. | Según Wikipedia: precisión y rapidez dan propinas y puntos; los clientes suben a bronce, plata y oro. No hay aritmética explícita. | Probado a medias. Engancha por el ritmo y por clientes con nombre que vuelven, no por las cuentas. |

### 4.2 Lo que solo se ha leído

| Juego | Mecánica de cuentas | Por qué engancha | Qué enseña de verdad | Nota |
|---|---|---|---|---|
| **Motion Math: Pizza!** | Comprar ingredientes, diseñar pizzas, fijar precios y servir; las reseñas citan multiplicación, proporciones y problemas de varios pasos. | El negocio es del jugador; la cuenta forma parte del negocio. | Coste, precio y beneficio. Una reseña avisa de que la presión de tiempo puede generar ansiedad matemática. | Es el referente más cercano a nuestra idea. App de pago; no probada. |
| **Coffee Shop** (Coolmath) | Variante de Lemonade Stand con receta y precio. | Igual que Lemonade Stand. | Oferta, demanda y existencias. | No probado; detalles no verificados. |
| **Dar el cambio en euros** (Digipuzzle, en Cokitos) | Un monstruo compra, dice con cuánto paga y hay que dar el cambio. Se configura la cantidad máxima y **la moneda más pequeña**. | Sencillo y en español. | Cambio en euros. | La ficha de Cokitos se leyó; el juego no cargó. La «moneda más pequeña» configurable es una palanca de dificultad excelente: 10 cts en 3.º, 1 ct en 4.º. |
| **Good Pizza, Great Pizza** | Pedidos a veces ambiguos (se puede pedir una aclaración); se paga por ingredientes; un pedido erróneo obliga a devolver el dinero; algunos clientes no pueden pagar y el jugador decide. | Más de 100 clientes con personalidad; un rival enfrente. | Interpretar un pedido, coste de ingredientes, y una decisión con valores (fiar o no). | Wikipedia. El «cliente que no puede pagar» es un buen ejemplo de dinero sin moralina. |
| **Saga Papa's** (17 juegos) | Ninguna explícita. | Cuatro estaciones, clientes que suben de categoría, mejoras y decoración compradas con propinas. Sigue vendiendo: Papa's Freezeria To Go! fue el 6.º juego de pago más popular de iPhone en 2023. | Atención, secuencias y gestión del tiempo. | El bucle «pedido → preparación por estaciones → nota del cliente» se puede copiar poniendo una cuenta en cada estación. |
| **Hay Day** | Recetas con cantidades (el pan pide 3 de trigo); pedidos de camión y barco; tienda entre jugadores. | Cadenas lógicas, sin tutorial forzado. | Planificación de colas. La aritmética es implícita y nadie la comprueba. | Ya analizado en el otro documento. |
| **Township** | Fábricas, pedidos de vecinos en helicóptero, trenes que traen materiales; las casas piden edificios comunitarios. | Ciudad propia más cadenas. Más de 248 millones de descargas hasta 2021. | Igual que Hay Day. | Los edificios comunitarios como requisito para crecer encajan con los servicios públicos. |
| **Animal Crossing: New Horizons** | Vender en la tienda, pagar la casa a plazos, mercado de nabos (estos dos últimos no verificados en esta sesión). | Tiempo real sin castigo, vecinos, colección. Más de 50 millones de copias. | Ahorro hacia una meta propia. | El pago a plazos sin prisa es un buen modelo de meta. |
| **Stardew Valley** | Vender cosecha, comprar semillas, calcular qué cultivo rinde más por temporada (no verificado en esta sesión). | Progreso propio, estaciones, comunidad. | Planificación e inversión. | El «centro cívico» que se restaura con aportaciones es un modelo de meta colectiva. |
| **Tycoons de Roblox** | Un contador que sube; se compra el siguiente botón. | Ver crecer algo y números cada vez mayores. «Tycoon» estaba entre los cinco géneros más populares de Roblox en 2021; más de un tercio de sus usuarios tiene menos de 13 años. | Casi nada: no hay decisión ni cuenta. | Fenómeno a conocer, no a imitar. Es el caso puro de «ganar dinero como único fin». |
| **Cokitos, Mundo Primaria, Vedoque** | Cokitos tiene una categoría de «dinero y educación financiera» que reúne juegos ajenos (Digipuzzle, PhET, GameDistribution). En Mundo Primaria y Vedoque no se localizó un juego de tienda. | — | Ejercicios sueltos de monedas. | No verificado más allá de Cokitos. |
| **Toy Theater, Math Playground, Topmarks** | Topmarks «Toy Shop Money» tiene versión en euros con dos modos (pagar y dar cambio), según su ficha. | — | Monedas y cambio. | No probados (403 o página no encontrada). |

### 4.3 Qué se saca en claro

1. **Hay un hueco real**: no se ha encontrado un juego en español, en euros y sin publicidad que una tienda con motivo (un negocio que sirve a alguien) y cuentas que el niño hace de verdad.
2. **Tres grados de autenticidad de la cuenta**: decorativa (Papa's, tycoons), mecanografiada (Grocery Cashier) y decisiva (Lemonade Stand, Motion Math: Pizza!). Solo la tercera enseña.
3. **Andamios que funcionan**: total acumulado visible y retirable (Money Master), doble recta numérica (PhET), moneda más pequeña configurable (Digipuzzle).
4. **Lo que engancha no son las cuentas**: son los clientes con nombre que vuelven, la tienda que mejora y el informe de fin de día. Las cuentas tienen que ir dentro de eso, no al lado.

---

## 5. Educación financiera para 8-10 años

### 5.1 Qué piden los marcos oficiales

**Marco UE/OCDE de competencias financieras para niños y jóvenes (2023)**, grupo de 6 a 10 años. Competencias literales más útiles para el juego (el número es el del marco):

| N.º | Competencia (6-10 años) | Traducción a mecánica |
|---|---|---|
| 10 | «Tiene consciencia de que las personas tienen a su disposición cantidades limitadas de dinero» | El colegio tiene un presupuesto que no se regenera solo. |
| 11 | «Comprende que dar dinero o donar es diferente de prestar dinero» | Aportar a la meta común frente a adelantar a un vecino. |
| 36 | «Diferencia entre el precio y el valor de un bien o servicio» | La biblioteca no cobra y vale mucho. |
| 37 | «Compara productos similares en función de los precios y entiende que un producto o servicio puede tener un precio excesivo» | Comparar puestos del mercado. |
| 38 | «Enumera precios de artículos básicos, incluidos alimentos» | Tabla de precios realista (5.3). |
| 46 | «Comprende que, una vez que se gasta dinero… ese dinero ya no está disponible para realizar otros gastos» | Elegir entre dos mejoras. |
| 47 | «Diferencia entre necesidades y deseos antes de planificar una compra» | Lista de la compra con presupuesto corto. |
| 48 | «Resiste a la tentación de gastar de forma impulsiva» | Ofertas del mercadillo que no hacen falta. |
| 49 | «Comprueba que el cambio y los recibos son correctos y tiene confianza para quejarse si no es así» | «Revisa el tique» y «¿te han dado bien la vuelta?». |
| 50 | «Toma en consideración la posibilidad de reciclar o reutilizar bienes existentes antes de plantearse una nueva compra» | Reparar en el taller antes que comprar. |
| 62 | «Es consciente de los diferentes métodos de pago… (por ejemplo, dinero en efectivo, pagos digitales, compras dentro del juego)» | Efectivo y, más adelante, tarjeta del cole. |
| 72 | «Comprende el concepto de tener un presupuesto y de vivir dentro de sus propias posibilidades» | Presupuesto de un evento. |
| 77 | «Comprende la necesidad de dar prioridad a determinados gastos, especialmente cuando los ingresos son limitados» | Primero el comedor, luego los banderines. |
| 88-89 | Ventajas de tener objetivos de ahorro y costumbre de ahorrar una parte | Hucha con meta visible. |

**Finanzas para Todos** (Banco de España, CNMV y Ministerio de Economía) tiene materiales de Primaria en tres bloques: 6-8 años, el ahorro; **8-10 años, el presupuesto**; 10-12 años, ahorro y presupuesto. El bloque de 8-10 usa una feria escolar («El plan maestro del presupuesto»), un campamento con presupuesto limitado y la lectura «El puesto de limonada». El de 10-12 incluye el cómic de decisiones «¿Pizza hoy o bici mañana?». Coincide con nuestra ambientación: el organismo oficial ya explica el presupuesto a esta edad con una feria del cole y un puesto de limonada.

**Currículo andaluz**: MAT.2.A.5.1 pide «ingresos, gastos y ahorro» y «decisiones de compra responsable»; CMN.2.C.1.5, «el valor, el control del dinero y los medios de pago». Necesidades y deseos, publicidad, impuestos, préstamos e intereses son de 3.er ciclo (CMN.3.C.4.4 y MAT.3.A.6.1): no adelantarlos.

### 5.2 Cómo plantearla sin moralina ni consumismo

| Principio | En el juego | Lo que se evita |
|---|---|---|
| La consecuencia enseña, el sermón no | Si gastas el presupuesto en banderines, el comedor se queda corto y se ve. Ningún personaje riñe. | Mensajes del tipo «ahorrar es bueno». |
| El dinero es un medio para metas comunes | La moneda sirve para arreglar el patio, pagar la excursión o montar la caseta de feria. | Marcadores de riqueza, clasificaciones por dinero. |
| Gastar no es malo; elegir es el tema | Toda compra muestra a qué se renuncia (competencia 46). | Premiar el no gastar o acumular por acumular. |
| Presupuestar un evento concreto | La feria, la excursión o el desayuno andaluz tienen una tabla de ingresos y gastos que el alumno rellena. | Presupuestos abstractos. |
| Derecho a comprobar | A veces el tendero se equivoca en la vuelta o en el tique, también a favor del niño. Detectarlo premia. | Que el cambio sea siempre correcto y nunca se revise. |
| Precio no es valor | La biblioteca, el parque y el centro de salud no pasan por caja y son los que más suben el bienestar del barrio. | Que solo cuente lo que da monedas. |
| Reparar y reutilizar | El taller de bicis y el punto limpio devuelven cosas útiles. | Que la única salida sea comprar nuevo. |
| Sin compras dentro del juego | Ninguna, y la moneda de saltar esperas se gana solo con matemáticas. | El patrón que el propio marco UE/OCDE nombra como riesgo. |
| El ahorro tiene nombre | La hucha muestra la meta y cuánto falta. Sin intereses en 2.º ciclo. | «Ahorrar» como número que crece sin destino. |

### 5.3 Precios realistas de 2026 para la tabla de productos

Regla propuesta: **3.º** usa el precio redondeado a la decena de céntimos y siempre escrito en dos unidades («2 € 20 cts»). **4.º** usa el precio real con céntimos sueltos; la etiqueta con coma («2,22 €») puede aparecer como rótulo de tienda, pero las cuentas se hacen en euros y céntimos. Los decimales formales son de 3.er ciclo.

| Producto | Unidad | Dato real 2026 | Fuente | Juego 3.º | Juego 4.º |
|---|---|---|---|---|---|
| Pan | 1 kg | 2,81 € (media anual) · 2,92 € (junio) | MAPA | — | — |
| Barra de pan (250 g) | unidad | ≈ 0,70 € calculado desde el kilo; el precio en panadería no está verificado y suele ser mayor | Estimación | 80 cts | 85 cts |
| Manzana golden | 1 kg | 2,22 € | CLM | 2 € 20 cts | 2 € 22 cts |
| Plátano | 1 kg | 2,92 € | CLM | 2 € 90 cts | 2 € 92 cts |
| Naranja de mesa | 1 kg | 2,08 € | CLM | 2 € 10 cts | 2 € 08 cts |
| Pera | 1 kg | 2,47 € | CLM | 2 € 50 cts | 2 € 47 cts |
| Limón | 1 kg | 2,98 € | CLM | 3 € | 2 € 98 cts |
| Tomate de ensalada | 1 kg | 2,19 € (CLM) · 2,44 € (MAPA, calculado) | CLM, MAPA | 2 € 20 cts | 2 € 19 cts |
| Patata | 1 kg | 1,85 € (CLM) · 1,19 € (MAPA, calculado) | CLM, MAPA | 1 € 90 cts | 1 € 85 cts |
| Pepino | 1 kg | 1,69 € | CLM | 1 € 70 cts | 1 € 69 cts |
| Fruta fresca (media) | 1 kg | 2,30 € | MAPA | — | — |
| Pechuga de pollo fileteada | 1 kg | 7,60 € | CLM | 7 € 60 cts | 7 € 60 cts |
| Cuartos traseros de pollo | 1 kg | 3,50 € | CLM | 3 € 50 cts | 3 € 50 cts |
| Cinta de lomo | 1 kg | 7,61 € | CLM | 7 € 60 cts | 7 € 61 cts |
| Jamón cocido | 1 kg | 14,44 € (100 g ≈ 1 € 44 cts) | CLM | 14 € 40 cts | 14 € 44 cts |
| Queso semicurado | 1 kg | 10,12 € | CLM | 10 € 10 cts | 10 € 12 cts |
| Sardinas | 1 kg | 5,89 € | CLM | 5 € 90 cts | 5 € 89 cts |
| Boquerones | 1 kg | 6,56 € | CLM | 6 € 60 cts | 6 € 56 cts |
| Pescado fresco (media) | 1 kg | 11,18 € (calculado) | MAPA | — | — |
| Huevos L | docena | 3,19 € | CLM | 3 € 20 cts | 3 € 19 cts |
| Leche semidesnatada | 1 l | 0,86 € (marca blanca) · 1,15 € (fabricante) | CLM | 90 cts | 86 cts |
| Aceite de oliva virgen extra | 1 l | 4,91 € (marca blanca) | CLM | 4 € 90 cts | 4 € 91 cts |
| Arroz | 1 kg | 1,19 € | CLM | 1 € 20 cts | 1 € 19 cts |
| Lentejas | 1 kg | 2,03 € | CLM | 2 € | 2 € 03 cts |
| Harina | 1 kg | ≈ 1,50 € (calculado, harinas y sémolas) | MAPA | 1 € 50 cts | 1 € 50 cts |
| Azúcar | 1 kg | ≈ 1,26 € (calculado) | MAPA | 1 € 30 cts | 1 € 26 cts |
| Lápiz | unidad | No verificado | Propuesta | 50 cts | 45 cts |
| Goma | unidad | No verificado | Propuesta | 40 cts | 35 cts |
| Cuaderno | unidad | No verificado | Propuesta | 1 € 50 cts | 1 € 45 cts |
| Caja de 12 lápices de colores | caja | No verificado | Propuesta | 3 € | 2 € 95 cts |
| Paquete de 500 folios | paquete | No verificado | Propuesta | 5 € | 4 € 95 cts |

Notas: «MAPA» es el panel de consumo en hogares, año móvil hasta junio de 2026; los «calculado» salen de dividir valor entre cantidad de la misma tabla. «CLM» es el precio medio en supermercados de Castilla-La Mancha en mayo de 2026; se da por supuesto que frutas, carnes, pescados y legumbres van por kilo, pero la unidad de arroz, lentejas y aceite no figura en la tabla leída. Como contexto: la OCU cifra en 89 € al año el gasto medio en material escolar por alumno para 2026-27 (dato de buscador, no leído en la fuente). Faltan precios andaluces y de comercio de barrio, que suelen ser algo más altos que los de supermercado.

---

## 6. Riesgos y cómo evitarlos

| Riesgo | Cómo se manifiesta | Antídoto concreto |
|---|---|---|
| **Dispersión: mucho barrio y poco colegio** | El jugador pasa el rato atendiendo tiendas y el colegio se queda en un menú. El arte se multiplica. | Regla de origen: ningún negocio existe sin un pedido del colegio que lo justifique. Tope de 12 negocios en la primera versión. Un negocio nuevo cada dos mejoras del colegio, como máximo. El dinero solo se gasta en el colegio. |
| **Solapamiento de saberes** | Seis tiendas que solo practican «dar el cambio». | Cada negocio tiene una familia de cuentas propia (tabla 2). Si dos comparten familia, se funden (mercado de abastos con puestos). |
| **Estereotipos de género en los oficios** | La peluquera, la florista y la de la mercería; el mecánico, el carpintero y el ferretero. Hay literatura académica española sobre este sesgo en libros de texto de Primaria. | Repartir a propósito: carpintera, mecánica, ferretera; peluquero, florista, mercero. Regla de mitad y mitad, revisada en una tabla antes de encargar el arte. El currículo lo respalda: CMN.1.C.3.6 «actividades profesionales y laborales de hombres y mujeres», criterio 8.2 «modelos positivos de conductas no sexistas». |
| **Estereotipos de origen** | El «bazar» o la frutería asociados a un origen concreto. | Diversidad de orígenes repartida por todos los oficios, incluidos ayuntamiento, banco y centro de salud. Ningún negocio se define por el origen de quien lo lleva. Nombres de persona, no de tópico. CMN.2.C.3.2 pide respeto por la diversidad cultural y nombra a la ciudadanía gitana. |
| **Edades y capacidades** | Todos los tenderos jóvenes y sin discapacidad. | Incluir personas mayores trabajando y de clientas, y alguna con discapacidad en un papel normal. |
| **Marcas y publicidad encubierta** | Productos o rótulos que recuerdan a marcas reales; Grocery Cashier muestra unos «Corn Flakes». | Productos genéricos («cereales», «refresco de naranja»). Lista negra de nombres en el encargo de arte. Tiendas con nombre de persona o de calle. Ningún enlace externo. |
| **Productos poco saludables como premio** | Quiosco de chuches, heladería y churrería como lo más apetecible. | Que pesen poco y sean estacionales o de evento. El día a día va de pan, fruta y comedor (CMN.2.C.4.3, «alimentación equilibrada y sostenible»). |
| **«Ganar dinero» como único fin** | Contador que sube, como en los tycoons de Roblox. | Metas colectivas con nombre; el indicador principal es el bienestar del colegio y del barrio, no el saldo. Sin clasificación por dinero. Los servicios sin caja son los que más bienestar dan. |
| **Presión de tiempo y ansiedad** | Colas de clientes impacientes al estilo Papa's. | Clientes que esperan sin enfadarse. El tiempo solo como modo opcional. Las reseñas de Motion Math: Pizza! avisan de este riesgo. |
| **Cuenta mecanografiada** | El niño copia números en una caja que calcula sola. | La máquina nunca hace la cuenta. El total solo aparece después de la respuesta. |
| **Datos falsos presentados como reales** | Rendimientos (aceituna → aceite) o precios inventados que el alumno toma por ciertos. | Validar con Pablo o marcar «en nuestro barrio…». Tabla de precios con fuente y fecha, revisable cada curso. |
| **Desajuste con familias sin recursos** | Normalizar la paga semanal, las compras de capricho o el banco. | El protagonista económico es el colegio (dinero común), no la paga de un niño. |

---

## 7. Tres formas de combinar colegio y barrio

Coste de arte estimado en «láminas» (una ilustración entregable de GPT). Es una estimación propia para comparar, no un presupuesto.

| | **A. Colegio en el centro, barrio por distritos** | **B. El barrio es el mapa, el colegio es el edificio principal** | **C. Capítulos: colegio → calle → barrio** |
|---|---|---|---|
| Cómo es | Una sola vista. El colegio ocupa el centro y crece. Alrededor se desbloquean distritos (calle del mercado, plaza, huertas). | Mapa de barrio completo desde el principio; el colegio es un edificio más grande en el que se entra para mejorarlo por dentro. Dos escalas: mapa y planta del colegio. | Tres actos. Primero solo el colegio; al completar un hito se abre su calle; después el barrio entero. |
| Ventajas | El colegio no pierde el protagonismo. Una sola pantalla, fácil en tablet. Cada distrito nuevo es un premio visible. | Es el que mejor hace sentir «barrio» y sirve a Conocimiento del Medio (plano, itinerarios). Mucho recorrido. | Arranque muy sencillo y barato. Curva de complejidad controlada. El primer capítulo se puede probar en clase antes de hacer más. |
| Inconvenientes | El mapa puede quedar pequeño o apretado. Hay que decidir pronto cuántos distritos habrá. | Es el de mayor riesgo de dispersión: lo primero que se ve son tiendas. Dos escalas implican doble interfaz. El colegio puede acabar siendo un menú. | El barrio tarda en llegar, y es justo lo que Pablo quiere añadir. Si los capítulos son pantallas separadas, se pierde la sensación de lugar único. |
| Arte para la primera versión (12 negocios) | 1 mapa + colegio en 3 niveles + 12 fachadas + 1 mostrador reutilizable con 12 juegos de atrezo + 12 personajes ≈ **45-55 láminas** | 1 mapa grande + 12 fachadas en 2 niveles + planta del colegio con 8-10 salas + mostradores + personajes ≈ **75-95 láminas** | Capítulo 1: colegio con 6-8 salas ≈ **20-25**; capítulo 2: +4 negocios ≈ **+15**; capítulo 3: +8 negocios ≈ **+25**. Total parecido a A, pero repartido |
| Riesgo de dispersión | Bajo | Alto | Muy bajo |
| Encaje con los tres ciclos | Bueno: un distrito «de fuera» para 3.er ciclo, menos distritos para 1.º. | Muy bueno para 3.er ciclo; excesivo para 1.º. | Bueno: 1.er ciclo se queda en los capítulos 1 y 2. |

**Recomendación: A, con el ritmo de C.** Una sola vista con el colegio en el centro, y el barrio se abre por **calles pequeñas de 3-4 negocios**, cada una ligada a un hito del colegio:

1. **El colegio solo** (aulas, patio, comedor, huerto, biblioteca). Las cuentas van dentro del cole.
2. **La calle del colegio**: panadería, frutería, papelería. Primeras cadenas (1, 2 y 4).
3. **La plaza del mercado**: carnicería-charcutería, ultramarinos, churrería-bar, caja de ahorros.
4. **La calle de los oficios**: ferretería-carpintería, parada de autobús, biblioteca municipal.
5. **Las afueras**: almazara, huerta. Mercadillo y feria como eventos sobre la plaza, sin edificio propio.

Razones: es la opción con menos arte por unidad de juego; mantiene el colegio como único sitio donde se gasta; cada calle es un bloque que se puede encargar a GPT y probar en clase por separado; y deja abierto añadir la escala de comarca en 3.er ciclo sin rehacer nada. B se descarta para empezar por coste y por dispersión, aunque su idea de entrar en el colegio puede recuperarse más adelante.

### Los 12 negocios que elegiría primero

| N.º | Negocio | Por qué entra en los 12 |
|---|---|---|
| 1 | Panadería | Importes pequeños y unidades: la puerta de entrada al cambio y a las tablas. Sirve al recreo cada día. |
| 2 | Frutería | Única con balanza: kg, g y precio por kilo. Cierra la cadena del huerto. |
| 3 | Papelería | El proveedor natural del colegio: lotes, división con resto y presupuesto en tabla. |
| 4 | Carnicería-charcutería | Fracciones con sentido («cuarto y mitad», 100 g) y ordinales (el turno). |
| 5 | Ultramarinos | Tique, ofertas 3×2 y lista con presupuesto: la compra responsable de MAT.2.A.5.1. |
| 6 | Churrería-bar | Capacidad (l y ml) y comandas. Da vida a los eventos. |
| 7 | Ferretería-carpintería (fundidas) | Longitud (m, cm, mm) y perímetro. Fabrica las mejoras del colegio: da motivo a construir. |
| 8 | Huerto | Sector primario, multiplicación en cuadrícula, calendario. Ya está dentro del cole. |
| 9 | Almazara | Seña andaluza, sector secundario, litros y garrafas. Abre el «fuera del barrio». |
| 10 | Caja de ahorros | Ingresos, gastos y ahorro con meta: lo que pide el currículo y el bloque 8-10 de Finanzas para Todos. |
| 11 | Biblioteca municipal | Servicio sin caja: calendario, orden y datos. Demuestra que valor no es precio. |
| 12 | Parada de autobús | Horarios, duraciones e itinerarios en plano. Abre excursiones. |

Con estos 12 se cubren los cinco sentidos de contenido de MAT.2 (numérico, medida, espacial, algebraico y estocástico) y los tres sectores de producción. Segunda tanda: ayuntamiento, punto limpio, obrador, mercería, farmacia y correos.

---

## Implicaciones para el juego

1. **No usar la escala del mapa como progresión entre ciclos.** El barrio vale para los tres; lo que cambia es el dinero: euros enteros (1.º), euros y céntimos sin decimales (2.º), decimales y porcentajes (3.º).
2. **En 2.º ciclo, todo importe en dos unidades** («2 € 35 cts») y con aritmética interna en céntimos, que nunca pasa de 9999. Nada de «1,5 kg»: se dice «un kilo y medio».
3. **Graduar con la moneda más pequeña**: 3.º con precios múltiplos de 10 cts, 4.º con céntimos sueltos. Un solo parámetro por nivel.
4. **Regla de origen**: cada negocio nace de un pedido del colegio y el dinero solo se gasta en el colegio. Es el seguro contra la dispersión.
5. **Empezar con 12 negocios en 4 calles** (recomendación A con ritmo de C) y encargar el arte calle a calle.
6. **Una familia de cuentas por negocio.** Si dos negocios practican lo mismo, se funden. El mercado de abastos puede agrupar puestos para ahorrar arte.
7. **La cuenta decide, la máquina no calcula.** El total aparece después de responder. Prohibido el patrón «teclea el precio y pulsa +».
8. **Tres andamios reutilizables en todos los mostradores**: total acumulado que se puede ocultar, doble recta numérica (cantidad y precio) y balanza que responde al gesto.
9. **Un mostrador genérico** con atrezo por negocio y cuatro gestos de respuesta: arrastrar monedas, teclado de euros y céntimos, dial o balanza, y tocar una opción.
10. **Tres cadenas para arrancar**: bocadillo del recreo, ensalada del comedor y lote del aula nueva. Cada una enseña una familia distinta.
11. **Los tres sectores a la vista**: huerto y olivar (primario), obrador, almazara y carpintería (secundario), tiendas y servicios (terciario). Es el saber CMN.2.C.1.5 hecho mapa.
12. **Servicios sin caja que dan bienestar** (biblioteca, parque, centro de salud, polideportivo): enseñan que precio no es valor y equilibran el peso del dinero.
13. **El tendero se equivoca a veces**, también a favor del niño: «revisa el tique» y «comprueba la vuelta» como actividades fijas (competencia 49 del marco UE/OCDE).
14. **Metas colectivas con nombre y presupuesto** (feria, excursión, patio), siguiendo el modelo de la feria escolar de Finanzas para Todos. Sin clasificación por dinero y sin intereses bancarios hasta 3.er ciclo.
15. **Hoja de control antes de encargar arte**: oficios repartidos mitad y mitad entre mujeres y hombres, orígenes y edades variados, cero marcas, productos genéricos.
16. **Informe de fin de día** amable y explicativo: «te quedaste sin pan a las 11 porque pediste 2 bandejas y hacían falta 4». Sin calificativos.
17. **Mercadillo y feria como eventos sobre la plaza**, no como edificios: mucho juego con poco arte.
18. **Tabla de precios con fuente y fecha**, revisable cada curso, y cantidades de las cadenas validadas o declaradas ficticias.

## Dudas abiertas para Pablo

1. **¿Cómo se escribe el dinero en 3.º?** ¿«2 € 35 cts» siempre, o permites la etiqueta «2,35 €» como rótulo de tienda aunque las cuentas vayan por separado? ¿Y en 4.º?
2. **¿Barrio de ciudad o pueblo?** Un barrio de capital (mercado de abastos, autobús urbano) y un pueblo (cooperativa, mercadillo, feria) tienen negocios distintos. ¿A cuál se parece el entorno de tu alumnado?
3. **¿El barrio tiene nombre inventado o es genérico?** ¿Quieres guiños andaluces concretos (patios, Cruces de Mayo, desayuno del 28 de febrero, feria) o prefieres que sirva para cualquier sitio?
4. **¿Caja de ahorros sí o no en 2.º ciclo?** Propongo una hucha con meta y sin intereses. ¿Te parece bien que aparezca como «banco», o prefieres que sea la hucha del colegio y dejar el banco para 3.er ciclo?
5. **Quiosco, heladería y churrería**: ¿los quieres dentro aunque vendan chucherías y fritos, tratados como algo de fiesta, o fuera?
6. **Farmacia y centro de salud**: dan buenas cuentas de tiempo y capacidad, pero tocan medicamentos. ¿Los incluimos con cuidado o los dejamos para más adelante?
7. **¿Quién paga en el juego?** Propongo que el protagonista económico sea el colegio (dinero común) y no la paga de un niño. ¿Lo ves así, o quieres también una «paga» personal del avatar?
8. **Precios**: ¿prefieres los de la tabla (medias de supermercado de 2026) o que tu clase recoja los precios reales de las tiendas de vuestro barrio como actividad, y el juego los use?
9. **Rendimientos de las cadenas** (trigo → harina, aceituna → aceite, restos → compost): ¿los validas tú, los buscamos bien o los declaramos «de nuestro barrio» sin pretender que sean reales?
10. **¿Doce negocios te parecen muchos o pocos para la primera versión?** Con tres (panadería, frutería, papelería) ya funcionan las tres primeras cadenas.
11. **¿El 1.er ciclo jugará en el mismo barrio** con menos calles y euros enteros, o será otro juego?

## Fuentes

**Currículo (lectura directa)**
- Orden de 30 de mayo de 2023 (BOJA n.º 104), Anexo II: https://www.juntadeandalucia.es/boja/2023/104/39 — extraída en `/home/user/normativa-primaria-andalucia/areas/matematicas/curriculo.md` y `/home/user/normativa-primaria-andalucia/areas/conocimiento-medio/curriculo.md`.

**Juegos probados**
- Money Master (Maths Is Fun): https://www.mathsisfun.com/money/money-master.html
- Grocery Cashier (Cokitos): https://www.cokitos.com/grocery-cashier-cajero-de-supermercado/
- Lemonade Stand (Coolmath Games): https://www.coolmathgames.com/0-lemonade-stand
- Razón unitaria (PhET, español): https://phet.colorado.edu/sims/html/unit-rates/latest/unit-rates_es.html
- Papa's Pizzeria (Coolmath Games, solo tutorial): https://www.coolmathgames.com/0-papas-pizzeria

**Juegos leídos, no probados**
- Dar el cambio en euros (ficha de Cokitos; juego de Digipuzzle): https://www.cokitos.com/juego-de-dar-el-cambio-de-dinero-en-euros/
- Dinero y multiplicación con euros (Cokitos): https://www.cokitos.com/juego-de-dinero-y-multiplicacion-con-euros/
- Toy Shop Money en euros (Topmarks): https://www.topmarks.co.uk/money/toy-shop-money/eur
- Motion Math: Pizza!: https://edshelf.com/tool/motion-math-pizza · https://www.bestappsforkids.com/motion-math-pizza · https://screenwiseapp.com/media/motion-math-pizza-game
- Papa Louie (Wikipedia): https://en.wikipedia.org/wiki/Papa_Louie
- Lemonade Stand, historia (Wikipedia): https://en.wikipedia.org/wiki/Lemonade_Stand
- Good Pizza, Great Pizza (Wikipedia): https://en.wikipedia.org/wiki/Good_Pizza,_Great_Pizza
- Hay Day (Wikipedia): https://en.wikipedia.org/wiki/Hay_Day · recetas: https://stanislav-stankovic.medium.com/simulation-games-quirks-of-genre-adda9939aa3b
- Township (Wikipedia): https://en.wikipedia.org/wiki/Township_(video_game)
- Animal Crossing: New Horizons (Wikipedia): https://en.wikipedia.org/wiki/Animal_Crossing:_New_Horizons
- Roblox, usuarios y géneros (resúmenes de buscador): https://create.roblox.com/docs/en-us/production/roblox-user-base · https://explodingtopics.com/blog/roblox-stats

**Educación financiera**
- Marco UE/OCDE de competencias financieras para niños y jóvenes (español): https://finance.ec.europa.eu/system/files/2023-12/230927-financial-competence-framework-children-youth_es.pdf
- Finanzas para Todos, profesorado de Primaria: https://www.finanzasparatodos.es/participa/profesores/primaria
- Finanzas para Todos, portada: https://www.finanzasparatodos.es/
- Banco de España, la educación financiera en España: https://www.bde.es/wbe/es/areas-actuacion/educacion-financiera/comprometidos-con-la-educacion-financiera/la-educacion-financiera-en-espana/

**Precios**
- Ministerio de Agricultura, «La alimentación mes a mes», junio de 2026: https://servicio.mapama.gob.es/es/dam/jcr:c212f9c9-925c-4631-aa67-14c73bdac6a1/mes-a-mes-alimentacion-junio-2026.pdf
- Observatorio de Precios en Consumo de Castilla-La Mancha, informe con datos de mayo de 2026: https://consumo.castillalamancha.es/sites/default/files/2026-06/2026-05%20Informe%20mensual_0.pdf
- OCU, vuelta al cole 2026 (dato de buscador): https://www.ocu.org/organizacion/prensa/notas-de-prensa/2026/vueltacoledatos260826

**Riesgos y contexto**
- Identidades profesionales de hombres y mujeres en libros de texto de Primaria (Guichot-Reina y De la Torre-Sierra, 2020; localizado, no leído): https://core.ac.uk/download/475133815.pdf
- Iconografía y currículo oculto en 32 libros de texto (Jiménez Andújar et al., 2023; localizado, no leído): https://revistas.uam.es/riejs/article/download/riejs2023_12_2_002/16551/60781
- Visitas escolares a mercados municipales (Granada, 3.º de Primaria; resumen de buscador): https://www.granada.org/inet/educa.nsf/04bc136cad360c5cc1257999003be7a2/31d25a6dcbbd2b60c1258cde00372575/$FILE/bloque-X-3.pdf

**No verificado o no accesible**
- El PDF del marco en `search.oecd.org` y el servidor `digipuzzle.net` no fueron accesibles desde esta sesión; se usó la copia de la Comisión Europea y la ficha de Cokitos.
- «Cuarto y mitad» = 375 g, los rendimientos de las cadenas, el precio de la barra de pan en panadería y los precios de material escolar no se han contrastado con ninguna fuente.
- No se localizaron juegos de tienda en Mundo Primaria, Vedoque, Toy Theater ni Math Playground; puede que existan con otra dirección.
