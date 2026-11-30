# Montar el cuaderno en Google, con una sesión de Claude

**Resumen (conclusión).** Esta guía es para una sesión de Claude que Pablo abre en **su ordenador** (aplicación de escritorio de Claude, con los conectores de Google Drive y de Notion y, quizá, Claude en Chrome o el control del ordenador) para montar el cuaderno de verdad, con Pablo al lado. No sustituye a la guía humana: la sesión **sigue [`../GUIA-DE-MONTAJE.md`](../GUIA-DE-MONTAJE.md)** y aquí se dice cómo conducirla, qué hace cada uno y dónde hay que parar. Son tres tramos, numerados para no confundirlos con las partes A a D de la guía: **tramo 1**, el libro «Cuaderno PRUEBA» con la prueba de quince minutos (partes A y B de la guía); **tramo 2**, el ensayo con alumnos inventados (parte C); y **tramo 3**, solo con los papeles hechos, el libro «Cuaderno 2026-27» (parte D). El libro va en la **cuenta personal de Google de Pablo**, y lleva las **iniciales** de cada alumno (decisiones de Pablo del 30/11/2026).

Fecha: 30/11/2026. **Nada de esto se ha hecho todavía en Google de verdad.** Lo marcado *(supuesto)* no se ha podido comprobar.

---

## Si eres una sesión de Claude: lee esto primero

1. **No inventes pasos.** Cada paso remite a un apartado de `GUIA-DE-MONTAJE.md`. Ábrelo y léelo antes de hacerlo. Si la pantalla dice otra cosa que la guía, para y díselo a Pablo; no improvises.
2. **Nada de secretos ni direcciones en el repositorio, en tu memoria ni en Notion:** ni la dirección de la puerta (la que acaba en `/exec`), ni la del libro, ni códigos de clase, ni enlaces del aula o de familias, ni contraseñas, ni usuarios reales, ni iniciales.
3. **Pide permiso a Pablo antes de cada paso que cambie su Drive** (crear, mover, compartir o borrar algo). Di qué vas a hacer y espera su «sí».
4. **Para ante cualquier error de permisos** (de Google, del conector o del navegador). No busques otro camino: cuéntale a Pablo lo que ha salido y mira el apartado 8.
5. **Marca cada paso hecho** cambiando `[ ]` por `[x]` en tu copia de trabajo de la conversación (no en este archivo) y di en una frase cómo ha salido.
6. **Las contraseñas y los permisos de Google son de Pablo.** Nunca escribas una contraseña por él ni pulses «Permitir» en una pantalla de permisos de Google. Si usas el navegador o el control del ordenador, Pablo está mirando.
7. **La página de las tarjetas no se fotografía.** Lleva las contraseñas. No hagas capturas de pantalla ni la leas con el navegador mientras están a la vista.
8. **El libro vive en la cuenta personal de Google de Pablo** (decisión suya del 30/11/2026, en `PLAN.md`; no se vuelve a plantear). **No se comparte con nadie,** tampoco con otra cuenta de Pablo «para que llegue el conector».
9. **No leas el contenido del libro de verdad con el conector de Drive** para montar: basta con sus datos de archivo (nombre, dueño, permisos). Leer notas es otra tarea, con su guía ([`PASAR-NOTAS-A-NOTION.md`](PASAR-NOTAS-A-NOTION.md)).
10. **Los dos archivos `.gs` no se cambian.** Se copian tal cual. Si algo no cuadra, se arregla en el código y se vuelven a generar, en otra sesión.
11. Si vas a usar Claude en Chrome o el control del ordenador, carga antes su habilidad (`chrome-browser` o `computer-use`).

---

## 0. Qué puede hacer cada uno

| Quién | Puede | No puede |
|---|---|---|
| **La sesión, con el conector de Drive** | Buscar archivos y ver su dueño (`search_files` con `includeRichMetadata`), ver permisos (`get_file_permissions`), crear una hoja de cálculo vacía o una carpeta (`create_file`) | Abrir el editor de Apps Script, pegar los programas, pulsar «Preparar», publicar la puerta. Tampoco debe usar `update_file` sobre el libro: subiría un archivo encima y lo estropearía |
| **La sesión, con la terminal** | Traer los dos `.gs` del repositorio y dejarlos copiados en el portapapeles; abrir `comprobar-puerta.html`; escribir en el `BITACORA.md` al final | Cambiar los `.gs` |
| **La sesión, con Chrome o el control del ordenador** (si los tiene) | Llevar el ratón por los menús de Google con Pablo mirando | Escribir contraseñas, aceptar permisos de Google, mirar las tarjetas |
| **Pablo** | Todo lo de Google con su cuenta (la personal, donde vive el libro): permisos, «Implementar», imprimir | — |

