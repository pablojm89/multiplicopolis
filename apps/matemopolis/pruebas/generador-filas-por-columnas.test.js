// Pruebas del generador de «Filas por columnas» (tarea 4 de diseno/09-entrega-0-prototipo.md).
//
// Uso:  node --test apps/matemopolis/pruebas/generador-filas-por-columnas.test.js
//
// Son las nueve exigencias del apartado 5.4 de diseno/08-tecnica.md, con 5 000 semillas por
// escalón y por lugar, más las reglas de la ficha 3.12 de diseno/03-actividades-primera-calle.md
// (los números de cada escalón, cuántos dibujos hay, los dos errores y la cuenta gemela).
// La respuesta se vuelve a calcular aquí leyendo el enunciado como lo lee un niño y contando las
// cosas de una en una: no comparte programa con el generador, que suma filas.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import * as marcar from '../actividades/respuestas/marcar-dibujo.js';
import { prepararBandejas } from '../actividades/visuales/bandejas.js';
import {
  SEMILLAS, cargarGenerador, semillasDeLaTanda, exigenciasDeSiempre, exigirQueSeResponde, exigirEjemploDelMapa,
  exigirLugaresDelMapa, exigirQueSeNiega, exigirGemela, numerosDe, enunciadoDe, responder,
} from './apoyo/exigencias-de-bandejas.js';

const g = await cargarGenerador('multiplicacion/filas-por-columnas.js');
const TANDA = semillasDeLaTanda(SEMILLAS);

// Las palabras que tiene que llevar cada lugar.
const PALABRAS = {
  panaderia: { grupos: 'filas', grupo: 'fila', cosas: 'molletes', llena: 'Llena', pregunta: '¿Cuántos molletes hay?' },
  huerto: { grupos: 'filas', grupo: 'fila', cosas: 'lechugas', llena: 'Planta', pregunta: '¿Cuántas lechugas hay?' },
  // «Lo calculo yo» es un pedido (ronda 4): «Vas a plantar…» y, con bancales tapados, «Cada bancal lleva…».
  mapa: { grupos: 'bancales', grupo: 'bancal', cosas: 'lechugas', llena: 'Vas a plantar', pregunta: '¿Cuántas lechugas pides?' },
};

// Los números de la ficha 3.12: filas y cosas por fila de cada escalón, y cuántos dibujos salen.
const FICHA = {
  1: { filas: [2, 4], porFila: [2, 5], dibujos: 9 },
  2: { filas: [3, 5], porFila: [3, 6], dibujos: 9 },
  3: { filas: [3, 9], porFila: [3, 9], dibujos: 42 },
};

/**
 * Lee el enunciado como lo lee un niño y saca de él lo que dice: cuántas filas, cuántas cosas en
 * cada una o, al revés, cuántas cosas en total. Si el enunciado no tiene una de las formas
 * conocidas, falla: una frase nueva no se cuela sin que alguien la mire.
 */
