// Los arreglos de la tercera ronda de pruebas del prototipo (29-11-2026) que se pueden mirar sin
// navegador: lo que encontraron los probadores en el hilo de la jornada y la prueba que lo habría
// cazado. Lo de pantalla (la puerta del maestro, «Léelo con calma», la cuenta de antes, el cajón
// de monedas, lo quieto) lo comprueba prototipo/herramientas/jugar.js en un navegador de verdad;
// lo quieto, además, rato-final.test.js (apartado 4), y la fila 3, analizar-piloto.test.js.
//
// Uso (desde apps/matemopolis/):  node --test pruebas/arreglos-ronda-3.test.js
//
// Lo que vigila:
//   1. Lo que no se ofrece no se admite: saltarse las puertas con la lámina del timbre delante,
//      ir de las puertas a otro sitio que no sea el rato final, y recoger la caja de una tienda
//      con el timbre ya sonado.
//   2. En una tarea no se repite un HECHO, aunque cambie el dueño («3 cajas de 6 lápices» y «3
//      estantes con 6 cuadernos»).
//   3. «Léelo con calma» vale una vez por pregunta: el problema pequeño, que acaba de aparecer,
//      tiene el suyo.
//   4. El panel cerrado sin comprar apunta los ladrillos que faltaban también con la cuadrilla ocupada.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { leerDatos, montarHilo, jugarSesion, ROBOTS_DEL_PROTOTIPO } from '../herramientas/robot-prototipo.js';
import { semillaDe } from '../nucleo/azar.js';

const DATOS = leerDatos();
const HILO = montarHilo(DATOS);
const P = DATOS.prototipo;

/** Una sesión jugada por el robot medio hasta una fase, que luego se sigue a mano. */
function desde(hasta, { puesto = 2, semilla = 7 } = {}) {
  const { sesion } = jugarSesion(HILO, { robot: ROBOTS_DEL_PROTOTIPO.medio, puesto, semilla, hasta });
  return seguirAMano(sesion, sesion.registro.estado.ultimo_ms);
}

function seguirAMano(sesion, desdeMs) {
  let s = sesion;
  let ms = desdeMs;
  const m = {
    get sesion() { return s; },
    vista: () => HILO.vista(s),
    hacer(accion, seg = 1) { ms += seg * 1000; const r = HILO.aplicar(s, accion, ms); s = r.sesion; return r; },
    si(accion, seg = 1) { const r = m.hacer(accion, seg); assert.ok(r.ok, `el hilo ha rechazado ${JSON.stringify(accion)}: ${r.motivo}`); return r; },
    acabarTarea() { for (let i = 0; i < 60 && s.tarea; i += 1) m.si({ tipo: 'responder', respuesta: m.vista().tarea.cuenta.solucion }, 5); },
  };
  return m;
}

/** Una sesión llevada a mano por el hilo hasta la campana de la parte B (como en la ronda 2). */
function enLaParteB({ puesto = 1, semilla = 11 } = {}) {
  const m = seguirAMano(HILO.nueva({ puesto, semilla, fecha: '2027-01-28', ahoraMs: 2_000_000 }), 2_000_000);
  for (let i = 0; i < 80 && (m.sesion.fase === 'entrada' || m.sesion.fase === 'parte-a'); i += 1) {
    const e = m.vista().paso.espera;
    if (e.accion === 'pulsar') m.si({ tipo: 'pulsar', boton: e.boton });
    else if (e.accion === 'comprar') m.si({ tipo: 'comprar', obra: e.una_de ? 'panaderia' : e.obra });
    else if (e.accion === 'tarea') { m.si({ tipo: 'empezar-tarea' }); m.acabarTarea(); } else if (e.accion === 'inaugurar') m.si({ tipo: 'inaugurar', obra: m.vista().puede.inaugurar[0] });
    else if (e.accion === 'elegir') m.si({ tipo: 'elegir', lista: e.lista, valor: e.lista === 'figuritas' ? 2 : 1 });
    else m.hacer({ tipo: 'tic' }, 10);
  }
  assert.equal(m.sesion.fase, 'parte-b');
  m.si({ tipo: 'recoger-caja' });
  m.si({ tipo: 'empezar-fase' });
  return m;
}

