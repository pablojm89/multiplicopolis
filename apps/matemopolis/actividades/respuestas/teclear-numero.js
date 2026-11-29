// actividades/respuestas/teclear-numero.js
// La forma de responder «teclear un número» (sección 08, apartado 6).
// El archivo tiene dos mitades:
//   1. SIN PANTALLA. Funciones puras: con la misma entrada devuelven lo mismo y no tocan nada
//      de fuera. Las usan las pruebas, el alumno robot y el hilo de la jornada.
//   2. CON PANTALLA. «montar» pinta las casillas y el teclado de números, y recoge clics y teclas.
// La forma no corrige por su cuenta, no paga y no mide el tiempo: avisa de cada gesto y de la
// respuesta confirmada, y el hilo de la jornada decide qué pasa después.
//
// LOS GESTOS (lo que hace el niño; también es como responde el robot)
//   { tipo: 'cifra', cifra: 7 }         escribe una cifra en la casilla que tiene el recuadro azul
//   { tipo: 'borrar' }                  Retroceso: borra la última cifra; si no hay, vuelve a la casilla de antes
//   { tipo: 'siguiente' } / 'anterior'  Tabulador: pasa a la otra casilla
//   { tipo: 'casilla', id: 'sobran' }   clic en una casilla
//   { tipo: 'unidad', id, unidad }      elige la unidad, cuando la casilla trae una lista corta
//
// LA RESPUESTA tiene la misma forma que la solución de la cuenta: { llenas: 7, sobran: 2 }.

export const forma = 'teclear-numero';

/** Hasta cuatro cifras: ningún número del juego pasa de 9 999. */
export const CIFRAS_MAXIMAS = 4;

// =====================================================================
// 1. LA MITAD SIN PANTALLA
// =====================================================================

/** Repasa las casillas de una cuenta y las devuelve limpias. Se niega si no hay o se repiten. */
export function casillasDe(cuenta) {
  const lista = cuenta?.responder?.casillas;
  if (!Array.isArray(lista) || lista.length === 0) throw new TypeError('La cuenta no trae casillas para responder');
  const vistos = new Set();
  return lista.map((c) => {
    if (!c || typeof c.id !== 'string' || !c.id) throw new TypeError('Una casilla no tiene identificador');
    if (vistos.has(c.id)) throw new TypeError(`La casilla «${c.id}» está repetida`);
    vistos.add(c.id);
    const unidades = Array.isArray(c.unidades) && c.unidades.length > 0 ? [...c.unidades] : null;
    return { id: c.id, unidad: c.unidad ?? '', rotulo: c.rotulo ?? null, unidades };
  });
}

/** La respuesta vacía: todas las casillas en blanco y el recuadro azul en la primera. */
export function nueva(cuenta) {
  const casillas = casillasDe(cuenta);
  const valores = {};
  const unidades = {};
  for (const c of casillas) {
    valores[c.id] = '';
    unidades[c.id] = c.unidades ? null : c.unidad;
  }
  return { forma, casillas, valores, unidades, activa: casillas[0].id };
}

const posicion = (estado, id) => estado.casillas.findIndex((c) => c.id === id);

/** Devuelve la respuesta después de un gesto. Si el gesto no cambia nada, devuelve la misma. */
export function aplicar(estado, gesto) {
  if (!gesto || typeof gesto.tipo !== 'string') throw new TypeError('Gesto sin tipo');
  const i = posicion(estado, estado.activa);
  switch (gesto.tipo) {
    case 'cifra': {
      const cifra = gesto.cifra;
      if (!Number.isInteger(cifra) || cifra < 0 || cifra > 9) throw new RangeError(`No es una cifra: ${cifra}`);
      const antes = estado.valores[estado.activa];
      let despues = antes;
      if (antes === '0') despues = String(cifra); // los ceros a la izquierda no cuentan
      else if (antes.length < CIFRAS_MAXIMAS) despues = antes + cifra;
      if (despues === antes) return estado;
      return { ...estado, valores: { ...estado.valores, [estado.activa]: despues } };
    }
    case 'borrar': {
      const antes = estado.valores[estado.activa];
      if (antes !== '') return { ...estado, valores: { ...estado.valores, [estado.activa]: antes.slice(0, -1) } };
      if (i > 0) return { ...estado, activa: estado.casillas[i - 1].id };
      return estado;
    }
    case 'siguiente':
    case 'anterior': {
      const n = estado.casillas.length;
      if (n < 2) return estado;
      const paso = gesto.tipo === 'siguiente' ? 1 : n - 1;
      return { ...estado, activa: estado.casillas[(i + paso) % n].id };
    }
    case 'casilla': {
      if (posicion(estado, gesto.id) < 0) throw new RangeError(`No hay ninguna casilla «${gesto.id}»`);
      return gesto.id === estado.activa ? estado : { ...estado, activa: gesto.id };
    }
    case 'unidad': {
      const id = gesto.id ?? estado.activa;
      const casilla = estado.casillas[posicion(estado, id)];
      if (!casilla) throw new RangeError(`No hay ninguna casilla «${id}»`);
      if (!casilla.unidades || !casilla.unidades.includes(gesto.unidad)) throw new RangeError(`La casilla «${id}» no ofrece la unidad «${gesto.unidad}»`);
      if (estado.unidades[id] === gesto.unidad) return estado;
      return { ...estado, unidades: { ...estado.unidades, [id]: gesto.unidad } };
    }
    default:
      throw new TypeError(`«Teclear un número» no entiende el gesto «${gesto.tipo}»`);
  }
}

