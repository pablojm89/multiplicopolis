// actividades/generadores/multiplicacion/filas-por-columnas.js
// Generador de «Filas por columnas: el de las bandejas y los bancales» (sección 03, ficha 3.12).
// Una destreza, un archivo. No toca la pantalla, ni el reloj, ni el azar del navegador.
//
// QUÉ FABRICA EN CADA ESCALÓN
//   1  De 2 a 4 filas con 2 a 5 en cada una. El niño llena las filas con clics y teclea el total:
//      dos casillas, «filas» (sale del dibujo) y «total» (se teclea).
//   2  De 3 a 5 filas con 3 a 6 en cada una. El dibujo ya está lleno y «texto.suma» trae la suma
//      escrita («6 + 6 + 6 + 6»). Se completa «☐ × 6 = ☐» tecleando en dos casillas.
//   3  De 3 a 9 filas con 3 a 9 en cada una. Se ve una fila y las demás van tapadas. Tres variantes:
//      «tal-cual» (menos filas que cosas por fila: 5 filas de 7), «girada» (la bandeja girada: 7
//      filas de 5) y «al-reves» («35 molletes en filas de 7: ¿cuántas filas hay?», sin dibujo).
//   Nunca hay tantas filas como cosas en cada fila: así se sabe siempre cuál es cuál.
//
// «sinContar» (lo pide el motor desde la plata). En el escalón 1 no se llenan filas: sale el
//   dibujo tapado, con una fila a la vista y su cartel, y se teclea el total (sección 03,
//   apartado 4.5). En el escalón 2 se tapa el dibujo. En el 3 no cambia nada: ya va tapado.
//
// LO QUE LLEVA CADA CUENTA ADEMÁS DEL CONTRATO (sección 08, apartado 5.2)
//   sinContar    lo que se pidió: con los campos de la cuenta se vuelve a fabricar la misma
//   datos        los números: { filas, porFila, total }
//   texto.suma   solo en el escalón 2: la suma repetida, para escribirla debajo del dibujo
//   errores[i]   además de «respuesta» y «codigo»: «pista» (con los números de esa cuenta),
//                «casilla» (en cuál se mira) y «valores» (los números que lo delatan)
//   masPequeno   además de «texto» y «solucion»: «unidad»
import { crearAzar, semillaDe } from '../../../nucleo/azar.js';

export const destreza = 'filas-por-columnas'; // el mismo id que en datos/mapa-destrezas.json
export const version = 1; // sube si cambian los números que salen de una misma semilla

/** Los lugares donde sale, como dice el mapa de destrezas. «mapa» es el botón «Lo calculo yo» del Huerto. */
export const lugares = Object.freeze(['panaderia', 'huerto', 'mapa']);

/** Qué variantes hay en cada escalón. Las del escalón 3 son las que pide la medalla de oro. */
export const variantes = Object.freeze({
  1: Object.freeze(['llenar-y-contar']),
  2: Object.freeze(['suma-y-multiplicacion']),
  3: Object.freeze(['tal-cual', 'girada', 'al-reves']),
});

/** Los errores que este generador sabe reconocer, con una pista que vale para cualquier cuenta. */
export const errores = Object.freeze({
  'junta-los-dos-numeros': 'No se juntan los dos números. Son filas iguales.',
  'una-fila-de-mas-o-de-menos': 'Cuenta las filas señalándolas: una, dos…',
  'quita-una-sola-fila': 'No se quita una fila sola. Cuenta todas las filas.',
});

// De cuántas filas y de cuántas cosas por fila es cada escalón (los dos extremos, incluidos).
const RANGOS = Object.freeze({
  1: { filas: [2, 4], porFila: [2, 5] },
  2: { filas: [3, 5], porFila: [3, 6] },
  3: { filas: [3, 9], porFila: [3, 9] },
});

// Las palabras que cambian con el género del grupo: «una fila» o «un bancal».
const DE_FILA = Object.freeze({
  un: 'una', Un: 'Una', uno: 'una', otro: 'la otra', los: 'las', losDos: 'las dos', demas: 'las demás', tapados: 'tapadas', solo: 'sola', enEl: 'ella',
  cuantosGrupos: 'Cuántas', senalandolos: 'señalándolas', unoDos: 'una, dos…', elQue: 'la que',
});
const DE_BANCAL = Object.freeze({
  un: 'un', Un: 'Un', uno: 'uno', otro: 'el otro', los: 'los', losDos: 'los dos', demas: 'los demás', tapados: 'tapados', solo: 'solo', enEl: 'él',
  cuantosGrupos: 'Cuántos', senalandolos: 'señalándolos', unoDos: 'uno, dos…', elQue: 'el que',
});

