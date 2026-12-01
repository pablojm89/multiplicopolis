// Prueba del modo con dibujos (prototipo/?dibujos: ui/con-dibujos.js, ui/dibujos.js y ui/dibujos.css).
//
// Lo que vigila es que el piloto NO cambie:
//   1. Sin «?dibujos» la cabecera del registro es la de siempre; con ellos lleva «dibujos: true».
//   2. analizar-piloto.js aparta las sesiones jugadas con dibujos, y lo dice arriba.
//   3. El arte no entra en la copia sin internet (prototipo/sw.js), aunque esté en arte/, ni el
//      código de los dibujos (ui/dibujos.js y ui/dibujos.css): solo la puerta, ui/con-dibujos.js.
//   4. La página del juego no carga los dibujos por su cuenta: solo con «?dibujos».
//   5. Los dibujos que usa son del catálogo (datos/arte.json) y sus solares, los de la lámina.
// Lo que se ve (que nada se corte ni tape lo que se pulsa) lo mira jugar.js con --dibujos.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as reg from '../nucleo/registro.js';
import { montarHilo, leerDatos } from '../herramientas/robot-prototipo.js';
import { analizar } from '../herramientas/analizar-piloto.js';
import { listar } from '../herramientas/lista-de-archivos.js';
import { CON_DIBUJOS, conLosDibujos } from '../prototipo/ui/con-dibujos.js';
import { jugarConMedida } from './apoyo/robot-de-medida.js';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const leer = (ruta) => fs.readFileSync(path.join(RAIZ, ruta), 'utf8');
const hilo = montarHilo(leerDatos());

describe('1. La cabecera del registro dice si se jugó con dibujos', () => {
  const base = { puesto: 3, fecha: '2027-01-28', version_juego: 'p0' };

  it('sin dibujos no lleva el campo (el archivo del piloto es el de siempre)', () => {
    const r = reg.crearRegistro(base, 0);
    assert.ok(!('dibujos' in r.cabecera));
    const sesion = hilo.nueva({ puesto: 3, semilla: 1, fecha: '2027-01-28', ahoraMs: 0 });
    assert.ok(!('dibujos' in sesion.registro.cabecera));
    assert.ok(!('dibujos' in hilo.nueva({ puesto: 3, semilla: 1, fecha: '2027-01-28', ahoraMs: 0, dibujos: false }).registro.cabecera));
  });

  it('con dibujos lleva «dibujos: true», y el archivo sigue sin pegas', () => {
    assert.equal(reg.crearRegistro({ ...base, dibujos: true }, 0).cabecera.dibujos, true);
    const sesion = hilo.nueva({ puesto: 3, semilla: 1, fecha: '2027-01-28', ahoraMs: 0, dibujos: true });
    assert.equal(sesion.registro.cabecera.dibujos, true);
    assert.deepEqual(reg.comprobarArchivo(JSON.parse(reg.textoDelArchivo(sesion.registro))), []);
    assert.throws(() => reg.crearRegistro({ ...base, dibujos: 'si' }, 0), /dibujos/);
  });
});