/** Dice si no se ha escrito nada todavía. */
export function vacia(estado) {
  return estado.casillas.every((c) => estado.valores[c.id] === '');
}

/** Dice si ya se puede confirmar: todas las casillas escritas y, si hay lista, la unidad elegida. */
export function lista(estado) {
  return estado.casillas.every((c) => estado.valores[c.id] !== '' && estado.unidades[c.id] !== null);
}

/** Lo que el niño ha dicho, con la misma forma que la solución. Una casilla en blanco es null. */
export function leer(estado) {
  const respuesta = {};
  for (const c of estado.casillas) respuesta[c.id] = estado.valores[c.id] === '' ? null : Number(estado.valores[c.id]);
  const conLista = estado.casillas.filter((c) => c.unidades);
  if (conLista.length > 0) {
    respuesta.unidades = {};
    for (const c of conLista) respuesta.unidades[c.id] = estado.unidades[c.id];
  }
  return respuesta;
}

/**
 * Dice si la respuesta está bien y, si no, por qué: el valor o la unidad.
 * Solo mira el resultado, casilla por casilla; nunca cómo se ha llegado.
 * Una respuesta a medias no se corrige: quien llama tiene que mirar antes «lista».
 */
export function corregir(cuenta, respuesta) {
  const solucion = cuenta?.solucion;
  if (!solucion || typeof solucion !== 'object') throw new TypeError('La cuenta no trae solución');
  if (!respuesta || typeof respuesta !== 'object') throw new TypeError('No hay respuesta que corregir');
  const fallos = [];
  for (const id of Object.keys(solucion)) {
    if (respuesta[id] === null || respuesta[id] === undefined) throw new TypeError(`Respuesta a medias: falta «${id}». Una respuesta a medias no se corrige`);
    if (respuesta[id] !== solucion[id]) fallos.push(id);
  }
  if (fallos.length > 0) return { bien: false, motivo: 'valor', casillas: fallos };
  const malas = [];
  for (const c of cuenta.responder?.casillas ?? []) {
    if (Array.isArray(c.unidades) && c.unidades.length > 0 && respuesta.unidades?.[c.id] !== c.unidad) malas.push(c.id);
  }
  if (malas.length > 0) return { bien: false, motivo: 'unidad', casillas: malas };
  return { bien: true, motivo: null, casillas: [] };
}

/** Las cifras de un número que se puede teclear. Se niega con negativos, decimales o más de cuatro cifras. */
function cifrasDe(valor, id) {
  if (!Number.isInteger(valor) || valor < 0 || String(valor).length > CIFRAS_MAXIMAS) {
    throw new RangeError(`En la casilla «${id}» no se puede teclear ${valor}`);
  }
  return [...String(valor)].map((c) => ({ tipo: 'cifra', cifra: Number(c) }));
}

/** Los gestos de las casillas dadas, partiendo de la primera en blanco. Lo usa también «marcar-dibujo». */
export function gestosDeCasillas(casillas, respuesta) {
  const gestos = [];
  casillas.forEach((c, i) => {
    if (i > 0) gestos.push({ tipo: 'siguiente' });
    gestos.push(...cifrasDe(respuesta[c.id], c.id));
    if (c.unidades) gestos.push({ tipo: 'unidad', id: c.id, unidad: respuesta.unidades?.[c.id] ?? c.unidad });
  });
  return gestos;
}

