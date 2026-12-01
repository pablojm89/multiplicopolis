// Matemópolis · prototipo · el modo con dibujos (se abre con «?dibujos»: ui/con-dibujos.js).
//
// Es el MISMO prototipo del piloto, con los dibujos aprobados puestos encima, para ver cómo lo
// verá un niño. Aquí no se decide nada del juego: no se toca el hilo, ni el registro, ni lo que
// se pulsa. Las pantallas se pintan como siempre y este módulo, al verlas cambiar, las viste:
//   - el mapa, sobre la lámina de la calle, con cada lugar en su solar (diseño, sección 07,
//     disposición «Mapa»); lo que no está abierto, en gris o apagado: el gris es un filtro sobre
//     la misma imagen (07, apartado 6);
//   - los personajes con su gesto en los bocadillos y, grandes, junto a la tarea y en las láminas;
//   - la figurita elegida (la hoja de delegados) en «Elige tu personaje» y en la barra de arriba;
//   - lo que aún no está dibujado, con un hueco y una etiqueta pequeña: «dibujo en camino».
// Lo exacto (monedas, bandejas, cuentas, textos) lo sigue dibujando el juego por código.
//
// NI EL ARTE NI ESTE CÓDIGO VAN EN LA COPIA SIN INTERNET DEL PILOTO (prototipo/sw.js). Las rutas
// de los dibujos se montan aquí con la carpeta y el nombre por separado, a propósito, para que
// herramientas/lista-de-archivos.js no las siga, y este archivo y dibujos.css están en su lista
// «aparte»: el piloto se juega sin dibujos y su descarga no crece. Sin red, con «?dibujos», el
// juego sigue sin dibujos (si no llega este archivo) o con los huecos «dibujo en camino».
//
// Cuando se apruebe un dibujo nuevo (datos/arte.json, estado «aprobada»), se añade a APROBADOS.
// Si una imagen de la lista no llega (no está en arte/, o no hay red), se pone su hueco y no se
// vuelve a pedir: nunca se ve rota ni se pide sin parar.

import { NOMBRE_DE } from './textos.js';

// ---------------------------------------------------------------------------------------------
// El arte
// ---------------------------------------------------------------------------------------------

// arte/ está en la raíz del juego, al lado de prototipo/ (en el juego publicado: ../arte/<id>.webp).
const CARPETA_DEL_ARTE = '../../arte/';

// Las imágenes del lote 1 aprobadas (datos/arte.json, 1-12-2026) que usa el prototipo.
const APROBADOS = new Set([
  'lamina-calle-colegio',
  'conserjeria-n1', 'aula-n1', 'huerto-n1', 'panaderia-n1', 'papeleria-n1', 'colegio-n1',
  'talleres-de-tarde', 'tablon-de-la-plaza', 'fruteria-dormida',
  'reme-jarras', 'reme-lapiz', 'reme-farol',
  'dire-llavero', 'dire-cinta', 'dire-aplauso',
  'rafa-bandeja', 'rafa-duda', 'rafa-brazos',
  'yoli-caja', 'yoli-etiqueta', 'yoli-satisfecha',
  'hoja-delegados', 'icono',
]);

// Los recortes que saca herramientas/integrar_arte.py de una imagen aprobada.
const RECORTE_DE = {
  'hoja-delegados-1': 'hoja-delegados', 'hoja-delegados-2': 'hoja-delegados', 'hoja-delegados-3': 'hoja-delegados',
  'hoja-delegados-4': 'hoja-delegados', 'hoja-delegados-5': 'hoja-delegados', 'hoja-delegados-6': 'hoja-delegados',
  'icono-pestana': 'icono',
};
const EXTENSION_DE = { 'icono-pestana': '.png' };

// Lo que se sabe de cada imagen en esta página: 'cargando', 'bien' o 'mal' (no llegó: sin red,
// o no está en arte/). Una imagen que falló no se vuelve a pedir: desde entonces sale su hueco.
const ESTADO_DEL_ARTE = new Map();
let alFallarUnDibujo = () => {};

const estaAprobado = (id) => Boolean(id) && (APROBADOS.has(id) || APROBADOS.has(RECORTE_DE[id]));
const hayDibujo = (id) => estaAprobado(id) && ESTADO_DEL_ARTE.get(id) !== 'mal';
const direccionDe = (id) => new URL(CARPETA_DEL_ARTE + id + (EXTENSION_DE[id] ?? '.webp'), import.meta.url).href;

function seCayo(id) {
  if (ESTADO_DEL_ARTE.get(id) === 'mal') return;
  ESTADO_DEL_ARTE.set(id, 'mal');
  alFallarUnDibujo();
}

/**
 * Pide una imagen una sola vez para saber si llega (las caras de los bocadillos van de fondo, y
 * un fondo que no llega no avisa). Al fallar, la pantalla se vuelve a vestir con su hueco.
 */
function probar(id) {
  if (!estaAprobado(id)) return 'mal';
  const sabido = ESTADO_DEL_ARTE.get(id);
  if (sabido) return sabido;
  ESTADO_DEL_ARTE.set(id, 'cargando');
  const prueba = new Image();
  prueba.addEventListener('load', () => { if (ESTADO_DEL_ARTE.get(id) === 'cargando') ESTADO_DEL_ARTE.set(id, 'bien'); }, { once: true });
  prueba.addEventListener('error', () => seCayo(id), { once: true });
  prueba.src = direccionDe(id);
  return 'cargando';
}

