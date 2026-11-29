// Matemópolis · prototipo de cajas · la pantalla de datos (apartado 5 del plan; tarea 14).
//
// Enseña, ya calculados por nucleo/registro.js, los números que hacen falta para la hoja de
// observación, por si la descarga falla. Es una pantalla para el maestro: se llega a ella al
// pulsar «Terminar», al volver a abrir un prototipo ya terminado, o escribiendo «#datos» al
// final de la dirección. No lleva alias ni nombres: solo el número de puesto.

import { crear, con, boton } from './piezas.js';
import { ROTULOS_DE_DATOS as R } from './textos.js';

const nada = (x) => x === null || x === undefined;
const num = (x, unidad = '') => (nada(x) ? R.sin_dato : `${String(x).replace('.', ',')}${unidad}`);
const porCiento = (x) => (nada(x) ? R.sin_dato : `${Math.round(x * 100)} %`);

function filasDe(r) {
  const turno = r.respuestas.por_clase.turno;
  const ronda = r.respuestas.por_clase.ronda;
  const segPuertas = Object.entries(r.puertas.seg).map(([puerta, seg]) => `${puerta} ${num(seg, ' s')}`).join(' · ');
  const bloques = [
    ['1 · Cuentas (partes A y B)', [
      ['Respuestas', num(r.respuestas.respuestas)],
      ['A la primera', num(r.respuestas.a_la_primera)],
      ['Mediana por cuenta, en turno', num(turno.mediana_seg, ' s')],
      ['Mediana por cuenta, en ronda', num(ronda.mediana_seg, ' s')],
      ['Minutos con tarea', `${num(r.tiempo_con_tarea.min)} (${porCiento(r.tiempo_con_tarea.parte)})`],
    ]],
    ['2 · Obras: compra → inauguración (mirando)', [
      ...r.obras.map((o) => [`${o.id} (${o.fase})`, `${num(o.min_compra)} → ${num(o.min_inauguracion)} (${num(o.min_mirando)})`]),
      ['Min de obra por min de tarea', num(r.adelanto.min_de_obra_por_min_de_tarea)],
    ]],
    ['3 · Tareas por su cuenta en la parte B', [
      ['Empezadas por su cuenta', num(r.tareas_en_b.por_su_cuenta)],
      ['Turnos · rondas · gestión', `${num(r.tareas_en_b.por_clase.turno)} · ${num(r.tareas_en_b.por_clase.ronda)} · ${num(r.tareas_en_b.por_clase.gestion)}`],
    ]],
    ['4 · Puertas', [
      ['Primera puerta', r.puertas.primera ?? R.sin_dato],
      ['Segundos en cada una', segPuertas || R.sin_dato],
    ]],
    ['5 · Enunciados (segundos hasta pulsar)', [
      ...r.enunciados.del_final.map((e) => [`${e.palabras} palabras`, num(e.seg, ' s')]),
      ...(r.enunciados.del_final.length === 0 ? [['Sin enunciados', R.sin_dato]] : []),
    ]],
    ['6 · Decisiones y rato final', [
      ['Compras en B con dos o más posibles', `${num(r.decisiones.con_dos_o_mas)} de ${num(r.decisiones.compras)}`],
      ['Variante del rato final', r.rato_final.variante ?? R.sin_dato],
      ['Acciones por minuto', num(r.rato_final.acciones_por_min)],
      ['Segundos sin tocar nada', num(r.rato_final.seg_sin_tocar, ' s')],
    ]],
    ['7 · Monedas (segundos · correcciones)', [
      ['Con clic', r.monedas.clic.veces ? `${num(r.monedas.clic.seg, ' s')} · ${num(r.monedas.clic.correcciones)}` : R.sin_dato],
      ['Con arrastre', r.monedas.arrastre.veces ? `${num(r.monedas.arrastre.seg, ' s')} · ${num(r.monedas.arrastre.correcciones)}` : R.sin_dato],
    ]],
    ['Parte A (segundos desde «Empezar»)', [
      ['Primer acierto', num(r.parte_a.primer_acierto_seg, ' s')],
      ['Primera inauguración', num(r.parte_a.primera_inauguracion_seg, ' s')],
    ]],
    ['El registro', [
      ['Sucesos apuntados', num(r.sucesos)],
      ['Cortes y fallos', `${num(r.cortes)} · ${num(r.fallos)}`],
    ]],
  ];
  return bloques;
}

export function pantallaDeDatos(raiz, ctx) {
  const guardada = ctx.datosDe;
  const registro = guardada.sesion.registro;
  const r = ctx.resumen(registro);
  const mirando = ctx.mirandoDatos; // se ha entrado a mirar: se puede volver
  const terminada = guardada.sesion.fase === 'terminar';
  let preguntando = false;

  const cabecera = crear('header', 'fila entre datos-cabecera',
    crear('div', 'pila',
      crear('h1', 'titulo', `${R.titulo} · ${ctx.texto('ui.entrada.puesto', { n: r.puesto })} · ${r.fecha} · ${ctx.texto('ui.portada.version', { n: r.version_juego })}`),
      con(crear('p', 'texto', terminada && !mirando ? `${ctx.texto('ui.fin.hecho')} ` : '', ctx.guardadoBien ? R.guardado_si : R.guardado_no), { 'data-guardado': ctx.guardadoBien ? 'si' : 'no' })));
  const botones = crear('div', 'fila datos-botones');
  cabecera.append(botones);

  const rejilla = crear('div', 'datos-rejilla');
  for (const [titulo, filas] of filasDe(r)) {
    const tabla = crear('dl', 'datos-bloque caja blanca');
    tabla.append(crear('dt', 'rotulo', titulo));
    for (const [nombre, valor] of filas) tabla.append(crear('dd', 'datos-fila', crear('span', '', nombre), con(crear('b', '', valor), { 'data-valor': nombre })));
    rejilla.append(tabla);
  }
  raiz.append(crear('section', 'datos-hoja', cabecera, rejilla));

  function pintarBotones() {
    if (preguntando) {
      const no = boton({ texto: R.nueva_no, tecla: 'Esc', clase: 'principal', id: 'borrar-no', alPulsar: () => { preguntando = false; pintarBotones(); } });
      botones.replaceChildren(crear('p', 'texto negrita', R.nueva_seguro), boton({ texto: R.nueva_si, id: 'borrar-si', alPulsar: () => ctx.borrarYEmpezar() }), no);
      no.focus();
      return;
    }
    const descargar = boton({ texto: R.descargar, tecla: 'D', clase: 'principal', id: 'descargar', alPulsar: () => ctx.descargar(registro) });
    const piezas = [descargar];
    if (mirando) piezas.push(boton({ texto: R.volver, tecla: 'Esc', id: 'volver', alPulsar: () => ctx.verDatos(null) }));
    if (terminada || mirando) piezas.push(boton({ texto: R.nueva, id: 'borrar', alPulsar: () => { preguntando = true; pintarBotones(); } }));
    botones.replaceChildren(...piezas);
    descargar.focus();
  }
  pintarBotones();

  return {
    foco: () => botones.querySelector('button')?.focus(),
    tecla(ev) {
      const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
      if (k === 'Escape') {
        if (preguntando) { preguntando = false; pintarBotones(); } else if (mirando) ctx.verDatos(null);
        return true;
      }
      if (k === 'd' && !preguntando) { ctx.descargar(registro); return true; }
      return false;
    },
  };
}
