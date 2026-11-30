// Los arreglos de la segunda ronda de pruebas del prototipo (29-11-2026): lo que encontraron
// cuatro probadores y la prueba que habría cazado cada cosa.
//
// Uso (desde apps/matemopolis/):  node --test pruebas/arreglos-ronda-2.test.js
//
// Lo que vigila:
//   1. La tecla de un lugar tiene su propia vía («tecla») y cuenta como tarea empezada por su
//      cuenta; se apunta con qué se pulsa (teclado o ratón).
//   2. «Quieto» dice si había algo que hacer delante: sin cuentas casi nunca lo hay.
//   3. Lo que no se ofrece no se admite: la caja de la noche con el timbre ya sonado.
//   4. Los ajustes del piloto: saco cerrado en el reparto del escalón 2, y sin las tablas del 7,
//      el 8 y el 9 ni la docena en los escalones 3.
//   5. «Enséñame uno» enseña un ejemplo de la MISMA pregunta que la cuenta de delante.
//   6. Las tablas: «darle la vuelta» solo cuando ayuda, con su dibujo girado y sin preguntas huecas.
//   7. «Empezar otra» no pisa la sesión apartada con una que está vacía.
//   8. La campana y las obras no corren mientras se lee la lámina de entrada (está en
//      prototipo.test.js y en registro.test.js; aquí, que la economía no se entera del rato).
//
// Lo que es de pantalla y no se puede mirar sin navegador (la casilla vacía tras «Léelo con
// calma», la cinta que no se corta con Intro, la pantalla «Guardado» sin botones, el borrado
// que pide teclear una palabra, la cifra de inercia en el mapa) lo comprueba
// prototipo/herramientas/jugar.js en un navegador de verdad.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { leerDatos, montarHilo, jugarSesion, ROBOTS_DEL_PROTOTIPO, responderConGestos } from '../herramientas/robot-prototipo.js';
import { GENERADORES, FORMAS } from '../sim/jornada.js';
import * as reg from '../nucleo/registro.js';
import { hayAlgoQueHacer } from '../prototipo/ui/que-hacer.js';
import { analizar } from '../herramientas/analizar-piloto.js';

const DATOS = leerDatos();
const HILO = montarHilo(DATOS);
const MIN = 60;

/** Una sesión llevada a mano por el hilo, con su reloj. */
function mesa({ puesto = 1, semilla = 11, hilo = HILO } = {}) {
  let ahora = 2_000_000;
  const m = {
    sesion: hilo.nueva({ puesto, semilla, fecha: '2027-01-28', ahoraMs: ahora }),
    vista: () => hilo.vista(m.sesion),
    hacer(accion, seg = 1) { ahora += seg * 1000; const r = hilo.aplicar(m.sesion, accion, ahora); m.sesion = r.sesion; return r; },
    si(accion, seg = 1) { const r = m.hacer(accion, seg); assert.ok(r.ok, `el hilo ha rechazado ${JSON.stringify(accion)}: ${r.motivo}`); return r; },
    pasar(segundos) { for (let falta = segundos; falta > 0; falta -= 30) m.hacer({ tipo: 'tic' }, Math.min(30, falta)); },
    /** La parte A deprisa y sin fallos, hasta la lámina «Tres semanas después». */
    hastaLaLaminaDeB() {
      for (let i = 0; i < 80 && (m.sesion.fase === 'entrada' || m.sesion.fase === 'parte-a'); i += 1) {
        const e = m.vista().paso.espera;
        if (e.accion === 'pulsar') m.si({ tipo: 'pulsar', boton: e.boton });
        else if (e.accion === 'comprar') m.si({ tipo: 'comprar', obra: e.una_de ? 'panaderia' : e.obra });
        else if (e.accion === 'tarea') { m.si({ tipo: 'empezar-tarea' }); m.acabarTarea(); } else if (e.accion === 'inaugurar') m.si({ tipo: 'inaugurar', obra: m.vista().puede.inaugurar[0] });
        else if (e.accion === 'elegir') m.si({ tipo: 'elegir', lista: e.lista, valor: e.lista === 'figuritas' ? 2 : 1 });
        else m.hacer({ tipo: 'tic' }, 10);
      }
      assert.equal(m.sesion.fase, 'parte-b');
      return m;
    },
    parteB() { m.hastaLaLaminaDeB(); m.si({ tipo: 'recoger-caja' }); m.si({ tipo: 'empezar-fase' }); return m; },
    acabarTarea() { for (let i = 0; i < 60 && m.sesion.tarea; i += 1) m.si({ tipo: 'responder', respuesta: m.vista().tarea.cuenta.solucion }, 5); },
    sucesos: (tipo) => m.sesion.registro.sucesos.filter((s) => s.tipo === tipo),
  };
  return m;
}

