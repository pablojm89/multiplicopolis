// actividades/visuales/bandejas.js
// El dibujo de «el de las bandejas». Recibe datos y devuelve el dibujo como texto SVG.
// No toca la pantalla, ni el reloj, ni el azar: con los mismos datos sale el mismo texto.
// Sirve igual para bandejas, bolsas, cajas, estantes y bancales: solo cambian las palabras.
//
// QUÉ DATOS RECIBE (es el campo «dibujo» de una cuenta, sección 08, apartado 5.2)
//   tipo         'bandejas'
//   nombre       el recipiente, en plural: 'bandejas', 'bolsas', 'cajas', 'filas', 'bancales'
//   cosas        lo que va dentro, en plural: 'molletes'. Es optativo
//   cabe         cuántas cosas caben en cada recipiente
//   hay          cuántas cosas hay en el montón. Con este dato el dibujo es «de llenar»
//   grupos       cuántos recipientes dice el enunciado. Con este dato el dibujo es «de contar»
//   modo         'llenar' o 'contar', si se quiere decir a las claras
//   disposicion  'sueltas' (un recipiente al lado de otro) o 'filas' (cada grupo es una
//                fila de la misma bandeja o del mismo bancal). Si no se dice, sale del nombre
//   tapadas      true si el dibujo no debe dejar contar la respuesta. Es lo mismo que
//                «contables: false», que es como lo escribe el generador del anexo A
//   ofrecidas    cuántos recipientes vacíos se dibujan para llenar. Si no se dice, se calcula
//
// Las clases del dibujo llevan todas el prefijo «bj-», para que ninguna hoja de estilos de la
// página las pise (la de las maquetas ya tiene «.bandeja», «.monton» y «.cartel»).
//
// LOS DOS MODOS (sección 03, apartado 4.1)
//   De llenar  Un montón y recipientes vacíos. El estado dice cuáles ha llenado el niño.
//              Con «tapadas», el montón es un saco cerrado con su cartel: no se ve cuánto queda.
//   De contar  Los recipientes ya llenos. Con «tapadas» se ve uno solo; los demás van bajo
//              un paño, y un cartel dice cuántos son en total.
//
// EL ESTADO (segundo parámetro, optativo)
//   orden      los recipientes que ha llenado el niño, en el orden en que los llenó: [0, 2, 1]
//   llenas     atajo: «los 3 primeros» es lo mismo que orden [0, 1, 2]
//   destapado  true para enseñar la verdad: se abre el saco o se levanta el paño. Es como
//              se ve un error en el dibujo
//   numeradas  true para numerar las filas en el margen

const TINTA = '#1a1a1a';
const BLANCO = '#ffffff';
const GRIS_1 = '#f3f3f3';
const GRIS_3 = '#cdcdcd';
const GRIS_4 = '#8a8a8a';
const GRIS_5 = '#555555';

/** Unidades del dibujo que caben en 1 rem. A 1366 × 768, una unidad es un píxel. */
export const UNIDADES_POR_REM = 16;
/** Lado mínimo, en unidades, de lo que se pulsa (sección 07, apartado 8.2). */
export const PULSABLE = 64;

const TOPES = Object.freeze({ cabe: 20, grupos: 12, ofrecidas: 16, hay: 400 });
const EN_FILAS = Object.freeze(['filas', 'hileras', 'bancales', 'estantes']);
const MASCULINOS = Object.freeze(['bancales', 'estantes', 'paquetes', 'lotes', 'sacos', 'botes', 'cajones', 'bancos', 'cestos', 'tarros']);
const TAMANOS = Object.freeze([44, 38, 32, 27, 22, 18, 15, 12]);
const SEPARACION = 11; // entre dos recipientes: más de las 6,4 unidades que pide la sección 07
const ENTRE_ZONAS = 16; // entre el montón (o el saco) y los recipientes
const BORDE = 2; // alrededor de todo, para que no se corte el trazo
/** El sitio que se da por bueno si nadie dice otro: el centro de la pantalla de trabajo. */
export const ANCHO_DE_SIEMPRE = 640;
export const ALTO_DE_SIEMPRE = 400;

