export const meta = {
  name: 'prototipo-matemopolis-entrega-0',
  description: 'Construye el prototipo de cajas grises de Matemópolis (entrega 0) siguiendo su plan, lo juega con robots y con navegador, y corrige hasta que no queden fallos graves',
  phases: [
    { title: 'Cimientos', detail: 'reloj, azar, datos, registro, bandejas y formas de responder' },
    { title: 'Generadores', detail: 'las cinco destrezas, con sus pruebas' },
    { title: 'Jornada y robot', detail: 'el hilo de la jornada y las cotas con alumnos robot' },
    { title: 'Pantallas', detail: 'cajas grises, piezas de medida, variante sin cuentas, sin internet' },
    { title: 'Ensayo', detail: 'cuatro probadores juegan e intentan romperlo' },
    { title: 'Arreglos', detail: 'se corrige y se vuelve a ensayar hasta que no quede nada grave' },
  ],
}

const REPO = '/home/user/multiplicopolis'
const APP = REPO + '/apps/matemopolis'
const DIS = APP + '/diseno'

const BRIEF = `
CONTEXTO
Matemópolis es un juego web de gestión (un colegio y su barrio) para trabajar las matemáticas de 3.º y 4.º de Primaria. Su concepto y su especificación están escritos. Ahora se CONSTRUYE la entrega 0: un prototipo de cajas grises, sin dibujos, que diez alumnos probarán una hora y que mide solo lo que hace falta saber antes de seguir.
EL PLAN ES ${DIS}/09-entrega-0-prototipo.md: LÉELO ENTERO antes de tocar nada; es la fuente de verdad de este trabajo (21 tareas con su criterio de «hecho»). Lo técnico está en ${DIS}/08-tecnica.md (contrato de un generador con un ejemplo completo en el Anexo A, contrato de una forma de responder, el reloj que se pasa desde fuera, el registro del piloto, la lista de comprobaciones): lee los apartados que te toquen. El concepto es ${DIS}/00-concepto.md (apartados 2.4, 3, 4.1 y 7 para las reglas del juego). Las maquetas de las pantallas están en ${DIS}/maquetas/ (ábrelas: dan la disposición y los tamaños). Los textos de los primeros cinco minutos, en ${APP}/datos/textos-calle-1.json. Las destrezas, en ${APP}/datos/mapa-destrezas.json y ${DIS}/03-actividades-primera-calle.md.

REGLAS
- Web estática sin build ni dependencias: HTML, CSS y JavaScript en módulos ES con extensión .js. Nada de npm ni package.json. Node 22 está instalado: las pruebas son de \`node --test\` y van en ${APP}/pruebas/.
- Identificadores, comentarios y textos de pantalla en español. Textos para niños de 8 años: frases de doce palabras como mucho.
- Las reglas del juego (economía, obras, chispas) YA están programadas y probadas en ${APP}/sim/economia.js con ${APP}/datos/economia.json: úsalas tal cual; no inventes precios ni duraciones ni escribas otras reglas.
- SOLO LECTURA para ti: ${DIS}/, ${APP}/datos/economia.json, ${APP}/datos/mapa-destrezas.json, ${APP}/datos/textos-calle-1.json, ${APP}/sim/economia.js, ${APP}/dominio/, ${APP}/herramientas/simular-*.js. Otra tanda de agentes está revisándolos ahora mismo y puede cambiarlos mientras trabajas: si algo de ahí cambia y te rompe una prueba, adapta TU código. Si crees que hay un fallo en uno de esos archivos, no lo toques: apúntalo en "problemas".
- Toca solo los archivos de tu encargo. No hagas commits ni push.
- Ningún dato personal: el prototipo no pide alias ni nombres; solo un número de puesto.
- Nada de la hora del ordenador ni de azar sin semilla dentro de las reglas: el reloj y el azar se pasan desde fuera (así los robots juegan una jornada en milésimas).
- Di «comprobado» solo de lo que hayas ejecutado. Cuando termines, ejecuta \`node --test ${APP}/pruebas/\` entero y deja en verde lo tuyo.
- Navegador para probar: Playwright y Chromium ya están instalados (require('playwright'); chromium.launch() sin opciones; NO ejecutes «playwright install»). Servidor local: \`node ${REPO}/.claude/serve.js\` (puerto 4321; si está ocupado, es que ya hay uno en marcha: úsalo). El prototipo se abre en http://localhost:4321/apps/matemopolis/prototipo/ . Guarda guiones de prueba y capturas temporales fuera del repo, salvo que tu encargo diga otra cosa.
`