/** La lista de gestos que llevan desde la respuesta vacía hasta esa respuesta. Así responde el robot. */
export function gestosPara(cuenta, respuesta) {
  return gestosDeCasillas(casillasDe(cuenta), respuesta);
}

/** «hacenFalta» → «hacen falta». Los identificadores de las casillas son palabras en español. */
export function rotuloDe(casilla) {
  return casilla.rotulo ?? casilla.id.replace(/([a-záéíóúñ])([A-ZÁÉÍÓÚÑ])/g, '$1 $2').toLowerCase();
}

/** La respuesta en palabras, para un lector de pantalla: «llenas: 7 bolsas; sobran: sin escribir». */
export function decir(estado, { conRotulo = estado.casillas.length > 1 } = {}) {
  return estado.casillas.map((c) => {
    const valor = estado.valores[c.id];
    const unidad = estado.unidades[c.id] ?? '';
    const dicho = valor === '' ? 'sin escribir' : `${valor}${unidad ? ` ${unidad}` : ''}`;
    return conRotulo ? `${rotuloDe(c)}: ${dicho}` : dicho;
  }).join('; ');
}

/**
 * Convierte el «problema más pequeño» de una cuenta en una cuenta que se responde tecleando.
 * Es en lo que se convierte un error (sección 03, apartado 2.2). Si la cuenta no lo trae, null.
 */
export function cuentaDelProblemaPequeno(cuenta) {
  const pequeno = cuenta?.masPequeno;
  if (!pequeno || !pequeno.solucion) return null;
  return {
    id: `${cuenta.id}:mas-pequeno`,
    destreza: cuenta.destreza,
    texto: { situacion: [], pregunta: pequeno.texto },
    dibujo: null,
    responder: { forma, casillas: Object.keys(pequeno.solucion).map((id) => ({ id, unidad: pequeno.unidad ?? '' })) },
    solucion: { ...pequeno.solucion },
    errores: [],
  };
}

// =====================================================================
// 2. LA MITAD CON PANTALLA
// Todo lo de aquí abajo toca el navegador, y lo recibe siempre a través de «sitio»
// (el elemento donde se pinta): esta mitad no mira nada global.
// =====================================================================

