// Lo que hace el maestro desde el menú «Cuaderno» de la hoja (diseño, apartado 1.2). Nada de esto se puede pedir
// por la puerta pública: no hay ninguna acción del protocolo que llegue aquí.
// Cada función recibe el entorno (almacén, caja de secretos, memoria rápida, cerrojo, reloj y azar) y devuelve
// datos; enseñarlos (cuadros, tarjetas) es cosa del adaptador.

import { PESTANAS, DURACION, RITMO_POR_DEFECTO, JUEGOS, AREA_DE_JUEGO } from "./constantes.js";
import { ANIMALES, PALABRAS } from "./palabras.js";
import { fallo, texto, numero, esSi, esNo, esDia, diaDe, diaDeLaSemana, notaEntera, calificacionDe, criterioCorto, enteroAlAzar, textoAlAzar, barajar, FORMA_USUARIO, FORMA_AULA } from "./utiles.js";
import { nuevoContexto, abrirTabla, recordarEsquema, columnaDe, filasDe, ponerCampos, anadirFilas, borrarFilasDe, conEscritura, avisar } from "./tablas.js";
import { secretoNuevo, huellaNueva, ajustesDe } from "./permisos.js";
import { clasesDe, trimestreDe, olvidarUsuario } from "./acceso.js";

function conTurno(ctx, tarea) {
  let resultado;
  if (!conEscritura(ctx, DURACION.esperaEscribir, function () { resultado = tarea(); })) throw fallo("ocupado");
  return resultado;
}
function todas(t) { const out = []; for (let i = 1; i <= t.filas; i++) out.push(i); return out; }
function indicesDonde(columna, prueba) { const out = []; columna.forEach(function (v, i) { if (prueba(texto(v))) out.push(i + 1); }); return out; }

/* ── Preparar ─────────────────────────────────────────────────── */
// Crea las pestañas que falten con sus cabeceras, completa las columnas que una versión nueva traiga de más y,
// solo la primera vez, genera los secretos del libro. Nunca vuelve a generar un secreto que ya existe.
export function preparar(entorno, opciones) {
  const ctx = nuevoContexto(entorno), op = opciones || {};
  const caja = entorno.caja, almacen = entorno.almacen;
  const haySecretos = !!caja.leer("ingrediente");
  if (op.fin !== undefined && op.fin !== "" && !esDia(op.fin)) throw new Error("La fecha de fin de curso tiene que ser un día, como 2027-09-30.");
  // Huellas sin ingrediente secreto: el libro es una copia de otro, y ninguna contraseña valdría.
  if (!haySecretos && !op.aceptarCopia && almacen.existe("Accesos") && almacen.tamano("Accesos").filas > 1) {
    return { copia: true, creadas: [], secretos: false, mensaje: "Este libro es una copia: hay que generar contraseñas nuevas." };
  }
  return conTurno(ctx, function () {
    const creadas = [];
    Object.keys(PESTANAS).forEach(function (nombre) {
      const def = PESTANAS[nombre];
      if (!almacen.existe(nombre)) {
        almacen.crear(nombre, def.programa.concat(def.maestro), { gris: !!def.gris });
        creadas.push(nombre);
      } else {
        // Una pestaña con ese nombre pero vacía del todo: se le pone la cabecera.
        if (almacen.tamano(nombre).filas === 0) almacen.escribir(nombre, 1, 1, [def.programa.concat(def.maestro)]);
        const t = abrirTabla(ctx, nombre);
        // Una columna del maestro que ya no esté se vuelve a poner al final.
        def.maestro.forEach(function (c) {
          if (!t.col[c]) { almacen.escribir(nombre, 1, almacen.tamano(nombre).columnas + 1, [[c]]); }
        });
      }
      recordarEsquema(ctx, nombre);
    });
    if (!haySecretos) {
      caja.escribir("ingrediente", secretoNuevo(entorno.azar, 43));
      caja.escribir("firma", secretoNuevo(entorno.azar, 43));
      caja.escribir("credencial", secretoNuevo(entorno.azar, 32));
      caja.escribir("libro", "b-" + textoAlAzar(entorno.azar, 8, "abcdefghjkmnpqrstuvwxyz23456789"));
      caja.escribir("ritmo", String(RITMO_POR_DEFECTO));
    }
    if (op.fin) caja.escribir("fin", op.fin);
    else if (!caja.leer("fin")) {
      // Por defecto, el 30 de septiembre que cierra este curso escolar.
      const hoy = ctx.hoy, anio = Number(hoy.slice(0, 4)) + (hoy.slice(5, 7) >= "09" ? 1 : 0);
      caja.escribir("fin", anio + "-09-30");
    }
    entorno.memoria.borrar("clases");
    return { copia: false, creadas: creadas, secretos: !haySecretos, libro: caja.leer("libro"), fin: caja.leer("fin") };
  });
}

