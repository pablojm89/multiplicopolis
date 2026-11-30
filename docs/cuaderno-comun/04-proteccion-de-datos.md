# 04 · Protección de datos del cuaderno común

**Resumen (conclusión).** Decir que es «de uso personal del docente» no cambia nada en lo legal: evaluar a tu alumnado es tu trabajo, no una actividad doméstica, así que la norma se aplica entera y quien responde de esos datos es el centro y la Consejería, no tú a título particular. La única forma defendible de tener usuarios con contraseña y notas en una hoja de Google es hacerlo en tu **cuenta corporativa `@g.educaand.es`**, con permiso escrito de la dirección, una consulta a la persona delegada de protección de datos y una nota informativa a las familias (informar, no pedir consentimiento). El diseño que propongo cabe en una frase: **la hoja que reciben los juegos no lleva nunca el nombre ni el número de lista**, solo un usuario inventado, el grupo y los resultados; la lista que dice quién es quién vive aparte, fuera de los juegos y fuera de Notion; las contraseñas las genera el sistema y se cambian cada curso; y cada curso es un archivo que en septiembre se borra entero. Todo lo técnico se puede construir y probar ya, con alumnos inventados y con cualquier cuenta: el permiso solo hace falta el día que entren datos de niños de verdad. **El 30/11/2026 Pablo decidió otra cosa en tres puntos** (iniciales en el libro, el libro en su cuenta personal y las notas en su Notion privado): están en las dos notas de abajo y mandan sobre este resumen.

Fecha: 29/11/2026.

> **Nota del 30/11/2026: iniciales en el libro, por decisión de Pablo.** Pablo ha decidido que el libro del cuaderno lleve, junto a cada usuario inventado, las iniciales del alumno («A.G.M.»), para controlar más rápido. Lo dicho honradamente:
>
> - **Las iniciales son un dato personal.** En una clase de 25, unas iniciales junto al grupo identifican casi siempre al niño. Este documento las ponía en la lista de lo que no debe estar nunca en el buzón (apartados 3.2 y 3.3); esa recomendación queda sustituida por la decisión de Pablo, no desmentida.
> - **El libro deja de ser «seudonimizado con la llave aparte» en sentido estricto.** La llave en papel sigue existiendo, pero quien vea el libro ya puede saber, en muchos casos, de quién es cada fila. Lo que se reduce es el margen si algo sale mal (apartado 3.10): con iniciales, una filtración del libro ya no sería «usuarios inventados con notas».
> - **Las condiciones no cambian y ahora importan más:** el libro vive en una sola cuenta de Google (la que Pablo ha elegido: ver la nota siguiente), protegida con verificación en dos pasos; no se comparte con nadie ni se proyecta, y se borra entero cada curso (apartado 3.7).
> - **Lo que sí se mantiene:** la puerta abierta a internet no lee ni devuelve las iniciales en ninguna acción ni mensaje de error, ni van a «Avisos»; los juegos y los dispositivos no las reciben nunca. Solo las escribe el maestro, en la página del maestro (dentro del libro) o a mano. Hay una prueba automática que lo comprueba. Ningún nombre ni apellido entero, ni número de lista, entra por defecto.
> - **Los textos para la dirección, la DPD y las familias (apartado 6) se han ajustado:** ya no pueden decir que en la hoja no hay nada que identifique. Si alguno se envió antes del 30/11/2026, conviene avisar del cambio.
> - Cómo está construido: diseño, apartado 2.3 bis (`docs/cuaderno-comun/05-diseno.md`).

> **Nota del 30/11/2026: el número de lista también, por decisión de Pablo.** Para dar de alta cada clase desde su lista (una sesión de Claude lo hace con una foto de la lista), el libro guarda junto a cada usuario, además de sus iniciales, **su número de lista** (columna `lista` de «Alumnos»). Es un dato del maestro, como las iniciales, con las mismas reglas: solo lo pone el maestro, la puerta abierta a internet no lo lee ni lo devuelve en ninguna acción ni error, no va a «Avisos» ni a los dispositivos (hay una prueba que lo comprueba), y la pestaña «Para Séneca» lo usa para ordenar las filas. Dicho honradamente: este documento recomendaba que el número de lista **no** entrara nunca en el buzón (apartados 3.2 y 3.3, y la decisión del 9/11); queda sustituido por la decisión de Pablo. Con iniciales y número de lista, quien vea el libro y tenga la lista de clase sabe de quién es cada fila, así que las condiciones de la nota anterior (una sola cuenta, verificación en dos pasos, sin compartir, borrado cada curso) importan todavía más. **La foto de la lista es un tratamiento nuevo, por un tercero:** en cuanto Pablo la adjunta, la imagen entera (con los nombres completos de menores y todo lo que traiga) sube a Claude, es decir, a los servidores de Anthropic, y la sesión la ve entera. No se guarda en el repositorio ni en el libro, pero queda en el historial de la conversación hasta que Pablo la borre. Por eso: la foto se manda **recortada o tapada, con solo el número de lista y el nombre**; en los ajustes de privacidad de Claude conviene revisar (y, con listas de alumnos, desactivar) que las conversaciones se usen para mejorar el modelo; y **tiene que constar en los papeles** (permiso de la dirección, consulta a la persona delegada y nota a las familias, apartado 6): «los nombres de la lista pasan por una sesión de Claude (Anthropic) para sacar las iniciales; no se guardan en el cuaderno». Si los textos del apartado 6 ya se enviaron, conviene decir también esto. Guía de la sesión: `backend/cuaderno/guias-de-sesion/CREAR-CLASES-DESDE-UNA-FOTO.md`. Diseño: `05-diseno.md`, apartado 2.3 ter.
>
> **Sobre la página del maestro en una pestaña (también del 30/11/2026):** el mismo programa la enseña en una pestaña del navegador, pero solo a la cuenta dueña del libro; a cualquier otro le contesta lo mismo que la puerta contesta siempre. No cambia qué datos hay ni quién los ve. Para saber quién la abre, el programa pide un permiso más a Google, «ver tu dirección de correo electrónico» (el de Pablo): solo compara ese correo con el de la cuenta dueña; no lo guarda ni lo manda a ningún sitio.

