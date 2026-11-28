# Referentes de construcción y gestión (móvil/PC) y simuladores de escuela

**Resumen (conclusión):** Todos los city builders con temporizadores comparten la misma plantilla de seis piezas: moneda blanda, moneda dura que salta esperas, almacén con tope, pocos "constructores" simultáneos, un edificio llave que abre el siguiente escalón y un tablón de pedidos que da sentido a producir. Esa plantilla es sólida y se puede copiar casi entera; lo que hay que quitar es lo que la hace rentable para la empresa (pagar por saltar, castigar la ausencia, eventos que caducan, cajas de azar, obligación social).
El precedente directo de nuestra idea existe: desde 2025 Township entrega su moneda premium por superar niveles de un minijuego (match-3). Cambiar ese minijuego por matemáticas es viable, con una condición: que las mates premien el esfuerzo y no solo la velocidad, para que no se conviertan en un peaje ni dejen atrás a quien más las necesita.
De los simuladores de escuela hay que copiar el catálogo de salas, el curso escolar como unidad de progreso, los clubes, los eventos y las mascotas; y descartar la microgestión de necesidades fisiológicas, la disciplina/contrabando y los horarios manuales, que hasta los adultos acaban encontrando monótonos.
Para niños de 8-10 años los ganchos comprobados son: ver crecer algo propio, coleccionar, desbloquear sorpresas, personalizar y no poder "perder" (Animal Crossing, Townscaper, Dorfromantik, Pokémon).

---

## 0. Método y fiabilidad

| Qué | Cómo | Fiabilidad |
|---|---|---|
| Datos de mecánicas (costes, tiempos, topes) | Texto de las wikis de cada juego leído por su API (Fandom), noviembre de 2026 | Alta para lo citado; las wikis reflejan la versión actual del juego, que cambia |
| Análisis de diseño | Deconstructor of Fun (Clash of Clans, Hay Day, SimCity BuildIt), PocketGamer.biz, entrevista a los autores de Dorfromantik | Alta (fuente primaria de diseñadores de F2P) |
| Reseñas | GamesRadar, Siliconera, Pocket Gamer, Common Sense Media; el resto solo por el resumen del buscador | Media; lo que viene solo del buscador va marcado |
| Dark patterns | Artículo original de Zagal, Björk y Lewis (2013, PDF leído) y darkpattern.games | Alta |
| Bienestar infantil | Marco RITEC-8 de UNICEF y LEGO (PDF leídos), código del ICO británico (norma 13) | Alta |
| Prueba directa | Solo **Townscaper** (demo web oficial abierta con navegador automatizado, captura hecha) | El resto **no se ha jugado en esta investigación**: son de pago o de móvil. Antes de diseñar conviene que alguien juegue de verdad al menos Hay Day o Township, Pocket Academy y Two Point Campus |

No se pudieron leer las reseñas de usuarios de Steam (la API redirige) ni varias reseñas de prensa (403).

---

## 1. La plantilla común del city builder con temporizadores

El bucle es siempre el mismo: **producir → recoger → gastar en construir o mejorar (con espera) → desbloquear algo nuevo → producir más**. Deconstructor of Fun lo describe en Clash of Clans como tres partes (recoger recursos, construir/entrenar, combatir) y en SimCity BuildIt como una copia casi uno a uno del de Hay Day (fábricas = cultivos, comercios = máquinas, viviendas = tablón de pedidos).

| Pieza | Para qué sirve en el diseño | Ejemplo con datos |
|---|---|---|
| Moneda blanda | Se gana jugando; paga casi todo | Hay Day empieza con 350 monedas; SimCity BuildIt con 25.000 simoleones |
| Moneda dura (premium) | Salta esperas, compra huecos y exclusivas; se vende por dinero | Hay Day: 30 diamantes iniciales; Clash of Clans: 250 gemas; SimCity BuildIt: 50 SimCash |
| Productores con tope | Generan solos y se paran al llenarse: "recoger al entrar es gratificante" y obliga a volver | El ayuntamiento de SimCity BuildIt deja de acumular a las 24 h |
| Almacén con tope | Impide acaparar y mantiene al jugador en el bucle; ampliarlo es un objetivo constante | Granero de Hay Day: 50 huecos, +25 por mejora hasta 1.000, tope 25.000 |
| Constructores limitados | Es el verdadero freno del progreso: cuántas obras a la vez | Clash of Clans: 2 gratis; 3.º, 4.º y 5.º cuestan 500, 1.000 y 2.000 gemas |
| Edificio llave | Limita el nivel máximo de todo lo demás y marca "épocas" | Ayuntamiento de Clash of Clans: de 13 a 97 edificios disponibles entre el nivel 1 y el 19 |
| Tablón de pedidos | Convierte lo producido en monedas y experiencia; da objetivos cortos sin tutorial | Camión de Hay Day: de 1 a 9 pedidos simultáneos |
| Curva de tiempos | Rápido al principio, muy lento después: "fast in the beginning and extremely slow on later levels" | Ayuntamiento de Clash of Clans: 10 s, 30 min, 3 h, 6 h, 12 h, 18 h, 1 d, 2 d... hasta 13 días |

Tres ideas de diseño que conviene retener:

- **Economía cruzada.** En Clash of Clans la mina de oro se mejora con elixir y el recolector de elixir con oro: obliga a subirlo todo a la vez y evita que el jugador se especialice en una sola cosa.
- **Requisito de "todo colocado".** Para subir el Ayuntamiento hay que haber colocado todos los edificios disponibles. Excepción explícita: las chozas de constructor, porque cuestan gemas y "exigirlas frenaría injustamente a quien no compra".
- **Primera sesión muy cuidada.** La primera sesión de Clash of Clans dura unos 5 minutos y ya recorre el bucle completo. Supercell considera el primer contacto "la parte más importante de un juego". Hay Day no tiene tutorial forzado ni misiones: las cadenas de producción son lógicas (gallina → huevo → bizcocho) y el juego se enseña solo.

---

## 2. City builders con temporizadores para público amplio

### 2.1 Bucle, recursos, tiempos y edificio llave

