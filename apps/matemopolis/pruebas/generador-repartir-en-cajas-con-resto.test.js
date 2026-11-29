// Pruebas del generador de «Repartir en cajas y bolsas, con lo que sobra» (tarea 4 de
// diseno/09-entrega-0-prototipo.md).
//
// Uso:  node --test apps/matemopolis/pruebas/generador-repartir-en-cajas-con-resto.test.js
//
// Son las nueve exigencias del apartado 5.4 de diseno/08-tecnica.md, con 5 000 semillas por
// escalón y por lugar, más las reglas de la ficha 3.15 de diseno/03-actividades-primera-calle.md
// (los números de cada escalón, cuántos repartos hay, los errores y la cuenta gemela).
// La respuesta se vuelve a calcular aquí leyendo el enunciado como lo lee un niño y metiendo las
// cosas en las bolsas de una en una: no comparte programa con el generador, que quita bolsas enteras.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import * as marcar from '../actividades/respuestas/marcar-dibujo.js';
import * as teclear from '../actividades/respuestas/teclear-numero.js';
import { repartir } from '../actividades/visuales/bandejas.js';
import {
  SEMILLAS, cargarGenerador, semillasDeLaTanda, exigenciasDeSiempre, exigirQueSeResponde, exigirEjemploDelMapa,
  exigirLugaresDelMapa, exigirQueSeNiega, exigirGemela, numerosDe, enunciadoDe, responder,
} from './apoyo/exigencias-de-bandejas.js';

const g = await cargarGenerador('division/repartir-en-cajas-con-resto.js');
const TANDA = semillasDeLaTanda(SEMILLAS);

// Las palabras que tiene que llevar cada lugar: las de llenar y las de «hacen falta».
const LLENAR = {
  panaderia: { cosas: 'molletes', grupos: 'bolsas', grupo: 'bolsa', verbo: 'puedes vender', noSe: 'no se vende' },
  papeleria: { cosas: 'lápices', grupos: 'cajas', grupo: 'caja', verbo: 'puedes vender', noSe: 'no se vende' },
  mapa: { cosas: 'azulejos', grupos: 'cajas', grupo: 'caja', verbo: 'puedes llevar a la obra', noSe: 'no se lleva' },
};
const HACEN_FALTA = {
  panaderia: { cosas: 'molletes', grupos: 'bolsas', grupo: 'bolsa', cuantos: 'Cuántas', uno: 'una', para: 'para que todos tengan mollete' },
  papeleria: { cosas: 'lápices', grupos: 'cajas', grupo: 'caja', cuantos: 'Cuántas', uno: 'una', para: 'para que todos tengan lápiz' },
  mapa: { cosas: 'asientos', grupos: 'bancos', grupo: 'banco', cuantos: 'Cuántos', uno: 'uno', para: 'para que nadie se quede de pie' },
};

// Los números de la ficha 3.15.
const CABEN = { 1: [2, 3, 4, 5, 6, 10], 2: [2, 3, 4, 5, 6], 3: [2, 3, 4, 5, 6, 10, 12] };
const TOTAL_MAXIMO = 59;

/**
 * Lee el enunciado como lo lee un niño. Las tres preguntas que valen son las de la ficha: no hay
 * otra, y ninguna deja dos lecturas (exigencia 5). Si el enunciado no es de una de las tres, falla.
 */
function leerEnunciado(cuenta) {
  const a = LLENAR[cuenta.lugar];
  const n = HACEN_FALTA[cuenta.lugar];
  const texto = enunciadoDe(cuenta);
  const formas = [
    { como: 'salen-justas', patron: new RegExp(`^(\\d+) ${a.cosas} en ${a.grupos} de (\\d+)\\. ¿Cuántas ${a.grupos} llenas salen\\?$`) },
    { como: 'llenas-y-sobran', patron: new RegExp(`^(\\d+) ${a.cosas} en ${a.grupos} de (\\d+)\\. ¿Cuántas ${a.grupos} llenas ${a.verbo}\\? ¿Cuántos ${a.cosas} sobran\\?$`) },
    { como: 'hacen-falta', patron: new RegExp(`^(\\d+) alumnos y ${n.grupos} de (\\d+) ${n.cosas}\\. ¿${n.cuantos} ${n.grupos} hacen falta ${n.para}\\?$`) },
  ];
  for (const { como, patron } of formas) {
    const visto = patron.exec(texto);
    if (visto) return { como, total: Number(visto[1]), cabe: Number(visto[2]) };
  }
  assert.fail(`${cuenta.id} (${cuenta.lugar}): no se sabe leer «${texto}»`);
  return null;
}

