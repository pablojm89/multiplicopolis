#!/usr/bin/env node
// Matemópolis · la herramienta que lee los archivos del piloto (tarea 18 de
// diseno/09-entrega-0-prototipo.md; sección 08, apartado 12.3).
//
// Lee los archivos que descarga cada ordenador al pulsar «Terminar»
// (matemopolis-piloto-P07-AAAA-MM-DD.json) y escribe la tabla del apartado 10 del plan: las
// siete preguntas del piloto, lo que dicen los archivos, la raya de cada una y si sale mal.
//
// Uso (desde cualquier carpeta):
//   node apps/matemopolis/herramientas/analizar-piloto.js carpeta            la tabla, por la pantalla
//   node apps/matemopolis/herramientas/analizar-piloto.js carpeta --salida=/ruta/tabla.md
//   node apps/matemopolis/herramientas/analizar-piloto.js a.json b.json …    archivos sueltos
//   opciones:  --por-puesto   añade una fila por puesto (igual de delicada que los archivos)
//              --json         el análisis entero como datos, en vez de la tabla
//
// Qué NO hace: no lee la hoja de observación (lo que mira el maestro va en su columna, en
// blanco), no decide nada y no sube nada a ningún sitio. Los archivos del piloto son datos
// seudonimizados: no van al repositorio y se borran en cuanto la tabla está rellena.
//
// Las rayas son las del concepto (apartado 12.1) tal como las concreta el plan (apartado 10).
// Las que el plan marca como «supuesto» llevan aquí «supuesto: true» y se dicen en la tabla.
// Con un número de archivos distinto de diez, las rayas escritas «de 10» se pasan a proporción.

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
  // Fila 5: el cuarto más lento (con diez, el tercero) pasa de unos 40 segundos.
  lectura_seg: 40,
  // Fila 6: la mediana de decisiones es menor de tres; (supuesto) quieto el doble sin cuentas.
  decisiones: 3,
  quieto_el_doble: 2,
  // Las tres cosas de fuera de la tabla.
  primer_acierto_seg: 60,
  primera_inauguracion_seg: 120,
  con_tarea: Object.freeze({ desde: 0.55, hasta: 0.65 }),
  diferencia_de_inauguraciones: 1,
  // Un «corte» de menos de estos segundos es un cambio de página del prototipo, no un corte.
  corte_de_verdad_seg: 5,
});

/** Lo que dio el robot medio del prototipo (plan, apartados 4.1 y 12; se repite con robot-prototipo.js). */
export const ROBOT_MEDIO = Object.freeze({ decisiones_mediana: 3, llega_a_tres: 115, de: 200, con_tarea_en_b: 0.54, fecha: '29-11-2026' });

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
const P = (puesto) => `P${String(puesto).padStart(2, '0')}`;
const lista = (puestos) => puestos.map(P).join(', ');
const rango = (valores, decimales = 1) => `de ${num(menor(valores), decimales)} a ${num(mayor(valores), decimales)}`;

// ---------------------------------------------------------------------------------------------
// Leer
// ---------------------------------------------------------------------------------------------

const NOMBRE_DE_ARCHIVO = /^matemopolis-piloto-P\d+-\d{4}-\d{2}-\d{2}.*\.json$/;

/**
 * Lee carpetas y archivos sueltos. De una carpeta coge los que se llaman como los del piloto
 * (también «… (1).json», que es como el navegador llama a una segunda descarga).
 * Devuelve [{ ruta, nombre, leido }] o [{ ruta, nombre, error }] para los que no se entienden.
 */
