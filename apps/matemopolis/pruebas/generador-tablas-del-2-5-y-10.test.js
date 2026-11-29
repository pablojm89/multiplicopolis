// Pruebas del generador de «Las tablas del 2, del 5 y del 10» (tarea 4 de diseno/09-entrega-0-prototipo.md).
//
// Uso:  node --test apps/matemopolis/pruebas/generador-tablas-del-2-5-y-10.test.js
//       (o, desde apps/matemopolis/:  node --test)
//
// Las nueve exigencias del apartado 5.4 de diseno/08-tecnica.md, con 5 000 semillas por escalón
// y lugar (Panadería y ronda de obra), están en pruebas/apoyo/prueba-de-tablas.js, que comparte
// con las tablas del 3, 4 y 6. Aquí van además los casos con nombre de la ficha 3.13 de
// diseno/03-actividades-primera-calle.md.

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';

import { cargarGenerador } from './apoyo/exigencias-de-calculo.js';
import { buscarCuenta, probarTablas } from './apoyo/prueba-de-tablas.js';

const RUTA = 'multiplicacion/tablas-del-2-5-y-10.js';
const modulo = await cargarGenerador(RUTA);

probarTablas(modulo, { ruta: RUTA, tablas: [2, 5, 10], lugares: ['panaderia', 'obra'] });

const codigo = (cuenta, clave, x) => modulo.reconocerError(cuenta, { [clave]: x })?.codigo ?? null;

