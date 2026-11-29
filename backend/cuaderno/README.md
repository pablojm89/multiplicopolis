# El cuaderno

**Resumen (conclusión).** El cuaderno es el sistema común de usuarios, contraseñas y notas de todos los juegos: un libro de Hojas de cálculo de Google por curso, con un programa dentro que hace de portero, una biblioteca que llevan todos los juegos y una página para el maestro que se abre dentro del propio libro. En esta carpeta está todo el código y se prueba entero sin Google, con `node --test`. **Nada se ha ejecutado todavía en Google de verdad:** para montarlo se sigue [`GUIA-DE-MONTAJE.md`](GUIA-DE-MONTAJE.md), que empieza por una prueba de quince minutos que decide si el camino vale. Con alumnado real, solo con la cuenta del centro, el permiso de la dirección y la nota a las familias.

Fecha: 29/11/2026, revisado ese mismo día tras una primera ronda de pruebas hecha por tres probadores (lo que cambió está en el apartado 7). El diseño que se sigue es [`docs/cuaderno-comun/05-diseno.md`](../../docs/cuaderno-comun/05-diseno.md). Todos los usuarios, contraseñas y direcciones que aparecen en el código, en las pruebas y en las capturas son inventados.

---

## 1. Qué es, en un minuto

```
   EN CADA DISPOSITIVO                         EN GOOGLE (la cuenta del maestro)
 ┌───────────────────────────┐          ┌──────────────────────────────────────────┐
 │ un juego                  │  envío   │ LIBRO «Cuaderno 2026-27» (sin nombres)   │
 │   └ biblioteca cuaderno.js│─────────▶│   programa cuaderno.gs = la puerta       │
 │      entrar, guardar,     │◀─────────│   pestañas: Clases, Alumnos, Notas…      │
 │      «Guardado ✔»         │«recibido»│                                          │
 └───────────────────────────┘          │   menú «Cuaderno» y página del maestro   │◀── el maestro, con su
                                        └──────────────────────────────────────────┘    cuenta de Google
```

- **Cada alumno** tiene un usuario inventado (`lince-27`) y una contraseña generada (`cometa47`), los mismos en todos los juegos. La contraseña la comprueba Google; en el libro solo queda su huella.
- **Los juegos** no hablan con Google directamente: usan la biblioteca, que guarda primero en el dispositivo y sube cuando puede.
- **El maestro** no entra por la puerta de los alumnos. Lo suyo se hace dentro del libro, identificado con su cuenta de Google: el menú «Cuaderno» y la **página del maestro**. No existe ninguna «clave de maestro» que alguien pueda robar.
- **Los nombres** no están en el libro. Quién es cada usuario lo dice la llave del maestro: la hoja de papel que imprime con las tarjetas.

## 2. Dónde está cada cosa

| Carpeta o archivo | Qué es | Para quién |
|---|---|---|
| [`GUIA-DE-MONTAJE.md`](GUIA-DE-MONTAJE.md) | Qué hacer en Google, paso a paso y en minutos, y qué hacer si algo sale distinto | El maestro |
| [`SERVIDOR.md`](SERVIDOR.md) | Qué hay construido en el servidor, los detalles del protocolo que quedaron fijados y qué está comprobado | Quien toque el código |
| `apps-script/listo-para-pegar/cuaderno.gs` | **El programa que se pega en la hoja.** Se genera solo; no se edita a mano | El maestro, al montar |
| `maestro/listo-para-pegar/maestro.gs` | **La página del maestro para pegar** como segundo archivo. Se genera sola | El maestro, al montar |
| `maestro/comprobar-puerta.html` | Página de comprobación: dice si un dispositivo puede hablar con la puerta y si una tarjeta vale | El maestro |
| `maestro/` | La página del maestro: `index.html`, `maestro.css` y tres módulos (`maestro.js` pinta, `vista.js` hace las cuentas, `conexion.js` habla con el libro), más `enganche.js`, que es el trozo de Apps Script que la une a la hoja | Quien toque el código |
| `maestro/capturas/` | Capturas de la página, hechas por las pruebas con datos inventados | Para verla sin montarla |
| `nucleo/` | Toda la lógica del servidor, sin nada de Google | Quien toque el código |
| `apps-script/adaptador.js` | La capa fina de Google: la puerta, las hojas y el menú «Cuaderno» | Quien toque el código |
| `cliente/` | La biblioteca que llevan los juegos (`cuaderno.js`) | Quien conecte un juego |
| `servidor-de-pruebas.js` | Un servidor que habla como la puerta, sin Google, para probar juegos y páginas | Quien toque el código |
| `pruebas/` y `maestro/pruebas/` | Las pruebas automáticas, unas hojas de Google de mentira y un almacén en memoria. `maestro/pruebas/receta.test.js` juega el ejemplo del documento `06` contra la biblioteca de hoy | `node --test` |
| `herramientas/` y `maestro/herramientas/` | Generan los dos archivos para pegar | Quien toque el código |