// Lo que el menú enseña del libro. No devuelve ningún secreto.
export function estadoDelLibro(entorno) {
  const caja = entorno.caja, hoy = diaDe(entorno.reloj());
  const fin = caja.leer("fin") || "";
  return {
    preparado: !!caja.leer("ingrediente"), cerrado: caja.leer("cerrado") === "si", libro: caja.leer("libro") || "", fin: fin,
    ritmo: Number(caja.leer("ritmo")) || RITMO_POR_DEFECTO,
    pasadoDeFecha: !!fin && hoy > fin,   // si en octubre el libro sigue existiendo, el menú lo recuerda
  };
}

/* ── Clases, usuarios y contraseñas ───────────────────────────── */
function usuariosUsados(ctx) {
  const usados = {};
  columnaDe(ctx, abrirTabla(ctx, "Alumnos"), "usuario").forEach(function (u) { usados[texto(u)] = true; });
  return usados;
}
function usuarioNuevo(azar, usados) {
  for (let k = 0; k < 2000; k++) {
    const u = ANIMALES[enteroAlAzar(azar, ANIMALES.length)] + "-" + (10 + enteroAlAzar(azar, 90));
    if (!usados[u]) { usados[u] = true; return u; }
  }
  throw new Error("No quedan usuarios libres en este libro.");
}
// Una palabra corta y dos cifras: 50.000 combinaciones. La genera el programa; el niño no la elige.
function claveNueva(azar) {
  const cifras = enteroAlAzar(azar, 100);
  return PALABRAS[enteroAlAzar(azar, PALABRAS.length)] + (cifras < 10 ? "0" : "") + cifras;
}

// Crea usuarios en una clase. Las filas de «Alumnos», las de «Accesos» y las tarjetas van en tres órdenes al azar
// distintos, y el número de tarjeta no se guarda en ningún sitio.
function crearUsuarios(ctx, clase, cuantos, usuarioDePantalla) {
  const azar = ctx.e.azar, ingrediente = ajustesDe(ctx).ingrediente;
  const usados = usuariosUsados(ctx), nuevos = [];
  for (let i = 0; i < cuantos; i++) nuevos.push({ usuario: usuarioNuevo(azar, usados), clave: claveNueva(azar), estado: "activo", figura: 1 + enteroAlAzar(azar, 24) });
  const pantalla = usuarioDePantalla ? { usuario: usuarioDePantalla, clave: claveNueva(azar), estado: "pantalla", figura: 0 } : null;
  const todos = pantalla ? nuevos.concat([pantalla]) : nuevos;
  anadirFilas(ctx, abrirTabla(ctx, "Alumnos"), barajar(azar, nuevos).concat(pantalla ? [pantalla] : []).map(function (u) {
    return { usuario: u.usuario, aula: clase.aula, curso: clase.curso, estado: u.estado, figura: u.figura, alta: ctx.hoy, desbloquear: false };
  }));
  anadirFilas(ctx, abrirTabla(ctx, "Accesos"), barajar(azar, todos).map(function (u) {
    return { usuario: u.usuario, huella: huellaNueva(azar, ingrediente, u.clave), cambiada: ctx.hoy, cerrado: "" };
  }));
  ctx.e.memoria.borrar("lista:" + clase.aula);
  return {
    aula: clase.aula, curso: clase.curso,
    tarjetas: barajar(azar, nuevos).map(function (u, i) { return { tarjeta: i + 1, usuario: u.usuario, clave: u.clave }; }),
    pantalla: pantalla ? { usuario: pantalla.usuario, clave: pantalla.clave } : null,
  };
}