/**
 * Una imagen del arte. Si no está aprobada, o no llega, su hueco con «dibujo en camino». El
 * hueco hereda los atributos de la imagen (data-gesto…): así quien la puso no la vuelve a pedir.
 */
function imagen(id, clase = '', que = '') {
  if (!hayDibujo(id)) return hueco(clase, que);
  const img = document.createElement('img');
  img.className = `dib-img${clase ? ` ${clase}` : ''}`;
  img.alt = '';
  img.draggable = false;
  img.setAttribute('data-dibujo', id);
  img.addEventListener('load', () => { if (ESTADO_DEL_ARTE.get(id) !== 'mal') ESTADO_DEL_ARTE.set(id, 'bien'); }, { once: true });
  img.addEventListener('error', () => {
    const sitio = hueco(clase, que);
    for (const { name, value } of [...img.attributes]) if (name.startsWith('data-') || name.startsWith('aria-') || name === 'style') sitio.setAttribute(name, value);
    if (img.parentNode) img.replaceWith(sitio);
    seCayo(id);
  }, { once: true });
  img.src = direccionDe(id);
  return img;
}

/** El sitio de un dibujo que todavía no ha llegado: digno, con su etiqueta pequeña. */
function hueco(clase = '', que = '') {
  const el = document.createElement('div');
  el.className = `dib-hueco${clase ? ` ${clase}` : ''}`;
  const etiqueta = document.createElement('span');
  etiqueta.className = 'dib-en-camino';
  etiqueta.textContent = que ? `${que}: dibujo en camino` : 'dibujo en camino';
  el.append(etiqueta);
  return el;
}

function elemento(etiqueta, clase, texto = null) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto !== null) el.textContent = texto;
  return el;
}

// ---------------------------------------------------------------------------------------------
// Los personajes: su cara en los bocadillos y su figura grande
// ---------------------------------------------------------------------------------------------

// Dónde cae la cara en cada imagen, para el recorte redondo del bocadillo: tamaño del dibujo
// (en % del ancho del círculo) y posición (background-position, en %). Medido sobre el arte:
// la cabeza ocupa una quinta parte del alto en los mayores y una cuarta en los niños.
const CARAS = {
  'reme-jarras': [240, 47, 21], 'reme-lapiz': [240, 48, 20], 'reme-farol': [240, 52, 19.5],
  'dire-llavero': [240, 40, 19.5], 'dire-cinta': [240, 49, 19], 'dire-aplauso': [240, 48, 18.5],
  'rafa-bandeja': [240, 40, 22], 'rafa-duda': [240, 49, 21.5], 'rafa-brazos': [240, 44, 22],
  'yoli-caja': [240, 36, 21], 'yoli-etiqueta': [240, 40, 18.5], 'yoli-satisfecha': [240, 41, 18],
  'hoja-delegados-1': [176, 43.3, 14.6], 'hoja-delegados-2': [150, 36, 8], 'hoja-delegados-3': [209, 30.8, 11.4],
  'hoja-delegados-4': [149, 30.4, 8.1], 'hoja-delegados-5': [161, 42.6, 5], 'hoja-delegados-6': [141, 31.5, 4.5],
};

// El gesto de siempre de cada uno (diseno/05-mundo-y-guion.md, fichas de los personajes).
const GESTO_DE = { reme: 'reme-jarras', rafa: 'rafa-bandeja', yoli: 'yoli-caja', dire: 'dire-llavero' };
// «Reme» → reme. La seño de apoyo no tiene dibujo todavía (lote 2): sale su hueco.
const QUIEN_ES = Object.fromEntries(Object.entries(NOMBRE_DE).filter(([, nombre]) => nombre).map(([quien, nombre]) => [nombre, quien]));

/** El gesto de quien habla, según lo que diga (la clave de su texto, si se sabe). */
function gestoDelDicho(quien, clave = '') {
  if (quien === 'reme') {
    if (/farol|rebosa|ronda|luz/.test(clave)) return 'reme-farol';
    if (/obra|gestion|nombre|guia|paso|instru/.test(clave)) return 'reme-lapiz';
    return 'reme-jarras';
  }
  if (quien === 'rafa') return /turno|abierto|gracias/.test(clave) ? 'rafa-brazos' : 'rafa-bandeja';
  if (quien === 'yoli') return /turno|abierto|gracias/.test(clave) ? 'yoli-satisfecha' : 'yoli-caja';
  if (quien === 'dire') return /abierto|hecho|titulo|aplau|cinta\.cortada/.test(clave) ? 'dire-aplauso' : 'dire-llavero';
  return GESTO_DE[quien] ?? null;
}