Para conectar un juego al cuaderno: [`docs/cuaderno-comun/06-como-conectar-un-juego.md`](../../docs/cuaderno-comun/06-como-conectar-un-juego.md).

## 3. Cómo se prueba en local

No hay nada que instalar: hace falta Node 22 y nada más. Todo se hace desde esta carpeta (`backend/cuaderno/`).

| Para… | Orden |
|---|---|
| Pasar todas las pruebas | `node --test` |
| Pasar solo las de la página del maestro | `node --test maestro/pruebas/*.test.js` |
| Volver a hacer las capturas | `CAPTURAS=1 node --test maestro/pruebas/pagina.test.js maestro/pruebas/comprobar-puerta.test.js` |
| Regenerar el programa para pegar | `node herramientas/empaquetar.js` |
| Regenerar la página del maestro para pegar | `node maestro/herramientas/empaquetar-pagina.js` |

Las pruebas de la página se hacen en un navegador de verdad con Playwright. Playwright no es una dependencia del repositorio: se usa si está instalado en el ordenador y, si no, esas pruebas se saltan y lo dicen.

**Ver la página del maestro funcionando, sin Google** (comprobado hoy, tal cual):

1. En una terminal, desde `backend/cuaderno/`: `node servidor-de-pruebas.js --clase PRUEBA:5:5 --semilla 7`. Escribe la dirección de su puerta y las tarjetas de una clase inventada.
2. En otra terminal, desde la raíz del repositorio: `node .claude/serve.js`.
3. Abre en el navegador `http://localhost:4321/backend/cuaderno/maestro/index.html?pruebas=http://127.0.0.1:8787`.
4. Para el ensayo completo: «Clases y tarjetas» → «Enlaces de esta clase», deja la puerta que viene puesta, escribe como juego `http://localhost:4321/backend/cuaderno/ejemplo/` y pulsa «Sacar los dos enlaces». Abre el **enlace del aula** en otra pestaña, conecta, entra con una tarjeta de las que escribió el servidor al arrancar y juega una ronda. (Comprobado hoy con una prueba automática de punta a punta; antes este paso daba un error.)

**En el servidor de pruebas no se cargan nunca datos reales.** Si usas `--archivo`, llama al archivo `algo.datos.json`: guarda también los secretos del libro de prueba, y con ese nombre el repositorio no lo sube.

Arriba sale una franja amarilla: «Estás en el servidor de pruebas». Lo que sigue a `?pruebas=` solo puede ser una dirección de este mismo ordenador; con cualquier otra, la página no se conecta. Sin esa coletilla, y fuera del libro de Google, la página solo explica cómo se entra.

**Ver la página de comprobación:** con los dos servidores de antes encendidos, abre `http://localhost:4321/backend/cuaderno/maestro/comprobar-puerta.html`, pega `http://127.0.0.1:8787/exec` y pulsa «Probar». Tiene que decir «Respuesta leída».

## 4. La página del maestro

Hace cinco cosas, todas sin escribir nunca el nombre de un alumno:

