// La página de ejemplo (ejemplo/index.html) en un navegador de verdad, contra el servidor de pruebas.
//
// Aquí se prueba lo que Node no puede probar: la pantalla de entrada con ratón, con teclado y en un móvil; que un
// navegador de verdad deja salir el envío hacia otra dirección y leer la respuesta; el envío de cierre; y que con
// la red cortada todo espera y sube al volver. Necesita Playwright con Chromium; si no están, estas pruebas se saltan.
//
// Para guardar capturas de la pantalla de entrada:  CAPTURAS=/una/carpeta node --test pruebas/ejemplo.test.js
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createRequire } from "node:module";
import { readFile, mkdir } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { arrancarServidor } from "../servidor-de-pruebas.js";

let chromium = null;
try { chromium = createRequire(import.meta.url)("playwright").chromium; } catch { chromium = null; }
const RAIZ = fileURLToPath(new URL("..", import.meta.url));
const CAPTURAS = process.env.CAPTURAS || "";
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8" };

// Un servidor de archivos mínimo para la carpeta del cuaderno, como haría GitHub Pages.
async function servirArchivos() {
  const web = http.createServer(async (req, res) => {
    let ruta = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (ruta.endsWith("/")) ruta += "index.html";
    try {
      const datos = await readFile(join(RAIZ, normalize(ruta)));
      res.writeHead(200, { "Content-Type": TIPOS[extname(ruta)] || "application/octet-stream", "Cache-Control": "no-store" });
      res.end(datos);
    } catch { res.writeHead(404); res.end("no está"); }
  });
  await new Promise(hecho => web.listen(0, "127.0.0.1", hecho));
  return { base: "http://127.0.0.1:" + web.address().port, cerrar: () => new Promise(hecho => { web.closeAllConnections(); web.close(hecho); }) };
}

// Monta todo: servidor de pruebas con una clase de 25, la página servida desde otra dirección y un navegador.
async function conNavegador(tarea) {
  const servidor = await arrancarServidor({ callado: true, semilla: 5 });
  const clase = servidor.maestro("nuevaClase", { grupo: "5B", curso: 5, alumnos: 25, reserva: 0 });
  const web = await servirArchivos(), navegador = await chromium.launch();
  const pagina = web.base + "/ejemplo/";
  const enlace = delAula => pagina + "#cuaderno=3&puerta=" + encodeURIComponent(servidor.puerta) + "&aula=" + clase.aula + (delAula ? "&credencial=" + servidor.credencial() : "");
  const problemas = [], peticiones = [];
  // Abre un «dispositivo» nuevo (con su memoria vacía) y vigila sus errores y adónde llama.
  async function dispositivo(opciones = {}) {
    const contexto = await navegador.newContext({ viewport: { width: 1366, height: 768 }, locale: "es-ES", ...opciones });
    const p = await contexto.newPage();
    p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|net::ERR/.test(m.text())) problemas.push("consola: " + m.text()); });
    p.on("pageerror", err => problemas.push("error en la página: " + err.message));
    contexto.on("request", r => peticiones.push({ direccion: r.url(), metodo: r.method(), tipo: r.headers()["content-type"] || "" }));
    return p;
  }
  const hoja = (nombre, filtro) => servidor.montaje.tabla(nombre).filter(filtro || (() => true));
  try { await tarea({ servidor, clase, pagina, enlace, dispositivo, hoja, problemas, peticiones, tarjeta: n => clase.tarjetas[n - 1] }); }
  finally { await navegador.close(); await web.cerrar(); await servidor.cerrar(); }
  assert.deepEqual(problemas, [], "la página no ha dado ningún error");
  const fuera = peticiones.filter(x => !x.direccion.startsWith(web.base) && !x.direccion.startsWith(servidor.base) && !x.direccion.startsWith("blob:"));
  assert.deepEqual(fuera, [], "la página no llama a ningún sitio que no sea ella misma y la puerta");
}

async function captura(p, nombre) {
  if (!CAPTURAS) return;
  await mkdir(CAPTURAS, { recursive: true });
  await p.screenshot({ path: join(CAPTURAS, nombre + ".png") });
}
// Abre el enlace de la clase y acepta la conexión, como hace el maestro una vez en cada dispositivo.
async function conectar(p, direccion) {
  await p.goto(direccion);
  await p.click('[data-cuaderno="conectar"]');
  await p.waitForSelector(".cuaderno-lista .cuaderno-usuario");
}
async function entrarConRaton(p, tarjeta) {
  await p.click('[data-usuario="' + tarjeta.usuario + '"]');
  await p.fill("#cuaderno-clave", tarjeta.clave);
  await p.click('[data-cuaderno="entrar"]');
  const empezar = p.locator('[data-cuaderno="empezar"]');
  await Promise.race([p.waitForSelector("#juego:not([hidden])"), empezar.waitFor()]);
  if (await empezar.count()) await empezar.click();
  await p.waitForSelector("#juego:not([hidden])");
}
// Juega una ronda entera con el teclado. «fallos» es cuántas preguntas se contestan mal a propósito.
async function jugarRonda(p, fallos = 0) {
  for (let i = 0; i < 5; i++) {
    const [a, b] = (await p.textContent("#pregunta")).split("×").map(x => Number(x.trim()));
    await p.fill("#respuesta", String(a * b + (i < fallos ? 1 : 0)));
    await p.keyboard.press("Enter");
  }
  await p.waitForSelector("#otra:not([hidden])");
}
const marca = p => p.textContent("#guardado");
const esperarMarca = (p, texto, ms = 10000) => p.waitForFunction(t => document.querySelector("#guardado").textContent === t, texto, { timeout: ms });
async function hasta(condicion, ms = 5000) {
  const tope = Date.now() + ms;
  while (Date.now() < tope) { if (await condicion()) return true; await new Promise(h => setTimeout(h, 50)); }
  return false;
}

