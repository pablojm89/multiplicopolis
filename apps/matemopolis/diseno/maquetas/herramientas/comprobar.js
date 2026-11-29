// Mide cada maqueta, en cada estado, con un navegador manejado por programa.
//
//   node apps/matemopolis/diseno/maquetas/herramientas/comprobar.js
//   node …/comprobar.js --ancho 1024 --alto 600
//   node …/comprobar.js --letra grande
//   node …/comprobar.js --tipografia "DejaVu Sans"   (prueba con una letra más ancha que la del sistema)
//
// Qué mira (y falla si algo no se cumple):
//   1. Nada se sale de la pantalla ni de su caja, y ningún texto queda cortado.
//   2. Ninguna letra del juego baja del tamaño mínimo (1 rem; 16 px a 1366 × 768).
//   3. Todo lo que se pulsa mide al menos 4 rem de ancho y de alto (64 px a 1366 × 768).
//   4. Dos cosas que se pulsan no se pisan.
//   5. El contraste entre cada texto y su fondo llega a 4,5 a 1 (3 a 1 si la letra es grande).
//   6. Cada botón o enlace tiene texto que diga qué hace.
// Lo que NO puede mirar un programa: si se entiende, si es bonito y si un niño acierta a pulsarlo.

import { pantallas } from './lista.js';
import { arrancarServidor, cargarChromium, opciones } from './servidor.js';

const op = opciones({ ancho: 1366, alto: 768, letra: 'normal', solo: '', tipografia: '' });