| Qué | Cómo |
|---|---|
| **Dar de alta una clase** | Grupo, curso y número de alumnos. Crea los usuarios y las contraseñas y enseña, una sola vez, las tarjetas para imprimir y recortar (diez por hoja) y la hoja del maestro, con una columna en blanco para escribir a mano el número de lista o el nombre. Si ya hay una clase con ese grupo, o el grupo no casa con el curso, lo pregunta antes |
| **Tarjetas nuevas y alumnos añadidos** | «Tarjetas nuevas para toda la clase» da contraseñas nuevas: los usuarios no cambian y las tarjetas salen **sin número**, por orden de usuario. «Añadir alumnos» también da tarjetas sin número. Solo las de una clase recién creada van numeradas |
| **Quitar una clase** | La que nadie ha usado se borra entera; la que ya tiene partidas o notas se archiva y se puede volver a abrir |
| **Contraseña nueva** | Tocar el usuario, «Dar una contraseña nueva», «Sí». La antigua deja de valer al momento |
| **Desbloquear** | A un usuario o a toda la clase. La ficha dice hasta qué hora está bloqueado |
| **Ver quién ha jugado** | Por clase: hoy, en los últimos siete días, en el aula o en casa, **a qué hora llegó hoy lo último de cada uno** (para el final de la clase) y los avisos del programa |
| **Cerrar el curso** | Cierra la puerta y enseña los siete pasos para borrar el libro, que se hacen a mano. También deja corregir la fecha de fin de curso |

Se abre **dentro del libro** (menú «Maestro → Abrir la página del maestro»), y por eso no tiene usuario ni contraseña: quien abre el libro ya ha entrado con su cuenta de Google. Solo funciona en un ordenador. Cómo se instala está en la guía de montaje, apartado 2.

Las capturas están en [`maestro/capturas/`](maestro/capturas/): `02` son las tarjetas recién creadas, `03` y `04` lo que sale por la impresora, `06` la contraseña nueva y `07` quién ha jugado.

## 5. Reglas de la casa

- Español en el código, en los comentarios y en lo que se ve.
- Sin `npm` ni dependencias: módulos de JavaScript tal cual.
- **Ningún dato real en el repositorio:** ni nombres, ni notas, ni la dirección de la puerta, ni códigos de clase, ni contraseñas.
- **Capturas, ayuda y pruebas, siempre con el libro «Cuaderno PRUEBA»** o con el servidor de pruebas. El libro real no se enseña en capturas, no se pega en ningún sitio y no se abre con asistentes que tengan conectado tu Drive.
- Los dos archivos de `listo-para-pegar` no se editan a mano. Si cambia el código y no se regeneran, una prueba falla.
- El protocolo es la versión 3 y dentro de ella solo se añade: nunca se cambia el nombre ni el significado de un campo.

## 6. Qué está comprobado y qué no

**Comprobado hoy** (ejecutado aquí): todas las pruebas pasan. Las de la página del maestro se hacen de dos maneras que tienen que portarse igual: contra el servidor de pruebas, y con la página en una sola pieza hablando con `cuaderno.gs` y `maestro.gs` ejecutados sobre las hojas de mentira, que es lo que se pegará en Google. He estropeado a propósito once piezas de la página, una cada vez (dejar salir la huella de una contraseña, guardar las tarjetas en el navegador, cerrar el curso sin confirmar…), y en los once casos alguna prueba ha fallado.

**Sin probar en real:** todo lo que depende de Google. Las hojas de mentira imitan lo que se sabe de Google, pero no son Google. La lista está al final de la guía de montaje y en `SERVIDOR.md`, apartado 5.

**Lo que no está construido todavía:** el libro «Mi vista» con sus fórmulas, la pestaña «Tareas», las parejas y la tabla «Para Séneca» (el diseño los deja para más adelante). Mientras tanto, la llave es la hoja del maestro en papel y las notas se leen, por usuario, en las pestañas «Notas» y «Resumen» del libro; qué es cada columna está en la guía de montaje, apartado 11.

## 7. Lo que cambió después de la primera ronda de pruebas