/** El segundo camino de un reparto: meter las cosas de una en una y cerrar cada bolsa cuando se llena. */
function meterDeUnaEnUna(total, cabe) {
  let llenas = 0;
  let enLaBolsa = 0;
  for (let i = 0; i < total; i += 1) {
    enLaBolsa += 1;
    if (enLaBolsa === cabe) {
      llenas += 1;
      enLaBolsa = 0;
    }
  }
  return { llenas, sobran: enLaBolsa };
}

/** El segundo camino de «hacen falta»: sentar a los alumnos de uno en uno y traer otro banco cuando no queda sitio. */
function sentarDeUnoEnUno(alumnos, cabe) {
  let bancos = 0;
  let sitiosLibres = 0;
  for (let i = 0; i < alumnos; i += 1) {
    if (sitiosLibres === 0) {
      bancos += 1;
      sitiosLibres = cabe;
    }
    sitiosLibres -= 1;
  }
  return { bancos, sitiosLibres };
}

/** Todo lo que se le exige a una cuenta de esta destreza. Devuelve sus números, leídos del enunciado. */
function exigirCuenta(cuenta, pedido) {
  const etiqueta = exigenciasDeSiempre(g, cuenta, pedido);
  const leido = leerEnunciado(cuenta);
  const { total, cabe } = leido;
  const metidas = meterDeUnaEnUna(total, cabe);
  const { llenas, sobran } = metidas;
  assert.deepEqual(cuenta.datos, { total, cabe, llenas, sobran }, `${etiqueta}: los datos no son los del enunciado`);
  assert.ok(CABEN[cuenta.escalon === 3 && leido.como === 'llenas-y-sobran' ? 2 : cuenta.escalon].includes(cabe), `${etiqueta}: en el escalón ${cuenta.escalon} no hay grupos de ${cabe}`);
  const casillas = cuenta.responder.casillas;
  const [primero, segundo] = cuenta.errores;

  if (leido.como === 'salen-justas') {
    // Exigencias 2 y 5: el reparto «justo» lo es siempre, y por eso puede preguntar solo las llenas.
    const a = LLENAR[cuenta.lugar];
    assert.equal(sobran, 0, `${etiqueta}: pregunta solo las llenas y sobran ${sobran}`);
    assert.deepEqual(cuenta.solucion, { llenas }, `${etiqueta}: la solución no es la que sale metiendo de una en una`);
    assert.ok(cuenta.escalon === 1 && cuenta.variante === 'exacto');
    assert.ok(llenas >= 2 && llenas <= 6, `${etiqueta}: salen ${llenas} bolsas y la ficha dice de 2 a 6`);
    assert.equal(cuenta.responder.forma, 'marcar-dibujo');
    assert.deepEqual(casillas, [{ id: 'llenas', unidad: a.grupos, origen: 'dibujo' }]);
    assert.deepEqual(cuenta.dibujo, { tipo: 'bandejas', nombre: a.grupos, cosas: a.cosas, cabe, hay: total, contables: !cuenta.sinContar });
    // El error de la ficha: deja una bolsa sin llenar.
    assert.equal(cuenta.errores.length, 1);
    assert.deepEqual({ codigo: primero.codigo, respuesta: primero.respuesta }, { codigo: 'aun-cabe-otra', respuesta: { llenas: llenas - 1 } });
    assert.equal(primero.pista, `Todavía quedan ${a.cosas}: con ellos se llena otra ${a.grupo}.`);
    // El problema más pequeño no dice que el niño haya llenado nada (vale también con «Ayuda»,
    // sin tocar el dibujo): se llena una bolsa y se pregunta lo que queda por meter.
    assert.deepEqual(numerosDe(cuenta.masPequeno.texto), [cabe]);
    assert.deepEqual(cuenta.masPequeno.solucion, { quedan: total - meterDeUnaEnUna(cabe, cabe).llenas * cabe });
    assert.deepEqual(cuenta.masPequeno.dibujo, { llenas: 1 }, `${etiqueta}: el problema pequeño no dice cómo se pinta el dibujo`);
    assert.doesNotMatch(cuenta.masPequeno.texto, /has llenado/i, `${etiqueta}: el problema pequeño afirma algo que el niño no ha hecho`);
    // Y, con lo que el niño ha puesto de verdad, texto y dibujo hablan de lo mismo: para cada
    // respuesta equivocada que se puede dar (de 1 a N − 1 bolsas) y para «Ayuda» (nada puesto),
    // el texto nombra las bolsas que pinta el dibujo y la solución es lo que se ve suelto en él.
    for (const puestas of [null, ...Array.from({ length: llenas - 1 }, (_, i) => i + 1)]) {
      const pequeno = g.masPequenoSegun(cuenta, puestas === null ? null : { llenas: puestas });
      const enElDibujo = repartir({ ...cuenta.dibujo, modo: 'llenar' }, { llenas: pequeno.dibujo.llenas, destapado: true });
      assert.equal(enElDibujo.llenas, pequeno.dibujo.llenas);
      assert.deepEqual(pequeno.solucion, { quedan: enElDibujo.quedan }, `${etiqueta}, con ${puestas} puestas: la solución del problema pequeño no es lo que queda suelto en el dibujo`);
      if (puestas === null) assert.deepEqual(pequeno, cuenta.masPequeno);
      else {
        assert.equal(pequeno.dibujo.llenas, puestas, `${etiqueta}: el dibujo no pinta lo que el niño puso`);
        assert.deepEqual(numerosDe(pequeno.texto), [puestas], `${etiqueta}: «${pequeno.texto}» no habla de las ${puestas} que puso`);
        assert.match(pequeno.texto, new RegExp(`^Has llenado ${puestas} ${puestas === 1 ? a.grupo : a.grupos}\\. `));
      }
    }
    // Una respuesta que no se entiende, o que no es un error, no inventa nada: sale el de la cuenta.
    for (const rara of [{ llenas: 0 }, { llenas: llenas }, { llenas: llenas + 3 }, { llenas: 1.5 }, {}, 'dos']) assert.deepEqual(g.masPequenoSegun(cuenta, rara), cuenta.masPequeno);
    assert.equal(cuenta.comprobacion, `${llenas} × ${cabe} = ${total}`);
  } else if (leido.como === 'llenas-y-sobran') {
    // Exigencias 2 y 5: con dos casillas siempre sobra algo, y lo que sobra no llena otra bolsa.
    const a = LLENAR[cuenta.lugar];
    assert.ok(sobran >= 1 && sobran < cabe, `${etiqueta}: pregunta lo que sobra y sobran ${sobran}`);
    assert.deepEqual(cuenta.solucion, { llenas, sobran }, `${etiqueta}: la solución no es la que sale metiendo de una en una`);
    assert.equal(cuenta.variante, 'llenas-y-sobran');
    assert.ok(llenas >= 2 && llenas <= 9, `${etiqueta}: se llenan ${llenas} y la ficha dice de 2 a 9`);
    assert.ok(total <= TOTAL_MAXIMO, `${etiqueta}: el total pasa de ${TOTAL_MAXIMO}`);
    if (cuenta.escalon === 2) {
      assert.equal(cuenta.responder.forma, 'marcar-dibujo');
      assert.deepEqual(casillas, [{ id: 'llenas', unidad: a.grupos, origen: 'dibujo' }, { id: 'sobran', unidad: a.cosas, origen: 'teclado' }]);
      assert.deepEqual(cuenta.dibujo, { tipo: 'bandejas', nombre: a.grupos, cosas: a.cosas, cabe, hay: total, contables: !cuenta.sinContar });
    } else {
      // En el escalón 3 es la misma pregunta, tecleada y sin dibujo que deje contar.
      assert.equal(cuenta.escalon, 3);
      assert.equal(cuenta.responder.forma, 'teclear-numero');
      assert.deepEqual(casillas, [{ id: 'llenas', unidad: a.grupos }, { id: 'sobran', unidad: a.cosas }]);
      assert.equal(cuenta.dibujo, null);
    }
    // Los dos errores de la ficha: contar la bolsa que no se llena y dejar de sobra lo que llena otra.
    assert.equal(cuenta.errores.length, 2);
    assert.deepEqual({ codigo: primero.codigo, respuesta: primero.respuesta }, { codigo: 'cuenta-la-que-no-se-llena', respuesta: { llenas: llenas + 1, sobran: 0 } });
    assert.deepEqual({ codigo: segundo.codigo, respuesta: segundo.respuesta }, { codigo: 'aun-cabe-otra', respuesta: { llenas: llenas - 1, sobran: sobran + cabe } });
    assert.equal(primero.pista, `La última ${a.grupo} no está llena: esa ${a.noSe}.`);
    assert.equal(segundo.pista, `Con los ${sobran + cabe} que sobran todavía se llena otra ${a.grupo}.`);
    // Se reconocen también cuando no son letra por letra la respuesta apuntada.
    for (const resto of [1, sobran, cabe]) {
      assert.equal(g.reconocerError(cuenta, { llenas: llenas + 1, sobran: resto })?.codigo, 'cuenta-la-que-no-se-llena', `${etiqueta}: no reconoce una bolsa de más con ${resto} de resto`);
    }
    for (let menos = 1; menos <= llenas; menos += 1) {
      const dicha = { llenas: llenas - menos, sobran: sobran + menos * cabe };
      const reconocido = g.reconocerError(cuenta, dicha);
      assert.equal(reconocido?.codigo, 'aun-cabe-otra', `${etiqueta}: no reconoce ${dicha.llenas} llenas y sobran ${dicha.sobran}`);
      assert.deepEqual(numerosDe(reconocido.pista), [dicha.sobran], `${etiqueta}: la pista no dice lo que el niño dejó de sobra`);
    }
    // Lo que no es ninguno de los dos errores no se reconoce.
    assert.equal(g.reconocerError(cuenta, { llenas, sobran: 0 }), null, `${etiqueta}: reconoce como típico olvidarse de lo que sobra`);
    assert.equal(g.reconocerError(cuenta, { llenas: llenas - 1, sobran }), null);
    assert.equal(g.reconocerError(cuenta, { llenas: llenas + 2, sobran: 0 }), null);
    assert.equal(g.reconocerError(cuenta, { llenas, sobran: sobran + 1 }), null);
    // El problema más pequeño: llenar unas pocas bolsas (menos de las que salen, y cinco como
    // mucho) y decir lo que va dentro. No dice las bolsas llenas, que es una de las dos casillas.
    // Con 2 bolsas llenas no se pregunta «¿cuántos van dentro de una?» (lo dice el enunciado):
    // se llena una y se pregunta por lo que queda fuera.
    const pocas = Math.min(5, llenas - 1);
    if (llenas <= 2) {
      assert.match(cuenta.masPequeno.texto, /^Llena una? \p{L}+ de \d+\. ¿Cuánt[oa]s \p{L}+ quedan fuera\?$/u, etiqueta);
      assert.deepEqual(numerosDe(cuenta.masPequeno.texto), [cabe]);
      assert.deepEqual(cuenta.masPequeno.solucion, { quedan: total - cabe });
    } else {
      assert.deepEqual(numerosDe(cuenta.masPequeno.texto), [pocas, cabe]);
      assert.deepEqual(cuenta.masPequeno.solucion, { dentro: meterDeUnaEnUna(pocas * cabe, cabe).llenas * cabe });
    }
    assert.ok(!numerosDe(cuenta.masPequeno.texto).includes(llenas) || llenas === cabe, `${etiqueta}: el problema pequeño dice las ${a.grupos} llenas`);
    if (cuenta.dibujo) assert.deepEqual(cuenta.masPequeno.dibujo, { llenas: pocas });
    assert.equal(cuenta.comprobacion, `${llenas} × ${cabe} + ${sobran} = ${total}`);
  } else {
    // Exigencias 2 y 5: «hacen falta», con la pregunta completa. Con una menos no llega y con esas sí.
    const n = HACEN_FALTA[cuenta.lugar];
    const sentados = sentarDeUnoEnUno(total, cabe);
    const hacenFalta = sentados.bancos;
    assert.deepEqual(cuenta.solucion, { hacenFalta }, `${etiqueta}: la solución no es la que sale sentando de uno en uno`);
    assert.ok((hacenFalta - 1) * cabe < total && hacenFalta * cabe >= total, `${etiqueta}: con una menos llega, o con esas no`);
    assert.equal(cuenta.escalon, 3);
    assert.ok(hacenFalta >= 2 && hacenFalta <= 9, `${etiqueta}: hacen falta ${hacenFalta}`);
    assert.ok(total <= TOTAL_MAXIMO, `${etiqueta}: hay ${total} alumnos`);
    const justo = sentados.sitiosLibres === 0;
    assert.equal(cuenta.variante, justo ? 'sale-justo' : 'hace-falta-una-mas', `${etiqueta}: la variante no dice si sale justo`);
    assert.equal(cuenta.responder.forma, 'teclear-numero');
    assert.deepEqual(casillas, [{ id: 'hacenFalta', unidad: n.grupos }]);
    assert.equal(cuenta.dibujo, null, `${etiqueta}: en el escalón alto no hay dibujo que deje contar`);
    assert.equal(cuenta.errores.length, 1);
    if (justo) {
      assert.deepEqual({ codigo: primero.codigo, respuesta: primero.respuesta }, { codigo: 'una-de-mas', respuesta: { hacenFalta: hacenFalta + 1 } });
      assert.equal(primero.pista, `Has puesto ${hacenFalta + 1}. Mira si con ${n.uno} menos llega para todos.`);
      assert.equal(g.reconocerError(cuenta, { hacenFalta: hacenFalta - 1 }), null);
      assert.equal(cuenta.comprobacion, `${hacenFalta} × ${cabe} = ${total}`);
    } else {
      // El error de la ficha: quedarse con las que se llenan del todo (25 y 12 → 2).
      assert.deepEqual({ codigo: primero.codigo, respuesta: primero.respuesta }, { codigo: 'se-deja-a-alguien-fuera', respuesta: { hacenFalta: llenas } });
      assert.equal(primero.pista, `Con ${llenas} ${llenas === 1 ? n.grupo : n.grupos} hay ${llenas * cabe} ${n.cosas}. ¿Llega para ${total} alumnos?`);
      assert.equal(g.reconocerError(cuenta, { hacenFalta: hacenFalta + 1 }), null);
    }
    // El problema más pequeño: a cuántos no les llega con las que se llenan del todo. Si sale
    // justo, con una menos: con todas, el texto diría la respuesta y se contestaría con un cero.
    const lasDelPequeno = justo ? hacenFalta - 1 : llenas;
    assert.deepEqual(numerosDe(cuenta.masPequeno.texto), [lasDelPequeno, lasDelPequeno * cabe]);
    assert.deepEqual(cuenta.masPequeno.solucion, { faltan: total - lasDelPequeno * cabe });
    assert.ok(cuenta.masPequeno.solucion.faltan > 0, `${etiqueta}: el problema pequeño se contesta con un cero`);
    assert.ok(lasDelPequeno !== hacenFalta, `${etiqueta}: el problema pequeño dice la respuesta`);
    assert.equal(cuenta.masPequeno.unidad, 'alumnos');
  }
  // «sinContar»: el montón es un saco cerrado.
  if (cuenta.dibujo) assert.equal(marcar.partesDe(cuenta).dibujo.tapadas, cuenta.sinContar, `${etiqueta}: el saco no está como se pidió`);
  return { ...leido, llenas, sobran };
}

