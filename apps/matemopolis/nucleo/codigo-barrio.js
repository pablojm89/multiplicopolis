// Matemópolis · el «código del barrio»: el barrio de una calle y sus medallas, en letras y
// cifras que un niño puede copiar en su carné y teclear en otro ordenador.
//
// Qué hace este archivo:
//   1. Define el ALFABETO del código (23 signos que no se confunden entre sí y sin vocales).
//   2. Define los PLANOS de la primera calle, uno para 3.º y otro para 4.º (decisión 2 de Pablo:
//      la calle sirve para los dos cursos): la lista cerrada de datos que viajan y cuántos
//      valores puede tomar cada uno. De ahí sale el tamaño REAL del código (medirPlano). La
//      primera letra del código dice qué plano es, y con él, de qué curso.
//   3. Codifica y decodifica (codificar, decodificar), con dos caracteres de control que
//      delatan cualquier carácter mal copiado y cualquier par de vecinos cambiados de orden.
//   4. Hace de puente con la partida de sim/economia.js (camposDeLaPartida, partidaDesdeCampos).
//
// No toca la pantalla, ni el reloj, ni el azar, ni el guardado: son funciones puras.
// La explicación para quien no programa está en diseno/08-tecnica.md, apartado 8.
//
// Aviso: el código del barrio no protege nada. La página es pública, así que cualquiera puede
// fabricar uno; por eso el concepto (apartado 11.2, regla 7) dice que nunca vale para nota.

// ---------------------------------------------------------------------------------------------
// 1. El alfabeto
// ---------------------------------------------------------------------------------------------

/**
 * Los 23 signos del código. Son 23 porque es un número primo (así el control se hace con
 * restos de dividir entre 23, sin tablas) y porque es lo que queda al quitar de las 36 letras
 * y cifras las que se confunden entre sí y las vocales (para que nunca salga una palabra).
 */
export const ALFABETO = '23456789CDFHJKLMPRTVWXY';

const BASE = ALFABETO.length; // 23
const BASE_G = BigInt(BASE);

/** Parejas y tríos que se confunden al leer de una pantalla o de la letra de un niño (supuesto). */
export const GRUPOS_QUE_SE_CONFUNDEN = Object.freeze([
  ['0', 'O', 'Q', 'D'],
  ['1', 'I', 'L'],
  ['2', 'Z'],
  ['5', 'S'],
  ['6', 'G'],
  ['8', 'B'],
  ['U', 'V'],
  ['M', 'N'],
]);

/**
 * Lo que se teclea y no está en el alfabeto, pero solo puede querer decir una cosa. Si el niño
 * teclea una O o un cero, es que ha leído mal una D: se cambia sin decir nada.
 */
export const EQUIVALENCIAS = Object.freeze({
  0: 'D', O: 'D', Q: 'D',
  1: 'L', I: 'L',
  Z: '2',
  S: '5',
  G: '6',
  B: '8',
  U: 'V',
  N: 'M',
});

/** Cuántos caracteres de control lleva todo código, al final. */
export const CARACTERES_DE_CONTROL = 2;

/** Tamaño de los grupos al enseñarlo: «CKM7 2XWP …». */
export const TAMANO_DE_GRUPO = 4;

// ---------------------------------------------------------------------------------------------
// 2. Los planos de la primera calle
// ---------------------------------------------------------------------------------------------
// Un plano es una lista ordenada de campos. Cada campo dice su nombre, cuántos valores distintos
// puede tomar («valores») y desde qué número empieza («desde», 0 si no se dice).
// EL ORDEN Y LOS TAMAÑOS NO SE CAMBIAN NUNCA desde el día en que el juego dé el primer código a
// un niño: de ellos depende que un código antiguo se pueda leer. Si después hay que cambiar algo,
// se hace un plano nuevo con otra letra y el viejo se conserva.
//
// Hay un plano por curso. Los dos llevan lo mismo (barrio, obras, contadores, calendario) salvo
// las medallas y el hueso, que salen de la lista de destrezas de ese curso. El curso no viaja
// como campo: lo dice la letra del plano.

/** Las 20 obras de la primera calle, en el orden del plano (ids de datos/economia.json). */
export const OBRAS_DE_LA_CALLE_1 = Object.freeze([
  'panaderia', 'papeleria', 'aula', 'huerto',
  'horno-nuevo', 'estanterias', 'pizarra-nueva', 'riego', 'taller-de-reme',
  'cancela', 'albero', 'naranjos', 'fuente', 'porche', 'pista-pintada', 'reloj-de-la-fachada', 'persianas',
  'solar', 'cole-2', 'cole-3',
]);

/** Lo que está hecho desde el primer minuto y por eso no viaja. */
export const SIEMPRE_HECHAS = Object.freeze(['conserjeria']);

/**
 * Las destrezas de la primera calle en cada curso (ids de datos/mapa-destrezas.json, bloque
 * «primera_calle_por_curso»), para decir cuál es el hueso.
 *   3.º: 24 (10 principales, 10 de práctica y 4 de 1.er ciclo).
 *   4.º: 30 (10 principales, 10 de práctica y 10 previas de 3.º).
 */