function entero(valor, nombre, desde, hasta) {
  if (!Number.isInteger(valor) || valor < desde || valor > hasta) {
    throw new RangeError(`Bandejas: «${nombre}» tiene que ser un número entero de ${desde} a ${hasta}, y es ${valor}`);
  }
  return valor;
}

/** Dice si el nombre del recipiente es masculino («el último bancal») o no («la última bolsa»). */
export function esMasculino(datos) {
  if (datos.genero === 'm') return true;
  if (datos.genero === 'f') return false;
  return MASCULINOS.includes(datos.nombre);
}

/**
 * Repasa los datos de un dibujo y los devuelve completos, con todo lo que no se dijo ya calculado.
 * Se niega si falta algo o si algún número no es entero o se sale de sus topes.
 */
export function prepararBandejas(datos) {
  if (!datos || datos.tipo !== 'bandejas') throw new TypeError('Bandejas: los datos no son de un dibujo de bandejas');
  if (datos.preparado === true) return datos;
  const nombre = typeof datos.nombre === 'string' && datos.nombre ? datos.nombre : 'bandejas';
  const cosas = typeof datos.cosas === 'string' && datos.cosas ? datos.cosas : null;
  const cabe = entero(datos.cabe, 'cabe', 1, TOPES.cabe);
  const hay = datos.hay == null ? null : entero(datos.hay, 'hay', 0, TOPES.hay);
  const grupos = datos.grupos == null ? null : entero(datos.grupos, 'grupos', 1, TOPES.grupos);

  if (datos.tapadas != null && datos.contables != null && Boolean(datos.tapadas) === Boolean(datos.contables)) {
    throw new RangeError('Bandejas: «tapadas» y «contables» dicen cosas contrarias');
  }
  const tapadas = datos.tapadas != null ? Boolean(datos.tapadas) : datos.contables === false;

  let modo = datos.modo ?? null;
  if (modo === null) {
    if (grupos !== null) modo = 'contar';
    else if (hay !== null) modo = 'llenar';
    else throw new RangeError('Bandejas: hace falta «hay» (para llenar) o «grupos» (para contar)');
  }
  if (modo !== 'llenar' && modo !== 'contar') throw new RangeError(`Bandejas: modo desconocido: ${modo}`);
  if (modo === 'contar' && grupos === null) throw new RangeError('Bandejas: para contar hace falta «grupos»');
  if (modo === 'contar' && hay !== null && hay !== grupos * cabe) {
    throw new RangeError(`Bandejas: ${grupos} de ${cabe} no son ${hay}`);
  }

  const disposicion = datos.disposicion ?? (EN_FILAS.includes(nombre) ? 'filas' : 'sueltas');
  if (disposicion !== 'sueltas' && disposicion !== 'filas') throw new RangeError(`Bandejas: disposición desconocida: ${disposicion}`);

  let ofrecidas = 0;
  if (modo === 'llenar') {
    if (datos.ofrecidas != null) {
      ofrecidas = entero(datos.ofrecidas, 'ofrecidas', 1, TOPES.ofrecidas);
    } else {
      // Siempre dos más de las que hacen falta, para que el número de recipientes dibujados
      // no dé la respuesta. Con el saco cerrado se completa además hasta 8, 12 o 16: si no,
      // bastaría contar los recipientes y quitar dos.
      const hacenFalta = hay !== null ? Math.ceil(hay / cabe) : grupos;
      if (hacenFalta === null) throw new RangeError('Bandejas: para llenar hace falta «hay», «grupos» u «ofrecidas»');
      ofrecidas = hacenFalta + 2;
      if (tapadas && hay !== null) ofrecidas = Math.max(8, 4 * Math.ceil(ofrecidas / 4));
      if (ofrecidas > TOPES.ofrecidas) throw new RangeError(`Bandejas: harían falta ${ofrecidas} recipientes y el tope es ${TOPES.ofrecidas}`);
    }
  }
  return Object.freeze({ tipo: 'bandejas', preparado: true, modo, disposicion, nombre, cosas, masculino: esMasculino({ ...datos, nombre }), cabe, hay, grupos, ofrecidas, tapadas });
}

