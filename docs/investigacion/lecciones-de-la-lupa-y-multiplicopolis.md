# Lecciones de La Lupa y de Multiplicópolis para el juego nuevo de gestión

**Resumen (conclusión):** La Lupa ya resolvió casi toda la infraestructura que el juego nuevo necesita: escenario 1280×720 escalado, repaso espaciado por alumno, cuatro niveles por ejercicio, zona del maestro con nota por criterio y exportación para Séneca, modo sin internet, nube que no pierde datos, cadena de arte con GPT y validadores de contenido. Se reutiliza como **patrón y como código de partida**, cambiando el prefijo y los datos. Su mayor error fue diseñar la v1 desde un resumen, sin jugar el referente: salió «un formulario con decorado» y Pablo la descartó el mismo día. De Multiplicópolis sobreviven **ideas** (niveles definidos por `spec`, multiplicación en columna guiada, misiones y exámenes del maestro, límite de curso por grupo), no el código: Pablo lo considera un borrador (28/11) y arrastra fallos serios (PIN y URL en el repo, contraseñas y nombres reales en claro, envíos sin confirmación). Pablo decide rápido sobre opciones A/B/C y sobre cosas que puede ver en el móvil; pide siempre que todo quede escrito en GitHub, mucho contenido con niveles, que todo pueda contar para nota y arte «impactante, no ñoño».

Fecha: 28/11/2026. Trabajo de lectura interna (repo `multiplicopolis`, rama de trabajo). No se ha consultado la web. Lo que no se ha podido comprobar en los archivos va marcado como «(no verificado)».

---

## 1. Retrato de trabajo de Pablo

Todo sale de `apps/la-lupa/BITACORA.md` (entradas del 3, 4, 9, 10 y 19 de noviembre de 2026), de `apps/la-lupa/PLAN.md` (tabla «Decisiones») y de `docs/mudanza-multiplicar/README.md` (28/11).

### 1.1 Lo que pide siempre

| Qué pide | Cita o entrada | Consecuencia para el juego nuevo |
|---|---|---|
| Que la experiencia se parezca de verdad al referente | 3/11: «no tiene la sensación y experiencia de las actividades de Sherlock Ort… ¿has hecho la prueba del juego?» | Jugar los referentes de gestión antes de diseñar. Enseñarle pronto una pantalla jugable, no un documento |
| Que todo lo hablado quede en GitHub | 4/11: «Que todo lo que hablemos quede en GitHub, para no tener que recordarlo» | `PLAN.md` + `BITACORA.md` desde el primer día, actualizados al cerrar cada tarea |
| Que lo que funciona se convierta en procedimiento | 3/11: «lo que funcione y le guste se convierta en el procedimiento para crear más casos» | Escribir «Cómo crear un edificio / una actividad / un evento» en cuanto el primero tenga su visto bueno |
| Mucho contenido y con niveles | 4/11: «miles de propuestas»; «Me preocupa que haya pocas actividades de repaso… que cada una tenga niveles (1, 2, 3 y un nivel maestro)… porque en casa se las comen muy rápido» | Actividades generadas desde bancos y generadores, 4 niveles por actividad, tope diario de recompensa |
| Que no sea solo hacer ejercicios | 4/11: la Academia debe tener «también explicación y aprendizaje» | Cada actividad con explicación y ejemplo resuelto antes de la ronda |
| Estética muy cuidada y distinta por actividad | 4/11: «un pupitre visto desde arriba… un ordenador con estética retro, una pizarra…» | Cada edificio o sala de práctica con su propia estética, no una plantilla única |
| Que todo pueda contar para nota | 4/11: «quiero que todo sirva o pueda servir para nota si lo decido» | Registro por criterio desde el principio; el maestro marca qué cuenta |
| Preparación antes de la evaluación, con cuaderno | 4/11: «tomando apuntes en su libreta con reglas, esquemas, apuntes y tablas que puedan estudiar y repasar… con muchos ejercicios diferentes» | Entrenamiento con apuntes; la prueba (jefe, examen, misión principal) viene después |
| Estructura de serie: campaña + secundarias + entrenamiento | 4/11: «una campaña o historia principal con sus misiones principales, la zona de entrenamiento y luego… misiones secundarias, con encargos que llegan» | El modo Normal puede tener historia de curso, encargos y el modo Entrenamiento como tercer pilar |
| Progresión por rango que abre contenido | 4/11: «según suben su rango de detective haya más misiones y más difíciles» | Edificios, zonas y encargos se abren por rango o nivel del colegio |
| Algo que descubrir en cada pantalla | 9/11: «como Monkey Island, que siempre haya algo que descubrir» | Escenarios con zonas tocables, secretos y coleccionables (plan en `apps/la-lupa/EXPLORACION.md`) |
| Sonido con sentido | 4/11: «un hilo musical de ambiente… que vaya cambiando según el contexto… un efecto de sonido que tenga sentido con lo que hay en cada momento» | `shared/sonido.js` ya lo hace; hay que añadir músicas y efectos de colegio y de construcción |
| Que funcione desde la web publicada | 9/11: «que funcione al 100 % como web o web app cargando desde GitHub, para probarlo todo desde ahí» | Publicar en Pages pronto y a menudo (pull request a `main`) |
| Instrucciones concretas para el alumno | 19/11: «detecta que falta contexto en algunas tareas»; pide «concretar qué escribir» | Demostración previa, «Qué escribir en tu cuaderno», ayuda «?» en cada pantalla |

### 1.2 Lo que le gusta (con su reacción)

- Arte de GPT del lote 1: «brutales» (3/11). Caso 1 con arte: «me gusta bastante» (4/11).
- Academia siempre abierta: «tiene mucho más sentido» (4/11). El testigo seseante: «me encanta» (4/11).
- Verse dentro del juego: «el profe soy yo, un hombre; ¿no tendría sentido que el director fuera un avatar mío con el nombre cambiado? Así, cuando dice lo del sello, vienen a mi mesa» (4/11). Añadió el guiño de que también es profe de Educación Física (aparece con ropa de deporte).
- Que el alumnado se vea dentro del juego: avatares a partir de una ficha en papel (4/11, «adelante con todo»).
- Guiños a la cultura de los chavales: «farmear aura, six seven, Fortnite, Among Us, memes» y un villano «sigma» con pose de mewing (3/11). Regla acordada en `PLAN.md`: van **solo en los textos (datos)**, nunca en código ni en imágenes, y como parodia genérica sin marcas.
- Final cerrado y trama de temporada, «como la primera temporada de una serie» (4/11).

### 1.3 Lo que rechazó y por qué

| Qué | Cuándo | Por qué | Qué se hizo |
|---|---|---|---|
| Prototipo v1 de La Lupa | 3/11 | No transmitía la experiencia del referente; se había hecho «a partir de un resumen, sin jugar el original» | v2 con motor de escenas a pantalla completa; el arte se adelantó |
| Estilo de álbum ilustrado | 3/11 | Lo encontró «ñoño»: quiere algo «más actual e impactante, hacia el anime», porque los chavales «están curados de espanto con series como Stranger Things» | Estilo anime de misterio, sin aire infantil. Tensión sí; sangre, violencia y terror no |
| Todo digital, sin libreta | 4/11 | «Era la gracia de Sherlock Ort: investigar apuntando en su propia libreta» | Libreta de papel como herramienta central y sello del maestro |
| Sello que bloquea el avance | 4/11 | Eligió la opción B: el sello «premia sin bloquear» | Nada que dependa del maestro debe parar el juego de un alumno |
| Actividades de escuchar o hablar | 4/11 | «El niño tiene que venir con cascos o tener un dispositivo con micrófono» | Sonido opcional y apagado por defecto; ninguna actividad con micrófono |
| Directora mujer | 4/11 | El maestro es él | Director Robles, avatar de Pablo |
| El juego de multiplicar como base del nuevo | 28/11 | «Lo que había de ese juego era un borrador; el juego nuevo **no se basa en él**» (`docs/mudanza-multiplicar/README.md`) | Se muda a su propio repo; aquí solo quedan las ideas |