> **Nota del 30/11/2026: cuenta personal y Notion, por decisión de Pablo.** Dos decisiones más del mismo día, que mandan sobre lo que este documento recomendaba (apartados 1.3, 2, 3.8 y 4). No se vuelven a plantear; aquí solo se dice qué cambian.
>
> - **El libro va en la cuenta personal de Google de Pablo, no en la `@g.educaand.es`.** Sus palabras: «La cuenta de g.educaand da muchos problemas, por eso al final todos los maestros usamos la nuestra personal. Solo que con cuidado.» El cuidado, en la práctica: una sola cuenta, con verificación en dos pasos; el libro no se comparte con nadie, ni con otra cuenta de Pablo; un perfil del navegador solo con esa cuenta para trabajar con el libro; y el libro se borra entero cada curso. Lo que dice el apartado 1.3 sobre la diferencia entre las dos cuentas sigue siendo lo que dicen las guías: por eso los textos del apartado 6 ya no nombran la cuenta corporativa y dejan escrita la cuenta de verdad, para que la dirección y la DPD decidan sabiéndolo.
> - **Las notas pasan a su Notion privado, con las iniciales.** Sus palabras: «En Notion yo lo tengo privado y no hay problema con los nombres igual que en Drive. Desde inspección nos lo permiten con cuidado.» Lo hace una sesión de Claude en su ordenador cuando él lo pide, siguiendo `backend/cuaderno/guias-de-sesion/PASAR-NOTAS-A-NOTION.md`. **A Notion van:** grupo, trimestre, usuario, iniciales, criterio, nota, calificación y de dónde sale. **A Notion no van nunca:** contraseñas, la pestaña «Accesos» (las huellas), secretos, la credencial de aula, los enlaces de clase ni la dirección de la puerta. Esto sustituye lo dicho en el apartado 3.8 y en la fila «Notion» del apartado 2.
> - **Los textos del apartado 6 se han ajustado a las dos cosas.** Si alguno se envió antes del 30/11/2026, conviene avisar del cambio. Si la dirección o la DPD dicen que no a alguna de las dos, manda lo que digan.

**Esto no es un dictamen jurídico.** No soy jurista. Es una lectura ordenada de las fuentes oficiales para que puedas decidir y para que llegues a la dirección con el trabajo hecho. Quien decide si algo se puede hacer es el centro, con el consejo de la persona delegada de protección de datos.

**Cómo leer este documento.**

- **Comprobado** = lo he abierto y leído hoy en la fuente que se cita. El reglamento europeo, la guía andaluza, la guía de la Agencia Española y los principios de marzo de 2026 los he descargado y he buscado dentro del texto. Las leyes españolas las he leído en el servicio de datos abiertos del BOE. Las páginas web de la Junta las he leído con un lector automático que resume, así que de ellas cito frases cortas.
- **(supuesto)** = deducción o propuesta mía que nadie ha confirmado.
- **Sin probar en real** = depende de un despliegue en Google que desde aquí no se puede hacer.

Palabras que se usan (se definen una vez):

- **Responsable del tratamiento:** quien decide para qué y cómo se usan unos datos, y quien responde de ellos ante las familias y ante la autoridad.
- **Persona delegada de protección de datos (DPD):** quien asesora al responsable. Para los centros públicos andaluces su contacto es `dpd.ced@juntadeandalucia.es` (comprobado, guía andaluza, p. 20).
- **Consejo andaluz:** el Consejo de Transparencia y Protección de Datos de Andalucía, que es la autoridad que vigila a los centros públicos andaluces.
- **Seudonimizar:** cambiar el nombre por un código y guardar aparte la lista que dice quién es quién. El dato sigue siendo personal, pero el riesgo baja mucho.
- **El buzón:** la hoja de Google donde escriben los juegos.
- **La llave:** la lista que relaciona cada usuario inventado con su alumno.
- **La puerta:** el pequeño programa (Apps Script) por el que los juegos entran al buzón. Está abierta a internet, porque los juegos son páginas normales.

Este documento continúa `docs/investigacion/privacidad-y-nube-juego-gestion.md` (28/11), que sigue valiendo entero. Aquí solo se añade lo que cambia con la petición de hoy: contraseñas, notas en una hoja de Google, todos los juegos juntos y Notion.

---

## 1. Las cuatro preguntas, sin rodeos

### 1.1 ¿«Uso personal del docente» cambia algo legalmente?

**No.** La norma solo deja fuera lo que hace una persona «en el ejercicio de actividades exclusivamente personales o domésticas» (Reglamento europeo, art. 2.2.c), y aclara que eso significa «sin conexión alguna con una actividad profesional o comercial» (considerando 18). Los ejemplos que pone son la correspondencia y la agenda de direcciones. Comprobado hoy en el texto del reglamento. La ley española remite a esa misma exclusión (Ley Orgánica 3/2018, art. 2.2.a; comprobado).

Poner notas a tu alumnado es justo tu actividad profesional. La guía andaluza aplica el mismo razonamiento a un caso vecino: cuando una familia graba a un docente, ese uso excede lo personal o doméstico «en la medida en que el personal docente está realizando labores profesionales» (comprobado, p. 30).

Lo que **sí** cambia «uso personal», y conviene decirlo así a la dirección, es el tamaño del riesgo:

- Solo accede una persona (tú). No se publica nada ni se comparte con nadie.
- Son pocos alumnos y datos de riesgo bajo: un usuario inventado y resultados de juegos.
- No es una plataforma nueva para todo el centro, sino el cuaderno de un maestro.

Eso hace que los papeles necesarios sean pocos (apartado 1.4), pero no los elimina.

### 1.2 ¿Quién responde de esos datos?

**El centro y la Consejería.** La guía andaluza dice que en los centros públicos «podrán ser responsables del tratamiento tanto los propios centros docentes como los órganos directivos» de la Consejería, y que lo que hace el profesorado siguiendo sus instrucciones «se entenderá realizado por el propio centro» (comprobado, pp. 7-8). El reglamento europeo dice lo mismo desde el otro lado: quien trabaja bajo la autoridad del responsable solo puede tratar datos «siguiendo instrucciones del responsable» (art. 29, comprobado). La obligación que la guía te pone como docente es exactamente esa: «tratar los datos personales del alumnado solo siguiendo instrucciones del responsable» (comprobado, p. 27). Y los principios que las autoridades de protección de datos publicaron en marzo de 2026 piden a centros y administraciones que asuman su papel de responsables «sin delegar ni diluir dicha responsabilidad» (comprobado, principio 2).

