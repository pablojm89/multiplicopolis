// Pruebas del registro del piloto (nucleo/registro.js; tarea 8 de diseno/09-entrega-0-prototipo.md,
// apartado 5 de ese plan y apartado 12 de diseno/08-tecnica.md).
//
// Uso:  node --test apps/matemopolis/pruebas/registro.test.js      (o, desde apps/matemopolis/:  node --test)
//
// El criterio de «hecho»: de una sesión fabricada a mano salen los números del apartado 5,
// calculados por otro camino en la prueba; y ningún suceso lleva alias.
//
// «Por otro camino» quiere decir aquí: la sesión de abajo está escrita suceso a suceso, con
// sus segundos a la vista, y cada número esperado está calculado a mano en el comentario que
// lleva al lado. La prueba no llama a ninguna función del registro para saber qué esperar.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  FORMATO, VERSION_DEL_FORMATO, FASES, TIPOS_DE_SUCESO, camposDe, crearRegistro, ponerVariante, apuntar, apuntarConRed,
  cambiarDeFase, retomar, resumir, indicador, nombreDelArchivo, archivo, textoDelArchivo, comprobarArchivo,
} from '../nucleo/registro.js';
import { relojDePrueba } from '../nucleo/reloj.js';

const proto = JSON.parse(fs.readFileSync(new URL('../datos/prototipo.json', import.meta.url), 'utf8'));

const CABECERA = {
  puesto: 4,
  fecha: '2027-01-28',
  version_juego: '0.1.0',
  ventana: { ancho: 1366, alto: 768 },
  navegador: { familia: 'Firefox', version: '115.0' },
  minutos_de_la_jornada: 25,
};

// Los campos de una cuenta que casi nunca cambian, para no repetirlos cuarenta veces.
function cuenta(destreza, segPrimerGesto, segConfirmar, extra = {}) {
  return {
    destreza, escalon: 1, variante: null, semilla: 1000 + Math.round(segConfirmar * 10), forma: 'teclear-numero',
    ms_primer_gesto: Math.round(segPrimerGesto * 1000), ms_confirmar: Math.round(segConfirmar * 1000),
    a_la_primera: true, corrigio: false, pidio_ayuda: false, error: null, chispas: 0, ...extra,
  };
}

