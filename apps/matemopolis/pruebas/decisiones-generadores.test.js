// Las decisiones 7, 8 y 10 de Pablo (30-11-2026), en los generadores y en los ajustes del piloto.
//
// Uso (desde apps/matemopolis/):  node --test pruebas/decisiones-generadores.test.js
//
// Lo que vigila (cada bloque falla si se deshace su arreglo):
//   7. En el piloto, el escalón 2 de las tablas del 3, el 4 y el 6 no lleva 7, 8 ni 9
//      (datos/prototipo.json, «ajustes_del_piloto»: «sinFactores»), en los tres lugares, en la
//      gemela y en «Enséñame uno». Sin el ajuste, el generador fabrica lo de su ficha (3.14).
//   8. La pista y el problema pequeño de una cuenta van por UN solo camino. Se mira en las cinco
//      destrezas, en todos sus escalones y lugares, con y sin los ajustes del piloto: el número
//      de «cuenta de 6 en 6» tiene que ser el del problema pequeño, y la parada o las partes de
//      sumar y restar, las mismas. También las pistas de los errores, que salen a la vez.
//   10. Los ejemplos de «Enséñame uno» de sumar y restar van de cabeza: tiras de diez y sueltos,
//      sin columna ni «me llevo una», por el mismo camino que la pista de su escalón.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { leerDatos, montarHilo } from '../herramientas/robot-prototipo.js';
import { GENERADORES } from '../sim/jornada.js';

const DATOS = leerDatos();
const AJUSTES = DATOS.prototipo.destrezas.ajustes_del_piloto.lista;
/** Lo que el hilo le pide a un generador, como «ajustesDe» de sim/jornada.js. */
const ajustesDe = (destreza, escalon, lugar) => Object.assign({}, ...AJUSTES
  .filter((a) => a.destreza === destreza && a.escalon === escalon && (!a.lugares || a.lugares.includes(lugar)))
  .map((a) => a.opciones));

const SIETE_OCHO_NUEVE = [7, 8, 9];
const TABLAS_346 = GENERADORES['tablas-del-3-4-y-6'];
const llevaSieteOchoNueve = (c) => SIETE_OCHO_NUEVE.includes(c.datos.grupos) || SIETE_OCHO_NUEVE.includes(c.datos.cabe);

