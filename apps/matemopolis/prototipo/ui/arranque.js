// Matemópolis · prototipo de cajas · el arranque (tareas 11 a 14 de diseno/09-entrega-0-prototipo.md).
//
// Quien decide todo es el hilo de la jornada (sim/jornada.js). Aquí solo se hace esto:
//   1. cargar los datos y montar el hilo;
//   2. pasarle la hora y lo que el niño pulsa (clics y teclas);
//   3. guardar la sesión después de cada cosa que pasa, y retomarla si el navegador se cerró;
//   4. elegir qué pantalla toca según lo que diga el hilo, y pintarla.
// Ninguna regla del juego vive en esta carpeta: ni un precio, ni una paga, ni una duración.

import { crearHilo } from '../../sim/jornada.js';
import { crearReglaFija } from '../escalones.js';
import { relojDeVerdad, diaEntero } from '../../nucleo/reloj.js';
import { semillaDe } from '../../nucleo/azar.js';
import * as reg from '../../nucleo/registro.js';
import * as guardado from './guardado.js';
import { TEXTOS_DE_LA_PANTALLA, CON_ARTICULO, NOMBRE_DE } from './textos.js';
import { rellenar, esPulsable, crear } from './piezas.js';
import { pantallaDelPuesto, pantallaDeLaPortada } from './pantalla-portada.js';
import { pantallaDelMapa } from './pantalla-mapa.js';
import { pantallaDeLaTarea } from './pantalla-tarea.js';
import { LAMINAS } from './laminas.js';
import { pantallaDeDatos } from './pantalla-datos.js';
// La versión que enseña la portada y que va en la cabecera del registro. La escribe
// herramientas/lista-de-archivos.js, junto con la lista de archivos para jugar sin internet.
import { VERSION_DEL_JUEGO } from './version.js';
import { prepararLaCopia } from './copia.js';

const SEGUNDO = 1000;
const GUARDAR_CADA_TICS = 5;
// Tras cambiar de pantalla, Intro y Espacio no hacen caso durante este rato: un Intro de
// inercia (el de confirmar la última cuenta) no pulsa lo primero de la pantalla nueva.
const INERCIA_MS = 400;

const raiz = document.getElementById('pantalla');
const reloj = relojDeVerdad();
const textosPropios = Object.fromEntries(TEXTOS_DE_LA_PANTALLA.map((t) => [t.clave, t]));

const app = {
  hilo: null,
  prototipo: null,
  textos: null,
  sesion: null,
  ui: null,
  vista: null,
  clave: null,
  pantalla: null,
  verDatos: null, // la partida guardada cuyos datos se están mirando, o null
  guardadoBien: true,
  cambioMs: 0,
  ultimoToqueMs: null,
  tics: 0,
  enRachaQuieta: false, // lleva más de veinte segundos sin tocar nada y ya se ha apuntado un trozo
  anterior: null,
  copia: 'preparando', // cómo va la copia para jugar sin internet (ui/copia.js)
};

// ---------------------------------------------------------------------------------------------
// Cargar
// ---------------------------------------------------------------------------------------------

// Las rutas de los datos van escritas enteras: de aquí las lee herramientas/lista-de-archivos.js
// para la copia sin internet. Una ruta montada a trozos se quedaría fuera de la copia.
const DATOS = {
  economia: '../../datos/economia.json',
  prototipo: '../../datos/prototipo.json',
  textos: '../../datos/textos-calle-1.json',
};

async function pedir(ruta) {
  const respuesta = await fetch(new URL(ruta, import.meta.url));
  if (!respuesta.ok) throw new Error(`No se ha podido leer ${ruta}`);
  return respuesta.json();
}

function navegadorDeAhora() {
  const ua = navigator.userAgent || '';
  const casos = [[/Firefox\/([\d.]+)/, 'Firefox'], [/Edg\/([\d.]+)/, 'Edge'], [/Chrome\/([\d.]+)/, 'Chrome'], [/Version\/([\d.]+).*Safari/, 'Safari']];
  for (const [patron, familia] of casos) {
    const m = patron.exec(ua);
    if (m) return { familia, version: m[1].slice(0, 40) };
  }
  return { familia: 'otro', version: '0' };
}

