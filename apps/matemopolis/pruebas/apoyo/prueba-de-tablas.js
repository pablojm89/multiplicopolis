// pruebas/apoyo/prueba-de-tablas.js
// La prueba de un generador de tablas, escrita una vez para los dos que hay
// («tablas-del-2-5-y-10» y «tablas-del-3-4-y-6»). Cada archivo de pruebas la llama con lo que
// espera de su destreza: qué tablas, en qué lugares y qué hechos salen más veces.
// No es un archivo de pruebas: «node --test» no lo ejecuta.
//
// La prueba NO se fía de los datos que el generador guarda en la cuenta: lee el enunciado como
// lo leería un niño (los números que hay escritos), calcula la respuesta contando de uno en
// uno y, donde hay dibujo, cuenta además las cosas dibujadas.

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';

import { dibujarBandejas, prepararBandejas } from '../../actividades/visuales/bandejas.js';
import {
  SEMILLAS, anunciaLaOperacion, exigenciasDeSiempre, exigirEjemploDelMapa, exigirLugaresDelMapa,
  exigirQueSeNiega, numerosDe, semillasDeLaTanda,
} from './exigencias-de-calculo.js';

// Lo que la prueba sabe por su cuenta de las palabras de cada lugar.
const DUENOS = Object.freeze({
  rafa: { empieza: 'Rafa ', lugares: ['panaderia'] },
  yoli: { empieza: 'Yoli ', lugares: ['papeleria'] },
  cliente: { empieza: 'Un cliente ', lugares: ['panaderia', 'papeleria'] },
  cole: { empieza: 'El cole ', lugares: ['panaderia'] },
  maestra: { empieza: 'La seño ', lugares: ['papeleria'] },
});
const MOTIVOS = Object.freeze(['saca del horno', 'se lleva', 'pide', 'llena', 'quiere', 'tiene']);
const ESCENAS_POR_LUGAR = 3;
const GENERO = Object.freeze({
  molletes: 'm', picos: 'm', magdalenas: 'f', cuadernos: 'm', lápices: 'm', sobres: 'm', azulejos: 'm',
  bandejas: 'f', bolsas: 'f', cajas: 'f', estantes: 'm', paquetes: 'm', hileras: 'f',
  bandeja: 'f', bolsa: 'f', caja: 'f', estante: 'm', paquete: 'm', hilera: 'f', cliente: 'm', azulejo: 'm',
});
const COSAS = Object.freeze(['molletes', 'picos', 'magdalenas', 'cuadernos', 'lápices', 'sobres']);
const GRUPOS = Object.freeze(['bandejas', 'bolsas', 'cajas', 'estantes', 'paquetes']);

// ---------------------------------------------------------------------------------------------
// El segundo camino: contar de uno en uno, sin multiplicar ni dividir
// ---------------------------------------------------------------------------------------------

/** Cuántas cosas hay en «g» grupos de «c»: se ponen todas en fila y se cuentan. */
function contarTodo(g, c) {
  const fila = [];
  for (let grupo = 0; grupo < g; grupo += 1) for (let cosa = 0; cosa < c; cosa += 1) fila.push('·');
  return fila.length;
}

/** Cuántos grupos de «c» se llenan con «total» cosas: se van llenando hasta acabar. */
function llenarGrupos(total, c) {
  const monton = Array(total).fill('·');
  let llenos = 0;
  while (monton.length > 0) {
    assert.ok(monton.length >= c, `${total} en grupos de ${c} no sale justo`);
    monton.splice(0, c);
    llenos += 1;
  }
  return llenos;
}

/**
 * Lee el enunciado de una cuenta y devuelve lo que dice: en qué sentido va y sus dos números.
 * En una tienda son los dos únicos números de la situación; en la obra, la cuenta desnuda.
 */