// «Nueva clase»: grupo («5B»), curso (1 a 6) y cuántos alumnos. Un aula es siempre un grupo-clase entero.
export function nuevaClase(entorno, datos) {
  const ctx = nuevoContexto(entorno);
  const grupo = String(datos.grupo || "").toUpperCase().normalize("NFD").replace(/[^A-Z0-9]/g, "").slice(0, 8);
  const curso = String(datos.curso), cuantos = Number(datos.alumnos), reserva = datos.reserva === undefined ? 2 : Number(datos.reserva);
  if (!grupo) throw new Error("El grupo tiene que tener letras o cifras, como 5B.");
  if (!/^[1-6]$/.test(curso)) throw new Error("El curso tiene que ser un número del 1 al 6.");
  if (!(cuantos >= 1 && cuantos <= 40 && Math.floor(cuantos) === cuantos) || !(reserva >= 0 && reserva <= 5)) throw new Error("Una clase tiene entre 1 y 40 alumnos.");
  return conTurno(ctx, function () {
    // La cola al azar hace que el código de la clase no se pueda adivinar.
    const aula = grupo + "-" + textoAlAzar(entorno.azar, 4, "abcdefghjkmnpqrstuvwxyz23456789");
    anadirFilas(ctx, abrirTabla(ctx, "Clases"), [{ aula: aula, curso: curso, estado: "abierta", t1_hasta: "", t2_hasta: "", de_casa: "progreso", creada: ctx.hoy }]);
    entorno.memoria.borrar("clases");
    const usados = usuariosUsados(ctx);
    let pantalla = "pantalla-" + grupo.toLowerCase();
    while (usados[pantalla]) pantalla = "pantalla-" + grupo.toLowerCase().slice(0, 7) + enteroAlAzar(entorno.azar, 10);
    const r = crearUsuarios(ctx, { aula: aula, curso: curso }, cuantos + reserva, pantalla);
    r.grupo = grupo;
    return r;
  });
}

function claseDelLibro(ctx, aula) {
  const c = clasesDe(ctx, true).filter(function (x) { return x.aula === aula; })[0];
  if (!c) throw new Error("No hay ninguna clase con ese código en la pestaña Clases.");
  return c;
}

export function anadirAlumnos(entorno, datos) {
  const ctx = nuevoContexto(entorno), cuantos = Number(datos.cuantos);
  if (!(cuantos >= 1 && cuantos <= 40 && Math.floor(cuantos) === cuantos)) throw new Error("Se pueden añadir entre 1 y 40 alumnos de una vez.");
  return conTurno(ctx, function () { return crearUsuarios(ctx, claseDelLibro(ctx, String(datos.aula)), cuantos, ""); });
}

// Da contraseñas nuevas a los usuarios que se digan. Anula al instante sus permisos (cambia la marca de su huella).
function clavesNuevas(ctx, usuarios) {
  const ingrediente = ajustesDe(ctx).ingrediente, accesos = abrirTabla(ctx, "Accesos");
  const enHoja = columnaDe(ctx, accesos, "usuario").map(texto), out = [];
  usuarios.forEach(function (u) {
    const clave = claveNueva(ctx.e.azar), campos = { usuario: u, huella: huellaNueva(ctx.e.azar, ingrediente, clave), cambiada: ctx.hoy, cerrado: "" };
    const i = enHoja.indexOf(u);
    if (i >= 0) ponerCampos(ctx, accesos, i + 1, campos); else anadirFilas(ctx, accesos, [campos]);
    olvidarUsuario(ctx, u);
    out.push({ usuario: u, clave: clave });
  });
  return out;
}

export function nuevaClave(entorno, datos) {
  const ctx = nuevoContexto(entorno), usuario = texto(datos.usuario);
  return conTurno(ctx, function () {
    if (!usuariosUsados(ctx)[usuario] || !FORMA_USUARIO.test(usuario)) throw new Error("Ese usuario no está en la pestaña Alumnos.");
    return clavesNuevas(ctx, [usuario])[0];
  });
}