export const DESTREZAS_DE_LA_CALLE_1 = Object.freeze({
  3: Object.freeze([
    'sumas-y-restas-sin-llevadas', 'dobles-y-mitades', 'euros-enteros', 'reloj-en-punto-y-media',
    'leer-y-descomponer-hasta-9999', 'comparar-y-ordenar-hasta-9999', 'sumar-y-restar-de-cabeza-hasta-100',
    'completar-a-100-y-a-1000', 'suma-con-llevadas-hasta-999', 'resta-con-llevadas-hasta-999', 'me-llega',
    'filas-por-columnas', 'tablas-del-2-5-y-10', 'tablas-del-3-4-y-6', 'repartir-en-cajas-con-resto',
    'juntar-una-cantidad-con-monedas', 'dar-la-vuelta', 'que-operacion-es', 'problema-de-un-paso',
    'cuela-cuentas', 'leer-el-reloj-y-duraciones', 'perimetro-en-cuadricula', 'igualdad-con-hueco',
    'leer-un-grafico-de-barras',
  ]),
  4: Object.freeze([
    'leer-y-descomponer-hasta-9999', 'sumar-y-restar-hasta-9999', 'tablas-del-7-8-y-9',
    'multiplicar-por-una-cifra', 'multiplicar-por-dos-cifras', 'dividir-entre-una-cifra', 'dar-la-vuelta',
    'que-operacion-es', 'problema-de-dos-pasos', 'problema-con-el-dato-escondido',
    'comparar-y-ordenar-hasta-9999', 'redondear', 'estimar-una-cuenta', 'calculo-mental-por-compensacion',
    'multiplicar-por-10-100-y-1000', 'numeros-romanos', 'leer-el-reloj-y-duraciones', 'igualdad-con-hueco',
    'cuela-cuentas', 'prueba-de-la-division',
    'tablas-del-2-5-y-10', 'tablas-del-3-4-y-6', 'sumar-y-restar-con-ceros', 'resta-con-llevadas-hasta-999',
    'repartir-en-cajas-con-resto', 'filas-por-columnas', 'perimetro-en-cuadricula', 'problema-de-un-paso',
    'problema-de-repartir-y-agrupar', 'problema-de-dos-pasos-guiado',
  ]),
});

/**
 * Las que llevan medalla en cada curso.
 *   3.º: 14, las diez principales y las cuatro de 1.er ciclo.
 *   4.º: 17, las diez principales y las siete previas de 3.º que son principales en el mapa (las
 *        otras tres previas son de práctica y no tienen medalla). Las previas hacen en 4.º el
 *        papel que en 3.º hacen las de 1.er ciclo: llevan su medalla, pero no suben la nota de 4.º.
 */
export const MEDALLAS_DE_LA_CALLE_1 = Object.freeze({
  3: Object.freeze([
    'sumas-y-restas-sin-llevadas', 'dobles-y-mitades', 'euros-enteros', 'reloj-en-punto-y-media',
    'leer-y-descomponer-hasta-9999', 'sumar-y-restar-de-cabeza-hasta-100', 'resta-con-llevadas-hasta-999',
    'filas-por-columnas', 'tablas-del-2-5-y-10', 'tablas-del-3-4-y-6', 'repartir-en-cajas-con-resto',
    'dar-la-vuelta', 'que-operacion-es', 'problema-de-un-paso',
  ]),
  4: Object.freeze([
    'leer-y-descomponer-hasta-9999', 'sumar-y-restar-hasta-9999', 'tablas-del-7-8-y-9',
    'multiplicar-por-una-cifra', 'multiplicar-por-dos-cifras', 'dividir-entre-una-cifra', 'dar-la-vuelta',
    'que-operacion-es', 'problema-de-dos-pasos', 'problema-con-el-dato-escondido',
    'tablas-del-2-5-y-10', 'tablas-del-3-4-y-6', 'resta-con-llevadas-hasta-999', 'repartir-en-cajas-con-resto',
    'filas-por-columnas', 'problema-de-un-paso', 'problema-de-repartir-y-agrupar',
  ]),
});

/** Los dos cursos del 2.º ciclo, que son los dos planos de la primera calle. */
export const CURSOS = Object.freeze([3, 4]);

/** Los ocho estados de una medalla que viajan. */
export const ESTADOS_DE_MEDALLA = Object.freeze([
  'ninguna', 'bronce', 'plata', 'plata-con-vecino-de-visita',
  'oro', 'oro-por-sacarle-brillo', 'diamante', 'diamante-por-sacarle-brillo',
]);

export const PIEZAS_DEL_SOLAR = Object.freeze(['quiosco', 'petanca', 'templete']);
export const TIENDAS_PRIMERAS = Object.freeze(['panaderia', 'papeleria']);
export const ADORNOS = Object.freeze(['banco', 'naranjo', 'farola']);
export const PAPELES_DE_TACHON = 8;
export const MINUTOS_MAXIMOS_DE_OBRA = 127;

