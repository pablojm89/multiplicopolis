# Currículo de Matemáticas del 2.º ciclo (3.º y 4.º) en Andalucía: mapa operativo para el juego de gestión

**Resumen (conclusión):** El currículo vigente en 2026-27 es el Anexo II de la Orden de 30 de mayo de 2023 (la Orden de 31-8-2026 no lo toca). El 2.º ciclo tiene **68 saberes básicos** (no 80: A 21, B 8, C 12, D 8, E 9, F 10), **8 competencias específicas** y **33 criterios** (16 en 3.º y 17 en 4.º, porque el 2.3 solo existe en 4.º). De los 68 saberes, **44 se pueden trabajar con actividades totalmente autocorregibles, 16 solo en parte y 8 (casi todo el bloque F) necesitan al maestro o al grupo**. Los códigos oficiales son demasiado gruesos para el modo entrenamiento (un solo saber, MAT.2.A.3.4, cubre las cuatro operaciones), así que el juego necesita una capa propia de habilidades finas enlazada a saberes y criterios. Se proponen 12 dominios de contenido más una capa transversal de equipo, y un «perfil de ciclo» con una veintena de parámetros (tope numérico 999 → 9999 → sin tope; fracciones; decimales; unidades; figuras; estadística; probabilidad) que permite bajar a 1.er ciclo y subir a 3.º sin rehacer el motor.

Fecha de la comprobación: 28-11-2026. Todo lo que no lleva la marca «(no verificado)» se ha contrastado con el JSON del repo de normativa, con el PDF oficial del BOJA o con la fuente que se cita.

---

## 1. Norma, vigencia, horario y evaluación

| Norma | Qué aporta al juego | Estado comprobado |
|---|---|---|
| **Orden de 30 de mayo de 2023** (BOJA núm. 104, de 2-6-2023), Anexo II, págs. 136-161 del PDF | Competencias específicas, criterios por curso (letra a = 3.º, b = 4.º), saberes por ciclo y vinculación criterio-saberes | Vigente. Es la fuente de los datos del repo de normativa |
| **Orden de 31 de agosto de 2026** (BOJA núm. 168, complementario 3) | Su art. 5 modifica los arts. 6.3, 8.2, 13.2, 16.1, 16.3, 29.1 y 33.1 de la Orden de 2023. **No modifica el Anexo II** (currículo) | Leída en el BOJA. El nuevo art. 8.2 ya no fija sesiones de 60 minutos: solo exige respetar el horario mínimo por área |
| **Real Decreto 157/2022** (BOE-A-2022-3296) | Enseñanzas mínimas estatales: criterios por ciclo (sin a/b) y saberes sin código | Comparado línea a línea con el 2.º ciclo andaluz (ver apartado 5) |
| **Instrucciones de 18 de junio de 2024** de la Viceconsejería, sobre fomento del razonamiento matemático | Tiempo semanal para retos y problemas, pasos heurísticos, rutina de cálculo mental | Leídas en PDF. Su vigencia para 2026-27 es **(no verificado)**: las instrucciones cambian cada curso |
| **Instrucciones de 30 de enero de 2025** (evaluación de diagnóstico 2024-25) | En 4.º de Primaria se evalúan las **CE 1 a 6** de Matemáticas, en papel | Leídas. Las del curso 2025-26 y 2026-27 **(no verificado)** |

**Horario** (Anexo I de la Orden; `datos/horario-primaria.yaml`): Matemáticas tiene **5 h semanales en 1.º, 2.º, 3.º y 4.º**, 4,5 h en 5.º y 4 h en 6.º. En 2.º ciclo son unas 175 h por curso (estimación propia: 5 h × 35 semanas).

**Tiempos que el juego puede ocupar** (Instrucciones de 18-6-2024, instrucción quinta.5 e instrucción cuarta, letras a y f):
- Retos y problemas: «cada semana se establecerá un tiempo definido en el horario [...] deberá distribuirse en **tres días distintos con una duración de, al menos, 30 minutos cada uno**».
- Cálculo mental: integrado en la programación «o bien asignando un tiempo fijo, **al menos dos o tres veces por semana a modo de rutina**».
- Secuencia sugerida para cada tipo nuevo de problema (cuarta.a): «planteamiento oral», «abordaje manipulativo», «representación gráfica» y, por último, «trabajo simbólico y algorítmico».
- Pasos heurísticos sugeridos para Primaria (4.4): situación cercana → comprensión y representación (datos necesarios y descartables, pregunta) → elección de estrategia (analogía, ensayo-error, resolución inversa, tanteo, descomposición) → ejecución → uso sistemático de colores → comprobación de la corrección y la coherencia → reflexión y comunicación oral o escrita.
- Código de colores que las instrucciones ponen como ejemplo y piden mantener toda la etapa: **unidades en azul, decenas en rojo, centenas en verde, unidades de millar en negro**.

**Evaluación** (Orden de 2023, arts. 9, 10, 12 y 14):
- Los referentes son los **criterios de evaluación**; con ellos se mide el grado de consecución de cada competencia específica (art. 9.1).
- Los criterios «han de ser medibles» con «mecanismos objetivos de observación» (art. 10.2) y, dentro de una misma competencia, **todos valen lo mismo** (art. 10.5).
- Se usan instrumentos variados (cuestionarios, formularios, pruebas, rúbricas, escalas de observación, portfolios…) y «se fomentarán los procesos de coevaluación, evaluación entre iguales, así como la autoevaluación» (art. 10.4).
- Calificaciones: IN (1-4), SU (5), BI (6), NT (7-8), SB (9-10) (art. 12.5 y 12.6). La evaluación inicial nunca puede ser solo una prueba objetiva (art. 11.1).
- 4.º hace evaluación de diagnóstico, sin efectos académicos (art. 14).
- Los equipos de ciclo concretan en la programación «la adecuación de los saberes básicos y de su vinculación con dichos criterios» (art. 2.4): la vinculación oficial es el punto de partida, y el centro puede afinarla.

---

## 2. Cómo se leen los datos del repo de normativa

Archivo: `/home/user/normativa-primaria-andalucia/datos/curriculo-primaria-andalucia.json` (700 KB, 7 áreas). La parte de Matemáticas pesa 112 KB (92 KB sin la introducción).

```text
raiz = { "matematicas": AREA, "lengua-castellana": AREA, ... }        (clave = slug del área)
AREA = {
  "area": "Matemáticas", "sigla": "MAT", "paginas_pdf": [136, 161],
  "introduccion": [párrafo, ...],
  "saberes_basicos": { "1"|"2"|"3" (ciclo): [ BLOQUE, ... ] },
  "ciclos":          { "1"|"2"|"3" (ciclo): { "cursos": [3, 4],
                        "competencias_especificas": [ {numero, texto, descriptores: ["STEM1", ...]} ],
                        "criterios": [ CRITERIO, ... ] } }
}
BLOQUE   = { "letra": "A", "titulo": "Sentido numérico.", "subbloques": [ SUBBLOQUE ] }
SUBBLOQUE= { "codigo": "MAT.2.A.3", "titulo": "Sentido de las operaciones.", "saberes": [ {codigo: "MAT.2.A.3.3", texto} ] }
CRITERIO = { "codigo": "MAT.3.6.2", "codigo_orden": "6.2.a", "curso": 3, "competencia_especifica": 6,
             "texto": "...", "saberes": ["MAT.2.A.2.3", "MAT.2.A.3.3", ...] }
```

```python
import json
mat = json.load(open('datos/curriculo-primaria-andalucia.json'))['matematicas']
saberes   = {s['codigo']: s['texto'] for b in mat['saberes_basicos']['2'] for sb in b['subbloques'] for s in sb['saberes']}
criterios = mat['ciclos']['2']['criterios']                      # 33 entradas: 16 de 3.º y 17 de 4.º
de_tercero = [c for c in criterios if c['curso'] == 3]
por_saber  = lambda cod: [c['codigo'] for c in criterios if cod in c['saberes']]   # saber → criterios
```

```js
// En el juego (web estática): cargar un extracto ya recortado, no los 700 KB
const mat = await (await fetch('datos/curriculo-mat.json')).json();
const criteriosDe = (curso, saber) => mat.criterios.filter(c => c.curso === curso && c.saberes.includes(saber));
```

**Trampas comprobadas** (importan porque el juego etiquetará con estos códigos):