// ---------------------------------------------------------------------------------------------
// La sesión fabricada a mano: el puesto 4 (par: rato final sin cuentas).
// Los números de la izquierda son los segundos de SESIÓN de cada suceso. El reloj de fuera va
// 60 segundos por delante desde que la pestaña estuvo oculta un minuto (del 850 al 850), y
// 500 más desde que el ordenador se reinició en el rato final (en el 1830).
// ---------------------------------------------------------------------------------------------
function sesionFabricada({ hasta = Infinity, guardarYCargarEn = null } = {}) {
  const T0 = 1_700_000_000_000;
  const reloj = relojDePrueba(T0, '2027-01-28');
  let desfase = 0; // segundos que el reloj de fuera lleva de más
  let r = crearRegistro(CABECERA, reloj.ahoraMs());
  let apuntados = 0;
  const irA = (t) => reloj.avanzar(T0 + (t + desfase) * 1000 - reloj.ahoraMs());
  const ap = (t, tipo, campos) => {
    if (t > hasta) return;
    irA(t);
    r = apuntar(r, tipo, campos, reloj.ahoraMs());
    apuntados += 1;
    if (guardarYCargarEn === apuntados) r = JSON.parse(JSON.stringify(r)); // como si se guardara en el navegador y se volviera a leer
  };

  // --- Entrada: 30 segundos tecleando el puesto y mirando la portada ---
  ap(30, 'fase', { a: 'parte-a' }); // pulsa «Empezar»

  // --- Parte A (empieza en el 30) ---
  ap(35, 'pantalla', { pantalla: 'mapa' });
  ap(50, 'compra', { id: 'panaderia', precio: 50, ladrillos: 80, minutos: 2, podia_tambien: ['papeleria'] });
  ap(50, 'obra', { id: 'panaderia', momento: 'empieza', minutos: 2 });
  ap(60, 'tarea', { momento: 'empieza', clase: 'turno', lugar: 'panaderia', llego_por: 'guiado' });
  ap(72, 'cuenta', cuenta('tablas-del-2-5-y-10', 5, 9, { chispas: 2, fija: true }));
  ap(73, 'tarea', { momento: 'acaba', cuentas: 1, aciertos: 1, chispas: 2, ladrillos: 0, adelanto_seg: 110 });
  ap(73, 'obra', { id: 'panaderia', momento: 'termina', mirando_seg: 10, pensando_seg: 12, chispas_seg: 98 });
  ap(80, 'inauguracion', { id: 'panaderia' });
  ap(100, 'tarea', { momento: 'empieza', clase: 'turno', lugar: 'panaderia', llego_por: 'guiado' });
  ap(125, 'cuenta', cuenta('filas-por-columnas', 8, 20, { forma: 'marcar-dibujo' }));
  ap(150, 'cuenta', cuenta('tablas-del-2-5-y-10', 0.6, 1.2, { a_la_primera: false, precipitada: true })); // errónea en 1,2 s: no cuenta
  ap(165, 'cuenta', cuenta('tablas-del-2-5-y-10', 4, 12, { a_la_primera: false, corrigio: true, error: 'suma-en-vez-de-multiplicar' }));
  ap(190, 'cuenta', cuenta('repartir-en-cajas-con-resto', 10, 22, { forma: 'marcar-dibujo', variante: 'llenas-y-sobran' }));
  ap(195, 'tarea', { momento: 'acaba', cuentas: 3, aciertos: 2, chispas: 0, ladrillos: 30, adelanto_seg: null }); // sin obra en marcha
  ap(210, 'compra', { id: 'cancela', precio: 60, ladrillos: 60, minutos: 8, podia_tambien: [] });
  ap(210, 'obra', { id: 'cancela', momento: 'empieza', minutos: 8 });
  ap(220, 'tarea', { momento: 'empieza', clase: 'ronda', lugar: 'obra', llego_por: 'guiado' });
  ap(230, 'cuenta', cuenta('sumar-y-restar-de-cabeza-hasta-100', 2, 6, { chispas: 1, fija: true }));
  ap(240, 'cuenta', cuenta('sumar-y-restar-de-cabeza-hasta-100', 2, 7, { chispas: 1, fija: true }));
  ap(250, 'cuenta', cuenta('sumar-y-restar-de-cabeza-hasta-100', 2, 8, { chispas: 1, fija: true }));
  ap(260, 'cuenta', cuenta('sumar-y-restar-de-cabeza-hasta-100', 2, 5, { chispas: 1, fija: true }));
  ap(270, 'cuenta', cuenta('sumar-y-restar-de-cabeza-hasta-100', 2, 9, { chispas: 1, fija: true }));
  ap(272, 'tarea', { momento: 'acaba', cuentas: 5, aciertos: 5, chispas: 5, ladrillos: 0, adelanto_seg: 352 });
  ap(300, 'pantalla', { pantalla: 'figurita' });
  ap(390, 'obra', { id: 'cancela', momento: 'termina', mirando_seg: 128, pensando_seg: 52, chispas_seg: 300 });
  ap(395, 'inauguracion', { id: 'cancela' });
  ap(395, 'timbre', { por: 'guion' }); // el timbre corto: la parte A ha durado del 30 al 395

  // --- Parte B (empieza en el 410) ---
  ap(410, 'fase', { a: 'parte-b' });
  ap(415, 'panel', { id: 'huerto', faltaban: 10 }); // aún no ha recogido la caja de la noche
  ap(420, 'recoge', { que: 'caja-de-la-noche', ladrillos: 50 });
  ap(490, 'compra', { id: 'huerto', precio: 240, ladrillos: 280, minutos: 24, podia_tambien: ['fuente', 'porche', 'albero', 'naranjos'] });
  ap(490, 'obra', { id: 'huerto', momento: 'empieza', minutos: 24 });
  ap(500, 'tarea', { momento: 'empieza', clase: 'gestion', lugar: 'mapa', llego_por: 'panel', con: 'raton' });
  ap(530, 'cuenta', cuenta('filas-por-columnas', 12, 28, { chispas: 2 }));
  ap(532, 'tarea', { momento: 'acaba', cuentas: 1, aciertos: 1, chispas: 2, ladrillos: 0, adelanto_seg: 152 });
  ap(560, 'tarea', { momento: 'empieza', clase: 'turno', lugar: 'panaderia', llego_por: 'bocadillo', con: 'teclado' }); // con Intro sobre el bocadillo
  ap(590, 'cuenta', cuenta('tablas-del-3-4-y-6', 6, 25, { chispas: 2 }));
  ap(700, 'cuenta', cuenta('repartir-en-cajas-con-resto', 100, 108, { forma: 'marcar-dibujo', a_la_primera: false, corrigio: true, pidio_ayuda: true, error: 'cuenta-la-que-no-se-llena' })); // 100 s sin tocar nada
  ap(730, 'cuenta', cuenta('filas-por-columnas', 5, 21, { forma: 'marcar-dibujo', chispas: 2 }));
  ap(760, 'cuenta', cuenta('tablas-del-2-5-y-10', 4, 15, { escalon: 2, chispas: 2 }));
  ap(790, 'cuenta', cuenta('tablas-del-3-4-y-6', 7, 27, { chispas: 2 }));
  ap(810, 'cuenta', cuenta('repartir-en-cajas-con-resto', 9, 18, { forma: 'marcar-dibujo', revancha: true, chispas: 2 }));
  ap(815, 'tarea', { momento: 'acaba', cuentas: 6, aciertos: 5, chispas: 10, ladrillos: 45, adelanto_seg: 855 });
  ap(830, 'quieto', { seg: 25, pantalla: 'mapa' });
  ap(850, 'pestana', { oculta: true });
  if (hasta >= 850) { desfase += 60; ap(850, 'pestana', { oculta: false }); } // vuelve un minuto después: ese minuto no cuenta
  ap(870, 'tarea', { momento: 'empieza', clase: 'ronda', lugar: 'obra', llego_por: 'lo-siguiente' });
  ap(885, 'cuenta', cuenta('sumar-y-restar-de-cabeza-hasta-100', 3, 11, { chispas: 1 }));
  ap(900, 'cuenta', cuenta('tablas-del-2-5-y-10', 2, 13, { escalon: 2, a_la_primera: false })); // falla y no corrige
  ap(915, 'cuenta', cuenta('sumar-y-restar-de-cabeza-hasta-100', 2.5, 10, { chispas: 1 }));
  ap(920, 'tarea', { momento: 'acaba', cuentas: 3, aciertos: 2, chispas: 2, ladrillos: 0, adelanto_seg: 170 });
  ap(1090, 'obra', { id: 'huerto', momento: 'termina', mirando_seg: 313, pensando_seg: 287, chispas_seg: 840 });
  ap(1100, 'inauguracion', { id: 'huerto' });
  ap(1110, 'compra', { id: 'fuente', precio: 40, ladrillos: 85, minutos: 5, podia_tambien: ['porche', 'albero'] });
  ap(1410, 'obra', { id: 'fuente', momento: 'termina', mirando_seg: 300, pensando_seg: 0, chispas_seg: 0 });
  ap(1420, 'inauguracion', { id: 'fuente' });
  ap(1425, 'compra', { id: 'porche', precio: 50, ladrillos: 95, minutos: 10, podia_tambien: [] });
  ap(1490, 'timbre', { por: 'campana' }); // la parte B ha durado del 410 al 1490: sus 18 minutos

  // --- Las tres puertas (empieza en el 1500) ---
  ap(1500, 'fase', { a: 'puertas' });
  ap(1505, 'puerta', { puerta: 'album', momento: 'entra', sitio: 2 });
  ap(1565, 'puerta', { puerta: 'operaciones', momento: 'entra', sitio: 3 }); // sale del álbum sin decirlo: 60 s dentro
  ap(1580, 'enunciado', { id: 'puerta-1', palabras: 18, ms_primera_pulsacion: 9000, acerto: true, eligio: 'multiplicar' });
  ap(1640, 'puerta', { puerta: 'operaciones', momento: 'sale' }); // 75 s dentro
  ap(1645, 'puerta', { puerta: 'album', momento: 'entra', sitio: 2 }); // vuelve al álbum hasta el final: 155 s más

  // --- El rato final (empieza en el 1800), sin cuentas ---
  ap(1800, 'fase', { a: 'rato-final' });
  if (hasta >= 1800) r = ponerVariante(r, 'sin-cuentas');
  ap(1805, 'inauguracion', { id: 'porche' }); // lo terminó el adelanto de Reme al abrir la jornada
  ap(1810, 'recoge', { que: 'caja-de-la-noche', ladrillos: 60 });
  ap(1830, 'compra', { id: 'pista-pintada', precio: 150, ladrillos: 200, minutos: 25, podia_tambien: [] });
  if (hasta >= 1830) { // el ordenador se reinicia y tarda 500 segundos en volver
    desfase += 500;
    irA(1830);
    r = retomar(JSON.parse(JSON.stringify(r)), reloj.ahoraMs());
  }
  ap(1900, 'recoge', { que: 'caja-de-tienda', lugar: 'panaderia', ladrillos: 45 });
  ap(1960, 'farol', { guardadas: 1, usadas: 0 });
  ap(1990, 'farol', { guardadas: 0, usadas: 3, obra: 'pista-pintada' });
  ap(2050, 'quieto', { seg: 40, pantalla: 'mapa', con_algo_que_hacer: false }); // sin cuentas y sin nada que pulsar: esperar no es aburrirse
  ap(2150, 'panel', { id: 'reloj-de-la-fachada', faltaban: 120 });
  ap(2280, 'timbre', { por: 'campana' }); // del 1800 al 2280: ocho minutos

  // --- El cajón de monedas (solo algunos puestos) ---
  ap(2290, 'fase', { a: 'monedas' });
  ap(2310, 'monedas', { manera: 'clic', cantidad: 135, ms: 14000, quitadas: 1, fuera: 0 });
  ap(2330, 'monedas', { manera: 'clic', cantidad: 250, ms: 10000, quitadas: 0, fuera: 0 });
  ap(2360, 'monedas', { manera: 'arrastre', cantidad: 185, ms: 26000, quitadas: 2, fuera: 3 });
  ap(2390, 'monedas', { manera: 'arrastre', cantidad: 320, ms: 22000, quitadas: 0, fuera: 1 });

  // --- Los tres enunciados para todos ---
  ap(2400, 'fase', { a: 'enunciados' });
  ap(2420, 'enunciado', { id: 'final-1', palabras: 20, ms_primera_pulsacion: 14000, acerto: true });
  ap(2450, 'enunciado', { id: 'final-2', palabras: 25, ms_primera_pulsacion: 23500, acerto: false });
  ap(2495, 'enunciado', { id: 'final-3', palabras: 30, ms_primera_pulsacion: 41000, acerto: true });
  ap(2500, 'fase', { a: 'terminar' });
  return r;
}

// =============================================================================================
describe('1. La lista cerrada de sucesos', () => {
  it('son los quince de la sección 08 (apartado 12.2) más los dos que hacen falta para los números, y el salto del maestro', () => {
    const deLaSeccion08 = ['pantalla', 'compra', 'panel', 'obra', 'inauguracion', 'tarea', 'cuenta', 'farol', 'timbre', 'puerta', 'enunciado', 'monedas', 'quieto', 'pestana', 'fallo'];
    // «salto»: la puerta del maestro «#saltar» (decisión 6 de Pablo, 30-11), con su lista cerrada de campos.
    assert.deepEqual([...TIPOS_DE_SUCESO].sort(), [...deLaSeccion08, 'fase', 'recoge', 'salto'].sort());
    assert.deepEqual(camposDe('salto'), ['desde', 'quedaban_seg', 'con_tarea']);
  });

  it('la cuenta apunta lo que pide la sección 08: destreza, escalón, variante, semilla, forma, los dos tiempos y cómo salió', () => {
    for (const campo of ['destreza', 'escalon', 'variante', 'semilla', 'forma', 'ms_primer_gesto', 'ms_confirmar', 'a_la_primera', 'corrigio', 'pidio_ayuda', 'error', 'chispas']) {
      assert.ok(camposDe('cuenta').includes(campo), `a la cuenta le falta «${campo}»`);
    }
    assert.deepEqual(camposDe('compra'), ['id', 'precio', 'ladrillos', 'minutos', 'podia_tambien']);
    assert.deepEqual(camposDe('monedas'), ['manera', 'cantidad', 'ms', 'quitadas', 'fuera', 'saltada']);
    assert.deepEqual(camposDe('enunciado'), ['id', 'palabras', 'ms_primera_pulsacion', 'acerto', 'eligio']);
    assert.throws(() => camposDe('alias'), /no es un suceso/);
  });

  it('las fases son las de datos/prototipo.json, y el tope sin tocar nada, el de sus datos', () => {
    assert.deepEqual([...FASES], proto.sesion.fases.map((f) => f.id));
    const r = crearRegistro({ puesto: 1, fecha: '2027-01-28', version_juego: '0.1.0' }, 0);
    assert.equal(r.cabecera.tope_sin_tocar_seg, proto.medida.tope_sin_tocar_por_cuenta_seg);
  });
});