/** Pasa el estado a una lista limpia de recipientes llenados, en su orden y sin repetir. */
export function ordenDe(datos, estado = {}) {
  const d = prepararBandejas(datos);
  if (d.modo !== 'llenar') return [];
  let orden = estado.orden;
  if (!Array.isArray(orden)) {
    const llenas = estado.llenas ?? 0;
    if (!Number.isInteger(llenas) || llenas < 0) throw new RangeError(`Bandejas: «llenas» no puede ser ${llenas}`);
    orden = Array.from({ length: Math.min(llenas, d.ofrecidas) }, (_, i) => i);
  }
  const visto = new Set();
  for (const i of orden) {
    if (!Number.isInteger(i) || i < 0 || i >= d.ofrecidas || visto.has(i)) throw new RangeError(`Bandejas: no se puede llenar el recipiente ${i}`);
    visto.add(i);
  }
  return [...orden];
}

/**
 * Reparte el montón entre los recipientes que el niño ha llenado, en su orden.
 * Devuelve cuántas cosas hay en cada recipiente («contenido»), cuántas quedan en el montón
 * («quedan», o null si el montón no se ve o no existe), cuántos recipientes están llenos del todo
 * («llenas») y cuál se ha quedado a medias («aMedias», o null).
 * Con el saco cerrado todo lo marcado se da por lleno: enseñar otra cosa delataría la respuesta.
 */
export function repartir(datos, estado = {}) {
  const d = prepararBandejas(datos);
  const orden = ordenDe(d, estado);
  const contenido = Array.from({ length: d.ofrecidas }, () => 0);
  const aLaVista = d.hay !== null && (!d.tapadas || estado.destapado === true);
  if (!aLaVista) {
    for (const i of orden) contenido[i] = d.cabe;
    return { contenido, quedan: null, llenas: orden.length, aMedias: null, marcadas: orden.length };
  }
  let quedan = d.hay;
  let llenas = 0;
  let aMedias = null;
  for (const i of orden) {
    const van = Math.min(d.cabe, quedan);
    contenido[i] = van;
    quedan -= van;
    if (van === d.cabe) llenas += 1;
    else if (van > 0) aMedias = i;
  }
  return { contenido, quedan, llenas, aMedias, marcadas: orden.length };
}

/** Dice si todavía se puede llenar otro recipiente (queda alguno vacío y algo en el montón). */
export function cabeOtra(datos, estado = {}) {
  const d = prepararBandejas(datos);
  if (d.modo !== 'llenar') return false;
  const r = repartir(d, estado);
  if (r.marcadas >= d.ofrecidas) return false;
  return r.quedan === null || r.quedan > 0;
}

// ---------- Texto para quien no ve el dibujo ----------

const conCosas = (n, cosas) => (cosas ? `${n} ${cosas}` : `${n}`);
const mayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);

/** Lo que dice de un recipiente un lector de pantalla: «Bolsas, 3 de 6: con 4 molletes». */
export function describirRecipiente(datos, estado, indice) {
  const d = prepararBandejas(datos);
  const n = d.modo === 'llenar' ? repartir(d, estado).contenido[indice] : d.cabe;
  const total = d.modo === 'llenar' ? d.ofrecidas : d.grupos;
  return `${mayuscula(d.nombre)}, ${indice + 1} de ${total}: ${n > 0 ? `con ${conCosas(n, d.cosas)}` : 'sin llenar'}`;
}