Si la sesión no tiene Chrome ni control del ordenador, Pablo hace los clics y la sesión le va diciendo, paso a paso, qué pulsar y qué tiene que ver.

---

## 1. Antes de empezar (5 minutos)

- [ ] **1.1 · La sesión.** Lee enteros los apartados 0, 1, 2 y 7 de `GUIA-DE-MONTAJE.md`. Lee el apartado 3 (parte C) antes del tramo 2 y el 4 (parte D) antes del tramo 3.
- [ ] **1.2 · Los dos.** Pregunta a Pablo: **¿hoy alumnos inventados o de verdad?**
  - Con alumnos inventados se puede hacer todo: tramos 1 y 2 (apartados 4 y 5).
  - Con alumnos de verdad (tramo 3, apartado 6) hacen falta antes **tres papeles**: el **permiso escrito de la dirección**, la **consulta a la persona delegada de protección de datos** (la envía la dirección) y la **nota a las familias**. Están en `docs/cuaderno-comun/04-proteccion-de-datos.md`, apartados 1.4 y 6. Si falta uno, hoy no se mete ningún alumno real.
  - **Esos textos ya están ajustados** (30/11/2026) a las tres decisiones de Pablo: iniciales en el libro, libro en su cuenta personal y notas en su Notion privado. Si mandó alguno antes de esa fecha, conviene avisar del cambio (nota del principio del 04).
- [ ] **1.3 · Pablo.** Usa un **ordenador**, no el móvil: el menú «Cuaderno» no sale en el móvil (guía, cabecera).
- [ ] **1.4 · Pablo.** Abre un **perfil del navegador solo con la cuenta del libro** (su cuenta personal de Google), sin otras cuentas de Google dentro. *(supuesto)* Con varias cuentas abiertas a la vez, el editor de Apps Script a veces se abre con la que no es o da error.
- [ ] **1.5 · Pablo.** Activa la **verificación en dos pasos** de esa cuenta (guía, apartado 4, paso 1). Con alumnos de verdad es obligatoria: es la protección de verdad de todo esto.

---

## 2. Con qué cuenta está el conector (2 minutos, obligatorio)

El conector de Drive está unido a **una** cuenta de Google. El libro tiene que vivir en la cuenta que Pablo ha elegido (su cuenta personal) y el conector y el navegador tienen que estar **en la misma**. Hay que comprobarlo antes de crear nada.

- [ ] **2.1 · La sesión.** Busca un archivo de Pablo y mira su dueño:
  - `search_files` con la consulta `owner = 'me'`, `orderBy: "modifiedTime desc"`, `pageSize: 5`, `includeRichMetadata: true` y `excludeContentSnippets: true`.
  - Con el identificador de uno de esos archivos, `get_file_permissions`: el permiso de tipo dueño trae el correo.
  - Si no sale ningún archivo, pide permiso a Pablo, crea el libro «Cuaderno PRUEBA» (paso 4.1) y mira sus permisos.
- [ ] **2.2 · La sesión.** Dile a Pablo **solo el dominio** que has visto («el conector está con una cuenta `@gmail.com`», por ejemplo) y pregúntale: **«¿Es la cuenta en la que quieres el libro?»**. No apuntes el correo en ningún sitio.
- [ ] **2.3 · Los dos.** Si Pablo dice que **no** es esa cuenta, para. Hay dos salidas:
  - **Cambiar el conector.** Pablo, en claude.ai: Configuración → Conectores → Google Drive → desconectar y volver a conectar eligiendo la cuenta del libro *(supuesto: nombres de memoria)*. Después, se repite el paso 2.1.
  - **Seguir sin conector.** Pablo crea el libro a mano (guía, apartado 2, paso 1) y la sesión sigue guiando. No pasa nada: el conector solo ahorra un minuto.
  - **Nunca** se comparte el libro con otra cuenta para que el conector llegue.
- [ ] **2.4 · Pablo.** Mira arriba a la derecha del navegador que la cuenta abierta es **la misma** que la del conector. El editor de Apps Script se abre con la cuenta del navegador, no con la del conector.

---

## 3. Traer los dos archivos para pegar (5 minutos)

