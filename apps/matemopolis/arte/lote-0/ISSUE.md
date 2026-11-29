# Texto del issue · Lote 0

> Archivo generado por `herramientas/encargo_arte.py`. Es el texto para abrir el issue en GitHub, con el mismo formato que los de La Lupa.

> **Todavía no se puede crear.** Falta un paso de Claude: subir el encargo a GitHub y ejecutar `python3 herramientas/encargo_arte.py --subido 0`, que escribe aquí el repositorio, la rama y el commit. Nadie tiene que cambiar este texto a mano.

## Título

```text
Matemópolis · Lote 0: prueba de estilo (16 imágenes)
```

## Cuerpo

<!-- cuerpo:inicio -->
Hola, GPT. Empezamos un juego nuevo: **Matemópolis: el cole y su barrio**, un juego de gestión para 3.º y 4.º de Primaria en el que un colegio que reabre y su barrio, dormidos y en gris, recuperan el color según se van abriendo. Se ve como el mapa de una calle visto desde arriba en tres cuartos, con edificios sobre solares fijos y personajes grandes. Este lote **no es producción**: sirve para que Pablo y tres o cuatro alumnos elijan entre tres estilos y dos tonos, y para comprobar que dos edificios hechos por separado salen con la misma cámara, la misma escala y la misma base. Entrega lo que salga y anota lo que te haya costado.

**Qué leer:** `apps/matemopolis/arte/lote-0/ENCARGO.md` (el repositorio, la rama y el commit los escribe aquí Claude al subir el encargo), con el texto completo de cada imagen, listo para copiar. El estilo y las medidas están explicados en `apps/matemopolis/arte/GUIA-DE-ESTILO.md`, y cómo funciona la zona, en `apps/matemopolis/arte/README.md`.

### A · Dos edificios y un tramo de calle, en el estilo 1 (maqueta de cartulina) (4)

La Panadería se dibuja primero; su nivel 2 se **edita** a partir de ella; la Papelería es una generación **nueva**, con la Panadería solo como referencia de estilo y de escala.

| Archivo | Qué es | Tamaño y fondo |
|---|---|---|
| `l0-panaderia-n1.png` | La Panadería de Rafa, nivel 1 (estilo 1) | 1024 × 1024 · fondo transparente |
| `l0-panaderia-n2.png` | La Panadería de Rafa, nivel 2, por edición del nivel 1 | 1024 × 1024 · fondo transparente |
| `l0-papeleria-n1.png` | La Papelería de Yoli, nivel 1, generada aparte | 1024 × 1024 · fondo transparente |
| `l0-calle.png` | Un tramo de la calle del Colegio con dos solares vacíos | 1536 × 1024 · fondo opaco |

### B · Reme, la conserje, en tres gestos (estilo 1) (3)

Dibuja primero `l0-reme-jarras.png` y úsala de referencia para los otros dos gestos.

| Archivo | Qué es | Tamaño y fondo |
|---|---|---|
| `l0-reme-jarras.png` | Reme · brazos en jarras | 1024 × 1536 · fondo transparente |
| `l0-reme-lapiz.png` | Reme · señalando con el lápiz | 1024 × 1536 · fondo transparente |
| `l0-reme-farol.png` | Reme · farol en alto | 1024 × 1536 · fondo transparente |

### C · Rafa en dos tonos y don Próspero Tachón (estilo 1) (3)

Rafa es el mismo en las dos imágenes: solo cambian la actitud y el acabado.

| Archivo | Qué es | Tamaño y fondo |
|---|---|---|
| `l0-rafa-tono-a.png` | Rafa, en el tono A: vecindario amable | 1024 × 1536 · fondo transparente |
| `l0-rafa-tono-b.png` | Rafa, en el tono B: más actual y con más tensión | 1024 × 1536 · fondo transparente |
| `l0-tachon.png` | Don Próspero Tachón (estilo 1) | 1024 × 1536 · fondo transparente |

### D · Los mismos tres motivos en el estilo 2 (juguete o diorama 3D) (3)

En una conversación nueva, sin usar como referencia las imágenes del estilo 1.