// =====================================================================
describe('Repartir en cajas, con lo que sobra: lo que rodea a «generar»', () => {
  test('exigencia 9: los lugares son los del mapa de destrezas, menos el Comedor, que es del capítulo 2', () => {
    const formasDelMapa = exigirLugaresDelMapa(g, ['comedor']);
    assert.deepEqual([...g.lugares], ['panaderia', 'papeleria', 'mapa']);
    assert.deepEqual(formasDelMapa.sort(), ['marcar-dibujo', 'teclear-numero']);
    assert.equal(g.destreza, 'repartir-en-cajas-con-resto');
    assert.ok(Number.isInteger(g.version) && g.version >= 1);
  });

  test('exigencia 9: el ejemplo resuelto coincide con el del mapa, palabra por palabra y número por número', () => {
    exigirEjemploDelMapa(g);
    assert.deepEqual(g.ejemplo(1).solucion, { llenas: 4 });
    assert.deepEqual(g.ejemplo(2).solucion, { llenas: 7, sobran: 2 });
    assert.deepEqual(g.ejemplo(3).solucion, { hacenFalta: 3 });
  });

  test('declara sus variantes: una en el escalón 1, una en el 2 y tres en el 3', () => {
    assert.deepEqual(Object.keys(g.variantes), ['1', '2', '3']);
    assert.deepEqual([...g.variantes[1]], ['exacto']);
    assert.deepEqual([...g.variantes[2]], ['llenas-y-sobran']);
    assert.deepEqual([...g.variantes[3]], ['hace-falta-una-mas', 'sale-justo', 'llenas-y-sobran']);
    assert.ok(Object.isFrozen(g.variantes) && Object.isFrozen(g.variantes[3]) && Object.isFrozen(g.lugares) && Object.isFrozen(g.errores));
  });

  test('se niega con un lugar, un escalón, una variante o una semilla que no son suyos', () => {
    exigirQueSeNiega(g);
  });

  test('los repartos posibles: 30 y 120, como en la ficha 3.15; en el escalón 3, 209 de añadir una y 47 justos', () => {
    assert.equal(g.cuantosRepartos(1, 'exacto'), 30);
    assert.equal(g.cuantosRepartos(2, 'llenas-y-sobran'), 120);
    assert.equal(g.cuantosRepartos(3, 'llenas-y-sobran'), 120);
    // La ficha dice 259 (46 justas) sin escribir la regla; con la de este generador son 256 (47 justas).
    assert.equal(g.cuantosRepartos(3, 'hace-falta-una-mas'), 209);
    assert.equal(g.cuantosRepartos(3, 'sale-justo'), 47);
  });
});