Son `backend/cuaderno/apps-script/listo-para-pegar/cuaderno.gs` (el programa) y `backend/cuaderno/maestro/listo-para-pegar/maestro.gs` (la página del maestro). No llevan ningún secreto. Pesan unos 210 KB y 120 KB: no se teclean, se copian enteros.

- [ ] **3.1 · La sesión.** Busca el repositorio `multiplicopolis` en el ordenador de Pablo (pregúntale dónde está). Si no hay copia, salta al 3.4.
- [ ] **3.2 · La sesión.** Mira en qué rama están, sin cambiar de rama ni tocar lo que Pablo tenga a medias. Empieza siempre desde la raíz del repositorio (`git ls-tree` busca la ruta desde la carpeta en que estás):

  ```
  cd "$(git rev-parse --show-toplevel)"
  git fetch origin
  git ls-tree --name-only origin/main -- backend/cuaderno/apps-script/listo-para-pegar/cuaderno.gs
  git fetch origin claude/eloquent-lovelace-44z7uc
  ```

  Si la tercera orden no escribe nada, la carpeta todavía no está en `main`: usa la rama de trabajo `origin/claude/eloquent-lovelace-44z7uc` (si git dice que no la conoce, usa `FETCH_HEAD` justo después de la cuarta orden). Si la cuarta orden falla porque esa rama ya no existe, es que se fusionó o se borró: usa `main`. Si está en las dos, usa la que pase la comprobación siguiente; si la pasan las dos, `main`.
- [ ] **3.3 · La sesión.** Comprueba que la versión es la buena (cambia `RAMA` por la elegida):

  ```
  git show RAMA:backend/cuaderno/apps-script/listo-para-pegar/cuaderno.gs | grep -c "Para Séneca"
  git show RAMA:backend/cuaderno/apps-script/listo-para-pegar/cuaderno.gs | grep -c "ponerIniciales"
  git show RAMA:backend/cuaderno/maestro/listo-para-pegar/maestro.gs | grep -c "ponerIniciales"
  ```

  - Si `Para Séneca` da 0, es una versión vieja: no se pega (guía, cabecera).
  - Si `ponerIniciales` da 0 en alguno de los dos, es una versión anterior al 30/11/2026: busca otra rama. Desde ese día los dos archivos lo traen.
- [ ] **3.4 · La sesión.** Deja **un** archivo en el portapapeles cada vez, justo antes de que Pablo lo pegue, sin guardarlo en otro sitio:

  | Ordenador | Orden |
  |---|---|
  | Mac | `git show RAMA:ruta/del/archivo.gs \| pbcopy` |
  | Windows (PowerShell) | `git show RAMA:ruta/del/archivo.gs \| Out-String \| Set-Clipboard` |
  | Linux | `git show RAMA:ruta/del/archivo.gs \| xclip -selection clipboard` |

  En Windows, **no uses `clip`**: puede romper las tildes *(supuesto)*. Si en PowerShell salen letras raras al pegar, ejecuta antes `[Console]::OutputEncoding = [Text.Encoding]::UTF8` y repite.

  **Sin copia del repositorio:** Pablo abre en GitHub las dos direcciones del recuadro de arriba de la guía y usa el botón «Copiar archivo sin procesar» (guía, apartado 0, «Cómo se copia un archivo entero desde GitHub»).

---

## 4. Tramo 1 · «Cuaderno PRUEBA» y la prueba de quince minutos (partes A y B de la guía)

Con la **cuenta del libro** (la personal de Pablo, comprobada en el apartado 2) y **sin ningún alumno**. Es la prueba que decide si el camino vale (guía, apartado 1). Unos 25 minutos.

- [ ] **4.1 · La sesión, con el «sí» de Pablo.** Crea el libro:
  - `create_file` con `title: "Cuaderno PRUEBA"` y `contentMimeType: "application/vnd.google-apps.spreadsheet"`, **sin** `textContent` ni `base64Content`, y `parentId` solo si Pablo da una carpeta (si no, va a «Mi unidad»). **No uses `mimeType`:** el conector lo marca como obsoleto.
  - Después, `get_file_permissions`: solo debe aparecer Pablo, como dueño, con la cuenta del libro. Si aparece alguien más, para.
  - Dale a Pablo el enlace para abrirlo. Sin conector: Pablo lo crea a mano (guía, apartado 2, paso 1).
