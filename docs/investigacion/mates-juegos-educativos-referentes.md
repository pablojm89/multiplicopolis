# Juegos y plataformas educativas de matemáticas: qué funciona, qué no y por qué

**Resumen (conclusión):** Los juegos de matemáticas enseñan cuando la operación matemática **es** la acción del juego (DragonBox, ST Math, Slice Fractions) y enseñan poco cuando es un peaje para volver a lo divertido (Prodigy, Math Blaster): en Prodigy una denuncia contó 4 problemas y 16 anuncios en 19 minutos, y su propio estudio encargado estimó 888 preguntas para subir un punto en la prueba estatal.
Los meta-análisis dan un efecto positivo pero modesto (g ≈ 0,3) que casi desaparece con una sola sesión (g = 0,08) y sube con varias sesiones (0,44), con andamiaje (0,48) y con el docente implicado (0,58); el arte realista y la narrativa densa no ayudan.
El precedente exacto de nuestra idea existe y está bien valorado: **DragonBox Big Numbers**, un juego de gestión donde cada compra, cosecha e intercambio se resuelve con una suma o resta con llevadas; su defecto es justo el que debemos evitar, las esperas sin nada que hacer.
En español el mercado está partido en dos: portales gratuitos de minijuegos sueltos con publicidad y sin progreso (Cokitos, Mundo Primaria, Vedoque) y tutores adaptativos de pago (Smartick, Innovamat, Matific). No hay un juego gratuito, sin anuncios ni cuentas, con mundo persistente y mapeado al currículo andaluz: ese es el hueco.

---

## 0. Método y fiabilidad

| Qué | Cómo | Fiabilidad |
|---|---|---|
| Literatura (integración intrínseca, meta-análisis, gamificación, cronómetro) | Búsqueda web y lectura del texto completo de Clark et al. 2016 (PMC) y de la denuncia de Fairplay contra Prodigy (PDF); el resto, resúmenes y fichas de repositorio | Alta para Clark 2016 y Prodigy; media para el resto (cifras de resumen) |
| Juegos probados con las manos (Playwright, pantalla 1024×768) | Cokitos, Vedoque (2 juegos), Mundo Primaria, Math Playground (Thinking Blocks), ST Math (demo pública), Coolmath Coffee Shop | Alta: lo descrito en §4 lo he visto en pantalla |
| Plataformas con cuenta o de pago (Prodigy, Smartick, Innovamat, Sumdog, Mathletics, TTRS, Reflex, XtraMath, Zearn, DragonBox, Motion Math) | Webs oficiales, reseñas, estudios y críticas; **no jugadas** | Media; las mecánicas concretas van marcadas cuando no se han comprobado |
| Datos de eficacia de cada plataforma | Casi todos proceden de la propia empresa o de estudios encargados por ella | Baja como prueba de eficacia; se indica quién pagó cada estudio |

Aviso: lo marcado "(no verificado)" procede de conocimiento previo o de una única fuente secundaria y no se ha comprobado en esta sesión.

---

## 1. Qué dice la investigación

### 1.1 Integración intrínseca frente a extrínseca

"Brócoli cubierto de chocolate" es la expresión con la que se critica el software que pega un juego como premio a una ficha de ejercicios. Se atribuye a Amy Bruckman (1999, "Can Educational Be Fun?") y, en la variante más citada, a Brenda Laurel (2001); el ejemplo de manual es Math Blaster, del que ya en 1993 se decía que era "una hoja de ejercicios sin el papel" y que TERC llamó "matemáticas azucaradas" que refuerzan la idea de que las mates, por sí solas, aburren.

| Estudio | Diseño | Resultado | Lectura para nosotros |
|---|---|---|---|
| Habgood y Ainsworth (2011), *Journal of the Learning Sciences* 20(2). Juego "Zombie Division": el jugador vence esqueletos numerados eligiendo el ataque que divide su número | Estudio 1: 58 niños, 2 horas, tres versiones: intrínseca (dividir es atacar), extrínseca (mismo juego sin números en el combate y test de divisiones entre niveles) y control. Estudio 2: 16 niños con libre elección | Con tiempo fijo, la versión intrínseca produjo más aprendizaje. Con libre elección, los niños pasaron unas **7 veces más tiempo** en la intrínseca | La mate dentro de la mecánica gana en aprendizaje y en ganas de seguir |
| Réplica posterior (eScholarship, ver fuentes) | Mismas ideas, otro juego | Motivación parecida en ambas versiones y **más aprendizaje en la extrínseca**; los autores señalan sesgos de dificultad y secuencia | El resultado de 2011 no es una ley; depende de cómo esté hecha cada versión |
| Cutting e Iacovides (2022), CHI PLAY, prerregistrado, n = 210, juego tipo Pac-Man | Versión intrínseca frente a extrínseca midiendo motivación, carga cognitiva y aprendizaje | Más aprendizaje en la intrínseca con **motivación y carga iguales**. El mecanismo es la **atención**: el jugador solo atiende a lo que necesita para jugar | Lo que el juego obliga a mirar es lo que se aprende. Si para jugar no hace falta mirar el número, el número no se aprende |
| Clark, Tanner-Smith y Killingsworth (2016), meta-análisis | Compara categorías de integración | "Simplemente intrínseco" g = 0,49; intrínseco g = 0,19; no del todo intrínseco g = 0,33; **sin diferencias significativas** y un solo juego plenamente extrínseco en la muestra | La evidencia agregada no demuestra por sí sola la superioridad; la apoyan los experimentos controlados y el argumento de la atención |

Conclusión operativa: la integración intrínseca no garantiza nada, pero la extrínseca tiene un coste seguro, el **tiempo**. Cada minuto de mundo sin matemáticas es un minuto en que no se aprende matemáticas (ver Prodigy, §2.1).

### 1.2 Meta-análisis sobre juegos y aprendizaje

