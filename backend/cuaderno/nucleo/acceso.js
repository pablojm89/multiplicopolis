// Quién es quién: clases, usuarios, la entrada con contraseña y los bloqueos (diseño, apartados 3 y 4.2 a 4.4).
// Entrar no coge el turno de escritura: solo usa un cerrojo corto para contar los intentos.

import { JUEGOS, TIPOS, DURACION, FALLOS_SEGUIDOS, ESCALONES, LIMITES, HUECOS, AULAS_FALLIDAS, JUEGOS_CON_PROPUESTA } from "./constantes.js";
import { fallo, texto, numero, esSi, esEntero, isoDe, finDelDia, diaDeCelda, actualizadoParaViajar, horaDe, instanteDeHoja, sumarDias, FORMA_USUARIO, FORMA_AULA } from "./utiles.js";
import { textosIguales } from "./firma.js";
import { abrirTabla, columnaDe, filaDe, filasDe, ponerCampos, conEscritura, avisar } from "./tablas.js";
import { ajustesDe, huellaDe, salDe, marcaDe, hacerPase, hacerResguardo } from "./permisos.js";

/* ── Lo que se recuerda unos minutos ────────────────────────────
   Las clases, la lista de cada clase y la ficha de cada usuario se recuerdan cinco minutos en la memoria rápida,
   para no leer la hoja en cada guardado. Todo lo recordado lleva delante la «época» del libro, que está en la
   caja de secretos: cuando el maestro toca a mano «Alumnos» o «Clases» (una baja, una clase cerrada), la época
   cambia y lo recordado deja de valer al momento. */
function epocaDe(ctx) {
  if (ctx.epoca === undefined) { try { ctx.epoca = texto(ctx.e.caja.leer("epoca")) || "0"; } catch (x) { ctx.epoca = "0"; } }
  return ctx.epoca;
}
function recordar(ctx, clave, valor) {
  try { ctx.e.memoria.escribir(epocaDe(ctx) + ":" + clave, JSON.stringify(valor), DURACION.recuerdo); } catch (x) { /* la memoria rápida puede fallar */ }
}
function recuerdo(ctx, clave) {
  try { const s = ctx.e.memoria.leer(epocaDe(ctx) + ":" + clave); return s ? JSON.parse(s) : null; } catch (x) { return null; }
}
export function olvidar(ctx, clave) {
  try { ctx.e.memoria.borrar(epocaDe(ctx) + ":" + clave); } catch (x) { /* la memoria rápida puede fallar */ }
}

/* ── Clases ───────────────────────────────────────────────────── */
export function clasesDe(ctx, fresca) {
  const guardadas = fresca ? null : recuerdo(ctx, "clases");
  if (guardadas) return guardadas;
  const t = abrirTabla(ctx, "Clases");
  const lista = filasDe(ctx, t, indicesHasta(t.filas)).map(function (f) {
    return {
      aula: texto(f.aula), curso: texto(f.curso), estado: texto(f.estado).toLowerCase() || "abierta",
      t1: diaDeCelda(f.t1_hasta), t2: diaDeCelda(f.t2_hasta),
      de_casa: texto(f.de_casa).toLowerCase() === "todo" ? "todo" : "progreso",
      // Los juegos a los que el maestro admite, en esta clase, una nota ya calculada. Vacío: a ninguno.
      propuestas: texto(f.propuestas).toLowerCase().split(/[\s,;]+/).filter(function (j) { return JUEGOS_CON_PROPUESTA.indexOf(j) >= 0; }),
    };
  }).filter(function (c) { return c.aula; });
  recordar(ctx, "clases", lista);
  return lista;
}
function indicesHasta(n) { const out = []; for (let i = 1; i <= n; i++) out.push(i); return out; }

