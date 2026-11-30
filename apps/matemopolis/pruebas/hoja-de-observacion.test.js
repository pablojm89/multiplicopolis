// La hoja de observación del piloto (imprimibles/hoja-de-observacion-del-piloto.html, decisión 13
// de Pablo) copia los rótulos de la pantalla de datos tal cual, para encontrarlos sin pensar.
// Si alguien cambia un rótulo en prototipo/ui/pantalla-datos.js, esta prueba avisa.
//
// Uso (desde apps/matemopolis/):  node --test pruebas/hoja-de-observacion.test.js

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOJA = fs.readFileSync(path.join(RAIZ, 'imprimibles/hoja-de-observacion-del-piloto.html'), 'utf8');
const DATOS = fs.readFileSync(path.join(RAIZ, 'prototipo/ui/pantalla-datos.js'), 'utf8');
const filas = (clase) => [...HOJA.matchAll(new RegExp(`<tr class="${clase}"><td class="q">(.*?)</td>`, 'g'))].map((m) => m[1]);

describe('La hoja de observación del piloto', () => {
  it('cada rótulo que copia de la pantalla de datos está en pantalla-datos.js, tal cual', () => {
    const rotulos = filas('dato').flatMap((f) => [...f.matchAll(/«(.*?)»/g)].map((m) => m[1]));
    assert.ok(rotulos.length >= 20, `solo ${rotulos.length} rótulos`);
    // «huerto (parte-b)» lo compone la pantalla con el id y la fase de la obra.
    for (const r of rotulos.filter((x) => x !== 'huerto (parte-b)')) assert.ok(DATOS.includes(`'${r}'`), `«${r}» no es un rótulo de la pantalla de datos`);
  });

  it('copia los dos números de la fila 6 que mide el rato final: los minutos jugados y la llave corta', () => {
    const texto = filas('dato').join(' ');
    for (const r of ['Minutos jugados del rato final', 'Llave corta del rato final', 'Salto a los enunciados (#saltar)']) assert.ok(texto.includes(`«${r}»`), r);
  });

  it('cada casilla de datos pide un solo número (ninguna fila con «/» ni «→»)', () => {
    for (const f of filas('dato').map((x) => x.replace(/<[^>]*>/g, ''))) assert.doesNotMatch(f, /\/|→/, f);
  });

  it('lo que vale en cualquier fase va aparte, y hay fila para ratón suelto o panel táctil', () => {
    const cualquiera = HOJA.indexOf('En cualquier fase');
    const parteA = HOJA.indexOf('Parte A · «El primer día»');
    assert.ok(cualquiera > 0 && cualquiera < parteA);
    for (const f of ['Le ayudo con el manejo', '#saltar</b>: la hora']) {
      const donde = HOJA.indexOf(f);
      assert.ok(donde > cualquiera && donde < parteA, `«${f}» no está en «En cualquier fase»`);
    }
    assert.ok(filas('antes').some((f) => /Ratón suelto \(R\) o panel táctil \(P\)/.test(f)));
  });
});
