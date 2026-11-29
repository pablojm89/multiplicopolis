// actividades/generadores/division/repartir-en-cajas-con-resto.js
// Generador de «Repartir en cajas y bolsas, con lo que sobra» (sección 03, ficha 3.15).
// Una destreza, un archivo. No toca la pantalla, ni el reloj, ni el azar del navegador.
// Sale del generador del anexo A de la sección 08, con los números de la ficha 3.15.
//
// QUÉ FABRICA EN CADA ESCALÓN
//   1  Reparto justo. Bolsas de 2, 3, 4, 5, 6 o 10; salen de 2 a 6 bolsas. Se llenan con clics.
//   2  Con resto. Bolsas de 2 a 6; de 2 a 9 bolsas llenas; siempre sobra algo; el total no pasa
//      de 59. Se llenan las bolsas con clics y se teclea lo que sobra.
//   3  «¿Cuántas hacen falta para que…?» Cajas de 2, 3, 4, 5, 6, 10 o 12; hacen falta de 2 a 9
//      y hay 59 alumnos como mucho. Tres variantes: «hace-falta-una-mas» (no sale justo y hay
//      que añadir una), «sale-justo» y «llenas-y-sobran» (una pregunta del escalón 2, tecleada
//      en dos casillas, para que haya que leer). Sin dibujo. Si no se dice la variante, de cada
//      cinco cuentas tres son de añadir una, una sale justa y una es de llenas y sobran.
//
// SIN DOBLE LECTURA. La pregunta lleva siempre una de estas dos formas completas: «¿Cuántas
//   bolsas llenas…? ¿Cuántos molletes sobran?» o «¿Cuántas cajas hacen falta para que…?».
//   Nunca «¿cuántas bolsas?» a secas.
//
// «sinContar» (lo pide el motor desde la plata): en los escalones 1 y 2 el montón es un saco
//   cerrado con su cartel. En el 3 no cambia nada: no hay dibujo.
//
// LO QUE LLEVA CADA CUENTA ADEMÁS DEL CONTRATO (sección 08, apartado 5.2)
//   sinContar    lo que se pidió: con los campos de la cuenta se vuelve a fabricar la misma
//   datos        los números: { total, cabe, llenas, sobran } (cuántas se llenan del todo y
//                cuántos quedan sueltos, se pregunte lo que se pregunte)
//   errores[i]   además de «respuesta» y «codigo»: «pista», con los números de esa cuenta
//   masPequeno   además de «texto» y «solucion»: «unidad» y, si la cuenta lleva dibujo, «dibujo»:
//                cómo hay que pintarlo mientras se responde ({ llenas }), para que el texto y
//                el dibujo hablen de lo mismo
//
// EL PROBLEMA MÁS PEQUEÑO DEL REPARTO JUSTO DEPENDE DE LO QUE EL NIÑO HA PUESTO
//   «masPequenoSegun(cuenta, respuesta)» lo escribe con las bolsas que el niño ha llenado de
//   verdad: «Has llenado 2 cajas. ¿Cuántos lápices quedan por meter?». Nunca dice que ha
//   llenado las que no ha llenado, y la respuesta es la que se lee en el dibujo.
import { crearAzar, semillaDe } from '../../../nucleo/azar.js';

export const destreza = 'repartir-en-cajas-con-resto'; // el mismo id que en datos/mapa-destrezas.json
export const version = 2; // sube si cambian los números que salen de una misma semilla

/**
 * Los lugares donde sale, como dice el mapa de destrezas. «mapa» es el botón «Lo calculo yo».
 * El Comedor, que el mapa también le da, es del capítulo 2 y no tiene todavía sus palabras.
 */
export const lugares = Object.freeze(['panaderia', 'papeleria', 'mapa']);

/** Qué variantes hay en cada escalón. Las del escalón 3 son las que pide la medalla de oro. */
export const variantes = Object.freeze({
  1: Object.freeze(['exacto']),
  2: Object.freeze(['llenas-y-sobran']),
  3: Object.freeze(['hace-falta-una-mas', 'sale-justo', 'llenas-y-sobran']),
});

/** Los errores que este generador sabe reconocer, con una pista que vale para cualquier cuenta. */
export const errores = Object.freeze({
  'cuenta-la-que-no-se-llena': 'Mira la última: ¿está llena del todo?',
  'aun-cabe-otra': 'Con lo que te sobra todavía llenas otra.',
  'se-deja-a-alguien-fuera': 'Cuenta cuántos caben así. ¿Están todos?',
  'una-de-mas': 'Mira si con menos también caben todos.',
});

// Con qué frecuencia sale cada variante cuando no se pide ninguna. En el escalón 3, «más o
// menos una vez de cada cinco sale justo» (ficha 3.15).
const SORTEO = Object.freeze({
  1: variantes[1],
  2: variantes[2],
  3: Object.freeze(['hace-falta-una-mas', 'hace-falta-una-mas', 'hace-falta-una-mas', 'sale-justo', 'llenas-y-sobran']),
});

const TOTAL_MAXIMO = 59; // en los escalones 2 y 3