const prueba = (nombre, tarea) => test(nombre, { skip: chromium ? false : "Playwright no está instalado", timeout: 120000 }, tarea);

prueba("sin conectar, el juego de ejemplo funciona sin cuaderno y no llama a ningún sitio", async () => {
  await conNavegador(async ({ pagina, dispositivo, servidor, peticiones }) => {
    const p = await dispositivo();
    await p.goto(pagina);
    await p.waitForSelector("#juego:not([hidden])");
    assert.equal(await p.locator(".cuaderno-entrada").count(), 0, "sin cuaderno no hay pantalla de entrada");
    assert.equal(await p.textContent("#quien"), "Sin cuaderno");
    assert.equal(await p.isHidden("#salir"), true);
    await jugarRonda(p, 1);
    assert.equal(await p.textContent("#pregunta"), "4 de 5");
    assert.match(await p.textContent("#veredicto"), /Nota de la ronda: 8 \(NT\)/);
    assert.equal(await p.textContent("#rondas"), "1");
    assert.equal(await p.isHidden("#guardado"), true, "sin cuaderno no hay marca de guardado");
    await p.reload();
    await p.waitForSelector("#juego:not([hidden])");
    assert.equal(await p.textContent("#rondas"), "1", "el perfil local de siempre sigue ahí");
    assert.ok(peticiones.every(x => !x.direccion.startsWith(servidor.base)), "ni una llamada a la puerta");
    assert.deepEqual(await p.evaluate(() => Object.keys(localStorage)), ["ejemplo-local"]);
  });
});