- [ ] **4.2 · Los dos.** Pegar el programa (guía, apartado 2, paso 2). La sesión deja `cuaderno.gs` en el portapapeles; Pablo abre «Extensiones → Apps Script», borra lo que haya, pega, guarda y llama al proyecto **Cuaderno**. *Bien si:* ningún aviso en rojo al guardar, y con Ctrl+F se encuentra `Para Séneca`.
- [ ] **4.3 · Los dos.** Pegar la página del maestro (guía, apartado 2, paso 3). La sesión deja `maestro.gs` en el portapapeles; Pablo pulsa «+» → «Secuencia de comandos», lo llama **maestro**, borra lo que traiga, pega y guarda. *Bien si:* dos archivos a la izquierda.
- [ ] **4.4 · Pablo (la sesión le guía).** «Preparar» (guía, apartado 2, paso 4): recargar la hoja, «Cuaderno → Preparar», dar los permisos (todas las casillas). La fecha de fin de curso, vacía. *Bien si:* sale «Pestañas creadas: Clases, Alumnos, Accesos…» y aparecen las pestañas abajo. Con una cuenta personal **saldrá** antes la pantalla «Google no ha verificado esta aplicación»: es normal, porque el programa es de Pablo y no está en ninguna tienda (guía, apartado 2, paso 4). Pablo pulsa la opción avanzada y «Ir a Cuaderno» *(supuesto: nombres de memoria, como en la guía)*. La sesión no lo pulsa por él.
- [ ] **4.5 · Pablo (la sesión le guía).** Publicar la puerta (guía, apartado 2, paso 5): «Implementar → Nueva implementación» → rueda → «Aplicación web». Descripción `Cuaderno PRUEBA`; **«Ejecutar como»: «Yo»**; **«Quién tiene acceso»: «Cualquier usuario»**.
  - **Lo que decide:** antes de elegir, Pablo dice en voz alta qué opciones ofrece «Quién tiene acceso». Si no está «Cualquier usuario» (solo «Cualquier usuario con una cuenta de Google»), **para aquí**: es el primer «no» de la tabla de abajo.
  - Copiar la **«URL de la aplicación web»**, la que acaba en **`/exec`**. **Nunca la que acaba en `/dev`.** Pablo la guarda en una nota suya. No va al repositorio, ni a Notion, ni a la memoria de la sesión. No hace falta pegarla en el chat.
- [ ] **4.6 · Pablo.** Puerta viva (guía, apartado 2, paso 6): pegar la dirección en una pestaña nueva. *Bien si:* empieza por `{"ok":true,"abierto":true`.
- [ ] **4.7 · Los dos.** La prueba de la página de comprobación (guía, apartado 1, pasos 2 y 3):
  - Primero, la publicada: `https://pablojm89.github.io/multiplicopolis/backend/cuaderno/maestro/comprobar-puerta.html` (guía, paso 0). Si da «página no encontrada», la carpeta aún no está en `main`. Mientras tanto, la sesión abre la copia local `backend/cuaderno/maestro/comprobar-puerta.html` en el navegador (doble clic, o `open` en Mac / `start` en Windows), solo para el ordenador de Pablo.
  - Pablo pega la dirección `/exec` y pulsa «Probar». *Bien si:* «Respuesta leída», en verde.
  - **Lo mismo desde un ordenador del colegio con la red del colegio y desde una tableta de clase** (y un iPad, si hay). Eso se hace con la página **publicada**; si hoy no se puede, queda pendiente y **la parte A no se da por hecha**.
- [ ] **4.8 · Pablo.** Archivar y ver que deja de contestar (guía, apartado 1, paso 4): «Implementar → Gestionar implementaciones» → la implementación → «Archivar», y otra vez «Probar». *Bien si:* ya no dice «Respuesta leída».
- [ ] **4.9 · Pablo.** Para seguir con el ensayo hace falta la puerta abierta otra vez: repite el paso 4.5 (otra «Nueva implementación»). En el libro de prueba no importa que la dirección cambie. *(Esto no lo dice la guía humana: es lo que hace falta después de archivar.)*

**Lo que sale de la prueba:**

| Resultado | Qué quiere decir | Qué se hace |
|---|---|---|
| «Cualquier usuario» está, «Respuesta leída» en el ordenador de Pablo, en el del colegio y en las tabletas, y al archivar deja de contestar | **El camino vale** | Seguir con el tramo 2 |
| No está «Cualquier usuario» | Esa cuenta no deja abrir la puerta a quien no ha iniciado sesión | **Parar.** Apuntar qué opciones salen y no seguir. Con una cuenta personal de Google debería estar *(supuesto)* |
| «Enviado, pero no puedo leer la respuesta» en todos los dispositivos | El navegador no deja leer a Google desde GitHub | **Parar** y hablarlo (guía, apartado 1, «Si sale distinto») |
| Lo mismo, pero solo en el colegio | Lo corta el filtro de la red del centro | Apuntar dispositivo y red. No se monta con clases hasta resolverlo |
| «La dirección contesta, pero no es el cuaderno» | El acceso no está en «Cualquier usuario», o la dirección es otra | Revisar el paso 4.5 |

