// Matemópolis · Motor de dominio (implementación de referencia)
//
// Qué es: la parte del juego que lleva la cuenta de lo que sabe cada niño, elige qué
// cuenta le toca y decide qué hay que repasar. Vale para el modo normal (turnos, rondas
// de obra y pedidos del tablón) y para el Entrenamiento (los talleres de tarde): los dos
// escriben en el mismo perfil.
//
// Cómo está hecho:
// - No toca la pantalla, no lee el reloj y no usa el azar. El día de hoy se le pasa
//   desde fuera como un número entero (días desde una fecha fija), así el alumno robot
//   puede jugar un trimestre en segundos.
// - Las funciones modifican el perfil que reciben y devuelven lo que ha pasado.
// - Las destrezas se le pasan como datos (ver «prepararMapa»). Al final del archivo hay
//   un mapa de ejemplo de 24 destrezas, las del apartado 12.2 del concepto.
//
// La explicación para quien no programa está en diseno/04-motor-de-dominio.md.

// ---------------------------------------------------------------------------
// 1. Parámetros de partida (todos son supuestos hasta el piloto)
// ---------------------------------------------------------------------------

export const VERSION_DEL_PERFIL = 1;

export const MEDALLAS = Object.freeze(['ninguna', 'bronce', 'plata', 'oro', 'diamante']);
const BRONCE = 1;
const PLATA = 2;
const ORO = 3;
const DIAMANTE = 4;

export const PARAMETROS = Object.freeze({
  // --- Dificultad: acertar unas 85 de cada 100 ---
  aciertoBuscado: 0.85,
  aciertoBuscadoAlto: 0.9, // para quien el maestro marque en su ficha
  dificultadDeEscalones: [-1.5, 0, 1.5], // escala interna; solo importan las distancias
  ventajaInicial: 1, // al empezar se supone que acierta unas 73 de cada 100 en el escalón 1
  pasoMinimo: 0.15, // lo que como mínimo se mueve la estimación con cada respuesta
  pasoDecaimiento: 0.05,
  rachaParaSubir: 4, // aciertos limpios seguidos en un escalón para probar el siguiente
  rachaParaSubirAlto: 6, // lo mismo con el acierto buscado del 90 %
  fallosSeguidosParaBajar: 2,
  margenParaBajar: 0.1, // baja de escalón si el acierto estimado cae por debajo de buscado − margen
  ayudaDelApoyo: 1, // cuánto facilita un dibujo que deja contar (escala interna)
  msPrecipitada: 1500, // un fallo en menos de segundo y medio no cuenta ni paga

  // --- Medallas ---
  bronceAciertos: 3, // aciertos limpios (con apoyos vale)
  plataMinimoRespuestas: 8,
  plataVentana: 8,
  plataAciertos: 6, // 6 de las últimas 8 sin apoyos
  escalonMinimoDePlata: 2, // la plata no se gana en el escalón más bajo
  oroMinimoRespuestas: 15,
  oroVentana: 10,
  oroAciertos: 9, // 9 de las últimas 10 en el escalón alto
  oroDias: 2, // días distintos, en el modo normal
  oroDiasTranquilo: 3, // «modo tranquilo»: más días en vez de respuesta ágil
  segundosAgil: 6, // mediana de los aciertos en tablas y cálculo mental
  cuentasDeConfirmacion: 1, // cuentas del repaso que confirma el oro (el primer cliente del turno)
  intervalosDeRepaso: [2, 7, 16, 35, 70], // días; «vencido desde»
  cajaDeDiamante: 3, // superados los repasos de 2, 7 y 16 días
  fallosDeRepasoParaPerderBrillo: 2,

  // --- Selector ---
  maximoEnAprendizaje: 3,
  proporcionMaximaDeRepasos: 1 / 3,
  repasosPorActividad: 2,
  tamanoDeTurno: 5,
  tamanoDeTurnoCorto: 3,
  tamanoDeRonda: 5,
  tamanoDePedido: 3,
  tanda: Object.freeze({ calentamiento: 2, aSuNivel: 6, otraCosa: 2 }),
  maximoDeCertificacion: 1, // de las tres, como mucho una que ya se sabía de antes
  huecosDelTrimestre: 1, // de las tres, al menos una de lo que se da este trimestre, si la hay
  jornadasSinTocarParaCeder: 2, // si el niño no pisa el lugar de una destreza, esta cede su hueco

  // --- Quien va despacio ---
  segundosParaTurnoCorto: 45, // mediana de segundos por cuenta
  segundosParaVolverAlTurnoNormal: 30,
  medidasMinimasDeRitmo: 8,
  segundosDeProblemaParaPedidoDeDos: 100,
  segundosDeProblemaParaPedidoDeUno: 150,
  topeDeSegundosPorCuenta: 90, // igual que el indicador de tiempo con tarea

  // --- Situar al niño (cuentas del curso anterior) ---
  situarAciertosSeguidos: 3,
  situarFallos: 1, // al primer fallo deja de darse por sabida y pasa a la cola de aprendizaje
  fallosParaNoDarNadaPorSabido: 3, // con tres fallos al situar, y más fallos que aciertos, se deja de probar
  jornadasDeCalentamiento: 2,
  situarPorActividad: 2,

  // --- «Esto aún no lo hemos dado» ---
  usosDeApartarPorJornada: 3,
  diasApartada: 14,

  // --- Atasco ---
  atascoJornadas: 2,
  atascoRespuestasMinimas: 4,
  atascoAcierto: 0.6,
  diasAtascada: 14,

  // --- Destrezas de práctica (sin medalla) ---
  presupuestoDePractica: 20, // respuestas tras las que deja su hueco aunque no le salga

  // --- Informe ---
  respuestasParaOpinar: 10, // por debajo: «datos insuficientes»

  // --- Parones largos (el verano) ---
  diasDeParonLargo: 45,
  jornadasDeRepasoTrasElParon: 2,

  // --- Reto con tiempo (respuesta de Pablo: sí, voluntario, privado y sobre lo ya sabido) ---
  retoSegundos: 60, // lo que dura; la pantalla lleva el reloj, el motor no
  retoCuentas: 30, // cuentas preparadas: más de las que caben en un minuto
  retoAciertosRecientes: 9, // de las últimas 10 en el escalón alto, si aún no tiene oro
});

// ---------------------------------------------------------------------------
// 2. Utilidades pequeñas
// ---------------------------------------------------------------------------

const sigmoide = (x) => 1 / (1 + Math.exp(-x));
const logit = (p) => Math.log(p / (1 - p));
const acotar = (x, min, max) => Math.max(min, Math.min(max, x));
const suma = (lista) => lista.reduce((a, b) => a + b, 0);

function mediana(lista) {
  if (!lista.length) return null;
  const orden = [...lista].sort((a, b) => a - b);
  const mitad = Math.floor(orden.length / 2);
  return orden.length % 2 ? orden[mitad] : (orden[mitad - 1] + orden[mitad]) / 2;
}

function empujar(lista, valor, maximo) {
  lista.push(valor);
  while (lista.length > maximo) lista.shift();
}

/** Probabilidad estimada de acertar: habilidad `th`, dificultad `d` y azar `g` (1/k con k opciones). */
export function probabilidadDeAcierto(th, d, g = 0) {
  return g + (1 - g) * sigmoide(th - d);
}

/** Cuánto se mueve la estimación con una respuesta: mucho al principio, poco después. */
export function pasoDeAjuste(n, P = PARAMETROS) {
  return Math.max(P.pasoMinimo, 1 / (1 + P.pasoDecaimiento * n));
}

// ---------------------------------------------------------------------------
// 3. El mapa de destrezas: formato mínimo que necesita el motor
// ---------------------------------------------------------------------------
//
// Cada destreza es un objeto con estos campos:
//   id              texto estable, en minúsculas y con guiones
//   nombre          como lo ve el niño
//   tipo            'principal' (con medalla), 'practica' (sin medalla) o 'primer-ciclo'
//                   (con medalla, solo para quien la necesita). Cualquier otro tipo se ignora.
//   ciclo           1 o 2
//   plan            { curso, trimestre }: cuándo se abre en los lugares. Sin plan: abierta.
//   lugares         dónde sale: nombres de tiendas y, además, 'obra' (ronda de obra),
//                   'tablon' (pedidos), 'aula' y 'mapa' (botones «Lo calculo yo»)
//   prerrequisitos  lista de id
//   escalones       lista de escalones, del más fácil al que marca el currículo. Cada uno
//                   puede traer su dificultad `d`; si no, se reparten de −1,5 a 1,5. Un
//                   escalón bajo puede traer `equivale: 'id'` si es, en realidad, el escalón
//                   alto de una destreza anterior: lo hecho ahí cuenta también para ella
//                   (apartado 8 del concepto: «lo hecho en un escalón más bajo cuenta para
//                   la destreza anterior, que tiene su propia medalla»)
//   nombreCorto     (opcional) para el resguardo y el informe
//   variantes       (opcional) variantes del escalón alto que hay que acertar al menos una
//                   vez para el oro: ['con-resto', 'sin-resto'], ['directa', 'inversa']…
//   fluidez         (opcional) true en tablas y cálculo mental: el oro pide respuesta ágil
//   opciones        (opcional) si se responde eligiendo, cuántas opciones hay
//
// El orden de la lista importa: es el orden en que el motor va cogiendo destrezas nuevas.

const LUGARES_SIN_TIENDA = new Set(['obra', 'aula', 'mapa', 'tablon']);

export function prepararMapa(destrezas, parametros = {}) {
  const P = Object.freeze({ ...PARAMETROS, ...parametros });
  const porId = {};
  const lista = [];
  const avisos = [];
  for (const origen of destrezas) {
    if (!['principal', 'practica', 'primer-ciclo'].includes(origen.tipo)) continue;
    const n = Array.isArray(origen.escalones) ? origen.escalones.length : (origen.escalones ?? 3);
    const escalones = [];
    for (let i = 0; i < n; i++) {
      const dado = Array.isArray(origen.escalones) ? origen.escalones[i] : null;
      const base = P.dificultadDeEscalones;
      const reparto = n === base.length ? base[i]
        : n === 1 ? base[base.length - 1]
          : base[0] + (i * (base[base.length - 1] - base[0])) / (n - 1);
      const escalon = { n: i + 1, d: typeof dado?.d === 'number' ? dado.d : reparto };
      if (dado?.equivale && i < n - 1) escalon.equivale = dado.equivale; // el alto nunca equivale a otra
      escalones.push(escalon);
    }
    const d = {
      id: origen.id,
      nombre: origen.nombre ?? origen.id,
      nombreCorto: origen.nombreCorto ?? origen.nombre ?? origen.id,
      tipo: origen.tipo,
      ciclo: origen.ciclo ?? 2,
      plan: origen.plan ?? null,
      lugares: [...(origen.lugares ?? [])],
      prerrequisitos: [...(origen.prerrequisitos ?? [])],
      escalones,
      variantes: origen.variantes?.length ? [...origen.variantes] : ['unica'],
      fluidez: Boolean(origen.fluidez),
      opciones: origen.opciones ?? 0,
      orden: lista.length,
    };
    if (porId[d.id]) avisos.push(`La destreza «${d.id}» está repetida.`);
    porId[d.id] = d;
    lista.push(d);
  }
  for (const d of lista) {
    // Los prerrequisitos que no están en el mapa (o no se corrigen solos) se ignoran con aviso.
    const validos = d.prerrequisitos.filter((id) => porId[id]);
    if (validos.length !== d.prerrequisitos.length) {
      avisos.push(`«${d.id}» tiene prerrequisitos que no están en el mapa.`);
    }
    d.prerrequisitos = validos;
    if (!d.lugares.length) avisos.push(`«${d.id}» no sale en ningún lugar.`);
    for (const e of d.escalones) {
      if (e.equivale && (!porId[e.equivale] || e.equivale === d.id)) {
        avisos.push(`«${d.id}»: su escalón ${e.n} equivale a «${e.equivale}», que no está en el mapa.`);
        delete e.equivale;
      }
    }
  }
  for (const d of lista) {
    const vistos = new Set();
    const pila = [...d.prerrequisitos];
    while (pila.length) {
      const id = pila.pop();
      if (id === d.id) { avisos.push(`«${d.id}» es prerrequisito de sí misma.`); break; }
      if (vistos.has(id)) continue;
      vistos.add(id);
      pila.push(...porId[id].prerrequisitos);
    }
  }
  const lugares = [...new Set(lista.flatMap((d) => d.lugares))];
  return { lista, porId, lugares, parametros: P, avisos };
}

const llevaMedalla = (d) => d.tipo === 'principal' || d.tipo === 'primer-ciclo';
const escalonAlto = (d) => d.escalones.length;
const dificultad = (d, escalon) => d.escalones[acotar(escalon, 1, d.escalones.length) - 1].d;
const posicionDelPlan = (plan) => (plan ? plan.curso * 10 + plan.trimestre : 0);

/** En qué clase de sitio se trabaja sobre todo una destreza: 'pedido', 'ronda' o 'tienda'. */
function claseDeLugar(d) {
  if (d.lugares.includes('tablon')) return 'pedido';
  if (d.lugares.every((l) => LUGARES_SIN_TIENDA.has(l))) return 'ronda';
  return 'tienda';
}