/** Pone (o cambia) la cara de quien habla en un bocadillo. «gesto» es la imagen; null: sin dibujo. */
function ponerCara(bocadillo, quien, gesto) {
  let cara = bocadillo.querySelector(':scope > .dib-cara');
  const conDibujo = Boolean(gesto && CARAS[gesto] && probar(gesto) !== 'mal');
  const marca = `${quien}|${gesto}|${conDibujo ? 'si' : 'no'}`;
  if (cara && cara.getAttribute('data-gesto') === marca) return;
  if (!cara) {
    cara = elemento('span', 'dib-cara');
    cara.setAttribute('aria-hidden', 'true');
    bocadillo.prepend(cara);
  }
  bocadillo.classList.add('dib-con-cara');
  cara.setAttribute('data-gesto', marca);
  const etiqueta = bocadillo.querySelector(':scope > .dib-de-la-cara');
  if (conDibujo) {
    cara.classList.remove('sin-dibujo');
    ponerFondoDeCara(cara, gesto);
    etiqueta?.remove();
  } else {
    // Sin su dibujo (la seño de apoyo, del lote 2, o una imagen que no llega): el círculo con un
    // lápiz y, junto al nombre, «dibujo en camino».
    cara.classList.add('sin-dibujo');
    cara.style.backgroundImage = '';
    if (!etiqueta) {
      const nueva = elemento('span', 'dib-en-camino dib-de-la-cara', 'dibujo en camino');
      nueva.setAttribute('aria-hidden', 'true');
      const nombre = bocadillo.querySelector(':scope > .quien');
      if (nombre) nombre.after(nueva);
      else cara.after(nueva);
    }
  }
}

/** El recorte redondo de la cara de una imagen, de fondo. */
function ponerFondoDeCara(el, id) {
  const recorte = CARAS[id];
  el.style.backgroundImage = `url("${direccionDe(id)}")`;
  if (recorte) {
    el.style.backgroundSize = `${recorte[0]}% auto`;
    el.style.backgroundPosition = `${recorte[1]}% ${recorte[2]}%`;
  }
}

/** La figura grande de un personaje dentro de «contenedor» (una sola por contenedor). */
function ponerFigura(contenedor, gesto, clase) {
  if (!contenedor) return null;
  const figura = contenedor.querySelector(`:scope > .dib-figura.${clase}`);
  // Si su imagen no llegó, se queda su hueco (que lleva el mismo data-gesto): no se pide otra vez.
  if (figura && figura.getAttribute('data-gesto') === gesto) return figura;
  const nueva = imagen(gesto, `dib-figura ${clase}`);
  nueva.setAttribute('data-gesto', gesto);
  nueva.setAttribute('aria-hidden', 'true');
  if (figura) figura.replaceWith(nueva);
  else contenedor.append(nueva);
  return nueva;
}

function quitarFigura(contenedor, clase) {
  contenedor?.querySelector(`:scope > .dib-figura.${clase}`)?.remove();
}

// ---------------------------------------------------------------------------------------------
// La calle: la lámina y cada lugar en su solar
// ---------------------------------------------------------------------------------------------

// Los solares de la lámina (datos/arte.json, «lamina-calle-colegio», campo «solares»): la punta
// delantera de cada uno y su ancho, en % de la lámina de 1536 × 1024. «puerta» es la de cada
// edificio (su campo «puerta», en % de su imagen): de ahí sale la ola de color. «id» es el de la caja del
// mapa del prototipo; los que el prototipo no tiene (talleres, tablón, frutería) se ven dormidos.
const SOLARES = [
  { id: 'talleres-de-tarde', imagen: 'talleres-de-tarde', punta: [12.03, 42.13], puerta: [60.5, 68], ancho: 13.35, nombre: 'Talleres de tarde', fila: 'arriba' },
  { id: 'aula', imagen: 'aula-n1', punta: [27.32, 42.11], puerta: [69.3, 65.3], ancho: 13.35, nombre: 'Aula nueva', fila: 'arriba' },
  { id: 'colegio', imagen: 'colegio-n1', punta: [46.56, 42.24], puerta: [53.4, 63.3], doble: true, fila: 'arriba' },
  { id: 'conserjeria', imagen: 'conserjeria-n1', punta: [72.47, 42.11], puerta: [59.6, 69.3], ancho: 13.28, nombre: 'Conserjería de Reme', fila: 'arriba' },
  { id: 'huerto', imagen: 'huerto-n1', punta: [87.75, 42.13], puerta: [69.8, 72.7], ancho: 13.22, nombre: 'Huerto', fila: 'arriba' },
  { id: 'panaderia', imagen: 'panaderia-n1', punta: [19.59, 95.08], puerta: [50, 69.7], ancho: 13.22, nombre: 'Panadería de Rafa', fila: 'abajo' },
  { id: 'papeleria', imagen: 'papeleria-n1', punta: [34.67, 95.1], puerta: [50.7, 69.6], ancho: 13.09, nombre: 'Papelería de Yoli', fila: 'abajo' },
  { id: 'tablon-de-la-plaza', imagen: 'tablon-de-la-plaza', punta: [49.9, 95.08], puerta: [51.1, 51], ancho: 13.09, nombre: 'Tablón de la plaza', fila: 'abajo' },
  { id: 'fruteria', imagen: 'fruteria-dormida', punta: [80.08, 95.1], puerta: [49.6, 68.5], ancho: 13.22, nombre: 'Frutería', fila: 'abajo', siempre: 'dormido' },
];
const SOLAR_DE = Object.fromEntries(SOLARES.map((s) => [s.id, s]));
// Los que no están en el prototipo: solo se miran (ni se pulsan ni cambian).
const DE_ADORNO = ['talleres-de-tarde', 'tablon-de-la-plaza', 'fruteria'];
// Los que, con la llave, despachan en un puesto provisional de la calle (aún sin dibujo).
const CON_PUESTO = ['panaderia', 'papeleria', 'huerto'];

