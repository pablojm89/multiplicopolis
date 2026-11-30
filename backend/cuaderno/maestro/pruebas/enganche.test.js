// El archivo que se pega en Apps Script para la página del maestro (maestro/listo-para-pegar/maestro.gs),
// ejecutado tal cual junto a cuaderno.gs sobre las hojas de Google de mentira. No es Google.
import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { empaquetar, paginaEnUnaPieza, RUTA_DEL_PAQUETE } from "../herramientas/empaquetar-pagina.js";
import { cargarLosDosArchivos, jugar } from "./ayudas.js";

const TEXTO = readFileSync(RUTA_DEL_PAQUETE, "utf8");
// El programa sin la página (que va dentro como un texto y sí puede nombrar cosas del navegador).
const PROGRAMA = TEXTO.slice(0, TEXTO.indexOf("var PAGINA_DEL_MAESTRO_ ="));

function libroConClase(alumnos = 3) {
  const m = cargarLosDosArchivos();
  m.conClase({ alumnos });
  return m;
}

test("el archivo para pegar está al día con el código de maestro/", () => {
  assert.equal(TEXTO, empaquetar(), "Ejecuta: node maestro/herramientas/empaquetar-pagina.js");
});

test("el archivo es un programa corriente de Apps Script: sin import ni export, y con el permiso limitado a su libro", () => {
  assert.doesNotThrow(() => new vm.Script(TEXTO));
  assert.ok(!/^\s*(import|export)\b/m.test(TEXTO));
  assert.match(TEXTO, /^\/\*\*\n \* @OnlyCurrentDoc\n/);
});

test("el enganche no llama a ningún sitio de internet, no apunta nada en registros y no toca la puerta", () => {
  for (const prohibido of ["UrlFetchApp", "console.", "Logger.", "DriveApp", "GmailApp", "MailApp", "openById", "openByUrl", "doGet", "doPost", "ContentService"]) {
    assert.ok(!PROGRAMA.includes(prohibido), "El enganche no debe usar " + prohibido);
  }
});

test("los dos archivos pueden vivir en el mismo proyecto: ningún nombre de primer nivel se repite", () => {
  // Lo que va dentro de «var X = (function () { … })();» no es de primer nivel: se quita antes de mirar.
  const nombresDe = texto => [...texto.replace(/^(var [\w$]+ = )\(function \(\) \{\n[\s\S]*?\n\}\)\(\);$/gm, "$1null;").matchAll(/^(?:function|var|const|let|class) ([A-Za-z_$][\w$]*)/gm)].map(m => m[1]);
  const delPrograma = nombresDe(readFileSync(new URL("../../apps-script/listo-para-pegar/cuaderno.gs", import.meta.url), "utf8"));
  const delMaestro = nombresDe(PROGRAMA + "var PAGINA_DEL_MAESTRO_");
  assert.ok(delPrograma.includes("Cuaderno") && delPrograma.includes("onOpen") && delPrograma.includes("entorno_"));
  assert.deepEqual(delMaestro.filter(n => delPrograma.includes(n)), []);
  assert.equal(new Set(delMaestro).size, delMaestro.length);
  // El enganche no trae sus propios «al abrir», «al editar» ni puerta: esos son del programa.
  for (const reservado of ["onOpen", "onEdit", "onInstall", "doGet", "doPost"]) assert.ok(!delMaestro.includes(reservado), reservado);
  // Y lo que usa del programa sigue existiendo allí.
  for (const usado of ["entorno_", "direccionDeLaPuerta_", "ponerCasillas_", "esElDueno_"]) assert.ok(delPrograma.includes(usado), "el adaptador ya no tiene " + usado);
});

