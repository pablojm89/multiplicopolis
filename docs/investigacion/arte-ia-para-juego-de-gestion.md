# Arte con IA para el juego de gestión del colegio: dirección de arte y cadena de producción

**Resumen (conclusión):** La cadena de La Lupa (catálogo `arte.json` → `ENCARGO.md` → issue por lote → PNG en `arte/entrega/` en una rama `gpt/<lote>` → `integrar_arte.py`) funciona y se puede reutilizar casi entera: ha producido 197 imágenes y las 141 transparentes tienen alfa real. Lo que cambia en un juego de gestión es que el riesgo ya no es el estilo sino la **geometría**: ningún modelo de imagen mantiene solo con texto el mismo ángulo, la misma escala y la misma huella entre 30-60 edificios. Recomiendo (1) no depender de una rejilla isométrica exacta: **parcelas fijas y cada edificio con su propia peana**, generado sobre una **plantilla de huella** que hace nuestro código; (2) estilo **«maqueta de cartulina»** (recortable de papel en vista 3/4), con **«pegatina plana»** como plan B; (3) todo lo que lleve números o deba ser exacto (relojes, reglas, monedas, fracciones, iconos de interfaz) se dibuja en **SVG por código**, nunca con IA; (4) un **lote 0 de 10 imágenes** antes de producir nada, y un validador automático de entregas. El juego completo cabe en unas 110-130 imágenes para 2.º ciclo (menos que La Lupa) y unos 5 MB.

> Aviso de método: he leído la documentación oficial de OpenAI vigente a 28/11/2026 y he medido el arte ya entregado en este repo, pero **no he podido generar imágenes con ChatGPT en esta sesión**. Todo lo que dependa de cómo responde el modelo a un prompt concreto está marcado como «(no verificado)» y es justo lo que debe comprobar el lote 0.

---

## 1. Cómo se hace hoy el arte en este repo (La Lupa)

| Pieza | Qué es | Qué reutilizar |
|---|---|---|
| `datos/arte.json` | Catálogo: `_estilo` (un párrafo común), `_formato`, y por imagen `tipo` (fondo, personaje, objeto), `nombre`, `prompt`, `listo`/`listas`, `lote`, `mira` | Tal cual, ampliando tipos y campos (huella, nivel, hoja) |
| `herramientas/encargo_arte.py` | Genera `arte/ENCARGO.md`: papel del ilustrador, estilo, 8 reglas, entrega, lotes pendientes, lista de aprobadas y tablas «archivo → qué se ve» | La estructura. Cambiar a **un archivo por lote** (ver §9) |
| Issue de GitHub por lote (p. ej. n.º 11, 33 imágenes) | Contexto de la trama, a qué commit mirar, grupos A/B/C con tabla de archivos, «tres cosas a cuidar», reglas de siempre, entrega y orden sugerido | El formato exacto; funciona |
| `arte/entrega/` + rama `gpt/<lote>` + manifiesto SHA-256 | GPT solo toca esa carpeta; Claude saca los PNG con `git show` | Igual |
| `herramientas/integrar_arte.py` | Convierte a WebP q85, recorta fondos a 16:9, limita tamaños, **limpia el alfa** (≥235 → 255, ≤8 → 0), marca `listo` y regenera el encargo | Base del integrador nuevo; faltan validaciones previas |

**Datos medidos hoy sobre `apps/la-lupa/arte/` (197 WebP, 37 MB):**

| Tipo | N.º | Tamaño | Peso medio | Observaciones |
|---|---|---|---|---|
| Fondos | 55 | 1920×1080, opaco | 352 KB (160-734) | Calidad muy alta y estilo estable entre lotes |
| Personajes | 69 | 1024×1536, alfa | 120 KB | 0 sin alfa; 0,7 % de píxeles semitransparentes de media; **12 de 69 tocan el borde** (figura cortada) |
| Objetos | 73 | 1024×1024, alfa | 132 KB | 1 sin alfa (el icono de la app, correcto); 1,8 % semitransparente de media, hasta 14,7 % en `lupa-bronce` (brillo alrededor); **6 de 72 tocan el borde** |

Lecciones propias que ya constan en el `CLAUDE.md` de La Lupa: hubo que pedir repeticiones por halo o fondo a medias (con `rembg` como último recurso), aparecieron **números dibujados que contradecían el caso** (el candado), y la regla «dibuja primero la expresión neutral y úsala de referencia» da personajes coherentes. Conclusión: el modelo cumple el estilo y la transparencia, pero **el encuadre (margen) y el texto no se controlan solos**: hay que validarlos.

---

## 2. Estado de la generación de imágenes de OpenAI (28/11/2026)

| Dato | Detalle | Fuente |
|---|---|---|
| Modelo en ChatGPT | **ChatGPT Images 2.6** (4/11/2026): más rápido y «better at preserving details across edits». Antes: Images 2.5 (8/9/2026) e Images 2.0 (21/4/2026). El GPT de DALL·E se retiró el 30/8/2026 | Notas de versión y ayuda de ChatGPT |
| Modelos en la API | `gpt-image-2.6-sunburst` (base: más detalle y ediciones precisas) y `gpt-image-2.6-flare` (rápido); también las dos variantes 2.5. `gpt-image-2` queda como «anterior» | Guías oficiales |
| Tamaños (API) | Recomendados 1024×1024, 1536×1024 y 1024×1536. A medida: lados múltiplos de 16, proporción entre 1:3 y 3:1, lado máximo 3840, entre 655 360 y 8 294 400 píxeles | Guía de generación |
| Tamaños (app) | Se elige una **proporción** en un menú o se describe; hay «Resize». La resolución exacta que entrega la app no está documentada (no verificado). En La Lupa llegaron 1024×1024 y 1024×1536 | Ayuda «Images in ChatGPT» |
| Transparencia (API) | `background: "transparent"` + PNG o WebP. Admitida en 2.5 y 2.6; en `gpt-image-2` solo «preview». Hay que **comprobar el canal alfa decodificado**; «a drawn checkerboard is not transparency» | Guía de prompting |
| Transparencia (app) | La ayuda dice que ChatGPT Images puede «make the background transparent», pero **no hay interruptor**: se pide con palabras. En el foro hay informes de tablero dibujado y de alfa que no llega a 255 (hasta el 18/9/2026) | Ayuda + foro |
| Calidad | `low`, `medium`, `high`, `xhigh`, `max`, `auto`. «A higher setting doesn't guarantee a better result» | Guía |
| Edición | Patrón oficial: «change only X» + lista de lo que se conserva. Las ediciones repetidas **derivan**; si algo debe ser idéntico al píxel, se compone a mano sobre el original | Guía |
| Referencias | Cada imagen de entrada se nombra por número y **función** (sujeto, estilo, fondo…). Los ejemplos oficiales usan hasta 4; no se publica un máximo | Guía |
| Formatos de entrada en ChatGPT | **PNG, JPEG y GIF no animado**, 20 MB por imagen. El WebP no figura | Ayuda «Image inputs» |
| Referencias guardadas | Novedad del 4/11/2026: guardar una foto como referencia y llamarla con `@nombre` en otros chats (requiere memoria activada). Pensado para fotos; como ancla de estilo, no verificado | Notas de versión |
| Otros | Salida **SVG** y **GIF** (2-16 fotogramas) en la API 2.6; GIF también en ChatGPT | Guía de generación |
| Límites declarados | Texto: «can still struggle with precise text placement and clarity». Consistencia: «may occasionally struggle to maintain visual consistency for recurring characters or brand elements». Composición: dificultad para colocar elementos con precisión en composiciones «layout-sensitive». Latencia: hasta 2 minutos | Guía de generación, «Limitations» |
| Procedencia | Las imágenes llevan C2PA y marca SynthID. Los metadatos C2PA **se pierden al convertir de formato**; OpenAI advierte de que no sustituyen los avisos visibles que puedan exigirse | Ayuda C2PA |

