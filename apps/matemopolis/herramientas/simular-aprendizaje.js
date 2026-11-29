// Matemópolis · Simulación del aprendizaje
//
// Alumnos robot juegan un trimestre de 12 semanas con el motor de dominio de verdad
// (dominio/motor.js) y se cuenta lo que pasa: respuestas por destreza y semana, cuándo
// llega la primera medalla de oro, cuántas hay al final, proporción de repasos, acierto
// real, falsos dominios y destrezas con «datos insuficientes».
//
// Uso:
//   node herramientas/simular-aprendizaje.js                    informe completo (medio minuto)
//   node herramientas/simular-aprendizaje.js --semillas 10      menos repeticiones (más rápido)
//   node herramientas/simular-aprendizaje.js --json sal.json    además guarda los números
//   node herramientas/simular-aprendizaje.js --mapa-del-juego   usa datos/mapa-destrezas.json
//   node herramientas/simular-aprendizaje.js --traza            solo la traza de Vera (un segundo)
//   node herramientas/simular-aprendizaje.js --notas            solo la nota de cada robot al final del trimestre
//
// Qué imprime: el modelo de alumno; tres tablas (sin casa, con casa y «todo nuevo») con un,
// dos y tres jornadas semanales de 15, 20 y 30 respuestas; la comprobación de las reglas; el
// detalle de dos trimestres (respuestas por destreza y semana); la traza de Vera (el ejemplo
// del documento 04); el acierto por tipo de cuenta; los falsos dominios; la comparación con el
// apartado 8 del concepto; qué pasa si se cambian las reglas o el modelo; si basta la
// estimación para subir de escalón; los turnos cortos; los oros a mitad de trimestre; la
// vuelta de septiembre; y la nota que propondría el juego a cada robot al acabar el trimestre
// (decisión 10 de Pablo), sin día de revisión y con uno.
//
// AVISO. El motor es el de verdad; el alumno es inventado. Todo lo que aquí se llama
// «saber», «aprender» y «olvidar» sale del modelo de alumno de más abajo, que no se ha
// medido con ningún niño. Sirve para comparar reglas entre sí y para ver órdenes de
// magnitud, no para predecir a una clase.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {
  DESTREZAS_DE_EJEMPLO, abrirJornada, adaptarMapaDelJuego, cerrarJornada, cerrarTanda,
  componerPedido, componerRonda, componerTanda, componerTurno, crearPerfil, informe,
  misHuesos, papelEnElCurso, parametrosDeLaEconomia, prepararMapa, proponerLugares, proponerNotas, registrarRespuesta,
} from '../dominio/motor.js';

/** Los umbrales de los turnos y pedidos cortos, leídos de datos/economia.json como hará el juego. */
const DE_LA_ECONOMIA = Object.freeze(parametrosDeLaEconomia(JSON.parse(readFileSync(
  path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'datos', 'economia.json'), 'utf8'))));

/** El mapa de ejemplo sin escalones equivalentes, para ver qué aporta esa regla. */
export const DESTREZAS_SIN_EQUIVALENCIA = Object.freeze(DESTREZAS_DE_EJEMPLO.map((d) => (Array.isArray(d.escalones)
  ? Object.freeze({ ...d, escalones: d.escalones.map(() => ({})) }) : d)));

// ---------------------------------------------------------------------------
// 1. El modelo de alumno (inventado, sencillo y a la vista)
// ---------------------------------------------------------------------------
//
// Cada robot tiene, por destreza, un «saber» s: un número en la misma escala interna que
// usa el motor para la dificultad (escalón 1 = −1,5; escalón 2 = 0; escalón 3 = 1,5).
// La probabilidad de acertar a la primera una cuenta de dificultad d es
//     (1 − despiste) · [ azar + (1 − azar) · 1 / (1 + e^−(s − d)) ]
// con azar = 1/k si se elige entre k opciones. Un dibujo que deja contar suma 1,2 a s.
//
// Aprender: cada cuenta trabajada (no adivinada) sube s en «aprende»; si la falló y la
// corrigió después de ver la consecuencia, vez y media. Si a la destreza le falta un paso
// previo (el robot acierta menos de 60 de cada 100 en él), solo sube un 30 %.
// La clase: lo que el maestro explica esa semana sube s de golpe en «clase».
// Olvidar: cada día sin practicar una destreza se pierde una fracción «olvida» de lo
// ganado por encima del punto de partida; cada día distinto de práctica la hace más firme.

export const MODELO = Object.freeze({
  saberMaximo: 5.5,
  despiste: 0.03, // fallos tontos aunque se sepa
  ayudaDelDibujo: 1.2,
  aprendeAlCorregir: 1.5,
  frenoPorLaguna: 0.3,
  umbralDePasoPrevio: 0.6,
  firmezaPorDia: 0.5, // el olvido se divide entre (1 + 0,5 × días distintos de práctica)
  desajusteDeEscalones: 0.35, // la dificultad real de cada escalón no es la que el motor supone
  corrigeTrasFallar: 0.75,
  umbralDeFalsoDominio: 0.8, // «no la sabe»: acierta menos de 80 de cada 100 en el escalón alto
});

export const ROBOTS = Object.freeze({
  rapido: { nombre: 'Rápido', aprende: 0.2, olvida: 0.01, sabeLoDado: 3.5, sabeLoNuevo: 0, sabePrimerCiclo: 4.5, clase: 1.5, segundos: 20, lentitud: 0.8, adivina: 0 },
  medio: { nombre: 'Medio', aprende: 0.12, olvida: 0.02, sabeLoDado: 2.5, sabeLoNuevo: -1, sabePrimerCiclo: 4, clase: 1, segundos: 35, lentitud: 1, adivina: 0 },
  lento: { nombre: 'Lento', aprende: 0.07, olvida: 0.03, sabeLoDado: 1, sabeLoNuevo: -2, sabePrimerCiclo: 3, clase: 0.5, segundos: 60, lentitud: 1.5, adivina: 0 },
  lagunas: { nombre: 'Con lagunas de 1.er ciclo', aprende: 0.09, olvida: 0.025, sabeLoDado: 1, sabeLoNuevo: -1.5, sabePrimerCiclo: 0, clase: 0.6, segundos: 50, lentitud: 1.3, adivina: 0 },
  adivina: { nombre: 'El que adivina', aprende: 0.12, olvida: 0.02, sabeLoDado: 2.5, sabeLoNuevo: -1, sabePrimerCiclo: 4, clase: 1, segundos: 35, lentitud: 1, adivina: 0.35 },
});

const SEMANAS = 12;
const DIAS_DE_JORNADA = { 1: [1], 2: [1, 3], 3: [0, 2, 4] }; // días de la semana con jornada
const DIA_DE_CASA = 5; // el sábado: dos tandas de taller en casa
const TANDAS_EN_CASA = 2;
const TIENDAS = ['panaderia', 'papeleria', 'aula', 'huerto', 'conserjeria'];

// Generador de números al azar con semilla, para que cada ejecución sea repetible.
function crearAzar(semilla) {
  let a = semilla >>> 0;
  const azar = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  azar.normal = () => {
    const u = Math.max(azar(), 1e-12);
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * azar());
  };
  return azar;
}

const sigmoide = (x) => 1 / (1 + Math.exp(-x));

/** Un alumno robot: lo que sabe de verdad y cómo responde. */
function crearRobot(tipo, mapa, { partida, azar, cambiosDelRobot = {} }) {
  const r = { ...ROBOTS[tipo], ...cambiosDelRobot };
  const saber = {};
  const base = {};
  const diasDePractica = {};
  const ultimoDia = {};
  const desajuste = {};
  const planDeClase = []; // destrezas que el maestro explica durante el trimestre, por orden
  for (const d of mapa.lista) {
    let s;
    if (d.ciclo < 2) s = r.sabePrimerCiclo;
    else if (partida === 'todo-nuevo') s = r.sabeLoNuevo;
    else s = d.plan && d.plan.curso * 10 + d.plan.trimestre >= 32 ? r.sabeLoNuevo : r.sabeLoDado;
    if (d.ciclo >= 2 && s === r.sabeLoNuevo) planDeClase.push(d.id);
    saber[d.id] = s + 0.5 * azar.normal(); // cada niño lleva unas cosas mejor que otras
    base[d.id] = saber[d.id];
    diasDePractica[d.id] = 0;
    ultimoDia[d.id] = -1;
    desajuste[d.id] = d.escalones.map(() => MODELO.desajusteDeEscalones * azar.normal());
  }
  return { tipo, r, saber, base, diasDePractica, ultimoDia, desajuste, planDeClase };
}

function dificultadReal(robot, d, escalon) {
  return d.escalones[escalon - 1].d + robot.desajuste[d.id][escalon - 1];
}

/** Probabilidad real de acertar a la primera, sin ayuda y sin adivinar. */
function probabilidadReal(robot, d, escalon, { conApoyo = false, opciones = 0 } = {}) {
  const g = opciones >= 2 ? 1 / opciones : 0;
  const s = robot.saber[d.id] + (conApoyo ? MODELO.ayudaDelDibujo : 0);
  return (1 - MODELO.despiste) * (g + (1 - g) * sigmoide(s - dificultadReal(robot, d, escalon)));
}

/** «La sabe» según el modelo: acierto real en el escalón alto, sin apoyo y sin opciones. */
function saberReal(robot, d) {
  return (1 - MODELO.despiste) * sigmoide(robot.saber[d.id] - dificultadReal(robot, d, d.escalones.length));
}

function aprenderUna(robot, mapa, d, factor, dia) {
  const flojo = d.prerrequisitos.some((id) => saberReal(robot, mapa.porId[id]) < MODELO.umbralDePasoPrevio);
  const sube = robot.r.aprende * factor * (flojo ? MODELO.frenoPorLaguna : 1);
  robot.saber[d.id] = Math.min(MODELO.saberMaximo, robot.saber[d.id] + sube);
  if (robot.ultimoDia[d.id] !== dia) { robot.diasDePractica[d.id] += 1; robot.ultimoDia[d.id] = dia; }
}

