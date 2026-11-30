// actividades/generadores/calculo/sumar-y-restar-de-cabeza-hasta-100.js
// Generador de «Sumar y restar de cabeza hasta 100» (sección 03, ficha 3.7).
// Una destreza, un archivo. No toca la pantalla, ni el reloj, ni el azar del navegador.
//
// DUEÑO Y MOTIVO. Esta destreza sale en la ronda de obra («Échale una mano a Reme»): la cuenta
// es de Reme, que alicata una pared, y va desnuda, con su signo («82 − 35»), porque la ronda
// «no finge ser otra cosa» (concepto, apartado 3). Su material son los azulejos: tiras de
// diez y sueltos. Las pistas hablan de tiras y de sueltos, no de un método de cálculo.
import { crearAzar, semillaDe } from '../../../nucleo/azar.js';

export const destreza = 'sumar-y-restar-de-cabeza-hasta-100'; // el mismo id que en datos/mapa-destrezas.json
export const version = 2; // sube si cambian los números que salen de una misma semilla

/** Los lugares donde sale. «obra» es la ronda de obra. El Aula, que el mapa también le da, no está en el prototipo. */
export const lugares = Object.freeze(['obra']);

/**
 * Qué variantes hay en cada escalón. La gemela de una cuenta es de su misma variante:
 * la misma operación y, si pedía pasar de decena, pasando de decena también.
 */
export const variantes = Object.freeze({
  1: Object.freeze(['suma-sin-pasar-de-decena', 'resta-sin-pasar-de-decena']),
  2: Object.freeze(['suma-pasando-de-decena', 'resta-pasando-de-decena']),
  3: Object.freeze(['suma-pasando-de-decena', 'resta-pasando-de-decena', 'suma-sin-pasar-de-decena', 'resta-sin-pasar-de-decena']),
});

/** Las dos variantes del escalón 3 que pide la medalla de oro (sección 03, apartado 2.7). */
export const variantesDelOro = Object.freeze(['suma-pasando-de-decena', 'resta-pasando-de-decena']);

// En el escalón 3, tres de cada cuatro cuentas piden pasar de decena (supuesto de la ficha).
const SORTEO_DE_VARIANTE = Object.freeze({
  1: variantes[1],
  2: variantes[2],
  3: Object.freeze([
    'suma-pasando-de-decena', 'suma-pasando-de-decena', 'suma-pasando-de-decena',
    'resta-pasando-de-decena', 'resta-pasando-de-decena', 'resta-pasando-de-decena',
    'suma-sin-pasar-de-decena', 'resta-sin-pasar-de-decena',
  ]),
});

/** Los errores que este generador sabe reconocer, con una pista que vale para cualquier cuenta. */
export const errores = Object.freeze({
  'la-decena-se-queda': 'Al pasar por la decena, la decena cambia. Ve por paradas.',
  'da-la-vuelta-a-las-unidades': 'A pocos sueltos no se les quitan muchos. Ve por paradas.',
});

const SUMA = '+';
const RESTA = '−';

// Todas las cuentas que pueden salir, por escalón y variante. Se calculan una vez.
const guardadas = new Map();

/**
 * Las cuentas posibles de un escalón y una variante, como parejas [primero, segundo].
 * Son las reglas de la ficha 3.7:
 *   Escalón 1  Uno de dos cifras (del 11 al 89) y otro de una (del 1 al 9), sin pasar de
 *              decena y sin ceros, ni en los datos ni en el resultado.
 *   Escalón 2  Uno de dos cifras y otro de una (del 2 al 9), pasando de decena. No se llega
 *              justo a la decena (38 + 2), y no salen las restas en las que las unidades de
 *              abajo llevan 5 más que las de arriba (61 − 6): ahí chocarían los dos errores.
 *   Escalón 3  Dos números de dos cifras sin ceros; el primero no pasa de 89. La suma no pasa
 *              de 100 y sus unidades no suman justo 10. En la resta quedan 11 o más, las
 *              unidades no son iguales y vale el mismo descarte del escalón 2 (61 − 26).
 */