// La clase, si existe y está abierta; si no, error «aula».
export function claseAbierta(ctx, aula) {
  if (typeof aula !== "string" || !FORMA_AULA.test(aula)) throw fallo("aula");
  const c = clasesDe(ctx).filter(function (x) { return x.aula === aula; })[0];
  if (!c || c.estado !== "abierta") throw fallo("aula");
  return c;
}
// 1, 2 o 3 según las fechas de la clase; null si el maestro todavía no las ha escrito.
export function trimestreDe(clase, dia) {
  if (!clase || !clase.t1 || !clase.t2 || !dia) return null;
  return dia <= clase.t1 ? 1 : dia <= clase.t2 ? 2 : 3;
}

// Los trimestres de los que hoy se admite una nota ya calculada: el de ahora y, unos días después de acabar, el anterior.
export function trimestresAdmitidos(clase, dia) {
  const t = trimestreDe(clase, dia);
  if (!t) return [];
  const finDelAnterior = t === 2 ? clase.t1 : t === 3 ? clase.t2 : "";
  return finDelAnterior && dia <= sumarDias(finDelAnterior, DURACION.diasDeGracia) ? [t, t - 1] : [t];
}

/* ── Usuarios ─────────────────────────────────────────────────── */
// Los usuarios de una clase que pueden entrar (los de baja no salen).
export function usuariosDe(ctx, aula) {
  const guardados = recuerdo(ctx, "lista:" + aula);
  if (guardados) return guardados;
  const t = abrirTabla(ctx, "Alumnos");
  const aulas = columnaDe(ctx, t, "aula"), indices = [];
  aulas.forEach(function (a, i) { if (texto(a) === aula) indices.push(i + 1); });
  const lista = filasDe(ctx, t, indices).map(function (f) {
    return { usuario: texto(f.usuario), figura: numero(f.figura) || 0, estado: texto(f.estado).toLowerCase() || "activo" };
  }).filter(function (u) { return FORMA_USUARIO.test(u.usuario) && u.estado !== "baja"; });
  recordar(ctx, "lista:" + aula, lista);
  return lista;
}

// Todo lo que el programa sabe de un usuario. «fresca» lee la hoja (para entrar) y trae la huella;
// si no, vale lo recordado unos minutos (para guardar). null si el usuario no existe.
export function fichaDe(ctx, usuario, fresca) {
  if (!fresca) {
    const guardada = recuerdo(ctx, "ficha:" + usuario);
    if (guardada) return guardada;
  }
  const alumnos = abrirTabla(ctx, "Alumnos");
  const i = columnaDe(ctx, alumnos, "usuario").map(texto).indexOf(usuario);
  if (i < 0) return null;
  const a = filaDe(ctx, alumnos, i + 1);
  const accesos = abrirTabla(ctx, "Accesos");
  const j = columnaDe(ctx, accesos, "usuario").map(texto).indexOf(usuario);
  const acc = j < 0 ? {} : filaDe(ctx, accesos, j + 1);
  const ficha = {
    usuario: usuario, aula: texto(a.aula), curso: texto(a.curso), estado: texto(a.estado).toLowerCase() || "activo",
    figura: numero(a.figura) || 0, marca: marcaDe(texto(acc.huella)), cerrado: texto(acc.cerrado),
  };
  recordar(ctx, "ficha:" + usuario, ficha);
  const completa = Object.assign({}, ficha);
  completa.huella = texto(acc.huella);
  completa.bloqueos = texto(acc.bloqueos);
  completa.desbloquear = esSi(a.desbloquear);
  return completa;
}
export function olvidarUsuario(ctx, usuario, aula) {
  olvidar(ctx, "ficha:" + usuario);
  ctx.e.memoria.borrar("fallos:" + usuario + ":aula");
  ctx.e.memoria.borrar("fallos:" + usuario + ":casa");
  ctx.e.memoria.borrar("perdon:" + usuario);
  if (aula) olvidar(ctx, "lista:" + aula);
}

// Lo que hay que saber de quien trae un permiso bueno. Errores: «pase» (baja o contraseña cambiada) y «aula».
export function quienGuarda(ctx, permiso) {
  const ficha = fichaDe(ctx, permiso.usuario, false);
  if (!ficha || ficha.estado === "baja" || ficha.aula !== permiso.aula || ficha.marca !== permiso.marca) throw fallo("pase");
  const clase = claseAbierta(ctx, ficha.aula);
  return { ficha: ficha, clase: clase };
}

