// LA BIBLIOTECA DEL CUADERNO (protocolo 3)
//
// Un solo archivo, sin dependencias, que llevan todos los juegos. Hace de intermediario entre el juego y la
// hoja de Google del maestro: entrar y salir, la partida que viaja de un dispositivo a otro, las notas, las
// destrezas, la lista de lo que falta por subir y los reintentos. El diseño es docs/cuaderno-comun/05-diseno.md
// (apartado 5) y los detalles del protocolo están en SERVIDOR.md.
//
// Tres reglas que no se rompen:
//   1. Aquí no se guarda nunca una contraseña ni un nombre de persona.
//   2. Solo se borra de la lista de pendientes lo que la hoja confirma.
//   3. Sin cuaderno conectado, o sin haber entrado, todo lo de aquí no hace nada y el juego funciona igual.
//
//   import { crearCuaderno } from "./cuaderno/cuaderno.js";
//   const cuaderno = crearCuaderno({ juego: "verbopolis", area: "LCL", partida: () => ({ puntos }) });
//   const sesion = await cuaderno.pantallaDeEntrada(document.querySelector("#entrada"));   // nada = sin cuaderno
//
// LO QUE EL JUEGO LE DA A crearCuaderno
//   juego, area   el nombre fijo del juego («lalupa»…) y la sigla del área («LCL», «MAT», «EFI»…)
//   partida       función que monta lo que sube, campo a campo: ({ hueco }) → objeto. Es la partida de quien juega AHORA
//   juntar        (opcional) une dos partidas: ({ hueco, mia, hoja }) → { avance, datos }. Sin ella gana la de mayor avance
//   recibir       (opcional) carga en el juego una partida que llega a mitad de sesión: ({ hueco, avance, datos })
//   olvidar       (opcional) borra del dispositivo lo que el juego guarda de un usuario: (usuario)
//   prefijos      (opcional) otros prefijos de la memoria del navegador que «Borrar este dispositivo» también borra
//
// LO QUE EL DISEÑO DEJABA ABIERTO Y AQUÍ HA QUEDADO FIJADO (decisiones de quien lo construyó, todas con su prueba)
//   · De la partida solo se apunta «hay partida por subir» y se le pide al juego al enviar. Pero cuando el juego
//     puede dejar de estar para preguntarle (página oculta o cerrada, «Salir», sesión que se cierra sola) se guarda
//     una copia junto a la lista de pendientes; sin ella el resguardo no podría subirla. Se borra al confirmarse.
//   · Al juego solo se le pregunta por la partida de los huecos que ha avisado con partidaCambiada() en esta página:
//     así nunca sube, a nombre de un alumno, lo que tenga cargado un juego recién abierto.
//   · En la memoria de la pestaña, junto al pase, van la partida que trajo la entrada, las destrezas y los contadores
//     de la sesión del día, para poder seguir después de recargar.
//   · El pase vale para todos los juegos, pero la partida que trae la entrada es la de un solo juego y no hay
//     petición para leer a mitad de sesión: al pasar a otro juego se propone el mismo usuario y se pide la contraseña.
//   · Si el juego no dice el estado de una destreza, se calcula: menos de 10 intentos «aprendiendo»; 90 % o más
//     «dominada»; 70 % o más «le-sale». El nivel sale del estado (0 a 3).
//   · Además de las claves del diseño hay cuatro más: cuaderno-avisos, cuaderno-apartado, cuaderno-turno y
//     cuaderno-reloj. Y «cuaderno-pendientes» no es una clave sino una familia: una por usuario y una por elemento,
//     para que dos pestañas que apuntan a la vez no se pisen (pasaba en un navegador de verdad).
//   · Quien está dentro deja un latido cada medio minuto. Lo suyo lo sube su propia pestaña; las demás solo suben,
//     con el resguardo, lo de quien lleva dos minutos y medio sin dar señales o ha salido.
//   · Las parejas no están (el diseño las deja para Matemópolis y el programa de la hoja todavía las rechaza).

export const VERSION = 3;

const JUEGOS = ["matemopolis", "lalupa", "multiplicopolis", "pabellon", "verbopolis"];
const AREA_DE_JUEGO = { matemopolis: "MAT", lalupa: "LCL", multiplicopolis: "MAT", pabellon: "EFI", verbopolis: "LCL" };
const AREAS = ["CMN", "EAR", "EFI", "VCE", "LCL", "LEX", "MAT"];
const TIPOS = ["nota", "destreza", "sesion", "evidencia", "partida"];
const CLASES_DE_NOTA = ["caso", "encargo", "academia", "examen", "evaluacion", "aventura", "reto", "mision", "practica", "inicial", "propuesta"];
const ESTADOS_DE_DESTREZA = ["sin-datos", "aprendiendo", "le-sale", "dominada", "por-repasar"];
const HUECOS = ["principal", "casa"];

// Las claves que usa la biblioteca en la memoria del navegador. Todas empiezan por «cuaderno-».
const K = {
  conexion: "cuaderno-conexion",      // la puerta, las clases, el libro, el fin de curso y, en el aula, la credencial
  clase: "cuaderno-clase",            // la lista de usuarios de cada clase conectada
  pendientes: "cuaderno-pendientes",  // lo que falta por subir: «cuaderno-pendientes:<usuario>» (su ficha, con el resguardo) y «…:<usuario>:<elemento>»
  enlaces: "cuaderno-enlaces",        // qué perfil antiguo ha pedido cada usuario y cuáles ha aceptado el maestro
  avisos: "cuaderno-avisos",          // lo que el maestro tiene que ver en la zona del maestro
  apartado: "cuaderno-apartado",      // pendientes de otro libro (otro curso, o el de prueba): no se suben nunca
  turno: "cuaderno-turno",            // quién envía, cuando el navegador no tiene cerrojo entre pestañas
  reloj: "cuaderno-reloj",            // cuánto se equivoca el reloj del dispositivo respecto al de Google
  sesion: "cuaderno-sesion",          // (memoria de la pestaña) el pase y lo que trajo la entrada
};

const TIEMPOS = {
  respuesta: 45000,        // más de 45 segundos sin respuesta es «no confirmado»
  ritmo: 120,              // segundos entre dos envíos durante el juego, si la puerta no dice otra cosa
  atraso: 20,              // segundos entre dos paquetes cuando hay atraso
  sinTocar: 10 * 60000,    // en el aula, la sesión se cierra sola a los diez minutos sin tocar nada
  vigilar: 30000,          // cada cuánto se mira si hay que cerrar la sesión, y cada cuánto deja su latido quien está dentro
  latido: 150000,          // sin latido en este tiempo, las otras pestañas dan por hecho que ese alumno ya no está
  salir: 10000,            // lo más que espera «Salir» al último envío
  sinRed: [15, 30, 60, 120, 240, 300],   // segundos de espera cuando no hay red
  ocupado: [5, 15],        // primera espera, al azar entre estos segundos, cuando la hoja está ocupada; luego se dobla
  maximo: 300,             // ninguna espera pasa de cinco minutos
};
const TOPES = { elementos: 40, envio: 900000, baliza: 60000, sobre: 20, avisos: 30, titulo: 60, diasSinVenir: 21 };

const FORMA_ID = /^[A-Za-z0-9][A-Za-z0-9._-]{3,59}$/;
const FORMA_USUARIO = /^[a-z]{3,10}-[a-z0-9]{1,9}$/;
const FORMA_AULA = /^[A-Z0-9]{1,8}-[a-z0-9]{4}$/;
const FORMA_CORTA = /^[A-Za-z0-9][A-Za-z0-9_-]{0,39}$/;
const FORMA_PERMISO = /^[A-Za-z0-9_.-]{20,600}$/;
const FORMA_CREDENCIAL = /^[A-Za-z0-9_-]{8,200}$/;
const FORMA_LIBRO = /^[A-Za-z0-9_-]{3,40}$/;
const FORMA_DIA = /^\d{4}-\d{2}-\d{2}$/;

const MENSAJES = {
  "sin-conexion": "Hoy no hay conexión con el cuaderno. Puedes jugar sin cuaderno.",
  "sin-cuaderno": "Este dispositivo no está conectado al cuaderno.",
  clave: "Esa contraseña no es. Mírala despacio en tu tarjeta y prueba otra vez.",
  bloqueado: "Demasiados intentos. Pídele ayuda a tu maestro.",
  ocupado: "El cuaderno está muy ocupado ahora mismo. Prueba otra vez dentro de un momento.",
  aula: "Esta clase no está en el cuaderno. Avisa a tu maestro.",
  cerrado: "El curso está cerrado.",
  programa: "Hay que actualizar el programa de la hoja.",
};

/* ── La escala común: la misma que usa el programa de la hoja ───── */
// Aciertos entre intentos, por diez, con un decimal y nunca menos de 1.
export function nota(aciertos, intentos) {
  return Math.min(10, Math.max(1, Math.round(aciertos * 100 / Math.max(1, intentos)) / 10));
}
// La nota entera que pide Séneca: los medios suben (4,5 → 5).
export function notaEntera(n) { return Math.min(10, Math.max(1, Math.floor(Math.round(n * 10) / 10 + 0.5))); }
// IN del 1 al 4, SU el 5, BI el 6, NT el 7 y el 8, SB el 9 y el 10 (siempre desde la nota entera).
export function calificacion(n) {
  const e = notaEntera(n);
  return e < 5 ? "IN" : e === 5 ? "SU" : e === 6 ? "BI" : e < 9 ? "NT" : "SB";
}
// El código único de un criterio: área, curso, competencia y número. («LCL», 5, «5.1») → «LCL.5.5.1».
// Si ya llega entero («LCL.5.5.1») se devuelve tal cual. Si no tiene forma de criterio, «».
export function codigoDeCriterio(area, curso, criterio) {
  const c = String(criterio === undefined || criterio === null ? "" : criterio).trim();
  if (/^[A-Z]{3}\.[1-6]\.\d{1,2}\.\d{1,2}$/.test(c)) return c;
  if (!/^\d{1,2}\.\d{1,2}$/.test(c) || AREAS.indexOf(area) < 0 || !/^[1-6]$/.test(String(curso))) return "";
  return area + "." + curso + "." + c;
}
// «lince-27» se lee «Lince 27». Solo se pinta lo que tiene forma de usuario.
export function nombreDeUsuario(usuario) {
  if (typeof usuario !== "string" || !FORMA_USUARIO.test(usuario)) return "";
  const [animal, cola] = usuario.split("-");
  return animal.charAt(0).toUpperCase() + animal.slice(1) + " " + cola.toUpperCase();
}
// «5B-k7m2» se lee «5B»: la cola al azar no le dice nada a nadie.
export function grupoDeAula(aula) { return typeof aula === "string" && FORMA_AULA.test(aula) ? aula.split("-")[0] : ""; }

/* ── Fechas: el día y la hora de la España peninsular, igual que en la hoja ── */
function ultimoDomingo(anio, mes) {
  const fin = new Date(Date.UTC(anio, mes + 1, 0));
  return Date.UTC(anio, mes, fin.getUTCDate() - fin.getUTCDay(), 1);
}
function desfaseDeEspana(ms) {
  const anio = new Date(ms).getUTCFullYear();
  return ms >= ultimoDomingo(anio, 2) && ms < ultimoDomingo(anio, 9) ? 7200000 : 3600000;
}
const dos = n => (n < 10 ? "0" + n : "" + n);
export function diaDe(ms) {
  const d = new Date(ms + desfaseDeEspana(ms));
  return d.getUTCFullYear() + "-" + dos(d.getUTCMonth() + 1) + "-" + dos(d.getUTCDate());
}
const isoDe = ms => new Date(ms).toISOString().slice(0, 19) + "Z";
function comienzoDeManana(ms) {
  const d = new Date(ms + desfaseDeEspana(ms));
  const medianoche = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
  return medianoche - desfaseDeEspana(medianoche - 3600000);
}
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
// «ayer a las 17:02», «hoy a las 9:41», «el 11 de enero»… Lo de casa llega solo con el día, y se dice sin hora.
export function textoDeCuando(actualizado, ahora) {
  if (typeof actualizado !== "string" || !actualizado) return "";
  const soloDia = FORMA_DIA.test(actualizado);
  const ms = soloDia ? NaN : Date.parse(actualizado);
  if (!soloDia && isNaN(ms)) return "";
  const dia = soloDia ? actualizado : diaDe(ms), hoy = diaDe(ahora), ayer = diaDe(Date.parse(hoy + "T12:00:00Z") - 86400000);
  let texto = dia === hoy ? "hoy" : dia === ayer ? "ayer" : "el " + Number(dia.slice(8)) + " de " + (MESES[Number(dia.slice(5, 7)) - 1] || "");
  if (!soloDia) {
    const d = new Date(ms + desfaseDeEspana(ms)), h = d.getUTCHours();
    texto += (h === 1 ? " a la " : " a las ") + h + ":" + dos(d.getUTCMinutes());
  }
  return texto;
}