/** El día 0 del «día del código». El día 1023 es el 20 de junio de 2029. */
export const DIA_CERO = '2026-09-01';

function campo(bloque, nombre, valores, que_es, desde = 0) {
  return Object.freeze({ bloque, nombre, valores, desde, que_es });
}

function camposDeLaCalle1(curso) {
  const destrezas = DESTREZAS_DE_LA_CALLE_1[curso];
  const c = [];
  // El orden de los campos no influye en el tamaño. Tampoco hace que una parte del código se
  // repita de una semana a otra: al pasar el número a los 23 signos, un cambio en cualquier
  // campo mueve casi todos los caracteres (comprobado en las pruebas).
  c.push(campo('ficha', 'alias', 40, 'Puesto del alias en la lista cerrada de 40'));
  c.push(campo('ficha', 'figurita', 6, 'Cuál de las seis figuritas de delegado'));
  c.push(campo('elecciones', 'cole', 13, 'Nombre del colegio: 0 = sin elegir, 1 a 12 = puesto en la lista'));
  c.push(campo('elecciones', 'primera_tienda', 3, '0 = ninguna, 1 = panadería, 2 = papelería'));
  c.push(campo('elecciones', 'solar', 4, 'Pieza del solar libre: 0 = ninguna, 1 = quiosco, 2 = petanca, 3 = templete'));
  c.push(campo('elecciones', 'plaza', 9, 'Nombre de la plaza: 0 = sin votar, 1 a 8'));
  for (const t of TIENDAS_PRIMERAS) {
    c.push(campo('elecciones', `nombre.${t}`, 9, 'Nombre de la tienda: 0 = sin elegir, 1 a 8'));
    c.push(campo('elecciones', `toldo.${t}`, 9, 'Color del toldo: 0 = sin elegir, 1 a 8'));
  }
  for (const a of ADORNOS) c.push(campo('adornos', `adorno.${a}`, 16, 'Cuántos tiene, de 0 a 15'));
  c.push(campo('adornos', 'regalo', 3, 'Qué regalo de Reme toca la próxima vez'));
  for (let n = 1; n <= PAPELES_DE_TACHON; n += 1) {
    c.push(campo('tachon', `trofeo.papel${n}`, 2, 'El papel de Tachón está en el álbum: 0 no, 1 sí'));
  }
  c.push(campo('tachon', 'cartel', 2, 'El cartel de Tachón está plantado hasta la próxima jornada'));
  c.push(campo('tachon', 'contrato', 2, 'Ya se le ha desmontado el plan de este capítulo'));
  for (const d of MEDALLAS_DE_LA_CALLE_1[curso]) {
    c.push(campo('medallas', `medalla.${d}`, ESTADOS_DE_MEDALLA.length, 'Estado de la medalla, de 0 a 7'));
  }
  c.push(campo('medallas', 'hueso', destrezas.length + 1,
    `El hueso de la última jornada: 0 = ninguno, 1 a ${destrezas.length} = puesto en la lista de destrezas de ${curso}.º`));
  for (const o of OBRAS_DE_LA_CALLE_1) c.push(campo('obras', `obra.${o}`, 2, '0 = sin hacer, 1 = hecha'));
  for (const n of [1, 2]) {
    c.push(campo('obras', `marcha${n}`, OBRAS_DE_LA_CALLE_1.length + 1, 'Obra en marcha: 0 = ninguna, 1 a 20 = puesto en la lista de obras'));
    c.push(campo('obras', `min${n}`, MINUTOS_MAXIMOS_DE_OBRA + 1, 'Minutos que le faltan (0 = terminada, falta cortar la cinta)'));
  }
  c.push(campo('obras', 'franja', 2, 'Cuál de las dos obras recibe las chispas: 0 = la primera, 1 = la segunda'));
  c.push(campo('contadores', 'ladrillos', 10000, 'De 0 a 9 999'));
  c.push(campo('contadores', 'farol', 7, 'Chispas guardadas en el farol, de 0 a 6'));
  c.push(campo('contadores', 'estrellas', 256, 'De 0 a 255'));
  c.push(campo('contadores', 'hucha', 10000, 'Hucha de la fiesta, de 0 a 9 999'));
  c.push(campo('contadores', 'fiestas', 4, 'Fiestas celebradas, de 0 a 3'));
  c.push(campo('calendario', 'dia', 1024, `Día en que se dio el código, contado desde el ${DIA_CERO}`));
  c.push(campo('calendario', 'semana', 52, 'Semana del calendario de la clase, de 1 a 52', 1));
  c.push(campo('calendario', 'jornadas_semana', 4, 'Jornadas jugadas esa semana, de 0 a 3'));
  return Object.freeze(c);
}

/**
 * El plano de la primera calle en 3.º. Su letra, la C, es el primer carácter de todo código
 * hecho con él. Es el que usan las funciones de este archivo cuando no se les pasa otro; para
 * un grupo de 4.º hay que pasarles PLANO_CALLE_1_CUARTO (o planoDelCurso(4)).
 */