/* ── hola y lista ─────────────────────────────────────────────── */
export function hola(ctx) {
  const a = ajustesDe(ctx);
  return { abierto: !a.cerrado, libro: a.libro, fin: a.fin, juegos: JUEGOS.slice(), tipos: TIPOS.slice() };
}

// La clase que pide alguien desde fuera. Los códigos que no existen se cuentan: a partir de unos cuantos en una
// hora, alguien está probando códigos para dar con una clase, y se apunta en «Avisos».
function claseDePeticion(ctx, aula) {
  try { return claseAbierta(ctx, aula); } catch (err) {
    try {
      let c = JSON.parse(ctx.e.memoria.leer("aulas-fallidas") || "null");
      if (!c || !(ctx.ahora - c.desde < 3600000) || ctx.ahora < c.desde) c = { desde: ctx.ahora, n: 0 };
      c.n++;
      ctx.e.memoria.escribir("aulas-fallidas", JSON.stringify(c), 3600);
      if (c.n % AULAS_FALLIDAS === 0) {
        avisar(ctx, { tipo: "clases", veces: c.n, fijar: true, detalle: "Han llegado " + c.n + " códigos de clase que no existen en menos de una hora. Puede que alguien esté probando códigos para dar con una clase" });
      }
    } catch (x) { /* contar no puede estropear la respuesta */ }
    throw err;
  }
}

export function lista(ctx, peticion) {
  if (ajustesDe(ctx).cerrado) throw fallo("cerrado");
  const clase = claseDePeticion(ctx, peticion.aula);
  return {
    aula: clase.aula, curso: clase.curso,
    usuarios: usuariosDe(ctx, clase.aula).map(function (u) { return { usuario: u.usuario, figura: u.figura }; }),
  };
}

/* ── Bloqueos ───────────────────────────────────────────────────
   Los fallos de contraseña se cuentan en dos sitios. En la memoria rápida, que es inmediata pero olvida (a las
   seis horas sin tocarla, o cuando Google quiere). Y en la celda «bloqueos» de «Accesos», que no olvida: ahí
   queda, por cada origen (aula o casa), cuántos bloqueos lleva hoy ese usuario, cuántos fallos sueltos y hasta
   qué hora está bloqueado. Si la memoria tiene el dato, manda ella, que es más reciente; si no, vale la hoja.
     «casa 2026-12-02: 2 bloqueos, 3 fallos, hasta 17:05; aula 2026-12-02: 0 bloqueos, 1 fallos» */
const FORMA_DE_BLOQUEO = /^(aula|casa) (\d{4}-\d{2}-\d{2}): (\d+) bloqueos, (\d+) fallos(?:, hasta (\d{2}:\d{2}))?$/;
export function bloqueosDeCelda(celda) {
  const out = {};
  texto(celda).split(";").map(texto).forEach(function (trozo) {
    const m = FORMA_DE_BLOQUEO.exec(trozo);
    if (!m) return;
    const hasta = m[5] ? instanteDeHoja(m[2] + " " + m[5]) : 0;
    out[m[1]] = { dia: m[2], esc: Number(m[3]), n: Number(m[4]), hasta: hasta || 0, hora: m[5] || "" };
  });
  return out;
}
// La celda, con lo de hoy de ese origen cambiado. Lo de días pasados ya no dice nada y se quita.
function celdaConBloqueo(ctx, celda, origen, s) {
  const hoy = bloqueosDeCelda(celda), trozos = [];
  // La hora se redondea al minuto siguiente: si la memoria pierde el dato, el bloqueo dura como mucho un minuto de más.
  let hora = "";
  if (s.hasta > ctx.ahora) { const fin = Math.ceil(s.hasta / 60000) * 60000; hora = fin >= finDelDia(ctx.ahora) ? "23:59" : horaDe(fin); }
  hoy[origen] = { dia: ctx.hoy, esc: s.esc, n: s.n, hora: hora };
  ["aula", "casa"].forEach(function (o) {
    const b = hoy[o];
    if (!b || b.dia !== ctx.hoy || (!b.esc && !b.n && !b.hora)) return;
    trozos.push(o + " " + b.dia + ": " + b.esc + " bloqueos, " + b.n + " fallos" + (b.hora ? ", hasta " + b.hora : ""));
  });
  return trozos.join("; ");
}
function leerFallos(ctx, usuario, origen) {
  let s = null;
  try { s = JSON.parse(ctx.e.memoria.leer("fallos:" + usuario + ":" + origen) || "null"); } catch (x) { s = null; }
  return s && s.dia === ctx.hoy ? s : null;
}
function guardarFallos(ctx, usuario, origen, s) {
  try { ctx.e.memoria.escribir("fallos:" + usuario + ":" + origen, JSON.stringify(s), DURACION.fallos); } catch (x) { /* queda lo de la hoja */ }
}
function cerradoHoy(ctx, cerrado, origen) { return (", " + cerrado + ",").indexOf(", " + origen + " " + ctx.hoy + ",") >= 0; }
function textoDeEspera(segundos) {
  if (segundos === 60) return "Un minuto de espera";
  if (segundos === 3600) return "Una hora de espera";
  return Math.round(segundos / 60) + " minutos de espera";
}
const NUMERO_DE_FALLOS = ["Cinco", "Diez", "Quince", "Veinte"];