const enunciado = (x) => [...(x.texto.situacion ?? []), x.texto.pregunta].join(' ');

// =============================================================================================
describe('1. La tecla de un lugar cuenta como tarea empezada por su cuenta', () => {
  it('el hilo apunta la vía «tecla» y con qué se pulsa; el registro la cuenta como «sin que se lo propongan»', () => {
    const m = mesa().parteB();
    // Lo que manda la pantalla del mapa al pulsar «1»: la tecla del lugar, con el teclado.
    m.si({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'panaderia', llego_por: 'tecla', con: 'teclado' });
    assert.deepEqual([m.sucesos('tarea').pop().llego_por, m.sucesos('tarea').pop().con], ['tecla', 'teclado']);
    m.acabarTarea();
    assert.equal(m.sucesos('tarea').pop().con, 'teclado', 'al acabar, la tarea sigue diciendo con qué se empezó');
    // Un clic en el bocadillo, y un clic en la línea de «Lo siguiente».
    m.si({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'papeleria', llego_por: 'bocadillo', con: 'raton' });
    m.acabarTarea();
    m.si({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'panaderia', llego_por: 'lo-siguiente', con: 'raton' });
    m.acabarTarea();
    const r = reg.resumir(m.sesion.registro).tareas_en_b;
    assert.deepEqual(r.llego_por, { bocadillo: 1, 'lo-siguiente': 1, panel: 0, tecla: 1 });
    assert.equal(r.sin_que_se_lo_propongan, 2, 'la tecla y el bocadillo cuentan; la línea de la lista, no');
    assert.deepEqual(r.con, { teclado: 1, raton: 2 });
    // «con» es optativo y cerrado: lo que no sea teclado o ratón no se apunta.
    m.si({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'panaderia', llego_por: 'tecla', con: 'la-nariz' });
    assert.equal(m.sucesos('tarea').pop().con, undefined);
    assert.deepEqual(reg.comprobarArchivo(JSON.parse(reg.textoDelArchivo(m.sesion.registro))), []);
  });

  it('diez niños que juegan con el teclado no hacen salir mal la fila 3', () => {
    const archivos = [];
    for (let puesto = 1; puesto <= 10; puesto += 1) {
      const m = mesa({ puesto, semilla: 40 + puesto }).parteB();
      for (const lugar of ['panaderia', 'papeleria']) { m.si({ tipo: 'empezar-tarea', clase: 'turno', lugar, llego_por: 'tecla', con: 'teclado' }); m.acabarTarea(); }
      m.pasar(18 * MIN);
      assert.equal(m.sesion.fase, 'puertas');
      archivos.push({ nombre: `p${puesto}.json`, leido: JSON.parse(reg.textoDelArchivo(m.sesion.registro)) });
    }
    const fila3 = analizar(archivos).filas[2];
    assert.equal(fila3.estado, 'bien', fila3.resultado);
    assert.match(fila3.resultado, /: 10 de 10\. Dos o más: 10 de 10\./);
    assert.match(fila3.resultado, /con el teclado 10 de 10/);
  });
});

