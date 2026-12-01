#!/usr/bin/env node
// Matemópolis · la herramienta que lee los archivos del piloto (tarea 18 de
// diseno/09-entrega-0-prototipo.md; sección 08, apartado 12.3).
//
// Lee los archivos que descarga cada ordenador al pulsar «Terminar»
// (matemopolis-piloto-P07-AAAA-MM-DD-xxxxxx.json) y escribe la tabla del apartado 10 del plan: las
// siete preguntas del piloto, lo que dicen los archivos, la raya de cada una y si sale mal.
//
// Uso (desde cualquier carpeta):
//   node apps/matemopolis/herramientas/analizar-piloto.js carpeta            la tabla, por la pantalla
//   node apps/matemopolis/herramientas/analizar-piloto.js carpeta --salida=/ruta/tabla.md
//   node apps/matemopolis/herramientas/analizar-piloto.js a.json b.json …    archivos sueltos
//   opciones:  --por-puesto   añade una fila por puesto (igual de delicada que los archivos)
//              --json         el análisis entero como datos, en vez de la tabla
//              --fecha=AAAA-MM-DD  con archivos de varios días, los de ese día (si no, los del día
//                             con más archivos); --fecha=todas los junta todos
//
// Qué NO hace: no lee la hoja de observación (lo que mira el maestro va en su columna, en
// blanco), no decide nada y no sube nada a ningún sitio. Los archivos del piloto son datos
// seudonimizados: no van al repositorio y se borran en cuanto la tabla está rellena.
//
// Las rayas son las del concepto (apartado 12.1) tal como las concreta el plan (apartado 10).
// Las que el plan marca como «supuesto» llevan aquí «supuesto: true» y se dicen en la tabla.
// Con un número de archivos distinto de diez, las rayas escritas «de 10» se pasan a proporción.
//
// QUIÉN ENTRA EN CADA FILA. Una sesión que se cortó (un ordenador que falla) no es un niño que
// «no hizo nada»: cada fila divide entre los que llegaron de verdad a lo que mide (la parte B
// hasta su timbre, las puertas, el rato final entero) y nombra a los que deja fuera.
// DOS ARCHIVOS DEL MISMO PUESTO. Con el mismo identificador de sesión son la misma sesión
// descargada dos veces (se usa el más largo). Con identificadores distintos son dos niños que
// dijeron el mismo número: entran los dos, como P07a y P07b, y se avisa arriba.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as reg from '../nucleo/registro.js';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const CARPETA_DEL_JUEGO = path.resolve(AQUI, '..');

/** Las rayas del apartado 10 del plan, todas juntas. */
export const RAYAS = Object.freeze({
  // Fila 1 (supuesto del plan): los segundos por cliente con los que se ha simulado, y 15 respuestas.
  seg_por_cliente: Object.freeze({ desde: 20, hasta: 60 }),
  respuestas_como_poco: 15,
  // Fila 2: quien acierta a la primera la mitad o más adelanta al menos dos minutos por minuto de tarea.
  aciertos_como_poco: 0.5,
  min_de_obra_por_min_de_tarea: 2,
  huerto: Object.freeze({ id: 'huerto', comprado_antes_del_min: 3, tareas: 2 }),
  // Fila 3: «menos de 6 de 10».
  por_su_cuenta: 0.6,
  // Fila 4: «menos de un tercio elige las matemáticas».
  matematicas: 1 / 3,
  puerta_de_las_matematicas: 'operaciones',
  // (supuesto, ronda 4) Si más de la mitad elige la puerta que tenía en el primer sitio, la
  // elección sigue al sitio y no a la puerta: la fila 4 no se juzga («no concluyente»). Con el
  // orden (N − 1) mod 6, diez niños que pulsan la primera puerta dan justo 3 de 10 en las
  // matemáticas, y la fila saldría mal por construcción.
  sigue_al_sitio: 0.5,
  // Fila 5: el cuarto más lento (con diez, el tercero) pasa de unos 40 segundos.
  lectura_seg: 40,
  // Fila 6: la mediana de decisiones es menor de tres; (supuesto) quieto el doble sin cuentas.
  // «Quieto» es aquí quieto TENIENDO ALGO QUE HACER desde hacía veinte segundos o más (la misma
  // vara para los dos grupos: prototipo/ui/quieto.js). Sin cuentas casi nunca hay nada que pulsar,
  // y los segundos quietos a secas salen el triple por construcción, hagan lo que hagan los niños.
  // Con menos de «quieto_como_poco_seg» de media no se dice nada: el doble de casi nada no es aburrirse.
  decisiones: 3,
  quieto_el_doble: 2,
  quieto_como_poco_seg: 30,
  // Las tres cosas de fuera de la tabla.
  primer_acierto_seg: 60,
  primera_inauguracion_seg: 120,
  con_tarea: Object.freeze({ desde: 0.55, hasta: 0.65 }),
  diferencia_de_inauguraciones: 1,
  // Un «corte» de menos de estos segundos es una recarga de la página, no un ordenador que falla.
  corte_de_verdad_seg: 5,
});

/** Lo que dio el robot medio del prototipo (plan, apartados 4.1 y 12; se repite con robot-prototipo.js). */
export const ROBOT_MEDIO = Object.freeze({ decisiones_mediana: 3, llega_a_tres: 115, de: 200, con_tarea_en_b: 0.54, fecha: '29-11-2026' });
/** Lo que dio el robot lento en la cota (f): cuántas veces adelanta un minuto de tarea a uno mirando (mediana y peor partida). */
export const ROBOT_LENTO = Object.freeze({ veces_mediana: 2.6, veces_peor: 1.8, fecha: '29-11-2026' });

/** Lo que el concepto dice que se hace si la fila sale mal (apartado 10 del plan, última columna). */
const QUE_SE_HACE = Object.freeze({
  1: 'Se recalculan obras, chispas y el número de destrezas con medalla. En cualquier caso, las dos simulaciones se vuelven a pasar con los segundos reales.',
  2: 'Se corrige la regla de las chispas antes de seguir.',
  3: 'Se rehace el bucle.',
  4: 'Se cambia la forma de pagar: se quitan las chispas por cuenta, se paga solo el turno entero y se dan más premios que no se anuncian.',
  5: 'Se acortan todos los enunciados.',
  6: 'Se añade gestión antes de dibujar.',
  7: 'Se elige con lo que se vea. El arrastre queda como opción si les sale bien.',
});

const LO_MIRA_EL_MAESTRO = Object.freeze({
  1: 'Quién se atasca con el manejo y no con las cuentas.',
  2: 'Lo que contestan a «¿por qué ha terminado antes tu Huerto?».',
  3: 'Si él mismo ha dicho algo; si se copian entre vecinos.',
  4: 'Quién elige mirando al vecino.',
  5: 'Quién mueve los labios o pide que se lo lean.',
  6: 'Las rayas del rato final, grupo por grupo.',
  7: 'Las manos de los tres o cuatro que lo prueban.',
});

// ---------------------------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------------------------

const hay = (x) => x !== null && x !== undefined && !Number.isNaN(x);
const suma = (lista) => lista.reduce((a, b) => a + b, 0);

export function mediana(lista) {
  const orden = lista.filter(hay).sort((a, b) => a - b);
  if (orden.length === 0) return null;
  const medio = Math.floor(orden.length / 2);
  return orden.length % 2 === 1 ? orden[medio] : (orden[medio - 1] + orden[medio]) / 2;
}
const menor = (lista) => (lista.filter(hay).length ? Math.min(...lista.filter(hay)) : null);
const mayor = (lista) => (lista.filter(hay).length ? Math.max(...lista.filter(hay)) : null);
const media = (lista) => (lista.filter(hay).length ? suma(lista.filter(hay)) / lista.filter(hay).length : null);

/** Un número a la española: con coma y, como mucho, «decimales» cifras detrás. «—» si no hay. */
export function num(x, decimales = 1) {
  if (!hay(x)) return '—';
  const redondo = Math.round(x * 10 ** decimales) / 10 ** decimales;
  return String(redondo).replace('.', ',');
}
const porCiento = (x) => (hay(x) ? `${Math.round(x * 100)} %` : '—');
const deTantos = (n, total) => `${n} de ${total}`;
const P = (puesto) => (typeof puesto === 'string' ? puesto : `P${String(puesto).padStart(2, '0')}`);
// Un puesto se nombra por su etiqueta (P07, o P07a y P07b si dos sesiones dicen el mismo número).
const nombreDe = (p) => p.etiqueta ?? P(p.puesto);
const nombres = (medidas) => medidas.map(nombreDe).join(', ');
const rango = (valores, decimales = 1) => `de ${num(menor(valores), decimales)} a ${num(mayor(valores), decimales)}`;

// ---------------------------------------------------------------------------------------------
// Leer
// ---------------------------------------------------------------------------------------------

const NOMBRE_DE_ARCHIVO = /^matemopolis-piloto-P\d+-\d{4}-\d{2}-\d{2}.*\.json$/;

/**
 * Lee carpetas y archivos sueltos. De una carpeta coge todos los «.json»: los que se llaman como
 * los del piloto (también «… (1).json», que es como el navegador llama a una segunda descarga) y
 * los demás, que se leen igual y llevan «otro_nombre» (un archivo con otro nombre, «puesto9-copia.json»,
 * no se salta sin decirlo; si no es del piloto, «analizar» lo dice y lo deja fuera).
 * Devuelve [{ ruta, nombre, leido, otro_nombre? }] o [{ ruta, nombre, error }] para los que no se entienden.
 */