### 1.4 Cómo revisa y cómo decide

- **Revisa desde el móvil** (CLAUDE.md raíz: «enséñale los resultados como Artifact o con capturas»). Ejemplos: el laboratorio de sonido publicado «para escuchar y votar» (4/11) y la prueba jugable de la exploración como Artifact (9/11).
- **Decide sobre opciones cerradas con una recomendación**: identidad «opción C» (3/11), libreta «opción B» (4/11), El Tachón «opción C» (4/11), temporada 2 «opción A» (4/11). Si no entiende un término, pregunta («qué es el código de sello», 4/11): las opciones se explican sin jerga.
- **Aprueba una muestra y pide repetirla**: aprobó la ficha de tildes y pidió «el mismo formato para las otras ocho» (19/11). Aprobó el lote 1 de arte y el resto siguió ese estilo.
- **Da vía libre amplia**: «adelante con todo» (4/11), «Sigue con el caso 5», «Pon si quieres a varios subagentes para hacerlas todas» (4/11), «adelante, ve montándolo absolutamente todo; no tengo prisa por la parte del colegio» (4/11), «pégale un repaso completo, aporta ideas, arregla lo que detectes» (9/11).
- **Aporta ideas propias de mundo y personajes** (villano sigma, director con ropa de deporte, avatares, misiones secundarias): conviene dejarle hueco para eso.
- **Las decisiones pendientes se le acumulan**: el 9/11 quedaron 7 sin responder y la exploración sigue parada por 4. Lo que funcionó fue tomar una **decisión por defecto, dejarla como ajuste de la zona del maestro** y apuntarla como «pendiente de confirmar».
- **Publica él**: el pull request a `main` se fusiona «con su visto bueno» (9/11). Hasta entonces, GitHub Pages enseña la versión antigua.

### 1.5 El papel de GPT (ChatGPT, el ilustrador)