function uiNueva() {
  return { visto: {}, entrada: null, inaugurada: null, puerta: null, dichos: [], terminado: false, cortada: false };
}

// ---------------------------------------------------------------------------------------------
// Los textos: por clave, de los datos del juego o de los propios de la pantalla
// ---------------------------------------------------------------------------------------------

function objetoDeTexto(clave) {
  return app.hilo.texto(clave) ?? textosPropios[clave] ?? null;
}

function texto(clave, valores) {
  const t = objetoDeTexto(clave);
  if (!t) return clave;
  return rellenar(t.texto, valores);
}

/** El nombre de quien dice un texto. «tendero» es quien atiende en ese lugar. */
function quienDice(clave, lugar = null) {
  const t = objetoDeTexto(clave);
  const quien = t ? t.quien : 'juego';
  if (quien === 'tendero') return nombreDelTendero(lugar ?? app.vista?.primera_tienda);
  return NOMBRE_DE[quien] ?? '';
}

function cajaDe(id) {
  for (const c of app.prototipo.mapa.cajas) {
    if (c.id === id) return c;
    const arreglo = (c.arreglos ?? []).find((a) => a.id === id);
    if (arreglo) return arreglo;
  }
  return null;
}

function nombreDelTendero(lugar) {
  const caja = lugar ? cajaDe(lugar) : null;
  return (caja && NOMBRE_DE[caja.quien]) || texto('ui.mapa.quien_atiende');
}

const conArticulo = (id) => CON_ARTICULO[id] ?? cajaDe(id)?.rotulo ?? id;
const mayuscula = (frase) => frase.replace(/^./, (l) => l.toUpperCase());

// ---------------------------------------------------------------------------------------------
// Hablar con el hilo
// ---------------------------------------------------------------------------------------------

function guardar() {
  if (!app.sesion) return;
  app.guardadoBien = guardado.guardar(app.sesion, app.ui);
  app.tics = 0;
}

/** Aplica una acción sin repintar. Devuelve lo que diga el hilo. */
function aplicar(accion) {
  const r = app.hilo.aplicar(app.sesion, accion, reloj.ahoraMs());
  app.sesion = r.sesion;
  return r;
}

function decir(clave, valores = {}, lugar = null) {
  const t = objetoDeTexto(clave);
  if (!t || (t.tipo !== 'bocadillo' && t.tipo !== 'rotulo')) return;
  app.ui.dichos = [...app.ui.dichos, { quien: quienDice(clave, lugar), texto: texto(clave, valores) }].slice(-2);
}

// Los comodines de los bocadillos del guion, rellenados con lo que hay en la partida.
function valoresDelGuion() {
  const v = app.hilo.vista(app.sesion);
  const cole = v.cajas.find((c) => c.clase === 'cole');
  const cancela = cole.arreglos.find((a) => a.id === 'cancela');
  const nombres = app.textos.listas?.nombres_de_colegio ?? [];
  return {
    n: cancela?.obra ? Math.ceil(cancela.obra.restante_seg / 60) : 0,
    cole: v.colegio !== null && nombres[v.colegio] ? nombres[v.colegio] : cole.rotulo,
  };
}

