// Pruebas del generador de «Sumar y restar de cabeza hasta 100» (tarea 4 de diseno/09-entrega-0-prototipo.md).
//
// Uso:  node --test apps/matemopolis/pruebas/generador-sumar-y-restar-de-cabeza-hasta-100.test.js
//       (o, desde apps/matemopolis/:  node --test)
//
// Las nueve exigencias del apartado 5.4 de diseno/08-tecnica.md, con 5 000 semillas por escalón
// en su único lugar del prototipo (la ronda de obra), y las reglas de la ficha 3.7 de
// diseno/03-actividades-primera-calle.md.
//
// La prueba NO se fía de los datos que el generador guarda en la cuenta: lee la cuenta que
// vería el niño («82 − 35»), la resuelve contando de uno en uno y decide por su cuenta, mirando
// las cifras, si esa cuenta puede salir en ese escalón y de qué variante es.

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';

import {
  SEMILLAS, cargarGenerador, exigenciasDeSiempre, exigirEjemploDelMapa, exigirLugaresDelMapa, exigirQueSeNiega,
  semillasDeLaTanda,
} from './apoyo/exigencias-de-calculo.js';

const RUTA = 'calculo/sumar-y-restar-de-cabeza-hasta-100.js';
const modulo = await cargarGenerador(RUTA);

const SUMA_PASANDO = 'suma-pasando-de-decena';
const RESTA_PASANDO = 'resta-pasando-de-decena';
const SUMA_SIN_PASAR = 'suma-sin-pasar-de-decena';
const RESTA_SIN_PASAR = 'resta-sin-pasar-de-decena';

// ---------------------------------------------------------------------------------------------
// El segundo camino
// ---------------------------------------------------------------------------------------------

/** Lee la cuenta desnuda: «82 − 35» son 82, el signo de quitar y 35. */
function leerCuenta(cuenta) {
  const m = /^(\d+) ([+−]) (\d+)$/.exec(cuenta.texto.pregunta);
  assert.ok(m, `${cuenta.id}: «${cuenta.texto.pregunta}» no es una cuenta desnuda`);
  return { a: Number(m[1]), signo: m[2], b: Number(m[3]) };
}

/** Resuelve contando de uno en uno, hacia delante o hacia atrás. */
function contando({ a, signo, b }) {
  let n = a;
  for (let i = 0; i < b; i += 1) n += signo === '+' ? 1 : -1;
  return n;
}

const cifras = (n) => [...String(n)].map(Number);

/**
 * Dice de qué variante es una cuenta en un escalón, o null si ahí no puede salir.
 * Son las reglas de la ficha 3.7, escritas mirando las cifras.
 */
function clasificar(escalon, { a, signo, b }) {
  const deA = cifras(a);
  const deB = cifras(b);
  if (deA.length !== 2 || deA.includes(0) || a < 11 || a > 89) return null;
  if (escalon === 3 ? (deB.length !== 2 || deB.includes(0)) : (deB.length !== 1 || b < (escalon === 1 ? 1 : 2))) return null;
  const arriba = deA[1];
  const abajo = deB[deB.length - 1];
  if (signo === '+') {
    if (arriba + abajo === 10) return null; // llegar justo a la decena es otra destreza
    const pasa = arriba + abajo > 10;
    if (escalon === 1 && (pasa || cifras(a + b).includes(0))) return null;
    if (escalon === 2 && (!pasa || a + b > 98)) return null;
    if (escalon === 3 && a + b > 100) return null;
    return pasa ? SUMA_PASANDO : SUMA_SIN_PASAR;
  }
  if (arriba === abajo) return null; // las mismas unidades
  const pasa = abajo > arriba;
  if (escalon === 1 && (pasa || cifras(a - b).includes(0))) return null;
  if (escalon === 2 && !pasa) return null;
  if (pasa && abajo - arriba === 5) return null; // 61 − 6 y 61 − 26: chocarían los dos errores
  if (escalon === 3 && a - b < 11) return null;
  return pasa ? RESTA_PASANDO : RESTA_SIN_PASAR;
}