export function cuentasPosibles(escalon, variante) {
  if (!variantes[escalon] || !variantes[escalon].includes(variante)) {
    throw new RangeError(`La variante «${variante}» no es del escalón ${escalon}`);
  }
  const clave = `${escalon}:${variante}`;
  if (guardadas.has(clave)) return guardadas.get(clave);
  const esSuma = variante.startsWith('suma');
  const pasando = variante.endsWith('-pasando-de-decena');
  const lista = [];
  for (let decenas = 1; decenas <= 8; decenas += 1) {
    for (let unidades = 1; unidades <= 9; unidades += 1) {
      const primero = decenas * 10 + unidades;
      const segundos = escalon === 3 ? deDosCifrasSinCeros() : deUnaCifra(escalon === 1 ? 1 : 2);
      for (const segundo of segundos) {
        const sueltos = segundo % 10; // las unidades del segundo número
        if (esSuma) {
          const juntos = unidades + sueltos;
          if (juntos === 10 || (juntos > 10) !== pasando) continue;
          if (primero + segundo > (escalon === 3 ? 100 : 98)) continue;
        } else {
          if (sueltos === unidades || (sueltos > unidades) !== pasando) continue;
          if (pasando && sueltos - unidades === 5) continue;
          if (escalon === 3 && primero - segundo < 11) continue;
        }
        lista.push(Object.freeze([primero, segundo]));
      }
    }
  }
  guardadas.set(clave, Object.freeze(lista));
  return guardadas.get(clave);
}

function deUnaCifra(desde) {
  const lista = [];
  for (let n = desde; n <= 9; n += 1) lista.push(n);
  return lista;
}

function deDosCifrasSinCeros() {
  const lista = [];
  for (let d = 1; d <= 9; d += 1) for (let u = 1; u <= 9; u += 1) lista.push(d * 10 + u);
  return lista;
}

/** El segundo camino: la cuenta hecha por trozos, primero las decenas del segundo y después sus unidades. */
function porTrozos(primero, segundo, esSuma) {
  const decenas = segundo - (segundo % 10);
  const sueltos = segundo % 10;
  return esSuma ? primero + decenas + sueltos : primero - decenas - sueltos;
}

/**
 * Fabrica una cuenta.
 *   semilla    número entero: con la misma semilla sale la misma cuenta
 *   escalon    1, 2 o 3
 *   variante   una de las de «variantes[escalon]»; si no se dice, se sortea
 *   lugar      uno de «lugares»
 *   sinContar  no cambia nada: esta destreza no tiene dibujo que se pueda contar
 */
export function generar({ semilla, escalon, variante = null, lugar = 'obra', sinContar = false }) {
  if (!variantes[escalon]) throw new RangeError(`Escalón desconocido: ${escalon}`);
  if (!lugares.includes(lugar)) throw new RangeError(`Esta destreza no sale en «${lugar}»`);
  const azar = crearAzar(semilla);
  // La variante se sortea siempre, aunque venga dicha: así, con la variante que salió y la
  // misma semilla, se vuelve a fabricar la misma cuenta.
  const sorteada = azar.elegir(SORTEO_DE_VARIANTE[escalon]);
  const v = variante ?? sorteada;
  if (!variantes[escalon].includes(v)) throw new RangeError(`La variante «${v}» no es del escalón ${escalon}`);
  const esSuma = v.startsWith('suma');
  const pasando = v.endsWith('-pasando-de-decena');
  const posibles = cuentasPosibles(escalon, v);
  let a;
  let b;
  if (escalon === 1) {
    // En el escalón 1 se sortea primero el número pequeño y después el grande. Sorteando entre
    // todas las parejas, «sin pasar de decena» deja muchas más con un 1 (61 + 1, 75 − 1) que con
    // un 8: casi una de cada cuatro cuentas era de sumar o quitar 1. Así cada número pequeño
    // sale las mismas veces.
    const pequeno = azar.elegir([...new Set(posibles.map(([, segundo]) => segundo))]);
    [a, b] = azar.elegir(posibles.filter(([, segundo]) => segundo === pequeno));
  } else {
    [a, b] = azar.elegir(posibles);
  }

  // La respuesta, por dos caminos que no comparten pasos, y la operación contraria.
  const resultado = esSuma ? a + b : a - b;
  const contraria = esSuma ? resultado - b : resultado + b;
  if (porTrozos(a, b, esSuma) !== resultado || contraria !== a) {
    throw new Error(`${destreza}: ${a} ${esSuma ? SUMA : RESTA} ${b} no da lo mismo por los dos caminos`);
  }

  const cuenta = {
    id: `${destreza}:${escalon}:${v}:${semilla}`, destreza, version, escalon, variante: v, semilla, lugar, sinContar: Boolean(sinContar),
    quien: 'reme',
    datos: { primero: a, segundo: b, operacion: esSuma ? 'suma' : 'resta', pasando },
    texto: { situacion: [], pregunta: `${a} ${esSuma ? SUMA : RESTA} ${b}` },
    dibujo: null,
    responder: { forma: 'teclear-numero', casillas: [{ id: 'resultado', unidad: '' }] },
    solucion: { resultado },
    comprobacion: esSuma ? `${resultado} − ${b} = ${a}` : `${resultado} + ${b} = ${a}`,
    errores: [],
  };
  cuenta.errores = erroresDe(cuenta).map((e) => ({ respuesta: { resultado: e.valor }, codigo: e.codigo }));
  cuenta.pista = pistaGeneral(cuenta);
  cuenta.masPequeno = masPequenoDe(cuenta);
  return cuenta;
}