// Las palabras de cada lugar, con su concordancia escrita: «¿Cuántos molletes?», «¿Cuántas lechugas?».
const ESCENAS = Object.freeze({
  panaderia: Object.freeze({ ...DE_FILA, grupos: 'filas', grupo: 'fila', cosas: 'molletes', cuantasCosas: 'Cuántos', llena: 'Llena', pregunta: '¿Cuántos molletes hay?' }),
  huerto: Object.freeze({ ...DE_FILA, grupos: 'filas', grupo: 'fila', cosas: 'lechugas', cuantasCosas: 'Cuántas', llena: 'Planta', pregunta: '¿Cuántas lechugas hay?' }),
  // En «Lo calculo yo» la cuenta es un pedido: las lechugas que hay que pedir para plantar.
  // Por eso no dice «Planta…» ni habla de bancales tapados: «Vas a plantar 2 bancales de 3
  // lechugas. ¿Cuántas lechugas pides?» (ronda 4).
  mapa: Object.freeze({ ...DE_BANCAL, grupos: 'bancales', grupo: 'bancal', cosas: 'lechugas', cuantasCosas: 'Cuántas', llena: 'Vas a plantar', pregunta: '¿Cuántas lechugas pides?', esPedido: true }),
});

/** El segundo camino de un producto: sumar «numero» tantas veces como dice «veces». */
function sumaRepetida(veces, numero) {
  let suma = 0;
  for (let i = 0; i < veces; i += 1) suma += numero;
  return suma;
}

/** El segundo camino de «al revés»: quitar filas enteras hasta que no quede nada y contarlas. */
function filasQueSalen(total, porFila) {
  let quedan = total;
  let filas = 0;
  while (quedan >= porFila) {
    quedan -= porFila;
    filas += 1;
  }
  return { filas, quedan };
}

/** Todos los dibujos de un escalón y una variante: parejas [filas, porFila]. */
function dibujosDe(escalon, variante) {
  const { filas: [fDesde, fHasta], porFila: [cDesde, cHasta] } = RANGOS[escalon];
  const parejas = [];
  for (let f = fDesde; f <= fHasta; f += 1) {
    for (let c = cDesde; c <= cHasta; c += 1) {
      if (f === c) continue; // nunca tantas filas como cosas por fila
      if (variante === 'tal-cual' && f > c) continue;
      if (variante === 'girada' && f < c) continue;
      parejas.push(Object.freeze([f, c]));
    }
  }
  return Object.freeze(parejas);
}

// Los dibujos posibles, ya contados: 9 en el escalón 1, 9 en el 2 y 42 en el 3 (21 «tal cual» y 21 girados).
const DIBUJOS = Object.freeze(Object.fromEntries(Object.keys(variantes).map((escalon) => [
  escalon,
  Object.freeze(Object.fromEntries(variantes[escalon].map((v) => [v, dibujosDe(Number(escalon), v)]))),
])));

/** Cuántos dibujos distintos puede sacar de un escalón y una variante. Lo usan las pruebas. */
export function cuantosDibujos(escalon, variante) {
  return DIBUJOS[escalon][variante].length;
}

/**
 * Fabrica una cuenta.
 *   semilla    número entero: con la misma semilla sale la misma cuenta
 *   escalon    1, 2 o 3
 *   variante   una de las de «variantes[escalon]»; si no se dice, se sortea
 *   lugar      uno de «lugares»: solo cambia las palabras
 *   sinContar  true si el dibujo no debe dejar contar la respuesta de uno en uno
 *   maximo     optativo: el factor más grande que puede salir (filas y cosas por fila). La
 *              ficha 3.12 lleva el escalón 3 hasta 9 × 9; quien no trabaja todavía las tablas
 *              del 7, el 8 y el 9 (el prototipo) pide «maximo: 6». Sin él, el rango de la ficha.
 */