prueba("en el aula, con ratón: conectar, entrar, jugar y ver «Guardado ✔» con las filas en la hoja", async () => {
  await conNavegador(async ({ enlace, dispositivo, servidor, clase, hoja, tarjeta, peticiones }) => {
    const p = await dispositivo();
    await p.goto(enlace(true));
    await p.waitForSelector(".cuaderno-entrada");
    assert.equal(await p.textContent(".cuaderno-titulo"), "Vas a conectar con la clase 5B", "no se conecta en silencio");
    assert.equal(await p.textContent('[data-cuaderno="final-de-puerta"]'), "…" + servidor.puerta.replace(/\/exec$/, "").slice(-3));
    assert.ok(peticiones.every(x => !x.direccion.startsWith(servidor.base)), "antes de confirmar no se llama a la puerta");
    await captura(p, "1366x768-1-conectar");
    await p.click('[data-cuaderno="conectar"]');
    await p.waitForSelector(".cuaderno-lista .cuaderno-usuario");
    assert.equal(await p.evaluate(() => location.hash), "", "la credencial no se queda en la barra de direcciones");
    assert.equal(await p.textContent('[data-cuaderno="lugar"]'), "En el aula · 5B");
    assert.equal(await p.locator(".cuaderno-usuario").count(), 26, "los 25 usuarios y la pantalla de la clase");
    // La lista entera cabe en la pantalla de un ordenador del aula, sin desplazarse.
    const cabe = await p.evaluate(() => { const r = document.querySelector('[data-cuaderno="sin-cuaderno"]').getBoundingClientRect(); return r.bottom <= window.innerHeight && document.documentElement.scrollWidth <= window.innerWidth; });
    assert.equal(cabe, true, "a 1366 × 768 se ven todos los usuarios y el botón «Jugar sin cuaderno»");
    const pequenos = await p.evaluate(() => [...document.querySelectorAll(".cuaderno-entrada button")].filter(b => { const r = b.getBoundingClientRect(); return r.width < 44 || r.height < 44; }).length);
    assert.equal(pequenos, 0, "todos los botones se pueden pulsar con comodidad");
    await captura(p, "1366x768-2-lista");

    const t = tarjeta(1);
    await p.click('[data-usuario="' + t.usuario + '"]');
    assert.equal(await p.evaluate(() => document.activeElement.id), "cuaderno-clave", "el cursor ya está en la casilla de la contraseña");
    assert.equal(await p.getAttribute("#cuaderno-clave", "type"), "password", "la contraseña no se ve mientras se escribe");
    await captura(p, "1366x768-3-clave");
    await p.fill("#cuaderno-clave", "nolase00");
    await p.click('[data-cuaderno="entrar"]');
    await p.waitForSelector("#cuaderno-clave-aviso:not(:empty)");
    assert.match(await p.textContent("#cuaderno-clave-aviso"), /Esa contraseña no es/);
    assert.equal(await p.inputValue("#cuaderno-clave"), "", "la contraseña fallada no se queda escrita");
    await captura(p, "1366x768-4-clave-equivocada");
    await p.click("text=Ver lo que escribo");
    assert.equal(await p.getAttribute("#cuaderno-clave", "type"), "text", "el niño puede ver lo que escribe si lo pide");
    await p.fill("#cuaderno-clave", t.clave.toUpperCase());   // con las mayúsculas puestas sin querer
    await p.click('[data-cuaderno="entrar"]');
    await p.waitForSelector("#juego:not([hidden])");
    assert.match(await p.textContent("#quien"), /en el aula$/);
    assert.equal(await marca(p), "Guardado ✔");

    await jugarRonda(p, 1);
    await esperarMarca(p, "Guardado ✔");
    const [nota] = hoja("Notas");
    assert.deepEqual([nota.usuario, nota.juego, nota.area, nota.nota, nota.calificacion, nota.aciertos, nota.intentos, nota.donde, nota.tipo], [t.usuario, "multiplicopolis", "MAT", 8, "NT", 4, 5, "aula", "practica"]);
    assert.deepEqual([nota.codigo, nota.criterio], ["MAT.5.2.2", "2.2.a"], "la nota del ejemplo lleva criterio: así entra en el «Resumen»");
    assert.equal(hoja("Sesiones").length, 1);
    assert.equal(hoja("Destrezas")[0].destreza.slice(0, 6), "tabla-");
    assert.equal(hoja("Evidencias")[0].evento, "ronda");
    assert.equal(hoja("Partidas")[0].avance, 1);
    assert.equal(hoja("Avisos").length, 0);
    // El navegador ha mandado los envíos como texto plano, sin la pregunta previa que Google no contesta.
    const aLaPuerta = peticiones.filter(x => x.direccion === servidor.puerta);
    assert.ok(aLaPuerta.length >= 4 && aLaPuerta.every(x => x.metodo === "POST" && /^text\/plain/.test(x.tipo)), "todo va por POST de texto plano");
    assert.ok(!peticiones.some(x => x.metodo === "OPTIONS"));
    // En la memoria del navegador no hay contraseña, ni queda la credencial a la vista del juego.
    const memoria = await p.evaluate(() => JSON.stringify(Object.entries(localStorage)) + JSON.stringify(Object.entries(sessionStorage)));
    assert.ok(!memoria.includes(t.clave), "la contraseña no se guarda");
    assert.ok(memoria.includes(clase.aula));

    // La zona del maestro de este dispositivo.
    await p.click("#maestro summary");
    assert.match(await p.textContent("#maestro-datos"), /es del aula/);
    await p.click("#probar");
    await p.waitForFunction(() => /Respuesta leída/.test(document.querySelector("#maestro-mensaje").textContent));

    // Salir: vuelve a la entrada y en este dispositivo no queda la partida.
    await p.click("#salir");
    await p.waitForSelector(".cuaderno-lista .cuaderno-usuario");
    assert.equal(await p.isHidden("#juego"), true);
    assert.equal(await p.evaluate(() => sessionStorage.getItem("cuaderno-sesion")), null);
    assert.equal(await p.evaluate(u => localStorage.getItem("ejemplo-de-" + u), t.usuario), null, "el juego ha olvidado lo de ese alumno");
    // Y la pantalla de entrada le dice al que se va que ya puede cerrar: no se queda en blanco.
    assert.equal(await p.textContent('[data-cuaderno="despedida"]'), "Todo guardado ✔ Ya puedes cerrar");
    assert.equal(await p.isVisible('[data-cuaderno="despedida"]'), true);
    // La lista sale por orden alfabético, con la pantalla de la clase al final.
    const enLista = await p.$$eval(".cuaderno-lista [data-usuario]", bs => bs.map(b => b.dataset.usuario));
    assert.deepEqual(enLista.slice(0, 25), enLista.slice(0, 25).slice().sort());
    assert.match(enLista[25], /^pantalla-/);
  });
});

