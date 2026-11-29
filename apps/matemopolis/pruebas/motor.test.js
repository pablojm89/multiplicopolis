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
  tamanoDePedido, tamanoDeTurno, vaDespacio, componerReto, cerrarReto, destrezasDelReto, erroresFrecuentes,
  puertasDeLosTalleres, recomendarTaller, parametrosDeLaEconomia, proponerNotas, corregirNota, notaParaSeneca, terminoDeSeneca,
  redondearNota, papelEnElCurso, notaDelTrimestre, gradoDeLaNota,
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
  const soloTurnos = crearPerfil({ turnosCortos: true });
  assert.deepEqual(tamanoDePedido(soloTurnos, mapa), { problemas: 2, dibujado: false }, 'sin medidas, turno corto marcado: pedido de dos');

  const perfil = crearPerfil();
  abrirJornada(perfil, mapa, { hoy: DIA });
  assert.equal(tamanoDeTurno(perfil, mapa), 5);
  assert.equal(tamanoDePedido(perfil, mapa).problemas, 3);
  for (let i = 0; i < 8; i++) responder(perfil, 'dar-la-vuelta', { escalon: 1, ms: 60000 });
  assert.equal(vaDespacio(perfil, mapa), true);
  const turno = componerTurno(perfil, mapa, { lugar: 'panaderia', hoy: DIA });
  assert.equal(turno.cuentas.length, 3);
  assert.equal(turno.corto, true);
  const pedido = componerPedido(perfil, mapa, { hoy: DIA });
  assert.equal(pedido.cuentas.length, 1, 'a 60 segundos por cliente, pedido de uno');
  assert.equal(pedido.dibujado, true);
  // Y vuelve al turno normal cuando coge ritmo.
  for (let i = 0; i < 20; i++) responder(perfil, 'dar-la-vuelta', { escalon: 1, ms: 20000 });
  assert.equal(tamanoDeTurno(perfil, mapa), 5);
  assert.deepEqual(tamanoDePedido(perfil, mapa), { problemas: 3, dibujado: false });
  // Los problemas del tablón no entran en la medida: solo los clientes de los turnos.
  for (let i = 0; i < 9; i++) responder(perfil, 'que-operacion-es', { escalon: 1, modo: 'pedido', ms: 200000, opciones: 4 });
  assert.deepEqual(tamanoDePedido(perfil, mapa), { problemas: 3, dibujado: false });
});

test('los umbrales del ritmo son los de datos/economia.json: turno corto desde 40 s; pedido de dos desde 36 y de uno desde 48', () => {
  const ruta = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'datos', 'economia.json');
  const economia = JSON.parse(readFileSync(ruta, 'utf8'));
  const deLaEconomia = parametrosDeLaEconomia(economia);
  assert.deepEqual(deLaEconomia, {
    tamanoDeTurno: economia.turnos.clientes_normal,
    tamanoDeTurnoCorto: economia.turnos.clientes_corto,
    segundosParaTurnoCorto: economia.turnos.corto_desde_seg_por_cuenta,
    segundosParaPedidoDeDos: economia.pedidos.dos_desde_seg_por_cuenta,
    segundosParaPedidoDeUno: economia.pedidos.uno_desde_seg_por_cuenta,
  });
  assert.equal(economia.turnos.muy_corto_desde_seg_por_cuenta, null, 'el turno de dos clientes está apagado; si se enciende, el motor tiene que saber darlo');
  // Los valores de partida del motor son los mismos: no hay un segundo juego de números.
  for (const [nombre, valor] of Object.entries(deLaEconomia)) assert.equal(PARAMETROS[nombre], valor, nombre);
  const elMapa = prepararMapa(DESTREZAS_DE_EJEMPLO, deLaEconomia);
  const conRitmo = (segundos) => {
    const perfil = crearPerfil();
    abrirJornada(perfil, elMapa, { hoy: DIA });
    for (let i = 0; i < 20; i++) responder(perfil, 'dar-la-vuelta', { escalon: 1, ms: segundos * 1000 }, elMapa);
    return { turno: tamanoDeTurno(perfil, elMapa), pedido: tamanoDePedido(perfil, elMapa).problemas };
  };
  assert.deepEqual(conRitmo(35), { turno: 5, pedido: 3 });
  assert.deepEqual(conRitmo(36), { turno: 5, pedido: 2 });
  assert.deepEqual(conRitmo(39), { turno: 5, pedido: 2 });
  assert.deepEqual(conRitmo(40), { turno: 3, pedido: 2 });
  assert.deepEqual(conRitmo(48), { turno: 3, pedido: 1 });
  // La vuelta al turno normal (30 s) es solo del motor: entre 31 y 39 s sigue en turno corto.
  const perfil = crearPerfil();
  abrirJornada(perfil, elMapa, { hoy: DIA });
  for (let i = 0; i < 20; i++) responder(perfil, 'dar-la-vuelta', { escalon: 1, ms: 45000 }, elMapa);
  assert.equal(tamanoDeTurno(perfil, elMapa), 3);
  for (let i = 0; i < 20; i++) responder(perfil, 'dar-la-vuelta', { escalon: 1, ms: 34000 }, elMapa);
  assert.equal(tamanoDeTurno(perfil, elMapa), 3);
  assert.equal(tamanoDePedido(perfil, elMapa).problemas, 3, 'el pedido sigue la mediana, sin vuelta aparte');
  for (let i = 0; i < 20; i++) responder(perfil, 'dar-la-vuelta', { escalon: 1, ms: 30000 }, elMapa);
  assert.equal(tamanoDeTurno(perfil, elMapa), 5);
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

// ---------------------------------------------------------------------------
// Añadidos de la segunda pasada: chispas, escalones equivalentes, taller recomendado
// y los recuentos que pide el informe del maestro (documento 06)
// ---------------------------------------------------------------------------

test('las chispas solo salen de un acierto a la primera y sin ayuda; lo corregido cobra a medias', () => {
  const perfil = crearPerfil();
  const id = 'leer-y-descomponer-hasta-9999';
  const limpia = responder(perfil, id);
  assert.equal(limpia.paga, 'entera');
  assert.equal(limpia.chispas, true);
  const corregida = responder(perfil, id, { resultado: 'corregida' });
  assert.equal(corregida.paga, 'media');
  assert.equal(corregida.chispas, false);
  const conAyuda = responder(perfil, id, { conAyuda: true });
  assert.equal(conAyuda.chispas, false, 'lo resuelto con ayuda no da chispas: las recupera la revancha');
  const fallo = responder(perfil, id, { resultado: 'fallo' });
  assert.equal(fallo.paga, 'nada');
  assert.equal(fallo.chispas, false);
});

test('lo hecho en un escalón bajo cuenta para la destreza anterior a la que equivale, con su propia medalla', () => {
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  const anterior = 'sumas-y-restas-sin-llevadas';
  const id = 'sumar-y-restar-de-cabeza-hasta-100';
  assert.equal(mapa.porId[id].escalones[0].equivale, anterior);
  abrirJornada(perfil, mapa, { hoy: DIA });
  // La anterior es una laguna: falló al situarla y está en aprendizaje.
  responder(perfil, anterior, { papel: 'aprendizaje', resultado: 'fallo' });
  const antes = { ...perfil.destrezas[anterior], dondeRespondio: { ...perfil.destrezas[anterior].dondeRespondio } };
  const respuestasDeLaJornada = perfil.jornada.respuestas;
  for (let i = 0; i < 4; i++) responder(perfil, id, { escalon: 1, variante: i % 2 ? 'resta' : 'suma' });
  const pa = perfil.destrezas[anterior];
  assert.equal(pa.n, antes.n + 4, 'cuentan como respuestas de la anterior');
  assert.equal(pa.ult10.filter((x) => x === 1).length, 4, 'y como aciertos en su escalón alto');
  assert.equal(pa.dondeRespondio.equivalente, 4);
  assert.equal(medalla(perfil, anterior), 'bronce', 'con su propia medalla');
  assert.equal(perfil.jornada.respuestas, respuestasDeLaJornada + 4, 'en la jornada cuentan una sola vez');
  assert.equal(perfil.destrezas[id].ult10.length, 0, 'para la destreza de arriba no cuentan para el oro');
});

test('un escalón equivalente no crea la ficha de la anterior ni toca una que ya está dominada', () => {
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  const anterior = 'sumas-y-restas-sin-llevadas';
  const id = 'sumar-y-restar-de-cabeza-hasta-100';
  responder(perfil, id, { escalon: 1 });
  assert.equal(perfil.destrezas[anterior], undefined, 'sin ficha, se sigue suponiendo sabida de antes');
  const otro = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  llevarAOro(otro, anterior);
  const congelada = JSON.stringify(otro.destrezas[anterior]);
  responder(otro, id, { escalon: 1, hoy: DIA + 5 });
  assert.equal(JSON.stringify(otro.destrezas[anterior]), congelada);
});

test('el taller recomendado (a la clase o a un niño) es un cartel: se abre aunque falten pasos previos y no lleva fecha ni «pendiente»', () => {
  const id = 'repartir-en-cajas-con-resto';
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 1 }, tallerRecomendado: id });
  const t = talleresAbiertos(perfil, mapa).find((x) => x.id === id);
  assert.equal(t.recomendado, 'a-ti');
  assert.equal(t.abierta, true);
  const deClase = talleresAbiertos(crearPerfil(), mapa, { recomendadoALaClase: id }).find((x) => x.id === id);
  assert.equal(deClase.recomendado, 'a-la-clase');
  assert.equal(deClase.abierta, true);
  for (const clave of ['fecha', 'pendiente', 'hecho', 'plazo']) assert.ok(!(clave in t), `sin «${clave}»`);
  const sinCartel = talleresAbiertos(crearPerfil({ plan: { curso: 3, trimestre: 1 } }), mapa).find((x) => x.id === id);
  assert.equal(sinCartel.abierta, false, 'sin cartel, en septiembre sigue en «todavía no»');
  const tanda = componerTanda(perfil, mapa, { eleccion: { tipo: 'recomendado', id } });
  assert.equal(tanda.cuentas.length, 10);
});