function leerEnunciado(cuenta) {
  const p = PALABRAS[cuenta.lugar];
  const texto = enunciadoDe(cuenta);
  const un = p.grupo === 'fila' ? 'una fila' : 'un bancal';
  const demas = p.grupo === 'fila' ? 'las demás están tapadas' : 'los demás están tapados';
  const cadaUno = p.grupo === 'fila' ? 'cada una' : 'cada uno';
  const cuantos = p.grupo === 'fila' ? 'Cuántas' : 'Cuántos';
  const formas = [
    { como: 'llenar', patron: new RegExp(`^${p.llena} (\\d+) ${p.grupos} de (\\d+) ${p.cosas}\\. ${escapar(p.pregunta)}$`), saca: (m) => ({ filas: Number(m[1]), porFila: Number(m[2]) }) },
    { como: 'tapadas', patron: new RegExp(`^Se ve ${un} de (\\d+) ${p.cosas}; ${demas}\\. Hay (\\d+) ${p.grupos} iguales\\. ${escapar(p.pregunta)}$`), saca: (m) => ({ filas: Number(m[2]), porFila: Number(m[1]) }) },
    { como: 'tapadas', patron: new RegExp(`^Cada ${p.grupo} lleva (\\d+) ${p.cosas}\\. Hay (\\d+) ${p.grupos} iguales\\. ${escapar(p.pregunta)}$`), saca: (m) => ({ filas: Number(m[2]), porFila: Number(m[1]) }) },
    { como: 'llenas', patron: new RegExp(`^(\\d+) ${p.grupos} con (\\d+) ${p.cosas} ${cadaUno}\\. ${escapar(p.pregunta)}$`), saca: (m) => ({ filas: Number(m[1]), porFila: Number(m[2]) }) },
    { como: 'al-reves', patron: new RegExp(`^(\\d+) ${p.cosas} en ${p.grupos} de (\\d+)\\. ¿${cuantos} ${p.grupos} hay\\?$`), saca: (m) => ({ total: Number(m[1]), porFila: Number(m[2]) }) },
  ];
  for (const { como, patron, saca } of formas) {
    const visto = patron.exec(texto);
    if (visto) return { como, ...saca(visto) };
  }
  assert.fail(`${cuenta.id} (${cuenta.lugar}): no se sabe leer «${texto}»`);
  return null;
}

function escapar(texto) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** El segundo camino: poner las cosas en sus filas y contarlas de una en una. */
function contarDeUnaEnUna(filas, porFila) {
  let cuenta = 0;
  for (let f = 0; f < filas; f += 1) {
    for (let c = 0; c < porFila; c += 1) cuenta += 1;
  }
  return cuenta;
}

/** El segundo camino de «al revés»: ir colocando las cosas de una en una y contar las filas que se llenan. */
function colocarDeUnaEnUna(total, porFila) {
  let filas = 0;
  let enLaFila = 0;
  for (let i = 0; i < total; i += 1) {
    enLaFila += 1;
    if (enLaFila === porFila) {
      filas += 1;
      enLaFila = 0;
    }
  }
  return { filas, sueltas: enLaFila };
}

