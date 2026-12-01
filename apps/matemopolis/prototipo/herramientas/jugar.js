#!/usr/bin/env node
// Matemópolis · prototipo de cajas · el guion que juega una sesión entera en un navegador de
// verdad (Chromium, con Playwright), solo con el ratón o solo con el teclado.
//
// Sirve para comprobar la tarea 11 del plan cada vez que se toque una pantalla: recorre la
// portada, la parte A, la parte B, las tres puertas (puertas.html), el rato final, los tres
// enunciados (enunciados.html) y «Terminar», y por el camino mira que nada se corte, que nada
// de lo que se pulsa sea pequeño y que la consola no enseñe fallos. Guarda capturas donde se
// le diga. Da pega si el juego no lleva solo a las piezas de medida, si ve una pantalla de
// relleno («a medio montar», «Aquí irán…») o si el archivo final no trae la primera puerta y
// los tres enunciados del final.
//
// Uso (con el servidor local en marcha: node .claude/serve.js):
//   node apps/matemopolis/prototipo/herramientas/jugar.js --camino=raton --capturas=/ruta/fuera/del/repo
//   node apps/matemopolis/prototipo/herramientas/jugar.js --camino=teclado --ancho=1024 --alto=600 --puesto=4
// Opciones:
//   --camino=raton|teclado   con qué se juega (por defecto, raton). Nunca se mezclan
//   --ancho, --alto          la ventana (por defecto 1366 × 768)
//   --puesto=N               del 1 al 10 (los pares juegan el rato final sin cuentas)
//   --capturas=carpeta       dónde dejar las capturas y el archivo descargado (si no, no guarda)
//   --direccion=…            dónde está el prototipo (por defecto, el servidor local del puerto 4321)
//   --pensar=segundos        lo que «piensa» cada cuenta, en segundos de juego (por defecto 14)
//   --escala=N               píxeles por punto en las capturas (2 para las de prototipo/capturas/)
//   --hasta=pantalla         para al llegar a esa pantalla (por ejemplo, entrada-b)
//   --sin-descarga           juega en un ordenador con la marca del maestro «no descarga»: «Terminar»
//                            solo guarda, y los números se leen en la pantalla de datos
//   --monedas                juega en un ordenador con la marca del maestro «hace el cajón de monedas»:
//                            antes de los tres enunciados pasa por monedas.html, junta las cuatro
//                            cantidades (las de arrastrar, siempre con el ratón) y suelta una moneda fuera
//   --saltar=fase            el maestro usa «#saltar» a mitad de esa fase (parte-b, puertas o
//                            rato-final): mira su pantalla, que Esc vuelve sin saltar y que
//                            tecleando SALTAR se pasa directo a los tres enunciados (decisión 6)
//   --dibujos                juega con los dibujos (prototipo/?dibujos): mira que la dirección los
//                            conserve en cada página, que se vean y que el archivo lo diga en su cabecera
//   --sin-arte               con --dibujos, sin que llegue ninguna imagen de arte/ (un portátil sin red,
//                            o el juego publicado sin arte/): mira que salgan los huecos «dibujo en
//                            camino» y que ninguna imagen se pida una y otra vez
//   --tolerante              no devuelve fallo aunque encuentre pegas
//
// El tiempo no es el de verdad: el reloj del navegador lo mueve el guion, así que los 40
// minutos de juego pasan en un par de minutos. El guion sabe la respuesta de cada cuenta
// porque lee la sesión guardada en el navegador y la mira con el mismo hilo de la jornada.
// Playwright no es parte del juego: tiene que estar instalado en el ordenador de quien prueba.

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { crearHilo } from '../../sim/jornada.js';
import { crearReglaFija } from '../escalones.js';
import { crearAzar } from '../../nucleo/azar.js';
import * as reg from '../../nucleo/registro.js';
import { respuestaEquivocada } from '../../herramientas/robot-prototipo.js';
import { enunciadosDelFinal } from '../medida/enunciados-del-piloto.js';
import * as cajon from '../medida/monedas-del-piloto.js';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const CLAVE = 'matemopolis-p0-sesion';
const leerDatos = (nombre) => JSON.parse(fs.readFileSync(path.join(AQUI, '..', '..', 'datos', nombre), 'utf8'));

