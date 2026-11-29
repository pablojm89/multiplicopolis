// Prueba de las piezas de medida del piloto (tarea 16 de diseno/09-entrega-0-prototipo.md,
// apartado 6): las tres puertas, los tres enunciados del final y el cajón de monedas.
//
// Las tres páginas se prueban de verdad en un navegador (Playwright), que no es parte de esta
// tanda. Aquí se vigila lo que se puede vigilar sin pantalla:
//   1. los ocho enunciados: 20, 25 y 30 palabras, las reglas del concepto y sus plantillas;
//   2. el orden de cada puesto: enunciados, monedas y puertas;
//   3. el platillo del cajón de monedas, moneda a moneda;
//   4. los textos de las páginas cumplen las reglas de los textos del juego;
//   5. las páginas no llevan registro propio, ni casillas de texto, ni reglas del juego;
//   6. todo acaba en el mismo registro: una sesión entera, con sus piezas, pasa comprobarArchivo.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as reg from '../nucleo/registro.js';
import { montarHilo, leerDatos, jugarSesion, ROBOTS_DEL_PROTOTIPO } from '../herramientas/robot-prototipo.js';
import { ENUNCIADOS, OPERACIONES, PALABRAS_DEL_FINAL, EJEMPLO, contarPalabras, palabrasDe, enunciadosDelFinal, enunciadosDeLaPuerta, acierta, sucesoDe } from '../prototipo/medida/enunciados-del-piloto.js';
import * as cajon from '../prototipo/medida/monedas-del-piloto.js';
import { TEXTOS_DE_MEDIDA, COLORES_DEL_BORDE } from '../prototipo/medida/textos.js';
import { recordarAvisos, CLAVE_DE_MONEDAS } from '../prototipo/medida/sesion.js';
import { rellenar, partirTecla } from '../prototipo/ui/piezas.js';
import { jugarConMedida } from './apoyo/robot-de-medida.js';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const leer = (ruta) => fs.readFileSync(path.join(RAIZ, ruta), 'utf8');
const datos = leerDatos();
const tablon = JSON.parse(leer('datos/problemas-tablon.json'));
const GUIONES = fs.readdirSync(path.join(RAIZ, 'prototipo/medida')).filter((n) => n.endsWith('.js')).map((n) => `prototipo/medida/${n}`);
const PAGINAS = ['puertas', 'enunciados', 'monedas'];
const IDENTIFICADOR = /^[a-z0-9][a-z0-9_.:-]{0,79}$/;
const congelar = (x) => { if (x && typeof x === 'object') { Object.values(x).forEach(congelar); Object.freeze(x); } return x; };