test('el informe lleva dónde se respondió, cómo se pidió ayuda, el tema elegido y los dos errores que más repite', () => {
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  const id = 'tablas-del-2-5-y-10';
  abrirJornada(perfil, mapa, { hoy: DIA });
  responder(perfil, id, { escalon: 1 });
  responder(perfil, id, { escalon: 1, enPareja: true });
  responder(perfil, id, { escalon: 1, modo: 'taller', papel: 'taller' });
  responder(perfil, id, { escalon: 1, conAyuda: true });
  responder(perfil, id, { escalon: 1, resultado: 'corregida', ayudaTrasIntentar: true, error: 'MUL_VECINA' });
  responder(perfil, id, { escalon: 1, resultado: 'corregida', error: 'MUL_VECINA' });
  responder(perfil, id, { escalon: 1, resultado: 'corregida', error: 'MUL_SUMA' });
  responder(perfil, id, { escalon: 1, resultado: 'corregida', error: 'MUL_CERO_UNO' });
  responder(perfil, id, { escalon: 1, resultado: 'corregida', error: 'MUL_SUMA' });
  componerTurno(perfil, mapa, { lugar: 'aula', hoy: DIA, cartel: id });
  const fila = informe(perfil, mapa, { hoy: DIA }).find((x) => x.id === id);
  assert.deepEqual(fila.dondeRespondio, { normal: 7, taller: 1, pareja: 1, equivalente: 0 });
  assert.deepEqual(fila.ayudas, { sinIntentar: 1, trasIntentar: 1 });
  assert.equal(fila.vecesTema, 1);
  assert.deepEqual(erroresFrecuentes(perfil, id), ['MUL_SUMA', 'MUL_VECINA']);
  assert.deepEqual(fila.errores, ['MUL_SUMA', 'MUL_VECINA']);
  const resumen = cerrarJornada(perfil, mapa, { hoy: DIA });
  assert.deepEqual(resumen.temasElegidos, [id]);
  assert.equal(resumen.resguardo.hoyNoHeHechoCuentas, false);
});

test('una jornada sin ninguna cuenta deja la línea «Hoy no he hecho cuentas» en el resguardo', () => {
  const perfil = crearPerfil();
  abrirJornada(perfil, mapa, { hoy: DIA });
  const resumen = cerrarJornada(perfil, mapa, { hoy: DIA });
  assert.equal(resumen.resguardo.hoyNoHeHechoCuentas, true);
  assert.equal(resumen.hueso, null);
});

test('una ficha guardada con la versión anterior del motor recibe los recuentos nuevos sin perder nada', () => {
  const perfil = crearPerfil();
  const id = 'leer-y-descomponer-hasta-9999';
  aciertos(perfil, id, 3);
  delete perfil.destrezas[id].dondeRespondio;
  delete perfil.destrezas[id].ayudas;
  const medallaAntes = perfil.destrezas[id].medalla;
  responder(perfil, id);
  assert.equal(perfil.destrezas[id].dondeRespondio.normal, 1);
  assert.equal(perfil.destrezas[id].medalla, medallaAntes);
  assert.ok(informe(perfil, mapa, { hoy: DIA }).every((x) => x.dondeRespondio && x.ayudas));
});

// ---------------------------------------------------------------------------
// El reto con tiempo (decisión 13 de Pablo): tanda opcional de los talleres
// ---------------------------------------------------------------------------

/** Todo el perfil salvo la marca del reto, para comprobar que el reto no toca nada más. */
const sinRetos = (perfil) => JSON.stringify({ ...perfil, retos: undefined });

