#!/usr/bin/env node
// Comprueba datos/problemas-tablon.json: las plantillas de problemas escritos del tablón de la plaza,
// para la primera calle en 3.º y en 4.º.
//
// De cada plantilla fabrica casos con números al azar (200 por plantilla y por escalón de tamaño,
// con semilla: siempre salen los mismos). Los tamaños e1, e2 y e3 son los de 3.º; el e4 es el techo
// de 4.º. Comprueba en todos los casos:
//   1. que la respuesta es un número entero y positivo y que nada pasa de los límites del ciclo;
//   2. que la respuesta se confirma por un segundo camino (la relación inversa y el dibujo de barras);
//   3. que el dibujo de barras distractor da otro número;
//   4. que ninguna otra operación, ni otro par de datos, da la misma respuesta;
//   5. que los repartos no tienen doble lectura;
//   6. que el enunciado cabe en tres frases y 30 palabras, con la pregunta aparte;
//   7. que nadie anuncia la operación, que no hay signos ni decimales y que las cuentas no pasan del
//      techo del curso (en 3.º, ni multiplicar ni dividir por dos cifras; en 4.º, multiplicar por dos
//      cifras sí, y dividir solo entre una cifra, entre 10, entre 12 con cociente hasta 10 o entre una
//      decena completa con cociente hasta 9);
//   8. que el atajo de la palabra clave falla donde la plantilla dice que falla
//      (y siempre en las de lenguaje que engaña);
//   9. el dato que sobra, la unidad y la versión dibujada del pedido corto.
// Además comprueba el conjunto (tipos, número de plantillas, gemelas, que cada escalón de cada destreza
// de problemas de las dos listas tenga plantillas) y los pedidos abiertos.
//
// Uso (desde cualquier carpeta):
//   node apps/matemopolis/herramientas/comprobar-problemas.js               comprueba y dice si todo cuadra
//   node apps/matemopolis/herramientas/comprobar-problemas.js --muestra     además enseña un caso de cada plantilla
//   node apps/matemopolis/herramientas/comprobar-problemas.js --muestra=molletes-de-ayer
//   node apps/matemopolis/herramientas/comprobar-problemas.js --tabla       imprime la tabla del documento 03
//   node apps/matemopolis/herramientas/comprobar-problemas.js --tabla-cuarto  la tabla de 4.º del documento 03
//   node apps/matemopolis/herramientas/comprobar-problemas.js --fichas      una línea por plantilla: casos, descartes, rangos
//   node apps/matemopolis/herramientas/comprobar-problemas.js --autoprueba  estropea las plantillas a propósito
//                                                                           y mira si la herramienta lo nota
//   --semilla=20261129   --casos=200   --datos=/ruta/problemas-tablon.json   --mapa=/ruta/mapa-destrezas.json
//
// Sale con código 0 si no hay errores y con código 1 si los hay. Sin dependencias.
//
// «fabricarCaso» es también la implementación de referencia para el generador del juego
// (actividades/generadores/problemas/): mismas reglas de descarte, mismo orden.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const ESCALONES = ['e1', 'e2', 'e3']; // los tamaños de 3.º
const E4 = 'e4'; // el techo de 4.º
/** Los tamaños que tiene una plantilla: los tres de 3.º y, si sale en 4.º, también el e4. */
const tamanosDe = (plantilla) => (plantilla.primera_calle_cuarto ? [...ESCALONES, E4] : ESCALONES);
/** Las destrezas de problemas de la lista de 4.º de la primera calle, sacadas del mapa. */
const problemasDeCuarto = (mapa) => (mapa ? mapa.destrezas.filter((d) => d.primera_calle_cuarto && d.bloque === 'problemas' && d.lugares.includes('tablon')).map((d) => d.id) : []);
/** Las destrezas que en 4.º son previas de 3.º (salen con los números de 3.º). */
const previasDeCuarto = (mapa) => new Set(mapa?.primera_calle_por_curso?.['4']?.previas_de_tercero || []);
const TIPOS_DE_BARRA = ['parte-todo', 'comparacion', 'grupos-iguales'];
const PIEZAS_DE_DIBUJO = ['grupo', 'entra', 'sale', 'repetido', 'cartel', 'interrogante'];
const INTERPRETACIONES = ['exacto', 'llenas-y-sobran', 'hacen-falta'];
const OPERACIONES = ['suma', 'resta', 'multiplicacion', 'division'];
const INTENTOS_POR_CASO = 2000;

// ───────────────────────── Azar con semilla ─────────────────────────

/** Convierte un texto en un número de 32 bits (para sembrar el azar con la semilla y el nombre de la plantilla). */
function semillaDeTexto(texto) {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Azar repetible (mulberry32): con la misma semilla salen siempre los mismos números. */
export function crearAzar(semilla) {
  let a = semilla >>> 0;
  const siguiente = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    entero: (min, max) => min + Math.floor(siguiente() * (max - min + 1)),
    elegir: (lista) => lista[Math.floor(siguiente() * lista.length)],
    moneda: () => siguiente() < 0.5,
  };
}

// ───────────────────────── Fórmulas ─────────────────────────
// Un evaluador pequeño para las fórmulas del archivo de datos: números, nombres de hueco,
// + - * / %, comparaciones, && y ||, paréntesis y las funciones techo, suelo, min y max.

function trocear(texto) {
  const trozos = [];
  const patron = /\s*(\d+|[A-Za-z_áéíóúñ][A-Za-z_áéíóúñ0-9]*|==|!=|<=|>=|&&|\|\||[-+*/%()<>,])/gy;
  let pos = 0;
  while (pos < texto.length) {
    patron.lastIndex = pos;
    const m = patron.exec(texto);
    if (!m) {
      if (texto.slice(pos).trim() === '') break;
      throw new Error(`No entiendo la fórmula «${texto}» a partir de «${texto.slice(pos)}»`);
    }
    trozos.push(m[1]);
    pos = patron.lastIndex;
  }
  return trozos;
}

const FUNCIONES = {
  techo: (x) => Math.ceil(x),
  suelo: (x) => Math.floor(x),
  min: (...xs) => Math.min(...xs),
  max: (...xs) => Math.max(...xs),
};

/** Calcula una fórmula con los valores dados. Devuelve un número o un booleano. */
export function calcular(formula, valores) {
  const t = trocear(String(formula));
  let i = 0;
  const mira = () => t[i];
  const toma = (esperado) => {
    if (esperado !== undefined && t[i] !== esperado) throw new Error(`En «${formula}» esperaba «${esperado}» y hay «${t[i]}»`);
    return t[i++];
  };
  const primario = () => {
    const x = toma();
    if (x === undefined) throw new Error(`La fórmula «${formula}» está incompleta`);
    if (/^\d+$/.test(x)) return Number(x);
    if (x === '(') { const valor = disyuncion(); toma(')'); return valor; }
    if (x === '-') return -primario();
    if (mira() === '(') {
      if (!FUNCIONES[x]) throw new Error(`En «${formula}» no conozco la función «${x}»`);
      toma('(');
      const argumentos = [disyuncion()];
      while (mira() === ',') { toma(','); argumentos.push(disyuncion()); }
      toma(')');
      return FUNCIONES[x](...argumentos);
    }
    if (!(x in valores)) throw new Error(`En «${formula}» no conozco «${x}»`);
    return valores[x];
  };
  const producto = () => {
    let valor = primario();
    while (['*', '/', '%'].includes(mira())) {
      const op = toma();
      const otro = primario();
      valor = op === '*' ? valor * otro : op === '/' ? valor / otro : valor % otro;
    }
    return valor;
  };
  const suma = () => {
    let valor = producto();
    while (['+', '-'].includes(mira())) {
      const op = toma();
      const otro = producto();
      valor = op === '+' ? valor + otro : valor - otro;
    }
    return valor;
  };
  const comparacion = () => {
    const a = suma();
    if (['==', '!=', '<=', '>=', '<', '>'].includes(mira())) {
      const op = toma();
      const c = suma();
      return op === '==' ? a === c : op === '!=' ? a !== c : op === '<=' ? a <= c : op === '>=' ? a >= c : op === '<' ? a < c : a > c;
    }
    return a;
  };
  const conjuncion = () => {
    let valor = comparacion();
    while (mira() === '&&') { toma(); const otro = comparacion(); valor = Boolean(valor) && Boolean(otro); }
    return valor;
  };
  function disyuncion() {
    let valor = conjuncion();
    while (mira() === '||') { toma(); const otro = conjuncion(); valor = Boolean(valor) || Boolean(otro); }
    return valor;
  }
  const resultado = disyuncion();
  if (i < t.length) throw new Error(`Sobra «${t.slice(i).join(' ')}» en la fórmula «${formula}»`);
  return resultado;
}

// ───────────────────────── Textos ─────────────────────────

/** Escribe un número como en el juego: «2 340», con un espacio que no se parte. */
export const escribirNumero = (n) => (n >= 1000 ? `${Math.floor(n / 1000)} ${String(n % 1000).padStart(3, '0')}` : String(n));

/** Rellena los {huecos} de un texto. */
function rellenar(texto, valores) {
  return texto.replace(/\{(\w+)\}/g, (todo, nombre) => (nombre in valores ? escribirNumero(valores[nombre]) : todo));
}

const huecosDe = (texto) => [...texto.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);

/** Cuenta palabras como datos/textos-calle-1.json: trozos separados por espacios que tengan una letra o una cifra. */
export const contarPalabras = (texto) => texto.split(' ').filter((trozo) => /[\p{L}\p{N}]/u.test(trozo)).length;

/** Una frase es una frase: acaba en punto o en interrogación y no lleva otro final de frase dentro. */
const esUnaSolaFrase = (texto) => /[.?]$/.test(texto.trim()) && !/[.?!]\s+\S/.test(texto.trim());

function buscarPalabra(textoEnMinusculas, palabra) {
  const patron = new RegExp(`(?<![\\p{L}])${palabra.replace(/ /g, '\\s+')}(?![\\p{L}])`, 'u');
  const m = patron.exec(textoEnMinusculas);
  return m ? m.index : -1;
}

