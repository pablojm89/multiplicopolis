// Pruebas del hilo de la jornada y del alumno robot del prototipo (tareas 9 y 10 de
// diseno/09-entrega-0-prototipo.md).
//
// Uso (desde apps/matemopolis/):  node --test          o   node --test pruebas/prototipo.test.js
//
// Qué hay:
//   1. El hilo, acción por acción, jugado a mano con el reloj de prueba.
//   2. «Ninguna acción deja una partida que la economía rechace»: robots y un robot que pulsa
//      cualquier cosa, con la partida repasada después de cada acción.
//   3. Las cotas (a) a (f) de la tarea 10, con 200 partidas por robot y cuentas fabricadas por
//      los generadores de verdad.
//   4. El rato final con cuentas y sin cuentas (la medida de la tarea 15).
//   5. El archivo que deja una sesión entera.
//
// Las pruebas marcadas «todo» son cotas que hoy NO se cumplen y se sabe por qué: la explicación
// va en la propia prueba. No se arreglan tocando las reglas de la economía.

import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as eco from '../sim/economia.js';
import { crearHilo, economiaDelPrototipo, GENERADORES, FORMAS } from '../sim/jornada.js';
import { crearReglaFija } from '../prototipo/escalones.js';
import { crearAzar, semillaDe } from '../nucleo/azar.js';
import { relojDePrueba } from '../nucleo/reloj.js';
import * as reg from '../nucleo/registro.js';
import {
  leerDatos, montarHilo, jugarSesion, jugarVarias, medirCotas, compararElRatoFinal, textoDeLasCotas,
  responderConGestos, respuestaEquivocada, ROBOTS_DEL_PROTOTIPO,
} from '../herramientas/robot-prototipo.js';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const DATOS = leerDatos();
const { economia: ECO, prototipo: PROTO, textos: TEXTOS } = DATOS;
const HILO = montarHilo(DATOS);
const MIN = 60;
const PARTIDAS = 200;
const fase = (id) => PROTO.sesion.fases.find((f) => f.id === id);
const A = PROTO.parte_a;

// ---------------------------------------------------------------------------------------------
// Una mesa para jugar a mano: una sesión, un reloj de prueba y atajos para no repetir
// ---------------------------------------------------------------------------------------------

function mesa({ puesto = 1, semilla = 7, hilo = HILO } = {}) {
  const reloj = relojDePrueba(1_000_000);
  const azar = crearAzar(99);
  const m = {
    hilo,
    reloj,
    sesion: hilo.nueva({ puesto, semilla, fecha: reloj.hoy(), ahoraMs: reloj.ahoraMs() }),
    avisos: [],
    vista: () => hilo.vista(m.sesion),
    resumen: () => reg.resumir(m.sesion.registro),
    sucesos: (tipo) => m.sesion.registro.sucesos.filter((s) => s.tipo === tipo),
    /** Deja pasar segundos, a pasos de un minuto como mucho (la economía no cuenta saltos mayores de dos). */
    pasar(segundos) {
      let falta = segundos;
      while (falta > 1e-9) {
        const dt = Math.min(falta, 60);
        reloj.avanzar(dt * 1000);
        m.hacer({ tipo: 'tic' });
        falta -= dt;
      }
    },
    hacer(accion) {
      const r = hilo.aplicar(m.sesion, accion, reloj.ahoraMs());
      m.sesion = r.sesion;
      m.avisos.push(...r.avisos);
      return r;
    },
    /** Una acción que tiene que salir. */
    si(accion) {
      const r = m.hacer(accion);
      assert.ok(r.ok, `el hilo ha rechazado ${JSON.stringify(accion)}: ${r.motivo}`);
      return r;
    },
    /** Una acción que tiene que rechazarse, con ese motivo. */
    no(accion, motivo) {
      const r = m.hacer(accion);
      assert.equal(r.ok, false, `el hilo ha admitido ${JSON.stringify(accion)}`);
      if (motivo) assert.equal(r.motivo, motivo);
      return r;
    },
    cuenta: () => m.vista().tarea.cuenta,
    /** Responde la cuenta de delante, bien o mal, tras pensar esos segundos. */
    responder(bien = true, segundos = 5) {
      const cuenta = m.cuenta();
      reloj.avanzar(segundos * 1000);
      const respuesta = bien ? responderConGestos(hilo.formas, cuenta, cuenta.solucion) : respuestaEquivocada(hilo.formas, cuenta, azar);
      return m.si({ tipo: 'responder', respuesta });
    },
    /** Responde bien todo lo que quede de la tarea. */
    acabarTarea(segundos = 5) {
      for (let i = 0; i < 60 && m.sesion.tarea; i += 1) m.responder(true, segundos);
      assert.equal(m.sesion.tarea, null);
    },
    /** Juega el guion de la parte A deprisa y sin fallos, hasta el paso que se diga (o hasta la parte B). */
    guion({ tienda = 'panaderia', hasta = null } = {}) {
      for (let i = 0; i < 60 && (m.sesion.fase === 'entrada' || m.sesion.fase === 'parte-a'); i += 1) {
        const p = m.vista().paso;
        if (p.id === hasta) return m;
        const e = p.espera;
        if (e.accion === 'pulsar') m.si({ tipo: 'pulsar', boton: e.boton });
        else if (e.accion === 'comprar') m.si({ tipo: 'comprar', obra: e.una_de ? tienda : e.obra });
        else if (e.accion === 'tarea') { m.si({ tipo: 'empezar-tarea' }); m.acabarTarea(); }
        else if (e.accion === 'inaugurar') m.si({ tipo: 'inaugurar', obra: m.vista().puede.inaugurar[0] });
        else if (e.accion === 'elegir') m.si({ tipo: 'elegir', lista: e.lista, valor: e.lista === 'figuritas' ? 3 : 0 });
        else if (e.accion === 'obra-terminada') m.pasar(10);
      }
      return m;
    },
    /** En la parte B, con la caja de la noche recogida. */
    parteB(opciones = {}) {
      m.guion(opciones);
      assert.equal(m.sesion.fase, 'parte-b');
      // La lámina «Tres semanas después»: se recoge la caja de la noche y se pulsa «Seguir».
      m.si({ tipo: 'recoger-caja' });
      m.si({ tipo: 'empezar-fase' });
      return m;
    },
  };
  return m;
}

/** Congela un objeto entero: quien intente cambiarlo, falla. */
function congelar(objeto) {
  if (objeto && typeof objeto === 'object' && !Object.isFrozen(objeto)) {
    Object.freeze(objeto);
    for (const valor of Object.values(objeto)) congelar(valor);
  }
  return objeto;
}

/** Repasa que la partida de una sesión es una que la economía acepta. Devuelve la lista de pegas. */
function pegasDeLaPartida(hilo, sesion) {
  const datos = hilo.datos;
  const p = sesion.partida;
  const pegas = [];
  const pega = (condicion, texto) => { if (!condicion) pegas.push(texto); };
  const catalogo = eco.catalogo(datos).porId;
  try {
    assert.deepEqual(JSON.parse(JSON.stringify(p)), p);
  } catch {
    pegas.push('la partida no se puede guardar como texto y volver a leer igual');
  }
  pega(Number.isInteger(p.ladrillos) && p.ladrillos >= 0, `ladrillos: ${p.ladrillos}`);
  pega(p.ladrillos <= eco.capacidadDelAlmacen(p, datos), `más ladrillos (${p.ladrillos}) de los que caben en el almacén`);
  pega(Number.isInteger(p.chispas_farol) && p.chispas_farol >= 0 && p.chispas_farol <= datos.farol.capacidad, `farol: ${p.chispas_farol}`);
  pega(Number.isInteger(p.hucha) && p.hucha >= 0, `hucha: ${p.hucha}`);
  pega(p.obras.length <= eco.cuadrillas(p, datos), `${p.obras.length} obras a la vez con ${eco.cuadrillas(p, datos)} cuadrilla`);
  pega(new Set(p.hechas).size === p.hechas.length, 'hay una obra hecha dos veces');
  for (const id of p.hechas) pega(Boolean(catalogo[id]), `«${id}» está hecha y no existe en la economía del prototipo`);
  for (const id of p.por_inaugurar) pega(p.hechas.includes(id), `«${id}» espera la cinta sin estar hecha`);
  for (const o of p.obras) {
    pega(Boolean(catalogo[o.id]), `«${o.id}» está en obras y no existe`);
    pega(!p.hechas.includes(o.id), `«${o.id}» está hecha y en obras a la vez`);
    pega(o.restante_seg > 0 && o.restante_seg <= o.total_seg, `a «${o.id}» le quedan ${o.restante_seg} de ${o.total_seg} segundos`);
  }
  if (p.jornada) pega(p.jornada.segundos >= 0 && p.jornada.segundos <= p.jornada.duracion_seg, `campana en ${p.jornada.segundos} de ${p.jornada.duracion_seg}`);
  // Y la economía sabe seguir con ella: ninguna de sus preguntas falla.
  try {
    const semana = sesion.semana ?? 1;
    for (const id of Object.keys(catalogo)) { eco.estadoDeObra(p, datos, id, semana); eco.puedeComprar(p, datos, id, semana); }
    eco.obrasDisponibles(p, datos, semana);
    eco.cajaDeLaNoche(p, datos);
    eco.poblacion(p, datos);
    eco.avanzar(p, datos, 1);
    eco.darChispas(p, datos, 1);
    if (p.jornada) eco.cajaDelTurno(p, datos, { lugar: 'panaderia', resultados: ['primera', 'corregido'] });
  } catch (error) {
    pegas.push(`la economía falla con esta partida: ${error.message}`);
  }
  return pegas;
}