Si se para aquí, no se tira nada: los juegos siguen guardando en cada dispositivo (guía, final del apartado 1).

---

## 5. Tramo 2 · Ensayo con alumnos inventados (en «Cuaderno PRUEBA»; parte C de la guía)

Sigue la guía, apartados 2 (paso 7) y 3. Unos 40 minutos. **Todo inventado**, también las iniciales.

- [ ] **5.1 · Pablo (la sesión le guía).** Clase de prueba (guía, apartado 2, paso 7): «Cuaderno → Abrir la página del maestro» → «Dar de alta tu primera clase»: grupo **PRUEBA**, curso **5.º**, **5** alumnos → «Crear la clase y sus tarjetas». En «Dirección de la puerta», la `/exec`. Pablo apunta a mano dos tarjetas y pulsa «He terminado con las tarjetas». La sesión no mira la pantalla mientras están las tarjetas.
- [ ] **5.2 · Pablo.** Los pasos 1 a 8 del apartado 3 de la guía (tarjeta correcta, «en el aula» con el enlace del aula, la fórmula, móvil y tableta, cinco intentos fallados, «Desbloquear», «Dar una contraseña nueva»). La sesión le lee cada fila de la tabla y apunta lo que sale.
- [ ] **5.3 · Pablo.** «El ensayo con un juego de verdad» (guía, apartado 3, debajo de la tabla), con el juego de ejemplo: «Enlaces de esta clase» → «Dirección del juego»: la del ejemplo (`…/backend/cuaderno/ejemplo/`) → «Sacar los dos enlaces». Jugar una ronda, poner las dos fechas, «Guardar las fechas» y «Actualizar resumen». *Bien si:* fila en «Resumen» y pestaña «Para Séneca». (Si la carpeta aún no está en `main`, el ejemplo no está publicado y este paso espera.)
- [ ] **5.4 · Los dos. Iniciales de prueba** (guía, apartado 4, paso 4 ter).
  - **De golpe para una clase:** en la página del maestro, pestaña «Clases y tarjetas» → en la caja de la clase, botón «Poner iniciales». Se abre una caja con una línea por usuario. Detrás de cada uno se escriben las iniciales (o se borra todo y se pegan líneas: el usuario, un espacio y las iniciales). Después, «Ver qué cambia»: sale una tabla «Usuario / Antes / Ahora» y los avisos de las líneas que no entiende. Si está bien, «Sí, guardar N cambios». Con los usuarios que haya creado la clase PRUEBA, por ejemplo:

    ```
    lince-27 A.G.M.
    nutria-52 R.P.L.
    buho-52 M.Á.S.
    ```

    (Iniciales inventadas, y usuarios de ejemplo: los de tu clase PRUEBA serán otros. Valen letras, también Á É Í Ó Ú Ü Ñ, puntos y espacios, hasta 12; se guardan en mayúsculas. Una línea con el usuario solo, sin nada detrás, le **quita** las iniciales. Lo que parece un nombre, como `ANA RUIZ`, sale marcado «¿un nombre?»: aquí van solo iniciales.)
  - **Para un solo alumno:** pestaña «Alumnos y contraseñas» → tocar su usuario → casilla «Iniciales» de su ficha → «Guardar las iniciales» (o «Quitarlas»).
  - **Bien si:** salen junto al usuario en la página (listas de alumnos, «Quién ha jugado») y en la columna `iniciales` de la pestaña «Alumnos»; y, tras «Actualizar resumen», en una columna `iniciales` justo después de `usuario` en «Resumen» y en «Para Séneca».
  - **Y, sobre todo, que no salen donde no deben.** En `comprobar-puerta.html`, «Ver los usuarios de la clase» y entrar con una tarjeta: **no aparecen las iniciales en ningún sitio**. En el juego de ejemplo tampoco. En la pestaña «Avisos», tampoco. **Si aparecen en cualquiera de esos sitios, para:** no se usan con alumnos reales hasta arreglarlo en el código.
  - Prueba también una línea mala (por ejemplo `lince-27 A1`): en «Ver qué cambia» tiene que salir en los avisos («No veo las iniciales de …») y no guardarse nada de esa línea.