// =====================================================================
describe(`Repartir en cajas, con lo que sobra: las nueve exigencias, con ${SEMILLAS} semillas por escalón y lugar`, () => {
  const catalogoVisto = new Set();

  for (const escalon of [1, 2, 3]) {
    for (const lugar of g.lugares) {
      test(`escalón ${escalon} en «${lugar}»: misma semilla, solución por otro camino, lectura corta, sin doble lectura, errores y variantes`, () => {
        const variantesVistas = new Map();
        const repartosVistos = new Map(); // por variante
        for (const [i, semilla] of TANDA.entries()) {
          // La mitad de las semillas, con el saco cerrado. Las variantes se sortean.
          const pedido = { semilla, escalon, variante: null, lugar, sinContar: i % 2 === 1 };
          const cuenta = g.generar(pedido);
          const n = exigirCuenta(cuenta, pedido);
          variantesVistas.set(cuenta.variante, (variantesVistas.get(cuenta.variante) ?? 0) + 1);
          if (!repartosVistos.has(cuenta.variante)) repartosVistos.set(cuenta.variante, new Set());
          repartosVistos.get(cuenta.variante).add(`${n.total} en ${n.cabe}`);
          for (const error of cuenta.errores) catalogoVisto.add(error.codigo);
          // «sinContar» no cambia los números, y el lugar tampoco: solo las palabras.
          if (i % 50 === 0) {
            for (const otroLugar of g.lugares) {
              for (const sinContar of [false, true]) {
                assert.deepEqual(g.generar({ ...pedido, lugar: otroLugar, sinContar }).datos, cuenta.datos, `${cuenta.id}: los números cambian con el lugar o con «sinContar»`);
              }
            }
          }
          // Por las formas de responder de verdad, y con su gemela, una de cada diez.
          if (i % 10 === 0) {
            exigirQueSeResponde(cuenta, cuenta.id);
            const otra = exigirGemela(g, cuenta, cuenta.id);
            const m = exigirCuenta(otra, { semilla: otra.semilla, escalon, variante: cuenta.variante, lugar, sinContar: cuenta.sinContar });
            // Si en la fallada sobraba algo, en la gemela también; y la pregunta es la misma.
            assert.equal(m.como, n.como, `${cuenta.id}: la gemela hace otra pregunta`);
            assert.equal(m.sobran > 0, n.sobran > 0, `${cuenta.id}: en la gemela no sobra como en la primera`);
          }
        }
        // Exigencia 8: entre todas las semillas salen todas las variantes.
        assert.deepEqual([...variantesVistas.keys()].sort(), [...g.variantes[escalon]].sort(), `escalón ${escalon}: no salen todas las variantes`);
        for (const [variante, vistos] of repartosVistos) {
          // De cada variante salen todos sus repartos, ni uno más. Los de «añadir una» son 209 y se
          // sacan unas 3 000 veces: alguno puede no salir, pero casi todos sí.
          const cuantos = g.cuantosRepartos(escalon, variante);
          assert.ok(vistos.size <= cuantos && vistos.size >= cuantos - 1, `«${variante}»: salen ${vistos.size} repartos de ${cuantos}`);
        }
        if (escalon === 3) {
          // «Casi siempre hay que redondear hacia arriba; más o menos una vez de cada cinco sale justo.»
          const parte = (variante) => variantesVistas.get(variante) / SEMILLAS;
          assert.ok(parte('sale-justo') > 0.17 && parte('sale-justo') < 0.23, `sale justo el ${Math.round(parte('sale-justo') * 100)} % de las veces`);
          assert.ok(parte('hace-falta-una-mas') > 0.56 && parte('hace-falta-una-mas') < 0.64);
          assert.ok(parte('llenas-y-sobran') > 0.17 && parte('llenas-y-sobran') < 0.23);
        }
      });
    }
  }

  test('exigencia 8: la variante pedida se respeta, en cada escalón y lugar', () => {
    let cuentas = 0;
    for (const escalon of [1, 2, 3]) {
      for (const lugar of g.lugares) {
        for (const variante of g.variantes[escalon]) {
          for (const semilla of TANDA.slice(0, 600)) {
            const pedido = { semilla, escalon, variante, lugar, sinContar: semilla % 3 === 0 };
            const cuenta = g.generar(pedido);
            assert.equal(cuenta.variante, variante);
            exigirCuenta(cuenta, pedido);
            // Sin pedirla, la misma semilla da la misma cuenta cuando el sorteo cae en esa variante.
            const sorteada = g.generar({ ...pedido, variante: null });
            if (sorteada.variante === variante) assert.deepEqual(sorteada, cuenta);
            cuentas += 1;
          }
        }
      }
    }
    assert.equal(cuentas, 600 * 3 * 5);
  });

  test('salen los cuatro errores del catálogo, y ninguno que no esté', () => {
    assert.deepEqual([...catalogoVisto].sort(), Object.keys(g.errores).sort());
  });
});