/** El dibujo entero en una frase. Con «tapadas» dice los datos, nunca la respuesta. */
export function describirBandejas(datos, estado = {}) {
  const d = prepararBandejas(datos);
  const destapado = estado.destapado === true;
  if (d.modo === 'contar') {
    if (d.tapadas && !destapado) {
      return `Se ve 1 de ${d.grupos} ${d.nombre}, con ${conCosas(d.cabe, d.cosas)}. Lo demás está tapado.`;
    }
    return `${d.grupos} ${d.nombre} con ${conCosas(d.cabe, d.cosas)} cada ${d.masculino ? 'uno' : 'una'}.`;
  }
  const r = repartir(d, estado);
  const marcadas = `${r.marcadas} de ${d.ofrecidas} ${d.nombre} con ${d.cosas ?? 'algo dentro'}.`;
  if (d.hay === null) return `Caben ${conCosas(d.cabe, d.cosas)} en cada ${d.masculino ? 'uno' : 'una'}. ${marcadas}`;
  if (d.tapadas && !destapado) return `Un saco cerrado con ${conCosas(d.hay, d.cosas)}. ${marcadas}`;
  const monton = r.quedan === 0 ? 'No queda nada por colocar.' : `Quedan ${conCosas(r.quedan, d.cosas)} por colocar.`;
  const medias = r.aMedias === null ? '' : ' La última no se llena.';
  return `${monton} ${marcadas}${medias}`;
}

// ---------- Las medidas ----------

const r1 = (n) => String(Math.round(n * 10) / 10);
const limpio = (texto) => String(texto).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Cuántas filas y columnas de huecos tiene por dentro un recipiente suelto. */
function rejilla(cabe) {
  const filas = cabe <= 5 ? 1 : cabe <= 10 ? 2 : cabe <= 15 ? 3 : 4;
  return { filas, columnas: Math.ceil(cabe / filas) };
}

/**
 * Las medidas de todo el dibujo para un tamaño de cosa «t», y dónde va cada parte.
 * El montón va arriba y el saco cerrado a la izquierda; lo demás (los recipientes sueltos o
 * la tabla de filas) ocupa el resto.
 */
function medir(d, t, anchoMax, opciones, destapado) {
  const hueco = Math.round(t * 0.16);
  const margen = Math.round(t * 0.3);
  const tapado = d.tapadas && !destapado;
  // «sitioDePulsables» guarda el mismo sitio que si se pudieran pulsar, aunque ahora no se pueda
  // (la forma de responder está quieta): así el dibujo no encoge ni se mueve al bloquearla.
  const pulsables = (opciones.pulsables === true || opciones.sitioDePulsables === true) && d.modo === 'llenar';
  const m = { t, hueco, margen, tapado };
  let anchoResto = anchoMax - 2 * BORDE;

  if (d.modo === 'llenar' && d.hay !== null) {
    if (tapado) {
      m.saco = { ancho: 150, alto: 104 };
      anchoResto -= m.saco.ancho + ENTRE_ZONAS;
    } else {
      const p = Math.max(12, Math.min(30, Math.round(t * 0.7)));
      const sep = Math.round(p * 0.22);
      const entreCincos = Math.round(p * 0.7);
      const anchoCinco = 5 * p + 4 * sep;
      const cincos = Math.max(1, Math.min(4, Math.floor((anchoResto + entreCincos) / (anchoCinco + entreCincos))));
      const porFila = 5 * cincos;
      const filas = Math.max(1, Math.ceil(d.hay / porFila));
      m.monton = { p, sep, entreCincos, porFila, filas, ancho: cincos * anchoCinco + (cincos - 1) * entreCincos, alto: filas * p + (filas - 1) * sep };
    }
  }

  let resto;
  if (d.disposicion === 'filas') {
    // Una sola bandeja (o un bancal) y cada grupo es una fila.
    const cuantas = d.modo === 'llenar' ? d.ofrecidas : tapado ? 4 : d.grupos;
    const altoFila = pulsables ? Math.max(PULSABLE, t + hueco) : t + hueco;
    const numero = 34; // el margen donde va el número de la fila
    const dentro = 6; // lo que separa las filas del borde de la tabla
    const anchoFila = Math.max(PULSABLE, numero + d.cabe * t + (d.cabe - 1) * hueco + margen);
    m.tabla = { cuantas, altoFila, numero, dentro, anchoFila, ancho: anchoFila + 2 * dentro, alto: cuantas * altoFila + 2 * dentro };
    resto = m.tabla;
  } else {
    const { filas, columnas } = rejilla(d.cabe);
    const ancho = Math.max(PULSABLE, columnas * t + (columnas - 1) * hueco + 2 * margen);
    const alto = Math.max(PULSABLE, filas * t + (filas - 1) * hueco + 2 * margen);
    const cuantas = d.modo === 'llenar' ? d.ofrecidas : tapado ? 1 : d.grupos;
    let porFila = Math.max(1, Math.min(cuantas, Math.floor((anchoResto + SEPARACION) / (ancho + SEPARACION))));
    const filasDeRecipientes = Math.ceil(cuantas / porFila);
    porFila = Math.ceil(cuantas / filasDeRecipientes);
    m.recipiente = { filas, columnas, ancho, alto };
    m.rejilla = {
      cuantas, porFila,
      ancho: porFila * ancho + (porFila - 1) * SEPARACION,
      alto: filasDeRecipientes * alto + (filasDeRecipientes - 1) * SEPARACION,
    };
    if (tapado && d.modo === 'contar') {
      // El paño mide siempre lo mismo: su tamaño no dice cuántos hay debajo.
      m.pano = { ancho: 190, alto: Math.max(alto, 96) };
      m.rejilla.ancho = ancho + SEPARACION + m.pano.ancho;
      m.rejilla.alto = m.pano.alto;
    }
    resto = m.rejilla;
  }

  if (m.saco) {
    const alto = Math.max(m.saco.alto, resto.alto);
    m.saco.x = BORDE;
    m.saco.y = BORDE + (alto - m.saco.alto) / 2;
    resto.x = BORDE + m.saco.ancho + ENTRE_ZONAS;
    resto.y = BORDE + (alto - resto.alto) / 2;
    m.ancho = resto.x + resto.ancho + BORDE;
    m.alto = alto + 2 * BORDE;
  } else if (m.monton) {
    const ancho = Math.max(m.monton.ancho, resto.ancho);
    m.monton.x = BORDE + (ancho - m.monton.ancho) / 2;
    m.monton.y = BORDE;
    resto.x = BORDE + (ancho - resto.ancho) / 2;
    resto.y = BORDE + m.monton.alto + ENTRE_ZONAS;
    m.ancho = ancho + 2 * BORDE;
    m.alto = resto.y + resto.alto + BORDE;
  } else {
    resto.x = BORDE;
    resto.y = BORDE;
    m.ancho = resto.ancho + 2 * BORDE;
    m.alto = resto.alto + 2 * BORDE;
  }
  return m;
}