### 2.1 Qué hace bien y qué hace mal para assets de juego

| Necesidad | Veredicto | Evidencia | Qué hacer |
|---|---|---|---|
| Estilo coherente entre imágenes | **Bien** si el bloque de estilo se repite literal y se adjuntan referencias | 197 imágenes de La Lupa en 9 lotes sin deriva apreciable; la guía pide repetir las restricciones críticas | Mismo `_estilo` en todos los prompts + 2-3 anclas aprobadas |
| Fondos e interiores | **Muy bien** | 55 fondos de La Lupa | Aprovecharlo (terreno, fondos de actividad, eventos) |
| Personaje coherente con varias expresiones | **Bien** con «neutral primero y como referencia» | 69 imágenes de 19 personajes | Mantener la regla |
| Fondo transparente real | **Bien por API; irregular en la app** | 141/141 con alfa tras integrar, pero hubo repeticiones; foro de OpenAI | Pedirlo siempre igual, validar cada archivo, plan de reparación |
| Margen y encuadre | **Regular** | 18 de 141 tocan el borde | Pedir margen explícito y validar `bbox` |
| Ángulo isométrico igual entre edificios | **Mal solo con texto** | Proyectos de mapas isométricos (Nueva York, Singapur, Roma) usan **siempre** un render 3D ortográfico como entrada; con Nano Banana solo, «50/50 en el mejor de los casos» | Dar la geometría como imagen: plantilla de huella (§5.2) |
| Escala entre edificios (puertas, plantas) | **Mal solo con texto** | Mismo motivo; guías de arte recomiendan revisar el detalle «a tamaño real» | Regla de escala + referencia aprobada + hoja de contacto |
| Rejilla 2:1 exacta | **Mal** | La IA tiende a isometría verdadera (30°), más estrecha que la 2:1 de los juegos (26,6°); reescalar descuadra (guía de Scenario, vista solo en el resumen del buscador) | No depender de ella (§4) |
| Hojas con varias cosas | **Regular** | Foro: una hoja entera de animación sale incompleta o con poses repetidas; una rejilla 6×4 en 1536×1024 sale coherente pero con ruido en lo pequeño; un proveedor afirma 4×4 en una pasada con 2.5 (no verificado) | Solo para cosas pequeñas, ≤ 6 por hoja, y recortar por islas de alfa |
| Animación por fotogramas | **Mal** | Errores de izquierda/derecha y piernas cruzadas; 2-3 reintentos por fotograma | Evitarla: animar con CSS |
| Iconos pequeños | **Regular** | La guía recomienda «flat visual system with consistent icon style»; a 32-48 px manda la silueta | Recursos con IA; interfaz en SVG |
| Texto y números en la imagen | **Mejorado, no fiable** | Límite declarado por OpenAI; el candado de La Lupa | Prohibido; el juego pone los textos |
| «Nivel 2 / nivel 3» editando la imagen | **Bien en 2.6** (no verificado en edificios) | Nota de versión de 2.6 y patrón «change only X» | Editar desde el nivel anterior, conservar peana y cámara, y medir el ancla |
| Autoevaluación del modelo | **Mal** | «Even the smartest image models couldn't reliably assess most of the failure modes» (Coenen) | El control de calidad es nuestro: script + ojos de Pablo |

---

## 3. Estilos candidatos

Valoración de 1 (peor) a 5 (mejor). «Tolerancia» = cuánto disimula el estilo que dos imágenes no salgan idénticas en ángulo, luz o acabado. Son juicios razonados a partir de las fuentes y del arte de La Lupa, no pruebas (no verificado hasta el lote 0).

| Estilo | Atractivo 8-10 años | Tolerancia | Recorte | Peso | Riesgo principal |
|---|---|---|---|---|---|
| **Maqueta de cartulina** (recortable de papel por capas, vista 3/4) | 4 | **5**: lo hecho a mano admite irregularidad | **5**: bordes duros, sin pelo ni cristal | 4 | Que el modelo lo convierta en foto con desenfoque y sombras largas |
| Diorama o juguete 3D (tipo juego móvil) | **5** | 3 | 3: sombras y brillos suaves | 3 | Luz y materiales distintos entre lotes; se parece a todos los juegos móviles |
| Isométrico pintado a mano | 4 | **2**: el ángulo desigual canta | 3 | 3 | Exige la geometría que la IA no da |
| Plastilina | 4 | 4 | 3: bordes blandos, huellas | 3 | Aspecto de preescolar; personajes poco expresivos |
| Pixel art | 4 | **1** | 2 | 5 | La IA no respeta la rejilla de píxeles; hace falta reducir paleta y realinear; mala legibilidad para números |
| **Pegatina plana** (vectorial, contorno grueso) | 3 | 4 | **5** | **5** | Menos «épico»; se parece a un banco de iconos |
| Cuaderno escolar (rotulador y cuadrícula) | 3 | **5** | 4 | **5** | Poca sensación de mundo construido; edificios poco vistosos |

**Recomendación: «maqueta de cartulina».** Motivos: (a) encaja con el tema (el colegio como un trabajo de clase gigante que crece), (b) la guía oficial de OpenAI trae el papel recortado por capas entre sus ejemplos de estilo, (c) bordes nítidos = recorte limpio y menos halos, (d) cada edificio puede traer su **peana de cartón**, que es lo que nos libra de la rejilla exacta, (e) los habitantes pueden ser **figuritas de cartón con peana**, que se mueven a saltitos sin animación de caminar, y (f) los colores planos pesan poco.

**Plan B: «pegatina plana»**, si la cartulina sale desigual o demasiado fotográfica. Es el más barato de mantener coherente y permite pasar parte del arte a SVG.

### 3.1 `_estilo` listo para pegar (recomendado)