/**
 * Los errores de la ficha con el número que daría cada uno. Los dos salen solo cuando hay que
 * pasar de decena, y por los descartes de «cuentasPosibles» nunca dan el mismo número.
 */
function erroresDe(cuenta) {
  const { primero: a, segundo: b, operacion, pasando } = cuenta.datos;
  if (!pasando) return [];
  const resultado = cuenta.solucion.resultado;
  if (operacion === 'suma') return [{ codigo: 'la-decena-se-queda', valor: resultado - 10 }];
  // Dar la vuelta: se restan las decenas y, en las unidades, se quita la pequeña de la grande.
  const decenas = Math.floor(a / 10) - Math.floor(b / 10);
  const laVuelta = decenas * 10 + ((b % 10) - (a % 10));
  return [
    { codigo: 'la-decena-se-queda', valor: resultado + 10 },
    { codigo: 'da-la-vuelta-a-las-unidades', valor: laVuelta },
  ];
}

/** La decena por la que pasa la cuenta de una cifra: de 38 a 40 al sumar, de 43 a 40 al quitar. */
const paradaDe = (a, operacion) => (operacion === 'suma' ? a - (a % 10) + 10 : a - (a % 10));

/** La pista de siempre: una sola frase, que no da el resultado. */
function pistaGeneral(cuenta) {
  const { primero: a, operacion, pasando } = cuenta.datos;
  if (cuenta.escalon === 3) return 'Ve por partes: primero las tiras de diez, luego los sueltos.';
  if (pasando) return `Ve por paradas: de ${a} a ${paradaDe(a, operacion)}, y lo que queda.`;
  return operacion === 'suma' ? 'Junta los sueltos: las tiras de diez no cambian.' : 'Quita solo sueltos: las tiras de diez no cambian.';
}

/**
 * La pista de un error con los números de esa cuenta. Dice el error y, después, el MISMO camino
 * que el problema pequeño que sale con ella (decisión 8 de Pablo, 30-11: uno solo en los dos
 * sitios): por paradas en el escalón 2 y por partes en el 3. Antes, «da la vuelta a las
 * unidades» decía «Abre una tira de diez» (otro camino) mientras el problema pequeño iba por
 * paradas («¿Cuánto hay que quitarle a 43 para bajar a 40?») o por partes («A 82 quítale primero 30»).
 */
function pistaDe(codigo, cuenta) {
  const { primero: a, segundo: b, operacion } = cuenta.datos;
  if (codigo === 'da-la-vuelta-a-las-unidades') {
    const arriba = a % 10;
    const abajo = b % 10;
    const error = arriba === 1
      ? `A 1 suelto no se le pueden quitar ${abajo}.`
      : `A ${arriba} sueltos no se les pueden quitar ${abajo}.`;
    return `${error} ${caminoDe(cuenta)}`;
  }
  return `Al pasar por la decena, la decena cambia. ${caminoDe(cuenta)}`;
}

/** El camino de las pistas de error, el mismo de su problema pequeño: por partes o por paradas. */
function caminoDe(cuenta) {
  const { primero: a, operacion } = cuenta.datos;
  if (cuenta.escalon === 3) return 'Ve por partes: tiras de diez y sueltos.';
  return `Ve por paradas: de ${a} a ${paradaDe(a, operacion)}, y lo que queda.`;
}

