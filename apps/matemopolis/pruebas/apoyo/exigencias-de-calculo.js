// pruebas/apoyo/exigencias-de-calculo.js
// Lo que comparten las pruebas de los generadores que se responden tecleando un número
// (las dos de tablas y la de sumar y restar de cabeza): las exigencias del apartado 5.4 de
// diseno/08-tecnica.md que se comprueban igual en cualquier cuenta, y las herramientas para
// leer un enunciado «como lo lee un niño» y calcular la respuesta por otro camino.
// No es un archivo de pruebas: «node --test» no lo ejecuta.

import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import * as teclear from '../../actividades/respuestas/teclear-numero.js';

export const JUEGO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

/** Las semillas por escalón y lugar que pide la tarea 4 del plan. */
export const SEMILLAS = 5000;

/** Los lugares del mapa de destrezas que el prototipo no tiene (apartado 4.3 del plan). */
export const LUGARES_QUE_NO_HAY = Object.freeze(['aula', 'comedor']);

/**
 * Carga un generador. Para ensayar las pruebas con una copia estropeada a propósito:
 *   CARPETA_DE_GENERADORES=/otra/carpeta node --test pruebas/generador-…test.js
 * (la copia tiene que conservar el camino hasta nucleo/azar.js).
 */
export async function cargarGenerador(rutaDentroDeGeneradores) {
  const carpeta = process.env.CARPETA_DE_GENERADORES || join(JUEGO, 'actividades', 'generadores');
  const archivo = join(carpeta, rutaDentroDeGeneradores);
  assert.ok(existsSync(archivo), `no existe el generador ${archivo}`);
  return import(pathToFileURL(archivo).href);
}

const mapa = JSON.parse(readFileSync(join(JUEGO, 'datos', 'mapa-destrezas.json'), 'utf8'));

/** La ficha de una destreza en datos/mapa-destrezas.json. */
export function destrezaDelMapa(id) {
  const destreza = mapa.destrezas.find((d) => d.id === id);
  assert.ok(destreza, `el mapa de destrezas no trae «${id}»`);
  return destreza;
}

// ---------------------------------------------------------------------------------------------
// Leer un texto como lo lee un niño
// ---------------------------------------------------------------------------------------------

/** Cuenta las palabras como datos/textos-calle-1.json: todo trozo con una letra o una cifra. */
export function palabras(texto) {
  return texto.split(/\s+/).filter((trozo) => /[\p{L}\p{N}]/u.test(trozo)).length;
}

/** Parte un texto en frases: cada punto, interrogación o exclamación cierra una. */
export function frasesDe(texto) {
  return texto.split(/(?<=[.?!])\s+/).filter((frase) => frase.trim() !== '');
}

/** Los números que se leen en un texto, en su orden. */
export function numerosDe(texto) {
  return (texto.match(/\d+/g) ?? []).map(Number);
}

/** El tope de la consigna: frases de doce palabras como mucho, para niños de 8 años. */
export const PALABRAS_POR_FRASE = 12;

/** Exige que un texto tenga como mucho «cuantas» frases y que ninguna pase de doce palabras. */
export function exigirFrasesCortas(texto, cuantas, etiqueta) {
  assert.equal(typeof texto, 'string', `${etiqueta}: no es un texto`);
  assert.ok(texto.trim() !== '', `${etiqueta}: está vacío`);
  const frases = frasesDe(texto);
  assert.ok(frases.length <= cuantas, `${etiqueta}: tiene ${frases.length} frases y caben ${cuantas}: «${texto}»`);
  for (const frase of frases) {
    assert.ok(palabras(frase) <= PALABRAS_POR_FRASE, `${etiqueta}: «${frase}» tiene ${palabras(frase)} palabras`);
  }
}

// Las palabras y los signos que anuncian la operación (datos/textos-calle-1.json, «nadie_anuncia_la_operacion»).
const ANUNCIAN = [
  /\b(sum[aáeo]\w*|rest[aáeo]\w*|multiplic\w*|divid\w*|divi[ds]i\w*|veces)\b/i,
  /[+−×÷=*/]/,
  /\d\s*-\s*\d/,
  /\d+ (por|entre) \d+/i,
];

/** Dice si un texto anuncia la operación. Solo la ronda de obra puede. */
export function anunciaLaOperacion(texto) {
  return ANUNCIAN.some((patron) => patron.test(texto));
}