/** Lo que el hilo avisa y la pantalla tiene que recordar de una pantalla a otra. */
function recibir(avisos) {
  const ui = app.ui;
  const hayInauguracion = avisos.some((a) => a.tipo === 'inauguracion');
  for (const a of avisos) {
    switch (a.tipo) {
      case 'paso':
        for (const clave of a.dice ?? []) decir(clave, valoresDelGuion());
        break;
      case 'paso-cumplido':
        if (hayInauguracion && ui.inaugurada) ui.inaugurada.textos.push(...a.textos);
        else for (const clave of a.textos ?? []) decir(clave, valoresDelGuion());
        break;
      case 'textos':
        for (const clave of a.claves ?? []) decir(clave, valoresDelGuion());
        break;
      case 'inauguracion':
        ui.inaugurada = { id: a.id, textos: [] };
        break;
      case 'fase':
        ui.puerta = null; // al cambiar de fase, el registro cierra solo la puerta abierta
        break;
      case 'entrada':
        ui.entrada = { fase: a.fase, textos: a.textos, variante: a.variante ?? null, regalo: null, caja: null, tenia: null };
        ui.dichos = [];
        break;
      case 'regalo-de-reme':
        if (ui.entrada) ui.entrada.regalo = a.id;
        break;
      case 'caja-de-la-noche':
        if (ui.entrada) ui.entrada.caja = { vecinos: a.vecinos, tiendas: a.tiendas, mejoras: a.mejoras, total: a.total };
        break;
      case 'caja-recogida':
        decir('ui.calle.caja', { n: a.ladrillos });
        break;
      case 'turno-cobrado':
        // Sin cuentas no hay turno: lo que se cobra es la caja que la tienda ha dejado sola.
        if (app.sesion.variante === 'sin-cuentas' && app.sesion.fase === 'rato-final') decir('ui.calle.caja', { n: a.ladrillos });
        else decir('ui.calle.turno', { n: a.ladrillos }, a.lugar);
        break;
      case 'tarea-acaba':
        if (a.id) break; // las guiadas del primer día ya traen su bocadillo en el guion
        if (a.clase === 'ronda') decir(a.chispas > 0 ? 'ui.calle.ronda' : 'ui.calle.ronda_cero', { n: a.chispas });
        if (a.clase === 'gestion') decir(a.chispas > 0 ? 'ui.calle.gestion' : 'ui.calle.gestion_cero');
        break;
      case 'obra-empezada':
        if (!app.sesion.guion) decir('ui.calle.obra', { lugar: conArticulo(a.id), n: a.minutos });
        break;
      case 'chispas-del-farol':
        decir('ui.calle.farol', { n: a.chispas, lugar: conArticulo(a.id) });
        break;
      case 'rebosa-el-farol':
        decir('ui.calle.rebosa');
        break;
      case 'aviso-timbre':
        decir('c1.comun.rotulo.aviso_timbre');
        break;
      default:
        break;
    }
  }
}

/** La puerta por la que pasan todos los clics y todas las teclas del juego. */
function hacer(accion) {
  if (!app.sesion) return { ok: false, avisos: [] };
  let r;
  try {
    r = aplicar(accion);
  } catch (fallo) {
    apuntarFallo(fallo);
    return { ok: false, avisos: [] };
  }
  recibir(r.avisos);
  if (accion.tipo !== 'tic' || r.avisos.length > 0) guardar();
  else if ((app.tics += 1) >= GUARDAR_CADA_TICS) guardar();
  pintar(r.avisos);
  return r;
}

function apuntarFallo(fallo) {
  const mensaje = String(fallo && fallo.message ? fallo.message : fallo).slice(0, 300);
  console.error(fallo);
  try {
    if (app.sesion) aplicar({ tipo: 'apuntar', suceso: 'fallo', campos: { mensaje } });
  } catch {
    // si ni eso se puede apuntar, el juego sigue
  }
}

// ---------------------------------------------------------------------------------------------
// Qué pantalla toca
// ---------------------------------------------------------------------------------------------

const FASES_CON_CAMPANA = ['parte-a', 'parte-b', 'rato-final'];

function claveDeAhora() {
  if (app.verDatos) return 'datos';
  if (!app.sesion) return 'puesto';
  const v = app.vista;
  const ui = app.ui;
  if (v.fase === 'entrada') return 'portada';
  if (v.tarea) return 'tarea';
  if (ui.inaugurada) return 'inaugurada';
  const abierta = FASES_CON_CAMPANA.includes(v.fase) && v.barra.campana && v.barra.campana.abierta;
  if (abierta) {
    if (v.fase === 'parte-b' && !ui.visto['entrada-b']) return 'entrada-b';
    if (v.fase === 'rato-final' && !ui.visto['entrada-final']) return 'entrada-final';
    if (v.puede.inaugurar.length > 0) return 'inauguracion';
    return 'mapa';
  }
  if (v.fase === 'parte-a') return 'timbre-corto';
  if (v.fase === 'puertas') return ui.visto['timbre-b'] ? 'puertas' : 'timbre-b';
  if (v.fase === 'rato-final') return 'timbre-final';
  if (v.fase === 'enunciados' || v.fase === 'monedas') return 'enunciados';
  return ui.terminado ? 'datos' : 'terminar';
}