// =============================================================================================
describe('2. Sin nombres y sin alias', () => {
  const nuevo = () => crearRegistro(CABECERA, 0);

  it('la cabecera lleva el formato, la versión, el puesto, la fecha, la ventana y el navegador, y nada que identifique a nadie', () => {
    const r = nuevo();
    assert.deepEqual(r.cabecera, {
      formato: 'matemopolis-piloto', version: 1, version_juego: '0.1.0', puesto: 4, fecha: '2027-01-28', sesion: null,
      ventana: { ancho: 1366, alto: 768 }, navegador: { familia: 'Firefox', version: '115.0' },
      minutos_de_la_jornada: 25, variante_rato_final: null, llave_corta: null, tope_sin_tocar_seg: 90, cortes: 0,
    });
    assert.equal(FORMATO, 'matemopolis-piloto');
    assert.equal(VERSION_DEL_FORMATO, 1);
  });

  it('la cabecera rechaza un alias, un nombre o cualquier campo de más', () => {
    assert.throws(() => crearRegistro({ ...CABECERA, alias: 'Lince 7' }, 0), /no lleva alias ni nombres/);
    assert.throws(() => crearRegistro({ ...CABECERA, nombre: 'Lucía' }, 0), /no lleva alias ni nombres/);
    assert.throws(() => crearRegistro({ ...CABECERA, nombre_del_cole: 'Colegio La Llave Maestra' }, 0), /no lleva alias ni nombres/);
    assert.throws(() => crearRegistro({ ...CABECERA, figurita: 3 }, 0), /no tiene el campo «figurita»/);
    assert.throws(() => crearRegistro({ ...CABECERA, navegador: { familia: 'Firefox', version: '115.0', usuario: 'alumno23' } }, 0), /navegador/);
    assert.throws(() => crearRegistro({ ...CABECERA, puesto: 'Lucía' }, 0), /puesto/);
    assert.throws(() => crearRegistro({ ...CABECERA, puesto: 0 }, 0), /puesto/);
    assert.throws(() => crearRegistro({ fecha: '2027-01-28', version_juego: '0.1.0' }, 0), /le falta «puesto»/);
  });

  it('ningún suceso admite un alias, un nombre ni un campo fuera de su lista', () => {
    const r = cambiarDeFase(nuevo(), 'parte-a', 1000);
    assert.throws(() => apuntar(r, 'pantalla', { pantalla: 'mapa', alias: 'Lince 7' }, 2000), /no lleva alias ni nombres/);
    assert.throws(() => apuntar(r, 'compra', { id: 'panaderia', precio: 50, ladrillos: 80, minutos: 2, podia_tambien: [], nombre: 'Lucía' }, 2000), /no lleva alias ni nombres/);
    assert.throws(() => apuntar(r, 'inauguracion', { id: 'panaderia', quien: 'lince-7' }, 2000), /no tiene el campo «quien»/);
    assert.throws(() => apuntar(r, 'alias', { alias: 'Lince 7' }, 2000), /no es un suceso de la lista/);
    for (const tipo of TIPOS_DE_SUCESO) {
      for (const campo of camposDe(tipo)) assert.ok(!/alias|nombre|apellido/.test(campo), `el suceso «${tipo}» tiene un campo «${campo}»`);
    }
  });

  it('donde va un identificador no cabe una frase ni un nombre propio', () => {
    const r = cambiarDeFase(nuevo(), 'parte-a', 1000);
    assert.throws(() => apuntar(r, 'pantalla', { pantalla: 'Lucía García' }, 2000), /identificador/);
    assert.throws(() => apuntar(r, 'pantalla', { pantalla: 'Lince 7' }, 2000), /identificador/);
    assert.throws(() => apuntar(r, 'inauguracion', { id: 'x'.repeat(81) }, 2000), /identificador/);
    assert.throws(() => apuntar(r, 'compra', { id: 'huerto', precio: 240, ladrillos: 280, minutos: 24, podia_tambien: ['fuente', 'la de Lucía'] }, 2000), /lista de identificadores/);
    assert.doesNotThrow(() => apuntar(r, 'pantalla', { pantalla: 'mapa' }, 2000));
  });

  it('en la sesión fabricada no hay ni un alias ni un nombre, ni en los sucesos ni en el archivo entero', () => {
    const r = sesionFabricada();
    for (const s of r.sucesos) {
      for (const clave of Object.keys(s)) assert.ok(!/alias|nombre|apellido/i.test(clave), `el suceso ${s.tipo} lleva «${clave}»`);
    }
    const texto = textoDelArchivo(r);
    assert.ok(!/alias|nombre|apellido/i.test(texto), 'el archivo menciona un alias o un nombre');
    assert.deepEqual(comprobarArchivo(JSON.parse(texto)), []);
    assert.equal(JSON.parse(texto).cabecera.puesto, 4, 'lo único que dice de quién es: el número de puesto');
  });

  it('comprobarArchivo delata un archivo al que alguien le ha metido un alias o un campo de más', () => {
    const limpio = JSON.parse(textoDelArchivo(sesionFabricada()));
    const conAlias = JSON.parse(JSON.stringify(limpio));
    conAlias.cabecera.alias = 'Lince 7';
    assert.ok(comprobarArchivo(conAlias).some((p) => /alias/.test(p)));
    const conNombre = JSON.parse(JSON.stringify(limpio));
    conNombre.sucesos[5].nombre = 'Lucía';
    assert.ok(comprobarArchivo(conNombre).some((p) => /no puede llevar alias ni nombres/.test(p)));
    const conCampoDeMas = JSON.parse(JSON.stringify(limpio));
    conCampoDeMas.sucesos[3].ip = '10.0.0.7';
    assert.ok(comprobarArchivo(conCampoDeMas).some((p) => /sobra el campo «ip»/.test(p)));
    const conSucesoRaro = JSON.parse(JSON.stringify(limpio));
    conSucesoRaro.sucesos[2].tipo = 'tecla';
    assert.ok(comprobarArchivo(conSucesoRaro).some((p) => /no es un suceso de la lista/.test(p)));
    assert.ok(comprobarArchivo({ cabecera: { formato: 'otra-cosa' }, sucesos: [] }).some((p) => /formato/.test(p)));
    assert.deepEqual(comprobarArchivo(null), ['no es un archivo del piloto']);
  });

  it('el mensaje de un fallo se recorta: es el único texto libre y no pasa de 200 letras', () => {
    const r = apuntar(nuevo(), 'fallo', { mensaje: `TypeError:   no se puede leer\n«x» ${'y'.repeat(500)}` }, 1000);
    const fallo = r.sucesos.at(-1);
    assert.equal(fallo.mensaje.length, 200);
    assert.ok(!/\n/.test(fallo.mensaje));
    assert.ok(fallo.mensaje.startsWith('TypeError: no se puede leer «x»'));
  });
});

