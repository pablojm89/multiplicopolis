// SERVIDOR DE PRUEBAS DEL CUADERNO
//
// Un servidor de Node que habla exactamente el mismo protocolo que el programa de la hoja, porque ejecuta el
// MISMO núcleo (nucleo/), con un almacén en memoria en lugar de las hojas de Google. Sirve para probar los
// juegos y la biblioteca sin Google. No es Google: lo que funcione aquí no demuestra nada del servicio real.
//
//   node servidor-de-pruebas.js [--puerto 8787] [--clase 5B:5:25] [--latencia 300] [--latencia-escritura 800]
//        [--fallos 0.1] [--simultaneas 30] [--archivo prueba.datos.json] [--semilla 7] [--sin-redireccion]
//
// AQUÍ NO SE CARGAN NUNCA DATOS REALES. Con «--archivo» se guardan en ese archivo las pestañas Y los secretos del
// libro de prueba; llámalo siempre «algo.datos.json», que es el nombre que el repositorio tiene mandado no subir.
// Las direcciones /_pruebas/… enseñan las hojas y la credencial: solo contestan a páginas de este mismo ordenador.
//
//   La puerta:            POST /exec  (texto plano, con el envío)      GET /exec  (lo mismo que «hola»)
//   Solo para pruebas:    GET  /_pruebas/hojas      las pestañas tal como están
//                         GET  /_pruebas/estado     ajustes, peticiones en vuelo y las últimas respuestas
//                         POST /_pruebas/ajustes    { latencia, latenciaEscritura, fallos, simultaneas, guion… }
//                         POST /_pruebas/maestro    { orden: "nuevaClase", datos: { grupo, curso, alumnos } }
//                         POST /_pruebas/reloj      { avanzar: milisegundos }
//                         GET  /_pruebas/conexion   la credencial de aula, para conectar un dispositivo «del aula»
//
// Como Google: contesta con una redirección a otra dirección donde está el texto; no atiende la petición previa
// que hace el navegador cuando un envío lleva cabeceras propias (OPTIONS); y solo admite envíos de texto plano.
import http from "node:http";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { atender, saludar } from "./nucleo/cuaderno.js";
import * as ordenesDelMaestro from "./nucleo/maestro.js";
import { entornoDePruebas } from "./pruebas/entorno-de-pruebas.js";

const dormir = ms => new Promise(hecho => setTimeout(hecho, Math.max(0, ms)));
const PAGINA_DE_ERROR = "<!DOCTYPE html><html><head><title>Error</title></head><body><p>El servidor de pruebas imita un fallo de Google: esta respuesta no es la del cuaderno.</p></body></html>";

