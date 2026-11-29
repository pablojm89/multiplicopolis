// Comprueba la página de prueba de los ordenadores con un navegador manejado por programa.
//
//   node apps/matemopolis/prueba-ordenadores/comprobar.js
//   node apps/matemopolis/prueba-ordenadores/comprobar.js --capturas /otra/carpeta
//
// Sirve la página con .claude/serve.js (puerto 4321), hace la primera visita, cierra el navegador,
// vuelve con el mismo perfil y con uno nuevo, y hace capturas a 1366 × 768 y en un móvil.
// Necesita Playwright, que está instalado fuera del repositorio. No forma parte de la página.

import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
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

const ORDENADOR = { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 };
const MOVIL = { ...devices['Pixel 7'], deviceScaleFactor: 1.5 };   // menos puntos por píxel para que las capturas pesen poco
const PRIMERA = new Date(2026, 10, 30, 10, 15);   // lunes 30 de noviembre de 2026, 10:15
const SEGUNDA = new Date(2026, 11, 7, 10, 5);     // lunes 7 de diciembre de 2026, 10:05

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
  return pagina.evaluate(() => Array.from(document.querySelectorAll('.marca, button, .boton, .opciones span, .numeros span, .codigo'))
    .filter((n) => n.offsetParent && n.scrollWidth > n.clientWidth + 1).length);
}

