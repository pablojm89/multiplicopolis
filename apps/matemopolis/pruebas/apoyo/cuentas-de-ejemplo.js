// pruebas/apoyo/cuentas-de-ejemplo.js
// Cuentas hechas a mano con la forma exacta del contrato (sección 08, apartado 5.2 y anexo A).
// Sirven para probar las formas de responder y el dibujo de bandejas sin depender de los generadores.
// Las tres primeras son, letra por letra, cuentas que salen del generador del anexo A.
// No es un archivo de pruebas: «node --test» no lo ejecuta.

const base = (destreza, escalon, variante, semilla, lugar) => ({
  id: `${destreza}:${escalon}:${variante}:${semilla}`, destreza, version: 1, escalon, variante, semilla, lugar,
});

/** Anexo A: escalón 1, «Lo calculo yo», semilla 3. Reparto justo, llenando cajas. */
export const repartoJusto = Object.freeze({
  ...base('repartir-en-cajas-con-resto', 1, 'exacto', 3, 'mapa'),
  texto: { situacion: ['10 azulejos en cajas de 2.'], pregunta: '¿Cuántas cajas llenas salen?' },
  dibujo: { tipo: 'bandejas', nombre: 'cajas', cabe: 2, hay: 10, contables: true },
  responder: { forma: 'marcar-dibujo', casillas: [{ id: 'llenas', unidad: 'cajas' }] },
  solucion: { llenas: 5 },
  comprobacion: '5 × 2 = 10',
  errores: [],
  pista: 'Llena cajas de 2 hasta que no quede nada.',
  masPequeno: { texto: 'Ya has llenado 4. ¿Cuántos azulejos quedan por meter?', solucion: { quedan: 2 } },
});

/** Anexo A: escalón 2, Panadería, semilla 839201. Con resto, en dos casillas. */
export const repartoConResto = Object.freeze({
  ...base('repartir-en-cajas-con-resto', 2, 'llenas-y-sobran', 839201, 'panaderia'),
  texto: { situacion: ['11 molletes en bolsas de 4.'], pregunta: '¿Cuántas bolsas llenas puedes vender? ¿Cuántos molletes sobran?' },
  dibujo: { tipo: 'bandejas', nombre: 'bolsas', cabe: 4, hay: 11, contables: true },
  responder: { forma: 'marcar-dibujo', casillas: [{ id: 'llenas', unidad: 'bolsas' }, { id: 'sobran', unidad: 'molletes' }] },
  solucion: { llenas: 2, sobran: 3 },
  comprobacion: '2 × 4 + 3 = 11',
  errores: [
    { respuesta: { llenas: 3, sobran: 0 }, codigo: 'cuenta-la-que-no-se-llena' },
    { respuesta: { llenas: 1, sobran: 7 }, codigo: 'aun-cabe-otra' },
  ],
  pista: 'Llena bolsas de 4 hasta que no llegue para otra.',
  masPequeno: { texto: 'Con 2 bolsas llenas llevas 8. ¿Cuántos faltan hasta 11?', solucion: { faltan: 3 } },
});

/** La misma, pedida con «sinContar»: el montón es un saco cerrado. */
export const repartoConRestoSinContar = Object.freeze({
  ...repartoConResto,
  dibujo: { ...repartoConResto.dibujo, contables: false },
});

/** Anexo A: escalón 3, Papelería, semilla 7. Sin dibujo; se teclea. */
export const cuantasHacenFalta = Object.freeze({
  ...base('repartir-en-cajas-con-resto', 3, 'hace-falta-una-mas', 7, 'papeleria'),
  texto: { situacion: ['27 alumnos y cajas de 4 lápices.'], pregunta: '¿Cuántas cajas hacen falta para que todos tengan lápiz?' },
  dibujo: null,
  responder: { forma: 'teclear-numero', casillas: [{ id: 'hacenFalta', unidad: 'cajas' }] },
  solucion: { hacenFalta: 7 },
  comprobacion: '6 × 4 = 24, que no llega a 27; 7 × 4 = 28, que sí',
  errores: [{ respuesta: { hacenFalta: 6 }, codigo: 'se-deja-a-alguien-fuera' }],
  pista: 'Prueba con 6 cajas: ¿cuántos lápices son? ¿Llega para 27?',
  masPequeno: { texto: 'En 6 cajas hay 24 lápices. ¿A cuántos alumnos no les llega?', solucion: { faltan: 3 } },
});

/** Tablas del 2, 5 y 10, escalón 1: las bandejas a la vista y se teclea el total. */
export const tablaConBandejas = Object.freeze({
  ...base('tablas-del-2-5-y-10', 1, 'directa', 21, 'panaderia'),
  texto: { situacion: ['2 bandejas de 5 molletes.'], pregunta: '¿Cuántos molletes hay?' },
  dibujo: { tipo: 'bandejas', nombre: 'bandejas', cosas: 'molletes', cabe: 5, grupos: 2, contables: true },
  responder: { forma: 'teclear-numero', casillas: [{ id: 'total', unidad: 'molletes' }] },
  solucion: { total: 10 },
  comprobacion: '5 + 5 = 10',
  errores: [{ respuesta: { total: 7 }, codigo: 'junta-los-dos-numeros' }, { respuesta: { total: 15 }, codigo: 'el-de-al-lado' }],
  pista: 'Cuenta de 5 en 5, una bandeja cada vez.',
  masPequeno: { texto: 'Una bandeja tiene 5. ¿Cuántos hay en dos bandejas?', solucion: { hay: 10 } },
});

