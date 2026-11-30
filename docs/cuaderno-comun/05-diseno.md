# 05 · Diseño del cuaderno común

**Resumen (conclusión).** El cuaderno es **un libro de hojas de cálculo de Google por curso**, con **un solo programa dentro** que hace de portero y **una sola biblioteca** que llevan todos los juegos para entrar, guardar y leer. Cada alumno tiene **un usuario inventado** (`lince-27`) y **una contraseña generada** (`cometa47`), los mismos en todos los juegos; la comprueba Google, el libro de los juegos solo guarda su huella y tú conservas una copia de las tarjetas. Los nombres y el número de lista viven aparte: hoy, en la hoja del maestro en papel que imprimes con las tarjetas. **Desde el 30/11/2026, por decisión tuya, el libro sí lleva las iniciales de cada alumno junto a su usuario, solo para ti: la puerta no las da nunca** (apartado 2.3 bis) (el segundo libro «Mi vista» que preveía este diseño no está construido, apartado 2.13). Las notas para Séneca salen de la pestaña «Para Séneca» del propio libro, por usuario inventado. Los juegos siguen funcionando sin internet y sin cuaderno, pero sin contraseña comprobada no se abre lo de nadie. **Nada está construido ni probado con Google de verdad:** lo primero es una prueba tuya de quince minutos con la cuenta del centro, que decide si el camino vale, y con alumnado real hacen falta antes el permiso de la dirección y la nota a las familias.

Fecha: 29/11/2026. Es la versión definitiva del diseño, después de pasar cuatro revisiones críticas (seguridad, ingeniería, uso diario del maestro y datos de menores). Continúa los documentos `01` a `04` de esta carpeta. Donde este documento y el `03` digan cosas distintas (el orden de trabajo, cómo se calcula la huella, los frenos), manda este.

**Revisado el mismo 29/11/2026, después de construirlo y de una primera ronda de pruebas.** El cuaderno ya está construido en `backend/cuaderno/` (sin Google) y tres probadores lo han atacado: uno desde fuera, otro simulando una clase entera y otro haciendo de maestro que sigue la guía. Lo que encontraron ha cambiado este diseño en doce puntos. Están resumidos en la tabla de abajo y escritos en su apartado. **Hay cuatro que tienes que conocer tú**, porque cambian algo que se te había preguntado o algo que harás con las manos:

| Qué cambia | Antes | Ahora | Dónde |
|---|---|---|---|
| **El resguardo dura cinco semanas** | Siete días justos: una clase semanal lo perdía por minutos | Treinta y cinco días. Es más tiempo con el coste que se te pregunta en la pregunta 11 | 3.5 |
| **Las tarjetas solo llevan número al crear la clase** | «Tarjetas nuevas para toda la clase» volvía a numerar, y la Tarjeta 1 pasaba a ser otro niño | Al dar contraseñas nuevas, los usuarios no cambian y las tarjetas salen sin número: se reparten por usuario | 3.2 |
| **La nota que calcula un juego (Matemópolis) hay que permitirla clase a clase** | Bastaba decir que el envío era de Matemópolis | Columna `propuestas` de «Clases», vacía por defecto; solo del trimestre de hoy; y aviso si se separa mucho de la media | 2.2, 2.6, 4.6 |
| **Al sonar el timbre, la pantalla dice cuándo se puede cerrar** | Tras «Salir» la marca se quedaba en blanco aunque quedaran cosas por subir | «Guardando lo de Lince 27… no cierres todavía» y «Todo guardado ✔ Ya puedes cerrar» | 5.4 |

Los otros ocho: los bloqueos por contraseñas falladas quedan también apuntados en la hoja (3.9); las destrezas se suman en lugar de sustituirse (2.7 y 4.5); un título no puede empezar por `=` (4.6); las fechas se respetan hasta cinco semanas atrás (4.6); el dispositivo no borra nada por lo que diga su propio reloj (4.2 y 5.4); el código de una clase tiene una cola de ocho letras (2.2); la fecha de fin de curso se comprueba y se puede cambiar (4.2); y cada pestaña abierta lleva su propia marca de partida, con copia por si el ordenador se apaga (5.1 y 5.3). Lo que se probó y cómo quedó está en `backend/cuaderno/SERVIDOR.md`, apartado 8.

**Revisado otra vez el 29/11/2026, después de una segunda ronda de pruebas.** Los mismos tres probadores han vuelto a atacar lo arreglado. Lo que encontraron está corregido en el código y escrito en su apartado. **Siete cosas te tocan a ti**, porque cambian algo que verás o que harás:

| Qué cambia | Antes | Ahora | Dónde |
|---|---|---|---|
| **Hay una pestaña «Para Séneca»** | Solo «Resumen»: una fila por alumno, criterio y juego, por usuario inventado y en el orden en que llegaron las notas | Una fila por alumno y trimestre y una columna por criterio, con los juegos juntos y por orden alfabético de usuario, igual que el índice de tu hoja del maestro | 2.11 bis |
| **Las fechas de los trimestres se ponen en la página del maestro** | Se escribían a mano en una celda; cambiadas de sitio, el programa las aceptaba sin avisar | Dos casillas por clase y un botón. El programa comprueba que se entienden y que la primera es anterior a la segunda | 2.2 |
| **La nota que propone un juego no se da por buena sola** | Mandaba sobre la media aunque no hubiera nada jugado que la respaldara | Si se separa tres puntos de la media, o el alumno no tiene nada de ese juego en ese trimestre, la casilla queda vacía y dice «revisar»: decides tú | 2.11 |
| **Si cambia una nota que ya pasaste a Séneca, te lo dice** | La fila cambiaba en silencio | Aviso en «Avisos» y en el mensaje de «Actualizar resumen» | 2.11 |
| **Una partida sin subir ya no depende de volver al mismo ordenador** | Se quedaba esperando en aquel ordenador hasta que ese alumno se sentara allí | Sube sola, la hoja la guarda «en espera» y el alumno la recibe juntada al entrar en cualquier sitio | 2.10, 4.5 |
| **Un ordenador del aula que deja de contar como del aula lo dice en rojo** | Las notas de quien jugara allí se perdían sin aviso | El enlace del aula se comprueba con el cuaderno antes de aceptarlo, y si el ordenador pasa a contar como «casa» lo dicen la pantalla del alumno y la zona del maestro | 3.6 |
| **Un solo menú** | Había que ejecutar una función a mano en el editor para tener el menú «Maestro» | El menú «Cuaderno» trae «Abrir la página del maestro» en cuanto pegas el segundo archivo | 1.2 |

Los demás: una contraseña equivocada no se contesta sin haber quedado apuntada en la hoja (3.9); de casa no se escribe ninguna hora, tampoco la de un bloqueo (2.4); una destreza recuerda sus añadidos por fecha y la hoja cuenta los días de práctica (2.7); con el resguardo solo se puede sumar a una destreza, no sustituirla (3.5); un título no puede llevar caracteres invisibles (4.6); la fecha de fin de curso ya no dice que «los dispositivos borran» (4.2); el guardado toca la hoja menos veces (11); y las contraseñas ya no usan palabras que son animales de los usuarios (3.2). Lo que se probó y cómo quedó está en `backend/cuaderno/README.md`, apartado 8.

**Cambiado el 30/11/2026, por decisión tuya: las iniciales.** La pestaña «Alumnos» tiene una columna `iniciales` («A.G.M.») junto al usuario, que solo escribes tú desde la página del maestro; «Resumen» y «Para Séneca» la copian detrás de `usuario`. Ningún juego ni la puerta las reciben. Lo que eso cambia, y lo que no, está en el apartado 2.3 bis y en el documento `04`.

**Dos cosas siguen pendientes y solo las puedes hacer tú** (apartado 6.1 y guía de montaje): cerrar las dos puertas antiguas de Multiplicópolis y Verbópolis, cuya dirección y código de maestro siguen escritos en el código publicado; y llevar la carpeta `backend/cuaderno` a la rama principal del repositorio, que es la que se publica.

```
   EN CADA DISPOSITIVO (aula o casa)                 EN GOOGLE (tu cuenta)                      SOLO TÚ
 ┌──────────────────────────────────┐
 │ Matemópolis   La Lupa            │         ┌───────────────────────────────┐
 │ Multiplicópolis  El Pabellón     │         │ LIBRO «Cuaderno 2026-27»      │
 │ Verbópolis                       │         │ (el buzón: sin nombres)       │        ┌────────────────────────┐
 │        │ cada juego le dice      │         │                               │        │ LIBRO «Mi vista»       │
 │        ▼ qué quiere guardar      │         │  programa  cuaderno.gs        │        │ (sin programa)         │
 │ ┌──────────────────────────────┐ │  envío  │  = la puerta                  │  lee   │  Llave: usuario ↔ n.º  │
 │ │ biblioteca común cuaderno.js │─┼────────▶│  · comprueba la contraseña    │ ─────▶ │  Hoy (para el móvil)   │
 │ │ · entrar / salir             │ │  texto  │  · da un pase de sesión       │ fórmula│  Notas con n.º de lista│
 │ │ · lista de pendientes        │◀┼─────────│  · guarda sin duplicar        │        └───────┬────────┬───────┘
 │ │ · reintentos, «Guardado ✔»   │ │«recibido»│                              │                │        │
 │ └──────────────────────────────┘ │         │  pestañas: Clases, Alumnos,   │        enlace  │        │ lee o copia
 │   memoria del navegador:         │         │  Accesos, Notas, Destrezas,   │                ▼        ▼
 │   lo de cada juego, como hoy     │         │  Sesiones, Evidencias,        │           ┌────────┐ ┌──────────────┐
 └──────────────────────────────────┘         │  Partidas, Resumen, Avisos    │           │ Notion │ │ tu herramienta│
                                              │                               │           │(enlace)│ │  → Séneca    │
   tú, con tu cuenta de Google ──menú «Cuaderno» y casillas de la hoja──▶     │           └────────┘ └──────────────┘
                                              └───────────────────────────────┘
```

**Es un solo sistema, pero las notas de cada juego se comportan de forma distinta.** Conviene saberlo desde el principio:

| Juego | Qué manda al cuaderno | ¿Llega hoy al resumen para Séneca? |
|---|---|---|
| **La Lupa** (Lengua, 5.º y 6.º) | Notas por criterio (casos y encargos), destrezas, sesiones y partida | Sí |
| **El Pabellón** (Educación Física) | Sobre todo evidencias (partidos, retos). Hoy una sola regla da nota: Equipment Rescue, criterio 1.3, solo en 5.º y 6.º (comprobado en `notas.js`) | Solo esa nota |
| **Multiplicópolis** | Destrezas (cada tabla) y notas de examen **sin criterio** | No, hasta que digas a qué criterio de Matemáticas van |
| **Verbópolis** | Destrezas (cada tiempo verbal) y evaluaciones **sin criterio** | No, hasta que digas a qué criterio de Lengua van |
| **Matemópolis** (3.º y 4.º, en construcción) | Una nota propuesta por criterio y trimestre, destrezas y partida | Sí, cuando el juego exista |

**Cómo leer este documento.**

- Este documento nació como **una propuesta de diseño**, antes de escribir una línea del programa. Hoy el programa, la biblioteca y la página del maestro existen en `backend/cuaderno/` y se prueban sin Google; lo que sigue sin existir es una sola ejecución en Google de verdad.
- **Comprobado** = lo he leído hoy en el archivo que se cita o lo he ejecutado hoy. **(supuesto)** = deducción o decisión mía que nadie ha confirmado. **Sin probar en real** = depende de publicar el programa en Google, cosa que desde aquí no se puede hacer.
- Comprobado hoy para este diseño:
  - Leídos los cuatro informes de esta carpeta; el programa de Educación Física (`aula.gs`) y su tabla de notas (`notas.js`); el guardado y la nota automática de Matemópolis (`diseno/08-tecnica.md`, apartado 7, y `diseno/06-maestro-y-aula.md`, apartados 3.5 y 7); lo que sube hoy La Lupa (`nube.js`) y lo que guarda Multiplicópolis de cada perfil (`app.js`).
  - Ejecutado `aula.gs` sobre las hojas simuladas de sus pruebas: dos alumnos que mandan un resultado con el mismo identificador dejan **una sola fila**; un título que empieza por `=` se guarda como texto; y una versión del programa con una columna más **aparta la pestaña «Notas»** con sus notas y las columnas del maestro. Los tres resultados han cambiado este diseño.
  - Ejecutado un modelo de las reglas de guardado (partidas, destrezas y tamaños) y las cuentas de contraseñas y bloqueos.
  - Ejecutada otra vez la simulación de la cola de envíos (apartado 11).
  - Contado en `datos/curriculo-primaria-andalucia.json` del repositorio de normativa: 612 criterios con 612 códigos distintos.
  - Leído hoy en la documentación de Google que los añadidos del editor de hojas «solo funcionan en escritorio, no en Android ni iOS».

**Palabras que se usan.**

- **El cuaderno:** el sistema entero.
- **El buzón:** el libro de Google donde escriben los juegos. No lleva nombres. Desde el 30/11/2026 sí lleva las iniciales de cada alumno, que solo ve el maestro (apartado 2.3 bis).
- **Mi vista:** un segundo libro, solo tuyo, con la llave y las tablas para leer. **No está construido** (apartado 2.13): donde este documento lo nombre, hoy es tu hoja del maestro en papel o una hoja de cálculo tuya.
- **La llave:** la lista que dice qué usuario es cada alumno.
- **El programa:** el Apps Script que vive dentro del buzón (`cuaderno.gs`).
- **La puerta:** la dirección de internet de ese programa. Es larga, pero no es secreta.
- **La biblioteca:** el archivo de código que llevan todos los juegos (`cuaderno.js`).
- **El pase:** un permiso firmado y de dos horas que el programa entrega al alumno cuando acierta la contraseña. Sirve para jugar, guardar y leer lo suyo. (El documento `03` lo llama «ficha de sesión».)
- **El resguardo:** un segundo permiso firmado, que **solo sirve para subir** lo que ese alumno dejó pendiente en un dispositivo. No deja leer nada.
- **La credencial de aula:** un código largo que demuestra que un dispositivo es del aula. No lo teclea nadie: va dentro del «enlace del aula».
- **La huella:** lo que se guarda de una contraseña. Sirve para comprobarla, no para leerla.

---

## 1. Qué ve y qué hace cada persona

### 1.1 El alumno

**Entrar en clase.** Abre cualquier juego. Ve la lista de usuarios de su clase, cada uno con una figurita. Toca el suyo, escribe su contraseña y entra. No hay ninguna casilla para escribir un nombre. Debajo de su usuario lee «Tu última partida guardada: ayer a las 17:02»; si no fue él, te lo dirá. Arriba aparece siempre una marca: «Guardando…», «Guardado ✔» o «Pendiente de guardar (3)». La consigna de clase es una sola: **«no cierres hasta ver la marca verde»**.

**Si ya había alguien dentro.** Cada vez que se abre o se recarga un juego con una sesión viva, lo primero que sale es «¿Eres Lince 27?», con dos botones: «Sí, sigo» y «No soy yo». El segundo cierra la sesión y lleva a la entrada.

**Cambiar de juego.** Si pasa a otro juego en la misma pestaña, el juego le pregunta «¿Eres Lince 27?» y sigue dentro: el pase vale para todos (supuesto: depende de que todos los juegos se publiquen bajo la misma dirección de GitHub; si no, vuelve a escribir la contraseña, y nada más).

**En otro ordenador.** Entra igual. El juego le trae su partida y sigue donde lo dejó. Ya no depende de volver al mismo puesto.

**En casa.** Abre el «enlace para familias» que tú has mandado (apartado 10). Ve la misma pantalla de entrada. De lo que juegue en casa sube **solo lo que necesita para seguir** (su partida y sus destrezas) y el día en que jugó. No suben notas ni minutos, salvo que tú decidas otra cosa para esa clase (apartado 2.2 y pregunta 7).

**Sin internet.** Si ya estaba dentro y se va la red, sigue jugando y lo suyo sube al volver. Si no hay red al llegar, **no se puede entrar en el cuaderno**: la contraseña la comprueba Google. Ese día se juega «sin cuaderno». Es a propósito: así nadie abre la partida de un compañero sin su contraseña.

**Sin cuaderno.** Todos los juegos conservan un botón «Jugar sin cuaderno», con sus perfiles locales de siempre. Es la salida para la familia que se oponga al registro, para cuando la hoja no esté conectada, para los días sin red y para cuando la entrada falle por cualquier motivo.

**Si olvida la contraseña,** te la pide a ti. Tú miras tu copia de las tarjetas (apartado 3.2).

**Al terminar,** pulsa «Salir». Si se le olvida, en un dispositivo del aula la sesión **se cierra sola a los diez minutos sin tocar nada**, y el pase caduca en todo caso a las dos horas. Lo que hubiera quedado pendiente no se pierde: sube solo, con el resguardo, la próxima vez que alguien abra un juego en ese dispositivo.

**Por parejas** (llega con Matemópolis; no está en la primera entrega). Entra uno, pulsa «Hoy somos dos» y el compañero escribe su contraseña en una casilla que no enseña las letras. El invitado recibe solo un resguardo: sirve para apuntar lo suyo en ese juego, no para ver sus notas ni sus otras partidas, y se borra al terminar.

### 1.2 El maestro

Lo tuyo se hace **dentro del libro de Google**, identificado con tu cuenta. No existe ninguna «clave de maestro» en los juegos que abra los datos de la clase, y por tanto no hay ninguna que robar.

**Desde el 30/11/2026 (decisión 54), la página del maestro también se abre en una pestaña normal del navegador:** el mismo programa, publicado en una segunda implementación «Página del maestro» («Ejecutar como: yo», «Quién tiene acceso: solo yo»), con `?pagina=maestro` al final; la guardas como marcador «Cuaderno · maestro» y su dirección no va nunca al repositorio. El programa solo enseña la página a la cuenta dueña del libro (el correo de quien visita, igual al de la cuenta con que se ejecuta); a cualquier otro, aunque lo pida en la dirección pública de la puerta, le contesta exactamente lo que la puerta contesta siempre. Las órdenes de la página también lo comprueban. Sigue sin haber clave de maestro: entra tu cuenta de Google. Es para que una sesión de Claude pueda manejar la página en tu Chrome.

Hay dos maneras de mandar, y la diferencia importa:

- **El menú «Cuaderno»** solo existe en un **ordenador**. Comprobado hoy en la documentación de Google: los añadidos del editor no funcionan en el móvil. Que el menú de un programa pegado en la hoja tampoco aparezca es el mismo mecanismo (supuesto muy probable, sin probar en real). Sirve para lo que se hace con calma.
- **Lo urgente de clase no pasa por el menú.** Una contraseña olvidada se resuelve leyendo tu copia. Un bloqueo se quita marcando una casilla en la fila del alumno, que el programa atiende solo (sin probar en real que funcione desde la aplicación de Hojas del móvil).

| Qué quieres hacer | Cómo | Dónde | Tiempo |
|---|---|---|---|
| **Abrir la página del maestro** | «Cuaderno → Abrir la página del maestro». Es donde se hace casi todo lo de esta tabla con botones (apartado 14); las líneas del menú que hacen lo mismo quedan en «Cuaderno → Sin la página (camino de reserva)», por si un día la página no abre | Ordenador | — |
| **Dar de alta una clase** | En la página: grupo (`5B`), curso y cuántos alumnos. Crea los usuarios y las contraseñas, con dos de reserva | Ordenador | 2 min |
| **Poner las fechas de los trimestres** | En la página, en la caja de cada clase: «El primer trimestre acaba el…» y «El segundo acaba el…». El programa las comprueba (apartado 2.2) | Ordenador | 1 min |
| **Sacar los enlaces de una clase** | «Cuaderno → Enlaces de esta clase» te da dos: el enlace del aula, para conectar los dispositivos, y el enlace para familias (apartado 3.6) | Ordenador | 1 min |
| **Imprimir las tarjetas** | Al crear la clase se abre la página de tarjetas, numeradas («Tarjeta 1», «Tarjeta 2»…). Imprimes las tarjetas y **tu copia** (apartado 3.2). El programa no puede volver a enseñarlas | Ordenador con impresora | 10 min |
| **Rellenar la llave** | Antes de clase, y de una vez: la tarjeta 1 es para el número 1 de lista (solo con las tarjetas de una clase recién creada: las de «Tarjetas nuevas para toda la clase» y las de alumnos añadidos van sin número y se reparten por usuario, apartado 3.2). El botón «Copiar para la llave» te deja la tabla lista para pegarla en una hoja de cálculo tuya, si no quieres la llave solo en papel | Ordenador | 5 min |
| **Contraseña olvidada** | Miras tu copia: en papel, o en la hoja de cálculo tuya donde decidieras guardarlas | Papel o móvil | 20 s |
| **Desbloquear** a quien ha fallado muchas veces | Marcas la casilla `desbloquear` de su fila en «Alumnos». O «Cuaderno → Desbloquear toda la clase» | Móvil u ordenador | 20 s |
| **Dar una contraseña nueva** (porque alguien la ha visto) | Te pones en su fila y pulsas «Cuaderno → Nueva contraseña». Se enseña una vez. Anula al instante las sesiones que ese alumno tuviera abiertas en cualquier sitio. No lo hagas con la pizarra digital encendida | Ordenador | 1 min |
| **Añadir alumnos** a una clase ya creada | «Cuaderno → Añadir alumnos a esta clase». Para quien llega en enero también valen las tarjetas de reserva | Ordenador | 2 min |
| **Tarjetas perdidas** | «Cuaderno → Volver a generar las tarjetas de esta clase». Da contraseñas nuevas a toda la clase | Ordenador con impresora | 10 min |
| **Ver notas** | Pestañas «Notas», «Resumen» y «Para Séneca» del buzón (por usuario). El resumen y «Para Séneca» se actualizan solos cada noche, y con el botón «Actualizar resumen» de la página o del menú | Móvil u ordenador | — |
| **Pasar notas a Séneca** | Pestaña «Para Séneca» (apartado 2.11 bis), con tu hoja del maestro al lado para saber quién es cada usuario | Ordenador | — |
| **Corregir una nota** | Escribes tu nota en la columna `nota_maestro`, o pones `no` en `cuenta` para que no cuente. El programa no toca nunca esas dos columnas | Móvil u ordenador | — |
| **Cerrar todas las sesiones** (emergencia) | «Cuaderno → Cerrar todas las sesiones». Todos los pases y resguardos dejan de valer al instante | Ordenador | 1 min |
| **Dar a una familia lo de su hijo** | «Cuaderno → Copia de lo de este alumno»: crea una pestaña con todas sus filas | Ordenador | 2 min |
| **Borrar a un alumno** | «Cuaderno → Borrar a este alumno». Al terminar te enseña los tres pasos que quedan a mano (apartado 9.5) | Ordenador | 5 min |
| **Cerrar un curso** | «Cuaderno → Cerrar el curso»: la puerta deja de admitir nada. Después, los pasos del apartado 9.4 | Ordenador | 30 min |

Poner misiones, exámenes y límites desde la hoja (la pestaña «Tareas») llega con Multiplicópolis; no está en la primera entrega (apartado 2.5).

En cada dispositivo sigue habiendo una **zona del maestro** del juego, con un PIN propio de ese dispositivo. Solo sirve para lo de ese dispositivo: conectar la puerta, «Enviar ahora», ver cuántos envíos hay pendientes, aceptar los enlaces con perfiles antiguos (apartado 6.5) y «Borrar este dispositivo». **El PIN no protege datos, solo aparta al alumnado**, y los niños acaban sabiéndolo. Por eso «Borrar este dispositivo» intenta enviar antes todo lo pendiente y, si queda algo sin confirmar, dice cuántos elementos se perderían y ofrece descargarlos.

### 1.3 La familia

- Recibe del centro una **nota informativa** (documento `04`, apartado 6.3). No firma nada: evaluar no necesita consentimiento, pero sí hay que informar. A esa nota hay que añadirle una frase: «Si juega en casa con su usuario, queda registrado el día y lo que ha avanzado».
- Su hijo trae una **tarjeta** con usuario y contraseña, y la clase recibe por el canal oficial del centro **el enlace para familias**. Hay que decirles que ese enlace solo llega por ese canal: uno que llegue por otro lado no se abre. En casa el uso es voluntario.
- No ve nada de otros alumnos. Ningún juego enseña resultados individuales de compañeros.
- Puede pedir ver, corregir o borrar lo de su hijo, u oponerse. Si se opone, el niño juega «sin cuaderno» y lo evalúas por otros medios, sin desventaja.

---

## 2. Las hojas

Hay **dos libros**. La separación es la decisión más importante del diseño: es lo que permite decir a la dirección que la hoja abierta a internet no contiene ningún nombre. (Desde el 30/11/2026 contiene las iniciales, por decisión de Pablo: ya no se puede decir que no haya ninguna identificación. La puerta no las lee ni las da: apartado 2.3 bis.)

| Libro | Qué es | Quién escribe | Tiene programa |
|---|---|---|---|
| **«Cuaderno 2026-27»** (el buzón) | Todo lo que mandan los juegos, por usuario inventado. Uno por curso escolar, con todas tus clases y todos los juegos dentro | El programa y tú | Sí: `cuaderno.gs` |
| **«Mi vista 2026-27»** (no construido: hoy, tu hoja del maestro en papel) | La llave y las tablas para leer con número de lista | Solo tú | No. Solo fórmulas que leen del buzón |

Ninguno de los dos se comparte con nadie ni se proyecta en la pizarra, y ninguno lleva el nombre del colegio ni de la localidad, ni en el título ni en las celdas.

### 2.1 Reglas que valen para todas las pestañas del buzón