// =====================================================================
describe('Repartir en cajas, con lo que sobra: los errores en el dibujo', () => {
  test('con el saco cerrado, los dos errores del escalón 2 se dan tal cual y lo leído se reconoce', () => {
    for (const lugar of g.lugares) {
      for (const semilla of TANDA.slice(0, 300)) {
        const cuenta = g.generar({ semilla, escalon: 2, lugar, sinContar: true });
        for (const error of cuenta.errores) {
          assert.equal(marcar.sePuedeDar(cuenta, error.respuesta), true, `${cuenta.id}: «${error.codigo}» no se puede dar con el saco cerrado`);
          const leida = marcar.leer(responder(marcar, cuenta, marcar.gestosPara(cuenta, error.respuesta)));
          assert.equal(g.reconocerError(cuenta, leida)?.codigo, error.codigo);
        }
      }
    }
  });

  test('con el montón a la vista, contar la bolsa que no se llena se lee «las buenas y no sobra nada»: está mal y no se reconoce', () => {
    // Es un límite conocido: el dibujo no deja dar ese error tal cual, porque la bolsa a medias
    // no cuenta como llena. Lo que se lee sale mal y cae en el problema más pequeño, que pregunta
    // justo por lo que sobra.
    for (const semilla of TANDA.slice(0, 300)) {
      const cuenta = g.generar({ semilla, escalon: 2, lugar: 'panaderia', sinContar: false });
      const [deMas, aunCabe] = cuenta.errores;
      assert.equal(marcar.sePuedeDar(cuenta, deMas.respuesta), false);
      const leida = marcar.leer(responder(marcar, cuenta, marcar.gestosPara(cuenta, deMas.respuesta)));
      assert.deepEqual(leida, { llenas: cuenta.solucion.llenas, sobran: 0 });
      assert.equal(marcar.corregir(cuenta, leida).bien, false);
      assert.equal(g.reconocerError(cuenta, leida), null);
      // Lo que se lee cae en el problema más pequeño, que manda llenar unas pocas y contarlas.
      assert.deepEqual(cuenta.masPequeno.solucion, cuenta.solucion.llenas <= 2 ? { quedan: cuenta.datos.total - cuenta.datos.cabe } : { dentro: Math.min(5, cuenta.solucion.llenas - 1) * cuenta.datos.cabe });
      // El otro error sí se puede dar: se dejan bolsas sin llenar y se teclea todo lo que queda.
      assert.equal(marcar.sePuedeDar(cuenta, aunCabe.respuesta), true);
      // Y tecleando, que es la forma alternativa del mapa, se dan los dos.
      const tecleada = teclear.leer(responder(teclear, cuenta, teclear.gestosPara(cuenta, deMas.respuesta)));
      assert.equal(g.reconocerError(cuenta, tecleada).codigo, 'cuenta-la-que-no-se-llena');
    }
  });

  test('en el escalón 1 se reconoce dejar bolsas sin llenar, con el montón a la vista y con el saco cerrado', () => {
    for (const sinContar of [false, true]) {
      for (const semilla of TANDA.slice(0, 300)) {
        const cuenta = g.generar({ semilla, escalon: 1, lugar: 'papeleria', sinContar });
        for (let llenas = 1; llenas < cuenta.solucion.llenas; llenas += 1) {
          assert.equal(marcar.sePuedeDar(cuenta, { llenas }), true);
          assert.equal(g.reconocerError(cuenta, { llenas }).codigo, 'aun-cabe-otra');
        }
        assert.equal(g.reconocerError(cuenta, { llenas: cuenta.solucion.llenas + 1 }), null);
      }
    }
  });

  test('cuatro cuentas con nombre y apellidos, para leerlas de un vistazo', () => {
    const justo = g.generar({ semilla: 71, escalon: 1, lugar: 'panaderia' });
    assert.equal(enunciadoDe(justo), '12 molletes en bolsas de 2. ¿Cuántas bolsas llenas salen?');
    assert.deepEqual(justo.solucion, { llenas: 6 });
    assert.equal(justo.pista, 'Llena bolsas de 2 hasta que no quede nada.');
    assert.equal(justo.masPequeno.texto, 'Llena una bolsa de 2. ¿Cuántos molletes quedan por meter?');
    assert.deepEqual(justo.masPequeno.solucion, { quedan: 10 });
    // Lo que el niño ha puesto de verdad: llenó 2 de las 6 y pulsó «Listo».
    assert.deepEqual(g.masPequenoSegun(justo, { llenas: 2 }), { texto: 'Has llenado 2 bolsas. ¿Cuántos molletes quedan por meter?', solucion: { quedan: 8 }, unidad: 'molletes', dibujo: { llenas: 2 } });
    assert.equal(g.masPequenoSegun(justo, { llenas: 1 }).texto, 'Has llenado 1 bolsa. ¿Cuántos molletes quedan por meter?');

    // Semilla 356 desde la versión 2 (ronda 4: en el escalón 2 se sortea antes el tamaño de la caja).
    const resto = g.generar({ semilla: 356, escalon: 2, lugar: 'mapa', sinContar: true });
    assert.equal(enunciadoDe(resto), '22 azulejos en cajas de 3. ¿Cuántas cajas llenas puedes llevar a la obra? ¿Cuántos azulejos sobran?');
    assert.deepEqual(resto.solucion, { llenas: 7, sobran: 1 });
    // Con el saco cerrado no se ve cuándo deja de llegar para otra: la pista cuenta a saltos.
    assert.equal(resto.pista, 'Cuenta de 3 en 3 sin pasarte de 22.');
    assert.equal(g.generar({ semilla: 356, escalon: 2, lugar: 'mapa', sinContar: false }).pista, 'Llena cajas de 3 hasta que no llegue para otra.');
    assert.equal(resto.masPequeno.texto, 'Llena 5 cajas de 3. ¿Cuántos azulejos van dentro?');
    assert.deepEqual(resto.masPequeno.solucion, { dentro: 15 });
    assert.equal(resto.errores[0].pista, 'La última caja no está llena: esa no se lleva.');

    const bancos = g.generar({ semilla: 73, escalon: 3, variante: 'hace-falta-una-mas', lugar: 'mapa' });
    assert.equal(enunciadoDe(bancos), '34 alumnos y bancos de 12 asientos. ¿Cuántos bancos hacen falta para que nadie se quede de pie?');
    assert.deepEqual(bancos.solucion, { hacenFalta: 3 });
    assert.equal(bancos.pista, 'Cuenta de 12 en 12 hasta llegar a 34 o pasarte.');
    assert.equal(bancos.errores[0].pista, 'Con 2 bancos hay 24 asientos. ¿Llega para 34 alumnos?');
    assert.equal(bancos.masPequeno.texto, 'En 2 bancos hay 24 asientos. ¿A cuántos alumnos no les llega?');

    const leer = g.generar({ semilla: 73, escalon: 3, variante: 'llenas-y-sobran', lugar: 'papeleria' });
    assert.equal(enunciadoDe(leer), '44 lápices en cajas de 6. ¿Cuántas cajas llenas puedes vender? ¿Cuántos lápices sobran?');
    assert.deepEqual(leer.solucion, { llenas: 7, sobran: 2 });
    assert.equal(leer.pista, 'Cuenta de 6 en 6 sin pasarte de 44.');
  });
});