export function generar({ semilla, escalon, variante = null, lugar = 'panaderia', sinContar = false, maximo = null }) {
  // El escalón tiene que ser el número 1, 2 o 3: con el texto «1» saldría una cuenta de otro escalón.
  if (!Number.isInteger(escalon) || !variantes[escalon]) throw new RangeError(`Escalón desconocido: ${escalon}`);
  if (!lugares.includes(lugar)) throw new RangeError(`Esta destreza no sale en «${lugar}»`);
  const azar = crearAzar(semilla);
  // La variante se sortea siempre, aunque venga dicha: así, con la variante que salió y la
  // misma semilla, se vuelve a fabricar la misma cuenta.
  const sorteada = azar.elegir(variantes[escalon]);
  const v = variante ?? sorteada;
  if (!variantes[escalon].includes(v)) throw new RangeError(`La variante «${v}» no es del escalón ${escalon}`);
  let dibujos = DIBUJOS[escalon][v];
  if (maximo !== null) {
    if (!Number.isInteger(maximo)) throw new RangeError(`«maximo» es un número entero y ha llegado «${maximo}»`);
    dibujos = dibujos.filter(([f, c]) => f <= maximo && c <= maximo);
    if (dibujos.length < 2) throw new RangeError(`Con «maximo: ${maximo}» no quedan cuentas en el escalón ${escalon}`);
  }
  const [filas, porFila] = azar.elegir(dibujos);
  const cuenta = fabricar({ semilla, escalon, variante: v, lugar, sinContar: Boolean(sinContar), filas, porFila });
  // Lo pedido se queda en la cuenta: la gemela se fabrica con el mismo tope.
  return maximo === null ? cuenta : { ...cuenta, maximo };
}

/** Monta la cuenta de unos números ya elegidos. Es la misma para «generar» y para «ejemplo». */
function fabricar({ semilla, escalon, variante, lugar, sinContar, filas, porFila }) {
  // La respuesta, por dos caminos que no comparten pasos: sumar la fila tantas veces como filas
  // hay, y al revés. Si no dan lo mismo, no hay cuenta.
  const total = sumaRepetida(filas, porFila);
  if (sumaRepetida(porFila, filas) !== total || filas * porFila !== total) {
    throw new Error(`${destreza}: ${filas} filas de ${porFila} no dan lo mismo por los dos caminos`);
  }
  const base = {
    id: `${destreza}:${escalon}:${variante}:${semilla}`, destreza, version, escalon, variante, semilla, lugar, sinContar,
    datos: { filas, porFila, total },
  };
  const e = ESCENAS[lugar];
  if (variante === 'al-reves') {
    const comprobado = filasQueSalen(total, porFila);
    if (comprobado.filas !== filas || comprobado.quedan !== 0) throw new Error(`${destreza}: ${total} en filas de ${porFila} no dan ${filas}`);
    return alReves(base, e);
  }
  if (escalon === 2) return sumaYMultiplicacion(base, e);
  if (escalon === 1 && !sinContar) return llenarYContar(base, e);
  return conFilasTapadas(base, e);
}

/** «4 + 4 + 4 = 12»: la comprobación, como suma repetida. */
const comoSuma = (filas, porFila) => `${Array(filas).fill(porFila).join(' + ')} = ${sumaRepetida(filas, porFila)}`;

// Los dos errores de la ficha cuando se pregunta el total: juntar los dos números (5 y 7 → 12)
// y contar una fila de más o de menos (5 filas de 7 → 42 o 28). «tapado» dice si hay cartel;
// «conFilas», si la cuenta tiene además la casilla de las filas (escalones 1 y 2).
function erroresDelTotal(base, e, tapado, conFilas) {
  const { filas: f, porFila: c } = base.datos;
  const respuesta = (filas, total) => (conFilas ? { filas, total } : { total });
  return [
    {
      respuesta: respuesta(f, f + c), codigo: 'junta-los-dos-numeros', casilla: 'total', valores: [f + c],
      pista: `No son ${f} ${e.cosas} y ${c} más. Son ${f} ${e.grupos}, y en cada ${e.uno} hay ${c}.`,
    },
    {
      respuesta: respuesta(f + 1, (f + 1) * c), codigo: 'una-fila-de-mas-o-de-menos', casilla: 'total', valores: [(f + 1) * c, (f - 1) * c],
      // Sin la frase del cartel: cuando esta pista se lee, el dibujo ya está destapado y no hay
      // cartel a la vista. («tapado» se queda en la firma: lo dicen quienes llaman.)
      pista: `Cuenta ${e.los} ${e.grupos} ${e.senalandolos}: ${e.unoDos}`,
    },
  ];
}

