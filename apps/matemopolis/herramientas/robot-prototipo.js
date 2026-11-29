#!/usr/bin/env node
// Matemópolis · el alumno robot del prototipo (tarea 10 de diseno/09-entrega-0-prototipo.md).
//
// Juega la hora del piloto igual que un niño: por el hilo de la jornada (sim/jornada.js), con
// cuentas fabricadas por los generadores de verdad y respondidas con los gestos de las formas
// de responder. Usa el reloj de prueba, así que una sesión entera le dura milésimas.
//
// Uso (desde cualquier carpeta):
//   node apps/matemopolis/herramientas/robot-prototipo.js                 las cotas (a) a (f), 200 partidas por robot
//   node apps/matemopolis/herramientas/robot-prototipo.js --partidas=50   con menos partidas
//   node apps/matemopolis/herramientas/robot-prototipo.js --diario=medio  una sesión, suceso a suceso
//   node apps/matemopolis/herramientas/robot-prototipo.js --archivos=/ruta/fuera/del/repo
//        escribe diez archivos de piloto jugados por robots (para probar herramientas/analizar-piloto.js)
//   opciones: --semilla=1  --puesto=1
//
// Qué es un robot: los de la sección 01 (herramientas/simular-economia.js), con sus segundos
// por cuenta, su probabilidad de acertar a la primera y su plan. No aprende ni se cansa: sirve
// para saber si la sesión puede medir algo, no para predecir a una clase.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { crearHilo } from '../sim/jornada.js';
import { crearReglaFija } from '../prototipo/escalones.js';
import { crearAzar, semillaDe } from '../nucleo/azar.js';
import { relojDePrueba } from '../nucleo/reloj.js';
import * as reg from '../nucleo/registro.js';
import { ROBOTS, RITMO_DE_MAPA } from './simular-economia.js';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const leer = (nombre) => JSON.parse(fs.readFileSync(path.join(AQUI, '..', 'datos', nombre), 'utf8'));

/** Los tres archivos de datos que pide el hilo. */
export function leerDatos() {
  return { economia: leer('economia.json'), prototipo: leer('prototipo.json'), textos: leer('textos-calle-1.json') };
}

/** El hilo de la jornada con la regla fija de los escalones, como lo monta el prototipo. */
export function montarHilo(datos = leerDatos(), opciones = {}) {
  return crearHilo({ ...datos, regla: crearReglaFija(datos.prototipo.escalones), ...opciones });
}

// ---------------------------------------------------------------------------------------------
// Los robots
// ---------------------------------------------------------------------------------------------

/**
 * Los robots del prototipo. Rápido, medio y lento son los de la sección 01, tal cual. Los
 * demás salen del medio:
 *   miron        juega la parte A y, en la parte B, compra el Huerto y solo mira
 *   falla_todo   responde mal siempre que puede (también las revanchas y los gemelos)
 *   lento_que_empieza_rapido   el lento, con la parte A jugada a los tiempos fijos de la sección 01
 */
export const ROBOTS_DEL_PROTOTIPO = Object.freeze({
  rapido: { ...ROBOTS.rapido, id: 'rapido' },
  medio: { ...ROBOTS.medio, id: 'medio' },
  lento: { ...ROBOTS.lento, id: 'lento' },
  miron: { ...ROBOTS.medio, id: 'miron', nombre: 'Mirando, sin echar una mano', plan: 'mirar', pulsa_gestion: 0 },
  falla_todo: { ...ROBOTS.medio, id: 'falla_todo', nombre: 'Lo falla todo', acierto: 0, falla_siempre: true },
  // El lento que el primer día fue deprisa: juega la parte A con los tiempos fijos de la sección 01.
  // Sirve para ver qué pasa si el juego aún no sabe que va despacio al empezar la parte B.
  lento_que_empieza_rapido: { ...ROBOTS.lento, id: 'lento_que_empieza_rapido', nombre: 'Lento, con el primer día rápido', guiado: 'fijo' },
});

// Lo que tarda cada cosa que no es una tarea (segundos). Lo del mapa es de la sección 01.
// «guiado» son los tiempos fijos con que la simulación de la sección 01 juega la parte A
// (10 segundos la primera cuenta, 60 los tres clientes y 60 la ronda de cinco). Aquí valen
// para las cuentas ESCRITAS del guion («2 bandejas de 5», «5 + 5»), que son más fáciles que
// las demás: son los segundos del robot medio, y los otros tardan en proporción a su ritmo.
// Las cuentas que salen de un generador (los tres clientes de la misión) le cuestan a cada
// robot lo mismo que cualquier otro cliente: son las mismas cuentas que hará en la parte B.
// Un robot con «guiado: 'fijo'» juega toda la parte A con los tiempos fijos, sin proporción,
// como la simulación de la sección 01.
export const RITMO = Object.freeze({
  ...RITMO_DE_MAPA,
  pulsar: 10,
  elegir: 10,
  llegar_a_la_tarea: 15,
  clic: 3, // recoger una caja o gastar el farol: un clic
  guiado: Object.freeze({ 'primera-cuenta': 10, 'tres-clientes': 20, 'primera-ronda': 12 }),
  paso_mirando: 5, // cada cuántos segundos mira el mapa quien espera
  paso_pensando: 30,
});