| Juego | Bucle principal | Recursos | Tiempos y aceleradores | Edificio llave |
|---|---|---|---|---|
| **Clash of Clans** (Supercell, 2012) | Recoger oro/elixir → mejorar aldea y ejército → atacar a otros | 3 blandas (oro, elixir, elixir oscuro) + gemas (dura) | Mejoras de segundos a 13 días; gemas terminan cualquier obra al instante; pociones y pase de temporada | Ayuntamiento (19 niveles): fija nivel máximo y número de edificios |
| **Hay Day** (Supercell, 2012) | Sembrar → cosechar → transformar en máquinas → servir pedidos | Monedas + diamantes + 4 secundarias (vales, tarjetas regalo, fichas, piezas de puzle) | Cultivos de minutos a más de 24 h; diamantes aceleran y compran huecos de máquina | No hay edificio: la llave es el **nivel de experiencia** (cada nivel abre cultivos y máquinas) |
| **Township** (Playrix, 2012) | Granja + fábricas → pedidos → construir ciudad | Monedas + T-cash (dura) + XP + materiales de obra | Casas y edificios con espera; además piden materiales que traen los trenes | Nivel de ciudad + **tope de población** (lo suben los edificios comunitarios) |
| **SimCity BuildIt** (EA, 2014) | Fábricas → comercios → las viviendas consumen bienes para subir de densidad | Simoleones + SimCash + llaves doradas y de platino + 3 monedas más de modos tardíos | Tres escalones: menos de 3 min, 10-30 min, más de 2 h; 2 huecos de cola, cada hueco extra 8 SimCash | Nivel de alcalde (XP) y población: los desastres se abren a 90.000 habitantes, el aeropuerto a 120.000 |
| **The Simpsons: Tapped Out** (EA, 2012-2025) | Mandar personajes a tareas → cobrar dinero y XP → comprar edificios que traen personajes | Dinero + donuts (dura) + XP | Tareas de 60 min, 2 h, 3 h y más (vistas en la ficha de Homer; las largas no verificadas); donuts las terminan | Nivel de jugador; cada edificio desbloquea su personaje |
| **Tiny Tower** (NimbleBit, 2011) | Construir piso → alojar vecinos → darles empleo → reponer género → construir otro piso | Monedas + Bux (dura) + tickets dorados (prestigio) | Construir y reponer tardan; Bux lo terminan; los VIP recortan obras | No hay: cada piso nuevo cuesta más |
| **Pocket City** (Codebrew, 2018) | Zonificar → equilibrar demanda → cumplir misiones → subir nivel | Dinero + XP. **Sin moneda premium** | **Sin temporizadores ni compras**; juego de pago | Nivel de ciudad: 2 parque, 7 bomberos, 9 policía, 11 hospital, 31 escuela, 35 universidad |
| **Animal Crossing: Pocket Camp** (Nintendo, 2017-2024) | Recoger → cumplir peticiones de animales → fabricar muebles → invitarlos al camping | Bayas + Leaf Tickets (dura) + materiales de fabricación | Encargos de fabricación con espera; los Leaf Tickets aceleran y suplen materiales | Nivel de jugador, que sube con la amistad de cada animal |
| **Forge of Empires** (InnoGames, 2012) | Producir → investigar el árbol → cambiar de era → ampliar ciudad | Monedas, suministros, bienes, medallas, diamantes (dura) y **puntos Forge** | 1 punto Forge por hora, el contador se para al tener 10; se compran con monedas (200, +50 cada vez) o 50 diamantes | Árbol tecnológico: la era nueva cambia el aspecto del Ayuntamiento |

### 2.2 Habitantes, pedidos, eventos, decoración y gancho

| Juego | Habitantes o personal | Misiones y pedidos | Eventos | Decoración | Qué engancha |
|---|---|---|---|---|---|
| Clash of Clans | Constructores (recurso escaso), tropas, héroes | Logros (dan gemas), retos de temporada | Juegos de clan, eventos de medallas, pase de oro | Decoraciones sin constructor; estatuas solo con gemas | Progreso visible ("de aldea enclenque a ÉPICA"), clan, competir |
| Hay Day | Animales; vecinos invisibles que piden | Camión (nivel 3), barco (nivel 17), tienda de carretera (nivel 7) | Derby semanal entre vecindarios (nivel 18, 6 días, hasta 15 equipos) | Catálogo amplio; algunas solo con diamantes | Cadenas lógicas, animales, vender a otros |
| Township | Población con tope; animales del zoo | Helicóptero (descartar pedido = 30 min o 4 T-cash), trenes (nivel 5), aviones | Regata cooperativa, eventos y pase | Decoraciones y aspectos; edificios animados | Ver la ciudad animada; mezcla granja + ciudad |
| SimCity BuildIt | Sims que se marchan si faltan servicios (luz, agua, basura, bomberos, policía, salud) | Barco de carga, ofertas de sims, burbujas de pensamiento | Concurso de alcaldes, guerras de clubes | Parques y monumentos (con llaves) | Rascacielos que crecen; estética SimCity |
| Tapped Out | Personajes coleccionables: 831 en 12 años | Casi 1.500 líneas de misión con guion y humor | Temáticos de tiempo limitado, 308 actualizaciones | Cada jugador ordena su Springfield (no verificado en fuente leída) | Coleccionar personajes conocidos, humor, historia |
| Tiny Tower | "Bitizens": hasta 5 por piso, 5 habilidades de 0 a 9 y un **trabajo soñado** | Llevar vecinos en ascensor (propina), VIP aleatorios | Rifa cada hora | Disfraces, nombres de piso (16 caracteres), ascensor y vestíbulo | Vecinitos con nombre, ver la torre crecer, asignar empleos |
| Pocket City | Ciudadanos anónimos; personajes guía | Misiones con diálogo ("Construye 8 zonas residenciales" → 1.000 XP) | Sucesos aleatorios (no verificado) | Parques y ocio suben felicidad | Jugar sin esperas ni tienda |
| Pocket Camp | Animales con nivel de amistad | Peticiones de animales; metas de Canela | Jardinería y torneos de pesca; tiendas que rotan cada 6 h | Es el corazón del juego | Animales adorables, decorar, coleccionar muebles |
| Forge of Empires | Población (casas) y felicidad (decoración y cultura) | Misiones encadenadas y desafíos diarios | Estacionales (no verificado) | Los edificios que dan felicidad importan: por encima de 1,4 de ratio la producción es del 120 %; por debajo de la demanda, −50 % | Avanzar de era y ver cambiar la ciudad |

### 2.3 Datos concretos por juego

**Clash of Clans**
- Constructores: 2 tras el tutorial; el 3.º cuesta 500 gemas, el 4.º 1.000 y el 5.º 2.000 (3.500 en total, se empieza con 250). Hay un 6.º que se gana jugando otra zona del juego.
- Se pueden conseguir gratis, pero despacio: 19.142 gemas en logros; despejar obstáculos da hasta 6 gemas; la caja de gemas (25) aparece cada 1-2 semanas. Sin logros harían falta 542 días.
- PocketGamer.biz: el tercer constructor es "la métrica más importante" de monetización; el jugador ve cómo "se le llenan las reservas" mientras espera y ahí llega el primer muro de pago (unos 5 dólares).
- Coste del Ayuntamiento: de 1.000 de oro (nivel 2) a 27.000.000 (nivel 19).
- En marzo de 2025 Supercell **eliminó el tiempo de entrenamiento de tropas** tras 13 años: "hoy resulta anticuado esperar más de 15 minutos entre ataques". El líder del género está quitando esperas del bucle activo y dejándolas solo en la construcción.
- Common Sense Media: 13+; preocupan el pagar para ganar, el chat de clanes y lo adictivo.

**Hay Day**
- Tablón del camión: descartar un pedido penaliza con 6-30 minutos de espera según nivel. Los pedidos vienen de 10 lugares del pueblo, entre ellos "School" y "Kindergarten".
- Tienda de carretera: cajas de hasta 10 unidades, precio máximo 3,6 veces el valor base. Barco: reparar el muelle cuesta 7.000 monedas y 2 minutos (o 10 diamantes); desde agosto de 2026 se elige destino fácil, medio o difícil viendo antes la recompensa.
- Diamantes gratis: logros (477 en total), peces nuevos (430), mina (máximo 10 al día), subir de nivel (desde el 37). Venta: de 50 por 2,29 a 4.000 por 109,99.
- Supercell: "vendemos comodidad sin obligar nunca a pagar ni a ser viral para progresar"; anuncios solo voluntarios. DAU/MAU del 55 % en 2013.
- A partir del nivel 126 ya no se desbloquea nada nuevo (solo diamantes y campos), aunque la wiki documenta al menos 300 niveles: cinta infinita.
- Common Sense Media: 13+; "las cosas ocurren demasiado despacio", plantas de más de 24 h, un edificio que tras ahorrar 39.000 monedas aún tarda 3 días; chat sin moderar desde el nivel 29.

