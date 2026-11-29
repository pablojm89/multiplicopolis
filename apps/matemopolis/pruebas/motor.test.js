// Pruebas de las reglas del motor de dominio.
// Se ejecutan con:  node --test pruebas/motor.test.js   (desde apps/matemopolis/)

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {
  DESTREZAS_DE_EJEMPLO, MEDALLAS, PARAMETROS, abrirDestreza, abrirJornada, adaptarMapaDelJuego,
  apartarDestreza, cerrarActividad, cerrarJornada, cerrarTanda, componerCuentaDeGestion,
  componerPedido, componerRevancha, componerRonda, componerTanda, componerTurno, crearPerfil,
  elegirEnAprendizaje, informe, libreta, misHuesos, prepararMapa, probabilidadDeAcierto,
  proponerLugares, puedeApartar, registrarRespuesta, repasosVencidos, talleresAbiertos,
  tamanoDePedido, tamanoDeTurno, vaDespacio,
} from '../dominio/motor.js';
import { simular } from '../herramientas/simular-aprendizaje.js';

const mapa = prepararMapa(DESTREZAS_DE_EJEMPLO);
const DIA = 20000;
const LUGARES_DE_TURNO = ['panaderia', 'papeleria', 'aula', 'huerto', 'conserjeria'];

/** Una respuesta directa al motor. Por defecto: acierto limpio en el escalón alto, en un turno. */
function responder(perfil, id, cambios = {}, elMapa = mapa) {
  const d = elMapa.porId[id];
  return registrarRespuesta(perfil, elMapa, {
    destreza: id,
    escalon: d.escalones.length,
    variante: d.variantes[0],
    papel: 'aprendizaje',
    modo: 'turno',
    resultado: 'primera',
    conAyuda: false,
    ms: 3000,
    hoy: DIA,
    ...cambios,
  });
}

/** Aciertos limpios en el escalón alto, rotando las variantes. */
function aciertos(perfil, id, cuantos, cambios = {}, elMapa = mapa) {
  const d = elMapa.porId[id];
  let ultima = null;
  for (let i = 0; i < cuantos; i++) {
    ultima = responder(perfil, id, { variante: d.variantes[i % d.variantes.length], ...cambios }, elMapa);
  }
  return ultima;
}

/** Cumple los criterios del oro en dos días (8 + 8 aciertos). Queda «pendiente» de confirmar. */
function cumplirCriterios(perfil, id, dia = DIA, elMapa = mapa) {
  aciertos(perfil, id, 8, { hoy: dia }, elMapa);
  aciertos(perfil, id, 8, { hoy: dia + 1 }, elMapa);
  return dia + 1;
}

/** Lleva una destreza hasta el oro: criterios en dos días y confirmación dos días después. */
function llevarAOro(perfil, id, dia = DIA, elMapa = mapa) {
  const diaCriterio = cumplirCriterios(perfil, id, dia, elMapa);
  const diaOro = diaCriterio + 2;
  let salida = null;
  for (let i = 0; i < elMapa.parametros.cuentasDeConfirmacion; i++) {
    salida = responder(perfil, id, { papel: 'confirmacion', hoy: diaOro }, elMapa);
  }
  return { diaOro, salida };
}

/** Juega una actividad entera respondiendo todo bien (o como diga «como»). */
function jugar(perfil, actividad, hoy, como = () => ({})) {
  const hechas = [];
  for (const c of actividad.cuentas) {
    const salida = registrarRespuesta(perfil, mapa, { ...c, resultado: 'primera', ms: 4000, hoy, ...como(c) });
    hechas.push({ ...c, ...salida });
  }
  return hechas;
}

const medalla = (perfil, id) => MEDALLAS[perfil.destrezas[id]?.medalla ?? 0];

// ---------------------------------------------------------------------------
// El mapa de ejemplo
// ---------------------------------------------------------------------------

test('el mapa de ejemplo tiene las 24 destrezas del apartado 12.2: 10 principales, 10 de práctica y 4 de 1.er ciclo', () => {
  assert.equal(mapa.lista.length, 24);
  assert.equal(mapa.lista.filter((d) => d.tipo === 'principal').length, 10);
  assert.equal(mapa.lista.filter((d) => d.tipo === 'practica').length, 10);
  assert.equal(mapa.lista.filter((d) => d.tipo === 'primer-ciclo').length, 4);
  assert.deepEqual(mapa.avisos, []);
  for (const d of mapa.lista) {
    assert.equal(d.escalones.length, 3);
    for (const id of d.prerrequisitos) assert.ok(mapa.porId[id], `${d.id} pide ${id}`);
  }
});

test('la fórmula del acierto: a igual habilidad y dificultad, mitad y mitad; con cuatro opciones, más', () => {
  assert.equal(probabilidadDeAcierto(0, 0), 0.5);
  assert.equal(probabilidadDeAcierto(0, 0, 0.25), 0.625);
  assert.ok(probabilidadDeAcierto(1.73, 0) > 0.84 && probabilidadDeAcierto(1.73, 0) < 0.86);
});

// ---------------------------------------------------------------------------
// Como mucho tres destrezas en aprendizaje
// ---------------------------------------------------------------------------

test('nunca hay más de tres destrezas en aprendizaje, y el tope vale para toda la jornada', () => {
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  for (let n = 0; n < 14; n++) {
    const hoy = DIA + n * 7;
    const j = abrirJornada(perfil, mapa, { hoy });
    assert.ok(j.enAprendizaje.length <= 3, `jornada ${n + 1}: ${j.enAprendizaje.length} en aprendizaje`);
    const lasTres = new Set(j.enAprendizaje);
    const vistas = new Set();
    // Una jornada larga: todos los lugares, dos pedidos y dos rondas, respondiendo todo bien.
    const actividades = [
      ...LUGARES_DE_TURNO.map((lugar) => () => componerTurno(perfil, mapa, { lugar, hoy })),
      () => componerPedido(perfil, mapa, { hoy }),
      () => componerRonda(perfil, mapa, { hoy }),
      () => componerPedido(perfil, mapa, { hoy }),
      () => componerRonda(perfil, mapa, { hoy }),
    ];
    for (const componer of actividades) {
      for (const c of jugar(perfil, componer(), hoy)) {
        if (c.papel === 'aprendizaje') vistas.add(c.destreza);
      }
    }
    assert.ok(vistas.size <= 3, `jornada ${n + 1}: ${vistas.size} destrezas como aprendizaje`);
    for (const id of vistas) assert.ok(lasTres.has(id), `${id} no era una de las tres de la jornada`);
    assert.deepEqual(perfil.jornada.enAprendizaje, [...lasTres], 'las tres no cambian a mitad de jornada');
    cerrarJornada(perfil, mapa, { hoy });
  }
  // Con todo bien durante 14 jornadas largas tiene que haber oros.
  assert.ok(libreta(perfil, mapa).some((x) => x.medalla === 'oro' || x.medalla === 'diamante'));
});

test('una destreza que termina a mitad de jornada no deja entrar una cuarta ese día', () => {
  const perfil = crearPerfil();
  const j1 = abrirJornada(perfil, mapa, { hoy: DIA });
  const [primera] = j1.enAprendizaje;
  aciertos(perfil, primera, 8, { hoy: DIA });
  cerrarJornada(perfil, mapa, { hoy: DIA });
  const j2 = abrirJornada(perfil, mapa, { hoy: DIA + 1 });
  assert.ok(j2.enAprendizaje.includes(primera));
  aciertos(perfil, primera, 8, { hoy: DIA + 1 });
  assert.equal(perfil.destrezas[primera].fase, 'pendiente');
  assert.deepEqual(perfil.jornada.enAprendizaje, j2.enAprendizaje);
  // Ya no se sirve como aprendizaje, y tampoco aparece ninguna nueva en su lugar.
  for (const lugar of [...LUGARES_DE_TURNO, 'obra', 'tablon']) {
    const actividad = lugar === 'obra' ? componerRonda(perfil, mapa, { hoy: DIA + 1 })
      : lugar === 'tablon' ? componerPedido(perfil, mapa, { hoy: DIA + 1 }) : componerTurno(perfil, mapa, { lugar, hoy: DIA + 1 });
    for (const c of actividad.cuentas) {
      if (c.papel === 'aprendizaje') {
        assert.notEqual(c.destreza, primera);
        assert.ok(j2.enAprendizaje.includes(c.destreza));
      }
    }
  }
});

