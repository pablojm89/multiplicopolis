// Pruebas del catálogo de arte de Matemópolis (datos/arte.json) y de la zona de encargos (arte/).
//
// Uso:  node --test apps/matemopolis/pruebas/arte.test.js      (o, desde apps/matemopolis/:  node --test)
//
// Cinco grupos:
//   1. El inventario del apartado 12.3 del concepto y el catálogo dicen lo mismo, fila a fila.
//   2. El lote 0 trae lo que el apartado 10 del concepto pide que decida el lote de prueba.
//   3. Los textos de encargo se pueden copiar tal cual y no piden nada de lo que el juego dibuja por programa.
//   4. Lo generado (encargo, issue, plantilla) está al día con el catálogo.
//   5. Lo que pasa después del lote 0 (elegir estilo y tono, pedir correcciones), sobre una copia temporal.
//
// No comprueba lo que solo se ve mirando: que un estilo guste, que un personaje caiga bien o que
// una imagen entregada no lleve letras. Eso es la hoja arte/lote-0/REVISION.md.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, existsSync, cpSync, mkdtempSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import path from 'node:path';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const leer = (...trozos) => readFileSync(path.join(raiz, ...trozos), 'utf8');

const arte = JSON.parse(leer('datos', 'arte.json'));
const concepto = leer('diseno', '00-concepto.md');
const imagenes = Object.entries(arte).filter(([id]) => !id.startsWith('_'));
const delLote = (n) => imagenes.filter(([, e]) => e.lote === n).sort((a, b) => a[1].orden - b[1].orden);
const calle = imagenes.filter(([, e]) => e.lote !== 0);
const lote0 = delLote(0);

// La tabla del apartado 12.3: «| Qué se ve | Imágenes |», una fila por grupo y una última con el total.
function inventarioDelConcepto() {
  const inicio = concepto.indexOf('### 12.3');
  const fin = concepto.indexOf('### 12.4');
  assert.ok(inicio > 0 && fin > inicio, 'no se encuentra el apartado 12.3 del concepto');
  const filas = [];
  let total = null;
  let lotePrueba = null;
  for (const linea of concepto.slice(inicio, fin).split('\n')) {
    const celdas = linea.split('|').map((c) => c.trim());
    if (celdas.length < 4 || celdas[1] === 'Qué se ve' || /^-+$/.test(celdas[1])) continue;
    if (celdas[1].includes('Total de la primera calle')) {
      total = Number(celdas[2].match(/\d+/)[0]);
      lotePrueba = Number(celdas[2].match(/las (\d+) del lote de prueba/)[1]);
    } else {
      filas.push({ fila: celdas[1], imagenes: Number(celdas[2]) });
    }
  }
  return { filas, total, lotePrueba };
}