// Las palabras de cada lugar, con su concordancia escrita (cuántos o cuántas, llenas o llenos).
// La pregunta va completa, para que un reparto con resto no tenga dos lecturas.
const ESCENAS = Object.freeze({
  panaderia: Object.freeze({ cosas: 'molletes', cuantasCosas: 'Cuántos', grupos: 'bolsas', grupo: 'bolsa', cuantosGrupos: 'Cuántas', llenos: 'llenas', laUltima: 'La última', llena: 'llena', esa: 'esa', otra: 'otra', verbo: 'puedes vender', noSe: 'no se vende' }),
  papeleria: Object.freeze({ cosas: 'lápices', cuantasCosas: 'Cuántos', grupos: 'cajas', grupo: 'caja', cuantosGrupos: 'Cuántas', llenos: 'llenas', laUltima: 'La última', llena: 'llena', esa: 'esa', otra: 'otra', verbo: 'puedes vender', noSe: 'no se vende' }),
  mapa: Object.freeze({ cosas: 'azulejos', cuantasCosas: 'Cuántos', grupos: 'cajas', grupo: 'caja', cuantosGrupos: 'Cuántas', llenos: 'llenas', laUltima: 'La última', llena: 'llena', esa: 'esa', otra: 'otra', verbo: 'puedes llevar a la obra', noSe: 'no se lleva' }),
});
const NECESIDADES = Object.freeze({
  panaderia: Object.freeze({ quienes: 'alumnos', cosas: 'molletes', cuantasCosas: 'cuántos', grupos: 'bolsas', grupo: 'bolsa', cuantosGrupos: 'Cuántas', uno: 'una', para: 'para que todos tengan mollete' }),
  papeleria: Object.freeze({ quienes: 'alumnos', cosas: 'lápices', cuantasCosas: 'cuántos', grupos: 'cajas', grupo: 'caja', cuantosGrupos: 'Cuántas', uno: 'una', para: 'para que todos tengan lápiz' }),
  mapa: Object.freeze({ quienes: 'alumnos', cosas: 'asientos', cuantasCosas: 'cuántos', grupos: 'bancos', grupo: 'banco', cuantosGrupos: 'Cuántos', uno: 'uno', para: 'para que nadie se quede de pie' }),
});

/** «1 caja» o «3 cajas». */
const tantos = (n, palabras) => `${n} ${n === 1 ? palabras.grupo : palabras.grupos}`;

/** El segundo camino de un reparto: quitar grupos enteros, de uno en uno, hasta que no llegue para otro. */
function quitandoDeUnoEnUno(total, cabe) {
  let sobran = total;
  let llenas = 0;
  while (sobran >= cabe) {
    sobran -= cabe;
    llenas += 1;
  }
  return { llenas, sobran };
}

/** El segundo camino de «hacen falta»: ir añadiendo cajas hasta que haya para todos. */
function anadiendoDeUnaEnUna(total, cabe) {
  let hay = 0;
  let cajas = 0;
  while (hay < total) {
    hay += cabe;
    cajas += 1;
  }
  return cajas;
}

/** Todos los repartos de un escalón y una variante: ternas [cabe, llenas, sobran]. */
function repartosDe(escalon, variante) {
  const ternas = [];
  if (escalon === 1) {
    for (const cabe of [2, 3, 4, 5, 6, 10]) {
      for (let llenas = 2; llenas <= 6; llenas += 1) ternas.push([cabe, llenas, 0]);
    }
  } else if (variante === 'llenas-y-sobran') {
    for (const cabe of [2, 3, 4, 5, 6]) {
      for (let llenas = 2; llenas <= 9; llenas += 1) {
        for (let sobran = 1; sobran < cabe; sobran += 1) {
          if (llenas * cabe + sobran <= TOTAL_MAXIMO) ternas.push([cabe, llenas, sobran]);
        }
      }
    }
  } else {
    // «Hacen falta»: de 2 a 9. Si sale justo, todas van llenas; si no, la última va a medias.
    for (const cabe of [2, 3, 4, 5, 6, 10, 12]) {
      for (let hacenFalta = 2; hacenFalta <= 9; hacenFalta += 1) {
        if (variante === 'sale-justo') {
          if (hacenFalta * cabe <= TOTAL_MAXIMO) ternas.push([cabe, hacenFalta, 0]);
        } else {
          for (let sobran = 1; sobran < cabe; sobran += 1) {
            if ((hacenFalta - 1) * cabe + sobran <= TOTAL_MAXIMO) ternas.push([cabe, hacenFalta - 1, sobran]);
          }
        }
      }
    }
  }
  return Object.freeze(ternas.map((t) => Object.freeze(t)));
}

// Los repartos posibles, ya contados: 30 en el escalón 1, 120 en el 2 y, en el 3, 209 de añadir
// una, 47 justos y los 120 de llenas y sobran.
const REPARTOS = Object.freeze(Object.fromEntries(Object.keys(variantes).map((escalon) => [
  escalon,
  Object.freeze(Object.fromEntries(variantes[escalon].map((v) => [v, repartosDe(Number(escalon), v)]))),
])));