// =============================================================================================
describe('1. El hilo de la jornada, acción por acción', () => {
  describe('Montarlo y empezar', () => {
    it('la regla que elige el escalón se le pasa desde fuera: sin ella, el hilo no se monta', () => {
      assert.throws(() => crearHilo({ ...DATOS }), /regla que elige el escalón/);
      assert.throws(() => crearHilo({ ...DATOS, regla: { nueva() {} } }), /le falta «escalonDe»/);
      const texto = fs.readFileSync(path.join(AQUI, '..', 'sim', 'jornada.js'), 'utf8');
      assert.ok(!/from\s+['"][^'"]*escalones/.test(texto), 'sim/jornada.js importa la regla fija en vez de recibirla');
      assert.ok(!/from\s+['"][^'"]*dominio\//.test(texto), 'sim/jornada.js importa el motor en vez de recibirlo');
    });

    it('con otra regla (siempre el escalón 3), las cuentas de los turnos salen del escalón 3', () => {
      const fija = crearReglaFija(PROTO.escalones);
      const siempreEl3 = { ...fija, escalonDe: () => 3, componer: (estado, peticion) => fija.componer(estado, peticion).map((c) => ({ ...c, escalon: 3 })) };
      const m = mesa({ hilo: crearHilo({ ...DATOS, regla: siempreEl3 }) }).parteB();
      m.si({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'papeleria' });
      m.acabarTarea();
      const cuentas = m.sucesos('cuenta').filter((c) => c.fase === 'parte-b');
      assert.equal(cuentas.length, ECO.turnos.clientes_normal);
      assert.ok(cuentas.every((c) => c.escalon === 3), JSON.stringify(cuentas.map((c) => c.escalon)));
    });

    it('la economía del hilo es la de datos/economia.json recortada: mismos precios, sin Aula ni mejoras ni niveles', () => {
      const datos = economiaDelPrototipo(ECO, PROTO);
      assert.deepEqual(HILO.datos, datos);
      const entero = eco.catalogo(ECO).porId;
      const recortado = eco.catalogo(datos).porId;
      for (const [id, obra] of Object.entries(recortado)) {
        assert.equal(obra.precio, entero[id].precio, `precio de ${id}`);
        assert.equal(obra.obra_min, entero[id].obra_min, `minutos de ${id}`);
      }
      for (const id of PROTO.economia.fuera) if (id !== 'solar') assert.equal(recortado[id], undefined, id);
      assert.deepEqual(JSON.parse(JSON.stringify(ECO)), leerDatos().economia, 'montar el hilo no cambia los datos que recibe');
    });

    it('una sesión nueva está en la portada, con 80 ladrillos y todo dormido; solo pide el puesto', () => {
      const m = mesa({ puesto: 7 });
      const v = m.vista();
      assert.equal(v.fase, 'entrada');
      assert.equal(v.paso.id, 'empezar');
      assert.equal(v.barra.ladrillos, ECO.inicio.ladrillos);
      assert.ok(v.cajas.every((c) => c.estado === 'dormido'), JSON.stringify(v.cajas.map((c) => c.estado)));
      assert.equal(v.puede.pulsar, 'empezar');
      assert.equal(m.sesion.registro.cabecera.puesto, 7);
      assert.throws(() => HILO.nueva({ puesto: 0, semilla: 1, fecha: '2027-01-28', ahoraMs: 0 }), /puesto/);
      assert.throws(() => HILO.nueva({ puesto: 11, semilla: 1, fecha: '2027-01-28', ahoraMs: 0 }), /puesto/);
      assert.throws(() => HILO.nueva({ puesto: 3, semilla: 1.5, fecha: '2027-01-28', ahoraMs: 0 }), /semilla/);
      // Si alguien le pasa un alias, no lo guarda en ningún sitio.
      assert.ok(!JSON.stringify(HILO.nueva({ puesto: 3, semilla: 1, fecha: '2027-01-28', ahoraMs: 0, alias: 'Lince 7' })).includes('Lince'));
    });

    it('la sesión no guarda ningún texto libre: ni alias, ni nombre, ni el del cole (es un número de lista)', () => {
      const m = mesa().guion();
      assert.equal(typeof m.sesion.colegio, 'number');
      assert.equal(typeof m.sesion.figurita, 'number');
      const claves = [];
      const mirar = (o) => { if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { claves.push(k); mirar(v); } };
      mirar({ ...m.sesion, registro: null, partida: null });
      assert.deepEqual(claves.filter((k) => /alias|nombre|apellido|mote/i.test(k)), []);
    });

    it('quien espera en la portada no gasta minutos: el reloj de la parte A arranca al pulsar «Empezar»', () => {
      const m = mesa();
      m.pasar(5 * MIN);
      assert.equal(m.vista().barra.campana, null);
      m.si({ tipo: 'pulsar', boton: 'empezar' });
      assert.equal(m.sesion.fase, 'parte-a');
      assert.equal(m.vista().barra.campana.seg, 0);
      assert.equal(m.vista().barra.campana.duracion_seg, fase('parte-a').minutos * MIN);
      m.pasar(30);
      assert.equal(m.vista().barra.campana.seg, 30);
    });
  });

  describe('La parte A: el guion, una instrucción cada vez', () => {
    it('se juega entera, paso a paso y en orden, con las dos tiendas', () => {
      for (const tienda of ECO.inicio.tiendas_a_elegir) {
        const m = mesa().guion({ tienda });
        const cumplidos = m.avisos.filter((a) => a.tipo === 'paso-cumplido').map((a) => a.id);
        assert.deepEqual(cumplidos, A.guion.map((p) => p.id), `con la ${tienda}`);
        assert.equal(m.sesion.fase, 'parte-b');
        assert.equal(m.sesion.primera_tienda, tienda);
        const r = m.resumen();
        assert.deepEqual(r.obras.filter((o) => o.fase === 'parte-a').map((o) => o.id), [tienda, 'cancela']);
        assert.equal(r.inauguraciones['parte-a'], 2);
        assert.equal(r.respuestas.por_fase['parte-a'].respuestas, 9, 'una cuenta, tres clientes y la ronda de cinco');
        assert.deepEqual(r.timbres.map((t) => `${t.fase}:${t.por}`), ['parte-a:guion']);
      }
    });

    it('fuera de su turno, nada: lo que el guion no espera se rechaza y no cambia la partida', () => {
      const m = mesa();
      m.no({ tipo: 'comprar', obra: 'panaderia' }, 'no-es-momento');
      m.no({ tipo: 'pulsar', boton: 'luz' }, 'no-toca');
      m.si({ tipo: 'pulsar', boton: 'empezar' });
      const antes = JSON.stringify(m.sesion.partida);
      m.no({ tipo: 'comprar', obra: 'panaderia' }, 'no-toca'); // todavía no ha dado la luz
      m.no({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'panaderia' }, 'no-toca');
      m.no({ tipo: 'elegir', lista: 'figuritas', valor: 2 }, 'no-toca');
      m.no({ tipo: 'inaugurar', obra: 'panaderia' }, 'no-esta-lista');
      assert.equal(JSON.stringify(m.sesion.partida), antes);
      m.si({ tipo: 'pulsar', boton: 'luz' });
      m.no({ tipo: 'comprar', obra: 'cancela' }, 'no-toca'); // la cancela llega más tarde
      m.no({ tipo: 'comprar', obra: 'huerto' }, 'no-toca');
      m.si({ tipo: 'comprar', obra: 'papeleria' });
      assert.equal(m.vista().paso.id, 'primera-cuenta');
      assert.equal(m.vista().paso.mano, true, 'la mano señala el primer bocadillo');
    });

    it('la primera cuenta es la del tendero, escrita en los textos; al acertar, la obra termina y se corta la cinta', () => {
      for (const [tienda, clave] of [['panaderia', 'c1.min5.rafa.cuenta'], ['papeleria', 'c1.min5.yoli.cuenta']]) {
        const m = mesa().guion({ tienda, hasta: 'primera-cuenta' });
        assert.equal(m.vista().cajas.find((c) => c.id === tienda).estado, 'en-obras');
        m.si({ tipo: 'empezar-tarea' });
        const escrita = TEXTOS.textos.find((t) => t.clave === clave);
        assert.equal(m.cuenta().texto.pregunta, escrita.texto);
        assert.deepEqual(m.cuenta().solucion, { resultado: Number(escrita.respuesta) });
        m.responder(true);
        assert.equal(m.sesion.tarea, null);
        assert.equal(m.vista().cajas.find((c) => c.id === tienda).estado, 'por-inaugurar');
        assert.equal(m.vista().paso.id, 'inaugurar-tienda');
        m.si({ tipo: 'inaugurar', obra: tienda });
        assert.equal(m.vista().cajas.find((c) => c.id === tienda).estado, 'abierto');
        const cuenta = m.sucesos('cuenta')[0];
        assert.equal(cuenta.fija, true);
        assert.equal(cuenta.chispas, ECO.chispas.turno[String(ECO.turnos.clientes_normal)]);
      }
    });

    it('si la primera cuenta no sale a la primera, el tendero trae otra del generador hasta el primer acierto', () => {
      const m = mesa().guion({ tienda: 'papeleria', hasta: 'primera-cuenta' });
      m.si({ tipo: 'empezar-tarea' });
      m.responder(false); // falla la escrita: no tiene problema más pequeño, vuelve la misma
      assert.equal(m.vista().tarea.etapa, 'otra-vez');
      m.responder(true);
      assert.ok(m.sesion.tarea, 'la tarea sigue: aún no ha acertado a la primera');
      assert.equal(m.vista().tarea.base.destreza, A.tareas['primera-cuenta'].si_no_sale_a_la_primera.destreza_del_repuesto.papeleria);
      assert.equal(m.vista().tarea.base.escalon, 1);
      assert.equal(m.vista().tarea.de, null, 'no se sabe cuántas serán');
      m.responder(true);
      assert.equal(m.sesion.tarea, null);
      assert.equal(m.vista().paso.id, 'inaugurar-tienda');
      assert.deepEqual(m.sucesos('cuenta').map((c) => [c.a_la_primera, c.corrigio, c.fija === true]), [[false, true, true], [true, false, false]]);
    });

    it('si no acierta nunca, la primera tienda termina sola a su hora y el guion sigue', () => {
      const m = mesa().guion({ hasta: 'primera-cuenta' });
      m.si({ tipo: 'empezar-tarea' });
      m.responder(false);
      m.pasar(ECO.inicio.obra_primera_tienda_min * MIN);
      m.responder(true); // corrige, ya con la obra terminada por debajo
      assert.equal(m.sesion.tarea, null);
      assert.equal(m.vista().paso.id, 'inaugurar-tienda');
      assert.equal(m.resumen().parte_a.primer_acierto_seg, null);
    });

    it('los tres clientes salen del generador del lugar, en el escalón 1; la misión paga y no da chispas', () => {
      const m = mesa().guion({ tienda: 'panaderia', hasta: 'tres-clientes' });
      const antes = m.sesion.partida.ladrillos;
      m.si({ tipo: 'empezar-tarea' });
      assert.equal(m.vista().tarea.de, 3);
      const destrezas = [];
      for (let i = 0; i < 3; i += 1) { destrezas.push(m.cuenta().destreza); assert.equal(m.cuenta().escalon, 1); assert.equal(m.cuenta().lugar, 'panaderia'); m.responder(true); }
      assert.deepEqual(destrezas, PROTO.destrezas.turnos.panaderia.slice(0, 3));
      assert.equal(m.sesion.partida.ladrillos, antes + ECO.inicio.mision_tres_clientes_paga);
      assert.equal(m.sesion.partida.chispas_farol, 0, 'la misión guiada no da chispas');
      const tarea = m.sucesos('tarea').filter((t) => t.momento === 'acaba')[1];
      assert.deepEqual([tarea.llego_por, tarea.cuentas, tarea.chispas, tarea.ladrillos], ['guiado', 3, 0, ECO.inicio.mision_tres_clientes_paga]);
    });

    it('la primera ronda son las cinco cuentas escritas; cada acierto le quita un minuto a la cancela', () => {
      const m = mesa().guion({ hasta: 'primera-ronda' });
      m.si({ tipo: 'empezar-tarea' });
      const cancela = () => m.sesion.partida.obras.find((o) => o.id === 'cancela').restante_seg;
      const alEmpezar = cancela();
      const preguntas = [];
      for (let i = 0; i < 5; i += 1) { preguntas.push(m.cuenta().texto.pregunta); m.responder(true, 4); }
      assert.deepEqual(preguntas, TEXTOS.primera_ronda_de_obra.map((c) => c.cuenta));
      // 20 segundos pensando y cinco chispas de un minuto.
      assert.equal(alEmpezar - cancela(), 20 + 5 * ECO.chispas.ronda * ECO.chispas.minutos_por_chispa * MIN);
      assert.ok(m.avisos.some((a) => a.tipo === 'textos' && a.claves.includes('c1.min5.reme.primera_chispa')));
      const tarea = m.sucesos('tarea').filter((t) => t.momento === 'acaba').pop();
      assert.deepEqual([tarea.clase, tarea.cuentas, tarea.aciertos, tarea.chispas, tarea.ladrillos, tarea.adelanto_seg], ['ronda', 5, 5, 5, 0, 320]);
    });

    it('las cuentas escritas del guion no mueven los escalones; los tres clientes, sí', () => {
      const m = mesa().guion({ tienda: 'papeleria', hasta: 'comprar-cancela' });
      // Papelería: tablas del 3, 4 y 6, reparto y otra vez tablas: dos aciertos seguidos de tablas, ninguno de sumar.
      assert.equal(m.sesion.escalones['tablas-del-3-4-y-6'].aciertos_seguidos, 2);
      assert.equal(m.sesion.escalones['tablas-del-2-5-y-10'], undefined, 'la cuenta escrita de Yoli no cuenta');
      m.guion({ tienda: 'papeleria', hasta: 'figurita' });
      assert.equal(m.sesion.escalones['sumar-y-restar-de-cabeza-hasta-100'], undefined, 'la primera ronda tampoco');
    });

    it('la figurita y el nombre del cole se eligen de una lista, mientras la cancela sigue en obras', () => {
      const m = mesa().guion({ hasta: 'figurita' });
      m.no({ tipo: 'elegir', lista: 'figuritas', valor: 7 }, 'no-esta-en-la-lista');
      m.no({ tipo: 'elegir', lista: 'figuritas', valor: 'Lince' }, 'no-esta-en-la-lista');
      m.no({ tipo: 'elegir', lista: 'nombres_de_colegio', valor: 0 }, 'no-toca');
      m.si({ tipo: 'elegir', lista: 'figuritas', valor: 6 });
      m.no({ tipo: 'elegir', lista: 'nombres_de_colegio', valor: TEXTOS.listas.nombres_de_colegio.length }, 'no-esta-en-la-lista');
      m.si({ tipo: 'elegir', lista: 'nombres_de_colegio', valor: 1 });
      assert.deepEqual([m.vista().figurita, m.vista().colegio], [6, 1]);
      assert.equal(m.vista().paso.id, 'esperar-cancela');
      assert.ok(m.sesion.partida.obras.some((o) => o.id === 'cancela'));
    });

    it('mientras termina la cancela puede echar otra mano: un turno en su tienda o una ronda', () => {
      const m = mesa().guion({ hasta: 'esperar-cancela' });
      const v = m.vista();
      assert.ok(v.puede.turnos.some((t) => t.lugar === 'panaderia' && t.abierto));
      assert.equal(v.puede.ronda, true);
      assert.deepEqual(v.puede.comprar, [], 'la cuadrilla está ocupada');
      m.si({ tipo: 'empezar-tarea', clase: 'ronda' });
      m.acabarTarea();
      assert.equal(m.sucesos('tarea').filter((t) => t.momento === 'acaba').pop().llego_por, 'bocadillo');
      m.guion();
      assert.equal(m.sesion.fase, 'parte-b');
    });

    it('la parte A tiene tope: a los siete minutos suena el timbre corto, esté donde esté', () => {
      const m = mesa().guion({ hasta: 'elegir-tienda' });
      m.pasar(fase('parte-a').minutos * MIN);
      assert.equal(m.sesion.fase, 'parte-a');
      assert.equal(m.vista().paso.id, 'timbre-corto');
      assert.equal(m.sesion.partida.jornada.abierta, false);
      assert.deepEqual(m.resumen().timbres.map((t) => `${t.fase}:${t.por}:${t.min}`), ['parte-a:campana:7']);
      m.no({ tipo: 'comprar', obra: 'panaderia' }, 'no-es-momento');
      // No llegó a elegir tienda: en la parte B la primera es la que dicen los datos.
      m.si({ tipo: 'pulsar', boton: 'seguir' });
      assert.equal(m.sesion.fase, 'parte-b');
      assert.equal(m.sesion.partida.primera_tienda, PROTO.parte_b.barrio.primera_tienda_si_no_eligio);
    });

    it('si el tope pilla una tarea abierta, la tarea se termina y se paga antes del timbre corto', () => {
      const m = mesa().guion({ hasta: 'tres-clientes' });
      m.si({ tipo: 'empezar-tarea' });
      m.responder(true);
      m.pasar(8 * MIN);
      assert.equal(m.vista().paso.id, 'tres-clientes', 'sigue en su tarea');
      assert.ok(m.sesion.tarea);
      const antes = m.sesion.partida.ladrillos;
      m.acabarTarea();
      assert.equal(m.sesion.partida.ladrillos, antes + ECO.inicio.mision_tres_clientes_paga);
      assert.equal(m.vista().paso.id, 'timbre-corto');
    });
  });

  describe('El salto a la parte B', () => {
    it('el barrio es el mismo para todos: dos tiendas y la cancela hechas, 230 ladrillos y la caja de la noche', () => {
      for (const tienda of ECO.inicio.tiendas_a_elegir) {
        const m = mesa().guion({ tienda });
        const p = m.sesion.partida;
        const otra = ECO.inicio.tiendas_a_elegir.find((t) => t !== tienda);
        assert.deepEqual(p.hechas, ['conserjeria', tienda, 'cancela', otra]);
        assert.equal(p.primera_tienda, tienda, 'la tienda elegida sigue siendo la primera');
        assert.equal(m.vista().cajas.find((c) => c.id === tienda).es_la_primera, true);
        assert.equal(p.ladrillos, PROTO.parte_b.barrio.ladrillos);
        assert.equal(p.jornada.caja_de_la_noche, ECO.caja_de_la_noche.vecinos + 2 * ECO.caja_de_la_noche.por_tienda_abierta);
        assert.equal(p.jornada.duracion_seg, fase('parte-b').minutos * MIN);
        assert.deepEqual(p.obras, []);
        const entrada = m.avisos.find((a) => a.tipo === 'entrada' && a.fase === 'parte-b');
        assert.deepEqual(entrada.textos, PROTO.parte_b.entrada.orden);
        assert.ok(m.avisos.some((a) => a.tipo === 'regalo-de-reme'), 'Reme regala un arreglo pequeño: no quedó nada en marcha');
        assert.ok(m.avisos.some((a) => a.tipo === 'caja-de-la-noche' && a.total === 50));
      }
    });

    it('las llaves nuevas son el Huerto y cuatro arreglos; lo del rato final sigue dormido', () => {
      const v = mesa().guion().vista();
      const estado = Object.fromEntries(v.cajas.flatMap((c) => (c.arreglos ? c.arreglos : [c])).map((c) => [c.id, c.estado]));
      for (const id of ['huerto', 'fuente', 'porche', 'albero', 'naranjos']) assert.equal(estado[id], 'con-llave', id);
      for (const id of ['pista-pintada', 'reloj-de-la-fachada', 'persianas']) assert.equal(estado[id], 'dormido', id);
      for (const id of ['panaderia', 'papeleria', 'cancela', 'conserjeria']) assert.equal(estado[id], 'abierto', id);
      assert.equal(v.cajas.find((c) => c.id === 'huerto').faltan, ECO.lugares.lista.find((l) => l.id === 'huerto').precio - PROTO.parte_b.barrio.ladrillos);
    });

    it('los escalones siguen como quedaron en la parte A', () => {
      const m = mesa().guion({ tienda: 'papeleria' });
      assert.equal(m.sesion.escalones['tablas-del-3-4-y-6'].aciertos_seguidos, 2);
    });

    it('la caja de la noche se recoge con un clic, una sola vez', () => {
      const m = mesa().guion();
      assert.equal(m.vista().puede.recoger_caja, 50);
      m.si({ tipo: 'recoger-caja' });
      assert.equal(m.sesion.partida.ladrillos, 280);
      m.no({ tipo: 'recoger-caja' }, 'sin-caja');
      assert.deepEqual(m.sucesos('recoge').map((s) => [s.que, s.ladrillos]), [['caja-de-la-noche', 50]]);
    });
  });

  describe('Comprar, la obra y la cinta', () => {
    it('una compra resta los ladrillos, pone la obra en marcha y deja apuntado qué más se podía comprar', () => {
      const m = mesa().parteB();
      m.si({ tipo: 'abrir-panel', obra: 'huerto' });
      m.si({ tipo: 'comprar', obra: 'huerto' });
      assert.equal(m.sesion.partida.ladrillos, 280 - 240);
      const compra = m.sucesos('compra').pop();
      assert.deepEqual([compra.id, compra.precio, compra.ladrillos, compra.minutos], ['huerto', 240, 280, 24]);
      assert.deepEqual([...compra.podia_tambien].sort(), ['albero', 'fuente', 'naranjos', 'porche']);
      assert.equal(m.vista().cajas.find((c) => c.id === 'huerto').estado, 'en-obras');
      assert.equal(m.resumen().decisiones.con_dos_o_mas, 1);
      assert.equal(m.sucesos('panel').length, 0, 'el panel que acaba en compra no se apunta como «panel sin compra»');
    });

    it('lo que no se puede comprar se rechaza con su motivo y no cambia nada', () => {
      const m = mesa().parteB();
      m.si({ tipo: 'comprar', obra: 'huerto' });
      const antes = JSON.stringify(m.sesion.partida);
      assert.equal(m.no({ tipo: 'comprar', obra: 'fuente' }).motivo, 'sin-cuadrilla');
      assert.equal(m.no({ tipo: 'comprar', obra: 'huerto' }).motivo, 'en-obras');
      assert.equal(m.no({ tipo: 'comprar', obra: 'panaderia' }).motivo, 'hecha');
      assert.equal(m.no({ tipo: 'comprar', obra: 'pista-pintada' }).motivo, 'cerrada');
      // El Aula es la llave corta del rato final (decisión 4): existe, pero sin llave hasta entonces.
      assert.equal(m.no({ tipo: 'comprar', obra: 'aula' }).motivo, 'cerrada');
      assert.equal(m.no({ tipo: 'comprar', obra: 'horno-nuevo' }).motivo, 'no-existe');
      assert.equal(m.no({ tipo: 'comprar' }).motivo, 'no-existe');
      assert.equal(JSON.stringify(m.sesion.partida), antes);
      const pobre = mesa().guion(); // sin recoger la caja: 230 ladrillos
      pobre.si({ tipo: 'empezar-fase' });
      const r = pobre.no({ tipo: 'comprar', obra: 'huerto' }, 'faltan-ladrillos');
      assert.equal(r.faltan, 10);
    });

    it('abrir un panel y cerrarlo sin comprar queda apuntado, con lo que faltaba', () => {
      const m = mesa().guion();
      m.si({ tipo: 'empezar-fase' });
      m.si({ tipo: 'abrir-panel', obra: 'huerto' });
      assert.deepEqual(m.vista().panel, { id: 'huerto' });
      m.si({ tipo: 'cerrar-panel' });
      m.si({ tipo: 'abrir-panel', obra: 'fuente' });
      m.si({ tipo: 'abrir-panel', obra: 'porche' }); // abrir otro cierra el anterior
      m.si({ tipo: 'cerrar-panel' });
      assert.deepEqual(m.sucesos('panel').map((s) => [s.id, s.faltaban]), [['huerto', 10], ['fuente', null], ['porche', null]]);
    });

    it('mirando, una obra termina a su hora; el registro dice de dónde salió cada segundo', () => {
      const m = mesa().parteB();
      m.si({ tipo: 'comprar', obra: 'fuente' });
      m.pasar(5 * MIN - 1);
      assert.equal(m.vista().cajas[4].arreglos.find((a) => a.id === 'fuente').estado, 'en-obras');
      m.pasar(1);
      assert.equal(m.vista().cajas[4].arreglos.find((a) => a.id === 'fuente').estado, 'por-inaugurar');
      const termina = m.sucesos('obra').find((s) => s.momento === 'termina' && s.id === 'fuente');
      assert.deepEqual([termina.mirando_seg, termina.pensando_seg, termina.chispas_seg], [300, 0, 0]);
      m.si({ tipo: 'inaugurar', obra: 'fuente' });
      m.no({ tipo: 'inaugurar', obra: 'fuente' }, 'no-esta-lista');
      const obra = m.resumen().obras.find((o) => o.id === 'fuente');
      assert.deepEqual([Math.round((obra.min_terminada - obra.min_compra) * 100) / 100, obra.min_adelantados], [5, 0]);
    });

    it('la inauguración espera a que acabe la tarea', () => {
      const m = mesa().parteB();
      m.si({ tipo: 'comprar', obra: 'fuente' });
      m.si({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'panaderia' });
      m.pasar(6 * MIN);
      assert.deepEqual(m.sesion.partida.por_inaugurar, ['fuente']);
      m.no({ tipo: 'inaugurar', obra: 'fuente' }, 'hay-una-tarea');
      m.no({ tipo: 'comprar', obra: 'porche' }, 'hay-una-tarea');
      m.acabarTarea();
      m.si({ tipo: 'inaugurar', obra: 'fuente' });
    });

    it('las chispas sin obra van al farol; el farol se gasta en la obra que el niño diga', () => {
      const m = mesa().parteB();
      m.si({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'panaderia' });
      m.acabarTarea();
      assert.equal(m.sesion.partida.chispas_farol, ECO.farol.capacidad, 'diez chispas: seis al farol y el resto a la hucha');
      assert.equal(m.sucesos('farol').reduce((a, s) => a + s.guardadas, 0), ECO.farol.capacidad);
      m.no({ tipo: 'usar-farol', obra: 'fuente' }, 'no-esta-en-obras');
      m.si({ tipo: 'comprar', obra: 'porche' });
      assert.deepEqual(m.vista().puede.farol, [{ obra: 'porche', chispas: 6 }]);
      m.si({ tipo: 'usar-farol', obra: 'porche' });
      assert.equal(m.sesion.partida.chispas_farol, 0);
      assert.equal(m.sesion.partida.obras[0].restante_seg, (10 - 6) * MIN);
      m.no({ tipo: 'usar-farol', obra: 'porche' }, 'farol-vacio');
      assert.deepEqual(m.sucesos('farol').pop(), { ...m.sucesos('farol').pop(), guardadas: 0, usadas: 6, obra: 'porche' });
      // Comprar con el farol puesto de paso: la fuente (5 minutos) termina en el acto con 5 de las 6 chispas.
      const otro = mesa().parteB();
      otro.si({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'panaderia' });
      otro.acabarTarea();
      otro.si({ tipo: 'comprar', obra: 'fuente', usar_farol: true });
      assert.deepEqual(otro.sesion.partida.por_inaugurar, ['fuente']);
      assert.equal(otro.sesion.partida.chispas_farol, 1);
      const termina = otro.sucesos('obra').find((s) => s.momento === 'termina' && s.id === 'fuente');
      assert.deepEqual([termina.mirando_seg, termina.pensando_seg, termina.chispas_seg], [0, 0, 300]);
    });
  });

  describe('Un turno', () => {
    const turno = (lugar = 'panaderia') => {
      const m = mesa().parteB();
      m.si({ tipo: 'comprar', obra: 'huerto' });
      m.si({ tipo: 'empezar-tarea', clase: 'turno', lugar, llego_por: 'bocadillo' });
      return m;
    };
    const huerto = (m) => m.sesion.partida.obras.find((o) => o.id === 'huerto')?.restante_seg ?? 0;

    it('lo empieza el niño; tiene cinco clientes que alternan las destrezas del lugar, cada una en su escalón', () => {
      const m = turno('panaderia');
      assert.equal(m.vista().tarea.de, ECO.turnos.clientes_normal);
      const destrezas = [];
      for (let i = 0; i < 5; i += 1) {
        const c = m.cuenta();
        destrezas.push(c.destreza);
        assert.equal(c.lugar, 'panaderia');
        assert.ok(GENERADORES[c.destreza].lugares.includes('panaderia'));
        assert.ok(FORMAS[c.responder.forma], c.responder.forma);
        m.responder(true);
      }
      const T = PROTO.destrezas.turnos.panaderia;
      assert.deepEqual(destrezas, [0, 1, 2, 3, 4].map((i) => T[i % T.length]));
      assert.equal(m.sesion.tarea, null);
      assert.deepEqual(m.sesion.hechos.turnos, { panaderia: 1 });
    });

    it('mientras hay una cuenta delante la campana no se ve y la franja está quieta; al confirmar da el salto', () => {
      const m = turno();
      assert.equal(m.vista().barra.campana.visible, false);
      const quieta = m.vista().tarea.franja.restante_seg;
      m.pasar(30);
      assert.equal(m.vista().tarea.franja.restante_seg, quieta, 'la franja no se mueve mientras piensa');
      assert.equal(huerto(m), quieta - 30, 'por debajo, la obra sigue contando a su favor');
      m.responder(true, 0);
      const salto = m.avisos.filter((a) => a.tipo === 'franja').pop();
      assert.deepEqual([salto.de_seg, salto.a_seg], [quieta, quieta - 30 - 2 * MIN], 'lo pasado mientras pensaba y las dos chispas');
      m.acabarTarea();
      assert.equal(m.vista().barra.campana.visible, true);
    });

    it('todo a la primera: dos chispas por cliente y la caja entera de la tienda', () => {
      const m = turno();
      const obraAntes = huerto(m);
      m.acabarTarea(5);
      assert.equal(m.sesion.partida.ladrillos, 40 + ECO.turnos.caja_tienda);
      assert.equal(obraAntes - huerto(m), 25 + 10 * MIN);
      const tarea = m.sucesos('tarea').filter((t) => t.momento === 'acaba').pop();
      assert.deepEqual([tarea.clase, tarea.lugar, tarea.llego_por, tarea.cuentas, tarea.aciertos, tarea.chispas, tarea.ladrillos, tarea.seg, tarea.adelanto_seg],
        ['turno', 'panaderia', 'bocadillo', 5, 5, 10, 50, 25, 625]);
      const r = m.resumen();
      // El número que se compara con la raya es el de la parte B y de las tareas por su cuenta: este turno, 625 / 25.
      assert.deepEqual([r.adelanto.tareas_con_obra, r.adelanto.seg_de_obra, r.adelanto.seg_de_tarea, r.adelanto.min_de_obra_por_min_de_tarea], [1, 625, 25, 25]);
      // Con todo, entran también las dos tareas con obra de la parte A (la primera cuenta, 120 de obra; la ronda, 325 en 25).
      // De la primera cuenta solo cuenta lo que duró la obra: termina con el acierto, a los 5 segundos.
      const todo = r.adelanto.de_la_jornada;
      assert.deepEqual([todo.tareas_con_obra, todo.seg_de_obra, todo.seg_de_tarea, todo.min_de_obra_por_min_de_tarea], [3, 1070, 55, 19.45]);
      assert.equal(r.tareas_en_b.por_su_cuenta, 1);
      assert.equal(r.tareas_en_b.llego_por.bocadillo, 1);
      assert.equal(r.tareas_en_b.sin_que_se_lo_propongan, 1, 'la empezó por un bocadillo: nadie se la propuso');
    });

    it('un fallo enseña el error, se convierte en el problema más pequeño y vuelve la cuenta: cobra la mitad y no da chispas', () => {
      const m = turno('papeleria');
      const base = m.cuenta();
      const obraAntes = huerto(m);
      m.responder(false, 10);
      const error = m.avisos.filter((a) => a.tipo === 'error').pop();
      assert.ok(error.pista, 'el error trae su pista');
      const v = m.vista().tarea;
      assert.equal(v.etapa, 'pequeno');
      assert.equal(v.cuenta.texto.pregunta, base.masPequeno.texto);
      assert.deepEqual(v.cuenta.solucion, base.masPequeno.solucion);
      assert.ok(v.anterior, 'la primera respuesta se queda a un lado');
      m.responder(true, 4);
      assert.equal(m.vista().tarea.etapa, 'otra-vez');
      assert.equal(m.cuenta().id, base.id);
      m.responder(true, 4);
      assert.equal(m.vista().tarea.numero, 2, 'pasa al segundo cliente');
      assert.equal(obraAntes - huerto(m), 18, 'solo ha contado el tiempo: lo corregido no da chispas');
      const cuenta = m.sucesos('cuenta').pop();
      assert.deepEqual([cuenta.a_la_primera, cuenta.corrigio, cuenta.chispas, cuenta.ms_confirmar], [false, true, 0, 10000]);
      for (let i = 0; i < 4; i += 1) m.responder(true);
      // La revancha: una cuenta gemela de la fallada. A la primera devuelve las chispas de aquel cliente.
      const v2 = m.vista().tarea;
      assert.equal(v2.etapa, 'revancha');
      assert.equal(v2.cuenta.destreza, base.destreza);
      assert.equal(v2.cuenta.variante, base.variante);
      assert.notDeepEqual(v2.cuenta.solucion, base.solucion);
      const antesDeLaRevancha = huerto(m);
      m.responder(true, 0);
      assert.equal(antesDeLaRevancha - huerto(m), 2 * MIN);
      assert.equal(m.sesion.tarea, null);
      // Cuatro a la primera y uno corregido: 50 × (4 + 0,5) / 5 = 45.
      assert.equal(m.sesion.partida.ladrillos, 40 + 45);
      const tarea = m.sucesos('tarea').filter((t) => t.momento === 'acaba').pop();
      assert.deepEqual([tarea.cuentas, tarea.aciertos, tarea.chispas, tarea.ladrillos], [6, 5, 10, 45]);
      assert.equal(m.sucesos('cuenta').pop().revancha, true);
    });

    it('la revancha fallada no quita nada: el turno se cobra igual', () => {
      const m = turno();
      m.responder(false);
      for (let i = 0; i < 20 && m.vista().tarea.etapa !== 'revancha'; i += 1) m.responder(true);
      const antes = m.sesion.partida.ladrillos;
      m.responder(false, 6);
      assert.equal(m.sesion.tarea, null);
      assert.equal(m.sesion.partida.ladrillos, antes + 45);
      assert.equal(m.avisos.filter((a) => a.tipo === 'revancha').pop().bien, false);
    });

    it('el segundo fallo enseña la cuenta resuelta y trae un cliente gemelo', () => {
      const m = turno('papeleria');
      const base = m.cuenta();
      m.responder(false);
      m.responder(false); // falla también el problema más pequeño
      const apoyo = m.avisos.filter((a) => a.tipo === 'apoyo').pop();
      assert.deepEqual(apoyo.solucion, base.solucion);
      const v = m.vista().tarea;
      assert.equal(v.etapa, 'gemelo');
      assert.equal(v.cuenta.destreza, base.destreza);
      assert.notEqual(v.cuenta.id, base.id);
      m.responder(true);
      assert.equal(m.vista().tarea.numero, 2);
      const cuenta = m.sucesos('cuenta').pop();
      assert.deepEqual([cuenta.a_la_primera, cuenta.corrigio, cuenta.chispas], [false, true, 0]);
      // Y si tampoco sale el gemelo, se pasa al siguiente sin haber corregido.
      m.responder(false); m.responder(true); m.responder(false); m.responder(false);
      assert.equal(m.vista().tarea.numero, 3);
      assert.deepEqual([m.sucesos('cuenta').pop().corrigio], [false]);
    });

    it('una respuesta errónea dada en menos de segundo y medio no cuenta ni paga: «léelo con calma»', () => {
      const m = turno();
      const id = m.cuenta().id;
      m.responder(false, 1.4);
      assert.equal(m.avisos.pop().tipo, 'lee-con-calma');
      assert.equal(m.vista().tarea.etapa, 'cuenta', 'sigue la misma cuenta, sin error ni problema pequeño');
      assert.equal(m.cuenta().id, id);
      assert.equal(m.sucesos('cuenta').pop().precipitada, true);
      assert.equal(m.vista().tarea.fallos, 0);
      m.responder(true, 3); // se lo piensa y acierta: el aviso no le ha costado nada
      const cuenta = m.sucesos('cuenta').pop();
      assert.deepEqual([cuenta.a_la_primera, cuenta.chispas, cuenta.precipitada], [true, 2, undefined]);
      m.acabarTarea();
      assert.equal(m.sesion.partida.ladrillos, 40 + 50, 'cobra el turno entero');
      const r = m.resumen().respuestas;
      assert.deepEqual([r.respuestas, r.precipitadas], [9 + 5, 1]);
      // Un acierto dado deprisa sí cuenta.
      const rapido = turno();
      rapido.responder(true, 0.5);
      assert.equal(rapido.sucesos('cuenta').pop().a_la_primera, true);
    });

    it('el aviso es uno solo por cuenta: tantear deprisa acaba en fallo, sin chispas y con la mitad de la caja', () => {
      // Una ráfaga de respuestas a ciegas. La primera errónea es el aviso («léelo con calma»).
      // Durante el segundo y medio siguiente el HILO no admite otra errónea ni apunta nada (ronda
      // 4: antes lo hacía cumplir solo la pantalla, con «Comprobar» en gris). Pasado ese rato, la
      // siguiente errónea ya es un fallo como cualquier otro: no hay un segundo aviso.
      const errorRechazado = (t, segundos) => {
        const antes = t.sesion.registro.sucesos.length;
        t.reloj.avanzar(segundos * 1000);
        t.no({ tipo: 'responder', respuesta: respuestaEquivocada(t.hilo.formas, t.cuenta(), crearAzar(5)) }, 'lee-con-calma');
        assert.equal(t.sesion.registro.sucesos.length, antes, 'una errónea dentro de la calma no apunta nada');
        assert.equal(t.vista().tarea.etapa, 'cuenta');
      };
      const m = turno();
      const farol = m.sesion.partida.chispas_farol;
      const obra = huerto(m);
      m.responder(false, 0.5);
      assert.equal(m.avisos.pop().tipo, 'lee-con-calma');
      errorRechazado(m, 0.1);
      errorRechazado(m, 1.3);
      m.responder(false, 0.2); // 1,6 s después del aviso
      assert.equal(m.vista().tarea.etapa, 'pequeno', 'pasada la calma, la errónea ya cuenta: sale el error y su problema pequeño');
      assert.equal(m.vista().tarea.fallos, 1);
      m.responder(true, 0.5); // el problema pequeño
      m.responder(true, 0.5); // y la cuenta, al fin bien
      const cuenta = m.sucesos('cuenta').pop();
      assert.deepEqual([cuenta.a_la_primera, cuenta.corrigio, cuenta.chispas], [false, true, 0], 'no es un acierto a la primera ni da chispas');
      assert.equal(m.sesion.partida.chispas_farol, farol);
      assert.ok(Math.abs(obra - huerto(m) - 3.1) < 1e-6, 'la obra solo ha avanzado los 3,1 segundos de reloj');
      // El segundo y medio de la pregunta se cuenta una sola vez, desde que aparece la cuenta;
      // después del aviso, la calma dura su segundo y medio, y la siguiente errónea es un fallo.
      const lento = turno();
      lento.responder(false, 1.4);
      assert.equal(lento.avisos.pop().tipo, 'lee-con-calma');
      lento.responder(false, 1.6);
      assert.equal(lento.vista().tarea.etapa, 'pequeno');
      // Una buena dentro de la calma sí se admite (la pantalla no la manda: espera a que vuelva
      // «Comprobar»). La errónea precipitada no contó, así que sigue siendo «a la primera».
      const buena = turno();
      buena.responder(false, 0.3);
      buena.responder(true, 0.3);
      assert.equal(buena.sucesos('cuenta').filter((c) => !c.precipitada).pop().a_la_primera, true);
      // N errores a ciegas, cada uno en cuanto se puede, y un acierto: nunca «a la primera».
      for (const errores of [2, 3, 6]) {
        const t = turno();
        for (let i = 0; i < errores && t.vista().tarea.etapa === 'cuenta'; i += 1) t.responder(false, i === 0 ? 0.2 : 1.6);
        for (let i = 0; i < 6 && t.vista().tarea.numero === 1 && t.sesion.tarea; i += 1) t.responder(true, 0.2);
        const hecha = t.sucesos('cuenta').filter((c) => !c.precipitada).pop();
        assert.deepEqual([hecha.a_la_primera, hecha.chispas], [false, 0], `${errores} errores rápidos y un acierto`);
      }
    });

    it('la respuesta precipitada no mueve los escalones: ni rompe una racha ni cuenta como fallo', () => {
      const m = turno();
      const antes = JSON.stringify(m.sesion.escalones);
      m.responder(false, 0.3);
      assert.equal(m.avisos.pop().tipo, 'lee-con-calma');
      assert.equal(JSON.stringify(m.sesion.escalones), antes, 'la regla de los escalones no se ha enterado');
      assert.deepEqual(m.vista().escalones, mesa().parteB().vista().escalones);
    });

    it('una respuesta vacía o a medias no se puede confirmar y nunca cuenta como fallo', () => {
      const m = turno('papeleria');
      const antes = m.sesion.registro.sucesos.length;
      m.reloj.avanzar(5000);
      m.no({ tipo: 'responder', respuesta: {} }, 'respuesta-a-medias');
      m.no({ tipo: 'responder', respuesta: null }, 'respuesta-a-medias');
      m.no({ tipo: 'responder' }, 'respuesta-a-medias');
      const cuenta = m.cuenta();
      const media = Object.fromEntries(Object.keys(cuenta.solucion).map((id) => [id, null]));
      m.no({ tipo: 'responder', respuesta: media }, 'respuesta-a-medias');
      assert.equal(m.vista().tarea.etapa, 'cuenta');
      assert.equal(m.sesion.registro.sucesos.length, antes);
    });

    it('«Ayuda» hace lo mismo que el primer fallo sin haber fallado: cobra entero, no da chispas y tiene revancha', () => {
      const m = turno('papeleria');
      const base = m.cuenta();
      assert.equal(m.vista().puede.ayuda, true);
      m.si({ tipo: 'ayuda' });
      assert.equal(m.vista().tarea.etapa, 'pequeno');
      assert.equal(m.vista().puede.ayuda, false);
      m.no({ tipo: 'ayuda' }, 'no-toca');
      m.responder(true); m.responder(true);
      const cuenta = m.sucesos('cuenta').pop();
      assert.deepEqual([cuenta.a_la_primera, cuenta.corrigio, cuenta.pidio_ayuda, cuenta.chispas], [false, false, true, 0]);
      assert.equal(m.sesion.escalones[base.destreza].aciertos_seguidos, 0, 'no cuenta como acierto');
      assert.equal(m.sesion.escalones[base.destreza].fallos_seguidos, 0, 'ni como fallo');
      for (let i = 0; i < 4; i += 1) m.responder(true);
      assert.equal(m.vista().tarea.etapa, 'revancha');
      m.responder(true);
      assert.equal(m.sesion.partida.ladrillos, 40 + 50, 'lo resuelto con ayuda cobra entero');
    });

    it('«Enséñame uno» enseña el ejemplo resuelto de ese escalón y deja la cuenta en pantalla', () => {
      const m = turno('papeleria');
      const base = m.cuenta();
      m.si({ tipo: 'ensename' });
      const ejemplo = m.avisos.filter((a) => a.tipo === 'ejemplo').pop().ejemplo;
      assert.deepEqual(ejemplo, GENERADORES[base.destreza].ejemplo(base.escalon));
      assert.equal(m.cuenta().id, base.id);
      m.responder(true);
      const cuenta = m.sucesos('cuenta').pop();
      assert.deepEqual([cuenta.a_la_primera, cuenta.pidio_ayuda, cuenta.chispas], [false, true, 0]);
    });

    it('tres aciertos seguidos de una destreza la suben de escalón; la regla es la que se pasó', () => {
      const m = mesa().guion({ tienda: 'papeleria' });
      m.si({ tipo: 'recoger-caja' });
      m.si({ tipo: 'empezar-fase' });
      m.si({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'papeleria' });
      // Traía dos aciertos de tablas de la parte A: con el primero de este turno, sube.
      assert.equal(m.cuenta().escalon, 1);
      m.responder(true);
      assert.ok(m.avisos.some((a) => a.tipo === 'escalon' && a.cambio === 'sube' && a.destreza === 'tablas-del-3-4-y-6'));
      assert.equal(m.vista().escalones['tablas-del-3-4-y-6'], 2);
      m.acabarTarea();
      m.si({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'papeleria' });
      const escalones = [];
      for (let i = 0; i < 5; i += 1) { if (m.cuenta().destreza === 'tablas-del-3-4-y-6') escalones.push(m.cuenta().escalon); m.responder(true); }
      assert.ok(escalones.every((e) => e >= 2), JSON.stringify(escalones));
    });

    it('con la llave del Huerto ya se despacha en su puesto, con la caja de puesto; sin llave, no', () => {
      const m = mesa().parteB();
      assert.deepEqual(m.vista().puede.turnos.map((t) => [t.lugar, t.abierto]), [['panaderia', true], ['papeleria', true], ['huerto', false]]);
      m.si({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'huerto' });
      assert.ok(Array.from({ length: 5 }, () => { const d = m.cuenta().destreza; m.responder(true); return d; }).every((d) => d === 'filas-por-columnas'));
      assert.equal(m.sesion.partida.ladrillos, 280 + ECO.turnos.caja_puesto);
      m.no({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'aula' }, 'lugar-sin-llave');
      m.no({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'conserjeria' }, 'lugar-sin-llave');
      m.no({ tipo: 'empezar-tarea', clase: 'pedido' }, 'clase-desconocida');
    });

    it('a quien va despacio (40 segundos por cliente o más) le tocan turnos de tres, que reparten la misma caja', () => {
      const m = mesa().parteB();
      assert.equal(m.vista().puede.turnos[0].clientes, ECO.turnos.clientes_normal);
      m.si({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'panaderia' });
      m.acabarTarea(50);
      m.si({ tipo: 'comprar', obra: 'huerto' });
      assert.equal(m.vista().puede.turnos[0].clientes, ECO.turnos.clientes_corto);
      m.si({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'papeleria' });
      assert.equal(m.vista().tarea.de, 3);
      const antes = m.sesion.partida.ladrillos;
      const obraAntes = m.sesion.partida.obras[0].restante_seg;
      m.acabarTarea(50);
      assert.equal(m.sesion.partida.ladrillos, antes + ECO.turnos.caja_tienda);
      assert.equal(obraAntes - m.sesion.partida.obras[0].restante_seg, 150 + 3 * ECO.chispas.turno['3'] * MIN);
    });
  });

  describe('La ronda de obra y «Lo calculo yo»', () => {
    it('la ronda solo se ofrece con una obra en marcha; son cinco cuentas de cálculo, una chispa cada una y ningún ladrillo', () => {
      const m = mesa().parteB();
      assert.equal(m.vista().puede.ronda, false);
      m.no({ tipo: 'empezar-tarea', clase: 'ronda' }, 'sin-obra-en-marcha');
      m.si({ tipo: 'comprar', obra: 'huerto' });
      m.si({ tipo: 'empezar-tarea', clase: 'ronda', llego_por: 'lo-siguiente' });
      const obraAntes = m.sesion.partida.obras[0].restante_seg;
      const vistas = [];
      for (let i = 0; i < 5; i += 1) {
        const c = m.cuenta();
        vistas.push(c.texto.pregunta);
        assert.equal(c.lugar, 'obra');
        assert.ok(PROTO.destrezas.ronda_de_obra.destrezas.includes(c.destreza));
        m.responder(true, 3);
      }
      assert.equal(new Set(vistas).size, 5, 'no se repite ningún hecho dentro de una ronda');
      assert.equal(m.sesion.tarea, null, 'no hay revancha');
      assert.equal(obraAntes - m.sesion.partida.obras[0].restante_seg, 15 + 5 * MIN);
      assert.equal(m.sesion.partida.ladrillos, 40);
      assert.equal(m.resumen().tareas_en_b.llego_por['lo-siguiente'], 1);
    });

    it('en la ronda, fallar dos veces pasa a la siguiente; la gemela abre la próxima ronda', () => {
      const m = mesa().parteB();
      m.si({ tipo: 'comprar', obra: 'huerto' });
      m.si({ tipo: 'empezar-tarea', clase: 'ronda' });
      const fallada = m.cuenta();
      m.responder(false); m.responder(false);
      assert.equal(m.vista().tarea.numero, 2);
      assert.equal(m.vista().tarea.etapa, 'cuenta');
      m.acabarTarea();
      assert.ok(m.sesion.gemela_de_ronda);
      m.si({ tipo: 'empezar-tarea', clase: 'ronda' });
      assert.equal(m.cuenta().destreza, fallada.destreza);
      assert.equal(m.cuenta().variante, fallada.variante);
      assert.notEqual(m.cuenta().texto.pregunta, fallada.texto.pregunta);
      assert.equal(m.sesion.gemela_de_ronda, null);
    });

    it('«Lo calculo yo» sale en el panel de la obra recién comprada, una vez por compra: dos chispas para esa obra', () => {
      const m = mesa().parteB();
      assert.deepEqual(m.vista().puede.gestion, []);
      m.no({ tipo: 'empezar-tarea', clase: 'gestion', obra: 'huerto' }, 'sin-boton');
      m.si({ tipo: 'comprar', obra: 'huerto' });
      assert.deepEqual(m.vista().puede.gestion, [{ obra: 'huerto', destreza: 'filas-por-columnas', boton: 'p0.gestion.huerto' }]);
      m.si({ tipo: 'empezar-tarea', clase: 'gestion', obra: 'huerto' });
      const c = m.cuenta();
      assert.deepEqual([c.destreza, c.lugar], ['filas-por-columnas', 'mapa']);
      assert.match(c.texto.pregunta, /lechugas/);
      m.responder(true, 10);
      assert.equal(m.sesion.partida.obras[0].restante_seg, 24 * MIN - 10 - ECO.chispas.gestion * MIN);
      const tarea = m.sucesos('tarea').filter((t) => t.momento === 'acaba').pop();
      assert.deepEqual([tarea.clase, tarea.lugar, tarea.llego_por, tarea.cuentas, tarea.chispas], ['gestion', 'huerto', 'panel', 1, 2]);
      assert.deepEqual(m.vista().puede.gestion, []);
      m.no({ tipo: 'empezar-tarea', clase: 'gestion', obra: 'huerto' }, 'sin-boton');
    });

    it('el botón de un arreglo pide repartir («el material»); en la parte A no hay botones', () => {
      const m = mesa().parteB();
      m.si({ tipo: 'comprar', obra: 'porche' });
      m.si({ tipo: 'empezar-tarea', clase: 'gestion', obra: 'porche' });
      assert.deepEqual([m.cuenta().destreza, m.cuenta().lugar], ['repartir-en-cajas-con-resto', 'mapa']);
      m.responder(false); m.responder(true); m.responder(true); // corregida: sin chispas, y sin revancha
      assert.equal(m.sesion.tarea, null);
      assert.equal(m.sucesos('tarea').pop().chispas, 0);
      const a = mesa().guion({ hasta: 'primera-ronda' });
      assert.deepEqual(a.vista().puede.gestion, []);
    });
  });

  describe('La campana y el timbre', () => {
    it('la campana de la parte B da el timbre en su segundo, ni antes ni después, y se pasa a las puertas', () => {
      const m = mesa().parteB();
      m.pasar(fase('parte-b').minutos * MIN - 1);
      assert.equal(m.sesion.fase, 'parte-b');
      assert.equal(m.vista().barra.campana.quedan_seg, 1);
      m.pasar(1);
      assert.equal(m.sesion.fase, 'puertas');
      const r = m.resumen();
      assert.equal(r.seg_por_fase['parte-b'], fase('parte-b').minutos * MIN);
      assert.deepEqual(r.timbres.pop(), { fase: 'parte-b', por: 'campana', min: 18 });
      assert.ok(m.avisos.some((a) => a.tipo === 'textos' && a.claves.includes('c1.timbre.titulo')));
    });

    it('dos minutos antes sale el aviso tranquilo, una sola vez', () => {
      const m = mesa().parteB();
      m.pasar(16 * MIN - 1);
      assert.equal(m.avisos.filter((a) => a.tipo === 'aviso-timbre').length, 0);
      m.pasar(30);
      assert.equal(m.avisos.filter((a) => a.tipo === 'aviso-timbre').length, 1);
      assert.equal(m.vista().barra.aviso_timbre, true);
    });

    it('el turno abierto al sonar el timbre se termina y se paga; después, las puertas', () => {
      const m = mesa().parteB();
      m.pasar(17 * MIN + 30);
      m.si({ tipo: 'comprar', obra: 'huerto' });
      m.si({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'panaderia' });
      m.pasar(2 * MIN);
      assert.equal(m.sesion.fase, 'parte-b', 'el timbre espera');
      assert.ok(m.sesion.tarea);
      assert.equal(m.sesion.partida.jornada.segundos, 18 * MIN, 'la campana no pasa del timbre');
      const antes = m.sesion.partida.ladrillos;
      m.acabarTarea();
      assert.equal(m.sesion.fase, 'puertas');
      assert.equal(m.sesion.partida.ladrillos, antes + 50);
      assert.equal(m.sesion.partida.jornada.abierta, false);
      // Lo que quedó en marcha espera a la noche: el Huerto sigue en obras.
      assert.ok(m.sesion.partida.obras.some((o) => o.id === 'huerto'));
    });

    it('«Tocar el timbre ya» solo se ofrece con el aviso del timbre ya dado, y entonces cierra la jornada en el acto', () => {
      const m = mesa().parteB();
      m.pasar(3 * MIN);
      // En el minuto 3 de 18 no hay botón: un timbre pedido ahí dejaría a ese puesto sin el rato sin consigna.
      assert.equal(m.vista().puede.timbre, false);
      m.no({ tipo: 'tocar-timbre' }, 'no-es-momento');
      assert.equal(m.sesion.fase, 'parte-b');
      m.pasar((fase('parte-b').minutos - ECO.jornada.aviso_antes_del_timbre_min) * MIN - 3 * MIN);
      assert.equal(m.vista().barra.aviso_timbre, true);
      assert.equal(m.vista().puede.timbre, true);
      m.si({ tipo: 'tocar-timbre' });
      assert.equal(m.sesion.fase, 'puertas');
      assert.deepEqual(m.resumen().timbres.pop(), { fase: 'parte-b', por: 'boton', min: fase('parte-b').minutos - ECO.jornada.aviso_antes_del_timbre_min });
      m.no({ tipo: 'tocar-timbre' }, 'no-es-momento');
    });

    it('en la parte A no hay «Tocar el timbre ya»: ni lo ofrece el hilo ni lo admite', () => {
      const m = mesa().guion({ hasta: 'elegir-tienda' });
      assert.equal(m.vista().puede.timbre, false);
      m.no({ tipo: 'tocar-timbre' }, 'no-es-momento');
      m.pasar(6 * MIN); // ya dentro de los dos últimos minutos de la parte A
      assert.equal(m.vista().puede.timbre, false);
      m.no({ tipo: 'tocar-timbre' }, 'no-es-momento');
      assert.equal(m.sesion.fase, 'parte-a');
    });

    it('la cinta va por delante del timbre: lo que termina con el último turno se inaugura antes de que suene', () => {
      const m = mesa().parteB();
      m.si({ tipo: 'comprar', obra: 'fuente' });
      const duracion = m.sesion.partida.obras[0].restante_seg;
      m.pasar(fase('parte-b').minutos * MIN - 30); // faltan 30 segundos para el timbre
      assert.ok(duracion < fase('parte-b').minutos * MIN - 30);
      // La fuente terminó hace rato y espera su cinta. Se compra otra obra corta y se empieza un turno que pasa del timbre.
      m.si({ tipo: 'inaugurar', obra: 'fuente' });
      m.si({ tipo: 'comprar', obra: 'porche' });
      m.si({ tipo: 'empezar-tarea', clase: 'ronda' });
      m.sesion = { ...m.sesion, partida: { ...m.sesion.partida, obras: m.sesion.partida.obras.map((o) => ({ ...o, restante_seg: 100 })) } };
      for (let i = 0; i < 4; i += 1) m.responder(true, 15); // pasa la hora del timbre con la ronda abierta
      assert.equal(m.sesion.fase, 'parte-b', 'el timbre espera a que acabe la tarea');
      m.responder(true, 15);
      assert.equal(m.sesion.tarea, null);
      // El porche terminó con la ronda abierta: antes del timbre, su cinta.
      assert.deepEqual(m.sesion.partida.por_inaugurar, ['porche']);
      assert.equal(m.sesion.fase, 'parte-b', 'la jornada no se cierra con una cinta por cortar');
      const p = m.vista().puede;
      assert.deepEqual([p.inaugurar, p.comprar, p.turnos, p.ronda, p.timbre], [['porche'], [], [], false, false], 'solo se puede cortar la cinta');
      m.no({ tipo: 'comprar', obra: 'albero' }, 'no-es-momento');
      m.no({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'panaderia' }, 'no-es-momento');
      m.pasar(40);
      assert.equal(m.sesion.fase, 'parte-b', 'y espera lo que haga falta');
      m.si({ tipo: 'inaugurar', obra: 'porche' });
      assert.equal(m.sesion.fase, 'puertas', 'cortada la cinta, suena el timbre');
      assert.equal(m.sucesos('inauguracion').pop().fase, 'parte-b');
      assert.deepEqual(m.sucesos('timbre').pop().por, 'campana');
    });

    it('un ordenador dormido no se come la jornada: de un salto largo solo cuentan dos minutos', () => {
      const m = mesa().parteB();
      m.reloj.avanzar(30 * MIN * 1000);
      m.hacer({ tipo: 'tic' });
      assert.equal(m.sesion.partida.jornada.segundos, ECO.jornada.salto_maximo_seg);
      m.reloj.avanzar(-3600 * 1000); // y un reloj atrasado no cuenta nada
      m.hacer({ tipo: 'tic' });
      assert.equal(m.sesion.partida.jornada.segundos, ECO.jornada.salto_maximo_seg);
    });

    it('con la pestaña oculta no pasa el tiempo, ni para la campana ni para la cuenta abierta', () => {
      const m = mesa().parteB();
      m.si({ tipo: 'comprar', obra: 'huerto' });
      m.si({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'panaderia' });
      m.pasar(10);
      const campana = m.sesion.partida.jornada.segundos;
      m.si({ tipo: 'pestana', oculta: true });
      m.reloj.avanzar(10 * MIN * 1000);
      m.hacer({ tipo: 'tic' });
      m.si({ tipo: 'pestana', oculta: false });
      assert.equal(m.sesion.partida.jornada.segundos, campana);
      m.responder(true, 5);
      assert.equal(m.sesion.partida.jornada.segundos, campana + 5);
      assert.equal(m.sucesos('cuenta').pop().ms_confirmar, 15000);
      assert.equal(m.resumen().seg_con_la_pestana_oculta, 600);
    });

    it('cerrar y volver a abrir: la sesión guardada como texto se retoma con sus minutos', () => {
      const m = mesa().parteB();
      m.si({ tipo: 'comprar', obra: 'huerto' });
      m.pasar(4 * MIN);
      m.si({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'panaderia' });
      m.responder(true);
      const guardada = JSON.stringify(m.sesion);
      const campana = m.sesion.partida.jornada.segundos;
      const obra = m.sesion.partida.obras[0].restante_seg;
      m.reloj.avanzar(2 * 3600 * 1000); // dos horas después
      m.sesion = HILO.retomar(JSON.parse(guardada), m.reloj.ahoraMs());
      m.hacer({ tipo: 'tic' });
      assert.equal(m.sesion.fase, 'parte-b');
      assert.equal(m.sesion.partida.jornada.segundos, campana, 'el hueco no cuenta');
      assert.equal(m.sesion.partida.obras[0].restante_seg, obra);
      assert.equal(m.sesion.registro.cabecera.cortes, 1);
      // La tarea que pilló a medias sigue donde estaba: el mismo cliente, la misma cuenta, lo ya hecho.
      const antes = JSON.parse(guardada).tarea;
      assert.ok(m.sesion.tarea, 'la tarea no se pierde');
      assert.deepEqual([m.sesion.tarea.i, m.sesion.tarea.resultados, m.sesion.tarea.cliente.base.id], [antes.i, antes.resultados, antes.cliente.base.id]);
      m.no({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'papeleria' }, 'hay-una-tarea');
      m.responder(true, 6);
      assert.equal(m.sucesos('cuenta').pop().ms_confirmar, 6000, 'las dos horas del corte no cuentan en los segundos de la cuenta');
      m.acabarTarea();
      const tarea = m.sucesos('tarea').filter((t) => t.momento === 'acaba').pop();
      assert.deepEqual([tarea.cuentas, tarea.ladrillos > 0, tarea.seg < 60], [5, true, true], 'el turno se acaba y se cobra entero, sin el hueco');
      assert.equal(m.sesion.partida.jornada.segundos > campana, true);
      assert.deepEqual(reg.comprobarArchivo(JSON.parse(reg.textoDelArchivo(m.sesion.registro))), []);
    });

    it('recargar la página no sirve para esquivar una cuenta ni para repetir una tarea', () => {
      // Con una cuenta ya fallada (en su problema pequeño), recargar deja la misma cuenta y su fallo.
      const m = mesa().parteB();
      m.si({ tipo: 'comprar', obra: 'huerto' });
      m.si({ tipo: 'empezar-tarea', clase: 'gestion', obra: 'huerto' });
      const id = m.cuenta().id;
      m.responder(false, 5);
      assert.equal(m.vista().tarea.etapa, 'pequeno');
      m.sesion = HILO.retomar(JSON.parse(JSON.stringify(m.sesion)), m.reloj.ahoraMs() + 1000);
      assert.deepEqual([m.vista().tarea.etapa, m.vista().tarea.base.id, m.vista().tarea.fallos], ['pequeno', id, 1]);
      assert.deepEqual(m.vista().puede.gestion, [], 'con la cuenta de gestión abierta no se ofrece otra');
      m.acabarTarea();
      assert.deepEqual(m.vista().puede.gestion, [], '«Lo calculo yo» es una vez por compra, se recargue o no');
      // Y la ronda guiada del primer día sigue por su cuenta, sin volver a empezar ni repetir chispas.
      const a = mesa().guion({ hasta: 'primera-ronda' });
      a.si({ tipo: 'empezar-tarea' });
      a.responder(true);
      const chispas = a.vista().tarea.chispas;
      a.sesion = HILO.retomar(JSON.parse(JSON.stringify(a.sesion)), a.reloj.ahoraMs() + 1000);
      assert.deepEqual([a.vista().tarea.numero, a.vista().tarea.chispas], [2, chispas]);
      a.acabarTarea();
      assert.equal(a.sucesos('tarea').filter((t) => t.momento === 'acaba').pop().chispas, ECO.ronda_de_obra.cuentas, 'cinco cuentas, cinco chispas: ni una más');
    });
  });

  describe('Las puertas, el rato final y lo de después', () => {
    const hastaLasPuertas = (puesto, sinSeguir = false) => {
      const m = mesa({ puesto }).parteB();
      m.si({ tipo: 'comprar', obra: 'huerto' });
      m.pasar(18 * MIN);
      assert.equal(m.sesion.fase, 'puertas');
      // El «Seguir» del resumen del timbre: desde ahí corren los cinco minutos de las puertas.
      if (!sinSeguir) m.si({ tipo: 'empezar-fase' });
      return m;
    };
    // En el rato final, con la lámina de entrada aún delante («conLamina») o ya pasada.
    const hastaElRatoFinal = (puesto, { conLamina = false } = {}) => {
      const m = hastaLasPuertas(puesto);
      m.pasar(fase('puertas').minutos * MIN);
      assert.equal(m.sesion.fase, 'rato-final');
      if (!conLamina) m.si({ tipo: 'empezar-fase' });
      return m;
    };

    it('el reloj de cada fase arranca con el «Seguir» de su lámina: leer despacio no le quita tiempo a nadie', () => {
      // La parte B: tras el timbre corto, la campana está parada hasta «empezar-fase».
      const b = mesa().guion();
      assert.equal(b.sesion.fase, 'parte-b');
      assert.equal(b.vista().puede.empezar_fase, true);
      b.pasar(3 * MIN); // tres minutos leyendo «Tres semanas después»
      assert.equal(b.vista().barra.campana.seg, 0, 'la campana ha corrido durante la lámina');
      // Con la lámina delante solo se puede recoger la caja de la noche y seguir.
      b.no({ tipo: 'comprar', obra: 'fuente' }, 'no-es-momento');
      b.no({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'panaderia' }, 'no-es-momento');
      b.no({ tipo: 'abrir-panel', obra: 'huerto' }, 'no-es-momento');
      assert.deepEqual([b.vista().puede.turnos, b.vista().puede.comprar], [[], []], 'lo que no se admite tampoco se ofrece');
      b.si({ tipo: 'recoger-caja' });
      b.si({ tipo: 'empezar-fase' });
      b.no({ tipo: 'empezar-fase' }, 'no-toca');
      assert.equal(b.vista().puede.empezar_fase, false);
      b.pasar(60);
      assert.equal(b.vista().barra.campana.seg, 60);
      // El registro cuenta los minutos de la parte B desde ese «Seguir».
      b.si({ tipo: 'comprar', obra: 'huerto' });
      assert.equal(b.resumen().obras.find((o) => o.id === 'huerto').min_compra, 1);
      b.pasar(17 * MIN);
      assert.equal(b.sesion.fase, 'puertas');
      assert.equal(b.resumen().seg_por_fase['parte-b'], 18 * MIN);

      // Las puertas: los cinco minutos no empiezan con el timbre, sino con el «Seguir» de su resumen.
      const p = hastaLasPuertas(1, true);
      p.pasar(MIN);
      assert.equal(p.vista().puertas.quedan_seg, fase('puertas').minutos * MIN, 'las puertas han corrido durante el resumen del timbre');
      p.si({ tipo: 'empezar-fase' });
      p.pasar(MIN);
      assert.equal(p.vista().puertas.quedan_seg, (fase('puertas').minutos - 1) * MIN);

      // El rato final: igual, con su caja de la noche.
      const f = hastaElRatoFinal(2, { conLamina: true });
      f.pasar(2 * MIN);
      assert.equal(f.vista().barra.campana.seg, 0);
      assert.ok(f.vista().puede.recoger_caja > 0);
      f.si({ tipo: 'empezar-fase' });
      f.pasar(30);
      assert.equal(f.vista().barra.campana.seg, 30);
    });

    it('las tres puertas salen en el orden de su puesto y lo que se elige queda apuntado', () => {
      for (const puesto of [1, 2, 7, 10]) {
        const m = hastaLasPuertas(puesto);
        const v = m.vista().puertas;
        assert.deepEqual(v.orden, PROTO.puertas.ordenes[(puesto - 1) % 6]);
        assert.equal(v.frase, 'p0.puertas.rotulo');
        m.si({ tipo: 'apuntar', suceso: 'puerta', campos: { puerta: v.orden[1], momento: 'entra', sitio: 2 } });
        m.pasar(60);
        m.si({ tipo: 'apuntar', suceso: 'puerta', campos: { puerta: v.orden[0], momento: 'entra', sitio: 1 } });
        m.pasar(4 * MIN);
        assert.equal(m.sesion.fase, 'rato-final');
        const r = m.resumen().puertas;
        assert.deepEqual([r.primera, r.sitio_de_la_primera, r.seg[v.orden[1]], r.seg[v.orden[0]]], [v.orden[1], 2, 60, 240]);
      }
    });

    it('el rato de las puertas dura sus cinco minutos; un ordenador dormido no se lo come', () => {
      const m = hastaLasPuertas(1);
      assert.equal(m.vista().puertas.quedan_seg, fase('puertas').minutos * MIN);
      m.reloj.avanzar(30 * MIN * 1000);
      m.hacer({ tipo: 'tic' });
      assert.equal(m.sesion.fase, 'puertas');
      assert.equal(m.vista().puertas.quedan_seg, fase('puertas').minutos * MIN - ECO.jornada.salto_maximo_seg);
      m.pasar(fase('puertas').minutos * MIN - ECO.jornada.salto_maximo_seg - 1);
      assert.equal(m.sesion.fase, 'puertas');
      m.pasar(1);
      assert.equal(m.sesion.fase, 'rato-final');
      // Y quien lleva la sesión puede pasar antes, si hace falta.
      const otro = hastaLasPuertas(2);
      assert.equal(otro.vista().puede.pasar_de_fase, true);
      otro.si({ tipo: 'pasar-de-fase' });
      assert.equal(otro.sesion.fase, 'rato-final');
    });

    it('lo que no es de la pantalla no se apunta por esa puerta', () => {
      const m = hastaLasPuertas(1);
      m.no({ tipo: 'apuntar', suceso: 'compra', campos: { id: 'huerto' } }, 'suceso-desconocido');
      m.no({ tipo: 'apuntar', suceso: 'cuenta', campos: {} }, 'suceso-desconocido');
      m.no({ tipo: 'comprar', obra: 'fuente' }, 'no-es-momento');
      m.no({ tipo: 'bailar' }, 'accion-desconocida');
    });

    it('el rato final se abre como jornada nueva: tres llaves más, caja de la noche y el adelanto de Reme; impares con cuentas y pares sin', () => {
      for (const [puesto, variante] of [[1, 'con-cuentas'], [2, 'sin-cuentas'], [9, 'con-cuentas'], [10, 'sin-cuentas']]) {
        const m = hastaElRatoFinal(puesto, { conLamina: true });
        assert.equal(m.sesion.variante, variante);
        assert.equal(m.sesion.registro.cabecera.variante_rato_final, variante);
        assert.equal(m.sesion.partida.jornada.duracion_seg, fase('rato-final').minutos * MIN);
        // Al Huerto le quedaban 6 minutos: Reme adelanta 15 y aparece terminado. Ya cuenta en la caja de la noche.
        assert.deepEqual(m.sesion.partida.por_inaugurar, ['huerto']);
        assert.equal(m.vista().puede.recoger_caja, ECO.caja_de_la_noche.vecinos + 3 * ECO.caja_de_la_noche.por_tienda_abierta);
        assert.ok(!m.avisos.some((a) => a.tipo === 'regalo-de-reme' && m.avisos.indexOf(a) > m.avisos.findIndex((x) => x.tipo === 'puertas')), 'con algo que inaugurar no hay regalo de Reme');
        const disponibles = m.vista().cajas[4].arreglos.filter((a) => a.estado === 'con-llave').map((a) => a.id);
        for (const id of ['pista-pintada', 'reloj-de-la-fachada', 'persianas']) assert.ok(disponibles.includes(id), id);
        const entrada = m.avisos.find((a) => a.tipo === 'entrada' && a.fase === 'rato-final');
        assert.deepEqual(entrada.textos, PROTO.rato_final.entrada[variante]);
        assert.equal(m.resumen().obras.find((o) => o.id === 'huerto').inaugurada_en, null);
        m.si({ tipo: 'empezar-fase' });
        m.si({ tipo: 'inaugurar', obra: 'huerto' });
        assert.equal(m.resumen().obras.find((o) => o.id === 'huerto').inaugurada_en, 'rato-final');
      }
    });

    it('sin cuentas no hay bocadillos: los tenderos despachan solos y dejan su caja, que se recoge con un clic', () => {
      const S = PROTO.rato_final.sin_cuentas;
      const m = hastaElRatoFinal(2);
      const v = m.vista();
      assert.deepEqual([v.puede.turnos, v.puede.ronda, v.puede.gestion, v.puede.cajas_de_tienda], [[], false, [], []]);
      m.no({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'panaderia' }, 'sin-cuentas');
      m.no({ tipo: 'recoger-caja-de-tienda', lugar: 'panaderia' }, 'sin-caja');
      m.pasar(S.primera_caja_seg - 1);
      assert.deepEqual(m.vista().puede.cajas_de_tienda, []);
      m.pasar(1);
      // La caja de un turno medio la calcula la economía: 50 × (4 + 0,5) / 5 = 45. Desde la
      // decisión 4 cada caja es la de UN cliente de ese turno: 10 el primero (a la primera).
      // Llegan DE UNA EN UNA, de la tienda a la que le toca: la primera, de la Panadería.
      // El Huerto está terminado pero sin inaugurar: no entra en la rueda hasta que se le corte la cinta.
      const esperada = eco.cajaDelTurno(m.sesion.partida, HILO.datos, { lugar: 'panaderia', resultados: S.turno_medio }).ladrillos;
      assert.equal(esperada, 45);
      assert.deepEqual(m.vista().puede.cajas_de_tienda, [{ lugar: 'panaderia', ladrillos: esperada / 4.5 }]);
      m.si({ tipo: 'inaugurar', obra: 'huerto' });
      const antes = m.sesion.partida.ladrillos;
      m.no({ tipo: 'recoger-caja-de-tienda', lugar: 'papeleria' }, 'sin-caja');
      m.si({ tipo: 'recoger-caja-de-tienda', lugar: 'panaderia' });
      assert.equal(m.sesion.partida.ladrillos, antes + 10);
      m.no({ tipo: 'recoger-caja-de-tienda', lugar: 'panaderia' }, 'sin-caja');
      assert.deepEqual(m.sucesos('recoge').pop(), { ...m.sucesos('recoge').pop(), que: 'caja-de-tienda', lugar: 'panaderia', ladrillos: 10 });
      m.pasar(S.caja_cada_seg - 1);
      assert.deepEqual(m.vista().puede.cajas_de_tienda.map((c) => c.lugar), []);
      m.pasar(1);
      assert.deepEqual(m.vista().puede.cajas_de_tienda.map((c) => c.lugar), ['papeleria'], 'la segunda caja es de la tienda siguiente de la rueda, y es una sola');
      // Con cuentas, nada de esto.
      const con = hastaElRatoFinal(1);
      con.pasar(S.primera_caja_seg + S.caja_cada_seg);
      assert.deepEqual(con.vista().puede.cajas_de_tienda, []);
      con.no({ tipo: 'recoger-caja-de-tienda', lugar: 'panaderia' }, 'no-es-momento');
      assert.equal(con.sesion.partida.chispas_farol, 0);
    });

    it('sin cuentas, Reme enciende una luz del farol cada cierto rato, haya obra o no; el niño decide dónde la gasta', () => {
      const S = PROTO.rato_final.sin_cuentas;
      const m = hastaElRatoFinal(4);
      m.si({ tipo: 'recoger-caja' });
      m.si({ tipo: 'comprar', obra: 'fuente' });
      // Dos luces, y no tres: con el ritmo que dejó la tarea 15 (una luz cada 45 segundos), tres
      // luces y sus tres minutos ya terminarían la fuente, que dura cinco.
      m.pasar(S.luz_del_farol_cada_seg * 2);
      assert.equal(m.sesion.partida.chispas_farol, 2);
      assert.equal(m.sesion.partida.obras[0].restante_seg, 5 * MIN - 2 * S.luz_del_farol_cada_seg, 'las luces no han ido solas a la obra');
      m.si({ tipo: 'usar-farol', obra: 'fuente' });
      assert.equal(m.sesion.partida.chispas_farol, 0);
      assert.equal(m.sesion.partida.obras[0].restante_seg, 5 * MIN - 2 * S.luz_del_farol_cada_seg - 2 * MIN);
      m.pasar(S.luz_del_farol_cada_seg * 20);
      assert.equal(m.sesion.partida.chispas_farol, ECO.farol.capacidad, 'el farol no pasa de su tope');
      assert.equal(m.resumen().rato_final.acciones, 3, 'recoger la caja, comprar y gastar el farol');
    });

    it('tras el timbre del rato final se pasa a los enunciados (o antes al cajón de monedas) y a «Terminar», nunca hacia atrás', () => {
      const m = hastaElRatoFinal(3);
      m.no({ tipo: 'pasar-de-fase' }, 'no-toca');
      m.pasar(8 * MIN);
      assert.equal(m.sesion.fase, 'rato-final');
      // El Huerto ha terminado en este rato y nadie ha cortado su cinta: el timbre la espera.
      assert.deepEqual(m.vista().puede.inaugurar, ['huerto']);
      assert.equal(m.vista().puede.pasar_de_fase, false);
      m.si({ tipo: 'inaugurar', obra: 'huerto' });
      assert.equal(m.vista().puede.pasar_de_fase, true);
      // Los tres enunciados son para todos: a «Terminar» no se salta desde el rato final ni desde las monedas.
      m.no({ tipo: 'pasar-de-fase', a: 'terminar' }, 'no-toca');
      m.si({ tipo: 'pasar-de-fase', a: 'monedas' });
      m.no({ tipo: 'pasar-de-fase', a: 'terminar' }, 'no-toca');
      m.si({ tipo: 'apuntar', suceso: 'monedas', campos: { manera: 'clic', cantidad: 135, ms: 20000, quitadas: 1, fuera: 0 } });
      m.no({ tipo: 'pasar-de-fase', a: 'rato-final' }, 'no-toca');
      m.si({ tipo: 'pasar-de-fase' });
      assert.equal(m.sesion.fase, 'enunciados');
      m.si({ tipo: 'apuntar', suceso: 'enunciado', campos: { id: 'e1', palabras: 20, ms_primera_pulsacion: 9000, acerto: true } });
      m.si({ tipo: 'pasar-de-fase' });
      assert.equal(m.sesion.fase, 'terminar');
      m.no({ tipo: 'pasar-de-fase' }, 'no-toca');
      const otro = hastaElRatoFinal(5);
      otro.pasar(8 * MIN);
      for (const id of otro.vista().puede.inaugurar) otro.si({ tipo: 'inaugurar', obra: id });
      otro.si({ tipo: 'pasar-de-fase' });
      assert.equal(otro.sesion.fase, 'enunciados', 'sin pedirlo, el cajón de monedas se salta');
    });
  });

  describe('Lo que promete a quien lo usa', () => {
    it('ninguna función cambia la sesión que recibe: una sesión congelada se juega entera', () => {
      const { sesion } = jugarSesion(HILO, { robot: ROBOTS_DEL_PROTOTIPO.medio, semilla: 5, puesto: 2, trasCadaAccion: congelar });
      assert.equal(sesion.fase, 'terminar');
    });

    it('la sesión se guarda como texto en cualquier momento y sigue igual: mismo final que sin guardarla', () => {
      for (const [id, puesto] of [['medio', 1], ['lento', 2], ['falla_todo', 3]]) {
        const robot = ROBOTS_DEL_PROTOTIPO[id];
        const seguida = jugarSesion(HILO, { robot, semilla: 11, puesto });
        const guardada = jugarSesion(HILO, { robot, semilla: 11, puesto, trasCadaAccion: (s) => JSON.parse(JSON.stringify(s)) });
        assert.deepEqual(guardada.sesion, seguida.sesion, id);
        assert.equal(reg.textoDelArchivo(guardada.sesion.registro), reg.textoDelArchivo(seguida.sesion.registro));
      }
    });

    it('con la misma semilla sale la misma sesión; con otra, otras cuentas', () => {
      const robot = ROBOTS_DEL_PROTOTIPO.medio;
      const a = jugarSesion(HILO, { robot, semilla: 3, hasta: 'puertas' });
      const b = jugarSesion(HILO, { robot, semilla: 3, hasta: 'puertas' });
      const c = jugarSesion(HILO, { robot, semilla: 4, hasta: 'puertas' });
      assert.deepEqual(a.sesion, b.sesion);
      const semillas = (x) => x.sesion.registro.sucesos.filter((s) => s.tipo === 'cuenta' && !s.fija).map((s) => s.semilla);
      assert.notDeepEqual(semillas(a), semillas(c));
      assert.ok(semillas(a).slice(0, 5).every((x, i) => x !== semillas(c)[i]), 'las primeras cuentas de dos sesiones distintas tienen la misma semilla');
      assert.equal(new Set(semillas(a)).size, semillas(a).length, 'cada cuenta tiene su semilla');
    });

    it('cada cuenta apuntada se vuelve a fabricar con su destreza, su escalón, su variante y su semilla', () => {
      const { sesion } = jugarSesion(HILO, { robot: ROBOTS_DEL_PROTOTIPO.lento, semilla: 21, hasta: 'puertas' });
      const cuentas = sesion.registro.sucesos.filter((s) => s.tipo === 'cuenta' && !s.fija);
      assert.ok(cuentas.length >= 8);
      for (const c of cuentas) {
        const lugar = c.clase === 'ronda' ? 'obra' : c.clase === 'gestion' ? 'mapa' : c.lugar;
        const otra = GENERADORES[c.destreza].generar({ semilla: c.semilla, escalon: c.escalon, variante: c.variante, lugar });
        assert.equal(otra.variante, c.variante);
        assert.equal(otra.responder.forma, c.forma);
      }
    });

    it('en la pantalla (conRed), un suceso mal apuntado deja un «fallo» y la sesión sigue; en las pruebas, se entera', () => {
      const malo = { tipo: 'apuntar', suceso: 'quieto', campos: { seg: 'mucho', alias: 'Lince 7' } };
      assert.throws(() => mesa().hacer(malo), /alias|nombres/);
      const m = mesa({ hilo: montarHilo(DATOS, { conRed: true }) });
      assert.equal(m.hacer(malo).ok, true);
      assert.equal(m.sucesos('fallo').length, 1);
      assert.ok(!JSON.stringify(m.sesion.registro).includes('Lince'));
      assert.throws(() => HILO.aplicar(m.sesion, { tipo: 'tic' }), /hora en milisegundos/);
      assert.throws(() => HILO.aplicar(m.sesion, null, 0), /tipo/);
    });

    it('los textos se piden por su clave, sean de la calle o del prototipo', () => {
      assert.equal(HILO.texto('p0.b.rotulo.salto').texto, 'Tres semanas después');
      assert.equal(HILO.texto('c1.comun.tendero.mano').texto, '¿Me echas una mano?');
      assert.equal(HILO.texto('no.existe'), null);
      const claves = new Set();
      const m = mesa().guion();
      for (const a of m.avisos) for (const c of [...(a.textos ?? []), ...(a.claves ?? []), ...(a.dice ?? []), a.instruccion].filter(Boolean)) claves.add(c);
      assert.ok(claves.size >= 20);
      for (const clave of claves) assert.ok(HILO.texto(clave), `el hilo nombra un texto que no existe: ${clave}`);
    });
  });
});

// =============================================================================================
describe('2. Ninguna acción deja una partida que la economía rechace', () => {
  it('los robots juegan la sesión entera y la partida se repasa después de cada acción', () => {
    let acciones = 0;
    for (const [id, puesto] of [['rapido', 1], ['medio', 2], ['lento', 3], ['miron', 4], ['falla_todo', 5], ['falla_todo', 6], ['lento_que_empieza_rapido', 7]]) {
      for (let k = 0; k < 6; k += 1) {
        const alHacer = ({ accion, resultado }) => {
          acciones += 1;
          const pegas = pegasDeLaPartida(HILO, resultado.sesion);
          assert.deepEqual(pegas, [], `${id}, partida ${k}, tras ${JSON.stringify(accion)}`);
        };
        const { sesion, medidas } = jugarSesion(HILO, { robot: ROBOTS_DEL_PROTOTIPO[id], semilla: semillaDe(77, id, k), puesto, alHacer });
        assert.equal(sesion.fase, 'terminar');
        assert.deepEqual(medidas.rechazadas, []);
      }
    }
    assert.ok(acciones > 10000, `solo ${acciones} acciones`);
  });

  it('un robot que pulsa cualquier cosa, con sentido o sin él, tampoco la rompe; y lo rechazado no cambia nada', () => {
    const obras = [...Object.keys(eco.catalogo(HILO.datos).porId), 'aula', 'horno-nuevo', 'no-existe', undefined, 7];
    const lugares = ['panaderia', 'papeleria', 'huerto', 'conserjeria', 'aula', 'obra', 'mapa', undefined];
    const tipos = ['tic', 'pulsar', 'elegir', 'abrir-panel', 'cerrar-panel', 'comprar', 'inaugurar', 'recoger-caja', 'recoger-caja-de-tienda', 'usar-farol',
      'empezar-tarea', 'gesto', 'responder', 'ayuda', 'ensename', 'tocar-timbre', 'pasar-de-fase', 'empezar-fase', 'pestana', 'apuntar', 'otra-cosa'];
    let rechazadas = 0;
    let admitidas = 0;
    const fases = new Set();
    for (let k = 0; k < 60; k += 1) {
      const azar = crearAzar(semillaDe(2027, 'loco', k));
      const reloj = relojDePrueba(50_000);
      let s = HILO.nueva({ puesto: azar.entero(1, 10), semilla: k, fecha: reloj.hoy(), ahoraMs: reloj.ahoraMs() });
      const disparate = () => {
        const tipo = azar.elegir(tipos);
        const respuesta = azar.elegir([{}, null, { total: 3 }, { resultado: azar.entero(0, 99) }, { llenas: 2, sobran: 1 }, { filas: 2, total: 6 }]);
        return {
          tipo, boton: azar.elegir(['empezar', 'luz', 'seguir', 'nada']), lista: azar.elegir(['figuritas', 'nombres_de_colegio', 'alias']), valor: azar.entero(-1, 8),
          obra: azar.elegir(obras), lugar: azar.elegir(lugares), clase: azar.elegir(['turno', 'ronda', 'gestion', 'pedido', undefined]), llego_por: azar.elegir(['bocadillo', 'lo-siguiente', 'guiado', 'x']),
          usar_farol: azar.siguiente() < 0.3, respuesta, oculta: azar.siguiente() < 0.5, a: azar.elegir([undefined, 'monedas', 'enunciados', 'terminar', 'parte-a']),
          ...azar.elegir([{ suceso: 'quieto', campos: { seg: 25, pantalla: 'mapa' } }, { suceso: 'pantalla', campos: { pantalla: 'mapa' } }, { suceso: 'compra', campos: {} }, { suceso: 'tarea', campos: {} }]),
        };
      };
      const sensata = () => {
        const v = HILO.vista(s);
        const p = v.puede;
        const posibles = [];
        if (v.tarea) {
          const cuenta = v.tarea.cuenta;
          const bien = responderConGestos(HILO.formas, cuenta, cuenta.solucion);
          posibles.push({ tipo: 'responder', respuesta: bien }, { tipo: 'responder', respuesta: bien }, { tipo: 'responder', respuesta: respuestaEquivocada(HILO.formas, cuenta, azar) }, { tipo: 'gesto' });
          if (p.ayuda) posibles.push({ tipo: 'ayuda' });
          if (p.ensename) posibles.push({ tipo: 'ensename' });
          return azar.elegir(posibles);
        }
        if (p.pulsar) posibles.push({ tipo: 'pulsar', boton: p.pulsar });
        if (p.elegir) posibles.push({ tipo: 'elegir', lista: p.elegir, valor: 1 });
        if (p.tarea_guiada) posibles.push({ tipo: 'empezar-tarea' });
        for (const o of p.comprar) posibles.push({ tipo: 'comprar', obra: o.id, usar_farol: azar.siguiente() < 0.5 });
        for (const id of p.inaugurar) posibles.push({ tipo: 'inaugurar', obra: id });
        if (p.recoger_caja) posibles.push({ tipo: 'recoger-caja' });
        for (const c of p.cajas_de_tienda) posibles.push({ tipo: 'recoger-caja-de-tienda', lugar: c.lugar });
        for (const t of p.turnos) posibles.push({ tipo: 'empezar-tarea', clase: 'turno', lugar: t.lugar });
        if (p.ronda) posibles.push({ tipo: 'empezar-tarea', clase: 'ronda' });
        for (const g of p.gestion) posibles.push({ tipo: 'empezar-tarea', clase: 'gestion', obra: g.obra });
        for (const f of p.farol) posibles.push({ tipo: 'usar-farol', obra: f.obra });
        if (p.pasar_de_fase && azar.siguiente() < 0.3) posibles.push({ tipo: 'pasar-de-fase' });
        if (p.empezar_fase) posibles.push({ tipo: 'empezar-fase' }, { tipo: 'empezar-fase' });
        return posibles.length ? azar.elegir(posibles) : { tipo: 'tic' };
      };
      let ultimaHora = reloj.ahoraMs();
      for (let i = 0; i < 450; i += 1) {
        const dt = azar.elegir([0, 0, 0, 0.4, 1, 2, 5, 12, 30, 45, 90, 400, -5]);
        reloj.avanzar(dt * 1000);
        const accion = azar.siguiente() < 0.6 ? sensata() : disparate();
        if (accion.tipo === 'pestana' && accion.oculta && azar.siguiente() < 0.8) continue; // casi nunca se oculta: si no, no avanzaría
        // Si no ha pasado el tiempo desde la última acción, una acción rechazada no puede cambiar nada.
        const texto = reloj.ahoraMs() === ultimaHora ? JSON.stringify(s) : null;
        ultimaHora = reloj.ahoraMs();
        const r = HILO.aplicar(s, accion, reloj.ahoraMs());
        s = r.sesion;
        fases.add(s.fase);
        assert.deepEqual(pegasDeLaPartida(HILO, s), [], `sesión ${k}, acción ${i}: ${JSON.stringify(accion)}`);
        if (r.ok) admitidas += 1; else rechazadas += 1;
        if (!r.ok && texto !== null) assert.equal(JSON.stringify(s), texto, `una acción rechazada ha cambiado la sesión: ${JSON.stringify(accion)} (${r.motivo})`);
        if (s.oculta) s = HILO.aplicar(s, { tipo: 'pestana', oculta: false }, reloj.ahoraMs()).sesion;
      }
      assert.deepEqual(reg.comprobarArchivo(JSON.parse(reg.textoDelArchivo(s.registro))), [], `sesión ${k}`);
    }
    assert.ok(rechazadas > 3000 && admitidas > 8000, `${admitidas} admitidas y ${rechazadas} rechazadas`);
    for (const f of ['parte-a', 'parte-b', 'puertas', 'rato-final', 'enunciados', 'terminar']) assert.ok(fases.has(f), `ninguna sesión ha llegado a «${f}»`);
  });
});

// =============================================================================================
describe(`3. Las cotas de la tarea 10, con ${PARTIDAS} partidas por robot`, () => {
  let C;
  before(() => { C = medirCotas(HILO, { partidas: PARTIDAS, semilla: 1 }); });
  const O = A.objetivos;
  const JUGADORES = ['rapido', 'medio', 'lento'];

  it('lo medido, entero (para leerlo: no comprueba nada)', (t) => {
    t.diagnostic(`\n${textoDeLasCotas(C, PROTO)}`);
  });

  it('(a) parte A, robot medio: primer acierto antes del minuto 1 y primera inauguración antes del minuto 2, en todas las partidas', (t) => {
    const a = C.a.medio;
    assert.ok(a.primer_acierto.peor < O.primer_acierto_antes_del_seg, `primer acierto en el segundo ${a.primer_acierto.peor}`);
    assert.ok(a.primera_inauguracion.peor < O.primera_inauguracion_antes_del_seg, `primera inauguración en el segundo ${a.primera_inauguracion.peor}`);
    t.diagnostic(`medio: primer acierto en el segundo ${a.primer_acierto.mediana} (peor, ${a.primer_acierto.peor}); primera inauguración en el ${a.primera_inauguracion.mediana}. Margen sobre el minuto 1: ${Math.round((O.primer_acierto_antes_del_seg - a.primer_acierto.peor) * 10) / 10} s`);
    t.diagnostic(`rápido: ${C.a.rapido.primer_acierto.mediana} s; lento: ${C.a.lento.primer_acierto.mediana} s (peor, ${C.a.lento.primer_acierto.peor})`);
  });

  it('(a) los tres robots inauguran su primera tienda antes del minuto 2', () => {
    for (const id of JUGADORES) assert.ok(C.a[id].primera_inauguracion.peor < O.primera_inauguracion_antes_del_seg, `${id}: ${C.a[id].primera_inauguracion.peor}`);
  });

  it('(a) el robot lento también acierta antes del minuto 1', { todo: 'No: su primer acierto cae hacia el segundo 65. Antes de la primera cuenta van 45 segundos de botones y de compra que no dependen de él; para la cuenta le quedan 15 y tarda 20. El objetivo del plan es para el robot medio, que lo cumple con 3 segundos de margen en el peor caso.' }, () => {
    assert.ok(C.a.lento.primer_acierto.peor < O.primer_acierto_antes_del_seg, `segundo ${C.a.lento.primer_acierto.peor}`);
  });

  it('la parte A acaba con la cancela abierta antes del tope de siete minutos', { todo: 'No siempre. El rápido la abre en todas las partidas; el medio, en unas tres de cada cuatro (la abre hacia el minuto 6:45, a 15 segundos del tope); el lento, en ninguna: salta a la parte B sin verla abrirse. La cancela se abre tres minutos después de comprarla si acierta las cinco de la ronda, y se compra tras los tres clientes. Es cosa del tope de la parte A (un supuesto de datos/prototipo.json), no de la economía: hay que decidir si el tope sube o si lo que va antes de la cancela se acorta.' }, () => {
    for (const id of JUGADORES) assert.equal(C.a[id].cancela_abierta, PARTIDAS, `${id}: ${C.a[id].cancela_abierta} de ${PARTIDAS}`);
  });

  it('(b) parte B: quien compra el Huerto nada más entrar y solo mira no lo inaugura', () => {
    const m = C.b.miron;
    assert.equal(m.compran, PARTIDAS);
    assert.ok(m.compra_min.peor <= 1.5, `lo compra en el minuto ${m.compra_min.peor}`);
    assert.equal(m.terminan, 0);
    assert.equal(m.inauguran, 0);
  });

  it('(b) el rápido, el medio y el lento sí, en 19 de cada 20 partidas: la obra termina y cortan la cinta antes del timbre', (t) => {
    for (const id of JUGADORES) {
      const b = C.b[id];
      assert.ok(b.compra_min.peor <= 1.5, `${id} lo compra en el minuto ${b.compra_min.peor}`);
      assert.ok(b.terminan >= PARTIDAS * 0.95, `${id}: el Huerto termina en ${b.terminan} de ${PARTIDAS}`);
      assert.ok(b.inauguran >= PARTIDAS * 0.95, `${id}: corta la cinta en ${b.inauguran} de ${PARTIDAS}`);
      t.diagnostic(`${id}: termina en ${b.terminan} de ${PARTIDAS} (minuto ${b.termina_min.mediana}; peor, ${b.termina_min.peor}) y corta la cinta en ${b.inauguran} (minuto ${b.inaugura_min.mediana}; peor, ${b.inaugura_min.peor})`);
    }
  });

  it('(c) queda apuntado cuántas compras hace el robot medio con dos o más obras posibles: la línea de base de la fila 6', (t) => {
    const c = C.c.medio;
    assert.ok(c.compras_con_dos.mediana >= 2, `mediana ${c.compras_con_dos.mediana}`);
    assert.ok(c.compras_con_dos.peor >= 1);
    assert.ok(c.compras_con_dos.mediana <= c.compras.mediana);
    const r = (x) => Math.round(x * 100) / 100;
    for (const id of JUGADORES) {
      const x = C.c[id];
      t.diagnostic(`${id}: ${x.compras_con_dos.mediana} compras con dos o más posibles de mediana (media ${r(x.compras_con_dos.media)}; peor, ${x.compras_con_dos.peor}); llega a tres en ${x.compras_con_dos.con_tres_o_mas} de ${PARTIDAS} partidas; hace ${x.compras.mediana} compras`);
    }
  });

  it('(c) el robot medio llega a las tres decisiones que pide el concepto en todas sus partidas', { todo: 'No: llega a tres en algo más de la mitad de las partidas y se queda en dos en las demás, así que la mediana cae en 2 o en 3 según un detalle (aquí, que el robot corte la cinta nada más volver al mapa; el plan, con el robot de la sección 01, daba 2). El lento se queda en dos. Con una sola obra a la vez, en 18 minutos la cuadrilla solo queda libre dos o tres veces (apartado 12.3 del plan). La fila 6 del piloto se lee contra este reparto, no contra el 3 a secas.' }, () => {
    assert.equal(C.c.medio.compras_con_dos.con_tres_o_mas, PARTIDAS, `llega a tres en ${C.c.medio.compras_con_dos.con_tres_o_mas} de ${PARTIDAS}`);
  });

  it('(d) nadie se queda sin nada que comprar antes del timbre', () => {
    for (const [id, n] of Object.entries(C.d)) assert.equal(n, 0, `${id}: ${n} partidas`);
  });

  it('(e) queda apuntado qué parte de la parte B pasa cada robot con una tarea delante', (t) => {
    for (const id of JUGADORES) {
      const e = C.e[id].parte_con_tarea;
      assert.ok(e.mediana > 0.3 && e.mediana < 0.8, `${id}: ${e.mediana}`);
      const fuera = e.mediana < 0.55 || e.mediana > 0.65;
      t.diagnostic(`${fuera ? 'AVISO: ' : ''}${id}: ${Math.round(e.mediana * 100)} % (de ${Math.round(e.menor * 100)} a ${Math.round(e.mayor * 100)} %)${fuera ? ', fuera del 55 al 65 %' : ''}`);
    }
  });

  it('(e) el robot medio pasa entre el 55 y el 65 % de la parte B con una tarea delante', { todo: 'No: el 54 %, un punto por debajo, y el rápido el 43 %. Es lo que ya decía el plan (apartado 12.9): no se toca nada antes del piloto; si los niños dan lo mismo, se acortan las esperas.' }, () => {
    const e = C.e.medio.parte_con_tarea.mediana;
    assert.ok(e >= 0.55 && e <= 0.65, `${Math.round(e * 100)} %`);
  });

  it('(f) un minuto de tarea adelanta la obra al menos el doble que un minuto mirando, también para el lento', (t) => {
    for (const id of JUGADORES) {
      const f = C.f[id];
      assert.ok(f.por_chispas.mediana >= 2, `${id}: ${f.por_chispas.mediana} veces`);
      assert.ok(f.en_la_obra.mediana >= 2, `${id}, contando solo lo que avanzó la obra: ${f.en_la_obra.mediana} veces`);
      assert.ok(f.por_clase.turno >= 2, `${id}, en los turnos: ${f.por_clase.turno} veces`);
      const r = (x) => Math.round(x * 100) / 100;
      t.diagnostic(`${id}: ${r(f.por_chispas.mediana)} veces (peor partida, ${r(f.por_chispas.peor)}); solo lo que avanzó la obra en marcha: ${r(f.en_la_obra.mediana)} (peor, ${r(f.en_la_obra.peor)}); turno ${r(f.por_clase.turno)}, ronda ${r(f.por_clase.ronda)}, gestión ${r(f.por_clase.gestion)}`);
    }
  });

  it('(f) al lento también le sale el doble en todas sus partidas', { todo: 'No en todas: en la mediana adelanta 2,6 veces, pero en su peor partida 1,8, y la medida del registro (solo lo que avanza la obra en marcha, que es la de la fila 2 del piloto) baja de 2 en 35 de sus 200 partidas, una de cada seis. Con dos o tres tareas por partida y un 67 % de aciertos, una mala racha basta. Quien lea la fila 2 tiene que contar con esto antes de decir que la regla de las chispas falla.' }, () => {
    assert.ok(C.f.lento.por_chispas.peor >= 2, `peor partida: ${C.f.lento.por_chispas.peor}`);
    assert.ok(C.f.lento.en_la_obra.peor >= 2, `peor partida, en la obra: ${C.f.lento.en_la_obra.peor}`);
  });

  it('además: el que lo falla todo va igual que el que mira, nunca peor', () => {
    for (let k = 0; k < 15; k += 1) {
      const semilla = semillaDe(31, 'partida', k);
      const mira = jugarSesion(HILO, { robot: ROBOTS_DEL_PROTOTIPO.miron, semilla, hasta: 'puertas' });
      const falla = jugarSesion(HILO, { robot: ROBOTS_DEL_PROTOTIPO.falla_todo, semilla, hasta: 'puertas' });
      const huerto = (x) => x.sesion.partida.obras.find((o) => o.id === 'huerto');
      assert.ok(huerto(mira) && huerto(falla), 'ninguno de los dos termina el Huerto');
      assert.ok(huerto(falla).restante_seg <= huerto(mira).restante_seg + 1e-6, `al que falla le quedan ${huerto(falla).restante_seg} s y al que mira ${huerto(mira).restante_seg}`);
      assert.ok(falla.sesion.partida.ladrillos >= mira.sesion.partida.ladrillos, 'lo corregido cobra la mitad: tiene más ladrillos que mirando');
      assert.equal(falla.resumen.respuestas.a_la_primera, 0);
      assert.ok(falla.resumen.respuestas.respuestas > 15);
    }
  });

  it('además: si el juego aún no sabe que va despacio (primer día jugado deprisa), el lento sigue terminando el Huerto', (t) => {
    const lista = jugarVarias(HILO, ROBOTS_DEL_PROTOTIPO.lento_que_empieza_rapido, { partidas: PARTIDAS, semilla: 1 });
    const terminan = lista.filter((m) => m.huerto_min_terminado !== null).length;
    const orden = lista.map((m) => m.huerto_min_terminado).filter((x) => x !== null).sort((a, b) => a - b);
    t.diagnostic(`su primer turno de la parte B es de cinco clientes: termina el Huerto en ${terminan} de ${PARTIDAS}, en el minuto ${orden[Math.floor(orden.length / 2)]} de mediana (dos minutos más tarde que el lento al que ya le tocan turnos de tres)`);
    assert.ok(terminan >= PARTIDAS * 0.95, `${terminan} de ${PARTIDAS}`);
  });
});

// =============================================================================================
describe('4. El rato final con cuentas y sin cuentas (la medida de la tarea 15)', () => {
  let F;
  before(() => { F = compararElRatoFinal(HILO, { partidas: PARTIDAS, semilla: 1 }); });

  it('el robot sin cuentas termina con las mismas inauguraciones que el robot medio, una arriba o una abajo', (t) => {
    const con = F['con-cuentas'].inauguraciones;
    const sin = F['sin-cuentas'].inauguraciones;
    const r = (x) => Math.round(x * 100) / 100;
    t.diagnostic(`con cuentas: ${con.mediana} inauguraciones de mediana (media ${r(con.media)}; de ${con.menor} a ${con.mayor}); sin cuentas: ${sin.mediana} (media ${r(sin.media)}; de ${sin.menor} a ${sin.mayor})`);
    t.diagnostic(`acciones por minuto: ${F['con-cuentas'].acciones_por_min.mediana} con cuentas y ${F['sin-cuentas'].acciones_por_min.mediana} sin; ladrillos al acabar: ${F['con-cuentas'].ladrillos_al_final.mediana} y ${F['sin-cuentas'].ladrillos_al_final.mediana}`);
    assert.ok(Math.abs(con.mediana - sin.mediana) <= 1, `con cuentas ${con.mediana} y sin cuentas ${sin.mediana}`);
    assert.ok(Math.abs(con.media - sin.media) <= 1, `de media, con cuentas ${con.media} y sin cuentas ${sin.media}`);
    assert.ok(sin.mediana >= 1, 'sin cuentas también hay algo que inaugurar');
  });
});

// =============================================================================================
describe('5. El archivo que deja una sesión entera', () => {
  it('pasa el repaso del registro, no lleva alias ni nombres y trae todas las fases, en los dos grupos', () => {
    for (const puesto of [1, 2]) {
      const { sesion, archivo, resumen } = jugarSesion(HILO, { robot: ROBOTS_DEL_PROTOTIPO.medio, semilla: 2027, puesto });
      const leido = JSON.parse(reg.textoDelArchivo(sesion.registro));
      assert.deepEqual(reg.comprobarArchivo(leido), []);
      assert.deepEqual(leido, JSON.parse(JSON.stringify(archivo)));
      assert.equal(reg.nombreDelArchivo(sesion.registro), `matemopolis-piloto-P0${puesto}-2027-01-28.json`);
      assert.ok(!/alias|nombre|apellido/i.test(JSON.stringify(leido)), 'el archivo nombra un alias o un nombre');
      assert.deepEqual(leido.sucesos.filter((s) => s.tipo === 'fase' && !s.arranca).map((s) => s.a), ['entrada', 'parte-a', 'parte-b', 'puertas', 'rato-final', 'enunciados', 'terminar']);
      // Y el «Seguir» de cada lámina de entrada, desde el que corre el reloj de esa fase.
      assert.deepEqual(leido.sucesos.filter((s) => s.tipo === 'fase' && s.arranca).map((s) => s.a), ['parte-b', 'puertas', 'rato-final']);
      assert.equal(leido.cabecera.variante_rato_final, puesto % 2 ? 'con-cuentas' : 'sin-cuentas');
      assert.equal(leido.cabecera.minutos_de_la_jornada, 25);
      assert.equal(resumen.fallos, 0);
      assert.equal(resumen.enunciados.del_final.length, 3);
      assert.ok(resumen.puertas.primera);
      assert.ok(resumen.respuestas.respuestas >= 15);
      assert.ok(resumen.tareas_en_b.por_su_cuenta >= 2);
      // De cada obra terminada, los segundos de mirar, de pensar y de las chispas suman su duración.
      for (const s of leido.sucesos.filter((x) => x.tipo === 'obra' && x.momento === 'termina')) {
        const minutos = eco.obraDelCatalogo(ECO, s.id).obra_min;
        const esLaPrimera = s.fase === 'parte-a' && s.id !== 'cancela';
        const total = (esLaPrimera ? ECO.inicio.obra_primera_tienda_min : minutos) * MIN;
        assert.ok(Math.abs(s.mirando_seg + s.pensando_seg + s.chispas_seg - total) < 0.5, `${s.id}: ${s.mirando_seg} + ${s.pensando_seg} + ${s.chispas_seg} no suman ${total}`);
      }
    }
  });

  it('el robot responde con los gestos de la forma: lo que la forma lee es la solución, en las dos formas y en todas las destrezas', () => {
    const vistas = new Set();
    for (const [destreza, g] of Object.entries(GENERADORES)) {
      for (const lugar of g.lugares) {
        if (!['panaderia', 'papeleria', 'huerto', 'obra', 'mapa'].includes(lugar)) continue;
        for (const escalon of [1, 2, 3]) {
          for (let k = 0; k < 40; k += 1) {
            const cuenta = g.generar({ semilla: semillaDe(5, destreza, lugar, escalon, k), escalon, lugar });
            vistas.add(cuenta.responder.forma);
            const dicho = responderConGestos(FORMAS, cuenta, cuenta.solucion);
            assert.ok(dicho, `${cuenta.id}: la respuesta buena no se puede dar`);
            assert.equal(FORMAS[cuenta.responder.forma].corregir(cuenta, dicho).bien, true, cuenta.id);
            const mala = respuestaEquivocada(FORMAS, cuenta, crearAzar(k));
            assert.equal(FORMAS[cuenta.responder.forma].corregir(cuenta, mala).bien, false, cuenta.id);
          }
        }
      }
    }
    assert.deepEqual([...vistas].sort(), ['marcar-dibujo', 'teclear-numero']);
  });
});