// =============================================================================================
describe('2. «Quieto» dice si había algo que hacer delante', () => {
  it('con cuentas siempre hay algo que hacer; sin cuentas, casi nunca', () => {
    const { sesion: con } = jugarSesion(HILO, { robot: ROBOTS_DEL_PROTOTIPO.medio, puesto: 1, semilla: 5, hasta: 'puertas' });
    const { sesion: sin } = jugarSesion(HILO, { robot: ROBOTS_DEL_PROTOTIPO.medio, puesto: 2, semilla: 5, hasta: 'puertas' });
    const jugarElRato = (sesion) => {
      let s = sesion;
      let ms = s.registro.estado.ultimo_ms;
      const hacer = (accion, seg = 0) => { ms += seg * 1000; const r = HILO.aplicar(s, accion, ms); s = r.sesion; return r; };
      hacer({ tipo: 'empezar-fase' }); // el «Seguir» del timbre: las puertas empiezan, y ya se puede salir de ellas
      hacer({ tipo: 'pasar-de-fase' });
      assert.equal(hayAlgoQueHacer(HILO.vista(s)), true, 'en la lámina de entrada hay algo que hacer: «Seguir»');
      if (HILO.vista(s).puede.recoger_caja > 0) hacer({ tipo: 'recoger-caja' });
      hacer({ tipo: 'empezar-fase' });
      let conAlgo = 0;
      let sinNada = 0;
      // Un niño que hace en el acto todo lo que el juego le ofrece (menos las cuentas).
      for (let seg = 0; seg < 8 * MIN && HILO.vista(s).barra.campana.abierta; seg += 1) {
        for (let vueltas = 0; vueltas < 10; vueltas += 1) {
          const p = HILO.vista(s).puede;
          if (p.inaugurar.length) hacer({ tipo: 'inaugurar', obra: p.inaugurar[0] });
          else if (p.cajas_de_tienda.length) hacer({ tipo: 'recoger-caja-de-tienda', lugar: p.cajas_de_tienda[0].lugar });
          else if (p.farol.length) hacer({ tipo: 'usar-farol', obra: p.farol[0].obra });
          else if (p.comprar.length) hacer({ tipo: 'comprar', obra: p.comprar[0].id });
          else break;
        }
        if (hayAlgoQueHacer(HILO.vista(s))) conAlgo += 1; else sinNada += 1;
        hacer({ tipo: 'tic' }, 1);
      }
      return { conAlgo, sinNada };
    };
    const delCon = jugarElRato(con);
    const delSin = jugarElRato(sin);
    // Con cuentas siempre hay un tendero que pide una mano: todo el rato hay algo que hacer.
    assert.equal(delCon.sinNada, 0, `con cuentas hay ${delCon.sinNada} segundos sin nada que hacer`);
    // Sin cuentas, quien lo hace todo en el acto pasa casi todo el rato sin nada que pulsar: por
    // eso los segundos quietos a secas no pueden comparar a los dos grupos.
    assert.ok(delSin.sinNada > 6 * MIN, `sin cuentas solo hay ${delSin.sinNada} segundos sin nada que hacer`);
    assert.ok(delSin.conAlgo < MIN);
  });

  it('una vista sin «puede» o con todo vacío no tiene nada que hacer', () => {
    assert.equal(hayAlgoQueHacer(null), false);
    assert.equal(hayAlgoQueHacer({}), false);
    const nada = { pulsar: null, elegir: null, comprar: [], inaugurar: [], recoger_caja: 0, cajas_de_tienda: [], turnos: [], ronda: false, gestion: [], farol: [], tarea_guiada: null, responder: false, empezar_fase: false };
    assert.equal(hayAlgoQueHacer({ puede: nada }), false);
    for (const [campo, valor] of [['comprar', [{ id: 'fuente' }]], ['inaugurar', ['huerto']], ['recoger_caja', 50], ['cajas_de_tienda', [{ lugar: 'panaderia' }]], ['farol', [{ obra: 'fuente' }]], ['turnos', [{ lugar: 'panaderia' }]], ['ronda', true], ['responder', true], ['empezar_fase', true]]) {
      assert.equal(hayAlgoQueHacer({ puede: { ...nada, [campo]: valor } }), true, campo);
    }
  });
});

// =============================================================================================
describe('3. Lo que no se ofrece no se admite', () => {
  it('la caja de la noche no se recoge con el timbre ya sonado y una cinta pendiente, ni con la jornada cerrada', () => {
    // Parte B sin recoger la caja: se compra la fuente (5 minutos) y se deja sonar la campana con
    // una tarea abierta; la obra termina dentro y el timbre espera a la cinta.
    const m = mesa().hastaLaLaminaDeB();
    m.si({ tipo: 'empezar-fase' });
    assert.ok(m.vista().puede.recoger_caja > 0);
    m.pasar(12 * MIN);
    m.si({ tipo: 'comprar', obra: 'fuente' });
    m.pasar(2 * MIN);
    m.si({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'panaderia', llego_por: 'bocadillo' });
    m.pasar(5 * MIN); // suena la campana con la tarea abierta, y la fuente termina
    m.acabarTarea();
    assert.equal(m.sesion.fase, 'parte-b');
    assert.deepEqual(m.vista().puede.inaugurar, ['fuente']);
    assert.equal(m.vista().puede.recoger_caja, 0, 'con el timbre pendiente de la cinta no se ofrece la caja');
    const antes = m.sesion.partida.ladrillos;
    const r = m.hacer({ tipo: 'recoger-caja' });
    assert.deepEqual([r.ok, r.motivo], [false, 'no-es-momento']);
    assert.equal(m.sesion.partida.ladrillos, antes, 'la caja se ha cobrado sin ofrecerse');
    m.si({ tipo: 'inaugurar', obra: 'fuente' });
    assert.equal(m.sesion.fase, 'puertas');
    assert.equal(m.hacer({ tipo: 'recoger-caja' }).ok, false);
  });
});