/** Los errores de la ficha para una cuenta, con su fórmula: [código, número]. */
function erroresSegunLaFicha(leida, variante) {
  const buena = contando(leida);
  if (variante === SUMA_PASANDO) return [['la-decena-se-queda', buena - 10]];
  if (variante === RESTA_PASANDO) {
    const deA = cifras(leida.a);
    const deB = cifras(leida.b);
    const decenas = deA[0] - (deB.length === 2 ? deB[0] : 0);
    const unidades = deB[deB.length - 1] - deA[1]; // quita la pequeña de la grande
    return [['la-decena-se-queda', buena + 10], ['da-la-vuelta-a-las-unidades', Number(`${decenas}${unidades}`)]];
  }
  return [];
}

/** La solución del problema más pequeño, sacada de su propio texto y de la cuenta leída. */
function pequenoPorOtroCamino(cuenta, leida) {
  const texto = cuenta.masPequeno.texto;
  const donde = `${cuenta.id}: problema más pequeño «${texto}»`;
  const decenasDeB = Number(`${cifras(leida.b).length === 2 ? cifras(leida.b)[0] : 0}0`);
  let m;
  if ((m = /^A (\d+) súmale primero (\d+)\. ¿Cuánto da\?$/.exec(texto))) {
    assert.deepEqual([cuenta.escalon, leida.signo, Number(m[1]), Number(m[2])], [3, '+', leida.a, decenasDeB], donde);
    return contando({ a: leida.a, signo: '+', b: decenasDeB });
  }
  if ((m = /^A (\d+) quítale primero (\d+)\. ¿Cuánto queda\?$/.exec(texto))) {
    assert.deepEqual([cuenta.escalon, leida.signo, Number(m[1]), Number(m[2])], [3, '−', leida.a, decenasDeB], donde);
    return contando({ a: leida.a, signo: '−', b: decenasDeB });
  }
  if ((m = /^¿Cuánto le falta a (\d+) para llegar a (\d+)\?$/.exec(texto))) {
    const parada = Number(m[2]);
    assert.deepEqual([cuenta.escalon, leida.signo, Number(m[1])], [2, '+', leida.a], donde);
    assert.ok(parada % 10 === 0 && parada > leida.a && parada - leida.a < 10 && parada < leida.a + leida.b, `${donde}: la parada no es la decena de paso`);
    let pasos = 0;
    for (let n = leida.a; n < parada; n += 1) pasos += 1;
    return pasos;
  }
  if ((m = /^¿Cuánto hay que quitarle a (\d+) para bajar a (\d+)\?$/.exec(texto))) {
    const parada = Number(m[2]);
    assert.deepEqual([cuenta.escalon, leida.signo, Number(m[1])], [2, '−', leida.a], donde);
    assert.ok(parada % 10 === 0 && parada < leida.a && leida.a - parada < 10 && parada > leida.a - leida.b, `${donde}: la parada no es la decena de paso`);
    let pasos = 0;
    for (let n = leida.a; n > parada; n -= 1) pasos += 1;
    return pasos;
  }
  if ((m = /^Mira solo los sueltos: (\d+) y (\d+)\. ¿Cuántos son\?$/.exec(texto))) {
    assert.deepEqual([cuenta.escalon, leida.signo, Number(m[1]), Number(m[2])], [1, '+', cifras(leida.a)[1], leida.b], donde);
    return contando({ a: Number(m[1]), signo: '+', b: Number(m[2]) });
  }
  m = /^Mira solo los sueltos: a (\d+) quítale (\d+)\. ¿Cuántos quedan\?$/.exec(texto);
  assert.ok(m, donde);
  assert.deepEqual([cuenta.escalon, leida.signo, Number(m[1]), Number(m[2])], [1, '−', cifras(leida.a)[1], leida.b], donde);
  return contando({ a: Number(m[1]), signo: '−', b: Number(m[2]) });
}

