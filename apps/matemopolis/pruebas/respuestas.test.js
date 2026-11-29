// pruebas/respuestas.test.js
// Las dos formas de responder del prototipo (tarea 6 de la entrega 0): «teclear un número» y
// «marcar en un dibujo». Se prueba:
//   · la mitad sin pantalla, con cuentas de ejemplo hechas a mano con la forma del contrato;
//   · la mitad de pantalla, con una pantalla de mentira (clics y teclas);
//   · y, cuando existan, todas las cuentas de todos los generadores de actividades/generadores/.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import * as teclear from '../actividades/respuestas/teclear-numero.js';
import * as marcar from '../actividades/respuestas/marcar-dibujo.js';
import { dibujarBandejas, prepararBandejas, medidasDeBandejas } from '../actividades/visuales/bandejas.js';
import { cuentasDeEjemplo } from './apoyo/cuentas-de-ejemplo.js';
import { crearPantalla } from './apoyo/pantalla-de-mentira.js';

const AQUI = dirname(fileURLToPath(import.meta.url));
const JUEGO = join(AQUI, '..');
const FORMAS = { 'teclear-numero': teclear, 'marcar-dibujo': marcar };
const {
  repartoJusto, repartoConResto, repartoConRestoSinContar, cuantasHacenFalta, tablaConBandejas,
  tablaTapada, tablaAlReves, filasParaLlenar, filasTapadas, restaDeCabeza,
} = cuentasDeEjemplo;

/** Congela un dato entero, por dentro también: si una función lo toca, la prueba revienta. */
function congelar(dato) {
  if (dato && typeof dato === 'object' && !Object.isFrozen(dato)) {
    Object.freeze(dato);
    Object.values(dato).forEach(congelar);
  }
  return dato;
}

/** Aplica una lista de gestos desde la respuesta vacía, sin dejar que nada se toque por dentro. */
function responder(forma, cuenta, gestos, desde = forma.nueva(cuenta)) {
  let estado = congelar(desde);
  for (const gesto of gestos) estado = congelar(forma.aplicar(estado, congelar({ ...gesto })));
  return estado;
}

const cifras = (numero) => [...String(numero)].map((c) => ({ tipo: 'cifra', cifra: Number(c) }));

/**
 * Lo que la tarea 6 pide de cualquier cuenta, venga de donde venga:
 * la respuesta vacía no se puede confirmar, los gestos de la buena dan «bien» y los de cada
 * error típico dan «mal». Devuelve cuántos errores típicos ha repasado.
 */
function comprobarCuenta(cuenta, etiqueta) {
  const forma = FORMAS[cuenta.responder?.forma];
  assert.ok(forma, `${etiqueta}: forma de responder desconocida «${cuenta.responder?.forma}»`);
  assert.deepEqual(
    cuenta.responder.casillas.map((c) => c.id).sort(), Object.keys(cuenta.solucion).sort(),
    `${etiqueta}: las casillas de la respuesta no son las de la solución`,
  );

  // 1. Vacía: no se puede confirmar.
  const vacia = forma.nueva(cuenta);
  assert.equal(forma.lista(vacia), false, `${etiqueta}: la respuesta vacía se puede confirmar`);
  assert.equal(forma.vacia(vacia), true, etiqueta);

  // 2. La buena: sus gestos dan «bien», y a medio camino todavía no se puede confirmar.
  const gestos = forma.gestosPara(cuenta, cuenta.solucion);
  assert.ok(gestos.length > 0, `${etiqueta}: la respuesta buena no tiene gestos`);
  const corte = gestos.map((g) => g.tipo).lastIndexOf('siguiente');
  if (corte >= 0) {
    // Hasta el último cambio de casilla: la última queda en blanco.
    const aMedias = responder(forma, cuenta, gestos.slice(0, corte + 1));
    assert.equal(forma.lista(aMedias), false, `${etiqueta}: una respuesta a medias se puede confirmar`);
  }
  const buena = responder(forma, cuenta, gestos);
  assert.equal(forma.lista(buena), true, `${etiqueta}: la respuesta buena no se puede confirmar`);
  assert.deepEqual(forma.leer(buena), cuenta.solucion, `${etiqueta}: lo leído no es la solución`);
  assert.deepEqual(forma.corregir(cuenta, forma.leer(buena)), { bien: true, motivo: null, casillas: [] }, etiqueta);
  assert.equal(typeof forma.decir(buena), 'string');

  // 3. Cada error típico: sus gestos dan «mal».
  for (const error of cuenta.errores ?? []) {
    const mala = responder(forma, cuenta, forma.gestosPara(cuenta, error.respuesta));
    assert.equal(forma.lista(mala), true, `${etiqueta}: el error «${error.codigo}» no se puede confirmar`);
    const veredicto = forma.corregir(cuenta, forma.leer(mala));
    assert.equal(veredicto.bien, false, `${etiqueta}: el error «${error.codigo}» se da por bueno`);
    assert.equal(veredicto.motivo, 'valor', etiqueta);
    assert.ok(veredicto.casillas.length > 0, etiqueta);
    // Donde la respuesta equivocada se puede dar tal cual, lo leído es justo ese error.
    const talCual = forma === teclear || marcar.sePuedeDar(cuenta, error.respuesta);
    if (talCual) assert.deepEqual(forma.leer(mala), error.respuesta, `${etiqueta}: el error «${error.codigo}» no se lee como se dio`);
  }

  // 4. Tecleando sale también cualquier cuenta: es la forma alternativa del mapa de destrezas.
  if (forma !== teclear) {
    const tecleada = responder(teclear, cuenta, teclear.gestosPara(cuenta, cuenta.solucion));
    assert.deepEqual(teclear.leer(tecleada), cuenta.solucion, `${etiqueta}: tecleando no sale la solución`);
    assert.equal(teclear.corregir(cuenta, teclear.leer(tecleada)).bien, true, etiqueta);
  }

  // 5. El problema más pequeño se puede responder tecleando.
  const pequena = teclear.cuentaDelProblemaPequeno(cuenta);
  if (pequena) {
    const dicha = responder(teclear, pequena, teclear.gestosPara(pequena, pequena.solucion));
    assert.equal(teclear.corregir(pequena, teclear.leer(dicha)).bien, true, `${etiqueta}: el problema más pequeño no se puede responder`);
  }

  // 6. Si trae dibujo, se puede dibujar; y si no deja contar, la respuesta no está a la vista.
  if (cuenta.dibujo) {
    const d = prepararBandejas(cuenta.dibujo);
    const svg = dibujarBandejas(cuenta.dibujo);
    assert.match(svg, /^<svg /, etiqueta);
    if (d.tapadas) {
      const cosasALaVista = (svg.match(/class="bj-cosa"/g) ?? []).length;
      assert.ok(cosasALaVista <= d.cabe, `${etiqueta}: con «tapadas» se ven ${cosasALaVista} cosas`);
    }
  }
  return (cuenta.errores ?? []).length;
}

// =====================================================================
describe('Formas de responder: las cuentas de ejemplo', () => {
  for (const [nombre, cuenta] of Object.entries(cuentasDeEjemplo)) {
    test(`${nombre}: la buena da «bien», cada error típico da «mal» y la vacía no se confirma`, () => {
      comprobarCuenta(congelar(structuredClone(cuenta)), nombre);
    });
  }

  test('las dos formas ofrecen lo que pide el contrato, con su mismo nombre', () => {
    for (const [nombre, forma] of Object.entries(FORMAS)) {
      assert.equal(forma.forma, nombre);
      for (const funcion of ['nueva', 'aplicar', 'lista', 'leer', 'corregir', 'gestosPara', 'decir', 'montar']) {
        assert.equal(typeof forma[funcion], 'function', `${nombre} no tiene «${funcion}»`);
      }
    }
  });

  test('las formas son las del mapa de destrezas para las cinco destrezas del prototipo', () => {
    const mapa = JSON.parse(readFileSync(join(JUEGO, 'datos', 'mapa-destrezas.json'), 'utf8'));
    const cinco = ['filas-por-columnas', 'tablas-del-2-5-y-10', 'tablas-del-3-4-y-6', 'repartir-en-cajas-con-resto', 'sumar-y-restar-de-cabeza-hasta-100'];
    for (const id of cinco) {
      const destreza = mapa.destrezas.find((d) => d.id === id);
      assert.ok(destreza, `el mapa no trae «${id}»`);
      for (const nombre of [destreza.respuesta, ...destreza.respuestas_alternativas]) {
        assert.ok(FORMAS[nombre], `«${id}» pide la forma «${nombre}», que el prototipo no tiene`);
      }
    }
    for (const cuenta of Object.values(cuentasDeEjemplo)) {
      const destreza = mapa.destrezas.find((d) => d.id === cuenta.destreza);
      assert.ok([destreza.respuesta, ...destreza.respuestas_alternativas].includes(cuenta.responder.forma), cuenta.id);
    }
  });
});