1. **El segundo segmento no significa lo mismo.** En los saberes es el **ciclo** (`MAT.2.A.1.1` = saber del 2.º ciclo). En los criterios es el **curso** (`MAT.3.6.2` = 3.º, CE 6, criterio 2). Los criterios del 2.º ciclo son `MAT.3.*` y `MAT.4.*`; `MAT.2.1.1` es un criterio de **2.º curso** (1.er ciclo). Se distinguen porque el saber lleva letra.
2. `codigo` de los criterios es un **identificador propio del repo de normativa** (así lo dice `herramientas/extraer_curriculo.py`). El oficial es `codigo_orden` (`6.2.a`). Qué código muestra Séneca: **(no verificado)**.
3. **El criterio 2.3 no existe en 3.º.** En el PDF la celda de 3.º está vacía; solo hay `2.3.b` (`MAT.4.2.3`). En 1.er y 3.er ciclo sí hay 2.3 en los dos cursos.
4. La lista de saberes vinculados es **idéntica en 3.º y en 4.º** para cada criterio: lo que cambia entre cursos es el verbo del criterio, no el contenido.
5. **Dos saberes del 2.º ciclo no están vinculados a ningún criterio**: `MAT.2.A.2.6` (explicación del proceso) y `MAT.2.F.2.7` (proyectos ODS). En 3.er ciclo pasa con `MAT.3.A.4.4` (divisibilidad) y `MAT.3.C.2.2` (coordenadas). En 1.er ciclo, con ninguno.
6. Cinco saberes están en **más de un criterio**: A.2.5 (2.2 y, en 4.º, 2.3), A.2.7 (2.2, 6.1 y, en 4.º, 2.3), A.3.2 (2.1 y 4.2), A.3.4 (1.2 y 4.2) y D.4.2 (4.1 y 4.2).
7. La vinculación oficial es a veces poco intuitiva: las tablas de multiplicar (A.3.3) cuelgan del 6.2 (explicar), los ordinales (A.2.7) del 2.2, el 2.3 y el 6.1, y el dinero (A.5.1) del 1.1. No es un mapa didáctico: una actividad puede evidenciar un criterio distinto del que la Orden asocia a su saber.
8. Ruido de extracción: el texto de `MAT.5.8.2` y `MAT.6.8.2` (3.er ciclo) termina con una ristra de «✓». En el 2.º ciclo no se ha detectado ruido.

---

## 3. Competencias específicas y criterios: 3.º frente a 4.º y evidencias

Las 8 competencias específicas (CE) son las mismas en toda la etapa: 1 interpretar situaciones, 2 resolver problemas, 3 conjeturar y plantear problemas, 4 pensamiento computacional, 5 conexiones, 6 comunicar y representar, 7 destrezas personales y emociones, 8 destrezas sociales y equipo. **La evaluación de diagnóstico de 4.º mide las CE 1 a 6.**

| Crit. | En 3.º (a) | Qué añade 4.º (b) | Saberes vinculados | Evidencia que puede recoger el juego |
|---|---|---|---|---|
| 1.1 | Reconocer problemas cotidianos, comprender las preguntas y **comenzar a** interpretar mensajes verbales, escritos o visuales | Reconocer **e interpretar** los problemas y los mensajes | A.2.1, A.3.1, A.5.1, D.2.1 | Aciertos en la fase «comprender» (marcar datos y pregunta, qué se pide), por formato del mensaje: texto, imagen, tabla, tique, cartel |
| 1.2 | **Comprender y comenzar a producir** representaciones con manipulativos, esquemas o diagramas | **Producir** las representaciones | A.3.4, A.4.2 | 3.º: elegir el esquema que representa el problema. 4.º: construirlo (modelo de barras, recta, matriz, tabla) |
| 2.1 | **Comenzar a** comparar y emplear estrategias, de forma pautada, implicándose | Comparar y emplear, **tomando decisiones** | A.3.2, A.3.5, C.4.1, C.4.2 | Mismo problema resuelto por dos caminos; elección razonada entre dos estrategias; permanencia en la tarea |
| 2.2 | Obtener soluciones con una estrategia conocida, manipulando y **tanteando analogías sencillas** | Manipulando, tanteando **y realizando analogías** | A.1.1, A.2.2, A.2.5, A.2.7, A.3.7 | Tasa de acierto en problemas por tipo y nivel; número de intentos; problema análogo resuelto tras un modelo |
| 2.3 | **No existe en 3.º** | Demostrar y describir la corrección matemática y la coherencia con el contexto, argumentando | A.2.5, A.2.7 | Fase «comprobar»: prueba de la operación, «¿tiene sentido este resultado?», corregir soluciones ajenas. El argumento escrito lo valida el maestro |
| 3.1 | Realizar y **comenzar a** analizar conjeturas, ordenando ideas | Realizar y analizar, **argumentando conclusiones** | A.3.8, E.2.1, E.2.2, E.2.3, E.3.1 | «Siempre, a veces, nunca»; contraejemplos; predicción y simulación de azar; conclusión que los datos permiten |
| 3.2 | **Ejemplificar** problemas, comenzando a plantear preguntas | **Dar ejemplos**, plantear preguntas y comenzar a argumentar | A.3.6, A.4.3, B.1.1, D.2.2 | Inventar problemas con piezas; elegir o escribir la pregunta para unos datos; problema libre validado por el maestro |
| 4.1 | **Comenzar a** automatizar situaciones paso a paso con pensamiento computacional, en formato digital | Automatizar **definiendo la actividad o rutina** | B.2.2, C.1.4, C.2.3, D.4.1, D.4.2 | Programas correctos con flechas o bloques, uso de bucles, depuración. 4.º: ordenar y nombrar los pasos de una rutina |
| 4.2 | **Iniciarse** en el manejo de herramientas adecuadas | **Emplear herramientas tecnológicas** adecuadas | A.3.2, A.3.4, D.4.2 | Registro de uso pertinente de las herramientas del juego (calculadora, regla, recta, bloc) según el reto |
| 5.1 | **Comenzar a** conectar elementos matemáticos, iniciando su aplicación en el contexto cotidiano | Conectar **resolviendo situaciones** en su contexto | B.2.1, B.3.1, B.3.2, B.3.3, C.1.1, C.1.2, C.1.3, C.4.3 | Retos mixtos (medida + cálculo, geometría + medida); decisiones de gestión que exigen medir, estimar y calcular |
| 5.2 | **Comenzar a identificar** situaciones e interpretar información gráfica | Identificar **e interpretar**, y su relación con el contexto | B.1.2, B.1.3, C.2.1, C.2.2, C.3.1, C.3.2 | Lectura de información gráfica real: planos, horarios, relojes, folletos, azulejos |
| 6.1 | Reconocer el lenguaje matemático y usar la terminología **de forma oral** | Además **comprender** los mensajes y expresarse **de forma oral y escrita** | A.4.1, A.2.8, A.2.4, A.2.7, D.1.1, D.3.1, D.3.2, D.3.3 | Vocabulario y símbolos (=, ≠, <, >, fracciones, ordinales, romanos). 4.º: respuesta escrita, no solo elegida |
| 6.2 | **Comenzar a** analizar y explicar ideas, pasos y resultados con lenguaje **verbal** | Analizar y explicar con lenguaje **verbal y gráfico** | A.2.3, A.3.3, E.1.1, E.1.2, E.1.3, E.1.4, E.1.5 | Ordenar pasos, elegir la explicación, construir el gráfico o la tabla que comunica un resultado. La explicación libre, al maestro |
| 7.1 | Reconocer y **comenzar a** identificar emociones; pedir ayuda solo cuando sea necesario | Reconocer e identificar, **desarrollando** autoconfianza, perseverancia y control | F.1.1, F.1.3 | Indicadores de proceso, nunca nota automática: pista pedida tras intento propio, reintentos, autoevaluación opcional |
| 7.2 | Actitudes positivas (esfuerzo, flexibilidad), el error como oportunidad | Actitudes positivas **y colaborativas** | F.1.2 | Persistencia tras el error, mejora respecto a sí mismo, retos aceptados; autoevaluación |
| 8.1 | Participar y **comenzar a** colaborar respetuosamente en equipo | Participar y colaborar **activa y** respetuosamente | F.2.1, F.2.2, F.2.3, F.2.4 | Registro de participación en retos de equipo, coevaluación y rúbrica del maestro |
| 8.2 | **Adoptar alguna decisión** en el reparto de tareas; escucha activa | **Participar en el reparto asumiendo** responsabilidades; comunicación efectiva | F.2.5, F.2.6 | Rol asignado y cumplido en retos de equipo, aportación a la meta común; valoración del maestro |

Lectura práctica: **de 3.º a 4.º no cambia el contenido, cambia la autonomía** («comenzar a…» frente a hacerlo; elegir frente a producir; oral frente a oral y escrito). El mismo banco de actividades sirve a los dos cursos si cada una tiene variante guiada (3.º) y variante de producción (4.º).

---

## 4. Los 68 saberes básicos del 2.º ciclo y cómo se juegan

Columna «Corrección»: **AUTO** = el juego corrige solo. **PARCIAL** = hay una parte autocorregible y otra que necesita libreta, pareja, equipo o maestro. **NO AUTO** = no se puede puntuar en pantalla; se da la alternativa. Columna «Criterios»: códigos de la Orden sin letra (valen para 3.º y 4.º). Columna «Dominio»: dominio primario del apartado 7 y, entre paréntesis, los que también lo tocan. Los códigos se muestran sin el prefijo `MAT.2.`.

**A. Sentido numérico** (21 saberes)

