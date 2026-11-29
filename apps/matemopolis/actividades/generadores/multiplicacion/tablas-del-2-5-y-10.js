// actividades/generadores/multiplicacion/tablas-del-2-5-y-10.js
// Generador de «Las tablas del 2, del 5 y del 10» (sección 03, ficha 3.13).
// Una destreza, un archivo. No toca la pantalla, ni el reloj, ni el azar del navegador.
// Cómo se fabrica cada cuenta está en «tablas-comun.js», que comparte con las tablas del 3, 4 y 6.
import { crearGeneradorDeTablas, elegirEjemplo } from './tablas-comun.js';

export const destreza = 'tablas-del-2-5-y-10'; // el mismo id que en datos/mapa-destrezas.json
export const version = 1; // sube si cambian los números que salen de una misma semilla

const generador = crearGeneradorDeTablas({
  destreza,
  version,
  tablas: [2, 5, 10],
  // Los lugares del mapa de destrezas que ya tienen palabras. «obra» es la ronda de obra.
  // El Aula, que el mapa también le da, no está en el prototipo.
  lugares: ['panaderia', 'obra'],
});

/** Los lugares donde sale. */
export const lugares = generador.lugares;
/** Qué variantes hay en cada escalón: una por tabla. Las del escalón 3 son «al revés». */
export const variantes = generador.variantes;
/** Los errores que este generador sabe reconocer, con una pista que vale para cualquier cuenta. */
export const errores = generador.errores;
/** Fabrica una cuenta: generar({ semilla, escalon, variante, lugar, sinContar }). */
export const generar = generador.generar;
/** Si la respuesta dada es uno de los errores conocidos, devuelve su código y su pista con los números de la cuenta. */
export const reconocerError = generador.reconocerError;
/** La cuenta gemela de la revancha: la misma tabla, con otro número que no sea el vecino. */
export const gemela = generador.gemela;

// Dos ejemplos por escalón: el del mapa de destrezas y otro con otros números, para cuando la
// cuenta de delante es justo la del primero. «numeros» son sus dos números.
const EJEMPLOS = Object.freeze({
  1: [
    { estilo: 'tradicional', numeros: [2, 5], texto: { situacion: ['2 bandejas de 5 molletes:'], pregunta: '¿cuántos molletes?' }, pasos: ['La tabla del 5: 5, 10.', '2 × 5 = 10.'], solucion: { total: 10 }, respuesta: '10 molletes' },
    { estilo: 'tradicional', numeros: [3, 10], texto: { situacion: ['3 bandejas de 10 molletes:'], pregunta: '¿cuántos molletes?' }, pasos: ['La tabla del 10: 10, 20, 30.', '3 × 10 = 30.'], solucion: { total: 30 }, respuesta: '30 molletes' },
  ],
  2: [
    { estilo: 'tradicional', numeros: [7, 5], texto: { situacion: ['7 bolsas de 5 picos:'], pregunta: '¿cuántos picos?' }, pasos: ['La tabla del 5: 5, 10, 15, 20, 25, 30, 35.', '7 × 5 = 35.'], solucion: { total: 35 }, respuesta: '35 picos' },
    { estilo: 'tradicional', numeros: [6, 2], texto: { situacion: ['6 bolsas de 2 picos:'], pregunta: '¿cuántos picos?' }, pasos: ['La tabla del 2: 2, 4, 6, 8, 10, 12.', '6 × 2 = 12.'], solucion: { total: 12 }, respuesta: '12 picos' },
  ],
  3: [
    { estilo: 'tradicional', numeros: [9, 5], texto: { situacion: ['45 magdalenas en bandejas de 5:'], pregunta: '¿cuántas bandejas?' }, pasos: ['Busco en la tabla del 5 el que da 45.', '45 ÷ 5 = 9; 9 × 5 = 45.'], solucion: { grupos: 9 }, respuesta: '9 bandejas' },
    { estilo: 'tradicional', numeros: [3, 10], texto: { situacion: ['30 magdalenas en bandejas de 10:'], pregunta: '¿cuántas bandejas?' }, pasos: ['Busco en la tabla del 10 el que da 30.', '30 ÷ 10 = 3; 3 × 10 = 30.'], solucion: { grupos: 3 }, respuesta: '3 bandejas' },
  ],
});

/**
 * El ejemplo resuelto de «Enséñame uno», paso a paso, en estilo tradicional y con los números
 * del mapa. «cuenta» es la que el niño tiene delante: si es la del ejemplo, sale otro.
 */
export function ejemplo(escalon, cuenta = null) {
  const lista = Number.isInteger(escalon) ? EJEMPLOS[escalon] : null;
  if (!lista) throw new RangeError(`Escalón desconocido: ${escalon}`);
  return elegirEjemplo(lista, cuenta);
}