// El problema más pequeño cuando se pregunta el total: lo que hay en dos filas. Con una cuenta
// de dos filas eso sería la misma cuenta con otras palabras: entonces se mira una sola fila.
// «dibujo» dice cómo se pinta mientras se responde (tantas filas llenas): así «Ayuda», pedida
// sin haber llenado nada, no enseña una bandeja vacía.
function pequenoDelTotal(base, e) {
  const { filas: f, porFila: c } = base.datos;
  if (f === 2) {
    return { texto: `Mira ${e.un} ${e.grupo} ${e.solo}. ¿${e.cuantasCosas} ${e.cosas} hay en ${e.enEl}?`, solucion: { hay: c }, unidad: e.cosas, dibujo: { llenas: 1 } };
  }
  return { texto: `${e.Un} ${e.grupo} tiene ${c}. ¿${e.cuantasCosas} hay en dos ${e.grupos}?`, solucion: { hay: sumaRepetida(2, c) }, unidad: e.cosas, dibujo: { llenas: 2 } };
}

const pistaDelTotal = (base, e) => `Cuenta de ${base.datos.porFila} en ${base.datos.porFila}, ${e.un} ${e.grupo} cada vez.`;

// Escalón 1: «Llena 3 filas de 4 molletes. ¿Cuántos molletes hay?»
function llenarYContar(base, e) {
  const { filas: f, porFila: c, total } = base.datos;
  return {
    ...base,
    texto: { situacion: [`${e.llena} ${f} ${e.grupos} de ${c} ${e.cosas}.`], pregunta: e.pregunta },
    // De llenar y sin montón: se ofrecen dos filas más de las que hacen falta.
    dibujo: { tipo: 'bandejas', modo: 'llenar', nombre: e.grupos, cosas: e.cosas, cabe: c, grupos: f, contables: true },
    responder: {
      forma: 'marcar-dibujo',
      casillas: [{ id: 'filas', unidad: e.grupos, origen: 'dibujo' }, { id: 'total', unidad: e.cosas, origen: 'teclado' }],
    },
    solucion: { filas: f, total },
    comprobacion: comoSuma(f, c),
    // Aquí las filas se llenan en el dibujo: quien llena una de más lo que ha hecho es llenar
    // otras filas, y la pista se lo dice con sus números («Son 2 filas, no 3»).
    errores: erroresDelTotal(base, e, false, true).map((error) => (error.codigo === 'una-fila-de-mas-o-de-menos' ? { ...error, pista: pistaDeOtrasFilas(e, f, error.respuesta.filas) } : error)),
    pista: pistaDelTotal(base, e),
    masPequeno: pequenoDelTotal(base, e),
  };
}

/** «Son 2 filas, no 4. Vacía las que sobran.»: cuando el niño ha llenado más filas, o menos, de las que se piden. */
const pistaDeOtrasFilas = (e, pedidas, llenadas) => `Son ${pedidas} ${e.grupos}, no ${llenadas}. ${llenadas > pedidas ? `Vacía ${e.los} que sobran` : `Llena ${e.los} que faltan`}.`;

// Escalón 2: «4 bancales con 6 lechugas cada uno. ¿Cuántas lechugas pides?», y «☐ × 6 = ☐».
function sumaYMultiplicacion(base, e) {
  const { filas: f, porFila: c, total } = base.datos;
  return {
    ...base,
    texto: {
      situacion: [`${f} ${e.grupos} con ${c} ${e.cosas} cada ${e.uno}.`],
      pregunta: e.pregunta,
      suma: Array(f).fill(c).join(' + '),
    },
    dibujo: { tipo: 'bandejas', modo: 'contar', nombre: e.grupos, cosas: e.cosas, cabe: c, grupos: f, contables: !base.sinContar },
    responder: {
      forma: 'teclear-numero',
      // Se lee «La cuenta: ☐ × 6 =» y, debajo, «Son: ☐ lechugas».
      casillas: [{ id: 'filas', rotulo: 'la cuenta', unidad: `× ${c} =` }, { id: 'total', rotulo: 'son', unidad: e.cosas }],
    },
    solucion: { filas: f, total },
    comprobacion: `${comoSuma(f, c)}; ${f} × ${c} = ${total}`,
    errores: erroresDelTotal(base, e, base.sinContar, true),
    pista: pistaDelTotal(base, e),
    masPequeno: pequenoDelTotal(base, e),
  };
}

