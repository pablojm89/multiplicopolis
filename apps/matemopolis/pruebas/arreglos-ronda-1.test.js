// Pruebas de lo que arregló la primera ronda de probadores del prototipo (entrega 0).
//
// Cada bloque es un fallo que cuatro probadores encontraron jugando y que ninguna prueba cazaba.
// Aquí queda la prueba que lo habría cazado:
//   1. el juego lleva solo a las piezas de medida (puertas, enunciados, monedas) y no tiene relleno;
//   2. el borrado de verdad no deja ninguna clave del prototipo en el navegador;
//   3. con el juego abierto en dos pestañas, la segunda se entera;
//   4. «Enséñame uno» nunca enseña resuelta la cuenta que hay delante;
//   5. la revancha y el cliente gemelo nunca repiten una cuenta ya vista en la tarea;
//   6. con dos casillas, Intro en la primera pasa a la segunda;
//   7. el dibujo de llenar ocupa lo mismo con la forma quieta que suelta;
//   8. el botón del timbre lo decide el hilo, no la pantalla.
// Lo demás (la respuesta precipitada, la cinta antes del timbre, retomar con una tarea a medias,
// el problema pequeño del reparto, lo quieto fuera de una tarea, las sesiones cortadas…) está en
// la prueba de su pieza: prototipo, registro, analizar-piloto y los generadores.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { crearHilo, GENERADORES } from '../sim/jornada.js';
import { crearReglaFija } from '../prototipo/escalones.js';
import * as teclear from '../actividades/respuestas/teclear-numero.js';
import { dibujarBandejas } from '../actividades/visuales/bandejas.js';
import { crearPantalla } from './apoyo/pantalla-de-mentira.js';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const leer = (ruta) => fs.readFileSync(path.join(RAIZ, ruta), 'utf8');
const datos = (nombre) => JSON.parse(leer(`datos/${nombre}`));
const PROTO = datos('prototipo.json');
const HILO = crearHilo({ economia: datos('economia.json'), prototipo: PROTO, textos: datos('textos-calle-1.json'), regla: crearReglaFija(PROTO.escalones) });
const sinComentarios = (texto) => texto.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

