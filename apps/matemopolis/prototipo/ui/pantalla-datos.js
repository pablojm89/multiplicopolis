// Matemópolis · prototipo de cajas · la pantalla de datos (apartado 5 del plan; tarea 14).
//
// Enseña, ya calculados por nucleo/registro.js, los números que hacen falta para la hoja de
// observación, por si la descarga falla. Son los mismos que saca, puesto a puesto, la
// herramienta que lee los archivos (herramientas/analizar-piloto.js): así, copiados a mano,
// sirven para juzgar las mismas rayas. Es una pantalla para el maestro: el niño no llega a ella
// (tras «Terminar» solo ve «Guardado»). Se abre con el botón «Ver los datos» o escribiendo
// «#datos» al final de la dirección. No lleva alias ni nombres: solo el número de puesto.
//
// Desde aquí el maestro descarga el archivo, empieza otra partida (la de ahora se guarda
// aparte) o BORRA DEL TODO lo que el prototipo tiene guardado en este navegador.

import { crear, con, boton } from './piezas.js';
import { ROTULOS_DE_DATOS as R } from './textos.js';

const nada = (x) => x === null || x === undefined;
const num = (x, unidad = '') => (nada(x) ? R.sin_dato : `${String(x).replace('.', ',')}${unidad}`);
const porCiento = (x) => (nada(x) ? R.sin_dato : `${Math.round(x * 100)} %`);

function filasDe(r) {
  const turno = r.respuestas.por_clase.turno;
  const ronda = r.respuestas.por_clase.ronda;
  const enB = r.tiempo_con_tarea.por_fase['parte-b'];
  const segPuertas = Object.entries(r.puertas.seg).map(([puerta, seg]) => `${puerta} ${num(seg, ' s')}`).join(' · ');
  const minutosDe = (fase) => (nada(r.seg_por_fase[fase]) ? R.sin_dato : num(Math.round((r.seg_por_fase[fase] / 60) * 10) / 10, ' min'));
  const timbres = r.timbres.map((t) => `${t.fase} ${t.por} (min ${num(t.min)})`).join(' · ');
  const unaManera = (m) => (m.veces
    ? `${num(m.seg_por_cantidad, ' s')} por cantidad · ${num(m.correcciones)} correcciones${nada(m.seg_de_la_segunda) ? '' : ` · la segunda, ${num(m.seg_de_la_segunda, ' s')}`}${m.saltadas ? ` · ${m.saltadas} saltadas` : ''}`
    : m.saltadas ? `${m.saltadas} saltadas` : R.sin_dato);
  const bloques = [
    ['1 · Cuentas (partes A y B)', [
      ['Respuestas', num(r.respuestas.respuestas)],
      ['A la primera', num(r.respuestas.a_la_primera)],
      ['Segundos por cliente, con todo', num(turno.seg_con_todo_por_cuenta, ' s')],
      ['Mediana hasta confirmar, en turno', num(turno.mediana_seg, ' s')],
      ['Mediana hasta confirmar, en ronda', num(ronda.mediana_seg, ' s')],
      ['Con tarea en la parte B', `${num(enB.min)} min (${porCiento(enB.parte)})`],
      ['Con tarea en A y B', `${num(r.tiempo_con_tarea.min)} min (${porCiento(r.tiempo_con_tarea.parte)})`],
    ]],
    ['2 · Obras: compra → cinta (mirando) · tareas después', [
      ...r.obras.map((o) => [`${o.id} (${o.fase})`, `${num(o.min_compra)} → ${num(o.min_inauguracion)} (${num(o.min_mirando)}) · ${num(o.tareas_despues)}`]),
      ['Min de obra por min de tarea (parte B)', num(r.adelanto.min_de_obra_por_min_de_tarea)],
      ['Inauguraciones en A · B · final', `${num(r.inauguraciones['parte-a'])} · ${num(r.inauguraciones['parte-b'])} · ${num(r.inauguraciones['rato-final'])}`],
    ]],
    ['3 · Tareas por su cuenta en la parte B', [
      ['Por un bocadillo o un panel', num(r.tareas_en_b.sin_que_se_lo_propongan)],
      ['Por «Lo siguiente»', num(r.tareas_en_b.llego_por['lo-siguiente'])],
      ['Turnos · rondas · gestión', `${num(r.tareas_en_b.por_clase.turno)} · ${num(r.tareas_en_b.por_clase.ronda)} · ${num(r.tareas_en_b.por_clase.gestion)}`],
      ['Minutos jugados de la parte B', minutosDe('parte-b')],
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
      ['Minutos jugados del rato final', minutosDe('rato-final')],
      ['Acciones por minuto', num(r.rato_final.acciones_por_min)],
      ['Quieto fuera de una tarea', num(r.rato_final.seg_sin_tocar_fuera_de_tarea, ' s')],
      ['Quieto con una cuenta delante', num(r.rato_final.seg_sin_tocar_con_cuenta, ' s')],
    ]],
    ['7 · Monedas', [
      ['Con clic', unaManera(r.monedas.clic)],
      ['Con arrastre', unaManera(r.monedas.arrastre)],
    ]],
    ['Parte A (segundos desde «Empezar»)', [
      ['Primer acierto', num(r.parte_a.primer_acierto_seg, ' s')],
      ['Primera inauguración', num(r.parte_a.primera_inauguracion_seg, ' s')],
    ]],
    ['El registro', [
      ['Sesión', r.sesion ?? R.sin_dato],
      ['Sucesos apuntados', num(r.sucesos)],
      ['Cortes y fallos', `${num(r.cortes)} · ${num(r.fallos)}`],
      ['Timbres', timbres || R.sin_dato],
    ]],
  ];
  return bloques;
}