// Esta función se ejecuta dentro de la página.
function medir() {
  const pantalla = [...document.querySelectorAll('.pantalla')].find((p) => p.getClientRects().length > 0);
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const marco = pantalla.getBoundingClientRect();
  const fallos = [];
  const resumen = { rem, letraMinima: Infinity, pulsableMinimo: Infinity, contrasteMinimo: Infinity, textos: 0, pulsables: 0 };
  const visible = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const nombre = (el) => {
    const texto = (el.innerText || el.getAttribute('title') || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    return `<${el.tagName.toLowerCase()}${el.className ? '.' + String(el.className).replace(/\s+/g, '.') : ''}> «${texto}»`;
  };
  const esNota = (el) => !!el.closest('.nota-maqueta');

  // Colores
  const aRGB = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const luz = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const razon = (a, b) => { const la = luz(a), lb = luz(b); return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05); };
  // Fondos posibles detrás de un elemento: su color liso o, si lleva rayas, todos los colores de las rayas.
  const fondos = (el) => {
    for (let e = el; e; e = e.parentElement) {
      const s = getComputedStyle(e);
      const lista = [];
      const liso = aRGB(s.backgroundColor);
      if (s.backgroundImage && s.backgroundImage !== 'none') {
        for (const m of s.backgroundImage.matchAll(/rgba?\([^)]+\)/g)) { const c = aRGB(m[0]); if (c && c.a > 0) lista.push(c); }
      }
      if (liso && liso.a > 0) lista.push(liso);
      if (lista.length) return lista;
    }
    return [{ r: 255, g: 255, b: 255, a: 1 }];
  };

  // 1. Nada se sale de la pantalla
  if (pantalla.scrollWidth > pantalla.clientWidth + 1 || pantalla.scrollHeight > pantalla.clientHeight + 1) {
    fallos.push(`La pantalla desborda: contenido ${pantalla.scrollWidth} × ${pantalla.scrollHeight}, hueco ${pantalla.clientWidth} × ${pantalla.clientHeight}`);
  }
  for (const el of pantalla.querySelectorAll('*')) {
    if (!visible(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    if (r.left < marco.left - 1 || r.top < marco.top - 1 || r.right > marco.right + 1 || r.bottom > marco.bottom + 1) {
      fallos.push(`Se sale de la pantalla: ${nombre(el)}`);
    }
    const s = getComputedStyle(el);
    const recorta = s.overflowX !== 'visible' || s.overflowY !== 'visible';
    if (recorta && !el.classList.contains('barra-obra') && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)) {
      fallos.push(`Contenido cortado dentro de ${nombre(el)}: necesita ${el.scrollWidth} × ${el.scrollHeight} y tiene ${el.clientWidth} × ${el.clientHeight}`);
    }
  }
  // …ni de su caja
  const cajas = '.caja, .boton, .solar, .papel, .bocadillo, .contador, .pieza, .chip, .casilla, .franja, .barra, .ilus > span, .cartel, .tramo, .parada, .moneda, .billete, .medalla, .punto, .tira-papel';
  for (const caja of pantalla.querySelectorAll(cajas)) {
    if (!visible(caja)) continue;
    const rc = caja.getBoundingClientRect();
    const fuera = (r) => r.width >= 1 && r.height >= 1 && (r.left < rc.left - 1.5 || r.right > rc.right + 1.5 || r.top < rc.top - 1.5 || r.bottom > rc.bottom + 1.5);
    // Se admiten las piezas colocadas adrede fuera: la marca «aquí» y la tecla bajo la moneda.
    const adrede = (el) => !!el.closest('.aqui, .moneda kbd');
    let seSale = false;
    for (const hijo of caja.querySelectorAll('*')) {
      if (visible(hijo) && !adrede(hijo) && fuera(hijo.getBoundingClientRect())) { seSale = true; break; }
    }
    const textosDeLaCaja = document.createTreeWalker(caja, NodeFilter.SHOW_TEXT);
    for (let nodo = textosDeLaCaja.nextNode(); nodo && !seSale; nodo = textosDeLaCaja.nextNode()) {
      if (!nodo.textContent.trim() || !visible(nodo.parentElement) || adrede(nodo.parentElement)) continue;
      const rango = document.createRange();
      rango.selectNodeContents(nodo);
      if ([...rango.getClientRects()].some(fuera)) seSale = true;
    }
    if (seSale) fallos.push(`Algo se sale de su caja: ${nombre(caja)}`);
  }

  // 2 y 5. Letras y contraste, texto a texto
  const paseo = document.createTreeWalker(pantalla, NodeFilter.SHOW_TEXT);
  for (let nodo = paseo.nextNode(); nodo; nodo = paseo.nextNode()) {
    if (!nodo.textContent.trim()) continue;
    const el = nodo.parentElement;
    if (!visible(el) || esNota(el)) continue;
    const s = getComputedStyle(el);
    const cuerpo = parseFloat(s.fontSize);
    resumen.textos += 1;
    resumen.letraMinima = Math.min(resumen.letraMinima, cuerpo / rem);
    if (cuerpo < rem - 0.05) fallos.push(`Letra pequeña (${(cuerpo / rem).toFixed(2)} rem): ${nombre(el)}`);
    const tinta = aRGB(s.color);
    const peor = Math.min(...fondos(el).map((f) => razon(tinta, f)));
    resumen.contrasteMinimo = Math.min(resumen.contrasteMinimo, peor);
    const letraGrande = cuerpo >= 1.5 * rem || (cuerpo >= 1.1667 * rem && Number(s.fontWeight) >= 700);
    if (peor < (letraGrande ? 3 : 4.5)) fallos.push(`Poco contraste (${peor.toFixed(2)} a 1): ${nombre(el)}`);
  }

  // 3, 4 y 6. Lo que se pulsa
  const pulsables = [...pantalla.querySelectorAll('a[href], button')].filter(visible);
  resumen.pulsables = pulsables.length;
  const rects = pulsables.map((el) => el.getBoundingClientRect());
  pulsables.forEach((el, i) => {
    const r = rects[i];
    const menor = Math.min(r.width, r.height) / rem;
    resumen.pulsableMinimo = Math.min(resumen.pulsableMinimo, menor);
    if (menor < 4 - 0.03) fallos.push(`Zona pulsable pequeña (${(r.width / rem).toFixed(1)} × ${(r.height / rem).toFixed(1)} rem): ${nombre(el)}`);
    if (!(el.innerText || '').trim() && !el.getAttribute('aria-label')) fallos.push(`Se pulsa pero no dice qué hace: ${nombre(el)}`);
    for (let j = i + 1; j < pulsables.length; j += 1) {
      const o = rects[j];
      if (el.contains(pulsables[j]) || pulsables[j].contains(el)) continue;
      const ancho = Math.min(r.right, o.right) - Math.max(r.left, o.left);
      const alto = Math.min(r.bottom, o.bottom) - Math.max(r.top, o.top);
      // El bocadillo de un personaje va adrede encima de su solar: no cuenta.
      const bocadillo = el.classList.contains('sobre-celda') || pulsables[j].classList.contains('sobre-celda');
      if (ancho > 2 && alto > 2 && !bocadillo) fallos.push(`Se pisan: ${nombre(el)} y ${nombre(pulsables[j])}`);
    }
  });
  return { fallos, resumen };
}