/** Todo lo que se le exige a una cuenta de esta destreza. Devuelve sus números, leídos del enunciado. */
function exigirCuenta(cuenta, pedido) {
  const etiqueta = exigenciasDeSiempre(g, cuenta, pedido);
  const leido = leerEnunciado(cuenta);
  const p = PALABRAS[cuenta.lugar];

  // Exigencia 2: la solución, por un segundo camino que no comparte programa con el generador.
  let filas;
  let porFila;
  let total;
  if (leido.como === 'al-reves') {
    ({ total, porFila } = leido);
    const colocadas = colocarDeUnaEnUna(total, porFila);
    assert.equal(colocadas.sueltas, 0, `${etiqueta}: al revés tiene que salir justo`);
    filas = colocadas.filas;
    assert.deepEqual(cuenta.solucion, { filas }, `${etiqueta}: la solución no es la que sale colocando de una en una`);
    assert.equal(cuenta.variante, 'al-reves');
  } else {
    ({ filas, porFila } = leido);
    total = contarDeUnaEnUna(filas, porFila);
    assert.equal(total, contarDeUnaEnUna(porFila, filas), `${etiqueta}: girando la bandeja sale otro número`);
    const esperada = leido.como === 'tapadas' ? { total } : { filas, total };
    assert.deepEqual(cuenta.solucion, esperada, `${etiqueta}: la solución no es la que sale contando de una en una`);
    assert.notEqual(cuenta.variante, 'al-reves');
  }
  assert.deepEqual(cuenta.datos, { filas, porFila, total }, `${etiqueta}: los datos no son los del enunciado`);

  // Los números de la ficha 3.12.
  const ficha = FICHA[cuenta.escalon];
  assert.ok(filas >= ficha.filas[0] && filas <= ficha.filas[1], `${etiqueta}: ${filas} filas no son del escalón ${cuenta.escalon}`);
  assert.ok(porFila >= ficha.porFila[0] && porFila <= ficha.porFila[1], `${etiqueta}: ${porFila} por fila no son del escalón ${cuenta.escalon}`);
  assert.notEqual(filas, porFila, `${etiqueta}: hay tantas filas como cosas en cada fila`);
  if (cuenta.variante === 'tal-cual') assert.ok(filas < porFila, `${etiqueta}: «tal cual» lleva menos filas que cosas por fila`);
  if (cuenta.variante === 'girada') assert.ok(filas > porFila, `${etiqueta}: «girada» lleva más filas que cosas por fila`);

  // Cómo se responde y qué se dibuja en cada escalón.
  const casillas = cuenta.responder.casillas;
  if (leido.como === 'llenar') {
    assert.ok(cuenta.escalon === 1 && !cuenta.sinContar, `${etiqueta}: solo se llenan filas en el escalón 1 y contando`);
    assert.equal(cuenta.responder.forma, 'marcar-dibujo');
    assert.deepEqual(casillas, [{ id: 'filas', unidad: p.grupos, origen: 'dibujo' }, { id: 'total', unidad: p.cosas, origen: 'teclado' }]);
    assert.deepEqual(cuenta.dibujo, { tipo: 'bandejas', modo: 'llenar', nombre: p.grupos, cosas: p.cosas, cabe: porFila, grupos: filas, contables: true });
    // Se ofrecen más filas de las que hacen falta: el dibujo no da la respuesta.
    assert.equal(marcar.partesDe(cuenta).dibujo.ofrecidas, filas + 2, `${etiqueta}: no se ofrecen dos filas de más`);
  } else if (leido.como === 'llenas') {
    assert.equal(cuenta.escalon, 2, `${etiqueta}: la suma y la multiplicación son del escalón 2`);
    assert.equal(cuenta.responder.forma, 'teclear-numero');
    assert.deepEqual(casillas, [{ id: 'filas', rotulo: 'la cuenta', unidad: `× ${porFila} =` }, { id: 'total', rotulo: 'son', unidad: p.cosas }]);
    assert.deepEqual(cuenta.dibujo, { tipo: 'bandejas', modo: 'contar', nombre: p.grupos, cosas: p.cosas, cabe: porFila, grupos: filas, contables: !cuenta.sinContar });
    // La suma escrita debajo del dibujo: tantos sumandos como filas, todos iguales.
    const sumandos = cuenta.texto.suma.split(' + ').map(Number);
    assert.deepEqual(sumandos, Array(filas).fill(porFila), `${etiqueta}: la suma escrita no es la del dibujo`);
    assert.equal(sumandos.reduce((a, b) => a + b, 0), total);
  } else if (leido.como === 'tapadas') {
    assert.ok(cuenta.escalon === 3 || (cuenta.escalon === 1 && cuenta.sinContar), `${etiqueta}: las filas tapadas son del escalón 3`);
    assert.equal(cuenta.responder.forma, 'teclear-numero');
    assert.deepEqual(casillas, [{ id: 'total', unidad: p.cosas }]);
    assert.deepEqual(cuenta.dibujo, { tipo: 'bandejas', modo: 'contar', nombre: p.grupos, cosas: p.cosas, cabe: porFila, grupos: filas, contables: false });
  } else {
    assert.equal(cuenta.responder.forma, 'teclear-numero');
    assert.deepEqual(casillas, [{ id: 'filas', unidad: p.grupos }]);
    assert.equal(cuenta.dibujo, null, `${etiqueta}: al revés no puede haber un cartel que diga las filas`);
  }
  if (leido.como !== 'llenas') assert.equal(cuenta.texto.suma, undefined, `${etiqueta}: la suma escrita es solo del escalón 2`);
  // «sinContar»: el dibujo no deja contar la respuesta.
  if (cuenta.sinContar && cuenta.dibujo) assert.equal(prepararBandejas(cuenta.dibujo).tapadas, true, `${etiqueta}: se pidió sin contar y el dibujo deja contar`);
  if (cuenta.escalon === 3 && cuenta.dibujo) assert.equal(prepararBandejas(cuenta.dibujo).tapadas, true, `${etiqueta}: en el escalón 3 las filas van tapadas`);

  // Los dos errores de la ficha, con su fórmula.
  const [primero, segundo] = cuenta.errores;
  assert.equal(cuenta.errores.length, 2, `${etiqueta}: la ficha trae dos errores`);
  const laQueDelata = leido.como === 'al-reves' ? 'filas' : 'total';
  if (leido.como === 'al-reves') {
    assert.equal(primero.codigo, 'quita-una-sola-fila');
    assert.equal(primero.respuesta.filas, total - porFila);
    assert.equal(segundo.codigo, 'una-fila-de-mas-o-de-menos');
    assert.equal(segundo.respuesta.filas, filas + 1);
    assert.deepEqual(numerosDe(primero.pista), [porFila, porFila]);
    assert.deepEqual(numerosDe(segundo.pista), [porFila, porFila, total]);
  } else {
    assert.equal(primero.codigo, 'junta-los-dos-numeros');
    assert.equal(primero.respuesta.total, filas + porFila);
    assert.equal(segundo.codigo, 'una-fila-de-mas-o-de-menos');
    assert.equal(segundo.respuesta.total, contarDeUnaEnUna(filas + 1, porFila));
    if ('filas' in cuenta.solucion) {
      assert.equal(primero.respuesta.filas, filas);
      assert.equal(segundo.respuesta.filas, filas + 1);
    }
    assert.equal(primero.pista, `No son ${filas} ${p.cosas} y ${porFila} más. Son ${filas} ${p.grupos}, y en cada ${p.grupo === 'fila' ? 'una' : 'uno'} hay ${porFila}.`);
    // La pista del error no nombra el cartel: cuando se lee, el dibujo ya está destapado y no lo hay.
    assert.doesNotMatch(segundo.pista, /cartel/, `${etiqueta}: la pista habla de un cartel que ya no se ve`);
  }
  // «Una fila de más o de menos» se reconoce con los dos números; y la casilla que no delata no estorba.
  const buena = cuenta.solucion[laQueDelata];
  const deMenos = leido.como === 'al-reves' ? filas - 1 : contarDeUnaEnUna(filas - 1, porFila);
  const dicha = (valor) => ({ ...cuenta.solucion, [laQueDelata]: valor });
  const reconocida = g.reconocerError(cuenta, dicha(deMenos));
  assert.ok(reconocida, `${etiqueta}: no reconoce la fila de menos`);
  // Si los dos errores dan el mismo número, manda el primero de la ficha.
  assert.equal(reconocida.codigo, deMenos === primero.respuesta[laQueDelata] ? primero.codigo : 'una-fila-de-mas-o-de-menos', etiqueta);
  const conocidos = [buena, primero.respuesta[laQueDelata], segundo.respuesta[laQueDelata], deMenos];
  for (const otro of [buena + 2, buena + 3, buena + 11, 0]) {
    if (!conocidos.includes(otro)) assert.equal(g.reconocerError(cuenta, dicha(otro)), null, `${etiqueta}: reconoce como error típico el ${otro}`);
  }

  // El problema más pequeño, por el segundo camino: lo que hay en dos filas (en tres, al revés).
  // Con una cuenta de dos filas, «lo que hay en dos» sería la misma cuenta: se mira una sola.
  // Al revés, con tres filas no se pregunta por tres (sería el total, que está en el enunciado):
  // se ponen dos y se dice lo que se lleva; con dos, se pone una y se dice lo que falta.
  const filasDelPequeno = leido.como === 'al-reves' ? (filas <= 3 ? filas - 1 : 3) : filas === 2 ? 1 : 2;
  const esperado = leido.como === 'al-reves' && filas === 3 ? { llevas: contarDeUnaEnUna(2, porFila) }
    : leido.como === 'al-reves' && filas <= 2 ? { faltan: total - contarDeUnaEnUna(1, porFila) }
      : { hay: contarDeUnaEnUna(filasDelPequeno, porFila) };
  assert.deepEqual(cuenta.masPequeno.solucion, esperado, `${etiqueta}: el problema más pequeño no da lo que dice`);
  if (leido.como === 'al-reves') assert.ok(!Object.values(cuenta.masPequeno.solucion).includes(total), `${etiqueta}: el problema más pequeño pide el total, que está escrito en el enunciado`);
  assert.equal(cuenta.masPequeno.unidad, p.cosas);
  if (filasDelPequeno === 1) assert.match(cuenta.masPequeno.texto, /^Mira una? \p{L}+ sol[oa]\. ¿Cuánt[oa]s \p{L}+ hay en (ella|él)\?$/u, etiqueta);
  else assert.ok(numerosDe(cuenta.masPequeno.texto).includes(porFila), `${etiqueta}: el problema más pequeño no usa los datos de la cuenta`);
  assert.ok(filasDelPequeno <= filas, `${etiqueta}: el problema más pequeño es mayor que el entero`);
  // Nunca es la misma cuenta con otras palabras: su respuesta no es la de la cuenta.
  if (leido.como !== 'al-reves') assert.notEqual(cuenta.masPequeno.solucion.hay, total, `${etiqueta}: el problema más pequeño pregunta lo mismo que la cuenta`);
  // Cuando se pregunta el total, dice cómo se pinta el dibujo mientras se responde: así «Ayuda»,
  // pedida sin haber llenado nada, no enseña una bandeja vacía.
  if (leido.como !== 'al-reves') assert.deepEqual(cuenta.masPequeno.dibujo, { llenas: filasDelPequeno }, `${etiqueta}: el problema pequeño no dice cuántas filas se enseñan llenas`);
  if (leido.como === 'al-reves') assert.deepEqual(numerosDe(cuenta.masPequeno.texto), filas <= 3 ? [porFila] : [porFila, contarDeUnaEnUna(2, porFila)]);

  // La comprobación escrita es la suma repetida de esta cuenta.
  assert.ok(cuenta.comprobacion.startsWith(`${Array(filas).fill(porFila).join(' + ')} = ${total}`), `${etiqueta}: la comprobación no es la suma de sus filas`);
  return { filas, porFila, total, como: leido.como };
}

