// Prueba de la variante sin cuentas y del rato final (tarea 15 de diseno/09-entrega-0-prototipo.md,
// apartado 4.4).
//
// Uso:  node --test apps/matemopolis/pruebas/rato-final.test.js      (o, desde apps/matemopolis/:  node --test)
//
// Qué vigila, con el robot del prototipo jugando la hora entera por el hilo de la jornada:
//   1. Los puestos impares juegan el rato final con cuentas y los pares sin cuentas, sin tocar nada.
//   2. Los ritmos de datos/prototipo.json («caja_cada_seg» y «luz_del_farol_cada_seg») salen
//      de lo que hace el robot medio con cuentas en esos mismos ocho minutos. Desde la decisión 4
//      de Pablo (30-11) cada caja es la de un cliente: más cajas, más pequeñas y más seguidas,
//      con los mismos ladrillos que las dos cajas de turno de antes, y nunca 40 s sin nada que pulsar
//      con una obra en marcha (sin obra y sin ladrillos, lo primero es la caja del segundo 45).
//   3. Con esos dos ritmos, el robot sin cuentas termina con las mismas inauguraciones que el
//      robot medio. Y la prueba se entera: con los dos ritmos de antes del ajuste, no pasa.
//   4. Lo «quieto teniendo algo que hacer» (fila 6 del piloto) no sale mal por construcción: se
//      juega el rato con el medidor de la pantalla (prototipo/ui/quieto.js) y un reloj de prueba.
//
// Cada partida se juega dos veces con la misma semilla, una en un puesto impar y otra en uno
// par: hasta el rato final son la misma partida, así que la comparación es partida a partida.

