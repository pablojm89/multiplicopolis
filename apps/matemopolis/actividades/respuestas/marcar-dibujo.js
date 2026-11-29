// actividades/respuestas/marcar-dibujo.js
// La forma de responder «llenar o marcar en un dibujo» (sección 08, apartado 6). En el prototipo
// el dibujo es siempre el de las bandejas: un clic llena una bandeja, una bolsa, una caja o una fila.
// El archivo tiene dos mitades:
//   1. SIN PANTALLA. Funciones puras, para las pruebas, el alumno robot y el hilo de la jornada.
//   2. CON PANTALLA. «montar» pinta el dibujo, los botones y, si hace falta, la casilla de lo que sobra.
//
// QUÉ CASILLA SALE DEL DIBUJO
//   La cuenta trae sus casillas en «responder.casillas». Una de ellas se lee del dibujo (cuántos
//   recipientes ha llenado el niño) y las demás se teclean («¿Cuántos sobran?»).
//   Sale del dibujo la que lleve «origen: 'dibujo'». Si ninguna dice su origen, es la primera.
//   Si todas llevan «origen: 'teclado'», el dibujo solo ayuda a pensar y no se lee.
//
// QUÉ CUENTA COMO «LLENA»
//   Con el montón a la vista, una bolsa a medio llenar no cuenta: se ve con el borde de rayas.
//   Con el saco cerrado (cuenta con «tapadas») no se ve cuánto queda: cuenta cada bolsa pulsada.
//
// LOS GESTOS
//   { tipo: 'llenar' }               barra espaciadora: llena el primer recipiente vacío
//   { tipo: 'llenar', indice: 3 }    llena ese recipiente
//   { tipo: 'marcar', indice: 3 }    clic: lo llena si está vacío y lo vacía si está lleno
//   { tipo: 'vaciar' }               vacía el último que se llenó
//   { tipo: 'borrar' }               Retroceso: deshace lo último (una cifra o un recipiente)
//   { tipo: 'siguiente' }            «Listo»: del dibujo a la casilla que se teclea, y vuelta
//   { tipo: 'cifra', cifra: 2 }      escribe en la casilla que tiene el recuadro azul
//   y los demás de «teclear un número» (anterior, casilla, unidad)

import * as teclear from './teclear-numero.js';
import { prepararBandejas, repartir, cabeOtra, dibujarBandejas, describirBandejas, medidasDeBandejas, UNIDADES_POR_REM } from '../visuales/bandejas.js';

export const forma = 'marcar-dibujo';

/** Donde está el recuadro azul cuando no está en una casilla. */
export const EN_EL_DIBUJO = 'dibujo';

// =====================================================================
// 1. LA MITAD SIN PANTALLA
// =====================================================================

/** Separa la cuenta en sus tres partes: el dibujo, la casilla que sale de él y las que se teclean. */
export function partesDe(cuenta) {
  if (!cuenta?.dibujo || cuenta.dibujo.tipo !== 'bandejas') {
    throw new TypeError('«Marcar en un dibujo» necesita una cuenta con dibujo de bandejas');
  }
  const casillas = teclear.casillasDe(cuenta);
  const crudas = cuenta.responder.casillas;
  const origenes = crudas.map((c) => c.origen ?? null);
  for (const o of origenes) {
    if (o !== null && o !== 'dibujo' && o !== 'teclado') throw new RangeError(`Origen de casilla desconocido: ${o}`);
  }
  let iDibujo = origenes.indexOf('dibujo');
  if (origenes.filter((o) => o === 'dibujo').length > 1) throw new RangeError('Solo una casilla puede salir del dibujo');
  if (iDibujo < 0) iDibujo = origenes.findIndex((o) => o === null);
  const marcada = iDibujo < 0 ? null : casillas[iDibujo];
  const tecleadas = casillas.filter((_, i) => i !== iDibujo);
  const dibujo = prepararBandejas({ ...cuenta.dibujo, modo: 'llenar', preparado: false });
  return { dibujo, marcada, tecleadas, casillas };
}

