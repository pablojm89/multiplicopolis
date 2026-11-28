# Economía, bucle de juego y motivación ética de un gestor escolar acelerado con matemáticas (8-10 años)

**Resumen (conclusión):** La economía no puede ser la de un «idle» clásico: las curvas exponenciales (×1,07-1,15 por compra) revientan en unas 40-85 compras el tope de 9 999 que el currículo fija para el 2.º ciclo, así que se propone una economía **casi lineal y acotada** (12 edificios × 5 niveles, todo ≤ 9 999) que se renueva por **trimestres** (un «prestigio» suave que devuelve los números a pequeño).
El reloj debe ser **tiempo de juego dentro de «jornadas»** que abre el maestro, no tiempo real: así desaparecen la ventaja de quien juega en casa, la trampa de cambiar la hora y los patrones que la AEPD cataloga como adictivos («temporizadores», «jugar con cita»).
Las matemáticas no se cobran como peaje: «cuando tú trabajas, el cole trabaja» (rondas de 5 actividades que triplican la producción 2 minutos, adelantan 45 s de producción por acierto y dan *ideas* que acortan obras a razón de 30 s cada una); el paso de nivel exige **estrellas** que solo salen del trabajo válido y del avance propio, de modo que sin matemáticas no se pasa del nivel 1.
En la simulación (2 jornadas de 15 min, 8 semanas) el alumno medio resuelve unas 440 actividades, llega al nivel 5 del cole y abre 8 edificios; el alumno lento y adaptado llega la misma semana 8; quien responde al azar o no hace nada se queda en el nivel 1.
Sin clasificaciones individuales, sin rachas que se rompen, sin azar de pago y sin nada que caduque; sí metas de clase, colección, decoración y final de sesión natural («suena el timbre»).

> Convenciones: «(no verificado)» = dato que no se ha podido comprobar en fuente primaria durante esta investigación (28-11-2026). «Decisión de diseño» = valor propuesto aquí, coherente con la evidencia pero que hay que calibrar con alumnado real. Este documento se apoya en los hermanos `gestion-referentes-movil-y-escuela.md` (plantilla de seis piezas de los *builders*), `gestion-referentes-jugados.md`, `mates-ciencia-del-aprendizaje.md` (acierto objetivo del 85 %, Elo por destreza) y `curriculo-matematicas-segundo-ciclo-andalucia.md` (12 dominios, tope 9 999) y no repite su contenido.

---

## 1. Matemática de las economías «idle» y «builder»

### 1.1 Fórmulas de referencia

| Concepto | Fórmula | Fuente y comentario |
|---|---|---|
| Coste de la compra n+1 | `coste = base × r^n` (n = unidades que ya tienes) | Pecorella I. AdVenture Capitalist usa r = 1,07 en el puesto de limonada (base 4; con 10 comprados el siguiente cuesta 7,87). Cookie Clicker usa r = 1,15 en todos sus edificios |
| Producción | `prod = (prod_base × n) × multiplicadores` | Pecorella I. Lineal en n; los saltos vienen de multiplicadores (×2 al llegar a 25, 50… unidades) |
| Compra en lote de n unidades teniendo k | `coste = base × r^k × (r^n − 1) / (r − 1)` | Pecorella I |
| Máximo comprable con c monedas | `máx = ⌊log_r( c·(r−1) / (base·r^k) + 1 )⌋` | Pecorella I |
| Retorno de una compra | `retorno = coste / Δproducción` (minutos hasta recuperar lo gastado) | Criterio de «mejor compra» en Pecorella I: la mejor relación ingreso/coste |
| Generadores que producen generadores | Con k escalones la moneda crece como `t^k / k!`; con infinitos tiende a `e^t` | Pecorella II. Aun así el coste exponencial acaba ganando |
| Prestigio (moneda de reinicio) | AdVenture Capitalist: `p = 150·√(ganado_total / 10^15)`; Cookie Clicker: `p = ∛(ganado_total / 10^12)`; Egg, Inc.: `Δp = (ganado_partida / 10^6)^0,14` | Pecorella III. Doblar p exige ×4, ×8 y ×128 de ganancias respectivamente |
| Ganancia sin conexión | `ganancia = prod × min(t_ausente, tope) × eficiencia` | Egg, Inc. limita a 2 h (Pecorella III); SimCity BuildIt a 24 h (doc. hermano) |
| Almacén | `tope ≥ coste del siguiente objetivo` (si no, ampliar el almacén es el siguiente objetivo) | Regla práctica de Hay Day/Township (doc. hermano); Mark Brown: el tope «impide acaparar por si acaso» |
| Constructores | `obra máxima por sesión = n.º constructores × duración de la sesión + aceleraciones` | En Clash of Clans son «el verdadero freno» (doc. hermano) |

Ideas de fondo (Pecorella; Adams y Dormans, *Game Mechanics* —libro no consultado directamente, solo reseñas—; Mark Brown/GMTK):

- Un juego incremental es un **balancín entre producción y coste**: el coste crece exponencialmente y la producción lineal o polinómicamente; por eso cada compra tarda un poco más que la anterior y el jugador siempre tiene «lo siguiente» a la vista.
- Toda economía interna se describe con **fuentes** (grifos), **sumideros**, **convertidores**, **comerciantes** e **inventarios con o sin tope**. Si las fuentes superan a los sumideros hay inflación y las decisiones dejan de importar; si es al revés, el jugador se atasca.
- Los **bucles de realimentación positiva** (lo que ganas te hace ganar más) son el motor del género y lo que Mark Brown llama «peligrosamente adictivo»; se doman con realimentación negativa (costes crecientes, topes, puertas).
- Si todos los generadores escalan igual, **el más nuevo domina siempre** y no hay decisión; variar los multiplicadores por hitos hace que la mejor compra cambie (Pecorella I).
- El **prestigio** cumple dos funciones: sensación de subir un peldaño y **devolver los números a un tamaño manejable** (Pecorella III). La segunda es justo la que necesitamos.
- Los modelos de hoja de cálculo son «una guía tosca, no una simulación exacta» (Pecorella III): lo que sigue hay que probarlo con niños.

### 1.2 Por qué la curva exponencial no nos sirve tal cual

| n (compras) | r = 1,07, base 30 | r = 1,15, base 30 | Propuesta de este documento |
|---|---|---|---|
| 0 | 30 | 30 | Coste base del edificio (30 … 5 800) |
| 5 | 42 | 60 | Mejoras a nivel 2-5: ×0,8 · ×1,1 · ×1,4 · ×1,7 del coste base |
| 10 | 59 | 121 | — |
| 25 | 163 | 988 | — |
| 40 | 449 | 8 036 | — |
| 50 | 884 | 32 510 | — |
| 86 | 10 095 | 4 978 924 | Máximo de todo el trimestre: 9 860 |

- Con r = 1,15 se supera 9 999 en la compra 42; con r = 1,07, en la 86. Un «idle» vive de cientos de compras y de notación científica; nuestro alumnado **lee, compara y resta** números hasta 9 999 (saberes A.1.1, A.2.3, A.4.1 del 2.º ciclo). Cada precio es, además, una actividad de matemáticas («me faltan 340»), así que debe ser un número que sepa leer.
- Consecuencia: **pocos niveles por edificio (5), crecimiento por tramos y números redondos**; la sensación de progreso la dan los edificios nuevos, los niveles visibles y los capítulos, no los ceros.
- La primera versión de la simulación (r = 1,15-1,5 y producción ×2 por hitos) dio 1,8 millones de monedas ociosas en la semana 8 frente a un coste de 6 855: inflación de libro. La versión acotada que se propone en el apartado 8 mantiene las monedas escasas durante 12 semanas.

### 1.3 Piezas que sí se copian

| Pieza | Para qué sirve | Cómo queda aquí |
|---|---|---|
| Edificio llave (ayuntamiento) | Marca los escalones y abre lo nuevo | «Nivel del cole» (edificio principal): abre edificios y sube el nivel máximo de los demás |
| Almacén con tope | Evita acaparar; obliga a gastar; ampliar es un objetivo | 300 → 600 → 1 200 → 2 500 → 5 000 → 9 999 monedas |
| Constructores limitados | Hacen que el tiempo importe | 1 conserje; el 2.º llega por hito (nivel 3 del cole), nunca comprado |
| Moneda dura que salta esperas | En los F2P se compra con dinero | **Ideas**: solo salen de resolver actividades |
| Productores con taquilla | «Recoger al entrar» gusta | Recogida fija de 5 min al abrir la jornada (apartado 3) |
| Tablón de pedidos | Da sentido a producir | Pedidos = problemas contextualizados (apartado 2) |

---

## 2. Resolver actividades como «moneda de aceleración» sin que sea un peaje

El doc. hermano de referentes educativos lo resume: los juegos enseñan cuando la operación **es** la acción del juego y enseñan poco cuando es un peaje (Prodigy: 4 problemas y 16 anuncios en 19 minutos). Habgood y Ainsworth (2011, 58 niños de 7-11 años, 2 h de juego) encontraron más aprendizaje con las matemáticas integradas en la mecánica que con las mismas preguntas intercaladas entre fases. En un gestor la integración total es imposible (construir no es dividir), así que el objetivo es el segundo mejor: **que resolver sea «dar clase» en el edificio, que el alumno lo inicie cuando quiere y que nada se bloquee con una pregunta emergente**.

### 2.1 Opciones

