// pruebas/apoyo/pantalla-de-mentira.js
// Una pantalla de mentira, lo justo para probar con «node --test» la mitad de pantalla de las
// formas de responder sin abrir un navegador: crea elementos, guarda sus oyentes y deja
// «pulsar» un botón o «teclear» una tecla. No pinta nada.
// No es un archivo de pruebas: «node --test» no lo ejecuta.

/** Dice si un elemento cumple un selector sencillo: «button», «[data-x]», «a[href]», «[role="button"]». */
function cumple(el, selector) {
  return selector.split(',').some((trozo) => {
    const m = /^\s*([a-z]*)(?:\[([a-z-]+)(?:="([^"]*)")?\])?\s*$/i.exec(trozo);
    if (!m) throw new Error(`La pantalla de mentira no entiende el selector «${trozo}»`);
    const [, etiqueta, atributo, valor] = m;
    if (etiqueta && el.tagName.toLowerCase() !== etiqueta.toLowerCase()) return false;
    if (atributo && !el.atributos.has(atributo)) return false;
    if (valor !== undefined && el.atributos.get(atributo) !== valor) return false;
    return true;
  });
}

class Elemento {
  constructor(doc, etiqueta) {
    this.ownerDocument = doc;
    this.tagName = etiqueta.toUpperCase();
    this.atributos = new Map();
    this.hijos = [];
    this.parentNode = null;
    this.oyentes = new Map();
    this.hidden = false;
    this.texto = '';
    this.clases = new Set();
    const clases = this.clases;
    this.classList = {
      add: (...c) => c.forEach((x) => clases.add(x)),
      remove: (...c) => c.forEach((x) => clases.delete(x)),
      contains: (c) => clases.has(c),
      toggle: (c, poner = !clases.has(c)) => { if (poner) clases.add(c); else clases.delete(c); return poner; },
    };
  }

  get className() { return [...this.clases].join(' '); }
  set className(valor) { this.clases.clear(); String(valor).split(/\s+/).filter(Boolean).forEach((c) => this.clases.add(c)); }

  get textContent() { return this.hijos.length ? this.hijos.map((h) => h.textContent).join('') : this.texto; }
  set textContent(valor) { this.replaceChildren(); this.texto = String(valor); }

  /** El dibujo llega como texto: de él solo se sacan las piezas que se pulsan. */
  set innerHTML(valor) {
    this.replaceChildren();
    this.html = String(valor);
    for (const m of this.html.matchAll(/<g class="([^"]*)" data-bandeja="(\d+)"([^>]*)>/g)) {
      const pieza = new Elemento(this.ownerDocument, 'g');
      pieza.className = m[1];
      pieza.setAttribute('data-bandeja', m[2]);
      if (m[3].includes('role="button"')) pieza.setAttribute('role', 'button');
      this.append(pieza);
    }
  }
  get innerHTML() { return this.html ?? ''; }

  setAttribute(nombre, valor) { this.atributos.set(nombre, String(valor)); }
  getAttribute(nombre) { return this.atributos.has(nombre) ? this.atributos.get(nombre) : null; }
  removeAttribute(nombre) { this.atributos.delete(nombre); }

  append(...hijos) {
    for (const h of hijos) {
      h.parentNode?.quitarHijo(h);
      h.parentNode = this;
      this.hijos.push(h);
    }
  }
  quitarHijo(h) { this.hijos = this.hijos.filter((x) => x !== h); h.parentNode = null; }
  replaceChildren(...nuevos) {
    for (const h of this.hijos) h.parentNode = null;
    this.hijos = [];
    this.texto = '';
    this.append(...nuevos);
  }
  remove() {
    if (this.ownerDocument.activeElement && this.contains(this.ownerDocument.activeElement)) this.ownerDocument.activeElement = this.ownerDocument.body;
    this.parentNode?.quitarHijo(this);
  }
  contains(otro) {
    for (let el = otro; el; el = el.parentNode) if (el === this) return true;
    return false;
  }
  closest(selector) {
    for (let el = this; el; el = el.parentNode) if (el instanceof Elemento && cumple(el, selector)) return el;
    return null;
  }
  querySelectorAll(selector) {
    const hallados = [];
    const mirar = (el) => { for (const h of el.hijos) { if (cumple(h, selector)) hallados.push(h); mirar(h); } };
    mirar(this);
    return hallados;
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; }

  addEventListener(tipo, oyente) { if (!this.oyentes.has(tipo)) this.oyentes.set(tipo, new Set()); this.oyentes.get(tipo).add(oyente); }
  removeEventListener(tipo, oyente) { this.oyentes.get(tipo)?.delete(oyente); }
  avisar(suceso) { for (const oyente of [...(this.oyentes.get(suceso.type) ?? [])]) oyente(suceso); }

  focus() {
    this.ownerDocument.activeElement = this;
    this.avisar({ type: 'focus', target: this });
  }
  getBoundingClientRect() { return { width: 0, height: 0, x: 0, y: 0 }; }
}

/** Crea una página de mentira con su cabecera, su cuerpo y un sitio donde montar. */
export function crearPantalla() {
  const doc = { oyentes: new Map(), activeElement: null };
  doc.createElement = (etiqueta) => new Elemento(doc, etiqueta);
  doc.head = new Elemento(doc, 'head');
  doc.body = new Elemento(doc, 'body');
  doc.activeElement = doc.body;
  doc.querySelector = (selector) => doc.head.querySelector(selector) ?? doc.body.querySelector(selector);
  doc.addEventListener = (tipo, oyente) => { if (!doc.oyentes.has(tipo)) doc.oyentes.set(tipo, new Set()); doc.oyentes.get(tipo).add(oyente); };
  doc.removeEventListener = (tipo, oyente) => doc.oyentes.get(tipo)?.delete(oyente);
  const sitio = doc.createElement('div');
  doc.body.append(sitio);

  /** Un clic: avisa al elemento y a todos los que lo contienen, como en un navegador. */
  const pulsar = (el, extra = {}) => {
    const suceso = { type: 'click', target: el, ...extra };
    for (let actual = el; actual; actual = actual.parentNode) actual.avisar?.(suceso);
  };
  /** Una tecla. Devuelve el suceso, para mirar si la forma se la ha quedado. */
  const teclear = (key, extra = {}) => {
    const suceso = { type: 'keydown', key, target: doc.activeElement ?? doc.body, defaultPrevented: false, ctrlKey: false, altKey: false, metaKey: false, shiftKey: false, ...extra };
    suceso.preventDefault = () => { suceso.defaultPrevented = true; };
    for (const oyente of [...(doc.oyentes.get('keydown') ?? [])]) oyente(suceso);
    return suceso;
  };
  /** Busca un botón por su texto exacto (sin contar la tecla que enseña al lado). */
  const boton = (texto) => sitio.querySelectorAll('button').find((b) => (b.hijos[0]?.textContent ?? b.textContent) === texto) ?? null;
  const cuantosOyentes = () => [...doc.oyentes.values()].reduce((n, grupo) => n + grupo.size, 0);
  return { doc, sitio, pulsar, teclear, boton, cuantosOyentes };
}
