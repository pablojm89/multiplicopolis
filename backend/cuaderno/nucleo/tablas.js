// Cómo lee y escribe el núcleo en las pestañas, sin saber nada de Google.
//
// El «almacén» viene de fuera y solo sabe de pestañas, filas y columnas:
//   existe(pestaña) · crear(pestaña, cabecera, opciones) · tamano(pestaña) → { filas, columnas }
//   leer(pestaña, fila, columna, filas, columnas) → matriz de textos, números o sí/no
//   escribir(pestaña, fila, columna, matriz) · insertarColumna(pestaña, columna) · borrarFilas(pestaña, [filas])
//   asentar()  (dar por hechas las escrituras antes de soltar el turno)
//
// Aquí se cumplen tres reglas del diseño (apartado 2.1): cada columna se busca por el nombre de su cabecera,
// el programa no escribe nunca en una columna que no sea suya, y una pestaña cuyas cabeceras no se reconocen
// no se toca: se contesta el error «columnas».

import { PESTANAS, LIMITES, DURACION, COLUMNAS_QUE_SE_PUEDEN_PERDER } from "./constantes.js";
import { fallo, texto, numero, diaDe } from "./utiles.js";

// Lo que acompaña a una petición mientras se atiende.
export function nuevoContexto(entorno) {
  return { e: entorno, ahora: entorno.reloj(), hoy: diaDe(entorno.reloj()), cerrojo: false, tablas: {}, avisos: [], ajustes: null };
}

function esquemaConocido(ctx) {
  try {
    const o = JSON.parse(ctx.e.caja.leer("esquema") || "{}");
    return o && typeof o === "object" ? o : {};
  } catch (x) { return {}; }
}
export function recordarEsquema(ctx, nombre) {
  const esquema = esquemaConocido(ctx);
  esquema[nombre] = PESTANAS[nombre].programa.slice();
  ctx.e.caja.escribir("esquema", JSON.stringify(esquema));
}

function leerCabecera(ctx, nombre) {
  const tam = ctx.e.almacen.tamano(nombre);
  const cabecera = tam.columnas ? ctx.e.almacen.leer(nombre, 1, 1, 1, tam.columnas)[0].map(texto) : [];
  const col = {}, repetidas = [];
  cabecera.forEach(function (c, i) { if (!c) return; if (col[c]) repetidas.push(c); else col[c] = i + 1; });
  return { nombre: nombre, def: PESTANAS[nombre], col: col, repetidas: repetidas, filas: Math.max(0, tam.filas - 1), ancho: tam.columnas };
}

// Dos cabeceras con el nombre de una columna del programa o del maestro: no se sabe cuál es la buena. Pasa, por
// ejemplo, si alguien cambia el nombre de «iniciales» por «curso»; quedarse con la primera haría que la puerta
// leyera las iniciales como si fueran el curso. Se trata igual que una columna renombrada: el error «columnas».
function comprobarRepetidas(t) {
  const suyas = t.def.programa.concat(t.def.maestro);
  if (t.repetidas.some(function (c) { return suyas.indexOf(c) >= 0; })) throw fallo("columnas", { pestana: t.nombre });
}