| Código | Saber (resumido) | Criterios | Corrección | Cómo se juega | Dominio |
|---|---|---|---|---|---|
| A.1.1 | Conteo y recuento sistemático adaptado al tamaño del número, hasta 9999 | 2.2 | AUTO | Inventario: contar colecciones agrupadas en cajas de 1000/100/10/1 · series de saltos (de 10 en 10, de 100 en 100, de 250 en 250) con hueco · recuento en cuadrícula | NUM (+DAT) |
| A.2.1 | Orden de magnitud: decenas, centenas y millares (valor posicional) | 1.1 | AUTO | Bloques base 10 y ábaco (¿cuánto vale el 4 en 3.427?) · canjes 10 D = 1 C · redondear a la D/C/UM más cercana en la recta | NUM (+CAL) |
| A.2.2 | Estimaciones y aproximaciones razonadas de cantidades en problemas | 2.2 | AUTO | «¿Llega o no llega?»: estimar el resultado antes de calcular (deslizador con tolerancia) · elegir la mejor aproximación entre 3 · redondear precios para saber si alcanza el presupuesto | CAL (+NUM, DIN, PRO) |
| A.2.3 | Leer, representar (recta numérica, materiales), componer y descomponer naturales hasta 9999 | 6.2 | AUTO | Colocar un número en la recta · escribir con cifras lo dictado/escrito con letras · descomponer de varias formas (3000+400+20+5; 34 C + 25 U) · emparejar representaciones | NUM |
| A.2.4 | Fracciones propias con denominador hasta 12 en contextos cotidianos | 6.1 | AUTO | Colorear/partir figuras y colecciones (3/8 de la bandeja) · nombrar la fracción representada · emparejar fracción-dibujo-lectura · fracción de una cantidad sencilla (1/4 de 12) | FRA |
| A.2.5 | Comprobar el resultado con la prueba de las operaciones | 2.2, 2.3 (solo 4.º) | AUTO | «Revisa la cuenta»: detectar si una operación resuelta está bien usando la inversa (prueba de la resta, D = d × c + r) · completar la prueba con hueco · encontrar el paso erróneo | PRO (+CAL, DIV) |
| A.2.6 | Explicar el proceso de resolución y el resultado (sin criterio vinculado en la Orden) | — (ninguno) | PARCIAL | Auto: ordenar los pasos de una resolución, elegir la frase-respuesta correcta con su unidad. No auto: explicación oral o en la libreta («cuéntaselo a tu pareja»); el maestro valida con un clic | PRO |
| A.2.7 | Ordinales hasta el 99.º en contextos reales | 2.2, 2.3 (solo 4.º), 6.1 | AUTO | Emparejar 23.º con «vigésimo tercero» · ordenar la fila/podio/plantas del edificio · «¿quién llega el 12.º?» | NUM |
| A.2.8 | Reconocer números romanos en la vida cotidiana (Patrimonio Cultural Andaluz) | 6.1 | AUTO | Leer relojes, siglos, capítulos y placas de monumentos · convertir romano-arábigo · «¿de qué siglo es?» con patrimonio andaluz ilustrado | NUM (+TIE) |
| A.3.1 | Estrategias de cálculo mental con naturales y fracciones (hasta 9999) | 1.1 | AUTO | Respuesta rápida con estrategia visible (descomponer, compensar, dobles y mitades, completar a 100/1000, ×10/×100) · cadenas de cálculo · mitad/tercio/cuarto de una cantidad | CAL (+MUL, DIV, FRA) |
| A.3.2 | Reconocer qué operación (+, −, ×, ÷ como reparto y partición) resuelve una situación | 2.1, 4.2 | AUTO | «¿Qué operación es?» sin calcular · clasificar enunciados por estructura (cambio, combinación, comparación, reparto, agrupamiento) · elegir la expresión que modeliza la escena | PRO (+CAL, MUL, DIV) |
| A.3.3 | Construir las tablas de multiplicar: número de veces, suma repetida, cuadrículas | 6.2 | AUTO | Construir/leer matrices (filas × columnas de mesas, bancales, ventanas) · pasar de suma repetida a producto · tabla con huecos · emparejar producto-matriz | MUL |
| A.3.4 | Suma, resta, multiplicación y división de naturales con flexibilidad y sentido; propiedades; magia educativa, juegos de mesa, manipulativos | 1.2, 4.2 | AUTO | Operación con respuesta numérica (algoritmo libre: el juego corrige el resultado, no el método) · completar cifras ocultas · propiedades (conmutativa, asociativa, distributiva) con hueco · truco de magia numérica · minijuego de mesa | CAL (+MUL, DIV) |
| A.3.5 | Fases de resolución de un problema: comprender, planificar, ejecutar, comprobar | 2.1 | AUTO | Problema por fases: marcar datos y pregunta → elegir plan/operación → resolver → comprobar y escribir la respuesta con unidad · ordenar las fases | PRO |
| A.3.6 | Situaciones abiertas e investigaciones sencillas sobre números, cálculos, medidas y geometría | 3.2 | PARCIAL | Auto: retos con varias soluciones válidas que el juego comprueba por restricciones («gasta exactamente 50 €», «un rectángulo de perímetro 20»). No auto: investigación de equipo con ficha y puesta en común | PRO (+DIN, GEO) |
| A.3.7 | Tantear antes de operar: resolución mental, datos que sobran, posibles soluciones, comparar con compañeros | 2.2 | PARCIAL | Auto: tachar el dato que sobra, detectar el que falta, descartar resultados imposibles, apostar un rango antes de calcular. No auto: comparar soluciones en pareja o en la pizarra digital | PRO (+CAL) |
| A.3.8 | Elaborar conjeturas y buscar argumentos que las validen o refuten | 3.1 | PARCIAL | Auto: «¿siempre, a veces o nunca?» (par + par = par), aportar un contraejemplo que el juego verifica. No auto: argumentar por escrito u oralmente (libreta, debate de equipo) | PRO (+ALG) |
| A.4.1 | Sistema de base diez (hasta 9999) y las relaciones que genera en las operaciones | 6.1 | AUTO | Llevadas y préstamos como canjes con bloques · ×10, ×100, ×1000 · operar descomponiendo (ABN o tradicional) · «¿cuántas decenas hay en 3.400?» | NUM (+CAL) |
| A.4.2 | Comparar y ordenar naturales y fracciones en contextos cotidianos | 1.2 | AUTO | Ordenar tarjetas de menor a mayor · colocar en la recta · fracciones de igual denominador o igual numerador, y respecto a 1/2 | NUM (+FRA) |
| A.4.3 | Relaciones suma-resta y multiplicación-división, aplicadas a contextos y problemas | 3.2 | AUTO | Familias de operaciones (3 × 4 = 12 → 12 ÷ 4 = 3) · operación con hueco resuelta con la inversa · triángulos de números | DIV (+CAL, MUL, ALG) |
| A.5.1 | Educación financiera: cantidades y cambios en euros y céntimos; ingresos, gastos y ahorro; compra responsable | 1.1 | AUTO | Caja registradora (pagar justo y dar el cambio con monedas y billetes) · estimar el total de la compra · presupuesto del colegio: ingresos, gastos, ahorro para una meta · comparar ofertas | DIN (+CAL, PRO) |

**B. Sentido de la medida** (8 saberes)

| Código | Saber (resumido) | Criterios | Corrección | Cómo se juega | Dominio |
|---|---|---|---|---|---|
| B.1.1 | Atributos mensurables: longitud, masa, capacidad, superficie, volumen, amplitud del ángulo | 3.2 | AUTO | Clasificar «¿qué se puede medir aquí y con qué?» · emparejar magnitud-instrumento-unidad · comparar ángulos (mayor/menor que el recto) y superficies por superposición | MED (+GEO) |
| B.1.2 | Unidades convencionales (km, m, cm, mm; kg, g; l, ml) y no convencionales | 5.2 | AUTO | Elegir la unidad adecuada para cada objeto · emparejar objeto-medida razonable · medir con unidades no convencionales (clips, baldosas) | MED |
| B.1.3 | Medida del tiempo (año, mes, semana, día, hora, minutos) y duración de periodos | 5.2 | AUTO | Leer y poner el reloj analógico y digital · calcular duraciones (recreo, obra, viaje) · calendario y horario escolar · ordenar sucesos | TIE |
| B.2.1 | Estrategias de medición con unidades no convencionales (repetición de unidad, cuadrículas) y convencionales | 5.1 | PARCIAL | Auto: medir en pantalla repitiendo una unidad o contando cuadrados. No auto: «misión real» (mide tu mesa a palmos y con regla) con autoinforme y control de plausibilidad | MED (+GEO) |
| B.2.2 | Medir con instrumentos convencionales: regla, cinta métrica, balanzas, reloj analógico y digital | 4.1 | PARCIAL | Auto: instrumentos virtuales (regla arrastrable, balanza de platillos, báscula, jarra graduada, reloj). No auto: medición real en el aula, validada por el maestro o por autoinforme | MED (+TIE) |
| B.3.1 | Comparar y ordenar medidas; equivalencias al convertir en unidades más pequeñas | 5.1 | AUTO | Convertir km→m, m→cm, cm→mm, kg→g, l→ml · ordenar medidas en distinta unidad · problemas de medida con conversión previa | MED (+CAL) |
| B.3.2 | Estimar longitud, masa y capacidad por comparación | 5.1 | AUTO | Estimar con referente a la vista (deslizador con tolerancia) · «¿más o menos que 1 kg / 1 l / 1 m?» · ordenar objetos por estimación | MED |
| B.3.3 | Evaluar resultados de mediciones, estimaciones o cálculos de medidas | 5.1 | AUTO | «¿Es razonable?»: detectar la medida imposible (una puerta de 2 km) · comparar la estimación con la medida y valorar el error · corregir la unidad | MED (+PRO) |