- [ ] **5.5 · Pablo.** La medida de la capacidad (guía, apartado 3, pasos 9 y 10): «Cuaderno → Llenar de prueba», apuntar los milisegundos de entrar, jugar una ronda, «Salir», y en Apps Script → «Ejecuciones» los segundos del `doPost` más largo. **2 segundos o menos:** bien. **3 o más:** se puede seguir, pero hay que apuntarlo y avisar antes de usarlo con una clase (plan B del diseño, apartado 11).
- [ ] **5.6 · Pablo.** Qué hacer con «Cuaderno PRUEBA» (guía, final del apartado 3): borrarlo (guía, apartado 8, pasos 3 y 4) o dejarlo solo para probar. **Nunca alumnos reales en él.**

---

## 6. Tramo 3 · El libro de verdad, «Cuaderno 2026-27» (parte D de la guía)

**Solo con los tres papeles del paso 1.2 hechos** y la verificación en dos pasos puesta. Sigue la guía, apartado 4.

- [ ] **6.1 · La sesión.** Pregunta otra vez, en una frase: «¿Tienes el permiso de la dirección, la consulta a la persona delegada y la nota a las familias?». Sin un sí a las tres, se para aquí.
- [ ] **6.2 · La sesión, con el «sí» de Pablo.** Crea el libro como en el 4.1 (`create_file` con `contentMimeType`, nunca `mimeType`), con `title: "Cuaderno 2026-27"`. **Sin el nombre del colegio ni de la localidad.** Comprueba con `get_file_permissions` que solo está Pablo.
- [ ] **6.3 · Los dos.** Pegar `cuaderno.gs` y `maestro.gs`, «Preparar» y publicar la puerta: pasos 4.2 a 4.6, con descripción `Cuaderno 2026-27`. Esta implementación **no se archiva**. Pablo guarda la dirección `/exec` en su nota, no en el repositorio.
- [ ] **6.4 · Pablo.** «Probar» en `comprobar-puerta.html` con la dirección nueva. *Bien si:* «Respuesta leída».
- [ ] **6.5 · Pablo. Dar de alta las clases** (guía, apartado 4, paso 2): una cada vez, «Clases y tarjetas» → grupo (`5B`), curso y número de alumnos. Si ya hay una con ese grupo, la página lo pregunta: casi siempre lo que se quiere es otra cosa (guía, apartado 2, paso 7, final).
- [ ] **6.6 · Pablo. Imprimir** (guía, apartado 4, pasos 3 y 4 bis): «Imprimir tarjetas» e «Imprimir hoja del maestro», en el centro, sin guardar la página como archivo. **No cerrar ni recargar con las tarjetas a la vista**; al acabar, «He terminado con las tarjetas». La sesión no hace capturas ni lee esa pantalla.
- [ ] **6.7 · Pablo, en el papel** (guía, apartado 4, paso 4): junto a cada tarjeta, el número de lista o el nombre. Esa hoja es la llave y la copia de las contraseñas: al cajón.
- [ ] **6.8 · Los dos. Escribir las iniciales.** Solo si el 5.4 salió bien.
  - Se hace en la página del maestro: «Clases y tarjetas» → caja de la clase → «Poner iniciales» → una línea por alumno, `usuario INICIALES` → «Ver qué cambia» → «Sí, guardar N cambios», como en el 5.4. Dentro de una clase no conviene repetir iniciales; si dos coinciden, añade una letra (`A.G.Mo.`), porque los números no valen.
  - **Lo más corto:** Pablo lo escribe él mismo en la página, mirando su hoja de papel.
  - **Si prefiere dictarlo:** Pablo dice en el chat «usuario e iniciales» de cada uno y la sesión le devuelve el bloque listo para pegar (en el chat o en el portapapeles, con la orden del paso 3.4). **La sesión no guarda esa relación en ningún archivo, ni en el repositorio, ni en su memoria, ni en Notion:** se pega en la página y ya.
  - *Bien si:* las iniciales salen junto a cada usuario en la página. A mano, en la columna `iniciales` de «Alumnos», también se pueden corregir de una en una.
  - La hoja de papel sigue siendo la llave y la copia. Las iniciales son para controlar más rápido.