prueba("el ensayo completo sin Google: la página del maestro saca los enlaces con la puerta del servidor de pruebas, un alumno entra con ellos y su nota llega al Resumen", async () => {
  await conNavegador(async ({ pagina, dispositivo, servidor, clase, hoja, tarjeta }) => {
    // El maestro abre su página contra el servidor de pruebas, como dice el README.
    const maestro = await dispositivo();
    await maestro.goto(pagina.replace("/ejemplo/", "/maestro/index.html") + "?pruebas=" + servidor.base);
    await maestro.waitForSelector("#usuarios .usuario");
    await maestro.click("#pestana-clases");
    await maestro.click('[data-accion="enlaces"]');
    // La puerta viene ya puesta (la del servidor de pruebas, que no empieza por https) y vale tal cual.
    assert.equal(await maestro.inputValue("#puerta-" + clase.aula), servidor.puerta);
    await maestro.fill("#juego-" + clase.aula, pagina);
    await maestro.click('[data-accion="sacar-enlaces"]');
    await maestro.waitForSelector("#enlaces");
    const delAula = await maestro.inputValue("#enlace-aula");
    assert.ok(delAula.startsWith(pagina + "#cuaderno=3&puerta=" + encodeURIComponent(servidor.puerta)));
    assert.ok(delAula.includes("&credencial="));
    // Con ese enlace se conecta un dispositivo del aula y entra un alumno.
    const p = await dispositivo(), t = tarjeta(3);
    await conectar(p, delAula);
    await entrarConRaton(p, t);
    assert.match(await p.textContent("#quien"), /en el aula$/);
    await jugarRonda(p, 0);
    await esperarMarca(p, "Guardado ✔");
    // El maestro escribe las fechas de los trimestres y actualiza el resumen: la nota del ensayo está ahí.
    const clases = servidor.montaje.pestanas.get("Clases"), hoy = new Date();
    const dentroDe = meses => new Date(Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth() + meses, 15)).toISOString().slice(0, 10);
    clases[1][clases[0].indexOf("t1_hasta")] = dentroDe(1);
    clases[1][clases[0].indexOf("t2_hasta")] = dentroDe(4);
    const r = servidor.maestro("actualizarResumen", {});
    assert.deepEqual([r.filas, r.sinCriterio], [1, 0]);
    const [fila] = hoja("Resumen");
    assert.deepEqual([fila.usuario, fila.codigo, fila.trimestre, fila.juego, fila.n_notas, fila.nota, fila.calificacion, fila.origen], [t.usuario, "MAT.5.2.2", 1, "multiplicopolis", 1, 10, "SB", "media"]);
    // Al final de la clase, el maestro ve en su página a qué hora guardó cada uno.
    await p.click("#salir");
    await p.waitForSelector(".cuaderno-lista .cuaderno-usuario");
    await maestro.click("#actualizar");
    await maestro.click("#pestana-jugado");
    const celdas = await maestro.$$eval(`#tabla-de-juego tr[data-usuario="${t.usuario}"] td`, tds => tds.map(td => td.textContent.trim()));
    assert.deepEqual(celdas.slice(1, 3), ["hoy", "en el aula"]);
    assert.match(celdas[3], /^a las \d\d:\d\d$/);
  });
});

prueba("solo con el teclado: elegir usuario con las flechas, escribir la contraseña y seguir la partida de otro día", async () => {
  await conNavegador(async ({ enlace, dispositivo, tarjeta, hoja, servidor }) => {
    // Primero juega en un ordenador…
    const uno = await dispositivo(), t = tarjeta(2);
    await conectar(uno, enlace(true));
    await entrarConRaton(uno, t);
    await jugarRonda(uno);
    await esperarMarca(uno, "Guardado ✔");
    await uno.click("#salir");
    await uno.waitForSelector(".cuaderno-lista");
    servidor.avanzarReloj(3600000);          // una hora después…
    // …sigue en otro, sin tocar el ratón.
    const p = await dispositivo();
    await p.goto(enlace(true));
    await p.waitForSelector('[data-cuaderno="conectar"]');
    assert.equal(await p.evaluate(() => document.activeElement.dataset.cuaderno), "conectar", "el foco está en «Conectar»");
    await p.keyboard.press("Enter");
    await p.waitForSelector(".cuaderno-lista .cuaderno-usuario");
    assert.equal(await p.evaluate(() => document.activeElement.tagName), "H2", "al llegar a la lista ningún usuario parece ya elegido");
    await p.keyboard.press("Tab");
    const usuarios = await p.evaluate(() => [...document.querySelectorAll(".cuaderno-usuario")].map(b => b.dataset.usuario));
    assert.equal(await p.evaluate(() => document.activeElement.dataset.usuario), usuarios[0]);
    await p.keyboard.press("ArrowDown");
    const columnas = usuarios.indexOf(await p.evaluate(() => document.activeElement.dataset.usuario));
    assert.ok(columnas >= 5, "la flecha abajo baja una fila entera (" + columnas + " columnas)");
    await p.keyboard.press("Home");
    for (let i = 0; i < usuarios.indexOf(t.usuario); i++) await p.keyboard.press("ArrowRight");
    assert.equal(await p.evaluate(() => document.activeElement.dataset.usuario), t.usuario);
    await p.keyboard.press("Enter");
    await p.waitForSelector("#cuaderno-clave");
    // Escape vuelve a la lista sin entrar.
    await p.keyboard.press("Escape");
    await p.waitForSelector(".cuaderno-lista .cuaderno-usuario");
    await p.focus('[data-usuario="' + t.usuario + '"]');
    await p.keyboard.press("Enter");
    await p.keyboard.type(t.clave);
    await p.keyboard.press("Enter");
    await p.waitForSelector('[data-cuaderno="empezar"]');
    assert.match(await p.textContent('[data-cuaderno="ultima-partida"]'), /^Tu última partida guardada: hoy a las? \d{1,2}:\d{2}\.$/);
    await captura(p, "1366x768-5-bienvenida");
    assert.equal(await p.evaluate(() => document.activeElement.dataset.cuaderno), "empezar");
    await p.keyboard.press("Enter");
    await p.waitForSelector("#juego:not([hidden])");
    assert.equal(await p.textContent("#rondas"), "1", "la partida ha venido de la hoja");
    assert.match(await p.textContent("#destrezas"), /Tabla del \d \(multiplicopolis\): 5 de 5/);
    assert.equal(await p.evaluate(() => document.activeElement.id), "respuesta", "y se puede seguir jugando sin coger el ratón");
    await jugarRonda(p);
    await esperarMarca(p, "Guardado ✔");
    assert.equal(hoja("Partidas")[0].avance, 2);
    assert.equal(hoja("Partidas").length, 1);
  });
});