**C. Sentido espacial** (12 saberes)

| Código | Saber (resumido) | Criterios | Corrección | Cómo se juega | Dominio |
|---|---|---|---|---|---|
| C.1.1 | Figuras 2D y 3D en objetos cotidianos: identificar y clasificar por sus elementos y relaciones | 5.1 | AUTO | Clasificar en cajas (polígonos por lados, triángulos, cuadriláteros, prismas, pirámides, cuerpos redondos) · «busca la figura» en una escena del colegio · el intruso | GEO |
| C.1.2 | Construir figuras 2D por composición y descomposición (manipulativos, regla y escuadra, aplicaciones) | 5.1 | PARCIAL | Auto: tangram y geoplano digitales, completar la figura, trazar con regla virtual. No auto: dibujo con regla y escuadra en la libreta (foto opcional o visto bueno del maestro) | GEO |
| C.1.3 | Vocabulario geométrico: describir elementos y propiedades de figuras sencillas | 5.1 | PARCIAL | Auto: etiquetar lados, vértices, ángulos, caras y aristas; «¿quién soy?» con pistas. No auto: descripción oral a un compañero que dibuja a ciegas | GEO |
| C.1.4 | Explorar propiedades de figuras 2D y 3D con cuadrículas, geoplanos, policubos, magia educativa y herramientas digitales | 4.1 | AUTO | Construir con policubos y contar cubos/vistas · geoplano: «haz un cuadrilátero con 2 ángulos rectos» (validación por propiedades) · puzles de disección | GEO (+ALG) |
| C.2.1 | Posición relativa con vocabulario geométrico: paralelo, perpendicular, oblicuo, derecha, izquierda | 5.2 | AUTO | Señalar en el plano del colegio calles/pasillos paralelos y perpendiculares · trazar la paralela en cuadrícula · colocar objetos según instrucciones | GEO |
| C.2.2 | Describir e interpretar movimientos respecto a uno mismo o a otros puntos de referencia | 5.2 | AUTO | Guiar a un personaje con órdenes (avanza 3, gira a la derecha) · elegir la descripción correcta de un recorrido · mismo recorrido visto desde otro punto de referencia | GEO (+ALG) |
| C.2.3 | Interpretar itinerarios en planos (soportes físicos y virtuales) | 4.1 | AUTO | Seguir y trazar rutas en el plano del colegio o del barrio · ruta más corta · localizar por casillas de cuadrícula · evacuación del centro | GEO (+ALG) |
| C.3.1 | Identificar figuras transformadas por traslaciones y simetrías | 5.2 | AUTO | «¿Simetría o traslación?» · encontrar el eje de simetría · reconocerlas en azulejos, frisos y mosaicos andaluces | GEO |
| C.3.2 | Generar figuras por simetría y traslación de un patrón inicial y predecir el resultado | 5.2 | AUTO | Espejo en cuadrícula: dibujar la mitad simétrica · trasladar un patrón para completar un friso · predecir dónde caerá la figura | GEO (+ALG) |
| C.4.1 | Calcular perímetros de figuras planas y usarlos en problemas cotidianos | 2.1 | AUTO | Vallar el huerto o la pista (contar en cuadrícula y sumar lados) · lado que falta conocido el perímetro · figuras distintas con igual perímetro | GEO (+MED, CAL) |
| C.4.2 | Modelos geométricos para resolver problemas de los otros sentidos | 2.1 | AUTO | Modelo de barras para problemas · matriz/rectángulo como modelo de la multiplicación · recta numérica para sumas y restas · fracciones sobre figuras | GEO (+PRO, MUL, FRA) |
| C.4.3 | Reconocer relaciones geométricas en el arte, las ciencias y la vida cotidiana | 5.1 | PARCIAL | Auto: cuestionario visual sobre ilustraciones (alicatados, puentes, panales). No auto: «safari geométrico» por el centro o el barrio y mural de equipo | GEO |

**D. Sentido algebraico** (8 saberes)

| Código | Saber (resumido) | Criterios | Corrección | Cómo se juega | Dominio |
|---|---|---|---|---|---|
| D.1.1 | Patrones: identificar, describir, representar y predecir términos en series de números, figuras o imágenes | 6.1 | AUTO | Continuar la serie · elegir la regla que la describe · término lejano (¿qué habrá en la posición 20?) · crear un patrón que cumpla una regla | ALG |
| D.2.1 | Modelización pautada con representaciones (gráficas, tablas) para comprender y resolver problemas | 1.1 | AUTO | Elegir o completar el esquema/tabla que representa el enunciado · pasar del enunciado a la tabla de datos y de la tabla a la operación | PRO (+DAT, GEO) |
| D.2.2 | Inventar problemas con sumas, restas, multiplicaciones y/o divisiones | 3.2 | PARCIAL | Auto: componer un enunciado con piezas para una operación dada; elegir la pregunta que encaja con unos datos. No auto: redactar un problema libre para otro equipo (lo valida el maestro) | PRO |
| D.3.1 | Igualdad y desigualdad (= y ≠) entre expresiones con operaciones y sus propiedades | 6.1 | AUTO | Verdadero/falso de igualdades (3 × 4 = 6 + 6) · elegir = o ≠ · balanza de expresiones | ALG (+CAL) |
| D.3.2 | La igualdad como equivalencia; hallar un dato desconocido (símbolo) en cualquiera de los dos miembros | 6.1 | AUTO | Hueco en cualquier posición (□ + 25 = 40; 18 = 3 × □; 12 + 6 = □ × 3) · balanza con cajas misteriosas | ALG (+CAL, DIV) |
| D.3.3 | Relación «mayor que» y «menor que»; signos < y > | 6.1 | AUTO | Colocar <, > o = entre números, medidas o expresiones · ordenar con signos · «completa para que sea cierto» | ALG (+NUM) |
| D.4.1 | Interpretar y modificar algoritmos sencillos: reglas de juegos, magia con cartas, secuencias, bucles, bloques, robótica | 4.1 | AUTO | Programar con flechas/bloques a un robot-conserje · usar «repite n veces» · depurar un programa con un error · seguir el algoritmo de un truco de magia | ALG (+GEO) |
| D.4.2 | Usar medios tecnológicos para aprender, calcular, resolver, investigar y presentar resultados | 4.1, 4.2 | PARCIAL | El propio juego es la evidencia de uso · calculadora integrada para comprobar o explorar regularidades · presentación del proyecto de equipo: no auto | ALG (+PRO, DAT) |

**E. Sentido estocástico** (9 saberes)

| Código | Saber (resumido) | Criterios | Corrección | Cómo se juega | Dominio |
|---|---|---|---|---|---|
| E.1.1 | Leer e interpretar gráficos estadísticos cotidianos (pictogramas, barras, histogramas) | 6.2 | AUTO | Preguntas sobre un gráfico del colegio (lectura directa, comparación, total, diferencia) · pictograma con clave distinta de 1 · «¿qué afirmación es cierta?» | DAT |
| E.1.2 | Recoger, clasificar y organizar datos en muestras pequeñas; frecuencia absoluta | 6.2 | PARCIAL | Auto: recuento con palotes de una escena animada y tabla de frecuencias. No auto: encuesta real en clase por equipos, volcada después en el juego | DAT |
| E.1.3 | Representar datos con diagrama de barras y pictogramas, eligiendo el más conveniente | 6.2 | AUTO | Construir el gráfico arrastrando barras o iconos desde una tabla · elegir la escala/clave · detectar el gráfico mal hecho | DAT |
| E.1.4 | La moda como el dato más frecuente | 6.2 | AUTO | Hallar la moda en lista, tabla y gráfico · «añade un dato para que cambie la moda» | DAT |
| E.1.5 | Comparar gráficamente dos conjuntos de datos para relacionar y concluir | 6.2 | AUTO | Dos gráficos (3.º A y 3.º B, este mes y el anterior): preguntas de comparación y elección de la conclusión correcta | DAT |
| E.2.1 | Probabilidad como medida subjetiva de la incertidumbre; experimentos | 3.1 | PARCIAL | Auto: situar sucesos en la escala «imposible… seguro»; predecir y simular 50 tiradas de ruleta/dado/bolsa y comparar. No auto: experimento real con dados o chapas en clase | DAT |
| E.2.2 | Suceso seguro, posible e imposible | 3.1 | AUTO | Clasificar sucesos de una bolsa o ruleta · construir una bolsa donde un suceso sea seguro/imposible | DAT |
| E.2.3 | Comparar intuitivamente la probabilidad de dos sucesos | 3.1 | AUTO | «¿Qué es más probable?» con ruletas y bolsas · elegir la bolsa que conviene · diseñar una ruleta justa | DAT |
| E.3.1 | Formular conjeturas a partir de los datos recogidos y analizados | 3.1 | PARCIAL | Auto: elegir la conclusión que los datos sí permiten; predecir el dato siguiente y comprobarlo. No auto: redactar la conclusión del estudio de equipo | DAT (+PRO) |