export async function arrancarServidor(opciones = {}) {
  const ajustes = {
    latencia: opciones.latencia ?? 0,                     // milisegundos que tarda cualquier respuesta
    variacion: opciones.variacion ?? 0,                   // milisegundos de más, al azar
    latenciaEscritura: opciones.latenciaEscritura ?? 0,   // milisegundos que una escritura tiene cogido el turno
    esperaDeTurno: opciones.esperaDeTurno ?? null,        // milisegundos que se espera el turno (null: los del núcleo, 25.000)
    fallos: opciones.fallos ?? 0,                         // probabilidad (0 a 1) de que una petición falle
    simultaneas: opciones.simultaneas ?? 30,              // peticiones a la vez que se admiten, como Google
    redirigir: opciones.redirigir ?? true,
    guion: [],  // lo que les pasa, por orden, a las próximas peticiones: "bien", "corte", "perdida" o "html"
  };
  let desfaseDelReloj = 0, enVuelo = 0, maximoEnVuelo = 0, peticionEnCurso = null, turnoLibreEn = 0;
  const reloj = () => Date.now() + desfaseDelReloj;
  const registro = [], respuestasGuardadas = new Map();

  // El turno de escritura, simulado: las escrituras van de una en una y cada una ocupa «latenciaEscritura».
  // El núcleo se ejecuta de golpe; lo que se retrasa es la respuesta, lo mismo que habría esperado en Google.
  const cerrojoConCola = base => ({
    coger(nombre, ms) {
      if (nombre !== "escribir" || !peticionEnCurso) return base.coger(nombre, ms);
      const limite = ajustes.esperaDeTurno ?? ms, espera = Math.max(0, turnoLibreEn - reloj());
      if (espera > limite) { peticionEnCurso.espera += limite; return false; }
      if (!base.coger(nombre, ms)) return false;
      peticionEnCurso.espera += espera + ajustes.latenciaEscritura;
      turnoLibreEn = reloj() + espera + ajustes.latenciaEscritura;
      return true;
    },
    soltar: nombre => base.soltar(nombre),
    cogido: nombre => base.cogido(nombre),
  });
  const montaje = entornoDePruebas({ reloj, semilla: opciones.semilla ?? null, archivo: opciones.archivo, cerrojo: cerrojoConCola });
  const entorno = montaje.entorno;
  entorno.alFallar = err => { if (!opciones.callado) console.error("[servidor de pruebas] fallo interno:", err); };

  const maestro = (orden, datos) => {
    if (typeof ordenesDelMaestro[orden] !== "function") throw new Error("El maestro no tiene la orden " + orden);
    const r = ordenesDelMaestro[orden](entorno, datos || {});
    montaje.guardarEnArchivo();
    return r;
  };
  if (!montaje.secretos.has("ingrediente")) maestro("preparar", {});

  const cabeceras = tipo => ({ "Content-Type": tipo, "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" });
  const enviarTexto = (res, estado, tipo, texto) => { res.writeHead(estado, cabeceras(tipo)); res.end(texto); };
  const enviarJson = (res, objeto) => enviarTexto(res, 200, "application/json; charset=utf-8", JSON.stringify(objeto));
  const leerCuerpo = req => new Promise((hecho, mal) => {
    const trozos = [];
    let largo = 0;
    req.on("data", t => { largo += t.length; if (largo > 4000000) { req.destroy(); mal(new Error("demasiado grande")); } else trozos.push(t); });
    req.on("end", () => hecho(Buffer.concat(trozos).toString("utf8")));
    req.on("error", mal);
  });
  // «turno» son los milisegundos que la petición ha tenido que esperar el turno de escritura y tenerlo cogido,
  // según la cuenta del servidor (no según el reloj de pared, que con la máquina cargada se retrasa).
  const apuntar = (accion, resultado, ms, turno) => { registro.push({ accion, resultado, ms, turno: turno || 0 }); if (registro.length > 200) registro.shift(); };

  async function puerta(req, res) {
    if (req.method === "OPTIONS") {
      // Google no contesta a la petición previa del navegador: un envío con cabeceras propias no llegaría.
      res.writeHead(405, { "Content-Type": "text/html" });
      return res.end(PAGINA_DE_ERROR);
    }
    if (req.method !== "GET" && req.method !== "POST") return enviarTexto(res, 405, "text/html", PAGINA_DE_ERROR);
    const cuerpo = req.method === "POST" ? await leerCuerpo(req) : "";
    const tipo = String(req.headers["content-type"] || "").split(";")[0].trim().toLowerCase();
    if (req.method === "POST" && tipo !== "text/plain") {
      apuntar("?", "tipo de contenido: " + tipo, 0);
      return enviarTexto(res, 400, "text/html", PAGINA_DE_ERROR.replace("esta respuesta", "el envío tiene que ir como texto plano (text/plain) y sin cabeceras propias, o un navegador no lo dejaría salir; esta respuesta"));
    }
    const empieza = Date.now();
    enVuelo++;
    maximoEnVuelo = Math.max(maximoEnVuelo, enVuelo);
    try {
      const retraso = ajustes.latencia + Math.random() * ajustes.variacion;
      if (enVuelo > ajustes.simultaneas) {
        // Qué contesta Google al pasar de sus 30 ejecuciones a la vez no se sabe: aquí, una página de error.
        await dormir(retraso);
        apuntar("?", "demasiadas a la vez", Date.now() - empieza);
        return enviarTexto(res, 429, "text/html", PAGINA_DE_ERROR);
      }
      const suerte = ajustes.guion.length ? ajustes.guion.shift() : Math.random() < ajustes.fallos ? ["corte", "perdida", "html"][Math.floor(Math.random() * 3)] : "bien";
      if (suerte === "corte") { await dormir(retraso); apuntar("?", "corte", Date.now() - empieza); return req.socket.destroy(); }             // no llega a atenderse
      if (suerte === "html") { await dormir(retraso); apuntar("?", "html", Date.now() - empieza); return enviarTexto(res, 500, "text/html", PAGINA_DE_ERROR); }  // tampoco
      let accion = "hola";
      try { accion = req.method === "POST" ? String(JSON.parse(cuerpo).accion) : "hola"; } catch { accion = "?"; }
      peticionEnCurso = { espera: 0 };
      const respuesta = req.method === "POST" ? atender(entorno, cuerpo) : saludar(entorno);
      const esperaDeTurno = peticionEnCurso.espera;
      peticionEnCurso = null;
      montaje.guardarEnArchivo();
      await dormir(retraso + esperaDeTurno);
      apuntar(accion, suerte === "perdida" ? "respuesta perdida" : respuesta.ok ? "ok" : respuesta.error, Date.now() - empieza, esperaDeTurno);
      if (suerte === "perdida") return req.socket.destroy();   // se ha atendido, pero la respuesta no llega al juego
      const texto = JSON.stringify(respuesta);
      if (!ajustes.redirigir) return enviarTexto(res, 200, "application/json; charset=utf-8", texto);
      const id = randomUUID();
      respuestasGuardadas.set(id, texto);
      if (respuestasGuardadas.size > 500) respuestasGuardadas.delete(respuestasGuardadas.keys().next().value);
      res.writeHead(302, { Location: "/macros/echo?id=" + id, "Access-Control-Allow-Origin": "*", "Content-Type": "text/html" });
      res.end();
    } finally { enVuelo--; }
  }

  async function control(req, res, url) {
    // Las direcciones de pruebas dan las hojas, la credencial y las órdenes del maestro: solo se atienden desde este
    // mismo ordenador. Una página de otro sitio abierta en el mismo navegador ni las lee ni puede mandar órdenes.
    // Se miran dos cosas. El origen (lo pone el navegador cuando la petición sale de una página): tiene que ser de
    // este ordenador. Y el nombre de servidor al que va dirigida la petición: tiene que ser 127.0.0.1 o localhost.
    // Lo segundo cierra el truco de una página de fuera que apunta su propio nombre a 127.0.0.1: el navegador la
    // trata como «el mismo sitio» y no manda origen, pero el nombre que pide sigue siendo el suyo.
    const origen = String(req.headers.origin || ""), deCasa = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origen);
    const nombrePedido = String(req.headers.host || ""), paraEsteOrdenador = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(nombrePedido);
    const responder = (estado, objeto) => {
      const c = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", Vary: "Origin" };
      if (deCasa) { c["Access-Control-Allow-Origin"] = origen; c["Access-Control-Allow-Headers"] = "*"; }
      res.writeHead(estado, c); res.end(JSON.stringify(objeto));
    };
    if ((origen && !deCasa) || !paraEsteOrdenador) return responder(403, { ok: false, mensaje: "Las direcciones de pruebas solo se atienden desde este mismo ordenador." });
    if (req.method === "OPTIONS") return responder(200, {});
    const cuerpo = req.method === "POST" ? JSON.parse((await leerCuerpo(req)) || "{}") : {};
    if (url.pathname === "/_pruebas/hojas") return responder(200, Object.fromEntries(montaje.pestanas));
    if (url.pathname === "/_pruebas/estado") return responder(200, { ajustes, enVuelo, maximoEnVuelo, registro: registro.slice(-50) });
    if (url.pathname === "/_pruebas/conexion") return responder(200, { credencial: montaje.secretos.get("credencial"), libro: montaje.secretos.get("libro") });
    if (url.pathname === "/_pruebas/ajustes") { Object.keys(cuerpo).forEach(k => { if (k in ajustes) ajustes[k] = cuerpo[k]; }); return responder(200, ajustes); }
    if (url.pathname === "/_pruebas/reloj") { desfaseDelReloj += Number(cuerpo.avanzar) || 0; return responder(200, { hora: new Date(reloj()).toISOString() }); }
    if (url.pathname === "/_pruebas/maestro") {
      try { return responder(200, { ok: true, resultado: maestro(cuerpo.orden, cuerpo.datos) }); } catch (err) { return responder(200, { ok: false, mensaje: String(err.message) }); }
    }
    return responder(404, {});
  }

  const servidor = http.createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    const tarea = url.pathname.startsWith("/_pruebas/") ? control(req, res, url)
      : url.pathname === "/exec" ? puerta(req, res)
      : url.pathname === "/macros/echo" && req.method === "GET" && respuestasGuardadas.has(url.searchParams.get("id"))
        ? Promise.resolve(enviarTexto(res, 200, "application/json; charset=utf-8", respuestasGuardadas.get(url.searchParams.get("id"))))
        : Promise.resolve(enviarTexto(res, 404, "text/html", PAGINA_DE_ERROR));
    tarea.catch(() => { try { res.destroy(); } catch { /* ya estaba cerrada */ } });
  });
  await new Promise((hecho, mal) => { servidor.once("error", mal); servidor.listen(opciones.puerto ?? 0, "127.0.0.1", hecho); });
  const puerto = servidor.address().port, base = "http://127.0.0.1:" + puerto;
  return {
    puerto, base, puerta: base + "/exec", ajustes, montaje, entorno, maestro, registro,
    avanzarReloj(ms) { desfaseDelReloj += ms; },
    credencial: () => montaje.secretos.get("credencial"),
    maximoEnVuelo: () => maximoEnVuelo,
    cerrar: () => new Promise(hecho => { servidor.closeAllConnections(); servidor.close(() => hecho()); }),
  };
}