/**
 * El atajo de quien no lee: la primera palabra clave fuerte que aparece; si no hay ninguna,
 * la primera palabra de la acción. Devuelve { palabra, empuja_a } o null.
 */
export function palabraClaveDe(texto, reglas) {
  const minusculas = texto.toLowerCase();
  for (const grupo of ['fuertes', 'de_la_accion']) {
    let mejor = null;
    for (const [operacion, palabras] of Object.entries(reglas.palabras_clave[grupo])) {
      for (const palabra of palabras) {
        const donde = buscarPalabra(minusculas, palabra);
        if (donde >= 0 && (!mejor || donde < mejor.donde)) mejor = { palabra, empuja_a: operacion, donde };
      }
    }
    if (mejor) return { palabra: mejor.palabra, empuja_a: mejor.empuja_a };
  }
  return null;
}

/** Lo que sale de hacer una operación «a ciegas» con todos los números del texto. null si no sale nada con sentido. */
export function atajo(operacion, numeros) {
  if (numeros.length < 2) return null;
  const mayor = Math.max(...numeros);
  const total = numeros.reduce((s, n) => s + n, 0);
  if (operacion === 'suma') return total;
  if (operacion === 'resta') return mayor - (total - mayor) > 0 ? mayor - (total - mayor) : null;
  if (operacion === 'multiplicacion') return numeros.reduce((p, n) => p * n, 1);
  if (operacion === 'division') return Math.floor(mayor / Math.min(...numeros));
  return null;
}

// ───────────────────────── Dibujos de barras ─────────────────────────

const esEnteroPositivo = (x) => Number.isInteger(x) && x >= 1;

/**
 * Resuelve un dibujo de barras: devuelve { principal, segunda } con lo que vale «?» (y «?2», lo que sobra),
 * o null si el dibujo es imposible con esos números.
 */
export function resolverBarras(modelo, valores) {
  if (Array.isArray(modelo)) {
    let conocidos = { ...valores };
    let ultimo = null;
    for (const paso of modelo) {
      ultimo = resolverBarras(paso, conocidos);
      if (!ultimo) return null;
      conocidos = { ...conocidos, m: ultimo.principal };
    }
    return ultimo;
  }
  const valorDe = (parte) => (parte.valor === '?' || parte.valor === '?2' ? null : parte.valor in valores ? valores[parte.valor] : NaN);
  const listo = (principal, segunda = null) => (esEnteroPositivo(principal) ? { principal, segunda } : null);
  if (modelo.tipo === 'parte-todo') {
    const todo = valorDe(modelo.todo);
    const partes = modelo.partes.map(valorDe);
    const sumaConocidas = partes.filter((p) => p !== null).reduce((s, p) => s + p, 0);
    if (todo === null) return partes.includes(null) ? null : listo(sumaConocidas);
    if (partes.filter((p) => p === null).length !== 1) return null;
    return listo(todo - sumaConocidas);
  }
  if (modelo.tipo === 'comparacion') {
    const mayor = valorDe(modelo.mayor);
    const menor = valorDe(modelo.menor);
    const diferencia = valorDe(modelo.diferencia);
    if ([mayor, menor, diferencia].filter((x) => x === null).length !== 1) return null;
    if (mayor === null) return listo(menor + diferencia);
    if (menor === null) return listo(mayor - diferencia);
    return listo(mayor - menor);
  }
  if (modelo.tipo === 'grupos-iguales') {
    const cuantos = valorDe(modelo.grupos);
    const tamano = valorDe(modelo.tamano);
    const total = valorDe(modelo.total);
    const modo = modelo.modo || 'exacto';
    if (total === null) return cuantos === null || tamano === null ? null : listo(cuantos * tamano);
    if (tamano === null) return cuantos === null || total % cuantos !== 0 ? null : listo(total / cuantos);
    if (cuantos !== null) return null;
    if (modo === 'hacen-falta') return listo(Math.ceil(total / tamano));
    if (modo === 'llenas-y-sobran') return listo(Math.floor(total / tamano), total % tamano);
    return total % tamano === 0 ? listo(total / tamano) : null;
  }
  return null;
}

// ───────────────────────── Fabricar un caso ─────────────────────────

const esDerivado = (hueco) => typeof hueco.formula === 'string';

function sacarValor(rango, azar) {
  if (Array.isArray(rango.valores)) return azar.elegir(rango.valores);
  const paso = rango.paso || 1;
  const pasos = Math.floor((rango.max - rango.min) / paso);
  return rango.min + paso * azar.entero(0, pasos);
}

/** Los huecos que se ven en el texto (enunciado, frase del dato que sobra y pregunta), en orden de lectura. */
function huecosVisibles(plantilla, conSobrante) {
  const textos = [...plantilla.enunciado];
  if (conSobrante && plantilla.sobrante?.donde === 'texto') textos.push(plantilla.sobrante.frase);
  textos.push(plantilla.pregunta);
  return textos.flatMap(huecosDe);
}

function operacionesConDosDatos(x, y) {
  const mayor = Math.max(x, y);
  const menor = Math.min(x, y);
  const lista = [x + y, mayor - menor, x * y];
  if (mayor % menor === 0) lista.push(mayor / menor);
  return lista;
}

/**
 * Motivo por el que un caso se descarta y se vuelve a sacar, o null si vale.
 * Son las reglas que también tiene que cumplir el generador del juego.
 */
export function motivoDeDescarte(plantilla, valores, respuesta, conSobrante) {
  for (const restriccion of plantilla.restricciones || []) {
    if (calcular(restriccion, valores) !== true) return `no cumple «${restriccion}»`;
  }
  const { principal, segunda } = respuesta;
  if (!esEnteroPositivo(principal)) return 'la respuesta no es un entero positivo';
  if (segunda !== null && !esEnteroPositivo(segunda)) return 'lo que sobra no es un entero positivo';
  const visibles = huecosVisibles(plantilla, conSobrante).map((nombre) => valores[nombre]);
  if (new Set(visibles).size !== visibles.length) return 'hay dos datos iguales';
  if (visibles.includes(principal)) return 'la respuesta es uno de los datos';
  const datosDelProblema = huecosVisibles(plantilla, false).map((nombre) => valores[nombre]);
  if (plantilla.pasos === 1 && datosDelProblema.length === 2) {
    const [x, y] = datosDelProblema;
    const coincidencias = operacionesConDosDatos(x, y).filter((valor) => valor === principal).length;
    const esperadas = plantilla.interpretacion === 'llenas-y-sobran' || (plantilla.interpretacion === 'hacen-falta' && Math.max(x, y) % Math.min(x, y) !== 0) ? 0 : 1;
    if (coincidencias !== esperadas) return 'otra operación da la misma respuesta';
  }
  if (conSobrante && plantilla.sobrante?.donde === 'texto') {
    const s = valores.s;
    for (const dato of datosDelProblema) {
      if (operacionesConDosDatos(dato, s).includes(principal)) return 'el dato que sobra, con otro dato, da la respuesta';
    }
  }
  if (plantilla.sobrante?.donde === 'dibujo') {
    const numerosDelCartel = (plantilla.sobrante.cartel.match(/\d+/g) || []).map(Number);
    if (numerosDelCartel.includes(principal)) return 'la respuesta coincide con un número del cartel';
  }
  return null;
}

/** Calcula la respuesta de una plantilla con unos valores: { principal, segunda, intermedia }. */
export function responder(plantilla, valores) {
  const conocidos = { ...valores };
  let intermedia = null;
  if (plantilla.respuesta.intermedia) {
    intermedia = calcular(plantilla.respuesta.intermedia, conocidos);
    conocidos.m = intermedia;
  }
  const principal = calcular(plantilla.respuesta.formula, conocidos);
  const segunda = plantilla.respuesta.segunda ? calcular(plantilla.respuesta.segunda.formula, conocidos) : null;
  return { principal, segunda, intermedia };
}

/**
 * Fabrica un caso de una plantilla en un escalón de tamaño. Devuelve
 * { valores, respuesta, texto: { enunciado, pregunta }, intentos } o lanza un error si no lo consigue.
 */
export function fabricarCaso(plantilla, escalon, azar, { conSobrante = false } = {}) {
  for (let intento = 1; intento <= INTENTOS_POR_CASO; intento++) {
    const valores = {};
    for (const [nombre, hueco] of Object.entries(plantilla.huecos)) {
      valores[nombre] = esDerivado(hueco) ? calcular(hueco.formula, valores) : sacarValor(hueco[escalon], azar);
    }
    if (conSobrante && plantilla.sobrante?.donde === 'texto') valores.s = sacarValor(plantilla.sobrante.hueco[escalon], azar);
    const respuesta = responder(plantilla, valores);
    if (motivoDeDescarte(plantilla, valores, respuesta, conSobrante)) continue;
    const frases = [...plantilla.enunciado];
    if (conSobrante && plantilla.sobrante?.donde === 'texto') frases.push(plantilla.sobrante.frase);
    return {
      valores,
      respuesta,
      intentos: intento,
      texto: { enunciado: frases.map((f) => rellenar(f, valores)), pregunta: rellenar(plantilla.pregunta, valores) },
    };
  }
  throw new Error(`No sale ningún caso válido en ${INTENTOS_POR_CASO} intentos`);
}

// ───────────────────────── Comprobaciones ─────────────────────────