- [ ] **6.9 · Pablo. Fechas de los trimestres** (guía, apartado 4, pasos 6 y 6 bis): en la caja de cada clase, «El primer trimestre acaba el…», «El segundo acaba el…», como `22/12/2026`, y «Guardar las fechas». No en la pestaña a mano. La columna `propuestas`, vacía salvo en clases con Matemópolis.
- [ ] **6.10 · Pablo. Los enlaces de cada clase y el primer juego** (guía, apartado 4, paso 7):
  - **Qué juego.** Mira `backend/cuaderno/PLAN.md`, apartado 1: hoy dice «Ningún juego está conectado todavía». Si sigue así, no hay juego que conectar en el libro de verdad: el paso espera a que el primero esté conectado (el orden previsto empieza por Matemópolis; cómo se conecta, en `docs/cuaderno-comun/06-como-conectar-un-juego.md`, y es otra tarea). Si ya hay uno, se usa su dirección publicada.
  - «Clases y tarjetas» → «Enlaces de esta clase» → «Dirección de la puerta» (la `/exec`) y «Dirección del juego» → «Sacar los dos enlaces».
  - El **enlace del aula** lo abre Pablo una vez en cada dispositivo del aula. El **enlace para familias** va por el canal oficial del centro.
  - Los enlaces no se apuntan en el repositorio ni en Notion.
- [ ] **6.11 · Pablo, si quiere.** En Notion, en la página de cada clase, la dirección **del libro** como enlace normal, no como bloque de Google Drive (guía, apartado 4, paso 9). La del libro, nunca la de la puerta. Si se lo pide a la sesión con el conector de Notion, la sesión lo hace con su «sí».

Si da clase a varios grupos, los pasos 6.5 a 6.10 se repiten por cada uno.

---

## 7. Al terminar: qué se apunta

- [ ] **7.1 · La sesión.** Escribe una entrada en `backend/cuaderno/BITACORA.md`, con la fecha y lo que salió:
  - hasta qué tramo se llegó;
  - la prueba de quince minutos: si estaba «Cualquier usuario», y «Respuesta leída» sí o no en el ordenador de Pablo, en el del colegio, en las tabletas y en el iPad;
  - si salió la pantalla «Google no ha verificado esta aplicación» y qué nombres tenían sus enlaces;
  - los milisegundos de entrar con el libro lleno y los segundos del `doPost` más largo;
  - si las iniciales salieron donde debían y en ningún sitio más;
  - lo que salió distinto de la guía, con el nombre que se vio en pantalla (sirve para corregir el apartado 9 de la guía);
  - lo que queda pendiente.
- [ ] **7.2 · La sesión.** **Lo que no se apunta nunca:** direcciones (`/exec`, la del libro, los enlaces), códigos de clase, usuarios reales, iniciales, contraseñas, correos, el nombre del colegio. Antes de dar por buena la entrada:

  ```
  git diff | grep -nE "script\.google\.com|docs\.google\.com|/exec|[a-zA-Z0-9._-]+@[a-zA-Z0-9-]+\.|[a-z]{3,10}-[0-9]{1,3}|([A-ZÁÉÍÓÚÜÑ]\.){2,}"
  ```

  No debe salir nada: ni direcciones de Google, ni correos, ni usuarios (`lince-27`), ni iniciales (`A.G.M.`). Si sale una línea que ya estaba en el archivo antes de hoy (ejemplos inventados de la guía), mírala con Pablo; si es de hoy, quítala. (El dominio a secas, «una cuenta `@gmail.com`», sí se puede escribir.)
- [ ] **7.3 · Los dos.** Si Pablo lo dice, la sesión sube la entrada a la rama donde esté el cuaderno (commit y push). **Si la rama abierta en su copia no es esa** (o tiene cambios a medias), no se cambia de rama: la sesión le da la entrada en el chat para que la pegue en una sesión del repositorio, o, solo con su «sí», usa una copia aparte (`git worktree add`) en esa rama. No toca `PLAN.md` sin que Pablo lo pida.

---

## 8. Si algo falla

Primero, la tabla del apartado 7 de la guía, que es más larga. Aquí, lo propio de una sesión:

