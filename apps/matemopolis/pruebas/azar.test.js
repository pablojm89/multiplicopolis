// Pruebas del azar con semilla (nucleo/azar.js; anexo B de diseno/08-tecnica.md).
//
// Uso:  node --test apps/matemopolis/pruebas/azar.test.js      (o, desde apps/matemopolis/:  node --test)

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { crearAzar, semillaDe } from '../nucleo/azar.js';

// El mismo sorteo escrito por otro camino: con enteros grandes (BigInt) y sin Math.imul.
// Si las dos versiones dan los mismos números, ninguna de las dos se ha torcido.
function azarDeReferencia(semilla) {
  const M = 0xffffffffn;
  const por = (x, y) => (x * y) & M;
  let a = BigInt(semilla >>> 0);
  return () => {
    a = (a + 0x6d2b79f5n) & M;
    let t = a;
    t = por(t ^ (t >> 15n), t | 1n);
    t = (t ^ ((t + por(t ^ (t >> 7n), t | 61n)) & M)) & M;
    return Number((t ^ (t >> 14n)) & M) / 4294967296;
  };
}

describe('El azar con semilla', () => {
  it('con la misma semilla salen siempre los mismos números', () => {
    const a = crearAzar(839201);
    const b = crearAzar(839201);
    for (let i = 0; i < 1000; i++) assert.equal(a.siguiente(), b.siguiente());
  });

  it('da los números del anexo B: valores fijos que no pueden cambiar entre versiones', () => {
    // Si estos números cambian, todas las cuentas guardadas por su semilla dejan de ser las mismas.
    const a = crearAzar(1);
    assert.deepEqual([a.siguiente(), a.siguiente(), a.siguiente()], [0.6270739405881613, 0.002735721180215478, 0.5274470399599522]);
    const b = crearAzar(839201);
    assert.deepEqual([b.siguiente(), b.siguiente(), b.siguiente()], [0.7077920585870743, 0.3502586209215224, 0.030236206483095884]);
    const c = crearAzar(11);
    assert.deepEqual([c.entero(1, 6), c.entero(1, 6), c.entero(1, 6), c.entero(1, 6), c.entero(1, 6)], [4, 4, 4, 4, 6]);
    assert.equal(c.elegir(['a', 'b', 'c']), 'b');
    assert.deepEqual(c.barajar([1, 2, 3, 4, 5, 6]), [4, 6, 2, 5, 3, 1]);
  });

  it('coincide con el mismo sorteo escrito por otro camino, también con semillas raras', () => {
    for (const semilla of [0, 1, 2, 11, 839201, 2 ** 31, 2 ** 32 - 1, -5, 2 ** 40 + 3]) {
      const a = crearAzar(semilla);
      const b = azarDeReferencia(semilla);
      for (let i = 0; i < 2000; i++) assert.equal(a.siguiente(), b(), `semilla ${semilla}, sorteo ${i}`);
    }
  });

  it('dos semillas distintas no dan la misma serie', () => {
    const a = crearAzar(1);
    const b = crearAzar(2);
    let iguales = 0;
    for (let i = 0; i < 1000; i++) if (a.siguiente() === b.siguiente()) iguales += 1;
    assert.ok(iguales < 3, `coinciden ${iguales} de 1 000`);
  });

  it('siguiente() está siempre entre 0 y 1, sin llegar a 1, y bien repartido', () => {
    const azar = crearAzar(2026);
    const cubos = new Array(10).fill(0);
    for (let i = 0; i < 100000; i++) {
      const x = azar.siguiente();
      assert.ok(x >= 0 && x < 1, `fuera de rango: ${x}`);
      cubos[Math.floor(x * 10)] += 1;
    }
    for (const n of cubos) assert.ok(n > 9500 && n < 10500, `reparto torcido: ${cubos.join(', ')}`);
  });

  it('entero(desde, hasta) incluye los dos extremos y no se sale nunca', () => {
    const azar = crearAzar(7);
    const vistos = new Set();
    for (let i = 0; i < 5000; i++) {
      const n = azar.entero(3, 8);
      assert.ok(Number.isInteger(n) && n >= 3 && n <= 8, `fuera de rango: ${n}`);
      vistos.add(n);
    }
    assert.deepEqual([...vistos].sort((x, y) => x - y), [3, 4, 5, 6, 7, 8]);
    assert.equal(azar.entero(5, 5), 5);
  });

  it('elegir(lista) devuelve elementos de la lista y acaba sacándolos todos', () => {
    const azar = crearAzar(3);
    const lista = ['molletes', 'picos', 'magdalenas'];
    const vistos = new Set();
    for (let i = 0; i < 300; i++) {
      const x = azar.elegir(lista);
      assert.ok(lista.includes(x));
      vistos.add(x);
    }
    assert.equal(vistos.size, 3);
  });

  it('barajar(lista) devuelve los mismos elementos en otro orden y no toca la lista original', () => {
    const azar = crearAzar(5);
    const lista = [1, 2, 3, 4, 5, 6, 7, 8];
    const ordenes = new Set();
    for (let i = 0; i < 200; i++) {
      const barajada = azar.barajar(lista);
      assert.deepEqual([...barajada].sort((x, y) => x - y), lista);
      ordenes.add(barajada.join(''));
    }
    assert.deepEqual(lista, [1, 2, 3, 4, 5, 6, 7, 8]);
    assert.ok(ordenes.size > 150, `solo ${ordenes.size} órdenes distintos en 200 barajadas`);
  });

  it('las tres puertas barajadas salen en los seis órdenes posibles, más o menos por igual', () => {
    const cuenta = {};
    for (let puesto = 1; puesto <= 6000; puesto++) {
      const orden = crearAzar(semillaDe(2026, 'puertas', puesto)).barajar(['d', 'a', 'o']).join('');
      cuenta[orden] = (cuenta[orden] ?? 0) + 1;
    }
    assert.equal(Object.keys(cuenta).length, 6);
    for (const [orden, n] of Object.entries(cuenta)) assert.ok(n > 850 && n < 1150, `${orden}: ${n} de 6 000`);
  });

  it('sin semilla no hay azar: se niega en vez de inventarse una', () => {
    assert.throws(() => crearAzar(), /semilla/);
    assert.throws(() => crearAzar(null), /semilla/);
    assert.throws(() => crearAzar('7'), /semilla/);
    assert.throws(() => crearAzar(1.5), /semilla/);
    assert.throws(() => crearAzar(NaN), /semilla/);
  });
});

