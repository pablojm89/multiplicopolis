// Prueba de la herramienta que lee los archivos del piloto (tarea 18 de
// diseno/09-entrega-0-prototipo.md): herramientas/analizar-piloto.js.
//
//   1. Las rayas del apartado 10 del plan, una a una y en su borde, con medidas puestas a mano.
//   2. De un archivo jugado por un robot salen las medidas, calculadas aquí por otro camino.
//   3. Con diez archivos jugados por robots escribe la tabla y marca qué filas salen mal.
//   4. Lo que no es un archivo del piloto, lo repetido y lo retocado se dice, y no rompe nada.
//
// Los archivos de los robots se escriben en una carpeta temporal de fuera del repositorio y
// se borran al acabar: los del piloto de verdad no entran nunca en él.

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as reg from '../nucleo/registro.js';
import { semillaDe } from '../nucleo/azar.js';
import { montarHilo, leerDatos, jugarSesion, ROBOTS_DEL_PROTOTIPO } from '../herramientas/robot-prototipo.js';
import { RAYAS, ROBOT_MEDIO, juzgar, medidasDe, analizar, escribir, leerRutas, mediana, num } from '../herramientas/analizar-piloto.js';
import { jugarConMedida, CLASE_DE_ROBOTS } from './apoyo/robot-de-medida.js';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const HERRAMIENTA = path.join(RAIZ, 'herramientas', 'analizar-piloto.js');
const hilo = montarHilo(leerDatos());

// Un puesto «normal», con todas sus medidas dentro de las rayas. Cada prueba cambia lo suyo.
function unPuesto(puesto, cambios = {}) {
  return {
    puesto, fases: ['entrada', 'parte-a', 'parte-b', 'puertas', 'rato-final', 'enunciados', 'terminar'],
    seg_por_cliente: 35, mediana_turno_seg: 30, mediana_ronda_seg: 15, respuestas: 26, a_la_primera: 22, parte_a_la_primera: 22 / 26,
    con_tarea: 0.5, con_tarea_en_b: 0.6,
    min_de_obra_por_min_de_tarea: 4, tareas_con_obra: 3,
    huerto: { min_compra: 1.3, min_mirando: 25.3, min_terminada: 8.5, min_inauguracion: 8.6, inaugurada_en: 'parte-b', tareas_despues: 3 },
    por_su_cuenta: 4, sin_que_se_lo_propongan: 3, por_lo_siguiente: 1,
    parte_b_entera: true, llego_a_las_puertas: true, rato_final_entero: true, min_de_parte_b: 18, timbres_por_boton: [],
    primera_puerta: puesto % 2 ? 'operaciones' : 'decorar', sitio_de_la_primera: (puesto % 3) + 1, seg_en_puertas: { decorar: 100, operaciones: 150 },
    enunciados: [{ palabras: 20, seg: 12, acerto: true }, { palabras: 25, seg: 15, acerto: true }, { palabras: 30, seg: 18, acerto: true }],
    lectura_mas_lenta_seg: 18, lectura_mediana_seg: 15, enunciados_de_la_puerta: 0,
    decisiones: 3, compras_en_b: 4,
    variante: puesto % 2 ? 'con-cuentas' : 'sin-cuentas', acciones_por_min: 2, seg_sin_tocar: 30, seg_quieto_con_algo: 20, seg_quieto_sin_nada: 10, seg_quieto_con_cuenta: 0, inauguraciones_del_final: 1,
    con_teclado: puesto % 2 ? 3 : 0, con_raton: puesto % 2 ? 0 : 3,
    monedas: { clic: { veces: 0, seg_por_cantidad: null, quitadas: 0, fuera: 0, saltadas: 0, seg_de_la_segunda: null }, arrastre: { veces: 0, seg_por_cantidad: null, quitadas: 0, fuera: 0, saltadas: 0, seg_de_la_segunda: null } },
    primer_acierto_seg: 50, primera_inauguracion_seg: 100, abrio_la_cancela: true, inauguraciones_en_b: 2,
    ...cambios,
  };
}
/** La tabla de unas medidas ya hechas, sin pasar por los archivos. */
const analizarDe = (puestos) => { const j = juzgar(puestos); return { puestos, n: puestos.length, ...j, avisos: [], mal: j.filas.filter((f) => f.estado === 'mal').map((f) => f.n) }; };
const clase = (cuantos, cambio = () => ({})) => Array.from({ length: cuantos }, (_, i) => unPuesto(i + 1, cambio(i + 1)));
const estadoDe = (puestos, n) => juzgar(puestos).filas.find((f) => f.n === n).estado;
const otra = (puestos, id) => juzgar(puestos).otras.find((o) => o.id === id).estado;