| Archivo | Qué es | Tamaño y fondo |
|---|---|---|
| `l0e2-panaderia-n1.png` | La Panadería de Rafa, nivel 1 (estilo 2) | 1024 × 1024 · fondo transparente |
| `l0e2-reme-jarras.png` | Reme · brazos en jarras (estilo 2) | 1024 × 1536 · fondo transparente |
| `l0e2-tachon.png` | Don Próspero Tachón (estilo 2) | 1024 × 1536 · fondo transparente |

### E · Los mismos tres motivos en el estilo 3 (ilustración plana de contorno grueso) (3)

En otra conversación nueva, sin usar como referencia las imágenes de los otros estilos.

| Archivo | Qué es | Tamaño y fondo |
|---|---|---|
| `l0e3-panaderia-n1.png` | La Panadería de Rafa, nivel 1 (estilo 3) | 1024 × 1024 · fondo transparente |
| `l0e3-reme-jarras.png` | Reme · brazos en jarras (estilo 3) | 1024 × 1536 · fondo transparente |
| `l0e3-tachon.png` | Don Próspero Tachón (estilo 3) | 1024 × 1536 · fondo transparente |

Tres cosas a cuidar en este lote:
- **Cada estilo, en su conversación.** Los grupos A, B y C van en el estilo 1; el D, en el estilo 2; el E, en el estilo 3. No uses imágenes de un estilo como referencia de otro: se trata de compararlos con los mismos motivos.
- **La base manda.** Cada edificio se apoya en el rombo de `arte/referencias/plantilla-base.png`, sin moverlo ni cambiar su tamaño. Si el edificio no cabe, hazlo más pequeño; no agrandes la base.
- **Ni una letra ni un número, y transparencia de verdad.** Rótulos, papeles y etiquetas, en blanco. Sin tablero de cuadros dibujado, sin sombra en el suelo y sin halo; si no puedes, fondo liso magenta (#FF00FF) y anótalo.

### Reglas de siempre

- **Sin texto, letras ni números dentro de la imagen.** Rótulos, papeles, etiquetas y relojes van en blanco: los textos los pone el juego.
- **Una imagen por archivo** (salvo las hojas) y con su **nombre exacto**. El catálogo es la única lista válida.
- **Transparentes de verdad:** fondo totalmente transparente, sin tablero de cuadros dibujado, sin sombra en el suelo y sin halo. Si no puedes dar transparencia real, entrega sobre fondo liso magenta (#FF00FF) y dilo en el manifiesto.
- **El motivo, entero y con margen:** nada toca el borde de la imagen.
- **Edificios sobre la base de la plantilla:** el mismo rombo, en el mismo sitio, sin salirse; la misma cámara y el mismo tamaño de puertas y ventanas en todos.
- **El nivel 2 de un edificio se edita** a partir de la imagen de su nivel 1: cambia solo lo indicado y conserva la base, la cámara, la luz y los colores.
- **Personajes:** el primer gesto sirve de referencia para los demás (misma cara, mismo pelo, misma ropa y mismos colores).
- **Hojas:** los elementos bien separados, sin tocarse, todos a la misma escala y en el orden indicado.
- **Nada de personas reales, marcas, logotipos, escudos, banderas ni símbolos religiosos;** nada de personajes de series, juegos o películas.
- **Nada exacto:** ni monedas, ni billetes, ni relojes con cifras, ni balanzas, ni reglas, ni cuadrículas, ni gráficos. Eso lo dibuja el juego por programa.
- Si algo no te sale tras **tres intentos**, entrégalo igualmente y anótalo en el manifiesto.

**Entrega:** los PNG en `apps/matemopolis/arte/entrega/`, en una rama tuya `gpt/matemopolis-lote-0` creada desde la rama del encargo, con un `MANIFIESTO.json` de SHA-256 (la forma exacta está al final del encargo). Toca solo esa carpeta. Si no puedes escribir en el repo, dale un zip a Pablo.

Orden sugerido: A (la Panadería, su nivel 2, la Papelería y la calle), B (Reme), C (Rafa y Tachón); después, en conversaciones nuevas, D y E.

¡Gracias!
<!-- cuerpo:fin -->