// «Volver a generar las tarjetas de esta clase»: contraseñas nuevas para todos los que no estén de baja.
export function regenerarTarjetas(entorno, datos) {
  const ctx = nuevoContexto(entorno);
  return conTurno(ctx, function () {
    const clase = claseDelLibro(ctx, String(datos.aula)), alumnos = abrirTabla(ctx, "Alumnos");
    const filas = filasDe(ctx, alumnos, indicesDonde(columnaDe(ctx, alumnos, "aula"), function (a) { return a === clase.aula; }))
      .filter(function (f) { return texto(f.estado).toLowerCase() !== "baja"; });
    const deAlumno = filas.filter(function (f) { return texto(f.estado).toLowerCase() !== "pantalla"; }).map(function (f) { return texto(f.usuario); });
    const dePantalla = filas.filter(function (f) { return texto(f.estado).toLowerCase() === "pantalla"; }).map(function (f) { return texto(f.usuario); });
    const claves = clavesNuevas(ctx, barajar(entorno.azar, deAlumno)), pantalla = clavesNuevas(ctx, dePantalla.slice(0, 1))[0] || null;
    return {
      aula: clase.aula, curso: clase.curso, grupo: clase.aula.split("-")[0],
      tarjetas: claves.map(function (c, i) { return { tarjeta: i + 1, usuario: c.usuario, clave: c.clave }; }), pantalla: pantalla,
    };
  });
}

/* ── Desbloquear ──────────────────────────────────────────────── */
function desbloquearA(ctx, quienes) {
  const accesos = abrirTabla(ctx, "Accesos"), alumnos = abrirTabla(ctx, "Alumnos");
  const cerrados = columnaDe(ctx, accesos, "cerrado");
  columnaDe(ctx, accesos, "usuario").forEach(function (u, i) {
    if (quienes[texto(u)] && texto(cerrados[i])) ponerCampos(ctx, accesos, i + 1, { cerrado: "" });
  });
  if (alumnos.col.desbloquear) {
    const casillas = columnaDe(ctx, alumnos, "desbloquear");
    columnaDe(ctx, alumnos, "usuario").forEach(function (u, i) {
      if (quienes[texto(u)] && esSi(casillas[i])) ponerCampos(ctx, alumnos, i + 1, { desbloquear: false });
    });
  }
  Object.keys(quienes).forEach(function (u) { olvidarUsuario(ctx, u); });
  return Object.keys(quienes).length;
}
export function desbloquear(entorno, datos) {
  const ctx = nuevoContexto(entorno), quienes = {};
  quienes[texto(datos.usuario)] = true;
  return conTurno(ctx, function () { return desbloquearA(ctx, quienes); });
}
export function desbloquearClase(entorno, datos) {
  const ctx = nuevoContexto(entorno);
  return conTurno(ctx, function () {
    const alumnos = abrirTabla(ctx, "Alumnos"), aulas = columnaDe(ctx, alumnos, "aula"), quienes = {};
    columnaDe(ctx, alumnos, "usuario").forEach(function (u, i) { if (texto(aulas[i]) === String(datos.aula)) quienes[texto(u)] = true; });
    return desbloquearA(ctx, quienes);
  });
}
// Atiende las casillas «desbloquear» que el maestro haya marcado en «Alumnos» (pensado para el móvil).
export function atenderCasillas(entorno) {
  const ctx = nuevoContexto(entorno);
  if (!entorno.almacen.existe("Alumnos")) return 0;
  const alumnos = abrirTabla(ctx, "Alumnos");
  if (!alumnos.col.desbloquear) return 0;
  const casillas = columnaDe(ctx, alumnos, "desbloquear"), usuarios = columnaDe(ctx, alumnos, "usuario"), quienes = {};
  casillas.forEach(function (c, i) { if (esSi(c)) quienes[texto(usuarios[i])] = true; });
  if (!Object.keys(quienes).length) return 0;
  return conTurno(ctx, function () { return desbloquearA(ctx, quienes); });
}

/* ── Secretos y ajustes ───────────────────────────────────────── */
// «Cerrar todas las sesiones»: cambia la clave de firma; todos los pases y resguardos dejan de valer al instante.
export function cerrarSesiones(entorno) {
  ajustesDe(nuevoContexto(entorno));
  entorno.caja.escribir("firma", secretoNuevo(entorno.azar, 43));
  return true;
}
// «Credencial de aula nueva»: hay que volver a abrir el enlace del aula en cada dispositivo.
export function credencialNueva(entorno) {
  ajustesDe(nuevoContexto(entorno));
  entorno.caja.escribir("credencial", secretoNuevo(entorno.azar, 32));
  return true;
}
export function cerrarCurso(entorno, datos) {
  ajustesDe(nuevoContexto(entorno));
  entorno.caja.escribir("cerrado", datos && datos.abrir ? "no" : "si");
  return true;
}
export function ponerRitmo(entorno, datos) {
  const ritmo = Number(datos.ritmo);
  if (!(ritmo >= 30 && ritmo <= 3600) || Math.floor(ritmo) !== ritmo) throw new Error("El ritmo son los segundos entre dos envíos: un número entre 30 y 3600.");
  entorno.caja.escribir("ritmo", String(ritmo));
  return ritmo;
}