try {
  // ------------------------------------------------------------------ funciones sin pantalla
  console.log('Funciones sin pantalla');
  {
    const { contexto, pagina } = await abrir('funciones');
    const r = await pagina.evaluate(() => {
      const p = window.pruebaOrdenadores;
      const registro = { v: 1, ordenador: 7, fecha: new Date(2026, 10, 30, 10, 15).getTime(), marca: 'K7Q2M9' };
      const codigo = p.codigoResumen({ ordenador: 7, memoria: 'S', base: 'S', galleta: 'S', archivo: 'X', dias: 7, navegador: 'C', version: 131, sistema: 'L', duradero: 'N', camara: 'S', conexion: 'S', mismo: 'S' });
      const estropeado = codigo.replace('D07', 'D08');
      return {
        linea: p.aLinea(registro),
        vuelta: p.deLinea(p.aLinea(registro)),
        archivo: p.leerTextoArchivo(p.textoArchivo(registro)),
        nombre: p.nombreArchivo(registro),
        basura: [p.deLinea('hola'), p.deLinea('1|41|5|K7Q2M9'), p.deLinea('1|0|5|K7Q2M9'), p.leerTextoArchivo('un texto cualquiera')],
        codigo,
        leido: p.leerCodigo(codigo),
        dictado: p.leerCodigo(codigo.toLowerCase().replace(/-/g, ' ')),
        estropeado: p.leerCodigo(estropeado),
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
    assert.match(r.linea, /^1\|7\|\d+\|K7Q2M9$/);
    assert.deepEqual(r.vuelta, { v: 1, ordenador: 7, fecha: PRIMERA.getTime(), marca: 'K7Q2M9' });
    assert.deepEqual(r.archivo, r.vuelta);
    assert.equal(r.nombre, 'matemopolis-prueba-ordenador-07.txt');
    assert.deepEqual(r.basura, [null, null, null, null]);
    bien('el registro va y vuelve por la galleta y por el archivo, y lo que no es un registro se rechaza');
    assert.match(r.codigo, /^07-SSSX-D07-C131L-NSSS-[A-Z]$/);
    assert.equal(r.leido.ordenador, 7); assert.equal(r.leido.dias, 7); assert.equal(r.leido.version, 131);
    assert.deepEqual(r.dictado, r.leido);
    assert.equal(r.estropeado, null);
    bien(`el código de resumen (${r.codigo}) se vuelve a leer, también dictado sin guiones, y un cambio de una cifra se nota`);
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
    bien('el veredicto lo deciden las dos memorias; la galleta sola es «en parte»');

    // El botón de elegir archivo también se alcanza con el teclado: tabulador desde el veredicto e Intro.
    await pagina.click('#boton-ya-hecha');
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
  console.log('Primera visita, perfil A, 1366 × 768');
  let archivoDescargado;
  {
    const { contexto, pagina, peticiones, errores } = await abrir('perfil-a', { fecha: PRIMERA });
    assert.ok(await pagina.isVisible('#vista-inicio'));
    assert.match(await pagina.textContent('.aviso-inicio'), /no hay nada guardado/);
    bien('con el perfil vacío dice «En este ordenador no hay nada guardado de la prueba»');
    assert.equal(await pagina.locator('#numeros input').count(), 40);
    await captura(pagina, '01-primera-visita-1366x768.png');

    await pagina.click('#boton-guardar');
    assert.ok(await pagina.isVisible('#falta-numero'));
    assert.ok(await pagina.isVisible('#vista-inicio'));
    bien('sin número elegido no guarda nada y pide el número');

    await pagina.locator('#numeros label', { hasText: /^7$/ }).click();
    const [descarga] = await Promise.all([pagina.waitForEvent('download'), pagina.click('#boton-guardar')]);
    assert.equal(descarga.suggestedFilename(), 'matemopolis-prueba-ordenador-07.txt');
    archivoDescargado = path.join(trabajo, descarga.suggestedFilename());
    await descarga.saveAs(archivoDescargado);
    const texto = await readFile(archivoDescargado, 'utf8');
    assert.match(texto, /Ordenador: 7/);
    assert.match(texto, /Guardado: lunes 30 de noviembre de 2026, 10:15/);
    assert.ok(texto.length < 400);
    bien(`descarga «${descarga.suggestedFilename()}» (${texto.length} caracteres) con el número y la fecha`);

    await pagina.waitForSelector('#vista-hecho:not([hidden])');
    assert.equal(await pagina.textContent('#hecho-titulo'), 'Hecho.');
    assert.equal(await pagina.textContent('#hecho-vuelve'), 'Vuelve dentro de una semana a este mismo ordenador.');
    assert.match(await pagina.textContent('#hecho-cuando'), /Ordenador n\.º 7 · guardado el lunes 30 de noviembre de 2026, 10:15 · vuelve a partir del lunes 7 de diciembre/);
    const tamano = await pagina.evaluate(() => [parseFloat(getComputedStyle(document.getElementById('hecho-titulo')).fontSize), parseFloat(getComputedStyle(document.getElementById('hecho-vuelve')).fontSize)]);
    assert.ok(tamano[0] >= 60 && tamano[1] >= 36, 'letra grande: ' + tamano);
    bien(`enseña «Hecho. Vuelve dentro de una semana a este mismo ordenador» (letra de ${Math.round(tamano[0])} y ${Math.round(tamano[1])} píxeles) y la fecha de vuelta`);

    const g = await guardadoEn(pagina);
    assert.equal(g.memoria.ordenador, 7); assert.equal(g.memoria.fecha, PRIMERA.getTime());
    assert.deepEqual(g.base, g.memoria);
    assert.match(g.galleta, /matemopolis_prueba_ordenadores=1%7C7%7C\d+%7C[A-Z0-9]{6}/);
    assert.ok(texto.includes('Datos: 1|7|' + g.memoria.fecha + '|' + g.memoria.marca));
    bien('la fecha y el número están en la memoria principal, en la memoria grande y en la galleta, con la misma marca que el archivo');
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
    assert.equal(await pagina.textContent('#veredicto-titulo'), 'DE MOMENTO SE CONSERVA');
    assert.match(await pagina.textContent('#veredicto-desde'), /hoy, hace 12 minutos/);
    assert.match(await pagina.textContent('#veredicto-significa'), /a partir del lunes 7 de diciembre/);
    bien('doce minutos después dice «De momento se conserva» y que hay que volver a partir del lunes 7');
    // Con un usuario cuya memoria viaja, la primera visita en otro ordenador ya encuentra lo del primero.
    await pagina.locator('#opciones-mismo label', { hasText: 'No, estoy en otro' }).click();
    assert.match(await pagina.textContent('#veredicto-significa'), /ha llegado hasta aquí con el usuario.*No borres la prueba.*otro usuario de alumno/);
    bien('si ya aparece lo de otro ordenador («No, estoy en otro»), lo da por buena noticia y avisa de que no se borre');
    await contexto.close();
  }

  // ------------------------------------------------------------------ segunda visita
  console.log('Segunda visita una semana después, mismo perfil');
  let codigoSegunda;
  {
    const { contexto, pagina, peticiones, errores } = await abrir('perfil-a', { fecha: SEGUNDA });
    assert.ok(await pagina.isVisible('#vista-resultado'));
    assert.ok(!(await pagina.isVisible('#vista-inicio')));
    assert.equal(await pagina.textContent('#veredicto-titulo'), '✔ SE HA CONSERVADO');
    assert.equal(await pagina.textContent('#veredicto-desde'), 'Ordenador n.º 7 · guardado el lunes 30 de noviembre de 2026, 10:15 · hace 7 días');
    for (const id of ['#marca-memoria', '#marca-base', '#marca-galleta']) assert.equal(await pagina.textContent(id), '✔ SÍ');
    bien('sin tocar nada dice «Se ha conservado», qué (las dos memorias y la galleta) y desde cuándo (lunes 30 de noviembre, hace 7 días)');

    const filas = await pagina.locator('#filas-ordenador li').allTextContents();
    assert.equal(filas.length, 6);
    assert.match(filas[0], /^NavegadorChrome \d+$/);
    assert.match(filas[1], /^SistemaLinux/);
    assert.match(filas[2], /^Pantalla1366 × 768ventana del navegador: 1366 × 768$/);
    assert.match(filas[3], /^CámaraNo se ha encontrado$/);
    assert.match(filas[4], /^ConexiónSí$/);
    bien('enseña navegador y versión, sistema, tamaño de pantalla, cámara y conexión: ' + filas.slice(0, 5).join(' | '));

    assert.equal(await textosQueSeSalen(pagina), 0, 'hay textos que se salen de su caja a 1366 × 768');
    codigoSegunda = await pagina.textContent('#codigo');
    assert.match(codigoSegunda, /^07-SSSX-D07-C\d+L-[SNX]NSX-[A-Z]$/);
    const leido = await pagina.evaluate((c) => window.pruebaOrdenadores.leerCodigo(c), codigoSegunda);
    assert.equal(leido.ordenador, 7); assert.equal(leido.dias, 7); assert.equal(leido.archivo, 'X');

    let medida = await cabeEnUnaPantalla(pagina, '.codigo-banda');
    assert.ok(medida.abajo <= medida.alto, `el resultado no cabe: ${medida.abajo} > ${medida.alto}`);
    bien(`el resultado entero, hasta el código, cabe en una pantalla de 1366 × 768 (acaba en el píxel ${medida.abajo} de ${medida.alto})`);
    await captura(pagina, '03-resultado-1366x768.png');

    // El archivo descargado
    await pagina.setInputFiles('#elegir-archivo', archivoDescargado);
    await pagina.waitForSelector('#marca-archivo.S');
    assert.match(await pagina.textContent('#nota-archivo'), /Es el que se descargó en la primera visita/);
    await pagina.locator('#opciones-mismo label', { hasText: 'Sí' }).click();
    const codigoConArchivo = await pagina.textContent('#codigo');
    assert.match(codigoConArchivo, /^07-SSSS-D07-C\d+L-[SNX]NSS-[A-Z]$/);
    assert.notEqual(codigoConArchivo, codigoSegunda);
    bien(`al elegir el archivo descargado lo reconoce como el de esta prueba y el código pasa de ${codigoSegunda} a ${codigoConArchivo}`);
    medida = await cabeEnUnaPantalla(pagina, '.codigo-banda');
    assert.ok(medida.abajo <= medida.alto, `el resultado con archivo no cabe: ${medida.abajo} > ${medida.alto}`);

    // Un archivo que no es
    const otro = path.join(trabajo, 'otro.txt');
    await (await import('node:fs/promises')).writeFile(otro, 'Esto es otra cosa');
    await pagina.setInputFiles('#elegir-archivo', otro);
    await pagina.waitForFunction(() => /no es el de la prueba/.test(document.getElementById('nota-archivo').textContent));
    assert.match(await pagina.textContent('#codigo'), /^07-SSSX-D07-/);
    bien('un archivo cualquiera lo rechaza («Ese archivo no es el de la prueba») y el código vuelve a «sin comprobar»');
    await pagina.click('#boton-no-archivo');
    assert.equal(await pagina.textContent('#marca-archivo'), '✖ NO');
    await pagina.setInputFiles('#elegir-archivo', archivoDescargado);
    await pagina.waitForSelector('#marca-archivo.S');

    // El ordenador es otro: lo guardado ha viajado con el usuario
    await pagina.locator('#opciones-mismo label', { hasText: 'No, estoy en otro' }).click();
    assert.match(await pagina.textContent('#texto-mismo'), /ha viajado con el usuario/);
    assert.match(await pagina.textContent('#veredicto-significa'), /podría cambiar de puesto sin perder su partida/);
    assert.match(await pagina.textContent('#codigo'), /-[SNX]NSN-[A-Z]$/);
    bien('si se marca «No, estoy en otro», avisa de que lo guardado ha viajado con el usuario y el código lo recoge');
    await pagina.locator('#opciones-mismo label', { hasText: 'Sí' }).click();

    // Las siete preguntas
    assert.equal(await pagina.locator('#lista-preguntas > li').count(), 7);
    assert.match(await pagina.textContent('#respuesta-1'), /Fecha guardada: sí\. Archivo: sí\./);
    await pagina.locator('#lista-preguntas label', { hasText: 'Depende del día' }).click();
    await pagina.locator('#lista-preguntas label', { hasText: 'Uno por niño' }).click();
    const copiado = await pagina.evaluate(() => window.pruebaOrdenadores.textoResumen());
    assert.match(copiado, /Código: 07-SSSS-D07/);
    assert.match(copiado, /Resultado: se ha conservado/);
    assert.match(copiado, /Pregunta 2 · .* Depende del día/);
    assert.match(copiado, /Pregunta 4 · .* Uno por niño/);
    assert.match(copiado, /Pregunta 6 · .* sin contestar/);
    bien('están las siete preguntas del apartado 11.1; la primera la contesta la página y las marcadas salen en el texto que se copia');
    await pagina.locator('#vista-preguntas').scrollIntoViewIfNeeded();
    await pagina.evaluate(() => document.getElementById('vista-preguntas').scrollIntoView({ block: 'start' }));
    await captura(pagina, '04-preguntas-1366x768.png');

    await contexto.grantPermissions(['clipboard-read', 'clipboard-write']);
    await pagina.click('#boton-copiar');
    await pagina.waitForSelector('#copiado:not([hidden])');
    const portapapeles = await pagina.evaluate(() => navigator.clipboard.readText());
    assert.equal(portapapeles, copiado);
    bien(`el botón «Copiar el resultado» deja en el portapapeles ${copiado.split('\n').length} líneas con el código, lo conservado, el ordenador y las preguntas`);

    // En papel: el resultado y las preguntas con casillas para marcar a mano.
    await pagina.emulateMedia({ media: 'print' });
    const papel = await pagina.evaluate(() => {
      const fichas = Array.from(document.querySelectorAll('#lista-preguntas .opciones span'));
      return {
        casillas: fichas.map((s) => getComputedStyle(s, '::before').content),
        botonesVisibles: Array.from(document.querySelectorAll('button, .boton')).filter((b) => b.offsetParent).length,
        marcaArchivo: document.getElementById('marca-archivo').offsetParent !== null,
      };
    });
    assert.ok(papel.casillas.length >= 20);
    assert.equal(papel.casillas.filter((c) => c === '"☒ "').length, 2);
    assert.equal(papel.casillas.filter((c) => c === '"☐ "').length, papel.casillas.length - 2);
    assert.equal(papel.botonesVisibles, 0);
    assert.ok(papel.marcaArchivo);
    await pagina.pdf({ path: path.join(trabajo, 'hoja-impresa.pdf'), format: 'A4', margin: { top: '12mm', bottom: '12mm', left: '12mm', right: '12mm' } });
    await captura(pagina, '14-hoja-impresa.png', true);
    await pagina.emulateMedia({ media: 'screen' });
    bien(`al imprimir salen el resultado y las preguntas con ${papel.casillas.length} casillas para marcar a mano (las 2 ya marcadas, tachadas) y sin ningún botón`);

    assert.deepEqual(peticiones, ['GET ' + DIRECCION]);
    assert.deepEqual(errores, []);
    bien('la segunda visita tampoco pide nada más que la propia página');
    await contexto.close();
  }

  // ------------------------------------------------------------------ las respuestas marcadas siguen ahí
  console.log('Mismo perfil, otros tamaños de ventana');
  for (const [ancho, alto] of [[1366, 625], [1024, 600], [1920, 1080]]) {
    const { contexto, pagina } = await abrir('perfil-a', { fecha: SEGUNDA, opciones: { viewport: { width: ancho, height: alto }, deviceScaleFactor: 1 } });
    const medida = await cabeEnUnaPantalla(pagina, '.codigo-banda');
    assert.ok(medida.abajo <= medida.alto, `a ${ancho} × ${alto} no cabe: ${medida.abajo} > ${medida.alto}`);
    assert.ok(medida.anchoPagina <= medida.ancho);
    bien(`a ${ancho} × ${alto} el resultado también cabe en una pantalla (acaba en ${medida.abajo} de ${medida.alto})`);
    if (ancho === 1366) {
      assert.ok(await pagina.locator('#lista-preguntas input[value="Uno por niño"]').isChecked());
      bien('las respuestas marcadas a las preguntas siguen marcadas al volver a abrir');
      await captura(pagina, '05-resultado-1366x625.png');
    }
    if (ancho === 1024) await captura(pagina, '06-resultado-1024x600.png');
    await contexto.close();
  }

  // ------------------------------------------------------------------ con cámara (aparato fingido)
  console.log('Con una cámara fingida por el navegador de pruebas');
  {
    const { contexto, pagina } = await abrir('perfil-a', { fecha: SEGUNDA, argumentos: ['--use-fake-device-for-media-stream'] });
    const filaCamara = await pagina.locator('#filas-ordenador li').nth(3).textContent();
    assert.match(filaCamara, /^CámaraSí haysolo se ha mirado si existe: no se ha encendido$/);
    assert.match(await pagina.textContent('#codigo'), /-[SNX]SSX-[A-Z]$/);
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
    assert.equal(await pagina.textContent('#veredicto-titulo'), 'SE HA CONSERVADO SOLO EN PARTE');
    assert.equal(await pagina.textContent('#marca-memoria'), '✖ NO');
    assert.equal(await pagina.textContent('#marca-base'), '✔ SÍ');
    assert.match(await pagina.textContent('#codigo'), /^07-NSSX-D07-/);
    assert.match(await pagina.textContent('#veredicto-desde'), /Ordenador n\.º 7 · guardado el lunes 30 de noviembre/);
    bien('si falta la memoria principal dice «Se ha conservado solo en parte», marca cuál falta y recupera la fecha por la otra');
    await captura(pagina, '07-en-parte-1366x768.png');
    await contexto.close();
  }

  // ------------------------------------------------------------------ perfil nuevo: no hay nada
  console.log('Perfil nuevo (B): como un ordenador que lo ha borrado todo');
  {
    const { contexto, pagina } = await abrir('perfil-b', { fecha: SEGUNDA });
    assert.ok(await pagina.isVisible('#vista-inicio'));
    assert.ok(!(await pagina.isVisible('#vista-resultado')));
    assert.match(await pagina.textContent('.aviso-inicio'), /no hay nada guardado/);
    const g = await guardadoEn(pagina);
    assert.equal(g.memoria, null); assert.equal(g.base, null); assert.equal(g.galleta, '');
    bien('con un perfil nuevo dice que no hay nada guardado, y es verdad por los tres caminos');

    await pagina.locator('#numeros label', { hasText: /^12$/ }).click();
    await pagina.click('#boton-ya-hecha');
    assert.equal(await pagina.textContent('#veredicto-titulo'), '✖ NO SE HA CONSERVADO');
    assert.match(await pagina.textContent('#codigo'), /^12-NNNX-D00-/);
    assert.ok(!(await pagina.isVisible('#fila-mismo')));
    bien('con «Ya la hice: ver el resultado» dice «No se ha conservado» y el código lleva el número marcado (12-NNNX-D00…)');
    await captura(pagina, '08-no-conservado-1366x768.png');

    await pagina.setInputFiles('#elegir-archivo', archivoDescargado);
    await pagina.waitForSelector('#marca-archivo.S');
    assert.match(await pagina.textContent('#veredicto-desde'), /El archivo sí sigue ahí: ordenador n\.º 7 · guardado el lunes 30 de noviembre de 2026, 10:15 · hace 7 días/);
    assert.match(await pagina.textContent('#codigo'), /^07-NNNS-D07-/);
    assert.match(await pagina.textContent('#veredicto-significa'), /la carpeta de descargas no/);
    bien('aunque la memoria esté vacía, el archivo elegido se reconoce y da el número y la fecha (07-NNNS-D07…)');
    await captura(pagina, '09-no-conservado-con-archivo-1366x768.png');

    await pagina.click('#boton-borrar');
    await pagina.waitForSelector('#vista-inicio:not([hidden])');
    bien('«Volver al principio» devuelve a la primera visita');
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
    assert.equal(await otra.pagina.locator('#lista-preguntas input:checked').count(), 0);
    bien('tras cerrar y volver a abrir sigue sin haber nada, tampoco las respuestas a las preguntas');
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
    await Promise.all([pagina.waitForEvent('download'), pagina.click('#boton-guardar')]);
    await pagina.waitForSelector('#vista-hecho:not([hidden])');
    assert.equal(await pagina.textContent('#hecho-titulo'), 'No se ha podido guardar nada.');
    assert.equal(await pagina.locator('#hecho-filas .marca.N').count(), 3);
    assert.doesNotMatch(await pagina.textContent('#hecho-cuando'), /vuelve a partir/);
    assert.match(await pagina.textContent('#hecho-filas'), /Guardado duraderoEste navegador no lo ofrece/);
    assert.deepEqual(errores, []);
    bien('si el navegador no deja guardar, avisa al abrir, no dice «Hecho» sino «No se ha podido guardar nada», y aun así descarga el archivo');
    await captura(pagina, '13-no-deja-guardar-1366x768.png');
    await contexto.close();
  }

  // ------------------------------------------------------------------ móvil
  console.log('En un móvil (Pixel 7, 412 × 839, vertical)');
  {
    let { contexto, pagina } = await abrir('perfil-movil', { fecha: PRIMERA, opciones: MOVIL });
    let medida = await cabeEnUnaPantalla(pagina, '#vista-inicio');
    assert.ok(medida.anchoPagina <= medida.ancho, `la página se sale de ancho: ${medida.anchoPagina} > ${medida.ancho}`);
    await captura(pagina, '10-movil-primera-visita.png', true);
    await pagina.locator('#numeros label', { hasText: /^3$/ }).tap();
    await Promise.all([pagina.waitForEvent('download'), pagina.tap('#boton-guardar')]);
    await pagina.waitForSelector('#vista-hecho:not([hidden])');
    medida = await cabeEnUnaPantalla(pagina, '#vista-hecho');
    assert.ok(medida.anchoPagina <= medida.ancho);
    assert.equal(await textosQueSeSalen(pagina), 0, 'hay textos que se salen de su caja en «Hecho»');
    await captura(pagina, '11-movil-hecho.png');
    await contexto.close();

    ({ contexto, pagina } = await abrir('perfil-movil', { fecha: SEGUNDA, opciones: MOVIL }));
    assert.equal(await pagina.textContent('#veredicto-titulo'), '✔ SE HA CONSERVADO');
    assert.match(await pagina.textContent('#filas-ordenador'), /SistemaAndroid/);
    medida = await cabeEnUnaPantalla(pagina, '#vista-resultado');
    assert.ok(medida.anchoPagina <= medida.ancho, `la página se sale de ancho: ${medida.anchoPagina} > ${medida.ancho}`);
    assert.equal(await textosQueSeSalen(pagina), 0, 'hay textos que se salen de su caja en el resultado');
    const pequenas = await pagina.evaluate(() => Array.from(document.querySelectorAll('main *')).filter((n) => n.offsetParent && n.childNodes.length && Array.from(n.childNodes).some((h) => h.nodeType === 3 && h.textContent.trim()) && parseFloat(getComputedStyle(n).fontSize) < 15).length);
    assert.equal(pequenas, 0);
    bien('en el móvil funciona igual (toques en vez de clics), nada se sale de ancho y ninguna letra baja de 15 píxeles');
    const renglones = await pagina.evaluate(() => { const c = document.getElementById('codigo'); return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(c).lineHeight)); });
    assert.equal(renglones, 1, 'el código ocupa más de un renglón en el móvil');
    await captura(pagina, '12-movil-resultado.png', true);
    await contexto.close();
  }

  console.log(`\nTodo bien: ${hechas} comprobaciones. Capturas en ${carpetaCapturas}`);
} finally {
  servidor.parar();
  await rm(trabajo, { recursive: true, force: true });
}