/** Todas las cuentas que la ficha deja salir en un escalón, por variante, buscadas una a una. */
function todasSegunLaFicha(escalon) {
  const porVariante = {};
  for (let a = 0; a <= 120; a += 1) {
    for (let b = 0; b <= 120; b += 1) {
      for (const signo of ['+', '−']) {
        const variante = clasificar(escalon, { a, signo, b });
        if (variante) (porVariante[variante] ??= []).push(`${a} ${signo} ${b}`);
      }
    }
  }
  return porVariante;
}

/** Busca la primera cuenta que se lee como «pregunta» en esa variante. */
function buscar(escalon, variante, pregunta) {
  for (let semilla = 0; semilla < 60000; semilla += 1) {
    const cuenta = modulo.generar({ semilla, escalon, variante, lugar: 'obra' });
    if (cuenta.texto.pregunta === pregunta) return cuenta;
  }
  throw new Error(`no sale «${pregunta}» en el escalón ${escalon}`);
}

// ---------------------------------------------------------------------------------------------

describe('Generador de «sumar-y-restar-de-cabeza-hasta-100»: lo que declara', () => {
  test('ofrece lo que pide el contrato', () => {
    assert.equal(modulo.destreza, 'sumar-y-restar-de-cabeza-hasta-100');
    assert.ok(Number.isInteger(modulo.version) && modulo.version >= 1);
    for (const funcion of ['generar', 'reconocerError', 'ejemplo', 'gemela', 'cuentasPosibles']) assert.equal(typeof modulo[funcion], 'function', `no ofrece «${funcion}»`);
    assert.ok(Array.isArray(modulo.lugares) && modulo.variantes && modulo.errores);
  });

  test('sus variantes son la operación y si pasa de decena; el oro pide las dos que pasan', () => {
    assert.deepEqual(Object.keys(modulo.variantes), ['1', '2', '3']);
    assert.deepEqual([...modulo.variantes[1]].sort(), [RESTA_SIN_PASAR, SUMA_SIN_PASAR]);
    assert.deepEqual([...modulo.variantes[2]].sort(), [RESTA_PASANDO, SUMA_PASANDO]);
    assert.deepEqual([...modulo.variantes[3]].sort(), [RESTA_PASANDO, RESTA_SIN_PASAR, SUMA_PASANDO, SUMA_SIN_PASAR]);
    assert.deepEqual([...modulo.variantesDelOro].sort(), [RESTA_PASANDO, SUMA_PASANDO]);
  });

  test('su catálogo de errores trae una pista corta para cada uno', () => {
    assert.deepEqual(Object.keys(modulo.errores).sort(), ['da-la-vuelta-a-las-unidades', 'la-decena-se-queda']);
    for (const [codigo, pista] of Object.entries(modulo.errores)) {
      assert.ok(pista.split(/(?<=[.?!])\s+/).every((frase) => frase.split(/\s+/).length <= 12), `la pista de «${codigo}» es larga`);
    }
  });

  test('exigencia 9: el ejemplo resuelto es el del mapa de destrezas, y los lugares también', () => {
    // De cabeza, no en columna (decisión 10 de Pablo, 30-11).
    exigirEjemploDelMapa(modulo, { estilo: 'de-cabeza' });
    exigirLugaresDelMapa(modulo, ['obra'], RUTA);
  });

  test('se niega a fabricar lo que no es suyo', () => {
    exigirQueSeNiega(modulo);
    assert.throws(() => modulo.generar({ semilla: 1, escalon: 1, lugar: 'panaderia' }), RangeError);
    assert.throws(() => modulo.cuentasPosibles(1, SUMA_PASANDO), RangeError);
  });
});

