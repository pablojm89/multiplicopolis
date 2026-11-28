# Arquitectura técnica del juego de gestión del colegio (web estática sin build)

**Resumen (conclusión):** El juego cabe en la regla del repo (HTML + JS vanilla + CSS, sin npm). Recomiendo pintar el colegio como **lámina por zonas con parcelas fijas en DOM** (no isométrica): da parcelas de 23 mm o más hasta en móvil vertical, no gasta JS por fotograma y no exige a ChatGPT coherencia geométrica entre imágenes. La simulación va por **marcas de tiempo** con una función pura y reloj y azar inyectables; el guardado, en `localStorage` (25 KB por partida, medido) con versión, migraciones, copia en archivo y nube opcional (protocolo 2 de La Lupa). El código, en **módulos ES nativos** pequeños con el núcleo sin DOM, probado con `node --test`; las actividades, con un contrato único `generar(semilla, nivel)`, corrección tolerante, teclado propio y visuales SVG. Todo está respaldado por prototipos ejecutados en esta sesión. Riesgos por despejar antes de diseñar en detalle: coherencia del arte, borrado de datos en Safari/iPad a los 7 días y la nube real, nunca probada.

Fecha: 28/11/2026. Entorno de las pruebas: Node v22.23.5, Playwright 1.63.0 con Chromium 158 *headless* (sin GPU: los fps son **comparativos**, no absolutos). El código de las pruebas está en el scratchpad de la sesión, no en el repo. Marcas: **[M]** medido aquí · **[C]** confirmado en la fuente enlazada · **(no verificado)** no he podido comprobarlo.

---

## 1. Punto de partida: lo que ya hay en el repo

| Pieza | Qué hace hoy | Para el juego nuevo |
|---|---|---|
| `apps/la-lupa/motor.js` | Escenario fijo de 1280×720 escalado con `transform: scale(min(ancho/1280, alto/720))`; todo el CSS en px del escenario | **No copiar el escalado.** En un móvil vertical de 360×800 la escala es 0,281: un botón de 64 px queda en 18 px = 3,4 mm **[M, cálculo]**. Vale para una aventura a pantalla completa, no para un juego que también se usa en vertical |
| Scripts de La Lupa | Scripts clásicos que comparten ámbito global (`motor.js` y `nube.js` tienen 0 `import`/`export`; `nube.js` usa `cargar`, `guardar` y `ajustes` de `motor.js`). La web publicada carga 19 scripts, 28 JSON por `fetch`, 61 recursos y 836 KB, en 0,8-1,2 s **[M]** | Pasar a módulos ES (§6) |
| `guardar()` / `cargar()` / `sanear*()` | `localStorage` con prefijo, `guardar()` devuelve `false` y avisa si no se puede escribir, lo cargado se sanea | Reutilizar el patrón tal cual |
| `apps/la-lupa/nube.js` + `backend/apps-script/la-lupa.gs` (protocolo 2) | POST `text/plain` legible, lotes `{id,type,payload,at}`, cola de **referencias** (no de copias), idempotente, fusión por `id`, reintento 1-2-4…10 min, validación de lo que baja | Reutilizar protocolo y cola. **Aviso:** sigue sin probarse con un Apps Script real (`NUBE.md`) y faltan el código por alumno y la clave de aula |
| `apps/la-lupa/sw.js` | Código y datos: primero la red con límite de 4 s; imágenes y fuentes: primero lo guardado; mensaje `precargar` desde la zona del maestro | Reutilizar. La lista de archivos se mantiene a mano en `archivosDelJuego()`: aquí conviene generarla con un script |
| `shared/sonido.js` | Sonido sintetizado (Web Audio), script clásico que expone `window.Sonido` | Se carga con `<script>` clásico antes del módulo de entrada; sin cambios |
| `arte.json` → `encargo_arte.py` → `ENCARGO.md` → `integrar_arte.py` | Catálogo con *prompt*, pedido generado para GPT, conversión a WebP | Reutilizar el circuito. Dato real: 197 WebP = 38,2 MB, mediana 130 KB, p90 386 KB, casi todo a 1024×1024, 1024×1536 o 1920×1080 **[M]** → aquí hay que **reducir al tamaño de uso** (§9.2) |
| `.claude/serve.js` | Servidor estático en 4321; sirve `.js` como `text/javascript` (suficiente para módulos) | Sin cambios. Falta el tipo de `.webmanifest` (no afecta en local) |
| `herramientas/jugar_caso.js` | Jugador automático con Playwright | Mismo patrón para el recorrido de la partida (§8) |
| Normativa (`/home/user/normativa-primaria-andalucia`) | JSON con `matematicas.ciclos["2"].criterios` (33, con `codigo` `MAT.3.1.1`, `codigo_orden` `1.1.a`, `curso`, `saberes[]`) y `saberes_basicos["2"]` (68 saberes hoja `MAT.2.A.1.1`…) **[M]** | Extraer `datos/curriculo.json` con un script; no copiar a mano |

---

## 2. Dispositivos y navegadores en los centros públicos andaluces

### 2.1 Qué hay

| Equipo | Datos | Fuente |
|---|---|---|
| Chromebook 11,6" táctil | 1366×768, 4 GB RAM, ChromeOS | **[C]** catálogo #EcoDigEdu |
| Chromebook 14,6" táctil | 1920×1080, 4 GB RAM | **[C]** ídem |
| Portátil 14" EducaAndOS | 1920×1080, 16 GB, SSD 256 GB, EducaAndOS 20.04 (base Ubuntu 20.04) | **[C]** ídem |
| Portátil 14" arranque dual | EducaAndOS 20.04 + Windows 11 Pro, 16 GB | **[C]** ídem |
| Portátil 11,6" Windows | 1366×768, 8 GB, Windows 11 Pro Education, **no táctil** según la ficha | **[C]** ídem |
| Aulas Digitales Interactivas | Panel táctil («accionamiento con el dedo») de ≥ 74" con OPS integrado | **[C]** página de la Actuación 2 para lo táctil; las pulgadas y el OPS, vía buscador (guía ADI de 2022), **(no verificado)** directamente: `blogsaverroes` no responde desde aquí |
| Puesto Educativo en el Hogar (2021) | 175.839 equipos para préstamo a alumnado vulnerable | vía buscador (nota de prensa de 2021); modelos **(no verificado)** |
| Tabletas / iPads | No he encontrado una dotación oficial general de tabletas para Primaria | **(no verificado)**: depende de cada centro → pregunta para Pablo |
| Navegador de EducaAndOS | El antiguo Guadalinex Edu ofrecía Chromium en su centro de software (vía buscador). Qué trae EducaAndOS 20.04 y en qué versión | **(no verificado)** |

Consecuencias de diseño que salen de esta tabla:

- **La pantalla más pequeña de aula es 1366×768 apaisada**, y con las barras del navegador quedan unos 1366×620-650 útiles (estimación mía). Es la medida de diseño apaisada mínima.
- **Hay equipos sin pantalla táctil** (portátil Windows de 11,6", portátiles de 14"): todo debe poder hacerse con ratón o *trackpad* y con teclado físico.
- **4 GB de RAM en Chromebooks**: el límite es la memoria de imágenes decodificadas, no la CPU (§9.2).
- En casa: móvil Android en vertical (unos 360×800 px CSS) y, a veces, iPhone o iPad.

### 2.2 Suelo de compatibilidad propuesto

| Familia | Suelo | Por qué |
|---|---|---|
| iPad / iPhone | **iPadOS / iOS 15.8** (Safari 15.6) | iPad Air 2 y mini 4 se quedaron en iPadOS 15; iPad 5.ª gen. en 16; 6.ª en 17; 7.ª en 18 **[C]** EveryMac. Los iPad Air 1 y mini 2/3 (iOS 12) quedan fuera: no tienen WebP (iOS 14) ni Pointer Events (iOS 13) |
| Chrome (Android, ChromeOS, Windows, Linux) | Chrome ≥ 109 | Margen amplio; Android 8/9 se quedó en Chrome 138 **(no verificado)** |
| Firefox (EducaAndOS) | Firefox ESR 115 | Margen prudente: no sé qué versión hay instalada |