// =============================================================================================
describe('4. Los ajustes del piloto', () => {
  const ajustes = DATOS.prototipo.destrezas.ajustes_del_piloto.lista;

  it('nombran destrezas del prototipo, escalones del 1 al 3 y opciones que el generador entiende', () => {
    assert.ok(ajustes.length >= 3);
    for (const a of ajustes) {
      assert.ok(DATOS.prototipo.destrezas.lista.includes(a.destreza), a.destreza);
      assert.ok([1, 2, 3].includes(a.escalon));
      const g = GENERADORES[a.destreza];
      for (const lugar of g.lugares) assert.doesNotThrow(() => g.generar({ semilla: 3, escalon: a.escalon, lugar, ...a.opciones }));
    }
  });

  /** Las cuentas que el hilo fabrica de verdad para una destreza y un escalón, jugando turnos. */
  function cuentasPorElHilo(destreza, escalon, lugar, cuantas = 300) {
    const regla = { nueva: () => ({}), escalonDe: () => escalon, apuntar: (estado) => ({ estado, cambio: null, escalon }), componer: (estado, { destrezas, cuantas: n }) => Array.from({ length: n }, (_, i) => ({ destreza: destrezas[i % destrezas.length], escalon })) };
    const hilo = montarHilo(DATOS, { regla });
    const vistas = [];
    for (let semilla = 1; vistas.length < cuantas && semilla < 400; semilla += 1) {
      const m = mesa({ semilla, hilo }).parteB();
      m.si({ tipo: 'empezar-tarea', clase: 'turno', lugar, llego_por: 'bocadillo' });
      for (let i = 0; i < 20 && m.sesion.tarea; i += 1) {
        const cuenta = m.vista().tarea.cuenta;
        if (cuenta.destreza === destreza && m.vista().tarea.etapa === 'cuenta') vistas.push(cuenta);
        m.si({ tipo: 'responder', respuesta: cuenta.solucion }, 5);
      }
    }
    return vistas;
  }

  it('repartir, escalón 2: el saco va cerrado, y el error «cuenta la que no se llena» se puede dar con los gestos', () => {
    const marcar = FORMAS['marcar-dibujo'];
    const g = GENERADORES['repartir-en-cajas-con-resto'];
    for (const lugar of ['panaderia', 'papeleria']) {
      const cuentas = cuentasPorElHilo('repartir-en-cajas-con-resto', 2, lugar, 150);
      assert.ok(cuentas.length >= 100, `solo han salido ${cuentas.length} repartos en ${lugar}`);
      for (const cuenta of cuentas) {
        assert.equal(cuenta.sinContar, true, `${cuenta.id}: el montón se ve`);
        assert.equal(cuenta.dibujo.contables, false, `${cuenta.id}: el montón se puede contar`);
        // Con el saco cerrado, llenar una bolsa de más se lee tal cual: ya no se acierta
        // llenando hasta vaciar el montón, porque el montón no se ve.
        const deMas = cuenta.errores.find((e) => e.codigo === 'cuenta-la-que-no-se-llena');
        assert.equal(marcar.sePuedeDar(cuenta, deMas.respuesta), true, `${cuenta.id}: el error típico no se puede dar`);
        const leida = responderConGestos(FORMAS, cuenta, deMas.respuesta);
        assert.equal(g.reconocerError(cuenta, leida).codigo, 'cuenta-la-que-no-se-llena');
        assert.deepEqual(responderConGestos(FORMAS, cuenta, cuenta.solucion), cuenta.solucion);
      }
    }
    // El escalón 1 sigue con el montón a la vista: ahí se aprende a llenar.
    for (const cuenta of cuentasPorElHilo('repartir-en-cajas-con-resto', 1, 'panaderia', 60)) assert.equal(cuenta.dibujo.contables, true);
  });

  it('filas por columnas, escalón 3: ningún factor pasa de 6 (el prototipo no trabaja las tablas del 7, el 8 y el 9)', () => {
    const cuentas = cuentasPorElHilo('filas-por-columnas', 3, 'huerto', 300);
    assert.ok(cuentas.length >= 250);
    for (const cuenta of cuentas) assert.ok(cuenta.datos.filas <= 6 && cuenta.datos.porFila <= 6 && cuenta.datos.total <= 30, `${cuenta.id}: «${enunciado(cuenta)}»`);
    assert.ok(new Set(cuentas.map((c) => c.variante)).size === 3, 'siguen saliendo las tres variantes del escalón 3');
    // Sin el ajuste, el generador sigue fabricando lo que dice su ficha (hasta 9 × 9).
    const g = GENERADORES['filas-por-columnas'];
    let grandes = 0;
    for (let semilla = 1; semilla <= 500; semilla += 1) { const c = g.generar({ semilla, escalon: 3, lugar: 'huerto' }); if (c.datos.filas > 6 || c.datos.porFila > 6) grandes += 1; }
    assert.ok(grandes > 250, 'el generador ya no fabrica el rango de su ficha');
    // La gemela respeta el tope, y un tope sin cuentas se rechaza.
    for (let semilla = 1; semilla <= 300; semilla += 1) {
      const c = g.generar({ semilla, escalon: 3, lugar: 'panaderia', maximo: 6 });
      const gemela = g.gemela(c, semilla);
      assert.ok(gemela.datos.filas <= 6 && gemela.datos.porFila <= 6, `${c.id}: la gemela se sale del tope`);
    }
    assert.throws(() => g.generar({ semilla: 1, escalon: 3, lugar: 'huerto', maximo: 3 }), RangeError);
  });

  it('repartir, escalón 3: sin cajas de 12 y con 7 alumnos o más', () => {
    const cuentas = [...cuentasPorElHilo('repartir-en-cajas-con-resto', 3, 'panaderia', 200), ...cuentasPorElHilo('repartir-en-cajas-con-resto', 3, 'papeleria', 200)];
    assert.ok(cuentas.length >= 300);
    for (const cuenta of cuentas) assert.ok(cuenta.datos.cabe <= 10 && cuenta.datos.total >= 7, `${cuenta.id}: «${enunciado(cuenta)}»`);
    const g = GENERADORES['repartir-en-cajas-con-resto'];
    for (let semilla = 1; semilla <= 300; semilla += 1) {
      const c = g.generar({ semilla, escalon: 3, lugar: 'papeleria', cabeMaximo: 10, totalMinimo: 7 });
      const gemela = g.gemela(c, semilla);
      assert.ok(gemela.datos.cabe <= 10 && gemela.datos.total >= 7, `${c.id}: la gemela se sale del recorte`);
    }
  });
});

