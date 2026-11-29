// actividades/generadores/multiplicacion/tablas-del-3-4-y-6.js
// Generador de «Las tablas del 3, del 4 y del 6» (sección 03, ficha 3.14).
// Una destreza, un archivo. No toca la pantalla, ni el reloj, ni el azar del navegador.
// Cómo se fabrica cada cuenta está en «tablas-comun.js», que comparte con las tablas del 2, 5 y 10.
import { crearGeneradorDeTablas } from './tablas-comun.js';

export const destreza = 'tablas-del-3-4-y-6'; // el mismo id que en datos/mapa-destrezas.json
export const version = 1; // sube si cambian los números que salen de una misma semilla

const generador = crearGeneradorDeTablas({
  destreza,
  version,
  tablas: [3, 4, 6],
  // Los lugares del mapa de destrezas que ya tienen palabras. «obra» es la ronda de obra.
  // El Aula, que el mapa también le da, no está en el prototipo.
  lugares: ['panaderia', 'papeleria', 'obra'],
  // Los hechos que se sacan el doble de veces en los escalones 2 y 3 (supuesto de la ficha):
  // 6 × 7, 6 × 8, 6 × 9, 4 × 7 y 4 × 8.
  masVeces: { 6: [7, 8, 9], 4: [7, 8] },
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
      texto: { situacion: ['El cole pide 24 molletes y caben 6 en cada bandeja.'], pregunta: '¿Cuántas bandejas?' },
      pasos: ['Busco en la tabla del 6 el que da 24.', '24 ÷ 6 = 4; 4 × 6 = 24.'],
      solucion: { grupos: 4 },
      respuesta: '4 bandejas',
    };
  }
  if (escalon === 2) {
    return {
      estilo: 'tradicional',
      texto: { situacion: ['4 estantes con 8 cuadernos cada uno:'], pregunta: '¿cuántos cuadernos?' },
      pasos: ['La tabla del 4: 4, 8, 12, 16, 20, 24, 28, 32.', '4 × 8 = 32.'],
      solucion: { total: 32 },
      respuesta: '32 cuadernos',
    };
  }
  if (escalon === 1) {
    return {
      estilo: 'tradicional',
      texto: { situacion: ['3 bandejas de 6 molletes:'], pregunta: '¿cuántos van?' },
      pasos: ['La tabla del 6: 6, 12, 18.', '3 × 6 = 18.'],
      solucion: { total: 18 },
      respuesta: '18 molletes',
    };
  }
  throw new RangeError(`Escalón desconocido: ${escalon}`);
}
