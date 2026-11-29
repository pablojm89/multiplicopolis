// Pruebas de la regla fija de los escalones (prototipo/escalones.js; tarea 7 de
// diseno/09-entrega-0-prototipo.md, apartado 4.3).
//
// Uso:  node --test apps/matemopolis/pruebas/escalones.test.js      (o, desde apps/matemopolis/:  node --test)
//
// El criterio de «hecho»: tres aciertos seguidos suben, dos fallos bajan, y nunca se sale del 1 al 3.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { REGLA_FIJA, RESULTADOS, nuevoEstado, escalonDe, apuntar, componer, crearReglaFija } from '../prototipo/escalones.js';
import { crearAzar } from '../nucleo/azar.js';

const proto = JSON.parse(fs.readFileSync(new URL('../datos/prototipo.json', import.meta.url), 'utf8'));
const TABLAS = 'tablas-del-2-5-y-10';
const FILAS = 'filas-por-columnas';

/** Apunta una lista de resultados seguidos de una destreza y devuelve el estado y los cambios. */
function seguidos(estado, destreza, resultados, regla = REGLA_FIJA) {
  const cambios = [];
  let e = estado;
  for (const r of resultados) {
    const salida = apuntar(e, destreza, r, regla);
    e = salida.estado;
    cambios.push(salida.cambio);
  }
  return { estado: e, cambios, escalon: escalonDe(e, destreza, regla) };
}

// La misma regla escrita por otro camino, para comparar: en vez de llevar dos rachas, mira
// cada vez el final de la historia de respuestas desde el último cambio de escalón.
function escalonPorOtroCamino(historia, regla = REGLA_FIJA) {
  let escalon = regla.empieza_en;
  let desdeElCambio = '';
  for (const r of historia) {
    if (r === 'no-cuenta') continue;
    desdeElCambio += r === 'primera' ? 'A' : 'F';
    if (desdeElCambio.endsWith('A'.repeat(regla.suben_aciertos_seguidos))) {
      escalon = Math.min(regla.maximo, escalon + 1);
      desdeElCambio = '';
    } else if (desdeElCambio.endsWith('F'.repeat(regla.bajan_fallos_seguidos))) {
      escalon = Math.max(regla.minimo, escalon - 1);
      desdeElCambio = '';
    }
  }
  return escalon;
}

