// Matemópolis · prototipo de cajas · las piezas con las que se pintan todas las pantallas.
//
// Aquí no hay ninguna regla del juego: solo cajas, botones y bocadillos. Todo lo que se pulsa
// es un <button> de verdad (así el tabulador, Intro y la barra espaciadora funcionan solos) y
// enseña al lado la tecla que hace lo mismo.

/** Crea un elemento con su clase, sus atributos y sus hijos (textos u otros elementos). */
export function crear(etiqueta, clase = '', ...hijos) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  for (const hijo of hijos.flat()) {
    if (hijo === null || hijo === undefined || hijo === false) continue;
    el.append(hijo instanceof Node ? hijo : document.createTextNode(String(hijo)));
  }
  return el;
}

/** Pone atributos a un elemento y lo devuelve. Los valores null o false no se ponen. */
export function con(el, atributos) {
  for (const [nombre, valor] of Object.entries(atributos)) {
    if (valor === null || valor === undefined || valor === false) continue;
    el.setAttribute(nombre, valor === true ? '' : String(valor));
  }
  return el;
}

/** Rellena los comodines de un texto: «Te faltan {n} ladrillos». */
export function rellenar(texto, valores = {}) {
  return String(texto).replace(/\{([a-z_]+)\}/g, (todo, nombre) => (valores[nombre] !== undefined && valores[nombre] !== null ? String(valores[nombre]) : todo));
}

const TECLAS_ESCRITAS = [
  [/\s*\(Intro\)\s*$/i, 'Intro'],
  [/\s*\(barra espaciadora\)\s*$/i, 'Espacio'],
];

/** «Empezar (Intro)» → { texto: 'Empezar', tecla: 'Intro' }. Los textos del guion traen así su tecla. */
export function partirTecla(texto) {
  for (const [patron, tecla] of TECLAS_ESCRITAS) {
    if (patron.test(texto)) return { texto: texto.replace(patron, ''), tecla };
  }
  return { texto, tecla: null };
}

/** La tecla que hace lo mismo que un botón, en su recuadro. */
export function tecla(nombre) {
  return crear('kbd', '', nombre);
}

/**
 * Un botón. Todo lo que se pulsa en el prototipo sale de aquí.
 *   texto      lo que dice; si acaba en «(Intro)» o «(barra espaciadora)», de ahí sale su tecla
 *   detalle    una línea pequeña debajo
 *   tecla      la tecla que hace lo mismo (se enseña siempre que la haya)
 *   clase      'principal', 'ancho', 'izquierda'…
 *   id         queda en data-boton, para encontrarlo (lo usa el guion de Playwright)
 *   alPulsar   qué hacer
 *   apagado    true si ahora no se puede usar: se ve con rayas y no hace nada
 */
export function boton({ texto, detalle = null, tecla: suTecla = null, clase = '', id = null, alPulsar = null, apagado = false, datos = null }) {
  const partes = partirTecla(texto);
  const b = crear('button', `boton${clase ? ` ${clase}` : ''}${apagado ? ' no-se-puede' : ''}`);
  b.type = 'button';
  const palabras = crear('span', 'b-texto', crear('span', 'b-titulo', partes.texto));
  if (detalle) palabras.append(crear('small', '', detalle));
  b.append(palabras);
  const queTecla = suTecla ?? partes.tecla;
  if (queTecla) b.append(tecla(queTecla));
  if (id) b.setAttribute('data-boton', id);
  if (datos) for (const [nombre, valor] of Object.entries(datos)) b.setAttribute(`data-${nombre}`, String(valor));
  if (apagado) b.setAttribute('aria-disabled', 'true');
  // «alPulsar» recibe el clic: con «detail» 0 el clic nació del teclado (Intro o Espacio sobre el botón).
  if (alPulsar) b.addEventListener('click', (ev) => { if (b.getAttribute('aria-disabled') !== 'true') alPulsar(ev); });
  return b;
}

/** El bocadillo de un personaje. «quien» es su nombre ya escrito; puede ir vacío. */
export function bocadillo(quien, texto, clase = '') {
  const p = crear('p', `bocadillo${clase ? ` ${clase}` : ''}`);
  if (quien) p.append(crear('span', 'quien', quien));
  p.append(crear('span', 'dicho', texto));
  return p;
}

/** La etiqueta de estado: siempre con su palabra, nunca solo el color. */
export function chip(texto, clase = '') {
  return crear('span', `chip${clase ? ` ${clase}` : ''}`, texto);
}