test('el reto solo ofrece destrezas que el niño tiene en plata o más, y nunca problemas escritos', () => {
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  assert.deepEqual(destrezasDelReto(perfil, mapa), [], 'sin nada en plata, no hay reto');
  assert.equal(componerReto(perfil, mapa, { destreza: 'tablas-del-2-5-y-10' }).motivo, 'aun-no-hay-nada-en-plata');
  aciertos(perfil, 'dar-la-vuelta', 3);
  assert.equal(medalla(perfil, 'dar-la-vuelta'), 'bronce');
  assert.deepEqual(destrezasDelReto(perfil, mapa), [], 'el bronce no basta');
  aciertos(perfil, 'dar-la-vuelta', 6);
  assert.equal(medalla(perfil, 'dar-la-vuelta'), 'plata');
  llevarAOro(perfil, 'tablas-del-2-5-y-10');
  llevarAOro(perfil, 'problema-de-un-paso'); // del tablón: leer deprisa no puede ser la barrera
  aciertos(perfil, 'juntar-una-cantidad-con-monedas', 12); // de práctica: no tiene medalla
  assert.deepEqual(destrezasDelReto(perfil, mapa).sort(), ['dar-la-vuelta', 'tablas-del-2-5-y-10']);
  assert.equal(componerReto(perfil, mapa, { destreza: 'problema-de-un-paso' }).motivo, 'todavia-no');
  assert.equal(componerReto(perfil, mapa, { destreza: 'repartir-en-cajas-con-resto' }).motivo, 'todavia-no');
  assert.equal(componerReto(perfil, mapa).motivo, 'falta-elegir-la-destreza');
  const reto = componerTanda(perfil, mapa, { eleccion: { tipo: 'reto', id: 'dar-la-vuelta' } });
  assert.equal(reto.cuentas.length, 10, 'una tanda de diez');
  assert.equal(reto.reloj, 'hacia-arriba');
  assert.ok(reto.cuentas.every((c) => c.modo === 'reto' && c.papel === 'reto' && c.destreza === 'dar-la-vuelta'
    && c.escalon === 3 && !c.conApoyo && c.sinContar));
  assert.deepEqual([...new Set(reto.cuentas.map((c) => c.variante))].sort(), ['pasando-de-un-euro', 'sin-pasar-de-un-euro']);
});

test('el reto nunca escribe en el dominio: ni medallas, ni repasos, ni jornada, ni ritmo, ni nota', () => {
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  const { diaOro } = llevarAOro(perfil, 'tablas-del-2-5-y-10');
  const hoy = diaOro + 3; // con el repaso de los 7 días todavía sin vencer y otro vencido mañana
  abrirJornada(perfil, mapa, { hoy });
  const antes = sinRetos(perfil);
  const notasAntes = JSON.stringify(proponerNotas(perfil, mapa, { hoy }));
  const informeAntes = JSON.stringify(informe(perfil, mapa, { hoy }));
  const reto = componerReto(perfil, mapa, { destreza: 'tablas-del-2-5-y-10' });
  const formas = [
    { resultado: 'fallo', ms: 2500 }, { resultado: 'fallo', ms: 400 }, { resultado: 'corregida', ms: 3000 },
    { resultado: 'primera', ms: 900 }, { resultado: 'primera', ms: 2000, conAyuda: true },
  ];
  reto.cuentas.forEach((c, i) => {
    const salida = registrarRespuesta(perfil, mapa, { ...c, ...formas[i % formas.length], hoy });
    assert.equal(salida.cuenta, false);
    assert.equal(salida.cuentaParaMedalla, false);
    assert.equal(salida.chispas, false);
    assert.equal(salida.paga, 'nada');
    assert.deepEqual(salida.eventos, []);
  });
  // Aunque la pantalla se olvide del modo, el papel «reto» basta para que no se apunte.
  registrarRespuesta(perfil, mapa, { ...reto.cuentas[0], modo: 'taller', resultado: 'fallo', ms: 3000, hoy });
  cerrarReto(perfil, mapa, { destreza: 'tablas-del-2-5-y-10', aciertos: 10, ms: 50000 });
  assert.equal(sinRetos(perfil), antes, 'el perfil de aprendizaje queda idéntico');
  assert.equal(JSON.stringify(proponerNotas(perfil, mapa, { hoy })), notasAntes, 'la nota no cambia');
  assert.equal(JSON.stringify(informe(perfil, mapa, { hoy })), informeAntes, 'el informe no cambia');
});

test('el reto no existe para quien tiene el modo tranquilo: ni puerta, ni lista, ni tanda, ni marca', () => {
  const tranquilo = crearPerfil({ plan: { curso: 3, trimestre: 2 }, modoTranquilo: true });
  llevarAOro(tranquilo, 'dar-la-vuelta');
  assert.deepEqual(destrezasDelReto(tranquilo, mapa), []);
  assert.equal(componerReto(tranquilo, mapa, { destreza: 'dar-la-vuelta' }).motivo, 'modo-tranquilo');
  assert.equal(componerTanda(tranquilo, mapa, { eleccion: { tipo: 'reto', id: 'dar-la-vuelta' } }).cuentas.length, 0);
  assert.ok(!puertasDeLosTalleres(tranquilo, mapa).some((p) => p.tipo === 'reto'), 'a ese niño no se le enseña la puerta');
  assert.equal(cerrarReto(tranquilo, mapa, { destreza: 'dar-la-vuelta', aciertos: 10, ms: 40000 }).guardado, false);
  assert.deepEqual(tranquilo.retos, {});
  // La misma ficha sin modo tranquilo sí tiene la puerta, salvo en pareja o con el reto apagado en el montaje.
  tranquilo.ajustes.modoTranquilo = false;
  assert.ok(puertasDeLosTalleres(tranquilo, mapa).some((p) => p.tipo === 'reto'));
  assert.ok(!puertasDeLosTalleres(tranquilo, mapa, { enPareja: true }).some((p) => p.tipo === 'reto'), 'en pareja, lo privado no se enseña');
  assert.ok(!puertasDeLosTalleres(tranquilo, mapa, { retoEncendido: false }).some((p) => p.tipo === 'reto'));
});

test('la marca del reto es el mejor tiempo con al menos 9 de 10, contra uno mismo y sin premios', () => {
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  llevarAOro(perfil, 'tablas-del-2-5-y-10');
  const id = 'tablas-del-2-5-y-10';
  const ocho = cerrarReto(perfil, mapa, { destreza: id, aciertos: 8, ms: 30000 });
  assert.equal(ocho.esMarca, false, 'con 8 de 10 no hay marca, por rápido que sea');
  assert.equal(ocho.marca.ms, null);
  const primera = cerrarReto(perfil, mapa, { destreza: id, aciertos: 9, ms: 80000 });
  assert.equal(primera.esMarca, true);
  assert.equal(primera.primeraMarca, true);
  assert.equal(cerrarReto(perfil, mapa, { destreza: id, aciertos: 10, ms: 90000 }).esMarca, false, 'más lento no mejora la marca');
  const mejor = cerrarReto(perfil, mapa, { destreza: id, aciertos: 10, ms: 72000 });
  assert.equal(mejor.esMarca, true);
  assert.equal(mejor.primeraMarca, false);
  assert.deepEqual(perfil.retos[id], { veces: 4, ms: 72000, aciertos: 10 });
  assert.equal(componerReto(perfil, mapa, { destreza: id }).marca.ms, 72000, 'la tanda trae su propia marca, no la de nadie');
  for (const premio of ['ladrillos', 'chispas', 'estrellas', 'vecinos']) assert.equal(mejor[premio], 0, `sin ${premio}`);
});

