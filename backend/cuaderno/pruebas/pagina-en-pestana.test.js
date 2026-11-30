// La página del maestro como aplicación web propia (decisión de Pablo del 30-11-2026): «?pagina=maestro» la abre en
// una pestaña normal, SOLO a la cuenta dueña del libro. A cualquier otro, la puerta le contesta exactamente lo de
// siempre. Y maestroLeer y maestroOrden también exigen ser el dueño. Con cuaderno.gs + maestro.gs sobre las hojas de
// mentira (no es Google: lo que pase aquí no demuestra nada del servicio real).
import test from "node:test";
import assert from "node:assert/strict";
import { cargarLosDosArchivos } from "../maestro/pruebas/ayudas.js";
import { montar, nota, sesion } from "./montaje.js";

const DUENA = "duena-del-libro@ejemplo.invalid";
const PIDE_LA_PAGINA = { parameter: { pagina: "maestro" } };

// Un libro con una clase, montado con los dos archivos.
function libro() {
  const m = cargarLosDosArchivos();
  m.conClase({ alumnos: 3 });
  return m;
}
const como = (m, cuentas) => Object.assign(m.doble.cuentas, { activa: DUENA, efectiva: DUENA, fallar: false }, cuentas);
// Lo que la puerta contesta hoy a una visita (doGet sin nada), para comparar.
const saludo = m => { como(m, {}); return m.gs.getCrudo({ parameter: {} }); };

test("la dueña del libro, con «?pagina=maestro»: la página del maestro, con su título y el ancho del móvil", () => {
  const m = libro();
  const r = m.gs.getCrudo(PIDE_LA_PAGINA);
  assert.equal(r.html, true);
  assert.equal(r.titulo, "Cuaderno · página del maestro");
  assert.deepEqual(r.metas, [{ nombre: "viewport", valor: "width=device-width, initial-scale=1" }]);
  // Es la misma página que abre el menú dentro del libro.
  m.gs.llamar("abrirPaginaDelMaestro");
  assert.equal(r.contenido, m.doble.ui.dialogos.at(-1).contenido);
  assert.match(r.contenido, /<title>Cuaderno · página del maestro<\/title>/);
  // Y con ella se lee el libro y se dan órdenes.
  const leido = m.gs.llamar("maestroLeer");
  assert.equal(leido.ok, true);
  assert.equal(leido.resultado.clases.length, 1);
  assert.equal(m.gs.llamar("maestroOrden", "desbloquearClase", { aula: m.clase.aula }).ok, true);
  // El correo se compara sin mayúsculas ni espacios.
  como(m, { activa: " Duena-Del-Libro@ejemplo.invalid " });
  assert.equal(m.gs.getCrudo(PIDE_LA_PAGINA).html, true);
});

test("cualquier otro con «?pagina=maestro» recibe EXACTAMENTE lo de siempre, sin pistas de que la página existe", () => {
  const m = libro();
  const siempre = saludo(m);
  assert.equal(siempre.html, false);
  assert.equal(siempre.tipo, "application/json");
  assert.equal(JSON.parse(siempre.contenido).ok, true);
  const casos = {
    "sin cuenta (Google no da el correo)": { activa: "" },
    "otra cuenta": { activa: "otra-persona@ejemplo.invalid" },
    "otra cuenta que se parece": { activa: DUENA + ".otra" },
    "sin poder preguntar quién es": { fallar: true },
    "con la implementación ejecutándose como otra cuenta": { activa: DUENA, efectiva: "otra-persona@ejemplo.invalid" },
    "con los dos correos vacíos": { activa: "", efectiva: "" },
  };
  for (const [caso, cuentas] of Object.entries(casos)) {
    como(m, cuentas);
    const r = m.gs.getCrudo(PIDE_LA_PAGINA);
    assert.deepEqual(r, siempre, caso);
    assert.ok(!/maestro|página/i.test(r.contenido), caso + ": ninguna pista");
  }
  // Otras formas de pedirla tampoco abren nada.
  como(m, {});
  for (const e of [{ parameter: { pagina: "Maestro" } }, { parameter: { pagina: "maestro " } }, { parameter: { pagina: ["maestro"] } }, { parameter: { otra: "maestro" } }]) {
    assert.deepEqual(m.gs.getCrudo(e), siempre, JSON.stringify(e));
  }
});