// El plan de tareas de una jornada libre, en orden: el de la sección 01 sin lo que el prototipo
// no tiene (pedidos del tablón y papeles de Tachón). Lo que no se puede hacer se salta.
const PLAN = ['turno', 'turno', 'recreo', 'ronda', 'turno', 'turno', 'ronda', 'turno', 'turno', 'ronda', 'turno', 'turno', 'ronda', 'turno', 'turno', 'turno', 'turno'];

const PRIORIDAD = { lugar: 1, arreglo: 3 };

// ---------------------------------------------------------------------------------------------
// Responder una cuenta con los gestos de su forma
// ---------------------------------------------------------------------------------------------

/** Da una respuesta con los gestos de la forma de responder y devuelve lo que la forma lee. */
export function responderConGestos(formas, cuenta, respuesta) {
  const forma = formas[cuenta.responder.forma];
  if (!forma) throw new Error(`El robot no conoce la forma de responder «${cuenta.responder.forma}»`);
  let estado = forma.nueva(cuenta);
  for (const gesto of forma.gestosPara(cuenta, respuesta)) estado = forma.aplicar(estado, gesto);
  if (!forma.lista(estado)) return null; // con esos gestos no queda una respuesta que se pueda confirmar
  return forma.leer(estado);
}

const iguales = (a, b) => Object.keys(b).every((id) => a[id] === b[id]);

/**
 * Una respuesta equivocada que se pueda dar: uno de los errores típicos de la cuenta o, si no
 * tiene o no se puede dar tal cual en el dibujo, la solución con una casilla cambiada.
 */
export function respuestaEquivocada(formas, cuenta, azar) {
  const forma = formas[cuenta.responder.forma];
  const sirve = (respuesta) => {
    let dicho = null;
    try { dicho = responderConGestos(formas, cuenta, respuesta); } catch { return null; }
    return dicho && !forma.corregir(cuenta, dicho).bien ? dicho : null;
  };
  const tipicos = (cuenta.errores ?? []).map((e) => e.respuesta).filter(Boolean).map(sirve).filter(Boolean);
  if (tipicos.length && azar.siguiente() < 0.7) return azar.elegir(tipicos);
  const casillas = Object.keys(cuenta.solucion);
  for (const cambio of [1, -1, 2, 10]) {
    for (const id of [...casillas].reverse()) {
      const valor = cuenta.solucion[id] + cambio;
      if (valor < 0) continue;
      const dicho = sirve({ ...cuenta.solucion, [id]: valor });
      if (dicho && !iguales(dicho, cuenta.solucion)) return dicho;
    }
  }
  throw new Error(`El robot no sabe equivocarse en la cuenta ${cuenta.id}`);
}

// ---------------------------------------------------------------------------------------------
// Una sesión entera de un robot
// ---------------------------------------------------------------------------------------------

/**
 * Juega la hora del piloto por el hilo de la jornada.
 *   robot      uno de ROBOTS_DEL_PROTOTIPO
 *   semilla    de ella salen las cuentas de la sesión y los sorteos del robot
 *   puesto     del 1 al 10: los pares juegan el rato final sin cuentas
 *   hasta      la fase en la que se para: 'parte-b' (antes de empezarla), 'puertas',
 *              'rato-final' o 'terminar' (la sesión entera)
 *   alHacer    función a la que se llama tras cada acción, con ({ antes, accion, resultado })
 *   trasCadaAccion   función que recibe la sesión tras cada acción y puede devolver otra con la
 *              que seguir (las pruebas la guardan como texto y la vuelven a leer, o la congelan)
 *   diario     true para guardar los avisos con su segundo
 * Devuelve { sesion, medidas, resumen, archivo, diario }.
 */
