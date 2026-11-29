// Los arreglos de la cuarta ronda de pruebas del prototipo (29-11-2026) que se pueden mirar sin
// navegador, cada uno con la prueba que lo habría cazado. Lo de pantalla (el doble clic en
// «Enséñame uno», la franja gris de abajo a 1024 × 600) lo mira prototipo/herramientas/jugar.js.
// Lo del hilo («Léelo con calma» también en el hilo) está en prototipo.test.js; lo de la
// herramienta del piloto (fila 4, fila 6 y los archivos de otro día), en analizar-piloto.test.js.
//
// Uso (desde apps/matemopolis/):  node --test pruebas/arreglos-ronda-4.test.js
//
// Lo que vigila:
//   1. Un doble clic en una bandeja no la llena y la vacía en el acto.
//   2. El problema pequeño de las tablas trae su propio dibujo, con los grupos que nombra.
//   3. «Enséñame uno» del reparto, con los ajustes del piloto, nunca es la cuenta de delante ni
//      da su misma respuesta. Y el tamaño de la bolsa del escalón 2 sale igual de a menudo.
//   4. Textos que un niño de 8 años leía mal.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as marcar from '../actividades/respuestas/marcar-dibujo.js';
import * as reparto from '../actividades/generadores/division/repartir-en-cajas-con-resto.js';
import * as filas from '../actividades/generadores/multiplicacion/filas-por-columnas.js';
import * as tablas346 from '../actividades/generadores/multiplicacion/tablas-del-3-4-y-6.js';
import * as tablas2510 from '../actividades/generadores/multiplicacion/tablas-del-2-5-y-10.js';
import { crearPantalla } from './apoyo/pantalla-de-mentira.js';
import { filasParaLlenar, repartoConResto } from './apoyo/cuentas-de-ejemplo.js';
import { leerDatos } from '../herramientas/robot-prototipo.js';
import { TEXTOS_DE_LA_PANTALLA } from '../prototipo/ui/textos.js';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATOS = leerDatos();
const AJUSTES = DATOS.prototipo.destrezas.ajustes_del_piloto.lista;
const ajustesDe = (destreza, escalon) => Object.assign({}, ...AJUSTES.filter((a) => a.destreza === destreza && a.escalon === escalon).map((a) => a.opciones));
const textoDe = (clave) => TEXTOS_DE_LA_PANTALLA.find((x) => x.clave === clave)?.texto;

// =============================================================================================
describe('1. Un doble clic en una bandeja no la llena y la vacía en el acto', () => {
  function montar(cuenta) {
    const pantalla = crearPantalla();
    const forma = marcar.montar(pantalla.sitio, cuenta, { alConfirmar: () => {} });
    const lienzo = pantalla.sitio.querySelectorAll('div').find((el) => el.classList.contains('resp-lienzo'));
    return { ...pantalla, forma, bandeja: (i) => lienzo.querySelector(`[data-bandeja="${i}"]`) };
  }

  it('el segundo clic de un doble clic («detail» 2) no cuenta; un clic suelto después sí vacía', () => {
    const p = montar(filasParaLlenar);
    // Un doble clic de verdad llega como dos clics: el primero con detail 1 y el segundo con 2.
    p.pulsar(p.bandeja(0), { detail: 1 });
    p.pulsar(p.bandeja(0), { detail: 2 });
    assert.deepEqual(p.forma.estado().orden, [0], 'el doble clic ha dejado la fila vacía');
    // Otro doble clic en la siguiente: también se llena.
    p.pulsar(p.bandeja(1), { detail: 1 });
    p.pulsar(p.bandeja(1), { detail: 2 });
    assert.deepEqual(p.forma.estado().orden, [0, 1]);
    // Más tarde, un clic suelto sobre una llena la vacía, como siempre.
    p.pulsar(p.bandeja(1), { detail: 1 });
    assert.deepEqual(p.forma.estado().orden, [0]);
  });

  it('el Espacio (y el clic que nace del teclado, con «detail» 0) sigue llenando como antes', () => {
    const p = montar(repartoConResto);
    p.teclear(' ');
    p.teclear(' ');
    assert.equal(p.forma.estado().orden.length, 2);
    p.pulsar(p.bandeja(3), { detail: 0 });
    assert.equal(p.forma.estado().orden.length, 3);
  });
});