**F. Sentido socioafectivo** (10 saberes)

| Código | Saber (resumido) | Criterios | Corrección | Cómo se juega | Dominio |
|---|---|---|---|---|---|
| F.1.1 | Gestión emocional: identificar y manifestar las propias emociones; iniciativa y tolerancia a la frustración | 7.1 | NO AUTO | No se puntúa. Diseño: error sin castigo, reintento inmediato, mensajes de proceso. Opcional: «¿cómo te has sentido?» (dato solo local) y diario del maestro | EQU |
| F.1.2 | Autonomía y estrategias para tomar decisiones al resolver problemas | 7.2 | NO AUTO | Lo ejerce el modo normal (decidir qué construir y qué reto afrontar). Indicadores observables: elección de dificultad, uso de pistas. Valoración: autoevaluación y maestro | EQU (+PRO) |
| F.1.3 | Espíritu de superación ante retos, dificultades y errores; autoconfianza | 7.1 | NO AUTO | Indicadores (no nota): reintentos tras fallo, mejora de marca personal, retos difíciles aceptados. Insignias de constancia, nunca de velocidad comparada | EQU |
| F.2.1 | Sensibilidad y respeto ante las diferencias individuales; rechazo de actitudes discriminatorias | 8.1 | NO AUTO | Diseño inclusivo (personajes diversos, sin clasificaciones públicas, ajustes de accesibilidad). Se trabaja y valora en el aula, no en la pantalla | EQU |
| F.2.2 | Participación activa en el trabajo en equipo, escucha activa y respeto por el trabajo ajeno | 8.1 | NO AUTO | Retos de equipo en la pizarra digital con roles (lector, calculista, comprobador, portavoz). El maestro valora con rúbrica; el juego solo registra que se hizo | EQU |
| F.2.3 | Reconocer y comprender las emociones y experiencias de los demás ante las matemáticas | 8.1 | NO AUTO | Escenas con personajes que se bloquean y eligen cómo ayudar (sin nota) · coevaluación en pareja tras un reto compartido | EQU |
| F.2.4 | Valorar la contribución de las matemáticas a los distintos ámbitos del conocimiento | 8.1 | PARCIAL | Colección de cromos/galería (oficios del colegio que usan mates, matemáticas y matemáticos, hallazgos) con pregunta breve · mural de aula | EQU |
| F.2.5 | Estrategias personales para resolver problemas, investigaciones y pequeños proyectos | 8.2 | NO AUTO | «Cuaderno de estrategias» del jugador (qué me funciona) · proyectos de varias sesiones con plan propio; lo valida el maestro | EQU (+PRO) |
| F.2.6 | Iniciativa, participación respetuosa y colaboración activa en el trabajo cooperativo | 8.2 | NO AUTO | Meta común de clase (todas las aportaciones suman a una obra compartida) · retos cooperativos; valoración por rúbrica del maestro y coevaluación | EQU |
| F.2.7 | Reparto y aceptación de tareas en proyectos ODS: gráficas de barras sobre consumo de agua o biodiversidad en un parque andaluz (sin criterio vinculado en la Orden) | — (ninguno) | PARCIAL | Proyecto-evento «Patrulla del agua»/«Guardianes del parque»: el juego da los datos y corrige el gráfico; el reparto de tareas y la exposición son de equipo y los valora el maestro | EQU (+DAT) |

**Balance:** 44 AUTO, 16 PARCIAL, 8 NO AUTO. El juego puede cubrir por sí solo las CE 1 a 6 en su parte de contenido; las CE 7 y 8 y la parte de explicar, argumentar e inventar requieren una **capa de aula** (retos de libreta, de pareja y de equipo que el maestro valida con un clic o una rúbrica breve).

**Lo que el currículo no concreta** (y el juego tendrá que decidir): el número de cifras de las multiplicaciones y divisiones, el algoritmo (ni tradicional ni ABN: «con flexibilidad y sentido»), qué figuras concretas, qué tablas en qué curso, y el reparto de saberes entre 3.º y 4.º (los saberes son de ciclo).

---

## 5. Qué añade Andalucía al currículo estatal y cómo aprovecharlo

Comparación hecha contra el RD 157/2022. El Estado da criterios por ciclo; Andalucía los desdobla por curso (a/b), codifica los saberes y vincula cada criterio con saberes. Además añade al 2.º ciclo estos saberes que **no están en el RD**: A.2.5, A.2.6, A.2.7, A.2.8, A.3.5, A.3.6, A.3.7, A.3.8, D.2.2, D.4.2, F.1.3, F.2.5, F.2.6 y F.2.7. El RD pide el criterio 2.3 para todo el ciclo; Andalucía lo deja solo en 4.º. En F.2.4 el RD añade «desde una perspectiva de género» y la Orden andaluza no.

| Singularidad | Dónde aparece | Cómo puede aprovecharla el juego |
|---|---|---|
| **Números romanos** como «vestigio del Patrimonio Cultural Andaluz» | MAT.2.A.2.8 (y MAT.3.A.2.8). Solo «reconocimiento» | Placas, relojes de torre y fechas de edificios del colegio; colección de patrimonio romano andaluz ilustrado (Itálica, Baelo Claudia, puente romano de Córdoba, teatro romano de Málaga: ejemplos propuestos, la Orden no los cita) |
| **Magia educativa** | Introducción del área; MAT.2.A.3.4, MAT.2.C.1.4 y MAT.2.D.4.1 («juegos de magia con cartas sencillos») | Personaje de mago o maga del colegio; trucos numéricos como algoritmos que primero se siguen y después se explican y se modifican |
| **Juegos de mesa** | Introducción; MAT.2.A.3.4; MAT.2.D.4.1 («reglas de juegos») | Ludoteca con minijuegos de mesa digitales (dominó de fracciones, oca de tablas, cartas de comparar) y versión imprimible para el aula |
| **Materiales manipulativos** | A.2.3, A.3.4, C.1.2, C.1.4; Instrucciones de 2024 (de lo manipulativo a lo abstracto) | Manipulativos virtuales fieles a los reales: bloques base 10, recta, regletas, geoplano, policubos, tangram, balanza |
| **ODS y espacios naturales andaluces** | MAT.2.F.2.7: «gráficas de barras sobre el consumo de agua, pérdida de biodiversidad en un parque nacional o natural andaluz» | Eventos-proyecto con datos: consumo de agua del colegio, censo de especies. Andalucía tiene 3 parques nacionales (Doñana, Sierra Nevada, Sierra de las Nieves) y 24 parques naturales (cifra de un documento de la Junta sin fecha: comprobar antes de publicarla) |
| **Pensamiento computacional y robótica** | CE 4; MAT.2.D.4.1 (bucles, bloques, robótica); MAT.2.C.1.4 | Robot del colegio programable con flechas y bloques, con depuración |
| **Educación financiera** | MAT.2.A.5.1: ingresos, gastos, ahorro y compra responsable | Es la mecánica central de un juego de gestión: la economía del colegio en euros y céntimos es contenido curricular, no decorado |
| **Patrimonio artístico andaluz en geometría** | 1.er ciclo: MAT.1.C.1.1 («arte y patrimonio artístico andaluz»). 2.º: MAT.2.C.4.3 (arte). 3.º: planos y mapas de Andalucía (MAT.3.C.2.1), mujeres matemáticas de Andalucía (MAT.3.F.1.1) | Azulejos y frisos para simetrías y traslaciones; al subir a 3.er ciclo, mapa de Andalucía con escalas y galería de matemáticas andaluzas |
| **Plan de razonamiento matemático** | Instrucciones de 18-6-2024 | Sesiones de reto de 30 minutos y rutina de cálculo mental de 2 o 3 veces por semana como formatos de uso en clase |

---

## 6. Progresión vertical: 1.er ciclo → 2.º ciclo → 3.er ciclo

Número de saberes: 56 → 68 → 69. Criterios por curso: 17 y 17 → 16 y 17 → 17 y 17.