| Meta-análisis | Qué compara | Efecto | Moderadores que nos importan |
|---|---|---|---|
| Wouters et al. (2013), *J. Educ. Psychology* 105(2) | Juegos serios frente a enseñanza convencional | Aprendizaje d = 0,29; **no más motivadores** (d = 0,26, no significativo) | Mejor si se combinan con otra enseñanza, en varias sesiones y jugando en grupo |
| Clark et al. (2016), *Review of Educational Research* 86(1), 57 estudios | Juego frente a no juego | g = 0,33 [0,19; 0,48] | Ver tabla siguiente |
| Clark et al. (2016), 20 estudios | Juego mejorado frente a juego estándar | g = 0,34; con andamiaje mejorado g = 0,41 | El diseño pesa tanto como el medio |
| Tokac et al. (2019) | Videojuegos de matemáticas frente a clase tradicional, Infantil a Bachillerato | ≈ 0,13, pequeño pero significativo | En matemáticas el efecto es menor que en la media de materias |
| Sailer y Homner (2020), gamificación | Con y sin elementos de juego | Cognitivo g = 0,49; motivacional g = 0,36; solo el cognitivo es estable en estudios rigurosos | Los puntos y medallas no son veneno, pero su efecto motivador es frágil |
| Meta-análisis de 2023 (35 intervenciones) | Gamificación y motivación intrínseca | g = 0,26 | Efecto pequeño |

Moderadores de Clark et al. (2016), leídos en el artículo completo:

| Factor | Dato | Qué hacer |
|---|---|---|
| Sesiones | Una sola sesión g = 0,08 (no significativo); varias sesiones g = 0,44. La duración total no predice nada | Diseñar para volver muchas veces en sesiones cortas, no para una tarde larga |
| Andamiaje | Solo acierto/fallo/puntos g = 0,26; andamiaje mejorado g = 0,48; **andamiaje del docente g = 0,58** | Feedback que explica y papel real para el maestro |
| Realismo visual | Esquemático g = 0,48; dibujo animado g = 0,32; realista g = −0,01 | Arte claro y sencillo; el detalle realista no compra aprendizaje |
| Narrativa | Sin historia g = 0,44; historia fina g = 0,47; historia media g = −0,03; historia densa no significativa | Historia ligera en las actividades; la "épica" va en el mundo, no dentro del ejercicio |
| Historia relevante frente a irrelevante | Relevante g = 0,17; irrelevante g = 0,63 (la diferencia desaparece con controles) | No confiar en que "contextualizar" mejore el aprendizaje por sí mismo |
| Configuración | Individual sin competir g = 0,45 (única significativa); individual compitiendo g = −0,06; multijugador masivo g = −0,05; equipos que colaboran y compiten g = 0,22 | Evitar la competición individual; si hay rivalidad, que sea de equipos o de clase |
| Mecánicas | Solo puntos e insignias g = 0,53; más que eso g = 0,25 (diferencia no significativa) | Más mecánicas no es más aprendizaje |

### 1.3 Cronómetro, velocidad y ansiedad

| Postura | Quién | Qué sostiene |
|---|---|---|
| Contra la velocidad | Jo Boaler ("Fluency Without Fear"), posición del NCTM | La presión de tiempo bloquea la memoria de trabajo y genera ansiedad; los test cronometrados "no evalúan fluidez" y deben evitarse |
| A favor de la práctica cronometrada | Grupo "Science of Math", Lynn Fuchs | No hay pruebas de que los test cronometrados causen ansiedad y la práctica con tiempo mejora el rendimiento |
| Estado real de la evidencia | Hechinger Report; Education Week (2024) | No hay experimentos bien diseñados que prueben que el cronómetro causa ansiedad, ni que prueben que es inocuo. Comparar tiempos entre alumnos avergüenza y desmotiva; **batir el propio tiempo** sí motiva a muchos |

Para el juego: la velocidad puede existir como reto opcional contra uno mismo, nunca como condición para cobrar ni como clasificación pública.

### 1.4 Otras ideas útiles

- **Barrera del símbolo** (Keith Devlin): gran parte de la dificultad en matemáticas es de lenguaje simbólico, no de concepto; el videojuego puede representar la idea de forma dinámica y dejar el símbolo para después. Crítica razonable: al final hay que llegar al símbolo.
- **Aprendizaje implícito y "puentes"** (TERC, Zoombinis, 45 clases de 3.º a 8.º): lo que se aprende jugando es tácito; para que se vuelva explícito hacen falta materiales puente y la intervención del docente.
- **Detalles seductores**: los adornos interesantes pero irrelevantes pueden robar atención; la evidencia es contradictoria y parece depender de la carga cognitiva de la tarea. Regla prudente: durante la resolución, pantalla limpia.

---

## 2. Fichas de referentes

### 2.1 Mundos con las matemáticas como peaje

| Producto | Cómo integra las mates | Lo bueno | Lo malo (con datos) |
|---|---|---|---|
| **Prodigy Math** (Canadá, gratis con membresía) | RPG de magos: en cada combate se responde una pregunta para lanzar el hechizo. La pregunta no tiene relación con la acción | Enorme adopción; adaptativo; panel docente; a los niños les gusta sobre todo lo social | Denuncia ante la FTC (coalición de 22 organizaciones encabezada por Fairplay, entonces CCFC, feb. 2021): en 19 minutos de la versión gratuita, **16 anuncios de membresía y 4 problemas**. Membresía de 59,88 a 107,40 dólares al año. Los socios suben de nivel más rápido con los mismos aciertos y su ropa y mascotas delatan en clase quién paga. Estudio de Johns Hopkins **pagado por Prodigy**: efecto "significativo pero muy pequeño", **888 preguntas (30-40 horas) por cada punto** de la prueba estatal y sin relación entre jugar en casa y mejorar; los alumnos que fallaban seguían avanzando y recibían la misma pregunta sin enseñanza. En 2026 siguen las quejas: nueva moneda de pago y anuncios de 15 segundos tras cada combate (petición en Change.org, no verificado) |
| **Sumdog** (Escocia) | Preguntas adaptativas dentro de minijuegos arcade; monedas para casa, mascota y avatar (mecánica no comprobada en esta sesión) | Estudio de Glasgow (221 alumnos de 7-8 años, 9 colegios): los usuarios habituales mejoraron 12,4 aciertos frente a 6,0 en fluidez | Estudio hecho por la propia empresa y con posible exposición previa; el informe independiente de 2026 es por ahora cualitativo |
| **Mathletics** (3P Learning) | Ejercicios por currículo más "Live Mathletics", carreras de cálculo de 60 segundos contra otros alumnos (no verificado) | Cobertura curricular amplia | No he encontrado evidencia independiente; si es como se describe, es competición individual contra reloj, la configuración con peor resultado en Clark 2016 |
| **Academons** (España) | App de minijuegos por asignatura y curso; gratis con versión PRO por suscripción | En español y por cursos de Primaria | Web oficial inaccesible en esta sesión; contenidos según la ficha de la tienda |
| **Supertics** (España) | — | — | **El dominio supertics.com redirige hoy a una web de apuestas**: el servicio parece desaparecido. No enlazarlo en ningún material |
| **Math Blaster** (1983-años 2000) | Arcade de disparos con operaciones como munición | Demostró que el formato vende | Referente histórico del "brócoli con chocolate" |