function olvidar(robot, mapa, dia) {
  for (const d of mapa.lista) {
    if (robot.ultimoDia[d.id] === dia) continue;
    const ganado = robot.saber[d.id] - robot.base[d.id];
    if (ganado <= 0) continue;
    const tasa = robot.r.olvida / (1 + MODELO.firmezaPorDia * robot.diasDePractica[d.id]);
    robot.saber[d.id] -= ganado * tasa;
  }
}

/** La clase: cada dos semanas el maestro explica la siguiente destreza nueva del plan. */
function darClase(robot, mapa, semana, { partida, conClase }) {
  if (!conClase) return;
  const porSemana = partida === 'todo-nuevo' ? 2 : 0.5;
  const desde = Math.floor(semana * porSemana);
  const hasta = Math.floor((semana + 1) * porSemana);
  for (const id of robot.planDeClase.slice(desde, hasta)) {
    robot.saber[id] = Math.min(MODELO.saberMaximo, robot.saber[id] + robot.r.clase);
    robot.base[id] = Math.max(robot.base[id], robot.saber[id] - 0.5 * robot.r.clase); // la mitad de lo explicado se queda
  }
}

/** El robot responde una cuenta. Devuelve lo que la pantalla le pasaría al motor. */
function responder(robot, mapa, c, dia, azar, { sinAdivinar = false } = {}) {
  // Un escalón que «equivale» al escalón alto de una destreza anterior es, para el robot, esa
  // destreza anterior: acierta con lo que sabe de ella y es ella la que aprende.
  // Practicarlo enseña también la destreza de arriba, de la que ese escalón es la base.
  const propia = mapa.porId[c.destreza];
  const equivale = propia.escalones[c.escalon - 1]?.equivale;
  const d = equivale ? mapa.porId[equivale] : propia;
  if (equivale) c = { ...c, escalon: d.escalones.length };
  const aprender = (robotQueAprende, elMapa, destreza, factor, diaDeHoy) => {
    aprenderUna(robotQueAprende, elMapa, destreza, factor, diaDeHoy);
    if (equivale) aprenderUna(robotQueAprende, elMapa, propia, factor, diaDeHoy);
  };
  const r = robot.r;
  const opciones = c.opciones ?? 0;
  const g = opciones >= 2 ? 1 / opciones : 0.03;
  const esDeFluidez = d.fluidez;
  const ruido = Math.exp(0.35 * azar.normal());
  let ms;
  if (!sinAdivinar && azar() < r.adivina) {
    // Adivina: la mitad de las veces lo hace en menos de segundo y medio.
    ms = azar() < 0.5 ? 700 + 600 * azar() : 2000 + 2500 * azar();
    const acierto = azar() < g;
    return { resultado: acierto ? 'primera' : (azar() < 0.5 ? 'corregida' : 'fallo'), conAyuda: false, ms, adivinada: true };
  }
  const p = probabilidadReal(robot, d, c.escalon, { conApoyo: c.conApoyo, opciones });
  if (esDeFluidez) ms = (2.5 + 14 * (1 - saberReal(robot, d))) * r.lentitud * ruido * 1000;
  else ms = r.segundos * (c.modo === 'pedido' ? 2.3 : 1) * ruido * 1000;
  // Si la ve muy difícil, a veces pide ayuda antes de contestar.
  if (p < 0.4 && azar() < 0.3) {
    const acierto = azar() < 0.85;
    aprender(robot, mapa, d, 1, dia);
    return { resultado: acierto ? 'primera' : 'corregida', conAyuda: true, ms: ms * 1.5 };
  }
  if (azar() < p) {
    aprender(robot, mapa, d, 1, dia);
    return { resultado: 'primera', conAyuda: false, ms };
  }
  const corrige = azar() < MODELO.corrigeTrasFallar;
  aprender(robot, mapa, d, corrige ? MODELO.aprendeAlCorregir : 1, dia);
  return { resultado: corrige ? 'corregida' : 'fallo', conAyuda: false, ms };
}

/**
 * Contesta una cuenta hasta que cuente. Una respuesta precipitada (mal y en menos de segundo y
 * medio) no consume la cuenta: sale el aviso «léelo con calma» y el niño vuelve a contestarla.
 * A la tercera, la pantalla tarda en dejarle responder y contesta en serio.
 */
function contestar(robot, mapa, perfil, c, hoy, azar) {
  let precipitadas = 0;
  for (;;) {
    const dada = responder(robot, mapa, c, hoy, azar, { sinAdivinar: precipitadas >= 2 });
    const salida = registrarRespuesta(perfil, mapa, { ...c, ...dada, hoy });
    if (salida.cuenta) return { salida, precipitadas };
    precipitadas += 1;
  }
}

/**
 * Un día de revisión (documento 06, apartado 8): doce ejercicios de dificultad fija, iguales
 * para todos, sin ayudas y sin reloj. Por defecto, cuatro destrezas principales con tres
 * ejercicios cada una: uno del escalón 2 y dos del escalón alto. Como en el mapa de ejemplo solo
 * hay dos principales del 2.º trimestre, se completan con dos del 1.º (supuesto de esta prueba).
 */
export const DESTREZAS_DE_LA_REVISION = Object.freeze(['tablas-del-3-4-y-6', 'repartir-en-cajas-con-resto', 'dar-la-vuelta', 'problema-de-un-paso']);

function hacerRevision(robot, mapa, perfil, azar, dia, destrezas = DESTREZAS_DE_LA_REVISION) {
  const ejercicios = [];
  for (const id of destrezas) {
    const d = mapa.porId[id];
    if (!d) continue;
    const alto = d.escalones.length;
    for (const escalon of [Math.max(1, alto - 1), alto, alto]) {
      const opciones = d.opciones ?? 0;
      let acierto;
      if (azar() < robot.r.adivina) acierto = azar() < (opciones >= 2 ? 1 / opciones : 0.03);
      else acierto = azar() < probabilidadReal(robot, d, escalon, { opciones });
      ejercicios.push({ destreza: id, acierto });
    }
  }
  const { curso, trimestre } = perfil.ajustes.plan;
  return { dia, hoja: 'simulada', version: 1, curso, trimestre, ejercicios };
}

/**
 * Lo que sabe de verdad el robot en cada criterio, en la misma escala de 10 y con los mismos
 * pesos que la nota: acierto real en el escalón alto de las principales del curso que ya le
 * tocan, por 10. Solo existe en la simulación (de un niño no se sabe) y sirve para ver si la
 * nota ordena bien.
 */
function saberPorCriterio(robot, mapa, perfil) {
  const { curso, trimestre } = perfil.ajustes.plan;
  const P = mapa.parametros;
  const suma = {};
  const pesos = {};
  for (const d of mapa.lista) {
    const { papel, trimestre: t } = papelEnElCurso(d, curso);
    if (papel !== 'principal' || t > trimestre) continue;
    const peso = t === trimestre ? P.notaPesoDelTrimestre : P.notaPesoAnterior;
    for (const c of d.criterios[curso]) {
      suma[c] = (suma[c] ?? 0) + 10 * saberReal(robot, d) * peso;
      pesos[c] = (pesos[c] ?? 0) + peso;
    }
  }
  return Object.fromEntries(Object.keys(suma).map((c) => [c, suma[c] / pesos[c]]));
}

// ---------------------------------------------------------------------------
// 2. Un trimestre de un robot
// ---------------------------------------------------------------------------

const GRUPO_DE_PAPEL = {
  aprendizaje: 'aprendizaje', tema: 'aprendizaje',
  repaso: 'repaso', confirmacion: 'repaso', 'repaso-adelantado': 'repaso',
  comodo: 'comodo', situar: 'situar',
};

/**
 * Simula un trimestre.
 * opciones = { robot, jornadasPorSemana, respuestasPorJornada, casa, semilla, partida,
 *              conClase, parametros, ajustes, mapa, semanas }
 *   casa: 'no' | 'otra-partida' (lo que dice el concepto: en casa aprende, pero no escribe
 *         en el perfil de clase) | 'mismo-perfil' (el taller escribe en el mismo perfil)
 *   partida: 'segundo-trimestre' (lo del 1.er trimestre ya se ha dado en clase) | 'todo-nuevo'
 */