// =============================================================================================
describe('1. Los ocho enunciados de «¿Qué operación es?»', () => {
  const dePuerta = ENUNCIADOS.filter((e) => e.para === 'puerta');
  const delFinal = ENUNCIADOS.filter((e) => e.para === 'final');

  it('son ocho: cinco para la puerta y tres para el final, cada uno con su identificador', () => {
    assert.equal(ENUNCIADOS.length, 8);
    assert.equal(dePuerta.length, 5);
    assert.equal(delFinal.length, 3);
    assert.equal(new Set(ENUNCIADOS.map((e) => e.id)).size, 8, 'hay un identificador repetido');
    for (const e of ENUNCIADOS) assert.match(e.id, IDENTIFICADOR, `«${e.id}» no vale como identificador del registro`);
  });

  it('los tres del final tienen 20, 25 y 30 palabras, contadas aquí otra vez', () => {
    assert.deepEqual(PALABRAS_DEL_FINAL, [20, 25, 30]);
    const contadas = delFinal.map((e) => [...e.frases, e.pregunta].join(' ').split(/\s+/).filter((trozo) => /[\p{L}\p{N}]/u.test(trozo)).length);
    assert.deepEqual(contadas, [20, 25, 30]);
    for (const e of delFinal) assert.equal(palabrasDe(e), e.palabras, `${e.id} dice ${e.palabras} palabras y tiene ${palabrasDe(e)}`);
  });

  it('la cuenta de palabras es la de los textos del juego: los signos sueltos no cuentan', () => {
    assert.equal(contarPalabras('Te faltan 60 ladrillos. La cuadrilla está en el Huerto.'), 10);
    assert.equal(contarPalabras('3 € · 50 cts'), 3);
    assert.equal(contarPalabras('¿Cuántos le quedan?'), 3);
    assert.equal(contarPalabras(''), 0);
  });

  it('los de la puerta son cortos: ninguno llega a las 20 palabras del más corto del final', () => {
    for (const e of dePuerta) assert.ok(palabrasDe(e) < 20, `${e.id} tiene ${palabrasDe(e)} palabras`);
  });

  it('cumplen las reglas del concepto: tres frases como mucho, la pregunta aparte y doce palabras por frase', () => {
    for (const e of [...ENUNCIADOS, EJEMPLO]) {
      const quien = e.id ?? 'el ejemplo';
      assert.ok(e.frases.length >= 1 && e.frases.length <= tablon.reglas.frases_como_mucho, `${quien}: ${e.frases.length} frases`);
      assert.ok(palabrasDe(e) <= tablon.reglas.palabras_como_mucho, `${quien}: ${palabrasDe(e)} palabras`);
      for (const frase of e.frases) {
        assert.ok(contarPalabras(frase) <= 12, `${quien}: «${frase}» tiene ${contarPalabras(frase)} palabras`);
        assert.match(frase, /\.$/, `${quien}: «${frase}» no acaba en punto`);
        assert.equal((frase.match(/[.?!]/g) ?? []).length, 1, `${quien}: «${frase}» son varias frases`);
      }
      assert.match(e.pregunta, /^¿[^¿?]+\?$/, `${quien}: la pregunta es una sola`);
      assert.ok(contarPalabras(e.pregunta) <= tablon.reglas.palabras_de_la_pregunta_como_mucho, `${quien}: la pregunta es larga`);
    }
  });

  it('ninguno anuncia la operación, ni con una palabra ni con un signo', () => {
    const prohibidas = new RegExp(`(?:^|[^\\p{L}])(${tablon.reglas.nadie_anuncia_la_operacion.join('|')})(?:$|[^\\p{L}])`, 'iu');
    for (const e of [...ENUNCIADOS, EJEMPLO]) {
      const texto = [...e.frases, e.pregunta].join(' ');
      assert.doesNotMatch(texto, prohibidas, `${e.id ?? 'el ejemplo'} anuncia la operación`);
      for (const signo of tablon.reglas.signos_prohibidos) assert.ok(!texto.includes(signo), `${e.id ?? 'el ejemplo'} lleva el signo «${signo}»`);
      assert.doesNotMatch(texto, /repart/i, `${e.id ?? 'el ejemplo'} dice «repartir», que es el nombre de un botón`);
    }
    // La búsqueda caza lo que tiene que cazar.
    assert.match('Tiene que sumar los dos', prohibidas);
    assert.match('Lo hace 3 veces', prohibidas);
    assert.doesNotMatch('Lleva una resma de papel', prohibidas);
  });

  it('cada uno sale de una plantilla de un paso del tablón, con su misma operación y números de su tamaño pequeño', () => {
    const dePlantilla = Object.fromEntries(OPERACIONES.map((o) => [o.en_la_plantilla, o.id]));
    for (const e of ENUNCIADOS) {
      const plantilla = tablon.plantillas.find((p) => p.id === e.plantilla);
      assert.ok(plantilla, `${e.id}: no existe la plantilla «${e.plantilla}» en datos/problemas-tablon.json`);
      assert.equal(plantilla.pasos, 1, `${e.id}: su plantilla no es de un paso`);
      assert.equal(dePlantilla[plantilla.operacion], e.operacion, `${e.id}: la operación no es la de su plantilla`);
      assert.equal(plantilla.lenguaje_que_engana, false, `${e.id}: su plantilla lleva lenguaje que engaña`);
      for (const [hueco, valor] of Object.entries(e.valores)) {
        const rango = plantilla.huecos[hueco]?.e1;
        if (!rango) { assert.ok(plantilla.huecos[hueco]?.formula, `${e.id}: la plantilla no tiene el hueco «${hueco}»`); continue; }
        if (rango.valores) assert.ok(rango.valores.includes(valor), `${e.id}: ${hueco} = ${valor} no es uno de ${rango.valores}`);
        else {
          assert.ok(valor >= rango.min && valor <= rango.max, `${e.id}: ${hueco} = ${valor} se sale de ${rango.min} a ${rango.max}`);
          assert.equal((valor - rango.min) % rango.paso, 0, `${e.id}: ${hueco} = ${valor} no cae en el paso de ${rango.paso}`);
        }
      }
    }
  });

  it('los cinco de la puerta son su plantilla tal cual, con los números puestos', () => {
    for (const e of dePuerta) {
      assert.equal(e.literal, true);
      const plantilla = tablon.plantillas.find((p) => p.id === e.plantilla);
      assert.equal(e.frases.join(' '), plantilla.enunciado.map((frase) => rellenar(frase, e.valores)).join(' '), `${e.id}: el enunciado ya no es el de la plantilla`);
      assert.equal(e.pregunta, plantilla.pregunta, `${e.id}: la pregunta ya no es la de la plantilla`);
    }
    for (const e of delFinal) assert.equal(e.literal, false, `${e.id} está escrito para el piloto: no puede decir que es literal`);
  });

  it('la cuenta que se enseña después lleva el signo de su operación y los números del enunciado, sin resultado', () => {
    for (const e of [...ENUNCIADOS, EJEMPLO]) {
      const signo = OPERACIONES.find((o) => o.id === e.operacion).signo;
      const m = /^(\d+) (.) (\d+)$/.exec(e.cuenta);
      assert.ok(m, `${e.id ?? 'el ejemplo'}: «${e.cuenta}» no es una cuenta de dos números`);
      assert.equal(m[2], signo);
      const texto = [...e.frases, e.pregunta].join(' ');
      for (const numero of [m[1], m[3]]) assert.match(texto, new RegExp(`(^|\\D)${numero}(\\D|$)`), `${e.id ?? 'el ejemplo'}: el ${numero} no está en el enunciado`);
      if (e.operacion === 'restar' || e.operacion === 'repartir') assert.ok(Number(m[1]) > Number(m[3]), `${e.id}: el número mayor va delante`);
    }
  });

  it('los cuatro botones van siempre en el mismo orden, y en la puerta salen las cuatro operaciones', () => {
    assert.deepEqual(OPERACIONES.map((o) => o.id), ['sumar', 'restar', 'multiplicar', 'repartir']);
    assert.deepEqual(OPERACIONES.map((o) => o.signo), ['+', '−', '×', '÷']);
    assert.deepEqual([...new Set(dePuerta.map((e) => e.operacion))].sort(), ['multiplicar', 'repartir', 'restar', 'sumar']);
    assert.equal(new Set(delFinal.map((e) => e.operacion)).size, 3, 'los tres del final piden tres operaciones distintas');
  });

  it('el ejemplo no es ninguno de los ocho', () => {
    for (const e of ENUNCIADOS) assert.notEqual(e.frases.join(' '), EJEMPLO.frases.join(' '));
    assert.ok(!ENUNCIADOS.some((e) => e.cuenta === EJEMPLO.cuenta));
  });

  it('acertar es elegir el botón de su operación; un botón que no existe es un fallo de quien llama', () => {
    const e = ENUNCIADOS[0];
    assert.equal(acierta(e, e.operacion), true);
    assert.equal(acierta(e, 'sumar'), e.operacion === 'sumar');
    assert.throws(() => acierta(e, 'dividir'), /no es uno de los cuatro botones/);
  });
});

