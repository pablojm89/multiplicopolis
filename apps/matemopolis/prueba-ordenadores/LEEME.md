# Prueba de los ordenadores del centro

**Resumen.** Esta página dice si los ordenadores del centro conservan, de una semana para otra, lo que el juego guardaría en ellos. Son dos visitas de cinco minutos a tres ordenadores, con una semana entre ellas. De lo que salga depende cómo se guarda la partida de Matemópolis (concepto, apartados 11.1 y 12.4), así que es lo primero que hay que hacer. La página no pide ningún dato personal y no envía nada. Está comprobada con un navegador manejado por programa; en los ordenadores del centro no la ha abierto nadie todavía.

## Qué hacer, en diez líneas

1. **Antes de ir.** Elige tres ordenadores de los que usan los alumnos (si hay aula y sala, al menos uno de cada sitio) y dale a cada uno un número del 1 al 40: el que ya tenga o un papel pegado.
2. **Entra como entra un alumno:** con un usuario de alumno, no con el tuyo, y con el navegador que usarían ellos. Abre la dirección del juego acabada en `/apps/matemopolis/prueba-ordenadores/`.
3. **Primera visita (un minuto por ordenador).** Marca el número del ordenador, pulsa «Guardar la prueba» y espera a leer «Hecho. Vuelve dentro de una semana a este mismo ordenador».
4. **Antes de levantarte,** mira que el archivo `matemopolis-prueba-ordenador-07.txt` (con el número que toque) está en la carpeta de descargas, y apaga el ordenador como se apaga siempre.
5. **Apunta en un papel,** por cada ordenador: su número, si está en el aula o en la sala, con qué usuario entraste y con qué navegador.
6. **Segunda visita, una semana después.** Mismo ordenador, mismo usuario, mismo navegador y misma dirección. La página dice sola qué se ha conservado y desde cuándo. Si vuelve a salir la pantalla de la primera visita, es que se ha borrado: pulsa «Ya la hice: ver el resultado».
7. **Comprueba el archivo.** Pulsa «Elegir el archivo…» y búscalo en la carpeta de descargas; si no está, pulsa «No lo encuentro». Contesta también a «¿Estás en el ordenador n.º …?».
8. **Haz una foto de la pantalla con el móvil** (o pulsa «Copiar el resultado») en cada ordenador, y marca una sola vez las siete preguntas que hay debajo. Con las tres fotos, o los tres códigos, y las preguntas ya está todo. Al acabar, pulsa «Borrar la prueba» y borra el archivo de descargas.
9. **Dos comprobaciones más en la segunda visita, si puedes.** Abre la página con ese mismo usuario de alumno en un cuarto ordenador: si aparece lo guardado, la memoria viaja con el usuario y eso cambia el resultado a mejor. Y ábrela en tu ordenador de maestro para mirar la línea «Cámara» (es la pregunta 7).
10. **Cómo se lee.** Si los tres ordenadores no coinciden, manda el peor.
    - **Se conserva y hay puesto fijo** («✔ Se ha conservado» en los tres, y cada niño se sienta siempre en el mismo): el guardado se hace como dice el concepto, con el carné de papel que fija el puesto. Si la línea 9 enseña que lo guardado viaja con el usuario, puede valer igual aunque cambien de sitio (supuesto: habría que repetirlo en más ordenadores).
    - **Se conserva, pero los niños rotan** («✔ Se ha conservado», pero cambian de ordenador o usan aula y sala): la partida tiene que viajar, por carpeta de red o Moodle Centros, por código QR o con un código que el niño copia en su carné.
    - **No se conserva** («✖ No se ha conservado» o «solo en parte» en alguno): la partida tiene que viajar en cada sesión. Si además no hay carpeta de red ni Moodle Centros, hay que hablarlo antes de seguir, porque sale otro juego.

**Para no esperar la semana si no hace falta.** El primer día, después de «Hecho», apaga el ordenador, enciéndelo y abre la página otra vez. Si ya dice que no hay nada guardado, ese ordenador borra al apagar: es el tercer resultado y no hay que volver. Si dice «De momento se conserva», la semana de espera sigue siendo necesaria.

## Letra pequeña (para quien programe)

**La dirección.** Con el repositorio como está hoy sería `https://pablojm89.github.io/multiplicopolis/apps/matemopolis/prueba-ordenadores/` (supuesto: no se ha abierto, porque la página todavía no está publicada). Conviene mandársela a Pablo como enlace o dejarla en un acceso directo: nadie debería teclearla.

**Qué guarda y dónde.** Una fecha, el número de ordenador y una marca de seis letras al azar, por tres caminos: lo que la pantalla llama «memoria principal» (`localStorage`, clave `matemopolis-prueba-ordenadores`), «memoria grande» (IndexedDB, base del mismo nombre) y una «galleta» de 400 días limitada a la carpeta de la página. Además pide el «guardado duradero» (`navigator.storage.persist()`) y descarga un archivo de texto de menos de 300 caracteres con los mismos datos. El veredicto lo deciden las dos memorias, que son las que usaría el juego; la galleta es solo una referencia.

**Sobre «no envía nada».** La página no hace ninguna petición (comprobado: en las dos visitas el navegador solo pide la propia página). La galleta es la excepción propia de cualquier galleta: el navegador se la enseña al servidor que sirve la página cada vez que se vuelve a abrir. Lleva solo la fecha, el número y la marca.

**El código de resumen.** Ejemplo: `07-SSSX-D07-C131L-NSSS-U`.

| Trozo | Qué dice |
|---|---|
| `07` | Número de ordenador guardado (`00` si no se sabe) |
| `SSSX` | Memoria principal, memoria grande, galleta y archivo: `S` sí, `N` no, `X` sin comprobar |
| `D07` | Días de calendario desde que se guardó |
| `C131L` | Navegador (`C` Chrome o Chromium, `F` Firefox, `E` Edge, `S` Safari, `P` Opera, `O` otro), su versión y el sistema (`W` Windows, `L` Linux, `H` Chromebook, `M` Mac, `A` Android, `I` iPad o iPhone, `O` otro) |
| `NSSS` | Guardado duradero, cámara, conexión y «es el mismo ordenador»: `S`, `N` o `X` |
| `U` | Letra de control: si al dictarlo se cambia una letra, deja de cuadrar |

Para leer un código sin hacerlo a ojo: abrir la página, y en la consola del navegador escribir `pruebaOrdenadores.leerCodigo('07-SSSX-D07-C131L-NSSS-U')`. Devuelve los datos sueltos, o nada si el código está mal copiado.

**Cómo se comprueba la página.** `node apps/matemopolis/prueba-ordenadores/comprobar.js` sirve la página en el puerto 4321, hace la primera visita, cierra el navegador, vuelve con el mismo perfil (el mismo día y una semana después, adelantando el reloj) y con un perfil nuevo, borra la prueba y repite en un móvil. Deja las capturas en `capturas/`. Necesita Playwright, que no forma parte del repositorio.

**Lo que esa comprobación no dice.** Solo se ha ejecutado en Chromium sobre Linux. No se ha probado en Firefox, en Windows, en el sistema de los portátiles de la Junta ni en un iPad (supuesto: el código está escrito para Chrome 109, Firefox 115 y Safari 15, que es el suelo que fija la investigación técnica, pero no se ha visto funcionar allí). La línea «Cámara» depende de que el navegador enseñe la lista de aparatos sin pedir permiso; en Chromium lo hace (comprobado) y en Firefox está sin probar. La línea «Conexión» repite lo que dice el navegador, que solo sabe si hay red, no si hay internet.