// La base de todo edificio en su imagen de 1024 × 1024 (datos/arte.json, «_base»): mide 900 de
// ancho y su punta delantera cae a 962 del borde de arriba.
const BASE = { ancho: 900 / 1024, punta: 962 / 1024 };
// El colegio (1536 × 1024) tiene base propia («colegio-n1», «base_propia»): su punta y la escala
// con la que tapa su solar doble de la lámina.
const COLEGIO = { lienzo: [1536, 1024], punta: [594.2, 982.5], escala: 0.31 };

/** El recuadro de la imagen de un solar, en % de la lámina: { x, y, an, al }. */
function recuadroDe(solar) {
  const [px, py] = solar.punta;
  if (solar.doble) {
    const an = COLEGIO.escala * 100;
    const al = COLEGIO.escala * 100;
    return { x: px - (COLEGIO.punta[0] / COLEGIO.lienzo[0]) * an, y: py - (COLEGIO.punta[1] / COLEGIO.lienzo[1]) * al, an, al };
  }
  const an = solar.ancho / BASE.ancho;
  const al = an * 1.5; // la lámina es 3:2: un cuadrado de «an» % de ancho mide 1,5 veces eso de alto
  return { x: px - an / 2, y: py - BASE.punta * al, an, al };
}

function colocar(el, r) {
  el.style.left = `${r.x.toFixed(2)}%`;
  el.style.top = `${r.y.toFixed(2)}%`;
  el.style.width = `${r.an.toFixed(2)}%`;
  el.style.height = `${r.al.toFixed(2)}%`;
}

const PALABRAS = { dormido: 'DORMIDO', 'con-llave': 'CON LLAVE', 'en-obras': 'EN OBRAS', 'por-inaugurar': 'LISTO: CORTA LA CINTA', abierto: 'ABIERTO' };

/** Dónde sale la ola de color: la puerta del edificio, en % de su imagen. */
function ponerLaPuerta(el, solar) {
  const [px, py] = solar?.puerta ?? [50, 70];
  el.style.setProperty('--px', `${px}%`);
  el.style.setProperty('--py', `${py}%`);
}

/**
 * La calle entera, de adorno: la lámina y cada lugar en su solar. «placas»: 'todas' pone el
 * nombre de cada lugar, también el del colegio (las láminas del timbre, la portada, el final);
 * 'adorno', solo el de los que el mapa no tiene (en el mapa, las placas las pone el prototipo).
 */
function crearCalle(placas) {
  const calle = elemento('div', 'dib-calle');
  calle.setAttribute('aria-hidden', 'true');
  calle.append(imagen('lamina-calle-colegio', 'dib-lamina'));
  for (const s of SOLARES) {
    const sitio = elemento('div', `dib-edificio dib-${s.fila}${s.doble ? ' doble' : ''}`);
    sitio.setAttribute('data-solar', s.id);
    if (CON_PUESTO.includes(s.id)) sitio.setAttribute('data-puesto', '');
    colocar(sitio, recuadroDe(s));
    ponerLaPuerta(sitio, s);
    // Dos capas de la misma imagen: la gris debajo y la de color encima. Al abrirse un lugar la
    // de color sale de la puerta en un círculo que crece (la «ola de color», 07, apartado 6).
    sitio.append(imagen(s.imagen, 'dib-gris'), imagen(s.imagen, 'dib-color'));
    // La marca de lo que aún no tiene dibujo (el puesto provisional, el andamio): «en camino».
    const marca = elemento('span', 'dib-marca');
    marca.append(elemento('span', 'dib-lapiz'), elemento('span', '', 'en camino'));
    sitio.append(marca);
    const conPlaca = placas === 'todas' || DE_ADORNO.includes(s.id) || s.id === 'aula';
    if (conPlaca) {
      const placa = elemento('span', 'dib-placa-adorno');
      placa.append(elemento('span', 'dib-nombre', s.nombre ?? 'El cole'), elemento('span', 'dib-palabra'));
      if (s.id === 'colegio') placa.append(elemento('span', 'dib-hechos'));
      sitio.append(placa);
    }
    calle.append(sitio);
  }
  return calle;
}

/** Lo que dice el hilo de cada lugar, para la calle. Sin partida, todo dormido salvo la luz de Reme. */
function estadosDe(v) {
  const e = Object.fromEntries(SOLARES.map((s) => [s.id, 'dormido']));
  e.conserjeria = 'con-luz';
  if (!v || !Array.isArray(v.cajas)) return e;
  for (const c of v.cajas) {
    if (c.clase === 'cole') {
      e.colegio = c.estado;
      const aula = (c.arreglos ?? []).find((a) => a.id === 'aula');
      if (aula) e.aula = aula.estado;
    } else if (SOLAR_DE[c.id]) {
      // Antes de «Luz» la Conserjería no duerme: es la única con luz (como en la portada).
      e[c.id] = c.id === 'conserjeria' && c.estado !== 'abierto' ? 'con-luz' : c.estado;
    }
  }
  return e;
}

/**
 * Pinta el estado de cada lugar de una calle. «cole» (si se sabe): { nombre, hechos }, el nombre
 * del colegio y los arreglos ya inaugurados, que van en su placa (sus dibujos, en camino).
 */