// =============================================================================================
describe('Decisión 7. Tablas del 3, el 4 y el 6, escalón 2: sin 7, 8 ni 9 en el piloto', () => {
  it('el ajuste está en los datos, para el escalón 2 y en todos los lugares', () => {
    const ajuste = AJUSTES.find((a) => a.destreza === 'tablas-del-3-4-y-6');
    assert.ok(ajuste, 'no hay ajuste del piloto para las tablas del 3, el 4 y el 6');
    assert.equal(ajuste.escalon, 2);
    assert.deepEqual(ajuste.opciones, { sinFactores: [7, 8, 9] });
    assert.equal(ajuste.lugares, undefined, 'el ajuste no vale en todos los lugares (también en la ronda de obra)');
    for (const lugar of TABLAS_346.lugares) assert.deepEqual(ajustesDe('tablas-del-3-4-y-6', 2, lugar), { sinFactores: [7, 8, 9] }, lugar);
    // Los escalones 1 y 3 no cambian.
    assert.deepEqual(ajustesDe('tablas-del-3-4-y-6', 1, 'panaderia'), {});
    assert.deepEqual(ajustesDe('tablas-del-3-4-y-6', 3, 'panaderia'), {});
  });

  it('5000 semillas por lugar: ningún 7, 8 ni 9, ni en la cuenta ni en su gemela ni en su ejemplo; salen todos los demás', () => {
    for (const lugar of TABLAS_346.lugares) {
      const numeros = new Set();
      for (let semilla = 1; semilla <= 5000; semilla += 1) {
        const cuenta = TABLAS_346.generar({ semilla, escalon: 2, lugar, ...ajustesDe('tablas-del-3-4-y-6', 2, lugar) });
        const donde = `${cuenta.id} (${lugar})`;
        assert.equal(llevaSieteOchoNueve(cuenta), false, `${donde}: ${cuenta.datos.grupos} × ${cuenta.datos.cabe}`);
        // Segundo camino: el total, sumando lo de cada grupo.
        let suma = 0;
        for (let i = 0; i < cuenta.datos.grupos; i += 1) suma += cuenta.datos.cabe;
        assert.equal(Object.values(cuenta.solucion)[0], suma, donde);
        numeros.add(cuenta.datos.numero);
        if (semilla % 10 === 0) {
          const gemela = TABLAS_346.gemela(cuenta);
          assert.equal(llevaSieteOchoNueve(gemela), false, `${donde}: la gemela es ${gemela.datos.grupos} × ${gemela.datos.cabe}`);
        }
        const ej = TABLAS_346.ejemplo(2, cuenta);
        const enElEjemplo = [...ej.texto.situacion, ej.texto.pregunta, ...ej.pasos].join(' ').match(/\d+/g).map(Number);
        const factores = /(\d+) estantes con (\d+)/.exec(ej.texto.situacion[0]).slice(1).map(Number);
        assert.ok(!factores.some((n) => SIETE_OCHO_NUEVE.includes(n)), `${donde}: el ejemplo es «${ej.texto.situacion[0]}»`);
        assert.notEqual(Object.values(ej.solucion)[0], Object.values(cuenta.solucion)[0], `${donde}: el ejemplo da la misma respuesta`);
        assert.ok(enElEjemplo.length > 0);
      }
      const esperados = lugar === 'obra' ? [0, 1, 2, 3, 4, 5, 6, 10] : [2, 3, 4, 5, 6, 10];
      assert.deepEqual([...numeros].sort((a, b) => a - b), esperados, `${lugar}: salen ${[...numeros]}`);
    }
  });

  it('sin el ajuste, el generador sigue fabricando lo de su ficha (con 6 × 7, 6 × 8…)', () => {
    let conEsos = 0;
    for (let semilla = 1; semilla <= 2000; semilla += 1) {
      const sola = TABLAS_346.generar({ semilla, escalon: 2, lugar: 'papeleria' });
      const conNull = TABLAS_346.generar({ semilla, escalon: 2, lugar: 'papeleria', sinFactores: null });
      assert.deepEqual(conNull, sola, 'pedir «sinFactores: null» cambia la cuenta');
      assert.equal(sola.sinFactores, undefined);
      if (llevaSieteOchoNueve(sola)) conEsos += 1;
    }
    assert.ok(conEsos > 600, `solo ${conEsos} de 2000 llevan un 7, un 8 o un 9: ¿ha cambiado la ficha?`);
    // El ejemplo de siempre (el del mapa) sigue siendo «4 estantes con 8 cuadernos».
    assert.equal(TABLAS_346.ejemplo(2).texto.situacion[0], '4 estantes con 8 cuadernos cada uno:');
    assert.throws(() => TABLAS_346.generar({ semilla: 1, escalon: 2, lugar: 'obra', sinFactores: 'siete' }), RangeError);
  });

  it('por el hilo de verdad: los turnos de la Papelería en el escalón 2 no llevan 7, 8 ni 9', () => {
    const regla = {
      nueva: () => ({}), escalonDe: () => 2, apuntar: (estado) => ({ estado, cambio: null, escalon: 2 }),
      componer: (estado, { destrezas, cuantas }) => Array.from({ length: cuantas }, (_, i) => ({ destreza: destrezas[i % destrezas.length], escalon: 2 })),
    };
    const hilo = montarHilo(DATOS, { regla });
    let vistas = 0;
    for (let semilla = 1; semilla <= 60; semilla += 1) {
      let ahora = 2_000_000;
      let sesion = hilo.nueva({ puesto: 1, semilla, fecha: '2027-01-28', ahoraMs: ahora });
      const hacer = (accion, seg = 1) => { ahora += seg * 1000; const r = hilo.aplicar(sesion, accion, ahora); sesion = r.sesion; return r; };
      // La parte A deprisa, hasta la parte B.
      for (let i = 0; i < 80 && (sesion.fase === 'entrada' || sesion.fase === 'parte-a'); i += 1) {
        const e = hilo.vista(sesion).paso.espera;
        if (e.accion === 'pulsar') hacer({ tipo: 'pulsar', boton: e.boton });
        else if (e.accion === 'comprar') hacer({ tipo: 'comprar', obra: e.una_de ? 'panaderia' : e.obra });
        else if (e.accion === 'tarea') { hacer({ tipo: 'empezar-tarea' }); for (let k = 0; k < 60 && sesion.tarea; k += 1) hacer({ tipo: 'responder', respuesta: hilo.vista(sesion).tarea.cuenta.solucion }, 5); }
        else if (e.accion === 'inaugurar') hacer({ tipo: 'inaugurar', obra: hilo.vista(sesion).puede.inaugurar[0] });
        else if (e.accion === 'elegir') hacer({ tipo: 'elegir', lista: e.lista, valor: e.lista === 'figuritas' ? 2 : 1 });
        else hacer({ tipo: 'tic' }, 10);
      }
      assert.equal(sesion.fase, 'parte-b');
      hacer({ tipo: 'recoger-caja' });
      hacer({ tipo: 'empezar-fase' });
      assert.ok(hacer({ tipo: 'empezar-tarea', clase: 'turno', lugar: 'papeleria', llego_por: 'bocadillo' }).ok);
      for (let i = 0; i < 20 && sesion.tarea; i += 1) {
        const tarea = hilo.vista(sesion).tarea;
        if (tarea.cuenta.destreza === 'tablas-del-3-4-y-6') {
          vistas += 1;
          assert.equal(llevaSieteOchoNueve(tarea.cuenta), false, `${tarea.cuenta.id}: ${tarea.cuenta.datos.grupos} × ${tarea.cuenta.datos.cabe}`);
          assert.deepEqual(tarea.cuenta.sinFactores, [7, 8, 9]);
        }
        hacer({ tipo: 'responder', respuesta: tarea.cuenta.solucion }, 5);
      }
    }
    assert.ok(vistas >= 60, `solo han salido ${vistas} cuentas de las tablas del 3, el 4 y el 6: la prueba no mira nada`);
  });
});