test('el lugar solo pone el escenario: donde no encaja ninguna de las tres no hay cuentas de aprendizaje', () => {
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  const j = abrirJornada(perfil, mapa, { hoy: DIA });
  for (const lugar of LUGARES_DE_TURNO) {
    const turno = componerTurno(perfil, mapa, { lugar, hoy: DIA });
    const encajan = j.enAprendizaje.filter((id) => mapa.porId[id].lugares.includes(lugar));
    for (const c of turno.cuentas) {
      if (c.papel === 'aprendizaje') assert.ok(encajan.includes(c.destreza), `${c.destreza} no encaja en ${lugar}`);
      assert.ok(mapa.porId[c.destreza].lugares.includes(lugar) || c.papel === 'repaso' || c.papel === 'confirmacion');
    }
    if (!encajan.length) assert.ok(turno.cuentas.every((c) => c.papel !== 'aprendizaje'));
  }
});

test('las tres se eligen con variedad: algo para las tiendas, algo para el tablón y algo para la ronda', () => {
  const perfil = crearPerfil();
  const tres = elegirEnAprendizaje(perfil, mapa, DIA);
  assert.equal(tres.length, 3);
  const lugares = tres.flatMap((id) => mapa.porId[id].lugares);
  assert.ok(lugares.includes('tablon'));
  assert.ok(lugares.includes('obra'));
  assert.ok(lugares.some((l) => LUGARES_DE_TURNO.includes(l)));
});

test('una destreza cuyo lugar el niño no pisa cede su hueco a las dos jornadas', () => {
  const perfil = crearPerfil();
  let j = abrirJornada(perfil, mapa, { hoy: DIA });
  assert.ok(j.enAprendizaje.includes('leer-y-descomponer-hasta-9999'));
  for (let n = 0; n < 2; n++) {
    jugar(perfil, componerRonda(perfil, mapa, { hoy: DIA + n * 7 }), DIA + n * 7); // nunca va a la papelería
    cerrarJornada(perfil, mapa, { hoy: DIA + n * 7 });
    j = abrirJornada(perfil, mapa, { hoy: DIA + (n + 1) * 7 });
  }
  assert.ok(!j.enAprendizaje.includes('leer-y-descomponer-hasta-9999'));
  assert.ok(j.enAprendizaje.length <= 3);
});

test('el tema del Aula que no es una de las tres se sirve aparte y no amplía el cupo', () => {
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  const j = abrirJornada(perfil, mapa, { hoy: DIA });
  const cartel = 'tablas-del-2-5-y-10';
  assert.ok(!j.enAprendizaje.includes(cartel));
  const turno = componerTurno(perfil, mapa, { lugar: 'aula', hoy: DIA, cartel });
  assert.ok(turno.cuentas.every((c) => c.destreza === cartel && c.papel === 'tema'));
  jugar(perfil, turno, DIA);
  assert.ok(!perfil.jornada.enAprendizaje.includes(cartel));
  assert.equal(perfil.jornada.enAprendizaje.length, j.enAprendizaje.length);
});

// ---------------------------------------------------------------------------
// Repasos: como mucho un tercio
// ---------------------------------------------------------------------------

test('los repasos no pasan de un tercio de las respuestas de la jornada, aunque haya muchos vencidos', () => {
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  const conOro = mapa.lista.filter((d) => d.tipo === 'principal').slice(0, 8);
  for (const d of conOro) llevarAOro(perfil, d.id);
  const hoy = DIA + 30; // todos los repasos de los 7 días están vencidos
  assert.ok(repasosVencidos(perfil, mapa, hoy).length >= 8);
  abrirJornada(perfil, mapa, { hoy });
  const actividades = [
    () => componerTurno(perfil, mapa, { lugar: 'panaderia', hoy }),
    () => componerPedido(perfil, mapa, { hoy }),
    () => componerTurno(perfil, mapa, { lugar: 'papeleria', hoy }),
    () => componerRonda(perfil, mapa, { hoy }),
    () => componerTurno(perfil, mapa, { lugar: 'aula', hoy }),
    () => componerRonda(perfil, mapa, { hoy }),
  ];
  let huboRepasos = false;
  for (const componer of actividades) {
    const actividad = componer();
    jugar(perfil, actividad, hoy);
    const { respuestas, repasos } = perfil.jornada;
    assert.ok(repasos * 3 <= respuestas, `${repasos} repasos en ${respuestas} respuestas`);
    if (repasos) huboRepasos = true;
  }
  assert.ok(huboRepasos);
});

test('en una tienda, el repaso llega con un cliente habitual y en el escalón alto', () => {
  const perfil = crearPerfil();
  const { diaOro } = llevarAOro(perfil, 'dar-la-vuelta');
  const hoy = diaOro + 7;
  abrirJornada(perfil, mapa, { hoy });
  const turno = componerTurno(perfil, mapa, { lugar: 'panaderia', hoy });
  const repaso = turno.cuentas.find((c) => c.papel === 'repaso');
  assert.ok(repaso);
  assert.equal(repaso.destreza, 'dar-la-vuelta');
  assert.equal(repaso.escalon, 3);
  assert.equal(repaso.clienteHabitual, true);
  assert.equal(repaso.conApoyo, false);
});

test('un repaso de cálculo que no cabe en ninguna tienda va a la ronda de obra', () => {
  const perfil = crearPerfil();
  const { diaOro } = llevarAOro(perfil, 'resta-con-llevadas-hasta-999');
  const hoy = diaOro + 7;
  abrirJornada(perfil, mapa, { hoy });
  assert.ok(componerRonda(perfil, mapa, { hoy }).cuentas.some((c) => c.papel === 'repaso' && c.destreza === 'resta-con-llevadas-hasta-999'));
});

test('una ronda de obra nunca lleva problemas escritos', () => {
  const perfil = crearPerfil();
  abrirJornada(perfil, mapa, { hoy: DIA });
  for (const c of componerRonda(perfil, mapa, { hoy: DIA }).cuentas) {
    assert.ok(!mapa.porId[c.destreza].lugares.includes('tablon'));
  }
});

// ---------------------------------------------------------------------------
// Qué certifica una medalla de oro
// ---------------------------------------------------------------------------

test('camino completo: bronce, plata, criterios cumplidos, y el oro solo con el repaso posterior', () => {
  const perfil = crearPerfil();
  const id = 'dar-la-vuelta';
  aciertos(perfil, id, 3);
  assert.equal(medalla(perfil, id), 'bronce');
  aciertos(perfil, id, 5);
  assert.equal(medalla(perfil, id), 'plata');
  const eventos = [];
  for (let i = 0; i < 8; i++) eventos.push(...responder(perfil, id, { hoy: DIA + 1, variante: mapa.porId[id].variantes[i % 2] }).eventos);
  assert.ok(eventos.some((e) => e.tipo === 'criterios-cumplidos' && e.confirmarDesde === DIA + 3));
  assert.equal(perfil.destrezas[id].fase, 'pendiente');
  assert.equal(medalla(perfil, id), 'plata', 'sin el repaso posterior no hay oro');
  const confirmacion = responder(perfil, id, { papel: 'confirmacion', hoy: DIA + 3 });
  assert.equal(medalla(perfil, id), 'oro');
  assert.ok(confirmacion.eventos.some((e) => e.tipo === 'medalla' && e.medalla === 'oro' && e.estrella));
});

