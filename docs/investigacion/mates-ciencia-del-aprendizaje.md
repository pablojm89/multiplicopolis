# Ciencia del aprendizaje aplicada a la práctica de Matemáticas (8-10 años): motor de actividades, adaptatividad y modo Entrenamiento

**Resumen (conclusión):** La evidencia más sólida para un juego de práctica es: recuperación activa + práctica espaciada en días y semanas + mezcla de tipos de problema una vez adquirida la destreza + retroalimentación inmediata y explicativa + tasa de acierto alta (≈80-90 %). El modo Entrenamiento (por bloques) sirve para **adquirir**; el modo Normal (intercalado y con repasos) es el que **consolida y demuestra** el dominio, así que el dominio no debe concederse nunca solo con una racha en un bloque del mismo día. El tiempo debe ser un bonus sobre contenidos ya dominados con exactitud (rondas de 1-5 minutos, «supera tu marca»), nunca un castigo ni un requisito para avanzar. Se recomienda **un único modelo**: Elo por destreza (habilidad del alumno frente a dificultad del ítem, con adivinación incluida) para elegir la dificultad con un acierto objetivo del 85 %, más un calendario de repaso expansivo (2-7-16-35-70 días) para la retención; todo cabe en `localStorage` y no necesita servidor. Las recompensas deben pagar el esfuerzo y la corrección de errores, no la velocidad ni la dificultad absoluta: como la dificultad se adapta, todo el alumnado gana recursos a un ritmo parecido.

> Convenciones: «(no verificado)» = dato que no se ha podido comprobar en una fuente primaria durante esta investigación. «Decisión de diseño» = valor propuesto por este documento, coherente con la evidencia pero no extraído literalmente de ella; hay que calibrarlo con el alumnado de Pablo.

---

## 1. Recuperación, espaciado e intercalado

### 1.1 Qué dice la evidencia

| Técnica | Qué es | Fuerza de la evidencia | Datos clave |
|---|---|---|---|
| Práctica de recuperación (evocar la respuesta en vez de reconocerla o releer) | Preguntas sin la solución delante | Dunlosky et al. (2013): utilidad **alta**. Pashler et al. (IES 2007): «usar cuestionarios para reexponer al contenido», evidencia **fuerte** | Revisión de Agarwal et al. (2021): 50 experimentos en aulas reales; el 57 % de los tamaños de efecto fueron medios o grandes. Según un resumen secundario, ninguno era de Primaria (no verificado en el artículo) |
| Práctica espaciada (distribuida) | Repartir la práctica en el tiempo | Dunlosky: utilidad **alta**. Pashler (IES 2007): evidencia **moderada** | Cepeda et al. (2008), más de 1 350 personas: el intervalo óptimo entre sesiones depende de cuándo se quiera recordar: ≈20-40 % del plazo si el examen es a 1 semana, ≈5-10 % si es a 1 año |
| Práctica intercalada (mezclar tipos de problema) | Cada ejercicio obliga a decidir qué estrategia toca | Dunlosky: utilidad **moderada** («muy prometedora») | Rohrer et al. (2014), 7.º curso (EE. UU.), 9 semanas, examen sorpresa a las 2 semanas: 72 % frente a 38 % (d = 1,05). Rohrer et al. (2015): d = 0,42 al día siguiente y 0,79 a los 30 días. Ensayo aleatorizado con 54 clases (Rohrer et al., 2020): 61 % frente a 38 % (d = 0,83) |
| Ejemplos resueltos alternados con problemas | Ver una solución, resolver uno parecido | Pashler (IES 2007): evidencia **moderada**. EEF (2017): evidencia «débil» en su revisión, pero lo recomienda | Se retiran progresivamente (ver apartado 4) |

Matices importantes para nuestro diseño:

- **Con alumnado de 4.º** (prismas, Taylor y Rohrer): justo después de practicar rendía mejor el grupo por bloques, pero 24 horas después el intercalado obtuvo 77 % frente a 38 % (dato tomado de una fuente secundaria, *American Educator* 2020). Es decir: **el bloque parece que funciona mejor mientras se practica, y es justo al revés cuando se mide más tarde**.
- **El rendimiento durante la práctica no es aprendizaje** (Soderstrom y Bjork, 2015): lo que se ve en la sesión es un índice poco fiable de lo que quedará. De aquí sale la regla anti «falso dominio» del apartado 2.
- **El espaciado no es mágico para procedimientos**: Ebersbach y Barzagar Nazari (2020) no hallaron un efecto robusto de la práctica distribuida sobre procedimientos matemáticos; en 3.º (multiplicación semiformal) el beneficio solo apareció en la prueba a 1 semana (Barzagar Nazari y Ebersbach, 2019). Schutte et al. (2015), 3.º, sumas: repartir la práctica a lo largo del día superó a un bloque único de 4 minutos, también a los 10 días. Conclusión prudente: el espaciado es muy seguro para **hechos** (tablas, complementos) y razonablemente bueno para procedimientos.
- **Pasarse de espaciado cuesta poco; quedarse corto cuesta mucho** (Pashler et al., 2007): «tiene sentido asegurarse de que hay suficiente espaciado; rara vez tiene sentido preocuparse por tener demasiado». La guía pide volver a exponer cada contenido clave al menos dos veces separadas por **varias semanas o meses**.
- Rosenshine (2012): repaso diario (en el experimento citado, 8 minutos al día), repaso semanal y mensual («repasar lo de la semana anterior cada lunes y lo del mes anterior cada cuarto lunes»).
- Guía IES 2021 (rec. 6): al introducir hechos más difíciles se mantienen los fáciles mezclados para que el alumno **discrimine**; el siguiente tema se introduce cuando el anterior es fluido tras muchas semanas.

### 1.2 Intervalos útiles a escala escolar

| Objetivo de retención | Intervalo entre repasos razonable | Fundamento |
|---|---|---|
| Recordarlo la semana que viene | 1-3 días | Cepeda 2008 (20-40 % de 7 días) |
| Recordarlo al final del trimestre (≈10 semanas) | 1-2 semanas | Interpolación de Cepeda 2008 (decisión de diseño) |
| Recordarlo el curso siguiente | 3-5 semanas | Cepeda 2008 (5-10 % de un año), Pashler 2007, repaso mensual de Rosenshine |

Propuesta de calendario de repaso de una destreza ya dominada: **2, 7, 16, 35 y 70 días** (decisión de diseño; expansivo). La ventaja del calendario expansivo frente a uno uniforme no está clara en la literatura (no verificado); se elige por economía: pocas preguntas mantienen muchas destrezas.

### 1.3 Cuándo conviene cada formato

| Situación | Formato | Motivo |
|---|---|---|
| Destreza nueva, primeras 10-20 preguntas | **Por bloques**, con ejemplo resuelto y apoyo visual | Reduce carga; IES 2021: no usar actividades cronometradas ni mezcla para introducir |
| Destreza en consolidación | Bloque corto + 2-3 preguntas mezcladas al final | Empieza la discriminación |
| Destreza dominada | **Intercalada y espaciada** dentro del modo Normal | Rohrer: el beneficio aparece en la prueba diferida |
| Problemas de enunciado | **Siempre mezclados** (que no se sepa de antemano la operación) | El valor de la mezcla es tener que elegir la estrategia; un bloque «de restar» regala la decisión |
| Hechos numéricos (tablas) | Conjuntos pequeños nuevos mezclados con los ya sabidos | IES 2021; McNeil et al. 2025: 3-4 hechos nuevos cada vez |

Consecuencia directa: **modo Entrenamiento = bloque elegido por el alumno; modo Normal = mezcla + repasos vencidos**. Y un tercer formato barato y valioso: «Entrenamiento mixto» (mezcla de todo lo ya dominado).

---

## 2. Aprendizaje para el dominio y «falso dominio»

- EEF (Toolkit, *mastery learning*): +5 meses de progreso de media (+6 en matemáticas); un criterio de dominio alto, «alrededor del 80 %», se asocia a los enfoques con más éxito.
- Rosenshine: tasa de éxito óptima ≈80 % durante la práctica guiada (en 4.º, 82 % de aciertos con los mejores docentes frente a 73 % con los menos eficaces); en repaso de lo ya sabido debe ser mayor (≈95 % según resúmenes de su trabajo anterior, no verificado). Además pide **sobreaprendizaje**: seguir practicando más allá del primer acierto hasta la automaticidad.
- En tutores inteligentes clásicos (Corbett y Anderson) el dominio se declara cuando la probabilidad estimada de saber la regla llega a 0,95.
- Burns et al. (2015), 15 402 alumnos de 3.º a 5.º: el alumnado con menos nivel necesita significativamente **más repeticiones** para retener un hecho de multiplicar; los hechos con 4, 5, 6 y 7 necesitan más que los de 2 y 3. El número de repeticiones no puede ser fijo.

### 2.1 Por qué aparece el falso dominio y cómo evitarlo

