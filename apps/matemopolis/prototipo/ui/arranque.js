// Matemópolis · prototipo de cajas · el arranque (tareas 11 a 14 de diseno/09-entrega-0-prototipo.md).
//
// Quien decide todo es el hilo de la jornada (sim/jornada.js). Aquí solo se hace esto:
//   1. cargar los datos y montar el hilo;
//   2. pasarle la hora y lo que el niño pulsa (clics y teclas);
//   3. guardar la sesión después de cada cosa que pasa, y retomarla si el navegador se cerró;
//   4. elegir qué pantalla toca según lo que diga el hilo, y pintarla;
//   5. llevar a las piezas de medida, que son páginas aparte: tras el timbre de la parte B, a
//      puertas.html; tras el del rato final, a enunciados.html (que manda antes a monedas.html
//      en los ordenadores que haya dicho el maestro). Ellas vuelven solas al acabar.
// Ninguna regla del juego vive en esta carpeta: ni un precio, ni una paga, ni una duración.

import { crearHilo, FASES_DESDE_LAS_QUE_SE_SALTA } from '../../sim/jornada.js';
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
import { pantallaDeSaltar } from './pantalla-saltar.js';
// La versión que enseña la portada y que va en la cabecera del registro. La escribe
// herramientas/lista-de-archivos.js, junto con la lista de archivos para jugar sin internet.
import { VERSION_DEL_JUEGO } from './version.js';
import { prepararLaCopia } from './copia.js';
import { hayOtraPestana } from './pestana-unica.js';
import { hayAlgoQueHacer } from './que-hacer.js';
import { crearMedidorDeLoQuieto } from './quieto.js';
// «?dibujos» en la dirección: el mismo prototipo con los dibujos encima (ui/con-dibujos.js).
// Sin «?dibujos» no se carga nada más y nada cambia.
import { CON_DIBUJOS, conLosDibujos, cargarLosDibujos, marcarLaSesion } from './con-dibujos.js';

const SEGUNDO = 1000;
// Recargar la página en el acto tarda menos que CORTE_MS: no es un corte. Pasar de una página
// del prototipo a otra puede tardar más en un ordenador lento: quien se va deja dicho en lo
// guardado que cambia de página («cambio_de_pagina»), y con esa marca la vuelta se reconoce
// aunque tarde hasta CAMBIO_DE_PAGINA_MS. Lo demás es que el navegador se cerró: un corte.
const CORTE_MS = 5000;
const CAMBIO_DE_PAGINA_MS = 60000;
// Las páginas de medida, por la fase en la que se entra en ellas (están al lado de index.html).
const PAGINAS_DE_MEDIDA = {
  'ir-a-puertas': 'puertas.html',
  'ir-a-enunciados': 'enunciados.html',
  'ir-a-monedas': 'monedas.html',
};
const GUARDAR_CADA_TICS = 5;
// Tras cambiar de pantalla, Intro y Espacio no hacen caso durante este rato: un Intro de
// inercia (el de confirmar la última cuenta) no pulsa lo primero de la pantalla nueva.
const INERCIA_MS = 400;
// Al volver de una tarea al mapa, las cifras tampoco hacen caso durante un segundo: quien sigue
// tecleando números creyendo que viene otra cuenta no empieza un turno ni elige nada sin querer.
const INERCIA_DE_CIFRAS_MS = 1000;

// Lo que «mira» la pantalla de datos en un ordenador sin ninguna partida: solo las dos marcas.
const SIN_SESION = Object.freeze({ sesion: null, ui: null });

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
  verDatos: null, // la partida guardada cuyos datos se están mirando, SIN_SESION (ordenador limpio) o null
  saltando: false, // el maestro ha escrito «#saltar»: la pantalla que lleva a los enunciados
  guardadoBien: true,
  cambioMs: 0,
  claveAnterior: null, // la pantalla de antes de la de ahora
  quieto: null, // el medidor de lo quieto (ui/quieto.js): se monta al cargar los datos
  tics: 0,
  anterior: null,
  copia: 'preparando', // cómo va la copia para jugar sin internet (ui/copia.js)
  porRetomar: null, // la partida de hoy que se cortó: espera a que alguien diga «Seguir»
  saliendo: false, // la página se va a una pieza de medida: ya no se toca nada
  borrado: false, // se acaba de borrar del todo: la entrada lo dice
  dibujos: null, // con «?dibujos», los dibujos (ui/dibujos.js); si no, null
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