| Opción | Cómo funciona | A favor | En contra | Veredicto |
|---|---|---|---|---|
| A. Ideas (energía) | Cada acierto da una idea; las ideas acortan obras | Clara, flexible, decisión de en qué gastarla (y cuenta: «faltan 3 min = 6 ideas») | Sola, se vive como «pagar por saltar»; desligada del contenido | **Sí, como moneda de tiempo** |
| B. Reto del edificio | Cada edificio es un dominio (comedor = división); «dar clase» en él le hace producir más | Liga contenido y lugar; es el modo Entrenamiento con otra puerta; el maestro abre dominios al abrir edificios | Tentación de quedarse en el edificio fácil | **Sí, núcleo** (con director de repaso, ap. 4) |
| C. Pedidos y misiones | El tablón pide algo y se resuelve un problema con los datos del cole | El mejor sitio para problemas de varios pasos (dominio PRO) y para dar propósito | Lentos; hay que escribirlos o generarlos bien | **Sí, objetivos de medio plazo** (1-3 por jornada) |
| D. Turbo temporal | Tras una ronda buena, producción ×3 un rato | Ritmo natural «resuelvo → gestiono»; evita interrumpir cada clic | Si corre con el reloj real genera prisa y miedo a perderlo | **Sí, pero contado en tiempo de juego** |
| E. Turno diario | Cupo fijo de actividades con el premio gordo del día | Final natural; tope de equidad | Si se castiga faltar es «jugar con cita» | **Sí, como «jornada»**; sin racha y sin caducidad |
| F. Pregunta-peaje | «Resuelve para continuar» al pulsar un botón | Fácil de programar | Es exactamente lo que no funciona | **No** |

### 2.2 Bucle recomendado (decisión de diseño)

1. El alumno entra: **recogida** (5 min de producción y de obra, pase un día o siete) y ve qué puede comprar.
2. Compra o mejora algo; la obra tarda (30 s … 20 min de juego) y ocupa al conserje.
3. Toca un edificio y **da clase**: una **ronda de 5 actividades** del dominio de ese edificio, a su nivel (acierto objetivo 85 %).
4. Al cerrar la ronda: por cada acierto pagado, **1 idea** (= 30 s de obra) y un **adelanto** de 45 s de la producción del cole (mínimo 5 monedas); con 4-5 aciertos, **«clase en marcha»**: producción ×3 durante 120 s de juego.
5. Con las ideas acelera la obra que quiera; con las monedas compra lo siguiente. Vuelta al paso 2.
6. Cada 2 rondas válidas gana una **estrella de constancia** (máximo 2 por jornada); al avanzar en un dominio, **estrellas de dominio**. Las estrellas abren el siguiente nivel del cole.
7. A los 15-20 min de jornada «suena el timbre»: resumen, se guarda todo y el cole cierra hasta la próxima jornada. Fuera de jornada quedan el modo Entrenamiento, decorar y visitar.

### 2.3 Equilibrio: cuánto vale una actividad

| Magnitud | Valor | Cálculo |
|---|---|---|
| Duración media de una actividad | 27 s (decisión de diseño, no verificado) | 60 % de cálculo corto ≈ 15 s, 30 % medias ≈ 35 s, 10 % problemas ≈ 75 s, con retroalimentación |
| Actividades por jornada de 15 min | ≈ 27 (5 rondas) | Simulación; el resto del tiempo (≈ 4 min) es mirar, comprar y decorar |
| Aciertos pagados por ronda al 85 % | 3,99 de 4,25 | Pago completo con 4-5 aciertos, mitad con 3, nada con 0-2 |
| Actividades por minuto de obra ahorrado | **≈ 2,5** (2 aciertos pagados) | 1 idea = 30 s. Resolver ≈ 68 s ahorra 60 s: en tiempo puro sale casi **1 a 1**, a propósito |
| Lo que añade la ronda además del tiempo | ≈ 3 min de producción (adelantos) + hasta 4 min (turbo ×3 durante 2 min) | Una ronda de 2 min 15 s rinde ≈ 2 min de obra + ≈ 6 min de producción |
| Origen de las monedas del alumno medio | 39 % producción base, 31 % «clase en marcha», 29 % adelantos | Simulación, 8 semanas: **las matemáticas multiplican el ingreso ×2,6** |
| Obra hecha por el reloj / adelantada con ideas | 62 min / 140 min | Simulación: 7 de cada 10 minutos de obra los pagan las ideas |
| Progreso sin matemáticas, dentro de un nivel | ≈ 40 % de la velocidad en monedas; obras a ritmo de reloj | Lento pero posible: siempre se puede mirar, recoger y construir algo |
| Progreso sin matemáticas, entre niveles | **Imposible**: el nivel 2 pide 2 estrellas | Quitando esa puerta, llegaría al nivel 5 en la semana 13 en vez de la 8 |

Recomendación: **lento pero posible dentro del nivel e imposible entre niveles**. Así nunca hay una pantalla en blanco para quien se bloquea (puede construir y decorar), pero el juego no se puede «jugar sin las mates».

---

## 3. Ritmo para el aula real

### 3.1 Tres relojes posibles

| Modelo | Qué es | Problemas en un colegio | Veredicto |
|---|---|---|---|
| Tiempo real (clásico) | Las obras avanzan con el juego cerrado; 4 h, 1 día… | Entre dos sesiones de clase pasan 2-5 días: **toda obra estará siempre terminada**, luego el temporizador no significa nada; quien tiene dispositivo en casa entra más veces; cambiar la hora del dispositivo lo salta; es el patrón «temporizadores» de la AEPD | No |
| Solo tiempo de juego | El reloj corre únicamente con el juego abierto | Jugar más horas = más progreso (ventaja de casa); se pierde el «recoger al volver» | Parcial |
| **Tiempo de juego dentro de jornadas + recogida fija** | El cole «abre» N jornadas por semana (las fija el maestro). Dentro corre el reloj de juego; al abrir se recoge un lote fijo (5 min) | Hay que explicar qué es una jornada; el alumno muy motivado querría más | **Sí** |

### 3.2 Escala de los temporizadores (decisión de diseño)

| Momento | Duración de las obras | Qué siente el alumno |
|---|---|---|
| Primera jornada | 30 s - 1 min 30 s | Varias cosas terminadas el primer día (el doc. hermano mide la primera compra en 2-21 s en los juegos que enganchan) |
| Semanas 2-8 | 2 - 10 min de juego | «Si doy clase, lo veo terminado hoy» |
| Obras grandes (nivel del cole, mejoras altas) | 15 - 30 min de juego | «Hoy lo dejo en marcha y mañana lo inauguro», o lo acabo hoy con unas 30 ideas |
| Nunca | Horas o días de reloj real | — |

### 3.3 Sin conexión, reloj del dispositivo y equidad

- **Nada depende del tiempo real transcurrido.** La recogida es la misma tras 1 día o tras 3 semanas de vacaciones: no hay castigo por faltar ni premio por entrar a menudo (lo contrario de «jugar con cita»).
- **La fecha solo sirve para contar jornadas** (cuántas quedan esta semana). Protección barata sin servidor: guardar la fecha más alta vista y no conceder jornadas si la fecha actual es anterior; si hay red, comparar con la cabecera `Date` de una petición al propio sitio (comprobado con `curl`: GitHub Pages la devuelve con la hora real incluso en respuestas de caché; su lectura desde JavaScript no se ha probado). Adelantar la fecha regala como mucho una jornada y «gasta» semanas futuras; Animal Crossing convive con el mismo truco sin impedirlo.
- **Regla general antitrampas: que hacer trampa rinda menos que jugar.** Una recogida vale 5 min de producción; una ronda honrada vale más.
- **Equidad casa/clase:** por defecto las jornadas son las de clase. En casa: Entrenamiento ilimitado (el avance de dominio cuenta, porque es aprendizaje real), decorar y, si el maestro lo activa, **una jornada extra semanal para todos** (ofreciéndola también en el aula a quien no tiene dispositivo). En la simulación, 3 entrenos semanales en casa adelantan el nivel 5 de la semana 8 a la 6; con jornada extra, a la 5.
- **Jornadas guardadas:** quien falta puede recuperar hasta 2 jornadas no usadas (no se acumulan más, para no crear atracones).
- **Dentro de la jornada:** recompensa completa en las 6 primeras rondas (30 actividades); después, 25 %. En 15 min casi nadie llega; es el freno para sesiones largas.

### 3.4 Duración del contenido

| Unidad | Tamaño | Base |
|---|---|---|
| Jornada | 15-20 min, ≈ 27 actividades, ≈ 2,5 estrellas | Simulación |
| Capítulo (trimestre) | ≈ 11-12 semanas, 12 edificios × 5 niveles + 9 niveles del cole ≈ 167 000 monedas y 736 min de obra | La simulación se queda sin sumideros en la semana 13 (almacén lleno) |
| Curso | 3 capítulos ≈ 35 semanas, ≈ 1 900 actividades en clase | 70 jornadas × 27 |
| Ciclo | 6 capítulos (3.º y 4.º) | — |

El cambio de capítulo es el **prestigio suave**: nueva zona (ala nueva, patio y pistas, barrio…), precios otra vez pequeños, se conservan estrellas, colección, decoración y el cole anterior como «visitable», y se gana un sello permanente (+10 % de producción por capítulo, decisión de diseño). Cumple la función que Pecorella atribuye al prestigio sin pedir al niño que «borre» nada.

---

## 4. Equidad y antitrampas

### 4.1 Que el alumnado con dificultades no vaya mucho más lento

