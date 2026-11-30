// Pruebas del generador de «Las tablas del 3, del 4 y del 6» (tarea 4 de diseno/09-entrega-0-prototipo.md).
//
// Uso:  node --test apps/matemopolis/pruebas/generador-tablas-del-3-4-y-6.test.js
//       (o, desde apps/matemopolis/:  node --test)
//
// Las nueve exigencias del apartado 5.4 de diseno/08-tecnica.md, con 5 000 semillas por escalón
// y lugar (Panadería, Papelería y ronda de obra), están en pruebas/apoyo/prueba-de-tablas.js,
// que comparte con las tablas del 2, 5 y 10. Aquí van además los casos con nombre de la ficha
// 3.14 de diseno/03-actividades-primera-calle.md.

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';

import { cargarGenerador } from './apoyo/exigencias-de-calculo.js';
import { buscarCuenta, probarTablas } from './apoyo/prueba-de-tablas.js';

const RUTA = 'multiplicacion/tablas-del-3-4-y-6.js';
const modulo = await cargarGenerador(RUTA);

probarTablas(modulo, {
  ruta: RUTA,
  tablas: [3, 4, 6],
  lugares: ['panaderia', 'papeleria', 'obra'],
  // Los hechos que la ficha manda sacar más veces en los escalones 2 y 3: 6 × 7, 6 × 8, 6 × 9, 4 × 7 y 4 × 8.
  masVeces: { 6: [7, 8, 9], 4: [7, 8] },
});

const codigo = (cuenta, clave, x) => modulo.reconocerError(cuenta, { [clave]: x })?.codigo ?? null;