/** La respuesta vacía: ningún recipiente lleno y las casillas en blanco. */
export function nueva(cuenta) {
  const { dibujo, marcada, tecleadas } = partesDe(cuenta);
  const teclas = tecleadas.length > 0 ? teclear.nueva({ responder: { casillas: tecleadas } }) : null;
  return { forma, dibujo, marcada, orden: [], teclas, activa: EN_EL_DIBUJO };
}

function conTeclas(estado, teclas) {
  return teclas === estado.teclas && estado.activa === teclas.activa ? estado : { ...estado, teclas, activa: teclas.activa };
}

function llenar(estado, indice) {
  const { dibujo, orden } = estado;
  if (indice === undefined || indice === null) {
    indice = Array.from({ length: dibujo.ofrecidas }, (_, i) => i).find((i) => !orden.includes(i));
    if (indice === undefined) return estado; // no queda ninguno vacío
  }
  if (!Number.isInteger(indice) || indice < 0 || indice >= dibujo.ofrecidas) throw new RangeError(`No hay ningún recipiente ${indice}`);
  if (orden.includes(indice)) return estado;
  if (!cabeOtra(dibujo, { orden })) return estado; // el montón está vacío
  return { ...estado, orden: [...orden, indice], activa: EN_EL_DIBUJO };
}

function vaciar(estado, indice = estado.orden[estado.orden.length - 1]) {
  if (!estado.orden.includes(indice)) return estado;
  return { ...estado, orden: estado.orden.filter((i) => i !== indice), activa: EN_EL_DIBUJO };
}

/** Devuelve la respuesta después de un gesto. Si el gesto no cambia nada, devuelve la misma. */
export function aplicar(estado, gesto) {
  if (!gesto || typeof gesto.tipo !== 'string') throw new TypeError('Gesto sin tipo');
  const { teclas } = estado;
  const enDibujo = estado.activa === EN_EL_DIBUJO;
  switch (gesto.tipo) {
    case 'llenar':
      return llenar(estado, gesto.indice);
    case 'marcar': {
      if (!Number.isInteger(gesto.indice)) throw new RangeError('«marcar» necesita decir qué recipiente');
      return estado.orden.includes(gesto.indice) ? vaciar(estado, gesto.indice) : llenar(estado, gesto.indice);
    }
    case 'vaciar':
      return vaciar(estado);
    case 'borrar': {
      if (enDibujo) return vaciar(estado);
      const despues = teclear.aplicar(teclas, gesto);
      if (despues !== teclas) return conTeclas(estado, despues);
      return { ...estado, activa: EN_EL_DIBUJO }; // no hay nada que borrar: se vuelve al dibujo
    }
    case 'siguiente':
    case 'anterior': {
      if (!teclas) return estado;
      const ids = teclas.casillas.map((c) => c.id);
      const haciaDelante = gesto.tipo === 'siguiente';
      if (enDibujo) return conTeclas(estado, teclear.aplicar(teclas, { tipo: 'casilla', id: haciaDelante ? ids[0] : ids[ids.length - 1] }));
      const borde = haciaDelante ? ids[ids.length - 1] : ids[0];
      if (estado.activa === borde) return { ...estado, activa: EN_EL_DIBUJO };
      return conTeclas(estado, teclear.aplicar(teclas, gesto));
    }
    case 'casilla': {
      if (gesto.id === EN_EL_DIBUJO || gesto.id === estado.marcada?.id) return enDibujo ? estado : { ...estado, activa: EN_EL_DIBUJO };
      if (!teclas) throw new RangeError(`No hay ninguna casilla «${gesto.id}»`);
      return conTeclas(estado, teclear.aplicar(teclas, gesto));
    }
    case 'cifra': {
      if (!Number.isInteger(gesto.cifra) || gesto.cifra < 0 || gesto.cifra > 9) throw new RangeError(`No es una cifra: ${gesto.cifra}`);
      if (enDibujo || !teclas) return estado; // las cifras solo escriben con el recuadro azul en una casilla
      return conTeclas(estado, teclear.aplicar(teclas, gesto));
    }
    case 'unidad': {
      if (!teclas) throw new RangeError('Esta cuenta no tiene casillas con unidad');
      const despues = teclear.aplicar(teclas, gesto);
      return despues === teclas ? estado : { ...estado, teclas: despues };
    }
    default:
      throw new TypeError(`«Marcar en un dibujo» no entiende el gesto «${gesto.tipo}»`);
  }
}