// =====================================================================
describe('Teclear un número, sin pantalla', () => {
  test('se escribe de izquierda a derecha, hasta cuatro cifras', () => {
    const e = responder(teclear, restaDeCabeza, cifras(123456));
    assert.equal(e.valores.resultado, '1234');
    assert.deepEqual(teclear.leer(e), { resultado: 1234 });
  });

  test('los ceros a la izquierda no cuentan, pero el cero solo sí es una respuesta', () => {
    assert.deepEqual(teclear.leer(responder(teclear, restaDeCabeza, cifras('0047'))), { resultado: 47 });
    const cero = responder(teclear, restaDeCabeza, cifras('0'));
    assert.equal(teclear.lista(cero), true);
    assert.deepEqual(teclear.leer(cero), { resultado: 0 });
    assert.deepEqual(teclear.leer(responder(teclear, restaDeCabeza, cifras('000'))), { resultado: 0 });
  });

  test('Retroceso borra la última cifra; con la casilla en blanco vuelve a la de antes', () => {
    const dos = { ...repartoConResto, responder: { forma: 'teclear-numero', casillas: repartoConResto.responder.casillas } };
    let e = responder(teclear, dos, [...cifras(27), { tipo: 'borrar' }]);
    assert.equal(e.valores.llenas, '2');
    e = responder(teclear, dos, [{ tipo: 'siguiente' }, ...cifras(3), { tipo: 'borrar' }], e);
    assert.equal(e.activa, 'sobran');
    assert.equal(e.valores.sobran, '');
    e = responder(teclear, dos, [{ tipo: 'borrar' }], e);
    assert.equal(e.activa, 'llenas', 'con la casilla en blanco, Retroceso vuelve a la anterior');
    assert.equal(e.valores.llenas, '2', 'y no borra nada de ella');
    const quieto = teclear.nueva(dos);
    assert.equal(teclear.aplicar(quieto, { tipo: 'borrar' }), quieto, 'borrar sin nada escrito no cambia nada');
  });

  test('con dos casillas, el tabulador pasa de una a otra y hacen falta las dos', () => {
    const dos = { ...repartoConResto, responder: { forma: 'teclear-numero', casillas: repartoConResto.responder.casillas } };
    let e = responder(teclear, dos, cifras(2));
    assert.equal(teclear.lista(e), false, 'con una casilla en blanco no se puede confirmar');
    assert.deepEqual(teclear.leer(e), { llenas: 2, sobran: null });
    e = responder(teclear, dos, [{ tipo: 'siguiente' }, ...cifras(3)], e);
    assert.equal(teclear.lista(e), true);
    assert.deepEqual(teclear.leer(e), { llenas: 2, sobran: 3 });
    assert.equal(responder(teclear, dos, [{ tipo: 'siguiente' }], e).activa, 'llenas', 'el tabulador da la vuelta');
    assert.equal(responder(teclear, dos, [{ tipo: 'anterior' }, { tipo: 'anterior' }], e).activa, 'sobran');
    assert.equal(responder(teclear, dos, [{ tipo: 'casilla', id: 'llenas' }], e).activa, 'llenas');
    assert.equal(teclear.decir(e), 'llenas: 2 bolsas; sobran: 3 molletes');
  });

  test('con una sola casilla el tabulador no hace nada', () => {
    const e = teclear.nueva(restaDeCabeza);
    assert.equal(teclear.aplicar(e, { tipo: 'siguiente' }), e);
  });

  test('corregir solo mira el resultado, casilla por casilla, y dice cuáles fallan', () => {
    assert.deepEqual(teclear.corregir(repartoConResto, { llenas: 2, sobran: 3 }), { bien: true, motivo: null, casillas: [] });
    assert.deepEqual(teclear.corregir(repartoConResto, { sobran: 3, llenas: 2 }), { bien: true, motivo: null, casillas: [] });
    assert.deepEqual(teclear.corregir(repartoConResto, { llenas: 3, sobran: 0 }), { bien: false, motivo: 'valor', casillas: ['llenas', 'sobran'] });
    assert.deepEqual(teclear.corregir(repartoConResto, { llenas: 2, sobran: 2 }), { bien: false, motivo: 'valor', casillas: ['sobran'] });
    // Dos caminos distintos hasta la misma respuesta se corrigen igual.
    const directo = responder(teclear, restaDeCabeza, cifras(47));
    const conRodeo = responder(teclear, restaDeCabeza, [...cifras(53), { tipo: 'borrar' }, { tipo: 'borrar' }, ...cifras(47)]);
    assert.deepEqual(teclear.corregir(restaDeCabeza, teclear.leer(conRodeo)), teclear.corregir(restaDeCabeza, teclear.leer(directo)));
  });

  test('una respuesta a medias no se corrige: nunca puede contar como fallo', () => {
    assert.throws(() => teclear.corregir(repartoConResto, { llenas: 2, sobran: null }), /a medias/);
    assert.throws(() => teclear.corregir(repartoConResto, { llenas: 2 }), /a medias/);
    assert.throws(() => teclear.corregir(repartoConResto, null), TypeError);
    assert.throws(() => teclear.corregir({ responder: restaDeCabeza.responder }, { resultado: 47 }), TypeError);
  });

  test('si la casilla trae una lista de unidades, hay que elegir una, y una unidad equivocada se dice', () => {
    const conUnidad = {
      responder: { forma: 'teclear-numero', casillas: [{ id: 'valla', unidad: 'metros', unidades: ['metros', 'postes', 'rollos'] }] },
      solucion: { valla: 20 },
    };
    let e = responder(teclear, conUnidad, cifras(20));
    assert.equal(teclear.lista(e), false, 'falta la unidad');
    e = responder(teclear, conUnidad, [{ tipo: 'unidad', unidad: 'postes' }], e);
    assert.equal(teclear.lista(e), true);
    assert.deepEqual(teclear.leer(e), { valla: 20, unidades: { valla: 'postes' } });
    assert.deepEqual(teclear.corregir(conUnidad, teclear.leer(e)), { bien: false, motivo: 'unidad', casillas: ['valla'] });
    e = responder(teclear, conUnidad, [{ tipo: 'unidad', id: 'valla', unidad: 'metros' }], e);
    assert.equal(teclear.corregir(conUnidad, teclear.leer(e)).bien, true);
    assert.equal(teclear.decir(e), '20 metros');
    assert.throws(() => teclear.aplicar(e, { tipo: 'unidad', unidad: 'litros' }), RangeError);
    const robot = responder(teclear, conUnidad, teclear.gestosPara(conUnidad, { valla: 20 }));
    assert.equal(teclear.corregir(conUnidad, teclear.leer(robot)).bien, true, 'el robot también elige la unidad');
  });

  test('se niega con gestos que no existen y con números que no se pueden teclear', () => {
    const e = teclear.nueva(restaDeCabeza);
    assert.throws(() => teclear.aplicar(e, { tipo: 'arrastrar' }), TypeError);
    assert.throws(() => teclear.aplicar(e, {}), TypeError);
    assert.throws(() => teclear.aplicar(e, { tipo: 'cifra', cifra: 12 }), RangeError);
    assert.throws(() => teclear.aplicar(e, { tipo: 'cifra', cifra: 'a' }), RangeError);
    assert.throws(() => teclear.aplicar(e, { tipo: 'casilla', id: 'otra' }), RangeError);
    assert.throws(() => teclear.gestosPara(restaDeCabeza, { resultado: -3 }), RangeError);
    assert.throws(() => teclear.gestosPara(restaDeCabeza, { resultado: 4.5 }), RangeError);
    assert.throws(() => teclear.gestosPara(restaDeCabeza, { resultado: 10000 }), RangeError);
    assert.throws(() => teclear.nueva({ responder: { casillas: [] } }), TypeError);
    assert.throws(() => teclear.nueva({ responder: { casillas: [{ id: 'a' }, { id: 'a' }] } }), TypeError);
  });

  test('la respuesta a medio escribir se puede guardar como texto y retomar', () => {
    const mitad = responder(teclear, restaDeCabeza, cifras(4));
    const retomada = JSON.parse(JSON.stringify(mitad));
    assert.deepEqual(retomada, mitad);
    assert.deepEqual(teclear.leer(responder(teclear, restaDeCabeza, cifras(7), retomada)), { resultado: 47 });
  });

  test('lo que se dice en voz alta', () => {
    assert.equal(teclear.decir(teclear.nueva(cuantasHacenFalta)), 'sin escribir');
    assert.equal(teclear.decir(responder(teclear, cuantasHacenFalta, cifras(7))), '7 cajas');
    assert.equal(teclear.decir(responder(teclear, restaDeCabeza, cifras(47))), '47');
    assert.equal(teclear.rotuloDe({ id: 'hacenFalta' }), 'hacen falta');
    assert.equal(teclear.rotuloDe({ id: 'sobran', rotulo: 'lo que sobra' }), 'lo que sobra');
  });

  test('el problema más pequeño se convierte en una cuenta que se teclea', () => {
    const pequena = teclear.cuentaDelProblemaPequeno(repartoConResto);
    assert.equal(pequena.texto.pregunta, 'Con 2 bolsas llenas llevas 8. ¿Cuántos faltan hasta 11?');
    assert.deepEqual(pequena.solucion, { faltan: 3 });
    assert.deepEqual(pequena.responder, { forma: 'teclear-numero', casillas: [{ id: 'faltan', unidad: '' }] });
    assert.equal(teclear.cuentaDelProblemaPequeno({ id: 'x' }), null);
  });
});