prueba("al recargar con alguien dentro pregunta «¿Eres…?»: «Sí, sigo» continúa y «No soy yo» cierra la sesión", async () => {
  await conNavegador(async ({ enlace, dispositivo, tarjeta }) => {
    const p = await dispositivo(), t = tarjeta(3);
    await conectar(p, enlace(true));
    await entrarConRaton(p, t);
    await jugarRonda(p);
    await p.reload();
    await p.waitForSelector('[data-cuaderno="si-sigo"]');
    assert.match(await p.textContent(".cuaderno-titulo"), /^¿Eres [A-Z][a-z]+ \d+\?$/);
    assert.equal(await p.isHidden("#juego"), true, "hasta que conteste no se ve la partida de nadie");
    await captura(p, "1366x768-6-eres-tu");
    await p.click('[data-cuaderno="si-sigo"]');
    await p.waitForSelector("#juego:not([hidden])");
    assert.equal(await p.textContent("#rondas"), "1", "sigue con lo que llevaba, aunque no hubiera subido todavía");
    await p.reload();
    await p.click('[data-cuaderno="no-soy-yo"]');
    await p.waitForSelector(".cuaderno-lista .cuaderno-usuario");
    assert.equal(await p.evaluate(() => sessionStorage.getItem("cuaderno-sesion")), null);
    await p.click('[data-cuaderno="sin-cuaderno"]');
    await p.waitForSelector("#juego:not([hidden])");
    assert.equal(await p.textContent("#quien"), "Sin cuaderno");
    assert.equal(await p.textContent("#rondas"), "0", "quien juega sin cuaderno no ve la partida del anterior");
    assert.equal(await p.textContent("#salir"), "Entrar en el cuaderno");
  });
});

prueba("con la red cortada se sigue jugando, la marca dice «Pendiente de guardar» y sube sola al volver", async () => {
  await conNavegador(async ({ enlace, dispositivo, tarjeta, hoja }) => {
    const p = await dispositivo(), t = tarjeta(4);
    await conectar(p, enlace(true));
    await entrarConRaton(p, t);
    await p.context().setOffline(true);
    await jugarRonda(p, 2);
    await esperarMarca(p, "Pendiente de guardar (5)");
    assert.equal(await p.getAttribute("#guardado", "data-estado"), "pendiente");
    assert.equal(hoja("Notas").length, 0);
    await p.click("#maestro summary");
    await p.click("#enviar");
    await p.waitForFunction(() => /No hay conexión con la hoja/.test(document.querySelector("#maestro-mensaje").textContent));
    assert.match(await p.textContent("#maestro-datos"), /Pendiente de subir.*: 5/);
    await p.context().setOffline(false);
    await p.evaluate(() => window.dispatchEvent(new Event("online")));
    await esperarMarca(p, "Guardado ✔", 30000);
    assert.equal(hoja("Notas").length, 1);
    assert.equal(hoja("Notas")[0].nota, 6);
    assert.equal(hoja("Partidas")[0].avance, 1);
  });
});

prueba("sin red no se puede entrar: la pantalla lo dice y ofrece jugar sin cuaderno", async () => {
  await conNavegador(async ({ enlace, dispositivo, tarjeta }) => {
    const p = await dispositivo(), t = tarjeta(5);
    await conectar(p, enlace(true));
    await p.context().setOffline(true);
    await p.click('[data-usuario="' + t.usuario + '"]');
    await p.fill("#cuaderno-clave", t.clave);
    await p.click('[data-cuaderno="entrar"]');
    await p.waitForSelector("#cuaderno-clave-aviso:not(:empty)");
    assert.match(await p.textContent("#cuaderno-clave-aviso"), /Hoy no hay conexión con el cuaderno\. Puedes jugar sin cuaderno\./);
    await captura(p, "1366x768-7-sin-conexion");
    await p.click('[data-cuaderno="sin-cuaderno"]');
    await p.waitForSelector("#juego:not([hidden])");
    assert.equal(await p.textContent("#quien"), "Sin cuaderno");
    await jugarRonda(p);
    assert.equal(await p.textContent("#rondas"), "1", "la clase no se para");
  });
});