Evaluar ya es un tratamiento declarado por la Consejería: su ficha oficial «Gestión de actividades educativas y seguimiento académico del alumnado» incluye «las evaluaciones» y nombra como responsables a la Consejería y a los órganos de dirección de los centros (comprobado). Y no necesita consentimiento de las familias, porque es función educativa (Ley Orgánica de Educación, disposición adicional 23.ª, comprobado).

Consecuencias prácticas:

| Situación | Quién responde | Qué te puede pasar a ti |
|---|---|---|
| Lo montas con conocimiento y permiso de la dirección, en la cuenta corporativa | El centro y la Consejería. Tú actúas como personal suyo | Nada distinto de cualquier otra tarea docente |
| Lo montas por tu cuenta, sin que el centro lo sepa | Ante las familias y ante el Consejo andaluz sigue respondiendo la Administración. Pero tú has actuado fuera de sus instrucciones | Responsabilidad disciplinaria (Ley Orgánica 3/2018, art. 77.3, comprobado), y la Administración puede reclamarte lo que tuviera que pagar si hubo culpa grave (guía andaluza, p. 29, comprobado). Además, quien decide por su cuenta para qué y cómo se usan unos datos puede acabar siendo considerado él mismo responsable (supuesto: es mi lectura de la definición del art. 4.7 del reglamento) |

A la Administración no se le ponen multas: el Consejo andaluz declara la infracción y ordena corregirla (art. 77.2, comprobado). Es lo que le ha pasado a la Consejería con Google y, en julio de 2026, con Microsoft (apartado 2).

### 1.3 ¿Qué diferencia hay entre la cuenta personal de Google y la corporativa?

| | Cuenta personal (`@gmail.com`) | Cuenta corporativa (`@g.educaand.es`) |
|---|---|---|
| Quién la pone | Tú, como particular | La Consejería, por un convenio con Google. Cualquier docente de un centro público puede pedirla en Séneca (comprobado, página de eAprendizaje) |
| Contrato que obliga a Google a tratar los datos solo por encargo | No lo hay entre el centro y Google para tu cuenta particular (supuesto: no he abierto las condiciones de las cuentas personales) | Sí. Hay ficha oficial del tratamiento, con responsable (la Dirección General de Innovación y Formación del Profesorado), contacto de la DPD y base legal (comprobado) |
| Dónde quedan los datos | En tu Drive particular, mezclados con tu vida privada. Si cambias de centro, se van contigo | En el espacio que gestiona la Consejería. La ficha reconoce que puede haber datos fuera de Europa, amparados en el acuerdo entre la Unión Europea y Estados Unidos, y que Google los borra en 180 días como máximo al acabar el servicio (comprobado) |
| Qué dicen las guías | «No resulta conveniente tratar datos personales en ordenadores (u otros dispositivos) particulares»; se deben usar «únicamente recursos facilitados por el centro» y «exclusivamente aplicaciones corporativas autorizadas» (guía andaluza, comprobado, pp. 29 y 13). La guía de la Agencia Española añade que las aplicaciones que use el profesorado deben respetar «la política de privacidad definida por el centro o la Administración educativa» (comprobado) | Es lo que la guía andaluza pide: «Sólo se emplearán aquellas plataformas que hayan sido aprobadas» por la Consejería (comprobado, p. 63) |
| Para qué vale | Para **probar con alumnos inventados**. Sin datos reales no hay nada que proteger | Para el alumnado real, con los pasos del apartado 1.4 |

Dos cosas que la cuenta corporativa **no** resuelve por sí sola:

1. **No consta que la puerta esté cubierta.** La página oficial dice que la cuenta es de uso «estrictamente educativo» y enumera los servicios incluidos en el convenio: entre ellos están las hojas de cálculo y Drive, pero no nombra Apps Script, y las aplicaciones de terceros tienen que estar en una lista que administra la Consejería (comprobado). Google sí cuenta Apps Script entre los servicios principales de sus cuentas educativas (comprobado el 28/11), así que puede estar disponible; lo que no hay es ninguna frase oficial que diga que un docente puede usarlo para esto. Una hoja de notas en la cuenta corporativa es el uso normal. Una puerta abierta a internet por la que escriben webs alojadas en GitHub es un uso nuevo que nadie ha autorizado (supuesto). Por eso hace falta preguntar.
2. **Puede que la Consejería no deje abrirla.** No se sabe si en `g.educaand.es` se puede publicar un programa accesible sin iniciar sesión. Solo se comprueba con tu cuenta, y es una prueba de cinco minutos con datos inventados (apartado 4). Si no se puede, el camino que queda es el del documento del 28/11: los juegos exportan y tú importas a mano en tu hoja corporativa.

### 1.4 ¿Qué hay que tener?

| Qué | Quién lo hace | Cuándo | Cuánto trabajo es |
|---|---|---|---|
| **Permiso escrito de la dirección** | Tú lo pides; la dirección firma | Antes de que entre el primer dato real | Un párrafo (apartado 6.1) |
| **Consulta a la DPD** | La envía la dirección, o tú con su visto bueno, a `dpd.ced@juntadeandalucia.es` | A la vez que el permiso | Un correo con tres preguntas (apartado 6.2). Si hace falta una evaluación de impacto lo decide el responsable, no tú. Para el cuaderno de un maestro con datos seudonimizados no debería hacer falta (supuesto) |
| **Nota informativa a las familias** | El centro, por el canal habitual (iPasen, reunión de inicio de curso) | Antes de empezar | Un texto de diez líneas (apartado 6.3). La guía andaluza pide informar «siempre, de forma clara y sencilla» y dice qué debe incluir (comprobado, p. 33) |
| **Una alternativa para la familia que se oponga** | Tú | Cuando ocurra | Ese alumno juega sin entrar en el cuaderno y apuntas su nota a mano. La guía pide que no sufra «discriminación o agravio comparativo» (comprobado, p. 64) |