function encaja(d, lugar, paraRepaso = false) {
  if (d.lugares.includes(lugar)) return true;
  // Los repasos de cálculo que no caben en ninguna tienda van a la ronda de obra o al Aula.
  if (paraRepaso && (lugar === 'obra' || lugar === 'aula')) return claseDeLugar(d) === 'ronda';
  return false;
}

// ---------------------------------------------------------------------------
// 4. El perfil
// ---------------------------------------------------------------------------

/**
 * Perfil nuevo. Los ajustes son los de la hoja de la ficha (apartado 9 del concepto):
 *   plan: { curso, trimestre }   por dónde va la clase
 *   aciertoAlto                  acierto buscado del 90 %
 *   turnosCortos, pedidoCorto    los marca el maestro; si no, los decide el ritmo del niño
 *   modoTranquilo                sin exigencia de respuesta ágil: más días
 *   apoyosLargos                 los apoyos tardan más en retirarse
 *   abiertas                     destrezas que el maestro abre antes de que toquen por el plan
 *   tallerRecomendado            id de una destreza: cartel en su puerta de los talleres, sin
 *                                fecha y sin marca de «pendiente» ni de «hecho» (Pablo, pregunta 14)
 */
export function crearPerfil(ajustes = {}) {
  return {
    v: VERSION_DEL_PERFIL,
    ajustes: {
      plan: { curso: 3, trimestre: 1 },
      aciertoAlto: false,
      turnosCortos: false,
      pedidoCorto: false,
      modoTranquilo: false,
      apoyosLargos: false,
      abiertas: [],
      tallerRecomendado: null,
      ...ajustes,
    },
    reto: { mejor: 0, veces: 0 }, // el reto con tiempo: solo la marca propia, privada
    temasElegidos: {}, // destreza → veces que el niño la eligió en un cartel del Aula
    destrezas: {},
    enAprendizaje: [], // las del motor: como mucho tres
    jornada: null, // la jornada abierta, si la hay
    jornadas: 0, // jornadas cerradas
    ultimoDia: 0,
    jornadasDeRepasoPendientes: 0,
    hueso: null, // { id, dia }: el hueso de la jornada anterior
    ritmo: { segundos: [], segundosDeProblema: [], corto: false },
    situar: { bien: 0, mal: 0 }, // destrezas del curso anterior que traía sabidas y que no
    precipitadasSeguidas: 0,
  };
}

function nuevaDestreza(d, P) {
  return {
    th: d.escalones[0].d + P.ventajaInicial, // estimación interna de lo que sabe
    nEst: 0, // respuestas con las que se ha ajustado la estimación
    n: 0, // respuestas válidas
    esc: 1, // escalón en el que trabaja
    racha: 0, // aciertos limpios seguidos en ese escalón
    fallosSeg: 0,
    limpios: 0, // aciertos a la primera y sin ayuda, en total
    ult8: [], // últimas respuestas sin apoyos y fuera del escalón más bajo (para la plata)
    ult10: [], // últimas respuestas en el escalón alto y sin apoyos (para el oro)
    tms: [], // milisegundos de los últimos aciertos en el escalón alto
    variantes: {}, // aciertos por variante en el escalón alto
    diasAlto: [], // días distintos con acierto limpio en el escalón alto, en el modo normal
    dias: 0, // días distintos con práctica
    ultDia: 0,
    medalla: 0, // la que ve el niño: no baja nunca
    brillo: true, // false = «por sacarle brillo»
    fase: 'aprendiendo', // situando | situada | aprendiendo | pendiente | dominada | sabida | practicada
    caja: 0, // escalón del calendario de repasos
    prox: 0, // día desde el que el repaso está vencido (0 = ninguno)
    criterioDia: 0, // día en que cumplió los criterios del oro
    oroDia: 0,
    confirmadas: 0, // cuentas limpias del repaso de confirmación
    fallosRepaso: 0,
    plataEnTaller: false, // hay un vecino de visita por esta destreza
    apartadaHasta: 0,
    atascadaHasta: 0,
    jornadasFlojas: 0,
    laguna: false, // se suponía sabida y no lo estaba
    sinTocar: 0, // jornadas seguidas en aprendizaje sin una sola respuesta
    sit: null, // { seguidos, fallos } mientras se la está situando
    apoyoHasta: 0, // los apoyos vuelven hasta que n llegue a este número
    tema: false, // el niño la eligió en un cartel del Aula
    errores: {}, // recuento por tipo de error diagnosticado
    mejorTanda: 0,
    // Recuentos para el informe del maestro (documento 06): dónde se ha respondido y cómo se
    // ha pedido ayuda. No intervienen en ninguna regla.
    dondeRespondio: { normal: 0, taller: 0, pareja: 0, equivalente: 0 },
    ayudas: { sinIntentar: 0, trasIntentar: 0 },
  };
}

/** Las fichas guardadas con una versión anterior del motor reciben los campos nuevos. */
function completarFicha(p) {
  p.dondeRespondio ??= { normal: 0, taller: 0, pareja: 0, equivalente: 0 };
  p.ayudas ??= { sinIntentar: 0, trasIntentar: 0 };
  return p;
}

function asegurar(perfil, d, mapa) {
  perfil.destrezas[d.id] ??= nuevaDestreza(d, mapa.parametros);
  return completarFicha(perfil.destrezas[d.id]);
}

const aciertoBuscado = (perfil, P) => (perfil.ajustes.aciertoAlto ? P.aciertoBuscadoAlto : P.aciertoBuscado);
const rachaParaSubir = (perfil, P) => (perfil.ajustes.aciertoAlto ? P.rachaParaSubirAlto : P.rachaParaSubir);

/** Cuando casi nada de lo anterior sale bien, el motor deja de dar por sabido el curso pasado. */
function daPorSabidoLoAnterior(perfil, P) {
  const s = perfil.situar;
  return !(s.mal >= P.fallosParaNoDarNadaPorSabido && s.mal > s.bien);
}

function estaApartada(p, hoy) { return Boolean(p && p.apartadaHasta > hoy); }
function estaAtascada(p, hoy) { return Boolean(p && p.atascadaHasta > hoy); }

/** ¿Se puede dar por sabida para que otras se apoyen en ella o para usarla de relleno? */
function conocida(p) {
  if (!p) return false;
  if (p.laguna && p.medalla < PLATA) return false;
  return p.medalla >= PLATA || ['situada', 'sabida', 'practicada', 'pendiente', 'dominada'].includes(p.fase);
}

/** ¿Es de antes de donde va la clase? (de 1.er ciclo o de un trimestre ya pasado) */
function esAnterior(d, perfil) {
  if (d.ciclo < 2) return true;
  return Boolean(d.plan) && posicionDelPlan(d.plan) < posicionDelPlan(perfil.ajustes.plan);
}

function abiertaPorElPlan(d, perfil) {
  if (perfil.ajustes.abiertas.includes(d.id)) return true;
  if (!d.plan) return true;
  return posicionDelPlan(d.plan) <= posicionDelPlan(perfil.ajustes.plan);
}

/**
 * ¿Están cumplidos los pasos previos? Lo de antes se supone sabido mientras no se demuestre
 * lo contrario («optimista»); lo del mismo trimestre tiene que haberse visto ya.
 */
function prerrequisitosCumplidos(d, perfil, mapa, optimista = true) {
  // Si ya le sale sin apoyos, no se le vuelve a pedir que demuestre los pasos previos.
  const propia = perfil.destrezas[d.id];
  if (propia && (propia.medalla >= PLATA || propia.fase === 'dominada' || propia.fase === 'pendiente')) return true;
  // A quien casi nada de lo anterior le sale no se le da nada por sabido: baja a los pasos previos.
  const suponer = optimista && daPorSabidoLoAnterior(perfil, mapa.parametros);
  return d.prerrequisitos.every((id) => {
    const pre = mapa.porId[id];
    const p = perfil.destrezas[id];
    if (conocida(p)) return true;
    if (!suponer || !esAnterior(pre, perfil)) return false;
    return !p || (p.fase === 'situando' && !p.laguna);
  });
}

// ---------------------------------------------------------------------------
// 5. Registrar una respuesta
// ---------------------------------------------------------------------------

/**
 * Apunta una respuesta en el perfil.
 *
 * respuesta = {
 *   destreza, escalon, variante, papel, modo,      lo que venía en la cuenta que compuso el selector
 *   resultado: 'primera' | 'corregida' | 'fallo',  acertó a la primera; acertó después de ver la
 *                                                  consecuencia; o no llegó a acertar
 *   conAyuda: boolean,     pidió «Ayuda» o «Enséñame uno» antes de responder
 *   ayudaTrasIntentar: boolean, pidió ayuda después de un primer intento fallido (para el
 *                          informe: «pide ayuda después de intentarlo»; no cambia nada más)
 *   enPareja: boolean,     se respondió en el modo de parejas (para el informe)
 *   ms: número,            milisegundos hasta la primera respuesta
 *   opciones: número,      si eligió entre opciones, cuántas había (0 = respuesta construida)
 *   conNumero: boolean,    una pregunta de sí o no que además pide su número
 *   conApoyo: boolean,     el dibujo dejaba contar la respuesta de uno en uno
 *   error: texto,          código del error diagnosticado, si lo hay
 *   hoy: número de día
 * }
 *
 * Devuelve { cuenta, paga, chispas, limpio, precipitada, eventos }. «paga» es 'entera',
 * 'media' (corregida) o 'nada'; «chispas» solo es true con un acierto a la primera y sin
 * ayuda (concepto, apartado 3: las chispas salen solo de aciertos a la primera; la revancha
 * las recupera). «eventos» lleva las medallas, los repasos superados o fallados y lo que
 * tenga que saber el resto del juego.
 *
 * Las cuentas del reto con tiempo (modo 'reto') no se apuntan: el perfil no cambia.
 */
export function registrarRespuesta(perfil, mapa, respuesta) {
  if (respuesta.modo === 'reto') {
    // El reto mete prisa: lo que se responda ahí no dice nada fiable de lo que se sabe.
    const limpio = respuesta.resultado === 'primera' && !respuesta.conAyuda;
    return { cuenta: false, paga: 'nada', chispas: false, limpio, precipitada: false, reto: true, eventos: [] };
  }
  const salida = apuntar(perfil, mapa, respuesta);
  salida.chispas = salida.limpio;
  // Las medallas del día se guardan para el resumen del timbre («ya te salen las bandejas»).
  const j = perfil.jornada;
  if (j && !j.cerrada) {
    for (const e of salida.eventos) {
      if (e.tipo === 'medalla') j.medallas.push({ destreza: e.destreza, medalla: e.medalla });
    }
  }
  return salida;
}