// Lo que una entrada tiene que dejar escrito en la hoja, en un solo turno de escritura: la casilla «desbloquear»
// desmarcada (y los bloqueos anteriores borrados), la cuenta de fallos de hoy y, si toca, el cierre hasta mañana.
// Devuelve false si no se consigue el turno: entonces queda solo lo de la memoria rápida.
function apuntarEnAccesos(ctx, usuario, origen, cambios) {
  const hecho = conEscritura(ctx, DURACION.esperaAviso, function () {
    const accesos = abrirTabla(ctx, "Accesos");
    const j = columnaDe(ctx, accesos, "usuario").map(texto).indexOf(usuario);
    if (j >= 0) {
      const fila = filaDe(ctx, accesos, j + 1), campos = {};
      let cerrado = cambios.desmarcar ? "" : texto(fila.cerrado), bloqueos = cambios.desmarcar ? "" : texto(fila.bloqueos);
      if (cambios.fallos) bloqueos = celdaConBloqueo(ctx, bloqueos, origen, cambios.fallos);
      if (cambios.cierre) {
        // Solo quedan los cierres de hoy: los de días pasados ya no dicen nada.
        const hoy = cerrado.split(",").map(texto).filter(function (x) { return x.slice(-10) === ctx.hoy && x !== origen + " " + ctx.hoy; });
        hoy.push(origen + " " + ctx.hoy);
        cerrado = hoy.join(", ");
      }
      if (cerrado !== texto(fila.cerrado)) campos.cerrado = cerrado;
      if (bloqueos !== texto(fila.bloqueos) && accesos.col.bloqueos) campos.bloqueos = bloqueos;
      if (Object.keys(campos).length) ponerCampos(ctx, accesos, j + 1, campos);
    }
    if (cambios.desmarcar) {
      const alumnos = abrirTabla(ctx, "Alumnos");
      const i = columnaDe(ctx, alumnos, "usuario").map(texto).indexOf(usuario);
      if (i >= 0 && alumnos.col.desbloquear) ponerCampos(ctx, alumnos, i + 1, { desbloquear: false });
    }
  });
  olvidar(ctx, "ficha:" + usuario);
  return hecho;
}