const SCH = {
  type: 'object',
  properties: {
    archivos: { type: 'array', items: { type: 'string' } },
    resumen: { type: 'string' },
    comprobado: { type: 'array', items: { type: 'string' } },
    pendiente: { type: 'array', items: { type: 'string' } },
    problemas: { type: 'array', items: { type: 'string' } },
    horas_por_destreza: { type: 'string' },
  },
  required: ['archivos', 'resumen', 'comprobado', 'pendiente', 'problemas'],
}
const hacer = (label, fase, encargo, contexto) => agent(`${BRIEF}\nTU ENCARGO (${label}):\n${encargo}\n${contexto ? 'LO QUE YA HAN HECHO OTROS AGENTES ANTES QUE TÚ (JSON):\n' + JSON.stringify(contexto) + '\n' : ''}Devuelve el resumen estructurado, con rutas completas en "archivos".`,
  { label, phase: fase, schema: SCH }).then(r => r && ({ label, ...r }))

phase('Cimientos')
const cimientos = (await parallel([
  () => hacer('núcleo', 'Cimientos', `Tareas 1 (solo la prueba de limpieza ${APP}/pruebas/limpieza.test.js; NO escribas CLAUDE.md ni PLAN.md), 2 (${APP}/nucleo/reloj.js y ${APP}/nucleo/azar.js; el azar con semilla del Anexo B de la sección 08), 3 (${APP}/datos/prototipo.json con el guion de la parte A, el barrio preparado de la parte B y las llaves del rato final, y su prueba), 7 (${APP}/prototipo/escalones.js) y 8 (${APP}/nucleo/registro.js: los sucesos y los números del apartado 5 del plan y del apartado 12 de la sección 08; sin alias). Cada una con sus pruebas y su criterio de «hecho» cumplido.`),
  () => hacer('bandejas y formas de responder', 'Cimientos', `Tareas 5 (${APP}/actividades/visuales/bandejas.js: recibe datos y devuelve el dibujo como texto SVG; sirve para bandejas, bolsas, cajas y bancales; con «tapadas» no se puede contar la respuesta) y 6 (${APP}/actividades/respuestas/teclear-numero.js y marcar-dibujo.js, con la mitad sin pantalla que decide «bien» o «mal» a partir de los gestos, y la mitad de pantalla que pinta y recoge clics y teclas). Sigue el contrato de una forma de responder (apartado 6 de la sección 08) y el de la cuenta que devuelve un generador (apartado 5 y Anexo A). Los generadores aún no existen: escribe tus pruebas con cuentas de ejemplo hechas a mano con la forma exacta del contrato, y deja preparada una prueba que recorra todos los generadores de ${APP}/actividades/generadores/ cuando existan (que no falle si la carpeta está vacía).`),
])).filter(Boolean)

phase('Generadores')
const generadores = (await parallel([
  () => hacer('generadores de bandejas y reparto', 'Generadores', `Tarea 4, dos de los cinco generadores, uno por archivo en ${APP}/actividades/generadores/<bloque>/<id>.js con su prueba: \`filas-por-columnas\` y \`repartir-en-cajas-con-resto\`, en los lugares que dice el apartado 4.3 del plan (Panadería, Papelería, Huerto y los botones «Lo calculo yo»). Cada uno cumple el contrato y las nueve exigencias del apartado 5.4 de la sección 08, con 5 000 semillas por escalón y lugar: errores típicos con su pista, el problema más pequeño en que se convierte el error, la cuenta gemela de la revancha, el ejemplo resuelto en estilo tradicional, ningún reparto con doble lectura, enunciados de tres frases como mucho. Usa el azar de ${APP}/nucleo/azar.js y las formas de responder que ya existen. Apunta en "horas_por_destreza" cuánto trabajo real te ha llevado cada generador (pasos, vueltas de corrección, líneas), para la tabla del apartado 8 del plan.`, cimientos),
  () => hacer('generadores de tablas y cálculo', 'Generadores', `Tarea 4, tres de los cinco generadores, uno por archivo en ${APP}/actividades/generadores/<bloque>/<id>.js con su prueba: \`tablas-del-2-5-y-10\`, \`tablas-del-3-4-y-6\` y \`sumar-y-restar-de-cabeza-hasta-100\`, en los lugares que dice el apartado 4.3 del plan (Panadería, Papelería y ronda de obra). Cada uno cumple el contrato y las nueve exigencias del apartado 5.4 de la sección 08, con 5 000 semillas por escalón y lugar: errores típicos con su pista, el problema más pequeño en que se convierte el error, la cuenta gemela de la revancha, el ejemplo resuelto en estilo tradicional, enunciados con dueño y motivo (un cliente o Reme), nunca una cuenta suelta. Usa el azar de ${APP}/nucleo/azar.js y la forma de responder «teclear un número». Apunta en "horas_por_destreza" cuánto trabajo real te ha llevado cada generador, para la tabla del apartado 8 del plan.`, cimientos),
])).filter(Boolean)