**Township**
- Población inicial 60; máximo 97.865 con 277 casas de 41 tipos. Cadena: edificio comunitario sube el tope → se pueden construir casas → la población desbloquea campos y más pedidos.
- Los edificios comunitarios, pasado su tiempo, **además** exigen materiales de obra que llegan por tren (azar): doble puerta.
- **Precedente clave:** tras el cambio de economía de 2025 el T-cash se gana superando niveles de match-3: 10 en nivel normal, 100 en difícil, 150 en superdifícil, más extras por movimientos sobrantes. Es decir, minijuego = moneda premium.
- Criticado por anuncios que muestran un juego que no es. Common Sense Media: 4+ en lo editorial y valor educativo "alto" (planificar, tareas en varios pasos, sumas y restas con dinero), pero los padres hablan de monetización agresiva.

**SimCity BuildIt**
- Los servicios son "sistemas de empuje": si falta capacidad, los residentes se van y hay que gastar. No hay barra de impuestos: se recauda según la felicidad.
- Deconstructor of Fun: bucle y corto plazo excelentes, pero objetivos a medio plazo "poco inspirados", aspiración a largo plazo ("maximizar población") débil y recolocar edificios se vuelve tedioso. Propone colecciones e hitos tipo "de pueblo a megalópolis".

**The Simpsons: Tapped Out**
- Cerró a finales de enero de 2025 (24 o 25 según la fuente) y quedó injugable al apagar servidores: todo lo construido se perdió (resumen del buscador).
- Testimonio de abandono (GameGrin): intentaba "no perderse ningún evento", los personajes perdidos ya no se podían conseguir, "sentí que el juego me había dejado atrás", acabó "entrando, tocando y saliendo" con "vergüenza" y sensación de estar "atrapada y agotada".

**Tiny Tower**
- Piso comercial: 3 empleados y 3 productos (de 1, 2 y 3 monedas). Cada punto de habilidad del empleado descuenta un 1 % (máximo 27 %). Empleado en su trabajo soñado: doble de género y 5 Bux la primera vez.
- Ventas a ritmo fijo (12 monedas por minuto y producto); reponer cuesta tiempo.
- **Reconstruir (prestigio):** se derriba la torre y se recibe 1 ticket dorado por cada 50 pisos; el ticket da reposición gratis e instantánea a un piso para siempre.
- El ascensor es un minijuego activo que da monedas mientras se espera. 1 millón de descargas en 4 días (resumen del buscador).

**Pocket City**
- De pago (4,99 dólares al salir), sin compras ni temporizadores: "nada que se interponga en la diversión". Premio Gold de Pocket Gamer. Críticas: poca variedad de misiones y de formas de construir. (Reseñas: resumen del buscador; niveles y misiones: wiki leída.)
- Demuestra que **niveles + misiones bastan** para marcar el ritmo sin esperas.

**Animal Crossing: Pocket Camp**
- Cada nivel de jugador da muebles o animales nuevos, 1.000 bayas y 10 Leaf Tickets.
- En 2018 añadió galletas de la fortuna (cajas de azar); en agosto de 2019 se retiró de Bélgica por la regulación de loot boxes.
- El servicio en línea terminó el 28 de noviembre de 2024 y el 2 de diciembre salió **Pocket Camp Complete**, de pago (9,99 dólares de lanzamiento, luego 19,99), sin compras: los Leaf Tickets pasan a ser Leaf Tokens que se ganan jugando y todo es barato. La propia Nintendo convirtió un F2P en juego cerrado.

**Forge of Empires**
- Todos los edificios deben conectarse por carretera al Ayuntamiento, único que no se puede vender.
- El punto Forge por hora con tope 10 es "energía" clásica: marca cuánto se avanza al día y empuja a entrar a menudo para no desperdiciarla.

---

## 3. Simuladores de escuela

### 3.1 Comparativa general

| | Two Point Campus | Let's School | Academia: School Simulator | Pocket Academy | School Tycoon |
|---|---|---|---|---|---|
| Estudio y año | Two Point / SEGA, 2022 | Pathea, 2023 | Squeaky Wheel, 2017 (acceso anticipado) | Kairosoft, 2011 | Cat Daddy, 2004 |
| Plataforma | PC y consolas | PC y consolas | PC | Móvil, Switch, PC | PC |
| Etapa | Universidad disparatada | Instituto | Instituto | Instituto | Colegio |
| Qué construyes | Salas dentro de edificios, sala a sala, objeto a objeto | Edificios de varias plantas, salas y mobiliario | Muros, zonas y objetos al estilo Prison Architect | Piezas en cuadrícula pequeña | Más de 50 edificios y caminos |
| Unidad de tiempo | Año académico, que empieza con vacaciones de verano para construir | Semana con examen final; 4 clases al día, 20 por periodo | Día y curso | Partida de 11 años; 2 eventos al año | Escenarios con objetivos |
| Progreso | 1-3 estrellas por campus abren el siguiente; "Kudosh" desbloquea objetos; puntos de curso al subir nivel de campus | Puntuación → nivel de escuela con reto; árbol de investigación; "reformas" que abren fases | Subvenciones (objetivos) y árbol de investigación ligado al despacho del director | Rango de escuela: Nueva → Prometedora → En desarrollo → Importante → Prestigiosa → Legendaria | 24 escenarios en 3 dificultades + modo libre |
| Tono | Humor absurdo (caballería, magia, cocina gigante) | Simpático, estilo bloques | Sátira de instituto | Pixel art tierno | Colorido, pensado para jóvenes |
| Valoración | 80 en PC Gamer; GamesRadar: "fantástico pero con frustraciones" | Steam: 94 % positivas de 1.913 en inglés; Siliconera 6/10 | Steam "muy positivas" y una reseña que lo llama "divertido pero cansino" (ambos datos, resumen del buscador) | Pocket Gamer 4/5 | Mixta; IA floja (resumen del buscador) |

### 3.2 Qué salas y edificios tienen

