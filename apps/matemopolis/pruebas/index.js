// Matemópolis · las pruebas, todas juntas, para quien las pide con la carpeta:
//
//   node --test /ruta/a/apps/matemopolis/pruebas/
//
// Con Node 22, «node --test carpeta/» no busca dentro: toma la carpeta por un módulo y la abre
// (es decir, abre este archivo). Así esa orden también pasa todas las pruebas, en un solo
// proceso. La orden de siempre sigue siendo la de CLAUDE.md, un proceso por archivo:
//
//   node --test 'pruebas/*.test.js'
//
// Este archivo no se llama «.test.js»: con la orden de siempre no se pasa dos veces.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));

for (const nombre of fs.readdirSync(AQUI).filter((n) => n.endsWith('.test.js')).sort()) {
  await import(pathToFileURL(path.join(AQUI, nombre)).href);
}