// =============================================================================================
describe('2. El problema pequeño de las tablas trae su propio dibujo', () => {
  // Quien cuenta lo que ve en el dibujo de encima («Míralo en el dibujo») tiene que dar la
  // respuesta del problema pequeño, no el total de la cuenta.
  for (const [nombre, g, lugares] of [['3, 4 y 6', tablas346, ['panaderia', 'papeleria', 'obra']], ['2, 5 y 10', tablas2510, ['panaderia', 'obra']]]) {
    it(`tablas del ${nombre}: lo que se ve en el dibujo del pequeño es su respuesta`, () => {
      let vistos = 0;
      for (const lugar of lugares.filter((l) => g.lugares.includes(l))) {
        for (const escalon of [1, 2]) {
          for (let semilla = 1; semilla <= 500; semilla += 1) {
            const c = g.generar({ semilla, escalon, lugar });
            if (!c.dibujo || !c.masPequeno) continue;
            const d = c.masPequeno.dibujo;
            assert.ok(d && d.tipo === 'bandejas', `${c.id}: «${c.masPequeno.texto}» sin dibujo propio (enseñaría el de la cuenta: ${c.datos.grupos} × ${c.datos.cabe})`);
            assert.equal(d.grupos * d.cabe, Object.values(c.masPequeno.solucion)[0], `${c.id}: «${c.masPequeno.texto}» con ${d.grupos} grupos de ${d.cabe} a la vista`);
            assert.equal(d.contables, true);
            vistos += 1;
          }
        }
      }
      assert.ok(vistos > 500, `solo ${vistos} cuentas con dibujo`);
    });
  }

  // El hilo ya copiaba el dibujo propio del problema pequeño («dibujo.tipo»: sim/jornada.js,
  // alProblemaPequeno), como con las tablas que le dan la vuelta a la cuenta; la pantalla lo pinta
  // en lugar del de la cuenta (prototipo/ui/pantalla-tarea.js, dibujoDe).
});

// =============================================================================================
describe('3. «Enséñame uno» del reparto con los ajustes del piloto', () => {
  const opciones = ajustesDe('repartir-en-cajas-con-resto', 2);

  it('el piloto recorta el escalón 2 (si no, esta prueba no mira nada)', () => {
    assert.equal(opciones.llenasMaximo, 5);
    assert.equal(opciones.sinContar, true);
  });

  it('en 1000 semillas por lugar, el ejemplo nunca es la cuenta de delante ni da su respuesta, ni se sale del recorte', () => {
    for (const lugar of reparto.lugares) {
      for (let semilla = 1; semilla <= 1000; semilla += 1) {
        const c = reparto.generar({ semilla, escalon: 2, lugar, ...opciones });
        const e = reparto.ejemplo(2, c);
        assert.notDeepEqual(e.solucion, c.solucion, `${lugar}, semilla ${semilla}: «${c.texto.situacion.join(' ')}» y el ejemplo da lo mismo`);
        assert.notEqual(e.texto.situacion.join(' '), c.texto.situacion.join(' '), `${lugar}, semilla ${semilla}: el ejemplo es la cuenta de delante`);
        assert.ok(e.solucion.llenas <= opciones.llenasMaximo, `${lugar}, semilla ${semilla}: el ejemplo tiene ${e.solucion.llenas} llenas`);
      }
    }
  });

  it('las semillas que encontraron los probadores (40, 11, 99, 109 y 111 en la Panadería)', () => {
    for (const semilla of [40, 11, 99, 109, 111]) {
      const c = reparto.generar({ semilla, escalon: 2, lugar: 'panaderia', ...opciones });
      assert.notDeepEqual(reparto.ejemplo(2, c).solucion, c.solucion, `semilla ${semilla}`);
    }
  });

  it('con el saco cerrado del escalón 2, cada tamaño de bolsa sale más o menos igual de a menudo', () => {
    const veces = {};
    const n = 1500;
    for (let semilla = 1; semilla <= n; semilla += 1) {
      const c = reparto.generar({ semilla, escalon: 2, lugar: 'panaderia', ...opciones });
      veces[c.datos.cabe] = (veces[c.datos.cabe] ?? 0) + 1;
    }
    assert.deepEqual(Object.keys(veces).map(Number).sort((a, b) => a - b), [2, 3, 4, 5, 6]);
    for (const [cabe, k] of Object.entries(veces)) assert.ok(k > n * 0.15 && k < n * 0.25, `bolsas de ${cabe}: ${k} de ${n}`);
    assert.ok(reparto.version >= 2, 'cambian las cuentas de una misma semilla: sube la versión');
  });
});