function apuntar(perfil, mapa, respuesta, secundaria = false) {
  const P = mapa.parametros;
  const d = mapa.porId[respuesta.destreza];
  if (!d) throw new Error(`Destreza desconocida: ${respuesta.destreza}`);
  if (!Number.isInteger(respuesta.hoy)) throw new Error('Falta el día de hoy (número entero).');
  const p = asegurar(perfil, d, mapa);
  const hoy = respuesta.hoy;
  const alto = escalonAlto(d);
  const escalon = acotar(respuesta.escalon ?? p.esc, 1, alto);
  const enTaller = respuesta.modo === 'taller';
  const acierto = respuesta.resultado === 'primera';
  const salida = { cuenta: false, paga: 'nada', limpio: false, precipitada: false, eventos: [] };

  // 5.1 Demasiado rápida y mal: ni cuenta ni paga.
  if (!acierto && typeof respuesta.ms === 'number' && respuesta.ms < P.msPrecipitada) {
    perfil.precipitadasSeguidas += 1;
    salida.precipitada = true;
    salida.aviso = 'leelo-con-calma';
    if (perfil.precipitadasSeguidas >= 3) salida.eventos.push({ tipo: 'precipitadas-seguidas' });
    return salida;
  }
  if (!secundaria) perfil.precipitadasSeguidas = 0;

  const limpio = acierto && !respuesta.conAyuda;
  salida.cuenta = true;
  salida.limpio = limpio;
  salida.paga = acierto ? 'entera' : respuesta.resultado === 'corregida' ? 'media' : 'nada';

  // Recuentos para el informe del maestro: dónde se respondió y cómo se pidió ayuda.
  const donde = secundaria ? 'equivalente' : enTaller ? 'taller' : respuesta.enPareja ? 'pareja' : 'normal';
  p.dondeRespondio[donde] += 1;
  if (!secundaria && respuesta.conAyuda) p.ayudas.sinIntentar += 1;
  if (!secundaria && respuesta.ayudaTrasIntentar) p.ayudas.trasIntentar += 1;

  // 5.2 Contadores de la jornada y del ritmo (una respuesta que cuenta por equivalencia ya
  // se ha contado en su destreza).
  const j = secundaria ? null : perfil.jornada;
  const esRepaso = respuesta.papel === 'repaso' || respuesta.papel === 'confirmacion';
  if (j && !enTaller) {
    j.respuestas += 1;
    if (limpio) j.limpias += 1;
    if (respuesta.resultado === 'corregida') j.corregidas += 1;
    if (esRepaso) j.repasos += 1;
    const hoyD = (j.porDestreza[d.id] ??= { n: 0, limpias: 0 });
    hoyD.n += 1;
    if (limpio) hoyD.limpias += 1;
  }
  if (typeof respuesta.ms === 'number' && !enTaller && !secundaria) {
    // El ritmo se mide con los clientes de los turnos (sin contar tablas ni cálculo mental, que
    // son rápidos por naturaleza) y, aparte, con los problemas del tablón.
    const seg = Math.min(respuesta.ms / 1000, P.topeDeSegundosPorCuenta * 4);
    if (respuesta.modo === 'pedido') empujar(perfil.ritmo.segundosDeProblema, seg, 9);
    else if (respuesta.modo === 'turno' && !d.fluidez) empujar(perfil.ritmo.segundos, Math.min(seg, P.topeDeSegundosPorCuenta), 20);
  }
  if (respuesta.error) p.errores[respuesta.error] = (p.errores[respuesta.error] ?? 0) + 1;

  // 5.3 La estimación interna (una fórmula de «puntuación» como la del ajedrez).
  const k = respuesta.opciones >= 2 ? respuesta.opciones : 0;
  const g = k ? 1 / k : 0;
  const dReal = dificultad(d, escalon) - (respuesta.conApoyo ? P.ayudaDelApoyo : 0);
  const esperado = probabilidadDeAcierto(p.th, dReal, g);
  p.th += pasoDeAjuste(p.nEst, P) * ((limpio ? 1 : 0) - esperado);
  p.nEst += 1;

  // 5.4 Una pregunta de dos opciones sin su número no cuenta para nada más.
  if (k === 2 && !respuesta.conNumero) {
    salida.cuentaParaMedalla = false;
    return salida;
  }
  salida.cuentaParaMedalla = true;

  p.n += 1;
  if (p.ultDia !== hoy) { p.dias += 1; p.ultDia = hoy; }
  if (limpio) p.limpios += 1;
  if (!respuesta.conApoyo && escalon >= Math.min(P.escalonMinimoDePlata, alto)) empujar(p.ult8, limpio ? 1 : 0, P.plataVentana);
  if (escalon === alto && !respuesta.conApoyo) {
    empujar(p.ult10, limpio ? 1 : 0, P.oroVentana);
    if (limpio) {
      const variante = respuesta.variante ?? d.variantes[0];
      p.variantes[variante] = (p.variantes[variante] ?? 0) + 1;
      if (typeof respuesta.ms === 'number') empujar(p.tms, respuesta.ms, P.oroVentana);
      if (!enTaller && !p.diasAlto.includes(hoy)) empujar(p.diasAlto, hoy, 6);
    }
  }

  // 5.5 El hueso de la jornada anterior (estrella de mejora).
  if (limpio && j && !enTaller && j.hueso === d.id && !j.huesoSuperado) {
    j.huesoSuperado = true;
    salida.eventos.push({ tipo: 'hueso-superado', destreza: d.id });
  }

  // 5.6 Situar: cuentas del curso anterior para saber si se puede dar por sabida.
  if (p.fase === 'situando' && respuesta.papel === 'situar') {
    if (limpio) {
      p.sit.seguidos += 1;
      if (p.sit.seguidos >= P.situarAciertosSeguidos) {
        p.fase = d.tipo === 'principal' ? 'situada' : 'sabida';
        p.sit = null;
        perfil.situar.bien += 1;
        salida.eventos.push({ tipo: 'situada', destreza: d.id });
      }
    } else {
      p.sit.seguidos = 0;
      p.sit.fallos += 1;
      if (p.sit.fallos >= P.situarFallos) {
        p.fase = 'aprendiendo';
        p.laguna = d.ciclo < 2; // una laguna es algo de 1.er ciclo que se suponía sabido
        p.sit = null;
        perfil.situar.mal += 1;
        p.esc = Math.max(1, alto - 1);
        p.racha = 0;
        p.th = Math.min(p.th, dificultad(d, p.esc) + P.ventajaInicial);
        salida.eventos.push({ tipo: 'no-situada', destreza: d.id, laguna: p.laguna });
      }
    }
    return salida;
  }

  // 5.7 Repasos: la confirmación del oro y los de después.
  if (esRepaso && !enTaller && escalon === alto && !respuesta.conApoyo && p.prox && p.prox <= hoy) {
    if (p.fase === 'pendiente') registrarConfirmacion(p, d, limpio, hoy, P, salida);
    else if (p.fase === 'dominada') registrarRepaso(p, d, limpio, hoy, P, salida);
    return salida;
  }

  // 5.8 Bronce y plata: con las cuentas de aprendizaje y con las del taller. Las de relleno
  // (a nivel cómodo) y las de situar no dan medalla.
  const daMedalla = ['aprendizaje', 'tema', 'taller', 'calentamiento', 'revancha', 'equivalente'].includes(respuesta.papel ?? 'aprendizaje');
  if (daMedalla && p.medalla < BRONCE && p.limpios >= P.bronceAciertos) {
    p.medalla = BRONCE;
    if (llevaMedalla(d)) salida.eventos.push({ tipo: 'medalla', destreza: d.id, medalla: 'bronce', enTaller });
  }
  if (daMedalla && p.medalla < PLATA && p.medalla >= BRONCE && p.n >= P.plataMinimoRespuestas
      && p.ult8.length >= P.plataVentana && suma(p.ult8) >= P.plataAciertos) {
    p.medalla = PLATA;
    if (llevaMedalla(d)) {
      if (enTaller) p.plataEnTaller = true; // llega un vecino de visita
      salida.eventos.push({ tipo: 'medalla', destreza: d.id, medalla: 'plata', enTaller });
    }
  }

  // 5.9 El escalón: sube con una racha, baja con dos fallos seguidos o si le cuesta demasiado.
  if (escalon === p.esc && ['aprendiendo', 'situando', 'situada'].includes(p.fase)) {
    ajustarEscalon(p, d, limpio, perfil, P);
  } else if (p.fase === 'dominada' && !p.brillo && escalon === p.esc) {
    ajustarEscalon(p, d, limpio, perfil, P);
  }
  if (!limpio && p.fallosSeg >= 2) p.apoyoHasta = p.n + 2; // los apoyos vuelven tras dos fallos

  // 5.10 Criterios del oro (se cumplen aquí; el oro llega con la confirmación, otro día).
  if (p.fase === 'aprendiendo' || p.fase === 'situada') {
    if (llevaMedalla(d)) {
      if (cumpleCriteriosDeOro(p, d, perfil, P)) {
        p.fase = 'pendiente';
        p.criterioDia = hoy;
        p.confirmadas = 0;
        p.prox = hoy + P.intervalosDeRepaso[0];
        salida.eventos.push({ tipo: 'criterios-cumplidos', destreza: d.id, confirmarDesde: p.prox });
      }
    } else if (p.fase === 'aprendiendo') {
      const ultimas = p.ult10.slice(-P.plataVentana);
      if (ultimas.length >= P.plataVentana && suma(ultimas) >= P.plataAciertos) {
        p.fase = 'sabida';
        salida.eventos.push({ tipo: 'practica-sabida', destreza: d.id });
      } else if (p.n >= P.presupuestoDePractica) {
        p.fase = 'practicada';
        salida.eventos.push({ tipo: 'practica-agotada', destreza: d.id });
      }
    }
  }

  // 5.11 Un escalón bajo que es, en realidad, el escalón alto de una destreza anterior.
  const equivale = !secundaria && d.escalones[escalon - 1].equivale;
  if (equivale) apuntarEquivalente(perfil, mapa, respuesta, equivale, salida);
  return salida;
}

/**
 * Lo hecho en un escalón bajo cuenta también para la destreza anterior a la que equivale,
 * como si fuera su escalón alto. Solo en una ficha que ya existe y está en marcha: no se crea
 * ninguna, porque crearla quitaría a esa destreza la suposición de «sabida de antes» en la
 * que se apoyan otras. No hace repasos ni confirmaciones: esos tienen su propia cuenta.
 */
function apuntarEquivalente(perfil, mapa, respuesta, id, salida) {
  const otra = mapa.porId[id];
  const po = perfil.destrezas[id];
  if (!otra || !po || !['aprendiendo', 'situada'].includes(po.fase)) return;
  if (estaApartada(po, respuesta.hoy) || estaAtascada(po, respuesta.hoy)) return;
  const alto = escalonAlto(otra);
  const variante = otra.variantes.includes(respuesta.variante) ? respuesta.variante : elegirVariante(po, otra, alto);
  const otraSalida = apuntar(perfil, mapa, {
    ...respuesta, destreza: id, escalon: alto, variante, papel: 'equivalente', error: null,
  }, true);
  for (const e of otraSalida.eventos) salida.eventos.push({ ...e, porEquivalencia: true });
}

function ajustarEscalon(p, d, limpio, perfil, P) {
  const alto = escalonAlto(d);
  const buscado = aciertoBuscado(perfil, P);
  if (limpio) {
    p.racha += 1;
    p.fallosSeg = 0;
    const subePorRacha = p.racha >= rachaParaSubir(perfil, P);
    // Sin racha, sube cuando el escalón de arriba queda más cerca del acierto buscado que este.
    const subePorEstimacion = p.th - logit(buscado) >= (dificultad(d, p.esc) + dificultad(d, Math.min(alto, p.esc + 1))) / 2
      && p.racha >= 2;
    if (p.esc < alto && (subePorRacha || subePorEstimacion)) {
      p.esc += 1;
      p.racha = 0;
      p.th = Math.max(p.th, dificultad(d, p.esc) + P.ventajaInicial);
    }
  } else {
    p.racha = 0;
    p.fallosSeg += 1;
    const estimado = probabilidadDeAcierto(p.th, dificultad(d, p.esc));
    if (p.esc > 1 && (p.fallosSeg >= P.fallosSeguidosParaBajar || estimado < buscado - P.margenParaBajar)) {
      p.esc -= 1;
      p.fallosSeg = 0;
      p.th = Math.min(p.th, dificultad(d, p.esc) + logit(buscado));
    }
  }
}

/** La definición completa del apartado 8 del concepto, salvo el repaso posterior. */
export function cumpleCriteriosDeOro(p, d, perfil, P = PARAMETROS) {
  if (p.medalla < PLATA) return false;
  if (p.n < P.oroMinimoRespuestas) return false;
  if (p.ult10.length < P.oroVentana || suma(p.ult10) < P.oroAciertos) return false; // en el escalón alto
  if (!d.variantes.every((v) => (p.variantes[v] ?? 0) >= 1)) return false; // cada variante y el inverso
  const tranquilo = perfil.ajustes.modoTranquilo;
  const dias = d.fluidez && tranquilo ? P.oroDiasTranquilo : P.oroDias;
  if (p.diasAlto.length < dias) return false; // días distintos, en el modo normal
  if (d.fluidez && !tranquilo) {
    const m = mediana(p.tms);
    if (m === null || m > P.segundosAgil * 1000) return false; // respuesta ágil
  }
  return true;
}

function registrarConfirmacion(p, d, limpio, hoy, P, salida) {
  if (!limpio) {
    // No se confirma: vuelve a aprendizaje con su plata. El fallo ya está en la ventana.
    p.fase = 'aprendiendo';
    p.prox = 0;
    p.confirmadas = 0;
    salida.eventos.push({ tipo: 'confirmacion-fallada', destreza: d.id });
    return;
  }
  p.confirmadas += 1;
  if (p.confirmadas < P.cuentasDeConfirmacion) {
    salida.eventos.push({ tipo: 'confirmacion-a-medias', destreza: d.id });
    return;
  }
  p.fase = 'dominada';
  p.medalla = Math.max(p.medalla, ORO);
  p.brillo = true;
  p.oroDia = hoy;
  p.caja = 1;
  p.fallosRepaso = 0;
  p.prox = hoy + P.intervalosDeRepaso[1];
  p.laguna = false;
  // Con el oro: una estrella, el vecino de visita se queda y el lugar gana su placa.
  salida.eventos.push({ tipo: 'medalla', destreza: d.id, medalla: 'oro', enTaller: false, estrella: true });
}

function registrarRepaso(p, d, limpio, hoy, P, salida) {
  const intervalos = P.intervalosDeRepaso;
  if (limpio) {
    const recuperaBrillo = !p.brillo;
    p.fallosRepaso = 0;
    p.brillo = true;
    p.esc = escalonAlto(d);
    p.caja = recuperaBrillo ? Math.max(1, p.caja) : Math.min(p.caja + 1, intervalos.length);
    p.prox = hoy + intervalos[Math.min(p.caja, intervalos.length - 1)];
    salida.eventos.push({ tipo: recuperaBrillo ? 'brillo-recuperado' : 'repaso-superado', destreza: d.id });
    if (p.medalla < DIAMANTE && p.caja >= P.cajaDeDiamante) {
      p.medalla = DIAMANTE;
      salida.eventos.push({ tipo: 'medalla', destreza: d.id, medalla: 'diamante', enTaller: false });
    }
  } else {
    p.fallosRepaso += 1;
    p.caja = Math.max(1, p.caja - 1);
    p.prox = hoy + intervalos[0];
    salida.eventos.push({ tipo: 'repaso-fallado', destreza: d.id });
    if (p.brillo && p.fallosRepaso >= P.fallosDeRepasoParaPerderBrillo) {
      p.brillo = false; // la medalla no se quita: queda «por sacarle brillo»
      salida.eventos.push({ tipo: 'brillo-perdido', destreza: d.id });
    }
  }
}