export function leerRutas(rutas) {
  const archivos = [];
  for (const ruta of rutas) {
    const entera = path.resolve(ruta);
    if (!fs.existsSync(entera)) { archivos.push({ ruta: entera, nombre: path.basename(entera), error: 'no existe' }); continue; }
    const sueltos = fs.statSync(entera).isDirectory()
      ? fs.readdirSync(entera).filter((n) => /\.json$/i.test(n)).sort().map((n) => path.join(entera, n))
      : [entera];
    for (const archivo of sueltos) {
      const nombre = path.basename(archivo);
      try {
        const leido = JSON.parse(fs.readFileSync(archivo, 'utf8'));
        archivos.push(NOMBRE_DE_ARCHIVO.test(nombre) ? { ruta: archivo, nombre, leido } : { ruta: archivo, nombre, leido, otro_nombre: true });
      } catch (fallo) {
        archivos.push({ ruta: archivo, nombre, error: `no se puede leer (${fallo.message.slice(0, 80)})` });
      }
    }
  }
  return archivos;
}

// ---------------------------------------------------------------------------------------------
// De un archivo, sus medidas
// ---------------------------------------------------------------------------------------------

/**
 * Las medidas de un puesto, sacadas de su archivo. El resumen se vuelve a calcular con los
 * sucesos (nucleo/registro.js): si no coincide con el que trae el archivo, se dice.
 * Devuelve { puesto, pegas, avisos, … } con un número por cada cosa que mira la tabla.
 */
// Lo quieto de la parte B fuera de una tarea, con algo que hacer desde hacía veinte segundos o
// más (los sucesos «quieto» de prototipo/ui/quieto.js). null si el archivo no dice si había algo.
const PANTALLAS_QUE_NO_SON_MIRAR = Object.freeze(['tarea', 'entrada-final', 'timbre-final', 'retomar', 'inauguracion', 'inaugurada']);
function quietoEnB(sucesos) {
  const enB = sucesos.filter((x) => x.tipo === 'quieto' && x.fase === 'parte-b' && !PANTALLAS_QUE_NO_SON_MIRAR.includes(x.pantalla));
  if (!enB.every((x) => typeof x.con_algo_que_hacer === 'boolean')) return null;
  return Math.round(suma(enB.filter((x) => x.con_algo_que_hacer).map((x) => x.seg ?? 0)) * 10) / 10;
}

export function medidasDe(leido, nombre = '') {
  const pegas = reg.comprobarArchivo(leido);
  const sirve = leido && typeof leido === 'object' && leido.cabecera && leido.cabecera.formato === reg.FORMATO && Array.isArray(leido.sucesos);
  if (!sirve) return { nombre, sirve: false, pegas };
  const { cabecera, sucesos } = leido;
  const r = reg.resumir({ cabecera, sucesos, estado: { puerta: null } });
  const avisos = [];
  if (JSON.stringify(r) !== JSON.stringify(leido.resumen)) avisos.push('el resumen del archivo no coincide con el que sale de sus sucesos: se usa el recalculado');

  const turno = r.respuestas.por_clase.turno;
  const ronda = r.respuestas.por_clase.ronda;

  // El Huerto: lo comprado en la parte B, las tareas acabadas después y cómo terminó.
  const obra = r.obras.find((o) => o.id === RAYAS.huerto.id && o.fase === 'parte-b') ?? null;
  const compra = sucesos.find((s) => s.tipo === 'compra' && s.id === RAYAS.huerto.id && s.fase === 'parte-b');
  const tareasTras = compra ? sucesos.filter((s) => s.tipo === 'tarea' && s.momento === 'acaba' && s.fase === 'parte-b' && s.t >= compra.t).length : 0;
  const huerto = obra ? {
    min_compra: obra.min_compra,
    min_mirando: obra.min_mirando,
    min_terminada: obra.min_terminada,
    min_inauguracion: obra.min_inauguracion,
    inaugurada_en: obra.inaugurada_en,
    tareas_despues: tareasTras,
  } : null;

  const delFinal = r.enunciados.del_final;
  const cortes = sucesos.filter((s) => s.tipo === 'pestana' && s.corte === true);
  const fases = [...new Set(sucesos.map((s) => s.fase))];
  const timbreDe = (fase) => r.timbres.find((t) => t.fase === fase) ?? null;
  const minutosDe = (fase) => (hay(r.seg_por_fase[fase]) ? r.seg_por_fase[fase] / 60 : null);

  return {
    nombre,
    sirve: true,
    pegas,
    avisos,
    puesto: cabecera.puesto,
    sesion: cabecera.sesion ?? null,
    fecha: cabecera.fecha,
    version_juego: cabecera.version_juego,
    // Jugada con los dibujos (prototipo/?dibujos): una prueba de cómo se ve, no un niño del piloto.
    dibujos: cabecera.dibujos === true,
    sucesos: sucesos.length,
    fases,
    termino: fases.includes('terminar'),
    // Hasta dónde llegó de verdad: cada fila de la tabla divide entre los que llegaron a lo suyo.
    parte_b_entera: timbreDe('parte-b') !== null,
    llego_a_las_puertas: fases.includes('puertas'),
    rato_final_entero: timbreDe('rato-final') !== null,
    min_de_parte_b: minutosDe('parte-b'),
    min_del_rato_final: minutosDe('rato-final'),
    timbres_por_boton: r.timbres.filter((t) => t.por === 'boton').map((t) => ({ fase: t.fase, min: t.min })),
    // Para cruzar con la hoja: lo quieto de la parte B fuera de una tarea, teniendo algo que hacer
    // («¿qué hago ahora?», fila 3), y el minuto en que pidió el timbre del rato final con el botón
    // («pregunta si ya ha terminado», fila 6). null si el archivo no lo trae.
    seg_quieto_en_b_con_algo: quietoEnB(sucesos),
    // (Desde la decisión 5 de Pablo, 30-11, el rato final ya no tiene ese botón: solo lo traen
    // los archivos de antes.)
    timbre_del_final_min: r.timbres.find((t) => t.fase === 'rato-final' && t.por === 'boton')?.min ?? null,
    // La puerta del maestro «#saltar» (decisión 6): desde qué fase y en qué minuto de ella; null si no.
    salto: r.salto ?? null,
    cortes: cortes.length,
    cortes_de_verdad: cortes.filter((s) => (s.seg_fuera ?? 0) >= RAYAS.corte_de_verdad_seg).length,
    fallos: r.fallos,
    // Fila 1
    seg_por_cliente: turno.seg_con_todo_por_cuenta,
    mediana_turno_seg: turno.mediana_seg,
    mediana_ronda_seg: ronda.mediana_seg,
    respuestas: r.respuestas.respuestas,
    a_la_primera: r.respuestas.a_la_primera,
    parte_a_la_primera: r.respuestas.respuestas > 0 ? r.respuestas.a_la_primera / r.respuestas.respuestas : null,
    con_tarea: r.tiempo_con_tarea.parte,
    con_tarea_en_b: r.tiempo_con_tarea.por_fase['parte-b'].parte,
    // Fila 2
    min_de_obra_por_min_de_tarea: r.adelanto.min_de_obra_por_min_de_tarea,
    tareas_con_obra: r.adelanto.tareas_con_obra,
    huerto,
    // Fila 3: juzga con los turnos y las rondas empezados en la parte B, por donde sea. Al lado,
    // como dato, las que fue a buscar (bocadillo, tecla o panel) y las que pulsó en «Lo siguiente».
    por_su_cuenta: r.tareas_en_b.por_su_cuenta,
    turnos_y_rondas: r.tareas_en_b.turnos_y_rondas ?? null,
    sin_que_se_lo_propongan: r.tareas_en_b.sin_que_se_lo_propongan,
    por_lo_siguiente: r.tareas_en_b.llego_por['lo-siguiente'],
    // Con qué empieza sus tareas (los archivos de antes de apuntarlo no lo traen).
    con_teclado: r.tareas_en_b.con?.teclado ?? 0,
    con_raton: r.tareas_en_b.con?.raton ?? 0,
    // Fila 4
    primera_puerta: r.puertas.primera,
    sitio_de_la_primera: r.puertas.sitio_de_la_primera,
    seg_en_puertas: r.puertas.seg,
    // Fila 5
    enunciados: delFinal.map((e) => ({ palabras: e.palabras, seg: e.seg, acerto: e.acerto })),
    lectura_mas_lenta_seg: r.enunciados.mas_lento_seg,
    lectura_mediana_seg: mediana(delFinal.map((e) => e.seg)),
    enunciados_de_la_puerta: r.enunciados.de_la_puerta.length,
    // Fila 6
    decisiones: r.decisiones.con_dos_o_mas,
    compras_en_b: r.decisiones.compras,
    variante: r.rato_final.variante,
    acciones_por_min: r.rato_final.acciones_por_min,
    // Lo quieto que se compara es lo de fuera de una tarea: pensar una cuenta no es aburrirse.
    seg_sin_tocar: r.rato_final.min > 0 ? r.rato_final.seg_sin_tocar_fuera_de_tarea : null,
    seg_quieto_con_cuenta: r.rato_final.min > 0 ? r.rato_final.seg_sin_tocar_con_cuenta : null,
    // Lo único que se puede comparar entre los dos grupos: quieto teniendo algo que hacer.
    seg_quieto_con_algo: r.rato_final.min > 0 ? r.rato_final.seg_quieto_con_algo_que_hacer ?? null : null,
    seg_quieto_sin_nada: r.rato_final.min > 0 ? r.rato_final.seg_quieto_sin_nada_que_hacer ?? null : null,
    seg_quieto_recien_ofrecido: r.rato_final.min > 0 ? r.rato_final.seg_quieto_recien_ofrecido ?? null : null,
    min_del_rato_final: r.rato_final.min > 0 ? r.rato_final.min : null,
    inauguraciones_del_final: r.rato_final.inauguraciones,
    // La llave corta (decisión 4): solo a quien llegó con todo lo de las partes A y B abierto.
    llave_corta: r.rato_final.llave_corta ?? null,
    llave_corta_inaugurada: r.rato_final.llave_corta_inaugurada === true,
    // Fila 7
    monedas: Object.fromEntries(['clic', 'arrastre'].map((manera) => {
      const x = r.monedas[manera];
      return [manera, { veces: x.veces, seg_por_cantidad: x.veces ? x.seg / x.veces : null, quitadas: x.quitadas, fuera: x.fuera, saltadas: x.saltadas ?? 0, seg_de_la_segunda: x.seg_de_la_segunda ?? null }];
    })),
    // Lo de fuera de la tabla
    primer_acierto_seg: r.parte_a.primer_acierto_seg,
    primera_inauguracion_seg: r.parte_a.primera_inauguracion_seg,
    abrio_la_cancela: sucesos.some((s) => s.tipo === 'inauguracion' && s.id === 'cancela' && s.fase === 'parte-a'),
    inauguraciones_en_b: r.inauguraciones['parte-b'],
  };
}