describe('La regla fija de los escalones', () => {
  it('los números son los del plan y los mismos de datos/prototipo.json', () => {
    assert.deepEqual({ ...REGLA_FIJA }, { empieza_en: 1, minimo: 1, maximo: 3, suben_aciertos_seguidos: 3, bajan_fallos_seguidos: 2 });
    const { comentario, ...deLosDatos } = proto.escalones;
    assert.deepEqual({ ...REGLA_FIJA }, deLosDatos);
    assert.deepEqual([...RESULTADOS], ['primera', 'corregido', 'no-cuenta']);
  });

  it('cada destreza empieza en el escalón 1, y cada una lleva su cuenta aparte', () => {
    let estado = nuevoEstado();
    assert.deepEqual(estado, {});
    assert.equal(escalonDe(estado, TABLAS), 1);
    assert.equal(escalonDe(estado, FILAS), 1);
    estado = seguidos(estado, TABLAS, ['primera', 'primera', 'primera']).estado;
    assert.equal(escalonDe(estado, TABLAS), 2);
    assert.equal(escalonDe(estado, FILAS), 1, 'subir en una destreza no mueve las demás');
  });

  it('tres aciertos seguidos a la primera suben un escalón; con dos no basta', () => {
    const dos = seguidos(nuevoEstado(), TABLAS, ['primera', 'primera']);
    assert.equal(dos.escalon, 1);
    assert.deepEqual(dos.cambios, [null, null]);
    const tres = apuntar(dos.estado, TABLAS, 'primera');
    assert.equal(tres.escalon, 2);
    assert.equal(tres.cambio, 'sube');
  });

  it('los tres aciertos tienen que ser seguidos: un fallo en medio vuelve a empezar la cuenta', () => {
    const r = seguidos(nuevoEstado(), TABLAS, ['primera', 'primera', 'corregido', 'primera', 'primera']);
    assert.equal(r.escalon, 1);
    assert.equal(apuntar(r.estado, TABLAS, 'primera').escalon, 2);
  });

  it('después de subir hacen falta otros tres aciertos para volver a subir', () => {
    const r = seguidos(nuevoEstado(), TABLAS, ['primera', 'primera', 'primera', 'primera', 'primera']);
    assert.equal(r.escalon, 2);
    assert.deepEqual(r.cambios, [null, null, 'sube', null, null]);
    assert.equal(apuntar(r.estado, TABLAS, 'primera').escalon, 3);
  });

  it('dos fallos seguidos bajan un escalón; con uno no basta', () => {
    const arriba = seguidos(nuevoEstado(), TABLAS, ['primera', 'primera', 'primera', 'primera', 'primera', 'primera']);
    assert.equal(arriba.escalon, 3);
    const uno = apuntar(arriba.estado, TABLAS, 'corregido');
    assert.equal(uno.escalon, 3);
    assert.equal(uno.cambio, null);
    const dos = apuntar(uno.estado, TABLAS, 'corregido');
    assert.equal(dos.escalon, 2);
    assert.equal(dos.cambio, 'baja');
  });

  it('los dos fallos tienen que ser seguidos: un acierto en medio los borra', () => {
    const arriba = seguidos(nuevoEstado(), TABLAS, ['primera', 'primera', 'primera']);
    const r = seguidos(arriba.estado, TABLAS, ['corregido', 'primera', 'corregido']);
    assert.equal(r.escalon, 2);
    assert.equal(apuntar(r.estado, TABLAS, 'corregido').escalon, 1);
  });

  it('nunca baja del 1: fallar veinte veces seguidas deja la destreza en el 1', () => {
    const r = seguidos(nuevoEstado(), TABLAS, new Array(20).fill('corregido'));
    assert.equal(r.escalon, 1);
    assert.ok(r.cambios.every((c) => c === null), 'en el escalón 1 no hay nada que bajar');
  });

  it('nunca sube del 3: acertar treinta veces seguidas deja la destreza en el 3', () => {
    const r = seguidos(nuevoEstado(), TABLAS, new Array(30).fill('primera'));
    assert.equal(r.escalon, 3);
    assert.deepEqual(r.cambios.filter((c) => c !== null), ['sube', 'sube']);
  });

  it('una respuesta que no cuenta no mueve nada: ni rompe una racha de aciertos ni suma un fallo', () => {
    const conAciertos = seguidos(nuevoEstado(), TABLAS, ['primera', 'primera', 'no-cuenta', 'no-cuenta', 'primera']);
    assert.equal(conAciertos.escalon, 2, 'los tres aciertos siguen siendo seguidos');
    const arriba = seguidos(nuevoEstado(), TABLAS, ['primera', 'primera', 'primera']);
    const conFallos = seguidos(arriba.estado, TABLAS, ['corregido', 'no-cuenta', 'corregido']);
    assert.equal(conFallos.escalon, 1, 'los dos fallos siguen siendo seguidos');
    const soloPrisas = seguidos(arriba.estado, TABLAS, new Array(10).fill('no-cuenta'));
    assert.equal(soloPrisas.escalon, 2);
    assert.deepEqual(soloPrisas.estado, arriba.estado);
  });

  it('una cuenta de otro escalón (un repaso del de abajo) no mueve la regla', () => {
    let estado = seguidos(nuevoEstado(), FILAS, ['primera', 'primera', 'primera']).estado; // va por el 2
    const repaso = apuntar(estado, FILAS, 'corregido', REGLA_FIJA, { escalon: 1 });
    assert.deepEqual(repaso.estado, estado);
    estado = apuntar(estado, FILAS, 'corregido', REGLA_FIJA, { escalon: 2 }).estado;
    estado = apuntar(estado, FILAS, 'corregido', REGLA_FIJA, { escalon: 1 }).estado; // no cuenta: es del 1
    assert.equal(escalonDe(estado, FILAS), 2);
    assert.equal(apuntar(estado, FILAS, 'corregido', REGLA_FIJA, { escalon: 2 }).escalon, 1);
  });

  it('no cambia el estado que recibe: devuelve uno nuevo', () => {
    const antes = seguidos(nuevoEstado(), TABLAS, ['primera', 'primera']).estado;
    const copia = JSON.parse(JSON.stringify(antes));
    Object.freeze(antes);
    Object.freeze(antes[TABLAS]);
    const despues = apuntar(antes, TABLAS, 'primera').estado;
    assert.deepEqual(antes, copia);
    assert.notEqual(despues, antes);
    assert.equal(escalonDe(despues, TABLAS), 2);
  });

  it('el estado se puede guardar como texto y seguir después donde iba', () => {
    const antes = seguidos(nuevoEstado(), TABLAS, ['primera', 'primera', 'primera', 'primera', 'primera']).estado;
    const guardado = JSON.parse(JSON.stringify(antes));
    assert.deepEqual(guardado, antes);
    assert.equal(apuntar(guardado, TABLAS, 'primera').escalon, 3);
  });

  it('se niega a apuntar lo que no entiende', () => {
    assert.throws(() => apuntar(nuevoEstado(), TABLAS, 'acierto'), /Resultado desconocido/);
    assert.throws(() => apuntar(nuevoEstado(), TABLAS, true), /Resultado desconocido/);
    assert.throws(() => apuntar(nuevoEstado(), '', 'primera'), /destreza/);
    assert.throws(() => escalonDe(nuevoEstado(), undefined), /destreza/);
    assert.throws(() => apuntar(nuevoEstado(), TABLAS, 'primera', { empieza_en: 1 }), /regla/);
    assert.throws(() => crearReglaFija({ ...REGLA_FIJA, empieza_en: 4 }), /escalón de salida/);
    assert.throws(() => crearReglaFija({ ...REGLA_FIJA, minimo: 3, maximo: 1 }), /mínimo/);
  });

  it('con 20 000 respuestas al azar nunca se sale del 1 al 3 y coincide con la regla escrita por otro camino', () => {
    for (let semilla = 1; semilla <= 200; semilla++) {
      const azar = crearAzar(semilla);
      const acierto = azar.siguiente(); // un niño distinto en cada semilla: de casi todo mal a casi todo bien
      let estado = nuevoEstado();
      const historia = [];
      let anterior = 1;
      for (let i = 0; i < 100; i++) {
        const tirada = azar.siguiente();
        const resultado = tirada < 0.08 ? 'no-cuenta' : (azar.siguiente() < acierto ? 'primera' : 'corregido');
        historia.push(resultado);
        const salida = apuntar(estado, TABLAS, resultado);
        estado = salida.estado;
        assert.ok([1, 2, 3].includes(salida.escalon), `semilla ${semilla}: escalón ${salida.escalon}`);
        assert.ok(Math.abs(salida.escalon - anterior) <= 1, `semilla ${semilla}: salta de ${anterior} a ${salida.escalon}`);
        assert.equal(salida.cambio, salida.escalon > anterior ? 'sube' : salida.escalon < anterior ? 'baja' : null);
        assert.equal(salida.escalon, escalonPorOtroCamino(historia), `semilla ${semilla}, respuesta ${i + 1}: ${historia.join(' ')}`);
        anterior = salida.escalon;
      }
    }
  });

  it('quien acierta casi siempre acaba arriba y quien falla casi siempre acaba abajo', () => {
    const dondeAcaba = (acierto) => {
      const cuenta = { 1: 0, 2: 0, 3: 0 };
      for (let semilla = 1; semilla <= 300; semilla++) {
        const azar = crearAzar(semilla);
        let estado = nuevoEstado();
        for (let i = 0; i < 30; i++) estado = apuntar(estado, TABLAS, azar.siguiente() < acierto ? 'primera' : 'corregido').estado;
        cuenta[escalonDe(estado, TABLAS)] += 1;
      }
      return cuenta;
    };
    const bueno = dondeAcaba(0.92);
    const flojo = dondeAcaba(0.35);
    assert.ok(bueno[3] > 250, `con el 92 % de aciertos acaban en el 3 solo ${bueno[3]} de 300`);
    assert.ok(flojo[1] > 200, `con el 35 % de aciertos acaban en el 1 solo ${flojo[1]} de 300`);
  });
});