| Principio | Mecanismo | Evidencia |
|---|---|---|
| Se paga el **trabajo válido**, no la dificultad absoluta | La dificultad se adapta (≈ 85 % de acierto para todos); la recompensa no escala con el curso ni con el nivel del ítem | Doc. hermano de ciencia del aprendizaje |
| Se paga el **minuto de trabajo**, no el ítem | *Factor de ritmo personal* = mediana propia / mediana de referencia del tipo de actividad, acotado a 0,8-1,5. Quien tarda 40 s cobra ×1,5 por ronda; ir despacio a propósito no rinde más por minuto | Decisión de diseño; en la simulación el alumno lento hace 294 actividades frente a 439 y su mediana de llegada al nivel 5 es la misma semana 8 (lo logra en 13 de 21 tiradas; el medio, en 20 de 21) |
| Se premia la **mejora propia** | Estrellas de dominio por subir en la escalera personal; «supera tu marca» | Hermes y otros (2019, ≈ 400 escolares de Primaria): puntuar la mejora individual sube motivación, esfuerzo y rendimiento de los rezagados sin perjudicar a los avanzados |
| Se premian **esfuerzo y estrategia** | Mensajes y puntos por reintentar, usar la pista, corregir | O'Rourke y otros (2014, 15 000 niños): mediana de 118 s de juego frente a 89 s y 6,7 niveles frente a 5,5; retiene a más alumnado con dificultades. Dar los puntos al azar no funciona (2016) |
| **Tope por jornada** | Máximo 2 estrellas de constancia por jornada | El rápido no se escapa: 45 estrellas frente a 39 en 8 semanas |
| **Nada se pierde** | Fallar no quita monedas, ideas ni estrellas | UNICEF RITEC, «Retry opportunities»: fallo amable, sin respuestas punitivas |

### 4.2 Que contestar al azar no rinda

| Medida | Efecto con 4 opciones (acierto 25 %) | Efecto en el alumno honrado (85 % / 70 %) |
|---|---|---|
| Pago por ronda según precisión (4-5: todo; 3: mitad; 0-2: nada) | 0,20 aciertos pagados por ronda (16 % de lo nominal) | 3,99 de 4,25 (94 %) / 2,74 de 3,50 (78 %) |
| Las estrellas de constancia solo cuentan rondas con 4-5 aciertos | 1,6 % de las rondas | 83,5 % / 52,8 % |
| Tras una ronda de 0-2 aciertos, **repaso guiado** de ≈ 40 s (ejemplo resuelto, sin premio) | Ocurre en el 90 % de sus rondas | 2,7 % / 16 % (y ahí le viene bien) |
| Respuesta escrita (teclado numérico) en al menos la mitad de las actividades | Acierto al azar ≈ 0 | Sin coste |
| Botones activos tras ≈ 1,2 s y explicación del error de ≈ 6 s | Quita la ventaja de ir rápido | Es retroalimentación útil |
| Detector de respuesta rápida (varias respuestas por debajo del tiempo mínimo plausible) | «Vamos a pensarlo juntos»; aviso en el panel del maestro, no castigo | Raro |

Resultado simulado: quien responde al azar hace 783 «actividades» en 8 semanas, acierta 172 y consigue **0 estrellas y 11 ideas** (el honrado, 303): se queda en el nivel 1, igual que quien no hace nada. Baker, Corbett y Koedinger (2004) observaron que «burlar el sistema» es la conducta fuera de tarea más asociada a aprender menos, y que detectarla y responder con ayuda (no con castigo) reduce la conducta y mejora el aprendizaje (2006).

### 4.3 Que no se «farmee» lo fácil

- **Director de repaso:** dentro de cada edificio el motor elige la destreza (repaso espaciado + lo que toca), no el alumno. El alumno elige *dónde* dar clase; el motor, *qué* cae.
- **Rendimientos decrecientes en lo dominado:** una destreza con 3 estrellas de dominio deja de dar estrellas y su adelanto baja al 50 %, salvo cuando el director la marca como «toca repasar» (entonces paga 100 % y cuenta doble para la constancia).
- **Bonus por variedad:** el primer edificio del día en que se da clase paga +1 idea; los pedidos del tablón piden dominios distintos.
- **El Entrenamiento libre** (elegir «solo tablas del 7») siempre está disponible, pero paga solo dominio y cromos, no monedas: se elige para aprender, no para enriquecerse.
- **Realimentación negativa clásica:** cada estrella de dominio cuesta más avance que la anterior (20 → 50 → 90 puntos), como la experiencia por nivel de un RPG (Mark Brown).

---

## 5. Diseño ético para menores

### 5.1 Qué dicen las normas y guías

| Fuente | Qué dice (comprobado) | Qué implica aquí |
|---|---|---|
| **AEPD, «Patrones adictivos en el tratamiento de datos personales» (julio de 2024)** | Cataloga como patrones adictivos, entre otros: **temporizadores** (esperas arbitrarias que se pueden saltar con moneda), **jugar con cita**, **competencia guiada** (su ejemplo es una plataforma de aprendizaje con tabla de clasificación), **grinding**, **dotación** (incluido «no se puede parar ni guardar»), **recompensas periódicas**, **completar la colección**, **barras de progreso**, escasez, presión social y FOMO. Subraya el mayor impacto en la infancia | Nuestro género usa por definición varios de ellos. No basta con «no monetizar»: hay que quitarles el filo (ver 5.2). El informe se centra en patrones alimentados con datos personales; aquí casi no se tratan datos, lo que reduce el riesgo legal pero no el de bienestar |
| **ICO, Children's Code (Reino Unido)**, norma 5 «uso perjudicial de los datos» y 13 «técnicas de empujón» | Evitar funciones «pegajosas» que dificulten desconectar (bucles de recompensa, reproducción automática); las opciones de seguir o parar deben presentarse de forma neutral; **botones de pausa que permitan parar en cualquier momento sin perder progreso**; para 6-9 y 10-12 años, empujar hacia el bienestar (descansos, pausa y guardado a mitad de nivel) | Guardado continuo, pausa siempre, final de jornada que no suplica «una más». No es norma española, pero es el estándar de buenas prácticas más concreto |
| **Comisión Europea, directrices del art. 28 de la DSA (14-7-2025)** | Desactivar por defecto lo que fomenta el uso excesivo (rachas, contenido efímero, confirmaciones de lectura, reproducción automática, notificaciones); no explotar la falta de alfabetización comercial de los menores (ciertas monedas virtuales, cajas de botín). Son voluntarias pero sirven de vara de medir | Sin rachas, sin notificaciones, sin azar de pago. La DSA se dirige a plataformas, no a una web escolar: se toma como criterio, no como obligación |
| **España, proyecto de Ley Orgánica de protección de menores en entornos digitales** | Prohíbe a menores el acceso a mecanismos aleatorios de recompensa; en marzo de 2026 seguía en tramitación (estado actual no verificado) | Otro motivo para no usar sobres ni ruletas |
| **UNICEF y LEGO, RITEC-8 (2024)**, 787 niños de 18 países, sobre todo de 8-12 años | Ocho dimensiones: seguridad, inclusión, autonomía, competencia, emociones, relaciones, creatividad, identidades. Tarjetas: coleccionar y **curar** colecciones apoya competencia y autonomía; anunciar las recompensas con antelación; **no usar la anticipación para retener a quien quiere parar**; reintentos sin castigo; poder avanzar sin haber superado algo y volver después; un ranking puede motivar a los competitivos pero **no debe hacer que nadie sienta que rinde poco**; ni demasiado fácil ni demasiado difícil | Es casi una lista de requisitos para nuestro meta-juego (apartado 6) |
| Zagal, Björk y Lewis (2013), patrones oscuros en juegos (vía fuentes secundarias) | Temporales (*grinding*, jugar con cita), monetarios y de capital social | El doc. hermano recoge el matiz: depender del reloj no es oscuro si es un extra y no un requisito |

### 5.2 Lista de sí y no

| No | Sí |
|---|---|
| Rachas que se rompen, calendario de premios diarios que se pierde | Constancia que solo suma: «llevas 12 jornadas», nunca vuelve a cero |
| Eventos u ofertas que caducan, cuentas atrás, «solo hoy» | Eventos del calendario escolar que duran semanas y cuyo premio queda en el catálogo después |
| Sobres, ruletas, cajas, duplicados | Sorpresas anunciadas y sin repetidos; elegir entre 2-3 cromos |
| Producción que se estropea, edificios que se degradan, personajes tristes porque no viniste | Todo espera; al volver, bienvenida y recogida |
| Notificaciones, «te echamos de menos», «¿seguro que quieres salir?» | Timbre de fin de jornada, resumen de lo aprendido, botón de salir a la vista |
| Clasificación individual pública, comparación de ciudades por tamaño | Meta de clase, marca personal, visitas |
| Moneda de pago, anuncios, enlaces externos | Nada de eso |
| Jornadas sin límite | Límites que fija el maestro (jornadas por semana, minutos por jornada, dominios abiertos) y descanso sugerido a los 20 min |
| Bloquear el juego con una pregunta | El alumno decide cuándo da clase |

### 5.3 Clasificaciones: no; cooperación: sí