// =============================================================================================
describe('1. El juego lleva solo a las piezas de medida, y no tiene pantallas de relleno', () => {
  const arranque = leer('prototipo/ui/arranque.js');
  const laminas = leer('prototipo/ui/laminas.js');
  const archivosDePantalla = fs.readdirSync(path.join(RAIZ, 'prototipo/ui')).filter((n) => n.endsWith('.js'));

  it('ninguna pantalla del juego dice «a medio montar» ni «aquí irán»: ni el texto ni su clave', () => {
    for (const nombre of archivosDePantalla) {
      const texto = leer(`prototipo/ui/${nombre}`);
      for (const relleno of ['ui.puertas.pendiente', 'ui.enunciados.pendiente', 'a medio montar', 'Aquí irán']) {
        assert.ok(!texto.includes(relleno), `prototipo/ui/${nombre} todavía lleva «${relleno}»`);
      }
    }
  });

  it('las láminas del juego ya no pintan sus propias puertas ni sus propios enunciados', () => {
    const programa = sinComentarios(laminas);
    assert.doesNotMatch(programa, /function puertas\b|function enunciados\b/);
    assert.doesNotMatch(programa, /^\s*(puertas|enunciados),?\s*$/m, 'LAMINAS todavía ofrece una lámina de relleno');
  });

  it('el arranque navega a las tres páginas, que existen, y deja apuntado que la página se va', () => {
    for (const pagina of ['puertas.html', 'enunciados.html', 'monedas.html']) {
      assert.ok(arranque.includes(`'${pagina}'`), `el arranque no nombra ${pagina}`);
      assert.ok(fs.existsSync(path.join(RAIZ, 'prototipo', pagina)), `no existe prototipo/${pagina}`);
    }
    const programa = sinComentarios(arranque);
    assert.match(programa, /window\.location\.assign\(/, 'el arranque no cambia de página');
    assert.match(programa, /tipo: 'pestana', oculta: true/, 'al irse no apunta «la pestaña se oculta»: la página siguiente lo tomaría por un corte');
    // Tras el timbre de la parte B, a las puertas; con la fase en «enunciados» o «monedas», a su página.
    assert.match(programa, /v\.fase === 'puertas'\) return ui\.visto\['timbre-b'\] && !v\.puede\.empezar_fase \? 'ir-a-puertas' : 'timbre-b'/);
    assert.match(programa, /v\.fase === 'enunciados'\) return 'ir-a-enunciados'/);
    assert.match(programa, /v\.fase === 'monedas'\) return 'ir-a-monedas'/);
    // Tras el timbre del rato final, a los tres enunciados (que mandan antes a las monedas si toca).
    assert.match(sinComentarios(laminas), /'timbre-final': timbreConResumen\(\['parte-a', 'parte-b', 'rato-final'\], [^\n]*\(ctx\) => ctx\.irA\('enunciados\.html'\)\)/);
  });

  it('volver de una pieza de medida no es un corte: se reconoce por la marca que deja la página que se va, no por el tiempo', () => {
    // Antes se decidía con cinco segundos: en un ordenador lento, volver de las puertas se tomaba
    // por un corte (salía «Seguimos donde lo dejaste», que no sigue con Intro, y se apuntaba un corte).
    const programa = sinComentarios(arranque);
    assert.match(programa, /app\.ui\.cambio_de_pagina = true;\s*guardar\(\);\s*app\.saliendo = true;/, 'al irse no deja dicho que cambia de página');
    assert.match(programa, /const margen = guardada\.ui\?\.cambio_de_pagina === true \? CAMBIO_DE_PAGINA_MS : CORTE_MS;\s*return guardada\.sesion\.oculta === true && hueco >= 0 && hueco <= margen;/);
    assert.match(programa, /if \(vieneDeOtraPagina\(guardada\)\) seguirTrasCambiarDePagina\(guardada\)/);
    // Sin la marca, solo vale recargar en el acto (cinco segundos); con ella, el margen es largo.
    assert.equal(Number(/const CORTE_MS = (\d+);/.exec(programa)[1]), 5000);
    const conMarca = Number(/const CAMBIO_DE_PAGINA_MS = (\d+);/.exec(programa)[1]);
    assert.ok(conMarca >= 30000, `con la marca, el margen puede ser largo y es de ${conMarca} ms`);
    // Las páginas de medida hacen lo mismo al volver al juego, y la marca se quita al llegar.
    const medida = sinComentarios(leer('prototipo/medida/sesion.js'));
    assert.match(medida, /m\.ui\.cambio_de_pagina = true;\s*guardar\(\);\s*window\.location\.assign\(direccion\);/);
    assert.match(medida, /m\.ui\.cambio_de_pagina === true \? CAMBIO_DE_PAGINA_MS : CORTE_MS/);
    assert.match(medida, /m\.ui\.cambio_de_pagina = false;/);
    assert.match(programa, /cambio_de_pagina: false/);
  });

  it('el guion que juega en el navegador da pega si ve relleno o si el archivo no trae las piezas de medida', () => {
    const jugar = leer('prototipo/herramientas/jugar.js');
    assert.match(jugar, /'a medio montar', 'Aquí irán'/);
    assert.match(jugar, /El archivo no trae la primera puerta elegida/);
    assert.match(jugar, /enunciados del final y tenían que ser 3/);
    assert.match(jugar, /puertas\\\.html/);
    assert.match(jugar, /enunciados\\\.html/);
  });

  it('por el hilo: a «terminar» solo se llega desde los enunciados, y con los tres dentro el archivo los trae', () => {
    let ahora = 1_000_000;
    let s = HILO.nueva({ puesto: 3, semilla: 5, fecha: '2027-01-28', ahoraMs: ahora, sesion_id: 'abc234' });
    const hacer = (accion, seg = 1) => { ahora += seg * 1000; const r = HILO.aplicar(s, accion, ahora); s = r.sesion; return r; };
    for (let i = 0; i < 80 && (s.fase === 'entrada' || s.fase === 'parte-a'); i += 1) {
      const e = HILO.vista(s).paso.espera;
      if (e.accion === 'pulsar') hacer({ tipo: 'pulsar', boton: e.boton });
      else if (e.accion === 'comprar') hacer({ tipo: 'comprar', obra: e.una_de ? 'papeleria' : e.obra });
      else if (e.accion === 'tarea') { hacer({ tipo: 'empezar-tarea' }); while (s.tarea) hacer({ tipo: 'responder', respuesta: HILO.vista(s).tarea.cuenta.solucion }, 4); }
      else if (e.accion === 'inaugurar') hacer({ tipo: 'inaugurar', obra: HILO.vista(s).puede.inaugurar[0] });
      else if (e.accion === 'elegir') hacer({ tipo: 'elegir', lista: e.lista, valor: e.lista === 'figuritas' ? 2 : 1 });
      else hacer({ tipo: 'tic' }, 10);
    }
    assert.equal(s.fase, 'parte-b');
    assert.equal(hacer({ tipo: 'empezar-fase' }).ok, true); // el «Seguir» de «Tres semanas después»
    for (let i = 0; i < 40 && s.fase === 'parte-b'; i += 1) hacer({ tipo: 'tic' }, 60);
    assert.equal(s.fase, 'puertas');
    assert.equal(hacer({ tipo: 'empezar-fase' }).ok, true); // el «Seguir» del resumen del timbre
    hacer({ tipo: 'apuntar', suceso: 'puerta', campos: { puerta: 'operaciones', momento: 'entra', sitio: 1 } });
    for (let i = 0; i < 10 && s.fase === 'puertas'; i += 1) hacer({ tipo: 'tic' }, 60);
    assert.equal(s.fase, 'rato-final');
    assert.equal(hacer({ tipo: 'empezar-fase' }).ok, true); // el «Seguir» de la entrada al rato final
    for (let i = 0; i < 20 && HILO.vista(s).barra.campana?.abierta; i += 1) hacer({ tipo: 'tic' }, 60);
    assert.equal(hacer({ tipo: 'pasar-de-fase', a: 'terminar' }).ok, false, 'del rato final no se salta a «terminar»');
    assert.equal(hacer({ tipo: 'pasar-de-fase' }).ok, true);
    assert.equal(s.fase, 'enunciados');
    for (const palabras of [20, 25, 30]) hacer({ tipo: 'apuntar', suceso: 'enunciado', campos: { id: `e-${palabras}`, palabras, ms_primera_pulsacion: 9000, acerto: true } }, 10);
    assert.equal(hacer({ tipo: 'pasar-de-fase' }).ok, true);
    assert.equal(s.fase, 'terminar');
    const resumen = HILO.vista(s) && JSON.parse(JSON.stringify(s.registro));
    assert.equal(resumen.cabecera.sesion, 'abc234');
    assert.equal(s.registro.sucesos.filter((x) => x.tipo === 'enunciado' && x.fase === 'enunciados').length, 3);
  });
});

