#!/usr/bin/env node
// Simulación de la economía y del reloj de Matemópolis (capítulo 1) con alumnos robot.
//
// Uso (desde cualquier carpeta):
//   node apps/matemopolis/herramientas/simular-economia.js              las nueve tablas (1, 2 y 3 jornadas por semana × 15, 20 y 30 respuestas)
//   node apps/matemopolis/herramientas/simular-economia.js --cotas      además, el veredicto de las cotas del concepto
//   node apps/matemopolis/herramientas/simular-economia.js --vera       la jornada de Vera y la de Dani, minuto a minuto
//   node apps/matemopolis/herramientas/simular-economia.js --detalle=medio --jornadas=1 --respuestas=30   un robot, jornada a jornada
//   opciones: --semillas=40  --semanas=12  --semilla=5  --datos=/ruta/a/otro/economia.json
//             --variante=tabla-del-concepto | mas-arreglos | una-pequena-por-llave | mejoras-que-rinden | …   compara con otros números sin tocar el archivo de datos
//             --pasos   el calendario de la clase avanza un paso por jornada (para 2 y 3 jornadas por semana)
//             --ahorran los robots ahorran para abrir un lugar que ya tiene la llave antes de comprar arreglos o mejoras
//
// No tiene dependencias. Usa las mismas reglas que el juego (sim/economia.js) y un azar con
// semilla: con los mismos datos y la misma semilla sale siempre lo mismo.
//
// Qué es un robot: un alumno inventado que tarda unos segundos fijos por cuenta (con un poco
// de azar), acierta a la primera con una probabilidad fija y sigue siempre el mismo plan:
// compra lo que puede en cuanto tiene una cuadrilla libre y alterna turnos, pedidos y rondas.
// No aprende ni se cansa. Sirve para ver órdenes de magnitud, no para predecir a una clase.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as eco from '../sim/economia.js';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
export const RUTA_DATOS = path.join(AQUI, '..', 'datos', 'economia.json');

export function leerDatos(ruta = RUTA_DATOS) {
  return JSON.parse(fs.readFileSync(ruta, 'utf8'));
}

// ---------------------------------------------------------------------------------------------
// Azar con semilla
// ---------------------------------------------------------------------------------------------