/** Elige el tamaño más grande con el que el dibujo cabe en el sitio que se le da. */
function elegirMedidas(d, opciones, destapado) {
  const anchoMax = opciones.anchoMax ?? ANCHO_DE_SIEMPRE;
  const altoMax = opciones.altoMax ?? ALTO_DE_SIEMPRE;
  let ultima = null;
  for (const t of TAMANOS) {
    ultima = medir(d, t, anchoMax, opciones, destapado);
    if (ultima.ancho <= anchoMax && ultima.alto <= altoMax) return ultima;
  }
  return ultima; // no cabe ni con el más pequeño: la pantalla lo encogerá
}

/** Cuánto mide el dibujo, en unidades (16 por rem), sin tener que dibujarlo. */
export function medidasDeBandejas(datos, estado = {}, opciones = {}) {
  const d = prepararBandejas(datos);
  const m = elegirMedidas(d, opciones, estado.destapado === true);
  return { ancho: m.ancho, alto: m.alto, cosa: m.t };
}

// ---------- Las piezas del dibujo ----------

const cosa = (cx, cy, r) => `<circle class="bj-cosa" cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="${GRIS_3}" stroke="${TINTA}" stroke-width="2.4"/>`;
const huecoVacio = (cx, cy, r) => `<circle class="bj-hueco" cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="none" stroke="${GRIS_4}" stroke-width="1.9" stroke-dasharray="4 3"/>`;
const letrero = (x, y, texto, tamano = 22, color = TINTA) => `<text x="${r1(x)}" y="${r1(y)}" font-size="${tamano}" font-weight="700" fill="${color}" text-anchor="middle" dominant-baseline="central">${limpio(texto)}</text>`;

