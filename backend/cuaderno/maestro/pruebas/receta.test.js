// EL EJEMPLO DE LA RECETA PARA CONECTAR UN JUEGO (docs/cuaderno-comun/06-como-conectar-un-juego.md)
//
// Saca del documento el juego de ejemplo, tal como está escrito, y lo juega en un navegador de verdad contra el
// servidor de pruebas, con la biblioteca de cliente/ tal como está hoy. Si la biblioteca cambia y el ejemplo deja
// de funcionar, esta prueba falla: entonces lo que hay que corregir es el documento (o avisar del cambio).
// No es Google: lo que pase aquí no demuestra nada del servicio real.
import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { arrancarServidor } from "../../servidor-de-pruebas.js";
import { abrirNavegador, buscarPlaywright } from "./ayudas.js";

const DOCUMENTO = fileURLToPath(new URL("../../../../docs/cuaderno-comun/06-como-conectar-un-juego.md", import.meta.url));
const BIBLIOTECA = fileURLToPath(new URL("../../cliente/", import.meta.url));
const falta = !buscarPlaywright() ? "Playwright no está instalado en este ordenador"
  : !existsSync(DOCUMENTO) ? "no está el documento de la receta (el cuaderno se ha movido de repositorio)"
    : !existsSync(BIBLIOTECA + "cuaderno.js") ? "no está la biblioteca de los juegos (cliente/cuaderno.js)" : false;