test('el motor nunca ofrece el reto por su cuenta y su marca no sale en ninguna pantalla que vea otro', () => {
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  const { diaOro } = llevarAOro(perfil, 'dar-la-vuelta');
  cerrarReto(perfil, mapa, { destreza: 'dar-la-vuelta', aciertos: 10, ms: 61000 });
  const hoy = diaOro + 1;
  abrirJornada(perfil, mapa, { hoy });
  jugar(perfil, componerTurno(perfil, mapa, { lugar: 'panaderia', hoy }), hoy, () => ({ resultado: 'fallo', ms: 4000 }));
  assert.ok(proponerLugares(perfil, mapa, { hoy }).every((x) => x.lugar !== 'talleres'));
  const resumen = cerrarJornada(perfil, mapa, { hoy });
  const texto = JSON.stringify(resumen);
  assert.ok(!/reto|61000/.test(texto), 'ni el resumen del timbre ni el resguardo lo nombran');
  for (const vista of [informe(perfil, mapa, { hoy }), libreta(perfil, mapa), proponerNotas(perfil, mapa, { hoy })]) {
    assert.ok(!/reto|61000/.test(JSON.stringify(vista)), 'ni el informe, ni la libreta, ni la nota');
  }
});

// ---------------------------------------------------------------------------
// El taller recomendado por el maestro a un alumno (decisión 11)
// ---------------------------------------------------------------------------

test('el taller recomendado a un niño es la primera entrada de su puerta, sin fecha, y nadie más lo ve', () => {
  const id = 'repartir-en-cajas-con-resto';
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  const otro = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  assert.equal(recomendarTaller(perfil, mapa, 'no-existe'), false);
  assert.equal(recomendarTaller(perfil, mapa, id), true);
  const puertas = puertasDeLosTalleres(perfil, mapa);
  assert.deepEqual(puertas[0], { tipo: 'recomendado', a: 'a-ti', id, nombre: mapa.porId[id].nombre });
  assert.deepEqual(puertas.map((p) => p.tipo).slice(1), ['destreza', 'lugar', 'huesos', 'repaso-mezclado'], 'las cinco cosas que se eligen (sin reto: no tiene nada en plata)');
  assert.ok(!puertasDeLosTalleres(otro, mapa).some((p) => p.tipo === 'recomendado'), 'el de al lado no lo ve');
  assert.ok(!puertasDeLosTalleres(perfil, mapa, { enPareja: true }).some((p) => p.tipo === 'recomendado'), 'en pareja no se enseña');
  // Con cartel a la clase y a él, salen los dos.
  const dos = puertasDeLosTalleres(perfil, mapa, { recomendadoALaClase: 'tablas-del-3-4-y-6' }).filter((p) => p.tipo === 'recomendado');
  assert.deepEqual(dos.map((p) => p.a).sort(), ['a-la-clase', 'a-ti']);
  // No es una tarea: no hay nada que la haga parecer pendiente o hecha, ni fuera de su puerta.
  const tanda = componerTanda(perfil, mapa, { eleccion: { tipo: 'recomendado', id } });
  assert.equal(tanda.cuentas.length, 10);
  for (const c of tanda.cuentas) registrarRespuesta(perfil, mapa, { ...c, resultado: 'primera', ms: 5000, hoy: DIA });
  cerrarTanda(perfil, mapa, { eleccion: tanda.eleccion, aciertos: 10 });
  for (const vista of [puertas, informe(perfil, mapa, { hoy: DIA }), libreta(perfil, mapa), proponerNotas(perfil, mapa, { hoy: DIA })]) {
    const texto = JSON.stringify(vista);
    for (const palabra of ['fecha', 'pendiente', 'hecho', 'plazo', 'recomendad"', 'tallerRecomendado']) {
      assert.ok(!texto.includes(palabra), `sin «${palabra}»`);
    }
  }
  assert.ok(!JSON.stringify(informe(perfil, mapa, { hoy: DIA })).includes('recomend'), 'el informe no dice si hizo lo recomendado');
});

test('el taller recomendado no cambia lo que el motor elige en el modo normal', () => {
  const con = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  const sin = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  recomendarTaller(con, mapa, 'repartir-en-cajas-con-resto');
  for (let k = 0; k < 4; k++) {
    const hoy = DIA + 7 * k;
    const a = abrirJornada(con, mapa, { hoy });
    const b = abrirJornada(sin, mapa, { hoy });
    assert.deepEqual(a.enAprendizaje, b.enAprendizaje);
    for (const lugar of ['panaderia', 'papeleria']) {
      const ta = componerTurno(con, mapa, { lugar, hoy });
      const tb = componerTurno(sin, mapa, { lugar, hoy });
      assert.deepEqual(ta.cuentas, tb.cuentas);
      jugar(con, ta, hoy);
      jugar(sin, tb, hoy);
    }
    cerrarJornada(con, mapa, { hoy });
    cerrarJornada(sin, mapa, { hoy });
  }
});

test('el cartel deja de verse cuando la destreza llega a plata, y el maestro lo quita cuando quiere', () => {
  const id = 'dar-la-vuelta';
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  recomendarTaller(perfil, mapa, id);
  aciertos(perfil, id, 3);
  assert.ok(puertasDeLosTalleres(perfil, mapa).some((p) => p.tipo === 'recomendado'), 'en bronce sigue');
  aciertos(perfil, id, 6);
  assert.equal(medalla(perfil, id), 'plata');
  assert.ok(!puertasDeLosTalleres(perfil, mapa).some((p) => p.tipo === 'recomendado'), 'en plata ya no se ve');
  assert.equal(perfil.ajustes.tallerRecomendado, id, 'el ajuste sigue: lo quita el maestro');
  recomendarTaller(perfil, mapa, null);
  assert.equal(perfil.ajustes.tallerRecomendado, null);
});

// ---------------------------------------------------------------------------
// La nota que propone el juego (decisión 10)
// ---------------------------------------------------------------------------

/**
 * Pone una destreza en un estado concreto sin jugar cuenta a cuenta: crea la ficha con una
 * respuesta y fija lo que importa para la nota. Sirve para comprobar la regla de la nota sola.
 */