| Causa | Ejemplo | Contramedida en el motor |
|---|---|---|
| Adivinar en opción múltiple | Racha de 3 con 2 opciones: 12,5 % por puro azar; con 4 opciones: 1,6 % | Las preguntas de verdadero/falso o de 2 opciones **no cuentan** para el dominio. La evidencia de dominio exige respuesta construida (teclado numérico, arrastrar, marcar en la recta) |
| Práctica por bloques el mismo día | 10 de 10 en «restas con llevadas» a los 5 minutos de la explicación | Exigir evidencia en **≥ 2 días distintos** y una **comprobación diferida** (≥ 2 días después) antes de dar el dominio por confirmado |
| Banco de ítems pequeño | Se aprende «la respuesta de la pregunta 7» | Ítems generados por parámetros; cubrir todos los subtipos (con cero, sin cero, con resto…) |
| Ayudas y segundos intentos | Acierta siempre tras la pista | Solo cuentan los aciertos **a la primera y sin ayuda** |
| Dependencia del formato | Sabe 7 × 8 pero no «¿56 : 7?» ni un problema | El dominio de una destreza incluye sus formatos (directo, inverso, en contexto) |
| Rapidez sin exactitud | Responde deprisa para acabar | La rapidez solo se mide sobre aciertos; respuestas precipitadas no cuentan (apartado 8.4) |

### 2.2 Criterio de dominio propuesto (decisión de diseño)

Una destreza pasa a «dominada» cuando se cumple **todo**:

1. ≥ 15 respuestas válidas en total y ≥ 9 aciertos a la primera y sin ayuda en las **últimas 10** (probabilidad de lograrlo adivinando con 4 opciones: ≈0,003 %; con 2 opciones, ≈1,1 %, y el paso previo de 6 de 8 se superaría por azar el 14 % de las veces: por eso se excluyen).
2. Cobertura: al menos 1 acierto en cada subtipo de ítem de la destreza.
3. Práctica en ≥ 2 días naturales distintos.
4. Solo en destrezas de fluidez (hechos numéricos): mediana del tiempo de los aciertos ≤ umbral (propuesta: 4 s en tableta para respuestas de 1-2 cifras; el *Multiplication Tables Check* inglés de 4.º da 6 s por pregunta, 25 preguntas; media nacional 2024: 20,6 de 25, con 34 % de alumnado con la nota máxima).

Y se **confirma** («consolidada») al superar el primer repaso diferido. Un fallo en repaso no borra el progreso: baja un escalón de repaso (apartado 10).

---

## 3. Adaptatividad implementable en JS sin servidor

### 3.1 Comparación de modelos

| Modelo | Idea | Ventajas | Inconvenientes para este juego |
|---|---|---|---|
| **Leitner** (cajas) | Acierto: sube de caja (repaso más tarde). Fallo: vuelve a la caja 1 | Trivial; da espaciado | No estima dificultad ni elige nivel; pensado para tarjetas fijas |
| **SM-2** (SuperMemo) | I(1) = 1 día, I(2) = 6 días, I(n) = I(n−1) × EF; EF′ = EF + (0,1 − (5 − q)(0,08 + (5 − q)·0,02)), EF ≥ 1,3; si q < 3 se reinicia | Espaciado individual por ítem | Requiere autoevaluación 0-5 (poco fiable a los 8 años); solo para hechos discretos; no sirve para ítems generados |
| **BKT** (Corbett y Anderson) | Cuatro parámetros por destreza: P(L0), P(T), P(G), P(S). Tras acierto: P(L\|ok) = P(L)(1−S) / [P(L)(1−S) + (1−P(L))G]; tras fallo: P(L\|ko) = P(L)·S / [P(L)·S + (1−P(L))(1−G)]; luego P(L) ← P(L\|obs) + (1 − P(L\|obs))·T | Da una «probabilidad de saberlo» interpretable; umbral clásico 0,95 | Los parámetros hay que ajustarlos con datos (no tenemos servidor); problema de identificabilidad; trata todos los ítems de la destreza como igual de difíciles; no olvida |
| **Elo** alumno-ítem (Klinkenberg et al. 2011, *Math Garden*; Pelánek 2016) | Cada respuesta es una «partida» entre la habilidad θ del alumno y la dificultad d del ítem | Una sola fórmula; sigue una habilidad que cambia; admite adivinación y niveles de dificultad; permite fijar un acierto objetivo | Sin servidor no se pueden calibrar las dificultades con datos de población: hay que fijarlas a mano por nivel |
| Regla del 85 % (Wilson et al. 2019) | Error óptimo ≈15,87 % para aprendizaje por descenso de gradiente en clasificación binaria con ruido gaussiano | Da un número objetivo | Es un resultado **teórico** (perceptrones, redes, un modelo de aprendizaje perceptivo en monos); con otro ruido el óptimo baja al 82 % o al 75 %; los autores avisan de que en educación depende de muchos factores |

Datos empíricos sobre el acierto objetivo en práctica adaptativa real:

- *Math Garden* (Jansen et al. 2013; 207 niños de los grados 3 a 6, 6 semanas; condiciones de 60 %, 75 % y 90 % de acierto prefijado según la cita de Papoušek y Pelánek): **a mayor tasa de acierto, más problemas intentados y mayor mejora**; la ansiedad matemática bajó por igual en todas las condiciones.
- Papoušek y Pelánek (2015), geografía, experimento en línea: el acierto real más motivador fue ≈65-70 %, pero **quienes usaban el sistema en la escuela preferían preguntas más fáciles (≈75 %)**. Citan además a Lomas et al.: en un juego de recta numérica, cuanto más fácil, más enganche (relación monótona).
- Rosenshine: ≈80 %.

Conclusión: para 8-10 años en contexto escolar, **85 % como objetivo por defecto** (90 % en «modo tranquilo» y para alumnado con ansiedad o NEAE; 80 % como opción «reto»). Por debajo del 70 % real, el motor debe bajar la dificultad sin que se note.

### 3.2 Modelo recomendado: Elo por destreza con dificultad fijada por nivel + calendario de repaso

**Fórmulas** (σ(x) = 1 / (1 + e^(−x)); todo en escala logit):

```
Probabilidad de acierto:   P = g + (1 − g) · σ(θ − d)
   θ = habilidad del alumno EN ESA DESTREZA
   d = dificultad del nivel del ítem (fijada por diseño, de −3 a +3)
   g = probabilidad de acertar al azar: 1/k con k opciones; 0 en respuesta construida

Actualización tras cada respuesta válida (r = 1 acierto a la primera sin ayuda; r = 0 en otro caso):
   θ ← θ + K(n) · (r − P)
   K(n) = max(0,15 ; 1 / (1 + 0,05 · n))        n = respuestas válidas previas en la destreza

Dificultad que hay que pedir para lograr el acierto objetivo p*:
   d* = θ − ln( (p* − g) / (1 − p*) )
   Ejemplos: p* = 0,85 y g = 0    → d* = θ − 1,73
             p* = 0,85 y g = 0,25 → d* = θ − 1,39
             p* = 0,90 y g = 0    → d* = θ − 2,20
             p* = 0,80 y g = 0    → d* = θ − 1,39
```

Origen: la forma con adivinación `1/k + (1 − 1/k)/(1 + e^−(θ−d))` y la función de incertidumbre `U(n) = a/(1 + b·n)` con a = 1 y b = 0,05 son de Pelánek (2016), que la recomienda como buen punto de partida; otros trabajos usan K fijo = 0,4. El **suelo de 0,15** es decisión de diseño: Pelánek indica que si la habilidad cambia (y aquí el alumno está aprendiendo) K no debe tender a cero.

Por qué no usar el tiempo de respuesta en la fórmula: *Math Garden* usa la regla «alta velocidad, alto riesgo» (puntuación = (2·acierto − 1)·(a·d − a·t)), que funciona cuando el reloj es visible y forma parte del juego. Aquí el tiempo solo se usa (a) como criterio adicional de fluidez en hechos numéricos y (b) para detectar respuestas precipitadas.

**Dificultad sin servidor:** cada generador de ítems define niveles con una d fijada a mano (por ejemplo, resta sin llevadas d = −2; con una llevada d = −0,5; con cero intermedio d = +1). Si algún día hay sincronización, se recalibran con datos reales; el formato ya lo permite.

**Estructura de datos por alumno** (un objeto JSON en `localStorage`, clave `<juego>-perfil-<alias>`; sin datos personales):

```js
{
  v: 1,
  ajustes: { pObjetivo: 0.85, modoTranquilo: false, sinTiempo: false, lecturaVoz: false },
  hoy: { dia: 20786, items: 34, minutos: 11 },          // para la dosis diaria
  destrezas: {
    "resta.llevadas.3cifras": {
      estado: "aprendiendo",      // bloqueada | nueva | aprendiendo | consolidando | dominada | consolidada | atascada
      th: -0.4,                   // habilidad θ (logit)
      n: 23,                      // respuestas válidas
      ult: [1,1,0,1,1,1,1,0,1,1], // últimas 10 (1 = acierto a la primera sin ayuda)
      tms: [5200, 4100, 6100],    // últimos tiempos de acierto en ms (máx. 10)
      sub: { sinCero: 5, conCero: 1, dosLlevadas: 2 },   // aciertos por subtipo (cobertura)
      dias: 3,                    // días distintos con práctica
      ultDia: 20786,              // último día de práctica (días desde 1970)
      caja: 0,                    // escalón de repaso 0..5
      prox: 0,                    // día del próximo repaso (0 = no programado)
      fallosSeg: 0,               // fallos seguidos
      sesionesSinAvance: 0,       // para detectar atasco
      err: { MENOR_DE_MAYOR: 4, CERO_PRESTA: 1 }         // recuento por tipo de error diagnosticado
    }
  },
  hechos: { "7x8": { a: 5, f: 3, t: 4300, caja: 1, prox: 20790 } }   // opcional: detalle por hecho de las tablas
}
```