// =============================================================================================
describe('1. Lo que no se ofrece no se admite', () => {
  it('de las puertas no se sale con la lámina del timbre delante, ni a otro sitio que el rato final', () => {
    const m = desde('puertas');
    assert.equal(m.sesion.fase, 'puertas');
    assert.equal(m.vista().puede.pasar_de_fase ?? false, false, 'con la lámina delante no se ofrece salir');
    const conLamina = m.hacer({ tipo: 'pasar-de-fase' });
    assert.equal(conLamina.ok, false, 'con la lámina del timbre delante se ha saltado las puertas');
    assert.equal(conLamina.motivo, 'no-toca');
    assert.equal(m.sesion.fase, 'puertas');
    assert.equal(m.hacer({ tipo: 'empezar-fase' }).ok, true);
    for (const a of ['parte-b', 'terminar', 'enunciados']) {
      const r = m.hacer({ tipo: 'pasar-de-fase', a });
      assert.equal(r.ok, false, `de las puertas se ha ido a «${a}»`);
      assert.equal(m.sesion.fase, 'puertas');
    }
    assert.equal(m.hacer({ tipo: 'pasar-de-fase', a: 'rato-final' }).ok, true);
    assert.equal(m.sesion.fase, 'rato-final');
  });

  it('sin cuentas, con el timbre ya sonado y una cinta pendiente, la caja de una tienda no se recoge (ni se ofrece)', () => {
    // El momento se fabrica: en el rato final sin cuentas se compra una obra y se le deja poco
    // para acabar; se acaba antes del timbre y su cinta no se corta. Al llegar los ocho minutos
    // suena el timbre y solo queda la cinta, con una caja de tienda lista sin recoger.
    let visto = 0;
    for (let semilla = 1; semilla <= 10 && visto === 0; semilla += 1) {
      const m = desde('puertas', { puesto: 2, semilla });
      m.hacer({ tipo: 'empezar-fase' });
      m.hacer({ tipo: 'pasar-de-fase' });
      if (m.vista().puede.recoger_caja > 0) m.hacer({ tipo: 'recoger-caja' });
      m.hacer({ tipo: 'empezar-fase' });
      const compra = m.vista().puede.comprar[0];
      if (!compra) continue;
      m.si({ tipo: 'comprar', obra: compra.id });
      m.sesion.partida.obras[0].restante_seg = 30; // que acabe enseguida (estado fabricado para la prueba)
      // Con una cinta sin cortar, la jornada no se cierra sola: el timbre queda «pendiente».
      for (let seg = 0; seg < 60 * 10 && !m.sesion.timbre_pendiente; seg += 1) m.hacer({ tipo: 'tic' });
      const v = m.vista();
      const lista = Object.entries(m.sesion.sin?.cajas ?? {}).find(([, c]) => c.lista);
      if (!m.sesion.timbre_pendiente || v.puede.inaugurar.length === 0 || !lista) continue;
      assert.deepEqual(v.puede.cajas_de_tienda, [], 'con el timbre sonado se ofrece la caja de una tienda');
      const r = m.hacer({ tipo: 'recoger-caja-de-tienda', lugar: lista[0] }, 0);
      assert.equal(r.ok, false, 'se ha recogido una caja de tienda que no se ofrecía');
      // Cortadas las cintas, se sigue sin poder: la jornada ya está cerrada.
      for (const obra of v.puede.inaugurar) m.si({ tipo: 'inaugurar', obra }, 0);
      assert.equal(m.hacer({ tipo: 'recoger-caja-de-tienda', lugar: lista[0] }, 0).ok, false);
      visto += 1;
    }
    assert.ok(visto > 0, 'no se ha llegado nunca al momento que se quería mirar: la prueba no mira nada');
  });
});

// =============================================================================================
describe('2. En una tarea no se repite un hecho, aunque cambie el dueño', () => {
  it('en 60 sesiones de robot, ninguna tarea trae dos veces los mismos números de la misma destreza', () => {
    // Los números de una cuenta, por otro camino que el hilo: lo que la cuenta pide calcular.
    const hecho = (c) => `${c.destreza}|${JSON.stringify(Object.fromEntries(Object.entries(c.datos ?? {}).filter(([k, v]) => typeof v === 'number' && k !== 'escena').sort()))}`;
    let tareas = 0;
    let repetidas = 0;
    const ejemplos = [];
    for (const robot of [ROBOTS_DEL_PROTOTIPO.rapido, ROBOTS_DEL_PROTOTIPO.medio, ROBOTS_DEL_PROTOTIPO.lento]) {
      for (let k = 1; k <= 20; k += 1) {
        let lista = null; // los hechos de la tarea de ahora
        jugarSesion(HILO, {
          robot, puesto: 1, semilla: semillaDe(3, 'repes', k), hasta: 'puertas',
          alHacer: ({ resultado }) => {
            for (const a of resultado.avisos) {
              if (a.tipo === 'tarea-empieza') { lista = []; tareas += 1; continue; }
              if (a.tipo !== 'cuenta' || !lista || !['cuenta', 'gemelo', 'revancha'].includes(a.etapa)) continue;
              const c = HILO.vista(resultado.sesion).tarea?.cuenta;
              if (!c || !c.datos || c.fija) continue;
              const h = hecho(c);
              // La revancha y el gemelo son a propósito otra cuenta del mismo hecho: solo se mira
              // que no vuelva una cuenta NUEVA (etapa «cuenta») con un hecho ya visto en la tarea.
              if (a.etapa === 'cuenta' && lista.includes(h)) { repetidas += 1; if (ejemplos.length < 3) ejemplos.push(h); }
              lista.push(h);
            }
          },
        });
      }
    }
    assert.ok(tareas > 300, `solo ${tareas} tareas: la prueba no mira nada`);
    assert.equal(repetidas, 0, `hechos repetidos en una tarea: ${ejemplos.join('; ')}`);
  });
});

