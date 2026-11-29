// Matemópolis · piezas de medida del piloto · los ocho enunciados de «¿Qué operación es?»
// (tarea 16 de diseno/09-entrega-0-prototipo.md, apartados 6.1 y 6.2).
//
// Hacen falta ocho: cinco para la puerta de después del timbre y tres para el final, que leen
// los diez. En ninguno se calcula: se elige la operación con uno de cuatro botones.
//
//   - Los cinco de la puerta salen tal cual de las plantillas de un paso de
//     datos/problemas-tablon.json, con números de su tamaño pequeño (e1). Lo vigila
//     pruebas/piezas-de-medida.test.js: si una plantilla cambia, la prueba lo dice.
//   - Los tres del final tienen que medir 20, 25 y 30 palabras, y ninguna plantilla llega a 25.
//     Por eso están ESCRITOS PARA EL PILOTO a partir de una plantilla (la situación y los
//     números son los suyos), con una frase más de contexto. Cumplen las reglas del concepto:
//     tres frases como mucho, la pregunta aparte, ninguna palabra que anuncie la operación y
//     ninguna frase de más de doce palabras.
//
// Aquí no hay pantalla, ni reloj, ni azar: son datos y cuatro funciones puras. El orden en que
// salen depende solo del número de puesto.

/** Los cuatro botones, siempre en este orden (sección 03, apartado 7.3). */
export const OPERACIONES = Object.freeze([
  Object.freeze({ id: 'sumar', signo: '+', rotulo: 'Sumar', en_la_plantilla: 'suma' }),
  Object.freeze({ id: 'restar', signo: '−', rotulo: 'Restar', en_la_plantilla: 'resta' }),
  Object.freeze({ id: 'multiplicar', signo: '×', rotulo: 'Multiplicar', en_la_plantilla: 'multiplicacion' }),
  Object.freeze({ id: 'repartir', signo: '÷', rotulo: 'Repartir', en_la_plantilla: 'division' }),
]);

/** Las palabras que pide el plan para los tres enunciados del final. */
export const PALABRAS_DEL_FINAL = Object.freeze([20, 25, 30]);

/**
 * Los ocho enunciados.
 *   id         el que se apunta en el registro (un identificador, nunca una frase)
 *   para       'puerta' o 'final'
 *   plantilla  la de datos/problemas-tablon.json de la que sale
 *   literal    true si es la plantilla tal cual, con «valores» en sus huecos
 *   frases     el enunciado, frase a frase; la pregunta va aparte
 *   operacion  el botón bueno
 *   cuenta     la cuenta que se enseña después de elegir, sin resultado
 */
export const ENUNCIADOS = Object.freeze([
  // --- La puerta: cinco cortos, tal cual salen de sus plantillas ---
  {
    id: 'puerta-cuadernos-vendidos', para: 'puerta', plantilla: 'cuadernos-vendidos', literal: true, valores: { a: 120, b: 45 },
    frases: ['Yoli tenía 120 cuadernos y ha vendido 45.'], pregunta: '¿Cuántos le quedan?', operacion: 'restar', cuenta: '120 − 45',
  },
  {
    id: 'puerta-mesas-del-desayuno', para: 'puerta', plantilla: 'mesas-del-desayuno', literal: true, valores: { n: 6, k: 8 },
    frases: ['Hay 6 mesas.', 'En cada mesa desayunan 8 niños.'], pregunta: '¿Cuántos niños desayunan?', operacion: 'multiplicar', cuenta: '6 × 8',
  },
  {
    id: 'puerta-cuentos-nuevos', para: 'puerta', plantilla: 'cuentos-nuevos', literal: true, valores: { a: 35, b: 20 },
    frases: ['En la biblioteca del aula había 35 cuentos.', 'Yoli trae 20 cuentos nuevos.'], pregunta: '¿Cuántos cuentos hay ahora?', operacion: 'sumar', cuenta: '35 + 20',
  },
  {
    id: 'puerta-bandejas-justas', para: 'puerta', plantilla: 'bandejas-justas', literal: true, valores: { t: 30, k: 6 },
    frases: ['El cole pide 30 molletes.', 'En cada bandeja caben 6.'], pregunta: '¿Cuántas bandejas llena Rafa?', operacion: 'repartir', cuenta: '30 ÷ 6',
  },
  {
    id: 'puerta-plantas-del-huerto', para: 'puerta', plantilla: 'plantas-del-huerto', literal: true, valores: { t: 60, a: 25 },
    frases: ['En el huerto hay 60 plantas.', '25 son lechugas y las demás, tomateras.'], pregunta: '¿Cuántas tomateras hay?', operacion: 'restar', cuenta: '60 − 25',
  },
  // --- El final: tres para todos, de 20, 25 y 30 palabras, escritos para el piloto ---
  {
    id: 'final-20-molletes-del-horno', para: 'final', palabras: 20, plantilla: 'molletes-del-horno', literal: false, valores: { a: 40, b: 25 },
    // Sin doble lectura: «saca 25 para el recreo» se leía también como que se los llevan.
    frases: ['Rafa tenía 40 molletes en el mostrador.', 'Del horno salen otros 25 y los pone allí.'],
    pregunta: '¿Cuántos molletes hay ahora?', operacion: 'sumar', cuenta: '40 + 25',
  },
  {
    id: 'final-25-filas-de-lechugas', para: 'final', palabras: 25, plantilla: 'filas-de-lechugas', literal: false, valores: { f: 4, c: 6 },
    frases: ['El huerto del cole tiene 4 filas de lechugas.', 'En cada fila hay 6 lechugas.', 'Reme las riega todas por la mañana.'],
    pregunta: '¿Cuántas lechugas hay?', operacion: 'multiplicar', cuenta: '4 × 6',
  },
  {
    id: 'final-30-magdalenas-del-recreo', para: 'final', palabras: 30, plantilla: 'magdalenas-del-recreo', literal: false, valores: { a: 60, b: 45 },
    frases: ['Rafa lleva 60 magdalenas al recreo del cole.', 'Los niños de tercero y de cuarto se comen 45.', 'Después Rafa recoge la cesta y vuelve al horno.'],
    pregunta: '¿Cuántas magdalenas quedan?', operacion: 'restar', cuenta: '60 − 45',
  },
].map((e) => Object.freeze({ ...e, frases: Object.freeze([...e.frases]), valores: Object.freeze({ ...e.valores }) })));

