# Prueba de los ordenadores del centro

**Resumen.** Esta página dice si los ordenadores del centro conservan, de una semana a otra, lo que el juego guardaría en ellos. Son dos visitas de cinco minutos a tres ordenadores, con una semana entre ellas. De lo que salga depende cómo se guarda la partida de Matemópolis (concepto, apartados 11.1 y 12.4), así que es lo primero que hay que hacer. La página no pide ningún dato personal y no envía nada. Se ha comprobado con un navegador manejado por programa; en los ordenadores del centro todavía no la ha abierto nadie.

## Qué hacer, en diez líneas

1. **Antes de ir.** Elige tres ordenadores de los que usan los alumnos (si hay aula y sala, al menos uno de cada sitio) y dale a cada uno un número del 1 al 40.
2. **Entra como un alumno.** Dijiste que hay un usuario por niño: usa un usuario de alumno distinto en cada ordenador, no el tuyo, y el navegador que usarían ellos.
3. **Primera visita.** Abre la página, marca el número, pulsa «Guardar la prueba» y espera a ver «Hecho. Vuelve dentro de una semana a este mismo ordenador».
4. **Antes de irte,** mira que el archivo `matemopolis-prueba-ordenador-07.txt` (con su número) está en Descargas. Apunta número, sitio (aula o sala), usuario y navegador. Apaga como siempre.
5. **Segunda visita, una semana después** (si es un iPad, ocho días o más). Mismo ordenador, mismo usuario, mismo navegador. La página dice sola qué queda y desde cuándo.
6. **Si vuelve a salir la pantalla de la primera visita,** es que se ha borrado: marca el número y pulsa «Ya la hice: ver el resultado».
7. **Comprueba el archivo** con «Elegir el archivo…» (o «No lo encuentro») y contesta «¿Estás en el ordenador n.º …?».
8. **Haz una foto del resultado con el móvil** en cada ordenador, o pulsa «Copiar el resultado». Después, «Borrar la prueba» y borra el archivo de Descargas.
9. **Dos cosas más:** abre la página con uno de esos usuarios en un cuarto ordenador (si sale lo guardado, viaja con el usuario) y, en tu ordenador, mira la línea «Cámara».
10. **Las siete preguntas** están debajo del resultado, para marcar en pantalla o imprimir. Ya contestaste la 2 («depende del día») y la 4 («uno por niño»); faltan la 3, la 5, la 6 y la 7.

## Cómo se lee (si los ordenadores no coinciden, manda el peor)

| Lo que sale | Qué significa | Qué hace el juego |
|---|---|---|
| **✔ Se ha conservado** en los tres, y cada niño puede sentarse siempre en el mismo | Puesto fijo | El guardado va como dice el concepto: el carné de papel fija el puesto de cada niño |
| **✔ Se ha conservado**, pero los niños cambian de ordenador o usan aula y sala | Se conserva, pero rotan | La partida tiene que viajar: carpeta de red o Moodle Centros, código QR, o un código que el niño copia en su carné. Si en el cuarto ordenador aparece lo guardado, viaja sola con el usuario y esta fila pasa a ser la de arriba (supuesto: habría que verlo en más ordenadores) |
| **✖ No se ha conservado** o **solo en parte** en alguno | No se conserva | La partida tiene que viajar en cada sesión. Si además no hay carpeta de red ni Moodle Centros, hay que hablarlo antes de seguir, porque sale otro juego |

**Para no esperar la semana si no hace falta.** El primer día, después de «Hecho», apaga el ordenador, enciéndelo y abre la página otra vez. Si ya dice que no hay nada guardado, ese ordenador borra al apagar: es el tercer resultado y no hay que volver. Si dice «De momento se conserva», la semana de espera sigue haciendo falta.

**Si al abrirla en el segundo ordenador ya sale lo del primero,** la memoria viaja con el usuario. Es buena noticia: no borres nada, contesta «No, estoy en otro» y haz la prueba de ese ordenador con otro usuario de alumno.

## Letra pequeña (para quien programe)

**La dirección.** Con el repositorio como está hoy sería `https://pablojm89.github.io/multiplicopolis/apps/matemopolis/prueba-ordenadores/` (supuesto: no se ha abierto, porque la página todavía no está publicada). Conviene mandársela a Pablo como enlace o dejarla en un acceso directo: nadie debería teclearla.

