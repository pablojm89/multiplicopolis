// Decisiones 4, 5 y 6 de Pablo sobre el prototipo (30-11-2026, «todo ok»):
//   4. El rato final sin cuentas: más cajas, más pequeñas y más seguidas, con los mismos
//      ladrillos (lo mide pruebas/rato-final.test.js), y una llave de obra corta para quien llega
//      con todo abierto (aquí).
//   5. Sin «Tocar el timbre ya» en el rato final: nadie corta su rato antes de la campana.
//   6. La puerta del maestro «#saltar», que lleva directo a los tres enunciados.
//
// Uso (desde apps/matemopolis/):  node --test pruebas/decisiones-rato-final-y-saltar.test.js

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { leerDatos, montarHilo, jugarSesion, ROBOTS_DEL_PROTOTIPO } from '../herramientas/robot-prototipo.js';
import { FASES_DESDE_LAS_QUE_SE_SALTA } from '../sim/jornada.js';
import { semillaDe } from '../nucleo/azar.js';
import * as reg from '../nucleo/registro.js';
import { analizar, leerRutas } from '../herramientas/analizar-piloto.js';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATOS = leerDatos();
const HILO = montarHilo(DATOS);
const P = DATOS.prototipo;
const L = P.rato_final.llave_corta;
const SEG_DEL_RATO = P.sesion.fases.find((f) => f.id === 'rato-final').minutos * 60;
const MIN = 60;

/** Una mesa de pruebas: la sesión, su hora y cómo mandarle acciones. */
function mesa(sesion) {
  const m = {
    sesion,
    ms: sesion.registro.estado.ultimo_ms,
    hacer(accion) { const r = HILO.aplicar(m.sesion, accion, m.ms); m.sesion = r.sesion; return r; },
    si(accion) { const r = m.hacer(accion); assert.equal(r.ok, true, `${accion.tipo}: ${r.motivo}`); return r; },
    no(accion, motivo) { const r = m.hacer(accion); assert.equal(r.ok, false, `${accion.tipo} se ha admitido`); if (motivo) assert.equal(r.motivo, motivo); return r; },
    pasar(seg) { const avisos = []; for (let i = 0; i < seg; i += 1) { m.ms += 1000; avisos.push(...m.hacer({ tipo: 'tic' }).avisos); } return avisos; },
    vista: () => HILO.vista(m.sesion),
    sucesos: (tipo) => m.sesion.registro.sucesos.filter((s) => s.tipo === tipo),
  };
  return m;
}

/** En la parte B, con su reloj ya en marcha (el «Seguir» del timbre corto y el de su lámina). */
function enLaParteB(puesto, k = 0) {
  const m = hasta('parte-b', puesto, k);
  m.si({ tipo: 'pulsar', boton: 'seguir' });
  m.si({ tipo: 'empezar-fase' });
  return m;
}

const hasta = (fase, puesto = 2, k = 0) => mesa(jugarSesion(HILO, { robot: ROBOTS_DEL_PROTOTIPO.medio, puesto, semilla: semillaDe(1, 'partida', k), hasta: fase }).sesion);

/**
 * En las puertas, con todo lo de las partes A y B hecho e inaugurado (como el niño rápido que lo
 * tiene todo abierto en el minuto 12), con «farol» luces y «ladrillos» en el almacén.
 */
function enLasPuertasConTodoAbierto(puesto, { farol = 6, ladrillos = 120 } = {}) {
  const m = hasta('puertas', puesto);
  const todas = P.economia.calendario.semanas.filter((p) => p.semana <= P.parte_b.semana).flatMap((p) => p.abre);
  const partida = JSON.parse(JSON.stringify(m.sesion.partida));
  partida.hechas = [...new Set([...partida.hechas, ...todas])];
  partida.obras = [];
  partida.por_inaugurar = [];
  partida.chispas_farol = farol;
  partida.ladrillos = ladrillos;
  m.sesion = { ...m.sesion, partida };
  return m;
}

/** De las puertas al rato final, y «Seguir» en su lámina (recogiendo antes la caja de la noche). */
function alRatoFinal(m) {
  m.si({ tipo: 'empezar-fase' });
  const r = m.si({ tipo: 'pasar-de-fase' });
  if (m.vista().puede.recoger_caja > 0) m.si({ tipo: 'recoger-caja' });
  m.si({ tipo: 'empezar-fase' });
  return r;
}