const PANTALLAS = {
  puesto: pantallaDelPuesto,
  portada: pantallaDeLaPortada,
  mapa: pantallaDelMapa,
  tarea: pantallaDeLaTarea,
  datos: pantallaDeDatos,
  ...LAMINAS,
};

function pintar(avisos = []) {
  app.vista = app.sesion ? app.hilo.vista(app.sesion) : null;
  const clave = claveDeAhora();
  if (clave !== app.clave) {
    if (app.pantalla) app.pantalla.quitar?.();
    app.clave = clave;
    app.cambioMs = reloj.ahoraMs();
    raiz.replaceChildren();
    raiz.className = `pantalla pantalla-${clave}`;
    raiz.setAttribute('data-pantalla', clave);
    if (app.sesion && clave !== 'datos' && clave !== 'puesto') {
      try {
        aplicar({ tipo: 'apuntar', suceso: 'pantalla', campos: { pantalla: clave } });
        guardar();
      } catch (fallo) {
        apuntarFallo(fallo);
      }
    }
    app.pantalla = PANTALLAS[clave](raiz, contexto);
    app.pantalla.actualizar?.(app.vista, avisos, true);
    app.pantalla.foco?.();
    return;
  }
  app.pantalla.actualizar?.(app.vista, avisos, false);
}

// ---------------------------------------------------------------------------------------------
// Empezar, retomar, terminar
// ---------------------------------------------------------------------------------------------

function empezarSesion(puesto) {
  if (guardado.leer()) guardado.apartar(); // la de otro día no se pierde: queda apartada
  const fecha = reloj.hoy();
  app.sesion = app.hilo.nueva({
    puesto,
    semilla: semillaDe(diaEntero(fecha) | 0, 'piloto', puesto),
    fecha,
    ahoraMs: reloj.ahoraMs(),
    ventana: { ancho: Math.round(window.innerWidth), alto: Math.round(window.innerHeight) },
    navegador: navegadorDeAhora(),
  });
  app.ui = uiNueva();
  app.ultimoToqueMs = reloj.ahoraMs();
  guardar();
  pintar();
}

function retomarSesion(guardada) {
  app.sesion = app.hilo.retomar(guardada.sesion, reloj.ahoraMs());
  app.ui = { ...uiNueva(), ...(guardada.ui ?? {}), puerta: null }; // la puerta abierta se da por abandonada, como en el registro
  app.ultimoToqueMs = reloj.ahoraMs();
  // Si pilló una tarea a medias, el hilo la da por abandonada: se dice, para que nadie la busque.
  if (guardada.sesion.tarea) decir('ui.cortada.tarea');
  else if (FASES_CON_CAMPANA.includes(app.sesion.fase) && app.sesion.partida.jornada?.abierta) {
    const quedan = app.hilo.vista(app.sesion).barra.campana?.quedan_seg ?? 0;
    decir('c1.vuelta.cortada', { n: Math.ceil(quedan / 60) });
  }
  guardar();
}

function descargar(registro = app.sesion.registro) {
  const contenido = new Blob([reg.textoDelArchivo(registro)], { type: 'application/json' });
  const direccion = URL.createObjectURL(contenido);
  const enlace = crear('a');
  enlace.href = direccion;
  enlace.download = reg.nombreDelArchivo(registro);
  enlace.hidden = true;
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
  window.setTimeout(() => URL.revokeObjectURL(direccion), 10 * SEGUNDO);
}

function borrarYEmpezar() {
  guardado.apartar(); // no se tira: queda apartada, por si hay que volver a descargarla
  app.sesion = null;
  app.ui = null;
  app.verDatos = null;
  app.anterior = guardado.leer(guardado.CLAVE_ANTERIOR);
  if (window.location.hash === '#datos') window.history.replaceState(null, '', window.location.pathname + window.location.search);
  pintar();
}

// ---------------------------------------------------------------------------------------------
// Lo que reciben las pantallas
// ---------------------------------------------------------------------------------------------