export const PLANO_CALLE_1 = Object.freeze({
  id: 'calle-1-tercero',
  letra: 'C',
  curso: 3,
  que_es: 'El barrio de la primera calle y sus medallas, en 3.º (capítulo 1, formato 1)',
  campos: camposDeLaCalle1(3),
});

/** El plano de la primera calle en 4.º. Su letra es la K. */
export const PLANO_CALLE_1_CUARTO = Object.freeze({
  id: 'calle-1-cuarto',
  letra: 'K',
  curso: 4,
  que_es: 'El barrio de la primera calle y sus medallas, en 4.º (capítulo 1, formato 1)',
  campos: camposDeLaCalle1(4),
});

/** Todos los planos que este programa sabe leer, por su letra. */
export const PLANOS = Object.freeze({
  [PLANO_CALLE_1.letra]: PLANO_CALLE_1,
  [PLANO_CALLE_1_CUARTO.letra]: PLANO_CALLE_1_CUARTO,
});

/** El plano de la primera calle para un curso (3 o 4), que es el ajuste «curso» del montaje. */
export function planoDelCurso(curso) {
  const plano = Object.values(PLANOS).find((p) => p.curso === curso);
  if (!plano) throw new RangeError(`No hay plano de la primera calle para el curso «${curso}»: tiene que ser 3 o 4.`);
  return plano;
}

// ---------------------------------------------------------------------------------------------
// 3. Medir un plano
// ---------------------------------------------------------------------------------------------

function combinaciones(plano) {
  let total = 1n;
  for (const c of plano.campos) total *= BigInt(c.valores);
  return total;
}

function caracteresPara(total) {
  let n = 0;
  let cabe = 1n;
  while (cabe < total) { cabe *= BASE_G; n += 1; }
  return n;
}

/**
 * Cuánto ocupa un plano. Devuelve los bits (con decimales: es el logaritmo de las combinaciones),
 * los caracteres de datos, los caracteres totales (letra del plano + datos + control) y los bits
 * de cada bloque.
 */
export function medirPlano(plano = PLANO_CALLE_1) {
  const bloques = {};
  let bits = 0;
  for (const c of plano.campos) {
    const b = Math.log2(c.valores);
    bits += b;
    bloques[c.bloque] = (bloques[c.bloque] ?? 0) + b;
  }
  const caracteresDeDatos = caracteresPara(combinaciones(plano));
  const caracteres = 1 + caracteresDeDatos + CARACTERES_DE_CONTROL;
  return {
    campos: plano.campos.length,
    bits,
    bitsPorCaracter: Math.log2(BASE),
    caracteresDeDatos,
    caracteres,
    grupos: Math.ceil(caracteres / TAMANO_DE_GRUPO),
    bloques,
  };
}

/** Cuántos bits caben en un código de «caracteres» en total (contando la letra del plano y el control). */
export function bitsQueCabenEn(caracteres) {
  return (caracteres - 1 - CARACTERES_DE_CONTROL) * Math.log2(BASE);
}

// ---------------------------------------------------------------------------------------------
// 4. El control
// ---------------------------------------------------------------------------------------------
// Con los signos como números del 0 al 22 y contando los puestos desde 1:
//   la suma de todos los signos                       da resto 0 al dividir entre 23, y
//   la suma de cada signo multiplicado por su puesto  da resto 0 al dividir entre 23.
// La primera suma delata cualquier signo cambiado. La segunda delata dos vecinos cambiados de
// orden. Las dos juntas delatan cualquier pareja de signos cambiados que estén a menos de 23
// puestos uno de otro. Un código tecleado al azar pasa una vez de cada 529.

const resto = (n) => ((n % BASE) + BASE) % BASE;
const peso = (posicion) => (posicion + 1) % BASE;

function sumas(simbolos) {
  let s0 = 0;
  let s1 = 0;
  for (let i = 0; i < simbolos.length; i += 1) {
    s0 += simbolos[i];
    s1 += peso(i) * simbolos[i];
  }
  return [resto(s0), resto(s1)];
}

/** Los dos signos de control que hay que añadir al final de una lista de signos. */
export function controlDe(simbolos) {
  const n = simbolos.length;
  const [a0, a1] = sumas(simbolos);
  // c1 va en el puesto n y c2 en el n + 1. Sus pesos son vecinos, así que se despeja sin dividir.
  const c2 = resto(peso(n) * a0 - a1);
  const c1 = resto(-a0 - c2);
  return [c1, c2];
}

/** ¿Cuadra el control de una lista de signos que ya lo lleva al final? */
export function controlCuadra(simbolos) {
  const [s0, s1] = sumas(simbolos);
  return s0 === 0 && s1 === 0;
}

function inverso(n) {
  // 23 es primo: el inverso de n es n elevado a 21.
  let r = 1;
  for (let i = 0; i < BASE - 2; i += 1) r = resto(r * n);
  return r;
}