// =============================================================================================
describe('3. El archivo', () => {
  it('se llama como dice el plan: el puesto con dos cifras y la fecha', () => {
    assert.equal(nombreDelArchivo(sesionFabricada()), 'matemopolis-piloto-P04-2027-01-28.json');
    assert.equal(nombreDelArchivo(crearRegistro({ ...CABECERA, puesto: 7 }, 0)), 'matemopolis-piloto-P07-2027-01-28.json');
    assert.equal(nombreDelArchivo(crearRegistro({ ...CABECERA, puesto: 10 }, 0)), 'matemopolis-piloto-P10-2027-01-28.json');
  });

  it('lleva cabecera, sucesos y resumen, y no lleva lo que el registro guarda para sí', () => {
    const r = sesionFabricada();
    const a = archivo(r);
    assert.deepEqual(Object.keys(a), ['cabecera', 'sucesos', 'resumen']);
    assert.equal(a.sucesos.length, r.sucesos.length);
    assert.deepEqual(a.resumen, resumir(r));
    assert.equal(a.cabecera.variante_rato_final, 'sin-cuentas');
    assert.equal(a.cabecera.cortes, 1);
    assert.deepEqual(JSON.parse(textoDelArchivo(r)), JSON.parse(JSON.stringify(a)));
  });

  it('cada suceso lleva sus segundos desde el principio, su tipo y su fase, y el tiempo nunca va hacia atrás', () => {
    const r = sesionFabricada();
    let anterior = 0;
    for (const s of r.sucesos) {
      assert.equal(typeof s.t, 'number');
      assert.ok(s.t >= anterior, `el suceso ${s.tipo} va hacia atrás: ${s.t} después de ${anterior}`);
      assert.ok(TIPOS_DE_SUCESO.includes(s.tipo));
      assert.ok(FASES.includes(s.fase));
      anterior = s.t;
    }
    assert.deepEqual(r.sucesos[0], { t: 0, tipo: 'fase', fase: 'entrada', a: 'entrada' });
    assert.equal(r.sucesos.at(-1).t, 2500);
  });

  it('una sesión entera ocupa lo que se esperaba: decenas de KB, no megas', () => {
    const texto = textoDelArchivo(sesionFabricada());
    assert.ok(texto.length < 30000, `el archivo de esta sesión corta ocupa ${texto.length} letras`);
    // Con 300 sucesos, que es lo que calcula la sección 08: una ronda larguísima.
    let r = cambiarDeFase(crearRegistro(CABECERA, 0), 'parte-b', 0);
    r = apuntar(r, 'tarea', { momento: 'empieza', clase: 'ronda', lugar: 'obra', llego_por: 'bocadillo' }, 0);
    for (let i = 1; i <= 300; i++) r = apuntar(r, 'cuenta', cuenta('tablas-del-3-4-y-6', 3, 11, { variante: 'sin-dibujo', chispas: 1 }), i * 12000);
    const grande = textoDelArchivo(r).length;
    assert.ok(grande < 120000, `300 cuentas ocupan ${grande} letras`);
  });
});