describe('1 · El inventario del apartado 12.3 y el catálogo', () => {
  const inventario = inventarioDelConcepto();

  it('la tabla del concepto se lee entera y suma su propio total', () => {
    assert.equal(inventario.filas.length, 12);
    assert.equal(inventario.filas.reduce((s, f) => s + f.imagenes, 0), inventario.total);
    assert.equal(inventario.total, 47);
  });

  it('cada fila del concepto tiene en el catálogo exactamente las imágenes que dice', () => {
    for (const { fila, imagenes: esperadas } of inventario.filas) {
      const suyas = calle.filter(([, e]) => e.inventario === fila).map(([id]) => id);
      assert.equal(suyas.length, esperadas, `«${fila}»: el concepto dice ${esperadas} y el catálogo tiene ${suyas.length} (${suyas.join(', ')})`);
    }
  });

  it('ninguna imagen de la calle queda fuera de la tabla del concepto', () => {
    const filas = new Set(inventario.filas.map((f) => f.fila));
    const sueltas = calle.filter(([, e]) => !filas.has(e.inventario)).map(([id]) => id);
    assert.deepEqual(sueltas, []);
    assert.equal(calle.length, inventario.total);
  });

  it('el lote de prueba tiene las imágenes que el concepto cuenta aparte', () => {
    assert.equal(lote0.length, inventario.lotePrueba);
    assert.equal(lote0.length, 16);
  });

  it('cada personaje del inventario está en tres gestos y cada lugar en dos aspectos', () => {
    const cuenta = (prefijos) => Object.fromEntries(prefijos.map((p) => [p, calle.filter(([id]) => id.startsWith(p + '-')).length]));
    assert.deepEqual(cuenta(['reme', 'dire', 'apoyo', 'rafa', 'yoli', 'tachon']), { reme: 3, dire: 3, apoyo: 3, rafa: 3, yoli: 3, tachon: 3 });
    for (const lugar of ['conserjeria', 'aula', 'huerto', 'panaderia', 'papeleria', 'colegio']) {
      assert.ok(arte[`${lugar}-n1`] && arte[`${lugar}-n2`], `faltan los dos aspectos de ${lugar}`);
      assert.equal(arte[`${lugar}-n2`].modo, 'edicion', `el nivel 2 de ${lugar} tiene que salir por edición del nivel 1`);
      assert.equal(arte[`${lugar}-n2`].desde, `${lugar}-n1`);
    }
  });

  it('las hojas dicen cuántos elementos llevan: seis, seis, seis, tres posturas de Céntimo y las diez piezas de adornos', () => {
    const celdas = (id) => arte[id].celdas.length;
    assert.equal(celdas('hoja-vecinos-con-mania'), 6);
    assert.equal(celdas('hoja-poblacion'), 6);
    assert.equal(celdas('hoja-delegados'), 6);
    assert.equal(celdas('hoja-centimo'), 3);
    assert.equal(celdas('hoja-obras-pequenas') + celdas('hoja-adornos'), 10);
  });

  it('mientras no haya estilo elegido, la calle está descrita pero sin lanzar', () => {
    if (arte._estilo_elegido !== null) return;
    for (const [id, e] of calle) {
      assert.equal(e.estado, 'pendiente-del-estilo', id);
      assert.equal(e.encargo, null, `${id} no puede tener texto de encargo antes de elegir el estilo`);
      assert.ok(e.descripcion.length > 20, `${id} no tiene descripción`);
      assert.ok(e.uso.length > 10, `${id} no dice dónde se usa`);
    }
    for (const n of ['1', '2']) assert.equal(arte._lotes[n].estado, 'pendiente del estilo');
  });
});