prueba("cinco contraseñas falladas: «Pídele ayuda a tu maestro», y se puede jugar sin cuaderno", async () => {
  await conNavegador(async ({ enlace, dispositivo, tarjeta, hoja }) => {
    const p = await dispositivo(), t = tarjeta(6);
    await conectar(p, enlace(true));
    await p.click('[data-usuario="' + t.usuario + '"]');
    for (let i = 1; i <= 5; i++) {
      await p.fill("#cuaderno-clave", "nolase0" + i);
      await p.keyboard.press("Enter");
      await p.waitForFunction(n => document.querySelector('[data-cuaderno="entrar"]').textContent === "Entrar" && (document.querySelector("#cuaderno-clave-aviso").dataset.error || "") === (n < 5 ? "clave" : "bloqueado"), i);
    }
    assert.match(await p.textContent("#cuaderno-clave-aviso"), /Demasiados intentos\. Pídele ayuda a tu maestro\. Podrás probar otra vez dentro de un minuto\./);
    assert.equal(await p.locator('[data-cuaderno="sin-cuaderno"]').count(), 1);
    await captura(p, "1366x768-8-bloqueado");
    assert.equal(hoja("Avisos")[0].tipo, "bloqueo");
  });
});

prueba("al cerrar la página con cosas pendientes sale un último envío, y llega a la hoja", async () => {
  await conNavegador(async ({ enlace, dispositivo, tarjeta, hoja, servidor }) => {
    const p = await dispositivo(), t = tarjeta(7);
    await conectar(p, enlace(true));
    await entrarConRaton(p, t);
    await jugarRonda(p);
    await esperarMarca(p, "Guardado ✔");
    servidor.avanzarReloj(25000);           // para la hoja ya han pasado los veinte segundos entre dos envíos
    await p.click("#otra");
    await jugarRonda(p);
    assert.equal(await marca(p), "Pendiente de guardar (5)", "la segunda ronda espera su turno de envío");
    await p.goto("about:blank");            // el alumno cierra sin mirar la marca
    assert.ok(await hasta(() => hoja("Notas").length === 2), "el envío de cierre ha llegado");
    assert.equal(hoja("Partidas")[0].avance, 2);
    assert.equal(hoja("Sesiones")[0].actividades, 2);
    // Lo que ha visto el servidor: dos guardados aceptados (el normal y el de cierre), ninguno rechazado por no
    // ir como texto plano, y un solo envío de cierre aunque el navegador avise dos veces de que la página se va.
    assert.ok(await hasta(() => servidor.registro.filter(r => r.accion === "guardar").length >= 2));
    await new Promise(hecho => setTimeout(hecho, 300));
    assert.deepEqual(servidor.registro.filter(r => r.accion !== "hola" && r.accion !== "lista").map(r => r.accion + ":" + r.resultado), ["entrar:ok", "guardar:ok", "guardar:ok"]);
  });
});