/**
 * Cuando el control no cuadra, dice dónde mirar. Solo es una pista para la pantalla («repasa el
 * tercer grupo»); nunca se corrige el código solo.
 *   { tipo: 'uno',   posiciones }  si se explica con un solo carácter mal copiado
 *   { tipo: 'baile', posiciones }  si se explica con dos vecinos cambiados de orden (la
 *                                  posición es la del primero de los dos)
 *   null                           si no se explica de ninguna de las dos maneras
 * Las posiciones se cuentan desde 0 sobre el código limpio. Puede haber dos candidatas si el
 * código pasa de 23 caracteres.
 */
export function dondeMirar(simbolos) {
  const [s0, s1] = sumas(simbolos);
  if (s0 === 0 && s1 === 0) return null;
  if (s0 !== 0) {
    const pesoDelFallo = resto(s1 * inverso(s0));
    const posiciones = [];
    for (let i = 0; i < simbolos.length; i += 1) if (peso(i) === pesoDelFallo) posiciones.push(i);
    return posiciones.length ? { tipo: 'uno', posiciones } : null;
  }
  const posiciones = [];
  for (let i = 0; i + 1 < simbolos.length; i += 1) {
    if (simbolos[i] !== simbolos[i + 1] && resto(simbolos[i + 1] - simbolos[i]) === s1) posiciones.push(i);
  }
  return posiciones.length ? { tipo: 'baile', posiciones } : null;
}

// ---------------------------------------------------------------------------------------------
// 5. Limpiar lo tecleado y enseñar el código
// ---------------------------------------------------------------------------------------------

/**
 * Pasa a mayúsculas, quita espacios, guiones y puntos, y aplica las equivalencias.
 * Devuelve { codigo, raros }: «raros» son los caracteres que no pueden salir en un código, con
 * su posición (desde 0) en el texto ya limpio. En su sitio queda un «?».
 */
export function limpiar(texto) {
  const raros = [];
  let codigo = '';
  for (const bruto of String(texto).toUpperCase()) {
    if (/[\s\-._·]/.test(bruto)) continue;
    const c = ALFABETO.includes(bruto) ? bruto : EQUIVALENCIAS[bruto];
    if (c === undefined) {
      raros.push({ posicion: codigo.length, caracter: bruto });
      codigo += '?';
    } else {
      codigo += c;
    }
  }
  return { codigo, raros };
}

/** Lo parte en grupos de cuatro separados por un espacio, que es como se enseña y se copia. */
export function presentar(codigo) {
  const grupos = [];
  for (let i = 0; i < codigo.length; i += TAMANO_DE_GRUPO) grupos.push(codigo.slice(i, i + TAMANO_DE_GRUPO));
  return grupos.join(' ');
}

/** En qué grupo (contando desde 1) cae una posición del código limpio. */
export function grupoDe(posicion) {
  return Math.floor(posicion / TAMANO_DE_GRUPO) + 1;
}

// ---------------------------------------------------------------------------------------------
// 6. Reglas que cumple todo barrio de la primera calle
// ---------------------------------------------------------------------------------------------

/**
 * Lo que no puede pasar en un barrio de verdad. Sirve para dos cosas: que el programa no
 * codifique un barrio mal montado, y que un código inventado o mal tecleado que pase el control
 * por casualidad tenga otra criba. Devuelve la lista de frases; vacía si todo cuadra.
 */
export function incoherencias(campos) {
  const mal = [];
  const { marcha1, marcha2, min1, min2, franja } = campos;
  if (marcha1 === 0 && (marcha2 !== 0 || min1 !== 0)) mal.push('La primera obra en marcha está vacía y aun así hay datos de obra.');
  if (marcha2 === 0 && min2 !== 0) mal.push('La segunda obra en marcha está vacía y aun así tiene minutos.');
  if (marcha2 !== 0 && marcha2 <= marcha1) mal.push('Las dos obras en marcha no van en el orden de la lista o son la misma.');
  if (marcha2 === 0 && franja !== 0) mal.push('La franja señala una segunda obra que no existe.');
  // Una obra con 0 minutos ya está terminada (falta cortar la cinta): no recibe chispas, así que
  // la franja solo puede señalar a la segunda cuando las dos siguen en obras. Sin esta regla, el
  // mismo barrio tendría dos códigos distintos.
  if (franja !== 0 && (min1 === 0 || min2 === 0)) mal.push('La franja señala una obra que ya está terminada.');
  for (const m of [marcha1, marcha2]) {
    if (m > 0 && campos[`obra.${OBRAS_DE_LA_CALLE_1[m - 1]}`] === 1) mal.push('Una obra está a la vez hecha y en marcha.');
  }
  const haySolar = campos['obra.solar'] === 1 || [marcha1, marcha2].some((m) => m > 0 && OBRAS_DE_LA_CALLE_1[m - 1] === 'solar');
  if (haySolar !== (campos.solar !== 0)) mal.push('El solar libre y su pieza no casan.');
  if (campos['obra.cole-3'] === 1 && campos['obra.cole-2'] !== 1) mal.push('El cole está en nivel 3 sin haber pasado por el 2.');
  const hayTienda = TIENDAS_PRIMERAS.some((t) => campos[`obra.${t}`] === 1);
  if (hayTienda && campos.primera_tienda === 0) mal.push('Hay una tienda abierta y no consta cuál fue la primera.');
  return mal;
}