describe('2 · El lote 0 decide lo que pide el apartado 10 del concepto', () => {
  const de = (id) => arte[id];
  const estilos = Object.keys(arte._estilos);

  it('hay tres estilos candidatos: los del concepto, numerados 1, 2 y 3', () => {
    assert.deepEqual(estilos, ['cartulina', 'juguete', 'plana']);
    assert.deepEqual(estilos.map((k) => arte._estilos[k].numero), [1, 2, 3]);
    assert.match(concepto, /Maqueta de cartulina/);
    assert.match(concepto, /Juguete o diorama 3D/);
    assert.match(concepto, /Ilustración plana actual, de contorno grueso y personajes grandes/);
  });

  it('son 10 imágenes en el estilo 1 y 3 más por cada estilo alternativo', () => {
    const porEstilo = Object.fromEntries(estilos.map((k) => [k, lote0.filter(([, e]) => e.estilo === k).length]));
    assert.deepEqual(porEstilo, { cartulina: 10, juguete: 3, plana: 3 });
  });

  it('los tres estilos se comparan con los mismos motivos, descritos con las mismas palabras', () => {
    const motivos = {};
    for (const [id, e] of lote0) if (e.motivo) (motivos[e.motivo] ??= []).push([id, e]);
    assert.deepEqual(Object.keys(motivos).sort(), ['panaderia-n1', 'reme-jarras', 'tachon']);
    for (const [motivo, lista] of Object.entries(motivos)) {
      assert.deepEqual(lista.map(([, e]) => e.estilo).sort(), [...estilos].sort(), `el motivo ${motivo} no está en los tres estilos`);
      assert.equal(new Set(lista.map(([, e]) => e.descripcion)).size, 1, `el motivo ${motivo} no se describe igual en los tres estilos`);
      assert.equal(new Set(lista.map(([, e]) => e.tamano.join('×'))).size, 1);
    }
  });

  it('hay dos tonos de personaje, con el mismo personaje y una frase cada uno', () => {
    const a = de('l0-rafa-tono-a');
    const b = de('l0-rafa-tono-b');
    assert.equal(a.tono, 'a');
    assert.equal(b.tono, 'b');
    assert.ok(a.frase && b.frase && a.frase !== b.frase);
    assert.ok(b.referencias.some((r) => r.archivo === 'l0-rafa-tono-a.png'), 'el tono B tiene que partir del mismo Rafa');
    assert.ok(a.encargo.includes(arte._tonos.a.texto) && b.encargo.includes(arte._tonos.b.texto));
  });

  it('hay una pareja de edificios hechos por separado, para comprobar cámara, escala y base', () => {
    const papeleria = de('l0-papeleria-n1');
    assert.equal(papeleria.modo, 'nueva');
    assert.equal(papeleria.comparar_con, 'l0-panaderia-n1');
    assert.ok(papeleria.referencias.some((r) => r.archivo.endsWith('plantilla-base.png')));
    assert.ok(de('l0-calle'), 'falta el tramo de calle sobre el que se montan los dos');
  });

  it('el nivel 2 sale por edición del nivel 1', () => {
    const n2 = de('l0-panaderia-n2');
    assert.equal(n2.modo, 'edicion');
    assert.equal(n2.desde, 'l0-panaderia-n1');
    assert.match(n2.encargo, /EDICIÓN de la imagen `l0-panaderia-n1\.png`/);
    assert.match(n2.encargo, /CONSERVA EXACTAMENTE: la base de rombo/);
  });

  it('el edificio de muestra lleva toldo y puerta, que es lo que usan el cambio de color y la ola', () => {
    for (const id of ['l0-panaderia-n1', 'l0e2-panaderia-n1', 'l0e3-panaderia-n1', 'l0-papeleria-n1']) {
      assert.match(de(id).descripcion, /toldo recto y liso/);
      assert.match(de(id).descripcion, /fachada derecha, (la|una) puerta/);
    }
  });

  it('hay un personaje en tres gestos, y los dos últimos parten del primero', () => {
    const reme = lote0.filter(([id]) => id.startsWith('l0-reme-'));
    assert.equal(reme.length, 3);
    for (const [id, e] of reme.slice(1)) {
      assert.ok(e.referencias.some((r) => r.archivo === 'l0-reme-jarras.png'), `${id} no usa el primer gesto de referencia`);
    }
  });

  it('hay un dibujo de Tachón con tres frases para enseñárselo a los alumnos', () => {
    assert.equal(de('l0-tachon').frases.length, 3);
    const textos = leer('datos', 'textos-calle-1.json');
    for (const frase of de('l0-tachon').frases) assert.ok(textos.includes(frase), `la frase «${frase}» no está en los textos del juego`);
    for (const frase of [de('l0-rafa-tono-a').frase, de('l0-rafa-tono-b').frase]) assert.ok(textos.includes(frase), `«${frase}» no está en los textos del juego`);
  });

  it('el lote 0 está completo y listo para lanzar', () => {
    for (const [id, e] of lote0) {
      assert.ok(['lista-para-encargar', 'encargada', 'entregada', 'editar', 'repetir', 'aprobada', 'descartada'].includes(e.estado), id);
      assert.ok(e.encargo && e.encargo.length > 500, `${id} no tiene texto completo`);
      assert.ok(e.prueba, `${id} no dice qué comprueba`);
    }
    assert.deepEqual(lote0.map(([, e]) => e.orden), Array.from({ length: 16 }, (_, k) => k + 1));
  });
});