| Función | Two Point Campus | Let's School | Academia | Pocket Academy |
|---|---|---|---|---|
| Aulas | Aula magna (21.300), salas por carrera: laboratorio, informática, realidad virtual, cocinas, hechizos, pociones | Aula, laboratorio de biología, sala de proyección, sala de informática | Aula (pizarra + 10 sillas + mesa de profesor), sala de audiovisuales, informática | Aulas por curso (1.º, 2.º, 3.º), laboratorio, informática, audiovisuales |
| Saber y estudio | Biblioteca (11.900), tutoría privada, laboratorio de investigación | Biblioteca y "maravillas" (observatorio, estadio) | — | Biblioteca, planetario |
| Arte y música | Estudio de grabación | Cursos de arte | Aula de arte (5 caballetes), música | Música, arte, hogar |
| Deporte | Gimnasio, campos (Cheeseball, justas) | Pistas deportivas | Cancha de baloncesto | Pista, tenis, baloncesto, béisbol, fútbol, gimnasio, piscina, dojo |
| Comer y descansar | Cafetería, quioscos, máquinas, sala de estudiantes, sindicato de estudiantes | Cafetería, puestos de comida, tienda escolar | Cafetería, zona común | Cafetería, tienda de chuches, máquinas, fuente, banco, sala de juegos |
| Higiene y salud | Baños, duchas, consulta médica, apoyo emocional | Aseos, despacho de orientación | Aseos, clínica | Aseos, enfermería |
| Personal | Sala de profesores, sala de formación, marketing | Despacho del director, oficinas de gestión, sala de investigación, seguridad | Despacho del director, sala de profesores, oficinas | Sala de profesores (máximo 2, 8 profesores), despacho del director |
| Alojamiento | Dormitorios | — | — | — |
| Exterior y moral | Decoración exterior ("aire fresco" sube la salud) | Aparcamiento, exteriores | Reparto y basuras | Caminos, césped, flores, árboles, estatuas: suben el "espíritu" de lo cercano |
| Especiales | Clubes con caseta | Clubes en la 5.ª hora, excursiones en un mapa | Mascotas del colegio | **Corrales de animales** (gallinas, conejos, cerdos, vacas, patos, panda, koala, jirafa), clubes, tablón de anuncios, estatuas, cohete y robots |

### 3.3 Necesidades de alumnado y profesorado

| Juego | Necesidades | Consecuencia si se desatienden |
|---|---|---|
| Two Point Campus | 7 del alumno (energía, salud, comida, bebida, aseo, higiene, entretenimiento) + 3 del entorno (atractivo, limpieza, temperatura) + deseos personales (amigos, club, pareja, eventos) | Baja el ritmo de aprendizaje, bajan las notas, abandonan o dejan de pagar |
| Academia | 7 (comida, diversión, energía, vejiga, higiene, intestino, seguridad) + salud y disciplina | Baja la motivación; con demasiados enfermos "llega una ambulancia y cierra el colegio" |
| Let's School | Satisfacción y estrés; 4 capacidades (memoria, inteligencia, físico, creatividad); demandas de servicios (comida, aseo...); señales de malestar (engordar, gafas) | Alumnos difíciles de manejar, profesores que dimiten, abandonos, bullying |
| Pocket Academy | Sin barras fisiológicas: estadísticas académicas y "espíritu" de la zona | Peores notas y peores salidas al graduarse |
| School Tycoon | Mínimas ("sin hojas de cálculo") | No se cumple el objetivo |

Personal: Two Point Campus usa solo 3 tipos (profesores, asistentes y conserjes) que mejoran con formación (hasta 3 cualificaciones de nivel 1 a 10); las reseñas destacan que "apenas requieren microgestión, salvo tener cerca café y baños" (resumen del buscador). Let's School añade una jerarquía de gestión (cada sala genera "coste de gestión" que debe cubrir la "capacidad" de un responsable, y si no hay estrés e indisciplina) y certificados. Tiny Tower, sin ser de escuela, tiene el sistema de personal más simple y simpático: cada vecino tiene un trabajo soñado.

### 3.4 Sistemas: cuáles divierten y cuáles cansan

| Sistema | Cómo lo hacen | Veredicto | Evidencia |
|---|---|---|---|
| Construir y amueblar salas | Requisitos mínimos por sala y decoración que sube "prestigio" | **Divertido** la primera vez; repetitivo si hay que rehacerlo | En Two Point Campus reconstruir en cada campus "es algo repetitivo"; lo alivian copiar salas y plantillas (resumen del buscador) |
| Curso escolar como ciclo | Verano para construir, curso para observar, notas al final | **Divertido**: da ritmo y cierre | Two Point Campus: "el año empieza con un descanso de verano para dejarlo todo listo" |
| Graduación y futuro del alumnado | Los alumnos crecen, se gradúan y consiguen profesión | **Divertido y emotivo** si es breve | Pocket Academy: alumnos con nombre durante varios años; en Let's School las fotos y discursos "parecen tareas" |
| Rango o estrellas de la escuela | Requisitos mixtos (alumnos, nota media, variedad de salas, clubes) | **Divertido**: meta clara a medio plazo | Rangos de Pocket Academy; estrellas de Two Point Campus |
| Combos de adyacencia | Ciertas salas juntas crean un "punto popular" con bonificación | **Divertido**: puzle espacial sencillo | Los "pop spots" son requisito de rango en Pocket Academy (hasta 16 tipos) |
| Clubes y competiciones | Reclutar, entrenar, competir contra otros centros | **Divertido** | Requisito de rango en Pocket Academy; en Let's School dan plazas garantizadas |
| Eventos y fiestas | Elegir fiesta semanal o evento anual con recompensa | **Divertido** | Let's School: cada lunes se elige festival y da trajes y muebles; Pocket Academy: eventos en junio y noviembre |
| Mascotas y animales del cole | Corrales, mascota que sube la diversión | **Divertido** | Pocket Academy y Academia |
| Personalizar (escudo, uniforme, nombre) | Editor sencillo | **Divertido**, da identidad | Siliconera cita uniformes y escudos como parte del encanto de Let's School |
| Horarios manuales | Colocar cada clase en la rejilla semanal | **Mixto**: lo mejor para quien optimiza, pero se vuelve monótono | Siliconera: "honestamente la mejor parte" y a la vez "se vuelve monótono bastante rápido"; el propio juego desbloquea el auto-horario |
| Notas por simulación | Ritmo de aprendizaje = ánimo + profesor + sala | **Mixto**: opaco para el jugador | GamesRadar: "tantas estadísticas que al principio abruma" |
| Necesidades fisiológicas | 7 barras por alumno, mapas de calor | **Tedioso** | GamesRadar: "he pasado más tiempo en el menú de alumnos que en ninguna otra parte" |
| Limpieza y averías | Conserjes, basura, reparaciones | **Tedioso** si es manual; aceptable si es automático | Los conserjes de Two Point Campus trabajan solos |
| Disciplina, contrabando, bullying | Registros, castigos, guardias | **Descartable** (tedioso e inadecuado para Primaria) | Let's School y Academia; una prensa llegó a describir un colegio de Academia como "pesadilla distópica" (resumen del buscador) |
| Finanzas con quiebra | Matrículas, sueldos, deuda, cierre | **Tedioso y estresante** | Pocket Academy: "sorprendentemente fácil fracasar al principio" |
| Jerarquía de gestión | Costes y capacidades de gestión por nodos | **Descartable** (abstracto) | Let's School |
| Moneda de desbloqueo lenta | Kudosh para desbloquear objetos | **Frustrante** al inicio | GamesRadar: perder una petición por no tener Kudosh "es frustrante" e impide sentir progreso |
| Arranque y tutorial | — | **Punto débil común** | Pocket Academy: "arranque lento", "un tutorial más detallado no habría sobrado" |

### 3.5 Lecciones de los simuladores de escuela

1. La fantasía que funciona es **"mi cole crece y mis alumnos salen adelante"**, no "administro presupuestos".
2. El juego más cercano a nuestro formato (móvil, sesiones cortas, cuadrícula pequeña, tierno) es **Pocket Academy**: rangos, combos, clubes, animales y eventos, sin barras fisiológicas.
3. Two Point Campus aporta el **humor** y la estructura de **campus sucesivos con estrellas**, que encaja con "primero 2.º ciclo, luego otros ciclos".
4. School Tycoon ya intentó en 2004 una escuela para público joven "sin hojas de cálculo" y se quedó corto por IA y profundidad: simplificar no basta, hace falta un bucle con gancho.
5. Ninguno de los cinco hace matemáticas: ahí no hay competencia, pero tampoco modelo que copiar.