describe('Tablas del 3, 4 y 6: los casos de la ficha 3.14', () => {
  test('6 × 8 en la ronda: 14 es «junta los dos números» y 54, 42, 56 y 40 son «el de al lado»', () => {
    const cuenta = buscarCuenta(modulo, { escalon: 2, lugar: 'obra', pregunta: '6 × 8' });
    assert.deepEqual(cuenta.solucion, { resultado: 48 });
    assert.equal(codigo(cuenta, 'resultado', 14), 'junta-los-dos-numeros');
    for (const vecino of [54, 42, 56, 40]) assert.equal(codigo(cuenta, 'resultado', vecino), 'el-de-al-lado', `${vecino}`);
    for (const otro of [0, 2, 6, 8, 46, 47, 49, 50, 68, 84]) assert.equal(codigo(cuenta, 'resultado', otro), null, `${otro}`);
    assert.deepEqual(cuenta.masPequeno, { texto: 'Empieza por 5 hileras de 8. ¿Cuántos azulejos son?', solucion: { son: 40 }, unidad: 'azulejos' });
    // La pista va por el mismo camino que el problema pequeño (decisión 8 de Pablo, 30-11).
    assert.equal(cuenta.pista, 'Empieza por 5 hileras de 8 y suma una más.');
    assert.equal(modulo.reconocerError(cuenta, { resultado: 54 }).pista, 'Casi. Empieza por 5 hileras de 8 y suma una más.');
    assert.equal(cuenta.comprobacion, '8 + 8 + 8 + 8 + 8 + 8 = 48');
  });

  test('en la Papelería: «4 estantes con 8 cuadernos», con su dueño, su dibujo tapado y «un estante»', () => {
    const cuenta = buscarCuenta(modulo, { escalon: 2, lugar: 'papeleria', situacion: 'Yoli llena 4 estantes con 8 cuadernos cada uno.', pregunta: '¿Cuántos cuadernos coloca?' });
    assert.equal(cuenta.quien, 'yoli');
    assert.deepEqual(cuenta.solucion, { total: 32 });
    // La tabla (4) hace de grupos y lo que cabe es 8: contar de 8 en 8 es de 4.º. La pista y el
    // problema pequeño van por el mismo camino (decisión 8): dos estantes, y luego otros dos.
    assert.equal(cuenta.comprobacion, '8 + 8 + 8 + 8 = 32');
    assert.deepEqual(cuenta.dibujo, { tipo: 'bandejas', nombre: 'estantes', cosas: 'cuadernos', cabe: 8, grupos: 4, contables: false });
    assert.equal(cuenta.pista, 'Empieza por 2 estantes de 8 y luego otros 2.');
    assert.deepEqual(modulo.reconocerError(cuenta, { total: 12 }), { codigo: 'junta-los-dos-numeros', pista: 'No son 4 cuadernos y 8 más. Son 4 estantes de 8.' });
    assert.deepEqual(modulo.reconocerError(cuenta, { total: 40 }), { codigo: 'el-de-al-lado', pista: 'Casi. Empieza por 2 estantes de 8 y luego otros 2.' });
    assert.deepEqual(cuenta.masPequeno, { texto: 'Un estante tiene 8 cuadernos. ¿Cuántos hay en dos estantes?', solucion: { hay: 16 }, unidad: 'cuadernos',
      // Su propio dibujo, con los dos estantes que nombra (ronda 4): no el de la cuenta entera.
      dibujo: { tipo: 'bandejas', nombre: 'estantes', cosas: 'cuadernos', cabe: 8, grupos: 2, contables: true } });
  });

  test('al revés, 24 molletes en bandejas de 6: 18 es «quita una sola vez» y 5 y 3, «el de al lado»', () => {
    const cuenta = buscarCuenta(modulo, { escalon: 3, lugar: 'panaderia', situacion: 'Rafa tiene 24 molletes. Caben 6 en cada bandeja.', pregunta: '¿Cuántas bandejas se llenan?' });
    assert.equal(cuenta.quien, 'rafa');
    assert.deepEqual(cuenta.solucion, { grupos: 4 });
    assert.equal(cuenta.dibujo, null);
    assert.equal(codigo(cuenta, 'grupos', 18), 'quita-una-sola-vez');
    assert.deepEqual(modulo.reconocerError(cuenta, { grupos: 5 }), { codigo: 'el-de-al-lado', pista: 'Compruébalo: ¿con 5 bandejas de 6 salen 24?' });
    assert.equal(codigo(cuenta, 'grupos', 3), 'el-de-al-lado');
    assert.deepEqual(cuenta.masPequeno, { texto: 'Llena 2 bandejas de 6: pones 12. ¿Cuántos molletes quedan?', solucion: { quedan: 12 }, unidad: 'molletes' });
  });

  test('al revés en la Papelería, con «un paquete» y «cuántos paquetes»', () => {
    const cuenta = buscarCuenta(modulo, { escalon: 3, lugar: 'papeleria', situacion: 'Un cliente quiere 8 sobres en paquetes de 4.', pregunta: '¿Cuántos paquetes se lleva?' });
    assert.deepEqual(cuenta.solucion, { grupos: 2 });
    assert.deepEqual(cuenta.responder.casillas, [{ id: 'grupos', unidad: 'paquetes' }]);
    assert.deepEqual(modulo.reconocerError(cuenta, { grupos: 1 }), { codigo: 'el-de-al-lado', pista: 'Compruébalo: ¿con un paquete de 4 salen 8?' });
    assert.equal(cuenta.masPequeno.texto, 'Llena un paquete de 4: pones 4. ¿Cuántos sobres quedan?');
  });

  test('donde los dos errores dan el mismo número manda la primera pista (3 × 3, 4 × 2, y 6 en grupos de 3)', () => {
    const tresPorTres = buscarCuenta(modulo, { escalon: 2, lugar: 'obra', pregunta: '3 × 3' });
    assert.equal(codigo(tresPorTres, 'resultado', 6), 'junta-los-dos-numeros'); // 3 + 3 = 6 = 3 × 2
    const cuatroPorDos = buscarCuenta(modulo, { escalon: 2, lugar: 'obra', pregunta: '4 × 2' });
    assert.equal(codigo(cuatroPorDos, 'resultado', 6), 'junta-los-dos-numeros'); // 4 + 2 = 6 = 3 × 2
    const seisEnTres = buscarCuenta(modulo, { escalon: 3, lugar: 'obra', pregunta: '☐ × 3 = 6' });
    assert.equal(codigo(seisEnTres, 'hueco', 3), 'quita-una-sola-vez'); // 6 − 3 = 3 = 2 + 1
    assert.deepEqual(seisEnTres.errores, [
      { respuesta: { hueco: 3 }, codigo: 'quita-una-sola-vez' },
      { respuesta: { hueco: 1 }, codigo: 'el-de-al-lado' },
    ]);
  });

  test('la gemela de 6 × 8 es de la tabla del 6 y no es 6 × 7 ni 6 × 9', () => {
    const cuenta = buscarCuenta(modulo, { escalon: 2, lugar: 'obra', pregunta: '6 × 8' });
    for (let semilla = 0; semilla < 300; semilla += 1) {
      const gemela = modulo.gemela(cuenta, semilla);
      assert.equal(gemela.variante, 'tabla-del-6');
      const [a, b] = gemela.texto.pregunta.split(' × ').map(Number);
      assert.ok(a === 6 || b === 6, gemela.texto.pregunta);
      const otro = a === 6 ? b : a;
      assert.ok(![7, 8, 9].includes(otro), `la gemela de 6 × 8 es ${gemela.texto.pregunta}`);
    }
  });
});