Qué se puede usar con ese suelo (primera versión con soporte completo; datos de caniuse y MDN BCD descargados en esta sesión **[C]**):

| Sí (≤ iOS 15.8) | Versión iOS | No (evitar o envolver) | Versión iOS |
|---|---|---|---|
| Módulos ES y `import()` dinámico | 11 | `import … with { type: "json" }` | 17.2 (Chrome 123, Firefox 138) |
| Service worker | 11.3 | Anidado de CSS | 17.2 |
| Pointer Events, `touch-action` | 13 | *Container queries* | 16 |
| WebP | 14 | AVIF | 16 |
| `gap` en flex | 14.5 | `Array.prototype.toSorted` | 16 |
| `structuredClone`, `Array.at`, `dvh`, `<dialog>`, `:has()` | 15.4 | Wake Lock | 16.4 (iOS 18.4) |
| `navigator.storage.persist()` | 15.2 | `navigator.storage.estimate()` | 17 |
| `speechSynthesis` | 7 | `requestIdleCallback` | no existe en Safari |
| Encadenamiento opcional `?.` | 13.1 | Pantalla completa en iPhone | no; en iPad, parcial |

Una prueba de `node --test` puede buscar en el código las cosas de la columna «No» y fallar si aparecen (§8).

---

## 3. Representación del colegio

### 3.1 Comparación

| Criterio | (a) Isométrica en Canvas 2D | (b) Isométrica en DOM/CSS | (c) **Lámina por zonas con parcelas fijas (DOM)** | (d) Cenital en rejilla cuadrada (DOM) |
|---|---|---|---|---|
| Arte: n.º de piezas | Edificios × niveles + losetas de suelo + caminos (unas 16 variantes de enlace) + adornos | Igual que (a) | Edificios × niveles + 1 fondo por zona + 1 andamio genérico. **Sin losetas ni caminos** | Edificios × niveles + losetas + caminos |
| Arte: coherencia exigida | **Muy alta**: misma proyección 2:1, misma luz, base alineada al píxel, huella múltiplo de la celda. Un error de ángulo se ve al colocarlo junto a otro | Igual que (a) | **Baja**: cada imagen es una «pegatina» frontal o a tres cuartos, enmarcada en su hueco. Solo hay que mantener estilo, trazo y paleta | Media: vista superior oblicua igual en todas y tamaño de celda fijo |
| Riesgo con ChatGPT imagen a imagen | Alto. Las fuentes consultadas (foros de OpenAI, guías de terceros) describen deriva de estilo entre sesiones y fondos transparentes poco fiables; nada riguroso sobre precisión isométrica **(no verificado)** → hay que probarlo | Alto | Bajo: es el mismo tipo de encargo que ya funciona en La Lupa (objetos y personajes sueltos sobre fondos pintados) | Medio |
| Código | Cámara, desplazamiento y zoom, orden de pintado, conversión toque→celda, redibujado, accesibilidad paralela: **mucho** | Orden con `z-index`, conversión toque→celda, zoom: medio-alto | Rejilla CSS de `<button>`: **poco** | Rejilla CSS: poco-medio |
| Rendimiento **[M]** (CPU ÷6, 256 losetas + 120 edificios) | 7-8 fps a 1366×768; 1,2 fps en panel 4K a dpr 2; JS 4-22 ms por fotograma | 51-60 fps; JS 0,15 ms | 60 fps; JS 0,02 ms (24 parcelas con 2 animaciones CSS cada una) | Como (c) |
| Toque en móvil vertical | Rombo de 5,6×2,8 mm si se ve el mapa entero → obliga a zoom y arrastre con dos dedos | Igual | Parcela de 29×23 mm a 2 columnas; desplazamiento vertical normal | Celda de unos 8 mm si se ve entero → zoom |
| Accesibilidad | El canvas es opaco: hay que duplicar la estructura para teclado y lector | Posible, pero el orden visual no coincide con el del DOM | Cada parcela es un `<button>` con `aria-label`; foco y teclado gratis | Buena |
| Móvil vertical frente a pizarra 16:9 | Misma vista, con zoom distinto | Igual | La rejilla cambia de 2 columnas (móvil) a 5-6 (tableta, panel) sin tocar el arte | Rejilla que se recorta |
| «Parece una ciudad» | Sí | Sí | Menos «SimCity», más «casa de muñecas»; el colegio por plantas y patios encaja bien | Sí |

Notas sobre la medición de rendimiento: Chromium *headless* pinta por software, así que el canvas sale perjudicado respecto a un equipo con GPU; aun así, la diferencia de orden de magnitud y la dependencia del canvas respecto a la densidad de píxeles (60 fps a dpr 1 frente a 30 fps a dpr 3 en la vista de móvil, sin freno de CPU) son reales. En DOM, el navegador mueve capas ya pintadas y las animaciones CSS no pasan por JS.

### 3.2 Tamaño de toque por dispositivo **[M, cálculo]**

NN/g recomienda objetivos de **al menos 2 cm × 2 cm para niños pequeños** (1 cm para adultos) y documenta a niños de 7 años incapaces de acertar en un botón de 5 mm; el arrastre preciso es difícil antes de los 9 años **[C]**. Para 8-10 años propongo: **mínimo 12 mm en cualquier control y 20 mm o más en las acciones principales**.

| Dispositivo | mm por px CSS | 12 mm en px | 20 mm en px | Isométrica 12×12 entera: rombo | Lámina: parcela |
|---|---|---|---|---|---|
| Móvil 6,5" vertical (360×800) | 0,188 | 64 | 106 | 5,6 × 2,8 mm | 29 × 23 mm (2 col.) |
| iPad 10,2" apaisado (1080×810) | 0,192 | 63 | 104 | 17 × 9 mm | 38 × 30 mm (5 col.) |
| Tableta Android 10,1" (1280×800) | 0,170 | 71 | 118 | 18 × 9 mm | 40 × 32 mm (5 col.) |
| Chromebook 11,6" (1366×768) | 0,188 | 64 | 106 | 19 × 10 mm | 48 × 36 mm (5 col.) |
| Portátil 14" FHD al 125 % | 0,202 | 59 | 99 | 23 × 12 mm | 48 × 38 mm (6 col.) |
| Panel 75" 4K (1920×1080 CSS) | 0,865 | 14 | 23 | 125 × 62 mm | 261 × 208 mm (6 col.) |

- **Regla práctica: 64 px CSS de mínimo y 104 px en lo principal** valen para todos menos la tableta Android a dpr 1 (ahí 71 y 118). Mejor definirlo en `rem` y subir el tamaño base en tabletas.
- **Pizarra digital:** el problema no es el tamaño sino la altura. Un panel de 75" mide unos 93 cm de alto; colgado a una altura normal, su tercio superior queda fuera del alcance de un niño de 8 años (estimación mía, **no verificado**). En apaisado grande, los controles deben ir en la mitad inferior.

### 3.3 Recomendación

- **Plan A: (c) lámina por zonas con parcelas fijas, en DOM.** El colegio se divide en zonas (por ejemplo: aulas, patio, biblioteca, comedor, huerto, gimnasio), cada una con un fondo ilustrado y de 6 a 8 huecos. Cada hueco es un `<button>` con la imagen del edificio, su nivel y su barra de obra.
- **Plan B: (d) rejilla cuadrada cenital en DOM**, si Pablo quiere que el alumno decida *dónde* colocar las cosas. Mismo modelo de datos; cambia la vista.
- **Descartar (a)**: es la más cara en código, la peor en accesibilidad y la que más exige al arte. (b) solo si la prueba de arte P2 (§14) sale bien.
- **El modelo no debe saber cómo se pinta.** El estado guarda `parcela: "patio-3"`, no coordenadas; `datos/zonas.json` dice dónde va cada parcela. Así, pasar de A a B no toca la simulación ni las partidas guardadas.
- **Maquetación adaptable, no escenario fijo:** rejilla CSS con `clamp()` y `dvh`; dos disposiciones con una sola *media query* de orientación (apaisado: zona + panel lateral; vertical: zona con desplazamiento + barra inferior). El escalado tipo La Lupa solo dentro del lienzo de una actividad, y ahí lo da gratis el `viewBox` del SVG.

