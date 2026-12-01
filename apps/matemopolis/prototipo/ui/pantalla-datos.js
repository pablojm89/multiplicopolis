// Matemópolis · prototipo de cajas · la pantalla de datos (apartado 5 del plan; tarea 14).
//
// Enseña, ya calculados por nucleo/registro.js, los números que hacen falta para la hoja de
// observación, por si la descarga falla. Son los mismos que saca, puesto a puesto, la
// herramienta que lee los archivos (herramientas/analizar-piloto.js): así, copiados a mano,
// sirven para juzgar las mismas rayas. Es una pantalla para el maestro: el niño no llega a ella
// (tras «Terminar» solo ve «Guardado», sin botón ni tecla). Se abre escribiendo «#datos» al
// final de la dirección. No lleva alias ni nombres: solo el número de puesto.
//
// Desde aquí el maestro descarga el archivo, empieza otra partida (la de ahora se guarda
// aparte) o BORRA DEL TODO las sesiones que el prototipo tiene guardadas en este navegador.
// Y deja dicho, por ordenador, si hace el cajón de monedas y si «Terminar» descarga el archivo.
//
// Nada de lo que cambia algo se hace con un clic o con una tecla sola: cambiar una marca,
// empezar otra, borrar y (si el ordenador está marcado para no descargar) descargar piden
// teclear una palabra que se enseña en la pantalla.
// En un ordenador sin ninguna partida, «#datos» abre igual esta pantalla, solo con las dos
// marcas: es cuando el maestro las deja puestas, antes de la sesión (apartado 9.1 del plan).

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
      // Lo que juzga la fila 3 (ronda 3): turnos y rondas por cualquier vía. Lo de debajo es dato.
      ['Turnos y rondas por su cuenta (fila 3)', num(r.tareas_en_b.turnos_y_rondas)],
      ['Tareas por bocadillo, tecla o panel (dato)', num(r.tareas_en_b.sin_que_se_lo_propongan)],
      ['Por «Lo siguiente»', num(r.tareas_en_b.llego_por['lo-siguiente'])],
      ['Con teclado · con ratón', `${num(r.tareas_en_b.con?.teclado)} · ${num(r.tareas_en_b.con?.raton)}`],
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
      ['De eso, con algo ofrecido 20 s o más', num(r.rato_final.seg_quieto_con_algo_que_hacer, ' s')],
      ['Quieto con una cuenta delante', num(r.rato_final.seg_sin_tocar_con_cuenta, ' s')],
      // La llave corta (decisión 4): solo a quien llegó con todo lo de las partes A y B abierto.
      // Sin rato final (no llegó, o el maestro lo llevó antes con «#saltar»), «—» como las demás.
      ['Llave corta del rato final', nada(r.rato_final.variante) ? R.sin_dato : nada(r.rato_final.llave_corta) ? R.sin_llave_corta
        : `${r.rato_final.llave_corta} · ${r.rato_final.llave_corta_comprada ? R.comprada : R.sin_comprar}${r.rato_final.llave_corta_inaugurada ? ` · ${R.inaugurada}` : ''}`],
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
      // La puerta del maestro «#saltar» (decisión 6): desde qué fase y en qué minuto de ella.
      ['Salto a los enunciados (#saltar)', nada(r.salto) ? R.sin_salto
        : `${r.salto.desde} (min ${num(r.salto.min)})${r.salto.con_tarea ? ` · ${R.con_tarea}` : ''}`],
    ]],
  ];
  return bloques;
}