### 2.2 Integración intrínseca: la mate es la mecánica

| Producto | Mecánica | Evidencia | Qué copiar |
|---|---|---|---|
| **DragonBox Big Numbers** (Noruega, hoy Kahoot!) | Juego de **gestión de recursos**: se recogen manzanas, se agrupan en unidades, decenas y centenas, se escribe el total con el dedo, se entregan al Noom de la montaña y se desbloquean seis mundos donde se compran árboles y se intercambian recursos. Cada transacción es una suma o resta de varias cifras con llevadas | Reseña de Common Sense Media: las mates están "bien integradas" y suben a buen ritmo | El modelo completo. **Qué evitar**: "el primer manzano tarda más de 30 segundos en dar manzanas, lo que supone mucha espera sin nada que hacer"; mucho toque repetitivo; no explica lo que pasa (sirve para practicar, no para introducir); el reconocimiento de escritura falla a veces |
| **DragonBox Numbers** (4-8 años) | Los "Nooms" son regletas vivas que se apilan, se comen entre sí o se cortan: componer y descomponer números | Reseñas positivas; apoyo sonoro inconsistente | Número como objeto manipulable |
| **DragonBox Algebra** | Aislar "la caja" a un lado del tablero con reglas que son las del álgebra; los dibujos se van sustituyendo por símbolos (mecánica no comprobada en esta sesión) | Algebra Challenge 2013 (Univ. de Washington): 4.192 alumnos; el 92,9 % de los que jugaron 1,5 h alcanzó la "maestría", medida **dentro del juego**. La propia DragonBox avisa de que pasar a lápiz y papel exige materiales aparte | El paso gradual de lo concreto al símbolo. Aviso: dominar el juego no es dominar el contenido fuera de él |
| **DragonBox Elements** | Demostraciones de geometría euclídea como puzles de figuras (no verificado) | — | Geometría por construcción |
| **ST Math** (MIND, pingüino JiJi) | Puzles espacio-temporales **sin texto ni números al principio**; la respuesta se da manipulando y la animación muestra la consecuencia (ver §4) | WestEd 2014: tamaño de efecto 0,42 en 2.º-5.º; estudio multiestado: 0,35 con buena implantación y 0,17 en todos los usuarios; ambos cuasi-experimentales y encargados por MIND. **Ensayo aleatorizado independiente** (Rutherford et al., 2014): efecto insignificante tras dos años | El feedback animado que explica el error sin palabras. Aviso: incluso el mejor diseño depende de cómo se use en clase |
| **Slice Fractions** (Ululab, Canadá) | Cortar bloques de hielo y lava en partes para abrir camino a un mamut (mecánica no comprobada en esta sesión): fracción como parte-todo y como número | Cyr et al.: alumnos de 3.º aprendieron fracciones (ítems TIMSS) **tanto como** con clase magistral | Fracciones sin texto, cortando |
| **Motion Math** (fracciones) | Inclinar la tableta para que una pelota caiga en el punto de la recta numérica que marca la fracción (mecánica no comprobada en esta sesión) | Riconscente (2013): 122 alumnos de 5.º, 20 min al día durante 5 días, +15 % en test de fracciones y +10 % en actitud; estudio encargado por la empresa | Estimación en la recta numérica |
| **Zoombinis** (TERC) | Puzles de lógica y clasificación por atributos | Estudio en 45 clases: el aprendizaje es implícito y necesita "puentes" del docente | Lógica y datos por deducción |

### 2.3 Tutores adaptativos y programas

| Producto | Formato | Datos comprobados | Lectura |
|---|---|---|---|
| **Smartick** (España) | Sesión diaria de **15 minutos**; las 2-3 primeras sesiones diagnostican y desde la tercera un plan personalizado; edades 4-14; prueba gratuita de 7 días; tras la sesión, "mundo virtual" con juegos (Xataka, 2017) | Estudio en colegios de Madrid con 447 alumnos, financiado por la UE, presentado por la empresa. Precio no localizado (las reseñas lo tachan de caro) | Separación estricta: primero 15 minutos de trabajo, luego el premio. Es integración extrínseca honesta y acotada en el tiempo |
| **Innovamat** (España) | Programa curricular completo: sesiones de aula 3-4 días por semana más práctica individual de hasta **45 minutos semanales** en la app Atlas Matemático o en cuaderno; app de consumo bmath de 15 minutos al día | Estudios propios: ConMat (más de 75.000 alumnos, asociación sin causalidad reconocida por el propio informe); artículo de 2026 en *Revista de Investigación Educativa* con autores de la empresa. Según *Ara*, no existe investigación externa longitudinal | La práctica digital es complemento del aula y tiene tope semanal de tiempo |
| **Matific** (Israel/Australia, en español) | "Episodios" manipulativos cortos más hojas de práctica; cada actividad lleva ficha con tipo, propósito ("comprensión conceptual"), alcance y alineación curricular (visto en su web) | Validación propia; evaluación en Uruguay con efectos de 0,33 a 0,76 en 5.º (dato de la empresa); no he encontrado ensayo aleatorizado | La ficha de metadatos por actividad es exactamente lo que necesitamos para mapear al currículo andaluz |
| **Zearn** (EE. UU.) | Lección digital en fases fijas: fluidez adaptativa, fluidez de la lección, práctica guiada, práctica independiente ("Tower of Power") y ticket de salida en papel; no se pasa de fase sin acabar la anterior | Estructura confirmada en su centro de ayuda | Rutina predecible; la insignia marca lección completada, no es un juego |
| **Khan Academy Kids** (2-8 años) | Ruta adaptativa, biblioteca y personajes | Gratis, **sin anuncios ni suscripciones** | Estándar ético a igualar |

### 2.4 Fluidez de hechos numéricos