// =====================================================================
describe('Marcar en un dibujo, sin pantalla', () => {
  test('la primera casilla sale del dibujo y las demás se teclean', () => {
    const partes = marcar.partesDe(repartoConResto);
    assert.equal(partes.marcada.id, 'llenas');
    assert.deepEqual(partes.tecleadas.map((c) => c.id), ['sobran']);
    assert.equal(partes.dibujo.modo, 'llenar');
    assert.equal(marcar.partesDe(filasParaLlenar).marcada.id, 'filas');
    assert.equal(marcar.partesDe(filasParaLlenar).dibujo.ofrecidas, 5, 'tres filas y dos de más');
  });

  test('la cuenta puede decir a las claras qué casilla sale del dibujo', () => {
    const alReves = { ...repartoConResto, responder: { forma: 'marcar-dibujo', casillas: [{ id: 'sobran', unidad: 'molletes' }, { id: 'llenas', unidad: 'bolsas', origen: 'dibujo' }] } };
    assert.equal(marcar.partesDe(alReves).marcada.id, 'llenas');
    const e = responder(marcar, alReves, marcar.gestosPara(alReves, alReves.solucion));
    assert.deepEqual(marcar.leer(e), { llenas: 2, sobran: 3 });
    // Si todas se teclean, el dibujo solo ayuda a pensar y no se lee.
    const soloTeclado = { ...filasParaLlenar, responder: { forma: 'marcar-dibujo', casillas: [{ id: 'total', unidad: 'molletes', origen: 'teclado' }] }, solucion: { total: 12 } };
    assert.equal(marcar.partesDe(soloTeclado).marcada, null);
    const f = responder(marcar, soloTeclado, [{ tipo: 'llenar' }, { tipo: 'llenar' }, { tipo: 'siguiente' }, ...cifras(12)]);
    assert.deepEqual(marcar.leer(f), { total: 12 });
    assert.equal(marcar.lista(f), true);
    assert.equal(marcar.corregir(soloTeclado, marcar.leer(f)).bien, true);
    assert.equal(marcar.corregir(soloTeclado, marcar.leer(responder(marcar, soloTeclado, marcar.gestosPara(soloTeclado, { total: 12 })))).bien, true);
  });

  test('un clic llena una bolsa y otro clic en la misma la vacía', () => {
    let e = responder(marcar, repartoConResto, [{ tipo: 'marcar', indice: 3 }]);
    assert.deepEqual(e.orden, [3]);
    e = responder(marcar, repartoConResto, [{ tipo: 'marcar', indice: 0 }, { tipo: 'marcar', indice: 3 }], e);
    assert.deepEqual(e.orden, [0]);
    assert.throws(() => marcar.aplicar(e, { tipo: 'marcar', indice: 99 }), RangeError);
    assert.throws(() => marcar.aplicar(e, { tipo: 'marcar' }), RangeError);
  });

  test('la barra espaciadora llena la primera vacía y Retroceso vacía la última que se llenó', () => {
    let e = responder(marcar, repartoJusto, [{ tipo: 'marcar', indice: 1 }, { tipo: 'llenar' }, { tipo: 'llenar' }]);
    assert.deepEqual(e.orden, [1, 0, 2]);
    e = responder(marcar, repartoJusto, [{ tipo: 'borrar' }], e);
    assert.deepEqual(e.orden, [1, 0]);
    e = responder(marcar, repartoJusto, [{ tipo: 'vaciar' }, { tipo: 'vaciar' }], e);
    assert.deepEqual(e.orden, []);
    assert.equal(marcar.aplicar(e, { tipo: 'vaciar' }), e, 'vaciar sin nada lleno no cambia nada');
  });

  test('con el montón a la vista no se llenan más bolsas de las que salen', () => {
    // 11 molletes en bolsas de 4: dos llenas, una a medias y el montón vacío.
    const tres = responder(marcar, repartoConResto, [{ tipo: 'llenar' }, { tipo: 'llenar' }, { tipo: 'llenar' }]);
    assert.deepEqual(tres.orden, [0, 1, 2]);
    const cuatro = marcar.aplicar(tres, { tipo: 'llenar' });
    assert.equal(cuatro, tres, 'con el montón vacío, otro clic no hace nada');
    assert.deepEqual(marcar.leer(tres), { llenas: 2, sobran: null }, 'la bolsa a medias no cuenta como llena');
  });

  test('con el saco cerrado cuenta cada bolsa pulsada: ahí sí se puede contar una de más', () => {
    const tres = responder(marcar, repartoConRestoSinContar, [{ tipo: 'llenar' }, { tipo: 'llenar' }, { tipo: 'llenar' }, { tipo: 'siguiente' }, ...cifras(0)]);
    assert.deepEqual(marcar.leer(tres), { llenas: 3, sobran: 0 });
    assert.deepEqual(marcar.corregir(repartoConRestoSinContar, marcar.leer(tres)), { bien: false, motivo: 'valor', casillas: ['llenas', 'sobran'] });
    for (const error of repartoConRestoSinContar.errores) assert.equal(marcar.sePuedeDar(repartoConRestoSinContar, error.respuesta), true);
    assert.equal(marcar.sePuedeDar(repartoConResto, { llenas: 3, sobran: 0 }), false, 'con el montón a la vista no hay tercera bolsa llena');
    assert.equal(marcar.sePuedeDar(repartoConResto, { llenas: 1, sobran: 7 }), true);
    assert.equal(marcar.sePuedeDar(repartoConResto, { llenas: 40, sobran: 0 }), false);
  });

  test('vacía o a medias no se puede confirmar', () => {
    assert.equal(marcar.lista(marcar.nueva(repartoConResto)), false);
    assert.equal(marcar.lista(responder(marcar, repartoConResto, [{ tipo: 'llenar' }, { tipo: 'llenar' }])), false, 'falta lo que sobra');
    assert.equal(marcar.lista(responder(marcar, repartoConResto, [{ tipo: 'siguiente' }, ...cifras(3)])), false, 'falta llenar alguna bolsa');
    assert.equal(marcar.lista(responder(marcar, repartoJusto, [{ tipo: 'llenar' }])), true, 'sin casilla que teclear basta con el dibujo');
    assert.equal(marcar.vacia(marcar.nueva(repartoConResto)), true);
    assert.equal(marcar.vacia(responder(marcar, repartoConResto, [{ tipo: 'llenar' }])), false);
  });

  test('las cifras solo escriben cuando el recuadro azul está en la casilla', () => {
    const enDibujo = responder(marcar, repartoConResto, [{ tipo: 'llenar' }]);
    assert.equal(marcar.aplicar(enDibujo, { tipo: 'cifra', cifra: 3 }), enDibujo, 'en el dibujo, una cifra no hace nada');
    const enCasilla = responder(marcar, repartoConResto, [{ tipo: 'siguiente' }, ...cifras(3)], enDibujo);
    assert.equal(enCasilla.activa, 'sobran');
    assert.deepEqual(marcar.leer(enCasilla), { llenas: 1, sobran: 3 });
    assert.throws(() => marcar.aplicar(enDibujo, { tipo: 'cifra', cifra: 33 }), RangeError);
  });

  test('Retroceso deshace por orden: la cifra, la vuelta al dibujo y la última bolsa', () => {
    let e = responder(marcar, repartoConResto, [{ tipo: 'llenar' }, { tipo: 'llenar' }, { tipo: 'siguiente' }, ...cifras(3)]);
    e = responder(marcar, repartoConResto, [{ tipo: 'borrar' }], e);
    assert.equal(e.teclas.valores.sobran, '');
    assert.equal(e.activa, 'sobran');
    e = responder(marcar, repartoConResto, [{ tipo: 'borrar' }], e);
    assert.equal(e.activa, marcar.EN_EL_DIBUJO);
    assert.deepEqual(e.orden, [0, 1]);
    e = responder(marcar, repartoConResto, [{ tipo: 'borrar' }], e);
    assert.deepEqual(e.orden, [0]);
  });

  test('«Listo» va del dibujo a la casilla y vuelve; un clic en el dibujo también vuelve', () => {
    let e = responder(marcar, repartoConResto, [{ tipo: 'llenar' }, { tipo: 'siguiente' }]);
    assert.equal(e.activa, 'sobran');
    assert.equal(responder(marcar, repartoConResto, [{ tipo: 'siguiente' }], e).activa, marcar.EN_EL_DIBUJO);
    assert.equal(responder(marcar, repartoConResto, [{ tipo: 'anterior' }], e).activa, marcar.EN_EL_DIBUJO);
    assert.equal(responder(marcar, repartoConResto, [{ tipo: 'casilla', id: 'dibujo' }], e).activa, marcar.EN_EL_DIBUJO);
    e = responder(marcar, repartoConResto, [{ tipo: 'llenar' }], e);
    assert.equal(e.activa, marcar.EN_EL_DIBUJO);
    assert.deepEqual(e.orden, [0, 1]);
    assert.equal(responder(marcar, repartoConResto, [{ tipo: 'casilla', id: 'sobran' }], e).activa, 'sobran');
    const sinCasillas = marcar.nueva(repartoJusto);
    assert.equal(marcar.aplicar(sinCasillas, { tipo: 'siguiente' }), sinCasillas);
  });

  test('corregir no mira cómo se ha llegado: da igual qué bolsas y en qué orden', () => {
    const unas = responder(marcar, repartoConRestoSinContar, [{ tipo: 'marcar', indice: 5 }, { tipo: 'marcar', indice: 1 }, { tipo: 'siguiente' }, ...cifras(3)]);
    const otras = responder(marcar, repartoConRestoSinContar, marcar.gestosPara(repartoConRestoSinContar, repartoConRestoSinContar.solucion));
    assert.deepEqual(marcar.leer(unas), marcar.leer(otras));
    assert.equal(marcar.corregir(repartoConRestoSinContar, marcar.leer(unas)).bien, true);
  });

  test('se niega sin dibujo de bandejas y con gestos que no existen', () => {
    assert.throws(() => marcar.nueva(cuantasHacenFalta), TypeError);
    assert.throws(() => marcar.nueva({ ...repartoJusto, dibujo: { tipo: 'monedas' } }), TypeError);
    assert.throws(() => marcar.aplicar(marcar.nueva(repartoJusto), { tipo: 'arrastrar' }), TypeError);
    assert.throws(() => marcar.gestosPara(repartoJusto, { llenas: 99 }), RangeError);
    assert.throws(() => marcar.gestosPara(repartoJusto, { llenas: -1 }), RangeError);
    assert.throws(() => marcar.partesDe({ ...repartoJusto, responder: { forma: 'marcar-dibujo', casillas: [{ id: 'llenas', origen: 'voz' }] } }), RangeError);
  });

  test('la respuesta a medias se puede guardar como texto y retomar', () => {
    const mitad = responder(marcar, repartoConResto, [{ tipo: 'llenar' }, { tipo: 'llenar' }, { tipo: 'siguiente' }]);
    const retomada = JSON.parse(JSON.stringify(mitad));
    assert.deepEqual(retomada, JSON.parse(JSON.stringify(mitad)));
    const fin = responder(marcar, repartoConResto, cifras(3), retomada);
    assert.deepEqual(marcar.leer(fin), { llenas: 2, sobran: 3 });
    assert.equal(marcar.corregir(repartoConResto, marcar.leer(fin)).bien, true);
  });

  test('lo que se dice en voz alta', () => {
    const e = responder(marcar, repartoConResto, marcar.gestosPara(repartoConResto, repartoConResto.solucion));
    assert.equal(marcar.decir(e), 'Quedan 3 por colocar. 2 de 5 bolsas con algo dentro. sobran: 3 molletes.');
  });

  test('la casilla y su teclado van al lado o debajo, donde el dibujo cabe y se ve más grande', () => {
    const filas = marcar.partesDe(filasParaLlenar).dibujo;
    assert.equal(marcar.colocar(filas, { ancho: 688, alto: 600 }, true).alLado, true, 'un dibujo estrecho deja sitio al lado');
    const muchas = prepararBandejas({ tipo: 'bandejas', nombre: 'bolsas', cabe: 6, hay: 59, contables: true });
    assert.equal(marcar.colocar(muchas, { ancho: 400, alto: 600 }, true).alLado, false, 'en un sitio estrecho, debajo');
    assert.deepEqual(marcar.colocar(muchas, { ancho: 688, alto: 600 }, false), { alLado: false, anchoMax: 688, altoMax: 462 }, 'sin casilla, todo el sitio es del dibujo');
    // Con los números de las destrezas del prototipo, el dibujo cabe siempre en el sitio que se le deja
    // en la pantalla de la maqueta (688 × 600 unidades), y las cosas no bajan de 22 unidades.
    for (const cabe of [2, 3, 4, 5, 6, 10]) {
      for (const llenas of [2, 5, 9]) {
        for (const contables of [true, false]) {
          const hay = llenas * cabe + cabe - 1;
          if (hay > 59) continue;
          const dibujo = prepararBandejas({ tipo: 'bandejas', nombre: 'bolsas', cabe, hay, contables });
          const lugar = marcar.colocar(dibujo, { ancho: 688, alto: 600 }, true);
          const m = medidasDeBandejas(dibujo, {}, { ...lugar, pulsables: true });
          assert.ok(m.ancho <= lugar.anchoMax && m.alto <= lugar.altoMax, `${hay} en bolsas de ${cabe}: ${m.ancho} × ${m.alto} no cabe en ${lugar.anchoMax} × ${lugar.altoMax}`);
          assert.ok(m.cosa >= 22, `${hay} en bolsas de ${cabe}: las cosas miden ${m.cosa}`);
        }
      }
    }
  });
});

