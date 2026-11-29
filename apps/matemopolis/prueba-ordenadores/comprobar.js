// Comprueba la página de prueba de los ordenadores con un navegador manejado por programa.
//
//   node apps/matemopolis/prueba-ordenadores/comprobar.js
//   node apps/matemopolis/prueba-ordenadores/comprobar.js --capturas /otra/carpeta
//
// Sirve la página con .claude/serve.js (puerto 4321), hace la primera visita con un «usuario de alumno»
// (un perfil del navegador guardado en disco), cierra el navegador y vuelve:
//   · con el mismo perfil, como si fuera el mismo ordenador y el mismo usuario;
//   · con el mismo perfil diciendo «estoy en otro ordenador», que es lo que se vería si el centro
//     guarda el perfil del usuario en la red (la partida sigue al niño);
//   · con perfiles nuevos, como un ordenador que lo borra todo o un usuario que no viaja.
// Hace capturas a 1366 × 768, a otros tamaños y en un móvil.
// Necesita Playwright, que está instalado fuera del repositorio. No forma parte de la página.

import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import http from 'node:http';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, '..', '..', '..');
const DIRECCION = 'http://localhost:4321/apps/matemopolis/prueba-ordenadores/';

const args = process.argv.slice(2);
const carpetaCapturas = path.resolve(args.includes('--capturas') ? args[args.indexOf('--capturas') + 1] : path.join(aqui, 'capturas'));

function cargarPlaywright() {
  const pedir = createRequire(import.meta.url);
  for (const sitio of ['playwright', '/opt/node-tools/node_modules/playwright']) {
    try { return pedir(sitio); } catch { /* se prueba el siguiente */ }
  }
  throw new Error('No encuentro Playwright. Esta comprobación solo funciona donde esté instalado.');
}

function responde(direccion) {
  return new Promise((resolver) => {
    const peticion = http.get(direccion, (respuesta) => { respuesta.resume(); resolver(respuesta.statusCode === 200); });
    peticion.on('error', () => resolver(false));
    peticion.setTimeout(1500, () => { peticion.destroy(); resolver(false); });
  });
}

// Arranca el servidor del repositorio si no hay ya uno en el puerto 4321.
async function arrancarServidor() {
  if (await responde(DIRECCION)) return { parar: () => {} };
  const proceso = spawn(process.execPath, [path.join(raiz, '.claude', 'serve.js')], { stdio: 'ignore' });
  for (let i = 0; i < 40; i += 1) {
    if (await responde(DIRECCION)) return { parar: () => proceso.kill() };
    await new Promise((r) => setTimeout(r, 150));
  }
  proceso.kill();
  throw new Error('El servidor no arranca en el puerto 4321.');
}

const { chromium, devices } = cargarPlaywright();
const servidor = await arrancarServidor();
const trabajo = await mkdtemp(path.join(os.tmpdir(), 'matemopolis-prueba-'));
await mkdir(carpetaCapturas, { recursive: true });
// Las capturas se rehacen enteras: se quitan las de una pasada anterior.
for (const viejo of await readdir(carpetaCapturas)) if (viejo.endsWith('.png')) await rm(path.join(carpetaCapturas, viejo));

const ORDENADOR = { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 };
const MOVIL = { ...devices['Pixel 7'], deviceScaleFactor: 1.5 };   // menos puntos por píxel para que las capturas pesen poco
const PRIMERA = new Date(2026, 10, 30, 10, 15);   // lunes 30 de noviembre de 2026, 10:15
const SEGUNDA = new Date(2026, 11, 7, 10, 5);     // lunes 7 de diciembre de 2026, 10:05
const SEGUNDA_OTRO = new Date(2026, 11, 7, 10, 20);

let hechas = 0;
function bien(texto) { hechas += 1; console.log('  bien · ' + texto); }

// Abre la página con un perfil guardado en disco (como un navegador de verdad que se cierra y se vuelve a abrir).
async function abrir(perfil, { fecha, opciones = ORDENADOR, argumentos = [], antes = null } = {}) {
  const contexto = await chromium.launchPersistentContext(path.join(trabajo, perfil), { ...opciones, acceptDownloads: true, args: argumentos });
  const pagina = contexto.pages()[0] || await contexto.newPage();
  const peticiones = [];
  pagina.on('request', (p) => peticiones.push(p.method() + ' ' + p.url()));
  const errores = [];
  pagina.on('pageerror', (e) => errores.push(String(e)));
  pagina.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
  if (fecha) await pagina.clock.setFixedTime(fecha);
  if (antes) await pagina.addInitScript(antes);
  await pagina.goto(DIRECCION, { waitUntil: 'load' });
  await pagina.waitForSelector('html[data-lista="si"]');
  return { contexto, pagina, peticiones, errores };
}

async function captura(pagina, nombre, completa = false) {
  await pagina.screenshot({ path: path.join(carpetaCapturas, nombre), fullPage: completa, animations: 'disabled' });
}

// Lo que hay guardado por cada camino, leído directamente del navegador.
function guardadoEn(pagina) {
  return pagina.evaluate(async () => {
    const base = await new Promise((resolver) => {
      const p = indexedDB.open('matemopolis-prueba-ordenadores');
      p.onsuccess = () => {
        const b = p.result;
        if (!b.objectStoreNames.contains('prueba')) { b.close(); resolver(null); return; }
        const g = b.transaction('prueba').objectStore('prueba').get('registro');
        g.onsuccess = () => { b.close(); resolver(g.result || null); };
        g.onerror = () => { b.close(); resolver(null); };
      };
      p.onerror = () => resolver(null);
    });
    return {
      memoria: JSON.parse(localStorage.getItem('matemopolis-prueba-ordenadores')),
      base,
      galleta: document.cookie,
    };
  });
}

async function cabeEnUnaPantalla(pagina, selector) {
  return pagina.evaluate((s) => {
    const caja = document.querySelector(s).getBoundingClientRect();
    return { abajo: Math.round(caja.bottom), alto: window.innerHeight, anchoPagina: document.documentElement.scrollWidth, ancho: window.innerWidth };
  }, selector);
}

// Cuántas etiquetas y botones visibles tienen el texto más ancho que su caja.
function textosQueSeSalen(pagina) {
  return pagina.evaluate(() => Array.from(document.querySelectorAll('.marca, button, .boton, .opciones span, .numeros span, .codigo, .numero'))
    .filter((n) => n.offsetParent && n.scrollWidth > n.clientWidth + 1).length);
}

// Las dos comprobaciones de la segunda visita: el número de prueba escrito y «¿es el mismo ordenador?».
async function comprobar(pagina, numero, mismo) {
  if (numero !== undefined) {
    await pagina.fill('#prueba-escrita', String(numero));
    await pagina.click('#boton-comprobar');
  }
  if (mismo) await pagina.locator('#opciones-mismo input[value="' + mismo + '"]').check({ force: true });
}