// =============================================================================================
describe('4. Los números del apartado 5, de la sesión fabricada a mano', () => {
  const R = resumir(sesionFabricada());

  it('cuánto ha durado cada fase', () => {
    assert.deepEqual(R.seg_por_fase, {
      entrada: 30, //                 del 0 al 30
      'parte-a': 365, //              del 30 al timbre corto del 395
      'parte-b': 1080, //             del 410 al timbre del 1490: 18 minutos justos
      puertas: 300, //                del 1500 al 1800
      'rato-final': 480, //           del 1800 al timbre del 2280: 8 minutos
      monedas: 110, //                del 2290 al 2400
      enunciados: 100, //             del 2400 al 2500
      terminar: 0,
    });
  });

  it('pregunta 1: respuestas de la jornada, cuántas a la primera y mediana de segundos por cuenta', () => {
    // Parte A: 1 + 3 + 5 = 9 que cuentan (la precipitada no). Parte B: 1 + 6 + 3 = 10.
    assert.equal(R.respuestas.respuestas, 19);
    // A la primera: A, 1 + 2 + 5 = 8. B, 1 + 5 + 2 = 8.
    assert.equal(R.respuestas.a_la_primera, 16);
    assert.equal(R.respuestas.corregidas, 2); // la del 165 y la del 700
    assert.equal(R.respuestas.con_ayuda, 1); // la del 700
    assert.equal(R.respuestas.precipitadas, 1); // la del 150
    // Segundos hasta confirmar, ordenados: 5 6 7 8 9 9 10 11 12 [13] 15 18 20 21 22 25 27 28 108.
    assert.equal(R.respuestas.mediana_seg, 13);
    // Con todo incluido: las seis tareas duran 13 + 95 + 52 + 32 + 255 + 50 = 497 s; 497 / 19 = 26,16.
    assert.equal(R.respuestas.seg_con_todo_por_cuenta, 26.2);
  });

  it('pregunta 1: el turno y la ronda, aparte (y la cuenta de gestión)', () => {
    // Turno: 9, 20, 12, 22 en la parte A y 25, 108, 21, 15, 27, 18 en la B.
    // Ordenados: 9 12 15 18 [20 21] 22 25 27 108 → 20,5. Tres tareas: 13 + 95 + 255 = 363 s; 363 / 10 = 36,3.
    assert.deepEqual(R.respuestas.por_clase.turno, { respuestas: 10, a_la_primera: 8, corregidas: 2, con_ayuda: 1, precipitadas: 1, mediana_seg: 20.5, seg_con_todo_por_cuenta: 36.3 });
    // Ronda: 6, 7, 8, 5, 9 y 11, 13, 10. Ordenados: 5 6 7 [8 9] 10 11 13 → 8,5. Dos tareas: 52 + 50 = 102 s; 102 / 8 = 12,75.
    assert.deepEqual(R.respuestas.por_clase.ronda, { respuestas: 8, a_la_primera: 7, corregidas: 0, con_ayuda: 0, precipitadas: 0, mediana_seg: 8.5, seg_con_todo_por_cuenta: 12.8 });
    assert.deepEqual(R.respuestas.por_clase.gestion, { respuestas: 1, a_la_primera: 1, corregidas: 0, con_ayuda: 0, precipitadas: 0, mediana_seg: 28, seg_con_todo_por_cuenta: 32 });
    assert.deepEqual(R.respuestas.por_fase, {
      'parte-a': { respuestas: 9, a_la_primera: 8 },
      'parte-b': { respuestas: 10, a_la_primera: 8 },
      'rato-final': { respuestas: 0, a_la_primera: 0 },
    });
  });

  it('pregunta 1 y el indicador del 60 %: minutos con tarea y su parte del total', () => {
    // Parte A: 13 + 95 + 52 = 160 s de 365 → 0,44.
    assert.deepEqual(R.tiempo_con_tarea.por_fase['parte-a'], { seg: 160, min: 2.67, total_seg: 365, parte: 0.44 });
    // Parte B: 32 + 255 + 50 = 337 s, menos los 10 que pasó de 90 sin tocar nada → 327 s de 1 080 → 0,30.
    assert.deepEqual(R.tiempo_con_tarea.por_fase['parte-b'], { seg: 327, min: 5.45, total_seg: 1080, parte: 0.3 });
    assert.deepEqual(R.tiempo_con_tarea.por_fase['rato-final'], { seg: 0, min: 0, total_seg: 480, parte: 0 });
    // La jornada: 160 + 327 = 487 s de 365 + 1 080 = 1 445 → 0,337. En minutos, 8,12.
    assert.equal(R.tiempo_con_tarea.seg, 487);
    assert.equal(R.tiempo_con_tarea.min, 8.12);
    assert.equal(R.tiempo_con_tarea.total_seg, 1445);
    assert.equal(R.tiempo_con_tarea.parte, 0.34);
  });

  it('pregunta 2: de cada obra, minuto de compra, de inauguración y el de «mirando»', () => {
    const obra = (id) => R.obras.find((o) => o.id === id);
    assert.deepEqual(R.obras.map((o) => o.id), ['panaderia', 'cancela', 'huerto', 'fuente', 'porche', 'pista-pintada']);
    // Panadería: comprada en el 50 (20 s de parte A = 0,33 min); mirando, 0,33 + 2 = 2,33; inaugurada en el 80 (50 s = 0,83).
    assert.deepEqual(obra('panaderia'), {
      id: 'panaderia', fase: 'parte-a', tareas_despues: 3, min_compra: 0.33, min_mirando: 2.33, min_terminada: 0.72, min_inauguracion: 0.83,
      inaugurada_en: 'parte-a', min_adelantados: 1.5, de_donde: { mirando_seg: 10, pensando_seg: 12, chispas_seg: 98 },
    });
    // Cancela: comprada en el 210 (180 s = 3 min); mirando, 3 + 8 = 11; terminada en el 390 (6 min); inaugurada en el 395 (6,08).
    assert.deepEqual(obra('cancela'), {
      id: 'cancela', fase: 'parte-a', tareas_despues: 1, min_compra: 3, min_mirando: 11, min_terminada: 6, min_inauguracion: 6.08,
      inaugurada_en: 'parte-a', min_adelantados: 4.92, de_donde: { mirando_seg: 128, pensando_seg: 52, chispas_seg: 300 },
    });
    // Huerto: comprado en el 490 (80 s de parte B = 1,33 min); mirando, 1,33 + 24 = 25,33: después del timbre.
    // Terminado en el 1090 (680 s = 11,33) e inaugurado en el 1100 (690 s = 11,5). Adelanto: 25,33 − 11,5 = 13,83.
    assert.deepEqual(obra('huerto'), {
      id: 'huerto', fase: 'parte-b', tareas_despues: 3, min_compra: 1.33, min_mirando: 25.33, min_terminada: 11.33, min_inauguracion: 11.5,
      inaugurada_en: 'parte-b', min_adelantados: 13.83, de_donde: { mirando_seg: 313, pensando_seg: 287, chispas_seg: 840 },
    });
    // Fuente: comprada en el 1110 (700 s = 11,67); mirando, 16,67; nadie le echó una mano y se inauguró en el 1420 (16,83).
    assert.deepEqual(obra('fuente'), {
      id: 'fuente', fase: 'parte-b', tareas_despues: 0, min_compra: 11.67, min_mirando: 16.67, min_terminada: 16.67, min_inauguracion: 16.83,
      inaugurada_en: 'parte-b', min_adelantados: -0.16, de_donde: { mirando_seg: 300, pensando_seg: 0, chispas_seg: 0 },
    });
    // Porche: comprado en el 1425 (1 015 s = 16,92); quedó en marcha y se inauguró en el rato final.
    assert.deepEqual(obra('porche'), {
      id: 'porche', fase: 'parte-b', tareas_despues: 0, min_compra: 16.92, min_mirando: 26.92, min_terminada: null, min_inauguracion: null,
      inaugurada_en: 'rato-final', min_adelantados: null, de_donde: null,
    });
    // Pista pintada: comprada en el 1830 (30 s de rato final = 0,5); no se llegó a inaugurar.
    assert.deepEqual(obra('pista-pintada'), {
      id: 'pista-pintada', fase: 'rato-final', tareas_despues: 0, min_compra: 0.5, min_mirando: 25.5, min_terminada: null, min_inauguracion: null,
      inaugurada_en: null, min_adelantados: null, de_donde: null,
    });
  });

  it('pregunta 2: minutos de obra adelantados por cada minuto de tarea', () => {
    // El número de la raya: las tres tareas de la parte B, que son las que empezó por su cuenta.
    // Duran 32 + 255 + 50 = 337 s y en ese rato la obra avanzó 152 + 855 + 170 = 1 177 s. 1 177 / 337 = 3,49.
    // Con todo, las cinco hechas con una obra en marcha: duran 13 + 52 + 32 + 255 + 50 = 402 s
    // y la obra avanzó 110 + 352 + 152 + 855 + 170 = 1 639 s. 1 639 / 402 = 4,08.
    // Los tres clientes de la misión (95 s) no cuentan en ninguno: no había obra.
    assert.deepEqual(R.adelanto, {
      tareas_con_obra: 3, seg_de_tarea: 337, seg_de_obra: 1177, min_de_obra_por_min_de_tarea: 3.49,
      de_la_jornada: { tareas_con_obra: 5, seg_de_tarea: 402, seg_de_obra: 1639, min_de_obra_por_min_de_tarea: 4.08 },
    });
  });

  it('pregunta 2: si la obra termina con la tarea abierta, el resto de la tarea no entra en el divisor', () => {
    // Un turno de 200 s en la parte B. La obra en marcha termina a los 80 s (con las chispas de un
    // acierto): hasta ahí avanzó 500 s. Los 120 s que quedan de turno ya no pueden adelantar nada.
    let r = cambiarDeFase(crearRegistro(CABECERA, 0), 'parte-b', 0);
    r = apuntar(r, 'compra', { id: 'fuente', precio: 40, ladrillos: 85, minutos: 5, podia_tambien: [] }, 10_000);
    r = apuntar(r, 'tarea', { momento: 'empieza', clase: 'turno', lugar: 'panaderia', llego_por: 'bocadillo' }, 20_000);
    r = apuntar(r, 'obra', { id: 'fuente', momento: 'termina', mirando_seg: 10, pensando_seg: 80, chispas_seg: 210 }, 100_000);
    r = apuntar(r, 'cuenta', cuenta('tablas-del-3-4-y-6', 6, 25, { chispas: 2 }), 100_000);
    r = apuntar(r, 'tarea', { momento: 'acaba', cuentas: 5, aciertos: 5, chispas: 10, ladrillos: 50, adelanto_seg: 500 }, 220_000);
    const a = resumir(r).adelanto;
    assert.deepEqual([a.tareas_con_obra, a.seg_de_tarea, a.seg_de_obra, a.min_de_obra_por_min_de_tarea], [1, 80, 500, 6.25]);
    // Quien no hizo ninguna tarea por su cuenta en la parte B no tiene número, aunque lo tuviera de la parte A.
    assert.equal(resumir(sesionFabricada({ hasta: 400 })).adelanto.min_de_obra_por_min_de_tarea, null);
    assert.equal(resumir(sesionFabricada({ hasta: 400 })).adelanto.de_la_jornada.tareas_con_obra, 2);
  });

  it('pregunta 3: tareas empezadas por su cuenta en la parte B', () => {
    // Tres: la cuenta de gestión (panel, en el 500), el turno (bocadillo) y la ronda («Lo siguiente»).
    // Las tres guiadas de la parte A no cuentan. La primera empieza a los 90 s de parte B: minuto 1,5.
    assert.deepEqual(R.tareas_en_b, {
      empezadas: 3, por_su_cuenta: 3,
      por_clase: { turno: 1, ronda: 1, gestion: 1 },
      llego_por: { bocadillo: 1, 'lo-siguiente': 1, panel: 1, tecla: 0 },
      // Con qué las empezó: el turno con la tecla del bocadillo y la cuenta de gestión con el ratón.
      // La ronda no lo trae apuntado (los archivos de antes tampoco): no cuenta en ninguno.
      con: { teclado: 1, raton: 1 },
      // Las dos que fue a buscar al mapa. La ronda se la propuso «Lo siguiente»: va aparte.
      sin_que_se_lo_propongan: 2,
      // Lo que juzga la fila 3: el turno y la ronda, vengan de donde vengan (la de gestión, no).
      turnos_y_rondas: 2,
      primera_en_el_min: 1.5,
    });
  });

  it('pregunta 4: la puerta elegida tras el timbre y los segundos en cada una', () => {
    // Entra en el álbum (60 s), pasa a las operaciones (75 s) y vuelve al álbum hasta el final (155 s).
    assert.deepEqual(R.puertas, { primera: 'album', sitio_de_la_primera: 2, orden: ['album', 'operaciones', 'album'], seg: { album: 215, operaciones: 75 } });
  });

  it('pregunta 5: segundos hasta la primera pulsación en cada enunciado', () => {
    assert.deepEqual(R.enunciados.del_final, [
      { id: 'final-1', palabras: 20, seg: 14, acerto: true },
      { id: 'final-2', palabras: 25, seg: 23.5, acerto: false },
      { id: 'final-3', palabras: 30, seg: 41, acerto: true },
    ]);
    assert.equal(R.enunciados.mas_lento_seg, 41);
    assert.deepEqual(R.enunciados.de_la_puerta, [{ id: 'puerta-1', palabras: 18, seg: 9, acerto: true }]);
  });

  it('pregunta 6: compras hechas con dos o más obras posibles', () => {
    // Parte B: Huerto (podía cuatro más), fuente (podía dos más) y porche (solo eso): 2 de 3.
    assert.equal(R.decisiones.compras, 3);
    assert.equal(R.decisiones.con_dos_o_mas, 2);
    assert.deepEqual(R.decisiones.por_fase, {
      'parte-a': { compras: 2, con_dos_o_mas: 1 }, // la primera tienda: podía la otra
      'parte-b': { compras: 3, con_dos_o_mas: 2 },
      'rato-final': { compras: 1, con_dos_o_mas: 0 },
    });
  });

  it('pregunta 6: en el rato final, acciones por minuto y segundos sin tocar nada', () => {
    // Cinco acciones en ocho minutos: inaugura el porche, recoge la caja de la noche, compra la pista,
    // recoge la caja de la panadería y gasta el farol. Encenderse una luz no es acción suya, y abrir
    // un panel tampoco cuenta: quien espera toqueteando cajas no está haciendo más.
    // Los 40 segundos quieto fueron sin nada que hacer delante: no son «aburrirse» (van aparte).
    assert.deepEqual(R.rato_final, {
      variante: 'sin-cuentas', min: 8, acciones: 5, acciones_por_min: 0.63, seg_sin_tocar: 40,
      seg_sin_tocar_fuera_de_tarea: 40, seg_quieto_con_algo_que_hacer: 0, seg_quieto_sin_nada_que_hacer: 40, seg_quieto_recien_ofrecido: 0,
      seg_sin_tocar_con_cuenta: 0, inauguraciones: 1,
      llave_corta: null, llave_corta_comprada: false, llave_corta_inaugurada: false,
    });
  });

  it('pregunta 6: lo quieto se parte en «con algo que hacer» y «sin nada que hacer»; las láminas de la cinta no cuentan', () => {
    let r = cambiarDeFase(crearRegistro({ ...CABECERA, variante_rato_final: 'sin-cuentas' }, 0), 'rato-final', 0);
    r = apuntar(r, 'quieto', { seg: 50, pantalla: 'mapa', con_algo_que_hacer: false }, 50_000); // esperando una luz del farol
    r = apuntar(r, 'quieto', { seg: 30, pantalla: 'mapa', con_algo_que_hacer: true }, 100_000); // con una caja por recoger
    r = apuntar(r, 'quieto', { seg: 45, pantalla: 'inauguracion', con_algo_que_hacer: true }, 200_000); // mirando la cinta
    r = apuntar(r, 'quieto', { seg: 25, pantalla: 'inaugurada', con_algo_que_hacer: true }, 240_000);
    const f = resumir(r).rato_final;
    assert.deepEqual([f.seg_sin_tocar, f.seg_sin_tocar_fuera_de_tarea, f.seg_quieto_con_algo_que_hacer, f.seg_quieto_sin_nada_que_hacer], [150, 80, 30, 50]);
    // Lo recién ofrecido (salió una luz tras la espera y se pulsó a los dos segundos) va aparte:
    // ni es «con algo que hacer» ni es «sin nada que hacer», y los tres trozos suman lo quieto.
    r = apuntar(r, 'quieto', { seg: 2, pantalla: 'mapa', con_algo_que_hacer: false, recien_ofrecido: true }, 250_000);
    const g = resumir(r).rato_final;
    assert.deepEqual([g.seg_sin_tocar_fuera_de_tarea, g.seg_quieto_con_algo_que_hacer, g.seg_quieto_sin_nada_que_hacer, g.seg_quieto_recien_ofrecido], [82, 30, 50, 2]);
    // Un archivo de antes de apuntarlo (algún trozo sin el campo): no se sabe, y se dice con null.
    r = apuntar(r, 'quieto', { seg: 22, pantalla: 'mapa' }, 300_000);
    const viejo = resumir(r).rato_final;
    assert.deepEqual([viejo.seg_sin_tocar_fuera_de_tarea, viejo.seg_quieto_con_algo_que_hacer, viejo.seg_quieto_sin_nada_que_hacer], [104, null, null]);
  });

  it('el reloj de una fase arranca con el «Seguir» de su lámina: sus minutos se cuentan desde ahí', () => {
    let r = cambiarDeFase(crearRegistro(CABECERA, 0), 'parte-a', 10_000);
    r = apuntar(r, 'timbre', { por: 'guion' }, 100_000);
    r = cambiarDeFase(r, 'parte-b', 110_000);
    r = apuntar(r, 'recoge', { que: 'caja-de-la-noche', ladrillos: 50 }, 150_000); // en la lámina de entrada
    assert.throws(() => cambiarDeFase(r, 'puertas', 170_000, { arranca: true }), /estando en «parte-b»/);
    r = cambiarDeFase(r, 'parte-b', 170_000, { arranca: true }); // un minuto leyendo «Tres semanas después»
    r = apuntar(r, 'compra', { id: 'huerto', precio: 240, ladrillos: 280, minutos: 24, podia_tambien: [] }, 230_000);
    r = apuntar(r, 'timbre', { por: 'campana' }, 170_000 + 18 * 60_000);
    const resumen = resumir(r);
    assert.equal(resumen.seg_por_fase['parte-b'], 18 * 60, 'la parte B cuenta el rato de la lámina');
    assert.equal(resumen.obras[0].min_compra, 1, 'el minuto de la compra se cuenta desde el «Seguir»');
    assert.deepEqual(r.sucesos.filter((s) => s.tipo === 'fase').map((s) => [s.a, s.fase, s.arranca ?? false]), [['entrada', 'entrada', false], ['parte-a', 'parte-a', false], ['parte-b', 'parte-b', false], ['parte-b', 'parte-b', true]]);
    assert.deepEqual(comprobarArchivo(JSON.parse(textoDelArchivo(r))), []);
  });

  it('pregunta 6: pensar una cuenta no es estar quieto: lo quieto con una tarea delante va aparte', () => {
    // Rato final con cuentas: 30 s parado en el mapa, 25 + 35 s pensando dos cuentas, 22 s en la
    // lámina de entrada (leyendo) y 21 s esperando en la del timbre. Para comparar con el otro
    // grupo solo vale lo del mapa: 30 s.
    let r = cambiarDeFase(crearRegistro({ ...CABECERA, variante_rato_final: 'con-cuentas' }, 0), 'rato-final', 0);
    r = apuntar(r, 'quieto', { seg: 22, pantalla: 'entrada-final' }, 22_000);
    r = apuntar(r, 'quieto', { seg: 30, pantalla: 'mapa' }, 60_000);
    r = apuntar(r, 'tarea', { momento: 'empieza', clase: 'turno', lugar: 'panaderia', llego_por: 'bocadillo' }, 70_000);
    r = apuntar(r, 'quieto', { seg: 25, pantalla: 'tarea' }, 95_000);
    r = apuntar(r, 'cuenta', cuenta('tablas-del-3-4-y-6', 26, 27, { chispas: 2 }), 97_000);
    r = apuntar(r, 'quieto', { seg: 35, pantalla: 'tarea' }, 135_000);
    r = apuntar(r, 'cuenta', cuenta('tablas-del-3-4-y-6', 36, 38, { chispas: 2 }), 137_000);
    r = apuntar(r, 'tarea', { momento: 'acaba', cuentas: 2, aciertos: 2, chispas: 4, ladrillos: 20, adelanto_seg: null }, 140_000);
    r = apuntar(r, 'timbre', { por: 'campana' }, 480_000);
    r = apuntar(r, 'quieto', { seg: 21, pantalla: 'timbre-final' }, 501_000);
    const f = resumir(r).rato_final;
    assert.deepEqual([f.seg_sin_tocar, f.seg_sin_tocar_fuera_de_tarea, f.seg_sin_tocar_con_cuenta], [133, 30, 60]);
  });

  it('pregunta 7: monedas, con clic y con arrastre', () => {
    assert.deepEqual(R.monedas, {
      clic: { veces: 2, saltadas: 0, seg: 24, seg_por_cantidad: 12, seg_de_la_segunda: 10, mediana_seg: 12, quitadas: 1, fuera: 0, correcciones: 1 }, //      14 + 10 s
      arrastre: { veces: 2, saltadas: 0, seg: 48, seg_por_cantidad: 24, seg_de_la_segunda: 22, mediana_seg: 24, quitadas: 2, fuera: 4, correcciones: 6 }, //  26 + 22 s
    });
  });

  it('pregunta 7: una cantidad saltada queda apuntada y no entra en los segundos de las juntadas', () => {
    let r = cambiarDeFase(crearRegistro(CABECERA, 0), 'monedas', 0);
    r = apuntar(r, 'monedas', { manera: 'arrastre', cantidad: 135, ms: 95000, quitadas: 3, fuera: 5, saltada: true }, 95_000);
    r = apuntar(r, 'monedas', { manera: 'arrastre', cantidad: 90, ms: 20000, quitadas: 0, fuera: 1 }, 120_000);
    const m = resumir(r).monedas.arrastre;
    assert.deepEqual([m.veces, m.saltadas, m.seg, m.seg_por_cantidad, m.seg_de_la_segunda, m.fuera], [1, 1, 20, 20, null, 1]);
    assert.deepEqual(comprobarArchivo(JSON.parse(textoDelArchivo(r))), []);
  });

  it('los objetivos del concepto: primer acierto y primera inauguración de la parte A, en segundos', () => {
    // «Empezar» en el 30; primer acierto en el 72 y primera cinta en el 80.
    assert.deepEqual(R.parte_a, { primer_acierto_seg: 42, primera_inauguracion_seg: 50 });
  });

  it('lo demás que enseña la pantalla de datos: inauguraciones, timbres, cortes y pestaña oculta', () => {
    assert.deepEqual(R.inauguraciones, { 'parte-a': 2, 'parte-b': 2, 'rato-final': 1 });
    assert.deepEqual(R.timbres, [
      { fase: 'parte-a', por: 'guion', min: 6.08 },
      { fase: 'parte-b', por: 'campana', min: 18 },
      { fase: 'rato-final', por: 'campana', min: 8 },
    ]);
    assert.equal(R.cortes, 1);
    assert.equal(R.seg_con_la_pestana_oculta, 560); // un minuto con la pestaña oculta y 500 s de reinicio
    assert.equal(R.fallos, 0);
    assert.equal(R.puesto, 4);
    assert.equal(R.fecha, '2027-01-28');
  });

  it('el indicador que se queda para siempre: segundos con tarea y número de respuestas', () => {
    assert.deepEqual(indicador(sesionFabricada()), { seg_con_tarea: 487, respuestas: 19 });
  });

  it('una sesión que se queda a medias también da sus números, con null donde no llegó', () => {
    const aMedias = resumir(sesionFabricada({ hasta: 600 })); // se va la luz a mitad del turno de la parte B
    assert.equal(aMedias.seg_por_fase['parte-b'], 180); // del 410 al último suceso, en el 590
    assert.equal(aMedias.respuestas.respuestas, 11); // las 9 de la parte A, la de gestión y una del turno
    assert.equal(aMedias.tareas_en_b.por_su_cuenta, 2);
    // El turno que quedó abierto cuenta hasta su última cuenta: del 560 al 590.
    assert.equal(aMedias.tiempo_con_tarea.por_fase['parte-b'].seg, 32 + 30);
    assert.equal(aMedias.puertas.primera, null);
    assert.deepEqual(aMedias.enunciados.del_final, []);
    assert.equal(aMedias.enunciados.mas_lento_seg, null);
    assert.equal(aMedias.rato_final.acciones_por_min, null);
    assert.equal(aMedias.monedas.clic.mediana_seg, null);
    assert.equal(aMedias.obras.find((o) => o.id === 'huerto').min_inauguracion, null);
    const vacio = resumir(crearRegistro(CABECERA, 0));
    assert.equal(vacio.respuestas.respuestas, 0);
    assert.equal(vacio.respuestas.mediana_seg, null);
    assert.equal(vacio.tiempo_con_tarea.parte, null);
    assert.equal(vacio.parte_a.primer_acierto_seg, null);
    assert.equal(vacio.adelanto.min_de_obra_por_min_de_tarea, null);
  });
});