function cartel(cx, cy, texto, tamano = 22) {
  const ancho = Math.max(64, String(texto).length * tamano * 0.6 + 24);
  const alto = tamano + 18;
  return [
    '<g class="bj-cartel">',
    `<rect x="${r1(cx - ancho / 2)}" y="${r1(cy - alto / 2)}" width="${r1(ancho)}" height="${r1(alto)}" rx="5" fill="${BLANCO}" stroke="${TINTA}" stroke-width="2.4"/>`,
    letrero(cx, cy + 1, texto, tamano),
    '</g>',
  ];
}

/**
 * El cartel del paño: dice cuántos grupos hay EN TOTAL, contando el que se ve. Lo dice con esas
 * palabras, porque un cartel puesto sobre lo tapado se lee como «los que hay debajo», y entonces
 * sale uno de más. Con sitio va en dos renglones; en un paño bajo, en uno solo.
 */
function cartelDelTotal(cx, cy, texto, altoLibre) {
  const EN_TOTAL = 'En total';
  if (altoLibre < 76) return cartel(cx, cy, `${EN_TOTAL}: ${texto}`, 17);
  const ancho = Math.max(96, String(texto).length * 22 * 0.6 + 24, EN_TOTAL.length * 17 * 0.6 + 24);
  const alto = 17 + 22 + 26;
  return [
    '<g class="bj-cartel">',
    `<rect x="${r1(cx - ancho / 2)}" y="${r1(cy - alto / 2)}" width="${r1(ancho)}" height="${r1(alto)}" rx="5" fill="${BLANCO}" stroke="${TINTA}" stroke-width="2.4"/>`,
    letrero(cx, cy - 13, EN_TOTAL, 17),
    letrero(cx, cy + 14, texto, 22),
    '</g>',
  ];
}

/** Un trapo que tapa: siempre con la misma forma, para que no diga nada de lo que hay debajo. */
function pano(x, y, ancho, alto, texto) {
  const pliegues = [0.2, 0.5, 0.8].map((parte) => {
    const px = x + ancho * parte;
    return `<path d="M ${r1(px)} ${r1(y + 8)} q 7 ${r1(alto / 4)} 0 ${r1(alto / 2 - 8)} q -7 ${r1(alto / 4)} 0 ${r1(alto / 2 - 8)}" fill="none" stroke="${GRIS_4}" stroke-width="2"/>`;
  });
  return [
    '<g class="bj-pano">',
    `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(ancho)}" height="${r1(alto)}" rx="10" fill="${GRIS_3}" stroke="${TINTA}" stroke-width="3" stroke-dasharray="10 6"/>`,
    ...pliegues,
    ...cartelDelTotal(x + ancho / 2, y + alto / 2, texto, alto),
    '</g>',
  ];
}

/** Los atributos que convierten una pieza en algo que se pulsa. */
function comoBoton(d, estado, indice, lleno) {
  return ` role="button" tabindex="0" aria-pressed="${lleno ? 'true' : 'false'}" aria-label="${limpio(describirRecipiente(d, estado, indice))}"`;
}

function dibujarMonton(d, m, r, x0, y0) {
  const { p, sep, entreCincos, porFila } = m.monton;
  const lineas = ['<g class="bj-monton">'];
  for (let i = 0; i < r.quedan; i += 1) {
    const col = i % porFila;
    const fila = Math.floor(i / porFila);
    const cx = x0 + col * (p + sep) + Math.floor(col / 5) * (entreCincos - sep) + p / 2;
    const cy = y0 + fila * (p + sep) + p / 2;
    lineas.push(cosa(cx, cy, p / 2 - 1.5));
  }
  lineas.push('</g>');
  return lineas;
}

