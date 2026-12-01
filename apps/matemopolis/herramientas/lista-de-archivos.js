#!/usr/bin/env node
// Matemópolis · la lista de archivos para jugar sin internet (tarea 17 de
// diseno/09-entrega-0-prototipo.md; sección 08, apartado 10).
//
// Recorre la carpeta de una página del juego, sigue lo que cada archivo carga y escribe dos
// archivos que nadie toca a mano:
//   prototipo/sw.js           el programa del navegador que guarda una copia del juego y lo sirve
//                             desde ella, con la lista de archivos y la huella de cada uno
//   prototipo/ui/version.js   el número de versión que enseña la portada
//
// Uso (desde cualquier carpeta):
//   node apps/matemopolis/herramientas/lista-de-archivos.js               pone la lista al día
//   node apps/matemopolis/herramientas/lista-de-archivos.js --comprobar   no escribe: dice si está al día
//   node apps/matemopolis/herramientas/lista-de-archivos.js --ver         enseña la lista y no escribe
//   opciones: --numero=7 (fuerza el número de versión)
//
// HAY QUE PASARLA DESPUÉS DE CAMBIAR CUALQUIER ARCHIVO DEL JUEGO. El navegador solo se entera
// de que hay una versión nueva si cambia sw.js, y sw.js solo cambia aquí. Si no se pasa, los
// ordenadores que ya tienen su copia siguen con la vieja. Lo vigila pruebas/sin-internet.test.js.
//
// El número de versión es «p0.7-3fa9c1»: la serie, un número que sube de uno en uno cada vez
// que cambia algo, y el principio de la huella de todos los archivos juntos. Dos ordenadores
// con el mismo número tienen exactamente los mismos archivos.
//
// Qué entra en la lista:
//   1. todo lo que hay en la carpeta de la página, menos las herramientas, las capturas de
//      pantalla de las revisiones (prototipo/capturas/) y el propio sw.js;
//   2. todo lo que esos archivos cargan, estén donde estén dentro del juego: los «import» de
//      cada programa, lo que una página pone en «src» y «href», los «url()» de una hoja de
//      estilos y cualquier ruta escrita entera entre comillas que lleve a un archivo que existe
//      (así entran los datos: '../../datos/economia.json').
// Lo que no entra aunque esté ahí: lo de «aparte» (el modo con dibujos, que el piloto no usa).
// Una ruta montada a trozos no se puede seguir: la prueba avisa si alguien la escribe.

import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Lo que hace falta saber de la página del prototipo. Las rutas son relativas a la raíz del juego. */
export const PROTOTIPO = Object.freeze({
  carpeta: 'prototipo',
  sw: 'prototipo/sw.js',
  version: 'prototipo/ui/version.js',
  serie: 'p0',
  // El nombre de la copia en el navegador: lleva el prefijo del juego, como lo guardado.
  prefijo: 'matemopolis-p0-copia-',
  // Carpetas que no son del juego: herramientas de Node, pruebas y las capturas de pantalla
  // que se guardan al revisar el prototipo (cuatro megas que ningún ordenador tiene que bajarse).
  fuera: Object.freeze(['herramientas', 'pruebas', 'capturas']),
  // Archivos del juego que la copia sin internet NO lleva: los del modo con dibujos
  // (prototipo/?dibujos), que el piloto no usa. Sin red y con «?dibujos», ui/con-dibujos.js no
  // los encuentra y el juego sigue sin dibujos. Así la descarga del piloto no crece.
  aparte: Object.freeze(['prototipo/ui/dibujos.js', 'prototipo/ui/dibujos.css']),
});

// Lo que un navegador puede pedir. Lo demás (apuntes, copias de trabajo) no entra en la lista.
const TIPOS = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
});
const esDelNavegador = (ruta) => TIPOS[path.posix.extname(ruta)] !== undefined;

// ---------------------------------------------------------------------------------------------
// La huella de un archivo
// ---------------------------------------------------------------------------------------------

/**
 * Quita los retornos de carro que van delante de un salto de línea. Así un archivo guardado en
 * Windows y el mismo archivo publicado tienen la misma huella. El programa del navegador hace
 * lo mismo antes de comparar.
 */