// =============================================================================================
describe('4. Textos que un niño de 8 años leía mal', () => {
  it('«Lo calculo yo» del Huerto es un pedido: no dice «Planta» ni habla de bancales tapados', () => {
    for (let semilla = 1; semilla <= 200; semilla += 1) {
      for (const escalon of [1, 2, 3]) {
        const c = filas.generar({ semilla, escalon, lugar: 'mapa', ...(escalon === 3 ? ajustesDe('filas-por-columnas', 3) : {}) });
        const texto = [...c.texto.situacion, c.texto.pregunta].join(' ');
        if (!/pides\?$/.test(texto)) continue;
        assert.doesNotMatch(texto, /^Planta |tapad/, `${c.id}: «${texto}»`);
      }
    }
  });

  it('los ejemplos del escalón 3 hasta 6 dicen la cuenta derecha antes de «Al revés sale lo mismo»', () => {
    for (let semilla = 1; semilla <= 200; semilla += 1) {
      const c = filas.generar({ semilla, escalon: 3, lugar: 'huerto', ...ajustesDe('filas-por-columnas', 3) });
      const { pasos } = filas.ejemplo(3, c);
      const alReves = pasos.findIndex((x) => x.startsWith('Al revés sale lo mismo'));
      if (alReves < 0) continue;
      assert.match(pasos[alReves - 1], /^Por la tabla: \d+ × \d+ = \d+\.$/, pasos.join(' / '));
    }
  });

  it('el problema pequeño de «al revés» no dice «gastas»', () => {
    for (const g of [tablas346, tablas2510]) {
      for (const lugar of g.lugares) {
        for (let semilla = 1; semilla <= 100; semilla += 1) {
          assert.doesNotMatch(g.generar({ semilla, escalon: 3, lugar }).masPequeno.texto, /gastas/);
        }
      }
    }
  });

  it('«Lo siguiente» dice «obras que puedes pagar», no «puedes pagar 5» al lado de los ladrillos', () => {
    assert.match(textoDe('ui.siguiente.compra_detalle'), /^Hay \{n\} obras que puedes pagar\./);
    assert.match(textoDe('ui.siguiente.compra_detalle_una'), /^Hay una obra que puedes pagar\./);
  });

  it('en el Huerto habla una persona, no «El Huerto», y el rótulo dice quién despacha y dónde', () => {
    assert.notEqual(textoDe('ui.mapa.quien_atiende'), 'El Huerto');
    assert.equal(textoDe('ui.mapa.quien_atiende'), 'Reme');
    assert.match(textoDe('ui.mapa.puesto'), /\{quien\} despacha en un puesto de la calle/);
    assert.match(textoDe('ui.panel.puesto'), /\{quien\} despacha en un puesto de la calle/);
  });

  it('el cajón de monedas, con el platillo vacío, dice que se pongan monedas (no «cuenta otra vez»)', () => {
    const monedas = fs.readFileSync(path.join(RAIZ, 'prototipo/medida/monedas.js'), 'utf8');
    const textos = fs.readFileSync(path.join(RAIZ, 'prototipo/medida/textos.js'), 'utf8');
    assert.match(textos, /'med\.mon\.pon_monedas'.*'Pon monedas en el platillo\.'/);
    assert.match(monedas, /platillo\.puestas\.length === 0 \? 'med\.mon\.pon_monedas' : 'med\.mon\.aun_no'/);
  });

  it('«Enséñame uno» solo abre el ejemplo, y el segundo clic de un doble clic no cuenta', () => {
    // Lo de verdad lo mira jugar.js en un navegador (doble clic en «Enséñame uno»); aquí, que la
    // pantalla no ha vuelto a «el mismo botón abre y cierra».
    const tarea = fs.readFileSync(path.join(RAIZ, 'prototipo/ui/pantalla-tarea.js'), 'utf8');
    assert.match(tarea, /id: 'ensename', alPulsar: \(ev\) => \{ if \(!esDobleClic\(ev\)\) pedirEjemplo\(\{ soloAbrir: true \}\); \}/);
    assert.match(tarea, /id: 'ayuda', alPulsar: \(ev\) => \{ if \(!esDobleClic\(ev\)\) pedirAyuda\(\); \}/);
  });
});