function leerEnunciado(cuenta) {
  const alReves = cuenta.escalon === 3;
  if (cuenta.lugar === 'obra') {
    assert.deepEqual(cuenta.texto.situacion, [], `${cuenta.id}: en la ronda la cuenta va desnuda`);
    if (alReves) {
      const hueco = /^☐ × (\d+) = (\d+)$/.exec(cuenta.texto.pregunta);
      assert.ok(hueco, `${cuenta.id}: «${cuenta.texto.pregunta}» no es una cuenta con hueco`);
      return { alReves, c: Number(hueco[1]), total: Number(hueco[2]) };
    }
    const desnuda = /^(\d+) × (\d+)$/.exec(cuenta.texto.pregunta);
    assert.ok(desnuda, `${cuenta.id}: «${cuenta.texto.pregunta}» no es una cuenta desnuda`);
    return { alReves, g: Number(desnuda[1]), c: Number(desnuda[2]) };
  }
  const situacion = cuenta.texto.situacion.join(' ');
  const numeros = numerosDe(situacion);
  assert.equal(numeros.length, 2, `${cuenta.id}: la situación no tiene justo dos números: ${situacion}`);
  assert.deepEqual(numerosDe(cuenta.texto.pregunta), [], `${cuenta.id}: la pregunta lleva números`);
  return alReves ? { alReves, total: numeros[0], c: numeros[1] } : { alReves, g: numeros[0], c: numeros[1] };
}

/** La respuesta de lo leído, contando. */
function resolver(leido) {
  return leido.alReves ? llenarGrupos(leido.total, leido.c) : contarTodo(leido.g, leido.c);
}

/** Qué error es una respuesta, según las fórmulas de la ficha (sección 03, 3.13 y 3.14). */
function errorSegunLaFicha(leido, buena, x) {
  if (x === buena || x < 0) return null;
  if (leido.alReves) {
    if (x === leido.total - leido.c) return 'quita-una-sola-vez';
    if (x >= 1 && (x === buena + 1 || x === buena - 1)) return 'el-de-al-lado';
    return null;
  }
  if (x === leido.g + leido.c) return 'junta-los-dos-numeros';
  const vecinos = [[leido.g + 1, leido.c], [leido.g - 1, leido.c], [leido.g, leido.c + 1], [leido.g, leido.c - 1]]
    .filter(([g, c]) => g >= 0 && c >= 0)
    .map(([g, c]) => contarTodo(g, c));
  return vecinos.includes(x) ? 'el-de-al-lado' : null;
}

