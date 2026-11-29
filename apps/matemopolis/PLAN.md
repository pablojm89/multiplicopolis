# Plan de Matemópolis

**Resumen.** *Matemópolis: el cole y su barrio* es un juego web de gestión para trabajar todas las matemáticas de 2.º ciclo (3.º y 4.º). El concepto y la especificación de la primera calle están escritos y comprobados con programas; ahora se construye el **prototipo de cajas grises** (entrega 0), que diez alumnos probarán una hora. Este curso se hace una calle, no seis. Lo que manda sobre lo demás sigue sin saberse: si los ordenadores del centro conservan la partida de cada niño. Nada de esto lo ha probado todavía ningún alumno: todos los tiempos, precios y porcentajes son supuestos hasta el piloto.

Las decisiones están aquí; lo hablado con Pablo, por fechas, en `BITACORA.md`; el detalle, en `diseno/`.

---

## 1. El juego en cuatro líneas

- El niño recibe las llaves de un colegio que reabre y de su barrio, dormido y en gris. Compra obras, las obras tardan y, cuando terminan, el lugar recupera el color, llegan vecinos y la tienda deja ladrillos cada día.
- **Modo normal:** todo avanza solo, despacio. La forma rápida es *echar una mano*: atender un turno en una tienda con las cuentas de ese sitio, resolver un pedido del tablón (problemas escritos), calcular algo de la propia compra o hacer una ronda de obra. Cada acierto a la primera da chispas, y cada chispa quita un minuto de obra.
- **Modo Entrenamiento (los talleres de tarde):** practicar una sola cosa («solo multiplicaciones», «la tabla del 7»). Da medallas, no ladrillos ni chispas.
- Un solo **motor de dominio** lleva lo que sabe cada niño en los dos modos, ajusta la dificultad y mete repasos con días de por medio.

## 2. Decisiones firmes

### De Pablo

| Decisión | Fecha |
|---|---|
| Gestión clásica ambientada en un colegio **y su barrio** (panadería, carnicería, frutería…), con modo normal y modo entrenamiento | 28-11-2026 |
| Primero 2.º ciclo; después se sube a 3.er ciclo y se baja a 1.º | 28-11-2026 |
| Se juega sobre todo **desde el ordenador**, como aplicación web, en **sesiones sueltas** (ni todo el día ni todos los días) | 28-11-2026 |
| No basarse en el juego antiguo de multiplicar | 28-11-2026 |
| Las ilustraciones las genera ChatGPT a partir de encargos que salen del repo | 28-11-2026 |
| Nombre: **Matemópolis: el cole y su barrio**. Repo propio: `pablojm89/Matem-polis`, público | 29-11-2026 |
| Un solo recurso para construir: los **ladrillos** | 29-11-2026 |
| La frutería es la primera tienda de la calle 2 (necesita la balanza) | 29-11-2026 |
| Entra **Tachón**, el tramposo de los números, pequeño, y se enseña antes a tres o cuatro alumnos | 29-11-2026 |
| El dire es Pablo, con su avatar | 29-11-2026 |
| En el centro se calcula de forma **tradicional**: es el estilo del ejemplo resuelto | 29-11-2026 |
| **Nota automática** (ver apartado 5) | 29-11-2026 |
| El maestro puede **recomendar un taller a un alumno concreto**: un cartel en su puerta, sin fecha | 29-11-2026 |
| **Un título por calle terminada**, que no cambia lo que se gana | 29-11-2026 |
| **Reto con tiempo**, voluntario y privado, sobre lo que ya se sabe | 29-11-2026 |
| En casa es otra partida, que no cuenta | 29-11-2026 |
| «Cuarto y mitad» son tres cuartos de kilo (750 g) | 29-11-2026 |
| Cada año da un curso distinto: la primera calle tiene que servir para 3.º y para 4.º | 29-11-2026 |
| Una sesión de ordenadores por semana y asignatura; un ordenador por alumno o por parejas, según el día; se entra con un usuario por niño | 29-11-2026 |