// =============================================================================================
describe('5. «Enséñame uno» enseña un ejemplo de la misma pregunta', () => {
  const SEMILLAS = 1500;

  it('repartir, escalón 3: a «llenas y sobran» no se le enseña a redondear hacia arriba, ni a «sale justo» a poner una más', () => {
    const g = GENERADORES['repartir-en-cajas-con-resto'];
    const vistas = {};
    for (const lugar of g.lugares) {
      for (let semilla = 1; semilla <= SEMILLAS; semilla += 1) {
        const cuenta = g.generar({ semilla, escalon: 3, lugar });
        const ej = g.ejemplo(3, cuenta);
        const donde = `${cuenta.id}: «${enunciado(cuenta)}» y el ejemplo «${enunciado(ej)}»`;
        assert.deepEqual(Object.keys(ej.solucion), Object.keys(cuenta.solucion), `${donde}: el ejemplo contesta otra pregunta`);
        if (cuenta.variante === 'sale-justo') assert.match(ej.pasos.join(' '), /justo/, `${donde}: el ejemplo no sale justo`);
        if (cuenta.variante === 'hace-falta-una-mas') assert.match(ej.pasos.join(' '), /no llega/, `${donde}: el ejemplo no es de añadir una más`);
        if (cuenta.variante === 'llenas-y-sobran') assert.match(ej.respuesta, /llenas y sobran/, donde);
        assert.notEqual(enunciado(ej), enunciado(cuenta), `${donde}: es la misma cuenta`);
        assert.notDeepEqual(ej.solucion, cuenta.solucion, `${donde}: dan la misma respuesta`);
        vistas[cuenta.variante] = (vistas[cuenta.variante] ?? 0) + 1;
      }
    }
    assert.deepEqual(Object.keys(vistas).sort(), ['hace-falta-una-mas', 'llenas-y-sobran', 'sale-justo']);
  });

  it('sumar y restar: a una resta se le enseña una resta y a una suma, una suma, en los tres escalones', () => {
    const g = GENERADORES['sumar-y-restar-de-cabeza-hasta-100'];
    for (const escalon of [1, 2, 3]) {
      let sumas = 0;
      let restas = 0;
      for (let semilla = 1; semilla <= SEMILLAS; semilla += 1) {
        const cuenta = g.generar({ semilla, escalon });
        const ej = g.ejemplo(escalon, cuenta);
        const signo = (x) => (/−/.test(x.texto.pregunta) ? 'resta' : 'suma');
        assert.equal(signo(ej), cuenta.datos.operacion, `${cuenta.id}: «${cuenta.texto.pregunta}» y el ejemplo «${ej.texto.pregunta}»`);
        assert.notEqual(ej.texto.pregunta, cuenta.texto.pregunta);
        assert.notEqual(ej.solucion.resultado, cuenta.solucion.resultado);
        // La última línea del ejemplo es la cuenta entera, y sale bien.
        const m = /^(\d+) ([+−]) (\d+) = (\d+)\.$/.exec(ej.pasos[ej.pasos.length - 1]);
        assert.ok(m, ej.pasos.join(' | '));
        assert.equal(m[2] === '+' ? Number(m[1]) + Number(m[3]) : Number(m[1]) - Number(m[3]), Number(m[4]));
        assert.equal(Number(m[4]), ej.solucion.resultado);
        if (cuenta.datos.operacion === 'suma') sumas += 1; else restas += 1;
      }
      assert.ok(sumas > 300 && restas > 300, `escalón ${escalon}: ${sumas} sumas y ${restas} restas`);
    }
    // Los ejemplos de la otra operación están dentro de las cuentas que el escalón fabrica.
    for (const [escalon, variante, a, b] of [[1, 'resta-sin-pasar-de-decena', 57, 4], [1, 'resta-sin-pasar-de-decena', 68, 5], [2, 'resta-pasando-de-decena', 43, 6], [2, 'resta-pasando-de-decena', 72, 5], [3, 'suma-pasando-de-decena', 47, 25], [3, 'suma-pasando-de-decena', 36, 48]]) {
      assert.ok(g.cuentasPosibles(escalon, variante).some(([x, y]) => x === a && y === b), `${a} y ${b} no son una cuenta del escalón ${escalon}`);
    }
  });

  it('filas por columnas, escalón 3: a «¿cuántas filas hay?» se le enseña un ejemplo al revés', () => {
    const g = GENERADORES['filas-por-columnas'];
    let alReves = 0;
    for (const lugar of g.lugares) {
      for (let semilla = 1; semilla <= SEMILLAS; semilla += 1) {
        const cuenta = g.generar({ semilla, escalon: 3, lugar });
        const ej = g.ejemplo(3, cuenta);
        assert.deepEqual(Object.keys(ej.solucion), Object.keys(cuenta.solucion), `${cuenta.id}: «${enunciado(cuenta)}» y el ejemplo «${enunciado(ej)}»`);
        assert.notDeepEqual(ej.solucion, cuenta.solucion);
        assert.notEqual(enunciado(ej), enunciado(cuenta));
        if (cuenta.variante === 'al-reves') { alReves += 1; assert.match(ej.respuesta, /filas$/); assert.equal(ej.dibujo, null); }
      }
    }
    assert.ok(alReves > 1000);
  });
});