// Abre una pestaña y localiza sus columnas. Con el turno de escritura cogido, añade las columnas que una
// versión nueva del programa traiga de más; sin él, esas columnas se leen vacías.
export function abrirTabla(ctx, nombre) {
  if (ctx.tablas[nombre]) return ctx.tablas[nombre];
  const def = PESTANAS[nombre];
  if (!ctx.e.almacen.existe(nombre)) throw fallo("columnas", { pestana: nombre });
  let t = leerCabecera(ctx, nombre);
  comprobarRepetidas(t);
  const faltan = def.programa.filter(function (c) { return !t.col[c]; });
  if (faltan.length) {
    const conocidas = esquemaConocido(ctx)[nombre] || [];
    // Una columna que el programa ya había creado y ahora no está: alguien le ha cambiado el nombre o la ha borrado.
    // Salvo las que no hacen falta para atender a los juegos (las iniciales): esas se vuelven a poner, vacías.
    const perdidas = faltan.filter(function (c) { return conocidas.indexOf(c) >= 0 && COLUMNAS_QUE_SE_PUEDEN_PERDER.indexOf(c) < 0; });
    if (perdidas.length || faltan.length === def.programa.length) throw fallo("columnas", { pestana: nombre });
    if (ctx.cerrojo) {
      faltan.forEach(function (c) {
        let pos = 1;
        for (let k = def.programa.indexOf(c) - 1; k >= 0; k--) {
          if (t.col[def.programa[k]]) { pos = t.col[def.programa[k]] + 1; break; }
        }
        ctx.e.almacen.insertarColumna(nombre, pos);
        ctx.e.almacen.escribir(nombre, 1, pos, [[c]]);
        t = leerCabecera(ctx, nombre);
      });
      recordarEsquema(ctx, nombre);
    }
  }
  ctx.tablas[nombre] = t;
  return t;
}

// Una columna entera (solo las filas de datos), desde la fila de datos «desde» (la primera es la 1).
export function columnaDe(ctx, t, campo, desde) {
  const d = desde || 1, n = t.filas - d + 1;
  if (n < 1) return [];
  if (!t.col[campo]) return new Array(n).fill("");
  return ctx.e.almacen.leer(t.nombre, d + 1, t.col[campo], n, 1).map(function (f) { return f[0]; });
}

// Varias columnas enteras en pocas lecturas: las que están juntas, o separadas por una o dos columnas, se leen
// en un solo bloque. Devuelve { campo: [valores] }. Cada lectura de la hoja cuesta tiempo, y al timbre se nota.
export function columnasDe(ctx, t, campos, desde) {
  const d = desde || 1, n = t.filas - d + 1, out = {};
  campos.forEach(function (c) { out[c] = n < 1 ? [] : new Array(n).fill(""); });
  if (n < 1) return out;
  const presentes = campos.filter(function (c, i) { return t.col[c] && campos.indexOf(c) === i; }).sort(function (a, b) { return t.col[a] - t.col[b]; });
  const bloques = [];
  presentes.forEach(function (c) {
    const u = bloques[bloques.length - 1];
    if (u && t.col[c] - t.col[u[u.length - 1]] <= 3) u.push(c); else bloques.push([c]);
  });
  bloques.forEach(function (b) {
    const primera = t.col[b[0]], ancho = t.col[b[b.length - 1]] - primera + 1;
    const m = ctx.e.almacen.leer(t.nombre, d + 1, primera, n, ancho);
    b.forEach(function (c) { const k = t.col[c] - primera; out[c] = m.map(function (f) { return f[k]; }); });
  });
  return out;
}

function objetoDeFila(t, cruda) {
  const o = { _cruda: cruda };
  Object.keys(t.col).forEach(function (c) { o[c] = cruda[t.col[c] - 1]; });
  t.def.programa.concat(t.def.maestro).forEach(function (c) { if (!(c in o)) o[c] = ""; });
  return o;
}

// Varias filas de datos, por su número (la primera fila de datos es la 1). Pocas lecturas: las filas seguidas van juntas.
export function filasDe(ctx, t, indices) {
  const out = {};
  if (!indices.length || !t.ancho) return [];
  const orden = indices.slice().sort(function (a, b) { return a - b; });
  let tramos = [];
  orden.forEach(function (i) {
    const u = tramos[tramos.length - 1];
    if (u && i === u[1] + 1) u[1] = i; else if (!u || i > u[1]) tramos.push([i, i]);
  });
  if (tramos.length > 8) tramos = [[orden[0], orden[orden.length - 1]]];
  tramos.forEach(function (tr) {
    const m = ctx.e.almacen.leer(t.nombre, tr[0] + 1, 1, tr[1] - tr[0] + 1, t.ancho);
    m.forEach(function (cruda, k) { out[tr[0] + k] = cruda; });
  });
  return indices.map(function (i) { const o = objetoDeFila(t, out[i]); o._fila = i; return o; });
}
export function filaDe(ctx, t, indice) { return filasDe(ctx, t, [indice])[0]; }

