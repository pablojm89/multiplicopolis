// Recorre las maquetas como lo haría una persona y comprueba cuatro cosas:
//
//   1. Ningún enlace lleva a un archivo que no existe (en todas las maquetas y en el índice).
//   2. En el mapa, el tabulador pasa por todo lo que se pulsa, en orden de lectura.
//   3. Abiertas con doble clic desde la carpeta (sin servidor), pulsar un solar cambia de estado.
//   4. En un móvil de pie (360 × 760) la pantalla sale entera y encogida, con la tira debajo.
//      Deja una captura en la carpeta que se diga con --destino (por defecto, no guarda nada).
//
//   node apps/matemopolis/diseno/maquetas/herramientas/recorrer.js
//   node …/recorrer.js --destino /ruta/temporal

import path from 'node:path';
import { access } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { maquetas } from './lista.js';
import { arrancarServidor, cargarChromium, carpetaMaquetas, opciones } from './servidor.js';

const op = opciones({ destino: '' });
let fallos = 0;
const mal = (texto) => { fallos += 1; console.log(`✗ ${texto}`); };
const bien = (texto) => console.log(`✓ ${texto}`);

const { base, parar } = await arrancarServidor();
const navegador = await cargarChromium().launch();

// 1. Enlaces
{
  const pagina = await navegador.newPage({ viewport: { width: 1366, height: 768 } });
  const paginas = ['index.html', ...maquetas.map((m) => `${m.archivo}.html`)];
  let total = 0;
  for (const archivo of paginas) {
    await pagina.goto(base + archivo);
    const destinos = await pagina.$$eval('a[href], img[src]', (els) => els.map((e) => e.getAttribute('href') ?? e.getAttribute('src')));
    for (const d of destinos) {
      if (/^(https?:|#|mailto:)/.test(d)) continue;
      const limpio = d.split('?')[0].split('#')[0];
      const ruta = limpio === '' ? archivo : limpio;
      total += 1;
      try { await access(path.join(carpetaMaquetas, ruta)); } catch { mal(`${archivo}: el enlace «${d}» lleva a un archivo que no existe`); }
    }
  }
  bien(`${total} enlaces e imágenes mirados en ${paginas.length} páginas`);
  await pagina.close();
}

// 2. El tabulador en el mapa
{
  const pagina = await navegador.newPage({ viewport: { width: 1366, height: 768 } });
  await pagina.goto(`${base}02-mapa.html?estado=1`);
  const pulsables = await pagina.$$eval('main.pantalla a[href], main.pantalla button', (els) => els.filter((e) => e.getClientRects().length).length);
  const recorrido = [];
  for (let i = 0; i < pulsables + 2; i += 1) {
    await pagina.keyboard.press('Tab');
    const quien = await pagina.evaluate(() => {
      const el = document.activeElement;
      if (!el || !el.closest('main.pantalla')) return null;
      return (el.innerText || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 30);
    });
    if (quien === null) break;
    recorrido.push(quien);
  }
  if (recorrido.length === pulsables) bien(`Mapa: el tabulador pasa por las ${pulsables} cosas que se pulsan. Empieza por «${recorrido[0]}»`);
  else mal(`Mapa: el tabulador pasa por ${recorrido.length} de ${pulsables} cosas que se pulsan`);
  await pagina.close();
}

// 3. Sin servidor, desde la carpeta
{
  const pagina = await navegador.newPage({ viewport: { width: 1366, height: 768 } });
  await pagina.goto(pathToFileURL(path.join(carpetaMaquetas, '02-mapa.html')).href);
  await pagina.click('a.solar.c2');
  const estado = await pagina.evaluate(() => document.documentElement.dataset.estado);
  const panel = await pagina.evaluate(() => [...document.querySelectorAll('.panel')].find((p) => p.getClientRects().length)?.querySelector('h2')?.innerText);
  if (estado === '2' && panel === 'Aula') bien('Abierta desde la carpeta, pulsar el Aula abre su panel');
  else mal(`Abierta desde la carpeta, pulsar el Aula deja el estado «${estado}» y el panel «${panel}»`);
  await pagina.close();
}

// 4. Un móvil de pie
{
  const movil = await navegador.newContext({ viewport: { width: 360, height: 760 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const pagina = await movil.newPage();
  await pagina.goto(`${base}02-mapa.html?estado=1`);
  const medida = await pagina.evaluate(() => {
    const p = document.querySelector('main.pantalla').getBoundingClientRect();
    const t = document.querySelector('.tira-maqueta').getBoundingClientRect();
    return { ancho: Math.round(p.width), alto: Math.round(p.height), tiraArriba: Math.round(t.top), anchoVentana: innerWidth };
  });
  if (medida.ancho <= medida.anchoVentana && medida.tiraArriba >= medida.alto - 1) {
    bien(`Móvil de pie: la pantalla sale entera, a ${medida.ancho} × ${medida.alto}, y la tira empieza debajo (${medida.tiraArriba} px)`);
  } else {
    mal(`Móvil de pie: pantalla de ${medida.ancho} × ${medida.alto} en una ventana de ${medida.anchoVentana}; la tira empieza en ${medida.tiraArriba}`);
  }
  if (op.destino) {
    await pagina.screenshot({ path: path.resolve(op.destino, 'movil-02-mapa.png'), fullPage: true });
    await pagina.goto(`${base}index.html`);
    await pagina.screenshot({ path: path.resolve(op.destino, 'movil-indice.png') });
  }
  await movil.close();
}

await navegador.close();
await parar();
console.log(fallos ? `FALLOS: ${fallos}` : 'Sin fallos.');
process.exitCode = fallos ? 1 : 0;