describe('Componer un turno o una ronda con la regla fija', () => {
  const panaderia = proto.destrezas.turnos.panaderia;
  const huerto = proto.destrezas.turnos.huerto;

  it('los clientes van alternando las destrezas del lugar, cada una en su escalón', () => {
    let estado = nuevoEstado();
    estado = seguidos(estado, panaderia[1], ['primera', 'primera', 'primera']).estado; // la segunda sube al 2
    const turno = componer(estado, { destrezas: panaderia, cuantas: 5 });
    assert.equal(turno.length, 5);
    assert.deepEqual(turno.map((c) => c.destreza), [panaderia[0], panaderia[1], panaderia[2], panaderia[3], panaderia[0]]);
    for (const c of turno) assert.equal(c.escalon, c.destreza === panaderia[1] ? 2 : 1);
    for (let i = 1; i < turno.length; i++) assert.notEqual(turno[i].destreza, turno[i - 1].destreza, 'dos clientes seguidos con la misma destreza');
  });

  it('«empieza_por» hace que dos turnos seguidos no arranquen por la misma destreza', () => {
    const primero = componer(nuevoEstado(), { destrezas: panaderia, cuantas: 3, empieza_por: 0 });
    const segundo = componer(nuevoEstado(), { destrezas: panaderia, cuantas: 3, empieza_por: 1 });
    assert.notEqual(primero[0].destreza, segundo[0].destreza);
    const quinto = componer(nuevoEstado(), { destrezas: panaderia, cuantas: 3, empieza_por: panaderia.length });
    assert.deepEqual(quinto, primero, 'da la vuelta a la lista');
  });

  it('con una sola destreza (el Huerto) se alternan los escalones: el suyo y el de abajo', () => {
    assert.equal(huerto.length, 1);
    const enElUno = componer(nuevoEstado(), { destrezas: huerto, cuantas: 5 });
    assert.deepEqual(enElUno.map((c) => c.escalon), [1, 1, 1, 1, 1], 'en el escalón 1 no hay ninguno debajo');
    const estado = seguidos(nuevoEstado(), huerto[0], new Array(6).fill('primera')).estado; // va por el 3
    const enElTres = componer(estado, { destrezas: huerto, cuantas: 5 });
    assert.deepEqual(enElTres.map((c) => c.escalon), [3, 2, 3, 2, 3]);
    assert.ok(enElTres.every((c) => c.destreza === huerto[0]));
  });

  it('sirve igual para la ronda de obra y para el turno corto de tres clientes', () => {
    const ronda = componer(nuevoEstado(), { destrezas: proto.destrezas.ronda_de_obra.destrezas, cuantas: 5 });
    assert.equal(ronda.length, 5);
    assert.equal(new Set(ronda.map((c) => c.destreza)).size, 3);
    assert.equal(componer(nuevoEstado(), { destrezas: panaderia, cuantas: 3 }).length, 3);
    assert.deepEqual(componer(nuevoEstado(), { destrezas: panaderia, cuantas: 0 }), []);
  });

  it('no cambia el estado y se niega con peticiones sin sentido', () => {
    const estado = Object.freeze(nuevoEstado());
    componer(estado, { destrezas: panaderia, cuantas: 5 });
    assert.deepEqual(estado, {});
    assert.throws(() => componer(estado, { destrezas: [], cuantas: 5 }), /al menos una destreza/);
    assert.throws(() => componer(estado, { destrezas: panaderia, cuantas: -1 }), /cuentas/);
    assert.throws(() => componer(estado, { destrezas: panaderia, cuantas: 2.5 }), /cuentas/);
    assert.throws(() => componer(estado, { destrezas: panaderia, cuantas: 5, empieza_por: -1 }), /empieza_por/);
  });
});