export function simular(opciones) {
  const {
    robot: tipo, jornadasPorSemana, respuestasPorJornada, casa = 'no', semilla = 1,
    partida = 'segundo-trimestre', conClase = true, parametros = {}, ajustes = {},
    destrezas = DESTREZAS_DE_EJEMPLO, semanas = SEMANAS, sigueLoSiguiente = 0.75, cambiosDelRobot = {},
  } = opciones;
  const azar = crearAzar(semilla * 7919 + 13);
  const mapa = prepararMapa(destrezas, { ...DE_LA_ECONOMIA, ...parametros });
  const robot = crearRobot(tipo, mapa, { partida, azar, cambiosDelRobot });
  const plan = partida === 'todo-nuevo' ? { curso: 3, trimestre: 1 } : { curso: 3, trimestre: 2 };
  const perfil = crearPerfil({ plan, ...ajustes });
  const perfilDeCasa = crearPerfil({ plan, ...ajustes });

  const m = {
    respuestas: 0, limpias: 0, precipitadas: 0,
    porGrupo: { aprendizaje: 0, repaso: 0, comodo: 0, situar: 0 },
    limpiasDeAprendizaje: 0,
    limpiasPorGrupo: { aprendizaje: 0, repaso: 0, comodo: 0, situar: 0 },
    porEscalon: {}, // escalón → { n, limpias } en las cuentas de aprendizaje
    porDestrezaYSemana: {}, // id → [n por semana]
    destrezasEnAprendizajePorSemana: [],
    respuestasDeAprendizajePorSemana: [],
    jornadas: 0, jornadasCortas: 0,
    pedidosPorTamano: { 1: 0, 2: 0, 3: 0 }, // cuántos pedidos del tablón de uno, dos y tres problemas
    primerOroJornada: null, primerOroSemana: null,
    oros: [], // { id, jornada, saberAlGanarlo }
    falsosAlGanarlo: 0,
    maximoDeRepasosEnUnaJornada: 0,
    maximoEnAprendizaje: 0,
    atascadas: 0, lagunas: 0, apartadas: 0,
    tandasEnCasa: 0,
  };
  for (const d of mapa.lista) m.porDestrezaYSemana[d.id] = Array(semanas).fill(0);

  const anotarEventos = (eventos, jornada, semana) => {
    for (const e of eventos) {
      if (e.tipo === 'medalla' && e.medalla === 'oro') {
        const saber = saberReal(robot, mapa.porId[e.destreza]);
        m.oros.push({ id: e.destreza, jornada, semana: semana + 1, saberAlGanarlo: saber });
        if (saber < MODELO.umbralDeFalsoDominio) m.falsosAlGanarlo += 1;
        if (m.primerOroJornada === null) { m.primerOroJornada = jornada; m.primerOroSemana = semana + 1; }
      }
      if (e.tipo === 'no-situada' && e.laguna) m.lagunas += 1;
    }
  };

  const jugarJornada = (hoy, semana) => {
    const j = abrirJornada(perfil, mapa, { hoy });
    m.jornadas += 1;
    m.maximoEnAprendizaje = Math.max(m.maximoEnAprendizaje, j.enAprendizaje.length);
    const deAprendizajeHoy = new Set();
    let hechas = 0;
    let vuelta = 0;
    let corta = false;
    let lugarAnterior = null;
    while (hechas < respuestasPorJornada && vuelta < 40) {
      // El robot hace lo que haría un niño que busca sus estrellas: un turno donde le propone
      // «Lo siguiente», un pedido del tablón (desde la segunda jornada), otro turno en un
      // lugar distinto y una ronda de obra; y vuelta a empezar.
      const paso = vuelta % 4;
      vuelta += 1;
      let actividad;
      if (paso === 0 || paso === 2) {
        // Casi siempre va adonde le propone «Lo siguiente»; a veces entra en la tienda que le apetece.
        // El segundo turno es siempre en un lugar distinto del primero (estrella de mostrador).
        const otras = TIENDAS.filter((l) => !(paso === 2 && l === lugarAnterior));
        const propuestas = proponerLugares(perfil, mapa, { hoy }).filter((x) => otras.includes(x.lugar));
        let lugar = otras[Math.floor(azar() * otras.length)];
        if (azar() < sigueLoSiguiente && propuestas[0]?.valor > 0) lugar = propuestas[0].lugar;
        lugarAnterior = lugar;
        actividad = componerTurno(perfil, mapa, { lugar, hoy });
        if (actividad.corto) corta = true;
      } else if (paso === 1) {
        if (m.jornadas < 2) continue;
        actividad = componerPedido(perfil, mapa, { hoy });
        if (actividad.cuentas.length) m.pedidosPorTamano[actividad.cuentas.length] += 1;
      } else {
        actividad = componerRonda(perfil, mapa, { hoy });
      }
      // El timbre: la actividad abierta se termina siempre. Si ya no cabe entera, se empieza o no
      // a suertes, de modo que la media de respuestas por jornada sea la que se pide.
      const caben = respuestasPorJornada - hechas;
      if (actividad.cuentas.length > caben && azar() >= caben / actividad.cuentas.length) break;
      for (const c of actividad.cuentas) {
        const { salida, precipitadas } = contestar(robot, mapa, perfil, c, hoy, azar);
        hechas += 1;
        m.precipitadas += precipitadas;
        const grupo = GRUPO_DE_PAPEL[c.papel] ?? 'comodo';
        m.respuestas += 1;
        m.porGrupo[grupo] += 1;
        if (salida.limpio) { m.limpias += 1; m.limpiasPorGrupo[grupo] += 1; }
        if (grupo === 'aprendizaje') {
          const e = (m.porEscalon[c.escalon] ??= { n: 0, limpias: 0 });
          e.n += 1;
          if (salida.limpio) e.limpias += 1;
          deAprendizajeHoy.add(c.destreza);
          m.respuestasDeAprendizajePorSemana[semana] = (m.respuestasDeAprendizajePorSemana[semana] ?? 0) + 1;
          if (salida.limpio) m.limpiasDeAprendizaje += 1;
        }
        m.porDestrezaYSemana[c.destreza][semana] += 1;
        anotarEventos(salida.eventos, m.jornadas, semana);
      }
      if (!actividad.cuentas.length && vuelta > 12) break;
    }
    if (corta) m.jornadasCortas += 1;
    const antes = perfil.jornada;
    const resumen = cerrarJornada(perfil, mapa, { hoy });
    if (antes.respuestas > 0) {
      m.maximoDeRepasosEnUnaJornada = Math.max(m.maximoDeRepasosEnUnaJornada, antes.repasos / antes.respuestas);
    }
    m.atascadas += resumen.atascadas.length;
    m.destrezasEnAprendizajePorSemana[semana] ??= new Set();
    for (const id of deAprendizajeHoy) m.destrezasEnAprendizajePorSemana[semana].add(id);
  };

  const entrenarEnCasa = (hoy, semana) => {
    const quien = casa === 'mismo-perfil' ? perfil : perfilDeCasa;
    for (let t = 0; t < TANDAS_EN_CASA; t++) {
      // En casa entrena lo que está aprendiendo en clase: primero sus huesos, después sus tres.
      const huesos = casa === 'mismo-perfil' ? misHuesos(perfil, mapa) : [];
      const lista = [...new Set([...huesos, ...perfil.enAprendizaje])];
      if (!lista.length) return;
      const id = lista[(semana + t) % lista.length];
      let tanda = componerTanda(quien, mapa, { eleccion: { tipo: 'destreza', id }, hoy });
      if (tanda.vacia) tanda = componerTanda(quien, mapa, { eleccion: { tipo: 'recomendado', id }, hoy });
      let aciertos = 0;
      for (const c of tanda.cuentas) {
        const { salida } = contestar(robot, mapa, quien, c, hoy, azar);
        if (salida.limpio) aciertos += 1;
        if (casa === 'mismo-perfil') anotarEventos(salida.eventos, m.jornadas, semana);
      }
      cerrarTanda(quien, mapa, { eleccion: tanda.eleccion, aciertos });
      m.tandasEnCasa += 1;
    }
  };

  for (let semana = 0; semana < semanas; semana++) {
    darClase(robot, mapa, semana, { partida, conClase });
    for (let diaDeLaSemana = 0; diaDeLaSemana < 7; diaDeLaSemana++) {
      const hoy = 20000 + semana * 7 + diaDeLaSemana;
      if (DIAS_DE_JORNADA[jornadasPorSemana].includes(diaDeLaSemana)) jugarJornada(hoy, semana);
      if (casa !== 'no' && diaDeLaSemana === DIA_DE_CASA) entrenarEnCasa(hoy, semana);
      olvidar(robot, mapa, hoy);
    }
  }

  // Foto final.
  const ultimoDia = 20000 + semanas * 7;
  const estados = informe(perfil, mapa, { hoy: ultimoDia });
  // La nota que propondría el juego (decisión 10), sin día de revisión y con uno en la última
  // semana. La revisión no escribe en el perfil: el robot la contesta con lo que sabe ese día.
  const revisionSimulada = hacerRevision(robot, mapa, perfil, azar, ultimoDia);
  const notas = {
    sinRevision: proponerNotas(perfil, mapa, { hoy: ultimoDia }),
    conRevision: proponerNotas(perfil, mapa, { hoy: ultimoDia, revisiones: [revisionSimulada] }),
    sinRevision06: proponerNotas(perfil, mapa, { hoy: ultimoDia, regla: 'documento-06' }),
    conRevision06: proponerNotas(perfil, mapa, { hoy: ultimoDia, revisiones: [revisionSimulada], regla: 'documento-06' }),
    saberPorCriterio: saberPorCriterio(robot, mapa, perfil),
  };
  const cuenta = (f) => estados.filter(f).length;
  const conOro = estados.filter((e) => e.medalla === 'oro' || e.medalla === 'diamante');
  const falsosAlFinal = conOro.filter((e) => e.estado !== 'por-sacarle-brillo'
    && saberReal(robot, mapa.porId[e.id]) < MODELO.umbralDeFalsoDominio).length;
  const semanasConAprendizaje = m.destrezasEnAprendizajePorSemana.filter(Boolean);
  const respuestasPorDestrezaYSemana = semanasConAprendizaje.length
    ? m.destrezasEnAprendizajePorSemana.reduce((total, conjunto, i) => (conjunto?.size
      ? total + (m.respuestasDeAprendizajePorSemana[i] ?? 0) / conjunto.size : total), 0) / semanasConAprendizaje.length
    : 0;
  return {
    opciones: { tipo, jornadasPorSemana, respuestasPorJornada, casa, partida },
    respuestas: m.respuestas,
    precipitadas: m.precipitadas,
    aciertoReal: m.respuestas ? m.limpias / m.respuestas : 0,
    aciertoEnAprendizaje: m.porGrupo.aprendizaje ? m.limpiasDeAprendizaje / m.porGrupo.aprendizaje : 0,
    aciertoPorGrupo: Object.fromEntries(Object.entries(m.porGrupo).map(([k, v]) => [k, v ? m.limpiasPorGrupo[k] / v : null])),
    porEscalon: m.porEscalon,
    proporcion: Object.fromEntries(Object.entries(m.porGrupo).map(([k, v]) => [k, m.respuestas ? v / m.respuestas : 0])),
    respuestasPorDestrezaYSemana,
    porDestrezaYSemana: m.porDestrezaYSemana,
    primerOroJornada: m.primerOroJornada,
    primerOroSemana: m.primerOroSemana,
    oros: conOro.length,
    orosDeLoNuevo: conOro.filter((e) => robot.planDeClase.includes(e.id)).length,
    diamantes: cuenta((e) => e.medalla === 'diamante'),
    platas: cuenta((e) => e.medalla === 'plata'),
    bronces: cuenta((e) => e.medalla === 'bronce'),
    pendientes: cuenta((e) => e.estado === 'pendiente-de-confirmar'),
    practicaSabida: cuenta((e) => e.tipo === 'practica' && e.estado === 'le-sale'),
    datosInsuficientes: cuenta((e) => e.estado === 'datos-insuficientes'),
    sinEmpezar: cuenta((e) => e.respuestas === 0 && e.tipo !== 'primer-ciclo'),
    falsosAlGanarlo: m.falsosAlGanarlo,
    falsosAlFinal,
    detalleDeOros: m.oros,
    maximoDeRepasosEnUnaJornada: m.maximoDeRepasosEnUnaJornada,
    maximoEnAprendizaje: m.maximoEnAprendizaje,
    jornadas: m.jornadas,
    jornadasCortas: m.jornadasCortas,
    pedidosPorTamano: m.pedidosPorTamano,
    atascadas: m.atascadas,
    lagunas: m.lagunas,
    tandasEnCasa: m.tandasEnCasa,
    estados,
    notas,
    saberFinal: Object.fromEntries(mapa.lista.map((d) => [d.id, saberReal(robot, d)])),
    perfil,
    mapa,
    robot,
  };
}