// =============================================================================================
describe('4. La llave corta del rato final, para quien llega con todo abierto', () => {
  it('sale del catálogo de la economía, con su precio y sus minutos, y no estaba en el prototipo', () => {
    const obra = HILO.datos.lugares.lista.find((o) => o.id === L.obra);
    assert.ok(obra, 'la llave corta es una obra del catálogo');
    assert.equal(DATOS.economia.lugares.lista.find((o) => o.id === L.obra).obra_min, obra.obra_min, 'sus minutos son los de datos/economia.json');
    // Es la más corta de las que el prototipo no usaba.
    const usadas = new Set([...P.economia.calendario.semanas.filter((p) => p.semana <= P.rato_final.semana).flatMap((p) => p.abre), ...DATOS.economia.inicio.hechas]);
    const todas = [...DATOS.economia.lugares.lista, ...DATOS.economia.mejoras.lista, ...DATOS.economia.arreglos.lista, DATOS.economia.solar_libre, ...DATOS.economia.cole.niveles];
    const sinUsar = todas.filter((o) => !usadas.has(o.id));
    assert.equal(Math.min(...sinUsar.map((o) => o.obra_min)), obra.obra_min);
  });

  for (const puesto of [1, 2]) {
    it(`puesto ${puesto} (${puesto % 2 ? 'con' : 'sin'} cuentas): con todo abierto le toca, Reme se lo dice y se ve en el mapa`, () => {
      const m = enLasPuertasConTodoAbierto(puesto);
      m.si({ tipo: 'empezar-fase' });
      const r = m.si({ tipo: 'pasar-de-fase' });
      const entrada = r.avisos.find((a) => a.tipo === 'entrada');
      assert.equal(entrada.llave_corta, L.obra);
      assert.ok(entrada.textos.includes(L.texto), 'Reme dice lo de la llave corta');
      assert.equal(m.sesion.registro.cabecera.llave_corta, L.obra);
      m.si({ tipo: 'empezar-fase' });
      const fila = m.vista().cajas.find((c) => c.clase === 'cole').arreglos.find((a) => a.id === L.obra);
      assert.equal(fila.estado, 'con-llave');
      assert.ok(m.vista().puede.comprar.some((o) => o.id === L.obra), 'se puede comprar');
      // Las tres llaves de siempre siguen ahí.
      for (const id of ['pista-pintada', 'reloj-de-la-fachada', 'persianas']) assert.equal(m.vista().cajas.find((c) => c.clase === 'cole').arreglos.find((a) => a.id === id).estado, 'con-llave');
    });
  }

  it('sin todo abierto no le toca: ni se ve en el mapa ni se puede comprar', () => {
    const m = hasta('puertas', 2);
    m.si({ tipo: 'empezar-fase' });
    const r = m.si({ tipo: 'pasar-de-fase' });
    assert.equal(r.avisos.find((a) => a.tipo === 'entrada').llave_corta, null);
    assert.equal(m.sesion.registro.cabecera.llave_corta, null);
    m.si({ tipo: 'empezar-fase' });
    assert.equal(m.vista().cajas.find((c) => c.clase === 'cole').arreglos.some((a) => a.id === L.obra), false);
    const antes = m.sesion.partida.ladrillos;
    m.sesion = { ...m.sesion, partida: { ...m.sesion.partida, ladrillos: 300, obras: [] } };
    m.no({ tipo: 'comprar', obra: L.obra }, 'cerrada');
    assert.ok(antes >= 0);
  });

  // La última obra en marcha, con «restante» segundos. El adelanto de la noche es de 15 minutos.
  const conLaUltimaEnMarcha = (restante) => {
    const m = enLasPuertasConTodoAbierto(2);
    m.sesion = { ...m.sesion, partida: { ...m.sesion.partida, hechas: m.sesion.partida.hechas.filter((id) => id !== 'naranjos'), obras: [{ id: 'naranjos', restante_seg: restante, total_seg: 3600 }] } };
    m.si({ tipo: 'empezar-fase' });
    return { m, entrada: m.si({ tipo: 'pasar-de-fase' }).avisos.find((a) => a.tipo === 'entrada') };
  };
  const ADELANTO = DATOS.economia.adelanto_de_la_noche.minutos * MIN;

  it('con una obra que sigue en marcha después de la noche no le toca (no lo tiene todo abierto)', () => {
    assert.equal(conLaUltimaEnMarcha(ADELANTO + 300).entrada.llave_corta, null);
  });

  it('si la noche termina su última obra, sí le toca: lo tenía todo comprado y solo le queda la cinta', () => {
    const { m, entrada } = conLaUltimaEnMarcha(ADELANTO - 300);
    assert.equal(entrada.llave_corta, L.obra);
    assert.equal(m.sesion.registro.cabecera.llave_corta, L.obra);
    assert.ok(m.sesion.partida.por_inaugurar.includes('naranjos'), 'la noche la ha terminado');
  });

  it('sin cuentas, con el farol lleno y comprándola al empezar, se inaugura antes del timbre; con una luz menos, no (y lo dice el resumen)', () => {
    // «espera»: los segundos que tarda en comprarla después del «Seguir».
    const jugar = (farol, espera) => {
      const m = enLasPuertasConTodoAbierto(2, { farol });
      alRatoFinal(m);
      m.pasar(espera);
      m.si({ tipo: 'comprar', obra: L.obra, usar_farol: true });
      for (let seg = 0; seg < SEG_DEL_RATO + 5 && m.sesion.partida.jornada.abierta; seg += 1) {
        const p = m.vista().puede;
        if (p.inaugurar.includes(L.obra)) m.si({ tipo: 'inaugurar', obra: L.obra });
        else if (p.farol.length) m.si({ tipo: 'usar-farol', obra: p.farol[0].obra });
        else if (p.cajas_de_tienda.length) m.si({ tipo: 'recoger-caja-de-tienda', lugar: p.cajas_de_tienda[0].lugar });
        m.pasar(1);
      }
      return reg.resumir(m.sesion.registro).rato_final;
    };
    // Las cuentas: 8 minutos de reloj, 11 luces y el farol. Con 6 luces en el farol le sobra un minuto.
    const lleno = jugar(DATOS.economia.farol.capacidad, 10);
    assert.deepEqual([lleno.llave_corta, lleno.llave_corta_comprada, lleno.llave_corta_inaugurada], [L.obra, true, true]);
    // Con 5 llega justo al timbre si la compra en el mismo segundo; tardando 10 segundos, ya no.
    const casi = jugar(DATOS.economia.farol.capacidad - 1, 10);
    assert.deepEqual([casi.llave_corta_comprada, casi.llave_corta_inaugurada], [true, false], 'con una luz menos en el farol el Aula no llega: no es una obra corta de verdad');
  });

  it('sin cuentas, la condición entera: 40 ladrillos o más al llegar (la noche da 60 y el Aula cuesta 100) y 5 luces o más', () => {
    // Juega lo mejor posible: compra en cuanto puede, gasta cada luz en el Aula y recoge cada caja.
    const jugar = (farol, ladrillos) => {
      const m = enLasPuertasConTodoAbierto(2, { farol, ladrillos });
      alRatoFinal(m);
      let compra = null;
      for (let seg = 0; seg < SEG_DEL_RATO + 5 && m.sesion.partida.jornada.abierta; seg += 1) {
        const p = m.vista().puede;
        if (compra === null && p.comprar.some((o) => o.id === L.obra)) { m.si({ tipo: 'comprar', obra: L.obra, usar_farol: true }); compra = seg; }
        else if (p.inaugurar.includes(L.obra)) m.si({ tipo: 'inaugurar', obra: L.obra });
        else if (p.farol.length) m.si({ tipo: 'usar-farol', obra: p.farol[0].obra });
        else if (p.cajas_de_tienda.length) m.si({ tipo: 'recoger-caja-de-tienda', lugar: p.cajas_de_tienda[0].lugar });
        m.pasar(1);
      }
      return { compra, inaugurada: reg.resumir(m.sesion.registro).rato_final.llave_corta_inaugurada };
    };
    const lleno = DATOS.economia.farol.capacidad;
    // Como se llegó jugando en Chromium (puestos 6 y 8): 30 ladrillos y el farol lleno. La compra
    // espera a la primera caja de una tienda y el Aula no se inaugura.
    const jugando = jugar(lleno, 30);
    assert.ok(jugando.compra >= P.rato_final.sin_cuentas.primera_caja_seg, `compra en el s ${jugando.compra}`);
    assert.equal(jugando.inaugurada, false);
    assert.equal(jugar(lleno, 39).inaugurada, false);
    assert.equal(jugar(lleno, 40).inaugurada, true);
    assert.equal(jugar(lleno - 1, 40).inaugurada, true);
    assert.equal(jugar(lleno - 2, 120).inaugurada, false);
    // Sin ladrillos, la compra llega casi a mitad del rato.
    assert.ok(jugar(lleno, 0).compra > 150);
  });

  it('el resumen solo da la llave por inaugurada si se corta SU cinta, no la de otra obra', () => {
    // La noche termina los naranjos (cuentan como abiertos: le toca la llave); el niño corta su
    // cinta en el rato, compra el Aula y no la termina.
    const m = enLasPuertasConTodoAbierto(2, { farol: 0, ladrillos: 120 });
    m.sesion = { ...m.sesion, partida: { ...m.sesion.partida, hechas: m.sesion.partida.hechas.filter((id) => id !== 'naranjos'), obras: [{ id: 'naranjos', restante_seg: 60, total_seg: 3600 }] } };
    alRatoFinal(m);
    m.si({ tipo: 'inaugurar', obra: 'naranjos' });
    m.si({ tipo: 'comprar', obra: L.obra });
    m.pasar(SEG_DEL_RATO + 5);
    const rf = reg.resumir(m.sesion.registro).rato_final;
    assert.deepEqual([rf.llave_corta, rf.llave_corta_comprada, rf.llave_corta_inaugurada], [L.obra, true, false]);
    assert.ok(m.sucesos('inauguracion').some((x) => x.fase === 'rato-final' && x.id === 'naranjos'), 'hubo otra inauguración en el rato');
  });

  it('sin cuentas, la caja de una tienda recogida antes que la de la noche no se come la de la noche', () => {
    const m = hasta('puertas', 2);
    m.si({ tipo: 'empezar-fase' });
    m.si({ tipo: 'pasar-de-fase' });
    m.si({ tipo: 'empezar-fase' });
    const noche = m.sesion.partida.jornada.caja_de_la_noche;
    assert.ok(noche > 0);
    m.pasar(P.rato_final.sin_cuentas.primera_caja_seg + 1);
    const caja = m.vista().puede.cajas_de_tienda[0];
    assert.ok(caja, 'ha llegado la caja de una tienda');
    const antes = m.sesion.partida.ladrillos;
    m.si({ tipo: 'recoger-caja-de-tienda', lugar: caja.lugar });
    const trasLaTienda = m.sesion.partida.ladrillos;
    assert.ok(trasLaTienda > antes);
    assert.equal(m.sesion.partida.jornada.caja_de_la_noche, noche, 'la caja de la noche sigue esperando');
    m.si({ tipo: 'recoger-caja' });
    assert.equal(m.sesion.partida.ladrillos, trasLaTienda + noche);
    assert.equal(m.sesion.partida.jornada.caja_de_la_noche, 0);
  });

  it('la herramienta del piloto dice quién inauguró la llave corta', () => {
    const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'matemopolis-llave-'));
    try {
      const m = enLasPuertasConTodoAbierto(2, { farol: DATOS.economia.farol.capacidad, ladrillos: 120 });
      alRatoFinal(m);
      m.si({ tipo: 'comprar', obra: L.obra, usar_farol: true });
      for (let seg = 0; seg < SEG_DEL_RATO + 5 && m.sesion.partida.jornada.abierta; seg += 1) {
        const p = m.vista().puede;
        if (p.inaugurar.includes(L.obra)) m.si({ tipo: 'inaugurar', obra: L.obra });
        else if (p.farol.length) m.si({ tipo: 'usar-farol', obra: p.farol[0].obra });
        else if (p.cajas_de_tienda.length) m.si({ tipo: 'recoger-caja-de-tienda', lugar: p.cajas_de_tienda[0].lugar });
        m.pasar(1);
      }
      fs.writeFileSync(path.join(carpeta, reg.nombreDelArchivo(m.sesion.registro)), reg.textoDelArchivo(m.sesion.registro));
      const a = analizar(leerRutas([carpeta]));
      const p2 = a.puestos.find((p) => p.puesto === 2);
      assert.deepEqual([p2.llave_corta, p2.llave_corta_inaugurada], [L.obra, true]);
      assert.match(a.filas.find((f) => f.n === 6).resultado, /llave corta a 1 de 1 \(P02, inaugurada\)/);
    } finally {
      fs.rmSync(carpeta, { recursive: true, force: true });
    }
  });
});