/** Como «texto», con el número «n» dentro: con 1 usa la frase en singular («1 chispa guardada»), que es «claveDeUna». */
function textoN(clave, claveDeUna, n, valores = {}) {
  return texto(n === 1 ? claveDeUna : clave, { ...valores, n });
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
  app.ui.dichos = [...app.ui.dichos, { quien: quienDice(clave, lugar), texto: texto(clave, valores), clave }].slice(-2);
}

// Los bocadillos de la calle que hablan de una obra en marcha: dejan de ser verdad cuando termina.
const DICHOS_DE_OBRA = ['ui.calle.obra', 'c1.min5.reme.obra', 'p0.a.reme.nombre', 'ui.calle.farol', 'ui.calle.ronda', 'ui.calle.gestion'];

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
        // Lo que se decía del paso de antes ya no vale: la calle se queda con lo de ahora.
        ui.dichos = [];
        if (hayInauguracion && ui.inaugurada) ui.inaugurada.textos.push(...a.textos);
        else for (const clave of a.textos ?? []) decir(clave, valoresDelGuion());
        break;
      case 'obra-terminada':
        ui.dichos = ui.dichos.filter((d) => !DICHOS_DE_OBRA.includes(d.clave));
        break;
      case 'textos':
        for (const clave of a.claves ?? []) decir(clave, valoresDelGuion());
        break;
      case 'inauguracion':
        ui.inaugurada = { id: a.id, textos: [] };
        ui.dichos = []; // la lámina de la cinta no arrastra el bocadillo de la obra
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
      case 'caja-de-tienda-recogida': // sin cuentas: la caja que una tienda ha dejado sola
        decir('ui.calle.caja', { n: a.ladrillos });
        break;
      case 'turno-cobrado':
        // Sin cuentas no hay turno: lo que se cobra es la caja que la tienda ha dejado sola.
        if (app.sesion.variante === 'sin-cuentas' && app.sesion.fase === 'rato-final') decir('ui.calle.caja', { n: a.ladrillos });
        else decir('ui.calle.turno', { n: a.ladrillos }, a.lugar);
        break;
      case 'tarea-acaba':
        if (a.id) break; // las guiadas del primer día ya traen su bocadillo en el guion
        if (a.clase === 'ronda') decir(a.chispas === 1 ? 'ui.calle.ronda_una' : a.chispas > 0 ? 'ui.calle.ronda' : 'ui.calle.ronda_cero', { n: a.chispas });
        if (a.clase === 'gestion') decir(a.chispas > 0 ? 'ui.calle.gestion' : 'ui.calle.gestion_cero');
        break;
      case 'obra-empezada':
        if (!app.sesion.guion) decir('ui.calle.obra', { lugar: conArticulo(a.id), n: a.minutos });
        break;
      case 'chispas-del-farol':
        decir(a.chispas === 1 ? 'ui.calle.farol_una' : 'ui.calle.farol', { n: a.chispas, lugar: conArticulo(a.id) });
        break;
      case 'rebosa-el-farol':
        // «Gástalo en una obra» solo si hay una obra en marcha: sin ninguna, no se puede.
        decir(app.sesion.partida.obras.length > 0 ? 'ui.calle.rebosa' : 'ui.calle.rebosa_sin_obra');
        break;
      case 'aviso-timbre':
        decir('c1.comun.rotulo.aviso_timbre');
        break;
      case 'salto':
        // El maestro ha usado «#saltar»: lo que quedara a la vista de la fase de antes no sigue.
        ui.inaugurada = null;
        ui.dichos = [];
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
  if (app.saltando) return 'saltar';
  if (app.porRetomar) return 'retomar';
  if (!app.sesion) return 'puesto';
  const v = app.vista;
  const ui = app.ui;
  if (v.fase === 'entrada') return 'portada';
  if (v.tarea) return 'tarea';
  if (ui.inaugurada) return 'inaugurada';
  const abierta = FASES_CON_CAMPANA.includes(v.fase) && v.barra.campana && v.barra.campana.abierta;
  if (abierta) {
    // La lámina de entrada de la fase: hasta su «Seguir» el reloj de la fase no corre (lo dice el hilo).
    if (v.fase === 'parte-b' && (v.puede.empezar_fase || !ui.visto['entrada-b'])) return 'entrada-b';
    if (v.fase === 'rato-final' && (v.puede.empezar_fase || !ui.visto['entrada-final'])) return 'entrada-final';
    if (v.puede.inaugurar.length > 0) return 'inauguracion';
    return 'mapa';
  }
  if (v.fase === 'parte-a') return 'timbre-corto';
  // Las tres puertas, el cajón de monedas y los tres enunciados son páginas aparte.
  if (v.fase === 'puertas') return ui.visto['timbre-b'] && !v.puede.empezar_fase ? 'ir-a-puertas' : 'timbre-b';
  if (v.fase === 'rato-final') return 'timbre-final';
  if (v.fase === 'enunciados') return 'ir-a-enunciados';
  if (v.fase === 'monedas') return 'ir-a-monedas';
  return ui.terminado ? 'terminado' : 'terminar';
}

