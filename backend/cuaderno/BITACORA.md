# El cuaderno común: bitácora

Contexto de lo hablado y de lo que pasó. Las decisiones, en [`PLAN.md`](PLAN.md).

## 29/11/2026 · El encargo y la primera construcción

**Lo que pidió Pablo.** Que los alumnos tengan usuario y contraseña, y un sistema para todos sus juegos que guarde las notas en hojas de cálculo, con Notion para verlas si conviene y pensando en llevarlas a Séneca.

**Cómo se hizo.** Una tanda de 21 agentes en cinco pasos:

1. **Inventario** de lo que ya había en Multiplicópolis, La Lupa, Educación Física y Verbópolis, más la técnica (Apps Script, Hojas, Notion) y la protección de datos. Documentos `01` a `04` de `docs/cuaderno-comun/`.
2. **Diseño** (`05-diseno.md`).
3. **Refutación** por cuatro críticos (seguridad, datos, maestro y capacidad): 72 problemas, 7 bloqueantes. El diseño se reescribió entero.
4. **Construcción** de las tres piezas: el programa de la hoja con su servidor de pruebas, la biblioteca de los juegos con la pantalla de entrada, y la página del maestro con la guía de montaje.
5. **Ensayo**, dos rondas, con tres probadores: un atacante, una clase entera y un maestro que sigue la guía. Cada problema se reprodujo antes de arreglarlo.

**Lo que se encontró en lo que ya había** (está en el documento `01`):

- Multiplicópolis guarda las contraseñas sin proteger y las envía así; sus envíos no esperan confirmación, y el identificador del alumno es distinto en cada dispositivo.
- La Lupa envía bien, pero sin contraseña: con el alias de un compañero basta para bajarse su ficha.
- El programa de servidor de Multiplicópolis no está en el repositorio.
- La dirección de esa puerta y el código de maestro están escritos en el código público.
- De paso: el examen de tablas de Multiplicópolis se queda parado al acertar una pregunta de «verdadero o falso» (`app.js`, línea 277). Sin arreglar: no era de este encargo.

**Donde los críticos chocaban.** El de maestro pedía que Pablo pudiera ver las contraseñas; los de seguridad y datos, que nadie pudiera. Se eligió que el libro guarde solo la huella y que la copia la tenga Pablo en papel. Es la pregunta 3 del diseño.

**Lo que cambió con el ensayo.** Lo más grave de la primera ronda: al dar tarjetas nuevas a una clase, los números de tarjeta cambiaban y se podían mezclar alumnos. Ahora solo llevan número las tarjetas de una clase recién creada. De la segunda: un alumno podía ponerse un 10 mandando una nota «ya calculada»; ahora esa nota no se da por buena sin partidas que la respalden.

**Lo que queda abierto** está en la tabla 3 del plan. Lo principal: nada se ha ejecutado en Google de verdad.

## 30 de noviembre de 2026

**Pablo pide ver la página del maestro.** Se le monta un ensayo que se abre en el móvil, sin Google y sin servidor: la página del maestro de verdad (`maestro/maestro.js`, `vista.js`, `conexion.js`) con el núcleo de verdad, en el navegador, sobre el almacén en memoria de `pruebas/entorno-de-pruebas.js`. Un `google.script.run` de mentira atiende `maestroLeer` y `maestroOrden` con las mismas órdenes que deja `enganche.js`. Trae dos clases inventadas (4A con Matemópolis y Multiplicópolis, 5B con La Lupa y Multiplicópolis) que llevan jugando desde el 5 de octubre, y un botón para ver las pestañas del libro («Para Séneca», «Resumen», «Notas»…). Al recargar empieza de cero. Página: https://claude.ai/artifact/PW1rjhAsFx4n6NKNvDQTyp (el montaje no está en el repositorio: si sirve, se trae como `maestro/ensayo/`).

**Iniciales, guías de sesión y cuenta personal (30/11).** Decisiones de Pablo en el apartado 2 del plan. Hecho con siete agentes (tres construyen, tres verifican: privacidad, funcionamiento y guías seguidas al pie de la letra, y uno arregla los 23 hallazgos):
- Columna «iniciales» en «Alumnos», «Resumen» y «Para Séneca»; orden `ponerIniciales`; en la página, en la ficha, «Poner iniciales» para toda la clase con vista previa, búsqueda por iniciales, tarjetas y hoja del maestro. La puerta no las devuelve nunca (prueba con más de 20 respuestas y mutaciones); si alguien renombra la cabecera como otra columna, salta «columnas».
- `guias-de-sesion/`: `MONTAR-EL-CUADERNO.md` y `PASAR-NOTAS-A-NOTION.md` (con `leer-libro-para-notion.mjs`, que lee solo las pestañas necesarias y compara con lo que ya hay en Notion; avisa de notas ya marcadas «Revisado» que cambian).
- 04 y 05 al día con la cuenta personal y Notion (decisiones 51 y 52 del 05).
- 547 pruebas: 546 pasan y 1 se salta sola. Una prueba de navegador falla 1 de cada 7 pasadas, sin identificar (ya pasaba antes).
- Siguiente, pedido por Pablo: dar de alta una clase (y añadir alumnos) pegando las iniciales en el orden de la lista, con número de lista; que lo haga siempre una sesión a partir de una foto de la lista, abriendo la página del maestro en su Chrome.

**Alta desde la lista y página del maestro en una pestaña (30/11).** Pedido por Pablo: crear las clases desde una foto de la lista, siempre por una sesión. Seis agentes (dos construyen; verifican seguridad, funcionamiento y la guía de la foto; uno arregla los 20 hallazgos):
- `nuevaClase` y `anadirAlumnos` aceptan las iniciales en orden de lista y ponen el número de lista (columna `lista`); al añadir a una clase sin números se pide `desde`. «Para Séneca» sale ordenada por número de lista. Avisos de clase repetida o curso que no casa bloquean «Crear» hasta «Crear la clase de todos modos». Ids estables para la sesión (`alta-lista`, `alta-ver`, `alta-confirmar`…).
- Página del maestro como aplicación web (`?pagina=maestro`) que solo se abre al dueño (`esElDueno_`); a cualquier otro se le devuelve lo de siempre, sin pistas. `maestroLeer`/`maestroOrden` también lo exigen.
- `guias-de-sesion/CREAR-CLASES-DESDE-UNA-FOTO.md`: reglas cerradas de iniciales (partículas que no cuentan, guiones, tildes, cómo distinguir dos iguales), tabla para que Pablo apruebe, alta en su Chrome, ningún nombre guardado en ningún sitio.
- 596 pruebas: 595 pasan, 1 se salta sola. Sin probar en Google de verdad: el permiso de correo y la página en pestaña.