// ---------------------------------------------------------------------------------------------
// Una calculadora pequeña, para comprobar las cuentas que vienen escritas como texto
// ---------------------------------------------------------------------------------------------

/** Calcula «5 + 5 + 5», «9 × 5», «45 ÷ 5» o «2*5»: primero multiplicar y dividir, después sumar y restar. */
export function calcular(expresion) {
  const trozos = expresion.replace(/\s+/g, '').match(/\d+|[+\-−×*÷/]/g);
  assert.ok(trozos && trozos.join('') === expresion.replace(/\s+/g, ''), `no sé calcular «${expresion}»`);
  const sumandos = [];
  let signo = 1;
  let producto = null;
  let pendiente = null;
  for (const trozo of trozos) {
    if (/^\d+$/.test(trozo)) {
      const n = Number(trozo);
      if (producto === null) producto = n;
      else if (pendiente === '×') producto *= n;
      else {
        assert.equal(producto % n, 0, `«${expresion}» no da un número entero`);
        producto /= n;
      }
      pendiente = null;
    } else if (trozo === '×' || trozo === '*') pendiente = '×';
    else if (trozo === '÷' || trozo === '/') pendiente = '÷';
    else {
      assert.notEqual(producto, null, `«${expresion}» empieza por un signo`);
      sumandos.push(signo * producto);
      producto = null;
      signo = trozo === '+' ? 1 : -1;
    }
  }
  assert.ok(producto !== null && pendiente === null, `«${expresion}» está a medias`);
  sumandos.push(signo * producto);
  return sumandos.reduce((a, b) => a + b, 0);
}

/**
 * Comprueba una igualdad escrita («5 + 5 = 10», o varias separadas por punto y coma) y
 * devuelve todos los números que salen en ella. Falla si algún lado no da lo mismo que el otro.
 */
export function exigirIgualdad(texto, etiqueta) {
  for (const igualdad of texto.replace(/\.$/, '').split(';')) {
    const lados = igualdad.split('=');
    assert.equal(lados.length, 2, `${etiqueta}: «${igualdad}» no es una igualdad`);
    assert.equal(calcular(lados[0]), calcular(lados[1]), `${etiqueta}: «${igualdad.trim()}» no es verdad`);
  }
  return numerosDe(texto);
}

// ---------------------------------------------------------------------------------------------
// Las exigencias que se comprueban igual en cualquier cuenta
// ---------------------------------------------------------------------------------------------

/** Recorre una cuenta y devuelve todos sus números y todos sus textos, estén donde estén. */
function numerosYTextos(valor, camino = '', hallados = { numeros: [], textos: [] }) {
  if (typeof valor === 'number') hallados.numeros.push([camino, valor]);
  else if (typeof valor === 'string') hallados.textos.push([camino, valor]);
  else if (valor && typeof valor === 'object') {
    for (const [clave, dentro] of Object.entries(valor)) numerosYTextos(dentro, camino ? `${camino}.${clave}` : clave, hallados);
  }
  return hallados;
}

const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Las exigencias 1, 3, 4, 6 y 7 del apartado 5.4, más la forma del contrato del apartado 5.2.
 * Las que dependen de la destreza (la 2, la 5, la 8 y la 9) las pone la prueba de cada una.
 *   modulo   el generador
 *   cuenta   lo que devolvió «generar»
 *   pedido   lo que se le pidió: { semilla, escalon, lugar, sinContar, variante }
 */