/* ── entrar ───────────────────────────────────────────────────── */
export function entrar(ctx, peticion) {
  const ajustes = ajustesDe(ctx);
  if (ajustes.cerrado) throw fallo("cerrado");
  if (typeof peticion.usuario !== "string" || typeof peticion.clave !== "string" || peticion.clave.length > LIMITES.clave) throw fallo("formato");
  if (peticion.invitado) throw fallo("formato", { mensaje: "Las parejas todavía no están disponibles en este cuaderno." });
  const clase = claseDePeticion(ctx, peticion.aula);
  const origen = typeof peticion.credencial === "string" && textosIguales(peticion.credencial, ajustes.credencial) ? "aula" : "casa";

  // Mismo mensaje para «no existe» y para «contraseña equivocada», y no se cuentan fallos de usuarios que no existen.
  const ficha = FORMA_USUARIO.test(peticion.usuario) ? fichaDe(ctx, peticion.usuario, true) : null;
  if (!ficha || ficha.aula !== clase.aula || ficha.estado === "baja" || !salDe(ficha.huella)) throw fallo("clave");

  const intento = huellaDe(ajustes.ingrediente, salDe(ficha.huella), peticion.clave);
  const acierta = textosIguales(intento, ficha.huella);
  const marcaDelIntento = intento.slice(-16);

  // El contador se mira y se cambia con un cerrojo corto: treinta intentos a la vez se cuentan de uno en uno.
  if (!ctx.e.cerrojo.coger("contador", DURACION.esperaContador)) throw fallo("ocupado");
  let espera = 0;
  const cambios = { desmarcar: false, fallos: null, cierre: false };
  try {
    // La casilla «desbloquear» perdona una sola vez. Si después no se consigue desmarcarla (la hoja está ocupada),
    // durante unos minutos se da por atendida: se sigue contando en la memoria y no se vuelve a perdonar.
    if (ficha.desbloquear) {
      cambios.desmarcar = true;
      if (!ctx.e.memoria.leer("perdon:" + ficha.usuario)) {
        ctx.e.memoria.borrar("fallos:" + ficha.usuario + ":aula");
        ctx.e.memoria.borrar("fallos:" + ficha.usuario + ":casa");
        ctx.e.memoria.escribir("perdon:" + ficha.usuario, "1", DURACION.perdon);
      }
    }
    const b = cambios.desmarcar ? null : bloqueosDeCelda(ficha.bloqueos)[origen];
    const enHoja = b && b.dia === ctx.hoy ? b : null;
    let s = leerFallos(ctx, ficha.usuario, origen);
    if (!s) s = { dia: ctx.hoy, n: enHoja ? enHoja.n : 0, esc: enHoja ? enHoja.esc : 0, hasta: enHoja ? enHoja.hasta : 0, ult: "" };
    else if (enHoja) s.esc = Math.max(s.esc, enHoja.esc);   // la hora exacta del bloqueo es la de la memoria; la de la hoja va redondeada
    const cerrado = !cambios.desmarcar && cerradoHoy(ctx, ficha.cerrado, origen);
    if (cerrado) espera = Math.ceil((finDelDia(ctx.ahora) - ctx.ahora) / 1000);
    else if (s.hasta > ctx.ahora) espera = Math.ceil((s.hasta - ctx.ahora) / 1000);
    else if (acierta) {
      s.n = 0; s.ult = "";
      guardarFallos(ctx, ficha.usuario, origen, s);
      if (enHoja && enHoja.n) cambios.fallos = { n: 0, esc: s.esc, hasta: 0 };   // los fallos sueltos dejan de contar
    } else if (s.ult === marcaDelIntento) espera = -1;   // la misma contraseña equivocada otra vez: no es un fallo nuevo
    else {
      s.n++; s.ult = marcaDelIntento; espera = -1;
      if (s.n >= FALLOS_SEGUIDOS) {
        const escalones = ESCALONES[origen], paso = escalones[Math.min(s.esc, escalones.length - 1)];
        s.esc++; s.n = 0; s.ult = "";
        cambios.cierre = paso === "dia";
        s.hasta = cambios.cierre ? finDelDia(ctx.ahora) : ctx.ahora + paso * 1000;
        espera = Math.ceil((s.hasta - ctx.ahora) / 1000);
        avisar(ctx, {
          tipo: "bloqueo", aula: ficha.aula, usuario: ficha.usuario,
          detalle: (NUMERO_DE_FALLOS[s.esc - 1] || "Muchas") + " contraseñas falladas desde " + (origen === "aula" ? "el aula" : "fuera del aula") + ". " +
            (cambios.cierre ? "Cerrado para " + (origen === "aula" ? "el aula" : "fuera") + " hasta mañana" : textoDeEspera(paso)),
        });
      }
      guardarFallos(ctx, ficha.usuario, origen, s);
      cambios.fallos = { n: s.n, esc: s.esc, hasta: s.hasta };
    }
  } finally { ctx.e.cerrojo.soltar("contador"); }

  // Lo que no puede olvidarse va también a la hoja. Si la hoja está ocupada, queda lo de la memoria rápida.
  if (cambios.desmarcar || cambios.fallos || cambios.cierre) {
    const hecho = apuntarEnAccesos(ctx, ficha.usuario, origen, cambios);
    if (hecho && cambios.desmarcar) ctx.e.memoria.borrar("perdon:" + ficha.usuario);
  }
  if (espera > 0) throw fallo("bloqueado", { espera: espera });
  if (espera < 0) throw fallo("clave");

  const pase = hacerPase(ajustes.firma, ficha, ctx.ahora);
  const esPantalla = ficha.estado === "pantalla";
  const juego = peticion.juego;
  return {
    pase: pase.texto, caduca: isoDe(pase.caduca), resguardo: hacerResguardo(ajustes.firma, ficha, ctx.ahora),
    usuario: ficha.usuario, aula: ficha.aula, curso: ficha.curso, estado: ficha.estado, donde: origen, de_casa: clase.de_casa,
    libro: ajustes.libro, trimestre: trimestreDe(clase, ctx.hoy),
    partidas: esPantalla ? [] : partidasDe(ctx, ficha.usuario, juego),
    destrezas: esPantalla ? [] : destrezasDe(ctx, ficha.usuario),
    tipos: TIPOS.slice(), ritmo: ajustes.ritmo,
  };
}