/** El problema más pequeño en que se convierte un error: el primer paso de esa misma cuenta. */
function masPequenoDe(cuenta) {
  const { primero: a, segundo: b, operacion, pasando } = cuenta.datos;
  const esSuma = operacion === 'suma';
  if (cuenta.escalon === 3) {
    const decenas = b - (b % 10);
    return esSuma
      ? { texto: `A ${a} súmale primero ${decenas}. ¿Cuánto da?`, solucion: { da: a + decenas }, unidad: '' }
      : { texto: `A ${a} quítale primero ${decenas}. ¿Cuánto queda?`, solucion: { queda: a - decenas }, unidad: '' };
  }
  if (pasando) {
    const parada = paradaDe(a, operacion);
    return esSuma
      ? { texto: `¿Cuánto le falta a ${a} para llegar a ${parada}?`, solucion: { falta: parada - a }, unidad: '' }
      : { texto: `¿Cuánto hay que quitarle a ${a} para bajar a ${parada}?`, solucion: { quitas: a - parada }, unidad: '' };
  }
  const sueltos = a % 10;
  return esSuma
    ? { texto: `Mira solo los sueltos: ${sueltos} y ${b}. ¿Cuántos son?`, solucion: { son: sueltos + b }, unidad: '' }
    : { texto: `Mira solo los sueltos: a ${sueltos} quítale ${b}. ¿Cuántos quedan?`, solucion: { quedan: sueltos - b }, unidad: '' };
}

/**
 * Si la respuesta dada es uno de los errores conocidos, devuelve su código y su pista.
 * Primero se mira el primer error de la ficha y después el segundo.
 */
export function reconocerError(cuenta, dada) {
  const x = dada?.resultado;
  if (!Number.isInteger(x) || x === cuenta.solucion.resultado) return null;
  const visto = erroresDe(cuenta).find((e) => e.valor === x);
  return visto ? { codigo: visto.codigo, pista: pistaDe(visto.codigo, cuenta) } : null;
}

/** Dice si «otra» vale como gemela de «cuenta»: la misma forma, sin repetir ningún número. */
function esGemela(cuenta, otra) {
  const numeros = (c) => [c.datos.primero, c.datos.segundo, c.solucion.resultado];
  return otra.escalon === cuenta.escalon && otra.variante === cuenta.variante
    && numeros(otra).every((n) => !numeros(cuenta).includes(n));
}

/**
 * La cuenta gemela, para cuando se falla dos veces: la misma operación y, si pedía pasar de
 * decena, también pasando de decena, con otras cifras. No repite ningún número de la fallada
 * y su respuesta es distinta. «semilla» deja pedir otra gemela distinta de la misma cuenta.
 * (En la ronda de obra no hay revancha: la gemela se guarda para abrir la ronda siguiente.)
 */
export function gemela(cuenta, semilla = cuenta.semilla) {
  for (let intento = 0; intento < 500; intento += 1) {
    const otra = generar({
      semilla: semillaDe(semilla, 'gemela', intento), escalon: cuenta.escalon, variante: cuenta.variante, lugar: cuenta.lugar, sinContar: cuenta.sinContar,
    });
    if (esGemela(cuenta, otra)) return otra;
  }
  throw new Error(`${destreza}: no sale una gemela de ${cuenta.id}`);
}

// Dos ejemplos por escalón: el del mapa de destrezas y otro con otros números, para cuando la
// cuenta de delante es justo la del primero. «numeros» son sus dos números.
// DE CABEZA (decisión 10 de Pablo, 30-11): la destreza es «sumar y restar de cabeza hasta 100»,
// así que sus ejemplos descomponen en tiras de diez y sueltos, como las pistas y los problemas
// pequeños: solo sueltos en el escalón 1, por paradas en el 2 y por partes en el 3. Ni columna
// ni «me llevo una». Del mapa siguen el enunciado, la respuesta y la última línea («38 + 7 = 45.»),
// que es lo único que el mapa escribe; los pasos de antes, en columna, eran de este archivo.
const EJEMPLOS = Object.freeze({
  1: [
    { numeros: [56, 3], pregunta: '56 + 3', pasos: ['Junto solo sueltos: 6 y 3 son 9.', 'Las 5 tiras de diez no cambian.', '56 + 3 = 59.'], resultado: 59 },
    { numeros: [42, 5], pregunta: '42 + 5', pasos: ['Junto solo sueltos: 2 y 5 son 7.', 'Las 4 tiras de diez no cambian.', '42 + 5 = 47.'], resultado: 47 },
  ],
  2: [
    { numeros: [38, 7], pregunta: '38 + 7', pasos: ['Voy por paradas: de 38 a 40 sumo 2.', 'De los 7 quedan 5 por sumar: de 40 a 45.', '38 + 7 = 45.'], resultado: 45 },
    { numeros: [56, 8], pregunta: '56 + 8', pasos: ['Voy por paradas: de 56 a 60 sumo 4.', 'De los 8 quedan 4 por sumar: de 60 a 64.', '56 + 8 = 64.'], resultado: 64 },
  ],
  3: [
    { numeros: [82, 35], pregunta: '82 − 35', pasos: ['Primero las tiras de diez: 82 − 30 = 52.', 'Luego los sueltos: 52 − 5 = 47.', '82 − 35 = 47.'], resultado: 47 },
    { numeros: [73, 28], pregunta: '73 − 28', pasos: ['Primero las tiras de diez: 73 − 20 = 53.', 'Luego los sueltos: 53 − 8 = 45.', '73 − 28 = 45.'], resultado: 45 },
  ],
});