// Escalón 3 («tal cual» y «girada») y escalón 1 sin contar:
// «Se ve una fila de 7 molletes; las demás están tapadas. Hay 5 filas iguales. ¿Cuántos molletes hay?»
function conFilasTapadas(base, e) {
  const { filas: f, porFila: c, total } = base.datos;
  return {
    ...base,
    texto: {
      // La frase es la del mapa de destrezas, palabra por palabra (su ejemplo resuelto sale de aquí).
      // Que el número cuenta también la fila que se ve lo dice el cartel del dibujo: «En total».
      // En un pedido («Lo calculo yo») no hay bancales tapados que mirar: se dice lo que lleva cada uno.
      situacion: e.esPedido
        ? [`Cada ${e.grupo} lleva ${c} ${e.cosas}.`, `Hay ${f} ${e.grupos} iguales.`]
        : [`Se ve ${e.un} ${e.grupo} de ${c} ${e.cosas}; ${e.demas} están ${e.tapados}.`, `Hay ${f} ${e.grupos} iguales.`],
      pregunta: e.pregunta,
    },
    dibujo: { tipo: 'bandejas', modo: 'contar', nombre: e.grupos, cosas: e.cosas, cabe: c, grupos: f, contables: false },
    responder: { forma: 'teclear-numero', casillas: [{ id: 'total', unidad: e.cosas }] },
    solucion: { total },
    comprobacion: `${comoSuma(f, c)}; ${comoSuma(c, f)}`,
    errores: erroresDelTotal(base, e, true, false),
    pista: pistaDelTotal(base, e),
    masPequeno: pequenoDelTotal(base, e),
  };
}

// Escalón 3, «al revés»: «35 molletes en filas de 7. ¿Cuántas filas hay?»
function alReves(base, e) {
  const { filas: f, porFila: c, total } = base.datos;
  return {
    ...base,
    texto: { situacion: [`${total} ${e.cosas} en ${e.grupos} de ${c}.`], pregunta: `¿${e.cuantosGrupos} ${e.grupos} hay?` },
    dibujo: null, // el cartel del paño diría la respuesta: al revés no hay dibujo
    responder: { forma: 'teclear-numero', casillas: [{ id: 'filas', unidad: e.grupos }] },
    solucion: { filas: f },
    comprobacion: comoSuma(f, c),
    errores: [
      {
        respuesta: { filas: total - c }, codigo: 'quita-una-sola-fila', casilla: 'filas', valores: [total - c],
        pista: `Has quitado ${e.un} ${e.grupo} de ${c}. ¿${e.cuantosGrupos} ${e.grupos} de ${c} salen en total?`,
      },
      {
        respuesta: { filas: f + 1 }, codigo: 'una-fila-de-mas-o-de-menos', casilla: 'filas', valores: [f + 1, f - 1],
        pista: `Pon ${e.los} ${e.grupos} que has dicho, de ${c} en ${c}. ¿Salen justo ${total}?`,
      },
    ],
    pista: `Ve poniendo ${e.grupos} de ${c} hasta llegar a ${total}.`,
    masPequeno: pequenoAlReves(base, e),
  };
}

// El problema más pequeño de «al revés»: un paso del camino, nunca la cuenta entera. Con tres
// filas, «¿cuántas hay en tres filas?» sería el total, que está escrito en el enunciado (el niño
// lo copiaría y ya sabría que son 3): se queda en dos, y desde ahí falta una. Con dos, en una.
function pequenoAlReves(base, e) {
  const { filas: f, porFila: c } = base.datos;
  if (f <= 2) return { texto: `Pon ${e.un} ${e.grupo} de ${c}. ¿${e.cuantasCosas} ${e.cosas} faltan por poner?`, solucion: { faltan: base.datos.total - c }, unidad: e.cosas };
  if (f === 3) return { texto: `Pon dos ${e.grupos} de ${c}. ¿${e.cuantasCosas} ${e.cosas} llevas puestas?`.replace('puestas', e.cosas === 'molletes' ? 'puestos' : 'puestas'), solucion: { llevas: sumaRepetida(2, c) }, unidad: e.cosas };
  return { texto: `Dos ${e.grupos} de ${c} son ${sumaRepetida(2, c)}. ¿${e.cuantasCosas} hay en tres ${e.grupos}?`, solucion: { hay: sumaRepetida(3, c) }, unidad: e.cosas };
}