export function jugarSesion(hilo, { robot, semilla = 1, puesto = 1, hasta = 'terminar', alHacer = null, trasCadaAccion = null, diario = false } = {}) {
  const azar = crearAzar(semillaDe(semilla, 'robot', robot.id));
  const reloj = relojDePrueba(0, '2027-01-28');
  const proporcion = robot.seg_cliente / ROBOTS.medio.seg_cliente; // su ritmo, comparado con el del medio
  const lineas = [];
  const medidas = {
    robot: robot.id, puesto, acciones: 0, rechazadas: [],
    momentos: 0, momentos_con_dos: 0, sin_nada_que_comprar: false, turnos: 0, rondas: 0, gestiones: 0,
  };
  let sesion = hilo.nueva({ puesto, semilla, fecha: reloj.hoy(), ahoraMs: reloj.ahoraMs() });
  let turnoEn = 0;

  const ver = () => hilo.vista(sesion);
  const hacer = (accion) => {
    const antes = sesion;
    const r = hilo.aplicar(sesion, accion, reloj.ahoraMs());
    sesion = (trasCadaAccion && trasCadaAccion(r.sesion)) || r.sesion;
    medidas.acciones += 1;
    if (diario) for (const aviso of r.avisos) lineas.push({ ms: reloj.ahoraMs(), fase: sesion.fase, ...aviso });
    if (alHacer) alHacer({ antes, accion, resultado: r });
    return r;
  };
  // Una acción que el robot da por posible: si el hilo la rechaza, es un fallo del hilo o del robot.
  const debe = (accion) => {
    const r = hacer(accion);
    if (!r.ok) {
      medidas.rechazadas.push({ accion, motivo: r.motivo, fase: sesion.fase });
      throw new Error(`El hilo ha rechazado «${accion.tipo}» (${r.motivo}) en la fase ${sesion.fase}: ${JSON.stringify(accion)}`);
    }
    return r;
  };
  const tarda = (base) => base * (0.8 + 0.4 * azar.siguiente());
  const acierta = () => azar.siguiente() < robot.acierto;
  const quedan = () => ver().barra.campana?.quedan_seg ?? 0;

  // Deja pasar segundos de reloj, a pasos cortos y sin pasarse del timbre. Se para si cambia
  // la fase. Con «atento», se para también en cuanto hay una cinta que cortar.
  const pasar = (segundos, { paso = RITMO.paso_mirando, atento = false } = {}) => {
    const fase = sesion.fase;
    let falta = segundos;
    while (falta > 1e-9 && sesion.fase === fase) {
      const j = sesion.partida.jornada;
      const hastaElTimbre = j && j.abierta && !j.timbre ? j.duracion_seg - j.segundos : Infinity;
      const dt = Math.min(falta, paso, hastaElTimbre > 1e-9 ? hastaElTimbre : paso);
      reloj.avanzar(dt * 1000);
      hacer({ tipo: 'tic' });
      falta -= dt;
      if (atento && sesion.partida.por_inaugurar.length > 0) break;
    }
  };

  // Responde lo que haya delante hasta que la tarea termine. «segundos» es lo que tarda por
  // cuenta; «segundosDeLasFijas», lo que tarda en las cuentas escritas del guion, que son más fáciles.
  const atenderTarea = (segundosDeLasDemas, segundosDeLasFijas = segundosDeLasDemas) => {
    for (let vueltas = 0; vueltas < 200 && sesion.tarea; vueltas += 1) {
      const t = ver().tarea;
      const cuenta = t.cuenta;
      const principal = t.etapa === 'cuenta' || t.etapa === 'revancha';
      const segundos = t.base.fija ? segundosDeLasFijas : segundosDeLasDemas;
      // Lo que tarda es «todo incluido». Tras un fallo, la mitad más: el problema pequeño y la cuenta otra vez.
      const seg = principal || t.etapa === 'gemelo' ? tarda(segundos) : (tarda(segundos) * RITMO.parte_extra_del_corregido) / 2;
      let bien = principal ? (cuenta.fija ? true : acierta()) : true;
      if (robot.falla_siempre) bien = false;
      pasar(seg * 0.6, { paso: RITMO.paso_pensando });
      debe({ tipo: 'gesto' });
      pasar(seg * 0.4, { paso: RITMO.paso_pensando });
      const respuesta = bien ? responderConGestos(hilo.formas, cuenta, cuenta.solucion) : respuestaEquivocada(hilo.formas, cuenta, azar);
      if (!respuesta) throw new Error(`El robot no ha podido dar la respuesta buena de ${cuenta.id} con los gestos de «${cuenta.responder.forma}»`);
      debe({ tipo: 'responder', respuesta });
    }
    if (sesion.tarea) throw new Error('La tarea no termina nunca');
  };

  // --- La parte A: sigue el guion al pie de la letra -------------------------------------------
  const jugarLaParteA = () => {
    for (let vueltas = 0; vueltas < 400 && (sesion.fase === 'entrada' || sesion.fase === 'parte-a'); vueltas += 1) {
      const v = ver();
      const p = v.paso;
      if (!p) throw new Error('La parte A se ha quedado sin guion');
      const e = p.espera;
      if (e.accion === 'pulsar') {
        if (e.boton === 'seguir' && hasta === 'parte-b') return;
        pasar(RITMO.pulsar);
        if (ver().paso?.id === p.id) debe({ tipo: 'pulsar', boton: e.boton });
      } else if (e.accion === 'comprar') {
        pasar(RITMO.comprar);
        if (ver().paso?.id !== p.id) continue;
        const posibles = ver().puede.comprar.map((o) => o.id);
        const obra = azar.elegir(posibles);
        debe({ tipo: 'abrir-panel', obra });
        debe({ tipo: 'comprar', obra });
      } else if (e.accion === 'tarea') {
        pasar(RITMO.llegar_a_la_tarea);
        if (ver().paso?.id !== p.id) continue;
        debe({ tipo: 'empezar-tarea' });
        const clase = ver().tarea.clase;
        if (robot.guiado === 'fijo') atenderTarea(RITMO.guiado[e.tarea]);
        else atenderTarea(clase === 'ronda' ? robot.seg_ronda : robot.seg_cliente, RITMO.guiado[e.tarea] * proporcion);
      } else if (e.accion === 'inaugurar') {
        if (v.puede.inaugurar.length === 0) { pasar(RITMO.paso_mirando); continue; } // quien no acertó espera mirando
        debe({ tipo: 'inaugurar', obra: v.puede.inaugurar[0] });
        pasar(RITMO.inaugurar);
      } else if (e.accion === 'elegir') {
        pasar(RITMO.elegir);
        if (ver().paso?.id !== p.id) continue;
        debe({ tipo: 'elegir', lista: e.lista, valor: e.lista === 'figuritas' ? azar.entero(1, 6) : azar.entero(0, 5) });
      } else if (e.accion === 'obra-terminada') {
        pasar(RITMO.paso_mirando); // el rato libre: este robot mira cómo termina la cancela
      } else {
        throw new Error(`El robot no sabe jugar el paso «${p.id}» (${e.accion})`);
      }
    }
  };

  // --- Una jornada libre: la parte B y el rato final -------------------------------------------
  const cajasDelMapa = () => ver().cajas.flatMap((c) => (c.clase === 'cole' ? c.arreglos : c.clase === 'lugar' ? [c] : []));

  const momentoDeCompra = (fase) => {
    const sigue = () => sesion.fase === fase && sesion.partida.jornada.abierta && !sesion.tarea;
    for (const id of [...ver().puede.inaugurar]) {
      // La cinta va por delante del timbre: si ya ha sonado y queda una cinta por cortar (la
      // obra terminó con la última tarea), se corta, y es entonces cuando la jornada se cierra.
      if (!sigue()) return;
      debe({ tipo: 'inaugurar', obra: id });
      pasar(RITMO.inaugurar);
    }
    if (sigue() && quedan() <= 0) return;
    if (sigue() && ver().puede.recoger_caja > 0) {
      debe({ tipo: 'recoger-caja' });
      pasar(RITMO.recoger_caja);
    }
    for (const caja of sigue() ? ver().puede.cajas_de_tienda : []) {
      if (!sigue()) break; // el timbre ha sonado mientras recogía la caja de antes
      debe({ tipo: 'recoger-caja-de-tienda', lugar: caja.lugar });
      pasar(RITMO.clic);
    }
    let primeraVez = true;
    while (sigue() && quedan() > 0 && sesion.partida.obras.length === 0) {
      const v = ver();
      const conLlave = cajasDelMapa().filter((c) => c.estado === 'con-llave');
      const asequibles = v.puede.comprar;
      if (primeraVez) {
        // Un «momento de compra»: está en el mapa con la cuadrilla libre.
        medidas.momentos += 1;
        if (asequibles.length >= 2) medidas.momentos_con_dos += 1;
        if (conLlave.length === 0) medidas.sin_nada_que_comprar = true;
        primeraVez = false;
      }
      if (!asequibles.length) break;
      const mejor = Math.min(...asequibles.map((o) => PRIORIDAD[o.tipo] ?? 9));
      const obra = azar.elegir(asequibles.filter((o) => (PRIORIDAD[o.tipo] ?? 9) === mejor)).id;
      debe({ tipo: 'abrir-panel', obra });
      debe({ tipo: 'comprar', obra });
      pasar(RITMO.comprar);
      if (sigue() && ver().puede.farol.some((f) => f.obra === obra)) debe({ tipo: 'usar-farol', obra });
      const boton = sigue() && ver().puede.gestion.some((g) => g.obra === obra);
      if (boton && robot.plan === 'todo' && azar.siguiente() < robot.pulsa_gestion) {
        debe({ tipo: 'empezar-tarea', clase: 'gestion', obra });
        medidas.gestiones += 1;
        atenderTarea(robot.seg_gestion);
      }
    }
    // Sin cuentas, las luces del farol se gastan en la obra en marcha en cuanto hay alguna.
    if (sigue() && ver().puede.farol.length > 0) {
      debe({ tipo: 'usar-farol', obra: ver().puede.farol[0].obra });
      pasar(RITMO.clic);
    }
  };

  const jugarJornadaLibre = (fase) => {
    const enCurso = () => sesion.fase === fase && sesion.partida.jornada.abierta;
    const conCuentas = robot.plan === 'todo' && !(fase === 'rato-final' && sesion.variante === 'sin-cuentas');
    // Quien juega sin cuentas no tiene tareas que dejar a medias: recoger una caja o gastar una
    // luz es un clic, así que sigue haciéndolo hasta el timbre (tarea 15). Los demás no empiezan
    // nada en los tres últimos minutos, como en la sección 01.
    const hastaElTimbre = robot.plan === 'todo' && !conCuentas;
    pasar(RITMO.entrar);
    pasar(RITMO.novedad);
    let paso = 0;
    while (enCurso()) {
      momentoDeCompra(fase);
      if (!enCurso() || quedan() <= (hastaElTimbre ? 0 : RITMO.margen_final)) break;
      let tarea = null;
      if (conCuentas) {
        while (paso < PLAN.length && tarea === null) {
          const candidata = PLAN[paso];
          paso += 1;
          if (candidata === 'ronda' && !(ver().puede.ronda && sesion.partida.obras.some((o) => o.restante_seg >= 180))) continue;
          tarea = candidata;
        }
      }
      if (tarea === 'turno') {
        const lugares = [...ver().puede.turnos].sort((a, b) => Number(b.abierto) - Number(a.abierto));
        const lugar = lugares[turnoEn % lugares.length].lugar;
        turnoEn += 1;
        debe({ tipo: 'empezar-tarea', clase: 'turno', lugar, llego_por: 'bocadillo' });
        medidas.turnos += 1;
        atenderTarea(robot.seg_cliente);
      } else if (tarea === 'ronda') {
        debe({ tipo: 'empezar-tarea', clase: 'ronda', llego_por: 'lo-siguiente' });
        medidas.rondas += 1;
        atenderTarea(robot.seg_ronda);
      } else if (tarea === 'recreo') {
        pasar(RITMO.rato_suyo);
        continue;
      } else {
        // Quien solo mira (o juega sin cuentas) vuelve al mapa cada poco, por si hay algo que hacer.
        pasar(conCuentas ? RITMO.mirar : RITMO.paso_mirando * 2, { atento: !conCuentas });
        continue;
      }
      // Vuelve al mapa y elige lo siguiente. Si hay una cinta que cortar, eso va antes que nada:
      // el robot de la sección 01 se quedaba 40 segundos parado con la cinta delante.
      if (enCurso() && sesion.partida.por_inaugurar.length > 0) momentoDeCompra(fase);
      if (enCurso()) pasar(RITMO.entre_tareas);
    }
    // Los últimos minutos no empieza tareas: mira el mapa y, si algo termina, corta la cinta.
    for (let vueltas = 0; vueltas < 500 && enCurso(); vueltas += 1) {
      pasar(quedan(), { atento: true });
      if (enCurso() && ver().puede.inaugurar.length > 0) momentoDeCompra(fase);
      else if (enCurso() && quedan() <= 0) hacer({ tipo: 'tic' });
    }
    if (enCurso()) throw new Error(`La jornada de la fase ${fase} no se cierra`);
  };

  // --- La sesión -------------------------------------------------------------------------------
  // El «Seguir» de la lámina de entrada de una fase: el robot no lee, así que lo pulsa en el acto
  // (el reloj de la fase arranca ahí).
  const seguirTrasLaLamina = () => { if (ver().puede.empezar_fase) debe({ tipo: 'empezar-fase' }); };
  const jugar = () => {
    jugarLaParteA();
    if (hasta === 'parte-b' || sesion.fase !== 'parte-b') return;
    seguirTrasLaLamina();
    jugarJornadaLibre('parte-b');
    if (hasta === 'puertas' || sesion.fase !== 'puertas') return;
    // Las tres puertas: entra en la primera de su orden y se queda hasta que acaba el rato.
    seguirTrasLaLamina();
    const puertas = ver().puertas;
    debe({ tipo: 'apuntar', suceso: 'puerta', campos: { puerta: puertas.orden[0], momento: 'entra', sitio: 1 } });
    pasar(puertas.quedan_seg + 1, { paso: 20 });
    if (sesion.fase !== 'rato-final') throw new Error(`Tras las puertas el robot esperaba el rato final y está en «${sesion.fase}»`);
    seguirTrasLaLamina();
    jugarJornadaLibre('rato-final');
    if (hasta === 'rato-final') return;
    // Los tres enunciados del final y «Terminar». Los enunciados son de la tarea 16: el robot
    // solo deja apuntado que los ha leído, con las palabras que pide el plan.
    debe({ tipo: 'pasar-de-fase' });
    for (const palabras of [20, 25, 30]) {
      pasar(tarda(palabras * proporcion), { paso: 20 });
      debe({ tipo: 'apuntar', suceso: 'enunciado', campos: { id: `robot-${palabras}`, palabras, ms_primera_pulsacion: Math.round(1000 * palabras * proporcion), acerto: acierta() } });
    }
    debe({ tipo: 'pasar-de-fase' });
  };
  jugar();

  const resumen = reg.resumir(sesion.registro);
  return { sesion, medidas: { ...medidas, ...medidasDelRegistro(sesion.registro, resumen, hilo.datos) }, resumen, archivo: reg.archivo(sesion.registro), diario: lineas };
}

