// Pruebas del reloj (nucleo/reloj.js; apartado 4 de diseno/08-tecnica.md).
//
// Uso:  node --test apps/matemopolis/pruebas/reloj.test.js      (o, desde apps/matemopolis/:  node --test)
//
// La que importa es la segunda tanda: con el reloj de prueba, una jornada de 18 minutos (la
// parte B del prototipo) pasa en milésimas y da el timbre en su segundo, con las reglas de
// verdad de sim/economia.js.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { relojDeVerdad, relojDePrueba, diaEntero, DIA_CERO } from '../nucleo/reloj.js';
import * as eco from '../sim/economia.js';
import { diaDeLaFecha, DIA_CERO as DIA_CERO_DEL_CODIGO } from '../nucleo/codigo-barrio.js';

const datos = JSON.parse(fs.readFileSync(new URL('../datos/economia.json', import.meta.url), 'utf8'));

describe('El reloj de verdad y el de prueba', () => {
  it('el reloj de verdad da la hora del ordenador y la fecha local con la forma AAAA-MM-DD', () => {
    const reloj = relojDeVerdad();
    const antes = Date.now();
    const leida = reloj.ahoraMs();
    const despues = Date.now();
    assert.ok(leida >= antes && leida <= despues, 'la hora leída no cae entre las dos lecturas del ordenador');
    const d = new Date();
    const hoy = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
    // A medianoche en punto podría cambiar el día entre las dos lecturas: se admite el de después.
    const d2 = new Date();
    const hoy2 = [d2.getFullYear(), String(d2.getMonth() + 1).padStart(2, '0'), String(d2.getDate()).padStart(2, '0')].join('-');
    const dicha = reloj.hoy();
    assert.match(dicha, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(dicha === hoy || dicha === hoy2, `hoy() dice ${dicha} y el ordenador ${hoy}`);
  });

  it('el reloj de prueba está quieto: solo avanza cuando se le dice', () => {
    const reloj = relojDePrueba(5000, '2027-01-28');
    assert.equal(reloj.ahoraMs(), 5000);
    assert.equal(reloj.ahoraMs(), 5000);
    assert.equal(reloj.hoy(), '2027-01-28');
    assert.equal(reloj.avanzar(1500), 6500);
    assert.equal(reloj.ahoraMs(), 6500);
    reloj.avanzar(8 * 60 * 1000);
    assert.equal(reloj.ahoraMs(), 6500 + 480000);
    assert.equal(reloj.hoy(), '2027-01-28', 'la fecha no cambia sola');
  });

  it('el reloj de prueba cambia de día con ponerFecha, sin mover la hora', () => {
    const reloj = relojDePrueba(0, '2027-01-28');
    reloj.avanzar(1000);
    assert.equal(reloj.ponerFecha('2027-02-04'), '2027-02-04');
    assert.equal(reloj.hoy(), '2027-02-04');
    assert.equal(reloj.ahoraMs(), 1000);
  });

  it('el reloj de prueba se puede atrasar, para probar el reloj cambiado de un ordenador', () => {
    const reloj = relojDePrueba(10000);
    reloj.avanzar(-3600000);
    assert.equal(reloj.ahoraMs(), 10000 - 3600000);
  });

  it('dos relojes de prueba no se pisan', () => {
    const a = relojDePrueba(0);
    const b = relojDePrueba(0);
    a.avanzar(7000);
    assert.equal(a.ahoraMs(), 7000);
    assert.equal(b.ahoraMs(), 0);
  });

  it('se niega a recibir horas o fechas que no lo son', () => {
    assert.throws(() => relojDePrueba('ahora'), /milisegundos/);
    assert.throws(() => relojDePrueba(0, '28-01-2027'), /AAAA-MM-DD/);
    assert.throws(() => relojDePrueba(0, '2027-02-30'), /AAAA-MM-DD/);
    const reloj = relojDePrueba(0);
    assert.throws(() => reloj.avanzar('un rato'), /milisegundos/);
    assert.throws(() => reloj.avanzar(NaN), /milisegundos/);
    assert.throws(() => reloj.ponerFecha('mañana'), /AAAA-MM-DD/);
  });

  it('diaEntero cuenta los días desde el 1 de septiembre de 2026', () => {
    assert.equal(DIA_CERO, '2026-09-01');
    assert.equal(diaEntero('2026-09-01'), 0);
    assert.equal(diaEntero('2026-09-02'), 1);
    assert.equal(diaEntero('2026-09-30'), 29);
    assert.equal(diaEntero('2026-12-31'), 30 + 31 + 30 + 30); // septiembre, octubre, noviembre y diciembre menos un día
    assert.equal(diaEntero('2027-01-11'), 30 + 31 + 30 + 31 + 10);
    assert.equal(diaEntero('2027-09-01'), 365);
    assert.equal(diaEntero('2028-09-01'), 365 + 366, '2028 es bisiesto');
    assert.equal(diaEntero('2026-08-31'), -1);
    assert.throws(() => diaEntero('ayer'), /AAAA-MM-DD/);
    assert.throws(() => diaEntero('2027-13-01'), /AAAA-MM-DD/);
  });

  it('diaEntero es el mismo «día» que usa el código del barrio', () => {
    assert.equal(DIA_CERO, DIA_CERO_DEL_CODIGO);
    for (const fecha of ['2026-09-01', '2026-11-29', '2027-01-28', '2027-06-22', '2028-02-29']) {
      assert.equal(diaEntero(fecha), diaDeLaFecha(fecha), fecha);
    }
  });
});

describe('Una jornada entera con el reloj de prueba', () => {
  const MINUTOS = 18; // la parte B del prototipo
  const SEGUNDOS = MINUTOS * 60;

  // Juega una jornada como la pantalla: lee el reloj una vez por segundo y pone la partida al día.
  function jugar(reloj, minutos) {
    let partida = eco.abrirJornada(eco.crearPartida(datos), datos, { semana: 1, minutos }).partida;
    partida = eco.ponerAlDia(partida, datos, reloj.ahoraMs()).partida; // la primera lectura solo apunta la hora
    const timbres = [];
    for (let segundo = 1; segundo <= minutos * 60 + 30; segundo++) {
      reloj.avanzar(1000);
      const r = eco.ponerAlDia(partida, datos, reloj.ahoraMs());
      partida = r.partida;
      if (r.eventos.some((e) => e.tipo === 'timbre')) timbres.push(segundo);
    }
    return { partida, timbres };
  }

  it('una jornada de 18 minutos da el timbre en el segundo 1 080: ni antes ni después, y una sola vez', () => {
    const { partida, timbres } = jugar(relojDePrueba(1_000_000, '2027-01-28'), MINUTOS);
    assert.deepEqual(timbres, [SEGUNDOS]);
    assert.equal(partida.jornada.segundos, SEGUNDOS);
    assert.equal(partida.jornada.timbre, true);
    assert.equal(eco.segundosDeJornadaQueQuedan(partida), 0);
  });

  it('un segundo antes del timbre todavía no ha sonado', () => {
    const reloj = relojDePrueba(0);
    let partida = eco.abrirJornada(eco.crearPartida(datos), datos, { semana: 1, minutos: MINUTOS }).partida;
    partida = eco.ponerAlDia(partida, datos, reloj.ahoraMs()).partida;
    let sono = false;
    for (let segundo = 1; segundo < SEGUNDOS; segundo++) {
      reloj.avanzar(1000);
      const r = eco.ponerAlDia(partida, datos, reloj.ahoraMs());
      partida = r.partida;
      if (r.eventos.some((e) => e.tipo === 'timbre')) sono = true;
    }
    assert.equal(sono, false);
    assert.equal(eco.segundosDeJornadaQueQuedan(partida), 1);
    reloj.avanzar(1000);
    const ultimo = eco.ponerAlDia(partida, datos, reloj.ahoraMs());
    assert.deepEqual(ultimo.eventos.map((e) => e.tipo), ['timbre']);
  });

  it('esos 18 minutos de juego pasan en milésimas de reloj de pared', () => {
    const antes = process.hrtime.bigint();
    const { timbres } = jugar(relojDePrueba(0), MINUTOS);
    const milesimas = Number(process.hrtime.bigint() - antes) / 1e6;
    assert.deepEqual(timbres, [SEGUNDOS]);
    // 18 minutos son 1 080 000 milésimas; se pide que pasen, por lo menos, mil veces más deprisa.
    assert.ok(milesimas < 1080, `la jornada ha tardado ${milesimas.toFixed(1)} milésimas`);
  });

  it('con el reloj de prueba, una obra de 8 minutos termina en su segundo', () => {
    const reloj = relojDePrueba(0);
    let partida = eco.abrirJornada(eco.crearPartida(datos), datos, { semana: 1, minutos: MINUTOS }).partida;
    partida.ladrillos = 100;
    partida = eco.comprar(partida, datos, 'cancela', 1).partida;
    const duracion = eco.obraDelCatalogo(datos, 'cancela').obra_min * 60;
    partida = eco.ponerAlDia(partida, datos, reloj.ahoraMs()).partida;
    let terminada = null;
    for (let segundo = 1; segundo <= duracion + 5; segundo++) {
      reloj.avanzar(1000);
      const r = eco.ponerAlDia(partida, datos, reloj.ahoraMs());
      partida = r.partida;
      if (terminada === null && r.eventos.some((e) => e.tipo === 'obra-terminada')) terminada = segundo;
    }
    assert.equal(terminada, duracion);
  });

  it('si el reloj se atrasa una hora a mitad de jornada, ese salto no cuenta y la jornada sigue', () => {
    const reloj = relojDePrueba(10_000_000);
    let partida = eco.abrirJornada(eco.crearPartida(datos), datos, { semana: 1, minutos: MINUTOS }).partida;
    partida = eco.ponerAlDia(partida, datos, reloj.ahoraMs()).partida;
    for (let i = 0; i < 60; i++) { reloj.avanzar(1000); partida = eco.ponerAlDia(partida, datos, reloj.ahoraMs()).partida; }
    reloj.avanzar(-3600000);
    partida = eco.ponerAlDia(partida, datos, reloj.ahoraMs()).partida;
    assert.equal(partida.jornada.segundos, 60);
    for (let i = 0; i < 60; i++) { reloj.avanzar(1000); partida = eco.ponerAlDia(partida, datos, reloj.ahoraMs()).partida; }
    assert.equal(partida.jornada.segundos, 120);
  });
});