/**
 * Si la respuesta dada es uno de los errores conocidos, devuelve su código y su pista.
 * Se mira el número de la casilla que delata cada error («total» o «filas»), no las demás.
 * Primero el primer error de la ficha y después el segundo: si los dos dan el mismo número
 * (4 filas de 2: 4 + 2 = 6 y 3 × 2 = 6), manda el primero. «Una fila de más o de menos» se
 * reconoce con los dos números, aunque la cuenta solo lleve apuntado el de más (el contrato
 * pide dos respuestas equivocadas como mucho).
 */
export function reconocerError(cuenta, dada) {
  if (!dada || typeof dada !== 'object') return null;
  if (Object.keys(cuenta.solucion).every((id) => dada[id] === cuenta.solucion[id])) return null;
  // Cuando las filas se llenan en el dibujo («Llena 2 filas de 5») y el niño llena otras (4), el
  // error es ese, diga lo que diga del total (que puede estar bien contado: 20): la pista de
  // «cuenta de 5 en 5» no le diría nada. Es el error «filas de más o de menos» de la ficha, con
  // una fila o con varias, y con su pista propia. Va antes que los demás.
  const deLlenar = cuenta.responder.casillas.some((c) => c.id === 'filas' && c.origen === 'dibujo');
  if (deLlenar && Number.isInteger(dada.filas) && dada.filas !== cuenta.solucion.filas) {
    return { codigo: 'una-fila-de-mas-o-de-menos', pista: pistaDeOtrasFilas(ESCENAS[cuenta.lugar], cuenta.solucion.filas, dada.filas) };
  }
  for (const error of cuenta.errores) {
    if (error.valores.includes(dada[error.casilla])) return { codigo: error.codigo, pista: error.pista ?? errores[error.codigo] };
  }
  return null;
}

/** Los números que el niño ve o escribe en una cuenta: las filas, lo de cada fila y el total. */
const numerosDe = (cuenta) => [cuenta.datos.filas, cuenta.datos.porFila, cuenta.datos.total];

/**
 * Dice si «otra» vale como gemela de «cuenta» (sección 03, apartado 2.5 y ficha 3.12): el mismo
 * escalón, la misma variante y el mismo lugar, con otras filas y otro número por fila, sin
 * repetir ningún número de la primera. Así la respuesta también es otra.
 */
export function esGemela(cuenta, otra) {
  return otra.destreza === cuenta.destreza && otra.escalon === cuenta.escalon && otra.variante === cuenta.variante
    && otra.lugar === cuenta.lugar && otra.sinContar === cuenta.sinContar
    && numerosDe(otra).every((n) => !numerosDe(cuenta).includes(n));
}

/**
 * La cuenta gemela, para la revancha y para el cliente gemelo. Es una cuenta como las demás:
 * sale de «generar» con otra semilla, y con su «id» se vuelve a fabricar.
 * «semilla» deja pedir otra gemela distinta de la misma cuenta.
 */
export function gemela(cuenta, semilla = cuenta.semilla) {
  for (let intento = 0; intento < 500; intento += 1) {
    const otra = generar({
      semilla: semillaDe(semilla, 'gemela', intento), escalon: cuenta.escalon, variante: cuenta.variante, lugar: cuenta.lugar, sinContar: cuenta.sinContar,
      maximo: cuenta.maximo ?? null,
    });
    if (esGemela(cuenta, otra)) return otra;
  }
  throw new Error(`${destreza}: no sale una gemela de ${cuenta.id}`);
}