function ponerEstados(calle, estados, palabras = PALABRAS, cole = null) {
  for (const sitio of calle.querySelectorAll('[data-solar]')) {
    const id = sitio.getAttribute('data-solar');
    const estado = SOLAR_DE[id]?.siempre ?? estados[id] ?? 'dormido';
    if (sitio.getAttribute('data-estado') !== estado) sitio.setAttribute('data-estado', estado);
    const marca = sitio.querySelector(':scope > .dib-marca');
    if (marca) marca.title = estado === 'en-obras' ? 'andamio: dibujo en camino' : 'puesto provisional: dibujo en camino';
    const palabra = sitio.querySelector('.dib-palabra');
    const texto = estado === 'con-luz' ? 'CON LUZ' : (palabras[estado] ?? PALABRAS[estado] ?? '');
    if (palabra && palabra.textContent !== texto) palabra.textContent = texto;
    if (id === 'colegio' && cole) {
      const nombre = sitio.querySelector('.dib-nombre');
      if (nombre && nombre.textContent !== cole.nombre) nombre.textContent = cole.nombre;
      const hechos = sitio.querySelector('.dib-hechos');
      const linea = cole.hechos.length ? `Arreglos: ${cole.hechos.join(', ')}` : '';
      if (hechos && hechos.textContent !== linea) hechos.textContent = linea;
    }
  }
}

// ---------------------------------------------------------------------------------------------
// Activar
// ---------------------------------------------------------------------------------------------

/**
 * Pone los dibujos en esta página. «raiz» es el <main id="pantalla">; «ctx», lo que el juego
 * sabe de la partida (null en las piezas de medida). Devuelve { pintado }: el juego lo llama
 * después de pintar, y además se miran solos los cambios de la pantalla.
 */
export async function activar(raiz, ctx = null) {
  const html = document.documentElement;
  html.classList.add('con-dibujos');

  // El icono en la pestaña (un recorte del icono, que entero no se reconoce a 32 píxeles).
  for (const viejo of document.querySelectorAll('link[rel~="icon"]')) viejo.remove();
  const icono = document.createElement('link');
  icono.rel = 'icon';
  icono.type = 'image/png';
  icono.href = direccionDe('icono-pestana');
  document.head.append(icono);

  // La hoja de estilos de los dibujos; se espera a que llegue para no enseñar nada a medias.
  const hoja = document.createElement('link');
  hoja.rel = 'stylesheet';
  hoja.href = new URL('./dibujos.css', import.meta.url).href;
  await new Promise((listo) => {
    hoja.addEventListener('load', listo, { once: true });
    hoja.addEventListener('error', listo, { once: true });
    document.head.append(hoja);
  });

  // Se piden ya las imágenes que salen en casi todas las pantallas.
  for (const id of ['lamina-calle-colegio', 'conserjeria-n1', 'panaderia-n1', 'papeleria-n1', 'huerto-n1', 'colegio-n1', 'reme-jarras', 'rafa-bandeja', 'yoli-caja']) probar(id);

  const vestir = crearVestidor(raiz, ctx);
  // Si una imagen no llega, se viste otra vez la pantalla: sale su hueco en todas partes.
  let pendiente = false;
  alFallarUnDibujo = () => {
    if (pendiente) return;
    pendiente = true;
    queueMicrotask(() => { pendiente = false; vestir.ahora(); });
  };
  const observador = new MutationObserver(() => vestir.ahora());
  vestir.observador = observador;
  observador.observe(raiz, { childList: true, subtree: true });
  vestir.ahora();
  return { pintado: () => vestir.ahora() };
}

// ---------------------------------------------------------------------------------------------
// Vestir cada pantalla
// ---------------------------------------------------------------------------------------------