import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import { leerDatos, montarHilo, jugarSesion, ROBOTS_DEL_PROTOTIPO } from '../herramientas/robot-prototipo.js';
import { semillaDe } from '../nucleo/azar.js';
import { crearMedidorDeLoQuieto } from '../prototipo/ui/quieto.js';
import { hayAlgoQueHacer } from '../prototipo/ui/que-hacer.js';
import * as reg from '../nucleo/registro.js';
import * as eco from '../sim/economia.js';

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
    // Decisión 4: una caja por cliente, tan seguidas como las luces y entre una luz y la siguiente.
    assert.equal(RITMOS.caja_cada_seg, RITMOS.luz_del_farol_cada_seg, 'una caja entre cada dos luces');
    assert.ok(RITMOS.caja_cada_seg <= 60, 'mucho más seguidas que antes (una cada tres minutos)');
    assert.ok(Number.isInteger(RITMOS.caja_cada_seg) && Number.isInteger(RITMOS.luz_del_farol_cada_seg) && Number.isInteger(RITMOS.primera_caja_seg));
    // Las luces y las cajas se turnan: la primera luz llega a mitad de camino de la primera caja.
    const luces = [];
    for (let s = RITMOS.primera_luz_seg; s <= SEG_DEL_RATO; s += RITMOS.luz_del_farol_cada_seg) luces.push(s);
    for (let k = 0; k * RITMOS.caja_cada_seg + RITMOS.primera_caja_seg <= SEG_DEL_RATO; k += 1) assert.ok(!luces.includes(k * RITMOS.caja_cada_seg + RITMOS.primera_caja_seg), 'una caja llega en el mismo segundo que una luz');
    assert.ok(RITMOS.primera_luz_seg < RITMOS.primera_caja_seg && RITMOS.primera_luz_seg < 40, 'lo primero llega antes de 40 segundos');
    // Caben todas: la última llega antes del timbre.
    const clientes = RITMOS.turno_medio.length * RITMOS.turnos_medios_en_el_rato;
    assert.ok(RITMOS.primera_caja_seg + (clientes - 1) * RITMOS.caja_cada_seg < SEG_DEL_RATO, 'la última caja llega después del timbre');
  });

  it('con los mismos ladrillos que antes: las cajas de dos turnos medios, cliente a cliente', () => {
    // Antes eran dos cajas de turno medio (45 + 45). Ahora son los diez clientes de esos dos turnos.
    let { sesion } = jugarSesion(HILO, { robot: ROBOTS_DEL_PROTOTIPO.medio, puesto: 2, semilla: semillaDe(1, 'partida', 3), hasta: 'puertas' });
    let ms = sesion.registro.estado.ultimo_ms;
    const hacer = (accion) => { const r = HILO.aplicar(sesion, accion, ms); sesion = r.sesion; return r; };
    hacer({ tipo: 'empezar-fase' });
    hacer({ tipo: 'pasar-de-fase' });
    hacer({ tipo: 'empezar-fase' });
    const cajas = [];
    for (let seg = 1; seg <= SEG_DEL_RATO && sesion.partida.jornada.abierta; seg += 1) {
      ms += 1000;
      for (const a of hacer({ tipo: 'tic' }).avisos.filter((x) => x.tipo === 'caja-de-tienda')) {
        cajas.push(a.ladrillos);
        const antes = sesion.partida.ladrillos;
        assert.equal(hacer({ tipo: 'recoger-caja-de-tienda', lugar: a.lugar }).ok, true);
        assert.equal(sesion.partida.ladrillos - antes, a.ladrillos, 'la caja trae lo que dice');
      }
    }
    const cajaDeTurno = eco.cajaDelTurno(sesion.partida, HILO.datos, { lugar: 'panaderia', resultados: RITMOS.turno_medio }).ladrillos;
    assert.equal(cajas.length, RITMOS.turno_medio.length * RITMOS.turnos_medios_en_el_rato);
    assert.equal(cajas.reduce((a, b) => a + b, 0), cajaDeTurno * RITMOS.turnos_medios_en_el_rato, `${cajas.join(' + ')}`);
    assert.deepEqual(cajas, [10, 10, 10, 10, 5, 10, 10, 10, 10, 5], 'cada cliente a la primera, su parte entera; el corregido, la mitad');
  });

  /**
   * Juega el rato sin cuentas por el hilo, segundo a segundo, pulsando cada cosa en cuanto sale
   * (caja, luz, compra o cinta). «prepara» puede cambiar la partida en las puertas. Devuelve el
   * segundo de la primera cosa pulsada y el rato más largo sin nada que pulsar.
   */
  function sinNadaQuePulsar(prepara = (partida) => partida) {
    let { sesion } = jugarSesion(HILO, { robot: ROBOTS_DEL_PROTOTIPO.medio, puesto: 2, semilla: semillaDe(1, 'partida', 0), hasta: 'puertas' });
    sesion = { ...sesion, partida: prepara(JSON.parse(JSON.stringify(sesion.partida))) };
    let ms = sesion.registro.estado.ultimo_ms;
    const hacer = (accion) => { const r = HILO.aplicar(sesion, accion, ms); sesion = r.sesion; return r; };
    hacer({ tipo: 'empezar-fase' });
    hacer({ tipo: 'pasar-de-fase' });
    if (HILO.vista(sesion).puede.recoger_caja > 0) hacer({ tipo: 'recoger-caja' });
    hacer({ tipo: 'empezar-fase' });
    let ultimo = 0;
    let masLargo = 0;
    let primera = null;
    for (let seg = 1; seg <= SEG_DEL_RATO && sesion.partida.jornada.abierta; seg += 1) {
      ms += 1000;
      hacer({ tipo: 'tic' });
      let hizo = false;
      for (let vueltas = 0; vueltas < 10; vueltas += 1) {
        const p = HILO.vista(sesion).puede;
        const cosa = p.inaugurar.length ? { tipo: 'inaugurar', obra: p.inaugurar[0] }
          : p.cajas_de_tienda.length ? { tipo: 'recoger-caja-de-tienda', lugar: p.cajas_de_tienda[0].lugar }
            : p.farol.length ? { tipo: 'usar-farol', obra: p.farol[0].obra }
              : sesion.partida.obras.length === 0 && p.comprar.length ? { tipo: 'comprar', obra: p.comprar[0].id } : null;
        if (!cosa) break;
        if (!hacer(cosa).ok) break;
        hizo = true;
      }
      if (hizo) { masLargo = Math.max(masLargo, seg - ultimo); ultimo = seg; primera ??= seg; }
    }
    masLargo = Math.max(masLargo, SEG_DEL_RATO - ultimo);
    return { primera, masLargo };
  }

  it('sin cuentas nunca pasan 40 segundos sin nada que pulsar (quien lo pulsa todo al salir, con una obra en marcha)', (t) => {
    const { masLargo } = sinNadaQuePulsar();
    t.diagnostic(`el rato más largo sin nada que pulsar: ${masLargo} s`);
    assert.ok(masLargo < 40, `${masLargo} s sin nada que pulsar`);
  });

  it('sin obra en marcha y sin ladrillos para comprar, lo primero es la caja del segundo 45 (la primera luz no se gasta)', (t) => {
    // Es el niño que lo tiene todo abierto y llega con 30 ladrillos, como se vio en Chromium: el
    // Aula de la llave corta cuesta 100 y la noche da 60. Se sabe y se dice (datos/prototipo.json).
    const todas = DATOS.prototipo.economia.calendario.semanas.filter((p) => p.semana <= DATOS.prototipo.parte_b.semana).flatMap((p) => p.abre);
    const { primera, masLargo } = sinNadaQuePulsar((partida) => ({
      ...partida, hechas: [...new Set([...partida.hechas, ...todas])], obras: [], por_inaugurar: [], ladrillos: 30, chispas_farol: 6,
    }));
    t.diagnostic(`primera cosa en el s ${primera}; el rato más largo sin nada que pulsar: ${masLargo} s`);
    assert.equal(primera, RITMOS.primera_caja_seg);
    assert.ok(masLargo <= RITMOS.primera_caja_seg, `${masLargo} s sin nada que pulsar`);
  });

  it('Reme enciende tantas luces como chispas gana el robot medio con cuentas, una arriba o una abajo', (t) => {
    const luces = Math.floor((SEG_DEL_RATO - RITMOS.primera_luz_seg) / RITMOS.luz_del_farol_cada_seg) + 1;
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

  it('las cajas llegan de una en una, por turno de las tiendas, a ritmo fijo', (t) => {
    const cajasPorPartida = G.sin.map((x) => x.cajas.length);
    for (const x of G.sin) {
      // Por la rueda: dos cajas seguidas nunca son de la misma tienda (con dos tiendas abiertas o más).
      for (let i = 1; i < x.cajas.length; i += 1) assert.notEqual(x.cajas[i], x.cajas[i - 1], `dos cajas seguidas de la misma tienda: ${x.cajas.join(', ')}`);
    }
    const turnos = media(G.con.map((x) => x.tareas));
    t.diagnostic(`cajas recogidas sin cuentas: ${r2(media(cajasPorPartida))} de media por partida; tareas empezadas con cuentas: ${r2(turnos)}`);
    assert.ok(media(cajasPorPartida) >= 9, 'sin cuentas hay una caja entre cada dos luces');
    // Por el hilo, segundo a segundo: nunca hay dos cajas nuevas en el mismo segundo, y la primera
    // llega antes de la mitad del rato.
    let sesion = jugarSesion(HILO, { robot: ROBOTS_DEL_PROTOTIPO.medio, puesto: 2, semilla: semillaDe(1, 'partida', 0), hasta: 'puertas' }).sesion;
    let ms = sesion.registro.estado.ultimo_ms;
    const hacer = (accion) => { const r = HILO.aplicar(sesion, accion, ms); sesion = r.sesion; return r; };
    hacer({ tipo: 'empezar-fase' }); // el «Seguir» del timbre: las puertas empiezan, y ya se puede salir de ellas
    hacer({ tipo: 'pasar-de-fase' });
    assert.equal(hacer({ tipo: 'empezar-fase' }).ok, true);
    const llegadas = [];
    for (let seg = 1; seg <= SEG_DEL_RATO && sesion.partida.jornada.abierta; seg += 1) {
      ms += 1000;
      const nuevas = hacer({ tipo: 'tic' }).avisos.filter((a) => a.tipo === 'caja-de-tienda');
      assert.ok(nuevas.length <= 1, `en el segundo ${seg} llegan ${nuevas.length} cajas a la vez`);
      if (nuevas.length) llegadas.push({ seg, lugar: nuevas[0].lugar });
    }
    t.diagnostic(`sin recoger ninguna, las cajas llegan en los segundos ${llegadas.map((c) => `${c.seg} (${c.lugar})`).join(', ')}`);
    assert.equal(llegadas[0].seg, RITMOS.primera_caja_seg);
    assert.ok(llegadas[0].seg < SEG_DEL_RATO / 2, 'la primera caja llega antes de la mitad del rato');
    // Sin recoger ninguna, cada tienda deja la suya y espera: llegan tantas como tiendas abiertas.
    assert.equal(new Set(llegadas.map((c) => c.lugar)).size, llegadas.length, 'una tienda con su caja esperando no deja otra');
    for (let i = 1; i < llegadas.length; i += 1) assert.equal(llegadas[i].seg - llegadas[i - 1].seg, RITMOS.caja_cada_seg);
  });

  it('los ladrillos de los dos grupos son los mismos, una caja arriba o abajo', (t) => {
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
    assert.ok(media(antes.sin.map((x) => x.chispas)) > media(antes.con.map((x) => x.chispas)) * 1.5, 'con una luz cada 22 segundos, sin cuentas hay casi el doble de chispas');
  });
});