- **En contra de la clasificación individual:** Hanus y Fox (2015; 71 universitarios, 16 semanas) encontraron menos motivación, satisfacción y nota final en el grupo con insignias y clasificación; en un juego de matemáticas con alumnado irlandés de Primaria (2024, detalles no verificados) los niños con ansiedad matemática rechazaban más la clasificación fuera cual fuera su puesto; la AEPD pone la tabla de clasificación de una plataforma educativa como ejemplo de «competencia guiada».
- **La clasificación por equipos no lo arregla del todo:** Ninaus, de Freitas y Kiili (2020, competición finlandesa de matemáticas entre clases): motiva en general, pero menos a quienes van en un equipo que pierde.
- **Qué sí funciona:** Sailer y Homner (2020, meta-análisis: g = 0,49 en aprendizaje y 0,36 en motivación) encuentran que combinar competición **con colaboración** es lo más eficaz para los resultados de conducta. Y Hermes y otros muestran que, si se compara, hay que comparar **mejoras**.
- **Propuesta:** (1) **meta de clase**: las estrellas de todos llenan una obra común (salón de actos, fiesta de fin de trimestre) con hitos que desbloquean decoración para toda la clase; (2) **marca personal** en rondas cronometradas opcionales; (3) **visitas** al cole de un compañero (solo mirar y dejar una pegatina positiva de una lista cerrada; sin texto libre); (4) el **maestro** ve progreso y dominio de cada alumno, no un podio; (5) si Pablo quiere algo competitivo, «clase contra su propia semana anterior».

---

## 6. Meta-progresión que funciona a esta edad

| Sistema | Qué aporta (pulsión RITEC) | Diseño sano | Coste de arte |
|---|---|---|---|
| **Niveles visibles de edificio** | Competencia: «se nota lo que he hecho» | 3 aspectos por edificio (niveles 1, 3 y 5) | 12 × 3 = 36 imágenes por capítulo |
| **Habitantes únicos** (alumnado, maestros, conserje, cocinera, mascota del huerto) | Cuidar, coleccionar | Llegan por hitos de dominio («la profe de música llega con 3 estrellas de patrones»), no por azar; cada uno trae una frase y un pedido | 20-30 personajes |
| **Álbum de cromos** | Coleccionar, clasificar, **curar** | Cromos por rondas de Entrenamiento y pedidos; sin repetidos; el álbum se ordena y se enseña | Alto en número, bajo por pieza |
| **Decoración y personalización** | Creatividad, identidad, autonomía | Es el **sumidero** principal de monedas sobrantes; no da ventaja; nombre y escudo del cole | Catálogo ampliable por temporadas |
| **Jornada con 3 encargos** | Meta corta y cierre | Tres pedidos del tablón por jornada, de dominios distintos; no caducan: los no hechos siguen ahí | Ninguno |
| **Reto semanal de clase** | Relaciones | Meta colectiva (5.3) | Bajo |
| **Historia por capítulos** | Emoción, propósito | «Reabrimos el cole»: cada nivel del cole trae una escena corta; cada trimestre, una zona nueva. La narrativa densa no mejora el aprendizaje (doc. hermano): escenas de 2-3 viñetas | 1 escena por nivel |
| **Calendario escolar** | Pertenencia | Otoño, Navidad, Día de Andalucía, Feria del Libro, fin de curso: semanas temáticas con decoración que luego queda en catálogo | 4-6 lotes al año |
| **Diploma y cuaderno de logros** | Competencia informativa | Logros que describen lo aprendido («Domina las tablas del 6 al 9»), imprimibles para casa | Bajo |

Novedad: Rodrigues y otros (2022, 756 estudiantes, 14 semanas) midieron que el efecto de la gamificación cae a partir de la semana 4 y se recupera en parte entre la 6 y la 10. Conviene **algo nuevo cada 1-2 semanas** (edificio, habitante, zona, evento) y un cambio grande por trimestre. En la simulación solo 2 de las 8 primeras semanas pasan sin estreno de edificio o de nivel.

---

## 7. Riesgos de mezclar recompensa extrínseca y aprendizaje

| Riesgo | Evidencia | Mitigación |
|---|---|---|
| **Sobrejustificación**: el premio esperado desplaza el interés | Deci, Koestner y Ryan (1999; 128 experimentos): recompensas tangibles d = −0,34 sobre la conducta libre; esperadas −0,36; **inesperadas ≈ 0**; por participar −0,40; por rendimiento −0,28; **peor en niños** que en universitarios. El elogio informativo sube el interés (+0,33), el controlador lo baja (−0,44). Lepper, Greene y Nisbett (1973): los preescolares con premio anunciado dibujaron menos después | Recompensa **informativa** («ya sabes repartir entre 2 cifras») antes que transaccional; sorpresas no anunciadas; mucha elección (qué construir, dónde dar clase); nunca «haz 10 sumas y te doy…» dicho por un personaje |
| **Peaje**: las mates son lo que estorba | Prodigy; Habgood y Ainsworth | Apartado 2: ≥ 60 % del tiempo de jornada resolviendo, actividades dentro de la ficción del edificio, nada emergente |
| **Elogio de la capacidad** | Mueller y Dweck (1998, 128 alumnos de 5.º): elogiar la inteligencia lleva a elegir tareas fáciles y a rendir peor tras fallar | Textos que hablan de esfuerzo, estrategia y progreso; nunca «¡qué listo!» |
| **Burlar el sistema** y farmear | Baker y otros | Apartado 4 |
| **Efecto novedad** | Rodrigues y otros | Cadencia de contenido (apartado 6) |
| **Ansiedad por tiempo o comparación** | Doc. hermano; estudios de clasificaciones | Sin cuenta atrás por defecto; sin clasificación |
| **Inflación**: premios que ya no valen nada | Primera versión de la simulación | Economía acotada, sumideros de decoración, trimestres |
| **Exceso de uso** | AEPD, ICO, DSA | Jornadas, rondas plenas limitadas, timbre |
| **El maestro mira monedas en vez de aprendizaje** | — | El panel docente muestra dominio por destreza y trabajo válido; las monedas no salen |
| **Recompensa que tapa una actividad mala** | Meta-análisis del doc. hermano (el andamiaje y el docente pesan más que el envoltorio) | La calidad de la actividad y de su retroalimentación va primero; la economía no la arregla |

---

## 8. Propuesta numérica de economía inicial (primer capítulo)

Todo son **decisiones de diseño** para empezar a probar; lo único firme es la forma (acotada, casi lineal, con puerta de estrellas).

### 8.1 Recursos

| Recurso | De dónde sale | En qué se gasta | Tope |
|---|---|---|---|
| **Monedas** | Edificios-aula (por minuto de juego), adelantos por acierto, pedidos | Construir, mejorar, almacén, nivel del cole, decoración | Almacén: 300 → 9 999 |
| **Material** | Edificios-taller (huerto, comedor, torre, cocina), adelantos | Construir y mejorar a partir del nivel 2 del cole | Almacén: 150 → 5 000 |
| **Ideas** | **Solo** de aciertos en rondas válidas | Acelerar obras (1 idea = 30 s) | 40 (obliga a usarlas) |
| **Estrellas** (no se gastan) | Constancia (trabajo válido) y dominio (avance propio) | Puerta del siguiente nivel del cole; meta de clase | Constancia: 2 por jornada; dominio: 3 por dominio y capítulo |
| **Alumnado** (no se gasta; no simulado) | Lo sube cada edificio y cada nivel | Marcador de «tamaño del cole», pedidos y habitantes únicos | Lo fija el nivel del cole |

### 8.2 Edificios (producción por minuto de juego y por nivel; el nivel 5 cuenta como 6)

| Edificio | Dominio | Se abre en | Coste | Material | Obra | Produce por nivel | Mejoras a nivel 2 · 3 · 4 · 5 | Obra de las mejoras |
|---|---|---|---|---|---|---|---|---|
| Aula de cálculo | CAL | Nivel 1 | 30 | 0 | 30 s | 2 monedas | 24 · 33 · 42 · 51 | 30 s · 45 s · 1 min · 1 min 15 s |
| Huerto escolar | MUL | Nivel 1 | 60 | 0 | 45 s | 2 material | 48 · 66 · 84 · 102 | 45 s … 1 min 53 s |
| Secretaría | NUM | Nivel 2 | 150 | 20 | 1 min 30 s | 3 monedas | 120 · 165 · 210 · 255 | 1 min 30 s … 3 min 45 s |
| Comedor | DIV | Nivel 2 | 300 | 40 | 2 min 30 s | 2 material | 240 · 330 · 420 · 510 | 2 min 30 s … 6 min 15 s |
| Tienda-cooperativa | DIN | Nivel 3 | 600 | 100 | 4 min | 4 monedas | 480 · 660 · 840 · 1 020 | 4 · 6 · 8 · 10 min |
| Torre del reloj | TIE | Nivel 4 | 1 000 | 180 | 5 min | 3 material | 800 · 1 100 · 1 400 · 1 700 | 5 min … 12 min 30 s |
| Laboratorio | MED | Nivel 4 | 1 500 | 280 | 7 min | 5 monedas | 1 200 · 1 650 · 2 100 · 2 550 | 7 min … 17 min 30 s |
| Biblioteca | PRO | Nivel 5 | 2 200 | 400 | 9 min | 6 monedas | 1 760 · 2 420 · 3 080 · 3 740 | 9 min … 20 min |
| Cocina del comedor | FRA | Nivel 6 | 3 000 | 600 | 10 min | 4 material | 2 400 · 3 300 · 4 200 · 5 100 | 10 min … 20 min |
| Aula de plástica | GEO | Nivel 7 | 3 800 | 800 | 12 min | 7 monedas | 3 040 · 4 180 · 5 320 · 6 460 | 12 min … 20 min |
| Estación meteorológica | DAT | Nivel 8 | 4 800 | 1 100 | 14 min | 8 monedas | 3 840 · 5 280 · 6 720 · 8 160 | 14 min … 20 min |
| Aula de música y robótica | ALG | Nivel 9 | 5 800 | 1 400 | 15 min | 9 monedas | 4 640 · 6 380 · 8 120 · 9 860 | 15 min … 20 min |