| Producto | Mecánica | Evidencia y críticas |
|---|---|---|
| **Times Tables Rock Stars / Numbots** (Reino Unido) | Tablas contra reloj con avatar de estrella del rock, monedas y competiciones de clase; replica el formato de la prueba oficial inglesa de tablas de 4.º | Crítica académica de 2024 (Thomson y Wright, *DECP Debate*): **no existe ningún estudio formal** de su eficacia. Datos de la empresa: de 9 a unos 4 segundos por pregunta en más de 900.000 niños. Su fundador: "no estoy seguro de que necesitemos más investigación" |
| **Reflex** (ExploreLearning) | Familias de hechos (5+2, 2+5, 7−5, 7−2) con fase de entrenamiento y luego juegos; unos 35 dólares por alumno y año | Estudios publicados por la propia empresa |
| **XtraMath** | Fichas de repetición espaciada, sin juegos; gratis en su núcleo | Construye fluidez, no enseña estrategias. Tras muchas quejas, suavizaron la presión de tiempo |
| **Hit the Button** (Topmarks) | Preguntas rápidas contra reloj en seis categorías (complementos, dobles, mitades, tablas, divisiones, cuadrados) | El modo sin tiempo solo existe en la app de pago |

### 2.5 Lo que usan de verdad los colegios españoles (portales gratuitos)

| Portal | Qué es (visto en esta sesión) | Fortaleza | Debilidad |
|---|---|---|---|
| **Cokitos** | Agregador por edad y materia. Los juegos se sirven en un marco de un distribuidor externo (GameDistribution), a menudo **en inglés** dentro de un portal en español | Catálogo enorme, clasificado por edad; botón de Google Classroom | Publicidad y rastreadores; el juego queda bajo el pliegue (hay que bajar unos 750 px en una pantalla de 1024×768); sin progreso ni mapa curricular; calidad muy desigual |
| **Mundo Primaria** | Juegos propios por curso y bloque (sumas, restas, multiplicar, dividir, números, medidas, geometría, problemas) | En castellano, por cursos, con problemas de enunciado | Casi todo es elegir entre tres opciones; publicidad; sin continuidad |
| **Vedoque** | Juegos propios de dos maestros, por curso, con personajes recurrentes (Hexamano, Monojo, Velila) | Diseño hecho por docentes; regletas; un tamagotchi educativo (§3) | Publicidad; sin progreso entre juegos; estética antigua |
| **Math Playground / Arcademics** (EE. UU.) | Portales equivalentes en inglés; Thinking Blocks es su joya | Modelado de problemas con barras | En inglés; publicidad y suscripción para quitarla |

No he encontrado datos de uso por centros en España; que estos tres portales son los habituales es conocimiento del sector (no verificado con cifras).

---

## 3. Gestión y tycoon con matemáticas: cómo integran el contenido

| Juego | Bucle | Dónde están las mates | Patrón |
|---|---|---|---|
| **DragonBox Big Numbers** | Recoger, agrupar, entregar, comprar árboles, intercambiar, desbloquear mundos | En **cada** transacción: sumar lo recogido y restar lo gastado, con llevadas, escribiendo el número | C: las mates son el oficio |
| **Motion Math: Pizza!** | Comprar ingredientes, diseñar pizzas, fijar precios, atender clientes y cobrar en caja | Sumar y multiplicar en la caja, coste por pizza, precio óptimo. Reseña de 2014: "fantástico", aunque le faltan pistas para quien se atasca. Disponibilidad actual no verificada | C con parte de A |
| **Coffee Shop** (Armor Games 2007, en Cool Math Games; probado) | 14 días; 30 dólares; comprar vasos, café, leche y azúcar por lotes; ajustar receta y precio; previsión de temperatura; reputación | **Ninguna pregunta explícita**. Todo es proporción y presupuesto: "Raciones: N, limitado por: vasos" | A: mates tácitas en la simulación |
| **Lemonade Stand** (clásico de los años 70, no verificado) | Igual que el anterior con limonada y clima | Coste, precio, demanda | A |
| **Hexamano Virtual** (Vedoque; probado) | Mascota con cinco medidores (salud, higiene, educación, energía, felicidad), monedas, habitaciones y tienda de muebles (lámpara 250 monedas, peluche 450) | El medidor de "educación" sube con minijuegos de lengua, inglés y mates; los que abrí eran de puntería, sin contenido | B: mates como moneda |
| **Prodigy** (casas, mascotas, ropa) | Decorar casa y coleccionar mascotas con lo ganado en combates | Fuera del bucle de gestión | B |
| **Sumdog** (casa, mascota, avatar) | Monedas por responder | Fuera del bucle de gestión | B |
| **Minecraft Education** | Construcción libre con lecciones de área, perímetro y volumen | En la tarea que diseña el docente, no en el juego. Evidencia escasa: encuestas de docentes y un trabajo de fin de máster con 15 alumnos | Depende del maestro |
| **Tami's Tower** (Smithsonian, 4-7 años, web gratuita) | Construir una torre con piezas limitadas que resista el paso de animales | Ingeniería y formas, no cálculo; tiene modo libre | "Construir es responder" |

Tres patrones y su valoración:

| Patrón | Descripción | Ventaja | Riesgo | Uso recomendado |
|---|---|---|---|---|
| **A. Mates tácitas** | La simulación exige razonar con cantidades pero nunca pregunta | Sentido real, cero sensación de examen | El alumno puede jugar por tanteo sin calcular; no cubre currículo ni deja registro | Como capa de fondo: precios, capacidad, horarios |
| **B. Mates como moneda** | Responder da recursos; la pregunta no tiene que ver con la acción | Fácil de producir, cubre cualquier contenido | Es el peaje: "las mates son la medicina" (texto de la denuncia a Prodigy) | Solo en el modo Entrenamiento, que es práctica declarada |
| **C. Mates como oficio** | La acción de gestión se ejecuta resolviendo la operación que esa acción implica | Integración intrínseca; la atención va al número | Cuesta diseñar una tarea natural para cada saber | **El objetivo del modo Normal** |

---

## 4. Ocho formatos de actividad probados con las manos