### De diseño (propuestas por Claude; Pablo puede cambiarlas)

- **Nunca hay una pregunta delante de una puerta.** Comprar, construir y decorar no piden resolver nada; las cuentas las empieza siempre el niño.
- **Fallar nunca quita nada.** El error se ve en el mundo (las bandejas con sus filas) y se convierte en un problema más pequeño; lo corregido cobra la mitad y no da chispas.
- **Un minuto echando una mano adelanta la obra al menos el doble que un minuto mirando.** Va escrito como prueba automática.
- **Dos relojes.** La campana cuenta los minutos reales de la jornada; el reloj de las obras solo corre dentro de la jornada. Entre sesiones no pasa nada: ni rachas, ni cosas que caducan.
- **Economía que se puede leer:** todos los precios son números redondos por debajo de 9 999, casi lineales. Los euros y céntimos solo aparecen dentro de las cuentas de las tiendas.
- **Quien va despacio** tiene turnos de tres clientes que valen lo mismo que los de cinco.
- **Las llaves son de la clase** (llegan por semanas); las estrellas, de cada uno (salen del trabajo).
- **Sin clasificaciones.** Lo común es un cartel de papel en la pared.
- **Funciona sin maestro, sin proyector, sin códigos y sin nube.** La nube queda apagada: exige a la dirección, a la persona delegada de protección de datos y avisar a las familias.
- **El juego nunca pide un nombre real:** alias de una lista cerrada y ningún campo de texto libre.
- **Solares fijos y una sola cámara;** lo exacto (monedas, relojes, bandejas, gráficos) se dibuja por código.

## 3. Las entregas

| Entrega | Qué tiene | Estado |
|---|---|---|
| **Especificación de la primera calle** | Economía simulada, mapa de las 95 destrezas del ciclo, actividades, motor de dominio, guion, maestro, pantallas, técnica, arte | Escrita. En revisión cruzada |
| **0. Prototipo de cajas grises** | Tres lugares sin dibujos, cinco destrezas, campana y timbre, variante sin cuentas; mide solo y descarga un archivo anónimo por puesto | **En construcción** |
| **Piloto** | Una sesión de sala con diez alumnos | Depende de Pablo |
| **1a. La calle jugable** | Cinco lugares, tablón, talleres, 24 destrezas por curso, motor de dominio, parejas, Tachón, resguardo en papel. 47 ilustraciones | Después del piloto |
| **1b. La parte del maestro** | Informe por alumno, nota por criterio, página de pizarra, días de revisión | Cuando la 1a lleve dos semanas en clase |
| **Calles 2 a 6** | Una cada vez: primero sus cuentas, después sus dibujos; cuatro semanas en clase antes de encargar la siguiente | — |
| **1.er y 3.er ciclo** | El mismo barrio con otras cuentas | — |

No se dan fechas: el ritmo lo marcan las pruebas con alumnado y los lotes de arte, no el código.

### Qué decide el piloto

El prototipo contesta siete preguntas antes de encargar un solo dibujo. Cada una tiene su umbral escrito de antemano en `diseno/09-entrega-0-prototipo.md`:

1. Cuántos segundos tarda de verdad un niño por cuenta y cuántas hace en una jornada.
2. Si la misma obra se inaugura antes echando una mano que mirando.
3. Cuántos atienden un segundo turno sin que nadie se lo diga (si son menos de 6 de 10, se rehace el bucle).
4. Qué eligen tras el timbre cuando nada paga (si menos de un tercio elige matemáticas, se cambia la forma de pagar).
5. Cuánto tarda en leer un enunciado el cuarto más lento.
6. Cuántas decisiones con dos opciones toman, y si la gestión entretiene sola.
7. Clic frente a arrastre en el cajón de monedas.

## 4. Lo que tiene que hacer Pablo