// =============================================================================================
describe('2. El orden de cada puesto', () => {
  const puestos = Array.from({ length: 10 }, (_, i) => i + 1);

  it('los tres del final: siempre los tres, en un orden que cambia de un puesto al siguiente', () => {
    for (const puesto of puestos) {
      const tres = enunciadosDelFinal(puesto);
      assert.deepEqual(tres.map((e) => e.palabras).sort(), [20, 25, 30]);
      if (puesto > 1) assert.notDeepEqual(tres.map((e) => e.id), enunciadosDelFinal(puesto - 1).map((e) => e.id), `los puestos ${puesto - 1} y ${puesto} leen en el mismo orden`);
    }
  });

  it('entre seis puestos seguidos, cada enunciado del final sale dos veces en cada sitio', () => {
    for (const desde of [1, 3, 5]) {
      for (const sitio of [0, 1, 2]) {
        const veces = {};
        for (let puesto = desde; puesto < desde + 6; puesto += 1) { const p = enunciadosDelFinal(puesto)[sitio].palabras; veces[p] = (veces[p] ?? 0) + 1; }
        assert.deepEqual(veces, { 20: 2, 25: 2, 30: 2 }, `puestos ${desde} a ${desde + 5}, sitio ${sitio + 1}`);
      }
    }
  });

  it('los cinco de la puerta: los mismos cinco, empezando por uno distinto en cada puesto y en cada vuelta', () => {
    const ids = ENUNCIADOS.filter((e) => e.para === 'puerta').map((e) => e.id).sort();
    for (const puesto of puestos) {
      assert.deepEqual(enunciadosDeLaPuerta(puesto).map((e) => e.id).sort(), ids);
      assert.notEqual(enunciadosDeLaPuerta(puesto)[0].id, enunciadosDeLaPuerta(puesto, 1)[0].id);
      if (puesto > 1) assert.notEqual(enunciadosDeLaPuerta(puesto)[0].id, enunciadosDeLaPuerta(puesto - 1)[0].id);
    }
    assert.equal(new Set([1, 2, 3, 4, 5].map((p) => enunciadosDeLaPuerta(p)[0].id)).size, 5);
  });

  it('el cajón de monedas: cuatro cantidades, dos seguidas con cada manera, y quién empieza cambia con el puesto', () => {
    for (const puesto of puestos) {
      const orden = cajon.ordenDelPuesto(puesto);
      assert.equal(orden.length, 4);
      assert.equal(orden[0].manera, orden[1].manera);
      assert.equal(orden[2].manera, orden[3].manera);
      assert.notEqual(orden[0].manera, orden[2].manera);
      assert.deepEqual(orden.map((o) => o.cantidad).sort((a, b) => a - b), [80, 90, 160, 170]);
      if (puesto > 1) assert.notEqual(orden[0].manera, cajon.ordenDelPuesto(puesto - 1)[0].manera, `los puestos ${puesto - 1} y ${puesto} empiezan igual`);
    }
  });

  it('entre cuatro puestos seguidos, cada manera va primero dos veces y cada cantidad sale dos veces con cada una', () => {
    for (const desde of [1, 2, 5, 7]) {
      const primero = { clic: 0, arrastre: 0 };
      const pareja = {};
      for (let puesto = desde; puesto < desde + 4; puesto += 1) {
        const orden = cajon.ordenDelPuesto(puesto);
        primero[orden[0].manera] += 1;
        for (const o of orden) pareja[`${o.manera}-${o.cantidad}`] = (pareja[`${o.manera}-${o.cantidad}`] ?? 0) + 1;
      }
      assert.deepEqual(primero, { clic: 2, arrastre: 2 });
      assert.equal(Object.keys(pareja).length, 8);
      for (const veces of Object.values(pareja)) assert.equal(veces, 2);
    }
  });

  it('las cuatro cantidades son igual de difíciles: tres monedas como poco cada una', () => {
    for (const cantidad of [80, 90, 160, 170]) assert.equal(cajon.monedasJustas(cantidad).length, 3, `${cantidad} céntimos`);
    assert.deepEqual(cajon.monedasJustas(170), ['1e', '50c', '20c']);
    assert.throws(() => cajon.monedasJustas(83), /no se pueden juntar/);
  });

  it('las tres puertas salen en un orden distinto en cada puesto, y siempre son las tres (lo da el hilo)', () => {
    const hilo = montarHilo(datos);
    const ordenes = puestos.map((puesto) => {
      const { sesion } = jugarSesion(hilo, { robot: ROBOTS_DEL_PROTOTIPO.rapido, semilla: 7, puesto, hasta: 'puertas' });
      assert.equal(sesion.fase, 'puertas');
      return hilo.vista(sesion).puertas.orden; // lo mismo que pinta la página
    });
    for (let i = 0; i < ordenes.length; i += 1) {
      assert.deepEqual([...ordenes[i]].sort(), ['album', 'decorar', 'operaciones']);
      if (i > 0) assert.notDeepEqual(ordenes[i], ordenes[i - 1], `los puestos ${i} y ${i + 1} ven las puertas en el mismo orden`);
    }
    // Entre seis puestos seguidos, cada puerta sale dos veces en cada sitio.
    for (const sitio of [0, 1, 2]) {
      const veces = {};
      for (const orden of ordenes.slice(0, 6)) veces[orden[sitio]] = (veces[orden[sitio]] ?? 0) + 1;
      assert.deepEqual(veces, { decorar: 2, album: 2, operaciones: 2 }, `sitio ${sitio + 1}`);
    }
  });

  it('un puesto que no es un número entero es un fallo de quien llama', () => {
    for (const malo of [0, 1.5, '3', null]) {
      assert.throws(() => enunciadosDelFinal(malo), /El puesto es un número entero/);
      assert.throws(() => enunciadosDeLaPuerta(malo), /El puesto es un número entero/);
      assert.throws(() => cajon.ordenDelPuesto(malo), /El puesto es un número entero/);
    }
  });
});