| # | Juego (dónde) | Qué se ve | Cómo se responde | Feedback | Valoración |
|---|---|---|---|---|---|
| 1 | "Practicar las tablas" (Cokitos; juego externo en inglés) | "3 × 3 = ?" en manzanas y cinco manzanas con opciones; cuenta atrás de 2:00; contadores de fallos y aciertos; menú "Level select / Practice" | Tocar una de cinco opciones | Suma al contador verde o rojo | Formato mínimo. Cinco opciones reducen el azar al 20 %. El reloj convierte la práctica en examen |
| 2 | "Carretera de regletas" (Vedoque) | Camino sinuoso hasta un cofre; bandeja con las diez regletas en horizontal y otra en vertical | **Arrastrar** regletas al camino para cubrirlo exacto | Al colocarla aparece su valor ("5") y el punto de partida avanza | Excelente: descomposición aditiva y medida sin una sola cifra en el enunciado. Ideal para "construir un pasillo o una valla de 23 m" |
| 3 | "Hexamano Virtual" (Vedoque) | Mascota con cinco medidores, monedas, tienda de muebles con precios, habitaciones y botones de minijuegos | Tocar iconos; minijuegos de puntería | "Hexamano está aburrido" | Precedente español de bucle de cuidado con minijuegos. El vínculo con las mates es débil |
| 4 | Problemas de 3.º (Mundo Primaria) | Enunciado ("Dos niños y una niña pagaron sus entradas a 6,50 euros…") y tres carteles con **operación y resultado**: "6,50 × 3 = 24,50", "6,50 + 6,5 = 13", "6,50 × 3 = 19,50" | Elegir uno de tres | Acierto o fallo; contador "1/1" | Los distractores separan el error de planteamiento del error de cálculo: se puede diagnosticar con una sola pulsación. El azar es del 33 % |
| 5 | "Thinking Blocks Addition" (Math Playground) | Ocho tipos de problema (parte-todo, comparación, cambio, "trabajar hacia atrás"), cinco casillas de progreso cada uno. Enunciado con botón de audio, zona de trabajo con huecos grises, bloques de colores y etiquetas ("horas totales", "horas hasta ahora", "horas que quedan") | **Arrastrar bloques y etiquetas** para construir el modelo de barras y pulsar la marca de comprobar; después se colocan los datos y se calcula | Comprobación por pasos con instrucciones leídas en voz alta | El mejor formato visto para problemas: obliga a representar antes de operar. No existe nada equivalente en español |
| 6 | "How Many Legs", 3.º (ST Math, demo pública) | Cinco robots de tres patas y dos filas de diez zapatos. Ni una palabra ni una cifra | Tocar el zapato enésimo selecciona esa cantidad (aparece "14" o "15") y se pulsa la flecha verde | **Animación**: los zapatos se reparten; con 14, al último robot le queda una pata descalza y no puede andar; el puzle se reinicia sin la palabra "mal" | El estándar de feedback informativo. El error se ve y se entiende solo |
| 7 | "Area Divide", 3.º (ST Math; solo pantalla inicial) | Veinte bloques sueltos, "÷ 5" junto a una llave vertical y una cuadrícula en el suelo | Ajustar la llave y soltar los bloques en filas (no completado) | — | División como área: enlaza símbolo y modelo en la misma pantalla |
| 8 | "Coffee Shop" (Cool Math Games) | Inventario con compras por lotes (vasos 10/25/50; café 20/40/60 cucharadas), deslizadores de receta y de precio (0,05 a 10 dólares), "Raciones: 0, limitado por: vasos", previsión del tiempo | Botones de compra y **deslizadores**; "Empezar el día" | Informe diario de caja, reputación y vasos vendidos | Gestión pura con mates tácitas. La línea "limitado por" es una gran idea de interfaz: enseña el mínimo común sin nombrarlo. La página cargó más de 40 marcos de redes publicitarias |

Observaciones transversales:

- Todos los portales gratuitos probados cargan publicidad y rastreadores de terceros; ST Math, DragonBox y Khan Kids no.
- Ninguno de los juegos gratuitos en español guarda progreso ni conecta un juego con el siguiente.
- Los dos formatos más ricos (regletas y modelo de barras) son de **construcción**, no de elección.
- No pude completar el arrastre en ST Math "Area Divide" ni jugar a Matific, Hit the Button ni Arcademics más allá de la portada.

---

## 5. Principios de un buen juego de matemáticas

1. **La matemática es el verbo del juego.** Lo que el jugador hace para avanzar es operar, medir, repartir o comparar; si se puede jugar sin mirar el número, el número no se aprende (Cutting e Iacovides, 2022).
2. **El tiempo de matemáticas manda.** La mayor parte de cada sesión debe transcurrir pensando en matemáticas; el contraejemplo es Prodigy con 4 problemas en 19 minutos.
3. **El error se ve, no se castiga.** El feedback muestra la consecuencia de la respuesta en el mundo (al robot le falta un zapato) y permite reintentar.
4. **Andamiaje graduado.** Tras el primer fallo, una pista; tras el segundo, el modelo resuelto y un problema gemelo. Nunca repetir la misma pregunta sin ayuda, que fue el defecto observado en Prodigy.
5. **De lo concreto al símbolo y vuelta.** Primero objetos y modelos (regletas, barras, matrices), después la escritura convencional; los dos deben convivir en pantalla en algún momento.
6. **Sesiones cortas y repetidas.** El efecto aparece con varias sesiones (g = 0,44 frente a 0,08); Smartick y bmath trabajan con 15 minutos diarios e Innovamat con un tope de 45 minutos semanales.
7. **Dificultad ajustada a cada alumno** por contenido, de modo que acierte la mayoría de las veces sin aburrirse.
8. **Velocidad opcional y solo contra uno mismo.** Sin cuenta atrás en lo conceptual ni en los problemas.
9. **Sin competición individual pública.** Si hay marcadores, que sean de clase o de equipo.
10. **Narrativa fina y arte claro** dentro de la actividad; la riqueza visual y la historia van en el mundo de gestión.
11. **El docente dentro del diseño.** El mayor efecto (g = 0,58) aparece cuando el maestro andamia; el juego debe darle modo pizarra, guía y momentos de puesta en común.
12. **Nombrar lo aprendido.** Tender puentes de lo implícito a lo explícito: "esto que has hecho se llama división con resto".
13. **Variedad de formatos de respuesta** acorde al contenido; el test de opciones es el último recurso.
14. **Equidad.** Nada de pago, nada que señale diferencias entre alumnos, nada de premios mayores para quien ya sabe más.
15. **Cada actividad con su ficha**: saber del currículo, tipo (conceptual, fluidez o problema), rango numérico y errores típicos que detecta.
16. **Humildad sobre la eficacia.** Casi ninguna plataforma tiene evidencia independiente sólida y la que la tiene (ST Math) muestra resultados dispares; el juego complementa la clase, no la sustituye.

---

## 6. Catálogo de formatos de respuesta para tablet y móvil