/** Cuántos repartos distintos puede sacar de un escalón y una variante. Lo usan las pruebas. */
export function cuantosRepartos(escalon, variante) {
  return REPARTOS[escalon][variante].length;
}

/**
 * Fabrica una cuenta.
 *   semilla    número entero: con la misma semilla sale la misma cuenta
 *   escalon    1, 2 o 3
 *   variante   una de las de «variantes[escalon]»; si no se dice, se sortea
 *   lugar      uno de «lugares»: solo cambia las palabras
 *   sinContar  true si el dibujo no debe dejar contar la respuesta de uno en uno
 *   cabeMaximo, totalMinimo   optativos: recortan los repartos del escalón (lo más grande que
 *              cabe en un grupo y el total más pequeño). La ficha 3.15 lleva el escalón 3 hasta
 *              cajas de 12 y deja repartos de 3 o 4 alumnos; el prototipo, que no trabaja la
 *              docena, pide «cabeMaximo: 10» y «totalMinimo: 7». Sin ellos, los de la ficha.
 *   llenasMaximo   optativo: cuántos grupos llenos salen como mucho. La ficha lleva el escalón 2
 *              hasta 9 bolsas llenas; con el saco cerrado eso es «59 molletes en bolsas de 6»
 *              nada más dejar de llenar con clics. El prototipo pide «llenasMaximo: 5» en el
 *              escalón 2, para que haya un paso intermedio. Sin él, los de la ficha.
 *   hacenFaltaMinimo   optativo, solo en «¿cuántas hacen falta?» (escalón 3): la respuesta más
 *              pequeña. La ficha empieza en 2, y «7 alumnos y bolsas de 6» (2 bolsas) salía al
 *              lado de «52 alumnos y bolsas de 6» (9). El prototipo pide 3. Sin él, los de la ficha.
 */
export function generar({ semilla, escalon, variante = null, lugar = 'panaderia', sinContar = false, cabeMaximo = null, totalMinimo = null, llenasMaximo = null, hacenFaltaMinimo = null }) {
  // El escalón tiene que ser el número 1, 2 o 3: con el texto «1» saldría una cuenta de otro escalón.
  if (!Number.isInteger(escalon) || !variantes[escalon]) throw new RangeError(`Escalón desconocido: ${escalon}`);
  if (!lugares.includes(lugar)) throw new RangeError(`Esta destreza no sale en «${lugar}»`);
  const azar = crearAzar(semilla);
  // La variante se sortea siempre, aunque venga dicha: así, con la variante que salió y la
  // misma semilla, se vuelve a fabricar la misma cuenta.
  const sorteada = azar.elegir(SORTEO[escalon]);
  const v = variante ?? sorteada;
  if (!variantes[escalon].includes(v)) throw new RangeError(`La variante «${v}» no es del escalón ${escalon}`);
  let repartos = REPARTOS[escalon][v];
  const recorte = {};
  if (cabeMaximo !== null) { repartos = repartos.filter(([c]) => c <= cabeMaximo); recorte.cabeMaximo = cabeMaximo; }
  if (totalMinimo !== null) { repartos = repartos.filter(([c, ll, s]) => ll * c + s >= totalMinimo); recorte.totalMinimo = totalMinimo; }
  if (llenasMaximo !== null) { repartos = repartos.filter(([, ll]) => ll <= llenasMaximo); recorte.llenasMaximo = llenasMaximo; }
  if (hacenFaltaMinimo !== null) {
    // Las que hacen falta: las llenas y, si sobra algo, una más a medias.
    if (v === 'hace-falta-una-mas' || v === 'sale-justo') repartos = repartos.filter(([, ll, s]) => ll + (s > 0 ? 1 : 0) >= hacenFaltaMinimo);
    recorte.hacenFaltaMinimo = hacenFaltaMinimo;
  }
  if (repartos.length < 2) throw new RangeError(`Con ese recorte no quedan repartos en el escalón ${escalon} («${v}»)`);
  // En el escalón 2 se sortea primero el tamaño de la bolsa, todos igual de probables, y después
  // el reparto de ese tamaño. Si se sorteara entre todos los repartos, las bolsas de 6 (cinco
  // restos posibles) saldrían cinco veces más que las de 2 (uno solo): un tercio del primer
  // saco cerrado sería de la tabla del 6, justo después de llenar con clics.
  if (escalon === 2) {
    const tamano = azar.elegir([...new Set(repartos.map(([c]) => c))]);
    repartos = repartos.filter(([c]) => c === tamano);
  }
  const [cabe, llenas, sobran] = azar.elegir(repartos);
  const cuenta = fabricar({ semilla, escalon, variante: v, lugar, sinContar: Boolean(sinContar), cabe, llenas, sobran });
  // Lo pedido se queda en la cuenta: la gemela se fabrica con el mismo recorte.
  return Object.keys(recorte).length ? { ...cuenta, recorte } : cuenta;
}