export function pantallaDeDatos(raiz, ctx) {
  const guardada = ctx.datosDe;
  const registro = guardada.sesion.registro;
  const r = ctx.resumen(registro);
  const mirando = ctx.mirandoDatos; // se ha entrado a mirar: se puede volver
  const esLaApartada = Boolean(ctx.anterior) && guardada === ctx.anterior;
  let preguntando = null; // 'otra' | 'borrar' | null

  const cabecera = crear('header', 'fila entre datos-cabecera',
    crear('div', 'pila',
      crear('h1', 'titulo', `${R.titulo} · ${ctx.texto('ui.entrada.puesto', { n: r.puesto })} · ${r.fecha} · ${ctx.texto('ui.portada.version', { n: r.version_juego })}`),
      con(crear('p', 'texto', ctx.guardadoBien ? R.guardado_si : R.guardado_no, esLaApartada ? ` ${R.apartada}` : ctx.anterior ? ` ${R.hay_aparte}` : ''), { 'data-guardado': ctx.guardadoBien ? 'si' : 'no' })));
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
      const esBorrar = preguntando === 'borrar';
      const no = boton({ texto: R.nueva_no, tecla: 'Esc', clase: 'principal', id: 'borrar-no', alPulsar: () => { preguntando = null; pintarBotones(); } });
      const si = esBorrar
        ? boton({ texto: R.borrar_si, id: 'borrar-si', alPulsar: () => ctx.borrarDelTodo() })
        : boton({ texto: R.nueva_si, id: 'otra-si', alPulsar: () => ctx.empezarOtra() });
      botones.replaceChildren(con(crear('p', 'texto negrita', esBorrar ? R.borrar_seguro : R.nueva_seguro), { 'data-pregunta': preguntando }), si, no);
      no.focus();
      return;
    }
    const piezas = [boton({ texto: R.descargar, tecla: 'D', clase: 'principal', id: 'descargar', alPulsar: () => ctx.descargar(registro) })];
    if (mirando) piezas.push(boton({ texto: R.volver, tecla: 'Esc', id: 'volver', alPulsar: () => ctx.verDatos(null) }));
    // «Empezar otra» aparta la partida de ahora; con la apartada delante no hay nada que apartar.
    if (!esLaApartada) piezas.push(boton({ texto: R.nueva, id: 'otra', alPulsar: () => { preguntando = 'otra'; pintarBotones(); } }));
    piezas.push(boton({ texto: R.borrar, id: 'borrar', alPulsar: () => { preguntando = 'borrar'; pintarBotones(); } }));
    botones.replaceChildren(...piezas);
    // Ningún botón se queda con el foco: un Intro de más no descarga el archivo otra vez.
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  }
  pintarBotones();

  return {
    foco: () => { if (!preguntando && document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); },
    tecla(ev) {
      const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
      if (k === 'Escape') {
        if (preguntando) { preguntando = null; pintarBotones(); } else if (mirando) ctx.verDatos(null);
        return true;
      }
      if (k === 'd' && !preguntando) { ctx.descargar(registro); return true; }
      return false;
    },
  };
}
