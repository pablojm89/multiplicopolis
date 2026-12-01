// Matemópolis · piezas de medida del piloto · la sesión, vista desde una página suelta
// (tarea 16 de diseno/09-entrega-0-prototipo.md).
//
// Las tres páginas de medida (puertas.html, enunciados.html y monedas.html) NO llevan registro
// propio: abren la misma sesión que guarda el juego en la memoria del navegador
// (prototipo/ui/guardado.js), le pasan lo que miden al mismo hilo de la jornada
// (sim/jornada.js, acción «apuntar») y la vuelven a guardar en el mismo sitio. Así el archivo
// que descarga «Terminar» lleva todo, con sus fases y sus segundos.
//
// Lo que hace esta pieza, igual que el arranque del juego:
//   - mide «quieto» (más de veinte segundos sin tocar nada), a trozos;
//   - apunta cuando la pestaña se oculta y cuando vuelve, y los fallos del programa;
//   - guarda después de cada cosa que pasa;
//   - no pide ni guarda ningún nombre: solo sabe el número de puesto que ya traía la sesión.
// Aquí no hay ninguna regla del juego.

import { crearHilo } from '../../sim/jornada.js';
import { crearReglaFija } from '../escalones.js';
import { relojDeVerdad } from '../../nucleo/reloj.js';
import * as guardado from '../ui/guardado.js';
import { rellenar, crear, boton, esPulsable } from '../ui/piezas.js';
import { hayOtraPestana } from '../ui/pestana-unica.js';
import { TEXTOS_DE_MEDIDA } from './textos.js';
// «?dibujos» en la dirección: los dibujos también aquí, y se conservan al volver al juego.
import { conLosDibujos, cargarLosDibujos, marcarLaSesion } from '../ui/con-dibujos.js';

/** La clave con la que el maestro deja dicho que este ordenador hace el cajón de monedas. */
export const CLAVE_DE_MONEDAS = guardado.MARCA_DE_MONEDAS;

const SEGUNDO = 1000;
const GUARDAR_CADA_TICS = 5;
// Pasar de una página a otra del prototipo tarda menos que esto, también en un ordenador lento:
// la página que se va deja dicho «cambio_de_pagina» en lo guardado. Sin esa marca, lo guardado
// hace más de cinco segundos es un navegador que se cerró: se retoma como un corte, y el hueco no cuenta.
const CORTE_MS = 5000;
const CAMBIO_DE_PAGINA_MS = 60000;
/** Tras cambiar de pantalla, Intro y Espacio no hacen caso durante este rato (como en el juego). */
export const INERCIA_MS = 400;

const textosPropios = Object.fromEntries(TEXTOS_DE_MEDIDA.map((t) => [t.clave, t]));

async function pedir(nombre) {
  const respuesta = await fetch(new URL(`../../datos/${nombre}`, import.meta.url));
  if (!respuesta.ok) throw new Error(`No se ha podido leer ${nombre}`);
  return respuesta.json();
}

/**
 * Lo que el juego recuerda de una pantalla a otra cuando el hilo avisa de que se entra en una
 * fase (prototipo/ui/arranque.js, «recibir»). El rato de las puertas se acaba estando en la
 * página de las puertas, así que es ella quien recibe el aviso de la entrada al rato final y
 * quien tiene que dejarlo apuntado para la pantalla del juego. Si «recibir» cambia, esto también.
 */
export function recordarAvisos(ui, avisos) {
  for (const a of avisos) {
    if (a.tipo === 'fase') ui.puerta = null;
    else if (a.tipo === 'entrada') {
      ui.entrada = { fase: a.fase, textos: a.textos, variante: a.variante ?? null, regalo: null, caja: null, tenia: null };
      ui.dichos = [];
    } else if (a.tipo === 'regalo-de-reme' && ui.entrada) ui.entrada.regalo = a.id;
    else if (a.tipo === 'caja-de-la-noche' && ui.entrada) ui.entrada.caja = { vecinos: a.vecinos, tiendas: a.tiendas, mejoras: a.mejoras, total: a.total };
  }
  return ui;
}