/** Monta la cuenta de unos números ya elegidos. Es la misma para «generar» y para «ejemplo». */
function fabricar({ semilla, escalon, variante, lugar, sinContar, cabe, llenas, sobran }) {
  const total = llenas * cabe + sobran;
  // La prueba de la división, por un camino que no comparte pasos con el de arriba.
  const comprobado = quitandoDeUnoEnUno(total, cabe);
  if (comprobado.llenas !== llenas || comprobado.sobran !== sobran || sobran >= cabe) {
    throw new Error(`${destreza}: ${total} en grupos de ${cabe} no da ${llenas} y sobran ${sobran}`);
  }
  const base = {
    id: `${destreza}:${escalon}:${variante}:${semilla}`, destreza, version, escalon, variante, semilla, lugar, sinContar,
    datos: { total, cabe, llenas, sobran },
  };
  if (variante === 'hace-falta-una-mas' || variante === 'sale-justo') return cuantasHacenFalta(base);
  return llenasYSobran(base);
}

// Las pistas de cada error, con los números de la cuenta. «dada» es lo que dijo el niño.
const PISTAS = Object.freeze({
  'cuenta-la-que-no-se-llena': (cuenta) => {
    const e = ESCENAS[cuenta.lugar];
    return `${e.laUltima} ${e.grupo} no está ${e.llena}: ${e.esa} ${e.noSe}.`;
  },
  'aun-cabe-otra': (cuenta, dada) => {
    const e = ESCENAS[cuenta.lugar];
    if (cuenta.escalon === 1) return `Todavía quedan ${e.cosas}: con ellos se llena ${e.otra} ${e.grupo}.`;
    return `Con los ${dada.sobran} que sobran todavía se llena ${e.otra} ${e.grupo}.`;
  },
  'se-deja-a-alguien-fuera': (cuenta, dada) => {
    const n = NECESIDADES[cuenta.lugar];
    return `Con ${tantos(dada.hacenFalta, n)} hay ${dada.hacenFalta * cuenta.datos.cabe} ${n.cosas}. ¿Llega para ${cuenta.datos.total} ${n.quienes}?`;
  },
  'una-de-mas': (cuenta, dada) => {
    const n = NECESIDADES[cuenta.lugar];
    return `Has puesto ${dada.hacenFalta}. Mira si con ${n.uno} menos llega para todos.`;
  },
});

// Cómo se sabe si lo que dijo el niño es cada error. Solo se miran los de la cuenta.
const ES_EL_ERROR = Object.freeze({
  // En las llenas pone una más (30 y 4 → 8), diga lo que diga de lo que sobra.
  'cuenta-la-que-no-se-llena': ({ datos }, dada) => dada.llenas === datos.llenas + 1,
  // Deja de sobra lo que aún llena otra (30 y 4 → 6 llenas y sobran 6). En el reparto justo, deja bolsas sin llenar.
  'aun-cabe-otra': ({ datos, solucion }, dada) => Number.isInteger(dada.llenas) && dada.llenas >= 0 && dada.llenas < datos.llenas
    && (!('sobran' in solucion) || dada.sobran === datos.total - dada.llenas * datos.cabe),
  // Se queda con las que se llenan del todo (25 y 12 → 2).
  'se-deja-a-alguien-fuera': ({ solucion }, dada) => dada.hacenFalta === solucion.hacenFalta - 1,
  'una-de-mas': ({ solucion }, dada) => dada.hacenFalta === solucion.hacenFalta + 1,
});

/** Apunta un error típico en la cuenta, con su pista. «cuenta» lleva ya el lugar, el escalón y los datos. */
const errorDe = (cuenta, codigo, respuesta) => ({ respuesta, codigo, pista: PISTAS[codigo](cuenta, respuesta) });