| Bloque | Aspecto | 1.er ciclo (1.º-2.º) | 2.º ciclo (3.º-4.º) | 3.er ciclo (5.º-6.º) |
|---|---|---|---|---|
| A | Rango numérico | Naturales hasta **999** | Naturales hasta **9999** | Sin tope explícito; decimales hasta las **milésimas**; mención de enteros, racionales, reales y π |
| A | Ordinales | Hasta 29.º | Hasta 99.º | Sin tope |
| A | Números romanos | — | Reconocimiento | Reconocimiento |
| A | Operaciones | **Suma y resta** | + **multiplicación y división** (reparto y partición); construcción de las tablas | Con naturales, decimales y fracciones; operaciones combinadas; **potencias** (cuadrados y cubos); **múltiplos y divisores** |
| A | Cálculo mental | Naturales hasta 999 | Naturales y fracciones hasta 9999 | Naturales, fracciones y decimales |
| A | Fracciones | — | **Propias, denominador hasta 12**; comparar y ordenar | Fracciones y decimales para expresar cantidades; operaciones; relación **fracción-decimal-porcentaje** |
| A | Decimales | — | Solo implícitos en **euros y céntimos** | Hasta las milésimas: leer, componer, comparar, operar |
| A | Proporcionalidad | — | — | Situaciones proporcionales, **porcentajes y escalas** |
| A | Dinero | Monedas de 1 y 2 euros y billetes de 5 a 100: valor y equivalencia | Cantidades y **cambios en euros y céntimos**; ingresos, gastos y ahorro; compra responsable | Valor/precio, calidad/precio, mejor precio; **intereses y rebajas**; planificación del gasto; préstamos y depósitos |
| A | Problemas | Elementos del problema y fases; estrategias personales | Las 4 fases; situaciones abiertas; tanteo; conjeturas; prueba de las operaciones | Problema propio del alumnado; autocorrección; coherencia resultado-contexto |
| B | Magnitudes | Longitud, masa, capacidad, tiempo | + superficie, volumen y amplitud del ángulo (como atributos) | Sistema métrico decimal: longitud, masa, capacidad y **superficie**; tiempo; **grados** |
| B | Unidades | Metro, kilo, litro y no convencionales | **km, m, cm, mm; kg, g; l, ml** | Sistema métrico decimal y su relación con el sistema de numeración |
| B | Conversiones | Equivalencia y no equivalencia | Solo **a unidades más pequeñas** | En los dos sentidos (con decimales) |
| B | Tiempo | Año, mes, semana, día, hora; reloj **en punto y media**; horas-minutos y minutos-segundos | Hasta **minutos**; **duración** de periodos; reloj analógico y digital | El tiempo como magnitud en problemas |
| B | Estimación | Por comparación directa | Longitud, masa y capacidad | **Ángulos y superficies** |
| C | Figuras | 2D sencillas: círculo, triángulo, cuadrado, rectángulo | **2D y 3D**: clasificar por elementos y relaciones | Todas, con propiedades y conjeturas |
| C | Construcción | Manipulativa | Composición y descomposición; **regla y escuadra**; aplicaciones | + **compás y transportador**; geometría dinámica |
| C | Localización | Respecto a uno mismo (arriba, delante, entre…); croquis sencillos | **Paralelo, perpendicular, oblicuo**; otros puntos de referencia; **itinerarios en planos** | Planos y mapas de Andalucía, puntos cardinales, **escalas**; **coordenadas** (primer cuadrante) |
| C | Transformaciones | Simetría (con papel) | **Traslaciones y simetrías**: identificar, generar y predecir | + **giros** y **semejanza** |
| C | Medida geométrica | — | **Perímetros** | **Áreas** y perímetros |
| D | Patrones | Identificar, describir, extender, elemento oculto | Predicción razonada de términos | Representar con tablas y gráficos; **crear** patrones |
| D | Igualdad e incógnita | = y ≠; símbolo para el dato desconocido; +, −, >, <, = | = y ≠ entre expresiones con operaciones y propiedades; incógnita en cualquier miembro; < y > | Incógnita con **letra** o símbolo en expresiones con <, >, = y ≠ |
| D | Algoritmos | **Interpretar** (rutinas, pasos ordenados) | Interpretar y **modificar** (bucles, bloques, robótica, magia) | Interpretar, modificar y **crear** (condicionales, instrucciones anidadas) |
| E | Gráficos | Pictogramas y barras muy sencillos: extraer información | Pictogramas, barras, histogramas: leer e interpretar; **construir** barras y pictogramas eligiendo el mejor | + **sectores**; análisis crítico; hoja de cálculo |
| E | Datos y medidas | Recoger, clasificar y recontar | **Frecuencia absoluta**; **moda**; comparar dos conjuntos | Frecuencia absoluta y relativa; **media, moda y rango** |
| E | Probabilidad | **No hay** | Subjetiva; **seguro, posible, imposible**; comparación intuitiva | Experimentos repetidos; **regla de Laplace** |
| E | Inferencia | — | Conjeturas a partir de los datos | Muestra y población |
| F | Emociones y equipo | Identificar y expresar emociones; aceptar el rol | Gestión emocional; reparto de tareas; proyectos ODS con gráficas | Autorregulación; flexibilidad cognitiva; método científico; mujeres matemáticas de Andalucía |

**Perfil de ciclo** (parámetros que debe leer el generador de actividades; los valores de 2.º ciclo salen de la Orden, los marcados con * son propuesta propia porque el currículo no los fija):

| Parámetro | 1.er ciclo | 2.º ciclo | 3.er ciclo |
|---|---|---|---|
| `rango_max` | 999 | 9999 | 999999999* |
| `ordinal_max` | 29 | 99 | sin tope |
| `operaciones` | + − | + − × ÷ | + − × ÷, combinadas, potencias |
| `factores_max_cifras`* | — | 3.º: ×1 cifra; 4.º: ×2 cifras | varias cifras y decimales |
| `divisor_max_cifras`* | — | 3.º: 1 cifra; 4.º: 1-2 cifras | 2-3 cifras y decimales |
| `fracciones` | no | propias, denominador 2 a 12 | todas; operaciones; equivalentes |
| `decimales` | no | solo dinero (2 cifras) | hasta milésimas |
| `porcentajes`, `escalas` | no | no | sí |
| `monedas` | euros enteros | euros y céntimos, cambios | + rebajas e intereses |
| `unidades` | m, kg, l | km, m, cm, mm; kg, g; l, ml | sistema métrico completo, superficie, grados |
| `conversion` | no | solo a unidad menor | ambos sentidos |
| `reloj` | en punto y media | al minuto, duraciones | cálculo con tiempos |
| `figuras` | 4 figuras planas | polígonos y cuerpos | + círculo y ángulos con medida* |
| `transformaciones` | simetría | simetría, traslación | + giro, semejanza |
| `medida_geom` | — | perímetro | perímetro y área |
| `localizacion` | respecto a uno mismo | plano con itinerarios | coordenadas, mapa, escala |
| `graficos` | pictograma y barras simples | pictograma, barras, histograma | + sectores |
| `medidas_estad` | recuento | frecuencia absoluta, moda | + frecuencia relativa, media, rango |
| `probabilidad` | no | cualitativa | numérica (Laplace) |
| `algoritmos` | seguir | seguir y modificar (bucles) | crear (condicionales) |
| `incognita` | símbolo, + y − | símbolo, 4 operaciones, cualquier miembro | letra |

---

## 7. Propuesta de dominios jugables

Doce dominios de contenido y una capa transversal (EQU). El bloque F no es un contenido que se entrene con ejercicios: se asigna a una capa que atraviesa todos los edificios (retos de equipo, metas comunes, insignias de constancia). Cada saber tiene **un dominio primario** (para la cobertura) y puede tocar otros. La zona del colegio es una sugerencia para el equipo de diseño.

| Sigla | Dominio jugable | Zona del colegio (propuesta) | Saberes primarios | n | También toca |
|---|---|---|---|---|---|
| NUM | Numeración | Secretaría y conserjería (listas, números de aula, archivo, placas) | A.1.1, A.2.1, A.2.3, A.2.7, A.2.8, A.4.1, A.4.2 | 7 | A.2.2, D.3.3 |
| CAL | Cálculo mental, suma y resta | Aulas (pizarra de cálculo, rutina diaria) | A.2.2, A.3.1, A.3.4 | 3 | A.2.1, A.2.5, A.3.2, A.3.7, A.4.1, A.4.3, A.5.1, B.3.1, C.4.1, D.3.1, D.3.2 |
| MUL | Multiplicación | Huerto escolar y almacén (filas × columnas, lotes) | A.3.3 | 1 | A.3.1, A.3.2, A.3.4, A.4.3, C.4.2 |
| DIV | División | Comedor y reparto de material (repartir y agrupar) | A.4.3 | 1 | A.2.5, A.3.1, A.3.2, A.3.4, D.3.2 |
| FRA | Fracciones | Cocina del comedor (porciones, recetas) | A.2.4 | 1 | A.3.1, A.4.2, C.4.2 |
| DIN | Dinero y educación financiera | Tienda-cooperativa escolar y caja del AMPA | A.5.1 | 1 | A.2.2, A.3.6 |
| MED | Medida | Laboratorio de ciencias y taller | B.1.1, B.1.2, B.2.1, B.2.2, B.3.1, B.3.2, B.3.3 | 7 | C.4.1 |
| TIE | Tiempo | Torre del reloj, timbre y sala del horario | B.1.3 | 1 | A.2.8, B.2.2 |
| GEO | Geometría y espacio | Aula de plástica, patio y plano del centro | C.1.1, C.1.2, C.1.3, C.1.4, C.2.1, C.2.2, C.2.3, C.3.1, C.3.2, C.4.1, C.4.2, C.4.3 | 12 | A.3.6, B.1.1, B.2.1, D.2.1, D.4.1 |
| DAT | Datos y azar | Estación meteorológica, radio/periódico escolar y feria de juegos | E.1.1, E.1.2, E.1.3, E.1.4, E.1.5, E.2.1, E.2.2, E.2.3, E.3.1 | 9 | A.1.1, D.2.1, D.4.2, F.2.7 |
| ALG | Patrones, álgebra y programación | Aula de música (patrones) y aula de informática/robótica | D.1.1, D.3.1, D.3.2, D.3.3, D.4.1, D.4.2 | 6 | A.3.8, A.4.3, C.1.4, C.2.2, C.2.3, C.3.2 |
| PRO | Problemas y razonamiento | Biblioteca y club de retos | A.2.5, A.2.6, A.3.2, A.3.5, A.3.6, A.3.7, A.3.8, D.2.1, D.2.2 | 9 | A.2.2, A.5.1, B.3.3, C.4.2, D.4.2, E.3.1, F.1.2, F.2.5 |
| EQU | Equipo y actitud (capa transversal) | Patio, asamblea de clase y salón de actos | F.1.1, F.1.2, F.1.3, F.2.1, F.2.2, F.2.3, F.2.4, F.2.5, F.2.6, F.2.7 | 10 | — |