// =====================================================================
describe('Formas de responder: ninguna mira el reloj, el azar ni nada global', () => {
  const sinComentarios = (texto) => texto.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/([^:'"`])\/\/.*$/gm, '$1');
  const PROHIBIDO = /\b(document|window|globalThis|navigator|localStorage|sessionStorage|Date|performance|setTimeout|setInterval|requestAnimationFrame|fetch)\b|Math\.random/;
  for (const archivo of ['actividades/respuestas/teclear-numero.js', 'actividades/respuestas/marcar-dibujo.js', 'actividades/visuales/bandejas.js']) {
    test(`${archivo} no usa la hora del ordenador, ni el azar, ni la página por su cuenta`, () => {
      const codigo = sinComentarios(readFileSync(join(JUEGO, archivo), 'utf8'));
      const hallado = PROHIBIDO.exec(codigo);
      assert.equal(hallado, null, `aparece «${hallado?.[0]}»`);
    });
  }

  test('el dibujo de bandejas no depende de las formas de responder', () => {
    const codigo = readFileSync(join(JUEGO, 'actividades/visuales/bandejas.js'), 'utf8');
    assert.doesNotMatch(codigo, /^import /m);
  });
});

// =====================================================================
describe('Teclear un número, con pantalla (de mentira)', () => {
  function montar(cuenta, opciones) {
    const pantalla = crearPantalla();
    const avisos = { cambios: [], confirmadas: [] };
    const forma = teclear.montar(pantalla.sitio, cuenta, {
      alCambiar: (estado, gesto) => avisos.cambios.push(gesto),
      alConfirmar: (respuesta) => avisos.confirmadas.push(respuesta),
    }, opciones);
    return { ...pantalla, avisos, forma };
  }
  const casillasDe = (p) => p.sitio.querySelectorAll('[data-casilla]');

  test('solo con teclado: las cifras escriben, Retroceso borra e Intro confirma', () => {
    const p = montar(restaDeCabeza);
    for (const tecla of ['5', '3', 'Backspace', 'Backspace', '4', '7']) assert.equal(p.teclear(tecla).defaultPrevented, true);
    assert.equal(casillasDe(p)[0].textContent, '47');
    assert.deepEqual(p.avisos.confirmadas, []);
    p.teclear('Enter');
    assert.deepEqual(p.avisos.confirmadas, [{ resultado: 47 }]);
    assert.equal(p.avisos.cambios.length, 6);
  });

  test('solo con ratón: el teclado de la pantalla y el botón «Comprobar»', () => {
    const p = montar(restaDeCabeza);
    p.pulsar(p.boton('5'));
    p.pulsar(p.boton('Borrar'));
    p.pulsar(p.boton('4'));
    p.pulsar(p.boton('7'));
    p.pulsar(p.boton('Comprobar'));
    assert.deepEqual(p.avisos.confirmadas, [{ resultado: 47 }]);
  });

  test('tiene las diez cifras, «Borrar» con su tecla y «Comprobar» con la suya', () => {
    const p = montar(restaDeCabeza);
    for (let cifra = 0; cifra <= 9; cifra += 1) assert.ok(p.boton(String(cifra)), `falta la tecla ${cifra}`);
    assert.equal(p.boton('Borrar').textContent, 'BorrarRetroceso');
    assert.equal(p.boton('Comprobar').textContent, 'ComprobarIntro');
  });

  test('una respuesta vacía no se puede confirmar, ni con Intro ni con el botón', () => {
    const p = montar(restaDeCabeza);
    p.teclear('Enter');
    p.pulsar(p.boton('Comprobar'));
    assert.deepEqual(p.avisos.confirmadas, []);
    assert.deepEqual(p.avisos.cambios, []);
  });

  test('avisa de todo lo que el niño toca, cambie o no la respuesta', () => {
    const pantalla = crearPantalla();
    const tocado = [];
    const cambiado = [];
    teclear.montar(pantalla.sitio, restaDeCabeza, { alTocar: (g) => tocado.push(g.tipo), alCambiar: (e, g) => cambiado.push(g.tipo) });
    for (const tecla of ['Backspace', 'Enter', '4', '7', 'Enter', '9']) pantalla.teclear(tecla);
    assert.deepEqual(tocado, ['borrar', 'confirmar', 'cifra', 'cifra', 'confirmar']);
    assert.deepEqual(cambiado, ['cifra', 'cifra']);
  });

  test('con dos casillas: a medias no se confirma, y el tabulador pasa a la segunda', () => {
    const dos = { ...repartoConResto, responder: { forma: 'teclear-numero', casillas: repartoConResto.responder.casillas } };
    const p = montar(dos);
    p.teclear('2');
    p.teclear('Enter');
    assert.deepEqual(p.avisos.confirmadas, [], 'falta la segunda casilla');
    p.teclear('Tab');
    assert.equal(p.doc.activeElement, casillasDe(p)[1], 'el foco pasa a la segunda casilla');
    p.teclear('3');
    p.teclear('Enter');
    assert.deepEqual(p.avisos.confirmadas, [{ llenas: 2, sobran: 3 }]);
  });

  test('un clic en una casilla la elige', () => {
    const dos = { ...repartoConResto, responder: { forma: 'teclear-numero', casillas: repartoConResto.responder.casillas } };
    const p = montar(dos);
    p.pulsar(casillasDe(p)[1]);
    p.pulsar(p.boton('3'));
    p.pulsar(casillasDe(p)[0]);
    p.pulsar(p.boton('2'));
    p.pulsar(p.boton('Comprobar'));
    assert.deepEqual(p.avisos.confirmadas, [{ llenas: 2, sobran: 3 }]);
  });

  test('después de confirmar se queda quieta: un segundo Intro no confirma dos veces', () => {
    const p = montar(restaDeCabeza);
    p.teclear('5');
    p.teclear('3');
    p.teclear('Enter');
    p.teclear('Enter');
    p.teclear('9');
    p.pulsar(p.boton('Comprobar'));
    assert.deepEqual(p.avisos.confirmadas, [{ resultado: 53 }]);
    assert.equal(casillasDe(p)[0].textContent, '53');
  });

  test('enseñar una respuesta: queda a un lado, en gris, y hay casilla nueva', () => {
    const p = montar(restaDeCabeza);
    p.teclear('5');
    p.teclear('3');
    p.teclear('Enter');
    p.forma.ensenar({ resultado: 53 });
    assert.equal(casillasDe(p)[0].textContent, '');
    assert.match(p.sitio.textContent, /Antes has puesto53/);
    assert.doesNotMatch(p.sitio.textContent, /mal|Mal|incorrect|✗|✘/);
    p.teclear('4');
    p.teclear('7');
    p.teclear('Enter');
    assert.deepEqual(p.avisos.confirmadas, [{ resultado: 53 }, { resultado: 47 }]);
  });

  test('con dos casillas, tras enseñar una respuesta el foco vuelve a la primera', () => {
    const dos = { ...repartoConResto, responder: { forma: 'teclear-numero', casillas: repartoConResto.responder.casillas } };
    const p = montar(dos);
    for (const tecla of ['3', 'Tab', '0', 'Enter']) p.teclear(tecla);
    assert.equal(p.doc.activeElement, casillasDe(p)[1]);
    p.forma.ensenar({ llenas: 3, sobran: 0 });
    assert.equal(p.doc.activeElement, casillasDe(p)[0]);
    assert.match(p.sitio.textContent, /Antes has puesto3 bolsas y 0 molletes/, 'cada número con lo que es');
    p.teclear('2');
    // En un navegador, el tabulador lleva el foco de la primera casilla a la segunda.
    casillasDe(p)[1].focus();
    p.teclear('3');
    p.teclear('Enter');
    assert.deepEqual(p.avisos.confirmadas, [{ llenas: 3, sobran: 0 }, { llenas: 2, sobran: 3 }]);
  });

  test('Intro y las cifras sobre otro botón o sobre un campo de texto no son para la forma', () => {
    const p = montar(restaDeCabeza);
    p.teclear('4');
    const ayuda = p.doc.createElement('button');
    p.doc.body.append(ayuda);
    ayuda.focus();
    assert.equal(p.teclear('Enter').defaultPrevented, false, 'Intro sobre «Ayuda» es de «Ayuda»');
    assert.deepEqual(p.avisos.confirmadas, []);
    const campo = p.doc.createElement('input');
    p.doc.body.append(campo);
    campo.focus();
    assert.equal(p.teclear('7').defaultPrevented, false);
    assert.equal(casillasDe(p)[0].textContent, '4');
    assert.equal(p.teclear('7', { ctrlKey: true, target: p.doc.body }).defaultPrevented, false, 'Control+7 es del navegador');
    assert.equal(p.teclear('a', { target: p.doc.body }).defaultPrevented, false, 'las letras quedan libres para los atajos');
  });

  test('precipitada («Léelo con calma»): la casilla se vacía en el acto, lo tecleado no se pierde y «Comprobar» espera', () => {
    // Lo que hace la pantalla de la tarea tras «Léelo con calma»: la respuesta precipitada no
    // cuenta, la casilla se vacía EN EL ACTO («calma(true)») y durante segundo y medio no se
    // confirma; después («calma(false)») sí. Si la cifra se quedara dentro, las de la buena se
    // pegarían a ella: «4» y luego «47» darían «447». Y lo que el niño teclea en ese segundo y
    // medio no se pierde: se queda escrito.
    const p = montar(restaDeCabeza);
    const buena = restaDeCabeza.solucion.resultado;
    p.teclear('4');
    p.teclear('Enter');
    assert.deepEqual(p.avisos.confirmadas, [{ resultado: 4 }]);
    assert.equal(teclear.corregir(restaDeCabeza, p.avisos.confirmadas[0]).bien, false);
    p.forma.calma(true);
    assert.equal(casillasDe(p)[0].textContent, '', 'la cifra precipitada sigue a la vista');
    assert.match(p.sitio.textContent, /Léelo con calma/, 'se dice junto a la casilla');
    assert.equal(p.forma.raiz.classList.contains('resp-en-calma'), true, 'el botón de comprobar se ve apagado');
    assert.doesNotMatch(p.sitio.textContent, /Antes has puesto/, 'una precipitada no cuenta: no se enseña como «antes has puesto»');
    // Lo que se teclea durante la calma entra en la casilla…
    for (const cifra of String(buena)) p.teclear(cifra);
    assert.equal(casillasDe(p)[0].textContent, String(buena), 'lo tecleado durante la calma se pierde');
    // …pero todavía no se confirma, ni con Intro ni con el botón.
    p.teclear('Enter');
    p.pulsar(p.boton('Comprobar'));
    assert.equal(p.avisos.confirmadas.length, 1, 'se ha confirmado durante la calma');
    assert.match(p.sitio.textContent, /Léelo con calma/);
    p.forma.calma(false);
    assert.equal(p.forma.raiz.classList.contains('resp-en-calma'), false);
    assert.doesNotMatch(p.sitio.textContent, /Léelo con calma/);
    assert.equal(casillasDe(p)[0].textContent, String(buena));
    p.teclear('Enter');
    assert.deepEqual(p.avisos.confirmadas[1], { resultado: buena });
    assert.equal(teclear.corregir(restaDeCabeza, p.avisos.confirmadas[1]).bien, true);
  });

  test('bloquear la deja quieta y soltar la despierta', () => {
    const p = montar(restaDeCabeza);
    p.forma.bloquear();
    p.teclear('4');
    p.pulsar(p.boton('7'));
    assert.equal(casillasDe(p)[0].textContent, '');
    p.forma.bloquear(false);
    p.teclear('4');
    assert.equal(casillasDe(p)[0].textContent, '4');
  });

  test('quitar la forma la borra de la pantalla y deja de escuchar el teclado', () => {
    const p = montar(restaDeCabeza);
    assert.equal(p.cuantosOyentes(), 1);
    p.forma.quitar();
    assert.equal(p.cuantosOyentes(), 0);
    assert.equal(p.sitio.querySelectorAll('button').length, 0);
    p.teclear('4');
    assert.deepEqual(p.avisos.cambios, []);
  });

  test('retoma una respuesta a medio escribir', () => {
    const mitad = JSON.parse(JSON.stringify(responder(teclear, restaDeCabeza, cifras(4))));
    const p = montar(restaDeCabeza, { estado: mitad });
    assert.equal(casillasDe(p)[0].textContent, '4');
    p.teclear('7');
    p.teclear('Enter');
    assert.deepEqual(p.avisos.confirmadas, [{ resultado: 47 }]);
    assert.deepEqual(p.forma.estado().valores, { resultado: '47' });
  });

  test('los estilos se ponen una sola vez aunque se monten dos formas', () => {
    const p = montar(restaDeCabeza);
    teclear.montar(p.sitio, cuantasHacenFalta, {});
    assert.equal(p.doc.head.querySelectorAll('style[data-respuestas]').length, 1);
  });

  test('los textos de la pantalla son cortos: doce palabras como mucho', () => {
    const p = montar(restaDeCabeza);
    const nota = p.sitio.querySelectorAll('p').map((el) => el.textContent).filter(Boolean);
    assert.ok(nota.includes('Escribe el número y pulsa Intro'));
    for (const frase of nota) assert.ok(frase.split(/\s+/).length <= 12, frase);
  });
});

// =====================================================================
describe('Marcar en un dibujo, con pantalla (de mentira)', () => {
  function montar(cuenta, opciones) {
    const pantalla = crearPantalla();
    const avisos = { cambios: [], confirmadas: [] };
    const forma = marcar.montar(pantalla.sitio, cuenta, {
      alCambiar: (estado, gesto) => avisos.cambios.push(gesto),
      alConfirmar: (respuesta) => avisos.confirmadas.push(respuesta),
    }, opciones);
    const lienzo = pantalla.sitio.querySelectorAll('div').find((el) => el.classList.contains('resp-lienzo'));
    const zonaTeclas = () => pantalla.sitio.querySelectorAll('div').find((el) => el.classList.contains('resp-teclas'));
    const bandeja = (i) => lienzo.querySelector(`[data-bandeja="${i}"]`);
    return { ...pantalla, avisos, forma, lienzo, bandeja, zonaTeclas };
  }

  test('solo con teclado: Espacio llena, Intro es «Listo», se teclea lo que sobra e Intro confirma', () => {
    const p = montar(repartoConResto);
    assert.match(p.lienzo.innerHTML, /^<svg /);
    assert.equal(p.zonaTeclas().classList.contains('resp-oculta'), true, 'la casilla no se ve hasta pulsar «Listo»');
    assert.ok(p.boton('Listo'));
    p.teclear(' ');
    p.teclear(' ');
    assert.equal(p.bandeja(1).classList.contains('bj-llena'), true);
    assert.equal(p.bandeja(2).classList.contains('bj-llena'), false);
    p.teclear('3');
    assert.deepEqual(p.forma.estado().teclas.valores, { sobran: '' }, 'antes de «Listo» las cifras no escriben');
    p.teclear('Enter');
    assert.deepEqual(p.avisos.confirmadas, [], '«Listo» no confirma: pide lo que sobra');
    assert.equal(p.zonaTeclas().classList.contains('resp-oculta'), false);
    assert.ok(p.boton('Comprobar'), 'el botón principal pasa a llamarse «Comprobar»');
    assert.equal(p.doc.activeElement.getAttribute('data-casilla'), 'sobran');
    p.teclear('3');
    p.teclear('Enter');
    assert.deepEqual(p.avisos.confirmadas, [{ llenas: 2, sobran: 3 }]);
  });

  test('solo con ratón: clic en las bolsas, «Listo», teclado de la pantalla y «Comprobar»', () => {
    const p = montar(repartoConRestoSinContar);
    p.pulsar(p.bandeja(4));
    p.pulsar(p.bandeja(1));
    p.pulsar(p.bandeja(6));
    p.pulsar(p.bandeja(6)); // otro clic en la misma la vacía
    assert.deepEqual(p.forma.estado().orden, [4, 1]);
    p.pulsar(p.boton('Listo'));
    p.pulsar(p.boton('3'));
    p.pulsar(p.boton('Comprobar'));
    assert.deepEqual(p.avisos.confirmadas, [{ llenas: 2, sobran: 3 }]);
  });

  test('sin casilla que teclear, «Listo» confirma', () => {
    const p = montar(repartoJusto);
    for (let i = 0; i < 5; i += 1) p.teclear(' ');
    p.teclear('Enter');
    assert.deepEqual(p.avisos.confirmadas, [{ llenas: 5 }]);
    assert.equal(p.zonaTeclas(), undefined, 'no hay ni casilla ni teclado de números');
  });

  test('vacía no se confirma, ni se pasa a la casilla sin haber llenado nada', () => {
    const p = montar(repartoConResto);
    p.teclear('Enter');
    p.pulsar(p.boton('Listo'));
    assert.deepEqual(p.avisos.confirmadas, []);
    assert.deepEqual(p.avisos.cambios, []);
    assert.equal(p.forma.estado().activa, marcar.EN_EL_DIBUJO);
  });

  test('avisa de todo lo que el niño toca, cambie o no la respuesta', () => {
    const pantalla = crearPantalla();
    const tocado = [];
    const cambiado = [];
    marcar.montar(pantalla.sitio, repartoConResto, { alTocar: (g) => tocado.push(g.tipo), alCambiar: (e, g) => cambiado.push(g.tipo) });
    for (const tecla of ['Enter', '3', ' ', ' ', 'Enter', '3', 'Enter']) pantalla.teclear(tecla);
    assert.deepEqual(tocado, ['confirmar', 'cifra', 'llenar', 'llenar', 'siguiente', 'cifra', 'confirmar']);
    assert.deepEqual(cambiado, ['llenar', 'llenar', 'siguiente', 'cifra']);
  });

  test('Retroceso y «Vaciar la última» vacían la última bolsa', () => {
    const p = montar(repartoConResto);
    p.teclear(' ');
    p.teclear(' ');
    p.teclear('Backspace');
    assert.deepEqual(p.forma.estado().orden, [0]);
    p.pulsar(p.boton('Vaciar la última'));
    assert.deepEqual(p.forma.estado().orden, []);
  });

  test('con las flechas se va de una bolsa a otra, y Espacio llena la que tiene el foco', () => {
    const p = montar(repartoConRestoSinContar);
    p.teclear('ArrowRight');
    assert.equal(p.doc.activeElement.getAttribute('data-bandeja'), '0');
    p.teclear('ArrowRight');
    p.teclear('ArrowRight');
    assert.equal(p.doc.activeElement.getAttribute('data-bandeja'), '2');
    p.teclear(' ');
    assert.deepEqual(p.forma.estado().orden, [2]);
    assert.equal(p.doc.activeElement.getAttribute('data-bandeja'), '2', 'el foco sigue en su bolsa después de repintar');
    p.teclear(' ');
    assert.deepEqual(p.forma.estado().orden, [2, 0], 'sobre una bolsa ya llena, Espacio llena otra');
    p.teclear('ArrowLeft');
    assert.equal(p.doc.activeElement.getAttribute('data-bandeja'), '1');
  });

  test('precipitada con dibujo: «calma» quita lo tecleado en el acto, deja lo llenado, y la buena sale bien sin borrar', () => {
    const p = montar(repartoConResto);
    const { llenas, sobran } = repartoConResto.solucion;
    for (let i = 0; i < llenas; i += 1) p.teclear(' ');
    p.teclear('Enter'); // «Listo»: a la casilla de lo que sobra
    p.teclear(String((sobran + 1) % 10));
    p.teclear('Enter');
    assert.equal(p.avisos.confirmadas.length, 1);
    p.forma.calma(true);
    assert.equal(p.forma.estado().orden.length, llenas, 'lo llenado en el dibujo se queda');
    assert.equal(p.sitio.querySelectorAll('[data-casilla]')[0].textContent, '', 'lo tecleado no se ha vaciado');
    assert.match(p.sitio.textContent, /Léelo con calma/);
    for (const cifra of String(sobran)) p.teclear(cifra);
    p.teclear('Enter');
    assert.equal(p.avisos.confirmadas.length, 1, 'durante la calma no se confirma');
    p.forma.calma(false);
    p.teclear('Enter');
    assert.deepEqual(p.avisos.confirmadas[1], { llenas, sobran });
  });

  test('tras pulsar «Vaciar la última» con el ratón, Espacio vuelve a llenar (el foco no se queda en el botón)', () => {
    const p = montar(filasParaLlenar);
    p.teclear(' ');
    p.teclear(' ');
    assert.equal(p.forma.estado().orden.length, 2);
    const vaciar = p.boton('Vaciar la última');
    vaciar.focus(); // un clic de ratón deja el foco en el botón
    p.pulsar(vaciar, { detail: 1 });
    assert.equal(p.forma.estado().orden.length, 1);
    assert.notEqual(p.doc.activeElement, vaciar, 'el foco se ha quedado en «Vaciar la última»');
    p.teclear(' ');
    assert.equal(p.forma.estado().orden.length, 2, 'Espacio no ha llenado otra');
    // Con el teclado (Tab hasta el botón y Espacio) el botón sigue siendo del teclado: no se le quita el foco.
    vaciar.focus();
    p.pulsar(vaciar, { detail: 0 });
    assert.equal(p.doc.activeElement, vaciar);
  });

  test('las palabras cambian con el recipiente: «el último» bancal y «la última» bolsa', () => {
    const bancales = { ...filasParaLlenar, dibujo: { ...filasParaLlenar.dibujo, nombre: 'bancales', cosas: 'lechugas' } };
    const p = montar(bancales);
    assert.ok(p.boton('Vaciar el último'));
    // La frase de debajo del dibujo sirve con el ratón y con el teclado, y concuerda con el recipiente.
    assert.match(p.sitio.textContent, /Pulsa los bancales para llenarlos\. O pulsa Espacio\./);
    const q = montar(repartoConResto);
    assert.match(q.sitio.textContent, /Pulsa las bolsas para llenarlas\. O pulsa Espacio\./);
    assert.ok(q.boton('Vaciar la última'));
    for (const frase of q.sitio.querySelectorAll('p').map((el) => el.textContent).filter(Boolean)) {
      for (const trozo of frase.split(/(?<=\.)\s+/)) assert.ok(trozo.split(/\s+/).length <= 12, trozo);
    }
  });

  test('filas por columnas: se llenan las filas, «Listo», y se teclea el total', () => {
    const p = montar(filasParaLlenar);
    p.pulsar(p.bandeja(0));
    p.pulsar(p.bandeja(1));
    p.pulsar(p.bandeja(2));
    p.teclear('Enter');
    p.teclear('1');
    p.teclear('2');
    p.teclear('Enter');
    assert.deepEqual(p.avisos.confirmadas, [{ filas: 3, total: 12 }]);
  });

  test('volver a la cuenta de antes: lo llenado queda PUESTO de verdad, y lo tecleado, en gris', () => {
    const p = montar(repartoConRestoSinContar);
    for (const tecla of [' ', ' ', ' ', 'Enter', '0', 'Enter']) p.teclear(tecla);
    assert.deepEqual(p.avisos.confirmadas, [{ llenas: 3, sobran: 0 }]);
    p.forma.ensenar({ llenas: 3, sobran: 0 });
    // Lo que se ve es lo que hay: tres bolsas llenas de verdad, con el saco cerrado como siempre.
    assert.deepEqual(p.forma.estado().orden, [0, 1, 2], 'lo de antes no queda puesto de verdad');
    assert.match(p.lienzo.innerHTML, /class="bj-saco"/);
    assert.match(p.sitio.textContent, /Antes has puesto0/);
    assert.doesNotMatch(p.sitio.textContent, /mal|Mal|incorrect|✗|✘/);
    // La casilla y el teclado de números no se ven hasta «Listo» (antes se veían y no escribían).
    const ocultas = () => p.sitio.querySelectorAll('div').filter((el) => el.classList.contains('resp-casillas') || el.classList.contains('resp-teclado')).map((el) => el.classList.contains('resp-oculta'));
    assert.deepEqual(ocultas(), [true, true]);
    p.teclear('7');
    assert.equal(p.sitio.querySelectorAll('[data-casilla]')[0].textContent, '', 'una cifra con el recuadro en el dibujo no escribe');
    // «Vaciar la última» quita UNA, no todas (antes las borraba de golpe).
    p.pulsar(p.boton('Vaciar la última'));
    assert.deepEqual(p.forma.estado().orden, [0, 1]);
    // Y quien sigue la pista y llena dos más parte de las que tenía: 2 + 2 = 4, no 2.
    p.teclear(' ');
    p.teclear(' ');
    assert.deepEqual([...p.forma.estado().orden].sort(), [0, 1, 2, 3]);
    p.pulsar(p.boton('Vaciar la última'));
    p.pulsar(p.boton('Vaciar la última'));
    for (const tecla of ['Enter', '3', 'Enter']) p.teclear(tecla);
    assert.deepEqual(ocultas(), [false, false]);
    assert.deepEqual(p.avisos.confirmadas, [{ llenas: 3, sobran: 0 }, { llenas: 2, sobran: 3 }]);
  });

  test('la respuesta de antes, tal cual, no se confirma otra vez: un Intro de más no es un segundo fallo', () => {
    const p = montar(filasParaLlenar);
    for (const tecla of [' ', ' ', 'Enter', '9', 'Enter']) p.teclear(tecla);
    assert.equal(p.avisos.confirmadas.length, 1);
    const antes = p.avisos.confirmadas[0];
    p.forma.ensenar(antes);
    assert.equal(p.forma.estado().orden.length, antes.filas);
    for (const tecla of ['Enter', '9', 'Enter', 'Enter']) p.teclear(tecla);
    assert.equal(p.avisos.confirmadas.length, 1, 'se ha confirmado lo mismo de antes');
    assert.match(p.sitio.textContent, /Es lo mismo de antes/);
    // Al cambiar algo, sí.
    p.teclear('Backspace');
    p.teclear('8');
    p.teclear('Enter');
    assert.equal(p.avisos.confirmadas.length, 2);
    assert.notDeepEqual(p.avisos.confirmadas[1], antes);
  });

  test('«Retroceso» se pinta solo en el botón que actúa: «Vaciar» en el dibujo y «Borrar» en la casilla', () => {
    const p = montar(repartoConResto);
    const teclaDe = (texto) => p.boton(texto).querySelector('kbd');
    assert.deepEqual([teclaDe('Vaciar la última').hidden, teclaDe('Borrar').hidden], [false, true]);
    p.teclear(' ');
    p.teclear('Enter'); // «Listo»: el recuadro pasa a la casilla
    assert.deepEqual([teclaDe('Vaciar la última').hidden, teclaDe('Borrar').hidden], [true, false]);
  });

  test('después de confirmar se queda quieta, y al quitarla deja de escuchar', () => {
    const p = montar(repartoJusto);
    p.teclear(' ');
    p.teclear('Enter');
    p.teclear('Enter');
    p.teclear(' ');
    p.pulsar(p.bandeja(3));
    assert.deepEqual(p.avisos.confirmadas, [{ llenas: 1 }]);
    assert.deepEqual(p.forma.estado().orden, [0]);
    p.forma.quitar();
    assert.equal(p.cuantosOyentes(), 0);
  });

  test('Espacio e Intro sobre otro botón de la pantalla son de ese botón', () => {
    const p = montar(repartoConResto);
    const ayuda = p.doc.createElement('button');
    p.doc.body.append(ayuda);
    ayuda.focus();
    assert.equal(p.teclear(' ').defaultPrevented, false);
    assert.equal(p.teclear('Enter').defaultPrevented, false);
    assert.deepEqual(p.forma.estado().orden, []);
  });

  test('retoma una respuesta a medias', () => {
    const mitad = JSON.parse(JSON.stringify(responder(marcar, repartoConResto, [{ tipo: 'llenar' }, { tipo: 'llenar' }, { tipo: 'siguiente' }])));
    const p = montar(repartoConResto, { estado: mitad });
    assert.equal(p.bandeja(1).classList.contains('bj-llena'), true);
    assert.equal(p.zonaTeclas().classList.contains('resp-oculta'), false);
    p.teclear('3');
    p.teclear('Enter');
    assert.deepEqual(p.avisos.confirmadas, [{ llenas: 2, sobran: 3 }]);
  });
});

// =====================================================================
// Todos los generadores que haya en actividades/generadores/, sea cual sea su carpeta.
// Mientras la carpeta no exista o esté vacía, esta parte no falla: se salta y lo dice.
function archivosDeGeneradores(carpeta) {
  if (!existsSync(carpeta)) return [];
  const hallados = [];
  for (const entrada of readdirSync(carpeta, { withFileTypes: true })) {
    const ruta = join(carpeta, entrada.name);
    if (entrada.isDirectory()) hallados.push(...archivosDeGeneradores(ruta));
    else if (entrada.name.endsWith('.js') && !entrada.name.endsWith('.test.js')) hallados.push(ruta);
  }
  return hallados.sort();
}

describe('Formas de responder: todas las cuentas de todos los generadores', async () => {
  const SEMILLAS = 300;
  // Para ensayar esta parte con generadores que aún no están en su sitio:
  //   CARPETA_DE_GENERADORES=/otra/carpeta node --test pruebas/respuestas.test.js
  const carpeta = process.env.CARPETA_DE_GENERADORES || join(JUEGO, 'actividades', 'generadores');
  const archivos = archivosDeGeneradores(carpeta);
  const modulos = [];
  for (const archivo of archivos) {
    const modulo = await import(pathToFileURL(archivo).href);
    // Un archivo de apoyo (palabras comunes, por ejemplo) no es un generador: no tiene «generar».
    if (typeof modulo.generar === 'function') modulos.push({ archivo: archivo.startsWith(JUEGO) ? archivo.slice(JUEGO.length + 1) : archivo, modulo });
  }

  if (modulos.length === 0) {
    test('todavía no hay generadores en actividades/generadores/', { skip: 'se probará sola en cuanto existan' }, () => {});
    return;
  }

  for (const { archivo, modulo } of modulos) {
    test(`${archivo}: en cada escalón, lugar y variante, la buena da «bien», los errores «mal» y la vacía no se confirma`, () => {
      assert.ok(modulo.variantes && modulo.lugares, `${archivo} no declara sus variantes o sus lugares`);
      let cuentas = 0;
      let errores = 0;
      const formasVistas = new Set();
      for (const escalon of Object.keys(modulo.variantes).map(Number)) {
        for (const lugar of modulo.lugares) {
          for (const variante of modulo.variantes[escalon]) {
            for (const sinContar of [false, true]) {
              for (let semilla = 1; semilla <= SEMILLAS; semilla += 1) {
                const cuenta = modulo.generar({ semilla, escalon, variante, lugar, sinContar });
                formasVistas.add(cuenta.responder.forma);
                errores += comprobarCuenta(congelar(cuenta), `${cuenta.id} (${lugar}${sinContar ? ', sin contar' : ''})`);
                if (modulo.reconocerError) {
                  for (const error of cuenta.errores) {
                    const forma = FORMAS[cuenta.responder.forma];
                    if (forma === marcar && !marcar.sePuedeDar(cuenta, error.respuesta)) continue;
                    const dicha = forma.leer(responder(forma, cuenta, forma.gestosPara(cuenta, error.respuesta)));
                    assert.ok(modulo.reconocerError(cuenta, dicha), `${cuenta.id}: lo que se lee del error «${error.codigo}» no lo reconoce su generador`);
                  }
                }
                cuentas += 1;
              }
            }
          }
        }
      }
      assert.ok(cuentas > 0);
      console.log(`    ${archivo}: ${cuentas} cuentas y ${errores} errores típicos repasados; formas: ${[...formasVistas].join(', ')}`);
    });
  }
});
