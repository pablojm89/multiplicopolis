# Instrucciones para agentes (ChatGPT, Codex, Gemini…)

Repo de juegos educativos de Primaria de Pablo (maestro en Andalucía). Idioma de trabajo: español.
Las reglas generales del repo están en `CLAUDE.md`. El desarrollo lo lleva Claude: **no modifiques código ni datos del juego** salvo que Pablo lo pida expresamente.

## Si vienes a hacer las ilustraciones de Agencia La Lupa

1. Lee **`apps/la-lupa/arte/ENCARGO.md`**: estilo, reglas, la lista de imágenes pendientes y el nombre exacto de cada archivo.
2. Genera las imágenes en el orden que indica.
3. Entrégalas como PNG en `apps/la-lupa/arte/entrega/` con el nombre exacto, en una rama tuya `gpt/<lote>` (nunca en `main` ni en la rama de Claude), con un `MANIFIESTO` de SHA-256. Toca solo `arte/entrega/`: los `.webp` y `arte.json` los genera Claude. Personajes y objetos con el fondo **totalmente transparente**, sin halo ni brillo alrededor. Si no puedes escribir en el repo, dáselas a Pablo con esos nombres y él las sube.
4. Si tienes dudas o propuestas, escríbelas en la sección «Notas del ilustrador» de `ENCARGO.md` o díselas a Pablo.

## Si Pablo te pasa fichas de aspirante de sus alumnos

Sigue el encargo tipo de **`apps/la-lupa/arte/AVATARES-ALUMNADO.md`**. Son datos de menores: entrégaselos solo a Pablo en un zip y **nunca** los subas al repo ni a GitHub (ni issues ni comentarios), ni los guardes para otra cosa.

No toques `apps/la-lupa/arte/*.webp` ni `datos/arte.json`: los genera el script de integración de Claude.

## Si vienes a hacer las ilustraciones de Matemópolis

Manda lo que diga el issue del lote: nombra el repositorio, la rama y el commit del encargo, y las rutas tal como están allí. Las de abajo son las de este repositorio (`apps/matemopolis/...`); si el juego vive en su propio repositorio, son las mismas sin `apps/matemopolis/`.

1. Lee **`apps/matemopolis/arte/README.md`** (cómo funciona la zona) y **`apps/matemopolis/arte/GUIA-DE-ESTILO.md`** (cámara, base de los edificios con medidas, paleta y lo que nunca debe aparecer).
2. El trabajo de cada lote está en **`apps/matemopolis/arte/lote-<n>/ENCARGO.md`**: una imagen, un texto completo. Cópialo tal cual, genera las imágenes en el orden indicado y adjunta las imágenes de entrada que nombre cada texto (la plantilla está en `apps/matemopolis/arte/referencias/`).
3. Entrégalas como PNG en `apps/matemopolis/arte/entrega/` con el nombre exacto, en una rama tuya `gpt/matemopolis-lote-<n>` (nunca en `main` ni en la rama de Claude), con un `MANIFIESTO.json` de SHA-256. Toca solo esa carpeta. Si no puedes escribir en el repo, dáselas a Pablo con esos nombres.
4. **Sin texto ni números** dentro de las imágenes, y nada exacto (monedas, relojes con cifras, balanzas, cuadrículas, gráficos): eso lo dibuja el juego. Fondos **totalmente transparentes** donde se piden; si no puedes, fondo liso magenta (#FF00FF) y dilo en el manifiesto.
5. Las dudas, en el campo `notas` del manifiesto o en el issue del lote.

No toques `apps/matemopolis/datos/arte.json`, los `.webp` de `apps/matemopolis/arte/` ni los `ENCARGO.md`: los genera Claude con sus herramientas.