Tamaño estimado: ≈250 bytes por destreza; con 150 destrezas y 121 hechos de tablas, menos de 60 kB por perfil (muy por debajo del límite habitual de `localStorage`).

**Arranque en frío:** θ inicial = d del primer nivel + 1 (acierto esperado ≈73 %); con K ≈ 1 al principio, 4-6 respuestas bastan para situar al alumno. Opcional: «prueba de nivel» de 5 ítems en escalera al desbloquear una destreza.

---

## 4. Retroalimentación

| Cuestión | Evidencia | Decisión para el juego |
|---|---|---|
| ¿Inmediata o diferida? | Shute (2008): para tareas difíciles, para conocimiento procedimental y para alumnado de bajo rendimiento, **inmediata**; la diferida puede favorecer la transferencia en alumnado avanzado. IES 2021: corrección inmediata, y el alumno **corrige su error antes de seguir**. Fyfe y Rittle-Johnson (2016), 2.º: retroalimentación inmediata por ordenador frente a ninguna, 86 frente a 65 puntos | Inmediata siempre, tras cada respuesta |
| ¿Solo «bien/mal» o explicativa? | EEF 2017: específica, clara, que diga **cómo mejorar** en vez de solo dar la respuesta, y escasa para que tenga valor. Metaanálisis de Van der Kleij et al. (2015), 40 estudios en entornos informáticos: la elaborada supera a la que solo verifica (cifras exactas no verificadas) | Explicación breve ligada al **tipo de error** detectado |
| ¿Pistas o corrección directa? | Shute: el alumnado novel o con dificultades necesita retroalimentación **directiva y andamiaje**; las pistas abiertas funcionan mejor con el avanzado | Primera pista orientada; si falla otra vez, ejemplo resuelto |
| ¿Elogio? | Shute: evitar el elogio a la persona y las comparaciones normativas; el alumnado de bajo rendimiento debe recibir comparación **consigo mismo** | Mensajes sobre la tarea y sobre el progreso propio |
| ¿Puede sobrar? | Fyfe y Rittle-Johnson (2015), 2.º-3.º: la retroalimentación ayudó a quienes tenían poco conocimiento previo y **perjudicó** a quienes tenían conocimiento moderado (en resolución exploratoria) | En acierto: confirmación mínima (medio segundo), sin explicaciones no pedidas |
| Programas que «premian con fuegos artificiales» | IES 2021: elegir programas que **obliguen a corregir el propio error** antes de pasar al siguiente problema | La corrección es parte de la mecánica |
| Ejemplos resueltos | Pashler 2007 (moderada); EEF: completos, incompletos o **con errores típicos para detectar** | Usarlos tras el segundo fallo y como actividad propia («encuentra el error») |

### Protocolo propuesto por respuesta

1. **Acierto a la primera:** confirmación breve + recompensa. Cuenta para el dominio.
2. **Primer fallo:** «Todavía no» (nunca «mal») + pista específica si el error coincide con un distractor diagnóstico (p. ej. «has restado el pequeño del grande en las decenas») o pista genérica de estrategia. Mismo ítem, **segundo intento**. No cuenta como acierto para el dominio, pero sí da recompensa reducida.
3. **Segundo fallo:** ejemplo resuelto paso a paso con apoyo visual (bloques, recta, barra) del mismo ítem; a continuación un **ítem gemelo** (misma estructura, otros números) que el alumno resuelve. Recompensa por completar la corrección.
4. **2-3 fallos seguidos en la destreza:** el motor baja la dificultad (θ ya ha caído), activa el modo con apoyos y las dos preguntas siguientes de esa destreza son del nivel inferior. En modo Normal se cambia de destreza durante un rato (no encadenar más de 3 fallos).
5. **Atasco** (decisión de diseño: ≥ 30 respuestas y 3 sesiones sin acercarse al criterio; el concepto de *wheel-spinning* es de Beck y Gong, 2013, umbral no verificado): estado «atascada», se deja de proponer en modo Normal, se ofrece la destreza previa y una mini-lección manipulativa, y **se avisa al docente** en el panel. Insistir con más preguntas iguales no sirve.

---

## 5. Tiempo y presión

| Fuente | Qué dice |
|---|---|
| Guía IES 2021, rec. 6 (evidencia **fuerte**, 27 estudios) | Incluir regularmente actividades cronometradas de **1 a 5 minutos** como una parte de la intervención. Solo sobre contenido **ya aprendido** («no usarlas para introducir conceptos ni operaciones»). Asegurar antes una estrategia eficiente. Empezar con ítems fáciles. Registrar el progreso en una gráfica y fijar metas de «igualar o superar» la marca propia; gráficas **privadas**; la meta de grupo reduce la presión individual. El objetivo son respuestas correctas, no intentadas. Las fichas cronometradas sin más no funcionan |
| Fuchs et al. (2013), 1.º en riesgo, 16 semanas | Práctica con velocidad frente a sin velocidad: mejor en cálculo simple (TE 0,51) y complejo (0,21); sin diferencia en problemas |
| McNeil, Jordan, Viegut y Ansari (2025) | Ciclo: comprensión conceptual → práctica breve cronometrada → discusión. La práctica cronometrada **solo cuando ya hay alta exactitud**. Sesiones de 2-10 minutos varias veces por semana; 3-4 hechos nuevos cada vez. Los exámenes cronometrados con consecuencias son «mala idea» |
| Boaler (2012, 2014) y NCTM (2023) | Sostienen que las pruebas cronometradas causan ansiedad matemática temprana y que «deben evitarse». La afirmación causal no se apoya en estudios experimentales |
| Maki et al. (2024), 113 alumnos de 4.º y 5.º | Sin diferencias significativas de ansiedad declarada entre tiempo anunciado y tiempo oculto; más ansiedad en los problemas **difíciles**. Limitaciones: muestra pequeña, autoinforme |
| Caviola et al. (2017), revisión | La presión de tiempo «en general actúa como estresor» y lleva a estrategias peores, pero la evidencia es escasa y **no** muestra de forma consistente que perjudique más a quien tiene ansiedad matemática alta |
| EEF (2017) | La ansiedad matemática sobrecarga la memoria de trabajo y lleva a evitar las matemáticas; aparece ya en los primeros cursos; se sabe poco sobre cómo reducirla. Las intervenciones deben motivar, «no aburrir ni causar ansiedad» |

Síntesis: **el cronómetro no está prohibido por la evidencia, lo que está contraindicado es cronometrar lo que aún no se sabe, comparar públicamente y castigar la lentitud**. La dificultad excesiva genera más ansiedad que el reloj.

Reglas para el juego:

1. Nunca hay límite de tiempo en destrezas en estado «nueva» o «aprendiendo», ni en problemas de enunciado.
2. La fluidez se trabaja en **retos relámpago opcionales** de 60-90 segundos sobre hechos ya exactos (≥ 90 % de acierto): cuenta cuántas correctas, compara solo con la marca propia, sin cuenta atrás agresiva (barra tranquila, sin rojo ni sonido de alarma).
3. El tiempo solo **suma** (bonus de «respuesta ágil» y de marca personal); responder despacio y bien da la recompensa completa.
4. **Modo tranquilo** (por alumno, activable por el docente o la familia): sin retos relámpago ni bonus de rapidez, acierto objetivo del 90 %, y el criterio de fluidez del dominio se sustituye por exactitud sostenida en más días.
5. Nada de tablas de clasificación de velocidad entre alumnos.

---

## 6. Concreto-pictórico-abstracto y manipulativos virtuales

- **Manipulativos físicos** (Carbonneau et al., 2013; 55 estudios, N = 7 237): efecto global d = 0,37 frente a enseñanza solo simbólica. En retención: mucho mayor con **alta guía** instruccional (0,90 frente a 0,19), mayor en fracciones (0,93) que en aritmética (0,39), y mayor en edades de 7-11 años (0,81). Los objetos **sobrios** superan a los perceptualmente ricos en retención (0,77 frente a 0,28) y en resolución de problemas (0,80 frente a −0,27); en transferencia ocurre al revés (0,48 frente a −0,02).
- **Manipulativos virtuales** (Moyer-Packenham y Westenskow, 2013): efecto moderado ≈0,34 frente a otros tratamientos (cifra tomada de una cita posterior de las autoras; recuento de estudios no verificado).
- **EEF 2017 (rec. 2):** los manipulativos son un andamio **temporal** con propósito claro; hay que enlazarlos explícitamente con el símbolo; no deben servir solo para «sacar la respuesta»; demasiadas representaciones a la vez confunden. La **recta numérica** es «particularmente eficaz»; hay evidencia fuerte para los **diagramas** en resolución de problemas (incluye el modelo de barras).
- **IES 2021:** representaciones concretas y semiconcretas bien elegidas (rec. 3, fuerte) y recta numérica (rec. 4, fuerte).
- **IES fracciones (2010):** la recta numérica como representación central de las fracciones (rec. 2, moderada).
- **Pashler 2007:** conectar lo concreto con lo abstracto (moderada). La secuencia CPA / «desvanecimiento de lo concreto» (Fyfe et al., 2014) es prometedora pero con base empírica limitada (no verificado en esta investigación).

