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
import { enunciadosDelFinal } from '../medida/enunciados-del-piloto.js';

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
  const pegar = (texto) => { if (!informe.pegas.includes(texto)) informe.pegas.push(texto); };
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
        if (seVe(el) && !el.querySelector('kbd') && !el.matches('[data-boton="timbre"], [data-boton="timbre-si"], [data-boton="borrar"], [data-boton="borrar-si"], [data-boton="otra"], [data-boton="otra-si"], .hueco-de-banco, [data-boton="otra-vuelta"], [data-boton="empezar"], [data-boton="seguir"]')) lista.push(`botón sin tecla a la vista: ${dice(el)}`);
      }
      // Ninguna pantalla de relleno: lo que se ve es lo que el piloto mide.
      const texto = document.getElementById('pantalla').textContent || '';
      for (const relleno of ['a medio montar', 'Aquí irán']) if (texto.includes(relleno)) lista.push(`pantalla de relleno: se lee «${relleno}»`);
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
      await pulsar('[data-boton="ensename"]', 'F4');
      await ver('tarea-ejemplo');
      if (!(await hay('[data-boton="cerrar-ejemplo"]'))) pegar('«Enséñame uno» no ha abierto el ejemplo');
      else {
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
        // Tras «Léelo con calma» la casilla se queda quieta segundo y medio: no se puede tantear.
        const escrito = await pagina.locator('.t-forma .resp-casilla, .t-forma [data-bandeja].bj-llena').count();
        await pagina.keyboard.press('Backspace');
        await pasar(0.2);
        if (!(await hay('.t-forma .resp-bloqueada'))) pegar('Tras «Léelo con calma» la casilla no se queda quieta');
        else if (escrito > 0) informe.comprobado.push('tras «Léelo con calma» la forma de responder se queda quieta un momento');
        await pasar(1.7);
        if (await hay('.t-forma .resp-bloqueada')) pegar('Tras «Léelo con calma» la casilla no se suelta sola');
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

  const hechas = { panelSinLadrillos: false, dialogoTimbre: false, corte: false, corteEnTarea: false, timbreFinal: false, franjaQuieta: false, vacia: false, turnos: 0, letras: false, sinTimbre: false, intro: false, recarga: false };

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
    // En el rato final se toca el timbre con el botón, en cuanto se ofrece (los dos últimos minutos).
    if (v.fase === 'rato-final' && v.puede.timbre && !hechas.timbreFinal) {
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
      await pasar(tres[i].palabras * 0.5); // lee
      const tecla = await pagina.locator(`[data-operacion="${tres[i].operacion}"] kbd`).textContent();
      await pulsar(`[data-operacion="${tres[i].operacion}"]`, tecla);
      await pulsar('[data-boton="seguir"]', 'Enter');
    }
    const vuelta = await esperarPantalla((p) => p === 'terminar', { que: '«Terminar» al volver de los enunciados' }).catch((fallo) => { pegar(fallo.message); return null; });
    await pasar(0.7);
    if (vuelta) {
      const hechos = (await leer()).sesion.registro.sucesos.filter((x) => x.tipo === 'enunciado' && x.fase === 'enunciados').length;
      if (hechos !== tres.length) pegar(`Tras los enunciados el registro trae ${hechos} y tenían que ser ${tres.length}`);
      else informe.comprobado.push('tras el timbre del rato final el juego lleva solo a los tres enunciados (enunciados.html), y al acabar vuelve a «Terminar»');
    }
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
    if (!/^matemopolis-piloto-P\d\d-\d{4}-\d{2}-\d{2}-[a-z0-9]{6}\.json$/.test(nombre)) pegar(`El archivo se llama «${nombre}»`);
    if (!nombre.includes(String(leido.cabecera.sesion))) pegar('El nombre del archivo no lleva el identificador de su sesión');
    if (/alias|nombre|apellido/i.test(JSON.stringify(leido.sucesos))) pegar('El archivo descargado lleva algo que parece un nombre');
    informe.archivo = destino;
    informe.resumen = leido.resumen;
    if (leido.resumen.inauguraciones['parte-a'] < 1) pegar('En la parte A no se ha inaugurado ni la primera tienda');
    if (leido.resumen.parte_a.primer_acierto_seg === null) pegar('En la parte A no ha habido ningún acierto');
    // Las piezas de medida tienen que estar dentro del archivo: sin ellas el piloto no mide las preguntas 4 y 5.
    if (!leido.resumen.puertas.primera) pegar('El archivo no trae la primera puerta elegida');
    if (leido.resumen.enunciados.del_final.length !== 3) pegar(`El archivo trae ${leido.resumen.enunciados.del_final.length} enunciados del final y tenían que ser 3`);
    if (JSON.stringify(leido.resumen.enunciados.del_final.map((x) => x.palabras).sort()) !== '[20,25,30]') pegar('Los tres enunciados del final no son los de 20, 25 y 30 palabras');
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
        await pulsar('[data-boton="cortar"]', ' ');
      } else if (e.pantalla === 'inaugurada') {
        await ver('inaugurada');
        await pulsar('[data-boton="seguir"]', 'Enter');
      } else if (e.pantalla === 'timbre-corto' || e.pantalla === 'timbre-b' || e.pantalla === 'timbre-final') await manejarTimbre(e.pantalla);
      else if (e.pantalla === 'entrada-b' || e.pantalla === 'entrada-final') await manejarEntrada(e, e.pantalla);
      else if (e.pantalla === 'cargando') { await esperarPantalla(yaCargada, { que: 'la página siguiente' }); await pasar(0.7); } // de camino a una pieza de medida, o de vuelta
      else if (e.pantalla === 'puertas') await manejarPuertas(e);
      else if (e.pantalla === 'enunciados') await manejarEnunciados(e);
      else if (e.pantalla === 'terminar') await manejarTerminar();
      else if (e.pantalla === 'terminado') {
        // Tras «Terminar» el niño ve solo «Guardado»: los números de su sesión son del maestro.
        await ver('terminado');
        if (await hay('#pantalla [data-valor]')) pegar('Tras «Terminar» se ven los números de la sesión');
        for (let i = 0; i < 5; i += 1) await pagina.keyboard.press('Enter'); // cinco Intros de un niño que espera
        await pasar(1);
        if ((await leer()).pantalla !== 'terminado') pegar('Un Intro tras «Terminar» saca de la pantalla «Guardado»');
        // La puerta del maestro: los datos, y desde ellos el borrado de verdad.
        await pulsar('[data-boton="ver-datos"]', 'd');
        await ver('datos');
        if (!(await hay('[data-boton="borrar"]')) || !(await hay('[data-boton="descargar"]'))) pegar('La pantalla de datos no ofrece descargar y borrar del todo');
        await pulsar('[data-boton="volver"]', 'Escape');
        // Volver a abrir un prototipo ya terminado enseña «Guardado»: el registro sigue ahí.
        await pagina.reload();
        const vuelta = await esperarPantalla(yaCargada, { que: 'el juego ya terminado al volver a abrirlo' });
        if (vuelta !== 'terminado') pegar(`Al volver a abrir el prototipo ya terminado sale «${vuelta}»`);
        else informe.comprobado.push('tras «Terminar» se ve «Guardado» (sin números); los datos están detrás de la puerta del maestro, y al volver a abrir el registro sigue ahí');
        // El borrado de verdad: no deja ni la sesión, ni su copia, ni la marca de las monedas.
        informe.fallos_apuntados = ((await leer()).sesion?.registro.sucesos ?? []).filter((x) => x.tipo === 'fallo').map((x) => x.mensaje);
        await pulsar('[data-boton="ver-datos"]', 'd');
        if (conRaton) await pagina.locator('[data-boton="borrar"]').click(); else { await tabularHasta('borrar'); await pagina.keyboard.press('Enter'); }
        await pasar(0.7);
        await ver('datos-pregunta-de-borrar');
        if (conRaton) await pagina.locator('[data-boton="borrar-si"]').click(); else { await tabularHasta('borrar-si'); await pagina.keyboard.press('Enter'); }
        await pasar(0.7);
        const quedan = await pagina.evaluate(() => Object.keys(window.localStorage).filter((clave) => clave.startsWith('matemopolis-p0-')));
        if (quedan.length > 0) pegar(`Tras «Borrar del todo» quedan en el navegador: ${quedan.join(', ')}`);
        else if ((await pagina.getAttribute('#pantalla', 'data-pantalla')) !== 'puesto') pegar('Tras «Borrar del todo» no se vuelve a la entrada');
        else { await ver('puesto-tras-borrar'); informe.comprobado.push('«Borrar del todo» no deja ninguna clave del prototipo en el navegador, y la entrada lo dice'); }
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
  if (informe.resumen) lineas.push(`Resumen del archivo: ${informe.resumen.respuestas.respuestas} respuestas (${informe.resumen.respuestas.a_la_primera} a la primera), ${informe.resumen.sucesos} sucesos, inauguraciones ${JSON.stringify(informe.resumen.inauguraciones)}`);
  if (informe.capturas.length) lineas.push(`Capturas: ${informe.capturas.length} en ${path.dirname(informe.capturas[0])}`);
  console.log(lineas.join('\n'));
  const mal = informe.pegas.length > 0 || informe.consola.length > 0 || informe.fallos_apuntados.length > 0 || (!o.hasta && informe.acabo_en !== 'terminado');
  if (mal && !o.tolerante) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  principal().catch((fallo) => { console.error(fallo); process.exitCode = 1; });
}