test('si se decide que la confirmación del oro sean dos cuentas, hacen falta las dos', () => {
  const exigente = prepararMapa(DESTREZAS_DE_EJEMPLO, { cuentasDeConfirmacion: 2 });
  const perfil = crearPerfil();
  const id = 'dar-la-vuelta';
  const hoy = cumplirCriterios(perfil, id, DIA, exigente) + 2;
  abrirJornada(perfil, exigente, { hoy });
  // En el primer turno solo cabe una (el tercio de repasos); la otra llega en el turno siguiente.
  const turno = componerTurno(perfil, exigente, { lugar: 'panaderia', hoy });
  assert.equal(turno.cuentas[0].papel, 'confirmacion');
  for (const c of turno.cuentas) registrarRespuesta(perfil, exigente, { ...c, resultado: 'primera', ms: 4000, hoy });
  assert.equal(medalla(perfil, id), 'plata');
  assert.equal(perfil.destrezas[id].confirmadas, 1);
  const otro = componerTurno(perfil, exigente, { lugar: 'papeleria', hoy });
  assert.equal(otro.cuentas[0].papel, 'confirmacion');
  registrarRespuesta(perfil, exigente, { ...otro.cuentas[0], resultado: 'primera', ms: 4000, hoy });
  assert.equal(medalla(perfil, id), 'oro');
});

test('el oro exige dos días distintos: treinta aciertos el mismo día no bastan', () => {
  const perfil = crearPerfil();
  aciertos(perfil, 'dar-la-vuelta', 30);
  assert.equal(perfil.destrezas['dar-la-vuelta'].fase, 'aprendiendo');
  assert.equal(medalla(perfil, 'dar-la-vuelta'), 'plata');
  aciertos(perfil, 'dar-la-vuelta', 1, { hoy: DIA + 1 });
  assert.equal(perfil.destrezas['dar-la-vuelta'].fase, 'pendiente');
});

test('el repaso que confirma el oro no se sirve hasta dos días después', () => {
  const perfil = crearPerfil();
  const diaCriterio = cumplirCriterios(perfil, 'dar-la-vuelta');
  assert.equal(repasosVencidos(perfil, mapa, diaCriterio + 1).length, 0);
  assert.equal(repasosVencidos(perfil, mapa, diaCriterio + 2).length, 1);
  // Y si la pantalla lo mandara antes de tiempo, no confirmaría nada.
  responder(perfil, 'dar-la-vuelta', { papel: 'confirmacion', hoy: diaCriterio + 1 });
  assert.equal(medalla(perfil, 'dar-la-vuelta'), 'plata');
});

test('la confirmación del oro es el primer cliente del turno siguiente', () => {
  const perfil = crearPerfil();
  const diaCriterio = cumplirCriterios(perfil, 'dar-la-vuelta');
  const hoy = diaCriterio + 7;
  abrirJornada(perfil, mapa, { hoy });
  const turno = componerTurno(perfil, mapa, { lugar: 'panaderia', hoy });
  assert.equal(turno.cuentas[0].papel, 'confirmacion');
  assert.equal(turno.cuentas[0].destreza, 'dar-la-vuelta');
  assert.ok(proponerLugares(perfil, mapa, { hoy })[0].lugar.match(/panaderia|papeleria/));
});

test('si falla la confirmación vuelve a aprendizaje y conserva la plata', () => {
  const perfil = crearPerfil();
  const diaCriterio = cumplirCriterios(perfil, 'dar-la-vuelta');
  const salida = responder(perfil, 'dar-la-vuelta', { papel: 'confirmacion', resultado: 'corregida', hoy: diaCriterio + 2 });
  assert.ok(salida.eventos.some((e) => e.tipo === 'confirmacion-fallada'));
  assert.equal(perfil.destrezas['dar-la-vuelta'].fase, 'aprendiendo');
  assert.equal(medalla(perfil, 'dar-la-vuelta'), 'plata');
});

test('lo hecho en un escalón más bajo no cuenta para el oro', () => {
  const perfil = crearPerfil();
  for (let dia = 0; dia < 3; dia++) aciertos(perfil, 'dar-la-vuelta', 10, { escalon: 2, hoy: DIA + dia });
  assert.equal(perfil.destrezas['dar-la-vuelta'].fase, 'aprendiendo');
  assert.equal(perfil.destrezas['dar-la-vuelta'].ult10.length, 0);
  assert.equal(medalla(perfil, 'dar-la-vuelta'), 'plata');
});

test('hacen falta 15 respuestas válidas y 9 de las últimas 10', () => {
  const perfil = crearPerfil();
  const otro = crearPerfil();
  aciertos(otro, 'dar-la-vuelta', 7);
  aciertos(otro, 'dar-la-vuelta', 7, { hoy: DIA + 1 });
  assert.equal(otro.destrezas['dar-la-vuelta'].fase, 'aprendiendo', 'con 14 respuestas aún no');
  aciertos(otro, 'dar-la-vuelta', 1, { hoy: DIA + 1 });
  assert.equal(otro.destrezas['dar-la-vuelta'].fase, 'pendiente', 'con 15, sí');

  aciertos(perfil, 'dar-la-vuelta', 7);
  aciertos(perfil, 'dar-la-vuelta', 5, { hoy: DIA + 1 });
  responder(perfil, 'dar-la-vuelta', { hoy: DIA + 1, resultado: 'corregida' });
  responder(perfil, 'dar-la-vuelta', { hoy: DIA + 1, resultado: 'fallo', ms: 9000 });
  aciertos(perfil, 'dar-la-vuelta', 8, { hoy: DIA + 1 });
  assert.equal(perfil.destrezas['dar-la-vuelta'].n, 22);
  assert.equal(perfil.destrezas['dar-la-vuelta'].fase, 'aprendiendo', '8 de las últimas 10 no bastan');
  aciertos(perfil, 'dar-la-vuelta', 1, { hoy: DIA + 1 });
  assert.equal(perfil.destrezas['dar-la-vuelta'].fase, 'pendiente', 'con 9 de las últimas 10, sí');
});

test('lo corregido y lo acertado con ayuda no cuentan para el dominio', () => {
  for (const cambio of [{ resultado: 'corregida' }, { conAyuda: true }]) {
    const perfil = crearPerfil();
    for (let dia = 0; dia < 3; dia++) aciertos(perfil, 'dar-la-vuelta', 10, { hoy: DIA + dia, ...cambio });
    assert.equal(medalla(perfil, 'dar-la-vuelta'), 'ninguna');
    assert.equal(perfil.destrezas['dar-la-vuelta'].fase, 'aprendiendo');
    assert.equal(perfil.destrezas['dar-la-vuelta'].limpios, 0);
  }
  // Pero lo corregido se cobra a medias y lo acertado con ayuda, entero.
  const perfil = crearPerfil();
  assert.equal(responder(perfil, 'dar-la-vuelta', { resultado: 'corregida' }).paga, 'media');
  assert.equal(responder(perfil, 'dar-la-vuelta', { conAyuda: true }).paga, 'entera');
  assert.equal(responder(perfil, 'dar-la-vuelta', { resultado: 'fallo', ms: 8000 }).paga, 'nada');
});

test('hace falta un acierto en cada variante y en el sentido inverso', () => {
  const perfil = crearPerfil();
  const id = 'tablas-del-2-5-y-10';
  for (let dia = 0; dia < 2; dia++) {
    for (let i = 0; i < 10; i++) responder(perfil, id, { variante: 'directa', hoy: DIA + dia });
  }
  assert.equal(perfil.destrezas[id].fase, 'aprendiendo', 'sabe 7 × 8 pero nadie le ha preguntado «¿56 entre 7?»');
  responder(perfil, id, { variante: 'inversa', hoy: DIA + 1 });
  assert.equal(perfil.destrezas[id].fase, 'pendiente');
});

test('el selector va pidiendo la variante que falta', () => {
  const perfil = crearPerfil();
  abrirJornada(perfil, mapa, { hoy: DIA });
  const pedido = componerPedido(perfil, mapa, { hoy: DIA });
  const deUna = pedido.cuentas.filter((c) => c.destreza === 'que-operacion-es').map((c) => c.variante);
  assert.equal(new Set(deUna).size, deUna.length, 'los problemas de un pedido son distintos entre sí');
});