> Maqueta escolar hecha a mano con cartulina, papel recortado y cartón, como un trabajo de clase muy bien acabado: planos de color lisos y mates, capas de papel superpuestas con un pequeño grosor visible en los bordes, pliegues y solapas sencillos, textura suave de cartulina. Formas simples, redondeadas y de silueta clara, con proporciones un poco achatadas y simpáticas, de juguete. Luz de estudio suave y uniforme que viene siempre de arriba a la izquierda; sombras cortas y suaves solo dentro del propio objeto. Todo nítido: sin desenfoque, sin profundidad de campo, sin viñeta, sin brillos ni destellos, sin aspecto de fotografía. Paleta alegre y limitada: blanco roto y cartón kraft de base; azul añil, amarillo albero, verde hoja y rojo teja como colores principales; pequeños acentos de azul azulejo. Ambiente de colegio público andaluz: paredes encaladas con zócalo de color, tejas, toldos, patio con naranjos y macetas. Tono cálido y optimista, para niñas y niños de 8 a 10 años. Sin texto, letras ni números en ninguna parte: carteles, pizarras, relojes, libros y pantallas van en blanco o con garabatos ilegibles. Sin logotipos, marcas, escudos ni personajes de series, juegos o películas. Sin personas reales.

### 3.2 `_estilo` del plan B

> Ilustración plana tipo pegatina: formas geométricas simples y redondeadas, colores lisos sin degradados ni texturas, contorno exterior grueso y uniforme de color azul marino, una sola sombra propia en un tono más oscuro del mismo color, sin sombra proyectada. Paleta limitada: blanco roto, azul añil, amarillo albero, verde hoja y rojo teja. Ambiente de colegio público andaluz. Tono alegre, para niñas y niños de 8 a 10 años. Sin texto, letras ni números. Sin logotipos, marcas, escudos ni personajes existentes. Sin personas reales.

### 3.3 `_vistas` (se añade al `_estilo` según el tipo)

| Clave | Texto |
|---|---|
| `edificio` | Vista isométrica desde arriba a tres cuartos, sin perspectiva (las líneas paralelas no convergen), con la esquina delantera del edificio apuntando hacia abajo, al centro. El edificio descansa sobre una peana de cartón gris claro con forma de rombo apaisado, el doble de ancho que de alto, colocada exactamente donde está el rombo de la imagen 1. Nada sobresale de la peana por los lados. Un solo edificio, centrado, entero y con margen libre alrededor. |
| `figurita` | Figurita de cartón recortado de cuerpo entero, de pie, de frente y girada un poco a la derecha, sobre una peana redonda de cartón gris claro. |
| `retrato` | Personaje de papel recortado por capas, de cintura para arriba, de frente y girado un poco hacia la derecha, mirando al espectador. |
| `icono` | Un solo objeto, de frente y ligeramente desde arriba, con la silueta más simple y reconocible posible, pocos detalles y formas gruesas, pensado para verse a tamaño muy pequeño. |
| `fondo` | Escena completa a 16:9, sin personas, con la zona central despejada y de poco contraste (ahí va la actividad). |
| `transparente` | Fondo totalmente transparente (PNG con canal alfa): sin fondo de color, sin tablero de cuadros dibujado, sin sombra en el suelo, sin halo ni brillo alrededor. |

---

## 4. Decisión previa: cómo se ve el colegio

El arte depende por completo de esta decisión de diseño. Desde la producción de imágenes:

| Opción | Qué pide al arte | Riesgo con IA | Valoración |
|---|---|---|---|
| A. Rejilla isométrica libre (el alumno coloca donde quiere) | Teselas de suelo que casen, edificios con huella exacta 2:1, caminos con piezas de unión | **Alto**: ángulo, huella y costuras | No recomendada |
| **B. Recinto pintado con parcelas fijas** | Un fondo del recinto con huecos, y edificios sueltos con su peana | **Bajo**: la peana tapa las diferencias y el fondo es lo que mejor hace GPT | **Recomendada** |
| C. Colegio en sección, tipo casa de muñecas (salas rectangulares apiladas) | Salas como tarjetas opacas de proporción fija | **Muy bajo**: sin transparencia ni huellas | Plan B de vista; pierde la sensación de construir una ciudad |

Con B la «ciudad» se amplía por **zonas** (patio, huerto, pabellón…): cada zona es un fondo nuevo con sus parcelas. El alumno decide qué construir y en qué orden, no en qué casilla exacta.

---

## 5. Especificaciones técnicas

Referencia de pantalla: escenario lógico de 1280×720 (como La Lupa) escalado al dispositivo. Regla general: **tamaño final = 2× el tamaño lógico máximo en pantalla**, y **generación ≥ 2× el final** (reducir a la mitad disimula defectos).

### 5.1 Por tipo de asset

| Tipo | Generación | Final (WebP q85) | Fondo | Peso estimado | Nombre de entrega |
|---|---|---|---|---|---|
| Terreno o zona | 1536×1024 (o mayor si el modelo lo da) | 1920×1080, q80 | Opaco | 200-270 KB | `terreno-<zona>.png` |
| Edificio 2×2 | 1024×1024 | 512×512 | Alfa | 30-45 KB | `edif-<id>-n<1-3>.png` |
| Edificio 3×3 o emblemático | 1024×1024 | 768×768 | Alfa | 45-80 KB | igual |
| Edificio alto (torre, depósito) | 1024×1536 | 512×768 | Alfa | 40-60 KB | igual |
| Decoración 1×1 | 1024×1024 | 256×256 | Alfa | 10-17 KB | `deco-<id>.png` |
| Solar en obras (uno por huella) | 1024×1024 | como su huella | Alfa | 30-45 KB | `obra-<huella>.png` |
| Figurita de habitante | Hoja 1536×1024 con 6, o suelta 1024×1024 | 192×256 | Alfa | 8-15 KB | `hoja-hab-<letra>.png` → `hab-<id>.webp` |
| Retrato de guía (por expresión) | 1024×1536 | 512×768 | Alfa | 50-60 KB | `guia-<id>-<expresion>.png` |
| Icono de recurso | Hoja 1536×1024 con 6, o suelto | 128×128 | Alfa | 4-8 KB | `hoja-rec-<letra>.png` → `rec-<id>.webp` |
| Icono de dominio matemático | Suelto 1024×1024 | 256×256 | Alfa | 10-17 KB | `dom-<id>.png` |
| Fondo de actividad | 1536×1024 | 1600×900, q78 | Opaco | 120-160 KB | `fondo-<id>.png` |
| Ilustración de evento | 1536×1024 | 1280×720, q80 | Opaco | 120-150 KB | `evento-<id>.png` |
| Insignia | 1024×1024 | 256×256 | Alfa | 15-17 KB | `insignia-<id>.png` |
| Icono de la app | 1024×1024 | PNG 512, 192 y 180 | Opaco | No medido | `icono-app.png` |
| Portada | 1536×1024 | 1920×1080 | Opaco | 250 KB | `portada.png` |