export function pantallaDeDatos(raiz, ctx) {
  const guardada = ctx.datosDe;
  const sinSesion = !guardada || !guardada.sesion; // ordenador limpio: solo las marcas
  const registro = sinSesion ? null : guardada.sesion.registro;
  const r = sinSesion ? null : ctx.resumen(registro);
  const mirando = ctx.mirandoDatos; // se ha entrado a mirar: se puede volver
  const esLaApartada = !sinSesion && Boolean(ctx.anterior) && guardada === ctx.anterior;
  let preguntando = null; // 'otra' | 'borrar' | 'descargar' | 'marca-monedas' | 'marca-sinDescarga' | null

  const cabecera = crear('header', 'fila entre datos-cabecera',
    crear('div', 'pila',
      sinSesion
        ? con(crear('h1', 'titulo', `${R.titulo_sin_sesion} · ${ctx.texto('ui.portada.version', { n: ctx.version })}`), { 'data-sin-sesion': 'si' })
        : crear('h1', 'titulo', `${R.titulo} · ${ctx.texto('ui.entrada.puesto', { n: r.puesto })} · ${r.fecha} · ${ctx.texto('ui.portada.version', { n: r.version_juego })}`),
      sinSesion
        ? crear('p', 'texto', R.sin_sesion)
        : con(crear('p', 'texto', ctx.guardadoBien ? R.guardado_si : R.guardado_no, esLaApartada ? ` ${R.apartada}` : ctx.anterior ? ` ${R.hay_aparte}` : ''), { 'data-guardado': ctx.guardadoBien ? 'si' : 'no' }),
      // Una partida jugada con los dibujos lo dice (la hoja 2 de observación copia esta pantalla).
      registro?.cabecera?.dibujos === true ? con(crear('p', 'texto negrita', R.con_dibujos), { 'data-dibujos': 'si' }) : null));
  const botones = crear('div', 'fila datos-botones');
  cabecera.append(botones);

  const rejilla = crear('div', 'datos-rejilla');
  for (const [titulo, filas] of sinSesion ? [] : filasDe(r)) {
    const tabla = crear('dl', 'datos-bloque caja blanca');
    tabla.append(crear('dt', 'rotulo', titulo));
    for (const [nombre, valor] of filas) tabla.append(crear('dd', 'datos-fila', crear('span', '', nombre), con(crear('b', '', valor), { 'data-valor': nombre })));
    rejilla.append(tabla);
  }
  // Las preguntas salen encima, en un recuadro: así la hoja de los números no se mueve ni se descoloca.
  const zonaPregunta = crear('div', 'dialogo-zona');
  zonaPregunta.hidden = true;
  raiz.append(crear('section', 'datos-hoja', cabecera, rejilla), zonaPregunta);

  // Las dos marcas del maestro de este ordenador: si hace el cajón de monedas y si «Terminar»
  // descarga el archivo. Se cambian aquí (y la de monedas, también en monedas.html#maestro).
  // Van en la cabecera, debajo del título: cada una es un botón que dice cómo está. Pulsarlo no
  // la cambia: pregunta, y hay que teclear una palabra (un niño que llegara hasta aquí no deja
  // su ordenador sin descarga con un clic).
  const zonaMarcas = crear('div', 'datos-marcas fila');
  function pintarMarcas() {
    const marcas = ctx.marcas;
    const una = (id, puesta, textoSi, textoNo, cual) => con(
      boton({ texto: puesta ? textoSi : textoNo, detalle: R.cambiar, id: `marca-${id}`, alPulsar: () => { preguntando = `marca-${cual}`; tecleado = ''; pintarBotones(); } }),
      { 'data-marca': id, 'data-puesta': puesta ? 'si' : 'no' });
    zonaMarcas.replaceChildren(
      una('monedas', marcas.monedas, R.marca_monedas_si, R.marca_monedas_no, 'monedas'),
      // Aquí «puesta» es que SÍ descarga: la marca guardada es la contraria («sin descarga»).
      una('descarga', !marcas.sinDescarga, R.marca_descarga_si, R.marca_descarga_no, 'sinDescarga'));
  }
  cabecera.firstElementChild.append(crear('span', 'rotulo', R.marcas), zonaMarcas);

  // Ninguna de estas cosas tiene botón de «Sí»: hay que teclear una palabra que se enseña en la
  // pantalla. Quien llegue hasta aquí sin ser el maestro no aparta, ni borra, ni cambia una
  // marca con tres pulsaciones al azar.
  let tecleado = '';
  let descargadoConLaTecla = false;
  const PREGUNTAS = {
    otra: { seguro: R.nueva_seguro, palabra: R.nueva_palabra, hacer: () => ctx.empezarOtra() },
    borrar: { seguro: R.borrar_seguro, palabra: R.borrar_palabra, hacer: () => ctx.borrarDelTodo() },
    descargar: { seguro: R.descargar_seguro, palabra: R.descargar_palabra, hacer: () => { ctx.descargar(registro); pintarBotones(); } },
    'marca-monedas': { seguro: R.marca_seguro, palabra: R.marca_palabra, hacer: () => { ctx.ponerMarca('monedas', !ctx.marcas.monedas); pintarMarcas(); pintarBotones(); } },
    'marca-sinDescarga': { seguro: R.marca_seguro, palabra: R.marca_palabra, hacer: () => { ctx.ponerMarca('sinDescarga', !ctx.marcas.sinDescarga); pintarMarcas(); pintarBotones(); } },
  };
  const palabraDe = () => PREGUNTAS[preguntando].palabra;

  // «Descargar el archivo»: en un ordenador marcado para no descargar (sin visto bueno de la
  // dirección) no se descarga con un clic ni con la tecla D: los dos preguntan, con palabra tecleada.
  const pedirDescarga = () => {
    if (ctx.marcas.sinDescarga) { preguntando = 'descargar'; tecleado = ''; pintarBotones(); } else ctx.descargar(registro);
  };

  function pintarBotones() {
    zonaPregunta.hidden = !preguntando;
    if (preguntando) {
      const no = boton({ texto: R.nueva_no, tecla: 'Esc', clase: 'principal', id: 'borrar-no', alPulsar: () => { preguntando = null; tecleado = ''; pintarBotones(); } });
      zonaPregunta.replaceChildren(crear('div', 'dialogo caja blanca fuerte pila centrado datos-pregunta',
        con(crear('p', 'titulo', PREGUNTAS[preguntando].seguro), { 'data-pregunta': preguntando, 'data-palabra': palabraDe() }),
        crear('p', 'texto', R.para_hacerlo, ' ', crear('kbd', '', palabraDe())),
        con(crear('p', 'texto', R.tecleado, ' ', crear('b', '', tecleado || '…')), { 'data-tecleado': tecleado }),
        no));
      no.focus();
      return;
    }
    zonaPregunta.replaceChildren();
    const piezas = [];
    if (sinSesion) {
      piezas.push(boton({ texto: R.volver_sin_sesion, tecla: 'Esc', clase: 'principal', id: 'volver', alPulsar: () => ctx.verDatos(null) }));
    } else {
      piezas.push(boton({ texto: R.descargar, tecla: 'D', clase: 'principal', id: 'descargar', alPulsar: pedirDescarga }));
      if (mirando) piezas.push(boton({ texto: R.volver, tecla: 'Esc', id: 'volver', alPulsar: () => ctx.verDatos(null) }));
      // «Empezar otra» aparta la partida de ahora; con la apartada delante no hay nada que apartar.
      if (!esLaApartada) piezas.push(boton({ texto: R.nueva, id: 'otra', alPulsar: () => { preguntando = 'otra'; tecleado = ''; pintarBotones(); } }));
      piezas.push(boton({ texto: R.borrar, id: 'borrar', alPulsar: () => { preguntando = 'borrar'; tecleado = ''; pintarBotones(); } }));
      if (descargadoConLaTecla) piezas.push(con(crear('p', 'texto suave', R.descargado), { 'data-descargado': true }));
    }
    botones.replaceChildren(...piezas);
    // Ningún botón se queda con el foco: un Intro de más no descarga el archivo otra vez.
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  }
  pintarMarcas();
  pintarBotones();

  // Letra a letra: si lo tecleado deja de ser el principio de la palabra, se empieza de nuevo.
  function teclearLaPalabra(letra) {
    const palabra = palabraDe();
    const sigue = tecleado + letra.toUpperCase();
    tecleado = palabra.startsWith(sigue) ? sigue : (palabra.startsWith(letra.toUpperCase()) ? letra.toUpperCase() : '');
    if (tecleado === palabra) {
      const que = preguntando;
      preguntando = null;
      tecleado = '';
      PREGUNTAS[que].hacer();
      return;
    }
    pintarBotones();
  }

  return {
    foco: () => { if (!preguntando && document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); },
    tecla(ev) {
      const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
      if (k === 'Escape') {
        if (preguntando) { preguntando = null; tecleado = ''; pintarBotones(); } else if (mirando) ctx.verDatos(null);
        return true;
      }
      if (preguntando) {
        if (/^[a-zñ]$/.test(k)) teclearLaPalabra(k);
        return true; // con la pregunta delante, ninguna tecla hace otra cosa
      }
      // La tecla D descarga una sola vez por visita a esta pantalla: tres D seguidas no dejan
      // tres archivos. Para descargarlo otra vez está el botón. En un ordenador marcado para
      // no descargar, la tecla D no descarga: pregunta, como el botón.
      if (k === 'd') {
        if (sinSesion) return true;
        if (ctx.marcas.sinDescarga) pedirDescarga();
        else if (!descargadoConLaTecla) { descargadoConLaTecla = true; ctx.descargar(registro); pintarBotones(); }
        return true;
      }
      return false;
    },
  };
}