const contexto = {
  get hilo() { return app.hilo; },
  get prototipo() { return app.prototipo; },
  get textos() { return app.textos; },
  get sesion() { return app.sesion; },
  get ui() { return app.ui; },
  get vista() { return app.vista; },
  get guardadoBien() { return app.guardadoBien; },
  get anterior() { return app.anterior; },
  get copia() { return app.copia; },
  version: VERSION_DEL_JUEGO,
  hacer,
  texto,
  quienDice,
  nombreDelTendero,
  conArticulo,
  mayuscula,
  cajaDe,
  ahoraMs: () => reloj.ahoraMs(),
  hoy: () => reloj.hoy(),
  resumen: (registro = app.sesion.registro) => reg.resumir(registro),
  empezarSesion,
  descargar,
  borrarYEmpezar,
  /** Apunta en el registro algo que solo sabe la pantalla (una puerta, un enunciado), sin repintar. */
  apuntar(suceso, campos) {
    try {
      const r = aplicar({ tipo: 'apuntar', suceso, campos });
      guardar();
      return r.ok;
    } catch (fallo) {
      apuntarFallo(fallo);
      return false;
    }
  },
  /** Cambia algo que solo recuerda la pantalla (una lámina ya vista, la puerta abierta) y repinta. */
  recordar(cambio) {
    cambio(app.ui);
    guardar();
    pintar();
  },
  /** La partida cuyos datos enseña la pantalla de datos: la que se está mirando o la de ahora. */
  get datosDe() { return app.verDatos ?? (app.sesion ? { sesion: app.sesion, ui: app.ui } : null); },
  get mirandoDatos() { return app.verDatos !== null; },
  verDatos(guardada) {
    app.verDatos = guardada;
    // Al volver, la dirección se limpia: así recargar la página no abre otra vez los datos.
    if (!guardada && window.location.hash === '#datos') window.history.replaceState(null, '', window.location.pathname + window.location.search);
    pintar();
  },
  repintar: () => pintar(),
};

// ---------------------------------------------------------------------------------------------
// El reloj, el teclado y la pestaña
// ---------------------------------------------------------------------------------------------

function tic() {
  if (!app.sesion || document.hidden) return;
  const fase = app.sesion.fase;
  if (fase === 'entrada' || fase === 'enunciados' || fase === 'terminar' || fase === 'monedas') return;
  apuntarLoQuieto(false); // antes del tic: si este tic cambia de fase, lo quieto es de la fase que acaba
  hacer({ tipo: 'tic' });
}

// Más de veinte segundos sin tocar nada se apuntan como «quieto» (sección 08, apartado 12.2).
// Se apunta a trozos, mientras dura: así cada trozo cae en la fase y en la pantalla en las que
// pasó, y no en las de cuando el niño vuelve a tocar. Los trozos de un mismo rato suman el rato.
function apuntarLoQuieto(alTocar) {
  if (!app.sesion || app.ultimoToqueMs === null || !app.clave) return;
  const ahora = reloj.ahoraMs();
  const quieto = (ahora - app.ultimoToqueMs) / SEGUNDO;
  const fase = app.sesion.fase;
  const cuenta = fase !== 'entrada' && fase !== 'terminar';
  const hayTrozo = quieto >= app.prototipo.medida.quieto_desde_seg || (alTocar && app.enRachaQuieta && quieto >= 0.1);
  if (cuenta && hayTrozo) {
    try {
      aplicar({ tipo: 'apuntar', suceso: 'quieto', campos: { seg: Math.round(quieto * 10) / 10, pantalla: app.clave } });
    } catch (fallo) {
      apuntarFallo(fallo);
    }
    app.ultimoToqueMs = ahora;
    app.enRachaQuieta = !alTocar;
  }
  if (alTocar) { app.ultimoToqueMs = ahora; app.enRachaQuieta = false; }
}

function tocar() {
  apuntarLoQuieto(true);
}

function alTeclear(ev) {
  if (ev.ctrlKey || ev.altKey || ev.metaKey) return;
  tocar();
  const esIntroOEspacio = ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar';
  // Una tecla mantenida no pulsa veinte veces, y el Intro de inercia no pulsa en la pantalla nueva.
  if (esIntroOEspacio && (ev.repeat || reloj.ahoraMs() - app.cambioMs < INERCIA_MS)) {
    ev.preventDefault();
    ev.stopPropagation();
    return;
  }
  if (!app.pantalla || !app.pantalla.tecla) return;
  // Intro y Espacio sobre un botón son de ese botón: lo pulsa el navegador.
  if (esIntroOEspacio && esPulsable(ev.target)) return;
  if (app.pantalla.tecla(ev) === true) {
    ev.preventDefault();
    ev.stopPropagation();
  }
}

