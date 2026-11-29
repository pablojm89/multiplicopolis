// Prueba de «funcionar sin internet» (tarea 17 de diseno/09-entrega-0-prototipo.md; sección 08,
// apartado 10 y nivel 3 de la pirámide de pruebas del apartado 11).
//
// Uso:  node --test apps/matemopolis/pruebas/sin-internet.test.js      (o, desde apps/matemopolis/:  node --test)
//
// Qué vigila:
//   1. La lista de archivos de prototipo/sw.js está al día. SI ESTA PRUEBA FALLA, casi siempre
//      es porque alguien ha cambiado, añadido o quitado un archivo del juego y no ha vuelto a
//      pasar la herramienta. Se arregla con:
//          node apps/matemopolis/herramientas/lista-de-archivos.js
//   2. La herramienta se entera de cada cambio: se prueba en una copia del juego, añadiendo un
//      archivo, cambiando una letra y quitando otro.
//   3. La lista cubre todo lo que las páginas cargan (contado aquí por otro camino).
//   4. El programa del navegador (sw.js) hace lo que dice la sección 08: guarda la copia entera
//      o no la guarda, sirve desde la copia sin red y no mezcla versiones. Se ejecuta aquí con
//      un navegador de mentira; en uno de verdad se comprueba con Playwright, fuera de esta tanda.
//   5. La portada enseña el número de versión, que es el mismo que lleva sw.js.

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PROTOTIPO, listar, calcular, comprobar, escribir, preparar, leerElSw, huellaDe, sinRetornos,
  rutasQueNombra, rutasATrozos, textoDeLaVersion,
} from '../herramientas/lista-de-archivos.js';
import { estadoDe, prepararLaCopia } from '../prototipo/ui/copia.js';
import { VERSION_DEL_JUEGO } from '../prototipo/ui/version.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const leer = (ruta) => fs.readFileSync(path.join(RAIZ, ruta), 'utf8');
const ARREGLO = 'Se arregla con:  node apps/matemopolis/herramientas/lista-de-archivos.js';

// =============================================================================================
describe('1. La lista de archivos para jugar sin internet está al día', () => {
  it('prototipo/sw.js nombra los archivos que hay, con la huella que tienen ahora', () => {
    const r = comprobar(RAIZ);
    assert.ok(r.alDia, `la lista NO está al día (versión escrita: ${r.version}):\n  ${r.pegas.join('\n  ')}\n${ARREGLO}\n`);
  });

  it('todos los archivos de la lista existen y ninguno es una herramienta, una prueba o el propio sw.js', () => {
    const escrito = leerElSw(RAIZ);
    assert.ok(escrito.archivos.length >= 30, `la lista solo tiene ${escrito.archivos.length} archivos: ¿se ha leído bien?`);
    for (const { ruta, huella } of escrito.archivos) {
      assert.ok(fs.existsSync(path.join(RAIZ, ruta)), `la lista nombra ${ruta}, que no existe. ${ARREGLO}`);
      assert.match(huella, /^[0-9a-f]{64}$/, `la huella de ${ruta}`);
      assert.ok(!ruta.split('/').some((trozo) => PROTOTIPO.fuera.includes(trozo)), `${ruta} es una herramienta o una prueba`);
      assert.notEqual(ruta, PROTOTIPO.sw, 'el programa de la copia no se guarda a sí mismo: no se enteraría de una versión nueva');
      assert.ok(!ruta.startsWith('..'), `${ruta} está fuera de la carpeta del juego`);
    }
    assert.equal(new Set(escrito.archivos.map((a) => a.ruta)).size, escrito.archivos.length, 'hay un archivo dos veces');
  });
});