// ---------------------------------------------------------------------------------------------
// De las medidas de todos, la tabla
// ---------------------------------------------------------------------------------------------

const fila = (n, seMide, estado, resultado, raya, porQue, supuesto = false) => ({
  n, se_mide: seMide, estado, resultado, raya, por_que: porQue, supuesto,
  que_se_hace: QUE_SE_HACE[n] ?? null, lo_mira_el_maestro: LO_MIRA_EL_MAESTRO[n] ?? null,
});

/**
 * Juzga las medidas de todos los puestos. Devuelve { n, filas, otras } con las siete filas de
 * la tabla y las tres cosas de fuera. Cada una lleva su «estado»:
 *   'mal'           cruza su raya
 *   'bien'          no la cruza
 *   'sin-raya'      el concepto no le pone raya (fila 7)
 *   'no-concluyente' los archivos no dejan juzgarla (fila 4: la elección sigue al sitio)
 *   'faltan-datos'  ningún archivo trae con qué decirlo
 */
export function juzgar(puestos) {
  const n = puestos.length;
  const de = (campo) => puestos.map((p) => p[campo]);
  const conDato = (campo) => puestos.filter((p) => hay(p[campo]));

  // Quién jugó la parte B hasta su timbre. Una sesión cortada (un ordenador que falla) no es un
  // niño entero: no entra en las medianas de la fila 1, ni en «no terminó el Huerto» de la fila 2,
  // ni en las filas 3 y 6. Se nombra a los que se dejan fuera.
  const jugaronB = puestos.filter((p) => (p.fases ? p.fases.includes('parte-b') : true));
  const enteraB = jugaronB.filter((p) => p.parte_b_entera !== false);
  const fueraDeB = puestos.filter((p) => !enteraB.includes(p));
  const noEntran = (enQue) => (fueraDeB.length ? ` No entran ${enQue}, porque no llegaron al timbre de la parte B: ${nombres(fueraDeB)}.` : '');

  // --- 1. Segundos reales por cuenta y respuestas por jornada ---
  // Las respuestas «por jornada» son las de quien jugó la jornada entera.
  const deB = (campo) => enteraB.map((p) => p[campo]);
  const conTurno = enteraB.filter((p) => hay(p.seg_por_cliente));
  const segClase = mediana(deB('seg_por_cliente'));
  const pocas = enteraB.filter((p) => (p.respuestas ?? 0) < RAYAS.respuestas_como_poco);
  let f1;
  if (conTurno.length === 0) {
    f1 = fila(1, 'Segundos reales por cuenta y respuestas por jornada', 'faltan-datos', `Ningún archivo con la parte B entera trae un turno acabado.${noEntran('en esta fila')}`, '', 'no hay turnos');
  } else {
    const fuera = segClase < RAYAS.seg_por_cliente.desde || segClase > RAYAS.seg_por_cliente.hasta;
    const m = enteraB.length;
    const mitadSinLlegar = pocas.length * 2 >= m;
    const motivos = [];
    if (fuera) motivos.push(`la mediana de la clase (${num(segClase)} s por cliente) cae fuera de los ${RAYAS.seg_por_cliente.desde} a ${RAYAS.seg_por_cliente.hasta}`);
    if (mitadSinLlegar) motivos.push(`${deTantos(pocas.length, m)} no llegan a ${RAYAS.respuestas_como_poco} respuestas (${nombres(pocas)})`);
    f1 = fila(1, 'Segundos reales por cuenta y respuestas por jornada', motivos.length ? 'mal' : 'bien',
      `Por cliente, con todo: mediana de la clase ${num(segClase)} s (${rango(deB('seg_por_cliente'))}; ${deTantos(conTurno.length, m)} con algún turno acabado). `
      + `Hasta confirmar: ${num(mediana(deB('mediana_turno_seg')))} s en turno y ${num(mediana(deB('mediana_ronda_seg')))} s en ronda. `
      + `Respuestas en las partes A y B: mediana ${num(mediana(deB('respuestas')))} (${rango(deB('respuestas'), 0)}); a la primera, ${porCiento(mediana(deB('parte_a_la_primera')))}. `
      + `No llegan a ${RAYAS.respuestas_como_poco}: ${deTantos(pocas.length, m)}. Tiempo con tarea: ${porCiento(mediana(deB('con_tarea')))}. `
      + 'Ojo al leerlo: en el reparto del escalón 1 el montón se ve y se puede contar (es aprender a llenar, no dividir); y en una hora casi nadie pasa del escalón 1 de sumar y restar.'
      + noEntran('en estas medianas'),
      `Mediana de la clase fuera de ${RAYAS.seg_por_cliente.desde} a ${RAYAS.seg_por_cliente.hasta} s por cliente, o la mitad no llega a ${RAYAS.respuestas_como_poco} respuestas (supuesto del plan)`,
      motivos.join('; ') || 'dentro de lo simulado', true);
  }

  // --- 2. La misma obra con ayuda y sin ella ---
  const aciertan = puestos.filter((p) => hay(p.parte_a_la_primera) && p.parte_a_la_primera >= RAYAS.aciertos_como_poco && hay(p.min_de_obra_por_min_de_tarea));
  const adelantanPoco = aciertan.filter((p) => p.min_de_obra_por_min_de_tarea < RAYAS.min_de_obra_por_min_de_tarea);
  const conHuerto = puestos.filter((p) => p.huerto);
  // «No lo terminó» solo se le puede decir a quien tuvo la parte B entera para terminarlo.
  const debian = conHuerto.filter((p) => enteraB.includes(p) && p.huerto.min_compra <= RAYAS.huerto.comprado_antes_del_min && p.huerto.tareas_despues >= RAYAS.huerto.tareas);
  const huertoCortado = conHuerto.filter((p) => !enteraB.includes(p) && !hay(p.huerto.min_terminada) && !hay(p.huerto.min_inauguracion));
  const sinTerminar = debian.filter((p) => !hay(p.huerto.min_terminada) && !hay(p.huerto.min_inauguracion));
  const sinCinta = conHuerto.filter((p) => hay(p.huerto.min_terminada) && !hay(p.huerto.min_inauguracion));
  const inauguran = conHuerto.filter((p) => hay(p.huerto.min_inauguracion));
  let f2;
  if (conDato('min_de_obra_por_min_de_tarea').length === 0 && conHuerto.length === 0) {
    f2 = fila(2, 'A qué minuto se inaugura la misma obra con ayuda y sin ella', 'faltan-datos', 'Nadie ha hecho una tarea con una obra en marcha ni ha comprado el Huerto.', '', 'no hay obras con tareas');
  } else {
    const motivos = [];
    if (adelantanPoco.length) motivos.push(`${nombres(adelantanPoco)} acierta la mitad o más y adelanta menos de ${RAYAS.min_de_obra_por_min_de_tarea} (${adelantanPoco.map((p) => num(p.min_de_obra_por_min_de_tarea, 2)).join('; ')})`);
    // «No lo inaugura» solo dice algo de la regla si el niño acertaba: quien lo falla todo va
    // igual que quien mira, y eso es lo que la regla quiere. Como en la primera condición, la raya
    // se mira en quien acierta a la primera la mitad o más (supuesto: la letra del plan no lo
    // dice). A los demás se les nombra en la casilla, sin que la fila salga mal.
    const aciertaLaMitad = (p) => hay(p.parte_a_la_primera) && p.parte_a_la_primera >= RAYAS.aciertos_como_poco;
    const sinTerminarAcertando = sinTerminar.filter(aciertaLaMitad);
    const sinTerminarFallando = sinTerminar.filter((p) => !aciertaLaMitad(p));
    if (sinTerminarAcertando.length) {
      motivos.push(`${nombres(sinTerminarAcertando)} compró el Huerto en los ${RAYAS.huerto.comprado_antes_del_min} primeros minutos, hizo ${RAYAS.huerto.tareas} tareas o más, acertó a la primera ${sinTerminarAcertando.map((p) => porCiento(p.parte_a_la_primera)).join('; ')} y no lo terminó`);
    }
    const terminan = conHuerto.filter((p) => hay(p.huerto.min_terminada));
    f2 = fila(2, 'A qué minuto se inaugura la misma obra con ayuda y sin ella', motivos.length ? 'mal' : 'bien',
      `Minutos de obra por minuto de tarea, en las tareas de la parte B empezadas por su cuenta y mientras la obra seguía en marcha: mediana ${num(mediana(de('min_de_obra_por_min_de_tarea')), 2)} (${rango(de('min_de_obra_por_min_de_tarea'), 2)}; ${deTantos(conDato('min_de_obra_por_min_de_tarea').length, n)} tienen alguna). `
      + `El robot lento (${ROBOT_LENTO.fecha}), sin que la regla falle, adelanta ${num(ROBOT_LENTO.veces_mediana)} veces lo que mirando y en su peor partida ${num(ROBOT_LENTO.veces_peor)}: si quien cruza la raya va tan despacio como él, se mira antes el tamaño de sus tareas que la regla. `
      + `El Huerto: lo compran ${deTantos(conHuerto.length, n)}, en el minuto ${num(mediana(conHuerto.map((p) => p.huerto.min_compra)))} de la parte B; `
      + `la obra termina en ${deTantos(terminan.length, conHuerto.length)}, en el minuto ${num(mediana(terminan.map((p) => p.huerto.min_terminada)))}, `
      + `y cortan la cinta ${deTantos(inauguran.length, conHuerto.length)}, en el minuto ${num(mediana(inauguran.map((p) => p.huerto.min_inauguracion)))} (la cinta espera a que acabe la tarea abierta: con «mirando» se compara el minuto en que termina la obra). `
      + `Mirando habría terminado en el ${num(mediana(conHuerto.map((p) => p.huerto.min_mirando)))}.`
      + (sinCinta.length ? ` Terminado, pero con la cinta sin cortar al sonar el timbre: ${nombres(sinCinta)}.` : '')
      + (sinTerminarFallando.length ? ` Aviso, sin que la fila salga mal: ${nombres(sinTerminarFallando)} compró el Huerto pronto, hizo ${RAYAS.huerto.tareas} tareas o más y no lo terminó, pero acertó a la primera menos de la mitad (${sinTerminarFallando.map((p) => porCiento(p.parte_a_la_primera)).join('; ')}): quien lo falla todo va igual que quien mira, y eso no es un fallo de la regla.` : '')
      + (huertoCortado.length ? ` Con el Huerto comprado y la sesión cortada antes del timbre (no se juzga si lo habrían terminado): ${nombres(huertoCortado)}.` : ''),
      `Alguno que acierta a la primera la mitad o más adelanta menos de ${RAYAS.min_de_obra_por_min_de_tarea} minutos de obra por minuto de tarea; o alguno que compró el Huerto en los ${RAYAS.huerto.comprado_antes_del_min} primeros minutos e hizo ${RAYAS.huerto.tareas} tareas no lo inaugura (supuesto: también aquí, si acierta a la primera la mitad o más)`,
      motivos.join('; ') || 'nadie cruza la raya');
  }

  // --- 3. Un segundo turno sin que nadie se lo diga ---
  // Entran los que jugaron la parte B hasta su timbre: una sesión cortada a mitad no es un niño
  // que «no hizo nada». Se juzga como dice el plan (apartado 10, fila 3): niños que en la parte B
  // empiezan por su cuenta al menos un turno o una ronda, venga de donde venga. Antes se dejaba
  // fuera la línea de «Lo siguiente», pero esa misma línea se pulsa con el ratón («lo-siguiente»)
  // o con la tecla que enseña («tecla»): el veredicto dependía del aparato y no del niño. La
  // cuenta de gestión («Lo calculo yo») no es atender un turno: no convierte un «no» en «sí».
  // El reparto por vía (lo que fue a buscar y lo que pulsó en la lista) se da al lado, sin decidir.
  const cuantasPorSuCuenta = (p) => p.turnos_y_rondas ?? p.por_su_cuenta ?? p.sin_que_se_lo_propongan ?? 0;
  const cuantasBuscadas = (p) => p.sin_que_se_lo_propongan ?? 0;
  const solos = enteraB.filter((p) => cuantasPorSuCuenta(p) >= 1);
  const dosOMas = enteraB.filter((p) => cuantasPorSuCuenta(p) >= 2);
  const buscadas = enteraB.filter((p) => cuantasBuscadas(p) >= 1);
  const f3 = enteraB.length === 0
    ? fila(3, 'Cuántos atienden un segundo turno sin que nadie se lo diga', 'faltan-datos', 'Ningún archivo llega al timbre de la parte B.', '', 'no hay parte B entera')
    : fila(3, 'Cuántos atienden un segundo turno sin que nadie se lo diga', solos.length < RAYAS.por_su_cuenta * enteraB.length ? 'mal' : 'bien',
      `Empiezan por su cuenta al menos un turno o una ronda en la parte B (por un bocadillo, una tecla, el panel de una caja o una línea de «Lo siguiente»; la cuenta de «Lo calculo yo» no cuenta): ${deTantos(solos.length, enteraB.length)}. Dos o más: ${deTantos(dosOMas.length, enteraB.length)}. `
      + `Como dato, sin que decida: al menos una por bocadillo, tecla o panel, ${deTantos(buscadas.length, enteraB.length)}; `
      + `tareas por su cuenta, mediana ${num(mediana(enteraB.map(cuantasBuscadas)), 0)} por bocadillo, tecla o panel y ${num(mediana(enteraB.map((p) => p.por_lo_siguiente ?? 0)), 0)} pulsando una línea de «Lo siguiente» con el ratón (con el teclado, la misma línea se apunta como tecla).`
      + (solos.length < enteraB.length ? ` Ningún turno ni ronda por su cuenta: ${nombres(enteraB.filter((p) => !solos.includes(p)))}.` : '')
      + ` Empiezan sus tareas sobre todo con el teclado ${deTantos(enteraB.filter((p) => (p.con_teclado ?? 0) > (p.con_raton ?? 0)).length, enteraB.length)} y con el ratón ${deTantos(enteraB.filter((p) => (p.con_raton ?? 0) > (p.con_teclado ?? 0)).length, enteraB.length)}.`
      + (enteraB.some((p) => hay(p.seg_quieto_en_b_con_algo))
        ? ` Para cruzar con «pregunta qué hago ahora» de la hoja: quietos en la parte B teniendo algo que hacer, mediana ${num(mediana(enteraB.map((p) => p.seg_quieto_en_b_con_algo).filter(hay)), 0)} s; más de un minuto, ${nombres(enteraB.filter((p) => (p.seg_quieto_en_b_con_algo ?? 0) > 60)) || 'nadie'}.`
        : '')
      + noEntran('en esta fila'),
      `Son menos de 6 de 10${enteraB.length === 10 ? '' : ` (con ${enteraB.length} que jugaron la parte B entera, menos de ${num(RAYAS.por_su_cuenta * enteraB.length)})`}`,
      `${deTantos(solos.length, enteraB.length)}`);

  // --- 4. Qué eligen tras el timbre cuando nada paga ---
  const enPuertas = puestos.filter((p) => p.llego_a_las_puertas !== false && (p.fases?.includes('puertas') ?? true));
  const eligen = enPuertas.filter((p) => hay(p.primera_puerta));
  const cuenta = {};
  for (const p of eligen) cuenta[p.primera_puerta] = (cuenta[p.primera_puerta] ?? 0) + 1;
  const mates = cuenta[RAYAS.puerta_de_las_matematicas] ?? 0;
  const enElPrimerSitio = eligen.filter((p) => p.sitio_de_la_primera === 1).length;
  // ¿Eligen las matemáticas, o eligen la primera puerta? Se mira aparte a quien NO las tenía en
  // el primer sitio: con diez puestos, «¿Qué operación es?» sale la primera en tres.
  const matesNoPrimera = eligen.filter((p) => p.primera_puerta === RAYAS.puerta_de_las_matematicas && p.sitio_de_la_primera !== 1).length;
  const conSitio = eligen.filter((p) => hay(p.sitio_de_la_primera));
  const sigueAlSitio = conSitio.length >= 4 && enElPrimerSitio > RAYAS.sigue_al_sitio * conSitio.length;
  const segDe = (puerta) => mediana(puestos.map((p) => p.seg_en_puertas?.[puerta]).filter(hay));
  const f4 = eligen.length === 0
    ? fila(4, 'Qué eligen tras el timbre cuando nada paga', 'faltan-datos', 'Nadie ha abierto ninguna puerta.', '', 'no hay puertas')
    : fila(4, 'Qué eligen tras el timbre cuando nada paga', sigueAlSitio ? 'no-concluyente' : mates < RAYAS.matematicas * enPuertas.length - 1e-9 ? 'mal' : 'bien',
      `Primera puerta, entre los ${enPuertas.length} que llegaron a las puertas: ${Object.entries(cuenta).sort((a, b) => b[1] - a[1]).map(([puerta, veces]) => `${puerta} ${veces}`).join(', ')}`
      + `${eligen.length < enPuertas.length ? `; ninguna, ${enPuertas.length - eligen.length} (${nombres(enPuertas.filter((p) => !hay(p.primera_puerta)))})` : ''}. `
      + `Eligen la del primer sitio: ${deTantos(enElPrimerSitio, eligen.length)} (con seis órdenes y diez puestos, una puerta sale la primera en cuatro puestos y las otras dos en tres). `
      + `Eligen «¿Qué operación es?» sin tenerla en el primer sitio: ${matesNoPrimera}. `
      + (sigueAlSitio ? `**Ojo: casi todos eligen la puerta del primer sitio** (más de la mitad). La elección sigue al sitio y no a la puerta: la fila no se juzga, ni bien ni mal. Lo que sí dice algo es cuántos eligen las matemáticas sin tenerlas en el primer sitio (${matesNoPrimera}), al lado de la hoja («elige lo mismo que el de al lado»). ` : '')
      + `Segundos dentro (mediana de quien entra): ${['decorar', 'album', 'operaciones'].map((puerta) => `${puerta} ${num(segDe(puerta), 0)}`).join(', ')}.`
      + (enPuertas.length < n ? ` No entran, porque no llegaron a las puertas: ${nombres(puestos.filter((p) => !enPuertas.includes(p)))}.` : ''),
      `Menos de un tercio elige las matemáticas: 3 o menos de 10${enPuertas.length === 10 ? '' : ` (con ${enPuertas.length} que llegaron a las puertas, menos de ${num(RAYAS.matematicas * enPuertas.length)})`}`,
      `${deTantos(mates, enPuertas.length)} eligen primero «¿Qué operación es?»`);

  // --- 5. Cuánto tarda en leer un enunciado el cuarto más lento ---
  const leen = conDato('lectura_mas_lenta_seg');
  let f5;
  if (leen.length === 0) {
    f5 = fila(5, 'Cuánto tarda en leer un enunciado el cuarto más lento', 'faltan-datos', 'Ningún archivo trae los tres enunciados del final.', '', 'no hay enunciados');
  } else {
    const puestoEnLaCola = Math.ceil(leen.length / 4); // con diez, el tercero más lento
    const deMasAMenos = [...leen].sort((a, b) => b.lectura_mas_lenta_seg - a.lectura_mas_lenta_seg);
    const elDeLaRaya = deMasAMenos[puestoEnLaCola - 1];
    const conMediana = [...leen].sort((a, b) => b.lectura_mediana_seg - a.lectura_mediana_seg)[puestoEnLaCola - 1];
    const porPalabras = [...new Set(leen.flatMap((p) => p.enunciados.map((e) => e.palabras)))].sort((a, b) => a - b)
      .map((palabras) => `${palabras} palabras, ${num(mediana(leen.flatMap((p) => p.enunciados.filter((e) => e.palabras === palabras).map((e) => e.seg))))} s`);
    const incompletos = leen.filter((p) => p.enunciados.length < 3);
    f5 = fila(5, 'Cuánto tarda en leer un enunciado el cuarto más lento', elDeLaRaya.lectura_mas_lenta_seg > RAYAS.lectura_seg ? 'mal' : 'bien',
      `El ${puestoEnLaCola}.º más lento de ${leen.length} (${nombreDe(elDeLaRaya)}) tarda ${num(elDeLaRaya.lectura_mas_lenta_seg)} s en su enunciado más lento; `
      + `con la mediana de sus tres, ${num(conMediana.lectura_mediana_seg)} s. El más lento de todos: ${num(deMasAMenos[0].lectura_mas_lenta_seg)} s (${nombreDe(deMasAMenos[0])}). `
      + `Mediana de la clase: ${porPalabras.join('; ')}. Es leer y decidir, no solo leer.`
      + (incompletos.length ? ` Con menos de tres enunciados: ${nombres(incompletos)}.` : ''),
      `Pasa de unos ${RAYAS.lectura_seg} segundos`,
      `${num(elDeLaRaya.lectura_mas_lenta_seg)} s`);
  }

  // --- 6. Decisiones con dos opciones, y si la variante sin cuentas aburre ---
  // Las decisiones, entre los que jugaron la parte B entera; el rato final, entre los que lo
  // jugaron hasta su timbre. «Quieto» es lo de fuera de una tarea: pensar una cuenta no cuenta.
  const medDecisiones = mediana(enteraB.map((p) => p.decisiones));
  const grupo = (variante) => puestos.filter((p) => p.variante === variante && hay(p.seg_sin_tocar) && p.rato_final_entero !== false);
  const con = grupo('con-cuentas');
  const sin = grupo('sin-cuentas');
  // Lo que se compara es lo quieto TENIENDO ALGO QUE HACER. Los segundos quietos a secas no
  // valen: sin cuentas casi todo el rato no hay nada que pulsar. Si algún archivo es de antes de
  // apuntarlo, no se juzga con los archivos: queda para la hoja y la pregunta a mano alzada.
  const seSabe = [...con, ...sin].every((p) => hay(p.seg_quieto_con_algo));
  const quietoCon = seSabe ? media(con.map((p) => p.seg_quieto_con_algo)) : null;
  const quietoSin = seSabe ? media(sin.map((p) => p.seg_quieto_con_algo)) : null;
  // «El doble» se mira POR MINUTO JUGADO (ronda 4). Desde la decisión 5 de Pablo (30-11) el rato
  // final no tiene «Tocar el timbre ya» y todos juegan sus ocho minutos; con archivos de antes, un
  // grupo que cortaba en el minuto 6 y otro que jugaba sus 8 no tenían el mismo tiempo para estar
  // quietos. Por minuto vale para los dos casos. Sin los minutos (archivos de antes), en bruto.
  const porMinuto = (g) => {
    if (!g.every((p) => hay(p.min_del_rato_final) && p.min_del_rato_final > 0)) return null;
    return media(g.map((p) => p.seg_quieto_con_algo / p.min_del_rato_final));
  };
  const ritmoCon = seSabe ? porMinuto(con) : null;
  const ritmoSin = seSabe ? porMinuto(sin) : null;
  const elDoble = hay(ritmoCon) && hay(ritmoSin) ? ritmoSin >= RAYAS.quieto_el_doble * ritmoCon : quietoSin >= RAYAS.quieto_el_doble * quietoCon;
  const aburre = seSabe && sin.length > 0 && con.length > 0 && quietoSin >= RAYAS.quieto_como_poco_seg && elDoble;
  // Pedir el timbre antes de tiempo era lo que la hoja llama «pregunta si ya ha terminado». Desde
  // la decisión 5 no se puede: solo lo traen los archivos de antes, y solo entonces se dice.
  const pidenElTimbre = (g) => g.filter((p) => hay(p.timbre_del_final_min));
  const timbresDe = (g) => (pidenElTimbre(g).length
    ? `; ${deTantos(pidenElTimbre(g).length, g.length)} piden el timbre antes (${pidenElTimbre(g).map((p) => `${nombreDe(p)}, minuto ${num(p.timbre_del_final_min)}`).join('; ')})`
    : '');
  // La llave corta (decisión 4): a quién le tocó y quién cortó su cinta.
  const llavesDe = (g) => {
    const con = g.filter((p) => p.llave_corta);
    if (!con.length) return '';
    return `; llave corta a ${deTantos(con.length, g.length)} (${con.map((p) => `${nombreDe(p)}${p.llave_corta_inaugurada ? ', inaugurada' : ', sin inaugurar'}`).join('; ')})`;
  };
  let f6;
  if (enteraB.length === 0) {
    f6 = fila(6, 'Cuántas decisiones con dos opciones toman, y si la variante sin cuentas aburre', 'faltan-datos', 'Ningún archivo llega al timbre de la parte B.', '', 'no hay parte B entera');
  } else {
    const motivos = [];
    if (medDecisiones < RAYAS.decisiones) motivos.push(`la mediana de decisiones es ${num(medDecisiones)}`);
    if (aburre) motivos.push(`el grupo sin cuentas pasa quieto, teniendo algo que hacer, ${num(quietoSin, 0)} s y el otro ${num(quietoCon, 0)} s${hay(ritmoSin) ? ` (por minuto jugado, ${num(ritmoSin)} s frente a ${num(ritmoCon)} s)` : ''} (supuesto del plan: el doble)`);
    const unGrupo = (nombre, g) => `${nombre} (${g.length}): ${num(media(g.map((p) => p.acciones_por_min)))} acciones por minuto, `
      + (seSabe ? `${num(media(g.map((p) => p.seg_quieto_con_algo)), 0)} s quietos teniendo algo que hacer y ${num(media(g.map((p) => p.seg_quieto_sin_nada)), 0)} s sin nada que hacer${g.some((p) => (p.seg_quieto_recien_ofrecido ?? 0) > 0) ? ` (más ${num(media(g.map((p) => p.seg_quieto_recien_ofrecido ?? 0)), 0)} s de reaccionar a algo recién salido)` : ''}${g.some((p) => hay(p.min_del_rato_final)) ? `, en ${num(media(g.filter((p) => hay(p.min_del_rato_final)).map((p) => p.min_del_rato_final)))} min de rato` : ''}` : `${num(media(g.map((p) => p.seg_sin_tocar)), 0)} s quietos fuera de una tarea (estos archivos no dicen si había algo que hacer)`)
      + `${g.some((p) => (p.seg_quieto_con_cuenta ?? 0) > 0) ? ` (y ${num(media(g.map((p) => p.seg_quieto_con_cuenta ?? 0)), 0)} s pensando una cuenta, que no se comparan)` : ''}, ${num(media(g.map((p) => p.inauguraciones_del_final)))} inauguraciones`
      + `${seSabe && hay(porMinuto(g)) ? `; quieto con algo que hacer por minuto jugado: ${num(porMinuto(g))} s` : ''}${timbresDe(g)}${llavesDe(g)}`;
    f6 = fila(6, 'Cuántas decisiones con dos opciones toman, y si la variante sin cuentas aburre', motivos.length ? 'mal' : 'bien',
      `Compras de la parte B con dos o más obras posibles, entre los ${enteraB.length} que la jugaron entera: mediana ${num(medDecisiones)} (${rango(enteraB.map((p) => p.decisiones), 0)}); llegan a tres ${deTantos(enteraB.filter((p) => p.decisiones >= RAYAS.decisiones).length, enteraB.length)}. `
      + `El robot medio (${ROBOT_MEDIO.fecha}): mediana ${ROBOT_MEDIO.decisiones_mediana}, y llega a tres en ${ROBOT_MEDIO.llega_a_tres} de ${ROBOT_MEDIO.de} partidas: si los niños dan dos, puede ser el prototipo con una sola cuadrilla; si dan menos que el robot, son ellos. `
      + `Rato final, medias por grupo: ${unGrupo('con cuentas', con)}; ${unGrupo('sin cuentas', sin)}. `
      + 'Lo quieto se compara por minuto jugado (el rato final ya no tiene «Tocar el timbre ya»: todos juegan sus ocho minutos). '
      + (sin.length > 0 && sin.every((p) => (p.inauguraciones_del_final ?? 0) === 0)
        ? '**Ojo: nadie del grupo sin cuentas inaugura nada en el rato final.** Quien llega con la parte B comprada recibe la llave corta (el Aula nueva), pero sin cuentas solo la termina si llega con ladrillos para comprarla nada más empezar (sumando la caja de la noche) y con 5 luces o más en el farol, y jugando en Chromium no se llegó así; las otras tres llaves no se terminan en 8 minutos: ese grupo pudo no tener premio, y lo que diga de «aburre» puede ser por eso y no por las cuentas. '
        : '')
      + 'Sin cuentas hay algo nuevo cada 22 o 23 segundos (una luz del farol o la caja de un cliente, por turnos), pero menos que hacer que con cuentas, y sus acciones por minuto no se comparan: lo que se compara es lo quieto teniendo algo que hacer desde hacía veinte segundos o más (la misma vara para los dos grupos; lo que sale tras una espera y se pulsa enseguida no cuenta)'
      + (seSabe ? '.' : ', y estos archivos no lo traen: «aburre» se decide solo con la hoja y con la pregunta a mano alzada.')
      + noEntran('en las decisiones'),
      `La mediana es menor de ${RAYAS.decisiones}. Para «aburre» no hay cifra en el concepto: (supuesto) el grupo sin cuentas pasa quieto, teniendo algo que hacer desde hacía veinte segundos o más, el doble que el otro (y al menos ${RAYAS.quieto_como_poco_seg} s de media), o tres de sus cinco tienen rayas en la hoja`,
      motivos.join('; ') || 'nadie cruza la raya (falta mirar las rayas de la hoja y la pregunta a mano alzada)');
  }

  // --- 7. Clic frente a arrastre en el cajón de monedas ---
  const conMonedas = puestos.filter((p) => p.monedas && (p.monedas.clic.veces > 0 || p.monedas.arrastre.veces > 0 || (p.monedas.clic.saltadas ?? 0) + (p.monedas.arrastre.saltadas ?? 0) > 0));
  const unaManera = (manera) => {
    const g = conMonedas.filter((p) => p.monedas[manera].veces > 0);
    const saltadas = suma(conMonedas.map((p) => p.monedas[manera].saltadas ?? 0));
    return `${manera}: ${num(mediana(g.map((p) => p.monedas[manera].seg_por_cantidad)))} s por cantidad (la segunda de cada niño, sin el rato de leer cómo se hace: ${num(mediana(g.map((p) => p.monedas[manera].seg_de_la_segunda)))} s), ${suma(g.map((p) => p.monedas[manera].quitadas))} quitadas y ${suma(g.map((p) => p.monedas[manera].fuera))} soltadas fuera en ${suma(g.map((p) => p.monedas[manera].veces))} cantidades${saltadas ? `; ${saltadas} dejadas sin juntar («Pasar a la siguiente»)` : ''}`;
  };
  const f7 = conMonedas.length === 0
    ? fila(7, 'Clic frente a arrastre en el cajón de monedas', 'faltan-datos', 'Ningún archivo trae el cajón de monedas.', 'No tiene raya', 'no hay monedas')
    : fila(7, 'Clic frente a arrastre en el cajón de monedas', 'sin-raya',
      `Lo hacen ${conMonedas.length} (${nombres(conMonedas)}). Con ${unaManera('clic')}. Con ${unaManera('arrastre')}.`,
      'No tiene raya', 'se elige con lo que se vea');

  // --- Las tres cosas de fuera de la tabla ---
  const acierto = mediana(de('primer_acierto_seg'));
  const inauguracion = mediana(de('primera_inauguracion_seg'));
  const sinAcierto = !hay(acierto) || acierto >= RAYAS.primer_acierto_seg;
  const sinInauguracion = !hay(inauguracion) || inauguracion >= RAYAS.primera_inauguracion_seg;
  const o1 = {
    id: 'primeros-minutos', se_mide: 'Los objetivos de los primeros cinco minutos',
    estado: conDato('primer_acierto_seg').length === 0 && conDato('primera_inauguracion_seg').length === 0 ? 'faltan-datos' : sinAcierto || sinInauguracion ? 'mal' : 'bien',
    resultado: `Primer acierto: mediana en el segundo ${num(acierto, 0)} (${rango(de('primer_acierto_seg'), 0)}). Primera inauguración: mediana en el segundo ${num(inauguracion, 0)} (${rango(de('primera_inauguracion_seg'), 0)}). `
      + `Ven abrirse la cancela antes del tope de la parte A: ${deTantos(puestos.filter((p) => p.abrio_la_cancela).length, n)}.`,
    raya: `Primer acierto antes del minuto 1 y primera inauguración antes del minuto 2, en la mediana`,
    que_se_hace: 'Se recorta el arranque antes de nada.',
  };
  const tareaEnB = mediana(de('con_tarea_en_b'));
  const o2 = {
    id: 'indicador-60', se_mide: 'El indicador del 60 %',
    estado: !hay(tareaEnB) ? 'faltan-datos' : tareaEnB < RAYAS.con_tarea.desde || tareaEnB > RAYAS.con_tarea.hasta ? 'mal' : 'bien',
    resultado: `Parte de la parte B con una tarea delante: mediana ${porCiento(tareaEnB)} (${puestos.filter((p) => hay(p.con_tarea_en_b)).map((p) => Math.round(p.con_tarea_en_b * 100)).sort((a, b) => a - b).join(', ')}). `
      + `Contando también la parte A: ${porCiento(mediana(de('con_tarea')))}. El robot medio dio un ${porCiento(ROBOT_MEDIO.con_tarea_en_b)}.`,
    raya: `Entre el ${Math.round(RAYAS.con_tarea.desde * 100)} y el ${Math.round(RAYAS.con_tarea.hasta * 100)} %`,
    que_se_hace: hay(tareaEnB) && tareaEnB > RAYAS.con_tarea.hasta ? 'Sale por arriba: hay poca espera. El concepto solo dice qué hacer si baja.' : 'Si baja, se acortan las esperas; no se recortan las inauguraciones.',
  };
  // «El más lento» es el que trabaja más despacio, no el que eligió no trabajar: se busca entre
  // los que hicieron al menos dos tareas en la parte B (un turno, una ronda o una cuenta de
  // gestión). Quien no hizo ninguna o solo una se nombra aparte: la regla de los turnos cortos no
  // tiene nada que ver con él.
  const trabajan = enteraB.filter((p) => (p.por_su_cuenta ?? 0) >= 2);
  const casiNada = enteraB.filter((p) => !trabajan.includes(p));
  const enB = enteraB.map((p) => p.inauguraciones_en_b);
  const enBTrabajando = trabajan.map((p) => p.inauguraciones_en_b);
  const diferencia = hay(mediana(enB)) && enBTrabajando.length > 0 ? mediana(enB) - menor(enBTrabajando) : null;
  const masLentos = trabajan.filter((p) => p.inauguraciones_en_b === menor(enBTrabajando));
  const o3 = {
    id: 'el-mas-lento', se_mide: 'La diferencia entre el más lento y la mediana',
    estado: !hay(diferencia) ? 'faltan-datos' : diferencia > RAYAS.diferencia_de_inauguraciones ? 'mal' : 'bien',
    resultado: `Inauguraciones en la parte B: mediana ${num(mediana(enB))}; entre los que hicieron dos tareas o más, quien menos, ${num(menor(enBTrabajando), 0)} (${nombres(masLentos)}). Diferencia: ${num(diferencia)}.`
      + (casiNada.length ? ` No entran como «el más lento», porque hicieron una tarea o ninguna en la parte B (eso no lo arreglan los turnos cortos): ${casiNada.map((p) => `${nombreDe(p)} (${num(p.por_su_cuenta ?? 0, 0)} tareas, ${num(p.inauguraciones_en_b, 0)} inauguraciones)`).join(', ')}.` : ''),
    raya: 'Mayor de «un arreglo»',
    que_se_hace: 'Lo primero que se corrige es el tamaño de los turnos cortos.',
  };

  return { n, filas: [f1, f2, f3, f4, f5, f6, f7], otras: [o1, o2, o3] };
}