// =============================================================================================
describe('6. Las tablas: «darle la vuelta» solo cuando ayuda', () => {
  it('no se gira cuando lo que cabe ya se cuenta fácil, nunca se pregunta por un solo grupo, y el dibujo va girado', () => {
    for (const destreza of ['tablas-del-2-5-y-10', 'tablas-del-3-4-y-6']) {
      const g = GENERADORES[destreza];
      let giradas = 0;
      let porLaTabla = 0;
      for (const lugar of g.lugares) {
        for (let semilla = 1; semilla <= 2000; semilla += 1) {
          const cuenta = g.generar({ semilla, escalon: 2, lugar });
          const { grupos, cabe } = cuenta.datos;
          const girada = /^Es lo mismo que/.test(cuenta.masPequeno.texto);
          // Sin girar el problema pequeño, la pista nunca manda contar de 7 en 7, de 8 en 8 o de 9
          // en 9, que son tablas de 4.º (ronda 3). (Con la tabla del 2 sí: «2 bandejas de 8» es 8
          // y 8, doblar, que ya es fácil.) Con las del 3, el 4 y el 6 haciendo de grupos y 7, 8 o 9
          // en cada uno, la pista va por el camino de su problema pequeño (decisión 8 de Pablo):
          // «Empieza por 5 estantes de 8 y luego uno más» (en la ronda, «y suma una más»).
          if (cuenta.datos.tabla !== 2) assert.doesNotMatch(cuenta.pista, /Cuenta de [789] en/, `${cuenta.id}: «${cuenta.pista}»`);
          const porSuTabla = [3, 4, 6].includes(cuenta.datos.tabla) && grupos === cuenta.datos.tabla && [7, 8, 9].includes(cabe);
          if (!girada) {
            if (porSuTabla) {
              const pocos = grupos === 6 ? 5 : 2;
              assert.match(cuenta.pista, new RegExp(`^Empieza por ${pocos} \\p{L}+ de ${cabe} y (luego|suma) `, 'u'), cuenta.id);
              assert.match(cuenta.masPequeno.texto, new RegExp(pocos === 5 ? `^Empieza por 5 \\p{L}+ de ${cabe}\\.` : `tiene ${cabe} .* en dos `, 'u'), cuenta.id);
              assert.equal(cuenta.comprobacion, `${Array(grupos).fill(cabe).join(' + ')} = ${grupos * cabe}`, cuenta.id);
              assert.equal(g.reconocerError(cuenta, cuenta.errores.find((x) => x.codigo === 'el-de-al-lado').respuesta).pista, `Casi. ${cuenta.pista}`, cuenta.id);
              porLaTabla += 1;
            } else assert.doesNotMatch(cuenta.pista, /^(Es como|Empieza por)/, cuenta.id);
            continue;
          }
          giradas += 1;
          assert.ok(![2, 5, 10].includes(cabe), `${cuenta.id}: «${enunciado(cuenta)}» se gira y contar de ${cabe} en ${cabe} ya era fácil`);
          assert.doesNotMatch(cuenta.masPequeno.texto, /en una? \p{L}+ de/u, `${cuenta.id}: pregunta por un solo grupo: «${cuenta.masPequeno.texto}»`);
          assert.ok(cuenta.masPequeno.solucion.hay > grupos, `${cuenta.id}: el problema pequeño es hueco`);
          // Girado (grupos de la tabla) y, desde la ronda 4, con los grupos por los que pregunta.
          if (lugar !== 'obra') {
            assert.equal(cuenta.masPequeno.dibujo.cabe, grupos, `${cuenta.id}: el dibujo del problema pequeño no está girado`);
            assert.equal(cuenta.masPequeno.dibujo.grupos * cuenta.masPequeno.dibujo.cabe, cuenta.masPequeno.solucion.hay, `${cuenta.id}: lo que se ve no es la respuesta del pequeño`);
          }
          assert.ok(cuenta.comprobacion.startsWith(`${grupos} + ${grupos}`), `${cuenta.id}: la comprobación suma de ${cabe} en ${cabe}: «${cuenta.comprobacion}»`);
        }
      }
      if (destreza === 'tablas-del-2-5-y-10') assert.ok(giradas > 300, 'ya no se gira ninguna: la prueba no mira nada');
      if (destreza === 'tablas-del-3-4-y-6') assert.ok(porLaTabla > 300, `solo ${porLaTabla} cuentas del 3, el 4 y el 6 cuentan por su tabla: la prueba no mira nada`);
    }
  });

  it('las tres cuentas que encontró el probador', () => {
    const g = GENERADORES['tablas-del-2-5-y-10'];
    // «5 bandejas de 10»: se cuenta 10, 20, 30… tal como está.
    const cincoDeDiez = g.generar({ semilla: 10, escalon: 2, lugar: 'panaderia' });
    assert.equal(enunciado(cincoDeDiez), 'El cole pide 5 bandejas de 10 magdalenas. ¿Cuántas magdalenas pide?');
    assert.equal(cincoDeDiez.pista, 'Cuenta de 10 en 10, una bandeja cada vez.');
    assert.doesNotMatch(cincoDeDiez.masPequeno.texto, /Es lo mismo/);
    // «5 bandejas de 2»: ya no pregunta «¿cuántas hay en una bandeja de 5?».
    const cincoDeDos = g.generar({ semilla: 1, escalon: 2, lugar: 'panaderia' });
    assert.equal(enunciado(cincoDeDos), 'El cole pide 5 bandejas de 2 magdalenas. ¿Cuántas magdalenas pide?');
    assert.doesNotMatch(cincoDeDos.masPequeno.texto, /Es lo mismo|una bandeja de/);
    // En la ronda: «5 × 10» tampoco se gira.
    assert.doesNotMatch(g.generar({ semilla: 10, escalon: 2, lugar: 'obra' }).masPequeno.texto, /Es lo mismo/);
  });

  it('por el hilo: tras un fallo en una cuenta girada, la pantalla recibe el dibujo girado con el problema pequeño', () => {
    const g = GENERADORES['tablas-del-2-5-y-10'];
    let vistas = 0;
    for (let semilla = 1; semilla <= 200 && vistas < 5; semilla += 1) {
      const m = mesa({ semilla }).parteB();
      m.si({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'panaderia', llego_por: 'bocadillo' });
      // Se cambia la cuenta de delante por una girada del escalón 2 (la sesión es un objeto sencillo).
      let girada = null;
      for (let s = semilla * 50; s < semilla * 50 + 50 && !girada; s += 1) { const c = g.generar({ semilla: s, escalon: 2, lugar: 'panaderia' }); if (/^Es lo mismo/.test(c.masPequeno.texto)) girada = c; }
      if (!girada) continue;
      const sesion = JSON.parse(JSON.stringify(m.sesion));
      sesion.tarea.cliente.base = girada;
      sesion.tarea.cliente.delante = girada;
      m.sesion = sesion;
      m.si({ tipo: 'responder', respuesta: { total: girada.solucion.total + 1 } }, 6);
      const tr = m.vista().tarea;
      assert.equal(tr.etapa, 'pequeno');
      assert.equal(tr.cuenta.dibujo.cabe, girada.datos.grupos, 'el problema pequeño llega sin su dibujo girado');
      assert.equal(tr.cuenta.dibujo.grupos * tr.cuenta.dibujo.cabe, girada.masPequeno.solucion.hay, 'lo que se ve no es la respuesta del pequeño');
      assert.equal(tr.cuenta.responder.forma, 'teclear-numero');
      vistas += 1;
    }
    assert.equal(vistas, 5);
  });
});