// ---------------------------------------------------------------------------
// 6. La jornada: abrirla, elegir las tres destrezas en aprendizaje y cerrarla
// ---------------------------------------------------------------------------

/**
 * Abre una jornada (o continúa la que quedó cortada). Elige las destrezas en aprendizaje,
 * que quedan fijas hasta el timbre, y pone al día el perfil si ha habido un parón largo.
 * opciones = { hoy, nuevoCurso }
 */
export function abrirJornada(perfil, mapa, { hoy, nuevoCurso = false }) {
  if (perfil.jornada && !perfil.jornada.cerrada) {
    perfil.jornada.dia = hoy; // una jornada cortada se retoma donde quedó, ese día u otro
    return perfil.jornada;
  }
  const P = mapa.parametros;
  let paron = null;
  if (nuevoCurso || (perfil.ultimoDia && hoy - perfil.ultimoDia >= P.diasDeParonLargo)) {
    paron = ponerseAlDia(perfil, mapa, { hoy });
  }
  // Lo apartado y lo atascado vuelven solos cuando pasa su plazo.
  for (const p of Object.values(perfil.destrezas)) {
    if (p.apartadaHasta && p.apartadaHasta <= hoy) p.apartadaHasta = 0;
    if (p.atascadaHasta && p.atascadaHasta <= hoy) { p.atascadaHasta = 0; p.jornadasFlojas = 0; }
  }
  const enAprendizaje = elegirEnAprendizaje(perfil, mapa, hoy);
  for (const id of enAprendizaje) {
    const d = mapa.porId[id];
    const nueva = !perfil.destrezas[id];
    const p = asegurar(perfil, d, mapa);
    if (nueva && esAnterior(d, perfil) && daPorSabidoLoAnterior(perfil, P)) {
      // Lo de un trimestre ya pasado se empieza probando el escalón alto: si falla, baja enseguida.
      p.esc = escalonAlto(d);
      p.th = dificultad(d, p.esc) + P.ventajaInicial;
    }
    if (p.fase === 'situando' || p.fase === 'sabida') { p.fase = 'aprendiendo'; p.sit = null; }
    if (!perfil.enAprendizaje.includes(id)) p.sinTocar = 0;
    p.tema = false;
  }
  perfil.enAprendizaje = enAprendizaje;
  perfil.jornada = {
    numero: perfil.jornadas + 1,
    dia: hoy,
    cerrada: false,
    enAprendizaje: [...enAprendizaje],
    deRepaso: perfil.jornadasDeRepasoPendientes > 0, // las dos primeras tras el verano
    deCalentamiento: perfil.jornadas < P.jornadasDeCalentamiento,
    respuestas: 0,
    limpias: 0,
    corregidas: 0,
    repasos: 0,
    porDestreza: {},
    usosDeApartar: 0,
    apartadas: [],
    temasElegidos: [],
    medallas: [],
    hueso: perfil.hueso?.id ?? null,
    huesoSuperado: false,
    paron,
  };
  return perfil.jornada;
}

/**
 * Decide las (como mucho) tres destrezas en aprendizaje. Orden de preferencia:
 *   1. las que ya estaban en aprendizaje (no se cambia a medias);
 *   2. las lagunas: lo que se suponía sabido y no lo estaba, las medallas «por sacarle
 *      brillo» y los pasos previos de una destreza atascada;
 *   3. las que traen bronce o plata de los talleres, o el tema que eligió en el Aula;
 *   4. las demás, por el orden del mapa, cambiando cada una por el paso previo que le falte.
 * Con dos condiciones: variedad de sitios (que haya algo para las tiendas, algo para el
 * tablón y algo para la ronda, si se puede) y como mucho una «de certificar» (ya situada).
 */
export function elegirEnAprendizaje(perfil, mapa, hoy) {
  const P = mapa.parametros;
  const candidata = (d) => {
    const p = perfil.destrezas[d.id];
    if (estaApartada(p, hoy) || estaAtascada(p, hoy)) return false;
    if (!p) return d.tipo !== 'primer-ciclo';
    if (p.fase === 'pendiente' || p.fase === 'sabida' || p.fase === 'practicada') return false;
    // Vuelve a aprendizaje la medalla que ha perdido el brillo por fallar repasos, no la que
    // solo está esperando su repaso de después del verano.
    if (p.fase === 'dominada') return !p.brillo && p.fallosRepaso > 0;
    if (p.fase === 'situada') return d.tipo === 'principal';
    if (p.fase === 'situando') return d.tipo !== 'primer-ciclo';
    return true; // aprendiendo
  };

  // Baja por los pasos previos hasta dar con algo que se pueda trabajar ya.
  const resolver = (d, profundidad = 0) => {
    if (profundidad > 6) return null;
    if (prerrequisitosCumplidos(d, perfil, mapa)) return candidata(d) ? d : null;
    for (const id of d.prerrequisitos) {
      const pre = mapa.porId[id];
      const p = perfil.destrezas[id];
      if (conocida(p)) continue;
      if (daPorSabidoLoAnterior(perfil, P) && esAnterior(pre, perfil) && (!p || (p.fase === 'situando' && !p.laguna))) continue;
      const abajo = resolver(pre, profundidad + 1);
      if (abajo) return abajo;
      // El paso previo es una laguna de 1.er ciclo o algo que no se ha visto: se trabaja él.
      if (!estaApartada(p, hoy) && !estaAtascada(p, hoy) && !conocida(p)
          && prerrequisitosCumplidos(pre, perfil, mapa)) return pre;
    }
    return null;
  };

  const orden = [];
  const meter = (d) => { if (d && !orden.includes(d)) orden.push(d); };
  const continuidad = new Set();

  // 1. Continuidad. Si el niño lleva dos jornadas sin pisar el lugar de una destreza, esta
  // cede su hueco y vuelve a la cola: no puede quedarse parada ocupando sitio.
  const cedidas = [];
  const soloEmpezadas = perfil.jornadasDeRepasoPendientes > 0; // tras el verano no se estrena nada
  for (const id of perfil.enAprendizaje) {
    const d = mapa.porId[id];
    if (!d || !candidata(d) || !prerrequisitosCumplidos(d, perfil, mapa)) continue;
    if (soloEmpezadas && !(perfil.destrezas[id]?.n > 0)) continue;
    if ((perfil.destrezas[id]?.sinTocar ?? 0) >= P.jornadasSinTocarParaCeder) { cedidas.push(d); continue; }
    meter(d);
    continuidad.add(d);
  }
  // 2. Lagunas.
  for (const d of mapa.lista) {
    const p = perfil.destrezas[d.id];
    if (!p || cedidas.includes(d)) continue;
    if ((p.laguna && !conocida(p)) || (p.fase === 'dominada' && candidata(d))) meter(resolver(d));
    if (estaAtascada(p, hoy)) {
      for (const id of d.prerrequisitos) {
        const pre = mapa.porId[id];
        const pp = perfil.destrezas[id];
        if (llevaMedalla(pre) && (!pp || pp.medalla < ORO) && pp?.fase !== 'pendiente'
            && !estaApartada(pp, hoy) && !estaAtascada(pp, hoy)) meter(pre);
      }
    }
  }
  // 3. Lo entrenado en los talleres y el tema del Aula.
  for (const d of mapa.lista) {
    const p = perfil.destrezas[d.id];
    if (p && !cedidas.includes(d) && p.fase === 'aprendiendo' && (p.medalla >= BRONCE || p.tema)) meter(resolver(d));
  }
  // 4. El plan, por el orden del mapa.
  for (const d of mapa.lista) {
    if (d.tipo === 'primer-ciclo' || !abiertaPorElPlan(d, perfil) || cedidas.includes(d)) continue;
    if (soloEmpezadas && !(perfil.destrezas[d.id]?.n > 0)) continue;
    if (candidata(d)) meter(resolver(d));
  }
  for (const d of cedidas) meter(d); // las que cedieron su hueco, al final de la cola

  const elegidas = [];
  const clases = new Set();
  let deCertificar = 0;
  const esDeCertificar = (d) => perfil.destrezas[d.id]?.fase === 'situada';
  const coger = (d) => {
    elegidas.push(d);
    clases.add(claseDeLugar(d));
    if (esDeCertificar(d)) deCertificar += 1;
  };
  for (const d of orden) {
    if (continuidad.has(d) && elegidas.length < P.maximoEnAprendizaje) coger(d);
  }
  const quedan = () => orden.filter((d) => !elegidas.includes(d));
  const delTrimestre = (d) => Boolean(d.plan) && posicionDelPlan(d.plan) === posicionDelPlan(perfil.ajustes.plan);
  while (elegidas.length < P.maximoEnAprendizaje && quedan().length) {
    let resto = quedan();
    // El último hueco se guarda para algo de lo que se da este trimestre, si aún no hay nada.
    // (Solo para quien va al día: a quien le falta lo anterior no se le adelanta lo nuevo.)
    const faltanDelTrimestre = daPorSabidoLoAnterior(perfil, P) ? P.huecosDelTrimestre - elegidas.filter(delTrimestre).length : 0;
    if (faltanDelTrimestre > 0 && P.maximoEnAprendizaje - elegidas.length <= faltanDelTrimestre && resto.some(delTrimestre)) {
      coger(resto.find(delTrimestre));
      continue;
    }
    const sinCertificar = resto.filter((d) => !esDeCertificar(d));
    if (deCertificar >= P.maximoDeCertificacion && sinCertificar.length) resto = sinCertificar;
    const conVariedad = resto.find((d) => !clases.has(claseDeLugar(d)));
    coger(conVariedad ?? resto[0]);
  }
  return elegidas.map((d) => d.id);
}

/**
 * Cierra la jornada (el timbre). Devuelve lo que hace falta para el resumen del timbre y
 * para el resguardo de salida: lo aprendido, un solo hueso, lo apartado y lo atascado.
 */
export function cerrarJornada(perfil, mapa, { hoy }) {
  const P = mapa.parametros;
  const j = perfil.jornada;
  if (!j || j.cerrada) return null;
  const atascadas = [];
  let hueso = null;
  let peor = -1;
  for (const [id, hoyD] of Object.entries(j.porDestreza)) {
    const p = perfil.destrezas[id];
    const fallos = hoyD.n - hoyD.limpias;
    if (fallos > peor && fallos > 0) { peor = fallos; hueso = id; }
    // Atasco: dos jornadas seguidas sin salir del escalón más bajo.
    if (j.enAprendizaje.includes(id) && hoyD.n >= P.atascoRespuestasMinimas) {
      const floja = p.esc === 1 && hoyD.limpias / hoyD.n < P.atascoAcierto;
      p.jornadasFlojas = floja ? p.jornadasFlojas + 1 : 0;
      if (p.jornadasFlojas >= P.atascoJornadas) {
        p.atascadaHasta = hoy + P.diasAtascada;
        p.jornadasFlojas = 0;
        atascadas.push(id);
      }
    }
  }
  for (const id of j.enAprendizaje) {
    const p = perfil.destrezas[id];
    if (p) p.sinTocar = j.porDestreza[id]?.n ? 0 : p.sinTocar + 1;
  }
  perfil.hueso = hueso ? { id: hueso, dia: hoy } : null;
  if (j.deRepaso) perfil.jornadasDeRepasoPendientes = Math.max(0, perfil.jornadasDeRepasoPendientes - 1);
  actualizarRitmo(perfil, P);
  j.cerrada = true;
  perfil.jornadas += 1;
  perfil.ultimoDia = hoy;
  const resumen = {
    numero: j.numero,
    respuestas: j.respuestas,
    aLaPrimera: j.limpias,
    corregidas: j.corregidas,
    repasos: j.repasos,
    aprendido: j.medallas.map((m) => ({ ...m, nombre: mapa.porId[m.destreza].nombre })),
    hueso,
    huesoSuperado: j.huesoSuperado,
    apartadas: [...j.apartadas],
    atascadas,
    temasElegidos: [...new Set(j.temasElegidos ?? [])],
    // Las dos líneas del resguardo de salida.
    resguardo: {
      miHuesoDeHoy: hueso ? mapa.porId[hueso].nombreCorto : null,
      pideAyudaCon: atascadas.map((id) => mapa.porId[id].nombreCorto),
      heApartado: j.apartadas.map((id) => mapa.porId[id].nombreCorto),
      hoyNoHeHechoCuentas: j.respuestas === 0, // la línea «Hoy no he hecho cuentas» (documento 06)
    },
  };
  perfil.jornada = null;
  return resumen;
}

// ---------------------------------------------------------------------------
// 7. Quien va despacio: turnos y pedidos cortos
// ---------------------------------------------------------------------------

function actualizarRitmo(perfil, P) {
  const r = perfil.ritmo;
  if (r.segundos.length < P.medidasMinimasDeRitmo) return;
  const m = mediana(r.segundos);
  if (!r.corto && m >= P.segundosParaTurnoCorto) r.corto = true;
  else if (r.corto && m <= P.segundosParaVolverAlTurnoNormal) r.corto = false;
}

/** ¿Le tocan turnos cortos? Lo marca el maestro o lo detecta el motor por su propio ritmo. */
export function vaDespacio(perfil, mapa) {
  actualizarRitmo(perfil, mapa.parametros);
  return Boolean(perfil.ajustes.turnosCortos || perfil.ritmo.corto);
}