function dibujarSaco(d, m, x0, y0) {
  const { ancho, alto } = m.saco;
  const cx = x0 + ancho / 2;
  return [
    '<g class="bj-saco">',
    `<path d="M ${r1(x0 + 34)} ${r1(y0 + 20)} L ${r1(x0 + 26)} ${r1(y0 + 4)} L ${r1(x0 + ancho - 26)} ${r1(y0 + 4)} L ${r1(x0 + ancho - 34)} ${r1(y0 + 20)} Q ${r1(x0 + ancho + 6)} ${r1(y0 + alto / 2 + 10)} ${r1(x0 + ancho - 16)} ${r1(y0 + alto - 2)} L ${r1(x0 + 16)} ${r1(y0 + alto - 2)} Q ${r1(x0 - 6)} ${r1(y0 + alto / 2 + 10)} ${r1(x0 + 34)} ${r1(y0 + 20)} Z" fill="${GRIS_3}" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"/>`,
    `<path d="M ${r1(x0 + 30)} ${r1(y0 + 20)} L ${r1(x0 + ancho - 30)} ${r1(y0 + 20)}" fill="none" stroke="${TINTA}" stroke-width="3" stroke-linecap="round"/>`,
    ...cartel(cx, y0 + alto / 2 + 12, d.hay, 26),
    '</g>',
  ];
}

/** Un recipiente suelto (bandeja, bolsa, caja) con «n» cosas dentro. */
function dibujarRecipiente(d, m, x, y, n, extra, clase) {
  const { columnas, ancho, alto } = m.recipiente;
  const { t, hueco } = m;
  const filasDentro = Math.ceil(d.cabe / columnas);
  const anchoDentro = columnas * t + (columnas - 1) * hueco;
  const altoDentro = filasDentro * t + (filasDentro - 1) * hueco;
  const dx = x + (ancho - anchoDentro) / 2;
  const dy = y + (alto - altoDentro) / 2;
  const aMedias = n > 0 && n < d.cabe;
  const lineas = [
    `<g class="${clase}"${extra}>`,
    `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(ancho)}" height="${r1(alto)}" rx="8" fill="${GRIS_1}" stroke="${TINTA}" stroke-width="3"${aMedias ? ' stroke-dasharray="8 5"' : ''}/>`,
  ];
  for (let i = 0; i < d.cabe; i += 1) {
    const cx = dx + (i % columnas) * (t + hueco) + t / 2;
    const cy = dy + Math.floor(i / columnas) * (t + hueco) + t / 2;
    lineas.push(i < n ? cosa(cx, cy, t / 2 - 1.5) : huecoVacio(cx, cy, t / 2 - 1.5));
  }
  lineas.push('</g>');
  return lineas;
}

/** Una fila de la bandeja grande o del bancal, con su número en el margen. */
function dibujarFila(d, m, x, y, n, numero, extra, clase) {
  const { altoFila, anchoFila, numero: anchoNumero } = m.tabla;
  const { t, hueco } = m;
  const aMedias = n > 0 && n < d.cabe;
  const lineas = [
    `<g class="${clase}"${extra}>`,
    // La zona que se pulsa es la fila entera; lo que se ve deja un hueco con la fila de al lado.
    `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(anchoFila)}" height="${r1(altoFila)}" fill="transparent" stroke="none"/>`,
    `<rect x="${r1(x)}" y="${r1(y + 3)}" width="${r1(anchoFila)}" height="${r1(altoFila - 6)}" rx="6" fill="${n > 0 ? BLANCO : GRIS_1}" stroke="${GRIS_5}" stroke-width="1.5"${aMedias ? ' stroke-dasharray="8 5"' : ''}/>`,
  ];
  if (numero !== null) lineas.push(letrero(x + anchoNumero / 2, y + altoFila / 2 + 1, numero, 18, GRIS_5));
  for (let i = 0; i < d.cabe; i += 1) {
    const cx = x + anchoNumero + i * (t + hueco) + t / 2;
    const cy = y + altoFila / 2;
    lineas.push(i < n ? cosa(cx, cy, t / 2 - 1.5) : huecoVacio(cx, cy, t / 2 - 1.5));
  }
  lineas.push('</g>');
  return lineas;
}

/**
 * Devuelve el dibujo como texto SVG.
 *   datos     el campo «dibujo» de la cuenta (ver arriba)
 *   estado    qué ha llenado el niño y si el dibujo se enseña destapado
 *   opciones  anchoMax y altoMax: el sitio que hay, en unidades (16 por rem);
 *             pulsables: true para que cada recipiente sea un botón (lo usa «marcar-dibujo»)
 *             sitioDePulsables: true para que ocupe lo mismo que con «pulsables», sin botones
 */