/* ── Piezas pequeñas ────────────────────────────────────────────── */
const esObjeto = v => !!v && typeof v === "object" && !Array.isArray(v);
const esEntero = (v, min, max) => typeof v === "number" && isFinite(v) && Math.floor(v) === v && v >= min && v <= max;
const copia = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
function bytesDe(texto) {
  let n = 0;
  for (let i = 0; i < texto.length; i++) {
    const c = texto.charCodeAt(i);
    n += c < 0x80 ? 1 : c < 0x800 ? 2 : c >= 0xd800 && c <= 0xdbff ? (i++, 4) : 3;
  }
  return n;
}
// Una marca corta de un texto, para saber si una partida es la misma que la última que se envió.
function marcaDe(texto) {
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) { h ^= texto.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36) + "-" + texto.length;
}
// Un título o un nombre de destreza: una línea, 60 letras como mucho.
function textoCorto(v) {
  return String(v === undefined || v === null ? "" : v).replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ").trim().slice(0, TOPES.titulo);
}
function puertaValida(direccion) {
  try {
    const u = new URL(direccion);
    const local = u.protocol === "http:" && /^(localhost|127\.0\.0\.1)$/.test(u.hostname);   // solo para el servidor de pruebas
    return (u.protocol === "https:" || local) && !u.username && !u.password && !u.hash && direccion.length <= 300;
  } catch (x) { return false; }
}
// Las últimas letras de la puerta: lo que se enseña al conectar y va impreso en las tarjetas.
export function finalDeLaPuerta(puerta) { return String(puerta || "").replace(/\/(exec|dev)$/, "").slice(-3); }