function fijar(perfil, id, { n = 12, limpios = n, esc = 3, medalla: m = 0, brillo = true, fase = 'aprendiendo', atascos = 0 } = {}) {
  responder(perfil, id);
  Object.assign(perfil.destrezas[id], { n, limpios, esc, medalla: m, brillo, fase, atascos });
  return perfil.destrezas[id];
}
const fila = (notas, criterio) => notas.criterios.find((c) => c.criterio === criterio);
const revision = (aciertosDe, curso = 3, trimestre = 2) => ({
  dia: DIA + 80, hoja: 'A', version: 1, curso, trimestre,
  ejercicios: aciertosDe.flatMap(([destreza, bien, total]) => Array.from({ length: total }, (_, i) => ({ destreza, acierto: i < bien }))),
});

test('la nota del ejemplo del concepto: 34 entre 6 y 9 de 12 en la revisión dan un 7 (notable); sin revisión, un 6 (bien)', () => {
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  fijar(perfil, 'tablas-del-3-4-y-6', { medalla: 2 }); // del trimestre, plata: 6 × 2
  fijar(perfil, 'repartir-en-cajas-con-resto', { medalla: 1 }); // del trimestre, bronce: 4 × 2
  fijar(perfil, 'tablas-del-2-5-y-10', { medalla: 3, fase: 'dominada' }); // de antes, oro: 8 × 1
  fijar(perfil, 'dar-la-vuelta', { medalla: 2 }); // de antes, plata: 6 × 1
  const sinRevision = fila(proponerNotas(perfil, mapa, { hoy: DIA }), '5.2');
  assert.equal(sinRevision.deLoDominado.valor, 34 / 6);
  assert.equal(sinRevision.nota, 6);
  assert.equal(sinRevision.termino, 'BI');
  assert.ok(sinRevision.avisos.includes('sin-dia-de-revision'));
  const rev = revision([['tablas-del-3-4-y-6', 5, 6], ['dar-la-vuelta', 4, 6]]);
  const conRevision = fila(proponerNotas(perfil, mapa, { hoy: DIA, revisiones: [rev] }), '5.2');
  assert.deepEqual(conRevision.deLaRevision, { valor: 7.5, aciertos: 9, ejercicios: 12 });
  assert.equal(conRevision.valor, 6.58);
  assert.equal(conRevision.nota, 7);
  assert.equal(conRevision.termino, 'NT');
  assert.deepEqual(conRevision.deLoDominado.destrezas.map((d) => [d.id, d.puntos, d.peso]).sort(), [
    ['dar-la-vuelta', 6, 1], ['repartir-en-cajas-con-resto', 4, 2], ['tablas-del-2-5-y-10', 8, 1], ['tablas-del-3-4-y-6', 6, 2],
  ]);
});

test('la escala de Séneca y el redondeo: el medio sube, y nunca hay un cero', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(terminoDeSeneca), ['IN', 'IN', 'IN', 'IN', 'SU', 'BI', 'NT', 'NT', 'SB', 'SB']);
  assert.throws(() => terminoDeSeneca(0));
  assert.throws(() => terminoDeSeneca(6.5));
  assert.equal(redondearNota(6.5), 7);
  assert.equal(redondearNota(4.5), 5);
  assert.equal(redondearNota(5.49), 5);
  assert.equal(redondearNota(0.2), 1);
  assert.equal(redondearNota(10.4), 10);
});

test('sin datos bastantes no hay nota, y los criterios que el juego no evalúa los pone el maestro', () => {
  const nuevo = proponerNotas(crearPerfil({ plan: { curso: 3, trimestre: 2 } }), mapa, { hoy: DIA });
  assert.equal(nuevo.criterios.length, 16, 'los 16 criterios de 3.º');
  assert.ok(nuevo.criterios.every((c) => c.nota === null && c.estado === 'sin-nota'), 'una ficha nueva no tiene ninguna nota, ni un cero');
  for (const c of ['6.2', '7.1', '7.2', '8.1', '8.2']) assert.equal(fila(nuevo, c).motivo, 'no-lo-puntua-el-juego');
  assert.equal(fila(nuevo, '2.1').motivo, 'sin-contenido-en-esta-version');
  assert.equal(fila(nuevo, '5.2').motivo, 'datos-insuficientes');
  // El 1.1 solo tiene una destreza en la primera calle: aunque esté en oro, sin revisión no hay nota.
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  fijar(perfil, 'que-operacion-es', { n: 30, medalla: 3, fase: 'dominada' });
  assert.equal(fila(proponerNotas(perfil, mapa, { hoy: DIA }), '1.1').motivo, 'datos-insuficientes');
  const soloRevision = fila(proponerNotas(perfil, mapa, { hoy: DIA, revisiones: [revision([['que-operacion-es', 5, 6]])] }), '1.1');
  assert.equal(soloRevision.nota, 8);
  assert.ok(soloRevision.avisos.includes('solo-del-dia-de-revision'));
  // Con menos de cinco ejercicios del criterio, la revisión no basta.
  const poca = fila(proponerNotas(perfil, mapa, { hoy: DIA, revisiones: [revision([['que-operacion-es', 4, 4]])] }), '1.1');
  assert.equal(poca.motivo, 'datos-insuficientes');
  assert.ok(poca.avisos.includes('revision-con-menos-de-cinco-ejercicios'));
  // Dos destrezas con diez respuestas, pero ninguna principal: el 4.2 (solo «¿cuela?») no la tiene.
  // Y una principal con nueve respuestas todavía no cuenta.
  const casi = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  fijar(casi, 'tablas-del-3-4-y-6', { n: 9, medalla: 2 });
  fijar(casi, 'me-llega', { n: 15, fase: 'sabida' });
  assert.equal(fila(proponerNotas(casi, mapa, { hoy: DIA }), '5.2').motivo, 'datos-insuficientes');
  fijar(casi, 'tablas-del-3-4-y-6', { n: 10, medalla: 2 });
  assert.equal(fila(proponerNotas(casi, mapa, { hoy: DIA }), '5.2').nota, 6, 'una principal y una de práctica: ya hay nota, y la de práctica no suma puntos');
});

test('la nota no sale del porcentaje de aciertos: con las mismas medallas, la misma nota', () => {
  const rapido = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  const tropieza = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  for (const p of [rapido, tropieza]) {
    llevarAOro(p, 'tablas-del-2-5-y-10');
    aciertos(p, 'dar-la-vuelta', 12);
  }
  // El segundo falla y corrige muchas más veces, y además en pareja: su porcentaje es mucho peor.
  for (let i = 0; i < 20; i++) responder(tropieza, 'dar-la-vuelta', { resultado: 'corregida', enPareja: true, hoy: DIA + 20 });
  aciertos(tropieza, 'dar-la-vuelta', 8, { hoy: DIA + 21 });
  assert.equal(medalla(rapido, 'dar-la-vuelta'), medalla(tropieza, 'dar-la-vuelta'));
  const a = fila(proponerNotas(rapido, mapa, { hoy: DIA + 30 }), '5.2');
  const b = fila(proponerNotas(tropieza, mapa, { hoy: DIA + 30 }), '5.2');
  assert.equal(a.nota, b.nota);
  // Y quien domina más tiene más nota que quien solo ha llegado a bronce.
  const flojo = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  fijar(flojo, 'tablas-del-2-5-y-10', { n: 14, medalla: 1 });
  fijar(flojo, 'dar-la-vuelta', { n: 14, medalla: 1 });
  assert.ok(fila(proponerNotas(flojo, mapa, { hoy: DIA }), '5.2').nota < a.nota);
});