test('en tablas y cálculo mental el oro pide respuesta ágil; en modo tranquilo, más días', () => {
  const id = 'sumar-y-restar-de-cabeza-hasta-100';
  const lento = crearPerfil();
  for (let dia = 0; dia < 3; dia++) aciertos(lento, id, 10, { hoy: DIA + dia, ms: 12000 });
  assert.equal(lento.destrezas[id].fase, 'aprendiendo', 'acierta, pero contando con los dedos');
  aciertos(lento, id, 10, { hoy: DIA + 3, ms: 4000 });
  assert.equal(lento.destrezas[id].fase, 'pendiente');

  const tranquilo = crearPerfil({ modoTranquilo: true });
  for (let dia = 0; dia < 2; dia++) aciertos(tranquilo, id, 10, { hoy: DIA + dia, ms: 12000 });
  assert.equal(tranquilo.destrezas[id].fase, 'aprendiendo', 'dos días no bastan en modo tranquilo');
  aciertos(tranquilo, id, 2, { hoy: DIA + 2, ms: 12000 });
  assert.equal(tranquilo.destrezas[id].fase, 'pendiente');
});

test('un dibujo que deja contar de uno en uno no vale para la plata ni para el oro', () => {
  const perfil = crearPerfil();
  for (let dia = 0; dia < 3; dia++) aciertos(perfil, 'filas-por-columnas', 10, { hoy: DIA + dia, conApoyo: true });
  assert.equal(medalla(perfil, 'filas-por-columnas'), 'bronce');
  assert.equal(perfil.destrezas['filas-por-columnas'].fase, 'aprendiendo');
});

test('desde plata el selector pide el dibujo que no deja contar', () => {
  const perfil = crearPerfil();
  abrirJornada(perfil, mapa, { hoy: DIA });
  const id = perfil.jornada.enAprendizaje.find((x) => mapa.porId[x].lugares.includes('papeleria'));
  let turno = componerTurno(perfil, mapa, { lugar: 'papeleria', hoy: DIA });
  const antes = turno.cuentas.find((c) => c.destreza === id);
  assert.equal(antes.conApoyo, true, 'antes del bronce, con apoyos');
  assert.equal(antes.sinContar, false);
  aciertos(perfil, id, 3, { escalon: 1 });
  assert.equal(medalla(perfil, id), 'bronce');
  aciertos(perfil, id, 10, { escalon: 1 });
  assert.equal(medalla(perfil, id), 'bronce', 'la plata no se gana en el escalón más bajo');
  aciertos(perfil, id, 8, { escalon: 2 });
  assert.equal(medalla(perfil, id), 'plata');
  turno = componerTurno(perfil, mapa, { lugar: 'papeleria', hoy: DIA });
  const despues = turno.cuentas.find((c) => c.destreza === id);
  assert.equal(despues.conApoyo, false);
  assert.equal(despues.sinContar, true);
});

test('una pregunta de dos opciones sin su número no cuenta; con su número, sí', () => {
  const perfil = crearPerfil();
  const sin = responder(perfil, 'me-llega', { opciones: 2 });
  assert.equal(sin.cuentaParaMedalla, false);
  assert.equal(perfil.destrezas['me-llega'].n, 0);
  const con = responder(perfil, 'me-llega', { opciones: 2, conNumero: true });
  assert.equal(con.cuentaParaMedalla, true);
  assert.equal(perfil.destrezas['me-llega'].n, 1);
});

test('una respuesta errónea en menos de segundo y medio no cuenta ni paga', () => {
  const perfil = crearPerfil();
  aciertos(perfil, 'dar-la-vuelta', 4);
  const antes = JSON.stringify(perfil.destrezas['dar-la-vuelta']);
  const salida = responder(perfil, 'dar-la-vuelta', { resultado: 'fallo', ms: 800 });
  assert.equal(salida.cuenta, false);
  assert.equal(salida.paga, 'nada');
  assert.equal(salida.precipitada, true);
  assert.equal(salida.aviso, 'leelo-con-calma');
  assert.equal(JSON.stringify(perfil.destrezas['dar-la-vuelta']), antes, 'el perfil no cambia');
  responder(perfil, 'dar-la-vuelta', { resultado: 'fallo', ms: 900 });
  const tercera = responder(perfil, 'dar-la-vuelta', { resultado: 'corregida', ms: 1000 });
  assert.ok(tercera.eventos.some((e) => e.tipo === 'precipitadas-seguidas'));
  // Un acierto rápido sí cuenta: quien se sabe la tabla responde deprisa.
  assert.equal(responder(perfil, 'dar-la-vuelta', { ms: 900 }).cuenta, true);
});

// ---------------------------------------------------------------------------
// La medalla no se quita, pero puede perder brillo
// ---------------------------------------------------------------------------

test('la medalla no se quita: con dos repasos fallados queda «por sacarle brillo» y sigue siendo de oro', () => {
  const perfil = crearPerfil();
  const id = 'dar-la-vuelta';
  const { diaOro } = llevarAOro(perfil, id);
  const primero = responder(perfil, id, { papel: 'repaso', resultado: 'corregida', hoy: diaOro + 7 });
  assert.ok(primero.eventos.some((e) => e.tipo === 'repaso-fallado'));
  assert.equal(perfil.destrezas[id].brillo, true, 'un solo fallo no quita el brillo');
  assert.equal(perfil.destrezas[id].prox, diaOro + 9, 'se vuelve a preguntar a los dos días');
  const segundo = responder(perfil, id, { papel: 'repaso', resultado: 'fallo', ms: 9000, hoy: diaOro + 9 });
  assert.ok(segundo.eventos.some((e) => e.tipo === 'brillo-perdido'));
  assert.equal(medalla(perfil, id), 'oro');
  const enLibreta = libreta(perfil, mapa).find((x) => x.id === id);
  assert.equal(enLibreta.medalla, 'oro');
  assert.equal(enLibreta.porSacarleBrillo, true);
  // El informe del maestro usa el estado real.
  assert.equal(informe(perfil, mapa, { hoy: diaOro + 9 }).find((x) => x.id === id).estado, 'por-sacarle-brillo');
  // Vuelve a ser candidata a aprendizaje y recupera el brillo al superar un repaso.
  assert.ok(elegirEnAprendizaje(perfil, mapa, diaOro + 11).includes(id));
  const tercero = responder(perfil, id, { papel: 'repaso', hoy: diaOro + 11 });
  assert.ok(tercero.eventos.some((e) => e.tipo === 'brillo-recuperado'));
  assert.equal(libreta(perfil, mapa).find((x) => x.id === id).porSacarleBrillo, false);
});

test('ninguna respuesta baja una medalla', () => {
  const perfil = crearPerfil();
  const id = 'dar-la-vuelta';
  const { diaOro } = llevarAOro(perfil, id);
  for (let i = 0; i < 40; i++) {
    responder(perfil, id, { papel: i % 2 ? 'repaso' : 'aprendizaje', resultado: 'fallo', ms: 9000, hoy: diaOro + 7 + i });
    assert.equal(medalla(perfil, id), 'oro');
  }
});

test('calendario de repasos de 2, 7, 16, 35 y 70 días; el diamante llega al superar el de 16', () => {
  assert.deepEqual(PARAMETROS.intervalosDeRepaso, [2, 7, 16, 35, 70]);
  const perfil = crearPerfil();
  const id = 'dar-la-vuelta';
  const { diaOro } = llevarAOro(perfil, id);
  const p = perfil.destrezas[id];
  assert.equal(p.prox, diaOro + 7);
  responder(perfil, id, { papel: 'repaso', hoy: diaOro + 7 });
  assert.equal(p.prox, diaOro + 7 + 16);
  assert.equal(medalla(perfil, id), 'oro');
  const salida = responder(perfil, id, { papel: 'repaso', hoy: diaOro + 23 });
  assert.equal(p.prox, diaOro + 23 + 35);
  assert.equal(medalla(perfil, id), 'diamante');
  assert.ok(salida.eventos.some((e) => e.medalla === 'diamante'));
  responder(perfil, id, { papel: 'repaso', hoy: diaOro + 58 });
  assert.equal(p.prox, diaOro + 58 + 70);
  responder(perfil, id, { papel: 'repaso', hoy: diaOro + 128 });
  assert.equal(p.prox, diaOro + 128 + 70, 'después, cada 70 días');
});