export function exigenciasDeSiempre(modulo, cuenta, pedido) {
  const donde = `${cuenta.id} (${pedido.lugar})`;

  // Contrato: el id lleva destreza, escalón, variante y semilla.
  assert.equal(cuenta.id, `${modulo.destreza}:${pedido.escalon}:${cuenta.variante}:${pedido.semilla}`, donde);
  assert.equal(cuenta.destreza, modulo.destreza, donde);
  assert.equal(cuenta.version, modulo.version, donde);
  assert.equal(cuenta.escalon, pedido.escalon, donde);
  assert.equal(cuenta.lugar, pedido.lugar, donde);
  assert.equal(cuenta.semilla, pedido.semilla, donde);

  // 1. Con la misma semilla sale la misma cuenta. Y con lo que dice su id se vuelve a fabricar.
  assert.deepEqual(modulo.generar({ ...pedido }), cuenta, `${donde}: con la misma semilla sale otra cuenta`);
  assert.deepEqual(
    modulo.generar({ semilla: cuenta.semilla, escalon: cuenta.escalon, variante: cuenta.variante, lugar: cuenta.lugar, sinContar: cuenta.sinContar }), cuenta,
    `${donde}: con la variante y la semilla de su id no se vuelve a fabricar`,
  );

  // 3. Ningún número pasa de 9 999 ni lleva decimales. Tampoco hay negativos.
  const { numeros, textos } = numerosYTextos(cuenta);
  for (const [camino, n] of numeros) {
    if (camino === 'semilla') continue;
    assert.ok(Number.isInteger(n) && n >= 0 && n <= 9999, `${donde}: «${camino}» vale ${n}`);
  }
  for (const [camino, texto] of textos) {
    if (camino === 'id') continue;
    assert.doesNotMatch(texto, /\d[.,]\d/, `${donde}: «${camino}» lleva un número con coma o punto: ${texto}`);
    for (const n of numerosDe(texto)) assert.ok(n <= 9999, `${donde}: «${camino}» lleva el número ${n}`);
    assert.doesNotMatch(texto, /undefined|null|NaN|\[object/, `${donde}: «${camino}» está mal relleno: ${texto}`);
  }

  // 4. Leer no puede ser la barrera: tres frases y 30 palabras entre la situación y la pregunta.
  const { situacion, pregunta } = cuenta.texto;
  assert.ok(Array.isArray(situacion) && situacion.length <= 2, `${donde}: la situación tiene más de dos frases`);
  const enunciado = [...situacion, pregunta].join(' ');
  exigirFrasesCortas(enunciado, 3, `${donde}, enunciado`);
  assert.ok(palabras(enunciado) <= 30, `${donde}: el enunciado tiene ${palabras(enunciado)} palabras: ${enunciado}`);
  for (const frase of situacion) assert.equal(frasesDe(frase).length, 1, `${donde}: «${frase}» no es una sola frase`);

  // 6. Las casillas de la respuesta son las de la solución. Y se responde tecleando un número.
  assert.equal(cuenta.responder.forma, 'teclear-numero', donde);
  assert.deepEqual(cuenta.responder.casillas.map((c) => c.id), Object.keys(cuenta.solucion), `${donde}: las casillas no son las de la solución`);
  for (const casilla of cuenta.responder.casillas) assert.equal(typeof casilla.unidad, 'string', `${donde}: la casilla «${casilla.id}» no dice su unidad`);
  const tecleada = teclear.gestosPara(cuenta, cuenta.solucion).reduce(teclear.aplicar, teclear.nueva(cuenta));
  assert.equal(teclear.lista(tecleada), true, donde);
  assert.deepEqual(teclear.corregir(cuenta, teclear.leer(tecleada)), { bien: true, motivo: null, casillas: [] }, `${donde}: tecleando la solución no da «bien»`);

  // 7. Los errores típicos: dos como mucho, distintos entre sí y de la solución, sin negativos,
  //    y cada uno con su pista.
  assert.ok(Array.isArray(cuenta.errores) && cuenta.errores.length <= 2, `${donde}: trae más de dos errores`);
  cuenta.errores.forEach((error, i) => {
    assert.deepEqual(Object.keys(error.respuesta), Object.keys(cuenta.solucion), `${donde}: el error «${error.codigo}» no tiene las casillas de la solución`);
    for (const valor of Object.values(error.respuesta)) assert.ok(Number.isInteger(valor) && valor >= 0, `${donde}: el error «${error.codigo}» vale ${valor}`);
    assert.ok(!igual(error.respuesta, cuenta.solucion), `${donde}: el error «${error.codigo}» es la solución`);
    for (const otro of cuenta.errores.slice(0, i)) {
      assert.ok(!igual(error.respuesta, otro.respuesta), `${donde}: dos errores dan lo mismo`);
      assert.notEqual(error.codigo, otro.codigo, `${donde}: el error «${error.codigo}» sale dos veces`);
    }
    assert.equal(typeof modulo.errores[error.codigo], 'string', `${donde}: el error «${error.codigo}» no está en el catálogo`);
    const visto = modulo.reconocerError(cuenta, error.respuesta);
    assert.ok(visto, `${donde}: el generador no reconoce su propio error «${error.codigo}»`);
    assert.equal(visto.codigo, error.codigo, `${donde}: el error «${error.codigo}» se reconoce como «${visto.codigo}»`);
    exigirFrasesCortas(visto.pista, 2, `${donde}, pista de «${error.codigo}»`);
    const mala = teclear.gestosPara(cuenta, error.respuesta).reduce(teclear.aplicar, teclear.nueva(cuenta));
    assert.equal(teclear.corregir(cuenta, teclear.leer(mala)).bien, false, `${donde}: el error «${error.codigo}» se da por bueno`);
  });
  assert.equal(modulo.reconocerError(cuenta, cuenta.solucion), null, `${donde}: la solución se reconoce como error`);

  // La pista de siempre: una sola frase, que no da el resultado.
  exigirFrasesCortas(cuenta.pista, 1, `${donde}, pista`);
  const datosDelEnunciado = numerosDe(enunciado);
  const noDaElResultado = (texto, que) => {
    for (const buena of Object.values(cuenta.solucion)) {
      if (datosDelEnunciado.includes(buena)) continue; // ese número ya está a la vista
      assert.ok(!numerosDe(texto).includes(buena), `${donde}: ${que} da el resultado: ${texto}`);
    }
  };
  noDaElResultado(cuenta.pista, 'la pista');
  for (const error of cuenta.errores) noDaElResultado(modulo.reconocerError(cuenta, error.respuesta).pista, `la pista de «${error.codigo}»`);

  // La comprobación es una igualdad verdadera en la que sale la respuesta.
  const enLaComprobacion = exigirIgualdad(cuenta.comprobacion, `${donde}, comprobación`);
  for (const buena of Object.values(cuenta.solucion)) assert.ok(enLaComprobacion.includes(buena), `${donde}: en la comprobación no sale la respuesta`);

  // El problema más pequeño: una o dos preguntas cortas, con su solución casilla por casilla.
  assert.ok(cuenta.masPequeno && typeof cuenta.masPequeno.solucion === 'object', `${donde}: no trae problema más pequeño`);
  exigirFrasesCortas(cuenta.masPequeno.texto, 2, `${donde}, problema más pequeño`);
  assert.match(cuenta.masPequeno.texto, /\?$/, `${donde}: el problema más pequeño no acaba en pregunta`);
  assert.equal(Object.keys(cuenta.masPequeno.solucion).length, 1, `${donde}: el problema más pequeño tiene más de una casilla`);
  const pequena = teclear.cuentaDelProblemaPequeno(cuenta);
  const dicha = teclear.gestosPara(pequena, pequena.solucion).reduce(teclear.aplicar, teclear.nueva(pequena));
  assert.equal(teclear.corregir(pequena, teclear.leer(dicha)).bien, true, `${donde}: el problema más pequeño no se puede responder tecleando`);
}

/**
 * Exigencia 9, primera mitad: el ejemplo resuelto coincide, palabra por palabra y número por
 * número, con el del mapa de destrezas. Va en estilo tradicional (o en el que se diga: «sumar y
 * restar de cabeza» va de cabeza, decisión 10 de Pablo) y sus cuentas son verdad.
 */
export function exigirEjemploDelMapa(modulo, { estilo = 'tradicional' } = {}) {
  const destreza = destrezaDelMapa(modulo.destreza);
  assert.deepEqual(Object.keys(modulo.variantes).map(Number), destreza.escalones.map((e) => e.n), 'los escalones del generador no son los del mapa');
  for (const escalon of destreza.escalones) {
    const donde = `ejemplo del escalón ${escalon.n}`;
    const ejemplo = modulo.ejemplo(escalon.n);
    assert.equal(ejemplo.estilo, estilo, donde);
    // Palabra por palabra: el enunciado y la respuesta son los del mapa.
    assert.equal([...ejemplo.texto.situacion, ejemplo.texto.pregunta].join(' '), escalon.ejemplo.enunciado, `${donde}: el enunciado no es el del mapa`);
    assert.equal(ejemplo.respuesta, escalon.ejemplo.respuesta, `${donde}: la respuesta no es la del mapa`);
    assert.ok(ejemplo.pasos.includes(escalon.ejemplo.resolucion), `${donde}: entre los pasos no está la resolución del mapa («${escalon.ejemplo.resolucion}»)`);
    // Número por número: la solución es el número de la respuesta del mapa…
    const valores = Object.values(ejemplo.solucion);
    assert.equal(valores.length, 1, donde);
    assert.equal(valores[0], numerosDe(escalon.ejemplo.respuesta)[0], `${donde}: la solución no es el número del mapa`);
    // …y sale de las cuentas con las que el mapa la comprueba, que son verdad.
    for (const cuenta of escalon.comprobacion) {
      const numeros = exigirIgualdad(cuenta, `${donde}, comprobación del mapa`);
      assert.ok(numeros.includes(valores[0]), `${donde}: «${cuenta}» no habla de la solución`);
    }
    // Las igualdades escritas en los pasos son verdad.
    assert.ok(ejemplo.pasos.length >= 2, `${donde}: no va paso a paso`);
    for (const paso of ejemplo.pasos) {
      exigirFrasesCortas(paso, 1, `${donde}, paso`);
      if (/^[\d\s+−×÷=;.]+$/.test(paso)) exigirIgualdad(paso, `${donde}, paso «${paso}»`);
    }
  }
  assert.throws(() => modulo.ejemplo(4), RangeError);
}

/**
 * Exigencia 9, segunda mitad: los lugares del generador son los del mapa de destrezas,
 * quitando los que el prototipo no tiene. «esperados» son los del apartado 4.3 del plan.
 */
export function exigirLugaresDelMapa(modulo, esperados, rutaDentroDeGeneradores) {
  const destreza = destrezaDelMapa(modulo.destreza);
  assert.deepEqual([...modulo.lugares], esperados, 'los lugares no son los del apartado 4.3 del plan');
  for (const lugar of modulo.lugares) assert.ok(destreza.lugares.includes(lugar), `el mapa no pone esta destreza en «${lugar}»`);
  const faltan = destreza.lugares.filter((lugar) => !modulo.lugares.includes(lugar));
  for (const lugar of faltan) assert.ok(LUGARES_QUE_NO_HAY.includes(lugar), `el mapa pone esta destreza en «${lugar}» y el generador no`);
  assert.equal(`actividades/generadores/${rutaDentroDeGeneradores}`, destreza.generador, 'el generador no está donde dice el mapa');
  assert.ok([destreza.respuesta, ...destreza.respuestas_alternativas].includes('teclear-numero'), 'el mapa no deja responder esta destreza tecleando');
}

/** Lo que se le exige a «generar» cuando se le pide algo que no puede dar. */
export function exigirQueSeNiega(modulo) {
  const lugar = modulo.lugares[0];
  assert.throws(() => modulo.generar({ semilla: 1, escalon: 4, lugar }), RangeError, 'acepta un escalón que no existe');
  assert.throws(() => modulo.generar({ semilla: 1, escalon: 0, lugar }), RangeError);
  for (const fuera of ['aula', 'huerto', 'comedor', 'mapa', 'plaza']) {
    if (!modulo.lugares.includes(fuera)) assert.throws(() => modulo.generar({ semilla: 1, escalon: 1, lugar: fuera }), RangeError, `acepta el lugar «${fuera}»`);
  }
  assert.throws(() => modulo.generar({ semilla: 1, escalon: 1, lugar, variante: 'inventada' }), RangeError, 'acepta una variante inventada');
  const soloDelTres = modulo.variantes[3].find((v) => !modulo.variantes[1].includes(v));
  if (soloDelTres) assert.throws(() => modulo.generar({ semilla: 1, escalon: 1, lugar, variante: soloDelTres }), RangeError, 'acepta una variante de otro escalón');
  assert.throws(() => modulo.generar({ semilla: 1.5, escalon: 1, lugar }), 'acepta una semilla con decimales');
  assert.throws(() => modulo.generar({ escalon: 1, lugar }), 'fabrica una cuenta sin semilla');
}

/** Las semillas de una tanda: las 5 000 primeras, con unas pocas enormes entre ellas. */
export function semillasDeLaTanda(cuantas = SEMILLAS) {
  const raras = [0, 2147483647, 4294967295, 839201, 20261129];
  return Array.from({ length: cuantas }, (_, i) => (i < raras.length ? raras[i] : i));
}