describe('3 · Los textos de encargo', () => {
  const conTexto = imagenes.filter(([, e]) => e.encargo);

  it('cada texto lleva dentro su nombre de archivo, su estilo literal, su formato y lo que nunca debe aparecer', () => {
    for (const [id, e] of conTexto) {
      const estilo = arte._estilos[e.estilo ?? arte._estilo_elegido];
      assert.ok(e.encargo.includes(`\`${id}.png\``), `${id}: falta el nombre del archivo`);
      assert.ok(e.encargo.includes(estilo.texto), `${id}: no lleva el texto exacto de su estilo`);
      assert.ok(e.encargo.includes('NUNCA: ' + arte._nunca), `${id}: faltan las prohibiciones`);
      assert.ok(e.encargo.includes(`${e.tamano[0]} × ${e.tamano[1]} píxeles`), `${id}: falta el tamaño`);
      assert.ok(e.encargo.includes(e.transparente ? arte._vistas.transparente : arte._vistas.opaco), `${id}: falta decir cómo es el fondo`);
      if (e.modo !== 'edicion') assert.ok(e.encargo.includes('MUNDO: ' + arte._estilo), `${id}: falta el mundo común`);
    }
  });

  it('las prohibiciones nombran lo que pide el encargo de Pablo', () => {
    for (const palabra of ['texto', 'letras', 'números', 'marcas', 'logotipos', 'símbolos religiosos', 'personas reales', 'monedas', 'relojes con cifras', 'balanzas', 'cuadrículas', 'gráficos']) {
      assert.ok(arte._nunca.includes(palabra), `las prohibiciones no nombran «${palabra}»`);
    }
  });

  it('ninguna descripción pide algo exacto, que es cosa del programa', () => {
    const exacto = /\b(monedas?|billetes?|balanzas?|cuadrículas?|gráficos?|euros?|céntimos|calendarios?|bandejas? con \d)\b|€/i;
    for (const [id, e] of imagenes) {
      const texto = [e.descripcion, ...(e.celdas ?? [])].join(' ');
      const limpio = texto.replace(/moneda de céntimo/g, '');   // el color del gato, no una moneda dibujada
      assert.ok(!exacto.test(limpio), `${id}: la descripción pide algo que debe dibujar el juego («${limpio.match(exacto)?.[0]}»)`);
      for (const frase of texto.split(/(?<=[.;:])\s+/)) {
        if (/reloj/i.test(frase)) assert.match(frase, /sin cifras/, `${id}: un reloj dibujado tiene que ir sin cifras`);
      }
    }
  });

  it('los nombres de archivo no llevan mayúsculas, tildes, eñes ni espacios', () => {
    for (const [id] of imagenes) assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('las imágenes del lote 0 no se confunden con las del juego', () => {
    for (const [id] of lote0) assert.match(id, /^l0(e[23])?-/);
    for (const [id] of calle) assert.doesNotMatch(id, /^l0/);
    assert.equal(arte._lotes['0'].muestras, true);
  });

  it('solo se piden los tres tamaños que da ChatGPT, y las transparentes son las que deben', () => {
    const tamanos = new Set(['1024×1024', '1536×1024', '1024×1536']);
    for (const [id, e] of imagenes) {
      assert.ok(tamanos.has(e.tamano.join('×')), `${id}: tamaño ${e.tamano.join('×')}`);
      const debeSerTransparente = ['edificio', 'personaje', 'hoja', 'objeto'].includes(e.tipo);
      assert.equal(e.transparente, debeSerTransparente, `${id}: fondo ${e.transparente ? 'transparente' : 'opaco'} en un tipo «${e.tipo}»`);
    }
  });

  it('la base de los edificios tiene las medidas de la guía y la paleta se distingue en gris', () => {
    const b = arte._base;
    assert.deepEqual(b.rombo, [900, 450]);
    assert.deepEqual(b.vertices.delantero, [b.lienzo[0] / 2, b.lienzo[1] - b.margen]);
    assert.deepEqual(b.vertices.izquierdo, [b.margen, b.lienzo[1] - b.margen - b.rombo[1] / 2]);
    assert.deepEqual(b.vertices.derecho, [b.lienzo[0] - b.margen, b.lienzo[1] - b.margen - b.rombo[1] / 2]);
    assert.deepEqual(b.vertices.trasero, [b.lienzo[0] / 2, b.lienzo[1] - b.margen - b.rombo[1]]);
    assert.ok(Math.abs(b.ancla[1] - b.vertices.delantero[1] / b.lienzo[1]) < 0.005);
    assert.equal(b.planta, b.rombo[0] / 5);
    assert.equal(b.puerta, (b.planta * 2) / 3);
    assert.ok(arte._vistas.edificio.includes('900 píxeles de ancho por 450 de alto'));
    // Claridad con la que el filtro gris del navegador deja cada color (grayscale(1)).
    const gris = (hex) => {
      const [r, g, az] = [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16));
      return Math.round(((0.2126 * r + 0.7152 * g + 0.0722 * az) / 255) * 100);
    };
    const grises = arte._paleta.map((c) => {
      assert.equal(c.gris, gris(c.hex), `el gris apuntado de ${c.nombre} no es el calculado`);
      return c.gris;
    }).sort((x, y) => x - y);
    for (let k = 1; k < grises.length; k += 1) {
      assert.ok(grises[k] - grises[k - 1] >= 7, `dos colores de la paleta se confunden en gris (${grises[k - 1]} y ${grises[k]})`);
    }
    const textos = arte._estilo + Object.values(arte._estilos).map((s) => s.texto).join(' ');
    for (const c of arte._paleta) assert.ok(textos.includes(c.hex), `${c.nombre} (${c.hex}) no está en los textos de estilo`);
  });
});

describe('4 · Lo generado está al día', () => {
  it('la herramienta da el catálogo por bueno y los encargos por actualizados', () => {
    const r = spawnSync('python3', [path.join(raiz, 'herramientas', 'encargo_arte.py'), '--comprobar'], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stdout + r.stderr);
  });

  it('el encargo del lote 0 trae las 16 imágenes con su texto completo, copiable', () => {
    const encargo = leer('arte', 'lote-0', 'ENCARGO.md');
    for (const [id, e] of lote0) {
      if (['lista-para-encargar', 'encargada'].includes(e.estado)) {
        assert.ok(encargo.includes('```text\n' + e.encargo + '\n```'), `el texto de ${id} no está tal cual en ENCARGO.md`);
      } else if (e.estado === 'repetir') {
        assert.ok(encargo.includes('```text\n' + e.encargo + '\n\nCORRECCIÓN'), `${id}: falta su recuadro de repetición`);
      } else if (e.estado === 'editar') {
        assert.ok(encargo.includes(`EDICIÓN de la imagen adjunta, \`arte/referencias/para-editar/${id}.png\``), `${id}: falta su recuadro de edición`);
      }
    }
  });

  it('el issue lleva el título con el formato de La Lupa y no está creado', () => {
    const issue = leer('arte', 'lote-0', 'ISSUE.md');
    const pedidas = lote0.filter(([, e]) => ['lista-para-encargar', 'encargada', 'editar', 'repetir'].includes(e.estado)).length;
    assert.ok(issue.includes(`Matemópolis · Lote 0: prueba de estilo (${pedidas} imágenes)`));
    assert.match(issue, /El issue no está creado/);
    if (arte._lotes['0'].issue === null) assert.equal(arte._lotes['0'].estado, 'listo para lanzar');
  });

  it('la hoja de revisión nombra las 16 imágenes del lote 0', () => {
    const revision = leer('arte', 'lote-0', 'REVISION.md');
    for (const [id] of lote0) assert.ok(revision.includes(id), `REVISION.md no nombra ${id}`);
  });

  it('la plantilla de la base existe y mide 1024 × 1024', () => {
    const png = readFileSync(path.join(raiz, 'arte', 'referencias', 'plantilla-base.png'));
    assert.equal(png.toString('latin1', 1, 4), 'PNG');
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], arte._base.lienzo);
  });

  it('están las carpetas de entrega y de referencias, y los documentos de la zona', () => {
    for (const archivo of ['README.md', 'GUIA-DE-ESTILO.md', 'revision.html', 'entrega/LEEME.md', 'referencias/LEEME.md', 'lote-0/ENCARGO.md', 'lote-0/ISSUE.md', 'lote-0/REVISION.md']) {
      assert.ok(existsSync(path.join(raiz, 'arte', archivo)), `falta arte/${archivo}`);
    }
  });

  it('la guía de estilo trae el texto exacto de los tres estilos y las medidas de la base', () => {
    const guia = leer('arte', 'GUIA-DE-ESTILO.md');
    for (const estilo of Object.values(arte._estilos)) assert.ok(guia.includes(estilo.texto), `la guía no trae el texto exacto de «${estilo.nombre}»`);
    assert.ok(guia.includes(arte._nunca), 'la guía no trae las prohibiciones tal cual');
    for (const c of arte._paleta) assert.ok(guia.includes(c.hex), `la guía no trae ${c.hex}`);
    for (const dato of ['900', '450', '(512, 962)', '0,94']) assert.ok(guia.includes(dato), `la guía no trae la medida ${dato}`);
  });
});