| Lo que pasa | Qué mirar | Dónde |
|---|---|---|
| El conector está con otra cuenta que no es la del libro | Cambiar el conector o seguir sin él. Nunca compartir el libro | Paso 2.3 |
| `create_file` o `get_file_permissions` dan error de permisos | Parar. Que Pablo cree el libro a mano | Paso 2.3; guía, apartado 2, paso 1 |
| El editor de Apps Script no abre o dice que no puede abrir el archivo | Varias cuentas en el navegador: usar un perfil solo con la del libro *(supuesto)* | Paso 1.4 |
| Al guardar el programa sale un aviso en rojo | El archivo no se pegó entero. Borrar todo y volver a pegar | Guía, apartado 2, paso 2 |
| Al pegar salen letras raras en vez de tildes | El portapapeles cambió la codificación | Paso 3.4 |
| `Para Séneca` no está en `cuaderno.gs` | Versión vieja: no se pega | Paso 3.3 |
| No aparece el menú «Cuaderno», o le falta «Abrir la página del maestro» | Recargar; falta guardar el archivo **maestro** | Guía, apartado 7 |
| «Quién tiene acceso» no ofrece «Cualquier usuario» | Parar y apuntar qué opciones salen | Apartado 4 de esta guía; guía, apartado 1 |
| La dirección que hay acaba en `/dev` | No es la buena: está en «Gestionar implementaciones» y acaba en `/exec` | Guía, apartado 7 |
| La puerta dice `{"ok":false` y habla de «Preparar» | Falta «Cuaderno → Preparar» | Guía, apartado 2, paso 6 |
| `comprobar-puerta.html` publicada da «página no encontrada» | La carpeta no está en `main`: usar la copia local en el ordenador de Pablo; las tabletas, otro día | Paso 4.7; guía, paso 0 |
| «Enviado, pero no puedo leer la respuesta» | Apuntar dispositivo y red | Guía, apartado 1 |
| Se cerraron las tarjetas sin imprimir | No crear la clase otra vez: «Tarjetas nuevas para toda la clase» | Guía, apartado 7 |
| No está el botón «Poner iniciales» en la caja de la clase | La versión pegada es anterior al 30/11/2026: volver al paso 3.3 y pegar la buena (guía, apartado 5) | Paso 3.3 |
| La página no acepta una línea de iniciales | Solo letras, puntos y espacios, hasta 12. Los números no valen | Paso 5.4 |
| «Poner iniciales» dice «No reconozco las cabeceras de la pestaña «Alumnos»» | Alguien cambió el nombre de la columna `iniciales` en el libro. Ponerle otra vez `iniciales` | Guía, apartado 7 |
| Las iniciales salen en la lista de usuarios de `comprobar-puerta.html`, en un juego o en «Avisos» | **Parar.** No usarlas con alumnos reales; avisar para arreglarlo en el código | Paso 5.4 |
| «Llenar de prueba» se corta | Google corta a los seis minutos: apuntarlo | Guía, apartado 3, paso 9 |
| El `doPost` del timbre dura 3 segundos o más | Apuntarlo y no usarlo con una clase sin hablarlo | Guía, apartado 3, paso 10 |
| Se ha compartido el libro por error | Archivar la implementación y decírselo a la dirección ese mismo día | Guía, apartado 7, última fila |

---

## 9. De dónde sale lo que dice esta guía

- Los menús, botones y pestañas del cuaderno («Poner iniciales», «Ver qué cambia», «Sí, guardar N cambios», «Guardar las iniciales», «Quitarlas», «Cuaderno → Preparar», «Abrir la página del maestro», «Llenar de prueba», «Clases y tarjetas», «Alumnos y contraseñas», «Quién ha jugado», «Dar de alta tu primera clase», «Crear la clase y sus tarjetas», «He terminado con las tarjetas», «Imprimir tarjetas», «Imprimir hoja del maestro», «Enlaces de esta clase», «Dirección del juego», «Sacar los dos enlaces», «Guardar las fechas», «Actualizar resumen», «Tarjetas nuevas para toda la clase», «Ver los usuarios de la clase», «Probar», «Respuesta leída») están comprobados en el código de `backend/cuaderno/` el 30/11/2026.
- Los nombres de Google (Apps Script, «Implementar», «Cualquier usuario»…) son los de la guía humana, apartado 9, con lo que allí se dice de cada uno.
- La columna `iniciales`, la orden `ponerIniciales` y el formato de las iniciales son los fijados por Pablo el 30/11/2026. Los botones para escribirlas están en `maestro/maestro.js` y en el paso 4 ter de la guía.
- La cuenta personal: decisión de Pablo del 30/11/2026 (`PLAN.md`, apartado 2; documento 04, nota del principio).
- Las herramientas del conector de Drive (`search_files`, `get_file_permissions`, `create_file` con `contentMimeType`) están comprobadas en sus descripciones el 30/11/2026. Qué devuelven de verdad, sin probar.
