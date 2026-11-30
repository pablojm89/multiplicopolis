// actividades/generadores/multiplicacion/tablas-del-3-4-y-6.js
// Generador de «Las tablas del 3, del 4 y del 6» (sección 03, ficha 3.14).
// Una destreza, un archivo. No toca la pantalla, ni el reloj, ni el azar del navegador.
// Cómo se fabrica cada cuenta está en «tablas-comun.js», que comparte con las tablas del 2, 5 y 10.
import { crearGeneradorDeTablas, elegirEjemplo } from './tablas-comun.js';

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

// Dos ejemplos por escalón: el del mapa de destrezas y otro con otros números, para cuando la
// cuenta de delante es justo la del primero. «numeros» son sus dos números. Del mapa son el
// enunciado, la respuesta y la última línea; los pasos son de aquí, y en el escalón 2 van por el
// camino de la pista y del problema pequeño (decisión 8 de Pablo): de lo que cabe en lo que cabe,
// o «empieza por 2 de 8 y luego otros 2» cuando en cada uno hay 7, 8 o 9.
const EJEMPLOS = Object.freeze({
  1: [
    { estilo: 'tradicional', numeros: [3, 6], texto: { situacion: ['3 bandejas de 6 molletes:'], pregunta: '¿cuántos van?' }, pasos: ['La tabla del 6: 6, 12, 18.', '3 × 6 = 18.'], solucion: { total: 18 }, respuesta: '18 molletes' },
    { estilo: 'tradicional', numeros: [4, 3], texto: { situacion: ['4 bandejas de 3 molletes:'], pregunta: '¿cuántos van?' }, pasos: ['La tabla del 3: 3, 6, 9, 12.', '4 × 3 = 12.'], solucion: { total: 12 }, respuesta: '12 molletes' },
  ],
  2: [
    { estilo: 'tradicional', numeros: [4, 8], texto: { situacion: ['4 estantes con 8 cuadernos cada uno:'], pregunta: '¿cuántos cuadernos?' }, pasos: ['Empiezo por 2 estantes de 8: 8 y 8 son 16.', 'Luego otros 2: 16 y 16 son 32.', '4 × 8 = 32.'], solucion: { total: 32 }, respuesta: '32 cuadernos' },
    { estilo: 'tradicional', numeros: [6, 3], texto: { situacion: ['6 estantes con 3 cuadernos cada uno:'], pregunta: '¿cuántos cuadernos?' }, pasos: ['Cuento de 3 en 3, un estante cada vez:', '3, 6, 9, 12, 15, 18.', '6 × 3 = 18.'], solucion: { total: 18 }, respuesta: '18 cuadernos' },
  ],
  3: [
    { estilo: 'tradicional', numeros: [4, 6], texto: { situacion: ['El cole pide 24 molletes y caben 6 en cada bandeja.'], pregunta: '¿Cuántas bandejas?' }, pasos: ['Busco en la tabla del 6 el que da 24.', '24 ÷ 6 = 4; 4 × 6 = 24.'], solucion: { grupos: 4 }, respuesta: '4 bandejas' },
    { estilo: 'tradicional', numeros: [9, 3], texto: { situacion: ['El cole pide 27 molletes y caben 3 en cada bandeja.'], pregunta: '¿Cuántas bandejas?' }, pasos: ['Busco en la tabla del 3 el que da 27.', '27 ÷ 3 = 9; 9 × 3 = 27.'], solucion: { grupos: 9 }, respuesta: '9 bandejas' },
  ],
});

// Ejemplos del escalón 2 sin 7, 8 ni 9, para quien pide «sinFactores: [7, 8, 9]» (el piloto,
// decisión 7 de Pablo): a una cuenta sin esos números no se le enseña «4 estantes con 8».
// Dos, por si uno es la cuenta de delante (el de «6 estantes con 3» ya está en la lista).
const EJEMPLOS_SIN_7_8_NI_9 = Object.freeze({
  2: [
    { estilo: 'tradicional', numeros: [4, 6], texto: { situacion: ['4 estantes con 6 cuadernos cada uno:'], pregunta: '¿cuántos cuadernos?' }, pasos: ['Cuento de 6 en 6, un estante cada vez:', '6, 12, 18, 24.', '4 × 6 = 24.'], solucion: { total: 24 }, respuesta: '24 cuadernos' },
  ],
});

/**
 * El ejemplo resuelto de «Enséñame uno», paso a paso, en estilo tradicional y con los números
 * del mapa. «cuenta» es la que el niño tiene delante: si es la del ejemplo, sale otro. Si se
 * pidió sin 7, 8 ni 9 («sinFactores»), el ejemplo tampoco los lleva.
 */
export function ejemplo(escalon, cuenta = null) {
  const lista = Number.isInteger(escalon) ? EJEMPLOS[escalon] : null;
  if (!lista) throw new RangeError(`Escalón desconocido: ${escalon}`);
  const conOtros = cuenta?.sinFactores ? [...lista, ...(EJEMPLOS_SIN_7_8_NI_9[escalon] ?? [])] : lista;
  return elegirEjemplo(conOtros, cuenta);
}