| # | Formato | Gesto | Ejemplo visto o citado | Sirve para (2.º ciclo) | Riesgo y cómo evitarlo |
|---|---|---|---|---|---|
| 1 | Teclado numérico propio | Tocar cifras grandes y "OK" | XtraMath, TTRS, Smartick | Cálculo, medida, resultado de problemas | No usar el teclado del sistema (tapa media pantalla); incluir coma decimal y borrar |
| 2 | Elegir entre opciones con distractores diagnósticos | Un toque | Mundo Primaria | Elegir la operación de un problema, estimar, comparar | Azar del 20-33 %; cada distractor debe corresponder a un error conocido |
| 3 | Verdadero o falso; mayor, menor o igual | Un toque o deslizar | "Fast Math" en Cokitos | Comparar números, fracciones, equivalencias | Azar del 50 %: pedir rachas, no aciertos sueltos |
| 4 | Seleccionar cantidad en una fila | Tocar el elemento enésimo | ST Math "How Many Legs" | Multiplicación como grupos iguales, reparto | Limitar a unas 20-30 unidades visibles |
| 5 | Arrastrar regletas o bloques a un hueco | Arrastrar y soltar con imán | Vedoque "Carretera de regletas", Nooms | Descomposición, sumas, longitud, perímetro | Zonas de suelte generosas; mostrar el valor al colocar |
| 6 | Construir modelo de barras | Arrastrar bloques y etiquetas | Thinking Blocks | Problemas de una y dos operaciones | Requiere lectura: enunciado corto y botón de audio |
| 7 | Recta numérica | Arrastrar un marcador o tocar un punto | Motion Math | Estimar, redondear, fracciones, decimales, tiempo | Tolerancia de acierto proporcional al nivel |
| 8 | Cortar o partir | Trazar una línea con el dedo | Slice Fractions | Fracciones, mitades y cuartos, simetría | Cortes guiados por rejilla para que sean exactos |
| 9 | Matriz o cuadrícula para pintar | Arrastrar para seleccionar filas y columnas | ST Math "Area Divide", mosaicos de Cokitos | Multiplicación como área, área y perímetro, planos | En móvil, celdas de al menos 40 px |
| 10 | Deslizador | Arrastrar un control | Coffee Shop | Precio, cantidad, estimación, medida | Añadir botones de más y menos para afinar |
| 11 | Emparejar | Tocar dos fichas o unir con línea | Memoria de fracciones, dominó (Cokitos) | Equivalencias, unidades, hora digital y analógica | No convertirlo en juego de memoria si el objetivo es el concepto |
| 12 | Ordenar | Arrastrar tarjetas a su posición | — | Ordenar números, fracciones, medidas, pasos de un problema | Máximo cinco o seis elementos |
| 13 | Clasificar en cajas | Arrastrar a dos o tres contenedores | Zoombinis | Par e impar, múltiplos, polígonos, ángulos, tipos de datos | Criterio visible o por descubrir, según el objetivo |
| 14 | Reloj, balanza, regla, termómetro, jarra | Girar agujas, añadir pesas, arrastrar la regla | Balanza algebraica (Cokitos) | Medida de tiempo, masa, longitud, capacidad | Instrumento grande y con lectura clara |
| 15 | Dinero | Arrastrar monedas y billetes a la bandeja | Motion Math: Pizza!, cajas registradoras | Pagar exacto, dar el cambio, euros y céntimos | Monedas de euro reales reconocibles |
| 16 | Gráfico manipulable | Subir barras, poner pictogramas | — | Tablas, gráficos de barras, moda | Pocos datos (cuatro o cinco categorías) |
| 17 | Coordenadas y recorridos | Tocar la casilla o dar flechas | "Dibujos con coordenadas" (Cokitos) | Situación en el plano, giros, itinerarios | Rejilla pequeña al principio |
| 18 | Escritura a mano | Dibujar la cifra | DragonBox Big Numbers | — | **Descartar**: el reconocimiento falla incluso en una app comercial |

---

## 7. Errores típicos del género

| # | Error | Dónde se ve | Consecuencia |
|---|---|---|---|
| 1 | Pregunta desconectada de la acción | Prodigy, Sumdog, Math Blaster | Las mates se viven como peaje; poco tiempo de tarea |
| 2 | Mucho mundo y poca matemática | Prodigy (4 problemas en 19 minutos) | Decenas de horas para un efecto mínimo |
| 3 | Repetir la pregunta fallada sin enseñar nada | Prodigy (estudio de Johns Hopkins) | El alumno avanza sin aprender |
| 4 | Esperas vacías | DragonBox Big Numbers (30 segundos por manzano) | Aburrimiento en un producto por lo demás excelente |
| 5 | Toque repetitivo para recoger recursos | DragonBox Big Numbers | Molienda sin contenido |
| 6 | Cronómetro en todo | Hit the Button, juegos de Cokitos, TTRS | Excluye a quien más practica necesita |
| 7 | Clasificaciones individuales | Mathletics, TTRS | La configuración con peor efecto medido |
| 8 | Pagar da ventaja o estatus visible | Prodigy | Desigualdad dentro del aula |
| 9 | Publicidad y rastreadores | Cokitos, Mundo Primaria, Vedoque, Cool Math Games | Inaceptable con menores |
| 10 | Solo opciones múltiples | Portales gratuitos | Se acierta por azar y no se ve el razonamiento |
| 11 | Sin progreso ni memoria | Portales gratuitos | Cada partida empieza de cero; no hay adaptación |
| 12 | "Maestría" medida solo dentro del juego | DragonBox Algebra | No garantiza la transferencia al papel |
| 13 | Mates tácitas que se resuelven por tanteo | Coffee Shop, Lemonade Stand | Se gana sin calcular |
| 14 | Idioma y notación ajenos | Juegos en inglés servidos en portales españoles | Punto decimal, dólares, signos distintos |
| 15 | No explicar nunca | DragonBox Big Numbers ("sirve para practicar, no para introducir") | Depende por completo de la clase previa |
| 16 | Vender eficacia sin pruebas | TTRS, Prodigy, casi todos | Promesas a familias y docentes sin respaldo |

---

## 8. El hueco del mercado en español