/** Dice si no se ha hecho nada todavía. */
export function vacia(estado) {
  return estado.orden.length === 0 && (!estado.teclas || teclear.vacia(estado.teclas));
}

/** Dice si ya se puede confirmar: algo lleno en el dibujo y todas las casillas escritas. */
export function lista(estado) {
  if (estado.marcada && estado.orden.length === 0) return false;
  if (estado.teclas && !teclear.lista(estado.teclas)) return false;
  return Boolean(estado.marcada || estado.teclas);
}

/** Lo que el niño ha dicho, con la misma forma que la solución: { llenas: 7, sobran: 2 }. */
export function leer(estado) {
  const respuesta = {};
  if (estado.marcada) respuesta[estado.marcada.id] = repartir(estado.dibujo, { orden: estado.orden }).llenas;
  if (estado.teclas) Object.assign(respuesta, teclear.leer(estado.teclas));
  return respuesta;
}

/** Dice si la respuesta está bien y, si no, por qué. Solo mira el resultado: es la misma regla que al teclear. */
export const corregir = teclear.corregir;

/**
 * La lista de gestos de un niño que quiere dar esa respuesta: llena tantos recipientes, pulsa
 * «Listo» y teclea lo demás. Así responde el robot.
 * Ojo: con el montón a la vista no se pueden llenar más bolsas de las que salen. Si la respuesta
 * pide más, los gestos de sobra no hacen nada y lo que se lee al final es otra cosa, que tampoco
 * está bien. «sePuedeDar» dice si la respuesta sale tal cual.
 */
export function gestosPara(cuenta, respuesta) {
  const { dibujo, marcada, tecleadas } = partesDe(cuenta);
  const gestos = [];
  if (marcada) {
    const n = respuesta[marcada.id];
    if (!Number.isInteger(n) || n < 0 || n > dibujo.ofrecidas) {
      throw new RangeError(`En el dibujo no se pueden llenar ${n} ${dibujo.nombre}: hay ${dibujo.ofrecidas}`);
    }
    for (let i = 0; i < n; i += 1) gestos.push({ tipo: 'llenar' });
  }
  if (tecleadas.length > 0) gestos.push({ tipo: 'siguiente' }, ...teclear.gestosDeCasillas(tecleadas, respuesta));
  return gestos;
}

/** Dice si los gestos de «gestosPara» llevan justo a esa respuesta, casilla por casilla. */
export function sePuedeDar(cuenta, respuesta) {
  let estado = nueva(cuenta);
  let gestos;
  try {
    gestos = gestosPara(cuenta, respuesta);
  } catch {
    return false;
  }
  for (const gesto of gestos) estado = aplicar(estado, gesto);
  const dicho = leer(estado);
  return lista(estado) && Object.keys(dicho).every((id) => id === 'unidades' || dicho[id] === respuesta[id]);
}

/** La respuesta en palabras, para un lector de pantalla. */
export function decir(estado) {
  const partes = [describirBandejas(estado.dibujo, { orden: estado.orden })];
  if (estado.teclas) partes.push(`${teclear.decir(estado.teclas, { conRotulo: true })}.`);
  return partes.join(' ');
}