// Lo que sale del registro, que es lo mismo que se medirá con los niños.
function medidasDelRegistro(registro, resumen, datos) {
  const sucesos = registro.sucesos;
  const segPorChispa = datos.chispas.minutos_por_chispa * 60;
  const tareasDe = (fase) => sucesos.filter((s) => s.tipo === 'tarea' && s.momento === 'acaba' && s.fase === fase);
  const huerto = resumen.obras.find((o) => o.id === 'huerto' && o.fase === 'parte-b') ?? null;
  const cancela = resumen.obras.find((o) => o.id === 'cancela' && o.fase === 'parte-a') ?? null;
  const deB = tareasDe('parte-b');
  const conObra = deB.filter((t) => t.adelanto_seg !== null && t.adelanto_seg !== undefined);
  const suma = (lista, campo) => lista.reduce((a, t) => a + t[campo], 0);
  const segDeTarea = suma(deB, 'seg');
  // Cuánto adelanta un minuto de tarea comparado con un minuto mirando (la garantía del
  // apartado 3.1 del concepto): los segundos de la tarea más un minuto por chispa ganada,
  // partido por los segundos de la tarea. Se mide de dos maneras:
  //   por chispas   todas las chispas ganadas, vayan a la obra o al farol (el farol se gasta después)
  //   en la obra    solo lo que la obra en marcha avanzó de verdad mientras duraba la tarea
  const porClase = {};
  for (const clase of ['turno', 'ronda', 'gestion']) {
    const lista = deB.filter((t) => t.clase === clase);
    const seg = suma(lista, 'seg');
    porClase[clase] = seg > 0 ? (seg + suma(lista, 'chispas') * segPorChispa) / seg : null;
  }
  return {
    primer_acierto_seg: resumen.parte_a.primer_acierto_seg,
    primera_inauguracion_seg: resumen.parte_a.primera_inauguracion_seg,
    cancela_min: cancela ? cancela.min_inauguracion : null,
    timbre_de_a: resumen.timbres.find((t) => t.fase === 'parte-a')?.por ?? null,
    seg_de_a: resumen.seg_por_fase['parte-a'] ?? null,
    huerto_min_compra: huerto ? huerto.min_compra : null,
    huerto_min_terminado: huerto ? huerto.min_terminada : null,
    huerto_min_inaugurado: huerto ? huerto.min_inauguracion : null,
    compras_con_dos: resumen.decisiones.con_dos_o_mas,
    compras_en_b: resumen.decisiones.compras,
    parte_con_tarea_en_b: resumen.tiempo_con_tarea.por_fase['parte-b'].parte,
    respuestas: resumen.respuestas.respuestas,
    respuestas_en_b: resumen.respuestas.por_fase['parte-b'].respuestas,
    a_la_primera: resumen.respuestas.a_la_primera,
    tareas_en_b: deB.length,
    veces_por_chispas: segDeTarea > 0 ? (segDeTarea + suma(deB, 'chispas') * segPorChispa) / segDeTarea : null,
    veces_en_la_obra: suma(conObra, 'seg') > 0 ? suma(conObra, 'adelanto_seg') / suma(conObra, 'seg') : null,
    veces_por_clase: porClase,
    inauguraciones: resumen.inauguraciones,
    acciones_del_final_por_min: resumen.rato_final.acciones_por_min,
    variante: resumen.rato_final.variante,
  };
}

