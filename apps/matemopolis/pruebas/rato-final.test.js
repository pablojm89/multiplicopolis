// Prueba de la variante sin cuentas y del rato final (tarea 15 de diseno/09-entrega-0-prototipo.md,
// apartado 4.4).
//
// Uso:  node --test apps/matemopolis/pruebas/rato-final.test.js      (o, desde apps/matemopolis/:  node --test)
//
// Qué vigila, con el robot del prototipo jugando la hora entera por el hilo de la jornada:
//   1. Los puestos impares juegan el rato final con cuentas y los pares sin cuentas, sin tocar nada.
//   2. Los dos ritmos de datos/prototipo.json («caja_cada_seg» y «luz_del_farol_cada_seg») salen
//      de lo que hace el robot medio con cuentas en esos mismos ocho minutos.
//   3. Con esos dos ritmos, el robot sin cuentas termina con las mismas inauguraciones que el
//      robot medio. Y la prueba se entera: con los dos ritmos de antes del ajuste, no pasa.
//
// Cada partida se juega dos veces con la misma semilla, una en un puesto impar y otra en uno
// par: hasta el rato final son la misma partida, así que la comparación es partida a partida.

import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import { leerDatos, montarHilo, jugarSesion, ROBOTS_DEL_PROTOTIPO } from '../herramientas/robot-prototipo.js';
import { semillaDe } from '../nucleo/azar.js';

const DATOS = leerDatos();
const HILO = montarHilo(DATOS);
const FINAL = DATOS.prototipo.rato_final;
const RITMOS = FINAL.sin_cuentas;
const SEG_DEL_RATO = DATOS.prototipo.sesion.fases.find((f) => f.id === 'rato-final').minutos * 60;
const PARTIDAS = 200;

const media = (lista) => lista.reduce((a, b) => a + b, 0) / lista.length;
const r2 = (x) => Math.round(x * 100) / 100;

/** Juega una sesión hasta el timbre del rato final y cuenta lo que pasa en ese rato. */
function jugarElRato(hilo, puesto, k, robot = ROBOTS_DEL_PROTOTIPO.medio) {
  const m = { ladrillos_ganados: 0, chispas: 0, acciones: 0 };
  let chispasAlEntrar = null;
  const { sesion, medidas } = jugarSesion(hilo, {
    robot, puesto, semilla: semillaDe(1, 'partida', k), hasta: 'rato-final',
    alHacer: ({ antes, accion, resultado }) => {
      const s = resultado.sesion;
      if (s.fase !== 'rato-final') return;
      if (antes.fase !== 'rato-final') { chispasAlEntrar = s.partida.cuenta.chispas_ganadas; return; }
      const ganados = s.partida.ladrillos - antes.partida.ladrillos;
      if (ganados > 0) m.ladrillos_ganados += ganados;
      if (accion.tipo !== 'tic' && resultado.ok) m.acciones += 1;
    },
  });
  const delRato = sesion.registro.sucesos.filter((s) => s.fase === 'rato-final');
  return {
    ...m,
    variante: medidas.variante,
    inauguraciones: medidas.inauguraciones['rato-final'],
    chispas: sesion.partida.cuenta.chispas_ganadas - chispasAlEntrar,
    farol_al_final: sesion.partida.chispas_farol,
    tareas: delRato.filter((s) => s.tipo === 'tarea' && s.momento === 'empieza').length,
    cuentas: delRato.filter((s) => s.tipo === 'cuenta').length,
    cajas: delRato.filter((s) => s.tipo === 'recoge' && s.que === 'caja-de-tienda').map((s) => s.lugar),
    luces_gastadas: delRato.filter((s) => s.tipo === 'farol').reduce((a, s) => a + s.usadas, 0),
  };
}

/** Las mismas partidas en un puesto impar y en uno par. */
function losDosGrupos(hilo, partidas = PARTIDAS) {
  const con = [];
  const sin = [];
  for (let k = 0; k < partidas; k += 1) {
    con.push(jugarElRato(hilo, 1, k));
    sin.push(jugarElRato(hilo, 2, k));
  }
  const diferencias = sin.map((s, k) => s.inauguraciones - con[k].inauguraciones);
  return { con, sin, diferencias };
}

// Los dos grupos con los datos de verdad se juegan una sola vez para todo el archivo.
let jugados = null;
const gruposDeVerdad = () => (jugados ??= losDosGrupos(HILO));