| Representación | Para qué (2.º ciclo; saberes de la Orden de 30 de mayo de 2023) | Evidencia | Cómo usarla en pantalla |
|---|---|---|---|
| Bloques de base 10 | Valor posicional hasta 9 999, llevadas (MAT.2.A.2.3, A.4.1) | Buena (IES 2021; Carbonneau) | Arrastrar; **canjear** 10 unidades por 1 decena con animación; el número escrito se actualiza a la vez |
| Recta numérica | Orden, redondeo, saltos de suma y resta, fracciones, reloj como recta (A.2.3, A.4.2) | **La más sólida** (EEF, IES 2021, IES 2010) | Marcar un punto, dar saltos, rectas apiladas para comparar fracciones; pocas marcas rotuladas |
| Matriz de puntos o cuadrícula | Tablas, conmutativa, distributiva; perímetro y superficie (A.3.3, C.4.1) | Coherente con el currículo («disposición en cuadrículas») | Pintar filas × columnas; partir la matriz (7 × 8 = 5 × 8 + 2 × 8) |
| Barras de fracciones | Fracción como parte y como medida, equivalencia, comparación (A.2.4) | Buena en fracciones (Carbonneau) | Barras apiladas de la misma unidad; siempre junto a la recta |
| Modelo de barras | Problemas de cambio, combinación, comparación, «veces más» (A.3.2, A.3.5) | Diagramas: fuerte (EEF, IES) | El alumno arrastra las etiquetas a las barras **antes** de calcular |
| Regletas | Composición, complementos | Razonable; menos estudiada aislada (no verificado) | Opcional; se solapa con las barras |
| Geoplano o cuadrícula | Figuras, perímetro, simetría (C.1.4, C.3) | Citado en el currículo; evidencia específica escasa (no verificado) | Tocar vértices; contar lados frente a contar cuadros |
| Balanza | Igualdad como equivalencia, dato desconocido (D.3.1, D.3.2) | Coherente con EEF (el igual como equivalencia) | Platos con expresiones; se equilibra al acertar |
| Monedas y billetes | Euros y céntimos, cambio (A.5.1) | — | Arrastrar monedas reales en proporción |
| Reloj con agujas enlazadas | Lectura de la hora, duraciones (B.1.3, B.2.2) | Ver errores del apartado 7 | Mover el minutero arrastra la aguja horaria; alternar con el digital |

Reglas de uso: (1) una representación principal por destreza y como máximo dos en pantalla; (2) aspecto sobrio (el arte del juego va alrededor, no dentro del material); (3) el apoyo **se retira**: fase 1 con manipulativo activo, fase 2 con dibujo estático, fase 3 solo símbolos; el dominio se certifica en la fase 3; (4) vuelve automáticamente tras dos fallos o como pista; (5) siempre visible la escritura simbólica enlazada.

---

## 7. Errores y concepciones erróneas típicas de 3.º-4.º

Catálogo para **diagnóstico por tipo de error** y generación de distractores. Elaborado a partir de la literatura citada (teoría de la reparación de Brown y VanLehn sobre la resta, con 76 tipos de error catalogados; guías IES; EEF; textos de Hansen y de Ryan y Williams que recomienda la EEF) y de conocimiento didáctico general. **Las frecuencias relativas no están verificadas**: conviene que Pablo valide y priorice con su experiencia. La EEF define la concepción errónea como una idea que produce un patrón **sistemático** de errores, a menudo una regla válida aplicada fuera de su contexto.

Uso: cada ítem genera su respuesta correcta y 2-3 respuestas erróneas con código. Si la respuesta del alumno (también en respuesta abierta) coincide con una de ellas, se suma al contador `err` y se dispara la pista específica. Con 3 apariciones del mismo código en una destreza se programa una mini-lección dirigida.

### 7.1 Numeración y valor posicional

| Código | Error | Ejemplo | Regla del distractor |
|---|---|---|---|
| NUM_DICTADO | Escribe como se dice | «tres mil cuarenta y cinco» → 300045 o 3045 mal colocado | Concatenar las partes |
| NUM_CERO | Omite el cero intermedio | «dos mil seis» → 26 o 206 | Quitar ceros |
| NUM_CIFRA_VALOR | Confunde cifra con valor | En 4 372 «el 3 vale 3» | Devolver la cifra o la posición contigua |
| NUM_MAS_CIFRAS | Compara por la primera cifra | 989 > 1 002 | Elegir el que empieza por cifra mayor |
| NUM_REDONDEO | Trunca o redondea siempre hacia abajo o hacia arriba | 3 478 a la centena → 3 400 | Truncar; redondear al orden vecino |
| NUM_DESCOMP | Descomposición no canónica imposible | 3 centenas y 14 decenas → 314 | Yuxtaponer |
| NUM_ROMANOS | Suma todos los símbolos | IX → 11; 4 → IIII | Sumar sin restar |
| NUM_ORDINAL | Confunde ordinal y cardinal o partitivo | «doceavo» por «duodécimo» | — |

### 7.2 Suma y resta

| Código | Error | Ejemplo | Regla del distractor |
|---|---|---|---|
| SUM_SIN_LLEVADA | Olvida la llevada | 47 + 38 = 75 | Sumar columnas módulo 10 |
| SUM_LLEVADA_ESCRITA | Escribe la suma completa de cada columna | 47 + 38 = 715 | Concatenar sumas parciales |
| SUM_ALINEA_IZQ | Alinea por la izquierda | 345 + 23 = 575 | Desplazar el sumando corto |
| RES_MENOR_DE_MAYOR | Resta el menor del mayor en cada columna | 52 − 38 = 26 | \|a − b\| por columna |
| RES_NO_DESCUENTA | Pide prestado pero no descuenta la decena | 52 − 38 = 24 (hace 12 − 8, pero luego 5 − 3) | Resultado correcto + 10 (o + 100) |
| RES_CERO_PRESTA | Atraviesa mal el cero | 304 − 128: convierte 0 en 9 sin tocar las centenas → 276 | Resultado correcto + 100 |
| RES_CERO_MENOS_N | 0 − n = n, o 0 − n = 0 | 400 − 37 = 437 o 400 | Copiar la cifra de abajo o poner 0 |
| RES_ORDEN | Invierte minuendo y sustraendo en horizontal | 23 − 58 «= 35» | b − a |
| MENTAL_COMPENSA | Compensa en el sentido equivocado | 64 − 29 → 64 − 30 − 1 = 33 | Corregir con el signo contrario |
| IGUAL_OPERADOR | El «=» significa «pon el resultado» | 8 + 4 = ▢ + 5 → 12 o 17 | a + b; a + b + c |

### 7.3 Multiplicación

| Código | Error | Ejemplo | Regla del distractor |
|---|---|---|---|
| MUL_SUMA | Suma en vez de multiplicar | 6 × 4 = 10 | a + b |
| MUL_VECINA | Producto de la tabla de al lado | 7 × 8 = 48, 54, 63 | a × (b ± 1), (a ± 1) × b |
| MUL_CERO_UNO | n × 0 = n; n × 1 = n + 1 | 7 × 0 = 7 | Devolver n; n + 1 |
| MUL_X10 | «Añadir un cero» mal aplicado | 30 × 40 = 120; 105 × 10 = 1 500 | Quitar o cambiar un cero |
| MUL_LLEVADA | Olvida la llevada o la suma antes de multiplicar | 36 × 4 = 124 o 204 | Sin llevada; (cifra + llevada) × n |
| MUL_PARCIAL | Multiplica solo unidades con unidades y decenas con decenas | 23 × 14 = 212 | a₁b₁ y a₂b₂ concatenados |
| MUL_DESPLAZA | No desplaza el segundo producto parcial | 23 × 14 = 92 + 23 = 115 | Sumar parciales sin desplazar |
| MUL_AGRANDA | «Multiplicar siempre agranda» | Falla estimaciones con 0 y 1 (y, más adelante, con fracciones) | — |

Hechos más difíciles (para ponderar el repaso): según el Departamento de Educación inglés, las tablas del 6, 7, 8, 9 y 12 (cita secundaria). En un estudio escolar pequeño de 2013 (232 niños, más de 60 000 respuestas) el peor fue 6 × 8 (≈63 % de error); también destacan 7 × 8, 6 × 7, 8 × 4, 6 × 9 y 7 × 9 (fuentes secundarias, no verificado). La interferencia entre productos parecidos (24, 28, 42, 48, 54, 56) es la explicación habitual de por qué los distractores «de tabla vecina» son tan plausibles.

### 7.4 División

| Código | Error | Ejemplo | Regla del distractor |
|---|---|---|---|
| DIV_ORDEN | «Se divide el mayor entre el menor» / conmutativa | 4 : 20 = 5 | b : a |
| DIV_RESTO_IGNORA | Olvida el resto | 17 : 5 = 3 | Cociente sin resto |
| DIV_RESTO_MAYOR | Deja un resto ≥ divisor | 17 : 5 = 2 resto 7 | Cociente − 1, resto + divisor |
| DIV_RESTO_CONTEXTO | No interpreta el resto | 26 niños, coches de 4 → «6» en vez de 7; «6,5 coches» | Truncar cuando hay que redondear arriba y viceversa |
| DIV_CERO_COCIENTE | Omite el cero en el cociente | 612 : 6 = 12 | Quitar el cero |
| DIV_REPARTO_AGRUPA | Solo entiende repartir, no agrupar | «¿Cuántas bolsas de 4 con 20?» | Confundir el papel del divisor |
| DIV_INVERSA | No usa la multiplicación como prueba | 56 : 7 sin apoyo en 7 × 8 | Productos vecinos (48 : 6, 63 : 7) |
| DIV_ACHICA | «Dividir siempre achica» | — | — |

### 7.5 Fracciones (propias, denominador hasta 12)

