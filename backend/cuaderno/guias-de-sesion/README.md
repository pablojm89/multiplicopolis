# Guías de sesión

Guías para **una sesión de Claude** que Pablo abre en su ordenador (aplicación de escritorio, con los conectores de Google Drive y de Notion) para hacer, con él al lado, un trabajo de Google o de Notion. No sustituyen a la guía humana, [`../GUIA-DE-MONTAJE.md`](../GUIA-DE-MONTAJE.md): la siguen y dicen cómo conducirla.

| Guía | Para qué | Cuándo |
|---|---|---|
| [`MONTAR-EL-CUADERNO.md`](MONTAR-EL-CUADERNO.md) | Montar el cuaderno en Google paso a paso: comprobar la cuenta, crear el libro, pegar los dos programas, «Preparar», publicar la puerta y la «Página del maestro» (con su marcador), la prueba de quince minutos, las clases, las tarjetas, las iniciales y los enlaces | Cuando Pablo diga «vamos a montar el cuaderno» |
| [`CREAR-CLASES-DESDE-UNA-FOTO.md`](CREAR-CLASES-DESDE-UNA-FOTO.md) | Dar de alta una clase (o añadir alumnos) desde una foto de la lista: leerla, calcular las iniciales con reglas fijas, que Pablo apruebe la tabla y pegarlas en la página del maestro (aplicación web solo suya) con Chrome. Los nombres no salen de la conversación | Cuando Pablo dé una foto y diga «créame la clase 4A» o «añade estos alumnos a 5B» |
| [`PASAR-NOTAS-A-NOTION.md`](PASAR-NOTAS-A-NOTION.md) | Pasar notas del libro al Notion privado de Pablo, con las iniciales | Cuando Pablo lo pida |
| [`leer-libro-para-notion.mjs`](leer-libro-para-notion.mjs) | El programa (Node, sin dependencias) que usa la guía de Notion: lee solo «Para Séneca» y «Resumen» y prepara las filas, sin duplicar | Lo lanza la sesión, en el paso 5 de esa guía |

El libro vive en la **cuenta personal de Google de Pablo** (decisión suya del 30/11/2026). Mientras `backend/cuaderno` no pase a `main`, esta carpeta solo está en la rama de trabajo `claude/eloquent-lovelace-44z7uc`.

Reglas comunes: ningún secreto, dirección, enlace, contraseña, usuario real, inicial ni nombre de alumno en el repositorio; confirmar con Pablo antes de cambiar su Drive o su Notion; parar ante cualquier error de permisos.