Lo que **no** hace falta: pedir consentimiento a las familias. Evaluar es función educativa. Pedir consentimiento para algo que no lo necesita es un error, porque da a entender que pueden retirarlo. El consentimiento es para lo que no es educativo, como los avatares dibujados a partir del alumnado, que ya decidiste tratar aparte el 4/11.

---

## 2. Lo que cambia respecto al 28/11

El documento de ayer concluía «nube apagada» para Matemópolis. Tu petición de hoy la enciende para todos los juegos. De lo que allí se dijo, sigue valiendo todo; esto es lo nuevo:

| Novedad | Qué supone |
|---|---|
| **Contraseñas** | Un dato nuevo que proteger. Si un niño elige la suya, pondrá la que usa en casa, y una fuga de la hoja afectaría a su familia. Por eso se generan (apartado 3.4) |
| **Notas en una hoja de Google** | Los datos salen del ordenador del centro y pasan por una empresa. Solo es defendible en la cuenta corporativa y con permiso |
| **Todos los juegos con el mismo usuario** | Una sola fila por niño con Lengua, Matemáticas y Educación Física. Es más cómodo y también más información junta: más razón para que esa fila no lleve nombre |
| **Notion** | No puede ser el destino de nada que identifique a un alumno (apartado 3.8). *Sustituido el 30/11/2026 por decisión de Pablo: las notas, con usuario e iniciales, pasan a su Notion privado (nota del principio)* |
| **Juegos que ya envían nombres y contraseñas** | Verbópolis y Multiplicópolis lo hacen hoy. Hay que mirarlo esta semana (apartado 5) |

Una novedad de contexto. El 7/7/2026 la prensa publicó que el Consejo andaluz ha vuelto a apercibir a la Consejería, ahora por Microsoft 365, con seis infracciones; que sobre Google sigue habiendo informes de seguimiento con cosas pendientes; y que la Consejería presentará el resto de medidas antes del 31/1/2027 (leído en elDiario.es, no en la resolución). Para ti significa dos cosas. La primera: usar la herramienta corporativa para aquello para lo que se te dio no es tu problema, es el de la Consejería. La segunda: el Consejo andaluz está mirando justo este terreno, y una hoja en una cuenta particular con nombres de menores no resistiría una sola pregunta.

---

## 3. El diseño de mínimos

### 3.1 La idea: tres sitios que no se mezclan

| Sitio | Qué contiene | Quién lo toca | Dónde vive |
|---|---|---|---|
| **El buzón** | Usuario inventado, grupo, resultados y la huella de la contraseña. **Ni nombre ni número de lista** | Los juegos, a través de la puerta. Y tú, leyendo | Hoja de cálculo en tu cuenta corporativa, sin compartir con nadie |
| **La llave** | Usuario inventado ↔ número de lista. El nombre no hace falta: ya lo pone Séneca en ese mismo orden | Solo tú. **La puerta no la lee nunca** | En papel, en tu carpeta de clase bajo llave; o en otro archivo distinto de tu cuenta corporativa |
| **Séneca** | Nombre, apellidos y la nota oficial | Tú, al pasar las notas | Donde ya está |

Por qué así: el reglamento dice que seudonimizar exige que la información que identifica «figure por separado» (art. 4.5, comprobado). Si alguien consiguiera entrar por la puerta o ver el buzón, encontraría «lince-verde-27, grupo B, criterio 2.1, un 7». No sabría de quién es ni de qué colegio.

**Me aparto en un punto de lo que traía el encargo**, que proponía que la hoja llevara usuario y número de lista. Propongo que el número de lista **no** esté en el buzón, sino en la llave. Dentro de una clase, el número de lista es casi un nombre: la lista la tienen otros docentes y, a veces, las familias. Sacarlo del buzón no te cuesta nada, porque el cruce solo hace falta en el momento de pasar notas a Séneca. Además, ya lo habías decidido así el 9/11 («del perfil ya no sube el n.º de lista»).

**Para que no te estorbe.** Leer notas por usuario inventado es incómodo. La solución es un segundo archivo en tu cuenta corporativa, «mi vista», que contiene la llave y que **lee** del buzón con una fórmula de la propia hoja de cálculo (supuesto: es una función normal de las hojas de Google; sin probar aquí). En «mi vista» ves cada fila con su número de lista y, si quieres, con el nombre que tú escribas. Tener nombres y notas en una hoja de tu cuenta corporativa que no compartes con nadie es el uso normal de esa cuenta, el mismo que hace cualquier docente con su hoja de notas. Lo importante es que la puerta solo conoce el buzón: «mi vista» no la toca ningún programa abierto a internet.

### 3.2 Qué puede estar en el buzón y qué no debe estar nunca

| Puede estar | No debe estar nunca |
|---|---|
| Usuario inventado | Nombre, apellidos, iniciales o apodos por los que se reconozca al niño (las iniciales sí están desde el 30/11/2026, por decisión de Pablo: nota del principio) |
| Curso y grupo, con un código de aula que no diga el colegio (por ejemplo, `5B-2027`) | Número de lista (va en la llave) |
| Juego, actividad y fecha | Nombre del centro o de la localidad, ni en las celdas ni en el título del archivo |
| Criterio de evaluación, nota, aciertos e intentos | Fecha de nacimiento, DNI, identificador de Séneca, correo (tampoco el corporativo del alumno), teléfono o dirección |
| Progreso resumido: niveles, puntos, qué le toca repasar | Fotos, voz o el avatar dibujado del alumno |
| La huella de la contraseña (apartado 3.4) | La contraseña tal cual |
| | Necesidades educativas, adaptaciones, salud, conducta u observaciones tuyas en texto libre sobre el alumno |
| | Textos libres escritos por el niño. Sube el resultado, no lo que escribió |
| | El diario de cada respuesta con sus tiempos. Se queda en el dispositivo; al buzón suben los totales |

Dos detalles de lo que ya existe:

- La pestaña de notas de La Lupa tiene una columna llamada `diagnostico`. Es el diagnóstico ortográfico del juego, no un dato de salud, pero en una hoja de alumnado esa palabra confunde. Conviene cambiarle el nombre (por ejemplo, `reglas_flojas`).
- Si algún juego permite ajustar la dificultad a un alumno concreto, ese ajuste delata una adaptación. Mejor que se guarde en el dispositivo o por grupo, no en la fila del alumno.