describe('Generador de «sumar-y-restar-de-cabeza-hasta-100»: las cuentas que pueden salir', () => {
  test('son justo las de la ficha 3.7, buscadas una a una mirando las cifras', () => {
    for (const escalon of [1, 2, 3]) {
      const segunLaFicha = todasSegunLaFicha(escalon);
      assert.deepEqual(Object.keys(segunLaFicha).sort(), [...modulo.variantes[escalon]].sort(), `escalón ${escalon}`);
      for (const variante of modulo.variantes[escalon]) {
        const signo = variante.startsWith('suma') ? '+' : '−';
        const delGenerador = modulo.cuentasPosibles(escalon, variante).map(([a, b]) => `${a} ${signo} ${b}`);
        assert.equal(new Set(delGenerador).size, delGenerador.length, `escalón ${escalon}, ${variante}: hay cuentas repetidas`);
        assert.deepEqual([...delGenerador].sort(), [...segunLaFicha[variante]].sort(), `escalón ${escalon}, ${variante}`);
      }
    }
  });

  test('y son tantas como dice la ficha: 576, 544 y 3 984 (1 008 sumas y 672 restas pasando de decena)', () => {
    const cuantas = (escalon, variante) => modulo.cuentasPosibles(escalon, variante).length;
    const delEscalon = (escalon) => modulo.variantes[escalon].reduce((suma, v) => suma + cuantas(escalon, v), 0);
    assert.equal(delEscalon(1), 576);
    assert.equal(delEscalon(2), 544);
    assert.equal(delEscalon(3), 3984);
    assert.equal(cuantas(3, SUMA_PASANDO), 1008);
    assert.equal(cuantas(3, RESTA_PASANDO), 672);
  });

  test('no salen las cuentas que la ficha descarta', () => {
    const sale = (escalon, variante, a, b) => modulo.cuentasPosibles(escalon, variante).some(([x, y]) => x === a && y === b);
    assert.equal(sale(2, SUMA_PASANDO, 38, 7), true); // el ejemplo de la ficha sí
    assert.equal(sale(3, RESTA_PASANDO, 82, 35), true);
    assert.equal(sale(1, SUMA_SIN_PASAR, 56, 3), true);
    assert.equal(sale(2, SUMA_PASANDO, 38, 2), false); // llega justo a la decena
    assert.equal(sale(2, RESTA_PASANDO, 61, 6), false); // las unidades de abajo llevan 5 más
    assert.equal(sale(3, RESTA_PASANDO, 61, 26), false);
    assert.equal(sale(3, SUMA_PASANDO, 37, 43), false); // las unidades suman justo 10
    assert.equal(sale(3, RESTA_SIN_PASAR, 85, 35), false); // las mismas unidades
    assert.equal(sale(3, RESTA_SIN_PASAR, 48, 41), false); // quedan menos de 11
    assert.equal(sale(3, SUMA_PASANDO, 58, 47), false); // pasa de 100
    assert.equal(sale(1, SUMA_SIN_PASAR, 50, 3), false); // un cero en los datos
    assert.equal(sale(2, SUMA_PASANDO, 89, 9), true); // 98, la suma más alta del escalón 2
  });
});