| Necesidad | Oferta actual | Hueco |
|---|---|---|
| Juego gratuito, sin anuncios y sin cuentas | Khan Kids (hasta 8 años; disponibilidad en español no verificada) | Nada equivalente en español para 8-12 años |
| Mundo persistente que dé sentido a volver | Prodigy y Sumdog (pensados para currículos anglosajones y con modelo de pago) | Nada pensado para el currículo español |
| Gestión con las mates como oficio | DragonBox Big Numbers (de pago, solo suma y resta) | Nadie cubre multiplicación, división, medida, fracciones, geometría y datos dentro de una misma gestión |
| Mapa explícito al currículo andaluz (Orden de 30 de mayo de 2023) | Ninguna plataforma lo ofrece; Matific alinea con currículos de otros países | Ficha por actividad con su código de saber |
| Problemas con representación (barras) | Thinking Blocks, solo en inglés | Sin equivalente en español |
| Regletas y manipulativos virtuales integrados | Juegos sueltos de Vedoque | Sin continuidad ni progresión |
| Algoritmos ABN (nacidos en Andalucía, curso 2008-2009) | No he encontrado un catálogo de juegos interactivos ABN | Posible seña de identidad, a decidir por Pablo |
| Modo de entrenamiento por contenido, sin presión | XtraMath y TTRS (solo hechos numéricos, en inglés, con reloj) | Entrenamiento de todos los bloques, en español, contra uno mismo |
| Herramienta pensada para el aula (pizarra digital, sesión de 15 minutos) | Los portales no lo contemplan; los tutores piensan en casa | Modo clase y modo casa en el mismo juego |

---

## Implicaciones para el juego

1. **Adoptar el patrón C en el modo Normal**: cada acción de gestión se ejecuta con la operación que implica. Comprar material es calcular el total y el cambio; repartir pupitres es dividir; vallar el patio es perímetro; el comedor es fracciones y capacidad; el horario es tiempo; la biblioteca es datos. Tomar DragonBox Big Numbers como referencia directa.
2. **Reservar el patrón B (mates como moneda) al modo Entrenamiento**, que se presenta sin disfraz como práctica elegida.
3. **Fijar un indicador de diseño: proporción de tiempo de sesión con una tarea matemática en pantalla.** Proponer un objetivo alto (por ejemplo, dos tercios) y medirlo en las pruebas.
4. **Ninguna espera sin nada que hacer.** Todo temporizador debe ofrecer en ese momento una actividad matemática que lo acorte; a estas edades, esperas cortas.
5. **Nada de recoger recursos a base de toques.** La recogida ha de ser una operación (contar, agrupar, estimar), no un clic repetido.
6. **Feedback animado al estilo ST Math**: mostrar en el propio colegio la consecuencia del error (faltan sillas, sobra pintura) antes de cualquier mensaje.
7. **Escalera de ayuda fija**: primer fallo, reintento con pista visual; segundo fallo, modelo resuelto paso a paso y problema gemelo. El fallo no quita recursos; como mucho no los da.
8. **Premiar el esfuerzo y la mejora, no solo el acierto rápido**, para que la aceleración no beneficie siempre a los mismos.
9. **Sin cronómetro en el modo Normal.** En Entrenamiento, modo "bate tu marca" opcional y siempre contra uno mismo.
10. **Sin clasificaciones individuales.** Si se quiere rivalidad, metas cooperativas de clase ("entre todos, 500 problemas esta semana").
11. **Diseñar sesiones de 10-15 minutos** con un cierre claro y un motivo para volver mañana; el aprendizaje llega con la repetición espaciada, no con sesiones largas.
12. **Priorizar formatos de construcción** (regletas, barras, matrices, recta numérica, instrumentos de medida) y usar el teclado numérico propio para resultados. Opciones múltiples solo con distractores diagnósticos.
13. **Problemas con modelo de barras en español** como formato estrella de la resolución de problemas; incluir botón de audio para el enunciado.
14. **Registrar el tipo de error**, no solo acierto o fallo (planteamiento, cálculo, unidad), usando distractores y pasos intermedios.
15. **Ficha de metadatos por actividad** como la de Matific: código de saber (MAT.2.…), tipo, rango numérico y errores que detecta. Es la base del mapa curricular y del modo Entrenamiento.
16. **Hacer visibles las mates tácitas de la gestión**: líneas como "te llega para N, limitado por las sillas" y preguntas de predicción ("¿te alcanza el presupuesto?") antes de confirmar una compra.
17. **Momentos de "ponerle nombre"**: tras una racha, una tarjeta breve que enlaza lo hecho con el término y la escritura del libro.
18. **Modo pizarra digital y guía docente** con preguntas para la puesta en común; es donde la evidencia sitúa el mayor efecto.
19. **Arte claro y esquemático dentro de las actividades**; guardar el detalle y el encanto para el mundo del colegio. Tenerlo en cuenta al redactar los encargos de ilustración.
20. **Historia ligera**: personajes y motivos sencillos; no interrumpir la tarea con texto narrativo.
21. **Notación y contexto españoles**: coma decimal, signo de dividir con dos puntos, euros reales, sistema métrico, horarios de un colegio andaluz.
22. **Descartar la escritura a mano** como entrada y cualquier dependencia de servicios de terceros, publicidad o analítica externa.
23. **Avisar con honestidad** en la documentación para docentes y familias: el juego es práctica y aplicación, no sustituye la enseñanza; no prometer mejoras de notas.
24. **Comprobar la transferencia fuera del juego**: prever fichas imprimibles o retos en papel equivalentes, porque dominar el juego no equivale a dominar el contenido.

## Dudas abiertas para Pablo

1. **Algoritmos**: ¿en tu centro se trabaja ABN, algoritmo tradicional o ambos? Condiciona cómo se representan sumas, restas, multiplicaciones y divisiones en pantalla.
2. **Cronómetro**: ¿quieres algún modo contra reloj en Entrenamiento (por ejemplo, para las tablas) o prefieres que no exista?
3. **Comparación entre alumnos**: ¿aceptas metas cooperativas de clase y descartas las clasificaciones individuales, o quieres algún tipo de marcador?
4. **Fallar un reto**: ¿debe costar algo en el juego (tiempo, recursos) o solo dejar de dar premio?
5. **Sesión real de aula**: ¿cuántos minutos y cuántos días por semana piensas usarlo en clase? De eso dependen la duración de las esperas y el ritmo de desbloqueo.
6. **Sonido**: ¿las tabletas de clase pueden usarse con auriculares? El audio de los enunciados ayuda mucho a quien lee peor.
7. **Seguimiento**: ¿necesitas ver qué ha trabajado cada alumno? Si es así, habrá que resolverlo sin datos personales en el repositorio.

## Fuentes

Literatura