| Código | Error | Ejemplo | Regla del distractor |
|---|---|---|---|
| FRA_DOS_NUMEROS | La fracción son dos números naturales sueltos | 1/2 + 1/8 = 2/10 (ejemplo de la EEF y de la guía IES) | Sumar numeradores y denominadores |
| FRA_DEN_MAYOR | A mayor denominador, mayor fracción | 1/8 > 1/3 (ejemplo de la guía IES) | Ordenar por denominador |
| FRA_NUM_SOLO | Compara solo numeradores | 3/10 > 2/3 | Ordenar por numerador |
| FRA_PARTES_DESIGUALES | No exige partes iguales | Figura en 3 trozos desiguales = «1/3» | Contar partes sin mirar el tamaño |
| FRA_PARTE_PARTE | Cuenta sombreadas frente a no sombreadas | 3 de 5 sombreadas → 3/2 | n / (total − n) |
| FRA_INVIERTE | Intercambia numerador y denominador | 3/4 → «4/3» | Invertir |
| FRA_RECTA_CUENTA | En la recta cuenta marcas, no intervalos, o toma el segmento entero como unidad | Sitúa 1/4 en la cuarta marca de 0 a 2 | Posición ± 1 marca; unidad = longitud total |
| FRA_CANTIDAD | Fracción de una cantidad: divide por el numerador o no multiplica | 2/3 de 12 = 6 o 4 | n : numerador; n : denominador |
| FRA_UNIDAD | Con una colección, cada objeto es «uno» | 1/4 de 12 huevos = 1 huevo | Devolver el numerador |
| FRA_EQUIV_SUMA | Equivalencia por suma | 1/2 = 2/3 («sumo 1 arriba y abajo») | (a + k)/(b + k) |

### 7.6 Medida, tiempo y dinero

| Código | Error | Ejemplo | Regla del distractor |
|---|---|---|---|
| MED_FACTOR | Factor de conversión equivocado | 3 m = 30 cm; 2 kg = 200 g | × 10, × 100, × 1 000 cruzados |
| MED_SENTIDO | Multiplica cuando hay que dividir | 300 cm = 30 000 m | Operación inversa |
| MED_NUMERO_MAYOR | «Número más grande = cantidad mayor» | 250 g > 2 kg | Comparar sin convertir |
| MED_REGLA_UNO | Mide desde el 1 o desde el borde | Lápiz de 7 cm → «8» | + 1 |
| MED_MIXTA | Concatena unidades | 1 m 5 cm = 15 cm o 150 cm | Yuxtaponer |
| MED_ESTIMA | Sin referentes | «Una puerta mide 20 m» | Órdenes de magnitud vecinos |
| TIE_AGUJAS | Confunde las agujas | 3:40 → «8 y 15» | Intercambiar papeles |
| TIE_MINUTERO_NUM | Lee el número del minutero como minutos | Minutero en el 4 → «:04» (documentado: 10:04 por 10:20) | Número en vez de × 5 |
| TIE_HORA_SIGUIENTE | Con la aguja horaria cerca de la hora siguiente lee esa | 2:50 → «3:50» | Hora + 1 |
| TIE_MENOS | «Menos cuarto», «menos veinte» | 6:45 → «las 6 menos cuarto» | Hora sin + 1 |
| TIE_BASE60 | Opera el tiempo en base 10 | 1 h 30 min = 130 min; 2:50 + 0:20 = 2:70 | Aritmética decimal |
| TIE_DURACION | Resta horas sin cruzar la hora en punto | De 9:45 a 10:15 = «70 min» o «1 h 30» | Restar como decimales |
| TIE_24H | Formato de 24 horas | 15:00 = «las 5» | Hora − 10 |
| DIN_CENTIMOS | Céntimos como enteros o coma mal puesta | 2 € y 5 cts = 2,5 €; 0,75 + 0,5 = 0,80 | Quitar o mover el cero; alinear por la derecha |
| DIN_CAMBIO | Devuelve mal al cruzar el euro | Paga 5 €, cuesta 3,65 → 2,35 o 2,45 | Error de llevada en decimales |
| DIN_MONEDAS | Cuenta monedas, no valor | 3 monedas de 20 cts > 1 de 1 € | Número de piezas |

Estudios consultados sobre el reloj: los errores de leer el minutero como su número y de confundir agujas están documentados (Brace et al., 2019; estudio con alumnado en riesgo de discalculia: 12 de 20 confundían las agujas), y la aguja horaria es más difícil de colocar que el minutero en 2.º y 4.º (*Journal of Numerical Cognition*, 2018, n = 48).

### 7.7 Geometría y perímetro

| Código | Error | Ejemplo | Regla del distractor |
|---|---|---|---|
| GEO_PERIM_AREA | Confunde perímetro con superficie | Rectángulo 3 × 5: «15» de perímetro | a × b |
| GEO_PERIM_DOS | Suma solo los lados rotulados | Rectángulo 3 × 5 → 8 | a + b |
| GEO_PERIM_CUADROS | Cuenta cuadros del borde en vez de lados | En cuadrícula, esquinas mal contadas | Perímetro − 4 |
| GEO_MISMA_AREA | «Igual superficie ⇒ igual perímetro» | 2 × 6 y 3 × 4 | — |
| GEO_PROTOTIPO | Solo reconoce la figura en posición típica | Cuadrado girado = «rombo»; triángulo «boca abajo» no es triángulo | Ejemplos y no ejemplos girados |
| GEO_SIMETRIA | Traslada en vez de reflejar; eje oblicuo | — | Figura trasladada |
| GEO_ANGULO | Juzga el ángulo por la longitud de los lados | — | El de lados más largos |
| GEO_PARALELAS | Paralela y perpendicular intercambiadas; perpendicular = «vertical» | — | — |
| GEO_ITINERARIO | Giro a derecha e izquierda desde su punto de vista y no desde el del personaje | — | Giro contrario |

### 7.8 Problemas, patrones y datos

| Código | Error | Ejemplo | Regla del distractor |
|---|---|---|---|
| PRO_PALABRA_CLAVE | Opera según la palabra («más» → sumar) | «Ana tiene 12 cromos, **5 más que** Luis. ¿Cuántos tiene Luis?» → 17 | Operación contraria (error de inversión) |
| PRO_COMPARA_VECES | «Veces más» tratado como suma | «3 veces más que 8» → 11 | a + b |
| PRO_TODOS_NUMEROS | Usa todos los números del enunciado | Dato sobrante sumado (el currículo pide trabajar «datos que sobran», A.3.7) | Incluir el dato sobrante |
| PRO_UN_PASO | Se queda en el primer paso de un problema de dos | Da el resultado intermedio | Resultado intermedio |
| PRO_CAMBIO_INICIO | Incógnita al inicio o en el cambio | «Tenía algunos, gané 7 y tengo 15» → 22 | a + b |
| PRO_UNIDAD | Responde con el número sin la magnitud o con otra | — | Misma cifra, otra unidad |
| PAT_REGLA | Sigue la serie con la diferencia del primer par | 2, 4, 8, … → 10 | Aditiva en serie multiplicativa |
| DAT_ESCALA | En gráficos lee la altura sin la escala | Pictograma en el que cada símbolo vale 2 → cuenta símbolos | Valor : escala |
| DAT_MODA | Confunde el más frecuente con el mayor valor | — | Máximo |

Sobre los problemas de comparación: Lewis y Mayer (1987) formularon la hipótesis de consistencia (cuando el término relacional contradice la operación necesaria aparecen **errores de inversión**); Stern (1993) lo resume para Primaria en seis estudios; en un estudio con 285 alumnos de 1.º a 4.º el efecto era mayor en 1.º y disminuía cada curso, y el error más frecuente era la inversión.

---

## 8. Motivación, recompensas y equidad

### 8.1 Qué se sostiene y qué no

| Idea | Evidencia | Lectura para el juego |
|---|---|---|
| Autodeterminación: autonomía, competencia y vínculo | Marco teórico amplio (Deci y Ryan); base del análisis de recompensas | Dar elección real, mostrar competencia creciente, ciudad compartible con la clase |
| Sobrejustificación | Deci, Koestner y Ryan (1999, 2001; 128 experimentos): las recompensas tangibles **esperadas** reducen la motivación intrínseca medida como elección libre (d = −0,34; −0,40 si se dan por participar, −0,36 por completar, −0,28 por rendimiento), y **más en niños** que en universitarios. Las **inesperadas** no la reducen (d = 0,01). La retroalimentación positiva informativa la aumenta (d = 0,33), menos en niños (0,11, no significativo); dada con estilo controlador la reduce (−0,44) | Riesgo real: «mates = peaje para conseguir monedas». Hay que integrar las matemáticas en la ficción y evitar el tono de soborno |
| Mentalidad de crecimiento | Sisk et al. (2018): correlación mentalidad-rendimiento r = 0,10; intervenciones d = 0,08. Macnamara y Burgoyne (2023; 63 estudios): d = 0,05 y d = 0,02 en los estudios de mayor calidad. Yeager et al. (2019): mejora de notas en alumnado de bajo rendimiento de secundaria (magnitud no verificada) | **No** invertir en «mensajes de mentalidad» esperando aprendizaje. Sí en lo que la sustenta de forma tangible: ver el propio progreso |
| Elogio del proceso | Mueller y Dweck (1998) (no verificado; réplicas dispares). Shute (2008): el elogio a la persona distrae; retroalimentación centrada en la tarea | Mensajes sobre lo hecho («has corregido la llevada»), no sobre el niño («qué listo») |
| Ver el progreso propio | IES 2021: registrar la puntuación en una gráfica motiva; metas de «igualar o superar»; gráficas privadas | Panel personal de destrezas y marcas |
| Éxito frecuente | Jansen et al. (2013): más acierto → más práctica → más mejora | Acierto objetivo 85-90 % |
| Actitudes | EEF: el gusto por las matemáticas cae con la edad (no les gusta al 17 % en 5.º inglés y al 48 % en 9.º); poca evidencia de cómo fomentarlo | Cuidar la experiencia; no prometer efectos |