// Las reglas del barrio son las mismas en los dos cursos: hablan de obras, no de destrezas.
const REGLAS = Object.freeze({ [PLANO_CALLE_1.letra]: incoherencias, [PLANO_CALLE_1_CUARTO.letra]: incoherencias });

// ---------------------------------------------------------------------------------------------
// 7. Codificar y decodificar
// ---------------------------------------------------------------------------------------------

function comprobarCampos(campos, plano) {
  const nombres = new Set(plano.campos.map((c) => c.nombre));
  for (const nombre of Object.keys(campos)) {
    if (!nombres.has(nombre)) throw new RangeError(`El campo «${nombre}» no está en el plano «${plano.id}».`);
  }
  for (const c of plano.campos) {
    const v = campos[c.nombre];
    if (!Number.isInteger(v) || v < c.desde || v >= c.desde + c.valores) {
      throw new RangeError(`El campo «${c.nombre}» vale ${v} y tiene que ser un entero entre ${c.desde} y ${c.desde + c.valores - 1}.`);
    }
  }
}

/**
 * Empaqueta los campos en un código, sin mirar las reglas del barrio. Lanza un error si falta
 * un campo, si sobra o si alguno se sale de su tamaño. Lo normal es llamar a «codificar».
 */
export function empaquetar(campos, plano = PLANO_CALLE_1) {
  comprobarCampos(campos, plano);
  // Un solo número muy grande: cada campo es una «cifra» con su propio tamaño.
  let numero = 0n;
  for (let i = plano.campos.length - 1; i >= 0; i -= 1) {
    const c = plano.campos[i];
    numero = numero * BigInt(c.valores) + BigInt(campos[c.nombre] - c.desde);
  }
  // Ese número, escrito con los 23 signos, empezando por lo que menos pesa.
  const simbolos = [ALFABETO.indexOf(plano.letra)];
  const n = medirPlano(plano).caracteresDeDatos;
  for (let i = 0; i < n; i += 1) {
    simbolos.push(Number(numero % BASE_G));
    numero /= BASE_G;
  }
  simbolos.push(...controlDe(simbolos));
  return simbolos.map((s) => ALFABETO[s]).join('');
}

/**
 * De los campos de un barrio al código, sin espacios. Además de lo que comprueba «empaquetar»,
 * lanza un error si el barrio no cumple sus reglas: quien llama tiene que haber recortado antes
 * (camposDeLaPartida lo hace y dice qué ha recortado).
 */
export function codificar(campos, plano = PLANO_CALLE_1) {
  comprobarCampos(campos, plano);
  const mal = (REGLAS[plano.letra] ?? (() => []))(campos);
  if (mal.length) throw new RangeError(`El barrio no se puede codificar: ${mal.join(' ')}`);
  return empaquetar(campos, plano);
}

/**
 * De lo que el niño ha tecleado a los campos del barrio. Nunca lanza errores: devuelve
 *   { ok: true, plano, curso, campos, codigo }   (plano es el id; curso, 3 o 4, sale de su letra)
 * o bien { ok: false, motivo, ... } con uno de estos motivos:
 *   'caracter'     hay caracteres que no salen en ningún código → raros: [{ posicion, caracter, grupo }]
 *   'corto'        no hay ni para empezar
 *   'largo'        faltan o sobran caracteres → esperados, tecleados
 *   'control'      el control no cuadra → pista: lo que devuelve dondeMirar, con los grupos
 *   'plano'        la primera letra no es de ningún plano conocido (¿un juego más nuevo?)
 *   'rango'        pasa el control pero no es ningún barrio
 *   'incoherente'  pasa el control pero el barrio no cumple sus reglas → detalles
 */
export function decodificar(texto) {
  const { codigo, raros } = limpiar(texto);
  if (raros.length) {
    return { ok: false, motivo: 'caracter', codigo, raros: raros.map((r) => ({ ...r, grupo: grupoDe(r.posicion) })) };
  }
  if (codigo.length < 1 + CARACTERES_DE_CONTROL + 1) return { ok: false, motivo: 'corto', codigo, tecleados: codigo.length };
  const simbolos = [...codigo].map((c) => ALFABETO.indexOf(c));
  const plano = PLANOS[codigo[0]];
  const esperados = plano ? medirPlano(plano).caracteres : null;
  // Si el largo no es el de su letra pero sí el de otro plano, lo más probable es que la letra
  // del plano esté mal copiada (una K por una C): entonces habla el control, que señala el
  // primer grupo, en vez de decir «faltan dos».
  const largoDeOtroPlano = Object.values(PLANOS).some((p) => medirPlano(p).caracteres === codigo.length);
  if (plano && codigo.length !== esperados && !largoDeOtroPlano) {
    return { ok: false, motivo: 'largo', codigo, esperados, tecleados: codigo.length };
  }
  if (!controlCuadra(simbolos)) {
    const pista = dondeMirar(simbolos);
    return {
      ok: false,
      motivo: 'control',
      codigo,
      pista: pista && { ...pista, grupos: [...new Set(pista.posiciones.map(grupoDe))] },
    };
  }
  if (!plano) return { ok: false, motivo: 'plano', codigo, letra: codigo[0] };
  if (codigo.length !== esperados) return { ok: false, motivo: 'largo', codigo, esperados, tecleados: codigo.length };
  let numero = 0n;
  for (let i = simbolos.length - 1 - CARACTERES_DE_CONTROL; i >= 1; i -= 1) numero = numero * BASE_G + BigInt(simbolos[i]);
  if (numero >= combinaciones(plano)) return { ok: false, motivo: 'rango', codigo };
  const campos = {};
  for (const c of plano.campos) {
    const tamano = BigInt(c.valores);
    campos[c.nombre] = Number(numero % tamano) + c.desde;
    numero /= tamano;
  }
  const detalles = (REGLAS[plano.letra] ?? (() => []))(campos);
  if (detalles.length) return { ok: false, motivo: 'incoherente', codigo, detalles };
  return { ok: true, plano: plano.id, curso: plano.curso, campos, codigo };
}