const PANTALLAS = {
  puesto: pantallaDelPuesto,
  portada: pantallaDeLaPortada,
  mapa: pantallaDelMapa,
  tarea: pantallaDeLaTarea,
  datos: pantallaDeDatos,
  saltar: pantallaDeSaltar,
  ...LAMINAS,
};

function pintar(avisos = []) {
  if (app.saliendo) return;
  app.vista = app.sesion ? app.hilo.vista(app.sesion) : null;
  const clave = claveDeAhora();
  if (PAGINAS_DE_MEDIDA[clave]) { irA(PAGINAS_DE_MEDIDA[clave]); return; }
  // Lo que el juego ofrece desde ahora, y en qué pantalla: de aquí sale «con algo que hacer».
  app.quieto.poner(hayAlgoQueHacer(app.vista), clave, reloj.ahoraMs());
  if (clave !== app.clave) {
    if (app.pantalla) app.pantalla.quitar?.();
    app.claveAnterior = app.clave;
    app.clave = clave;
    app.cambioMs = reloj.ahoraMs();
    raiz.replaceChildren();
    raiz.className = `pantalla pantalla-${clave}`;
    raiz.setAttribute('data-pantalla', clave);
    if (app.sesion && clave !== 'datos' && clave !== 'saltar' && clave !== 'puesto' && clave !== 'retomar') {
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
    app.dibujos?.pintado();
    return;
  }
  app.pantalla.actualizar?.(app.vista, avisos, false);
  app.dibujos?.pintado();
}

// ---------------------------------------------------------------------------------------------
// Empezar, retomar, terminar
// ---------------------------------------------------------------------------------------------

// Seis letras o cifras al azar para la sesión: separan dos archivos que dicen el mismo puesto.
// No salen de nada del niño ni del ordenador, y las cuentas no dependen de ellas.
function identificadorAlAzar() {
  const letras = 'abcdefghjkmnpqrstuvwxyz23456789';
  let dados;
  try {
    dados = window.crypto.getRandomValues(new Uint32Array(6));
  } catch {
    dados = Array.from({ length: 6 }, () => Math.floor(Math.random() * 2 ** 32));
  }
  return Array.from(dados, (n) => letras[n % letras.length]).join('');
}

function empezarSesion(puesto) {
  if (guardado.leer()) guardado.apartar(); // la de otro día no se pierde: queda apartada
  app.borrado = false;
  const fecha = reloj.hoy();
  app.sesion = app.hilo.nueva({
    puesto,
    semilla: semillaDe(diaEntero(fecha) | 0, 'piloto', puesto),
    sesion_id: identificadorAlAzar(),
    fecha,
    ahoraMs: reloj.ahoraMs(),
    ventana: { ancho: Math.round(window.innerWidth), alto: Math.round(window.innerHeight) },
    navegador: navegadorDeAhora(),
    dibujos: CON_DIBUJOS, // con «?dibujos» la cabecera lo dice: no es un niño del piloto
  });
  app.ui = uiNueva();
  app.quieto.empezar(reloj.ahoraMs());
  guardar();
  pintar();
}

// Un corte de verdad (el navegador se cerró, el ordenador se reinició): el hueco no cuenta y
// la tarea que hubiera a medias sigue donde estaba, con la misma cuenta delante.
function retomarSesion(guardada) {
  marcarLaSesion(guardada.sesion); // seguirla con «?dibujos» la aparta del piloto (ui/con-dibujos.js)
  app.sesion = app.hilo.retomar(guardada.sesion, reloj.ahoraMs());
  app.ui = { ...uiNueva(), ...(guardada.ui ?? {}), puerta: null, cambio_de_pagina: false }; // la puerta abierta se cierra, como en el registro
  app.quieto.empezar(reloj.ahoraMs());
  if (!app.sesion.tarea && FASES_CON_CAMPANA.includes(app.sesion.fase) && app.sesion.partida.jornada?.abierta) {
    const quedan = app.hilo.vista(app.sesion).barra.campana?.quedan_seg ?? 0;
    decir('c1.vuelta.cortada', { n: Math.ceil(quedan / 60) });
  }
  guardar();
}

// Volver de una pieza de medida (o de cualquier otra página del prototipo) no es un corte: la
// página anterior dejó apuntado «la pestaña se oculta» al irse, hace un momento. Se sigue sin
// más: ni se cuenta un corte ni Reme dice que la jornada se cortó.
function vieneDeOtraPagina(guardada) {
  const hueco = reloj.ahoraMs() - guardada.sesion.registro.estado.ultimo_ms;
  // Con la marca de «cambio de página», el margen es largo (un portátil viejo puede tardar en
  // cargar la página siguiente). Sin ella, solo vale recargar en el acto (F5).
  const margen = guardada.ui?.cambio_de_pagina === true ? CAMBIO_DE_PAGINA_MS : CORTE_MS;
  return guardada.sesion.oculta === true && hueco >= 0 && hueco <= margen;
}

function seguirTrasCambiarDePagina(guardada) {
  marcarLaSesion(guardada.sesion); // seguirla con «?dibujos» la aparta del piloto (ui/con-dibujos.js)
  app.sesion = guardada.sesion;
  app.ui = { ...uiNueva(), ...(guardada.ui ?? {}), cambio_de_pagina: false };
  app.quieto.empezar(reloj.ahoraMs());
  aplicar({ tipo: 'pestana', oculta: false });
  guardar();
}

/** Guarda y cambia a otra página del prototipo (una pieza de medida). */
function irA(destino) {
  if (app.saliendo) return;
  const direccion = conLosDibujos(destino); // con «?dibujos», la otra página también los lleva
  // Se deja apuntado, con su hora, que esta página se va: la siguiente sabe así que viene de un
  // cambio de página y no de un corte (medida/sesion.js hace lo mismo al volver).
  try {
    if (app.sesion && !app.sesion.oculta) aplicar({ tipo: 'pestana', oculta: true });
  } catch (fallo) {
    console.error(fallo);
  }
  if (app.ui) app.ui.cambio_de_pagina = true;
  guardar();
  app.saliendo = true;
  if (app.pantalla) app.pantalla.quitar?.();
  raiz.replaceChildren(crear('p', 'cargando', 'Cargando…'));
  raiz.setAttribute('data-pantalla', 'cargando');
  window.location.assign(direccion);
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

// «Terminar»: guarda y, salvo que el maestro haya dicho que este ordenador no descarga (sin
// el visto bueno de la dirección: apartado 9.1 del plan), descarga el archivo del puesto.
// Devuelve true si se ha descargado.
function terminarLaSesion() {
  const descarga = !guardado.leerMarca(guardado.MARCA_SIN_DESCARGA);
  if (descarga) descargar();
  app.ui.terminado = true;
  app.ui.descargado = descarga;
  guardar();
  pintar();
  return descarga;
}

function volverALaEntrada() {
  app.sesion = null;
  app.ui = null;
  app.verDatos = null;
  app.porRetomar = null;
  app.anterior = guardado.leer(guardado.CLAVE_ANTERIOR);
  if (window.location.hash === '#datos') window.history.replaceState(null, '', window.location.pathname + window.location.search);
  pintar();
}

// «Empezar otra»: la partida de ahora NO se borra. Queda apartada en este navegador, por si
// hay que volver a descargarla, y se vuelve a la entrada.
function empezarOtra() {
  if (guardado.leer()) guardado.apartar();
  app.borrado = false;
  volverALaEntrada();
}

// «Borrar del todo»: el borrado de verdad. No queda ni la sesión ni la apartada. Las dos marcas
// del maestro (este ordenador hace el cajón de monedas, este ordenador no descarga) no son de
// ninguna sesión y se quedan: se cambian en la pantalla de datos. Es del maestro, después de
// recoger los archivos.
function borrarDelTodo() {
  app.borrado = guardado.borrarTodo();
  volverALaEntrada();
}

// «No es mi puesto», en la portada y antes de pulsar «Empezar»: la sesión todavía no tiene
// nada dentro, así que se quita sin apartarla y se vuelve a elegir número.
function cambiarDePuesto() {
  if (!app.sesion || app.sesion.fase !== 'entrada') return;
  guardado.quitar();
  volverALaEntrada();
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
  textoN,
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
  terminarLaSesion,
  /** Las dos marcas del maestro en este ordenador, y cómo cambiarlas. */
  get marcas() { return { monedas: guardado.leerMarca(guardado.MARCA_DE_MONEDAS), sinDescarga: guardado.leerMarca(guardado.MARCA_SIN_DESCARGA) }; },
  ponerMarca: (cual, siONo) => guardado.ponerMarca(cual === 'monedas' ? guardado.MARCA_DE_MONEDAS : guardado.MARCA_SIN_DESCARGA, siONo),
  /** Cuánto hace que cambió la pantalla, y cuál era la de antes (para las guardas de inercia). */
  desdeElCambioMs: () => reloj.ahoraMs() - app.cambioMs,
  get pantallaAnterior() { return app.claveAnterior; },
  empezarOtra,
  borrarDelTodo,
  cambiarDePuesto,
  irA,
  get borrado() { return app.borrado; },
  get clavesGuardadas() { return guardado.clavesGuardadas(); },
  /** La partida de hoy que se cortó y espera a «Seguir» (lámina «retomar»). */
  get porRetomar() { return app.porRetomar; },
  seguirLaCortada() {
    const guardada = app.porRetomar;
    if (!guardada) return;
    app.porRetomar = null;
    try {
      retomarSesion(guardada);
    } catch (fallo) {
      console.error(fallo);
      app.sesion = null;
      app.anterior = guardada;
    }
    pintar();
  },
  /** Una lámina que cambia de paso sin cambiar de pantalla: arranca la guarda del doble clic y del Intro de inercia. */
  cambio() { app.cambioMs = reloj.ahoraMs(); },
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
  get datosDe() { return app.verDatos ?? (app.sesion ? { sesion: app.sesion, ui: app.ui } : app.porRetomar); },
  get mirandoDatos() { return app.verDatos !== null; },
  verDatos(guardada) {
    app.verDatos = guardada;
    // Al volver, la dirección se limpia: así recargar la página no abre otra vez los datos.
    if (!guardada && window.location.hash === '#datos') window.history.replaceState(null, '', window.location.pathname + window.location.search);
    pintar();
  },
  repintar: () => pintar(),
  // La puerta del maestro «#saltar» (decisión 6): pantalla-saltar.js.
  /** La partida de hoy que se saltaría: la de ahora o la que se cortó; null si no hay. */
  get sesionParaSaltar() { return app.sesion ?? app.porRetomar?.sesion ?? null; },
  fasesDesdeLasQueSeSalta: FASES_DESDE_LAS_QUE_SE_SALTA,
  dejarDeSaltar() {
    app.saltando = false;
    limpiarLaDireccion('#saltar');
    pintar();
  },
  saltarALosEnunciados() {
    // Una partida cortada se retoma antes (el hueco no cuenta), como con «Seguir».
    if (!app.sesion && app.porRetomar) {
      const guardada = app.porRetomar;
      app.porRetomar = null;
      retomarSesion(guardada);
    }
    app.saltando = false;
    limpiarLaDireccion('#saltar');
    if (app.sesion) hacer({ tipo: 'saltar-a-los-enunciados' }); // guarda y repinta: lleva a enunciados.html
    else pintar();
  },
};

/** Quita «#datos» o «#saltar» de la dirección: así recargar la página no la abre otra vez. */
function limpiarLaDireccion(marca) {
  if (window.location.hash === marca) window.history.replaceState(null, '', window.location.pathname + window.location.search);
}

// ---------------------------------------------------------------------------------------------
// El reloj, el teclado y la pestaña
// ---------------------------------------------------------------------------------------------

function tic() {
  if (!app.sesion || document.hidden || app.saliendo || app.verDatos || app.saltando) return;
  const fase = app.sesion.fase;
  if (fase === 'entrada' || fase === 'enunciados' || fase === 'terminar' || fase === 'monedas') return;
  apuntarLoQuieto(false); // antes del tic: si este tic cambia de fase, lo quieto es de la fase que acaba
  hacer({ tipo: 'tic' });
}

// Más de veinte segundos sin tocar nada se apuntan como «quieto» (sección 08, apartado 12.2).
// Se apunta a trozos, mientras dura: cada trozo lleva la pantalla en la que pasó y dice si el
// juego ofrecía algo que hacer DESDE HACÍA VEINTE SEGUNDOS O MÁS (ui/quieto.js). Lo que sale
// tras una espera y se pulsa en dos segundos no es «quieto teniendo algo que hacer».
function apuntarLoQuieto(alTocar) {
  if (!app.sesion || !app.clave || !app.quieto) return;
  const trozos = app.quieto.mirar(reloj.ahoraMs(), alTocar);
  const fase = app.sesion.fase;
  if (fase === 'entrada' || fase === 'terminar') return;
  for (const campos of trozos) {
    try {
      aplicar({ tipo: 'apuntar', suceso: 'quieto', campos });
    } catch (fallo) {
      apuntarFallo(fallo);
    }
  }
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
  // Las cifras de inercia al volver de una tarea al mapa (donde 1, 2 y 3 empiezan un turno).
  if (/^[0-9]$/.test(ev.key) && app.clave === 'mapa' && app.claveAnterior === 'tarea' && reloj.ahoraMs() - app.cambioMs < INERCIA_DE_CIFRAS_MS) {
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
  if (!app.sesion || app.saliendo) return;
  hacer({ tipo: 'pestana', oculta: document.hidden });
  if (!document.hidden) app.quieto.empezar(reloj.ahoraMs()); else guardar();
}

async function arrancar() {
  try {
    const [economia, prototipo, textos] = await Promise.all([pedir(DATOS.economia), pedir(DATOS.prototipo), pedir(DATOS.textos)]);
    app.prototipo = prototipo;
    app.quieto = crearMedidorDeLoQuieto({ desdeSeg: prototipo.medida.quieto_desde_seg });
    app.textos = textos;
    app.hilo = crearHilo({ economia, prototipo, textos, regla: crearReglaFija(prototipo.escalones), conRed: true, version_juego: VERSION_DEL_JUEGO });
  } catch (fallo) {
    raiz.replaceChildren(crear('p', 'cargando', 'No se ha podido cargar el juego. Avisa a tu maestro.'));
    console.error(fallo);
    return;
  }
  // Con el juego ya abierto en otra pestaña, esta avisa y no carga la sesión: las dos
  // escribirían en el mismo sitio y una pisaría lo de la otra.
  if (await hayOtraPestana()) {
    raiz.replaceChildren(crear('section', 'lamina aviso-de-pestana',
      crear('p', 'grande centrado', textosPropios['ui.pestana.otra'].texto),
      crear('p', 'titulo centrado', textosPropios['ui.pestana.cierra'].texto)));
    raiz.setAttribute('data-pantalla', 'otra-pestana');
    return;
  }
  app.anterior = guardado.leer(guardado.CLAVE_ANTERIOR);
  app.dibujos = await cargarLosDibujos(raiz, contexto);
  const guardada = guardado.leer();
  if (guardada) {
    const terminada = guardada.sesion.fase === 'terminar' && guardada.ui?.terminado === true;
    if (terminada) {
      // Ya se pulsó «Terminar»: al volver a abrir se ve «Guardado», con la puerta del maestro
      // a los datos, que dice si el registro sigue ahí (la visita de la semana siguiente).
      app.sesion = guardada.sesion;
      app.ui = { ...uiNueva(), ...guardada.ui };
    } else if (guardada.sesion.registro.cabecera.fecha === reloj.hoy()) {
      try {
        // Aún en la portada (se eligió un número y no se pulsó «Empezar»): no hay nada dentro. No
        // se sigue, ni recargando en el acto: se quita y se vuelve a pedir el número. Así el puesto
        // de prueba con el que alguien abrió el ordenador no se queda para el niño que se siente después.
        if (guardada.sesion.fase === 'entrada') guardado.quitar();
        else if (vieneDeOtraPagina(guardada)) seguirTrasCambiarDePagina(guardada); // de una pieza de medida: se sigue sin más
        else app.porRetomar = guardada; // un corte de verdad: se pregunta antes de seguir («Puesto 4. Seguimos…»)
      } catch (fallo) {
        console.error(fallo);
        app.sesion = null;
        app.anterior = guardada;
      }
    } else {
      // La de otro día no se sigue jugando (el prototipo no guarda entre semanas), pero no se
      // pierde. Si no pasó de la portada no tiene nada dentro: se quita sin más.
      if (guardada.sesion.fase === 'entrada') guardado.quitar();
      else app.anterior = guardada;
    }
  }
  // «#datos» al final de la dirección abre la pantalla de datos: es la puerta del maestro, y la
  // única. Abre SIEMPRE: en un ordenador sin ninguna partida enseña solo las dos marcas, que es
  // lo que el maestro deja puesto antes de la sesión (apartado 9.1 del plan).
  const mirarLaDireccion = () => {
    if (window.location.hash !== '#datos') return false;
    app.verDatos = app.sesion ? { sesion: app.sesion, ui: app.ui } : (app.porRetomar ?? app.anterior ?? SIN_SESION);
    return true;
  };
  // «#saltar» abre la otra puerta del maestro: la que lleva al niño a los tres enunciados
  // (decisión 6). Tampoco tiene botón ni tecla en ninguna pantalla del niño.
  const mirarSiSalta = () => {
    if (window.location.hash !== '#saltar') return false;
    app.verDatos = null;
    app.saltando = true;
    return true;
  };
  mirarLaDireccion();
  mirarSiSalta();
  window.addEventListener('hashchange', () => { if (mirarLaDireccion() || mirarSiSalta()) pintar(); });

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