// ---------------------------------------------------------------------------------------------
// Las cotas (a) a (f) de la tarea 10
// ---------------------------------------------------------------------------------------------

const mediana = (lista) => {
  const orden = lista.filter((x) => x !== null && x !== undefined).sort((a, b) => a - b);
  if (!orden.length) return null;
  const medio = Math.floor(orden.length / 2);
  return orden.length % 2 ? orden[medio] : (orden[medio - 1] + orden[medio]) / 2;
};
const maximo = (lista) => { const v = lista.filter((x) => x !== null && x !== undefined); return v.length ? Math.max(...v) : null; };
const minimo = (lista) => { const v = lista.filter((x) => x !== null && x !== undefined); return v.length ? Math.min(...v) : null; };

/** Juega «partidas» sesiones de un robot (cada una con su semilla) y devuelve sus medidas. */
export function jugarVarias(hilo, robot, { partidas = 200, semilla = 1, puesto = 1, hasta = 'puertas' } = {}) {
  const lista = [];
  for (let k = 0; k < partidas; k += 1) {
    lista.push(jugarSesion(hilo, { robot, semilla: semillaDe(semilla, 'partida', k), puesto, hasta }).medidas);
  }
  return lista;
}

/**
 * Mide las cotas (a) a (f) del plan con «partidas» sesiones por robot.
 * Devuelve los números; quien decide si pasan es pruebas/prototipo.test.js.
 */