**Qué guarda y dónde.** Una fecha, el número de ordenador y una marca de seis letras al azar, por tres caminos: lo que la pantalla llama «memoria principal» (`localStorage`, clave `matemopolis-prueba-ordenadores`), «memoria grande» (IndexedDB, base del mismo nombre) y una «galleta» de 400 días limitada a la carpeta de la página. Además pide el «guardado duradero» (`navigator.storage.persist()`) y descarga un archivo de texto de menos de 300 caracteres con los mismos datos. El veredicto lo deciden las dos memorias, que son las que usaría el juego; la galleta es solo una referencia. Las respuestas a las siete preguntas se guardan aparte (`matemopolis-prueba-ordenadores-preguntas`) y se borran con la prueba.

**Sobre «no envía nada».** La página no hace ninguna petición (comprobado: en las dos visitas el navegador solo pide la propia página). La galleta es la excepción propia de cualquier galleta: el navegador se la enseña al servidor que sirve la página cada vez que se vuelve a abrir. Lleva solo la fecha, el número y la marca. El documento de privacidad pide que el juego no use galletas; esta página la usa solo como referencia, porque el encargo lo pide, y el juego no la usará.

**Por qué ocho días en un iPad.** Safari borra lo que guarda una página si pasan 7 días de uso del navegador sin abrirla (comprobado en el documento de arquitectura técnica, con fuente de WebKit). Volver justo a los 7 días deja la prueba en el límite. En los ordenadores con Windows, Linux o ChromeOS no se conoce un borrado por días; lo que borra allí es la configuración del centro (equipos congelados, usuarios de invitado, borrar al cerrar), que es lo que la prueba quiere ver.

**El código de resumen.** Ejemplo: `07-SSSX-D07-C131L-NSSS-U`.

| Trozo | Qué dice |
|---|---|
| `07` | Número de ordenador guardado (`00` si no se sabe) |
| `SSSX` | Memoria principal, memoria grande, galleta y archivo: `S` sí, `N` no, `X` sin comprobar |
| `D07` | Días de calendario desde que se guardó |
| `C131L` | Navegador (`C` Chrome o Chromium, `F` Firefox, `E` Edge, `S` Safari, `P` Opera, `O` otro), su versión y el sistema (`W` Windows, `L` Linux, `H` Chromebook, `M` Mac, `A` Android, `I` iPad o iPhone, `O` otro) |
| `NSSS` | Guardado duradero, cámara, conexión y «es el mismo ordenador»: `S`, `N` o `X` |
| `U` | Letra de control: si al dictarlo se cambia una letra, deja de cuadrar |

Para leer un código sin hacerlo a ojo: abrir la página y, en la consola del navegador, escribir `pruebaOrdenadores.leerCodigo('07-SSSX-D07-C131L-NSSS-U')`. Devuelve los datos sueltos, o nada si el código está mal copiado.

**Cómo se comprueba la página.** `node apps/matemopolis/prueba-ordenadores/comprobar.js` sirve la página en el puerto 4321 (con `.claude/serve.js`, si no hay ya un servidor), hace la primera visita, cierra el navegador, vuelve con el mismo perfil (el mismo día y una semana después, adelantando el reloj) y con un perfil nuevo, imprime la hoja, borra la prueba y repite en un móvil. Deja las capturas en `capturas/`. Necesita Playwright, que no forma parte del repositorio.

**Por qué el código de la página no está en módulos.** Va dentro de la propia página y escrito a la antigua (sin módulos, sin funciones flecha) para que funcione en el navegador más viejo que pueda tener un ordenador del centro. Es una página de usar y tirar; no es código del juego.

**Lo que esa comprobación no dice.** Solo se ha ejecutado en Chromium sobre Linux. No se ha probado en Firefox, en Windows, en el sistema de los portátiles de la Junta ni en un iPad (supuesto: el código está escrito para Chrome 109, Firefox 115 y Safari 15, que es el suelo que fija la investigación técnica, pero no se ha visto funcionar allí). La línea «Cámara» depende de que el navegador enseñe la lista de aparatos sin pedir permiso; en Chromium lo hace (comprobado) y en Firefox está sin probar. La línea «Conexión» repite lo que dice el navegador, que solo sabe si hay red, no si hay internet.