Cuenta orientativa de arte para el plan A (el número de edificios lo fija el diseño): 20 edificios × 3 niveles = 60 imágenes + 6 fondos de zona + 1 andamio + unos 12 personajes + unos 30 iconos ≈ **110 imágenes**, ninguna con requisito geométrico.

---

## 4. Bucle de simulación

### 4.1 Marcas de tiempo, no *ticks*

| | Marcas de tiempo (`Date.now`) | *Ticks* (contador que avanza con `setInterval`) |
|---|---|---|
| Pestaña oculta | No importa: al volver se calcula el intervalo | Chrome revisa los temporizadores 1 vez por segundo en segundo plano y **1 vez por minuto** tras 5 minutos oculta; `requestAnimationFrame` se detiene **[C]** → el juego se atrasa |
| Producción sin conexión | Es el mismo cálculo con un intervalo largo | Hay que simular miles de *ticks* al volver |
| Pruebas | Función pura: `ponerAlDia(estado, ahora, datos)` | Dependen del temporizador |
| Riesgo | El reloj del dispositivo se puede cambiar | El alumno no puede hacer trampa, pero tampoco progresa fuera |

**Decisión:** marcas de tiempo. El estado guarda `reloj.ultimo`; cada obra guarda su `fin`; la producción se calcula como tasa × tiempo transcurrido, con tope de almacén. El único temporizador es el de la interfaz (refrescar contadores 1 vez por segundo) y las barras de progreso se animan con CSS (duración = tiempo restante), sin JS por fotograma.

Prototipo ejecutado (`sim/economia.js`, 29 líneas, sin DOM) **[M]**: 1 salto de 1 hora y 3.600 saltos de 1 segundo dan el mismo resultado (diferencia < 10⁻⁶); una ausencia de 3 días produce como 8 horas (tope) y respeta el almacén; con el reloj atrasado un día no produce, no se rompe y anota el retroceso; acelerar una obra es restar milisegundos a `obra.fin`.

### 4.2 Protección razonable frente al cambio de reloj

Sin servidor no hay protección total. Capas, de más a menos importante:

1. **Que no merezca la pena.** El tiempo solo da recursos básicos y con tope; lo que desbloquea contenido y lo que ve el maestro sale de las actividades de matemáticas. Adelantar el reloj da, como mucho, un tope de almacén.
2. **Tope de ausencia** (por ejemplo, 8 horas; valor de diseño): un salto de un año rinde lo mismo que una noche.
3. **Nunca intervalos negativos:** si `ahora < ultimo`, el intervalo es 0, se reancla y se incrementa `reloj.retrocesos` (visible en la zona del maestro). No se castiga: puede ser un cambio de hora legítimo o una tableta con la pila agotada.
4. **Marca de agua** `reloj.maximo`: las obras no avanzan hasta que el reloj vuelve a superar el mayor instante visto. Corta el truco de adelantar, cobrar y atrasar.
5. **Con la página abierta, reloj monótono:** `ahora = anclaPared + (performance.now() − anclaMono)`. Si `Date.now()` y `performance.now()` discrepan en más de unos segundos, alguien ha cambiado la hora con el juego abierto.
6. **Opcional, con conexión:** un `fetch(…, { method: "HEAD", cache: "no-store" })` al propio sitio devuelve la cabecera `Date` del servidor, legible por ser del mismo origen **[M]** (GitHub Pages la envía **[M]**). Hay que excluir esa petición del service worker. Solo sirve para detectar desfases grandes, no para bloquear el juego sin red.

### 4.3 Pestaña oculta, pausa y determinismo

- `visibilitychange` a `hidden`: guardar ya y parar el temporizador de la interfaz. A `visible`: `ponerAlDia()` y, si la ausencia supera un umbral, mostrar «Mientras no estabas…».
- Los cronómetros de una actividad (si los hay) se **congelan** con la pestaña oculta; la producción de la ciudad no, por diseño.
- **Reloj inyectable** (`nucleo/reloj.js`: `relojReal` y `relojFalso(t0)` con `avanzar(ms)`) y **azar inyectable** (`nucleo/azar.js`: mulberry32 con semilla). Regla: en `sim/` y `actividades/` están prohibidos `Date.now()`, `Math.random()`, `document` y `localStorage`; una prueba lo comprueba con una búsqueda de texto.
- En el navegador, Playwright trae `page.clock.install()` y `fastForward()`: avanzar 8 horas simuladas funciona **[M]**.
- Un panel de desarrollo en la zona del maestro («+10 min», «+8 h») ahorra mucho tiempo al probar con Pablo.

---

## 5. Estado y guardado

### 5.1 `localStorage` frente a IndexedDB

Medido con una partida verosímil (60 edificios, 40 habitantes, dominio de 120 generadores, 68 saberes, 33 criterios) **[M]**:

| Contenido | Tamaño | `stringify` + `setItem` (CPU ÷6) | IndexedDB `put` (CPU ÷6) |
|---|---|---|---|
| Partida sin diario | 24,9 KB | 0,5 ms | 3 ms |
| + diario de 500 respuestas | 71,4 KB | 1,6 ms | 4,7 ms |
| + diario de 5.000 respuestas | 490 KB | 15,7 ms | 25,9 ms |

Cuota de `localStorage` en Chromium: 5.100 KB de caracteres **[M]** (web.dev da «unos 5 MB» **[C]**).

| | `localStorage` | IndexedDB |
|---|---|---|
| Escritura al cerrar la pestaña | **Síncrona: se completa en `pagehide`** | Asíncrona: puede no terminar |
| Capacidad | ≈ 5 MB por origen, **compartidos con los demás juegos del repo** (mismo dominio de GitHub Pages) | Cientos de MB |
| Código | 2 líneas (ya hay patrón) | Unas 40 líneas de envoltorio |
| Bloquea el hilo | Sí, pero < 2 ms con estos tamaños | No |

**Decisión:** `localStorage` para lo esencial (índice de perfiles, una clave por partida, ajustes de aula, cola de la nube) con el diario **acotado a las últimas 300 respuestas**; IndexedDB solo para lo voluminoso y prescindible (diario completo, paquete de clase), como hace La Lupa. Cuenta: partida (25 KB) + diario de 300 respuestas (unos 28 KB) + copia anterior sin diario (25 KB) ≈ 78 KB por perfil → unos 65 perfiles en 5 MB; unos 45 si la copia anterior también guarda el diario. Ojo: la cuota se comparte con los demás juegos del repo.

### 5.2 Reglas de guardado

1. **Versión y migraciones:** `estado.v` entero; `MIGRACIONES[n]` convierte de n a n+1 y se aplican en cadena al cargar. En `pruebas/partidas/` se guarda una partida real de cada versión y una prueba las migra todas.
2. **Sanear al cargar** (tipos, rangos, identificadores que existan en `datos/`); lo que no cuadre se descarta con aviso, nunca con una excepción.
3. **Guardado automático:** a los 2 s del último cambio, cada 30 s y de inmediato en `visibilitychange` (oculta) y `pagehide`.
4. **Dos generaciones:** antes de escribir, la versión actual pasa a `…-partida-<id>-ant`. Si la principal no se puede leer, se ofrece la anterior.
5. **Dos pestañas:** cada pestaña toma un testigo de sesión; si otra lo toma (evento `storage`), la primera queda en solo lectura con un aviso. La cola de la nube ya se lee del almacenamiento en cada operación para no pisarse.
6. **Aviso si no se puede guardar** (modo privado, cuota llena): el patrón `guardar() === false` de La Lupa.

### 5.3 Varios perfiles en una tableta compartida

- Pantalla de entrada con las fichas del dispositivo (alias + avatar del juego). Sin nombres reales.
- Clave por perfil: `<juego>-partida-<id>`. Índice en `<juego>-perfiles`.
- **Bloqueo por inactividad** (3-5 min) que vuelve a la entrada, para que el grupo siguiente no juegue en la partida de otro.
- **Clave del alumno opcional** (3 dibujos o 3 cifras) para que nadie entre en la ficha de un compañero. Es la misma pieza que `NUBE.md` tiene pendiente como «código de recuperación por alumno»: conviene diseñarlas juntas.
- En Safari (iPad/iPhone) hay un riesgo propio: **WebKit borra todo el almacenamiento escribible por script de un sitio tras 7 días de uso de Safari sin interacción con él** (`localStorage`, IndexedDB y service worker) **[C]**. Las apps añadidas a la pantalla de inicio llevan su propio contador y no deberían perder datos **[C]**. En un iPad del centro que se usa a diario para otras cosas, una sesión semanal del juego queda justo en el límite. Mitigaciones: instalar el juego en la pantalla de inicio, pedir `navigator.storage.persist()` (Safari lo concede por heurísticas, como estar instalada **[C]**), nube o copia en archivo. Hay que comprobarlo en un iPad real (P4).