/** Tablas del 3, 4 y 6, escalón 2: una sola a la vista; las demás, tapadas. */
export const tablaTapada = Object.freeze({
  ...base('tablas-del-3-4-y-6', 2, 'directa', 44, 'papeleria'),
  texto: { situacion: ['4 estantes con 8 cuadernos cada uno.'], pregunta: '¿Cuántos cuadernos hay?' },
  dibujo: { tipo: 'bandejas', nombre: 'estantes', cosas: 'cuadernos', cabe: 8, grupos: 4, contables: false },
  responder: { forma: 'teclear-numero', casillas: [{ id: 'total', unidad: 'cuadernos' }] },
  solucion: { total: 32 },
  comprobacion: '8 + 8 + 8 + 8 = 32',
  errores: [{ respuesta: { total: 12 }, codigo: 'junta-los-dos-numeros' }, { respuesta: { total: 40 }, codigo: 'el-de-al-lado' }],
  pista: 'Casi. Cuenta de 8 en 8, un estante cada vez.',
  masPequeno: { texto: 'El doble de 8 es 16. ¿Cuánto es el doble de 16?', solucion: { doble: 32 } },
});

/** Tablas, escalón 3: al revés, sin dibujo. */
export const tablaAlReves = Object.freeze({
  ...base('tablas-del-2-5-y-10', 3, 'al-reves', 5, 'panaderia'),
  texto: { situacion: ['45 magdalenas en bandejas de 5.'], pregunta: '¿Cuántas bandejas se llenan?' },
  dibujo: null,
  responder: { forma: 'teclear-numero', casillas: [{ id: 'bandejas', unidad: 'bandejas' }] },
  solucion: { bandejas: 9 },
  comprobacion: '9 × 5 = 45',
  errores: [{ respuesta: { bandejas: 40 }, codigo: 'quita-una-sola-vez' }, { respuesta: { bandejas: 8 }, codigo: 'el-de-al-lado' }],
  pista: 'Compruébalo: ¿8 bandejas de 5 son 45?',
  masPequeno: { texto: 'Con 40 se llenan 8 bandejas. ¿Cuántas llenas con los 5 que quedan?', solucion: { mas: 1 } },
});

/** Filas por columnas, escalón 1: se llenan las filas con clics y después se teclea el total. */
export const filasParaLlenar = Object.freeze({
  ...base('filas-por-columnas', 1, 'llenar-y-contar', 12, 'panaderia'),
  texto: { situacion: ['Llena 3 filas de 4 molletes.'], pregunta: '¿Cuántos molletes hay?' },
  dibujo: { tipo: 'bandejas', nombre: 'filas', cosas: 'molletes', cabe: 4, grupos: 3, contables: true },
  responder: { forma: 'marcar-dibujo', casillas: [{ id: 'filas', unidad: 'filas' }, { id: 'total', unidad: 'molletes' }] },
  solucion: { filas: 3, total: 12 },
  comprobacion: '4 + 4 + 4 = 12',
  errores: [{ respuesta: { filas: 3, total: 7 }, codigo: 'junta-los-dos-numeros' }, { respuesta: { filas: 4, total: 16 }, codigo: 'una-fila-de-mas' }],
  pista: 'Cuenta las filas señalándolas: una, dos…',
  masPequeno: { texto: 'Una fila tiene 4. ¿Cuántos hay en dos filas?', solucion: { hay: 8 } },
});

/** Filas por columnas, escalón 3: una fila a la vista y las demás tapadas. */
export const filasTapadas = Object.freeze({
  ...base('filas-por-columnas', 3, 'tal-cual', 8, 'panaderia'),
  texto: { situacion: ['Se ve una fila de 7 molletes; las demás están tapadas.', 'Hay 5 filas iguales.'], pregunta: '¿Cuántos molletes hay?' },
  dibujo: { tipo: 'bandejas', nombre: 'filas', cosas: 'molletes', cabe: 7, grupos: 5, contables: false },
  responder: { forma: 'teclear-numero', casillas: [{ id: 'total', unidad: 'molletes' }] },
  solucion: { total: 35 },
  comprobacion: '7 + 7 + 7 + 7 + 7 = 35',
  errores: [{ respuesta: { total: 12 }, codigo: 'junta-los-dos-numeros' }, { respuesta: { total: 42 }, codigo: 'una-fila-de-mas' }],
  pista: 'No son 5 molletes y 7 más. Son 5 filas, y en cada una hay 7.',
  masPequeno: { texto: 'Una fila tiene 7. ¿Cuántos hay en dos filas?', solucion: { hay: 14 } },
});

/** Sumar y restar de cabeza, escalón 3: la cuenta desnuda de la ronda de obra. */
export const restaDeCabeza = Object.freeze({
  ...base('sumar-y-restar-de-cabeza-hasta-100', 3, 'resta-pasando-de-decena', 90, 'obra'),
  texto: { situacion: [], pregunta: '82 − 35' },
  dibujo: null,
  responder: { forma: 'teclear-numero', casillas: [{ id: 'resultado', unidad: '' }] },
  solucion: { resultado: 47 },
  comprobacion: '47 + 35 = 82',
  errores: [{ respuesta: { resultado: 57 }, codigo: 'la-decena-se-queda' }, { respuesta: { resultado: 53 }, codigo: 'da-la-vuelta-a-las-unidades' }],
  pista: 'A 2 sueltos no se les pueden quitar 5. Ve por partes: tiras de diez y sueltos.',
  masPequeno: { texto: 'A 82 quítale primero 30. ¿Cuánto queda?', solucion: { queda: 52 } },
});

/** Todas, con su nombre, para recorrerlas. */
export const cuentasDeEjemplo = Object.freeze({
  repartoJusto, repartoConResto, repartoConRestoSinContar, cuantasHacenFalta, tablaConBandejas,
  tablaTapada, tablaAlReves, filasParaLlenar, filasTapadas, restaDeCabeza,
});