// =============================================================================================
describe('7. «Empezar otra» no pisa la sesión apartada con una vacía', () => {
  function memoriaDeMentira() {
    const cosas = new Map();
    return { get length() { return cosas.size; }, key: (i) => [...cosas.keys()][i] ?? null, getItem: (k) => (cosas.has(k) ? cosas.get(k) : null), setItem: (k, v) => { cosas.set(k, String(v)); }, removeItem: (k) => { cosas.delete(k); } };
  }

  it('una sesión que no ha pasado de la portada se quita sin más; una jugada sí se aparta', async () => {
    const antes = globalThis.window;
    globalThis.window = { localStorage: memoriaDeMentira() };
    try {
      const g = await import('../prototipo/ui/guardado.js');
      const registro = { cabecera: { puesto: 7, fecha: '2027-01-28' }, sucesos: [] };
      g.guardar({ puesto: 7, fase: 'terminar', registro }, { terminado: true });
      g.apartar();
      assert.equal(g.leer(g.CLAVE_ANTERIOR).sesion.puesto, 7);
      // Alguien elige un puesto y, sin pasar de la portada, vuelve a «Empezar otra»: la buena sigue apartada.
      g.guardar({ puesto: 3, fase: 'entrada', registro: { ...registro, cabecera: { puesto: 3, fecha: '2027-01-28' } } }, {});
      g.apartar();
      assert.equal(g.leer(), null);
      assert.equal(g.leer(g.CLAVE_ANTERIOR).sesion.puesto, 7, 'una sesión vacía ha pisado a la sesión buena');
      // Una sesión ya empezada sí se aparta (es la última jugada en este ordenador).
      g.guardar({ puesto: 5, fase: 'parte-b', registro: { ...registro, cabecera: { puesto: 5, fecha: '2027-01-28' } } }, {});
      g.apartar();
      assert.equal(g.leer(g.CLAVE_ANTERIOR).sesion.puesto, 5);
    } finally {
      if (antes === undefined) delete globalThis.window; else globalThis.window = antes;
    }
  });
});

