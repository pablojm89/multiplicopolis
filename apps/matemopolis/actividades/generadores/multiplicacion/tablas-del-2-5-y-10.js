// actividades/generadores/multiplicacion/tablas-del-2-5-y-10.js
// Generador de «Las tablas del 2, del 5 y del 10» (sección 03, ficha 3.13).
// Una destreza, un archivo. No toca la pantalla, ni el reloj, ni el azar del navegador.
// Cómo se fabrica cada cuenta está en «tablas-comun.js», que comparte con las tablas del 3, 4 y 6.
import { crearGeneradorDeTablas } from './tablas-comun.js';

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

/** El ejemplo resuelto de «Enséñame uno», paso a paso, en estilo tradicional y con los números del mapa. */
export function ejemplo(escalon) {
  if (escalon === 3) {
    return {
      estilo: 'tradicional',
      texto: { situacion: ['45 magdalenas en bandejas de 5:'], pregunta: '¿cuántas bandejas?' },
      pasos: ['Busco en la tabla del 5 el que da 45.', '45 ÷ 5 = 9; 9 × 5 = 45.'],
      solucion: { grupos: 9 },
      respuesta: '9 bandejas',
    };
  }
  if (escalon === 2) {
    return {
      estilo: 'tradicional',
      texto: { situacion: ['7 bolsas de 5 picos:'], pregunta: '¿cuántos picos?' },
      pasos: ['La tabla del 5: 5, 10, 15, 20, 25, 30, 35.', '7 × 5 = 35.'],
      solucion: { total: 35 },
      respuesta: '35 picos',
    };
  }
  if (escalon === 1) {
    return {
      estilo: 'tradicional',
      texto: { situacion: ['2 bandejas de 5 molletes:'], pregunta: '¿cuántos molletes?' },
      pasos: ['La tabla del 5: 5, 10.', '2 × 5 = 10.'],
      solucion: { total: 10 },
      respuesta: '10 molletes',
    };
  }
  throw new RangeError(`Escalón desconocido: ${escalon}`);
}