// =============================================================================================
describe('1. Las rayas del apartado 10 del plan, en su borde', () => {
  it('una clase normal no cruza ninguna raya, y la fila de las monedas dice que faltan datos', () => {
    const { filas, otras, n } = juzgar(clase(10));
    assert.equal(n, 10);
    assert.deepEqual(filas.map((f) => f.n), [1, 2, 3, 4, 5, 6, 7]);
    assert.deepEqual(filas.map((f) => f.estado), ['bien', 'bien', 'bien', 'bien', 'bien', 'bien', 'faltan-datos']);
    assert.deepEqual(otras.map((o) => o.estado), ['bien', 'bien', 'bien']);
    for (const f of filas) {
      assert.ok(f.que_se_hace && f.lo_mira_el_maestro, `a la fila ${f.n} le falta qué se hace o qué mira el maestro`);
      assert.ok(f.resultado.length > 20);
    }
  });

  it('fila 1: la mediana de la clase fuera de 20 a 60 segundos por cliente, o la mitad sin llegar a 15 respuestas', () => {
    assert.equal(estadoDe(clase(10, () => ({ seg_por_cliente: 20 })), 1), 'bien');
    assert.equal(estadoDe(clase(10, () => ({ seg_por_cliente: 19.9 })), 1), 'mal');
    assert.equal(estadoDe(clase(10, () => ({ seg_por_cliente: 60 })), 1), 'bien');
    assert.equal(estadoDe(clase(10, () => ({ seg_por_cliente: 60.1 })), 1), 'mal');
    // Es la mediana, no el peor: cuatro muy lentos no la mueven.
    assert.equal(estadoDe(clase(10, (p) => ({ seg_por_cliente: p <= 4 ? 120 : 35 })), 1), 'bien');
    assert.equal(estadoDe(clase(10, (p) => ({ respuestas: p <= 4 ? 14 : 26 })), 1), 'bien');
    assert.equal(estadoDe(clase(10, (p) => ({ respuestas: p <= 5 ? 14 : 26 })), 1), 'mal');
    assert.equal(estadoDe(clase(10, (p) => ({ respuestas: p <= 5 ? 15 : 26 })), 1), 'bien');
    assert.equal(estadoDe(clase(10, () => ({ seg_por_cliente: null })), 1), 'faltan-datos');
    assert.equal(juzgar(clase(10)).filas[0].supuesto, true, 'la raya de la fila 1 es un supuesto del plan');
  });

  it('fila 2: alguien que acierta la mitad o más adelanta menos de dos minutos por minuto de tarea', () => {
    const con = (cambios) => clase(10, (p) => (p === 7 ? cambios : {}));
    assert.equal(estadoDe(con({ parte_a_la_primera: 0.5, min_de_obra_por_min_de_tarea: 1.99 }), 2), 'mal');
    assert.equal(estadoDe(con({ parte_a_la_primera: 0.5, min_de_obra_por_min_de_tarea: 2 }), 2), 'bien');
    assert.equal(estadoDe(con({ parte_a_la_primera: 0.49, min_de_obra_por_min_de_tarea: 1 }), 2), 'bien', 'quien acierta menos de la mitad no cuenta para esta raya');
    assert.equal(estadoDe(con({ parte_a_la_primera: 0.9, min_de_obra_por_min_de_tarea: null }), 2), 'bien', 'quien no ha hecho tareas con obra no cuenta');
    assert.match(juzgar(con({ parte_a_la_primera: 0.8, min_de_obra_por_min_de_tarea: 1.5 })).filas[1].por_que, /P07/);
  });

  it('fila 2: alguien que compró el Huerto en los tres primeros minutos e hizo dos tareas no lo inaugura', () => {
    const huerto = (cambios) => clase(10, (p) => (p === 4 ? { huerto: { min_compra: 1.3, min_mirando: 25.3, min_terminada: null, min_inauguracion: null, inaugurada_en: null, tareas_despues: 2, ...cambios } } : {}));
    assert.equal(estadoDe(huerto({}), 2), 'mal');
    assert.match(juzgar(huerto({})).filas[1].por_que, /P04 compró el Huerto/);
    // Quien lo falla casi todo va igual que quien mira, y eso no es un fallo de la regla: la fila
    // no sale mal por él (como en la primera condición), pero se le nombra en la casilla.
    const fallon = clase(10, (p) => (p === 4 ? { parte_a_la_primera: 0.2, huerto: { min_compra: 1.3, min_mirando: 25.3, min_terminada: null, min_inauguracion: null, inaugurada_en: null, tareas_despues: 2 } } : {}));
    assert.equal(estadoDe(fallon, 2), 'bien');
    assert.match(juzgar(fallon).filas[1].resultado, /Aviso, sin que la fila salga mal: P04 compró el Huerto pronto.*20 %/);
    assert.equal(estadoDe(huerto({ min_compra: 3 }), 2), 'mal');
    assert.equal(estadoDe(huerto({ min_compra: 3.1 }), 2), 'bien', 'lo compró tarde');
    assert.equal(estadoDe(huerto({ tareas_despues: 1 }), 2), 'bien', 'solo hizo una tarea');
    // Terminado con la cinta sin cortar al sonar el timbre: no es un fallo de la regla, pero se dice.
    const sinCinta = huerto({ min_terminada: 17.5, inaugurada_en: 'rato-final' });
    assert.equal(estadoDe(sinCinta, 2), 'bien');
    assert.match(juzgar(sinCinta).filas[1].resultado, /con la cinta sin cortar al sonar el timbre: P04/);
    assert.equal(estadoDe(clase(10, () => ({ huerto: null, min_de_obra_por_min_de_tarea: null })), 2), 'faltan-datos');
  });

  it('fila 3: menos de 6 de 10 empiezan una tarea por su cuenta (y a proporción con otro número de archivos)', () => {
    const solos = (cuantos, de = 10) => clase(de, (p) => ({ por_su_cuenta: p <= cuantos ? 1 : 0, sin_que_se_lo_propongan: p <= cuantos ? 1 : 0, por_lo_siguiente: 0 }));
    assert.equal(estadoDe(solos(5), 3), 'mal');
    assert.equal(estadoDe(solos(6), 3), 'bien');
    assert.equal(estadoDe(solos(2, 5), 3), 'mal');
    assert.equal(estadoDe(solos(3, 5), 3), 'bien');
    assert.equal(estadoDe(solos(4, 8), 3), 'mal'); // 4 de 8 es menos del 60 %
    assert.equal(estadoDe(solos(5, 8), 3), 'bien');
    assert.match(juzgar(solos(6)).filas[2].resultado, /una línea de «Lo siguiente»; la cuenta de «Lo calculo yo» no cuenta\): 6 de 10\. Dos o más: 0 de 10/);
    assert.equal(estadoDe(clase(3, () => ({ fases: ['entrada', 'parte-a'], parte_b_entera: false })), 3), 'faltan-datos');
    // Ronda 3: la línea de «Lo siguiente» se pulsa con el ratón («lo-siguiente») o con la tecla
    // que enseña («tecla»). Diez niños de ratón que solo empiezan tareas desde esa lista SÍ pasan
    // la raya, como los de teclado que pulsan la misma línea: el veredicto no depende del aparato.
    // El reparto por vía se da al lado, sin decidir.
    const conLaLista = clase(10, () => ({ por_su_cuenta: 3, turnos_y_rondas: 3, sin_que_se_lo_propongan: 0, por_lo_siguiente: 3 }));
    assert.equal(estadoDe(conLaLista, 3), 'bien');
    assert.match(juzgar(conLaLista).filas[2].resultado, /: 10 de 10\..*sin que decida: al menos una por bocadillo, tecla o panel, 0 de 10/);
    // Y una sola cuenta de «Lo calculo yo» (gestión, por el panel) no convierte un «no» en «sí».
    const soloGestion = clase(10, (p) => (p <= 5 ? { por_su_cuenta: 1, turnos_y_rondas: 0, sin_que_se_lo_propongan: 1, por_lo_siguiente: 0 } : {}));
    assert.equal(estadoDe(soloGestion, 3), 'mal');
    assert.match(juzgar(soloGestion).filas[2].resultado, /Ningún turno ni ronda por su cuenta: P01, P02, P03, P04, P05/);
  });

  it('una sesión cortada no cuenta como un niño que no hizo nada: cada fila divide entre los que llegaron', () => {
    // El puesto 4 se queda sin ordenador al empezar la parte B: ni tareas, ni decisiones, ni puertas.
    const cortada = (p) => (p === 4 ? { fases: ['entrada', 'parte-a', 'parte-b'], parte_b_entera: false, llego_a_las_puertas: false, rato_final_entero: false, min_de_parte_b: 1, por_su_cuenta: 0, sin_que_se_lo_propongan: 0, por_lo_siguiente: 0, decisiones: 0, primera_puerta: null, seg_sin_tocar: null } : {});
    // Fila 3: cinco de los nueve que la jugaron entera no pasan la raya (menos de 5,4); con el cortado dentro dirían «5 de 10».
    const f3 = juzgar(clase(10, (p) => ({ ...(p <= 6 && p !== 4 ? {} : { sin_que_se_lo_propongan: 0, por_su_cuenta: 0, por_lo_siguiente: 0 }), ...cortada(p) }))).filas[2];
    assert.match(f3.resultado, /: 5 de 9\./);
    assert.match(f3.resultado, /No entran en esta fila, porque no llegaron al timbre de la parte B: P04/);
    assert.equal(f3.estado, 'mal');
    // Fila 4: tres de nueve es justo un tercio: no sale mal. Con el cortado en el divisor, «3 de 10» saldría mal.
    const f4 = juzgar(clase(10, (p) => ({ primera_puerta: [1, 2, 3].includes(p) ? 'operaciones' : 'decorar', ...cortada(p) }))).filas[3];
    assert.equal(f4.estado, 'bien');
    assert.match(f4.por_que, /3 de 9/);
    assert.match(f4.resultado, /No entran, porque no llegaron a las puertas: P04/);
    // Fila 6: la mediana de decisiones no baja por el cortado.
    const f6 = juzgar(clase(10, (p) => ({ decisiones: p <= 4 ? 2 : 3, ...cortada(p) }))).filas[5];
    assert.match(f6.resultado, /entre los 9 que la jugaron entera: mediana 3/);
    assert.equal(f6.estado, 'bien');
    // Fila 1: las respuestas «por jornada» son de quien jugó la jornada entera. Con el cortado (3
    // respuestas) y otros cuatro con 14, «5 de 10 no llegan a 15» saldría mal; son 4 de 9.
    const f1 = juzgar(clase(10, (p) => ({ respuestas: p === 4 ? 3 : p <= 3 || p === 5 ? 14 : 26, ...cortada(p) }))).filas[0];
    assert.equal(f1.estado, 'bien');
    assert.match(f1.resultado, /No llegan a 15: 4 de 9\./);
    assert.match(f1.resultado, /No entran en estas medianas, porque no llegaron al timbre de la parte B: P04/);
    // Fila 2: «compró el Huerto y no lo terminó» no se le dice a quien se quedó sin ordenador.
    const sinTerminar = { huerto: { min_compra: 1.3, min_mirando: 25.3, min_terminada: null, min_inauguracion: null, inaugurada_en: null, tareas_despues: 2 } };
    const f2 = juzgar(clase(10, (p) => ({ ...(p === 4 ? sinTerminar : {}), ...cortada(p) }))).filas[1];
    assert.equal(f2.estado, 'bien', 'una sesión cortada con el Huerto comprado hace salir mal la fila 2');
    assert.match(f2.resultado, /la sesión cortada antes del timbre \(no se juzga si lo habrían terminado\): P04/);
    // El mismo niño, con la parte B entera, sí cruza la raya.
    assert.equal(juzgar(clase(10, (p) => (p === 4 ? sinTerminar : {}))).filas[1].estado, 'mal');
  });

  it('fila 3: la tecla de un lugar cuenta como ir a buscarlo, y se dice quién juega con teclado y quién con ratón', () => {
    const f3 = juzgar(clase(10)).filas[2];
    assert.match(f3.resultado, /con el teclado 5 de 10 y con el ratón 5 de 10/);
    assert.match(f3.resultado, /la cuenta de «Lo calculo yo» no cuenta\): 10 de 10/);
    assert.match(f3.resultado, /al menos una por bocadillo, tecla o panel, 10 de 10/);
  });

  it('fila 3, por el archivo: seis niños que empiezan sus turnos con la tecla del bocadillo no hacen salir mal la fila', () => {
    // Antes la tecla se apuntaba como «lo-siguiente» y la fila 3 no la contaba: con seis niños de
    // teclado la tabla decía «SALE MAL: se rehace el bucle» aunque hubieran hecho diez turnos.
    const unArchivo = (puesto, via, con) => {
      let r = reg.cambiarDeFase(reg.crearRegistro({ puesto, fecha: '2027-01-28', version_juego: 'p0' }, 0), 'parte-b', 1000);
      for (let i = 0; i < 4; i += 1) {
        r = reg.apuntar(r, 'tarea', { momento: 'empieza', clase: 'turno', lugar: 'panaderia', llego_por: via, con }, 60_000 * (i + 1));
        r = reg.apuntar(r, 'tarea', { momento: 'acaba', cuentas: 0, aciertos: 0, chispas: 0, ladrillos: 0, adelanto_seg: null }, 60_000 * (i + 1) + 30_000);
      }
      r = reg.apuntar(r, 'timbre', { por: 'campana' }, 1000 + 18 * 60_000);
      r = reg.cambiarDeFase(r, 'puertas', 1000 + 18 * 60_000);
      return { nombre: `p${puesto}.json`, leido: JSON.parse(reg.textoDelArchivo(r)) };
    };
    const diez = Array.from({ length: 10 }, (_, i) => (i < 6 ? unArchivo(i + 1, 'tecla', 'teclado') : unArchivo(i + 1, 'lo-siguiente', 'raton')));
    const a = analizar(diez);
    assert.equal(a.puestos[0].sin_que_se_lo_propongan, 4);
    assert.equal(a.puestos[9].sin_que_se_lo_propongan, 0);
    assert.equal(a.filas[2].estado, 'bien');
    // Los cuatro de ratón pulsan la línea de «Lo siguiente»: también cuentan (ronda 3), y el
    // reparto por vía queda como dato al lado.
    assert.match(a.filas[2].resultado, /: 10 de 10\. Dos o más: 10 de 10\./);
    assert.match(a.filas[2].resultado, /al menos una por bocadillo, tecla o panel, 6 de 10/);
    assert.match(a.filas[2].resultado, /con el teclado 6 de 10 y con el ratón 4 de 10/);
  });

  it('fila 4: dice cuántos eligen las matemáticas sin tenerlas en el primer sitio, y avisa si la elección sigue al sitio', () => {
    // Todos eligen la puerta del primer sitio (como los robots): la fila lo dice bien claro.
    const siguen = juzgar(clase(10, (p) => ({ primera_puerta: p % 3 === 0 ? 'operaciones' : 'decorar', sitio_de_la_primera: 1 }))).filas[3];
    assert.match(siguen.resultado, /Eligen «¿Qué operación es\?» sin tenerla en el primer sitio: 0\./);
    assert.match(siguen.resultado, /casi todos eligen la puerta del primer sitio/);
    // Si la buscan donde esté, no hay aviso y se cuenta.
    const buscan = juzgar(clase(10, (p) => ({ primera_puerta: 'operaciones', sitio_de_la_primera: (p % 3) + 1 }))).filas[3];
    assert.doesNotMatch(buscan.resultado, /casi todos eligen la puerta del primer sitio/);
    assert.match(buscan.resultado, /sin tenerla en el primer sitio: 7\./);
  });

  it('fila 3 bis: (sigue) el borde de la raya con los que jugaron la parte B entera', () => {
    const solos = (cuantos, de) => clase(de, (p) => ({ turnos_y_rondas: p <= cuantos ? 2 : 0 }));
    assert.equal(estadoDe(solos(5, 9), 3), 'mal'); // 5 de 9 es menos del 60 %
    assert.equal(estadoDe(solos(6, 9), 3), 'bien');
  });

  it('fila 4: menos de un tercio elige primero las matemáticas (3 o menos de 10)', () => {
    const mates = (cuantos, de = 10) => clase(de, (p) => ({ primera_puerta: p <= cuantos ? 'operaciones' : 'album' }));
    assert.equal(estadoDe(mates(3), 4), 'mal');
    assert.equal(estadoDe(mates(4), 4), 'bien');
    assert.equal(estadoDe(mates(3, 9), 4), 'bien', 'tres de nueve es justo un tercio');
    assert.equal(estadoDe(mates(2, 9), 4), 'mal');
    // Quien no abre ninguna puerta cuenta en el total: no ha elegido las matemáticas.
    assert.equal(estadoDe(clase(10, (p) => ({ primera_puerta: p <= 3 ? 'operaciones' : null })), 4), 'mal');
    assert.match(juzgar(clase(10, (p) => ({ primera_puerta: p <= 3 ? 'operaciones' : null }))).filas[3].resultado, /ninguna, 7/);
    assert.equal(estadoDe(clase(10, () => ({ primera_puerta: null })), 4), 'faltan-datos');
  });

  it('fila 5: el cuarto más lento (con diez, el tercero) pasa de unos 40 segundos en su enunciado más lento', () => {
    const lentos = (segundos, de = 10) => clase(de, (p) => ({ lectura_mas_lenta_seg: segundos[p - 1] ?? 15, lectura_mediana_seg: 12 }));
    assert.equal(estadoDe(lentos([90, 80, 40]), 5), 'bien', 'el tercero tarda 40: no pasa de 40');
    assert.equal(estadoDe(lentos([90, 80, 40.1]), 5), 'mal');
    assert.equal(estadoDe(lentos([200, 200]), 5), 'bien', 'dos muy lentos no bastan: se mira el tercero');
    assert.match(juzgar(lentos([90, 80, 41])).filas[4].resultado, /El 3\.º más lento de 10 \(P03\) tarda 41 s/);
    // Con cuatro archivos, el cuarto más lento es el primero; con ocho, el segundo.
    assert.equal(estadoDe(lentos([41], 4), 5), 'mal');
    assert.equal(estadoDe(lentos([41], 8), 5), 'bien');
    assert.equal(estadoDe(lentos([41, 41], 8), 5), 'mal');
    assert.equal(estadoDe(clase(10, () => ({ lectura_mas_lenta_seg: null, enunciados: [] })), 5), 'faltan-datos');
  });

  it('fila 6: la mediana de decisiones es menor de tres, o el grupo sin cuentas pasa quieto el doble TENIENDO ALGO QUE HACER', () => {
    assert.equal(estadoDe(clase(10, (p) => ({ decisiones: p <= 5 ? 2 : 3 })), 6), 'mal'); // mediana 2,5
    assert.equal(estadoDe(clase(10, (p) => ({ decisiones: p <= 4 ? 2 : 3 })), 6), 'bien');
    // Lo que se compara es lo quieto con algo que hacer delante.
    const quietos = (sin, con) => clase(10, (p) => ({ seg_quieto_con_algo: p % 2 ? con : sin }));
    assert.equal(estadoDe(quietos(100, 50), 6), 'mal');
    assert.equal(estadoDe(quietos(99, 50), 6), 'bien');
    assert.equal(estadoDe(quietos(0, 0), 6), 'bien', 'nadie se queda quieto: no aburre');
    assert.equal(estadoDe(quietos(40, 0), 6), 'mal');
    assert.equal(estadoDe(quietos(RAYAS.quieto_como_poco_seg - 1, 0), 6), 'bien', 'el doble de casi nada no es aburrirse');
    // Los segundos quietos a secas NO deciden nada: sin cuentas casi nunca hay nada que pulsar, y
    // salen el triple por construcción (lo que daban los diez robots: 370 s contra 119).
    const porConstruccion = clase(10, (p) => (p % 2 ? { seg_sin_tocar: 119, seg_quieto_con_algo: 100, seg_quieto_sin_nada: 19 } : { seg_sin_tocar: 370, seg_quieto_con_algo: 12, seg_quieto_sin_nada: 358 }));
    assert.equal(estadoDe(porConstruccion, 6), 'bien', 'la fila 6 sale mal solo porque sin cuentas no hay nada que pulsar');
    assert.match(juzgar(porConstruccion).filas[5].resultado, /12 s quietos teniendo algo que hacer y 358 s sin nada que hacer/);
    // Con archivos de antes de apuntarlo no se juzga «aburre» con los archivos: se dice.
    const viejos = clase(10, (p) => ({ seg_sin_tocar: p % 2 ? 0 : 400, seg_quieto_con_algo: null, seg_quieto_sin_nada: null }));
    assert.equal(estadoDe(viejos, 6), 'bien');
    assert.match(juzgar(viejos).filas[5].resultado, /estos archivos no lo traen: «aburre» se decide solo con la hoja/);
    const texto = juzgar(clase(10)).filas[5].resultado;
    assert.match(texto, new RegExp(`llega a tres en ${ROBOT_MEDIO.llega_a_tres} de ${ROBOT_MEDIO.de} partidas`), 'la fila 6 se lee al lado del robot medio');
    assert.match(texto, /con cuentas \(5\)/);
    assert.match(texto, /sin cuentas \(5\)/);
  });

  it('fila 4: si más de la mitad elige la puerta del primer sitio, no se juzga (ronda 4)', () => {
    // Diez niños que pulsan la primera puerta: con (N − 1) mod 6 salen decorar 4, álbum 3 y
    // operaciones 3. Antes la fila salía «mal» por construcción.
    const ORDEN = ['decorar', 'album', 'operaciones'];
    const primeraDelSitio = clase(10, (p) => ({ primera_puerta: ORDEN[(p - 1) % 3], sitio_de_la_primera: 1 }));
    const f4 = juzgar(primeraDelSitio).filas[3];
    assert.equal(f4.estado, 'no-concluyente');
    assert.match(f4.resultado, /la fila no se juzga/);
    assert.match(escribir(analizarDe(primeraDelSitio)), /No concluyente/);
    // Seis de diez en el primer sitio ya no deja juzgar; cinco sí.
    const conSitio = (cuantos) => clase(10, (p) => ({ primera_puerta: p <= 3 ? 'operaciones' : 'album', sitio_de_la_primera: p <= cuantos ? 1 : 2 }));
    assert.equal(estadoDe(conSitio(6), 4), 'no-concluyente');
    assert.equal(estadoDe(conSitio(5), 4), 'mal');
  });

  it('fila 6: lo quieto se compara por minuto jugado, y se dice quién pidió el timbre antes (ronda 4)', () => {
    // Sin cuentas cortan en el minuto 6 (con el botón) y con cuentas juegan sus 8: en bruto, los
    // de 8 minutos han tenido más tiempo para estar quietos.
    const grupos = (sinSeg, conSeg) => clase(10, (p) => (p % 2
      ? { seg_quieto_con_algo: conSeg, min_del_rato_final: 8 }
      : { seg_quieto_con_algo: sinSeg, min_del_rato_final: 6, timbre_del_final_min: 6.1 }));
    // 60 s en 6 min (10 por min) frente a 40 s en 8 (5 por min): el doble por minuto, no en bruto.
    assert.equal(estadoDe(grupos(60, 40), 6), 'mal');
    // 75 s en 6 min (12,5) frente a 40 en 8 (5): en bruto no llega al doble (80), por minuto sí.
    assert.equal(estadoDe(grupos(75, 40), 6), 'mal');
    // 60 s en 6 min frente a 64 en 8 (8 por min): en bruto parece igual, por minuto no es el doble.
    assert.equal(estadoDe(grupos(60, 64), 6), 'bien');
    const texto = juzgar(grupos(60, 40)).filas[5].resultado;
    assert.match(texto, /3 de 5 piden el timbre antes|5 de 5 piden el timbre antes/);
    assert.match(texto, /P02, minuto 6,1/);
    // Desde la decisión 5 (30-11) el rato final no tiene botón del timbre: si nadie lo pidió (los
    // archivos nuevos), no se dice nada del timbre; solo lo traen los archivos de antes.
    assert.doesNotMatch(juzgar(clase(10)).filas[5].resultado, /timbre antes/);
    // Si nadie del grupo sin cuentas inaugura nada en el rato final, se avisa: ese grupo no tuvo premio.
    const sinPremio = clase(10, (p) => (p % 2 ? {} : { inauguraciones_del_final: 0 }));
    assert.match(juzgar(sinPremio).filas[5].resultado, /nadie del grupo sin cuentas inaugura nada en el rato final/);
    assert.doesNotMatch(juzgar(clase(10)).filas[5].resultado, /nadie del grupo sin cuentas inaugura/);
  });

  it('fila 7: el cajón de monedas no tiene raya; se dan los segundos, lo quitado y lo soltado fuera', () => {
    const conMonedas = clase(10, (p) => (p <= 3 ? { monedas: { clic: { veces: 2, seg_por_cantidad: 8 + p, quitadas: 1, fuera: 0 }, arrastre: { veces: 2, seg_por_cantidad: 12 + p, quitadas: 0, fuera: 2 } } } : {}));
    const f7 = juzgar(conMonedas).filas[6];
    assert.equal(f7.estado, 'sin-raya');
    assert.match(f7.resultado, /Lo hacen 3 \(P01, P02, P03\)/);
    assert.match(f7.resultado, /clic: 10 s por cantidad \([^)]*\), 3 quitadas y 0 soltadas fuera en 6 cantidades/);
    assert.match(f7.resultado, /arrastre: 14 s por cantidad \([^)]*\), 0 quitadas y 6 soltadas fuera en 6 cantidades/);
  });

  it('fuera de la tabla: los primeros minutos, el indicador del 60 % y el más lento', () => {
    assert.equal(otra(clase(10, () => ({ primer_acierto_seg: 59 })), 'primeros-minutos'), 'bien');
    assert.equal(otra(clase(10, () => ({ primer_acierto_seg: 60 })), 'primeros-minutos'), 'mal');
    assert.equal(otra(clase(10, () => ({ primera_inauguracion_seg: 119 })), 'primeros-minutos'), 'bien');
    assert.equal(otra(clase(10, () => ({ primera_inauguracion_seg: 120 })), 'primeros-minutos'), 'mal');
    assert.equal(otra(clase(10, () => ({ primer_acierto_seg: null })), 'primeros-minutos'), 'mal', 'si nadie acierta en la parte A, el objetivo no sale');
    assert.equal(otra(clase(10, () => ({ con_tarea_en_b: 0.55 })), 'indicador-60'), 'bien');
    assert.equal(otra(clase(10, () => ({ con_tarea_en_b: 0.54 })), 'indicador-60'), 'mal');
    assert.equal(otra(clase(10, () => ({ con_tarea_en_b: 0.65 })), 'indicador-60'), 'bien');
    assert.equal(otra(clase(10, () => ({ con_tarea_en_b: 0.66 })), 'indicador-60'), 'mal');
    assert.equal(otra(clase(10, (p) => ({ inauguraciones_en_b: p === 1 ? 1 : 2 })), 'el-mas-lento'), 'bien');
    assert.equal(otra(clase(10, (p) => ({ inauguraciones_en_b: p === 1 ? 0 : 2 })), 'el-mas-lento'), 'mal');
    // Quien compra el Huerto y solo mira (ninguna tarea) no es «el más lento»: se nombra aparte.
    const mira = clase(10, (p) => (p === 8 ? { inauguraciones_en_b: 0, por_su_cuenta: 0 } : {}));
    assert.equal(otra(mira, 'el-mas-lento'), 'bien');
    assert.match(juzgar(mira).otras.find((o) => o.id === 'el-mas-lento').resultado, /No entran como «el más lento».*P08 \(0 tareas, 0 inauguraciones\)/);
    assert.match(juzgar(clase(10, (p) => ({ inauguraciones_en_b: p === 1 ? 0 : 2 }))).otras[2].resultado, /quien menos, 0 \(P01\)/);
  });

  it('las rayas son las del plan', () => {
    assert.deepEqual({ ...RAYAS.seg_por_cliente }, { desde: 20, hasta: 60 });
    assert.equal(RAYAS.respuestas_como_poco, 15);
    assert.equal(RAYAS.min_de_obra_por_min_de_tarea, 2);
    assert.equal(RAYAS.por_su_cuenta, 0.6);
    assert.equal(RAYAS.lectura_seg, 40);
    assert.equal(RAYAS.decisiones, 3);
    assert.deepEqual({ ...RAYAS.con_tarea }, { desde: 0.55, hasta: 0.65 });
    const plan = fs.readFileSync(path.join(RAIZ, 'diseno/09-entrega-0-prototipo.md'), 'utf8');
    for (const frase of ['Son menos de 6 de 10', '3 o menos de 10', 'Pasa de unos 40 segundos', 'La mediana es menor de tres', 'fuera de los 20 a 60 segundos por cliente', 'no llega a 15 respuestas']) {
      assert.ok(plan.includes(frase), `el plan ya no dice «${frase}»: hay que repasar las rayas de herramientas/analizar-piloto.js`);
    }
  });

  it('los números se escriben a la española, y la mediana es la de siempre', () => {
    assert.equal(num(3.14159, 2), '3,14');
    assert.equal(num(30), '30');
    assert.equal(num(null), '—');
    assert.equal(mediana([5, 1, 3]), 3);
    assert.equal(mediana([4, 1, 3, 2]), 2.5);
    assert.equal(mediana([null, 7, undefined]), 7);
    assert.equal(mediana([]), null);
  });
});