phase('Jornada y robot')
const jornada = await hacer('hilo de la jornada y robot', 'Jornada y robot', `Tareas 9 (${APP}/sim/jornada.js: recibe acciones y devuelve la partida y los avisos para la pantalla; la regla que elige el escalón se le pasa desde fuera; turnos, revancha, ronda de obra, botones «Lo calculo yo», compras, chispas, farol, inauguraciones, campana y timbre, la parte A, el salto a la parte B y el rato final) y 10 (${APP}/herramientas/robot-prototipo.js y ${APP}/pruebas/prototipo.test.js con las cotas (a) a (f) del plan, 200 partidas por robot, con cuentas fabricadas por los generadores de verdad). Si una cota no se cumple, NO toques las reglas de la economía: ajusta los datos del prototipo (${APP}/datos/prototipo.json) dentro de lo que el plan permite, o déjala como prueba pendiente con su explicación y dilo en "problemas". Incluye el robot de la variante sin cuentas, para la tarea 15.`, [...cimientos, ...generadores])

phase('Pantallas')
const pantallas = await hacer('pantallas de cajas', 'Pantallas', `Tareas 11, 12, 13 y 14: ${APP}/prototipo/index.html y ${APP}/prototipo/ui/ (y su hoja de estilos), montadas sobre el hilo de la jornada (${APP}/sim/jornada.js), que es quien decide todo: la pantalla solo pinta y recoge clics y teclas. Portada con el número de puesto; parte A guiada con «Lo siguiente» como datos; timbre corto; salto a la parte B con la línea de Reme, la caja de la noche y las llaves nuevas; mapa de cajas con estados en palabras, precio y «te faltan N»; turno con la franja de la obra quieta y sin campana mientras hay una cuenta delante; el error que enseña las bandejas y se vuelve problema pequeño; revancha; ronda de obra; cinta que se corta con la barra espaciadora; timbre con su resumen; guardar dentro del día y retomar si se cierra el navegador; «Terminar» que descarga el archivo del registro; pantalla de datos. Todo con solo ratón y con solo teclado; cada botón enseña su tecla. A 1366 × 768 y a 1024 × 600 no se corta nada y nada que se pulse mide menos de 64 píxeles. JUEGA una sesión entera con Playwright por cada camino (ratón y teclado), mira las capturas con la herramienta Read y corrige lo que veas. Deja un guion de Playwright reutilizable en ${APP}/prototipo/herramientas/jugar.js que juegue una sesión completa y guarde capturas donde se le diga.`, [...cimientos, ...generadores, jornada])

const resto = (await parallel([
  () => hacer('variante sin cuentas, rato final y sin internet', 'Pantallas', `Tareas 15 (la variante sin cuentas y el rato final de 8 minutos: puestos impares con cuentas y pares sin cuentas, sin tocar nada; el robot sin cuentas termina con las mismas inauguraciones que el robot medio, una arriba o una abajo: ajusta los dos ritmos en ${APP}/datos/prototipo.json) y 17 (${APP}/herramientas/lista-de-archivos.js y ${APP}/prototipo/sw.js: con la red quitada, recargar funciona; la portada enseña el número de versión; una prueba falla si la lista no está al día). Compruébalo en el navegador con Playwright (red cortada con context.setOffline).`, [jornada, pantallas]),
  () => hacer('piezas de medida y herramienta de análisis', 'Pantallas', `Tareas 16 (las piezas de medida del apartado 6 del plan, como páginas sueltas en ${APP}/prototipo/: las tres puertas tras el timbre, en orden distinto en cada puesto, con la tanda de «¿Qué operación es?» que no paga nada; los tres enunciados de 20, 25 y 30 palabras para medir la lectura; y el cajón de monedas con clic y con arrastre; todas escriben en el mismo registro) y 18 (${APP}/herramientas/analizar-piloto.js: lee los archivos descargados de diez puestos y escribe la tabla del apartado 10 del plan, marcando qué filas salen mal; pruébala con diez archivos jugados por los robots). No toques ${APP}/prototipo/index.html ni ${APP}/prototipo/ui/: si necesitas un enlace desde el juego a tus páginas, dilo en "pendiente" con el sitio exacto.`, [jornada, pantallas]),
])).filter(Boolean)