test('lo de 1.er ciclo no sube la nota, y en 4.º lo de 3.º que es escalón previo tampoco', () => {
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  fijar(perfil, 'tablas-del-3-4-y-6', { medalla: 1 });
  fijar(perfil, 'dar-la-vuelta', { medalla: 1 });
  const antes = fila(proponerNotas(perfil, mapa, { hoy: DIA }), '5.2').nota;
  for (const id of ['euros-enteros', 'dobles-y-mitades', 'sumas-y-restas-sin-llevadas', 'reloj-en-punto-y-media']) {
    fijar(perfil, id, { n: 40, medalla: 4, fase: 'dominada' });
  }
  const despues = proponerNotas(perfil, mapa, { hoy: DIA, revisiones: [revision([['euros-enteros', 6, 6]])] });
  assert.equal(fila(despues, '5.2').nota, antes, 'cuatro diamantes de 1.er ciclo no mueven la nota');
  assert.ok(despues.avisos.includes('trabaja-sobre-todo-primer-ciclo'), 'y el informe avisa de que trabaja sobre todo 1.er ciclo');
  // 4.º: las tablas del 2, 5 y 10 son escalón previo; dar la vuelta vuelve en su escalón alto.
  const cuarto = crearPerfil({ plan: { curso: 4, trimestre: 1 } });
  assert.equal(papelEnElCurso(mapa.porId['tablas-del-2-5-y-10'], 4).papel, 'previa');
  assert.deepEqual(papelEnElCurso(mapa.porId['dar-la-vuelta'], 4), { papel: 'principal', trimestre: 1 });
  assert.equal(papelEnElCurso(mapa.porId['euros-enteros'], 4).papel, 'primer-ciclo');
  fijar(cuarto, 'tablas-del-2-5-y-10', { n: 30, medalla: 4, fase: 'dominada' });
  fijar(cuarto, 'dar-la-vuelta', { n: 12, medalla: 1 });
  fijar(cuarto, 'leer-el-reloj-y-duraciones', { n: 12, fase: 'sabida' });
  const n4 = fila(proponerNotas(cuarto, mapa, { hoy: DIA }), '5.2');
  assert.equal(proponerNotas(cuarto, mapa, { hoy: DIA }).criterios.length, 17, 'los 17 criterios de 4.º');
  assert.deepEqual(n4.deLoDominado.destrezas.map((d) => d.id), ['dar-la-vuelta'], 'el diamante de 3.º no cuenta en 4.º');
  assert.equal(n4.nota, 4);
  assert.equal(n4.codigo, 'MAT.4.5.2');
});

test('la medalla por sacarle brillo vale como la anterior, y la bajada del motor cuenta como «todavía sin bronce»', () => {
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  fijar(perfil, 'tablas-del-2-5-y-10', { n: 30, medalla: 3, fase: 'dominada', brillo: false });
  fijar(perfil, 'dar-la-vuelta', { n: 30, medalla: 4, fase: 'dominada', brillo: false });
  const f = fila(proponerNotas(perfil, mapa, { hoy: DIA }), '5.2');
  assert.deepEqual(f.deLoDominado.destrezas.map((d) => [d.id, d.puntos, d.porSacarleBrillo]).sort(), [
    ['dar-la-vuelta', 8, true], ['tablas-del-2-5-y-10', 6, true],
  ]);
  // Repartir no salía y quedó atascada: con solo cinco respuestas cuenta, y vale 2.
  fijar(perfil, 'repartir-en-cajas-con-resto', { n: 5, medalla: 0, atascos: 1 });
  const g = fila(proponerNotas(perfil, mapa, { hoy: DIA }), '5.2');
  const repartir = g.deLoDominado.destrezas.find((d) => d.id === 'repartir-en-cajas-con-resto');
  assert.deepEqual([repartir.puntos, repartir.peso, repartir.bajada], [2, 2, true]);
  assert.equal(g.nota, redondearNota((6 + 8 + 2 * 2) / 4));
  // Lo del 3.er trimestre todavía no cuenta, aunque se haya entrenado en un taller.
  const delTercero = crearPerfil({ plan: { curso: 3, trimestre: 1 } });
  fijar(delTercero, 'tablas-del-3-4-y-6', { n: 20, medalla: 2 });
  fijar(delTercero, 'dar-la-vuelta', { n: 20, medalla: 2 });
  assert.equal(fila(proponerNotas(delTercero, mapa, { hoy: DIA }), '5.2').motivo, 'datos-insuficientes', 'en el 1.er trimestre, las tablas del 3, 4 y 6 aún no le tocan');
});

test('la partida de casa no propone nota, y las revisiones de otro trimestre no cuentan', () => {
  const casa = crearPerfil({ plan: { curso: 3, trimestre: 2 }, partidaDeCasa: true });
  fijar(casa, 'tablas-del-3-4-y-6', { medalla: 2 });
  fijar(casa, 'dar-la-vuelta', { medalla: 2 });
  const notas = proponerNotas(casa, mapa, { hoy: DIA });
  assert.equal(notas.sinNota, 'ordenador-que-no-es-del-centro');
  assert.ok(notas.criterios.every((c) => c.nota === null && c.motivo === 'ordenador-que-no-es-del-centro'));
  const fuera = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  fijar(fuera, 'tablas-del-3-4-y-6', { medalla: 2 });
  fijar(fuera, 'dar-la-vuelta', { medalla: 2 });
  assert.equal(fila(proponerNotas(fuera, mapa, { hoy: DIA }), '5.2').nota, 6);
  assert.equal(fila(proponerNotas(fuera, mapa, { hoy: DIA, delCentro: false }), '5.2').nota, null, 'en un ordenador que no es del centro, tampoco');
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  const otraVez = proponerNotas(perfil, mapa, { hoy: DIA, revisiones: [revision([['dar-la-vuelta', 6, 6]], 3, 1)] });
  assert.equal(fila(otraVez, '5.2').motivo, 'datos-insuficientes', 'la revisión del 1.er trimestre no entra en la nota del 2.º');
});