// =====================================================================
describe('Filas por columnas: lo que rodea a «generar»', () => {
  test('exigencia 9: los lugares son los del mapa de destrezas y el archivo es el que dice', () => {
    const formasDelMapa = exigirLugaresDelMapa(g);
    assert.deepEqual([...g.lugares], ['panaderia', 'huerto', 'mapa']);
    assert.deepEqual(formasDelMapa.sort(), ['marcar-dibujo', 'teclear-numero']);
    assert.equal(g.destreza, 'filas-por-columnas');
    assert.ok(Number.isInteger(g.version) && g.version >= 1);
  });

  test('exigencia 9: el ejemplo resuelto coincide con el del mapa, palabra por palabra y número por número', () => {
    exigirEjemploDelMapa(g);
    assert.deepEqual(g.ejemplo(1).solucion, { filas: 3, total: 12 });
    assert.deepEqual(g.ejemplo(2).solucion, { filas: 4, total: 24 });
    assert.deepEqual(g.ejemplo(3).solucion, { total: 35 });
    assert.equal(g.ejemplo(2).texto.suma, '6 + 6 + 6 + 6');
  });

  test('declara sus variantes: una en el escalón 1, una en el 2 y tres en el 3', () => {
    assert.deepEqual(Object.keys(g.variantes), ['1', '2', '3']);
    assert.deepEqual([...g.variantes[3]], ['tal-cual', 'girada', 'al-reves']);
    assert.equal(g.variantes[1].length, 1);
    assert.equal(g.variantes[2].length, 1);
    assert.ok(Object.isFrozen(g.variantes) && Object.isFrozen(g.variantes[3]) && Object.isFrozen(g.lugares) && Object.isFrozen(g.errores));
  });

  test('se niega con un lugar, un escalón, una variante o una semilla que no son suyos', () => {
    exigirQueSeNiega(g);
  });

  test('los dibujos posibles son los de la ficha 3.12: 9, 9 y 42', () => {
    assert.equal(g.cuantosDibujos(1, 'llenar-y-contar'), FICHA[1].dibujos);
    assert.equal(g.cuantosDibujos(2, 'suma-y-multiplicacion'), FICHA[2].dibujos);
    assert.equal(g.cuantosDibujos(3, 'tal-cual') + g.cuantosDibujos(3, 'girada'), FICHA[3].dibujos);
    assert.equal(g.cuantosDibujos(3, 'al-reves'), FICHA[3].dibujos);
  });
});