| Cuándo | Qué | Dónde está |
|---|---|---|
| Ya | **Comprobar los ordenadores:** dos visitas de cinco minutos con una semana entre ellas, entrando con un usuario de alumno, y probar ese mismo usuario en otro ordenador | `prueba-ordenadores/` (necesita que el repo tenga Pages activo) |
| Ya | **Lanzar el lote 0 de arte** en ChatGPT (16 imágenes de prueba: tres estilos, dos tonos, Tachón) | `arte/lote-0/ENCARGO.md` |
| Cuando lleguen las imágenes | Elegir estilo y tono, viéndolas con tres o cuatro alumnos | `arte/lote-0/REVISION.md` |
| Con el prototipo | Una sesión de sala con diez alumnos | `diseno/09-entrega-0-prototipo.md`, apartado 9 |
| Cuando pueda | Repasar los errores típicos de las 24 destrezas (media hora) y la tabla de criterios | `diseno/03-…` y `diseno/06-…` |

## 5. La nota automática

Pablo quiere nota. La nota **no puede salir del porcentaje de aciertos**: el motor ajusta la dificultad para que cada niño acierte unas 85 de cada 100, así que todos rondarían el mismo número. Sale de dos cosas:

- **Lo que cada niño ha llegado a dominar** en el escalón que marca el currículo de su curso (las medallas de las destrezas principales del trimestre).
- **Los días de revisión:** unos doce ejercicios de dificultad fija, iguales para todos, sin ayudas y sin premio, que el maestro activa cuando quiere un resultado comparable.

Va por criterio y por trimestre, en la escala de Séneca, y el maestro la corrige antes de copiarla. Donde no hay datos bastantes, no hay nota. Lo hecho en casa no cuenta, y lo trabajado a nivel de 1.er ciclo no sube la nota de 2.º ciclo. El detalle está en `diseno/06-maestro-y-aula.md`.

**Aviso:** con una jornada semanal, en la primera evaluación casi todos los criterios dirán «sin datos bastantes». Los días de revisión son lo que cubre ese hueco.

## 6. Lo que la especificación ha encontrado

Al pasar el concepto a números han salido cosas que no encajaban. Las que más pesan:

- **Con una jornada por semana hay menos medallas de oro de las que decía el concepto.** La simulación da unas cuatro por trimestre al alumno medio y dos al lento (con 20 respuestas por jornada), no «entre cinco y diez». Con dos jornadas cortas salen el doble. Y casi todas son de lo ya dado: lo que se está explicando ese trimestre se queda en bronce o plata. Es un modelo de alumno inventado; sirve para comparar reglas, no para predecir una clase.
- **Las 24 destrezas de la primera calle no caben en un trimestre** con una jornada semanal: la mitad acaba con «datos insuficientes». Hay que elegir entre 24 poco trabajadas o unas doce bien trabajadas.
- **El «código del barrio» mide 48 caracteres, no 16 a 20.** Teclearlo cada semana no es viable. Si los ordenadores no conservan la partida, hace falta carpeta de red, Moodle Centros o el perfil del usuario en la red.
- **Quien va despacio gana el 70-76 % de los ladrillos del alumno medio,** no lo mismo; en edificios llega al 88-91 %, que cumple la cota por poco.
- **Cinco cotas de la economía no se cumplen** y quedan como pruebas pendientes: no hay tres compras con dos opciones en cada una de las 12 jornadas (harían falta 36 obras y la calle tiene 20); al alumno más rápido se le acaba la calle en la jornada 10 u 11; a dos minutos por cuenta, echar una mano adelanta 1,9 veces y no 2; y con dos o tres jornadas por semana hay días sin nada nuevo que comprar.
- **La mitad de los botones «Lo calculo yo» no cambian nada en el barrio,** solo dan chispas. El piloto dirá si se quedan.
- **Una sola jornada desde cero no deja medir** ni el Huerto ni las decisiones. Por eso el piloto se parte en dos: «el primer día» y «tres semanas después», con un barrio ya preparado.