// ---------------------------------------------------------------------------
// 3. Muchas repeticiones y resumen
// ---------------------------------------------------------------------------

const media = (lista) => (lista.length ? lista.reduce((a, b) => a + b, 0) / lista.length : 0);
function cuantil(lista, q) {
  if (!lista.length) return null;
  const orden = [...lista].sort((a, b) => a - b);
  return orden[Math.min(orden.length - 1, Math.max(0, Math.round(q * (orden.length - 1))))];
}

export function repetir(opciones, semillas) {
  const tiradas = [];
  for (let s = 1; s <= semillas; s++) tiradas.push(simular({ ...opciones, semilla: s }));
  const conOro = tiradas.filter((t) => t.primerOroJornada !== null);
  const totalDeOros = tiradas.reduce((a, t) => a + t.detalleDeOros.length, 0);
  return {
    opciones,
    semillas,
    respuestas: media(tiradas.map((t) => t.respuestas)),
    respuestasPorDestrezaYSemana: media(tiradas.map((t) => t.respuestasPorDestrezaYSemana)),
    aciertoReal: media(tiradas.map((t) => t.aciertoReal)),
    aciertoEnAprendizaje: media(tiradas.map((t) => t.aciertoEnAprendizaje)),
    proporcion: {
      aprendizaje: media(tiradas.map((t) => t.proporcion.aprendizaje)),
      repaso: media(tiradas.map((t) => t.proporcion.repaso)),
      comodo: media(tiradas.map((t) => t.proporcion.comodo)),
      situar: media(tiradas.map((t) => t.proporcion.situar)),
    },
    conAlgunOro: conOro.length / tiradas.length,
    primerOroJornada: cuantil(conOro.map((t) => t.primerOroJornada), 0.5),
    primerOroSemana: cuantil(conOro.map((t) => t.primerOroSemana), 0.5),
    oros: media(tiradas.map((t) => t.oros)),
    orosMin: cuantil(tiradas.map((t) => t.oros), 0.1),
    orosMax: cuantil(tiradas.map((t) => t.oros), 0.9),
    orosDeLoNuevo: media(tiradas.map((t) => t.orosDeLoNuevo)),
    diamantes: media(tiradas.map((t) => t.diamantes)),
    platas: media(tiradas.map((t) => t.platas)),
    pendientes: media(tiradas.map((t) => t.pendientes)),
    practicaSabida: media(tiradas.map((t) => t.practicaSabida)),
    datosInsuficientes: media(tiradas.map((t) => t.datosInsuficientes)),
    sinEmpezar: media(tiradas.map((t) => t.sinEmpezar)),
    falsosAlGanarlo: media(tiradas.map((t) => t.falsosAlGanarlo)),
    falsosAlFinal: media(tiradas.map((t) => t.falsosAlFinal)),
    proporcionDeFalsos: totalDeOros ? tiradas.reduce((a, t) => a + t.falsosAlGanarlo, 0) / totalDeOros : 0,
    maximoDeRepasosEnUnaJornada: Math.max(...tiradas.map((t) => t.maximoDeRepasosEnUnaJornada)),
    maximoEnAprendizaje: Math.max(...tiradas.map((t) => t.maximoEnAprendizaje)),
    jornadasCortas: media(tiradas.map((t) => t.jornadasCortas / t.jornadas)),
    jornadasCortasMin: Math.min(...tiradas.map((t) => t.jornadasCortas / t.jornadas)),
    pedidosPorTamano: Object.fromEntries([1, 2, 3].map((k) => [k, media(tiradas.map((t) => {
      const total = t.pedidosPorTamano[1] + t.pedidosPorTamano[2] + t.pedidosPorTamano[3];
      return total ? t.pedidosPorTamano[k] / total : 0;
    }))])),
    atascadas: media(tiradas.map((t) => t.atascadas)),
    lagunas: media(tiradas.map((t) => t.lagunas)),
  };
}

// ---------------------------------------------------------------------------
// 4. Impresión
// ---------------------------------------------------------------------------

const pc = (x) => `${Math.round(x * 100)} %`;
const n1 = (x) => (x === null || x === undefined ? '—' : (Math.round(x * 10) / 10).toFixed(1).replace('.', ','));
const pad = (texto, ancho) => String(texto).padEnd(ancho);
const padI = (texto, ancho) => String(texto).padStart(ancho);

function imprimirTabla(titulo, filas) {
  console.log(`\n${titulo}`);
  const cab = [
    pad('Robot', 13), padI('J/sem', 5), padI('Resp/J', 6), padI('Resp.', 6), padI('R/dz·sem', 8),
    padI('1.er oro', 9), padI('con oro', 8), padI('Oros', 5), padI('(10–90)', 8), padI('nuevos', 6), padI('Diam.', 5), padI('Platas', 6),
    padI('Práct.', 6), padI('Aprend.', 8), padI('Repaso', 7), padI('Cómodo', 7), padI('Situar', 7),
    padI('Acierto', 8), padI('Ac.apr.', 8), padI('Falsos', 7), padI('%falsos', 8), padI('Insuf.', 6),
  ].join(' ');
  console.log(cab);
  console.log('-'.repeat(cab.length));
  for (const f of filas) {
    console.log([
      pad(ROBOTS[f.opciones.robot].nombre.slice(0, 13), 13),
      padI(f.opciones.jornadasPorSemana, 5),
      padI(f.opciones.respuestasPorJornada, 6),
      padI(Math.round(f.respuestas), 6),
      padI(n1(f.respuestasPorDestrezaYSemana), 8),
      padI(f.primerOroJornada === null ? '—' : `J${f.primerOroJornada}`, 9),
      padI(pc(f.conAlgunOro), 8),
      padI(n1(f.oros), 5),
      padI(`${f.orosMin}–${f.orosMax}`, 8),
      padI(n1(f.orosDeLoNuevo), 6),
      padI(n1(f.diamantes), 5),
      padI(n1(f.platas), 6),
      padI(n1(f.practicaSabida), 6),
      padI(pc(f.proporcion.aprendizaje), 8),
      padI(pc(f.proporcion.repaso), 7),
      padI(pc(f.proporcion.comodo), 7),
      padI(pc(f.proporcion.situar), 7),
      padI(pc(f.aciertoReal), 8),
      padI(pc(f.aciertoEnAprendizaje), 8),
      padI(n1(f.falsosAlGanarlo), 7),
      padI(pc(f.proporcionDeFalsos), 8),
      padI(n1(f.datosInsuficientes), 6),
    ].join(' '));
  }
}

function imprimirLeyenda() {
  console.log(`
Cómo leer las tablas (medias de varias repeticiones de un trimestre de ${SEMANAS} semanas):
  J/sem     jornadas por semana            Resp/J   respuestas por jornada
  Resp.     respuestas válidas del trimestre en el perfil de clase
  R/dz·sem  respuestas por destreza en aprendizaje y semana
  1.er oro  jornada en la que llega la primera medalla de oro (mediana de quienes lo logran)
  con oro   repeticiones en las que hay al menos un oro
  Oros      medallas de oro (y diamante) al final; (10–90): entre qué valores cae el 80 % de las repeticiones
  nuevos    de esos oros, cuántos son de destrezas que se explican en clase ese trimestre
  Diam.     de esos oros, cuántos han subido ya a diamante       Platas  destrezas que se quedan en plata
  Práct.    destrezas de práctica (sin medalla) que ya le salen en su escalón alto
  Aprend. / Repaso / Cómodo / Situar   reparto de las respuestas: las tres destrezas en aprendizaje;
            repasos vencidos y confirmaciones de oro; destrezas ya sabidas a nivel cómodo; cuentas
            del curso anterior para situar al niño
  Acierto   aciertos a la primera y sin ayuda sobre las respuestas válidas (el motor busca unas 85 de 100)
  Ac.apr.   lo mismo, pero solo en las cuentas de las destrezas en aprendizaje
  Falsos    oros ganados cuando, según el modelo, acertaba menos de 80 de cada 100 en el escalón alto
  %falsos   esos falsos sobre el total de oros ganados
  Insuf.    destrezas abiertas por el plan con menos de 10 respuestas: «datos insuficientes»`);
}

function imprimirDetalle(opciones) {
  const t = simular({ ...opciones, semilla: 3 });
  const r = ROBOTS[opciones.robot];
  console.log(`\nDETALLE DE UN TRIMESTRE · robot ${r.nombre}, ${opciones.jornadasPorSemana} jornada(s) por semana, ${opciones.respuestasPorJornada} respuestas por jornada, casa: ${opciones.casa ?? 'no'} (una sola repetición, semilla 3)`);
  console.log('Respuestas por destreza y semana (· = ninguna):');
  console.log(`${pad('Destreza', 40)} ${Array.from({ length: SEMANAS }, (_, i) => padI(`S${i + 1}`, 3)).join(' ')}  ${padI('Total', 5)}  ${pad('Estado al final', 26)} Saber real`);
  for (const e of t.estados) {
    const fila = t.porDestrezaYSemana[e.id];
    const total = fila.reduce((a, b) => a + b, 0);
    const medalla = e.medalla && e.medalla !== 'ninguna' ? ` (${e.medalla})` : '';
    console.log(`${pad(e.nombre.slice(0, 39), 40)} ${fila.map((x) => padI(x || '·', 3)).join(' ')}  ${padI(total, 5)}  ${pad((e.estado + medalla).slice(0, 26), 26)} ${pc(t.saberFinal[e.id])}`);
  }
  console.log(`Primer oro: ${t.primerOroJornada === null ? 'ninguno' : `jornada ${t.primerOroJornada}`}. Oros al final: ${t.oros}. Acierto real: ${pc(t.aciertoReal)}. Reparto: aprendizaje ${pc(t.proporcion.aprendizaje)}, repaso ${pc(t.proporcion.repaso)}, cómodo ${pc(t.proporcion.comodo)}, situar ${pc(t.proporcion.situar)}.`);
  if (t.detalleDeOros.length) {
    console.log(`Oros, por orden: ${t.detalleDeOros.map((o) => `${o.id} (J${o.jornada}, saber real ${pc(o.saberAlGanarlo)})`).join('; ')}.`);
  }
}