// Escalones 1 y 2, y la variante «llenas y sobran» del 3: «30 molletes en bolsas de 4».
function llenasYSobran(base) {
  const e = ESCENAS[base.lugar];
  const { total, cabe, llenas, sobran } = base.datos;
  const situacion = [`${total} ${e.cosas} en ${e.grupos} de ${cabe}.`];
  const dibujo = { tipo: 'bandejas', nombre: e.grupos, cosas: e.cosas, cabe, hay: total, contables: !base.sinContar };
  if (base.escalon === 1) {
    return {
      ...base,
      texto: { situacion, pregunta: `¿${e.cuantosGrupos} ${e.grupos} ${e.llenos} salen?` },
      dibujo,
      responder: { forma: 'marcar-dibujo', casillas: [{ id: 'llenas', unidad: e.grupos, origen: 'dibujo' }] },
      solucion: { llenas },
      comprobacion: `${llenas} × ${cabe} = ${total}`,
      errores: [errorDe(base, 'aun-cabe-otra', { llenas: llenas - 1 })],
      pista: `Llena ${e.grupos} de ${cabe} hasta que no quede nada.`,
      // Vale se haya hecho lo que se haya hecho (también con «Ayuda», sin tocar nada): no dice
      // que el niño ha llenado nada. Si ya ha llenado alguna, manda «masPequenoSegun».
      masPequeno: { texto: `Llena ${unGrupo(e)} de ${cabe}. ¿${e.cuantasCosas} ${e.cosas} quedan por meter?`, solucion: { quedan: total - cabe }, unidad: e.cosas, dibujo: { llenas: 1 } },
    };
  }
  const tecleada = base.escalon === 3; // en el escalón alto no hay dibujo que deje contar
  return {
    ...base,
    texto: { situacion, pregunta: `¿${e.cuantosGrupos} ${e.grupos} ${e.llenos} ${e.verbo}? ¿${e.cuantasCosas} ${e.cosas} sobran?` },
    dibujo: tecleada ? null : dibujo,
    responder: tecleada
      ? { forma: 'teclear-numero', casillas: [{ id: 'llenas', unidad: e.grupos }, { id: 'sobran', unidad: e.cosas }] }
      : { forma: 'marcar-dibujo', casillas: [{ id: 'llenas', unidad: e.grupos, origen: 'dibujo' }, { id: 'sobran', unidad: e.cosas, origen: 'teclado' }] },
    solucion: { llenas, sobran },
    comprobacion: `${llenas} × ${cabe} + ${sobran} = ${total}`,
    errores: [
      errorDe(base, 'cuenta-la-que-no-se-llena', { llenas: llenas + 1, sobran: 0 }),
      errorDe(base, 'aun-cabe-otra', { llenas: llenas - 1, sobran: sobran + cabe }),
    ],
    // Sin dibujo, o con el saco cerrado, no se ve cuándo deja de llegar para otra bolsa: la
    // pista habla de contar a saltos. Con el montón a la vista, de llenar.
    pista: tecleada || base.sinContar ? `Cuenta de ${cabe} en ${cabe} sin pasarte de ${total}.` : `Llena ${e.grupos} de ${cabe} hasta que no llegue para ${e.otra}.`,
    // El problema más pequeño NO dice las bolsas llenas (era una de las dos casillas que se
    // piden): manda llenar unas pocas, menos de las que salen, y contar lo que va dentro. Desde
    // ahí el niño sigue solo hasta el total.
    // Con 2 bolsas llenas, «llena una y di cuántos van dentro» sería repetir lo que cabe en una
    // bolsa, que está en el enunciado: entonces se pregunta por lo que queda fuera, que sí es un
    // paso de la cuenta.
    masPequeno: llenas <= 2
      ? { texto: `Llena ${unGrupo(e)} de ${cabe}. ¿${e.cuantasCosas} ${e.cosas} quedan fuera?`, solucion: { quedan: total - cabe }, unidad: e.cosas, ...(tecleada ? {} : { dibujo: { llenas: 1 } }) }
      : pequenoDeLlenar(e, cabe, Math.min(5, llenas - 1), !tecleada),
  };
}

/** «Llena 5 bolsas de 4. ¿Cuántos molletes van dentro?»: unas pocas bolsas, y lo que cabe en ellas. */
function pequenoDeLlenar(e, cabe, pocas, conDibujo) {
  let dentro = 0;
  for (let i = 0; i < pocas; i += 1) dentro += cabe;
  return {
    texto: `Llena ${tantos(pocas, e)} de ${cabe}. ¿${e.cuantasCosas} ${e.cosas} van dentro?`,
    solucion: { dentro },
    unidad: e.cosas,
    ...(conDibujo ? { dibujo: { llenas: pocas } } : {}),
  };
}

/** «una bolsa» o «un banco»: el artículo sale de la concordancia escrita en la escena. */
function unGrupo(e) {
  return `${e.otra === 'otra' ? 'una' : 'un'} ${e.grupo}`;
}

/**
 * El problema más pequeño, escrito con lo que el niño ha puesto. Solo cambia en el reparto
 * justo que se llena con clics (escalón 1): ahí el texto cuenta las bolsas que ha llenado de
 * verdad y pregunta por lo que queda en el montón, que es lo que se ve en el dibujo.
 *   respuesta   lo que dijo el niño ({ llenas: 2 }), o null si pidió ayuda sin poner nada
 * Si no ha llenado ninguna (o la respuesta no se entiende), devuelve el de la cuenta.
 */
export function masPequenoSegun(cuenta, respuesta) {
  if (cuenta.escalon !== 1 || !cuenta.dibujo) return cuenta.masPequeno;
  const e = ESCENAS[cuenta.lugar];
  const { total, cabe, llenas } = cuenta.datos;
  const puestas = respuesta?.llenas;
  if (!Number.isInteger(puestas) || puestas < 1 || puestas >= llenas) return cuenta.masPequeno;
  return {
    texto: `Has llenado ${tantos(puestas, e)}. ¿${e.cuantasCosas} ${e.cosas} quedan por meter?`,
    solucion: { quedan: total - quitandoBolsas(total, cabe, puestas) },
    unidad: e.cosas,
    dibujo: { llenas: puestas },
  };
}

/** Lo que se ha metido al llenar «bolsas» bolsas de «cabe», contando bolsa a bolsa. */
function quitandoBolsas(total, cabe, bolsas) {
  let metidos = 0;
  for (let i = 0; i < bolsas && metidos + cabe <= total; i += 1) metidos += cabe;
  return metidos;
}

