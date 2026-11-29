// pruebas/apoyo/exigencias-de-bandejas.js
// Lo que comparten las pruebas de los dos generadores que se responden llenando bandejas
// («filas-por-columnas» y «repartir-en-cajas-con-resto»): las exigencias del apartado 5.4 de
// diseno/08-tecnica.md que se comprueban igual en cualquier cuenta, y lo que hace falta para
// leer un enunciado como lo lee un niño.
// No es un archivo de pruebas: «node --test» no lo ejecuta.

import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { semillaDe } from '../../nucleo/azar.js';
import * as teclear from '../../actividades/respuestas/teclear-numero.js';
import * as marcar from '../../actividades/respuestas/marcar-dibujo.js';
import { prepararBandejas, dibujarBandejas } from '../../actividades/visuales/bandejas.js';

export const JUEGO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

/** Las semillas por escalón y lugar que pide la tarea 4 del plan. */
export const SEMILLAS = 5000;

export const FORMAS = Object.freeze({ 'teclear-numero': teclear, 'marcar-dibujo': marcar });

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
export function fichaDelMapa(id) {
  const ficha = mapa.destrezas.find((d) => d.id === id);
  assert.ok(ficha, `el mapa de destrezas no trae «${id}»`);
  return ficha;
}

/** Un lugar de datos/mapa-destrezas.json, con su capítulo. */
export function lugarDelMapa(id) {
  return mapa.lugares.find((l) => l.id === id) ?? null;
}

/**
 * Las semillas de una tanda: las 4 000 primeras son pequeñas (0, 1, 2…) y las demás, grandes y
 * desperdigadas, como las que dará el hilo de la jornada. Son siempre las mismas.
 */
export function semillasDeLaTanda(cuantas = SEMILLAS) {
  return Array.from({ length: cuantas }, (_, i) => (i < Math.floor(cuantas * 0.8) ? i : semillaDe(20261129, 'tanda', i)));
}

// ---------------------------------------------------------------------------------------------
// Leer un texto como lo lee un niño
// ---------------------------------------------------------------------------------------------

/** Cuenta las palabras como datos/textos-calle-1.json: todo trozo con una letra o una cifra. */
export function palabras(texto) {
  return texto.split(/\s+/).filter((trozo) => /[\p{L}\p{N}]/u.test(trozo)).length;
}

/** Parte un texto en frases: las cierra un punto, una interrogación, una exclamación o unos puntos suspensivos. */
export function frasesDe(texto) {
  return texto.split(/(?<=[.?!…])\s+/).filter((frase) => frase.trim() !== '');
}

/** Los números que se leen en un texto, en su orden. */
export function numerosDe(texto) {
  return (texto.match(/\d+/g) ?? []).map(Number);
}

/** El tope de la consigna: frases de doce palabras como mucho, para niños de 8 años. */
export const PALABRAS_POR_FRASE = 12;

// Las palabras y los signos que anuncian la operación (datos/textos-calle-1.json, «nadie_anuncia_la_operacion»).
const ANUNCIAN = [
  /(^|[^\p{L}])(sum(a|as|an|ar|o|amos|ando)|rest(a|as|an|ar|o|amos|ando)|multiplic\p{L}*|divid\p{L}*|divisi\p{L}*|veces)(?=$|[^\p{L}])/iu,
  /[+−×÷=*/]/,
  /\d+ (por|entre) \d+/i,
];

/** Dice qué anuncia la operación en un texto, o null si nada. */
export function anunciaLaOperacion(texto) {
  for (const patron of ANUNCIAN) {
    const visto = patron.exec(texto);
    if (visto) return visto[0].trim();
  }
  return null;
}