---

## 4. Gestión amable para niños

| Juego | Mecánica central | Por qué funciona | Qué nos sirve |
|---|---|---|---|
| **Animal Crossing: New Horizons** | Reloj real; millas Nook por logros y por tareas diarias renovables (5.000 millas pagan la mudanza inicial) | No hay estado de fallo; el juego te avisa de que lo siguiente llega mañana y eso invita a parar | Lista corta de tareas de hoy; "mañana habrá algo nuevo" como despedida; nada se pierde por no venir |
| **Stardew Valley** | Día de 6:00 a 2:00 que dura unos 14 minutos reales; energía limitada; solo se guarda al dormir; estaciones de 28 días | El día corta tareas a medias y provoca "un día más"; cada día es distinto | Un "día de cole" jugable de 10-15 minutos encaja con una sesión de clase y da un cierre natural |
| **Dorfromantik** | Pila de 40 fichas; misiones en las fichas devuelven fichas; puntos por encajar bordes | Sin temporizadores ni textos; "barrera de entrada baja"; modo creativo sin límites | Las misiones pequeñas alimentan el recurso que permite seguir; biomas desbloqueables por logros |
| **Townscaper** | Juguete sin objetivos: tocas y el algoritmo decide tejados, arcos y escaleras | Resultado bonito garantizado | Autoembellecido: que cualquier colocación quede bien |
| **Islanders** | Packs de edificios; puntos por cercanía a otros, con previsualización antes de colocar | "Construcción pura, sin distracciones" | Previsualizar el efecto antes de confirmar; modo libre añadido después por petición |
| **Pokémon** | Elegir 1 de 3 iniciales; capturar; evolucionar por nivel; 8 medallas como puertas; completar la Pokédex | Colección visible con huecos, criaturas que cambian de forma, intercambio | Álbum con huecos, evolución de edificios o mascotas, medallas por bloque de contenidos |

Notas:
- **Prueba directa de Townscaper** (demo web): 6 clics en el mismo punto produjeron una casa de varias plantas con tejado, pilotes y escalera. La interfaz son 15 colores y un engranaje; cero texto y cero tutorial.
- Zagal y colaboradores usan Animal Crossing y Pokémon como ejemplos de "jugar con cita" **no** oscuro: lo que depende del reloj es un extra, no un requisito para progresar.
- Dorfromantik equilibra tres capas: placer de construir, puntuación y el equilibrio entre ambas, que sus autores llaman "lo más difícil" del desarrollo. Rondas de 30-40 minutos: largas para clase.
- Islanders: reiniciar en las islas fáciles tras perder resultó frustrante; añadieron deshacer y modo libre.
- Animal Crossing no es neutro: las malas hierbas se acumulan y las herramientas se rompen. Hay crítica académica de que reproduce la "cultura del esfuerzo sin fin".

### 4.1 Qué engancha a niños de 8 a 12 años

UNICEF y LEGO (RITEC, 787 niños sobre todo de 8-12 años en 18 países) fijan ocho dimensiones de bienestar en el juego digital: seguridad, inclusión, **autonomía** (elegir cómo jugar), **competencia** (sensación de dominio), emociones, relaciones, **creatividad** (construir, inventar) e identidades. Citas de niños del estudio:

- "Me gusta construir casas enormes y me lleva mucho tiempo. Estoy orgulloso de lo que hice."
- "Me emociona ver si hay novedades o si descubro algún secreto nuevo."
- "Puedes hacer lo que quieras. ¡Lo que sea!"
- "Me ayuda a no rendirme. Intentarlo otra vez, hasta que lo consigo."

Ganchos que se repiten en los referentes:

| Gancho | Dónde se ve | Riesgo si se abusa |
|---|---|---|
| Crecimiento visible de algo propio | Aldea de Clash, torre de Tiny Tower, rango de Pocket Academy | "Valor invertido": cuesta dejarlo |
| Coleccionar con huecos a la vista | Pokédex, personajes de Tapped Out, muebles de Pocket Camp | "Completa la colección" como presión, sobre todo si hay piezas que caducan |
| Desbloqueo con sorpresa | Niveles de Hay Day, edificios de Pocket City | Cinta infinita |
| Personajes con nombre y gustos | Bitizens, animales de Animal Crossing | — |
| Personalizar y poner nombre | Pisos de Tiny Tower, escudo y uniforme de Let's School | — |
| Recoger al entrar | Todos los F2P | Hábito compulsivo si además hay castigo por no entrar |
| Animales y mascotas | Hay Day, Pocket Academy, Academia | — |
| Humor | Two Point, Tapped Out | — |

Dato de contexto (resumen del buscador, no leído en la fuente): según Ofcom, Roblox llega al 61 % de los niños británicos de 8 a 14 años en un mes; construir y personalizar es la norma en lo que ya juegan.

---

## 5. Dark patterns: qué son, dónde están y su versión sana

Definición (Zagal, Björk y Lewis, 2013): patrón usado intencionadamente para causar experiencias negativas al jugador, contra su interés y probablemente sin su consentimiento. Los temporizadores **no** son oscuros por sí mismos: se vuelven oscuros al añadir el "marchitado" (lo no recogido a tiempo se pierde), que obliga a "orientar la vida real a las obligaciones del juego". darkpattern.games los agrupa en temporales, monetarios, sociales y psicológicos.

| Patrón | Dónde aparece | Por qué daña | Versión sana para nuestro juego |
|---|---|---|---|
| Pagar por saltar la espera | Todos los F2P analizados | La espera se alarga a propósito para vender el atajo | La espera se acorta **haciendo matemáticas**; nunca con dinero |
| Moneda premium opaca | Gemas, diamantes, SimCash; "recargo por comodidad" en SimCity BuildIt | Oculta el coste real | Una sola moneda de esfuerzo, con valor fijo y visible |
| Muro del constructor | Clash of Clans y sus clones | Estrangula el progreso justo en el pico de diversión | Los constructores extra se ganan por hitos de aprendizaje |
| Jugar con cita y marchitado | FarmVille; energía con tope de Forge of Empires | Castiga no entrar a la hora del juego | Lo producido espera sin caducar; el tope se llena en un día lectivo |
| Recompensa diaria con racha que se rompe | Habitual en móvil | Convierte jugar en obligación | Bonus por "primera sesión del día" que no se pierde ni se acumula; sin rachas |
| Eventos de tiempo limitado | Tapped Out, Township, Pocket Camp | Miedo a perderse algo; agotamiento | Eventos ligados al calendario escolar que **vuelven** cada curso; lo no conseguido queda disponible |
| Escasez artificial | Almacén corto y piezas de ampliación al azar (Hay Day, Township) | Frustra para vender | Almacén ampliable con materiales ganados; sin azar en lo necesario |
| Cajas de azar | Galletas de Pocket Camp, cajas misteriosas | Mecánica de apuesta; llevó a retirar el juego de Bélgica | Recompensas conocidas de antemano; la sorpresa solo en lo cosmético |
| Obligación social | Derby de Hay Day, regata de Township, clanes | Jugar para no fallar al grupo | Meta cooperativa de clase que solo suma |
| Rankings individuales | Clash of Clans, concurso de alcaldes | Humilla al que va lento | Sin ranking individual; como mucho progreso colectivo |
| Robo o pérdida | Ataques en Clash of Clans; residentes que se van | Castiga la ausencia | Nada construido se pierde nunca |
| Notificaciones y anuncios | Todos | Captura atención | Ninguna notificación, ningún anuncio |
| Molienda | Reponer género una y otra vez | Repetición tediosa para avanzar | Variedad de actividades; dificultad adaptativa |
| Cinta infinita | Hay Day tras el nivel 126 | Hábito sin contenido | Final claro por ciclo: "cole completado" con celebración |
| Juego como servicio que se apaga | Tapped Out, Pocket Camp | Lo construido desaparece | Web estática con guardado local y exportable |