/**
 * Traza de una niña concreta (Vera, la del concepto) con respuestas elegidas a mano: una
 * jornada por semana con un turno en la Panadería, una ronda de obra y un turno en la
 * Papelería. Se sigue una destreza; lo demás lo responde siempre bien. Todo lo que no son sus
 * respuestas lo decide el motor. Sirve para el ejemplo del documento 04.
 */
export function trazar({ destreza = 'tablas-del-3-4-y-6', guion = {}, jornadas = 10, destrezas = DESTREZAS_DE_EJEMPLO } = {}) {
  const mapa = prepararMapa(destrezas);
  const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
  const filas = [];
  for (let k = 0; k < jornadas; k++) {
    const hoy = 20000 + k * 7;
    const j = abrirJornada(perfil, mapa, { hoy });
    const fila = { jornada: k + 1, dia: hoy, enAprendizaje: [...j.enAprendizaje], cuentas: [], eventos: [], respuestas: 0 };
    const respuestasDeHoy = guion[k + 1] ?? [];
    let i = 0;
    const actividades = [
      () => componerTurno(perfil, mapa, { lugar: 'panaderia', hoy }),
      () => componerRonda(perfil, mapa, { hoy }),
      () => componerTurno(perfil, mapa, { lugar: 'papeleria', hoy }),
    ];
    for (const crear of actividades) {
      const actividad = crear();
      for (const c of actividad.cuentas) {
        const esLaSeguida = c.destreza === destreza;
        const resultado = esLaSeguida ? (respuestasDeHoy[i++] ?? 'primera') : 'primera';
        const ms = mapa.porId[c.destreza].fluidez ? 4000 : 20000;
        const salida = registrarRespuesta(perfil, mapa, { ...c, resultado, conAyuda: false, ms, hoy });
        fila.respuestas += 1;
        if (esLaSeguida) {
          fila.cuentas.push({ escalon: c.escalon, apoyo: c.conApoyo, papel: c.papel, lugar: actividad.lugar, resultado });
        }
        for (const e of salida.eventos) if (e.destreza === destreza) fila.eventos.push(e);
      }
    }
    const p = perfil.destrezas[destreza];
    fila.despues = p ? { escalon: p.esc, medalla: MEDALLAS_TEXTO[p.medalla], fase: p.fase, n: p.n, prox: p.prox ? p.prox - 20000 : null } : null;
    fila.resumen = cerrarJornada(perfil, mapa, { hoy });
    filas.push(fila);
  }
  return filas;
}

const MEDALLAS_TEXTO = ['ninguna', 'bronce', 'plata', 'oro', 'diamante'];

function imprimirTraza() {
  // Las respuestas de Vera en «las tablas del 3, del 4 y del 6», por jornada y en el orden en
  // que le salen. Lo que no está en el guion lo acierta a la primera.
  const guion = { 1: ['primera', 'primera', 'primera', 'corregida'], 3: ['primera', 'primera', 'primera', 'primera', 'corregida'], 4: ['primera', 'primera', 'corregida'] };
  const filas = trazar({ guion });
  console.log('\nTRAZA DE VERA · «Las tablas del 3, del 4 y del 6», 1 jornada por semana (Panadería, ronda de obra, Papelería). Respuestas elegidas a mano;');
  console.log('lo demás lo decide el motor. Cuentas: E = escalón; + = con apoyos (dibujo que deja contar); ✓ = a la primera; c = corregida.');
  for (const f of filas) {
    const cuentas = f.cuentas.map((c) => `E${c.escalon}${c.apoyo ? '+' : ''}${c.papel === 'aprendizaje' ? '' : ` (${c.papel})`} ${c.resultado === 'primera' ? '✓' : 'c'}`).join(', ') || '—';
    const eventos = f.eventos.map((e) => (e.tipo === 'medalla' ? `medalla de ${e.medalla}` : e.tipo === 'criterios-cumplidos' ? `criterios del oro cumplidos (confirmar desde el día ${e.confirmarDesde - 20000})` : e.tipo)).join('; ') || '—';
    const d = f.despues;
    console.log(`J${f.jornada} (día ${f.dia - 20000}) · tres: ${f.enAprendizaje.join(', ')}`);
    console.log(`     cuentas: ${cuentas}`);
    console.log(`     el motor: ${eventos}. Queda en el escalón ${d?.escalon ?? '—'}, medalla ${d?.medalla ?? '—'}, ${d?.n ?? 0} respuestas válidas${d?.prox !== null && d?.prox !== undefined ? `, repaso vencido desde el día ${d.prox}` : ''}. Hueso del día: ${f.resumen.hueso ?? '—'}${f.resumen.huesoSuperado ? ' (y superó el de la jornada anterior)' : ''}.`);
  }
  return filas;
}

/**
 * ¿Basta la estimación sola para subir de escalón? Un niño que acierta 95 de cada 100 en todos
 * los escalones: cuántas respuestas tarda en pasar del 1 al 2 y del 2 al 3, con la racha de
 * subida y sin ella.
 */
function imprimirSoloEstimacion(repeticiones) {
  console.log(`\n¿BASTA LA ESTIMACIÓN PARA SUBIR DE ESCALÓN? · un niño que acierta 95 de cada 100 en cualquier escalón · ${repeticiones} repeticiones`);
  const filas = [];
  for (const [nombre, parametros] of [['Con la racha de 4 (como está)', {}], ['Solo con la estimación (sin racha)', { rachaParaSubir: 1e9 }]]) {
    const mapa = prepararMapa(DESTREZAS_DE_EJEMPLO, parametros);
    const id = 'repartir-en-cajas-con-resto';
    const de1a2 = [];
    const de2a3 = [];
    for (let s = 1; s <= repeticiones; s++) {
      const azar = crearAzar(s * 101 + 7);
      const perfil = crearPerfil({ plan: { curso: 3, trimestre: 2 } });
      let n = 0;
      let subio2 = null;
      while (n < 400) {
        const p = perfil.destrezas[id];
        const esc = p?.esc ?? 1;
        if (esc === 3) break;
        registrarRespuesta(perfil, mapa, { destreza: id, escalon: esc, papel: 'aprendizaje', modo: 'turno', resultado: azar() < 0.95 ? 'primera' : 'corregida', ms: 20000, hoy: 20000 + Math.floor(n / 5) * 7 });
        n += 1;
        if (subio2 === null && perfil.destrezas[id].esc >= 2) subio2 = n;
      }
      de1a2.push(subio2 ?? n);
      de2a3.push(n - (subio2 ?? n));
    }
    const fila = { nombre, de1a2: media(de1a2), de2a3: media(de2a3) };
    filas.push(fila);
    console.log(`  ${pad(nombre, 40)} del 1 al 2: ${n1(fila.de1a2)} respuestas; del 2 al 3: ${n1(fila.de2a3)} más.`);
  }
  return filas;
}

/** Cuántos oros hay a mitad de trimestre (la primera evaluación), con una jornada semanal. */
function imprimirMitadDeTrimestre(semillas, comun) {
  console.log(`\nA MITAD DE TRIMESTRE · oros al acabar la semana 6, una jornada semanal · ${semillas} repeticiones`);
  const filas = [];
  for (const [robot, respuestasPorJornada] of [['medio', 15], ['medio', 20], ['medio', 30], ['lento', 20]]) {
    const cuantos = [];
    for (let s = 1; s <= semillas; s++) {
      const t = simular({ robot, jornadasPorSemana: 1, respuestasPorJornada, semilla: s, ...comun });
      cuantos.push(t.detalleDeOros.filter((o) => o.semana <= 6).length);
    }
    const fila = { robot, respuestasPorJornada, media: media(cuantos), ninguno: cuantos.filter((x) => x === 0).length / semillas, uno: cuantos.filter((x) => x === 1).length / semillas };
    filas.push(fila);
    console.log(`  ${pad(ROBOTS[robot].nombre, 7)} con ${respuestasPorJornada} respuestas: ${n1(fila.media)} oros de media; sin ninguno, el ${pc(fila.ninguno)}; con uno solo, el ${pc(fila.uno)}.`);
  }
  return filas;
}

/** Cuántas jornadas tiene cada robot con turnos cortos (tres clientes). */
function imprimirTurnosCortos(semillas, comun) {
  console.log('\nTURNOS CORTOS · proporción de jornadas con turnos de tres clientes (1 jornada por semana de 20 respuestas; 2 jornadas para comparar)');
  console.log(`  Umbrales de datos/economia.json: turno corto desde ${DE_LA_ECONOMIA.segundosParaTurnoCorto} s por cliente; pedido de dos desde ${DE_LA_ECONOMIA.segundosParaPedidoDeDos} s y de uno desde ${DE_LA_ECONOMIA.segundosParaPedidoDeUno} s`);
  const filas = [];
  for (const robot of Object.keys(ROBOTS)) {
    const una = repetir({ robot, jornadasPorSemana: 1, respuestasPorJornada: 20, ...comun }, semillas);
    const dos = repetir({ robot, jornadasPorSemana: 2, respuestasPorJornada: 20, ...comun }, semillas);
    filas.push({ robot, una: una.jornadasCortas, dos: dos.jornadasCortas, minUna: una.jornadasCortasMin, minDos: dos.jornadasCortasMin, pedidos: una.pedidosPorTamano });
    const ped = una.pedidosPorTamano;
    console.log(`  ${pad(ROBOTS[robot].nombre, 26)} ${padI(ROBOTS[robot].segundos, 3)} s por cliente   1 × 20: ${padI(pc(una.jornadasCortas), 5)} (la repetición más baja: ${pc(una.jornadasCortasMin)})   2 × 20: ${padI(pc(dos.jornadasCortas), 5)} (la más baja: ${pc(dos.jornadasCortasMin)})   pedidos de 3/2/1 (1 × 20): ${pc(ped[3])} / ${pc(ped[2])} / ${pc(ped[1])}`);
  }
  return filas;
}

