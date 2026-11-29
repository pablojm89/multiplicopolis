#!/usr/bin/env node
// Matemópolis · prototipo de cajas · el guion que juega una sesión entera en un navegador de
// verdad (Chromium, con Playwright), solo con el ratón o solo con el teclado.
//
// Sirve para comprobar la tarea 11 del plan cada vez que se toque una pantalla: recorre la
// portada, la parte A, la parte B, las puertas, el rato final y «Terminar», y por el camino
// mira que nada se corte, que nada de lo que se pulsa sea pequeño y que la consola no enseñe
// fallos. Guarda capturas donde se le diga.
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
//   --hasta=pantalla         para al llegar a esa pantalla (por ejemplo, entrada-b)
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

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const CLAVE = 'matemopolis-p0-sesion';
const leerDatos = (nombre) => JSON.parse(fs.readFileSync(path.join(AQUI, '..', '..', 'datos', nombre), 'utf8'));

function opciones() {
  const o = { camino: 'raton', ancho: 1366, alto: 768, puesto: 7, capturas: null, direccion: 'http://localhost:4321/apps/matemopolis/prototipo/', pensar: 14, hasta: null, tolerante: false };
  for (const trozo of process.argv.slice(2)) {
    const m = /^--([a-z-]+)(?:=(.*))?$/.exec(trozo);
    if (!m) throw new Error(`No entiendo «${trozo}»`);
    const [, nombre, valor] = m;
    if (!(nombre in o)) throw new Error(`No conozco la opción --${nombre}`);
    o[nombre] = typeof o[nombre] === 'number' ? Number(valor) : typeof o[nombre] === 'boolean' ? true : valor;
  }
  if (!['raton', 'teclado'].includes(o.camino)) throw new Error('--camino es raton o teclado');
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
  const informe = { camino: o.camino, ventana: `${o.ancho}x${o.alto}`, puesto: o.puesto, pantallas: [], capturas: [], pegas: [], consola: [], comprobado: [], archivo: null, resumen: null };
  if (o.capturas) fs.mkdirSync(o.capturas, { recursive: true });

  const navegador = await chromium.launch();
  const contexto = await navegador.newContext({ viewport: { width: o.ancho, height: o.alto }, acceptDownloads: true });
  const pagina = await contexto.newPage();
  pagina.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') informe.consola.push(`${m.type()}: ${m.text()}`); });
  pagina.on('pageerror', (e) => informe.consola.push(`fallo: ${e.message}`));
  const inicio = new Date('2026-11-30T09:00:00');
  await pagina.clock.install({ time: inicio });
  await pagina.goto(o.direccion);
  await pagina.waitForSelector('[data-pantalla="puesto"]');
  await pagina.clock.pauseAt(new Date(inicio.getTime() + 5000));

  // ---------------------------------------------------------------------------------------------
  // Piezas pequeñas
  // ---------------------------------------------------------------------------------------------

  const pasar = (segundos) => pagina.clock.runFor(Math.round(segundos * 1000));
  const hay = (selector) => pagina.locator(selector).count().then((n) => n > 0);
  const pegar = (texto) => { if (!informe.pegas.includes(texto)) informe.pegas.push(texto); };

  async function leer() {
    const texto = await pagina.evaluate((clave) => window.localStorage.getItem(clave), CLAVE);
    const guardada = texto ? JSON.parse(texto) : null;
    const pantalla = await pagina.getAttribute('#pantalla', 'data-pantalla');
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
        flecha = Math.abs(dy) > 20 && (intento % 2 === 0 || Math.abs(dx) < 20) ? (dy > 0 ? 'ArrowDown' : 'ArrowUp') : (dx > 0 ? 'ArrowRight' : 'ArrowLeft');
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
    const pegas = await pagina.evaluate(() => {
      const lista = [];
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
      }
      for (const el of document.querySelectorAll('#pantalla *')) {
        if (!seVe(el) || el.closest('svg') && el.tagName.toLowerCase() !== 'svg') continue;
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
        if (seVe(el) && !el.querySelector('kbd') && !el.matches('[data-boton="timbre"], [data-boton="timbre-si"], [data-boton="borrar"], [data-boton="borrar-si"]')) lista.push(`botón sin tecla a la vista: ${dice(el)}`);
      }
      return lista;
    });
    for (const p of pegas) pegar(`[${nombre}] ${p}`);
  }

  async function ver(nombre) {
    await repasar(nombre);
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
        if (conRaton) await pagina.locator(`.t-forma [data-bandeja="${llenadas}"]`).click();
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

    // Una vez: cerrar el navegador con una cuenta delante. Al volver, la tarea se da por
    // abandonada, se dice, y se puede empezar otra.
    if (e.vista.fase === 'parte-b' && cuentasDeB === 20 && nueva && !hechas.corteEnTarea) {
      hechas.corteEnTarea = true;
      const antes = e.sesion.registro.cabecera.cortes;
      await pagina.reload();
      await pagina.waitForSelector('#pantalla:not([data-pantalla="cargando"])');
      await pasar(1.2);
      const despues = await leer();
      const dicho = await pagina.locator('.dichos').textContent().catch(() => '');
      if (despues.pantalla === 'tarea' || despues.sesion.tarea) pegar('Tras recargar con una cuenta delante sigue habiendo una tarea abierta');
      else if (despues.sesion.registro.cabecera.cortes !== antes + 1) pegar('El registro no ha contado el corte con una cuenta delante');
      else if (!/a medias/.test(dicho ?? '')) pegar(`Tras recargar con una cuenta delante nadie dice que la tarea se quedó a medias (se lee «${dicho}»)`);
      else informe.comprobado.push('recargar con una cuenta delante vuelve al mapa, lo dice («La tarea se quedó a medias…») y el registro cuenta el corte');
      await ver('mapa-tras-recargar-en-una-tarea');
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
    if (tr.etapa === 'cuenta' && nueva && tropiezo === 'ayuda' && e.vista.puede.ayuda) { await pulsar('[data-boton="ayuda"]', 'a'); return; }
    if (tr.etapa === 'cuenta' && nueva && tropiezo === 'ejemplo' && e.vista.puede.ensename) {
      await pulsar('[data-boton="ensename"]', 'e');
      await ver('tarea-ejemplo');
      if (!(await hay('[data-boton="cerrar-ejemplo"]'))) pegar('«Enséñame uno» no ha abierto el ejemplo');
      await pulsar('[data-boton="cerrar-ejemplo"]', 'e');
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
        // Hay que borrar lo escrito antes de volver a responder.
        await borrarLoEscrito(cuenta);
        return;
      }
      await darRespuesta(cuenta, mala);
      return;
    }
    await pasar(e.vista.fase === 'parte-a' ? Math.min(o.pensar, 8) : o.pensar);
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

  const hechas = { panelSinLadrillos: false, dialogoTimbre: false, corte: false, corteEnTarea: false, timbreFinal: false, franjaQuieta: false, vacia: false, turnos: 0 };

  async function comprar(id) {
    await abrirPanel(id);
    await ver(`mapa-panel-comprar`);
    await pulsar('[data-boton="comprar"]', 'Enter');
  }

  async function empezarTurno(v) {
    const turnos = v.puede.turnos;
    if (turnos.length === 0) return false;
    const lugar = turnos[hechas.turnos % turnos.length].lugar;
    hechas.turnos += 1;
    const manera = hechas.turnos % 3;
    if (manera === 0 && (await pulsarLinea(`turno-${lugar}`))) return true;
    if (manera === 1 && conRaton) { await pagina.locator(`[data-bocadillo="${lugar}"]`).click(); await pasar(0.7); return true; }
    // Por el panel de la caja: «Echar una mano».
    await abrirPanel(lugar);
    await ver('mapa-panel-de-un-lugar');
    if (conRaton) await pagina.locator('[data-boton="mano"]').click();
    else await pagina.keyboard.press((await pagina.evaluate(() => document.querySelector('[data-boton="mano"] kbd')?.textContent)) === 'M' ? 'm' : 'Enter');
    await pasar(0.7);
    return true;
  }

  async function tocarElTimbre() {
    if (conRaton) await pagina.locator('[data-boton="timbre"]').click();
    else { await tabularHasta('timbre'); await pasar(0.7); await pagina.keyboard.press('Enter'); }
    await pasar(0.7);
    await ver('mapa-pregunta-del-timbre');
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
        await abrirPanel(tienda);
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

    // Cerrar el navegador en mitad de la parte B y volver a abrir: se retoma con sus minutos.
    if (v.fase === 'parte-b' && seg > 420 && !hechas.corte) {
      hechas.corte = true;
      await pasar(5.2); // para que el último tic esté guardado
      const antes = (await leer()).sesion;
      await pagina.reload();
      await pagina.waitForSelector('[data-pantalla="mapa"]');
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

    // Una vez: pedir el timbre y arrepentirse.
    if (!hechas.dialogoTimbre && v.fase === 'parte-b' && seg > 200) {
      hechas.dialogoTimbre = true;
      await tocarElTimbre();
      await pulsar('[data-boton="timbre-no"]', 'Escape');
      const sigue = await leer();
      if (sigue.vista.fase !== 'parte-b' || !sigue.vista.barra.campana.abierta) pegar('«Seguir jugando» ha cerrado la jornada');
      return;
    }
    // En el rato final se toca el timbre con el botón, a los cuatro minutos y pico.
    if (v.fase === 'rato-final' && seg > 270 && !hechas.timbreFinal) {
      hechas.timbreFinal = true;
      await tocarElTimbre();
      if (conRaton) await pagina.locator('[data-boton="timbre-si"]').click();
      else { await tabularHasta('timbre-si'); await pasar(0.7); await pagina.keyboard.press('Enter'); }
      await pasar(0.7);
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

  async function manejarPuertas(e) {
    await ver('puertas');
    const orden = e.vista.puertas.orden;
    const vistasEnPagina = await pagina.locator('[data-puerta]').evaluateAll((lista) => lista.map((el) => [el.getAttribute('data-puerta'), Math.round(el.getBoundingClientRect().width), Math.round(el.getBoundingClientRect().height)]));
    if (vistasEnPagina.map((x) => x[0]).join() !== orden.join()) pegar(`Las puertas no salen en el orden del puesto: ${vistasEnPagina.map((x) => x[0]).join()} y tocaba ${orden.join()}`);
    if (new Set(vistasEnPagina.map((x) => `${x[1]}x${x[2]}`)).size !== 1) pegar('Las tres puertas no miden lo mismo');
    for (let i = 0; i < orden.length; i += 1) {
      await pulsar(`[data-puerta="${orden[i]}"]`, String(i + 1));
      await ver(`puerta-${orden[i]}`);
      await pasar(15);
      await pulsar('[data-boton="cambiar-de-puerta"]', 'Escape');
    }
    await pulsar(`[data-puerta="${orden[0]}"]`, '1');
    // Lo que quede de los cinco minutos, dentro de la primera puerta: el salto lo da el hilo.
    for (let i = 0; i < 80 && (await leer()).pantalla === 'puertas'; i += 1) await pasar(5);
  }

  async function manejarEntrada(e, nombre) {
    await ver(nombre);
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
    // Un Intro de inercia no hace nada: el botón tarda tres segundos en encenderse.
    if (!conRaton) {
      await pagina.keyboard.press('Enter');
      if ((await leer()).pantalla !== nombre) pegar(`El timbre («${nombre}») ha hecho caso a un Intro antes de tres segundos`);
    }
    await pasar(3.6);
    await pulsar('[data-boton="seguir"]', 'Enter');
  }

  async function manejarTerminar() {
    await ver('terminar');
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
    if (!/^matemopolis-piloto-P\d\d-\d{4}-\d{2}-\d{2}\.json$/.test(nombre)) pegar(`El archivo se llama «${nombre}»`);
    if (/alias|nombre|apellido/i.test(JSON.stringify(leido.sucesos))) pegar('El archivo descargado lleva algo que parece un nombre');
    informe.archivo = destino;
    informe.resumen = leido.resumen;
    if (leido.resumen.inauguraciones['parte-a'] < 1) pegar('En la parte A no se ha inaugurado ni la primera tienda');
    if (leido.resumen.parte_a.primer_acierto_seg === null) pegar('En la parte A no ha habido ningún acierto');
    informe.comprobado.push(`«Terminar» descarga ${nombre} (${leido.sucesos.length} sucesos) y comprobarArchivo no le pone pegas`);
    await pasar(0.7);
  }

  // ---------------------------------------------------------------------------------------------
  // La sesión
  // ---------------------------------------------------------------------------------------------

  try {
    let foto = null;
    let parado = 0;
    for (let paso = 0; paso < 4000; paso += 1) {
      const e = await leer();
      if (o.hasta && e.pantalla === o.hasta) break;
      // Si nada cambia vuelta tras vuelta, el guion está atascado: mejor decirlo que dar vueltas.
      const ahora = JSON.stringify([e.pantalla, e.sesion?.registro.sucesos.length ?? 0, Math.round(e.sesion?.partida.jornada?.segundos ?? 0), e.sesion?.reloj_fase?.seg ?? 0]);
      parado = ahora === foto ? parado + 1 : 0;
      foto = ahora;
      if (parado > 40) throw new Error(`El guion no avanza en la pantalla «${e.pantalla}»`);
      if (e.pantalla === 'puesto') {
        await ver('puesto');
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
        await pulsar('[data-boton="cortar"]', ' ');
      } else if (e.pantalla === 'inaugurada') {
        await ver('inaugurada');
        await pulsar('[data-boton="seguir"]', 'Enter');
      } else if (e.pantalla === 'timbre-corto' || e.pantalla === 'timbre-b' || e.pantalla === 'timbre-final') await manejarTimbre(e.pantalla);
      else if (e.pantalla === 'entrada-b' || e.pantalla === 'entrada-final') await manejarEntrada(e, e.pantalla);
      else if (e.pantalla === 'puertas') await manejarPuertas(e);
      else if (e.pantalla === 'enunciados') {
        await ver('enunciados');
        await pulsar('[data-boton="seguir"]', 'Enter');
      } else if (e.pantalla === 'terminar') await manejarTerminar();
      else if (e.pantalla === 'datos') {
        await ver('datos');
        // Volver a abrir un prototipo ya terminado enseña la pantalla de datos: el registro sigue ahí.
        await pagina.reload();
        await pagina.waitForSelector('[data-pantalla="datos"]', { timeout: 10000 }).then(
          () => informe.comprobado.push('al volver a abrir el prototipo ya terminado sale la pantalla de datos con el registro guardado'),
          () => pegar('Al volver a abrir el prototipo ya terminado no sale la pantalla de datos'),
        );
        break;
      } else throw new Error(`El guion no conoce la pantalla «${e.pantalla}»`);
    }
  } catch (fallo) {
    pegar(`El guion se ha parado: ${fallo.message.split('\n')[0]}`);
    if (o.capturas) await pagina.screenshot({ path: path.join(o.capturas, '99-donde-se-ha-parado.png') }).catch(() => {});
  }
  const final = await leer().catch(() => null);
  informe.acabo_en = final?.pantalla ?? null;
  informe.fallos_apuntados = final?.sesion ? final.sesion.registro.sucesos.filter((s) => s.tipo === 'fallo').map((s) => s.mensaje) : [];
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
  if (informe.resumen) lineas.push(`Resumen del archivo: ${informe.resumen.respuestas.respuestas} respuestas (${informe.resumen.respuestas.a_la_primera} a la primera), ${informe.resumen.sucesos} sucesos, inauguraciones ${JSON.stringify(informe.resumen.inauguraciones)}`);
  if (informe.capturas.length) lineas.push(`Capturas: ${informe.capturas.length} en ${path.dirname(informe.capturas[0])}`);
  console.log(lineas.join('\n'));
  const mal = informe.pegas.length > 0 || informe.consola.length > 0 || informe.fallos_apuntados.length > 0 || (!o.hasta && informe.acabo_en !== 'datos');
  if (mal && !o.tolerante) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  principal().catch((fallo) => { console.error(fallo); process.exitCode = 1; });
}