export function medirCotas(hilo, { partidas = 200, semilla = 1 } = {}) {
  const R = ROBOTS_DEL_PROTOTIPO;
  const de = {};
  for (const id of ['rapido', 'medio', 'lento', 'miron']) de[id] = jugarVarias(hilo, R[id], { partidas, semilla });
  const col = (id, campo) => de[id].map((m) => m[campo]);
  const jugadores = ['rapido', 'medio', 'lento'];
  return {
    partidas,
    a: Object.fromEntries(jugadores.map((id) => [id, {
      primer_acierto: { mediana: mediana(col(id, 'primer_acierto_seg')), peor: maximo(col(id, 'primer_acierto_seg')) },
      primera_inauguracion: { mediana: mediana(col(id, 'primera_inauguracion_seg')), peor: maximo(col(id, 'primera_inauguracion_seg')) },
      cancela_abierta: de[id].filter((m) => m.cancela_min !== null).length,
      cancela_min: { mediana: mediana(col(id, 'cancela_min')), peor: maximo(col(id, 'cancela_min')) },
      seg_de_la_parte_a: { mediana: mediana(col(id, 'seg_de_a')), peor: maximo(col(id, 'seg_de_a')) },
    }])),
    b: {
      miron: {
        compra_min: { mediana: mediana(col('miron', 'huerto_min_compra')), peor: maximo(col('miron', 'huerto_min_compra')) },
        compran: de.miron.filter((m) => m.huerto_min_compra !== null).length,
        terminan: de.miron.filter((m) => m.huerto_min_terminado !== null).length,
        inauguran: de.miron.filter((m) => m.huerto_min_inaugurado !== null).length,
      },
      ...Object.fromEntries(jugadores.map((id) => [id, {
        compra_min: { mediana: mediana(col(id, 'huerto_min_compra')), peor: maximo(col(id, 'huerto_min_compra')) },
        terminan: de[id].filter((m) => m.huerto_min_terminado !== null).length,
        inauguran: de[id].filter((m) => m.huerto_min_inaugurado !== null).length,
        inaugura_min: { mediana: mediana(col(id, 'huerto_min_inaugurado')), peor: maximo(col(id, 'huerto_min_inaugurado')) },
        termina_min: { mediana: mediana(col(id, 'huerto_min_terminado')), peor: maximo(col(id, 'huerto_min_terminado')) },
      }])),
    },
    c: Object.fromEntries(jugadores.map((id) => [id, {
      compras_con_dos: {
        mediana: mediana(col(id, 'compras_con_dos')), peor: minimo(col(id, 'compras_con_dos')), media: col(id, 'compras_con_dos').reduce((a, b) => a + b, 0) / partidas,
        con_tres_o_mas: de[id].filter((m) => m.compras_con_dos >= 3).length,
      },
      momentos_con_dos: { mediana: mediana(col(id, 'momentos_con_dos')), peor: minimo(col(id, 'momentos_con_dos')) },
      compras: { mediana: mediana(col(id, 'compras_en_b')) },
    }])),
    d: Object.fromEntries([...jugadores, 'miron'].map((id) => [id, de[id].filter((m) => m.sin_nada_que_comprar).length])),
    e: Object.fromEntries(jugadores.map((id) => [id, {
      parte_con_tarea: { mediana: mediana(col(id, 'parte_con_tarea_en_b')), menor: minimo(col(id, 'parte_con_tarea_en_b')), mayor: maximo(col(id, 'parte_con_tarea_en_b')) },
      respuestas: { mediana: mediana(col(id, 'respuestas')) },
    }])),
    f: Object.fromEntries(jugadores.map((id) => [id, {
      por_chispas: { mediana: mediana(col(id, 'veces_por_chispas')), peor: minimo(col(id, 'veces_por_chispas')) },
      en_la_obra: { mediana: mediana(col(id, 'veces_en_la_obra')), peor: minimo(col(id, 'veces_en_la_obra')) },
      por_clase: Object.fromEntries(['turno', 'ronda', 'gestion'].map((clase) => [clase, mediana(de[id].map((m) => m.veces_por_clase[clase]))])),
    }])),
    inauguraciones_en_b: Object.fromEntries([...jugadores, 'miron'].map((id) => [id, { mediana: mediana(de[id].map((m) => m.inauguraciones['parte-b'])), peor: minimo(de[id].map((m) => m.inauguraciones['parte-b'])) }])),
  };
}