Los pesos salen de reducir hoy imágenes reales de La Lupa: objeto a 512 px = 26-45 KB; a 256 px = 11-17 KB; a 128 px = 4-8 KB; personaje a 512×768 = 58 KB; fondo a 1600×900 q78 = 159 KB. El WebP sin pérdida pesa 4-5 veces más: no compensa.

Nombres: minúsculas, sin tildes ni ñ, palabras con guion, prefijo de tipo. El catálogo es la única lista válida; un nombre que no esté en él se rechaza.

### 5.2 Huella, ancla y plantilla

- **Plantilla de huella**: PNG que genera nuestra herramienta (no la IA), con un rombo 2:1 y un bloque gris encima. Se adjunta como «imagen 1: geometría». Prototipo comprobado en esta investigación: lienzo 1024×1024, margen 62 px, **rombo de 900×450**, vértice delantero en **(512, 962)**.
- **Ancla** de todo edificio: el vértice delantero de la peana, en coordenadas normalizadas **(0,5 ; 0,94)**. El motor coloca ese punto en el vértice delantero de la parcela.
- **Huella** en el catálogo: `huella: [2, 2]`. El ancho del rombo (900 de 1024 px) equivale a N casillas; el motor escala con eso.
- **Orden de dibujo**: por la coordenada vertical del ancla (más abajo = más delante). Con parcelas fijas basta un orden por parcela escrito a mano.
- **Margen**: ≥ 5 % libre por cada lado; el integrador recorta después al `bbox` y guarda el desplazamiento del ancla.
- **Sombra**: **fuera de la imagen**. Dentro solo la sombra propia del objeto y la de contacto sobre su peana. La sombra en el suelo la pinta el motor (un rombo oscuro semitransparente bajo la peana): así no hay semitransparencias que validar ni sombras en direcciones distintas.
- **Regla de escala** (va en el prompt): «cada planta mide de alto una quinta parte del ancho de la peana; las puertas y ventanas tienen el mismo tamaño que en la imagen 2».

### 5.3 Validación automática de una entrega (`validar_entrega.py`)

| Comprobación | Criterio | Si falla |
|---|---|---|
| Nombre | Está en el catálogo y pertenece al lote; sin duplicados | Rechazo |
| SHA-256 | Coincide con `MANIFIESTO.json`; no hay dos archivos con la misma firma | Rechazo |
| Formato real | Cabecera PNG (no un JPEG renombrado), abre sin error | Rechazo |
| Tamaño y proporción | Lado menor ≥ 1024 y proporción del tipo ± 2 % | Aviso o rechazo |
| Alfa existe | Modo RGBA y las cuatro esquinas con alfa 0 (tipos transparentes) | Rechazo |
| Transparencia suficiente | ≥ 15 % de píxeles con alfa 0 | Rechazo |
| Tablero dibujado | Borde opaco con dos grises alternos en cuadrícula | Rechazo |
| Halo o brillo | Píxeles semitransparentes > 5 % (media en La Lupa: 0,7-1,8 %; el caso con brillo, 14,7 %) | Aviso |
| Alfa «casi opaco» | Normalizar como hoy (≥ 235 → 255; ≤ 8 → 0) | Se arregla solo |
| Margen | `bbox` a ≥ 3 % de cada borde (en La Lupa falla el 13 %) | Aviso: figura cortada |
| Ancla (edificios) | Píxel opaco más bajo a ± 2 % de (0,5 ; 0,94) | Aviso |
| Coherencia entre niveles | La franja inferior de la máscara (la peana) coincide con la del nivel 1: IoU ≥ 0,9 | Aviso |
| Hojas | N.º de islas de alfa = n.º de celdas del catálogo; ninguna toca a otra | Rechazo |
| Opacos | Sin canal alfa y sin bandas lisas en los bordes | Aviso |

Lo que **no** se puede automatizar y revisa una persona: letras o números colados, parecido de estilo, escala relativa y representación. Para eso el integrador monta una **hoja de contacto**: cada asset a su tamaño real sobre el terreno, sobre fondo claro y sobre fondo oscuro. Se enseña a Pablo como Artifact o captura.

---

## 6. Inventario de arte y cómo reducirlo

| Grupo | Prototipo | Versión jugable (2.º ciclo) | Completa (3 ciclos) | Cómo se reduce |
|---|---|---|---|---|
| Terreno y zonas | 1 | 3 | 5 | Estaciones y noche con filtros CSS, no con imágenes nuevas |
| Edificios | 4 × 2 niveles = 8 | 12 × 3 = 36 | 20 × 3 + 5 emblemáticos = 65 | 3 niveles solo en los 6 principales; el resto, 2 niveles o estrellas dibujadas por código |
| Solar en obras | 1 | 3 (uno por huella) | 3 | Un andamio genérico, no uno por edificio |
| Decoración | 4 | 12 | 30 | Es lo más barato y lo que más encanto da |
| Habitantes | 6 (1 hoja) | 12 (2 hojas) | 24 (4 hojas) | Figuritas estáticas con peana; movimiento por CSS; sin retratos individuales |
| Personajes guía | 1 × 3 expresiones | 2 × 5 = 10 | 4 × 5 = 20 | Solo de busto; 5 expresiones como máximo |
| Iconos de recursos | 4 (1 hoja) | 6 | 8 | Ya es mínimo |
| Iconos de dominios matemáticos | 6 | 6 | 6 | Uno por bloque de saberes del currículo (confirmar la lista con el documento de currículo) |
| Iconos de interfaz | 0 | 0 | 0 | **SVG por código** |
| Material matemático (relojes, reglas, monedas, fracciones, bloques, gráficos) | 0 | 0 | 0 | **SVG por código**: tiene que ser exacto |
| Fondos de actividad | 2 | 6 (uno por dominio) | 12 | Por dominio, no por actividad |
| Ilustraciones de evento | 0 | 6 | 20 | Reutilizar zonas con una figurita encima |
| Insignias | 0 | 10 | 10-30 | 10 formas; bronce, plata y oro por filtro o por código |
| Icono de app y portada | 2 | 2 | 4 | Ya es mínimo |
| **Total de archivos** | **≈ 34** | **≈ 106** | **≈ 210-230** | La Lupa ya tiene 197 |
| **Generaciones** (las hojas cuentan 1) | ≈ 22 | ≈ 95 | ≈ 195 | |
| **Peso estimado** | ≈ 1,5 MB | ≈ 5 MB | ≈ 10-12 MB | La Lupa: 37 MB |

Estados que **no** necesitan imagen: bloqueado (silueta gris con `filter`), seleccionado (contorno), produciendo (icono flotante), mejora disponible (flecha), noche (capa de color).