// =============================================================================================
describe('5. El tiempo del registro', () => {
  it('la hora se pasa desde fuera: sin ella no apunta nada', () => {
    const r = crearRegistro(CABECERA, 0);
    assert.throws(() => crearRegistro(CABECERA), /milisegundos/);
    assert.throws(() => apuntar(r, 'pantalla', { pantalla: 'mapa' }), /milisegundos/);
    assert.throws(() => apuntar(r, 'pantalla', { pantalla: 'mapa' }, '12:00'), /milisegundos/);
    assert.throws(() => retomar(r, NaN), /milisegundos/);
  });

  it('el tiempo con la pestaña oculta no cuenta', () => {
    let r = crearRegistro(CABECERA, 5000);
    r = apuntar(r, 'pantalla', { pantalla: 'mapa' }, 15000); // segundo 10
    r = apuntar(r, 'pestana', { oculta: true }, 20000); // segundo 15
    r = apuntar(r, 'pestana', { oculta: false }, 320000); // cinco minutos fuera
    r = apuntar(r, 'pantalla', { pantalla: 'tarea' }, 325000); // cinco segundos después de volver
    assert.deepEqual(r.sucesos.slice(1).map((s) => s.t), [10, 15, 15, 20]);
    assert.equal(r.sucesos[3].seg_fuera, 300);
  });

  it('un corte tampoco cuenta: al retomar, el siguiente suceso cae justo después del último', () => {
    let r = crearRegistro(CABECERA, 0);
    r = cambiarDeFase(r, 'parte-b', 10000);
    r = apuntar(r, 'pantalla', { pantalla: 'mapa' }, 40000); // segundo 40
    const guardado = JSON.stringify(r); // lo que queda en la memoria del navegador
    let vuelto = retomar(JSON.parse(guardado), 7_200_000); // dos horas después
    assert.equal(vuelto.cabecera.cortes, 1);
    assert.deepEqual(vuelto.sucesos.at(-1), { t: 40, tipo: 'pestana', fase: 'parte-b', oculta: false, corte: true, seg_fuera: 7160 });
    vuelto = apuntar(vuelto, 'pantalla', { pantalla: 'mapa' }, 7_203_000);
    assert.equal(vuelto.sucesos.at(-1).t, 43);
    assert.equal(vuelto.sucesos.at(-1).fase, 'parte-b', 'la fase se conserva');
    vuelto = retomar(vuelto, 7_300_000);
    assert.equal(vuelto.cabecera.cortes, 2);
  });

  it('si el corte pilla una tarea a medias, al retomar la tarea sigue abierta y sus segundos no cuentan el hueco', () => {
    let r = cambiarDeFase(crearRegistro(CABECERA, 0), 'parte-b', 0);
    r = apuntar(r, 'tarea', { momento: 'empieza', clase: 'turno', lugar: 'panaderia', llego_por: 'bocadillo' }, 10000);
    r = apuntar(r, 'cuenta', cuenta('tablas-del-3-4-y-6', 3, 20), 35000);
    // Si nadie vuelve, la tarea cortada cuenta hasta su última cuenta: del 10 al 35.
    assert.equal(resumir(r).tiempo_con_tarea.por_fase['parte-b'].seg, 25);
    r = retomar(JSON.parse(JSON.stringify(r)), 900000);
    // Al volver sigue siendo la misma tarea: no se puede empezar otra encima.
    assert.throws(() => apuntar(r, 'tarea', { momento: 'empieza', clase: 'turno', lugar: 'panaderia', llego_por: 'bocadillo' }, 905000), /sin acabar la anterior/);
    r = apuntar(r, 'cuenta', cuenta('tablas-del-3-4-y-6', 4, 12), 912000);
    r = apuntar(r, 'tarea', { momento: 'acaba', cuentas: 2, aciertos: 2, chispas: 4, ladrillos: 20, adelanto_seg: null }, 915000);
    const R = resumir(r);
    assert.equal(R.tareas_en_b.empezadas, 1);
    assert.equal(R.cortes, 1);
    assert.equal(R.tiempo_con_tarea.por_fase['parte-b'].seg, 40, 'del 10 al 35 y quince segundos más después del corte: el hueco no cuenta');
  });

  it('si el corte pilla una puerta abierta, la puerta se cierra con los segundos que llevaba', () => {
    let r = cambiarDeFase(crearRegistro(CABECERA, 0), 'puertas', 0);
    r = apuntar(r, 'puerta', { puerta: 'operaciones', momento: 'entra', sitio: 2 }, 5000);
    r = apuntar(r, 'enunciado', { id: 'puerta-1', palabras: 18, ms_primera_pulsacion: 9000, acerto: true }, 28_000);
    r = retomar(JSON.parse(JSON.stringify(r)), 500_000);
    assert.equal(r.estado.puerta, null);
    assert.deepEqual(r.sucesos.filter((x) => x.tipo === 'puerta').map((x) => [x.momento, x.seg ?? null]), [['entra', null], ['sale', 23]]);
    r = apuntar(r, 'puerta', { puerta: 'operaciones', momento: 'entra', sitio: 2 }, 505_000);
    r = apuntar(r, 'puerta', { puerta: 'operaciones', momento: 'sale' }, 525_000);
    assert.equal(resumir(r).puertas.seg.operaciones, 43, 'los 23 de antes del corte y los 20 de después');
    assert.deepEqual(comprobarArchivo(JSON.parse(textoDelArchivo(r))), []);
  });

  it('el identificador de sesión va en la cabecera y en el nombre del archivo, y no admite más que seis letras o cifras', () => {
    const r = crearRegistro({ ...CABECERA, sesion: 'k3x9qd' }, 0);
    assert.equal(r.cabecera.sesion, 'k3x9qd');
    assert.equal(nombreDelArchivo(r), 'matemopolis-piloto-P04-2027-01-28-k3x9qd.json');
    assert.equal(resumir(r).sesion, 'k3x9qd');
    for (const mala of ['Lucía G', 'lucia-garcia', 'ABCDEF', 'abc', 'abcdefg', 7]) assert.throws(() => crearRegistro({ ...CABECERA, sesion: mala }, 0), /seis letras/);
    assert.deepEqual(comprobarArchivo(JSON.parse(textoDelArchivo(r))), []);
  });

  it('si alguien atrasa el reloj del ordenador, el registro no va hacia atrás', () => {
    let r = crearRegistro(CABECERA, 1_000_000);
    r = apuntar(r, 'pantalla', { pantalla: 'mapa' }, 1_060_000); // segundo 60
    r = apuntar(r, 'pantalla', { pantalla: 'tarea' }, 1_060_000 - 3_600_000); // una hora atrás
    r = apuntar(r, 'pantalla', { pantalla: 'mapa' }, 1_060_000 - 3_600_000 + 5000);
    assert.deepEqual(r.sucesos.slice(1).map((s) => s.t), [60, 60, 65]);
  });

  it('guardar el registro como texto en mitad de la sesión y volver a leerlo no cambia nada', () => {
    const seguido = sesionFabricada();
    for (const cuando of [1, 7, 23, 40, 55]) {
      const conGuardado = sesionFabricada({ guardarYCargarEn: cuando });
      assert.deepEqual(conGuardado, seguido, `guardando después del suceso ${cuando}`);
    }
  });

  it('no cambia el registro que recibe: devuelve uno nuevo', () => {
    const helado = (x) => { if (x && typeof x === 'object') { Object.values(x).forEach(helado); Object.freeze(x); } return x; };
    const antes = helado(cambiarDeFase(crearRegistro(CABECERA, 0), 'parte-a', 1000));
    const copia = JSON.parse(JSON.stringify(antes));
    let despues = apuntar(antes, 'tarea', { momento: 'empieza', clase: 'ronda', lugar: 'obra', llego_por: 'guiado' }, 2000);
    despues = helado(despues);
    apuntar(despues, 'cuenta', cuenta('sumar-y-restar-de-cabeza-hasta-100', 1, 4), 6000);
    apuntar(despues, 'pestana', { oculta: true }, 6000);
    retomar(despues, 9000);
    ponerVariante(despues, 'con-cuentas');
    assert.deepEqual(antes, copia);
    assert.equal(antes.sucesos.length, 2);
    assert.equal(despues.sucesos.length, 3);
  });

  it('un robot rellena un registro de 300 sucesos en milésimas, con el reloj de prueba', () => {
    const reloj = relojDePrueba(0);
    const antes = process.hrtime.bigint();
    let r = cambiarDeFase(crearRegistro(CABECERA, reloj.ahoraMs()), 'parte-b', reloj.ahoraMs());
    for (let turno = 0; turno < 50; turno++) {
      reloj.avanzar(20000);
      r = apuntar(r, 'tarea', { momento: 'empieza', clase: 'turno', lugar: 'panaderia', llego_por: 'bocadillo' }, reloj.ahoraMs());
      for (let i = 0; i < 4; i++) {
        reloj.avanzar(30000);
        r = apuntar(r, 'cuenta', cuenta('tablas-del-3-4-y-6', 4, 26, { chispas: 2 }), reloj.ahoraMs());
      }
      r = apuntar(r, 'tarea', { momento: 'acaba', cuentas: 4, aciertos: 4, chispas: 8, ladrillos: 40, adelanto_seg: 600 }, reloj.ahoraMs());
    }
    const R = resumir(r);
    const milesimas = Number(process.hrtime.bigint() - antes) / 1e6;
    assert.equal(r.sucesos.length, 2 + 50 * 6);
    assert.equal(R.respuestas.respuestas, 200);
    assert.equal(R.tareas_en_b.por_su_cuenta, 50);
    assert.equal(R.adelanto.min_de_obra_por_min_de_tarea, 5); // 600 s de obra por cada 120 s de tarea
    assert.ok(milesimas < 500, `ha tardado ${milesimas.toFixed(1)} milésimas`);
  });
});