test('un repaso se cuenta como «vencido desde»: si se llega tarde, el siguiente parte del día en que se hizo', () => {
  const perfil = crearPerfil();
  const { diaOro } = llevarAOro(perfil, 'dar-la-vuelta');
  assert.equal(repasosVencidos(perfil, mapa, diaOro + 6).length, 0);
  assert.equal(repasosVencidos(perfil, mapa, diaOro + 20).length, 1);
  responder(perfil, 'dar-la-vuelta', { papel: 'repaso', hoy: diaOro + 20 });
  assert.equal(perfil.destrezas['dar-la-vuelta'].prox, diaOro + 36);
});

// ---------------------------------------------------------------------------
// El escalón
// ---------------------------------------------------------------------------

test('el escalón sube con cuatro aciertos limpios seguidos y baja con dos fallos seguidos', () => {
  const perfil = crearPerfil();
  const id = 'dar-la-vuelta';
  for (let i = 0; i < 4; i++) responder(perfil, id, { escalon: 1 });
  assert.equal(perfil.destrezas[id].esc, 2);
  for (let i = 0; i < 4; i++) responder(perfil, id, { escalon: 2 });
  assert.equal(perfil.destrezas[id].esc, 3);
  for (let i = 0; i < 12; i++) responder(perfil, id, { escalon: 3 });
  assert.equal(perfil.destrezas[id].esc, 3, 'no hay escalón por encima del que marca el currículo');
  responder(perfil, id, { escalon: 3, resultado: 'fallo', ms: 9000 });
  responder(perfil, id, { escalon: 3, resultado: 'corregida' });
  assert.equal(perfil.destrezas[id].esc, 2);
  for (let i = 0; i < 10; i++) responder(perfil, id, { escalon: perfil.destrezas[id].esc, resultado: 'fallo', ms: 9000 });
  assert.equal(perfil.destrezas[id].esc, 1, 'nunca por debajo del primero');
});

test('un turno con menos de la mitad de aciertos no cuenta para la estrella y baja de escalón', () => {
  const perfil = crearPerfil();
  const id = 'dar-la-vuelta';
  for (let i = 0; i < 8; i++) responder(perfil, id, { escalon: perfil.destrezas[id]?.esc ?? 1 });
  assert.equal(perfil.destrezas[id].esc, 3);
  const cierre = cerrarActividad(perfil, mapa, {
    respuestas: [
      { destreza: id, escalon: 3, papel: 'aprendizaje', limpio: false },
      { destreza: id, escalon: 3, papel: 'aprendizaje', limpio: true },
      { destreza: id, escalon: 3, papel: 'aprendizaje', limpio: false },
    ],
  });
  assert.equal(cierre.cuentaParaLaEstrella, false);
  assert.deepEqual(cierre.bajadas, [id]);
  assert.equal(perfil.destrezas[id].esc, 2);
  const bien = cerrarActividad(perfil, mapa, { respuestas: [{ destreza: id, escalon: 2, papel: 'aprendizaje', limpio: true }] });
  assert.equal(bien.cuentaParaLaEstrella, true);
  assert.equal(bien.redonda, true);
});

test('la revancha es una cuenta gemela en el escalón en el que el niño está ahora', () => {
  const perfil = crearPerfil();
  abrirJornada(perfil, mapa, { hoy: DIA });
  const turno = componerTurno(perfil, mapa, { lugar: 'papeleria', hoy: DIA });
  const fallada = turno.cuentas.find((c) => c.papel === 'aprendizaje');
  registrarRespuesta(perfil, mapa, { ...fallada, resultado: 'corregida', ms: 9000, hoy: DIA });
  const revancha = componerRevancha(perfil, mapa, fallada);
  assert.equal(revancha.destreza, fallada.destreza);
  assert.equal(revancha.papel, 'revancha');
  assert.equal(revancha.escalon, perfil.destrezas[fallada.destreza].esc);
});

// ---------------------------------------------------------------------------
// Quien va despacio
// ---------------------------------------------------------------------------

test('turnos y pedidos cortos: los marca el maestro o los detecta el motor por el ritmo del niño', () => {
  const marcado = crearPerfil({ turnosCortos: true, pedidoCorto: true });
  assert.equal(tamanoDeTurno(marcado, mapa), 3);
  assert.deepEqual(tamanoDePedido(marcado, mapa), { problemas: 1, dibujado: true });

  const perfil = crearPerfil();
  abrirJornada(perfil, mapa, { hoy: DIA });
  assert.equal(tamanoDeTurno(perfil, mapa), 5);
  assert.equal(tamanoDePedido(perfil, mapa).problemas, 3);
  for (let i = 0; i < 8; i++) responder(perfil, 'dar-la-vuelta', { escalon: 1, ms: 60000 });
  assert.equal(vaDespacio(perfil, mapa), true);
  const turno = componerTurno(perfil, mapa, { lugar: 'panaderia', hoy: DIA });
  assert.equal(turno.cuentas.length, 3);
  assert.equal(turno.corto, true);
  assert.equal(componerPedido(perfil, mapa, { hoy: DIA }).cuentas.length, 2, 'sin medidas de problemas, pedido de dos');
  for (let i = 0; i < 3; i++) responder(perfil, 'que-operacion-es', { escalon: 1, modo: 'pedido', ms: 200000, opciones: 4 });
  const pedido = componerPedido(perfil, mapa, { hoy: DIA });
  assert.equal(pedido.cuentas.length, 1);
  assert.equal(pedido.dibujado, true);
  // Y vuelve al turno normal cuando coge ritmo.
  for (let i = 0; i < 20; i++) responder(perfil, 'dar-la-vuelta', { escalon: 1, ms: 20000 });
  assert.equal(tamanoDeTurno(perfil, mapa), 5);
});

// ---------------------------------------------------------------------------
// «Esto aún no lo hemos dado»
// ---------------------------------------------------------------------------

test('«Esto aún no lo hemos dado»: tres usos por jornada, solo por debajo de plata, y aparta dos semanas', () => {
  const perfil = crearPerfil();
  llevarAOro(perfil, 'dar-la-vuelta', DIA - 30);
  const j = abrirJornada(perfil, mapa, { hoy: DIA });
  assert.equal(puedeApartar(perfil, mapa, 'dar-la-vuelta'), false, 'lo que ya tiene en oro no se puede apartar');
  const [a, b, c] = j.enAprendizaje;
  const salida = apartarDestreza(perfil, mapa, a, { hoy: DIA, lugar: 'papeleria' });
  assert.equal(salida.apartada, true);
  assert.equal(salida.hasta, DIA + 14);
  // La sustituta es un repaso que tenía pendiente, en el escalón alto: no una más fácil.
  assert.equal(salida.sustituta.destreza, 'dar-la-vuelta');
  assert.equal(salida.sustituta.escalon, 3);
  assert.ok(['repaso', 'repaso-adelantado', 'confirmacion'].includes(salida.sustituta.papel));
  // Sale de sus lugares.
  for (const lugar of mapa.porId[a].lugares.filter((l) => LUGARES_DE_TURNO.includes(l))) {
    assert.ok(componerTurno(perfil, mapa, { lugar, hoy: DIA }).cuentas.every((x) => x.destreza !== a));
  }
  assert.equal(apartarDestreza(perfil, mapa, b, { hoy: DIA }).apartada, true);
  assert.equal(apartarDestreza(perfil, mapa, c, { hoy: DIA }).apartada, true);
  assert.equal(puedeApartar(perfil, mapa, 'tablas-del-2-5-y-10'), false, 'tres usos por jornada como mucho');
  const resumen = cerrarJornada(perfil, mapa, { hoy: DIA });
  assert.deepEqual(resumen.apartadas, [a, b, c]);
  assert.equal(resumen.resguardo.heApartado.length, 3, 'queda anotado en el resguardo');
  // Una semana después sigue apartada; a las dos semanas vuelve sola a la cola.
  assert.ok(!abrirJornada(perfil, mapa, { hoy: DIA + 7 }).enAprendizaje.includes(a));
  cerrarJornada(perfil, mapa, { hoy: DIA + 7 });
  perfil.enAprendizaje = []; // como si los tres huecos estuvieran libres
  assert.ok(!elegirEnAprendizaje(perfil, mapa, DIA + 13).includes(a));
  assert.ok(elegirEnAprendizaje(perfil, mapa, DIA + 14).includes(a));
  assert.equal(informe(perfil, mapa, { hoy: DIA + 13 }).find((x) => x.id === a).estado, 'apartada');
  assert.notEqual(informe(perfil, mapa, { hoy: DIA + 14 }).find((x) => x.id === a).estado, 'apartada');
});