/** Lee si este ordenador tiene que hacer el cajón de monedas. null si la memoria no se deja leer. */
export function leerMarcaDeMonedas() {
  try {
    return window.localStorage.getItem(CLAVE_DE_MONEDAS) === 'si';
  } catch {
    return null;
  }
}

/** Deja dicho (o quita) que este ordenador hace el cajón de monedas. Devuelve false si no se ha podido. */
export function ponerMarcaDeMonedas(siONo) {
  try {
    if (siONo) window.localStorage.setItem(CLAVE_DE_MONEDAS, 'si');
    else window.localStorage.removeItem(CLAVE_DE_MONEDAS);
    return true;
  } catch {
    return false;
  }
}

/**
 * Abre la sesión guardada de hoy. Devuelve el objeto con el que trabaja la página:
 *   hay           false si en este ordenador no hay partida de hoy (entonces no hay nada más)
 *   sesion, ui, prototipo, hilo, vista()
 *   hacer(accion) le pasa una acción al hilo y guarda; devuelve lo que diga el hilo
 *   apuntar(suceso, campos)   lo que solo sabe la pantalla (puerta, enunciado, monedas)
 *   pantalla(nombre)          apunta a qué pantalla se entra, y arranca la inercia del teclado
 *   cambio()                  arranca la inercia sin apuntar nada (otra pregunta en la misma pantalla)
 *   recordar(cambio)          cambia algo de lo que recuerda la pantalla (ui) y guarda
 *   texto(clave, valores)     el texto de una clave, propio o del juego
 *   ahoraMs()                 la hora de fuera
 *   cadaSegundo(funcion)      se llama una vez por segundo, después del tic
 *   teclas(funcion)           recibe cada tecla; devuelve true si la ha usado
 *   irA(direccion)            guarda y cambia de página; volverAlJuego() va al prototipo
 */