// Concordancias que no pueden salir nunca: «¿cuántas bancos?», «1 cajas», «una bancal».
const DISCORDANCIAS = [
  /\bcuántas (molletes|lápices|azulejos|asientos|alumnos|bancales|bancos)\b/i,
  /\bcuántos (lechugas|filas|bolsas|cajas)\b/i,
  /\buna (bancal|banco|mollete|lápiz|azulejo|asiento|alumno)\b/i,
  /\bun (fila|bolsa|caja|lechuga)\b/i,
  /\blas (bancales|bancos|molletes|lápices|azulejos|asientos|alumnos)\b/i,
  /\blos (filas|bolsas|cajas|lechugas)\b/i,
  /\b(bancales|bancos) (llenas|tapadas|iguales y tapadas)\b/i,
  /\b(filas|bolsas|cajas) (llenos|tapados)\b/i,
  /(^|\D)1 (filas|bancales|bolsas|cajas|bancos|molletes|lápices|azulejos|asientos|alumnos|lechugas)\b/i,
  /(^|\D)([02-9]|\d{2,}) (fila|bancal|bolsa|caja|banco|mollete|lápiz|azulejo|asiento|alumno|lechuga)\b/i,
];

/** Los textos de una cuenta que lee el niño, cada uno con su nombre. */
export function textosParaNinos(cuenta) {
  const textos = cuenta.texto.situacion.map((frase, i) => ({ que: `situación ${i + 1}`, texto: frase }));
  textos.push({ que: 'pregunta', texto: cuenta.texto.pregunta });
  textos.push({ que: 'pista', texto: cuenta.pista });
  for (const error of cuenta.errores) textos.push({ que: `pista de «${error.codigo}»`, texto: error.pista });
  textos.push({ que: 'problema más pequeño', texto: cuenta.masPequeno.texto });
  return textos;
}

/** El enunciado entero, como se lee: la situación y la pregunta. */
export const enunciadoDe = (cuenta) => [...cuenta.texto.situacion, cuenta.texto.pregunta].join(' ');

// ---------------------------------------------------------------------------------------------
// Calcular por otro camino lo que va escrito
// ---------------------------------------------------------------------------------------------

/** Calcula «7 × 4 + 2» con la multiplicación y la división por delante, sin usar «eval». */
export function calcular(expresion) {
  const sumandos = expresion.split('+').map((sumando) => {
    const trozos = sumando.split(/([×÷])/).map((t) => t.trim());
    let valor = Number(trozos[0]);
    for (let i = 1; i < trozos.length; i += 2) {
      const numero = Number(trozos[i + 1]);
      valor = trozos[i] === '×' ? valor * numero : valor / numero;
    }
    return valor;
  });
  return sumandos.reduce((a, b) => a + b, 0);
}

/** Exige que todas las igualdades escritas en un texto («7 × 4 + 2 = 30») sean verdad. Devuelve cuántas ha visto. */
export function exigirIgualdades(texto, etiqueta) {
  const igualdades = [...texto.matchAll(/(\d+(?: [+×÷] \d+)+) = (\d+)/g)];
  for (const [entera, izquierda, derecha] of igualdades) {
    assert.equal(calcular(izquierda), Number(derecha), `${etiqueta}: «${entera}» no es verdad`);
  }
  return igualdades.length;
}

// ---------------------------------------------------------------------------------------------
// Las exigencias que se comprueban igual en cualquier cuenta
// ---------------------------------------------------------------------------------------------