**Advertencia propia (inferencia de diseño, no dato de fuente):** poner las matemáticas en el lugar de la moneda premium tiene sus propios riesgos. Si acertar rápido da más recursos, el alumnado con más dificultad progresa más despacio en su ciudad, que es justo lo contrario de lo deseable; y si lo fácil paga igual que lo difícil, habrá quien "farmee" sumas triviales. Además, si las mates solo sirven para quitar esperas, se perciben como peaje. Tres salvaguardas: premiar el intento y la mejora respecto a uno mismo; ajustar la dificultad a cada jugador; y que algunas mates estén dentro de la gestión (medir, repartir, presupuestar un pedido).

---

## 6. Tabla final: mecánica → la copiamos, la adaptamos o la descartamos

Pensada para 8-10 años, sesiones de 10-20 minutos en clase y ratos sueltos en casa.

| Mecánica | Referente | Decisión | Por qué |
|---|---|---|---|
| Edificio llave con niveles | Ayuntamiento de Clash of Clans | **Copiar** | Meta clara; el edificio principal del cole cambia de aspecto en cada nivel |
| Requisito de "todo colocado" para subir | Clash of Clans | **Adaptar** | Añadir requisito de aprendizaje (bloques de contenidos practicados) |
| Constructores limitados | Clash of Clans | **Adaptar** | 2 de inicio; los siguientes por hitos, nunca con moneda |
| Curva de tiempos creciente | Clash of Clans, SimCity BuildIt | **Adaptar** | Segundos o minutos dentro de la sesión; como mucho "listo mañana"; nada de varios días |
| Acelerar con moneda dura | Todos | **Adaptar** | Se acelera resolviendo actividades |
| Moneda premium ganada con minijuego | Township 2025 | **Copiar** | Es exactamente nuestro modelo |
| Productores con tope que esperan | Clash of Clans, SimCity BuildIt | **Copiar** | "Recoger al entrar" gusta; el tope iguala a quien juega en casa y a quien no |
| Marchitado y caducidad | FarmVille | **Descartar** | Castiga la ausencia |
| Almacén con tope ampliable | Hay Day, Township | **Adaptar** | Tope generoso y ampliación sin azar |
| Tablón de pedidos | Hay Day, Township | **Copiar** | Objetivos cortos; un pedido es un problema de matemáticas natural |
| Descartar pedido con espera | Hay Day (6-30 min), Township (30 min) | **Adaptar** | Cambiar de pedido gratis o con una espera muy corta |
| Elegir dificultad del pedido viendo el premio | Barco de Hay Day (2026) | **Copiar** | Autonomía y diferenciación |
| Cadenas de producción lógicas | Hay Day | **Adaptar** | Máximo 2 pasos (papel → cuadernos) |
| Economía cruzada | Clash of Clans | **Adaptar** | 2-3 recursos como mucho |
| Población con tope que suben los edificios comunes | Township | **Copiar** | Biblioteca, comedor o gimnasio suben el tope de alumnado |
| Servicios obligatorios o se van | SimCity BuildIt | **Descartar** | Pérdida y estrés |
| Felicidad que multiplica la producción | Forge of Empires, Pocket Academy | **Adaptar** | Solo en positivo: decorar da bonus, no decorar no penaliza |
| Combos de adyacencia | Pocket Academy, Islanders | **Copiar** | Puzle espacial con geometría implícita; previsualizar el efecto |
| Personajes con nombre y trabajo soñado | Tiny Tower | **Copiar** | Profesorado con especialidad que rinde más en su sala |
| Coleccionar personajes | Tapped Out, Pokémon | **Adaptar** | Álbum con huecos; todo alcanzable siempre |
| Evolución visual | Pokémon, Clash of Clans | **Copiar** | Cada edificio con 3-5 aspectos |
| Misiones con personaje guía | Pocket City | **Copiar** | Sustituye al tutorial largo |
| Niveles que desbloquean edificios | Pocket City, Hay Day | **Copiar** | Sorpresa periódica |
| Rango de escuela con requisitos mixtos | Pocket Academy | **Copiar** | Meta a medio plazo comprensible |
| Campus sucesivos con estrellas | Two Point Campus | **Adaptar** | Un "cole" por ciclo |
| Curso escolar como ciclo | Two Point Campus, Pocket Academy | **Adaptar** | Trimestres y vacaciones como capítulos y fiestas |
| Día jugable con cierre | Stardew Valley | **Adaptar** | Una jornada de 10-15 minutos con resumen; sin energía que castigue |
| Lista de tareas de hoy | Animal Crossing | **Copiar** | Dice qué hacer en una sesión corta |
| Clubes y competiciones | Pocket Academy, Let's School | **Adaptar** | Club de ajedrez o de cálculo contra otros coles ficticios; base del modo entrenamiento |
| Eventos y fiestas | Let's School, Hay Day | **Adaptar** | Calendario real andaluz; vuelven cada año |
| Animales del cole y huerto | Pocket Academy, Hay Day | **Copiar** | Muy atractivo; medida y proporcionalidad |
| Decoración libre y nombres | Tapped Out, Tiny Tower | **Copiar** | Identidad; nombres desde lista cerrada |
| Autoembellecido | Townscaper | **Adaptar** | Caminos y vallas que se conectan solos |
| Modo libre | Dorfromantik, Islanders | **Adaptar** | Como premio tardío |
| Minijuego activo durante la espera | Ascensor de Tiny Tower | **Copiar** | Ahí encaja la actividad de matemáticas |
| Prestigio | Tiny Tower | **Adaptar** | Pasar de ciclo conservando una ventaja y el álbum |
| Energía que se recarga por hora | Forge of Empires | **Descartar** | Empuja a entrar a menudo |
| Necesidades fisiológicas | Two Point Campus, Academia | **Descartar** | Tedioso incluso para adultos |
| Disciplina, contrabando, bullying | Let's School, Academia | **Descartar** | Tono inadecuado |
| Horarios manuales | Let's School | **Descartar** | Monótono (quizá un reto puntual de medida del tiempo) |
| Finanzas con quiebra | Pocket Academy, Let's School | **Descartar** | Fallar pronto expulsa |
| Jerarquía de gestión | Let's School | **Descartar** | Demasiado abstracto |
| Ataques y robo | Clash of Clans | **Descartar** | Pérdida y conflicto |
| Chat, clanes, comercio entre jugadores | Hay Day, Township | **Descartar** | Privacidad de menores; exige servidor |
| Cooperación de grupo | Derby, regata | **Adaptar** | Meta de clase que solo suma, si hay backend |
| Cajas de azar | Pocket Camp | **Descartar** | Apuesta |
| Racha diaria | Móvil en general | **Descartar** | Obligación; penaliza a quien no tiene dispositivo |
| Notificaciones y anuncios | Todos | **Descartar** | Innecesarios |