// =============================================================================================
// Decisión 8: un solo camino. «pasoDe» lee de cuánto en cuánto cuenta un texto (la pista o el
// problema pequeño). Es un segundo camino: no usa nada del generador, solo lo que se lee.

/** De cuánto en cuánto va el camino de un texto de las tablas, las filas o el reparto, o null si no propone camino. */
function pasoDe(texto, cuenta) {
  const leer = [
    [/[Cc]uenta de (\d+) en \1/, (m) => Number(m[1])],
    [/^(?:Casi\. )?Empieza por \d+ \p{L}+ de (\d+)/u, (m) => Number(m[1])],
    [/^Es lo mismo que \d+ \p{L}+ de (\d+)\./u, (m) => Number(m[1])],
    [/^Una? \p{L}+ tiene (\d+)/u, (m) => Number(m[1])],
    [/^Dos \p{L}+ tienen (\d+)/u, (m) => Number(m[1]) / 2],
    [/^Dos \p{L}+ de (\d+) son/u, (m) => Number(m[1])],
    [/^Mira una? \p{L}+ sol[oa]\./u, () => cuenta.datos.cabe ?? cuenta.datos.porFila],
    [/^(?:Llena|Pon|Ve poniendo) (?:una?|dos|\d+)? ?\p{L}+ de (\d+)/u, (m) => Number(m[1])],
    [/Llena \p{L}+ de (\d+) hasta/u, (m) => Number(m[1])],
    [/[Cc]uenta saltos de (\d+)/, (m) => Number(m[1])],
    [/^(\d+) × (\d+) = \d+\. ¿Cuánto falta/, (m) => Number(m[2])],
    [/^En (?:una?|dos|\d+) \p{L}+ hay (\d+)/u, (m) => Number(m[1]) / (Number(/^En (\d+)/.exec(m[0])?.[1]) || 1)],
    [/de (\d+) en \1\./, (m) => Number(m[1])],
    [/\p{L}+ de (\d+)\. ¿Cuánt[oa]s \p{L}+ de \1 salen/u, (m) => Number(m[1])],
  ];
  for (const [patron, valor] of leer) {
    const m = patron.exec(texto);
    if (m) return valor(m);
  }
  return null;
}

/** Cuántos grupos manda llenar primero un texto: «Empieza por 5…», «… en dos estantes?». */
function empiezaPor(texto) {
  const m = /Empieza por (\d+) /.exec(texto) ?? /en (dos) \p{L}+\?$/u.exec(texto);
  return m ? (m[1] === 'dos' ? 2 : Number(m[1])) : null;
}