function exigirTurno(ctx) {
  if (!ctx.cerrojo) throw new Error("Se ha intentado escribir sin tener el turno de escritura");
}

// Tramos de columnas seguidas: así una escritura no pasa por encima de una columna del maestro.
function tramosDeColumnas(t, campos) {
  const cols = campos.filter(function (c) { return t.col[c]; }).sort(function (a, b) { return t.col[a] - t.col[b]; });
  const tramos = [];
  cols.forEach(function (c) {
    const u = tramos[tramos.length - 1];
    if (u && t.col[c] === t.col[u[u.length - 1]] + 1) u.push(c); else tramos.push([c]);
  });
  return tramos;
}
function celda(v) { return v === undefined || v === null ? "" : v; }

// Cambia unos campos de una fila de datos que ya existe.
export function ponerCampos(ctx, t, indice, campos) {
  exigirTurno(ctx);
  tramosDeColumnas(t, Object.keys(campos)).forEach(function (tramo) {
    ctx.e.almacen.escribir(t.nombre, indice + 1, t.col[tramo[0]], [tramo.map(function (c) { return celda(campos[c]); })]);
  });
}

// Escribe una sola columna en varias filas seguidas, de una vez: «valores» va a las filas de datos desde «desde».
export function ponerColumna(ctx, t, campo, desde, valores) {
  exigirTurno(ctx);
  if (!t.col[campo] || !valores.length) return;
  ctx.e.almacen.escribir(t.nombre, desde + 1, t.col[campo], valores.map(function (v) { return [celda(v)]; }));
}

// Añade filas al final. Devuelve el número de la primera fila de datos nueva.
// «cola» son celdas de más a la derecha de la última columna del programa (los trozos de una partida).
export function anadirFilas(ctx, t, objetos, colas) {
  exigirTurno(ctx);
  if (!objetos.length) return t.filas + 1;
  const primera = t.filas + 1;
  const campos = t.def.programa.concat(t.def.maestro.filter(function (c) { return objetos.some(function (o) { return c in o; }); }));
  const tramos = tramosDeColumnas(t, campos);
  tramos.forEach(function (tramo, k) {
    const ultimo = k === tramos.length - 1;
    let ancho = tramo.length;
    const matriz = objetos.map(function (o, r) {
      const f = tramo.map(function (c) { return celda(o[c]); });
      if (ultimo && colas && colas[r]) { colas[r].forEach(function (x) { f.push(x); }); ancho = Math.max(ancho, f.length); }
      return f;
    });
    matriz.forEach(function (f) { while (f.length < ancho) f.push(""); });
    ctx.e.almacen.escribir(t.nombre, primera + 1, t.col[tramo[0]], matriz);
    t.ancho = Math.max(t.ancho, t.col[tramo[0]] + ancho - 1);   // sin volver a preguntarle el tamaño a la hoja
  });
  t.filas += objetos.length;
  return primera;
}

// Escribe celdas desde la columna de «campo» hacia la derecha y vacía lo que hubiera más allá (los trozos de
// una partida anterior más larga). Solo vale si de esa columna a la derecha todo es del programa.
export function ponerCola(ctx, t, indice, campo, celdas) {
  exigirTurno(ctx);
  const desde = t.col[campo], fila = celdas.slice();
  while (desde + fila.length - 1 < t.ancho) fila.push("");
  ctx.e.almacen.escribir(t.nombre, indice + 1, desde, [fila]);
  t.ancho = Math.max(t.ancho, desde + fila.length - 1);
}

export function borrarFilasDe(ctx, t, indices) {
  exigirTurno(ctx);
  if (!indices.length) return;
  ctx.e.almacen.borrarFilas(t.nombre, indices.map(function (i) { return i + 1; }));
  t.filas -= indices.length;
}