function crearVestidor(raiz, ctx) {
  const calleDelMapa = crearCalle('adorno');
  const callesDeLamina = new Map(); // una calle de adorno por pantalla que la enseña
  let acierto = { clave: null, hasta: 0 };
  let relojDelAcierto = null;
  const yo = { ahora: null, observador: null };

  const vista = () => (ctx ? ctx.vista : null);
  const palabras = () => ctx?.prototipo?.mapa?.estados ?? PALABRAS;

  // --- Los bocadillos: la cara de quien habla, con el gesto que toca ---
  function caras(pantalla) {
    const v = vista();
    const dichos = ctx?.ui?.dichos ?? [];
    raiz.querySelectorAll('.bocadillo').forEach((b) => {
      const nombre = b.querySelector(':scope > .quien')?.textContent?.trim();
      if (!nombre) return;
      const quien = QUIEN_ES[nombre] ?? (nombre.startsWith('La seño') ? 'apoyo' : null);
      if (!quien) return;
      let gesto = GESTO_DE[quien] ?? null;
      const lugar = b.getAttribute('data-bocadillo');
      if (lugar) {
        // En el mapa: quien ofrece algo en su lugar.
        const cajaLista = v?.puede?.cajas_de_tienda?.some((c) => c.lugar === lugar);
        if (lugar === 'conserjeria') gesto = 'reme-lapiz';
        else if (quien === 'rafa') gesto = cajaLista ? 'rafa-brazos' : 'rafa-bandeja';
        else if (quien === 'yoli') gesto = cajaLista ? 'yoli-satisfecha' : 'yoli-caja';
        else if (quien === 'reme') gesto = cajaLista ? 'reme-farol' : 'reme-jarras';
      } else if (b.closest('.dichos')) {
        const i = [...b.parentNode.children].filter((x) => x.classList.contains('bocadillo')).indexOf(b);
        gesto = gestoDelDicho(quien, dichos[i]?.clave ?? '');
      } else if (b.closest('.siguiente') || b.closest('.panel')) {
        gesto = quien === 'reme' ? 'reme-lapiz' : gestoDelDicho(quien);
      } else if (b.closest('.t-bocadillo') && v?.tarea) {
        gesto = gestoDeLaTarea(v.tarea);
      } else {
        gesto = gestoDeLamina(pantalla, quien) ?? gesto;
      }
      ponerCara(b, quien, quien === 'apoyo' ? null : gesto);
    });
  }

  function gestoDeLamina(pantalla, quien) {
    const tabla = {
      inauguracion: { dire: 'dire-cinta', reme: 'reme-jarras' },
      inaugurada: { dire: 'dire-aplauso', reme: 'reme-farol', rafa: 'rafa-brazos', yoli: 'yoli-satisfecha' },
      'entrada-final': { reme: 'reme-farol' },
      terminar: { reme: 'reme-farol' },
    };
    return tabla[pantalla]?.[quien] ?? null;
  }

  // --- La tarea: quien atiende, grande, al lado; con su gesto según vaya la cuenta ---
  function quienAtiende(tr) {
    if (tr.clase !== 'turno') return 'reme';
    return ctx?.cajaDe?.(tr.lugar)?.quien ?? 'reme';
  }

  function gestoDeLaTarea(tr) {
    const quien = quienAtiende(tr);
    const error = ['pequeno', 'otra-vez', 'gemelo'].includes(tr.etapa);
    const contento = acierto.clave === claveDeLaTarea(tr) && Date.now() < acierto.hasta;
    if (quien === 'rafa') return error ? 'rafa-duda' : contento ? 'rafa-brazos' : 'rafa-bandeja';
    if (quien === 'yoli') return error ? 'yoli-etiqueta' : contento ? 'yoli-satisfecha' : 'yoli-caja';
    if (error) return tr.clase === 'turno' ? 'reme-lapiz' : 'reme-jarras';
    if (contento) return 'reme-farol';
    return tr.clase === 'turno' ? 'reme-jarras' : 'reme-lapiz';
  }

  const claveDeLaTarea = (tr) => `${tr.clase}|${tr.lugar ?? ''}|${tr.numero}`;
  let resultadosVistos = null;

  // Tras acertar a la primera, quien atiende lo celebra un par de segundos con la cuenta nueva.
  function mirarElAcierto(tr) {
    const marca = `${tr.clase}|${tr.lugar ?? ''}`;
    const n = (tr.resultados ?? []).length;
    if (resultadosVistos && resultadosVistos.marca === marca && n > resultadosVistos.n && tr.resultados[n - 1] === 'primera') {
      acierto = { clave: claveDeLaTarea(tr), hasta: Date.now() + 2500 };
      if (relojDelAcierto) window.clearTimeout(relojDelAcierto);
      relojDelAcierto = window.setTimeout(() => { relojDelAcierto = null; yo.ahora(); }, 2600);
    }
    resultadosVistos = { marca, n };
  }

  // El tendero, grande, dentro de «Quién pide», justo encima de su bocadillo (07, apartado 4.3:
  // «quién pide (mostrador de frente) … y, abajo, el tendero con su bocadillo»). Los personajes
  // miran un poco a la derecha (guía de estilo, apartado 4): hacia la cuenta.
  function vestirTarea() {
    const tr = vista()?.tarea;
    if (!tr) return;
    mirarElAcierto(tr);
    const mostrador = raiz.querySelector('.t-quien .ilus.mostrador');
    if (!mostrador) return;
    // Solo los mostradores de la Panadería y la Papelería están encargados (lote 1): esos dicen
    // «dibujo en camino». Reme (la ronda, el Huerto, la gestión) atiende sin mostrador.
    const conMostrador = tr.clase === 'turno' && ['panaderia', 'papeleria'].includes(tr.lugar);
    mostrador.classList.add('dib-con-tendero');
    mostrador.classList.toggle('dib-sin-mostrador', !conMostrador);
    const etiqueta = mostrador.querySelector(':scope > .dib-en-camino');
    if (conMostrador && !etiqueta) mostrador.append(elemento('span', 'dib-en-camino dib-del-mostrador', 'mostrador: dibujo en camino'));
    if (!conMostrador && etiqueta) etiqueta.remove();
    ponerFigura(mostrador, gestoDeLaTarea(tr), 'en-tarea');
  }

  // --- El mapa ---
  function vestirMapa() {
    const zona = raiz.querySelector('.mapa-zona');
    if (!zona) return;
    if (zona.firstElementChild !== calleDelMapa) zona.prepend(calleDelMapa);
    ponerEstados(calleDelMapa, estadosDe(vista()), palabras());
    for (const sitio of zona.querySelectorAll('.hueco-solar')) {
      if (sitio.classList.contains('cole')) {
        const placa = sitio.querySelector(':scope > .fila');
        if (placa) { placa.classList.add('dib-placa-cole'); colocarPlacaDelCole(placa); }
        sitio.querySelector(':scope > .arreglos')?.classList.add('dib-arreglos');
        continue;
      }
      const boton = sitio.querySelector(':scope > [data-caja]');
      const solar = SOLAR_DE[boton?.getAttribute('data-caja')];
      if (!solar) continue;
      colocar(sitio, recuadroDe(solar));
      sitio.setAttribute('data-dib-fila', solar.fila);
      sitio.setAttribute('data-dib-solar', solar.id);
      envolverEnPlaca(boton);
    }
    // El Aula nueva (la llave corta del rato final) es un arreglo del prototipo, pero tiene su
    // solar en la calle: su botón se pone sobre su dibujo, como los demás lugares, y el solar
    // pierde su placa de adorno (si no, el Aula saldría dos veces y solo una se podría pulsar).
    const aula = zona.querySelector('.arreglos [data-caja="aula"]');
    const solarDelAula = calleDelMapa.querySelector('[data-solar="aula"]');
    if (aula) {
      const r = recuadroDe(SOLAR_DE.aula);
      aula.classList.add('dib-en-su-solar');
      for (const [nombre, valor] of [['--x', r.x], ['--y', r.y], ['--an', r.an], ['--al', r.al]]) aula.style.setProperty(nombre, valor.toFixed(2));
      envolverEnPlaca(aula);
      solarDelAula?.setAttribute('data-con-boton', '');
    } else solarDelAula?.removeAttribute('data-con-boton');
    // La figurita, sobre el lugar pulsado (en el juego salta a ese lugar).
    const n = vista()?.figurita;
    const id = n ? `hoja-delegados-${n}` : null;
    const elegida = zona.querySelector('.hueco-solar > .solar.elegida, .arreglos > .dib-en-su-solar.elegida');
    const conYo = Boolean(elegida && id && hayDibujo(id) && probar(id) !== 'mal');
    zona.querySelectorAll('.dib-yo').forEach((el) => { if (!conYo || el.parentNode !== elegida) el.remove(); });
    if (conYo && !elegida.querySelector(':scope > .dib-yo')) {
      const yoEn = elemento('span', 'dib-yo');
      ponerFondoDeCara(yoEn, id);
      elegida.append(yoEn);
    }
    // «Elige tu personaje»: la hoja de delegados.
    for (const b of zona.querySelectorAll('.elegir-figuritas [data-elegir]')) {
      const idDelegado = `hoja-delegados-${b.getAttribute('data-elegir')}`;
      if (!b.querySelector('.dib-delegado')) b.prepend(imagen(idDelegado, 'dib-delegado'));
    }
  }

  function colocarPlacaDelCole(placa) {
    const r = recuadroDe(SOLAR_DE.colegio);
    // Sobre el tejado (el colegio lleva su placa en la fachada; esta es la del prototipo).
    placa.style.left = `${(r.x + r.an * 0.16).toFixed(2)}%`;
    placa.style.width = `${(r.an * 0.66).toFixed(2)}%`;
    placa.style.top = `${(r.y + 1.6).toFixed(2)}%`;
  }

  // Lo que dice cada caja va en una placa, encima del dibujo (07, apartado 6: una sola placa).
  // La tecla del lugar (1, 2) se queda donde estaba, como hija del botón, y se pinta en la placa.
  function envolverEnPlaca(boton) {
    if (boton.querySelector(':scope > .dib-placa')) return;
    const placa = elemento('span', 'dib-placa');
    placa.append(...[...boton.childNodes].filter((n) => !(n.nodeType === 1 && n.tagName === 'KBD')));
    boton.prepend(placa);
  }

  // --- La figurita de la barra de arriba ---
  function vestirFigurita() {
    const caja = raiz.querySelector('.barra .yo .ilus.fig');
    if (!caja) return;
    const n = caja.textContent.trim();
    const id = `hoja-delegados-${n}`;
    const marca = hayDibujo(id) && probar(id) !== 'mal' ? n : '';
    if ((caja.getAttribute('data-dib') ?? '') === marca) return;
    if (marca) {
      caja.setAttribute('data-dib', n);
      caja.classList.add('dib-fig');
      ponerFondoDeCara(caja, id);
    } else {
      // Sin su dibujo, la figurita del prototipo: el número.
      caja.removeAttribute('data-dib');
      caja.classList.remove('dib-fig');
      caja.style.backgroundImage = '';
    }
  }

  // --- Las láminas ---
  function calleDeLamina(clave) {
    if (!callesDeLamina.has(clave)) callesDeLamina.set(clave, crearCalle('todas'));
    return callesDeLamina.get(clave);
  }

  // El colegio en las láminas: su nombre (el elegido) y los arreglos ya inaugurados, que aún
  // no tienen dibujo (la hoja de obras pequeñas está encargada).
  function coleDe(v) {
    const cole = v?.cajas?.find((c) => c.clase === 'cole');
    if (!cole) return null;
    const nombres = ctx?.textos?.listas?.nombres_de_colegio ?? [];
    const nombre = v.colegio !== null && v.colegio !== undefined && nombres[v.colegio] ? nombres[v.colegio] : cole.rotulo;
    return { nombre, hechos: (cole.arreglos ?? []).filter((a) => a.estado === 'abierto' && a.id !== 'aula').map((a) => a.rotulo) };
  }

  function ponerCalleEnElHueco(sitio, clave, v) {
    if (!sitio) return;
    sitio.classList.add('dib-con-calle');
    const calle = calleDeLamina(clave);
    let marco = sitio.querySelector(':scope > .dib-marco');
    if (!marco) {
      marco = elemento('div', 'dib-marco');
      sitio.append(marco);
    }
    if (calle.parentNode !== marco) marco.append(calle);
    ponerEstados(calle, estadosDe(v), palabras(), coleDe(v));
  }

  const primerLado = () => raiz.querySelector('.lamina.escena > .lado:not(.fin)');
  // Quien habla primero en la lámina (su figura va grande debajo de lo que dice).
  function quienHablaPrimero() {
    const nombre = raiz.querySelector('.lamina .bocadillo > .quien')?.textContent?.trim();
    return QUIEN_ES[nombre] ?? null;
  }

  function vestirLamina(pantalla) {
    const v = vista();
    const lado = primerLado();
    if (pantalla === 'inauguracion' || pantalla === 'inaugurada') {
      const fachada = raiz.querySelector('.fachada');
      const id = fachada?.getAttribute('data-caja');
      // Un arreglo (la cancela…) es del cole y aún no tiene dibujo: se enciende el colegio, y una
      // etiqueta dice que el del arreglo está en camino. Así siempre hay algo que encender.
      const solar = SOLAR_DE[id] ?? SOLAR_DE.colegio;
      const sitio = fachada?.querySelector(':scope > .ilus');
      if (sitio && !sitio.classList.contains('dib-con-edificio')) {
        sitio.classList.add('dib-con-edificio');
        if (solar.doble) sitio.classList.add('doble');
        ponerLaPuerta(sitio, solar);
        sitio.append(imagen(solar.imagen, 'dib-gris'), imagen(solar.imagen, 'dib-color'));
        if (!SOLAR_DE[id]) {
          const nombre = fachada.querySelector('.nombre')?.textContent?.trim() || 'el arreglo';
          sitio.append(elemento('span', 'dib-en-camino dib-del-arreglo', `${nombre}: dibujo en camino`));
        }
      }
      fachada?.classList.add('dib-fachada');
      ponerFigura(lado, pantalla === 'inauguracion' ? 'dire-cinta' : 'dire-aplauso', 'en-lamina');
      return;
    }
    if (pantalla === 'timbre-corto' || pantalla === 'timbre-b' || pantalla === 'timbre-final' || pantalla === 'terminado') {
      ponerCalleEnElHueco(raiz.querySelector('.lamina .lado.fin > .ilus'), pantalla, v);
      const quien = quienHablaPrimero();
      ponerFigura(lado, quien ? gestoDelDicho(quien, 'timbre') : (pantalla === 'terminado' ? 'reme-farol' : 'dire-aplauso'), 'en-lamina');
      return;
    }
    if (pantalla === 'entrada-b' || pantalla === 'entrada-final' || pantalla === 'retomar' || pantalla === 'terminar') {
      const quien = quienHablaPrimero() ?? 'reme';
      ponerFigura(lado, gestoDeLamina(pantalla, quien) ?? GESTO_DE[quien] ?? 'reme-jarras', 'en-lamina');
    }
  }

  function vestirPortada() {
    const barrio = raiz.querySelector('.barrio-dormido');
    if (!barrio) return;
    barrio.classList.add('dib-con-calle');
    let marco = barrio.querySelector(':scope > .dib-marco');
    if (!marco) {
      marco = elemento('div', 'dib-marco');
      barrio.append(marco);
    }
    const calle = calleDeLamina('portada');
    if (calle.parentNode !== marco) marco.append(calle);
    ponerEstados(calle, estadosDe(null), palabras());
    if (!marco.querySelector('.dib-en-camino')) marco.append(elemento('span', 'dib-en-camino dib-aviso-portada', 'barrio dormido y portada: dibujo en camino'));
    // El dire, con el llavero, entre el barrio y el cartel de «Empezar»: te da las llaves.
    ponerFigura(barrio.parentNode, 'dire-llavero', 'en-portada');
  }

  // Las tres puertas (puertas.html): un personaje pequeño en cada una, siempre el mismo.
  const DE_CADA_PUERTA = { decorar: 'yoli-satisfecha', album: 'dire-aplauso', operaciones: 'reme-lapiz' };
  function vestirPuertas() {
    for (const b of raiz.querySelectorAll('.tres-puertas [data-puerta]')) {
      const gesto = DE_CADA_PUERTA[b.getAttribute('data-puerta')];
      if (gesto) ponerFigura(b, gesto, 'en-puerta');
    }
  }

  function vestirEntrada() {
    const hoja = raiz.querySelector('.lamina.entrada');
    if (!hoja || hoja.querySelector(':scope > .dib-icono')) return;
    hoja.prepend(imagen('icono', 'dib-icono'));
  }

  // --- Todo, cada vez que la pantalla cambia ---
  yo.ahora = () => {
    const observador = yo.observador;
    observador?.disconnect();
    try {
      const pantalla = raiz.getAttribute('data-pantalla') ?? '';
      if (pantalla === 'mapa') vestirMapa();
      else if (pantalla === 'tarea') vestirTarea();
      else if (pantalla === 'portada') vestirPortada();
      else if (pantalla === 'puesto') vestirEntrada();
      else if (pantalla === 'puertas') vestirPuertas();
      else vestirLamina(pantalla);
      if (pantalla !== 'tarea') quitarFigura(raiz, 'en-tarea');
      vestirFigurita();
      caras(pantalla);
    } catch (fallo) {
      console.warn('Los dibujos no han podido vestir la pantalla:', fallo);
    } finally {
      if (observador) {
        observador.takeRecords();
        observador.observe(raiz, { childList: true, subtree: true });
      }
    }
  };
  return yo;
}