// =============================================================================================
describe('2. El borrado de verdad no deja nada del prototipo en el navegador', () => {
  // Una memoria de navegador de mentira, con lo que usa guardado.js (también «length» y «key»).
  function memoriaDeMentira(inicial = {}) {
    const cosas = new Map(Object.entries(inicial));
    return {
      get length() { return cosas.size; },
      key: (i) => [...cosas.keys()][i] ?? null,
      getItem: (k) => (cosas.has(k) ? cosas.get(k) : null),
      setItem: (k, v) => { cosas.set(k, String(v)); },
      removeItem: (k) => { cosas.delete(k); },
      cosas,
    };
  }
  async function conMemoria(memoria, hacer) {
    const antes = globalThis.window;
    globalThis.window = { get localStorage() { if (memoria === null) throw new Error('cerrada'); return memoria; } };
    try {
      return await hacer(await import('../prototipo/ui/guardado.js'));
    } finally {
      if (antes === undefined) delete globalThis.window; else globalThis.window = antes;
    }
  }
  const sesion = { puesto: 7, fase: 'terminar', registro: { cabecera: { puesto: 7, fecha: '2027-01-28' }, sucesos: [{ t: 0, tipo: 'fase', fase: 'entrada', a: 'entrada' }] } };

  it('«Empezar otra» aparta la partida (sigue ahí); «Borrar del todo» quita la sesión y la apartada, y deja las marcas del maestro', async () => {
    const m = memoriaDeMentira({ 'otra-cosa-del-navegador': 'no se toca', 'multiplicopolis-partida': 'tampoco' });
    await conMemoria(m, (g) => {
      assert.equal(g.guardar(sesion, { terminado: true }), true);
      m.setItem('matemopolis-p0-monedas', 'si');
      g.apartar();
      assert.deepEqual(g.clavesGuardadas().sort(), ['matemopolis-p0-anterior', 'matemopolis-p0-monedas'], 'apartar no borra: cambia la partida de sitio');
      assert.equal(g.leer(g.CLAVE_ANTERIOR).sesion.puesto, 7);
      // Otra partida encima, y ahora sí: borrar del todo.
      g.guardar({ ...sesion, puesto: 3 }, {});
      assert.equal(g.clavesGuardadas().length, 3);
      assert.equal(g.borrarTodo(), true);
      // No queda nada de ninguna sesión. La marca del cajón de monedas NO es de ninguna sesión: es
      // un ajuste del ordenador que pone el maestro, y se queda (si un ensayo con «Borrar del todo»
      // se la llevara, el día del piloto nadie haría el cajón y la pregunta 7 se quedaría sin datos).
      assert.deepEqual(g.clavesGuardadas(), ['matemopolis-p0-monedas'], 'queda algo de una sesión, o se ha ido la marca del maestro');
      assert.equal(g.leer(), null);
      assert.equal(g.leer(g.CLAVE_ANTERIOR), null);
      assert.equal(g.leerMarca(g.MARCA_DE_MONEDAS), true);
      // Las marcas se ponen y se quitan aparte, y solo esas dos.
      assert.equal(g.ponerMarca(g.MARCA_SIN_DESCARGA, true), true);
      assert.equal(g.leerMarca(g.MARCA_SIN_DESCARGA), true);
      assert.equal(g.ponerMarca('matemopolis-p0-sesion', true), false, 'una marca no puede pisar la sesión');
      assert.equal(g.borrarTodo(), true);
      assert.deepEqual(g.clavesGuardadas().sort(), ['matemopolis-p0-monedas', 'matemopolis-p0-sin-descarga']);
      assert.equal(g.ponerMarca(g.MARCA_DE_MONEDAS, false), true);
      assert.equal(g.ponerMarca(g.MARCA_SIN_DESCARGA, false), true);
      // Lo que no es del prototipo no se toca.
      assert.deepEqual([...m.cosas.keys()].sort(), ['multiplicopolis-partida', 'otra-cosa-del-navegador']);
      for (const clave of [g.CLAVE, g.CLAVE_ANTERIOR]) assert.ok(clave.startsWith(g.PREFIJO));
    });
  });

  it('«No es mi puesto» quita la sesión sin apartarla; y con la memoria cerrada nada se rompe', async () => {
    const m = memoriaDeMentira();
    await conMemoria(m, (g) => {
      g.guardar(sesion, {});
      g.quitar();
      assert.deepEqual(g.clavesGuardadas(), []);
    });
    await conMemoria(null, (g) => {
      assert.equal(g.borrarTodo(), false);
      assert.deepEqual(g.clavesGuardadas(), []);
      assert.doesNotThrow(() => g.quitar());
    });
  });

  it('la pantalla llama a las cosas por su nombre: «Empezar otra» no dice «borrar», y hay un «Borrar del todo»', async () => {
    const { ROTULOS_DE_DATOS: R } = await import('../prototipo/ui/textos.js');
    assert.doesNotMatch(R.nueva, /borr/i);
    assert.match(R.nueva, /se guarda aparte/);
    assert.doesNotMatch(R.nueva_seguro, /No se puede deshacer/);
    assert.match(R.borrar, /Borrar del todo/);
    const datosJs = sinComentarios(leer('prototipo/ui/pantalla-datos.js'));
    assert.match(datosJs, /ctx\.borrarDelTodo\(\)/);
    assert.match(datosJs, /ctx\.empezarOtra\(\)/);
    const arranque = sinComentarios(leer('prototipo/ui/arranque.js'));
    assert.match(arranque, /function borrarDelTodo\(\) \{\s*app\.borrado = guardado\.borrarTodo\(\);/);
    // Tras «Terminar» el niño no ve la pantalla de datos (con sus números y sus botones): ve «Guardado».
    assert.match(arranque, /return ui\.terminado \? 'terminado' : 'terminar';/);
  });
});

// =============================================================================================
describe('3. Con el juego abierto en dos pestañas, la segunda se entera', () => {
  // Un canal de mentira: lo que una pestaña dice lo oyen las demás, nunca ella misma.
  function navegadorDeMentira() {
    const canales = new Set();
    class Canal {
      constructor(nombre) { this.nombre = nombre; this.onmessage = null; this.cerrado = false; canales.add(this); }
      postMessage(data) { for (const c of canales) if (c !== this && !c.cerrado && c.nombre === this.nombre) queueMicrotask(() => c.onmessage?.({ data })); }
      close() { this.cerrado = true; canales.delete(this); }
    }
    const ventana = () => {
      const oyentes = new Map();
      return {
        BroadcastChannel: Canal,
        setTimeout: (f, ms) => setTimeout(f, Math.min(ms, 30)),
        addEventListener: (tipo, f) => oyentes.set(tipo, f),
        irse: () => oyentes.get('pagehide')?.(),
      };
    };
    return { ventana };
  }

  it('la primera juega; la segunda recibe «ya está abierto»; y si la primera se va, la siguiente juega', async () => {
    const { hayOtraPestana } = await import('../prototipo/ui/pestana-unica.js');
    const navegador = navegadorDeMentira();
    const primera = navegador.ventana();
    assert.equal(await hayOtraPestana(primera), false);
    assert.equal(await hayOtraPestana(navegador.ventana()), true, 'la segunda pestaña no se entera de que hay otra');
    assert.equal(await hayOtraPestana(navegador.ventana()), true, 'ni la tercera');
    // Pasar a una página de medida: la que se va deja de contestar y la nueva juega.
    primera.irse();
    assert.equal(await hayOtraPestana(navegador.ventana()), false, 'al cambiar de página el juego se queda fuera');
  });

  it('sin canal en el navegador no se vigila, y el juego sigue', async () => {
    const { hayOtraPestana } = await import('../prototipo/ui/pestana-unica.js');
    assert.equal(await hayOtraPestana({ setTimeout, addEventListener() {} }), false);
    assert.equal(await hayOtraPestana({ BroadcastChannel: class { constructor() { throw new Error('no se deja'); } }, setTimeout, addEventListener() {} }), false);
  });

  it('lo vigilan el juego y las páginas de medida, antes de leer la sesión', () => {
    const arranque = sinComentarios(leer('prototipo/ui/arranque.js'));
    assert.ok(arranque.indexOf('await hayOtraPestana()') > 0 && arranque.indexOf('await hayOtraPestana()') < arranque.indexOf('const guardada = guardado.leer();'));
    const medida = sinComentarios(leer('prototipo/medida/sesion.js'));
    assert.ok(medida.indexOf('await hayOtraPestana()') > 0 && medida.indexOf('await hayOtraPestana()') < medida.indexOf('const guardada = guardado.leer();'));
  });
});

// =============================================================================================
describe('4. «Enséñame uno» es siempre el ejemplo de OTRA cuenta', () => {
  const SEMILLAS = 2000;
  const numerosDe = (texto) => (String(texto).match(/\d+/g) ?? []).map(Number).sort((a, b) => a - b).join(',');
  const enunciado = (x) => [...(x.texto.situacion ?? []), x.texto.pregunta].join(' ');

  for (const [destreza, g] of Object.entries(GENERADORES)) {
    it(`${destreza}: con ${SEMILLAS} semillas por escalón y lugar, el ejemplo nunca comparte respuesta ni números con la cuenta`, () => {
      let cambiados = 0;
      for (const lugar of g.lugares) {
        for (const escalon of [1, 2, 3]) {
          const delMapa = g.ejemplo(escalon);
          for (let semilla = 1; semilla <= SEMILLAS; semilla += 1) {
            const cuenta = g.generar({ semilla, escalon, lugar });
            const ej = g.ejemplo(escalon, cuenta);
            const donde = `${cuenta.id} (${lugar}): «${enunciado(cuenta)}» y el ejemplo «${enunciado(ej)}»`;
            assert.notEqual(enunciado(ej), enunciado(cuenta), `${donde}: es la misma cuenta`);
            assert.notDeepEqual(Object.values(ej.solucion), Object.values(cuenta.solucion), `${donde}: dan la misma respuesta`);
            assert.notEqual(numerosDe(enunciado(ej)), numerosDe(enunciado(cuenta)), `${donde}: llevan los mismos números`);
            assert.ok(ej.pasos.length >= 2 && ej.respuesta, `${donde}: el ejemplo no va paso a paso`);
            if (enunciado(ej) !== enunciado(delMapa)) cambiados += 1;
          }
        }
      }
      assert.ok(cambiados > 0, 'nunca ha hecho falta el segundo ejemplo: la prueba no está mirando nada');
      // Sin cuenta delante (o con una que no tiene nada que ver) sale el del mapa de destrezas.
      for (const escalon of [1, 2, 3]) assert.deepEqual(g.ejemplo(escalon, null), g.ejemplo(escalon));
    });
  }

  it('por el hilo: el aviso «ejemplo» nunca trae el enunciado de la cuenta que hay delante', () => {
    let vistos = 0;
    for (let semilla = 1; semilla <= 150; semilla += 1) {
      for (const lugar of ['panaderia', 'papeleria']) {
        let ahora = 5_000_000;
        let s = HILO.nueva({ puesto: 1 + (semilla % 10), semilla, fecha: '2027-01-28', ahoraMs: ahora });
        const hacer = (accion) => { ahora += 4000; const r = HILO.aplicar(s, accion, ahora); s = r.sesion; return r; };
        // Deprisa hasta la parte B: se salta el guion con su tope.
        hacer({ tipo: 'pulsar', boton: 'empezar' });
        for (let i = 0; i < 400 && s.fase === 'parte-a'; i += 1) { if (HILO.vista(s).puede.pulsar) hacer({ tipo: 'pulsar', boton: HILO.vista(s).puede.pulsar }); else { ahora += 56000; hacer({ tipo: 'tic' }); } }
        assert.equal(s.fase, 'parte-b');
        assert.equal(hacer({ tipo: 'empezar-fase' }).ok, true);
        assert.equal(hacer({ tipo: 'empezar-tarea', clase: 'turno', lugar, llego_por: 'bocadillo' }).ok, true);
        for (let cliente = 0; cliente < 5 && s.tarea; cliente += 1) {
          const cuenta = HILO.vista(s).tarea.cuenta;
          if (HILO.vista(s).puede.ensename) {
            const aviso = hacer({ tipo: 'ensename' }).avisos.find((a) => a.tipo === 'ejemplo');
            assert.notEqual(enunciado(aviso.ejemplo), enunciado(cuenta), `semilla ${semilla}, ${lugar}: el ejemplo es la cuenta de delante`);
            assert.notDeepEqual(Object.values(aviso.ejemplo.solucion), Object.values(cuenta.solucion));
            assert.equal(HILO.vista(s).puede.ayuda, true, 'tras el ejemplo, «Ayuda» se sigue ofreciendo (y el hilo la admite)');
            vistos += 1;
          }
          hacer({ tipo: 'responder', respuesta: HILO.vista(s).tarea.cuenta.solucion });
        }
      }
    }
    assert.ok(vistos > 1000);
  });
});

// =============================================================================================
describe('5. La revancha y el cliente gemelo nunca repiten una cuenta ya vista en la tarea', () => {
  const clave = (c) => `${(c.texto.situacion ?? []).join(' ')}|${c.texto.pregunta}`;

  it('con 1 500 turnos (tres tropiezos distintos): mismos pasos, otros números', () => {
    let revanchas = 0;
    let gemelos = 0;
    for (let semilla = 1; semilla <= 500; semilla += 1) {
      for (const [lugar, tropiezo] of [['panaderia', 'ayuda-en-el-primero'], ['papeleria', 'fallo-en-el-tercero'], ['papeleria', 'dos-fallos-en-el-segundo']]) {
        let ahora = 9_000_000;
        let s = HILO.nueva({ puesto: 1 + (semilla % 10), semilla, fecha: '2027-01-28', ahoraMs: ahora });
        const hacer = (accion) => { ahora += 4000; const r = HILO.aplicar(s, accion, ahora); s = r.sesion; return r; };
        hacer({ tipo: 'pulsar', boton: 'empezar' });
        for (let i = 0; i < 400 && s.fase === 'parte-a'; i += 1) { if (HILO.vista(s).puede.pulsar) hacer({ tipo: 'pulsar', boton: HILO.vista(s).puede.pulsar }); else { ahora += 56000; hacer({ tipo: 'tic' }); } }
        hacer({ tipo: 'empezar-fase' });
        assert.equal(hacer({ tipo: 'empezar-tarea', clase: 'turno', lugar, llego_por: 'bocadillo' }).ok, true);
        const vistas = [];
        const mal = (cuenta) => Object.fromEntries(Object.entries(cuenta.solucion).map(([id, v]) => [id, v + 7]));
        for (let pasos = 0; pasos < 40 && s.tarea; pasos += 1) {
          const v = HILO.vista(s).tarea;
          const cuenta = v.cuenta;
          if (v.etapa === 'revancha' || v.etapa === 'gemelo') {
            assert.ok(!vistas.includes(clave(cuenta)), `semilla ${semilla}, ${lugar}, ${tropiezo}: la ${v.etapa} repite «${clave(cuenta)}», que ya había salido en este turno`);
            if (v.etapa === 'revancha') revanchas += 1; else gemelos += 1;
          }
          if (v.etapa === 'cuenta' || v.etapa === 'revancha' || v.etapa === 'gemelo') vistas.push(clave(cuenta));
          if (v.etapa === 'cuenta' && tropiezo === 'ayuda-en-el-primero' && v.numero === 1 && HILO.vista(s).puede.ayuda) { hacer({ tipo: 'ayuda' }); continue; }
          const falla = v.etapa === 'cuenta' && ((tropiezo === 'fallo-en-el-tercero' && v.numero === 3) || (tropiezo === 'dos-fallos-en-el-segundo' && v.numero === 2));
          const otraVezMal = v.etapa === 'pequeno' && tropiezo === 'dos-fallos-en-el-segundo';
          hacer({ tipo: 'responder', respuesta: falla || otraVezMal ? mal(cuenta) : cuenta.solucion });
        }
        assert.equal(s.tarea, null);
      }
    }
    assert.ok(revanchas >= 900, `solo ha habido ${revanchas} revanchas`);
    assert.ok(gemelos >= 400, `solo ha habido ${gemelos} clientes gemelos`);
  });
});

// =============================================================================================
describe('6. Con dos casillas, Intro en la primera pasa a la segunda', () => {
  const filas = GENERADORES['filas-por-columnas'].generar({ semilla: 3, escalon: 2, lugar: 'huerto' });

  it('escribir el primer número y pulsar Intro lleva a la casilla que falta, y no da la respuesta', () => {
    const [primera, segunda] = filas.responder.casillas.map((c) => c.id);
    assert.equal(filas.responder.forma, 'teclear-numero');
    assert.ok(primera && segunda, 'la cuenta de la prueba tiene que ser de dos casillas');
    const pantalla = crearPantalla();
    const confirmadas = [];
    const forma = teclear.montar(pantalla.sitio, filas, { alConfirmar: (respuesta) => confirmadas.push(respuesta) });
    for (const cifra of String(filas.solucion[primera])) pantalla.teclear(cifra);
    pantalla.teclear('Enter');
    assert.deepEqual(confirmadas, [], 'una respuesta a medias no se confirma');
    assert.equal(forma.estado().activa, segunda, 'el recuadro azul no ha pasado a la casilla que falta');
    assert.equal(forma.estado().valores[primera], String(filas.solucion[primera]));
    // Lo siguiente que se teclea cae en la segunda, no pegado a la primera («318»).
    for (const cifra of String(filas.solucion[segunda])) pantalla.teclear(cifra);
    assert.equal(forma.estado().valores[primera], String(filas.solucion[primera]));
    pantalla.teclear('Enter');
    assert.deepEqual(confirmadas, [filas.solucion]);
    forma.quitar();
  });

  it('con todo en blanco, Intro no mueve nada; y con una sola casilla sigue como estaba', () => {
    const pantalla = crearPantalla();
    const forma = teclear.montar(pantalla.sitio, filas, {});
    const antes = forma.estado().activa;
    pantalla.teclear('Enter');
    assert.equal(forma.estado().activa, antes);
    forma.quitar();
  });
});

// =============================================================================================
describe('7. El dibujo de llenar ocupa lo mismo con la forma quieta que suelta', () => {
  it('bloquear la forma (la pregunta del timbre, el ejemplo) no encoge las filas ni las bandejas', () => {
    const medidas = (svg) => /viewBox="([^"]+)"/.exec(svg)[1];
    for (const dibujo of [
      { tipo: 'bandejas', nombre: 'filas', cosas: 'lechugas', cabe: 6, grupos: 4, modo: 'llenar' },
      { tipo: 'bandejas', nombre: 'bancales', cosas: 'lechugas', cabe: 3, grupos: 5, modo: 'llenar' },
      { tipo: 'bandejas', nombre: 'bolsas', cosas: 'molletes', cabe: 4, hay: 22, contables: true },
    ]) {
      const sitio = { anchoMax: 700, altoMax: 380 };
      const suelta = dibujarBandejas(dibujo, { orden: [0] }, { ...sitio, pulsables: true, sitioDePulsables: true });
      const quieta = dibujarBandejas(dibujo, { orden: [0] }, { ...sitio, pulsables: false, sitioDePulsables: true });
      assert.equal(medidas(quieta), medidas(suelta), `${dibujo.nombre}: el dibujo cambia de tamaño al bloquear la forma`);
      assert.doesNotMatch(quieta, /role="button"/, 'quieta, las piezas no son botones');
    }
    assert.match(leer('actividades/respuestas/marcar-dibujo.js'), /pulsables: !bloqueada, sitioDePulsables: true/);
  });
});