/** Todas las pistas que pueden salir a la vez que el problema pequeño: la de siempre y las de los errores. */
function pistasDe(g, cuenta) {
  const pistas = [{ de: 'pista', texto: cuenta.pista }];
  for (const error of cuenta.errores) {
    const visto = g.reconocerError(cuenta, error.respuesta);
    if (visto) pistas.push({ de: visto.codigo, texto: visto.pista });
  }
  return pistas;
}

/** El camino de sumar y restar: «sueltos», «paradas:40» o «partes», o null. */
function caminoDeCabeza(texto) {
  let m;
  if ((m = /Ve por paradas: de \d+ a (\d+)/.exec(texto))) return `paradas:${m[1]}`;
  if ((m = /para (?:llegar|bajar) a (\d+)\?/.exec(texto))) return `paradas:${m[1]}`;
  if (/Ve por partes|primero \d+\./.test(texto)) return 'partes';
  if (/sueltos/i.test(texto) && !/Abre/.test(texto)) return 'sueltos';
  return null;
}

const CUENTAS_POR_CASO = 300;

describe('Decisión 8. La pista y el problema pequeño van por el mismo camino', () => {
  for (const [destreza, g] of Object.entries(GENERADORES)) {
    it(`${destreza}: ${CUENTAS_POR_CASO} cuentas por escalón y lugar, con y sin los ajustes del piloto`, () => {
      let comparadas = 0;
      for (const escalon of [1, 2, 3]) {
        for (const lugar of g.lugares) {
          for (const conAjustes of [false, true]) {
            for (let semilla = 1; semilla <= CUENTAS_POR_CASO; semilla += 1) {
              const cuenta = g.generar({ semilla, escalon, lugar, ...(conAjustes ? ajustesDe(destreza, escalon, lugar) : {}) });
              const pequeno = cuenta.masPequeno?.texto;
              if (!pequeno) continue;
              const donde = `${cuenta.id} (${lugar}${conAjustes ? ', piloto' : ''})`;
              if (destreza === 'sumar-y-restar-de-cabeza-hasta-100') {
                const camino = caminoDeCabeza(pequeno);
                assert.ok(camino, `${donde}: no se lee el camino del problema pequeño «${pequeno}»`);
                for (const { de, texto } of pistasDe(g, cuenta)) {
                  if (de === 'pista' || camino === 'sueltos' || /la-decena|da-la-vuelta/.test(de)) {
                    assert.equal(caminoDeCabeza(texto), camino, `${donde}: «${texto}» (${de}) y «${pequeno}» van por caminos distintos`);
                    comparadas += 1;
                  }
                }
                continue;
              }
              const paso = pasoDe(pequeno, cuenta);
              for (const { de, texto } of pistasDe(g, cuenta)) {
                const suyo = pasoDe(texto, cuenta);
                if (suyo === null || paso === null) continue; // un diagnóstico («No son 4 y 8 más»), sin camino
                assert.equal(suyo, paso, `${donde}: «${texto}» (${de}) cuenta de ${suyo} en ${suyo} y «${pequeno}», de ${paso} en ${paso}`);
                const primero = empiezaPor(texto);
                if (primero !== null) assert.equal(empiezaPor(pequeno), primero, `${donde}: «${texto}» y «${pequeno}» no empiezan por lo mismo`);
                comparadas += 1;
              }
            }
          }
        }
      }
      assert.ok(comparadas > 500, `${destreza}: solo se han comparado ${comparadas} parejas: la prueba no mira nada`);
    });
  }

  it('«6 estantes con 8 cuadernos» y todos los de su tipo: «Empieza por 5 estantes de 8 y luego uno más»', () => {
    const vistos = new Set();
    for (const lugar of TABLAS_346.lugares) {
      for (let semilla = 1; semilla <= 4000; semilla += 1) {
        const cuenta = TABLAS_346.generar({ semilla, escalon: 2, lugar });
        const { grupos, cabe, tabla } = cuenta.datos;
        if (grupos !== tabla || !SIETE_OCHO_NUEVE.includes(cabe)) continue;
        vistos.add(`${lugar}:${grupos}×${cabe}`);
        const pocos = grupos === 6 ? 5 : 2;
        const verbo = lugar === 'obra' ? 'suma' : 'luego';
        assert.match(cuenta.pista, new RegExp(`^Empieza por ${pocos} \\p{L}+ de ${cabe} y ${verbo} `, 'u'), cuenta.id);
        assert.doesNotMatch(cuenta.pista, /cuenta de|Es como/i, cuenta.id);
        if (grupos === 6) assert.match(cuenta.masPequeno.texto, new RegExp(`^Empieza por 5 \\p{L}+ de ${cabe}\\.`, 'u'), cuenta.id);
        else assert.match(cuenta.masPequeno.texto, new RegExp(`tiene ${cabe} .*en dos `, 'u'), cuenta.id);
        // La cuenta resuelta (tras el segundo fallo) va por el mismo camino: de 8 en 8.
        assert.equal(cuenta.comprobacion, `${Array(grupos).fill(cabe).join(' + ')} = ${grupos * cabe}`, cuenta.id);
      }
    }
    assert.equal(vistos.size, 27, `solo han salido ${[...vistos].join(', ')}`);
  });

  it('«Enséñame uno» de las tablas del 3, el 4 y el 6 (escalón 2) va por el mismo camino que la pista', () => {
    // La pista de una cuenta de grupos cuenta de lo que cabe en lo que cabe («Cuenta de 6 en 6»), o
    // «empieza por 2 de 8 y luego otros 2» si en cada uno hay 7, 8 o 9. El ejemplo, igual: nunca
    // «la tabla del 4» para «4 estantes con 6». Con y sin el ajuste del piloto, en los tres lugares.
    const vistos = new Set();
    for (const lugar of TABLAS_346.lugares) {
      for (const opciones of [{}, { sinFactores: SIETE_OCHO_NUEVE }]) {
        for (let semilla = 0; semilla < 300; semilla += 1) {
          const c = TABLAS_346.generar({ semilla, escalon: 2, lugar, ...opciones });
          const e = TABLAS_346.ejemplo(2, c);
          const [grupos, cabe] = e.texto.situacion[0].match(/\d+/g).map(Number);
          const pasos = e.pasos.join(' ');
          vistos.add(`${grupos}×${cabe}`);
          assert.doesNotMatch(pasos, /La tabla del/, `${grupos} con ${cabe}: ${pasos}`);
          if (SIETE_OCHO_NUEVE.includes(cabe)) {
            assert.match(pasos, new RegExp(`Empiezo por 2 estantes de ${cabe}`), pasos);
          } else {
            assert.match(pasos, new RegExp(`Cuento de ${cabe} en ${cabe}`), pasos);
            const serie = Array.from({ length: grupos }, (_, i) => (i + 1) * cabe).join(', ');
            assert.ok(pasos.includes(`${serie}.`), `${grupos} con ${cabe}: falta «${serie}» en ${pasos}`);
          }
          assert.ok(e.pasos.at(-1).endsWith(`= ${grupos * cabe}.`), 'la última línea es la del mapa');
        }
      }
    }
    assert.deepEqual([...vistos].sort(), ['4×6', '4×8', '6×3']);
  });

  it('sumar y restar: «da la vuelta a las unidades» ya no dice «Abre una tira de diez»', () => {
    const g = GENERADORES['sumar-y-restar-de-cabeza-hasta-100'];
    let vistas = 0;
    for (const escalon of [2, 3]) {
      for (let semilla = 1; semilla <= 500; semilla += 1) {
        const cuenta = g.generar({ semilla, escalon, variante: 'resta-pasando-de-decena' });
        const error = cuenta.errores.find((e) => e.codigo === 'da-la-vuelta-a-las-unidades');
        const { pista } = g.reconocerError(cuenta, error.respuesta);
        assert.doesNotMatch(pista, /Abre una tira/, cuenta.id);
        assert.match(pista, escalon === 2 ? /^A \d+ sueltos? no se l[ea]s? pueden? quitar \d+\. Ve por paradas: de \d+ a \d+0, y lo que queda\.$/ : /^A \d+ sueltos? no se l[ea]s? pueden? quitar \d+\. Ve por partes: tiras de diez y sueltos\.$/, `${cuenta.id}: «${pista}»`);
        vistas += 1;
      }
    }
    assert.ok(vistas === 1000);
    assert.doesNotMatch(g.errores['da-la-vuelta-a-las-unidades'], /Abre una tira/);
  });
});