export async function abrirSesion(nombreDePagina) {
  const reloj = relojDeVerdad();
  const [economia, prototipo, textos] = await Promise.all([pedir('economia.json'), pedir('prototipo.json'), pedir('textos-calle-1.json'), cargarLosDibujos(document.getElementById('pantalla'))]);
  const hilo = crearHilo({ economia, prototipo, textos, regla: crearReglaFija(prototipo.escalones), conRed: true });

  const texto = (clave, valores) => {
    const t = textosPropios[clave] ?? hilo.texto(clave);
    return t ? rellenar(t.texto, valores) : clave;
  };
  const base = { hay: false, prototipo, hilo, texto, ahoraMs: () => reloj.ahoraMs(), volverAlJuego: () => window.location.assign(conLosDibujos('./')) };

  // Con el juego (o esta misma página) abierto en otra pestaña, esta avisa y no toca la sesión.
  if (await hayOtraPestana()) return { ...base, otraPestana: true };

  const guardada = guardado.leer();
  if (!guardada || guardada.sesion.registro.cabecera.fecha !== reloj.hoy()) return base;

  marcarLaSesion(guardada.sesion); // jugarla con «?dibujos» la aparta del piloto (ui/con-dibujos.js)
  const m = { ...base, hay: true, sesion: guardada.sesion, ui: guardada.ui ?? {}, guardadoBien: true };
  let tics = 0;
  let saliendo = false;
  let ultimoToqueMs = reloj.ahoraMs();
  let enRachaQuieta = false;
  let pantallaDeAhora = nombreDePagina;
  let cambioMs = reloj.ahoraMs();
  let alSegundo = null;
  let alTeclear = null;

  const guardar = () => {
    m.guardadoBien = guardado.guardar(m.sesion, m.ui);
    tics = 0;
  };
  const aplicar = (accion) => {
    const r = m.hilo.aplicar(m.sesion, accion, reloj.ahoraMs());
    m.sesion = r.sesion;
    recordarAvisos(m.ui, r.avisos);
    return r;
  };
  const apuntarFallo = (fallo) => {
    const mensaje = String(fallo && fallo.message ? fallo.message : fallo).slice(0, 300);
    console.error(fallo);
    try {
      aplicar({ tipo: 'apuntar', suceso: 'fallo', campos: { mensaje } });
      guardar();
    } catch {
      // si ni eso se puede apuntar, la página sigue
    }
  };

  m.vista = () => m.hilo.vista(m.sesion);
  m.hacer = (accion) => {
    let r;
    try {
      r = aplicar(accion);
    } catch (fallo) {
      apuntarFallo(fallo);
      return { ok: false, avisos: [], motivo: 'fallo' };
    }
    if (accion.tipo !== 'tic' || r.avisos.length > 0) guardar();
    else if ((tics += 1) >= GUARDAR_CADA_TICS) guardar();
    return r;
  };
  m.apuntar = (suceso, campos) => m.hacer({ tipo: 'apuntar', suceso, campos }).ok;
  m.pantalla = (nombre) => {
    pantallaDeAhora = nombre;
    cambioMs = reloj.ahoraMs();
    return m.apuntar('pantalla', { pantalla: nombre });
  };
  m.recordar = (cambio) => {
    cambio(m.ui);
    guardar();
  };
  m.cadaSegundo = (funcion) => { alSegundo = funcion; };
  m.teclas = (funcion) => { alTeclear = funcion; };
  m.enInercia = () => reloj.ahoraMs() - cambioMs < INERCIA_MS;
  m.cambio = () => { cambioMs = reloj.ahoraMs(); };
  m.irA = (destino) => {
    const direccion = conLosDibujos(destino); // con «?dibujos», la otra página también los lleva
    // Se deja apuntado, con su hora, que esta página se va: la siguiente sabe así que viene de
    // un cambio de página (y no de un corte) y sigue contando desde aquí.
    if (!saliendo && !m.sesion.oculta) {
      try { aplicar({ tipo: 'pestana', oculta: true }); } catch { /* se va igual */ }
    }
    saliendo = true;
    m.ui.cambio_de_pagina = true;
    guardar();
    window.location.assign(direccion);
  };
  m.volverAlJuego = () => m.irA('./');
  // La puerta del maestro «#saltar» (decisión 6) está en el juego (prototipo/#saltar). Si el maestro
  // la escribe al final de la dirección de una pieza de medida (las puertas, el cajón de monedas),
  // se le lleva allí como un cambio de página más, sin contarlo como corte.
  const irASaltar = () => { if (window.location.hash === '#saltar' && !saliendo) m.irA('./#saltar'); };
  window.addEventListener('hashchange', irASaltar);

  // --- Retomar: si la página anterior dejó la pestaña como oculta, o si esto viene de un corte ---
  // La página anterior apunta «la pestaña se oculta» al irse: si eso acaba de pasar, se sigue
  // sin más (el hueco, de décimas, no cuenta). Si lo guardado es viejo, es un corte de verdad.
  const hueco = reloj.ahoraMs() - m.sesion.registro.estado.ultimo_ms;
  const tope = m.ui.cambio_de_pagina === true ? CAMBIO_DE_PAGINA_MS : CORTE_MS;
  if (hueco < -CORTE_MS || hueco > tope) m.sesion = m.hilo.retomar(m.sesion, reloj.ahoraMs()); // también si el reloj se ha atrasado
  else if (m.sesion.oculta) aplicar({ tipo: 'pestana', oculta: false });
  m.ui.cambio_de_pagina = false;
  guardar();
  if (window.location.hash === '#saltar') { irASaltar(); return new Promise(() => {}); } // la página se va: no sigue

  // --- Quieto: más de veinte segundos sin tocar nada, a trozos (como en el juego) ---
  const apuntarLoQuieto = (alTocar) => {
    const ahora = reloj.ahoraMs();
    const quieto = (ahora - ultimoToqueMs) / SEGUNDO;
    const cuenta = m.sesion.fase !== 'entrada' && m.sesion.fase !== 'terminar';
    const hayTrozo = quieto >= prototipo.medida.quieto_desde_seg || (alTocar && enRachaQuieta && quieto >= 0.1);
    if (cuenta && hayTrozo) {
      try {
        // En una pieza de medida siempre hay algo que hacer delante (una puerta, un enunciado, una moneda).
        aplicar({ tipo: 'apuntar', suceso: 'quieto', campos: { seg: Math.round(quieto * 10) / 10, pantalla: pantallaDeAhora, con_algo_que_hacer: true } });
      } catch (fallo) {
        apuntarFallo(fallo);
      }
      ultimoToqueMs = ahora;
      enRachaQuieta = !alTocar;
    }
    if (alTocar) { ultimoToqueMs = ahora; enRachaQuieta = false; }
  };
  const tocar = () => apuntarLoQuieto(true);

  document.addEventListener('pointerdown', tocar, true);
  document.addEventListener('keydown', (ev) => {
    if (ev.ctrlKey || ev.altKey || ev.metaKey) return;
    tocar();
    const esIntroOEspacio = ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar';
    // Una tecla mantenida no pulsa veinte veces, y el Intro de inercia no pulsa en la pantalla nueva.
    if (esIntroOEspacio && (ev.repeat || m.enInercia())) { ev.preventDefault(); ev.stopPropagation(); return; }
    if (!alTeclear) return;
    // Intro y Espacio sobre un botón son de ese botón: lo pulsa el navegador.
    if (esIntroOEspacio && esPulsable(ev.target)) return;
    try {
      if (alTeclear(ev) === true) { ev.preventDefault(); ev.stopPropagation(); }
    } catch (fallo) {
      apuntarFallo(fallo);
    }
  }, true);
  document.addEventListener('click', (ev) => {
    // El segundo clic de un doble clic no pulsa lo que acaba de aparecer en ese sitio.
    if (ev.detail !== 1 && m.enInercia()) { ev.preventDefault(); ev.stopPropagation(); }
  }, true);
  document.addEventListener('visibilitychange', () => {
    if (saliendo) return;
    m.hacer({ tipo: 'pestana', oculta: document.hidden });
    if (!document.hidden) { ultimoToqueMs = reloj.ahoraMs(); enRachaQuieta = false; }
  });
  window.addEventListener('pagehide', () => { if (!saliendo) guardar(); });
  window.addEventListener('error', (ev) => apuntarFallo(ev.error ?? ev.message));
  window.addEventListener('unhandledrejection', (ev) => apuntarFallo(ev.reason));
  window.setInterval(() => {
    if (saliendo || document.hidden) return;
    apuntarLoQuieto(false);
    // El rato de las puertas lo cuenta el hilo: hay que pasarle la hora cada segundo.
    if (m.sesion.fase === 'puertas') m.hacer({ tipo: 'tic' });
    try {
      if (alSegundo) alSegundo();
    } catch (fallo) {
      apuntarFallo(fallo);
    }
  }, SEGUNDO);

  return m;
}