// =============================================================================================
describe('6. Lo que el registro no deja pasar', () => {
  const enB = () => cambiarDeFase(crearRegistro(CABECERA, 0), 'parte-b', 1000);

  it('una cuenta fuera de una tarea, una tarea dentro de otra o una que acaba sin empezar', () => {
    assert.throws(() => apuntar(enB(), 'cuenta', cuenta('tablas-del-3-4-y-6', 3, 10), 5000), /fuera de una tarea/);
    assert.throws(() => apuntar(enB(), 'tarea', { momento: 'acaba', cuentas: 0, aciertos: 0, chispas: 0, ladrillos: 0 }, 5000), /no había empezado/);
    const conTarea = apuntar(enB(), 'tarea', { momento: 'empieza', clase: 'turno', lugar: 'huerto', llego_por: 'bocadillo' }, 5000);
    assert.throws(() => apuntar(conTarea, 'tarea', { momento: 'empieza', clase: 'ronda', lugar: 'obra', llego_por: 'bocadillo' }, 6000), /sin acabar la anterior/);
    assert.throws(() => apuntar(enB(), 'tarea', { momento: 'empieza', clase: 'turno', lugar: 'huerto' }, 5000), /hace falta «llego_por»/);
    assert.throws(() => apuntar(conTarea, 'tarea', { momento: 'acaba', cuentas: 5 }, 9000), /hace falta «aciertos»/);
  });

  it('campos que faltan o que no son de su tipo', () => {
    assert.throws(() => apuntar(enB(), 'compra', { id: 'huerto', precio: 240, ladrillos: 280, minutos: 24 }, 5000), /le falta el campo «podia_tambien»/);
    assert.throws(() => apuntar(enB(), 'compra', { id: 'huerto', precio: '240', ladrillos: 280, minutos: 24, podia_tambien: [] }, 5000), /«precio» tiene que ser un número entero/);
    assert.throws(() => apuntar(enB(), 'timbre', { por: 'el maestro' }, 5000), /uno de: campana, boton, guion/);
    assert.throws(() => apuntar(enB(), 'tarea', { momento: 'empieza', clase: 'pedido', lugar: 'tablon', llego_por: 'bocadillo' }, 5000), /uno de: turno, ronda, gestion/);
    assert.throws(() => apuntar(enB(), 'fase', { a: 'recreo' }, 5000), /uno de: entrada/);
    assert.throws(() => apuntar(enB(), 'quieto', { seg: -3, pantalla: 'mapa' }, 5000), /de 0 en adelante/);
    assert.throws(() => apuntar(enB(), 'pantalla', 'mapa', 5000), /en un objeto/);
    assert.throws(() => ponerVariante(enB(), 'con trampas'), /variante/);
    assert.throws(() => apuntar(enB(), 'puerta', { puerta: 'album', momento: 'sale' }, 5000), /sin haber entrado/);
  });

  it('la pantalla usa apuntarConRed: un suceso mal hecho no rompe la sesión y queda apuntado como fallo', () => {
    const antes = enB();
    const despues = apuntarConRed(antes, 'cuenta', cuenta('tablas-del-3-4-y-6', 3, 10), 5000);
    assert.equal(despues.sucesos.length, antes.sucesos.length + 1);
    assert.equal(despues.sucesos.at(-1).tipo, 'fallo');
    assert.match(despues.sucesos.at(-1).mensaje, /^registro: Se ha apuntado una cuenta fuera de una tarea/);
    assert.equal(resumir(despues).fallos, 1);
    // Y si viene bien, hace lo mismo que apuntar().
    assert.deepEqual(apuntarConRed(antes, 'pantalla', { pantalla: 'mapa' }, 5000), apuntar(antes, 'pantalla', { pantalla: 'mapa' }, 5000));
    // Ni siquiera una hora rota lo rompe: devuelve el registro como estaba.
    assert.equal(apuntarConRed(antes, 'pantalla', { pantalla: 'mapa' }, undefined), antes);
  });
});