// ---------------------------------------------------------------------------------------------
// Todo junto
// ---------------------------------------------------------------------------------------------

/**
 * Analiza lo leído por leerRutas(). Devuelve { puestos, n, filas, otras, avisos, mal }.
 * Un archivo que no es del piloto no entra; si hay dos del mismo puesto, entra el más largo.
 * Si hay archivos de varios días (el del ensayo general que se quedó en la carpeta), entran
 * solo los del día con más archivos, o los de «fecha» ('AAAA-MM-DD'); con fecha 'todas', todos.
 */
export function analizar(archivos, { fecha = null } = {}) {
  const avisos = [];
  const urgentes = []; // lo que va arriba del todo: cambia cuántos niños hay
  // Una sesión es su puesto y su identificador. La misma sesión descargada dos veces (cinco
  // Intros sobre «Descargar») es un solo niño: se usa el archivo más largo, sin ruido.
  const porSesion = new Map();
  const fantasmas = [];
  const conDibujos = []; // las jugadas con «?dibujos»: se apartan
  for (const a of archivos) {
    if (a.error) { avisos.push(`${a.nombre}: ${a.error}. No entra en la tabla.`); continue; }
    const m = medidasDe(a.leido, a.nombre);
    if (!m.sirve) { avisos.push(`${a.nombre}: no es un archivo del piloto (${m.pegas.slice(0, 2).join('; ')}). No entra en la tabla.`); continue; }
    // Una sesión jugada con los dibujos (su cabecera lo dice) es de quien probaba cómo se ve el
    // juego: el piloto se juega sin dibujos. No entra en la tabla, y se dice arriba.
    if (m.dibujos) { conDibujos.push(m); continue; }
    if (a.otro_nombre) avisos.push(`${a.nombre}: no se llama como los archivos del piloto (matemopolis-piloto-P…), pero lo es. Entra en la tabla.`);
    if (m.pegas.length) avisos.push(`${a.nombre}: ${m.pegas.length} pegas al repasarlo (la primera: ${m.pegas[0]}). Entra en la tabla; conviene mirarlo.`);
    for (const aviso of m.avisos) avisos.push(`${a.nombre}: ${aviso}.`);
    const clave = `${m.puesto}|${m.sesion ?? ''}`;
    const otro = porSesion.get(clave);
    if (!otro) { porSesion.set(clave, m); continue; }
    const [queda, sobra] = m.sucesos > otro.sucesos ? [m, otro] : [otro, m];
    // Sin identificador (archivos de una versión anterior) no se sabe si son el mismo niño: se dice.
    if (!m.sesion) avisos.push(`Hay dos archivos del puesto ${m.puesto} y no llevan identificador de sesión: se usa ${queda.nombre} (${queda.sucesos} sucesos) y se deja ${sobra.nombre} (${sobra.sucesos}). Pueden ser dos niños.`);
    porSesion.set(clave, queda);
  }
  // Dos sesiones distintas con el mismo número de puesto son dos niños: entran los dos.
  // Una sesión que no pasó de la parte A (alguien entró con un número y se volvió a empezar,
  // o un ordenador que falló pronto) no es un niño de la tabla: no entra en ningún «de n». Salvo
  // si el maestro la llevó a los enunciados con «#saltar» (decisión 6): esa sí entra.
  // (Se mira después de juntar las descargas de una misma sesión: vale la más larga.)
  // Los archivos de otro día no son niños de esta sesión: con el mismo puesto no tuvieron las
  // mismas cuentas (la semilla sale de la fecha) y harían pasar las rayas «de 10» a 11.
  let sesiones = [...porSesion.values()];
  const cuantosPorFecha = new Map();
  for (const m of sesiones) cuantosPorFecha.set(m.fecha, (cuantosPorFecha.get(m.fecha) ?? 0) + 1);
  if (fecha !== 'todas' && (cuantosPorFecha.size > 1 || (fecha && !cuantosPorFecha.has(fecha)))) {
    const elegida = fecha ?? [...cuantosPorFecha].sort((a, b) => b[1] - a[1] || String(b[0]).localeCompare(String(a[0])))[0][0];
    const deOtroDia = sesiones.filter((m) => m.fecha !== elegida);
    sesiones = sesiones.filter((m) => m.fecha === elegida);
    if (deOtroDia.length) {
      urgentes.push(`**ARCHIVOS DE OTRO DÍA.** Entran solo los del ${elegida}${fecha ? ' (pedido con --fecha)' : ', el día con más archivos'}. Se dejan fuera: ${deOtroDia.map((m) => `${m.nombre} (puesto ${m.puesto}, ${m.fecha})`).join('; ')}. Para elegir otro día, --fecha=AAAA-MM-DD; para todos, --fecha=todas.`);
    }
  }
  const porPuesto = new Map();
  for (const m of sesiones) {
    // Quien el maestro llevó a los enunciados con «#saltar» desde la parte A sí es un niño: entra
    // en la fila 5 y en el aviso del salto, y queda fuera de lo que mide la parte B (enteraB).
    const llevado = m.salto || m.fases?.includes('enunciados');
    if (m.fases && !m.fases.includes('parte-b') && !llevado) { fantasmas.push(m); continue; }
    porPuesto.set(m.puesto, [...(porPuesto.get(m.puesto) ?? []), m]);
  }
  const todos = [];
  for (const [puesto, sesiones] of porPuesto) {
    if (sesiones.length === 1) { todos.push(sesiones[0]); continue; }
    sesiones.sort((a, b) => String(a.sesion).localeCompare(String(b.sesion)));
    sesiones.forEach((m, i) => { m.etiqueta = `${P(puesto)}${'abcdefghij'[i] ?? `-${i + 1}`}`; });
    urgentes.push(`**DOS NIÑOS CON EL MISMO NÚMERO DE PUESTO.** Hay ${sesiones.length} sesiones distintas del puesto ${puesto} (${sesiones.map((m) => `${m.etiqueta}: sesión ${m.sesion}, ${m.sucesos} sucesos`).join('; ')}). Entran todas en la tabla. ${new Set(sesiones.map((m) => m.fecha)).size === 1 ? ' Ojo: con el mismo puesto y el mismo día han tenido las mismas cuentas, el mismo orden de puertas y la misma variante del rato final.' : ' Son de días distintos: el mismo orden de puertas y la misma variante del rato final, pero no las mismas cuentas.'}`);
    todos.push(...sesiones);
  }
  const puestos = todos.sort((a, b) => a.puesto - b.puesto || nombreDe(a).localeCompare(nombreDe(b)));
  if (conDibujos.length) {
    urgentes.push(`**SESIONES CON DIBUJOS.** No entran en la tabla, porque se jugaron con los dibujos (prototipo/?dibujos), que no son los del piloto: ${conDibujos.map((m) => `${m.nombre} (puesto ${m.puesto}, ${m.fecha})`).join('; ')}.`);
  }
  if (fantasmas.length) {
    avisos.push(`No entran en la tabla, porque no pasaron de la parte A: ${fantasmas.map((m) => `${m.nombre} (puesto ${m.puesto}, ${m.sucesos} sucesos)`).join('; ')}. `
      + 'Puede ser alguien que entró con un número y se volvió a empezar, o un ordenador que falló pronto (si es así, ese puesto se tacha en la hoja).');
  }
  if (puestos.length === 0) return { puestos, n: 0, filas: [], otras: [], avisos: [...urgentes, ...avisos, 'No hay ningún archivo del piloto que leer.'], mal: [] };

  avisos.unshift(...urgentes);
  if (puestos.length !== 10) avisos.push(`Hay ${puestos.length} sesiones, no diez (${nombres(puestos)}): las rayas escritas «de 10» se han pasado a proporción.`);
  const unicos = (campo) => [...new Set(puestos.map((p) => p[campo]))];
  if (unicos('fecha').length > 1) avisos.push(`Los archivos son de días distintos: ${unicos('fecha').join(', ')}.`);
  if (unicos('version_juego').length > 1) avisos.push(`Los archivos son de versiones distintas del juego: ${unicos('version_juego').join(', ')}.`);
  const sinTerminar = puestos.filter((p) => !p.termino);
  if (sinTerminar.length) avisos.push(`No llegan a «Terminar»: ${nombres(sinTerminar)}.`);
  // Las sesiones incompletas no cuentan como «no hizo nada»: se dice hasta dónde llegó cada una.
  const sinB = puestos.filter((p) => !p.parte_b_entera);
  if (sinB.length) avisos.push(`No juegan la parte B hasta su timbre (${sinB.map((p) => `${nombreDe(p)}: ${hay(p.min_de_parte_b) ? `${num(p.min_de_parte_b)} min` : 'no llega'}`).join('; ')}): no entran en las medianas de la fila 1, ni en «no terminó el Huerto» de la fila 2, ni en las filas 3 y 6.`);
  const sinPuertas = puestos.filter((p) => p.parte_b_entera && !p.llego_a_las_puertas);
  if (sinPuertas.length) avisos.push(`No llegan a las puertas: ${nombres(sinPuertas)}. No entran en la fila 4.`);
  const sinFinal = puestos.filter((p) => p.llego_a_las_puertas && !p.rato_final_entero);
  if (sinFinal.length) avisos.push(`No juegan el rato final hasta su timbre: ${nombres(sinFinal)}. No entran en la comparación de los dos grupos (fila 6).`);
  // Un timbre pedido con el botón acorta la fase: se dice quién y en qué minuto.
  const conBoton = puestos.filter((p) => (p.timbres_por_boton ?? []).length > 0);
  if (conBoton.length) avisos.push(`Timbres pedidos con el botón «Tocar el timbre ya»: ${conBoton.map((p) => `${nombreDe(p)} (${p.timbres_por_boton.map((t) => `${t.fase}, minuto ${num(t.min)}`).join('; ')})`).join(', ')}. Esa fase duró menos de lo previsto para ese puesto.`);
  const sinEnunciados = puestos.filter((p) => p.termino && p.enunciados.length < 3);
  if (sinEnunciados.length) avisos.push(`Llegan a «Terminar» sin los tres enunciados del final: ${nombres(sinEnunciados)}.`);
  const conFallos = puestos.filter((p) => p.fallos > 0);
  if (conFallos.length) avisos.push(`Con fallos del programa apuntados: ${conFallos.map((p) => `${nombreDe(p)} (${p.fallos})`).join(', ')}.`);
  const conCortes = puestos.filter((p) => p.cortes_de_verdad > 0);
  if (conCortes.length) avisos.push(`Con cortes de ${RAYAS.corte_de_verdad_seg} segundos o más (navegador cerrado u ordenador reiniciado): ${conCortes.map((p) => `${nombreDe(p)} (${p.cortes_de_verdad})`).join(', ')}.`);
  // La puerta del maestro «#saltar» (decisión 6): esas sesiones no llegan al timbre de la fase que
  // dejaron, y cada fila las deja fuera de lo que esa fase mide (como a una sesión cortada).
  const saltados = puestos.filter((p) => p.salto);
  if (saltados.length) avisos.push(`Llevados a los enunciados con «#saltar»: ${saltados.map((p) => `${nombreDe(p)} (desde ${p.salto.desde}, minuto ${String(p.salto.min ?? '?').replace('.', ',')}${p.salto.con_tarea ? ', con una tarea a medias' : ''})`).join('; ')}. Lo de esa fase entra hasta el salto; lo que mide su final, no.`);

  const { n, filas, otras } = juzgar(puestos);
  return { puestos, n, filas, otras, avisos, mal: filas.filter((f) => f.estado === 'mal').map((f) => f.n) };
}