- Reglas: mejora a nivel n = coste base × (0,8 · 1,1 · 1,4 · 1,7), también para el material; tiempo de mejora = obra base × (1 · 1,5 · 2 · 2,5) con máximo de 20 min; **nivel máximo de un edificio = nivel del cole + 1** (hasta 5).
- El orden de dominios es un ejemplo: el maestro debería poder elegir qué edificio abre cada nivel según su programación.
- Retorno de la primera compra: 15 min de juego en el aula (30 / 2), 50 min en la secretaría, 150 min en la tienda. Es deliberadamente lento **sin** matemáticas; con ellas el ingreso se multiplica por 2,6.

### 8.3 Nivel del cole, almacén y conserjes

| Paso | 1→2 | 2→3 | 3→4 | 4→5 | 5→6 | 6→7 | 7→8 | 8→9 | 9→10 |
|---|---|---|---|---|---|---|---|---|---|
| Monedas | 100 | 250 | 500 | 900 | 1 500 | 2 400 | 3 600 | 5 200 | 7 500 |
| Material | 0 | 50 | 120 | 220 | 380 | 600 | 900 | 1 300 | 1 900 |
| Obra (min de juego) | 1,5 | 3 | 6 | 10 | 15 | 20 | 25 | 30 | 30 |
| **Estrellas** (≈ 2,2·L²) | 2 | 9 | 20 | 35 | 55 | 79 | 108 | 141 | 178 |

- Además hay que tener construidos todos los edificios del nivel actual (regla «todo colocado» de Clash of Clans).
- Almacén (5 ampliaciones): topes de monedas 300 · 600 · 1 200 · 2 500 · 5 000 · 9 999 (material, la mitad); cuestan 180 · 360 · 720 · 1 500 · 3 000 y tardan 45 s · 1,5 · 3 · 6 · 10 min.
- Conserjes (obras simultáneas): 1; el 2.º llega al alcanzar el nivel 3 del cole.

### 8.4 Tasas de conversión actividad → recurso

| Regla | Valor |
|---|---|
| Ronda | 5 actividades del dominio del edificio; se paga al cerrarla |
| Pago por precisión | 4-5 aciertos: 100 % · 3 aciertos: 50 % · 0-2 aciertos: 0 % y repaso guiado de ≈ 40 s |
| Por cada acierto pagado | **1 idea** (30 s de obra) + **adelanto de 45 s** de la producción actual de monedas y de material (mínimo 5 monedas) |
| «Clase en marcha» | Ronda con 4-5 aciertos: producción ×3 durante 120 s de juego (no se acumula; se renueva) |
| Factor de ritmo personal | × (mediana propia / referencia), entre 0,8 y 1,5; se aplica a ideas, adelantos, constancia y dominio |
| Rondas con pago completo | 6 por jornada; las siguientes, 25 % |
| Estrella de constancia | 1 por cada 2 rondas con 4-5 aciertos (ponderadas por ritmo); máximo 2 por jornada |
| Estrella de dominio | Al acumular 20, 50 y 90 puntos de avance en un dominio (1 punto ≈ 1 acierto pagado × ritmo); en el juego real, al subir de tramo en la escalera personal de esa destreza |
| Recogida al abrir jornada | 5 min de producción y 5 min de obra, sin turbo |
| Entrenamiento (fuera de jornada) | Solo puntos de dominio y cromos |

---

## 9. Simulación: 8 semanas, 2 jornadas de 15 minutos

**Supuestos** (no verificados; hay que medirlos con alumnado): actividad media de 27 s (40 s el alumno lento, 18 s el rápido), acierto del 85 % (80 % y 92 %), 2-3 min por jornada de mirar y decorar, 15 s por compra, 10 % de las monedas gastado en decoración al empezar cada jornada, y una política de compra sencilla (lo nuevo primero; después, la mejora con mejor retorno; ahorra si ya tiene las estrellas). Semilla fija; entre 21 semillas el alumno medio acaba la semana 8 en el nivel 4-5, con 7-8 edificios, 427-453 actividades y 36-43 estrellas.

### 9.1 Alumno medio, semana a semana

| Semana | Nivel del cole | Edificios | Niveles (suma) | Monedas/min | Material/min | Actividades (acum.) | Aciertos (acum.) | Estrellas | Monedas al acabar | Tope almacén | Qué desbloquea |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 2 | 6 | 6 | 6 | 50 | 42 | 5 | 136 | 300 | Aula de cálculo, Huerto escolar, Cole nivel 2 |
| 2 | 3 | 4 | 13 | 17 | 12 | 107 | 89 | 9 | 36 | 300 | Secretaría, Comedor, Cole nivel 3 |
| 3 | 3 | 4 | 16 | 20 | 16 | 159 | 129 | 14 | 215 | 1200 | (solo mejoras) |
| 4 | 3 | 5 | 20 | 36 | 16 | 216 | 175 | 20 | 340 | 1200 | Tienda-cooperativa |
| 5 | 4 | 6 | 26 | 46 | 30 | 271 | 220 | 24 | 874 | 2500 | Cole nivel 4, Torre del reloj |
| 6 | 4 | 7 | 30 | 59 | 36 | 327 | 269 | 30 | 797 | 2500 | Laboratorio |
| 7 | 4 | 7 | 33 | 69 | 42 | 384 | 318 | 35 | 1627 | 2500 | (solo mejoras) |
| 8 | 5 | 8 | 36 | 86 | 42 | 439 | 365 | 39 | 1200 | 2500 | Cole nivel 5, Biblioteca |

### 9.2 Perfiles: estado en la semana 8 y semana (mediana de 21 semillas) en que llegan a cada nivel

| Perfil | Nivel | Edificios | Niveles | Actividades | Aciertos | Estrellas (constancia+dominio) | Ideas | Min de obra adelantados | Semana de N3 / N4 / N5 / N6 |
|---|---|---|---|---|---|---|---|---|---|
| Medio (2 jornadas en clase) | 5 | 8 | 36 | 439 | 365 | 39 (30+9) | 303 | 140 | 2 / 4 / 8 / 11 |
| Con dificultades (lento, adaptado) | 4 | 7 | 32 | 294 | 232 | 33 (26+7) | 260 | 115 | 3 / 5 / 8 / 13 |
| Rápido | 5 | 8 | 40 | 646 | 590 | 45 (32+13) | 370 | 171 | 2 / 4 / 7 / 10 |
| Medio + casa (1 jornada y 2 entrenos) | 6 | 9 | 45 | 1188 | 1014 | 67 (47+20) | 497 | 210 | 2 / 3 / 5 / 7 |
| Medio + casa (solo 3 entrenos) | 5 | 8 | 36 | 1240 | 1036 | 48 (31+17) | 315 | 145 | 2 / 4 / 6 / 10 |
| No hace ninguna actividad | 1 | 2 | 4 | 0 | 0 | 0 (0+0) | 0 | 0 | nunca |
| Responde al azar (4 opciones) | 1 | 2 | 4 | 783 | 172 | 0 (0+0) | 11 | 1 | nunca |

Otras salidas del script: monedas del alumno medio = base 11 844 (39 %) + «clase en marcha» 9 447 (31 %) + adelantos 8 730 (29 %); obra hecha por el reloj 62 min y adelantada con ideas 140 min; sin actividades y sin puerta de estrellas, nivel 5 en la semana 13; proyección a 35 semanas del alumno medio: niveles 6, 7, 8 y 9 en las semanas 11, 16, 22 y 29, y **almacén lleno (9 999) casi todas las semanas desde la 13**.

### 9.3 Lectura

1. **El ritmo de estrenos es bueno las 8 primeras semanas** (edificio o nivel nuevo en 6 de 8) y las monedas siguen escasas: ninguna semana acaba con el almacén lleno.
2. **La equidad funciona, con matices:** el alumno lento hace un 33 % menos de actividades y consigue el 85-90 % de las estrellas; va una semana por detrás en los niveles 3 y 4, llega al 5 la misma semana de mediana (13 de 21 tiradas frente a 20 de 21) y se retrasa dos en el 6. El rápido solo se adelanta una semana.
3. **Jugar en casa sí adelanta** (2 semanas con solo entrenos; 3 con jornada extra). Lo primero es defendible (ha practicado el triple); lo segundo es decisión de Pablo.
4. **Sin trabajo válido no hay progreso**: ni el pasivo ni el que responde al azar salen del nivel 1.
5. **El contenido de un capítulo dura unas 12 semanas**: desde la 13 sobran monedas y solo frenan las estrellas (5-7 semanas por nivel). Hace falta el cambio de capítulo, o el triple de sumideros.
6. **Límites del modelo:** no simula pedidos, decoración real, alumnado ni meta de clase; el niño real no compra de forma óptima; los tiempos por actividad son supuestos. Sirve para detectar órdenes de magnitud y errores gruesos (detectó la inflación de la versión exponencial), no para fijar precios.

### 9.4 Script (Node, sin dependencias)

`node sim.js` imprime las tablas anteriores; `node sim.js dificultades 12` imprime un perfil y un número de semanas.