// =============================================================================================
describe('Decisión 10. «Enséñame uno» de sumar y restar va de cabeza', () => {
  const g = GENERADORES['sumar-y-restar-de-cabeza-hasta-100'];

  /** Comprueba cada igualdad escrita en un paso («82 − 30 = 52») y cada «de 38 a 40 sumo 2». */
  function exigirPasosVerdad(paso, donde) {
    for (const m of paso.matchAll(/(\d+) ([+−]) (\d+) = (\d+)/g)) {
      const [a, b, r] = [Number(m[1]), Number(m[3]), Number(m[4])];
      assert.equal(m[2] === '+' ? a + b : a - b, r, `${donde}: «${paso}»`);
    }
    let m;
    if ((m = /de (\d+) a (\d+) (sumo|quito) (\d+)/.exec(paso))) assert.equal(Math.abs(Number(m[2]) - Number(m[1])), Number(m[4]), `${donde}: «${paso}»`);
    if ((m = /(\d+) y (\d+) son (\d+)/.exec(paso))) assert.equal(Number(m[1]) + Number(m[2]), Number(m[3]), `${donde}: «${paso}»`);
    if ((m = /a (\d+) le quito (\d+) y quedan (\d+)/.exec(paso))) assert.equal(Number(m[1]) - Number(m[2]), Number(m[3]), `${donde}: «${paso}»`);
  }

  it('todos los ejemplos, de los tres escalones y de las dos operaciones, van de cabeza y por el camino de la pista', () => {
    const vistos = new Set();
    for (const escalon of [1, 2, 3]) {
      for (let semilla = 1; semilla <= 600; semilla += 1) {
        const cuenta = g.generar({ semilla, escalon });
        const ej = g.ejemplo(escalon, cuenta);
        const donde = `${cuenta.id}, ejemplo «${ej.texto.pregunta}»`;
        vistos.add(ej.texto.pregunta);
        assert.equal(ej.estilo, 'de-cabeza', donde);
        const todo = ej.pasos.join(' ');
        assert.doesNotMatch(todo, /me llevo|llevada|escribo el|en columna|decenas/i, `${donde}: «${todo}»`);
        // El mismo camino que la pista de su escalón: solo sueltos, por paradas o por partes.
        const camino = { 1: /solo sueltos/, 2: /^Voy por paradas: de \d+ a \d+0 /, 3: /^Primero las tiras de diez: /}[escalon];
        assert.match(ej.pasos[0], camino, `${donde}: «${ej.pasos[0]}»`);
        if (escalon === 2) {
          // La parada del ejemplo es la decena por la que pasa su cuenta, como en la pista.
          const [, a, , b] = /^(\d+) ([+−]) (\d+)$/.exec(ej.texto.pregunta).map((x, i) => (i === 2 ? x : Number(x)));
          const suma = ej.texto.pregunta.includes('+');
          const parada = suma ? a - (a % 10) + 10 : a - (a % 10);
          assert.match(ej.pasos[0], new RegExp(`de ${a} a ${parada} `), donde);
          assert.ok(b > Math.abs(parada - a), donde);
        }
        for (const paso of ej.pasos) exigirPasosVerdad(paso, donde);
        // La última línea es la cuenta entera, y su resultado es la solución.
        const m = /^(\d+) ([+−]) (\d+) = (\d+)\.$/.exec(ej.pasos[ej.pasos.length - 1]);
        assert.ok(m, donde);
        assert.equal(Number(m[4]), ej.solucion.resultado, donde);
      }
    }
    assert.equal(vistos.size, 12, `solo se han visto ${[...vistos].join(', ')}`);
  });

  it('los ejemplos del mapa conservan su enunciado, su respuesta y su última línea', () => {
    const delMapa = DATOS.mapa?.destrezas ?? null;
    const ejemplos = [g.ejemplo(1), g.ejemplo(2), g.ejemplo(3)];
    assert.deepEqual(ejemplos.map((e) => e.texto.pregunta), ['56 + 3', '38 + 7', '82 − 35']);
    assert.deepEqual(ejemplos.map((e) => e.pasos[e.pasos.length - 1]), ['56 + 3 = 59.', '38 + 7 = 45.', '82 − 35 = 47.']);
    assert.deepEqual(g.ejemplo(2).pasos, ['Voy por paradas: de 38 a 40 sumo 2.', 'De los 7 quedan 5 por sumar: de 40 a 45.', '38 + 7 = 45.']);
    assert.deepEqual(g.ejemplo(3).pasos, ['Primero las tiras de diez: 82 − 30 = 52.', 'Luego los sueltos: 52 − 5 = 47.', '82 − 35 = 47.']);
    assert.ok(delMapa === null || Array.isArray(delMapa));
  });
});