// Los dos enlaces de una clase para un juego. La conexión va detrás de la almohadilla, que el navegador no manda
// a los servidores de GitHub. El enlace del aula lleva la credencial: no se le da a nadie.
export function enlacesDeClase(entorno, datos) {
  const ctx = nuevoContexto(entorno), credencial = ajustesDe(ctx).credencial;
  const aula = String(datos.aula), puerta = String(datos.puerta || ""), juego = String(datos.juego || "").split("#")[0];
  if (!FORMA_AULA.test(aula)) throw new Error("Ese código de clase no tiene la forma esperada.");
  if (!/^https:\/\//.test(puerta) || !/^https?:\/\//.test(juego)) throw new Error("Hacen falta la dirección de la puerta y la del juego.");
  const comun = juego + "#cuaderno=3&puerta=" + encodeURIComponent(puerta) + "&aula=" + encodeURIComponent(aula);
  const sinCola = puerta.replace(/\/(exec|dev)$/, "");
  return { delAula: comun + "&credencial=" + encodeURIComponent(credencial), paraFamilias: comun, finalDeLaPuerta: sinCola.slice(-3) };
}

/* ── Lo de un alumno: copia y borrado ─────────────────────────── */
function filasDeUsuario(ctx, nombre, usuario) {
  const t = abrirTabla(ctx, nombre);
  let indices = indicesDonde(columnaDe(ctx, t, "usuario"), function (u) { return u === usuario; });
  if (nombre === "Partidas") {
    // También las partidas de pareja que otros guardan con su usuario.
    indices = indices.concat(indicesDonde(columnaDe(ctx, t, "hueco"), function (h) { return h === "con-" + usuario; }).filter(function (i) { return indices.indexOf(i) < 0; }));
  }
  return { t: t, indices: indices };
}
const PESTANAS_CON_USUARIO = ["Alumnos", "Accesos", "Notas", "Destrezas", "Sesiones", "Evidencias", "Partidas", "Resumen", "Avisos"];

// «Copia de lo de este alumno»: una pestaña nueva con todas sus filas (de «Accesos», solo el día de su contraseña).
export function copiaDeAlumno(entorno, datos) {
  const ctx = nuevoContexto(entorno), usuario = texto(datos.usuario);
  if (!FORMA_USUARIO.test(usuario)) throw new Error("Ese usuario no tiene la forma esperada.");
  return conTurno(ctx, function () {
    const matriz = [];
    let total = 0;
    PESTANAS_CON_USUARIO.forEach(function (nombre) {
      const r = filasDeUsuario(ctx, nombre, usuario);
      if (!r.indices.length) return;
      const cabecera = Object.keys(r.t.col).sort(function (a, b) { return r.t.col[a] - r.t.col[b]; }).filter(function (c) { return !(nombre === "Accesos" && c === "huella"); });
      matriz.push([nombre]);
      matriz.push(cabecera);
      filasDe(ctx, r.t, r.indices).forEach(function (f) {
        const fila = cabecera.map(function (c) { return f[c]; });
        if (nombre === "Partidas") f._cruda.slice(r.t.col.datos).forEach(function (x) { fila.push(x); });
        matriz.push(fila);
        total++;
      });
      matriz.push([]);
    });
    let nombreNuevo = "Copia " + usuario;
    for (let n = 2; entorno.almacen.existe(nombreNuevo); n++) nombreNuevo = "Copia " + usuario + " (" + n + ")";
    entorno.almacen.crear(nombreNuevo, ["Copia de lo de " + usuario, ctx.hoy], {});
    const ancho = matriz.reduce(function (a, f) { return Math.max(a, f.length); }, 1);
    matriz.forEach(function (f) { while (f.length < ancho) f.push(""); });
    if (matriz.length) entorno.almacen.escribir(nombreNuevo, 3, 1, matriz);
    return { pestana: nombreNuevo, filas: total };
  });
}

// «Borrar a este alumno»: quita sus filas de todas las pestañas. Devuelve lo que queda por hacer a mano.
export function borrarAlumno(entorno, datos) {
  const ctx = nuevoContexto(entorno), usuario = texto(datos.usuario);
  if (!FORMA_USUARIO.test(usuario)) throw new Error("Ese usuario no tiene la forma esperada.");
  return conTurno(ctx, function () {
    const borradas = {};
    let aula = "";
    PESTANAS_CON_USUARIO.forEach(function (nombre) {
      const r = filasDeUsuario(ctx, nombre, usuario);
      if (nombre === "Alumnos" && r.indices.length) aula = texto(filasDe(ctx, r.t, [r.indices[0]])[0].aula);
      borradas[nombre] = r.indices.length;
      borrarFilasDe(ctx, r.t, r.indices);
    });
    olvidarUsuario(ctx, usuario, aula);
    const pasos = [
      "Borra su fila de la llave (libro «Mi vista» o papel) y de tu copia de contraseñas.",
      "Borra cualquier descarga o copia que tengas con sus datos.",
      "Apunta la fecha de hoy como fecha del borrado.",
    ];
    if (entorno.almacen.existe("Copia " + usuario)) pasos.unshift("Borra a mano la pestaña «Copia " + usuario + "» de este libro.");
    return { borradas: borradas, pasos: pasos };
  });
}

/* ── Resumen ────────────────────────────────────────────────────
   Una fila por alumno, criterio, trimestre y juego. Se actualiza cada fila en su sitio: no se borra ni se
   reordena, para no descolocar lo que el maestro haya escrito a la derecha. */
export function actualizarResumen(entorno) {
  const ctx = nuevoContexto(entorno);
  return conTurno(ctx, function () {
    const clases = {};
    clasesDe(ctx, true).forEach(function (c) { clases[c.aula] = c; });
    const notas = abrirTabla(ctx, "Notas"), filasNotas = filasDe(ctx, notas, todas(notas));
    const grupos = {}, orden = [], sinFechas = {}, notasPorDia = {};
    const hace14 = diaDe(ctx.ahora - 14 * 86400000);
    filasNotas.forEach(function (f) {
      const codigo = texto(f.codigo), usuario = texto(f.usuario), juego = texto(f.juego), aula = texto(f.aula);
      const tipo = texto(f.tipo), donde = texto(f.donde), fecha = texto(f.fecha).slice(0, 10);
      if (donde === "aula" && tipo !== "propuesta" && fecha >= hace14) {
        const kd = [fecha, aula, usuario, juego].join("|");
        notasPorDia[kd] = (notasPorDia[kd] || 0) + 1;
      }
      if (!codigo || !usuario) return;
      let trimestre = null;
      if (tipo === "propuesta") { const m = /-t([123])$/.exec(texto(f.id)); trimestre = m ? Number(m[1]) : null; }
      else trimestre = trimestreDe(clases[aula], fecha);
      if (!trimestre) { sinFechas[aula] = true; return; }
      // «cuenta» vacía significa «lo que diga la regla»: cuenta lo hecho en el aula que no sea de tipo inicial.
      const cuenta = esSi(f.cuenta) ? true : esNo(f.cuenta) ? false : donde === "aula" && tipo !== "inicial";
      if (!cuenta) return;
      let valor = numero(f.nota_maestro);
      if (valor === "") valor = numero(f.nota);
      if (valor === "") return;
      valor = Math.min(10, Math.max(1, valor));
      const k = [usuario, codigo, trimestre, juego].join("|");
      if (!grupos[k]) {
        grupos[k] = { aula: aula, usuario: usuario, curso: texto(f.curso), area: texto(f.area), codigo: codigo, criterio: texto(f.criterio) || criterioCorto(codigo) || "", trimestre: trimestre, juego: juego, decimas: [], delJuego: "" };
        orden.push(k);
      }
      if (tipo === "propuesta") grupos[k].delJuego = notaEntera(valor); else grupos[k].decimas.push(Math.round(valor * 10));
    });

    const resumen = abrirTabla(ctx, "Resumen"), filasResumen = filasDe(ctx, resumen, todas(resumen)), sitio = {};
    filasResumen.forEach(function (f) { sitio[[texto(f.usuario), texto(f.codigo), texto(f.trimestre), texto(f.juego)].join("|")] = f; });
    const calculados = ["n_notas", "media", "del_juego", "nota", "calificacion", "origen"];
    const nuevas = [];
    let cambiadas = 0;
    orden.forEach(function (k) {
      const g = grupos[k], n = g.decimas.length;
      const mediaDecimas = n ? Math.floor(g.decimas.reduce(function (a, b) { return a + b; }, 0) / n + 0.5) : 0;
      // La nota entera que pide Séneca: la del juego si existe y, si no, la media con los medios hacia arriba.
      const nota = g.delJuego !== "" ? g.delJuego : n ? Math.floor((mediaDecimas + 5) / 10) : "";
      const campos = {
        n_notas: n || "", media: n ? mediaDecimas / 10 : "", del_juego: g.delJuego, nota: nota,
        calificacion: nota === "" ? "" : calificacionDe(nota), origen: g.delJuego !== "" ? "juego" : n ? "media" : "",
      };
      const f = sitio[k];
      if (!f) {
        nuevas.push(Object.assign({ aula: g.aula, usuario: g.usuario, curso: g.curso, area: g.area, codigo: g.codigo, criterio: g.criterio, trimestre: g.trimestre, juego: g.juego, actualizado: ctx.hoy }, campos));
        return;
      }
      f._visto = true;
      if (calculados.some(function (c) { return texto(f[c]) !== texto(campos[c]); })) {
        campos.actualizado = ctx.hoy;
        ponerCampos(ctx, resumen, f._fila, campos);
        cambiadas++;
      }
    });
    // Una fila que ya no tiene ninguna nota que cuente se queda en su sitio, pero vacía.
    filasResumen.forEach(function (f) {
      if (f._visto || !texto(f.usuario) || sinFechas[texto(f.aula)] || calculados.every(function (c) { return texto(f[c]) === ""; })) return;
      ponerCampos(ctx, resumen, f._fila, { n_notas: "", media: "", del_juego: "", nota: "", calificacion: "", origen: "", actualizado: ctx.hoy });
      cambiadas++;
    });
    anadirFilas(ctx, resumen, nuevas);

    // Lo que conviene mirar, en «Avisos» (se fija la cuenta: repetir el resumen no la hace crecer).
    Object.keys(sinFechas).forEach(function (aula) {
      avisar(ctx, { tipo: "trimestres", aula: aula, fijar: true, detalle: "Faltan las fechas de los trimestres en la pestaña Clases. El resumen no se calcula para esta clase" });
    });
    const sesiones = abrirTabla(ctx, "Sesiones");
    const sf = columnaDe(ctx, sesiones, "fecha"), sa = columnaDe(ctx, sesiones, "aula"), su = columnaDe(ctx, sesiones, "usuario"),
      sj = columnaDe(ctx, sesiones, "juego"), sd = columnaDe(ctx, sesiones, "donde");
    const haySesion = {}, porClaseYDia = {};
    for (let r = 0; r < sf.length; r++) {
      const fecha = texto(sf[r]).slice(0, 10), aula = texto(sa[r]);
      haySesion[[fecha, aula, texto(su[r]), texto(sj[r])].join("|")] = true;
      if (fecha < hace14) continue;
      const kc = fecha + "|" + aula;
      if (!porClaseYDia[kc]) porClaseYDia[kc] = { total: 0, casa: 0 };
      porClaseYDia[kc].total++;
      if (texto(sd[r]) === "casa") porClaseYDia[kc].casa++;
    }
    Object.keys(notasPorDia).forEach(function (kd) {
      if (haySesion[kd]) return;
      const p = kd.split("|");
      avisar(ctx, { fecha: p[0], tipo: "sin-sesion", aula: p[1], usuario: p[2], juego: p[3], veces: notasPorDia[kd], fijar: true, detalle: "Notas sin ninguna sesión de ese día en ese juego" });
    });
    Object.keys(porClaseYDia).forEach(function (kc) {
      const p = kc.split("|"), c = porClaseYDia[kc], dia = diaDeLaSemana(p[0]);
      if (c.total < 5 || c.casa < c.total || dia === 0 || dia === 6) return;
      avisar(ctx, { fecha: p[0], tipo: "todo-casa", aula: p[1], veces: c.total, fijar: true,
        detalle: "Todas las sesiones de ese día llegaron como «casa». Si hubo clase, los dispositivos del aula están conectados con el enlace de familias" });
    });
    return { filas: orden.length, nuevas: nuevas.length, cambiadas: cambiadas, sinFechas: Object.keys(sinFechas) };
  });
}

/* ── Llenar de prueba ───────────────────────────────────────────
   Mete un curso entero inventado para medir cómo va el libro cuando está lleno (diseño, apartado 10.3, paso 11).
   Solo funciona en un libro que no tenga más clases que las de prueba. */
export function llenarDePrueba(entorno, datos) {
  const ctx = nuevoContexto(entorno), alumnos = Math.min(200, Math.max(1, Number((datos || {}).alumnos) || 100));
  return conTurno(ctx, function () {
    const clases = clasesDe(ctx, true);
    if (!clases.length || clases.some(function (c) { return c.aula.indexOf("PRUEBA") !== 0; })) {
      throw new Error("«Llenar de prueba» solo funciona en un libro que no tenga más clases que las de prueba (grupo PRUEBA).");
    }
    const clase = clases[0], area = "LCL", codigos = [];
    for (let comp = 1; comp <= 10; comp++) for (let n = 1; n <= 3; n++) { const c = area + "." + clase.curso + "." + comp + "." + n; if (criterioCorto(c)) codigos.push(c); }
    const cuenta = { Notas: 0, Destrezas: 0, Sesiones: 0, Evidencias: 0, Partidas: 0 };
    function volcar(nombre, filas, colas) { anadirFilas(ctx, abrirTabla(ctx, nombre), filas, colas); cuenta[nombre] += filas.length; }
    const relleno = JSON.stringify({ relleno: new Array(400).join("0123456789") });
    for (let a = 0; a < alumnos; a++) {
      const usuario = "relleno-" + (1000 + a), base = { aula: clase.aula, usuario: usuario, curso: clase.curso };
      const notas = [], destrezas = [], sesiones = [], evidencias = [];
      for (let i = 0; i < 120; i++) {
        const juego = JUEGOS[i % JUEGOS.length], aciertos = 4 + ((a + i) % 7), codigo = juego === "lalupa" ? codigos[i % codigos.length] : "";
        notas.push(Object.assign({ fecha: ctx.hoy, juego: juego, area: codigo ? area : AREA_DE_JUEGO[juego], codigo: codigo, criterio: codigo ? criterioCorto(codigo) : "", nota: aciertos, calificacion: calificacionDe(aciertos),
          aciertos: aciertos, intentos: 10, tipo: "practica", titulo: "Relleno " + i, donde: "aula", en_pareja: "no", sello: "", cambios: 0, id: "relleno-" + a + "-" + i, recibido: ctx.hoy + " 10:00" }, base));
      }
      for (let i = 0; i < 40; i++) {
        destrezas.push(Object.assign({ juego: JUEGOS[i % JUEGOS.length], area: area, destreza: "relleno-" + i, nombre: "Destreza de relleno " + i, nivel: i % 5, estado: "aprendiendo",
          aciertos: 10 + i, intentos: 20 + i, dias: 3, ultimo_dia: ctx.hoy, actualizado: ctx.hoy + " 10:00" }, base));
      }
      for (let i = 0; i < 60; i++) {
        sesiones.push(Object.assign({ fecha: ctx.hoy, juego: JUEGOS[i % JUEGOS.length], donde: "aula", minutos: 30, actividades: 3, respuestas: 40, aciertos: 30, en_pareja: "no",
          id: "relleno-" + a + "-" + i, recibido: ctx.hoy + " 10:00" }, base));
      }
      for (let i = 0; i < 150; i++) {
        evidencias.push(Object.assign({ fecha: ctx.hoy, juego: "pabellon", lugar: "pista", actividad: "relleno", evento: "partido", datos: "{\"puntos\":" + i + "}",
          id: "relleno-" + a + "-" + i, recibido: ctx.hoy + " 10:00" }, base));
      }
      volcar("Notas", notas); volcar("Destrezas", destrezas); volcar("Sesiones", sesiones); volcar("Evidencias", evidencias);
      volcar("Partidas", [{ aula: clase.aula, usuario: usuario, juego: "lalupa", hueco: "principal", avance: a, actualizado: ctx.hoy + " 10:00", guardado: "g-relleno-" + a, datos: "~" + relleno }]);
    }
    return cuenta;
  });
}