export function crearAzar(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------------------------------------
// Los robots
// ---------------------------------------------------------------------------------------------
// Los segundos son «todo incluido» (leer, pensar, responder y ver lo que pasa) al ritmo de la
// jornada de Vera del concepto, que da unas 26 respuestas al robot medio. En los escenarios de
// 30, 20 y 15 respuestas por jornada todos los robots tardan 26/30, 26/20 o 26/15 de ese tiempo
// por cuenta: el escenario mide una clase que va más deprisa o más despacio, no una que trabaja
// más o menos rato.

export const RESPUESTAS_DE_REFERENCIA = 26;

export const ROBOTS = {
  rapido: {
    nombre: 'Rápido', seg_cliente: 20, seg_ronda: 12, seg_problema: 50, seg_gestion: 20, acierto: 0.92,
    plan: 'todo', pulsa_gestion: 0.6,
  },
  medio: {
    nombre: 'Medio', seg_cliente: 30, seg_ronda: 18, seg_problema: 75, seg_gestion: 30, acierto: 0.85,
    plan: 'todo', pulsa_gestion: 0.5,
  },
  lento: {
    nombre: 'Lento («Dani»)', seg_cliente: 60, seg_ronda: 36, seg_problema: 150, seg_gestion: 60, acierto: 0.67,
    plan: 'todo', pulsa_gestion: 0.3,
  },
  sin_cuentas: {
    nombre: 'No hace cuentas', seg_cliente: 0, seg_ronda: 0, seg_problema: 0, seg_gestion: 0, acierto: 0,
    plan: 'nada', pulsa_gestion: 0,
  },
  solo_acelera: {
    nombre: 'Solo acelera (rondas)', seg_cliente: 30, seg_ronda: 18, seg_problema: 75, seg_gestion: 30, acierto: 0.85,
    plan: 'rondas', pulsa_gestion: 0,
  },
};

// Tiempos que no son de tarea (segundos). Salen de la jornada de Vera del concepto.
export const RITMO_DE_MAPA = {
  entrar: 20, // abrir, elegir ficha, línea de recordatorio
  inaugurar: 40, // cortar la cinta y ver la ola de color
  recoger_caja: 40, // sumar la caja de la noche
  novedad: 20, // lo que abre el calendario esta semana
  comprar: 20, // clic en el solar, mirar el precio, clic en «Construir»
  entre_tareas: 40, // volver al mapa y elegir lo siguiente
  rato_suyo: 110, // decorar, mirar el antes y después
  mirar: 30, // un rato sin hacer nada
  margen_final: 180, // en los tres últimos minutos no empieza tareas nuevas: mira el mapa y decide qué deja en marcha
  parte_extra_del_corregido: 0.5, // el problema pequeño tras un fallo: la mitad más de tiempo
  parte_extra_del_dibujado: 1.4, // el problema único y dibujado del pedido corto
};

// El plan de tareas de una jornada, en orden; lo que no está disponible se salta.
const PLAN = ['turno', 'pedido', 'turno', 'tachon', 'recreo', 'ronda', 'turno', 'turno', 'pedido', 'ronda',
  'turno', 'pedido', 'turno', 'ronda', 'turno', 'pedido', 'turno', 'ronda', 'turno', 'turno', 'turno', 'turno'];

// ---------------------------------------------------------------------------------------------
// Una jornada de un robot
// ---------------------------------------------------------------------------------------------

const PRIORIDAD = { nivel: 0, lugar: 1, solar: 2, arreglo: 3, mejora: 3 };

/**
 * Juega una jornada entera. Cambia «estado» ({ partida, turno_en, hueso }) y devuelve las
 * medidas de la jornada. «forzar» permite montar las pruebas (por ejemplo, el Huerto en el minuto 2).
 */
export function jugarJornada(datos, robot, escenario, estado, azar, forzar = {}) {
  const factor = RESPUESTAS_DE_REFERENCIA / escenario.respuestas;
  const seg = {
    cliente: robot.seg_cliente * factor,
    ronda: robot.seg_ronda * factor,
    problema: robot.seg_problema * factor,
    gestion: robot.seg_gestion * factor,
  };
  // Semana del calendario de la clase. Con «pasos_por_semana» igual a las jornadas por semana,
  // el calendario avanza un paso por jornada de clase.
  const pasos = datos.calendario.pasos_por_semana ?? 1;
  const semana = forzar.semana ?? Math.ceil(((estado.partida.jornadas_jugadas + 1) * pasos) / escenario.jornadas_por_semana);
  const mapa = RITMO_DE_MAPA;
  const capacidadFarol = datos.farol.capacidad;
  const m = {
    numero: 0, semana, respuestas: 0, a_la_primera: 0, seg_con_tarea: 0, seg_farol_lleno: 0, seg_con_obra: 0,
    ladrillos_ganados: 0, chispas_ganadas: 0, chispas_a_la_hucha: 0,
    compras: [], inauguraciones: 0, terminadas: [], turnos: 0, pedidos: 0, rondas: 0,
    momentos: 0, momentos_con_dos_obras: 0, momentos_para_elegir: 0, momentos_con_algo: 0,
    estrellas_hoy: 0, fiesta: false, diario: [],
  };
  let t = 0;
  const cuentaAntes = { ...estado.partida.cuenta };
  const estrellasAntes = estado.partida.estrellas;

  const apuntar = (texto) => { if (forzar.diario) m.diario.push({ t, texto }); };
  const recibir = (r) => {
    estado.partida = r.partida;
    for (const e of r.eventos ?? []) {
      if (e.tipo === 'obra-terminada') { m.terminadas.push({ id: e.id, t }); apuntar(`Termina: ${e.id}`); }
    }
    return r;
  };
  const pasar = (segundos, conTarea = false) => {
    const lleno = estado.partida.chispas_farol >= capacidadFarol;
    const conObra = estado.partida.obras.length > 0;
    const r = recibir(eco.avanzar(estado.partida, datos, segundos));
    if (lleno) m.seg_farol_lleno += r.segundos_contados;
    if (conObra) m.seg_con_obra += r.segundos_contados;
    if (conTarea) m.seg_con_tarea += segundos;
    t += segundos;
  };
  const tarda = (base) => base * (0.8 + 0.4 * azar());
  const responde = () => azar() < robot.acierto;
  const duracion = () => estado.partida.jornada.duracion_seg;

  // --- Compras ---
  const inaugurarPendientes = () => {
    for (const id of [...estado.partida.por_inaugurar]) {
      if (t >= duracion()) return; // lo que quede se inaugura al empezar la jornada siguiente
      estado.partida = eco.inaugurar(estado.partida, id);
      m.inauguraciones += 1;
      apuntar(`Inaugura: ${id}`);
      pasar(mapa.inaugurar);
    }
  };
  const cuentaDeGestion = (motivo) => {
    pasar(tarda(seg.gestion), true);
    m.respuestas += 1;
    if (responde()) {
      m.a_la_primera += 1;
      recibir(eco.anotarAcierto(estado.partida, datos, 'gestion'));
      apuntar(`Cuenta de gestión (${motivo}): bien, 2 chispas`);
    } else {
      pasar(tarda(seg.gestion) * mapa.parte_extra_del_corregido, true);
      apuntar(`Cuenta de gestión (${motivo}): corregida`);
    }
  };
  const elegirCompra = (asequibles, disponibles) => {
    if (forzar.primera_compra && !m.compras.length) return asequibles.find((o) => o.id === forzar.primera_compra) ?? null;
    // Si se puede subir el cole de nivel y aún no llega, ahorra para eso y no compra otra cosa.
    if (disponibles.some((o) => o.tipo === 'nivel') && !asequibles.some((o) => o.tipo === 'nivel')) return null;
    // Con «ahorra_para_lugares», lo mismo con un lugar que ya tiene la llave y aún no está abierto.
    if (robot.ahorra_para_lugares && disponibles.some((o) => o.tipo === 'lugar') && !asequibles.some((o) => o.tipo === 'lugar')) return null;
    if (!asequibles.length) return null;
    const mejor = Math.min(...asequibles.map((o) => PRIORIDAD[o.tipo]));
    const candidatas = asequibles.filter((o) => PRIORIDAD[o.tipo] === mejor);
    if (forzar.prefiere === 'caro') return candidatas.reduce((a, b) => (b.precio > a.precio ? b : a));
    return candidatas[Math.floor(azar() * candidatas.length)];
  };
  const momentoDeCompra = () => {
    if (t >= duracion()) return; // ha sonado el timbre: lo que quede se inaugura y se compra otro día
    inaugurarPendientes();
    if (estado.partida.jornada.caja_de_la_noche > 0) {
      const r = recibir(eco.recogerCajaDeLaNoche(estado.partida, datos));
      apuntar(`Recoge la caja de la noche: ${r.eventos[0].ladrillos}. Tiene ${estado.partida.ladrillos}`);
      pasar(mapa.recoger_caja);
    }
    if (forzar.sin_compras || t >= duracion()) return;
    if (eco.estadoDeLaFiesta(estado.partida, datos, semana).se_puede_celebrar) {
      recibir(eco.celebrarLaFiesta(estado.partida, datos, semana));
      m.fiesta = true;
      apuntar('Chocolatada');
      pasar(mapa.inaugurar);
    }
    let primeraVez = true;
    while (eco.cuadrillasLibres(estado.partida, datos) > 0 && t < duracion()) {
      const disponibles = eco.obrasDisponibles(estado.partida, datos, semana);
      const asequibles = disponibles.filter((o) => o.precio <= estado.partida.ladrillos);
      if (primeraVez) {
        // Un «momento de compra»: el niño está en el mapa con una cuadrilla libre.
        m.momentos += 1;
        if (asequibles.length >= 2) m.momentos_con_dos_obras += 1;
        if (disponibles.length >= 2 && asequibles.length >= 1) m.momentos_para_elegir += 1;
        const adornoBarato = Math.min(...datos.adornos.lista.map((a) => a.precio));
        if (asequibles.length || estado.partida.ladrillos >= adornoBarato) m.momentos_con_algo += 1;
        primeraVez = false;
      }
      const obra = elegirCompra(asequibles, disponibles);
      if (!obra) break;
      const opciones = obra.tipo === 'solar' ? { pieza: obra.piezas[Math.floor(azar() * obra.piezas.length)] } : {};
      const r = recibir(eco.comprar(estado.partida, datos, obra.id, semana, opciones));
      if (!r.ok) break;
      m.compras.push({ id: obra.id, t, precio: obra.precio });
      apuntar(`Compra: ${obra.id} (${obra.precio} ladrillos, ${r.eventos[0].minutos} min). Le quedan ${estado.partida.ladrillos}`);
      pasar(mapa.comprar);
      if (estado.partida.chispas_farol > 0) recibir(eco.usarFarol(estado.partida, datos, obra.id));
      const pulsa = forzar.gestion_en?.includes(obra.id) || (obra.tipo !== 'arreglo' && robot.plan === 'todo' && azar() < robot.pulsa_gestion);
      if (pulsa && estado.partida.obras.some((o) => o.id === obra.id)) {
        estado.partida = eco.elegirObra(estado.partida, obra.id);
        cuentaDeGestion(obra.id);
      }
    }
    // Con dos obras en marcha, las chispas van a la que antes termina.
    if (estado.partida.obras.length > 1) {
      const antes = estado.partida.obras.reduce((a, b) => (b.restante_seg < a.restante_seg ? b : a));
      estado.partida = eco.elegirObra(estado.partida, antes.id);
    }
  };

  // --- Tareas ---
  const lugaresConLlave = () => eco.catalogo(datos).lista
    .filter((o) => o.tipo === 'lugar' && o.semana <= semana)
    .map((o) => ({ id: o.id, abierto: estado.partida.hechas.includes(o.id) }))
    .sort((a, b) => Number(b.abierto) - Number(a.abierto));
  const elHuesoSiToca = (acierta) => {
    if (estado.hueso && !estado.hueso_probado) {
      estado.hueso_probado = true;
      if (acierta) recibir(eco.ganarEstrella(estado.partida, datos, 'mejora'));
    }
  };
  const turno = () => {
    const lugares = lugaresConLlave();
    const lugar = lugares[estado.turno_en % lugares.length];
    estado.turno_en += 1;
    const clientes = eco.clientesDelTurno(datos, seg.cliente, robot.turnos_cortos === true);
    const resultados = [];
    const t0 = t;
    for (let i = 0; i < clientes; i += 1) {
      pasar(tarda(seg.cliente), true);
      const bien = responde();
      if (i === 0) elHuesoSiToca(bien);
      m.respuestas += 1;
      if (bien) {
        m.a_la_primera += 1;
        resultados.push('primera');
        recibir(eco.anotarAcierto(estado.partida, datos, 'turno', clientes));
      } else {
        resultados.push('corregido');
        pasar(tarda(seg.cliente) * mapa.parte_extra_del_corregido, true);
      }
    }
    let revancha = null;
    if (resultados.includes('corregido')) {
      pasar(tarda(seg.cliente), true);
      m.respuestas += 1;
      revancha = responde() ? 'primera' : 'fallo';
      if (revancha === 'primera') {
        m.a_la_primera += 1;
        recibir(eco.anotarAcierto(estado.partida, datos, 'turno', clientes));
      }
    }
    const r = recibir(eco.cobrarTurno(estado.partida, datos, { lugar: lugar.id, resultados, revancha }));
    m.turnos += 1;
    apuntar(`Turno en ${lugar.id} (${clientes} clientes, ${Math.round(t - t0)} s): ${resultados.filter((x) => x === 'primera').length} a la primera${revancha ? `, revancha ${revancha === 'primera' ? 'bien' : 'mal'}` : ''}. Cobra ${r.ladrillos}; tiene ${estado.partida.ladrillos}`);
  };
  const pedido = () => {
    const problemas = eco.problemasDelPedido(datos, seg.cliente, robot.turnos_cortos === true);
    const base = seg.problema * (problemas === 1 ? mapa.parte_extra_del_dibujado : 1);
    const resultados = [];
    const t0 = t;
    for (let i = 0; i < problemas; i += 1) {
      pasar(tarda(base), true);
      const bien = responde();
      if (i === 0) elHuesoSiToca(bien);
      m.respuestas += 1;
      if (bien) {
        m.a_la_primera += 1;
        resultados.push('primera');
        recibir(eco.anotarAcierto(estado.partida, datos, 'pedido', problemas));
      } else {
        resultados.push('corregido');
        pasar(tarda(base) * mapa.parte_extra_del_corregido, true);
      }
    }
    const deFiesta = eco.hayPedidosDeFiesta(estado.partida, datos, semana);
    const r = recibir(eco.cobrarPedido(estado.partida, datos, { resultados, de_fiesta: deFiesta }));
    m.pedidos += 1;
    apuntar(`Pedido${deFiesta ? ' de la fiesta' : ''} (${problemas} problema${problemas > 1 ? 's' : ''}, ${Math.round(t - t0)} s): ${resultados.filter((x) => x === 'primera').length} a la primera. Cobra ${r.ladrillos}; tiene ${estado.partida.ladrillos}`);
  };
  const ronda = () => {
    let bienes = 0;
    const t0 = t;
    for (let i = 0; i < datos.ronda_de_obra.cuentas; i += 1) {
      pasar(tarda(seg.ronda), true);
      const bien = responde();
      if (i === 0) elHuesoSiToca(bien);
      m.respuestas += 1;
      if (bien) {
        bienes += 1;
        m.a_la_primera += 1;
        recibir(eco.anotarAcierto(estado.partida, datos, 'ronda'));
      }
    }
    m.rondas += 1;
    apuntar(`Ronda de obra (${Math.round(t - t0)} s): ${bienes} de ${datos.ronda_de_obra.cuentas}`);
  };
  const hayObraParaRonda = () => estado.partida.obras.some((o) => o.restante_seg >= 180);

  // Obras que la llave de la clase ya ha abierto y que aún no están hechas ni en marcha (puede que
  // falten ladrillos, estrellas o cuadrilla, pero la llave está). Es lo que «queda por comprar».
  const abiertasSinHacer = () => eco.catalogo(datos).lista.filter((o) => {
    const e = eco.estadoDeObra(estado.partida, datos, o.id, semana);
    return e.estado === 'disponible' || (e.estado === 'cerrada' && e.falta !== 'llave');
  }).length;

  // --- La jornada ---
  recibir(eco.abrirJornada(estado.partida, datos, { semana, minutos: escenario.minutos ?? null }));
  m.numero = estado.partida.jornada.numero;
  m.sin_hacer_al_empezar = abiertasSinHacer();
  estado.hueso_probado = false;
  pasar(mapa.entrar);
  if (m.numero === 1 && !forzar.sin_guion) {
    // Los primeros cinco minutos van guiados (apartado 2.4 del concepto).
    pasar(20);
    const tienda = datos.inicio.tiendas_a_elegir[azar() < 0.5 ? 0 : 1];
    recibir(eco.comprar(estado.partida, datos, tienda, semana));
    m.compras.push({ id: tienda, t, precio: 50 });
    pasar(15);
    pasar(10, true); m.respuestas += 1; m.a_la_primera += 1;
    recibir(eco.darChispas(estado.partida, datos, 2)); // «2 bandejas de 5 molletes»: la obra termina
    inaugurarPendientes();
    pasar(60, true); m.respuestas += 3; m.a_la_primera += 3; // «Atiende a 3 clientes»
    recibir(eco.cobrarMisionDeTresClientes(estado.partida, datos));
    recibir(eco.comprar(estado.partida, datos, 'cancela', semana));
    m.compras.push({ id: 'cancela', t, precio: 60 });
    pasar(10);
    pasar(60, true); m.respuestas += 5; m.a_la_primera += 5; // primera ronda de obra, «que tiene que salir bien seguro»
    recibir(eco.darChispas(estado.partida, datos, 5));
    pasar(50); // alias y carné
    pasar(120); // nombre del cole, mirar el barrio dormido, probar botones
  } else {
    pasar(mapa.novedad);
  }
  if (forzar.antes_de_empezar) forzar.antes_de_empezar({ pasar, t: () => t });

  let paso = 0;
  let adornos = 0;
  while (true) {
    momentoDeCompra();
    if (t >= duracion() - mapa.margen_final) break;
    let tarea = null;
    if (robot.plan === 'todo') {
      while (paso < PLAN.length && tarea === null) {
        const candidata = PLAN[paso];
        paso += 1;
        if (candidata === 'pedido' && semana < datos.calendario.tablon_desde_semana) continue;
        if (candidata === 'tachon' && semana < datos.calendario.papeles_de_tachon_desde_semana) continue;
        if (candidata === 'ronda' && !hayObraParaRonda()) continue;
        tarea = candidata;
      }
    } else if (robot.plan === 'rondas' && hayObraParaRonda()) {
      tarea = 'ronda';
    }
    if (tarea === 'turno') turno();
    else if (tarea === 'pedido') pedido();
    else if (tarea === 'ronda') ronda();
    else if (tarea === 'tachon') cuentaDeGestion('papel de Tachón');
    else if (tarea === 'recreo') {
      apuntar('Rato suyo: decorar y mirar');
      pasar(mapa.rato_suyo);
      const banco = datos.adornos.lista[0];
      if (adornos < (robot.adornos_por_jornada ?? 1) && estado.partida.ladrillos >= banco.precio * 3) {
        recibir(eco.comprarAdorno(estado.partida, datos, banco.id));
        adornos += 1;
      }
      continue;
    } else {
      pasar(mapa.mirar);
      continue;
    }
    pasar(mapa.entre_tareas);
  }
  // El último momento de compra del bucle es el «¿Dejas algo en marcha?». Después mira el mapa
  // hasta el timbre. Lo que se cobra pasado el timbre se queda para la próxima jornada.
  if (t < duracion()) pasar(duracion() - t);
  recibir(eco.tocarElTimbre(estado.partida));
  estado.hueso = robot.plan !== 'nada' && m.respuestas > m.a_la_primera; // falló algo: mañana tiene hueso

  const p = estado.partida;
  m.ladrillos_ganados = p.cuenta.ladrillos_ganados - cuentaAntes.ladrillos_ganados;
  m.chispas_ganadas = p.cuenta.chispas_ganadas - cuentaAntes.chispas_ganadas;
  m.chispas_a_la_hucha = p.cuenta.chispas_a_la_hucha - cuentaAntes.chispas_a_la_hucha;
  m.estrellas_hoy = p.estrellas - estrellasAntes;
  m.estrellas = p.estrellas;
  m.nivel = p.nivel_cole;
  m.ladrillos = p.ladrillos;
  m.hucha = p.hucha;
  m.fiestas = p.fiestas;
  m.obras_hechas = eco.obrasHechas(p, datos);
  m.lugares_abiertos = datos.lugares.lista.filter((l) => p.hechas.includes(l.id)).length;
  m.contador_mas_alto = Math.max(p.ladrillos, p.chispas_farol, p.estrellas, p.hucha, p.fiestas, eco.poblacion(p, datos));
  m.en_marcha = p.obras.length;
  m.abiertas_sin_comprar = eco.obrasDisponibles(p, datos, semana).length;
  m.pendientes = eco.obrasPendientes(p, datos).length;
  m.parte_farol_lleno = m.seg_farol_lleno / duracion();
  m.parte_con_tarea = m.seg_con_tarea / duracion();
  m.parte_con_obra = m.seg_con_obra / duracion();
  m.segundos = t;
  return m;
}

// ---------------------------------------------------------------------------------------------
// Varias jornadas, varias semillas
// ---------------------------------------------------------------------------------------------

/** Un robot juega «semanas» semanas de calendario en un escenario. Devuelve una fila por jornada. */
export function simular(datos, robot, escenario, semilla = 1, semanas = 12) {
  const azar = crearAzar(semilla);
  const estado = { partida: eco.crearPartida(datos), turno_en: 0, hueso: false, hueso_probado: false };
  const jornadas = [];
  const total = semanas * escenario.jornadas_por_semana;
  for (let n = 0; n < total; n += 1) jornadas.push(jugarJornada(datos, robot, escenario, estado, azar));
  return { jornadas, partida: estado.partida };
}

const media = (lista) => (lista.length ? lista.reduce((a, b) => a + b, 0) / lista.length : 0);

/** Repite la simulación con varias semillas. */
export function simularVariasVeces(datos, robot, escenario, semillas = 40, semanas = 12) {
  const tiradas = [];
  for (let s = 1; s <= semillas; s += 1) tiradas.push(simular(datos, robot, escenario, s * 7919, semanas));
  return tiradas;
}

/**
 * Resumen de un robot en un escenario. Salvo que se diga otra cosa, cada número es la media
 * entre semillas de las 12 primeras jornadas.
 */
export function resumir(datos, tiradas, escenario) {
  const k = escenario.jornadas_por_semana;
  const en = (tirada, jornada) => tirada.jornadas[Math.min(jornada, tirada.jornadas.length) - 1];
  const doce = (t) => t.jornadas.slice(0, 12);
  const primeraJornada = (tirada, condicion) => {
    const j = tirada.jornadas.find(condicion);
    return j ? j.numero : null;
  };
  const mediaDe = (f) => media(tiradas.map(f));
  const parteDe = (f) => media(tiradas.map((t) => (f(t) ? 1 : 0)));
  const medianaONunca = (valores) => {
    const validos = valores.filter((v) => v !== null).sort((a, b) => a - b);
    if (validos.length * 2 < valores.length) return null;
    return validos[Math.floor((validos.length - 1) / 2)];
  };
  const terminada = tiradas.map((t) => primeraJornada(t, (j) => j.pendientes === 0 && j.en_marcha === 0));
  // Cota 7: jornada en que quedan abiertos los cinco lugares de la calle (y llega el título).
  const lugares = datos.lugares.lista.length;
  const conTitulo = tiradas.map((t) => primeraJornada(t, (j) => j.lugares_abiertos >= lugares));
  const peorConTitulo = conTitulo.some((v) => v === null) ? null : Math.max(...conTitulo);
  const terminadaValidas = terminada.filter((v) => v !== null);
  return {
    total_obras: eco.catalogo(datos).lista.length - datos.inicio.hechas.length,
    jornadas_totales: tiradas[0].jornadas.length,
    respuestas_por_jornada: mediaDe((t) => media(doce(t).map((j) => j.respuestas))),
    parte_con_tarea: mediaDe((t) => media(doce(t).map((j) => j.parte_con_tarea))),
    ladrillos_por_jornada: mediaDe((t) => media(doce(t).map((j) => j.ladrillos_ganados))),
    chispas_por_jornada: mediaDe((t) => media(doce(t).map((j) => j.chispas_ganadas))),
    chispas_a_la_hucha_por_jornada: mediaDe((t) => media(doce(t).map((j) => j.chispas_a_la_hucha))),
    estrellas_por_jornada: mediaDe((t) => media(doce(t).map((j) => j.estrellas_hoy))),
    compras_por_jornada: mediaDe((t) => media(doce(t).map((j) => j.compras.length))),
    inauguraciones_por_jornada: mediaDe((t) => media(doce(t).map((j) => j.inauguraciones))),
    obras_jornada_4: mediaDe((t) => en(t, 4).obras_hechas),
    obras_jornada_8: mediaDe((t) => en(t, 8).obras_hechas),
    obras_jornada_12: mediaDe((t) => en(t, 12).obras_hechas),
    obras_semana_8: mediaDe((t) => en(t, 8 * k).obras_hechas),
    obras_semana_12: mediaDe((t) => en(t, 12 * k).obras_hechas),
    nivel_jornada_12: mediaDe((t) => en(t, 12).nivel),
    estrellas_jornada_12: mediaDe((t) => en(t, 12).estrellas),
    jornada_nivel_2: medianaONunca(tiradas.map((t) => primeraJornada(t, (j) => j.nivel >= 2))),
    jornada_nivel_3: medianaONunca(tiradas.map((t) => primeraJornada(t, (j) => j.nivel >= 3))),
    parte_con_fiesta: parteDe((t) => en(t, 12 * k).fiestas >= 1),
    jornada_calle_terminada: medianaONunca(terminada),
    primera_jornada_calle_terminada: terminadaValidas.length ? Math.min(...terminadaValidas) : null,
    farol_lleno_media: mediaDe((t) => media(doce(t).map((j) => j.parte_farol_lleno))),
    farol_lleno_peor_jornada: mediaDe((t) => Math.max(...doce(t).map((j) => j.parte_farol_lleno))),
    farol_lleno_todas: mediaDe((t) => media(t.jornadas.map((j) => j.parte_farol_lleno))),
    con_obra_media: mediaDe((t) => media(doce(t).map((j) => j.parte_con_obra))),
    momentos_de_dos_obras_por_jornada: mediaDe((t) => media(doce(t).map((j) => j.momentos_con_dos_obras))),
    jornadas_con_3_momentos_de_dos_obras: mediaDe((t) => doce(t).filter((j) => j.momentos_con_dos_obras >= 3).length),
    jornadas_con_1_momento_de_dos_obras: mediaDe((t) => doce(t).filter((j) => j.momentos_con_dos_obras >= 1).length),
    jornadas_con_algo_asequible: mediaDe((t) => doce(t).filter((j) => j.momentos_con_algo >= 1 || j.compras.length >= 1).length),
    // Lectura más suelta de la cota 3: «dos o más compras posibles» como dos o más obras con la
    // llave puesta y sin hacer, y al menos una que se puede pagar ya.
    jornadas_con_3_momentos_para_elegir: mediaDe((t) => doce(t).filter((j) => j.momentos_para_elegir >= 3).length),
    jornadas_con_1_momento_para_elegir: mediaDe((t) => doce(t).filter((j) => j.momentos_para_elegir >= 1).length),
    momentos_de_compra_por_jornada: mediaDe((t) => media(doce(t).map((j) => j.momentos))),
    por_comprar_al_empezar_la_12: mediaDe((t) => en(t, 12).sin_hacer_al_empezar),
    // «Queda algo que comprar» en la jornada 12: alguna obra con la llave puesta y sin hacer al
    // empezarla. (Hasta el 28-11 se contaban también las que aún no tenían llave, y con dos o tres
    // jornadas por semana eso daba por buena una jornada 12 sin nada abierto.)
    parte_con_algo_que_comprar_en_la_12: parteDe((t) => en(t, 12).sin_hacer_al_empezar >= 1),
    jornadas_sin_nada_abierto_al_empezar: mediaDe((t) => t.jornadas.filter((j) => j.sin_hacer_al_empezar === 0 && j.pendientes + j.en_marcha > 0).length),
    parte_con_algo_que_inaugurar_en_la_12: parteDe((t) => en(t, 12).inauguraciones >= 1 || en(t, 12).terminadas.length >= 1 || en(t, 12).fiesta),
    por_comprar_tras_la_12: mediaDe((t) => en(t, 12).pendientes),
    jornadas_sin_nada_que_comprar: mediaDe((t) => t.jornadas.filter((j) => j.compras.length === 0 && j.abiertas_sin_comprar === 0 && j.pendientes > 0).length),
    hucha_jornada_12: mediaDe((t) => en(t, 12).hucha + en(t, 12).fiestas * datos.hucha_de_la_fiesta.meta),
    jornada_titulo_mediana: medianaONunca(conTitulo),
    jornada_titulo_peor: peorConTitulo,
    tiradas_sin_titulo: conTitulo.filter((v) => v === null).length,
    contador_mas_alto: Math.max(...tiradas.flatMap((t) => t.jornadas.map((j) => j.contador_mas_alto))),
    hucha_mas_alta: Math.max(...tiradas.flatMap((t) => t.jornadas.map((j) => j.hucha))),
    fiestas_semana_12: mediaDe((t) => en(t, 12 * k).fiestas),
    ladrillos_al_timbre_de_la_12: mediaDe((t) => en(t, 12).ladrillos),
  };
}

// ---------------------------------------------------------------------------------------------
// Variantes de los datos, para comparar (no cambian datos/economia.json)
// ---------------------------------------------------------------------------------------------

export const VARIANTES = {
  'tabla-del-concepto': 'Mismos precios, con las obras tan cortas como en la tabla del apartado 7 del concepto: arreglos de 5 a 10 minutos, lugares y mejoras de 15 a 25, niveles del cole de 40 y 60.',
  'mas-arreglos': 'La calle de economia.json con 23 arreglos pequeños más (uno o dos por semana, de 60 a 120 ladrillos y 15 minutos): 43 obras en vez de 20.',
  'concepto-con-mas-arreglos': 'Las obras de la tabla del concepto (como «tabla-del-concepto») y, para que haya obra en marcha, 27 arreglos pequeños más: tres por semana de la 2 a la 10, de 10 minutos y 50 ladrillos cada uno. 47 obras.',
  'turno-de-dos': 'Un tercer tamaño de turno: quien tarda 75 segundos o más por cliente tiene turnos de dos clientes, con 4 chispas por cliente y la misma caja. Es la palanca que nombra el concepto (2.2) si Dani se queda atrás.',
  'una-pequena-por-llave': 'Desde la semana 5, cada llave abre además una obra pequeña: seis arreglos de 60 a 80 ladrillos y de 15 a 20 minutos (buzón, jardineras, aparcabicis, toldo del patio, rampa y mural; nombres provisionales). 26 obras en vez de 20.',
  'mejoras-que-rinden': 'Cada mejora deja 15 ladrillos por noche en vez de 5, y los turnos del lugar mejorado pagan 60 en vez de 50.',
  'umbrales-del-motor': 'Los umbrales de turno y pedido que usa el motor de dominio (diseno/04): turno corto desde 45 segundos por cliente; pedido de dos problemas desde 100 segundos por problema y de uno desde 150 (unos 40 y 60 segundos por cliente con los robots, que tardan 2,5 veces más en un problema).',
};

/**
 * Devuelve una copia de los datos con una variante aplicada. Se pueden juntar varias con comas
 * («turno-de-dos,umbrales-del-motor»); se aplican en ese orden.
 */
export function variante(datos, nombre) {
  if (nombre.includes(',')) return nombre.split(',').reduce((d, n) => variante(d, n.trim()), datos);
  const d = JSON.parse(JSON.stringify(datos));
  if (nombre === 'concepto-con-mas-arreglos') {
    const c = variante(d, 'tabla-del-concepto');
    for (const semana of c.calendario.semanas) {
      if (semana.semana < 2 || semana.semana > 10) continue;
      for (let i = 1; i <= 3; i += 1) {
        const id = `arreglo-pequeno-${semana.semana}-${i}`;
        c.arreglos.lista.push({ id, nombre: `Arreglo pequeño ${semana.semana}.${i} (sin nombre)`, precio: 50, obra_min: 10 });
        semana.abre.push(id);
      }
    }
    return c;
  }
  if (nombre === 'una-pequena-por-llave') {
    const pequenas = [[5, 'buzon', 'El buzón de la plaza', 60, 15], [6, 'jardineras', 'Las jardineras de la entrada', 70, 15],
      [7, 'aparcabicis', 'El aparcabicis del cole', 70, 20], [8, 'toldo-del-patio', 'El toldo del patio', 80, 20],
      [9, 'rampa', 'La rampa de la entrada', 80, 20], [10, 'mural', 'El mural de la tapia', 80, 20]];
    for (const [sem, id, nombreObra, precio, obraMin] of pequenas) {
      d.arreglos.lista.push({ id, nombre: `${nombreObra} (nombre provisional)`, precio, obra_min: obraMin });
      d.calendario.semanas.find((x) => x.semana === sem).abre.push(id);
    }
    return d;
  }
  if (nombre === 'mejoras-que-rinden') {
    d.caja_de_la_noche.por_mejora = 15;
    d.turnos.caja_tienda_mejorada = 60;
    return d;
  }
  if (nombre === 'turno-de-dos') {
    d.turnos.muy_corto_desde_seg_por_cuenta = 75;
    d.turnos.clientes_muy_corto = 2;
    d.chispas.turno['2'] = 4;
    return d;
  }
  if (nombre === 'umbrales-del-motor') {
    d.turnos.corto_desde_seg_por_cuenta = 45;
    d.pedidos.dos_desde_seg_por_cuenta = 40;
    d.pedidos.uno_desde_seg_por_cuenta = 60;
    return d;
  }
  if (nombre === 'tabla-del-concepto') {
    for (const l of d.lugares.lista) if (l.id === 'panaderia' || l.id === 'papeleria') l.obra_min = 15;
    for (const a of d.arreglos.lista) a.obra_min = Math.min(a.obra_min, 10);
    for (const m of d.mejoras.lista) m.obra_min = 25;
    d.solar_libre.obra_min = 25;
    d.cole.niveles[0].obra_min = 40;
    d.cole.niveles[1].obra_min = 60;
  } else if (nombre === 'mas-arreglos') {
    for (const semana of d.calendario.semanas) {
      const cuantos = semana.semana === 1 ? 1 : 2;
      for (let i = 1; i <= cuantos; i += 1) {
        const id = `arreglo-de-mas-${semana.semana}-${i}`;
        d.arreglos.lista.push({ id, nombre: `Arreglo de más ${semana.semana}.${i} (sin nombre)`, precio: Math.round((50 + 5 * semana.semana + 10 * (i - 1)) / 10) * 10, obra_min: 15 });
        semana.abre.push(id);
      }
    }
  } else {
    throw new Error(`Variantes: ${Object.keys(VARIANTES).join(', ')}`);
  }
  return d;
}

// ---------------------------------------------------------------------------------------------
// Pruebas montadas: el Huerto del minuto 2 y la garantía de «al menos el doble»
// ---------------------------------------------------------------------------------------------

/**
 * «La comprobación que importa» (apartado 2.1 del concepto): tercera jornada, las dos tiendas
 * abiertas, 280 ladrillos tras la caja de la noche; el Huerto se compra hacia el minuto 2 con
 * 24 minutos de obra. Devuelve el minuto en que termina, o null si no termina en la jornada.
 */
export function elHuertoDelMinuto2(datos, robot, respuestas = RESPUESTAS_DE_REFERENCIA, semilla = 1, opciones = {}) {
  const azar = crearAzar(semilla);
  const partida = eco.crearPartida(datos);
  partida.hechas.push('panaderia', 'papeleria', 'cancela', 'albero', 'naranjos');
  partida.primera_tienda = 'panaderia';
  partida.jornadas_jugadas = 2;
  partida.estrellas = 4;
  partida.ladrillos = 230;
  const estado = { partida, turno_en: 1, hueso: true, hueso_probado: false };
  const escenario = { jornadas_por_semana: 1, respuestas };
  const m = jugarJornada(datos, robot, escenario, estado, azar, {
    semana: 3, primera_compra: 'huerto', prefiere: 'caro', diario: opciones.diario ?? false,
    gestion_en: opciones.con_gestion ? ['huerto'] : [],
    antes_de_empezar: ({ pasar, t }) => { if (t() < 80) pasar(80 - t()); }, // la compra cae hacia el minuto 2
  });
  const huerto = m.terminadas.find((x) => x.id === 'huerto');
  const compra = m.compras.find((x) => x.id === 'huerto');
  return { minuto_compra: compra ? compra.t / 60 : null, minuto_fin: huerto ? huerto.t / 60 : null, jornada: m, partida: estado.partida };
}

/**
 * Cuántas veces adelanta una obra una tarea suelta frente a mirar ese mismo rato (media de
 * muchas tiradas). «segPorCuenta» es lo que tarda el niño con un cliente de turno; las demás
 * tareas guardan la proporción de los robots (cuenta de ronda, 0,6; problema, 2,5; dibujado, 3,5).
 *   tarea: 'turno' | 'pedido' | 'ronda' | 'gestion'
 */
export function adelantoDeUnaTarea(datos, tarea, segPorCuenta, acierto, tiradas = 4000, semilla = 1) {
  const azar = crearAzar(semilla);
  const extra = RITMO_DE_MAPA.parte_extra_del_corregido;
  let segundos = 0;
  let chispas = 0;
  let tamano = 1;
  for (let i = 0; i < tiradas; i += 1) {
    if (tarea === 'turno') {
      tamano = eco.clientesDelTurno(datos, segPorCuenta);
      let fallos = 0;
      for (let c = 0; c < tamano; c += 1) {
        segundos += segPorCuenta;
        if (azar() < acierto) chispas += eco.chispasPorAcierto(datos, 'turno', tamano);
        else { fallos += 1; segundos += segPorCuenta * extra; }
      }
      if (fallos > 0) { // la revancha
        segundos += segPorCuenta;
        if (azar() < acierto) chispas += eco.chispasPorAcierto(datos, 'turno', tamano);
      }
    } else if (tarea === 'pedido') {
      tamano = eco.problemasDelPedido(datos, segPorCuenta);
      const base = segPorCuenta * 2.5 * (tamano === 1 ? RITMO_DE_MAPA.parte_extra_del_dibujado : 1);
      for (let c = 0; c < tamano; c += 1) {
        segundos += base;
        if (azar() < acierto) chispas += eco.chispasPorAcierto(datos, 'pedido', tamano);
        else segundos += base * extra;
      }
    } else if (tarea === 'ronda') {
      tamano = datos.ronda_de_obra.cuentas;
      for (let c = 0; c < tamano; c += 1) {
        segundos += segPorCuenta * 0.6;
        if (azar() < acierto) chispas += eco.chispasPorAcierto(datos, 'ronda');
      }
    } else if (tarea === 'gestion') {
      segundos += segPorCuenta;
      if (azar() < acierto) chispas += eco.chispasPorAcierto(datos, 'gestion');
      else segundos += segPorCuenta * extra;
    } else {
      throw new Error(`Tarea desconocida: ${tarea}`);
    }
  }
  return { tamano, veces: eco.vecesQueAdelanta(datos, segundos, chispas), segundos: segundos / tiradas, chispas: chispas / tiradas };
}

// ---------------------------------------------------------------------------------------------
// Las cotas del concepto, medidas
// ---------------------------------------------------------------------------------------------

export const ESCENARIOS = [1, 2, 3].flatMap((jornadas) => [15, 20, 30].map((respuestas) => ({ jornadas_por_semana: jornadas, respuestas })));

const TURNOS_DE_LA_COTA_1 = [[20, 0.92], [30, 0.85], [39, 0.65], [40, 0.65], [60, 0.65], [90, 0.65], [120, 0.65]];

/**
 * Mide todas las cotas con los datos dados. Lo usan las pruebas y la opción --cotas.
 * opciones: { semillas, escenarios, pasos_como_jornadas } (con pasos_como_jornadas, el calendario
 * de la clase avanza un paso por jornada en los escenarios de 2 y 3 jornadas por semana).
 */
export function medirCotas(datos, { semillas = 40, escenarios = ESCENARIOS, pasos_como_jornadas = false, ahorran_para_lugares = false } = {}) {
  const R = {};
  const robots = Object.fromEntries(Object.entries(ROBOTS).map(([n, r]) => [n, ahorran_para_lugares ? { ...r, ahorra_para_lugares: true } : r]));
  // La comprobación que importa.
  R.huerto = {};
  for (const nombre of ['rapido', 'medio', 'lento']) {
    const fines = [];
    for (let s = 1; s <= semillas; s += 1) fines.push(elHuertoDelMinuto2(datos, ROBOTS[nombre], RESPUESTAS_DE_REFERENCIA, s * 31).minuto_fin);
    const terminan = fines.filter((x) => x !== null);
    R.huerto[nombre] = { media: media(terminan), peor: terminan.length ? Math.max(...terminan) : null, sin_terminar: fines.length - terminan.length, tiradas: fines.length };
  }
  R.huerto.mirando = elHuertoDelMinuto2(datos, ROBOTS.sin_cuentas, RESPUESTAS_DE_REFERENCIA, 1).minuto_fin;
  // Cota 1: una tarea adelanta al menos el doble que mirar.
  R.turno = TURNOS_DE_LA_COTA_1.map(([seg, acierto]) => ({ seg, acierto, ...adelantoDeUnaTarea(datos, 'turno', seg, acierto) }));
  R.otras_tareas = ['pedido', 'gestion', 'ronda'].map((tarea) => ({ tarea, seg: 60, acierto: 0.65, ...adelantoDeUnaTarea(datos, tarea, 60, 0.65) }));
  // Cotas 2 a 7: con los robots.
  R.escenarios = [];
  for (const escenario of escenarios) {
    const d = pasos_como_jornadas ? { ...datos, calendario: { ...datos.calendario, pasos_por_semana: escenario.jornadas_por_semana } } : datos;
    const fila = { escenario, robots: {} };
    for (const nombre of Object.keys(robots)) {
      fila.robots[nombre] = resumir(d, simularVariasVeces(d, robots[nombre], escenario, semillas, 12), escenario);
    }
    R.escenarios.push(fila);
  }
  const cat = eco.catalogo(datos).lista;
  R.catalogo = {
    obras: cat.length - datos.inicio.hechas.length,
    precio_total: cat.reduce((a, b) => a + b.precio, 0),
    minutos_total: cat.reduce((a, b) => a + b.obra_min, 0),
    mas_cara: cat.reduce((a, b) => (b.precio > a.precio ? b : a)),
  };
  return R;
}

// ---------------------------------------------------------------------------------------------
// Imprimir
// ---------------------------------------------------------------------------------------------

const n1 = (x) => (x === null || x === undefined ? 'nunca' : (Math.round(x * 10) / 10).toString().replace('.', ','));
const n0 = (x) => (x === null || x === undefined ? 'nunca' : Math.round(x).toString());
const pc = (x) => `${Math.round(x * 100)} %`;

function tabla(cabeceras, filas) {
  const lineas = [`| ${cabeceras.join(' | ')} |`, `|${cabeceras.map(() => '---').join('|')}|`];
  for (const f of filas) lineas.push(`| ${f.join(' | ')} |`);
  return lineas.join('\n');
}

export function tablaDeEscenario(fila) {
  const { escenario, robots } = fila;
  const k = escenario.jornadas_por_semana;
  const cab = ['Robot', 'Respuestas por jornada', 'Tiempo con tarea', 'Ladrillos por jornada', 'Chispas por jornada', 'Estrellas por jornada', 'Compras por jornada',
    'Obras hechas tras la jornada 4 · 8 · 12', `Obras al acabar la semana 8${k > 1 ? ` (jornada ${8 * k})` : ''}`, 'Jornada del nivel 2 · del nivel 3',
    'Con fiesta al acabar la semana 12', 'Calle terminada (jornada)', 'Farol lleno (media · peor jornada)', 'Con obra en marcha', 'Jornadas sin nada abierto que comprar'];
  const filas = Object.entries(robots).map(([nombre, r]) => [
    ROBOTS[nombre].nombre, n1(r.respuestas_por_jornada), pc(r.parte_con_tarea), n0(r.ladrillos_por_jornada), n1(r.chispas_por_jornada), n1(r.estrellas_por_jornada), n1(r.compras_por_jornada),
    `${n1(r.obras_jornada_4)} · ${n1(r.obras_jornada_8)} · ${n1(r.obras_jornada_12)} de ${r.total_obras}`, n1(r.obras_semana_8),
    `${n0(r.jornada_nivel_2)} · ${n0(r.jornada_nivel_3)}`, pc(r.parte_con_fiesta), n0(r.jornada_calle_terminada),
    `${pc(r.farol_lleno_media)} · ${pc(r.farol_lleno_peor_jornada)}`, pc(r.con_obra_media), `${n1(r.jornadas_sin_nada_que_comprar)} de ${r.jornadas_totales}`,
  ]);
  return `### ${k} jornada${k > 1 ? 's' : ''} por semana, ${escenario.respuestas} respuestas por jornada\n\n${tabla(cab, filas)}`;
}

export function textoDeLasCotas(R) {
  const lineas = [];
  const h = R.huerto;
  lineas.push('## Las cotas\n');
  lineas.push(`**La comprobación que importa.** Huerto comprado hacia el minuto 2 con 24 minutos de obra. Mirando: ${h.mirando === null ? 'no termina en la jornada' : `termina en el minuto ${n1(h.mirando)}`}. Echando una mano termina, de media, en el minuto ${n1(h.rapido.media)} (rápido; peor caso ${n1(h.rapido.peor)}), ${n1(h.medio.media)} (medio; peor ${n1(h.medio.peor)}) y ${n1(h.lento.media)} (lento; peor ${n1(h.lento.peor)}; sin terminar en ${h.lento.sin_terminar} de ${h.lento.tiradas} tiradas).\n`);
  lineas.push('**Cota 1.** Veces que un turno adelanta la obra frente a mirar ese mismo rato:\n');
  lineas.push(tabla(['Segundos por cliente', 'Acierto a la primera', 'Clientes del turno', 'Chispas del turno', 'Segundos del turno', 'Veces que adelanta'],
    R.turno.map((v) => [v.seg, pc(v.acierto), v.tamano, n1(v.chispas), n0(v.segundos), n1(v.veces)])));
  lineas.push('\nOtras tareas, a 60 segundos por cuenta de turno y 65 % de acierto:\n');
  lineas.push(tabla(['Tarea', 'Tamaño', 'Chispas', 'Segundos', 'Veces que adelanta'], R.otras_tareas.map((v) => [v.tarea, v.tamano, n1(v.chispas), n0(v.segundos), n1(v.veces)])));
  lineas.push('\n**Cotas 2 a 7, por escenario** (lento · medio · rápido cuando hay tres números; «nunca» en la peor tirada quiere decir que alguna no llega en las 12 semanas):\n');
  const filas = R.escenarios.map(({ escenario, robots }) => {
    const { lento, medio, rapido } = robots;
    const tres = (f) => [lento, medio, rapido].map(f).join(' · ');
    return [
      `${escenario.jornadas_por_semana} por semana, ${escenario.respuestas} respuestas`,
      `${n1(lento.obras_semana_8)} de ${n1(medio.obras_semana_8)}: ${pc(lento.obras_semana_8 / medio.obras_semana_8)}`,
      tres((r) => n1(r.jornadas_con_3_momentos_de_dos_obras)),
      tres((r) => n1(r.jornadas_con_1_momento_de_dos_obras)),
      tres((r) => `${n1(r.jornadas_con_3_momentos_para_elegir)} / ${n1(r.jornadas_con_1_momento_para_elegir)}`),
      tres((r) => n1(r.jornadas_con_algo_asequible)),
      tres((r) => n0(r.ladrillos_por_jornada)),
      tres((r) => pc(r.parte_con_algo_que_comprar_en_la_12)),
      tres((r) => `${n1(r.jornadas_sin_nada_abierto_al_empezar)} de ${r.jornadas_totales}`),
      tres((r) => pc(r.parte_con_algo_que_inaugurar_en_la_12)),
      tres((r) => n0(r.primera_jornada_calle_terminada)),
      tres((r) => pc(r.farol_lleno_media)),
      tres((r) => `${n0(r.jornada_titulo_mediana)} / ${n0(r.jornada_titulo_peor)}`),
      `${n0(Math.max(lento.contador_mas_alto, medio.contador_mas_alto, rapido.contador_mas_alto))} (hucha: ${n0(Math.max(lento.hucha_mas_alta, medio.hucha_mas_alta, rapido.hucha_mas_alta))})`,
    ];
  });
  lineas.push(tabla(['Escenario', 'Cota 2: obras del lento y del medio al acabar la semana 8', 'Cota 3: jornadas de 12 con tres momentos de dos obras asequibles',
    'Cota 3 cedida: jornadas de 12 con al menos un momento así', 'Cota 3, lectura suelta (dos obras con llave y una asequible): jornadas de 12 con tres momentos / con uno', 'Cota 3: jornadas de 12 con algo asequible', 'Cota 4: ladrillos ganados por jornada',
    'Cota 5: tiradas con algo abierto que comprar al empezar la jornada 12', 'Jornadas que empiezan sin nada abierto que comprar', 'Cota 5: tiradas con algo que inaugurar en la jornada 12', 'Cota 5: primera jornada en que alguna tirada termina la calle',
    'Cota 6: parte de la jornada con el farol lleno', 'Cota 7: jornada en que están abiertos los cinco lugares (mediana / peor tirada)',
    'Contador más alto que ve el niño en las 12 semanas'], filas));
  const c = R.catalogo;
  lineas.push(`\nLa calle tiene ${c.obras} obras; la más cara es «${c.mas_cara.nombre}» (${c.mas_cara.precio} ladrillos). Suma de precios: ${c.precio_total} ladrillos; suma de minutos de obra: ${c.minutos_total}; ladrillos por minuto de obra: ${n1(c.precio_total / c.minutos_total)}.`);
  return lineas.join('\n');
}

function imprimirDiario(titulo, resultado) {
  console.log(`\n### ${titulo}\n`);
  const reloj = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  for (const linea of resultado.jornada.diario) console.log(`- ${reloj(linea.t)} · ${linea.texto}`);
  const j = resultado.jornada;
  console.log(`\nCuenta: ${j.respuestas} respuestas, ${j.a_la_primera} a la primera (${pc(j.a_la_primera / Math.max(1, j.respuestas))}); ${n1(j.seg_con_tarea / 60)} minutos con tarea (${pc(j.parte_con_tarea)}); ${j.turnos} turnos, ${j.pedidos} pedidos y ${j.rondas} rondas; ${j.ladrillos_ganados} ladrillos ganados (con la caja de la noche); ${j.chispas_ganadas} chispas; ${j.estrellas_hoy} estrellas; ${j.inauguraciones} inauguraciones; farol lleno el ${pc(j.parte_farol_lleno)} de la jornada. El Huerto se compra en el minuto ${n1(resultado.minuto_compra)} y termina ${resultado.minuto_fin === null ? 'otro día' : `en el minuto ${n1(resultado.minuto_fin)}`}.`);
}

function principal() {
  const opciones = Object.fromEntries(process.argv.slice(2).map((a) => {
    const [clave, ...resto] = a.replace(/^--/, '').split('=');
    return [clave, resto.length ? resto.join('=') : true];
  }));
  const ruta = opciones.datos ? path.resolve(String(opciones.datos)) : RUTA_DATOS;
  let datos = leerDatos(ruta);
  if (opciones.variante) datos = variante(datos, String(opciones.variante));
  const semillas = Number(opciones.semillas ?? 40);
  const semanas = Number(opciones.semanas ?? 12);

  if (opciones.vera) {
    const semilla = Number(opciones.semilla ?? 5);
    const vera = { ...ROBOTS.medio, nombre: 'Vera' };
    imprimirDiario(`La jornada de Vera (robot medio a su ritmo de referencia, semilla ${semilla})`, elHuertoDelMinuto2(datos, vera, RESPUESTAS_DE_REFERENCIA, semilla, { diario: true, con_gestion: true }));
    imprimirDiario(`La jornada de Dani (robot lento a su ritmo de referencia, semilla ${semilla})`, elHuertoDelMinuto2(datos, ROBOTS.lento, RESPUESTAS_DE_REFERENCIA, semilla, { diario: true, con_gestion: false }));
    // Las mismas dos jornadas, de media entre muchas semillas.
    for (const [nombre, robot] of [['Vera (robot medio)', ROBOTS.medio], ['Dani (robot lento)', ROBOTS.lento]]) {
      const js = [];
      for (let s = 1; s <= 200; s += 1) js.push(elHuertoDelMinuto2(datos, robot, RESPUESTAS_DE_REFERENCIA, s * 31, { con_gestion: nombre.startsWith('Vera') }));
      const m = (f) => media(js.map(f));
      const fin = js.map((x) => x.minuto_fin).filter((x) => x !== null);
      console.log(`\nMedia de 200 tiradas, ${nombre}: ${n1(m((x) => x.jornada.respuestas))} respuestas; ${n1(m((x) => x.jornada.seg_con_tarea / 60))} minutos con tarea; ${n1(m((x) => x.jornada.turnos))} turnos, ${n1(m((x) => x.jornada.pedidos))} pedidos y ${n1(m((x) => x.jornada.rondas))} rondas; ${n0(m((x) => x.jornada.ladrillos_ganados))} ladrillos; ${n1(m((x) => x.jornada.chispas_ganadas))} chispas; ${n1(m((x) => x.jornada.estrellas_hoy))} estrellas; ${n1(m((x) => x.jornada.terminadas.length))} obras terminadas en la jornada; el Huerto termina en el minuto ${n1(media(fin))} (entre ${n1(Math.min(...fin))} y ${n1(Math.max(...fin))}; sin terminar en ${js.length - fin.length} tiradas).`);
    }
    return;
  }
  if (opciones.detalle) {
    const robot = ROBOTS[opciones.detalle];
    if (!robot) throw new Error(`Robots: ${Object.keys(ROBOTS).join(', ')}`);
    const escenario = { jornadas_por_semana: Number(opciones.jornadas ?? 1), respuestas: Number(opciones.respuestas ?? 30) };
    const semilla = Number(opciones.semilla ?? 7919);
    const { jornadas } = simular(datos, robot, escenario, semilla, semanas);
    console.log(`\n### ${robot.nombre}: ${escenario.jornadas_por_semana} jornada(s) por semana, ${escenario.respuestas} respuestas, semilla ${semilla}\n`);
    console.log(tabla(['Jornada', 'Semana', 'Respuestas', 'Con tarea', 'Ganados', 'Chispas', 'Chispas a la hucha', 'Compras', 'Obras hechas', 'Nivel', 'Estrellas', 'Ladrillos al timbre', 'Hucha', 'Farol lleno', 'Momentos de compra (con dos obras asequibles · todos)', 'Abiertas sin comprar'],
      jornadas.map((j) => [j.numero, j.semana, j.respuestas, pc(j.parte_con_tarea), j.ladrillos_ganados, j.chispas_ganadas, j.chispas_a_la_hucha, j.compras.map((c) => c.id).join(', ') || '—', j.obras_hechas, j.nivel, j.estrellas, j.ladrillos, j.hucha, pc(j.parte_farol_lleno), `${j.momentos_con_dos_obras} · ${j.momentos}`, j.abiertas_sin_comprar])));
    return;
  }

  console.log('# Simulación de la economía de Matemópolis (capítulo 1)\n');
  const explicacion = opciones.variante ? String(opciones.variante).split(',').map((n) => `«${n}»: ${VARIANTES[n.trim()]}`).join(' ') : '';
  console.log(`Datos: ${path.relative(process.cwd(), ruta)}${opciones.variante ? ` · variante ${explicacion}` : ''}`);
  console.log(`${semillas} semillas por robot y escenario · ${semanas} semanas de calendario${opciones.pasos ? ' · el calendario avanza un paso por jornada de clase' : ''}${opciones.ahorran ? ' · los robots ahorran para abrir un lugar que ya tiene la llave' : ''}.`);
  console.log('Cada número es la media de las semillas en las 12 primeras jornadas; las jornadas de «nivel» y de «calle terminada» son la mediana («nunca» si no llega la mitad de las tiradas).\n');
  const R = medirCotas(datos, { semillas, pasos_como_jornadas: Boolean(opciones.pasos), ahorran_para_lugares: Boolean(opciones.ahorran) });
  for (const fila of R.escenarios) console.log(`${tablaDeEscenario(fila)}\n`);
  if (opciones.cotas) console.log(textoDeLasCotas(R));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) principal();