// Los tres ejemplos del mapa de destrezas: dónde pasan, sus números y sus pasos.
const EJEMPLOS = Object.freeze({
  1: {
    variante: 'llenar-y-contar', lugar: 'panaderia', filas: 3, porFila: 4,
    pasos: ['Son 3 filas con 4 molletes cada una.', 'Fila a fila: 4 + 4 + 4 = 12.', 'Es lo mismo que 3 × 4 = 12.', 'Hay 12 molletes.'],
    respuesta: '12 molletes',
  },
  2: {
    variante: 'suma-y-multiplicacion', lugar: 'mapa', filas: 4, porFila: 6,
    pasos: ['Son 4 bancales con 6 lechugas cada uno.', 'Como suma: 6 + 6 + 6 + 6 = 24.', 'Como multiplicación: 4 × 6 = 24.', 'Pides 24 lechugas.'],
    respuesta: '24 lechugas',
  },
  3: {
    variante: 'tal-cual', lugar: 'panaderia', filas: 5, porFila: 7,
    pasos: ['Son 5 filas con 7 molletes cada una.', 'Por la tabla: 5 × 7 = 35.', 'Al revés sale lo mismo: 7 × 5 = 35.', 'Hay 35 molletes.'],
    respuesta: '35 molletes',
  },
});

// El segundo ejemplo de cada escalón, con otros números: sale cuando la cuenta de delante es
// la del primero (o da su misma respuesta), para que «Enséñame uno» no la enseñe resuelta.
const OTROS_EJEMPLOS = Object.freeze({
  1: {
    variante: 'llenar-y-contar', lugar: 'panaderia', filas: 2, porFila: 5,
    pasos: ['Son 2 filas con 5 molletes cada una.', 'Fila a fila: 5 + 5 = 10.', 'Es lo mismo que 2 × 5 = 10.', 'Hay 10 molletes.'],
    respuesta: '10 molletes',
  },
  2: {
    variante: 'suma-y-multiplicacion', lugar: 'mapa', filas: 3, porFila: 5,
    pasos: ['Son 3 bancales con 5 lechugas cada uno.', 'Como suma: 5 + 5 + 5 = 15.', 'Como multiplicación: 3 × 5 = 15.', 'Pides 15 lechugas.'],
    respuesta: '15 lechugas',
  },
  3: {
    variante: 'tal-cual', lugar: 'panaderia', filas: 4, porFila: 8,
    pasos: ['Son 4 filas con 8 molletes cada una.', 'Por la tabla: 4 × 8 = 32.', 'Al revés sale lo mismo: 8 × 4 = 32.', 'Hay 32 molletes.'],
    respuesta: '32 molletes',
  },
});

// El mapa trae un ejemplo por escalón, y el del escalón 3 pregunta por el total. Pero en ese
// escalón hay una variante que pregunta al revés («20 lechugas en filas de 4. ¿Cuántas filas
// hay?»): a esa cuenta se le enseña un ejemplo de SU pregunta, no el de multiplicar. Dos, por
// si el primero es la cuenta de delante.
const EJEMPLOS_DE_VARIANTE = Object.freeze({
  3: {
    'al-reves': [
      {
        variante: 'al-reves', lugar: 'panaderia', filas: 5, porFila: 7,
        pasos: ['Pongo filas de 7 hasta llegar a 35.', 'Cuento: 7, 14, 21, 28, 35.', 'Han salido 5 filas. La prueba: 5 × 7 = 35.'],
        respuesta: '5 filas',
      },
      {
        variante: 'al-reves', lugar: 'panaderia', filas: 4, porFila: 8,
        pasos: ['Pongo filas de 8 hasta llegar a 32.', 'Cuento: 8, 16, 24, 32.', 'Han salido 4 filas. La prueba: 4 × 8 = 32.'],
        respuesta: '4 filas',
      },
    ],
  },
});