El currículo andaluz lo respalda: criterio 7.2 de 2.º ciclo, «valorando el error como una oportunidad de aprendizaje».

### 8.2 Diseño de recompensas que paga el esfuerzo

1. **La adaptación es el mecanismo de equidad.** Si todos aciertan ≈85 % en su nivel, todos ganan recursos a un ritmo parecido. Por tanto la recompensa **no** debe escalar con la dificultad absoluta ni con el curso (como mucho, un 10-20 %).
2. Recompensa base por respuesta correcta a la primera; **recompensa reducida pero no nula** por corregir tras la pista; recompensa por completar el ítem gemelo tras un ejemplo resuelto. Fallar nunca quita recursos.
3. Bonus por **mejora personal** (superar la marca propia, dominar una destreza, superar un repaso), no por rapidez absoluta.
4. Bonus de **constancia espaciada**: «repaso del día» y volver otro día valen más que encadenar 200 preguntas hoy (rendimientos decrecientes a partir de la dosis diaria, apartado 9).
5. Las matemáticas son **endógenas** a la ficción siempre que se pueda: calcular las vallas del huerto (perímetro), repartir material entre aulas (división con resto), el cambio en la tienda del colegio (euros). Menos «resuelve 5 sumas para acelerar», más «el encargo necesita este cálculo».
6. Recompensas **sorpresa** ocasionales (no anunciadas) y elección de qué construir (autonomía).
7. Las matemáticas aceleran, pero **nunca son un muro**: el tiempo de construcción avanza igual; nadie se queda bloqueado por no saber.
8. Sin clasificaciones individuales públicas; metas colectivas de clase («entre todos, 500 respuestas correctas esta semana»: IES 2021, la meta de grupo reduce la presión).

### 8.3 Adaptaciones concretas (NEAE, discalculia, TDAH, dislexia)

La evidencia específica de diseño de interfaz es escasa: Calcularis (piloto, 32 niños con dificultades, 20 minutos al día 5 días por semana durante 6-12 semanas, mejoras en representación numérica y operaciones); Laurillard (2016) propone tareas constructivas con retroalimentación intrínseca para la discalculia (prevalencia estimada 3-7 %); para TDAH la instrucción por ordenador da resultados **heterogéneos** (estudio de caso único de 2024). La guía IES 2021 se dirige justamente a alumnado con dificultades (también de lectura, atención, memoria de trabajo y velocidad de procesamiento). Lo que sigue combina esas fuentes con buenas prácticas de accesibilidad (decisiones de diseño):

| Necesidad | Adaptación |
|---|---|
| Discalculia y dificultades de cálculo | Modo tranquilo; apoyos visuales que tardan más en retirarse; recta numérica y bloques siempre a un toque; más repeticiones antes de promocionar (Burns 2015); criterio de fluidez desactivable; 2-3 hechos nuevos cada vez en lugar de 3-4; números grandes y bien espaciados |
| Ansiedad matemática | Sin cronómetro; acierto objetivo 90 %; rondas cortas con número de preguntas visible y pequeño (IES 2021: ver muchas preguntas juntas genera ansiedad); «todavía no» en vez de «mal»; sin sonidos de error |
| TDAH | Rondas de 3-5 preguntas; una sola pregunta por pantalla; sin animaciones ni contadores de la ciudad durante la pregunta; retroalimentación inmediata; progreso visible («2 de 5»); botón de pausa; guardar siempre el estado |
| Dislexia y dificultades lectoras | Botón «léemelo» (síntesis de voz del navegador) en todos los enunciados; frases cortas; vocabulario matemático coherente (IES 2021, rec. 2); que la lectura no sea el obstáculo: el modelo de barras acompaña al texto |
| Motricidad y pantallas pequeñas | Objetivos táctiles ≥ 44 px; teclado numérico propio en pantalla; arrastrar siempre con alternativa de tocar-tocar |
| Daltonismo y baja visión | Nunca solo color (icono + texto); contraste alto; tamaño de letra ajustable |
| Altas capacidades | Acierto objetivo 80 %; salto de nivel rápido por prueba de nivel; destrezas de ampliación y problemas abiertos (A.3.6) |

Los ajustes se guardan por perfil y no se muestran a los compañeros.

### 8.4 Evitar premiar la adivinación

- Baker et al.: «engañar al sistema» (adivinar sistemáticamente, abusar de pistas) es la conducta fuera de tarea más asociada a aprender menos.
- Medidas (umbrales = decisión de diseño): respuesta en menos de 1,5 s en ítems que no son de hechos, o en menos del 30 % de la mediana propia, y además errónea → **respuesta precipitada**: no da recompensa ni actualiza θ, y aparece un aviso amable («léelo con calma»). Tres seguidas: se pasa a respuesta construida y las opciones tardan 2 s en activarse.
- El segundo intento en opción múltiple da recompensa mínima (con 4 opciones, el segundo intento a ciegas acierta el 33 %).
- Las pistas son gratis pero el ítem resuelto con pista no cuenta para el dominio; pedir la pista final en menos de 3 s tres veces seguidas activa la misma protección.
- Preferir respuesta construida siempre que el tipo de contenido lo permita; la opción múltiple se reserva para ítems con **distractores diagnósticos**.

---

## 9. Dosis

| Fuente | Dato |
|---|---|
| IES 2021 | Actividades de fluidez de 1-5 minutos dentro de la sesión |
| McNeil et al. (2025) | 2-10 minutos, varias veces por semana; 3-4 hechos nuevos cada vez |
| Rosenshine (2012) | 8 minutos diarios de repaso en el experimento de Primaria citado |
| Schutte et al. (2015), 3.º | Mejor repartir en varios ratos al día que un bloque de 4 minutos |
| Calcularis (2013) | 20 min/día, 5 días/semana, 6-12 semanas (alumnado con dificultades; piloto) |
| *Math Garden* (Jansen 2013) | 6 semanas de práctica adaptativa bastaron para ver mejora |
| onebillion (EEF; *Year 1* inglés, 5-6 años) | 12 semanas de aplicación: +3 meses de progreso de media, pero −2 meses en alumnado desfavorecido (resultado menos seguro); duración de sesión no verificada |
| Fuchs et al. (2013) | Tutoría 3 veces por semana durante 16 semanas |

Propuesta (decisión de diseño dentro de esos rangos):

- **Ronda** en modo Normal: 5-6 preguntas, 2-4 minutos. Empieza con una fácil.
- **Sesión**: 10-15 minutos de juego con 6-10 minutos de matemáticas reales (2-3 rondas).
- **Semana**: 3-5 sesiones; ≈40-60 minutos de práctica efectiva. Es mejor 4 días de 10 minutos que 1 día de 40.
- **Entrenamiento**: bloques de 10 preguntas (3-5 minutos); tras 3 bloques seguidos, sugerir cambiar de actividad.
- **Tope diario blando**: a partir de ≈60 preguntas la recompensa por pregunta baja; el juego invita a volver mañana. Los temporizadores de construcción del género (horas, «mañana estará listo») son un **espaciador natural**: conviene que lo que espera al volver sea el «repaso del día».
- Reto relámpago: 60-90 segundos, como máximo 2-3 al día.

---

## 10. Especificación propuesta del «motor de dominio»

### 10.1 Estados por destreza

| Estado | Significa | Qué se propone | Sale cuando |
|---|---|---|---|
| `bloqueada` | Faltan prerrequisitos | Nada | Sus prerrequisitos están al menos en `consolidando` |
| `nueva` | Disponible, sin empezar | Presentación: ejemplo resuelto + manipulativo (sin recompensa en juego, sin tiempo) | Completa la presentación (3-4 pasos guiados) |
| `aprendiendo` | Adquisición | Bloques con apoyo visual, pistas activas, p* = 0,85-0,90 | ≥ 8 respuestas y ≥ 6 aciertos de las últimas 8 → `consolidando` |
| `consolidando` | Sin apoyos, empieza la mezcla | Ítems sin apoyo, intercalados en modo Normal | Criterio de dominio del apartado 2.2 → `dominada` |
| `dominada` | Pendiente de confirmar | Primer repaso a los 2 días | Supera el repaso → `consolidada` (caja 1). Si falla → `consolidando` |
| `consolidada` | Retención | Repasos en cajas 1-5 (7, 16, 35, 70 días) | Fallo en repaso: baja una caja; dos fallos seguidos → `consolidando` |
| `atascada` | Sin avance | Se retira del modo Normal; se ofrecen prerrequisito y mini-lección; aviso al docente | Supera la mini-lección o el docente la reactiva |

### 10.2 Constantes iniciales