const hecho = [...cimientos, ...generadores, jornada, pantallas, ...resto].filter(Boolean)
log(`Construcción terminada: ${hecho.length} bloques. Empieza el ensayo.`)

const PROB = {
  type: 'object',
  properties: {
    veredicto: { type: 'string' },
    comprobado: { type: 'array', items: { type: 'string' } },
    problemas: { type: 'array', items: { type: 'object', properties: {
      gravedad: { type: 'string', enum: ['bloqueante', 'importante', 'menor'] },
      archivo: { type: 'string' }, problema: { type: 'string' }, como_reproducir: { type: 'string' }, arreglo: { type: 'string' },
    }, required: ['gravedad', 'archivo', 'problema', 'como_reproducir', 'arreglo'] } },
  },
  required: ['veredicto', 'comprobado', 'problemas'],
}
const PROBADORES = [
  { k: 'jugar como un niño', q: `Juega el prototipo de verdad en el navegador con Playwright, como lo haría un niño de 8 años: una sesión completa SOLO CON RATÓN a 1366 × 768 y otra SOLO CON TECLADO a 1024 × 600, parte A, salto, parte B, rato final (un puesto par y uno impar) y las piezas de medida. Haz muchas capturas y MÍRALAS con la herramienta Read antes de cada decisión. Haz también lo que haría un niño: clics dobles, pulsar Intro sin escribir nada, escribir letras, respuestas absurdas, fallar a propósito dos veces seguidas, responder en menos de un segundo, cerrar el navegador a mitad y volver, recargar en mitad de una cuenta, pulsar «Tocar el timbre ya» en momentos raros. Busca: sitios donde te quedas sin saber qué hacer, textos que un niño de 8 años no entiende o de más de doce palabras, cosas que se cortan o se solapan, botones pequeños, la campana o la franja moviéndose mientras hay una cuenta delante, errores de consola, y cualquier momento en que el juego se quede atascado. Al final guarda en ${APP}/prototipo/capturas/ entre 10 y 14 capturas a 1366 × 768 (deviceScaleFactor 2) que cuenten una sesión de principio a fin, con nombres ordenados (01-portada.png...), para enseñárselas al maestro.` },
  { k: 'reglas del concepto', q: `Lee el código del prototipo (${APP}/prototipo/, ${APP}/sim/jornada.js, ${APP}/actividades/, ${APP}/nucleo/) contra el plan y el concepto, regla por regla: las ocho reglas del apartado 4.1 del concepto y lo que el apartado 4.3 del plan dice que «sí se respeta»; que fallar nunca quita nada; que lo corregido cobra la mitad y no da chispas; la revancha; que una respuesta errónea en menos de segundo y medio no cuenta; que un minuto de tarea adelanta la obra al menos el doble que un minuto mirando; que nada usa la hora del ordenador ni azar sin semilla dentro de las reglas; que no hay dependencias externas ni datos personales; que la pantalla no decide nada que debiera decidir el hilo de la jornada. Ejecuta \`node --test ${APP}/pruebas/\` y los robots. Para cada regla, escribe una pequeña prueba o guion que intente romperla. Señala también las pruebas que no prueban nada (que pasarían aunque el código estuviera mal).` },
  { k: 'matemáticas de los generadores', q: `Revisa los cinco generadores como una maestra de 3.º con veinte años de aula y como un matemático. Genera con un programa 300 cuentas de cada generador, escalón y lugar, y mira: que todas estén bien calculadas por un segundo camino; que estén dentro del currículo de 2.º ciclo (hasta 9 999, sin decimales); que ningún enunciado anuncie la operación ni tenga doble lectura; que los repartos con resto pregunten sin ambigüedad; que los errores típicos sean los que de verdad comete un niño y la pista de cada uno sirva; que el problema más pequeño sea de verdad más pequeño y con los mismos datos; que los tres escalones sean una subida real y suave (lee 60 cuentas seguidas de cada escalón y di si alguna desentona); que el dibujo de bandejas enseñe lo que dice el enunciado; que el ejemplo resuelto esté en estilo tradicional y sea correcto; que el lenguaje sea de un niño de 8 años de Andalucía (molletes, bandejas, bancales) y no rebuscado. Cita cuentas concretas con su semilla.` },
  { k: 'lo que mide el piloto', q: `Tu pregunta es si este prototipo permite de verdad contestar las siete preguntas del apartado 12.1 del concepto (tabla del apartado 10 del plan). Juega diez puestos con los robots (rápidos, medios y lentos; pares e impares), descarga sus archivos y pásalos por ${APP}/herramientas/analizar-piloto.js. Comprueba cada número del análisis calculándolo por otro camino a partir del registro en bruto. Busca: medidas que salen vacías o absurdas, sucesos que no se registran (decisiones con dos opciones, segundos por cuenta, minuto de cada inauguración, lo que se elige tras el timbre), archivos que no se pueden unir, cualquier dato que identifique a alguien, y qué pasa si un niño cierra a mitad o si dos sesiones usan el mismo número de puesto. Comprueba también la hoja de observación del plan frente a lo que el juego ya mide solo. Y cronometra con un robot que juega a ritmo humano si la sesión entera cabe en la hora del guion del apartado 9.2.` },
]
const ensayar = (ronda, anteriores) => parallel(PROBADORES.map(p => () =>
  agent(`${BRIEF}\nERES PROBADOR del prototipo ya construido (ronda ${ronda}). NO corrijas nada: solo encuentra fallos reales. ${p.q}\n${anteriores ? 'En la ronda anterior se señalaron y se dieron por corregidos estos problemas; comprueba que lo están de verdad y busca otros nuevos (JSON):\n' + JSON.stringify(anteriores) + '\n' : ''}Cada problema lleva el archivo, qué falla con un ejemplo concreto, cómo reproducirlo paso a paso y el arreglo. «bloqueante» = el piloto no se puede hacer o mediría algo falso o hay un error matemático; «importante» = hay que arreglarlo antes de ponerlo delante de niños; «menor» = lo demás. Si dudas, reprodúcelo antes de afirmarlo.`,
    { label: `probador (${ronda}): ${p.k}`, phase: 'Ensayo', schema: PROB }).then(r => r && ({ probador: p.k, ...r }))))