// ---------------------------------------------------------------------------------------------
// Escribir la tabla
// ---------------------------------------------------------------------------------------------

const ESTADO = Object.freeze({ mal: '**SALE MAL**', bien: 'Bien', 'sin-raya': 'Sin raya', 'faltan-datos': 'Faltan datos', 'no-concluyente': 'No concluyente' });
const celda = (texto) => String(texto ?? '').replace(/\|/g, '/').replace(/\s+/g, ' ').trim();
const linea = (celdas) => `| ${celdas.map(celda).join(' | ')} |`;

/** La tabla del apartado 10, como texto (Markdown). «porPuesto» añade una fila por ordenador. */
export function escribir(analisis, { porPuesto = false } = {}) {
  const L = [];
  const { puestos, n, filas, otras, avisos, mal } = analisis;
  L.push('# Matemópolis · piloto de la entrega 0 · lo que dicen los archivos', '');
  if (n === 0) {
    L.push(...avisos.map((a) => `- ${a}`));
    return `${L.join('\n')}\n`;
  }
  const fechas = [...new Set(puestos.map((p) => p.fecha))].join(', ');
  const versiones = [...new Set(puestos.map((p) => p.version_juego))].join(', ');
  L.push(`**Resumen.** ${n} archivos (${nombres(puestos)}), del ${fechas}, versión ${versiones}. `
    + (mal.length === 0 ? 'Ninguna fila de la tabla sale mal.' : mal.length === 1 ? `Sale mal la fila ${mal[0]} de la tabla.` : `Salen mal las filas ${mal.join(', ')} de la tabla.`)
    + ` De las tres cosas de fuera de la tabla, cruzan su raya ${otras.filter((o) => o.estado === 'mal').length}.`
    + ' Con diez niños y una hora, todo esto son señales para corregir el rumbo, no pruebas. La columna del maestro va en blanco: sale de la hoja de observación.', '');
  if (avisos.length) L.push('## Avisos', '', ...avisos.map((a) => `- ${a}`), '');

  L.push('## La tabla del apartado 10', '');
  L.push(linea(['N.º', 'Se mide', 'Lo que dicen los archivos', 'Sale mal si…', '¿Sale mal?', 'Por qué', 'Qué se hace si sale mal', 'Lo mira el maestro (a mano)']));
  L.push(linea(['---', '---', '---', '---', '---', '---', '---', '---']));
  for (const f of filas) L.push(linea([f.n, f.se_mide, f.resultado, f.raya, ESTADO[f.estado], f.por_que, f.que_se_hace, `${f.lo_mira_el_maestro} ______`]));
  L.push('');

  L.push('## Tres cosas más que también se miran', '');
  L.push(linea(['Se mide', 'Lo que dicen los archivos', 'La raya', '¿La cruza?', 'Qué se hace']));
  L.push(linea(['---', '---', '---', '---', '---']));
  for (const o of otras) L.push(linea([o.se_mide, o.resultado, o.raya, ESTADO[o.estado], o.que_se_hace]));
  L.push('');

  L.push('## Para volver a pasar las dos simulaciones', '');
  L.push(`Segundos por cliente, con todo, de menor a mayor: ${puestos.map((p) => p.seg_por_cliente).filter(hay).sort((a, b) => a - b).map((x) => num(x)).join(' · ') || '—'}.`);
  L.push(`Parte de las cuentas acertadas a la primera, de menor a mayor: ${puestos.map((p) => p.parte_a_la_primera).filter(hay).sort((a, b) => a - b).map(porCiento).join(' · ') || '—'}.`, '');

  if (porPuesto) {
    L.push('## Puesto a puesto', '', 'Esta parte es tan delicada como los archivos: no se guarda ni se sube.', '');
    L.push(linea(['Puesto', 'Sesión', 'Min de parte B', 'Seg por cliente', 'Respuestas (a la primera)', 'Con tarea en B', 'Min de obra por min de tarea', 'Huerto: compra → termina → cinta', 'Tareas por bocadillo, tecla o panel · por «Lo siguiente»', 'Primera puerta', 'Enunciado más lento', 'Decisiones', 'Rato final', 'Monedas', 'Cortes · fallos']));
    L.push(linea(Array(15).fill('---')));
    for (const p of puestos) {
      L.push(linea([
        nombreDe(p), p.sesion ?? '—', `${num(p.min_de_parte_b)}${(p.timbres_por_boton ?? []).some((t) => t.fase === 'parte-b') ? ' (timbre con el botón)' : p.parte_b_entera ? '' : ' (sin timbre)'}`, num(p.seg_por_cliente), `${num(p.respuestas, 0)} (${num(p.a_la_primera, 0)})`, porCiento(p.con_tarea_en_b), num(p.min_de_obra_por_min_de_tarea, 2),
        p.huerto ? `${num(p.huerto.min_compra)} → ${hay(p.huerto.min_terminada) ? num(p.huerto.min_terminada) : 'sin terminar'} → ${hay(p.huerto.min_inauguracion) ? num(p.huerto.min_inauguracion) : 'sin cinta'} (${num(p.huerto.tareas_despues, 0)} tareas después)` : 'no lo compra',
        `${num(p.sin_que_se_lo_propongan, 0)} · ${num(p.por_lo_siguiente, 0)}${(p.con_teclado ?? 0) + (p.con_raton ?? 0) > 0 ? ` (teclado ${p.con_teclado}, ratón ${p.con_raton})` : ''}`, p.primera_puerta ?? '—', `${num(p.lectura_mas_lenta_seg)} s`, num(p.decisiones, 0),
        `${p.variante ?? '—'}: ${num(p.acciones_por_min)} por min, ${num(p.seg_sin_tocar, 0)} s quieto fuera de tarea (${hay(p.seg_quieto_con_algo) ? `${num(p.seg_quieto_con_algo, 0)} s con algo que hacer; ` : ''}${num(p.seg_quieto_con_cuenta, 0)} s pensando)`,
        p.monedas.clic.veces + p.monedas.arrastre.veces > 0 ? `clic ${num(p.monedas.clic.seg_por_cantidad)} s (la segunda, ${num(p.monedas.clic.seg_de_la_segunda)}); arrastre ${num(p.monedas.arrastre.seg_por_cantidad)} s (la segunda, ${num(p.monedas.arrastre.seg_de_la_segunda)})${p.monedas.clic.saltadas + p.monedas.arrastre.saltadas > 0 ? `; saltadas ${p.monedas.clic.saltadas + p.monedas.arrastre.saltadas}` : ''}` : '—',
        `${p.cortes_de_verdad} · ${p.fallos}`,
      ]));
    }
    L.push('');
  }

  L.push('## Y después', '');
  L.push('- Rellenar la columna del maestro con las rayas de la hoja de observación y las preguntas a mano alzada.');
  L.push('- Escribir las decisiones en `PLAN.md` y lo hablado en `BITACORA.md`.');
  L.push('- Borrar los archivos del piloto y el registro de cada navegador en cuanto esta tabla esté rellena. Los archivos no van al repositorio.');
  return `${L.join('\n')}\n`;
}