export function tamanoDeTurno(perfil, mapa) {
  const P = mapa.parametros;
  return vaDespacio(perfil, mapa) ? P.tamanoDeTurnoCorto : P.tamanoDeTurno;
}

/** Tres problemas, dos, o uno solo y dibujado. */
export function tamanoDePedido(perfil, mapa) {
  const P = mapa.parametros;
  if (perfil.ajustes.pedidoCorto) return { problemas: 1, dibujado: true };
  const m = mediana(perfil.ritmo.segundosDeProblema);
  if (m !== null && perfil.ritmo.segundosDeProblema.length >= 2) {
    if (m > P.segundosDeProblemaParaPedidoDeUno) return { problemas: 1, dibujado: true };
    if (m > P.segundosDeProblemaParaPedidoDeDos) return { problemas: 2, dibujado: false };
    return { problemas: P.tamanoDePedido, dibujado: false };
  }
  // Sin medidas de problemas todavía: quien va de turno corto empieza por el pedido de dos.
  return vaDespacio(perfil, mapa) ? { problemas: 2, dibujado: false } : { problemas: P.tamanoDePedido, dibujado: false };
}

// ---------------------------------------------------------------------------
// 8. El selector: componer un turno, una ronda y un pedido
// ---------------------------------------------------------------------------

function necesitaApoyo(p, perfil) {
  if (p.apoyoHasta > p.n) return true;
  if (perfil.ajustes.apoyosLargos) return p.medalla < PLATA && p.limpios < 6;
  return p.medalla < BRONCE;
}

/** Elige la variante: en el escalón alto, la que menos aciertos lleva; si no, van rotando. */
function elegirVariante(p, d, escalon, desplazamiento = 0) {
  if (d.variantes.length === 1) return d.variantes[0];
  if (escalon === escalonAlto(d)) {
    const orden = d.variantes
      .map((v, i) => ({ v, n: p?.variantes[v] ?? 0, i }))
      .sort((a, b) => a.n - b.n || a.i - b.i);
    return orden[desplazamiento % orden.length].v;
  }
  return d.variantes[((p?.n ?? 0) + desplazamiento) % d.variantes.length];
}

function escalonComodo(p, d) {
  return Math.max(1, Math.min(p?.esc ?? 1, escalonAlto(d)) - 1);
}

function cuenta(d, p, extra) {
  return {
    destreza: d.id,
    escalon: p?.esc ?? 1,
    variante: d.variantes[0],
    papel: 'aprendizaje',
    conApoyo: false,
    sinContar: (p?.medalla ?? 0) >= PLATA, // desde plata el dibujo no deja contar de uno en uno
    opciones: d.opciones,
    ...extra,
  };
}

/** Repasos vencidos, primero las confirmaciones de oro y después los que llevan más tiempo vencidos. */
export function repasosVencidos(perfil, mapa, hoy) {
  const lista = [];
  for (const d of mapa.lista) {
    const p = perfil.destrezas[d.id];
    if (!p || !p.prox || p.prox > hoy) continue;
    if (p.fase !== 'pendiente' && p.fase !== 'dominada') continue;
    if (estaApartada(p, hoy)) continue;
    lista.push({ d, p });
  }
  lista.sort((a, b) => (a.p.fase === 'pendiente' ? 0 : 1) - (b.p.fase === 'pendiente' ? 0 : 1) || a.p.prox - b.p.prox);
  return lista;
}

function huecoParaRepasos(perfil, P, tamano) {
  const j = perfil.jornada;
  if (j.deRepaso) return tamano; // tras el verano, las dos primeras jornadas son de repaso
  const tope = Math.floor((j.respuestas + tamano) * P.proporcionMaximaDeRepasos + 1e-9);
  return Math.max(0, Math.min(P.repasosPorActividad, tope - j.repasos));
}

/**
 * Compone una actividad del modo normal en un lugar. La usan el turno, la ronda y el pedido.
 * Respeta: como mucho las tres destrezas de la jornada como aprendizaje; repasos como
 * mucho un tercio de las respuestas de la jornada; el lugar solo pone el escenario.
 */
function componer(perfil, mapa, { lugar, tamano, modo, hoy, cartel = null }) {
  const P = mapa.parametros;
  const j = perfil.jornada;
  if (!j || j.cerrada) throw new Error('No hay jornada abierta: llama antes a abrirJornada.');
  const cuentas = [];
  const usadas = new Map(); // destreza → cuántas cuentas lleva en esta actividad
  const anotar = (c) => { cuentas.push(c); usadas.set(c.destreza, (usadas.get(c.destreza) ?? 0) + 1); };
  if (cartel && mapa.porId[cartel]) {
    // El juego anota si el niño eligió el tema (concepto, apartado 9); el maestro lo ve en el informe.
    perfil.temasElegidos ??= {};
    perfil.temasElegidos[cartel] = (perfil.temasElegidos[cartel] ?? 0) + 1;
    (j.temasElegidos ??= []).push(cartel);
  }

  // 8.1 Repasos vencidos que caben aquí. La confirmación del oro va la primera.
  let hueco = huecoParaRepasos(perfil, P, tamano);
  for (const { d, p } of repasosVencidos(perfil, mapa, hoy)) {
    if (hueco <= 0 || cuentas.length >= tamano) break;
    if (!encaja(d, lugar, true)) continue;
    const alto = escalonAlto(d);
    const veces = p.fase === 'pendiente' ? Math.min(P.cuentasDeConfirmacion - p.confirmadas, hueco, tamano - cuentas.length) : 1;
    for (let i = 0; i < veces; i++) {
      anotar(cuenta(d, p, {
        escalon: alto,
        variante: d.variantes[(p.n + i) % d.variantes.length],
        papel: p.fase === 'pendiente' ? 'confirmacion' : 'repaso',
        sinContar: true,
        clienteHabitual: modo === 'turno', // en las tiendas el repaso llega con un vecino con manía
      }));
      hueco -= 1;
    }
  }

  // 8.2 El tema de la semana, si el niño eligió un cartel del Aula que no es una de sus tres.
  if (cartel && mapa.porId[cartel] && !j.enAprendizaje.includes(cartel)) {
    const d = mapa.porId[cartel];
    const p = asegurar(perfil, d, mapa);
    const yaSabida = conocida(p) && p.fase !== 'situada';
    if (!yaSabida && p.fase !== 'pendiente') p.tema = true; // tendrá preferencia cuando haya hueco
    for (let i = 0; cuentas.length < tamano; i++) {
      anotar(cuenta(d, p, {
        escalon: yaSabida ? escalonComodo(p, d) : p.esc,
        variante: elegirVariante(p, d, p.esc, i),
        papel: yaSabida ? 'comodo' : 'tema',
        conApoyo: !yaSabida && necesitaApoyo(p, perfil),
      }));
    }
  }

  // 8.3 Situar: en las jornadas de calentamiento, primero cuentas del curso anterior.
  const seSitua = daPorSabidoLoAnterior(perfil, P);
  const porSituar = () => mapa.lista.filter((d) => {
    if (!seSitua && perfil.destrezas[d.id]?.fase !== 'situando') return false;
    if (!encaja(d, lugar) || !esAnterior(d, perfil)) return false;
    if (j.enAprendizaje.includes(d.id)) return false;
    const p = perfil.destrezas[d.id];
    if (estaApartada(p, hoy)) return false;
    if (!prerrequisitosCumplidos(d, perfil, mapa)) return false; // no se sitúa lo que se apoya en algo sin ver
    return !p || p.fase === 'situando';
  }).sort((a, b) => {
    // Primero las que son paso previo de alguna de las tres.
    const esPrevia = (d) => (j.enAprendizaje.some((id) => mapa.porId[id].prerrequisitos.includes(d.id)) ? 0 : 1);
    return esPrevia(a) - esPrevia(b) || a.orden - b.orden;
  });
  const cuentaDeSituar = (d) => {
    const p = asegurar(perfil, d, mapa);
    if (p.fase !== 'situando') {
      p.fase = 'situando';
      p.sit = { seguidos: 0, fallos: 0 };
      p.esc = escalonAlto(d);
      p.th = dificultad(d, p.esc) + logit(aciertoBuscado(perfil, P));
    }
    return cuenta(d, p, { escalon: p.esc, variante: elegirVariante(p, d, p.esc, usadas.get(d.id) ?? 0), papel: 'situar' });
  };
  if (j.deCalentamiento && !j.deRepaso) {
    const cupo = Math.min(P.situarPorActividad, Math.max(1, Math.floor(tamano / 2)));
    for (const d of porSituar().slice(0, 1)) {
      for (let i = 0; i < cupo && cuentas.length < tamano; i++) anotar(cuentaDeSituar(d));
    }
  }

  // 8.4 Aprendizaje: las de la jornada que encajan en este lugar, por turnos entre ellas.
  const soloElCartel = Boolean(cartel) && j.enAprendizaje.includes(cartel);
  const deAprender = j.enAprendizaje
    .map((id) => mapa.porId[id])
    .filter((d) => {
      const p = perfil.destrezas[d.id];
      if (soloElCartel) { if (d.id !== cartel) return false; } else if (!encaja(d, lugar)) return false;
      if (estaApartada(p, hoy) || estaAtascada(p, hoy)) return false;
      if (p.fase === 'dominada') return !p.brillo && p.fallosRepaso > 0;
      return p.fase === 'aprendiendo' || p.fase === 'situada';
    })
    // La que menos respuestas lleva hoy va delante.
    .sort((a, b) => (j.porDestreza[a.id]?.n ?? 0) - (j.porDestreza[b.id]?.n ?? 0));
  const hayRelleno = () => mapa.lista.some((d) => encaja(d, lugar) && !j.enAprendizaje.includes(d.id)
    && (conocida(perfil.destrezas[d.id]) || porSituar().includes(d)));
  if (deAprender.length) {
    // Con una sola destreza se deja un sitio para otra cosa, si hay con qué llenarlo.
    const topePorDestreza = deAprender.length === 1 && !soloElCartel && hayRelleno() ? Math.max(1, tamano - 1) : tamano;
    let i = 0;
    let vueltasSinPoner = 0;
    while (cuentas.length < tamano && vueltasSinPoner < deAprender.length) {
      const d = deAprender[i % deAprender.length];
      i += 1;
      const p = perfil.destrezas[d.id];
      const llevan = usadas.get(d.id) ?? 0;
      if (llevan >= topePorDestreza) { vueltasSinPoner += 1; continue; }
      vueltasSinPoner = 0;
      anotar(cuenta(d, p, {
        escalon: p.esc,
        variante: elegirVariante(p, d, p.esc, llevan),
        papel: 'aprendizaje',
        conApoyo: necesitaApoyo(p, perfil),
        esHueso: j.hueso === d.id && !j.huesoSuperado,
      }));
    }
  }

  // 8.5 Relleno: más cuentas de situar y, después, destrezas ya sabidas a nivel cómodo.
  if (cuentas.length < tamano) {
    for (const d of porSituar()) {
      // Como mucho tres cuentas seguidas de la misma: las que hacen falta para darla por sabida.
      const cupo = P.situarAciertosSeguidos - (usadas.get(d.id) ?? 0);
      for (let i = 0; i < cupo && cuentas.length < tamano; i++) anotar(cuentaDeSituar(d));
      if (cuentas.length >= tamano) break;
    }
  }
  if (cuentas.length < tamano) {
    // Vale lo sabido y también lo de antes que ya ha salido alguna vez, siempre a nivel cómodo.
    const deRelleno = (d) => {
      const p = perfil.destrezas[d.id];
      if (!p || estaApartada(p, hoy) || estaAtascada(p, hoy)) return false;
      return conocida(p) || (esAnterior(d, perfil) && p.n > 0 && p.fase === 'aprendiendo');
    };
    const sabidas = mapa.lista
      .filter((d) => encaja(d, lugar) && !j.enAprendizaje.includes(d.id) && deRelleno(d))
      // Primero el hueso de la jornada anterior y, después, la que lleva más tiempo sin salir.
      .sort((a, b) => (j.hueso === b.id) - (j.hueso === a.id)
        || perfil.destrezas[a.id].ultDia - perfil.destrezas[b.id].ultDia || a.orden - b.orden);
    for (let i = 0; cuentas.length < tamano && sabidas.length; i++) {
      const d = sabidas[i % sabidas.length];
      const p = perfil.destrezas[d.id];
      const escalon = escalonComodo(p, d);
      anotar(cuenta(d, p, {
        escalon,
        variante: elegirVariante(p, d, escalon, usadas.get(d.id) ?? 0),
        papel: 'comodo',
        esHueso: j.hueso === d.id && !j.huesoSuperado,
      }));
    }
  }
  // 8.6 Si aún falta (un lugar en el que el niño no tiene nada sabido ni nada que aprender),
  // se completa con las de aprendizaje que encajen aunque se repitan. Si no hay ni eso, la
  // actividad sale más corta: nunca se mete una cuarta destreza nueva.
  for (let i = 0; cuentas.length < tamano && deAprender.length; i++) {
    const d = deAprender[i % deAprender.length];
    const p = perfil.destrezas[d.id];
    anotar(cuenta(d, p, {
      escalon: p.esc,
      variante: elegirVariante(p, d, p.esc, usadas.get(d.id) ?? 0),
      papel: 'aprendizaje',
      conApoyo: necesitaApoyo(p, perfil),
    }));
  }

  // 8.7 Orden: la confirmación delante; después se alterna para que no salgan dos seguidas iguales.
  const delante = cuentas.filter((c) => c.papel === 'confirmacion');
  const resto = alternar(cuentas.filter((c) => c.papel !== 'confirmacion'));
  const ordenadas = [...delante, ...resto].map((c) => ({ ...c, modo, lugar }));
  return { modo, lugar, tamano, cuentas: ordenadas, completa: ordenadas.length === tamano };
}