test("la página que se abre en la hoja es una sola pieza: no pide ningún otro archivo", () => {
  const pagina = paginaEnUnaPieza();
  assert.ok(!/<link\b/i.test(pagina));
  assert.ok(!/<script[^>]*\bsrc=/i.test(pagina));
  assert.ok(!/@import|url\(/i.test(pagina));
  assert.ok(!/https?:\/\/(?!127\.0\.0\.1|script\.google\.com\/macros\/s\/…)[a-z0-9.-]+\.[a-z]{2,}/i.test(pagina.replace(/https:\/\/…github\.io\/…\//g, "")), "La página no debe nombrar ningún sitio de fuera");
  // Dos guiones, los dos dentro de la página: el aviso de «no se abre con doble clic» y la página en sí.
  assert.equal(pagina.match(/<script>/g).length, 2);
  assert.equal(pagina.match(/<\/script>/g).length, 2);
});

test("«Abrir la página del maestro» enseña la página en un cuadro de la hoja", () => {
  const m = libroConClase();
  m.gs.llamar("abrirPaginaDelMaestro");
  const cuadro = m.doble.ui.dialogos.at(-1);
  assert.equal(cuadro.titulo, "Cuaderno · página del maestro");
  assert.equal(cuadro.contenido, paginaEnUnaPieza());
  // En el cuadro no viaja ningún dato del libro: la página los pide después.
  for (const t of m.clase.tarjetas) { assert.ok(!cuadro.contenido.includes(t.usuario)); assert.ok(!cuadro.contenido.includes(t.clave)); }
  assert.ok(!cuadro.contenido.includes(m.credencial()));
});

test("con el segundo archivo pegado, el menú «Cuaderno» trae como primera línea «Abrir la página del maestro»: no hay que instalar nada", () => {
  const m = libroConClase();
  m.gs.llamar("onOpen");
  // Un solo menú: antes había que ejecutar a mano una función en el editor para tener un menú «Maestro» aparte.
  assert.deepEqual(m.doble.ui.menus.map(x => x.nombre), ["Cuaderno"]);
  const [menu] = m.doble.ui.menus;
  assert.deepEqual(menu.elementos[0], { titulo: "Abrir la página del maestro", funcion: "abrirPaginaDelMaestro" });
  assert.equal(typeof m.gs.contexto[menu.elementos[0].funcion], "function");
  assert.equal(m.doble.disparadores.filter(d => d.alAbrir).length, 0, "sin activadores que instalar");
  for (const sobra of ["instalarMenuDelMaestro", "ponerMenuDelMaestro"]) assert.equal(typeof m.gs.contexto[sobra], "undefined", sobra);
});

test("la página puede poner las fechas de los trimestres y actualizar el resumen, y nada más de lo previsto", () => {
  const m = libroConClase();
  assert.equal(m.gs.llamar("maestroOrden", "ponerTrimestres", { aula: m.clase.aula, t1: "19/03/2027", t2: "22/12/2026" }).ok, false);
  const r = m.gs.llamar("maestroOrden", "ponerTrimestres", { aula: m.clase.aula, t1: "22/12/2026", t2: "19/03/2027" });
  assert.deepEqual([r.ok, r.resultado.t1, r.resultado.t2], [true, "2026-12-22", "2027-03-19"]);
  const resumen = m.gs.llamar("maestroOrden", "actualizarResumen", {});
  assert.equal(resumen.ok, true);
  assert.match(resumen.resultado.mensaje, /^Resumen actualizado: 0 filas/);
  for (const prohibida of ["preparar", "llenarDePrueba", "credencialNueva", "ponerRitmo", "olvidarRecuerdos", "leerTrimestres"]) {
    assert.equal(m.gs.llamar("maestroOrden", prohibida, {}).ok, false, prohibida);
  }
});

test("leer: un libro sin preparar lo dice y no rompe", () => {
  const m = cargarLosDosArchivos();
  const r = m.gs.llamar("maestroLeer");
  assert.equal(r.ok, true);
  assert.equal(r.resultado.estado.preparado, false);
  assert.deepEqual(r.resultado.clases, []);
});

test("leer: clases, usuarios y quién ha jugado, sin huellas ni secretos", async () => {
  const m = libroConClase(3);
  m.doble.direccion = "https://script.google.com/macros/s/INVENTADA-x9Z/exec";
  const montaje = { pedir: async c => m.pedir(c), credencial: () => m.credencial(), hoy: () => "2027-01-12" };
  assert.equal((await jugar(montaje, m.clase.aula, m.clase.tarjetas[0])).ok, true);
  assert.equal((await jugar(montaje, m.clase.aula, m.clase.tarjetas[1], { enCasa: true, juego: "verbopolis", cola: "m3w8" })).ok, true);
  const r = m.gs.llamar("maestroLeer");
  assert.equal(r.ok, true);
  const libro = r.resultado;
  assert.equal(libro.hoy, "2027-01-12");
  assert.equal(libro.puerta, "https://script.google.com/macros/s/INVENTADA-x9Z/exec");
  assert.equal(libro.estado.preparado, true);
  assert.equal(libro.clases.length, 1);
  const clase = libro.clases[0];
  assert.deepEqual([clase.aula, clase.grupo, clase.curso, clase.alumnos, clase.t1_hasta, clase.t2_hasta], [m.clase.aula, "5B", "5", 3, "2026-12-22", "2027-03-19"]);
  assert.deepEqual([clase.hanJugadoHoy, clase.hanJugadoEstaSemana, clase.nuncaHanJugado], [2, 2, 1]);
  const enAula = clase.usuarios.find(u => u.usuario === m.clase.tarjetas[0].usuario), enCasa = clase.usuarios.find(u => u.usuario === m.clase.tarjetas[1].usuario);
  assert.deepEqual([enAula.ultimoDia, enAula.ultimoDonde, enAula.minutos7, enAula.juegos], ["2027-01-12", "aula", 31, ["lalupa"]]);
  assert.deepEqual([enCasa.ultimoDia, enCasa.ultimoDonde, enCasa.minutos7, enCasa.juegos], ["2027-01-12", "casa", 0, ["verbopolis"]]);
  // Lo que sale hacia la página no lleva huellas, contraseñas, la credencial ni ningún otro secreto.
  const texto = JSON.stringify(r);
  assert.ok(!texto.includes("v1$"));
  for (const secreto of ["ingrediente", "firma", "credencial"]) assert.ok(!texto.includes(m.secreto(secreto)), secreto);
  for (const t of m.clase.tarjetas) assert.ok(!texto.includes(t.clave));
  assert.deepEqual(m.faltas(), []);
});

test("leer: aguanta que el maestro ordene las filas y meta una columna suya en medio", () => {
  const m = libroConClase(4);
  m.invertirFilas("Alumnos");
  m.insertarColumnaDelMaestro("Alumnos", 2, "mis notas");
  m.insertarColumnaDelMaestro("Clases", 1, "apuntes");
  const clase = m.gs.llamar("maestroLeer").resultado.clases[0];
  assert.equal(clase.aula, m.clase.aula);
  assert.equal(clase.alumnos, 4);
  assert.deepEqual(clase.usuarios.map(u => u.usuario), m.clase.tarjetas.map(t => t.usuario).concat([m.clase.pantalla.usuario]).sort());
});

test("leer: una fecha escrita a mano por el maestro llega como día", () => {
  const m = libroConClase(2);
  m.teclear("Clases", 1, "t1_hasta", new Date(Date.UTC(2026, 11, 21, 23, 0)));   // el 22 de diciembre, hora de España
  assert.equal(m.gs.llamar("maestroLeer").resultado.clases[0].t1_hasta, "2026-12-22");
});

test("orden: dar de alta una clase devuelve las tarjetas y pone las casillas", () => {
  const m = cargarLosDosArchivos();
  m.maestro("preparar", {});
  const r = m.gs.llamar("maestroOrden", "nuevaClase", { grupo: "5b", curso: 5, alumnos: 25, reserva: 2 });
  assert.equal(r.ok, true);
  assert.equal(r.resultado.tarjetas.length, 27);
  assert.match(r.resultado.aula, /^5B-[a-z0-9]{8}$/);
  assert.equal(m.tabla("Alumnos").length, 28);
  // Las contraseñas no quedan escritas en ninguna pestaña: solo su huella.
  const todo = JSON.stringify(["Clases", "Alumnos", "Accesos", "Avisos"].map(n => m.matriz(n)));
  for (const t of r.resultado.tarjetas) assert.ok(!todo.includes(t.clave));
  assert.deepEqual(m.faltas(), []);
});

test("orden: una contraseña nueva vale al momento y la antigua deja de valer", () => {
  const m = libroConClase();
  const t = m.clase.tarjetas[0];
  const antes = m.entrar(1);
  assert.equal(antes.ok, true);
  const r = m.gs.llamar("maestroOrden", "nuevaClave", { usuario: t.usuario });
  assert.equal(r.ok, true);
  assert.match(r.resultado.clave, /^[a-z]+\d\d$/);
  assert.equal(m.entrar(1).error, "clave");
  assert.equal(m.entrar(1, { clave: r.resultado.clave }).ok, true);
  // Y a quien estuviera dentro con la antigua se le acaba la sesión.
  assert.equal(m.guardar(antes.pase, []).error, "pase");
});

test("orden: los errores llegan a la página como una frase, sin romper", () => {
  const m = libroConClase();
  assert.deepEqual(m.gs.llamar("maestroOrden", "nuevaClase", { grupo: "5B", curso: 9, alumnos: 4 }), { ok: false, mensaje: "El curso tiene que ser un número del 1 al 6." });
  assert.deepEqual(m.gs.llamar("maestroOrden", "nuevaClave", { usuario: "nadie-99" }), { ok: false, mensaje: "Ese usuario no está en la pestaña Alumnos." });
  m.ocuparTurno();
  assert.match(m.gs.llamar("maestroOrden", "nuevaClave", { usuario: m.clase.tarjetas[0].usuario }).mensaje, /La hoja está ocupada/);
  m.liberarTurno();
  m.ponerCabecera("Accesos", "huella", "sello");
  assert.match(m.gs.llamar("maestroOrden", "nuevaClave", { usuario: m.clase.tarjetas[0].usuario }).mensaje, /No reconozco las cabeceras de la pestaña «Accesos»/);
});

test("orden: la página solo puede pedir las órdenes de su lista", () => {
  const m = libroConClase();
  for (const orden of ["preparar", "llenarDePrueba", "atender", "saludar", "credencialNueva", "ponerRitmo", "constructor", "toString", "__proto__", ""]) {
    assert.deepEqual(m.gs.llamar("maestroOrden", orden, {}), { ok: false, mensaje: "La página del maestro no tiene esa orden." }, orden);
  }
  // Y todas las de la lista existen en el núcleo.
  for (const orden of vm.runInContext("ORDENES_DE_LA_PAGINA_", m.gs.contexto)) assert.equal(typeof m.gs.contexto.Cuaderno[orden], "function", orden);
});

test("orden: cerrar el curso cierra la puerta, y se puede volver a abrir", () => {
  const m = libroConClase();
  assert.equal(m.gs.llamar("maestroOrden", "cerrarCurso", {}).ok, true);
  assert.equal(m.gs.get().abierto, false);
  assert.equal(m.entrar(1).error, "cerrado");
  assert.equal(m.gs.llamar("maestroLeer").resultado.estado.cerrado, true);
  assert.equal(m.gs.llamar("maestroOrden", "cerrarCurso", { abrir: true }).ok, true);
  assert.equal(m.entrar(1).ok, true);
});

test("orden: borrar a un alumno quita sus filas y dice lo que queda a mano", () => {
  const m = libroConClase();
  const t = m.clase.tarjetas[0];
  const r = m.gs.llamar("maestroOrden", "borrarAlumno", { usuario: t.usuario });
  assert.equal(r.ok, true);
  assert.equal(r.resultado.pasos.length, 3);
  assert.ok(!m.tabla("Alumnos").some(f => f.usuario === t.usuario));
  assert.ok(!m.tabla("Accesos").some(f => f.usuario === t.usuario));
  assert.ok(!m.gs.llamar("maestroLeer").resultado.clases[0].usuarios.some(u => u.usuario === t.usuario));
});

test("las funciones de la página no añaden nada a la puerta pública", () => {
  const m = libroConClase();
  for (const accion of ["maestroLeer", "maestroOrden", "nuevaClase", "maestro"]) {
    assert.equal(m.pedir({ v: 3, accion, orden: "nuevaClave", datos: { usuario: m.clase.tarjetas[0].usuario } }).error, "formato", accion);
  }
});

test("orden: poner iniciales desde la página, y la página las lee junto al usuario (la puerta no)", () => {
  const m = libroConClase();
  const [a, b] = m.clase.tarjetas.map(t => t.usuario);
  const r = m.gs.llamar("maestroOrden", "ponerIniciales", { aula: m.clase.aula, lista: [{ usuario: a, iniciales: "e.f." }, { usuario: b, iniciales: "G H" }] });
  assert.equal(r.ok, true);
  assert.equal(r.resultado.puestas, 2);
  const usuarios = m.gs.llamar("maestroLeer").resultado.clases[0].usuarios;
  assert.equal(usuarios.find(u => u.usuario === a).iniciales, "E.F.");
  assert.equal(usuarios.find(u => u.usuario === b).iniciales, "G H");
  // Un error se dice con una frase, sin repetir lo tecleado.
  const mal = m.gs.llamar("maestroOrden", "ponerIniciales", { aula: m.clase.aula, lista: [{ usuario: a, iniciales: "Ana-Inventada" }] });
  assert.equal(mal.ok, false);
  assert.match(mal.mensaje, /no valen/);
  assert.ok(!/Ana/.test(mal.mensaje));
  // La puerta no las da.
  assert.ok(!JSON.stringify(m.pedir({ v: 3, accion: "lista", aula: m.clase.aula, credencial: m.credencial() })).includes("E.F."));
  assert.ok(!JSON.stringify(m.entrar(1)).includes("E.F."));
});

test("leer: si «iniciales» se renombra con el nombre de otra columna («curso»), la página no adivina: dice qué pestaña mirar", () => {
  const m = libroConClase();
  const [a] = m.clase.tarjetas.map(t => t.usuario);
  m.gs.llamar("maestroOrden", "ponerIniciales", { aula: m.clase.aula, lista: [{ usuario: a, iniciales: "Q.Z." }] });
  m.ponerCabecera("Alumnos", "iniciales", "curso");
  m.perderMemoria();
  const r = m.gs.llamar("maestroLeer");
  assert.equal(r.ok, false);
  assert.match(r.mensaje, /«Alumnos»/);
  assert.ok(!JSON.stringify(r).includes("Q.Z."));
  m.ponerCabecera("Alumnos", "curso", "iniciales");
  assert.equal(m.gs.llamar("maestroLeer").ok, true);
});