/** La solución del problema más pequeño, sacada de su propio texto y de lo leído en el enunciado. */
function pequenoPorOtroCamino(cuenta, leido) {
  const texto = cuenta.masPequeno.texto;
  const donde = `${cuenta.id}: problema más pequeño «${texto}»`;
  let m;
  if (leido.alReves) {
    const buena = llenarGrupos(leido.total, leido.c);
    if (cuenta.lugar === 'obra') {
      m = /^(\d+) × (\d+) = (\d+)\. ¿Cuánto falta hasta (\d+)\?$/.exec(texto);
      assert.ok(m, donde);
      const [k, c, gastados, total] = m.slice(1).map(Number);
      assert.deepEqual([c, total, gastados], [leido.c, leido.total, contarTodo(k, c)], donde);
      assert.ok([1, 2, 5].includes(k) && k < buena, `${donde}: no es más pequeño`);
      return total - gastados;
    }
    m = /^Llena (una? \p{L}+|(\d+) \p{L}+) de (\d+): pones (\d+)\. ¿Cuánt[oa]s \p{L}+ quedan\?$/u.exec(texto);
    assert.ok(m, donde);
    const k = m[2] === undefined ? 1 : Number(m[2]);
    assert.deepEqual([Number(m[3]), Number(m[4])], [leido.c, contarTodo(k, leido.c)], donde);
    assert.ok([1, 2, 5].includes(k) && k < buena, `${donde}: no es más pequeño`);
    return leido.total - Number(m[4]);
  }
  const { g, c } = leido;
  if ((m = /^Ninguna hilera de (\d+) azulejos\. ¿Cuántos azulejos hay\?$/.exec(texto))) {
    assert.deepEqual([g, Number(m[1])], [0, c], donde);
    return 0;
  }
  if ((m = /^Una sola hilera de (\d+) azulejos\. ¿Cuántos azulejos hay\?$/.exec(texto))) {
    assert.deepEqual([g, Number(m[1])], [1, c], donde);
    return c;
  }
  if ((m = /^(\d+) hileras vacías, sin azulejos\. ¿Cuántos azulejos hay\?$/.exec(texto))) {
    assert.deepEqual([Number(m[1]), c], [g, 0], donde);
    return 0;
  }
  if ((m = /^(\d+) hileras con un solo azulejo cada una\. ¿Cuántos azulejos hay\?$/.exec(texto))) {
    assert.deepEqual([Number(m[1]), c], [g, 1], donde);
    return g;
  }
  assert.ok(g >= 2 && c >= 2, donde);
  // Cuando la tabla hace de número de grupos («10 bandejas de 9»), el problema pequeño le da la
  // vuelta («es lo mismo que 9 bandejas de 10») y pide un hecho de esa tabla por 2 o por 5: nunca
  // manda contar por el número que no es de la tabla, y nunca pregunta por un solo grupo.
  // No se le da la vuelta cuando lo que cabe ya se cuenta fácil (2, 5 o 10): «5 bandejas de 10».
  const pideLaVuelta = cuenta.escalon === 2 && cuenta.datos.tabla === g && [5, 10].includes(g) && c !== g && ![2, 5, 10].includes(c);
  if ((m = /^Es lo mismo que (\d+) (\p{L}+) de (\d+)\. ¿Cuánt[oa]s \p{L}+ hay en (\d+) \2 de (\d+)\?$/u.exec(texto))) {
    const pocos = Number(m[4]);
    assert.deepEqual([Number(m[1]), Number(m[3]), Number(m[5])], [c, g, g], donde);
    assert.ok(pideLaVuelta, `${donde}: se le da la vuelta a una cuenta que no lo pide`);
    assert.ok([2, 5].includes(pocos) && pocos < c, `${donde}: no es más pequeño, o pregunta por un solo grupo`);
    assert.match(cuenta.pista, new RegExp(`cuenta de ${g} en ${g}`), `${donde}: la pista no cuenta por el número de la tabla`);
    // El dibujo del problema pequeño va girado como su texto, con los grupos por los que pregunta
    // (ronda 4: lo que se ve es su respuesta), y la comprobación va girada también.
    if (cuenta.dibujo) assert.deepEqual([cuenta.masPequeno.dibujo.grupos, cuenta.masPequeno.dibujo.cabe, cuenta.masPequeno.dibujo.tipo], [pocos, g, 'bandejas'], `${donde}: el dibujo del problema pequeño no está girado`);
    else assert.equal(cuenta.masPequeno.dibujo, undefined, donde);
    assert.equal(cuenta.comprobacion, `${Array(c).fill(g).join(' + ')} = ${contarTodo(g, c)}`, `${donde}: la comprobación suma por el número que la pista dice de evitar`);
    return contarTodo(pocos, g);
  }
  // Y al revés: si no se le da la vuelta, es que contar por «c» ya es de la tabla o es fácil.
  assert.ok(!pideLaVuelta, `${donde}: con la tabla del ${g} haciendo de grupos, el problema pequeño manda contar de ${c} en ${c}`);
  // Con dos grupos, «c y c más» sería la misma cuenta con otras palabras: se mira un grupo solo.
  if ((m = /^Mira una? \p{L}+ sol[oa]\. ¿Cuánt[oa]s \p{L}+ hay en (ella|él)\?$/u.exec(texto))) {
    assert.equal(g, 2, donde);
    assert.notEqual(c, contarTodo(g, c), `${donde}: el problema pequeño es la misma cuenta`);
    return c;
  }
  if ((m = /^Una? \p{L}+ tiene (\d+) \p{L}+\. ¿Cuánt[oa]s hay en dos \p{L}+\?$/u.exec(texto))) {
    assert.ok(g === 3 || g === 4, donde);
    assert.equal(Number(m[1]), c, donde);
    return contarTodo(2, c);
  }
  if ((m = /^Dos (\p{L}+) tienen (\d+) \p{L}+\. ¿Cuánt[oa]s hay en cuatro \1\?$/u.exec(texto))) {
    assert.deepEqual([g, Number(m[2])], [5, contarTodo(2, c)], donde);
    return contarTodo(4, c);
  }
  m = /^Empieza por 5 \p{L}+ de (\d+)\. ¿Cuánt[oa]s \p{L}+ son\?$/u.exec(texto);
  assert.ok(m, donde);
  assert.ok(g >= 6, donde);
  assert.equal(Number(m[1]), c, donde);
  return contarTodo(5, c);
}