// =============================================================================================
describe('3. El platillo del cajón de monedas', () => {
  const pedida = { manera: 'arrastre', cantidad: 170 };

  it('el dinero se escribe en dos unidades y sin decimales', () => {
    assert.equal(cajon.escribirDinero(170), '1 € 70 cts');
    assert.equal(cajon.escribirDinero(80), '80 cts');
    assert.equal(cajon.escribirDinero(200), '2 €');
    assert.equal(cajon.escribirDinero(5), '5 cts');
    assert.throws(() => cajon.escribirDinero(1.5), /céntimos enteros/);
  });

  it('las seis monedas del cajón son las de la maqueta, de mayor a menor', () => {
    assert.deepEqual(cajon.MONEDAS.map((m) => m.valor), [200, 100, 50, 20, 10, 5]);
    assert.deepEqual(cajon.MONEDAS.map((m) => m.rotulo), ['2 €', '1 €', '50 cts', '20 cts', '10 cts', '5 cts']);
  });

  it('poner, quitar y soltar fuera: se cuentan las quitadas y las de fuera, y «Listo» mide los milisegundos', () => {
    let p = cajon.platilloNuevo(pedida, 1000);
    p = cajon.poner(p, '1e');
    p = cajon.poner(p, '10c');
    assert.equal(cajon.total(p), 110);
    assert.equal(cajon.comprobar(p, 5000).bien, false, 'con 1 € 10 cts todavía no está');
    assert.equal(cajon.comprobar(p, 5000).platillo, p, 'un «Listo» antes de tiempo no cambia nada');
    p = cajon.quitar(p); // la última: los 10 cts
    assert.deepEqual(p.puestas, ['1e']);
    p = cajon.soltarFuera(p);
    p = cajon.soltarFuera(p);
    p = cajon.poner(p, '50c');
    p = cajon.poner(p, '5c');
    p = cajon.quitar(p, 2); // la del tercer sitio
    p = cajon.poner(p, '20c');
    const r = cajon.comprobar(p, 13400);
    assert.equal(r.bien, true);
    assert.deepEqual(cajon.sucesoDe(r.platillo), { manera: 'arrastre', cantidad: 170, ms: 12400, quitadas: 2, fuera: 2 });
  });

  it('vale cualquier manera de juntar la cantidad, no solo la de menos monedas; pasarse no vale', () => {
    let p = cajon.platilloNuevo({ manera: 'clic', cantidad: 80 }, 0);
    for (const moneda of ['20c', '20c', '20c', '10c', '5c', '5c']) p = cajon.poner(p, moneda);
    assert.equal(cajon.comprobar(p, 9000).bien, true);
    const deMas = cajon.poner(p, '5c');
    assert.equal(cajon.total(deMas), 85);
    assert.equal(cajon.comprobar(deMas, 9000).bien, false, 'con 85 céntimos no están los 80');
    assert.equal(cajon.comprobar(cajon.quitar(deMas), 9500).bien, true, 'al quitar la que sobra, sí');
  });

  it('ninguna función cambia el platillo que recibe', () => {
    const p = congelar(cajon.poner(cajon.platilloNuevo(pedida, 0), '1e'));
    cajon.poner(p, '50c');
    cajon.quitar(p);
    cajon.soltarFuera(p);
    cajon.comprobar(p, 100);
    assert.deepEqual(p.puestas, ['1e']);
  });

  it('en el platillo no caben más de las que caben, y quitar de un sitio que no existe no cuenta', () => {
    let p = cajon.platilloNuevo({ manera: 'clic', cantidad: 80 }, 0);
    for (let i = 0; i < cajon.CABEN + 3; i += 1) p = cajon.poner(p, '5c');
    assert.equal(p.puestas.length, cajon.CABEN);
    assert.equal(cajon.poner(p, '5c'), p, 'lleno: devuelve el mismo platillo');
    assert.equal(cajon.quitar(p, 99), p);
    assert.equal(cajon.quitar(cajon.platilloNuevo(pedida, 0)).quitadas, 0, 'quitar de un platillo vacío no es una moneda quitada');
  });

  it('una cantidad hecha ya no se mueve, y solo se apunta cuando está hecha', () => {
    let p = cajon.platilloNuevo({ manera: 'clic', cantidad: 5 }, 0);
    assert.throws(() => cajon.sucesoDe(p), /cuando está bien juntada/);
    p = cajon.comprobar(cajon.poner(p, '5c'), 2000).platillo;
    assert.equal(p.hecha, true);
    assert.equal(cajon.poner(p, '5c'), p);
    assert.equal(cajon.quitar(p), p);
    assert.equal(cajon.soltarFuera(p), p);
    assert.equal(cajon.comprobar(p, 99999).platillo.ms, 2000);
  });

  it('lo que no es una moneda, una manera o una hora es un fallo de quien llama', () => {
    assert.throws(() => cajon.poner(cajon.platilloNuevo(pedida, 0), '3e'), /no es una moneda del cajón/);
    assert.throws(() => cajon.platilloNuevo({ manera: 'tecla', cantidad: 80 }, 0), /La manera es clic o arrastre/);
    assert.throws(() => cajon.platilloNuevo(pedida), /pide la hora en milisegundos/);
    assert.throws(() => cajon.platilloNuevo({ manera: 'clic', cantidad: 83 }, 0), /no se pueden juntar/);
  });
});