Observaciones:
- **Los dominios no pesan lo mismo en el currículo.** MUL, DIV, FRA, DIN y TIE tienen un solo saber primario, pero en el aula ocupan semanas; GEO tiene 12. El tamaño del edificio y de su banco de actividades debe decidirse por tiempo de aula, no por número de códigos.
- **CAL, MUL y DIV comparten saberes** (A.3.1, A.3.4, A.4.3). La separación entre «solo multiplicaciones» y «solo divisiones» que pide el modo entrenamiento solo se consigue con la capa de habilidades propias (apartado 9).
- Si se quieren menos edificios: TIE puede fundirse con MED, y DIV con MUL. Si se quiere un edificio más: separar de GEO la parte de planos e itinerarios (C.2.1 a C.2.3) y unirla a la programación (D.4.1) como «aula de robótica».
- PRO debe alimentar a todos los edificios: los problemas son de un dominio de contenido **y** de PRO a la vez (fases, estrategia, comprobación).

---

## 8. Comprobación de cobertura

Los 68 códigos `MAT.2.*` del JSON, con su dominio primario. La asignación se ha generado con un script que falla si falta o sobra algún código (68 de 68 asignados, ninguno duplicado).

- **A (21):** A.1.1→NUM · A.2.1→NUM · A.2.2→CAL · A.2.3→NUM · A.2.4→FRA · A.2.5→PRO · A.2.6→PRO · A.2.7→NUM · A.2.8→NUM · A.3.1→CAL · A.3.2→PRO · A.3.3→MUL · A.3.4→CAL · A.3.5→PRO · A.3.6→PRO · A.3.7→PRO · A.3.8→PRO · A.4.1→NUM · A.4.2→NUM · A.4.3→DIV · A.5.1→DIN
- **B (8):** B.1.1→MED · B.1.2→MED · B.1.3→TIE · B.2.1→MED · B.2.2→MED · B.3.1→MED · B.3.2→MED · B.3.3→MED
- **C (12):** C.1.1→GEO · C.1.2→GEO · C.1.3→GEO · C.1.4→GEO · C.2.1→GEO · C.2.2→GEO · C.2.3→GEO · C.3.1→GEO · C.3.2→GEO · C.4.1→GEO · C.4.2→GEO · C.4.3→GEO
- **D (8):** D.1.1→ALG · D.2.1→PRO · D.2.2→PRO · D.3.1→ALG · D.3.2→ALG · D.3.3→ALG · D.4.1→ALG · D.4.2→ALG
- **E (9):** E.1.1→DAT · E.1.2→DAT · E.1.3→DAT · E.1.4→DAT · E.1.5→DAT · E.2.1→DAT · E.2.2→DAT · E.2.3→DAT · E.3.1→DAT
- **F (10):** F.1.1→EQU · F.1.2→EQU · F.1.3→EQU · F.2.1→EQU · F.2.2→EQU · F.2.3→EQU · F.2.4→EQU · F.2.5→EQU · F.2.6→EQU · F.2.7→EQU

Códigos sin criterio en la Orden (hay que decidir a qué criterio se asocian en el juego): **A.2.6** (propuesta: 6.2, explicar) y **F.2.7** (propuesta: 8.2, reparto de tareas, y 6.2 por las gráficas).

---

## 9. Esquema JSON para etiquetar las actividades

Tres niveles: **dominio** (edificio) → **habilidad** (unidad del modo entrenamiento, propia del juego) → **actividad** (plantilla generadora). Solo la habilidad se enlaza con el currículo; las actividades heredan.

```json
{
  "habilidades": {
    "mul.tablas.construccion": {
      "dominio": "MUL",
      "nombre": "Construir las tablas con matrices",
      "ciclo": 2,
      "cursos": [3],
      "saberes": ["MAT.2.A.3.3"],
      "saberes_secundarios": ["MAT.2.C.4.2"],
      "criterios": { "3": ["MAT.3.6.2"], "4": ["MAT.4.6.2"] },
      "criterios_extra": { "3": ["MAT.3.1.2"], "4": ["MAT.4.1.2"] },
      "requisitos": ["cal.suma.repetida"]
    }
  },
  "actividades": [
    {
      "id": "mul-matriz-huerto",
      "habilidad": "mul.tablas.construccion",
      "familia": "matriz",
      "correccion": "auto",
      "validacion": "juego",
      "modos": ["normal", "entrenamiento"],
      "agrupamiento": "individual",
      "contexto": "escolar",
      "nivel": 2,
      "variante": { "3": "elegir", "4": "producir" },
      "parametros": { "tablas": [2, 5, 10], "filas_max": 10 },
      "etiquetas": ["manipulativo", "huerto"],
      "segundos_estimados": 40
    }
  ]
}
```

| Campo | Valores | Para qué |
|---|---|---|
| `saberes` | Códigos `MAT.<ciclo>.<letra>.<n>.<n>` existentes en el JSON de normativa | Cobertura curricular e informes |
| `criterios` | Por curso (`"3"`, `"4"`): códigos `MAT.<curso>.<CE>.<n>` de la **vinculación oficial** de esos saberes | Informe al maestro por criterio |
| `criterios_extra` | Criterios que la actividad evidencia aunque la Orden no los vincule a su saber | Ver trampa 7 del apartado 2; el centro puede ajustar la vinculación (art. 2.4) |
| `correccion` | `auto`, `parcial`, `no` | Qué cuenta para el progreso automático |
| `validacion` | `juego`, `autoinforme`, `pareja`, `maestro` | Quién da por hecha la actividad |
| `agrupamiento` | `individual`, `pareja`, `equipo`, `clase` | CE 8 y uso en pizarra digital |
| `contexto` | `personal`, `escolar`, `social`, `cientifico`, `humanistico` | La CE 1 pide contextos variados: «al menos el personal, el escolar, el social, el científico y el humanístico» |
| `variante` | Por curso: `elegir` o `producir`, `guiado` o `autonomo` | Diferencia a/b de los criterios |
| `parametros` | Lo que el perfil de ciclo permite (apartado 6) | Escalar a otros ciclos sin reescribir |
| `etiquetas` | `magia`, `juego-de-mesa`, `manipulativo`, `patrimonio-andaluz`, `ods`, `robotica`, `finanzas` | Rastrear las singularidades andaluzas |

Reglas de validación que conviene automatizar: todo código de `saberes` y `criterios` existe en el JSON de normativa; cada criterio de `criterios` contiene al menos uno de los saberes de la habilidad; el curso de cada criterio pertenece al ciclo del saber (3 y 4 para el ciclo 2); ningún saber del ciclo queda sin habilidad; ningún criterio queda sin actividades.

Para subir o bajar de ciclo se añaden habilidades con `ciclo: 1` o `ciclo: 3` y sus códigos `MAT.1.*` o `MAT.3.*` (criterios `MAT.1.*`/`MAT.2.*` y `MAT.5.*`/`MAT.6.*`); las plantillas de actividad se reutilizan cambiando `parametros`.

---

## Implicaciones para el juego