describe(`Generador de «sumar-y-restar-de-cabeza-hasta-100»: ${SEMILLAS} semillas por escalón, en la ronda de obra`, () => {
  for (const escalon of [1, 2, 3]) {
    test(`escalón ${escalon}: las exigencias del apartado 5.4, la respuesta por otro camino y la gemela`, () => {
      const vistas = { variantes: new Map(), cuentas: new Set(), errores: new Set() };
      for (const semilla of semillasDeLaTanda()) {
        const pedido = { semilla, escalon, lugar: 'obra', sinContar: false };
        const cuenta = modulo.generar(pedido);
        const donde = cuenta.id;
        exigenciasDeSiempre(modulo, cuenta, pedido);

        // Dueño y motivo: la cuenta es de Reme y va desnuda, con su signo y sin dibujo.
        assert.equal(cuenta.quien, 'reme', donde);
        assert.deepEqual(cuenta.texto.situacion, [], donde);
        assert.equal(cuenta.dibujo, null, donde);
        assert.deepEqual(cuenta.responder.casillas, [{ id: 'resultado', unidad: '' }], donde);

        // 2. La solución es correcta, contando de uno en uno. Y el problema más pequeño también.
        const leida = leerCuenta(cuenta);
        const buena = contando(leida);
        assert.equal(cuenta.solucion.resultado, buena, `${donde}: la solución no es la que sale contando`);
        const [clavePequena] = Object.keys(cuenta.masPequeno.solucion);
        const pequena = pequenoPorOtroCamino(cuenta, leida);
        assert.equal(cuenta.masPequeno.solucion[clavePequena], pequena, `${donde}: el problema más pequeño está mal resuelto`);
        assert.ok(pequena < Math.max(leida.a, buena), `${donde}: el problema más pequeño no es más pequeño`);
        assert.deepEqual(
          [cuenta.datos.primero, cuenta.datos.segundo, cuenta.datos.operacion], [leida.a, leida.b, leida.signo === '+' ? 'suma' : 'resta'],
          `${donde}: lo que guarda la cuenta no es lo que se lee`,
        );

        // 8. La cuenta es de las que la ficha deja salir en ese escalón, y de la variante que dice.
        assert.equal(clasificar(escalon, leida), cuenta.variante, `${donde}: «${cuenta.texto.pregunta}» no es de su variante`);
        assert.equal(cuenta.datos.pasando, cuenta.variante.endsWith('-pasando-de-decena'), donde);
        assert.ok(buena >= 2 && buena <= 99, `${donde}: da ${buena}`);

        // 7, por otro camino: los errores son los de la ficha, con sus fórmulas, y solo al pasar de decena.
        const segunLaFicha = erroresSegunLaFicha(leida, cuenta.variante);
        assert.deepEqual(cuenta.errores.map((e) => [e.codigo, e.respuesta.resultado]), segunLaFicha, `${donde}: los errores no son los de la ficha`);
        for (let x = 0; x <= 120; x += 1) {
          const esperado = segunLaFicha.find(([, valor]) => valor === x)?.[0] ?? null;
          const visto = modulo.reconocerError(cuenta, { resultado: x });
          assert.equal(visto?.codigo ?? null, esperado, `${donde}: la respuesta ${x} no se reconoce como dice la ficha`);
          if (visto) assert.ok(visto.pista.length > 10 && !/undefined|NaN/.test(visto.pista), donde);
        }
        for (const e of cuenta.errores) {
          vistas.errores.add(e.codigo);
          const { pista } = modulo.reconocerError(cuenta, e.respuesta);
          // «A 1 suelto no se le pueden…», pero «A 2 sueltos no se les pueden…».
          assert.doesNotMatch(pista, /\b1 sueltos\b|\b[2-9] suelto\b/, `${donde}: ${pista}`);
        }

        // La gemela: la misma operación y la misma dificultad, sin repetir ningún número.
        const gemela = modulo.gemela(cuenta);
        const leidaGemela = leerCuenta(gemela);
        assert.deepEqual([gemela.escalon, gemela.variante, gemela.lugar], [escalon, cuenta.variante, 'obra'], `${donde}: la gemela no es de la misma forma`);
        assert.equal(clasificar(escalon, leidaGemela), cuenta.variante, `${donde}: la gemela (${gemela.texto.pregunta}) no es de la misma variante`);
        assert.equal(gemela.solucion.resultado, contando(leidaGemela), `${donde}: la gemela está mal resuelta`);
        const numeros = [leida.a, leida.b, buena];
        for (const n of [leidaGemela.a, leidaGemela.b, gemela.solucion.resultado]) {
          assert.ok(!numeros.includes(n), `${donde}: la gemela (${gemela.texto.pregunta}) repite el ${n} de «${cuenta.texto.pregunta}»`);
        }
        if (semilla % 25 === 0) {
          exigenciasDeSiempre(modulo, gemela, { semilla: gemela.semilla, escalon, lugar: 'obra', variante: cuenta.variante, sinContar: false });
          assert.deepEqual(modulo.gemela(cuenta), gemela, `${donde}: la gemela cambia de una vez a otra`);
          const otra = leerCuenta(modulo.gemela(cuenta, semilla + 1));
          assert.equal(clasificar(escalon, otra), cuenta.variante, donde);
          assert.ok(!numeros.includes(otra.a) && !numeros.includes(otra.b) && !numeros.includes(contando(otra)), donde);
        }

        vistas.variantes.set(cuenta.variante, (vistas.variantes.get(cuenta.variante) ?? 0) + 1);
        vistas.cuentas.add(cuenta.texto.pregunta);
      }

      // 8. Entre todas las semillas salen todas las variantes.
      assert.deepEqual([...vistas.variantes.keys()].sort(), [...modulo.variantes[escalon]].sort(), 'no salen todas las variantes');
      const veces = (v) => vistas.variantes.get(v) / SEMILLAS;
      if (escalon === 3) {
        // Tres de cada cuatro piden pasar de decena, a partes iguales entre sumar y restar.
        const pasando = veces(SUMA_PASANDO) + veces(RESTA_PASANDO);
        assert.ok(pasando > 0.72 && pasando < 0.78, `pasan de decena ${(pasando * 100).toFixed(1)} de cada 100`);
        for (const v of [SUMA_PASANDO, RESTA_PASANDO]) assert.ok(veces(v) > 0.34 && veces(v) < 0.41, `${v}: ${veces(v)}`);
        for (const v of [SUMA_SIN_PASAR, RESTA_SIN_PASAR]) assert.ok(veces(v) > 0.10 && veces(v) < 0.15, `${v}: ${veces(v)}`);
      } else {
        for (const v of modulo.variantes[escalon]) assert.ok(veces(v) > 0.46 && veces(v) < 0.54, `${v}: ${veces(v)}`);
      }
      assert.deepEqual([...vistas.errores].sort(), escalon === 1 ? [] : ['da-la-vuelta-a-las-unidades', 'la-decena-se-queda'], 'no salen los errores de la ficha');
      // Sale casi todo lo que puede salir: no hay un rincón de la ficha al que no se llegue.
      const posibles = { 1: 576, 2: 544, 3: 3984 }[escalon];
      const suelo = { 1: 0.99, 2: 0.99, 3: 0.55 }[escalon];
      assert.ok(vistas.cuentas.size >= suelo * posibles, `solo salen ${vistas.cuentas.size} cuentas distintas de ${posibles}`);
      console.log(`    sumar-y-restar-de-cabeza-hasta-100, escalón ${escalon}: ${SEMILLAS} semillas, ${vistas.cuentas.size} cuentas distintas de ${posibles} posibles`);
    });
  }
});