/** La vuelta de septiembre: un trimestre, 80 días de verano y cuatro jornadas. */
function imprimirVerano(semillas) {
  const filas = [];
  for (const tipo of ['rapido', 'medio', 'lento']) {
    const datos = { oros: [], sinBrilloAlVolver: [], recuperadasEnDos: [], recuperadasEnCuatro: [], repasoJ1: [], repasoJ3: [] };
    for (let s = 1; s <= semillas; s++) {
      const t = simular({ robot: tipo, jornadasPorSemana: 2, respuestasPorJornada: 20, semilla: s });
      const { perfil, mapa, robot } = t;
      const azar = crearAzar(s * 31 + 5);
      const fin = 20000 + SEMANAS * 7;
      for (let dia = fin; dia < fin + 80; dia++) olvidar(robot, mapa, dia);
      const conOro = Object.values(perfil.destrezas).filter((p) => p.medalla >= 3).length;
      let sinBrillo = 0;
      const proporciones = [];
      const recuperadas = [];
      for (let k = 0; k < 4; k++) {
        const hoy = fin + 80 + k * 3;
        const j = abrirJornada(perfil, mapa, { hoy });
        if (k === 0) sinBrillo = j.paron?.porSacarBrillo.length ?? 0;
        let hechas = 0;
        for (let vuelta = 0; hechas < 20 && vuelta < 30; vuelta++) {
          const paso = vuelta % 4;
          const lugar = TIENDAS[vuelta % TIENDAS.length];
          const actividad = paso === 1 ? componerPedido(perfil, mapa, { hoy })
            : paso === 3 ? componerRonda(perfil, mapa, { hoy }) : componerTurno(perfil, mapa, { lugar, hoy });
          for (const c of actividad.cuentas) {
            if (hechas >= 20) break;
            contestar(robot, mapa, perfil, c, hoy, azar);
            hechas += 1;
          }
        }
        proporciones.push(perfil.jornada.respuestas ? perfil.jornada.repasos / perfil.jornada.respuestas : 0);
        cerrarJornada(perfil, mapa, { hoy });
        recuperadas.push(Object.values(perfil.destrezas).filter((p) => p.medalla >= 3 && p.brillo).length);
      }
      datos.oros.push(conOro);
      datos.sinBrilloAlVolver.push(sinBrillo);
      datos.recuperadasEnDos.push(recuperadas[1]);
      datos.recuperadasEnCuatro.push(recuperadas[3]);
      datos.repasoJ1.push(proporciones[0]);
      datos.repasoJ3.push(proporciones[2]);
    }
    filas.push({ tipo, ...Object.fromEntries(Object.entries(datos).map(([k, v]) => [k, media(v)])) });
  }
  console.log('\nLA VUELTA DE SEPTIEMBRE · un trimestre con 2 jornadas de 20 respuestas, 80 días sin jugar y cuatro jornadas');
  console.log(`${pad('Robot', 10)} ${padI('Oros en junio', 14)} ${padI('Sin brillo al volver', 21)} ${padI('Con brillo tras 2 J', 20)} ${padI('tras 4 J', 9)} ${padI('Repasos J1', 11)} ${padI('Repasos J3', 11)}`);
  for (const f of filas) {
    console.log(`${pad(ROBOTS[f.tipo].nombre, 10)} ${padI(n1(f.oros), 14)} ${padI(n1(f.sinBrilloAlVolver), 21)} ${padI(n1(f.recuperadasEnDos), 20)} ${padI(n1(f.recuperadasEnCuatro), 9)} ${padI(pc(f.repasoJ1), 11)} ${padI(pc(f.repasoJ3), 11)}`);
  }
  return filas;
}

/**
 * La nota que propondría el juego a cada robot al acabar el trimestre, con una jornada semanal
 * (decisión 3 de Pablo: es el caso de diseño), sin día de revisión y con uno en la última
 * semana. Al lado, lo que el robot sabe de verdad en la misma escala, que solo se conoce en la
 * simulación: sirve para ver si la nota ordena bien a los alumnos, no para predecir notas.
 */
const CRITERIOS_CON_JUEGO = ['1.1', '1.2', '2.2', '4.2', '5.1', '5.2', '6.1'];

export function resumirNotas(tiradas, criterios = CRITERIOS_CON_JUEGO) {
  const salida = {};
  for (const cual of ['sinRevision', 'conRevision', 'sinRevision06', 'conRevision06']) {
    salida[cual] = {};
    for (const c of criterios) {
      const filas = tiradas.map((t) => t.notas[cual].criterios.find((x) => x.criterio === c));
      const conNota = filas.filter((f) => f && f.estado === 'con-nota');
      const reparto = { IN: 0, SU: 0, BI: 0, NT: 0, SB: 0 };
      for (const f of conNota) reparto[f.termino] += 1;
      salida[cual][c] = {
        conNota: conNota.length / tiradas.length,
        media: conNota.length ? media(conNota.map((f) => f.nota)) : null,
        min: conNota.length ? Math.min(...conNota.map((f) => f.nota)) : null,
        max: conNota.length ? Math.max(...conNota.map((f) => f.nota)) : null,
        reparto,
        // Cuánto se aparta la nota de lo que el robot sabe de verdad (misma escala), repetición a repetición.
        sesgo: media(tiradas.filter((t, i) => filas[i]?.estado === 'con-nota' && t.notas.saberPorCriterio[c] !== undefined)
          .map((t) => t.notas[cual].criterios.find((x) => x.criterio === c).nota - t.notas.saberPorCriterio[c])),
        distancia: media(tiradas.filter((t, i) => filas[i]?.estado === 'con-nota' && t.notas.saberPorCriterio[c] !== undefined)
          .map((t) => Math.abs(t.notas[cual].criterios.find((x) => x.criterio === c).nota - t.notas.saberPorCriterio[c]))),
      };
    }
  }
  salida.saber = Object.fromEntries(criterios.map((c) => [c, media(tiradas.map((t) => t.notas.saberPorCriterio[c]).filter((x) => x !== undefined))]));
  return salida;
}

function imprimirNotas(semillas, comun) {
  const filas = [];
  const celda = (x) => (x.media === null ? `—  (${pc(0)})` : `${n1(x.media)} (${pc(x.conNota)})`);
  const casos = [];
  for (const robot of Object.keys(ROBOTS)) for (const r of [15, 20, 30]) casos.push({ robot, respuestasPorJornada: r, partida: 'segundo-trimestre' });
  for (const robot of ['rapido', 'medio', 'lento']) casos.push({ robot, respuestasPorJornada: 20, partida: 'todo-nuevo' });
  for (const caso of casos) {
    const tiradas = [];
    for (let s = 1; s <= semillas; s++) tiradas.push(simular({ ...caso, jornadasPorSemana: 1, semilla: s, ...comun }));
    filas.push({ ...caso, ...resumirNotas(tiradas) });
  }
  const cabecera = `${pad('Robot', 14)} ${padI('Resp/J', 6)} ${padI('Trim.', 5)} ${CRITERIOS_CON_JUEGO.map((c) => padI(c, 12)).join(' ')}`;
  const trim = (f) => (f.partida === 'todo-nuevo' ? '1.º' : '2.º');
  const revisionTexto = `con un día de revisión en la última semana (12 ejercicios: ${DESTREZAS_DE_LA_REVISION.join(', ')}; tres de cada una)`;
  for (const [cual, titulo] of [
    ['sinRevision', 'REGLA DEL CONCEPTO · sin día de revisión'],
    ['conRevision', `REGLA DEL CONCEPTO · ${revisionTexto}`],
    ['sinRevision06', 'REGLA DEL DOCUMENTO 06 · sin día de revisión'],
    ['conRevision06', `REGLA DEL DOCUMENTO 06 · ${revisionTexto}`],
  ]) {
    console.log(`\nNOTA AL FINAL DEL TRIMESTRE · 1 jornada semanal · ${titulo} · ${semillas} repeticiones`);
    console.log('Cada casilla: nota media de quienes tienen nota en ese criterio y, entre paréntesis, cuántos la tienen (el resto, «datos insuficientes»).');
    console.log(cabecera);
    console.log('-'.repeat(cabecera.length));
    for (const f of filas) {
      console.log(`${pad(ROBOTS[f.robot].nombre.slice(0, 14), 14)} ${padI(f.respuestasPorJornada, 6)} ${padI(trim(f), 5)} ${CRITERIOS_CON_JUEGO.map((c) => padI(celda(f[cual][c]), 12)).join(' ')}`);
    }
  }
  console.log(`\nLO QUE SABE DE VERDAD EL ROBOT, EN LA MISMA ESCALA · acierto real en el escalón alto de las principales de cada criterio, por 10, con los mismos pesos (solo existe en la simulación)`);
  console.log(cabecera);
  for (const f of filas) {
    console.log(`${pad(ROBOTS[f.robot].nombre.slice(0, 14), 14)} ${padI(f.respuestasPorJornada, 6)} ${padI(trim(f), 5)} ${CRITERIOS_CON_JUEGO.map((c) => padI(f.saber[c] ? n1(f.saber[c]) : '—', 12)).join(' ')}`);
  }
  const signo = (x) => `${x >= 0 ? '+' : ''}${n1(x)}`;
  console.log('\nCUÁNTO SE APARTA LA NOTA DE LO QUE SABE DE VERDAD · 1.2 y 5.2, con día de revisión · nota menos saber real (media) y, entre paréntesis, distancia media, en puntos');
  console.log(`${pad('', 46)} ${pad('Regla del concepto', 36)} Regla del documento 06`);
  for (const f of filas) {
    const texto = (cual) => ['1.2', '5.2'].map((c) => `${c}: ${f[cual][c].media === null ? '—' : `${signo(f[cual][c].sesgo)} (${n1(f[cual][c].distancia)})`}`).join('  ');
    console.log(`  ${pad(ROBOTS[f.robot].nombre, 26)} ${padI(f.respuestasPorJornada, 2)} resp. ${trim(f)} trim.   ${pad(texto('conRevision'), 36)} ${texto('conRevision06')}`);
  }
  for (const [cual, nombre] of [['conRevision', 'REGLA DEL CONCEPTO'], ['conRevision06', 'REGLA DEL DOCUMENTO 06']]) {
    console.log(`\nREPARTO DE TÉRMINOS EN 1.2 Y 5.2 · ${nombre} · 1 jornada semanal de 20 respuestas, 2.º trimestre, con día de revisión (sobre quienes tienen nota)`);
    for (const f of filas.filter((x) => x.respuestasPorJornada === 20 && x.partida === 'segundo-trimestre')) {
      const texto = ['1.2', '5.2'].map((c) => {
        const r = f[cual][c].reparto;
        const total = Object.values(r).reduce((a, b) => a + b, 0) || 1;
        return `${c}: ${['IN', 'SU', 'BI', 'NT', 'SB'].map((k) => `${k} ${pc(r[k] / total)}`).join(' · ')}`;
      }).join('    ');
      console.log(`  ${pad(ROBOTS[f.robot].nombre, 26)} ${texto}`);
    }
  }
  return filas;
}