test("el juego de ejemplo de la receta funciona con la biblioteca de hoy", { skip: falta }, async () => {
  const ejemplo = /```html\n(<!doctype html>[\s\S]*?<\/html>)\n```/.exec(readFileSync(DOCUMENTO, "utf8"));
  assert.ok(ejemplo, "El documento de la receta ya no trae el ejemplo completo en un bloque de página");
  // El juego en la raíz y la biblioteca a su lado, en «cuaderno/», como dice el paso 1 de la receta.
  const tipos = { ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8" };
  const web = http.createServer((req, res) => {
    const ruta = new URL(req.url, "http://x").pathname;
    if (ruta === "/" || ruta === "/index.html") { res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); return res.end(ejemplo[1]); }
    const m = /^\/cuaderno\/([\w-]+(\.js|\.css))$/.exec(ruta);
    if (!m || !existsSync(BIBLIOTECA + m[1])) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": tipos[m[2]] });
    res.end(readFileSync(BIBLIOTECA + m[1]));
  });
  await new Promise(hecho => web.listen(0, "127.0.0.1", hecho));
  const base = "http://127.0.0.1:" + web.address().port + "/";
  const cuaderno = await arrancarServidor({ callado: true, semilla: 5 });
  const clase = cuaderno.maestro("nuevaClase", { grupo: "PRUEBA", curso: 5, alumnos: 3, reserva: 0 });
  const paraFamilias = base + "#cuaderno=3&puerta=" + encodeURIComponent(cuaderno.puerta) + "&aula=" + clase.aula;
  const delAula = paraFamilias + "&credencial=" + encodeURIComponent(cuaderno.credencial());
  const navegador = await abrirNavegador();
  const errores = [];
  const dispositivo = async () => {
    const pagina = await (await navegador.newContext()).newPage();
    pagina.on("pageerror", e => errores.push(e.message));
    pagina.on("console", m => { if (m.type() === "error") errores.push(m.text()); });
    return pagina;
  };
  const entrar = async (pagina, tarjeta) => {
    await pagina.click(`[data-usuario="${tarjeta.usuario}"]`);
    await pagina.fill("#cuaderno-clave", tarjeta.clave);
    await pagina.click('[data-cuaderno="entrar"]');
    // Si tenía una partida guardada, la entrada le dice de cuándo es antes de empezar.
    await pagina.waitForSelector('[data-cuaderno="empezar"], #juego:not([hidden])');
    let bienvenida = "";
    if (await pagina.isHidden("#juego")) { bienvenida = await pagina.textContent(".cuaderno-entrada"); await pagina.click('[data-cuaderno="empezar"]'); await pagina.waitForSelector("#juego:not([hidden])"); }
    return bienvenida;
  };
  const ronda = async (pagina, aciertos) => {
    for (let i = 0; i < 5; i++) {
      const [a, b] = (await pagina.textContent("#pregunta")).split(" × ").map(Number);
      await pagina.fill("#respuesta", String(i < aciertos ? a * b : a * b + 1));
      await pagina.click("#responder");
    }
  };
  const guardado = pagina => pagina.waitForFunction(() => document.getElementById("guardado").textContent === "Guardado ✔", null, { timeout: 20000 });
  try {
    // 1. Sin enlace: se juega sin cuaderno, no sale ninguna petición y no se guarda nada en el navegador.
    const suelto = await dispositivo(), fuera = [];
    suelto.on("request", r => { if (!r.url().startsWith(base)) fuera.push(r.url()); });
    await suelto.goto(base);
    await suelto.waitForSelector("#juego:not([hidden])");
    assert.match(await suelto.textContent("#quien"), /sin cuaderno/);
    await ronda(suelto, 5);
    assert.match(await suelto.textContent("#marcador"), /Rondas terminadas: 1 · Puntos: 5/);
    assert.deepEqual(fuera, []);
    assert.equal(await suelto.evaluate(() => localStorage.length), 0);

    // 2. En el aula: se conecta con el enlace del aula, entra con su tarjeta y juega dos rondas.
    const tableta = await dispositivo();
    await tableta.goto(delAula);
    await tableta.waitForSelector('[data-cuaderno="conectar"]');
    assert.match(await tableta.textContent(".cuaderno-entrada"), /Vas a conectar con la clase PRUEBA/);
    await tableta.click('[data-cuaderno="conectar"]');
    await tableta.waitForSelector("[data-usuario]");
    assert.ok(!tableta.url().includes("credencial"), "la credencial no se queda en la barra de direcciones");
    assert.match(await tableta.textContent('[data-cuaderno="lugar"]'), /En el aula · PRUEBA/);
    const tarjeta = clase.tarjetas[0];
    await entrar(tableta, tarjeta);
    assert.match(await tableta.textContent("#quien"), /en el aula/);
    await ronda(tableta, 4);
    await ronda(tableta, 5);
    await guardado(tableta);
    const de = pestana => cuaderno.montaje.tabla(pestana).filter(f => f.usuario === tarjeta.usuario);
    assert.deepEqual(de("Notas").map(f => [f.titulo, f.nota, f.aciertos, f.intentos, f.donde, f.tipo, f.codigo]).sort(),
      [["Ronda 1 de tablas", 8, 4, 5, "aula", "practica", ""], ["Ronda 2 de tablas", 10, 5, 5, "aula", "practica", ""]]);
    assert.ok(de("Notas").every(f => /^ronda-[a-z0-9]{6,}$/.test(f.id)), "cada ronda, su identificador");
    assert.deepEqual(de("Sesiones").map(f => [f.juego, f.donde, f.actividades, f.respuestas, f.aciertos]), [["multiplicopolis", "aula", 2, 10, 9]]);
    assert.ok(de("Destrezas").length >= 1 && de("Destrezas").every(f => /^tabla-\d+$/.test(f.destreza) && f.juego === "multiplicopolis" && f.area === "MAT"));
    assert.deepEqual(de("Partidas").map(f => [f.hueco, f.avance]), [["principal", 2]]);
    // La partida que ha subido lleva solo los campos de la lista del juego, con sus dos rondas.
    const subida = JSON.parse(de("Partidas")[0]._cruda.slice(7).map(c => String(c ?? "").replace(/^~/, "")).join(""));
    assert.deepEqual(Object.keys(subida).sort(), ["hechas", "puntos", "rondas", "tablas"]);
    assert.deepEqual([Object.keys(subida.hechas).length, subida.rondas, subida.puntos], [2, 2, 9]);

    // 3. Al recargar pregunta quién es y sigue con su partida.
    await tableta.reload();
    await tableta.waitForSelector('[data-cuaderno="si-sigo"]');
    assert.match(await tableta.textContent(".cuaderno-entrada"), /¿Eres /);
    await tableta.click('[data-cuaderno="si-sigo"]');
    await tableta.waitForSelector("#juego:not([hidden])");
    assert.match(await tableta.textContent("#marcador"), /Rondas terminadas: 2 · Puntos: 9/);

    // 4. «Salir» vuelve a la entrada.
    await tableta.click("#salir");
    await tableta.waitForSelector("[data-usuario]");
    assert.equal(await tableta.isHidden("#juego"), true);

    // 5. En casa, con el enlace para familias: llega su partida; lo que juega sube el progreso y el día, y ninguna nota.
    const enCasa = await dispositivo();
    await enCasa.goto(paraFamilias);
    await enCasa.click('[data-cuaderno="conectar"]');
    await enCasa.waitForSelector("[data-usuario]");
    assert.match(await enCasa.textContent('[data-cuaderno="lugar"]'), /En casa/);
    assert.match(await entrar(enCasa, tarjeta), /Tu última partida guardada/);
    assert.match(await enCasa.textContent("#marcador"), /Rondas terminadas: 2 · Puntos: 9/);
    cuaderno.avanzarReloj(30000);   // el programa pide veinte segundos entre dos envíos del mismo usuario
    await ronda(enCasa, 5);
    await guardado(enCasa);
    assert.equal(de("Notas").length, 2, "de casa no sube ninguna nota");
    assert.equal(de("Partidas")[0].avance, 3);
    const deCasa = de("Sesiones").find(f => f.donde === "casa");
    assert.ok(deCasa && deCasa.minutos === "" && String(deCasa.recibido).length === 10, "de casa, solo el día");
    assert.deepEqual(errores, []);
  } finally {
    await navegador.close();
    web.closeAllConnections();
    web.close();
    await cuaderno.cerrar();
  }
});
