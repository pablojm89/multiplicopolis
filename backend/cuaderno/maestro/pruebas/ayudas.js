// Ayudas de las pruebas de la página del maestro. Montan la página de dos maneras que tienen que portarse igual:
//
//   «pruebas»  index.html servido tal cual (con sus módulos) y hablando con el servidor de pruebas del cuaderno.
//   «hoja»     la página EN UNA PIEZA, sacada del cuadro que abre maestro.gs, hablando con cuaderno.gs + maestro.gs
//              ejecutados sobre las hojas de Google de mentira. En el navegador se pone un google.script.run de
//              mentira que lleva cada llamada a ese programa. Es el camino de la hoja de verdad, salvo Google.
//
// Nada de esto es Google: lo que pase aquí no demuestra nada del servicio real.
import http from "node:http";
import vm from "node:vm";
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { arrancarServidor } from "../../servidor-de-pruebas.js";
import { montar } from "../../pruebas/montaje.js";

export const CARPETA = fileURLToPath(new URL("../", import.meta.url));
export const RUTA_MAESTRO_GS = fileURLToPath(new URL("../listo-para-pegar/maestro.gs", import.meta.url));
export const CARPETA_DE_CAPTURAS = fileURLToPath(new URL("../capturas/", import.meta.url));

// Playwright no es una dependencia del repositorio: se usa si está instalado en el ordenador (como en las pruebas
// de navegador de Educación Física). Si no está, las pruebas de navegador se saltan.
export function buscarPlaywright() {
  try { return createRequire(import.meta.url)("playwright"); } catch { return null; }
}
export async function abrirNavegador() {
  const pw = buscarPlaywright();
  if (!pw) return null;
  try { return await pw.chromium.launch(); } catch { /* sin navegador propio */ }
  try { return await pw.chromium.launch({ channel: "chrome" }); } catch { return null; }
}

/* ── Un servidor de archivos mínimo, para servir la carpeta maestro/ ── */
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8" };
export function servirCarpeta(extra) {
  const servidor = http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    if (extra && (await extra(req, res, url))) return;
    const ruta = url.pathname === "/" ? "/index.html" : url.pathname;
    const archivo = CARPETA + ruta.replace(/^\/+/, "");
    const tipo = TIPOS[(/\.[a-z]+$/.exec(ruta) || [""])[0]];
    if (ruta.includes("..") || !tipo || !existsSync(archivo)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": tipo, "Cache-Control": "no-store" });
    res.end(readFileSync(archivo));
  });
  return new Promise(hecho => servidor.listen(0, "127.0.0.1", () => hecho({
    base: "http://127.0.0.1:" + servidor.address().port,
    cerrar: () => new Promise(fin => { servidor.closeAllConnections(); servidor.close(() => fin()); }),
  })));
}

const leerCuerpo = req => new Promise(hecho => { const t = []; req.on("data", x => t.push(x)); req.on("end", () => hecho(Buffer.concat(t).toString("utf8"))); });

/* ── Montaje «pruebas»: el servidor de pruebas del cuaderno ── */
export async function montajeDePruebas(opciones = {}) {
  const cuaderno = await arrancarServidor({ callado: true, semilla: opciones.semilla ?? 7 });
  const web = await servirCarpeta();
  // Un envío a la puerta, como lo haría un juego: texto plano y siguiendo la redirección.
  const pedir = async cuerpo => (await fetch(cuaderno.puerta, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(cuerpo) })).json();
  return {
    tipo: "pruebas",
    direccion: web.base + "/index.html?pruebas=" + encodeURIComponent(cuaderno.base),
    pedir,
    maestro: (orden, datos) => cuaderno.maestro(orden, datos),
    tabla: nombre => cuaderno.montaje.tabla(nombre),
    matriz: nombre => (cuaderno.montaje.pestanas.get(nombre) || []).map(f => f.slice()),
    credencial: () => cuaderno.credencial(),
    avanzar: ms => cuaderno.avanzarReloj(ms),
    hoy: () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Madrid" }).format(new Date(cuaderno.entorno.reloj())),
    // Como si alguien escribiera a mano en la última fila de «Avisos».
    teclearEnAvisos(texto) { const filas = cuaderno.montaje.pestanas.get("Avisos"); filas[filas.length - 1][filas[0].indexOf("detalle")] = texto; },
    // Como si el maestro escribiera a mano en una celda (fila de datos, la primera es la 1).
    teclear(pestana, fila, columna, valor) { const filas = cuaderno.montaje.pestanas.get(pestana); filas[fila][filas[0].indexOf(columna)] = valor; },
    cerrar: async () => { await web.cerrar(); await cuaderno.cerrar(); },
  };
}