/** Reordena para que no haya dos cuentas seguidas de la misma destreza, si se puede. */
function alternar(cuentas) {
  const grupos = new Map();
  for (const c of cuentas) {
    if (!grupos.has(c.destreza)) grupos.set(c.destreza, []);
    grupos.get(c.destreza).push(c);
  }
  const salida = [];
  let anterior = null;
  while (salida.length < cuentas.length) {
    const disponibles = [...grupos.entries()].filter(([, g]) => g.length);
    disponibles.sort((a, b) => b[1].length - a[1].length);
    const elegido = disponibles.find(([id]) => id !== anterior) ?? disponibles[0];
    salida.push(elegido[1].shift());
    anterior = elegido[0];
  }
  return salida;
}

/** Un turno en un lugar: cinco clientes, o tres para quien va despacio. opciones = { lugar, hoy, cartel } */
export function componerTurno(perfil, mapa, { lugar, hoy, cartel = null }) {
  const tamano = tamanoDeTurno(perfil, mapa);
  const turno = componer(perfil, mapa, { lugar, tamano, modo: 'turno', hoy, cartel });
  turno.corto = tamano < mapa.parametros.tamanoDeTurno;
  return turno;
}

/** Una ronda de obra: cinco cuentas rápidas de cálculo. Nunca lleva problemas escritos. */
export function componerRonda(perfil, mapa, { hoy }) {
  return componer(perfil, mapa, { lugar: 'obra', tamano: mapa.parametros.tamanoDeRonda, modo: 'ronda', hoy });
}

/** Un pedido del tablón: tres problemas distintos entre sí, dos, o uno solo y dibujado. */
export function componerPedido(perfil, mapa, { hoy }) {
  const { problemas, dibujado } = tamanoDePedido(perfil, mapa);
  const pedido = componer(perfil, mapa, { lugar: 'tablon', tamano: problemas, modo: 'pedido', hoy });
  // Problemas distintos entre sí: se reparten las variantes (juntar, quitar, comparar…).
  const vistas = new Map();
  for (const c of pedido.cuentas) {
    const d = mapa.porId[c.destreza];
    const p = perfil.destrezas[c.destreza];
    const lleva = vistas.get(c.destreza) ?? 0;
    if (c.papel !== 'confirmacion' && c.papel !== 'repaso') c.variante = elegirVariante(p, d, c.escalon, lleva);
    vistas.set(c.destreza, lleva + 1);
    // El lenguaje que engaña y el dato que sobra solo llegan a quien ya resuelve los directos.
    c.admiteTrampa = (p?.medalla ?? 0) >= PLATA;
  }
  pedido.corto = problemas < mapa.parametros.tamanoDePedido;
  pedido.dibujado = dibujado;
  return pedido;
}

/**
 * La revancha del final del turno: una cuenta gemela de la que falló o resolvió con ayuda,
 * con otros números. Va en el escalón en el que el niño está ahora, que puede ser más bajo.
 */
export function componerRevancha(perfil, mapa, cuentaFallada) {
  const d = mapa.porId[cuentaFallada.destreza];
  const p = perfil.destrezas[cuentaFallada.destreza];
  if (!d || !p) return null;
  const esDeAprender = cuentaFallada.papel === 'aprendizaje' || cuentaFallada.papel === 'tema';
  return {
    ...cuentaFallada,
    escalon: esDeAprender ? p.esc : cuentaFallada.escalon,
    papel: esDeAprender ? 'revancha' : 'comodo', // la revancha de un repaso no vuelve a contar como repaso
    conApoyo: esDeAprender && necesitaApoyo(p, perfil),
    esRevancha: true,
  };
}

/**
 * Cierra un turno, una ronda o un pedido. Con menos de la mitad de aciertos limpios no
 * cuenta para la estrella y el motor baja de escalón las destrezas en aprendizaje falladas.
 * respuestas = [{ destreza, escalon, papel, limpio }] (las que contaron).
 */
export function cerrarActividad(perfil, mapa, { respuestas }) {
  const P = mapa.parametros;
  const limpias = respuestas.filter((r) => r.limpio).length;
  const bienAtendida = respuestas.length > 0 && limpias * 2 >= respuestas.length;
  const bajadas = [];
  if (!bienAtendida) {
    for (const r of respuestas) {
      const d = mapa.porId[r.destreza];
      const p = perfil.destrezas[r.destreza];
      if (!d || !p || r.limpio || bajadas.includes(d.id)) continue;
      if (!['aprendizaje', 'tema', 'revancha'].includes(r.papel)) continue;
      if (p.fase === 'aprendiendo' && p.esc > 1 && p.esc === r.escalon) {
        p.esc -= 1;
        p.racha = 0;
        p.fallosSeg = 0;
        p.th = Math.min(p.th, dificultad(d, p.esc) + logit(aciertoBuscado(perfil, P)));
        bajadas.push(d.id);
      }
    }
  }
  return { bienAtendida, cuentaParaLaEstrella: bienAtendida, redonda: respuestas.length > 0 && limpias === respuestas.length, bajadas };
}

/** Una cuenta suelta de la gestión («Lo calculo yo»). Devuelve null si esa destreza no toca. */
export function componerCuentaDeGestion(perfil, mapa, { destreza, hoy }) {
  const j = perfil.jornada;
  const d = mapa.porId[destreza];
  if (!j || j.cerrada || !d) return null;
  const p = perfil.destrezas[destreza];
  if (estaApartada(p, hoy) || estaAtascada(p, hoy)) return null;
  if (j.enAprendizaje.includes(destreza) && p && ['aprendiendo', 'situada'].includes(p.fase)) {
    return { ...cuenta(d, p, { variante: elegirVariante(p, d, p.esc), conApoyo: necesitaApoyo(p, perfil) }), modo: 'gestion', lugar: 'mapa' };
  }
  if (conocida(p)) {
    const escalon = escalonComodo(p, d);
    return { ...cuenta(d, p, { escalon, variante: elegirVariante(p, d, escalon), papel: 'comodo' }), modo: 'gestion', lugar: 'mapa' };
  }
  return null; // no es una de sus tres ni la sabe: el botón no se ofrece
}

/**
 * «Lo siguiente»: los lugares ordenados por lo que al motor le falta. Primero donde hay
 * una confirmación de oro esperando; después, donde encajan las destrezas en aprendizaje
 * que menos respuestas llevan hoy.
 */
export function proponerLugares(perfil, mapa, { hoy }) {
  const j = perfil.jornada;
  if (!j) return [];
  const vencidos = repasosVencidos(perfil, mapa, hoy);
  const puntos = [];
  for (const lugar of mapa.lugares) {
    if (lugar === 'mapa') continue;
    let valor = 0;
    const motivos = [];
    for (const id of j.enAprendizaje) {
      const d = mapa.porId[id];
      const p = perfil.destrezas[id];
      if (!encaja(d, lugar) || !['aprendiendo', 'situada'].includes(p.fase)) continue;
      valor += 10 / (1 + (j.porDestreza[id]?.n ?? 0));
      motivos.push(id);
    }
    for (const { d, p } of vencidos) {
      if (encaja(d, lugar, true)) valor += p.fase === 'pendiente' ? 6 : 2;
    }
    puntos.push({ lugar, valor, destrezas: motivos });
  }
  return puntos.sort((a, b) => b.valor - a.valor);
}

// ---------------------------------------------------------------------------
// 9. «Esto aún no lo hemos dado»
// ---------------------------------------------------------------------------

/** El botón solo existe en las destrezas que el niño aún no tiene en plata, tres veces por jornada. */
export function puedeApartar(perfil, mapa, id) {
  const j = perfil.jornada;
  const p = perfil.destrezas[id];
  if (!j || j.cerrada || !mapa.porId[id]) return false;
  if (j.usosDeApartar >= mapa.parametros.usosDeApartarPorJornada) return false;
  if (p && (p.medalla >= PLATA || ['sabida', 'practicada', 'situada', 'pendiente', 'dominada'].includes(p.fase))) return false;
  return true;
}

/**
 * Aparta una destreza (el niño ya ha visto el ejemplo resuelto y aun así ha pulsado).
 * La saca de sus lugares durante dos semanas o hasta que el maestro la abra, lo apunta
 * para el resguardo y devuelve la cuenta que la sustituye: un repaso que tenía
 * pendiente, nunca una más fácil.
 */
export function apartarDestreza(perfil, mapa, id, { hoy, lugar = null, modo = 'turno' }) {
  if (!puedeApartar(perfil, mapa, id)) return { apartada: false, sustituta: null };
  const P = mapa.parametros;
  const j = perfil.jornada;
  const d = mapa.porId[id];
  const p = asegurar(perfil, d, mapa);
  p.apartadaHasta = hoy + P.diasApartada;
  if (p.fase === 'situando') { p.fase = 'aprendiendo'; p.sit = null; p.laguna = true; }
  j.usosDeApartar += 1;
  j.apartadas.push(id);

  const noEs = (otra) => otra.id !== id;
  let sustituta = null;
  // 1.º un repaso vencido; 2.º el repaso programado más próximo, adelantado, que no mueve el
  // calendario; 3.º otra de las destrezas en aprendizaje; 4.º una ya sabida, en su escalón de
  // trabajo y no en el cómodo.
  const hueco = j.deRepaso || j.repasos + 1 <= Math.floor((j.respuestas + 1) * P.proporcionMaximaDeRepasos + 1e-9);
  const vencido = repasosVencidos(perfil, mapa, hoy).find(({ d: o }) => noEs(o));
  if (vencido) {
    // Si ya no cabe en el tercio de repasos, sale igual, pero como repaso adelantado: es la
    // misma cuenta, no mueve el calendario y el repaso de verdad se le hará más adelante.
    const papel = !hueco ? 'repaso-adelantado' : vencido.p.fase === 'pendiente' ? 'confirmacion' : 'repaso';
    sustituta = cuenta(vencido.d, vencido.p, { escalon: escalonAlto(vencido.d), papel, sinContar: true });
  }
  if (!sustituta) {
    const proximo = mapa.lista
      .filter((o) => noEs(o) && perfil.destrezas[o.id]?.fase === 'dominada' && perfil.destrezas[o.id].prox > hoy)
      .sort((a, b) => perfil.destrezas[a.id].prox - perfil.destrezas[b.id].prox)[0];
    if (proximo) {
      sustituta = cuenta(proximo, perfil.destrezas[proximo.id], {
        escalon: escalonAlto(proximo), papel: 'repaso-adelantado', sinContar: true,
      });
    }
  }
  if (!sustituta) {
    const otra = j.enAprendizaje.map((x) => mapa.porId[x])
      .find((o) => noEs(o) && ['aprendiendo', 'situada'].includes(perfil.destrezas[o.id]?.fase)
        && !estaApartada(perfil.destrezas[o.id], hoy));
    if (otra) {
      const po = perfil.destrezas[otra.id];
      sustituta = cuenta(otra, po, { variante: elegirVariante(po, otra, po.esc), conApoyo: necesitaApoyo(po, perfil) });
    }
  }
  if (!sustituta) {
    const sabida = mapa.lista.find((o) => noEs(o) && conocida(perfil.destrezas[o.id]));
    if (sabida) {
      const ps = perfil.destrezas[sabida.id];
      sustituta = cuenta(sabida, ps, { escalon: ps.esc, papel: 'comodo' });
    }
  }
  if (sustituta) sustituta = { ...sustituta, modo, lugar };
  return { apartada: true, sustituta, hasta: p.apartadaHasta };
}

/** El maestro abre una destreza: vuelve a los lugares aunque estuviera apartada o atascada. */
export function abrirDestreza(perfil, mapa, id) {
  if (!mapa.porId[id]) return false;
  if (!perfil.ajustes.abiertas.includes(id)) perfil.ajustes.abiertas.push(id);
  const p = perfil.destrezas[id];
  if (p) { p.apartadaHasta = 0; p.atascadaHasta = 0; p.jornadasFlojas = 0; }
  return true;
}

// ---------------------------------------------------------------------------
// 10. Ponerse al día tras un parón largo (el verano)
// ---------------------------------------------------------------------------

/**
 * Tras el verano: las medallas de oro y de diamante quedan «por sacarle brillo» hasta que
 * superen un repaso, todos sus repasos pasan a estar vencidos y las dos primeras jornadas
 * son de repaso (en ellas no rige el tope de un tercio). Lo que estaba a medias conserva
 * su medalla, pero tiene que volver a demostrarse: se vacían sus ventanas.
 */