1. **Las pestañas se crean solas** la primera vez que pulsas «Cuaderno → Preparar».
2. **Columnas del programa a la izquierda, columnas tuyas a la derecha.** En las tablas de abajo, las tuyas van después de la doble barra `‖`. El programa no escribe nunca en ellas.
3. **El programa busca cada columna por el nombre de su cabecera, no por su posición.** Puedes ordenar filas y añadir columnas tuyas a la derecha. Si al programa le falta una columna suya (porque se ha actualizado), la inserta justo antes de las tuyas. **Nunca aparta ni borra una pestaña que tenga filas:** si no reconoce las cabeceras, no escribe, contesta un error claro y lo apunta en «Avisos». Lo único que no debes hacer es cambiar el nombre de una cabecera del programa.
4. **Una fila no se duplica nunca, y nadie pisa la fila de otro.** La clave de todas las pestañas empieza por el `usuario` y el `juego`, y el usuario se saca del pase, nunca de lo que diga el envío. Si dos alumnos mandan un resultado con el mismo identificador, son dos filas.
5. **Nada se convierte solo.** Los códigos (usuarios, criterios, identificadores) van como «texto sin formato», para que `007` no pase a ser 7. Los números (`nota`, `aciertos`, `intentos`, `minutos`) se guardan como números, para que tus tablas dinámicas puedan hacer medias. Y ningún texto puede volverse fórmula. Hay dos barreras. La primera, en el programa: **un título o un nombre que empiece por `=`, `+`, `-`, `@` o un apóstrofo no entra** (se rechaza y se apunta en «Avisos»). Esta es la que viaja con los datos: si un día las notas se descargan o pasan a Excel o a tu herramienta de Séneca, no llevan nada que allí pueda ejecutarse como fórmula. La segunda, en la hoja: todo texto se guarda como «texto sin formato» y, si empezara por uno de esos signos, con un apóstrofo delante; son las dos defensas de `aula.gs` (comprobado hoy ejecutándolo; el comportamiento de Hojas de Google está sin probar en real).
6. **Ninguna fila por respuesta.** Suben totales y resultados, nunca el diario de cada respuesta.
7. **`aula`, `usuario`, `curso` y `juego` se llaman igual en todas las pestañas.** Así cualquier tabla dinámica cruza a un mismo alumno entre juegos y áreas con solo filtrar por `usuario`.
8. **`fecha` es siempre un día** (`2027-01-12`) y **`recibido` es siempre el instante en que llegó, según el reloj de Google.**
9. **Un aula es siempre un grupo-clase entero.** Nunca un grupo de apoyo ni de refuerzo: un aula «REFUERZO» con tres usuarios diría quién recibe apoyo sin escribir ningún nombre.
10. **Pestañas que abres tú:** Clases, Alumnos, Notas, Destrezas, Sesiones, Evidencias, Resumen y Avisos. **Pestañas que son del programa** (en gris, no se tocan a mano): Accesos y Partidas.

Los nombres de juego son fijos: `matemopolis`, `lalupa`, `multiplicopolis`, `pabellon`, `verbopolis`. Las áreas usan la sigla del currículo andaluz: `MAT`, `LCL`, `EFI` (comprobado: son las siglas del archivo de currículo del repositorio de normativa).

Todos los ejemplos son inventados.

### 2.2 Clases

Una fila por clase. Clave: `aula`. Es la lista de aulas que existen: el programa rechaza cualquier otra.

| aula | curso | estado | t1_hasta | t2_hasta | de_casa | propuestas | creada | alumnos |
|---|---|---|---|---|---|---|---|---|
| 5B-k7m2p4x9 | 5 | abierta | 2026-12-22 | 2027-03-19 | progreso | | 2026-12-01 | 25 |
| 3A-p4x9h2d6 | 3 | abierta | 2026-12-22 | 2027-03-19 | progreso | matemopolis | 2026-12-01 | 24 |
| PRUEBA-h2d6k7m2 | 5 | abierta | 2026-12-22 | 2027-03-19 | progreso | | 2026-11-30 | 5 |

- `aula`: el grupo que dices tú (`5B`) más **una cola al azar de ocho letras que añade el programa** (en el resto del documento los ejemplos la llevan corta, `5B-k7m2`, para que se lean). Con ocho letras hay unos 850.000 millones de colas posibles: quien tenga el enlace de 5.º B no puede dar con el código de 6.º A probando. (La primera versión tenía cuatro letras, 923.521 colas, y un probador comprobó que se podía recorrer en horas.) Además, si llegan doscientos códigos que no existen en una hora, el programa lo apunta en «Avisos». Nadie teclea el código: va dentro del enlace de la clase. No dice el colegio.
- `estado`: `abierta` o `cerrada`. Una clase cerrada no admite entradas ni envíos. La página del maestro la cierra con «Quitar esta clase» cuando ya se ha jugado en ella (queda archivada, con sus notas); si nadie ha jugado, ese mismo botón la borra entera. Si la escribes a mano, vale al momento (apartado 3.5).
- `propuestas`: **vacía en casi todas las clases.** Es la lista de juegos a los que, en esa clase, admites una nota ya calculada por el propio juego (apartado 2.6, tipo `propuesta`). Hoy solo puede ser `matemopolis`. La escribes tú. Sin ella, el programa rechaza esas notas: así un alumno que ha entrado por otro juego no puede guardar «como Matemópolis» un 10 que tape todas sus notas.
- `t1_hasta` y `t2_hasta`: el último día del primer y del segundo trimestre. De ahí sale a qué trimestre pertenece cada nota. **Se ponen en la página del maestro** («Clases y tarjetas»: dos casillas, «El primer trimestre acaba el…» y «El segundo acaba el…», y un botón). El programa las comprueba antes de guardarlas: que se entienden (`22/12/2026`, `22-12-2026`, `22/12/26` o `2026-12-22`), que la primera es anterior a la segunda y que las dos caen dentro del curso. Si alguien las escribe a mano en la celda y quedan mal, el programa no las da por buenas: no hay trimestre, «Actualizar resumen» no calcula esa clase y dice qué pasa («faltan», «no entiendo esa fecha» o «están cambiadas de sitio»). (Antes solo se podían escribir a mano y, cambiadas de sitio, el programa las aceptaba: una nota de febrero contaba en el primer trimestre. Lo ejecutó un probador.)
- `alumnos`: cuántos alumnos dijiste al crear la clase, sin las tarjetas de reserva. Sirve para que la página diga «2 de 25 han jugado hoy» y no «2 de 27».
- `de_casa`: qué se guarda de lo que esa clase juega en casa. `progreso` (lo normal): solo la partida, las destrezas y el día. `todo`: también notas, minutos y evidencias, marcados `casa`. Lo cambias tú, y si lo cambias hay que decirlo en la nota a las familias.

### 2.3 Alumnos

Una fila por usuario. Clave: `usuario` (no se repite en todo el libro). Las filas van en un orden al azar, que no es el de tu lista de clase.

| usuario | iniciales | lista | aula | curso | estado | figura | alta | ‖ | desbloquear |
|---|---|---|---|---|---|---|---|---|---|
| lince-27 | A.G.M. | 1 | 5B-k7m2 | 5 | activo | 4 | 2026-12-01 | ‖ | ☐ |
| nutria-52 | | | 5B-k7m2 | 5 | activo | 9 | 2026-12-01 | ‖ | ☐ |
| pantalla-5b | | | 5B-k7m2 | 5 | pantalla | 0 | 2026-12-01 | ‖ | ☐ |

- `estado`: `activo`, `baja` (ya no puede entrar) o `pantalla`. El usuario `pantalla` es el de la pizarra digital de esa clase, para lo que se juega sin jugador, como la ruleta de Educación Física. Su contraseña se teclea delante de todos, así que **el programa solo le admite evidencias**, con un tope diario, y nunca notas ni partidas.
- `figura`: el número de una figurita genérica, para que el niño reconozca su usuario en la lista. No es un avatar suyo.
- `desbloquear` (tuya): una casilla. Al marcarla, el programa quita el bloqueo de ese usuario y la desmarca.
- `iniciales` (tuya, desde el 30/11/2026): las iniciales del alumno, inventadas en estos ejemplos. Las escribes en la página del maestro (o a mano en la celda). Apartado 2.3 bis.
- `lista` (tuya, desde el 30/11/2026): el número de lista del alumno, del 1 al 99, si diste de alta la clase desde la lista. Apartado 2.3 ter.
- **Aquí no se escribe ningún nombre.** Va en la llave (apartado 2.13). Las iniciales y el número de lista sí, desde el 30/11/2026.

### 2.3 bis Iniciales, decisión de Pablo del 30-11-2026

Pablo quiere ver las iniciales de cada alumno junto a su usuario inventado, para controlar más rápido sin sacar el papel. Se respeta, con estas reglas:

- **Dónde están:** columna `iniciales` de «Alumnos», justo después de `usuario`. «Actualizar resumen» las copia a «Resumen» y a «Para Séneca», también detrás de `usuario` (el orden de las filas de «Para Séneca»: por número de lista si los alumnos lo tienen, apartado 2.3 ter; si no, por usuario).
- **Quién las escribe:** solo el maestro. En la página del maestro, en la ficha de cada alumno o de golpe para una clase («Clases y tarjetas» → «Poner iniciales»: una línea por alumno, `ardilla-87 A.G.M.`, con vista previa y confirmación). También a mano en la celda; lo que no tenga forma de iniciales no se copia al resumen.
- **Forma:** solo letras (también Á É Í Ó Ú Ü Ñ), puntos y espacios, hasta 12 caracteres. Se guardan en mayúsculas. La orden es `ponerIniciales` con `{ aula, lista: [{ usuario, iniciales }] }`; unas iniciales vacías las borran; o se ponen todas o ninguna, y los mensajes de error no repiten lo tecleado.
- **Quién no las ve nunca:** los juegos, la biblioteca y la puerta. Ninguna acción (`hola`, `lista`, `entrar`, `guardar`) las lee ni las devuelve, tampoco en un mensaje de error, ni van a «Avisos», a «Accesos» ni a la memoria rápida. Una prueba automática las pone a todos los alumnos y comprueba que no salen en ninguna respuesta.
- **En la página del maestro:** junto al usuario en la lista de alumnos, en su ficha, en «Quién ha jugado» y sus avisos, en las tarjetas (línea «Es de:») y en la hoja del maestro para imprimir cuando se sacan tarjetas nuevas. Se puede buscar a un alumno por sus iniciales.
- **Qué pasa en cada orden:** con «Tarjetas nuevas» y «Contraseña nueva» se quedan (el alumno es el mismo). Con «Borrar a este alumno» se van con sus filas. Con «Quitar esta clase», si se borra entera se van; si se archiva, se quedan, como sus notas. Con «Cerrar el curso» se quedan hasta que se borra el libro entero. «Copia de lo de este alumno» las lleva: es lo que se da a una familia que pide ver lo de su hijo, y son un dato suyo.
- **Si borras la columna:** los juegos siguen funcionando; el programa la vuelve a poner, vacía, la próxima vez que escribe. Para quitar las iniciales, vacía la columna (o quítalas en la página), no hace falta borrarla.
- **La hoja de papel sigue existiendo como copia,** y sigue siendo tu llave si no pones iniciales.
- **Lo que cambia en protección de datos:** las iniciales son un dato personal y, en una clase, casi un nombre. El libro deja de ser «sin ninguna identificación»: queda con las mismas condiciones de siempre (cuenta del centro, sin compartir, se borra entero cada curso), pero ya no se puede decir a la dirección ni a la DPD que no lleva nada que identifique. El documento `04` lo explica.

### 2.3 ter Alta desde la lista de clase, decisión de Pablo del 30-11-2026

Pablo: «Cuando esté con una clase, le daré a una sesión una foto de las listas para que me cree los cuadernos», y «este paso lo va a hacer siempre una sesión, no yo». Decisión 53.

- **Cómo se da de alta:** en la página del maestro, al dar de alta una clase o al añadir alumnos, una caja «Lista de la clase» con las iniciales, una por línea, en el orden de la lista. Vista previa numerada con avisos (líneas que no valen y no llevan número, iniciales repetidas, «¿un nombre?», un número escrito delante que no casa) y confirmación. Cada línea es un usuario con sus iniciales y su número de lista; al añadir, la lista sigue desde el mayor número de la clase (en una clase dada de alta sin la lista, el maestro dice el número del primero: nunca se empieza en el 1 a escondidas). Si la clase ya existe o el grupo no casa con el curso, el «Sí» de la vista previa se apaga y crearla así pide otro botón. Las tarjetas van en ese orden: la tarjeta 1 es, de verdad, la del número 1. Las de reserva y la de la pantalla, sin nada. Lo hace una sesión de Claude a partir de la foto, con su guía (`backend/cuaderno/guias-de-sesion/CREAR-CLASES-DESDE-UNA-FOTO.md`).
- **Dónde está el número:** columna `lista` de «Alumnos», detrás de `iniciales`. Es del maestro, como las iniciales: **la puerta no lo lee ni lo da en ninguna acción**, tampoco en errores ni en la memoria rápida. Se corrige en la ficha del alumno; dos alumnos de una clase no pueden tener el mismo desde la página.
- **«Para Séneca»:** en cuanto algún alumno tiene número, sale la columna `lista` la primera y las filas van por ella (apartado 2.11 bis). Sin números, como antes.
- **Protección de datos:** con el número de lista y las iniciales, quien vea el libro y tenga la lista de clase sabe de quién es cada fila. Las condiciones del libro no cambian (una cuenta, verificación en dos pasos, sin compartir, borrado cada curso); el documento `04` lo dice en su nota del principio.

### 2.4 Accesos (del programa)

Una fila por usuario. Clave: `usuario`. Está aparte de «Alumnos» para que no salgan juntas.

| usuario | huella | cambiada | cerrado | bloqueos |
|---|---|---|---|---|
| lince-27 | v1$k9QxT1…$Zm3aP8… | 2026-12-01 | | aula 2027-01-12: 1 bloqueos, 0 fallos, hasta 09:47 |
| nutria-52 | v1$b2LmR7…$Qe91Xc… | 2027-01-10 | casa 2027-01-12 | casa 2027-01-12: 3 bloqueos, 0 fallos |
| pantalla-5b | v1$w8HnD4…$Lt55Vg… | 2026-12-01 | | |

- `huella`: tres trozos separados por `$`: versión del método, sal y resumen (apartado 3.3). De aquí no se puede sacar la contraseña sin el ingrediente secreto, que no está en la hoja.
- `cambiada`: el día de la última contraseña. Va también dentro de cada pase: por eso una contraseña nueva anula los pases anteriores de ese alumno, y solo los suyos.
- `cerrado`: vacío, o para qué entradas está cerrado ese usuario hasta mañana (apartado 3.9). Se vacía al desbloquear.
- `bloqueos`: lo de hoy, por cada origen (aula o casa): cuántos bloqueos lleva, cuántos fallos sueltos y, **solo para el aula**, hasta qué hora dura el bloqueo. Está en la hoja porque la memoria rápida de Google olvida (apartado 3.9). **De casa no se escribe ninguna hora** (regla del apartado 2.8): la espera de casa vive en la memoria rápida y, si esta la olvida, quedan en la hoja los bloqueos del día, que son los que llevan al cierre. Se vacía al desbloquear. Lo de días pasados no cuenta, y además se quita: cuando ese alumno entra bien, y cada noche con «Actualizar resumen». (Un probador encontró una hora de casa, «hasta 23:36», que seguía escrita veinte días después.)

### 2.5 Tareas (segunda entrega: llega con Multiplicópolis)

No se construye al principio. La Lupa y El Pabellón arrancan con la regla por defecto de qué cuenta para nota (apartado 2.6) y con tu columna `cuenta`. Queda diseñada para cuando haga falta:

Una fila por cosa que publicas a una clase: una misión, un examen, un límite de curso o qué cuenta para nota. Los juegos las reciben al entrar. Sustituye a lo que hoy vive en un servidor que no tenemos (misiones, exámenes y límites de Multiplicópolis y Verbópolis).

| aula | juego | tipo | titulo | desde | hasta | activa | id | ‖ | pegar |
|---|---|---|---|---|---|---|---|---|---|
| 3A-p4x9 | multiplicopolis | examen | Tablas del 6 al 9 | 2027-01-14 | 2027-01-14 | sí | t-0031 | ‖ | |
| 3A-p4x9 | multiplicopolis | limite | Hasta 4.º | | | sí | t-0033 | ‖ | |

- **No se rellena a mano columna a columna.** La zona del maestro del juego prepara la tarea y te da **un solo texto**. Lo pegas en la celda `pegar` de una fila vacía (o en «Cuaderno → Nueva tarea»). El programa lo comprueba, lo reparte en columnas que se leen y le pone el `id`. Si el texto está cortado o mal, no crea nada y te lo dice. Para apagar una tarea, pones `no` en `activa`.
- **El programa solo entrega a los juegos las tareas cuyo día `desde` ya ha llegado y cuyo `hasta` no ha pasado,** según el reloj de Google. Así el examen del jueves no se puede ver el lunes.
- **Una tarea nunca nombra a un alumno,** tampoco en el título: el título se entrega a los 25 dispositivos de la clase. Lo que es para un solo niño (un taller recomendado, una adaptación) no pasa por aquí: se queda en el dispositivo (documento `04`, apartado 3.2).

### 2.6 Notas

Es la pestaña central. **Una fila por resultado y criterio.** Clave: `usuario` + `juego` + `id` + `codigo`.

| fecha | aula | usuario | curso | juego | area | codigo | criterio | nota | calificacion | aciertos | intentos | tipo | titulo | donde | en_pareja | sello | cambios | id | recibido | ‖ | cuenta | nota_maestro |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2027-01-12 | 5B-k7m2 | lince-27 | 5 | lalupa | LCL | LCL.5.5.1 | 5.1.a | 9 | SB | 9 | 10 | caso | El caso de la tilde perdida | aula | no | 3 | 0 | r-k3f9x2mq | 2027-01-12 09:41 | ‖ | | |
| 2027-01-14 | 3A-p4x9 | buho-14 | 3 | multiplicopolis | MAT | | | 7,5 | NT | 15 | 20 | examen | Tablas del 6 al 9 | aula | no | | 0 | ex-t0031 | 2027-01-14 10:20 | ‖ | | |
| 2027-01-14 | 3A-p4x9 | zorro-61 | 3 | multiplicopolis | MAT | | | 5 | SU | 10 | 20 | examen | Tablas del 6 al 9 | aula | no | | 0 | ex-t0031 | 2027-01-14 10:21 | ‖ | | |
| 2027-01-15 | 5B-k7m2 | nutria-52 | 5 | pabellon | EFI | EFI.5.1.3 | 1.3.a | 8 | NT | 24 | 30 | aventura | Equipment Rescue · almacén seguro | aula | no | | 0 | ef-9d2m4xq1 | 2027-01-15 12:05 | ‖ | | 7 |

- **`codigo` es el código único del criterio** en la Orden de 30 de mayo de 2023: área, curso, competencia y número (`LCL.5.5.1`). Comprobado hoy en los datos del repositorio de normativa: hay 612 criterios y 612 códigos distintos, de modo que con esta sola columna no hay confusión posible. `criterio` es la forma corta que se lee en la Orden (`5.1.a`); se repite entre áreas y cursos, así que queda solo para leer. El programa lleva dentro la lista de los 612 códigos y **rechaza un código que no exista** para el área y el curso de ese alumno.
- `nota`: de 1 a 10, con un decimal. Es la escala que ya comparten La Lupa y Educación Física (comprobado en `notas.js`): aciertos entre intentos, por diez, y nunca menos de 1. **La calcula el programa** a partir de aciertos e intentos.
- `calificacion`: sale **siempre de la nota redondeada a un número entero**, con la tabla oficial: IN del 1 al 4, SU el 5, BI el 6, NT el 7 y el 8, SB el 9 y el 10 (artículo 12.6 de la Orden, leído en el diseño de Matemópolis). **Los medios se redondean hacia arriba:** un 4,5 es un 5, Suficiente. Es la misma regla que ya elegiste para Matemópolis; se te vuelve a preguntar porque ahora vale para todos los juegos (pregunta 10).
- `codigo` puede ir **vacío** (segunda y tercera fila): es una nota que todavía no tiene criterio, como los exámenes de Multiplicópolis o las evaluaciones de Verbópolis. Se guarda, pero no entra en el «Resumen».
- La segunda y la tercera fila tienen **el mismo `id`** porque son el mismo examen, hecho por dos alumnos. Son dos filas porque la clave empieza por el usuario.
- `tipo`: lo que era (`caso`, `encargo`, `academia`, `examen`, `aventura`, `inicial`…), de una lista cerrada. El tipo `propuesta` es especial: es una nota **ya calculada por el juego para un criterio y un trimestre**. El programa solo la admite de los juegos apuntados para ello (hoy, solo `matemopolis`), **solo en las clases donde tú has escrito ese juego en la columna `propuestas`** (apartado 2.2), **solo de criterios del área de ese juego** (Matemópolis no pone nota de Lengua ni de Educación Física) y **solo del trimestre de hoy** (o del que acaba de terminar, durante 21 días, y nunca si su fila del «Resumen» ya tiene tu marca `copiada`), según las fechas de «Clases». Y aun admitida, no se da por buena sola: lo decide «Actualizar resumen» (apartado 2.11).
- `titulo`: un texto corto, de 60 letras como mucho, en una sola línea y que no empiece por `=`, `+`, `-`, `@` ni por un apóstrofo (apartado 2.1, regla 5).
- `donde`: `aula`, `casa` o `antes`. **Lo decide el programa, no el juego:** es `aula` solo si el envío trae la credencial de aula (apartado 3.6). Las notas de `casa` solo existen en las clases donde tú has puesto `de_casa` = `todo`. `antes` es un resultado antiguo, de un perfil que tú has aceptado enlazar (apartado 6.5).
- `sello`: los puntos del sello del maestro de La Lupa (de 0 a 4), si lo hay.
- **Una nota ya recibida no cambia.** Si el mismo resultado vuelve con otros aciertos, el programa conserva la primera, suma uno a `cambios` y lo apunta en «Avisos». Lo único que se actualiza es el `sello`. La excepción es la `propuesta`, que el juego recalcula: de esa se guarda **la de fecha más nueva**, no la última que llega. Una que quedó sin subir en otro ordenador y sube una semana tarde se da por recibida, pero no pisa a la de hoy. (Antes pisaba: un 8 de hoy se convertía en el 4 de hace siete días. Lo ejecutó un probador. Si las dos son del mismo día, vale la que llega después.)
- `cuenta` (tuya): **nace vacía, y vacía significa «lo que diga la regla».** La regla: cuenta lo hecho en el `aula` que no sea de tipo `inicial`. Escribes `sí` o `no` solo para llevarle la contraria. Como la regla se aplica al calcular el resumen y no al crear la fila, un error de montaje (por ejemplo, tabletas mal conectadas) se arregla de una vez y no fila a fila.
- `nota_maestro` (tuya): si la escribes, manda sobre `nota` (cuarta fila).
- No hay columna para comentarios sobre el alumno: las observaciones en texto libre no deben estar en el buzón (documento `04`).

### 2.7 Destrezas

El progreso de aprendizaje. **Una fila por alumno, juego y destreza.** Clave: `usuario` + `juego` + `destreza`.

| aula | usuario | curso | juego | area | destreza | nombre | nivel | estado | aciertos | intentos | dias | ultimo_dia | actualizado | sumados | ‖ | nivel_maestro |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 3A-p4x9 | buho-14 | 3 | multiplicopolis | MAT | tabla-7 | Tabla del 7 | 2 | aprendiendo | 31 | 44 | 5 | 2027-01-14 | 2027-01-14 10:21 | q7t2k9@270113 m3w8xa@270114 | ‖ | |
| 5B-k7m2 | lince-27 | 5 | lalupa | LCL | tilde-agudas | Tilde en las agudas | 3 | dominada | 58 | 61 | 7 | 2027-01-12 | 2027-01-12 09:41 | k3f9x2@270112 | ‖ | |
| 5B-k7m2 | lince-27 | 5 | verbopolis | LCL | preterito-imperfecto | Pretérito imperfecto | 1 | por-repasar | 12 | 21 | 3 | 2027-01-11 | 2027-01-11 17:02 | | ‖ | 2 |

- `destreza`: el identificador que usa el juego. `nombre`: cómo se lee (60 letras como mucho). Donde dos juegos trabajan lo mismo, **usan el mismo identificador**: el contrato lleva una lista corta de nombres compartidos (las tablas, los tiempos verbales, las reglas de ortografía).
- `estado`: una de cinco palabras, las mismas en todos los juegos: `sin-datos`, `aprendiendo`, `le-sale`, `dominada` o `por-repasar`. Cada juego traduce las suyas.
- `nivel`: el número del juego (estrellas, lupas, medalla del 0 al 4).
- **Los aciertos y los intentos se suman; no se sustituyen.** Cada dispositivo manda lo que el alumno ha sumado allí desde su último guardado confirmado, y la hoja lo añade a lo que tenga. Así lo que un niño practica en casa por la tarde y lo que quedó sin subir en el ordenador del aula por la mañana no se pisan, lleguen en el orden que lleguen (apartado 4.5). La primera versión sustituía la fila entera por el último total que llegaba, y un probador comprobó que la práctica de casa se borraba: 5 de 10 en la hoja cuando lo cierto era 14 de 20. No se queda «el mayor de cada número»: una destreza puede empeorar, y la fila lo dice, porque `nivel` y `estado` sí son los del último guardado (si los calcula la biblioteca, los recalcula la hoja con sus totales).
- `sumados` (del programa): los identificadores de los añadidos que ya ha contado, **cada uno con su día** (`k3f9x2@270112` es el añadido `k3f9x2`, del 12 de enero de 2027), para que un reenvío no cuente dos veces. Recuerda siempre los últimos 150 y, por encima de esos, todos los de las últimas cinco semanas, que es lo que dura un resguardo. No se toca. (Antes recordaba solo los ocho últimos, sin fecha. Un probador lo rompió con un caso corriente: el viernes el ordenador del aula manda 9 de 10 y no lee la respuesta; el fin de semana el niño practica nueve ratos en casa; el lunes el ordenador reenvía lo del viernes y la hoja, que ya lo había olvidado, lo cuenta otra vez.)
- `dias`: en cuántos días distintos ha practicado esa destreza. **Los cuenta la hoja con las fechas de lo que llega,** no el reloj de cada dispositivo: un ordenador con el reloj adelantado ya no infla la cuenta. `ultimo_dia` no retrocede aunque llegue tarde algo de un día anterior.
- Las destrezas viajan en el mismo paquete que la partida de la que salen, y el programa solo las admite si acepta esa partida (apartado 4.5).
- Un juego que lleve él mismo la cuenta completa puede seguir mandando sus totales: entonces sí se sustituye la fila, y vale lo último que llega. **Pero solo con el alumno delante** (con su pase). Con el resguardo, un total que sustituya no se admite: espera a que el alumno vuelva a entrar (apartado 3.5).
- El programa rechaza lo imposible: más aciertos que intentos, niveles fuera de 0 a 4 o números negativos.
- `nivel_maestro` (tuya): si la escribes, es lo que reciben los juegos en lugar de `nivel`. Sirve para corregir una destreza que el juego da por dominada y no lo está.
- **Esta pestaña es lo que interconecta los juegos.** Al entrar, cada juego recibe las destrezas de su alumno en todos los juegos. Las usa como pista para proponer repaso, **nunca para saltarse algo que da nota**. Y a ti te da, filtrando por `usuario`, el mapa de un niño en las tres áreas.