// =============================================================================================
describe('8. Lo que decide el hilo no lo decide la pantalla', () => {
  it('el botón «Tocar el timbre ya» sale de «puede.timbre»: ni el mapa ni la tarea tienen regla propia', () => {
    for (const archivo of ['prototipo/ui/pantalla-mapa.js', 'prototipo/ui/pantalla-tarea.js']) {
      const programa = sinComentarios(leer(archivo));
      // En la tarea se mira al poner cada cuenta y no cambia hasta la siguiente (ronda 3): con una
      // cuenta delante nada se mueve, tampoco el botón del timbre.
      assert.match(programa, /const conTimbre = v\.puede\.timbre;|timbreALaVista = v\.puede\.timbre;/, `${archivo} no saca el timbre de «puede.timbre»`);
      assert.doesNotMatch(programa, /v\.fase !== 'parte-a'/, `${archivo} decide por su cuenta en qué fase hay timbre`);
    }
  });

  it('una letra suelta no pide ayuda: «Ayuda» y «Enséñame uno» van con F2 y F4', () => {
    const programa = sinComentarios(leer('prototipo/ui/pantalla-tarea.js'));
    assert.doesNotMatch(programa, /k === 'a'|k === 'e'/);
    assert.match(programa, /k === 'F2' && ctx\.vista\.puede\.ayuda/);
    assert.match(programa, /k === 'F4'/);
  });

  it('en el mapa, una línea que empieza una tarea por su cuenta nunca es «lo de Intro» ni recibe el foco', () => {
    const programa = sinComentarios(leer('prototipo/ui/pantalla-mapa.js'));
    assert.match(programa, /if \(noEsDeIntro\(l\)\) b\.setAttribute\('data-tarea-libre', ''\);\s*else if \(i === 0 && !v\.panel && !guiado\) b\.setAttribute\('data-principal', ''\);/);
    assert.match(programa, /zSiguiente\.el\.querySelector\('button:not\(\[data-tarea-libre\]\)'\)/);
  });

  it('la primera pantalla no da el foco a ningún número, y sin elegir uno Intro no entra', () => {
    const programa = sinComentarios(leer('prototipo/ui/pantalla-portada.js'));
    assert.doesNotMatch(programa, /foco: \(\) => botones\.get\(desde\)\.focus\(\)/);
    assert.match(programa, /if \(elegido !== null\) ctx\.empezarSesion\(elegido\);/);
    assert.match(programa, /ctx\.cambiarDePuesto\(\)/, 'la portada no deja volver a elegir puesto');
  });
});