function comprobarEstructura(plantilla, datos, mapa, error) {
  const obligatorios = ['id', 'titulo', 'escenario', 'tipo', 'codigo', 'incognita', 'pasos', 'operacion', 'lenguaje_que_engana', 'destrezas', 'primera_calle', 'huecos', 'enunciado', 'pregunta', 'respuesta', 'comprobacion', 'barras', 'pedido_corto'];
  for (const campo of obligatorios) if (plantilla[campo] === undefined) error(`falta el campo «${campo}»`);
  if (!('palabra_clave' in plantilla)) error('falta el campo «palabra_clave» (puede ser null)');
  if (!('sobrante' in plantilla)) error('falta el campo «sobrante» (puede ser null)');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(plantilla.id || '')) error('el identificador tiene que ir en minúsculas y con guiones');
  if (!datos.tipos.some((t) => t.id === plantilla.tipo)) error(`tipo desconocido: «${plantilla.tipo}»`);
  if (!datos.escenarios.includes(plantilla.escenario)) error(`escenario desconocido: «${plantilla.escenario}»`);
  const operaciones = [].concat(plantilla.operacion || []);
  if (!operaciones.length || operaciones.some((o) => !OPERACIONES.includes(o))) error(`operación desconocida: «${plantilla.operacion}»`);
  if (operaciones.length !== plantilla.pasos) error('«pasos» no coincide con el número de operaciones');
  if ((plantilla.tipo === 'dos-pasos') !== (plantilla.pasos === 2)) error('solo las plantillas de tipo dos-pasos tienen dos pasos');
  if (plantilla.pasos === 2 && (!plantilla.pregunta_intermedia || !plantilla.respuesta?.intermedia)) error('a un problema de dos pasos le faltan la pregunta intermedia o su fórmula');
  if (plantilla.tipo === 'dos-pasos' && plantilla.primera_calle) error('en 3.º, los problemas de dos pasos no salen en la primera calle');
  if (typeof plantilla.primera_calle_cuarto !== 'boolean') error('falta «primera_calle_cuarto» (true o false)');
  if (!plantilla.destrezas_cuarto || typeof plantilla.destrezas_cuarto !== 'object') error('falta «destrezas_cuarto» (puede ser un objeto vacío)');
  if (!Array.isArray(plantilla.enunciado) || plantilla.enunciado.length < 1) error('el enunciado tiene que ser una lista de frases');
  for (const [nombre, hueco] of Object.entries(plantilla.huecos || {})) {
    if (esDerivado(hueco)) continue;
    if (hueco[E4] && !plantilla.primera_calle_cuarto) error(`el hueco «${nombre}» trae rango de 4.º, pero la plantilla no sale en 4.º`);
    for (const e of tamanosDe(plantilla)) {
      const rango = hueco[e];
      const vale = rango && (Array.isArray(rango.valores) ? rango.valores.length > 0 : Number.isInteger(rango.min) && Number.isInteger(rango.max) && rango.min <= rango.max);
      if (!vale) error(e === E4 ? `al hueco «${nombre}» le falta el rango de 4.º (e4) o está mal escrito` : `al hueco «${nombre}» le falta el rango del escalón ${e} o está mal escrito`);
    }
  }
  if (mapa) {
    const ids = new Set(mapa.destrezas.map((d) => d.id));
    for (const [clave, valor] of Object.entries(plantilla.destrezas || {})) {
      const id = clave === 'despues' ? valor : clave;
      if (!ids.has(id)) error(`la destreza «${id}» no está en el mapa de destrezas`);
      if (clave !== 'despues' && valor !== null && ![1, 2, 3].includes(valor)) error(`el escalón de «${clave}» tiene que ser 1, 2, 3 o null`);
    }
  }
  if (mapa && plantilla.destrezas_cuarto) {
    const deCuarto = new Set(problemasDeCuarto(mapa));
    for (const [clave, valor] of Object.entries(plantilla.destrezas_cuarto)) {
      if (!deCuarto.has(clave)) error(`«destrezas_cuarto» cita «${clave}», que no es una destreza de problemas de la lista de 4.º del mapa`);
      if (valor !== null && ![1, 2, 3].includes(valor)) error(`en «destrezas_cuarto», el escalón de «${clave}» tiene que ser 1, 2, 3 o null`);
    }
    if (plantilla.pasos === 2 && plantilla.destrezas_cuarto['que-operacion-es']) error('un problema de dos pasos no cabe en una tarjeta de «¿Qué operación es?»');
    if (plantilla.pasos === 1 && (plantilla.destrezas_cuarto['problema-de-dos-pasos'] || plantilla.destrezas_cuarto['problema-de-dos-pasos-guiado'])) error('un problema de un paso no puede salir en las destrezas de dos pasos');
  }
  const saleEnCuarto = Object.values(plantilla.destrezas_cuarto || {}).some((valor) => valor !== null);
  if (plantilla.primera_calle_cuarto !== undefined && plantilla.primera_calle_cuarto !== saleEnCuarto) error(saleEnCuarto ? 'sale en una destreza de la lista de 4.º, pero «primera_calle_cuarto» es false' : 'dice que sale en 4.º, pero no sale en ninguna destreza de la lista de 4.º');
  const saleEnAlgo = Object.entries(plantilla.destrezas || {}).some(([clave, valor]) => clave !== 'despues' && valor !== null);
  if (plantilla.primera_calle && !saleEnAlgo) error('dice que sale en la primera calle, pero no sale en ninguna destreza de la calle');
  if (!plantilla.primera_calle && saleEnAlgo) error('sale en una destreza de la primera calle, pero «primera_calle» es false');
  if (plantilla.destrezas && plantilla.destrezas['problema-de-un-paso'] === null && !plantilla.destrezas.despues) error('no sale en «problema de un paso» y no dice a qué destreza posterior alimenta');
}

function comprobarBarras(plantilla, error) {
  const revisar = (modelo, nombre) => {
    for (const paso of [].concat(modelo || [])) {
      if (!TIPOS_DE_BARRA.includes(paso.tipo)) { error(`el dibujo de barras ${nombre} tiene un tipo desconocido: «${paso.tipo}»`); continue; }
      const partes = paso.tipo === 'parte-todo' ? [paso.todo, ...paso.partes] : paso.tipo === 'comparacion' ? [paso.mayor, paso.menor, paso.diferencia] : [paso.grupos, paso.tamano, paso.total, ...(paso.sobra ? [paso.sobra] : [])];
      for (const parte of partes) {
        if (!parte || typeof parte.valor !== 'string' || !parte.rotulo) { error(`al dibujo de barras ${nombre} le falta un valor o un rótulo`); continue; }
        if (!['?', '?2', 'm'].includes(parte.valor) && !(parte.valor in plantilla.huecos)) error(`el dibujo de barras ${nombre} usa «${parte.valor}», que no es un hueco`);
      }
      if (partes.filter((p) => p && p.valor === '?').length !== 1) error(`el dibujo de barras ${nombre} tiene que llevar un «?» y solo uno en cada paso`);
    }
  };
  if (!plantilla.barras?.correcta || !plantilla.barras?.distractor) { error('faltan el dibujo de barras correcto o el distractor'); return; }
  revisar(plantilla.barras.correcta, 'correcto');
  revisar(plantilla.barras.distractor, 'distractor');
  if (JSON.stringify(plantilla.barras.correcta) === JSON.stringify(plantilla.barras.distractor)) error('el dibujo distractor es igual que el correcto');
}

function comprobarReparto(plantilla, error) {
  const divide = [].concat(plantilla.operacion).includes('division');
  if (!divide) {
    if (plantilla.interpretacion) error('lleva «interpretacion» sin ser un reparto');
    return;
  }
  if (!INTERPRETACIONES.includes(plantilla.interpretacion)) { error('a un reparto le falta «interpretacion» (exacto, llenas-y-sobran o hacen-falta)'); return; }
  const pregunta = plantilla.pregunta.toLowerCase();
  const texto = [...plantilla.enunciado, plantilla.pregunta].join(' ').toLowerCase();
  if (plantilla.tipo === 'reparto') {
    if (plantilla.interpretacion !== 'exacto') error('los repartos a partes iguales tienen que ser siempre exactos');
    // «Lo mismo» a secas tiene doble lectura («la misma planta»): se pide el número.
    if (!/partes iguales|el mismo número/.test(texto)) error('un reparto tiene que decir «a partes iguales» o «el mismo número» («lo mismo» a secas tiene doble lectura)');
  }
  if (plantilla.interpretacion === 'llenas-y-sobran') {
    if (!plantilla.respuesta.segunda) error('con «llenas-y-sobran» hacen falta dos casillas (respuesta.segunda)');
    if ((pregunta.match(/¿/g) || []).length !== 2) error('con dos casillas, la línea de la pregunta lleva dos preguntas');
    if (!/llenas|completas/.test(pregunta) || !/sobran/.test(pregunta)) error('la pregunta tiene que decir «llenas» (o «completas») y «sobran»');
  } else if (plantilla.respuesta.segunda) {
    error('hay segunda casilla, pero la interpretación no es «llenas-y-sobran»');
  }
  if (plantilla.interpretacion === 'hacen-falta' && !/hacen falta para que /.test(pregunta)) {
    error('con «hacen-falta», la pregunta tiene que ser completa: «¿Cuántas… hacen falta para que…?»');
  }
}

function comprobarUnidad(plantilla, error) {
  const { unidad, unidades, segunda } = plantilla.respuesta;
  if (!Array.isArray(unidades) || unidades.length !== 3 || new Set(unidades).size !== 3) error('hay que ofrecer tres unidades distintas');
  else if (!unidades.includes(unidad)) error('la unidad correcta no está entre las tres que se ofrecen');
  if (segunda && !segunda.unidad) error('a la segunda casilla le falta la unidad');
}

function comprobarPedidoCorto(plantilla, datos, error) {
  const piezas = plantilla.pedido_corto?.piezas;
  if (!Array.isArray(piezas) || piezas.length < 2 || piezas.length > 4) { error('el pedido corto tiene que llevar de dos a cuatro piezas'); return; }
  let palabras = 0;
  const dibujados = new Set();
  let interrogantes = 0;
  for (const pieza of piezas) {
    if (!PIEZAS_DE_DIBUJO.includes(pieza.pieza)) error(`pieza de dibujo desconocida: «${pieza.pieza}»`);
    for (const icono of [pieza.icono, pieza.dentro]) if (icono && !datos.iconos.includes(icono)) error(`icono desconocido: «${icono}»`);
    if (!pieza.nota) error('una pieza del pedido corto no tiene nota');
    else palabras += contarPalabras(pieza.nota);
    for (const numero of [pieza.numero, pieza.cuantos]) {
      if (numero === undefined) continue;
      if (numero === '?') interrogantes += 1;
      else if (!(numero in plantilla.huecos)) error(`el pedido corto dibuja «${numero}», que no es un hueco`);
      else dibujados.add(numero);
    }
    if (pieza.pieza === 'interrogante') interrogantes += 1;
  }
  if (interrogantes < 1) error('el pedido corto no marca con un interrogante lo que se busca');
  if (palabras > datos.reglas.palabras_del_pedido_corto_como_mucho) error(`las notas del pedido corto suman ${palabras} palabras (el tope es ${datos.reglas.palabras_del_pedido_corto_como_mucho})`);
  for (const nombre of new Set(huecosVisibles(plantilla, false))) if (!dibujados.has(nombre)) error(`el pedido corto no dibuja el dato «${nombre}»`);
  for (const nombre of dibujados) if (plantilla.huecos[nombre].oculto) error(`el pedido corto dibuja «${nombre}», que es un hueco oculto`);
}