const ESTILOS = `
.resp{display:flex;flex-wrap:wrap;align-items:flex-start;gap:1rem;color:var(--tinta,#1a1a1a);font-size:calc(1.125rem*var(--letra,1));line-height:1.25}
.resp,.resp *{box-sizing:border-box}
.resp p{margin:0}
.resp-pila{display:flex;flex-direction:column;gap:.7rem;min-width:0}
.resp-fila{display:flex;align-items:center;gap:.6rem;flex-wrap:wrap}
.resp-entre{justify-content:space-between}
.resp-rotulo{font-size:calc(1.375rem*var(--letra,1));font-weight:700}
.resp-casilla{appearance:none;font:inherit;color:inherit;min-width:7.5rem;height:5rem;padding:0 1rem;border:.2rem solid var(--tinta,#1a1a1a);border-radius:.6rem;background:var(--blanco,#fff);font-size:calc(2.5rem*var(--letra,1));font-weight:700;display:inline-flex;align-items:center;justify-content:center;gap:.1rem;cursor:pointer}
.resp-casilla.resp-activa{outline:.3rem solid var(--acento,#1f4b73);outline-offset:.18rem}
.resp-casilla.resp-activa:focus-visible{outline-color:var(--acento,#1f4b73)}
.resp-casilla.resp-activa::after{content:"";width:.18rem;height:1em;background:var(--tinta,#1a1a1a)}
.resp-antes .resp-casilla{border-style:dashed;color:var(--gris-5,#555);background:var(--gris-2,#e3e3e3);font-size:calc(2rem*var(--letra,1));height:4rem;min-width:5rem;cursor:default}
.resp-nota{color:var(--gris-5,#555)}
.resp-nota.resp-falta{color:var(--tinta,#1a1a1a);font-weight:700}
.resp-boton{appearance:none;font:inherit;font-weight:700;color:var(--tinta,#1a1a1a);background:var(--blanco,#fff);border:.15rem solid var(--tinta,#1a1a1a);border-radius:.5rem;min-height:4rem;min-width:4rem;padding:.4rem .9rem;display:inline-flex;align-items:center;justify-content:center;gap:.5rem;cursor:pointer}
.resp-boton.resp-principal{background:var(--acento,#1f4b73);border-color:var(--acento,#1f4b73);color:var(--blanco,#fff);font-size:calc(1.375rem*var(--letra,1));min-height:5rem;min-width:12rem}
.resp-boton:disabled{background:var(--gris-2,#e3e3e3);border-style:dashed;color:var(--gris-5,#555);cursor:default}
.resp kbd{font:inherit;font-size:calc(1rem*var(--letra,1));font-weight:400;min-width:1.7rem;padding:0 .35rem;border:.1rem solid var(--tinta,#1a1a1a);border-radius:.25rem;background:var(--blanco,#fff);color:var(--tinta,#1a1a1a);text-align:center}
.resp-teclado{display:grid;grid-template-columns:repeat(3,4rem);gap:.4rem}
.resp-teclado.resp-ancho{grid-template-columns:repeat(5,4rem) 6.5rem}
.resp-teclado .resp-boton{padding:0;font-size:calc(1.5rem*var(--letra,1))}
.resp-teclado .resp-doble{grid-column:span 2;flex-direction:column;gap:.15rem;font-size:calc(1.125rem*var(--letra,1))}
.resp-teclado.resp-ancho .resp-doble{grid-column:auto;grid-row:1 / span 2;grid-column-start:6;font-size:calc(1rem*var(--letra,1))}
.resp :focus-visible{outline:.3rem solid var(--tinta,#1a1a1a);outline-offset:.2rem}
.resp-voz{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.resp-lienzo{max-width:100%;line-height:0}
.resp .resp-lienzo:focus,.resp .resp-lienzo:focus-visible{outline:none}
.resp-lienzo svg{display:block;margin:0 auto}
.resp-lienzo [data-bandeja]{cursor:pointer}
.resp-lienzo [data-bandeja]:focus-visible{outline:.3rem solid var(--acento,#1f4b73);outline-offset:.1rem}
.resp-bloqueada .resp-boton,.resp-bloqueada .resp-casilla,.resp-bloqueada [data-bandeja]{cursor:default}
.resp-cuerpo{display:flex;gap:1rem;min-width:0}
.resp-cuerpo.resp-debajo{flex-direction:column}
.resp-cuerpo.resp-lado{flex-direction:row;align-items:flex-start}
.resp-cuerpo.resp-lado .resp-lienzo{flex:1 1 auto;min-width:0}
.resp-teclas{display:flex;gap:1rem;min-width:0}
.resp-lado .resp-teclas{flex-direction:column;flex:none;width:18.75rem}
.resp-debajo .resp-teclas{flex-direction:row;justify-content:space-between;align-items:flex-start}
.resp-oculta{visibility:hidden}
.resp-en-calma .resp-principal{background:var(--gris-2,#e3e3e3);border-color:var(--gris-4,#8a8a8a);border-style:dashed;color:var(--gris-5,#555);cursor:default}
.resp kbd[hidden]{display:none}
`;

/** Pone en la página, una sola vez, los estilos de las formas de responder. */
export function ponerEstilos(doc) {
  if (doc.querySelector('style[data-respuestas]')) return;
  const hoja = doc.createElement('style');
  hoja.setAttribute('data-respuestas', '');
  hoja.textContent = ESTILOS;
  (doc.head ?? doc.body).append(hoja);
}

/** Crea un elemento con su clase y su texto. */
export function crear(doc, etiqueta, clase = '', texto = null) {
  const el = doc.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto !== null) el.textContent = texto;
  return el;
}

/** Un botón con su texto y, al lado, la tecla que hace lo mismo. */
export function crearBoton(doc, texto, tecla = null, clase = '') {
  const boton = crear(doc, 'button', `resp-boton${clase ? ` ${clase}` : ''}`);
  boton.setAttribute('type', 'button');
  const palabra = crear(doc, 'span', '', texto);
  boton.append(palabra);
  if (tecla) boton.append(crear(doc, 'kbd', '', tecla));
  boton.ponerTexto = (nuevo) => { palabra.textContent = nuevo; };
  return boton;
}

