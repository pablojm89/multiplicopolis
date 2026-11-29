// pruebas/bandejas.test.js
// El dibujo de las bandejas (tarea 5 de la entrega 0): recibe datos y devuelve texto SVG.
//   · se compara con copias guardadas en pruebas/copias/bandejas/
//     (para rehacerlas a propósito: ACTUALIZAR_COPIAS=1 node --test pruebas/bandejas.test.js)
//   · con «tapadas» no se puede contar la respuesta
//   · lo que se pulsa mide al menos 64 unidades y el dibujo cabe en su sitio
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  dibujarBandejas, describirBandejas, describirRecipiente, prepararBandejas, repartir, cabeOtra,
  medidasDeBandejas, esMasculino, PULSABLE,
} from '../actividades/visuales/bandejas.js';
import { cuentasDeEjemplo } from './apoyo/cuentas-de-ejemplo.js';

const AQUI = dirname(fileURLToPath(import.meta.url));
const COPIAS = join(AQUI, 'copias', 'bandejas');

const cuantas = (svg, clase) => (svg.match(new RegExp(`class="bj-${clase.replace(/ /g, ' bj-')}"`, 'g')) ?? []).length;
const textos = (svg) => [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
const piezas = (svg) => [...svg.matchAll(/<g class="([^"]*)" data-bandeja="(\d+)"([^>]*)>\n<rect x="([\d.-]+)" y="([\d.-]+)" width="([\d.]+)" height="([\d.]+)"/g)]
  .map((m) => ({ clase: m[1], indice: Number(m[2]), extra: m[3], x: Number(m[4]), y: Number(m[5]), ancho: Number(m[6]), alto: Number(m[7]) }));

/** Comprueba que el texto es un SVG bien cerrado: cada etiqueta que se abre, se cierra. */
function bienCerrado(svg) {
  const pila = [];
  for (const m of svg.matchAll(/<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g)) {
    const [, cierra, nombre, , solo] = m;
    if (solo) continue;
    if (cierra) assert.equal(pila.pop(), nombre, `se cierra <${nombre}> sin haberlo abierto`);
    else pila.push(nombre);
  }
  assert.deepEqual(pila, [], 'quedan etiquetas sin cerrar');
  assert.doesNotMatch(svg, /NaN|undefined|Infinity|null/, 'hay un número o un dato sin calcular');
}

const molletes = (hay, cabe, mas = {}) => ({ tipo: 'bandejas', nombre: 'bolsas', cosas: 'molletes', cabe, hay, contables: true, ...mas });

// Los dibujos que se guardan. Entre todos cubren bandejas, bolsas, cajas y bancales,
// los dos modos, las dos disposiciones, «tapadas» y el error enseñado.
const GUARDADOS = {
  'llenar-bandejas-de-6': [{ tipo: 'bandejas', nombre: 'bandejas', cosas: 'molletes', cabe: 6, hay: 24, contables: true }, { llenas: 2 }, { pulsables: true }],
  'llenar-bolsas-con-resto': [molletes(11, 4), { llenas: 3 }, { pulsables: true }],
  'llenar-saco-cerrado': [molletes(30, 4, { contables: false }), { orden: [0, 5, 2] }, { pulsables: true }],
  'llenar-cajas-sin-nombre-de-cosa': [cuentasDeEjemplo.repartoJusto.dibujo, { llenas: 1 }, { pulsables: true }],
  'llenar-filas': [{ ...cuentasDeEjemplo.filasParaLlenar.dibujo, modo: 'llenar' }, { orden: [0, 2] }, { pulsables: true }],
  'error-saco-abierto': [molletes(30, 4, { contables: false }), { llenas: 8, destapado: true }, {}],
  'contar-bandejas': [{ tipo: 'bandejas', nombre: 'bandejas', cosas: 'molletes', cabe: 6, grupos: 3 }, {}, {}],
  'contar-bancales': [{ tipo: 'bandejas', nombre: 'bancales', cosas: 'lechugas', cabe: 6, grupos: 4 }, {}, {}],
  'contar-filas-tapadas': [cuentasDeEjemplo.filasTapadas.dibujo, {}, {}],
  'contar-filas-destapadas': [cuentasDeEjemplo.filasTapadas.dibujo, { destapado: true }, {}],
  'contar-cajas-tapadas': [{ tipo: 'bandejas', nombre: 'cajas', cosas: 'lápices', cabe: 10, grupos: 7, tapadas: true }, {}, {}],
};

describe('Bandejas: el dibujo es texto y siempre el mismo', () => {
  for (const [nombre, [datos, estado, opciones]] of Object.entries(GUARDADOS)) {
    test(`coincide con la copia guardada: ${nombre}`, () => {
      const svg = dibujarBandejas(datos, estado, opciones);
      const archivo = join(COPIAS, `${nombre}.svg`);
      if (process.env.ACTUALIZAR_COPIAS === '1') {
        mkdirSync(COPIAS, { recursive: true });
        writeFileSync(archivo, svg);
      }
      assert.ok(existsSync(archivo), `Falta la copia ${archivo}. Se crea con ACTUALIZAR_COPIAS=1`);
      assert.equal(svg, readFileSync(archivo, 'utf8'), 'El dibujo ha cambiado. Si es a propósito, rehaz la copia con ACTUALIZAR_COPIAS=1');
    });
  }

  test('con los mismos datos sale el mismo texto, y los datos no se tocan', () => {
    for (const [datos, estado, opciones] of Object.values(GUARDADOS)) {
      const antes = JSON.stringify([datos, estado, opciones]);
      assert.equal(dibujarBandejas(datos, estado, opciones), dibujarBandejas(datos, estado, opciones));
      assert.equal(JSON.stringify([datos, estado, opciones]), antes);
    }
  });

  test('es un SVG bien cerrado, sin números a medio calcular', () => {
    for (const [datos, estado, opciones] of Object.values(GUARDADOS)) {
      const svg = dibujarBandejas(datos, estado, opciones);
      assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
      bienCerrado(svg);
    }
  });

  test('no trae nada de fuera: ni imágenes, ni enlaces, ni programas, ni hojas de estilo', () => {
    for (const [datos, estado, opciones] of Object.values(GUARDADOS)) {
      assert.doesNotMatch(dibujarBandejas(datos, estado, opciones), /<image|<script|href=|url\(|<style|@import/);
    }
  });

  test('dibuja todas las cuentas de ejemplo que traen dibujo', () => {
    for (const [nombre, cuenta] of Object.entries(cuentasDeEjemplo)) {
      if (!cuenta.dibujo) continue;
      bienCerrado(dibujarBandejas(cuenta.dibujo));
      assert.ok(describirBandejas(cuenta.dibujo).length > 10, nombre);
    }
  });
});

describe('Bandejas: de llenar, con el montón a la vista', () => {
  test('no aparece ni desaparece ninguna cosa: montón más bandejas suman siempre lo que hay', () => {
    for (const cabe of [2, 3, 4, 5, 6, 10]) {
      for (let hay = cabe * 2; hay <= Math.min(59, cabe * 9 + cabe - 1); hay += 1) {
        const datos = molletes(hay, cabe);
        const d = prepararBandejas(datos);
        for (let llenas = 0; llenas <= d.ofrecidas; llenas += 1) {
          const svg = dibujarBandejas(datos, { llenas });
          assert.equal(cuantas(svg, 'cosa'), hay, `${hay} en bolsas de ${cabe}, con ${llenas} marcadas`);
        }
      }
    }
  });

  test('se ofrecen dos recipientes más de los que hacen falta', () => {
    assert.equal(prepararBandejas(molletes(24, 6)).ofrecidas, 6); // la maqueta 03: hacen falta 4
    assert.equal(prepararBandejas(molletes(11, 4)).ofrecidas, 5); // 2 llenas, una a medias y dos más
    assert.equal(piezas(dibujarBandejas(molletes(24, 6))).length, 6);
  });

  test('la bolsa que no se llena se ve a medias, con el borde de rayas, y no cuenta como llena', () => {
    const datos = molletes(11, 4);
    const r = repartir(datos, { llenas: 3 });
    assert.deepEqual(r.contenido, [4, 4, 3, 0, 0]);
    assert.equal(r.llenas, 2);
    assert.equal(r.aMedias, 2);
    assert.equal(r.quedan, 0);
    const svg = dibujarBandejas(datos, { llenas: 3 });
    const [, , tercera] = piezas(svg);
    assert.equal(tercera.clase, 'bj-bandeja bj-a-medias');
    assert.match(svg, /data-bandeja="2">\n<rect[^>]*stroke-dasharray/);
    assert.equal(cabeOtra(datos, { llenas: 3 }), false, 'con el montón vacío no se llena otra');
    assert.equal(cabeOtra(datos, { llenas: 2 }), true);
  });

  test('el orden en que se llenan decide cuál se queda a medias', () => {
    const datos = molletes(11, 4);
    assert.deepEqual(repartir(datos, { orden: [4, 0, 1] }).contenido, [4, 3, 0, 0, 4]);
    assert.deepEqual(repartir(datos, { orden: [0, 1] }).contenido, [4, 4, 0, 0, 0]);
  });

  test('sin montón (filas que se plantan) cada clic llena una entera', () => {
    const datos = { tipo: 'bandejas', modo: 'llenar', nombre: 'bancales', cosas: 'lechugas', cabe: 6, grupos: 4 };
    const d = prepararBandejas(datos);
    assert.equal(d.ofrecidas, 6);
    assert.equal(d.disposicion, 'filas');
    const svg = dibujarBandejas(datos, { llenas: 4 });
    assert.equal(cuantas(svg, 'cosa'), 24);
    assert.equal(piezas(svg).length, 6);
  });
});

describe('Bandejas: con «tapadas» no se puede contar la respuesta', () => {
  test('de contar: se ve un solo grupo, y el total no está ni dibujado ni escrito', () => {
    for (const nombre of ['filas', 'bandejas', 'bolsas', 'cajas', 'bancales', 'estantes']) {
      for (let grupos = 2; grupos <= 10; grupos += 1) {
        for (let cabe = 2; cabe <= 10; cabe += 1) {
          const datos = { tipo: 'bandejas', nombre, cosas: 'molletes', cabe, grupos, tapadas: true };
          const svg = dibujarBandejas(datos);
          const total = grupos * cabe;
          assert.equal(cuantas(svg, 'cosa'), cabe, `${grupos} ${nombre} de ${cabe}: se ven ${cuantas(svg, 'cosa')} cosas`);
          assert.equal(cuantas(svg, 'pano'), 1, 'falta el paño');
          // El cartel dice cuántos grupos hay EN TOTAL (contando el que se ve), con esas palabras: en
          // dos renglones si el paño tiene sitio y en uno si es bajo. Y nada más.
          const escrito = textos(svg);
          assert.ok(
            JSON.stringify(escrito) === JSON.stringify(['En total', `${grupos} ${nombre}`]) || JSON.stringify(escrito) === JSON.stringify([`En total: ${grupos} ${nombre}`]),
            `el cartel dice «${escrito.join(' / ')}» y tenía que decir «En total» y «${grupos} ${nombre}»`,
          );
          const numeros = (svg.match(/aria-label="[^"]*"/g) ?? []).join(' ').match(/\d+/g).map(Number);
          if (total !== grupos && total !== cabe) assert.ok(!numeros.includes(total), 'la descripción no puede decir el total');
        }
      }
    }
  });

  test('de contar: el paño mide lo mismo haya debajo lo que haya', () => {
    for (const nombre of ['filas', 'bolsas']) {
      const de = (grupos) => dibujarBandejas({ tipo: 'bandejas', nombre, cosas: 'picos', cabe: 5, grupos, tapadas: true }).replace(/\d+ (filas|bolsas)/g, 'N').replace(/de \d+/g, 'de N');
      assert.equal(de(3), de(9));
      assert.equal(de(2), de(7));
    }
  });

  test('de contar: lo mismo si el generador lo dice con «contables: false»', () => {
    const conTapadas = { tipo: 'bandejas', nombre: 'filas', cosas: 'molletes', cabe: 7, grupos: 5, tapadas: true };
    const sinContar = { tipo: 'bandejas', nombre: 'filas', cosas: 'molletes', cabe: 7, grupos: 5, contables: false };
    assert.equal(dibujarBandejas(sinContar), dibujarBandejas(conTapadas));
    assert.throws(() => prepararBandejas({ ...conTapadas, contables: true }), RangeError);
  });

  test('de llenar: el montón es un saco cerrado con su cartel, y no se ve cuánto queda', () => {
    for (const cabe of [2, 3, 4, 5, 6, 10]) {
      for (let hay = cabe * 2 + 1; hay <= Math.min(59, cabe * 9 + cabe - 1); hay += 1) {
        const datos = molletes(hay, cabe, { contables: false });
        const d = prepararBandejas(datos);
        for (let llenas = 0; llenas <= d.ofrecidas; llenas += 1) {
          const svg = dibujarBandejas(datos, { llenas });
          assert.equal(cuantas(svg, 'saco'), 1);
          assert.equal(cuantas(svg, 'monton'), 0, 'con el saco cerrado no hay montón que contar');
          assert.equal(cuantas(svg, 'cosa'), llenas * cabe, 'cada bolsa pulsada se ve llena: ninguna delata el resto');
          assert.equal(cuantas(svg, 'bandeja a-medias'), 0);
          assert.deepEqual(textos(svg), [String(hay)], 'el único número escrito es el del cartel del saco');
        }
      }
    }
  });

  test('de llenar: el número de bolsas dibujadas no dice cuántas se llenan', () => {
    // Para cada número de bolsas dibujadas tiene que haber, al menos, dos respuestas distintas.
    for (const cabe of [2, 3, 4, 5, 6, 10]) {
      const respuestasPorDibujadas = new Map();
      for (let hay = cabe * 2; hay <= cabe * 9 + cabe - 1; hay += 1) {
        const { ofrecidas } = prepararBandejas(molletes(hay, cabe, { contables: false }));
        if (!respuestasPorDibujadas.has(ofrecidas)) respuestasPorDibujadas.set(ofrecidas, new Set());
        respuestasPorDibujadas.get(ofrecidas).add(Math.floor(hay / cabe));
        assert.ok(ofrecidas >= Math.ceil(hay / cabe) + 2, 'siempre sobran al menos dos');
      }
      for (const [ofrecidas, respuestas] of respuestasPorDibujadas) {
        assert.ok(respuestas.size >= 2, `bolsas de ${cabe}: con ${ofrecidas} dibujadas la respuesta solo puede ser ${[...respuestas]}`);
      }
    }
  });

  test('de llenar: dos sacos con el mismo número de bolsas se dibujan igual, salvo el cartel', () => {
    const de = (hay, llenas) => dibujarBandejas(molletes(hay, 4, { contables: false }), { llenas }, { pulsables: true }).replace(/\d+ molletes/g, 'N molletes').replace(/>\d+<\/text>/, '>N</text>');
    assert.equal(de(13, 3), de(22, 3)); // se llenan 3 o 5 y el dibujo no lo dice
    assert.equal(de(17, 6), de(23, 6));
  });

  test('al enseñar el error se destapa: se abre el saco y se levanta el paño', () => {
    const saco = dibujarBandejas(molletes(11, 4, { contables: false }), { llenas: 3, destapado: true });
    assert.equal(cuantas(saco, 'saco'), 0);
    assert.equal(cuantas(saco, 'cosa'), 11);
    assert.equal(cuantas(saco, 'bandeja a-medias'), 1, 'la bolsa contada de más se ve a medio llenar');
    const pano = dibujarBandejas(cuentasDeEjemplo.filasTapadas.dibujo, { destapado: true });
    assert.equal(cuantas(pano, 'pano'), 0);
    assert.equal(cuantas(pano, 'cosa'), 35);
    assert.deepEqual(textos(pano), ['1', '2', '3', '4', '5'], 'las filas se numeran en el margen, sin el total');
  });
});

describe('Bandejas: lo que se pulsa y lo que cabe', () => {
  const casos = [];
  for (const cabe of [2, 3, 4, 5, 6, 10]) {
    for (const llenas of [2, 5, 9]) {
      for (const sobran of [0, cabe - 1]) {
        if (llenas * cabe + sobran <= 59) casos.push(molletes(llenas * cabe + sobran, cabe));
      }
    }
  }
  for (const grupos of [2, 3, 4]) for (const cabe of [2, 3, 4, 5]) casos.push({ tipo: 'bandejas', modo: 'llenar', nombre: 'filas', cosas: 'molletes', cabe, grupos });

  test('cada recipiente que se pulsa mide al menos 64 unidades de lado y es un botón con nombre', () => {
    for (const datos of casos) {
      for (const tapadas of [false, true]) {
        const svg = dibujarBandejas({ ...datos, contables: !tapadas }, { llenas: 1 }, { pulsables: true });
        const lista = piezas(svg);
        assert.equal(lista.length, prepararBandejas({ ...datos, contables: !tapadas }).ofrecidas);
        for (const p of lista) {
          assert.ok(p.ancho >= PULSABLE && p.alto >= PULSABLE, `recipiente de ${p.ancho} × ${p.alto} con ${JSON.stringify(datos)}`);
          assert.match(p.extra, /role="button" tabindex="0" aria-pressed="(true|false)" aria-label="[^"]+"/);
        }
        assert.match(svg, /role="group"/);
      }
    }
  });

  test('los recipientes no se pisan y dejan sitio entre ellos', () => {
    for (const datos of casos) {
      const lista = piezas(dibujarBandejas(datos, {}, { pulsables: true }));
      for (const a of lista) {
        for (const b of lista) {
          if (a.indice >= b.indice) continue;
          const separados = a.x + a.ancho <= b.x || b.x + b.ancho <= a.x || a.y + a.alto <= b.y || b.y + b.alto <= a.y;
          assert.ok(separados, `los recipientes ${a.indice} y ${b.indice} se pisan con ${JSON.stringify(datos)}`);
        }
      }
    }
  });

  test('con los números de las cinco destrezas el dibujo cabe en su sitio (640 × 400 unidades)', () => {
    for (const datos of casos) {
      for (const tapadas of [false, true]) {
        const m = medidasDeBandejas({ ...datos, contables: !tapadas }, {}, { pulsables: true });
        assert.ok(m.ancho <= 640 && m.alto <= 400, `${m.ancho} × ${m.alto} con ${JSON.stringify(datos)} (tapadas: ${tapadas})`);
      }
    }
    for (let grupos = 2; grupos <= 10; grupos += 1) {
      for (let cabe = 2; cabe <= 10; cabe += 1) {
        for (const nombre of ['filas', 'bandejas']) {
          for (const tapadas of [false, true]) {
            const m = medidasDeBandejas({ tipo: 'bandejas', nombre, cabe, grupos, tapadas });
            assert.ok(m.ancho <= 640 && m.alto <= 400, `${grupos} ${nombre} de ${cabe}: ${m.ancho} × ${m.alto}`);
          }
        }
      }
    }
  });

  test('en un sitio más estrecho se recoloca en vez de salirse', () => {
    const datos = molletes(30, 4);
    const ancho = medidasDeBandejas(datos, {}, { anchoMax: 640 });
    const estrecho = medidasDeBandejas(datos, {}, { anchoMax: 360 });
    assert.ok(estrecho.ancho <= 360);
    assert.ok(ancho.ancho > estrecho.ancho);
    assert.match(dibujarBandejas(datos, {}, { anchoMax: 360 }), /style="width:[\d.]+rem;height:auto;max-width:100%"/);
  });

  test('sin «pulsables» es una imagen con su descripción, y nada se puede enfocar', () => {
    const svg = dibujarBandejas(cuentasDeEjemplo.tablaConBandejas.dibujo);
    assert.match(svg, /role="img" aria-label="2 bandejas con 5 molletes cada una\."/);
    assert.doesNotMatch(svg, /tabindex|role="button"/);
  });
});

describe('Bandejas: las palabras y los datos', () => {
  test('sirve para bandejas, bolsas, cajas y bancales: solo cambian las palabras', () => {
    assert.equal(describirBandejas({ tipo: 'bandejas', nombre: 'bandejas', cosas: 'molletes', cabe: 6, grupos: 3 }), '3 bandejas con 6 molletes cada una.');
    assert.equal(describirBandejas({ tipo: 'bandejas', nombre: 'bancales', cosas: 'lechugas', cabe: 6, grupos: 4 }), '4 bancales con 6 lechugas cada uno.');
    assert.equal(describirBandejas(molletes(11, 4), { llenas: 1 }), 'Quedan 7 molletes por colocar. 1 de 5 bolsas con molletes.');
    assert.equal(describirBandejas(molletes(11, 4), { llenas: 3 }), 'No queda nada por colocar. 3 de 5 bolsas con molletes. La última no se llena.');
    assert.equal(describirBandejas(molletes(11, 4, { contables: false }), { llenas: 3 }), 'Un saco cerrado con 11 molletes. 3 de 8 bolsas con molletes.');
    assert.equal(describirBandejas(cuentasDeEjemplo.repartoJusto.dibujo), 'Quedan 10 por colocar. 0 de 7 cajas con algo dentro.');
    assert.equal(describirBandejas(cuentasDeEjemplo.filasTapadas.dibujo), 'Se ve 1 de 5 filas, con 7 molletes. Lo demás está tapado.');
    assert.equal(describirRecipiente(molletes(11, 4), { llenas: 3 }, 2), 'Bolsas, 3 de 5: con 3 molletes');
    assert.equal(describirRecipiente(molletes(11, 4), { llenas: 3 }, 4), 'Bolsas, 5 de 5: sin llenar');
  });

  test('ninguna frase de las descripciones pasa de doce palabras', () => {
    const frases = [];
    for (const [datos, estado] of Object.values(GUARDADOS)) frases.push(...describirBandejas(datos, estado).split(/(?<=\.)\s+/));
    for (const frase of frases) assert.ok(frase.split(/\s+/).length <= 12, `«${frase}» tiene más de doce palabras`);
  });

  test('sabe si el recipiente es masculino o femenino', () => {
    assert.equal(esMasculino({ nombre: 'bancales' }), true);
    assert.equal(esMasculino({ nombre: 'estantes' }), true);
    assert.equal(esMasculino({ nombre: 'bolsas' }), false);
    assert.equal(esMasculino({ nombre: 'cajas', genero: 'm' }), true);
  });

  test('las filas y los bancales van en una sola tabla; lo demás, suelto', () => {
    assert.equal(prepararBandejas({ tipo: 'bandejas', nombre: 'filas', cabe: 4, grupos: 3 }).disposicion, 'filas');
    assert.equal(prepararBandejas({ tipo: 'bandejas', nombre: 'bancales', cabe: 4, grupos: 3 }).disposicion, 'filas');
    assert.equal(prepararBandejas({ tipo: 'bandejas', nombre: 'bolsas', cabe: 4, grupos: 3 }).disposicion, 'sueltas');
    assert.equal(prepararBandejas({ tipo: 'bandejas', nombre: 'bolsas', cabe: 4, grupos: 3, disposicion: 'filas' }).disposicion, 'filas');
  });

  test('se niega con datos que no son de bandejas, incompletos o que no cuadran', () => {
    assert.throws(() => dibujarBandejas(null), TypeError);
    assert.throws(() => dibujarBandejas({ tipo: 'monedas' }), TypeError);
    assert.throws(() => dibujarBandejas({ tipo: 'bandejas', nombre: 'bolsas', cabe: 4 }), RangeError, 'ni «hay» ni «grupos»');
    assert.throws(() => dibujarBandejas(molletes(11.5, 4)), RangeError);
    assert.throws(() => dibujarBandejas(molletes(11, 0)), RangeError);
    assert.throws(() => dibujarBandejas(molletes(-3, 4)), RangeError);
    assert.throws(() => dibujarBandejas({ tipo: 'bandejas', nombre: 'filas', cabe: 7, grupos: 5, hay: 30 }), RangeError, '5 de 7 no son 30');
    assert.throws(() => dibujarBandejas(molletes(11, 4), { orden: [0, 0] }), RangeError);
    assert.throws(() => dibujarBandejas(molletes(11, 4), { orden: [9] }), RangeError);
    assert.throws(() => dibujarBandejas(molletes(11, 4), { llenas: -1 }), RangeError);
    assert.throws(() => dibujarBandejas({ ...molletes(11, 4), modo: 'pintar' }), RangeError);
  });

  test('los nombres raros no rompen el dibujo', () => {
    const svg = dibujarBandejas({ tipo: 'bandejas', nombre: 'cajas <de> "Yoli" & cía', cosas: 'lápices', cabe: 3, grupos: 2, tapadas: true });
    bienCerrado(svg);
    assert.match(svg, /cajas &lt;de&gt; &quot;Yoli&quot; &amp; cía/);
  });
});