prueba("en un móvil, en casa: la entrada cabe, se entra con el dedo y de casa sube solo el progreso", async () => {
  await conNavegador(async ({ enlace, dispositivo, tarjeta, hoja }) => {
    const p = await dispositivo({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const t = tarjeta(8);
    await p.goto(enlace(false));
    await p.waitForSelector('[data-cuaderno="conectar"]');
    assert.equal(await p.textContent(".cuaderno-debajo"), "Enlace para jugar en casa");
    await captura(p, "movil-1-conectar");
    await p.tap('[data-cuaderno="conectar"]');
    await p.waitForSelector(".cuaderno-lista .cuaderno-usuario");
    assert.equal(await p.textContent('[data-cuaderno="lugar"]'), "En casa · 5B");
    const medidas = await p.evaluate(() => ({
      ancho: document.documentElement.scrollWidth, ventana: window.innerWidth,
      pequenos: [...document.querySelectorAll(".cuaderno-entrada button")].filter(b => { const r = b.getBoundingClientRect(); return r.width < 44 || r.height < 44; }).length,
      cortados: [...document.querySelectorAll(".cuaderno-nombre")].filter(n => n.scrollWidth > n.clientWidth + 1).length,
      letra: Math.min(...[...document.querySelectorAll(".cuaderno-entrada *")].filter(e => e.children.length === 0 && e.textContent.trim()).map(e => parseFloat(getComputedStyle(e).fontSize))),
    }));
    assert.ok(medidas.ancho <= medidas.ventana, "no hay que desplazarse hacia los lados");
    assert.equal(medidas.pequenos, 0, "todos los botones tienen tamaño para el dedo");
    assert.equal(medidas.cortados, 0, "ningún nombre de usuario sale cortado");
    assert.ok(medidas.letra >= 15, "ninguna letra es demasiado pequeña (" + medidas.letra + " px)");
    await captura(p, "movil-2-lista");
    await p.tap('[data-usuario="' + t.usuario + '"]');
    await p.waitForSelector("#cuaderno-clave");
    await captura(p, "movil-3-clave");
    await p.fill("#cuaderno-clave", t.clave);
    await p.tap('[data-cuaderno="entrar"]');
    await p.waitForSelector("#juego:not([hidden])");
    assert.match(await p.textContent("#quien"), /en casa$/);
    await captura(p, "movil-4-juego");
    await jugarRonda(p);
    await esperarMarca(p, "Guardado ✔");
    assert.equal(hoja("Notas").length, 0, "de casa no suben notas");
    assert.equal(hoja("Evidencias").length, 0);
    const [sesion] = hoja("Sesiones");
    assert.deepEqual([sesion.donde, sesion.minutos], ["casa", ""], "de casa se guarda solo el día");
    assert.equal(hoja("Partidas")[0].avance, 1, "pero la partida sí, para seguir en clase");
    assert.equal(hoja("Destrezas").length, 1);
  });
});

prueba("un dispositivo con dos clases pregunta primero «¿De qué clase eres?»", async () => {
  await conNavegador(async ({ enlace, dispositivo, servidor }) => {
    const otra = servidor.maestro("nuevaClase", { grupo: "3A", curso: 3, alumnos: 4, reserva: 0 });
    const p = await dispositivo();
    await conectar(p, enlace(true));
    await p.goto(enlace(true).replace(/aula=[^&]+/, "aula=" + otra.aula));
    await p.reload();
    await p.waitForSelector('[data-cuaderno="conectar"]');
    assert.equal(await p.textContent(".cuaderno-titulo"), "Vas a añadir la clase 3A");
    await p.click('[data-cuaderno="conectar"]');
    await p.waitForSelector('[data-cuaderno="clase"]');
    assert.equal(await p.textContent(".cuaderno-titulo"), "¿De qué clase eres?");
    assert.deepEqual(await p.locator('[data-cuaderno="clase"]').allTextContents(), ["5B", "3A"]);
    await captura(p, "1366x768-9-clases");
    await p.click('[data-cuaderno="clase"] >> nth=1');
    await p.waitForSelector(".cuaderno-lista .cuaderno-usuario");
    assert.equal(await p.textContent('[data-cuaderno="lugar"]'), "En el aula · 3A");
    assert.equal(await p.locator(".cuaderno-usuario").count(), 5);
    const t = otra.tarjetas[0];
    await entrarConRaton(p, t);
    assert.match(await p.textContent("#quien"), /en el aula$/);
  });
});

prueba("dos pestañas del mismo navegador comparten la lista de pendientes y las dos acaban en «Guardado ✔»", async () => {
  await conNavegador(async ({ enlace, pagina, dispositivo, tarjeta, hoja, servidor }) => {
    const a = await dispositivo(), t1 = tarjeta(9), t2 = tarjeta(10);
    await conectar(a, enlace(true));
    await entrarConRaton(a, t1);
    // Otra pestaña del mismo navegador: ya está conectada (misma memoria), pero no hereda la sesión de la primera.
    const b = await a.context().newPage();
    await b.goto(pagina);
    await b.waitForSelector(".cuaderno-lista .cuaderno-usuario");
    assert.equal(await b.locator('[data-cuaderno="si-sigo"]').count(), 0, "la sesión de una pestaña no aparece en la otra");
    await entrarConRaton(b, t2);
    await Promise.all([jugarRonda(a), jugarRonda(b)]);
    await Promise.all([esperarMarca(a, "Guardado ✔", 30000), esperarMarca(b, "Guardado ✔", 30000)]);
    assert.deepEqual(hoja("Notas").map(n => n.usuario).sort(), [t1.usuario, t2.usuario].sort());
    assert.equal(await a.evaluate(() => typeof navigator.locks), "object", "este navegador tiene cerrojo entre pestañas");
    const claves = await a.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith("cuaderno-pendientes:")).sort());
    assert.deepEqual(claves, ["cuaderno-pendientes:" + t1.usuario, "cuaderno-pendientes:" + t2.usuario].sort(), "queda la ficha de cada uno y ningún elemento por subir");
    assert.equal(servidor.registro.filter(r => r.accion === "guardar" && r.resultado !== "ok").length, 0, "ningún guardado ha chocado con otro");
  });
});

prueba("el mismo alumno juega en dos ordenadores: el ejemplo junta las dos partidas y no desaparece ninguna ronda", async () => {
  await conNavegador(async ({ enlace, dispositivo, hoja, tarjeta, servidor }) => {
    const t = tarjeta(3), a = await dispositivo(), b = await dispositivo();
    await conectar(a, enlace(true)); await entrarConRaton(a, t);
    await conectar(b, enlace(true)); await entrarConRaton(b, t);
    // Guarda hasta que la marca dice «Guardado ✔» (por medio puede haber un conflicto que se junta y se reenvía).
    const guardarDelTodo = async p => {
      for (let i = 0; i < 12; i++) {
        servidor.avanzarReloj(25000);
        await p.evaluate(() => window.cuaderno.enviarAhora());
        if ((await marca(p)) === "Guardado ✔") return;
        await new Promise(h => setTimeout(h, 150));
      }
      assert.fail("no ha terminado de guardar: " + (await marca(p)));
    };
    const partidaEnHoja = () => { const [f] = hoja("Partidas", x => x.usuario === t.usuario && x.hueco === "principal"); return f ? JSON.parse(f._cruda.slice(7).map(c => String(c ?? "").replace(/^~/, "")).join("")) : null; };
    // Dos rondas en cada uno, alternando (4 de 5 en cada ronda: 40 puntos).
    for (const p of [a, b, a, b]) { await jugarRonda(p, 1); await guardarDelTodo(p); await p.click("#otra"); }
    // En la hoja hay UNA partida con las cuatro rondas. Antes el ejemplo no juntaba: quedaba «rondas: 2, puntos: 80».
    assert.deepEqual([partidaEnHoja().rondas, partidaEnHoja().puntos, Object.keys(partidaEnHoja().hechas).length], [4, 160, 4]);
    assert.equal(hoja("Notas", x => x.usuario === t.usuario).length, 4);
    assert.equal(hoja("Partidas", x => x.usuario === t.usuario).length, 1, "ninguna partida se ha quedado esperando");
    // El último que ha guardado ya lo tiene todo en pantalla…
    assert.deepEqual([await b.textContent("#rondas"), await b.textContent("#puntos")], ["4", "160"]);
    // …y el otro, en cuanto guarda su siguiente ronda: recibe lo del compañero junto con lo suyo.
    await jugarRonda(a, 1);
    await guardarDelTodo(a);
    assert.ok(await hasta(async () => (await a.textContent("#rondas")) === "5"), "rondas en la pantalla del primero: " + (await a.textContent("#rondas")));
    assert.deepEqual([partidaEnHoja().rondas, partidaEnHoja().puntos], [5, 200]);
  });
});