/** La pantalla de «aquí no toca»: una frase, y el botón que vuelve al juego. */
export function pantallaDeAviso(raiz, m, claves) {
  if (m.otraPestana) {
    // La segunda pestaña: ni juega ni ofrece volver (el juego está en la otra).
    raiz.replaceChildren(crear('section', 'lamina aviso-de-medida',
      crear('p', 'grande centrado', m.texto('med.otra_pestana')), crear('p', 'titulo centrado', m.texto('med.cierra_esta'))));
    raiz.setAttribute('data-pantalla', 'otra-pestana');
    return;
  }
  const volver = boton({ texto: m.texto('med.volver'), clase: 'principal', id: 'volver', alPulsar: () => m.volverAlJuego() });
  raiz.replaceChildren(crear('section', 'lamina aviso-de-medida',
    claves.map((clave) => crear('p', 'grande centrado', m.texto(clave))), volver));
  raiz.setAttribute('data-pantalla', 'aviso');
  volver.focus();
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && !ev.repeat && ev.target !== volver) m.volverAlJuego(); });
}

/** Lo que se enseña si la página no puede ni cargar los datos. */
export function pantallaDeFallo(raiz, fallo) {
  console.error(fallo);
  raiz.replaceChildren(crear('p', 'cargando', textosPropios['med.no_carga'].texto));
  raiz.setAttribute('data-pantalla', 'fallo');
}