// =============================================================================================
describe('5. En el rato final no hay «Tocar el timbre ya»', () => {
  for (const puesto of [1, 2]) {
    it(`puesto ${puesto}: ni con el aviso del timbre se ofrece ni se admite; el timbre suena a los ocho minutos`, () => {
      const m = hasta('puertas', puesto);
      alRatoFinal(m);
      const avisos = m.pasar(SEG_DEL_RATO - 30);
      assert.ok(avisos.some((a) => a.tipo === 'aviso-timbre'), 'ya ha salido el aviso del timbre');
      assert.equal(m.vista().puede.timbre, false);
      m.no({ tipo: 'tocar-timbre' }, 'no-es-momento');
      assert.equal(m.vista().barra.campana.abierta, true);
      m.pasar(40);
      assert.equal(m.sesion.partida.jornada.abierta, false);
      assert.deepEqual(m.sucesos('timbre').filter((s) => s.fase === 'rato-final').map((s) => s.por), ['campana']);
    });
  }

  it('en la parte B sigue como estaba: en los dos últimos minutos se ofrece y se admite', () => {
    const m = enLaParteB(1);
    assert.equal(m.vista().puede.timbre, false);
    const minutosB = P.sesion.fases.find((f) => f.id === 'parte-b').minutos;
    m.pasar(minutosB * MIN - 100);
    assert.equal(m.vista().puede.timbre, true);
    m.si({ tipo: 'tocar-timbre' });
  });
});

