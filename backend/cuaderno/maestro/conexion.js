// Cómo habla la página del maestro con el libro. Hay dos caminos y los dos ofrecen lo mismo: leer() y orden().
//
//   «hoja»     La página está abierta DENTRO del libro de Google (menú de la hoja). Quien la abre ya ha entrado
//              con su cuenta de Google: no hay contraseña de maestro ni se pasa por la puerta pública. Llama a
//              las dos funciones del enganche (maestroLeer y maestroOrden) con google.script.run.
//   «pruebas»  La página está abierta en un navegador corriente con «?pruebas=http://127.0.0.1:8787» y habla
//              con el servidor de pruebas. Solo admite direcciones de este mismo ordenador.
//
// Fuera de esos dos casos no hay conexión: la página lo explica y no hace nada.

import { resumenDelLibro, soloColumnas, COLUMNAS_QUE_SE_LEEN } from "./vista.js";

function fallar(mensaje) { return new Error(mensaje || "No se ha podido hacer."); }

/* ── Dentro del libro de Google ───────────────────────────────── */
export function conexionDeLaHoja(run) {
  // Cada llamada necesita su propio «run» con sus dos avisos puestos.
  function llamar(funcion, args) {
    return new Promise(function (hecho, mal) {
      const r = run
        .withSuccessHandler(function (respuesta) {
          if (respuesta && respuesta.ok) hecho(respuesta.resultado);
          else mal(fallar(respuesta && respuesta.mensaje));
        })
        .withFailureHandler(function (err) { mal(fallar(err && err.message ? "El libro no ha contestado: " + err.message : "El libro no ha contestado.")); });
      r[funcion].apply(r, args);
    });
  }
  return {
    modo: "hoja",
    leer: function () { return llamar("maestroLeer", []); },
    orden: function (nombre, datos) { return llamar("maestroOrden", [nombre, datos || {}]); },
  };
}

/* ── Contra el servidor de pruebas ────────────────────────────── */
// Solo direcciones de este ordenador: una página del maestro no manda órdenes a un servidor de fuera.
export function direccionDePruebas(texto) {
  const m = /^http:\/\/(127\.0\.0\.1|localhost)(:\d{1,5})?\/?$/.exec(String(texto || "").trim());
  return m ? "http://" + m[1] + (m[2] || "") : "";
}

export function conexionDePruebas(base, pedir) {
  const traer = pedir || function (url, opciones) { return fetch(url, opciones); };
  function json(ruta, cuerpo) {
    // Como texto plano, para que el navegador no haga la pregunta previa de los envíos con cabeceras propias.
    const opciones = cuerpo === undefined ? { cache: "no-store" } : { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(cuerpo) };
    return traer(base + ruta, opciones).then(function (r) {
      if (!r.ok) throw fallar("El servidor de pruebas ha contestado " + r.status + ".");
      return r.json();
    }, function () { throw fallar("No hay conexión con el servidor de pruebas (" + base + ")."); });
  }
  function orden(nombre, datos) {
    return json("/_pruebas/maestro", { orden: nombre, datos: datos || {} }).then(function (r) {
      if (!r.ok) throw fallar(r.mensaje);
      return r.resultado;
    });
  }
  return {
    modo: "pruebas",
    base: base,
    leer: function () {
      return Promise.all([orden("estadoDelLibro", {}), json("/_pruebas/hojas"), json("/_pruebas/reloj", { avanzar: 0 })]).then(function (r) {
        // El día según el reloj del servidor, con la hora de España (igual que el programa de la hoja).
        const hoy = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Madrid" }).format(new Date(r[2].hora));
        const hojas = r[1] || {};
        // De cada pestaña solo salen las columnas que hacen falta, como en la hoja de verdad: la huella de las
        // contraseñas no llega a la página.
        const pestanas = {};
        Object.keys(COLUMNAS_QUE_SE_LEEN).forEach(function (nombre) { pestanas[nombre] = soloColumnas(hojas[nombre], COLUMNAS_QUE_SE_LEEN[nombre]); });
        const resumen = resumenDelLibro(pestanas, hoy);
        return { estado: r[0], puerta: base + "/exec", hoy: hoy, clases: resumen.clases, avisos: resumen.avisos };
      });
    },
    orden: orden,
  };
}

// Elige el camino según dónde esté abierta la página. Devuelve null si no hay ninguno.
export function elegirConexion(ventana) {
  const g = ventana.google;
  if (g && g.script && g.script.run) return conexionDeLaHoja(g.script.run);
  let pedida = "";
  try { pedida = new URLSearchParams(ventana.location.search).get("pruebas") || ""; } catch (x) { pedida = ""; }
  const base = direccionDePruebas(pedida);
  return base ? conexionDePruebas(base) : null;
}