| Constante | Valor | Origen |
|---|---|---|
| `P_OBJ` | 0,85 (tranquilo 0,90; reto 0,80) | Rosenshine, Jansen, Wilson; decisión |
| `K(n)` | max(0,15; 1/(1 + 0,05 n)) | Pelánek 2016 + suelo propio |
| `VENTANA` / `ACIERTOS_MIN` | 10 / 9 | EEF ≈80 %; decisión (más exigente porque es sin ayuda y con repaso posterior) |
| `MIN_RESPUESTAS` / `MIN_DIAS` | 15 / 2 | Soderstrom y Bjork; decisión |
| `INTERVALOS` | [2, 7, 16, 35, 70] días | Cepeda, Pashler, Rosenshine; decisión |
| `T_FLUIDEZ` | 4 s (hechos); no aplica al resto | MTC inglés: 6 s; decisión |
| `MAX_ACTIVAS` | 3 destrezas en `aprendiendo` a la vez | Analogía con «3-4 hechos nuevos»; decisión |
| `MEZCLA_RONDA` | 3 de aprendizaje + 2 repasos + 1 fácil inicial | Rohrer, Rosenshine, IES; decisión |
| `ATASCO` | ≥ 30 respuestas y 3 sesiones sin avance | Decisión |

### 10.3 Algoritmos

```js
// Probabilidad de acierto y actualización
const sig = x => 1 / (1 + Math.exp(-x));
const pAcierto = (th, d, g) => g + (1 - g) * sig(th - d);
const K = n => Math.max(0.15, 1 / (1 + 0.05 * n));

function registrar(dz, item, res, hoy) {     // res: {acierto1, conAyuda, ms, codigoError, precipitada}
  if (res.precipitada) return;               // no cuenta ni premia
  const r = res.acierto1 && !res.conAyuda ? 1 : 0;
  dz.th += K(dz.n) * (r - pAcierto(dz.th, item.d, item.g));
  dz.n++;
  if (item.cuentaParaDominio) {              // falso en verdadero/falso y en 2 opciones
    dz.ult.push(r); if (dz.ult.length > 10) dz.ult.shift();
    if (r) { dz.sub[item.subtipo] = (dz.sub[item.subtipo] || 0) + 1;
             dz.tms.push(res.ms); if (dz.tms.length > 10) dz.tms.shift(); }
  }
  if (dz.ultDia !== hoy) { dz.dias++; dz.ultDia = hoy; }
  dz.fallosSeg = r ? 0 : dz.fallosSeg + 1;
  if (res.codigoError) dz.err[res.codigoError] = (dz.err[res.codigoError] || 0) + 1;
  transicion(dz, hoy);
}

// Dificultad que pedir al generador
const dObjetivo = (th, g, p) => th - Math.log((p - g) / (1 - p));
// El generador elige el nivel cuya d esté más cerca de dObjetivo, sin subir más de un nivel de golpe.

// Composición de una ronda en modo Normal (6 preguntas)
function componerRonda(perfil, hoy) {
  const vencidas  = destrezas(perfil, d => d.prox && d.prox <= hoy)            // repasos, primero las más atrasadas
                      .sort((a, b) => a.prox - b.prox);
  const activas   = destrezas(perfil, d => d.estado === 'aprendiendo' || d.estado === 'consolidando')
                      .sort((a, b) => a.ultDia - b.ultDia);                    // la que lleva más sin tocarse
  const faciles   = destrezas(perfil, d => d.estado === 'consolidada');
  const ronda = [ uno(faciles) ?? uno(activas),                                // arranque con éxito probable
                  ...tomar(activas, 3), ...tomar(vencidas, 2) ];
  return intercalar(ronda);          // nunca dos seguidas de la misma destreza
}
// Tras un fallo: reintento inmediato (protocolo del apartado 4) y un ítem gemelo 2-3 preguntas después.
// Si hay menos de MAX_ACTIVAS activas y existen destrezas 'nueva', se ofrece empezar una (elige el alumno).
// Con 3 códigos de error iguales en una destreza: la siguiente pregunta de esa destreza es una mini-lección dirigida.
```

Repaso: al superar un repaso, `caja++` y `prox = hoy + INTERVALOS[caja]`; al fallarlo, `caja = max(0, caja − 1)` y se programa a 2 días. Un repaso es **una o dos preguntas**, no un bloque.

### 10.4 Modo Entrenamiento con el mismo motor

- El alumno elige destreza (o tabla, o «mis puntos débiles», que el motor calcula con `err` y con las destrezas `consolidando`).
- Bloque de 10: 2 de calentamiento del nivel inferior, 6 al nivel objetivo y **2 finales mezcladas** con una destreza vecina («¿es de sumar o de restar?») para forzar la discriminación.
- Si la destreza está `nueva`, el bloque empieza con el ejemplo resuelto.
- Todo lo respondido alimenta `registrar()`. El Entrenamiento puede llevar hasta `consolidando` y cumplir el criterio de dominio, pero la confirmación (`consolidada`) solo llega con el repaso diferido.
- «Entrenamiento mixto»: mezcla de destrezas `dominada` y `consolidada`.
- Reto relámpago: solo disponible para destrezas de hechos con ≥ 90 % de acierto reciente.

### 10.5 Panel docente y familia (derivado del motor)

Por alumno (alias): destrezas por estado, tasa de acierto real de los últimos 7 días (alerta si < 70 % o > 95 %), los 3 códigos de error más frecuentes con su explicación, destrezas `atascada`, días de práctica. Se calcula todo en local a partir del perfil.

---

## Implicaciones para el juego

1. **Dos modos, un solo motor:** Entrenamiento = bloque para adquirir; Normal = mezcla + repasos para consolidar. Ambos escriben en el mismo perfil de destrezas.
2. **No conceder dominio por racha del mismo día:** exigir 9 de las últimas 10 a la primera y sin ayuda, ≥ 15 respuestas, cobertura de subtipos, 2 días distintos y un repaso diferido superado.
3. **Implementar Elo por destreza** con adivinación (`P = g + (1 − g)σ(θ − d)`), `K(n) = max(0,15; 1/(1 + 0,05n))` y dificultades fijadas a mano por nivel. Descartar BKT y SM-2 como motor principal.
4. **Acierto objetivo del 85 %** (90 % en modo tranquilo, 80 % en reto) y alerta interna si el acierto real cae por debajo del 70 %.
5. **Calendario de repaso 2-7-16-35-70 días**, con repasos de 1-2 preguntas insertados en las rondas del modo Normal. Ante la duda, espaciar más.
6. **Problemas de enunciado siempre mezclados**, nunca en un bloque que delate la operación; incluir problemas de comparación con lenguaje inconsistente y con datos sobrantes.
7. **Cada generador de ítems produce distractores con código de error** (catálogo del apartado 7) y también reconoce esos errores en respuesta abierta; el código dispara la pista específica y se guarda en el perfil.
8. **Protocolo de respuesta:** acierto → confirmación mínima; primer fallo → «todavía no» + pista + segundo intento; segundo fallo → ejemplo resuelto + ítem gemelo; 2-3 fallos seguidos → bajar nivel, activar apoyos y cambiar de destreza; atasco → retirar, ofrecer prerrequisito y avisar al docente.
9. **Retroalimentación inmediata siempre**, centrada en la tarea, sin elogios a la persona ni comparaciones entre alumnos.
10. **El tiempo solo suma:** sin límite en adquisición ni en problemas; retos relámpago opcionales de 60-90 s sobre hechos ya exactos; marca personal privada; modo tranquilo por alumno.
11. **Preferir respuesta construida** (teclado numérico propio, arrastrar, marcar en la recta); las preguntas de 2 opciones no cuentan para el dominio.
12. **Detectar respuestas precipitadas** y abuso de pistas: no premian ni cuentan.
13. **Recompensas por esfuerzo y mejora**, casi independientes de la dificultad absoluta; recompensa reducida por corregir; fallar nunca quita recursos; bonus por volver otro día y por superar repasos.
14. **Las matemáticas aceleran pero no bloquean** la partida; y siempre que se pueda forman parte de la ficción (vallar, repartir, cobrar, medir) en vez de ser un peaje.
15. **Rondas de 5-6 preguntas (2-4 min)**, 2-3 rondas por sesión, 3-5 sesiones por semana; tope diario blando y «repaso del día» ligado a los temporizadores de construcción.
16. **Manipulativos virtuales sobrios y temporales:** recta numérica (prioridad 1), bloques de base 10, matriz de puntos, barras de fracciones, modelo de barras, balanza, reloj de agujas enlazadas y monedas; fases con apoyo → dibujo → símbolo; el dominio se certifica sin apoyo.
17. **Como máximo 3 destrezas en adquisición a la vez** y 3-4 hechos nuevos por tanda en tablas, siempre mezclados con los ya sabidos.
18. **Perfil de accesibilidad por alumno:** lectura en voz alta, modo tranquilo, sin tiempo, rondas cortas, tamaño de letra, objetivos táctiles ≥ 44 px, nunca solo color.
19. **Panel docente** con estados, acierto real, errores más frecuentes y destrezas atascadas: es la parte del motor que más valor da en el aula.
20. **Qué evitar:** cuentas atrás visibles en contenido nuevo; clasificaciones públicas de velocidad; perder recursos por fallar; fichas largas con muchas preguntas a la vista; fuegos artificiales sin corrección del error; dominio por racha; verdadero/falso como prueba de dominio; mensajes genéricos de «mentalidad de crecimiento»; manipulativos decorativos; más de dos representaciones simultáneas; premiar más a quien va por contenidos más altos.

## Dudas abiertas para Pablo