function exigirNumerosDelJuego(dato, ruta, etiqueta) {
  if (typeof dato === 'number') {
    assert.ok(Number.isInteger(dato) && dato >= 0 && dato <= 9999, `${etiqueta}: el número ${dato} de «${ruta}» no es un entero de 0 a 9 999`);
  } else if (typeof dato === 'string') {
    assert.doesNotMatch(dato, /\d[.,]\d/, `${etiqueta}: «${ruta}» lleva decimales: ${dato}`);
    assert.doesNotMatch(dato, /undefined|NaN|null|\[object/, `${etiqueta}: «${ruta}» lleva un hueco sin rellenar: ${dato}`);
    for (const n of numerosDe(dato)) assert.ok(n <= 9999, `${etiqueta}: «${ruta}» lleva el número ${n}`);
  } else if (Array.isArray(dato)) {
    dato.forEach((d, i) => exigirNumerosDelJuego(d, `${ruta}[${i}]`, etiqueta));
  } else if (dato && typeof dato === 'object') {
    for (const [clave, valor] of Object.entries(dato)) {
      if (ruta === '' && (clave === 'semilla' || clave === 'id')) continue; // la semilla no es un número del juego
      exigirNumerosDelJuego(valor, ruta ? `${ruta}.${clave}` : clave, etiqueta);
    }
  } else {
    assert.ok(dato === null || typeof dato === 'boolean', `${etiqueta}: «${ruta}» lleva algo que no es un dato: ${typeof dato}`);
  }
}

/**
 * Las exigencias 1, 3, 4, 6 y 7 del apartado 5.4, y la parte de la 8 que toca a una sola cuenta.
 * «pedido» es lo que se le pasó a «generar»: { semilla, escalon, variante, lugar, sinContar }.
 */
export function exigenciasDeSiempre(modulo, cuenta, pedido) {
  const etiqueta = `${cuenta.id} (${pedido.lugar}${pedido.sinContar ? ', sin contar' : ''})`;

  // 1. Con la misma semilla sale la misma cuenta, y con lo que lleva escrito se vuelve a fabricar.
  assert.deepEqual(modulo.generar({ ...pedido }), cuenta, `${etiqueta}: con la misma semilla sale otra cuenta`);
  const { semilla, escalon, variante, lugar, sinContar } = cuenta;
  assert.deepEqual(modulo.generar({ semilla, escalon, variante, lugar, sinContar }), cuenta, `${etiqueta}: con sus propios campos no se vuelve a fabricar`);
  assert.equal(cuenta.id, `${modulo.destreza}:${pedido.escalon}:${cuenta.variante}:${pedido.semilla}`, `${etiqueta}: el id no dice destreza, escalón, variante y semilla`);
  assert.equal(cuenta.destreza, modulo.destreza);
  assert.equal(cuenta.version, modulo.version);
  assert.equal(cuenta.escalon, pedido.escalon);
  assert.equal(cuenta.lugar, pedido.lugar);
  assert.equal(cuenta.semilla, pedido.semilla);
  assert.equal(cuenta.sinContar, Boolean(pedido.sinContar));
  assert.deepEqual(JSON.parse(JSON.stringify(cuenta)), cuenta, `${etiqueta}: la cuenta no se puede guardar como texto`);

  // 8 (una cuenta). La variante es del escalón y, si se pidió, es la pedida.
  assert.ok(modulo.variantes[pedido.escalon].includes(cuenta.variante), `${etiqueta}: la variante «${cuenta.variante}» no es de su escalón`);
  if (pedido.variante) assert.equal(cuenta.variante, pedido.variante, `${etiqueta}: no respeta la variante pedida`);

  // 3. Ningún número pasa de 9 999 ni lleva decimales.
  exigirNumerosDelJuego(cuenta, '', etiqueta);

  // 4. Leer no puede ser la barrera: tres frases y 30 palabras como mucho entre la situación y
  //    la pregunta, y ninguna frase de más de doce palabras, tampoco en las pistas.
  assert.ok(Array.isArray(cuenta.texto.situacion) && cuenta.texto.situacion.length >= 1 && cuenta.texto.situacion.length <= 2, `${etiqueta}: la situación tiene que ser una o dos frases`);
  const frasesDelEnunciado = [...cuenta.texto.situacion, cuenta.texto.pregunta].flatMap(frasesDe);
  assert.ok(frasesDelEnunciado.length <= 3, `${etiqueta}: el enunciado tiene ${frasesDelEnunciado.length} frases: «${enunciadoDe(cuenta)}»`);
  assert.ok(palabras(enunciadoDe(cuenta)) <= 30, `${etiqueta}: el enunciado tiene ${palabras(enunciadoDe(cuenta))} palabras`);
  assert.match(cuenta.texto.pregunta, /^¿.+\?$/, `${etiqueta}: la pregunta no es una pregunta`);
  for (const { que, texto } of textosParaNinos(cuenta)) {
    assert.ok(typeof texto === 'string' && texto.trim() === texto && texto !== '', `${etiqueta}: ${que} está vacío o tiene espacios de más`);
    assert.doesNotMatch(texto, / {2}/, `${etiqueta}: ${que} tiene dos espacios seguidos`);
    assert.match(texto, /^[¿\p{Lu}\d]/u, `${etiqueta}: ${que} no empieza con mayúscula: «${texto}»`);
    assert.match(texto, /[.?…]$/, `${etiqueta}: ${que} no acaba en punto ni en interrogación: «${texto}»`);
    for (const frase of frasesDe(texto)) {
      assert.ok(palabras(frase) <= PALABRAS_POR_FRASE, `${etiqueta}: ${que}: «${frase}» tiene ${palabras(frase)} palabras`);
    }
    assert.equal(anunciaLaOperacion(texto), null, `${etiqueta}: ${que} anuncia la operación: «${texto}»`);
    for (const patron of DISCORDANCIAS) assert.doesNotMatch(texto, patron, `${etiqueta}: ${que} no concuerda: «${texto}»`);
  }
  // La pista es una sola frase y no da el resultado: no trae ningún número que no esté ya en el enunciado.
  assert.equal(frasesDe(cuenta.pista).length, 1, `${etiqueta}: la pista no es una sola frase: «${cuenta.pista}»`);
  const leidos = numerosDe(enunciadoDe(cuenta));
  for (const n of numerosDe(cuenta.pista)) assert.ok(leidos.includes(n), `${etiqueta}: la pista trae un número nuevo, el ${n}: «${cuenta.pista}»`);
  assert.ok(frasesDe(cuenta.masPequeno.texto).length <= 2, `${etiqueta}: el problema más pequeño tiene más de dos frases`);

  // 6. Las casillas de la respuesta son las de la solución, y la forma es una de las dos del prototipo.
  const forma = FORMAS[cuenta.responder.forma];
  assert.ok(forma, `${etiqueta}: forma de responder desconocida «${cuenta.responder.forma}»`);
  assert.deepEqual(cuenta.responder.casillas.map((c) => c.id), Object.keys(cuenta.solucion), `${etiqueta}: las casillas no son las de la solución`);
  for (const casilla of cuenta.responder.casillas) assert.equal(typeof casilla.unidad, 'string', `${etiqueta}: la casilla «${casilla.id}» no tiene unidad`);
  if (cuenta.responder.forma === 'marcar-dibujo') assert.ok(cuenta.dibujo, `${etiqueta}: se responde en el dibujo y no hay dibujo`);
  assert.ok(typeof cuenta.comprobacion === 'string' && exigirIgualdades(cuenta.comprobacion, `${etiqueta}: la comprobación`) >= 1, `${etiqueta}: la comprobación no trae ninguna cuenta`);

  // 7. Los errores típicos son como mucho dos, distintos entre sí y de la solución, sin números
  //    negativos, y cada uno tiene su pista.
  assert.ok(Array.isArray(cuenta.errores) && cuenta.errores.length <= 2, `${etiqueta}: trae más de dos errores típicos`);
  const vistas = new Set([JSON.stringify(cuenta.solucion)]);
  for (const error of cuenta.errores) {
    assert.deepEqual(Object.keys(error.respuesta), Object.keys(cuenta.solucion), `${etiqueta}: el error «${error.codigo}» no tiene las casillas de la solución`);
    for (const valor of Object.values(error.respuesta)) assert.ok(Number.isInteger(valor) && valor >= 0, `${etiqueta}: el error «${error.codigo}» lleva ${valor}`);
    const escrita = JSON.stringify(error.respuesta);
    assert.ok(!vistas.has(escrita), `${etiqueta}: el error «${error.codigo}» repite la solución o el otro error`);
    vistas.add(escrita);
    assert.ok(typeof modulo.errores[error.codigo] === 'string' && modulo.errores[error.codigo] !== '', `${etiqueta}: el error «${error.codigo}» no está en el catálogo con su pista`);
    const reconocido = modulo.reconocerError(cuenta, error.respuesta);
    assert.ok(reconocido, `${etiqueta}: el generador no reconoce su propio error «${error.codigo}»`);
    assert.equal(reconocido.codigo, error.codigo, `${etiqueta}: el error «${error.codigo}» se reconoce como otro`);
    assert.equal(reconocido.pista, error.pista, `${etiqueta}: la pista reconocida de «${error.codigo}» no es la de la cuenta`);
    assert.equal(forma.corregir(cuenta, error.respuesta).bien, false, `${etiqueta}: el error «${error.codigo}» se da por bueno`);
  }
  assert.equal(modulo.reconocerError(cuenta, cuenta.solucion), null, `${etiqueta}: la solución se reconoce como un error`);
  assert.equal(modulo.reconocerError(cuenta, {}), null, `${etiqueta}: una respuesta vacía se reconoce como un error`);
  assert.deepEqual(forma.corregir(cuenta, cuenta.solucion), { bien: true, motivo: null, casillas: [] }, `${etiqueta}: la solución no se da por buena`);

  // El problema más pequeño: una pregunta con una sola casilla, que se puede teclear.
  const claves = Object.keys(cuenta.masPequeno.solucion);
  assert.equal(claves.length, 1, `${etiqueta}: el problema más pequeño no tiene una sola casilla`);
  assert.equal(typeof cuenta.masPequeno.unidad, 'string', `${etiqueta}: el problema más pequeño no dice su unidad`);

  // El dibujo, si lo hay, es de bandejas y cabe en sus topes.
  if (cuenta.dibujo) prepararBandejas(cuenta.dibujo);
  return etiqueta;
}

/** Aplica una lista de gestos desde la respuesta vacía. */
export function responder(forma, cuenta, gestos) {
  let estado = forma.nueva(cuenta);
  for (const gesto of gestos) estado = forma.aplicar(estado, gesto);
  return estado;
}

/**
 * La cuenta, por las formas de responder de verdad: la vacía no se puede confirmar, los gestos
 * de la buena dan «bien», el problema más pequeño se puede teclear y, si el dibujo no deja
 * contar, la respuesta no está a la vista. Es más lento: se pasa a una parte de las semillas.
 */
export function exigirQueSeResponde(cuenta, etiqueta) {
  const forma = FORMAS[cuenta.responder.forma];
  assert.equal(forma.lista(forma.nueva(cuenta)), false, `${etiqueta}: la respuesta vacía se puede confirmar`);
  const buena = responder(forma, cuenta, forma.gestosPara(cuenta, cuenta.solucion));
  assert.equal(forma.lista(buena), true, `${etiqueta}: la buena no se puede confirmar`);
  assert.deepEqual(forma.leer(buena), cuenta.solucion, `${etiqueta}: lo que se lee de la buena no es la solución`);
  for (const error of cuenta.errores) {
    const mala = responder(forma, cuenta, forma.gestosPara(cuenta, error.respuesta));
    assert.equal(forma.lista(mala), true, `${etiqueta}: el error «${error.codigo}» no se puede confirmar`);
    assert.equal(forma.corregir(cuenta, forma.leer(mala)).bien, false, `${etiqueta}: el error «${error.codigo}» se da por bueno`);
  }
  const pequena = teclear.cuentaDelProblemaPequeno(cuenta);
  const dicha = responder(teclear, pequena, teclear.gestosPara(pequena, pequena.solucion));
  assert.equal(teclear.corregir(pequena, teclear.leer(dicha)).bien, true, `${etiqueta}: el problema más pequeño no se puede responder`);
  if (cuenta.dibujo) {
    const d = prepararBandejas(cuenta.dibujo);
    const svg = dibujarBandejas(cuenta.dibujo);
    assert.match(svg, /^<svg /, `${etiqueta}: el dibujo no sale`);
    if (d.tapadas) {
      const aLaVista = (svg.match(/class="bj-cosa"/g) ?? []).length;
      assert.ok(aLaVista <= d.cabe, `${etiqueta}: con el dibujo tapado se ven ${aLaVista} cosas`);
      for (const valor of Object.values(cuenta.solucion)) {
        // La respuesta no está escrita en ningún cartel, salvo que sea un dato del enunciado.
        if (numerosDe(enunciadoDe(cuenta)).includes(valor)) continue;
        assert.doesNotMatch(svg, new RegExp(`>\\s*${valor}\\s*<`), `${etiqueta}: el dibujo tapado lleva escrita la respuesta`);
      }
    }
  }
}

// ---------------------------------------------------------------------------------------------
// Exigencia 9 y lo que rodea a «generar»
// ---------------------------------------------------------------------------------------------

/**
 * Exigencia 9, primera mitad: el ejemplo resuelto de cada escalón coincide, palabra por palabra
 * y número por número, con el del mapa de destrezas; va en estilo tradicional, con pasos cortos
 * y con todas sus cuentas bien hechas; y es una cuenta que el generador sabe fabricar.
 */
export function exigirEjemploDelMapa(modulo, { semillasParaBuscarlo = 20000 } = {}) {
  const ficha = fichaDelMapa(modulo.destreza);
  for (const escalon of [1, 2, 3]) {
    const delMapa = ficha.escalones.find((e) => e.n === escalon).ejemplo;
    const ej = modulo.ejemplo(escalon);
    const etiqueta = `ejemplo del escalón ${escalon}`;
    assert.equal([...ej.texto.situacion, ej.texto.pregunta].join(' '), delMapa.enunciado, `${etiqueta}: el enunciado no es el del mapa`);
    assert.equal(ej.respuesta, delMapa.respuesta, `${etiqueta}: la respuesta no es la del mapa`);
    assert.equal(ej.estilo, 'tradicional', `${etiqueta}: no va en estilo tradicional`);
    // Número por número: los de la respuesta del mapa son los de la solución, y los de su resolución están en los pasos.
    for (const n of numerosDe(delMapa.respuesta)) assert.ok(Object.values(ej.solucion).includes(n), `${etiqueta}: la solución no trae el ${n} del mapa`);
    assert.ok(Object.values(ej.solucion).some((v) => numerosDe(delMapa.respuesta).includes(v)), `${etiqueta}: la solución no es la del mapa`);
    const enLosPasos = numerosDe(ej.pasos.join(' '));
    for (const n of numerosDe(delMapa.resolucion)) assert.ok(enLosPasos.includes(n), `${etiqueta}: los pasos no traen el ${n} de la resolución del mapa`);
    assert.ok(ej.pasos.length >= 2 && ej.pasos.length <= 4, `${etiqueta}: tiene ${ej.pasos.length} pasos`);
    let cuentas = 0;
    for (const paso of ej.pasos) {
      for (const frase of frasesDe(paso)) assert.ok(palabras(frase) <= PALABRAS_POR_FRASE, `${etiqueta}: «${frase}» tiene ${palabras(frase)} palabras`);
      cuentas += exigirIgualdades(paso, etiqueta);
    }
    assert.ok(cuentas >= 1, `${etiqueta}: los pasos no traen ninguna cuenta`);
    // Es una cuenta que el generador sabe fabricar: alguna semilla da ese mismo enunciado.
    const lugar = modulo.lugares.find((l) => {
      for (let semilla = 0; semilla < semillasParaBuscarlo; semilla += 1) {
        const cuenta = modulo.generar({ semilla, escalon, lugar: l });
        if (enunciadoDe(cuenta) === delMapa.enunciado) {
          assert.deepEqual(cuenta.solucion, ej.solucion, `${etiqueta}: el generador le da otra solución`);
          assert.deepEqual(cuenta.texto, ej.texto, `${etiqueta}: el generador lo escribe de otra manera`);
          return true;
        }
      }
      return false;
    });
    assert.ok(lugar, `${etiqueta}: ninguna semilla fabrica «${delMapa.enunciado}»`);
  }
  for (const escalon of [0, 4, '1', null, undefined]) assert.throws(() => modulo.ejemplo(escalon), RangeError, `da un ejemplo del escalón ${escalon}`);
}

/**
 * Exigencia 9, segunda mitad: los lugares del generador son los del mapa. «faltan» son los que
 * el mapa da y el generador todavía no tiene: solo se admiten si son de un capítulo posterior.
 */
export function exigirLugaresDelMapa(modulo, faltan = []) {
  const ficha = fichaDelMapa(modulo.destreza);
  assert.deepEqual([...modulo.lugares].sort(), ficha.lugares.filter((l) => !faltan.includes(l)).sort(), 'los lugares del generador no son los del mapa');
  for (const lugar of faltan) {
    assert.ok(ficha.lugares.includes(lugar), `«${lugar}» no es un lugar de esta destreza en el mapa`);
    assert.ok(lugarDelMapa(lugar)?.capitulo > 1, `«${lugar}» es del capítulo 1: el generador tiene que tener sus palabras`);
  }
  assert.equal(ficha.generador, `actividades/generadores/${ficha.bloque}/${modulo.destreza}.js`, 'el archivo no es el que dice el mapa');
  // Las formas de responder que usa son las que el mapa le da.
  return [ficha.respuesta, ...(ficha.respuestas_alternativas ?? [])];
}

/** El generador se niega a fabricar lo que no es suyo, y lo dice con un RangeError. */
export function exigirQueSeNiega(modulo) {
  const bueno = { semilla: 1, escalon: 1, lugar: modulo.lugares[0] };
  modulo.generar(bueno);
  for (const lugar of ['aula', 'comedor', 'conserjeria', 'obra', 'huerto', 'papeleria', 'tablon', '']) {
    if (modulo.lugares.includes(lugar)) continue;
    assert.throws(() => modulo.generar({ ...bueno, lugar }), RangeError, `fabrica una cuenta en «${lugar}»`);
  }
  for (const escalon of [0, 4, 1.5, '1', '2', '1x', null, undefined]) assert.throws(() => modulo.generar({ ...bueno, escalon }), RangeError, `fabrica una cuenta del escalón ${escalon}`);
  assert.throws(() => modulo.generar({ ...bueno, variante: 'no-existe' }), RangeError);
  for (const escalon of [1, 2, 3]) {
    for (const otro of [1, 2, 3]) {
      for (const variante of modulo.variantes[otro]) {
        if (modulo.variantes[escalon].includes(variante)) continue;
        assert.throws(() => modulo.generar({ ...bueno, escalon, variante }), RangeError, `fabrica en el escalón ${escalon} la variante «${variante}»`);
      }
    }
  }
  for (const semilla of [1.5, '7', null, undefined, NaN]) assert.throws(() => modulo.generar({ ...bueno, semilla }), Error, `fabrica una cuenta con la semilla ${semilla}`);
}

/**
 * La cuenta gemela de la revancha (sección 08, apartado 5.4, y sección 03, apartado 2.5): la
 * misma destreza, el mismo escalón, la misma variante y el mismo lugar, con otra semilla, sin
 * repetir ningún número de los que se leen o se escriben, y con otra respuesta.
 */
export function exigirGemela(modulo, cuenta, etiqueta) {
  const otra = modulo.gemela(cuenta);
  assert.deepEqual(modulo.gemela(cuenta), otra, `${etiqueta}: la gemela no es siempre la misma`);
  assert.equal(modulo.esGemela(cuenta, otra), true, `${etiqueta}: la gemela no pasa su propia regla`);
  for (const campo of ['destreza', 'escalon', 'variante', 'lugar', 'sinContar', 'version']) {
    assert.equal(otra[campo], cuenta[campo], `${etiqueta}: la gemela cambia «${campo}»`);
  }
  assert.notEqual(otra.semilla, cuenta.semilla, `${etiqueta}: la gemela tiene la misma semilla`);
  assert.deepEqual(otra.responder.casillas.map((c) => c.id), cuenta.responder.casillas.map((c) => c.id), `${etiqueta}: la gemela se responde con otras casillas`);
  assert.equal(otra.responder.forma, cuenta.responder.forma, `${etiqueta}: la gemela se responde de otra forma`);
  // Con su propio id se vuelve a fabricar: es una cuenta como las demás.
  assert.deepEqual(modulo.generar({ semilla: otra.semilla, escalon: otra.escalon, variante: otra.variante, lugar: otra.lugar, sinContar: otra.sinContar }), otra);
  const suyos = new Set([...numerosDe(enunciadoDe(cuenta)), ...Object.values(cuenta.solucion)]);
  const nuevos = [...numerosDe(enunciadoDe(otra)), ...Object.values(otra.solucion)];
  for (const n of nuevos) assert.ok(!suyos.has(n), `${etiqueta}: la gemela repite el ${n}: «${enunciadoDe(cuenta)}» y «${enunciadoDe(otra)}»`);
  for (const id of Object.keys(cuenta.solucion)) assert.notEqual(otra.solucion[id], cuenta.solucion[id], `${etiqueta}: la gemela tiene la misma respuesta en «${id}»`);
  return otra;
}