export function sinRetornos(bytes) {
  const limpio = new Uint8Array(bytes.length);
  let n = 0;
  for (let i = 0; i < bytes.length; i += 1) {
    if (bytes[i] === 13 && bytes[i + 1] === 10) continue;
    limpio[n] = bytes[i];
    n += 1;
  }
  return limpio.subarray(0, n);
}

/** La huella de un contenido: SHA-256 en hexadecimal, sin contar los retornos de carro. */
export function huellaDe(bytes) {
  return createHash('sha256').update(sinRetornos(bytes)).digest('hex');
}

// ---------------------------------------------------------------------------------------------
// Qué carga cada archivo
// ---------------------------------------------------------------------------------------------

const sinColas = (ruta) => ruta.replace(/[?#].*$/, '');

/**
 * Las rutas que nombra un archivo, tal como están escritas. Cada una con «obligada»: true si es
 * un «import» o un «src»/«href» (si el archivo no existe, la página se rompe) y false si es una
 * ruta suelta entre comillas (entra en la lista solo si el archivo existe).
 */
export function rutasQueNombra(texto, extension) {
  const halladas = [];
  const pon = (ruta, obligada) => { if (ruta) halladas.push({ ruta, obligada }); };
  if (extension === '.js' || extension === '.mjs') {
    // import … from '…' y export … from '…', aunque ocupen varias líneas. Tienen que empezar la
    // línea: así un ejemplo escrito en un comentario no cuenta.
    for (const m of texto.matchAll(/(?:^|\n)[ \t]*(?:import|export)\b[^'"`;]*?\bfrom[ \t]*['"]([^'"\n]+)['"]/g)) pon(m[1], true);
    for (const m of texto.matchAll(/(?:^|\n)[ \t]*import[ \t]*['"]([^'"\n]+)['"]/g)) pon(m[1], true);
    // Cualquier otra ruta escrita entera: import('…'), new URL('…', import.meta.url), fetch('…').
    for (const m of texto.matchAll(/['"`](\.{1,2}\/[^'"`\n$]*)['"`]/g)) pon(m[1], false);
  } else if (extension === '.html') {
    for (const m of texto.matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/g)) {
      const ruta = m[1];
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(ruta)) continue; // otra página de internet, un «mailto:», un ancla
      pon(ruta, true);
    }
  } else if (extension === '.css') {
    for (const m of texto.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) if (!/^(?:data:|[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(m[1])) pon(m[1], true);
    for (const m of texto.matchAll(/@import\s+["']([^"']+)["']/g)) pon(m[1], true);
  }
  return halladas;
}

/** Las rutas montadas a trozos, que esta herramienta no puede seguir. Devuelve las líneas. */
export function rutasATrozos(texto) {
  const pegas = [];
  texto.split('\n').forEach((linea, n) => {
    if (/^\s*(\/\/|\*|\/\*)/.test(linea)) return;
    if (/\b(?:fetch|import)\s*\(\s*`[^`]*\$\{/.test(linea) || /\bnew\s+URL\s*\(\s*`[^`]*\$\{/.test(linea)) pegas.push(n + 1);
  });
  return pegas;
}

// ---------------------------------------------------------------------------------------------
// La lista
// ---------------------------------------------------------------------------------------------

function recorrer(raiz, carpeta, fuera) {
  const lista = [];
  const entrar = (relativa) => {
    for (const entrada of fs.readdirSync(path.join(raiz, relativa), { withFileTypes: true })) {
      if (entrada.name.startsWith('.')) continue;
      const ruta = path.posix.join(relativa, entrada.name);
      if (entrada.isDirectory()) {
        if (!fuera.includes(entrada.name)) entrar(ruta);
      } else if (entrada.isFile() && esDelNavegador(ruta)) lista.push(ruta);
    }
  };
  entrar(carpeta);
  return lista;
}

/**
 * La lista de archivos que hacen falta para jugar, con rutas relativas a la raíz del juego y
 * en orden. Lanza un error, con el archivo y la ruta, si un programa carga algo que no existe,
 * algo de fuera del juego o una pieza que el navegador no tiene.
 */
export function listar(raiz = RAIZ, config = PROTOTIPO) {
  const existe = (ruta) => ruta === config.version || (fs.existsSync(path.join(raiz, ruta)) && fs.statSync(path.join(raiz, ruta)).isFile());
  const vistos = new Set();
  const aparte = new Set(config.aparte ?? []);
  const cola = [...recorrer(raiz, config.carpeta, config.fuera).filter((ruta) => !aparte.has(ruta)), config.version];
  const pegas = [];
  while (cola.length > 0) {
    const archivo = cola.pop();
    if (vistos.has(archivo) || archivo === config.sw) continue;
    vistos.add(archivo);
    const extension = path.posix.extname(archivo);
    if (!['.js', '.mjs', '.html', '.css'].includes(extension)) continue;
    if (archivo === config.version && !fs.existsSync(path.join(raiz, archivo))) continue; // aún no se ha escrito
    const texto = fs.readFileSync(path.join(raiz, archivo), 'utf8');
    for (const { ruta, obligada } of rutasQueNombra(texto, extension)) {
      if (!/^\.{0,2}\//.test(ruta) && (extension === '.js' || extension === '.mjs')) {
        pegas.push(`${archivo} carga «${ruta}», que no es un archivo del juego: el navegador no lo tiene`);
        continue;
      }
      let destino = path.posix.normalize(path.posix.join(path.posix.dirname(archivo), sinColas(ruta)));
      if (ruta.endsWith('/') || sinColas(ruta) === '.') destino = path.posix.join(destino, 'index.html');
      if (destino.startsWith('..') || ruta.startsWith('/')) {
        if (obligada) pegas.push(`${archivo} carga «${ruta}», que está fuera de la carpeta del juego`);
        continue;
      }
      if (!existe(destino)) {
        if (obligada) pegas.push(`${archivo} carga «${ruta}», y ese archivo no existe`);
        continue;
      }
      if (destino.split('/').some((trozo) => config.fuera.includes(trozo))) {
        // Una herramienta o una prueba no es del juego: si solo se nombra, no entra en la lista.
        if (obligada) pegas.push(`${archivo} carga «${ruta}», que es una herramienta y no va al navegador`);
        continue;
      }
      if (!esDelNavegador(destino) || aparte.has(destino)) continue;
      if (!vistos.has(destino)) cola.push(destino);
    }
  }
  if (pegas.length > 0) throw new Error(`La lista de archivos no se puede hacer:\n  ${pegas.join('\n  ')}`);
  return [...vistos].sort();
}

/**
 * La lista con la huella de cada archivo y la huella de todos juntos. El archivo de la versión
 * no entra en la huella del conjunto, porque se escribe a partir de ella.
 */
export function calcular(raiz = RAIZ, config = PROTOTIPO) {
  const rutas = listar(raiz, config);
  const archivos = rutas.filter((ruta) => ruta !== config.version).map((ruta) => ({ ruta, huella: huellaDe(fs.readFileSync(path.join(raiz, ruta))) }));
  const junto = createHash('sha256');
  junto.update(`${huellaDe(Buffer.from(PLANTILLA_DEL_SW, 'utf8'))}\n`);
  for (const { ruta, huella } of archivos) junto.update(`${ruta}\t${huella}\n`);
  return { archivos, huella: junto.digest('hex') };
}

// ---------------------------------------------------------------------------------------------
// Los dos archivos que se escriben
// ---------------------------------------------------------------------------------------------

const versionCon = (config, numero, huella) => `${config.serie}.${numero}-${huella.slice(0, 6)}`;

/** El texto de ui/version.js. */
export function textoDeLaVersion(version) {
  return [
    '// Matemópolis · el número de versión que enseña la portada.',
    '// ESTE ARCHIVO NO SE TOCA A MANO: lo escribe herramientas/lista-de-archivos.js.',
    '',
    `export const VERSION_DEL_JUEGO = '${version}';`,
    '',
  ].join('\n');
}

// El programa del navegador. Es un programa clásico, no un módulo: Firefox 115 no carga módulos
// aquí. Lo que va entre «@@» lo rellena textoDelSw.
const PLANTILLA_DEL_SW = `// Matemópolis · el programa que deja jugar sin internet (sección 08, apartado 10).
// ESTE ARCHIVO NO SE TOCA A MANO: lo escribe herramientas/lista-de-archivos.js, que hay que
// pasar después de cambiar cualquier archivo del juego. Lo vigila pruebas/sin-internet.test.js.
//
// Qué hace:
//   - La primera vez que se abre el juego, baja todos los archivos de la lista y comprueba la
//     huella de cada uno. La copia se guarda entera o no se guarda: si falta uno, o uno es de
//     otra versión, no queda nada a medias y se sigue con lo que hubiera.
//   - Desde entonces el juego se sirve siempre desde la copia, haya red o no.
//   - Una versión nueva se baja mientras se juega con la de antes, y se ve la siguiente vez que
//     se abre el juego. Nunca se mezclan archivos de dos versiones.
'use strict';

const VERSION = '@@VERSION@@';
const PREFIJO = '@@PREFIJO@@';
const COPIA = PREFIJO + VERSION;
const PORTADA = 'index.html';

// Cada archivo que hace falta para jugar: su ruta desde aquí, su huella y su tipo.
const ARCHIVOS = @@ARCHIVOS@@;

const direccionDe = (ruta) => new URL(ruta, self.location.href).href;
const CARPETA = direccionDe('./');
const DIRECCIONES = new Set(ARCHIVOS.map((archivo) => direccionDe(archivo[0])));

// La huella de un contenido: SHA-256 en hexadecimal, sin contar los retornos de carro que van
// delante de un salto de línea (así vale igual un archivo guardado en Windows).
async function huellaDe(bytes) {
  const limpio = new Uint8Array(bytes.length);
  let n = 0;
  for (let i = 0; i < bytes.length; i += 1) {
    if (bytes[i] === 13 && bytes[i + 1] === 10) continue;
    limpio[n] = bytes[i];
    n += 1;
  }
  const resumen = new Uint8Array(await crypto.subtle.digest('SHA-256', limpio.subarray(0, n)));
  let texto = '';
  for (let i = 0; i < resumen.length; i += 1) texto += (resumen[i] < 16 ? '0' : '') + resumen[i].toString(16);
  return texto;
}

// Baja un archivo sin pasar por la memoria del navegador y comprueba que es el de esta versión.
async function bajar(archivo) {
  const ruta = archivo[0];
  const respuesta = await fetch(new Request(direccionDe(ruta), { cache: 'reload' }));
  if (!respuesta.ok) throw new Error('No llega ' + ruta + ' (' + respuesta.status + ')');
  const bytes = new Uint8Array(await respuesta.arrayBuffer());
  if ((await huellaDe(bytes)) !== archivo[1]) throw new Error(ruta + ' no es el de la versión ' + VERSION);
  // Se guarda una respuesta limpia: el contenido y su tipo, sin nada más.
  return [direccionDe(ruta), new Response(bytes, { status: 200, headers: { 'Content-Type': archivo[2] } })];
}

// Primero se baja y se comprueba todo; solo entonces se guarda.
async function instalar() {
  const bajados = await Promise.all(ARCHIVOS.map(bajar));
  const copia = await caches.open(COPIA);
  try {
    await Promise.all(bajados.map((par) => copia.put(par[0], par[1])));
  } catch (fallo) {
    await caches.delete(COPIA);
    throw fallo;
  }
}

// Al empezar a servir, se tiran las copias de versiones anteriores de este juego (y solo de este).
async function activar() {
  const nombres = await caches.keys();
  await Promise.all(nombres.filter((nombre) => nombre.startsWith(PREFIJO) && nombre !== COPIA).map((nombre) => caches.delete(nombre)));
  await self.clients.claim();
}

// Lo que es del juego sale de la copia. Si la copia ha perdido un archivo, se pide a la red.
async function responder(pedido, clave) {
  const copia = await caches.open(COPIA);
  const guardada = await copia.match(clave);
  return guardada || fetch(pedido);
}

self.addEventListener('install', (suceso) => { suceso.waitUntil(instalar()); });
self.addEventListener('activate', (suceso) => { suceso.waitUntil(activar()); });
self.addEventListener('fetch', (suceso) => {
  const pedido = suceso.request;
  if (pedido.method !== 'GET') return;
  const direccion = new URL(pedido.url);
  direccion.search = '';
  direccion.hash = '';
  // La carpeta, sin más, es su portada.
  const clave = direccion.href === CARPETA ? direccionDe(PORTADA) : direccion.href;
  if (!DIRECCIONES.has(clave)) return; // lo que no es del juego va por la red, como siempre
  suceso.respondWith(responder(pedido, clave));
});
`;

/** El texto de sw.js para una versión y una lista ([{ ruta, huella }], con rutas desde la raíz). */
export function textoDelSw({ version, archivos, config = PROTOTIPO }) {
  const filas = archivos.map(({ ruta, huella }) => {
    const desdeLaCarpeta = path.posix.relative(config.carpeta, ruta);
    return `  [${JSON.stringify(desdeLaCarpeta)}, '${huella}', '${TIPOS[path.posix.extname(ruta)]}'],`;
  });
  return PLANTILLA_DEL_SW
    .replace('@@VERSION@@', () => version)
    .replace('@@PREFIJO@@', () => config.prefijo)
    .replace('@@ARCHIVOS@@', () => `[\n${filas.join('\n')}\n]`);
}

/** Lo que dice el sw.js que hay en la carpeta: { version, numero, archivos } o null si no hay. */
export function leerElSw(raiz = RAIZ, config = PROTOTIPO) {
  const ruta = path.join(raiz, config.sw);
  if (!fs.existsSync(ruta)) return null;
  const texto = fs.readFileSync(ruta, 'utf8');
  const version = /const VERSION = '([^']+)';/.exec(texto);
  const lista = /const ARCHIVOS = (\[[\s\S]*?\n\]);/.exec(texto);
  if (!version || !lista) return { texto, version: null, numero: null, archivos: [] };
  const numero = new RegExp(`^${config.serie}\\.(\\d+)-`).exec(version[1]);
  let archivos = [];
  try {
    // Las filas van con comillas simples y coma final: se pasan a JSON para leerlas.
    archivos = JSON.parse(lista[1].replace(/'/g, '"').replace(/,(\s*\])/g, '$1'))
      .map(([relativa, huella]) => ({ ruta: path.posix.normalize(path.posix.join(config.carpeta, relativa)), huella }));
  } catch {
    archivos = [];
  }
  return { texto, version: version[1], numero: numero ? Number(numero[1]) : null, archivos };
}

/**
 * Los dos archivos tal como tienen que quedar. El número se conserva si nada ha cambiado y sube
 * uno si ha cambiado algo; «numero» lo fuerza.
 */
export function preparar(raiz = RAIZ, config = PROTOTIPO, { numero = null } = {}) {
  const { archivos, huella } = calcular(raiz, config);
  const anterior = leerElSw(raiz, config);
  let n = numero;
  if (n === null) {
    const igual = anterior && anterior.version === versionCon(config, anterior.numero, huella);
    n = igual ? anterior.numero : ((anterior && anterior.numero) || 0) + 1;
  }
  const version = versionCon(config, n, huella);
  const textoVersion = textoDeLaVersion(version);
  const conVersion = [...archivos, { ruta: config.version, huella: huellaDe(Buffer.from(textoVersion, 'utf8')) }].sort((a, b) => (a.ruta < b.ruta ? -1 : 1));
  return { version, numero: n, huella, archivos: conVersion, textoVersion, textoSw: textoDelSw({ version, archivos: conVersion, config }) };
}

/**
 * Dice si lo escrito está al día, sin tocar nada. Devuelve { alDia, pegas, version }: cada pega
 * es una frase que dice qué archivo sobra, falta o ha cambiado.
 */
export function comprobar(raiz = RAIZ, config = PROTOTIPO) {
  const pegas = [];
  const escrito = leerElSw(raiz, config);
  if (!escrito) return { alDia: false, pegas: [`no existe ${config.sw}`], version: null };
  if (escrito.numero === null) return { alDia: false, pegas: [`${config.sw} no lleva un número de versión de la serie ${config.serie}`], version: escrito.version };
  const debe = preparar(raiz, config, { numero: escrito.numero });
  const antes = new Map(escrito.archivos.map((a) => [a.ruta, a.huella]));
  const ahora = new Map(debe.archivos.map((a) => [a.ruta, a.huella]));
  for (const ruta of ahora.keys()) if (!antes.has(ruta)) pegas.push(`falta en la lista: ${ruta}`);
  for (const ruta of antes.keys()) if (!ahora.has(ruta)) pegas.push(`sobra en la lista (ya no existe o ya no se carga): ${ruta}`);
  for (const [ruta, huella] of ahora) if (antes.has(ruta) && antes.get(ruta) !== huella && ruta !== config.version) pegas.push(`ha cambiado desde que se hizo la lista: ${ruta}`);
  const rutaVersion = path.join(raiz, config.version);
  const versionEscrita = fs.existsSync(rutaVersion) ? fs.readFileSync(rutaVersion, 'utf8') : null;
  if (pegas.length === 0 && debe.version !== escrito.version) pegas.push(`la versión escrita es ${escrito.version} y a estos archivos les toca ${debe.version}`);
  if (pegas.length === 0 && versionEscrita !== debe.textoVersion) pegas.push(`${config.version} no dice la versión ${debe.version}`);
  if (pegas.length === 0 && escrito.texto !== debe.textoSw) pegas.push(`${config.sw} no es el que escribe la herramienta: alguien lo ha tocado a mano o ha cambiado su plantilla`);
  return { alDia: pegas.length === 0, pegas, version: escrito.version };
}

/** Escribe los dos archivos si hace falta. Devuelve { version, cambiado }. */
export function escribir(raiz = RAIZ, config = PROTOTIPO, opciones = {}) {
  const debe = preparar(raiz, config, opciones);
  let cambiado = false;
  for (const [ruta, texto] of [[config.version, debe.textoVersion], [config.sw, debe.textoSw]]) {
    const destino = path.join(raiz, ruta);
    if (fs.existsSync(destino) && fs.readFileSync(destino, 'utf8') === texto) continue;
    fs.writeFileSync(destino, texto);
    cambiado = true;
  }
  return { version: debe.version, cambiado, archivos: debe.archivos };
}

// ---------------------------------------------------------------------------------------------
// Desde la línea de órdenes
// ---------------------------------------------------------------------------------------------

function principal() {
  const opciones = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
  for (const nombre of Object.keys(opciones)) if (!['comprobar', 'ver', 'numero'].includes(nombre)) throw new Error(`No conozco la opción --${nombre}`);
  if (opciones.ver) {
    const { archivos, huella } = calcular();
    for (const a of archivos) console.log(`${a.huella.slice(0, 10)}  ${a.ruta}`);
    console.log(`${archivos.length} archivos (más ${PROTOTIPO.version}); huella de todos juntos: ${huella.slice(0, 6)}`);
    return;
  }
  if (opciones.comprobar) {
    const r = comprobar();
    if (r.alDia) {
      console.log(`La lista está al día: versión ${r.version}.`);
      return;
    }
    console.error(`La lista de archivos para jugar sin internet NO está al día (versión escrita: ${r.version ?? 'ninguna'}):`);
    for (const pega of r.pegas) console.error(`  ${pega}`);
    console.error('Se arregla con:  node apps/matemopolis/herramientas/lista-de-archivos.js');
    process.exitCode = 1;
    return;
  }
  const numero = opciones.numero === undefined ? null : Number(opciones.numero);
  if (numero !== null && !(Number.isInteger(numero) && numero >= 1)) throw new Error('--numero tiene que ser un número entero, del 1 en adelante');
  const r = escribir(RAIZ, PROTOTIPO, { numero });
  console.log(r.cambiado ? `Lista escrita: versión ${r.version}, ${r.archivos.length} archivos.` : `Nada ha cambiado: sigue la versión ${r.version} (${r.archivos.length} archivos).`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) principal();