```js
// Simulación de la economía inicial (propuesta de investigación). Uso: node sim.js [perfil] [semanas]
// Todo el tiempo es «tiempo de juego» (segundos con el cole abierto). Ninguna cantidad pasa de 9 999.
'use strict';
const P = { // parámetros
  mejora: [0.8, 1.1, 1.4, 1.7], tMejora: [1, 1.5, 2, 2.5], tMaxObra: 1200, nivelMax: 5,
  ideaSeg: 30, ideasTope: 40, adelantoSeg: 45, adelantoMin: 5, boostSeg: 120, boostX: 3, recogidaSeg: 300,
  ronda: 5, rondasPlenas: 6, factorExtra: 0.25, estrellasJornada: 2, constancia: 2, decoracion: 0.10,
  repasoGuiadoSeg: 40, umbralDominio: [20, 50, 90],
};
// [id, nombre, dominio, nivel del cole, monedas, material, obra (s), producción/min por nivel, recurso]
const EDIFICIOS = [
  ['aula', 'Aula de cálculo', 'CAL', 1, 30, 0, 30, 2, 'M'], ['huerto', 'Huerto escolar', 'MUL', 1, 60, 0, 45, 2, 'T'],
  ['secretaria', 'Secretaría', 'NUM', 2, 150, 20, 90, 3, 'M'], ['comedor', 'Comedor', 'DIV', 2, 300, 40, 150, 2, 'T'],
  ['tienda', 'Tienda-cooperativa', 'DIN', 3, 600, 100, 240, 4, 'M'], ['reloj', 'Torre del reloj', 'TIE', 4, 1000, 180, 300, 3, 'T'],
  ['laboratorio', 'Laboratorio', 'MED', 4, 1500, 280, 420, 5, 'M'], ['biblioteca', 'Biblioteca', 'PRO', 5, 2200, 400, 540, 6, 'M'],
  ['cocina', 'Cocina del comedor', 'FRA', 6, 3000, 600, 600, 4, 'T'], ['plastica', 'Aula de plástica', 'GEO', 7, 3800, 800, 720, 7, 'M'],
  ['estacion', 'Estación meteorológica', 'DAT', 8, 4800, 1100, 840, 8, 'M'], ['robotica', 'Aula de música y robótica', 'ALG', 9, 5800, 1400, 900, 9, 'M'],
].map(([id, nombre, dom, cole, coste, mat, t, prod, rec]) => ({ id, nombre, dom, cole, coste, mat, t, prod, rec }));
const COLE = { // pasar del nivel L al L+1 (índice L-1); estrellas ≈ 2,2·L²
  coste: [100, 250, 500, 900, 1500, 2400, 3600, 5200, 7500], mat: [0, 50, 120, 220, 380, 600, 900, 1300, 1900],
  t: [90, 180, 360, 600, 900, 1200, 1500, 1800, 1800], estrellas: [2, 9, 20, 35, 55, 79, 108, 141, 178], max: 10 };
const ALMACEN = { topeM: [300, 600, 1200, 2500, 5000, 9999], topeT: [150, 300, 600, 1250, 2500, 5000],
  coste: [180, 360, 720, 1500, 3000], t: [45, 90, 180, 360, 600] };
const costeMejora = (e, n) => Math.round(e.coste * P.mejora[n - 1]);       // n = nivel actual (1..4)
const matMejora = (e, n) => Math.round(e.mat * P.mejora[n - 1]);
const tMejora = (e, n) => Math.min(P.tMaxObra, Math.round(e.t * P.tMejora[n - 1]));
const prodNivel = (e, n) => e.prod * (n >= P.nivelMax ? n + 1 : n);         // el nivel 5 cuenta como 6
const nivelTope = L => Math.min(P.nivelMax, L + 1);                         // el cole limita el nivel de los edificios

// tAct: s por actividad; p: prob. de acierto; ritmo: factor de ritmo personal (0,8-1,5); sesiones por semana
const PERFILES = {
  medio:        { nombre: 'Medio (2 jornadas en clase)',           tAct: 27, p: 0.85, ritmo: 1.0, clase: 2 },
  dificultades: { nombre: 'Con dificultades (lento, adaptado)',    tAct: 40, p: 0.80, ritmo: 1.5, clase: 2 },
  rapido:       { nombre: 'Rápido',                                tAct: 18, p: 0.92, ritmo: 0.8, clase: 2 },
  casa:         { nombre: 'Medio + casa (1 jornada y 2 entrenos)', tAct: 27, p: 0.85, ritmo: 1.0, clase: 2, casaJornadas: 1, casaEntrenos: 2 },
  casaEntreno:  { nombre: 'Medio + casa (solo 3 entrenos)',        tAct: 27, p: 0.85, ritmo: 1.0, clase: 2, casaEntrenos: 3 },
  sinmates:     { nombre: 'No hace ninguna actividad',             tAct: 0, p: 0, ritmo: 1.0, clase: 2, pasivo: true },
  azar:         { nombre: 'Responde al azar (4 opciones)',         tAct: 4, p: 0.25, ritmo: 0.8, clase: 2, tError: 6 },
};
function rng(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function simular(perfil, semanas, opts = {}) {
  const rand = rng(opts.seed || 12345);
  const s = { M: 50, T: 0, ideas: 0, estrellas: 0, estC: 0, estD: 0, L: 1, alm: 0, niv: {}, obras: [], boost: 0, acumC: 0,
    intentos: 0, aciertos: 0, porDom: {}, hitos: [], ing: { base: 0, boost: 0, adelanto: 0 }, obraReloj: 0, obraIdeas: 0, ideasGanadas: 0 };
  const prod = rec => EDIFICIOS.reduce((a, e) => a + (e.rec === rec ? prodNivel(e, s.niv[e.id] || 0) : 0), 0);
  const topeM = () => ALMACEN.topeM[s.alm], topeT = () => ALMACEN.topeT[s.alm];
  const enObra = id => s.obras.some(o => o.id === id);
  const puede = (m, t) => s.M >= m && s.T >= t;
  const encargar = (id, m, t, seg) => { s.M -= m; s.T -= t; s.obras.push({ id, rest: seg }); return true; };
  const puerta = () => opts.sinPuerta || s.L >= COLE.max || s.estrellas >= COLE.estrellas[s.L - 1];

  function trabajar(dt, sem) { // las obras avanzan con el reloj de juego y con las ideas
    for (const o of s.obras) {
      s.obraReloj += Math.min(dt, Math.max(0, o.rest)); o.rest -= dt;
      while (o.rest > 0 && s.ideas >= 1) { s.ideas--; s.obraIdeas += Math.min(P.ideaSeg, o.rest); o.rest -= P.ideaSeg; }
      if (o.rest > 0) continue;
      if (o.id === 'cole') { s.L++; s.hitos.push([sem, `Cole nivel ${s.L}`]); } else if (o.id === 'almacen') s.alm++;
      else { s.niv[o.id] = (s.niv[o.id] || 0) + 1; if (s.niv[o.id] === 1) s.hitos.push([sem, EDIFICIOS.find(e => e.id === o.id).nombre]); }
    }
    s.obras = s.obras.filter(o => o.rest > 0);
  }
  function avanzar(dt, sem) { // pasan dt segundos con el cole abierto
    const dtB = Math.min(dt, s.boost), f = (dtB * P.boostX + dt - dtB) / 60;
    s.ing.base += prod('M') * dt / 60; s.ing.boost += prod('M') * (f - dt / 60);
    s.M = Math.min(topeM(), s.M + prod('M') * f); s.T = Math.min(topeT(), s.T + prod('T') * f);
    s.boost = Math.max(0, s.boost - dt); trabajar(dt, sem);
  }
  function comprar() { // política sencilla: lo nuevo primero; después, la mejora con mejor retorno
    if (s.obras.length >= (s.L >= 3 ? 2 : 1)) return false;   // 2.º conserje (constructor) al llegar al nivel 3
    const L = s.L, i = L - 1;
    if (L < COLE.max && !enObra('cole') && puerta() && EDIFICIOS.every(e => e.cole > L || s.niv[e.id] > 0) && puede(COLE.coste[i], COLE.mat[i]))
      return encargar('cole', COLE.coste[i], COLE.mat[i], COLE.t[i]);
    const nuevos = EDIFICIOS.filter(e => e.cole <= L && !s.niv[e.id] && !enObra(e.id));
    for (const e of nuevos) if (puede(e.coste, e.mat)) return encargar(e.id, e.coste, e.mat, e.t);
    const metas = nuevos.map(e => [e.coste, e.mat]); if (L < COLE.max) metas.push([COLE.coste[i], COLE.mat[i]]);
    const noCabe = metas.some(([m, t]) => m > topeM() || t > topeT()) || s.M >= 0.95 * topeM();
    if (noCabe && s.alm < 5 && !enObra('almacen') && s.M >= ALMACEN.coste[s.alm]) return encargar('almacen', ALMACEN.coste[s.alm], 0, ALMACEN.t[s.alm]);
    const ahorro = metas.length ? Math.min(...metas.map(m => m[0])) : Infinity; let mejor = null;
    for (const e of EDIFICIOS) {
      const n = s.niv[e.id] || 0; if (!n || n >= nivelTope(L) || enObra(e.id)) continue;
      const c = costeMejora(e, n), m = matMejora(e, n); if (!puede(c, m) || (c > 0.5 * ahorro && puerta())) continue; // ahorra para lo nuevo
      const ret = c / ((prodNivel(e, n + 1) - prodNivel(e, n)) * (e.rec === 'T' ? 4 : 1));
      if (!mejor || ret < mejor.ret) mejor = { e, n, c, m, ret };
    }
    return mejor ? encargar(mejor.e.id, mejor.c, mejor.m, tMejora(mejor.e, mejor.n)) : false;
  }
  // 'jornada': cole abierto (producción, obras, compras). 'entreno': solo actividades; cuenta el avance de dominio.
  function sesion(dur, tipo, sem) {
    const jornada = tipo === 'jornada'; let t = 0, rondasHoy = 0, estHoy = 0;
    const gasto = dt => { if (jornada) avanzar(dt, sem); t += dt; };
    if (jornada) { // recogida al volver (5 min de producción y de obra, pase 1 día o 7), decorar y mirar
      const b = s.boost; s.boost = 0; avanzar(P.recogidaSeg, sem); s.boost = b;
      s.M *= 1 - P.decoracion; gasto(s.intentos === 0 ? 180 : 120);
    }
    while (t < dur) {
      if (jornada && comprar()) { gasto(15); continue; }
      const doms = EDIFICIOS.filter(e => s.niv[e.id] > 0).map(e => e.dom);
      if (perfil.pasivo || !doms.length) { gasto(10); continue; }
      const dom = doms[Math.floor(rand() * doms.length)]; let ok = 0, hechas = 0;
      for (let i = 0; i < P.ronda && t < dur; i++) {
        const acierta = rand() < perfil.p;
        gasto(perfil.tError ? perfil.tAct + (acierta ? 0 : perfil.tError) : perfil.tAct * (0.6 + 0.8 * rand()));
        s.intentos++; hechas++; if (acierta) { ok++; s.aciertos++; }
        if (jornada && comprar()) gasto(15);
      }
      if (hechas < P.ronda) break;                              // suena el timbre a mitad de ronda
      const fPrec = ok >= 4 ? 1 : ok === 3 ? 0.5 : 0;           // el pago depende de la precisión de la ronda
      if (!fPrec) { gasto(P.repasoGuiadoSeg); continue; }       // 0-2 aciertos: repaso guiado, sin recompensa
      rondasHoy++;
      if (jornada) {
        const f = fPrec * (rondasHoy <= P.rondasPlenas ? 1 : P.factorExtra) * perfil.ritmo;
        const adelanto = ok * f * Math.max(P.adelantoMin, prod('M') * P.adelantoSeg / 60);
        s.ing.adelanto += adelanto; s.M = Math.min(topeM(), s.M + adelanto);
        s.T = Math.min(topeT(), s.T + ok * f * prod('T') * P.adelantoSeg / 60);
        s.ideasGanadas += ok * f; s.ideas = Math.min(P.ideasTope, s.ideas + ok * f);
        if (ok >= 4) { s.boost = P.boostSeg; s.acumC += perfil.ritmo; }
        while (s.acumC >= P.constancia && estHoy < P.estrellasJornada) { s.acumC -= P.constancia; s.estrellas++; s.estC++; estHoy++; }
        if (estHoy >= P.estrellasJornada) s.acumC = Math.min(s.acumC, P.constancia - 0.01);
      }
      const antes = s.porDom[dom] || 0; s.porDom[dom] = antes + ok * fPrec * perfil.ritmo; // escalera personal del dominio
      for (const u of P.umbralDominio) if (antes < u && s.porDom[dom] >= u) { s.estrellas++; s.estD++; }
      if (jornada) trabajar(0, sem);
    }
  }
  const filas = [];
  for (let w = 1; w <= semanas; w++) {
    for (let k = 0; k < perfil.clase + (perfil.casaJornadas || 0); k++) sesion(900, 'jornada', w);
    for (let k = 0; k < (perfil.casaEntrenos || 0); k++) sesion(900, 'entreno', w);
    filas.push({ sem: w, cole: s.L, edificios: Object.keys(s.niv).length, niveles: Object.values(s.niv).reduce((a, b) => a + b, 0),
      prodM: prod('M'), prodT: prod('T'), intentos: s.intentos, aciertos: s.aciertos, estrellas: s.estrellas, estC: s.estC, estD: s.estD,
      M: Math.round(s.M), tope: topeM(), nuevo: s.hitos.filter(h => h[0] === w).map(h => h[1]).join(', ') || '(solo mejoras)' });
  }
  return { filas, s };
}
const tabla = (filas, cols) => { console.log('| ' + cols.map(c => c[1]).join(' | ') + ' |\n|' + cols.map(() => '---').join('|') + '|');
  for (const f of filas) console.log('| ' + cols.map(c => f[c[0]]).join(' | ') + ' |'); };

if (require.main === module) {
  const [, , cual, sem] = process.argv, semanas = Number(sem) || 8;
  console.log(`\n### ${PERFILES[cual || 'medio'].nombre}: ${semanas} semanas\n`);
  tabla(simular(PERFILES[cual || 'medio'], semanas).filas, [['sem', 'Semana'], ['cole', 'Nivel del cole'], ['edificios', 'Edificios'], ['niveles', 'Niveles (suma)'],
    ['prodM', 'Monedas/min'], ['prodT', 'Material/min'], ['intentos', 'Actividades (acum.)'], ['aciertos', 'Aciertos (acum.)'], ['estrellas', 'Estrellas'],
    ['M', 'Monedas al acabar'], ['tope', 'Tope almacén'], ['nuevo', 'Qué desbloquea']]);
  if (cual) process.exit(0);
  console.log(`\n### Perfiles: estado en la semana ${semanas} y semana (mediana de 21 semillas) en que llegan a cada nivel\n`);
  const med = a => { a.sort((x, y) => x - y); return a[10] > 40 ? 'nunca' : a[10]; };
  tabla(Object.values(PERFILES).map(p => {
    const { filas, s } = simular(p, semanas), u = filas[semanas - 1], n = [3, 4, 5, 6].map(() => []);
    for (let sd = 1; sd <= 21; sd++) { const f = simular(p, 40, { seed: sd * 7919 }).filas; n.forEach((a, i) => a.push((f.find(x => x.cole >= i + 3) || { sem: 99 }).sem)); }
    return { p: p.nombre, cole: u.cole, ed: u.edificios, niv: u.niveles, act: u.intentos, ok: u.aciertos, est: `${u.estrellas} (${u.estC}+${u.estD})`,
      ideas: Math.round(s.ideasGanadas), min: Math.round(s.obraIdeas / 60), sem: n.map(med).join(' / ') };
  }), [['p', 'Perfil'], ['cole', 'Nivel'], ['ed', 'Edificios'], ['niv', 'Niveles'], ['act', 'Actividades'], ['ok', 'Aciertos'], ['est', 'Estrellas (constancia+dominio)'],
    ['ideas', 'Ideas'], ['min', 'Min de obra adelantados'], ['sem', 'Semana de N3 / N4 / N5 / N6']]);
  const m = simular(PERFILES.medio, semanas).s, tot = m.ing.base + m.ing.boost + m.ing.adelanto, pc = x => `${Math.round(x)} (${Math.round(100 * x / tot)} %)`;
  console.log(`\nMonedas del alumno medio: base ${pc(m.ing.base)}, «clase en marcha» ${pc(m.ing.boost)}, adelantos ${pc(m.ing.adelanto)}.`);
  console.log(`Obra hecha por el reloj: ${Math.round(m.obraReloj / 60)} min; adelantada con ideas: ${Math.round(m.obraIdeas / 60)} min.`);
  const sp = simular(PERFILES.sinmates, 40, { sinPuerta: true }).filas, h = k => (sp.find(f => f.cole >= k) || { sem: '>40' }).sem;
  console.log(`Sin actividades y sin puerta de estrellas: nivel 3 en la semana ${h(3)}, 4 en la ${h(4)}, 5 en la ${h(5)}, 6 en la ${h(6)}.`);
  const f35 = simular(PERFILES.medio, 35).filas;
  console.log(`Proyección a 35 semanas (medio): nivel del cole por semana ${f35.map(f => f.cole).join(' ')}; almacén lleno (9 999) en las semanas ${f35.filter(f => f.M >= 9990).map(f => f.sem).join(', ')}.`);
}
module.exports = { simular, PERFILES, EDIFICIOS, COLE, ALMACEN, P };
```

---

## Implicaciones para el juego

1. **Economía acotada y casi lineal, no exponencial.** Ningún número por encima de 9 999; 5 niveles por edificio; precios redondos. Cada precio es un número que el alumno debe leer, comparar y restar.
2. **Capítulos trimestrales como prestigio suave.** Unas 12 semanas de contenido por capítulo (12 edificios × 5 niveles + 9 niveles del cole); al cambiar, zona nueva con precios pequeños, conservando estrellas, colección, decoración y el cole anterior.
3. **Reloj de juego dentro de jornadas, no reloj real.** Obras de 30 s a 30 min de juego; recogida fija de 5 min al abrir; nada depende de cuántos días han pasado. Evitar cualquier temporizador en horas o días.
4. **El maestro fija las jornadas por semana, su duración y qué dominios están abiertos.** Fuera de jornada: Entrenamiento, decorar y visitar. Hasta 2 jornadas guardadas para quien falta.
5. **Bucle «doy clase → el cole trabaja»:** rondas de 5 actividades que el alumno inicia tocando un edificio; nunca preguntas emergentes que bloqueen una acción.
6. **Tres pagos por ronda:** ideas (30 s de obra por acierto), adelanto (45 s de producción por acierto) y «clase en marcha» (×3 durante 2 min de juego). Objetivo: que las matemáticas aporten ≈ 60 % de las monedas y ≈ 70 % de la obra.
7. **Estrellas como puerta de nivel**, con dos fuentes: constancia (trabajo válido, tope de 2 por jornada) y dominio (avance propio). Sin estrellas no se pasa de nivel; sin matemáticas no hay estrellas.
8. **Pagar el minuto de trabajo válido, no el ítem ni la dificultad:** dificultad adaptada al 85 %, factor de ritmo personal 0,8-1,5 y tope por jornada.
9. **Pago ligado a la precisión de la ronda** (4-5 todo, 3 mitad, 0-2 nada + repaso guiado), respuesta escrita en al menos la mitad de las actividades y botones con retardo mínimo: responder al azar debe rendir menos del 10 % que trabajar.
10. **El motor elige la destreza; el alumno, el edificio.** Rendimientos decrecientes en lo dominado y pago doble en lo que «toca repasar».
11. **Ideas con tope de 40 y gasto manual:** el alumno decide qué obra acelerar y calcula cuántas necesita (proporcionalidad real: «6 min = 12 ideas»).
12. **Constructores por hitos, nunca comprados:** 1 conserje al empezar y el 2.º en el nivel 3 del cole.
13. **Almacén con tope como sumidero y como lección de valor posicional** (300 → 9 999); la decoración es el sumidero de las monedas sobrantes y no da ventaja.
14. **Nada se pierde, nada caduca, nada se degrada.** Fallar no resta; faltar no castiga; no hay rachas que se rompen ni ofertas con cuenta atrás.
15. **Sin azar opaco:** nada de sobres, ruletas ni repetidos; sorpresas anunciadas, sin duplicados o con elección entre 2-3.
16. **Sin clasificación individual.** Meta de clase (las estrellas de todos llenan una obra común), marca personal y visitas con pegatinas de lista cerrada.
17. **Final de jornada natural:** timbre a los 15-20 min, resumen de lo aprendido, guardado automático, botón de salir visible y ningún mensaje que invite a «una más». Pausa siempre disponible sin perder nada.
18. **Recompensa informativa antes que transaccional:** los textos nombran lo aprendido y el esfuerzo («ya repartes entre dos cifras», «lo has intentado tres veces»), nunca la capacidad ni el premio prometido.
19. **Algo nuevo cada 1-2 semanas** (edificio, habitante, escena, evento del calendario escolar) para aguantar la caída de novedad de las semanas 4-6.
20. **Tres aspectos visibles por edificio** (niveles 1, 3 y 5): 36 imágenes por capítulo es un encargo asumible para el generador de imágenes.
21. **Panel del maestro con dominio y trabajo válido**, no con monedas; avisos de «responde muy deprisa» como ayuda, no como sanción.
22. **Instrumentar desde el primer prototipo** segundos por actividad, acierto por destreza, rondas por jornada y compras por jornada: son los cuatro supuestos de los que depende todo el equilibrio.
23. **Mantener el simulador junto al juego** y pasarlo cada vez que se toque un precio: si aparecen semanas con el almacén lleno antes de la 10, hay inflación.
24. **Qué evitar copiar del género:** moneda de pago, eventos que caducan, producción que se marchita, energía que se recarga con el reloj real, muros de constructor, pases de temporada y notificaciones.

## Dudas abiertas para Pablo

1. **Jornadas por semana y duración.** ¿Cuántas sesiones reales prevés (1, 2, 3) y de cuántos minutos? Todos los números están hechos para 2 × 15 min.
2. **Juego en casa.** ¿Solo Entrenamiento y decorar (más equitativo), o también una jornada extra semanal para todos (más motivador, hasta 3 semanas de ventaja para quien la usa)?
3. **Sin matemáticas, ¿lento o imposible?** La propuesta es «lento dentro del nivel, imposible entre niveles». ¿Te encaja, o prefieres que sin resolver no se pueda ni construir?
4. **Tope 9 999.** ¿Lo respetamos también en 4.º (segundo curso del ciclo), o permites 5-6 cifras como ampliación?
5. **Orden de los dominios.** ¿Lo fija el juego (como en la tabla) o lo eliges tú al abrir cada edificio según tu programación?
6. **Comparación entre compañeros.** ¿Te vale «ninguna clasificación, sí meta de clase y visitas», o quieres alguna competición (por ejemplo, la clase contra su semana anterior)?
7. **Rondas cronometradas.** ¿Las quieres como opción voluntaria de «supera tu marca» o fuera del juego?
8. **Control de jornadas.** ¿Basta con el contador por fecha del dispositivo (se puede trampear un poco) o prefieres un «código del día» que tú das en clase?

## Fuentes

- Pecorella, A. «The Math of Idle Games», partes I, II y III (Kongregate, republicado en Game Developer): https://www.gamedeveloper.com/design/the-math-of-idle-games-part-i · https://www.gamedeveloper.com/game-platforms/the-math-of-idle-games-part-ii · https://www.gamedeveloper.com/design/the-math-of-idle-games-part-iii
- Cookie Clicker, fórmula de costes (×1,15): https://cookieclicker.wiki.gg/wiki/Buildings
- Brown, M. (GMTK), «How Video Game Economies are Designed»: https://gmtk.substack.com/p/how-video-game-economies-are-designed
- Adams, E. y Dormans, J., *Game Mechanics: Advanced Game Design* (2012) y Schell, J., *The Art of Game Design* (libros no consultados directamente; solo reseñas); nodos de Machinations: https://machinations.io/docs/nodes/
- AEPD (2024), «Patrones adictivos en el tratamiento de datos personales»: https://www.aepd.es/guias/patrones-adictivos-en-tratamiento-de-datos-personales.pdf · nota de prensa: https://www.aepd.es/prensa-y-comunicacion/notas-de-prensa/la-agencia-presenta-informe-sobre-influencia-patrones-adictivos-en-internet
- ICO, Age appropriate design code (Children's Code): https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/code-standards/ · norma 5: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/5-detrimental-use-of-data/ · norma 13: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/13-nudge-techniques/
- Comisión Europea (14-7-2025), directrices de protección de menores (art. 28 DSA): https://digital-strategy.ec.europa.eu/en/library/commission-publishes-guidelines-protection-minors
- Proyecto de Ley Orgánica de protección de las personas menores de edad en los entornos digitales (Congreso, expediente 121/000052): https://www.congreso.es/public_oficiales/L15/CONG/BOCG/A/BOCG-15-A-52-1.PDF
- UNICEF, RITEC Design Toolbox y baraja de tarjetas: https://www.unicef.org/childrightsandbusiness/workstreams/responsible-technology/online-gaming/ritec-design-toolbox · https://www.unicef.org/childrightsandbusiness/media/1151/file/RDT-cardsdesktop-small.pdf
- Zagal, Björk y Lewis (2013), «Dark Patterns in the Design of Games» (vía Deterding y otros, DiGRA 2020): https://eprints.whiterose.ac.uk/156460/1/DiGRA_2020_paper_189.pdf
- Deci, Koestner y Ryan (1999), meta-análisis, y su versión de 2001 para educación (de donde se han leído las cifras): https://pubmed.ncbi.nlm.nih.gov/10589297/ · https://www.selfdeterminationtheory.org/SDT/documents/2001_DeciKoestnerRyan.pdf
- Lepper, Greene y Nisbett (1973): https://bingschool.stanford.edu/news/mark-lepper-intrinsic-motivation-extrinsic-motivation-and-process-learning · Mueller y Dweck (1998): https://www.columbia.edu/cu/psychology/courses/3615/Readings/Mueller_Dweck.pdf
- O'Rourke, Haimovitz, Ballweber, Dweck y Popović (2014), «Brain Points»: https://grail.cs.washington.edu/wp-content/uploads/2015/08/orourke2014bpa.pdf
- Hermes, Huschens, Rothlauf y Schunk (2019), «Motivating Low-Achievers»: https://download.uni-mainz.de/RePEc/pdf/Discussion_Paper_1908.pdf
- Hanus y Fox (2015), *Computers & Education* 80: https://doi.org/10.1016/j.compedu.2014.08.019
- Ninaus, de Freitas y Kiili (2020), clasificaciones por equipos: https://trepo.tuni.fi/handle/10024/130150
- Clasificación y ansiedad matemática en Primaria (2024, *Int. Journal of Serious Games*): https://journal.seriousgamessociety.org/index.php/IJSG/article/view/794
- Sailer y Homner (2020), meta-análisis de gamificación: https://link.springer.com/article/10.1007/s10648-019-09498-w
- Rodrigues y otros (2022), efecto novedad: https://link.springer.com/article/10.1186/s41239-021-00314-6
- Habgood y Ainsworth (2011), integración intrínseca: https://shura.shu.ac.uk/3556
- Baker y otros, «gaming the system»: https://www.cs.cmu.edu/~rsbaker/gaming.html · https://learninganalytics.upenn.edu/ryanbaker/PSCS-gaming-v6.pdf
- Animal Crossing y el cambio de reloj: https://www.nookipedia.com/wiki/Time_travel
- Documentos hermanos de este repositorio: `docs/investigacion/gestion-referentes-movil-y-escuela.md`, `gestion-referentes-jugados.md`, `mates-ciencia-del-aprendizaje.md`, `mates-juegos-educativos-referentes.md`, `curriculo-matematicas-segundo-ciclo-andalucia.md`.