// El mapa trae un ejemplo por escalón: una suma en el 1 y en el 2, y una resta en el 3. A una
// resta no se le enseña una suma, ni al revés: aquí están los de la OTRA operación de cada
// escalón (dos, por si el primero es la cuenta de delante). Van de cabeza, como los de arriba.
const EJEMPLOS_DE_LA_OTRA = Object.freeze({
  1: {
    operacion: 'resta',
    lista: [
      { numeros: [57, 4], pregunta: '57 − 4', pasos: ['Quito solo sueltos: a 7 le quito 4 y quedan 3.', 'Las 5 tiras de diez no cambian.', '57 − 4 = 53.'], resultado: 53 },
      { numeros: [68, 5], pregunta: '68 − 5', pasos: ['Quito solo sueltos: a 8 le quito 5 y quedan 3.', 'Las 6 tiras de diez no cambian.', '68 − 5 = 63.'], resultado: 63 },
    ],
  },
  2: {
    operacion: 'resta',
    lista: [
      { numeros: [43, 6], pregunta: '43 − 6', pasos: ['Voy por paradas: de 43 a 40 quito 3.', 'De los 6 quedan 3 por quitar: de 40 a 37.', '43 − 6 = 37.'], resultado: 37 },
      { numeros: [72, 5], pregunta: '72 − 5', pasos: ['Voy por paradas: de 72 a 70 quito 2.', 'De los 5 quedan 3 por quitar: de 70 a 67.', '72 − 5 = 67.'], resultado: 67 },
    ],
  },
  3: {
    operacion: 'suma',
    lista: [
      { numeros: [47, 25], pregunta: '47 + 25', pasos: ['Primero las tiras de diez: 47 + 20 = 67.', 'Luego los sueltos: 67 + 5 = 72.', '47 + 25 = 72.'], resultado: 72 },
      { numeros: [36, 48], pregunta: '36 + 48', pasos: ['Primero las tiras de diez: 36 + 40 = 76.', 'Luego los sueltos: 76 + 8 = 84.', '36 + 48 = 84.'], resultado: 84 },
    ],
  },
});

/**
 * El ejemplo resuelto de «Enséñame uno», paso a paso, de cabeza y con los números del mapa.
 * «cuenta» es la que el niño tiene delante: si es de la otra operación, sale un
 * ejemplo de la suya; y si es la del ejemplo (los mismos dos números o el mismo resultado), sale
 * el otro. El ejemplo es siempre de OTRA cuenta y de la MISMA operación.
 */
export function ejemplo(escalon, cuenta = null) {
  const delMapa = Number.isInteger(escalon) ? EJEMPLOS[escalon] : null;
  if (!delMapa) throw new RangeError(`Escalón desconocido: ${escalon}`);
  const otra = EJEMPLOS_DE_LA_OTRA[escalon];
  const lista = cuenta && cuenta.datos && cuenta.datos.operacion === otra.operacion ? otra.lista : delMapa;
  const coincide = (ej) => Boolean(cuenta && cuenta.datos && cuenta.solucion)
    && ((cuenta.datos.primero === ej.numeros[0] && cuenta.datos.segundo === ej.numeros[1]) || cuenta.solucion.resultado === ej.resultado);
  const elegido = coincide(lista[0]) ? lista[1] : lista[0];
  return {
    // Todos de cabeza (decisión 10): solo sueltos, por paradas o por partes, como las pistas.
    estilo: 'de-cabeza',
    texto: { situacion: [], pregunta: elegido.pregunta },
    pasos: [...elegido.pasos],
    solucion: { resultado: elegido.resultado },
    respuesta: String(elegido.resultado),
  };
}