// Escalón 3: «25 alumnos y cajas de 12 lápices. ¿Cuántas cajas hacen falta para que todos tengan lápiz?»
function cuantasHacenFalta(base) {
  const n = NECESIDADES[base.lugar];
  const { total, cabe, llenas, sobran } = base.datos;
  const justo = base.variante === 'sale-justo';
  const hacenFalta = justo ? llenas : llenas + 1;
  // El segundo camino: con una menos no llega y con esas sí.
  if (anadiendoDeUnaEnUna(total, cabe) !== hacenFalta || (hacenFalta - 1) * cabe >= total || hacenFalta * cabe < total || justo !== (sobran === 0)) {
    throw new Error(`${destreza}: para ${total} con grupos de ${cabe} no hacen falta ${hacenFalta}`);
  }
  return {
    ...base,
    texto: {
      situacion: [`${total} ${n.quienes} y ${n.grupos} de ${cabe} ${n.cosas}.`],
      pregunta: `¿${n.cuantosGrupos} ${n.grupos} hacen falta ${n.para}?`,
    },
    dibujo: null, // en el escalón alto no hay dibujo que deje contar
    responder: { forma: 'teclear-numero', casillas: [{ id: 'hacenFalta', unidad: n.grupos }] },
    solucion: { hacenFalta },
    comprobacion: justo
      ? `${llenas} × ${cabe} = ${total}`
      : `${llenas} × ${cabe} = ${llenas * cabe}, que no llega a ${total}; ${llenas + 1} × ${cabe} = ${(llenas + 1) * cabe}, que sí`,
    errores: [justo
      ? errorDe(base, 'una-de-mas', { hacenFalta: hacenFalta + 1 })
      : errorDe(base, 'se-deja-a-alguien-fuera', { hacenFalta: hacenFalta - 1 })],
    pista: `Cuenta de ${cabe} en ${cabe} hasta llegar a ${total} o pasarte.`,
    // Si sale justo, se parte de una menos: con todas, el texto diría la respuesta («En 2 bolsas
    // hay 4 molletes») y la pregunta («¿a cuántos no les llega?») se contestaría con un cero.
    masPequeno: justo
      ? { texto: `En ${tantos(llenas - 1, n)} hay ${(llenas - 1) * cabe} ${n.cosas}. ¿A ${n.cuantasCosas} ${n.quienes} no les llega?`, solucion: { faltan: cabe }, unidad: n.quienes }
      : { texto: `En ${tantos(llenas, n)} hay ${llenas * cabe} ${n.cosas}. ¿A ${n.cuantasCosas} ${n.quienes} no les llega?`, solucion: { faltan: sobran }, unidad: n.quienes },
  };
}

/**
 * Si la respuesta dada es uno de los errores conocidos, devuelve su código y su pista, con los
 * números de lo que dijo el niño. Se miran por orden los errores de la cuenta. Dos se reconocen
 * también cuando no son letra por letra la respuesta apuntada: una bolsa llena de más con
 * cualquier resto, y cualquier resto con el que todavía se llena otra bolsa.
 */
export function reconocerError(cuenta, dada) {
  if (!dada || typeof dada !== 'object') return null;
  if (Object.keys(cuenta.solucion).every((id) => dada[id] === cuenta.solucion[id])) return null;
  for (const { codigo } of cuenta.errores) {
    if (ES_EL_ERROR[codigo](cuenta, dada)) return { codigo, pista: PISTAS[codigo](cuenta, dada) };
  }
  return null;
}

/** Los números que el niño ve o escribe en una cuenta: el total, lo que cabe y su respuesta. */
const numerosDe = (cuenta) => [cuenta.datos.total, cuenta.datos.cabe, ...Object.values(cuenta.solucion)];