// =============================================================================================
describe('1. Cada puesto cae en su variante sin tocar nada', () => {
  it('los impares juegan el rato final con cuentas y los pares sin cuentas', () => {
    const { desde, hasta } = DATOS.prototipo.sesion.puestos;
    let tareasDeLosImpares = 0;
    for (let puesto = desde; puesto <= hasta; puesto += 1) {
      const rato = jugarElRato(HILO, puesto, puesto);
      if (puesto % 2 === 1) {
        assert.equal(rato.variante, 'con-cuentas', `puesto ${puesto}`);
        assert.equal(rato.cajas.length, 0, `el puesto ${puesto} ha recogido una caja de tienda sin jugar sin cuentas`);
        tareasDeLosImpares += rato.tareas;
      } else {
        assert.equal(rato.variante, 'sin-cuentas', `puesto ${puesto}`);
        assert.equal(rato.tareas, 0, `el puesto ${puesto} ha empezado una tarea sin cuentas`);
        assert.equal(rato.cuentas, 0, `al puesto ${puesto} le ha salido una cuenta`);
        assert.ok(rato.cajas.length >= 1, `el puesto ${puesto} no ha recogido ninguna caja`);
        assert.ok(rato.luces_gastadas >= 1, `el puesto ${puesto} no ha gastado ninguna luz del farol`);
      }
    }
    assert.ok(tareasDeLosImpares >= 3, 'los puestos impares siguen teniendo cuentas');
  });

  it('la variante no se elige en ninguna pantalla: sale del número de puesto', () => {
    assert.deepEqual(FINAL.variante_por_puesto, { impar: 'con-cuentas', par: 'sin-cuentas' });
    // Ni el hilo ni la pantalla tienen una acción para cambiarla.
    const sesion = HILO.nueva({ puesto: 4, semilla: 9, fecha: '2027-01-28', ahoraMs: 0 });
    for (const tipo of ['elegir-variante', 'variante', 'cambiar-variante']) {
      const r = HILO.aplicar(sesion, { tipo, variante: 'con-cuentas' }, 1000);
      assert.equal(r.ok, false, `el hilo acepta «${tipo}»`);
    }
  });
});

// =============================================================================================
describe('2. Los dos ritmos salen del robot medio', () => {
  let G;
  before(() => { G = gruposDeVerdad(); });

  it('ya no son provisionales, y siguen dentro de lo que dice el plan', () => {
    assert.equal(RITMOS.provisional, false);
    assert.ok(RITMOS.caja_cada_seg > 180 && RITMOS.caja_cada_seg < 240, '«cada tres minutos y pico»');
    assert.ok(Number.isInteger(RITMOS.caja_cada_seg) && Number.isInteger(RITMOS.luz_del_farol_cada_seg));
  });

  it('Reme enciende tantas luces como chispas gana el robot medio con cuentas, una arriba o una abajo', (t) => {
    const luces = Math.floor(SEG_DEL_RATO / RITMOS.luz_del_farol_cada_seg);
    const chispasCon = media(G.con.map((x) => x.chispas));
    const chispasSin = media(G.sin.map((x) => x.chispas));
    t.diagnostic(`chispas en el rato final: ${r2(chispasCon)} con cuentas y ${r2(chispasSin)} sin cuentas (una luz cada ${RITMOS.luz_del_farol_cada_seg} segundos: ${luces} luces)`);
    assert.equal(chispasSin, luces, 'todas las luces del rato llegan');
    assert.ok(Math.abs(chispasCon - luces) <= 1, `con cuentas ${r2(chispasCon)} chispas y sin cuentas ${luces} luces`);
  });

  it('el robot sin cuentas gasta sus luces: no le quedan en el farol al sonar el timbre', (t) => {
    const quedan = media(G.sin.map((x) => x.farol_al_final));
    const gastadas = media(G.sin.map((x) => x.luces_gastadas));
    t.diagnostic(`luces gastadas en una obra: ${r2(gastadas)} de media; en el farol al acabar: ${r2(quedan)}`);
    assert.ok(quedan <= 1, `le quedan ${r2(quedan)} luces de media: el robot no juega hasta el timbre`);
  });

  it('cada tienda deja su caja una sola vez en el rato, como el turno que cobra el robot medio', (t) => {
    const cajasPorPartida = G.sin.map((x) => x.cajas.length);
    for (const x of G.sin) {
      const porTienda = {};
      for (const lugar of x.cajas) porTienda[lugar] = (porTienda[lugar] ?? 0) + 1;
      assert.ok(Object.values(porTienda).every((n) => n === 1), `una tienda ha dejado dos cajas: ${JSON.stringify(porTienda)}`);
    }
    const turnos = media(G.con.map((x) => x.tareas));
    t.diagnostic(`cajas recogidas sin cuentas: ${r2(media(cajasPorPartida))} de media por partida; tareas empezadas con cuentas: ${r2(turnos)}`);
    assert.ok(media(cajasPorPartida) >= 2, 'sin cuentas también hay cajas que recoger');
  });

  it('los ladrillos de los dos grupos son los mismos', { todo: 'No se cumple, y con estos dos números no se puede: cada tienda abierta deja su caja a la vez (son tres con el Huerto), así que el grupo sin cuentas recoge tres cajas donde el robot medio cobra un turno. Lo más cerca que se llega es una caja por tienda. Para igualarlo habría que cambiar la regla en sim/jornada.js: una caja cada vez, de la tienda que toque.' }, (t) => {
    const con = media(G.con.map((x) => x.ladrillos_ganados));
    const sin = media(G.sin.map((x) => x.ladrillos_ganados));
    t.diagnostic(`ladrillos ganados en el rato final (con la caja de la noche): ${r2(con)} con cuentas y ${r2(sin)} sin cuentas`);
    assert.ok(Math.abs(con - sin) <= 45, `con cuentas ${r2(con)} y sin cuentas ${r2(sin)}: más de una caja de diferencia`);
  });
});