// ---------------------------------------------------------------------------------------------
// 8. El día del código
// ---------------------------------------------------------------------------------------------

const MS_POR_DIA = 86400000;

/** De una fecha «2027-01-11» al número de día del código. Devuelve null si se sale del plano. */
export function diaDeLaFecha(fechaISO) {
  const dias = Math.round((Date.parse(`${fechaISO}T00:00:00Z`) - Date.parse(`${DIA_CERO}T00:00:00Z`)) / MS_POR_DIA);
  return Number.isInteger(dias) && dias >= 0 && dias < 1024 ? dias : null;
}

/** Del número de día del código a la fecha «2027-01-11». */
export function fechaDelDia(dia) {
  return new Date(Date.parse(`${DIA_CERO}T00:00:00Z`) + dia * MS_POR_DIA).toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------------------------------
// 9. Puente con la partida de sim/economia.js
// ---------------------------------------------------------------------------------------------

const tope = (valor, maximo, nombre, recortes) => {
  const v = Math.max(0, Math.trunc(valor ?? 0));
  if (v > maximo) { recortes.push(`${nombre}: tenía ${v} y en el código caben ${maximo}`); return maximo; }
  return v;
};

/**
 * Saca de una partida (la de sim/economia.js) los campos de contadores, obras, adornos y las dos
 * elecciones que la partida conoce. El resto de los campos (ficha, nombres, toldos, Tachón,
 * medallas y calendario) los pone quien llama.
 *
 * Devuelve { campos, recortes }. «recortes» dice, en frases, lo que no ha cabido: nunca se
 * recorta en silencio.
 *
 * Lo que se pierde a sabiendas: los segundos sueltos de cada obra (se redondea hacia abajo, a
 * favor del niño), el orden en que se terminaron las obras y la jornada a medias.
 */
export function camposDeLaPartida(partida) {
  const recortes = [];
  const campos = {};
  const hechas = new Set(partida.hechas ?? []);
  const enMarcha = [];
  for (const o of partida.obras ?? []) {
    const puesto = OBRAS_DE_LA_CALLE_1.indexOf(o.id);
    if (puesto < 0) throw new RangeError(`La obra «${o.id}» no es de la primera calle.`);
    enMarcha.push({ puesto, id: o.id, min: tope(Math.floor(o.restante_seg / 60), MINUTOS_MAXIMOS_DE_OBRA, `minutos de ${o.id}`, recortes) });
  }
  if (enMarcha.length > 2) throw new RangeError('Hay más de dos obras en marcha: en el código caben dos.');
  // Lo terminado que aún no tiene la cinta cortada viaja como «en marcha, 0 minutos» si queda sitio.
  for (const id of partida.por_inaugurar ?? []) {
    const puesto = OBRAS_DE_LA_CALLE_1.indexOf(id);
    if (puesto < 0) continue;
    if (enMarcha.length < 2) { enMarcha.push({ puesto, id, min: 0 }); hechas.delete(id); } else recortes.push(`inauguración de ${id}: llega ya inaugurada`);
  }
  enMarcha.sort((a, b) => a.puesto - b.puesto);
  for (const id of OBRAS_DE_LA_CALLE_1) campos[`obra.${id}`] = hechas.has(id) ? 1 : 0;
  for (const n of [1, 2]) {
    const o = enMarcha[n - 1];
    campos[`marcha${n}`] = o ? o.puesto + 1 : 0;
    campos[`min${n}`] = o ? o.min : 0;
  }
  // La obra de la franja es la que dice sim/economia.js (obraDeLaFranja): la elegida si sigue en
  // obras y, si no, la primera en marcha. Solo hace falta decirla cuando las dos siguen en obras.
  const obras = partida.obras ?? [];
  const deLaFranja = obras.some((o) => o.id === partida.obra_elegida) ? partida.obra_elegida : (obras[0]?.id ?? null);
  const dosEnObras = enMarcha.length === 2 && enMarcha.every((o) => o.min > 0);
  campos.franja = dosEnObras && enMarcha[1].id === deLaFranja ? 1 : 0;
  campos.ladrillos = tope(partida.ladrillos, 9999, 'ladrillos', recortes);
  campos.farol = tope(partida.chispas_farol, 6, 'chispas del farol', recortes);
  campos.estrellas = tope(partida.estrellas, 255, 'estrellas', recortes);
  campos.hucha = tope(partida.hucha, 9999, 'hucha de la fiesta', recortes);
  campos.fiestas = tope(partida.fiestas, 3, 'fiestas celebradas', recortes);
  campos.primera_tienda = TIENDAS_PRIMERAS.indexOf(partida.primera_tienda) + 1;
  campos.solar = PIEZAS_DEL_SOLAR.indexOf(partida.pieza_del_solar) + 1;
  for (const a of ADORNOS) campos[`adorno.${a}`] = tope(partida.adornos?.[a], 15, `adornos (${a})`, recortes);
  campos.regalo = (partida.regalos_de_reme ?? 0) % 3;
  return { campos, recortes };
}

function minutosDelCatalogo(datos, id) {
  if (!datos) return null;
  const listas = [datos.lugares?.lista, datos.mejoras?.lista, datos.arreglos?.lista, datos.cole?.niveles, [datos.solar_libre]];
  for (const lista of listas) {
    const o = (lista ?? []).find((x) => x && x.id === id);
    if (o && Number.isFinite(o.obra_min)) return o.obra_min;
  }
  return null;
}

/**
 * Lo contrario: de los campos de un código a un objeto con la forma de la partida de
 * sim/economia.js, sin jornada abierta. Si se le pasan los datos de la economía, pone a cada
 * obra en marcha su duración total (para dibujar la barra); si no, la deja igual a lo que falta.
 */
export function partidaDesdeCampos(campos, datos = null) {
  const hechas = [...SIEMPRE_HECHAS];
  for (const id of OBRAS_DE_LA_CALLE_1) if (campos[`obra.${id}`] === 1) hechas.push(id);
  const obras = [];
  const porInaugurar = [];
  let elegida = null;
  for (const n of [1, 2]) {
    const puesto = campos[`marcha${n}`];
    if (!puesto) continue;
    const id = OBRAS_DE_LA_CALLE_1[puesto - 1];
    if (campos[`min${n}`] === 0) {
      hechas.push(id);
      porInaugurar.push(id);
      continue;
    }
    const restante = campos[`min${n}`] * 60;
    const total = Math.max(restante, (minutosDelCatalogo(datos, id) ?? 0) * 60);
    obras.push({ id, restante_seg: restante, total_seg: total });
    if (elegida === null || campos.franja === n - 1) elegida = id;
  }
  const adornos = {};
  for (const a of ADORNOS) if (campos[`adorno.${a}`] > 0) adornos[a] = campos[`adorno.${a}`];
  return {
    version: 1,
    capitulo: 1,
    ladrillos: campos.ladrillos,
    chispas_farol: campos.farol,
    estrellas: campos.estrellas,
    hucha: campos.hucha,
    fiestas: campos.fiestas,
    nivel_cole: 1 + campos['obra.cole-2'] + campos['obra.cole-3'],
    hechas,
    por_inaugurar: porInaugurar,
    obras,
    obra_elegida: elegida,
    primera_tienda: TIENDAS_PRIMERAS[campos.primera_tienda - 1] ?? null,
    pieza_del_solar: PIEZAS_DEL_SOLAR[campos.solar - 1] ?? null,
    adornos,
    regalos_de_reme: campos.regalo,
    jornadas_jugadas: 1, // quien trae un código ya ha jugado: no vuelve a ver los primeros cinco minutos
    dias_jugados: [],
    jornada: null,
    reloj_ms: null,
    cuenta: { ladrillos_ganados: 0, chispas_ganadas: 0, chispas_a_la_hucha: 0, ladrillos_a_la_hucha: 0 },
  };
}

/**
 * Los lugares de la primera calle que hay que abrir para el título de calle (decisión 12 de
 * Pablo; concepto, apartado 8: «cuando están abiertos todos los lugares de una calle»). Son los
 * cinco de datos/economia.json; la Conserjería está abierta desde el principio y no viaja.
 */
export const LUGARES_DEL_TITULO = Object.freeze(['panaderia', 'papeleria', 'aula', 'huerto']);

/**
 * ¿Tiene ya el título de la primera calle? No ocupa sitio en el código: sale de las obras hechas.
 * Una obra terminada con la cinta sin cortar viaja como «en marcha, 0 minutos» y todavía no
 * está abierta, así que aún no da el título (la escena del título va justo después de cortarla).
 */
export function tieneElTituloDeLaCalle(campos) {
  return LUGARES_DEL_TITULO.every((id) => campos[`obra.${id}`] === 1);
}

/** Un barrio recién estrenado: todos los campos a cero salvo los que se le pasen. */
export function camposVacios(plano = PLANO_CALLE_1, cambios = {}) {
  const campos = {};
  for (const c of plano.campos) campos[c.nombre] = c.desde;
  return { ...campos, ...cambios };
}