- Habgood y Ainsworth (2011), ficha: https://shura.shu.ac.uk/3556 y https://nottingham-repository.worktribe.com/output/23577510
- Habgood, tesis (2007): https://eprints.nottingham.ac.uk/10385
- Réplica con resultado contrario: https://escholarship.org/content/qt8453p0gf/qt8453p0gf.pdf
- Cutting e Iacovides (2022): https://eprints.whiterose.ac.uk/189921/
- Clark, Tanner-Smith y Killingsworth (2016), texto completo: https://pmc.ncbi.nlm.nih.gov/articles/PMC4748544
- Wouters et al. (2013): https://docs.opendeved.net/lib/KR8FYLXD
- Tokac et al. (2019), citado en: https://link.springer.com/article/10.1186/s40594-022-00344-0
- Sailer y Homner (2020): https://link.springer.com/article/10.1007/s10648-019-09498-w
- Gamificación y motivación intrínseca (2023): https://link.springer.com/article/10.1007/s11423-023-10337-7
- Boaler, "Fluency Without Fear": https://ed.stanford.edu/news/learning-math-without-fear
- Education Week (2024), tareas cronometradas y ansiedad: https://www.edweek.org/teaching-learning/do-timed-tasks-really-worsen-math-anxiety/2024/08
- KQED MindShift, ejercicios de cálculo: https://www.kqed.org/mindshift/61712/do-math-drills-help-children-learn
- Devlin, "The Music of Math Games": https://www.americanscientist.org/article/the-music-of-math-games
- Zoombinis, investigación de TERC: https://www.terc.edu/videolibrary/?p=795
- Math Blaster y el "brócoli con chocolate": https://tedium.co/2019/05/09/edutainment-math-blaster-chocolate-covered-broccoli
- Reseña de TERC sobre Math Blaster: https://mathequity.terc.edu/gw/html/MathBlasterReview.html

Plataformas y críticas

- Denuncia de Fairplay contra Prodigy (PDF): https://fairplayforkids.org/wp-content/uploads/2021/02/Prodigy_Complaint_Feb21.pdf
- Education Week sobre la denuncia: https://www.edweek.org/technology/popular-interactive-math-game-prodigy-is-target-of-complaint-to-federal-trade-commission/2021/02
- Investigación publicada por Prodigy: https://www.prodigygame.com/research
- Petición "Fix Prodigy Math Game" (2026): https://www.change.org/p/prodigy-education-fix-prodigy-math-game/u/34314554
- DragonBox Big Numbers, reseña: https://www.commonsensemedia.org/app-reviews/kahoot-big-numbers-dragonbox
- DragonBox Numbers, reseña: https://www.commonsensemedia.org/app-reviews/dragonbox-numbers
- DragonBox, Algebra Challenge: https://dragonbox.com/about/algebra-challenge y https://news.cs.washington.edu/?p=10336
- ST Math, estudio de WestEd: https://www.wested.org/resources/stmathevaluation2014
- ST Math, ensayo independiente (Rutherford et al.): https://escholarship.org/content/qt8p87p4cf/qt8p87p4cf_noSplash_17f409dd3fc1e22bd6971dab3d812307.pdf
- ST Math, puzles de demostración: https://www.mindeducation.org/play-games/
- Motion Math, estudio de Riconscente: https://docs.edtechhub.org/lib/XCA5SYZ5 y https://joanganzcooneycenter.org/2011/12/21/but-are-they-really-learning/
- Motion Math: Pizza!: https://edshelf.com/tool/motion-math-pizza
- Slice Fractions, estudio: https://library.iated.org/view/CYR2016GAM
- Times Tables Rock Stars, crítica académica: https://blog.soton.ac.uk/edpsych/?p=1410
- Entrevista al fundador de TTRS: https://www.tes.com/news/edtech-success-bruno-reddy-times-tables-rock-stars
- Sumdog, estudio de Glasgow: https://my.chartered.college/impact_article/fostering-maths-fluency-with-the-use-of-edtech
- XtraMath, funcionamiento: https://home.xtramath.org/support/how-does-xtramath-work
- Reflex: https://reflex.explorelearning.com/about/research-behind-reflex
- Zearn, estructura de la lección: https://help.zearn.org/hc/en-us/articles/236238988
- Khan Academy Kids: https://www.khanacademy.org/kids/pricing
- Matific: https://www.matific.com/es/es/home/matific-play/ y https://www.matific.com/us/en-us/home/why-matific/validation/
- Smartick: https://www.smartick.com/ y https://www.xataka.com/otros/cuando-mi-profesor-de-refuerzo-es-una-aplicacion
- Smartick, proyecto europeo: https://www.cordis.europa.eu/article/id/360999-boosting-maths-learning-through-cognitive-training/es
- Innovamat, estudio ConMat: https://www.innovamat.com/wp-content/uploads/2024/09/Estudio-ConMat-SMALL-ESP.pdf
- Innovamat, artículo en RIE: https://revistas.um.es/rie/article/view/631081
- Innovamat, reportaje de *Ara*: https://es.ara.cat/criaturas/metodo-aprender-matematicas-escuelas-desconcierta-familias_130_5180530.amp.html
- Academons (ficha de tienda): https://apps.apple.com/MX/app/id1359044167
- Método ABN, ficha del Ministerio: https://educacionfpydeportes.gob.es/dam/jcr:6083f73d-589f-4c0b-abb9-3636484f0632/ficha-metodo-abn.pdf
- Minecraft Education, estudio: https://education.minecraft.net/blog/new-study-understanding-the-impact-of-minecraft-in-the-math-classroom
- Tami's Tower: https://ssec.si.edu/tamis-tower/

Juegos probados en esta sesión

- Cokitos: https://www.cokitos.com/practicar-las-tablas-de-multiplicar/play/
- Vedoque, 3.º de Primaria: https://www.vedoque.com/sec.php?s=3
- Vedoque, Carretera de regletas: https://www.vedoque.com/juegos/matematicas/carretera-regletas/
- Vedoque, Hexamano Virtual: http://vedoque.com/html5/naturales/hexamanovirtual/
- Mundo Primaria, problemas de 3.º: https://www.mundoprimaria.com/juegos-educativos/mates-prob-3-1
- Math Playground, Thinking Blocks: https://www.mathplayground.com/tb_addition/index.html
- ST Math, "How Many Legs": https://play.stmath.com/demo.html#/play/LegDrape/3_Multiplication_Concepts_How_Many_Legs_L3_0
- Cool Math Games, Coffee Shop: https://www.coolmathgames.com/0-coffee-shop
- Topmarks, Hit the Button (solo portada): https://www.topmarks.co.uk/maths-games/hit-the-button