1. **Trabajar con 68 saberes y 33 criterios**, no con «unos 80». Generar el extracto `curriculo-mat.json` (solo Matemáticas, ciclo 2, sin introducción) con un script desde el repo de normativa y no copiar códigos a mano.
2. **Crear una capa de habilidades propia** (unas 80-120 para el 2.º ciclo) enlazada a saberes y criterios. Es lo que hace posible el modo entrenamiento («solo la tabla del 7», «solo divisiones con resto») y es la unidad de progreso del alumno.
3. **El modo normal ya es currículo**: presupuesto, compras, cambios y ahorro son MAT.2.A.5.1; medir y vallar una obra es B.2 y C.4.1; los tiempos de construcción son B.1.3; los informes del colegio son E.1. Diseñar la economía para que las decisiones de gestión exijan esas matemáticas, no solo para que los ejercicios aceleren relojes.
4. **Respetar los topes del perfil de 2.º ciclo en todo lo que el alumno calcule**, también en la economía: cantidades hasta 9999, precios en euros y céntimos, fracciones propias con denominador hasta 12, conversiones solo a la unidad menor, probabilidad sin números.
5. **Una misma actividad, dos variantes**: guiada o de elegir para 3.º, de producir y justificar para 4.º. Así se cubren los criterios a y b sin duplicar el banco.
6. **Estructurar cada problema en fases** (comprender, planificar, ejecutar, comprobar) con evidencia separada por fase: da datos para los criterios 1.1, 2.1, 2.2 y 2.3 y coincide con los pasos de las instrucciones andaluzas.
7. **Corregir resultados, no algoritmos.** La Orden pide operar «con flexibilidad y sentido» y no prescribe método; el juego debe aceptar tanto el cálculo tradicional como el ABN y ofrecer un bloc de cálculo libre.
8. **Incluir la capa de aula**: retos de libreta, de pareja y de equipo que el maestro valida con un clic, y retos para la pizarra digital con roles. Sin ella no se cubren los 8 saberes NO AUTO ni la parte no automática de los 16 PARCIAL.
9. **Dos formatos de sesión pensados para Andalucía**: «reto de 30 minutos» (una situación problemática completa, tres veces por semana) y «rutina de cálculo mental» de 5 a 10 minutos (dos o tres veces por semana).
10. **Usar el código de colores posicional** de las instrucciones (unidades azul, decenas rojo, centenas verde, millares negro) en bloques, ábacos y descomposiciones, configurable por si el centro usa otro.
11. **Dar prioridad a las CE 1 a 6 en los informes**, que son las que mide la evaluación de diagnóstico de 4.º; y ofrecer un modo «en papel» o imprimible, porque esa prueba se hace en papel.
12. **Informe al maestro por criterio y curso**, con el código de la Orden (`6.2.a`) y el del repo (`MAT.3.6.2`), mostrando evidencias y no una nota: la calificación la decide el docente, y dentro de cada competencia todos los criterios pesan igual.
13. **Las CE 7 y 8 no se califican en pantalla.** Recoger solo indicadores de proceso (reintentos, pistas, participación) y autoevaluación; guardar las respuestas emocionales únicamente en el dispositivo.
14. **Convertir las singularidades andaluzas en contenido recurrente**: romanos en placas y relojes del colegio, maga o mago con trucos-algoritmo, ludoteca de juegos de mesa, azulejos para simetrías, eventos ODS de agua y parques con gráficas.
15. **Los encargos de arte derivan de los dominios**: manipulativos (bloques, recta, geoplano, policubos, tangram, balanza, jarra, regla, reloj), monedas y billetes de euro, relojes analógico y digital, plano del colegio, azulejos y patrimonio andaluz, 13 zonas del colegio.
16. **Variar los contextos de los problemas** (personal, escolar, social, científico, humanístico) y etiquetarlos; el colegio es el escenario, pero los enunciados deben salir también al barrio, la naturaleza y la historia.
17. **Incluir la invención de problemas** (D.2.2 y criterio 3.2): piezas de enunciado en la versión automática y problemas libres para otros equipos en la versión de aula.
18. **Preparar la escalada desde el primer día**: todo generador lee el perfil de ciclo; ninguna actividad lleva topes escritos en el código.
19. **Al subir a 3.er ciclo aparecen dominios nuevos**, no solo números más grandes: decimales, porcentajes y proporcionalidad, divisibilidad y potencias, áreas, ángulos, coordenadas y escalas, media y rango, probabilidad numérica. **Al bajar a 1.er ciclo desaparecen** multiplicación, división, fracciones, céntimos y probabilidad. Reservar sitio para edificios que se desbloquean por ciclo.
20. **Automatizar la comprobación de cobertura** en el repo del juego: un script que cruce habilidades y actividades con el JSON y falle si queda un saber o un criterio sin cubrir.

**Qué evitar:**
- Tratar la vinculación criterio-saber de la Orden como mapa didáctico cerrado (ver las vinculaciones poco intuitivas del apartado 2).
- Confundir `MAT.2.1.1` (criterio de 2.º curso) con los saberes `MAT.2.A.*` (2.º ciclo).
- Convertir la velocidad en la medida principal: el currículo pide estrategias, estimación y comprobación; la rapidez solo tiene sentido en la automatización del cálculo mental.
- Clasificaciones públicas entre alumnos y castigos por error: chocan con los criterios 7.1, 7.2 y 8.1.
- Meter decimales, áreas, giros, media aritmética o probabilidad con fracciones en el 2.º ciclo «porque el motor ya lo hace».
- Dar por cubierto el bloque F con un cuestionario.

---

## Dudas abiertas para Pablo

1. **Tope numérico.** La Orden fija 9999 para el 2.º ciclo. ¿El juego se ciñe a ese tope o añade un nivel de ampliación (5 o 6 cifras) como hacen muchos libros de 4.º **(no verificado)**?
2. **Decimales en 4.º.** El currículo solo los toca a través de los céntimos. ¿Los quieres fuera hasta 3.er ciclo o como ampliación en 4.º?
3. **Algoritmos.** ¿Tu centro trabaja ABN, algoritmo tradicional o ambos? Afecta a las ayudas visuales y al bloc de cálculo, no a la corrección.
4. **Alcance de × y ÷ por curso.** La Orden no lo fija. Propuesta: 3.º, multiplicar por 1 cifra y dividir entre 1 cifra; 4.º, multiplicar por 2 cifras y dividir entre 1 o 2. ¿Coincide con tu programación?
5. **Reparto 3.º/4.º de los saberes.** Los saberes son de ciclo. ¿Hay una secuenciación de tu centro o de tu libro de texto que debamos seguir (por ejemplo, tablas en 3.º, fracciones en 4.º)?
6. **Capa de aula.** ¿Quieres que el juego incluya retos que tú validas (libreta, equipo, exposición) y un panel del maestro, o prefieres un juego solo autocorregible y evaluar tú lo demás fuera?
7. **Informe por criterios.** ¿Te sirve con evidencias por criterio para volcarlas tú en Séneca, o necesitas un formato concreto de exportación?
8. **Dominios.** ¿Te encajan los 12 dominios y la capa de equipo, o prefieres fundir algunos (tiempo con medida, división con multiplicación)?

---

## Fuentes

- Repo de normativa (local): `/home/user/normativa-primaria-andalucia/datos/curriculo-primaria-andalucia.json`, `areas/matematicas/curriculo.md`, `datos/horario-primaria.yaml`, `herramientas/extraer_curriculo.py`, `fuentes/pdf/andalucia/BOJA23-104-00208-9731-01_00284747.pdf` (págs. 136-161, cotejado para el criterio 2.3 y los saberes sin vincular).
- Orden de 30 de mayo de 2023 (BOJA núm. 104, de 2-6-2023): https://www.juntadeandalucia.es/boja/2023/104/39 · PDF: https://www.juntadeandalucia.es/boja/2023/104/BOJA23-104-00208-9731-01_00284747.pdf
- Orden de 31 de agosto de 2026 (BOJA núm. 168, complementario 3): https://www.juntadeandalucia.es/boja/2026/168/c03/2
- Real Decreto 157/2022, de 1 de marzo (texto consolidado): https://www.boe.es/buscar/act.php?id=BOE-A-2022-3296
- Instrucciones de 18 de junio de 2024, de la Viceconsejería de Desarrollo Educativo y Formación Profesional, sobre el fomento del razonamiento matemático: https://www.adideandalucia.es/normas/instruc/Instrucciones18junio2024RazonamientoMatematico.pdf · ficha oficial: https://www.juntadeandalucia.es/educacion/portales/web/inspeccion-educativa/w/instrucciones-sobre-las-medidas-para-el-fomento-del-razonamiento-matematico-a-traves-del-planteamiento-y-la-resolucion-de-retos-y-problemas-en-educacion-infantil-educacion-primaria-y-educacion-secundaria-obligatoria
- Portal del Plan de impulso al razonamiento matemático (citado en las instrucciones, no abierto): https://www.juntadeandalucia.es/educacion/portales/web/plan-de-impulso-al-razonamiento-matematico/
- Acuerdo del Consejo de Gobierno de 21-5-2024 (I Foro Andaluz para el Impulso del Razonamiento Matemático), expediente: https://ws040.juntadeandalucia.es/webconsejos/cgobierno/transparencia/240521/documentos/4Expediente.pdf
- Instrucciones de 30 de enero de 2025 sobre la evaluación de diagnóstico 2024-25: https://cdn.juntadeandalucia.es/sites/default/files/2025-01/Instrucciones%20Evaluacion%20Diagnostico%202024_2025.pdf
- Espacios naturales protegidos de Andalucía (recuento de parques): https://www.juntadeandalucia.es/temas/medio-ambiente/recursos/espacios-protegidos.html
- No se pudieron abrir (servidor no disponible): copias en blogsaverroes.juntadeandalucia.es de las instrucciones y de planes de centro de razonamiento matemático.
