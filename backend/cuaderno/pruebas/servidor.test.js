// El servidor de pruebas: habla el mismo protocolo por HTTP, como lo vería un juego, y deja configurar la
// latencia, los fallos y el límite de peticiones a la vez.
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { arrancarServidor } from "../servidor-de-pruebas.js";
import { nota, sesion, partida } from "./montaje.js";

// Como envía un juego: texto plano, sin cabeceras propias, leyendo la respuesta.
const enviar = async (puerta, cuerpo) => (await fetch(puerta, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(cuerpo) })).json();
async function conServidor(opciones, tarea) {
  const s = await arrancarServidor({ callado: true, semilla: 3, ...opciones });
  try {
    const clase = s.maestro("nuevaClase", { grupo: "5B", curso: 5, alumnos: 6, reserva: 0 });
    const entrar = (n, extra = {}) => enviar(s.puerta, { v: 3, accion: "entrar", juego: "lalupa", aula: clase.aula, usuario: clase.tarjetas[n - 1].usuario, clave: clase.tarjetas[n - 1].clave, credencial: s.credencial(), ...extra });
    const guardar = (pase, items) => enviar(s.puerta, { v: 3, accion: "guardar", juego: "lalupa", pase, credencial: s.credencial(), items });
    await tarea({ s, clase, entrar, guardar });
  } finally { await s.cerrar(); }
}

test("por HTTP se habla el mismo protocolo: hola, lista, entrar y guardar", async () => {
  await conServidor({}, async ({ s, clase, entrar, guardar }) => {
    const hola = await enviar(s.puerta, { v: 3, accion: "hola" });
    assert.equal(hola.ok, true);
    assert.deepEqual(hola.tipos, ["nota", "destreza", "sesion", "evidencia", "partida"]);
    const porGet = await (await fetch(s.puerta)).json();
    assert.deepEqual({ ...porGet, hora: "" }, { ...hola, hora: "" }, "abrir la puerta en el navegador da lo mismo que «hola»");
    const lista = await enviar(s.puerta, { v: 3, accion: "lista", aula: clase.aula });
    assert.equal(lista.usuarios.length, 7);
    const e = await entrar(1);
    assert.equal(e.ok, true);
    assert.equal(e.donde, "aula");
    const g = await guardar(e.pase, [nota(), sesion(), partida()]);
    assert.equal(g.recibidos, 3);
    assert.equal((await entrar(1)).partidas[0].guardado, "g-8843");
    assert.equal((await enviar(s.puerta, { v: 2, accion: "hola" })).error, "version");
    assert.equal((await (await fetch(s.puerta, { method: "POST", headers: { "Content-Type": "text/plain" }, body: "esto no es un envío" })).json()).error, "formato");
    assert.equal(s.montaje.tabla("Notas").length, 1);
  });
});

test("contesta como Google: con una redirección, sin atender la petición previa del navegador y solo a envíos de texto plano", async () => {
  await conServidor({}, async ({ s }) => {
    const cruda = await fetch(s.puerta, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ v: 3, accion: "hola" }), redirect: "manual" });
    assert.equal(cruda.status, 302);
    assert.match(cruda.headers.get("location"), /^\/macros\/echo\?id=/);
    const destino = await fetch(s.base + cruda.headers.get("location"));
    assert.equal(destino.headers.get("access-control-allow-origin"), "*");
    assert.equal((await destino.json()).ok, true);
    // Un envío con cabeceras propias hace que el navegador pregunte antes (OPTIONS): Google no contesta a eso.
    const previa = await fetch(s.puerta, { method: "OPTIONS", headers: { "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "content-type" } });
    assert.equal(previa.status, 405);
    assert.equal(previa.headers.get("access-control-allow-origin"), null);
    assert.equal(previa.headers.get("access-control-allow-headers"), null);
    // Un envío que no va como texto plano se rechaza con una página, no con una respuesta del cuaderno.
    const comoJson = await fetch(s.puerta, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ v: 3, accion: "hola" }) });
    assert.equal(comoJson.status, 400);
    assert.match(await comoJson.text(), /^<!DOCTYPE html>/);
    assert.equal((await fetch(s.base + "/otra-cosa")).status, 404);
  });
  await conServidor({ redirigir: false }, async ({ s }) => {
    const directa = await fetch(s.puerta, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ v: 3, accion: "hola" }), redirect: "manual" });
    assert.equal(directa.status, 200);
  });
});