Y una regla sobre lo que el alumnado ve de los demás: la guía andaluza dice que las calificaciones son solo para el propio alumno y su familia (comprobado el 28/11, apdo. 12). El podio semanal con puntos individuales de Multiplicópolis choca con eso, aunque use alias, porque en clase todos saben quién es quién. Lo defendible es una meta de clase.

### 3.3 El usuario

- **Lo genera el sistema**, no lo escribe el niño. Dos palabras y un número de una lista cerrada (`lince-verde-27`). Ningún juego tiene una casilla donde se pueda teclear un nombre.
- **No se saca de nada real:** ni iniciales, ni número de lista, ni fecha de nacimiento. La guía andaluza dice que las iniciales no bastan y recomienda «identificadores aleatorios» (comprobado el 28/11, apdo. 12).
- **Es el mismo en todos los juegos.** Eso es lo que los interconecta.
- **Para entrar**, el niño elige su grupo, toca su usuario en la lista y pone su contraseña. La lista de usuarios de un grupo, sin nada más, sí puede bajar al dispositivo.

### 3.4 Las contraseñas

| Regla | Por qué |
|---|---|
| **Las genera el sistema; el niño no la elige** | Un niño pone la que conoce: la de la tableta de casa o la del correo de su madre. Si la hoja se filtrara, el daño saldría del colegio |
| **Nunca reutilizadas:** distintas de las de PASEN y de la cuenta corporativa, y **nuevas cada curso** | Así una contraseña de este sistema no abre nada más, y caduca sola |
| **No se sacan de nada real** (nombre, cumpleaños, número de lista) | Se adivinarían |
| **Fáciles para un niño:** tres palabras cortas, o tres dibujos para 1.º y 2.º | Si no puede recordarla, acabará apuntada en la mesa |
| **El buzón no guarda la contraseña, guarda su huella**: un resultado que sirve para comprobarla pero no para leerla | La guía andaluza pide «contraseñas robustas» y medidas contra accesos no autorizados (comprobado, pp. 13 y 27). El reglamento pide seguridad «adecuada al riesgo» (art. 32, comprobado) |
| **La puerta nunca devuelve contraseñas ni huellas** a ningún dispositivo, y corta tras varios fallos seguidos | Es justo el fallo de Verbópolis: su hoja entrega la lista de contraseñas a quien la pida |
| **El dispositivo no guarda la contraseña.** Y en tabletas compartidas la sesión se cierra sola | Para que el siguiente no entre como el anterior |
| **Tú no necesitas verlas: puedes dar una nueva** | Menos que custodiar. Las tarjetas que repartes llevan usuario y contraseña, sin nombre |
| **Tu clave de maestro no está en el código** y se comprueba en la puerta, no en el navegador | El código de los juegos es público. Hoy las claves de maestro de Multiplicópolis y Verbópolis se pueden leer en GitHub |

Una advertencia honrada: una contraseña que un niño de 7 años puede recordar es corta, y de una contraseña corta la huella protege poco frente a alguien que ya tenga la hoja y sepa lo que hace (supuesto: no lo he medido). Por eso las dos protecciones de verdad son otras: que la hoja no se comparte con nadie, y que esas contraseñas no valen para nada fuera de los juegos. La contraseña sirve para lo que la quieres: que un compañero no entre como otro.

### 3.5 Quién puede leer qué

| Quién | Qué puede ver |
|---|---|
| Un dispositivo sin contraseña de alumno | La lista de usuarios inventados de un grupo y lo que tú publiques para la clase (misión del día, exámenes abiertos). Nada de resultados |
| Un alumno con su contraseña | Lo suyo, y solo lo suyo |
| Tú | Todo, abriendo la hoja con tu cuenta corporativa y verificación en dos pasos. Si además hay un panel de maestro dentro de los juegos, con tu clave comprobada en la puerta |
| Cualquier otra persona, aunque conozca la dirección de la puerta | Nada. Y lo que intente escribir sin contraseña válida se rechaza |

La dirección de la puerta y el código de aula se escriben en cada dispositivo, como ya hace Educación Física. Nunca en el código ni en el repositorio.

Sobre dónde abres la hoja: la guía andaluza desaconseja los equipos particulares (comprobado, p. 29). Lo defendible es abrirla en el ordenador del centro. Si la abres en el tuyo, que sea con la cuenta corporativa en un perfil de navegador aparte y sin descargar archivos.

### 3.6 Cuánto tiempo se guarda

El principio es que los datos se conservan «durante no más tiempo del necesario» (reglamento, art. 5.1.e, comprobado). La nota oficial vive en Séneca, y los documentos oficiales de evaluación se conservan allí de forma permanente (ficha de la Consejería, comprobado). El buzón es tu instrumento de trabajo: una vez pasadas las notas, sobra.

| Qué | Hasta cuándo | Nota |
|---|---|---|
| Notas y evidencias de un curso | Hasta que estén en Séneca y haya pasado el plazo de reclamaciones de la evaluación final. Propongo una fecha fija: **se borra antes del 30 de septiembre** | (supuesto) No he encontrado el plazo oficial para conservar instrumentos de evaluación en Primaria. La guía andaluza dice que cada centro debe tener su procedimiento (comprobado, p. 44). Pregunta en secretaría y, si dicen otra fecha, manda la suya |
| Progreso de juego (niveles, qué repasar) | El curso. Puede pasar al siguiente solo si el niño sigue contigo, y pasa el progreso, no las notas | Para que no empiece de cero en las tablas |
| Huellas de contraseña | El curso | En septiembre, contraseñas nuevas |
| La llave | El curso | En septiembre se destruye y se hace otra |
| Alumno que se va del centro o familia que se opone | Sus filas se borran en un mes como mucho, después de pasar a Séneca lo que cuente | Hace falta un botón «borrar a este alumno» |
| Archivos descargados para pasar notas | Se borran el mismo día | También de la carpeta de descargas |

### 3.7 Cómo se borra un curso