export function ponerseAlDia(perfil, mapa, { hoy }) {
  const P = mapa.parametros;
  const sinBrillo = [];
  for (const d of mapa.lista) {
    const p = perfil.destrezas[d.id];
    if (!p) continue;
    if (p.fase === 'dominada') {
      if (p.brillo) sinBrillo.push(d.id);
      p.brillo = false;
      p.prox = hoy;
      p.fallosRepaso = 0;
      p.caja = Math.max(1, p.caja - 1);
    } else if (p.fase === 'pendiente') {
      p.fase = 'aprendiendo';
      p.prox = 0;
      p.confirmadas = 0;
      p.ult10 = [];
      p.diasAlto = [];
    } else if (p.fase === 'aprendiendo') {
      p.ult10 = [];
      p.ult8 = [];
      p.diasAlto = [];
      p.racha = 0;
      if (p.esc > 1) { p.esc -= 1; p.th = Math.min(p.th, dificultad(d, p.esc) + logit(P.aciertoBuscado)); }
    }
    p.apartadaHasta = 0;
    p.atascadaHasta = 0;
    p.jornadasFlojas = 0;
  }
  perfil.jornadasDeRepasoPendientes = sinBrillo.length ? P.jornadasDeRepasoTrasElParon : 0;
  perfil.hueso = null;
  return { porSacarBrillo: sinBrillo, jornadasDeRepaso: perfil.jornadasDeRepasoPendientes };
}

// ---------------------------------------------------------------------------
// 11. El modo Entrenamiento: los talleres de tarde
// ---------------------------------------------------------------------------

/**
 * Qué talleres están abiertos: las destrezas cuyos pasos previos el niño ya tiene. Las
 * demás se ven como «todavía no», salvo que el maestro las abra.
 */
export function talleresAbiertos(perfil, mapa, { recomendadoALaClase = null } = {}) {
  return mapa.lista.map((d) => {
    // Un taller recomendado (a la clase en el montaje, o a este niño en su ficha) se abre
    // aunque falten pasos previos: lo ha abierto el maestro. Es un cartel en la puerta y nada
    // más: no lleva fecha ni marca de «pendiente» o «hecho».
    const recomendado = d.id === recomendadoALaClase ? 'a-la-clase'
      : d.id === perfil.ajustes.tallerRecomendado ? 'a-ti' : null;
    const abiertaPorMaestro = perfil.ajustes.abiertas.includes(d.id) || Boolean(recomendado);
    const abierta = abiertaPorMaestro || prerrequisitosCumplidos(d, perfil, mapa);
    return {
      id: d.id,
      nombre: d.nombre,
      abierta,
      motivo: abierta ? null : 'todavia-no',
      faltan: abierta ? [] : d.prerrequisitos.filter((id) => !conocida(perfil.destrezas[id])),
      nueva: !perfil.destrezas[d.id] || perfil.destrezas[d.id].n === 0,
      recomendado,
    };
  });
}

/** «Mis huesos»: las tres que peor lleva de entre las que ha trabajado. */
export function misHuesos(perfil, mapa, cuantas = 3) {
  const lista = [];
  for (const d of mapa.lista) {
    const p = perfil.destrezas[d.id];
    if (!p || p.n < 3) continue;
    if (p.fase === 'dominada' && p.brillo) continue;
    if (['sabida', 'situada', 'pendiente'].includes(p.fase)) continue;
    const reciente = p.ult8.length ? suma(p.ult8) / p.ult8.length : p.limpios / p.n;
    lista.push({ d, p, reciente });
  }
  lista.sort((a, b) => a.reciente - b.reciente || a.p.esc - b.p.esc || a.d.orden - b.d.orden);
  return lista.slice(0, cuantas).map((x) => x.d.id);
}

/**
 * Compone una tanda de taller: diez cuentas con la pantalla limpia y sin reloj. Dos de
 * calentamiento, seis a su nivel y dos finales de otra cosa.
 *
 * eleccion = { tipo: 'destreza', id } | { tipo: 'lugar', lugar } | { tipo: 'huesos' }
 *          | { tipo: 'repaso-mezclado' } | { tipo: 'recomendado', id }
 *
 * Funciona con jornada abierta o sin ella (también cuando el barrio duerme). No da
 * ladrillos ni chispas; puede dar bronce y plata. Nunca da oro: el oro se confirma otro
 * día, fuera del taller.
 */
export function componerTanda(perfil, mapa, { eleccion }) {
  const P = mapa.parametros;
  const abiertos = new Map(talleresAbiertos(perfil, mapa).map((t) => [t.id, t]));
  const total = P.tanda.calentamiento + P.tanda.aSuNivel + P.tanda.otraCosa;
  const cuentas = [];
  const deTaller = (c) => ({ ...c, modo: 'taller', lugar: 'talleres' });

  if (eleccion.tipo === 'repaso-mezclado') {
    const sabidas = mapa.lista.filter((d) => {
      const p = perfil.destrezas[d.id];
      return p && (p.medalla >= PLATA || ['sabida', 'situada', 'dominada', 'pendiente'].includes(p.fase));
    }).sort((a, b) => perfil.destrezas[a.id].ultDia - perfil.destrezas[b.id].ultDia || a.orden - b.orden);
    if (!sabidas.length) return { modo: 'taller', eleccion, cuentas: [], vacia: true, motivo: 'aun-no-hay-nada-dominado' };
    for (let i = 0; i < total; i++) {
      const d = sabidas[i % sabidas.length];
      const p = perfil.destrezas[d.id];
      cuentas.push(deTaller(cuenta(d, p, { escalon: p.esc, variante: elegirVariante(p, d, p.esc, Math.floor(i / sabidas.length)), papel: 'mezcla' })));
    }
    return { modo: 'taller', eleccion, cuentas: alternar(cuentas), empiezaConEjemplo: false };
  }

  let objetivo = [];
  if (eleccion.tipo === 'destreza' || eleccion.tipo === 'recomendado') {
    const t = abiertos.get(eleccion.id);
    if (!t) throw new Error(`Destreza desconocida: ${eleccion.id}`);
    // Lo que recomienda el maestro está abierto aunque falten pasos previos: lo ha abierto él.
    if (!t.abierta && eleccion.tipo !== 'recomendado') {
      return { modo: 'taller', eleccion, cuentas: [], vacia: true, motivo: 'todavia-no', faltan: t.faltan };
    }
    objetivo = [mapa.porId[eleccion.id]];
  } else if (eleccion.tipo === 'lugar') {
    objetivo = mapa.lista
      .filter((d) => d.lugares.includes(eleccion.lugar) && abiertos.get(d.id).abierta)
      .filter((d) => { const p = perfil.destrezas[d.id]; return !(p && p.fase === 'dominada' && p.brillo); })
      .sort((a, b) => (perfil.enAprendizaje.includes(b.id) - perfil.enAprendizaje.includes(a.id))
        || (perfil.destrezas[b.id]?.n ?? 0) - (perfil.destrezas[a.id]?.n ?? 0) || a.orden - b.orden)
      .slice(0, P.maximoEnAprendizaje);
    if (!objetivo.length) objetivo = mapa.lista.filter((d) => d.lugares.includes(eleccion.lugar) && abiertos.get(d.id).abierta).slice(0, 1);
  } else if (eleccion.tipo === 'huesos') {
    objetivo = misHuesos(perfil, mapa).map((id) => mapa.porId[id]);
  } else {
    throw new Error(`Elección de taller desconocida: ${eleccion.tipo}`);
  }
  if (!objetivo.length) return { modo: 'taller', eleccion, cuentas: [], vacia: true, motivo: 'nada-que-entrenar' };

  const principal = objetivo[0];
  const pPrincipal = asegurar(perfil, principal, mapa);
  if (pPrincipal.fase === 'situando') { pPrincipal.fase = 'aprendiendo'; pPrincipal.sit = null; }
  const empiezaConEjemplo = objetivo.length === 1 && pPrincipal.n === 0; // si es nueva, un ejemplo resuelto

  // Dos de calentamiento: la misma destreza un escalón por debajo o, si está en el primero, con apoyos.
  for (let i = 0; i < P.tanda.calentamiento; i++) {
    const d = objetivo[i % objetivo.length];
    const p = asegurar(perfil, d, mapa);
    const escalon = Math.max(1, p.esc - 1);
    cuentas.push(deTaller(cuenta(d, p, {
      escalon, variante: elegirVariante(p, d, escalon, i), papel: 'calentamiento', conApoyo: escalon === p.esc && p.medalla < PLATA,
    })));
  }
  // Seis a su nivel.
  for (let i = 0; i < P.tanda.aSuNivel; i++) {
    const d = objetivo[i % objetivo.length];
    const p = asegurar(perfil, d, mapa);
    cuentas.push(deTaller(cuenta(d, p, {
      escalon: p.esc, variante: elegirVariante(p, d, p.esc, Math.floor(i / objetivo.length)), papel: 'taller', conApoyo: necesitaApoyo(p, perfil),
    })));
  }
  // Dos finales de otra cosa, para no acostumbrarse al bloque: algo que ya sabe, mejor si es vecino.
  const ids = new Set(objetivo.map((d) => d.id));
  const otras = mapa.lista
    .filter((d) => !ids.has(d.id) && conocida(perfil.destrezas[d.id]))
    .sort((a, b) => {
      const vecina = (d) => (objetivo.some((o) => o.prerrequisitos.includes(d.id) || d.lugares.some((l) => o.lugares.includes(l))) ? 0 : 1);
      return vecina(a) - vecina(b) || perfil.destrezas[a.id].ultDia - perfil.destrezas[b.id].ultDia || a.orden - b.orden;
    });
  for (let i = 0; i < P.tanda.otraCosa; i++) {
    if (otras.length) {
      const d = otras[i % otras.length];
      const p = perfil.destrezas[d.id];
      const escalon = escalonComodo(p, d);
      cuentas.push(deTaller(cuenta(d, p, { escalon, variante: elegirVariante(p, d, escalon, i), papel: 'otra-cosa' })));
    } else {
      // Aún no sabe nada más: dos cuentas más de lo mismo, para que la tanda siga siendo de diez.
      const d = objetivo[i % objetivo.length];
      const p = perfil.destrezas[d.id];
      cuentas.push(deTaller(cuenta(d, p, { escalon: p.esc, variante: elegirVariante(p, d, p.esc, i + 3), papel: 'taller', conApoyo: necesitaApoyo(p, perfil) })));
    }
  }
  return { modo: 'taller', eleccion, cuentas, empiezaConEjemplo, objetivo: objetivo.map((d) => d.id) };
}

/**
 * Cierra una tanda de taller. Enciende una ventana del edificio de los talleres y lleva
 * la marca personal, privada y sin reloj («tu mejor tanda: 9 de 10»).
 */
export function cerrarTanda(perfil, mapa, { eleccion, aciertos }) {
  const clave = eleccion.tipo === 'destreza' || eleccion.tipo === 'recomendado' ? eleccion.id : null;
  perfil.tandas = (perfil.tandas ?? 0) + 1;
  let mejor = aciertos;
  let esMarca = false;
  if (clave && perfil.destrezas[clave]) {
    const p = perfil.destrezas[clave];
    esMarca = aciertos > p.mejorTanda && p.mejorTanda > 0;
    p.mejorTanda = Math.max(p.mejorTanda, aciertos);
    mejor = p.mejorTanda;
  }
  return { ventanasEncendidas: perfil.tandas, mejorTanda: mejor, esMarca, ladrillos: 0, chispas: 0 };
}

// ---------------------------------------------------------------------------
// 11 bis. El reto con tiempo (Pablo, pregunta 16: sí, voluntario, privado y solo sobre lo
// que ya se sabe). Es una puerta más de los talleres, la única con reloj.
// ---------------------------------------------------------------------------
//
// Reglas (ciencia del aprendizaje, apartado 5): solo hechos que ya salen con exactitud (tablas
// y cálculo mental con oro, o con 9 de las últimas 10 en el escalón alto); nunca en «modo
// tranquilo»; solo se compara con la marca propia; no da ladrillos, chispas ni estrellas; y lo
// que se responde con prisa no se apunta en el perfil (registrarRespuesta lo ignora).

function entraEnElReto(d, p, P) {
  if (!d.fluidez || !p || !llevaMedalla(d)) return false;
  if (p.medalla >= ORO) return p.brillo;
  return p.medalla >= PLATA && p.ult10.length >= P.oroVentana && suma(p.ult10) >= P.retoAciertosRecientes;
}

/** Las destrezas que pueden entrar en el reto. Vacía en modo tranquilo o si aún no sabe ninguna. */
export function destrezasDelReto(perfil, mapa) {
  if (perfil.ajustes.modoTranquilo) return [];
  return mapa.lista.filter((d) => entraEnElReto(d, perfil.destrezas[d.id], mapa.parametros)).map((d) => d.id);
}

/**
 * Compone un reto: una lista de cuentas mezcladas de lo que ya sabe, en su escalón alto y sin
 * apoyos. La pantalla las va sacando hasta que se acaba el minuto.
 */
export function componerReto(perfil, mapa) {
  const P = mapa.parametros;
  const ids = destrezasDelReto(perfil, mapa);
  if (!ids.length) {
    return { modo: 'reto', cuentas: [], vacio: true, motivo: perfil.ajustes.modoTranquilo ? 'modo-tranquilo' : 'aun-no-hay-nada-sabido' };
  }
  const cuentas = [];
  for (let i = 0; i < P.retoCuentas; i++) {
    const d = mapa.porId[ids[i % ids.length]];
    const p = perfil.destrezas[d.id];
    const alto = escalonAlto(d);
    cuentas.push({
      ...cuenta(d, p, { escalon: alto, variante: d.variantes[Math.floor(i / ids.length) % d.variantes.length], papel: 'reto', sinContar: true }),
      modo: 'reto', lugar: 'talleres',
    });
  }
  return { modo: 'reto', segundos: P.retoSegundos, cuentas: alternar(cuentas), destrezas: ids, mejor: perfil.reto?.mejor ?? 0 };
}