test('lo apartado sigue abierto en los talleres y vuelve a los lugares si el maestro lo abre', () => {
  const perfil = crearPerfil();
  const j = abrirJornada(perfil, mapa, { hoy: DIA });
  const [a] = j.enAprendizaje;
  apartarDestreza(perfil, mapa, a, { hoy: DIA });
  cerrarJornada(perfil, mapa, { hoy: DIA });
  assert.equal(componerTanda(perfil, mapa, { eleccion: { tipo: 'destreza', id: a }, hoy: DIA + 1 }).cuentas.length, 10);
  assert.equal(informe(perfil, mapa, { hoy: DIA + 1 }).find((x) => x.id === a).estado, 'apartada');
  abrirDestreza(perfil, mapa, a);
  assert.ok(abrirJornada(perfil, mapa, { hoy: DIA + 1 }).enAprendizaje.includes(a));
});

// ---------------------------------------------------------------------------
// El modo Entrenamiento
// ---------------------------------------------------------------------------

test('una tanda de taller son diez cuentas: dos de calentamiento, seis a su nivel y dos de otra cosa', () => {
  const perfil = crearPerfil();
  aciertos(perfil, 'sumar-y-restar-de-cabeza-hasta-100', 8); // ya sabe algo más: sirve de «otra cosa»
  const tanda = componerTanda(perfil, mapa, { eleccion: { tipo: 'destreza', id: 'leer-y-descomponer-hasta-9999' }, hoy: DIA });
  assert.equal(tanda.cuentas.length, 10);
  assert.deepEqual(tanda.cuentas.map((c) => c.papel), [
    'calentamiento', 'calentamiento', 'taller', 'taller', 'taller', 'taller', 'taller', 'taller', 'otra-cosa', 'otra-cosa',
  ]);
  assert.ok(tanda.cuentas.slice(0, 8).every((c) => c.destreza === 'leer-y-descomponer-hasta-9999'));
  assert.ok(tanda.cuentas.slice(8).every((c) => c.destreza !== 'leer-y-descomponer-hasta-9999'));
  assert.ok(tanda.cuentas.every((c) => c.modo === 'taller'));
  assert.equal(tanda.empiezaConEjemplo, true, 'si la destreza es nueva, empieza con un ejemplo resuelto');
});

test('el taller da bronce y plata el mismo día, con vecino de visita; nunca oro, ladrillos ni chispas', () => {
  const perfil = crearPerfil();
  const id = 'dar-la-vuelta';
  let eventos = [];
  for (let dia = 0; dia < 4; dia++) {
    for (let i = 0; i < 15; i++) {
      eventos = eventos.concat(responder(perfil, id, { modo: 'taller', papel: 'taller', hoy: DIA + dia, variante: mapa.porId[id].variantes[i % 2] }).eventos);
    }
  }
  assert.ok(eventos.some((e) => e.medalla === 'bronce' && e.enTaller));
  assert.ok(eventos.some((e) => e.medalla === 'plata' && e.enTaller));
  assert.equal(medalla(perfil, id), 'plata');
  assert.equal(perfil.destrezas[id].fase, 'aprendiendo', 'sesenta aciertos en cuatro días de taller no cumplen los días fuera del taller');
  assert.equal(libreta(perfil, mapa).find((x) => x.id === id).vecinoDeVisita, true);
  const cierre = cerrarTanda(perfil, mapa, { eleccion: { tipo: 'destreza', id }, aciertos: 9 });
  assert.equal(cierre.ladrillos, 0);
  assert.equal(cierre.chispas, 0);
  assert.equal(cierre.mejorTanda, 9);
  assert.equal(cierre.ventanasEncendidas, 1);
  // Con dos días en el modo normal se cumplen los criterios, y el oro se confirma fuera del taller.
  aciertos(perfil, id, 2, { hoy: DIA + 5 });
  aciertos(perfil, id, 2, { hoy: DIA + 6 });
  assert.equal(perfil.destrezas[id].fase, 'pendiente');
  responder(perfil, id, { modo: 'taller', papel: 'confirmacion', hoy: DIA + 9 });
  assert.equal(medalla(perfil, id), 'plata', 'en el taller no se confirma');
  responder(perfil, id, { papel: 'confirmacion', hoy: DIA + 9 });
  assert.equal(medalla(perfil, id), 'oro');
  assert.equal(libreta(perfil, mapa).find((x) => x.id === id).vecinoDeVisita, false, 'el vecino se queda a vivir');
});

test('lo entrenado en el taller tiene preferencia para entrar entre las tres', () => {
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  const id = 'resta-con-llevadas-hasta-999';
  assert.ok(!elegirEnAprendizaje(perfil, mapa, DIA).includes(id));
  // Para entrenarla hace falta su paso previo; aquí lo abre el maestro como taller recomendado.
  const tanda = componerTanda(perfil, mapa, { eleccion: { tipo: 'recomendado', id }, hoy: DIA });
  for (const c of tanda.cuentas) registrarRespuesta(perfil, mapa, { ...c, resultado: 'primera', ms: 5000, hoy: DIA });
  assert.equal(medalla(perfil, id), 'bronce');
  perfil.destrezas['suma-con-llevadas-hasta-999'] = { ...perfil.destrezas[id], fase: 'sabida' }; // su paso previo, ya sabido
  assert.ok(elegirEnAprendizaje(perfil, mapa, DIA + 1).includes(id));
});

test('en los talleres solo están abiertas las destrezas cuyos pasos previos ya tiene', () => {
  const perfil = crearPerfil(); // 3.º, primer trimestre
  const abiertos = Object.fromEntries(talleresAbiertos(perfil, mapa).map((t) => [t.id, t]));
  assert.equal(abiertos['sumar-y-restar-de-cabeza-hasta-100'].abierta, true, 'su paso previo es de 1.er ciclo: se supone sabido');
  assert.equal(abiertos['repartir-en-cajas-con-resto'].abierta, false, 'nadie de 3.º se mete en septiembre en las divisiones con resto');
  assert.equal(abiertos['repartir-en-cajas-con-resto'].motivo, 'todavia-no');
  const tanda = componerTanda(perfil, mapa, { eleccion: { tipo: 'destreza', id: 'repartir-en-cajas-con-resto' }, hoy: DIA });
  assert.equal(tanda.vacia, true);
  assert.equal(tanda.motivo, 'todavia-no');
  abrirDestreza(perfil, mapa, 'repartir-en-cajas-con-resto');
  assert.equal(talleresAbiertos(perfil, mapa).find((t) => t.id === 'repartir-en-cajas-con-resto').abierta, true, 'salvo que el maestro la abra');
});