// =============================================================================================
describe('3. «Léelo con calma» vale una vez por pregunta', () => {
  it('tras el primer fallo, una errónea deprisa en el problema pequeño es «Léelo con calma», no un segundo fallo', () => {
    const PRISA = P.medida.respuesta_precipitada_ms / 1000;
    let mirado = 0;
    for (let semilla = 1; semilla <= 20 && mirado === 0; semilla += 1) {
      const m = enLaParteB({ semilla });
      const turno = m.vista().puede.turnos[0];
      if (!turno) continue;
      assert.equal(m.hacer({ tipo: 'empezar-tarea', clase: 'turno', lugar: turno.lugar ?? turno, llego_por: 'bocadillo' }).ok, true);
      const mala = (sol) => Object.fromEntries(Object.entries(sol).map(([k, v]) => [k, typeof v === 'number' ? v + 1 : v]));
      // Errónea a los 0,5 s: «Léelo con calma». Otra errónea, ya fuera del rato: primer fallo.
      const r1 = m.hacer({ tipo: 'responder', respuesta: mala(m.vista().tarea.cuenta.solucion) }, 0.5);
      assert.ok(r1.avisos.some((a) => a.tipo === 'lee-con-calma'));
      const r2 = m.hacer({ tipo: 'responder', respuesta: mala(m.vista().tarea.cuenta.solucion) }, 2);
      assert.ok(!r2.avisos.some((a) => a.tipo === 'lee-con-calma'), 'el segundo aviso de la misma pregunta no puede ser otro «Léelo con calma»');
      if (m.vista().tarea?.etapa !== 'pequeno') continue; // esta cuenta no tiene problema pequeño: otra semilla
      // El problema pequeño acaba de aparecer: una errónea a los 0,5 s tampoco cuenta.
      const fallosAntes = m.sesion.registro.sucesos.filter((x) => x.tipo === 'cuenta').length;
      const r3 = m.hacer({ tipo: 'responder', respuesta: mala(m.vista().tarea.cuenta.solucion) }, 0.5);
      assert.ok(r3.avisos.some((a) => a.tipo === 'lee-con-calma'), 'en el problema pequeño, una errónea deprisa ha contado como fallo');
      assert.equal(m.vista().tarea.etapa, 'pequeno', 'la errónea deprisa ha cambiado de pregunta');
      assert.equal(m.sesion.registro.sucesos.filter((x) => x.tipo === 'cuenta').length, fallosAntes);
      mirado += 1;
      assert.ok(PRISA > 0.5);
    }
    assert.ok(mirado > 0, 'ninguna semilla ha llegado a un problema pequeño: la prueba no mira nada');
  });
});

// =============================================================================================
describe('4. El panel cerrado sin comprar apunta los ladrillos que faltaban', () => {
  it('también con la cuadrilla ocupada (antes apuntaba null)', () => {
    let mirado = 0;
    for (let semilla = 1; semilla <= 20 && mirado === 0; semilla += 1) {
      const m = enLaParteB({ semilla });
      const comprable = m.vista().puede.comprar[0];
      if (!comprable) continue;
      m.hacer({ tipo: 'comprar', obra: comprable.id });
      const caja = m.vista().cajas.flatMap((c) => [c, ...(c.arreglos ?? [])]).find((c) => c.estado === 'con-llave' && c.faltan > 0);
      if (!caja || !m.sesion.partida.obras.length) continue;
      m.hacer({ tipo: 'abrir-panel', obra: caja.id });
      m.hacer({ tipo: 'cerrar-panel' });
      const panel = m.sesion.registro.sucesos.filter((x) => x.tipo === 'panel').pop();
      assert.equal(panel?.id, caja.id);
      assert.equal(panel.faltaban, caja.faltan, `el panel de ${caja.id} decía «te faltan ${caja.faltan}» y el suceso trae ${panel.faltaban}`);
      mirado += 1;
    }
    assert.ok(mirado > 0, 'no se ha llegado a un panel con ladrillos de menos y la cuadrilla ocupada');
  });
});