/**
 * Dice si «otra» vale como gemela de «cuenta» (sección 03, apartado 2.5 y ficha 3.15): el mismo
 * escalón, la misma pregunta (la variante) y el mismo lugar, sin repetir ningún número de la
 * primera. Si en la fallada sobraba algo, en la gemela también: lo da la variante.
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
      ...(cuenta.recorte ?? {}),
    });
    if (esGemela(cuenta, otra)) return otra;
  }
  throw new Error(`${destreza}: no sale una gemela de ${cuenta.id}`);
}

// Los tres ejemplos del mapa de destrezas: dónde pasan, sus números y sus pasos.
const EJEMPLOS = Object.freeze({
  1: {
    // En el escalón 1 se responde llenando bolsas: el ejemplo las llena, no escribe una división.
    variante: 'exacto', lugar: 'panaderia', cabe: 6, llenas: 4, sobran: 0,
    pasos: ['Lleno una bolsa con 6 molletes. Y otra, y otra.', 'Voy contando lo que meto: 6, 12, 18, 24.', 'Ya no queda ninguno: son 4 bolsas llenas.', 'La prueba: 4 × 6 = 24.'],
    respuesta: '4 bolsas',
  },
  2: {
    variante: 'llenas-y-sobran', lugar: 'panaderia', cabe: 4, llenas: 7, sobran: 2,
    pasos: ['Busco en la tabla del 4 sin pasarme de 30.', '7 × 4 = 28 y 8 × 4 = 32, que se pasa.', 'De 28 a 30 van 2: sobran 2 molletes.', 'Son 7 bolsas llenas. La prueba: 7 × 4 + 2 = 30.'],
    respuesta: '7 bolsas llenas y sobran 2 molletes',
  },
  3: {
    variante: 'hace-falta-una-mas', lugar: 'papeleria', cabe: 12, llenas: 2, sobran: 1,
    pasos: ['Con 2 cajas hay 2 × 12 = 24 lápices.', '24 no llega para 25: falta 1.', 'Con 3 cajas hay 3 × 12 = 36, y llega.', 'Hacen falta 3 cajas.'],
    respuesta: '3 cajas',
  },
});

// El segundo ejemplo de cada escalón, con otros números: sale cuando la cuenta de delante es
// la del primero (o da su misma respuesta), para que «Enséñame uno» no la enseñe resuelta.
const OTROS_EJEMPLOS = Object.freeze({
  1: {
    variante: 'exacto', lugar: 'panaderia', cabe: 5, llenas: 3, sobran: 0,
    pasos: ['Lleno una bolsa con 5 molletes. Y otra, y otra.', 'Voy contando lo que meto: 5, 10, 15.', 'Ya no queda ninguno: son 3 bolsas llenas.', 'La prueba: 3 × 5 = 15.'],
    respuesta: '3 bolsas',
  },
  2: {
    variante: 'llenas-y-sobran', lugar: 'panaderia', cabe: 6, llenas: 3, sobran: 4,
    pasos: ['Busco en la tabla del 6 sin pasarme de 22.', '3 × 6 = 18 y 4 × 6 = 24, que se pasa.', 'De 18 a 22 van 4: sobran 4 molletes.', 'Son 3 bolsas llenas. La prueba: 3 × 6 + 4 = 22.'],
    respuesta: '3 bolsas llenas y sobran 4 molletes',
  },
  3: {
    variante: 'hace-falta-una-mas', lugar: 'papeleria', cabe: 10, llenas: 3, sobran: 2,
    pasos: ['Con 3 cajas hay 3 × 10 = 30 lápices.', '30 no llega para 32: faltan 2.', 'Con 4 cajas hay 4 × 10 = 40, y llega.', 'Hacen falta 4 cajas.'],
    respuesta: '4 cajas',
  },
});

// El mapa trae un ejemplo por escalón, y el del escalón 3 es de «hace falta una más» (se
// redondea hacia arriba). Pero en ese escalón hay otras dos preguntas: a «¿cuántas bolsas
// llenas puedes vender y cuántos sobran?» ese ejemplo le enseñaría a contar la que no se llena,
// que es justo su error típico; y a un reparto que sale justo, a poner una de más. Cada
// variante tiene aquí su ejemplo (y un segundo, por si el primero es la cuenta de delante).
const EJEMPLOS_DE_VARIANTE = Object.freeze({
  3: {
    'llenas-y-sobran': [
      {
        variante: 'llenas-y-sobran', lugar: 'panaderia', cabe: 4, llenas: 7, sobran: 2,
        pasos: ['Busco en la tabla del 4 sin pasarme de 30.', '7 × 4 = 28 y 8 × 4 = 32, que se pasa.', 'De 28 a 30 van 2: sobran 2 molletes.', 'Son 7 bolsas llenas. La prueba: 7 × 4 + 2 = 30.'],
        respuesta: '7 bolsas llenas y sobran 2 molletes',
      },
      {
        variante: 'llenas-y-sobran', lugar: 'panaderia', cabe: 6, llenas: 3, sobran: 4,
        pasos: ['Busco en la tabla del 6 sin pasarme de 22.', '3 × 6 = 18 y 4 × 6 = 24, que se pasa.', 'De 18 a 22 van 4: sobran 4 molletes.', 'Son 3 bolsas llenas. La prueba: 3 × 6 + 4 = 22.'],
        respuesta: '3 bolsas llenas y sobran 4 molletes',
      },
    ],
    'sale-justo': [
      {
        variante: 'sale-justo', lugar: 'papeleria', cabe: 6, llenas: 4, sobran: 0,
        pasos: ['Cuento de 6 en 6 hasta llegar a 24.', 'Voy diciendo: 6, 12, 18, 24.', 'Con 4 cajas hay justo 24 lápices: nadie se queda sin lápiz.', 'Hacen falta 4 cajas.'],
        respuesta: '4 cajas',
      },
      {
        variante: 'sale-justo', lugar: 'papeleria', cabe: 5, llenas: 3, sobran: 0,
        pasos: ['Cuento de 5 en 5 hasta llegar a 15.', 'Voy diciendo: 5, 10, 15.', 'Con 3 cajas hay justo 15 lápices: nadie se queda sin lápiz.', 'Hacen falta 3 cajas.'],
        respuesta: '3 cajas',
      },
    ],
  },
});

// Terceros ejemplos, con cajas pequeñas y pocas bolsas llenas: para cuando la cuenta de delante
// se pidió con recorte (sin cajas de 12, 5 bolsas llenas como mucho) y los otros dos no valen
// (se pasan del recorte o son la cuenta de delante). De «llenas-y-sobran» hay dos, con
// respuestas distintas entre sí y de la del 22 en bolsas de 6: con el recorte del piloto
// siempre queda alguno que no es la cuenta de delante ni da su misma respuesta.
const EJEMPLOS_DE_SOBRA = Object.freeze({
  'hace-falta-una-mas': [
    {
      variante: 'hace-falta-una-mas', lugar: 'papeleria', cabe: 5, llenas: 4, sobran: 2,
      pasos: ['Con 4 cajas hay 4 × 5 = 20 lápices.', '20 no llega para 22: faltan 2.', 'Con 5 cajas hay 5 × 5 = 25, y llega.', 'Hacen falta 5 cajas.'],
      respuesta: '5 cajas',
    },
  ],
  'llenas-y-sobran': [
    {
      variante: 'llenas-y-sobran', lugar: 'panaderia', cabe: 4, llenas: 4, sobran: 1,
      pasos: ['Busco en la tabla del 4 sin pasarme de 17.', '4 × 4 = 16 y 5 × 4 = 20, que se pasa.', 'De 16 a 17 va 1: sobra 1 mollete.', 'Son 4 bolsas llenas. La prueba: 4 × 4 + 1 = 17.'],
      respuesta: '4 bolsas llenas y sobra 1 mollete',
    },
    {
      variante: 'llenas-y-sobran', lugar: 'panaderia', cabe: 5, llenas: 4, sobran: 3,
      pasos: ['Busco en la tabla del 5 sin pasarme de 23.', '4 × 5 = 20 y 5 × 5 = 25, que se pasa.', 'De 20 a 23 van 3: sobran 3 molletes.', 'Son 4 bolsas llenas. La prueba: 4 × 5 + 3 = 23.'],
      respuesta: '4 bolsas llenas y sobran 3 molletes',
    },
  ],
});

/** Dice si un ejemplo enseñaría resuelta la cuenta de delante: los mismos números o la misma respuesta. */
function coincideCon(elegido, cuenta) {
  if (!cuenta || !cuenta.datos) return false;
  const total = elegido.llenas * elegido.cabe + elegido.sobran;
  if (cuenta.datos.total === total && cuenta.datos.cabe === elegido.cabe) return true;
  const delEjemplo = fabricar({ semilla: 0, escalon: cuenta.escalon, variante: elegido.variante, lugar: elegido.lugar, sinContar: false, cabe: elegido.cabe, llenas: elegido.llenas, sobran: elegido.sobran }).solucion;
  const claves = Object.keys(cuenta.solucion ?? {});
  return claves.length > 0 && claves.every((id) => cuenta.solucion[id] === delEjemplo[id]);
}