### 5.4 Exportar e importar

- **Archivo** `.json` (descarga con `Blob`; restauración con `<input type="file">`), como la copia de seguridad de La Lupa. Es la vía segura.
- **Código para teclear: no es viable.** La partida sin diario comprimida con gzip ocupa 4,5 KB = **6.122 caracteres en base64 [M]**; tampoco cabe en un QR (máximo teórico de unos 2,9 KB binarios, **no verificado**).
- El «código» útil es otro: **alias + código de aula + clave del alumno** para bajar la partida de la nube en otro dispositivo.

### 5.5 Nube opcional con el protocolo 2

Se reutiliza tal cual: `app: "<juego>"`, lotes idempotentes, cola de referencias, confirmación solo con `{ ok: true }`, validación de lo que baja. Diferencias que impone un juego de gestión:

| Parte del estado | Cómo se sincroniza | Por qué |
|---|---|---|
| **Aprendizaje** (sesiones de actividades con `id`, agregados por generador, saber y criterio) | Fusión por `id`, como los resultados de La Lupa | Es acumulativo: dos dispositivos suman |
| **Ciudad** (recursos, edificios, obras) | Instantánea completa con contador `rev` y `dispositivo`; **gana la más reciente**, y si hay conflicto se pregunta («Hay un colegio más avanzado en la nube») | Dos colegios distintos no se pueden fusionar sin duplicar recursos |

- **Cuota de Apps Script:** 30 ejecuciones simultáneas por usuario **[C]**, y la aplicación web se ejecuta como la cuenta del maestro. Con 25 tabletas enviando al acabar la sesión se está en el límite: añadir un retardo aleatorio de 0-20 s antes de cada envío y enviar por lotes (ya lo hace la cola).
- Añadir al protocolo 2 un tipo `config` (el protocolo 1 de Multiplicópolis lo tenía: `GET ?type=config`) para que el maestro publique qué contenidos están activos (§10).
- Sigue pendiente todo lo que lista `NUBE.md` antes de usarlo con alumnado real.

### 5.6 Qué no sale nunca del dispositivo

| No sale nunca | Sale solo con la nube activada |
|---|---|
| Nombre real, n.º de lista de Séneca y la tabla alias↔lista | Alias, curso y grupo |
| Avatares o fotos del alumnado | Agregados por criterio y saber (aciertos, intentos, nota), fecha de cada sesión |
| Diario detallado de respuestas con sus tiempos | Instantánea de la partida |
| PIN del maestro, clave del alumno en claro | Minutos jugados por sesión |
| Cualquier texto libre | |

Y a ningún tercero: sin analítica, sin CDN, sin fuentes de Google (se sirven del repo, como en La Lupa), sin *cookies*.

---

## 6. Arquitectura del código sin build

### 6.1 Módulos ES frente a scripts clásicos

| | Scripts clásicos con espacio de nombres (lo que hay hoy) | Módulos ES nativos (`<script type="module">`) |
|---|---|---|
| Dependencias | Implícitas: el orden de los `<script>` en `index.html` y variables globales | Explícitas: cada archivo declara lo que importa |
| Contexto mínimo para Claude | Para entender un archivo hay que saber qué globales existen | Se lee el archivo y, si acaso, sus `import` |
| Pruebas en Node | Hay que simular los globales o concatenar | `import` directo del mismo archivo que usa el navegador **[M]** |
| Abrir `index.html` con doble clic (`file://`) | Funciona **[M]** | **No funciona** (CORS) **[M]** → siempre con `node .claude/serve.js`, que ya es la norma |
| Primera carga | 60 archivos a 100 ms de latencia: 1,15 s **[M]** | 60 módulos en 4 niveles: 1,27 s; con `<link rel="modulepreload">`: 1,15 s **[M]**. (Un único archivo: 0,22 s) |
| Compatibilidad | Total | iOS 11, Chrome 61, Firefox 60 **[C]** |

La medición se hizo con HTTP/1.1 (6 conexiones). GitHub Pages sirve por **HTTP/2** con `cache-control: max-age=600` **[M]**, así que la diferencia real es menor, y tras la primera visita el service worker lo sirve todo desde la caché.

**Decisión:** módulos ES. Detalles:

- **JSON:** `import … with { type: "json" }` no existe en iOS < 17.2 → en el navegador los datos se cargan con `fetch()` en un único `datos/cargar.js`. Los módulos puros **reciben los datos como parámetro** (`ponerAlDia(estado, ahora, datos)`), así las pruebas se los pasan sin cargador. En Node 22 el `import` de JSON con atributos sí funciona **[M]**.
- **Carga perezosa:** `import("./generadores/<dominio>/<id>.js")` solo cuando hace falta; el modo entrenamiento de un contenido carga un archivo.
- **Node sin `package.json`:** un `.js` con `import`/`export` se ejecuta como módulo por detección de sintaxis, activa sin opciones desde Node 22.7 **[C]** y comprobada en 22.23.5 **[M]**. La documentación recomienda declarar `"type"`; bastaría un `apps/<juego>/package.json` con `{ "private": true, "type": "module" }`, sin dependencias ni `npm install`. No es imprescindible hoy.
- `shared/sonido.js` sigue siendo un script clásico: se carga antes del módulo de entrada y se usa como `window.Sonido`.

### 6.2 Capas y reglas

| Capa | Carpeta | Puede usar | No puede usar |
|---|---|---|---|
| Núcleo | `nucleo/` | JS puro | DOM |
| Simulación | `sim/` | `nucleo/`, datos por parámetro | DOM, `Date.now`, `Math.random`, almacenamiento |
| Actividades (generar, corregir, visuales como cadena SVG) | `actividades/` | `nucleo/` | Lo mismo |
| Interfaz | `ui/` | Todo lo anterior + DOM | — |
| Nube | `nube/` | `nucleo/`, `fetch` | DOM (salvo avisos a través de eventos) |

Todo lo que no es `ui/` se prueba en Node. Es lo que permite que varias sesiones (o subagentes) trabajen a la vez: uno escribe generadores de medida y otro la economía sin tocar los mismos archivos.

### 6.3 Archivos pequeños y regla de «contexto mínimo»

- **Un generador por archivo** (30-80 líneas), con su `meta` dentro. Añadir un contenido = crear un archivo + su prueba. No hay un «registro» central que editar: `herramientas/catalogo.js` recorre la carpeta y escribe `datos/catalogo.json`.
- **Tope orientativo: 300 líneas por archivo** (`motor.js` y `nube.js` de La Lupa rondan las 470-480). Una prueba puede avisar si se supera.
- **`CLAUDE.md` del juego con el mapa por carpetas** y la receta «cómo añadir un generador / un edificio / una zona».
- **Datos fuera del código:** edificios, costes, tiempos, zonas, misiones y textos en `datos/*.json`. Equilibrar la economía no toca JS.
- **Validación como pruebas:** en vez de un validador en Python por banco (como en La Lupa), un `pruebas/datos.test.js` comprueba referencias cruzadas (cada edificio tiene arte, cada saber del catálogo existe en el currículo, costes positivos…). Un solo comando lo valida todo: `node --test`.
- Las herramientas de arte siguen en Python (necesitan Pillow, ya instalado).

---

## 7. Motor de actividades

### 7.1 Contrato (resumen; versión completa en §13)

`generar(semilla, nivel) → Actividad`, función pura. La actividad es **datos**, no HTML: enunciado, texto para leer en voz alta, representación (qué visual y con qué parámetros), tipo de entrada, respuesta esperada, distractores con el error que delatan, pistas y códigos del currículo. La interfaz decide cómo pintarla. Ventajas:

- **Reproducible:** `(generador, nivel, semilla)` identifica la actividad. El diario guarda solo eso (unos 90 bytes por respuesta **[M]**) y el maestro puede volver a ver el ejercicio exacto que falló un alumno.
- **Comprobable en masa:** propiedades sobre miles de semillas (§8).
- **Misma actividad en los dos modos:** en el modo normal da recursos o acelera; en entrenamiento se encadenan. El motor no sabe en cuál está.

### 7.2 Corrección tolerante

Prototipo `actividades/corregir.js` (26 líneas), 16 casos de prueba en verde **[M]**:

| Entrada del alumno | Respuesta esperada | Resultado |
|---|---|---|
| `3,5` · `3.50` | 3,5 | Correcto (coma o punto; ceros finales) |
| `1.250` · `1 250` | 1250 | Correcto (separador de millares) |
| `2/4` · `0,5` | 1/2 | Correcto (fracción equivalente; decimal equivalente) |
| `150 cm` · `1,5m` | 1,5 m | Correcto (convierte unidades de la misma magnitud) |
| `1,5` | 1,5 m con unidad obligatoria | Incorrecto, motivo `falta-unidad` |
| `1,5 kg` | 1,5 m | Incorrecto, motivo `unidad` |
| `250 cént` · `2,50 €` | 2,5 € | Correcto |
| `abc` · vacío | — | Motivo `formato`: **no cuenta como fallo**, se pide repetir |

- La corrección devuelve un **motivo** (`valor`, `unidad`, `falta-unidad`, `formato`) para dar una ayuda distinta en cada caso.
- Comparar con fracciones exactas (numerador y denominador enteros), no con decimales en coma flotante.
- La ambigüedad de `1.250` (¿mil doscientos cincuenta o uno coma dos cinco?) desaparece si la entrada es el teclado propio, que solo tiene coma decimal.
- Opciones por actividad: `exigirUnidad`, `irreducible`, `tolerancia` (para estimaciones).

### 7.3 Entradas

| Entrada | Cómo | Notas |
|---|---|---|
| **Teclado numérico propio** | Rejilla de `<button>` de 64 px o más, salida en un `<output aria-live>`; **sin `<input>`** | Evita el teclado del sistema (tapa media pantalla, cambia en cada dispositivo, autocorrige). Acepta también el teclado físico (cifras, coma, Intro, Retroceso). Probado con toques **[M]** |
| **Opciones** | 3-4 botones grandes | Los distractores vienen del generador, etiquetados con su error |
| **Arrastrar** | Pointer Events + `setPointerCapture` + `touch-action: none`; al soltar se mira en qué hueco cae el centro | Probado con eventos táctiles reales en vista de móvil y de tableta **[M]**. **Siempre con alternativa de dos toques** (tocar ficha, tocar destino): el arrastre preciso cuesta antes de los 9 años **[C]** y WCAG 2.2 (2.5.7) lo pide. No usar la API nativa de arrastrar de HTML5 (en táctil exige pulsación larga; **no verificado**) |
| **Marcar** | Tocar sobre el visual (un punto de la recta, celdas de la cuadrícula) | Delegación de eventos sobre atributos `data-*` del SVG |
| **Mover** | Girar las agujas del reloj, deslizar un punto | Con botones «+5 min / −5 min» como alternativa |

### 7.4 Visuales en SVG sin librerías

Prototipo `actividades/visuales.js`: **11 componentes en 55 líneas (8,3 KB)** — recta numérica, bloques de base 10, reloj analógico, barras de fracción, monedas y billetes, cuadrícula, geoplano, balanza, gráfico de barras, regla y matriz de puntos. Los 11 se pintan en 13-19 ms con CPU ÷6 (498 nodos SVG en total) **[M]**.

Patrón: **función pura `(opciones) → cadena SVG`** con `viewBox` propio, `role="img"` y `<title>`.

- Al ser cadenas, **se prueban en Node sin navegador** (instantáneas de texto) y se pueden incrustar en los imprimibles.
- Colores con `currentColor` y variables CSS, para alto contraste.
- Interacción aparte: el componente pone `data-valor` en cada marca o celda y `entradas/marcar.js` escucha.
- Visto en la captura **[M]**: el texto dentro del SVG **encoge con el `viewBox`**. Una recta de 0 a 20 en una tarjeta de 300 px deja las cifras en unos 7 px. Cada visual necesita una anchura mínima o un `viewBox` que se adapte al ancho real (menos marcas en móvil).
- Visto también: las barras de fracción distinguen las partes solo por color → añadir trama para daltonismo.
- Monedas y billetes dibujados en SVG esquemático (valor exacto, escalables), no fotos ni arte de GPT.

---

## 8. Pruebas sin npm

| Qué | Cómo | Resultado aquí |
|---|---|---|
| Ejecutor | `node --test` (estable desde Node 20 **[C]**); descubre solo `**/*.test.js` y `**/test/**` **[C]** | 23 pruebas en 0,25 s **[M]** |
| Ojo | `node --test pruebas/` (pasar una carpeta) **falla** en Node 22 con `MODULE_NOT_FOUND` **[M]** | Usar `node --test` sin argumentos o con un patrón entre comillas |
| Cobertura | `--experimental-test-coverage` (experimental **[C]**) | Funciona: tabla por archivo **[M]** |
| Reloj simulado | `mock.timers` simula también `Date` **[C]** | No hace falta: el reloj inyectable es más simple |
| Instantáneas | `--test-update-snapshots` (añadido en 22.3 **[C]**) | Útil para los SVG |

**Pruebas de los generadores (propiedades).** Para cada generador, cada nivel y miles de semillas: cumple el contrato; la respuesta es correcta (recalculada por otro camino); hay exactamente n opciones, distintas y con la correcta dentro; los números están en el rango del curso (hasta 9.999 en 2.º ciclo); la misma semilla da la misma actividad; el enunciado no supera un largo máximo.

> La primera ejecución cazó un fallo real de mi generador de ejemplo: **164 de 15.000 actividades (1,1 %) salían con 3 opciones en vez de 4** (por ejemplo, «10 × 1», donde varios distractores coincidían). Jugando a mano no se habría visto.

**Simulación de la economía en Node.** `herramientas/simular_economia.js`: un «alumno robot» con parámetros (minutos al día, % de aciertos, segundos por actividad) juega N días llamando a las mismas funciones de `sim/`. Salida: en qué día se desbloquea cada edificio, recursos parados por tope, momentos sin nada que hacer. Las cotas acordadas (por ejemplo, «primer edificio en menos de 3 minutos») se convierten en pruebas. Una semana simulada tarda milisegundos **[M]**.

**Recorrido con Playwright** (disponible en las sesiones en la nube; no se ejecuta en GitHub sin npm): crear perfil → construir → resolver una actividad → acelerar → recargar → sigue todo. En tres tamaños (360×760, 1366×650, 1920×1080), con `page.clock` para saltar esperas, captura por pantalla y tres auditorías automáticas: errores de consola, texto desbordado y **ningún `<button>` visible de menos de 64 px**.

**Pruebas de higiene** (búsquedas de texto dentro de `node --test`): nada de `Date.now`/`Math.random`/`document` fuera de `ui/`; ninguna característica de la columna «No» de §2.2; todos los archivos del juego están en la lista de precarga; ningún archivo supera el tope de líneas.

**Opcional:** una acción de GitHub que ejecute `node --test` en cada *push* no necesita npm.

---

## 9. PWA, rendimiento, accesibilidad

### 9.1 Sin internet

- Reutilizar `sw.js` de La Lupa cambiando el prefijo de caché. Un service worker por juego (ámbito `apps/<juego>/`).
- GitHub Pages guarda 10 minutos en caché (`max-age=600` **[M]**); la estrategia «primero la red con límite de 4 s» ya lo tiene en cuenta.
- **Lista de precarga generada** (`herramientas/lista_archivos.js` → `datos/archivos.json`).
- Botón «Descargar todo» en la zona del maestro, con progreso (ya existe el mensaje `precargar`).
- Límites de GitHub Pages: sitio de 1 GB como máximo y 100 GB al mes de ancho de banda (límite blando) **[C]**. Un aula de 25 que descarga 15 MB son 0,4 GB.

### 9.2 Peso de las imágenes