test("maestroLeer y maestroOrden, sin ser la dueña: { ok:false } sin ningún dato del libro, y sin hacer nada", () => {
  const m = libro();
  m.gs.llamar("maestroOrden", "ponerIniciales", { aula: m.clase.aula, lista: [{ usuario: m.clase.tarjetas[0].usuario, iniciales: "Q.Ñ.", lista: 7 }] });
  for (const cuentas of [{ activa: "" }, { activa: "otra-persona@ejemplo.invalid" }, { fallar: true }]) {
    como(m, cuentas);
    const leido = m.gs.llamar("maestroLeer");
    assert.equal(leido.ok, false);
    assert.deepEqual(Object.keys(leido).sort(), ["mensaje", "ok"]);
    // Si Google no deja ni preguntar quién es, casi seguro que falta el permiso del correo: se dice cuál y cómo darlo.
    assert.match(leido.mensaje, cuentas.fallar ? /Falta un permiso del programa: «ver tu dirección de correo electrónico»[\s\S]*Cuaderno → Preparar/ : /dueña del libro/);
    const texto = JSON.stringify(leido);
    for (const trozo of [m.clase.aula, m.clase.tarjetas[0].usuario, "Q.Ñ."]) assert.ok(!texto.includes(trozo), trozo);
    const antes = ["Clases", "Alumnos", "Accesos"].map(n => m.matriz(n));
    for (const [orden, datos] of [["nuevaClase", { grupo: "9Z", curso: 5, iniciales: ["X.X."], confirmada: true }], ["anadirAlumnos", { aula: m.clase.aula, iniciales: ["X.X."] }],
      ["ponerIniciales", { aula: m.clase.aula, lista: [{ usuario: m.clase.tarjetas[0].usuario, lista: 9 }] }], ["regenerarTarjetas", { aula: m.clase.aula }], ["cerrarCurso", {}]]) {
      const r = m.gs.llamar("maestroOrden", orden, datos);
      assert.deepEqual(r, { ok: false, mensaje: leido.mensaje }, orden);
    }
    assert.deepEqual(["Clases", "Alumnos", "Accesos"].map(n => m.matriz(n)), antes, "no ha cambiado nada");
  }
  // La dueña, otra vez: todo sigue ahí.
  como(m, {});
  assert.equal(m.gs.llamar("maestroLeer").ok, true);
});

test("la puerta pública no cambia en nada: doPost y doGet sin «pagina» contestan igual sea quien sea", () => {
  // Dos libros iguales (mismo azar y mismo reloj): uno visitado por la dueña y otro por alguien sin cuenta.
  const hacer = cuentas => {
    const m = montar("gs");
    Object.assign(m.doble.cuentas, cuentas);
    m.conClase({ alumnos: 3 });
    const respuestas = [m.gs.get(), m.gs.getCrudo(undefined), m.gs.getCrudo({}), m.gs.getCrudo({ parameter: {} })];
    const e = m.entrar(1);
    respuestas.push(e, m.pedir({ v: 3, accion: "lista", aula: m.clase.aula }));
    m.avanzar(21000);
    respuestas.push(m.guardar(e.pase, [nota(), sesion()]));
    respuestas.push(m.pedir({ v: 3, accion: "otra" }), m.pedir({ v: 3, accion: "maestroLeer" }), m.pedir({ v: 3, accion: "maestroOrden", orden: "nuevaClase" }));
    return { respuestas, alumnos: m.tabla("Alumnos").length };
  };
  const deLaDuena = hacer({}), deOtro = hacer({ activa: "" }), deOtraCuenta = hacer({ activa: "otra@ejemplo.invalid" });
  // Lo que cambia entre dos libros es lo del azar (pases, códigos…): se comparan las formas y los resultados.
  const forma = x => JSON.parse(JSON.stringify(x, (k, v) => ((typeof v === "string" || typeof v === "number") && k !== "error" && k !== "tipo" && k !== "v" ? typeof v : v)));
  assert.deepEqual(forma(deOtro.respuestas), forma(deLaDuena.respuestas));
  assert.deepEqual(forma(deOtraCuenta.respuestas), forma(deLaDuena.respuestas));
  for (const r of deLaDuena.respuestas.slice(1, 4)) assert.equal(r.html, false, "sin «pagina», nunca una página");
  assert.equal(deLaDuena.respuestas.at(-2).ok, false);
  assert.equal(deLaDuena.respuestas.at(-1).ok, false);
});

test("con solo cuaderno.gs pegado (sin maestro.gs), «?pagina=maestro» también contesta lo de siempre", () => {
  const m = montar("gs");
  m.conClase({ alumnos: 2 });
  const siempre = m.gs.getCrudo({ parameter: {} });
  assert.deepEqual(m.gs.getCrudo(PIDE_LA_PAGINA), siempre);
});

test("sin el permiso del correo (casilla sin marcar al dar permiso): la página no da datos y dice qué permiso falta; el menú vuelve a pedirlo", () => {
  const m = libro();
  // Abrir la página o «Preparar» desde el menú piden a Google los permisos que falten antes de seguir.
  const antes = m.doble.permisosPedidos;
  m.gs.llamar("abrirPaginaDelMaestro");
  assert.equal(m.doble.permisosPedidos, antes + 1);
  m.gs.llamar("menuPreparar");
  assert.equal(m.doble.permisosPedidos, antes + 2);
  // La dueña, en el cuadro del libro, sin el permiso: un mensaje que le dice qué hacer, y nada del libro.
  como(m, { fallar: true });
  const leido = m.gs.llamar("maestroLeer");
  assert.deepEqual(Object.keys(leido).sort(), ["mensaje", "ok"]);
  assert.equal(leido.ok, false);
  assert.match(leido.mensaje, /«ver tu dirección de correo electrónico»/);
  assert.ok(!leido.mensaje.includes(m.clase.aula));
  assert.deepEqual(m.gs.llamar("maestroOrden", "desbloquearClase", { aula: m.clase.aula }), leido);
  // Y la puerta, con «?pagina=maestro», sigue contestando lo de siempre (ninguna pista).
  const siempre = saludo(m);
  como(m, { fallar: true });
  assert.deepEqual(m.gs.getCrudo(PIDE_LA_PAGINA), siempre);
});