function principal(argumentos) {
  const valor = (nombre, porDefecto) => {
    const i = argumentos.indexOf(nombre);
    return i >= 0 ? argumentos[i + 1] : porDefecto;
  };
  const semillas = Number(valor('--semillas', 40));
  const rutaJson = valor('--json', null);
  const comun = {};
  if (argumentos.includes('--mapa-del-juego')) {
    const ruta = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'datos', 'mapa-destrezas.json');
    comun.destrezas = adaptarMapaDelJuego(JSON.parse(readFileSync(ruta, 'utf8')), { soloPrimeraCalle: true });
    console.log(`Se usa el mapa del juego (${comun.destrezas.length} destrezas de la primera calle) en vez del mapa de ejemplo.`);
  }

  if (argumentos.includes('--traza')) { imprimirTraza(); return; }
  if (argumentos.includes('--notas')) {
    const filas = imprimirNotas(semillas, comun);
    if (rutaJson) writeFileSync(rutaJson, JSON.stringify(filas, null, 1));
    return;
  }
  console.log('MATEMÓPOLIS · SIMULACIÓN DEL APRENDIZAJE');
  console.log(`El motor es el de verdad (dominio/motor.js). Los alumnos son robots con un modelo inventado. ${semillas} repeticiones por fila.`);
  console.log('\nModelo de alumno (escala interna: escalón 1 = −1,5; escalón 2 = 0; escalón 3 = 1,5):');
  console.log(`${pad('Robot', 26)} ${padI('aprende', 8)} ${padI('olvida/día', 11)} ${padI('lo ya dado', 11)} ${padI('lo nuevo', 9)} ${padI('1.er ciclo', 11)} ${padI('clase', 6)} ${padI('s/cuenta', 9)} ${padI('adivina', 8)}`);
  for (const r of Object.values(ROBOTS)) {
    console.log(`${pad(r.nombre, 26)} ${padI(n1(r.aprende * 10) + '/10', 8)} ${padI(n1(r.olvida * 100) + ' %', 11)} ${padI(pc(sigmoide(r.sabeLoDado - 1.5)), 11)} ${padI(pc(sigmoide(r.sabeLoNuevo - 1.5)), 9)} ${padI(pc(sigmoide(r.sabePrimerCiclo - 1.5)), 11)} ${padI(n1(r.clase), 6)} ${padI(r.segundos, 9)} ${padI(pc(r.adivina), 8)}`);
  }
  console.log('(«lo ya dado», «lo nuevo» y «1.er ciclo»: acierto de partida en el escalón alto. Punto de partida por defecto: un 3.º en el');
  console.log(' segundo trimestre, con lo del primer trimestre ya dado en clase y seis destrezas nuevas que se explican una cada dos semanas.)');

  const resultados = { semillas, tablas: {} };
  const robots = Object.keys(ROBOTS);
  for (const casa of ['no', 'otra-partida']) {
    const filas = [];
    for (const robot of robots) {
      for (const jornadasPorSemana of [1, 2, 3]) {
        for (const respuestasPorJornada of [15, 20, 30]) {
          filas.push(repetir({ robot, jornadasPorSemana, respuestasPorJornada, casa, ...comun }, semillas));
        }
      }
    }
    resultados.tablas[casa] = filas;
    imprimirTabla(casa === 'no'
      ? 'TABLA 1 · SIN ENTRENAMIENTO EN CASA'
      : 'TABLA 2 · CON ENTRENAMIENTO EN CASA (dos tandas de taller cada sábado, en otra partida: el niño aprende, pero no escribe en el perfil de clase)', filas);
  }
  {
    const filas = [];
    for (const robot of ['rapido', 'medio', 'lento']) {
      for (const jornadasPorSemana of [1, 2, 3]) {
        for (const respuestasPorJornada of [15, 20, 30]) {
          filas.push(repetir({ robot, jornadasPorSemana, respuestasPorJornada, partida: 'todo-nuevo', ...comun }, semillas));
        }
      }
    }
    resultados.tablas['todo-nuevo'] = filas;
    imprimirTabla('TABLA 3 · OTRO PUNTO DE PARTIDA: TODO NUEVO (un primer trimestre: nada dado antes, el maestro explica dos destrezas por semana), sin casa', filas);
  }
  imprimirLeyenda();

  // Comprobaciones de las reglas a lo largo de todas las repeticiones.
  const todas = [...resultados.tablas.no, ...resultados.tablas['otra-partida']];
  const maxAprendizaje = Math.max(...todas.map((f) => f.maximoEnAprendizaje));
  const maxRepasos = Math.max(...todas.map((f) => f.maximoDeRepasosEnUnaJornada));
  console.log(`\nREGLAS · en ${todas.length * semillas} trimestres simulados: máximo de destrezas en aprendizaje en una jornada = ${maxAprendizaje}; máxima proporción de repasos en una jornada = ${pc(maxRepasos)}.`);
  resultados.reglas = { maxAprendizaje, maxRepasos };

  resultados.traza = imprimirTraza();
  imprimirDetalle({ robot: 'medio', jornadasPorSemana: 1, respuestasPorJornada: 20, ...comun });
  imprimirDetalle({ robot: 'lento', jornadasPorSemana: 1, respuestasPorJornada: 15, ...comun });

  // Dónde se falla: acierto por tipo de cuenta y por escalón.
  console.log('\nACIERTO A LA PRIMERA POR TIPO DE CUENTA Y POR ESCALÓN · 1 jornada por semana, 20 respuestas, sin casa');
  console.log(`${pad('Robot', 14)} ${padI('Aprendizaje', 12)} ${padI('Repaso', 8)} ${padI('Cómodo', 8)} ${padI('Situar', 8)}   ${padI('Escalón 1', 10)} ${padI('Escalón 2', 10)} ${padI('Escalón 3', 10)}   (los escalones, solo en cuentas de aprendizaje)`);
  resultados.aciertoPorTipo = [];
  for (const robot of robots) {
    const grupos = { aprendizaje: [0, 0], repaso: [0, 0], comodo: [0, 0], situar: [0, 0] };
    const escalones = { 1: [0, 0], 2: [0, 0], 3: [0, 0] };
    for (let semilla = 1; semilla <= semillas; semilla++) {
      const t = simular({ robot, jornadasPorSemana: 1, respuestasPorJornada: 20, semilla, ...comun });
      for (const k of Object.keys(grupos)) {
        const n = t.proporcion[k] * t.respuestas;
        grupos[k][0] += n;
        grupos[k][1] += (t.aciertoPorGrupo[k] ?? 0) * n;
      }
      for (const [e, v] of Object.entries(t.porEscalon)) {
        escalones[e] ??= [0, 0];
        escalones[e][0] += v.n;
        escalones[e][1] += v.limpias;
      }
    }
    const tasa = ([n, l]) => (n ? pc(l / n) : '—');
    console.log(`${pad(ROBOTS[robot].nombre.slice(0, 14), 14)} ${padI(tasa(grupos.aprendizaje), 12)} ${padI(tasa(grupos.repaso), 8)} ${padI(tasa(grupos.comodo), 8)} ${padI(tasa(grupos.situar), 8)}   ${padI(tasa(escalones[1]), 10)} ${padI(tasa(escalones[2]), 10)} ${padI(tasa(escalones[3]), 10)}`);
    resultados.aciertoPorTipo.push({ robot, grupos, escalones });
  }

  // Falsos dominios, con más repeticiones: con una y con dos cuentas de confirmación.
  const muchas = Math.max(semillas, Math.min(300, semillas * 8));
  console.log(`\nFALSOS DOMINIOS · ${muchas} repeticiones por fila · «falso»: oro ganado acertando de verdad menos de 80 de cada 100 en el escalón alto`);
  console.log(`${pad('Robot', 14)} ${padI('J/sem', 5)} ${padI('Resp/J', 6)} ${padI('Confirm.', 9)} ${padI('Oros', 6)} ${padI('Falsos', 7)} ${padI('%falsos', 8)} ${padI('% < 70', 7)} ${padI('Saber real al ganar el oro: mediana', 36)} ${padI('el 10 % más flojo', 18)}`);
  resultados.falsos = [];
  for (const [robot, jornadasPorSemana] of [['medio', 1], ['lento', 1], ['lento', 2], ['lagunas', 2], ['adivina', 3]]) {
    for (const cuentasDeConfirmacion of [1, 2]) {
      let oros = 0;
      let falsos = 0;
      let muyFalsos = 0;
      let alFinal = 0;
      const saberes = [];
      for (let semilla = 1; semilla <= muchas; semilla++) {
        const t = simular({ robot, jornadasPorSemana, respuestasPorJornada: 20, semilla, parametros: { cuentasDeConfirmacion }, ...comun });
        alFinal += t.oros;
        for (const o of t.detalleDeOros) {
          oros += 1;
          saberes.push(o.saberAlGanarlo);
          if (o.saberAlGanarlo < MODELO.umbralDeFalsoDominio) falsos += 1;
          if (o.saberAlGanarlo < 0.7) muyFalsos += 1;
        }
      }
      const fila = {
        robot, jornadasPorSemana, cuentasDeConfirmacion, oros: alFinal / muchas, falsos: falsos / muchas,
        proporcion: oros ? falsos / oros : 0, proporcionMuyFalsos: oros ? muyFalsos / oros : 0,
        mediana: cuantil(saberes, 0.5), p10: cuantil(saberes, 0.1),
      };
      resultados.falsos.push(fila);
      console.log(`${pad(ROBOTS[robot].nombre.slice(0, 14), 14)} ${padI(jornadasPorSemana, 5)} ${padI(20, 6)} ${padI(cuentasDeConfirmacion, 9)} ${padI(n1(fila.oros), 6)} ${padI((Math.round(fila.falsos * 100) / 100).toFixed(2).replace('.', ','), 7)} ${padI(n1(fila.proporcion * 100) + ' %', 8)} ${padI(n1(fila.proporcionMuyFalsos * 100) + ' %', 7)} ${padI(fila.mediana === null ? '—' : pc(fila.mediana), 36)} ${padI(fila.p10 === null ? '—' : pc(fila.p10), 18)}`);
    }
  }

  // Lo que dice el apartado 8 del concepto, al lado de lo que sale.
  console.log('\nCOMPARACIÓN CON EL APARTADO 8 DEL CONCEPTO (una jornada por semana, sin casa)');
  console.log('El concepto dice: entre cinco y diez oros por trimestre; primer oro hacia la 4.ª jornada con 30 respuestas y hacia la 7.ª con 15.');
  for (const robot of ['rapido', 'medio', 'lento']) {
    for (const respuestasPorJornada of [30, 15]) {
      const f = resultados.tablas.no.find((x) => x.opciones.robot === robot && x.opciones.jornadasPorSemana === 1 && x.opciones.respuestasPorJornada === respuestasPorJornada);
      console.log(`  ${pad(ROBOTS[robot].nombre, 7)} con ${respuestasPorJornada} respuestas: primer oro en la jornada ${f.primerOroJornada ?? '—'} (lo logra el ${pc(f.conAlgunOro)}); oros al final ${n1(f.oros)} (entre ${f.orosMin} y ${f.orosMax}), de ellos ${n1(f.orosDeLoNuevo)} de lo que se explica ese trimestre.`);
    }
  }

  // Sensibilidad: qué cambia si se cambian las reglas o el modelo.
  console.log('\nSENSIBILIDAD · robot Medio, 1 jornada por semana, 20 respuestas, sin casa (salvo donde se dice)');
  const base = { robot: 'medio', jornadasPorSemana: 1, respuestasPorJornada: 20, ...comun };
  const m = ROBOTS.medio;
  const variantes = [
    ['Como está (referencia)', {}],
    ['— Reglas del oro —', null],
    ['Confirmación del oro con dos cuentas en vez de una', { parametros: { cuentasDeConfirmacion: 2 } }],
    ['Sin exigir dos días distintos', { parametros: { oroDias: 1 } }],
    ['Oro con 8 de las últimas 10', { parametros: { oroAciertos: 8 } }],
    ['Modo tranquilo (más días en vez de respuesta ágil)', { ajustes: { modoTranquilo: true } }],
    ['Plata también en el escalón más bajo', { parametros: { escalonMinimoDePlata: 1 } }],
    ['— Dificultad —', null],
    ['Racha de 3 para subir de escalón', { parametros: { rachaParaSubir: 3 } }],
    ['Racha de 6 para subir de escalón', { parametros: { rachaParaSubir: 6 } }],
    ['Bajar de escalón más tarde (margen 0,2)', { parametros: { margenParaBajar: 0.2 } }],
    ['Acierto buscado del 90 % (ficha marcada)', { ajustes: { aciertoAlto: true } }],
    ['— Qué se elige —', null],
    ['Cuatro destrezas en aprendizaje', { parametros: { maximoEnAprendizaje: 4 } }],
    ['Dos destrezas en aprendizaje', { parametros: { maximoEnAprendizaje: 2 } }],
    ['Sin guardar un hueco para lo del trimestre', { parametros: { huecosDelTrimestre: 0 } }],
    ['Sin tope de «certificar» (pueden ser las tres ya sabidas)', { parametros: { maximoDeCertificacion: 3 } }],
    ['El niño nunca sigue «Lo siguiente» (entra donde le apetece)', { sigueLoSiguiente: 0 }],
    ['El niño siempre sigue «Lo siguiente»', { sigueLoSiguiente: 1 }],
    ['— Taller —', null],
    ['El taller de casa escribe en el mismo perfil (mismo ordenador)', { casa: 'mismo-perfil' }],
    ['— El modelo de alumno (inventado) —', null],
    ['Aprende la mitad de deprisa', { cambiosDelRobot: { aprende: m.aprende / 2 } }],
    ['Aprende el doble de deprisa', { cambiosDelRobot: { aprende: m.aprende * 2 } }],
    ['Olvida el triple', { cambiosDelRobot: { olvida: m.olvida * 3 } }],
    ['Traía peor lo ya dado (58 % en vez de 73 %)', { cambiosDelRobot: { sabeLoDado: 1.8 } }],
    ['Todo nuevo: nada dado antes, dos destrezas por semana en clase', { partida: 'todo-nuevo' }],
    ['Sin clase: el juego es lo único que enseña', { conClase: false }],
    ['— El alumno lento, con 2 jornadas de 20 respuestas —', null],
    ['Lento, como está', { robot: 'lento', jornadasPorSemana: 2 }],
    ['Lento, confirmación del oro con dos cuentas', { robot: 'lento', jornadasPorSemana: 2, parametros: { cuentasDeConfirmacion: 2 } }],
    ['Lento, plata también en el escalón más bajo', { robot: 'lento', jornadasPorSemana: 2, parametros: { escalonMinimoDePlata: 1 } }],
    ['Lento, con acierto buscado del 90 %', { robot: 'lento', jornadasPorSemana: 2, ajustes: { aciertoAlto: true } }],
    ['Lento, en modo tranquilo', { robot: 'lento', jornadasPorSemana: 2, ajustes: { modoTranquilo: true } }],
    ['Lento, racha de 3 para subir de escalón', { robot: 'lento', jornadasPorSemana: 2, parametros: { rachaParaSubir: 3 } }],
    ['Lento, bajar de escalón más tarde (margen 0,2)', { robot: 'lento', jornadasPorSemana: 2, parametros: { margenParaBajar: 0.2 } }],
    ['— Escalones que equivalen a una destreza anterior (con lagunas de 1.er ciclo) —', null],
    ['Con lagunas, 1 × 20, como está (con equivalencia)', { robot: 'lagunas' }],
    ['Con lagunas, 1 × 20, sin equivalencia', { robot: 'lagunas', destrezas: DESTREZAS_SIN_EQUIVALENCIA }],
    ['Con lagunas, 2 × 20, como está (con equivalencia)', { robot: 'lagunas', jornadasPorSemana: 2 }],
    ['Con lagunas, 2 × 20, sin equivalencia', { robot: 'lagunas', jornadasPorSemana: 2, destrezas: DESTREZAS_SIN_EQUIVALENCIA }],
  ];
  const sensibilidad = [];
  console.log(`${pad('Variante', 64)} ${padI('1.er oro', 9)} ${padI('con oro', 8)} ${padI('Oros', 5)} ${padI('nuevos', 6)} ${padI('Platas', 6)} ${padI('Aprend.', 8)} ${padI('Acierto', 8)} ${padI('Ac.apr.', 8)} ${padI('Falsos', 7)} ${padI('%falsos', 8)} ${padI('Insuf.', 6)}`);
  for (const [nombre, cambio] of variantes) {
    if (cambio === null) { console.log(nombre); continue; }
    const f = repetir({ ...base, ...cambio }, semillas);
    sensibilidad.push({ nombre, ...f });
    console.log(`${pad('  ' + nombre, 64)} ${padI(f.primerOroJornada === null ? '—' : `J${f.primerOroJornada}`, 9)} ${padI(pc(f.conAlgunOro), 8)} ${padI(n1(f.oros), 5)} ${padI(n1(f.orosDeLoNuevo), 6)} ${padI(n1(f.platas), 6)} ${padI(pc(f.proporcion.aprendizaje), 8)} ${padI(pc(f.aciertoReal), 8)} ${padI(pc(f.aciertoEnAprendizaje), 8)} ${padI(n1(f.falsosAlGanarlo), 7)} ${padI(pc(f.proporcionDeFalsos), 8)} ${padI(n1(f.datosInsuficientes), 6)}`);
  }
  resultados.sensibilidad = sensibilidad;

  resultados.soloEstimacion = imprimirSoloEstimacion(Math.max(semillas, Math.min(300, semillas * 8)));
  resultados.turnosCortos = imprimirTurnosCortos(semillas, comun);
  resultados.mitadDeTrimestre = imprimirMitadDeTrimestre(Math.max(semillas, 100), comun);
  resultados.verano = imprimirVerano(Math.min(semillas, 30));
  resultados.notas = imprimirNotas(semillas, comun);

  if (rutaJson) {
    const limpio = JSON.parse(JSON.stringify(resultados, (clave, v) => (['perfil', 'mapa', 'destrezas'].includes(clave) ? undefined : v)));
    writeFileSync(rutaJson, JSON.stringify(limpio, null, 1));
    console.log(`\nNúmeros guardados en ${rutaJson}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  principal(process.argv.slice(2));
}