- **WebP** (iOS 14+). AVIF no (iOS 16).
- **Reducir al tamaño de uso al integrar.** Una parcela mide como mucho unos 260 px CSS; a densidad 2 bastan **512 px** de lado. Una imagen de 1024 px ocupa 4 MB decodificada en memoria; una de 512, 1 MB. Con 60 edificios visibles: 240 MB frente a 60 MB, y los Chromebook tienen 4 GB para todo.
- Presupuesto orientativo: edificios ≤ 60 KB, fondos de zona de 1600×900 ≤ 200 KB, total ≤ 15 MB. (La Lupa: mediana 130 KB a 1024 px **[M]**.)
- **Imágenes sueltas, no atlas.** Un atlas necesita un paso de empaquetado en cada entrega de GPT; con HTTP/2 y service worker no compensa.
- `loading="lazy"`, `decoding="async"` y `width`/`height` explícitos; cargar solo la imagen del nivel actual de cada edificio; precargar por zonas.

### 9.3 Accesibilidad

| Tema | Qué hacer | Base |
|---|---|---|
| Lectura en voz alta | Campo `lectura` en cada actividad («3 × 4» → «tres por cuatro»; «1/2» → «un medio»). Botón de escuchar solo si hay voz en español: `speechSynthesis.getVoices()` tras `voiceschanged`. **Nunca imprescindible** | En Firefox para Linux depende de Speech Dispatcher y puede no haber ninguna voz aunque esté instalado **[C]**; en Chromium *headless* de Linux: 0 voces **[M]**. La Lupa ya trata el sonido como extra opcional (`hayVoz()`) |
| Dislexia | Ajuste «texto cómodo»: cuerpo mayor, más espacio entre letras **y** entre palabras, interlineado 1,6, líneas cortas, alineado a la izquierda. **No hace falta una fuente especial** | OpenDyslexic no mejoró velocidad ni precisión frente a Arial (Wery y Diliberto, 2017); el espaciado sí ayuda en algunos estudios (Zorzi, 2012), con réplicas mixtas **[C, vía buscador]** |
| Daltonismo | Nunca solo color: acierto y error con icono y texto; recursos con forma propia; tramas en gráficos y fracciones | Práctica general (WCAG 1.4.1; de memoria) |
| Modo tranquilo | `ajustes.tranquilo`: sin cuentas atrás en las actividades, sin premio por rapidez, menos animación. Lo activa el maestro por perfil o por grupo | Los generadores no dependen del tiempo; la recompensa tampoco debe depender |
| Movimiento | Respetar `prefers-reduced-motion` | Ya existe `movimientoReducido()` |
| Sin táctil | Todo alcanzable con teclado (los `<button>` lo dan) y con un solo clic | Hay portátiles no táctiles (§2.1) |
| Tamaño | Todo en `rem`; un ajuste de tamaño base lo escala todo | — |

---

## 10. Zona del maestro: qué necesita técnicamente

| Necesidad | Solución | Límite que hay que conocer |
|---|---|---|
| Entrar | PIN local (guardado como resumen SHA-256 con sal, no en claro) | Es disuasorio, no seguridad: en una web estática todo está en el dispositivo |
| Identificar el aula | Código de aula (parte la hoja de cálculo por grupo) | No es una contraseña: el servidor acepta cualquiera (`NUBE.md`) |
| Limitar contenidos por grupo | `ajustesAula.contenidos`: generadores activos y nivel máximo por generador, elegidos sobre el árbol del currículo (sentido → subbloque → saber → generadores) | La economía no puede depender de un contenido concreto: el premio se normaliza por actividad |
| Repartir esa configuración | (a) Con nube: tipo `config` nuevo en el protocolo 2. (b) Sin nube: **enlace o QR con la configuración en el fragmento de la URL** (`…/#cfg=…`): el fragmento no viaja al servidor | (b) necesita que la configuración sea compacta (máscara de bits de los generadores activos); por probar (P10) |
| Ver el progreso por criterio | Cada respuesta suma en `criterios[codigo]` y `saberes[codigo]` del perfil; tabla alumno × criterio por trimestre | En una tableta solo están sus perfiles. Para ver la clase entera: nube, o **importar los archivos de resultados** de las demás tabletas (fusión por `id`) |
| Nota | Reutilizar la fórmula de La Lupa: aciertos al primer intento / intentos × 10 (mínimo 1), escala IN/SU/BI/NT/SB | Qué cuenta para nota (¿solo misiones evaluables?, ¿entrenamiento?) es decisión de Pablo |
| Exportar para Séneca | No hay importación oficial ni API. Lo realista: tabla por grupo y trimestre, alumnado **por n.º de lista**, una columna por criterio, nota entera de 1 a 10, y botón «copiar la columna de un criterio» | La tabla alias↔n.º de lista se queda en el dispositivo del maestro. Resumen de `docs/investigacion/seneca-exportacion.md` |
| Herramientas | «Descargar todo», copia de seguridad en archivo, modo revisión (todo abierto), panel de tiempo («+10 min»), contador de retrocesos de reloj | — |

---

## 11. Propuesta de árbol de carpetas

```
apps/<juego>/
├── CLAUDE.md  PLAN.md  BITACORA.md        mapa por carpetas y recetas · decisiones · contexto
├── index.html  manifest.webmanifest  sw.js  icono-*.png
├── package.json                            opcional: { "private": true, "type": "module" } (sin dependencias)
├── estilos/        base.css · ciudad.css · actividad.css · maestro.css
├── nucleo/         reloj.js · azar.js · almacen.js (guardar/cargar/sanear) · migraciones.js · eventos.js
├── sim/            economia.js · obras.js · misiones.js · recompensas.js        (sin DOM)
├── actividades/
│   ├── contrato.js · corregir.js · selector.js (qué toca: nivel y repaso)
│   ├── generadores/<dominio>/<id>.js     numeros/ calculo/ problemas/ medida/ geometria/ algebra/ datos/
│   ├── visuales/   recta.js · bloques.js · reloj.js · dinero.js · fracciones.js · cuadricula.js · balanza.js · grafico.js · regla.js
│   └── entradas/   teclado.js · opciones.js · arrastrar.js · marcar.js          (estas sí tocan DOM)
├── ui/             app.js (arranque) · perfiles.js · ciudad.js · panel.js · actividad.js · entrenamiento.js · voz.js
│   └── maestro/    entrada.js · contenidos.js · progreso.js · exportar.js · nube.js
├── nube/           cola.js · protocolo.js · validar.js
├── datos/          edificios.json · economia.json · zonas.json · misiones.json · textos.json · arte.json
│                   curriculo.json · catalogo.json · archivos.json                (los tres últimos, generados)
├── arte/           ENCARGO.md (generado) · entrega/ · *.webp
├── herramientas/   catalogo.js · curriculo.js · lista_archivos.js · simular_economia.js · jugar.js (Playwright)
│                   encargo_arte.py · integrar_arte.py
└── pruebas/        *.test.js · partidas/v1.json…
backend/apps-script/<juego>.gs              copia adaptada de la-lupa.gs (protocolo 2 + config)
```

## 12. Esquema del estado guardado

Claves de `localStorage` (prefijo `<juego>-`): `perfiles` (índice), `partida-<id>` y `partida-<id>-ant`, `aula` (ajustes del maestro), `nube-cola`, `nube-estado`, `sesion` (testigo de pestaña).