/** El teclado de números de la pantalla. Cada tecla avisa con su gesto. */
export function crearTeclado(doc, alGesto, { ancho = false } = {}) {
  const teclado = crear(doc, 'div', `resp-teclado${ancho ? ' resp-ancho' : ''}`);
  teclado.setAttribute('role', 'group');
  teclado.setAttribute('aria-label', 'Teclado de números');
  const orden = ancho ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 0] : [7, 8, 9, 4, 5, 6, 1, 2, 3, 0];
  for (const cifra of orden) {
    const tecla = crearBoton(doc, String(cifra));
    tecla.addEventListener('click', () => alGesto({ tipo: 'cifra', cifra }));
    teclado.append(tecla);
  }
  const borrar = crearBoton(doc, 'Borrar', 'Retroceso', 'resp-doble');
  borrar.addEventListener('click', () => alGesto({ tipo: 'borrar' }));
  teclado.append(borrar);
  return teclado;
}

/**
 * Pinta las casillas de un estado y las mantiene al día. Devuelve la fila y cómo repintarla.
 * «alGesto» recibe el gesto de pulsar una casilla o de darle el foco con el tabulador.
 */
export function crearCasillas(doc, casillas, alGesto, { conRotulo = casillas.length > 1 } = {}) {
  const zona = crear(doc, 'div', 'resp-pila resp-casillas');
  const botones = new Map();
  for (const c of casillas) {
    const fila = crear(doc, 'div', 'resp-fila');
    if (conRotulo) fila.append(crear(doc, 'span', 'resp-rotulo', `${rotuloDe(c).replace(/^./, (l) => l.toUpperCase())}:`));
    const casilla = crear(doc, 'button', 'resp-casilla');
    casilla.setAttribute('type', 'button');
    casilla.setAttribute('data-casilla', c.id);
    casilla.addEventListener('click', () => alGesto({ tipo: 'casilla', id: c.id }));
    casilla.addEventListener('focus', () => alGesto({ tipo: 'casilla', id: c.id, porFoco: true }));
    fila.append(casilla);
    if (c.unidades) {
      for (const unidad of c.unidades) {
        const opcion = crearBoton(doc, unidad);
        opcion.setAttribute('data-unidad', unidad);
        opcion.addEventListener('click', () => alGesto({ tipo: 'unidad', id: c.id, unidad }));
        fila.append(opcion);
      }
    } else if (c.unidad) {
      fila.append(crear(doc, 'span', 'resp-rotulo', c.unidad));
    }
    botones.set(c.id, { casilla, fila });
    zona.append(fila);
  }
  const pintar = (estado, activa = estado.activa) => {
    for (const c of casillas) {
      const { casilla, fila } = botones.get(c.id);
      const valor = estado.valores[c.id];
      casilla.textContent = valor;
      casilla.classList.toggle('resp-activa', c.id === activa);
      casilla.setAttribute('aria-label', `Casilla de ${rotuloDe(c)}: ${valor === '' ? 'vacía' : valor}${c.unidad && !c.unidades ? `, ${c.unidad}` : ''}`);
      if (c.unidades) {
        for (const opcion of fila.querySelectorAll('[data-unidad]')) {
          opcion.setAttribute('aria-pressed', opcion.getAttribute('data-unidad') === estado.unidades[c.id] ? 'true' : 'false');
        }
      }
    }
  };
  const enfocar = (id) => botones.get(id)?.casilla.focus();
  return { zona, pintar, enfocar };
}

/**
 * Una respuesta en palabras, con lo que es cada número: «4 filas y 20 molletes». Con una sola
 * casilla sin unidad, el número a secas («16»).
 */
export function textoDeRespuesta(casillas, respuesta) {
  if (!respuesta) return '';
  const partes = casillas.map((c) => ({ c, v: respuesta[c.id] })).filter(({ v }) => v !== null && v !== undefined && v !== '');
  const conUnidad = partes.length > 1;
  return partes.map(({ c, v }) => (conUnidad && c.unidad && !c.unidades ? `${v} ${c.unidad}` : String(v))).join(' y ');
}

/** «Antes has puesto 16»: la respuesta anterior, a un lado y en gris. Sin rojo y sin la palabra «mal». */
export function crearAntes(doc) {
  const zona = crear(doc, 'div', 'resp-fila resp-antes');
  zona.hidden = true;
  const poner = (texto) => {
    zona.replaceChildren();
    zona.hidden = texto === null;
    if (texto === null) return;
    zona.append(crear(doc, 'span', '', 'Antes has puesto'));
    const casilla = crear(doc, 'span', 'resp-casilla', texto);
    zona.append(casilla);
  };
  return { zona, poner };
}