// =============================================================================================
describe('2. De un archivo jugado por un robot salen sus medidas', () => {
  const c = CLASE_DE_ROBOTS.find((x) => x.puesto === 2);
  const { archivo } = jugarConMedida(hilo, { ...c, semilla: 42 });
  const m = medidasDe(archivo, 'P02');
  const s = archivo.sucesos;
  const de = (tipo, fase) => s.filter((x) => x.tipo === tipo && (!fase || x.fase === fase));

  it('sirve, no tiene pegas y su resumen coincide con el recalculado', () => {
    assert.equal(m.sirve, true);
    assert.deepEqual(m.pegas, []);
    assert.deepEqual(m.avisos, []);
    assert.equal(m.puesto, 2);
    assert.equal(m.termino, true);
    assert.equal(m.sucesos, s.length);
  });

  it('las cuentas, contadas aquí suceso a suceso', () => {
    const cuentas = s.filter((x) => x.tipo === 'cuenta' && ['parte-a', 'parte-b'].includes(x.fase) && x.precipitada !== true);
    assert.equal(m.respuestas, cuentas.length);
    assert.equal(m.a_la_primera, cuentas.filter((x) => x.a_la_primera).length);
    const turnos = s.filter((x) => x.tipo === 'tarea' && x.momento === 'acaba' && x.clase === 'turno' && ['parte-a', 'parte-b'].includes(x.fase));
    const segundos = turnos.reduce((a, t) => a + t.seg, 0);
    const clientes = cuentas.filter((x) => x.clase === 'turno').length;
    assert.ok(Math.abs(m.seg_por_cliente - segundos / clientes) < 0.06, `segundos por cliente: ${m.seg_por_cliente} y aquí sale ${segundos / clientes}`);
  });

  it('las tareas por su cuenta, las decisiones y el Huerto', () => {
    assert.equal(m.por_su_cuenta, de('tarea', 'parte-b').filter((x) => x.momento === 'empieza' && x.llego_por !== 'guiado').length);
    assert.equal(m.decisiones, de('compra', 'parte-b').filter((x) => x.podia_tambien.length >= 1).length);
    const compra = de('compra', 'parte-b').find((x) => x.id === 'huerto');
    const inicioDeB = s.find((x) => x.tipo === 'fase' && x.a === 'parte-b').t;
    assert.ok(Math.abs(m.huerto.min_compra - (compra.t - inicioDeB) / 60) < 0.006);
    assert.ok(Math.abs(m.huerto.min_mirando - ((compra.t - inicioDeB) / 60 + compra.minutos)) < 0.011);
    assert.equal(m.huerto.tareas_despues, de('tarea', 'parte-b').filter((x) => x.momento === 'acaba' && x.t >= compra.t).length);
    const cinta = de('inauguracion', 'parte-b').find((x) => x.id === 'huerto');
    assert.ok(cinta && Math.abs(m.huerto.min_inauguracion - (cinta.t - inicioDeB) / 60) < 0.006);
    assert.equal(m.inauguraciones_en_b, de('inauguracion', 'parte-b').length);
  });

  it('las puertas, los enunciados y las monedas, con lo que hizo el robot', () => {
    assert.equal(m.primera_puerta, 'operaciones');
    assert.deepEqual(m.seg_en_puertas, { operaciones: 180, decorar: 90 });
    assert.deepEqual(m.enunciados.map((e) => e.palabras).sort(), [20, 25, 30]);
    assert.equal(m.lectura_mas_lenta_seg, 18); // 30 palabras a 0,6 segundos
    assert.equal(m.lectura_mediana_seg, 15);
    assert.equal(m.enunciados_de_la_puerta, 5);
    assert.deepEqual(m.monedas.clic, { veces: 2, seg_por_cantidad: 9, quitadas: 0, fuera: 0, saltadas: 0, seg_de_la_segunda: 9 });
    assert.deepEqual(m.monedas.arrastre, { veces: 2, seg_por_cantidad: 14, quitadas: 2, fuera: 4, saltadas: 0, seg_de_la_segunda: 14 });
    assert.equal(m.variante, 'sin-cuentas');
    assert.equal(m.seg_sin_tocar, 30);
  });

  it('una decisión es una compra hecha en la parte B cuando se podía pagar otra cosa; las demás no cuentan', () => {
    let r = reg.cambiarDeFase(reg.crearRegistro({ puesto: 5, fecha: '2027-01-28', version_juego: 'p0' }, 0), 'parte-a', 1000);
    r = reg.apuntar(r, 'compra', { id: 'panaderia', precio: 50, ladrillos: 80, minutos: 2, podia_tambien: ['papeleria'] }, 2000); // parte A: no cuenta
    r = reg.cambiarDeFase(r, 'parte-b', 400000);
    r = reg.apuntar(r, 'compra', { id: 'huerto', precio: 240, ladrillos: 280, minutos: 24, podia_tambien: ['fuente', 'porche'] }, 460000);
    r = reg.apuntar(r, 'compra', { id: 'fuente', precio: 40, ladrillos: 45, minutos: 5, podia_tambien: [] }, 900000);
    r = reg.apuntar(r, 'compra', { id: 'porche', precio: 50, ladrillos: 95, minutos: 10, podia_tambien: ['albero'] }, 1200000);
    const medidas = medidasDe(JSON.parse(reg.textoDelArchivo(r)));
    assert.equal(medidas.compras_en_b, 3);
    assert.equal(medidas.decisiones, 2);
    assert.equal(medidas.huerto.min_compra, 1);
    assert.equal(medidas.huerto.min_mirando, 25);
    assert.equal(medidas.huerto.min_inauguracion, null);
  });

  it('un corte de décimas es un cambio de página; uno largo es un corte de verdad', () => {
    let r = reg.cambiarDeFase(reg.crearRegistro({ puesto: 5, fecha: '2027-01-28', version_juego: 'p0' }, 0), 'parte-a', 1000);
    r = reg.retomar(r, 1400); // el juego retoma al volver de una página de medida
    r = reg.retomar(r, 61400); // el ordenador se reinició
    const medidas = medidasDe(JSON.parse(reg.textoDelArchivo(r)));
    assert.equal(medidas.cortes, 2);
    assert.equal(medidas.cortes_de_verdad, 1);
  });
});