```jsonc
// <juego>-partida-<id>
{
  "v": 1,                                  // versión del esquema (migraciones)
  "id": "p_k3j9x2ab", "alias": "Lince-42", "curso": 3, "creado": 1795000000000,
  "rev": 128, "dispositivo": "d_7fa2",     // para la nube: gana la revisión más reciente
  "semilla": 123456789, "contador": 4311,  // semilla de la siguiente actividad = f(semilla, contador)
  "reloj": { "ultimo": 1795890000000, "maximo": 1795890000000, "retrocesos": 0 },
  "ciudad": {
    "recursos": { "tizas": 1234, "libros": 88 },
    "edificios": [ { "id": "e7", "tipo": "biblioteca", "parcela": "planta1-3", "nivel": 2,
                     "desde": 1795880000000, "obra": { "nivel": 3, "fin": 1795893600000 } } ],
    "habitantes": [ { "id": "h3", "tipo": "alumno", "en": "e7" } ],
    "misiones": [ { "id": "m-fracciones-1", "progreso": 3, "meta": 10 } ],
    "logros": [ "primera-obra" ]
  },
  "aprendizaje": {
    "dominio":   { "mult-tablas": { "nivel": 2, "ok": 143, "mal": 21, "racha": 4, "caja": 3, "prox": 12, "ult": 1795880000000 } },
    "saberes":   { "MAT.2.A.3.1": { "ok": 200, "mal": 30 } },
    "criterios": { "MAT.3.2.1": { "T1": { "ok": 40, "tot": 52 } } },          // por trimestre
    "sesiones":  [ { "id": "s_9d1", "fecha": "2027-01-11", "modo": "normal", "min": 18, "ok": 31, "tot": 38 } ],
    "diario":    [ { "t": 1795889990000, "g": "mult-tablas", "n": 2, "s": 839201, "ok": true, "ms": 6500, "pistas": 0 } ]  // últimas 300
  },
  "ajustes": { "voz": false, "textoComodo": false, "tranquilo": false }
}
```

`ciudad` se sincroniza como instantánea (gana la revisión más reciente); `aprendizaje.sesiones` se fusiona por `id`; `diario` no sale del dispositivo.

## 13. Contrato de actividad

```js
// actividades/generadores/calculo/mult-tablas.js
export const meta = {
  id: "mult-tablas",               // estable para siempre: va en partidas guardadas y en la nube
  nombre: "Tablas de multiplicar", dominio: "calculo",
  ciclo: 2, cursos: [3, 4],
  saberes: ["MAT.2.A.3.1"],        // códigos de datos/curriculo.json
  criterios: { 3: ["MAT.3.x.y"], 4: ["MAT.4.x.y"] },   // por curso; los asigna el diseño didáctico
  niveles: 3, entrada: "teclado", visuales: ["matriz"], segundos: 15    // «segundos» sirve para equilibrar la economía
};
export function generar(semilla, nivel) { /* pura: mismo par → misma actividad */ }
```

```jsonc
// Actividad (lo que devuelve generar)
{
  "id": "mult-tablas:2:839201", "gen": "mult-tablas", "nivel": 2, "semilla": 839201,
  "enunciado": "¿Cuánto es 6 × 7?",
  "lectura": "¿Cuánto es seis por siete?",                       // para la voz
  "representacion": { "tipo": "matriz", "filas": 6, "columnas": 7 },   // o null
  "entrada": { "tipo": "teclado", "decimales": false },          // opciones | teclado | arrastrar | marcar | mover
  "respuesta": { "tipo": "numero", "valor": 42 },                // + unidad, magnitud, exigirUnidad, irreducible, tolerancia
  "distractores": [ { "valor": 13, "error": "suma-en-vez-de-multiplicar" }, { "valor": 48, "error": "tabla-vecina" } ],
  "pistas": [ "Piensa en 6 filas de 7.", "6 × 7 es 6 × 5 más 6 × 2." ],
  "explicacion": "6 × 7 = 42",
  "saberes": [ "MAT.2.A.3.1" ], "criterios": [ "MAT.3.x.y" ]
}
```

```js
// actividades/corregir.js (común a todos; un generador puede aportar meta.corregir si lo necesita)
corregir(actividad, entradaDelAlumno) → { ok, motivo: null | "valor" | "unidad" | "falta-unidad" | "formato", error? }
```

Obligaciones de todo generador (las comprueban las pruebas): función pura; respuesta correcta; distractores distintos entre sí y de la respuesta; números dentro del rango del curso; `enunciado` sin HTML; `saberes` existentes en el currículo.

---

## 14. Prototipos técnicos para despejar riesgos (por orden)

| N.º | Prototipo | Criterio de éxito medible |
|---|---|---|
| P1 | **Prueba de arte**: 6 edificios × 3 niveles pedidos a ChatGPT en estilo «pegatina frontal» y los mismos en isométrico 2:1, colocados en una lámina real | Frontal: ≥ 80 % aceptadas a la primera. Isométrico: se anota el %; si < 60 %, se descarta el plan (b) |
| P2 | **Lámina en dispositivos reales** del centro (el Chromebook o la tableta más floja, un móvil y la pizarra): 1 zona con 8 parcelas, panel y barra de recursos | Sin desplazamiento horizontal a 360 px; todo visible a 1366×620; ningún control < 12 mm; respuesta al toque < 100 ms; 10 alumnos de 3.º construyen algo sin ayuda |
| P3 | **Reloj + guardado**: `ponerAlDia`, migración v1→v2, dos pestañas, cierre brusco | 0 partidas perdidas en 50 recargas forzadas con Playwright; pruebas de reloj atrasado y adelantado en verde |
| P4 | **Persistencia en iPad/iPhone**: jugar, usar Safari 8 días sin abrir el juego y volver; repetir instalada en la pantalla de inicio | Saber con certeza si se borra; si se borra, aviso de «instálala» + recordatorio de copia |
| P5 | **Motor de actividades**: 5 generadores de 5 dominios con las 4 entradas y 4 visuales | 5.000 semillas × nivel por generador en < 2 s y 0 fallos; 10 alumnos completan 10 actividades sin ayuda con el teclado propio |
| P6 | **Economía simulada** con el robot | Las cotas que fije el diseño (primer edificio en < 3 min; siempre hay algo asequible en una sesión de 20 min; sin recursos muertos) pasan como pruebas |
| P7 | **Nube real**: desplegar el `.gs` en una cuenta de pruebas y hacer la lista de `NUBE.md` | «Probar conexión» ✔; 25 pestañas a la vez → 0 pendientes en < 2 min; reenviar todo dos veces → 0 filas nuevas |
| P8 | **Carga y sin conexión** en la wifi del centro | Primera carga interactiva en < 3 s con ≤ 1,5 MB; segunda carga en modo avión completa; descarga total ≤ 15 MB |
| P9 | **Voz**: tabla de dispositivos del centro × «¿hay voz en español?» | Decidir con datos si el botón de escuchar se enseña por defecto |
| P10 | **Configuración por enlace/QR** sin nube | Una configuración de 150 generadores cabe en ≤ 300 caracteres y una tableta la aplica al abrir el enlace |

---

## Implicaciones para el juego