/** Dice si la tecla se ha pulsado sobre algo donde se escribe texto (ahí no se toca nada). */
export function esCampoDeTexto(el) {
  const etiqueta = el?.tagName?.toLowerCase?.() ?? '';
  return etiqueta === 'input' || etiqueta === 'textarea' || etiqueta === 'select' || el?.isContentEditable === true;
}

/** Dice si el elemento es algo que se pulsa (un botón, un enlace). */
export function esPulsable(el) {
  return Boolean(el?.closest?.('button, a[href], summary, [role="button"]'));
}

/**
 * Pinta la forma en su sitio y escucha el ratón y el teclado.
 *   sitio     el elemento donde se pinta
 *   cuenta    la cuenta, tal como la devuelve un generador
 *   avisos    alTocar(gesto): cada vez que el niño hace algo, cambie o no la respuesta
 *             alCambiar(estado, gesto): después de cada gesto que cambia algo
 *             alConfirmar(respuesta, estado): cuando el niño confirma una respuesta completa
 *             Los tres son optativos. Con ellos el hilo de la jornada mide el tiempo.
 *   opciones  estado: una respuesta a medio escribir, para retomarla
 * Devuelve cómo quitarla, cómo darle el foco y cómo enseñar una respuesta.
 * La forma escucha el teclado de toda la página. Si hay dos montadas a la vez (la cuenta y su
 * problema más pequeño), hay que dejar quieta con «bloquear» la que no toca.
 * Esta forma no pinta el dibujo de la cuenta: va aparte, encima, y lo pinta la pantalla de la
 * tarea con «actividades/visuales/bandejas.js».
 * Después de confirmar, la forma se queda quieta hasta que se llame a «ensenar» o a «bloquear(false)»:
 * así un segundo Intro de inercia no confirma dos veces.
 */