describe('Generador de «sumar-y-restar-de-cabeza-hasta-100»: la variante pedida', () => {
  test('exigencia 8: la variante que se pide es la que sale, con «sinContar» o sin él', () => {
    let cuentas = 0;
    for (const escalon of [1, 2, 3]) {
      for (const variante of modulo.variantes[escalon]) {
        for (const sinContar of [false, true]) {
          for (let semilla = 1; semilla <= 1000; semilla += 1) {
            const pedido = { semilla, escalon, lugar: 'obra', variante, sinContar };
            const cuenta = modulo.generar(pedido);
            assert.equal(cuenta.variante, variante, `${cuenta.id}: no respeta la variante pedida`);
            assert.equal(clasificar(escalon, leerCuenta(cuenta)), variante, `${cuenta.id}: «${cuenta.texto.pregunta}» no es ${variante}`);
            exigenciasDeSiempre(modulo, cuenta, pedido);
            cuentas += 1;
          }
        }
      }
    }
    console.log(`    sumar-y-restar-de-cabeza-hasta-100: ${cuentas} cuentas con la variante pedida`);
  });

  test('«sinContar» no cambia la cuenta: esta destreza no tiene dibujo', () => {
    for (let semilla = 1; semilla <= 200; semilla += 1) {
      const a = modulo.generar({ semilla, escalon: 2, lugar: 'obra' });
      const b = modulo.generar({ semilla, escalon: 2, lugar: 'obra', sinContar: true });
      assert.deepEqual({ ...b, sinContar: false }, a);
    }
  });
});