/** La concordancia: «cuántos» o «cuántas», «un» o «una», según la palabra que sigue. */
function exigirConcordancia(texto, generoDeLasCosas, donde) {
  for (const [, final, palabra] of texto.matchAll(/[Cc]uánt(os|as) (\p{L}+)/gu)) {
    const genero = GENERO[palabra] ?? (palabra === 'hay' ? generoDeLasCosas : null);
    if (genero) assert.equal(final === 'as' ? 'f' : 'm', genero, `${donde}: «cuánt${final} ${palabra}» en «${texto}»`);
  }
  for (const [, articulo, palabra] of texto.matchAll(/\b([Uu]na?) (\p{L}+)/gu)) {
    if (GENERO[palabra]) assert.equal(articulo.toLowerCase() === 'una' ? 'f' : 'm', GENERO[palabra], `${donde}: «${articulo} ${palabra}» en «${texto}»`);
  }
  assert.doesNotMatch(texto, /\b1 (\p{L}+s)\b/u, `${donde}: un plural detrás de un 1 en «${texto}»`);
}

// ---------------------------------------------------------------------------------------------

/**
 * Registra las pruebas de un generador de tablas.
 *   modulo     el generador, ya cargado
 *   ruta       dónde está, dentro de actividades/generadores/
 *   tablas     las tablas de la destreza
 *   lugares    los lugares del apartado 4.3 del plan
 *   masVeces   los hechos que tienen que salir más o menos el doble: { 6: [7, 8, 9] }
 */