describe('Sacar una semilla de otra', () => {
  it('con las mismas entradas sale la misma semilla, y es un entero de 32 bits', () => {
    assert.equal(semillaDe(1, 'cuenta', 17), semillaDe(1, 'cuenta', 17));
    for (let i = 0; i < 1000; i++) {
      const s = semillaDe(i, 'cuenta', i * 3);
      assert.ok(Number.isInteger(s) && s >= 0 && s <= 4294967295, `no es de 32 bits: ${s}`);
      assert.doesNotThrow(() => crearAzar(s));
    }
  });

  it('valores fijos: no pueden cambiar entre versiones', () => {
    assert.equal(semillaDe(1, 'cuenta', 17), 2849067400);
    assert.equal(semillaDe(1, 'cuenta', 18), 3575066139);
    assert.equal(semillaDe(2, 'cuenta', 17), 679103360);
  });

  it('cambiar la semilla, una parte o el orden de las partes da otra semilla', () => {
    const base = semillaDe(1, 'cuenta', 17);
    assert.notEqual(semillaDe(2, 'cuenta', 17), base);
    assert.notEqual(semillaDe(1, 'ronda', 17), base);
    assert.notEqual(semillaDe(1, 'cuenta', 18), base);
    assert.notEqual(semillaDe(1, 17, 'cuenta'), base);
    assert.notEqual(semillaDe(1, '1', '23'), semillaDe(1, '12', '3'));
  });

  it('cien mil contadores seguidos dan cien mil semillas distintas y sorteos bien repartidos', () => {
    const vistas = new Set();
    const cubos = new Array(10).fill(0);
    for (let i = 0; i < 100000; i++) {
      const s = semillaDe(7, 'cuenta', i);
      vistas.add(s);
      cubos[Math.floor(crearAzar(s).siguiente() * 10)] += 1;
    }
    assert.equal(vistas.size, 100000);
    for (const n of cubos) assert.ok(n > 9500 && n < 10500, `reparto torcido: ${cubos.join(', ')}`);
  });

  it('se niega si la semilla de partida no es un entero', () => {
    assert.throws(() => semillaDe(undefined, 'cuenta', 1), /semilla/);
    assert.throws(() => semillaDe('1', 'cuenta', 1), /semilla/);
  });
});