Cada documento de `diseno/` tiene al final su lista completa de «lo que no encaja y la salida que se ha tomado».

## 7. Preguntas abiertas para Pablo

Las que cambian el juego, por orden. Hay más, menores, al final de cada documento de `diseno/`.

1. **¿Una jornada por semana o dos cortas?** Es lo que más cambia lo que da el juego.
2. **¿24 destrezas por trimestre o unas doce bien trabajadas?**
3. **En los días de parejas, ¿de quién es el barrio?** Si es de la pareja y las parejas cambian, cada niño acaba con dos o tres barrios.
4. **¿Qué número de tu escala va con cada grado?** Por defecto: «todavía no» 3, «con apoyo» 5, «lo hace» 7, «lo hace con soltura» 9.
5. **¿Te vale partir la sesión del piloto en dos partes** («el primer día» y «tres semanas después»)?
6. **¿Quién genera las imágenes:** un ChatGPT con acceso al repo, como en La Lupa, o tú a mano desde la aplicación?
7. **¿El dire se parece a tu director Robles de La Lupa?**
8. **¿Qué es para ti saberse una tabla?** Está puesto «la mitad de las respuestas en 6 segundos o menos, con teclado».
9. **¿Hay en el centro algún ordenador de 1024 × 600?** ¿Puede el acceso directo abrir el juego a pantalla completa?
10. **¿Aparece alguna vecina o alumna con hiyab?** La guía de estilo dice «nada de símbolos religiosos» y por defecto no aparece.

## 8. Riesgos que se vigilan

| Riesgo | Cómo se vigila |
|---|---|
| La partida no se conserva en los ordenadores, o el niño cambia de puesto | La comprobación de `prueba-ordenadores/`, con cuatro salidas escritas |
| Echar una mano no acelera de verdad | Prueba automática con alumnos robot; en el piloto, minuto de inauguración con ayuda y sin ella |
| Sigue siendo un peaje, mejor disimulado | La elección sin premio tras el timbre, con su umbral escrito antes |
| La gestión no divierte por sí sola | La variante sin cuentas del prototipo |
| Otro juego de cálculo con decorado | Un juego propio por lugar; una estrella que solo se gana en el tablón |
| Poca dosis con una sesión semanal | Simulación del aprendizaje; estado «datos insuficientes»; rutinas de pizarra |
| El tamaño nos come | Entregas con tope; se mide lo que cuesta cada una de las cinco primeras destrezas |
| «Épico» es una idea de adulto | Enseñar estilos, tonos y a Tachón a tres o cuatro alumnos |

## 9. Dónde está cada cosa

| Qué | Dónde |
|---|---|
| El concepto (fuente de verdad) | `diseno/00-concepto.md` |
| Economía y reloj, con su simulación | `diseno/01-…`, `datos/economia.json`, `sim/economia.js` |
| Mapa de destrezas del ciclo | `diseno/02-…`, `datos/mapa-destrezas.json` |
| Actividades de la primera calle y problemas del tablón | `diseno/03-…`, `datos/problemas-tablon.json` |
| Motor de dominio y Entrenamiento | `diseno/04-…`, `dominio/motor.js` |
| Mundo, personajes y guion | `diseno/05-…`, `datos/textos-calle-1.json` |
| Maestro, evaluación e imprimibles | `diseno/06-…`, `imprimibles/` |
| Pantallas y maquetas | `diseno/07-…`, `diseno/maquetas/` |
| Técnica y guardado | `diseno/08-…` |
| Plan del prototipo y de la sesión con alumnos | `diseno/09-…` |
| Zona de encargos de arte para ChatGPT | `arte/`, `datos/arte.json` |
| Las cuatro propuestas de partida, el jurado y las críticas | `diseno/propuestas/` |
| La investigación | `docs/investigacion/` (empezar por la síntesis) |