test("latencia configurable", async () => {
  await conServidor({ latencia: 400 }, async ({ s, entrar }) => {
    const antes = Date.now();
    assert.equal((await entrar(1)).ok, true);
    assert.ok(Date.now() - antes >= 390, "ha tardado " + (Date.now() - antes) + " ms");
    await fetch(s.base + "/_pruebas/ajustes", { method: "POST", body: JSON.stringify({ latencia: 0 }) });
    const despues = Date.now();
    await entrar(2);
    assert.ok(Date.now() - despues < 350, "sin latencia contesta enseguida");
  });
});

test("fallos configurables: corte antes de atender, respuesta perdida después de guardar y página de error", async () => {
  await conServidor({}, async ({ s, entrar, guardar }) => {
    const e = await entrar(1);
    // Corte: la petición no llega a atenderse.
    s.ajustes.guion.push("corte");
    await assert.rejects(guardar(e.pase, [nota("r-corte")]));
    assert.equal(s.montaje.tabla("Notas").length, 0);
    // Respuesta perdida: se guarda, pero el juego no lo sabe. Al reintentar, no se duplica.
    s.ajustes.guion.push("perdida");
    await assert.rejects(guardar(e.pase, [nota("r-perdida"), partida("g-0001")]));
    assert.equal(s.montaje.tabla("Notas").length, 1);
    s.avanzarReloj(30000);
    const reintento = await guardar(e.pase, [nota("r-perdida"), partida("g-0001")]);
    assert.equal(reintento.recibidos, 2);
    assert.deepEqual(reintento.conflictos, []);
    assert.equal(s.montaje.tabla("Notas").length, 1);
    // Página de error de Google: no es una respuesta con «ok», así que no confirma nada.
    s.ajustes.guion.push("html");
    const pagina = await fetch(s.puerta, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ v: 3, accion: "hola" }) });
    assert.equal(pagina.status, 500);
    await assert.rejects(pagina.json());
    // Con probabilidad de fallo, unas fallan y otras no, y nunca se duplica nada.
    s.ajustes.fallos = 0.5;
    let bien = 0, mal = 0;
    for (let i = 0; i < 40; i++) { try { const r = await enviar(s.puerta, { v: 3, accion: "hola" }); if (r.ok) bien++; else mal++; } catch { mal++; } }
    assert.ok(bien > 5 && mal > 5, `bien ${bien}, mal ${mal}`);
    s.ajustes.fallos = 0;
  });
});

test("límite de peticiones a la vez: las que pasan del límite reciben una página de error, como si fueran las de más de Google", async () => {
  await conServidor({ latencia: 150, simultaneas: 4 }, async ({ s }) => {
    const respuestas = await Promise.all(Array.from({ length: 10 }, () => fetch(s.puerta, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ v: 3, accion: "hola" }) })));
    const estados = respuestas.map(r => r.status);
    assert.equal(estados.filter(e => e === 200).length, 4);
    assert.equal(estados.filter(e => e === 429).length, 6);
    assert.equal(s.maximoEnVuelo(), 10);
    const estado = await (await fetch(s.base + "/_pruebas/estado")).json();
    assert.equal(estado.registro.filter(r => r.resultado === "demasiadas a la vez").length, 6);
  });
});