// =============================================================================================
describe('6. La puerta del maestro «#saltar» lleva directo a los tres enunciados', () => {
  it('desde la parte B, con una tarea a medias: la tarea se da por acabada, la jornada se cierra y se apunta el salto', () => {
    const m = enLaParteB(3);
    m.pasar(5 * MIN);
    const turno = m.vista().puede.turnos[0];
    m.si({ tipo: 'empezar-tarea', clase: 'turno', lugar: turno.lugar, llego_por: 'bocadillo' });
    m.pasar(10);
    const r = m.si({ tipo: 'saltar-a-los-enunciados' });
    assert.deepEqual(r.avisos.map((a) => a.tipo), ['fase', 'salto']);
    assert.equal(m.sesion.fase, 'enunciados');
    assert.equal(m.sesion.tarea, null);
    assert.equal(m.sesion.partida.jornada.abierta, false);
    const salto = m.sucesos('salto');
    assert.equal(salto.length, 1);
    assert.equal(salto[0].desde, 'parte-b');
    assert.equal(salto[0].fase, 'parte-b', 'el salto se apunta en la fase que se deja');
    assert.equal(salto[0].con_tarea, true);
    assert.ok(salto[0].quedaban_seg > 12 * MIN && salto[0].quedaban_seg < 13 * MIN, `quedaban ${salto[0].quedaban_seg} s`);
    // La tarea a medias queda cerrada en el registro, antes del salto.
    const tareas = m.sucesos('tarea');
    assert.deepEqual(tareas.slice(-2).map((s) => s.momento), ['empieza', 'acaba']);
    assert.equal(tareas.at(-1).ladrillos, 0);
    // Lo de la parte B se queda: el archivo es bueno y el resumen dice el salto.
    assert.deepEqual(reg.comprobarArchivo(reg.archivo(m.sesion.registro)), []);
    const resumen = reg.resumir(m.sesion.registro);
    assert.equal(resumen.salto.desde, 'parte-b');
    assert.equal(resumen.salto.con_tarea, true, 'el resumen dice que llevaba una tarea a medias');
    assert.ok(resumen.salto.min > 4.9 && resumen.salto.min < 5.5, `minuto ${resumen.salto.min}`);
    assert.ok(resumen.seg_por_fase['parte-b'] > 5 * MIN - 1 && resumen.seg_por_fase['parte-b'] < 5.5 * MIN);
    // Y desde los enunciados se sigue como siempre: a «terminar».
    m.si({ tipo: 'apuntar', suceso: 'enunciado', campos: { id: 'e1', palabras: 20, ms_primera_pulsacion: 9000, acerto: true } });
    m.si({ tipo: 'pasar-de-fase' });
    assert.equal(m.sesion.fase, 'terminar');
  });

  it('desde dentro de una puerta: la puerta se cierra con sus segundos', () => {
    const m = hasta('puertas', 4);
    m.si({ tipo: 'empezar-fase' });
    m.si({ tipo: 'apuntar', suceso: 'puerta', campos: { puerta: 'decorar', momento: 'entra', sitio: 1 } });
    m.pasar(30);
    m.si({ tipo: 'saltar-a-los-enunciados' });
    const puertas = m.sucesos('puerta');
    assert.deepEqual(puertas.map((s) => s.momento), ['entra', 'sale']);
    assert.equal(puertas[1].seg, 30);
    const salto = m.sucesos('salto')[0];
    assert.deepEqual([salto.desde, salto.quedaban_seg, salto.con_tarea], ['puertas', 5 * MIN - 30, false]);
  });

  it('desde la lámina del rato final (antes de «Seguir») y desde la parte A', () => {
    const m = hasta('puertas', 2);
    m.si({ tipo: 'empezar-fase' });
    m.si({ tipo: 'pasar-de-fase' });
    m.si({ tipo: 'saltar-a-los-enunciados' });
    assert.deepEqual([m.sucesos('salto')[0].desde, m.sucesos('salto')[0].quedaban_seg], ['rato-final', SEG_DEL_RATO]);
    const a = mesa(HILO.nueva({ puesto: 5, semilla: 7, fecha: '2027-01-28', ahoraMs: 0 }));
    a.si({ tipo: 'pulsar', boton: 'empezar' });
    a.pasar(20);
    a.si({ tipo: 'saltar-a-los-enunciados' });
    assert.equal(a.sesion.fase, 'enunciados');
    assert.equal(a.sucesos('salto')[0].desde, 'parte-a');
    assert.deepEqual(reg.comprobarArchivo(reg.archivo(a.sesion.registro)), []);
  });

  it('no se salta desde la portada, ni desde los enunciados, ni después; y una vez basta', () => {
    const portada = mesa(HILO.nueva({ puesto: 5, semilla: 7, fecha: '2027-01-28', ahoraMs: 0 }));
    portada.no({ tipo: 'saltar-a-los-enunciados' }, 'no-toca');
    const m = hasta('puertas', 6);
    m.si({ tipo: 'saltar-a-los-enunciados' });
    m.no({ tipo: 'saltar-a-los-enunciados' }, 'no-toca');
    m.si({ tipo: 'pasar-de-fase' });
    m.no({ tipo: 'saltar-a-los-enunciados' }, 'no-toca');
    assert.deepEqual([...FASES_DESDE_LAS_QUE_SE_SALTA], ['parte-a', 'parte-b', 'puertas', 'rato-final', 'monedas']);
  });

  it('la herramienta del piloto lo dice arriba, y deja esa sesión fuera de lo que mide el final de la fase', () => {
    const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'matemopolis-saltar-'));
    try {
      for (let puesto = 1; puesto <= 4; puesto += 1) {
        const { sesion } = jugarSesion(HILO, { robot: ROBOTS_DEL_PROTOTIPO.medio, puesto, semilla: semillaDe(2, 'archivo', puesto), hasta: puesto === 4 ? 'puertas' : 'terminar' });
        let s = sesion;
        if (puesto === 4) s = HILO.aplicar(s, { tipo: 'saltar-a-los-enunciados' }, s.registro.estado.ultimo_ms + 1000).sesion;
        fs.writeFileSync(path.join(carpeta, reg.nombreDelArchivo(s.registro)), reg.textoDelArchivo(s.registro));
      }
      const a = analizar(leerRutas([carpeta]));
      const aviso = a.avisos.find((x) => x.includes('#saltar'));
      assert.ok(aviso, a.avisos.join(' | '));
      assert.match(aviso, /P04 \(desde puertas, minuto 0/);
      assert.equal(a.puestos.find((p) => p.puesto === 4).rato_final_entero, false);
    } finally {
      fs.rmSync(carpeta, { recursive: true, force: true });
    }
  });

  it('quien salta desde la parte A con sus tres enunciados no es un fantasma: entra en la fila 5 y en el aviso', () => {
    const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'matemopolis-saltar-a-'));
    try {
      for (let puesto = 1; puesto <= 3; puesto += 1) {
        const { sesion } = jugarSesion(HILO, { robot: ROBOTS_DEL_PROTOTIPO.medio, puesto, semilla: semillaDe(3, 'archivo', puesto) });
        fs.writeFileSync(path.join(carpeta, reg.nombreDelArchivo(sesion.registro)), reg.textoDelArchivo(sesion.registro));
      }
      // El niño lento de la parte A: el maestro lo lleva a los enunciados en el minuto 3.
      const a = mesa(HILO.nueva({ puesto: 4, semilla: 7, fecha: '2027-01-28', ahoraMs: 0 }));
      a.si({ tipo: 'pulsar', boton: 'empezar' });
      a.pasar(3 * MIN);
      a.si({ tipo: 'saltar-a-los-enunciados' });
      for (const [i, seg] of [50, 55, 99].entries()) {
        a.pasar(seg);
        a.si({ tipo: 'apuntar', suceso: 'enunciado', campos: { id: `e${i + 1}`, palabras: 20 + 5 * i, ms_primera_pulsacion: seg * 1000, acerto: true } });
      }
      a.si({ tipo: 'pasar-de-fase' });
      fs.writeFileSync(path.join(carpeta, reg.nombreDelArchivo(a.sesion.registro)), reg.textoDelArchivo(a.sesion.registro));
      const r = analizar(leerRutas([carpeta]));
      assert.equal(r.n, 4, r.avisos.join(' | '));
      assert.ok(!r.avisos.some((x) => x.includes('no pasaron de la parte A')), 'no sale como fantasma');
      assert.match(r.avisos.find((x) => x.includes('#saltar')), /P04 \(desde parte-a, minuto 3/);
      const f5 = r.filas.find((f) => f.n === 5);
      assert.match(f5.resultado, /de 4/, f5.resultado);
      assert.match(f5.resultado, /99 s \(P04\)/, 'su enunciado más lento cuenta en la fila 5');
      // Y queda fuera de lo que mide la parte B, como una sesión cortada.
      assert.match(r.filas.find((f) => f.n === 3).resultado, /no llegaron al timbre de la parte B: P04/);
    } finally {
      fs.rmSync(carpeta, { recursive: true, force: true });
    }
  });

  it('ninguna pantalla del niño lleva a «#saltar»: solo el arranque la abre, y solo pantalla-saltar.js salta', () => {
    const sinComentarios = (texto) => texto.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
    const ui = fs.readdirSync(path.join(RAIZ, 'prototipo/ui')).filter((n) => n.endsWith('.js'));
    for (const nombre of ui) {
      const codigo = sinComentarios(fs.readFileSync(path.join(RAIZ, 'prototipo/ui', nombre), 'utf8'));
      if (nombre !== 'arranque.js') assert.doesNotMatch(codigo, /['"`]#saltar/, `${nombre} escribe «#saltar»`);
      if (!['arranque.js', 'pantalla-saltar.js'].includes(nombre)) assert.doesNotMatch(codigo, /saltarALosEnunciados|saltar-a-los-enunciados/, `${nombre} salta a los enunciados`);
    }
    // En las piezas de medida, solo sesion.js la nombra: lleva al juego a quien la escriba allí.
    for (const nombre of fs.readdirSync(path.join(RAIZ, 'prototipo/medida')).filter((n) => n.endsWith('.js'))) {
      const codigo = sinComentarios(fs.readFileSync(path.join(RAIZ, 'prototipo/medida', nombre), 'utf8'));
      if (nombre !== 'sesion.js') assert.doesNotMatch(codigo, /#saltar|saltar-a-los-enunciados/, `${nombre} nombra el salto`);
    }
    // Y la de la pantalla del maestro pide teclear una palabra, como «BORRAR».
    const saltar = fs.readFileSync(path.join(RAIZ, 'prototipo/ui/pantalla-saltar.js'), 'utf8');
    assert.match(saltar, /teclear\(k\)/);
  });
});
