// Comprueba las hojas imprimibles de esta carpeta.
//
//   node comprobar-hojas.js          → repasa las cuentas y los límites del ciclo
//   node comprobar-hojas.js --a4     → además abre cada hoja con el navegador y mide si cabe en un A4
//   node comprobar-hojas.js --a4 --capturas=/ruta/a/una/carpeta   → y guarda una imagen de cada hoja
//
// Cada cuenta que aparece en una hoja lleva al lado, escondida en el HTML, la misma cuenta
// escrita para el programa: data-cuenta="6*5=30". Si alguien cambia un número a mano y se
// olvida de la respuesta, esta herramienta lo dice. No usa nada de fuera; «--a4» necesita
// tener instalado Playwright.

import { readdirSync, readFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const carpeta = dirname(fileURLToPath(import.meta.url));
const NUMERO_MAXIMO = 9999; // tope del 2.º ciclo
const PALABRAS_MAXIMAS = 30; // tope de un enunciado, con su pregunta
const FRASES_MAXIMAS = 3;

/** Calcula una expresión con números enteros, + - * / y paréntesis. La división tiene que ser exacta. */
function calcular(expresion) {
  const s = expresion.replace(/\s+/g, '');
  let i = 0;
  const numero = () => {
    if (s[i] === '(') {
      i += 1;
      const v = suma();
      if (s[i] !== ')') throw new Error(`falta un paréntesis en «${expresion}»`);
      i += 1;
      return v;
    }
    const m = /^\d+/.exec(s.slice(i));
    if (!m) throw new Error(`no entiendo «${expresion}»`);
    i += m[0].length;
    return Number(m[0]);
  };
  const producto = () => {
    let v = numero();
    while (s[i] === '*' || s[i] === '/') {
      const signo = s[i];
      i += 1;
      const w = numero();
      if (signo === '*') v *= w;
      else {
        if (w === 0 || v % w !== 0) throw new Error(`la división de «${expresion}» no es exacta`);
        v /= w;
      }
    }
    return v;
  };
  function suma() {
    let v = producto();
    while (s[i] === '+' || s[i] === '-') {
      const signo = s[i];
      i += 1;
      const w = producto();
      v = signo === '+' ? v + w : v - w;
    }
    return v;
  }
  const v = suma();
  if (i !== s.length) throw new Error(`sobra algo en «${expresion}»`);
  return v;
}

/** Dice si es verdad una cuenta escrita como «6*5=30», «700<1000» o «85+45!=120». */
function cuentaCierta(cuenta) {
  const m = /^(.*?)(!=|<=|>=|=|<|>)(.*)$/.exec(cuenta);
  if (!m) throw new Error(`a «${cuenta}» le falta el signo`);
  const a = calcular(m[1]);
  const b = calcular(m[3]);
  return { '=': a === b, '!=': a !== b, '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b }[m[2]];
}

const quitarEtiquetas = (html) => html
  .replace(/<style[\s\S]*?<\/style>/g, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

const contarPalabras = (texto) => texto.replace(/[«»¿?¡!.,;:()]/g, ' ').split(/\s+/).filter(Boolean).length;
const contarFrases = (texto) => (texto.match(/[.?!](\s|$)/g) ?? []).length;

const fallos = [];
const resumen = [];
const archivos = readdirSync(carpeta).filter((f) => f.endsWith('.html')).sort();
let totalCuentas = 0;
let totalHojas = 0;

for (const archivo of archivos) {
  const html = readFileSync(join(carpeta, archivo), 'utf8');
  const hojas = (html.match(/<section class="hoja/g) ?? []).length;
  totalHojas += hojas;

  // 1. Las cuentas.
  let cuentas = 0;
  for (const m of html.matchAll(/data-cuenta="([^"]*)"/g)) {
    for (const cuenta of m[1].split(';')) {
      cuentas += 1;
      try {
        if (!cuentaCierta(cuenta)) fallos.push(`${archivo}: la cuenta «${cuenta}» está mal`);
      } catch (e) {
        fallos.push(`${archivo}: ${e.message}`);
      }
      for (const n of cuenta.match(/\d+/g) ?? []) {
        if (Number(n) > NUMERO_MAXIMO) fallos.push(`${archivo}: «${cuenta}» pasa de 9 999`);
      }
    }
  }
  totalCuentas += cuentas;

  // 2. Los límites del ciclo en el texto que se lee: sin decimales y sin pasar de 9 999.
  // Los códigos de criterios y saberes («8.1», «A.3.8») van marcados con class="codigo" y no se miran.
  const texto = quitarEtiquetas(html.replace(/<(b|span) class="codigo">[^<]*<\/\1>/g, ' '));
  for (const m of texto.matchAll(/\d+[.,]\d+/g)) fallos.push(`${archivo}: «${m[0]}» parece un número con decimales`);
  for (const m of texto.matchAll(/\d{1,3}(?:[  ]\d{3})+|\d+/g)) {
    const valor = Number(m[0].replace(/[  ]/g, ''));
    if (valor > NUMERO_MAXIMO) fallos.push(`${archivo}: el número «${m[0]}» pasa de 9 999`);
  }

  // 3. Los enunciados del problema del día: tres frases y 30 palabras como mucho.
  let enunciados = 0;
  for (const m of html.matchAll(/<p class="enun">([\s\S]*?)<\/p>\s*<p class="preg">([\s\S]*?)<\/p>/g)) {
    enunciados += 1;
    const enunciado = quitarEtiquetas(`${m[1]} ${m[2]}`).trim();
    if (contarPalabras(enunciado) > PALABRAS_MAXIMAS) fallos.push(`${archivo}: enunciado de más de 30 palabras: «${enunciado}»`);
    if (contarFrases(enunciado) > FRASES_MAXIMAS) fallos.push(`${archivo}: enunciado de más de tres frases: «${enunciado}»`);
  }

  resumen.push(`${archivo}: ${hojas} ${hojas === 1 ? 'hoja' : 'hojas'}, ${cuentas} cuentas${enunciados ? `, ${enunciados} enunciados` : ''}`);
}

// 4. Opcional: abrir cada hoja con el navegador y medir si cabe en un A4.
if (process.argv.includes('--a4')) {
  const destino = process.argv.find((a) => a.startsWith('--capturas='))?.slice('--capturas='.length);
  if (destino) mkdirSync(destino, { recursive: true });
  let chromium;
  try {
    ({ chromium } = createRequire(import.meta.url)('playwright'));
  } catch {
    fallos.push('para «--a4» hace falta tener instalado Playwright');
  }
  if (chromium) {
    const navegador = await chromium.launch();
    for (const archivo of archivos) {
      const pagina = await navegador.newPage({ viewport: { width: 900, height: 1200 }, deviceScaleFactor: 1.5 });
      await pagina.goto(`file://${join(carpeta, archivo)}`);
      await pagina.emulateMedia({ media: 'print' });
      const medidas = await pagina.evaluate(() => {
        const aMilimetros = (px) => Math.round((px * 25.4 / 96) * 10) / 10;
        return [...document.querySelectorAll('.hoja')].map((hoja) => {
          const marco = hoja.getBoundingClientRect();
          const pie = hoja.querySelector('.pie').getBoundingClientRect();
          let abajo = 0;
          let derecha = 0;
          let letra = 99;
          for (const e of hoja.querySelectorAll('.cuerpo *')) {
            const r = e.getBoundingClientRect();
            if (r.width === 0) continue;
            abajo = Math.max(abajo, r.bottom - marco.top);
            derecha = Math.max(derecha, r.right - marco.left);
            if (e.children.length === 0 && e.textContent.trim().length > 3) {
              letra = Math.min(letra, parseFloat(getComputedStyle(e).fontSize) * 72 / 96);
            }
          }
          return {
            ancho: aMilimetros(marco.width), alto: aMilimetros(marco.height),
            libre: aMilimetros(pie.top - marco.top - abajo), derecha: aMilimetros(derecha),
            letra: Math.round(letra * 10) / 10,
          };
        });
      });
      medidas.forEach((m, i) => {
        const cabe = m.ancho === 210 && m.alto === 297 && m.libre >= 2 && m.derecha <= 196.5 && m.letra >= 7.5;
        resumen.push(`  ${archivo}, hoja ${i + 1}: ${m.ancho} × ${m.alto} mm, ${m.libre} mm libres antes del pie, letra más pequeña de ${m.letra} puntos${cabe ? '' : '  ← NO CABE O NO SE LEE'}`);
        if (!cabe) fallos.push(`${archivo}, hoja ${i + 1}: no cabe en un A4 o la letra es demasiado pequeña`);
      });
      // Al imprimir tiene que salir una página por hoja, ni una más.
      const pdf = (await pagina.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true })).toString('latin1');
      const paginas = pdf.split('/Type /Page').length - 1 - (pdf.split('/Type /Pages').length - 1);
      if (paginas !== medidas.length) fallos.push(`${archivo}: tiene ${medidas.length} hojas y al imprimir salen ${paginas} páginas`);
      if (destino) {
        const hojas = await pagina.$$('.hoja');
        for (let i = 0; i < hojas.length; i += 1) {
          await hojas[i].screenshot({ path: join(destino, `${archivo.replace('.html', '')}-${i + 1}.png`) });
        }
      }
      await pagina.close();
    }
    await navegador.close();
  }
}

console.log(resumen.join('\n'));
console.log(`\n${archivos.length} archivos, ${totalHojas} hojas y ${totalCuentas} cuentas repasadas.`);
if (fallos.length) {
  console.log(`\nHAY ${fallos.length} FALLOS:\n- ${fallos.join('\n- ')}`);
  process.exit(1);
}
console.log('Todo cuadra.');