const FIX = {
  type: 'object',
  properties: {
    arreglados: { type: 'array', items: { type: 'string' } },
    no_arreglados: { type: 'array', items: { type: 'object', properties: { problema: { type: 'string' }, motivo: { type: 'string' } }, required: ['problema', 'motivo'] } },
    estado: { type: 'string' },
    pruebas: { type: 'string' },
  },
  required: ['arreglados', 'no_arreglados', 'estado', 'pruebas'],
}

const rondas = []
let anteriores = null
for (let r = 1; r <= 3; r++) {
  phase('Ensayo')
  const ens = (await ensayar(r, anteriores)).filter(Boolean)
  const probs = ens.flatMap(e => e.problemas.map(p => ({ ...p, probador: e.probador })))
  const graves = probs.filter(p => p.gravedad !== 'menor')
  log(`Ronda ${r}: ${probs.length} problemas (${probs.filter(p => p.gravedad === 'bloqueante').length} bloqueantes, ${graves.length - probs.filter(p => p.gravedad === 'bloqueante').length} importantes)`)
  if (!probs.length) { rondas.push({ ronda: r, ensayo: ens, arreglo: null }); break }
  phase('Arreglos')
  const arreglo = await agent(`${BRIEF}\nERES QUIEN ARREGLA el prototipo (ronda ${r}). Cuatro probadores han encontrado estos problemas (JSON):\n${JSON.stringify(probs)}\nPara cada uno: reprodúcelo tú primero (los probadores también se equivocan). Si es real, arréglalo en la causa, no en el síntoma, y añade o corrige la prueba que lo habría cazado. Si no lo es, o el arreglo rompe otra cosa, no lo apliques y explica el motivo. Empieza por los bloqueantes, sigue con los importantes y termina con los menores que cuesten poco. Puedes tocar cualquier archivo del prototipo (${APP}/prototipo/, ${APP}/sim/jornada.js, ${APP}/actividades/, ${APP}/nucleo/, ${APP}/datos/prototipo.json, ${APP}/herramientas/robot-prototipo.js, analizar-piloto.js, lista-de-archivos.js y sus pruebas), pero no los de solo lectura. Al terminar: \`node --test ${APP}/pruebas/\` en verde, una sesión entera jugada con ${APP}/prototipo/herramientas/jugar.js, y la lista de archivos del funcionamiento sin internet al día. En "pruebas" pon la salida resumida de las pruebas.`,
    { label: `arreglos (${r})`, phase: 'Arreglos', schema: FIX })
  rondas.push({ ronda: r, ensayo: ens, arreglo })
  anteriores = graves.map(p => ({ archivo: p.archivo, problema: p.problema }))
  if (!graves.length) break
}
if (rondas.length === 3 && rondas[2].arreglo) log('Se han agotado las tres rondas: lo último arreglado no se ha vuelto a ensayar.')

return { construccion: hecho, rondas }