// Lee la conexión que va en un enlace, detrás de la almohadilla. null si el enlace no habla del cuaderno.
export function leerEnlace(almohadilla) {
  const texto = String(almohadilla || "").replace(/^#/, "");
  if (!/(^|&)cuaderno=/.test(texto)) return null;
  const p = {};
  texto.split("&").forEach(par => {
    const i = par.indexOf("=");
    if (i > 0) { try { p[par.slice(0, i)] = decodeURIComponent(par.slice(i + 1)); } catch (x) { p[par.slice(0, i)] = "\u0000"; } }
  });
  const vale = p.cuaderno === String(VERSION) && puertaValida(p.puerta) && FORMA_AULA.test(p.aula || "") &&
    (p.credencial === undefined || FORMA_CREDENCIAL.test(p.credencial));
  return vale ? { vale: true, puerta: p.puerta, aula: p.aula, credencial: p.credencial || "" } : { vale: false };
}

function entornoDelNavegador() {
  const g = globalThis, seguro = f => { try { return f(); } catch (x) { return null; } };
  return {
    memoria: seguro(() => g.localStorage),
    memoriaDePestana: seguro(() => g.sessionStorage),
    pedir: (direccion, opciones) => g.fetch(direccion, opciones),
    ahora: () => Date.now(),
    despues: (funcion, ms) => g.setTimeout(funcion, ms),
    cancelar: id => g.clearTimeout(id),
    aleatorio: () => Math.random(),
    azar: n => g.crypto.getRandomValues(new Uint8Array(n)),
    cerrojos: seguro(() => g.navigator.locks),
    baliza: (direccion, texto) => {
      if (g.navigator && typeof g.navigator.sendBeacon === "function") return g.navigator.sendBeacon(direccion, texto);
      g.fetch(direccion, { method: "POST", body: texto, keepalive: true, credentials: "omit", headers: { "Content-Type": "text/plain;charset=utf-8" } }).catch(() => {});
      return true;
    },
    ventana: g.window || null,
    documento: g.document || null,
    ubicacion: g.location || null,
    historial: g.history || null,
  };
}

/* ════════════════════════════════════════════════════════════════
   crearCuaderno
   ════════════════════════════════════════════════════════════════ */
export function crearCuaderno(opciones = {}) {
  const juego = String(opciones.juego || "");
  if (!FORMA_CORTA.test(juego)) throw new Error("crearCuaderno: falta «juego» (por ejemplo, \"lalupa\").");
  const area = opciones.area || AREA_DE_JUEGO[juego] || "";
  if (AREAS.indexOf(area) < 0) throw new Error("crearCuaderno: «area» tiene que ser una sigla del currículo (" + AREAS.join(", ") + ").");
  const delJuego = {
    partida: typeof opciones.partida === "function" ? opciones.partida : null,   // monta lo que sube, campo a campo
    juntar: typeof opciones.juntar === "function" ? opciones.juntar : null,      // une dos partidas, si el juego sabe
    recibir: typeof opciones.recibir === "function" ? opciones.recibir : null,   // carga una partida que llega a mitad de sesión
    olvidar: typeof opciones.olvidar === "function" ? opciones.olvidar : null,   // borra lo que el juego guarda de un usuario
  };
  const e = Object.assign(entornoDelNavegador(), opciones.entorno || {});
  const prefijosDeJuegos = JUEGOS.map(j => j + "-").concat(juego + "-", opciones.prefijos || []);
  const idDePestana = idAlAzar(8);

  let sesion = null;            // la sesión abierta en esta pestaña (con el pase), o null
  let porConfirmar = null;      // un pase vivo encontrado al abrir: falta la respuesta a «¿Eres Lince 27?»
  let sugerido = "";            // quien estaba dentro en otro juego de esta misma pestaña
  let enlace = null;            // la conexión que trae el enlace con el que se ha abierto la página
  let enCurso = null;           // el envío que está en marcha, si lo hay
  let temporizador = null, vigilante = null;
  let ultimoEnvio = -Infinity;  // cuándo contestó la hoja al último envío de esta pestaña
  let ultimoCierre = -Infinity; // cuándo salió el último envío de cierre
  let reintento = { hasta: 0, fallosDeRed: 0, vecesOcupado: 0 };
  let parado = null;            // un error que no se arregla reintentando: { error, mensaje }
  let maximoPorEnvio = TOPES.elementos;
  let prisa = false;            // quedó algo fuera del último paquete, o hubo que juntar partidas: no se espera el ritmo
  const vivas = new Set();      // huecos cuya partida ha cambiado en esta página: solo de esos se le pregunta al juego
  let lleno = false;            // la memoria del navegador no admite más
  let esperaDeLatido = 0;       // milisegundos hasta que se pueda subir lo de quien parece seguir dentro en otra pestaña
  let tocado = e.ahora();       // la última vez que alguien tocó algo
  const sombra = new Map();     // lo que no se ha podido escribir en la memoria del navegador: no se pierde mientras la página siga abierta
  const oyentes = new Set(), alSalirOyentes = new Set();

  /* ── La memoria del navegador ─────────────────────────────────── */
  function idAlAzar(largo) {
    const letras = "abcdefghjkmnpqrstuvwxyz23456789";
    let s = "";
    try { const b = e.azar(largo); for (let i = 0; i < largo; i++) s += letras[b[i] % letras.length]; }
    catch (x) { for (let i = 0; i < largo; i++) s += letras[Math.floor(e.aleatorio() * letras.length)]; }
    return s;
  }
  function leer(clave, porDefecto) {
    try {
      const texto = sombra.has(clave) ? sombra.get(clave) : e.memoria.getItem(clave);
      const v = texto ? JSON.parse(texto) : null;
      return v === null || v === undefined ? porDefecto : v;
    } catch (x) { return porDefecto; }
  }
  function escribir(clave, valor) { return escribirTexto(clave, JSON.stringify(valor)); }
  function escribirTexto(clave, texto) {
    for (let intento = 0; intento < 2; intento++) {
      try {
        e.memoria.setItem(clave, texto);
        sombra.delete(clave);
        if (lleno && !sombra.size) lleno = false;
        return true;
      } catch (x) { if (intento === 0) hacerSitio(); }
    }
    // No cabe. No se borra en silencio nada sin enviar: se conserva aquí y la marca lo dice en rojo.
    sombra.set(clave, texto);
    if (!lleno) { lleno = true; apuntarAviso("memoria", "La memoria del navegador está llena. Lo pendiente se conserva mientras esta página siga abierta."); }
    return false;
  }
  function quitar(clave) {
    sombra.delete(clave);
    if (lleno && !sombra.size) lleno = false;
    try { e.memoria.removeItem(clave); } catch (x) { /* nada */ }
  }
  function modificar(clave, porDefecto, cambio) {
    const v = leer(clave, porDefecto), r = cambio(v);
    if (v !== null && v !== undefined) escribir(clave, v);   // lo que no existía y sigue sin existir no se escribe
    return r;
  }
  // LA LISTA DE PENDIENTES no es una sola clave: hay una por usuario (su ficha: aula, resguardo, latido) y otra
  // por cada elemento. Así dos pestañas que apuntan a la vez no se pisan: cada una escribe solo las claves que toca.
  function leerPendientes() {
    const prefijo = K.pendientes + ":", pend = {};
    const claves = clavesConPrefijo(e.memoria, [prefijo]);
    sombra.forEach((_, clave) => { if (clave.indexOf(prefijo) === 0 && claves.indexOf(clave) < 0) claves.push(clave); });
    claves.forEach(clave => {
      const resto = clave.slice(prefijo.length), corte = resto.indexOf(":"), usuario = corte < 0 ? resto : resto.slice(0, corte);
      const v = leer(clave, null);
      if (!FORMA_USUARIO.test(usuario) || !esObjeto(v)) return;
      const u = pend[usuario] = pend[usuario] || { items: [] };
      if (corte < 0) Object.assign(u, v, { items: u.items }); else if (typeof v.k === "string") u.items.push(v);
    });
    Object.keys(pend).forEach(usuario => pend[usuario].items.sort((a, b) => (a.t || 0) - (b.t || 0) || (a.k < b.k ? -1 : 1)));
    return pend;
  }
  function clavesDePendientes(pend) {
    const mapa = new Map();
    Object.keys(pend).forEach(usuario => {
      const { items, ...ficha } = pend[usuario];
      mapa.set(K.pendientes + ":" + usuario, JSON.stringify(ficha));
      (items || []).forEach(it => mapa.set(K.pendientes + ":" + usuario + ":" + it.k, JSON.stringify(it)));
    });
    return mapa;
  }
  function cambiarPendientes(cambio) {
    const pend = leerPendientes(), antes = clavesDePendientes(pend), r = cambio(pend), despues = clavesDePendientes(pend);
    antes.forEach((_, clave) => { if (!despues.has(clave)) quitar(clave); });
    despues.forEach((texto, clave) => { if (antes.get(clave) !== texto) escribirTexto(clave, texto); });
    return r;
  }
  function quitarPendientes() { clavesConPrefijo(e.memoria, [K.pendientes + ":"]).concat([...sombra.keys()].filter(k => k.indexOf(K.pendientes + ":") === 0)).forEach(quitar); }
  function leerDePestana() { try { const t = e.memoriaDePestana.getItem(K.sesion); return t ? JSON.parse(t) : null; } catch (x) { return null; } }
  function guardarSesion() {
    try { if (sesion) e.memoriaDePestana.setItem(K.sesion, JSON.stringify(sesion)); else e.memoriaDePestana.removeItem(K.sesion); }
    catch (x) { /* la memoria de la pestaña puede fallar: la sesión sigue en esta página */ }
  }
  // Si la memoria se llena: se borra lo ya confirmado de quienes llevan semanas sin entrar. Nunca algo sin enviar.
  function hacerSitio() {
    try {
      const pend = leerPendientes(), clases = JSON.parse(e.memoria.getItem(K.clase) || "{}");
      const limite = diaDe(ahoraDeGoogle() - TOPES.diasSinVenir * 86400000);
      Object.keys(clases).forEach(aula => {
        const vistos = clases[aula].vistos || {};
        Object.keys(vistos).forEach(usuario => {
          const u = pend[usuario];
          if (vistos[usuario] < limite && !(u && u.items.length) && !(sesion && sesion.usuario === usuario)) {
            olvidarEnElJuego(usuario);
            delete vistos[usuario];
            e.memoria.removeItem(K.pendientes + ":" + usuario);
          }
        });
      });
      e.memoria.setItem(K.clase, JSON.stringify(clases));
    } catch (x) { /* si ni esto cabe, queda la sombra */ }
  }
  function olvidarEnElJuego(usuario) {
    if (!delJuego.olvidar) return;
    try { delJuego.olvidar(usuario); } catch (x) { console.error("[cuaderno] la función «olvidar» del juego ha fallado", x); }
  }

  /* ── Avisos para la zona del maestro ──────────────────────────── */
  function apuntarAviso(tipo, texto, usuario) {
    try {
      const lista = leer(K.avisos, []), ultimo = lista[lista.length - 1], dia = diaDe(ahoraDeGoogle());
      if (ultimo && ultimo.tipo === tipo && ultimo.texto === texto && ultimo.usuario === (usuario || "") && ultimo.dia === dia) ultimo.veces++;
      else lista.push({ dia, tipo, texto, usuario: usuario || "", juego, veces: 1 });
      // Se escribe directamente: si la memoria está llena, un aviso no puede provocar otro.
      e.memoria.setItem(K.avisos, JSON.stringify(lista.slice(-TOPES.avisos)));
    } catch (x) { /* un aviso que no cabe no es motivo para fallar */ }
  }

  /* ── La conexión y el reloj ───────────────────────────────────── */
  function conexion() {
    const c = e.memoria ? leer(K.conexion, null) : null;
    return esObjeto(c) && puertaValida(c.puerta) && Array.isArray(c.clases) && c.clases.length ? c : null;
  }
  function conectado() { return !!conexion(); }
  // Las horas las pone Google: con la hora de cada respuesta se sabe cuánto se equivoca el reloj del dispositivo.
  function desfaseDelReloj() { const r = e.memoria ? leer(K.reloj, null) : null; return (r && Number(r.desfase)) || 0; }
  function ahoraDeGoogle() { return e.ahora() + desfaseDelReloj(); }
  function ajustarReloj(hora, salio, llego) {
    const ms = typeof hora === "string" && hora.length <= 40 ? Date.parse(hora) : NaN;
    if (isNaN(ms)) return;
    // Va en su propia clave: cambia con cada respuesta, y así no se reescribe la conexión cada vez.
    if (conectado()) escribir(K.reloj, { desfase: Math.round(ms - (salio + llego) / 2) });
  }
  function hoy() { return diaDe(ahoraDeGoogle()); }

  /* ── Hablar con la puerta ─────────────────────────────────────── */
  // Un envío de texto plano, sin cabeceras propias, leyendo la respuesta. Devuelve el objeto de la respuesta, o
  // null si no hay respuesta que se entienda (sin red, página de error, más de 45 segundos): eso es «no confirmado».
  async function pedir(cuerpo) {
    const direccion = (conexion() || {}).puerta;
    if (!direccion) return null;
    const control = typeof AbortController === "function" ? new AbortController() : null;
    const tope = e.despues(() => { if (control) control.abort(); }, TIEMPOS.respuesta);
    const salio = e.ahora();
    try {
      const respuesta = await e.pedir(direccion, {
        method: "POST", body: JSON.stringify(cuerpo), headers: { "Content-Type": "text/plain;charset=utf-8" },
        redirect: "follow", cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer", signal: control ? control.signal : undefined,
      });
      const r = JSON.parse(await respuesta.text());
      if (!esObjeto(r) || typeof r.ok !== "boolean") return null;
      ajustarReloj(r.hora, salio, e.ahora());
      return r;
    } catch (x) { return null; }
    finally { e.cancelar(tope); }
  }
  const sinRespuesta = () => ({ ok: false, error: "sin-conexion", mensaje: MENSAJES["sin-conexion"] });
  function falloDe(r) {
    const error = typeof r.error === "string" && FORMA_CORTA.test(r.error) ? r.error : "interno";
    const out = { ok: false, error, mensaje: MENSAJES[error] || (typeof r.mensaje === "string" ? r.mensaje.slice(0, 200) : "") || "El cuaderno no ha podido atender la petición." };
    if (typeof r.espera === "number" && r.espera > 0) out.espera = Math.min(86400, Math.ceil(r.espera));
    return out;
  }

  /* ── El enlace con el que se ha abierto la página ─────────────── */
  function mirarEnlace() {
    const visto = e.ubicacion ? leerEnlace(e.ubicacion.hash) : null;
    if (!visto) return;
    if (!visto.vale) { enlace = { tipo: "malo" }; return; }
    const c = conexion();
    const datos = { aula: visto.aula, grupo: grupoDeAula(visto.aula), puerta: visto.puerta, credencial: visto.credencial };
    if (!c) enlace = Object.assign(datos, { tipo: "nueva" });
    // La primera conexión manda: un enlace con otra puerta no la cambia. Solo se cambia desde la zona del maestro.
    else if (c.puerta !== visto.puerta) enlace = Object.assign(datos, { tipo: "otra-puerta" });
    else if (!c.clases.some(x => x.aula === visto.aula)) enlace = Object.assign(datos, { tipo: "clase" });
    else if (visto.credencial && visto.credencial !== c.credencial) enlace = Object.assign(datos, { tipo: "credencial" });
    else limpiarDireccion();   // el enlace no cambia nada: este dispositivo ya estaba conectado así
  }
  // Quita la conexión de la barra de direcciones, para que la credencial no se quede a la vista.
  function limpiarDireccion() {
    try {
      if (e.historial && e.ubicacion && typeof e.historial.replaceState === "function") e.historial.replaceState(null, "", e.ubicacion.pathname + (e.ubicacion.search || ""));
      else if (e.ubicacion) e.ubicacion.hash = "";
    } catch (x) { /* nada */ }
  }
  function enlacePendiente() {
    if (!enlace) return null;
    return {
      tipo: enlace.tipo, aula: enlace.aula || "", grupo: enlace.grupo || "", delAula: !!enlace.credencial,
      finalDeLaPuerta: enlace.puerta ? finalDeLaPuerta(enlace.puerta) : "",
      finalDeLaPuertaActual: enlace.tipo === "otra-puerta" ? finalDeLaPuerta((conexion() || {}).puerta) : "",
      sePuedeAceptar: enlace.tipo === "nueva" || enlace.tipo === "clase" || enlace.tipo === "credencial",
    };
  }
  async function aceptarEnlace() {
    const p = enlace;
    if (!p || !(p.tipo === "nueva" || p.tipo === "clase" || p.tipo === "credencial")) return { ok: false };
    const c = conexion() || { v: VERSION, puerta: p.puerta, libro: "", fin: "", credencial: "", clases: [] };
    if (!c.clases.some(x => x.aula === p.aula)) c.clases.push({ aula: p.aula });
    if (p.credencial) c.credencial = p.credencial;
    escribir(K.conexion, c);
    enlace = null;
    limpiarDireccion();
    const saludo = await probarConexion();
    avisar();
    programar(1000);
    return { ok: true, conexion: saludo.ok, mensaje: saludo.ok ? "" : saludo.mensaje };
  }
  function rechazarEnlace() { enlace = null; limpiarDireccion(); avisar(); }

  // «Probar conexión»: saluda a la puerta y apunta de qué libro es y cuándo acaba el curso.
  async function probarConexion() {
    if (!conectado()) return { ok: false, error: "sin-cuaderno", mensaje: MENSAJES["sin-cuaderno"] };
    const r = await pedir({ v: VERSION, accion: "hola" });
    if (!r) return sinRespuesta();
    if (!r.ok) return tratarErrorGeneral(r) || falloDe(r);
    if (r.abierto === false) { borrarLoDelCuaderno("cerrado"); return { ok: false, error: "cerrado", mensaje: MENSAJES.cerrado }; }
    apuntarLibro(r.libro, r.fin, r.tipos);
    if (Array.isArray(r.juegos) && r.juegos.indexOf(juego) < 0) apuntarAviso("programa", "El programa de la hoja no conoce este juego. " + MENSAJES.programa);
    return { ok: true, libro: (conexion() || {}).libro || "", fin: (conexion() || {}).fin || "", tipos: tiposConocidos() };
  }
  // Si la puerta dice un libro distinto del guardado (otro curso, o el de prueba), lo viejo se aparta sin subirlo.
  function apuntarLibro(libro, fin, tipos) {
    if (typeof libro !== "string" || !FORMA_LIBRO.test(libro)) return;
    const c = conexion();
    if (!c) return;
    if (c.libro && c.libro !== libro) {
      const pend = leerPendientes();
      const conAlgo = Object.keys(pend).filter(u => pend[u].items && pend[u].items.length);
      if (conAlgo.length) {
        const apartado = {};
        conAlgo.forEach(u => { apartado[u] = { aula: pend[u].aula, items: pend[u].items }; });   // sin los resguardos, que ya no valen
        modificar(K.apartado, [], lista => { lista.push({ libro: c.libro, dia: hoy(), pendientes: apartado }); });
        apuntarAviso("libro", "Este dispositivo tenía cosas sin subir de otro cuaderno (otro curso, o el de prueba). Se han apartado y no se suben.");
      }
      Object.keys(leer(K.clase, {})).forEach(aula => (leer(K.clase, {})[aula].usuarios || []).forEach(x => olvidarEnElJuego(x.usuario)));
      quitarPendientes(); quitar(K.clase); quitar(K.enlaces);
      if (sesion || porConfirmar) { sesion = null; porConfirmar = null; guardarSesion(); }
    }
    modificar(K.conexion, null, x => {
      if (!x) return;
      x.libro = libro;
      if (typeof fin === "string" && FORMA_DIA.test(fin)) x.fin = fin;
      if (Array.isArray(tipos)) x.tipos = tipos.filter(t => typeof t === "string" && FORMA_CORTA.test(t)).slice(0, 30);
    });
  }
  function tiposConocidos() { const c = conexion(); return c && Array.isArray(c.tipos) && c.tipos.length ? c.tipos : TIPOS; }

  // Errores que significan lo mismo en cualquier petición. Devuelve el fallo ya tratado, o null si no era de estos.
  function tratarErrorGeneral(r) {
    if (r.error === "cerrado") { borrarLoDelCuaderno("cerrado"); return { ok: false, error: "cerrado", mensaje: MENSAJES.cerrado }; }
    if (r.error === "version") { apuntarAviso("programa", "El juego y el programa de la hoja no hablan la misma versión. " + MENSAJES.programa); return falloDe(r); }
    return null;
  }

  // Pasado el fin de curso, o si la puerta dice «cerrado»: se borra del dispositivo todo lo del cuaderno.
  function borrarLoDelCuaderno(motivo) {
    const clases = leer(K.clase, {}), pend = leerPendientes(), usuarios = new Set(Object.keys(pend));
    Object.keys(clases).forEach(aula => (clases[aula].usuarios || []).forEach(x => usuarios.add(x.usuario)));
    usuarios.forEach(olvidarEnElJuego);
    const habia = sesion;
    sesion = null; porConfirmar = null; enlace = null;
    guardarSesion();
    clavesConPrefijo(e.memoria, ["cuaderno-"]).forEach(quitar);
    pararTemporizadores();
    if (habia) alSalirOyentes.forEach(f => llamar(f, { motivo, usuario: habia.usuario }));
    avisar();
  }
  function clavesConPrefijo(almacen, prefijos) {
    const out = [];
    try { for (let i = 0; i < almacen.length; i++) { const k = almacen.key(i); if (k && prefijos.some(p => k.indexOf(p) === 0)) out.push(k); } } catch (x) { /* nada */ }
    return out;
  }
  function llamar(funcion, dato) { try { funcion(dato); } catch (x) { console.error("[cuaderno] ha fallado una función del juego", x); } }

  /* ── La lista de la clase ─────────────────────────────────────── */
  function clases() { const c = conexion(); return c ? c.clases.map(x => ({ aula: x.aula, grupo: grupoDeAula(x.aula), curso: x.curso || "" })) : []; }
  function limpiarUsuarios(lista) {
    // Lo que contesta la puerta no es de fiar: solo pasa lo que tiene forma de usuario, y la figura como número.
    return (Array.isArray(lista) ? lista : []).filter(u => esObjeto(u) && typeof u.usuario === "string" && FORMA_USUARIO.test(u.usuario)).slice(0, 60)
      .map(u => ({ usuario: u.usuario, nombre: nombreDeUsuario(u.usuario), figura: esEntero(u.figura, 0, 99) ? u.figura : 0 }));
  }
  function listaGuardada(aula) {
    const g = leer(K.clase, {})[aula];
    return g ? { ok: true, aula, grupo: grupoDeAula(aula), curso: g.curso || "", usuarios: limpiarUsuarios(g.usuarios), deMemoria: true } : null;
  }
  async function lista(pedido = {}) {
    const c = conexion();
    if (!c) return { ok: false, error: "sin-cuaderno", mensaje: MENSAJES["sin-cuaderno"] };
    const aula = pedido.aula || c.clases[0].aula;
    if (!c.clases.some(x => x.aula === aula)) return { ok: false, error: "aula", mensaje: MENSAJES.aula };
    const r = await pedir({ v: VERSION, accion: "lista", aula });
    if (!r) {   // sin red: vale la lista que ya se conocía, para que se vea quién es quién
      const guardada = listaGuardada(aula);
      return guardada ? Object.assign(guardada, { sinConexion: true, mensaje: MENSAJES["sin-conexion"] }) : sinRespuesta();
    }
    if (!r.ok) return tratarErrorGeneral(r) || falloDe(r);
    const usuarios = limpiarUsuarios(r.usuarios), curso = /^[1-6]$/.test(String(r.curso)) ? String(r.curso) : "";
    // Quien ya no está en la lista de la clase: se borra del dispositivo lo que quedara de él.
    const antes = (leer(K.clase, {})[aula] || {}).usuarios || [];
    const fuera = antes.map(u => u.usuario).filter(u => !usuarios.some(x => x.usuario === u));
    if (fuera.length) {
      cambiarPendientes(pend => { fuera.forEach(u => { delete pend[u]; }); });
      fuera.forEach(olvidarEnElJuego);
    }
    modificar(K.clase, {}, todas => {
      const vistos = (todas[aula] && todas[aula].vistos) || {};
      fuera.forEach(u => { delete vistos[u]; });
      todas[aula] = { curso, usuarios: usuarios.map(u => ({ usuario: u.usuario, figura: u.figura })), vistos };
    });
    modificar(K.conexion, null, x => { if (x) x.clases.forEach(cl => { if (cl.aula === aula) cl.curso = curso; }); });
    avisar();
    return { ok: true, aula, grupo: grupoDeAula(aula), curso, usuarios, deMemoria: false };
  }

  /* ── Entrar ───────────────────────────────────────────────────── */
  async function entrar(pedido = {}) {
    const c = conexion();
    if (!c) return { ok: false, error: "sin-cuaderno", mensaje: MENSAJES["sin-cuaderno"] };
    const usuario = String(pedido.usuario || "").trim().toLowerCase();
    // La contraseña es siempre una palabra en minúsculas y dos cifras: las mayúsculas puestas sin querer no cuentan.
    const clave = String(pedido.clave === undefined || pedido.clave === null ? "" : pedido.clave).trim().toLowerCase();
    if (!FORMA_USUARIO.test(usuario) || !clave || clave.length > 40) return { ok: false, error: "clave", mensaje: MENSAJES.clave };
    const guardadas = leer(K.clase, {});
    const aula = pedido.aula || (c.clases.find(x => ((guardadas[x.aula] || {}).usuarios || []).some(u => u.usuario === usuario)) || c.clases[0]).aula;
    if (!c.clases.some(x => x.aula === aula)) return { ok: false, error: "aula", mensaje: MENSAJES.aula };
    if (sesion) await salir({ motivo: "otro-entra" });
    if (porConfirmar) soltarSesionGuardada("otro-entra");
    const cuerpo = { v: VERSION, accion: "entrar", juego, aula, usuario, clave };
    if (c.credencial) cuerpo.credencial = c.credencial;
    const r = await pedir(cuerpo);
    if (!r) return sinRespuesta();
    if (!r.ok) return tratarErrorGeneral(r) || falloDe(r);
    // La respuesta tiene que tener la forma esperada y hablar de quien ha entrado; si no, no se da por buena.
    const caduca = typeof r.caduca === "string" ? Date.parse(r.caduca) : NaN;
    if (r.usuario !== usuario || r.aula !== aula || typeof r.pase !== "string" || !FORMA_PERMISO.test(r.pase) ||
      typeof r.resguardo !== "string" || !FORMA_PERMISO.test(r.resguardo) || isNaN(caduca)) return sinRespuesta();
    apuntarLibro(r.libro, undefined, r.tipos);
    const nueva = {
      v: VERSION, juego, usuario, aula, pase: r.pase, caduca,
      curso: /^[1-6]$/.test(String(r.curso)) ? String(r.curso) : "",
      donde: r.donde === "aula" ? "aula" : "casa", de_casa: r.de_casa === "todo" ? "todo" : "progreso",
      estado: r.estado === "pantalla" ? "pantalla" : "activo",
      trimestre: esEntero(r.trimestre, 1, 3) ? r.trimestre : null, resguardo: r.resguardo,
      libro: (conexion() || {}).libro || "", ritmo: esEntero(Math.round(Number(r.ritmo)), 20, 3600) ? Math.round(Number(r.ritmo)) : TIEMPOS.ritmo,
      entrada: idAlAzar(4), contadores: null, partidas: {}, bases: {}, ultima: "", destrezas: limpiarDestrezas(r.destrezas),
    };
    const deLaHoja = {};
    (Array.isArray(r.partidas) ? r.partidas : []).forEach(p => {
      if (esObjeto(p) && HUECOS.indexOf(p.hueco) >= 0 && esObjeto(p.datos) && typeof p.guardado === "string" && FORMA_ID.test(p.guardado)) {
        deLaHoja[p.hueco] = { guardado: p.guardado, avance: esEntero(p.avance, 0, 1e9) ? p.avance : 0, actualizado: typeof p.actualizado === "string" ? p.actualizado.slice(0, 30) : "", datos: p.datos };
      }
    });
    if (deLaHoja.principal) nueva.ultima = deLaHoja.principal.actualizado;
    const cargas = [];
    cambiarPendientes(pend => {
      const u = pend[usuario] = Object.assign({ items: [] }, pend[usuario], { aula, resguardo: r.resguardo, vivo: ahoraDeGoogle(), olvidado: [] });
      // Lo que quedó sin subir en este dispositivo se casa con lo que hay en la hoja.
      HUECOS.forEach(hueco => {
        const hoja = deLaHoja[hueco] || null, i = u.items.findIndex(x => x.k === "partida|" + juego + "|" + hueco), marca = i >= 0 ? u.items[i] : null;
        nueva.bases[hueco] = { confirmado: hoja ? hoja.guardado : "" };
        if (!marca) { if (hoja) nueva.partidas[hueco] = { avance: hoja.avance, datos: hoja.datos, origen: "hoja" }; return; }
        delete marca.espera;
        const mia = esObjeto(marca.copia) && esObjeto(marca.copia.datos) ? { avance: marca.copia.avance || 0, datos: marca.copia.datos } : null;
        const continua = !hoja || hoja.guardado === marca.confirmado || (marca.enviados || []).indexOf(hoja.guardado) >= 0;
        if (!mia) {          // no hay copia de lo que faltaba (la página se cerró de golpe): vale lo de la hoja
          u.items.splice(i, 1);
          if (hoja) nueva.partidas[hueco] = { avance: hoja.avance, datos: hoja.datos, origen: "hoja" };
        } else if (continua) {   // lo de este dispositivo sigue a lo de la hoja: es lo más nuevo
          nueva.partidas[hueco] = { avance: mia.avance, datos: mia.datos, origen: "dispositivo" };
          if (hoja) { marca.confirmado = hoja.guardado; if (!marca.ultimo || marca.ultimo.id !== hoja.guardado) marca.enviados = []; }
        } else {             // otro dispositivo guardó por su cuenta: se juntan, sin preguntar al alumno
          const junta = juntarPartidas(hueco, mia, hoja);
          marca.confirmado = hoja.guardado; marca.enviados = []; delete marca.ultimo;
          if (junta === hoja) { u.items.splice(i, 1); nueva.partidas[hueco] = { avance: hoja.avance, datos: hoja.datos, origen: "hoja" }; }
          else { marca.avance = junta.avance; marca.copia = { avance: junta.avance, datos: junta.datos }; marca.n = (marca.n || 0) + 1; nueva.partidas[hueco] = { avance: junta.avance, datos: junta.datos, origen: "juntada" }; }
        }
      });
      // Las destrezas que aún no han subido son más nuevas que las de la hoja.
      u.items.filter(x => x.tipo === "destreza").forEach(x => ponerDestreza(nueva.destrezas, Object.assign({ juego: x.juego }, x.datos)));
      cargas.push(u.items.length);
    });
    modificar(K.clase, {}, todas => { const cl = todas[aula] = todas[aula] || { curso: nueva.curso, usuarios: [], vistos: {} }; (cl.vistos = cl.vistos || {})[usuario] = hoy(); });
    sesion = nueva; porConfirmar = null; sugerido = "";
    tocado = e.ahora();
    guardarSesion();
    vigilar();
    avisar();
    if (cargas[0]) prisa = true;   // había cosas suyas sin subir en este dispositivo: no esperan el ritmo
    programar(1000);
    return { ok: true, sesion: laSesion() };
  }
  function limpiarDestrezas(lista) {
    return (Array.isArray(lista) ? lista : []).filter(d => esObjeto(d) && typeof d.juego === "string" && FORMA_CORTA.test(d.juego) && typeof d.destreza === "string" && FORMA_ID.test(d.destreza))
      .slice(0, 2000).map(d => ({
        juego: d.juego, destreza: d.destreza, area: AREAS.indexOf(d.area) >= 0 ? d.area : "", nombre: textoCorto(d.nombre),
        nivel: esEntero(d.nivel, 0, 4) ? d.nivel : 0, estado: ESTADOS_DE_DESTREZA.indexOf(d.estado) >= 0 ? d.estado : "sin-datos",
        aciertos: esEntero(d.aciertos, 0, 1e6) ? d.aciertos : 0, intentos: esEntero(d.intentos, 0, 1e6) ? d.intentos : 0,
        dias: esEntero(d.dias, 0, 400) ? d.dias : 0, ultimo_dia: typeof d.ultimo_dia === "string" && FORMA_DIA.test(d.ultimo_dia) ? d.ultimo_dia : "",
      }));
  }
  function ponerDestreza(lista, d) {
    const i = lista.findIndex(x => x.juego === d.juego && x.destreza === d.destreza);
    if (i >= 0) lista[i] = Object.assign({}, lista[i], d); else lista.push(d);
  }
  // Juntar dos partidas es cosa del juego. Si el juego no sabe, se queda la de mayor avance y, a igualdad, la de la hoja.
  function juntarPartidas(hueco, mia, hoja) {
    if (delJuego.juntar) {
      try {
        const r = delJuego.juntar({ hueco, mia: { avance: mia.avance, datos: mia.datos }, hoja: { avance: hoja.avance, datos: hoja.datos } });
        if (esObjeto(r) && esObjeto(r.datos)) return { avance: esEntero(r.avance, 0, 1e9) ? r.avance : Math.max(mia.avance, hoja.avance), datos: r.datos };
      } catch (x) { console.error("[cuaderno] la función «juntar» del juego ha fallado", x); }
    }
    return mia.avance > hoja.avance ? mia : hoja;
  }

  // Lo que el juego recibe de la sesión. No lleva el pase: el juego no lo necesita.
  function laSesion() {
    const s = sesion;
    if (!s) return null;
    const cuando = textoDeCuando(s.ultima, ahoraDeGoogle());
    return {
      usuario: s.usuario, nombre: nombreDeUsuario(s.usuario), aula: s.aula, grupo: grupoDeAula(s.aula), curso: s.curso,
      donde: s.donde, deCasa: s.de_casa, esPantalla: s.estado === "pantalla", trimestre: s.trimestre, caduca: isoDe(s.caduca),
      ultimaPartida: cuando ? { cuando: s.ultima, texto: cuando } : null,
      partida(hueco = "principal") { const p = sesion && sesion.usuario === s.usuario ? sesion.partidas[hueco] : null; return p ? copia(p.datos) : null; },
      detalleDePartida(hueco = "principal") { const p = sesion && sesion.usuario === s.usuario ? sesion.partidas[hueco] : null; return p ? { avance: p.avance, origen: p.origen || "hoja" } : null; },
    };
  }
  function quien() { return laSesion(); }
  function destrezas() { return sesion ? copia(sesion.destrezas) : []; }

  /* ── Al abrir un juego con un pase vivo: «¿Eres Lince 27?» ────── */
  function mirarSesionGuardada() {
    const g = leerDePestana(), c = conexion();
    if (!esObjeto(g) || !c || typeof g.usuario !== "string" || !FORMA_USUARIO.test(g.usuario) || typeof g.pase !== "string") { if (g) { sesion = null; guardarSesion(); } return; }
    if (!(g.caduca > ahoraDeGoogle()) || (c.libro && g.libro && g.libro !== c.libro) || !c.clases.some(x => x.aula === g.aula)) { sesion = null; guardarSesion(); return; }
    // El pase vale para todos los juegos, pero la partida que trajo era la del otro: aquí hay que volver a escribir la contraseña.
    if (g.juego !== juego) { sugerido = g.usuario; return; }
    porConfirmar = g;
  }
  function sesionPorConfirmar() { return porConfirmar ? { usuario: porConfirmar.usuario, nombre: nombreDeUsuario(porConfirmar.usuario) } : null; }
  function seguir() {
    if (!porConfirmar) return laSesion();
    sesion = porConfirmar; porConfirmar = null;
    // Si quedó una copia de la partida sin subir (se hace al ocultar o recargar la página), es lo más nuevo.
    const u = leerPendientes()[sesion.usuario];
    ((u && u.items) || []).forEach(x => { if (x.tipo === "partida" && x.juego === juego && esObjeto(x.copia) && esObjeto(x.copia.datos)) sesion.partidas[x.hueco] = { avance: x.copia.avance || 0, datos: x.copia.datos, origen: "dispositivo" }; });
    tocado = e.ahora();
    cambiarPendientes(pend => { deUsuario(pend, sesion); });
    guardarSesion();
    vigilar();
    avisar();
    programar(1000);
    return laSesion();
  }
  async function noSoyYo() {
    sugerido = "";
    if (porConfirmar) soltarSesionGuardada("no-soy-yo");
    else if (sesion) await salir({ motivo: "no-soy-yo" });
  }
  // Borra un pase encontrado al abrir, sin llegar a usarlo. Al juego no se le pregunta nada: todavía no tiene
  // cargada la partida de nadie. Lo que ese alumno dejó pendiente sube después con su resguardo.
  function soltarSesionGuardada(motivo) {
    const g = porConfirmar;
    porConfirmar = null;
    if (!g) return;
    try { e.memoriaDePestana.removeItem(K.sesion); } catch (x) { /* nada */ }
    cambiarPendientes(pend => { if (pend[g.usuario]) pend[g.usuario].vivo = 0; });
    repasarOlvidos();
    alSalirOyentes.forEach(f => llamar(f, { motivo, usuario: g.usuario }));
    avisar();
    programar(1000);
  }

  /* ── Salir y cerrar la sesión ─────────────────────────────────── */
  async function salir(pedido = {}) {
    const s = sesion;
    if (!s) return { ok: true, pendientes: 0 };
    guardarCopiasDePartida();
    // Un último envío, sin que «Salir» se quede colgado si la hoja tarda.
    if (enCurso) await conTope(enCurso, TIEMPOS.salir);
    if (sesion === s && cuantosPendientes(s.usuario)) await conTope(enviar({ usuario: s.usuario, forzado: true }), TIEMPOS.salir);
    if (sesion === s) cerrarSesion(pedido.motivo || "salir");
    return { ok: true, pendientes: cuantosPendientes(s.usuario) };
  }
  function conTope(promesa, ms) {
    return new Promise(hecho => {
      const t = e.despues(() => hecho(null), ms);
      Promise.resolve(promesa).then(v => { e.cancelar(t); hecho(v); }, () => { e.cancelar(t); hecho(null); });
    });
  }
  // Borra el pase. Lo pendiente no se toca: sigue en su lista y sube después con el resguardo.
  function cerrarSesion(motivo) {
    const s = sesion;
    if (!s) return;
    guardarCopiasDePartida();
    sesion = null;
    vivas.clear();
    guardarSesion();
    cambiarPendientes(pend => { if (pend[s.usuario]) pend[s.usuario].vivo = 0; });
    repasarOlvidos();
    if (vigilante) { e.cancelar(vigilante); vigilante = null; }
    alSalirOyentes.forEach(f => llamar(f, { motivo, usuario: s.usuario }));
    avisar();
    programar();
  }
  // De la partida solo se apunta «hay partida por subir». La copia se hace cuando el juego puede dejar de estar
  // para preguntarle: al ocultar o cerrar la página y al cerrar la sesión. Se borra en cuanto la hoja la confirma.
  function guardarCopiasDePartida() {
    const s = sesion;
    if (!s || !delJuego.partida) return;
    cambiarPendientes(pend => {
      ((pend[s.usuario] || {}).items || []).forEach(x => {
        if (x.tipo !== "partida" || x.juego !== juego || !vivas.has(x.hueco)) return;
        const datos = partidaDelJuego(x.hueco);
        if (datos) x.copia = { avance: x.avance || 0, datos };
      });
    });
  }
  function partidaDelJuego(hueco) {
    try { const d = delJuego.partida ? delJuego.partida({ hueco }) : null; return esObjeto(d) ? copia(d) : null; }
    catch (x) { console.error("[cuaderno] la función «partida» del juego ha fallado", x); return null; }
  }
  // En un dispositivo del aula no se deja la partida de nadie una vez confirmada. Y el resguardo se borra cuando
  // ya no queda nada de ese usuario por subir.
  function repasarOlvidos() {
    const c = conexion();
    if (!c) return;
    const ahora = ahoraDeGoogle(), porOlvidar = [];
    cambiarPendientes(pend => {
      Object.keys(pend).forEach(usuario => {
        const u = pend[usuario];
        if ((sesion && sesion.usuario === usuario) || enOtraPestana(u, usuario, ahora)) return;   // está dentro, aquí o en otra pestaña
        const items = u.items || [];
        if (!items.length) delete u.resguardo;
        if (!c.credencial) { if (!items.length) delete pend[usuario]; return; }     // en casa la partida se queda: no hay un «siguiente alumno»
        u.olvidado = u.olvidado || [];
        if (!items.some(x => x.juego === juego) && u.olvidado.indexOf(juego) < 0) { u.olvidado.push(juego); porOlvidar.push(usuario); }
      });
    });
    porOlvidar.forEach(olvidarEnElJuego);
  }

  // Diez minutos sin tocar nada en un dispositivo del aula, o el pase caducado: se cierra la sesión.
  function vigilar() {
    if (vigilante) e.cancelar(vigilante);
    vigilante = null;
    if (!sesion) return;
    vigilante = e.despues(() => { vigilante = null; comprobarSesion(); if (sesion) cambiarPendientes(pend => { deUsuario(pend, sesion); }); vigilar(); }, TIEMPOS.vigilar);
  }
  function comprobarSesion() {
    const s = sesion;
    if (!s) return;
    if (s.caduca <= ahoraDeGoogle()) { cerrarSesion("caducada"); return; }
    // La pizarra de la clase puede pasar un rato sin que nadie la toque: no se cierra por esto.
    if (s.donde === "aula" && s.estado !== "pantalla" && e.ahora() - tocado >= TIEMPOS.sinTocar) salir({ motivo: "inactividad" });
  }
  function actividad() { tocado = e.ahora(); }

  /* ── Apuntar: todo se guarda primero en el dispositivo ────────── */
  function sesionParaApuntar() { return sesion && conectado() ? sesion : null; }
  const no = motivo => ({ apuntada: false, motivo });
  // Desde un dispositivo de casa solo sube lo necesario para seguir, salvo que el maestro haya dicho «todo».
  const soloProgreso = s => s.donde !== "aula" && s.de_casa !== "todo";
  function ponerItem(u, item) {
    const i = u.items.findIndex(x => x.k === item.k);
    item.n = ((i >= 0 && u.items[i].n) || 0) + 1;
    item.t = e.ahora();
    if (i >= 0) u.items[i] = Object.assign({}, u.items[i], item); else u.items.push(item);
  }
  function deUsuario(pend, s) {
    const u = pend[s.usuario] = pend[s.usuario] || { aula: s.aula, items: [], olvidado: [] };
    // Quien está dentro deja su latido y, si otra pestaña le hubiera pisado la ficha, vuelve a poner su resguardo.
    const ahora = ahoraDeGoogle();
    if (!(u.vivo > ahora - 20000)) u.vivo = ahora;
    if (!u.resguardo && s.resguardo) u.resguardo = s.resguardo;
    return u;
  }
  // Un alumno está dentro en otra pestaña si esa pestaña ha dejado su latido hace poco. Lo suyo lo sube su pestaña:
  // las demás no lo tocan, para que dos pestañas no cambien a la vez la misma lista.
  function enOtraPestana(u, usuario, ahora) { return !(sesion && sesion.usuario === usuario) && u.vivo > ahora - TIEMPOS.latido; }

  function apuntarNota(d = {}) {
    const s = sesionParaApuntar();
    if (!s) return no("sin-cuaderno");
    if (s.estado === "pantalla") return no("pantalla");
    if (soloProgreso(s)) return no("casa");
    const clase = d.clase === undefined ? "practica" : d.clase;
    if (CLASES_DE_NOTA.indexOf(clase) < 0) return no("clase");
    const codigo = d.criterio === undefined || d.criterio === null || d.criterio === "" ? "" : codigoDeCriterio(area, s.curso, d.criterio);
    if (d.criterio && !codigo) return no("criterio");
    const datos = { clase, titulo: textoCorto(d.titulo), area };
    if (codigo) datos.codigo = codigo;
    let id = d.id;
    if (clase === "propuesta") {
      // Una nota ya calculada por el juego para un criterio y un trimestre. El trimestre lo dice el cuaderno al entrar.
      const trimestre = d.trimestre || s.trimestre;
      if (!codigo || !esEntero(trimestre, 1, 3)) return no(codigo ? "trimestre" : "criterio");
      if (!(d.nota === null || d.nota === undefined || esEntero(d.nota, 1, 10))) return no("numeros");
      id = "propuesta-" + codigo + "-t" + trimestre;
      datos.nota = d.nota === undefined ? null : d.nota;
    } else {
      if (!esEntero(d.aciertos, 0, 100000) || !esEntero(d.intentos, 1, 100000) || d.aciertos > d.intentos) return no("numeros");
      datos.aciertos = d.aciertos; datos.intentos = d.intentos;
      if (d.sello !== undefined && d.sello !== null) { if (!esEntero(d.sello, 0, 4)) return no("numeros"); datos.sello = d.sello; }
      if (d.antes === true) datos.antes = true;
    }
    if (typeof id !== "string" || !FORMA_ID.test(id)) return no("id");
    cambiarPendientes(pend => ponerItem(deUsuario(pend, s), { k: "nota|" + juego + "|" + id + "|" + codigo, juego, tipo: "nota", id, datos }));
    avisar(); programar();
    return { apuntada: true, id, codigo };
  }

  function datosDeEvidencia(ev, actividadDelResultado) {
    if (!esObjeto(ev)) return null;
    const limpio = { lugar: ev.lugar === undefined ? "juego" : ev.lugar, actividad: ev.actividad === undefined ? actividadDelResultado || "actividad" : ev.actividad, evento: ev.evento === undefined ? "terminado" : ev.evento, datos: {} };
    if (![limpio.lugar, limpio.actividad, limpio.evento].every(x => typeof x === "string" && FORMA_CORTA.test(x))) return null;
    const datos = ev.datos === undefined ? {} : ev.datos;
    if (!esObjeto(datos) || Object.keys(datos).length > 20) return null;
    // Solo números, sí o no e identificadores cortos: en una evidencia no cabe una frase.
    for (const k of Object.keys(datos)) {
      const v = datos[k];
      if (!FORMA_CORTA.test(k) || !(typeof v === "boolean" || (typeof v === "number" && isFinite(v)) || (typeof v === "string" && FORMA_CORTA.test(v)))) return null;
      limpio.datos[k] = v;
    }
    return JSON.stringify(limpio.datos).length <= 600 ? limpio : null;
  }
  function apuntarEvidencia(ev = {}) {
    const s = sesionParaApuntar();
    if (!s) return no("sin-cuaderno");
    if (soloProgreso(s)) return no("casa");
    const datos = datosDeEvidencia(ev), id = ev.id === undefined ? "ev-" + idAlAzar(10) : ev.id;
    if (!datos || typeof id !== "string" || !FORMA_ID.test(id)) return no("forma");
    cambiarPendientes(pend => ponerItem(deUsuario(pend, s), { k: "evidencia|" + juego + "|" + id, juego, tipo: "evidencia", id, datos }));
    avisar(); programar();
    return { apuntada: true, id };
  }

  function estadoPorDefecto(aciertos, intentos) {
    if (!intentos) return "sin-datos";
    if (intentos < 10) return "aprendiendo";
    return aciertos / intentos >= 0.9 ? "dominada" : aciertos / intentos >= 0.7 ? "le-sale" : "aprendiendo";
  }
  const NIVEL_POR_DEFECTO = { "sin-datos": 0, aprendiendo: 1, "por-repasar": 1, "le-sale": 2, dominada: 3 };

  // Lo que ha pasado en una actividad: suma a la sesión de hoy, anota las destrezas y, si se pide, deja una evidencia.
  function apuntarResultado(d = {}) {
    const s = sesionParaApuntar();
    if (!s) return no("sin-cuaderno");
    const descartadas = [];
    if (s.estado === "pantalla") {   // la pantalla de la clase solo deja evidencias
      return d.evidencia ? apuntarEvidencia(Object.assign({ actividad: d.actividad }, d.evidencia)) : no("pantalla");
    }
    const dia = hoy(), progreso = soloProgreso(s), lasDestrezas = Array.isArray(d.destrezas) ? d.destrezas : [];
    const nuevas = [];
    let respuestas = 0, aciertos = 0;
    lasDestrezas.forEach(x => {
      const id = esObjeto(x) ? x.destreza : null;
      const a = esObjeto(x) && x.aciertos !== undefined ? x.aciertos : 0, n = esObjeto(x) && x.intentos !== undefined ? x.intentos : 0;
      if (typeof id !== "string" || !FORMA_ID.test(id) || !esEntero(a, 0, 100000) || !esEntero(n, 0, 100000) || a > n ||
        (x.estado !== undefined && ESTADOS_DE_DESTREZA.indexOf(x.estado) < 0) || (x.nivel !== undefined && !esEntero(x.nivel, 0, 4)) ||
        (x.area !== undefined && AREAS.indexOf(x.area) < 0)) { descartadas.push(id || "?"); return; }
      const antes = s.destrezas.find(y => y.juego === juego && y.destreza === id) || { aciertos: 0, intentos: 0, dias: 0, ultimo_dia: "", nombre: "", area: "" };
      // Lo normal es mandar lo de esta actividad, y aquí se suma a lo que ya había. Con «totales», son los números enteros.
      const total = { aciertos: x.totales ? a : Math.min(100000, antes.aciertos + a), intentos: x.totales ? n : Math.min(100000, antes.intentos + n) };
      if (total.aciertos > total.intentos) { descartadas.push(id); return; }
      const estado = x.estado || estadoPorDefecto(total.aciertos, total.intentos);
      nuevas.push({
        juego, destreza: id, area: x.area || antes.area || area, nombre: textoCorto(x.nombre) || antes.nombre || "",
        nivel: x.nivel !== undefined ? x.nivel : NIVEL_POR_DEFECTO[estado], estado, aciertos: total.aciertos, intentos: total.intentos,
        dias: Math.min(400, antes.ultimo_dia === dia ? Math.max(1, antes.dias) : antes.dias + 1), ultimo_dia: dia,
      });
      if (!x.totales) { respuestas += n; aciertos += a; }
    });
    if (esEntero(d.respuestas, 0, 100000)) respuestas = d.respuestas;
    if (esEntero(d.aciertos, 0, 100000)) aciertos = Math.min(d.aciertos, respuestas);
    // La sesión de hoy: una fila por alumno, juego, día y entrada. Dentro de la fila los contadores solo crecen.
    if (!s.contadores || s.contadores.dia !== dia) s.contadores = { dia, minutos: 0, actividades: 0, respuestas: 0, aciertos: 0 };
    const c = s.contadores;
    c.minutos = Math.min(1440, c.minutos + (typeof d.minutos === "number" && d.minutos > 0 && isFinite(d.minutos) ? d.minutos : 0));
    c.actividades = Math.min(100000, c.actividades + 1);
    c.respuestas = Math.min(100000, c.respuestas + respuestas);
    c.aciertos = Math.min(c.respuestas, c.aciertos + aciertos);
    nuevas.forEach(x => ponerDestreza(s.destrezas, x));
    guardarSesion();
    const idDeSesion = dia.replace(/-/g, "") + "-" + s.entrada;
    const evidencia = d.evidencia && !progreso ? datosDeEvidencia(d.evidencia, typeof d.actividad === "string" && FORMA_CORTA.test(d.actividad) ? d.actividad : undefined) : null;
    const idDeEvidencia = evidencia ? (typeof d.evidencia.id === "string" && FORMA_ID.test(d.evidencia.id) ? d.evidencia.id : "ev-" + idAlAzar(10)) : "";
    if (d.evidencia && !progreso && !evidencia) descartadas.push("evidencia");
    cambiarPendientes(pend => {
      const u = deUsuario(pend, s);
      // De casa se guarda solo el día: ni minutos ni contadores.
      ponerItem(u, { k: "sesion|" + juego + "|" + idDeSesion, juego, tipo: "sesion", id: idDeSesion, datos: progreso ? { dia } : { dia, minutos: Math.round(c.minutos), actividades: c.actividades, respuestas: c.respuestas, aciertos: c.aciertos } });
      nuevas.forEach(x => {
        const { juego: _j, ultimo_dia: _u, ...datos } = x;
        ponerItem(u, { k: "destreza|" + juego + "|" + x.destreza, juego, tipo: "destreza", id: x.destreza, datos });
      });
      if (evidencia) ponerItem(u, { k: "evidencia|" + juego + "|" + idDeEvidencia, juego, tipo: "evidencia", id: idDeEvidencia, datos: evidencia });
    });
    avisar(); programar();
    return descartadas.length ? { apuntada: true, descartadas } : { apuntada: true };
  }

  // Avisa de que hay partida nueva por subir. La partida se le pide al juego en el momento de enviar.
  function partidaCambiada(d = {}) {
    const s = sesionParaApuntar();
    if (!s) return no("sin-cuaderno");
    if (s.estado === "pantalla") return no("pantalla");
    const hueco = d.hueco === undefined ? "principal" : d.hueco;
    if (HUECOS.indexOf(hueco) < 0) return no("hueco");
    if (!delJuego.partida) return no("sin-partida");
    cambiarPendientes(pend => {
      const u = deUsuario(pend, s), k = "partida|" + juego + "|" + hueco, i = u.items.findIndex(x => x.k === k);
      const antes = i >= 0 ? u.items[i] : { confirmado: (s.bases[hueco] || {}).confirmado || "", enviados: [], avance: (s.partidas[hueco] || {}).avance || 0 };
      ponerItem(u, { k, juego, tipo: "partida", hueco, confirmado: antes.confirmado || "", enviados: antes.enviados || [], avance: esEntero(d.avance, 0, 1e9) ? d.avance : antes.avance || 0 });
    });
    vivas.add(hueco);
    avisar(); programar();
    return { apuntada: true };
  }

  /* ── La lista de pendientes y los paquetes ────────────────────── */
  function cuantosPendientes(usuario) {
    const pend = leerPendientes();
    return Object.keys(pend).reduce((n, u) => n + (!usuario || u === usuario ? (pend[u].items || []).length : 0), 0);
  }
  const ORDEN = { partida: 0, destreza: 1, nota: 2, sesion: 3, evidencia: 4 };
  const ORDEN_DE_CIERRE = { nota: 0, sesion: 1, destreza: 2, evidencia: 3, partida: 4 };
  // Lo que se puede enviar ahora mismo, en paquetes de un usuario y un juego. Se lee siempre de la memoria del
  // navegador, nunca de una copia: así dos pestañas ven la misma lista.
  function paquetes() {
    const c = conexion();
    if (!c || !c.libro) return [];
    const pend = leerPendientes(), ahora = ahoraDeGoogle(), conocidos = tiposConocidos(), out = [];
    esperaDeLatido = 0;
    const conSesion = sesion && sesion.caduca > ahora ? sesion.usuario : "";
    Object.keys(pend).sort((a, b) => (a === conSesion ? -1 : b === conSesion ? 1 : 0)).forEach(usuario => {
      const u = pend[usuario], conPase = usuario === conSesion, permiso = conPase ? sesion.pase : u.resguardo;
      if (!permiso || !Array.isArray(u.items)) return;
      if (!conPase && enOtraPestana(u, usuario, ahora)) { if (u.items.length) esperaDeLatido = Math.max(esperaDeLatido, u.vivo + TIEMPOS.latido - ahora); return; }
      const porJuego = {};
      u.items.forEach(it => {
        if (conocidos.indexOf(it.tipo) < 0) return;                               // el programa de la hoja aún no lo entiende: espera
        if (typeof it.espera === "number" && it.espera > ahora) return;           // se pasó un tope de hoy: espera a mañana
        if (it.espera === "entrada" || it.parado) return;                         // espera a que el alumno vuelva a entrar
        if (it.tipo === "partida" && !(conPase && it.juego === juego && vivas.has(it.hueco)) && !esObjeto(it.copia)) return;
        (porJuego[it.juego] = porJuego[it.juego] || []).push(it);
      });
      Object.keys(porJuego).sort((a, b) => (a === juego ? -1 : b === juego ? 1 : 0)).forEach(j => out.push({ usuario, juego: j, conPase, permiso, crudos: porJuego[j] }));
    });
    return out;
  }
  // Convierte un paquete en el envío. La partida se pide ahora al juego (o sale de la copia, si el alumno ya no está).
  function preparar(p, opc = {}) {
    const orden = opc.cierre ? ORDEN_DE_CIERRE : ORDEN, desfase = desfaseDelReloj();
    const crudos = p.crudos.slice().sort((a, b) => orden[a.tipo] - orden[b.tipo]).slice(0, opc.cierre ? TOPES.elementos : maximoPorEnvio);
    const items = [], sinFuente = [];
    let largo = 200 + p.permiso.length;
    const cabe = texto => (opc.cierre ? bytesDe(texto) : texto.length) + largo <= (opc.cierre ? TOPES.baliza : TOPES.envio);
    crudos.forEach(it => {
      const cuando = isoDe(Math.min(it.t + desfase, ahoraDeGoogle()));
      let envio, partida = null;
      if (it.tipo === "partida") {
        const datos = p.conPase && it.juego === juego && vivas.has(it.hueco) ? partidaDelJuego(it.hueco) : null;
        const fuente = datos ? { avance: it.avance || 0, datos } : esObjeto(it.copia) ? { avance: it.copia.avance || 0, datos: it.copia.datos } : null;
        if (!fuente || !esObjeto(fuente.datos)) { sinFuente.push(it.k); return; }   // el juego dice que no hay partida que subir
        const marca = marcaDe(JSON.stringify(fuente.datos) + "|" + fuente.avance);
        // Si la partida es la misma que la última enviada, lleva el mismo identificador: un reenvío no es un guardado nuevo.
        const id = it.ultimo && it.ultimo.marca === marca ? it.ultimo.id : "g-" + idAlAzar(10);
        const sobre = [it.confirmado].concat(it.enviados || []).filter((x, i, l) => x && x !== id && l.indexOf(x) === i).slice(-TOPES.sobre);
        envio = { id, tipo: "partida", cuando, datos: { hueco: it.hueco, sobre, avance: fuente.avance, datos: fuente.datos } };
        partida = { id, marca };
      } else envio = { id: it.id, tipo: it.tipo, cuando, datos: it.datos };
      const texto = JSON.stringify(envio);
      if (!cabe(texto) && (items.length || opc.cierre)) return;   // lo que no cabe va en el paquete siguiente
      largo += (opc.cierre ? bytesDe(texto) : texto.length) + 1;
      items.push({ k: it.k, n: it.n, envio, partida });
    });
    // Cada guardado dice en cuáles se apoya: antes de salir se apunta que este identificador ya ha viajado.
    const partidas = items.filter(x => x.partida);
    if (partidas.length || sinFuente.length) {
      cambiarPendientes(pend => {
        const u = pend[p.usuario];
        if (u && sinFuente.length) u.items = (u.items || []).filter(y => sinFuente.indexOf(y.k) < 0);
        partidas.forEach(x => {
          const marca = ((pend[p.usuario] || {}).items || []).find(y => y.k === x.k);
          if (!marca) return;
          marca.enviados = (marca.enviados || []).filter(y => y !== x.partida.id).concat(x.partida.id).slice(-(TOPES.sobre - 1));
          marca.ultimo = x.partida;
        });
      });
    }
    return items;
  }

  /* ── Enviar ───────────────────────────────────────────────────── */
  // El turno de envío: una sola petición de guardado en marcha por navegador, aunque haya varias pestañas.
  async function conTurno(tarea) {
    if (e.cerrojos && typeof e.cerrojos.request === "function") {
      return e.cerrojos.request("cuaderno-envio", { ifAvailable: true }, async turno => { if (!turno) return false; await tarea(); return true; });
    }
    const ahora = e.ahora(), actual = leer(K.turno, null);
    if (actual && actual.quien !== idDePestana && actual.hasta > ahora) return false;
    escribir(K.turno, { quien: idDePestana, hasta: ahora + TIEMPOS.respuesta + 15000 });
    if ((leer(K.turno, {}) || {}).quien !== idDePestana) return false;
    try { await tarea(); } finally { quitar(K.turno); }
    return true;
  }

  // Envía un paquete (o, con «todos», uno por cada usuario con pendientes). Devuelve cómo ha ido.
  function enviar(opc = {}) {
    if (enCurso) return enCurso;
    if (temporizador) { e.cancelar(temporizador); temporizador = null; }
    const tarea = (async () => {
      const res = { paquetes: 0, fallo: "", espera: 0 };
      await null;   // para que «enCurso» ya esté puesto cuando salga la petición
      try {
        if (opc.forzado) parado = null;   // «Enviar ahora» y «Salir» lo intentan aunque los envíos estuvieran parados
        const c = conexion();
        if (c && !c.libro) await probarConexion();   // sin saber de qué libro es la puerta no se sube nada
        const tuvo = await conTurno(async () => {
          const hechos = new Set();
          for (;;) {
            const p = paquetes().find(x => !hechos.has(x.usuario + "|" + x.juego) && (!opc.usuario || x.usuario === opc.usuario) && !(opc.todos && hechos.has(x.usuario)));
            if (!p || (parado && !opc.forzado)) break;
            hechos.add(p.usuario + "|" + p.juego); hechos.add(p.usuario);
            const fin = await mandar(p);
            res.paquetes++;
            if (fin.espera) res.espera = Math.max(res.espera, fin.espera);
            if (fin.fallo && fin.fallo !== "pase" && fin.fallo !== "despacio" && fin.fallo !== "grande") { res.fallo = fin.fallo; break; }
            if (fin.fallo === "despacio" && !res.fallo) res.fallo = "despacio";
            if (!opc.todos) break;
          }
        });
        if (!tuvo) res.fallo = "turno";
      } catch (x) { res.fallo = "biblioteca"; console.error("[cuaderno] fallo al enviar", x); }
      return res;
    })();
    enCurso = tarea;
    avisar();
    return tarea.then(res => {
      enCurso = null;
      despuesDeEnviar(res);
      return res;
    });
  }
  function despuesDeEnviar(res) {
    const ahora = e.ahora(), azar = e.aleatorio();
    if (res.fallo === "red" || res.fallo === "interno" || res.fallo === "biblioteca") {
      // Sin red: 15 segundos, 30, un minuto… hasta cinco. Con un poco de azar, para que no vuelva toda la clase a la vez.
      const s = TIEMPOS.sinRed[Math.min(reintento.fallosDeRed, TIEMPOS.sinRed.length - 1)];
      reintento.fallosDeRed++;
      reintento.hasta = ahora + Math.min(TIEMPOS.maximo, s * (1 + 0.2 * azar)) * 1000;
    } else if (res.fallo === "ocupado") {
      // Entre 5 y 15 segundos, al azar, y el doble cada vez hasta cinco minutos.
      const s = (TIEMPOS.ocupado[0] + (TIEMPOS.ocupado[1] - TIEMPOS.ocupado[0]) * azar) * Math.pow(2, reintento.vecesOcupado);
      reintento.vecesOcupado++;
      reintento.hasta = ahora + Math.min(TIEMPOS.maximo, s) * 1000;
    } else if (res.fallo === "despacio") reintento.hasta = ahora + (Math.max(1, res.espera) + 1) * 1000;
    else if (res.fallo === "turno") reintento.hasta = ahora + (2 + 3 * azar) * 1000;
    else reintento = { hasta: 0, fallosDeRed: 0, vecesOcupado: 0 };
    repasarOlvidos();
    avisar();
    programar();
  }

  async function mandar(p) {
    const items = preparar(p);
    if (!items.length) return { fallo: "" };
    const cuerpo = { v: VERSION, accion: "guardar", juego: p.juego, items: items.map(x => x.envio) };
    cuerpo[p.conPase ? "pase" : "resguardo"] = p.permiso;
    const c = conexion();
    if (c.credencial) cuerpo.credencial = c.credencial;
    const r = await pedir(cuerpo);
    if (!r) return { fallo: "red" };
    // El ritmo se cuenta desde que llega la respuesta del último envío atendido: así, para la hoja, nunca han
    // pasado menos segundos de los que ella exige entre dos envíos del mismo usuario.
    ultimoEnvio = e.ahora();
    if (r.ok) {
      prisa = p.crudos.length > items.length;   // no ha cabido todo: lo que falta no espera el ritmo
      asentar(p, items, r);
      maximoPorEnvio = TOPES.elementos;
      return { fallo: "" };
    }
    switch (r.error) {
      case "ocupado": return { fallo: "ocupado" };
      case "interno": return { fallo: "interno" };
      case "despacio": return { fallo: "despacio", espera: typeof r.espera === "number" ? Math.min(600, r.espera) : TIEMPOS.atraso };
      case "pase":
        // El permiso ya no vale. Lo pendiente no se borra: con pase, hay que entrar otra vez; con resguardo, espera al alumno.
        if (p.conPase) { if (sesion && sesion.usuario === p.usuario) cerrarSesion("caducada"); }
        else cambiarPendientes(pend => { if (pend[p.usuario]) delete pend[p.usuario].resguardo; });
        return { fallo: "pase" };
      case "grande":
        // Se reparte en varios envíos. Si ya iba un solo elemento, ese elemento no cabrá nunca.
        if (items.length > 1) maximoPorEnvio = Math.max(1, Math.floor(items.length / 2));
        else {
          cambiarPendientes(pend => { const it = ((pend[p.usuario] || {}).items || []).find(x => x.k === items[0].k); if (it) it.parado = "grande"; });
          apuntarAviso("rechazo", "Un elemento pasa del tamaño máximo y no se puede subir. Se conserva en el dispositivo.", p.usuario);
        }
        return { fallo: "grande" };
      case "cerrado": borrarLoDelCuaderno("cerrado"); return { fallo: "parado" };
      default:
        // formato, version, juego, aula, columnas…: no se arregla reintentando. No se pierde nada; se avisa al maestro.
        parado = { error: typeof r.error === "string" ? r.error.slice(0, 20) : "formato", mensaje: typeof r.mensaje === "string" ? r.mensaje.slice(0, 200) : "" };
        apuntarAviso(r.error === "version" || r.error === "columnas" ? "programa" : "envio", parado.mensaje || "La hoja no ha admitido el envío.", p.usuario);
        return { fallo: "parado" };
    }
  }

  // La hoja ha contestado: lo recibido sale de la lista; lo rechazado sale y se avisa; lo aplazado se queda.
  function asentar(p, items, r) {
    if (esEntero(Math.round(Number(r.ritmo)), 20, 3600) && sesion) { sesion.ritmo = Math.round(Number(r.ritmo)); }
    const suerte = {};
    const apuntar = (lista, que) => (Array.isArray(lista) ? lista : []).forEach(x => { if (esObjeto(x) && typeof x.id === "string") suerte[(que === "conflicto" ? "partida" : x.tipo) + "|" + x.id] = { que, x }; });
    apuntar(r.rechazados, "rechazado"); apuntar(r.aplazados, "aplazado"); apuntar(r.conflictos, "conflicto");
    const enSesion = sesion && sesion.usuario === p.usuario && p.juego === juego ? sesion : null, cargas = [];
    cambiarPendientes(pend => {
      const u = pend[p.usuario];
      if (!u || !Array.isArray(u.items)) return;
      items.forEach(it => {
        const i = u.items.findIndex(x => x.k === it.k), actual = i >= 0 ? u.items[i] : null, s = suerte[it.envio.tipo + "|" + it.envio.id];
        if (!actual) return;
        if (!s) {   // recibido
          if (it.envio.tipo === "partida") {
            actual.confirmado = it.envio.id; actual.enviados = [];
            if (enSesion) { enSesion.bases[actual.hueco] = { confirmado: it.envio.id }; enSesion.partidas[actual.hueco] = { avance: it.envio.datos.avance, datos: it.envio.datos.datos, origen: "dispositivo" }; }
          }
          // Si ha cambiado mientras el envío iba de camino, lo nuevo sigue pendiente.
          if (actual.n === it.n) u.items.splice(i, 1);
        } else if (s.que === "rechazado") {
          u.items.splice(i, 1);
          apuntarAviso("rechazo", (typeof s.x.mensaje === "string" ? s.x.mensaje.slice(0, 200) : "La hoja ha rechazado un elemento.") + " No se ha guardado.", p.usuario);
        } else if (s.que === "aplazado") {
          if (s.x.motivo === "tope") actual.espera = comienzoDeManana(ahoraDeGoogle());
          else if (s.x.motivo === "conflicto") actual.espera = "entrada";
          else if (s.x.motivo === "tipo") apuntarAviso("programa", MENSAJES.programa);
        } else {   // conflicto de partida: otro dispositivo guardó por su cuenta
          const c = s.x, hoja = { guardado: typeof c.guardado === "string" && FORMA_ID.test(c.guardado) ? c.guardado : "", avance: esEntero(c.avance, 0, 1e9) ? c.avance : 0, datos: esObjeto(c.datos) ? c.datos : null };
          const mia = { avance: it.envio.datos.avance, datos: it.envio.datos.datos };
          if (!hoja.guardado) return;
          const junta = hoja.datos ? juntarPartidas(actual.hueco, mia, hoja) : mia;
          actual.confirmado = hoja.guardado; actual.enviados = []; delete actual.ultimo;
          if (junta === hoja) u.items.splice(i, 1);
          else { prisa = true; actual.avance = junta.avance; actual.copia = { avance: junta.avance, datos: junta.datos }; actual.n = (actual.n || 0) + 1; actual.t = e.ahora(); }
          if (enSesion) {
            enSesion.bases[actual.hueco] = { confirmado: hoja.guardado };
            enSesion.partidas[actual.hueco] = { avance: junta.avance, datos: junta.datos, origen: junta === hoja ? "hoja" : "juntada" };
            if (junta !== mia) cargas.push({ hueco: actual.hueco, avance: junta.avance, datos: copia(junta.datos) });
          }
        }
      });
    });
    if (enSesion) guardarSesion();
    // El juego tiene que seguir con la partida que ha quedado (la de la hoja, o la juntada).
    cargas.forEach(carga => { if (delJuego.recibir) llamar(delJuego.recibir, carga); });
  }

  // Cuándo toca el próximo envío.
  function programar(pronto) {
    if (temporizador) { e.cancelar(temporizador); temporizador = null; }
    if (enCurso || parado || !conectado()) return;
    const lista = paquetes();
    if (!lista.length) {
      // Hay cosas de alguien que parece seguir dentro en otra pestaña: se vuelve a mirar cuando su latido caduque.
      if (esperaDeLatido > 0) temporizador = e.despues(() => { temporizador = null; programar(1000); }, esperaDeLatido + 1000);
      return;
    }
    const ahora = e.ahora(), ritmo = (sesion && sesion.ritmo) || TIEMPOS.ritmo;
    // Hay atraso si queda algo de quien ya no está, o más de un paquete: entonces no se espera el ritmo.
    const atraso = prisa || lista.length > 1 || !lista[0].conPase || lista[0].crudos.length > maximoPorEnvio;
    const espera = reintento.hasta > ahora ? reintento.hasta - ahora
      : Math.max(pronto === undefined ? 500 : pronto, ultimoEnvio + (atraso ? TIEMPOS.atraso : ritmo) * 1000 - ahora);
    temporizador = e.despues(() => { temporizador = null; enviar(); }, espera);
  }
  function pararTemporizadores() {
    if (temporizador) e.cancelar(temporizador);
    if (vigilante) e.cancelar(vigilante);
    temporizador = vigilante = null;
  }

  // «Enviar ahora», para el botón del maestro: no espera el ritmo y sube lo de todos.
  async function enviarAhora() {
    if (!conectado()) return { ok: false, error: "sin-cuaderno", mensaje: MENSAJES["sin-cuaderno"], pendientes: 0 };
    if (enCurso) await enCurso;
    const res = await enviar({ todos: true, forzado: true });
    const quedan = cuantosPendientes();
    const mensaje = !quedan ? "Todo está guardado en la hoja." : res.fallo === "red" ? "No hay conexión con la hoja. Lo pendiente se queda en este dispositivo y sube solo cuando vuelva."
      : res.fallo === "parado" && parado ? "La hoja no admite los envíos: " + (parado.mensaje || parado.error)
        : "Quedan " + quedan + " elementos por subir. Se siguen enviando solos.";
    return { ok: !quedan, pendientes: quedan, fallo: res.fallo, mensaje };
  }

  // El envío de cierre: lo termina el navegador aunque la página se cierre, pero admite poco (64 KiB, en bytes).
  // Lleva primero notas, sesión y destrezas, y la partida solo si cabe. No se sabe si llega: nada sale de la lista.
  function alOcultar() {
    if (!sesion || !conectado()) return false;
    guardarCopiasDePartida();
    // Al cerrar, el navegador avisa dos veces seguidas (página oculta y página que se va): basta un envío.
    if (e.ahora() - ultimoCierre < 3000) return false;
    const p = paquetes().find(x => x.conPase && x.juego === juego) || paquetes().find(x => x.conPase);
    if (!p) return false;
    const items = preparar(p, { cierre: true });
    if (!items.length) return false;
    const cuerpo = { v: VERSION, accion: "guardar", juego: p.juego, pase: p.permiso, items: items.map(x => x.envio) };
    const c = conexion();
    if (c.credencial) cuerpo.credencial = c.credencial;
    ultimoCierre = e.ahora();
    try { return e.baliza(c.puerta, JSON.stringify(cuerpo)) !== false; } catch (x) { return false; }
  }

  /* ── La marca: «Guardando…», «Guardado ✔», «Pendiente de guardar (3)» ── */
  function estado() {
    const c = conexion();
    if (!c) return { conectado: false, sesion: null, pendientes: 0, deOtros: 0, enviando: false, clase: "sin-cuaderno", texto: "", lleno: false, aviso: null };
    const s = sesion, todos = cuantosPendientes(), mios = s ? cuantosPendientes(s.usuario) : 0;
    const aviso = lleno ? { tipo: "memoria", texto: "No queda sitio para guardar en este dispositivo. Avisa a tu maestro." }
      : parado ? { tipo: "envio", texto: "La hoja no admite los envíos. Avisa a tu maestro." } : null;
    let clase = "fuera", texto = "";
    if (s) {
      if (lleno) { clase = "lleno"; texto = "No queda sitio para guardar. Avisa a tu maestro."; }
      else if (!mios) { clase = "guardado"; texto = "Guardado ✔"; }
      else if (enCurso) { clase = "guardando"; texto = "Guardando…"; }
      else { clase = "pendiente"; texto = "Pendiente de guardar (" + mios + ")"; }
    }
    return { conectado: true, sesion: s ? { usuario: s.usuario, nombre: nombreDeUsuario(s.usuario) } : null, pendientes: s ? mios : todos, deOtros: todos - mios, enviando: !!enCurso, clase, texto, lleno, aviso };
  }
  function alCambiar(funcion) { oyentes.add(funcion); llamar(funcion, estado()); return () => oyentes.delete(funcion); }
  function alSalir(funcion) { alSalirOyentes.add(funcion); return () => alSalirOyentes.delete(funcion); }
  function avisar() { if (oyentes.size) { const est = estado(); oyentes.forEach(f => llamar(f, est)); } }

  /* ── La zona del maestro ──────────────────────────────────────── */
  function resumen() {
    const c = conexion(), pend = leerPendientes();
    return {
      conectado: !!c, puerta: c ? "…" + finalDeLaPuerta(c.puerta) : "", delAula: !!(c && c.credencial), libro: c ? c.libro || "" : "", fin: c ? c.fin || "" : "",
      clases: clases(),
      pendientes: Object.keys(pend).filter(u => (pend[u].items || []).length).map(u => ({ usuario: u, nombre: nombreDeUsuario(u), cuantos: pend[u].items.length, conResguardo: !!pend[u].resguardo, esperaAlAlumno: !pend[u].resguardo || pend[u].items.some(x => x.espera === "entrada") })),
      avisos: leer(K.avisos, []), apartados: leer(K.apartado, []).map(a => ({ libro: a.libro, dia: a.dia, elementos: Object.keys(a.pendientes || {}).reduce((n, u) => n + ((a.pendientes[u].items || []).length), 0) })),
      parado: parado ? Object.assign({}, parado) : null, lleno,
    };
  }
  function avisos() { return leer(K.avisos, []); }
  function borrarAvisos() { quitar(K.avisos); avisar(); }
  function apartados() { return leer(K.apartado, []); }
  function borrarApartados() { quitar(K.apartado); avisar(); }
  // Para cambiar de puerta. Lo pendiente no se toca: si la puerta nueva es de otro libro, se apartará al saberlo.
  function desconectar() {
    if (sesion) cerrarSesion("desconectado");
    porConfirmar = null;
    try { e.memoriaDePestana.removeItem(K.sesion); } catch (x) { /* nada */ }
    quitar(K.conexion); quitar(K.clase); quitar(K.reloj);
    pararTemporizadores();
    avisar();
  }
  // «Borrar este dispositivo»: intenta enviar antes todo lo pendiente. Si queda algo sin confirmar, no borra: dice
  // cuántos elementos se perderían y devuelve una copia para descargar. Con «aunqueSePierda», borra.
  async function borrarDispositivo(opc = {}) {
    if (conectado() && cuantosPendientes()) {
      guardarCopiasDePartida();
      if (enCurso) await conTope(enCurso, TIEMPOS.salir);
      await conTope(enviar({ todos: true, forzado: true }), TIEMPOS.respuesta);
    }
    const pend = leerPendientes(), quedan = cuantosPendientes();
    if (quedan && !opc.aunqueSePierda) {
      const paraDescargar = {};
      Object.keys(pend).forEach(u => { if ((pend[u].items || []).length) paraDescargar[u] = { aula: pend[u].aula, items: pend[u].items }; });
      return { borrado: false, sePerderian: quedan, copia: { cuaderno: VERSION, libro: (conexion() || {}).libro || "", dia: hoy(), pendientes: paraDescargar } };
    }
    const habia = sesion;
    sesion = null; porConfirmar = null; enlace = null; parado = null; lleno = false;
    sombra.clear();
    pararTemporizadores();
    // Lo del cuaderno y lo que guardan los juegos con sus prefijos, incluidos los perfiles antiguos.
    const claves = clavesConPrefijo(e.memoria, ["cuaderno-"].concat(prefijosDeJuegos));
    claves.forEach(k => { try { e.memoria.removeItem(k); } catch (x) { /* nada */ } });
    clavesConPrefijo(e.memoriaDePestana, ["cuaderno-"].concat(prefijosDeJuegos)).forEach(k => { try { e.memoriaDePestana.removeItem(k); } catch (x) { /* nada */ } });
    if (habia) alSalirOyentes.forEach(f => llamar(f, { motivo: "borrado", usuario: habia.usuario }));
    avisar();
    return { borrado: true, claves: claves.length, sePerdieron: quedan };
  }

  /* ── Perfiles antiguos: el niño propone, el maestro acepta (apartado 6.5 del diseño) ── */
  const enlaces = {
    pedir(perfil) {
      const s = sesionParaApuntar();
      if (!s || typeof perfil !== "string" || !FORMA_CORTA.test(perfil)) return { ok: false };
      return modificar(K.enlaces, {}, todos => {
        const delJuegoActual = todos[juego] = todos[juego] || {};
        if (delJuegoActual[perfil] && delJuegoActual[perfil].usuario !== s.usuario) return { ok: false, motivo: "ocupado" };   // cada perfil, a un solo usuario
        Object.keys(delJuegoActual).forEach(k => { if (delJuegoActual[k].usuario === s.usuario && delJuegoActual[k].estado === "pedido") delete delJuegoActual[k]; });
        if (Object.keys(delJuegoActual).some(k => delJuegoActual[k].usuario === s.usuario)) return { ok: false, motivo: "ya-enlazado" };
        delJuegoActual[perfil] = { usuario: s.usuario, estado: "pedido" };
        return { ok: true };
      });
    },
    pedidos() { const t = leer(K.enlaces, {})[juego] || {}; return Object.keys(t).map(perfil => ({ perfil, usuario: t[perfil].usuario, nombre: nombreDeUsuario(t[perfil].usuario), estado: t[perfil].estado })); },
    aceptar(perfil) { return modificar(K.enlaces, {}, todos => { const x = (todos[juego] || {})[perfil]; if (!x) return { ok: false }; x.estado = "aceptado"; return { ok: true, usuario: x.usuario }; }); },
    rechazar(perfil) { return modificar(K.enlaces, {}, todos => { const habia = !!(todos[juego] || {})[perfil]; if (habia) delete todos[juego][perfil]; return { ok: habia }; }); },
    de(usuario) { const t = leer(K.enlaces, {})[juego] || {}; return Object.keys(t).find(k => t[k].usuario === usuario && t[k].estado === "aceptado") || null; },
  };

  /* ── La pantalla de entrada ya hecha (vive en entrada.js, que se carga solo si se usa) ── */
  async function pantallaDeEntrada(elemento, opcionesDePantalla) {
    const modulo = await import("./entrada.js");
    return modulo.pantallaDeEntrada(api, elemento, opcionesDePantalla);
  }

  /* ── Arranque ─────────────────────────────────────────────────── */
  function arrancar() {
    if (!e.memoria) return;   // sin memoria del navegador no hay cuaderno: el juego funciona sin él
    const c = conexion();
    // Pasado el fin de curso, la biblioteca borra sola del dispositivo lo que tenga del cuaderno.
    if (c && c.fin && FORMA_DIA.test(c.fin) && hoy() > c.fin) borrarLoDelCuaderno("fin-de-curso");
    mirarEnlace();
    mirarSesionGuardada();
    if (!conectado()) return;
    repasarOlvidos();
    // Al abrir cualquier juego en un dispositivo donde hay pendientes de alguien, suben solos.
    programar(1000 + 2000 * e.aleatorio());
  }
  function escuchar() {
    const v = e.ventana, d = e.documento;
    if (v && typeof v.addEventListener === "function") {
      v.addEventListener("online", () => { reintento = { hasta: 0, fallosDeRed: 0, vecesOcupado: 0 }; programar(5000 * e.aleatorio()); });
      v.addEventListener("pagehide", () => { alOcultar(); });
      v.addEventListener("storage", ev => { if (!ev || !ev.key || ev.key.indexOf("cuaderno-") === 0) { avisar(); programar(); } });
    }
    if (d && typeof d.addEventListener === "function") {
      d.addEventListener("visibilitychange", () => {
        if (d.visibilityState === "hidden") alOcultar();
        else { comprobarSesion(); programar(1000); }
      });
      ["pointerdown", "keydown", "touchstart"].forEach(tipo => d.addEventListener(tipo, actividad, { passive: true, capture: true }));
    }
  }

  const api = {
    juego, area,
    // conexión
    conectado, clases, enlacePendiente, aceptarEnlace, rechazarEnlace, probarConexion, desconectar,
    // entrar y salir
    pantallaDeEntrada, lista, listaGuardada, entrar, quien, salir, sesionPorConfirmar, seguir, noSoyYo, alSalir, actividad,
    usuarioSugerido: () => (sugerido ? { usuario: sugerido, nombre: nombreDeUsuario(sugerido) } : null),
    // apuntar
    partidaCambiada, apuntarResultado, apuntarNota, apuntarEvidencia, destrezas,
    // la marca y los envíos
    estado, alCambiar, enviarAhora, cuandoTermine: () => enCurso || Promise.resolve(null),
    // zona del maestro
    resumen, avisos, borrarAvisos, apartados, borrarApartados, borrarDispositivo, enlaces,
    // la escala común
    nota, notaEntera, calificacion, codigoDeCriterio: (criterio, curso) => codigoDeCriterio(area, curso || (sesion && sesion.curso) || "", criterio),
  };
  arrancar();
  escuchar();
  return api;
}