/* ── Montaje «hoja»: cuaderno.gs + maestro.gs sobre las hojas de mentira ── */
// Carga los dos archivos como lo haría Apps Script: en el mismo sitio, uno detrás de otro.
export function cargarLosDosArchivos(opciones = {}) {
  const m = montar("gs", opciones);
  // A las hojas de mentira les falta el activador «al abrir la hoja»: se añade aquí, sin tocar las del servidor.
  const scriptApp = m.gs.contexto.ScriptApp, nuevoDeAntes = scriptApp.newTrigger;
  scriptApp.newTrigger = funcion => {
    const cadena = nuevoDeAntes(funcion);
    cadena.forSpreadsheet = () => ({ onOpen: () => ({ create() { const d = { funcion, alAbrir: true }; m.doble.disparadores.push(d); return d; } }) });
    return cadena;
  };
  vm.runInContext(readFileSync(RUTA_MAESTRO_GS, "utf8"), m.gs.contexto, { filename: RUTA_MAESTRO_GS });
  return m;
}

// Lo que se pone en el navegador en lugar del google.script.run de Google: cada llamada va al programa por HTTP.
function scriptRunDeMentira() {
  function nuevo(bien, mal) {
    return new Proxy({}, {
      get(_, nombre) {
        if (nombre === "withSuccessHandler") return f => nuevo(f, mal);
        if (nombre === "withFailureHandler") return f => nuevo(bien, f);
        return (...args) => {
          fetch("/_gs", { method: "POST", body: JSON.stringify({ funcion: nombre, args }) })
            .then(r => r.json())
            .then(r => { if (r.fallo) { if (mal) mal(new Error(r.fallo)); } else if (bien) bien(r.valor); }, err => { if (mal) mal(err); });
        };
      },
    });
  }
  window.google = { script: { run: nuevo(null, null) } };
}

export async function montajeDeHoja(opciones = {}) {
  const m = cargarLosDosArchivos({ ahora: opciones.ahora });
  m.doble.direccion = "https://script.google.com/macros/s/INVENTADA-PARA-PRUEBAS-x9Z/exec";
  m.maestro("preparar", {});
  // Se abre la página como lo haría el menú, y se recoge lo que la hoja habría enseñado en el cuadro. Con
  // «comoAplicacion», como la abre una pestaña del navegador: la dirección de la implementación con «?pagina=maestro».
  let pagina;
  if (opciones.comoAplicacion) {
    const r = m.gs.getCrudo({ parameter: { pagina: "maestro" } });
    if (!r.html) throw new Error("La puerta no ha dado la página del maestro");
    pagina = r.contenido;
  } else {
    m.gs.llamar("abrirPaginaDelMaestro");
    pagina = m.doble.ui.dialogos.at(-1).contenido;
  }
  const web = await servirCarpeta(async (req, res, url) => {
    if (url.pathname === "/cuadro") { res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); res.end(pagina); return true; }
    if (url.pathname === "/_gs" && req.method === "POST") {
      const { funcion, args } = JSON.parse(await leerCuerpo(req));
      let cuerpo;
      // Como Google: las funciones que acaban en «_» no se pueden llamar desde la página.
      if (/_$/.test(funcion) || typeof m.gs.contexto[funcion] !== "function") cuerpo = { fallo: "No existe la función " + funcion };
      else { try { cuerpo = { valor: m.gs.llamar(funcion, ...args) }; } catch (err) { cuerpo = { fallo: String(err.message) }; } }
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(cuerpo));
      return true;
    }
    return false;
  });
  return {
    tipo: "hoja",
    direccion: web.base + "/cuadro",
    alAbrir: pagina => pagina.addInitScript(scriptRunDeMentira),
    pedir: async cuerpo => m.pedir(cuerpo),
    maestro: (orden, datos) => m.maestro(orden, datos),
    tabla: nombre => m.tabla(nombre),
    matriz: nombre => m.matriz(nombre),
    credencial: () => m.credencial(),
    avanzar: ms => m.avanzar(ms),
    hoy: () => m.gs.contexto.Cuaderno.diaDe(m.doble.ahora),
    faltas: () => m.faltas(),
    teclearEnAvisos(texto) { m.teclear("Avisos", m.tabla("Avisos").length, "detalle", texto); },
    teclear: (pestana, fila, columna, valor) => m.teclear(pestana, fila, columna, valor),
    cerrar: () => web.cerrar(),
    m,
  };
}

export const MONTAJES_DE_PAGINA = { pruebas: montajeDePruebas, hoja: montajeDeHoja };

/* ── Un alumno que juega: entra y guarda una sesión, como lo haría la biblioteca de los juegos ── */
export async function jugar(montaje, aula, tarjeta, opciones = {}) {
  const juego = opciones.juego || "lalupa", enCasa = !!opciones.enCasa;
  const entrada = { v: 3, accion: "entrar", juego, aula, usuario: tarjeta.usuario, clave: tarjeta.clave };
  if (!enCasa) entrada.credencial = montaje.credencial();
  const dentro = await montaje.pedir(entrada);
  if (!dentro.ok) return dentro;
  const dia = montaje.hoy();
  const envio = { v: 3, accion: "guardar", juego, pase: dentro.pase,
    items: [{ id: dia.replace(/-/g, "") + "-" + (opciones.cola || "k3f9"), tipo: "sesion", datos: { dia, minutos: opciones.minutos ?? 31, actividades: 3, respuestas: 42, aciertos: 35 } }] };
  if (!enCasa) envio.credencial = montaje.credencial();
  return montaje.pedir(envio);
}