describe('5 · Después del lote 0, sobre una copia temporal del juego', () => {
  // Copia lo que usan las herramientas (catálogo, zona de arte y programas) y las ejecuta allí.
  function copia() {
    const dir = mkdtempSync(path.join(tmpdir(), 'matemopolis-arte-'));
    for (const carpeta of ['datos', 'arte', 'herramientas']) cpSync(path.join(raiz, carpeta), path.join(dir, carpeta), { recursive: true });
    return dir;
  }
  const encargoArte = (dir, ...args) => spawnSync('python3', [path.join(dir, 'herramientas', 'encargo_arte.py'), '--raiz', dir, ...args], { encoding: 'utf8' });
  const catalogo = (dir) => JSON.parse(readFileSync(path.join(dir, 'datos', 'arte.json'), 'utf8'));

  it('elegir tono y estilo monta los 47 textos de la calle, con el tono solo donde hay caras', () => {
    const dir = copia();
    try {
      let r = encargoArte(dir, '--elegir-tono', 'b');
      assert.equal(r.status, 0, r.stdout + r.stderr);
      r = encargoArte(dir, '--elegir-estilo', 'plana');
      assert.equal(r.status, 0, r.stdout + r.stderr);
      const despues = catalogo(dir);
      const tonoB = 'TONO: ' + despues._tonos.b.texto;
      const deLaCalle = Object.entries(despues).filter(([id, e]) => !id.startsWith('_') && e.lote !== 0);
      assert.equal(deLaCalle.length, 47);
      for (const [id, e] of deLaCalle) {
        assert.equal(e.estado, 'lista-para-encargar', id);
        assert.ok(e.encargo.includes(despues._estilos.plana.texto), `${id}: no lleva el estilo elegido`);
        const conCara = (e.tipo === 'personaje' || e.vista === 'hoja-figuritas') && !e.sin_tono;
        assert.equal(e.encargo.includes(tonoB), conCara, `${id}: ${conCara ? 'le falta' : 'no debe llevar'} el tono elegido`);
      }
      // Las muestras del lote 0 no cambian: siguen con su estilo y su tono.
      for (const [id, e] of lote0) assert.equal(despues[id].encargo, e.encargo, `${id} ha cambiado al elegir`);
      assert.equal(encargoArte(dir, '--comprobar').status, 0);
      for (const n of [1, 2]) {
        assert.ok(existsSync(path.join(dir, 'arte', `lote-${n}`, 'ENCARGO.md')), `falta el encargo del lote ${n}`);
        assert.match(readFileSync(path.join(dir, 'arte', `lote-${n}`, 'ISSUE.md'), 'utf8'), /Todavía no se puede lanzar/);
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('lo que Pablo manda editar o repetir sale en el encargo con un recuadro propio, listo para pegar', () => {
    const dir = copia();
    try {
      const antes = catalogo(dir);
      Object.assign(antes['l0-reme-lapiz'], { estado: 'editar', ronda: 2, nota_revision: 'Que el lápiz se vea entero.' });
      Object.assign(antes['l0-tachon'], { estado: 'repetir', ronda: 2, nota_revision: 'La pluma, más gorda.' });
      for (const [id, e] of Object.entries(antes)) if (!id.startsWith('_') && e.lote === 0 && !['l0-reme-lapiz', 'l0-tachon'].includes(id)) e.estado = 'entregada';
      writeFileSync(path.join(dir, 'datos', 'arte.json'), JSON.stringify(antes, null, 2) + '\n');
      const r = encargoArte(dir, '0');
      assert.equal(r.status, 0, r.stdout + r.stderr);
      const encargo = readFileSync(path.join(dir, 'arte', 'lote-0', 'ENCARGO.md'), 'utf8');
      const issue = readFileSync(path.join(dir, 'arte', 'lote-0', 'ISSUE.md'), 'utf8');
      assert.match(issue, /Lote 0: prueba de estilo \(2 imágenes\)/);
      const recuadros = [...encargo.matchAll(/```text\n([\s\S]*?)\n```/g)].map((m) => m[1]);
      assert.equal(recuadros.length, 2);
      const [editar, repetir] = recuadros;
      assert.match(editar, /^ARCHIVO: `l0-reme-lapiz\.png`\. Es una EDICIÓN de la imagen adjunta, `arte\/referencias\/para-editar\/l0-reme-lapiz\.png`/);
      assert.match(editar, /CAMBIA SOLO ESTO: Que el lápiz se vea entero\./);
      assert.ok(editar.includes('NUNCA: ' + antes._nunca));
      assert.ok(repetir.startsWith(antes['l0-tachon'].encargo + '\n\nCORRECCIÓN (ronda 2)'));
      assert.ok(repetir.endsWith('La pluma, más gorda.'));
      assert.match(encargo, /- `arte\/referencias\/para-editar\/l0-reme-lapiz\.png`/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