describe('Sumar y restar de cabeza: los casos de la ficha 3.7', () => {
  test('38 + 7: 35 es «la decena se queda como estaba», con su pista de paradas', () => {
    const cuenta = buscar(2, SUMA_PASANDO, '38 + 7');
    assert.deepEqual(cuenta.solucion, { resultado: 45 });
    assert.equal(cuenta.comprobacion, '45 − 7 = 38');
    assert.deepEqual(cuenta.errores, [{ respuesta: { resultado: 35 }, codigo: 'la-decena-se-queda' }]);
    assert.deepEqual(modulo.reconocerError(cuenta, { resultado: 35 }), {
      codigo: 'la-decena-se-queda', pista: 'Al pasar por la decena, la decena cambia. Ve por paradas: de 38 a 40, y lo que queda.',
    });
    assert.equal(cuenta.pista, 'Ve por paradas: de 38 a 40, y lo que queda.');
    assert.deepEqual(cuenta.masPequeno, { texto: '¿Cuánto le falta a 38 para llegar a 40?', solucion: { falta: 2 }, unidad: '' });
    assert.equal(modulo.reconocerError(cuenta, { resultado: 44 }), null);
    assert.equal(modulo.reconocerError(cuenta, { resultado: 45 }), null);
  });

  test('82 − 35: 57 es «la decena se queda» y 53 es «da la vuelta a las unidades»', () => {
    const cuenta = buscar(3, RESTA_PASANDO, '82 − 35');
    assert.deepEqual(cuenta.solucion, { resultado: 47 });
    assert.equal(cuenta.comprobacion, '47 + 35 = 82');
    assert.deepEqual(cuenta.errores, [
      { respuesta: { resultado: 57 }, codigo: 'la-decena-se-queda' },
      { respuesta: { resultado: 53 }, codigo: 'da-la-vuelta-a-las-unidades' },
    ]);
    assert.deepEqual(modulo.reconocerError(cuenta, { resultado: 53 }), {
      // El error, y el mismo camino que su problema pequeño: por partes (decisión 8 de Pablo).
      codigo: 'da-la-vuelta-a-las-unidades', pista: 'A 2 sueltos no se les pueden quitar 5. Ve por partes: tiras de diez y sueltos.',
    });
    assert.deepEqual(cuenta.masPequeno, { texto: 'A 82 quítale primero 30. ¿Cuánto queda?', solucion: { queda: 52 }, unidad: '' });
  });

  test('43 − 7, del escalón 2: las paradas bajan a la decena', () => {
    const cuenta = buscar(2, RESTA_PASANDO, '43 − 7');
    assert.deepEqual(cuenta.solucion, { resultado: 36 });
    assert.deepEqual(cuenta.errores.map((e) => e.respuesta.resultado), [46, 44]);
    assert.equal(cuenta.pista, 'Ve por paradas: de 43 a 40, y lo que queda.');
    assert.deepEqual(cuenta.masPequeno, { texto: '¿Cuánto hay que quitarle a 43 para bajar a 40?', solucion: { quitas: 3 }, unidad: '' });
  });

  test('56 + 3, sin pasar de decena: no hay errores que reconocer y la pista es la de siempre', () => {
    const cuenta = buscar(1, SUMA_SIN_PASAR, '56 + 3');
    assert.deepEqual(cuenta.solucion, { resultado: 59 });
    assert.deepEqual(cuenta.errores, []);
    for (const x of [49, 53, 58, 60, 69, 86]) assert.equal(modulo.reconocerError(cuenta, { resultado: x }), null, `${x}`);
    assert.equal(cuenta.pista, 'Junta los sueltos: las tiras de diez no cambian.');
    assert.deepEqual(cuenta.masPequeno, { texto: 'Mira solo los sueltos: 6 y 3. ¿Cuántos son?', solucion: { son: 9 }, unidad: '' });
  });

  test('una respuesta que no es un número entero no es ningún error', () => {
    const cuenta = buscar(3, RESTA_PASANDO, '82 − 35');
    for (const rara of [null, undefined, {}, { resultado: null }, { resultado: '57' }, { otra: 57 }]) {
      assert.equal(modulo.reconocerError(cuenta, rara), null);
    }
  });
});