test("los guardados van de uno en uno: con escrituras lentas hacen cola, y si la cola es larga contestan «ocupado»", async () => {
  await conServidor({ latenciaEscritura: 120 }, async ({ s, entrar, guardar }) => {
    const pases = [];
    for (let n = 1; n <= 5; n++) pases.push((await entrar(n)).pase);
    const antes = Date.now();
    const tiempos = await Promise.all(pases.map(async (pase, i) => { const r = await guardar(pase, [nota("r-cola-" + i)]); return { ok: r.ok, ms: Date.now() - antes }; }));
    assert.ok(tiempos.every(t => t.ok));
    const ordenados = tiempos.map(t => t.ms).sort((a, b) => a - b);
    assert.ok(ordenados[0] >= 100 && ordenados[4] >= 5 * 120 - 30, "el último espera a los cuatro anteriores: " + ordenados);
    // Que van escalonados se mira en la cuenta del propio servidor (cuánto ha esperado cada uno el turno y lo ha
    // tenido cogido), no en el reloj de pared: con la máquina cargada la primera respuesta puede llegar tarde, y
    // esta prueba fallaba una de cada cuarenta veces por eso.
    const turnos = (await (await fetch(s.base + "/_pruebas/estado")).json()).registro.filter(r => r.accion === "guardar").map(r => r.turno).sort((a, b) => a - b);
    assert.equal(turnos.length, 5);
    assert.ok(turnos[0] >= 120 && turnos[0] < 240, "el primero solo tiene el turno lo que dura su escritura: " + turnos);
    for (let i = 1; i < 5; i++) assert.ok(turnos[i] - turnos[i - 1] >= 20, "cada uno espera más que el anterior: " + turnos);
    assert.ok(turnos[4] >= 360, "el último espera a los cuatro anteriores: " + turnos);
    // Entrar no hace cola con los guardados.
    s.avanzarReloj(30000);
    s.ajustes.latenciaEscritura = 500;
    const lento = guardar(pases[0], [nota("r-lento")]).then(() => "guardar");
    assert.equal(await Promise.race([lento, entrar(6).then(r => (r.ok ? "entrar" : "entrar con error"))]), "entrar", "entrar contesta antes de que termine el guardado");
    await lento;
    s.ajustes.latenciaEscritura = 120;
    // Si el turno tarda más de lo que se espera, la respuesta es «ocupado» y no se ha escrito nada.
    s.avanzarReloj(30000);
    s.ajustes.esperaDeTurno = 150;
    const resultados = await Promise.all(pases.map((pase, i) => guardar(pase, [nota("r-ocupado-" + i)])));
    const ocupados = resultados.filter(r => r.error === "ocupado").length;
    assert.ok(ocupados >= 2, "ocupados: " + ocupados);
    assert.equal(s.montaje.tabla("Notas").filter(f => String(f.id).startsWith("r-ocupado-")).length, 5 - ocupados);
  });
});

test("las órdenes de prueba: ver las hojas, hacer de maestro, mover el reloj y conectar un dispositivo del aula", async () => {
  await conServidor({}, async ({ s, clase }) => {
    const pedir = async (ruta, cuerpo) => (await fetch(s.base + ruta, cuerpo ? { method: "POST", body: JSON.stringify(cuerpo) } : undefined)).json();
    const hojas = await pedir("/_pruebas/hojas");
    assert.deepEqual(Object.keys(hojas), ["Clases", "Alumnos", "Accesos", "Notas", "Destrezas", "Sesiones", "Evidencias", "Partidas", "Resumen", "Avisos"]);
    assert.equal(hojas.Clases[1][0], clase.aula);
    const nueva = await pedir("/_pruebas/maestro", { orden: "nuevaClase", datos: { grupo: "3A", curso: 3, alumnos: 2, reserva: 0 } });
    assert.equal(nueva.ok, true);
    assert.equal(nueva.resultado.tarjetas.length, 2);
    assert.equal((await pedir("/_pruebas/maestro", { orden: "nuevaClase", datos: { grupo: "3A", curso: 9, alumnos: 2 } })).ok, false);
    assert.equal((await pedir("/_pruebas/maestro", { orden: "noExiste" })).ok, false);
    assert.equal((await pedir("/_pruebas/conexion")).credencial, s.credencial());
    const antes = Date.parse((await enviar(s.puerta, { v: 3, accion: "hola" })).hora);
    await pedir("/_pruebas/reloj", { avanzar: 3 * 3600 * 1000 });
    const despues = Date.parse((await enviar(s.puerta, { v: 3, accion: "hola" })).hora);
    assert.ok(despues - antes >= 3 * 3600 * 1000 - 2000);
    assert.equal((await pedir("/_pruebas/estado")).ajustes.simultaneas, 30);
  });
});