- Solo hace **imágenes**. No toca código ni datos (`AGENTS.md`).
- Recibe el encargo por escrito: `arte/ENCARGO.md`, generado desde `datos/arte.json`, y una issue de GitHub por lote (issues #1 a #7).
- Al principio no podía escribir en el repo (error 403) y entregaba **zips con manifiesto SHA-256 a través de Pablo**. Desde el 4/11 sube los PNG a una rama propia `gpt/<lote>`, que **no se fusiona**: se sacan los PNG, se convierten a `.webp` y se integran.
- Su plan tiene un **cupo semanal**: Pablo avisa cuando conviene aprovecharlo («aprovecha ahora si necesitas imágenes», 4/11). Pablo quiere que se pida sin miedo: «no tengas reparo en pedir más imágenes a GPT» (4/11); «todo lo que sea de arte que necesiten tus propuestas, apúntaselo, que lo voy a pedir» (9/11).
- Volumen real: 9 lotes y 197 imágenes `.webp` en `apps/la-lupa/arte/` (37 MB). La descarga completa para jugar sin internet ronda los 40 MB (10/11).
- Los datos de menores (fichas de avatar) van **directamente en el chat de ChatGPT**, nunca por GitHub (`arte/AVATARES-ALUMNADO.md`).

### 1.6 Lo que espera de la documentación

- `PLAN.md`: fases, estado con casillas, tabla de decisiones con fecha e «ideas para más adelante».
- `BITACORA.md`: «qué pidió, qué le gustó, qué no y por qué», sesión a sesión, con sus frases literales. Cabecera del archivo: «para que **nadie tenga que recordarlo**».
- Cada investigación en `docs/investigacion/`, un tema por archivo, con resumen de 3-5 líneas al principio (`docs/README.md`).
- Documentos de propuesta con una sección final de **decisiones para Pablo** numeradas (`DISEÑO.md` §9, `LIBRETA.md`, `EXPLORACION.md`, `academia-actividades.md` §7).

---

## 2. Errores ya cometidos y la regla que se deriva

### 2.1 Por qué fracasó exactamente la v1 de La Lupa

`docs/investigacion/sherlock-ort-experiencia.md` lo resume así: «El prototipo v1 de La Lupa era un formulario con decorado: tenía la mecánica, pero no esta experiencia». La investigación previa había descrito los **retos** de Sherlock Ort, pero su fuerza estaba en la **puesta en escena**.

| Ingrediente | Lo que tenía el referente | Lo que tenía la v1 |
|---|---|---|
| Pantalla | Escena a pantalla completa, ilustrada | Tarjeta blanca de aplicación con panel lateral |
| Ritmo | Texto que se revela despacio, una idea por pantalla | Todo a la vez en una pantalla larga |
| Personajes | Grandes y con expresión | Emoji pequeño en un círculo |
| El reto | Es la propia imagen (palabras en una silueta, en un volcán) | Texto en una caja con botones |
| Resultado | Pantalla completa, frase de marca, humor | Aviso pequeño abajo |
| Elementos de juego | Carpeta, lupa, candado | Botones de interfaz («Pedir pista») |

Además, la investigación documental tenía un dato equivocado (decía que no había licencia y era CC BY-NC), que solo se corrigió al abrir el original.

**Regla para el juego nuevo:** un juego de gestión se juzga por lo que se siente al tocar el mapa (colocar un edificio, ver crecer la barra, recoger el recurso). Si el primer prototipo es un panel con tablas y botones, repetirá el error. El primer entregable debe ser **una escena del colegio a pantalla completa con un bucle jugable de un minuto**, hecha después de jugar de verdad dos o tres referentes.

### 2.2 Tabla de errores y reglas

| # | Error (fecha) | Qué pasó | Regla para el juego nuevo |
|---|---|---|---|
| 1 | Diseñar desde un resumen (3/11) | v1 descartada | Jugar los referentes y dejarlo por escrito antes de diseñar (ya es regla del `CLAUDE.md` raíz) |
| 2 | Estilo «ñoño» (3/11) | Hubo que cambiar el estilo entero | Enseñar 2-3 muestras de estilo y que Pablo elija antes de encargar lotes. Ojo: el alumnado nuevo tiene 8-10 años, no 10-12; el tono hay que volver a preguntarlo |
| 3 | Perder el papel al digitalizar (4/11) | Se había eliminado la libreta, «la gracia» del original | Decidir desde el principio qué se hace en el cuaderno y cómo lo ve el maestro |
| 4 | Números o letras dibujados en el arte (3/11) | El candado de `caja-musica` traía cifras que contradecían el caso | Regla «sin texto ni números en la imagen» y revisión a mano de cada entrega. En un juego de mates es crítico: precios, relojes, reglas graduadas y cantidades los pone siempre el juego, no el dibujo |
| 5 | Transparencias rotas (4/11) | 5 imágenes con halo gris o naranja | Pedir «fondo totalmente transparente, sin halo». Mejor repetir la imagen que recortarla con `rembg` |
| 6 | Voltear personajes (4/11) | La pulsera de Bruno cambió de muñeca y rompía una pista | Campo `mira` y `no_voltear` en el catálogo; no reflejar imágenes con detalles asimétricos |
| 7 | Fotos con menores (4/11) | Pablo mandó fotos de referencia y en algunas salían niños | No se guardan ni se reenvían; el encargo lleva solo descripción en texto |
| 8 | Subagentes pisándose (4/11) | Varios escribiendo los mismos archivos compartidos | Cada subagente escribe solo su archivo y deja lo compartido en `datos/pendiente/`; después se fusiona con un script |
| 9 | Contenido con errores de fondo (9/11) | Reglas con «siempre» falsos, huecos con dos soluciones válidas, incoherencias de la historia, palabras demasiado raras, una pregunta que delataba la respuesta | Pasar un **corrector** (subagente con encargo fijo) además del validador. En mates: enunciados con una sola respuesta, datos realistas, unidades, divisiones exactas cuando toque, sin resultados negativos ni decimales fuera de curso |
| 10 | Partida a medias perdida (9/11) | Salir, recargar o quedarse sin batería borraba el caso | Guardar al entrar en cada pantalla. En un juego con temporizadores es todavía más importante: el estado de la ciudad debe sobrevivir a cualquier cierre |
| 11 | Rejugar bajaba la nota (9/11) | Contaba el último intento | Cuenta el mejor intento; lo ganado no se pierde |
| 12 | Todo abierto desde el principio (9/11) | Se podía jugar el final sin pasar por lo anterior | Orden cerrado por defecto y ajuste para abrirlo (`ajustes.orden`) |
| 13 | Modo sin internet que no guardaba el código (9/11) | Fallaba en silencio; solo funcionaba tras «Descargar todo» | Probar el modo sin red de verdad (cortando la red) y en la web publicada |
| 14 | Almacenamiento lleno sin aviso (9/11) | El progreso se perdía sin que nadie lo supiera | `guardar()` devuelve `false` y saca un aviso fijo; copia de seguridad en archivo; registros con límite (últimas 20 rondas) |
| 15 | Llamadas a Google Fonts (9/11) | El dispositivo del alumno contactaba con un tercero | Fuentes en el repo (`fuentes/*.woff2`). Ninguna petición a terceros |
| 16 | Segundo alumno del mismo dispositivo sin puntuar (9/11) | El estado de un intento se guardaba en los datos compartidos del caso | El estado de la partida vive en el perfil, nunca en los datos |
| 17 | Móvil en vertical en blanco (9/11) | El escenario 16:9 no se veía | Aviso «gira el móvil». Para un juego de gestión que se jugará en casa con el móvil, decidir la orientación al principio |
| 18 | Un botón tapaba otro (9/11) | El botón de sonido tapaba «Zona maestro/a»; no se vio porque el sonido se apaga en las pruebas automáticas | Probar también con las opciones que las pruebas automáticas desactivan |
| 19 | Nube que perdía datos (9/11) | La cola se vaciaba sin confirmación; el progreso se sustituía entero; filas duplicadas; «007» pasaba a número; la hoja interpretaba fórmulas | Protocolo 2 de `nube.js`: confirmar, fusionar por `id`, envíos idempotentes, celdas seguras, validar lo que baja |
| 20 | Umbral de subida de nivel mal calculado (9/11) | El «80 %» exigía rondas perfectas en un ejercicio y regalaba aciertos en otro | Una sola función (`rondaSuperada`) y pruebas con rondas cortas y largas |
| 21 | Temporizadores y dobles pulsaciones (9/11) | Pintaban sobre otra pantalla o cerraban la ronda dos veces | Todo temporizador ligado a su partida (`luegoAca`). Un juego de gestión está lleno de temporizadores: es el riesgo técnico n.º 1 |
| 22 | Dianas táctiles pequeñas y temblor al pasar el ratón (4/11 y 9/11) | Cartas imposibles de pulsar; teclas pequeñas | Dianas grandes; nada que se mueva bajo el cursor |
| 23 | Tareas sin contexto (19/11) | El alumno no sabía qué hacer ni qué escribir | Ejemplo resuelto antes de la ronda, sin puntuación; instrucciones concretas; ayuda «?» que no consume pistas |
| 24 | Rama de trabajo muy por delante de `main` (9/11) | Pages enseñaba la versión antigua | Pull requests frecuentes; avisar de la caché de 10 minutos |
| 25 | Documentos desfasados (visto hoy) | En `PLAN.md` siguen sin marcar «Arte de los casos 5-10» y «Arte del lote 7», integrados según la bitácora; `apps/README.md` dice que La Lupa es «Prototipo (caso 1)»; `DISEÑO.md` sigue titulado «Diseño v1»; el `CLAUDE.md` de La Lupa pesa 19 KB cuando la plantilla pide que sea corto | Separar en `PLAN.md` el **estado actual** del **historial**; `DISEÑO.md` vivo; `CLAUDE.md` corto con enlaces a documentos por sistema |
| 26 | Seguridad de la nube sin cerrar (9/11) | Con el alias basta para bajarse la ficha de otro; el código de aula no es una contraseña | No usar la nube con alumnado real hasta tener código de recuperación por alumno y probarla con un Apps Script de verdad (`NUBE.md`) |

---

## 3. Sistemas ya construidos que se pueden reutilizar o imitar

Todo está en `apps/la-lupa/` salvo que se indique. «Adaptación»: **baja** = copiar y cambiar prefijo y textos; **media** = misma estructura con datos y reglas nuevas; **alta** = solo sirve la idea.

| Sistema | Archivo | Qué hace | Adaptación |
|---|---|---|---|
| **Escenario escalado 1280×720** | `motor.js` (l. 11 y 67-74), `styles.css` | Un `div` de 1280×720 centrado con `transform: scale(min(ancho/1280, alto/720))`. Todo el CSS va en px del escenario. Bloquea el scroll interno al dar foco a un campo | Baja. Sirve para el mapa del colegio. Decidir antes si el mapa es más grande que la pantalla (desplazamiento y zoom no existen) y qué pasa en vertical |
| **Utilidades y guardado seguro** | `motor.js` (l. 9-55) | `PREFIJO`, `guardar()` con aviso si falla, `cargar()`, `sanearPerfiles`, escucha de `storage` entre pestañas, `esc()` | Baja |
| **Motor de escenas** | `motor.js`, `escenas.js` (`ESCENAS.<tipo>`, 17 tipos) | Fondo, personaje, objeto, texto que se escribe solo, HUD, ventanas y pantallas de «¡Pista conseguida!» | Media. Vale para la historia, los encargos y los momentos de resultado. Los tipos `pregunta`, `escribe`, `ordena`, `clasifica` y `huecos` son reutilizables con contenido de mates |
| **Repaso espaciado** | `academia.js` (`INTERVALOS`, l. 51; `actualizarCola`, l. 123-143) | Cola por alumno. Lo fallado entra con intervalo 1; cada acierto «cuando toca» lo pasa a 3, 7, 15 y 30 **sesiones** (no días); un fallo lo devuelve al principio; al superar el último pasa a «archivadas». Guarda una pista para poder resolver la ficha | Media. Hoy solo admite eventos del criterio 5.1 con `palabra`. Hay que generalizar la clave a «elemento de repaso» (hecho numérico `7×8`, tipo de problema, procedimiento) |
| **Turno de hoy** | `academia.js` (patio) y `docs/investigacion/academia-actividades.md` §2.4 | Propone 3 actividades: 40 % repaso de la cola, 40 % lo último trabajado, 20 % sorpresa | Media. Encaja como «tarea del día» que da recursos extra |
| **Niveles bronce-plata-oro-diamante** | `academia.js` (l. 17-50 y `rondaSuperada`, l. 422) | Nivel por alumno y ejercicio. Se sube con 2 rondas seguidas superadas (un fallo de cada cinco como máximo, al menos uno). `segunNivel([…])` y `porNivel(lista)` adaptan cada ejercicio. Multiplicador de puntos 1, 1,25, 1,5 y 2 | Baja-media. Es justo lo que pidió Pablo. El multiplicador sirve para la economía: más nivel, más recursos |
| **Tope diario** | `academia.js` (`TOPE_DIARIO = 150`, l. 52 y 452) | Limita los puntos de entrenamiento por día | Baja. Imprescindible si resolver mates da recursos |
| **Salas y actividades enchufables** | `academia.js` (`SALAS`, `ACTIVIDADES`, `nuevaActividad`, l. 240), `salas/<id>.js` + `.css` | Cada sala en su archivo; ejercicios extra con `nuevaActividad(sala, meta, fn)`; menú de ejercicios al entrar | Media. Patrón directo: edificio del colegio = sala de práctica de un bloque de mates |
| **Preparación antes de la prueba** | `preparacion.js` | Ruta de 5 pasos (descubre → apuntes → 2 prácticas → dictado). Ajuste: obligatoria, opcional o no | Media. Equivale a «prepárate antes del examen o del jefe» |
| **Encargos por rango** | `encargos.js` (71 líneas), `datos/encargos.json` | Buzón con misiones secundarias que se abren por rango; las cerradas se ven como sobres lacrados | Baja-media. Son los «pedidos» clásicos de un juego de gestión (el comedor necesita…, la biblioteca pide…) |
| **Rangos y puntos** | `motor.js` (`RANGOS`, `puntosResultado`, l. 193-203) | 5 rangos (0, 300, 800, 1500 y 2500 puntos); +50 de «aura» por no pedir pistas; puntos por libreta sellada | Baja |
| **Zona del maestro** | `app.js` (`pedirPin`, l. 327; `vistaMaestro`, l. 349) | Página normal fuera del escenario: ajustes del aula, evaluación inicial, imprimibles, resultados, qué cuenta para nota, sin internet, copia de seguridad, modo revisión, PIN | Media. Faltan las misiones, los exámenes y el límite de curso de Multiplicópolis (§4) |
| **Evaluación por criterios** | `motor.js` (registro y notas), `app.js` (`fuentesNota`, `notasPorAlumno`, l. 454-473) | Cada reto registra aciertos e intentos por criterio. Nota = aciertos / intentos × 10 (mínimo 1); solo cuenta el primer intento; escala IN/SU/BI/NT/SB; código con `.a` o `.b` según el curso | Media. Cambiar la tabla `NOMBRE_CRITERIO` por los criterios de Matemáticas y revisar los sufijos por curso para 3.º y 4.º (no verificado cuáles son) |
| **Exportación para Séneca** | `app.js` (`htmlNotasFinales`, `activarNotasFinales`, l. 475-516; `exportarCSV`, l. 520) | Tabla por n.º de lista, una columna por criterio, nota entera 1-10, botón 📋 que copia la columna, CSV con `;` y BOM, filtro por fechas, `celdaSegura` contra fórmulas | Baja. Séneca no importa archivos ni tiene API (`docs/investigacion/seneca-exportacion.md`); esto es lo máximo que se puede hacer hoy |
| **Evaluación inicial** | Caso con `"diagnostico": true`; tabla en la zona del maestro | Punto de partida por regla; no cuenta para nota | Media. Un «primer día de cole» que mida cálculo y problemas |
| **Nube v2** | `nube.js` (483 líneas), `backend/apps-script/la-lupa.gs`, `NUBE.md`, `backend/README.md` | Cola de referencias, envío confirmado, fusión por `id`, idempotente, validación de lo que baja, alias normalizado, reintentos | Media-alta. El estado de una ciudad se fusiona peor que una lista de resultados (dos dispositivos con edificios distintos). **Sin probar con un Apps Script real** |
| **Sin internet e instalable** | `sw.js` (60 líneas), `manifest.webmanifest`, `app.js` (`archivosDelJuego`, l. 543) | Código y datos: primero la red con límite de 4 s. Imágenes y fuentes: primero lo guardado. «Descargar todo» desde la zona del maestro. Pantalla completa | Baja. Cambiar el nombre de la caché y la lista de archivos |
| **Partida a medias y copia de seguridad** | `app.js` (`guardarPartida`, l. 161; `htmlCopia`, l. 589) | Guarda al entrar en cada escena; descarga y restaura todas las claves del prefijo | Baja para la copia. La ciudad necesita su propio guardado continuo |
| **Paquete de clase con avatares** | `clase.js` (84 líneas), `herramientas/paquete_clase.py`, `arte/AVATARES-ALUMNADO.md` | Avatares del alumnado en un archivo privado que el maestro importa en cada dispositivo (IndexedDB). Nunca va al repo (`.gitignore`) | Baja. En un juego de colegio el avatar puede ser el alumno paseando por su cole |
| **Imprimibles** | `imprimibles/*.html` | Libreta, apuntes, ficha de aspirante y autorización de familias, generados desde los datos | Media. Fichas de problemas, apuntes de mates y autorización |
| **Libreta de papel y sello** | `LIBRETA.md`, escena `apunta`, `sellar()` en `app.js` (l. 306) | Momentos «¡Apúntalo!»; el maestro sella con una rúbrica de 4 puntos y un código. Premia, no bloquea | Media. En mates: el cuaderno con las operaciones y el planteamiento del problema |
| **Ayuda contextual «?»** | `ayuda.js` (80 líneas) | Texto de ayuda por pantalla y por tipo de escena; no consume pistas | Baja |
| **Sonido común** | `shared/sonido.js`, `shared/laboratorio-sonido.html`, `apps/la-lupa/sonido.js`, `SONIDO.md` | Música, ambientes y efectos sintetizados con Web Audio, sin archivos. Se engancha envolviendo funciones, sin tocar el juego. Laboratorio para escuchar y votar | Baja para el motor (ya es común). Media para los catálogos: faltan músicas y efectos de colegio y construcción |
| **Validadores de datos** | `herramientas/validar_casos.py`, `validar_academia.py` y 10 más | Un validador por banco: coherencia interna, imágenes, códigos, programación | Media. La idea se copia; las reglas son nuevas (resultado único, rango numérico por curso, unidades) |
| **Jugador automático** | `herramientas/jugar_caso.js` (Playwright) | Juega un caso entero «perfecto» o «con fallos»; avisa de textos fuera de pantalla y errores de JS; guarda capturas | Media-alta. Un simulador que juegue 30 días de partida sirve además para equilibrar la economía |
| **Cadena de arte** | `datos/arte.json`, `herramientas/encargo_arte.py`, `integrar_arte.py`, `arte/ENCARGO.md`, `arte/entrega/`, `AGENTS.md` | Catálogo con `prompt`, `_estilo` y `_formato` → encargo generado → GPT entrega PNG → conversión a `.webp` y marca `listo`. Mientras no hay imagen, el motor dibuja un hueco marcado | Baja. Es la «zona para pasar trabajo al creador de imágenes» que pide Pablo |
| **Fuentes propias** | `fuentes/` (5 `.woff2`) | Sin llamadas a Google Fonts | Baja |
| **Trabajo con subagentes** | `datos/pendiente/`, `herramientas/fusionar_pendientes.py`; encargo del corrector en `BITACORA.md` (9/11) | Escritura en paralelo sin pisarse y revisión por correctores | Baja |
| **Programación por curso en un solo archivo** | `datos/programacion.json` | «Qué va en qué curso, trimestre y orden. Es lo único que se cambia para adaptarse a una programación» | Baja. Clave para subir a 3.er ciclo y bajar a 1.er ciclo sin tocar código |

Formatos de arte que ya funcionan (`arte.json`, `_formato`): fondos 1920×1080 sin personajes; personajes 1024×1536 con fondo transparente y varias expresiones; objetos 1024×1024 con fondo transparente. Regla de fondos: de 8 a 12 cosas reconocibles y separadas, para poder tocarlas.

**Ojo con la propiedad del código común.** `shared/README.md` dice que algo pasa a `shared/` solo cuando lo necesitan dos juegos. Con el juego nuevo, varios módulos cumplirán la condición (guardado seguro, zona del maestro, exportación para Séneca, service worker, cadena de arte). La decisión es copiar primero y extraer después, o extraer ya: copiar es más rápido y no arriesga La Lupa, que no tiene pruebas automáticas de todo.

---

## 4. Del juego de multiplicar: qué sobrevive

Advertencia previa (`docs/mudanza-multiplicar/README.md`, 28/11): el juego se muda a su propio repo, Pablo lo considera **un borrador** y el juego nuevo no se basa en él. El juego nuevo **no puede usar el prefijo `multiplicopolis-`** de `localStorage` (los dos repos comparten dominio en GitHub Pages) ni el `app: "multiplicopolis"` del backend. Lo que sigue son ideas que merece la pena reescribir, no código que copiar.

### 4.1 Cómo está definido su currículo 1.º-6.º

`apps/multiplicopolis/app.js`, constante `CURRICULUM` (l. 30-97). Cada curso es un «mundo» con `levels[]` y un `boss`; cada nivel lleva un `spec` declarativo. Un mundo se abre al vencer al jefe del anterior; un nivel, al sacar al menos una estrella en el anterior.

| Curso | Mundo | Niveles | Jefe |
|---|---|---|---|
| 1.º | Plaza de los Grupos | Grupos iguales (`concept/repeat`) · Cuenta de 2 en 2 (`concept/skip`) · El doble (`concept/double`) · Tabla del 2 · Tabla del 10 | Tablas 2 y 10, modos normal, elige y verdadero/falso |
| 2.º | Mercado de las Tablas | Tablas del 5, 3 y 4 · Conmutativa (factor perdido y verdadero/falso) · Mezcla fácil | Tablas 2, 3, 4, 5 y 10 |
| 3.º | Fábrica de Productos | Tablas del 6, 7, 8 y 9 · Todas las tablas · 2 cifras × 1 sin llevar · 2 cifras × 1 con llevadas · 3 cifras × 1 (los tres en columna paso a paso) | Mixto: tablas 6-9 y 3 cifras × 1 con solo resultado |
| 4.º | Torre de las Decenas | × 10, 100 y 1000 · 2 × 2 cifras (paso a paso) · 3 × 2 cifras (paso a paso) · Velocidad 2 × 2 (solo resultado) | 3 × 2 cifras, solo resultado |
| 5.º | Puerto de las Centenas | 3 × 3 cifras · Con ceros intermedios · Decimal × natural · Velocidad multicifra | 3 × 3 cifras, solo resultado |
| 6.º | Cima de Multiplicópolis | Decimal × decimal · Números grandes (4 cifras × 2-3) · Reto experto | 4 × 3 cifras, solo resultado |

Total: 29 niveles y 6 jefes; 3 estrellas por nodo (≥ 90 % tres, ≥ 70 % dos, ≥ 50 % una).

Forma del `spec`:

| `kind` | Campos | Genera |
|---|---|---|
| `fact` | `tables[]`, `modes[]`, `rounds` | Hecho de tabla `a × b` con b de 1 a 12 |
| `concept` | `sub` (`repeat`, `skip`, `double`), `max` o `step`, `rounds` | Iniciación: grupos de fichas, serie de n en n, doble |
| `column` | `aDigits[min,max]`, `bDigits`, `carry` (true/false), `zeroMid`, `power10`, `decimalsA`, `decimalsB`, `render` (`step` o `result`), `rounds` | Multiplicación en columna, guiada o solo resultado |
| `mixed` | `parts[]` de los anteriores, `rounds` | Mezcla (jefes) |

Modos de un `fact` (`makeQuestion`, l. 235): `normal` (escribir el resultado), `reverse` (factor perdido: `? × 7 = 56`), `choice` (4 opciones con distractores de tablas vecinas: `ans+a`, `ans−b`, `ans+10`, `ans−a`) y `truefalse`.

**Límite importante:** ningún nivel está ligado a saberes ni a criterios del currículo oficial (en `app.js` no aparece ningún código `MAT.` ni la palabra «criterio»). La asignación a cursos es una convención del borrador (no verificada contra la Orden de 30 de mayo de 2023). El juego nuevo debe invertir el orden: primero el saber y el criterio, y de ahí el nivel.

### 4.2 Qué merece sobrevivir en el modo Entrenamiento

| Idea | Dónde está | Por qué vale | Qué cambiar |
|---|---|---|---|
| **Niveles declarados como datos** (`spec` con `kind` y `render`) | `CURRICULUM`, `makeProblem` (l. 227) | Añadir un nivel es añadir una línea; misiones y exámenes reutilizan el mismo `spec` | Pasarlo a JSON, con `saber`, `criterio` y `curso`; un generador por `kind` para todos los bloques (sumas, restas, divisiones, fracciones, medida, geometría…) |
| **Control de dificultad en el generador** | `needRegen`, `genColumnOperands` (l. 202-218) | Garantiza «sin llevadas» o «con alguna llevada» regenerando operandos | Generalizar: restricciones declaradas por nivel (con o sin llevadas, división exacta, cero intermedio) |
| **Columna paso a paso por 1 cifra** | `columnSteps`, `renderColumnStep1`, `activateColCell` (l. 304-329) | Casilla a casilla de derecha a izquierda, con casilla propia para la **llevada** encima de la columna siguiente; corrige cada cifra al momento; marca `hadError` | Es la mejor pieza del borrador. Ampliar a suma, resta con llevadas y división |
| **Columna por varias cifras** | `renderColumnStepN` (l. 330-358) | Pide cada producto parcial y luego la suma | Hoy el parcial se escribe entero, no cifra a cifra, y no enseña el desplazamiento. Rehacer |
| **Laboratorio de la columna** | `runColumnLab`, `solvedColumnHTML` (l. 399-415) | El alumno escribe dos números y ve la operación resuelta con sus llevadas | Buena base para «explicación y aprendizaje» y para los apuntes |
| **Paso a paso y después solo resultado** | `render: "step"` → `"result"` | Retira el andamio dentro del mismo contenido | Encaja con bronce-plata-oro-diamante: guiado → menos ayuda → solo resultado → con tiempo |
| **Iniciación con representación** | `makeConcept` (l. 220-226) | Grupos iguales con fichas, contar de n en n, doble | Conservar la idea para bajar a 1.er ciclo |
| **Jefe que mezcla** | `kind: "mixed"` | Evaluación acumulativa al final de cada mundo | Puede ser la «prueba» tras la preparación |
| **Misión del día por grupo** | `saveMission`, `renderMission` (l. 167 y 437) | El maestro fija título, contenido y n.º de preguntas; da XP doble | En el juego nuevo: la tarea del maestro da recursos extra. Una misión por grupo es poco: permitir varias y con fechas |
| **Exámenes del maestro** | `createExam`, `renderExamTab`, `finishGame` (l. 190, 367 y 439) | Por grupo; un solo intento; nota sobre 10; sin XP; sin música | Añadir criterio, que se pueda repetir si el maestro quiere y que entre en la tabla para Séneca |
| **Límite de curso por grupo** | `limits`, `courseUnlocked`, `renderLimits` (l. 169 y 418) | El maestro decide hasta qué curso llega cada grupo («🚧 Aún no desbloqueado por tu maestro/a») | Imprescindible para un juego que cubre 1.º a 6.º |
| **Registro de errores por hecho** | `s.mistakes{"7x8": n}` (l. 367), `renderReview`, «Practicar mis errores» | Sube con cada fallo y baja con cada acierto | Sustituir por la cola de repaso espaciado de La Lupa con la clave `7x8`. Hoy los errores en columna no se registran |
| **Dominio por tabla** | `updateMastery` (l. 369): % de acierto en las últimas 30 respuestas de cada tabla | Barras de dominio para el alumno y «radar» de alertas para el maestro (dominio < 50 %) | Generalizar a dominio por saber |
| **Mapa de calor del maestro** | `renderHeat` (l. 421-425) | Tabla alumno × curso con el % de estrellas y 4 colores (≥ 70, ≥ 30, > 0, nada) | Ojo: **no es un mapa de errores**, es de progreso. El de errores (alumno × hecho o alumno × saber) está por hacer y sería más útil |
| **Estrellas, XP, rangos e insignias** | `finishGame`, `RANKS` (5 rangos: 0, 200, 500, 950 y 1500 XP), `BADGES` (12) | XP = aciertos × 8 (× 2 en misión, 0 en examen); avatares que se abren con XP | Unificar con rangos y lupas de La Lupa. En el juego nuevo la recompensa principal son los recursos |
| **Modo accesible y modo tranquilo** | `settings.accessible`, `settings.quiet` (l. 149) | Ajustes de aula para letra grande y menos estímulos | Conservar |
| **Ficha imprimible** | `makeWorksheet` (l. 443) | Hoja de una tabla desordenada | Mejor el patrón de `imprimibles/` de La Lupa |
| **Estudiar la tabla** | `renderStudy` (l. 185): ver, ocultar resultados o «n grupos de m» | Consulta antes de practicar | Va con los apuntes |

No merece sobrevivir: el podio semanal con nombres (`renderPodium`, l. 188; comparación pública entre compañeros), el inicio de sesión con `prompt()`, toda la sincronización y el estilo de una función por línea.

### 4.3 Problemas conocidos que no deben heredarse

Comprobados en `apps/multiplicopolis/app.js`:

| Problema | Dónde | Regla para el juego nuevo |
|---|---|---|
| **PIN del maestro escrito en el código** de un repo público | `TEACHER_PIN`, l. 6; se compara en `requestTeacher`, l. 162 | Ningún secreto en el repo. El PIN lo pone el maestro en el dispositivo. Aun así, un PIN en `localStorage` es una barrera de cortesía, no seguridad: nada sensible puede depender de él |
| **URL del backend escrita en el código** | `DEFAULT_BACKEND_URL`, l. 5 | La URL se configura en la zona del maestro. Con la URL, cualquiera puede escribir en la hoja |
| **Contraseñas del alumnado en claro** | `studentBase` (l. 132); se muestran en la tabla del maestro (l. 435 y 442) y se piden con `prompt()` (l. 157) | Sin contraseñas. Alias y, si hay nube, un código de recuperación que no sea un secreto personal |
| **La contraseña y el nombre viajan a Google** | `enqueue("student", s)` (l. 156) envía el objeto entero, con `password`; los intentos y las notas llevan `name` | Solo alias; lista cerrada de campos que salen del dispositivo (como `resultadoNube`) |
| **Nombres reales** | Los perfiles piden «nombre» y los CSV salen con `alumno` | Alias siempre; la correspondencia con el alumno, fuera del juego (n.º de lista) |
| **POST sin confirmación** | `post()` con `mode: "no-cors"` (l. 447); `syncQueue` vacía la cola en cuanto `fetch` no falla (l. 448) | Protocolo 2: la cola solo se vacía con `{ ok: true }` |
| **El progreso de la nube sustituye al local** | `mergeProgress` (l. 430): gana el `updatedAt` más reciente y se reemplazan `levels`, `mistakes` y `xp` | Fusionar por `id`, nunca sustituir |
| **Historial sin límite** | `s.attempts.push(attempt)` con todas las respuestas (l. 367) | Límites y resumen (La Lupa guarda el detalle de las últimas 20 rondas) |
| **Opciones que no hacen nada** | El modo «Reto rápido» (`speed`) está en la lista `MODES` pero `makeQuestion` no lo trata; la casilla «Activar tiempo límite» del examen se guarda (`timer`) y no se usa en ningún sitio | No enseñar opciones sin implementar. Revisar con una búsqueda cada ajuste nuevo |
| **Sin pruebas y código ilegible** | Una función por línea, líneas de hasta 1641 caracteres, 58 KB en un archivo | Archivos por sistema, funciones legibles, validadores y jugador automático |
| **Código en inglés** | Identificadores en inglés (`students`, `makeProblem`) | La regla del repo es español en código, comentarios e interfaz |

---

## 5. Convenciones del repo que el juego nuevo debe cumplir

De `CLAUDE.md` (raíz), `apps/README.md`, `shared/README.md`, `docs/README.md`, `backend/README.md` y `AGENTS.md`.

1. Carpeta `apps/<nombre>/` en minúsculas, sin tildes ni espacios, **autocontenida**, con su propio `CLAUDE.md` corto.
2. Web estática: HTML + JS vanilla + CSS. Sin build, sin npm, sin dependencias. Rutas **relativas**. Funciona en GitHub Pages (`.nojekyll` ya está en la raíz).
3. Todo en **español**: código, comentarios, commits y textos de la interfaz.
4. Prefijo propio en `localStorage` (`<nombre>-`). **No puede ser `multiplicopolis-`** ni `lalupa-`. Si usa `shared/sonido.js`, el prefijo de sonido se pasa en `Sonido.iniciar({prefijo})`.
5. Si sincroniza, envía `app: "<nombre>"` y sigue el protocolo 2 (`backend/README.md`), con su propio `.gs` en `backend/apps-script/`.
6. Alumnado menor de edad: **ningún dato personal real en el repo**, ni en issues, ni en Artifacts. Alias en vez de nombres. Los paquetes de clase están bloqueados en `.gitignore` (`apps/*/privado/`, `*.lalupa-clase.json`: el juego nuevo necesita su propia línea).
7. Ninguna petición a terceros desde el dispositivo del alumno (fuentes, analítica, CDN).
8. Algo pasa a `shared/` solo cuando lo necesitan **dos o más juegos**; cada módulo común lleva una línea con su API en `shared/README.md`.
9. Los archivos grandes se leen por trozos con el mapa del `CLAUDE.md`; nada de barridos de todo el repo. Cada sesión trabaja en una sola cosa.
10. `docs/investigacion/`: un tema por archivo, con resumen de 3-5 líneas al principio, y una fila en `docs/README.md`.
11. Decisiones en el `PLAN.md` del juego y contexto en su `BITACORA.md`, actualizados al terminar cada tarea importante.
12. Probar un referente de verdad antes de diseñar a partir de él.
13. Resultados para Pablo como Artifact o con capturas (revisa desde el móvil).
14. El arte lo hace GPT: encargo escrito en el repo, entrega solo en `arte/entrega/` y en ramas `gpt/<lote>` que no se fusionan, con manifiesto SHA-256. `AGENTS.md` necesita un apartado para el juego nuevo.
15. Prueba local: `node .claude/serve.js` y `http://localhost:4321/apps/<nombre>/`. Publicación: pull request a `main` con el visto bueno de Pablo.
16. Al añadir el juego: una fila en la tabla del `CLAUDE.md` raíz («una línea, no más») y otra en `apps/README.md`.
17. Toda actividad funciona **sin sonido** y **sin micrófono**. El sonido es un extra que el maestro activa.

---

## 6. Plantilla recomendada de documentos del juego nuevo

Lo que funcionó en La Lupa, con los ajustes que evitan el desfase del error n.º 25.

| Documento | Para qué | Contenido mínimo | Cuándo se actualiza |
|---|---|---|---|
| `CLAUDE.md` | Lo que una sesión lee antes de tocar el juego. **Una pantalla, no 19 KB** | Qué es en 3 líneas · «Lee primero `PLAN.md`» · tabla de archivos con una línea cada uno · datos (claves de `localStorage`, forma de los objetos) · reglas que no se pueden romper (privacidad, sin sonido, prefijo) · cómo probar · enlaces a los documentos por sistema | Al añadir o mover un archivo |
| `PLAN.md` | Estado y decisiones | **Estado actual** (10 líneas: qué hay jugable, qué se está haciendo, qué espera a Pablo) · fases con casillas · **tabla de decisiones con fecha** · pendientes de decisión, numerados · ideas para más adelante | Al cerrar cada tarea; las casillas se repasan enteras, no solo se añaden |
| `BITACORA.md` | Lo hablado con Pablo, por fecha | Qué pidió (con su frase literal entre comillas), qué le gustó, qué no y por qué, qué se hizo, qué queda pendiente de él. Nunca nombres ni datos del alumnado | Al terminar cada tarea importante |
| `DISEÑO.md` | Diseño vigente del juego (vivo, no «v1») | Pilares · bucle de juego · recursos y edificios · relación mates ↔ economía · modo Entrenamiento · progresión por curso · principios didácticos con su porqué · qué cambia entre ciclos | Cuando cambia una decisión de diseño |
| `ECONOMIA.md` | Números del juego | Tabla de recursos, costes, tiempos, recompensas por actividad y nivel, topes diarios. Generada o validada desde los datos | Con cada reequilibrio |
| `CURRICULO.md` (o `datos/programacion.json` + un resumen) | Qué saber y qué criterio trabaja cada actividad, por curso y trimestre | Tabla saber → actividades → criterio; huecos sin cubrir | Al añadir actividades o cambiar de ciclo |
| `MUNDO.md` | Biblia del mundo (equivale a `TEMPORADA-1.md`) | El colegio, sus zonas, personajes, tono, humor, historia del curso y guiños | Al escribir historia |
| `CUADERNO.md` | Uso del cuaderno de papel (equivale a `LIBRETA.md`) | Qué se apunta, cuándo y cómo lo valora el maestro | Si se decide usar papel |
| `NUBE.md` | Sincronización opcional | Estado («no usar con alumnado real hasta…»), qué sale del dispositivo y qué no, puesta en marcha, comprobaciones pendientes | Con cada cambio de protocolo |
| `SONIDO.md` | Catálogo de puntos donde suena algo | Lugar → música y fondo; efectos; pendientes | Al añadir pantallas |
| `arte/ENCARGO.md` | Pedido para GPT. **Generado**, no se edita a mano | Estilo común, reglas, formatos, lista de pendientes con nombre exacto de archivo, imágenes ya aprobadas como referencia, «Notas del ilustrador» | Lo regenera el script desde `datos/arte.json` |
| `arte/ESTILO.md` | Biblia visual | Paleta, proporciones, muestras aprobadas por Pablo, lo que no se quiere | Tras cada aprobación |
| `arte/AVATARES-ALUMNADO.md` | Procedimiento con datos de menores | Proceso, privacidad y encargo tipo | Si se hacen avatares |
| `herramientas/` | Validadores, encargo e integración de arte, jugador o simulador automático | Cada script con su uso en la cabecera | Al añadir bancos |
| `docs/investigacion/*.md` | Investigaciones | Un tema por archivo, resumen al principio, fila en `docs/README.md` | Al investigar |

Secciones fijas que conviene copiar tal cual: en los documentos de propuesta, **«Decisiones para Pablo»** numeradas y con opción recomendada; en `CLAUDE.md`, **«Cómo crear un/a … nuevo/a»** paso a paso (regla → datos → arte → validador → prueba automática → revisión de Pablo) y **«Varios a la vez (subagentes)»**.

---

## Implicaciones para el juego

1. **Empezar por una escena jugable, no por un panel.** Primer entregable: el patio o el plano del colegio a pantalla completa con un bucle de un minuto (construir, esperar, resolver una actividad, recoger). Enseñárselo a Pablo como Artifact o con capturas de móvil.
2. **Jugar antes dos o tres referentes de gestión** y dejar escrito cómo se sienten (como `sherlock-ort-experiencia.md`), no solo qué mecánicas tienen.
3. **Decidir la orientación y el dispositivo antes de dibujar nada.** El escenario 1280×720 es apaisado y en móvil vertical solo muestra «gira el móvil». Un juego de gestión que se jugará en casa con el móvil puede necesitar otra cosa.
4. **Partir del código de La Lupa para la infraestructura** (`motor.js` l. 9-74, `sw.js`, `nube.js`, `clase.js`, `ayuda.js`, zona del maestro y exportación de `app.js`), con prefijo nuevo. No partir de `apps/multiplicopolis/app.js`.
5. **Definir las actividades como datos** con `saber`, `criterio`, `curso`, `kind` y restricciones, al estilo del `spec` de Multiplicópolis pero en JSON y ligadas al currículo. Subir o bajar de ciclo debe ser cambiar `programacion.json`, no código.
6. **Reescribir la columna guiada** casilla a casilla con llevadas (la mejor pieza del borrador) y ampliarla a suma, resta, multiplicación por varias cifras y división.
7. **Cuatro niveles por actividad** (bronce, plata, oro, diamante), con subida a las 2 rondas superadas y `rondaSuperada` tal cual. Cada nivel cambia de verdad el ejercicio: más elementos, números mayores, menos ayuda y, al final, tiempo.
8. **Ligar la economía a los niveles y poner tope diario.** Multiplicador de recompensa por nivel (1 / 1,25 / 1,5 / 2) y un tope por día para que nadie se enriquezca repitiendo lo fácil.
9. **Repaso espaciado generalizado.** La cola de `academia.js` con clave genérica (hecho numérico, tipo de problema, procedimiento) e intervalos 1-3-7-15-30 sesiones. La «tarea del día» sale de la cola (40 % repaso, 40 % lo último, 20 % sorpresa).
10. **Explicación antes de la práctica.** Cada actividad con ejemplo resuelto que no puntúa, apuntes consultables en cualquier momento y ayuda «?».
11. **Nada bloquea por culpa del maestro.** Sellos, revisiones y exámenes premian o cuentan, pero la ciudad del alumno sigue funcionando.
12. **Registro por criterio desde la primera actividad** y zona del maestro con «qué cuenta para nota», periodo por fechas, n.º de lista, tabla para Séneca y botón de copiar columna.
13. **Recuperar del borrador las herramientas del maestro que La Lupa no tiene:** misión del día por grupo, exámenes, límite de curso por grupo y un mapa de calor (añadiendo el de errores por saber, que no existe).
14. **Guardado continuo y a prueba de cierres.** Guardar el estado de la ciudad en cada acción; calcular lo ocurrido «mientras no estabas» a partir de marcas de tiempo; aviso fijo si el dispositivo no guarda; copia de seguridad en archivo.
15. **Temporizadores ligados a su pantalla** (patrón `luegoAca`) y protección contra dobles pulsaciones en toda compra o cobro.
16. **Montar la cadena de arte el primer día:** `datos/arte.json` con `_estilo` y `_formato`, `herramientas/encargo_arte.py`, `arte/ENCARGO.md`, `arte/entrega/` y un apartado nuevo en `AGENTS.md`. Mientras no haya arte, huecos marcados.
17. **Aprobar el estilo con muestras antes del primer lote grande.** Pedir 3-5 imágenes de prueba en dos estilos y que Pablo elija. En cada encargo: sin texto ni números en la imagen, fondo totalmente transparente, de 8 a 12 objetos separados por fondo.
18. **Agrupar los encargos de arte por lotes grandes** (el cupo de GPT es semanal) y adelantar el arte que no depende de decisiones abiertas.
19. **Validador y corrector para todo el contenido.** Validador por banco y generador (respuesta única, rangos por curso, unidades, datos realistas) y un subagente corrector con encargo fijo antes de dar nada por bueno.
20. **Simulador automático de la economía** (heredero de `jugar_caso.js`): que juegue N días con distintos perfiles (acierta todo, falla mucho, no hace mates) y saque capturas y números.
21. **Sin nombres reales, sin contraseñas, sin secretos en el repo.** Alias, n.º de lista fuera del juego, PIN puesto por el maestro en el dispositivo, URL de la nube configurada en la zona del maestro.
22. **Nube opcional y con protocolo 2 desde el principio.** No ofrecerla con alumnado real hasta probarla con un Apps Script de verdad y tener código de recuperación por alumno. Pensar pronto cómo se fusionan dos copias de una misma ciudad.
23. **Sonido como extra, apagado por defecto,** con `shared/sonido.js` y catálogos nuevos de colegio y construcción; laboratorio para que Pablo vote.
24. **Decisiones por defecto convertidas en ajustes** de la zona del maestro (orden abierto o cerrado, preparación obligatoria u opcional, qué cuenta), para no parar el desarrollo esperando a Pablo.
25. **Documentación con estado separado del historial** y `CLAUDE.md` de una pantalla. Repasar las casillas de `PLAN.md` al cerrar cada sesión.

Qué evitar: un primer prototipo con aspecto de formulario; estética infantil sin consultarlo; opciones en pantalla que no hacen nada; clasificaciones públicas con nombres; cualquier petición a servidores de terceros; texto o cifras dentro de las imágenes; archivos de una función por línea; dar por probada una función que solo se ha probado con el sonido o la red en el estado por defecto.

---

## Dudas abiertas para Pablo

1. **Tono y estilo para 8-10 años.** En La Lupa rechazó lo «ñoño» y eligió anime de misterio para 10-12 años. ¿El colegio del juego nuevo sigue esa línea (más actual e impactante) o cambia para 3.º y 4.º?
2. **Móvil en casa.** ¿Se jugará sobre todo en apaisado (como La Lupa, que pide girar el móvil) o tiene que funcionar en vertical?
3. **¿Mismo universo que La Lupa?** ¿El colegio está en La Alameda y aparecen el director Robles (su avatar) y la antigua escuela, o es un mundo nuevo? ¿Quiere volver a salir él como personaje?
4. **Cuaderno de papel en mates.** En La Lupa fue central y con sello del maestro. ¿Aquí también (operaciones y planteamiento de problemas en el cuaderno), o el juego es todo en pantalla?
5. **Qué cuenta para nota.** ¿Vale el mismo esquema (el maestro marca qué cuenta; la práctica aparte de la prueba) y exámenes puestos por él, como en el juego de multiplicar?
6. **Avatares del alumnado.** ¿Repetimos el paquete de clase con autorización de las familias o se deja para más adelante?
7. **Nube.** ¿Es imprescindible que un alumno siga en casa la ciudad que empezó en clase? Si lo es, la nube deja de ser opcional y hay que resolver antes la cuenta de Google del centro y el código de recuperación.
8. **Tiempos de espera y vida real.** ¿Las construcciones avanzan con el juego cerrado (reloj real) o solo mientras se juega? Afecta al uso en clase (sesiones cortas) y a la presión por conectarse en casa.
9. **Clasificaciones.** El juego de multiplicar tenía un podio semanal con nombres. ¿Lo quiere en el juego nuevo, lo prefiere por equipos o clase, o mejor sin clasificación?
10. **Código común.** ¿Prefiere que el juego nuevo copie lo que necesita de La Lupa (más rápido, sin riesgo para La Lupa) o que se extraiga ya a `shared/`?

---

## Fuentes

Archivos del repo leídos (rutas relativas a la raíz de `multiplicopolis`):

- `CLAUDE.md`, `AGENTS.md`, `.gitignore`, `apps/README.md`, `docs/README.md`, `shared/README.md`, `backend/README.md`
- `apps/la-lupa/PLAN.md`, `BITACORA.md` (entera), `DISEÑO.md`, `LIBRETA.md`, `CLAUDE.md`; resúmenes de `NUBE.md`, `SONIDO.md` y `EXPLORACION.md`
- `apps/la-lupa/motor.js` (l. 1-75 y 190-205), `academia.js` (l. 1-60, 118-145 y 418-430), `app.js` (l. 327-356 y 454-540, más el índice de funciones), `sw.js`, cabeceras de `clase.js`, `preparacion.js` y `ayuda.js`
- `apps/la-lupa/datos/arte.json` (estructura), `arte/ENCARGO.md`, `arte/AVATARES-ALUMNADO.md`, cabeceras de `herramientas/integrar_arte.py` y `herramientas/jugar_caso.js`
- `docs/investigacion/sherlock-ort-experiencia.md` (entero), `docs/investigacion/academia-actividades.md` (§1-§3 y §5-§7), `docs/investigacion/seneca-exportacion.md` (entero)
- `apps/multiplicopolis/CLAUDE.md` y `apps/multiplicopolis/app.js` (l. 1-150 y 150-458 por rangos)
- `docs/mudanza-multiplicar/README.md`

Direcciones citadas en esos archivos:

- La Lupa publicada: https://pablojm89.github.io/multiplicopolis/apps/la-lupa/
- Multiplicópolis publicado: https://pablojm89.github.io/multiplicopolis/
- Issue de arte n.º 1: https://github.com/pablojm89/multiplicopolis/issues/1
- Issue de arte n.º 2: https://github.com/pablojm89/multiplicopolis/issues/2
- Issue de arte n.º 3: https://github.com/pablojm89/multiplicopolis/issues/3
- Prueba jugable de la exploración (Artifact): https://claude.ai/artifact/STqGPLNLq8qUDzapsa9mZt
- Exportación de Moodle Centros al cuaderno de Séneca (citada en `seneca-exportacion.md`): https://www.juntadeandalucia.es/educacion/eaprendizaje/exportacion-de-calificaciones-de-moodle-centros-a-criterios-del-cuaderno-de-clase-seneca/
- Guía del CTPDA para centros educativos (citada en `seneca-exportacion.md`): https://www.ctpdandalucia.es/sites/default/files/inline-files/guia-proteccion-datos-centros-educativos-andalucia.pdf

No verificado en esta investigación: la correspondencia de los niveles de Multiplicópolis con la Orden de 30 de mayo de 2023; los sufijos de los criterios de Matemáticas para 3.º y 4.º; el funcionamiento de la nube con un Apps Script real; el comportamiento en dispositivos reales del teclado virtual y del zoom por doble toque en iOS (ya marcado como pendiente en la bitácora del 9/11).