export function montar(sitio, cuenta, avisos = {}, opciones = {}) {
  const doc = sitio.ownerDocument;
  ponerEstilos(doc);
  let estado = opciones.estado ?? nueva(cuenta);
  let bloqueada = false;
  let enCalma = false; // tras «Léelo con calma»: se puede escribir, pero «Comprobar» no confirma todavía

  const raiz = crear(doc, 'div', 'resp resp-teclear');
  raiz.setAttribute('role', 'group');
  raiz.setAttribute('aria-label', 'Tu respuesta');
  const pila = crear(doc, 'div', 'resp-pila');
  const antes = crearAntes(doc);
  const casillas = crearCasillas(doc, estado.casillas, (gesto) => hacer(gesto));
  const NOTA = 'Escribe el número y pulsa Intro';
  const NOTA_FALTA_OTRA = 'Ahora, la otra casilla. Después, Intro.';
  const NOTA_CALMA = 'Léelo con calma. Después, escribe y comprueba.';
  const nota = crear(doc, 'p', 'resp-nota', NOTA);
  const comprobar = crearBoton(doc, 'Comprobar', 'Intro', 'resp-principal');
  const teclado = crearTeclado(doc, (gesto) => hacer(gesto));
  const voz = crear(doc, 'p', 'resp-voz');
  voz.setAttribute('aria-live', 'polite');
  pila.append(antes.zona, casillas.zona, nota, comprobar);
  raiz.append(pila, teclado, voz);
  sitio.append(raiz);

  function pintar() {
    casillas.pintar(estado);
    voz.textContent = decir(estado);
    raiz.classList.toggle('resp-bloqueada', bloqueada);
    raiz.classList.toggle('resp-en-calma', enCalma);
  }

  function hacer(gesto) {
    if (bloqueada) return;
    if (!gesto.porFoco) avisos.alTocar?.(gesto); // el foco que mueve la propia forma no es un toque del niño
    const despues = aplicar(estado, gesto);
    if (despues === estado) return;
    estado = despues;
    if (!enCalma) {
      nota.classList.remove('resp-falta');
      if (lista(estado)) nota.textContent = NOTA;
    }
    pintar();
    avisos.alCambiar?.(estado, gesto);
  }

  function confirmar() {
    if (bloqueada) return;
    avisos.alTocar?.({ tipo: 'confirmar' });
    // Tras «Léelo con calma» se puede escribir, pero todavía no se confirma: lo dice la nota,
    // junto a la casilla, y el botón está en gris.
    if (enCalma) return;
    if (!lista(estado)) {
      // Una respuesta vacía o a medias no se confirma, y por eso nunca cuenta como fallo.
      // Con varias casillas, Intro en una ya escrita pasa a la primera que falta: el niño que
      // escribe el primer número y pulsa Intro no se queda sin saber qué hacer.
      const falta = estado.casillas.find((c) => estado.valores[c.id] === '');
      if (falta && estado.casillas.length > 1 && estado.valores[estado.activa] !== '') {
        estado = aplicar(estado, { tipo: 'casilla', id: falta.id });
        nota.textContent = NOTA_FALTA_OTRA;
        nota.classList.add('resp-falta');
        pintar();
        casillas.enfocar(estado.activa);
        return;
      }
      nota.classList.add('resp-falta');
      return;
    }
    bloqueada = true;
    pintar();
    avisos.alConfirmar?.(leer(estado), estado);
  }

  function alTeclear(ev) {
    if (bloqueada || ev.defaultPrevented || ev.ctrlKey || ev.altKey || ev.metaKey) return;
    if (esCampoDeTexto(ev.target)) return;
    const dentro = raiz.contains(ev.target);
    if (/^[0-9]$/.test(ev.key)) {
      hacer({ tipo: 'cifra', cifra: Number(ev.key) });
    } else if (ev.key === 'Backspace') {
      hacer({ tipo: 'borrar' });
    } else if (ev.key === 'Enter') {
      if (!dentro && esPulsable(ev.target)) return; // Intro sobre otro botón es de ese botón
      confirmar();
    } else if (ev.key === 'Tab' && estado.casillas.length > 1 && !dentro && !esPulsable(ev.target)) {
      hacer({ tipo: ev.shiftKey ? 'anterior' : 'siguiente' });
      casillas.enfocar(estado.activa);
    } else {
      return;
    }
    ev.preventDefault();
  }

  comprobar.addEventListener('click', confirmar);
  doc.addEventListener('keydown', alTeclear);
  pintar();

  return {
    /** Quita la forma de la pantalla y deja de escuchar. */
    quitar() {
      doc.removeEventListener('keydown', alTeclear);
      raiz.remove();
    },
    /** Lleva el foco a la casilla que tiene el recuadro azul. */
    darFoco() {
      casillas.enfocar(estado.activa);
    },
    /**
     * Enseña una respuesta ya dada: se queda a un lado, en gris, y hay casillas nuevas.
     * Con null se quita la respuesta de antes y se empieza de cero.
     */
    ensenar(respuesta) {
      const textos = respuesta === null ? null : textoDeRespuesta(estado.casillas, respuesta);
      antes.poner(textos === '' ? null : textos);
      estado = nueva(cuenta);
      bloqueada = false;
      enCalma = false;
      nota.classList.remove('resp-falta');
      nota.textContent = NOTA;
      pintar();
      // El foco vuelve a la primera casilla, que es donde está otra vez el recuadro azul.
      if (raiz.contains(doc.activeElement)) casillas.enfocar(estado.activa);
    },
    /** Deja la forma quieta (true) o la suelta (false): mientras está quieta no hace caso a nada. */
    bloquear(siONo = true) {
      bloqueada = Boolean(siONo);
      pintar();
    },
    /**
     * «Léelo con calma» (una respuesta precipitada, que no cuenta). Con true: la casilla se
     * vacía EN EL ACTO (la cifra precipitada no se queda a la vista ni se pega a la siguiente),
     * la forma se suelta y la nota lo dice junto a la casilla; lo que se teclee desde entonces
     * se queda escrito, pero «Comprobar» (en gris) no confirma. Con false: ya se puede confirmar.
     * El rato lo lleva quien llama (aquí no hay reloj).
     */
    calma(siONo = true) {
      if (siONo) {
        estado = nueva(cuenta);
        bloqueada = false;
        nota.textContent = NOTA_CALMA;
        nota.classList.add('resp-falta');
      } else {
        nota.textContent = NOTA;
        nota.classList.remove('resp-falta');
      }
      enCalma = Boolean(siONo);
      pintar();
    },
    /** La respuesta tal como está ahora (para guardarla y retomarla). */
    estado: () => estado,
    raiz,
  };
}