export function dibujarBandejas(datos, estado = {}, opciones = {}) {
  const d = prepararBandejas(datos);
  const destapado = estado.destapado === true;
  const m = elegirMedidas(d, opciones, destapado);
  const r = d.modo === 'llenar' ? repartir(d, estado) : null;
  const pulsables = opciones.pulsables === true && d.modo === 'llenar';
  const numeradas = estado.numeradas === true || destapado || pulsables || (opciones.sitioDePulsables === true && d.modo === 'llenar');
  const lineas = [];
  if (m.monton) lineas.push(...dibujarMonton(d, m, r, m.monton.x, m.monton.y));
  if (m.saco) lineas.push(...dibujarSaco(d, m, m.saco.x, m.saco.y));

  const piezaDe = (i) => {
    const n = d.modo === 'llenar' ? r.contenido[i] : d.cabe;
    const clase = `bj-bandeja${n === d.cabe ? ' bj-llena' : n > 0 ? ' bj-a-medias' : ''}`;
    const extra = d.modo === 'llenar' ? ` data-bandeja="${i}"${pulsables ? comoBoton(d, estado, i, n > 0) : ''}` : '';
    return { n, clase, extra };
  };

  if (m.tabla) {
    const { cuantas, altoFila, anchoFila, dentro, ancho, alto, x, y } = m.tabla;
    lineas.push(`<g class="bj-tabla"><rect x="${r1(x)}" y="${r1(y)}" width="${r1(ancho)}" height="${r1(alto)}" rx="10" fill="${GRIS_1}" stroke="${TINTA}" stroke-width="3"/>`);
    const fx = x + dentro;
    const fy = y + dentro;
    if (d.modo === 'contar' && m.tapado) {
      lineas.push(...dibujarFila(d, m, fx, fy, d.cabe, null, '', 'bj-bandeja bj-llena'));
      lineas.push(...pano(fx - 2, fy + altoFila + 2, anchoFila + 4, (cuantas - 1) * altoFila - 2, `${d.grupos} ${d.nombre}`));
    } else {
      for (let i = 0; i < cuantas; i += 1) {
        const { n, clase, extra } = piezaDe(i);
        lineas.push(...dibujarFila(d, m, fx, fy + i * altoFila, n, numeradas ? i + 1 : null, extra, clase));
      }
    }
    lineas.push('</g>');
  } else {
    const { cuantas, porFila, x, y } = m.rejilla;
    const { ancho, alto } = m.recipiente;
    for (let i = 0; i < cuantas; i += 1) {
      const { n, clase, extra } = piezaDe(i);
      const px = x + (i % porFila) * (ancho + SEPARACION);
      const py = y + Math.floor(i / porFila) * (alto + SEPARACION) + (m.pano ? (m.pano.alto - alto) / 2 : 0);
      lineas.push(...dibujarRecipiente(d, m, px, py, n, extra, clase));
    }
    if (m.pano) lineas.push(...pano(x + ancho + SEPARACION, y, m.pano.ancho, m.pano.alto, `${d.grupos} ${d.nombre}`));
  }

  const etiqueta = limpio(describirBandejas(d, estado));
  const papel = pulsables ? 'group' : 'img';
  const rem = (n) => r1(n / UNIDADES_POR_REM);
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" class="dibujo-bandejas" data-modo="${d.modo}" viewBox="0 0 ${r1(m.ancho)} ${r1(m.alto)}" width="${r1(m.ancho)}" height="${r1(m.alto)}" style="width:${rem(m.ancho)}rem;height:auto;max-width:100%" role="${papel}" aria-label="${etiqueta}" font-family="system-ui, 'Segoe UI', Roboto, Ubuntu, 'Noto Sans', 'Liberation Sans', Arial, sans-serif">`,
    ...lineas,
    '</svg>',
    '',
  ].join('\n');
}