// =====================================================================
describe('Repartir en cajas, con lo que sobra: la cuenta gemela de la revancha', () => {
  test('todos los repartos de todos los escalones tienen gemela, sin repetir ningún número', () => {
    let gemelas = 0;
    for (const escalon of [1, 2, 3]) {
      for (const variante of g.variantes[escalon]) {
        const vistos = new Set();
        for (let semilla = 0; vistos.size < g.cuantosRepartos(escalon, variante) && semilla < 20000; semilla += 1) {
          const cuenta = g.generar({ semilla, escalon, variante, lugar: 'papeleria', sinContar: semilla % 2 === 0 });
          const clave = `${cuenta.datos.total} en ${cuenta.datos.cabe}`;
          if (vistos.has(clave)) continue;
          vistos.add(clave);
          const otra = exigirGemela(g, cuenta, cuenta.id);
          assert.notEqual(otra.datos.cabe, cuenta.datos.cabe);
          assert.notEqual(otra.datos.total, cuenta.datos.total);
          assert.equal(otra.datos.sobran > 0, cuenta.datos.sobran > 0);
          gemelas += 1;
        }
        assert.equal(vistos.size, g.cuantosRepartos(escalon, variante), `${escalon}, ${variante}: no se han visto todos los repartos`);
      }
    }
    assert.equal(gemelas, 30 + 120 + 209 + 47 + 120);
  });

  test('con otra semilla se puede pedir otra gemela, y una cuenta nunca es gemela de sí misma', () => {
    const cuenta = g.generar({ semilla: 77, escalon: 2, lugar: 'panaderia' });
    const distintas = new Set();
    for (let semilla = 0; semilla < 40; semilla += 1) {
      const otra = g.gemela(cuenta, semilla);
      assert.equal(g.esGemela(cuenta, otra), true);
      distintas.add(`${otra.datos.total} en ${otra.datos.cabe}`);
    }
    assert.ok(distintas.size >= 10, `solo salen ${distintas.size} gemelas distintas`);
    assert.equal(g.esGemela(cuenta, cuenta), false);
    assert.equal(g.esGemela(cuenta, g.generar({ semilla: 78, escalon: 3, variante: 'llenas-y-sobran', lugar: 'panaderia' })), false);
  });
});