1. **Cronómetro:** ¿aceptas retos relámpago opcionales sobre hechos ya dominados (con modo tranquilo disponible) o prefieres un juego sin ningún reloj visible?
2. **Fluidez de las tablas:** ¿qué consideras «sabérsela» en 3.º y 4.º? Propuesta: 4 s por hecho en tableta; ¿la exigimos para el dominio o solo la mostramos como dato?
3. **Algoritmos y representaciones del centro:** ¿resta «prestando» o «llevando» al sustraendo?, ¿división con resta escrita o abreviada?, ¿método ABN? Los errores diagnosticables y los ejemplos resueltos dependen de ello.
4. **Quién manda en el itinerario:** ¿el motor desbloquea destrezas según prerrequisitos, o quieres poder abrir y cerrar contenidos por grupo según tu programación (situaciones de aprendizaje)?
5. **Dispositivos:** el perfil vive en `localStorage`. Si el alumnado cambia de tableta entre sesiones o juega también en casa, hace falta exportar e importar (código o archivo) o sincronizar con el backend; sin eso los repasos espaciados pierden sentido. ¿Tabletas fijas por alumno o compartidas?
6. **Catálogo de errores:** ¿puedes marcar los 15-20 que más ves en tu aula para priorizar las pistas y mini-lecciones de la primera versión?
7. **Dosis real:** ¿cuántos minutos y cuántos días por semana se usará en clase? De eso dependen los intervalos de repaso y el tope diario.
8. **Panel docente:** ¿quieres ver datos por alumno (con alias) o solo agregados de clase? ¿Y un aviso de «destreza atascada»?

## Fuentes

- **Guías y síntesis:** EEF (2017), *Improving Mathematics in Key Stages Two and Three*: https://dera.ioe.ac.uk/30457/1/KS2_KS3_Maths_Guidance_2017.pdf · IES/WWC (2021), *Assisting Students Struggling with Mathematics: Intervention in the Elementary Grades*: https://ies.ed.gov/ncee/WWC/Docs/PracticeGuide/WWC2021006-Math-PG.pdf · IES/WWC (2010), *Developing Effective Fractions Instruction for Kindergarten Through 8th Grade*: https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/fractions_pg_093010.pdf · Pashler et al. (2007), *Organizing Instruction and Study to Improve Student Learning* (IES): https://ies.ed.gov/ncee/WWC/Docs/PracticeGuide/20072004.pdf · Rosenshine (2012), *Principles of Instruction*, American Educator: https://www.aft.org/sites/default/files/Rosenshine.pdf · Dunlosky (2013), *Strengthening the Student Toolbox*: https://www.aft.org/ae/fall2013/dunlosky · EEF Toolkit, *Mastery learning*: https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/mastery-learning · NCTM (2023), *Procedural Fluency in Mathematics*: https://www.nctm.org/Standards-and-Positions/Position-Statements/Procedural-Fluency-in-Mathematics · Orden de 30 de mayo de 2023 (Andalucía), extracto local: `/home/user/normativa-primaria-andalucia/areas/matematicas/curriculo.md`
- **Recuperación, espaciado e intercalado:** Rohrer, Dedrick y Burgess (2014): https://link.springer.com/article/10.3758/s13423-014-0588-3 (ficha WWC: https://ies.ed.gov/ncee/WWC/Study/80702) · Rohrer et al. (2020), ensayo con 54 clases: https://ies.ed.gov/ncee/wwc/Study/88770 y https://ies.ed.gov/use-work/awards/efficacy-study-interleaved-mathematics-practice · Agarwal y Agostinelli (2020), *Interleaving in Math*: https://www.aft.org/ae/spring2020/agarwal_agostinelli · Cepeda et al. (2008): https://pubmed.ncbi.nlm.nih.gov/19076480/ · Ebersbach y Barzagar Nazari (2020): https://www.frontiersin.org/articles/10.3389/fpsyg.2020.00811/full · Barzagar Nazari y Ebersbach (2019): https://kobra.bibliothek.uni-kassel.de/handle/123456789/11972 · Agarwal, Nunes y Blunt (2021): https://link.springer.com/10.1007/s10648-021-09595-9 · Soderstrom y Bjork (2015): https://pubmed.ncbi.nlm.nih.gov/25910388/
- **Adaptatividad:** Wilson et al. (2019), *The Eighty Five Percent Rule for optimal learning*: https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579 · Pelánek (2016), *Applications of the Elo rating system in adaptive educational systems*: https://www.fi.muni.cz/~xpelanek/publications/CAE-elo.pdf · Papoušek y Pelánek (2015): https://www.fi.muni.cz/~xpelanek/publications/aied15.pdf · Jansen et al. (2013), *Math Garden*: https://dare.uva.nl/id/789fc422-4935-49ca-bcba-803239522951 · Klinkenberg, Straatemeier y van der Maas (2011): https://doi.org/10.1016/j.compedu.2011.02.003 · Bayesian Knowledge Tracing (ecuaciones): https://en.wikipedia.org/wiki/Bayesian_knowledge_tracing · SM-2: https://super-memory.com/english/ol/sm2.htm · Burns et al. (2015), repeticiones necesarias: https://experts.umn.edu/en/publications/number-of-repetitions-required-to-retain-single-digit-multiplicat/ · Baker, *Gaming the system*: https://www.cs.cmu.edu/~rsbaker/gaming.html
- **Retroalimentación:** Shute (2008), *Focus on Formative Feedback*: https://myweb.fsu.edu/vshute/pdf/shute%202008_b.pdf · Fyfe y Rittle-Johnson (2016), ficha WWC: https://ies.ed.gov/ncee/wwc/Study/89954 · Fyfe y Rittle-Johnson (2015): https://news.vanderbilt.edu/files/FyfeRittleJohnson2015_JEP.pdf · Van der Kleij, Feskens y Eggen (2015): https://doi.org/10.3102/0034654314564881
- **Tiempo, fluidez y ansiedad:** Fuchs et al. (2013): https://pmc.ncbi.nlm.nih.gov/articles/PMC3779611 · McNeil et al. (2025), nota de la APS: https://www.psychologicalscience.org/news/2025-april-pspi-math.html y Education Week: https://www.edweek.org/teaching-learning/4-research-backed-tips-for-mastering-math-facts/2026/01 · Maki et al. (2024), vía Education Week: https://www.edweek.org/teaching-learning/do-timed-tasks-really-worsen-math-anxiety/2024/08 · Boaler: https://ed.stanford.edu/news/boaler-timed-tests-and-development-math-anxiety y https://www.edweek.org/teaching-learning/opinion-timed-tests-and-the-development-of-math-anxiety/2012/07 · Caviola et al. (2017): https://pmc.ncbi.nlm.nih.gov/articles/PMC5585192 · *Multiplication Tables Check* (Inglaterra): https://explore-education-statistics.service.gov.uk/find-statistics/multiplication-tables-check-attainment/2023-24 y https://www.gov.uk/government/news/more-children-score-full-marks-in-their-times-tables-check
- **Manipulativos y representaciones:** Carbonneau, Marley y Selig (2013): https://www.uv.es/tamin/master_da/articulo_metaanalisis_manipulativo.pdf · Moyer-Packenham y Westenskow: https://digitalcommons.usu.edu/teal_facpub/1435 y https://digitalcommons.usu.edu/teal_facpub/2399
- **Errores:** Brown y VanLehn (1980), *Repair Theory*: https://www.lri.fr/~mbl/Stanford/CS477/papers/RepairTheory-SeelyBrown.pdf · Efecto de consistencia (Lewis y Mayer; van der Schoot et al.): https://dspace.library.uu.nl/bitstream/handle/1874/31676/schoot%20-%20the%20consistency%20effect.pdf?sequence=2 · Problemas de comparación en 1.º-4.º: https://hrcak.srce.hr/clanak/102607 · Lectura del reloj: https://etheses.durham.ac.uk/id/eprint/6561 , https://doaj.org/article/16a1253e5f7641f5ab63e32793a62273 y https://openaccess.city.ac.uk/id/eprint/24045/ · Perímetro y área: https://www.open.edu/openlearncreate/mod/oucontent/view.php?id=57309&section=3 y https://teachers.yale.edu/curriculum/units/2019/5/1/2 · Hechos de multiplicar difíciles: https://www.tes.com/news/multiplication-check-focus-most-difficult-times-tables y https://www.justinmath.com/why-4x8-and-6x8-are-perhaps-surprisingly-some-of-the-hardest-multiplication-facts-for-students-to-remember/
- **Motivación y atención a la diversidad:** Deci, Koestner y Ryan (2001): https://www.selfdeterminationtheory.org/SDT/documents/2001_DeciKoestnerRyan.pdf · Sisk et al. (2018): https://englelab.gatech.edu/articles/2018/Sisk,%20Burgoyne%20et%20al.%20(2018)%20-%20Mindset%20and%20Academic%20Achievement.pdf · Macnamara y Burgoyne (2023): https://pubmed.ncbi.nlm.nih.gov/36326645/ · Yeager et al. (2019): https://pmc.ncbi.nlm.nih.gov/articles/PMC6786290 · Calcularis (Käser et al., 2013): https://pmc.ncbi.nlm.nih.gov/articles/PMC3733013 · Laurillard (2016): https://discovery-pp.ucl.ac.uk/1534143/1/Laurillard%202016.pdf · Instrucción por ordenador y TDAH (2024): https://www.frontiersin.org/journals/education/articles/10.3389/feduc.2024.1276741/pdf · onebillion (EEF): https://educationendowmentfoundation.org.uk/projects-and-evaluation/projects/onebillion-year-1-pupils-learning-maths-on-apps
