// Servidor mínimo para abrir las maquetas desde un programa (capturas y comprobaciones).
// No hace falta para verlas: basta con abrir index.html.

import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

export const carpetaMaquetas = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const tipos = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png' };

// Arranca el servidor en un puerto libre y devuelve la dirección base y cómo pararlo.
export async function arrancarServidor() {
  const servidor = http.createServer(async (peticion, respuesta) => {
    let ruta = decodeURIComponent(peticion.url.split('?')[0]);
    if (ruta.endsWith('/')) ruta += 'index.html';
    const archivo = path.join(carpetaMaquetas, path.normalize(ruta));
    if (!archivo.startsWith(carpetaMaquetas)) { respuesta.writeHead(403); respuesta.end(); return; }
    try {
      const datos = await readFile(archivo);
      respuesta.writeHead(200, { 'Content-Type': tipos[path.extname(archivo)] || 'application/octet-stream' });
      respuesta.end(datos);
    } catch {
      respuesta.writeHead(404); respuesta.end('No existe');
    }
  });
  await new Promise((listo) => servidor.listen(0, '127.0.0.1', listo));
  const base = `http://127.0.0.1:${servidor.address().port}/`;
  return { base, parar: () => new Promise((listo) => servidor.close(listo)) };
}

// Playwright está instalado fuera del repositorio; se carga sin añadir dependencias.
export function cargarChromium() {
  const pedir = createRequire(import.meta.url);
  for (const sitio of ['playwright', '/opt/node-tools/node_modules/playwright']) {
    try { return pedir(sitio).chromium; } catch { /* se prueba el siguiente */ }
  }
  throw new Error('No encuentro Playwright. Estas herramientas solo funcionan donde esté instalado.');
}

// Lee opciones del estilo «--ancho 1024 --alto 600 --letra grande».
export function opciones(porDefecto) {
  const resultado = { ...porDefecto };
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i += 2) {
    const clave = args[i].replace(/^--/, '');
    const valor = args[i + 1];
    resultado[clave] = (clave === 'ancho' || clave === 'alto') ? Number(valor) : valor;
  }
  return resultado;
}