/** El ejemplo resuelto que se enseña antes de los tres del final. No se mide ni se apunta. */
export const EJEMPLO = Object.freeze({
  frases: Object.freeze(['Yoli lleva al colegio 3 cajas de 4 lápices.']),
  pregunta: '¿Cuántos lápices lleva?',
  operacion: 'multiplicar',
  cuenta: '3 × 4',
});

/**
 * Cuenta las palabras como datos/textos-calle-1.json y datos/problemas-tablon.json: todo trozo
 * separado por espacios que tenga una letra o una cifra. Los signos sueltos no cuentan.
 */
export function contarPalabras(texto) {
  return String(texto).split(/\s+/).filter((trozo) => /[\p{L}\p{N}]/u.test(trozo)).length;
}

/** Las palabras de un enunciado entero: todas sus frases y la pregunta. */
export function palabrasDe(enunciado) {
  return contarPalabras([...enunciado.frases, enunciado.pregunta].join(' '));
}

function comprobarPuesto(puesto) {
  if (!Number.isInteger(puesto) || puesto < 1) throw new Error(`El puesto es un número entero, de 1 en adelante, y ha llegado «${puesto}»`);
}

// Las seis maneras de ordenar tres cosas, en el mismo orden que las puertas de
// datos/prototipo.json: entre seis puestos seguidos, cada una sale dos veces en cada sitio.
const SEIS_ORDENES = Object.freeze([[0, 1, 2], [1, 2, 0], [2, 0, 1], [0, 2, 1], [1, 0, 2], [2, 1, 0]]);

/**
 * Los tres enunciados del final, en el orden de ese puesto. El orden cambia de un puesto a
 * otro para que el más largo no sea siempre el último (cansancio) ni el más corto el primero
 * (el primero se lleva además el rato de entender los botones).
 */
export function enunciadosDelFinal(puesto) {
  comprobarPuesto(puesto);
  const tres = PALABRAS_DEL_FINAL.map((n) => ENUNCIADOS.find((e) => e.para === 'final' && e.palabras === n));
  return SEIS_ORDENES[(puesto - 1) % SEIS_ORDENES.length].map((i) => tres[i]);
}

/**
 * Los cinco de la puerta, en el orden de ese puesto: los mismos cinco, empezando por uno
 * distinto. «vuelta» es 0 la primera vez; en cada vuelta siguiente se empieza por el siguiente.
 */
export function enunciadosDeLaPuerta(puesto, vuelta = 0) {
  comprobarPuesto(puesto);
  const cinco = ENUNCIADOS.filter((e) => e.para === 'puerta');
  const desde = (puesto - 1 + vuelta) % cinco.length;
  return [...cinco.slice(desde), ...cinco.slice(0, desde)];
}

/** Dice si el botón elegido es el bueno. */
export function acierta(enunciado, operacion) {
  if (!OPERACIONES.some((o) => o.id === operacion)) throw new Error(`«${operacion}» no es uno de los cuatro botones`);
  return enunciado.operacion === operacion;
}

/** Los campos del suceso «enunciado» del registro (nucleo/registro.js). */
export function sucesoDe(enunciado, operacion, msHastaPulsar) {
  return {
    id: enunciado.id,
    palabras: palabrasDe(enunciado),
    ms_primera_pulsacion: Math.max(0, Math.round(msHastaPulsar)),
    acerto: acierta(enunciado, operacion),
    eligio: operacion,
  };
}