/** Cierra el reto: solo guarda la marca propia («tu mejor reto: 14»), privada. */
export function cerrarReto(perfil, { correctas }) {
  perfil.reto ??= { mejor: 0, veces: 0 };
  const esMarca = correctas > perfil.reto.mejor && perfil.reto.veces > 0;
  perfil.reto.mejor = Math.max(perfil.reto.mejor, correctas);
  perfil.reto.veces += 1;
  return { mejor: perfil.reto.mejor, esMarca, ladrillos: 0, chispas: 0, estrellas: 0 };
}

// ---------------------------------------------------------------------------
// 12. Lo que se ve: «Mi libreta» y el informe del maestro
// ---------------------------------------------------------------------------

/** Lo que ve el niño: solo lo que tiene medalla, sin porcentajes ni casillas vacías. */
export function libreta(perfil, mapa) {
  const salida = [];
  for (const d of mapa.lista) {
    const p = perfil.destrezas[d.id];
    if (!p || !llevaMedalla(d) || p.medalla < BRONCE) continue;
    salida.push({
      id: d.id,
      nombre: d.nombre,
      lugar: d.lugares[0],
      medalla: MEDALLAS[p.medalla],
      porSacarleBrillo: p.medalla >= ORO && !p.brillo,
      vecinoDeVisita: p.plataEnTaller && p.medalla < ORO,
    });
  }
  return salida;
}

/**
 * El estado real de cada destreza, para el informe del maestro. A diferencia de la
 * libreta, aquí una medalla «por sacarle brillo» se dice, y lo poco preguntado sale como
 * «datos insuficientes» para que no parezca no sabido.
 */
export function informe(perfil, mapa, { hoy }) {
  const P = mapa.parametros;
  return mapa.lista.map((d) => {
    const p = perfil.destrezas[d.id];
    const abierta = abiertaPorElPlan(d, perfil);
    let estado;
    if (estaApartada(p, hoy)) estado = 'apartada';
    else if (estaAtascada(p, hoy)) estado = 'atascada';
    else if (!p || p.n === 0) estado = abierta && d.tipo !== 'primer-ciclo' ? 'datos-insuficientes' : 'sin-empezar';
    else if (p.fase === 'dominada') estado = !p.brillo ? 'por-sacarle-brillo' : p.medalla >= DIAMANTE ? 'dominada-semanas-despues' : 'dominada';
    else if (p.fase === 'pendiente') estado = 'pendiente-de-confirmar';
    else if (p.n < P.respuestasParaOpinar) estado = p.fase === 'situada' || p.fase === 'sabida' ? 'parece-sabida-de-antes' : 'datos-insuficientes';
    else if (p.fase === 'situada' || p.fase === 'sabida') estado = 'le-sale';
    else if (p.medalla >= PLATA) estado = 'le-sale-sin-apoyos';
    else if (p.fase === 'practicada') estado = 'practicada-sin-soltura';
    else estado = 'aprendiendo';
    return {
      id: d.id,
      nombre: d.nombre,
      tipo: d.tipo,
      ciclo: d.ciclo,
      estado,
      medalla: llevaMedalla(d) ? MEDALLAS[p?.medalla ?? 0] : null,
      respuestas: p?.n ?? 0,
      escalon: p?.esc ?? null,
      errores: p ? Object.entries(p.errores).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([codigo]) => codigo) : [],
    };
  });
}

// ---------------------------------------------------------------------------
// 13. Mapa de ejemplo: las 24 destrezas de la primera calle (apartado 12.2 del concepto)
// ---------------------------------------------------------------------------
//
// Sirve para las pruebas y para la simulación. El mapa de verdad es datos/mapa-destrezas.json;
// «adaptarMapaDelJuego» lo convierte al formato de arriba. Los lugares, los prerrequisitos y
// las variantes de este ejemplo son una simplificación razonable, no una decisión.

const T1 = { curso: 3, trimestre: 1 };
const T2 = { curso: 3, trimestre: 2 };

export const DESTREZAS_DE_EJEMPLO = Object.freeze([
  // Cuatro de 1.er ciclo, para quien las necesita.
  { id: 'sumas-y-restas-sin-llevadas', nombre: 'Sumar y restar sin llevadas', tipo: 'primer-ciclo', ciclo: 1, lugares: ['obra', 'aula'], prerrequisitos: [], variantes: ['suma', 'resta'] },
  { id: 'dobles-y-mitades', nombre: 'Dobles y mitades', tipo: 'primer-ciclo', ciclo: 1, lugares: ['panaderia', 'obra'], prerrequisitos: [], variantes: ['doble', 'mitad'], fluidez: true },
  { id: 'euros-enteros', nombre: 'Pagar y dar la vuelta con euros enteros', tipo: 'primer-ciclo', ciclo: 1, lugares: ['panaderia', 'papeleria'], prerrequisitos: ['sumas-y-restas-sin-llevadas'], variantes: ['pagar', 'vuelta'] },
  { id: 'reloj-en-punto-y-media', nombre: 'El reloj: en punto y media', tipo: 'primer-ciclo', ciclo: 1, lugares: ['conserjeria'], prerrequisitos: [], variantes: ['en-punto', 'y-media'] },
  // Diez principales (con medalla) y diez de práctica, en el orden en que el motor las coge.
  { id: 'sumar-y-restar-de-cabeza-hasta-100', nombre: 'Sumar y restar de cabeza hasta 100', tipo: 'principal', ciclo: 2, plan: T1, lugares: ['obra', 'aula'], prerrequisitos: ['sumas-y-restas-sin-llevadas'], variantes: ['suma', 'resta'], fluidez: true },
  { id: 'leer-y-descomponer-hasta-9999', nombre: 'Leer y descomponer números hasta 9 999', tipo: 'principal', ciclo: 2, plan: T1, lugares: ['papeleria'], prerrequisitos: [], variantes: ['sin-cero', 'con-cero', 'componer'] },
  { id: 'que-operacion-es', nombre: '¿Qué operación es?', tipo: 'principal', ciclo: 2, plan: T1, lugares: ['tablon'], prerrequisitos: [], variantes: ['juntar', 'quitar', 'comparar', 'repartir'], opciones: 4 },
  { id: 'filas-por-columnas', nombre: 'Filas por columnas: las bandejas y los bancales', tipo: 'principal', ciclo: 2, plan: T1, lugares: ['panaderia', 'huerto', 'mapa'], prerrequisitos: ['sumas-y-restas-sin-llevadas'], variantes: ['cuantos-hay', 'cuantas-filas'] },
  { id: 'completar-a-100-y-a-1000', nombre: 'Lo que falta hasta 100 y hasta 1 000', tipo: 'practica', ciclo: 2, plan: T1, lugares: ['obra', 'aula', 'mapa'], prerrequisitos: ['sumar-y-restar-de-cabeza-hasta-100'], variantes: ['hasta-100', 'hasta-1000'] },
  { id: 'juntar-una-cantidad-con-monedas', nombre: 'Juntar una cantidad con monedas', tipo: 'practica', ciclo: 2, plan: T1, lugares: ['panaderia', 'papeleria'], prerrequisitos: ['euros-enteros'] },
  { id: 'tablas-del-2-5-y-10', nombre: 'Las tablas del 2, del 5 y del 10', tipo: 'principal', ciclo: 2, plan: T1, lugares: ['panaderia', 'aula', 'obra'], prerrequisitos: ['filas-por-columnas', 'dobles-y-mitades'], variantes: ['directa', 'inversa'], fluidez: true },
  { id: 'problema-de-un-paso', nombre: 'Problema de un paso', tipo: 'principal', ciclo: 2, plan: T1, lugares: ['tablon'], prerrequisitos: ['que-operacion-es', 'sumar-y-restar-de-cabeza-hasta-100'], variantes: ['juntar', 'quitar', 'comparar'] },
  { id: 'dar-la-vuelta', nombre: 'Dar la vuelta', tipo: 'principal', ciclo: 2, plan: T1, lugares: ['panaderia', 'papeleria'], prerrequisitos: ['juntar-una-cantidad-con-monedas', 'completar-a-100-y-a-1000'], variantes: ['sin-pasar-de-un-euro', 'pasando-de-un-euro'] },
  { id: 'comparar-y-ordenar-hasta-9999', nombre: 'Comparar y ordenar números', tipo: 'practica', ciclo: 2, plan: T1, lugares: ['papeleria', 'mapa'], prerrequisitos: ['leer-y-descomponer-hasta-9999'] },
  { id: 'suma-con-llevadas-hasta-999', nombre: 'Suma con llevadas hasta 999', tipo: 'practica', ciclo: 2, plan: T1, lugares: ['aula', 'obra'], prerrequisitos: ['sumar-y-restar-de-cabeza-hasta-100'] },
  { id: 'resta-con-llevadas-hasta-999', nombre: 'Resta con llevadas hasta 999', tipo: 'principal', ciclo: 2, plan: T1, lugares: ['aula', 'obra'], prerrequisitos: ['suma-con-llevadas-hasta-999'], variantes: ['una-llevada', 'con-cero'] },
  { id: 'leer-el-reloj-y-duraciones', nombre: 'Leer el reloj y duraciones sencillas', tipo: 'practica', ciclo: 2, plan: T1, lugares: ['conserjeria', 'mapa'], prerrequisitos: ['reloj-en-punto-y-media'] },
  { id: 'me-llega', nombre: '¿Me llega?', tipo: 'practica', ciclo: 2, plan: T1, lugares: ['mapa', 'papeleria'], prerrequisitos: ['sumar-y-restar-de-cabeza-hasta-100'] },
  { id: 'tablas-del-3-4-y-6', nombre: 'Las tablas del 3, del 4 y del 6', tipo: 'principal', ciclo: 2, plan: T2, lugares: ['panaderia', 'papeleria', 'aula', 'obra'], prerrequisitos: ['tablas-del-2-5-y-10'], variantes: ['directa', 'inversa'], fluidez: true },
  { id: 'repartir-en-cajas-con-resto', nombre: 'Repartir en cajas y bolsas, con lo que sobra', tipo: 'principal', ciclo: 2, plan: T2, lugares: ['panaderia', 'papeleria', 'mapa'], prerrequisitos: ['tablas-del-2-5-y-10', 'filas-por-columnas'], variantes: ['sin-resto', 'con-resto'] },
  { id: 'igualdad-con-hueco', nombre: 'Igualdad con hueco', tipo: 'practica', ciclo: 2, plan: T2, lugares: ['aula', 'obra'], prerrequisitos: ['sumar-y-restar-de-cabeza-hasta-100'] },
  { id: 'perimetro-en-cuadricula', nombre: 'Vallar el huerto: el borde en la cuadrícula', tipo: 'practica', ciclo: 2, plan: T2, lugares: ['huerto', 'mapa'], prerrequisitos: ['sumar-y-restar-de-cabeza-hasta-100'] },
  { id: 'leer-un-grafico-de-barras', nombre: 'Leer un gráfico de barras', tipo: 'practica', ciclo: 2, plan: T2, lugares: ['panaderia', 'mapa'], prerrequisitos: ['sumar-y-restar-de-cabeza-hasta-100'] },
  { id: 'cuela-cuentas', nombre: '¿Cuela? Revisar una cuenta', tipo: 'practica', ciclo: 2, plan: T2, lugares: ['mapa', 'aula'], prerrequisitos: ['sumar-y-restar-de-cabeza-hasta-100'] },
].map((d) => Object.freeze({ escalones: 3, ...d })));

/**
 * Convierte datos/mapa-destrezas.json al formato mínimo del motor. Lo que ese archivo no
 * trae todavía (variantes, respuesta ágil, número de opciones) se deduce de forma prudente.
 * opciones.soloPrimeraCalle deja solo las 24 de la primera calle y sus pasos previos.
 */
export function adaptarMapaDelJuego(json, { soloPrimeraCalle = false } = {}) {
  let lista = json.destrezas.filter((x) => ['principal', 'practica', 'primer-ciclo'].includes(x.tipo));
  if (soloPrimeraCalle) lista = lista.filter((x) => x.primera_calle);
  const dentro = new Set(lista.map((x) => x.id));
  return lista.map((x) => ({
    id: x.id,
    nombre: x.nombre,
    tipo: x.tipo,
    ciclo: x.ciclo,
    plan: x.plan ? { curso: x.plan.curso, trimestre: x.plan.trimestre } : null,
    lugares: x.lugares,
    prerrequisitos: (x.prerrequisitos ?? []).filter((id) => dentro.has(id)),
    escalones: (x.escalones ?? [1, 2, 3]).map((e, i) => ({ n: i + 1, d: typeof e?.d === 'number' ? e.d : undefined })),
    variantes: x.variantes ?? undefined,
    fluidez: x.fluidez ?? (/^tablas-|de-cabeza|dobles-y-mitades/.test(x.id)),
    opciones: x.opciones ?? (x.respuesta === 'elegir-opcion' ? 3 : 0),
  }));
}