/* ── El turno de escritura ────────────────────────────────────── */
// Ejecuta «tarea» con el turno de escritura cogido. Devuelve false si no se consigue el turno a tiempo.
export function conEscritura(ctx, espera, tarea) {
  if (ctx.cerrojo) { tarea(); return true; }
  if (!ctx.e.cerrojo.coger("escribir", espera)) return false;
  ctx.cerrojo = true;
  ctx.tablas = {};
  try {
    try { tarea(); } finally { volcarAvisos(ctx); ctx.e.almacen.asentar(); }
  } finally {
    ctx.cerrojo = false;
    ctx.tablas = {};
    ctx.e.cerrojo.soltar("escribir");
  }
  return true;
}

/* ── Avisos ─────────────────────────────────────────────────────
   Una fila por día, tipo, aula, usuario y juego, con un contador. El detalle lo escribe siempre el programa:
   nunca lleva una contraseña, un permiso ni el texto de un envío. */
export function avisar(ctx, aviso) {
  ctx.avisos.push({
    fecha: aviso.fecha || ctx.hoy, tipo: aviso.tipo, aula: aviso.aula || "", usuario: aviso.usuario || "", juego: aviso.juego || "",
    veces: aviso.veces || 1, fijar: !!aviso.fijar, detalle: String(aviso.detalle || "").slice(0, 200),
  });
}

function pendientesDeMemoria(ctx) {
  try {
    const lista = JSON.parse(ctx.e.memoria.leer("avisos") || "[]");
    return Array.isArray(lista) ? lista : [];
  } catch (x) { return []; }
}

// Si no se puede escribir ahora, los avisos esperan en la memoria rápida a la siguiente escritura.
export function aplazarAvisos(ctx) {
  if (!ctx.avisos.length) return;
  const lista = pendientesDeMemoria(ctx).concat(ctx.avisos).slice(-50);
  ctx.avisos = [];
  try { ctx.e.memoria.escribir("avisos", JSON.stringify(lista), DURACION.fallos); } catch (x) { /* un aviso perdido no rompe nada */ }
}

function volcarAvisos(ctx) {
  let lista = [];
  try {
    lista = pendientesDeMemoria(ctx).concat(ctx.avisos);
    ctx.avisos = [];
    if (!lista.length) return;
    ctx.e.memoria.borrar("avisos");
    const juntos = {}, orden = [];
    lista.forEach(function (a) {
      const k = [a.fecha, a.tipo, a.aula, a.usuario, a.juego].join("|");
      if (!juntos[k]) { juntos[k] = { fecha: a.fecha, tipo: a.tipo, aula: a.aula, usuario: a.usuario, juego: a.juego, veces: 0, fijar: false, detalle: "" }; orden.push(k); }
      if (a.fijar) { juntos[k].veces = a.veces; juntos[k].fijar = true; } else juntos[k].veces += a.veces;
      juntos[k].detalle = a.detalle;
    });
    const t = abrirTabla(ctx, "Avisos");
    const desde = Math.max(1, t.filas - LIMITES.avisosRecientes + 1);
    const cols = ["fecha", "tipo", "aula", "usuario", "juego"].map(function (c) { return columnaDe(ctx, t, c, desde); });
    const sitio = {};
    for (let r = 0; r < (cols[0] || []).length; r++) {
      sitio[cols.map(function (c) { return texto(c[r]); }).join("|")] = desde + r;
    }
    const nuevas = [];
    orden.forEach(function (k) {
      const a = juntos[k];
      if (sitio[k]) {
        const antes = numero(filaDe(ctx, t, sitio[k]).veces) || 0;
        ponerCampos(ctx, t, sitio[k], { veces: a.fijar ? a.veces : antes + a.veces, detalle: a.detalle });
      } else nuevas.push({ fecha: a.fecha, tipo: a.tipo, aula: a.aula, usuario: a.usuario, juego: a.juego, veces: a.veces, detalle: a.detalle });
    });
    anadirFilas(ctx, t, nuevas);
  } catch (x) {
    // Los avisos nunca hacen fallar una petición: si la pestaña «Avisos» no está bien, se pierden.
  }
}