/* ── Lo que trae la entrada ───────────────────────────────────── */
// El texto de una partida está repartido en celdas que empiezan por «~», desde la columna «datos» hacia la derecha.
export function datosDePartida(t, fila) {
  if (!t.col.datos) return null;
  const junto = fila._cruda.slice(t.col.datos - 1).map(function (c) { c = String(c === null || c === undefined ? "" : c); return c.charAt(0) === "~" ? c.slice(1) : c; }).join("");
  if (!junto) return null;
  try { return JSON.parse(junto); } catch (x) { return null; }
}
export function partidaParaViajar(t, fila) {
  return {
    hueco: texto(fila.hueco), guardado: texto(fila.guardado), avance: numero(fila.avance) || 0,
    actualizado: actualizadoParaViajar(fila.actualizado), datos: datosDePartida(t, fila),
  };
}
function partidasDe(ctx, usuario, juego) {
  const t = abrirTabla(ctx, "Partidas");
  const usuarios = columnaDe(ctx, t, "usuario"), juegos = columnaDe(ctx, t, "juego"), indices = [];
  usuarios.forEach(function (u, i) { if (texto(u) === usuario && texto(juegos[i]) === juego) indices.push(i + 1); });
  return filasDe(ctx, t, indices).map(function (f) { return partidaParaViajar(t, f); })
    .filter(function (p) { return p.datos !== null && HUECOS.indexOf(p.hueco) >= 0; });
}
function destrezasDe(ctx, usuario) {
  const t = abrirTabla(ctx, "Destrezas");
  const indices = [];
  columnaDe(ctx, t, "usuario").forEach(function (u, i) { if (texto(u) === usuario) indices.push(i + 1); });
  return filasDe(ctx, t, indices).map(function (f) {
    // Si el maestro ha escrito su nivel, es el que reciben los juegos.
    const delMaestro = numero(f.nivel_maestro);
    return {
      juego: texto(f.juego), area: texto(f.area), destreza: texto(f.destreza), nombre: texto(f.nombre),
      nivel: esEntero(delMaestro, 0, 4) ? delMaestro : numero(f.nivel) || 0, estado: texto(f.estado),
      aciertos: numero(f.aciertos) || 0, intentos: numero(f.intentos) || 0, dias: numero(f.dias) || 0, ultimo_dia: texto(f.ultimo_dia).slice(0, 10),
    };
  });
}