// =====================================================================
describe(`Filas por columnas: las nueve exigencias, con ${SEMILLAS} semillas por escalón y lugar`, () => {
  const catalogoVisto = new Set();

  for (const escalon of [1, 2, 3]) {
    for (const lugar of g.lugares) {
      test(`escalón ${escalon} en «${lugar}»: misma semilla, solución por otro camino, lectura corta, casillas, errores y variantes`, () => {
        const variantesVistas = new Map();
        const dibujosVistos = new Map(); // por variante
        const numerosPorSemilla = [];
        for (const [i, semilla] of TANDA.entries()) {
          // La mitad de las semillas, con el dibujo tapado. Las variantes se sortean.
          const pedido = { semilla, escalon, variante: null, lugar, sinContar: i % 2 === 1 };
          const cuenta = g.generar(pedido);
          const n = exigirCuenta(cuenta, pedido);
          variantesVistas.set(cuenta.variante, (variantesVistas.get(cuenta.variante) ?? 0) + 1);
          if (!dibujosVistos.has(cuenta.variante)) dibujosVistos.set(cuenta.variante, new Set());
          dibujosVistos.get(cuenta.variante).add(`${n.filas}×${n.porFila}`);
          for (const error of cuenta.errores) catalogoVisto.add(error.codigo);
          numerosPorSemilla.push(n);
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
            exigirCuenta(otra, { semilla: otra.semilla, escalon, variante: cuenta.variante, lugar, sinContar: cuenta.sinContar });
            assert.notEqual(otra.datos.total, cuenta.datos.total, `${cuenta.id}: la gemela da el mismo total`);
          }
        }
        // Exigencia 8: entre todas las semillas salen todas las variantes, y bien repartidas.
        assert.deepEqual([...variantesVistas.keys()].sort(), [...g.variantes[escalon]].sort(), `escalón ${escalon}: no salen todas las variantes`);
        for (const [variante, veces] of variantesVistas) {
          assert.ok(veces >= (SEMILLAS / g.variantes[escalon].length) * 0.8, `la variante «${variante}» sale solo ${veces} veces`);
          // Y dentro de cada variante salen todos los dibujos de la ficha, ni uno más.
          assert.equal(dibujosVistos.get(variante).size, g.cuantosDibujos(escalon, variante), `«${variante}»: no salen todos sus dibujos`);
        }
        const todos = new Set(numerosPorSemilla.filter((n) => n.como !== 'al-reves').map((n) => `${n.filas}×${n.porFila}`));
        assert.equal(todos.size, FICHA[escalon].dibujos, `escalón ${escalon}: salen ${todos.size} dibujos y la ficha dice ${FICHA[escalon].dibujos}`);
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

  test('salen los tres errores del catálogo, y ninguno que no esté', () => {
    assert.deepEqual([...catalogoVisto].sort(), Object.keys(g.errores).sort());
  });
});

// =====================================================================
describe('Filas por columnas: los errores típicos', () => {
  test('los dos errores solo chocan en un dibujo, 4 filas de 2, y ahí manda el primero', () => {
    const choques = [];
    for (const escalon of [1, 2, 3]) {
      const vistos = new Set();
      for (const semilla of TANDA.slice(0, 2000)) {
        const cuenta = g.generar({ semilla, escalon, lugar: 'panaderia' });
        if (cuenta.variante === 'al-reves') continue;
        const { filas, porFila, total } = cuenta.datos;
        const clave = `${filas} de ${porFila}`;
        if (vistos.has(clave)) continue;
        vistos.add(clave);
        const junta = filas + porFila;
        assert.notEqual(junta, total, `${clave}: juntar da la respuesta`);
        assert.notEqual(junta, (filas + 1) * porFila, `${clave}: los dos errores apuntados dan lo mismo`);
        if (junta === (filas - 1) * porFila) {
          choques.push(clave);
          assert.equal(g.reconocerError(cuenta, { ...cuenta.solucion, total: junta }).codigo, 'junta-los-dos-numeros');
        }
      }
    }
    assert.deepEqual(choques, ['4 de 2']);
  });

  test('al revés, ningún error da la respuesta ni los dos dan lo mismo', () => {
    const vistos = new Set();
    for (const semilla of TANDA.slice(0, 3000)) {
      const cuenta = g.generar({ semilla, escalon: 3, variante: 'al-reves', lugar: 'huerto' });
      const { filas, porFila, total } = cuenta.datos;
      vistos.add(`${filas} de ${porFila}`);
      const quita = total - porFila;
      for (const vecino of [filas - 1, filas + 1]) assert.notEqual(quita, vecino, `${total} en filas de ${porFila}: los dos errores chocan`);
      assert.notEqual(quita, filas);
      assert.equal(g.reconocerError(cuenta, { filas: quita }).codigo, 'quita-una-sola-fila');
      assert.equal(g.reconocerError(cuenta, { filas: filas - 1 }).codigo, 'una-fila-de-mas-o-de-menos');
      assert.equal(g.reconocerError(cuenta, { filas: filas + 1 }).codigo, 'una-fila-de-mas-o-de-menos');
    }
    assert.equal(vistos.size, 42);
  });

  test('en el escalón 1 los dos errores se pueden dar tal cual en el dibujo, y lo leído se reconoce', () => {
    for (const lugar of g.lugares) {
      for (const semilla of TANDA.slice(0, 300)) {
        const cuenta = g.generar({ semilla, escalon: 1, lugar });
        for (const error of cuenta.errores) {
          assert.equal(marcar.sePuedeDar(cuenta, error.respuesta), true, `${cuenta.id}: «${error.codigo}» no se puede dar en el dibujo`);
          const leida = marcar.leer(responder(marcar, cuenta, marcar.gestosPara(cuenta, error.respuesta)));
          assert.deepEqual(leida, error.respuesta);
          assert.equal(g.reconocerError(cuenta, leida).codigo, error.codigo);
        }
        // Llenar filas de más (una o dos) o de menos, se teclee el total que se teclee (también
        // el bien contado de lo que se ha llenado), se reconoce como «filas de más o de menos», y
        // la pista dice cuántas son y qué hacer con las que sobran o faltan.
        const f = cuenta.solucion.filas;
        const c = cuenta.datos.porFila;
        for (const [llenadas, total] of [[f + 1, cuenta.solucion.total], [f + 2, (f + 2) * c], [f - 1, (f - 1) * c]]) {
          const dicha = { filas: llenadas, total };
          assert.equal(marcar.corregir(cuenta, dicha).bien, false);
          const reconocido = g.reconocerError(cuenta, dicha);
          assert.equal(reconocido.codigo, 'una-fila-de-mas-o-de-menos', `${cuenta.id}: ${llenadas} filas y ${total}`);
          assert.match(reconocido.pista, new RegExp(`^Son ${f} \\p{L}+, no ${llenadas}\\. ${llenadas > f ? 'Vacía l[ao]s que sobran' : 'Llena l[ao]s que faltan'}\\.$`, 'u'), `${cuenta.id}: «${reconocido.pista}»`);
        }
      }
    }
  });

  test('cuatro cuentas con nombre y apellidos, para leerlas de un vistazo', () => {
    const tapada = g.generar({ semilla: 10, escalon: 3, variante: 'tal-cual', lugar: 'panaderia' });
    assert.equal(enunciadoDe(tapada), 'Se ve una fila de 9 molletes; las demás están tapadas. Hay 7 filas iguales. ¿Cuántos molletes hay?');
    assert.deepEqual(tapada.solucion, { total: 63 });
    assert.equal(tapada.pista, 'Cuenta de 9 en 9, una fila cada vez.');
    assert.equal(tapada.masPequeno.texto, 'Una fila tiene 9. ¿Cuántos hay en dos filas?');
    assert.equal(tapada.errores[1].pista, 'Cuenta las filas señalándolas: una, dos…');

    const reves = g.generar({ semilla: 10, escalon: 3, variante: 'al-reves', lugar: 'mapa' });
    assert.equal(enunciadoDe(reves), '45 lechugas en bancales de 5. ¿Cuántos bancales hay?');
    assert.deepEqual(reves.solucion, { filas: 9 });
    assert.deepEqual(reves.errores.map((e) => e.respuesta.filas), [40, 10]);

    const bancales = g.generar({ semilla: 9, escalon: 2, lugar: 'mapa' });
    assert.equal(enunciadoDe(bancales), '5 bancales con 4 lechugas cada uno. ¿Cuántas lechugas pides?');
    assert.equal(bancales.texto.suma, '4 + 4 + 4 + 4 + 4');
    assert.equal(bancales.errores[0].pista, 'No son 5 lechugas y 4 más. Son 5 bancales, y en cada uno hay 4.');
    assert.equal(bancales.errores[1].pista, 'Cuenta los bancales señalándolos: uno, dos…');

    const llenar = g.generar({ semilla: 8, escalon: 1, lugar: 'huerto' });
    assert.equal(enunciadoDe(llenar), 'Planta 3 filas de 5 lechugas. ¿Cuántas lechugas hay?');
    assert.deepEqual(llenar.solucion, { filas: 3, total: 15 });
  });
});

// =====================================================================
describe('Filas por columnas: la cuenta gemela de la revancha', () => {
  test('todos los dibujos de todos los escalones tienen gemela, sin repetir ningún número', () => {
    let gemelas = 0;
    for (const escalon of [1, 2, 3]) {
      for (const variante of g.variantes[escalon]) {
        const vistos = new Set();
        for (const semilla of TANDA.slice(0, 1500)) {
          const cuenta = g.generar({ semilla, escalon, variante, lugar: 'panaderia', sinContar: semilla % 2 === 0 });
          const clave = `${cuenta.datos.filas}×${cuenta.datos.porFila}×${cuenta.sinContar}`;
          if (vistos.has(clave)) continue;
          vistos.add(clave);
          const otra = exigirGemela(g, cuenta, cuenta.id);
          assert.notEqual(otra.datos.filas, cuenta.datos.filas);
          assert.notEqual(otra.datos.porFila, cuenta.datos.porFila);
          assert.notEqual(otra.datos.total, cuenta.datos.total);
          gemelas += 1;
        }
        assert.equal(vistos.size, g.cuantosDibujos(escalon, variante) * 2, `${escalon}, ${variante}: no se han visto todos los dibujos`);
      }
    }
    assert.equal(gemelas, (9 + 9 + 21 + 21 + 42) * 2);
  });

  test('con otra semilla se puede pedir otra gemela, y una cuenta nunca es gemela de sí misma', () => {
    const cuenta = g.generar({ semilla: 77, escalon: 3, variante: 'tal-cual', lugar: 'huerto' });
    const distintas = new Set();
    for (let semilla = 0; semilla < 40; semilla += 1) {
      const otra = g.gemela(cuenta, semilla);
      assert.equal(g.esGemela(cuenta, otra), true);
      distintas.add(`${otra.datos.filas}×${otra.datos.porFila}`);
    }
    assert.ok(distintas.size >= 4, `solo salen ${distintas.size} gemelas distintas`);
    assert.equal(g.esGemela(cuenta, cuenta), false);
    assert.equal(g.esGemela(cuenta, g.generar({ semilla: 78, escalon: 3, variante: 'girada', lugar: 'huerto' })), false);
  });
});