function alPulsarConTeclado(ev) {
  // Un clic nacido del teclado (detail 0) justo después de cambiar de pantalla es de inercia.
  // Y el segundo clic de un doble clic (detail 2) también: sin esto, un doble clic en «Corta la
  // cinta» pulsaría además el «Seguir» que aparece en su sitio.
  // (El enlace de la descarga, que se pulsa por programa, está fuera de la pantalla: ese no se para.)
  if (ev.detail !== 1 && raiz.contains(ev.target) && reloj.ahoraMs() - app.cambioMs < INERCIA_MS) {
    ev.preventDefault();
    ev.stopPropagation();
  }
}

function alCambiarLaPestana() {
  if (!app.sesion) return;
  hacer({ tipo: 'pestana', oculta: document.hidden });
  if (!document.hidden) { app.ultimoToqueMs = reloj.ahoraMs(); app.enRachaQuieta = false; } else guardar();
}

async function arrancar() {
  try {
    const [economia, prototipo, textos] = await Promise.all([pedir(DATOS.economia), pedir(DATOS.prototipo), pedir(DATOS.textos)]);
    app.prototipo = prototipo;
    app.textos = textos;
    app.hilo = crearHilo({ economia, prototipo, textos, regla: crearReglaFija(prototipo.escalones), conRed: true, version_juego: VERSION_DEL_JUEGO });
  } catch (fallo) {
    raiz.replaceChildren(crear('p', 'cargando', 'No se ha podido cargar el juego. Avisa a tu maestro.'));
    console.error(fallo);
    return;
  }
  app.anterior = guardado.leer(guardado.CLAVE_ANTERIOR);
  const guardada = guardado.leer();
  if (guardada) {
    const terminada = guardada.sesion.fase === 'terminar' && guardada.ui?.terminado === true;
    if (terminada) {
      // Ya se pulsó «Terminar»: al volver a abrir se ve la pantalla de datos, que dice si el
      // registro sigue ahí (es la comprobación de la visita de la semana siguiente).
      app.sesion = guardada.sesion;
      app.ui = { ...uiNueva(), ...guardada.ui };
    } else if (guardada.sesion.registro.cabecera.fecha === reloj.hoy()) {
      // La partida de hoy se retoma con sus minutos.
      try {
        retomarSesion(guardada);
      } catch (fallo) {
        console.error(fallo);
        app.sesion = null;
        app.anterior = guardada;
      }
    } else {
      // La de otro día no se sigue jugando (el prototipo no guarda entre semanas), pero no se pierde.
      app.anterior = guardada;
    }
  }
  // «#datos» al final de la dirección abre la pantalla de datos: es la puerta del maestro.
  const mirarLaDireccion = () => {
    if (window.location.hash !== '#datos') return false;
    app.verDatos = app.sesion ? { sesion: app.sesion, ui: app.ui } : app.anterior;
    return true;
  };
  mirarLaDireccion();
  window.addEventListener('hashchange', () => { if (mirarLaDireccion()) pintar(); });

  document.addEventListener('keydown', alTeclear, true);
  document.addEventListener('click', alPulsarConTeclado, true);
  document.addEventListener('pointerdown', tocar, true);
  document.addEventListener('visibilitychange', alCambiarLaPestana);
  window.addEventListener('pagehide', guardar);
  window.addEventListener('error', (ev) => apuntarFallo(ev.error ?? ev.message));
  window.addEventListener('unhandledrejection', (ev) => apuntarFallo(ev.reason));
  window.setInterval(tic, SEGUNDO);
  pintar();
  // Con el juego ya en pantalla, se guarda la copia para jugar sin internet. La entrada, que es
  // lo que ve el maestro al abrirlo antes de la sesión, dice cómo va.
  prepararLaCopia((estado) => {
    app.copia = estado;
    if (app.clave === 'puesto' && app.pantalla) app.pantalla.actualizar?.(app.vista, [], false);
  });
}

arrancar();