test("las direcciones de pruebas solo se atienden desde este mismo ordenador: una página de fuera ni las lee ni manda órdenes", async () => {
  await conServidor({}, async ({ s }) => {
    const desde = (origen, ruta, cuerpo) => fetch(s.base + ruta, { method: cuerpo ? "POST" : "GET", headers: origen ? { Origin: origen } : {}, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
    // Una página de otro sitio abierta en el mismo navegador: no recibe las hojas ni la credencial, y sus órdenes no se cumplen.
    for (const ruta of ["/_pruebas/hojas", "/_pruebas/conexion", "/_pruebas/estado"]) {
      const r = await desde("https://sitio.example", ruta);
      assert.equal(r.status, 403, ruta);
      assert.equal(r.headers.get("access-control-allow-origin"), null);
      assert.ok(!(await r.text()).includes(s.credencial()));
    }
    const orden = await desde("https://sitio.example", "/_pruebas/maestro", { orden: "cerrarCurso", datos: {} });
    assert.equal(orden.status, 403);
    assert.equal((await enviar(s.puerta, { v: 3, accion: "hola" })).abierto, true, "el curso sigue abierto");
    // La página del maestro de pruebas, servida desde este ordenador, sí.
    for (const origen of ["http://localhost:4321", "http://127.0.0.1:5000"]) {
      const r = await desde(origen, "/_pruebas/conexion");
      assert.equal(r.status, 200);
      assert.equal(r.headers.get("access-control-allow-origin"), origen);
      assert.equal((await r.json()).credencial, s.credencial());
    }
    // Una página de fuera que apunta su propio nombre a 127.0.0.1: el navegador no manda origen (para él es «el
    // mismo sitio»), pero el nombre de servidor que pide es el suyo. Tampoco se atiende.
    const conNombre = (nombre, ruta, cuerpo) => new Promise((hecho, mal) => {
      const r = http.request(s.base + ruta, { method: cuerpo ? "POST" : "GET", headers: { Host: nombre, "Content-Type": "text/plain" } }, res => {
        let texto = ""; res.on("data", t => { texto += t; }); res.on("end", () => hecho({ status: res.statusCode, texto }));
      });
      r.on("error", mal);
      if (cuerpo) r.write(JSON.stringify(cuerpo));
      r.end();
    });
    for (const ruta of ["/_pruebas/hojas", "/_pruebas/conexion", "/_pruebas/estado"]) {
      const r = await conNombre("sitio.example:" + s.puerto, ruta);
      assert.equal(r.status, 403, ruta);
      assert.ok(!r.texto.includes(s.credencial()));
    }
    assert.equal((await conNombre("sitio.example:" + s.puerto, "/_pruebas/maestro", { orden: "cerrarCurso", datos: {} })).status, 403);
    assert.equal((await enviar(s.puerta, { v: 3, accion: "hola" })).abierto, true, "el curso sigue abierto");
    assert.equal((await conNombre("localhost:" + s.puerto, "/_pruebas/conexion")).status, 200);
    // La puerta de los alumnos sigue contestando a cualquiera, como la de Google.
    const puerta = await fetch(s.puerta, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8", Origin: "https://ejemplo.github.io" }, body: JSON.stringify({ v: 3, accion: "hola" }), redirect: "manual" });
    assert.equal(puerta.headers.get("access-control-allow-origin"), "*");
  });
});

test("lo que guarda el servidor de pruebas en un archivo (con los secretos del libro de prueba) no se sube al repositorio", () => {
  const ignorados = readFileSync(new URL("../.gitignore", import.meta.url), "utf8");
  assert.match(ignorados, /^\*\.datos\.json$/m);
  const guia = readFileSync(new URL("../SERVIDOR.md", import.meta.url), "utf8");
  assert.match(guia, /no se cargan nunca datos reales/);
  assert.match(guia, /\.datos\.json/);
});

test("con un archivo, los datos sobreviven a apagar y encender el servidor", async () => {
  const carpeta = mkdtempSync(join(tmpdir(), "cuaderno-"));
  const archivo = join(carpeta, "cuaderno-de-pruebas.json");
  try {
    let clase, pase;
    const uno = await arrancarServidor({ callado: true, archivo });
    try {
      clase = uno.maestro("nuevaClase", { grupo: "5B", curso: 5, alumnos: 2, reserva: 0 });
      const e = await enviar(uno.puerta, { v: 3, accion: "entrar", juego: "lalupa", aula: clase.aula, usuario: clase.tarjetas[0].usuario, clave: clase.tarjetas[0].clave });
      pase = e.pase;
      assert.equal((await enviar(uno.puerta, { v: 3, accion: "guardar", juego: "lalupa", pase, items: [partida("g-0001", { datos: { queda: "guardado" } })] })).recibidos, 1);
    } finally { await uno.cerrar(); }
    assert.ok(readFileSync(archivo, "utf8").includes("g-0001"));
    const dos = await arrancarServidor({ callado: true, archivo });
    try {
      const e = await enviar(dos.puerta, { v: 3, accion: "entrar", juego: "lalupa", aula: clase.aula, usuario: clase.tarjetas[0].usuario, clave: clase.tarjetas[0].clave });
      assert.equal(e.ok, true, "la misma contraseña sigue valiendo: los secretos también se guardan");
      assert.deepEqual(e.partidas[0].datos, { queda: "guardado" });
      // El pase de antes de apagar se sigue reconociendo (la clave de firma también se guarda); y de casa no entran notas.
      const r = await enviar(dos.puerta, { v: 3, accion: "guardar", juego: "lalupa", pase, items: [nota()] });
      assert.equal(r.ok, true);
      assert.deepEqual(r.rechazados.map(x => x.motivo), ["casa"]);
    } finally { await dos.cerrar(); }
  } finally { rmSync(carpeta, { recursive: true, force: true }); }
});

test("se puede arrancar desde la línea de órdenes, con una clase ya creada", async () => {
  const hijo = spawn(process.execPath, [fileURLToPath(new URL("../servidor-de-pruebas.js", import.meta.url)), "--puerto", "0", "--clase", "PRUEBA:5:2", "--semilla", "4"]);
  try {
    let salida = "";
    await new Promise((hecho, mal) => {
      const tope = setTimeout(() => mal(new Error("el servidor no arranca: " + salida)), 8000);
      hijo.stdout.on("data", t => { salida += t; if (/Pantalla:/.test(salida)) { clearTimeout(tope); hecho(); } });
      hijo.stderr.on("data", t => { salida += t; });
      hijo.on("exit", () => mal(new Error("el servidor se ha cerrado: " + salida)));
    });
    const puerta = /Puerta:\s+(http:\S+)/.exec(salida)[1], aula = /Clase creada:\s+(\S+)/.exec(salida)[1];
    const [, usuario, clave] = /Tarjeta 1: (\S+) \/ (\S+)/.exec(salida);
    const credencial = /Credencial de aula: (\S+)/.exec(salida)[1];
    const e = await enviar(puerta, { v: 3, accion: "entrar", juego: "lalupa", aula, usuario, clave, credencial });
    assert.equal(e.ok, true);
    assert.equal(e.donde, "aula");
  } finally { hijo.removeAllListeners("exit"); hijo.kill(); }
});