// Ejemplos del escalón 3 sin 7, 8 ni 9, para quien pide «maximo: 6» (el prototipo): a una cuenta
// con factores hasta 6 no se le enseña «5 filas de 7» ni «por la tabla: 4 × 8».
const EJEMPLOS_HASTA_6 = Object.freeze({
  'tal-cual': [
    // Como los del mapa: la cuenta derecha («Por la tabla») antes de «Al revés sale lo mismo».
    { variante: 'tal-cual', lugar: 'panaderia', filas: 4, porFila: 6, pasos: ['Son 4 filas con 6 molletes cada una.', 'Por la tabla: 4 × 6 = 24.', 'Al revés sale lo mismo: 6 × 4 = 24.', 'Hay 24 molletes.'], respuesta: '24 molletes' },
    { variante: 'tal-cual', lugar: 'panaderia', filas: 5, porFila: 3, pasos: ['Son 5 filas con 3 molletes cada una.', 'Por la tabla: 5 × 3 = 15.', 'Al revés sale lo mismo: 3 × 5 = 15.', 'Hay 15 molletes.'], respuesta: '15 molletes' },
    { variante: 'tal-cual', lugar: 'panaderia', filas: 3, porFila: 6, pasos: ['Son 3 filas con 6 molletes cada una.', 'Por la tabla: 3 × 6 = 18.', 'Al revés sale lo mismo: 6 × 3 = 18.', 'Hay 18 molletes.'], respuesta: '18 molletes' },
  ],
  'al-reves': [
    { variante: 'al-reves', lugar: 'panaderia', filas: 4, porFila: 6, pasos: ['Pongo filas de 6 hasta llegar a 24.', 'Cuento: 6, 12, 18, 24.', 'Han salido 4 filas. La prueba: 4 × 6 = 24.'], respuesta: '4 filas' },
    { variante: 'al-reves', lugar: 'panaderia', filas: 5, porFila: 3, pasos: ['Pongo filas de 3 hasta llegar a 15.', 'Cuento: 3, 6, 9, 12, 15.', 'Han salido 5 filas. La prueba: 5 × 3 = 15.'], respuesta: '5 filas' },
    { variante: 'al-reves', lugar: 'panaderia', filas: 3, porFila: 6, pasos: ['Pongo filas de 6 hasta llegar a 18.', 'Cuento: 6, 12, 18.', 'Han salido 3 filas. La prueba: 3 × 6 = 18.'], respuesta: '3 filas' },
  ],
});

/** Dice si un ejemplo enseñaría resuelta la cuenta de delante: los mismos dos números, el mismo total o la misma respuesta. */
function coincideCon(elegido, cuenta) {
  if (!cuenta || !cuenta.datos) return false;
  const pareja = (a, b) => [a, b].sort((x, y) => x - y).join('×');
  return pareja(cuenta.datos.filas, cuenta.datos.porFila) === pareja(elegido.filas, elegido.porFila)
    || cuenta.datos.total === elegido.filas * elegido.porFila
    || (elegido.variante === 'al-reves' && cuenta.datos.filas === elegido.filas);
}

/**
 * El ejemplo resuelto de «Enséñame uno», paso a paso, en estilo tradicional y con los números
 * del mapa de destrezas. El enunciado lo escribe el mismo programa que escribe las cuentas.
 * «cuenta» es la que el niño tiene delante: si el ejemplo del mapa es esa misma (los mismos dos
 * números o el mismo total), sale el segundo ejemplo. El ejemplo es siempre de OTRA cuenta.
 */
export function ejemplo(escalon, cuenta = null) {
  const delMapa = Number.isInteger(escalon) ? EJEMPLOS[escalon] : null;
  if (!delMapa) throw new RangeError(`Escalón desconocido: ${escalon}`);
  // Si la cuenta de delante es de una variante con ejemplo propio (la que pregunta al revés), sale ese.
  let lista = (cuenta && EJEMPLOS_DE_VARIANTE[escalon]?.[cuenta.variante]) || [delMapa, OTROS_EJEMPLOS[escalon]];
  // Si la cuenta de delante se pidió con tope («maximo»), el ejemplo tampoco lo pasa.
  const tope = cuenta?.maximo ?? null;
  if (tope !== null && lista.some((ej) => ej.filas > tope || ej.porFila > tope)) {
    const sinPasarse = [...lista, ...(EJEMPLOS_HASTA_6[cuenta.variante === 'al-reves' ? 'al-reves' : 'tal-cual'] ?? [])].filter((ej) => ej.filas <= tope && ej.porFila <= tope);
    if (sinPasarse.length > 0) lista = sinPasarse;
  }
  const elegido = lista.find((ej) => !coincideCon(ej, cuenta)) ?? lista[lista.length - 1];
  const { variante, lugar, filas, porFila, pasos, respuesta } = elegido;
  const hecha = fabricar({ semilla: 0, escalon, variante, lugar, sinContar: false, filas, porFila });
  return { estilo: 'tradicional', texto: hecha.texto, dibujo: hecha.dibujo, pasos: [...pasos], solucion: hecha.solucion, respuesta };
}