/** La barra de una obra o de la campana. «parte» va de 0 a 1; «ganado» es el trozo recién saltado. */
export function barra(parte, { ganado = 0, clase = '' } = {}) {
  const hecho = Math.max(0, Math.min(1, parte));
  const salto = Math.max(0, Math.min(hecho, ganado));
  const b = crear('div', `barra-obra${clase ? ` ${clase}` : ''}`);
  b.setAttribute('role', 'img');
  b.setAttribute('aria-label', `Hecho: ${Math.round(hecho * 100)} por ciento`);
  const lleno = crear('i', 'lleno');
  lleno.style.width = `${((hecho - salto) * 100).toFixed(1)}%`;
  b.append(lleno);
  if (salto > 0) {
    const nuevo = crear('i', 'ganado');
    nuevo.style.width = `${(salto * 100).toFixed(1)}%`;
    b.append(nuevo);
  }
  return b;
}

/** El hueco de una caja sin dibujo: un recuadro con su nombre en cursiva. */
export function hueco(nombre, clase = '') {
  return crear('div', `ilus${clase ? ` ${clase}` : ''}`, crear('span', '', nombre));
}

/** Los minutos que quedan, redondeados hacia arriba (lo que se lee en un reloj de obra). */
export function minutosQueQuedan(segundos) {
  return Math.max(0, Math.ceil(segundos / 60 - 1e-9));
}

/** Dice si la tecla se ha pulsado sobre algo que ya se pulsa solo con Intro o Espacio. */
export function esPulsable(el) {
  return Boolean(el && el.closest && el.closest('button, a[href], summary, [role="button"]'));
}

/** Lo que se pulsa y se ve dentro de un elemento, en orden de lectura. */
export function pulsablesDe(raiz) {
  return [...raiz.querySelectorAll('button, [role="button"]')].filter((el) => el.offsetParent !== null && el.getAttribute('aria-disabled') !== 'true');
}

/**
 * Mueve el foco con una flecha entre las piezas marcadas con «selector», a la más cercana en
 * esa dirección. Devuelve true si lo ha movido.
 */
export function moverConFlecha(raiz, selector, teclaPulsada) {
  const direccion = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[teclaPulsada];
  if (!direccion) return false;
  const piezas = [...raiz.querySelectorAll(selector)].filter((el) => el.offsetParent !== null);
  if (piezas.length === 0) return false;
  const actual = piezas.find((el) => el === document.activeElement);
  if (!actual) { piezas[0].focus(); return true; }
  const centro = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const [x0, y0] = centro(actual);
  let mejor = null;
  let menor = Infinity;
  for (const pieza of piezas) {
    if (pieza === actual) continue;
    const [x, y] = centro(pieza);
    const avance = (x - x0) * direccion[0] + (y - y0) * direccion[1];
    if (avance <= 1) continue;
    const desvio = Math.abs((x - x0) * direccion[1]) + Math.abs((y - y0) * direccion[0]);
    const distancia = avance + desvio * 2.5;
    if (distancia < menor) { menor = distancia; mejor = pieza; }
  }
  if (mejor) mejor.focus();
  return true;
}

// Lo que hay debajo del ratón mientras tiene un botón bajado (null si no lo tiene).
let pulsandoEn = null;
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
  document.addEventListener('pointerdown', (ev) => { pulsandoEn = ev.target instanceof Node ? ev.target : null; }, true);
  for (const tipo of ['pointerup', 'pointercancel', 'dragend']) document.addEventListener(tipo, () => { pulsandoEn = null; }, true);
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') window.addEventListener('blur', () => { pulsandoEn = null; });
}

/** Vacía un elemento y le pone hijos nuevos. Si el foco estaba dentro, lo devuelve a la pieza con la misma marca. */
export function repintar(zona, hijos) {
  const activo = document.activeElement;
  const marca = activo && zona.contains(activo) ? (activo.getAttribute('data-foco') || activo.getAttribute('data-boton')) : null;
  zona.replaceChildren(...[hijos].flat().filter((h) => h !== null && h !== undefined && h !== false));
  if (marca) {
    const otra = [...zona.querySelectorAll('[data-foco], [data-boton]')].find((el) => (el.getAttribute('data-foco') || el.getAttribute('data-boton')) === marca);
    if (otra) otra.focus();
  }
}

/**
 * Una zona que solo se repinta cuando cambia lo que enseña. «firma» es un texto corto con todo
 * lo que se ve: si es el mismo que la última vez, no se toca nada (ni el foco ni el ratón).
 */
export function zonaViva(etiqueta, clase) {
  const el = crear(etiqueta, clase);
  let ultima = null;
  return {
    el,
    poner(firma, pintar) {
      const texto = typeof firma === 'string' ? firma : JSON.stringify(firma);
      if (texto === ultima) return false;
      // Con un botón del ratón bajado dentro de la zona no se repinta: si el botón se cambiara
      // por otro igual entre bajar y soltar el dedo, el clic se perdería. Se pinta a la siguiente.
      if (pulsandoEn && el.contains(pulsandoEn)) return false;
      ultima = texto;
      repintar(el, pintar());
      return true;
    },
  };
}