### 2.8 Sesiones

El registro de uso. **Una fila por alumno, juego, día y entrada.** Clave: `usuario` + `juego` + `id`.

| fecha | aula | usuario | curso | juego | donde | minutos | actividades | respuestas | aciertos | en_pareja | id | recibido |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2027-01-12 | 5B-k7m2 | lince-27 | 5 | lalupa | aula | 31 | 3 | 42 | 35 | no | 20270112-k3f9 | 2027-01-12 09:41 |
| 2027-01-12 | 5B-k7m2 | lince-27 | 5 | verbopolis | casa | | | | | no | 20270112-m3w8 | 2027-01-12 |
| 2027-01-14 | 3A-p4x9 | buho-14 | 3 | matemopolis | aula | 38 | 5 | 15 | 12 | sí | 20270114-q7t2 | 2027-01-14 10:40 |

- Sirve para saber quién ha jugado, cuánto y dónde, sin guardar ninguna respuesta.
- **De casa se guarda solo el día** (segunda fila): ni minutos ni hora, ni siquiera en `recibido`. Para evaluar no hace falta saber que un niño jugó un martes a las once y media de la noche.
- Las cuatro letras finales del `id` las sortea la pestaña cada vez que el alumno entra. No dicen qué dispositivo es ni son las mismas para dos hermanos que comparten tableta.
- Dentro de una fila los contadores solo pueden crecer. Si llegan dos envíos desordenados, se queda el mayor de cada número.

### 2.9 Evidencias

Hechos sueltos que merece la pena leer: lo que hoy es la pestaña «Registro EF», abierta a todos los juegos. **Una fila por hecho.** Clave: `usuario` + `juego` + `id`. Solo se añade; no se actualiza. De casa no se guardan, salvo en las clases con `de_casa` = `todo`.

| fecha | aula | usuario | curso | juego | lugar | actividad | evento | datos | id | recibido |
|---|---|---|---|---|---|---|---|---|---|---|
| 2027-01-15 | 5B-k7m2 | nutria-52 | 5 | pabellon | pista | mate-arena | partido | {"puntos":7,"dianas":3,"rescates":2} | ef-4k2m9x1p | 2027-01-15 12:01 |
| 2027-01-15 | 5B-k7m2 | pantalla-5b | 5 | pabellon | pantalla | ruleta | reto | {"reto":"equilibrio","sentada":true} | ef-7c1d3n8q | 2027-01-15 12:20 |
| 2027-01-14 | 3A-p4x9 | buho-14 | 3 | matemopolis | panaderia | turno | terminado | {"clientes":5,"a_la_primera":4} | mat-2p8s6w0z | 2027-01-14 10:38 |

- Regla: **hitos, no respuestas.** Un partido, una fase, un turno, un caso.
- `lugar`, `actividad` y `evento` son identificadores cortos (letras, cifras y guiones). `datos` admite como mucho 600 caracteres y **solo números, sí o no e identificadores cortos**: no cabe una frase.
- Los juegos que no la necesiten no la usan. Para Educación Física es la mayor parte de lo que guarda.

### 2.10 Partidas (del programa)

El guardado de cada juego, para que el alumno siga en otro dispositivo. **Una fila por alumno, juego y hueco.** Clave: `usuario` + `juego` + `hueco`.

