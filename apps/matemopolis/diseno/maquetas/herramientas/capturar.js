// Hace una captura PNG de cada maqueta y de cada uno de sus estados.
//
//   node apps/matemopolis/diseno/maquetas/herramientas/capturar.js
//   node …/capturar.js --ancho 1024 --alto 600 --destino capturas/1024x600
//   node …/capturar.js --letra grande --destino /ruta/temporal
//   node …/capturar.js --solo 02-mapa
//
// Por defecto: 1366 × 768, un píxel de pantalla por píxel de imagen, en la carpeta «capturas».

import path from 'node:path';
import { mkdir } from 'node:fs/promises';
import { pantallas } from './lista.js';
import { arrancarServidor, cargarChromium, carpetaMaquetas, opciones } from './servidor.js';

const op = opciones({ ancho: 1366, alto: 768, destino: 'capturas', letra: 'normal', solo: '', tipografia: '' });
const destino = path.resolve(carpetaMaquetas, op.destino);
await mkdir(destino, { recursive: true });

const { base, parar } = await arrancarServidor();
const navegador = await cargarChromium().launch();
const pagina = await navegador.newPage({ viewport: { width: op.ancho, height: op.alto }, deviceScaleFactor: 1 });

let hechas = 0;
for (const p of pantallas()) {
  if (op.solo && !p.archivo.startsWith(String(op.solo))) continue;
  const letra = op.letra === 'grande' ? '&letra=grande' : '';
  await pagina.goto(`${base}${p.archivo}.html?estado=${p.estado}${letra}`, { waitUntil: 'load' });
  if (op.tipografia) await pagina.addStyleTag({ content: `body { font-family: "${op.tipografia}", sans-serif !important; }` });
  await pagina.screenshot({ path: path.join(destino, p.captura), fullPage: false, animations: 'disabled', caret: 'initial' });
  hechas += 1;
}

await navegador.close();
await parar();
console.log(`${hechas} capturas a ${op.ancho} × ${op.alto} (letra ${op.letra}) en ${destino}`);