prueba("en casa el ejemplo no enseña una «nota» que el maestro no va a ver: dice que es práctica", async () => {
  await conNavegador(async ({ enlace, dispositivo, hoja, tarjeta }) => {
    const t = tarjeta(4), p = await dispositivo();
    await conectar(p, enlace(false));
    await entrarConRaton(p, t);
    assert.match(await p.textContent("#quien"), /en casa/);
    await jugarRonda(p, 1);
    assert.equal(await p.textContent("#veredicto"), "Práctica: 4 de 5 (en casa no cuenta para nota)");
    await p.evaluate(() => window.cuaderno.enviarAhora());
    assert.equal(hoja("Notas", x => x.usuario === t.usuario).length, 0, "de casa no se guarda la nota");
    assert.equal(hoja("Destrezas", x => x.usuario === t.usuario).length, 1, "pero sí lo practicado");
  });
});

prueba("un enlace del aula que no es el de este cuaderno no cambia nada, y un ordenador que deja de contar como del aula lo dice en rojo", async () => {
  await conNavegador(async ({ enlace, dispositivo, hoja, tarjeta, servidor, clase, pagina }) => {
    const p = await dispositivo(), t = tarjeta(5);
    await conectar(p, enlace(true));
    assert.match(await p.textContent('[data-cuaderno="lugar"]'), /En el aula/);
    // Alguien abre en ese ordenador un enlace hecho a mano: la puerta y la clase buenas, y una credencial inventada.
    await p.goto(pagina + "#cuaderno=3&puerta=" + encodeURIComponent(servidor.puerta) + "&aula=" + clase.aula + "&credencial=inventada1234567890");
    await p.reload();
    await p.waitForSelector('[data-cuaderno="conectar"]');
    assert.match(await p.textContent(".cuaderno-entrada"), /Vas a cambiar el enlace del aula de este dispositivo/);
    await p.click('[data-cuaderno="conectar"]');
    await p.waitForFunction(() => /no vale/.test(document.querySelector(".cuaderno-entrada .cuaderno-error")?.textContent || ""));
    assert.match(await p.textContent(".cuaderno-entrada .cuaderno-error"), /Este enlace del aula no vale: no es el de este cuaderno\. Este dispositivo sigue conectado como estaba\. Avisa a tu maestro\./);
    await p.click('[data-cuaderno="conectar"]');   // ahora dice «Seguir»
    await p.waitForSelector(".cuaderno-lista .cuaderno-usuario");
    assert.match(await p.textContent('[data-cuaderno="lugar"]'), /En el aula/, "sigue siendo del aula");
    // El maestro genera una credencial nueva y no vuelve a abrir el enlace en este ordenador: el alumno lo ve en rojo.
    servidor.maestro("credencialNueva", {});
    await p.click('[data-usuario="' + t.usuario + '"]');
    await p.fill("#cuaderno-clave", t.clave);
    await p.click('[data-cuaderno="entrar"]');
    await p.waitForSelector('[data-cuaderno="sin-aula"]');
    assert.match(await p.textContent('[data-cuaderno="sin-aula"]'), /Este ordenador ya no cuenta como del aula: lo que hagas hoy no contará para nota\. Avisa a tu maestro/);
    await p.click('[data-cuaderno="empezar"]');
    await p.waitForSelector("#juego:not([hidden])");
    await jugarRonda(p, 0);
    assert.match(await p.textContent("#veredicto"), /^Práctica: 5 de 5/);
    await p.evaluate(() => window.cuaderno.enviarAhora());
    assert.match(await marca(p), /Hoy no cuenta para nota: avisa a tu maestro/);
    assert.equal(hoja("Notas", x => x.usuario === t.usuario).length, 0);
    // Y la zona del maestro del juego ya no dice «es del aula».
    await p.click("#maestro summary");
    assert.match(await p.textContent("#maestro-datos"), /TIENE un enlace del aula, pero el cuaderno ya no lo da por bueno/);
  });
});