---

## 7. Cómo redactar un encargo para que GPT lo cumpla

### 7.1 Estructura de cada lote (un archivo y un issue)

1. **Contexto** en 3 líneas: qué es el juego, para quién y cómo se ve en pantalla.
2. **Qué leer y en qué commit**: `arte/encargos/lote-NN.md`, `arte/GUIA-DE-ESTILO.md`, `arte/referencias/`.
3. **Estilo común**, pegado literal (no «como siempre»): la guía oficial pide repetir las restricciones críticas.
4. **Referencias con función**: «Imagen 1 = geometría (plantilla). Imágenes 2 y 3 = estilo aprobado (materiales, luz, paleta); no copies su contenido».
5. **Tabla por grupo**: archivo, tipo, tamaño, fondo y prompt completo. Un prompt = escena → sujeto → detalles → restricciones, que es el orden que recomienda OpenAI.
6. **«Tres cosas a cuidar»** de ese lote (como en el issue 11): lo que más probablemente falle.
7. **Reglas de siempre** (numeradas, las mismas en todos los lotes).
8. **Entrega**: carpeta, rama `gpt/<juego>-lote-NN`, `MANIFIESTO.json`, y «toca solo esa carpeta».
9. **Orden de generación**: primero las anclas (nivel 1, expresión neutral), después lo derivado.
10. **Autocomprobación** antes de entregar: abre cada PNG sobre fondo oscuro; ¿fondo transparente de verdad?, ¿margen?, ¿alguna letra o número?, ¿la peana en su sitio?
11. **Notas del ilustrador**: dudas y propuestas.

### 7.2 Reglas de siempre (borrador)