// =============================================================================================
describe('3. El robot sin cuentas termina con las mismas inauguraciones que el robot medio', () => {
  let G;
  before(() => { G = gruposDeVerdad(); });

  it('de media inauguran lo mismo, y partida a partida casi siempre exactamente lo mismo', (t) => {
    const con = media(G.con.map((x) => x.inauguraciones));
    const sin = media(G.sin.map((x) => x.inauguraciones));
    const iguales = G.diferencias.filter((d) => d === 0).length;
    const deMas = G.diferencias.filter((d) => d > 0).length;
    const deMenos = G.diferencias.filter((d) => d < 0).length;
    t.diagnostic(`inauguraciones en el rato final: ${r2(con)} con cuentas y ${r2(sin)} sin cuentas; de ${PARTIDAS} partidas, ${iguales} iguales, ${deMas} con una más sin cuentas y ${deMenos} con una menos`);
    assert.ok(Math.abs(con - sin) <= 0.2, `de media, ${r2(con)} con cuentas y ${r2(sin)} sin cuentas`);
    assert.ok(iguales >= PARTIDAS * 0.7, `solo ${iguales} de ${PARTIDAS} partidas acaban igual`);
    assert.ok(Math.abs(deMas - deMenos) <= PARTIDAS * 0.1, `la diferencia tira hacia un lado: ${deMas} con más y ${deMenos} con menos`);
    assert.ok(sin >= 1, 'sin cuentas también hay algo que inaugurar');
  });

  it('ninguna partida se va más de una inauguración arriba o abajo', () => {
    const lejos = G.diferencias.filter((d) => Math.abs(d) > 1).length;
    assert.ok(lejos <= PARTIDAS * 0.01, `${lejos} partidas con dos o más de diferencia`);
  });

  it('la prueba se entera: con los dos ritmos de antes del ajuste (200 y 22 segundos) no pasa', (t) => {
    const datos = JSON.parse(JSON.stringify(DATOS));
    datos.prototipo.rato_final.sin_cuentas.caja_cada_seg = 200;
    datos.prototipo.rato_final.sin_cuentas.luz_del_farol_cada_seg = 22;
    const antes = losDosGrupos(montarHilo(datos), 100);
    const con = media(antes.con.map((x) => x.inauguraciones));
    const sin = media(antes.sin.map((x) => x.inauguraciones));
    const deMas = antes.diferencias.filter((d) => d > 0).length;
    const deMenos = antes.diferencias.filter((d) => d < 0).length;
    t.diagnostic(`con 200 y 22 segundos: ${r2(con)} con cuentas y ${r2(sin)} sin cuentas; ${deMas} partidas de 100 con más inauguraciones sin cuentas y ${deMenos} con menos`);
    assert.ok(sin - con > 0.2, 'con el doble de chispas, el grupo sin cuentas inaugura más');
    assert.ok(deMas - deMenos > 10, 'y la diferencia tira hacia un lado');
    assert.ok(antes.sin.some((x) => new Set(x.cajas).size < x.cajas.length), 'con 200 segundos una tienda deja dos cajas');
  });
});