describe('La regla empaquetada para el hilo de la jornada', () => {
  it('con los números de datos/prototipo.json hace lo mismo que las funciones sueltas', () => {
    const { comentario, ...numeros } = proto.escalones;
    const regla = crearReglaFija(numeros);
    assert.equal(regla.nombre, 'regla-fija');
    assert.deepEqual({ ...regla.regla }, numeros);
    let estado = regla.nueva();
    assert.equal(regla.escalonDe(estado, TABLAS), 1);
    for (const r of ['primera', 'primera', 'primera']) estado = regla.apuntar(estado, TABLAS, r).estado;
    assert.equal(regla.escalonDe(estado, TABLAS), 2);
    assert.equal(regla.apuntar(estado, TABLAS, 'corregido', { escalon: 1 }).cambio, null);
    assert.deepEqual(regla.componer(estado, { destrezas: [TABLAS, FILAS], cuantas: 2 }), [{ destreza: TABLAS, escalon: 2 }, { destreza: FILAS, escalon: 1 }]);
  });

  it('admite otros números sin tocar el programa: la regla es un dato', () => {
    const exigente = crearReglaFija({ empieza_en: 2, minimo: 1, maximo: 4, suben_aciertos_seguidos: 2, bajan_fallos_seguidos: 1 });
    let estado = exigente.nueva();
    assert.equal(exigente.escalonDe(estado, TABLAS), 2);
    estado = exigente.apuntar(estado, TABLAS, 'primera').estado;
    estado = exigente.apuntar(estado, TABLAS, 'primera').estado;
    assert.equal(exigente.escalonDe(estado, TABLAS), 3);
    assert.equal(exigente.apuntar(estado, TABLAS, 'corregido').escalon, 2);
    // Un estado guardado con otra regla no saca a nadie de sus escalones.
    const deOtraRegla = { [TABLAS]: { escalon: 4, aciertos_seguidos: 0, fallos_seguidos: 0 } };
    assert.equal(escalonDe(deOtraRegla, TABLAS), 3);
  });
});