/**
 * El ejemplo resuelto de «Enséñame uno», paso a paso, en estilo tradicional y con los números
 * del mapa de destrezas. El enunciado lo escribe el mismo programa que escribe las cuentas.
 * «cuenta» es la que el niño tiene delante: si el ejemplo del mapa es esa misma (o da su misma
 * respuesta), sale el segundo ejemplo, con otros números. El ejemplo es siempre de OTRA cuenta.
 */
export function ejemplo(escalon, cuenta = null) {
  const delMapa = Number.isInteger(escalon) ? EJEMPLOS[escalon] : null;
  if (!delMapa) throw new RangeError(`Escalón desconocido: ${escalon}`);
  // Si la cuenta de delante es de una variante con ejemplo propio, sale el de SU pregunta.
  let lista = (cuenta && EJEMPLOS_DE_VARIANTE[escalon]?.[cuenta.variante]) || [delMapa, OTROS_EJEMPLOS[escalon]];
  // Si la cuenta de delante se pidió con recorte (sin cajas de 12, pocas bolsas llenas), el
  // ejemplo tampoco se sale de él: a «7 alumnos y bolsas de 2» no se le enseña «cajas de 12».
  const recorte = cuenta?.recorte ?? {};
  const cabeEnElRecorte = (ej) => (recorte.cabeMaximo == null || ej.cabe <= recorte.cabeMaximo) && (recorte.llenasMaximo == null || ej.llenas <= recorte.llenasMaximo);
  const deSobra = EJEMPLOS_DE_SOBRA[lista[0].variante] ?? [];
  if (lista.some((ej) => !cabeEnElRecorte(ej))) {
    const sinSalirse = [...lista, ...deSobra].filter((ej) => cabeEnElRecorte(ej));
    if (sinSalirse.length > 0) lista = sinSalirse;
  }
  // Nunca la cuenta de delante ni su misma respuesta: antes que eso, uno de sobra, aunque se
  // salga del recorte. Solo si todos coincidieran (no pasa con los de aquí) sale el último.
  const elegido = lista.find((ej) => !coincideCon(ej, cuenta))
    ?? [...deSobra, delMapa, OTROS_EJEMPLOS[escalon]].find((ej) => ej.variante === lista[0].variante && !coincideCon(ej, cuenta))
    ?? lista[lista.length - 1];
  const { variante, lugar, cabe, llenas, sobran, pasos, respuesta } = elegido;
  const hecha = fabricar({ semilla: 0, escalon, variante, lugar, sinContar: false, cabe, llenas, sobran });
  return { estilo: 'tradicional', texto: hecha.texto, dibujo: hecha.dibujo, pasos: [...pasos], solucion: hecha.solucion, respuesta };
}