test('el maestro cambia la nota antes de copiarla: se guardan las dos', () => {
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  fijar(perfil, 'tablas-del-3-4-y-6', { medalla: 2 });
  fijar(perfil, 'dar-la-vuelta', { medalla: 2 });
  const notas = proponerNotas(perfil, mapa, { hoy: DIA });
  assert.deepEqual(notaParaSeneca(fila(notas, '5.2')), { nota: 6, termino: 'BI', de: 'juego' });
  assert.equal(corregirNota(notas, '5.2', 7), true);
  assert.equal(fila(notas, '5.2').nota, 6, 'la propuesta no se toca');
  assert.deepEqual(notaParaSeneca(fila(notas, '5.2')), { nota: 7, termino: 'NT', de: 'maestro' });
  assert.throws(() => corregirNota(notas, '5.2', 11));
  corregirNota(notas, '5.2', null);
  assert.equal(notaParaSeneca(fila(notas, '5.2')).de, 'juego');
  // Puede ponerla también donde el juego no la propone.
  corregirNota(notas, '7.1', 8);
  assert.deepEqual(notaParaSeneca(fila(notas, '7.1')), { nota: 8, termino: 'NT', de: 'maestro' });
  assert.deepEqual(notaParaSeneca(fila(notas, '2.1')), { nota: null, termino: null, de: null });
});

test('la nota con el motor de verdad: dominar más da más nota, y el atasco cuenta aunque haya pocas respuestas', () => {
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  aciertos(perfil, 'dar-la-vuelta', 12);
  aciertos(perfil, 'tablas-del-3-4-y-6', 12);
  const plata = fila(proponerNotas(perfil, mapa, { hoy: DIA }), '5.2').nota;
  llevarAOro(perfil, 'tablas-del-2-5-y-10');
  const conOro = fila(proponerNotas(perfil, mapa, { hoy: DIA + 3 }), '5.2').nota;
  assert.ok(conOro >= plata);
  // Atasco de verdad: dos jornadas flojas en el escalón 1, en una de las tres que elige el motor.
  const atascado = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  for (let k = 0; k < 2; k++) {
    const hoy = DIA + 7 * k;
    assert.ok(abrirJornada(atascado, mapa, { hoy }).enAprendizaje.includes('tablas-del-3-4-y-6'));
    for (let i = 0; i < 4; i++) responder(atascado, 'tablas-del-3-4-y-6', { escalon: 1, resultado: 'fallo', hoy, ms: 9000 });
    cerrarJornada(atascado, mapa, { hoy });
  }
  assert.equal(atascado.destrezas['tablas-del-3-4-y-6'].atascos, 1);
  fijar(atascado, 'dar-la-vuelta', { medalla: 2 });
  const f = fila(proponerNotas(atascado, mapa, { hoy: DIA + 8 }), '5.2');
  assert.ok(f.deLoDominado.destrezas.some((d) => d.id === 'tablas-del-3-4-y-6' && d.bajada && d.puntos === 2));
});

test('los criterios del mapa de ejemplo son los del mapa del juego', () => {
  const ruta = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'datos', 'mapa-destrezas.json');
  const json = JSON.parse(readFileSync(ruta, 'utf8'));
  const porId = Object.fromEntries(json.destrezas.map((x) => [x.id, x]));
  for (const d of mapa.lista) {
    for (const curso of [3, 4]) {
      const delJuego = porId[d.id].criterios[curso].map((c) => c.replace(/^MAT\.\d\./, ''));
      assert.deepEqual(d.criterios[curso], delJuego, `${d.id}, ${curso}.º`);
    }
  }
  // Y el adaptador del mapa del juego trae los criterios y la vuelta en 4.º.
  const delJuego = prepararMapa(adaptarMapaDelJuego(json));
  assert.deepEqual(delJuego.porId['cuela-cuentas'].criterios[4], ['2.3', '4.2']);
  assert.deepEqual(delJuego.porId['tablas-del-7-8-y-9'].enCuarto, { papel: 'principal', trimestre: 1 });
  assert.equal(proponerNotas(crearPerfil({ plan: { curso: 4, trimestre: 2 } }), delJuego, { hoy: DIA }).criterios.length, 17);
});

test('la regla del documento 06 da los números de su ejemplo: Lince 7, 6,67 en el 5.2 y 6,33 en el 1.2', () => {
  // El perfil de Lince 7 tal como lo escribe el documento 06 (apartado 7.4).
  const lince = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  fijar(lince, 'tablas-del-3-4-y-6', { medalla: 2, esc: 3 }); // plata en el escalón 3 → 7
  fijar(lince, 'repartir-en-cajas-con-resto', { medalla: 1, esc: 2 }); // aprendiendo en el escalón 2 → 4
  fijar(lince, 'tablas-del-2-5-y-10', { n: 20, medalla: 3, fase: 'dominada' }); // oro → 9
  fijar(lince, 'dar-la-vuelta', { medalla: 2, esc: 2 }); // plata en el escalón 2 → 6
  fijar(lince, 'me-llega', { fase: 'sabida' }); // le sale → 7
  fijar(lince, 'leer-el-reloj-y-duraciones', { n: 4 });
  fijar(lince, 'juntar-una-cantidad-con-monedas', { n: 7 });
  fijar(lince, 'leer-y-descomponer-hasta-9999', { n: 20, medalla: 3, fase: 'dominada' }); // oro → 9
  fijar(lince, 'filas-por-columnas', { medalla: 2, esc: 3 }); // plata en el escalón 3 → 7
  fijar(lince, 'problema-de-un-paso', { medalla: 2, esc: 3 }); // plata en el escalón 3 → 7
  fijar(lince, 'que-operacion-es', { medalla: 2, esc: 3 });
  fijar(lince, 'comparar-y-ordenar-hasta-9999', { n: 6 });
  const papel = { dia: DIA + 80, hoja: 'A', version: 1, curso: 3, trimestre: 2, destrezas: [
    { destreza: 'tablas-del-3-4-y-6', aciertos: 3, ejercicios: 3 },
    { destreza: 'repartir-en-cajas-con-resto', aciertos: 1, ejercicios: 3 },
    { destreza: 'dar-la-vuelta', aciertos: 2, ejercicios: 3 },
    { destreza: 'problema-de-un-paso', aciertos: 2, ejercicios: 3 },
  ] };
  const notas = notaDelTrimestre({ perfil: lince, mapaMotor: mapa, revisiones: [papel], regla: 'documento-06', hoy: DIA });
  assert.equal(notas.regla, 'documento-06');
  const n52 = fila(notas, '5.2');
  assert.equal(n52.valor, 6.67);
  assert.deepEqual([n52.nota, n52.termino, n52.grado], [7, 'NT', 'lo-hace']);
  assert.deepEqual(n52.destrezas.map((d) => [d.id, d.puntos, d.peso]).sort(), [
    ['dar-la-vuelta', 6, 2], ['me-llega', 7, 1], ['repartir-en-cajas-con-resto', 4, 3], ['tablas-del-2-5-y-10', 9, 2], ['tablas-del-3-4-y-6', 7, 3],
  ]);
  const n12 = fila(notas, '1.2');
  assert.equal(n12.valor, 6.33);
  assert.deepEqual([n12.nota, n12.termino], [6, 'BI']);
  assert.equal(fila(notas, '6.1').motivo, 'datos-insuficientes', 'solo leer y descomponer tiene datos');
  // Con la regla del concepto, el mismo perfil y la misma revisión.
  const delConcepto = proponerNotas(lince, mapa, { revisiones: [papel], hoy: DIA });
  assert.equal(delConcepto.regla, 'concepto');
  assert.equal(fila(delConcepto, '5.2').deLoDominado.valor, (6 * 2 + 4 * 2 + 8 + 6) / 6);
  assert.deepEqual(fila(delConcepto, '5.2').deLaRevision, { valor: 60 / 9, aciertos: 6, ejercicios: 9 }, 'los ejercicios del 5.2 son los de tablas, repartir y dar la vuelta, no los del problema');
});