// =============================================================================================
describe('8. El rato de la lámina de entrada no existe para la economía', () => {
  it('ni la campana, ni la obra en marcha, ni las cajas ni las luces del rato sin cuentas avanzan hasta «Seguir»', () => {
    const { sesion } = jugarSesion(HILO, { robot: ROBOTS_DEL_PROTOTIPO.miron, puesto: 2, semilla: 9, hasta: 'puertas' });
    let s = sesion;
    let ms = s.registro.estado.ultimo_ms;
    const hacer = (accion, seg = 0) => { ms += seg * 1000; const r = HILO.aplicar(s, accion, ms); s = r.sesion; return r; };
    hacer({ tipo: 'empezar-fase' }); // el «Seguir» del timbre: las puertas empiezan, y ya se puede salir de ellas
    hacer({ tipo: 'pasar-de-fase' }); // de las puertas al rato final: la lámina de entrada
    assert.equal(s.fase, 'rato-final');
    const obrasAntes = JSON.stringify(s.partida.obras);
    const farolAntes = s.partida.chispas_farol;
    let avisos = [];
    for (let i = 0; i < 20; i += 1) avisos = [...avisos, ...hacer({ tipo: 'tic' }, 30).avisos]; // diez minutos leyendo
    assert.equal(s.partida.jornada.segundos, 0);
    assert.equal(JSON.stringify(s.partida.obras), obrasAntes, 'una obra ha avanzado mientras se leía la lámina');
    assert.equal(s.partida.chispas_farol, farolAntes, 'Reme ha encendido luces durante la lámina');
    assert.deepEqual(avisos.filter((a) => ['caja-de-tienda', 'luz-del-farol', 'timbre', 'aviso-timbre'].includes(a.tipo)), []);
    assert.equal(hacer({ tipo: 'empezar-fase' }).ok, true);
    hacer({ tipo: 'tic' }, 45);
    assert.equal(s.partida.jornada.segundos, 45);
    assert.equal(s.partida.chispas_farol, Math.min(DATOS.economia.farol.capacidad, farolAntes + 1), 'a los 45 segundos de «Seguir» llega la primera luz');
  });
});