test('«mis huesos» son las tres que peor lleva, y hay taller por lugar y repaso mezclado de lo dominado', () => {
  const perfil = crearPerfil();
  aciertos(perfil, 'dar-la-vuelta', 10, { escalon: 2 });
  for (let i = 0; i < 6; i++) responder(perfil, 'filas-por-columnas', { escalon: 1, resultado: i % 3 ? 'corregida' : 'primera' });
  for (let i = 0; i < 6; i++) responder(perfil, 'tablas-del-2-5-y-10', { escalon: 1, resultado: i % 2 ? 'corregida' : 'primera' });
  for (let i = 0; i < 6; i++) responder(perfil, 'que-operacion-es', { escalon: 1, resultado: 'corregida' });
  assert.deepEqual(misHuesos(perfil, mapa), ['que-operacion-es', 'filas-por-columnas', 'tablas-del-2-5-y-10']);
  const huesos = componerTanda(perfil, mapa, { eleccion: { tipo: 'huesos' }, hoy: DIA });
  assert.equal(huesos.cuentas.length, 10);
  assert.equal(new Set(huesos.cuentas.filter((c) => c.papel === 'taller').map((c) => c.destreza)).size, 3);

  const deLugar = componerTanda(perfil, mapa, { eleccion: { tipo: 'lugar', lugar: 'panaderia' }, hoy: DIA });
  assert.equal(deLugar.cuentas.length, 10);
  assert.ok(deLugar.cuentas.filter((c) => c.papel === 'taller').every((c) => mapa.porId[c.destreza].lugares.includes('panaderia')));

  const mezcla = componerTanda(perfil, mapa, { eleccion: { tipo: 'repaso-mezclado' }, hoy: DIA });
  assert.equal(mezcla.cuentas.length, 10);
  assert.ok(mezcla.cuentas.every((c) => perfil.destrezas[c.destreza].medalla >= 2));
  assert.equal(componerTanda(crearPerfil(), mapa, { eleccion: { tipo: 'repaso-mezclado' }, hoy: DIA }).vacia, true);
});

// ---------------------------------------------------------------------------
// Situar al niño y cuando va por detrás
// ---------------------------------------------------------------------------

test('las dos primeras jornadas empiezan por cuentas del curso anterior para situar al niño', () => {
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  abrirJornada(perfil, mapa, { hoy: DIA });
  const turno = componerTurno(perfil, mapa, { lugar: 'panaderia', hoy: DIA });
  const deSituar = turno.cuentas.filter((c) => c.papel === 'situar');
  assert.ok(deSituar.length >= 1);
  for (const c of deSituar) {
    const d = mapa.porId[c.destreza];
    assert.ok(d.ciclo === 1 || d.plan.trimestre < 2, 'solo se sitúa lo de antes');
  }
  // Tres aciertos seguidos: se da por sabida, sin medalla y sin ocupar hueco.
  const id = deSituar[0].destreza;
  for (let i = 0; i < 3; i++) registrarRespuesta(perfil, mapa, { ...deSituar[0], resultado: 'primera', ms: 4000, hoy: DIA });
  assert.ok(['sabida', 'situada'].includes(perfil.destrezas[id].fase));
  assert.equal(medalla(perfil, id), 'ninguna');
  assert.ok(libreta(perfil, mapa).every((x) => x.id !== id), 'en la libreta no hay casillas vacías');
});

test('quien tiene una laguna de 1.er ciclo la trabaja con su nombre y su medalla, antes que lo que se apoya en ella', () => {
  const perfil = crearPerfil();
  abrirJornada(perfil, mapa, { hoy: DIA });
  const previa = 'sumas-y-restas-sin-llevadas';
  const ronda = componerRonda(perfil, mapa, { hoy: DIA });
  const c = ronda.cuentas.find((x) => x.destreza === previa && x.papel === 'situar');
  assert.ok(c, 'la ronda sitúa el paso previo de 1.er ciclo');
  const salida = registrarRespuesta(perfil, mapa, { ...c, resultado: 'corregida', ms: 9000, hoy: DIA });
  assert.ok(salida.eventos.some((e) => e.tipo === 'no-situada' && e.laguna));
  cerrarJornada(perfil, mapa, { hoy: DIA });
  const j = abrirJornada(perfil, mapa, { hoy: DIA + 7 });
  assert.ok(j.enAprendizaje.includes(previa), 'la laguna entra entre las tres');
  assert.ok(!j.enAprendizaje.includes('sumar-y-restar-de-cabeza-hasta-100'), 'y lo que se apoya en ella espera');
  // Es una medalla de verdad.
  aciertos(perfil, previa, 8, { hoy: DIA + 7 });
  aciertos(perfil, previa, 8, { hoy: DIA + 8 });
  responder(perfil, previa, { papel: 'confirmacion', hoy: DIA + 10 });
  assert.equal(medalla(perfil, previa), 'oro');
  assert.equal(informe(perfil, mapa, { hoy: DIA + 10 }).find((x) => x.id === previa).ciclo, 1, 'el informe dice de qué ciclo es');
});

test('una destreza atascada dos jornadas seguidas sale en el resguardo y deja su hueco', () => {
  const perfil = crearPerfil();
  let resumen = null;
  let atascada = null;
  for (let n = 0; n < 2; n++) {
    const hoy = DIA + n * 7;
    const j = abrirJornada(perfil, mapa, { hoy });
    atascada ??= j.enAprendizaje.find((id) => mapa.porId[id].lugares.includes('papeleria'));
    for (let i = 0; i < 5; i++) responder(perfil, atascada, { escalon: 1, resultado: 'corregida', hoy });
    resumen = cerrarJornada(perfil, mapa, { hoy });
  }
  assert.deepEqual(resumen.atascadas, [atascada]);
  assert.deepEqual(resumen.resguardo.pideAyudaCon, [mapa.porId[atascada].nombre]);
  assert.equal(informe(perfil, mapa, { hoy: DIA + 8 }).find((x) => x.id === atascada).estado, 'atascada');
  assert.ok(!abrirJornada(perfil, mapa, { hoy: DIA + 14 }).enAprendizaje.includes(atascada));
});

// ---------------------------------------------------------------------------
// La jornada
// ---------------------------------------------------------------------------

test('una jornada cortada se retoma donde quedó, con las mismas tres', () => {
  const perfil = crearPerfil();
  const j1 = abrirJornada(perfil, mapa, { hoy: DIA });
  jugar(perfil, componerRonda(perfil, mapa, { hoy: DIA }), DIA);
  const j2 = abrirJornada(perfil, mapa, { hoy: DIA + 2 });
  assert.equal(j2, j1);
  assert.equal(j2.respuestas, 5);
  assert.equal(j2.numero, 1);
});

test('el resumen del timbre nombra un solo hueso, y acertarlo a la primera la próxima vez da la estrella de mejora', () => {
  const perfil = crearPerfil();
  const j = abrirJornada(perfil, mapa, { hoy: DIA });
  const [a, b] = j.enAprendizaje;
  responder(perfil, a, { escalon: 1, resultado: 'corregida' });
  responder(perfil, a, { escalon: 1, resultado: 'corregida' });
  responder(perfil, b, { escalon: 1, resultado: 'corregida' });
  responder(perfil, b, { escalon: 1 });
  const resumen = cerrarJornada(perfil, mapa, { hoy: DIA });
  assert.equal(resumen.hueso, a);
  assert.equal(resumen.resguardo.miHuesoDeHoy, mapa.porId[a].nombre);
  assert.equal(resumen.respuestas, 4);
  assert.equal(resumen.aLaPrimera, 1);
  assert.equal(resumen.corregidas, 3);
  assert.deepEqual(resumen.aprendido, []);
  abrirJornada(perfil, mapa, { hoy: DIA + 7 });
  assert.equal(perfil.jornada.hueso, a);
  const salida = responder(perfil, a, { escalon: 1, hoy: DIA + 7 });
  assert.ok(salida.eventos.some((e) => e.tipo === 'hueso-superado'));
  assert.ok(!responder(perfil, a, { escalon: 1, hoy: DIA + 7 }).eventos.some((e) => e.tipo === 'hueso-superado'), 'una sola vez');
});