describe('2. analizar-piloto.js aparta las sesiones con dibujos', () => {
  it('no entran en la tabla y se dice arriba cuáles son', () => {
    const nino = jugarConMedida(hilo, { puesto: 1, robot: 'rapido', semilla: 9, puertas: [['album', 30]] }).archivo;
    const prueba = jugarConMedida(hilo, { puesto: 2, robot: 'rapido', semilla: 9, puertas: [['album', 30]] }).archivo;
    prueba.cabecera = { ...prueba.cabecera, dibujos: true };
    const a = analizar([{ nombre: 'p1.json', leido: nino }, { nombre: 'p2-dibujos.json', leido: prueba }]);
    assert.equal(a.n, 1);
    assert.deepEqual(a.puestos.map((p) => p.puesto), [1]);
    assert.match(a.avisos[0], /SESIONES CON DIBUJOS.*p2-dibujos\.json \(puesto 2/);
    const solo = analizar([{ nombre: 'p2-dibujos.json', leido: prueba }]);
    assert.equal(solo.n, 0);
    assert.match(solo.avisos.join('\n'), /SESIONES CON DIBUJOS/);
  });
});

describe('3. El arte no entra en la copia sin internet del piloto', () => {
  it('con imágenes en arte/, la lista de prototipo/sw.js no las nombra', () => {
    const copia = fs.mkdtempSync(path.join(os.tmpdir(), 'matemopolis-dibujos-'));
    try {
      for (const carpeta of ['prototipo', 'sim', 'nucleo', 'actividades', 'datos']) fs.cpSync(path.join(RAIZ, carpeta), path.join(copia, carpeta), { recursive: true });
      fs.mkdirSync(path.join(copia, 'arte'), { recursive: true });
      for (const id of ['lamina-calle-colegio', 'panaderia-n1', 'reme-jarras']) fs.writeFileSync(path.join(copia, 'arte', `${id}.webp`), 'RIFF');
      const lista = listar(copia);
      assert.deepEqual(lista.filter((ruta) => ruta.startsWith('arte/') || ruta.endsWith('.webp')), []);
      // Ni el código de los dibujos, que el piloto no usa: solo la puerta, que es pequeña.
      assert.ok(lista.includes('prototipo/ui/con-dibujos.js'));
      assert.ok(!lista.includes('prototipo/ui/dibujos.js') && !lista.includes('prototipo/ui/dibujos.css'), 'el modo con dibujos agranda la copia del piloto');
    } finally {
      fs.rmSync(copia, { recursive: true, force: true });
    }
  });

  it('la copia de prototipo/sw.js no lleva los dibujos ni su código', () => {
    const sw = leer('prototipo/sw.js');
    assert.doesNotMatch(sw, /\["ui\/dibujos\.(js|css)"/);
    assert.doesNotMatch(sw, /\.webp"/);
    assert.match(sw, /\["ui\/con-dibujos\.js"/);
  });

  it('la hoja de los dibujos no nombra ninguna imagen (las rutas las pone dibujos.js)', () => {
    assert.doesNotMatch(leer('prototipo/ui/dibujos.css'), /url\(\s*['"]?[^)'"]*\.(webp|png|jpg|svg)/);
    assert.doesNotMatch(leer('prototipo/ui/dibujos.js'), /['"`][^'"`\n]*arte\/[a-z0-9-]+\.(webp|png)['"`]/, 'una ruta entera a una imagen entraría en la copia');
  });
});

describe('4. Sin «?dibujos» el juego no los carga', () => {
  it('fuera del navegador (y sin «?dibujos») no se piden y las direcciones no cambian', () => {
    assert.equal(CON_DIBUJOS, false);
    for (const direccion of ['puertas.html', 'enunciados.html', 'monedas.html', './', './#saltar']) assert.equal(conLosDibujos(direccion), direccion);
  });

  it('el juego y las piezas de medida solo traen la puerta; dibujos.js se pide con import() al ver «?dibujos»', () => {
    for (const archivo of ['prototipo/ui/arranque.js', 'prototipo/medida/sesion.js']) {
      const texto = leer(archivo);
      assert.match(texto, /from '\.{1,2}\/(ui\/)?con-dibujos\.js'/, `${archivo} no pasa por con-dibujos.js`);
      assert.doesNotMatch(texto, /from '[^']*\/dibujos\.js'/, `${archivo} importa los dibujos siempre`);
      assert.match(texto, /conLosDibujos\(/, `${archivo} no conserva «?dibujos» al cambiar de página`);
    }
    const puerta = leer('prototipo/ui/con-dibujos.js');
    assert.match(puerta, /has\('dibujos'\)/);
    assert.match(puerta, /if \(!CON_DIBUJOS \|\| !raiz\) return null;/);
    for (const pagina of ['index', 'puertas', 'enunciados', 'monedas']) assert.doesNotMatch(leer(`prototipo/${pagina}.html`), /dibujos\.(js|css)/, `${pagina}.html carga los dibujos`);
  });
});

describe('4 bis. La marca no se pierde al seguir una partida en el otro modo', () => {
  it('seguir con «?dibujos» una partida empezada sin ellos la marca (y la pantalla de datos lo dice)', async () => {
    const { marcarLaSesion } = await import('../prototipo/ui/con-dibujos.js');
    // Fuera del navegador no hay «?dibujos»: no marca nada.
    const sesion = hilo.nueva({ puesto: 3, semilla: 1, fecha: '2027-01-28', ahoraMs: 0 });
    assert.equal(marcarLaSesion(sesion), false);
    assert.ok(!('dibujos' in sesion.registro.cabecera));
    // El juego y las piezas de medida la llaman al seguir una partida guardada.
    const arranque = leer('prototipo/ui/arranque.js');
    assert.match(arranque, /function retomarSesion\(guardada\) \{\n\s*marcarLaSesion\(guardada\.sesion\)/);
    assert.match(arranque, /function seguirTrasCambiarDePagina\(guardada\) \{\n\s*marcarLaSesion\(guardada\.sesion\)/);
    assert.match(leer('prototipo/medida/sesion.js'), /marcarLaSesion\(guardada\.sesion\);[^\n]*\n\s*const m = /);
    const { ROTULOS_DE_DATOS } = await import('../prototipo/ui/textos.js');
    assert.match(ROTULOS_DE_DATOS.con_dibujos, /no es del piloto/);
    assert.match(leer('prototipo/ui/pantalla-datos.js'), /cabecera\?\.dibujos === true \? [^\n]*R\.con_dibujos/);
  });
});

describe('5. Los dibujos son los del catálogo', () => {
  const catalogo = JSON.parse(leer('datos/arte.json'));
  const fuente = leer('prototipo/ui/dibujos.js');

  it('cada imagen que usa existe en datos/arte.json', () => {
    const bloque = /const APROBADOS = new Set\(\[([\s\S]*?)\]\);/.exec(fuente);
    assert.ok(bloque, 'no se encuentra la lista APROBADOS');
    const ids = [...bloque[1].matchAll(/'([a-z0-9-]+)'/g)].map((m) => m[1]);
    assert.ok(ids.length >= 20);
    for (const id of ids) assert.ok(catalogo[id], `«${id}» no está en datos/arte.json`);
    // Si el catálogo ya dice su estado, tienen que estar aprobadas (la copia de este repositorio puede ir por detrás).
    const conEstado = ids.filter((id) => ['aprobada', 'entregada', 'editar', 'repetir', 'encargada'].includes(catalogo[id].estado));
    for (const id of conEstado) assert.equal(catalogo[id].estado, 'aprobada', `«${id}» no está aprobada`);
  });

  it('los solares son los medidos sobre la lámina (si el catálogo ya los trae)', () => {
    const medidos = catalogo['lamina-calle-colegio']?.solares;
    if (!Array.isArray(medidos)) return; // la copia de este repositorio aún no trae las medidas
    for (const s of medidos.filter((x) => x.imagen)) {
      const linea = new RegExp(`imagen: '${s.imagen}', punta: \\[${s.punta[0]}, ${s.punta[1]}\\]`);
      assert.match(fuente, linea, `el solar de ${s.lugar} no está donde dice la lámina`);
    }
  });

  it('la ola de color sale de la puerta de cada edificio (su campo «puerta», si el catálogo lo trae)', () => {
    for (const m of fuente.matchAll(/imagen: '([a-z0-9-]+)', punta: \[[^\]]*\], puerta: \[([\d.]+), ([\d.]+)\]/g)) {
      const puerta = catalogo[m[1]]?.puerta;
      if (!Array.isArray(puerta)) continue; // la copia de este repositorio aún no la trae
      assert.deepEqual([Number(m[2]), Number(m[3])], puerta, `la puerta de ${m[1]} no es la del catálogo`);
    }
    assert.equal([...fuente.matchAll(/punta: \[[^\]]*\], puerta: \[/g)].length, 9, 'cada solar lleva su puerta');
  });
});