La decisión de diseño que lo hace fácil: **un archivo de buzón por curso escolar**, con todos los juegos y todos tus grupos dentro. Así, borrar un curso es borrar un archivo.

1. Pasa a Séneca lo que cuente. Desde ese momento, la nota oficial está allí.
2. Cierra la puerta de ese curso, para que no entre nada más.
3. **Borra el archivo entero y vacía la papelera.** No vale borrar las filas: la hoja guarda el historial de versiones, y la papelera conserva los archivos unas semanas (supuesto: no lo he reabierto hoy).
4. Borra «mi vista», los archivos descargados y las copias.
5. En cada dispositivo del aula, pulsa «borrar este dispositivo» en la zona del maestro.
6. Destruye la llave. Si es de papel, en la trituradora del centro; la guía andaluza dice que nunca a la papelera sin destruir (comprobado, p. 44).
7. Apunta en tu cuaderno la fecha del borrado. Sirve para demostrar que se hizo.

Si el curso siguiente sigues con el mismo grupo, antes del paso 3 se copia al archivo nuevo solo el progreso de juego de esos alumnos.

### 3.8 Notion

> **30/11/2026: lo que sigue era la recomendación; Pablo ha decidido otra cosa** (nota del principio). Las notas por alumno, con usuario e iniciales, pasan a su Notion privado con una sesión de Claude y su guía (`backend/cuaderno/guias-de-sesion/PASAR-NOTAS-A-NOTION.md`). Sigue valiendo lo primero: los juegos no escriben nunca en Notion. Y a Notion no van nunca contraseñas, huellas («Accesos»), secretos, la credencial de aula, enlaces de clase ni la dirección de la puerta.

Notion no puede recibir datos directamente de los juegos: para escribir en Notion desde una página web habría que dejar a la vista su clave secreta. Ya está dicho en el contrato de Educación Física.

Y no debería guardar nada que identifique a un alumno. No es una plataforma aprobada por la Consejería, no hay contrato entre el centro y Notion, y por defecto aloja los datos en Estados Unidos; la opción de alojarlos en Europa es solo para su plan de empresa (leído hoy en el resumen del buscador sobre la página de ayuda de Notion; no he abierto la página).

Qué sí puedes llevar a Notion sin problema: tu planificación, **un enlace a la hoja** (el enlace no lleva ningún dato a Notion: al pulsarlo se abre Google y pide tu cuenta), y resúmenes **de clase**, no de alumno («5.ºB, criterio 2.1: media 6,8; 4 alumnos por debajo de 5»). Qué no: la llave, nombres, ni filas por alumno aunque vayan con usuario inventado. El documento `03` deja como opción futura que la hoja copie cada noche a Notion una fila por alumno: eso sería una segunda copia de datos del alumnado en otra empresa, y solo debería hacerse si la DPD dice que sí.

Una cosa más, que no es de este encargo pero conviene que sepas: si tu cuaderno de Notion ya tiene nombres y notas de tu alumnado, le ocurre lo mismo que a la cuenta personal de Google.

### 3.9 El paso a Séneca

Es el único momento en que el usuario inventado se junta con el nombre, y debe ocurrir en tu ordenador del centro o dentro de Séneca. La tabla sale del buzón ordenada por número de lista gracias a la llave, y tú tecleas o pegas en Séneca en ese orden.

No sé qué herramienta es la que tienes para pasar notas. Si es una extensión del navegador que trabaja sobre Séneca, lo que se dijo el 4/11 sigue valiendo: no es corporativa, ve todo lo que tú ves en Séneca y necesita el visto bueno de la dirección. Dime cuál es y lo miro.

### 3.10 Si algo sale mal

Ejemplos: has compartido la hoja con quien no era, alguien ha sacado datos por la puerta, o has perdido la llave.

1. Corta el acceso: cierra la puerta o quita el permiso de la hoja.
2. Díselo a la dirección **ese mismo día**. El centro consulta a la DPD y valora si hay que avisar al Consejo andaluz. El plazo que marca el reglamento es de 72 horas desde que se sabe (art. 33, comprobado), y quien notifica es el responsable, no tú (guía andaluza, pp. 24-25, comprobado).
3. Apunta qué pasó, cuándo y qué datos eran.

Con el diseño de arriba, lo que se habría escapado son usuarios inventados con notas de juegos: muy probablemente un incidente sin riesgo para nadie (supuesto). Con nombres en la hoja, la respuesta sería otra.

---

## 4. Orden de pasos

| Fase | Qué se hace | Con qué datos y qué cuenta | Qué permiso hace falta |
|---|---|---|---|
| **0. Construir y probar** | Todo el sistema, contra un servidor de pruebas. Después, una prueba real en Google | **Alumnos inventados.** Cualquier cuenta, también la personal | Ninguno: sin datos personales no se aplica la norma |
| **1. La prueba que decide** | Publicar la puerta desde tu cuenta `@g.educaand.es` y ver si acepta envíos desde un juego sin iniciar sesión | Alumnos inventados. Cuenta corporativa | Ninguno todavía. Cinco minutos. Sin probar en real |
| **2. Papeles** | Permiso de la dirección, consulta a la DPD y nota a las familias (apartado 6) | — | — |
| **3. Alumnado real** | Crear usuarios y contraseñas, repartir tarjetas y hacer la llave | Datos reales seudonimizados. Solo cuenta corporativa | Los de la fase 2 |
| **4. Cada septiembre** | Borrar el curso (apartado 3.7) y abrir archivo nuevo | — | — |

Si la fase 1 falla porque la Consejería no deja abrir la puerta, no hay que tirar nada. Los juegos siguen guardando en el dispositivo y exportan un archivo con usuario inventado, que tú importas en tu hoja corporativa. Se pierde lo automático, no el cuaderno.

---

## 5. Lo que ya está funcionando y conviene mirar esta semana

Esto no es del diseño nuevo, es de lo que hay hoy, y me parece lo más urgente del documento.

- **Verbópolis** lleva escrita en su código, que es público, una dirección real de una hoja de Google (comprobado hoy: aparece una vez en `app.js` y otra en `index.html`; no la copio aquí). El juego pide «tu nombre o alias», envía ese nombre y la contraseña tal cual a la hoja (comprobado: el envío lleva un campo `clave` con la contraseña sin transformar), y según el inventario `02` la hoja devuelve la lista de contraseñas a quien se la pida.
- **Multiplicópolis** hace algo parecido: nombre libre y contraseña sin proteger, enviados a una dirección escrita en el juego (inventario `01`).