export function leerRutas(rutas) {
  const archivos = [];
  for (const ruta of rutas) {
    const entera = path.resolve(ruta);
    if (!fs.existsSync(entera)) { archivos.push({ ruta: entera, nombre: path.basename(entera), error: 'no existe' }); continue; }
    const sueltos = fs.statSync(entera).isDirectory()
      ? fs.readdirSync(entera).filter((n) => NOMBRE_DE_ARCHIVO.test(n)).sort().map((n) => path.join(entera, n))
      : [entera];
    for (const archivo of sueltos) {
      const nombre = path.basename(archivo);
      try {
        archivos.push({ ruta: archivo, nombre, leido: JSON.parse(fs.readFileSync(archivo, 'utf8')) });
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

  return {
    nombre,
    sirve: true,
    pegas,
    avisos,
    puesto: cabecera.puesto,
    fecha: cabecera.fecha,
    version_juego: cabecera.version_juego,
    sucesos: sucesos.length,
    fases,
    termino: fases.includes('terminar'),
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
    // Fila 3
    por_su_cuenta: r.tareas_en_b.por_su_cuenta,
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
    seg_sin_tocar: r.rato_final.min > 0 ? r.rato_final.seg_sin_tocar : null,
    inauguraciones_del_final: r.rato_final.inauguraciones,
    // Fila 7
    monedas: Object.fromEntries(['clic', 'arrastre'].map((manera) => {
      const x = r.monedas[manera];
      return [manera, { veces: x.veces, seg_por_cantidad: x.veces ? x.seg / x.veces : null, quitadas: x.quitadas, fuera: x.fuera }];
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
 *   'faltan-datos'  ningún archivo trae con qué decirlo
 */
export function juzgar(puestos) {
  const n = puestos.length;
  const de = (campo) => puestos.map((p) => p[campo]);
  const conDato = (campo) => puestos.filter((p) => hay(p[campo]));

  // --- 1. Segundos reales por cuenta y respuestas por jornada ---
  const conTurno = conDato('seg_por_cliente');
  const segClase = mediana(de('seg_por_cliente'));
  const pocas = puestos.filter((p) => (p.respuestas ?? 0) < RAYAS.respuestas_como_poco);
  let f1;
  if (conTurno.length === 0) {
    f1 = fila(1, 'Segundos reales por cuenta y respuestas por jornada', 'faltan-datos', 'Ningún archivo trae un turno acabado.', '', 'no hay turnos');
  } else {
    const fuera = segClase < RAYAS.seg_por_cliente.desde || segClase > RAYAS.seg_por_cliente.hasta;
    const mitadSinLlegar = pocas.length * 2 >= n;
    const motivos = [];
    if (fuera) motivos.push(`la mediana de la clase (${num(segClase)} s por cliente) cae fuera de los ${RAYAS.seg_por_cliente.desde} a ${RAYAS.seg_por_cliente.hasta}`);
    if (mitadSinLlegar) motivos.push(`${deTantos(pocas.length, n)} no llegan a ${RAYAS.respuestas_como_poco} respuestas (${lista(pocas.map((p) => p.puesto))})`);
    f1 = fila(1, 'Segundos reales por cuenta y respuestas por jornada', motivos.length ? 'mal' : 'bien',
      `Por cliente, con todo: mediana de la clase ${num(segClase)} s (${rango(de('seg_por_cliente'))}; ${deTantos(conTurno.length, n)} con algún turno acabado). `
      + `Hasta confirmar: ${num(mediana(de('mediana_turno_seg')))} s en turno y ${num(mediana(de('mediana_ronda_seg')))} s en ronda. `
      + `Respuestas en las partes A y B: mediana ${num(mediana(de('respuestas')))} (${rango(de('respuestas'), 0)}); a la primera, ${porCiento(mediana(de('parte_a_la_primera')))}. `
      + `No llegan a ${RAYAS.respuestas_como_poco}: ${deTantos(pocas.length, n)}. Tiempo con tarea: ${porCiento(mediana(de('con_tarea')))}.`,
      `Mediana de la clase fuera de ${RAYAS.seg_por_cliente.desde} a ${RAYAS.seg_por_cliente.hasta} s por cliente, o la mitad no llega a ${RAYAS.respuestas_como_poco} respuestas (supuesto del plan)`,
      motivos.join('; ') || 'dentro de lo simulado', true);
  }

  // --- 2. La misma obra con ayuda y sin ella ---
  const aciertan = puestos.filter((p) => hay(p.parte_a_la_primera) && p.parte_a_la_primera >= RAYAS.aciertos_como_poco && hay(p.min_de_obra_por_min_de_tarea));
  const adelantanPoco = aciertan.filter((p) => p.min_de_obra_por_min_de_tarea < RAYAS.min_de_obra_por_min_de_tarea);
  const conHuerto = puestos.filter((p) => p.huerto);
  const debian = conHuerto.filter((p) => p.huerto.min_compra <= RAYAS.huerto.comprado_antes_del_min && p.huerto.tareas_despues >= RAYAS.huerto.tareas);
  const sinTerminar = debian.filter((p) => !hay(p.huerto.min_terminada) && !hay(p.huerto.min_inauguracion));
  const sinCinta = conHuerto.filter((p) => hay(p.huerto.min_terminada) && !hay(p.huerto.min_inauguracion));
  const inauguran = conHuerto.filter((p) => hay(p.huerto.min_inauguracion));
  let f2;
  if (conDato('min_de_obra_por_min_de_tarea').length === 0 && conHuerto.length === 0) {
    f2 = fila(2, 'A qué minuto se inaugura la misma obra con ayuda y sin ella', 'faltan-datos', 'Nadie ha hecho una tarea con una obra en marcha ni ha comprado el Huerto.', '', 'no hay obras con tareas');
  } else {
    const motivos = [];
    if (adelantanPoco.length) motivos.push(`${lista(adelantanPoco.map((p) => p.puesto))} acierta la mitad o más y adelanta menos de ${RAYAS.min_de_obra_por_min_de_tarea} (${adelantanPoco.map((p) => num(p.min_de_obra_por_min_de_tarea, 2)).join('; ')})`);
    if (sinTerminar.length) {
      motivos.push(`${lista(sinTerminar.map((p) => p.puesto))} compró el Huerto en los ${RAYAS.huerto.comprado_antes_del_min} primeros minutos, hizo ${RAYAS.huerto.tareas} tareas o más y no lo terminó`
        + ` (a la primera acertó ${sinTerminar.map((p) => porCiento(p.parte_a_la_primera)).join('; ')}: quien lo falla todo va igual que quien mira, y eso no es un fallo de la regla)`);
    }
    f2 = fila(2, 'A qué minuto se inaugura la misma obra con ayuda y sin ella', motivos.length ? 'mal' : 'bien',
      `Minutos de obra por minuto de tarea: mediana ${num(mediana(de('min_de_obra_por_min_de_tarea')), 2)} (${rango(de('min_de_obra_por_min_de_tarea'), 2)}). `
      + `El Huerto: lo compran ${deTantos(conHuerto.length, n)}, en el minuto ${num(mediana(conHuerto.map((p) => p.huerto.min_compra)))} de la parte B; `
      + `cortan la cinta ${deTantos(inauguran.length, conHuerto.length)}, en el minuto ${num(mediana(inauguran.map((p) => p.huerto.min_inauguracion)))} `
      + `(mirando habría sido el ${num(mediana(conHuerto.map((p) => p.huerto.min_mirando)))}).`
      + (sinCinta.length ? ` Terminado, pero con la cinta sin cortar al sonar el timbre: ${lista(sinCinta.map((p) => p.puesto))}.` : ''),
      `Alguno que acierta a la primera la mitad o más adelanta menos de ${RAYAS.min_de_obra_por_min_de_tarea} minutos de obra por minuto de tarea; o alguno que compró el Huerto en los ${RAYAS.huerto.comprado_antes_del_min} primeros minutos e hizo ${RAYAS.huerto.tareas} tareas no lo inaugura`,
      motivos.join('; ') || 'nadie cruza la raya');
  }

  // --- 3. Un segundo turno sin que nadie se lo diga ---
  const jugaronB = puestos.filter((p) => p.fases?.includes('parte-b'));
  const solos = puestos.filter((p) => (p.por_su_cuenta ?? 0) >= 1);
  const dosOMas = puestos.filter((p) => (p.por_su_cuenta ?? 0) >= 2);
  const f3 = jugaronB.length === 0
    ? fila(3, 'Cuántos atienden un segundo turno sin que nadie se lo diga', 'faltan-datos', 'Ningún archivo llega a la parte B.', '', 'no hay parte B')
    : fila(3, 'Cuántos atienden un segundo turno sin que nadie se lo diga', solos.length < RAYAS.por_su_cuenta * n ? 'mal' : 'bien',
      `Empiezan por su cuenta al menos una tarea en la parte B: ${deTantos(solos.length, n)}. Dos o más: ${deTantos(dosOMas.length, n)}. Tareas por su cuenta: mediana ${num(mediana(de('por_su_cuenta')), 0)}.`
      + (solos.length < n ? ` Ninguna: ${lista(puestos.filter((p) => !solos.includes(p)).map((p) => p.puesto))}.` : ''),
      `Son menos de 6 de 10${n === 10 ? '' : ` (con ${n} archivos, menos de ${num(RAYAS.por_su_cuenta * n)})`}`,
      `${deTantos(solos.length, n)}`);

  // --- 4. Qué eligen tras el timbre cuando nada paga ---
  const eligen = conDato('primera_puerta');
  const cuenta = {};
  for (const p of eligen) cuenta[p.primera_puerta] = (cuenta[p.primera_puerta] ?? 0) + 1;
  const mates = cuenta[RAYAS.puerta_de_las_matematicas] ?? 0;
  const enElPrimerSitio = eligen.filter((p) => p.sitio_de_la_primera === 1).length;
  const segDe = (puerta) => mediana(puestos.map((p) => p.seg_en_puertas?.[puerta]).filter(hay));
  const f4 = eligen.length === 0
    ? fila(4, 'Qué eligen tras el timbre cuando nada paga', 'faltan-datos', 'Nadie ha abierto ninguna puerta.', '', 'no hay puertas')
    : fila(4, 'Qué eligen tras el timbre cuando nada paga', mates < RAYAS.matematicas * n - 1e-9 ? 'mal' : 'bien',
      `Primera puerta: ${Object.entries(cuenta).sort((a, b) => b[1] - a[1]).map(([puerta, veces]) => `${puerta} ${veces}`).join(', ')}`
      + `${eligen.length < n ? `; ninguna, ${n - eligen.length} (${lista(puestos.filter((p) => !hay(p.primera_puerta)).map((p) => p.puesto))})` : ''}. `
      + `Eligen la del primer sitio: ${deTantos(enElPrimerSitio, eligen.length)}. `
      + `Segundos dentro (mediana de quien entra): ${['decorar', 'album', 'operaciones'].map((puerta) => `${puerta} ${num(segDe(puerta), 0)}`).join(', ')}.`,
      `Menos de un tercio elige las matemáticas: 3 o menos de 10${n === 10 ? '' : ` (con ${n} archivos, menos de ${num(RAYAS.matematicas * n)})`}`,
      `${deTantos(mates, n)} eligen primero «¿Qué operación es?»`);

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
      `El ${puestoEnLaCola}.º más lento de ${leen.length} (${P(elDeLaRaya.puesto)}) tarda ${num(elDeLaRaya.lectura_mas_lenta_seg)} s en su enunciado más lento; `
      + `con la mediana de sus tres, ${num(conMediana.lectura_mediana_seg)} s. El más lento de todos: ${num(deMasAMenos[0].lectura_mas_lenta_seg)} s (${P(deMasAMenos[0].puesto)}). `
      + `Mediana de la clase: ${porPalabras.join('; ')}. Es leer y decidir, no solo leer.`
      + (incompletos.length ? ` Con menos de tres enunciados: ${lista(incompletos.map((p) => p.puesto))}.` : ''),
      `Pasa de unos ${RAYAS.lectura_seg} segundos`,
      `${num(elDeLaRaya.lectura_mas_lenta_seg)} s`);
  }

  // --- 6. Decisiones con dos opciones, y si la variante sin cuentas aburre ---
  const medDecisiones = mediana(jugaronB.map((p) => p.decisiones));
  const grupo = (variante) => puestos.filter((p) => p.variante === variante && hay(p.seg_sin_tocar));
  const con = grupo('con-cuentas');
  const sin = grupo('sin-cuentas');
  const quietoCon = media(con.map((p) => p.seg_sin_tocar));
  const quietoSin = media(sin.map((p) => p.seg_sin_tocar));
  const aburre = sin.length > 0 && con.length > 0 && quietoSin > 0 && quietoSin >= RAYAS.quieto_el_doble * quietoCon;
  let f6;
  if (jugaronB.length === 0) {
    f6 = fila(6, 'Cuántas decisiones con dos opciones toman, y si la variante sin cuentas aburre', 'faltan-datos', 'Ningún archivo llega a la parte B.', '', 'no hay parte B');
  } else {
    const motivos = [];
    if (medDecisiones < RAYAS.decisiones) motivos.push(`la mediana de decisiones es ${num(medDecisiones)}`);
    if (aburre) motivos.push(`el grupo sin cuentas pasa quieto ${num(quietoSin, 0)} s y el otro ${num(quietoCon, 0)} s (supuesto del plan: el doble)`);
    const unGrupo = (nombre, g) => `${nombre} (${g.length}): ${num(media(g.map((p) => p.acciones_por_min)))} acciones por minuto, ${num(media(g.map((p) => p.seg_sin_tocar)), 0)} s sin tocar nada, ${num(media(g.map((p) => p.inauguraciones_del_final)))} inauguraciones`;
    f6 = fila(6, 'Cuántas decisiones con dos opciones toman, y si la variante sin cuentas aburre', motivos.length ? 'mal' : 'bien',
      `Compras de la parte B con dos o más obras posibles: mediana ${num(medDecisiones)} (${rango(jugaronB.map((p) => p.decisiones), 0)}); llegan a tres ${deTantos(jugaronB.filter((p) => p.decisiones >= RAYAS.decisiones).length, jugaronB.length)}. `
      + `El robot medio (${ROBOT_MEDIO.fecha}): mediana ${ROBOT_MEDIO.decisiones_mediana}, y llega a tres en ${ROBOT_MEDIO.llega_a_tres} de ${ROBOT_MEDIO.de} partidas: si los niños dan dos, puede ser el prototipo con una sola cuadrilla; si dan menos que el robot, son ellos. `
      + `Rato final, medias por grupo: ${unGrupo('con cuentas', con)}; ${unGrupo('sin cuentas', sin)}.`,
      `La mediana es menor de ${RAYAS.decisiones}. Para «aburre» no hay cifra en el concepto: (supuesto) el grupo sin cuentas pasa quieto el doble que el otro, o tres de sus cinco tienen rayas en la hoja`,
      motivos.join('; ') || 'nadie cruza la raya (falta mirar las rayas de la hoja)');
  }

  // --- 7. Clic frente a arrastre en el cajón de monedas ---
  const conMonedas = puestos.filter((p) => p.monedas && (p.monedas.clic.veces > 0 || p.monedas.arrastre.veces > 0));
  const unaManera = (manera) => {
    const g = conMonedas.filter((p) => p.monedas[manera].veces > 0);
    return `${manera}: ${num(mediana(g.map((p) => p.monedas[manera].seg_por_cantidad)))} s por cantidad, ${suma(g.map((p) => p.monedas[manera].quitadas))} quitadas y ${suma(g.map((p) => p.monedas[manera].fuera))} soltadas fuera en ${suma(g.map((p) => p.monedas[manera].veces))} cantidades`;
  };
  const f7 = conMonedas.length === 0
    ? fila(7, 'Clic frente a arrastre en el cajón de monedas', 'faltan-datos', 'Ningún archivo trae el cajón de monedas.', 'No tiene raya', 'no hay monedas')
    : fila(7, 'Clic frente a arrastre en el cajón de monedas', 'sin-raya',
      `Lo hacen ${conMonedas.length} (${lista(conMonedas.map((p) => p.puesto))}). Con ${unaManera('clic')}. Con ${unaManera('arrastre')}.`,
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
  const enB = jugaronB.map((p) => p.inauguraciones_en_b);
  const diferencia = hay(mediana(enB)) ? mediana(enB) - menor(enB) : null;
  const masLentos = jugaronB.filter((p) => p.inauguraciones_en_b === menor(enB));
  const o3 = {
    id: 'el-mas-lento', se_mide: 'La diferencia entre el más lento y la mediana',
    estado: !hay(diferencia) ? 'faltan-datos' : diferencia > RAYAS.diferencia_de_inauguraciones ? 'mal' : 'bien',
    resultado: `Inauguraciones en la parte B: mediana ${num(mediana(enB))}; quien menos, ${num(menor(enB), 0)} (${lista(masLentos.map((p) => p.puesto))}). Diferencia: ${num(diferencia)}.`,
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
 */
export function analizar(archivos) {
  const avisos = [];
  const porPuesto = new Map();
  for (const a of archivos) {
    if (a.error) { avisos.push(`${a.nombre}: ${a.error}. No entra en la tabla.`); continue; }
    const m = medidasDe(a.leido, a.nombre);
    if (!m.sirve) { avisos.push(`${a.nombre}: no es un archivo del piloto (${m.pegas.slice(0, 2).join('; ')}). No entra en la tabla.`); continue; }
    if (m.pegas.length) avisos.push(`${a.nombre}: ${m.pegas.length} pegas al repasarlo (la primera: ${m.pegas[0]}). Entra en la tabla; conviene mirarlo.`);
    for (const aviso of m.avisos) avisos.push(`${a.nombre}: ${aviso}.`);
    const otro = porPuesto.get(m.puesto);
    if (otro) {
      const [queda, sobra] = m.sucesos > otro.sucesos ? [m, otro] : [otro, m];
      avisos.push(`Hay dos archivos del puesto ${m.puesto}: se usa ${queda.nombre} (${queda.sucesos} sucesos) y se deja ${sobra.nombre} (${sobra.sucesos}).`);
      porPuesto.set(m.puesto, queda);
    } else porPuesto.set(m.puesto, m);
  }
  const puestos = [...porPuesto.values()].sort((a, b) => a.puesto - b.puesto);
  if (puestos.length === 0) return { puestos, n: 0, filas: [], otras: [], avisos: [...avisos, 'No hay ningún archivo del piloto que leer.'], mal: [] };

  if (puestos.length !== 10) avisos.push(`Hay ${puestos.length} archivos, no diez (${lista(puestos.map((p) => p.puesto))}): las rayas escritas «de 10» se han pasado a proporción.`);
  const unicos = (campo) => [...new Set(puestos.map((p) => p[campo]))];
  if (unicos('fecha').length > 1) avisos.push(`Los archivos son de días distintos: ${unicos('fecha').join(', ')}.`);
  if (unicos('version_juego').length > 1) avisos.push(`Los archivos son de versiones distintas del juego: ${unicos('version_juego').join(', ')}.`);
  const sinTerminar = puestos.filter((p) => !p.termino);
  if (sinTerminar.length) avisos.push(`No llegan a «Terminar»: ${lista(sinTerminar.map((p) => p.puesto))}.`);
  const conFallos = puestos.filter((p) => p.fallos > 0);
  if (conFallos.length) avisos.push(`Con fallos del programa apuntados: ${conFallos.map((p) => `${P(p.puesto)} (${p.fallos})`).join(', ')}.`);
  const conCortes = puestos.filter((p) => p.cortes_de_verdad > 0);
  if (conCortes.length) avisos.push(`Con cortes de ${RAYAS.corte_de_verdad_seg} segundos o más (navegador cerrado u ordenador reiniciado): ${conCortes.map((p) => `${P(p.puesto)} (${p.cortes_de_verdad})`).join(', ')}.`);

  const { n, filas, otras } = juzgar(puestos);
  return { puestos, n, filas, otras, avisos, mal: filas.filter((f) => f.estado === 'mal').map((f) => f.n) };
}

// ---------------------------------------------------------------------------------------------
// Escribir la tabla
// ---------------------------------------------------------------------------------------------

const ESTADO = Object.freeze({ mal: '**SALE MAL**', bien: 'Bien', 'sin-raya': 'Sin raya', 'faltan-datos': 'Faltan datos' });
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
  L.push(`**Resumen.** ${n} archivos (${lista(puestos.map((p) => p.puesto))}), del ${fechas}, versión ${versiones}. `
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
    L.push(linea(['Puesto', 'Seg por cliente', 'Respuestas (a la primera)', 'Con tarea en B', 'Min de obra por min de tarea', 'Huerto: compra → cinta', 'Tareas por su cuenta', 'Primera puerta', 'Enunciado más lento', 'Decisiones', 'Rato final', 'Monedas', 'Cortes · fallos']));
    L.push(linea(Array(13).fill('---')));
    for (const p of puestos) {
      L.push(linea([
        P(p.puesto), num(p.seg_por_cliente), `${num(p.respuestas, 0)} (${num(p.a_la_primera, 0)})`, porCiento(p.con_tarea_en_b), num(p.min_de_obra_por_min_de_tarea, 2),
        p.huerto ? `${num(p.huerto.min_compra)} → ${hay(p.huerto.min_inauguracion) ? num(p.huerto.min_inauguracion) : hay(p.huerto.min_terminada) ? 'terminado, sin cinta' : 'sin terminar'}` : 'no lo compra',
        num(p.por_su_cuenta, 0), p.primera_puerta ?? '—', `${num(p.lectura_mas_lenta_seg)} s`, num(p.decisiones, 0),
        `${p.variante ?? '—'}: ${num(p.acciones_por_min)} por min, ${num(p.seg_sin_tocar, 0)} s quieto`,
        p.monedas.clic.veces + p.monedas.arrastre.veces > 0 ? `clic ${num(p.monedas.clic.seg_por_cantidad)} s; arrastre ${num(p.monedas.arrastre.seg_por_cantidad)} s` : '—',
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
    console.log('Uso: node herramientas/analizar-piloto.js carpeta [más carpetas o archivos] [--salida=tabla.md] [--por-puesto] [--json]');
    return opciones.ayuda ? 0 : 1;
  }
  const analisis = analizar(leerRutas(rutas));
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