1. Sin texto, letras ni números dentro de la imagen.
2. Una imagen por archivo salvo las hojas; nombre exacto.
3. Transparentes: fondo totalmente transparente, sin tablero dibujado, sin sombra en el suelo, sin halo. Si no puedes dar transparencia real, entrega sobre **fondo liso magenta (#FF00FF)** y dilo en el manifiesto; no entregues un tablero.
4. El sujeto, entero y con margen: nada toca el borde.
5. Edificios: sobre la peana de la plantilla, sin salirse, con la misma cámara y la misma escala de puertas y ventanas.
6. Niveles 2 y 3: **edita** la imagen del nivel anterior; cambia solo lo indicado; conserva peana, cámara, luz, colores y lo ya construido.
7. Personajes: neutral primero; las demás expresiones, a partir de ella (misma cara, pelo, ropa y colores).
8. Hojas: los elementos bien separados, sin tocarse ni solaparse, todos al mismo tamaño y en el orden de la tabla (izquierda a derecha y de arriba abajo).
9. Nada de personas reales, marcas, logotipos, escudos ni personajes existentes.
10. Si algo del encargo no te sale tras 3 intentos, entrégalo igualmente y anótalo: es más útil que una imagen inventada.

### 7.3 Lote 0 antes de producir en masa

- 10 imágenes que cubren **todos los riesgos**, no las más bonitas: dos edificios hechos por separado (coherencia entre generaciones), la cadena nivel 1 → 2 → 3 (edición), un elemento pequeño (escala), el terreno (fondo), un personaje con dos expresiones, una hoja de figuritas y una de iconos (hojas).
- **Criterios de aprobado**, escritos de antemano: validación automática sin rechazos; las peanas de los dos edificios coinciden (IoU ≥ 0,9); la puerta mide lo mismo ± 15 %; el ancla del nivel 3 no se ha movido; los iconos se reconocen a 48 px; cero letras o números; a Pablo y a 3-4 alumnos les gusta.
- Si se aprueba: esas imágenes pasan a `referencias/aprobadas/` y el `_estilo` se congela. Si no: se corrige el estilo (una ronda) o se pasa al plan B con las mismas 10.

### 7.4 Orden de producción

| Lote | Contenido | N.º aprox. |
|---|---|---|
| 0 | Prueba de estilo | 10 (+3 del plan B) |
| 1 | Una zona completa y jugable: terreno, 4 edificios n1, guía ×3, 4 recursos, solar | 15 |
| 2 | Niveles 2-3 de esos edificios; decoración; figuritas | 20 |
| 3 | Resto de edificios, nivel 1 | 8-10 |
| 4 | Sus niveles 2-3 | 15-20 |
| 5 | Fondos de actividad, dominios, eventos | 18 |
| 6 | Insignias, portada, icono, segunda guía | 20 |

«Finish the art for one small area before expanding the collection» (Programming Insider): el lote 1 es un trozo jugable completo. Tope de 30-35 imágenes por lote, como en La Lupa.

### 7.5 Cómo iterar correcciones

- Un comentario en el issue con una tabla: archivo, veredicto, qué cambiar y qué conservar.
- Veredictos: `OK`, `EDITAR` (se devuelve la imagen como entrada: «cambia solo X; conserva Y»), `REPETIR` (de cero, con la referencia), `LO ARREGLO YO` (recortes, márgenes y alfa los repara Claude).
- Máximo dos rondas por imagen. A la tercera se cambia el prompt o se simplifica el asset.
- Guardar los rechazados con una nota en `referencias/rechazadas/` («demasiado brillante», «peana desplazada»): sirven de ejemplo negativo.
- Nunca pedir al modelo que «quite el tablero» o «arregle el borde»: es otra generación y cambia detalles.

---

## 8. Representación diversa e inclusiva, y prohibiciones

**Por qué hay que escribirlo:** con prompts neutros los modelos no dan diversidad. Una auditoría de 2026 sobre GPT Image 1.5 y Gemini (3200 retratos fotorrealistas, prompts neutros) encontró **más del 96 % de personas de piel blanca**, y en GPT Image 1.5 más presentación masculina. Pedir «diverso» sin más tampoco sirve: hay que **describir a cada personaje**.

**Reparto escrito (`arte/REPARTO.md`), una ficha fija por figura:**

| Eje | Criterio para 12 figuras de alumnado |
|---|---|
| Género | Mitad y mitad; ninguno siempre delante o en el centro |
| Tono de piel | Repartido en 5-6 tonos, descritos uno a uno |
| Pelo | Liso, ondulado, rizado, afro, trenzas, corto y largo; varios colores |
| Cuerpo | Altos, bajos, delgados y robustos |
| Discapacidad y apoyos | 2-3 con gafas, 1 en silla de ruedas, 1 con audífono o implante; como rasgo más, nunca como único rasgo ni en pose «inspiradora» |
| Ropa | De calle, sin uniforme; colores sin código de género (ni rosa para ellas ni fútbol solo para ellos) |
| Acción | Cruzada: niña con balón o herramientas, niño leyendo o regando |

**Personal:** maestras y maestros de varias edades, directora, conserje, personal de cocina, limpieza y comedor, con hombres y mujeres repartidos sin seguir el tópico; algún docente con gafas, canas o bastón.

**Colegio accesible:** rampas, ascensor y aseo adaptado pueden ser mejoras visibles de los edificios; la accesibilidad pasa a formar parte del juego.

**Qué evitar:** rasgos étnicos caricaturizados; trajes típicos como marca de origen; un único personaje «diverso» repetido en todas las escenas; chicos delante y chicas detrás; riqueza como norma (pantallas y ropa de marca).

Base: recomendaciones EQui-T (proyecto europeo con la Universidad de Granada entre los socios): que no predomine un género, evitar estereotipos en ropa, accesorios y aficiones, variedad de rasgos físicos «de modo que todos los estudiantes se sientan representados», y entornos cotidianos.

**Prohibiciones (van en el `_estilo` y en las reglas):**

| Prohibido | Motivo |
|---|---|
| Personas reales o parecidos (docentes del centro, famosos) | Privacidad y derechos de imagen |
| Fotos de alumnado como referencia, también en las «referencias guardadas» de ChatGPT | Datos de menores |
| Marcas, logotipos, escudos oficiales, personajes de series o juegos | Derechos y neutralidad |
| Texto, letras y números | El modelo no es fiable; el juego pone los textos |
| Relojes con cifras, reglas graduadas, monedas y billetes, calendarios | Deben ser exactos: van en SVG |
| Violencia, armas, miedo | Edad del alumnado |

**Créditos:** al convertir a WebP se pierden los metadatos C2PA. Conviene una línea visible en los créditos («Ilustraciones generadas con IA y revisadas por el equipo») y guardar los PNG originales.

---

## 9. Propuesta de «zona de arte» en el repo

```
apps/<juego>/
├── datos/arte.json                 Catálogo (fuente de verdad): _estilo, _vistas, _formato y un objeto por imagen
├── arte/
│   ├── README.md                   Una página: cómo funciona la zona, para Pablo, Claude y GPT
│   ├── GUIA-DE-ESTILO.md           Estilo, paleta con sus códigos, luz, vistas, escala, prohibiciones, ejemplos sí/no
│   ├── REPARTO.md                  Ficha fija de cada personaje guía y de cada figurita
│   ├── encargos/
│   │   ├── lote-00-prueba-de-estilo.md   Generados desde arte.json; cada uno es el cuerpo de su issue
│   │   └── lote-01-<nombre>.md
│   ├── referencias/                Siempre en PNG (ChatGPT no admite WebP como entrada)
│   │   ├── plantilla-huella-1x1.png, -2x2.png, -3x3.png   Generadas por herramienta
│   │   ├── aprobadas/              Anclas de estilo, a 768 px
│   │   └── rechazadas/             Ejemplos de «así no», con nota
│   ├── entrega/                    Aquí llegan los PNG de GPT + MANIFIESTO.json (rama gpt/<juego>-lote-NN)
│   ├── edificios/ personajes/ iconos/ fondos/   WebP finales, integrados
│   └── anclas.json                 Ancla y bbox medidos de cada sprite (lo escribe el integrador)
└── herramientas/
    ├── encargo_arte.py             arte.json → encargos/lote-NN.md
    ├── plantillas_huella.py        Genera las plantillas de huella
    ├── validar_entrega.py          Las comprobaciones de §5.3 + informe
    ├── integrar_arte.py            PNG → WebP, recorte de hojas por islas, anclas, marca «listo»
    └── hoja_contacto.py            Todo a tamaño real sobre el terreno, fondo claro y fondo oscuro
```

Entrada de ejemplo en `arte.json`:

```json
"aula": {
  "tipo": "edificio", "nombre": "Aula", "huella": [2, 2], "niveles": 3, "listos": [1],
  "lote": 1, "referencias": ["plantilla-huella-2x2", "aprobadas/aula-n1"],
  "prompt": "Aula pequeña de una planta, paredes encaladas con zócalo azul añil, tejado de teja roja a dos aguas, puerta amarilla y dos ventanas con macetas.",
  "mejoras": { "2": "Añade una segunda planta igual que la primera y un toldo amarillo sobre la puerta.",
               "3": "Añade placas solares en el tejado, un reloj sin cifras en la fachada y una veleta." }
}
```

Diferencias con La Lupa: un encargo **por lote**; carpeta `referencias/` en PNG; `validar_entrega.py` **antes** de integrar; campos `huella`, `niveles`, `mejoras`, `hoja` y `celdas`; `anclas.json`; y guía de estilo y reparto aparte, para que el `_estilo` siga siendo un párrafo. En `AGENTS.md` se añade una sección «Si vienes a hacer las ilustraciones de `<juego>`» que apunte a `arte/README.md`. Los PNG originales no se guardan en git (ver dudas).

---

## 10. Borrador del lote 0 (prueba de estilo)

**Cabecera del issue:** «`<Juego>` · Lote 0: prueba de estilo (10 imágenes)».

> Hola, GPT. Empezamos un juego nuevo: un colegio que el alumnado de 3.º y 4.º de Primaria construye y hace crecer resolviendo matemáticas. Se ve como una maqueta vista desde arriba: un recinto con parcelas, edificios que se colocan y se mejoran, y figuritas que lo habitan. Este lote no es producción: sirve para decidir el estilo y comprobar que los edificios salen con la misma cámara y la misma escala. Entrega lo que salga y anota lo que te haya costado.
>
> **Imágenes de entrada:** imagen 1 = `arte/referencias/plantilla-huella-2x2.png` (solo geometría: el rombo marca dónde va la peana y el bloque gris, el volumen máximo; no copies su color gris). A partir de la segunda imagen del lote, añade `l0-aula-n1.png` como referencia de estilo y de escala.

**Bloque de estilo:** el de §3.1, pegado literal al principio de cada prompt. Las vistas son las de §3.3.

| N.º | Archivo | Tamaño y fondo | Prompt (después del estilo) | Qué prueba |
|---|---|---|---|---|
| 1 | `l0-aula-n1.png` | 1024×1024, transparente | [vista `edificio`] Aula pequeña de una sola planta: paredes encaladas con zócalo azul añil, tejado de teja roja a dos aguas, puerta amarilla en la cara derecha y dos ventanas con macetas en la cara izquierda. Cada planta mide de alto una quinta parte del ancho de la peana. [`transparente`] | Estilo base y uso de la plantilla |
| 2 | `l0-aula-n2.png` | Igual | EDICIÓN de `l0-aula-n1.png`. Cambia solo esto: añade una segunda planta igual que la primera y un toldo amarillo sobre la puerta. Conserva exactamente la peana y su posición, la cámara, la luz, los colores, la planta baja, la puerta y las ventanas. Fondo totalmente transparente, como el original. | Mejora por edición |
| 3 | `l0-aula-n3.png` | Igual | EDICIÓN de `l0-aula-n2.png`. Cambia solo esto: añade placas solares en el tejado, un reloj redondo sin cifras ni agujas en la fachada y una veleta. Conserva todo lo demás, incluida la peana y su posición. Fondo totalmente transparente. | Deriva tras dos ediciones |
| 4 | `l0-biblioteca-n1.png` | Igual | Generación NUEVA (no edites el aula). Imagen 1 = plantilla; imagen 2 = `l0-aula-n1.png` como referencia de estilo y de escala: mismas dimensiones de puerta y ventanas, misma cámara y misma luz. [vista `edificio`] Biblioteca de una planta: paredes encaladas con zócalo verde hoja, tejado plano con lucernario, gran ventanal en la cara izquierda por el que se ven estanterías de colores, puerta doble azul en la cara derecha y un banco con un naranjo en maceta al lado. [`transparente`] | Coherencia entre dos generaciones independientes |
| 5 | `l0-naranjo.png` | Igual | Imagen 1 = `plantilla-huella-1x1.png`. [vista `edificio`, cambiando «edificio» por «elemento»] Un naranjo de cartulina con naranjas, en un alcorque cuadrado, junto a una papelera pequeña. Altura total: como una planta y media de un aula. [`transparente`] | Escala de lo pequeño |
| 6 | `l0-terreno.png` | 1536×1024, opaco | [vista de `edificio` sin peana] Recinto de un colegio visto desde arriba, hecho con cartulina: suelo de albero, un patio central con pista dibujada con líneas (sin cifras), caminos de baldosas, un muro bajo encalado alrededor, setos, y **seis parcelas vacías con forma de rombo apaisado**, de cartón gris claro, bien separadas, tres pequeñas y tres grandes. Sin edificios y sin personas. | Fondo y parcelas |
| 7 | `l0-guia-neutral.png` | 1024×1536, transparente | [vista `retrato`] La directora del colegio (nombre provisional): mujer de unos 50 años, piel morena, pelo corto rizado y canoso, gafas redondas rojas, chaqueta de punto azul añil sobre camisa blanca, lápiz detrás de la oreja. Expresión neutra, atenta y amable. [`transparente`] | Persona en este estilo |
| 8 | `l0-guia-contento.png` | Igual | A partir de `l0-guia-neutral.png`: misma persona, misma ropa, mismos colores y mismo encuadre. Cambia solo la expresión y los brazos: sonrisa amplia y pulgar arriba. Fondo totalmente transparente. | Coherencia del personaje |
| 9 | `l0-hoja-figuritas.png` | 1536×1024, transparente | HOJA de 6 figuritas en dos filas de tres, bien separadas, sin tocarse, todas a la misma escala. [vista `figurita`] Fila 1: (1) niña de 9 años, piel oscura, dos moños afro, peto vaquero, con un balón sin marcas; (2) niño de 9 años, piel clara y pecas, pelirrojo, gafas, leyendo un libro sin título; (3) niña de 8 años en silla de ruedas, piel morena clara, coleta negra, sudadera verde, saludando. Fila 2: (4) niño de 10 años, piel morena, pelo negro rizado, chándal amarillo, con una regadera; (5) maestro de unos 30 años, piel oscura, barba corta, jersey rojo teja, con una carpeta; (6) conserje, mujer de unos 55 años, piel clara, pelo gris recogido, mono azul, con un manojo de llaves. [`transparente`] | Hoja, escala entre figuras, diversidad |
| 10 | `l0-hoja-recursos.png` | 1536×1024, transparente | HOJA de 6 iconos en dos filas de tres, bien separados, sin tocarse, todos del mismo tamaño. [vista `icono`] Fila 1: (1) un lápiz amarillo; (2) un ladrillo de cartón rojo teja; (3) una estrella dorada de cartulina. Fila 2: (4) una naranja con una hoja; (5) un engranaje azul añil; (6) un corazón verde hoja. [`transparente`] | Hoja y legibilidad a 48 px |

**Extra para comparar con el plan B (3 imágenes):** `l0b-aula-n1.png`, `l0b-guia-neutral.png` y `l0b-hoja-recursos.png`, con los mismos prompts de las filas 1, 7 y 10 y el `_estilo` de §3.2.

**Tres cosas a cuidar en este lote:**
- **La peana manda.** Cada edificio se apoya en el rombo de la plantilla, sin moverlo ni cambiar su tamaño. Si el edificio no cabe, hazlo más pequeño; no agrandes la peana.
- **Transparencia de verdad.** Sin tablero dibujado, sin sombra en el suelo y sin halo. Si no puedes, fondo liso magenta `#FF00FF` y anótalo.
- **Ni una letra ni un número**: carteles, libros, pizarras y relojes, en blanco.

**Entrega:** PNG en `apps/<juego>/arte/entrega/` en la rama `gpt/<juego>-lote-0`, con `MANIFIESTO.json` (nombre, SHA-256, ancho, alto y notas de cada archivo). Si no puedes escribir en el repo, un zip para Pablo. **Orden:** 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10.

**Qué hará Claude con la entrega:** validar (§5.3), medir las peanas y las puertas de 1 y 4, medir el ancla de 1-2-3, recortar las hojas, montar la hoja de contacto sobre `l0-terreno` y enseñársela a Pablo como Artifact.

---

## Implicaciones para el juego

1. **Reutilizar la cadena de La Lupa** (catálogo → encargo → issue → entrega en rama → integración), con un encargo por lote y una carpeta de referencias en PNG.
2. **No diseñar el juego sobre una rejilla isométrica exacta.** Parcelas fijas en un recinto pintado y edificios con su propia peana. Si diseño quiere colocación libre, que sea en una rejilla gruesa de parcelas, no de teselas.
3. **Dar la geometría como imagen, no como texto**: plantillas de huella generadas por código y adjuntas como «imagen 1».
4. **Estilo «maqueta de cartulina»**; plan B «pegatina plana». Decidir con el lote 0, comparando los dos con los mismos motivos.
5. **Todo lo exacto, en SVG por código**: relojes, reglas, monedas y billetes, fracciones, bloques de base 10, gráficos, rectas numéricas e iconos de interfaz. La IA solo pone ambiente.
6. **Ningún texto ni número dentro de las imágenes.** Revisarlo a mano en cada entrega (ya falló una vez en La Lupa).
7. **Niveles de mejora por edición** de la imagen anterior, con la regla «cambia solo X; conserva peana, cámara, luz y colores», y medir el ancla después. Tres niveles solo en los edificios principales.
8. **Sin animación por fotogramas.** Habitantes como figuritas con peana que se mueven por CSS; obras con un andamio genérico; estados con filtros.
9. **Sombras fuera de la imagen**: las pinta el motor.
10. **Hojas solo para lo pequeño** (iconos y figuritas, 6 por hoja como máximo) y recortadas por islas de alfa, no por rejilla fija.
11. **Validador automático antes de integrar** (alfa real, tablero falso, margen, ancla, nombre, SHA-256) y **hoja de contacto a tamaño real** para la revisión de Pablo.
12. **Lote 0 con criterios de aprobado escritos**, y después un lote 1 que sea una zona pequeña completa y jugable.
13. **Presupuesto**: unas 110 imágenes y 5 MB para 2.º ciclo; unas 220 para los tres ciclos. Tamaños finales pequeños: edificios a 512 px, iconos a 128 px.
14. **Reparto escrito personaje a personaje**; nunca «niños diversos» en un prompt. Accesibilidad del colegio como parte del juego.
15. **Subir de ciclo sin rehacer el arte**: el mundo es el mismo; cambian las actividades. Para 1.er ciclo y 3.er ciclo bastan zonas y edificios nuevos, no otro estilo.
16. **Evitar**: pixel art, isométrico pintado exigente, pedir al modelo que se corrija a sí mismo, encadenar más de dos ediciones sin revisar, usar WebP como referencia para ChatGPT y guardar los PNG originales en git.

## Dudas abiertas para Pablo

1. **Vista del colegio**: ¿recinto visto desde arriba con parcelas (recomendado) o colegio en sección, tipo casa de muñecas? Condiciona todo el arte.
2. **Estilo**: ¿te convence la maqueta de cartulina como primera opción, o prefieres que el lote 0 pruebe también otro (por ejemplo, juguete 3D)?
3. **Quién genera**: ¿sigue siendo un agente de GPT que lee el repo y sube a su rama, o vas a generar tú a mano en la app? En la app no se puede forzar la transparencia ni el tamaño, y cambia cómo redactamos la entrega. ¿Qué plan y qué límite de imágenes tienes?
4. **Personaje guía**: ¿una persona (¿tu avatar, como Robles?) o una mascota? Una mascota es más fácil de mantener coherente y evita decisiones de representación.
5. **El colegio**: ¿ficticio, o inspirado en tu centro? Recomiendo ficticio, sin escudo ni nombre real.
6. **Representación**: ¿uniforme o ropa de calle?, ¿aparecen símbolos religiosos o culturales (por ejemplo, una alumna o una maestra con hiyab)?
7. **PNG originales**: ¿dónde los guardamos (tu Drive, un adjunto del issue)? No conviene meterlos en git por el peso.
8. **Créditos**: ¿ponemos visible que las ilustraciones están generadas con IA?

## Fuentes

**Del repo (leídas y medidas el 28/11/2026):** `AGENTS.md`; `apps/la-lupa/arte/ENCARGO.md`; `apps/la-lupa/datos/arte.json` (cabecera); `apps/la-lupa/herramientas/encargo_arte.py` e `integrar_arte.py`; `apps/la-lupa/CLAUDE.md`; issue n.º 11 de `pablojm89/multiplicopolis` (sin comentarios); imágenes `biblioteca`, `lola-neutral`, `lupa-oro` e `insignia-racha`; medición de los 197 WebP de `apps/la-lupa/arte/`.

**OpenAI, documentación oficial:**
- Guía de prompting de imágenes (GPT-Image-2.6 y 2.5): https://developers.openai.com/api/docs/guides/image-prompting
- Guía de generación de imágenes (tamaños, formatos, límites, costes): https://developers.openai.com/api/docs/guides/image-generation
- Cookbook, assets transparentes: https://developers.openai.com/cookbook/examples/multimodal/transparent-image-assets-for-campaigns-and-presentations
- Cookbook, guía de prompting de los modelos de imagen: https://developers.openai.com/cookbook/examples/multimodal/image-gen-models-prompting-guide
- Ayuda «Images in ChatGPT»: https://help.openai.com/en/articles/11084440-images-in-chatgpt
- Ayuda «ChatGPT Image Inputs FAQ»: https://help.openai.com/en/articles/8400551
- Notas de versión de ChatGPT (Images 2.0, 2.5 y 2.6): https://help.openai.com/en/articles/6825453-chatgpt-release-notes
- Ayuda «C2PA and SynthID in OpenAI generated images»: https://help-lb.openai.com/en/articles/8912793-c2pa-and-synthid-in-openai-generated-images

**Experiencias de desarrolladores:**
- Foro de OpenAI, hojas de sprites con gpt-image-2 (abril de 2026): https://community.openai.com/t/developing-sprite-sheets-with-gpt-image-2/1379831
- Foro de OpenAI, fondos transparentes en ChatGPT (hasta el 18/9/2026): https://community.openai.com/t/having-trouble-getting-transparent-backgrounds-in-chatgpt-images/1380143
- Andy Coenen, Isometric NYC (proceso y lecciones): https://cannoneyed.com/projects/isometric-nyc
- Resumen de los mapas isométricos con IA (noviembre de 2026): https://pasqualepillitteri.it/en/news/33616/isometric-city-maps-made-with-ai
- Programming Insider, «How to Make AI Game Art Look Like It Belongs Together» (18/11/2026): https://programminginsider.com/how-to-make-ai-game-art-look-like-it-belongs-together/
- Scenario, teselas isométricas con IA (blog de proveedor): https://www.scenario.com/blog/build-isometric-game-tiles-with-ai
- Tablero de cuadros falso y cómo comprobar el alfa (blog de proveedor, 2/10/2026): https://blog.laozhang.ai/en/posts/gpt-image-transparent-background-checkerboard
- Hoja de pegatinas 4×4 con GPT Image 2.5 (blog de proveedor, cifras no verificadas): https://www.atlascloud.ai/blog/tips/gpt-image-2.5-sticker-pack

**Representación:**
- EQui-T, recomendaciones «Sensibilidad hacia la diversidad» (marzo de 2026): https://static.uni-graz.at/fileadmin/_files/_cooperation_sites/_equi-t/FAQs_Recommendations_Short_Checklist_AlleSprachen_Maerz2026/24.03._Recommendations_Gesamt_und_einzelne_Dimensionen/ES_03.2026_Recommendations/3_ES_EQui-T_Recommendations_3_Sensibilidad_hacia_la_diversidad.pdf
- R. Balestri, «Neutral Prompts, Non-Neutral People» (arXiv, 12/2/2026): https://arxiv.org/abs/2602.12133

**Citadas solo por el resumen del buscador, sin abrir la página (no verificado):** guía de Scenario sobre la corrección del 15 % de anchura entre isometría verdadera y 2:1 (https://help.scenario.com/creating-isometric-buildings-with-sdxl-on-scenario, devuelve 404); tutorial de qwe.edu.pl sobre deriva del ángulo isométrico (403); post de Indie Hackers sobre hojas de sprites con GPT Image 2.5 (403); comentario de Hacker News sobre el posprocesado del pixel art (https://news.ycombinator.com/item?id=50488244).