// ---------------------------------------------------------------------------------------------
// Desde la línea de órdenes
// ---------------------------------------------------------------------------------------------

function dentroDelJuego(ruta) {
  const relativa = path.relative(CARPETA_DEL_JUEGO, path.resolve(ruta));
  return !relativa.startsWith('..') && !path.isAbsolute(relativa);
}

function principal(argumentos) {
  const opciones = {};
  const rutas = [];
  for (const a of argumentos) {
    const m = /^--([a-z-]+)(?:=(.*))?$/.exec(a);
    if (m) opciones[m[1]] = m[2] ?? true;
    else rutas.push(a);
  }
  if (rutas.length === 0 || opciones.ayuda) {
    console.log('Uso: node herramientas/analizar-piloto.js carpeta [más carpetas o archivos] [--salida=tabla.md] [--por-puesto] [--json] [--fecha=AAAA-MM-DD|todas]');
    return opciones.ayuda ? 0 : 1;
  }
  const analisis = analizar(leerRutas(rutas), { fecha: typeof opciones.fecha === 'string' ? opciones.fecha : null });
  const porPuesto = opciones['por-puesto'] === true;
  const texto = opciones.json ? `${JSON.stringify(analisis, null, 1)}\n` : escribir(analisis, { porPuesto });
  if (typeof opciones.salida === 'string') {
    if ((porPuesto || opciones.json) && dentroDelJuego(opciones.salida)) {
      console.error('Lo de cada puesto es tan delicado como los archivos del piloto: no se escribe dentro del repositorio. Elige otra carpeta.');
      return 1;
    }
    fs.writeFileSync(path.resolve(opciones.salida), texto);
    console.log(`Escrito en ${path.resolve(opciones.salida)} (${analisis.n} archivos; filas que salen mal: ${analisis.mal.join(', ') || 'ninguna'}).`);
  } else process.stdout.write(texto);
  return analisis.n === 0 ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = principal(process.argv.slice(2));