function comprobarTextoFijo(plantilla, datos, error) {
  const reglas = datos.reglas;
  plantilla.enunciado.forEach((frase, i) => { if (!esUnaSolaFrase(frase)) error(`la frase ${i + 1} del enunciado no es una sola frase acabada en punto`); });
  if (!/^¿.+\?$/.test(plantilla.pregunta.trim())) error('la pregunta tiene que ir entre interrogaciones');
  if (plantilla.enunciado.some((f) => f.includes('¿'))) error('la pregunta va en línea aparte, no dentro del enunciado');
  const visibles = new Set(huecosVisibles(plantilla, false));
  for (const nombre of visibles) {
    if (!(nombre in plantilla.huecos)) error(`el texto usa el hueco «${nombre}», que no existe`);
    else if (plantilla.huecos[nombre].oculto) error(`el texto enseña el hueco oculto «${nombre}»`);
  }
  for (const [nombre, hueco] of Object.entries(plantilla.huecos)) if (!hueco.oculto && !visibles.has(nombre)) error(`el hueco «${nombre}» no sale en el texto y no está marcado como oculto`);
  const textos = [...plantilla.enunciado, plantilla.pregunta, plantilla.pregunta_intermedia || ''];
  if (plantilla.sobrante?.donde === 'texto') textos.push(plantilla.sobrante.frase);
  for (const texto of textos) {
    const minusculas = texto.toLowerCase();
    for (const palabra of reglas.nadie_anuncia_la_operacion) if (buscarPalabra(minusculas, palabra) >= 0) error(`el texto anuncia la operación con la palabra «${palabra}»`);
    for (const signo of reglas.signos_prohibidos) if (texto.includes(signo)) error(`el texto lleva el signo «${signo}»`);
    if (/\}\s*(por|entre)\s*\{/.test(texto)) error('el texto dice «número por número» o «número entre número»');
    if (/\d[.,]\d/.test(texto)) error('el texto lleva un número con decimales');
  }
  if (plantilla.sobrante) {
    const s = plantilla.sobrante;
    if (s.donde === 'texto') {
      if (!esUnaSolaFrase(s.frase) || !huecosDe(s.frase).includes('s') || huecosDe(s.frase).length !== 1) error('la frase del dato que sobra tiene que ser una frase con el hueco {s} y ningún otro');
      if (!s.hueco || tamanosDe(plantilla).some((e) => !s.hueco[e])) error('al dato que sobra le faltan los rangos de {s}');
      if ('s' in plantilla.huecos) error('el hueco «s» está reservado para el dato que sobra');
    } else if (s.donde === 'dibujo') {
      if (!s.cartel || /\{/.test(s.cartel)) error('el cartel del dato que sobra tiene que ser un texto fijo');
      else if (contarPalabras(s.cartel) > 7) error('el cartel del dato que sobra pasa de siete palabras');
    } else error('el dato que sobra va «en el dibujo» o «en el texto»');
  }
}

/** Comprueba un caso ya fabricado. Devuelve la lista de fallos (vacía si todo está bien) y si el atajo acierta. */
function comprobarCaso(plantilla, caso, datos, conSobrante, escalon = 'e3') {
  const fallos = [];
  const reglas = datos.reglas;
  const { valores, respuesta, texto } = caso;
  const tope = reglas.numero_maximo;

  // 1. Enteros, positivos y dentro del ciclo.
  for (const [nombre, valor] of Object.entries(valores)) {
    if (!Number.isInteger(valor) || valor < 1 || valor > tope) fallos.push(`el dato «${nombre}» vale ${valor}: tiene que ser un entero entre 1 y ${tope}`);
  }
  for (const [nombre, valor] of [['respuesta', respuesta.principal], ['lo que sobra', respuesta.segunda], ['resultado intermedio', respuesta.intermedia]]) {
    if (valor === null) continue;
    if (!Number.isInteger(valor) || valor < 1 || valor > tope) fallos.push(`${nombre} = ${valor}: tiene que ser un entero entre 1 y ${tope}`);
  }

  // 1 bis. El techo de las cuentas. En 3.º (e1 a e3): ni multiplicar por dos cifras ni dividir entre dos
  // cifras. En 4.º (e4): multiplicar por dos cifras sí; dividir, entre una cifra, entre 10, entre 12 con
  // cociente hasta 10 o entre una decena completa con cociente hasta 9 (se saca con la tabla).
  const enCuarto = escalon === E4;
  const operaciones = [].concat(plantilla.operacion);
  const datosVisibles = huecosVisibles(plantilla, false).map((n) => valores[n]);
  if (operaciones.includes('multiplicacion')) {
    const factores = plantilla.pasos === 1 ? datosVisibles : datosVisibles.slice(0, 2);
    if (!enCuarto && Math.min(...factores) > 10) fallos.push(`multiplica ${factores.join(' por ')}: los dos números pasan de 10`);
    if (enCuarto && Math.min(...factores) > 99) fallos.push(`multiplica ${factores.join(' por ')}: los dos números pasan de dos cifras, y eso pasa del techo de 4.º`);
  }
  if (operaciones.includes('division')) {
    const dividendo = respuesta.intermedia ?? Math.max(...datosVisibles);
    const divisor = plantilla.pasos === 2 ? valores.k : Math.min(...datosVisibles);
    const cociente = Math.floor(dividendo / divisor);
    const deTercero = divisor <= 10 || (divisor === 12 && cociente <= 10);
    const deCuarto = deTercero || (divisor % 10 === 0 && divisor <= 90 && cociente <= 9);
    if (!enCuarto && !deTercero) fallos.push(`divide ${dividendo} entre ${divisor}: pasa del techo de 3.º`);
    if (enCuarto && !deCuarto) fallos.push(`divide ${dividendo} entre ${divisor}: pasa del techo de 4.º`);
  }

  // 2. Segundo camino: la relación inversa y el dibujo de barras correcto.
  const paraComprobar = { ...valores, r: respuesta.principal, r2: respuesta.segunda ?? 0, m: respuesta.intermedia ?? 0 };
  if (calcular(plantilla.comprobacion, paraComprobar) !== true) fallos.push(`no se cumple la comprobación «${plantilla.comprobacion}»`);
  const porBarras = resolverBarras(plantilla.barras.correcta, valores);
  if (!porBarras || porBarras.principal !== respuesta.principal) fallos.push(`el dibujo de barras correcto da ${porBarras ? porBarras.principal : 'un imposible'} y la respuesta es ${respuesta.principal}`);
  else if (respuesta.segunda !== null && porBarras.segunda !== respuesta.segunda) fallos.push('el dibujo de barras correcto no da lo que sobra');

  // 3. El distractor da otra cosa.
  const porDistractor = resolverBarras(plantilla.barras.distractor, valores);
  if (porDistractor && porDistractor.principal === respuesta.principal) fallos.push('el dibujo de barras distractor da la respuesta correcta');

  // 4. Una sola operación da la respuesta (lo garantiza el descarte; aquí se vuelve a mirar).
  const motivo = motivoDeDescarte(plantilla, valores, respuesta, conSobrante);
  if (motivo) fallos.push(`debería haberse descartado: ${motivo}`);

  // 5. Repartos sin doble lectura.
  if (plantilla.interpretacion) {
    const visibles = huecosVisibles(plantilla, false).map((n) => valores[n]);
    const total = respuesta.intermedia ?? Math.max(...visibles);
    const tamano = plantilla.pasos === 2 ? valores.k : Math.min(...visibles);
    const resto = total % tamano;
    if (plantilla.interpretacion === 'exacto' && resto !== 0) fallos.push(`reparto «exacto» con resto ${resto}`);
    if (plantilla.interpretacion === 'llenas-y-sobran' && (resto === 0 || respuesta.segunda !== resto)) fallos.push('reparto con dos casillas en el que no sobra nada, o sobra otra cosa');
    if (plantilla.interpretacion === 'hacen-falta' && respuesta.principal !== Math.ceil(total / tamano)) fallos.push('«hacen falta» que no redondea hacia arriba');
    caso.resto = resto;
  }

  // 6. Longitud: frases y palabras, con la pregunta aparte.
  const frases = texto.enunciado.length + 1;
  if (frases > reglas.frases_como_mucho) fallos.push(`${frases} frases (el tope es ${reglas.frases_como_mucho})`);
  const palabras = contarPalabras([...texto.enunciado, texto.pregunta].join(' '));
  if (palabras > reglas.palabras_como_mucho) fallos.push(`${palabras} palabras (el tope es ${reglas.palabras_como_mucho})`);
  const palabrasPregunta = contarPalabras(texto.pregunta);
  if (palabrasPregunta > reglas.palabras_de_la_pregunta_como_mucho) fallos.push(`la pregunta tiene ${palabrasPregunta} palabras (el tope es ${reglas.palabras_de_la_pregunta_como_mucho})`);
  const todoElTexto = [...texto.enunciado, texto.pregunta].join(' ');
  if (/\{|\}/.test(todoElTexto)) fallos.push('queda un hueco sin rellenar');
  if (/\d[.,]\d/.test(todoElTexto)) fallos.push('hay un número con decimales');
  caso.palabras = palabras;

  // 7. El atajo de la palabra clave.
  const clave = palabraClaveDe(todoElTexto, reglas);
  const numerosDelTexto = huecosVisibles(plantilla, conSobrante).map((n) => valores[n]);
  const conAtajo = clave ? atajo(clave.empuja_a, numerosDelTexto) : null;
  caso.clave = clave;
  caso.atajoAcierta = clave !== null && conAtajo === respuesta.principal;
  if (plantilla.lenguaje_que_engana) {
    if (!clave) fallos.push('lenguaje que engaña sin ninguna palabra clave en el texto');
    else if (caso.atajoAcierta) fallos.push(`lenguaje que engaña, pero con la palabra «${clave.palabra}» se acierta`);
    // Ninguna palabra clave fuerte del texto puede llevar a la respuesta.
    for (const [operacion, lista] of Object.entries(reglas.palabras_clave.fuertes)) {
      for (const palabra of lista) {
        if (buscarPalabra(todoElTexto.toLowerCase(), palabra) >= 0 && atajo(operacion, numerosDelTexto) === respuesta.principal) fallos.push(`lenguaje que engaña, pero la palabra «${palabra}» lleva a la respuesta`);
      }
    }
  }
  return fallos;
}

/** Enumera las soluciones de un pedido abierto con unos valores. */
export function solucionesDeAbierto(abierto, valores) {
  const nombres = Object.keys(abierto.variables);
  const soluciones = [];
  const probar = (indice, elegidos) => {
    if (indice === nombres.length) {
      const todo = { ...valores, ...elegidos };
      for (const [nombre, formula] of Object.entries(abierto.calculos || {})) todo[nombre] = calcular(formula, todo);
      if (abierto.se_valida.every((condicion) => calcular(condicion, todo) === true)) soluciones.push({ ...elegidos, ...(todo.total !== undefined ? { total: todo.total } : {}) });
      return;
    }
    const [min, max] = abierto.variables[nombres[indice]];
    for (let x = min; x <= max; x++) probar(indice + 1, { ...elegidos, [nombres[indice]]: x });
  };
  probar(0, {});
  return soluciones;
}

/**
 * Lo comprueba todo. Devuelve { errores, notas, fichas, resumen }.
 * No escribe nada: quien llama decide qué enseñar.
 */
export function comprobarTodo(datos, { semilla = 20261129, casos = 200, mapa = null } = {}) {
  const errores = [];
  const notas = [];
  const fichas = [];
  const vistos = new Set();

  for (const plantilla of datos.plantillas) {
    const delante = `[${plantilla.id}] `;
    const error = (texto) => errores.push(delante + texto);
    if (vistos.has(plantilla.id)) error('identificador repetido');
    vistos.add(plantilla.id);
    const erroresAntes = errores.length;
    comprobarEstructura(plantilla, datos, mapa, error);
    if (errores.length > erroresAntes) continue; // sin estructura no se puede seguir
    comprobarBarras(plantilla, error);
    comprobarReparto(plantilla, error);
    comprobarUnidad(plantilla, error);
    comprobarPedidoCorto(plantilla, datos, error);
    comprobarTextoFijo(plantilla, datos, error);
    if (plantilla.lenguaje_que_engana && (!plantilla.palabra_clave || plantilla.palabra_clave.acierta !== false)) error('lenguaje que engaña: tiene que declarar una palabra clave que no acierta');
    if (errores.length > erroresAntes) continue;

    const ficha = { id: plantilla.id, casos: 0, descartes: 0, palabrasMax: 0, respuestaMin: Infinity, respuestaMax: 0, atajoAcierta: 0, conClave: 0, restoCero: 0, ejemplo: {}, porEscalon: {} };
    const variantes = plantilla.sobrante?.donde === 'texto' ? [false, true] : [false];
    const fallosVistos = new Set();
    for (const escalon of tamanosDe(plantilla)) {
      const distintos = new Set();
      for (const conSobrante of variantes) {
        const azar = crearAzar(semillaDeTexto(`${semilla}|${plantilla.id}|${escalon}|${conSobrante}`));
        for (let n = 0; n < casos; n++) {
          let caso;
          try {
            caso = fabricarCaso(plantilla, escalon, azar, { conSobrante });
          } catch (e) {
            error(`escalón ${escalon}${conSobrante ? ', con dato que sobra' : ''}: ${e.message}`);
            break;
          }
          const fallos = comprobarCaso(plantilla, caso, datos, conSobrante, escalon);
          if (escalon === E4) ficha.casosCuarto = (ficha.casosCuarto || 0) + 1;
          for (const fallo of fallos) {
            if (fallosVistos.has(fallo.replace(/\d+/g, 'N'))) continue;
            fallosVistos.add(fallo.replace(/\d+/g, 'N'));
            error(`escalón ${escalon}: ${fallo} · caso: ${caso.texto.enunciado.join(' ')} ${caso.texto.pregunta}`);
          }
          ficha.casos += 1;
          ficha.descartes += caso.intentos - 1;
          ficha.palabrasMax = Math.max(ficha.palabrasMax, caso.palabras);
          ficha.respuestaMin = Math.min(ficha.respuestaMin, caso.respuesta.principal);
          ficha.respuestaMax = Math.max(ficha.respuestaMax, caso.respuesta.principal);
          if (escalon === E4) ficha.respuestaMaxCuarto = Math.max(ficha.respuestaMaxCuarto || 0, caso.respuesta.principal);
          else ficha.respuestaMaxTercero = Math.max(ficha.respuestaMaxTercero || 0, caso.respuesta.principal);
          if (caso.clave) ficha.conClave += 1;
          if (caso.atajoAcierta) ficha.atajoAcierta += 1;
          if (caso.resto === 0) ficha.restoCero += 1;
          distintos.add(JSON.stringify(caso.valores));
          if (!conSobrante && !ficha.ejemplo[escalon]) ficha.ejemplo[escalon] = caso;
          if (conSobrante && !ficha.ejemplo[`${escalon}-sobrante`]) ficha.ejemplo[`${escalon}-sobrante`] = caso;
          // La palabra clave declarada tiene que ser la que encuentra la herramienta.
          const declarada = plantilla.palabra_clave;
          const encontrada = caso.clave;
          const iguales = (declarada === null && encontrada === null) || (declarada && encontrada && declarada.palabra === encontrada.palabra && declarada.empuja_a === encontrada.empuja_a);
          if (!iguales && !fallosVistos.has('clave')) {
            fallosVistos.add('clave');
            error(`la palabra clave declarada (${declarada ? `«${declarada.palabra}» → ${declarada.empuja_a}` : 'ninguna'}) no es la que se encuentra en el texto (${encontrada ? `«${encontrada.palabra}» → ${encontrada.empuja_a}` : 'ninguna'})`);
          }
        }
      }
      ficha.porEscalon[escalon] = distintos.size;
      if (distintos.size < 12) notas.push(`${delante}en el escalón ${escalon} solo salen ${distintos.size} casos distintos`);
    }
    if (plantilla.palabra_clave) {
      const declara = plantilla.palabra_clave.acierta;
      if (declara === true && ficha.atajoAcierta !== ficha.casos) error(`dice que con la palabra clave se acierta, pero solo pasa en ${ficha.atajoAcierta} de ${ficha.casos} casos`);
      if (declara === false && ficha.atajoAcierta !== 0) error(`dice que con la palabra clave no se acierta, pero se acierta en ${ficha.atajoAcierta} de ${ficha.casos} casos`);
    }
    if (plantilla.interpretacion === 'hacen-falta' && ficha.casos && (ficha.restoCero === 0 || ficha.restoCero === ficha.casos)) {
      notas.push(`${delante}«hacen falta»: ${ficha.restoCero === 0 ? 'nunca sale justo' : 'siempre sale justo'}; conviene que haya de las dos`);
    }
    fichas.push(ficha);
  }

  // ── El conjunto ──
  const todas = datos.plantillas;
  const tiposQueHay = new Set(todas.map((p) => p.tipo));
  for (const tipo of datos.tipos) if (!tiposQueHay.has(tipo.id)) errores.push(`[conjunto] no hay ninguna plantilla de tipo «${tipo.id}»`);
  if (todas.length < 24) errores.push(`[conjunto] hay ${todas.length} plantillas y se piden al menos 24`);
  const enUnPaso = todas.filter((p) => p.destrezas?.['problema-de-un-paso']);
  if (enUnPaso.length < 12) errores.push(`[conjunto] solo ${enUnPaso.length} plantillas salen en «problema de un paso» y el concepto pide al menos doce`);
  for (const escalon of [1, 2, 3]) {
    if (!enUnPaso.some((p) => p.destrezas['problema-de-un-paso'] === escalon)) errores.push(`[conjunto] ninguna plantilla entra en el escalón ${escalon} de «problema de un paso»`);
    if (!todas.some((p) => p.destrezas?.['que-operacion-es'] === escalon)) errores.push(`[conjunto] ninguna plantilla entra en el escalón ${escalon} de «¿qué operación es?»`);
  }
  const claveDeGemela = (p) => [p.tipo, [].concat(p.operacion).join('+'), p.interpretacion || '', p.lenguaje_que_engana].join('|');
  const grupos = new Map();
  for (const p of todas) grupos.set(claveDeGemela(p), [...(grupos.get(claveDeGemela(p)) || []), p.id]);
  const sinGemela = [...grupos.values()].filter((g) => g.length === 1).map((g) => g[0]);
  if (sinGemela.length) notas.push(`[conjunto] ${sinGemela.length} plantillas no tienen gemela de otro escenario (su revancha es la misma plantilla con otros números): ${sinGemela.join(', ')}`);

  const fichaDe = new Map(fichas.map((f) => [f.id, f]));
  // ── La lista de 4.º: cada escalón de cada destreza de problemas tiene plantillas ──
  const porDestrezaCuarto = {};
  for (const id of problemasDeCuarto(mapa)) {
    const suyas = todas.filter((p) => p.destrezas_cuarto?.[id]);
    porDestrezaCuarto[id] = suyas.length;
    if (!suyas.some((p) => p.destrezas_cuarto[id] === 1)) errores.push(`[conjunto 4.º] ninguna plantilla entra en el escalón 1 de «${id}»`);
    for (const e of [2, 3]) if (!suyas.some((p) => p.destrezas_cuarto[id] <= e)) errores.push(`[conjunto 4.º] no hay plantillas para el escalón ${e} de «${id}»`);
  }
  const cuentaAtajo = (lista) => {
    const conFicha = lista.filter((p) => fichaDe.has(p.id));
    const aciertan = conFicha.filter((p) => fichaDe.get(p.id).atajoAcierta === fichaDe.get(p.id).casos && fichaDe.get(p.id).casos > 0).length;
    const sinClave = conFicha.filter((p) => fichaDe.get(p.id).conClave === 0).length;
    return { total: conFicha.length, aciertan, sinClave, fallan: conFicha.length - aciertan - sinClave };
  };
  const atajoEnUnPaso = cuentaAtajo(enUnPaso);
  const atajoEnQueOperacion = cuentaAtajo(todas.filter((p) => p.destrezas?.['que-operacion-es']));
  // En cada escalón de «problema de un paso», al menos un tercio de lo disponible no se deja resolver con el atajo.
  const atajoPorEscalon = {};
  for (const escalon of [1, 2, 3]) {
    const disponibles = cuentaAtajo(enUnPaso.filter((p) => p.destrezas['problema-de-un-paso'] <= escalon));
    atajoPorEscalon[escalon] = disponibles;
    if (disponibles.total && (disponibles.total - disponibles.aciertan) * 3 < disponibles.total) {
      errores.push(`[conjunto] en el escalón ${escalon} de «problema de un paso» el atajo de la palabra clave acierta en ${disponibles.aciertan} de ${disponibles.total} plantillas: quedan menos de un tercio que no se dejan`);
    }
  }

  // En las destrezas de problemas propias de 4.º (no las previas), al menos un tercio de lo disponible en
  // cada escalón no se deja resolver con el atajo de la palabra clave.
  const atajoCuarto = {};
  for (const id of problemasDeCuarto(mapa).filter((x) => !previasDeCuarto(mapa).has(x) && x !== 'que-operacion-es')) {
    atajoCuarto[id] = {};
    for (const escalon of [1, 2, 3]) {
      const disponibles = cuentaAtajo(todas.filter((p) => p.destrezas_cuarto?.[id] && p.destrezas_cuarto[id] <= escalon));
      atajoCuarto[id][escalon] = disponibles;
      if (disponibles.total && (disponibles.total - disponibles.aciertan) * 3 < disponibles.total) errores.push(`[conjunto 4.º] en el escalón ${escalon} de «${id}» el atajo de la palabra clave acierta en ${disponibles.aciertan} de ${disponibles.total} plantillas`);
    }
  }

  // ── Los ejemplos que ya están escritos en otros documentos salen de su plantilla ──
  const dentroDelRango = (rango, valor) => (Array.isArray(rango.valores) ? rango.valores.includes(valor) : valor >= rango.min && valor <= rango.max && (valor - rango.min) % (rango.paso || 1) === 0);
  for (const ejemplo of datos.ejemplos_de_referencia || []) {
    const error = (texto) => errores.push(`[ejemplo de ${ejemplo.de}] ${texto}`);
    const plantilla = todas.find((p) => p.id === ejemplo.plantilla);
    if (!plantilla || !fichaDe.has(plantilla.id)) { error(`no existe (o tiene errores) la plantilla «${ejemplo.plantilla}»`); continue; }
    for (const [nombre, hueco] of Object.entries(plantilla.huecos)) {
      const valor = ejemplo.valores[nombre];
      if (esDerivado(hueco)) { if (calcular(hueco.formula, ejemplo.valores) !== valor) error(`«${nombre}» = ${valor} no sale de su fórmula`); } else if (!dentroDelRango(hueco[ejemplo.escalon], valor)) error(`«${nombre}» = ${valor} no cabe en el rango del escalón ${ejemplo.escalon}`);
    }
    const respuesta = responder(plantilla, ejemplo.valores);
    if (respuesta.principal !== ejemplo.respuesta || (ejemplo.segunda ?? null) !== respuesta.segunda) error(`la plantilla da ${respuesta.principal} y el ejemplo dice ${ejemplo.respuesta}`);
    const motivo = motivoDeDescarte(plantilla, ejemplo.valores, respuesta, false);
    if (motivo) error(`la plantilla lo descartaría: ${motivo}`);
  }

  // ── Pedidos abiertos ──
  const abiertos = [];
  for (const abierto of datos.pedidos_abiertos || []) {
    const error = (texto) => errores.push(`[abierto ${abierto.id}] ${texto}`);
    if (!esUnaSolaFrase(abierto.pregunta.split('? ').pop()) || abierto.enunciado.some((f) => !esUnaSolaFrase(f))) error('el enunciado o la pregunta no están en frases completas');
    for (const texto of [...abierto.enunciado, abierto.pregunta]) {
      for (const palabra of datos.reglas.nadie_anuncia_la_operacion) if (buscarPalabra(texto.toLowerCase(), palabra) >= 0) error(`el texto anuncia la operación con «${palabra}»`);
      for (const signo of datos.reglas.signos_prohibidos) if (texto.includes(signo)) error(`el texto lleva el signo «${signo}»`);
    }
    const ficha = { id: abierto.id, porEscalon: {} };
    const tamanosAbierto = Object.values(abierto.huecos).some((h) => h[E4]) ? [...ESCALONES, E4] : ESCALONES;
    for (const [nombre, hueco] of Object.entries(abierto.huecos)) if (!esDerivado(hueco) && tamanosAbierto.some((e) => !hueco[e])) error(`al hueco «${nombre}» le falta algún tamaño`);
    for (const escalon of tamanosAbierto) {
      const azar = crearAzar(semillaDeTexto(`${semilla}|${abierto.id}|${escalon}`));
      let minimo = Infinity;
      let maximo = 0;
      const distintos = new Map();
      for (let n = 0; n < casos; n++) {
        const valores = {};
        for (const [nombre, hueco] of Object.entries(abierto.huecos)) valores[nombre] = esDerivado(hueco) ? calcular(hueco.formula, valores) : sacarValor(hueco[escalon], azar);
        const clave = JSON.stringify(valores);
        if (!distintos.has(clave)) {
          for (const [nombre, valor] of Object.entries(valores)) if (!Number.isInteger(valor) || valor < 1 || valor > datos.reglas.numero_maximo) error(`escalón ${escalon}: «${nombre}» vale ${valor}`);
          const soluciones = solucionesDeAbierto(abierto, valores);
          distintos.set(clave, soluciones.length);
          if (soluciones.length < abierto.soluciones_como_poco) error(`escalón ${escalon}: con ${clave} solo hay ${soluciones.length} soluciones (se piden ${abierto.soluciones_como_poco})`);
          const frases = abierto.enunciado.length + 1;
          const texto = [...abierto.enunciado, abierto.pregunta].map((f) => rellenar(f, valores)).join(' ');
          if (frases > datos.reglas.frases_como_mucho || contarPalabras(texto) > datos.reglas.palabras_como_mucho) error(`escalón ${escalon}: el enunciado es demasiado largo`);
          if (contarPalabras(abierto.pregunta) > datos.reglas.palabras_de_la_pregunta_como_mucho) error('la pregunta pasa del tope de palabras');
          if (!ficha.ejemplo) ficha.ejemplo = {};
          if (!ficha.ejemplo[escalon]) ficha.ejemplo[escalon] = { texto, soluciones };
        }
        minimo = Math.min(minimo, distintos.get(clave));
        maximo = Math.max(maximo, distintos.get(clave));
      }
      ficha.porEscalon[escalon] = { variantes: distintos.size, solucionesMin: minimo, solucionesMax: maximo };
    }
    abiertos.push(ficha);
  }

  const resumen = {
    plantillas: todas.length,
    porTipo: Object.fromEntries(datos.tipos.map((t) => [t.id, todas.filter((p) => p.tipo === t.id).length])),
    primeraCalle: todas.filter((p) => p.primera_calle).length,
    primeraCalleCuarto: todas.filter((p) => p.primera_calle_cuarto).length,
    porDestrezaCuarto,
    atajoCuarto,
    casosCuarto: fichas.reduce((s, f) => s + (f.casosCuarto || 0), 0),
    respuestaMaxCuarto: Math.max(0, ...fichas.map((f) => f.respuestaMaxCuarto || 0)),
    respuestaMaxTercero: Math.max(0, ...fichas.map((f) => f.respuestaMaxTercero || 0)),
    enUnPaso: enUnPaso.length,
    enQueOperacion: todas.filter((p) => p.destrezas?.['que-operacion-es']).length,
    enganan: todas.filter((p) => p.lenguaje_que_engana).length,
    conSobrante: todas.filter((p) => p.sobrante).length,
    sobranteEnDibujo: todas.filter((p) => p.sobrante?.donde === 'dibujo').length,
    sobranteEnTexto: todas.filter((p) => p.sobrante?.donde === 'texto').length,
    casos: fichas.reduce((s, f) => s + f.casos, 0),
    descartes: fichas.reduce((s, f) => s + f.descartes, 0),
    palabrasMax: Math.max(0, ...fichas.map((f) => f.palabrasMax)),
    respuestaMax: Math.max(0, ...fichas.map((f) => f.respuestaMax)),
    atajoEnUnPaso,
    atajoPorEscalon,
    atajoEnQueOperacion,
    sinGemela,
    ejemplosDeReferencia: (datos.ejemplos_de_referencia || []).length,
    abiertos,
  };
  return { errores, notas, fichas, resumen };
}

// ───────────────────────── Autoprueba ─────────────────────────
// Estropea las plantillas de una en una y mira si la herramienta se entera.

const ESTROPICIOS = [
  ['una fórmula de respuesta equivocada', (d) => { buscar(d, 'cuadernos-vendidos').respuesta.formula = 'a + b'; }],
  ['un rango que pasa de 9 999', (d) => { buscar(d, 'folios-gastados').huecos.a.e3 = { min: 9000, max: 12000, paso: 100 }; buscar(d, 'folios-gastados').huecos.c.e3 = { min: 200, max: 300, paso: 50 }; }],
  ['un enunciado de más de 30 palabras', (d) => { buscar(d, 'magdalenas-del-recreo').enunciado[0] = 'Rafa lleva {a} magdalenas recién hechas, de las grandes, de las que tanto gustan a todo el mundo en el barrio, al recreo largo del cole de la calle.'; }],
  ['una frase de más', (d) => { buscar(d, 'magdalenas-del-recreo').enunciado.push('Hace sol.'); }],
  ['dos frases metidas en una', (d) => { buscar(d, 'cuentos-nuevos').enunciado[0] = 'En la biblioteca del aula había {a} cuentos. Son bonitos.'; }],
  ['la pregunta dentro del enunciado', (d) => { buscar(d, 'cuentos-nuevos').enunciado[1] = '¿Y si Yoli trae {b} cuentos nuevos?'; }],
  ['un texto que anuncia la operación', (d) => { buscar(d, 'molletes-del-horno').pregunta = '¿Cuántos molletes suman ahora?'; }],
  ['un signo de operación en el texto', (d) => { buscar(d, 'mesas-del-desayuno').enunciado[0] = 'Hay {n} × {k} niños.'; }],
  ['un número con decimales', (d) => { buscar(d, 'precio-de-los-cuadernos').enunciado[0] = 'Un cuaderno cuesta {p},50 €.'; }],
  ['lenguaje que engaña con el que la palabra clave acierta', (d) => { const p = buscar(d, 'molletes-de-ayer'); p.enunciado[0] = 'Hoy Rafa ha vendido {a} molletes y le quedan {d} menos que ayer.'; }],
  ['una palabra clave mal declarada', (d) => { buscar(d, 'hucha-del-teatro').palabra_clave = { palabra: 'ganado', empuja_a: 'suma', acierta: true }; }],
  ['una palabra clave que está en el texto y no se declara', (d) => { buscar(d, 'cuadernos-vendidos').palabra_clave = null; }],
  ['un reparto con la pregunta a medias', (d) => { buscar(d, 'cajas-para-todos').pregunta = '¿Cuántas cajas hacen falta?'; }],
  ['un reparto «exacto» que no lo es', (d) => { buscar(d, 'bandejas-justas').huecos.t.formula = 'k * q + 1'; }],
  ['un reparto a partes iguales con resto', (d) => { buscar(d, 'molletes-por-mesa').huecos.t.formula = 'n * q + 1'; }],
  ['un reparto con «lo mismo» a secas, que tiene doble lectura', (d) => { buscar(d, 'plantones-por-bancal').enunciado[1] = 'En todos se planta lo mismo.'; }],
  ['dos casillas con una sola pregunta', (d) => { buscar(d, 'bolsas-de-molletes').pregunta = '¿Cuántas bolsas llenas puede vender?'; }],
  ['un dibujo de barras correcto que no da la respuesta', (d) => { const p = buscar(d, 'molletes-de-hoy'); [p.barras.correcta, p.barras.distractor] = [p.barras.distractor, p.barras.correcta]; }],
  ['un distractor igual que el dibujo correcto', (d) => { const p = buscar(d, 'lechugas-para-igualar'); p.barras.distractor = JSON.parse(JSON.stringify(p.barras.correcta)); }],
  ['una comprobación que no se cumple', (d) => { buscar(d, 'desayuno-de-dos-cursos').comprobacion = 'r - a == a'; }],
  ['una unidad que no está entre las ofrecidas', (d) => { buscar(d, 'filas-de-lechugas').respuesta.unidad = 'kilos'; }],
  ['un pedido corto que no dibuja un dato', (d) => { buscar(d, 'cuadernos-vendidos').pedido_corto.piezas.splice(1, 1); }],
  ['un pedido corto con demasiadas palabras', (d) => { buscar(d, 'cuadernos-vendidos').pedido_corto.piezas[0].nota = 'los que tenía Yoli en la tienda al abrir por la mañana'; }],
  ['un dato que sobra que rompe el tope de frases', (d) => { buscar(d, 'magdalenas-del-recreo').sobrante = { donde: 'texto', frase: 'El recreo dura {s} minutos.', hueco: { e1: { valores: [30] }, e2: { valores: [30] }, e3: { valores: [30] } } }; }],
  ['una destreza que no existe en el mapa', (d) => { buscar(d, 'cuadernos-vendidos').destrezas = { 'que-operacion-es': 1, 'problema-de-un-pasito': 1 }; }],
  ['una restricción que deja sin casos', (d) => { buscar(d, 'plantas-del-huerto').restricciones.push('a > t'); }],
  ['un problema de dos pasos en la primera calle', (d) => { buscar(d, 'tizas-y-vuelta').primera_calle = true; }],
  ['un tipo de situación sin plantillas', (d) => { d.plantillas = d.plantillas.filter((p) => p.tipo !== 'igualacion'); }],
  ['menos de 24 plantillas', (d) => { d.plantillas = d.plantillas.slice(0, 20); }],
  ['un pedido abierto con menos de tres soluciones', (d) => { d.pedidos_abiertos[1].huecos.t.e1 = { valores: [14] }; }],
  ['un ejemplo del concepto que ya no cabe en su plantilla', (d) => { buscar(d, 'mesas-del-desayuno').huecos.k.e1 = { min: 4, max: 7, paso: 1 }; }],
  ['una división entre dos cifras', (d) => { const p = buscar(d, 'bolsas-de-molletes'); p.huecos.k.e3 = { valores: [15, 25] }; p.huecos.s.e3 = { min: 1, max: 9, paso: 1 }; }],
  ['una multiplicación por dos cifras', (d) => { buscar(d, 'filas-de-lechugas').huecos.f.e3 = { min: 12, max: 20, paso: 1 }; }],
  ['un identificador repetido', (d) => { d.plantillas[1].id = d.plantillas[0].id; }],
  ['una plantilla de 4.º sin rango e4', (d) => { delete buscar(d, 'cuadernos-vendidos').huecos.b.e4; }],
  ['un rango e4 que multiplica tres cifras por tres cifras (y pasa de 9 999)', (d) => { const p = buscar(d, 'precio-de-los-cuadernos'); p.huecos.p.e4 = { min: 100, max: 120, paso: 1 }; p.huecos.n.e4 = { min: 101, max: 130, paso: 1 }; }],
  ['un rango e4 con una división entre dos cifras', (d) => { const p = buscar(d, 'cajas-para-todos'); p.huecos.k.e4 = { valores: [14, 15] }; }],
  ['una división entre una decena con cociente mayor que 9', (d) => { const p = buscar(d, 'microbuses-de-la-excursion'); p.restricciones = p.restricciones.filter((r) => !r.includes('<= 9')); p.huecos.a.e4 = { min: 150, max: 200, paso: 1 }; }],
  ['«destrezas_cuarto» con una destreza que no es de la lista de 4.º', (d) => { buscar(d, 'cuadernos-vendidos').destrezas_cuarto['pedido-abierto'] = 1; }],
  ['una plantilla en 4.º marcada como que no sale en 4.º', (d) => { buscar(d, 'molletes-de-ayer').primera_calle_cuarto = false; }],
  ['un problema de dos pasos en «¿Qué operación es?» de 4.º', (d) => { buscar(d, 'tizas-y-vuelta').destrezas_cuarto['que-operacion-es'] = 2; }],
  ['un escalón de una destreza de 4.º sin plantillas', (d) => { for (const p of d.plantillas) delete p.destrezas_cuarto['problema-con-el-dato-escondido']; }],
  ['un ejemplo del mapa de 4.º que ya no cabe en su plantilla', (d) => { buscar(d, 'folios-que-quedan').huecos.k.e4 = { valores: [25, 50, 100] }; }],
];

function buscar(datos, id) {
  const plantilla = datos.plantillas.find((p) => p.id === id);
  if (!plantilla) throw new Error(`La autoprueba no encuentra la plantilla «${id}»`);
  return plantilla;
}

function autoprueba(datos, opciones) {
  let detectados = 0;
  for (const [nombre, estropear] of ESTROPICIOS) {
    const copia = JSON.parse(JSON.stringify(datos));
    estropear(copia);
    const { errores } = comprobarTodo(copia, { ...opciones, casos: Math.min(opciones.casos, 60) });
    if (errores.length) detectados += 1;
    console.log(`${errores.length ? '  detectado  ' : '  SE ESCAPA  '} ${nombre}${errores.length ? ` → ${errores[0].slice(0, 110)}` : ''}`);
  }
  console.log(`\nAutoprueba: ${detectados} de ${ESTROPICIOS.length} estropicios detectados.`);
  return detectados === ESTROPICIOS.length;
}

// ───────────────────────── Salida por pantalla ─────────────────────────

function enseñarCaso(plantilla, caso) {
  const respuesta = caso.respuesta.segunda === null
    ? `${escribirNumero(caso.respuesta.principal)} ${plantilla.respuesta.unidad}`
    : `${escribirNumero(caso.respuesta.principal)} ${plantilla.respuesta.unidad} y sobran ${caso.respuesta.segunda} ${plantilla.respuesta.segunda.unidad}`;
  return `${caso.texto.enunciado.join(' ')}\n      ${caso.texto.pregunta}\n      → ${respuesta}`;
}

function imprimirTablaCuarto(datos, fichas, mapa) {
  const fichaDe = new Map(fichas.map((f) => [f.id, f]));
  const ids = problemasDeCuarto(mapa);
  console.log(`| Plantilla | ${ids.map((id) => `«${id}»`).join(' | ')} | Ejemplo con números de 4.º (e4) | Respuesta |`);
  console.log(`|---|${ids.map(() => '---').join('|')}|---|---|`);
  for (const p of datos.plantillas) {
    const caso = fichaDe.get(p.id)?.ejemplo.e4;
    const respuesta = !caso ? '—' : caso.respuesta.segunda === null ? `${escribirNumero(caso.respuesta.principal)} ${p.respuesta.unidad}` : `${escribirNumero(caso.respuesta.principal)} ${p.respuesta.unidad} y sobran ${caso.respuesta.segunda} ${p.respuesta.segunda.unidad}`;
    console.log(`| \`${p.id}\` | ${ids.map((id) => (p.destrezas_cuarto?.[id] ? `escalón ${p.destrezas_cuarto[id]}` : '—')).join(' | ')} | ${caso ? `${caso.texto.enunciado.join(' ')} *${caso.texto.pregunta}*` : '—'} | ${respuesta} |`);
  }
}

function imprimirTabla(datos, fichas) {
  const fichaDe = new Map(fichas.map((f) => [f.id, f]));
  const nombreTipo = Object.fromEntries(datos.tipos.map((t) => [t.id, t.nombre]));
  const sePregunta = { final: 'lo que hay al final', cambio: 'lo que ha cambiado', inicial: 'lo que había al principio', todo: 'el total', parte: 'una parte', comparada: 'la cantidad que se compara', diferencia: 'la diferencia', referente: 'la cantidad con la que se compara', 'la-otra-cantidad': 'la otra cantidad', total: 'el total', 'tamano-del-grupo': 'lo que toca a cada grupo', 'numero-de-grupos': 'cuántos grupos' };
  const operacionConTilde = { suma: 'suma', resta: 'resta', multiplicacion: 'multiplicación', division: 'división' };
  console.log('| N.º | Plantilla | Situación | Se pregunta | Operación | Palabra clave | ¿Engaña? | Dato que sobra | «¿Qué operación es?» | «Problema de un paso» |');
  console.log('|---|---|---|---|---|---|---|---|---|---|');
  datos.plantillas.forEach((p, i) => {
    const clave = p.palabra_clave ? `«${p.palabra_clave.palabra}» ${p.palabra_clave.acierta ? '(acierta)' : '(falla)'}` : '—';
    const sobrante = p.sobrante ? (p.sobrante.donde === 'dibujo' ? 'en el dibujo' : 'en el texto') : '—';
    const unPaso = p.destrezas['problema-de-un-paso'] ? `escalón ${p.destrezas['problema-de-un-paso']}` : `no (${p.destrezas.despues})`;
    const queOperacion = p.destrezas['que-operacion-es'] ? `escalón ${p.destrezas['que-operacion-es']}` : 'no';
    console.log(`| ${i + 1} | \`${p.id}\` | ${nombreTipo[p.tipo]} (${p.codigo}) | ${sePregunta[p.incognita] || p.incognita} | ${[].concat(p.operacion).map((o) => operacionConTilde[o]).join(' y ')} | ${clave} | ${p.lenguaje_que_engana ? 'sí' : 'no'} | ${sobrante} | ${queOperacion} | ${unPaso} |`);
  });
  console.log('\n| Plantilla | Ejemplo (escalón de tamaño 1) | Respuesta |');
  console.log('|---|---|---|');
  for (const p of datos.plantillas) {
    const caso = fichaDe.get(p.id)?.ejemplo.e1;
    if (!caso) continue;
    const respuesta = caso.respuesta.segunda === null ? `${escribirNumero(caso.respuesta.principal)} ${p.respuesta.unidad}` : `${caso.respuesta.principal} ${p.respuesta.unidad} y sobran ${caso.respuesta.segunda} ${p.respuesta.segunda.unidad}`;
    console.log(`| \`${p.id}\` | ${caso.texto.enunciado.join(' ')} *${caso.texto.pregunta}* | ${respuesta} |`);
  }
}

function principal() {
  const opciones = Object.fromEntries(process.argv.slice(2).map((a) => {
    const [clave, ...resto] = a.replace(/^--/, '').split('=');
    return [clave, resto.length ? resto.join('=') : true];
  }));
  const rutaDatos = path.resolve(typeof opciones.datos === 'string' ? opciones.datos : path.join(AQUI, '..', 'datos', 'problemas-tablon.json'));
  const rutaMapa = path.resolve(typeof opciones.mapa === 'string' ? opciones.mapa : path.join(AQUI, '..', 'datos', 'mapa-destrezas.json'));
  const datos = JSON.parse(fs.readFileSync(rutaDatos, 'utf8'));
  const mapa = fs.existsSync(rutaMapa) ? JSON.parse(fs.readFileSync(rutaMapa, 'utf8')) : null;
  const ajustes = { semilla: Number(opciones.semilla) || 20261129, casos: Number(opciones.casos) || 200, mapa };

  if (opciones.autoprueba) {
    const limpio = comprobarTodo(datos, ajustes);
    if (limpio.errores.length) { console.error('Antes de la autoprueba el archivo tiene que estar sin errores.'); process.exit(1); }
    process.exit(autoprueba(datos, ajustes) ? 0 : 1);
  }

  const { errores, notas, fichas, resumen } = comprobarTodo(datos, ajustes);

  if (opciones.tabla) { imprimirTabla(datos, fichas); process.exit(errores.length ? 1 : 0); }
  if (opciones['tabla-cuarto']) { imprimirTablaCuarto(datos, fichas, mapa); process.exit(errores.length ? 1 : 0); }

  if (opciones.fichas) {
    console.log('| Plantilla | Casos | Descartes | Casos distintos (e1 · e2 · e3 · e4) | Respuesta, de… a… | Palabras, como mucho |');
    console.log('|---|---|---|---|---|---|');
    for (const f of fichas) console.log(`| \`${f.id}\` | ${f.casos} | ${f.descartes} | ${[...ESCALONES, E4].map((e) => f.porEscalon[e] ?? '—').join(' · ')} | ${escribirNumero(f.respuestaMin)} a ${escribirNumero(f.respuestaMax)} | ${f.palabrasMax} |`);
    console.log('');
  }

  if (opciones.muestra) {
    for (const plantilla of datos.plantillas) {
      if (typeof opciones.muestra === 'string' && opciones.muestra !== plantilla.id) continue;
      const ficha = fichas.find((f) => f.id === plantilla.id);
      if (!ficha) continue;
      console.log(`\n${plantilla.id} · ${plantilla.tipo} (${plantilla.codigo})${plantilla.lenguaje_que_engana ? ' · lenguaje que engaña' : ''}`);
      for (const [clave, caso] of Object.entries(ficha.ejemplo)) console.log(`  ${clave}: ${enseñarCaso(plantilla, caso)}`);
    }
    for (const abierto of resumen.abiertos) {
      if (typeof opciones.muestra === 'string' && opciones.muestra !== abierto.id) continue;
      console.log(`\n${abierto.id} · pedido abierto`);
      for (const [escalon, ejemplo] of Object.entries(abierto.ejemplo || {})) console.log(`  ${escalon}: ${ejemplo.texto}\n      ${ejemplo.soluciones.length} soluciones; por ejemplo ${JSON.stringify(ejemplo.soluciones[0])}`);
    }
    console.log('');
  }

  console.log(`Plantillas: ${resumen.plantillas} (${Object.entries(resumen.porTipo).map(([t, n]) => `${t} ${n}`).join(', ')}).`);
  console.log(`Salen con la primera calle: ${resumen.primeraCalle}. En «problema de un paso»: ${resumen.enUnPaso}. En «¿qué operación es?»: ${resumen.enQueOperacion}.`);
  console.log(`Con lenguaje que engaña: ${resumen.enganan}. Admiten dato que sobra: ${resumen.conSobrante} (${resumen.sobranteEnDibujo} en el dibujo y ${resumen.sobranteEnTexto} en el texto).`);
  console.log(`Casos fabricados y comprobados: ${resumen.casos} (${ajustes.casos} por plantilla, escalón y variante; semilla ${ajustes.semilla}). Descartados y vueltos a sacar: ${resumen.descartes}.`);
  console.log(`Enunciado más largo: ${resumen.palabrasMax} palabras. Respuesta mayor: ${escribirNumero(resumen.respuestaMax)} (en los tamaños de 3.º, ${escribirNumero(resumen.respuestaMaxTercero)}).`);
  const frase = (a) => `acierta siempre en ${a.aciertan}, falla siempre en ${a.fallan} y no encuentra palabra en ${a.sinClave}, de ${a.total}`;
  console.log(`El atajo de la palabra clave, en «problema de un paso»: ${frase(resumen.atajoEnUnPaso)}.`);
  console.log(`El atajo de la palabra clave, en «¿qué operación es?»: ${frase(resumen.atajoEnQueOperacion)}.`);
  console.log(`Plantillas de «problema de un paso» que no se dejan resolver con el atajo, por escalón: ${[1, 2, 3].map((e) => `hasta el ${e}, ${resumen.atajoPorEscalon[e].total - resumen.atajoPorEscalon[e].aciertan} de ${resumen.atajoPorEscalon[e].total}`).join('; ')}.`);
  console.log(`Ejemplos ya escritos en el concepto, el mapa y los textos que salen de su plantilla: ${resumen.ejemplosDeReferencia}.`);
  console.log(`En 4.º: salen ${resumen.primeraCalleCuarto} plantillas, con ${resumen.casosCuarto} casos fabricados en el tamaño e4 (techo de 4.º); respuesta mayor en e4: ${escribirNumero(resumen.respuestaMaxCuarto)}.`);
  console.log(`En 4.º, plantillas por destreza: ${Object.entries(resumen.porDestrezaCuarto).map(([id, n]) => `${id} ${n}`).join(', ')}.`);
  for (const [id, porEscalon] of Object.entries(resumen.atajoCuarto)) console.log(`En 4.º, «${id}»: no se dejan resolver con el atajo ${[1, 2, 3].map((e) => `hasta el ${e}, ${porEscalon[e].total - porEscalon[e].aciertan} de ${porEscalon[e].total}`).join('; ')}.`);
  for (const abierto of resumen.abiertos) {
    console.log(`Pedido abierto «${abierto.id}»: ${Object.keys(abierto.porEscalon).map((e) => `${e}: ${abierto.porEscalon[e].variantes} variantes, de ${abierto.porEscalon[e].solucionesMin} a ${abierto.porEscalon[e].solucionesMax} soluciones`).join(' · ')}.`);
  }
  if (notas.length) { console.log(`\nNotas (${notas.length}):`); for (const nota of notas) console.log('  · ' + nota); }
  if (errores.length) {
    console.log(`\nERRORES (${errores.length}):`);
    for (const e of errores) console.log('  ✗ ' + e);
    process.exit(1);
  }
  console.log('\nTodo cuadra: 0 errores.');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) principal();