1. **Hacer** el colegio como lámina por zonas con parcelas fijas en DOM (plan A); guardar en el estado `parcela` por identificador y la geometría en `datos/zonas.json`, para poder cambiar de vista sin migrar partidas.
2. **Evitar** el canvas isométrico: 7-8 fps con CPU ÷6 frente a 60 del DOM en la prueba, toques de 5,6 × 2,8 mm en móvil y máxima exigencia de coherencia al arte.
3. **No reutilizar** el escenario fijo de 1280×720 de La Lupa para las pantallas de gestión (escala 0,28 en móvil vertical); usar maquetación adaptable con dos disposiciones.
4. **Diseñar para 1366×620 apaisado y 360×760 vertical** como mínimos, con controles ≥ 64 px (12 mm) y acciones principales ≥ 104 px (20 mm); en pizarra, controles en la mitad inferior.
5. **Todo utilizable sin táctil** (ratón y teclado): hay portátiles no táctiles en la dotación.
6. **Simular por marcas de tiempo** con `ponerAlDia(estado, ahora, datos)` pura, tope de ausencia y tope de almacén; el temporizador solo refresca la interfaz.
7. **Reloj y azar siempre inyectados**; prohibir `Date.now`/`Math.random`/DOM fuera de `ui/` con una prueba.
8. **Frente al cambio de reloj:** intervalos negativos = 0, marca de agua, contador de retrocesos visible al maestro y, sobre todo, que lo valioso solo salga de las actividades. No invertir en más.
9. **Guardar en `localStorage`** una clave por perfil, con versión, migraciones, saneado, dos generaciones, guardado en `pagehide` y diario limitado a 300 respuestas.
10. **Separar en el estado `ciudad` y `aprendizaje`**: la primera se sincroniza como instantánea (gana la más reciente), el segundo se fusiona por `id`.
11. **Copia en archivo sí; código para teclear no** (6.122 caracteres). El «código» es alias + aula + clave del alumno contra la nube.
12. **Avisar en iPad/iPhone** de que se instale en la pantalla de inicio y pedir `storage.persist()`, hasta que P4 aclare el borrado a los 7 días.
13. **Módulos ES nativos**, un generador por archivo, tope de unas 300 líneas, datos en JSON, `CLAUDE.md` con mapa y recetas. Los JSON se cargan con `fetch`, nunca con `import … with`.
14. **Escribir contra el suelo iOS 15.8 / Chrome 109 / Firefox 115**: sin anidado de CSS, sin *container queries*, sin `toSorted`, sin AVIF, sin Wake Lock; una prueba lo vigila.
15. **Un contrato único de actividad** (§13) con `semilla`, `lectura`, distractores etiquetados con su error y códigos de saberes y criterios; el diario guarda solo `(generador, nivel, semilla)`.
16. **Corrección tolerante centralizada** con motivo; el error de formato no cuenta como fallo.
17. **Teclado numérico propio sin `<input>`** y arrastre con Pointer Events **siempre con alternativa de dos toques**.
18. **Visuales como funciones puras que devuelven SVG**, con anchura mínima por componente y sin depender solo del color.
19. **`node --test` como única orden de validación**: propiedades de generadores (miles de semillas), economía simulada, validación de datos e higiene del código. Recorrido con Playwright en tres tamaños con auditoría de tamaño de botones.
20. **Arte:** reducir a 512 px (edificios) al integrar, WebP, imágenes sueltas, solo el nivel actual en memoria; presupuesto total ≤ 15 MB.
21. **Service worker de La Lupa** con lista de precarga generada por script.
22. **Voz, sonido y cronómetros siempre opcionales**; «texto cómodo» por espaciado, no por fuente especial; modo tranquilo como ajuste por perfil.
23. **Zona del maestro:** contenidos activos sobre el árbol del currículo, progreso por criterio y trimestre, exportación «para Séneca» por n.º de lista (la tabla alias↔lista no sale del dispositivo), importación de resultados de otras tabletas para quien no use la nube.
24. **No usar la nube con alumnado real** hasta completar P7 y lo pendiente de `NUBE.md` (clave por alumno, clave de aula, cuenta del centro); añadir retardo aleatorio a los envíos por la cuota de 30 ejecuciones simultáneas.
25. **Orden de trabajo:** P1 (arte) y P2 (lámina en dispositivos reales) antes de cerrar el diseño visual; P3, P5 y P6 en paralelo, porque no dependen del arte.

## Dudas abiertas para Pablo

1. **¿Qué dispositivos hay exactamente en tu centro** (modelo, sistema y navegador) y cuáles se comparten entre grupos? En especial: ¿hay iPads (y de qué año) o tabletas Android? De eso depende el suelo de compatibilidad y la urgencia de P4.
2. **¿Te vale el colegio como lámina por zonas con huecos fijos** (recomendado), o es importante para ti que el alumno coloque los edificios donde quiera en un mapa (plan B, más arte y más código)?
3. **¿La nube es imprescindible desde el principio?** Sin ella, lo empezado en clase no se puede continuar en casa, y ver a toda la clase exige importar archivos de cada tableta. Con ella, hay que resolver antes la cuenta de Google del centro y la clave por alumno.
4. **¿Un colegio por alumno, o también un «colegio de la clase» compartido** en la pizarra? El segundo cambia el guardado (un estado común al que contribuyen todos).
5. **¿Qué cuenta para la nota por criterio:** todo lo que se responde, solo ciertas misiones evaluables o solo el entrenamiento? Y si lo jugado en casa cuenta igual que lo de clase.
6. **¿Aceptas un `package.json` sin dependencias** (solo para decirle a Node que los archivos son módulos)? No instala nada, pero roza la regla «nada de npm». Hoy funciona también sin él.
7. **Nombre y carpeta del juego** (`apps/<juego>/`, prefijo de `localStorage` y `app` de la nube): conviene fijarlos antes del primer guardado, porque cambiarlos después obliga a migrar.

## Fuentes

**Repo y normativa (leídos en esta sesión):** `CLAUDE.md`, `apps/README.md`, `shared/README.md`, `backend/README.md`, `apps/la-lupa/CLAUDE.md`, `apps/la-lupa/NUBE.md`, `apps/la-lupa/sw.js`, fragmentos de `motor.js` y `nube.js`, `.claude/serve.js`, resumen de `docs/investigacion/seneca-exportacion.md`, y `datos/curriculo-primaria-andalucia.json` del repo de normativa.

**Dispositivos de los centros**
- Catálogo de dispositivos #EcoDigEdu (Junta de Andalucía): https://www.juntadeandalucia.es/educacion/eaprendizaje/equipamiento-tecnologico/ecodigedu/actuacion-1-dispositivos/
- Actuación 2, Aulas Digitales Interactivas: https://www.juntadeandalucia.es/educacion/eaprendizaje/?p=9777
- Guía del formulario ADI (solo vía buscador): https://blogsaverroes.juntadeandalucia.es/aprendiendotde/files/2022/12/Guia-Formulario-ADI.pdf
- Puesto Educativo en el Hogar, nota de prensa (vía buscador): https://digital.gob.es/comunicacion/notas-prensa/secretaria-digitalizacion-e-inteligencia-artificial/2021/02/210209_np_educadigital
- Guadalinex Edu, centro de software (vía buscador): https://www.juntadeandalucia.es/educacion/cga/mediawiki/index.php/Guadalinex_Edu_Next_y_Slim._Centro_de_Software
- Versión máxima de iPadOS por modelo (EveryMac): https://everymac.com/systems/by_capability/maximum-ipados-supported-by-all-ipad.html

**Compatibilidad de navegadores**
- Datos de caniuse (JSON por característica): https://github.com/Fyrd/caniuse/tree/main/features-json
- MDN Browser Compat Data: https://github.com/mdn/browser-compat-data
- Atributos de importación y módulos JSON: https://developer.mozilla.org/docs/Web/JavaScript/Reference/Statements/import/with · https://web.dev/blog/json-imports-baseline-newly-available

**Tiempo, almacenamiento y PWA**
- Limitación de temporizadores en Chrome 88: https://developer.chrome.com/blog/timer-throttling-in-chrome-88
- Pestañas en segundo plano en Chrome: https://developer.chrome.com/blog/background_tabs
- WebKit, límite de 7 días para el almacenamiento escribible por script: https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/
- WebKit, política de almacenamiento (cuotas, `persist()`): https://webkit.org/blog/14403/updates-to-storage-policy/
- web.dev, almacenamiento para la web: https://web.dev/articles/storage-for-the-web
- Límites de GitHub Pages: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- Cuotas de Google Apps Script: https://developers.google.com/apps-script/guides/services/quotas

**Node**
- Ejecutor de pruebas de Node 22: https://nodejs.org/docs/latest-v22.x/api/test.html
- Detección de sintaxis de módulos: https://nodejs.org/docs/latest-v22.x/api/packages.html

**Usabilidad infantil y accesibilidad**
- NN/g, desarrollo físico y diseño para niños: https://www.nngroup.com/articles/children-ux-physical-development/
- Tamaño de objetivo táctil en Android: https://support.google.com/accessibility/android/answer/7101858
- WCAG 2.2 (2.5.7 arrastre, 2.5.8 tamaño del objetivo; citado de memoria): https://www.w3.org/TR/WCAG22/
- Mozilla, Speech Dispatcher para la síntesis de voz en Linux: https://support.mozilla.org/en-US/kb/speechd-setup
- Zorzi et al. (2012), espaciado entre letras y dislexia: https://pubmed.ncbi.nlm.nih.gov/22665803/
- Revisión sobre fuentes para dislexia (Galliussi et al., 2020): https://pmc.ncbi.nlm.nih.gov/articles/PMC7188700
- Fuente Dyslexie y espaciado: https://pubmed.ncbi.nlm.nih.gov/27194598/

**Arte generado con IA (orientativo, sin evaluación rigurosa)**
- Foro de OpenAI, hojas de *sprites*: https://community.openai.com/t/developing-sprite-sheets-with-gpt-image-2/1379831
- Foro de OpenAI, fondos transparentes: https://community.openai.com/t/having-trouble-getting-transparent-backgrounds-in-chatgpt-images/1380143
