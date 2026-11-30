# El cuaderno común: plan

El cuaderno es el sistema común de **usuarios, contraseñas y notas** de todos los juegos de Pablo. Qué es y dónde está cada cosa: [`README.md`](README.md). Diseño completo: [`docs/cuaderno-comun/05-diseno.md`](../../docs/cuaderno-comun/05-diseno.md). Contexto de lo hablado: [`BITACORA.md`](BITACORA.md).

## 1. Cómo está (29/11/2026)

- **Construido y probado sin Google:** el programa de la hoja, la biblioteca de los juegos, la pantalla de entrada del alumno, la página del maestro y la guía de montaje. `node --test` en esta carpeta: 518 pruebas, 517 pasan y 1 se salta sola.
- **Atacado dos veces** por tres probadores (uno que intenta hacer trampas, una clase entera de 25 a la vez y uno que sigue la guía como si fuera el maestro). Primera ronda: 32 problemas, 1 bloqueante. Segunda: 34, ninguno bloqueante. Arreglados salvo los de la tabla 3.
- **Nada se ha ejecutado en Google de verdad.** Es lo siguiente, y solo puede hacerlo Pablo (15 minutos, parte A de la guía).
- **Ningún juego está conectado todavía.** El orden previsto: Matemópolis, La Lupa, Multiplicópolis, Educación Física y Verbópolis (diseño, apartado 6).

## 2. Lo decidido

- Un libro de Hojas de cálculo de Google por curso, con un programa dentro que hace de puerta. Sin servidores propios ni servicios de pago.
- Cada alumno, un usuario inventado (`lince-27`) y una contraseña generada (`cometa47`), los mismos en todos los juegos y nuevos cada curso. Se reparten en tarjetas.
- **En el libro no hay nombres ni número de lista.** Quién es cada usuario lo dice la hoja del maestro, en papel.
- La contraseña no se guarda legible en ningún sitio: en el libro queda su huella.
- El maestro no tiene «clave de maestro»: lo suyo se hace dentro del libro, con su cuenta de Google, y solo desde un ordenador.
- Los juegos guardan primero en el dispositivo y suben cuando pueden; sin internet se juega «sin cuaderno».
- Notion queda como visor opcional y fuera de la primera entrega. La pestaña «Para Séneca» existe, pero su forma definitiva espera a la pregunta 6.
- **Decisiones de Pablo del 30/11/2026** (mandan sobre lo de arriba donde choquen):
  - **Iniciales en el libro, solo para el maestro:** columna «iniciales» en «Alumnos», que escribe él desde la página del maestro; salen junto al usuario en la página, en «Resumen» y en «Para Séneca». Los juegos y la puerta nunca las reciben. La hoja de papel sigue como copia.
  - **Notion con iniciales:** una sesión de Claude pasa las notas del libro a su Notion privado cuando él lo pida (`guias-de-sesion/PASAR-NOTAS-A-NOTION.md`). «Desde inspección nos lo permiten con cuidado.»
  - **El libro va en su cuenta personal de Google**, no en la `@g.educaand.es`: «La cuenta de g.educaand da muchos problemas, por eso al final todos los maestros usamos la nuestra personal. Solo que con cuidado.» No se vuelve a plantear.
  - Para montarlo, una sesión en su ordenador sigue `guias-de-sesion/MONTAR-EL-CUADERNO.md`.
  - **Las clases las crea siempre una sesión a partir de una foto de la lista** («este paso lo va a hacer siempre una sesión, no yo»): `guias-de-sesion/CREAR-CLASES-DESDE-UNA-FOTO.md`. El libro guarda también el **número de lista** (columna `lista`), y «Para Séneca» sale en ese orden. Para que la sesión trabaje en una pestaña de Chrome, la página del maestro tiene además su propia dirección (segunda implementación, «solo yo»), que se guarda como marcador y nunca en el repo; solo responde al dueño del libro. Decisiones 53 y 54 del 05. Pide un permiso más a Google: «ver tu dirección de correo electrónico».

## 3. Lo que no está arreglado, y por qué

| Qué | De quién depende |
|---|---|
| La dirección de la puerta antigua y el código de maestro siguen escritos en el código público de Multiplicópolis y de Verbópolis. Ese código de maestro hay que darlo por conocido | Pablo: mirar esas dos hojas, archivar las dos implementaciones en Google y después se quitan las líneas |
| Esta carpeta está solo en la rama de trabajo; hasta que pase a `main`, la página de comprobación no está publicada | Pablo: decir que sí |
| Cuánto tarda un guardado en Google de verdad. Al timbre, con 25 saliendo a la vez, el último queda confirmado entre 26 segundos y 3 minutos según esa cifra | Se mide en el paso 10 de la guía; si pasa de 2 segundos, hay un plan B sin construir |
| El número de lista en «Para Séneca» y qué formato espera la herramienta de Séneca | Preguntas 6 y 15 |
| Quien copie el resguardo de un alumno puede subir notas falsas a su nombre durante 35 días | Pregunta 11 |
| Firefox, Safari, tabletas e iPad: sin probar. Todo lo de navegador se ha probado en Chromium | Se prueba con los dispositivos del centro |

## 4. Lo que tiene que hacer Pablo

1. **La prueba de quince minutos** con su cuenta personal de Google (guía, parte A), de la mano de una sesión que sigue `guias-de-sesion/MONTAR-EL-CUADERNO.md`. Decide si el camino vale.
2. **Mirar las hojas antiguas** de Multiplicópolis y Verbópolis: ¿hay alumnado real? Después, archivar esas dos implementaciones.
3. **Los papeles:** permiso de la dirección y nota a las familias (`docs/cuaderno-comun/04-proteccion-de-datos.md`, textos 6.1-6.3, ya al día con su cuenta personal y Notion: revisarlos antes de mandarlos).
4. **Contestar las preguntas** del diseño (apartado 12.2). Todas tienen una respuesta por defecto; las que más cambian el resultado son la 3 (dónde guarda su copia de las contraseñas), la 6 (Séneca), la 8 (qué dispositivos hay), la 11 (el resguardo) y la 15 (número de lista).

## 5. Lo siguiente, por orden

1. Pasar la carpeta a `main` cuando Pablo lo diga.
2. Según salga la prueba de quince minutos: medir tiempos y, si hace falta, construir el plan B de capacidad.
3. Conectar Matemópolis (sustituye el alias, el carné y la ficha de visita del diseño del juego) y añadir las parejas, que hoy el programa rechaza.
4. Conectar los demás juegos y cerrar las puertas antiguas.
5. El libro «Mi vista» (nombres y número de lista, solo del maestro) y la pestaña «Tareas» (misiones y exámenes).