// =============================================================================================
describe('2. La herramienta se entera de cada cambio', () => {
  let copia;
  before(() => {
    // Una copia de lo que va al navegador, fuera del repositorio.
    copia = fs.mkdtempSync(path.join(os.tmpdir(), 'matemopolis-lista-'));
    for (const carpeta of ['prototipo', 'sim', 'nucleo', 'actividades', 'datos']) fs.cpSync(path.join(RAIZ, carpeta), path.join(copia, carpeta), { recursive: true });
    escribir(copia); // la copia parte al día, aunque el repositorio no lo esté en este momento
  });
  after(() => { fs.rmSync(copia, { recursive: true, force: true }); });

  const enLaCopia = (ruta) => path.join(copia, ruta);
  const alDia = () => { escribir(copia); assert.deepEqual(comprobar(copia).pegas, []); };

  it('la copia, recién pasada la herramienta, está al día; y volver a pasarla no cambia nada', () => {
    assert.equal(comprobar(copia).alDia, true);
    const antes = fs.readFileSync(enLaCopia(PROTOTIPO.sw), 'utf8');
    const r = escribir(copia);
    assert.equal(r.cambiado, false, 'pasarla dos veces seguidas no debe escribir nada');
    assert.equal(fs.readFileSync(enLaCopia(PROTOTIPO.sw), 'utf8'), antes);
  });

  it('si alguien añade un archivo y no pasa la herramienta, falla y dice cuál; al pasarla, sube el número', () => {
    alDia();
    const antes = leerElSw(copia);
    fs.writeFileSync(enLaCopia('prototipo/ui/pantalla-nueva.js'), 'export const NUEVA = 1;\n');
    const r = comprobar(copia);
    assert.equal(r.alDia, false);
    assert.deepEqual(r.pegas, ['falta en la lista: prototipo/ui/pantalla-nueva.js']);
    const escrito = escribir(copia);
    assert.equal(escrito.cambiado, true);
    const despues = leerElSw(copia);
    assert.equal(despues.numero, antes.numero + 1, 'el número de versión sube de uno en uno');
    assert.notEqual(despues.version.split('-')[1], antes.version.split('-')[1], 'la huella de la versión cambia');
    assert.ok(despues.archivos.some((a) => a.ruta === 'prototipo/ui/pantalla-nueva.js'));
    assert.equal(comprobar(copia).alDia, true);
    assert.equal(fs.readFileSync(enLaCopia(PROTOTIPO.version), 'utf8'), textoDeLaVersion(despues.version));
  });

  it('si alguien cambia una letra de un archivo de fuera de la carpeta de la página, también falla', () => {
    alDia();
    const antes = leerElSw(copia);
    fs.appendFileSync(enLaCopia('sim/jornada.js'), '\n// un cambio\n');
    const r = comprobar(copia);
    assert.deepEqual(r.pegas, ['ha cambiado desde que se hizo la lista: sim/jornada.js']);
    fs.appendFileSync(enLaCopia('datos/economia.json'), ' ');
    assert.deepEqual(comprobar(copia).pegas.sort(), ['ha cambiado desde que se hizo la lista: datos/economia.json', 'ha cambiado desde que se hizo la lista: sim/jornada.js']);
    escribir(copia);
    assert.equal(leerElSw(copia).numero, antes.numero + 1);
    assert.equal(comprobar(copia).alDia, true);
  });

  it('si alguien quita un archivo que estaba en la lista, falla y dice que sobra', () => {
    fs.writeFileSync(enLaCopia('prototipo/ui/de-paso.js'), 'export const DE_PASO = 1;\n');
    alDia();
    fs.rmSync(enLaCopia('prototipo/ui/de-paso.js'));
    assert.deepEqual(comprobar(copia).pegas, ['sobra en la lista (ya no existe o ya no se carga): prototipo/ui/de-paso.js']);
    alDia();
  });

  it('un archivo guardado con los saltos de línea de Windows tiene la misma huella', () => {
    alDia();
    const ruta = enLaCopia('prototipo/ui/piezas.js');
    const texto = fs.readFileSync(ruta, 'utf8');
    assert.ok(!texto.includes('\r'));
    fs.writeFileSync(ruta, texto.replace(/\n/g, '\r\n'));
    assert.equal(comprobar(copia).alDia, true, 'solo han cambiado los saltos de línea');
    fs.writeFileSync(ruta, texto);
    assert.equal(huellaDe(Buffer.from('a\r\nb\r\n')), huellaDe(Buffer.from('a\nb\n')));
    assert.notEqual(huellaDe(Buffer.from('a\rb')), huellaDe(Buffer.from('ab')), 'un retorno suelto sí cuenta');
    assert.deepEqual([...sinRetornos(Buffer.from('a\r\n\r\nb\r'))], [...Buffer.from('a\n\nb\r')]);
  });

  it('si alguien toca sw.js o la versión a mano, falla', () => {
    alDia();
    const sw = fs.readFileSync(enLaCopia(PROTOTIPO.sw), 'utf8');
    fs.writeFileSync(enLaCopia(PROTOTIPO.sw), sw.replace("{ cache: 'reload' }", '{}'));
    assert.match(comprobar(copia).pegas.join('\n'), /alguien lo ha tocado a mano/);
    fs.writeFileSync(enLaCopia(PROTOTIPO.sw), sw);
    const version = fs.readFileSync(enLaCopia(PROTOTIPO.version), 'utf8');
    fs.writeFileSync(enLaCopia(PROTOTIPO.version), version.replace(/'p0\.\d+-/, "'p0.999-"));
    assert.match(comprobar(copia).pegas.join('\n'), /no dice la versión/);
    fs.writeFileSync(enLaCopia(PROTOTIPO.version), version);
    assert.equal(comprobar(copia).alDia, true);
  });

  it('un programa que carga algo que no existe, una pieza de Node o una herramienta no deja hacer la lista', () => {
    alDia();
    const ruta = enLaCopia('prototipo/ui/de-prueba.js');
    const casos = [
      ["import { nada } from './no-existe.js';\n", /de-prueba\.js carga «\.\/no-existe\.js», y ese archivo no existe/],
      ["import fs from 'node:fs';\n", /de-prueba\.js carga «node:fs», que no es un archivo del juego/],
      ["import { jugar } from '../herramientas/jugar.js';\n", /de-prueba\.js carga «\.\.\/herramientas\/jugar\.js», que es una herramienta/],
      ["import { x } from '../../../shared/sonido.js';\n", /fuera de la carpeta del juego/],
    ];
    for (const [texto, patron] of casos) {
      fs.writeFileSync(ruta, texto);
      assert.throws(() => listar(copia), patron, texto);
    }
    // Lo mismo, escrito en un comentario o nombrado de pasada, no molesta.
    fs.writeFileSync(ruta, "// import { nada } from './no-existe.js';\nexport const AVISO = 'mira ../herramientas/jugar.js y ./tampoco-existe.js';\nexport const RUTA = './tampoco-existe.js';\n");
    assert.ok(listar(copia).includes('prototipo/ui/de-prueba.js'));
    fs.rmSync(ruta);
    alDia();
  });

  it('lee bien lo que carga cada clase de archivo', () => {
    const rutas = (texto, extension) => rutasQueNombra(texto, extension).filter((r) => r.obligada).map((r) => r.ruta);
    assert.deepEqual(rutas("import { a } from './a.js';\nimport * as b from \"../b.js\";\nimport {\n  c,\n  d,\n} from './c.js';\nexport { e } from './e.js';\nimport './f.js';\n", '.js'), ['./a.js', '../b.js', './c.js', './e.js', './f.js']);
    assert.deepEqual(rutas("// import { a } from './a.js';\n * import { b } from './b.js';\nconst frase = 'el from de antes';\n", '.js'), []);
    const sueltas = rutasQueNombra("const d = new URL('../../datos/economia.json', import.meta.url);\nconst m = await import('./tarde.js');\nconst no = `../datos/${nombre}`;\n", '.js').map((r) => r.ruta);
    assert.deepEqual(sueltas, ['../../datos/economia.json', './tarde.js']);
    assert.deepEqual(rutas('<link rel="stylesheet" href="ui/estilos.css">\n<script type="module" src="ui/arranque.js"></script>\n<a href="#datos">datos</a> <a href="monedas.html?puesto=3#maestro">monedas</a>', '.html'), ['ui/estilos.css', 'ui/arranque.js', 'monedas.html?puesto=3#maestro']);
    assert.deepEqual(rutas("@import 'base.css';\n.a { background: url(../arte/fondo.svg); }\n.b { background: url('data:image/png;base64,AAAA'); }", '.css'), ['../arte/fondo.svg', 'base.css']);
    assert.deepEqual(rutasATrozos('const a = 1;\n  const r = await fetch(new URL(`../../datos/${nombre}`, import.meta.url));\n// fetch(`${x}`) en un comentario\n'), [2]);
  });
});

// =============================================================================================
describe('3. La lista cubre todo lo que las páginas cargan', () => {
  const enLaLista = new Set(leerElSw(RAIZ).archivos.map((a) => a.ruta));

  // Por otro camino que la herramienta: se parte de cada página y se siguen solo los «src», los
  // «href» y los «import», archivo a archivo.
  function loQueCarga(pagina) {
    const vistos = new Set();
    const cola = [pagina];
    while (cola.length > 0) {
      const archivo = cola.pop();
      if (vistos.has(archivo)) continue;
      vistos.add(archivo);
      const texto = leer(archivo);
      const nombradas = archivo.endsWith('.html')
        ? [...texto.matchAll(/(?:src|href)="([^"#?:]+)(?:[?#][^"]*)?"/g)].map((m) => m[1])
        : archivo.endsWith('.js') ? [...texto.matchAll(/^\s*(?:import|export)\b[^'"]*\bfrom\s+'([^']+)'|^\s*\}\s*from\s+'([^']+)'/gm)].map((m) => m[1] ?? m[2]) : [];
      for (const nombrada of nombradas) {
        const destino = path.posix.normalize(path.posix.join(path.posix.dirname(archivo), nombrada));
        if (fs.existsSync(path.join(RAIZ, destino)) && /\.(js|css|html)$/.test(destino)) cola.push(destino);
      }
    }
    return [...vistos];
  }

  const paginas = fs.readdirSync(path.join(RAIZ, PROTOTIPO.carpeta)).filter((n) => n.endsWith('.html')).map((n) => `${PROTOTIPO.carpeta}/${n}`);

  it('hay página del juego y carga el hilo de la jornada, la economía y las formas de responder', () => {
    assert.ok(paginas.includes('prototipo/index.html'));
    const carga = loQueCarga('prototipo/index.html');
    for (const fijo of ['prototipo/ui/arranque.js', 'prototipo/ui/estilos.css', 'prototipo/ui/version.js', 'prototipo/ui/copia.js', 'prototipo/escalones.js', 'sim/jornada.js', 'sim/economia.js', 'nucleo/registro.js', 'actividades/respuestas/teclear-numero.js', 'actividades/visuales/bandejas.js']) {
      assert.ok(carga.includes(fijo), `la prueba no ha llegado a ${fijo}: ¿ha cambiado la manera de cargar?`);
    }
  });

  for (const pagina of paginas) {
    it(`todo lo que carga ${pagina} está en la lista`, () => {
      const faltan = loQueCarga(pagina).filter((archivo) => !enLaLista.has(archivo));
      assert.deepEqual(faltan, [], `sin internet no se abrirían. ${ARREGLO}`);
    });
  }

  it('los datos que piden los programas están en la lista, se pidan como se pidan', () => {
    // Un programa puede montar la ruta a trozos («../../datos/» más el nombre): la herramienta no
    // la sigue. Por eso se mira aquí cada nombre de archivo de datos escrito entre comillas.
    const deDatos = new Set(fs.readdirSync(path.join(RAIZ, 'datos')).filter((n) => n.endsWith('.json')));
    const pedidos = new Set();
    for (const archivo of enLaLista) {
      if (!archivo.endsWith('.js')) continue;
      for (const m of leer(archivo).matchAll(/['"`]([^'"`\s]*\.json)['"`]/g)) {
        const nombre = path.posix.basename(m[1]);
        if (deDatos.has(nombre)) pedidos.add(`datos/${nombre}`);
      }
    }
    for (const fijo of ['datos/economia.json', 'datos/prototipo.json', 'datos/textos-calle-1.json']) assert.ok(pedidos.has(fijo), `la prueba no ha visto que nadie pida ${fijo}`);
    const faltan = [...pedidos].filter((ruta) => !enLaLista.has(ruta));
    assert.deepEqual(faltan, [], 'datos que un programa pide y la lista no trae: escribe su ruta entera, como en prototipo/ui/arranque.js');
  });

  it('el arranque del juego escribe enteras las rutas de sus datos', () => {
    assert.deepEqual(rutasATrozos(leer('prototipo/ui/arranque.js')), []);
    assert.deepEqual(rutasATrozos(leer('prototipo/ui/copia.js')), []);
  });
});

// =============================================================================================
// El programa del navegador, ejecutado aquí con un navegador de mentira: una memoria de copias,
// una red que sirve lo que se le diga y los tres sucesos (instalar, activar y pedir).
// =============================================================================================

const AQUI = 'http://localhost:4321/apps/matemopolis/prototipo/';
const direccionDe = (ruta) => new URL(path.posix.relative(PROTOTIPO.carpeta, ruta), AQUI).href;

function navegadorDeMentira({ red, copias = [], memoriaLlenaTras = Infinity } = {}) {
  const almacen = new Map(copias.map((nombre) => [nombre, new Map()]));
  const oyentes = {};
  const pedidos = [];
  let guardados = 0;
  let reclamado = false;
  const caches = {
    async open(nombre) {
      if (!almacen.has(nombre)) almacen.set(nombre, new Map());
      const copia = almacen.get(nombre);
      return {
        async put(clave, respuesta) {
          guardados += 1;
          if (guardados > memoriaLlenaTras) throw new Error('QuotaExceededError');
          copia.set(String(clave), respuesta);
        },
        async match(clave) {
          const guardada = copia.get(typeof clave === 'string' ? clave : clave.url);
          return guardada ? guardada.clone() : undefined;
        },
      };
    },
    async keys() { return [...almacen.keys()]; },
    async delete(nombre) { return almacen.delete(nombre); },
  };
  const yo = {
    location: { href: `${AQUI}sw.js` },
    addEventListener(tipo, oyente) { oyentes[tipo] = oyente; },
    clients: { async claim() { reclamado = true; } },
  };
  const pedir = async (pedido) => {
    const direccion = typeof pedido === 'string' ? pedido : pedido.url;
    pedidos.push({ direccion, cache: typeof pedido === 'string' ? null : pedido.cache });
    return red(direccion);
  };
  // El programa se ejecuta tal cual está escrito en la carpeta.
  new Function('self', 'caches', 'fetch', leer(PROTOTIPO.sw))(yo, caches, pedir);
  const esperar = async (tipo) => {
    let promesa = null;
    oyentes[tipo]({ waitUntil(p) { promesa = p; } });
    await promesa;
  };
  return {
    almacen, pedidos,
    get reclamado() { return reclamado; },
    instalar: () => esperar('install'),
    activar: () => esperar('activate'),
    /** Pide algo como lo pide una página. Devuelve la respuesta, o null si el programa no se mete. */
    async pedir(direccion, opciones = {}) {
      let promesa = null;
      oyentes.fetch({ request: new Request(direccion, opciones), respondWith(p) { promesa = p; } });
      return promesa === null ? null : promesa;
    },
  };
}

// Una red que sirve los archivos de verdad, con los cambios que se le pidan.
function redDeVerdad(cambios = {}) {
  return async (direccion) => {
    const relativa = decodeURIComponent(new URL(direccion).pathname).replace('/apps/matemopolis/', '');
    if (cambios[relativa] === 404) return new Response('404', { status: 404 });
    const ruta = path.join(RAIZ, relativa);
    if (!fs.existsSync(ruta)) return new Response('404', { status: 404 });
    const bytes = cambios[relativa] !== undefined ? Buffer.from(cambios[relativa]) : fs.readFileSync(ruta);
    return new Response(bytes, { status: 200, headers: { 'Content-Type': 'application/octet-stream', 'X-De-La-Red': 'si' } });
  };
}
const sinRed = async () => { throw new TypeError('Failed to fetch'); };

describe('4. El programa del navegador guarda la copia entera y sirve desde ella', () => {
  const escrito = leerElSw(RAIZ);
  const COPIA = `${PROTOTIPO.prefijo}${escrito.version}`;
  // Estas pruebas instalan el programa con los archivos que hay ahora: solo valen con la lista al día.
  const alDia = comprobar(RAIZ).alDia;
  const siAlDia = { skip: alDia ? false : `la lista no está al día. ${ARREGLO}` };

  it('al instalarse baja todos los archivos de la lista, sin pasar por la memoria del navegador, y los guarda', siAlDia, async () => {
    const n = navegadorDeMentira({ red: redDeVerdad() });
    await n.instalar();
    assert.deepEqual([...n.almacen.keys()], [COPIA]);
    assert.deepEqual([...n.almacen.get(COPIA).keys()].sort(), escrito.archivos.map((a) => direccionDe(a.ruta)).sort());
    assert.equal(n.pedidos.length, escrito.archivos.length);
    assert.ok(n.pedidos.every((p) => p.cache === 'reload'), 'cada archivo se pide de nuevo a la red');
  });

  it('sin red, cada archivo sale de la copia, idéntico y con su tipo; y la carpeta es la portada', siAlDia, async () => {
    const n = navegadorDeMentira({ red: redDeVerdad() });
    await n.instalar();
    await n.activar();
    assert.equal(n.reclamado, true, 'la página que lo instala pasa a servirse de la copia');
    const cortado = navegadorDeMentira({ red: sinRed });
    cortado.almacen.set(COPIA, n.almacen.get(COPIA)); // el mismo ordenador, más tarde y sin red
    for (const { ruta } of escrito.archivos) {
      const respuesta = await cortado.pedir(direccionDe(ruta));
      assert.ok(respuesta, `el programa no sirve ${ruta}`);
      assert.equal(respuesta.status, 200);
      assert.deepEqual(Buffer.from(await respuesta.arrayBuffer()), fs.readFileSync(path.join(RAIZ, ruta)), ruta);
      const tipo = respuesta.headers.get('Content-Type');
      if (ruta.endsWith('.js')) assert.match(tipo, /^text\/javascript/, `${ruta}: un módulo sin su tipo no se carga`);
      if (ruta.endsWith('.json')) assert.match(tipo, /^application\/json/);
      if (ruta.endsWith('.html')) assert.match(tipo, /^text\/html/);
      if (ruta.endsWith('.css')) assert.match(tipo, /^text\/css/);
      assert.equal(respuesta.headers.get('X-De-La-Red'), null, 'se guarda una respuesta limpia');
    }
    const portada = fs.readFileSync(path.join(RAIZ, 'prototipo/index.html'));
    for (const direccion of [AQUI, `${AQUI}index.html`, `${AQUI}?puesto=3`, `${AQUI}#datos`, `${AQUI}index.html?x=1#datos`]) {
      const respuesta = await cortado.pedir(direccion);
      assert.ok(respuesta, direccion);
      assert.deepEqual(Buffer.from(await respuesta.arrayBuffer()), portada, direccion);
    }
    assert.equal(cortado.pedidos.length, 0, 'sin red no se ha pedido nada a la red');
  });

  it('lo que no es del juego no lo toca: va por la red, como siempre', siAlDia, async () => {
    const n = navegadorDeMentira({ red: redDeVerdad() });
    await n.instalar();
    for (const direccion of [`${AQUI}sw.js`, `${AQUI}../datos/arte.json`, `${AQUI}../../la-lupa/index.html`, 'http://localhost:4321/index.html', 'https://ejemplo.invalid/medidor.js']) {
      assert.equal(await n.pedir(direccion), null, `el programa se mete en ${direccion}`);
    }
    assert.equal(await n.pedir(`${AQUI}index.html`, { method: 'POST' }), null, 'solo sirve lo que se pide para leer');
  });

  it('si un archivo llega de otra versión, la copia no se guarda: ni entera ni a medias', siAlDia, async () => {
    const n = navegadorDeMentira({ red: redDeVerdad({ 'sim/jornada.js': '// la jornada de otra versión\n' }) });
    await assert.rejects(n.instalar(), /\.\.\/sim\/jornada\.js no es el de la versión/);
    assert.deepEqual([...n.almacen.keys()], [], 'no queda ninguna copia a medias');
  });

  it('si falta un archivo, tampoco; y la copia de la versión anterior sigue entera', siAlDia, async () => {
    const vieja = `${PROTOTIPO.prefijo}p0.1-aaaaaa`;
    const n = navegadorDeMentira({ red: redDeVerdad({ 'datos/prototipo.json': 404 }), copias: [vieja] });
    n.almacen.get(vieja).set(`${AQUI}index.html`, new Response('la portada de antes'));
    await assert.rejects(n.instalar(), /No llega \.\.\/datos\/prototipo\.json \(404\)/);
    assert.deepEqual([...n.almacen.keys()], [vieja]);
    assert.equal(n.almacen.get(vieja).size, 1);
  });

  it('si la memoria se llena a mitad de guardar, se tira lo guardado a medias', siAlDia, async () => {
    const n = navegadorDeMentira({ red: redDeVerdad(), memoriaLlenaTras: 10 });
    await assert.rejects(n.instalar(), /QuotaExceededError/);
    assert.deepEqual([...n.almacen.keys()], []);
  });

  it('sin red la primera vez, no se instala', siAlDia, async () => {
    const n = navegadorDeMentira({ red: sinRed });
    await assert.rejects(n.instalar(), /Failed to fetch/);
    assert.deepEqual([...n.almacen.keys()], []);
  });

  it('un servidor que manda los saltos de línea de Windows no estropea la huella', siAlDia, async () => {
    const conRetornos = leer('prototipo/ui/piezas.js').replace(/\n/g, '\r\n');
    const n = navegadorDeMentira({ red: redDeVerdad({ 'prototipo/ui/piezas.js': conRetornos }) });
    await n.instalar();
    assert.equal(n.almacen.get(COPIA).size, escrito.archivos.length);
  });

  it('al activarse tira las copias viejas de este juego, y solo las de este juego', siAlDia, async () => {
    const otras = [`${PROTOTIPO.prefijo}p0.1-aaaaaa`, `${PROTOTIPO.prefijo}p0.0-bbbbbb`, 'lalupa-v7', 'matemopolis-otra-cosa'];
    const n = navegadorDeMentira({ red: redDeVerdad(), copias: otras });
    await n.instalar();
    assert.equal(n.almacen.size, 5, 'mientras espera, no tira nada: la versión de antes sigue sirviendo');
    await n.activar();
    assert.deepEqual([...n.almacen.keys()].sort(), [COPIA, 'lalupa-v7', 'matemopolis-otra-cosa'].sort());
  });

  it('si la copia ha perdido un archivo, lo pide a la red en vez de dejar la página en blanco', siAlDia, async () => {
    const n = navegadorDeMentira({ red: redDeVerdad() });
    await n.instalar();
    n.almacen.get(COPIA).delete(`${AQUI}ui/estilos.css`);
    const antes = n.pedidos.length;
    const respuesta = await n.pedir(`${AQUI}ui/estilos.css`);
    assert.equal(respuesta.headers.get('X-De-La-Red'), 'si');
    assert.equal(n.pedidos.length, antes + 1);
  });

  it('una versión nueva nunca se cuela a mitad: el programa no se salta la espera', () => {
    const texto = leer(PROTOTIPO.sw);
    assert.doesNotMatch(texto, /skipWaiting/, 'con skipWaiting una pestaña abierta mezclaría archivos de dos versiones');
    assert.match(texto, /^'use strict';$/m);
    assert.doesNotMatch(texto, /^\s*(import|export)\s/m, 'es un programa clásico: Firefox 115 no carga módulos aquí');
    assert.doesNotMatch(texto, /importScripts/);
  });
});

// =============================================================================================
describe('5. La portada enseña el número de versión, y dice cómo va la copia', () => {
  it('el número de la portada es el de sw.js, y vale para la cabecera del registro', () => {
    const escrito = leerElSw(RAIZ);
    assert.equal(VERSION_DEL_JUEGO, escrito.version, `la portada dice una versión y sw.js otra. ${ARREGLO}`);
    assert.match(VERSION_DEL_JUEGO, /^p0\.[1-9]\d*-[0-9a-f]{6}$/);
    assert.match(VERSION_DEL_JUEGO, /^[A-Za-z0-9._-]{1,40}$/, 'la cabecera del registro no admite espacios');
    assert.ok(escrito.numero >= 2, 'la versión p0.1 fue la que se escribió a mano');
  });

  it('el número sale del contenido: es el principio de la huella de todos los archivos juntos', () => {
    const escrito = leerElSw(RAIZ);
    const debe = preparar(RAIZ, PROTOTIPO, { numero: escrito.numero });
    assert.equal(debe.version, `p0.${escrito.numero}-${calcular(RAIZ).huella.slice(0, 6)}`);
  });

  it('el arranque toma la versión del archivo escrito y la pasa a la portada y al registro', () => {
    const arranque = leer('prototipo/ui/arranque.js');
    assert.match(arranque, /import \{ VERSION_DEL_JUEGO \} from '\.\/version\.js';/);
    assert.doesNotMatch(arranque, /VERSION_DEL_JUEGO\s*=\s*'/, 'la versión no se escribe a mano en el arranque');
    assert.match(arranque, /version_juego: VERSION_DEL_JUEGO/);
    assert.match(arranque, /\bversion: VERSION_DEL_JUEGO/);
    const portada = leer('prototipo/ui/pantalla-portada.js');
    assert.equal([...portada.matchAll(/ctx\.texto\('ui\.portada\.version', \{ n: ctx\.version \}\)/g)].length, 2, 'la entrada y la portada enseñan la versión');
  });

  it('el estado de la copia sale de lo que el navegador tiene registrado', () => {
    assert.equal(estadoDe(null), 'sin-copia');
    assert.equal(estadoDe({ installing: {}, waiting: null, active: null }), 'preparando');
    assert.equal(estadoDe({ installing: null, waiting: {}, active: null }), 'preparando');
    assert.equal(estadoDe({ installing: null, waiting: null, active: {} }), 'lista');
    assert.equal(estadoDe({ installing: {}, waiting: null, active: {} }), 'lista', 'mientras baja la nueva, la de antes sigue valiendo');
    assert.equal(estadoDe({ installing: null, waiting: {}, active: {} }), 'nueva');
    assert.equal(estadoDe({ installing: null, waiting: null, active: null }), 'sin-copia', 'la copia no se pudo bajar entera');
  });

  it('la portada se entera paso a paso: preparando, lista y, si llega otra versión, nueva', async () => {
    const oyentesDe = () => { const lista = []; return { lista, addEventListener: (tipo, f) => lista.push(f) }; };
    const obrero = oyentesDe();
    const delRegistro = oyentesDe();
    const registro = { installing: obrero, waiting: null, active: null, addEventListener: delRegistro.addEventListener };
    let pedido = null;
    const navegador = { serviceWorker: { register: async (direccion, opciones) => { pedido = { direccion: String(direccion), opciones }; return registro; } } };
    const dichos = [];
    await prepararLaCopia((estado) => dichos.push(estado), navegador);
    assert.match(pedido.direccion, /\/prototipo\/sw\.js$/, 'registra el sw.js de la carpeta del prototipo');
    assert.deepEqual(pedido.opciones, { updateViaCache: 'none' });
    assert.deepEqual(dichos, ['preparando']);
    Object.assign(registro, { installing: null, active: obrero });
    obrero.lista.forEach((f) => f());
    assert.deepEqual(dichos, ['preparando', 'lista']);
    const nuevo = oyentesDe();
    registro.installing = nuevo;
    delRegistro.lista.forEach((f) => f());
    assert.deepEqual(dichos, ['preparando', 'lista'], 'mientras baja la nueva no se dice nada');
    Object.assign(registro, { installing: null, waiting: nuevo });
    nuevo.lista.forEach((f) => f());
    assert.deepEqual(dichos, ['preparando', 'lista', 'nueva']);
  });

  it('si el navegador no puede guardar la copia, o no llega entera, la portada lo dice', async () => {
    const dichos = [];
    assert.equal(await prepararLaCopia((estado) => dichos.push(estado), {}), 'sin-copia');
    assert.equal(await prepararLaCopia((estado) => dichos.push(estado), { serviceWorker: { register: async () => { throw new Error('no'); } } }), 'sin-copia');
    assert.deepEqual(dichos, ['sin-copia', 'preparando', 'sin-copia']);
    // La copia empieza a bajar y falla: el navegador la descarta.
    const obrero = { oyentes: [], addEventListener(tipo, f) { this.oyentes.push(f); } };
    const registro = { installing: obrero, waiting: null, active: null, addEventListener() {} };
    const otros = [];
    await prepararLaCopia((estado) => otros.push(estado), { serviceWorker: { register: async () => registro } });
    registro.installing = null;
    obrero.oyentes.forEach((f) => f());
    assert.deepEqual(otros, ['preparando', 'sin-copia']);
  });

  it('los cuatro estados tienen su frase en la portada', () => {
    const portada = leer('prototipo/ui/pantalla-portada.js');
    for (const [estado, clave] of [['preparando', 'ui.copia.preparando'], ['lista', 'ui.copia.lista'], ['nueva', 'ui.copia.nueva'], ['sin-copia', 'ui.copia.sin_copia']]) {
      assert.ok(portada.includes(`'${clave}'`), `falta la frase de «${estado}»`);
      assert.ok(leer('prototipo/ui/textos.js').includes(`'${clave}'`), `falta el texto ${clave}`);
    }
  });
});