---

## 7. Parámetros orientativos (propuesta derivada, no dato de fuente)

| Parámetro | Referentes | Propuesta de partida |
|---|---|---|
| Primera sesión | Clash of Clans: 5 min con el bucle completo | En 5 minutos: construir, esperar unos segundos, resolver una actividad, recoger y recibir un pedido |
| Tiempos de obra | 10 s → 30 min → 3 h (Clash); menos de 3 min, 10-30 min, más de 2 h (SimCity) | Tres escalones: 10-60 s, 2-5 min, "listo en la próxima sesión" |
| Obras simultáneas | 2 al inicio, hasta 5-6 | 2 al inicio, 3 y 4 por hitos |
| Pedidos visibles | De 1 a 9 | De 1 a 3 al inicio, hasta 5-6 |
| Monedas | De 2 a 7 | 1 blanda + 1 de esfuerzo + 2-3 materiales |
| Tope de producción sin jugar | 24 h en SimCity BuildIt | Se llena en unas horas |
| Niveles del edificio llave | 19 en Clash of Clans; 6 rangos en Pocket Academy | 6-10 por ciclo |

---

## Implicaciones para el juego

1. **Adoptar la plantilla de seis piezas** (moneda blanda, moneda de esfuerzo, almacén con tope, pocas obras simultáneas, edificio llave, tablón de pedidos): está probada durante más de una década.
2. **La moneda premium son las matemáticas**, con Township 2025 como precedente. Darle nombre propio y valor fijo; que no se pueda comprar ni regalar.
3. **Premiar esfuerzo y mejora, no solo acierto rápido**, con dificultad adaptada a cada jugador, para que la ciudad de quien tiene más dificultad no crezca más despacio.
4. **Nada caduca y nada se pierde.** Los temporizadores esperan. El tope de producción sin jugar debe ser bajo para no dar ventaja a quien tiene dispositivo en casa.
5. **Esperas de segundos o minutos dentro de la sesión**, y como máximo "estará listo la próxima vez". Supercell mismo eliminó en 2025 las esperas del bucle activo.
6. **El edificio principal del colegio como edificio llave**, con 6-10 niveles por ciclo, cambio de aspecto y requisito doble: construcción y bloques de contenidos practicados.
7. **Obras simultáneas limitadas** (equipo de mantenimiento): 2 de inicio y las siguientes como premio de hitos de aprendizaje. No convertirlo en muro.
8. **Tablón de pedidos como fuente principal de problemas contextualizados** (el comedor pide 6 bandejas de 8 yogures), con elección de dificultad y premio a la vista.
9. **Alumnado con tope que suben los espacios comunes** (biblioteca, comedor, gimnasio, patio), copiando la cadena de Township.
10. **Rango de escuela al estilo Pocket Academy**, con requisitos mixtos y comprensibles.
11. **Curso escolar y calendario real como estructura**: trimestres, fiestas que vuelven cada año, graduación breve y emotiva.
12. **Personajes con nombre, especialidad y sala soñada** (modelo Tiny Tower) y **álbum coleccionable con huecos** (modelo Pokémon), todo alcanzable siempre.
13. **Clubes como puerta natural al modo entrenamiento**: cada club practica un contenido y compite contra coles ficticios.
14. **Animales y huerto del cole**: es lo más tierno de Pocket Academy y Hay Day y da contextos de medida.
15. **Combos de adyacencia con previsualización**: profundidad espacial sin texto.
16. **Sesión con principio y fin**: lista de 3 tareas de hoy, cierre con resumen y un "mañana habrá..." que invita a parar. Botón de pausa y guardado siempre.
17. **Misiones con personaje guía en lugar de tutorial**, y primera sesión que recorra el bucle completo en 5 minutos.
18. **Decoración solo en positivo** y con autoembellecido para que el cole de cualquiera quede bonito.
19. **Evitar** necesidades fisiológicas, disciplina, quiebra, horarios manuales, jerarquías, rankings individuales, chat, rachas, cajas de azar, eventos que no vuelven, notificaciones y anuncios.
20. **Final claro por ciclo** ("cole completado") y paso al siguiente ciclo como prestigio que conserva álbum y alguna ventaja.
21. **Guardado local exportable**: que un cierre de servicio nunca borre el cole de un niño, como pasó con Tapped Out.
22. **Antes de diseñar pantallas, jugar de verdad** a Pocket Academy, Hay Day o Township y Two Point Campus: aquí solo se ha probado Townscaper.

## Dudas abiertas para Pablo

1. **¿Tiempo real o tiempo de sesión?** ¿Las obras avanzan con el reloj real aunque el juego esté cerrado, o solo mientras se juega? Lo primero es el género clásico pero favorece a quien tiene dispositivo en casa y se puede trampear cambiando la hora.
2. **¿Cada alumno juega siempre en el mismo dispositivo?** Si las tablets del aula se comparten o rotan, el guardado local no basta y hace falta código de exportación o backend.
3. **¿Una ciudad por alumno, por pareja o por clase?** El género es individual, pero un cole de toda la clase en la pizarra digital encaja con la meta cooperativa y evita comparaciones.
4. **¿Se ve el progreso de los demás?** La propuesta es no mostrar rankings individuales.
5. **¿Qué pasa al fallar una actividad?** Propuesta: nunca se pierde nada, se gana menos y se ofrece ayuda. ¿Te vale, o quieres alguna consecuencia?
6. **¿Tono realista o disparatado?** Colegio andaluz reconocible o con humor absurdo al estilo Two Point. Condiciona todo el encargo de arte.
7. **¿Duración de una "jornada" en clase?** ¿10, 15 o 20 minutos reales, y cuántas sesiones por semana?
8. **¿Eventos ligados al calendario real** (Día de Andalucía, Navidad, fin de curso) aunque entonces cada año se repitan?

## Fuentes