test('el botón «Lo calculo yo» solo se ofrece con destrezas que sabe o que está aprendiendo', () => {
  const perfil = crearPerfil();
  const j = abrirJornada(perfil, mapa, { hoy: DIA });
  const suya = j.enAprendizaje[0];
  assert.equal(componerCuentaDeGestion(perfil, mapa, { destreza: suya, hoy: DIA }).papel, 'aprendizaje');
  assert.equal(componerCuentaDeGestion(perfil, mapa, { destreza: 'repartir-en-cajas-con-resto', hoy: DIA }), null);
});

// ---------------------------------------------------------------------------
// Tras el verano
// ---------------------------------------------------------------------------

test('tras el verano las medallas quedan por sacarles brillo y las dos primeras jornadas son de repaso', () => {
  const perfil = crearPerfil();
  const conOro = ['dar-la-vuelta', 'tablas-del-2-5-y-10', 'leer-y-descomponer-hasta-9999', 'que-operacion-es'];
  for (const id of conOro) llevarAOro(perfil, id);
  abrirJornada(perfil, mapa, { hoy: DIA + 10 });
  cerrarJornada(perfil, mapa, { hoy: DIA + 10 });
  const septiembre = DIA + 100;
  const j = abrirJornada(perfil, mapa, { hoy: septiembre });
  assert.equal(j.deRepaso, true);
  assert.deepEqual(j.paron.porSacarBrillo.sort(), [...conOro].sort());
  for (const id of conOro) {
    assert.equal(medalla(perfil, id), 'oro', 'la medalla no se quita');
    assert.equal(perfil.destrezas[id].brillo, false);
  }
  assert.ok(libreta(perfil, mapa).filter((x) => x.porSacarleBrillo).length === 4);
  // En estas jornadas no rige el tope de un tercio: el turno puede ser entero de repaso.
  const turno = componerTurno(perfil, mapa, { lugar: 'panaderia', hoy: septiembre });
  assert.ok(turno.cuentas.filter((c) => c.papel === 'repaso').length >= 2);
  // Superar un repaso devuelve el brillo.
  const repaso = turno.cuentas.find((c) => c.papel === 'repaso');
  const salida = registrarRespuesta(perfil, mapa, { ...repaso, resultado: 'primera', ms: 4000, hoy: septiembre });
  assert.ok(salida.eventos.some((e) => e.tipo === 'brillo-recuperado'));
  assert.equal(perfil.destrezas[repaso.destreza].brillo, true);
  // No se estrena nada nuevo en las jornadas de repaso.
  for (const id of j.enAprendizaje) assert.ok(perfil.destrezas[id].n > 0);
  cerrarJornada(perfil, mapa, { hoy: septiembre });
  assert.equal(abrirJornada(perfil, mapa, { hoy: septiembre + 2 }).deRepaso, true);
  cerrarJornada(perfil, mapa, { hoy: septiembre + 2 });
  assert.equal(abrirJornada(perfil, mapa, { hoy: septiembre + 4 }).deRepaso, false, 'a la tercera jornada vuelve el tope');
});

test('un parón corto (Navidad) no quita el brillo', () => {
  const perfil = crearPerfil();
  llevarAOro(perfil, 'dar-la-vuelta');
  abrirJornada(perfil, mapa, { hoy: DIA + 10 });
  cerrarJornada(perfil, mapa, { hoy: DIA + 10 });
  const j = abrirJornada(perfil, mapa, { hoy: DIA + 30 });
  assert.equal(j.deRepaso, false);
  assert.equal(perfil.destrezas['dar-la-vuelta'].brillo, true);
});

// ---------------------------------------------------------------------------
// Lo que se ve
// ---------------------------------------------------------------------------

test('las destrezas de práctica no llevan medalla y la libreta no tiene casillas vacías', () => {
  const perfil = crearPerfil();
  aciertos(perfil, 'completar-a-100-y-a-1000', 12);
  aciertos(perfil, 'dar-la-vuelta', 3);
  const hojas = libreta(perfil, mapa);
  assert.deepEqual(hojas.map((x) => x.id), ['dar-la-vuelta']);
  assert.equal(perfil.destrezas['completar-a-100-y-a-1000'].fase, 'sabida');
  assert.equal(informe(perfil, mapa, { hoy: DIA }).find((x) => x.id === 'completar-a-100-y-a-1000').medalla, null);
  for (const hoja of hojas) assert.ok(!('porcentaje' in hoja) && !('tiempo' in hoja));
});

test('el informe dice «datos insuficientes» cuando se ha preguntado poco, no «no lo sabe»', () => {
  const perfil = crearPerfil();
  for (let i = 0; i < 6; i++) responder(perfil, 'dar-la-vuelta', { escalon: 1, resultado: 'fallo', ms: 9000 });
  const fila = informe(perfil, mapa, { hoy: DIA }).find((x) => x.id === 'dar-la-vuelta');
  assert.equal(fila.estado, 'datos-insuficientes');
  for (let i = 0; i < 6; i++) responder(perfil, 'dar-la-vuelta', { escalon: 1, resultado: 'fallo', ms: 9000 });
  assert.equal(informe(perfil, mapa, { hoy: DIA }).find((x) => x.id === 'dar-la-vuelta').estado, 'aprendiendo');
});

// ---------------------------------------------------------------------------
// El motor entero, con alumnos robot
// ---------------------------------------------------------------------------

test('con alumnos robot: nunca más de tres en aprendizaje ni más de un tercio de repasos, en ningún trimestre', () => {
  for (const robot of ['rapido', 'medio', 'lento', 'lagunas', 'adivina']) {
    for (const [jornadasPorSemana, respuestasPorJornada] of [[1, 15], [2, 20], [3, 30]]) {
      for (let semilla = 1; semilla <= 4; semilla++) {
        const t = simular({ robot, jornadasPorSemana, respuestasPorJornada, semilla });
        assert.ok(t.maximoEnAprendizaje <= 3);
        assert.ok(t.maximoDeRepasosEnUnaJornada <= 1 / 3 + 1e-9, `${robot}: ${t.maximoDeRepasosEnUnaJornada}`);
        assert.ok(t.aciertoReal > 0.6 && t.aciertoReal < 0.99);
        for (const oro of t.detalleDeOros) assert.ok(oro.jornada >= 3, 'ningún oro antes de la tercera jornada');
      }
    }
  }
});

test('con alumnos robot: el lento acaba con turnos cortos y el que adivina no gana oros que no sabe', () => {
  const lento = simular({ robot: 'lento', jornadasPorSemana: 1, respuestasPorJornada: 15, semilla: 2 });
  assert.ok(lento.jornadasCortas >= 8, `turnos cortos en ${lento.jornadasCortas} de ${lento.jornadas} jornadas`);
  let falsos = 0;
  for (let semilla = 1; semilla <= 10; semilla++) {
    falsos += simular({ robot: 'adivina', jornadasPorSemana: 3, respuestasPorJornada: 30, semilla }).falsosAlGanarlo;
  }
  assert.ok(falsos <= 2, `${falsos} oros sin saber en diez trimestres del que adivina`);
});

test('el mapa de verdad del juego, si ya existe, se puede cargar y jugar', (t) => {
  const ruta = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'datos', 'mapa-destrezas.json');
  if (!existsSync(ruta)) { t.skip('todavía no existe datos/mapa-destrezas.json'); return; }
  const destrezas = adaptarMapaDelJuego(JSON.parse(readFileSync(ruta, 'utf8')), { soloPrimeraCalle: true });
  const delJuego = prepararMapa(destrezas);
  assert.ok(delJuego.lista.length >= 20);
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  const j = abrirJornada(perfil, delJuego, { hoy: DIA });
  assert.ok(j.enAprendizaje.length >= 1 && j.enAprendizaje.length <= 3);
  const turno = componerTurno(perfil, delJuego, { lugar: 'panaderia', hoy: DIA });
  assert.ok(turno.cuentas.length >= 1);
});