const { base, parar } = await arrancarServidor();
const navegador = await cargarChromium().launch();
const pagina = await navegador.newPage({ viewport: { width: op.ancho, height: op.alto }, deviceScaleFactor: 1 });
const erroresDeConsola = [];
pagina.on('console', (m) => { if (m.type() === 'error') erroresDeConsola.push(m.text()); });
pagina.on('pageerror', (e) => erroresDeConsola.push(String(e)));

let total = 0;
let miradas = 0;
const global = { letraMinima: Infinity, pulsableMinimo: Infinity, contrasteMinimo: Infinity, textos: 0, pulsables: 0, rem: 0 };
for (const p of pantallas()) {
  if (op.solo && !p.archivo.startsWith(String(op.solo))) continue;
  const letra = op.letra === 'grande' ? '&letra=grande' : '';
  const respuesta = await pagina.goto(`${base}${p.archivo}.html?estado=${p.estado}${letra}`, { waitUntil: 'load' });
  miradas += 1;
  if (!respuesta.ok()) { console.log(`✗ ${p.archivo} · estado ${p.estado}: no existe el archivo`); total += 1; continue; }
  if (op.tipografia) await pagina.addStyleTag({ content: `body { font-family: "${op.tipografia}", sans-serif !important; }` });
  const { fallos, resumen } = await pagina.evaluate(medir);
  global.rem = resumen.rem;
  global.textos += resumen.textos;
  global.pulsables += resumen.pulsables;
  for (const k of ['letraMinima', 'pulsableMinimo', 'contrasteMinimo']) global[k] = Math.min(global[k], resumen[k]);
  if (fallos.length) {
    total += fallos.length;
    console.log(`✗ ${p.archivo} · estado ${p.estado} (${p.nombre})`);
    for (const f of [...new Set(fallos)]) console.log(`    - ${f}`);
  } else {
    console.log(`✓ ${p.archivo} · estado ${p.estado} (${p.nombre})`);
  }
}
await navegador.close();
await parar();

if (erroresDeConsola.length) { total += erroresDeConsola.length; console.log('Errores del navegador:', erroresDeConsola); }
console.log('');
console.log(`Ventana ${op.ancho} × ${op.alto}, letra ${op.letra}${op.tipografia ? ', tipografía ' + op.tipografia : ''}: 1 rem = ${global.rem.toFixed(2)} px`);
console.log(`${miradas} pantallas miradas · ${global.textos} textos · ${global.pulsables} zonas pulsables`);
console.log(`Letra más pequeña: ${global.letraMinima.toFixed(2)} rem (${(global.letraMinima * global.rem).toFixed(1)} px)`);
console.log(`Zona pulsable más pequeña: ${global.pulsableMinimo.toFixed(2)} rem (${(global.pulsableMinimo * global.rem).toFixed(1)} px)`);
console.log(`Contraste más bajo: ${global.contrasteMinimo.toFixed(2)} a 1`);
console.log(total ? `FALLOS: ${total}` : 'Sin fallos.');
process.exitCode = total ? 1 : 0;