export function probarTablas(modulo, { ruta, tablas, lugares, masVeces = {} }) {
  const tablaDe = (variante) => Number(/(\d+)$/.exec(variante)[1]);
  const todasLasPistas = (cuenta) => [cuenta.pista, ...cuenta.errores.map((e) => modulo.reconocerError(cuenta, e.respuesta).pista)];

  describe(`Generador de «${modulo.destreza}»: lo que declara`, () => {
    test('ofrece lo que pide el contrato', () => {
      assert.equal(typeof modulo.destreza, 'string');
      assert.ok(Number.isInteger(modulo.version) && modulo.version >= 1);
      for (const funcion of ['generar', 'reconocerError', 'ejemplo', 'gemela']) assert.equal(typeof modulo[funcion], 'function', `no ofrece «${funcion}»`);
      assert.ok(Array.isArray(modulo.lugares) && modulo.variantes && modulo.errores);
    });

    test('sus variantes son una por tabla: directas en los escalones 1 y 2 y al revés en el 3', () => {
      assert.deepEqual(Object.keys(modulo.variantes), ['1', '2', '3']);
      assert.deepEqual([...modulo.variantes[1]], tablas.map((t) => `tabla-del-${t}`));
      assert.deepEqual([...modulo.variantes[2]], tablas.map((t) => `tabla-del-${t}`));
      assert.deepEqual([...modulo.variantes[3]], tablas.map((t) => `al-reves-del-${t}`));
    });

    test('su catálogo de errores trae una pista corta para cada uno, que no nombra la operación', () => {
      assert.deepEqual(Object.keys(modulo.errores).sort(), ['el-de-al-lado', 'junta-los-dos-numeros', 'quita-una-sola-vez']);
      for (const [codigo, pista] of Object.entries(modulo.errores)) {
        assert.ok(pista.split(/(?<=[.?!])\s+/).every((frase) => frase.split(/\s+/).length <= 12), `la pista de «${codigo}» es larga`);
        assert.equal(anunciaLaOperacion(pista), false, `la pista de «${codigo}» nombra la operación`);
      }
    });

    test('exigencia 9: el ejemplo resuelto es el del mapa de destrezas, y los lugares también', () => {
      exigirEjemploDelMapa(modulo);
      exigirLugaresDelMapa(modulo, lugares, ruta);
    });

    test('se niega a fabricar lo que no es suyo', () => {
      exigirQueSeNiega(modulo);
    });
  });

  describe(`Generador de «${modulo.destreza}»: ${SEMILLAS} semillas por escalón y lugar`, () => {
    for (const escalon of [1, 2, 3]) {
      for (const lugar of lugares) {
        test(`escalón ${escalon}, ${lugar}: las exigencias del apartado 5.4, la respuesta por otro camino y la gemela`, () => {
          const enLaObra = lugar === 'obra';
          const vistas = { variantes: new Set(), hechos: new Map(), ordenes: new Set(), duenos: new Set(), errores: new Set(), cuentas: new Set() };
          for (const semilla of semillasDeLaTanda()) {
            const pedido = { semilla, escalon, lugar, sinContar: false };
            const cuenta = modulo.generar(pedido);
            const donde = `${cuenta.id} (${lugar})`;
            exigenciasDeSiempre(modulo, cuenta, pedido);

            // 2. La solución es correcta, calculada contando, y el problema más pequeño también.
            const leido = leerEnunciado(cuenta);
            const buena = resolver(leido);
            const [clave] = Object.keys(cuenta.solucion);
            assert.equal(cuenta.solucion[clave], buena, `${donde}: la solución no es la que sale contando`);
            const [clavePequena] = Object.keys(cuenta.masPequeno.solucion);
            assert.equal(cuenta.masPequeno.solucion[clavePequena], pequenoPorOtroCamino(cuenta, leido), `${donde}: el problema más pequeño está mal resuelto`);
            const g = leido.alReves ? buena : leido.g;
            const { c } = leido;
            const total = leido.alReves ? leido.total : buena;
            assert.deepEqual(
              [cuenta.datos.grupos, cuenta.datos.cabe, cuenta.datos.total, cuenta.datos.sentido], [g, c, total, leido.alReves ? 'al-reves' : 'directa'],
              `${donde}: lo que guarda la cuenta no es lo que dice el enunciado`,
            );

            // 8. La variante que salió se respeta: la tabla es la suya. Y los números, los del escalón.
            const tabla = tablaDe(cuenta.variante);
            assert.ok(modulo.variantes[escalon].includes(cuenta.variante), donde);
            if (escalon === 1) {
              assert.ok(c === tabla && g >= 2 && g <= 5, `${donde}: no son de 2 a 5 grupos de ${tabla}`);
            } else if (escalon === 2) {
              assert.ok(g === tabla || c === tabla, `${donde}: no es de la tabla del ${tabla}`);
              const otro = c === tabla ? g : c;
              assert.ok(otro >= (enLaObra ? 0 : 2) && otro <= 10, `${donde}: la tabla va por ${otro}`);
              vistas.ordenes.add(g === c ? 'iguales' : c === tabla ? 'la-tabla-cabe' : 'la-tabla-son-los-grupos');
            } else {
              assert.ok(c === tabla && g >= 2 && g <= 10, `${donde}: no es al revés en la tabla del ${tabla}`);
            }
            const numero = escalon === 2 && c !== tabla ? c : g; // el que no es la tabla
            assert.equal(cuenta.datos.numero, numero, donde);
            assert.equal(cuenta.datos.tabla, tabla, donde);

            // El dibujo: a la vista en el escalón 1, tapado en el 2 de las tiendas y nada al revés.
            const conDibujo = escalon === 1 || (escalon === 2 && !enLaObra);
            assert.equal(cuenta.dibujo !== null, conDibujo, `${donde}: ${conDibujo ? 'le falta' : 'le sobra'} el dibujo`);
            if (cuenta.dibujo) {
              const d = prepararBandejas(cuenta.dibujo);
              assert.deepEqual([d.modo, d.grupos, d.cabe, d.tapadas], ['contar', g, c, escalon === 2], `${donde}: el dibujo no es el de la cuenta`);
              const dibujadas = (dibujarBandejas(cuenta.dibujo).match(/class="bj-cosa"/g) ?? []).length;
              // Tercer camino: con las bandejas a la vista, la respuesta es lo que hay dibujado.
              assert.equal(dibujadas, escalon === 1 ? buena : c, `${donde}: en el dibujo hay ${dibujadas} cosas`);
              if (!enLaObra) assert.ok(cuenta.texto.situacion.join(' ').includes(` ${d.nombre} `) && cuenta.texto.situacion.join(' ').includes(` ${d.cosas}`), `${donde}: el dibujo no habla de lo mismo`);
            }

            // 5. Ninguna cuenta al revés tiene doble lectura: sale justo, sin nada que sobre.
            if (leido.alReves) assert.equal(contarTodo(buena, c), total, `${donde}: sobra algo`);

            // Dueño y motivo: en una tienda, la cuenta es de alguien y no nombra la operación.
            if (enLaObra) {
              assert.equal(cuenta.quien, 'reme', `${donde}: la cuenta de la ronda no es de Reme`);
              assert.equal(cuenta.responder.casillas[0].unidad, '', donde);
            } else {
              const dueno = DUENOS[cuenta.quien];
              assert.ok(dueno && dueno.lugares.includes(lugar), `${donde}: «${cuenta.quien}» no pinta nada en ${lugar}`);
              const enunciado = [...cuenta.texto.situacion, cuenta.texto.pregunta].join(' ');
              assert.ok(enunciado.startsWith(dueno.empieza), `${donde}: el enunciado no empieza por su dueño: ${enunciado}`);
              assert.ok(MOTIVOS.some((motivo) => enunciado.includes(` ${motivo} `)), `${donde}: el enunciado no dice para qué: ${enunciado}`);
              assert.match(cuenta.texto.pregunta, /^¿Cuánt[oa]s \p{L}+ .+\?$/u, `${donde}: la pregunta no pregunta cuántos`);
              const unidad = cuenta.responder.casillas[0].unidad;
              assert.ok((leido.alReves ? GRUPOS : COSAS).includes(unidad), `${donde}: la unidad «${unidad}» no es la que toca`);
              assert.ok(cuenta.texto.pregunta.includes(` ${unidad} `), `${donde}: la pregunta no nombra lo que se responde`);
              for (const texto of [enunciado, cuenta.masPequeno.texto, ...todasLasPistas(cuenta)]) {
                assert.equal(anunciaLaOperacion(texto), false, `${donde}: se nombra la operación en «${texto}»`);
              }
              const generoDeLasCosas = GENERO[cuenta.masPequeno.unidad];
              assert.ok(generoDeLasCosas, `${donde}: el problema más pequeño no dice de qué habla`);
              for (const texto of [enunciado, cuenta.masPequeno.texto, ...todasLasPistas(cuenta)]) exigirConcordancia(texto, generoDeLasCosas, donde);
            }

            // 7, por otro camino: los errores son los de la ficha, con sus fórmulas, y manda el primero.
            const esperados = leido.alReves
              ? [[total - c, 'quita-una-sola-vez']]
              : [[g + c, 'junta-los-dos-numeros']];
            for (const [valor, codigo] of esperados) {
              const apuntado = cuenta.errores.find((e) => e.codigo === codigo);
              if (valor === buena) assert.equal(apuntado, undefined, `${donde}: apunta un error que da la solución`);
              else {
                assert.deepEqual(apuntado?.respuesta, { [clave]: valor }, `${donde}: no apunta «${codigo}» con su número`);
                assert.equal(cuenta.errores[0], apuntado, `${donde}: «${codigo}» no va el primero`);
              }
            }
            const elDeAlLado = cuenta.errores.find((e) => e.codigo === 'el-de-al-lado');
            if (elDeAlLado) assert.equal(errorSegunLaFicha(leido, buena, elDeAlLado.respuesta[clave]), 'el-de-al-lado', `${donde}: su «de al lado» no lo es`);
            else assert.ok(!leido.alReves && (g === 0 || c === 0), `${donde}: no apunta ningún «de al lado»`);
            for (let x = 0; x <= Math.max(total, buena) + 12; x += 1) {
              const visto = modulo.reconocerError(cuenta, { [clave]: x });
              assert.equal(visto?.codigo ?? null, errorSegunLaFicha(leido, buena, x), `${donde}: la respuesta ${x} no se reconoce como dice la ficha`);
              if (visto) {
                assert.ok(visto.pista && !/undefined|NaN/.test(visto.pista), donde);
                if (!enLaObra) exigirConcordancia(visto.pista, GENERO[cuenta.masPequeno.unidad], donde);
              }
            }
            for (const e of cuenta.errores) vistas.errores.add(e.codigo);

            // La gemela: la misma tabla y el mismo sentido, con otro número que no sea el vecino.
            const gemela = modulo.gemela(cuenta);
            assert.deepEqual([gemela.escalon, gemela.variante, gemela.lugar, gemela.sinContar], [escalon, cuenta.variante, lugar, false], `${donde}: la gemela no es de la misma forma`);
            const leidaGemela = leerEnunciado(gemela);
            const buenaGemela = resolver(leidaGemela);
            assert.equal(Object.values(gemela.solucion)[0], buenaGemela, `${donde}: la gemela está mal resuelta`);
            assert.notEqual(buenaGemela, buena, `${donde}: la gemela tiene la misma respuesta`);
            const gGemela = leidaGemela.alReves ? buenaGemela : leidaGemela.g;
            const numeroGemelo = escalon === 2 && leidaGemela.c !== tabla ? leidaGemela.c : gGemela;
            assert.ok(gGemela === tabla || leidaGemela.c === tabla, `${donde}: la gemela no es de la tabla del ${tabla}`);
            assert.ok(Math.abs(numeroGemelo - numero) >= 2, `${donde}: la gemela (${[...gemela.texto.situacion, gemela.texto.pregunta].join(' ')}) es la misma cuenta o su vecina`);
            if (semilla % 25 === 0) {
              exigenciasDeSiempre(modulo, gemela, { semilla: gemela.semilla, escalon, lugar, variante: cuenta.variante, sinContar: false });
              assert.deepEqual(modulo.gemela(cuenta), gemela, `${donde}: la gemela cambia de una vez a otra`);
              const otra = modulo.gemela(cuenta, semilla + 1);
              assert.ok(Math.abs(otra.datos.numero - numero) >= 2 && otra.variante === cuenta.variante, `${donde}: la segunda gemela no vale`);
            }

            vistas.variantes.add(cuenta.variante);
            vistas.duenos.add(cuenta.quien);
            vistas.cuentas.add([...cuenta.texto.situacion, cuenta.texto.pregunta].join(' '));
            const hecho = `${tabla} por ${numero}`;
            vistas.hechos.set(hecho, (vistas.hechos.get(hecho) ?? 0) + 1);
          }

          // 8. Entre todas las semillas salen todas las variantes… y todos los hechos del escalón.
          assert.deepEqual([...vistas.variantes].sort(), [...modulo.variantes[escalon]].sort(), 'no salen todas las variantes');
          const numeros = escalon === 1 ? [2, 3, 4, 5] : [...(escalon === 2 && enLaObra ? [0, 1] : []), 2, 3, 4, 5, 6, 7, 8, 9, 10];
          const esperados = tablas.flatMap((t) => numeros.map((n) => `${t} por ${n}`));
          assert.deepEqual([...vistas.hechos.keys()].sort(), esperados.sort(), 'no salen justo los hechos del escalón');
          if (escalon === 2) assert.deepEqual([...vistas.ordenes].sort(), ['iguales', 'la-tabla-cabe', 'la-tabla-son-los-grupos'], 'no sale en los dos órdenes');
          assert.equal(vistas.duenos.size, enLaObra ? 1 : ESCENAS_POR_LUGAR, 'no salen todos los dueños del lugar');
          assert.deepEqual([...vistas.errores].sort(), escalon === 3 ? ['el-de-al-lado', 'quita-una-sola-vez'] : ['el-de-al-lado', 'junta-los-dos-numeros'], 'no salen los dos errores de la ficha');

          // Los hechos difíciles salen más o menos el doble que los demás de su tabla (escalones 2 y 3).
          for (const t of tablas) {
            const veces = (n) => vistas.hechos.get(`${t} por ${n}`);
            const dificiles = escalon === 1 ? [] : (masVeces[t] ?? []);
            const corrientes = numeros.filter((n) => !dificiles.includes(n));
            const media = (lista) => lista.reduce((suma, n) => suma + veces(n), 0) / lista.length;
            const reparto = corrientes.map(veces);
            assert.ok(Math.max(...reparto) < 2 * Math.min(...reparto), `tabla del ${t}: unos hechos salen el doble que otros (${reparto})`);
            if (dificiles.length > 0) {
              const razon = media(dificiles) / media(corrientes);
              assert.ok(razon > 1.5 && razon < 2.6, `tabla del ${t}: los hechos difíciles salen ${razon.toFixed(2)} veces más`);
            }
          }
          console.log(`    ${modulo.destreza}, escalón ${escalon}, ${lugar}: ${SEMILLAS} semillas, ${vistas.hechos.size} hechos y ${vistas.cuentas.size} enunciados distintos`);
        });
      }
    }
  });

  describe(`Generador de «${modulo.destreza}»: la variante pedida y «sinContar»`, () => {
    test('exigencia 8: la variante que se pide es la que sale, en cada escalón y lugar', () => {
      let cuentas = 0;
      for (const escalon of [1, 2, 3]) {
        for (const lugar of lugares) {
          for (const variante of modulo.variantes[escalon]) {
            for (const sinContar of [false, true]) {
              for (let semilla = 1; semilla <= 400; semilla += 1) {
                const pedido = { semilla, escalon, lugar, variante, sinContar };
                const cuenta = modulo.generar(pedido);
                assert.equal(cuenta.variante, variante, `${cuenta.id}: no respeta la variante pedida`);
                exigenciasDeSiempre(modulo, cuenta, pedido);
                const leido = leerEnunciado(cuenta);
                const tabla = tablaDe(variante);
                assert.ok(leido.c === tabla || leido.g === tabla, `${cuenta.id}: se pidió la tabla del ${tabla}`);
                assert.equal(Object.values(cuenta.solucion)[0], resolver(leido), cuenta.id);
                // «sinContar»: el dibujo no deja contar la respuesta de uno en uno.
                assert.equal(cuenta.sinContar, sinContar, cuenta.id);
                if (cuenta.dibujo) {
                  const d = prepararBandejas(cuenta.dibujo);
                  assert.equal(d.tapadas, sinContar || escalon === 2, `${cuenta.id}: el dibujo ${d.tapadas ? 'está tapado' : 'deja contar'}`);
                  const dibujadas = (dibujarBandejas(cuenta.dibujo).match(/class="bj-cosa"/g) ?? []).length;
                  if (d.tapadas) assert.ok(dibujadas <= d.cabe, `${cuenta.id}: tapado y se ven ${dibujadas} cosas`);
                }
                cuentas += 1;
              }
            }
          }
        }
      }
      console.log(`    ${modulo.destreza}: ${cuentas} cuentas con la variante pedida`);
    });

    test('lo único que cambia con «sinContar» es el dibujo', () => {
      for (const lugar of lugares) {
        for (let semilla = 1; semilla <= 200; semilla += 1) {
          const a = modulo.generar({ semilla, escalon: 1, lugar, sinContar: false });
          const b = modulo.generar({ semilla, escalon: 1, lugar, sinContar: true });
          assert.deepEqual({ ...b, sinContar: false, dibujo: { ...b.dibujo, contables: true } }, a);
          assert.equal(b.dibujo.contables, false);
        }
      }
    });
  });
}

/** Busca la primera cuenta cuyo enunciado es el dicho. Para probar casos con nombre y apellidos. */
export function buscarCuenta(modulo, { escalon, lugar, pregunta, situacion = null }) {
  for (let semilla = 0; semilla < 20000; semilla += 1) {
    const cuenta = modulo.generar({ semilla, escalon, lugar });
    if (cuenta.texto.pregunta === pregunta && (situacion === null || cuenta.texto.situacion.join(' ') === situacion)) return cuenta;
  }
  throw new Error(`no sale ninguna cuenta «${situacion ?? ''} ${pregunta}» en el escalón ${escalon} de ${lugar}`);
}