// =============================================================================================
describe('4. Los textos de las tres páginas', () => {
  const tope = datos.textos.reglas.tope_de_palabras;
  const PEOR = { n: '10', m: '10', lugar: 'La Conserjería', cuenta: '120 − 45', dinero: '1 € 70 cts' };
  const claves = new Set(TEXTOS_DE_MEDIDA.map((t) => t.clave));

  it('cada uno tiene su clave «med.», quién lo dice, su tipo y su texto, y ninguna clave se repite', () => {
    assert.equal(claves.size, TEXTOS_DE_MEDIDA.length, 'hay una clave repetida');
    for (const t of TEXTOS_DE_MEDIDA) {
      assert.match(t.clave, /^med\.[a-z0-9_.]+$/, `clave rara: ${t.clave}`);
      assert.ok(['juego', 'reme'].includes(t.quien), `${t.clave}: no se sabe quién es «${t.quien}»`);
      assert.ok(tope[t.tipo] !== undefined, `${t.clave}: el tipo «${t.tipo}» no tiene tope de palabras`);
      assert.ok(typeof t.texto === 'string' && t.texto.trim().length > 0, `${t.clave}: sin texto`);
    }
  });

  it('ninguno pasa del tope de palabras de su tipo (doce; seis en un botón), ni con el comodín más largo', () => {
    for (const t of TEXTOS_DE_MEDIDA) {
      const lleno = rellenar(partirTecla(t.texto).texto, PEOR);
      assert.ok(!/\{[a-z_]+\}/.test(lleno), `${t.clave}: queda un comodín sin caso de prueba en «${lleno}»`);
      assert.ok(contarPalabras(lleno) <= tope[t.tipo], `${t.clave} tiene ${contarPalabras(lleno)} palabras y su tope es ${tope[t.tipo]}: «${lleno}»`);
    }
    for (const o of OPERACIONES) assert.ok(contarPalabras(o.rotulo) <= tope.boton);
  });

  it('nadie anuncia la operación, ni le pone género al jugador, ni dice «mal»', () => {
    for (const t of TEXTOS_DE_MEDIDA) {
      assert.doesNotMatch(t.texto, /\b(sumar?|restar?|multiplicar?|dividir?|repartir?|veces)\b/i, `${t.clave} anuncia la operación`);
      assert.doesNotMatch(t.texto, /\b(bienvenid[oa]|estás list[oa]|preparad[oa]|cansad[oa]|tú sol[oa]|content[oa])\b/i, `${t.clave} le pone género al jugador`);
      assert.doesNotMatch(t.texto, /\bmal\b|¡?incorrecto|error|fallo|fallado/i, `${t.clave} dice «mal»`);
    }
  });

  it('el dinero va en dos unidades y los colores llevan su nombre', () => {
    for (const t of TEXTOS_DE_MEDIDA) assert.doesNotMatch(t.texto, /\d,\d/, `${t.clave} lleva un decimal`);
    assert.equal(COLORES_DEL_BORDE.length, 5);
    for (const c of COLORES_DEL_BORDE) {
      assert.ok(claves.has(c.clave), `el color ${c.id} no tiene su nombre`);
      assert.match(c.color, /^#[0-9a-f]{6}$/);
    }
    assert.equal(new Set(COLORES_DEL_BORDE.map((c) => c.color)).size, 5);
  });

  it('toda clave «med.» que usan las páginas existe, y no sobra ninguna', () => {
    const usadas = new Set();
    for (const archivo of GUIONES.filter((a) => !a.endsWith('/textos.js'))) {
      for (const m of leer(archivo).matchAll(/'(med\.[a-z0-9_.]+)'/g)) usadas.add(m[1]);
    }
    for (const c of COLORES_DEL_BORDE) usadas.add(c.clave);
    const faltan = [...usadas].filter((c) => !claves.has(c));
    const sobran = [...claves].filter((c) => !usadas.has(c));
    assert.deepEqual(faltan, [], `claves que usan las páginas y no existen: ${faltan.join(', ')}`);
    assert.deepEqual(sobran, [], `textos que no usa ninguna página: ${sobran.join(', ')}`);
    assert.ok(usadas.size >= 60, 'la búsqueda no encuentra las claves');
  });

  it('las claves del juego que citan las páginas existen en sus datos', () => {
    const delJuego = new Set([...datos.textos.textos.map((t) => t.clave), ...datos.prototipo.textos.lista.map((t) => t.clave)]);
    assert.ok(delJuego.has(datos.prototipo.puertas.frase));
    for (const puerta of datos.prototipo.puertas.lista) assert.ok(delJuego.has(puerta.rotulo), `falta el rótulo de la puerta ${puerta.id}`);
    assert.equal(datos.prototipo.textos.lista.find((t) => t.clave === datos.prototipo.puertas.frase).texto, 'Quedan cinco minutos. Ninguna puerta da nada.');
  });
});

// =============================================================================================
describe('5. Las páginas sueltas: sin registro propio, sin casillas de texto y sin reglas', () => {
  it('las tres páginas existen, usan la hoja de estilos del prototipo y cargan su guion', () => {
    for (const nombre of PAGINAS) {
      const html = leer(`prototipo/${nombre}.html`);
      assert.match(html, /<html lang="es">/);
      assert.match(html, /href="ui\/estilos\.css"/);
      assert.match(html, /href="medida\/medida\.css"/);
      assert.match(html, new RegExp(`<script type="module" src="medida/${nombre}\\.js"></script>`));
      assert.match(html, /<main id="pantalla" class="pantalla"/);
      assert.ok(fs.existsSync(path.join(RAIZ, `prototipo/medida/${nombre}.js`)));
    }
  });

  it('no hay ninguna casilla de texto: el prototipo no pide alias ni nombres', () => {
    for (const nombre of PAGINAS) assert.doesNotMatch(leer(`prototipo/${nombre}.html`), /<(input|textarea|select)\b|contenteditable/i, `${nombre}.html tiene una casilla`);
    for (const archivo of GUIONES) {
      const texto = leer(archivo);
      assert.doesNotMatch(texto, /crear\(\s*['"`](input|textarea|select)['"`]|createElement\(\s*['"`](input|textarea|select)['"`]|contentEditable|prompt\(/i, `${archivo} crea una casilla de texto`);
      assert.doesNotMatch(texto.replace(/\/\/.*$/gm, ''), /\balias\b|\bapellido/i, `${archivo} habla de alias`);
    }
  });

  it('escriben en el registro del juego: abren su sesión guardada y apuntan por el hilo, no por su cuenta', () => {
    const sesion = leer('prototipo/medida/sesion.js');
    assert.match(sesion, /from '\.\.\/ui\/guardado\.js'/, 'la sesión no se abre con el guardado del juego');
    assert.match(sesion, /guardado\.leer\(\)/);
    assert.match(sesion, /guardado\.guardar\(/);
    assert.match(sesion, /tipo: 'apuntar', suceso/);
    for (const nombre of PAGINAS) {
      const texto = leer(`prototipo/medida/${nombre}.js`);
      assert.match(texto, /abrirSesion\('/, `${nombre}.js no abre la sesión del juego`);
      assert.doesNotMatch(texto, /crearRegistro|reg\.apuntar\(|localStorage|sessionStorage|indexedDB/, `${nombre}.js lleva un registro o una memoria por su cuenta`);
    }
    assert.match(leer('prototipo/medida/puertas.js'), /m\.apuntar\('puerta'/);
    assert.match(leer('prototipo/medida/puertas.js'), /m\.apuntar\('enunciado'/);
    assert.match(leer('prototipo/medida/enunciados.js'), /m\.apuntar\('enunciado'/);
    assert.match(leer('prototipo/medida/monedas.js'), /m\.apuntar\('monedas'/);
  });

  it('la única memoria propia es la marca del maestro para el cajón de monedas, y no lleva nada de nadie', () => {
    assert.equal(CLAVE_DE_MONEDAS, 'matemopolis-p0-monedas');
    const conMemoria = GUIONES.filter((archivo) => /localStorage/.test(leer(archivo)));
    assert.deepEqual(conMemoria, ['prototipo/medida/sesion.js']);
    const sesion = leer('prototipo/medida/sesion.js');
    assert.deepEqual([...sesion.matchAll(/localStorage\.(\w+)\(([^,)]*)/g)].map((m) => `${m[1]}:${m[2]}`).sort(), ['getItem:CLAVE_DE_MONEDAS', 'removeItem:CLAVE_DE_MONEDAS', 'setItem:CLAVE_DE_MONEDAS']);
  });

  it('no traen reglas del juego: ni la economía, ni un precio, ni el azar', () => {
    for (const archivo of GUIONES) {
      const texto = leer(archivo);
      assert.doesNotMatch(texto, /sim\/economia\.js/, `${archivo} llama a la economía por su cuenta`);
      assert.doesNotMatch(texto.replace(/\/\/.*$/gm, ''), /Math\.random|ladrillos\s*[+\-]=|darChispas/, `${archivo} sortea o paga`);
    }
    // Lo que no tiene pantalla tampoco mira la hora: se le pasa desde fuera.
    for (const archivo of ['prototipo/medida/enunciados-del-piloto.js', 'prototipo/medida/monedas-del-piloto.js', 'prototipo/medida/textos.js']) {
      assert.doesNotMatch(leer(archivo).replace(/\/\/.*$/gm, ''), /Date\.now|new Date|setTimeout|setInterval|document\.|window\./, `${archivo} mira la hora o la pantalla`);
    }
  });

  it('la página de las puertas deja apuntado para el juego lo mismo que apunta su arranque', () => {
    const ui = recordarAvisos({ puerta: { id: 'album', sitio: 2 }, entrada: { fase: 'parte-b' }, dichos: [{ quien: 'Reme', texto: 'x' }] }, [
      { tipo: 'fase', a: 'rato-final' },
      { tipo: 'entrada', fase: 'rato-final', variante: 'sin-cuentas', textos: ['p0.final.reme.llaves'] },
      { tipo: 'regalo-de-reme', id: 'huerto' },
      { tipo: 'caja-de-la-noche', vecinos: 30, tiendas: 30, mejoras: 0, total: 60 },
    ]);
    assert.deepEqual(ui, {
      puerta: null, dichos: [],
      entrada: { fase: 'rato-final', textos: ['p0.final.reme.llaves'], variante: 'sin-cuentas', regalo: 'huerto', caja: { vecinos: 30, tiendas: 30, mejoras: 0, total: 60 }, tenia: null },
    });
    // Si el arranque del juego cambia lo que recuerda al entrar en una fase, esto avisa.
    const arranque = leer('prototipo/ui/arranque.js');
    assert.ok(arranque.includes("ui.entrada = { fase: a.fase, textos: a.textos, variante: a.variante ?? null, regalo: null, caja: null, tenia: null };"), 'prototipo/ui/arranque.js ya no recuerda la entrada como antes: hay que poner al día recordarAvisos() en prototipo/medida/sesion.js');
    assert.ok(arranque.includes("if (ui.entrada) ui.entrada.caja = { vecinos: a.vecinos, tiendas: a.tiendas, mejoras: a.mejoras, total: a.total };"));
    assert.ok(arranque.includes("if (ui.entrada) ui.entrada.regalo = a.id;"));
  });
});

// =============================================================================================
describe('6. Todo acaba en el mismo registro', () => {
  const hilo = montarHilo(datos);

  it('los campos que apuntan las piezas son los del registro: ni uno de más, ni uno de menos', () => {
    let r = reg.cambiarDeFase(reg.crearRegistro({ puesto: 3, fecha: '2027-01-28', version_juego: 'p0' }, 0), 'enunciados', 1000);
    for (const e of enunciadosDelFinal(3)) r = reg.apuntar(r, 'enunciado', sucesoDe(e, e.operacion, 12345.6), 20000);
    const platillo = cajon.comprobar(cajon.poner(cajon.platilloNuevo({ manera: 'clic', cantidad: 5 }, 20000), '5c'), 26000).platillo;
    r = reg.apuntar(r, 'monedas', cajon.sucesoDe(platillo), 26000);
    assert.deepEqual(reg.comprobarArchivo(reg.archivo(r)), []);
    const resumen = reg.resumir(r);
    assert.deepEqual(resumen.enunciados.del_final.map((e) => [e.palabras, e.seg, e.acerto]), enunciadosDelFinal(3).map((e) => [e.palabras, 12.3, true]));
    assert.deepEqual(resumen.monedas.clic, { veces: 1, saltadas: 0, seg: 6, seg_por_cantidad: 6, seg_de_la_segunda: null, mediana_seg: 6, quitadas: 0, fuera: 0, correcciones: 0 });
    assert.deepEqual(Object.keys(sucesoDe(ENUNCIADOS[0], 'sumar', 5)).sort(), [...reg.camposDe('enunciado')].sort());
    // Una cantidad juntada lleva todos los campos menos «saltada»; una que se deja sin juntar, todos.
    assert.deepEqual(Object.keys(cajon.sucesoDe(platillo)).sort(), reg.camposDe('monedas').filter((c) => c !== 'saltada').sort());
    const atascado = cajon.soltarFuera(cajon.platilloNuevo({ manera: 'arrastre', cantidad: 135 }, 30000));
    const saltada = cajon.sucesoDeSaltada(atascado, 125000);
    assert.deepEqual(saltada, { manera: 'arrastre', cantidad: 135, ms: 95000, quitadas: 0, fuera: 1, saltada: true });
    assert.deepEqual(Object.keys(saltada).sort(), [...reg.camposDe('monedas')].sort());
    r = reg.apuntar(r, 'monedas', saltada, 125000);
    assert.deepEqual(reg.comprobarArchivo(reg.archivo(r)), []);
    assert.deepEqual([reg.resumir(r).monedas.arrastre.veces, reg.resumir(r).monedas.arrastre.saltadas], [0, 1]);
  });

  it('una sesión entera con sus piezas de medida sale en un solo archivo, que pasa el repaso', () => {
    const { archivo, resumen, sesion } = jugarConMedida(hilo, {
      puesto: 2, robot: 'medio', semilla: 11, puertas: [['operaciones', 180], ['decorar', 60], ['album', 30]], segPorPalabra: 0.8,
      fallaEnunciados: ['final-25-filas-de-lechugas', 'puerta-mesas-del-desayuno'], monedas: { clic: { seg: 9, quitadas: 1 }, arrastre: { seg: 14, quitadas: 0, fuera: 2 } },
    });
    assert.deepEqual(reg.comprobarArchivo(archivo), []);
    assert.equal(sesion.fase, 'terminar');
    assert.deepEqual(Object.keys(resumen.seg_por_fase), ['entrada', 'parte-a', 'parte-b', 'puertas', 'rato-final', 'monedas', 'enunciados', 'terminar']);
    // Las puertas: la primera, el sitio en el que estaba, el orden y los segundos.
    const ordenDelPuesto = datos.prototipo.puertas.ordenes[1];
    assert.equal(resumen.puertas.primera, 'operaciones');
    assert.equal(resumen.puertas.sitio_de_la_primera, ordenDelPuesto.indexOf('operaciones') + 1);
    assert.deepEqual(resumen.puertas.orden, ['operaciones', 'decorar', 'album']);
    assert.deepEqual(resumen.puertas.seg, { operaciones: 180, decorar: 60, album: 30 });
    // Los enunciados: los de la puerta en su fase y los tres del final en la suya.
    assert.deepEqual(resumen.enunciados.de_la_puerta.map((e) => e.id), enunciadosDeLaPuerta(2).map((e) => e.id));
    assert.deepEqual(resumen.enunciados.de_la_puerta.map((e) => e.acerto), enunciadosDeLaPuerta(2).map((e) => e.id !== 'puerta-mesas-del-desayuno'));
    assert.deepEqual(resumen.enunciados.del_final.map((e) => e.palabras), enunciadosDelFinal(2).map((e) => e.palabras));
    assert.deepEqual(resumen.enunciados.del_final.map((e) => e.seg), enunciadosDelFinal(2).map((e) => Math.round(e.palabras * 8) / 10));
    assert.deepEqual(resumen.enunciados.del_final.map((e) => e.acerto), enunciadosDelFinal(2).map((e) => e.palabras !== 25));
    assert.equal(resumen.enunciados.mas_lento_seg, 24);
    // Las monedas: dos y dos, con lo quitado y lo soltado fuera.
    assert.deepEqual(resumen.monedas.clic, { veces: 2, saltadas: 0, seg: 18, seg_por_cantidad: 9, seg_de_la_segunda: 9, mediana_seg: 9, quitadas: 2, fuera: 0, correcciones: 2 });
    assert.deepEqual(resumen.monedas.arrastre, { veces: 2, saltadas: 0, seg: 28, seg_por_cantidad: 14, seg_de_la_segunda: 14, mediana_seg: 14, quitadas: 0, fuera: 4, correcciones: 4 });
    assert.deepEqual(archivo.sucesos.filter((s) => s.tipo === 'monedas').map((s) => [s.manera, s.cantidad, s.fase]), cajon.ordenDelPuesto(2).map((o) => [o.manera, o.cantidad, 'monedas']));
    // Y lo de antes sigue ahí: las cuentas de las partes A y B son del mismo archivo.
    assert.ok(resumen.respuestas.respuestas >= 15);
    assert.ok(archivo.sucesos.some((s) => s.tipo === 'cuenta' && s.fase === 'parte-b'));
  });

  it('ninguna puerta da nada: tras cinco minutos de puertas y enunciados hay los mismos ladrillos y las mismas chispas', () => {
    const { sesion } = jugarConMedida(hilo, { puesto: 3, robot: 'medio', semilla: 5, puertas: [['operaciones', 290]] });
    const sucesos = sesion.registro.sucesos;
    const desde = sucesos.findIndex((s) => s.tipo === 'fase' && s.a === 'puertas');
    const hasta = sucesos.findIndex((s) => s.tipo === 'fase' && s.a === 'rato-final');
    const enMedio = sucesos.slice(desde + 1, hasta);
    assert.ok(enMedio.filter((s) => s.tipo === 'enunciado').length === 5);
    // Además de puertas y enunciados, el «Seguir» del resumen del timbre: el suceso «fase» que arranca el rato.
    assert.deepEqual(enMedio.filter((s) => s.tipo === 'fase').map((s) => [s.a, s.arranca]), [['puertas', true]]);
    assert.deepEqual([...new Set(enMedio.map((s) => s.tipo))].sort(), ['enunciado', 'fase', 'puerta'], 'en el rato de las puertas solo se apuntan puertas y enunciados');
    assert.ok(!enMedio.some((s) => ['recoge', 'farol', 'compra', 'cuenta', 'tarea'].includes(s.tipo)));
  });

  it('sin cajón de monedas la sesión no pasa por su fase, y el archivo es igual de bueno', () => {
    const { archivo, resumen } = jugarConMedida(hilo, { puesto: 7, robot: 'lento', semilla: 3, puertas: [['album', 100]] });
    assert.deepEqual(reg.comprobarArchivo(archivo), []);
    assert.ok(!Object.keys(resumen.seg_por_fase).includes('monedas'));
    assert.deepEqual([resumen.monedas.clic.veces, resumen.monedas.arrastre.veces], [0, 0]);
    assert.equal(resumen.enunciados.del_final.length, 3);
  });
});