| aula | usuario | juego | hueco | avance | actualizado | guardado | datos |
|---|---|---|---|---|---|---|---|
| 5B-k7m2 | lince-27 | lalupa | principal | 38 | 2027-01-12 09:41 | g-8842 | ~{"perfil":{"curso":"5"},"casos":[… |
| 3A-p4x9 | buho-14 | matemopolis | principal | 6 | 2027-01-14 10:40 | g-1207 | ~{"partida":{"v":1,"economia":{… |
| 3A-p4x9 | buho-14 | matemopolis | con-zorro-61 | 2 | 2027-01-14 10:40 | g-1208 | ~{"partida":{"v":1,"economia":{… |

- `datos` es un texto para el programa, no para leerlo. Si es largo, sigue en las celdas de la derecha, en trozos de 45.000 caracteres que empiezan por `~` (es el método de La Lupa; comprobado leyendo `aula.gs`).
- `hueco`: solo `principal`, `casa` (si el juego separa la partida de casa) o `con-<usuario>`, donde el usuario tiene que existir en la misma aula. Como mucho, cinco huecos por alumno y juego.
- **Las filas «en espera»** (`espera-principal`, `espera-casa`): una partida que quedó sin subir en un dispositivo, que sube sola otro día con el resguardo y que **no continúa** la que hay en la hoja, porque entre medias el alumno guardó desde otro sitio. El programa no puede juntarlas (eso lo sabe hacer cada juego), y tampoco la devuelve a aquel dispositivo: la guarda aparte en una fila así y contesta «recibido». La próxima vez que el alumno entra, **desde cualquier dispositivo**, recibe la partida normal y las que esperan; su juego las junta y, al guardar la juntada, el programa borra las filas en espera. Caben tres por alumno, juego y hueco; no cuentan como huecos. (Antes la partida se quedaba en el dispositivo viejo hasta que ese mismo alumno volviera a sentarse en él: con un carro de portátiles, lo habitual era no volver. Un probador encontró así, tras dos días de una clase revuelta, cuatro alumnos con diecinueve niveles parados.)
- `guardado`: el identificador del último guardado aceptado. Con él se sabe si un guardado que llega es el mismo que ya estaba, uno que continúa lo que hay o uno que viene de otra parte (apartado 4.5).
- `avance`: un número que da el juego y que solo crece (jornadas, puntos). Decide cuál vale cuando dos partidas no se pueden juntar.
- `actualizado`: es lo que el alumno lee al entrar («Tu última partida guardada: ayer a las 17:02»).
- **La partida no es un saco.** Cada juego la monta con **una lista escrita de campos permitidos**, no subiendo su estado entero; una prueba automática de cada juego lo vigila. Además, el programa, sin saber nada de cada juego, **rechaza cualquier partida que contenga un campo llamado** `nombre`, `name`, `alias`, `clave`, `password`, `pin`, `lista`, `avatar` o `ajustes`, y lo apunta en «Avisos».
- **Lo que no entra en una partida:** nombres o alias escritos por el niño, el número de lista, contraseñas, avatares dibujados, respuestas una a una con sus tiempos, textos libres y cualquier ajuste personal (modo tranquilo, apoyos, turnos cortos, taller recomendado). Los ajustes se quedan en el dispositivo; si el alumno cambia de ordenador, el maestro los vuelve a marcar.

### 2.11 Resumen

La pestaña que resume las notas para el trimestre. **Una fila por alumno, criterio, trimestre y juego.** La rellena el programa **solo, cada noche**, y también cuando pulsas «Cuaderno → Actualizar resumen». Actualiza cada fila en su sitio: no borra ni reordena, para no descolocar lo que tú hayas escrito a la derecha.

| aula | usuario | iniciales | curso | area | codigo | criterio | trimestre | juego | n_notas | media | del_juego | nota | calificacion | origen | actualizado | ‖ | nota_maestro | copiada |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5B-k7m2 | lince-27 | A.G.M. | 5 | LCL | LCL.5.5.1 | 5.1.a | 2 | lalupa | 4 | 7,8 | | 8 | NT | media | 2027-03-18 | ‖ | | |
| 5B-k7m2 | nutria-52 | | 5 | EFI | EFI.5.1.3 | 1.3.a | 2 | pabellon | 1 | 7 | | 7 | NT | media | 2027-03-18 | ‖ | | 2027-03-20 |
| 3A-p4x9 | buho-14 | | 3 | MAT | MAT.3.1.2 | 1.2.a | 2 | matemopolis | | | 6 | 6 | BI | juego | 2027-03-18 | ‖ | 7 | |

- `iniciales`: las de «Alumnos», copiadas al actualizar (apartado 2.3 bis). Cambiarlas no cuenta como fila cambiada.
- `media`: la media de las filas de «Notas» de ese alumno, criterio, trimestre y juego que cuentan (apartado 2.6), usando tu `nota_maestro` donde la hayas puesto (segunda fila: vale tu 7, no el 8 del juego).
- `del_juego`: la nota que el propio juego propone para ese criterio y trimestre, si la manda (tercera fila: Matemópolis da números enteros). Va en su propia columna para que se vea de dónde sale cada cosa.
- `nota`: **el número entero del 1 al 10 que pide Séneca.** Sin nota del juego, es la media redondeada, con los medios hacia arriba (`origen` = `media`). Con nota del juego, es la del juego (`origen` = `juego`) **solo si se cumplen dos cosas**: ese alumno tiene en ese trimestre alguna nota o alguna sesión de ese juego hecha en el aula, y la nota del juego no se separa tres puntos o más de la media de sus notas de ese criterio. Si falla alguna, `nota` y `calificacion` se quedan **vacías** y `origen` dice **`revisar`**: decides tú, escribiendo tu nota en `nota_maestro`. Así una sola fila mandada por un alumno no elige su nota. (Antes la del juego mandaba siempre. Un probador entró por La Lupa, mandó «como Matemópolis» un 10 y el Resumen dijo «nota 10, SB» con una nota real de 2.)
- `nota_maestro` (tuya): tu decisión para ese criterio y trimestre. **Es el único sitio donde se decide la nota del trimestre:** con cuaderno conectado, Matemópolis no ofrece corregirla dentro del juego. **A Séneca va `nota_maestro` si está escrita y, si no, `nota`.**
- `copiada` (tuya o de tu herramienta): el día en que la pasaste a Séneca. **Si una fila con `copiada` cambia después** (llegan notas atrasadas de ese trimestre, o corriges una en «Notas»), el programa lo apunta en «Avisos» y lo dice en el mensaje de «Actualizar resumen»: «1 nota que ya habías pasado a Séneca ha cambiado». La fila se actualiza igual: la marca es tuya y el programa no la toca.
- El trimestre de cada nota sale de su `fecha` y de las fechas de «Clases».
- Va por juego porque en Séneca lo cómodo es **una actividad evaluable por juego y trimestre**; Séneca ya hace después la media entre actividades (documento `seneca-exportacion.md`, apartado 4.1).
- Al terminar, el programa apunta en «Avisos» lo que conviene mirar: las notas de las últimas cinco semanas que no tienen ninguna sesión de ese día y ese juego; los días en que todas las sesiones de una clase llegaron como `casa` (señal de que las tabletas del aula están conectadas con el enlace equivocado); las notas que propone un juego y no se dan por buenas (se separan de la media, o no tienen respaldo); las filas con `copiada` que han cambiado; y **las notas que llegaron con una fecha más de tres días anterior a su llegada**. Esto último es normal si un ordenador tardó en subirlas, pero es también la única forma de añadir notas a un trimestre ya cerrado (el programa admite fechas de hasta cinco semanas atrás, apartado 4.6), así que tienes que poder verlo.
- **En las clases con algo en la columna `propuestas`, mira siempre la columna `del_juego` antes de Séneca.** El programa no puede saber si lo que manda un navegador lo ha calculado el juego o lo ha escrito un alumno; solo puede no darlo por bueno cuando no cuadra, y avisarte.
- «Actualizar resumen» dice también **cuántas notas se han quedado fuera por no tener criterio**, para que un resumen vacío no parezca un fallo.

### 2.11 bis «Para Séneca»

La tabla para pasar notas. **Una fila por alumno y trimestre, una columna por criterio.** El programa la rehace entera cada vez que se actualiza el resumen (cada noche, y cuando pulsas el botón).

| grupo | aula | trimestre | usuario | iniciales | LCL.5.2.1 | LCL.5.5.1 | MAT.5.2.2 |
|---|---|---|---|---|---|---|---|
| 5B | 5B-k7m2 | 1 | caballo-40 | R.T. | 6 | 7 | 7 |
| 5B | 5B-k7m2 | 1 | corzo-38 | | | 8 | revisar |
| 5B | 5B-k7m2 | 1 | lince-27 | A.G.M. | 5 | 8 | 6 |

- **Cada casilla es la nota entera de ese alumno en ese criterio y trimestre, juntando todos los juegos:** la media de todas las notas que cuentan, sean del juego que sean, con los medios hacia arriba. Si en una fila del «Resumen» escribiste `nota_maestro`, o un juego da su propia nota y se ha dado por buena, esa nota sustituye a las notas de ese juego con su mismo peso. (En el «Resumen» siguen separadas por juego, para ver de dónde sale cada cosa.)
- Una casilla que dice **`revisar`** tiene detrás una fila del «Resumen» con `origen` = `revisar` y sin `nota_maestro`. No es un número a propósito: no se puede pasar a Séneca sin que la mires.
- **Salen todos los alumnos de la clase, tengan nota o no,** en cada trimestre que tenga alguna nota. Sin la pantalla y sin los que están de baja.
- **Detrás del usuario van sus iniciales,** si las has puesto (apartado 2.3 bis): con ellas ya sabes de quién es cada fila sin el papel.
- **Las filas van por orden alfabético de usuario,** que es el mismo orden del índice que trae tu hoja del maestro en papel («Los mismos usuarios, por orden alfabético → tarjeta 7»). Si repartiste la tarjeta 1 al número 1 de lista, ese índice te da el número de lista de cada fila leyendo de arriba abajo.
- **El número de lista (cambiado el 30/11/2026, decisión 53):** si los alumnos lo tienen en «Alumnos» (alta desde la lista, apartado 2.3 ter), la columna `lista` sale sola, la primera, y las filas van por ella. Lo que sigue es lo que se decidió antes y vale cuando nadie tiene número. **El número de lista no estaba, a propósito:** no entraba en el buzón (apartado 9.2). Un probador pidió una columna para escribirlo, porque así las filas saldrían en el orden de Séneca. No se ha puesto por defecto, porque cambia lo que el libro guarda de los niños y eso lo decides tú (pregunta 15). Lo que sí hace el programa: **si tú añades a esta pestaña una columna titulada `lista`** y escribes ahí el número de cada alumno, la respeta: la pone la primera, la conserva cada vez que rehace la tabla, la repite en los tres trimestres y ordena las filas por ella. Antes de hacerlo, piensa que con el número de lista escrito el libro deja de ser anónimo para quien tenga la lista de clase.
- Las notas sin criterio (hoy, las de Multiplicópolis y Verbópolis) no salen aquí, igual que no salen en el «Resumen».
- **Qué falta:** su forma está pensada para copiar a mano o para una herramienta que lea una tabla ancha. Qué espera exactamente tu herramienta sigue sin saberse (pregunta 6); cuando lo digas, se ajusta.

### 2.12 Avisos

Lo que el programa quiere que veas. **Una fila por usuario, tipo de aviso y día,** con un contador: si lo mismo pasa cuarenta veces, es una fila que dice 40, no cuarenta filas.

| fecha | tipo | aula | usuario | juego | veces | detalle |
|---|---|---|---|---|---|---|
| 2027-01-12 | bloqueo | 5B-k7m2 | lince-27 | | 1 | Cinco contraseñas falladas desde el aula. Un minuto de espera |
| 2027-01-12 | bloqueo | 5B-k7m2 | nutria-52 | | 3 | Quince contraseñas falladas desde fuera del aula. Cerrado para fuera hasta mañana |
| 2027-01-14 | rechazo | 3A-p4x9 | buho-14 | multiplicopolis | 1 | Nota con más aciertos que intentos. No se ha guardado |
| 2027-01-14 | tope | 3A-p4x9 | zorro-61 | pabellon | 12 | Más de 200 evidencias en un día. El resto espera a mañana |

En «Avisos» no se escribe nunca una contraseña, un pase ni el texto de un envío.

### 2.13 El libro «Mi vista»

**No está construido.** Es la idea para tener la llave y las notas con nombre fuera del buzón, y sigue siendo el plan si lo quieres; pero hoy no existe ni el libro ni el menú «Fórmulas para Mi vista» que este apartado anunciaba, y ningún texto del programa manda ya a él. **Lo que hay hoy en su lugar:** tu llave es la hoja del maestro en papel que imprimes con las tarjetas (o una hoja de cálculo tuya, si pegas ahí lo que da «Copiar para la llave»), y las notas para Séneca están en la pestaña «Para Séneca» del propio buzón (apartado 2.11 bis). Lo que sigue es el diseño, por si se construye.

No tendría programa. No se montaría a mano: un libro en blanco y **tres fórmulas, una por pestaña**, que el programa daría ya escritas con la dirección de tu buzón. Solo se escribiría en la primera pestaña.

**Llave.** Una fila por alumno. Es la única tabla que une un usuario con una persona.

| usuario | aula | n_lista | nombre (opcional) | contraseña (opcional) |
|---|---|---|---|---|
| lince-27 | 5B-k7m2 | 12 | *(lo que tú escribas)* | *(si decides guardarla aquí)* |
| nutria-52 | 5B-k7m2 | 3 | | |
| buho-14 | 3A-p4x9 | 21 | | |

**Hoy.** Cinco columnas que caben en el móvil: número de lista, nombre si lo has escrito, minutos de esta semana, última nota y un aviso si lo hay. Es la pestaña para mirar de un vistazo.

**Notas con lista.** Las filas de «Notas» del buzón con el número de lista delante. Para leer el día a día sin traducir usuarios.

La tabla ancha «Para Séneca» ya existe, pero en el buzón y por usuario (apartado 2.11 bis). Con nombres o número de lista delante dependería de este libro.

Las fórmulas que leen de un libro a otro son funciones normales de Hojas de Google, pero **no están probadas aquí** (supuesto). Si prefieres la llave en papel, este libro no hace falta, y entonces lees las notas por usuario.

---

## 3. Usuarios y contraseñas

### 3.1 Qué es un usuario

- **Un animal y un número de dos cifras:** `lince-27`, `nutria-52`, `buho-14`. En pantalla se lee «Lince 27». El usuario se teclea sin tildes (`buho-14`), pero en pantalla el nombre va bien escrito («Búho 14»): un niño no debe leer una falta de ortografía en su propio nombre.
- **Dentro de una clase no se repite el animal** (hay 60 y una clase no llega): con tres «Medusa» en la lista, un niño de ocho años entra en el usuario de su compañero. Y la lista de la pantalla de entrada sale por orden alfabético, con la pantalla de la clase al final.
- **Lo genera el programa** desde una lista cerrada de unos 60 animales y los números del 10 al 99: 5.400 combinaciones, de sobra para un maestro. Nadie lo teclea para crearlo y no se repite en todo el libro.
- **No sale de nada real.** El número es al azar: **no es el número de lista**, ni iniciales, ni fecha de nacimiento.
- **Es el mismo en todos los juegos.** Eso, y nada más, es lo que hace que un mismo alumno se cruce entre juegos y áreas.
- **Vale un curso.** En septiembre hay libro nuevo, con usuarios y contraseñas nuevos. Cada libro tiene un identificador al azar que la puerta dice al saludar: si un dispositivo guarda cosas de otro libro (el del curso pasado, o el de prueba), la biblioteca las aparta y no las sube nunca al libro nuevo, aunque `lince-27` vuelva a existir y sea otro niño.
- Tiene la misma forma que el identificador que ya usan La Lupa y Educación Física (minúsculas, sin tildes, con guiones). No se inventa un tercer formato.
- **Protege frente a los de fuera, no frente a los compañeros.** Dentro de la clase todos ven quién toca «Lince 27» en la lista. Por eso el buzón no se proyecta nunca en la pizarra: sería enseñar notas con nombre.

### 3.2 Cómo son las contraseñas y quién guarda una copia

- **Una palabra corta y dos cifras:** `cometa47`. La palabra sale de una lista de 500 palabras sin tildes, sin eñes y sin letras que se confundan. **Ninguna es un animal de los que se usan para los usuarios:** antes 24 lo eran, y salían tarjetas como «Usuario caballo-40 · Contraseña jirafa95» en una clase donde existe «Jirafa 41»; un niño que lee «jirafa» en su tarjeta toca a ese compañero en la lista y le gasta los intentos. Una prueba vigila que las dos listas no compartan ninguna palabra.
- **Las genera el programa. El niño no la elige y no puede cambiarla.** Un niño que elige pone la que oye en casa, y esa puede ser la del correo de su madre.
- **No valen para nada fuera de los juegos** y caducan con el curso.
- **El programa las enseña una sola vez,** en la página de tarjetas, al crearlas. Después no puede volver a enseñarlas, porque en el buzón solo queda la huella.
- **La copia la guardas tú.** Tú dijiste que usuarios y contraseñas «estarán almacenados», y sin copia el día a día no funciona: un lunes a las 9:05, con 24 alumnos esperando, una niña no recuerda su contraseña ni trae la tarjeta. Sin copia, tendrías que ir a un ordenador con tu cuenta abierta, buscar su fila y generarle otra. Con copia, la lees en veinte segundos. La página de tarjetas te ofrece tres cosas:

| Botón | Qué hace | Para qué |
|---|---|---|
| «Imprimir tarjetas» | Una tarjeta por alumno: número de tarjeta, usuario, contraseña y las últimas letras de la puerta. Sin nombre | Para repartir |
| «Imprimir hoja del maestro» | Toda la clase en una hoja | **Tu copia en papel,** para tu cajón con llave. Es lo recomendado: no depende de ningún aparato y no añade nada a Google |
| «Copiar para la llave» | Deja lista para pegar en una hoja de cálculo tuya (no en el buzón) la tabla número de tarjeta → usuario. Si marcas una casilla, también la contraseña | Rellenar la llave de una vez. Y, si tú lo decides, tener las contraseñas a mano en el móvil |

- **Guardarlas en una hoja de cálculo tuya es decisión tuya** (pregunta 3). A favor: las lees desde el móvil. En contra: quedan escritas en un libro de Google junto a la llave; quien entre en tu cuenta o vea ese libro abierto las ve todas. Lo que no cambia en ningún caso: **en el buzón, que es el libro abierto a internet, no hay nunca una contraseña legible.**
- **Las tarjetas van numeradas** («Tarjeta 1», «Tarjeta 2»…) en un orden al azar que no es el de la pestaña «Alumnos», y el número de tarjeta no se guarda en el buzón. Tú rellenas la llave antes de clase (la tarjeta 1 es para el número 1 de lista) y en el aula solo repartes.
- **El número de tarjeta solo existe en esa primera hoja.** Como el buzón no lo guarda, el programa no puede repetirlo después. Por eso «Tarjetas nuevas para toda la clase» **no cambia los usuarios, solo las contraseñas**, y sus tarjetas salen **sin número**, por orden de usuario: se reparten por usuario, mirando la llave. Lo mismo con «Añadir alumnos»: tarjetas sin número, y apuntas a mano de quién es cada una. (La primera versión volvía a numerar: la «Tarjeta 1» pasaba a ser otro usuario mientras la hoja seguía diciendo «la tarjeta 1 es para el número 1 de lista». Repartiendo así, cada niño habría entrado con el usuario de otro.)
- La hoja del maestro trae, debajo de la tabla por número de tarjeta, los mismos usuarios por orden alfabético: es como los ordena la página, y así se busca a cualquiera en el papel.
- **Imprime en el centro y no guardes la página como archivo.** Si la guardas, bórrala ese mismo día.
- Para 1.º y 2.º se usa la misma tarjeta; si teclearla resulta difícil, se puede añadir más adelante una contraseña de dibujos (decisión 9).

### 3.3 Cómo se guardan

En la pestaña «Accesos» solo está la huella. Se calcula así:

1. Una **sal** al azar distinta para cada alumno.
2. Un **ingrediente secreto**, igual para todos, que el programa genera la primera vez y guarda en su caja de secretos (las «propiedades del programa»). **No está en ninguna celda ni en ningún repositorio.**
3. Con esos dos y la contraseña se calcula **una firma con clave**. Una sola vez.
4. En la celda quedan la versión del método, la sal y el resultado.

El documento `03` proponía repetir la firma muchas veces para que probar contraseñas costara más. Aquí no se hace, porque no aporta nada: sin el ingrediente secreto no se puede probar ninguna contraseña, se repita o no; y con él, hay solo 50.000 contraseñas posibles y se prueban todas en segundos, se repita lo que se repita. La versión que va en la huella permite cambiar el método más adelante sin dar contraseñas nuevas.

Dicho con honradez: quien tenga a la vez el buzón y el ingrediente secreto, es decir, **quien entre en tu cuenta de Google**, puede sacar las contraseñas. La protección de verdad es tu cuenta, con verificación en dos pasos.

### 3.4 Cómo entra el maestro

Con su cuenta de Google, abriendo el libro. **No hay papel de maestro en la puerta pública.** Consecuencia buscada: por la puerta no existe ninguna petición que devuelva las notas de toda una clase. El precio es que los paneles de aula que hoy tienen Multiplicópolis y Verbópolis dentro del juego pasan a ser pestañas de la hoja (Notas, Destrezas, Sesiones y Resumen).

Para probar un juego como alumno, tienes la clase `PRUEBA` con usuarios inventados.

### 3.5 Los dos permisos: el pase y el resguardo

Cuando la contraseña es buena, el programa devuelve dos permisos firmados. El dispositivo **no guarda nunca la contraseña**.

| | El pase | El resguardo |
|---|---|---|
| **Para qué sirve** | Jugar, guardar y recibir lo propio | **Solo para subir** lo que ese alumno dejó pendiente en ese dispositivo. No deja leer nada, ni sustituir nada que ya esté en la hoja |
| **Cuánto dura** | Dos horas | Treinta y cinco días, o hasta que su lista de pendientes queda vacía |
| **Dónde vive** | En la memoria de la pestaña | Junto a la lista de pendientes de ese usuario |
| **Cuándo se borra** | Al pulsar «Salir» o «No soy yo», a los diez minutos sin tocar nada en un dispositivo del aula, y al caducar | Cuando ya no queda nada de ese usuario por subir |

- Cada permiso dice quién es, de qué aula y curso, cuándo caduca y de qué día es su contraseña, y lleva la firma del programa. Ocupa unas 140 letras (ejecutado en el documento `03`: el bueno se acepta y el manipulado se rechaza).
- **Cada envío lleva el permiso dentro**, y el programa saca el usuario **del permiso**, no de lo que diga el envío. Por eso nadie puede guardar ni leer en nombre de otro.
- **Por qué dos horas y no una jornada.** Una clase dura una hora. Y la memoria de la pestaña no se borra tan fácilmente como parece: sobrevive a recargar y a «restaurar pestañas» (leído por los revisores en la documentación de Mozilla), y un juego instalado a pantalla completa, como La Lupa (comprobado en su `manifest.webmanifest`), no tiene pestaña que cerrar. Con un pase de diez horas, el grupo de las 10:00 se encontraría dentro al alumno de las 9:00.
- **Por qué existe el resguardo.** Suena el timbre y seis niños bajan la tapa con «Pendiente de guardar (2)». Sus pases caducan o se borran solos. Sin resguardo, lo suyo esperaría a que cada uno volviera a entrar en esa misma tableta, y si las tabletas rotan podría no salir nunca. Con resguardo, sube solo en cuanto alguien abre cualquier juego en ese dispositivo, y funciona el botón «Enviar ahora» de la zona del maestro.
- **Por qué cinco semanas y no una.** Con siete días justos, una clase que tiene informática una vez por semana vuelve a ese ordenador a los siete días: si esta semana empieza diez minutos más tarde que la anterior, el resguardo ya ha caducado y lo pendiente se queda esperando a que ese mismo alumno se siente en ese mismo ordenador (ejecutado por un probador: a los 6 días y 23 horas subía; a los 7 días y 10 minutos, no). Treinta y cinco días cubren la clase semanal y unas vacaciones por medio.
- **Lo que cuesta el resguardo, y tienes que aceptarlo tú** (pregunta 11). La primera versión de este párrafo lo contaba de menos. Lo cierto, ejecutado por un probador:
  - **Dónde está:** en la memoria del navegador de ese dispositivo, a la vista con las herramientas de programador, mientras quede algo de ese alumno por subir. Al lado está la credencial de aula.
  - **Quien lo copie una vez puede usarlo treinta y cinco días desde cualquier sitio,** no solo desde esa tableta y aunque la tableta ya lo haya borrado. El resguardo es un permiso firmado: vale hasta que caduca.
  - **Qué puede hacer con él:** subir a nombre de ese alumno notas, sesiones y evidencias falsas (por ejemplo, un examen con 0 de 50), y sumarle intentos fallados a una destreza. Con la credencial de aula copiada del mismo sitio, esas notas cuentan como hechas en clase.
  - **Qué no puede hacer:** leer nada suyo; borrarle o ponerle a cero una destreza (con resguardo solo se admite sumar; antes sí se podía: un probador dejó «dominada, 58 de 61» en «sin datos, 0 de 0»); pisarle la partida (va a una fila en espera, apartado 2.10); ni frenarle los guardados mandando basura (el tiempo mínimo entre envíos ya solo cuenta los envíos que traen algo válido).
  - **Cómo se corta:** «Nueva contraseña» a ese alumno anula su resguardo al instante, esté donde esté. «Cerrar todas las sesiones» anula todos.
  - **Cómo se vería:** notas sin sesión ese día y notas con fecha atrasada salen en «Avisos» (apartado 2.11).
  - Si no lo aceptas, se quita: entonces «Enviar ahora» desaparece y lo pendiente espera siempre al niño. Y si treinta y cinco días te parecen muchos, se deja en quince: cubre la clase semanal, pero no unas vacaciones.
- **«Nueva contraseña» anula los permisos anteriores de ese alumno,** y solo los suyos: el programa compara el día que va dentro del permiso con el de la pestaña «Accesos».
- «Cerrar todas las sesiones» cambia la clave de firma y anula todos los permisos repartidos.
- Un alumno dado de `baja` o una clase `cerrada` dejan de poder guardar aunque el permiso no haya caducado. Si lo escribes a mano en la hoja, vale **al momento** siempre que el programa se entere de la edición (Google avisa al programa cuando editas una celda; sin probar en real). Si no se enterara, tardaría como mucho cinco minutos, que es lo que el programa recuerda cada ficha para no leer la hoja en cada guardado. Para que sea inmediato en cualquier caso: «Nueva contraseña» o «Borrar a este alumno».

### 3.6 La credencial de aula y los dos enlaces

El programa no sabe quién llama ni desde dónde (comprobado en el documento `03`). Sin ayuda, no distingue la tableta del aula del ordenador de un hermano mayor. La credencial de aula es esa ayuda: un código largo, uno por libro, que el programa genera al prepararlo y que solo tienen los dispositivos del aula.

**Nadie lo teclea.** El menú te da dos enlaces por clase:

| Enlace | Qué lleva | Para qué | A quién se da |
|---|---|---|---|
| **Enlace del aula** | La puerta, el aula y la credencial | Conectar cada dispositivo del aula: se abre una vez en cada uno. Si los ordenadores del centro borran lo guardado al apagarse, se deja como marcador o acceso directo y es la forma de entrar siempre | **A nadie.** Lo abres tú |
| **Enlace para familias** | La puerta y el aula | Jugar en casa | A las familias, por el canal oficial |

**Para qué sirve la credencial:**

1. **Decide dónde se ha jugado.** Una nota es del `aula` solo si llega con la credencial. Sin ella, el programa escribe `casa`, diga lo que diga el envío. Así un alumno no puede hacer que cuente lo de casa cambiando una palabra.
2. **Separa los bloqueos.** Las contraseñas falladas desde el aula y desde fuera se cuentan aparte (apartado 3.9). Desde fuera se puede estorbar el uso en casa, pero no dejar sin entrar a la clase antes de un examen.

**Lo que no es:** no es un secreto fuerte. Está guardada en cada dispositivo del aula y un alumno que sepa usar las herramientas de programador del navegador puede leerla. Si se escapa (lo verás en «Avisos»: bloqueos «desde el aula» fuera de horario), generas otra con «Cuaderno → Credencial de aula nueva» y vuelves a abrir el enlace del aula en cada dispositivo.

**Cómo se conecta un dispositivo, para que un enlace falso no robe contraseñas.** Un enlace falso podría llevar al juego de verdad pero con otra puerta, que copiaría las contraseñas. Por eso:

- **La primera conexión manda.** Si el dispositivo ya está conectado, un enlace con otra puerta no la cambia: sale un aviso, y solo se cambia desde la zona del maestro.
- **La credencial de un enlace no se da por buena sin preguntar.** Con la puerta y la clase de verdad (van en el enlace de familias) cualquiera puede escribir a mano un «enlace del aula» con una credencial inventada. Por eso, antes de guardar la credencial de un enlace, la biblioteca se la enseña a la puerta (un saludo con credencial, apartado 4.2), que contesta si es la suya. Si lo es, se guarda: es tu camino, también después de «Credencial de aula nueva». Si no lo es, no se cambia nada, la pantalla dice «Este enlace del aula no vale» y queda apuntado en la zona del maestro. Si no hay conexión para preguntar, un dispositivo que ya era del aula se queda como estaba. (Antes la credencial buena se sustituía sin comprobar. Un probador dejó así un ordenador del aula contando como «casa»: al día siguiente, la nota de otro alumno no se guardó, la marca dijo «Guardado ✔» y no hubo ningún aviso.)
- **Un dispositivo con enlace del aula al que la puerta cuenta como «casa» lo dice.** Pasa de verdad cuando generas una credencial nueva y todavía no has vuelto a abrir el enlace en ese dispositivo. Al entrar, el alumno ve en rojo «Este ordenador ya no cuenta como del aula: lo que hagas hoy no contará para nota. Avisa a tu maestro»; la marca de guardado lo repite; la zona del maestro deja de decir «es del aula»; y queda un aviso en el dispositivo.
- **Un dispositivo puede tener varias clases de la misma puerta** (el carro de tabletas que usan 5.º B y 3.º A): se abre el enlace del aula de cada una, y la pantalla de entrada pregunta primero «¿De qué clase eres?».
- **Un dispositivo sin conectar no se conecta en silencio.** El juego enseña «Vas a conectar con la clase 5B. Puerta que termina en …k3Q» y pide confirmar. Esas mismas letras van impresas en las tarjetas.
- La conexión va en el enlace detrás de una almohadilla (`#`), que el navegador no envía a los servidores de GitHub.
- La biblioteca trata todo lo que contesta la puerta como texto que no es de fiar: comprueba la forma de cada usuario y nunca lo pinta como código de página.

Queda un resto que no se puede cerrar sin escribir la dirección de la puerta en el código, cosa que las reglas del proyecto prohíben: una familia que abra por primera vez un enlace falso y confirme sin mirar las letras. Por eso la nota a las familias dice que el enlace solo llega por el canal oficial.

### 3.7 Parejas (llega con Matemópolis)

No está en la primera entrega. Queda escrito en el contrato para que el protocolo no tenga que cambiar:

- El anfitrión entra normal. El invitado escribe su contraseña en el dispositivo del anfitrión, en una casilla que no enseña las letras, con un aviso al anfitrión para que mire a otro lado.
- **El invitado no recibe un pase, solo un resguardo.** Sirve para apuntar lo suyo en ese juego y para abrir la partida de la pareja. No deja ver sus notas ni sus otras partidas. La biblioteca lo borra al terminar la pareja o al pulsar «Salir».
- Las respuestas son de quien le toca el turno (eso lo decide el juego, como ya tiene diseñado Matemópolis) y llevan `en_pareja` = `sí`.
- La partida compartida se guarda en el hueco `con-<el otro>` de los dos, **en un solo envío con los dos permisos**: el programa escribe las dos filas o ninguna. Así no pueden quedar dos copias distintas del mismo barrio.

Esto resuelve el punto más flojo del modo de parejas de Matemópolis (comprobado en su `diseno/06`, apartado 10.5): ya no hace falta la «ficha de visita», porque lo que hace el invitado va a su propio usuario.

### 3.8 Si se olvida, o si alguien la ha visto

- **Se ha olvidado:** el alumno te lo dice y tú miras tu copia.
- **Alguien la ha visto,** o no guardas copia: «Cuaderno → Nueva contraseña» (en un ordenador) genera otra, la enseña una vez, borra la huella anterior y echa de inmediato a quien estuviera dentro con la antigua. Apúntala en tu copia.
- **Para que el propio niño se dé cuenta de un uso ajeno,** al entrar lee «Tu última partida guardada: ayer a las 17:02». Los niños avisan enseguida de «yo ayer no jugué».

### 3.9 Qué se hace con quien prueba contraseñas

El programa solo puede contar por usuario. Cuenta por separado las entradas que traen la credencial de aula y las que no.

| Cinco fallos seguidos… | Desde el aula (con credencial) | Desde fuera (sin credencial) |
|---|---|---|
| La primera vez en el día | Un minuto de espera | Quince minutos |
| La segunda | Cinco minutos | Una hora |
| La tercera | Quince minutos | Cerrado para fuera hasta el día siguiente |
| La cuarta | Cerrado para el aula hasta el día siguiente | — |

- **Los bloqueos de hoy quedan apuntados en la hoja,** no solo en la memoria rápida de Google, que olvida a las seis horas sin tocarla (y cuando quiere). En la pestaña «Accesos» queda, por cada origen, cuántos bloqueos lleva hoy ese usuario, cuántos fallos sueltos y, para el aula, hasta qué hora está bloqueado (de casa no se escribe la hora: más abajo). Sin eso, quien parase justo antes del fallo que cierra «hasta mañana» y esperase seis horas volvía a empezar desde el primer escalón: un probador midió 56 contraseñas en un día desde fuera, donde este apartado dice 15. Con el arreglo, el mismo guion da 15 desde fuera y 20 desde el aula, parando o sin parar; y un bloqueo del aula sigue en pie aunque la memoria pierda sus datos. El precio: cada contraseña fallada escribe una celda (antes, entrar no escribía nunca en la hoja).
- **Una contraseña equivocada no se contesta nunca sin haber quedado apuntada en la hoja.** Para apuntarla, el programa espera el turno de escritura hasta diez segundos. Si no lo consigue, no contesta «contraseña incorrecta»: contesta «ocupado» («prueba otra vez dentro de un momento»), y mientras ese fallo no esté escrito **no comprueba ninguna otra contraseña de ese usuario**, ni buena ni mala. (La primera corrección dejaba una rendija: si la hoja estaba ocupada más de tres segundos, el fallo quedaba solo en la memoria rápida. Un probador la usó con su propia cuenta, lanzando un guardado lento justo antes de cada intento, y volvió a contar 56 contraseñas en un día. Con este arreglo el mismo guion da 15, todas apuntadas. Al timbre, con veinticinco guardados en cola, habría pasado sin que nadie lo buscara.)
- **De casa no se escribe la hora del bloqueo** (apartado 2.4). Si la memoria rápida olvida una espera de casa, esa espera se pierde, pero no la cuenta: el siguiente bloqueo es el escalón siguiente y el tercero cierra hasta mañana. En un día siguen cabiendo 15 desde fuera, se olvide lo que se olvide.
- **Tú abres antes cuando quieras:** la casilla `desbloquear` del alumno (pensada para el móvil) o «Cuaderno → Desbloquear toda la clase». **La casilla perdona una sola vez:** si el programa no consigue desmarcarla porque la hoja está ocupada, la da por atendida durante diez minutos y sigue contando fallos. (Antes, mientras la casilla siguiera marcada, no había límite.)
- **Repetir la misma contraseña equivocada no cuenta como fallo nuevo.** Un niño de 3.º que teclea cinco veces lo mismo con una letra cambiada no se queda fuera. (El programa recuerda unos minutos la huella del último intento fallido, no el intento.)
- **El intento se apunta antes de comprobar la contraseña,** con un cerrojo muy corto solo para el contador. Sin eso, treinta intentos lanzados a la vez podrían colarse todos antes de que se contara ninguno (supuesto, sin probar en real).
- **Mismo mensaje** para «ese usuario no existe» y para «contraseña equivocada», y no se cuentan fallos de usuarios que no existen.
- **Sin esperas de castigo:** una petición parada ocupa uno de los 30 sitios de Google.
- **No hay ningún freno que cierre la entrada a todos a la vez.** Con el bloqueo por usuario no hace falta, y sería la forma más fácil de dejar al colegio entero sin entrar.
- **Si la entrada falla** por bloqueo, porque la hoja está ocupada o porque no hay red, la pantalla ofrece siempre «Jugar sin cuaderno». La clase no se para.

**Cuánto protege** (calculado hoy, y corregido tras la segunda ronda). Desde fuera caben 15 intentos al día por usuario y desde el aula 20. Quien tenga la credencial de aula puede usar los dos caminos el mismo día: **35 por usuario**. Una contraseña de palabra y dos cifras tiene 50.000 combinaciones:

| Quien prueba… | Intentos al día | Probabilidad de acertar alguna en un día | Tiempo medio hasta acertar |
|---|---|---|---|
| contra **un** alumno concreto, desde fuera | 15 | 0,03 % | Unos cuatro años y medio |
| contra **los 25** de una clase a la vez, desde fuera | 375 | 0,75 % | Unos 133 días, con un aviso en la hoja desde el primero |
| contra los 25, con la credencial de aula en la mano y usando los dos caminos | 875 | 1,75 % | **Unos 57 días** (la versión anterior de esta tabla decía 100: contaba solo los 20 del aula) |

Para mantener ese ritmo hay que dejar a toda la clase cerrada cada día para el aula y para casa: lo verías el primer día, en «Avisos» y en veinticinco niños que no pueden entrar.

Lo que se ganaría es poco: ver el progreso de un usuario inventado. Si aun así prefieres más fuerza, la alternativa es una contraseña de dos palabras y dos cifras (25 millones de combinaciones), a cambio de teclear más.

**Lo que no se puede evitar:** con el enlace para familias, cualquiera puede tener cerrada la entrada **desde fuera** a toda la clase, repitiendo fallos cada día. No afecta al aula, se ve en «Avisos» y nadie pierde nada; pero en casa no podrían entrar hasta que desbloquees.

### 3.10 Qué protege todo esto y qué no

**Sí protege:**

- Que un compañero entre como otro, o vea o cambie lo de otro, sabiendo solo su usuario. Hoy basta con el alias en La Lupa y en Educación Física.
- Que un alumno pise la fila de nota de otro: la fila es de quien dice el permiso.
- Que alguien que conozca la puerta escriba filas falsas sin contraseña. Hoy puede.
- Que quien vea el buzón lea alguna contraseña.
- Que una fuga del buzón dañe a una familia: las contraseñas no son de casa y no abren nada más.
- Que el programa entregue una contraseña a nadie, ni por error. No la tiene.
- Que desde fuera se deje sin entrar a la clase en el aula.

**No protege:**

- **De quien entre en tu cuenta de Google** o tenga permiso de edición en el libro. La protección de verdad es tu cuenta, con verificación en dos pasos, y no compartir el libro.
- **De un alumno que se pone un 10 a sí mismo.** La nota sale de aciertos e intentos que manda el juego, y el juego es código a la vista. El programa rechaza lo imposible y pone topes (apartado 4.6), no deja cambiar una nota ya recibida, y decide él dónde y cuándo se hizo; pero no puede demostrar que el ejercicio se hizo. **Las notas son orientativas y tú las miras antes de Séneca.**
- **De textos cortos.** Un alumno con su permiso puede escribir un texto de hasta 60 letras en el título de sus propias filas. Queda firmado con su usuario.
- **De una contraseña compartida.** Si un niño se la dice a un amigo, deja de proteger. La contraseña separa a compañeros de clase; no detiene a quien se lo proponga de verdad.
- **De los compañeros que miran.** En la clase todos ven qué usuario toca cada uno.
- **De quien quiera molestar:** cualquiera puede llamar a la puerta muchas veces y dejar el cuaderno lento un rato. No se pierde nada (los juegos esperan y reintentan, y siempre se puede jugar sin cuaderno). Si se repite, se archiva la puerta y se publica otra.
- **De lo que queda en un dispositivo compartido.** Lo pendiente de un alumno espera en la memoria del navegador sin protección: el siguiente, con las herramientas de programador, puede leerlo o cambiarlo antes de que suba. Es lo mismo que pasa hoy con los perfiles locales. Para reducirlo, en los dispositivos del aula no se deja la partida de nadie una vez confirmada (apartado 5.4).

### 3.11 Reglas para quien construya el programa

Si se olvidan, abren agujeros. Van al contrato.

1. **La puerta solo devuelve texto,** nunca una página. Las tarjetas se abren en un cuadro dentro de la hoja.
2. **No se apunta nunca el envío recibido** en ningún registro, ni la contraseña ni los permisos en «Avisos» ni en errores. El error `interno` no devuelve detalles. (El programa del que se hereda devuelve hoy el texto del fallo; comprobado en `aula.gs`, líneas 177 y 441.)
3. **Todo lo que es al azar** (ingrediente secreto, clave de firma, sales, contraseñas, colas de las aulas, credencial) sale del generador de identificadores de Google, no del generador corriente de números.
4. **«Preparar» nunca vuelve a generar secretos que ya existen.** Si encuentra filas en «Accesos» y ningún secreto, es que el libro es una copia: avisa «Este libro es una copia: hay que generar contraseñas nuevas» y no hace nada más.
5. **El programa lleva la anotación que limita su permiso al libro en el que vive,** y una prueba lo comprueba. (El programa del que se hereda no la lleva; comprobado hoy.) De eso depende que por la puerta no se pueda llegar a «Mi vista» ni al resto de tu Drive.
6. **El programa no llama a ningún otro sitio de internet.**

---

## 4. El protocolo

Es la **versión 3** del idioma en que hablan los juegos y la hoja. Hereda de la versión 2 (La Lupa y Educación Física) todo lo que funcionaba y le añade los permisos.

### 4.1 Reglas generales

- **Todo es un envío de texto plano** a la puerta, sin cabeceras propias, y el juego **lee la respuesta**. Es el único modo que no bloquea el navegador y que permite saber si se guardó (documento `03`, apartado 1.3). **Que la respuesta se pueda leer desde una web de GitHub está sin probar en real: es la primera comprobación.**
- **Nada secreto en la dirección.** La contraseña, los permisos y la credencial van siempre dentro del envío.
- Los campos se llaman `clave`, `pase`, `resguardo` y `credencial`. No se usa ningún campo llamado `c` ni `sid`, que Google tiene reservados.
- **La respuesta es siempre un texto con `ok`.** Solo `ok: true` da algo por hecho. Cualquier otra cosa (error, respuesta ilegible, sin red, más de 45 segundos) significa «no confirmado»: no se borra nada y se reintenta.
- **Repetir un envío no duplica nunca.** Cada elemento lleva su `id`, y el programa lo guarda bajo el usuario del permiso.
- **Para borrar un elemento de la lista de pendientes basta con «recibido».** Solo la partida necesita que la respuesta diga algo más. Esto deja abierta una salida si la hoja resulta lenta (apartado 11).
- **Una sola petición en marcha por navegador,** aunque haya varios juegos abiertos en varias pestañas (apartado 5.3).
- **Las horas las pone Google.** Toda respuesta trae la `hora` de Google; la biblioteca calcula con ella cuánto se equivoca el reloj del dispositivo y corrige las fechas que manda.

### 4.2 `hola`: probar la conexión

No necesita permiso. Es lo que usa «Probar conexión».

```json
{ "v": 3, "accion": "hola" }
```
```json
{ "ok": true, "v": 3, "abierto": true, "libro": "b-7k2m9x4q", "fin": "2027-09-30",
  "juegos": ["matemopolis", "lalupa", "multiplicopolis", "pabellon", "verbopolis"],
  "tipos": ["nota", "destreza", "sesion", "evidencia", "partida"],
  "hora": "2027-01-12T09:02:11Z" }
```

- `libro`: el identificador de este libro. Si un dispositivo tenía guardado otro, aparta lo viejo (apartado 5.6).
- **Con `"credencial": "…"` en el saludo,** la respuesta trae además `"aula": true` o `false`: si esa credencial es la de aula de este libro. Es lo que usa la biblioteca para comprobar un enlace del aula antes de fiarse de él (apartado 3.6). Sin ese campo, la respuesta es la de siempre. La credencial tiene 32 letras al azar: probando no se acierta.
- `fin`: la fecha de fin de curso. **Para qué sirve de verdad:** ese día el programa empieza a recordarte (al abrir el libro y en la página del maestro) que toca cerrar el curso y borrar el libro. **Los dispositivos no borran nada por esa fecha:** solo borran lo suyo cuando tú cierras el curso (o en el caso raro del punto «Si la puerta ya no existe», más abajo). La guía y la página decían «pasado ese día, los dispositivos borran lo que tengan», y un probador comprobó que no es lo que pasa. Como una fecha a menos de un mes es casi siempre un error al teclear, el programa pide confirmarla. Te lo pregunta «Preparar» al crear el libro (por defecto, el 30 de septiembre). Se puede escribir como `30/09/2027` o como `2027-09-30`; **no se admite una fecha que ya ha pasado ni una a más de catorce meses**, y si no vale se vuelve a preguntar en vez de usar otra en silencio. Se cambia después con «Cuaderno → Cambiar la fecha de fin de curso» o en la página del maestro.
- Pasado ese día, la biblioteca borra del dispositivo lo que tenga del cuaderno, **pero no por lo que diga el reloj del dispositivo.** Un ordenador con la pila gastada puede arrancar creyendo que es otro año. Cuando el reloj del dispositivo dice que el curso ha acabado, la biblioteca pregunta con `hola`: solo borra si la **hora de Google** de esa respuesta es posterior al `fin` que trae esa misma respuesta (o si dice `abierto: false`). Sin respuesta, ese día no borra nada. Y antes de borrar intenta subir lo que hubiera pendiente. (La primera versión borraba por el reloj del dispositivo: un probador perdió así dos notas sin subir con solo poner el reloj en hora.)
- **Si la puerta ya no existe** (el curso ha acabado de verdad y has borrado el libro, apartado 9.4), no va a contestar nunca. Para que lo del cuaderno no se quede para siempre en el dispositivo, la biblioteca lo borra sin confirmación cuando al dispositivo le ha parecido que el curso había acabado en **tres días distintos de uso y hace ya una semana del primero**. Un reloj equivocado un día no llega a eso, y en cuanto la puerta contesta, manda lo que diga ella. **Y como esos días los cuenta el reloj del propio dispositivo, lo que quedara sin subir no se tira: se aparta** (clave `cuaderno-apartado`) y se puede descargar desde la zona del maestro. Solo se borra del todo lo que confirma la puerta. (Un probador abrió un juego tres veces en tres horas con el reloj en hora, once meses adelantado y tres años adelantado, y los tres elementos pendientes desaparecieron.)
- `tipos`: los tipos de elemento que este programa entiende. Los juegos se actualizan solos al publicarse y el programa lo pegas tú a mano, así que lo normal es que el juego vaya por delante. Si un juego nuevo quiere mandar un tipo que el programa todavía no conoce, la biblioteca **no lo envía ni lo pierde**: lo conserva y avisa en la zona del maestro, «Hay que actualizar el programa de la hoja».

Además, si abres la dirección de la puerta en el navegador, sale ese mismo texto. Sirve para ver de un vistazo si está viva.

### 4.3 `lista`: los usuarios de una clase

No necesita permiso, pero sí el código de aula completo, con su cola de ocho letras. Solo devuelve usuarios inventados y su figurita. Los códigos que no existen se cuentan: a los doscientos en una hora, se apunta en «Avisos».

```json
{ "v": 3, "accion": "lista", "aula": "5B-k7m2" }
```
```json
{ "ok": true, "aula": "5B-k7m2", "curso": "5",
  "usuarios": [ { "usuario": "lince-27", "figura": 4 }, { "usuario": "nutria-52", "figura": 9 } ] }
```

### 4.4 `entrar`

Devuelve **en una sola respuesta** los dos permisos, la partida de ese juego y las destrezas del alumno en todos los juegos. Así 25 alumnos entrando son 25 peticiones y no 75.

```json
{ "v": 3, "accion": "entrar", "juego": "lalupa", "aula": "5B-k7m2",
  "usuario": "lince-27", "clave": "cometa47", "credencial": "a7Qk…" }
```
```json
{ "ok": true, "pase": "eyJ1IjoibGluY2UtMjciLC…", "caduca": "2027-01-12T11:02:00Z",
  "resguardo": "eyJyIjoibGluY2UtMjciLC…",
  "usuario": "lince-27", "aula": "5B-k7m2", "curso": "5", "donde": "aula", "de_casa": "progreso",
  "libro": "b-7k2m9x4q", "trimestre": 2,
  "partidas": [ { "hueco": "principal", "guardado": "g-8842", "avance": 37,
                  "actualizado": "2027-01-11T17:02:00Z", "datos": { "…": "…" } } ],
  "destrezas": [ { "juego": "lalupa", "destreza": "tilde-agudas", "nivel": 3, "estado": "dominada", "aciertos": 58, "intentos": 61 },
                 { "juego": "verbopolis", "destreza": "preterito-imperfecto", "nivel": 2, "estado": "por-repasar", "aciertos": 12, "intentos": 21 } ],
  "tipos": ["nota", "destreza", "sesion", "evidencia", "partida"],
  "ritmo": 120, "hora": "2027-01-12T09:02:12Z" }
```

Si falla:

```json
{ "ok": false, "error": "clave", "mensaje": "Usuario o contraseña incorrectos." }
{ "ok": false, "error": "bloqueado", "espera": 60, "mensaje": "Demasiados intentos. Pídele ayuda a tu maestro." }
```

- `credencial` solo la mandan los dispositivos del aula. `donde` es lo que el programa ha decidido con ella, y `de_casa` le dice a la biblioteca qué puede mandar desde un dispositivo de casa.
- **`en_espera`** (casi siempre una lista vacía): las partidas de ese juego que subieron sin el alumno delante desde otro dispositivo y no continuaban la de la hoja (apartado 2.10). Tienen la misma forma que las de `partidas`. La biblioteca las junta con la partida normal usando la función de juntar del juego y guarda el resultado diciendo, en `sobre`, en cuáles se apoya.
- Si la respuesta es `{ "ok": false, "error": "ocupado" }`, la hoja no ha podido apuntar un fallo de contraseña y no ha comprobado nada (apartado 3.9): se prueba otra vez en un momento.
- `nivel` es `nivel_maestro` si tú lo has escrito (en el ejemplo, el 2 de Verbópolis). Nunca viajan `nota_maestro` ni `cuenta`: lo que tú decides sobre una nota lo comunicas tú.
- `ritmo` son los segundos que el juego deja pasar entre dos envíos automáticos (apartado 11). Lo dicta el programa para poder ajustarlo sin tocar los juegos.
- Con `"invitado": true` (parejas), la respuesta trae solo el resguardo y la partida de la pareja.
- Cuando exista la pestaña «Tareas», la respuesta traerá también `tareas`.

### 4.5 `guardar`

Un paquete con el permiso y hasta 40 elementos. Hay cinco tipos, uno por pestaña:

| `tipo` | Va a | Qué pasa si ya existía esa fila (de ese mismo usuario) |
|---|---|---|
| `nota` | Notas | Se queda la primera; solo se actualiza el `sello` (la `propuesta` sí se sustituye) |
| `destreza` | Destrezas | Se le suma lo nuevo (o se sustituye, si el juego manda totales), si se acepta la partida del mismo paquete |
| `sesion` | Sesiones | Se queda el mayor de cada contador |
| `evidencia` | Evidencias | No se hace nada: ya estaba (se busca en todo lo recibido en los últimos 36 días) |
| `partida` | Partidas | Se guarda si continúa lo que hay; si no, «conflicto» |

```json
{ "v": 3, "accion": "guardar", "juego": "lalupa", "pase": "eyJ1IjoibGluY2UtMjciLC…", "credencial": "a7Qk…",
  "items": [
    { "id": "r-k3f9x2mq", "tipo": "nota", "cuando": "2027-01-12T09:41:00Z",
      "datos": { "codigo": "LCL.5.5.1", "aciertos": 9, "intentos": 10,
                 "clase": "caso", "titulo": "El caso de la tilde perdida", "sello": 3 } },
    { "id": "tilde-agudas", "tipo": "destreza", "cuando": "2027-01-12T09:41:00Z",
      "datos": { "area": "LCL", "destreza": "tilde-agudas", "nombre": "Tilde en las agudas",
                 "nivel": 3, "estado": "dominada", "aciertos": 58, "intentos": 61, "dias": 7 } },
    { "id": "20270112-k3f9", "tipo": "sesion", "cuando": "2027-01-12T09:41:00Z",
      "datos": { "dia": "2027-01-12", "minutos": 31, "actividades": 3, "respuestas": 42, "aciertos": 35 } },
    { "id": "g-8843", "tipo": "partida", "cuando": "2027-01-12T09:41:00Z",
      "datos": { "hueco": "principal", "sobre": ["g-8842"], "avance": 38, "datos": { "…": "…" } } }
  ] }
```
```json
{ "ok": true, "recibidos": 4, "rechazados": [], "aplazados": [], "ritmo": 120, "hora": "2027-01-12T09:41:03Z" }
```

**Cada elemento acaba de una de tres maneras:**

- **Recibido:** está en la hoja. Sale de la lista de pendientes.
- **Rechazado:** es imposible por sí mismo (más aciertos que intentos, un criterio que no existe, un texto demasiado largo). Vuelve en `rechazados` con su motivo, se apunta en «Avisos», se enseña en la zona del maestro y no se reintenta.
- **Aplazado:** es correcto, pero hoy no entra (se ha pasado un tope del día, o es una partida en conflicto que llega con resguardo). **No se pierde:** se queda en la lista de pendientes y vuelve a intentarse.

**Cómo se guarda una nota.** La nota la calcula el programa a partir de aciertos e intentos, con la escala común. Solo acepta una nota ya hecha, entera y entre 1 y 10, cuando la clase es `propuesta` y el juego está apuntado para ello. La propuesta lleva en su `id` el criterio y el trimestre (`propuesta-MAT.3.1.2-t2`), para que la del segundo trimestre no pise la del primero; si el juego dice «sin nota», la fila se queda con la nota vacía. (Dentro del envío, `clase` es lo que en la pestaña «Notas» se llama `tipo`; se llama distinto porque cada elemento ya tiene su propio `tipo`.)

**Cómo se guarda una partida.** Cada guardado tiene su identificador y dice **en qué guardados se apoya** (`sobre`): el último que le confirmaron a ese dispositivo y los que ha enviado después sin recibir confirmación. El programa mira el `guardado` que hay en la hoja:

| Lo que hay en la hoja… | Qué hace el programa |
|---|---|
| es este mismo guardado | Contesta «recibido» y no escribe: ya estaba (es un reenvío) |
| es uno de la lista `sobre` | Lo guarda: continúa lo que había |
| es otro distinto, y el envío trae **pase** (el alumno está delante) | **Conflicto:** otro dispositivo guardó por su cuenta. Devuelve la partida que hay en la hoja, y el juego las junta en el momento |
| es otro distinto, y el envío trae **resguardo** (el alumno no está) | La guarda aparte, en una fila «en espera» (apartado 2.10), y contesta «recibido». No devuelve nada: con resguardo no se lee nada de la hoja |

Cuando una partida entra (porque es nueva o porque continúa la de la hoja), el programa borra las filas en espera cuyo identificador venga en su lista `sobre`: ya están dentro de ella.

Esta regla existe porque lo normal es que el niño cierre la pestaña justo cuando el último guardado va de camino: el programa lo guarda, pero nadie lee la respuesta. Con una regla más simple («se guarda solo si parte de la última versión»), al día siguiente el juego chocaría contra su propio guardado de ayer (ejecutado hoy en el modelo: un solo dispositivo y una respuesta perdida dan un conflicto falso).

**Cuando el conflicto es de verdad,** la biblioteca llama a la función de juntar del juego (La Lupa ya la tiene) y vuelve a enviar. **Lo que junta con la partida de la hoja es la partida que el juego tiene en ese momento, no la foto que se envió:** un guardado tarda segundos (al timbre, más) y el alumno sigue jugando mientras tanto. (Antes juntaba la foto, y el nivel terminado durante el envío desaparecía sin aviso: jugados a1, a3, a4 y b2, en la hoja quedaban a1, a3 y b2. Lo ejecutó un probador, y en sus simulaciones le pasaba a uno de cada veinticinco alumnos.) Si el juego no sabe juntar, como Matemópolis con dos barrios, **se queda la de mayor `avance`** y, a igualdad, la que ya está en la hoja. **Nunca se pregunta al alumno** y nunca se usa la hora del dispositivo para decidir. La partida no se junta en el servidor: así hay una sola función de juntar por juego, y el programa no necesita saber nada de cada juego.

**Las destrezas van con su partida.** Si la partida del paquete entra en conflicto, sus destrezas vuelven aplazadas y suben después, con la partida ya juntada. Si la partida queda «en espera», sus destrezas sí entran: son añadidos, y sumar no pisa nada.

**Las destrezas se suman.** Cada destreza viaja con un campo `mas`: una lista corta de añadidos, cada uno con su identificador y con los aciertos y los intentos que ese dispositivo ha sumado desde su último guardado confirmado.

```json
{ "id": "tilde-agudas", "tipo": "destreza",
  "datos": { "area": "LCL", "destreza": "tilde-agudas", "nombre": "Tilde en las agudas", "nivel": 2, "estado": "le-sale",
             "aciertos": 24, "intentos": 30, "dias": 7, "auto": true,
             "mas": [ { "id": "k3f9x2", "aciertos": 9, "intentos": 10 } ] } }
```

- El programa suma cada añadido a lo que hay en la hoja y apunta su identificador, con su día, en la columna `sumados` (apartado 2.7). **Un añadido que ya está apuntado no se vuelve a sumar:** por eso un reenvío, o una respuesta que se perdió, no cuenta dos veces.
- La biblioteca nunca toca un añadido que ya ha viajado: lo que el alumno hace después va en un añadido nuevo. **Tampoco funde dos que hayan viajado.** Caben cuarenta por envío; si un dispositivo junta más (mucho rato jugando sin red), los que sobran salen en el envío siguiente. (Antes cabían ocho y, al pasar de ocho, la biblioteca fundía el más viejo con el siguiente bajo un identificador nuevo: lo que la hoja ya había contado se contaba otra vez. Un probador lo vio a los 24 minutos de jugar sin wifi.)
- `dias` viaja por compatibilidad, pero el programa no lo usa: los días los cuenta la hoja (apartado 2.7).
- Con resguardo, una destreza **sin** `mas` (un total que sustituye) no se guarda: vuelve aplazada con el motivo `entrada` y espera a que el alumno entre.
- `aciertos` e `intentos` son el total que cree ese dispositivo; con `mas`, el programa no los usa. Con `"auto": true` (el estado lo calculó la biblioteca, no el juego), el programa recalcula `estado` y `nivel` con los totales de la hoja.
- Sin `mas`, la fila se sustituye entera, como en la primera versión. Es añadir un campo: cabe en la versión 3 (apartado 4.8).

**Las evidencias repetidas se buscan por fecha.** La primera versión miraba solo las últimas 2.000 filas de «Evidencias», que comparten todas las clases; un probador metió 2.200 filas de otros alumnos entre un envío y su reintento, y la evidencia se escribió dos veces. Ahora el programa mira todo lo recibido en los últimos 36 días (lo que dura el resguardo, y un día más), y con esas mismas filas cuenta el tope diario. Y si alguna evidencia llega con una fecha de fuera de ese plazo (el dispositivo la tuvo pendiente más de cinco semanas, o su reloj estaba mal), mira la pestaña entera: una evidencia no se escribe dos veces. (Un probador reintentó una a los 37 días y salieron dos filas.)

### 4.6 Lo que el programa comprueba antes de guardar

La lista cerrada de campos no basta: hay que mirar también lo que llevan dentro. Por la puerta no llega solo lo que mandan los juegos, llega lo que mande cualquiera con un permiso.

**Valores:**

- `juego`, `area`, `clase` y `estado` salen de listas cerradas.
- `codigo` tiene que existir para el área y el curso del alumno.
- Los identificadores, de 4 a 60 letras, cifras y guiones.
- `titulo` y `nombre`: 60 letras como mucho, en una línea, sin empezar por `=`, `+`, `-`, `@` ni por un apóstrofo, y **sin caracteres invisibles** en ningún sitio (espacio de anchura cero, marcas de dirección, guion blando…). Uno de esos delante de un `=` escondía la fórmula a este filtro, y una herramienta posterior puede quitarlo y dejar el `=` al principio. La biblioteca de los juegos los quita antes de enviar.
- `lugar`, `actividad` y `evento` de una evidencia: tienen que ser textos (una lista o un número no valen), con forma de identificador corto.
- `datos` de una evidencia: 600 caracteres, y solo números, sí o no e identificadores cortos.
- La partida: sin los campos prohibidos del apartado 2.10.
- Del usuario `pantalla`, solo evidencias.
- De un envío sin credencial de aula, solo partida, destrezas y la sesión del día sin minutos, salvo que la clase tenga `de_casa` = `todo`.

**Fechas:** el programa acepta la fecha que dice el elemento si no es futura y no es más de **treinta y cinco días** anterior al momento en que llega (lo mismo que dura el resguardo). Si no, usa la fecha de llegada y lo apunta en «Avisos». Así una tableta con el reloj en 2020 no manda las notas a un trimestre que no existe, y nadie elige el trimestre de su nota. (La primera versión decía diez días: lo que se quedaba pendiente la última clase antes de Navidad subía en enero con fecha de enero y contaba para el segundo trimestre. Lo ejecutó un probador.)

**La nota ya calculada (`propuesta`)** es la única que no sale de aciertos e intentos, así que se mira más: el juego tiene que estar en la columna `propuestas` de esa clase; el criterio tiene que ser **del área de ese juego**; el trimestre de su identificador tiene que ser el de hoy según las fechas de «Clases» (o el anterior, durante los 21 días siguientes a su final, y solo si su fila del «Resumen» no tiene ya la marca `copiada`); y si las fechas de los trimestres no están bien escritas, no se admite ninguna. Se acepta que un alumno pueda inflarse una nota mandando ejercicios falsos (apartado 3.10), pero no que con una sola fila elija su nota y su trimestre.

**Lo que esto protege y lo que no, dicho claro.** El programa no puede distinguir lo que calcula Matemópolis de lo que escribe a mano un alumno con su contraseña: las dos cosas llegan igual. Un probador pidió «atar el pase al juego por el que se entró»; no se ha hecho, porque no cierra nada: al alumno le basta con pedir el pase diciendo que es Matemópolis. Lo que sí se ha hecho es que **admitir** una propuesta ya no sea **darla por buena**: eso lo decide «Actualizar resumen» mirando si hay algo jugado que la respalde y si cuadra con la media, y cuando no, la casilla queda vacía y decides tú (apartado 2.11). Un alumno decidido que mande además sesiones y notas falsas coherentes puede seguir engañando al programa, igual que puede inflarse cualquier otra nota; lo que no puede es hacerlo con una fila y sin dejar rastro.

**Lo que queda abierto con las fechas.** Durante cinco semanas se admiten notas con fecha atrasada, y eso incluye un trimestre recién cerrado: está hecho a propósito, para lo que se quedó sin subir antes de vacaciones. A cambio, «Actualizar resumen» avisa de toda nota que llega con más de tres días de retraso y de toda fila ya pasada a Séneca que cambia (apartado 2.11). La frase de arriba «nadie elige el trimestre de su nota» vale para un trimestre que acabó hace más de cinco semanas; para el que acaba de cerrar, la defensa es el aviso.

**Topes por usuario,** para que un alumno con su permiso no pueda llenar la hoja ni tenerla ocupada (calculado por los revisores: sin topes, unos 50.000 envíos llenan el libro entero):

| Tope | Valor | Si se pasa |
|---|---|---|
| Tiempo mínimo entre dos envíos del mismo usuario | 20 segundos (3 después de un conflicto de partida, para que la partida ya juntada pueda volver enseguida) | Error `despacio`, sin llegar a pedir turno para escribir |
| Notas nuevas al día | 60 | Lo que sobra queda aplazado hasta mañana y se apunta en «Avisos» |
| Evidencias al día | 200 | Igual |
| Sesiones nuevas al día | 10 | Igual |
| Destrezas por alumno y juego | 300 | Rechazo |
| Huecos de partida por alumno y juego | 5 | Rechazo |

Los valores son supuestos razonables y se ajustan con el uso: una tableta que ha estado una semana sin red sube unas cinco sesiones y unas decenas de notas, muy por debajo.

**Tamaños:** 1.000.000 de caracteres y 40 elementos por envío; 900.000 caracteres por partida. Son los de `aula.gs` (comprobado). El envío admite más que la partida a propósito: si fuera al revés, una partida grande no cabría nunca y se reintentaría sin fin.

### 4.7 Errores

| `error` | Qué significa | Qué hace el juego |
|---|---|---|
| `formato` | El envío no se entiende | No reintenta; avisa en la zona del maestro |
| `version` | El programa no habla esa versión | Avisa: «Hay que actualizar el programa de la hoja» (o el juego) |
| `juego` | Juego desconocido para el programa | Avisa en la zona del maestro |
| `aula` | Esa clase no existe o está cerrada | Avisa en la zona del maestro |
| `clave` | Usuario o contraseña incorrectos | Deja volver a intentarlo |
| `bloqueado` | Demasiados fallos; trae `espera` en segundos | «Pídele ayuda a tu maestro» y ofrece jugar sin cuaderno |
| `pase` | Permiso caducado o no válido | Pide entrar otra vez. Lo pendiente no se borra |
| `despacio` | Dos envíos del mismo usuario demasiado seguidos; trae `espera` | Espera y reintenta solo |
| `ocupado` | La hoja está atendiendo a otros | Reintenta solo |
| `grande` | El envío pasa del tamaño máximo | Lo reparte en varios y reintenta |
| `columnas` | El programa no reconoce las cabeceras de una pestaña | No reintenta; avisa en la zona del maestro. Nada se pierde |
| `cerrado` | El curso está cerrado | Avisa y borra del dispositivo lo del cuaderno |
| `interno` | Fallo del programa. No trae detalles | Reintenta más tarde |

### 4.8 Versiones

- Todo envío y toda respuesta llevan `v: 3`.
- Dentro de la versión 3 **solo se añade**: campos nuevos, tipos nuevos, acciones nuevas. Nunca se cambia el nombre ni el significado de un campo. Un programa antiguo dice qué tipos entiende (`tipos`) y la biblioteca guarda lo demás hasta que se actualice.
- Un cambio que rompa sería la versión 4, y el programa atendería las dos durante un curso.
- **Actualizar el programa no descoloca las hojas:** busca sus columnas por nombre y añade las que le falten (apartado 2.1, regla 3). La regla heredada, apartar la pestaña y crear otra, se abandona: ejecutada hoy con el programa real, dejó las notas y las correcciones del maestro en una pestaña vieja.
- Publicar una versión nueva del programa **editando la implementación** conserva la dirección; crear una implementación nueva la cambia (comprobado en el documento `03`).

### 4.9 Cómo conviven los protocolos viejos

Hoy hay cuatro receptores. El cuaderno es un quinto, **nuevo y separado**, que con el tiempo deja solo uno.

| Protocolo | Quién lo usa hoy | Qué pasa con él |
|---|---|---|
| **1** (sin confirmación) | Multiplicópolis y Verbópolis, contra hojas cuyos programas no están en ningún repositorio | **No se toca ni se imita.** Sus puertas hay que revisarlas y cerrarlas ya (apartado 6.1) |
| **2** (con confirmación, sin contraseña) | La Lupa y Educación Física, en código. Ninguno de los dos se ha probado nunca con Google de verdad (lo dicen sus propios documentos) | **Se retira sin migración,** porque no hay datos reales en ninguna hoja (supuesto: pregunta 2). Cada juego conserva su cliente viejo apagado hasta pasarse |
| **3** | El cuaderno | El único que acepta el programa nuevo |

- **El programa nuevo solo habla la versión 3.** Si le llega un envío de la versión 1 o 2, contesta `{"ok": false, "error": "version"}` con una frase clara. No acepta escrituras sin permiso «por compatibilidad»: sería reabrir las dos debilidades que se quieren cerrar.
- **Los prefijos de cada juego en el navegador no cambian:** `multiplicopolis-`, `lalupa-`, `pabellon-`, `verbopolis-` y `matemopolis-` siguen siendo de cada juego. Lo del cuaderno va con un prefijo nuevo, `cuaderno-`.
- **Cada juego decide con una sola pregunta:** «¿hay cuaderno conectado en este dispositivo?». Si lo hay, usa la biblioteca. Si no, se comporta como hoy.

---

## 5. La biblioteca común

Un archivo, `cuaderno.js`: módulo de JavaScript sin dependencias, igual para todos los juegos. Un segundo archivo opcional, `cuaderno-entrada.js`, trae la pantalla de entrada ya hecha (lista de usuarios, contraseña, «¿Eres Lince 27?», «Jugar sin cuaderno»), que cada juego viste con sus colores o sustituye por la suya.

### 5.1 Lo que ofrece a un juego

| Función | Qué hace |
|---|---|
| `crearCuaderno({ juego, area, partida, juntar, olvidar })` | Prepara la biblioteca para ese juego. El juego le da tres funciones suyas: `partida` monta lo que sube, **campo a campo, desde su lista de campos permitidos**; `juntar` une dos partidas, si el juego sabe; `olvidar` borra del dispositivo lo que el juego guarda de un usuario |
| `conectado()` | Dice si en este dispositivo hay puerta y aula puestas |
| `pantallaDeEntrada(elemento)` | La entrada completa ya hecha. Devuelve la sesión, o nada si el alumno juega sin cuaderno |
| `lista()` y `entrar({ usuario, clave })` | Lo mismo, por piezas, para el juego que pinte su propia entrada |
| `quien()` | Quién está dentro ahora |
| `salir()` | Sube lo del alumno y borra el pase. Espera medio minuto (un minuto como mucho, si lo que falta se sabe que acaba enseguida): si la puerta dice «despacio», espera lo que dice y vuelve a enviar; si la partida choca con la de otro dispositivo, la junta y la reenvía con el pase todavía vivo. Lo que quede sigue subiendo solo, con el resguardo |
| `sesion.partida(hueco)` | La partida que ha traído la entrada |
| `partidaCambiada({ hueco, avance })` | Avisa de que hay partida nueva por subir. La biblioteca se la pide al juego en el momento de enviar y, además, **guarda una copia en el dispositivo** en ese mismo momento (si la partida es grande, como mucho cada cinco segundos), por si el ordenador se apaga de golpe |
| `apuntarResultado({ actividad, destrezas, minutos, evidencia })` | Lo que ha pasado en una actividad. Suma a la sesión de hoy, anota las destrezas y, si se pide, deja una evidencia |
| `apuntarNota({ id, criterio, aciertos, intentos, titulo, clase })` | Una nota por criterio. La biblioteca monta el código único con el área y el curso del alumno |
| `destrezas()` | Las destrezas del alumno en todos los juegos, tal como llegaron al entrar |
| `estado()` y `alCambiar(funcion)` | Para pintar «Guardando…», «Guardado ✔» o «Pendiente de guardar (3)» y, cuando el alumno ya ha salido, «Guardando lo de Lince 27… no cierres todavía» o «Todo guardado ✔ Ya puedes cerrar» |
| `enviarAhora()` | Envía sin esperar. Para el botón del maestro |
| `borrarDispositivo()` | Envía lo que pueda y quita de este dispositivo todo lo del cuaderno y lo de los juegos |
| `nota()`, `calificacion()`, `codigoDeCriterio()` | La escala común, para que ningún juego la repita |

### 5.2 Ejemplo de uso

```js
import { crearCuaderno } from "./cuaderno/cuaderno.js";
const cuaderno = crearCuaderno({ juego: "verbopolis", area: "LCL",
  partida: () => ({ puntos: partida.puntos, niveles: partida.niveles }),   // solo campos de la lista permitida
  olvidar: usuario => borrarLoDe(usuario) });
const sesion = await cuaderno.pantallaDeEntrada(document.querySelector("#entrada")); // nada = juega sin cuaderno
let partida = (sesion && sesion.partida("principal")) || partidaNueva();
cuaderno.alCambiar(e => { document.querySelector("#guardado").textContent = e.texto; }); // «Guardado ✔»
// … el alumno juega un nivel …
cuaderno.apuntarResultado({ actividad: "nivel-4", minutos: 6, destrezas: [{ destreza: "preterito-imperfecto", aciertos: 8, intentos: 10 }] });
cuaderno.apuntarNota({ id: "eval-" + evaluacion.id, criterio: "5.1", titulo: evaluacion.titulo, aciertos: 17, intentos: 20 });
cuaderno.partidaCambiada({ avance: partida.puntos });
document.querySelector("#salir").onclick = () => cuaderno.salir();
```

El juego no sabe nada de direcciones, permisos, reintentos ni hojas. El `id` de la nota (`eval-12`) es el mismo para toda la clase, y no pasa nada: cada alumno tiene su fila, porque el programa la guarda bajo el usuario del permiso.

### 5.3 La lista de pendientes y los reintentos

- Todo lo que se apunta **se guarda primero en el dispositivo** y después se intenta subir.
- **Solo se borra de la lista lo que el programa confirma.**
- La lista es **por usuario** y lleva al lado su resguardo. Sale con el pase si el alumno está dentro y, si no, con el resguardo.
- Lo que se actualiza (la sesión de hoy, una destreza) ocupa un solo sitio en la lista: lo nuevo sustituye a lo viejo. De la partida se apunta «hay partida por subir», con una copia al lado (se borra en cuanto la hoja confirma). La primera versión no guardaba copia mientras se jugaba, solo al ocultar o cerrar la página, y un apagón se llevaba lo jugado desde el último guardado: un probador perdió así dos niveles. El coste es sitio en la memoria del navegador (una partida por alumno con cosas sin subir). Así la lista no crece y un envío típico ocupa uno o dos mil caracteres (supuesto, a partir de la medida de 1.250 del documento `03`).
- **Cuándo envía:** al terminar una actividad, respetando el `ritmo`; al pulsar «Salir»; al volver la conexión; al abrir cualquier juego en un dispositivo donde hay pendientes de alguien; y **al cerrar u ocultar la pestaña**, siempre, aunque ya haya otro envío en marcha (repetir no duplica) y **aunque el alumno ya haya pulsado «Salir»**: entonces el envío de cierre va con el resguardo.
- **El envío de cierre** lo termina el navegador aunque la página se cierre, pero admite poco: 64 KiB, que son bytes y no letras (una «ñ» ocupa dos). Lleva primero notas, sesión y destrezas, que son pequeñas, y la partida solo si cabe. Sin probar en tabletas.
- **Si hay atraso,** no espera el `ritmo`: envía un paquete cada 20 segundos hasta ponerse al día. El `ritmo` es para los envíos durante el juego.
- **Si la respuesta es «ocupado»:** espera entre 5 y 15 segundos, al azar, y dobla la espera cada vez hasta cinco minutos. Si no hay red: 15 segundos, 30, un minuto… hasta cinco. El azar evita que toda la clase reintente a la vez.
- **Varias pestañas.** Todos los juegos comparten la misma lista. Para que dos pestañas no envíen lo mismo a la vez, el turno de envío se pide al navegador con su cerrojo entre pestañas. La lista se lee de la memoria del navegador cada vez, nunca de una copia. Y cada pestaña lleva **su propia marca** de «partida por subir» y recuerda sobre qué guardado está su partida, para que una pestaña atrasada provoque un conflicto en vez de pisar a la otra en silencio. (En la primera versión la marca era una sola para todas las pestañas: con una pestaña duplicada, la que enviaba borraba la marca y la otra creía que lo suyo ya estaba guardado.) Una pestaña duplicada empieza, además, su propia fila de «Sesiones», para que los minutos de las dos se sumen.
- **Si la memoria del navegador se llena** (todos los juegos comparten unos 5 MiB): la marca lo dice en rojo, se avisa en la zona del maestro y la biblioteca borra lo ya confirmado de usuarios que llevan semanas sin entrar. Nunca borra en silencio algo sin enviar.

### 5.4 Cuándo se cierra la sesión y qué queda en el dispositivo

| Momento | Qué hace la biblioteca |
|---|---|
| Se abre o se recarga un juego con un pase vivo | Pregunta «¿Eres Lince 27?». «No soy yo» cierra la sesión |
| Diez minutos sin tocar nada, en un dispositivo del aula | Envía lo pendiente, borra el pase y vuelve a la entrada. (El usuario `pantalla` no se cierra por esto: la pizarra puede pasar un rato sin que nadie la toque) |
| «Salir» | Envía lo pendiente y borra el pase. Mientras sube, la pantalla dice «Guardando… no cierres todavía». **Después de salir la marca no se queda en blanco:** si queda algo de ese alumno, dice «Guardando lo de Lince 27… no cierres todavía» y, cuando ya está todo, «Todo guardado ✔ Ya puedes cerrar». Sale también en la pantalla de entrada. Si no hay red: «No hay conexión. Lo que falta se queda en este dispositivo y subirá solo. Avisa a tu maestro» |
| El pase caduca (dos horas) | Pide entrar otra vez. Lo pendiente sigue en su lista |
| **El alumno sale de un dispositivo del aula y todo lo suyo está confirmado** | Llama a `olvidar`: en ese dispositivo **no queda la partida de nadie**. La partida ya está en la hoja y vuelve al entrar, allí o en cualquier otro |
| Llega la lista de la clase y un usuario ya no está | Borra del dispositivo lo que quedara de él |
| La puerta dice `cerrado`, o confirma con su propia hora que ha pasado la fecha de fin de curso | Intenta subir lo pendiente y borra del dispositivo todo lo del cuaderno. Por el reloj del dispositivo solo, no se borra nada ese día; si la puerta ya no existe, se borra al tercer día de uso, pasada una semana (apartado 4.2) |
| El reloj del ordenador da un salto (alguien lo pone en hora a mitad de sesión) | No pasa nada: el rato sin tocar y la caducidad del pase se miden con un contador que no salta, y la sesión del día sigue en una sola fila |

En los dispositivos de casa, que son de la familia, la partida se queda guardada: no hay un «siguiente alumno».

### 5.5 Qué pasa sin internet

| Situación | Qué hace |
|---|---|
| Hay sesión abierta y se va la red | Sigue jugando. La marca dice «Pendiente de guardar». Sube al volver |
| No hay red al llegar | No se puede entrar: «Hoy no hay conexión con el cuaderno. Puedes jugar sin cuaderno». Antes de decirlo, la biblioteca repite sola la petición dos veces (al segundo y medio y, si vuelve a fallar, tres segundos después): un fallo pasajero de la red no llega al niño |
| La entrada falla por bloqueo o porque la hoja está ocupada | Lo mismo: se ofrece jugar sin cuaderno |
| No hay cuaderno conectado | El juego funciona como hoy |

**Sin contraseña comprobada no se abre nunca la partida guardada de nadie.** Lo que se juega sin cuaderno queda en un perfil local del juego. Si quieres que cuente, se enlaza después con un usuario, con tu visto bueno (apartado 6.5). El coste, que tienes que aceptar tú (pregunta 12): el día que falle la red en el aula, los alumnos no continúan su partida.

### 5.6 Qué guarda la biblioteca en el navegador

Con el prefijo `cuaderno-`, separado de lo de cada juego:

| Clave | Qué es |
|---|---|
| `cuaderno-conexion` | La puerta, la clase o las clases de ese dispositivo, el identificador del libro, la fecha de fin de curso y, en los dispositivos del aula, la credencial |
| `cuaderno-clase` | La lista de usuarios de cada clase conectada |
| `cuaderno-pendientes` | Lo que falta por subir de cada usuario, con su resguardo |
| `cuaderno-enlaces` | Qué perfil antiguo de cada juego ha pedido cada usuario y cuáles has aceptado tú (apartado 6.5). Solo identificadores internos, nunca nombres |
| `cuaderno-sesion` (memoria de la pestaña) | El pase |
| `cuaderno-fin` | Solo pasado el fin de curso y si la puerta no contesta: desde qué día y cuántos días le ha parecido a este dispositivo que el curso había acabado (apartado 4.2) |

- **Ninguna contraseña y ningún nombre.** Cualquier juego puede leer lo que guarda otro en el mismo navegador, así que aquí no puede vivir nada que deba esconderse de verdad.
- **Si la puerta dice un `libro` distinto del guardado** (libro nuevo en septiembre, o paso del libro de prueba al real), la biblioteca aparta todo lo viejo sin subirlo y lo enseña en la zona del maestro, para descargarlo o borrarlo.
- **«Borrar este dispositivo»** quita lo del cuaderno y también lo que guardan los juegos con sus prefijos, incluidos los perfiles antiguos con nombre. Una prueba comprueba que después no queda ninguna clave. (Supuesto: vale si todos los juegos se publican bajo la misma dirección; si no, hay que pulsarlo en cada uno.)

### 5.7 Cómo se reparte entre repositorios sin fabricar nada

**Cada juego lleva su copia** de la carpeta `cuaderno/` (los dos archivos y un archivo `VERSION`), idéntica byte a byte a la del repositorio del cuaderno.

- Se copia con una orden del repositorio del cuaderno (`node herramientas/copiar-a-juego.mjs <carpeta del juego>`), nunca a mano.
- Cada juego tiene una prueba que compara la huella de su copia con la que dice `VERSION`. Si alguien la retoca, la prueba falla.
- Los juegos hechos con programas «clásicos» (Multiplicópolis, La Lupa y Verbópolis) la cargan con tres líneas de enganche en su página, que dejan la biblioteca al alcance del resto del programa.

Por qué copia y no una dirección común: un juego no puede romperse porque cambie otro repositorio; funciona instalado y sin internet; cada juego se prueba solo; y no depende de que todos se publiquen bajo la misma dirección, que es un supuesto sin comprobar. El coste es actualizar cinco copias, y lo paga la regla de la versión 3: como solo se añade, una copia algo más antigua sigue funcionando.

---

## 6. Qué cambia en cada juego y en qué orden

### 6.1 Antes de todo, y fuera del diseño (esta semana)

**Sigue sin hacer a 29/11/2026, y solo lo puedes hacer tú con tu cuenta.** Un probador ha vuelto a comprobar hoy que en el repositorio siguen escritas, y por tanto publicadas en GitHub Pages, la dirección completa de la puerta antigua y el código de maestro, en `apps/multiplicopolis/app.js` (líneas 5 y 6) y en el repositorio de Verbópolis (`app.js`, líneas 8 y 9). No se han copiado aquí ni se ha llamado a esas direcciones. **Trata ese código de maestro como conocido por cualquiera.** El orden importa: primero mirar las dos hojas, después archivar las dos implementaciones en Google y solo entonces quitar las dos líneas del código.

Mirar las hojas actuales de **Verbópolis** y **Multiplicópolis**. Si hay nombres reales o contraseñas de niños, cerrar esas puertas y contárselo a la dirección antes de borrar nada (documento `04`, apartado 5).

**Cerrar una puerta es archivar su implementación en Google.** Quitar la dirección del código no basta: sigue en el historial de GitHub y la puerta seguiría contestando. En los dos juegos, además, se quitan del código la dirección y el código del maestro.

**Lo que deja de funcionar al cerrarlas,** hasta que cada juego se pase al cuaderno:

| Juego | Qué se pierde mientras tanto | Qué sigue funcionando |
|---|---|---|
| **Verbópolis** | La lista de personajes que aparece sola en cualquier dispositivo, y las misiones, evaluaciones y límites que publicas para toda la clase | El juego en cada dispositivo, con los personajes y el progreso que ya tenga allí (supuesto: las contraseñas las comprueba el navegador y el envío no espera respuesta, según el documento `02`; no lo he ejecutado) |
| **Multiplicópolis** | La configuración que publicas para todos los dispositivos (misiones, exámenes, grupos y límites) y el envío a la hoja | El juego en cada dispositivo. Puede que ya esté así: el documento `01` comprobó que su dirección contestaba «acceso denegado» |

Verbópolis y Multiplicópolis son los últimos en pasarse al cuaderno (apartado 6.2), así que eso puede durar meses. **Tú eliges** (pregunta 1): aceptarlo hasta que les toque, o adelantar uno de los dos en el orden.

### 6.2 El orden

| Paso | Qué | Por qué en ese puesto |
|---|---|---|
| **A** | **La prueba que decide:** quince minutos tuyos con la cuenta del centro, con un programa mínimo de quince líneas y una página de comprobación (apartado 10.1) | Tres cosas pueden tumbar el plan entero, y se saben en quince minutos. No tiene sentido construir semanas antes de saberlo. Es el orden que ya pedía el documento `03` |
| **B** | **Los papeles,** a la vez que todo lo demás (apartado 10.2) | Son lo que más tarda y no dependen del código |
| **0** | **El cuaderno solo:** programa, biblioteca, servidor de pruebas y un **juego de ejemplo** de una página | Se prueba todo sin tocar ningún juego. Sin «Tareas», sin parejas y sin «Para Séneca» |
| **1** | Las pruebas completas con Google de verdad, con el libro vacío y con el libro lleno (apartado 10.3) | Dan las medidas que faltan: cuánto tarda un envío y veinticinco a la vez |
| **2** | **El Pabellón** | Es el que menos salto da: ya envía con confirmación, ya es un módulo, tiene pruebas y un servidor de pruebas. Nadie lo usa aún con una hoja real |
| **3** | **La Lupa** | Ya tiene los tres puntos de enganche. Estrena la partida que viaja y el enlace con perfiles antiguos |
| **4** | **Matemópolis** | Nace con el cuaderno cuando llegue su entrega 1a. Con él llegan las parejas. Si llega antes que los pasos 2 y 3, puede ir antes |
| **5** | **Multiplicópolis** | A la vez que su mudanza a repositorio propio, para tocarlo una sola vez. Con él llega la pestaña «Tareas» |
| **6** | **Verbópolis** | Es el que más cambia: hay que rehacer todo su guardado |

### 6.3 Matemópolis

**Cambia:**

- La nube deja de estar «apagada para siempre» y pasa a ser «apagada hasta que el maestro conecte el cuaderno». **El juego sigue funcionando sin maestro, sin códigos y sin nube,** como dice su plan.
- Con cuaderno, la entrada es la común.
- **Qué sube y qué no.** Sube como partida lo que hace falta para seguir en otro ordenador: el barrio, la economía y el estado de cada destreza. Las medallas van además a «Destrezas». **Se quedan en el ordenador:** los ajustes de la ficha (modo tranquilo, apoyos largos, turnos cortos), el taller recomendado a ese alumno, el reto con tiempo, los tiempos de respuesta y las decisiones del maestro. El propio juego ya dice que «los ajustes de la ficha no salen del ordenador» porque dicen de un niño más que una medalla (comprobado en su `diseno/06`, apartado 3.5). Si un alumno cambia de ordenador, el maestro vuelve a marcarle los ajustes.
- **La nota automática** va a «Notas» como `propuesta`: una por criterio y trimestre, entera. Si el juego dice «sin nota», la fila queda vacía. El trimestre lo dice el cuaderno al entrar, no el montaje del ordenador, para que juego y hoja no discrepen.
- **Un solo sitio para corregir la nota del trimestre:** la columna `nota_maestro` del «Resumen». Con cuaderno conectado, la pantalla «Notas del trimestre» del juego enseña la propuesta pero no ofrece cambiarla.
- La regla del juego «solo hay nota si este ordenador es del centro» pasa a ser «solo hay nota si el ordenador tiene la credencial de aula». Es la misma idea, pero ahora la comprueba el programa y no una casilla que cualquiera puede marcar.
- El modo de parejas usa el resguardo del invitado y desaparece la ficha de visita (apartado 3.7).
- El «código del barrio» de 48 caracteres deja de hacer falta cuando hay cuaderno: la partida viaja sola.

**No se debe romper:**

- El prototipo y el piloto, que son anónimos y no llevan cuaderno.
- La lista cerrada de lo que puede salir del ordenador (su `diseno/06`, apartado 5). La prueba que la vigila se amplía a la partida que se manda al cuaderno: campo a campo, sin excepciones.
- La decisión de Pablo «en casa es otra partida, que no cuenta»: en casa se usa el hueco `casa`, y lo de casa no genera notas.

### 6.4 La Lupa

**Cambia:**

- Con cuaderno conectado, la entrada es la común (usuario y contraseña). El alias del detective pasa a ser el usuario.
- **Lo que sube deja de llevar el alias y el avatar.** Hoy el progreso que sube incluye `nombre`, que es el alias que escribió el niño, y `avatar` (comprobado en `nube.js`). La partida nueva se monta campo a campo y no los lleva. Tampoco repite las notas que ya van a «Notas», salvo lo que el juego necesite para pintar el historial del detective (supuesto: se decide al hacer este paso, midiendo la partida con un curso entero simulado).
- Sus tres enganches (crear ficha, terminar resultado, sellar) llaman a la biblioteca en vez de a `nube.js`. La función de juntar partidas se queda **solo** en el juego.
- «Qué cuenta para nota» pasa a ser la regla común y tu columna `cuenta`. El paquete de avatares dibujados sigue en el dispositivo.
- `backend/apps-script/la-lupa.gs` y `nube.js` se retiran cuando el paso esté probado. Cambian `NUBE.md` y el contrato con Educación Física.

**No se debe romper:**

- Las claves `lalupa-…` y los identificadores de resultados.
- Que funcione sin internet e instalada como aplicación. Hay que añadir la carpeta `cuaderno/` a lo que guarda para funcionar sin red.
- La copia de seguridad en archivo, el sello que premia sin bloquear y la tabla para Séneca que ya tiene.
- La decisión del 9/11: el número de lista no sube.

### 6.5 Enlazar lo que ya hay en cada dispositivo

Vale para los perfiles antiguos de La Lupa, Multiplicópolis y Verbópolis, y para lo que se juegue «sin cuaderno» un día sin red.

1. La primera vez que un usuario entra en un dispositivo con perfiles antiguos, el juego pregunta «¿Cuál de estos eres tú?». **El niño propone; no decide.** Su elección queda «pendiente» en ese dispositivo y no sube nada.
2. **Lo aceptas tú,** en la zona del maestro, en una pantalla que enseña todos los enlaces pedidos en ese dispositivo. Así un niño no se queda, por error o porque tiene más lupas, con el perfil de la compañera que mejor va.
3. Cada perfil antiguo se puede unir a un solo usuario.
4. Al aceptar, el progreso del perfil pasa a ser la partida de ese usuario. Sus resultados antiguos suben a «Notas» marcados `antes`, con la fecha del día en que suben, y **no cuentan** salvo que tú escribas `sí` en `cuenta`.
5. **Cuando la subida está confirmada, el juego limpia el perfil antiguo:** cambia el nombre por «Lince 27» y borra la contraseña y el número de lista que tuviera. La forma de lo guardado no cambia, así que no se rompe nada, y en la tableta deja de haber una copia de la llave. Hoy los perfiles de Multiplicópolis guardan el nombre y la contraseña sin proteger (comprobado en `app.js`).

### 6.6 Multiplicópolis

**Cambia:**

- Fuera del programa: la dirección del servidor, el código del maestro y la llamada a Google Fonts.
- Fuera las contraseñas actuales (están sin proteger; no se migran) y la casilla «Nombre o alias». La entrada es la común.
- El envío sin confirmación se sustituye por la biblioteca. El dominio de cada tabla va a «Destrezas» y las notas de examen, a «Notas», sin criterio hasta que Pablo lo diga.
- Misión del día, exámenes y límite de curso se leen de «Tareas», que se construye en este paso. El panel de aula con contraseñas a la vista desaparece.
- El podio semanal con nombres se cambia por una meta de clase (decisión 14).
- Arreglar antes el examen de tablas que se atasca (documento `01`, apartado 2.6): sin eso no hay notas que guardar.

**No se debe romper:**

- El prefijo `multiplicopolis-` y la forma de `multiplicopolis-students` (decisión del 28/11): el progreso de las tabletas se conserva y se enlaza como dice el apartado 6.5.
- Lo que ya tenga el alumnado en la nube antigua no se puede prometer: no tenemos ni su programa ni su hoja. **Se migra lo que hay en cada tableta.**

### 6.7 Educación Física (El Pabellón)

**Cambia:**

- `registro.js` se parte en dos: lo genérico (cola y envío) lo sustituye la biblioteca; lo propio (qué se anota en cada lugar) se queda.
- Entrar con código de lista (`5B-12`) desaparece cuando hay cuaderno: **llevaba el número de lista dentro**. Se entra con el usuario.
- `notas.js` sigue siendo el único sitio que decide qué da nota; su escala pasa a la biblioteca, el criterio viaja con su código único y vale ya para los seis cursos.
- «Registro EF» pasa a ser «Evidencias». La pantalla de clase usa el usuario `pantalla-…`, que solo puede dejar evidencias.
- `aula.gs` se retira. El contrato pasa al repositorio del cuaderno. `PRIVACY.md` cambia: hoy prohíbe por escrito las cuentas con contraseña.

**No se debe romper:**

- Que nada salga del ordenador hasta que el maestro conecte la hoja.
- Las claves `pabellon-…`, sus pruebas y la comprobación que impide publicar datos.
- Jugar sin cuaderno con código de lista, que sigue existiendo solo en el dispositivo.

### 6.8 Verbópolis

**Cambia (casi todo lo que no es el juego):**

- Fuera del programa la dirección real y el código del maestro. Fuera el nombre libre y la contraseña elegida por el niño.
- Fuera el envío de una fila por respuesta y el «gana el más reciente». Con la biblioteca: una fila de sesión al día, el dominio por tiempo verbal en «Destrezas» y las evaluaciones en «Notas», sin criterio hasta que Pablo lo diga y con mínimo 1 en vez de 0.
- Misiones, evaluaciones y límites se leen de «Tareas». El panel de aula pasa a la hoja.
- Añadir lo que no tiene: pruebas, documento de privacidad y documentación. Hoy, además, si la memoria del navegador se llena, deja de guardar sin avisar (leído por los revisores en su `app.js`).

**No se debe romper:**

- El prefijo `verbopolis-` y el progreso que haya en los navegadores: se enlaza como dice el apartado 6.5.
- Lo que el juego hace bien y hereda el cuaderno: la lista de clase que aparece sola en cualquier dispositivo y el último envío al cerrar la pestaña.

---

## 7. Notion

> **30/11/2026: decisión de Pablo que sustituye a lo de abajo (decisión 51).** Pablo pasa las notas del libro a su Notion privado, **por alumno y con las iniciales**: «En Notion yo lo tengo privado y no hay problema con los nombres igual que en Drive. Desde inspección nos lo permiten con cuidado.» No lo hace ningún programa del libro ni ningún juego: lo hace una sesión de Claude en su ordenador, cuando él lo pide, con la guía `backend/cuaderno/guias-de-sesion/PASAR-NOTAS-A-NOTION.md`. Lee solo «Para Séneca» y «Resumen». **Van:** grupo, trimestre, usuario, iniciales, criterio, nota, calificación y de dónde sale. **No van nunca:** contraseñas, la pestaña «Accesos» (las huellas), secretos, la credencial de aula, los enlaces de clase ni la dirección de la puerta. Lo que sigue de este apartado vale para todo lo demás (los juegos no escriben en Notion; la llave y las tarjetas no van a Notion).

**Notion solo enlaza.** En la página de cada clase de tu cuaderno de Notion, un enlace al libro «Mi vista». Al pulsarlo se abre Google y te pide tu cuenta: a Notion no viaja ningún dato. Es gratis, no hay nada que mantener y no hay nada que contar de más a la dirección.

**Pégalo como una dirección normal,** no como bloque de Google Drive: ese bloque pide conectar tu cuenta de Google con Notion, y no hace falta.

Tú pensabas en «Notion o una mezcla». Dicho claro: la mezcla que se puede defender es esta, las hojas guardan y Notion apunta a ellas. Por qué no más:

- Desde los juegos **no se puede** escribir en Notion: habría que dejar a la vista su llave secreta (comprobado en el documento `03`).
- Copiar filas por alumno sería una segunda copia de datos de menores en otra empresa, que no es una plataforma aprobada por la Consejería (documento `04`, apartado 3.8).
- Incrustar la hoja no funciona en las aplicaciones de Notion de escritorio ni de móvil, solo en el navegador (comprobado en el documento `03`).

Si algún día quieres números dentro de Notion (resúmenes de clase, nunca de alumno), se puede estudiar, con tres condiciones: lo haría un programa aparte en otro archivo, nunca el de la puerta, que no debe poder llamar a otros sitios; ninguna cifra de grupos de menos de cinco alumnos; y preguntándolo antes a la persona delegada de protección de datos. No forma parte de este diseño.

En Notion no se guardan nunca la llave, nombres ni tarjetas de contraseñas.

---

## 8. El puente a Séneca

Séneca no admite importar archivos ni tiene conexión para programas (comprobado el 4/11 en `seneca-exportacion.md`). El cuaderno deja las notas **listas para que tu herramienta, o tú a mano, las pases sin buscar a nadie**.

**Lo que queda listo desde la primera entrega:**

- **En el buzón, la pestaña «Resumen»:** una fila por alumno, criterio, trimestre y juego, con el código único del criterio, la `nota` entera del 1 al 10 y tu `nota_maestro`. Es el formato cómodo para un programa. La regla es una: vale `nota_maestro` si está escrita; si no, `nota`. Vacío si no hay nota; nunca 0.
- **En «Mi vista», la llave,** que traduce cada usuario a su número de lista.

**Lo que no se construye todavía: la tabla ancha «Para Séneca»** (una fila por alumno, ordenada por número de lista, y una columna por criterio). Su forma depende de dos cosas que nadie sabe aún:

1. **Qué herramienta usas y qué espera** (pregunta 6). Entre tus repositorios no hay ninguna con ese nombre (comprobado por los revisores).
2. Cómo enseña Séneca el código de los criterios de Primaria, en qué orden lista al alumnado y si admite número, letra o rúbrica. Hay que mirarlo con tu cuenta.

Diseñarla antes sería trabajo que puede tirarse. Lo que sí queda decidido desde ahora:

- **Irá sin nombres:** ordenada por número de lista, con la fila vacía para quien no tenga datos, para que el orden no se descuadre. Se copia columna a columna.
- **La columna de nombres solo se añadirá** cuando se sepa qué herramienta es y la dirección la haya aprobado. Es el único punto del sistema donde nombres y notas podrían salir hacia algo que no conocemos: si la herramienta es una extensión del navegador o un asistente, una empresa más vería nombres con notas (documento `04`, apartado 3.9).

**En Séneca:** una actividad evaluable «no diaria» por juego y trimestre («La Lupa · 2.º trimestre»), con los criterios que trabaja ese juego.

Los juegos no saben nada de Séneca, y el paso a Séneca es el único momento en que un usuario se junta con un nombre. Ocurre en tu ordenador del centro.

---

## 9. Protección de datos: el diseño de mínimos, aplicado

Este apartado aplica el documento `04`, que sigue mandando. No es un dictamen jurídico.

### 9.1 Los tres sitios

| Sitio | Qué contiene | Quién lo toca |
|---|---|---|
| **El buzón** | Usuario inventado, aula, curso, resultados, progreso y huella de la contraseña. Desde el 30/11/2026, también las iniciales que escribas tú (apartado 2.3 bis), que la puerta no lee | Los juegos, por la puerta. Y tú |
| **Mi vista** (o papel) | La llave: usuario ↔ número de lista y, si tú quieres, nombre y contraseña | Solo tú. La puerta no puede leerlo: el programa lleva el permiso limitado al libro en el que vive, y una prueba lo vigila (apartado 3.11) |
| **Séneca** | Nombre y nota oficial | Tú |

### 9.2 Qué no entra nunca en el buzón

- Nombre, apellidos o apodos reconocibles. (Las iniciales sí, desde el 30/11/2026, por decisión de Pablo: solo las escribe el maestro y la puerta no las lee ni las da. Apartado 2.3 bis.)
- **El número de lista.** Tampoco escondido dentro de un código como `5B-12`, ni en el orden de las filas. *(Cambiado el 30/11/2026, decisión 53: entra en la columna `lista` de «Alumnos», solo para el maestro, cuando se da de alta la clase desde la lista; la puerta no lo lee ni lo da. Apartado 2.3 ter.)*
- El nombre del centro o de la localidad, ni en las celdas ni en el título del libro.
- Fecha de nacimiento, DNI, identificador de Séneca, correo, teléfono o dirección.
- Fotos, voz o avatares dibujados.
- La contraseña tal cual.
- Necesidades educativas, adaptaciones, salud, conducta u observaciones en texto libre.
- Ajustes por alumno que delaten una adaptación.
- El diario de cada respuesta con sus tiempos.
- La hora a la que se juega en casa.

**Cómo se garantiza, y hasta dónde:**

- El programa tiene **una lista cerrada de campos** por cada tipo de elemento, **comprueba lo que llevan dentro** (apartado 4.6) y descarta lo demás.
- **La partida,** que es el único texto largo, se monta en cada juego campo a campo desde una lista permitida, y el programa rechaza la que traiga campos con nombres prohibidos (apartado 2.10).
- Ningún juego tiene una casilla de texto para identificarse.
- Una prueba automática monta un envío y una partida de cada juego y comprueba sus campos uno a uno, como ya hace Matemópolis con su informe.
- Los menús «Nueva clase» y «Nueva tarea» llevan el aviso «sin nombres de alumnos».

**Lo que queda, dicho con honradez:** un alumno con su permiso puede escribir un texto corto, de hasta 60 letras, en el título de sus propias filas. Podría ser un nombre o un insulto. Queda firmado con su usuario y lo ves en la hoja. No se puede cerrar del todo sin quitar los títulos.

### 9.3 Plazos

| Qué | Hasta cuándo |
|---|---|
| Notas, sesiones y evidencias de un curso | Hasta que las notas estén en Séneca y pase el plazo de reclamaciones. **Se borra antes del 30 de septiembre** (propuesta del documento `04`; si el centro tiene otra fecha, manda la suya) |
| Usuarios, huellas de contraseña, llave y tu copia de las tarjetas | El curso. En septiembre, todo nuevo |
| Progreso de juego (destrezas y partidas) | El curso. **No pasa de un curso al siguiente:** los usuarios son nuevos y el programa solo puede tocar su propio libro. En septiembre todos empiezan de cero (pregunta 13) |
| Alumno que se va o familia que se opone | Sus filas se borran en un mes como mucho, después de pasar a Séneca lo que cuente |
| Lo que queda en los dispositivos | La biblioteca lo borra pasada la fecha de fin de curso, cuando la puerta se lo confirma con la hora de Google (apartado 4.2) |

### 9.4 Cómo se borra un curso, y cómo se abre el siguiente

**Cerrar:**

1. Pasa a Séneca lo que cuente.
2. «Cuaderno → Cerrar el curso»: la puerta deja de admitir nada y los dispositivos, al saberlo, borran lo que tengan del cuaderno.
3. En Apps Script, archiva la implementación, para que la dirección deje de responder (sin probar en real).
4. **Borra el libro entero y vacía la papelera.** No vale borrar filas: el historial de versiones las conserva. La papelera de Google se vacía sola a los 30 días (leído por los revisores en la ayuda de Google); vaciarla a mano es lo correcto.
5. Borra «Mi vista» y las copias. Tu hoja de contraseñas y la llave de papel, a la trituradora del centro.
6. En los dispositivos del aula que no se hayan vuelto a encender, «Borrar este dispositivo». Los de casa se limpian solos pasada la fecha de fin de curso, la próxima vez que abran un juego.
7. Apunta la fecha del borrado.

Si en octubre el libro sigue existiendo, el menú te lo recuerda al abrirlo.

**Abrir el curso siguiente (lista de septiembre):**

1. Libro nuevo, programa pegado, «Preparar» y puerta publicada. **La dirección es nueva.**
2. Clases nuevas, tarjetas nuevas y tu copia.
3. «Mi vista» nueva, con su llave.
4. Abrir el enlace del aula nuevo en cada dispositivo. Como el libro es otro, lo viejo que quedara se aparta solo.
5. Mandar el enlace para familias nuevo.

Por eso es **un libro por curso**: borrar un curso es borrar un archivo.

### 9.5 Cómo se borra a un alumno

«Cuaderno → Borrar a este alumno» quita sus filas de todas las pestañas, también las de «Avisos» y las partidas de pareja que otros guardan con su usuario (`con-lince-27`). Al terminar te enseña lo que queda a mano:

1. Borrar su fila de la llave y de tu copia de contraseñas.
2. Borrar cualquier descarga que tengas con sus datos.
3. Apuntar la fecha.

Los dispositivos borran solos lo que tuvieran de él en cuanto reciben la lista de la clase sin su usuario.

**Lo que este borrado no hace:** el historial de versiones del libro conserva sus filas hasta que el libro entero se borra en septiembre. Ese historial solo lo puede ver quien tiene el libro, es decir, tú.

Para atender a una familia que pide **ver** lo que hay de su hijo: «Cuaderno → Copia de lo de este alumno».

### 9.6 Lo demás

- **Cuenta (30/11/2026, decisión 52):** el libro va en la **cuenta personal de Google de Pablo**, no en la `@g.educaand.es` («La cuenta de g.educaand da muchos problemas, por eso al final todos los maestros usamos la nuestra personal. Solo que con cuidado.»): una sola cuenta con verificación en dos pasos, el libro sin compartir y borrado cada curso. Lo que sigue en este punto era la recomendación anterior; los textos del documento `04`, apartado 6, ya están ajustados. ~~Con alumnado real, solo la cuenta corporativa `@g.educaand.es`, con permiso escrito de la dirección, consulta a la persona delegada de protección de datos y nota informativa a las familias. Los tres textos están en el documento `04`, apartado 6. Con alumnos inventados, cualquier cuenta. Tú lo planteaste como «uso personal», pero en cuanto hay alumnado real deja de serlo (documento `04`, apartado 1.1).~~
- **Nadie ve resultados de otros.** Ninguna clasificación individual; como mucho, una meta de clase.
- **Ninguna llamada a otros sitios** desde los juegos: solo a la puerta.
- **Jugar sin cuaderno** existe siempre.
- **Ayuda, capturas y pruebas, siempre con el libro «Cuaderno PRUEBA».** El libro real no se enseña en capturas, no se pega en ningún sitio y no se abre con asistentes que tengan conectado tu Drive. Todos los repositorios llevan la comprobación que ya tiene Educación Física, que impide publicar datos.
- **Si algo sale mal** (libro compartido por error, datos sacados por la puerta, llave perdida): cerrar la puerta, decírselo a la dirección ese mismo día y apuntar qué pasó. Con este diseño, lo que se habría escapado del buzón son usuarios inventados con notas de juegos.

---

## 10. Montaje

**Qué necesitas.** Un ordenador (pegar el programa en Apps Script desde el móvil no es viable), y para dar de alta una clase, una impresora. El menú «Cuaderno» solo aparece en ordenador.

### 10.1 Paso A: la prueba que decide (15 minutos, con la cuenta del centro)

> **30/11/2026 (decisión 52):** donde este apartado y el 10.3 dicen «cuenta del centro» o `@g.educaand.es`, léase la cuenta en la que va a vivir el libro: la cuenta personal de Google de Pablo.

Se hace **antes de construir nada más**. Solo necesita dos piezas pequeñas, que son lo primero que se escribe: un programa de unas quince líneas, que lo único que hace es contestar «recibido», y una página de comprobación publicada en GitHub. La dirección de esa página estará en el `README` del cuaderno; hoy todavía no existe.

| Paso | Qué haces | Qué hay que mirar |
|---|---|---|
| 1 | Con la cuenta `@g.educaand.es`, crear una hoja de cálculo en blanco. «Extensiones → Apps Script», borrar lo que haya, pegar el programa mínimo y guardar | — |
| 2 | «Implementar → Nueva implementación → Aplicación web». «Ejecutar como: yo» | **Qué opciones ofrece «Quién tiene acceso».** Tiene que dejar elegir «cualquier usuario». Si no, esa cuenta no sirve para la puerta y hay que hablar con quien administra antes de seguir |
| 3 | Copiar la dirección que termina en `/exec`, abrir la página de comprobación, pegarla y pulsar «Probar» | Tiene que decir **«Respuesta leída»**. Si dice «enviado, pero no puedo leer la respuesta», el navegador no deja leer a Google desde GitHub |
| 4 | Repetir el paso 3 desde **un ordenador del colegio, con la red del colegio**, y desde **una tableta** de las que usará la clase (y un iPad, si los hay) | Lo mismo. Si falla solo aquí, el filtro del centro corta la respuesta |
| 5 | En Apps Script, archivar esa implementación y abrir otra vez su dirección | Tiene que dejar de contestar |

Si los pasos 2, 3 y 4 salen bien, el camino vale y se construye. Si falla alguno, mira el final del apartado 10.6.

### 10.2 Paso B: los papeles (empiezan ya)

Permiso de la dirección, consulta a la persona delegada de protección de datos y nota a las familias (documento `04`, apartado 6). No se cuentan en minutos: dependen del centro. No dependen del código, así que se piden a la vez que se construye.

### 10.3 La prueba completa con alumnos inventados (unos 45 minutos seguidos, cualquier cuenta de Google)

Cuando el cuaderno esté construido (pasos 0 y 1 del apartado 6.2).

| Paso | Qué haces | Minutos |
|---|---|---|
| 1 | Crear una hoja de cálculo en blanco y llamarla «Cuaderno PRUEBA» | 1 |
| 2 | Menú «Extensiones → Apps Script». Borrar lo que haya, pegar el archivo `cuaderno.gs` y guardar | 3 |
| 3 | Volver a la hoja y recargar. Aparece el menú «Cuaderno». Pulsar «Cuaderno → Preparar». Google pide permiso una vez. Con una cuenta personal suele salir antes una pantalla que asusta: «Google no ha verificado esta aplicación». Es normal, porque el programa es tuyo y no está publicado: se pulsa «Configuración avanzada», después «Ir a… (no seguro)» y después «Permitir» (supuesto: descrito de memoria, sin probar aquí). Se crean las pestañas y los secretos | 5 |
| 4 | En Apps Script: «Implementar → Nueva implementación → Aplicación web». «Ejecutar como: yo». «Quién tiene acceso: cualquier usuario». Copiar la dirección que termina en `/exec` | 3 |
| 5 | Pegar esa dirección en una pestaña nueva. Tiene que salir un texto corto que empieza por `{"ok":true` | 1 |
| 6 | «Cuaderno → Nueva clase»: grupo `PRUEBA`, curso 5, cinco alumnos. Salen las tarjetas: imprímelas o, para esta prueba, apunta dos a mano. Copia también **el enlace del aula** que te da el menú | 4 |
| 7 | En el ordenador, abrir el enlace del aula. Se abre el juego de ejemplo y pregunta «Vas a conectar con la clase PRUEBA. Puerta que termina en …»: confirmar | 2 |
| 8 | Entrar con una tarjeta, jugar la partida de ejemplo, esperar a «Guardado ✔» y mirar las filas en la hoja | 7 |
| 9 | **En el móvil, abrir el enlace para familias** y entrar con la misma tarjeta: tiene que aparecer la partida. Después de jugar, en «Sesiones» tiene que haber una fila de `casa` con solo el día | 5 |
| 10 | En el ordenador, fallar la contraseña cinco veces seguidas. Después, desde la aplicación de Hojas del móvil, marcar la casilla `desbloquear` de ese usuario: tiene que poder entrar otra vez sin esperar | 4 |
| 11 | «Cuaderno → Llenar de prueba»: mete un curso entero inventado. Repetir el paso 8 y apuntar cuánto tarda ahora. **Y medir el guardado que importa, el del timbre:** con el libro lleno, jugar una ronda en el juego de ejemplo, pulsar «Salir» y mirar en Apps Script, «Ejecuciones», cuántos segundos ha durado el último `doPost`. Es el envío con los cinco tipos a la vez (27 accesos a la hoja, apartado 11); uno pequeño no dice nada. Si pasa de 2 segundos, lo siguiente es el plan B del apartado 11 | 15 |

El paso 11 es obligatorio: un libro vacío siempre va rápido, y lo que importa es cómo va en mayo. «Llenar de prueba» solo funciona en un libro que no tenga más clases que las de prueba.

### 10.4 Un curso de verdad

Solo con los papeles del paso B hechos.

| Paso | Qué haces | Minutos |
|---|---|---|
| 1 | Pasos 1 a 5 del apartado 10.3, en la cuenta del centro, con el libro «Cuaderno 2026-27» | 15 |
| 2 | «Nueva clase» por cada grupo. Imprimir las tarjetas y tu copia, y recortar | 20 por clase |
| 3 | Escribir a mano, en la hoja del maestro que has impreso, el número de lista o el nombre junto a cada tarjeta: esa hoja es tu llave. (El libro «Mi vista» no está construido, apartado 2.13) | 5 por clase |
| 4 | Poner las fechas de los trimestres de cada clase en la página del maestro («Clases y tarjetas») | 2 |
| 5 | **Conectar cada dispositivo del aula con el enlace del aula,** no con el de familias: abrirlo una vez en cada uno y confirmar. En la pantalla de entrada tiene que leerse «En el aula · 5B». Si se lee «En casa», está conectado con el enlace equivocado | 1 por dispositivo |
| 6 | Repartir las tarjetas | 5 por clase |
| 7 | Mandar el enlace para familias por el canal oficial | 5 |
| 8 | (Cuando exista «Mi vista») enlazarlo desde Notion. Hoy puedes enlazar el propio libro del cuaderno: al pulsar pide tu cuenta de Google y a Notion no viaja ningún dato | 2 |

Con 25 dispositivos, cuenta **cerca de una hora por clase** el primer día (supuesto). Si das clase a muchos grupos, todo esto se multiplica por ese número (pregunta 9).

**Cada vez que cambie el programa** (2 minutos): pegar la versión nueva, «Implementar → Gestionar implementaciones → editar → versión nueva». **Nunca «Nueva implementación»**: cambiaría la dirección y habría que volver a conectar todos los dispositivos. Las hojas no se descolocan: el programa añade las columnas que le falten.

### 10.5 Si un día haces una copia del libro

«Hacer una copia» de un libro **no copia los secretos** del programa (supuesto, sin probar en real). La copia tendría las huellas pero no el ingrediente secreto, y ninguna contraseña valdría. Al pulsar «Preparar», el programa lo detecta y avisa: hay que generar contraseñas nuevas.

### 10.6 Lo que no se puede probar hasta que lo hagas

Aquí todo se probará contra un servidor de pruebas que ejecuta el programa real sobre hojas simuladas y habla el mismo protocolo. Eso demuestra que el programa y la biblioteca se entienden. **No demuestra nada de esto:**

1. Que la cuenta del centro deje publicar la puerta para cualquiera. **Puede tumbar el plan.** (Paso A)
2. Que el navegador pueda leer la respuesta de Google desde un juego en GitHub. **Puede tumbar el plan.** (Paso A)
3. Que la red del colegio deje pasar la respuesta. **Puede tumbar el plan en el aula.** (Paso A)
4. Cuánto tarda entrar y cuánto tarda guardar, **con el libro vacío y con el libro lleno.**
5. Veinticinco a la vez, y qué contesta Google al pasar de treinta.
6. Que Hojas de Google respete los textos tal cual, y qué devuelve cuando una celda la has escrito tú a mano (una fecha, un `Sí` con espacio).
7. Que el último envío al cerrar la pestaña llegue, sobre todo en tabletas.
8. Que los dispositivos del centro conserven lo guardado de un día para otro. En los iPad hay una duda más: Safari puede borrar lo guardado de una web que lleva siete días sin usarse (leído por los revisores en la documentación de Mozilla), y lo pendiente podría desaparecer tras unas vacaciones.
9. Que el pase se conserve al pasar de un juego a otro.
10. Que las fórmulas de «Mi vista» lean del buzón, y que archivar una implementación apague su dirección.
11. Que la casilla `desbloquear` funcione marcándola desde la aplicación de Hojas del móvil, y que el menú no aparezca allí.
12. Que el resumen se actualice solo cada noche.
13. Que el cerrojo corto del contador de contraseñas no retrase las entradas, y que la memoria rápida del programa aguante los contadores.
14. Que una copia del libro nazca sin secretos.

Si fallan la 1, la 2 o la 3, no se tira el diseño de las hojas: los juegos siguen guardando en el dispositivo y exportan un archivo por usuario, que tú importas a mano en el libro. Se pierde lo automático, no el cuaderno.

---

## 11. Capacidad: veinticinco a la vez

**Lo que manda** (comprobado en el documento `03` y vuelto a mirar por los revisores en la tabla oficial): Google admite 30 ejecuciones a la vez por cuenta, y todas las peticiones de todos tus alumnos cuentan como tuyas. El programa guarda **de uno en uno**; los demás esperan hasta 25 segundos y, si no les toca, reciben «ocupado».

**Cómo está pensado para que quepa:**

- **Entrar casi no hace cola.** No escribe en las pestañas de datos; solo apunta el intento en la memoria rápida del programa, con un cerrojo muy corto y distinto del de guardar. (La única excepción es el último escalón de un bloqueo, que se apunta en «Accesos».) Las 25 entradas se atienden prácticamente a la vez (supuesto, sin probar en real). Una sola petición trae los permisos, la partida y las destrezas.
- **Guardar sobre la marcha, con ritmo.** Cada dispositivo manda como mucho una petición cada `ritmo` segundos (por defecto, 120) y nunca dos a la vez. Así, al sonar el timbre a cada alumno le queda solo lo último.
- **Reintentos pronto y con azar,** para que no vuelvan todos juntos.
- **Lo que el programa lee muchas veces lo recuerda unos minutos** en su memoria rápida: la lista de clases, quién está de baja y el día de cada contraseña.
- **En «Evidencias»,** que es la pestaña grande y que nadie edita, busca repetidos solo en lo recibido en los últimos 36 días: lee primero la columna `recibido`, que es una lectura barata, para saber desde qué fila mirar. (La primera versión miraba las últimas 2.000 filas y un reenvío podía duplicarse, apartado 4.5.)
- **Lo que ha encarecido la primera ronda de pruebas** (sin medir en Google): una contraseña fallada escribe ahora una celda de «Accesos»; y una destreza que llega con añadidos lee su fila antes de escribirla. Entrar con la contraseña buena sigue sin escribir nada.

**Cuántas veces toca la hoja un guardado** (contado en la segunda ronda, sobre las hojas de mentira; es una cuenta, no un tiempo). Este apartado suponía unas 10 veces por envío. Un probador lo contó para el guardado del timbre, que es el que importa, porque ahí viajan los cinco tipos a la vez (partida, dos destrezas, nota, sesión y dos evidencias):

| Petición | Antes de la segunda ronda | Ahora |
|---|---|---|
| Guardado del timbre (los cinco tipos) | 41 (29 lecturas y 12 escrituras) | **27** (15 lecturas y 12 escrituras) |
| Guardar una nota y la sesión | 16 | 11 |
| Guardar solo la partida | 7 | 4 |
| Entrar con la contraseña buena | 13 lecturas | 12 lecturas |

Qué se ha hecho: las columnas de la clave de cada pestaña (usuario, juego, identificador, recibido) se leen en uno o dos bloques en vez de en cuatro o cinco lecturas; las filas de las destrezas de un envío se leen juntas; y añadir filas ya no vuelve a preguntar el tamaño de la pestaña. No se ha llegado a las 15 que proponía el probador: quedan dos lecturas por pestaña para comprobar su cabecera (no se recuerdan de una petición a otra a propósito: si movieras una columna, el programa escribiría en el sitio equivocado) y una escritura por cada destreza. En Google cada escritura son además dos llamadas (el formato y el valor).

**Lo que esto significa, sin adornos:** con lo que el documento `03` supone por acceso (de 0,1 a 0,3 segundos, sin medir), 27 accesos son **de 3 a 8 segundos por guardado del timbre**, no el segundo o dos que la tabla de abajo pone en sus primeras filas. Las filas que hay que mirar son las de 3 y 5 segundos. Por eso el paso 11 de la guía de montaje mide ahora el guardado completo del timbre con el libro lleno, y el plan B de la tabla «Qué pasa si falla» deja de ser un «por si acaso»: es lo siguiente que se construye si esa medida pasa de 2 segundos.

**La cuenta** (ejecutada hoy otra vez: una simulación de la cola con 200 repeticiones por caso, una sesión de 40 minutos y todos los alumnos enviando en los 5 segundos del timbre; es un modelo, no una medida):

| Si cada envío tarda en Google… | Alumnos | Espera más larga durante la sesión | Último alumno confirmado tras el timbre | Peticiones a la vez (máximo) |
|---|---|---|---|---|
| 1 s | 25 | 4 s | 26 s (peor caso: 29 s) | 23 |
| 2 s | 25 | 13 s | 55 s (peor caso: 62 s) | 25 |
| 3 s | 25 | 22 s | 1 min 36 s (peor caso: 1 min 45 s) | 25 |
| 5 s | 25 | 25 s, con respuestas «ocupado» | 2 min 53 s (peor caso: 3 min 8 s) | 25 |
| 1 s | 50 (dos clases a la vez) | 7 s | 54 s | **49** |
| 2 s | 50 | 24 s | 1 min 52 s (peor caso: 2 min 46 s) | **50** |

Medido en la segunda ronda con una clase simulada de 25 contra el servidor de pruebas (no es Google): con 3 segundos por guardado, 13 de 25 alumnos vuelven de «Salir» con algo todavía por subir y el último queda confirmado a los 93 segundos; con 5 segundos, 16 de 25, el último a los 2 minutos y 53 segundos, y hay respuestas «ocupado» durante la clase. Coincide con la tabla. Nadie pierde nada: lo que queda sube solo con el resguardo, y la pantalla dice «no cierres todavía» hasta que termina.

**Lectura:**

- **Una clase cabe.** Con 25 alumnos nunca se pasa de 25 peticiones a la vez. Durante la sesión nadie nota nada; al timbre, el último queda confirmado entre medio minuto y tres minutos, según lo que tarde Google. Quien cierre antes no pierde nada: lo suyo sube después con el resguardo.
- **Dos clases a la vez no caben** en el límite de 30. Lo que Google contesta entonces no lo sabemos (sin probar en real); el juego lo trata como «no confirmado» y reintenta.
- **Cuánto tarda de verdad un envío no se sabe, y crece con el libro.** Para no duplicar, el programa lee en cada guardado las columnas de identificadores. Con cuatro clases en un libro, a final de curso serían unas 182.000 celdas por guardado (cálculo de los revisores, ejecutado hoy). Por eso la medida con el libro lleno es obligatoria (apartado 10.3, paso 11).

**Qué pasa si falla:**

| Qué falla | Qué pasa | Qué se hace |
|---|---|---|
| La hoja va lenta | La marca dice «Guardando…» más rato. No se pierde nada | Subir el `ritmo` desde el menú |
| El niño cierra antes de la marca verde | Lo suyo queda en ese dispositivo y sube solo, con su resguardo, la próxima vez que alguien abra un juego allí | Nada. O «Enviar ahora» en la zona del maestro |
| El dispositivo borra lo guardado al apagarse | **Lo no confirmado se pierde.** Es la duda abierta sobre los ordenadores del centro | Comprobarlo con `prueba-ordenadores/` de Matemópolis. Si pasa, no apagar hasta la marca verde, y el enlace del aula se deja como marcador |
| Google está caído o la puerta cerrada | Quien estaba dentro sigue y lo suyo espera. Quien llega juega sin cuaderno | Nada. Sube cuando vuelva |
| Los envíos tardan más de 2 segundos con el libro lleno | Tres minutos de espera al timbre | Plan B: la puerta apunta notas, sesiones, destrezas y evidencias en una pestaña de entrada con una sola escritura y contesta «recibido»; una tarea programada las ordena después. La partida, que es una pestaña pequeña, se sigue escribiendo directa. **No hay que cambiar el protocolo,** porque para esos elementos al juego le basta con «recibido» (apartado 4.1). No se construye hasta tener la medida |
| Dos maestros lo usan | El límite es por cuenta | Cada uno, su libro en su cuenta |

**Sitio:** con cuatro clases, un curso ocupa alrededor del 10 % de lo que admite un libro (cálculo de los revisores, ejecutado hoy), porque no hay filas por respuesta. Los topes por usuario impiden que nadie lo llene a propósito.

---

## 12. Decisiones y preguntas

### 12.1 Decisiones de este diseño

| N.º | Elección | Motivo | ¿La confirma Pablo? |
|---|---|---|---|
| 1 | Hojas de Google con un programa de Apps Script dentro. No Firebase ni otro servicio | Es lo que Pablo pidió («hojas»), lo abre y lo entiende, es gratis y hay dos programas previos de los que heredar | No |
| 2 | **Un programa y una biblioteca para todos los juegos** | Hoy hay cuatro receptores incompatibles. No se inventa un quinto: se sustituyen | No |
| 3 | **Un libro por curso escolar**, con todas las clases y juegos, y con un identificador propio. El progreso no pasa de un curso al siguiente | Borrar un curso es borrar un archivo; lo de un libro no se mezcla nunca con el siguiente | **Sí** (pregunta 13) |
| 4 | **Dos libros: el buzón sin nombres y «Mi vista» con la llave.** El número de lista no entra en el buzón | Es el diseño de mínimos del documento `04` y la decisión de Pablo del 9/11 | **Sí** |
| 5 | Usuario generado, animal y número (`lince-27`), el mismo en todos los juegos, nuevo cada curso | Interconecta los juegos sin identificar a nadie; ningún niño teclea un nombre | **Sí** |
| 6 | Contraseña generada, palabra y dos cifras, en tarjetas numeradas al azar | Fácil de teclear, no revela nada de casa y tiene una fuerza conocida | **Sí** |
| 7 | **El buzón guarda solo la huella. La copia de las contraseñas la guarda el maestro:** en papel (recomendado) o en «Mi vista» (si él lo decide) | Pablo pidió que estuvieran «almacenados», y sin copia una contraseña olvidada para la clase. Pero el libro abierto a internet no puede ser una lista de contraseñas | **Sí** (pregunta 3) |
| 8 | **El maestro no entra por la puerta pública.** Lo suyo es el menú de la hoja (en ordenador) y, para lo urgente de clase, su copia y una casilla | No existe ninguna petición que devuelva una clase entera. A cambio, los paneles de aula pasan a la hoja | **Sí** |
| 9 | Una sola forma de contraseña para todos los cursos; los dibujos para 1.º y 2.º, solo si hace falta | Lo más simple primero | Sí |
| 10 | **Pase de dos horas** en la pestaña; se pregunta «¿Eres Lince 27?» al abrir; en el aula se cierra solo a los diez minutos sin tocar. **Resguardo de treinta y cinco días** (eran siete; ver apartado 3.5) que solo sirve para subir lo pendiente | Con dispositivos compartidos, el siguiente no puede encontrarse dentro al anterior; y lo que quedó sin subir no puede depender de que el niño vuelva a esa tableta | **Sí** (pregunta 11: el coste del resguardo) |
| 11 | **Sin red y sin sesión abierta, solo se juega sin cuaderno.** En los dispositivos del aula no queda la partida de nadie una vez confirmada | Sin contraseña comprobada no se abre lo de nadie. Es lo que se le va a decir a la dirección y a las familias | **Sí** (pregunta 12) |
| 12 | Las partidas las junta el juego, no el servidor. Cada guardado dice en cuáles se apoya. Si no se pueden juntar, gana el mayor avance y nunca se pregunta al niño | Una sola función de juntar por juego; cerrar la pestaña no provoca conflictos falsos | No |
| 13 | **El programa nuevo solo habla la versión 3.** Los protocolos viejos no se migran ni se imitan | El 2 no tiene datos reales; el 1 no confirma y sus servidores no están en ningún repositorio | Sí |
| 14 | Ninguna clasificación individual. El podio de Multiplicópolis pasa a ser una meta de clase | Las calificaciones son solo del alumno y su familia (documento `04`) | **Sí** |
| 15 | **De casa sube solo el progreso y el día en que se jugó.** Ni notas, ni minutos, ni hora. Tú puedes cambiarlo clase a clase con una palabra en «Clases» | Lo de casa no cuenta para nota, así que para evaluar no hace falta guardarlo | **Sí** (pregunta 7) |
| 16 | Las notas sin criterio (exámenes de Multiplicópolis, evaluaciones de Verbópolis) se guardan pero no entran en el resumen | No se inventa un criterio que Pablo no ha decidido | Sí |
| 17 | Notion solo enlaza, con una dirección normal. *Sustituida por la 51 (30/11/2026)* | Ningún dato de menores en otra empresa | Sí |
| 18 | Cada juego lleva su copia de la biblioteca, vigilada por una prueba | Ningún juego se rompe por otro repositorio; funciona sin red | No |
| 19 | El código vive en un repositorio propio; mientras tanto, en `backend/cuaderno/` (apartado 14) | Lo usan cinco juegos de cuatro repositorios | Sí |
| 20 | **Orden: primero la prueba de quince minutos con la cuenta del centro;** después el cuaderno solo, El Pabellón, La Lupa, Matemópolis, Multiplicópolis y Verbópolis | No se construye antes de saber si el camino vale; después, de menos a más cambio | Sí |
| 21 | **Credencial de aula y dos enlaces por clase** (el del aula y el de familias). Es el programa, y no el juego, quien decide si algo se hizo en el aula | Una nota no puede «contar» porque el navegador del alumno lo diga; y desde fuera no se puede dejar sin entrar a la clase | No |
| 22 | Bloqueo por usuario que crece, separado para el aula y para fuera. Ningún freno que cierre la entrada a todos | Un compañero o alguien de fuera no puede dejar a la clase sin entrar; un cierre general sería justo la herramienta para hacerlo | No |
| 23 | **La clave de toda fila empieza por el usuario del permiso** | Sin eso, dos alumnos con el mismo examen compartían fila (ejecutado hoy) | No |
| 24 | Una nota recibida no cambia; `cuenta` nace vacía y la regla se aplica al hacer el resumen; la fecha la acota el reloj de Google | Menos formas de retocar una nota, y los errores de montaje se arreglan de una vez | No |
| 25 | La calificación sale de la nota entera, con la tabla oficial, y **los medios suben** (4,5 → 5, Suficiente) | Una sola escala en todos los juegos, la misma que Pablo eligió para Matemópolis | **Sí** (pregunta 10) |
| 26 | El criterio se guarda con su código único (`LCL.5.5.1`) y el programa rechaza los que no existen | 612 criterios, 612 códigos distintos (comprobado hoy); el código corto se repite | No |
| 27 | El programa comprueba los valores y pone topes diarios por usuario. Lo que pasa de un tope se aplaza, no se pierde | Un alumno con su permiso no puede llenar la hoja ni escribir lo que quiera | No |
| 28 | La partida se monta campo a campo desde una lista permitida, y el programa rechaza la que traiga campos prohibidos. Los ajustes personales se quedan en el dispositivo | La partida era el único sitio por donde podían colarse alias, contraseñas antiguas y adaptaciones | No |
| 29 | **Enlazar un perfil antiguo lo aceptas tú,** no el niño. Sus notas antiguas suben marcadas `antes` y no cuentan | Un niño puede elegir el perfil de otro | **Sí** |
| 30 | El programa busca sus columnas por nombre y nunca aparta una pestaña con filas | Actualizar el programa apartaba la pestaña «Notas» (ejecutado hoy) | No |
| 31 | «Mi vista» se montaría con tres fórmulas que daría el programa y tendría una pestaña «Hoy» para el móvil (no construido, apartado 2.13); el resumen sí se actualiza solo cada noche | Es lo que el maestro va a mirar de verdad, y no puede depender de un menú de ordenador | No |
| 32 | **«Para Séneca» no se construye hasta saber qué herramienta la va a leer,** y nacerá sin nombres | Diseñarla a ciegas sería trabajo que puede tirarse; los nombres solo salen con el visto bueno de la dirección | **Sí** (pregunta 6) |
| 33 | **Fuera de la primera entrega:** «Tareas» (llega con Multiplicópolis) y parejas (llegan con Matemópolis). **No se hacen:** una petición para leer a mitad de sesión, repetir la firma de la huella, pasar progreso de un curso a otro y copiar resúmenes a Notion | Ninguna hace falta para empezar, y cada pieza de menos es un sitio menos donde equivocarse | No |

**Decisiones añadidas el 29/11/2026, después de la primera ronda de pruebas.** Todas salen de un fallo que un probador reprodujo; cada una tiene su prueba automática en `backend/cuaderno/`.

| N.º | Elección | Motivo | ¿La confirma Pablo? |
|---|---|---|---|
| 34 | Los bloqueos de hoy se apuntan en la hoja, además de en la memoria rápida | La memoria olvida a las seis horas: se podían probar 56 contraseñas al día en lugar de 15 | No |
| 35 | La nota ya calculada por un juego solo entra en las clases que tú apuntas (columna `propuestas`), solo del trimestre de hoy, y el resumen avisa si se separa tres puntos de la media | Un alumno podía guardar «como Matemópolis» un 10 para cualquier trimestre | **Sí** (pregunta 14) |
| 36 | Las destrezas suben como añadidos y la hoja suma | Lo practicado en casa borraba lo de clase, o al revés | No |
| 37 | Resguardo de treinta y cinco días, y fechas respetadas hasta treinta y cinco días atrás | Con siete días, una clase semanal lo perdía por minutos; con diez, lo de antes de Navidad cambiaba de trimestre | **Sí** (pregunta 11) |
| 38 | Las tarjetas solo llevan número al crear la clase. Al dar contraseñas nuevas, los usuarios no cambian y se reparte por usuario | Volver a numerar cruzaba a los alumnos sin ningún aviso | No |
| 39 | El dispositivo no borra nada por lo que diga su reloj: pregunta a la puerta | Un ordenador con la pila gastada borraba lo que tenía sin subir | No |
| 40 | Un título o un nombre que empiece por `=`, `+`, `-`, `@` o un apóstrofo se rechaza | La defensa de Hojas no viaja con los datos cuando salen hacia Excel o hacia otra herramienta | No |
| 41 | Código de clase con cola de ocho letras, y aviso al llegar doscientos códigos que no existen en una hora | Con cuatro letras se podía dar con la clase de otro probando | No |
| 42 | Después de «Salir», la pantalla dice de quién sigue subiendo algo y cuándo se puede cerrar; «Salir» espera medio minuto (un minuto como mucho) | Al timbre, casi toda la clase cerraba con cosas sin subir y sin saberlo | No |
| 43 | Cada pestaña lleva su marca de partida, y la partida se copia en el dispositivo mientras se juega | Una pestaña duplicada pisaba a la otra; un apagón se llevaba lo último | No |
| 44 | La fecha de fin de curso se comprueba al escribirla y se puede cambiar; una clase repetida se pregunta antes de crearla y la que sobra se puede quitar | Una fecha equivocada dejaba a la clase sin cuaderno; una clase repetida no se podía distinguir ni quitar | No |
| 45 | **«Para Séneca» se construye en el buzón, por usuario** (apartado 2.11 bis): una fila por alumno y trimestre, una columna por criterio, los juegos juntos y por orden alfabético de usuario. **No se hace todavía:** la llave dentro de «Mi vista» ni el número de lista en esa tabla | En la segunda ronda un probador contó 75 filas de «Resumen» para una clase de 25, sin orden de lista y con dos filas por criterio. La tabla ancha lo resuelve sin esperar a saber qué herramienta la leerá; el número de lista es una decisión de datos | **Sí** (preguntas 6 y 15) |
| 46 | **La nota que propone un juego no se da por buena sola:** hace falta respaldo y que cuadre con la media; si no, «revisar» (apartado 2.11) | Un probador puso un 10 con una sola fila en una clase con `propuestas` | No |
| 47 | **Una partida que sube sin el alumno delante y choca con la de la hoja espera en la hoja, no en el dispositivo** (apartado 2.10) | Con un carro de portátiles, volver al mismo ordenador no es lo normal | No |
| 48 | **La credencial de un enlace del aula se comprueba con la puerta antes de guardarla** (apartado 3.6). No se ha atado el pase al juego por el que se entra: no cerraría nada (apartado 4.6) | Un enlace hecho a mano dejaba un ordenador del aula contando como casa | No |
| 49 | **Una contraseña equivocada no se contesta sin estar apuntada en la hoja; si no se puede, «ocupado»** (apartado 3.9) | Con la hoja ocupada, el tope diario se podía saltar | No |
| 50 | **Las iniciales de cada alumno van en el libro, solo para el maestro** (apartado 2.3 bis): columna `iniciales` en «Alumnos», «Resumen» y «Para Séneca»; la puerta no las lee ni las da | Decisión de Pablo del 30/11/2026, para controlar más rápido. Cambia la decisión 4: el buzón sigue sin nombres ni número de lista, pero ya no sin ninguna identificación | Ya decidida |
| 51 | **Las notas pasan a su Notion privado, por alumno y con iniciales,** con una sesión de Claude y su guía (apartado 7). A Notion no van nunca contraseñas, «Accesos», secretos, credencial, enlaces de clase ni la dirección de la puerta | Decisión de Pablo del 30/11/2026. Sustituye a la decisión 17 y a «copiar resúmenes a Notion» de la 33 | Ya decidida |
| 52 | **El libro va en la cuenta personal de Google de Pablo,** con verificación en dos pasos, sin compartir y borrado cada curso (apartado 9.6). La prueba de quince minutos se hace con esa misma cuenta | Decisión de Pablo del 30/11/2026: la cuenta `@g.educaand.es` da muchos problemas. Sustituye a lo dicho de la cuenta en el apartado 9.6, en el paso A del 10.1 y en la decisión 20 | Ya decidida; no se vuelve a plantear |
| 53 | **Alta desde la lista de clase, con el número de lista en «Alumnos»** (apartado 2.3 ter). Al dar de alta una clase o añadir alumnos se pegan las iniciales en el orden de la lista; cada usuario recibe sus iniciales y su número de lista (columna `lista`, del maestro, que la puerta no da nunca). «Para Séneca» sale por número de lista | Petición de Pablo del 30/11/2026: «le daré a una sesión una foto de las listas para que me cree los cuadernos», «este paso lo va a hacer siempre una sesión, no yo». Responde que sí a la pregunta 15 y cambia otra vez la decisión 4: el número de lista entra en el buzón, solo para el maestro | Ya decidida |
| 54 | **La página del maestro, también como aplicación web propia, solo del dueño** (apartado 1.2): `?pagina=maestro` en una segunda implementación «solo yo», guardada como marcador; el programa solo la enseña a la cuenta dueña del libro y, a cualquier otro, contesta lo de siempre. Las órdenes de la página también lo comprueban. Para eso el programa pide un permiso más, «ver tu dirección de correo electrónico» (solo para comparar; no se guarda) | Para que una sesión de Claude la maneje en una pestaña normal del Chrome de Pablo, no en el cuadro de la hoja. La dirección no va nunca al repositorio | Ya decidida |

### 12.2 Preguntas para Pablo

| N.º | Pregunta | Si no contestas, se hace esto |
|---|---|---|
| 1 | ¿Hay alumnado real en las hojas actuales de Verbópolis y Multiplicópolis? ¿Puedes mirarlas esta semana? Al cerrar esas puertas se pierden, hasta que cada juego se pase, la lista de clase compartida y las misiones y exámenes publicados (apartado 6.1): ¿lo aceptas, o adelantamos uno de los dos? | Se supone que puede haber datos: se cierran las puertas, no se migra nada y se avisa a la dirección si los hay. Los dos juegos se quedan los últimos |
| 2 | ¿Has llegado a publicar en Google el programa de La Lupa o el de Educación Física y a usarlo con alumnos? | Se supone que no, y el protocolo 2 se retira sin migración |
| 3 | **Lunes, 9:05. Una niña no recuerda su contraseña ni trae la tarjeta, y hay 24 esperando.** ¿Dónde quieres tener tu copia: en una hoja de papel en tu cajón, en una columna de «Mi vista» (la lees desde el móvil, pero quedan escritas en Google), o en ningún sitio (y entonces hay que ir a un ordenador a generarle otra)? | Papel en el cajón. El programa no las guarda legibles en ningún caso |
| 4 | ¿Te valen usuarios y contraseñas generados (`lince-27`, `cometa47`) y repartidos por ti en tarjetas, nuevos cada curso? | Sí |
| 5 | ¿Te vale que el número de lista y los nombres estén solo en «Mi vista», y que tus herramientas de maestro estén en la hoja (el menú, solo en ordenador) y no dentro de los juegos? | Sí |
| 6 | ¿Qué herramienta usas para pasar notas a Séneca y qué espera: orden por lista, nombres, qué columnas? | Se queda la pestaña «Para Séneca» como está (apartado 2.11 bis): una fila por alumno y trimestre, una columna por criterio, por usuario y en orden alfabético. Se ajusta cuando lo digas |
| 7 | De lo que se juega en casa, ¿te basta con que suba el progreso y el día, sin notas ni minutos? | Sí. Se puede cambiar clase a clase |
| 8 | ¿Cuándo puedes hacer la prueba de quince minutos con la cuenta del centro? ¿Y qué dispositivos hay en el aula: ordenadores que se borran al apagar, tabletas, iPad? | No se construye nada más allá del programa mínimo hasta que esté hecha |
| 9 | ¿A cuántos grupos das clase con estos juegos? Las tarjetas, la llave y la conexión de dispositivos se repiten por cada grupo, y en Educación Física pueden ser muchos | Se supone que entre dos y cuatro |
| 10 | Una media de 4,5 se convierte en un 5, Suficiente. ¿De acuerdo con que los medios suban, como en Matemópolis? | Sí |
| 11 | ¿Aceptas el resguardo? Lo que un niño dejó pendiente sube solo durante **treinta y cinco días**, aunque él no vuelva a esa tableta. **El coste real, corregido tras la segunda ronda** (apartado 3.5): quien copie ese resguardo una vez, con las herramientas de programador del navegador, puede usarlo esos treinta y cinco días **desde cualquier sitio** para subir notas, sesiones y evidencias falsas a nombre de ese alumno, y con la credencial de aula (que está al lado) contarían como hechas en clase. No puede leer nada, ni borrarle destrezas, ni pisarle la partida. Se corta dando a ese alumno una contraseña nueva. Tres salidas: **(a)** aceptarlo así; **(b)** dejarlo en **quince días**, que cubre la clase semanal pero no unas vacaciones; **(c)** quitarlo: lo pendiente espera siempre al niño | (a): treinta y cinco días |
| 12 | ¿Aceptas que, sin internet, solo se pueda jugar sin cuaderno? El día que falle la red en el aula, los alumnos no continúan su partida | Sí |
| 13 | ¿Aceptas que en septiembre todos empiecen de cero, también si sigues con el mismo grupo? | Sí |

| 14 | En las clases que usen Matemópolis, ¿quieres que la nota del trimestre que calcula el juego entre en el cuaderno? Hay que apuntarlo clase a clase (columna `propuestas`). En esas clases tendrás que mirar siempre la columna `del_juego` del «Resumen» antes de Séneca: el programa no puede saber si esa nota la calculó el juego o la escribió un alumno, y cuando no cuadra la deja en «revisar» (apartado 2.11) | No entra en ninguna clase hasta que la apuntes |
| 15 | *(Contestada el 30/11/2026: sí, desde «Alumnos», decisión 53.)* ¿Quieres escribir el número de lista en la pestaña «Para Séneca»? Las filas saldrían en el orden de Séneca y no tendrías que cruzar con el papel. A cambio, el libro dejaría de ser anónimo para quien tenga la lista de clase, y habría que decirlo en los papeles del centro (apartado 9.2). El programa no crea esa columna: la añades tú si decides que sí | No. Las filas van por usuario, en el mismo orden que el índice de tu hoja del maestro |
| 16 | Dos partidas distintas del mismo alumno se juntan con la función de cada juego. Si un juego no sabe juntar (hoy, Matemópolis con dos barrios), gana la de más avance y la otra se descarta. ¿Te vale, o prefieres que ese juego no deje jugar en un segundo dispositivo mientras quede algo sin subir en el primero? | Gana la de más avance |

Quedan para más adelante, sin frenar nada: el criterio de Matemáticas de los exámenes de Multiplicópolis, el de Lengua de las evaluaciones de Verbópolis, y la fecha de borrado que tenga fijada el centro.

---

## 13. Riesgos y cómo se vigilan

| Riesgo | Cómo se vigila |
|---|---|
| La cuenta del centro no deja publicar la puerta, el navegador no lee la respuesta o la red del colegio la corta | Paso A: quince minutos, antes de construir. Salida escrita: exportar e importar a mano |
| Los envíos son lentos cuando el libro está lleno | «Llenar de prueba» y medir; el `ritmo` se cambia desde el menú; plan B compatible con el protocolo |
| Un niño cierra antes de «Guardado ✔» | La marca a la vista, el envío al cerrar, el resguardo y el número de pendientes en la zona del maestro |
| Los dispositivos no conservan lo guardado | La comprobación de `prueba-ordenadores/` de Matemópolis, con el iPad añadido |
| El siguiente alumno se encuentra la sesión del anterior | «¿Eres Lince 27?» al abrir, cierre a los diez minutos, pase de dos horas y «Tu última partida guardada» al entrar |
| Tabletas del aula conectadas con el enlace de familias | La pantalla de entrada dice «En casa» o «En el aula»; el resumen de cada noche avisa si un día de clase todo llegó de casa. Las notas de ese día no se habrían guardado |
| Notas falsas o infladas | El programa calcula la nota, rechaza lo imposible, no deja cambiarla, pone topes y decide dónde y cuándo; avisa de notas sin sesión. Las notas son orientativas; `nota_maestro` manda |
| Alguien prueba contraseñas o bloquea a compañeros | «Avisos» lo enseña el mismo día; bloqueo creciente; desde fuera no se bloquea el aula; casilla `desbloquear` |
| La credencial de aula se escapa | «Avisos» enseña bloqueos «desde el aula» fuera de horario; se genera otra y se vuelve a abrir el enlace del aula |
| Un enlace falso lleva a una puerta falsa que recoge contraseñas | La primera conexión manda; se confirma viendo las últimas letras de la puerta, que van en las tarjetas; el enlace solo llega por el canal oficial |
| Abuso de la puerta | Panel «Ejecuciones»; topes por usuario; archivar la implementación y publicar otra |
| Entra un dato personal por descuido (un alias en una partida, un nombre en un título) | Valores comprobados, partida con lista permitida y campos prohibidos, prueba automática por juego, la comprobación de Educación Física en todos los repositorios |
| Actualizar el programa descoloca las hojas | Columnas por nombre; nunca se aparta una pestaña con filas; prueba que lo repite |
| La llave se pierde o se mezcla | Vive en un solo sitio; se rellena de una vez con «Copiar para la llave»; la clase `PRUEBA` sirve para ensayar |
| Las copias de la biblioteca se van separando | Prueba de huella en cada juego; la versión 3 solo añade; el programa dice qué tipos entiende |
| El programa crece hasta que un maestro solo no pueda con él | Un archivo para pegar; no sabe nada de cada juego; «Tareas» y parejas, fuera de la primera entrega |
| Una captura o una conversación con un asistente enseña el libro real | Regla del `README`: solo el libro de prueba |
| Google cambia límites o condiciones | El documento `03` guarda las fuentes; repasarlas cada septiembre al abrir libro nuevo |
| Se usa con alumnado real antes de los papeles | El orden de pasos; la clase `PRUEBA`; el aviso en el menú «Nueva clase» |
| La partida de un juego no cabe o tarda | Límite de 900.000 caracteres con rechazo claro; cada juego tiene una prueba que mide su partida con un curso entero simulado |

---

## 14. Dónde vive el código y cómo se prueba

**Un repositorio propio** (por ejemplo, `cuaderno`), público, solo con código y documentación, sin ningún dato.

Por qué no se queda en este repositorio:

- Lo usan cinco juegos repartidos en cuatro repositorios, y este se está desmontando: Multiplicópolis se muda a repositorio propio y Matemópolis ya tiene el suyo.
- El contrato común vive hoy en el repositorio de Educación Física y su lista de cambios lleva desde el 20/11 con «Hecho: nada todavía». Una pieza común dentro del repositorio de uno de los juegos tiende a quedarse sin dueño.
- La regla de este repositorio es «contexto mínimo»: una sesión que trabaja en un juego no debería cargar con el cuaderno, ni al revés.
- Publicado aparte, tiene su propia página de GitHub para la página de comprobación y el juego de ejemplo.

**Mientras tanto se construye en `backend/cuaderno/`**, con esta forma, pensada para moverse entera sin cambiar una sola ruta:

```
backend/cuaderno/
  README.md              qué es y cómo se monta (el apartado 10, paso a paso)
  CONTRATO.md            el protocolo 3, las pestañas columna a columna y las claves del navegador
  prueba-minima/         el programa de quince líneas y la página de comprobación (paso A)
  servidor/cuaderno.gs   el programa: un solo archivo para pegar
  cliente/               cuaderno.js, cuaderno-entrada.js y VERSION: la carpeta que se copia a cada juego
  ejemplo/               un juego de una página que usa todo
  pruebas/               hojas simuladas, servidor de pruebas y las pruebas (node --test)
  herramientas/          copiar-a-juego.mjs y comprobar-copia.mjs
```

Reglas de la casa: español en código, comentarios e interfaz; sin `npm` ni dependencias; ningún dato real, ninguna dirección de puerta y ningún código de aula real en el repositorio.

**Cómo se prueba sin Google.** Se hereda el método de Educación Física: el programa real ejecutado sobre hojas simuladas y un servidor local que habla el mismo protocolo. Pero las hojas simuladas de hoy no pueden ver varios de los fallos que este diseño tiene que evitar (comprobado hoy ejecutándolas: su cerrojo contesta siempre «libre», incluso dos veces seguidas, y solo simulan tres servicios de Google). Un programa sin cerrojo pasaría todas las pruebas. **Antes de escribir el programa se amplían:**

1. Un cerrojo de verdad, y un error si se escribe en una pestaña sin tenerlo cogido.
2. Un gancho que, cada vez que el programa toca la hoja sin cerrojo, cuela otra petición completa en medio. Así los choques entre dos alumnos se prueban de forma repetible.
3. Escrituras que las otras peticiones no ven hasta que el programa las da por hechas.
4. Memoria rápida que caduca y que a veces pierde datos, caja de secretos y firmas.
5. El tope de 50.000 caracteres por celda.
6. Celdas «escritas a mano»: una fecha, un número, un `Sí ` con espacio, filas reordenadas y una columna insertada.

**Pruebas que tienen que existir** porque salen de fallos encontrados al revisar este diseño:

- Dos alumnos mandan el mismo `id` en cada pestaña: dos filas.
- El programa actualizado con una columna más: la pestaña «Notas» sigue en su sitio con sus filas y las columnas del maestro.
- Una respuesta perdida y un reenvío: ningún conflicto falso de partida.
- Dos pestañas sobre la misma memoria del navegador, envíos repetidos y desordenados, reloj del dispositivo cambiado y memoria llena.
- Una partida con un campo prohibido: rechazada.
- Un envío sin credencial que dice ser del aula: guardado como `casa`.
- El programa no escribe contraseñas ni permisos en «Avisos», y lleva la anotación que limita su permiso a su libro.
- Después de «Borrar este dispositivo» no queda ninguna clave.
- **Los ejemplos del contrato se ejecutan como pruebas** en los dos lados, el programa y la biblioteca.

---

## Anexo: de dónde sale cada pieza

| Pieza del cuaderno | De dónde se hereda |
|---|---|
| Envío con confirmación, reintentos y lista de pendientes | `registro.js` de Educación Física y `nube.js` de La Lupa |
| Textos que la hoja no convierte y límites de tamaño | `aula.gs` de Educación Física |
| Partida en trozos | «Progreso» de La Lupa |
| Evidencias | «Registro EF» de Educación Física |
| Escala de nota; una sola tabla que decide qué da nota | `motor.js` de La Lupa y `notas.js` de Educación Física |
| Calificación desde la nota entera, con los medios hacia arriba; nota propuesta por criterio y trimestre | Matemópolis |
| Lista de clase que aparece en cualquier dispositivo, tareas publicadas por el maestro y último envío al cerrar | Verbópolis |
| Misión, examen y límite por grupo | Multiplicópolis |
| La lista cerrada de campos, los ajustes que no salen del ordenador y el modo de parejas | Matemópolis |
| Servidor de pruebas y hojas simuladas (ampliadas) | `tests/servidor-hoja.mjs` y `tests/doble-google.mjs` de Educación Física |
| Huella de contraseña y pase firmado | Documento `03` |
| Buzón, llave, plazos y borrado | Documento `04` |

**Lo que es nuevo** y no existía en ningún juego: el pase y el resguardo; la contraseña comprobada en Google; la credencial de aula y los dos enlaces; las pestañas Clases, Accesos, Destrezas, Sesiones, Resumen y Avisos; el libro «Mi vista»; la interconexión por destrezas; el identificador de cada libro; y los topes por usuario.

**Lo que se hereda cambiado,** porque tal como estaba fallaba: la clave de cada fila (ahora empieza por el usuario) y qué se hace con una pestaña cuyas columnas no coinciden (ahora se completan; antes se apartaba la pestaña).

**Para repetir las comprobaciones de hoy.** Los programas están en la carpeta temporal de esta sesión, no en el repositorio, y pueden desaparecer:

- La simulación de la cola del apartado 11: `/tmp/claude-0/-home-user/cdd7cb5e-981f-5879-96b2-e496d9dbecc5/scratchpad/diseno/ritmo.mjs`. Simula un solo cerrojo, 25 segundos de espera máxima, una petición por dispositivo, envíos cada 120 segundos con un 20 % de variación, reintentos con azar y 200 repeticiones por caso.
- Dos alumnos con el mismo identificador y un título con fórmula, sobre `aula.gs`: `/tmp/claude-0/-home-user/cdd7cb5e-981f-5879-96b2-e496d9dbecc5/scratchpad/ataque/clave.mjs`.
- Las cuentas de contraseñas y bloqueos: `/tmp/claude-0/-home-user/cdd7cb5e-981f-5879-96b2-e496d9dbecc5/scratchpad/ataque/cuentas.mjs`.
- El modelo de las reglas de guardado: `/tmp/claude-0/-home-user/cdd7cb5e-981f-5879-96b2-e496d9dbecc5/scratchpad/tumbar/modelo.mjs`.
- La pestaña que se aparta al actualizar `aula.gs`: `/tmp/claude-0/-home-user/cdd7cb5e-981f-5879-96b2-e496d9dbecc5/scratchpad/tumbar/apartar.mjs`.