Tres probadores buscaron fallos el 29/11/2026: uno atacando la puerta, otro simulando una clase entera y otro haciendo de maestro que sigue la guía. Encontraron 32 problemas (uno que bloqueaba, catorce importantes y diecisiete menores). Cada uno se reprodujo antes de tocar nada.

**Arreglados, con una prueba que los habría cazado** (29 enteros y 2 a medias):

- *El que bloqueaba:* «Tarjetas nuevas para toda la clase» volvía a numerar las tarjetas y la hoja seguía diciendo «la tarjeta 1 es para el número 1 de lista». Ahora los usuarios no cambian, las tarjetas nuevas no llevan número y se reparten por usuario.
- *En el servidor:* los bloqueos por contraseñas falladas se apuntan también en la hoja; la nota ya calculada por un juego solo entra en las clases apuntadas y del trimestre de hoy; las evidencias repetidas se buscan por fecha; un título no puede empezar por `=`; la casilla «desbloquear» perdona una sola vez; el código de clase tiene ocho letras al azar; una baja a mano vale al momento; el resguardo y las fechas, treinta y cinco días. El detalle está en `SERVIDOR.md`, apartado 8.
- *En la biblioteca de los juegos:* no se borra nada por lo que diga el reloj del dispositivo; las destrezas se suman en vez de sustituirse; «Salir» insiste y, después, la pantalla dice «Guardando lo de Lince 27… no cierres todavía» y «Todo guardado ✔ Ya puedes cerrar»; el envío de cierre sale también después de «Salir»; cada pestaña lleva su marca de partida; la partida se copia en el dispositivo mientras se juega; pedir la lista y entrar reintentan solas; y un salto del reloj no expulsa al alumno.
- *En la página del maestro y la guía:* enlaces con la puerta del servidor de pruebas; fecha de fin de curso comprobada y corregible; clase repetida preguntada y «Quitar esta clase»; nombres con tilde («Búho 52»); animales sin repetir y lista por orden alfabético; hoja del maestro en una hoja y con índice por usuario; «Último guardado de hoy»; aviso si la página se abre con doble clic; y la guía corregida, con una página nueva sobre qué es cada pestaña y cada columna.

**A medias:**

- *Notas hacia Séneca.* Hecho: el ejemplo manda criterio y su nota llega al «Resumen», «Actualizar resumen» dice cuántas notas se quedan fuera por no tener criterio, y la guía explica cada columna. **No hecho:** la tabla «Para Séneca» y la llave dentro de «Mi vista». El diseño las deja a la espera de saber qué herramienta las leerá (pregunta 6): hoy hay que buscar cada usuario en la hoja de papel.
- *La guía pide abrir archivos que todavía no están publicados.* Hecho: la guía lo dice, trae la dirección entera y explica cómo copiar un archivo desde GitHub. **No hecho, y no se puede hacer desde aquí:** llevar esta carpeta a la rama principal del repositorio. Lo decide Pablo.

**No arreglado** (uno):

- *La dirección de la puerta antigua y el código de maestro escritos en `apps/multiplicopolis/app.js` y en Verbópolis.* No son de esta carpeta y el arreglo empieza en Google, con la cuenta de Pablo: mirar esas dos hojas, archivar las dos implementaciones y solo después quitar las dos líneas del código (diseño, apartado 6.1).
**Lo que queda del timbre, aunque esté arreglado lo principal:**

- *Quien cierra la tapa sin pulsar «Salir» justo después de un guardado.* El envío de cierre recibe «despacio» y lo último se queda en el dispositivo. No se pierde: sube en cuanto alguien abre allí un juego, durante cinco semanas. Pero si los ordenadores del centro borran lo guardado al apagarse, eso sí se pierde. Es la razón de enseñar a esperar a «Todo guardado ✔ Ya puedes cerrar».
- *Con la hoja lenta, parte de la clase sigue saliendo con algo por subir.* Medido con el guion del probador (25 alumnos y dos segundos por guardado): antes 21 de 25 se iban con pendientes y sin saberlo; ahora 11 de 25 agotan el medio minuto de «Salir», ven «Guardando lo de…» y terminan de subir en menos de cincuenta segundos. Cuánto tarda Google de verdad está sin medir.