function opciones() {
  const o = { camino: 'raton', ancho: 1366, alto: 768, puesto: 7, capturas: null, direccion: 'http://localhost:4321/apps/matemopolis/prototipo/', pensar: 14, escala: 1, hasta: null, tolerante: false, 'sin-descarga': false, monedas: false, saltar: null, dibujos: false, 'sin-arte': false };
  for (const trozo of process.argv.slice(2)) {
    const m = /^--([a-z-]+)(?:=(.*))?$/.exec(trozo);
    if (!m) throw new Error(`No entiendo «${trozo}»`);
    const [, nombre, valor] = m;
    if (!(nombre in o)) throw new Error(`No conozco la opción --${nombre}`);
    o[nombre] = typeof o[nombre] === 'number' ? Number(valor) : typeof o[nombre] === 'boolean' ? true : valor;
  }
  if (!['raton', 'teclado'].includes(o.camino)) throw new Error('--camino es raton o teclado');
  if (o.saltar !== null && !['parte-b', 'puertas', 'rato-final'].includes(o.saltar)) throw new Error('--saltar es parte-b, puertas o rato-final');
  if (o['sin-arte']) o.dibujos = true;
  if (o.dibujos) {
    const direccion = new URL(o.direccion);
    direccion.searchParams.set('dibujos', '');
    o.direccion = direccion.href.replace(/dibujos=(?=$|#|&)/, 'dibujos');
  }
  return o;
}

// Los tropiezos que el guion comete a propósito en la parte B, por el número de cuenta: así
// se ven el error con su problema pequeño, el cliente gemelo, «Léelo con calma», «Ayuda» y
// «Enséñame uno». La revancha llega sola al final de un turno con tropiezo.
const TROPIEZOS = { 2: 'fallo', 5: 'dos-fallos', 8: 'precipitada', 11: 'ayuda', 13: 'ejemplo', 16: 'fallo' };

export async function jugar(o) {
  const require = createRequire(import.meta.url);
  const { chromium } = require('playwright');
  const prototipo = leerDatos('prototipo.json');
  const hilo = crearHilo({ economia: leerDatos('economia.json'), prototipo, textos: leerDatos('textos-calle-1.json'), regla: crearReglaFija(prototipo.escalones) });
  const azar = crearAzar(20261129 + o.puesto);
  const conRaton = o.camino === 'raton';
  const informe = { camino: o.camino, ventana: `${o.ancho}x${o.alto}`, puesto: o.puesto, pantallas: [], capturas: [], pegas: [], consola: [], comprobado: [], archivo: null, resumen: null, menores_de_64: new Map() };
  const pegar = (texto) => { if (!informe.pegas.includes(texto)) informe.pegas.push(texto); };
  if (o.capturas) fs.mkdirSync(o.capturas, { recursive: true });

  const navegador = await chromium.launch();
  const contexto = await navegador.newContext({ viewport: { width: o.ancho, height: o.alto }, deviceScaleFactor: o.escala, acceptDownloads: true });
  const pagina = await contexto.newPage();
  // Con --sin-arte, lo de arte/ no llega (como sin red): esos fallos son los que se buscan, no
  // cuentan como avisos de la consola. Se cuentan las veces que se pide.
  const delArte = (url) => /\/arte\/[^/]+\.(webp|png)(?:$|\?)/.test(url ?? '');
  const pedidosDelArte = { n: 0 };
  if (o['sin-arte']) {
    await pagina.route((url) => delArte(url.href), (ruta) => ruta.abort());
    pagina.on('request', (pedido) => { if (delArte(pedido.url())) pedidosDelArte.n += 1; });
  }
  pagina.on('console', (m) => {
    if (o['sin-arte'] && m.type() === 'error' && delArte(m.location()?.url)) return;
    if (m.type() === 'error' || m.type() === 'warning') informe.consola.push(`${m.type()}: ${m.text()}`);
  });
  pagina.on('pageerror', (e) => informe.consola.push(`fallo: ${e.message}`));
  const inicio = new Date('2026-11-30T09:00:00');
  await pagina.clock.install({ time: inicio });
  await pagina.goto(o.direccion);
  await pagina.waitForSelector('[data-pantalla="puesto"]');
  // La marca del maestro «este ordenador no descarga»: se pone como la pone él (es un ajuste
  // del ordenador, de antes de la sesión) y la entrada lo dice en su pie. Va antes de parar el
  // reloj del navegador: con el reloj parado, una página recién cargada no termina de arrancar.
  if (o['sin-descarga']) {
    await pagina.evaluate(() => window.localStorage.setItem('matemopolis-p0-sin-descarga', 'si'));
    await pagina.reload();
    await pagina.waitForSelector('[data-pantalla="puesto"]');
    if ((await pagina.locator('.version').getAttribute('data-descarga')) !== 'no') pegar('Con la marca «no descarga» puesta, el pie de la entrada no lo dice');
    else informe.comprobado.push('con la marca del maestro «no descarga», el pie de la entrada lo dice');
  }
  // La otra marca del maestro: «este ordenador hace el cajón de monedas».
  if (o.monedas) {
    await pagina.evaluate(() => window.localStorage.setItem('matemopolis-p0-monedas', 'si'));
    await pagina.reload();
    await pagina.waitForSelector('[data-pantalla="puesto"]');
    if ((await pagina.locator('.version').getAttribute('data-monedas')) !== 'si') pegar('Con la marca del cajón de monedas puesta, el pie de la entrada no lo dice');
  }
  await pagina.clock.pauseAt(new Date(inicio.getTime() + 5000));

  // ---------------------------------------------------------------------------------------------
  // Piezas pequeñas
  // ---------------------------------------------------------------------------------------------

  // Mientras la página cambia a otra (a una pieza de medida, o de vuelta) el navegador no
  // contesta: se espera un momento de verdad y se vuelve a intentar.
  const conPaciencia = async (hacer) => {
    for (let intento = 0; ; intento += 1) {
      try {
        return await hacer();
      } catch (fallo) {
        if (intento >= 40 || !/context was destroyed|navigation|Target closed|frame was detached/i.test(fallo.message)) throw fallo;
        await new Promise((seguir) => setTimeout(seguir, 100));
      }
    }
  };
  const pasar = (segundos) => conPaciencia(() => pagina.clock.runFor(Math.round(segundos * 1000)));
  // Con el reloj del navegador parado, una página que carga no avanza sola (el juego espera un
  // cuarto de segundo a ver si hay otra pestaña): mientras se espera hay que darle cuerda.
  async function esperarPantalla(vale, { intentos = 200, que = 'la pantalla esperada' } = {}) {
    for (let i = 0; i < intentos; i += 1) {
      const pantalla = await pagina.getAttribute('#pantalla', 'data-pantalla', { timeout: 2000 }).catch(() => null);
      if (pantalla && vale(pantalla)) return pantalla;
      await pasar(0.1);
      await new Promise((seguir) => setTimeout(seguir, 25));
    }
    throw new Error(`No llega ${que}`);
  }
  const yaCargada = (pantalla) => pantalla !== 'cargando';
  // Cerrar el navegador y volver a abrirlo pasado un rato: un corte de verdad (más de cinco
  // segundos). Recargar la página en el acto no lo es: se sigue sin más, como al cambiar de página.
  async function cerrarYVolverAAbrir(segundos = 30) {
    await pagina.goto('about:blank');
    await pagina.clock.runFor(Math.round(segundos * 1000));
    await pagina.goto(o.direccion);
    return esperarPantalla(yaCargada, { que: 'el juego al volver a abrirlo' });
  }
  const hay = (selector) => pagina.locator(selector).count().then((n) => n > 0);

  async function leer() {
    const texto = await conPaciencia(() => pagina.evaluate((clave) => window.localStorage.getItem(clave), CLAVE));
    const guardada = texto ? JSON.parse(texto) : null;
    const pantalla = await conPaciencia(() => pagina.getAttribute('#pantalla', 'data-pantalla'));
    return { pantalla, sesion: guardada?.sesion ?? null, ui: guardada?.ui ?? null, vista: guardada ? hilo.vista(guardada.sesion) : null };
  }

  // Lo que se pulsa: con el ratón, un clic en su sitio; con el teclado, su tecla. Nunca los dos.
  async function pulsar(selector, tecla) {
    if (conRaton) await pagina.locator(selector).first().click();
    else await pagina.keyboard.press(tecla);
    await pasar(0.7);
  }

  // Con el teclado: lleva el foco con las flechas hasta una caja del mapa.
  async function irALaCaja(id) {
    const vistas = new Map(); // las cajas por las que ya ha pasado el foco: si repite, cambia de eje
    for (let intento = 0; intento < 24; intento += 1) {
      const d = await pagina.evaluate((caja) => {
        const centro = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
        const activo = document.activeElement;
        const destino = document.querySelector(`[data-caja="${caja}"]`);
        return { en: activo?.getAttribute?.('data-caja') ?? null, de: activo ? centro(activo) : null, a: destino ? centro(destino) : null };
      }, id);
      if (!d.a) throw new Error(`No hay ninguna caja «${id}» en el mapa`);
      if (d.en === id) return;
      let flecha = 'ArrowRight';
      if (d.en) {
        const dx = d.a[0] - d.de[0];
        const dy = d.a[1] - d.de[1];
        // Como lo haría un niño: por el eje en que más falta; si vuelve a una caja por la que ya
        // pasó (las flechas le llevan en círculo), prueba por el otro eje.
        const veces = (vistas.get(d.en) ?? 0) + 1;
        vistas.set(d.en, veces);
        const vertical = Math.abs(dx) < 20 || (Math.abs(dy) > 20 && (Math.abs(dy) >= Math.abs(dx)) === (veces % 2 === 1));
        flecha = vertical ? (dy > 0 ? 'ArrowDown' : 'ArrowUp') : (dx > 0 ? 'ArrowRight' : 'ArrowLeft');
      }
      await pagina.keyboard.press(flecha);
    }
    throw new Error(`Con las flechas no se llega a la caja «${id}»`);
  }

  async function abrirPanel(id) {
    if (conRaton) await pagina.locator(`[data-caja="${id}"]`).click();
    else { await irALaCaja(id); await pagina.keyboard.press('Enter'); }
    await pasar(0.7);
  }

  // Con el teclado: lleva el foco con el tabulador hasta un botón que no tiene tecla.
  async function tabularHasta(boton) {
    for (let i = 0; i < 80; i += 1) {
      const en = await pagina.evaluate(() => document.activeElement?.getAttribute?.('data-boton') ?? null);
      if (en === boton) return;
      await pagina.keyboard.press('Tab');
    }
    throw new Error(`Con el tabulador no se llega al botón «${boton}»`);
  }

  const teclaDeLinea = (id) => pagina.evaluate((linea) => document.querySelector(`[data-linea="${linea}"] kbd`)?.textContent ?? null, id);

  async function pulsarLinea(id) {
    if (!(await hay(`[data-linea="${id}"]`))) return false; // esa cosa no está entre las tres de «Lo siguiente»
    if (conRaton) { await pagina.locator(`[data-linea="${id}"]`).click(); await pasar(0.7); return true; }
    const tecla = await teclaDeLinea(id);
    if (!tecla) return false;
    await pulsar(null, tecla);
    return true;
  }

  // ---------------------------------------------------------------------------------------------
  // Mirar cada pantalla: nada cortado, nada pequeño, nada fuera
  // ---------------------------------------------------------------------------------------------

  let numero = 0;
  const vistas = new Set();

  async function repasar(nombre) {
    const { lista: pegas, menores } = await pagina.evaluate(() => {
      const lista = [];
      const menores = [];
      const marco = document.getElementById('pantalla').getBoundingClientRect();
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      const minimo = 4 * rem - 0.6;
      const seVe = (el) => {
        if (el.closest('[hidden], .resp-oculta, .resp-voz')) return false;
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
      };
      const dice = (el) => `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? `.${el.className.trim().split(/\s+/).join('.')}` : ''} «${(el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)}»`;
      for (const el of document.querySelectorAll('#pantalla button, #pantalla [role="button"], #pantalla a[href]')) {
        if (!seVe(el)) continue;
        const r = el.getBoundingClientRect();
        if (r.width < minimo || r.height < minimo) lista.push(`pequeño (${Math.round(r.width)}×${Math.round(r.height)} px, mínimo ${Math.round(minimo)}): ${dice(el)}`);
        // Aparte, contra los 64 píxeles fijos del criterio de la tarea 11 (a 1024 × 600, 4 rem son 48).
        if (Math.min(r.width, r.height) < 63.4) menores.push([dice(el).replace(/ «.*$/, ''), Math.round(Math.min(r.width, r.height))]);
      }
      for (const el of document.querySelectorAll('#pantalla *')) {
        if (!seVe(el) || el.closest('svg') && el.tagName.toLowerCase() !== 'svg') continue;
        // La hoja de datos del maestro se desplaza en vertical a propósito (con monedas no cabe entera).
        if (el.closest('.datos-hoja')) continue;
        const r = el.getBoundingClientRect();
        if (r.left < marco.left - 1.5 || r.right > marco.right + 1.5 || r.top < marco.top - 1.5 || r.bottom > marco.bottom + 1.5) lista.push(`fuera de la pantalla: ${dice(el)}`);
        const s = getComputedStyle(el);
        const recorta = s.overflowX !== 'visible' || s.overflowY !== 'visible';
        const caja = el.matches('.boton, .bocadillo, .solar, .chip, .caja, .papel, .contador, .resp-boton, .resp-casilla, .lamina, .t-centro, .t-izquierda, .columna, .mapa-zona, .franja, .barra');
        if ((recorta || caja) && !el.matches('.barra-obra') && (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2)) {
          lista.push(`se corta o no cabe (${el.scrollWidth}×${el.scrollHeight} en ${el.clientWidth}×${el.clientHeight}): ${dice(el)}`);
        }
      }
      // Los botones enseñan su tecla (los del teclado de números y las cajas del mapa van aparte:
      // las cifras escriben solas y por las cajas se anda con las flechas).
      for (const el of document.querySelectorAll('#pantalla .boton')) {
        if (seVe(el) && !el.querySelector('kbd') && !el.matches('[data-boton="timbre"], [data-boton="timbre-si"], [data-boton="borrar"], [data-boton="otra"], [data-boton^="marca-"], .hueco-de-banco, [data-boton="otra-vuelta"], [data-boton="empezar"], [data-boton="seguir"]')) lista.push(`botón sin tecla a la vista: ${dice(el)}`);
      }
      // Ninguna pantalla de relleno: lo que se ve es lo que el piloto mide.
      const texto = document.getElementById('pantalla').textContent || '';
      for (const relleno of ['a medio montar', 'Aquí irán']) if (texto.includes(relleno)) lista.push(`pantalla de relleno: se lee «${relleno}»`);
      return { lista, menores };
    });
    for (const p of pegas) pegar(`[${nombre}] ${p}`);
    for (const [que, px] of menores) informe.menores_de_64.set(que, Math.min(px, informe.menores_de_64.get(que) ?? 999));
  }

  // Con --dibujos: la dirección conserva «?dibujos», los dibujos están puestos y ninguna imagen
  // sale rota. Antes de una captura se espera (con el reloj de verdad) a que lleguen las imágenes.
  async function mirarLosDibujos(nombre) {
    let d = null;
    for (let i = 0; i < 40; i += 1) {
      d = await conPaciencia(() => pagina.evaluate(async () => {
        const imagenes = [...document.querySelectorAll('#pantalla img.dib-img')];
        // Que estén pintadas, no solo bajadas (con el reloj del navegador parado, si no, la
        // captura sale sin ellas), y que la «ola de color» haya acabado.
        await Promise.all(imagenes.filter((i) => i.complete && i.naturalWidth > 0).map((i) => i.decode().catch(() => null)));
        return {
          animando: document.getAnimations().filter((a) => a.playState === 'running').length,
          url: window.location.href,
          puestos: document.documentElement.classList.contains('con-dibujos'),
          cargando: imagenes.filter((i) => !i.complete).length,
          rotas: imagenes.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.getAttribute('data-dibujo')),
        };
      }));
      if (d.cargando === 0 && (d.animando === 0 || i >= 36)) break;
      await new Promise((seguir) => setTimeout(seguir, 50));
    }
    if (!/[?&]dibujos(?:[=&#]|$)/.test(d.url)) pegar(`[${nombre}] la dirección ha perdido «?dibujos»: ${d.url}`);
    if (!d.puestos) pegar(`[${nombre}] con «?dibujos» no se ven los dibujos`);
    if (d.rotas.length) pegar(`[${nombre}] imágenes rotas: ${[...new Set(d.rotas)].join(', ')}`);
    // Lo que el modo con dibujos pone encima: ninguna letra por debajo de 1 rem (07: 16 px a
    // 1366 × 768; en las calles de las láminas, que solo se miran, 0,9 rem) y, en el mapa, ningún
    // bocadillo encima de una placa (07, apartado 4.2) ni de otro bocadillo.
    const vista = await conPaciencia(() => pagina.evaluate(() => {
      const raiz = document.getElementById('pantalla');
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(el).visibility !== 'hidden'; };
      const pequenas = [];
      for (const el of raiz.querySelectorAll('.dib-en-camino, .dib-marca, .dib-placa-adorno, .dib-placa-adorno *, .dib-placa, .dib-placa *, .dib-arreglos .solar *, .mapa-zona .sobre *, .mapa-zona .dichos *')) {
        if (!visible(el) || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
        const px = parseFloat(getComputedStyle(el).fontSize);
        const minimo = el.closest('.dib-marco') ? 0.9 * rem : rem;
        if (px < minimo - 0.1) pequenas.push(`«${el.textContent.trim().slice(0, 30)}» a ${px.toFixed(1)} px`);
      }
      const solapes = [];
      const zona = raiz.querySelector('.mapa-zona:not(.eligiendo)');
      if (zona) {
        const corta = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
        const nombre = (el) => (el.querySelector('.nombre, .dib-nombre')?.textContent ?? el.textContent).trim().slice(0, 24);
        const sobres = [...zona.querySelectorAll('.hueco-solar > .sobre')].filter(visible);
        const placas = [...zona.querySelectorAll('.dib-placa, .dib-placa-adorno, .dib-placa-cole')].filter(visible);
        sobres.forEach((b, i) => {
          const rb = b.getBoundingClientRect();
          for (const p of placas) if (corta(rb, p.getBoundingClientRect())) solapes.push(`el bocadillo de ${b.getAttribute('data-bocadillo')} tapa la placa «${nombre(p)}»`);
          for (const otro of sobres.slice(i + 1)) if (corta(rb, otro.getBoundingClientRect())) solapes.push(`el bocadillo de ${b.getAttribute('data-bocadillo')} tapa el de ${otro.getAttribute('data-bocadillo')}`);
        });
      }
      return { pequenas, solapes };
    }));
    for (const p of vista.pequenas.slice(0, 3)) pegar(`[${nombre}] letra pequeña sobre el dibujo: ${p}`);
    for (const p of vista.solapes) pegar(`[${nombre}] ${p}`);
    if (o['sin-arte']) {
      // Sin arte: ni una imagen a la vista (solo huecos) y nada se pide una y otra vez.
      const antes = pedidosDelArte.n;
      await new Promise((seguir) => setTimeout(seguir, 400));
      const nuevos = pedidosDelArte.n - antes;
      if (nuevos > 2) pegar(`[${nombre}] sin arte, se piden imágenes sin parar (${nuevos} en 0,4 s)`);
      const huecos = await pagina.evaluate(() => ({
        imagenes: document.querySelectorAll('#pantalla img.dib-img').length,
        huecos: document.querySelectorAll('#pantalla .dib-hueco, #pantalla .dib-cara.sin-dibujo').length,
      }));
      if (huecos.imagenes > 0) pegar(`[${nombre}] sin arte, quedan ${huecos.imagenes} imágenes en la pantalla`);
      informe.huecos_sin_arte = (informe.huecos_sin_arte ?? 0) + huecos.huecos;
    }
    await new Promise((seguir) => setTimeout(seguir, 120));
  }

  async function ver(nombre) {
    await repasar(nombre);
    if (o.dibujos) await mirarLosDibujos(nombre);
    if (vistas.has(nombre)) return;
    vistas.add(nombre);
    informe.pantallas.push(nombre);
    if (!o.capturas) return;
    numero += 1;
    const archivo = path.join(o.capturas, `${String(numero).padStart(2, '0')}-${nombre}.png`);
    await pagina.screenshot({ path: archivo });
    informe.capturas.push(archivo);
  }

  // ---------------------------------------------------------------------------------------------
  // Responder una cuenta con los gestos de su forma
  // ---------------------------------------------------------------------------------------------

  async function darRespuesta(cuenta, respuesta) {
    const forma = hilo.formas[cuenta.responder.forma];
    const esMarcar = cuenta.responder.forma === 'marcar-dibujo';
    const casillas = esMarcar ? forma.partesDe(cuenta).tecleadas : cuenta.responder.casillas;
    let llenadas = 0;
    let casilla = 0;
    let enCasillas = !esMarcar;
    for (const gesto of forma.gestosPara(cuenta, respuesta)) {
      if (gesto.tipo === 'cifra') {
        if (conRaton) await pagina.locator('.t-forma .resp-teclado .resp-boton').filter({ hasText: new RegExp(`^${gesto.cifra}$`) }).click();
        else await pagina.keyboard.press(String(gesto.cifra));
      } else if (gesto.tipo === 'llenar') {
        // Con el ratón, la primera bandeja con doble clic, como hacen los niños de 8 años: tiene
        // que quedar llena (ronda 4: el segundo clic la vaciaba y la respuesta salía mal).
        if (conRaton && llenadas === 0) await pagina.locator(`.t-forma [data-bandeja="${llenadas}"]`).dblclick();
        else if (conRaton) await pagina.locator(`.t-forma [data-bandeja="${llenadas}"]`).click();
        else await pagina.keyboard.press(' ');
        llenadas += 1;
      } else if (gesto.tipo === 'siguiente') {
        if (!enCasillas) {
          enCasillas = true; // «Listo»: del dibujo a la casilla que se teclea
          if (conRaton) await pagina.locator('.t-forma .resp-principal').click();
          else await pagina.keyboard.press('Enter');
        } else {
          casilla += 1;
          if (conRaton) await pagina.locator(`.t-forma [data-casilla="${casillas[casilla].id}"]`).click();
          else await pagina.keyboard.press('Tab');
        }
      } else {
        throw new Error(`El guion no sabe hacer el gesto «${gesto.tipo}»`);
      }
    }
    if (conRaton) await pagina.locator('.t-forma .resp-principal').click();
    else await pagina.keyboard.press('Enter');
    await pasar(0.7);
  }

  let pantallaAnterior = null;
  let pantallaDeAhora = null;
  let cuentasDeB = 0;
  let tropiezo = null;
  let cuentaVista = null;

  async function manejarTarea(e) {
    const tr = e.vista.tarea;
    const cuenta = tr.cuenta;
    const clave = `${tr.numero}|${tr.etapa}|${cuenta.id}`;
    const nueva = clave !== cuentaVista;
    cuentaVista = clave;
    if (tr.etapa === 'cuenta' && nueva) {
      tropiezo = null;
      if (e.vista.fase === 'parte-b' && !cuenta.fija) { cuentasDeB += 1; tropiezo = TROPIEZOS[cuentasDeB] ?? null; }
    }
    const casillasDeLaCuenta = cuenta.responder.casillas.length;
    const nombre = `tarea-${tr.clase}-${cuenta.responder.forma === 'marcar-dibujo' ? 'dibujo' : cuenta.dibujo ? 'teclear-con-dibujo' : 'teclear'}${casillasDeLaCuenta > 1 ? '-dos-casillas' : ''}${(cuenta.escalon ?? 1) > 1 ? `-escalon-${cuenta.escalon}` : ''}${tr.etapa === 'cuenta' ? '' : `-${tr.etapa}`}`;
    await ver(nombre);

    // Una vez: cerrar el navegador con una cuenta delante. Al volver se dice de qué puesto es la
    // partida y, tras «Seguir», la tarea sigue donde estaba, con la misma cuenta.
    if (e.vista.fase === 'parte-b' && cuentasDeB === 20 && nueva && !hechas.corteEnTarea) {
      hechas.corteEnTarea = true;
      const antes = e.sesion.registro.cabecera.cortes;
      await pasar(5.2); // para que el último tic esté guardado
      const vuelta = await cerrarYVolverAAbrir();
      await ver('retomar');
      if (vuelta !== 'retomar') pegar(`Tras cerrar el navegador con una cuenta delante no se pregunta antes de seguir (sale «${vuelta}»)`);
      else {
        const dicho = await pagina.locator('#pantalla').textContent();
        if (!dicho.includes(`Puesto ${o.puesto}`)) pegar('La lámina de la vuelta no dice de qué puesto es la partida');
        // Un Intro de quien acaba de sentarse no entra en la partida de otro.
        await pagina.keyboard.press('Enter');
        await pasar(0.6);
        if ((await leer()).pantalla !== 'retomar') pegar('Un Intro en la lámina de la vuelta ha entrado en la partida');
        // La lámina de la vuelta la ve el niño: ni botón ni tecla llevan a la pantalla del maestro.
        let bajadas = 0;
        const contarBajada = () => { bajadas += 1; };
        pagina.on('download', contarBajada);
        const botonesDeLaVuelta = await pagina.locator('#pantalla button').evaluateAll((lista) => lista.map((b) => b.getAttribute('data-boton')));
        for (const tecla of ['d', 'D']) {
          await pagina.keyboard.press(tecla);
          await pasar(0.5);
          const donde = await pagina.getAttribute('#pantalla', 'data-pantalla');
          if (donde !== 'retomar') { pegar(`La tecla «${tecla}» en la lámina de la vuelta saca de ella (a «${donde}»): la pantalla del maestro no puede estar a una tecla`); break; }
        }
        await new Promise((seguir) => setTimeout(seguir, 300));
        pagina.off('download', contarBajada);
        if (bajadas > 0) pegar('Una tecla en la lámina de la vuelta ha descargado un archivo');
        if (botonesDeLaVuelta.join() !== 'seguir') pegar(`La lámina de la vuelta tiene más botones que «Seguir»: ${botonesDeLaVuelta.join(', ')}`);
        else if (bajadas === 0 && (await pagina.getAttribute('#pantalla', 'data-pantalla')) === 'retomar') informe.comprobado.push('la lámina de la vuelta solo tiene «Seguir»: ni un botón ni la tecla D llevan a la pantalla del maestro');
        await pulsar('[data-boton="seguir"]', 's');
      }
      const despues = await leer();
      if (despues.pantalla !== 'tarea' || !despues.sesion.tarea) pegar('Tras cerrar el navegador con una cuenta delante la tarea se ha perdido');
      else if (despues.sesion.tarea.cliente.base.id !== e.sesion.tarea.cliente.base.id) pegar('Tras cerrar el navegador con una cuenta delante ha cambiado la cuenta');
      else if (despues.sesion.registro.cabecera.cortes !== antes + 1) pegar('El registro no ha contado el corte con una cuenta delante');
      else informe.comprobado.push('cerrar el navegador con una cuenta delante y volver a abrirlo pregunta antes de seguir («Puesto N. Seguimos donde lo dejaste»), deja la misma cuenta delante y el registro cuenta el corte');
      cuentaVista = null;
      return;
    }

    // Mientras hay una cuenta delante: la franja está quieta, la campana no se ve y no hay
    // ladrillos ni chispas a la vista. Se mira dejando pasar el tiempo sin tocar nada.
    if (nueva && tr.etapa === 'cuenta' && (cuentasDeB === 1 || cuentasDeB === 9)) {
      const foto = () => pagina.evaluate(() => ({ franja: document.querySelector('.franja')?.innerHTML ?? '', campana: document.querySelectorAll('.campana, [data-dato="ladrillos"], [data-dato="chispas"]').length }));
      const antes = await foto();
      await pasar(9);
      const despues = await foto();
      if (antes.franja !== despues.franja) pegar('La franja de la obra se ha movido con una cuenta delante');
      else if (antes.campana + despues.campana > 0) pegar('Con una cuenta delante se ven la campana, los ladrillos o las chispas');
      else if (!hechas.franjaQuieta) { hechas.franjaQuieta = true; informe.comprobado.push('con una cuenta delante, nueve segundos sin tocar nada no mueven la franja, y no hay campana, ladrillos ni chispas a la vista'); }
      // Y una respuesta vacía no se puede confirmar: no cuenta como nada.
      const sucesos = (await leer()).sesion.registro.sucesos.filter((s) => s.tipo === 'cuenta').length;
      if (conRaton) await pagina.locator('.t-forma .resp-principal').click(); else await pagina.keyboard.press('Enter');
      await pasar(0.7);
      const tras = await leer();
      if (!tras.vista.tarea || tras.vista.tarea.etapa !== 'cuenta' || tras.sesion.registro.sucesos.filter((s) => s.tipo === 'cuenta').length !== sucesos) pegar('Confirmar una respuesta vacía ha contado como respuesta');
      else if (!hechas.vacia) { hechas.vacia = true; informe.comprobado.push('confirmar una respuesta vacía no hace nada: ni cuenta ni falla'); }
    }
    // Una letra suelta no pide ayuda: «a» y «e» no hacen nada (antes pedían «Ayuda» y el ejemplo).
    if (tr.etapa === 'cuenta' && nueva && cuentasDeB === 3 && !hechas.letras) {
      hechas.letras = true;
      await pagina.keyboard.press('a');
      await pagina.keyboard.press('e');
      await pasar(0.4);
      const tras = await leer();
      if (!tras.vista.tarea || tras.vista.tarea.etapa !== 'cuenta' || tras.vista.tarea.pidio_ayuda || (await hay('[data-boton="cerrar-ejemplo"]'))) pegar('Una letra suelta («a» o «e») ha pedido ayuda o ha abierto el ejemplo');
      else informe.comprobado.push('teclear «a» y «e» con una cuenta delante no pide ayuda ni abre el ejemplo');
    }
    if (tr.etapa === 'cuenta' && nueva && tropiezo === 'ayuda' && e.vista.puede.ayuda) { await pulsar('[data-boton="ayuda"]', 'F2'); return; }
    if (tr.etapa === 'cuenta' && nueva && tropiezo === 'ejemplo' && e.vista.puede.ensename) {
      // Con el ratón, con doble clic (ronda 4): el segundo clic cerraba el ejemplo en el acto y
      // la cuenta quedaba «con ayuda» sin que el niño lo hubiera visto.
      if (conRaton) { await pagina.locator('[data-boton="ensename"]').first().dblclick(); await pasar(0.7); } else await pulsar(null, 'F4');
      await ver('tarea-ejemplo');
      if (!(await hay('[data-boton="cerrar-ejemplo"]'))) pegar(conRaton ? 'Un doble clic en «Enséñame uno» no deja el ejemplo abierto' : '«Enséñame uno» no ha abierto el ejemplo');
      else if (conRaton && !hechas.dobleEjemplo) { hechas.dobleEjemplo = true; informe.comprobado.push('un doble clic en «Enséñame uno» deja el ejemplo abierto (el segundo clic no lo cierra)'); }
      if (await hay('[data-boton="cerrar-ejemplo"]')) {
        // El ejemplo es de OTRA cuenta: no enseña resuelta la que hay delante.
        const delEjemplo = await pagina.locator('.t-ejemplo .enunciado').first().textContent();
        const deLaCuenta = [...(cuenta.texto.situacion ?? []), cuenta.texto.pregunta].join(' ');
        if (delEjemplo.trim() === deLaCuenta.trim()) pegar(`«Enséñame uno» enseña resuelta la misma cuenta que hay delante: «${deLaCuenta}»`);
      }
      await pulsar('[data-boton="cerrar-ejemplo"]', 'Escape');
      tropiezo = null;
      return;
    }
    const falla = (tr.etapa === 'cuenta' && ['fallo', 'dos-fallos', 'precipitada'].includes(tropiezo) && nueva) || (tr.etapa === 'pequeno' && tropiezo === 'dos-fallos');
    if (falla) {
      const mala = respuestaEquivocada(hilo.formas, cuenta, azar);
      const deprisa = tropiezo === 'precipitada';
      await pasar(deprisa ? 0.1 : o.pensar);
      if (deprisa) {
        // Una respuesta errónea en menos de segundo y medio: no cuenta, y sale «Léelo con calma».
        const antes = (await leer()).sesion.registro.sucesos.length;
        await darRespuestaDeprisa(cuenta, mala);
        await ver('tarea-lee-con-calma');
        const despues = await leer();
        if (!(await hay('[data-calma]'))) pegar('Tras una respuesta precipitada no sale «Léelo con calma»');
        if (!despues.vista.tarea || despues.vista.tarea.etapa !== 'cuenta') pegar('Una respuesta precipitada ha contado como fallo');
        if (despues.sesion.registro.sucesos.length <= antes) pegar('La respuesta precipitada no ha quedado apuntada');
        tropiezo = 'precipitada-hecha';
        cuentaVista = null;
        // Tras «Léelo con calma» la casilla se vacía EN EL ACTO, y se ve que «Comprobar» espera:
        // el botón en gris y la frase junto a la casilla (no solo abajo a la izquierda).
        const loEscrito = () => pagina.locator('.t-forma .resp-casilla').evaluateAll((lista) => lista.filter((el) => !el.closest('.resp-antes, .resp-oculta')).map((el) => el.textContent).join('|'));
        const cuentasApuntadas = async () => (await leer()).sesion.registro.sucesos.filter((x) => x.tipo === 'cuenta').length;
        const esMarcar = cuenta.responder.forma === 'marcar-dibujo';
        if ((await loEscrito()).replace(/\|/g, '') !== '') pegar(`Tras «Léelo con calma» la casilla no se vacía en el acto: sigue diciendo «${await loEscrito()}»`);
        if (!(await hay('.t-forma .resp-en-calma'))) pegar('Tras «Léelo con calma» no se ve que «Comprobar» espera (el botón no está en gris)');
        if (!/Léelo con calma/.test(await pagina.locator('.t-forma .resp-nota').first().textContent())) pegar('«Léelo con calma» no se dice junto a la casilla');
        const antesDeLaBuena = await cuentasApuntadas();
        if (!esMarcar) {
          // Lo que el niño teclea durante ese segundo y medio NO se pierde, pero aún no se confirma.
          await pasar(0.3);
          await darRespuestaDeprisa(cuenta, cuenta.solucion);
          await pasar(0.3);
          const esperado = cuenta.responder.casillas.map((c) => String(cuenta.solucion[c.id])).join('|');
          if ((await loEscrito()) !== esperado) pegar(`Lo tecleado durante «Léelo con calma» se pierde: la casilla dice «${await loEscrito()}» y se tecleó «${esperado}»`);
          if ((await cuentasApuntadas()) !== antesDeLaBuena) pegar('Durante «Léelo con calma» se ha podido confirmar una respuesta');
          else informe.comprobado.push('tras «Léelo con calma» la casilla se vacía en el acto, lo tecleado después se queda escrito y «Comprobar» (en gris) no confirma durante segundo y medio');
          await pasar(1.4);
          if (await hay('.t-forma .resp-en-calma')) pegar('Tras «Léelo con calma» el botón de comprobar no vuelve solo');
          if (conRaton) await pagina.locator('.t-forma .resp-principal').click(); else await pagina.keyboard.press('Enter');
          await pasar(0.7);
        } else {
          await pasar(1.7);
          if (await hay('.t-forma .resp-en-calma')) pegar('Tras «Léelo con calma» el botón de «Listo» no vuelve solo');
          await pasar(4);
          await borrarLoEscrito(cuenta);
          await darRespuesta(cuenta, cuenta.solucion);
        }
        const ultima = (await leer()).sesion.registro.sucesos.filter((s) => s.tipo === 'cuenta').pop();
        if (!ultima || ultima.precipitada === true || ultima.a_la_primera !== true) pegar('Precipitada, y luego la buena sin borrar: no ha contado como bien a la primera');
        else informe.comprobado.push('precipitada, y luego la buena sin borrar: la respuesta cuenta bien, a la primera y con sus chispas');
        cuentaVista = null;
        return;
      }
      await darRespuesta(cuenta, mala);
      return;
    }
    await pasar(e.vista.fase === 'parte-a' ? Math.min(o.pensar, 8) : o.pensar);
    // «Ahora, la cuenta de antes», con dibujo: lo que el niño llenó sigue PUESTO de verdad. Se mira
    // que lo que se ve es lo que hay, y se vacía antes de dar la buena (el guion llena desde cero).
    if (tr.etapa === 'otra-vez' && cuenta.responder.forma === 'marcar-dibujo' && tr.anterior) {
      const marcada = hilo.formas['marcar-dibujo'].partesDe(cuenta).marcada;
      const puestas = marcada ? tr.anterior[marcada.id] : null;
      const llenas = await pagina.locator('.t-forma [data-bandeja].bj-llena, .t-forma [data-bandeja].bj-a-medias').count();
      const voz = await pagina.locator('.t-forma .resp-voz').textContent();
      const tecladoALaVista = await pagina.locator('.t-forma .resp-teclado').evaluateAll((lista) => lista.some((el) => !el.closest('.resp-oculta') && getComputedStyle(el).visibility !== 'hidden'));
      if (Number.isInteger(puestas) && puestas > 0 && llenas === 0) pegar(`Al volver a la cuenta de antes no se ve lo que el niño llenó (${puestas})`);
      else if (Number.isInteger(puestas) && puestas > 0 && /(^|\s)0 de \d+/.test(voz ?? '')) pegar(`Al volver a la cuenta de antes se ven ${llenas} llenas, pero por dentro la forma está vacía («${voz}»)`);
      else if (tecladoALaVista) pegar('Al volver a la cuenta de antes se ven la casilla y el teclado de números antes de «Listo» (y no escriben)');
      else if (!hechas.cuentaDeAntes) {
        hechas.cuentaDeAntes = true;
        // «Vaciar la última» quita UNA, no todas.
        if (conRaton) await pagina.locator('.t-forma .resp-boton:has-text("Vaciar")').first().click(); else await pagina.keyboard.press('Backspace');
        await pasar(0.3);
        const quedan = await pagina.locator('.t-forma [data-bandeja].bj-llena, .t-forma [data-bandeja].bj-a-medias').count();
        if (llenas > 1 && quedan !== llenas - 1) pegar(`Al volver a la cuenta de antes, «Vaciar la última» deja ${quedan} de ${llenas} (tenía que quitar una)`);
        else informe.comprobado.push(`al volver a la cuenta de antes, lo que el niño llenó (${llenas}) sigue puesto de verdad, «Vaciar la última» quita una y la casilla no se ve hasta «Listo»`);
      }
      await borrarLoEscrito(cuenta);
    }
    await darRespuesta(cuenta, cuenta.solucion);
  }

  // Sin dejar pasar el tiempo entre gestos: todo en menos de segundo y medio de reloj.
  async function darRespuestaDeprisa(cuenta, respuesta) {
    const forma = hilo.formas[cuenta.responder.forma];
    const esMarcar = cuenta.responder.forma === 'marcar-dibujo';
    let llenadas = 0;
    let enCasillas = !esMarcar;
    for (const gesto of forma.gestosPara(cuenta, respuesta)) {
      if (gesto.tipo === 'cifra') {
        if (conRaton) await pagina.locator('.t-forma .resp-teclado .resp-boton').filter({ hasText: new RegExp(`^${gesto.cifra}$`) }).click();
        else await pagina.keyboard.press(String(gesto.cifra));
      } else if (gesto.tipo === 'llenar') {
        if (conRaton) await pagina.locator(`.t-forma [data-bandeja="${llenadas}"]`).click(); else await pagina.keyboard.press(' ');
        llenadas += 1;
      } else if (gesto.tipo === 'siguiente') {
        if (!enCasillas) { enCasillas = true; if (conRaton) await pagina.locator('.t-forma .resp-principal').click(); else await pagina.keyboard.press('Enter'); } else if (conRaton) await pagina.locator('.t-forma [data-casilla]').nth(1).click(); else await pagina.keyboard.press('Tab');
      }
    }
    if (conRaton) await pagina.locator('.t-forma .resp-principal').click(); else await pagina.keyboard.press('Enter');
  }

  async function borrarLoEscrito(cuenta) {
    const veces = cuenta.responder.forma === 'marcar-dibujo' ? 24 : 10;
    for (let i = 0; i < veces; i += 1) {
      if (conRaton) {
        const borrar = pagina.locator('.t-forma .resp-teclado .resp-doble:visible, .t-forma .resp-boton:has-text("Vaciar"):visible').first();
        if (await borrar.count()) await borrar.click();
      } else await pagina.keyboard.press('Backspace');
    }
    await pasar(0.3);
  }

  // ---------------------------------------------------------------------------------------------
  // El mapa
  // ---------------------------------------------------------------------------------------------

  const hechas = { cuentaDeAntes: false, monedasFuera: 0, arrastreDondeSePulsa: false, cancelaAntes: false, quieto: false, tresIntros: false, cintaConIntro: false, inerciaDeCifras: false, vias: {}, lineaDeCompra: false, panelSinLadrillos: false, dialogoTimbre: false, corte: false, corteEnTarea: false, timbreFinal: false, sinTimbreFinal: false, salto: false, franjaQuieta: false, vacia: false, turnos: 0, letras: false, sinTimbre: false, intro: false, recarga: false };

  async function comprar(id) {
    await abrirPanel(id);
    await ver(`mapa-panel-comprar`);
    await pulsar('[data-boton="comprar"]', 'Enter');
  }

  // Por dónde y con qué se ha empezado la última tarea, según el registro: la fila 3 del piloto
  // depende de que la tecla de un lugar no se apunte como propuesta de «Lo siguiente».
  async function mirarLaVia(esperada) {
    const e = await leer();
    if (e.pantalla !== 'tarea') return; // la pulsación no ha empezado nada (inercia): no hay qué mirar
    const ultima = e.sesion.registro.sucesos.filter((s) => s.tipo === 'tarea' && s.momento === 'empieza').pop();
    const con = conRaton ? 'raton' : 'teclado';
    if (ultima.llego_por !== esperada || ultima.con !== con) pegar(`Una tarea empezada por «${esperada}» con ${con} se ha apuntado como «${ultima.llego_por}» con ${ultima.con ?? 'nada'}`);
    else if (!hechas.vias[esperada]) { hechas.vias[esperada] = true; informe.comprobado.push(`una tarea empezada por «${esperada}» con ${con === 'raton' ? 'el ratón' : 'el teclado'} queda apuntada así en el registro`); }
  }

  async function empezarTurno(v) {
    const turnos = v.puede.turnos;
    if (turnos.length === 0) return false;
    const lugar = turnos[hechas.turnos % turnos.length].lugar;
    hechas.turnos += 1;
    const manera = hechas.turnos % 3;
    // Con el ratón, la línea de la lista («lo-siguiente»); con el teclado, el número del lugar («tecla»).
    if (manera === 0 && (await pulsarLinea(`turno-${lugar}`))) { await mirarLaVia(conRaton ? 'lo-siguiente' : 'tecla'); return true; }
    if (manera === 1 && conRaton) { await pagina.locator(`[data-bocadillo="${lugar}"]`).click(); await pasar(0.7); await mirarLaVia('bocadillo'); return true; }
    // Por el panel de la caja: «Echar una mano».
    await abrirPanel(lugar);
    await ver('mapa-panel-de-un-lugar');
    if (conRaton) await pagina.locator('[data-boton="mano"]').click();
    else await pagina.keyboard.press((await pagina.evaluate(() => document.querySelector('[data-boton="mano"] kbd')?.textContent)) === 'M' ? 'm' : 'Enter');
    await pasar(0.7);
    await mirarLaVia('panel');
    return true;
  }

  async function tocarElTimbre() {
    if (conRaton) await pagina.locator('[data-boton="timbre"]').click();
    else await pagina.keyboard.press('t'); // «Tocar el timbre ya» tiene su tecla
    await pasar(0.7);
    await ver('mapa-pregunta-del-timbre');
    if (!(await hay('[data-boton="timbre-no"]'))) pegar('«Tocar el timbre ya» (con su tecla T o con un clic) no pregunta antes de tocar');
  }

  async function manejarMapa(e) {
    const v = e.vista;
    const p = v.paso;
    if (v.puede.elegir) {
      await ver(`mapa-elegir-${v.puede.elegir}`);
      if (v.puede.elegir === 'figuritas') await pulsar('[data-elegir="3"]', '3');
      else await pulsar('[data-elegir="4"]', 'e');
      return;
    }
    if (p) {
      await ver(`mapa-a-${p.id}`);
      const espera = p.espera;
      if (espera.accion === 'pulsar') { await pulsar(`[data-boton="${espera.boton}"]`, 'Enter'); return; }
      if (p.id === 'elegir-tienda') {
        const tienda = conRaton ? 'panaderia' : 'papeleria';
        // Con solo el teclado, el foco está en una tienda (no en la Conserjería, donde Intro abría
        // y cerraba su panel sin fin) y cada tienda enseña su número.
        const foco = await pagina.evaluate(() => document.activeElement?.getAttribute?.('data-caja') ?? null);
        const numeros = await pagina.locator('[data-caja] > kbd').evaluateAll((lista) => lista.map((k) => `${k.parentElement.getAttribute('data-caja')}=${k.textContent}`));
        if (!espera.una_de.includes(foco)) pegar(`En «¿Qué abrimos primero?» el foco está en «${foco}» y no en una tienda`);
        else if (numeros.length !== espera.una_de.length) pegar(`En «¿Qué abrimos primero?» las tiendas no enseñan su número (${numeros.join(', ')})`);
        else informe.comprobado.push(`en «¿Qué abrimos primero?» el foco está en una tienda («${foco}») y cada tienda enseña su número (${numeros.join(', ')})`);
        // Pulsar la cancela, que también tiene llave y se podría pagar: su panel dice qué toca.
        if (!hechas.cancelaAntes) {
          hechas.cancelaAntes = true;
          if (conRaton) await pagina.locator('[data-caja="cancela"]').click(); else { await irALaCaja('cancela'); await pagina.keyboard.press('Enter'); }
          await pasar(0.7);
          const porque = await pagina.locator('[data-porque]').textContent().catch(() => '');
          if (!/Primero, una tienda/.test(porque)) pegar(`En «¿Qué abrimos primero?», el panel de la cancela no dice que toca una tienda: dice «${porque}»`);
          else informe.comprobado.push('en «¿Qué abrimos primero?», el panel de la cancela dice «Primero, una tienda: la Panadería o la Papelería»');
          await pulsar('[data-boton="cerrar"]', 'Escape');
        }
        if (conRaton) await abrirPanel(tienda);
        else { await pagina.keyboard.press(numeros.find((n) => n.startsWith(`${tienda}=`))?.split('=')[1] ?? '2'); await pasar(0.7); }
        await ver('mapa-a-panel-de-la-tienda');
        await pulsar('[data-boton="comprar"]', 'Enter');
        return;
      }
      if (espera.accion === 'tarea') {
        if (p.en === 'bocadillo') await pulsar('[data-bocadillo]', 'Enter');
        else await pulsar('[data-boton="siguiente-1"]', '1');
        return;
      }
      if (espera.accion === 'comprar') {
        await pulsar('[data-boton="siguiente-1"]', '1');
        await ver('mapa-a-panel-de-la-cancela');
        await pulsar('[data-boton="comprar"]', 'Enter');
        return;
      }
      if (espera.accion === 'obra-terminada') {
        // El rato libre mientras termina la cancela: una ronda con Reme y, después, mirar.
        if (v.puede.ronda && v.franja && v.franja.restante_seg > 150 && (await pulsarLinea('ronda'))) return;
        await pasar(5);
        return;
      }
      await pasar(2);
      return;
    }

    await ver(`mapa-${v.fase}${v.variante === 'sin-cuentas' && v.fase === 'rato-final' ? '-sin-cuentas' : ''}`);
    const seg = v.barra.campana?.seg ?? 0;

    // Una vez, con el teclado: una cifra de más justo al volver de una tarea (la inercia de quien
    // cree que viene otra cuenta) no empieza un turno. En el mapa, 1, 2 y 3 empiezan turnos.
    if (!conRaton && !hechas.inerciaDeCifras && pantallaAnterior === 'tarea' && v.fase === 'parte-b' && v.puede.turnos.length > 0 && !v.panel) {
      hechas.inerciaDeCifras = true;
      const tecla = await teclaDeLinea(`turno-${v.puede.turnos[0].lugar}`) ?? '1';
      const antes = e.sesion.registro.sucesos.filter((s) => s.tipo === 'tarea').length;
      await pagina.keyboard.press(tecla);
      await pasar(0.2);
      const tras = await leer();
      if (tras.pantalla === 'tarea' || tras.sesion.registro.sucesos.filter((s) => s.tipo === 'tarea').length !== antes) pegar(`Una cifra de más («${tecla}») justo al volver de una tarea ha empezado otro turno`);
      else informe.comprobado.push(`una cifra de más («${tecla}») menos de un segundo después de acabar una tarea no empieza otro turno`);
      await pasar(1);
      return;
    }
    // Una vez: con la cuadrilla libre y ladrillos, «Lo siguiente» dice también que se puede comprar
    // (no propone solo echar una mano), y su línea no compra nada: lleva el foco a una caja.
    if (!hechas.lineaDeCompra && v.fase === 'parte-b' && v.puede.comprar.length > 0 && !v.panel && v.puede.recoger_caja === 0) {
      hechas.lineaDeCompra = true;
      if (!(await hay('[data-linea="compra"]'))) pegar('Con obras que se pueden pagar, «Lo siguiente» no dice que se puede comprar');
      else {
        const antes = e.sesion.registro.sucesos.length;
        await pulsarLinea('compra');
        const foco = await pagina.evaluate(() => document.activeElement?.getAttribute?.('data-caja') ?? null);
        const tras = await leer();
        if (!foco || !v.puede.comprar.some((x) => x.id === foco)) pegar(`La línea «Elige una obra nueva» no lleva el foco a una caja que se pueda pagar (va a «${foco}»)`);
        else if (tras.sesion.registro.sucesos.filter((s) => s.tipo === 'compra').length !== e.sesion.registro.sucesos.filter((s) => s.tipo === 'compra').length || tras.pantalla !== 'mapa') pegar('La línea «Elige una obra nueva» ha comprado algo por su cuenta');
        else informe.comprobado.push(`con ${v.puede.comprar.length} obras que se pueden pagar, «Lo siguiente» ofrece «Elige una obra nueva», que lleva el foco al mapa («${foco}») sin comprar nada (${tras.sesion.registro.sucesos.length - antes} sucesos nuevos)`);
      }
      return;
    }

    // Una vez, con el teclado: tres Intros seguidos con ladrillos y la cuadrilla libre no compran nada.
    // Se mira nada más llegar al mapa (el foco está donde lo deja el juego, no donde lo dejó el guion).
    if (!conRaton && !hechas.tresIntros && v.fase === 'parte-b' && v.puede.comprar.length > 1 && !v.panel && v.puede.recoger_caja === 0 && v.puede.inaugurar.length === 0 && pantallaAnterior && pantallaAnterior !== 'mapa') {
      hechas.tresIntros = true;
      await pasar(0.6); // la pantalla acaba de cambiar: un Intro en el acto sería de inercia
      const compras = (x) => x.sesion.registro.sucesos.filter((y) => y.tipo === 'compra').length;
      for (let i = 0; i < 3; i += 1) { await pagina.keyboard.press('Enter'); await pasar(0.6); }
      const tras = await leer();
      if (compras(tras) !== compras(e)) pegar('Tres Intros seguidos en el mapa de la parte B han comprado una obra sin leer');
      else informe.comprobado.push(`tres Intros seguidos en el mapa de la parte B, con ${v.puede.comprar.length} obras que se pueden pagar, no compran nada`);
      if (tras.vista.panel) await pagina.keyboard.press('Escape');
      await pasar(0.6);
      return;
    }
    // Una vez: 25 segundos sin tocar nada en el mapa, con un tendero que pide una mano, dejan
    // apuntado un trozo «quieto» de 20 segundos o más que dice que había algo que hacer.
    if (!hechas.quieto && v.fase === 'parte-b' && v.puede.turnos.length > 0 && !v.panel && v.puede.recoger_caja === 0 && v.puede.inaugurar.length === 0 && seg > 60) {
      hechas.quieto = true;
      const quietos = (x) => x.sesion.registro.sucesos.filter((y) => y.tipo === 'quieto');
      const antes = quietos(e).length;
      if (conRaton) await pagina.mouse.click(4, 4); else await pagina.keyboard.press('Shift'); // un toque que no hace nada: desde aquí se cuenta
      await pasar(26);
      const nuevos = quietos(await leer()).slice(antes);
      const bueno = nuevos.find((q) => q.pantalla === 'mapa' && q.con_algo_que_hacer === true && q.seg >= 20 && q.seg <= 27);
      if (!bueno) pegar(`Tras 26 segundos sin tocar nada en el mapa, con algo que hacer, no hay un suceso «quieto» que lo diga (hay: ${JSON.stringify(nuevos)})`);
      else informe.comprobado.push(`26 segundos sin tocar nada en el mapa dejan apuntado «quieto» ${bueno.seg} s, con algo que hacer`);
      return;
    }

    // Cerrar el navegador en mitad de la parte B y volver a abrir: se retoma con sus minutos.
    if (v.fase === 'parte-b' && seg > 420 && !hechas.corte) {
      hechas.corte = true;
      await pasar(5.2); // para que el último tic esté guardado
      const antes = (await leer()).sesion;
      const vuelta = await cerrarYVolverAAbrir();
      if (vuelta !== 'retomar') pegar(`Tras cerrar el navegador en mitad de la parte B no se pregunta antes de seguir (sale «${vuelta}»)`);
      else await pulsar('[data-boton="seguir"]', 's');
      await pasar(1.2);
      const despues = (await leer()).sesion;
      const dif = Math.abs(despues.partida.jornada.segundos - antes.partida.jornada.segundos);
      if (despues.fase !== 'parte-b') pegar(`Tras recargar la fase es «${despues.fase}» y era parte-b`);
      else if (dif > 3) pegar(`Tras recargar la campana va por el segundo ${despues.partida.jornada.segundos} y estaba en el ${antes.partida.jornada.segundos}`);
      else if (despues.registro.cabecera.cortes !== antes.registro.cabecera.cortes + 1) pegar('El registro no ha contado el corte');
      else if (despues.partida.ladrillos !== antes.partida.ladrillos) pegar('Tras recargar no hay los mismos ladrillos');
      else informe.comprobado.push(`recargar en el segundo ${Math.round(antes.partida.jornada.segundos)} de la parte B retoma la jornada (diferencia de ${dif.toFixed(1)} s) y el registro cuenta el corte`);
      await ver('mapa-tras-recargar');
      return;
    }

    // Una vez: recargar la página en el acto (F5). No es un corte: se sigue en el mapa sin más.
    if (v.fase === 'parte-b' && seg > 700 && !hechas.recarga) {
      hechas.recarga = true;
      await pasar(5.2);
      const antes = (await leer()).sesion;
      await pagina.reload();
      const vuelta = await esperarPantalla(yaCargada, { que: 'el juego tras recargar la página' });
      await pasar(1.2);
      const despues = (await leer()).sesion;
      if (vuelta !== 'mapa') pegar(`Tras recargar la página en el acto sale «${vuelta}» y no el mapa`);
      else if (despues.registro.cabecera.cortes !== antes.registro.cabecera.cortes) pegar('Recargar la página en el acto ha contado como un corte');
      else if (Math.abs(despues.partida.jornada.segundos - antes.partida.jornada.segundos) > 3) pegar('Tras recargar la página en el acto la campana no está donde estaba');
      else informe.comprobado.push('recargar la página en el acto sigue en el mapa, con la campana donde estaba y sin contar un corte');
      return;
    }

    if (v.puede.recoger_caja > 0 && (await pulsarLinea('caja'))) return;
    if (v.puede.cajas_de_tienda.length > 0) {
      const lugar = v.puede.cajas_de_tienda[0].lugar;
      if (conRaton) { await pagina.locator(`[data-bocadillo="${lugar}"]`).click(); await pasar(0.7); } else if (!(await pulsarLinea(`caja-${lugar}`))) { await abrirPanel(lugar); await pulsar(null, 'Enter'); }
      return;
    }

    // Una vez: abrir el panel de algo que no se puede pagar y leer por qué.
    if (!hechas.panelSinLadrillos && v.fase === 'parte-b') {
      const cole = v.cajas.find((c) => c.clase === 'cole');
      const cara = [...cole.arreglos, ...v.cajas.filter((c) => c.clase === 'lugar')].find((c) => c.estado === 'con-llave' && c.faltan > 0);
      if (cara) {
        hechas.panelSinLadrillos = true;
        await abrirPanel(cara.id);
        const porque = await pagina.locator('[data-porque]').textContent().catch(() => null);
        if (!porque || !porque.includes(String(cara.faltan))) pegar(`El panel de «${cara.id}» no dice «te faltan ${cara.faltan}»: dice «${porque}»`);
        else informe.comprobado.push(`el panel de «${cara.id}» dice por qué no se puede: «${porque}»`);
        await ver('mapa-panel-te-faltan');
        await pulsar('[data-boton="cerrar"]', 'Escape');
        return;
      }
    }

    if (v.puede.comprar.length > 0) {
      const obra = (v.puede.comprar.find((x) => x.id === 'huerto') ?? v.puede.comprar[v.puede.comprar.length - 1]).id;
      await comprar(obra);
      const tras = await leer();
      if (tras.vista.puede.gestion.some((g) => g.obra === obra)) {
        await abrirPanel(obra);
        await ver('mapa-panel-de-una-obra');
        await pulsar('[data-boton="gestion"]', 'c');
      }
      return;
    }
    if (v.puede.farol.length > 0) {
      const obra = v.puede.farol[0].obra;
      if (!(await pulsarLinea(`farol-${obra}`))) { await abrirPanel(obra); await pulsar('[data-boton="farol"]', 'f'); }
      return;
    }

    // En el rato sin consigna no hay botón del timbre hasta que sale el aviso (los dos últimos minutos).
    if (!hechas.sinTimbre && v.fase === 'parte-b' && seg > 200 && seg < 600) {
      hechas.sinTimbre = true;
      if (v.puede.timbre || (await hay('[data-boton="timbre"]'))) pegar(`En el segundo ${Math.round(seg)} de la parte B se ofrece «Tocar el timbre ya»`);
      else informe.comprobado.push(`en el segundo ${Math.round(seg)} de la parte B no hay botón del timbre: solo sale con el aviso de los dos últimos minutos`);
    }
    // Sin guion, Intro en el mapa no empieza ninguna tarea: el foco no está en una línea de «Lo siguiente» que la empiece.
    if (!hechas.intro && v.fase === 'parte-b' && v.puede.turnos.length > 0 && !v.panel && v.puede.recoger_caja === 0 && v.puede.inaugurar.length === 0) {
      hechas.intro = true;
      const foco = await pagina.evaluate(() => { document.querySelector('#pantalla [data-caja]')?.blur(); return document.querySelector('[data-principal]')?.getAttribute('data-linea') ?? null; });
      if (foco && (foco.startsWith('turno-') || foco === 'ronda')) pegar(`En la parte B, lo de Intro es una línea que empieza una tarea («${foco}»)`);
      else informe.comprobado.push('en el mapa de la parte B, ninguna línea que empiece una tarea es «lo de Intro»');
    }
    // Una vez: pedir el timbre y arrepentirse.
    if (!hechas.dialogoTimbre && v.fase === 'parte-b' && v.puede.timbre) {
      hechas.dialogoTimbre = true;
      await tocarElTimbre();
      await pulsar('[data-boton="timbre-no"]', 'Escape');
      const sigue = await leer();
      if (sigue.vista.fase !== 'parte-b' || !sigue.vista.barra.campana.abierta) pegar('«Seguir jugando» ha cerrado la jornada');
      return;
    }
    // En el rato final no hay «Tocar el timbre ya» (decisión 5): ni con el aviso de los dos
    // últimos minutos se ofrece, ni su tecla T pregunta nada. Nadie corta su rato antes de la campana.
    if (v.fase === 'rato-final' && v.barra.aviso_timbre && !hechas.sinTimbreFinal && !v.panel) {
      hechas.sinTimbreFinal = true;
      await pagina.keyboard.press('t');
      await pasar(0.7);
      if (v.puede.timbre || (await hay('[data-boton="timbre"]'))) pegar('En el rato final se ofrece «Tocar el timbre ya»');
      else if (await hay('[data-boton="timbre-no"]')) { pegar('En el rato final la tecla T pregunta por el timbre'); await pagina.keyboard.press('Escape'); }
      else informe.comprobado.push('en el rato final, con el aviso de los dos últimos minutos, no hay botón del timbre y la tecla T no hace nada');
      return;
    }

    const sinCuentas = v.variante === 'sin-cuentas' && v.fase === 'rato-final';
    if (!sinCuentas) {
      if (v.puede.ronda && v.franja && v.franja.restante_seg > 240 && hechas.turnos % 2 === 1) {
        hechas.turnos += 1;
        if (conRaton && hechas.turnos % 4 === 0) { await pagina.locator('[data-bocadillo="conserjeria"]').click(); await pasar(0.7); } else if (!(await pulsarLinea('ronda'))) { await abrirPanel('conserjeria'); await pulsar('[data-boton="ronda"]', 'r'); }
        return;
      }
      if (await empezarTurno(v)) return;
    }
    await pasar(5);
  }

  // ---------------------------------------------------------------------------------------------
  // Las pantallas enteras
  // ---------------------------------------------------------------------------------------------

  // Las tres puertas están en su página (puertas.html): el juego lleva a ella tras el timbre.
  async function manejarPuertas(e) {
    if (!/puertas\.html/.test(pagina.url())) pegar(`Las tres puertas no están en su página: la dirección es ${pagina.url()}`);
    await ver('puertas');
    const orden = e.vista.puertas.orden;
    const vistasEnPagina = await pagina.locator('[data-puerta]').evaluateAll((lista) => lista.map((el) => [el.getAttribute('data-puerta'), Math.round(el.getBoundingClientRect().width), Math.round(el.getBoundingClientRect().height)]));
    if (vistasEnPagina.map((x) => x[0]).join() !== orden.join()) pegar(`Las puertas no salen en el orden del puesto: ${vistasEnPagina.map((x) => x[0]).join()} y tocaba ${orden.join()}`);
    if (new Set(vistasEnPagina.map((x) => `${x[1]}x${x[2]}`)).size !== 1) pegar('Las tres puertas no miden lo mismo');
    // Ninguna puerta empieza con el foco: un Intro de inercia no elige la primera.
    const conFoco = await pagina.evaluate(() => document.activeElement?.getAttribute?.('data-puerta') ?? null);
    if (conFoco) pegar(`La puerta «${conFoco}» empieza con el foco: un Intro de más la elegiría`);
    await pagina.keyboard.press('Enter');
    await pasar(0.7);
    if ((await leer()).sesion.registro.sucesos.some((x) => x.tipo === 'puerta')) pegar('Un Intro en la pantalla de las puertas ha elegido una puerta');
    else informe.comprobado.push('en las tres puertas ninguna tiene el foco y un Intro no elige ninguna');
    for (let i = 0; i < orden.length; i += 1) {
      await pulsar(`[data-puerta="${orden[i]}"]`, String(i + 1));
      await ver(`puerta-${orden[i]}`);
      const dentro = await pagina.locator('[data-dentro]').getAttribute('data-dentro').catch(() => null);
      if (dentro !== orden[i]) pegar(`Al entrar en la puerta «${orden[i]}» no se ve lo de dentro`);
      else if ((await pagina.locator('[data-dentro] button').count()) === 0) pegar(`La puerta «${orden[i]}» está vacía: dentro no hay nada que hacer`);
      await pasar(15);
      // Con --saltar=puertas, el maestro usa «#saltar» desde dentro de la primera puerta.
      if (o.saltar === 'puertas' && !hechas.salto) { await probarElSalto(await leer()); return; }
      await pulsar('[data-boton="cambiar-de-puerta"]', 'Escape');
    }
    await pulsar(`[data-puerta="${orden[0]}"]`, '1');
    // Lo que quede de los cinco minutos, dentro de la primera puerta: el salto lo da el hilo, y
    // la página vuelve sola al juego.
    for (let i = 0; i < 80 && (await leer()).sesion.fase === 'puertas'; i += 1) await pasar(5);
    const vuelta = await esperarPantalla((p) => p === 'entrada-final', { que: 'la entrada al rato final al volver de las puertas' }).catch((fallo) => { pegar(fallo.message); return null; });
    if (vuelta && /puertas\.html/.test(pagina.url())) pegar('Acabado el rato de las puertas, la página no vuelve al juego');
    await pasar(0.7); // la página acaba de aparecer: un Intro en el acto sería de inercia
    // Volver de una pieza de medida no es un corte, ni Reme dice que la jornada se cortó.
    const tras = await leer();
    if (tras.sesion.registro.cabecera.cortes !== e.sesion.registro.cabecera.cortes) pegar('Ir a la página de las puertas y volver ha contado como un corte');
    else informe.comprobado.push('ir a la página de las puertas y volver al juego no cuenta como corte');
  }

  // Los tres enunciados del final están en su página (enunciados.html): se llega desde el timbre del rato final.
  async function manejarEnunciados(e) {
    if (!/enunciados\.html/.test(pagina.url())) pegar(`Los tres enunciados no están en su página: la dirección es ${pagina.url()}`);
    await ver('enunciados');
    await pasar(0.7); // la página acaba de aparecer: un Intro en el acto sería de inercia
    await pulsar('[data-boton="empezar"]', 'Enter');
    const tres = enunciadosDelFinal(o.puesto);
    for (let i = 0; i < tres.length; i += 1) {
      const pantalla = (await leer()).pantalla;
      if (pantalla !== 'enunciado') { pegar(`Se esperaba el enunciado ${i + 1} de ${tres.length} y la pantalla es «${pantalla}»`); return; }
      await ver(`enunciado-${i + 1}`);
      const visto = await pagina.locator('[data-enunciado]').first().getAttribute('data-enunciado');
      if (visto !== tres[i].id) pegar(`El enunciado ${i + 1} es «${visto}» y tocaba «${tres[i].id}»`);
      const tecla = await pagina.locator(`[data-operacion="${tres[i].operacion}"] kbd`).textContent();
      // Una pulsación precipitada (a las ocho décimas, de quien venía tecleando cifras) no elige nada.
      await pasar(0.8);
      const antesDeTiempo = (await leer()).sesion.registro.sucesos.filter((x) => x.tipo === 'enunciado' && x.fase === 'enunciados').length;
      if (conRaton) await pagina.locator(`[data-operacion="${tres[i].operacion}"]`).click({ force: true }); else await pagina.keyboard.press(tecla);
      await pasar(0.2);
      if ((await leer()).sesion.registro.sucesos.filter((x) => x.tipo === 'enunciado' && x.fase === 'enunciados').length !== antesDeTiempo) pegar(`El enunciado ${i + 1} acepta una pulsación al segundo de aparecer: el tiempo de lectura sale imposible`);
      else if (i === 0) informe.comprobado.push('en un enunciado, una pulsación al segundo de aparecer no elige nada (ni con el ratón ni con el teclado)');
      await pasar(tres[i].palabras * 0.5 - 1); // lee
      await pulsar(`[data-operacion="${tres[i].operacion}"]`, tecla);
      await pulsar('[data-boton="seguir"]', 'Enter');
    }
    const vuelta = await esperarPantalla((p) => p === 'terminar', { que: '«Terminar» al volver de los enunciados' }).catch((fallo) => { pegar(fallo.message); return null; });
    await pasar(0.7);
    if (vuelta) {
      const hechos = (await leer()).sesion.registro.sucesos.filter((x) => x.tipo === 'enunciado' && x.fase === 'enunciados').length;
      // Los milisegundos hasta la primera pulsación son la medida de la fila 5: el guion «lee»
      // medio segundo por palabra, y eso es lo que tiene que haber quedado apuntado.
      const apuntados = (await leer()).sesion.registro.sucesos.filter((x) => x.tipo === 'enunciado' && x.fase === 'enunciados');
      const raros = apuntados.filter((x) => !(x.ms_primera_pulsacion > 0) || Math.abs(x.ms_primera_pulsacion - x.palabras * 500) > 1500);
      if (raros.length > 0) pegar(`Los milisegundos de los enunciados no casan con lo que se tardó (medio segundo por palabra): ${raros.map((x) => `${x.palabras} palabras, ${x.ms_primera_pulsacion} ms`).join('; ')}`);
      else if (apuntados.length === tres.length) informe.comprobado.push(`los tres enunciados traen sus milisegundos hasta la primera pulsación (${apuntados.map((x) => `${x.palabras} palabras: ${x.ms_primera_pulsacion} ms`).join('; ')})`);
      if (hechos !== tres.length) pegar(`Tras los enunciados el registro trae ${hechos} y tenían que ser ${tres.length}`);
      else if (o.saltar) informe.comprobado.push(`«#saltar» desde ${o.saltar} lleva solo a los tres enunciados (enunciados.html), y al acabar vuelve a «Terminar»`);
      else informe.comprobado.push('tras el timbre del rato final el juego lleva solo a los tres enunciados (enunciados.html), y al acabar vuelve a «Terminar»');
    }
  }

  // El cajón de monedas (monedas.html), en los ordenadores con la marca del maestro. Las dos
  // cantidades «pulsando» van con el camino del guion; las dos «arrastrando», siempre con el
  // ratón (no hay otra manera). En cada una de arrastrar se suelta antes una moneda fuera.
  async function manejarMonedas(e) {
    if (!/monedas\.html/.test(pagina.url())) pegar(`El cajón de monedas no está en su página: la dirección es ${pagina.url()}`);
    const pantalla = e.pantalla;
    await ver(pantalla);
    await pasar(0.7);
    if (pantalla === 'monedas-entrada') { await pulsar('[data-boton="empezar"]', 'Enter'); return; }
    if (pantalla === 'monedas-fin') {
      const sucesos = (await leer()).sesion.registro.sucesos.filter((x) => x.tipo === 'monedas');
      const fueraApuntadas = sucesos.filter((x) => x.manera === 'arrastre').reduce((n, x) => n + x.fuera, 0);
      if (sucesos.length !== 4 || sucesos.some((x) => x.saltada)) pegar(`El cajón de monedas ha dejado ${sucesos.length} cantidades apuntadas y tenían que ser 4, todas juntadas`);
      else if (fueraApuntadas !== hechas.monedasFuera) pegar(`Se soltaron fuera ${hechas.monedasFuera} monedas y el registro cuenta ${fueraApuntadas}`);
      else if (sucesos.some((x) => !(x.ms > 0))) pegar('Alguna cantidad del cajón de monedas no trae sus milisegundos');
      else informe.comprobado.push(`el cajón de monedas apunta las cuatro cantidades (dos pulsando y dos arrastrando), con sus milisegundos y las ${fueraApuntadas} monedas soltadas fuera`);
      await pulsar('[data-boton="seguir"]', 'Enter');
      return;
    }
    if (await hay('[data-boton="seguir"]')) { await pulsar('[data-boton="seguir"]', 'Enter'); return; } // la cantidad ya está juntada
    const cantidad = Number(await pagina.locator('[data-cantidad]').getAttribute('data-cantidad'));
    const manera = await pagina.locator('[data-cantidad]').getAttribute('data-manera');
    const monedas = cajon.monedasJustas(cantidad);
    const centro = async (selector) => { const r = await pagina.locator(selector).first().boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
    const arrastrar = async (desde, hasta) => {
      await pagina.mouse.move(desde[0], desde[1]);
      await pagina.mouse.down();
      await pagina.mouse.move((desde[0] + hasta[0]) / 2, (desde[1] + hasta[1]) / 2, { steps: 4 });
      await pagina.mouse.move(hasta[0], hasta[1], { steps: 4 });
      await pagina.mouse.up();
      await pasar(0.3);
    };
    const enElPlatillo = () => pagina.locator('[data-platillo]').getAttribute('data-monedas');
    await pasar(3);
    if (manera === 'clic') {
      // Quien viene de arrastrar intenta arrastrar también aquí: no pasa nada, se le dice, y el
      // foco no se queda en la moneda (el Intro de «Listo» no la añade después).
      if (!hechas.arrastreDondeSePulsa) {
        hechas.arrastreDondeSePulsa = true;
        await arrastrar(await centro(`.cajon [data-moneda="${monedas[0]}"]`), [o.ancho * 0.25, o.alto * 0.85]);
        const foco = await pagina.evaluate(() => document.activeElement?.getAttribute?.('data-moneda') ?? null);
        const dicho = await pagina.locator('[data-dicho]').getAttribute('data-dicho');
        if ((await enElPlatillo()) !== '') pegar('Arrastrar una moneda donde toca pulsar la ha puesto en el platillo');
        else if (foco) pegar(`Tras intentar arrastrar una moneda donde toca pulsar, el foco se queda en ella («${foco}»): el Intro de «Listo» la añadiría`);
        else if (dicho !== 'med.mon.pulsala') pegar(`Tras intentar arrastrar una moneda donde toca pulsar no se dice que aquí se pulsa (se dice «${dicho}»)`);
        else informe.comprobado.push('en el cajón de monedas, intentar arrastrar donde toca pulsar no pone nada, no deja el foco en la moneda y Reme dice que aquí se pulsa');
      }
      for (const id of monedas) {
        if (conRaton) await pagina.locator(`.cajon [data-moneda="${id}"]`).click();
        else await pagina.keyboard.press(String(cajon.MONEDAS.findIndex((x) => x.id === id) + 1));
        await pasar(0.4);
      }
      // «Listo» con Intro, siempre: es solo «Listo» (no vuelve a pulsar la última moneda).
      await pagina.keyboard.press('Enter');
      await pasar(0.7);
      if ((await enElPlatillo()) !== monedas.join(',')) pegar(`Tras «Listo» con Intro el platillo tiene «${await enElPlatillo()}» y se pusieron «${monedas.join(',')}»`);
    } else {
      // Una moneda soltada fuera del platillo: no entra y se cuenta.
      await arrastrar(await centro(`.cajon [data-moneda="${monedas[0]}"]`), [o.ancho * 0.25, o.alto * 0.85]);
      hechas.monedasFuera += 1;
      if ((await enElPlatillo()) !== '') pegar('Una moneda soltada fuera del platillo ha entrado en él');
      for (const id of monedas) await arrastrar(await centro(`.cajon [data-moneda="${id}"]`), await centro('.zona-del-platillo'));
      if ((await enElPlatillo()) !== monedas.join(',')) pegar(`Arrastrando al platillo ${monedas.join(',')} han quedado «${await enElPlatillo()}»`);
      await pulsar('[data-boton="listo"]', 'Enter');
    }
    if (!(await hay('[data-boton="seguir"]'))) { pegar(`El cajón de monedas no da por buena la cantidad ${cantidad} (${manera}) con ${monedas.join(',')}`); throw new Error('El cajón de monedas no avanza'); }
    await pulsar('[data-boton="seguir"]', 'Enter');
  }

  async function manejarEntrada(e, nombre) {
    await ver(nombre);
    // Leer despacio la lámina no le quita tiempo a nadie: la campana arranca con «Seguir».
    await pasar(12);
    const leyendo = await leer();
    if ((leyendo.sesion.partida.jornada?.segundos ?? 0) > 0.5) pegar(`La campana corre mientras se lee «${nombre}»: va por el segundo ${Math.round(leyendo.sesion.partida.jornada.segundos)}`);
    else informe.comprobado.push(`doce segundos leyendo «${nombre}» no mueven la campana: arranca con «Seguir»`);
    if (await hay('[data-boton="recoger"]')) {
      const antes = e.vista.barra.ladrillos;
      await pulsar('[data-boton="recoger"]', 'Enter');
      const despues = (await leer()).vista.barra.ladrillos;
      if (despues <= antes) pegar('Recoger la caja de la noche no ha dado ladrillos');
      await ver(`${nombre}-caja-recogida`);
    }
    await pulsar('[data-boton="seguir"]', 'Enter');
  }

  async function manejarTimbre(nombre) {
    await ver(nombre);
    // Un Intro de inercia no hace nada: el botón tarda tres segundos en encenderse. (Si la lámina
    // salió sola, con la campana, mientras el guion dejaba pasar unos segundos, el botón puede
    // estar ya encendido: entonces no hay nada que mirar.)
    const apagado = (await pagina.locator('[data-boton="seguir"]').getAttribute('aria-disabled').catch(() => null)) === 'true';
    if (!conRaton && apagado) {
      await pagina.keyboard.press('Enter');
      if ((await leer()).pantalla !== nombre) pegar(`El timbre («${nombre}») ha hecho caso a un Intro antes de tres segundos`);
    }
    await pasar(3.6);
    if (nombre === 'timbre-b') {
      // Los cinco minutos de las puertas arrancan con este «Seguir», no con el timbre.
      await pasar(20);
      const quedan = (await leer()).vista.puertas?.quedan_seg;
      if (quedan !== 300) pegar(`El rato de las puertas corre mientras se lee el resumen del timbre: quedan ${quedan} s de 300`);
      else informe.comprobado.push('veinte segundos leyendo el resumen del timbre no gastan los cinco minutos de las puertas');
    }
    await pulsar('[data-boton="seguir"]', 'Enter');
  }

  async function manejarTerminar() {
    await ver('terminar');
    if (o['sin-descarga']) {
      // Sin visto bueno de la dirección: «Terminar» solo guarda. No puede bajar ningún archivo.
      let descargas = 0;
      const contar = () => { descargas += 1; };
      pagina.on('download', contar);
      if (conRaton) await pagina.locator('[data-boton="terminar"]').click(); else await pagina.keyboard.press('Enter');
      await pasar(1.5);
      await new Promise((seguir) => setTimeout(seguir, 800));
      pagina.off('download', contar);
      const tras = await leer();
      if (descargas > 0) pegar('Con la marca «no descarga», «Terminar» ha descargado el archivo');
      else if (tras.pantalla !== 'terminado' || tras.ui?.terminado !== true) pegar('Con la marca «no descarga», «Terminar» no ha guardado y pasado a «Guardado»');
      else informe.comprobado.push('con la marca «no descarga», «Terminar» guarda y enseña «Guardado» sin descargar ningún archivo');
      informe.resumen = reg.resumir(tras.sesion.registro);
      return;
    }
    const [descarga] = await Promise.all([
      pagina.waitForEvent('download', { timeout: 15000 }),
      conRaton ? pagina.locator('[data-boton="terminar"]').click() : pagina.keyboard.press('Enter'),
    ]);
    const nombre = descarga.suggestedFilename();
    const destino = path.join(o.capturas ?? fs.mkdtempSync(path.join(process.env.TMPDIR ?? '/tmp', 'matemopolis-')), nombre);
    await descarga.saveAs(destino);
    const leido = JSON.parse(fs.readFileSync(destino, 'utf8'));
    const pegasDelArchivo = reg.comprobarArchivo(leido);
    for (const p of pegasDelArchivo) pegar(`El archivo descargado no cuadra: ${p}`);
    if (!/^matemopolis-piloto-P\d\d-\d{4}-\d{2}-\d{2}-[a-z0-9]{6}\.json$/.test(nombre)) pegar(`El archivo se llama «${nombre}»`);
    if (!nombre.includes(String(leido.cabecera.sesion))) pegar('El nombre del archivo no lleva el identificador de su sesión');
    if (/alias|nombre|apellido/i.test(JSON.stringify(leido.sucesos))) pegar('El archivo descargado lleva algo que parece un nombre');
    informe.archivo = destino;
    informe.resumen = leido.resumen;
    if (leido.resumen.inauguraciones['parte-a'] < 1) pegar('En la parte A no se ha inaugurado ni la primera tienda');
    if (leido.resumen.parte_a.primer_acierto_seg === null) pegar('En la parte A no ha habido ningún acierto');
    // Las piezas de medida tienen que estar dentro del archivo: sin ellas el piloto no mide las preguntas 4 y 5.
    // (Si el maestro saltó desde la parte B, las puertas no llegan a salir: es lo que pidió.)
    if (!leido.resumen.puertas.primera && leido.resumen.salto?.desde !== 'parte-b') pegar('El archivo no trae la primera puerta elegida');
    if (o.saltar && leido.resumen.salto?.desde !== o.saltar) pegar(`El archivo no trae el salto desde «${o.saltar}» (trae ${JSON.stringify(leido.resumen.salto)})`);
    if (leido.resumen.enunciados.del_final.length !== 3) pegar(`El archivo trae ${leido.resumen.enunciados.del_final.length} enunciados del final y tenían que ser 3`);
    if (JSON.stringify(leido.resumen.enunciados.del_final.map((x) => x.palabras).sort()) !== '[20,25,30]') pegar('Los tres enunciados del final no son los de 20, 25 y 30 palabras');
    // Con los dibujos la cabecera lo dice (analizar-piloto.js aparta esas sesiones); sin ellos, ni lo nombra.
    if (o.dibujos && leido.cabecera.dibujos !== true) pegar('Jugando con los dibujos, la cabecera del archivo no lo dice («dibujos»)');
    if (!o.dibujos && 'dibujos' in leido.cabecera) pegar('Sin los dibujos, la cabecera del archivo lleva el campo «dibujos»');
    informe.comprobado.push(`«Terminar» descarga ${nombre} (${leido.sucesos.length} sucesos) y comprobarArchivo no le pone pegas`);
    await pasar(0.7);
  }

  // ---------------------------------------------------------------------------------------------
  // La puerta del maestro «#saltar» (decisión 6), con --saltar=fase
  // ---------------------------------------------------------------------------------------------

  // A mitad de la fase: en la parte B y en el rato final, pasados dos minutos y en el mapa; en las
  // puertas, dentro de su página y pasados veinte segundos.
  function tocaSaltar(e) {
    const s = e.sesion;
    if (!s || s.fase !== o.saltar) return false;
    if (o.saltar === 'puertas') return false; // las puertas lo hacen ellas (manejarPuertas), desde dentro de una
    return e.pantalla === 'mapa' && (s.partida.jornada?.segundos ?? 0) > 120;
  }

  async function probarElSalto(e) {
    hechas.salto = true;
    const desde = e.sesion.fase;
    const abrir = async () => {
      await conPaciencia(() => pagina.evaluate(() => { window.location.hash = '#saltar'; }));
      await esperarPantalla((p) => p === 'saltar', { que: 'la pantalla del maestro con «#saltar»' });
      await pasar(0.7);
    };
    await abrir();
    await ver(`saltar-desde-${desde}`);
    if ((await pagina.locator('[data-se-puede]').getAttribute('data-se-puede')) !== 'si') pegar(`«#saltar» desde «${desde}» dice que no hay nada que saltar`);
    if ((await pagina.locator('[data-fase]').getAttribute('data-fase')) !== desde) pegar('La pantalla de «#saltar» no dice en qué fase está el niño');
    // Ni otras letras ni media palabra saltan: hay que teclear SALTAR entera.
    for (const tecla of ['d', 's', 'a', 'x', 'l']) { await pagina.keyboard.press(tecla); await pasar(0.3); }
    const tras = await leer();
    if (tras.sesion.fase !== desde || tras.pantalla !== 'saltar') pegar('En la pantalla de «#saltar», unas letras sueltas han saltado o la han cerrado');
    // Intro (el foco está en «No, volver al juego») y Esc vuelven al juego sin saltar.
    const sinSaltar = async (tecla) => {
      await pagina.keyboard.press(tecla);
      await pasar(0.7);
      const vuelto = await leer();
      return vuelto.pantalla !== 'saltar' && !vuelto.sesion.registro.sucesos.some((x) => x.tipo === 'salto') && vuelto.sesion.fase === desde;
    };
    const conIntro = await sinSaltar('Enter');
    if (desde === 'puertas') await esperarPantalla((p) => p === 'puertas', { que: 'las puertas al volver de «#saltar»' }).catch(() => null);
    await abrir();
    const conEsc = await sinSaltar('Escape');
    if (!conIntro || !conEsc) pegar(`En la pantalla de «#saltar», ${conIntro ? 'Esc' : 'Intro'} no vuelve al juego sin saltar`);
    else informe.comprobado.push('en la pantalla de «#saltar», letras sueltas y media palabra no saltan, e Intro («No, volver al juego») y Esc vuelven al juego sin saltar');
    // Otra vez, y ahora tecleando la palabra.
    if (desde === 'puertas') await esperarPantalla((p) => p === 'puertas', { que: 'las puertas al volver de «#saltar»' }).catch(() => null);
    await abrir();
    const palabra = await pagina.locator('[data-palabra]').getAttribute('data-palabra');
    for (const letra of palabra) await pagina.keyboard.press(letra.toLowerCase());
    await pasar(0.7);
    const llega = await esperarPantalla((p) => p === 'enunciados', { que: 'los tres enunciados tras teclear la palabra de «#saltar»' }).catch((fallo) => { pegar(fallo.message); return null; });
    if (!llega) return;
    const despues = await leer();
    const saltos = despues.sesion.registro.sucesos.filter((x) => x.tipo === 'salto');
    if (saltos.length !== 1 || saltos[0].desde !== desde) pegar(`El registro no trae un salto desde «${desde}»: ${JSON.stringify(saltos)}`);
    else if (!/enunciados\.html/.test(pagina.url())) pegar(`Tras «#saltar» no se está en enunciados.html: ${pagina.url()}`);
    else informe.comprobado.push(`«#saltar» desde «${desde}», tecleando ${palabra}, lleva directo a los tres enunciados${o.monedas ? ' (sin pasar por el cajón de monedas)' : ''} y deja el salto apuntado (minuto ${String(reg.resumir(despues.sesion.registro).salto?.min).replace('.', ',')} de la fase)`);
  }

  // ---------------------------------------------------------------------------------------------
  // La sesión
  // ---------------------------------------------------------------------------------------------

  try {
    let foto = null;
    let parado = 0;
    for (let paso = 0; paso < 4000; paso += 1) {
      const e = await leer();
      pantallaAnterior = pantallaDeAhora;
      pantallaDeAhora = e.pantalla;
      if (o.hasta && e.pantalla === o.hasta) break;
      if (o.saltar && !hechas.salto && tocaSaltar(e)) { await probarElSalto(e); continue; }
      // Si nada cambia vuelta tras vuelta, el guion está atascado: mejor decirlo que dar vueltas.
      const ahora = JSON.stringify([e.pantalla, e.sesion?.registro.sucesos.length ?? 0, Math.round(e.sesion?.partida.jornada?.segundos ?? 0), e.sesion?.reloj_fase?.seg ?? 0]);
      parado = ahora === foto ? parado + 1 : 0;
      foto = ahora;
      if (parado > 40) throw new Error(`El guion no avanza en la pantalla «${e.pantalla}»`);
      if (e.pantalla === 'puesto') {
        await ver('puesto');
        // Intro, Intro en la primera pantalla, sin elegir número: no puede entrar nadie como «Puesto 1».
        await pagina.keyboard.press('Enter');
        await pasar(0.6);
        await pagina.keyboard.press('Enter');
        await pasar(0.6);
        if ((await pagina.getAttribute('#pantalla', 'data-pantalla')) !== 'puesto') { pegar('Dos Intros en la primera pantalla, sin elegir número, han entrado en el juego'); continue; }
        informe.comprobado.push('dos Intros en la primera pantalla, sin elegir número, no entran en el juego');
        await pulsar(`[data-boton="puesto-${o.puesto}"]`, o.puesto === 10 ? '0' : String(o.puesto));
        await ver('puesto-elegido');
        await pulsar('[data-boton="entrar"]', 'Enter');
      } else if (e.pantalla === 'portada') {
        await ver('portada');
        await pulsar('[data-boton="empezar"]', 'Enter');
      } else if (e.pantalla === 'mapa') await manejarMapa(e);
      else if (e.pantalla === 'tarea') await manejarTarea(e);
      else if (e.pantalla === 'inauguracion') {
        await ver(`inauguracion-${e.vista.puede.inaugurar[0] === 'cancela' ? 'cancela' : 'cinta'}`);
        // Un Intro de más (el de confirmar la última cuenta) no corta la cinta: solo Espacio o el clic.
        if (!hechas.cintaConIntro) {
          hechas.cintaConIntro = true;
          const conFoco = await pagina.evaluate(() => document.activeElement?.getAttribute?.('data-boton') ?? null);
          await pagina.keyboard.press('Enter');
          await pasar(0.8);
          await pagina.keyboard.press('Enter');
          await pasar(0.6);
          if (conFoco === 'cortar') pegar('El botón «Corta la cinta» empieza con el foco: un Intro de más la cortaría');
          else if ((await leer()).pantalla !== 'inauguracion') pegar('Un Intro ha cortado la cinta sin que el niño la vea');
          else informe.comprobado.push('en la lámina de la cinta, dos Intros no la cortan: solo la barra espaciadora o el clic');
        }
        await pulsar('[data-boton="cortar"]', ' ');
      } else if (e.pantalla === 'inaugurada') {
        await ver('inaugurada');
        await pulsar('[data-boton="seguir"]', 'Enter');
      } else if (e.pantalla === 'timbre-corto' || e.pantalla === 'timbre-b' || e.pantalla === 'timbre-final') await manejarTimbre(e.pantalla);
      else if (e.pantalla === 'entrada-b' || e.pantalla === 'entrada-final') await manejarEntrada(e, e.pantalla);
      else if (e.pantalla === 'cargando') { await esperarPantalla(yaCargada, { que: 'la página siguiente' }); await pasar(0.7); } // de camino a una pieza de medida, o de vuelta
      else if (e.pantalla === 'puertas') await manejarPuertas(e);
      else if (e.pantalla === 'enunciados') await manejarEnunciados(e);
      else if (e.pantalla.startsWith('monedas')) await manejarMonedas(e);
      else if (e.pantalla === 'terminar') await manejarTerminar();
      else if (e.pantalla === 'terminado') {
        // Tras «Terminar» el niño ve solo «Guardado»: sin números, sin botones y sin ninguna tecla
        // que lleve a la pantalla del maestro (los niños esperan delante de esta pantalla).
        await ver('terminado');
        if (await hay('#pantalla [data-valor]')) pegar('Tras «Terminar» se ven los números de la sesión');
        if (await hay('#pantalla button')) pegar('Tras «Terminar» la pantalla del niño tiene algún botón');
        let descargas = 0;
        pagina.on('download', () => { descargas += 1; });
        // Se mira la pantalla DESPUÉS DE CADA TECLA (si D abriera los datos y el Esc de después los
        // cerrara, mirando solo al final no se vería), y que ninguna descargue nada.
        let fuera = null;
        for (const tecla of ['Enter', 'Enter', 'Enter', 'Enter', 'Enter', 'd', 'D', ' ', 's', 'm', 'Escape']) {
          await pagina.keyboard.press(tecla);
          await pasar(0.4);
          const donde = await pagina.getAttribute('#pantalla', 'data-pantalla');
          if (donde !== 'terminado') { fuera = `«${tecla === ' ' ? 'Espacio' : tecla}» lleva a «${donde}»`; break; }
        }
        await new Promise((seguir) => setTimeout(seguir, 400));
        if (fuera) pegar(`Una tecla tras «Terminar» saca de la pantalla «Guardado»: ${fuera}`);
        else if (descargas > 0) pegar(`Una tecla tras «Terminar» ha descargado ${descargas} archivo(s)`);
        else informe.comprobado.push('tras «Terminar» se ve «Guardado», sin números ni botones; mirando después de cada tecla, ni Intro, ni D, ni Espacio, ni S, ni Esc llevan a la pantalla del maestro ni descargan nada');
        // La puerta del maestro: «#datos» al final de la dirección.
        const abrirDatos = async () => {
          await pagina.evaluate(() => { window.location.hash = '#datos'; });
          await esperarPantalla((p) => p === 'datos', { que: 'la pantalla de datos con «#datos»' });
          await pasar(0.7);
        };
        await abrirDatos();
        await ver('datos');
        if (!(await hay('[data-boton="borrar"]')) || !(await hay('[data-boton="descargar"]'))) pegar('La pantalla de datos no ofrece descargar y borrar del todo');
        if ((await pagina.locator('#pantalla [data-valor]').count()) < 20) pegar('La pantalla de datos no trae los números de la sesión para copiarlos a mano');
        const teclearPalabra = async (pregunta) => {
          const palabra = await pagina.locator(`[data-pregunta="${pregunta}"]`).getAttribute('data-palabra');
          for (const letra of palabra) await pagina.keyboard.press(letra.toLowerCase());
          await pasar(0.7);
          return palabra;
        };
        descargas = 0;
        if (o['sin-descarga']) {
          // Sin visto bueno de la dirección: la tecla D no descarga, pregunta (y otras D no
          // completan la palabra); el botón también pregunta antes.
          for (let i = 0; i < 3; i += 1) { await pagina.keyboard.press('d'); await pasar(0.5); await new Promise((seguir) => setTimeout(seguir, 250)); }
          if (descargas !== 0) pegar(`Con la marca «no descarga», la tecla D de la pantalla de datos ha descargado ${descargas} archivo(s)`);
          else if (!(await hay('[data-pregunta="descargar"]'))) pegar('Con la marca «no descarga», la tecla D de la pantalla de datos no pregunta antes');
          await pagina.keyboard.press('Escape');
          await pasar(0.5);
          if (conRaton) await pagina.locator('[data-boton="descargar"]').click(); else { await tabularHasta('descargar'); await pagina.keyboard.press('Enter'); }
          await pasar(0.7);
          await new Promise((seguir) => setTimeout(seguir, 250));
          if (descargas !== 0 || !(await hay('[data-pregunta="descargar"]'))) pegar('Con la marca «no descarga», el botón «Descargar el archivo» descarga sin preguntar');
          else informe.comprobado.push('con la marca «no descarga», en la pantalla de datos la tecla D no descarga y el botón pregunta antes (hay que teclear una palabra)');
          await pagina.keyboard.press('Escape');
          await pasar(0.5);
        } else {
          // La tecla D descarga UNA vez por visita: tres D seguidas no dejan tres archivos.
          for (let i = 0; i < 3; i += 1) { await pagina.keyboard.press('d'); await pasar(0.5); await new Promise((seguir) => setTimeout(seguir, 250)); }
          if (descargas !== 1) pegar(`Tres «D» seguidas en la pantalla de datos han descargado ${descargas} archivos (tenía que ser uno)`);
          else informe.comprobado.push('en la pantalla de datos, tres «D» seguidas descargan el archivo una sola vez');
        }
        // Las marcas del maestro: un clic no cambia nada; hay que teclear la palabra que se enseña.
        const marcaDe = (cual) => pagina.locator(`[data-marca="${cual}"]`).first().getAttribute('data-puesta');
        for (const cual of ['monedas', 'descarga']) {
          const antesDeMarcar = await marcaDe(cual);
          if (conRaton) await pagina.locator(`[data-boton="marca-${cual}"]`).click(); else { await tabularHasta(`marca-${cual}`); await pagina.keyboard.press('Enter'); }
          await pasar(0.7);
          if ((await marcaDe(cual)) !== antesDeMarcar) { pegar(`En la pantalla de datos, un clic cambia la marca «${cual}» sin pedir confirmación`); continue; }
          for (const tecla of ['x', 'c', 'a']) await pagina.keyboard.press(tecla); // teclas al azar: no la cambian
          await pasar(0.4);
          if ((await marcaDe(cual)) !== antesDeMarcar) { pegar(`Unas teclas al azar han cambiado la marca «${cual}»`); continue; }
          await pagina.keyboard.press('Escape');
          await pasar(0.5);
          if (cual !== 'monedas' || antesDeMarcar === 'si') { informe.comprobado.push(`en la pantalla de datos, un clic y unas teclas al azar no cambian la marca «${cual}»`); continue; }
          // La del cajón de monedas sí se cambia aquí, tecleando la palabra.
          if (conRaton) await pagina.locator('[data-boton="marca-monedas"]').click(); else { await tabularHasta('marca-monedas'); await pagina.keyboard.press('Enter'); }
          await pasar(0.7);
          const palabra = await teclearPalabra('marca-monedas');
          if ((await marcaDe('monedas')) !== 'si') pegar('En la pantalla de datos no se puede decir que este ordenador hace el cajón de monedas');
          else informe.comprobado.push(`en la pantalla de datos el maestro deja dicho que este ordenador hace el cajón de monedas tecleando «${palabra}» (un clic solo no lo cambia)`);
        }
        await pulsar('[data-boton="volver"]', 'Escape');
        // Volver a abrir un prototipo ya terminado enseña «Guardado»: el registro sigue ahí.
        await pagina.reload();
        const vuelta = await esperarPantalla(yaCargada, { que: 'el juego ya terminado al volver a abrirlo' });
        if (vuelta !== 'terminado') pegar(`Al volver a abrir el prototipo ya terminado sale «${vuelta}»`);
        else informe.comprobado.push('al volver a abrir un prototipo ya terminado se ve «Guardado»: el registro sigue ahí, detrás de «#datos»');
        informe.fallos_apuntados = ((await leer()).sesion?.registro.sucesos ?? []).filter((x) => x.tipo === 'fallo').map((x) => x.mensaje);
        // El borrado de verdad pide teclear una palabra: tres pulsaciones al azar no borran nada.
        await abrirDatos();
        const clavesDeSesion = () => pagina.evaluate(() => Object.keys(window.localStorage).filter((clave) => clave.startsWith('matemopolis-p0-') && !['matemopolis-p0-monedas', 'matemopolis-p0-sin-descarga'].includes(clave)));
        if (conRaton) await pagina.locator('[data-boton="borrar"]').click(); else { await tabularHasta('borrar'); await pagina.keyboard.press('Enter'); }
        await pasar(0.7);
        await ver('datos-pregunta-de-borrar');
        if (await hay('[data-boton="borrar-si"]')) pegar('«Borrar del todo» sigue teniendo un botón de «Sí»: se borra con dos clics');
        for (const tecla of ['s', 'i', 'b', 'o', 'r', 'x']) await pagina.keyboard.press(tecla); // teclas al azar, y un «BOR» que se queda a medias
        await pasar(0.5);
        if ((await clavesDeSesion()).length === 0) pegar('Unas teclas al azar han borrado la sesión');
        await pagina.keyboard.press('Escape'); // «No, dejarla»
        await pasar(0.5);
        if ((await pagina.getAttribute('#pantalla', 'data-pantalla')) !== 'datos' || (await clavesDeSesion()).length === 0) pegar('Arrepentirse del borrado (Esc) no deja las cosas como estaban');
        if (conRaton) await pagina.locator('[data-boton="borrar"]').click(); else { await tabularHasta('borrar'); await pagina.keyboard.press('Enter'); }
        await pasar(0.7);
        const palabra = await pagina.locator('[data-pregunta="borrar"]').getAttribute('data-palabra');
        for (const letra of palabra) await pagina.keyboard.press(letra.toLowerCase());
        await pasar(0.7);
        const quedan = await clavesDeSesion();
        const marcas = await pagina.evaluate(() => window.localStorage.getItem('matemopolis-p0-monedas'));
        if (quedan.length > 0) pegar(`Tras «Borrar del todo» quedan en el navegador: ${quedan.join(', ')}`);
        else if ((await pagina.getAttribute('#pantalla', 'data-pantalla')) !== 'puesto') pegar('Tras «Borrar del todo» no se vuelve a la entrada');
        else if (marcas !== 'si' || (await pagina.locator('.version').getAttribute('data-monedas')) !== 'si') pegar('«Borrar del todo» se ha llevado la marca del cajón de monedas, o la entrada no la enseña');
        else { await ver('puesto-tras-borrar'); informe.comprobado.push(`«Borrar del todo» pide teclear «${palabra}», no deja nada de ninguna sesión y conserva la marca del cajón de monedas, que la entrada enseña en su pie`); }
        informe.terminado = true;
        break;
      } else if (e.pantalla === 'retomar') {
        await pulsar('[data-boton="seguir"]', 's');
      } else throw new Error(`El guion no conoce la pantalla «${e.pantalla}»`);
    }
  } catch (fallo) {
    pegar(`El guion se ha parado: ${fallo.message.split('\n')[0]}`);
    if (o.capturas) await pagina.screenshot({ path: path.join(o.capturas, '99-donde-se-ha-parado.png') }).catch(() => {});
  }
  // La fila 6 del piloto: quien juega el rato final sin cuentas y pulsa cada cosa en cuanto sale
  // (el guion tarda menos de siete segundos) no puede salir «quieto teniendo algo que hacer».
  if (informe.resumen?.rato_final?.variante === 'sin-cuentas' && informe.resumen.rato_final.min > 0) {
    const f = informe.resumen.rato_final;
    if (!(f.seg_quieto_con_algo_que_hacer < 30)) pegar(`Sin cuentas, pulsando cada cosa en cuanto sale, el registro da ${f.seg_quieto_con_algo_que_hacer} s «quieto teniendo algo que hacer» (tenían que ser menos de 30)`);
    else informe.comprobado.push(`rato final sin cuentas, pulsando cada cosa en cuanto sale: ${f.seg_quieto_con_algo_que_hacer} s «quieto teniendo algo que hacer», ${f.seg_quieto_sin_nada_que_hacer} s esperando sin nada que pulsar y ${f.seg_quieto_recien_ofrecido} s de reaccionar`);
  }
  const final = await leer().catch(() => null);
  informe.acabo_en = informe.terminado ? 'terminado' : final?.pantalla ?? null;
  if (!informe.terminado) informe.fallos_apuntados = final?.sesion ? final.sesion.registro.sucesos.filter((s) => s.tipo === 'fallo').map((s) => s.mensaje) : [];
  await navegador.close();
  return informe;
}

async function principal() {
  const o = opciones();
  const informe = await jugar(o);
  const lineas = [
    `Camino: ${informe.camino} · ventana ${informe.ventana} · puesto ${informe.puesto} · acabó en «${informe.acabo_en}»`,
    `Pantallas vistas (${informe.pantallas.length}): ${informe.pantallas.join(', ')}`,
    ...informe.comprobado.map((c) => `Comprobado: ${c}`),
    `Consola del navegador: ${informe.consola.length === 0 ? 'ningún fallo' : `${informe.consola.length} avisos`}`,
    ...informe.consola.slice(0, 20).map((c) => `  ${c}`),
    `Fallos apuntados en el registro: ${informe.fallos_apuntados.length}`,
    ...informe.fallos_apuntados.slice(0, 10).map((c) => `  ${c}`),
    `Pegas: ${informe.pegas.length}`,
    ...informe.pegas.map((p) => `  ${p}`),
  ];
  // Contra los 64 píxeles fijos del criterio de la tarea 11. A 1366 × 768 no puede haber ninguno
  // (es pega); a 1024 × 600, donde 4 rem son 48 píxeles, se cuenta y se dice: está por decidir.
  const menores = [...informe.menores_de_64.entries()].sort((a, b) => a[1] - b[1]);
  if (menores.length === 0) lineas.push('Lo que se pulsa: nada mide menos de 64 píxeles de lado.');
  else lineas.push(`Lo que se pulsa y mide menos de 64 píxeles (criterio de la tarea 11): ${menores.length} clases de pieza; la más pequeña, ${menores[0][1]} px (${menores[0][0]}). ${informe.ventana === '1366x768' ? '' : 'A esta ventana está por decidir (ver CLAUDE.md del juego).'}`);
  if (informe.resumen) lineas.push(`Resumen del archivo: ${informe.resumen.respuestas.respuestas} respuestas (${informe.resumen.respuestas.a_la_primera} a la primera), ${informe.resumen.sucesos} sucesos, inauguraciones ${JSON.stringify(informe.resumen.inauguraciones)}`);
  if (informe.capturas.length) lineas.push(`Capturas: ${informe.capturas.length} en ${path.dirname(informe.capturas[0])}`);
  console.log(lineas.join('\n'));
  const mal = informe.pegas.length > 0 || informe.consola.length > 0 || informe.fallos_apuntados.length > 0 || (!o.hasta && informe.acabo_en !== 'terminado')
    || (o.ancho >= 1366 && o.alto >= 768 && informe.menores_de_64.size > 0);
  if (mal && !o.tolerante) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  principal().catch((fallo) => { console.error(fallo); process.exitCode = 1; });
}
