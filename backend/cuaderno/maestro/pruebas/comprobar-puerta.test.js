// La página de comprobación de la puerta (maestro/comprobar-puerta.html) en un navegador de verdad, contra el
// servidor de pruebas, que contesta como Google: con una redirección y solo a envíos de texto plano.
// No es Google: que aquí se lea la respuesta no demuestra que se vaya a leer con la puerta de verdad.
import { describe, test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { mkdirSync } from "node:fs";
import { arrancarServidor } from "../../servidor-de-pruebas.js";
import { abrirNavegador, buscarPlaywright, servirCarpeta, CARPETA_DE_CAPTURAS } from "./ayudas.js";

const HAY_PLAYWRIGHT = !!buscarPlaywright();
let navegador = null, web = null;
before(async () => { if (HAY_PLAYWRIGHT) { navegador = await abrirNavegador(); web = await servirCarpeta(); } });
after(async () => { if (navegador) await navegador.close(); if (web) await web.cerrar(); });

async function abrir(opciones = {}) {
  const cuaderno = await arrancarServidor({ callado: true, semilla: 11 });
  const clase = cuaderno.maestro("nuevaClase", { grupo: "PRUEBA", curso: 5, alumnos: 4, reserva: 0 });
  const contexto = await navegador.newContext({ viewport: opciones.pantalla || { width: 900, height: 800 } });
  const pagina = await contexto.newPage();
  const errores = [], peticiones = [];
  pagina.on("pageerror", e => errores.push(e.message));
  pagina.on("request", r => peticiones.push(r.url()));
  await pagina.goto(web.base + "/comprobar-puerta.html" + (opciones.cola || ""));
  return { pagina, cuaderno, clase, errores, peticiones, cerrar: async () => { await contexto.close(); await cuaderno.cerrar(); } };
}
const resultado = async (pagina, donde, patron) => {
  await pagina.waitForFunction(([id, fuente]) => new RegExp(fuente).test(document.getElementById(id).textContent), [donde, patron.source]);
  return pagina.textContent("#" + donde);
};

describe("comprobar la puerta", { skip: HAY_PLAYWRIGHT ? false : "Playwright no está instalado en este ordenador" }, () => {
  test("«Respuesta leída»: el envío sale como texto plano y se lee lo que contesta la puerta", async () => {
    const { pagina, cuaderno, errores, peticiones, cerrar } = await abrir();
    try {
      await pagina.fill("#puerta", cuaderno.puerta);
      await pagina.click("#probar");
      const texto = await resultado(pagina, "resultado-puerta", /Respuesta leída/);
      assert.match(texto, new RegExp("Libro " + cuaderno.montaje.secretos.get("libro") + " · curso abierto · se borra el \\d{4}-09-30"));
      assert.match(texto, /Ha tardado \d+ milisegundos/);
      // La puerta de pruebas, como Google, solo atiende envíos de texto plano: si se ha leído, es que iba así.
      assert.deepEqual(cuaderno.registro.map(r => [r.accion, r.resultado]), [["hola", "ok"]]);
      // Con el curso cerrado lo dice.
      cuaderno.maestro("cerrarCurso", {});
      await pagina.click("#probar");
      assert.match(await resultado(pagina, "resultado-puerta", /curso cerrado/), /Respuesta leída/);
      // No guarda nada y no llama a ningún otro sitio.
      assert.deepEqual(await pagina.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie]), [0, 0, ""]);
      assert.ok(peticiones.every(u => u.startsWith(web.base + "/") || u.startsWith(cuaderno.base + "/")), String(peticiones));
      assert.deepEqual(errores, []);
      if (process.env.CAPTURAS === "1") { mkdirSync(CARPETA_DE_CAPTURAS, { recursive: true }); await pagina.screenshot({ path: CARPETA_DE_CAPTURAS + "13-comprobar-la-puerta.png", fullPage: true }); }
    } finally { await cerrar(); }
  });

  test("una tarjeta: la lista de la clase, entrar «en casa» y, con el enlace del aula, «en el aula»", async () => {
    const { pagina, cuaderno, clase, errores, cerrar } = await abrir();
    try {
      const tarjeta = clase.tarjetas[1];
      await pagina.fill("#puerta", cuaderno.puerta);
      await pagina.fill("#aula", clase.aula);
      await pagina.click("#ver-lista");
      assert.match(await resultado(pagina, "resultado-lista", /La clase tiene/), /La clase tiene 5 usuarios.*Curso 5/);
      const opciones = await pagina.$$eval("#usuario option", os => os.map(o => o.value));
      assert.deepEqual(opciones, clase.tarjetas.map(t => t.usuario).concat([clase.pantalla.usuario]).sort());
      await pagina.selectOption("#usuario", tarjeta.usuario);
      // Con la contraseña de otro: la puerta funciona, pero no entra.
      await pagina.fill("#clave", clase.tarjetas[2].clave);
      await pagina.click("#entrar");
      assert.match(await resultado(pagina, "resultado-entrar", /contraseña/), /esa contraseña no es la de ese usuario/);
      assert.equal(await pagina.inputValue("#clave"), "", "la contraseña no se queda escrita");
      // Con la suya, sin enlace del aula: en casa.
      await pagina.fill("#clave", tarjeta.clave);
      await pagina.click("#entrar");
      assert.match(await resultado(pagina, "resultado-entrar", /Tarjeta correcta/), new RegExp("Tarjeta correcta: " + tarjeta.usuario + " ha entrado.*en casa"));
      // Pegando el enlace del aula entero, se reparte solo y cuenta como «en el aula».
      const enlace = "https://ejemplo.github.io/juego/#cuaderno=3&puerta=" + encodeURIComponent(cuaderno.puerta) + "&aula=" + clase.aula + "&credencial=" + encodeURIComponent(cuaderno.credencial());
      await pagina.fill("#puerta", enlace);
      await pagina.fill("#aula", "");
      await pagina.click("#ver-lista");
      await resultado(pagina, "resultado-lista", /La clase tiene 5/);
      assert.equal(await pagina.inputValue("#puerta"), cuaderno.puerta);
      assert.equal(await pagina.inputValue("#aula"), clase.aula);
      await pagina.selectOption("#usuario", tarjeta.usuario);
      await pagina.fill("#clave", tarjeta.clave);
      await pagina.click("#entrar");
      assert.match(await resultado(pagina, "resultado-entrar", /en el aula/), /Tarjeta correcta/);
      // La credencial no se enseña en ningún sitio de la página.
      assert.ok(!(await pagina.content()).includes(cuaderno.credencial()));
      // Entrar no escribe ninguna fila en las pestañas de datos.
      for (const pestana of ["Notas", "Sesiones", "Partidas", "Destrezas", "Evidencias"]) assert.equal(cuaderno.montaje.tabla(pestana).length, 0, pestana);
      assert.deepEqual(errores, []);
    } finally { await cerrar(); }
  });

  test("abierta con un enlace de clase detrás, se rellena sola y borra el enlace de la barra", async () => {
    const { pagina, cuaderno, clase, cerrar } = await abrir({ cola: "#cuaderno=3&puerta=" + encodeURIComponent("http://127.0.0.1:1/exec") + "&aula=PRUEBA-abcd&credencial=secreto-inventado" });
    try {
      assert.equal(await pagina.inputValue("#puerta"), "http://127.0.0.1:1/exec");
      assert.equal(await pagina.inputValue("#aula"), "PRUEBA-abcd");
      assert.ok(!pagina.url().includes("credencial"));
      assert.ok(cuaderno && clase);
    } finally { await cerrar(); }
  });

  test("lo que puede salir mal se dice con una frase distinta cada vez", async () => {
    const { pagina, cuaderno, clase, errores, cerrar } = await abrir();
    // Un sitio que contesta, pero sin dejar que una página de otro sitio lea la respuesta.
    const mudo = http.createServer((req, res) => { res.writeHead(200, { "Content-Type": "application/json" }); res.end('{"ok":true}'); });
    await new Promise(hecho => mudo.listen(0, "127.0.0.1", hecho));
    try {
      await pagina.click("#probar");
      assert.match(await resultado(pagina, "resultado-puerta", /Pega la dirección/), /https:\/\//);
      await pagina.fill("#puerta", "https://script.google.com/macros/s/INVENTADA/dev");
      await pagina.click("#probar");
      assert.match(await resultado(pagina, "resultado-puerta", /editor/), /Termina en \/dev/);
      // La puerta devuelve una página de error (como Google cuando falla o cuando el acceso no es para cualquiera).
      await fetch(cuaderno.base + "/_pruebas/ajustes", { method: "POST", body: JSON.stringify({ guion: ["html"] }) });
      await pagina.fill("#puerta", cuaderno.puerta);
      await pagina.click("#probar");
      assert.match(await resultado(pagina, "resultado-puerta", /no es el cuaderno/), /Quién tiene acceso/);
      // El envío sale, pero la respuesta no se puede leer.
      await pagina.fill("#puerta", "http://127.0.0.1:" + mudo.address().port + "/exec");
      await pagina.click("#probar");
      assert.match(await resultado(pagina, "resultado-puerta", /Enviado/), /Enviado, pero no puedo leer la respuesta/);
      // No hay nadie en esa dirección.
      await pagina.fill("#puerta", "http://127.0.0.1:1/exec");
      await pagina.click("#probar");
      assert.match(await resultado(pagina, "resultado-puerta", /No llega/), /No hay conexión/);
      // Un código de clase mal escrito no llega a enviarse; uno que no existe lo dice la puerta.
      await pagina.fill("#puerta", cuaderno.puerta);
      await pagina.fill("#aula", "5b");
      await pagina.click("#ver-lista");
      assert.match(await resultado(pagina, "resultado-lista", /forma esperada/), /PRUEBA-h2d6/);
      await pagina.fill("#aula", "PRUEBA-zzzz");
      await pagina.click("#ver-lista");
      assert.match(await resultado(pagina, "resultado-lista", /no da la lista/), /Esa clase no existe o está cerrada/);
      assert.equal(await pagina.isDisabled("#entrar"), true);
      assert.ok(clase);
      assert.deepEqual(errores, []);
    } finally { await cerrar(); mudo.closeAllConnections(); mudo.close(); }
  });

  test("lo que conteste una puerta falsa se pinta como texto, y en un móvil cabe", async () => {
    const { pagina, errores, cerrar } = await abrir({ pantalla: { width: 380, height: 760 } });
    const trampa = '<img src=x onerror="window.colado=1">';
    const falsa = http.createServer((req, res) => {
      res.writeHead(200, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
      res.end(JSON.stringify({ ok: true, abierto: true, libro: trampa, fin: trampa, hora: trampa, aula: "PRUEBA-abcd", curso: trampa, usuarios: [{ usuario: trampa }, { usuario: "lince-27" }] }));
    });
    await new Promise(hecho => falsa.listen(0, "127.0.0.1", hecho));
    try {
      await pagina.fill("#puerta", "http://127.0.0.1:" + falsa.address().port + "/exec");
      await pagina.click("#probar");
      assert.ok((await resultado(pagina, "resultado-puerta", /Respuesta leída/)).includes(trampa));
      await pagina.fill("#aula", "PRUEBA-abcd");
      await pagina.click("#ver-lista");
      await resultado(pagina, "resultado-lista", /La clase tiene 1 usuarios/);
      assert.deepEqual(await pagina.$$eval("#usuario option", os => os.map(o => o.value)), ["lince-27"]);
      assert.equal(await pagina.evaluate(() => window.colado), undefined);
      assert.equal(await pagina.locator("main img").count(), 0);
      assert.ok(await pagina.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) <= 1);
      assert.deepEqual(errores, []);
    } finally { await cerrar(); falsa.closeAllConnections(); falsa.close(); }
  });
});