// =====================================================================
// 2. LA MITAD CON PANTALLA
// Todo lo de aquí abajo toca el navegador, y lo recibe siempre a través de «sitio».
// =====================================================================

// Lo que ocupa cada cosa, en unidades del dibujo (16 por rem).
const ALTO_NOTA_Y_BOTONES = 30 + 80 + 2 * 11 + 6; // la nota, la fila de botones y sus huecos
const ALTO_TECLADO_ANCHO = 134 + 16; // el teclado de dos filas, que va debajo del dibujo
const ANCHO_TECLADO_ALTO = 300 + 16; // la casilla y el teclado de cuatro filas, que van al lado
const ANCHO_SUPUESTO = 640;
const ALTO_SUPUESTO = 560;

/** Mide el sitio que hay, en unidades del dibujo. Si no se puede medir, supone el de la maqueta. */
function medirSitio(doc, raiz, sitio) {
  const sonda = teclear.crear(doc, 'div');
  sonda.setAttribute('style', 'position:absolute;visibility:hidden;width:10rem;height:0');
  raiz.append(sonda);
  const rem = (sonda.getBoundingClientRect?.().width ?? 0) / 10 || 16;
  sonda.remove();
  const ancho = ((raiz.getBoundingClientRect?.().width ?? 0) / rem) * UNIDADES_POR_REM;
  const alto = ((sitio.getBoundingClientRect?.().height ?? 0) / rem) * UNIDADES_POR_REM;
  return { ancho: ancho >= 200 ? Math.floor(ancho) : ANCHO_SUPUESTO, alto: alto >= 380 ? Math.floor(alto) : ALTO_SUPUESTO };
}

/**
 * Decide dónde va la casilla con su teclado: al lado del dibujo o debajo.
 * Gana la colocación en la que las cosas del dibujo se ven más grandes. No toca la pantalla.
 */
export function colocar(dibujo, sitio, hayTeclas) {
  const altoLibre = sitio.alto - ALTO_NOTA_Y_BOTONES;
  if (!hayTeclas) return { alLado: false, anchoMax: sitio.ancho, altoMax: altoLibre };
  const debajo = { alLado: false, anchoMax: sitio.ancho, altoMax: altoLibre - ALTO_TECLADO_ANCHO };
  const alLado = { alLado: true, anchoMax: sitio.ancho - ANCHO_TECLADO_ALTO, altoMax: altoLibre };
  if (alLado.anchoMax < 200) return debajo;
  const medir = (hueco) => {
    const m = medidasDeBandejas(dibujo, {}, { ...hueco, pulsables: true });
    return { cabe: m.ancho <= hueco.anchoMax && m.alto <= hueco.altoMax, cosa: m.cosa };
  };
  const a = medir(alLado);
  const b = medir(debajo);
  return a.cabe && (!b.cabe || a.cosa >= b.cosa) ? alLado : debajo;
}

/**
 * Pinta la forma en su sitio y escucha el ratón y el teclado.
 *   sitio     el elemento donde se pinta
 *   cuenta    la cuenta, tal como la devuelve un generador
 *   avisos    alTocar(gesto): cada vez que el niño hace algo, cambie o no la respuesta
 *             alCambiar(estado, gesto): después de cada gesto que cambia algo
 *             alConfirmar(respuesta, estado): cuando el niño confirma una respuesta completa
 *   opciones  estado: una respuesta a medias, para retomarla; anchoMax y altoMax: el sitio
 *             del dibujo en unidades (16 por rem), si no se quiere que se mida solo
 * Devuelve cómo quitarla, cómo darle el foco y cómo enseñar una respuesta en el dibujo.
 * Después de confirmar, la forma se queda quieta hasta que se llame a «ensenar» o a «bloquear(false)».
 * Escucha el teclado de toda la página: si hay otra forma montada a la vez, se deja quieta con
 * «bloquear» la que no toca.
 */