/* ── Desde la línea de órdenes ────────────────────────────────── */
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const valor = (nombre, porDefecto) => { const i = args.indexOf("--" + nombre); return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : porDefecto; };
  const numero = (nombre, porDefecto) => { const v = Number(valor(nombre, porDefecto)); return isNaN(v) ? porDefecto : v; };
  const s = await arrancarServidor({
    puerto: numero("puerto", 8787), latencia: numero("latencia", 0), variacion: numero("variacion", 0), latenciaEscritura: numero("latencia-escritura", 0),
    fallos: numero("fallos", 0), simultaneas: numero("simultaneas", 30), archivo: valor("archivo", undefined),
    semilla: valor("semilla", undefined) === undefined ? null : numero("semilla", 1), redirigir: !args.includes("--sin-redireccion"),
  });
  console.log("Servidor de pruebas del cuaderno. NO es Google y todos los datos son inventados.");
  console.log("  Puerta:             " + s.puerta);
  console.log("  Credencial de aula: " + s.credencial());
  console.log("  Hojas:              " + s.base + "/_pruebas/hojas");
  const clase = valor("clase", "");
  if (clase && !s.montaje.tabla("Clases").length) {
    const [grupo, curso, alumnos] = clase.split(":");
    const r = s.maestro("nuevaClase", { grupo, curso: curso || "5", alumnos: Number(alumnos) || 5, reserva: 0 });
    console.log("  Clase creada:       " + r.aula + " (curso " + r.curso + ")");
    r.tarjetas.forEach(t => console.log("    Tarjeta " + t.tarjeta + ": " + t.usuario + " / " + t.clave));
    console.log("    Pantalla:  " + r.pantalla.usuario + " / " + r.pantalla.clave);
  } else s.montaje.tabla("Clases").forEach(c => console.log("  Clase:              " + c.aula));
}