**No sé si en esas hojas hay datos de alumnos de verdad.** No he llamado a esas direcciones, precisamente por si los hay. Lo que te propongo:

1. Abre esas dos hojas y mira si hay nombres reales o contraseñas elegidas por niños.
2. Si están vacías o solo tienen pruebas tuyas: cierra esas puertas (en Apps Script, «Gestionar implementaciones» y archivar) y listo.
3. Si hay datos reales: cierra las puertas igualmente, pasa a Séneca lo que necesites, y **cuéntaselo a la dirección** antes de borrar nada. Una hoja con nombres y contraseñas de menores, accesible desde una dirección publicada en internet, puede ser una brecha de seguridad. Valorarlo le toca al centro con la DPD, no a ti ni a mí.
4. En los dos casos, hay que quitar del código la dirección y la clave de maestro. Con la puerta cerrada, la dirección que queda en el historial ya no abre nada.

---

## 6. Textos cortos

Son borradores. Los valida el centro. Rellena lo que va entre corchetes.

### 6.1 Para la dirección

> Solicito autorización para usar en mis áreas ([áreas y cursos]) unos juegos web hechos por mí, sin publicidad y sin cuentas de terceros. El alumnado entra con un usuario inventado y una contraseña que yo le entrego. Sus resultados (usuario, grupo, criterio de evaluación, nota y progreso; nunca nombre ni apellidos) se guardan en una hoja de cálculo de [mi cuenta personal de Google, protegida con verificación en dos pasos], a la que solo accedo yo y que no comparto. Para mi control, esa hoja lleva también las iniciales y el número de lista de cada alumno, que escribo yo y que los juegos no reciben, y paso las notas con esas iniciales a mi cuaderno privado de Notion, que tampoco comparto (sin contraseñas). La copia en papel de usuarios y contraseñas la guardo aparte, [en mi carpeta de clase bajo llave]. Uso los datos solo para evaluar. Paso las notas a Séneca y borro la hoja antes del 30 de septiembre. Las familias recibirán la nota informativa adjunta; el alumnado cuya familia se oponga usará los juegos sin registro, sin ninguna desventaja. Solicito también que se traslade la consulta adjunta a la persona delegada de protección de datos y que este uso conste en [el plan de actuación digital del centro].

### 6.2 Para la persona delegada de protección de datos (la envía la dirección)

> Un maestro del centro quiere registrar resultados de evaluación de su alumnado de Primaria, obtenidos en juegos web propios alojados en GitHub Pages. Los datos van por usuario aleatorio: usuario, grupo, criterio, nota y progreso, y, para el control del maestro, las iniciales y el número de lista de cada alumno (que escribe él y que el programa abierto a internet no lee ni devuelve). No hay nombres completos, categorías especiales ni imágenes. Se guardan en una hoja de cálculo de [su cuenta personal de Google, con verificación en dos pasos y sin compartir], a la que los juegos envían los resultados mediante un programa de Apps Script publicado como aplicación web. El maestro copia además las notas, con usuario e iniciales, a su cuaderno privado de Notion (sin contraseñas ni datos de acceso). La correspondencia entre usuario y alumno se guarda aparte y no es accesible desde ese programa. Las contraseñas del alumnado se generan, no se reutilizan y se guardan solo como huella. Los datos se borran antes del 30 de septiembre de cada curso. Preguntas: (1) ¿Puede el centro autorizar este uso desde la cuenta personal del docente, en particular la publicación de una aplicación web de Apps Script accesible sin iniciar sesión, y la copia de las notas en su Notion privado? (2) ¿Hace falta alguna medida o documento adicional (análisis de riesgos, evaluación de impacto, anotación en el registro de actividades)? (3) ¿Es suficiente la nota informativa adjunta para las familias?

Adjunta la tabla del apartado 3.2 y la del apartado 3.6.

### 6.3 Para las familias (nota informativa; no se firma)

> En [áreas] usamos unos juegos web hechos por el maestro, sin publicidad ni compras. Cada alumno o alumna entra con un usuario inventado y una contraseña que le damos en clase. No se le pide nombre, correo ni ningún otro dato; el maestro anota sus iniciales y su número de lista junto al usuario para su control. Los resultados (aciertos, progreso y notas orientativas por criterio) se guardan en una hoja de cálculo de la cuenta de Google del maestro, a la que solo accede él, y él copia las notas a su cuaderno digital privado (Notion). Se usan únicamente para evaluar y se borran al terminar el curso, una vez pasadas las notas a Séneca. En casa el uso es voluntario. Responsable: [centro / Consejería de Desarrollo Educativo y Formación Profesional]. Delegado de protección de datos: dpd.ced@juntadeandalucia.es. Pueden pedir ver, corregir o borrar los datos de su hijo o hija, u oponerse a este registro, dirigiéndose a [tutoría o dirección]; quien se oponga seguirá usando los juegos sin registro y será evaluado por otros medios, sin ninguna desventaja.

---

## 7. Lo que esto exige a quien construya el cuaderno

Lista para comprobar el diseño técnico. Cada punto sale de un apartado de arriba.

1. Ningún juego tiene una casilla para escribir un nombre. El usuario sale de un generador con lista cerrada.
2. El número de lista y los nombres no viajan y no están en el buzón.
3. Las contraseñas se generan. El buzón guarda solo su huella. La puerta no devuelve ni contraseñas ni huellas, y limita los intentos. El dispositivo no las guarda.
4. La puerta entrega a cada alumno solo lo suyo y solo con su contraseña. No existe ninguna petición que devuelva resultados de toda la clase sin la clave del maestro.
5. La clave del maestro y la dirección de la puerta no están en el código ni en el repositorio.
6. Un archivo de buzón por curso. Existen «borrar a este alumno», «borrar este dispositivo» y un procedimiento de fin de curso.
7. Todos los juegos funcionan sin entrar en el cuaderno, para la familia que se oponga y para cuando no hay internet.
8. Lista cerrada de campos que pueden subir (apartado 3.2). El diario de respuestas y los textos libres no suben.
9. Ninguna llamada a otros sitios. Multiplicópolis pide hoy las letras a Google Fonts (inventario `01`): hay que quitarlo.
10. Ninguna clasificación que enseñe a un alumno resultados individuales de otros.
11. Las pruebas usan solo datos inventados. Conviene llevar a los demás repositorios la comprobación que ya tiene Educación Física, que rechaza hojas de cálculo, listas y claves antes de publicar.
12. Las contraseñas que hoy existen en Multiplicópolis y Verbópolis no se migran. Usuarios y contraseñas nuevos para todos.