export function montar(sitio, cuenta, avisos = {}, opciones = {}) {
  const doc = sitio.ownerDocument;
  teclear.ponerEstilos(doc);
  let estado = opciones.estado ?? nueva(cuenta);
  let bloqueada = false;
  let anterior = null; // la respuesta de antes, que «ensenar» ha dejado puesta: no se confirma tal cual
  let hayAntes = false; // si se ve «Antes has puesto…»
  let enCalma = false; // tras «Léelo con calma»: se puede seguir, pero «Listo» no confirma todavía
  const { dibujo } = estado;
  const ultima = dibujo.masculino ? 'el último' : 'la última';
  // Una frase que sirve con el ratón y con el teclado. (Lo de vaciar lo dice su botón: «Vaciar
  // la última · Retroceso».)
  const NOTA_DIBUJO = `Pulsa ${dibujo.masculino ? 'los' : 'las'} ${dibujo.nombre} para ${dibujo.masculino ? 'llenarlos' : 'llenarlas'}. O pulsa Espacio.`;
  const NOTA_CASILLA = 'Escribe el número y pulsa Intro';
  const NOTA_IGUAL = 'Es lo mismo de antes. Cambia algo y pulsa «Listo».';
  const NOTA_CALMA = 'Léelo con calma. Después, pulsa «Listo».';

  const raiz = teclear.crear(doc, 'div', 'resp resp-marcar resp-pila');
  raiz.setAttribute('role', 'group');
  raiz.setAttribute('aria-label', 'Tu respuesta');
  raiz.setAttribute('style', 'flex-wrap:nowrap;align-items:stretch;width:100%');
  const cuerpo = teclear.crear(doc, 'div', 'resp-cuerpo');
  const lienzo = teclear.crear(doc, 'div', 'resp-lienzo');
  lienzo.setAttribute('tabindex', '-1'); // para poder llevar el foco al dibujo cuando nada de él se pulsa
  const nota = teclear.crear(doc, 'p', 'resp-nota', NOTA_DIBUJO);
  const zonaTeclas = teclear.crear(doc, 'div', 'resp-teclas resp-oculta');
  const antes = teclear.crearAntes(doc);
  const casillas = estado.teclas ? teclear.crearCasillas(doc, estado.teclas.casillas, (gesto) => hacer(gesto), { conRotulo: true }) : null;
  const botones = teclear.crear(doc, 'div', 'resp-fila resp-entre');
  const botonVaciar = teclear.crearBoton(doc, `Vaciar ${ultima}`, 'Retroceso');
  const botonListo = teclear.crearBoton(doc, 'Listo', 'Intro', 'resp-principal');
  botonListo.setAttribute('style', 'min-width:14rem'); // «Listo» y «Comprobar» ocupan lo mismo: el botón no se mueve
  botones.append(botonVaciar, botonListo);
  const voz = teclear.crear(doc, 'p', 'resp-voz');
  voz.setAttribute('aria-live', 'polite');
  cuerpo.append(lienzo);
  raiz.append(cuerpo, nota, botones, voz);
  sitio.append(raiz);

  // La casilla y su teclado tienen su sitio guardado desde el principio, aunque no se vean
  // hasta pulsar «Listo»: así, cuando aparecen, nada se mueve.
  const lugar = colocar(dibujo, medirSitio(doc, raiz, sitio), Boolean(estado.teclas));
  const sitioDelDibujo = { anchoMax: opciones.anchoMax ?? lugar.anchoMax, altoMax: opciones.altoMax ?? lugar.altoMax };
  cuerpo.classList.add(lugar.alLado ? 'resp-lado' : 'resp-debajo');
  let teclado = null;
  if (casillas) {
    const escrito = teclear.crear(doc, 'div', 'resp-pila');
    escrito.append(antes.zona, casillas.zona);
    teclado = teclear.crearTeclado(doc, (gesto) => hacer(gesto), { ancho: !lugar.alLado });
    zonaTeclas.append(escrito, teclado);
    cuerpo.append(zonaTeclas);
  }
  // «Retroceso» se pinta solo en el botón que actúa en ese momento: «Vaciar la última» con el
  // recuadro en el dibujo, «Borrar» con el recuadro en una casilla.
  const teclaDeVaciar = botonVaciar.querySelector?.('kbd') ?? null;
  const teclaDeBorrar = teclado ? (Array.from(teclado.querySelectorAll?.('button') ?? []).pop()?.querySelector?.('kbd') ?? null) : null;

  const enCasilla = () => estado.activa !== EN_EL_DIBUJO;
  const teclasALaVista = () => Boolean(estado.teclas) && (enCasilla() || !teclear.vacia(estado.teclas));

  function pintar() {
    // Si el foco estaba en un recipiente, se le devuelve después de repintar el dibujo.
    const conFoco = lienzo.contains(doc.activeElement) ? doc.activeElement.getAttribute?.('data-bandeja') : null;
    // Quieta o no, el dibujo ocupa lo mismo («sitioDePulsables»): al bloquear la forma (la
    // pregunta del timbre, el ejemplo) las filas no encogen ni se mueve «Listo».
    lienzo.innerHTML = dibujarBandejas(dibujo, { orden: estado.orden }, { ...sitioDelDibujo, pulsables: !bloqueada, sitioDePulsables: true });
    if (conFoco !== null && conFoco !== undefined) lienzo.querySelector?.(`[data-bandeja="${conFoco}"]`)?.focus?.();
    // La casilla y el teclado de números no se ven hasta «Listo» (es cuando escriben). «Antes
    // has puesto…» sí se ve desde el principio, sin ellos.
    zonaTeclas.classList.toggle('resp-oculta', !(teclasALaVista() || hayAntes));
    if (casillas) {
      casillas.zona.classList.toggle('resp-oculta', !teclasALaVista());
      teclado.classList.toggle('resp-oculta', !teclasALaVista());
      casillas.pintar(estado.teclas, enCasilla() ? estado.activa : null);
    }
    if (teclaDeVaciar) teclaDeVaciar.hidden = enCasilla();
    if (teclaDeBorrar) teclaDeBorrar.hidden = !enCasilla();
    nota.textContent = enCalma ? NOTA_CALMA : enCasilla() ? NOTA_CASILLA : NOTA_DIBUJO;
    nota.classList.toggle('resp-falta', enCalma);
    raiz.classList.toggle('resp-en-calma', enCalma);
    botonListo.ponerTexto(estado.teclas && teclasALaVista() ? 'Comprobar' : 'Listo');
    voz.textContent = decir(estado);
    raiz.classList.toggle('resp-bloqueada', bloqueada);
  }

  function hacer(gesto) {
    if (bloqueada) return;
    if (!gesto.porFoco) avisos.alTocar?.(gesto); // el foco que mueve la propia forma no es un toque del niño
    const despues = aplicar(estado, gesto);
    if (despues === estado) return;
    const estabaEnCasilla = enCasilla();
    estado = despues;
    nota.classList.remove('resp-falta');
    pintar();
    // El foco acompaña al recuadro azul: a la casilla al pulsar «Listo» y al dibujo al volver.
    if (!estabaEnCasilla && enCasilla()) casillas?.enfocar(estado.activa);
    else if (estabaEnCasilla && !enCasilla() && zonaTeclas.contains(doc.activeElement)) enfocarDibujo();
    avisos.alCambiar?.(estado, gesto);
  }

  /** «Listo» o Intro: del dibujo a la casilla que falta o, si ya está todo, confirmar. */
  function paso() {
    if (bloqueada) return;
    // Tras «Léelo con calma» se puede seguir llenando y escribiendo, pero todavía no se confirma.
    if (enCalma) { avisos.alTocar?.({ tipo: 'confirmar' }); return; }
    // La respuesta de antes, que sigue puesta, no se confirma otra vez tal cual (un Intro de
    // más no cuenta un segundo fallo): hay que cambiar algo.
    if (lista(estado) && anterior && igualQue(leer(estado), anterior)) {
      avisos.alTocar?.({ tipo: 'confirmar' });
      nota.textContent = NOTA_IGUAL;
      nota.classList.add('resp-falta');
      return;
    }
    if (lista(estado)) {
      avisos.alTocar?.({ tipo: 'confirmar' });
      bloqueada = true;
      pintar();
      avisos.alConfirmar?.(leer(estado), estado);
      return;
    }
    const dibujoHecho = !estado.marcada || estado.orden.length > 0;
    if (dibujoHecho && estado.teclas && !enCasilla()) {
      hacer({ tipo: 'siguiente' });
      return;
    }
    // Una respuesta vacía o a medias no se confirma, y por eso nunca cuenta como fallo.
    avisos.alTocar?.({ tipo: 'confirmar' });
    nota.classList.add('resp-falta');
  }

  const igualQue = (dicho, otra) => Object.keys(dicho).every((id) => id === 'unidades' || dicho[id] === otra[id]);

  /** Lleva el foco al primer recipiente vacío; si no se puede pulsar ninguno, al dibujo entero. */
  function enfocarDibujo() {
    const libre = Array.from({ length: dibujo.ofrecidas }, (_, i) => i).find((i) => !estado.orden.includes(i)) ?? 0;
    const pieza = bloqueada ? null : lienzo.querySelector?.(`[data-bandeja="${libre}"]`);
    (pieza ?? lienzo).focus?.();
  }

  const bandejaDe = (el) => {
    const pieza = el?.closest?.('[data-bandeja]');
    return pieza && lienzo.contains(pieza) ? Number(pieza.getAttribute('data-bandeja')) : null;
  };

  function alPulsar(ev) {
    // El segundo clic de un doble clic («detail» 2 o más) no cuenta: si contara, el primero
    // llenaría la bandeja y el segundo la vaciaría, y al niño le parecería que no funciona.
    // Vaciar sigue siendo posible con un clic suelto o con «Vaciar la última». El Espacio
    // llega con «detail» 0 y no cambia.
    if ((ev.detail ?? 0) >= 2) return;
    const indice = bandejaDe(ev.target);
    if (indice !== null) hacer({ tipo: 'marcar', indice });
  }

  function moverFoco(salto) {
    const actual = bandejaDe(doc.activeElement);
    const destino = actual === null ? 0 : Math.max(0, Math.min(dibujo.ofrecidas - 1, actual + salto));
    lienzo.querySelector?.(`[data-bandeja="${destino}"]`)?.focus?.();
  }

  function alTeclear(ev) {
    if (bloqueada || ev.defaultPrevented || ev.ctrlKey || ev.altKey || ev.metaKey) return;
    if (teclear.esCampoDeTexto(ev.target)) return;
    const dentro = raiz.contains(ev.target);
    const enBandeja = bandejaDe(ev.target);
    if (ev.key === ' ' || ev.key === 'Spacebar') {
      if (enBandeja === null && teclear.esPulsable(ev.target)) return; // Espacio sobre un botón pulsa ese botón
      // Sobre un recipiente vacío, llena ese; en cualquier otro caso, llena otro.
      hacer(enBandeja !== null && !estado.orden.includes(enBandeja) ? { tipo: 'llenar', indice: enBandeja } : { tipo: 'llenar' });
    } else if (ev.key === 'Backspace') {
      hacer({ tipo: 'borrar' });
    } else if (ev.key === 'Enter') {
      if (!dentro && teclear.esPulsable(ev.target)) return; // Intro sobre otro botón es de ese botón
      paso();
    } else if (/^[0-9]$/.test(ev.key)) {
      hacer({ tipo: 'cifra', cifra: Number(ev.key) });
    } else if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') {
      moverFoco(1);
    } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') {
      moverFoco(-1);
    } else {
      return;
    }
    ev.preventDefault();
  }

  lienzo.addEventListener('click', alPulsar);
  // Tras pulsar un botón con el ratón («detail» mayor que 0), el foco vuelve al dibujo: si se
  // quedara en el botón, el Espacio siguiente lo pulsaría otra vez en lugar de llenar otra.
  const alDibujoSiEsDelRaton = (ev) => { if (ev && ev.detail > 0 && !bloqueada && !enCasilla()) enfocarDibujo(); };
  botonVaciar.addEventListener('click', (ev) => { hacer({ tipo: 'vaciar' }); alDibujoSiEsDelRaton(ev); });
  botonListo.addEventListener('click', (ev) => { paso(); alDibujoSiEsDelRaton(ev); });
  doc.addEventListener('keydown', alTeclear);
  pintar();

  return {
    /** Quita la forma de la pantalla y deja de escuchar. */
    quitar() {
      doc.removeEventListener('keydown', alTeclear);
      raiz.remove();
    },
    /** Lleva el foco al primer recipiente vacío o a la casilla que tiene el recuadro azul. */
    darFoco() {
      if (enCasilla()) casillas?.enfocar(estado.activa);
      else enfocarDibujo();
    },
    /**
     * Vuelve a la cuenta dejando PUESTO de verdad lo que el niño llenó antes: llenar otra o
     * vaciar una parten de ahí (si se pintara sin estar puesto, quien sigue la pista y llena dos
     * más se quedaría con dos). Lo tecleado queda a un lado, en gris, y la casilla y el teclado
     * no se ven hasta «Listo». La misma respuesta de antes no se confirma tal cual.
     * Con null se quita lo de antes y se empieza de cero.
     */
    ensenar(respuesta) {
      estado = nueva(cuenta);
      bloqueada = false;
      enCalma = false;
      nota.classList.remove('resp-falta');
      if (respuesta === null) {
        anterior = null;
        hayAntes = false;
        antes.poner(null);
      } else {
        const llenas = estado.marcada ? respuesta[estado.marcada.id] : 0;
        const cuantas = Number.isInteger(llenas) && llenas > 0 ? Math.min(llenas, dibujo.ofrecidas) : 0;
        for (let i = 0; i < cuantas; i += 1) estado = aplicar(estado, { tipo: 'llenar' });
        anterior = respuesta;
        const tecleado = teclear.textoDeRespuesta(estado.teclas?.casillas ?? [], respuesta);
        hayAntes = tecleado !== '';
        antes.poner(hayAntes ? tecleado : null);
      }
      const teniaElFoco = raiz.contains(doc.activeElement);
      pintar();
      if (teniaElFoco) enfocarDibujo(); // el intento nuevo empieza en el dibujo, no en la casilla
    },
    /** Deja la forma quieta (true) o la suelta (false). */
    bloquear(siONo = true) {
      bloqueada = Boolean(siONo);
      pintar();
    },
    /**
     * «Léelo con calma» (una respuesta precipitada, que no cuenta). Con true: lo tecleado se
     * vacía en el acto, la forma se suelta y se dice junto a los botones; se puede seguir
     * llenando y escribiendo, pero «Listo» no confirma. Con false: ya se puede confirmar.
     * El rato lo lleva quien llama (aquí no hay reloj).
     */
    calma(siONo = true) {
      if (siONo && estado.teclas) {
        const limpias = teclear.nueva({ responder: { casillas: estado.teclas.casillas } });
        estado = { ...estado, teclas: limpias, activa: enCasilla() ? limpias.activa : EN_EL_DIBUJO };
      }
      if (siONo) bloqueada = false;
      enCalma = Boolean(siONo);
      pintar();
    },
    /** La respuesta tal como está ahora (para guardarla y retomarla). */
    estado: () => estado,
    raiz,
  };
}