// =============================================================================================
describe('3. Con diez archivos jugados por robots escribe la tabla y marca qué filas salen mal', () => {
  let carpeta;
  let analisis;
  let texto;
  const archivos = [];

  before(() => {
    carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'matemopolis-piloto-'));
    for (const c of CLASE_DE_ROBOTS) {
      const { sesion, archivo } = jugarConMedida(hilo, { ...c, semilla: 40 + c.puesto });
      archivos.push(archivo);
      fs.writeFileSync(path.join(carpeta, reg.nombreDelArchivo(sesion.registro)), reg.textoDelArchivo(sesion.registro));
    }
    analisis = analizar(leerRutas([carpeta]));
    texto = escribir(analisis);
  });
  after(() => fs.rmSync(carpeta, { recursive: true, force: true }));

  it('lee los diez, sin avisos', () => {
    assert.equal(analisis.n, 10);
    assert.deepEqual(analisis.puestos.map((p) => p.puesto), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    assert.deepEqual(analisis.avisos, []);
    assert.equal(fs.readdirSync(carpeta).length, 10);
  });

  it('las siete filas tienen con qué decidir, y la de las monedas no tiene raya', () => {
    assert.deepEqual(analisis.filas.map((f) => f.n), [1, 2, 3, 4, 5, 6, 7]);
    for (const f of analisis.filas.slice(0, 6)) assert.ok(['bien', 'mal'].includes(f.estado), `la fila ${f.n} dice «${f.estado}»`);
    assert.equal(analisis.filas[6].estado, 'sin-raya');
    assert.deepEqual(analisis.mal, analisis.filas.filter((f) => f.estado === 'mal').map((f) => f.n));
  });

  it('cada fila sale mal o bien según su raya, calculada aquí con los archivos y por otro camino', () => {
    const r = archivos.map((a) => a.resumen);
    const estado = (n) => analisis.filas.find((f) => f.n === n).estado;
    // 1: mediana de segundos por cliente y cuántos no llegan a 15 respuestas.
    const seg = mediana(r.map((x) => x.respuestas.por_clase.turno.seg_con_todo_por_cuenta));
    const pocas = r.filter((x) => x.respuestas.respuestas < 15).length;
    assert.equal(estado(1), seg < 20 || seg > 60 || pocas >= 5 ? 'mal' : 'bien');
    // 2: quien acierta la mitad y adelanta poco, o quien compró pronto el Huerto, hizo dos tareas y no lo terminó.
    const adelantaPoco = r.some((x) => x.respuestas.a_la_primera / x.respuestas.respuestas >= 0.5 && x.adelanto.min_de_obra_por_min_de_tarea !== null && x.adelanto.min_de_obra_por_min_de_tarea < 2);
    // Ronda 3: «no lo terminó» solo hace salir mal la fila si el niño acertaba a la primera la
    // mitad o más (quien lo falla todo va igual que quien mira); a los demás se les nombra.
    const sinHuertoDe = (acertando) => archivos.some((a) => {
      if ((a.resumen.respuestas.a_la_primera / a.resumen.respuestas.respuestas >= 0.5) !== acertando) return false;
      const obra = a.resumen.obras.find((o) => o.id === 'huerto' && o.fase === 'parte-b');
      if (!obra || obra.min_compra > 3 || obra.min_terminada !== null || obra.min_inauguracion !== null) return false;
      const compra = a.sucesos.find((s) => s.tipo === 'compra' && s.id === 'huerto' && s.fase === 'parte-b');
      return a.sucesos.filter((s) => s.tipo === 'tarea' && s.momento === 'acaba' && s.fase === 'parte-b' && s.t >= compra.t).length >= 2;
    });
    assert.equal(estado(2), adelantaPoco || sinHuertoDe(true) ? 'mal' : 'bien');
    assert.equal(sinHuertoDe(false), true, 'el robot que lo falla todo hace tareas y no termina el Huerto');
    assert.match(analisis.filas[1].resultado, /Aviso, sin que la fila salga mal: P10 compró el Huerto pronto/, 'la fila tiene que nombrarlo, aunque no salga mal por él');
    // 3: el que solo mira no empieza ninguna tarea; los otros nueve, sí.
    const solos = r.filter((x) => x.tareas_en_b.turnos_y_rondas >= 1).length;
    assert.equal(solos, 9);
    assert.equal(estado(3), 'bien');
    // 4: cuatro eligen primero las operaciones (los puestos 2, 3 y 6 de la clase de robots… y nadie más).
    const mates = r.filter((x) => x.puertas.primera === 'operaciones').length;
    assert.equal(mates, CLASE_DE_ROBOTS.filter((c) => c.puertas[0]?.[0] === 'operaciones').length);
    assert.equal(estado(4), mates * 3 < 10 ? 'mal' : 'bien');
    assert.equal(estado(4), 'mal');
    // 5: el tercero más lento, en su enunciado más lento.
    const tercero = r.map((x) => Math.max(...x.enunciados.del_final.map((e) => e.seg))).sort((a, b) => b - a)[2];
    assert.equal(tercero, 30 * 0.9); // 45 y 36 son los dos lentos; el tercero lee a 0,9 segundos por palabra
    assert.equal(estado(5), tercero > 40 ? 'mal' : 'bien');
    assert.match(analisis.filas[4].resultado, /El 3\.º más lento de 10 \(P09\) tarda 27 s/);
    // 6: la mediana de decisiones, y lo quieto de cada grupo.
    const decisiones = mediana(r.map((x) => x.decisiones.con_dos_o_mas));
    const quieto = (variante) => { const g = r.filter((x) => x.rato_final.variante === variante); return g.reduce((a, x) => a + x.rato_final.seg_sin_tocar, 0) / g.length; };
    assert.equal(quieto('con-cuentas'), 0);
    assert.equal(quieto('sin-cuentas'), (30 + 45 + 25 + 60 + 40) / 5);
    assert.equal(estado(6), 'mal', 'el grupo sin cuentas está quieto y el otro no');
    assert.equal(decisiones < 3, /la mediana de decisiones/.test(analisis.filas[5].por_que));
    // 7: tres puestos hacen el cajón.
    assert.match(analisis.filas[6].resultado, /Lo hacen 3 \(P02, P05, P07\)/);
    assert.match(analisis.filas[6].resultado, /clic: 9 s por cantidad \([^)]*\), 2 quitadas y 0 soltadas fuera en 6 cantidades/);
    assert.match(analisis.filas[6].resultado, /arrastre: 12 s por cantidad \([^)]*\), 2 quitadas y 6 soltadas fuera en 6 cantidades/);
  });

  it('la tabla escrita tiene sus siete filas, marca las que salen mal y deja en blanco la columna del maestro', () => {
    assert.match(texto, /^# Matemópolis · piloto de la entrega 0/);
    assert.match(texto, /\*\*Resumen\.\*\* 10 archivos/);
    const filas = texto.split('\n').filter((l) => /^\| [1-7] \|/.test(l));
    assert.equal(filas.length, 7);
    for (const f of analisis.filas) {
      const linea = filas[f.n - 1];
      assert.equal(linea.split('|').length, 10, `la fila ${f.n} no tiene sus ocho columnas`);
      assert.equal(linea.includes('**SALE MAL**'), f.estado === 'mal', `la fila ${f.n} está mal marcada`);
      assert.ok(linea.includes('______'), `la fila ${f.n} no deja sitio para lo que mira el maestro`);
    }
    assert.ok(texto.includes(`Salen mal las filas ${analisis.mal.join(', ')} de la tabla.`));
    assert.match(texto, /## Tres cosas más que también se miran/);
    assert.match(texto, /Segundos por cliente, con todo, de menor a mayor: \d/);
    assert.match(texto, /Borrar los archivos del piloto/);
    assert.doesNotMatch(texto, /## Puesto a puesto/, 'lo de cada puesto solo sale si se pide');
    assert.doesNotMatch(texto, /undefined|NaN|\[object/);
    const conPuestos = escribir(analisis, { porPuesto: true });
    assert.match(conPuestos, /## Puesto a puesto/);
    assert.equal(conPuestos.split('\n').filter((l) => /^\| P\d\d \|/.test(l)).length, 10);
    assert.doesNotMatch(conPuestos, /undefined|NaN|\[object/);
  });

  it('desde la línea de órdenes: escribe la tabla en un archivo, y lo de cada puesto no lo escribe dentro del repositorio', () => {
    const salida = path.join(carpeta, 'tabla.md');
    const r = spawnSync(process.execPath, [HERRAMIENTA, carpeta, `--salida=${salida}`], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /10 archivos; filas que salen mal: /);
    assert.equal(fs.readFileSync(salida, 'utf8'), texto);
    const porPantalla = spawnSync(process.execPath, [HERRAMIENTA, carpeta], { encoding: 'utf8' });
    assert.equal(porPantalla.status, 0);
    assert.equal(porPantalla.stdout, texto);
    const dentro = path.join(RAIZ, 'pruebas', 'tabla-que-no-debe-existir.md');
    try {
      const prohibido = spawnSync(process.execPath, [HERRAMIENTA, carpeta, '--por-puesto', `--salida=${dentro}`], { encoding: 'utf8' });
      assert.equal(fs.existsSync(dentro), false, 'ha escrito lo de cada puesto dentro del repositorio');
      assert.equal(prohibido.status, 1);
      assert.match(prohibido.stderr, /no se escribe dentro del repositorio/);
    } finally {
      fs.rmSync(dentro, { force: true }); // si la herramienta falla y lo escribe, no se queda ahí
    }
    const sinNada = spawnSync(process.execPath, [HERRAMIENTA], { encoding: 'utf8' });
    assert.equal(sinNada.status, 1);
    assert.match(sinNada.stdout, /^Uso: /);
  });

  it('también lee los diez archivos que escribe el robot del prototipo tal cual (sin piezas de medida de verdad)', () => {
    const otra = fs.mkdtempSync(path.join(os.tmpdir(), 'matemopolis-robots-'));
    try {
      const reparto = ['medio', 'medio', 'rapido', 'lento', 'medio', 'lento', 'rapido', 'medio', 'miron', 'falla_todo'];
      reparto.forEach((id, i) => {
        const { sesion } = jugarSesion(hilo, { robot: ROBOTS_DEL_PROTOTIPO[id], semilla: semillaDe(1, 'archivo', i), puesto: i + 1 });
        fs.writeFileSync(path.join(otra, reg.nombreDelArchivo(sesion.registro)), reg.textoDelArchivo(sesion.registro));
      });
      const a = analizar(leerRutas([otra]));
      assert.equal(a.n, 10);
      assert.deepEqual(a.avisos, []);
      assert.equal(a.filas.length, 7);
      assert.equal(a.filas[6].estado, 'faltan-datos', 'el robot del prototipo no hace el cajón de monedas');
      assert.equal(escribir(a).split('\n').filter((l) => /^\| [1-7] \|/.test(l)).length, 7);
    } finally {
      fs.rmSync(otra, { recursive: true, force: true });
    }
  });
});

// =============================================================================================
describe('4. Lo que no cuadra se dice, y no rompe nada', () => {
  const bueno = (puesto) => jugarConMedida(hilo, { puesto, robot: 'rapido', semilla: 9, puertas: [['album', 30]] }).archivo;

  it('sin archivos lo dice y no escribe ninguna tabla', () => {
    const a = analizar([]);
    assert.equal(a.n, 0);
    assert.match(a.avisos.join(' '), /No hay ningún archivo del piloto que leer/);
    assert.doesNotMatch(escribir(a), /\| 1 \|/);
  });

  it('con menos de diez avisa de que las rayas van a proporción', () => {
    const a = analizar([1, 2, 3].map((p) => ({ nombre: `p${p}.json`, leido: bueno(p) })));
    assert.equal(a.n, 3);
    assert.match(a.avisos.join(' '), /Hay 3 sesiones, no diez \(P01, P02, P03\)/);
    assert.equal(a.filas.length, 7);
  });

  it('un archivo que no es del piloto, uno roto y uno que no existe no entran, y se dice cuál', () => {
    const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'matemopolis-raros-'));
    try {
      fs.writeFileSync(path.join(carpeta, 'matemopolis-piloto-P01-2027-01-28.json'), JSON.stringify(bueno(1)));
      fs.writeFileSync(path.join(carpeta, 'matemopolis-piloto-P02-2027-01-28.json'), '{ esto no es json');
      fs.writeFileSync(path.join(carpeta, 'matemopolis-piloto-P03-2027-01-28.json'), JSON.stringify({ cabecera: { formato: 'otra-cosa' }, sucesos: [] }));
      fs.writeFileSync(path.join(carpeta, 'notas.txt'), 'esto no se mira');
      fs.writeFileSync(path.join(carpeta, 'otro.json'), '{}');
      // Ronda 3: de la carpeta se cogen todos los «.json» (uno con otro nombre no se salta sin
      // decirlo); lo que no es «.json» no se mira.
      fs.writeFileSync(path.join(carpeta, 'puesto9-copia.json'), JSON.stringify(bueno(9)));
      const leidos = leerRutas([carpeta, path.join(carpeta, 'no-esta.json')]);
      assert.equal(leidos.length, 6, 'de la carpeta se cogen todos los .json');
      const a = analizar(leidos);
      assert.equal(a.n, 2, 'el del puesto 9 con otro nombre entra');
      const avisos = a.avisos.join('\n');
      assert.match(avisos, /puesto9-copia\.json: no se llama como los archivos del piloto/);
      assert.match(avisos, /otro\.json: no es un archivo del piloto/);
      assert.doesNotMatch(avisos, /notas\.txt/);
      assert.match(avisos, /P02-2027-01-28\.json: no se puede leer/);
      assert.match(avisos, /P03-2027-01-28\.json: no es un archivo del piloto/);
      assert.match(avisos, /no-esta\.json: no existe/);
    } finally {
      fs.rmSync(carpeta, { recursive: true, force: true });
    }
  });

  it('con dos archivos del mismo puesto se queda con el más largo, y lo dice', () => {
    const largo = bueno(4);
    const corto = { ...largo, sucesos: largo.sucesos.slice(0, 20) };
    const a = analizar([{ nombre: 'corto.json', leido: corto }, { nombre: 'largo.json', leido: largo }]);
    assert.equal(a.n, 1);
    assert.equal(a.puestos[0].nombre, 'largo.json');
    assert.match(a.avisos.join(' '), /Hay dos archivos del puesto 4 y no llevan identificador de sesión: se usa largo\.json/);
  });

  it('la misma sesión descargada dos veces es un solo niño; dos sesiones con el mismo puesto son dos, y se dice arriba', () => {
    const conSesion = (leido, sesion) => ({ ...leido, cabecera: { ...leido.cabecera, sesion }, resumen: { ...leido.resumen, sesion } });
    const una = conSesion(bueno(7), 'k3x9qd');
    // El mismo archivo dos veces (cinco Intros sobre «Descargar», o «… (1).json»): un niño, sin ruido.
    const repetida = analizar([{ nombre: 'matemopolis-piloto-P07-2027-01-28-k3x9qd.json', leido: una }, { nombre: 'matemopolis-piloto-P07-2027-01-28-k3x9qd (1).json', leido: una }]);
    assert.equal(repetida.n, 1);
    assert.doesNotMatch(repetida.avisos.join(' '), /dos archivos|DOS NIÑOS/i);
    // Dos niños que pulsaron el mismo número: sesiones distintas. Entran los dos, con su letra.
    const otra = conSesion(jugarConMedida(hilo, { puesto: 7, robot: 'lento', semilla: 9, puertas: [['decorar', 30]] }).archivo, 'b7m2wp');
    const dos = analizar([{ nombre: 'uno.json', leido: una }, { nombre: 'otro.json', leido: otra }, { nombre: 'tres.json', leido: conSesion(bueno(3), 'aaaaaa') }]);
    assert.equal(dos.n, 3);
    assert.deepEqual(dos.puestos.map((p) => p.etiqueta ?? p.puesto), [3, 'P07a', 'P07b']);
    assert.match(dos.avisos[0], /DOS NIÑOS CON EL MISMO NÚMERO DE PUESTO/, 'va el primero de los avisos');
    assert.match(dos.avisos[0], /P07a: sesión b7m2wp.*P07b: sesión k3x9qd/);
    assert.match(escribir(dos, { porPuesto: true }), /\| P07a \| b7m2wp \|/);
    assert.match(escribir(dos), /3 archivos \(P03, P07a, P07b\)/);
  });

  it('avisa de quien no llega al timbre de la parte B y de cada timbre pedido con el botón', () => {
    const entero = bueno(2);
    // Un ordenador que falla al poco de empezar la parte B: el archivo se queda ahí.
    const finDeA = entero.sucesos.find((x) => x.tipo === 'fase' && x.a === 'parte-b').t;
    const cortado = { ...bueno(4), sucesos: bueno(4).sucesos.filter((x) => x.t <= finDeA + 60) };
    const a = analizar([{ nombre: 'p2.json', leido: entero }, { nombre: 'p4.json', leido: cortado }]);
    const avisos = a.avisos.join('\n');
    assert.match(avisos, /No juegan la parte B hasta su timbre \(P04: [\d,]+ min\): no entran en las medianas de la fila 1, ni en «no terminó el Huerto» de la fila 2, ni en las filas 3 y 6/);
    assert.equal(a.puestos.find((p) => p.puesto === 4).parte_b_entera, false);
    assert.match(a.filas[2].resultado, /de 1\./, 'la fila 3 divide entre el único que jugó la parte B entera');
    // Un timbre pedido con el botón queda dicho, con su minuto.
    let r = reg.cambiarDeFase(reg.crearRegistro({ puesto: 9, fecha: '2027-01-28', version_juego: 'p0' }, 0), 'parte-b', 1000);
    r = reg.apuntar(r, 'timbre', { por: 'boton' }, 1000 + 16.5 * 60000);
    r = reg.cambiarDeFase(r, 'puertas', 1000 + 16.5 * 60000);
    const conBoton = analizar([{ nombre: 'p9.json', leido: JSON.parse(reg.textoDelArchivo(r)) }]);
    assert.match(conBoton.avisos.join('\n'), /Timbres pedidos con el botón «Tocar el timbre ya»: P09 \(parte-b, minuto 16,5\)/);
    assert.match(escribir(conBoton, { porPuesto: true }), /16,5 \(timbre con el botón\)/);
  });

  it('un resumen retocado no cuela: se usa el que sale de los sucesos', () => {
    const tocado = bueno(5);
    const de_verdad = tocado.resumen.respuestas.respuestas;
    tocado.resumen = { ...tocado.resumen, respuestas: { ...tocado.resumen.respuestas, respuestas: 99 } };
    const a = analizar([{ nombre: 'tocado.json', leido: tocado }]);
    assert.equal(a.puestos[0].respuestas, de_verdad);
    assert.match(a.avisos.join(' '), /el resumen del archivo no coincide/);
  });

  it('un archivo con un nombre dentro se señala, y uno a medias dice que no llegó a «Terminar»', () => {
    const conNombre = bueno(6);
    conNombre.sucesos[3] = { ...conNombre.sucesos[3], alias: 'x' };
    const aMedias = bueno(7);
    aMedias.sucesos = aMedias.sucesos.filter((s) => s.fase === 'entrada' || s.fase === 'parte-a');
    const a = analizar([{ nombre: 'con-nombre.json', leido: conNombre }, { nombre: 'a-medias.json', leido: aMedias }]);
    const avisos = a.avisos.join('\n');
    assert.match(avisos, /con-nombre\.json: \d+ pegas al repasarlo/);
    assert.match(avisos, /no puede llevar alias ni nombres/);
    // Ronda 3: una sesión que no pasa de la parte A no es un niño de la tabla: se dice y no entra
    // en ningún «de n» (antes contaba como uno más en «Hay 11 sesiones»).
    assert.match(avisos, /No entran en la tabla, porque no pasaron de la parte A: a-medias\.json \(puesto 7/);
    assert.equal(a.n, 1);
    assert.equal(a.filas.length, 7, 'la tabla sale igual, con lo que haya');
    assert.doesNotMatch(escribir(a), /undefined|NaN/);
  });

  it('archivos de días o de versiones distintas se avisan (con --fecha=todas entran todos)', () => {
    const uno = bueno(1);
    const otro = bueno(2);
    otro.cabecera = { ...otro.cabecera, fecha: '2027-02-04', version_juego: 'p0.2' };
    const archivos = [{ nombre: 'a.json', leido: uno }, { nombre: 'b.json', leido: otro }];
    const avisos = analizar(archivos, { fecha: 'todas' }).avisos.join('\n');
    assert.match(avisos, /días distintos: 2027-01-28, 2027-02-04/);
    assert.match(avisos, /versiones distintas del juego/);
    // Sin decir nada, entra un solo día y se nombra lo que se deja fuera; con --fecha, el pedido.
    const porDefecto = analizar(archivos);
    assert.equal(porDefecto.n, 1);
    assert.match(porDefecto.avisos.join('\n'), /ARCHIVOS DE OTRO DÍA/);
    const pedido = analizar(archivos, { fecha: '2027-01-28' });
    assert.deepEqual(pedido.puestos.map((p) => p.fecha), ['2027-01-28']);
    assert.match(pedido.avisos.join('\n'), /Se dejan fuera: b\.json \(puesto 2, 2027-02-04\)/);
  });

  it('el archivo del ensayo general, de otro día y con el mismo puesto, no entra como un niño más (ronda 4)', () => {
    const diez = Array.from({ length: 10 }, (_, i) => ({ nombre: `p${i + 1}.json`, leido: bueno(i + 1) }));
    const ensayo = bueno(1);
    ensayo.cabecera = { ...ensayo.cabecera, fecha: '2026-11-27', sesion: 'ens001' };
    const a = analizar([...diez, { nombre: 'ensayo.json', leido: ensayo }]);
    assert.equal(a.n, 10, 'entran los diez del día');
    const avisos = a.avisos.join('\n');
    assert.doesNotMatch(avisos, /DOS NIÑOS CON EL MISMO NÚMERO DE PUESTO/);
    assert.match(avisos, /ARCHIVOS DE OTRO DÍA.*ensayo\.json \(puesto 1, 2026-11-27\)/);
    // Con todos juntos sí son dos sesiones del puesto 1, pero no se dice que tuvieran las mismas cuentas.
    const todas = analizar([...diez, { nombre: 'ensayo.json', leido: ensayo }], { fecha: 'todas' }).avisos.join('\n');
    assert.match(todas, /DOS NIÑOS CON EL MISMO NÚMERO DE PUESTO/);
    assert.doesNotMatch(todas, /han tenido las mismas cuentas/);
  });
});