---

## 8. Lo que no he podido verificar

- Si en `g.educaand.es` está activado Apps Script y si se puede publicar una aplicación web accesible sin iniciar sesión. Es lo que decide todo, y solo se comprueba con tu cuenta.
- Si existe una instrucción de la Consejería que regule de forma expresa las aplicaciones externas o las cuentas personales del profesorado. He buscado y no la he encontrado. Lo vigente que he podido abrir es la guía andaluza de 2024, los principios de marzo de 2026 y las fichas de tratamiento.
- El plazo oficial para conservar instrumentos de evaluación en Primaria en Andalucía. La fecha del 30 de septiembre es una propuesta mía.
- Las resoluciones del Consejo andaluz sobre Google y sobre Microsoft: no he abierto sus textos hoy. El estado de cumplimiento lo he leído en prensa.
- Las condiciones de Google para cuentas personales y la página de ayuda de Notion sobre dónde aloja los datos.
- Que la huella de una contraseña se pueda calcular en Apps Script de forma suficientemente lenta para proteger contraseñas cortas. Es una pregunta para el diseño técnico.
- Que una hoja pueda leer de otra con una fórmula dentro de la cuenta corporativa («mi vista»), y cuánto tiempo conserva Google el historial de versiones y la papelera.
- Si las hojas actuales de Verbópolis y Multiplicópolis contienen datos reales. No las he consultado.
- El repositorio `normativa-primaria-andalucia` no tiene hoy nada sobre protección de datos: no existen las carpetas `temas/` ni `guias/`, ni hay normas catalogadas (comprobado). Convendría añadir allí el reglamento europeo, la Ley Orgánica 3/2018 y la guía andaluza.

## 9. Preguntas para Pablo

1. ¿Las hojas actuales de Verbópolis y Multiplicópolis tienen alumnos de verdad? ¿Están en tu cuenta personal o en la corporativa? (apartado 5)
2. ¿Tienes activada tu cuenta `@g.educaand.es`? ¿Puedes hacer la prueba de cinco minutos de la fase 1 cuando esté preparada?
3. ¿Te vale que el número de lista esté solo en la llave y en «mi vista», y no en el buzón?
4. ¿La llave en papel, o en un segundo archivo de tu cuenta corporativa?
5. ¿Cuál es la herramienta con la que pasas las notas a Séneca?
6. ¿Tiene tu centro una fecha fijada para destruir exámenes e instrumentos de evaluación? Si la tiene, sustituye al 30 de septiembre.
7. ¿Preparo ya los tres textos del apartado 6 como documentos para imprimir, o esperas a la prueba de la fase 1?
8. ¿El podio semanal de Multiplicópolis se cambia por una meta de clase?

## Fuentes

Abiertas y leídas hoy:

- [Reglamento (UE) 2016/679](https://www.boe.es/doue/2016/119/L00001-00088.pdf): considerando 18 y arts. 2.2.c, 4.7, 4.8, 5.1, 29, 32 y 33.
- [Ley Orgánica 3/2018, texto consolidado](https://www.boe.es/buscar/act.php?id=BOE-A-2018-16673): arts. 2, 7, 77, 83 y 92.
- [Ley Orgánica 2/2006 de Educación, disposición adicional 23.ª](https://www.boe.es/buscar/act.php?id=BOE-A-2006-7899).
- Consejo de Transparencia y Protección de Datos de Andalucía: [Guía sobre protección de datos personales para centros educativos de Andalucía](https://www.ctpdandalucia.es/sites/default/files/inline-files/guia-proteccion-datos-centros-educativos-andalucia.pdf) (2024), pp. 7-8, 13, 20, 24-25, 27-30, 33-34, 44-45 y 63-65.
- Agencia Española de Protección de Datos: [Guía para centros educativos](https://www.aepd.es/guias/guia-centros-educativos.pdf) (lleva la marca «en revisión»): decálogo, punto 5, y la pregunta sobre herramientas en la nube distintas de las plataformas educativas.
- Autoridades de protección de datos estatal, catalana, vasca y andaluza: [Principios básicos para la contratación y uso de plataformas educativas digitales](https://www.aepd.es/documento/apd-plataformas-educativas-administraciones-centros.pdf) (marzo de 2026), principios 2 y 4.
- Junta de Andalucía: [ficha «Uso de la plataforma Google Workspace for Education»](https://www.juntadeandalucia.es/protecciondedatos/detalle/627241.html) · [ficha «Gestión de actividades educativas y seguimiento académico del alumnado»](https://www.juntadeandalucia.es/protecciondedatos/detalle/231565.html) · [Google Workspace en eAprendizaje](https://www.juntadeandalucia.es/educacion/eaprendizaje/gsuite/).
- Prensa: [elDiario.es, 7/7/2026](https://www.eldiario.es/1_cbe198), sobre el apercibimiento por Microsoft 365 y el seguimiento del caso de Google.
- Del repositorio y de los otros repositorios: `docs/investigacion/privacidad-y-nube-juego-gestion.md`, `docs/investigacion/seneca-exportacion.md`, `docs/cuaderno-comun/01-…` y `02-…`, `apps/la-lupa/NUBE.md`, `apps/matemopolis/PLAN.md`, `ef-diasdelluvia/PRIVACY.md` y `verbopolis/app.js`.

Vistas solo en el resumen del buscador (valen como pista, no como prueba): la [página de ayuda de Notion sobre dónde aloja los datos](https://www.notion.com/help/data-residency) y las [condiciones de tratamiento de datos de Google para sus clientes de Workspace](https://cloud.google.com/terms/data-processing-terms).