describe('Tablas del 2, 5 y 10: los casos de la ficha 3.13', () => {
  test('7 × 5 en la ronda: 12 es «junta los dos números» y 28, 30, 40 y 42 son «el de al lado»', () => {
    const cuenta = buscarCuenta(modulo, { escalon: 2, lugar: 'obra', pregunta: '7 × 5' });
    assert.deepEqual(cuenta.solucion, { resultado: 35 });
    assert.equal(cuenta.comprobacion, '5 + 5 + 5 + 5 + 5 + 5 + 5 = 35');
    assert.equal(codigo(cuenta, 'resultado', 12), 'junta-los-dos-numeros');
    for (const vecino of [28, 30, 40, 42]) assert.equal(codigo(cuenta, 'resultado', vecino), 'el-de-al-lado', `${vecino}`);
    for (const otro of [0, 5, 7, 25, 34, 36, 45, 75]) assert.equal(codigo(cuenta, 'resultado', otro), null, `${otro}`);
    assert.equal(codigo(cuenta, 'resultado', 35), null);
    assert.deepEqual(cuenta.errores, [
      { respuesta: { resultado: 12 }, codigo: 'junta-los-dos-numeros' },
      { respuesta: { resultado: 40 }, codigo: 'el-de-al-lado' },
    ]);
    assert.equal(modulo.reconocerError(cuenta, { resultado: 12 }).pista, 'No son 7 y 5 más. Son 7 hileras de 5.');
    assert.deepEqual(cuenta.masPequeno, { texto: 'Empieza por 5 hileras de 5. ¿Cuántos azulejos son?', solucion: { son: 25 }, unidad: 'azulejos' });
  });

  test('en la Panadería la misma cuenta tiene dueño, motivo, dibujo tapado y pistas con sus palabras', () => {
    const cuenta = buscarCuenta(modulo, { escalon: 2, lugar: 'panaderia', situacion: 'Un cliente se lleva 7 bolsas de 5 picos.', pregunta: '¿Cuántos picos se lleva?' });
    assert.equal(cuenta.quien, 'cliente');
    assert.deepEqual(cuenta.solucion, { total: 35 });
    assert.deepEqual(cuenta.responder, { forma: 'teclear-numero', casillas: [{ id: 'total', unidad: 'picos' }] });
    assert.deepEqual(cuenta.dibujo, { tipo: 'bandejas', nombre: 'bolsas', cosas: 'picos', cabe: 5, grupos: 7, contables: false });
    assert.equal(cuenta.pista, 'Cuenta de 5 en 5, una bolsa cada vez.');
    assert.deepEqual(modulo.reconocerError(cuenta, { total: 12 }), { codigo: 'junta-los-dos-numeros', pista: 'No son 7 picos y 5 más. Son 7 bolsas de 5.' });
    assert.deepEqual(modulo.reconocerError(cuenta, { total: 30 }), { codigo: 'el-de-al-lado', pista: 'Casi. Cuenta de 5 en 5, una bolsa cada vez.' });
    assert.deepEqual(cuenta.masPequeno, { texto: 'Empieza por 5 bolsas de 5. ¿Cuántos picos son?', solucion: { son: 25 }, unidad: 'picos',
      dibujo: { tipo: 'bandejas', nombre: 'bolsas', cosas: 'picos', cabe: 5, grupos: 5, contables: true } });
  });

  test('al revés, 45 magdalenas en bandejas de 5: 40 es «quita una sola vez» y 8 y 10, «el de al lado»', () => {
    const cuenta = buscarCuenta(modulo, { escalon: 3, lugar: 'panaderia', situacion: 'El cole pide 45 magdalenas y caben 5 en cada bandeja.', pregunta: '¿Cuántas bandejas se llenan?' });
    assert.equal(cuenta.quien, 'cole');
    assert.deepEqual(cuenta.solucion, { grupos: 9 });
    assert.equal(cuenta.dibujo, null);
    assert.equal(cuenta.comprobacion, '9 × 5 = 45');
    assert.deepEqual(modulo.reconocerError(cuenta, { grupos: 40 }), { codigo: 'quita-una-sola-vez', pista: 'No se quitan 5 una sola vez. Llena bandejas de 5 hasta acabar.' });
    assert.deepEqual(modulo.reconocerError(cuenta, { grupos: 8 }), { codigo: 'el-de-al-lado', pista: 'Compruébalo: ¿con 8 bandejas de 5 salen 45?' });
    assert.equal(codigo(cuenta, 'grupos', 10), 'el-de-al-lado');
    assert.equal(codigo(cuenta, 'grupos', 7), null);
    assert.deepEqual(cuenta.masPequeno, { texto: 'Llena 5 bandejas de 5: pones 25. ¿Cuántas magdalenas quedan?', solucion: { quedan: 20 }, unidad: 'magdalenas' });
  });

  test('en la ronda, al revés va con hueco: «☐ × 5 = 45»', () => {
    const cuenta = buscarCuenta(modulo, { escalon: 3, lugar: 'obra', pregunta: '☐ × 5 = 45' });
    assert.deepEqual(cuenta.solucion, { hueco: 9 });
    assert.deepEqual(cuenta.texto.situacion, []);
    assert.equal(cuenta.pista, 'Cuenta saltos de 5 hasta llegar a 45.');
    assert.deepEqual(modulo.reconocerError(cuenta, { hueco: 40 }), { codigo: 'quita-una-sola-vez', pista: 'No se quita 5 una sola vez. Cuenta saltos de 5 hasta 45.' });
    assert.deepEqual(modulo.reconocerError(cuenta, { hueco: 8 }), { codigo: 'el-de-al-lado', pista: 'Compruébalo: ¿8 × 5 son 45?' });
    assert.deepEqual(cuenta.masPequeno, { texto: '5 × 5 = 25. ¿Cuánto falta hasta 45?', solucion: { falta: 20 }, unidad: '' });
  });

  test('donde los dos errores dan el mismo número manda la primera pista (2 × 4, y 6 en grupos de 2)', () => {
    const dosPorCuatro = buscarCuenta(modulo, { escalon: 2, lugar: 'obra', pregunta: '2 × 4' });
    assert.equal(codigo(dosPorCuatro, 'resultado', 6), 'junta-los-dos-numeros'); // 2 + 4 = 6 = 2 × 3
    assert.deepEqual(dosPorCuatro.errores.map((e) => e.respuesta.resultado), [6, 12]);
    const seisEnDos = buscarCuenta(modulo, { escalon: 3, lugar: 'obra', pregunta: '☐ × 2 = 6' });
    assert.equal(codigo(seisEnDos, 'hueco', 4), 'quita-una-sola-vez'); // 6 − 2 = 4 = 3 + 1
    assert.equal(codigo(seisEnDos, 'hueco', 2), 'el-de-al-lado');
  });

  test('con 2 × 2 juntar y multiplicar dan lo mismo: no se apunta ese error', () => {
    const cuenta = buscarCuenta(modulo, { escalon: 1, lugar: 'panaderia', situacion: 'Rafa saca del horno 2 bandejas de 2 molletes.', pregunta: '¿Cuántos molletes saca?' });
    assert.deepEqual(cuenta.solucion, { total: 4 });
    assert.deepEqual(cuenta.errores, [{ respuesta: { total: 6 }, codigo: 'el-de-al-lado' }]);
    assert.equal(codigo(cuenta, 'total', 4), null);
    assert.deepEqual(cuenta.dibujo, { tipo: 'bandejas', nombre: 'bandejas', cosas: 'molletes', cabe: 2, grupos: 2, contables: true });
    const cuatroEnDos = buscarCuenta(modulo, { escalon: 3, lugar: 'obra', pregunta: '☐ × 2 = 4' });
    assert.deepEqual(cuatroEnDos.errores, [{ respuesta: { hueco: 1 }, codigo: 'el-de-al-lado' }]); // 4 − 2 = 2 es la solución
  });

  test('× 0 y × 1 solo salen en la ronda, y su problema más pequeño se dice con azulejos', () => {
    const porCero = buscarCuenta(modulo, { escalon: 2, lugar: 'obra', pregunta: '5 × 0' });
    assert.deepEqual(porCero.solucion, { resultado: 0 });
    assert.deepEqual(porCero.errores, [{ respuesta: { resultado: 5 }, codigo: 'junta-los-dos-numeros' }]);
    assert.equal(porCero.masPequeno.texto, '5 hileras vacías, sin azulejos. ¿Cuántos azulejos hay?');
    const unaVez = buscarCuenta(modulo, { escalon: 2, lugar: 'obra', pregunta: '1 × 10' });
    assert.deepEqual(unaVez.solucion, { resultado: 10 });
    assert.equal(unaVez.masPequeno.texto, 'Una sola hilera de 10 azulejos. ¿Cuántos azulejos hay?');
    assert.equal(unaVez.comprobacion, '1 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 1 = 10');
  });

  test('en el escalón 1 de la ronda se ven las hileras de azulejos de la cuenta', () => {
    const cuenta = buscarCuenta(modulo, { escalon: 1, lugar: 'obra', pregunta: '3 × 5' });
    assert.deepEqual(cuenta.dibujo, { tipo: 'bandejas', nombre: 'hileras', cosas: 'azulejos', cabe: 5, grupos: 3, contables: true });
    assert.equal(modulo.generar({ semilla: cuenta.semilla, escalon: 2, lugar: 'obra' }).dibujo, null);
  });
});