const titulo = (pagina) => pagina.textContent('#veredicto-titulo');
const significa = (pagina) => pagina.textContent('#veredicto-significa');
const codigo = (pagina) => pagina.textContent('#codigo');
const juntar = (pagina, fila, valor) => pagina.locator('input[name="juntar-' + fila + '"][value="' + valor + '"]').check({ force: true });

try {
  // ------------------------------------------------------------------ funciones sin pantalla
  console.log('Funciones sin pantalla');
  {
    const { contexto, pagina } = await abrir('funciones');
    const r = await pagina.evaluate(() => {
      const p = window.pruebaOrdenadores;
      const registro = { v: 2, ordenador: 7, prueba: 41, fecha: new Date(2026, 10, 30, 10, 15).getTime(), marca: 'K7Q2M9' };
      const base = { ordenador: 7, prueba: 41, memoria: 'S', base: 'S', galleta: 'S', archivo: 'X', dias: 7, navegador: 'C', version: 131, sistema: 'L', duradero: 'N', camara: 'S', conexion: 'S', mismoOrdenador: 'S', mismoUsuario: 'S' };
      const codigo = p.codigoResumen(base);
      const lectura = (conservado, hayRegistro, dias, mismoOrdenador, mismoUsuario) => p.lecturaDe({ conservado, hayRegistro, dias, mismoOrdenador, mismoUsuario });
      return {
        linea: p.aLinea(registro),
        vuelta: p.deLinea(p.aLinea(registro)),
        archivo: p.leerTextoArchivo(p.textoArchivo(registro)),
        nombre: p.nombreArchivo(registro),
        basura: [p.deLinea('hola'), p.deLinea('2|41|5|5|K7Q2M9'), p.deLinea('2|7|0|5|K7Q2M9'), p.deLinea('2|7|100|5|K7Q2M9'), p.deLinea('1|7|5|K7Q2M9'), p.leerTextoArchivo('un texto cualquiera')],
        numeros: ['41', ' 7 ', '0', '100', 'Ana', '4a', '', '99'].map(p.leerNumeroPrueba),
        codigo,
        leido: p.leerCodigo(codigo),
        dictado: p.leerCodigo(codigo.toLowerCase().replace(/-/g, ' ')),
        estropeado: p.leerCodigo(codigo.replace('D07', 'D08')),
        otraPrueba: p.leerCodigo(codigo.replace('07-41', '07-42')),
        lecturasDeCodigo: [
          p.leerCodigo(p.codigoResumen({ ...base, mismoOrdenador: 'N' })).lectura,
          p.leerCodigo(p.codigoResumen({ ...base, mismoUsuario: 'N' })).lectura,
          p.leerCodigo(p.codigoResumen({ ...base, memoria: 'N', base: 'N', galleta: 'N', mismoOrdenador: 'N', mismoUsuario: 'X' })).lectura,
        ],
        lecturas: [
          lectura('si', true, 7, 'X', 'X'), lectura('si', true, 7, 'S', 'X'), lectura('si', true, 7, 'X', 'S'),
          lectura('si', true, 7, 'S', 'N'), lectura('si', true, 3, 'S', 'S'), lectura('si', true, 7, 'S', 'S'),
          lectura('parte', true, 9, 'S', 'S'), lectura('si', true, 0, 'N', 'S'), lectura('parte', true, 7, 'N', 'S'),
          lectura('no', false, 0, 'S', 'X'), lectura('no', false, 0, 'N', 'X'),
        ],
        finales: [
          p.resultadoFinal(['si', 'si', 'si'], 'S'),
          p.resultadoFinal(['si', 'si', 'si'], 'N'),
          p.resultadoFinal(['si', 'si', 'si'], undefined),
          p.resultadoFinal(['si', 'parte', 'si'], 'S'),
          p.resultadoFinal(['si', 'no', 'si'], 'N'),
          p.resultadoFinal(['no', 'no', 'no'], 'N'),
          p.resultadoFinal(['no', 'no', 'no'], 'S'),
          p.resultadoFinal(['si', undefined, undefined], 'N'),
          p.resultadoFinal([undefined, undefined, undefined], 'S'),
        ],
        dias: [
          p.diasDeCalendario(new Date(2026, 10, 30, 13, 55), new Date(2026, 11, 7, 8, 30)),
          p.diasDeCalendario(new Date(2026, 10, 30, 8, 0), new Date(2026, 10, 30, 23, 0)),
          p.diasDeCalendario(new Date(2026, 9, 20, 9, 0), new Date(2026, 9, 27, 9, 0)),   // con el cambio de hora de octubre en medio
        ],
        hace: [
          p.haceCuanto(new Date(2026, 10, 30, 10, 0).getTime(), new Date(2026, 10, 30, 10, 12).getTime()),
          p.haceCuanto(new Date(2026, 10, 30, 10, 0).getTime(), new Date(2026, 11, 1, 9, 0).getTime()),
          p.haceCuanto(new Date(2026, 10, 30, 10, 0).getTime(), new Date(2026, 11, 7, 9, 0).getTime()),
          p.haceCuanto(new Date(2026, 10, 30, 10, 0).getTime(), new Date(2026, 10, 20, 9, 0).getTime()),
        ],
        navegadores: [
          'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          'Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:115.0) Gecko/20100101 Firefox/115.0',
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0',
          'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Ubuntu Chromium/109.0.5414.74 Chrome/109.0.5414.74 Safari/537.36',
          'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          'Mozilla/5.0 (iPad; CPU OS 15_8 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6 Mobile/15E148 Safari/604.1',
        ].map((ua) => { const n = p.detectarNavegador(ua), s = p.detectarSistema(ua, 0); return n.nombre + ' ' + n.version + ' · ' + s.nombre + ' · ' + n.letra + s.letra; }),
        veredictos: [
          p.veredictoDe({ memoria: 'S', base: 'S', galleta: 'N' }),
          p.veredictoDe({ memoria: 'S', base: 'N', galleta: 'S' }),
          p.veredictoDe({ memoria: 'N', base: 'N', galleta: 'S' }),
          p.veredictoDe({ memoria: 'N', base: 'N', galleta: 'N' }),
        ],
      };
    });
    assert.match(r.linea, /^2\|7\|41\|\d+\|K7Q2M9$/);
    assert.deepEqual(r.vuelta, { v: 2, ordenador: 7, prueba: 41, fecha: PRIMERA.getTime(), marca: 'K7Q2M9' });
    assert.deepEqual(r.archivo, r.vuelta);
    assert.equal(r.nombre, 'matemopolis-prueba-ordenador-07.txt');
    assert.deepEqual(r.basura, [null, null, null, null, null, null]);
    bien('el registro (ordenador, número de prueba, fecha y marca) va y vuelve por la galleta y por el archivo, y lo que no es un registro se rechaza');
    assert.deepEqual(r.numeros, [41, 7, 0, 0, 0, 0, 0, 99]);
    bien('el número de prueba solo admite cifras de 1 a 99: «Ana», «4a», «0» y «100» no valen');
    assert.match(r.codigo, /^07-41-SSSX-D07-C131L-NSS-SS-[A-Z]$/);
    assert.equal(r.leido.ordenador, 7); assert.equal(r.leido.prueba, 41); assert.equal(r.leido.dias, 7); assert.equal(r.leido.version, 131);
    assert.equal(r.leido.lectura, 'conserva');
    assert.deepEqual(r.dictado, r.leido);
    assert.equal(r.estropeado, null); assert.equal(r.otraPrueba, null);
    assert.deepEqual(r.lecturasDeCodigo, ['viaja', 'otro-usuario', 'no-viaja']);
    bien(`el código de resumen (${r.codigo}) se vuelve a leer, también dictado sin guiones, dice qué resultado es y un cambio de una cifra se nota`);
    assert.deepEqual(r.lecturas, ['falta', 'falta', 'falta', 'otro-usuario', 'pronto', 'conserva', 'parte', 'viaja', 'viaja-parte', 'no', 'no-viaja']);
    bien('cada visita se lee bien: hasta escribir el número de prueba y decir si es el mismo ordenador no hay resultado; un número distinto es «otra prueba»');
    assert.deepEqual(r.finales.map((f) => f.letra), ['a', 'b', 'b', 'c', 'c', 'd', 'c', 'b', 'falta']);
    assert.match(r.finales[2].notas.join(' '), /Falta probar uno de esos usuarios en otro ordenador/);
    assert.match(r.finales[7].notas.join(' '), /Solo hay un ordenador marcado/);
    bien('al juntar los ordenadores salen los cuatro resultados: (a) conserva y sigue al usuario, (b) solo en ese ordenador, (c) solo a veces, (d) no se conserva');
    assert.deepEqual(r.dias, [7, 0, 7]);
    assert.deepEqual(r.hace, ['hoy, hace 12 minutos', 'ayer', 'hace 7 días', 'el reloj de este ordenador va mal']);
    bien('los días se cuentan por calendario (de lunes a lunes son 7, a cualquier hora y con cambio de hora en medio)');
    assert.deepEqual(r.navegadores, [
      'Chrome 131 · Linux · CL',
      'Firefox 115 · Linux (Ubuntu) · FL',
      'Edge 130 · Windows 10 u 11 · EW',
      'Chromium 109 · Linux (Ubuntu) · CL',
      'Chrome 126 · ChromeOS (Chromebook) · CH',
      'Safari 15 · iPad o iPhone · SI',
    ]);
    bien('reconoce Chrome, Firefox, Edge, Chromium y Safari, y Linux, Windows, Chromebook y iPad, por seis textos de ejemplo');
    assert.deepEqual(r.veredictos, ['si', 'parte', 'parte', 'no']);
    bien('lo conservado lo deciden las dos memorias; la galleta sola es «en parte»');

    // El botón de elegir archivo también se alcanza con el teclado: tabulador desde «¿es el mismo ordenador?» e Intro.
    await pagina.fill('#prueba-perdida', '41');
    await pagina.locator('#donde-perdida input[value="S"]').check({ force: true });
    await pagina.click('#boton-ya-hecha');
    await pagina.focus('#opciones-mismo input[value="S"]');
    await pagina.keyboard.press('Tab');
    assert.equal(await pagina.evaluate(() => document.activeElement.id), 'elegir-archivo');
    const contorno = await pagina.evaluate(() => getComputedStyle(document.getElementById('rotulo-elegir')).outlineStyle);
    assert.equal(contorno, 'solid');
    // El programa de pruebas tarda un instante en ponerse a escuchar el selector de archivos: se le espera antes de pulsar.
    const selectorAbierto = pagina.waitForEvent('filechooser', { timeout: 8000 });
    await pagina.waitForTimeout(500);
    await pagina.keyboard.press('Enter');
    await selectorAbierto;
    bien('«Elegir el archivo…» se alcanza con el tabulador, se ve cuál tiene el foco y se abre con Intro');
    await contexto.close();
  }

  // ------------------------------------------------------------------ primera visita
  console.log('Primera visita: ordenador 7, usuario de alumno con el número de prueba 41 (perfil A), 1366 × 768');
  let archivoDescargado;
  {
    const { contexto, pagina, peticiones, errores } = await abrir('perfil-a', { fecha: PRIMERA });
    assert.ok(await pagina.isVisible('#vista-inicio'));
    assert.match(await pagina.textContent('.aviso-inicio'), /con este usuario, no hay nada guardado/);
    assert.match(await pagina.textContent('.sub-inicio'), /usuario de un alumno/);
    bien('con el perfil vacío dice «En este ordenador, con este usuario, no hay nada guardado» y pide entrar con el usuario de un alumno');
    assert.equal(await pagina.locator('#numeros input').count(), 40);
    await captura(pagina, '01-primera-visita-1366x768.png');

    await pagina.click('#boton-guardar');
    assert.equal(await pagina.textContent('#falta-numero'), 'Elige antes el número del ordenador.');
    await pagina.locator('#numeros label', { hasText: /^7$/ }).click();
    await pagina.click('#boton-guardar');
    assert.equal(await pagina.textContent('#falta-numero'), 'Escribe antes un número de prueba, de 1 a 99.');
    assert.ok(await pagina.isVisible('#vista-inicio'));
    await pagina.locator('#prueba-nueva').pressSequentially('Ana');
    assert.equal(await pagina.inputValue('#prueba-nueva'), '');
    bien('sin número de ordenador o sin número de prueba no guarda nada, y en la casilla del número no se puede escribir un nombre');

    await pagina.locator('#prueba-nueva').pressSequentially('41');
    const [descarga] = await Promise.all([pagina.waitForEvent('download'), pagina.click('#boton-guardar')]);
    assert.equal(descarga.suggestedFilename(), 'matemopolis-prueba-ordenador-07.txt');
    archivoDescargado = path.join(trabajo, descarga.suggestedFilename());
    await descarga.saveAs(archivoDescargado);
    const texto = await readFile(archivoDescargado, 'utf8');
    assert.match(texto, /Ordenador: 7/);
    assert.match(texto, /Prueba: 41/);
    assert.match(texto, /Guardado: lunes 30 de noviembre de 2026, 10:15/);
    assert.ok(texto.length < 400);
    bien(`descarga «${descarga.suggestedFilename()}» (${texto.length} caracteres) con el número de ordenador, el de prueba y la fecha`);

    await pagina.waitForSelector('#vista-hecho:not([hidden])');
    assert.equal(await pagina.textContent('#hecho-titulo'), 'Hecho.');
    assert.equal(await pagina.textContent('#hecho-vuelve'), 'Vuelve dentro de una semana a este ordenador, con este mismo usuario.');
    assert.match(await pagina.textContent('#hecho-cuando'), /Ordenador n\.º 7 · prueba n\.º 41 · guardado el lunes 30 de noviembre de 2026, 10:15 · vuelve a partir del lunes 7 de diciembre/);
    assert.equal(await pagina.textContent('#hecho-apunta'), 'Apunta en tu papel: prueba n.º 41 = el usuario con el que has entrado, en el ordenador n.º 7.');
    assert.match(await pagina.textContent('#vista-hecho'), /con este mismo usuario en otro ordenador/);
    const tamano = await pagina.evaluate(() => [parseFloat(getComputedStyle(document.getElementById('hecho-titulo')).fontSize), parseFloat(getComputedStyle(document.getElementById('hecho-vuelve')).fontSize)]);
    assert.ok(tamano[0] >= 60 && tamano[1] >= 36, 'letra grande: ' + tamano);
    bien(`enseña «Hecho. Vuelve dentro de una semana a este ordenador, con este mismo usuario» (letra de ${Math.round(tamano[0])} y ${Math.round(tamano[1])} píxeles), qué apuntar en el papel y que hay que probar el usuario en otro ordenador`);

    const g = await guardadoEn(pagina);
    assert.equal(g.memoria.ordenador, 7); assert.equal(g.memoria.prueba, 41); assert.equal(g.memoria.fecha, PRIMERA.getTime());
    assert.deepEqual(g.base, g.memoria);
    assert.match(g.galleta, /matemopolis_prueba_ordenadores=2%7C7%7C41%7C\d+%7C[A-Z0-9]{6}/);
    assert.ok(texto.includes('Datos: 2|7|41|' + g.memoria.fecha + '|' + g.memoria.marca));
    bien('la fecha y los dos números están en la memoria principal, en la memoria grande y en la galleta, con la misma marca que el archivo');
    const galletas = await contexto.cookies();
    const galleta = galletas.find((c) => c.name === 'matemopolis_prueba_ordenadores');
    assert.equal(galleta.path, '/apps/matemopolis/prueba-ordenadores/');
    const diasGalleta = Math.round((galleta.expires - Date.now() / 1000) / 86400);
    assert.ok(diasGalleta >= 399 && diasGalleta <= 400, 'días de galleta: ' + diasGalleta);
    bien(`la galleta dura ${diasGalleta} días y solo vale para la carpeta de la página`);
    assert.equal(await pagina.locator('#hecho-filas .marca.S').count(), 3);
    assert.match(await pagina.textContent('#hecho-filas'), /Guardado duradero(Concedido|No concedido \(no pasa nada\)|Este navegador no lo ofrece)/);
    bien('pide el guardado duradero y dice lo que contesta el navegador: ' + (await pagina.textContent('#hecho-filas li:last-child .dato')));
    await captura(pagina, '02-hecho-1366x768.png');
    assert.deepEqual(peticiones, ['GET ' + DIRECCION]);
    assert.deepEqual(errores, []);
    bien('en toda la visita el navegador solo ha pedido la propia página: ninguna otra petición y ningún error');
    await contexto.close();
  }

  // ------------------------------------------------------------------ el mismo día, tras cerrar el navegador
  console.log('Mismo perfil, el mismo día, tras cerrar y abrir el navegador');
  {
    const { contexto, pagina } = await abrir('perfil-a', { fecha: new Date(2026, 10, 30, 10, 27) });
    assert.ok(await pagina.isVisible('#vista-resultado'));
    assert.equal(await titulo(pagina), 'HAY ALGO GUARDADO');
    assert.match(await significa(pagina), /comprueba abajo dos cosas/);
    assert.doesNotMatch(await pagina.textContent('#veredicto'), /41/);
    assert.match(await codigo(pagina), /^07-00-SSSX-D00-.*-XX-[A-Z]$/);
    assert.ok(await pagina.evaluate(() => document.getElementById('comprueba').classList.contains('pide')));
    bien('al volver no da resultado hasta comprobar el usuario, y no enseña el número de prueba guardado (ni en el recuadro ni en el código) para que no se copie');
    await captura(pagina, '03-hay-algo-guardado-1366x768.png');
    await comprobar(pagina, 41, 'S');
    assert.equal(await titulo(pagina), 'DE MOMENTO SE CONSERVA');
    assert.match(await pagina.textContent('#veredicto-desde'), /Ordenador n\.º 7 · prueba n\.º 41 · guardado .*hoy, hace 12 minutos/);
    assert.match(await significa(pagina), /a partir del lunes 7 de diciembre/);
    assert.equal(await pagina.textContent('#marca-usuario'), '✔ COINCIDE');
    bien('con el número 41 y «Sí», doce minutos después dice «De momento se conserva» y que hay que volver con este usuario a partir del lunes 7');
    await contexto.close();
  }

  // ------------------------------------------------------------------ segunda visita, mismo ordenador
  console.log('Segunda visita una semana después: mismo ordenador y mismo usuario (perfil A)');
  let codigoSegunda;
  {
    const { contexto, pagina, peticiones, errores } = await abrir('perfil-a', { fecha: SEGUNDA });
    assert.ok(await pagina.isVisible('#vista-resultado'));
    assert.equal(await titulo(pagina), 'HAY ALGO GUARDADO');
    for (const id of ['#marca-memoria', '#marca-base', '#marca-galleta']) assert.equal(await pagina.textContent(id), '✔ SÍ');

    // Número equivocado: lo guardado es de otro usuario.
    await comprobar(pagina, 12, 'S');
    assert.equal(await titulo(pagina), 'OJO: ES DE OTRA PRUEBA');
    assert.equal(await pagina.textContent('#marca-usuario'), '✖ NO COINCIDE');
    assert.match(await significa(pagina), /número de prueba 41 y has escrito el 12.*un niño vería la partida de otro/);
    assert.match(await codigo(pagina), /^07-12-SSSX-D07-.*-SN-[A-Z]$/);
    bien('con un número de prueba distinto (12) avisa de que lo guardado es de otro usuario y de lo que eso supondría');
    await captura(pagina, '04-otra-prueba-1366x768.png');

    await comprobar(pagina, 41);
    assert.equal(await titulo(pagina), '✔ SE CONSERVA EN ESTE ORDENADOR');
    assert.equal(await pagina.textContent('#veredicto-desde'), 'Ordenador n.º 7 · prueba n.º 41 · guardado el lunes 30 de noviembre de 2026, 10:15 · hace 7 días');
    assert.match(await significa(pagina), /entra con este usuario en otro ordenador.*resultado \(a\); si no, el \(b\)/);
    bien('con el 41 y «Sí» dice «Se conserva en este ordenador», desde cuándo, y que falta probar el usuario en otro ordenador para saber si es (a) o (b)');

    const filas = await pagina.locator('#filas-ordenador li').allTextContents();
    assert.equal(filas.length, 6);
    assert.match(filas[0], /^NavegadorChrome \d+$/);
    assert.match(filas[1], /^SistemaLinux/);
    assert.match(filas[2], /^Pantalla1366 × 768ventana del navegador: 1366 × 768$/);
    assert.match(filas[3], /^CámaraNo se ha encontrado$/);
    assert.match(filas[4], /^ConexiónSí$/);
    bien('enseña navegador y versión, sistema, tamaño de pantalla, cámara y conexión: ' + filas.slice(0, 5).join(' | '));

    assert.equal(await textosQueSeSalen(pagina), 0, 'hay textos que se salen de su caja a 1366 × 768');
    codigoSegunda = await codigo(pagina);
    assert.match(codigoSegunda, /^07-41-SSSX-D07-C\d+L-[SNX]NS-SS-[A-Z]$/);
    const leido = await pagina.evaluate((c) => window.pruebaOrdenadores.leerCodigo(c), codigoSegunda);
    assert.equal(leido.ordenador, 7); assert.equal(leido.prueba, 41); assert.equal(leido.dias, 7); assert.equal(leido.archivo, 'X'); assert.equal(leido.lectura, 'conserva');

    let medida = await cabeEnUnaPantalla(pagina, '.codigo-banda');
    assert.ok(medida.abajo <= medida.alto, `el resultado no cabe: ${medida.abajo} > ${medida.alto}`);
    bien(`el resultado entero, con las dos comprobaciones y el código, cabe en una pantalla de 1366 × 768 (acaba en el píxel ${medida.abajo} de ${medida.alto})`);
    await captura(pagina, '05-se-conserva-1366x768.png');

    // El archivo descargado
    await pagina.setInputFiles('#elegir-archivo', archivoDescargado);
    await pagina.waitForSelector('#marca-archivo.S');
    assert.match(await pagina.textContent('#nota-archivo'), /Es el que se descargó en la primera visita/);
    const codigoConArchivo = await codigo(pagina);
    assert.match(codigoConArchivo, /^07-41-SSSS-D07-C\d+L-[SNX]NS-SS-[A-Z]$/);
    bien(`al elegir el archivo descargado lo reconoce como el de esta prueba y el código pasa de ${codigoSegunda} a ${codigoConArchivo}`);
    medida = await cabeEnUnaPantalla(pagina, '.codigo-banda');
    assert.ok(medida.abajo <= medida.alto, `el resultado con archivo no cabe: ${medida.abajo} > ${medida.alto}`);

    // Un archivo que no es
    const otro = path.join(trabajo, 'otro.txt');
    await writeFile(otro, 'Esto es otra cosa');
    await pagina.setInputFiles('#elegir-archivo', otro);
    await pagina.waitForFunction(() => /no es el de la prueba/.test(document.getElementById('nota-archivo').textContent));
    assert.match(await codigo(pagina), /^07-41-SSSX-D07-/);
    bien('un archivo cualquiera lo rechaza («Ese archivo no es el de la prueba») y el código vuelve a «sin comprobar»');
    await pagina.click('#boton-no-archivo');
    assert.equal(await pagina.textContent('#marca-archivo'), '✖ NO');
    await pagina.setInputFiles('#elegir-archivo', archivoDescargado);
    await pagina.waitForSelector('#marca-archivo.S');

    // Juntar los ordenadores: los tres se han conservado y aún no se ha probado el usuario en otro.
    assert.equal(await pagina.textContent('#final-titulo'), 'Todavía no hay resultado');
    assert.equal(await pagina.locator('#cuatro li').count(), 4);
    for (const fila of ['j1', 'j2', 'j3']) await juntar(pagina, fila, 'si');
    assert.equal(await pagina.textContent('#final-titulo'), 'Resultado (b): se conserva solo en ese ordenador');
    assert.match(await pagina.textContent('#final-nota'), /Falta probar uno de esos usuarios en otro ordenador/);
    assert.equal(await pagina.getAttribute('#cuatro li.actual', 'data-letra'), 'b');
    bien('al juntar tres ordenadores que conservan, sin probar aún otro ordenador, sale (b) y avisa de que puede pasar a (a)');
    await pagina.evaluate(() => document.getElementById('vista-juntar').scrollIntoView({ block: 'start' }));
    await captura(pagina, '06-juntar-b-1366x768.png');

    // Las seis preguntas
    assert.equal(await pagina.locator('#lista-preguntas > li').count(), 6);
    assert.equal(await pagina.textContent('#respuesta-mismo'), 'En este ordenador: fecha guardada, sí; archivo, sí.');
    assert.match(await pagina.textContent('#respuesta-otro'), /al entrar con el mismo usuario en otro ordenador/);
    assert.match(await pagina.textContent('#vista-preguntas'), /Ya contestadas: un ordenador por alumno o por parejas, según el día; un usuario por niño/);
    await pagina.locator('input[name="pregunta-3a"][value="No lo sé"]').check({ force: true });
    await pagina.locator('input[name="pregunta-3c"][value="No lo sé"]').check({ force: true });
    const copiado = await pagina.evaluate(() => window.pruebaOrdenadores.textoResumen());
    assert.match(copiado, /Código: 07-41-SSSS-D07/);
    assert.match(copiado, /Esta visita: se conserva en este ordenador/);
    assert.match(copiado, /Primera visita: ordenador n\.º 7 · prueba n\.º 41/);
    assert.match(copiado, /Número de prueba escrito hoy: 41 · ¿Coincide\?: sí/);
    assert.match(copiado, /Resultado de toda la prueba: \(b\) se conserva solo en ese ordenador/);
    assert.match(copiado, /Pregunta 3 · Los días de parejas, .* No lo sé/);
    assert.match(copiado, /Pregunta 5 · ¿Se borran los perfiles .* sin contestar/);
    bien('están las seis preguntas del apartado 11.1 (la 1 y la 2 las contesta la página, y se añade la del usuario común para las parejas); lo marcado sale en el texto que se copia');
    await pagina.evaluate(() => document.getElementById('vista-preguntas').scrollIntoView({ block: 'start' }));
    await captura(pagina, '07-preguntas-1366x768.png');

    await contexto.grantPermissions(['clipboard-read', 'clipboard-write']);
    await pagina.click('#boton-copiar');
    await pagina.waitForSelector('#copiado:not([hidden])');
    const portapapeles = await pagina.evaluate(() => navigator.clipboard.readText());
    assert.equal(portapapeles, copiado);
    bien(`el botón «Copiar el resultado» deja en el portapapeles ${copiado.split('\n').length} líneas con el código, el usuario, lo conservado, el resultado de toda la prueba y las preguntas`);

    // En papel: el resultado, los cuatro resultados y las preguntas, con casillas para marcar a mano.
    await pagina.emulateMedia({ media: 'print' });
    const papel = await pagina.evaluate(() => {
      const fichas = Array.from(document.querySelectorAll('#lista-preguntas .opciones span, #lista-juntar .opciones span'));
      return {
        casillas: fichas.map((s) => getComputedStyle(s, '::before').content),
        botonesVisibles: Array.from(document.querySelectorAll('button, .boton')).filter((b) => b.offsetParent).length,
        cuatroVisibles: Array.from(document.querySelectorAll('#cuatro li')).filter((n) => n.offsetParent).length,
      };
    });
    assert.ok(papel.casillas.length >= 30, 'casillas: ' + papel.casillas.length);
    assert.equal(papel.casillas.filter((c) => c === '"☒ "').length, 5);
    assert.equal(papel.casillas.filter((c) => c === '"☐ "').length, papel.casillas.length - 5);
    assert.equal(papel.botonesVisibles, 0);
    assert.equal(papel.cuatroVisibles, 4);
    await pagina.pdf({ path: path.join(trabajo, 'hoja-impresa.pdf'), format: 'A4', margin: { top: '12mm', bottom: '12mm', left: '12mm', right: '12mm' } });
    await captura(pagina, '21-hoja-impresa.png', true);
    await pagina.emulateMedia({ media: 'screen' });
    bien(`al imprimir salen el resultado, los cuatro resultados posibles y las preguntas con ${papel.casillas.length} casillas para marcar a mano (las 5 ya marcadas, tachadas) y sin ningún botón`);

    assert.deepEqual(peticiones, ['GET ' + DIRECCION]);
    assert.deepEqual(errores, []);
    bien('la segunda visita tampoco pide nada más que la propia página');
    await contexto.close();
  }

  // ------------------------------------------------------------------ el mismo usuario en otro ordenador, con perfil que viaja
  console.log('El mismo usuario en otro ordenador, si el centro guarda el perfil en la red (el mismo perfil A)');
  {
    const { contexto, pagina } = await abrir('perfil-a', { fecha: SEGUNDA_OTRO });
    await comprobar(pagina, 41, 'N');
    assert.equal(await titulo(pagina), '✔ SIGUE AL USUARIO');
    assert.match(await significa(pagina), /aparece aquí con el mismo usuario: la partida seguiría al niño.*resultado \(a\), el mejor/);
    assert.match(await codigo(pagina), /^07-41-SSSX-D07-.*-NS-[A-Z]$/);
    assert.equal(await pagina.textContent('#respuesta-otro'), 'En este ordenador: fecha guardada, sí; archivo, sin comprobar.');
    bien('con el 41 y «No, estoy en otro» dice «Sigue al usuario» (resultado a) y el código lo recoge (…-NS-)');
    await captura(pagina, '08-sigue-al-usuario-1366x768.png');
    const medida = await cabeEnUnaPantalla(pagina, '.codigo-banda');
    assert.ok(medida.abajo <= medida.alto, `no cabe: ${medida.abajo} > ${medida.alto}`);

    assert.ok(await pagina.locator('input[name="juntar-j1"][value="si"]').isChecked());
    bien('lo marcado al juntar los ordenadores sigue marcado al volver a abrir');
    await juntar(pagina, 'jotro', 'S');
    assert.equal(await pagina.textContent('#final-titulo'), 'Resultado (a): se conserva y sigue al usuario');
    assert.equal(await pagina.textContent('#final-nota'), '');
    assert.equal(await pagina.getAttribute('#cuatro li.actual', 'data-letra'), 'a');
    bien('al marcar que el usuario apareció en otro ordenador, el resultado de toda la prueba pasa a (a)');
    await pagina.evaluate(() => document.getElementById('vista-juntar').scrollIntoView({ block: 'start' }));
    await captura(pagina, '09-juntar-a-1366x768.png');
    await contexto.close();
  }

  // ------------------------------------------------------------------ otros tamaños de ventana
  console.log('Mismo perfil, otros tamaños de ventana');
  for (const [ancho, alto] of [[1366, 625], [1024, 600], [1920, 1080]]) {
    const { contexto, pagina } = await abrir('perfil-a', { fecha: SEGUNDA, opciones: { viewport: { width: ancho, height: alto }, deviceScaleFactor: 1 } });
    await comprobar(pagina, 41, 'S');
    const medida = await cabeEnUnaPantalla(pagina, '.codigo-banda');
    assert.ok(medida.abajo <= medida.alto, `a ${ancho} × ${alto} no cabe: ${medida.abajo} > ${medida.alto}`);
    assert.ok(medida.anchoPagina <= medida.ancho);
    assert.equal(await textosQueSeSalen(pagina), 0, `a ${ancho} × ${alto} hay textos que se salen de su caja`);
    bien(`a ${ancho} × ${alto} el resultado también cabe en una pantalla (acaba en ${medida.abajo} de ${medida.alto})`);
    if (ancho === 1366) await captura(pagina, '10-resultado-1366x625.png');
    if (ancho === 1024) await captura(pagina, '11-resultado-1024x600.png');
    await contexto.close();
  }

  // ------------------------------------------------------------------ con cámara (aparato fingido)
  console.log('Con una cámara fingida por el navegador de pruebas');
  {
    const { contexto, pagina } = await abrir('perfil-a', { fecha: SEGUNDA, argumentos: ['--use-fake-device-for-media-stream'] });
    const filaCamara = await pagina.locator('#filas-ordenador li').nth(3).textContent();
    assert.match(filaCamara, /^CámaraSí haysolo se ha mirado si existe: no se ha encendido$/);
    assert.match(await codigo(pagina), /-[SNX]SS-XX-[A-Z]$/);
    const permiso = await pagina.evaluate(() => navigator.permissions.query({ name: 'camera' }).then((p) => p.state));
    assert.equal(permiso, 'prompt');
    bien('con cámara dice «Sí hay» sin pedir permiso (el permiso de cámara sigue sin conceder: «' + permiso + '»)');
    await contexto.close();
  }

  // ------------------------------------------------------------------ se borra una de las memorias
  console.log('Se pierde parte de lo guardado');
  {
    const { contexto, pagina } = await abrir('perfil-a', { fecha: SEGUNDA });
    await pagina.evaluate(() => localStorage.removeItem('matemopolis-prueba-ordenadores'));
    await pagina.reload();
    await pagina.waitForSelector('html[data-lista="si"]');
    await comprobar(pagina, 41, 'S');
    assert.equal(await titulo(pagina), 'SE CONSERVA SOLO EN PARTE');
    assert.match(await significa(pagina), /resultado \(c\), «solo a veces»/);
    assert.equal(await pagina.textContent('#marca-memoria'), '✖ NO');
    assert.equal(await pagina.textContent('#marca-base'), '✔ SÍ');
    assert.match(await codigo(pagina), /^07-41-NSSX-D07-/);
    assert.match(await pagina.textContent('#veredicto-desde'), /Ordenador n\.º 7 · prueba n\.º 41 · guardado el lunes 30 de noviembre/);
    bien('si falta la memoria principal dice «Se conserva solo en parte» (resultado c), marca cuál falta y recupera la fecha por la otra');
    await captura(pagina, '12-en-parte-1366x768.png');
    await contexto.close();
  }

  // ------------------------------------------------------------------ perfil nuevo en el mismo ordenador: no hay nada
  console.log('Perfil nuevo (B): el ordenador 7 lo ha borrado todo');
  {
    const { contexto, pagina } = await abrir('perfil-b', { fecha: SEGUNDA });
    assert.ok(await pagina.isVisible('#vista-inicio'));
    assert.ok(!(await pagina.isVisible('#vista-resultado')));
    const g = await guardadoEn(pagina);
    assert.equal(g.memoria, null); assert.equal(g.base, null); assert.equal(g.galleta, '');
    bien('con un perfil nuevo dice que no hay nada guardado, y es verdad por los tres caminos');

    await pagina.click('#boton-ya-hecha');
    assert.match(await pagina.textContent('#falta-perdida'), /Escribe el número de prueba/);
    await pagina.fill('#prueba-perdida', '41');
    await pagina.click('#boton-ya-hecha');
    assert.match(await pagina.textContent('#falta-perdida'), /Marca dónde hiciste la primera visita/);
    assert.ok(await pagina.isVisible('#vista-inicio'));
    bien('«Ver el resultado» pide antes el número de prueba y dónde se hizo la primera visita');
    await pagina.locator('#numeros label', { hasText: /^7$/ }).click();
    await pagina.locator('#donde-perdida input[value="S"]').check({ force: true });
    await pagina.click('#boton-ya-hecha');
    assert.equal(await titulo(pagina), '✖ NO SE HA CONSERVADO');
    assert.match(await significa(pagina), /resultado \(d\) en este ordenador/);
    assert.match(await codigo(pagina), /^07-41-NNNX-D00-.*-SX-[A-Z]$/);
    assert.equal(await pagina.inputValue('#prueba-escrita'), '41');
    assert.ok(await pagina.locator('#opciones-mismo input[value="S"]').isChecked());
    bien('en el mismo ordenador dice «No se ha conservado» (resultado d) y el código lleva el ordenador y la prueba (07-41-NNNX-D00…)');
    await captura(pagina, '13-no-conservado-1366x768.png');

    await pagina.setInputFiles('#elegir-archivo', archivoDescargado);
    await pagina.waitForSelector('#marca-archivo.S');
    assert.match(await pagina.textContent('#veredicto-desde'), /El archivo sí sigue ahí: ordenador n\.º 7 · prueba n\.º 41 · guardado el lunes 30 de noviembre de 2026, 10:15 · hace 7 días/);
    assert.match(await codigo(pagina), /^07-41-NNNS-D07-.*-SS-[A-Z]$/);
    assert.equal(await pagina.textContent('#marca-usuario'), '✔ COINCIDE');
    assert.match(await significa(pagina), /la carpeta de descargas no/);
    bien('aunque la memoria esté vacía, el archivo elegido se reconoce, da la fecha y confirma el número de prueba (07-41-NNNS-D07…-SS)');
    await captura(pagina, '14-no-conservado-con-archivo-1366x768.png');

    await pagina.click('#boton-borrar');
    await pagina.waitForSelector('#vista-inicio:not([hidden])');
    bien('«Volver al principio» devuelve a la primera visita');
    await contexto.close();
  }

  // ------------------------------------------------------------------ el mismo usuario en otro ordenador, sin perfil que viaje
  console.log('Perfil nuevo (C): el mismo usuario en otro ordenador, cuando el perfil no viaja');
  {
    const { contexto, pagina } = await abrir('perfil-c', { fecha: SEGUNDA_OTRO });
    await pagina.fill('#prueba-perdida', '41');
    await pagina.locator('#donde-perdida input[value="N"]').check({ force: true });
    await pagina.click('#boton-ya-hecha');
    assert.equal(await titulo(pagina), 'NO SIGUE AL USUARIO');
    assert.match(await significa(pagina), /no pasa a otro ordenador con el mismo usuario.*resultado \(b\)/);
    assert.match(await codigo(pagina), /^00-41-NNNX-D00-.*-NX-[A-Z]$/);
    assert.equal(await pagina.textContent('#respuesta-otro'), 'En este ordenador: fecha guardada, no; archivo, sin comprobar.');
    assert.match(await pagina.textContent('#respuesta-mismo'), /en el ordenador de la primera visita/);
    bien('con «La hice en otro ordenador» dice «No sigue al usuario» (será b si el primero conserva) y contesta la pregunta 2');
    await captura(pagina, '15-no-sigue-al-usuario-1366x768.png');

    // Juntar desde otro ordenador: cada combinación da su resultado.
    await juntar(pagina, 'j1', 'si');
    await juntar(pagina, 'jotro', 'N');
    assert.equal(await pagina.textContent('#final-titulo'), 'Resultado (b): se conserva solo en ese ordenador');
    assert.match(await pagina.textContent('#final-nota'), /Solo hay un ordenador marcado/);
    await juntar(pagina, 'j2', 'no');
    await juntar(pagina, 'j3', 'si');
    assert.equal(await pagina.textContent('#final-titulo'), 'Resultado (c): se conserva solo a veces');
    assert.equal(await pagina.getAttribute('#cuatro li.actual', 'data-letra'), 'c');
    await pagina.evaluate(() => document.getElementById('vista-juntar').scrollIntoView({ block: 'start' }));
    await captura(pagina, '16-juntar-c-1366x768.png');
    await juntar(pagina, 'j1', 'no');
    await juntar(pagina, 'j3', 'no');
    assert.equal(await pagina.textContent('#final-titulo'), 'Resultado (d): no se conserva');
    bien('al juntar: un ordenador que conserva da (b) con aviso; uno que no, entre dos que sí, da (c); tres que no, (d)');
    await contexto.close();
  }

  // ------------------------------------------------------------------ juntar desde un ordenador sin prueba
  console.log('Juntar los resultados desde un ordenador sin nada guardado (perfil D, como el del maestro)');
  {
    const { contexto, pagina } = await abrir('perfil-d', { fecha: SEGUNDA });
    assert.ok(!(await pagina.isVisible('#vista-juntar')));
    await pagina.click('#boton-ver-juntar');
    assert.ok(await pagina.isVisible('#vista-juntar'));
    assert.ok(await pagina.isVisible('#vista-preguntas'));
    assert.equal(await pagina.textContent('#respuesta-mismo'), 'Lo contesta esta página en la segunda visita. Junta los ordenadores en «El resultado de toda la prueba».');
    await juntar(pagina, 'j1', 'si');
    await juntar(pagina, 'jotro', 'S');
    assert.equal(await pagina.textContent('#final-titulo'), 'Resultado (a): se conserva y sigue al usuario');
    bien('desde la primera pantalla se llega a «El resultado de toda la prueba» y a las preguntas sin guardar ninguna prueba');
    await contexto.close();
  }

  // ------------------------------------------------------------------ borrar la prueba
  console.log('Borrar la prueba, perfil A');
  {
    const { contexto, pagina } = await abrir('perfil-a', { fecha: SEGUNDA });
    await pagina.click('#boton-borrar');
    assert.ok(await pagina.isVisible('#seguro-borrar'));
    assert.ok(await pagina.isVisible('#vista-resultado'));
    await pagina.click('#boton-no-borrar');
    assert.ok(!(await pagina.isVisible('#seguro-borrar')));
    assert.equal((await guardadoEn(pagina)).base.ordenador, 7);   // la memoria principal se quitó en la comprobación anterior
    bien('«Borrar la prueba» pregunta antes, y con «No» no borra nada');
    await pagina.click('#boton-borrar');
    await pagina.click('#boton-borrar');
    await pagina.waitForSelector('#vista-inicio:not([hidden])');
    assert.ok(await pagina.isVisible('#aviso-borrado'));
    const g = await guardadoEn(pagina);
    assert.equal(g.memoria, null); assert.equal(g.base, null); assert.equal(g.galleta, '');
    assert.equal(await pagina.evaluate(() => localStorage.length), 0);
    bien('con «Sí, borrar» no queda nada en la memoria principal, en la memoria grande ni en la galleta, y avisa de que el archivo hay que borrarlo a mano');
    await contexto.close();
    const otra = await abrir('perfil-a', { fecha: SEGUNDA });
    assert.ok(await otra.pagina.isVisible('#vista-inicio'));
    assert.equal(await otra.pagina.locator('input[type=radio]:checked').count(), 0);
    bien('tras cerrar y volver a abrir sigue sin haber nada, tampoco las respuestas a las preguntas ni lo marcado al juntar');
    await otra.contexto.close();
  }

  // ------------------------------------------------------------------ un navegador que no deja guardar
  console.log('Un navegador que no deja guardar (fingido: la memoria, la base y las galletas dan error)');
  {
    const { contexto, pagina, errores } = await abrir('perfil-cerrado', {
      fecha: PRIMERA,
      antes: () => {
        Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('cerrado', 'SecurityError'); } });
        Object.defineProperty(window, 'indexedDB', { get() { return undefined; } });
        Object.defineProperty(Document.prototype, 'cookie', { get() { return ''; }, set() {} });
        Object.defineProperty(Navigator.prototype, 'storage', { get() { return undefined; } });
      },
    });
    assert.ok(await pagina.isVisible('#vista-inicio'));
    assert.ok(await pagina.isVisible('#sin-memoria'));
    await pagina.locator('#numeros label', { hasText: /^9$/ }).click();
    await pagina.fill('#prueba-nueva', '33');
    await Promise.all([pagina.waitForEvent('download'), pagina.click('#boton-guardar')]);
    await pagina.waitForSelector('#vista-hecho:not([hidden])');
    assert.equal(await pagina.textContent('#hecho-titulo'), 'No se ha podido guardar nada.');
    assert.equal(await pagina.locator('#hecho-filas .marca.N').count(), 3);
    assert.doesNotMatch(await pagina.textContent('#hecho-cuando'), /vuelve a partir/);
    assert.match(await pagina.textContent('#hecho-filas'), /Guardado duraderoEste navegador no lo ofrece/);
    assert.deepEqual(errores, []);
    bien('si el navegador no deja guardar, avisa al abrir, no dice «Hecho» sino «No se ha podido guardar nada», y aun así descarga el archivo');
    await captura(pagina, '17-no-deja-guardar-1366x768.png');
    await contexto.close();
  }

  // ------------------------------------------------------------------ móvil
  console.log('En un móvil (Pixel 7, 412 × 839, vertical)');
  {
    let { contexto, pagina } = await abrir('perfil-movil', { fecha: PRIMERA, opciones: MOVIL });
    let medida = await cabeEnUnaPantalla(pagina, '#vista-inicio');
    assert.ok(medida.anchoPagina <= medida.ancho, `la página se sale de ancho: ${medida.anchoPagina} > ${medida.ancho}`);
    await captura(pagina, '18-movil-primera-visita.png', true);
    await pagina.locator('#numeros label', { hasText: /^3$/ }).tap();
    await pagina.locator('#prueba-nueva').tap();
    await pagina.locator('#prueba-nueva').pressSequentially('63');
    await Promise.all([pagina.waitForEvent('download'), pagina.tap('#boton-guardar')]);
    await pagina.waitForSelector('#vista-hecho:not([hidden])');
    medida = await cabeEnUnaPantalla(pagina, '#vista-hecho');
    assert.ok(medida.anchoPagina <= medida.ancho);
    assert.equal(await textosQueSeSalen(pagina), 0, 'hay textos que se salen de su caja en «Hecho»');
    await captura(pagina, '19-movil-hecho.png');
    await contexto.close();

    ({ contexto, pagina } = await abrir('perfil-movil', { fecha: SEGUNDA, opciones: MOVIL }));
    await pagina.locator('#prueba-escrita').tap();
    await pagina.locator('#prueba-escrita').pressSequentially('63');
    await pagina.tap('#boton-comprobar');
    await pagina.locator('#opciones-mismo label', { hasText: 'Sí' }).tap();
    assert.equal(await titulo(pagina), '✔ SE CONSERVA EN ESTE ORDENADOR');
    assert.match(await pagina.textContent('#filas-ordenador'), /SistemaAndroid/);
    medida = await cabeEnUnaPantalla(pagina, '#vista-resultado');
    assert.ok(medida.anchoPagina <= medida.ancho, `la página se sale de ancho: ${medida.anchoPagina} > ${medida.ancho}`);
    assert.equal(await textosQueSeSalen(pagina), 0, 'hay textos que se salen de su caja en el resultado');
    const pequenas = await pagina.evaluate(() => Array.from(document.querySelectorAll('main *')).filter((n) => n.offsetParent && n.childNodes.length && Array.from(n.childNodes).some((h) => h.nodeType === 3 && h.textContent.trim()) && parseFloat(getComputedStyle(n).fontSize) < 15).length);
    assert.equal(pequenas, 0);
    bien('en el móvil funciona igual (toques en vez de clics y el número escrito con el teclado), nada se sale de ancho y ninguna letra baja de 15 píxeles');
    const renglones = await pagina.evaluate(() => { const c = document.getElementById('codigo'); return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(c).lineHeight)); });
    assert.equal(renglones, 1, 'el código ocupa más de un renglón en el móvil');
    await captura(pagina, '20-movil-resultado.png', true);
    await contexto.close();
  }

  console.log(`\nTodo bien: ${hechas} comprobaciones. Capturas en ${carpetaCapturas}`);
} finally {
  servidor.parar();
  await rm(trabajo, { recursive: true, force: true });
}