// =============================================================================================
describe('4. «Quieto teniendo algo que hacer» mide lo mismo en los dos grupos', () => {
  const DESDE = DATOS.prototipo.medida.quieto_desde_seg;

  /**
   * Juega el rato final como lo juega la pantalla: un tic por segundo, el medidor de lo quieto
   * mirando lo que el hilo ofrece, y un niño que hace cada cosa ofrecida «reaccion» segundos
   * después de que salga (o nunca, con null). Devuelve el resumen del rato final del registro.
   */
  function jugarComoLaPantalla(puesto, reaccion, { pausaSeg = 0 } = {}) {
    let { sesion: s } = jugarSesion(HILO, { robot: ROBOTS_DEL_PROTOTIPO.medio, puesto, semilla: 5, hasta: 'puertas' });
    let ms = s.registro.estado.ultimo_ms;
    const medidor = crearMedidorDeLoQuieto({ desdeSeg: DESDE });
    const hacer = (accion) => { const r = HILO.aplicar(s, accion, ms); s = r.sesion; return r; };
    const pintar = () => medidor.poner(hayAlgoQueHacer(HILO.vista(s)), 'mapa', ms);
    const apuntarLoQuieto = (alTocar) => {
      for (const campos of medidor.mirar(ms, alTocar)) hacer({ tipo: 'apuntar', suceso: 'quieto', campos });
    };
    hacer({ tipo: 'empezar-fase' }); // el «Seguir» del timbre: las puertas empiezan, y ya se puede salir de ellas
    hacer({ tipo: 'pasar-de-fase' });
    if (HILO.vista(s).puede.recoger_caja > 0) hacer({ tipo: 'recoger-caja' });
    hacer({ tipo: 'empezar-fase' });
    medidor.empezar(ms);
    pintar();
    let ofrecidoDesde = null;
    const finMs = ms + SEG_DEL_RATO * 1000;
    // Hasta el timbre (con una cinta sin cortar la campana no se cierra sola: se para a los ocho minutos).
    while (HILO.vista(s).barra.campana.abierta && ms < finMs) {
      const p = HILO.vista(s).puede;
      // Solo lo que se hace con un clic en el mapa (las cuentas no: eso es otra pantalla).
      const cosa = p.inaugurar.length ? { tipo: 'inaugurar', obra: p.inaugurar[0] }
        : p.cajas_de_tienda.length ? { tipo: 'recoger-caja-de-tienda', lugar: p.cajas_de_tienda[0].lugar }
          : p.farol.length ? { tipo: 'usar-farol', obra: p.farol[0].obra }
            : p.comprar.length ? { tipo: 'comprar', obra: p.comprar[0].id } : null;
      if (!cosa) ofrecidoDesde = null;
      else if (ofrecidoDesde === null) ofrecidoDesde = ms;
      if (cosa && reaccion !== null && ms - ofrecidoDesde >= (reaccion + pausaSeg) * 1000) {
        apuntarLoQuieto(true); // el clic del niño
        assert.equal(hacer(cosa).ok, true);
        ofrecidoDesde = null;
        pintar();
        continue;
      }
      ms += 1000;
      apuntarLoQuieto(false);
      hacer({ tipo: 'tic' });
      pintar();
    }
    return reg.resumir(s.registro).rato_final;
  }

  it('sin cuentas, quien pulsa cada cosa a los 2 segundos de salir no pasa ni 30 s «quieto con algo que hacer»', () => {
    const r = jugarComoLaPantalla(2, 2);
    assert.equal(r.variante, 'sin-cuentas');
    assert.ok(r.seg_quieto_con_algo_que_hacer < 30, `da ${r.seg_quieto_con_algo_que_hacer} s`);
    assert.equal(r.seg_quieto_con_algo_que_hacer, 0, 'reaccionar en 2 segundos no es estar quieto teniendo algo que hacer');
    // Lo que sí hace es esperar: casi todo el rato no hay nada que pulsar.
    assert.ok(r.seg_quieto_sin_nada_que_hacer > 4 * 60, `esperando: ${r.seg_quieto_sin_nada_que_hacer} s`);
    // Y los segundos de reaccionar quedan apuntados aparte, unos pocos por cosa.
    assert.ok(r.seg_quieto_recien_ofrecido > 0 && r.seg_quieto_recien_ofrecido < 60, `reaccionando: ${r.seg_quieto_recien_ofrecido} s`);
    // Los tres trozos suman lo quieto fuera de una tarea.
    assert.ok(Math.abs(r.seg_quieto_con_algo_que_hacer + r.seg_quieto_sin_nada_que_hacer + r.seg_quieto_recien_ofrecido - r.seg_sin_tocar_fuera_de_tarea) < 0.01);
  });

  it('sin cuentas, quien deja cada cosa 30 segundos sin tocar sí sale «quieto con algo que hacer»', () => {
    const r = jugarComoLaPantalla(2, 30);
    assert.ok(r.seg_quieto_con_algo_que_hacer >= 60, `da ${r.seg_quieto_con_algo_que_hacer} s`);
  });

  it('con cuentas, quien no toca nada en todo el rato sale quieto con algo que hacer casi los ocho minutos', () => {
    const r = jugarComoLaPantalla(1, null);
    assert.equal(r.variante, 'con-cuentas');
    assert.ok(r.seg_quieto_con_algo_que_hacer >= SEG_DEL_RATO - 2 * DESDE, `da ${r.seg_quieto_con_algo_que_hacer} s de ${SEG_DEL_RATO}`);
    assert.equal(r.seg_quieto_sin_nada_que_hacer, 0);
  });

  it('el medidor, paso a paso: 43 s esperando y 2 s de reacción no dan ni un segundo «con algo»', () => {
    const m = crearMedidorDeLoQuieto({ desdeSeg: 20 });
    m.poner(false, 'mapa', 0);
    const trozos = [];
    for (let t = 1; t <= 43; t += 1) trozos.push(...m.mirar(t * 1000, false));
    m.poner(true, 'mapa', 43_000); // sale la luz del farol
    trozos.push(...m.mirar(44_000, false), ...m.mirar(45_000, true)); // la pulsa a los 2 s
    assert.deepEqual(trozos, [
      { seg: 20, pantalla: 'mapa', con_algo_que_hacer: false },
      { seg: 20, pantalla: 'mapa', con_algo_que_hacer: false },
      { seg: 3, pantalla: 'mapa', con_algo_que_hacer: false },
      { seg: 2, pantalla: 'mapa', con_algo_que_hacer: false, recien_ofrecido: true },
    ]);
    // Si la deja 25 s sin tocar, esos 25 s sí son «con algo que hacer» (y se apuntan mientras dura).
    m.poner(false, 'mapa', 45_000);
    const otros = [];
    for (let t = 46; t <= 60; t += 1) otros.push(...m.mirar(t * 1000, false));
    m.poner(true, 'mapa', 60_000);
    for (let t = 61; t <= 84; t += 1) otros.push(...m.mirar(t * 1000, false));
    otros.push(...m.mirar(85_000, true));
    assert.deepEqual(otros, [
      { seg: 15, pantalla: 'mapa', con_algo_que_hacer: false },
      { seg: 20, pantalla: 'mapa', con_algo_que_hacer: true },
      { seg: 5, pantalla: 'mapa', con_algo_que_hacer: true },
    ]);
    // Menos de veinte segundos sin tocar no es «quieto»: no se apunta nada.
    m.poner(true, 'mapa', 85_000);
    assert.deepEqual(m.mirar(100_000, true), []);
  });
});