/**
 * La comparación de la tarea 15: el mismo robot medio juega el rato final con cuentas (puesto
 * impar) y sin cuentas (puesto par), con las mismas semillas. Devuelve las inauguraciones del
 * rato final de cada grupo, sus acciones por minuto y los ladrillos con que acaban.
 */
export function compararElRatoFinal(hilo, { partidas = 200, semilla = 1, robot = ROBOTS_DEL_PROTOTIPO.medio } = {}) {
  const grupos = { 'con-cuentas': [], 'sin-cuentas': [] };
  for (let k = 0; k < partidas; k += 1) {
    for (const puesto of [1, 2]) {
      const { medidas, sesion } = jugarSesion(hilo, { robot, semilla: semillaDe(semilla, 'partida', k), puesto, hasta: 'rato-final' });
      grupos[medidas.variante].push({ inauguraciones: medidas.inauguraciones['rato-final'], acciones_por_min: medidas.acciones_del_final_por_min, ladrillos: sesion.partida.ladrillos, hechas: sesion.partida.hechas.length });
    }
  }
  const de = (variante, campo) => grupos[variante].map((g) => g[campo]);
  const media = (lista) => lista.reduce((a, b) => a + b, 0) / lista.length;
  const fila = (variante) => ({
    inauguraciones: { mediana: mediana(de(variante, 'inauguraciones')), media: media(de(variante, 'inauguraciones')), menor: minimo(de(variante, 'inauguraciones')), mayor: maximo(de(variante, 'inauguraciones')) },
    obras_hechas_al_final: { mediana: mediana(de(variante, 'hechas')), media: media(de(variante, 'hechas')) },
    acciones_por_min: { mediana: mediana(de(variante, 'acciones_por_min')) },
    ladrillos_al_final: { mediana: mediana(de(variante, 'ladrillos')) },
  });
  return { partidas, 'con-cuentas': fila('con-cuentas'), 'sin-cuentas': fila('sin-cuentas') };
}

// ---------------------------------------------------------------------------------------------
// Desde la línea de órdenes
// ---------------------------------------------------------------------------------------------

const n1 = (x) => (x === null || x === undefined ? 'nunca' : (Math.round(x * 10) / 10).toString().replace('.', ','));
const n2 = (x) => (x === null || x === undefined ? '—' : (Math.round(x * 100) / 100).toString().replace('.', ','));
const pc = (x) => (x === null || x === undefined ? '—' : `${Math.round(x * 100)} %`);