test('la regla del documento 06 no da nota si casi todo es de 1.er ciclo', () => {
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  fijar(perfil, 'tablas-del-3-4-y-6', { medalla: 2 });
  fijar(perfil, 'dar-la-vuelta', { medalla: 2 });
  fijar(perfil, 'euros-enteros', { n: 40, medalla: 3, fase: 'dominada' });
  assert.equal(proponerNotas(perfil, mapa, { hoy: DIA, regla: 'documento-06' }).sinNota, 'trabaja-sobre-todo-primer-ciclo');
  const concepto = proponerNotas(perfil, mapa, { hoy: DIA });
  assert.deepEqual(concepto.avisos, ['trabaja-sobre-todo-primer-ciclo'], 'la del concepto avisa y la propone igual');
  assert.equal(fila(concepto, '5.2').nota, 6);
  assert.throws(() => proponerNotas(perfil, mapa, { regla: 'otra' }));
});

test('apartar no saca nada de la nota: la apartada cuenta con su estado real y sus ejercicios de revisión, en las dos reglas', () => {
  // Búho 12 del documento 06 (apartado 7.4): en el 5.2, con la regla del 06, saca 51,7 ÷ 10 = 5,17.
  // Repartir en cajas, la que peor lleva, tiene solo 5 respuestas y entra por su revisión (1 de 3).
  const buho = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  fijar(buho, 'tablas-del-3-4-y-6', { esc: 2 }); // aprendiendo en el escalón 2 → 4
  fijar(buho, 'repartir-en-cajas-con-resto', { n: 5, esc: 1 }); // sin datos: solo su revisión
  fijar(buho, 'tablas-del-2-5-y-10', { medalla: 2, esc: 3 }); // plata en el escalón 3 → 7
  fijar(buho, 'dar-la-vuelta', { medalla: 2, esc: 2 }); // plata en el escalón 2 → 6
  fijar(buho, 'juntar-una-cantidad-con-monedas', { n: 4 });
  const papel = { dia: DIA + 80, hoja: 'A', version: 1, curso: 3, trimestre: 2, destrezas: [
    { destreza: 'tablas-del-3-4-y-6', aciertos: 2, ejercicios: 3 },
    { destreza: 'repartir-en-cajas-con-resto', aciertos: 1, ejercicios: 3 },
    { destreza: 'dar-la-vuelta', aciertos: 2, ejercicios: 3 },
    { destreza: 'problema-de-un-paso', aciertos: 1, ejercicios: 3 },
  ] };
  const antes = {};
  for (const regla of ['concepto', 'documento-06']) antes[regla] = fila(proponerNotas(buho, mapa, { hoy: DIA, revisiones: [papel], regla }), '5.2');
  assert.deepEqual([antes['documento-06'].valor, antes['documento-06'].nota, antes['documento-06'].termino], [5.17, 5, 'SU']);
  assert.ok(!antes.concepto.avisos.includes('con-destrezas-apartadas'));
  // Ahora la aparta («Esto aún no lo hemos dado»): la nota no cambia y el maestro lo ve.
  abrirJornada(buho, mapa, { hoy: DIA });
  buho.destrezas['repartir-en-cajas-con-resto'].fase = 'aprendiendo';
  if (!buho.enAprendizaje.includes('repartir-en-cajas-con-resto')) buho.enAprendizaje.push('repartir-en-cajas-con-resto');
  assert.equal(apartarDestreza(buho, mapa, 'repartir-en-cajas-con-resto', { hoy: DIA }).apartada, true);
  for (const regla of ['concepto', 'documento-06']) {
    const despues = fila(proponerNotas(buho, mapa, { hoy: DIA + 1, revisiones: [papel], regla }), '5.2');
    assert.equal(despues.valor, antes[regla].valor, regla);
    assert.equal(despues.nota, antes[regla].nota, regla);
    assert.ok(despues.avisos.includes('con-destrezas-apartadas'), regla);
    if (regla === 'documento-06') assert.ok(despues.destrezas.some((x) => x.id === 'repartir-en-cajas-con-resto' && x.apartada));
  }
  const del06 = fila(proponerNotas(buho, mapa, { hoy: DIA + 1, revisiones: [papel], regla: 'documento-06' }), '5.2');
  assert.deepEqual(del06.destrezas.find((x) => x.id === 'repartir-en-cajas-con-resto').revision, { aciertos: 1, ejercicios: 3, valor: 10 / 3 },
    'los ejercicios de revisión de la apartada siguen contando');
  // Una apartada con menos de diez respuestas no tiene puntos, como cualquier otra: no es un suspenso.
  const poco = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  fijar(poco, 'tablas-del-3-4-y-6', { medalla: 2 });
  fijar(poco, 'dar-la-vuelta', { medalla: 2 });
  fijar(poco, 'repartir-en-cajas-con-resto', { n: 3, limpios: 0, esc: 1 });
  const sinApartar = fila(proponerNotas(poco, mapa, { hoy: DIA }), '5.2');
  poco.destrezas['repartir-en-cajas-con-resto'].apartadaHasta = DIA + 10;
  const apartada = fila(proponerNotas(poco, mapa, { hoy: DIA }), '5.2');
  assert.equal(apartada.valor, sinApartar.valor);
  assert.ok(!apartada.deLoDominado.destrezas.some((x) => x.id === 'repartir-en-cajas-con-resto'));
});

test('el grado en palabras es la franja de la nota, y la nota avisa si casi todo se respondió en pareja', () => {
  assert.deepEqual([1, 2, 3, 5, 6, 8, 9, 10].map(gradoDeLaNota),
    ['todavia-no', 'todavia-no', 'con-apoyo', 'con-apoyo', 'lo-hace', 'lo-hace', 'lo-hace-con-soltura', 'lo-hace-con-soltura']);
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  aciertos(perfil, 'dar-la-vuelta', 12, { enPareja: true });
  aciertos(perfil, 'tablas-del-3-4-y-6', 12, { enPareja: true });
  const f = fila(proponerNotas(perfil, mapa, { hoy: DIA }), '5.2');
  assert.equal(f.estado, 'con-nota');
  assert.equal(f.muchoEnPareja, true, 'se avisa, sin rebajar la nota');
});