Wikis (texto leído por API, noviembre de 2026):
- Clash of Clans: https://clashofclans.fandom.com/wiki/Town_Hall · https://clashofclans.fandom.com/wiki/Builder%27s_Hut · https://clashofclans.fandom.com/wiki/Gems
- Hay Day: https://hayday.fandom.com/wiki/Diamond · https://hayday.fandom.com/wiki/Truck · https://hayday.fandom.com/wiki/Boat · https://hayday.fandom.com/wiki/Barn · https://hayday.fandom.com/wiki/Roadside_Shop · https://hayday.fandom.com/wiki/Derby · https://hayday.fandom.com/wiki/Currencies · https://hayday.fandom.com/wiki/Experience_Levels
- Township: https://township.fandom.com/wiki/Township · https://township.fandom.com/wiki/Houses · https://township.fandom.com/wiki/Community_Buildings · https://township.fandom.com/wiki/Cash · https://township.fandom.com/wiki/Helicopter · https://township.fandom.com/wiki/Train · https://township.fandom.com/wiki/Barn · https://township.fandom.com/wiki/Regatta
- SimCity BuildIt: https://simcity.fandom.com/wiki/SimCity_BuildIt
- The Simpsons: Tapped Out: https://simpsonstappedout.fandom.com/wiki/The_Simpsons:_Tapped_Out · https://simpsonstappedout.fandom.com/wiki/Donuts · https://simpsonstappedout.fandom.com/wiki/Homer
- Tiny Tower: https://tinytower.fandom.com/wiki/Bitizens · https://tinytower.fandom.com/wiki/Bux · https://tinytower.fandom.com/wiki/Floor · https://tinytower.fandom.com/wiki/Stock · https://tinytower.fandom.com/wiki/Dream_Job · https://tinytower.fandom.com/wiki/Gold_Ticket · https://tinytower.fandom.com/wiki/Rebuild · https://tinytower.fandom.com/wiki/Elevator · https://tinytower.fandom.com/wiki/VIP
- Pocket City: https://pocketcity.fandom.com/wiki/Pocket_City · https://pocketcity.fandom.com/wiki/Level · https://pocketcity.fandom.com/wiki/Quests
- Pocket Camp: https://animalcrossing.fandom.com/wiki/Animal_Crossing:_Pocket_Camp · https://animalcrossing.fandom.com/wiki/Leaf_Ticket · https://animalcrossing.fandom.com/wiki/Animal_Crossing:_Pocket_Camp_Complete
- Forge of Empires: https://forgeofempires.fandom.com/wiki/Forge_Point · https://forgeofempires.fandom.com/wiki/Resources · https://forgeofempires.fandom.com/wiki/Happiness · https://forgeofempires.fandom.com/wiki/Town_Hall
- Two Point Campus: https://two-point-campus.fandom.com/wiki/Rooms · https://two-point-campus.fandom.com/wiki/Mood · https://two-point-campus.fandom.com/wiki/Students · https://two-point-campus.fandom.com/wiki/Staff · https://two-point-campus.fandom.com/wiki/Courses · https://two-point-campus.fandom.com/wiki/Events · https://two-point-campus.fandom.com/wiki/Clubs · https://two-point-campus.fandom.com/wiki/Two_Point_Campus
- Let's School: https://lets-school.fandom.com/wiki/Headmaster%27s_Manual · https://lets-school.fandom.com/wiki/Management · https://lets-school.fandom.com/wiki/Departments · https://lets-school.fandom.com/wiki/Facilities · https://lets-school.fandom.com/wiki/Courses · https://lets-school.fandom.com/wiki/Students · https://lets-school.fandom.com/wiki/Victory_Goals
- Academia: https://academia-school-simulator.fandom.com/wiki/Zones · https://academia-school-simulator.fandom.com/wiki/Students · https://academia-school-simulator.fandom.com/wiki/Research
- Pocket Academy: https://kairosoft.fandom.com/wiki/Pocket_Academy · https://kairosoft.fandom.com/wiki/Structures_(Pocket_Academy) · https://kairosoft.fandom.com/wiki/Clubs_(Pocket_Academy) · https://kairosoft.fandom.com/wiki/Events_(Pocket_Academy)
- Stardew Valley: https://stardewvalleywiki.com/Day_Cycle (leída); https://medium.com/super-jump/what-makes-a-game-about-mundane-chores-hopelessly-addictive-ab136266ebcf (solo resumen del buscador)
- Animal Crossing: https://nookipedia.com/wiki/Nook_Miles (leída); https://time.com/5804599/animal-crossing-new-horizons-review · https://www.cheatcc.com/articles/the-wall-clock-is-the-game-how-animal-crossing-tells-time/ · https://itp.nyu.edu/adjacent/issue-11/relax-have-fun-and-befriend-cute-animals-the-minor-affects-of-animal-crossing/ (solo resumen del buscador)
- Wikipedia: https://en.wikipedia.org/wiki/Dorfromantik · https://en.wikipedia.org/wiki/Islanders_(video_game) · https://en.wikipedia.org/wiki/Townscaper · https://en.wikipedia.org/wiki/School_Tycoon · https://en.wikipedia.org/wiki/Gameplay_of_Pok%C3%A9mon

Análisis de diseño:
- https://deconstructoroffun.com/blog//2012/09/clash-of-clans-winning-formula.html
- https://www.deconstructoroffun.com/blog//2013/01/behind-success-of-hay-day.html
- https://www.deconstructoroffun.com/blog//2015/02/simcity-buildit-nice-town-but-would-you.html
- https://www.pocketgamer.biz/monetizer-why-the-third-builder-bottleneck-is-crucial-to-monetising-clash-of-clan-clones/
- https://supercell.com/en/games/clashofclans/blog/news/troop-training-the-wait-is-over
- https://www.digitaltrends.com/gaming/dorfromantik-interview
- https://www.gamegrin.com/articles/why-im-no-longer-playing-the-simpsons-tapped-out-or-the-exhaustion-of-freemium/

Reseñas:
- https://www.gamesradar.com/two-point-campus-review
- https://www.pcgamer.com/two-point-campus-review (solo nota y titular)
- https://www.siliconera.com/review-education-is-a-business-in-lets-school/
- https://store.steampowered.com/app/1937500/Lets_School/
- https://www.pocketgamer.com/pocket-academy/pocket-academy-review/
- https://www.commonsensemedia.org/app-reviews/hay-day
- https://www.commonsensemedia.org/app-reviews/township-farm-city-building
- https://www.commonsensemedia.org/app-reviews/clash-of-clans (solo resumen del buscador)
- https://toucharcade.com/2018/07/31/pocket-city-review/ · https://www.pocketgamer.com/pocket-city/review/ (solo resumen del buscador)
- Tiny Tower, "Anatomy of a Blockbuster" de Develop: https://mcvuk.com/?p=105324 (solo resumen del buscador)
- Two Point Campus, resto de prensa: https://www.techradar.com/au/features/like-me-in-freshman-year-two-point-campus-is-far-too-relaxed · https://www.gameskinny.com/reviews/two-point-campus-review-top-of-the-class/ (solo resumen del buscador)
- https://www.nintendolife.com/news/2019/05/animal_crossing_pocket_camp_and_fire_emblem_heroes_are_closing_in_belgium_due_to_loot_box_concerns (solo resumen del buscador)
- https://gamesradar.com/platforms/mobile-gaming/a-12-year-arc-of-the-simpsons-comes-to-a-close-as-ea-shuts-down-city-builder-the-simpsons-tapped-out-after-308-updates-831-characters-and-1463-questlines (solo resumen del buscador)

Dark patterns y bienestar infantil:
- Zagal, Björk y Lewis (2013): http://www.fdg2013.org/program/papers/paper06_zagal_etal.pdf · https://www.deceptive.design/articles/dark-patterns-in-the-design-of-games
- https://www.darkpattern.games/ · https://www.darkpattern.games/pattern/1/temporal-dark-patterns.html
- UNICEF RITEC: https://www.unicef.org/childrightsandbusiness/workstreams/responsible-technology/online-gaming/ritec-design-toolbox · https://www.unicef.org/childrightsandbusiness/media/1036/file · https://www.unicef.org/childrightsandbusiness/media/1111/file · https://www.unicef.org/childrightsandbusiness/media/1141/file
- ICO, norma 13: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/13-nudge-techniques/
- Ofcom (solo resumen del buscador): https://www.ofcom.org.uk/media-use-and-attitudes/media-habits-children/top-trends-from-our-latest-look-at-uk-childrens-online-lives

Prueba directa:
- Demo web de Townscaper: https://oskarstalberg.com/Townscaper/