/** Las cotas, en texto llano. */
export function textoDeLasCotas(C, prototipo) {
  const O = prototipo.parte_a.objetivos;
  const L = [];
  L.push(`Cotas del prototipo, con ${C.partidas} partidas por robot (los minutos son de cada parte)`);
  L.push('');
  L.push(`(a) Parte A. Objetivos: primer acierto antes del segundo ${O.primer_acierto_antes_del_seg} y primera inauguración antes del ${O.primera_inauguracion_antes_del_seg}.`);
  for (const [id, a] of Object.entries(C.a)) {
    L.push(`    ${id}: primer acierto en el segundo ${n1(a.primer_acierto.mediana)} (peor, ${n1(a.primer_acierto.peor)}); primera inauguración en el ${n1(a.primera_inauguracion.mediana)} (peor, ${n1(a.primera_inauguracion.peor)}); abre la cancela en ${a.cancela_abierta} de ${C.partidas}, en el minuto ${n2(a.cancela_min.mediana)} (peor, ${n2(a.cancela_min.peor)})`);
  }
  L.push('(b) Parte B. El Huerto: quien solo mira no lo inaugura; los otros tres, sí.');
  L.push(`    mirando: lo compra en el minuto ${n2(C.b.miron.compra_min.mediana)} (${C.b.miron.compran} de ${C.partidas}) y lo inaugura en ${C.b.miron.inauguran}`);
  for (const id of ['rapido', 'medio', 'lento']) {
    const b = C.b[id];
    L.push(`    ${id}: la obra termina dentro de la parte B en ${b.terminan} de ${C.partidas}, en el minuto ${n1(b.termina_min.mediana)} (peor, ${n1(b.termina_min.peor)}); corta la cinta antes del timbre en ${b.inauguran}, en el minuto ${n1(b.inaugura_min.mediana)} (peor, ${n1(b.inaugura_min.peor)})`);
  }
  L.push('(c) Compras hechas con dos o más obras posibles (línea de base de la fila 6):');
  for (const [id, c] of Object.entries(C.c)) L.push(`    ${id}: mediana ${n1(c.compras_con_dos.mediana)} (media ${n2(c.compras_con_dos.media)}; peor, ${n1(c.compras_con_dos.peor)}); llega a tres en ${c.compras_con_dos.con_tres_o_mas} de ${C.partidas} partidas; hace ${n1(c.compras.mediana)} compras; momentos de compra con dos posibles, ${n1(c.momentos_con_dos.mediana)} (peor, ${n1(c.momentos_con_dos.peor)})`);
  L.push(`(d) Partidas en las que se queda sin nada que comprar antes del timbre: ${Object.entries(C.d).map(([id, n]) => `${id} ${n}`).join(', ')}`);
  L.push('(e) Parte del tiempo de la parte B con una tarea delante (se busca del 55 al 65 %):');
  for (const [id, e] of Object.entries(C.e)) L.push(`    ${id}: ${pc(e.parte_con_tarea.mediana)} (de ${pc(e.parte_con_tarea.menor)} a ${pc(e.parte_con_tarea.mayor)}); ${n1(e.respuestas.mediana)} respuestas entre las partes A y B`);
  L.push('(f) Lo que adelanta un minuto de tarea, comparado con un minuto mirando (tiene que ser el doble o más):');
  for (const [id, f] of Object.entries(C.f)) {
    L.push(`    ${id}: ${n2(f.por_chispas.mediana)} veces (peor partida, ${n2(f.por_chispas.peor)}); contando solo lo que avanzó la obra en marcha, ${n2(f.en_la_obra.mediana)} (peor, ${n2(f.en_la_obra.peor)}); turno ${n2(f.por_clase.turno)}, ronda ${n2(f.por_clase.ronda)}, gestión ${n2(f.por_clase.gestion)}`);
  }
  L.push(`Inauguraciones en la parte B (mediana; peor): ${Object.entries(C.inauguraciones_en_b).map(([id, x]) => `${id} ${n1(x.mediana)}; ${x.peor}`).join(' · ')}`);
  return L.join('\n');
}

function principal() {
  const opciones = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
  const datos = leerDatos();
  const hilo = montarHilo(datos);
  const semilla = Number(opciones.semilla ?? 1);
  if (opciones.diario) {
    const robot = ROBOTS_DEL_PROTOTIPO[opciones.diario === true ? 'medio' : opciones.diario];
    if (!robot) throw new Error(`No hay ningún robot «${opciones.diario}»: ${Object.keys(ROBOTS_DEL_PROTOTIPO).join(', ')}`);
    const { diario, resumen } = jugarSesion(hilo, { robot, semilla, puesto: Number(opciones.puesto ?? 1), diario: true });
    for (const linea of diario) {
      const { ms, fase, tipo, ...resto } = linea;
      const seg = Math.round(ms / 1000);
      console.log(`${String(Math.floor(seg / 60)).padStart(2, ' ')}:${String(seg % 60).padStart(2, '0')}  ${fase.padEnd(11)} ${tipo.padEnd(16)} ${JSON.stringify(resto).slice(0, 150)}`);
    }
    console.log(JSON.stringify(resumen, null, 1));
    return;
  }
  if (opciones.archivos) {
    const carpeta = path.resolve(String(opciones.archivos));
    fs.mkdirSync(carpeta, { recursive: true });
    const reparto = ['medio', 'medio', 'rapido', 'lento', 'medio', 'lento', 'rapido', 'medio', 'miron', 'falla_todo'];
    reparto.forEach((id, i) => {
      const { sesion } = jugarSesion(hilo, { robot: ROBOTS_DEL_PROTOTIPO[id], semilla: semillaDe(semilla, 'archivo', i), puesto: i + 1 });
      const ruta = path.join(carpeta, reg.nombreDelArchivo(sesion.registro));
      fs.writeFileSync(ruta, reg.textoDelArchivo(sesion.registro));
      console.log(`${ruta}  (${id})`);
    });
    return;
  }
  const partidas = Number(opciones.partidas ?? 200);
  console.log(textoDeLasCotas(medirCotas(hilo, { partidas, semilla }), datos.prototipo));
  console.log('');
  const F = compararElRatoFinal(hilo, { partidas, semilla });
  console.log(`Rato final (tarea 15), robot medio, ${partidas} partidas por grupo:`);
  for (const variante of ['con-cuentas', 'sin-cuentas']) {
    const g = F[variante];
    console.log(`    ${variante}: ${n1(g.inauguraciones.mediana)} inauguraciones de mediana (media ${n2(g.inauguraciones.media)}; de ${g.inauguraciones.menor} a ${g.inauguraciones.mayor}); ${n2(g.acciones_por_min.mediana)} acciones por minuto; acaba con ${n1(g.ladrillos_al_final.mediana)} ladrillos`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) principal();
