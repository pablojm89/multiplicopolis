// Las cuentas de la página del maestro (vista.js) y la elección de conexión (conexion.js), sin navegador.
import { test } from "node:test";
import assert from "node:assert/strict";
import { nombreDeUsuario, tablaDe, soloColumnas, diasEntre, diaLeido, haceCuanto, resumenDelLibro, pegaDeClaseNueva, textoParaLaLlave,
  esPuertaDeAlumnos, finalDeLaPuerta, COLUMNAS_QUE_SE_LEEN, PASOS_PARA_BORRAR_EL_CURSO } from "../vista.js";
import { direccionDePruebas, elegirConexion, conexionDePruebas, conexionDeLaHoja } from "../conexion.js";
import * as ordenes from "../../nucleo/maestro.js";
import { PESTANAS } from "../../nucleo/constantes.js";
import { entornoDePruebas } from "../../pruebas/entorno-de-pruebas.js";

test("un usuario se lee con mayúscula y sin guion", () => {
  assert.equal(nombreDeUsuario("lince-27"), "Lince 27");
  assert.equal(nombreDeUsuario("pantalla-5b"), "Pantalla 5b");
  assert.equal(nombreDeUsuario(""), "");
});

test("una pestaña se lee por el nombre de sus columnas y se saltan las filas vacías", () => {
  const filas = tablaDe([["usuario", "aula", ""], ["lince-27", "5B-k7m2", "x"], ["", "", ""], ["buho-14", "3A-p4x9"]]);
  assert.deepEqual(filas, [{ usuario: "lince-27", aula: "5B-k7m2" }, { usuario: "buho-14", aula: "3A-p4x9" }]);
  assert.deepEqual(tablaDe(undefined), []);
  assert.deepEqual(tablaDe([]), []);
});

test("de «Accesos» solo salen las columnas pedidas: la huella no pasa", () => {
  const accesos = [["usuario", "huella", "cambiada", "cerrado"], ["lince-27", "v1$sal$resumen", "2026-12-01", ""]];
  const limpio = soloColumnas(accesos, COLUMNAS_QUE_SE_LEEN.Accesos);
  assert.deepEqual(limpio, [["usuario", "cambiada", "cerrado"], ["lince-27", "2026-12-01", ""]]);
  assert.ok(!JSON.stringify(limpio).includes("v1$"));
  // Una pestaña que falta, o a la que le falta una columna, no rompe nada.
  assert.deepEqual(soloColumnas(undefined, ["a", "b"]), [["a", "b"]]);
  assert.deepEqual(soloColumnas([["b"], [7]], ["a", "b"]), [["a", "b"], ["", 7]]);
});

test("las columnas que lee la página existen en las pestañas del programa", () => {
  for (const [pestana, columnas] of Object.entries(COLUMNAS_QUE_SE_LEEN)) {
    const delPrograma = PESTANAS[pestana].programa.concat(PESTANAS[pestana].maestro);
    for (const c of columnas) assert.ok(delPrograma.includes(c), `${pestana}.${c} ya no existe en el programa`);
  }
  assert.ok(!COLUMNAS_QUE_SE_LEEN.Accesos.includes("huella"));
});

test("días: cuántos van de uno a otro y cómo se leen", () => {
  assert.equal(diasEntre("2027-01-10", "2027-01-12"), 2);
  assert.equal(diasEntre("2026-12-31", "2027-01-01"), 1);
  assert.equal(diasEntre("2027-03-27", "2027-03-29"), 2);   // el cambio de hora no cuenta de más ni de menos
  assert.equal(diasEntre("", "2027-01-12"), null);
  assert.equal(diaLeido("2027-01-12"), "12 de enero");
  assert.equal(diaLeido("2027-09-30 10:20"), "30 de septiembre");
  assert.equal(diaLeido("mañana"), "");
  assert.equal(haceCuanto("2027-01-12", "2027-01-12"), "hoy");
  assert.equal(haceCuanto("2027-01-11", "2027-01-12"), "ayer");
  assert.equal(haceCuanto("2027-01-08", "2027-01-12"), "hace 4 días");
  assert.equal(haceCuanto("2026-12-20", "2027-01-12"), "el 20 de diciembre");
  assert.equal(haceCuanto("", "2027-01-12"), "todavía no");
});

const LIBRO = {
  Clases: [["aula", "curso", "estado", "t1_hasta", "t2_hasta", "de_casa", "creada"], ["5B-k7m2", 5, "abierta", "2026-12-22", "2027-03-19", "progreso", "2026-12-01"], ["3A-p4x9", "3", "abierta", "", "", "progreso", "2026-12-01"]],
  Alumnos: [["usuario", "aula", "estado", "figura", "alta"], ["nutria-52", "5B-k7m2", "activo", 9, "2026-12-01"], ["lince-27", "5B-k7m2", "activo", 4, "2026-12-01"],
    ["zorro-61", "5B-k7m2", "baja", 2, "2026-12-01"], ["pantalla-5b", "5B-k7m2", "pantalla", 0, "2026-12-01"], ["buho-14", "3A-p4x9", "activo", 1, "2026-12-01"]],
  Accesos: [["usuario", "cambiada", "cerrado"], ["lince-27", "2026-12-01", ""], ["nutria-52", "2027-01-10", "casa 2027-01-12"]],
  Sesiones: [["fecha", "usuario", "juego", "donde", "minutos"],
    ["2027-01-12", "lince-27", "lalupa", "aula", 31], ["2027-01-12", "lince-27", "verbopolis", "casa", ""], ["2027-01-08", "lince-27", "lalupa", "aula", "12,5"],
    ["2026-12-01", "lince-27", "pabellon", "aula", 40], ["2027-01-05", "nutria-52", "verbopolis", "casa", ""], ["2027-02-01", "nutria-52", "verbopolis", "casa", ""],
    ["no es un día", "nutria-52", "lalupa", "aula", 9], ["2027-01-12", "", "lalupa", "aula", 9]],
  Avisos: [["fecha", "tipo", "aula", "usuario", "juego", "veces", "detalle"], ["2027-01-10", "bloqueo", "5B-k7m2", "lince-27", "", 1, "Cinco contraseñas falladas desde el aula. Un minuto de espera"],
    ["2027-01-12", "rechazo", "3A-p4x9", "buho-14", "multiplicopolis", 3, "Nota con más aciertos que intentos. No se ha guardado"]],
};

test("el resumen del libro: clases, usuarios y quién ha jugado", () => {
  const r = resumenDelLibro(LIBRO, "2027-01-12");
  assert.deepEqual(r.clases.map(c => [c.aula, c.grupo, c.curso, c.alumnos]), [["5B-k7m2", "5B", "5", 2], ["3A-p4x9", "3A", "3", 1]]);
  const [quinto, tercero] = r.clases;
  assert.deepEqual(quinto.usuarios.map(u => u.usuario), ["lince-27", "nutria-52", "pantalla-5b", "zorro-61"]);   // por orden alfabético, no el de la hoja
  const lince = quinto.usuarios[0], nutria = quinto.usuarios[1];
  assert.deepEqual({ ...lince }, { usuario: "lince-27", estado: "activo", figura: 4, alta: "2026-12-01", cambiada: "2026-12-01", cerrado: "",
    ultimoDia: "2027-01-12", ultimoDonde: "aula", diasEnTotal: 3, dias7: 2, minutos7: 44, juegos: ["lalupa", "verbopolis"] });
  // Una sesión con fecha futura no cuenta como «esta semana»; la última vez sí es esa.
  assert.equal(nutria.ultimoDia, "2027-02-01");
  assert.equal(nutria.dias7, 0);
  assert.equal(nutria.cerrado, "casa 2027-01-12");
  assert.equal(nutria.minutos7, 0);
  assert.deepEqual(nutria.juegos, ["verbopolis"]);                             // jugó hace siete días: ya no es «esta semana», pero sí el mes
  // Las cuentas de la clase no incluyen ni la pantalla ni a quien está de baja.
  assert.deepEqual([quinto.hanJugadoHoy, quinto.hanJugadoEstaSemana, quinto.nuncaHanJugado], [1, 1, 0]);
  assert.deepEqual([tercero.hanJugadoHoy, tercero.nuncaHanJugado, tercero.t1_hasta], [0, 1, ""]);
  // Los avisos, del más nuevo al más viejo.
  assert.deepEqual(r.avisos.map(a => [a.fecha, a.usuario, a.veces]), [["2027-01-12", "buho-14", 3], ["2027-01-10", "lince-27", 1]]);
});

test("el resumen aguanta un libro vacío o a medias", () => {
  assert.deepEqual(resumenDelLibro({}, "2027-01-12"), { hoy: "2027-01-12", clases: [], avisos: [] });
  const r = resumenDelLibro({ Clases: LIBRO.Clases }, "2027-01-12");
  assert.equal(r.clases.length, 2);
  assert.deepEqual(r.clases[0].usuarios, []);
});

test("el resumen sale igual de las hojas que escribe el programa de verdad", () => {
  const base = entornoDePruebas({ semilla: 3 });
  ordenes.preparar(base.entorno, {});
  const clase = ordenes.nuevaClase(base.entorno, { grupo: "5B", curso: 5, alumnos: 4, reserva: 1 });
  const pestanas = {};
  for (const [nombre, columnas] of Object.entries(COLUMNAS_QUE_SE_LEEN)) pestanas[nombre] = soloColumnas(base.pestanas.get(nombre), columnas);
  const r = resumenDelLibro(pestanas, "2027-01-12");
  assert.equal(r.clases.length, 1);
  assert.equal(r.clases[0].aula, clase.aula);
  assert.equal(r.clases[0].alumnos, 5);                                        // cuatro y una de reserva
  assert.equal(r.clases[0].usuarios.length, 6);                                // y la pantalla
  assert.deepEqual(r.clases[0].usuarios.map(u => u.usuario).sort(), clase.tarjetas.map(t => t.usuario).concat([clase.pantalla.usuario]).sort());
  assert.ok(r.clases[0].usuarios.every(u => u.cambiada === "2027-01-12"));
  // Nada de lo que sale lleva una huella ni una contraseña.
  const texto = JSON.stringify(r);
  assert.ok(!texto.includes("v1$"));
  for (const t of clase.tarjetas) assert.ok(!texto.includes(t.clave));
});

test("lo que se comprueba antes de crear una clase", () => {
  assert.equal(pegaDeClaseNueva({ grupo: "5B", curso: "5", alumnos: "25", reserva: 2 }), "");
  assert.equal(pegaDeClaseNueva({ grupo: " 5.º b ", curso: 5, alumnos: 1, reserva: 0 }), "");
  assert.match(pegaDeClaseNueva({ grupo: "", curso: 5, alumnos: 25, reserva: 2 }), /grupo/);
  assert.match(pegaDeClaseNueva({ grupo: "¿?", curso: 5, alumnos: 25, reserva: 2 }), /grupo/);
  assert.match(pegaDeClaseNueva({ grupo: "QUINTOBEEE", curso: 5, alumnos: 25, reserva: 2 }), /ocho/);
  assert.match(pegaDeClaseNueva({ grupo: "5B", curso: "", alumnos: 25, reserva: 2 }), /curso/);
  assert.match(pegaDeClaseNueva({ grupo: "5B", curso: 7, alumnos: 25, reserva: 2 }), /curso/);
  assert.match(pegaDeClaseNueva({ grupo: "5B", curso: 5, alumnos: "", reserva: 2 }), /entre 1 y 40/);
  assert.match(pegaDeClaseNueva({ grupo: "5B", curso: 5, alumnos: 41, reserva: 2 }), /entre 1 y 40/);
  assert.match(pegaDeClaseNueva({ grupo: "5B", curso: 5, alumnos: 2.5, reserva: 2 }), /entre 1 y 40/);
  assert.match(pegaDeClaseNueva({ grupo: "5B", curso: 5, alumnos: 25, reserva: 6 }), /reserva/);
});

test("lo que la página deja pasar es lo que el programa acepta, y al revés", () => {
  const casos = [{ grupo: "5B", curso: 5, alumnos: 25, reserva: 2 }, { grupo: "", curso: 5, alumnos: 25, reserva: 2 }, { grupo: "5B", curso: 9, alumnos: 25, reserva: 2 },
    { grupo: "5B", curso: 5, alumnos: 0, reserva: 2 }, { grupo: "5B", curso: 5, alumnos: 40, reserva: 5 }, { grupo: "5B", curso: 5, alumnos: 41, reserva: 0 }, { grupo: "5B", curso: 5, alumnos: 3, reserva: 6 }];
  for (const datos of casos) {
    const base = entornoDePruebas({ semilla: 5 });
    ordenes.preparar(base.entorno, {});
    let acepta = true;
    try { ordenes.nuevaClase(base.entorno, datos); } catch { acepta = false; }
    assert.equal(pegaDeClaseNueva(datos) === "", acepta, JSON.stringify(datos));
  }
});

test("el texto para la llave: una línea por tarjeta, con tabuladores", () => {
  const tarjetas = [{ tarjeta: 1, usuario: "lince-27", clave: "cometa47" }, { tarjeta: 2, usuario: "buho-14", clave: "faro03" }];
  assert.equal(textoParaLaLlave(tarjetas, "5B-k7m2", false), "1\tlince-27\t5B-k7m2\n2\tbuho-14\t5B-k7m2");
  assert.equal(textoParaLaLlave(tarjetas, "5B-k7m2", true), "1\tlince-27\t5B-k7m2\tcometa47\n2\tbuho-14\t5B-k7m2\tfaro03");
});

test("la dirección de la puerta: solo vale la de los alumnos, y sus letras son las que calcula el programa", () => {
  const buena = "https://script.google.com/macros/s/INVENTADA-x9Z/exec";
  assert.ok(esPuertaDeAlumnos(buena));
  assert.ok(esPuertaDeAlumnos("http://127.0.0.1:8787/exec"));
  assert.ok(!esPuertaDeAlumnos("https://script.google.com/macros/s/INVENTADA-x9Z/dev"));
  assert.ok(!esPuertaDeAlumnos("http://sitio.example/exec"));
  assert.ok(!esPuertaDeAlumnos(""));
  assert.equal(finalDeLaPuerta(buena), "x9Z");
  assert.equal(finalDeLaPuerta("https://script.google.com/macros/s/INVENTADA-x9Z/dev"), "");
  const base = entornoDePruebas({ semilla: 5 });
  ordenes.preparar(base.entorno, {});
  const clase = ordenes.nuevaClase(base.entorno, { grupo: "5B", curso: 5, alumnos: 2 });
  assert.equal(ordenes.enlacesDeClase(base.entorno, { aula: clase.aula, puerta: buena, juego: "https://ejemplo.github.io/juego/" }).finalDeLaPuerta, finalDeLaPuerta(buena));
});

test("los pasos para borrar un curso son siete y nombran los botones de Google", () => {
  assert.equal(PASOS_PARA_BORRAR_EL_CURSO.length, 7);
  const texto = PASOS_PARA_BORRAR_EL_CURSO.map(p => p.texto).join(" ");
  for (const palabra of ["Séneca", "Mover a la papelera", "Vaciar papelera", "Eliminar definitivamente", "Mi vista", "trituradora", "fecha"]) assert.ok(texto.includes(palabra), palabra);
});

test("la conexión de pruebas solo admite direcciones de este ordenador", () => {
  assert.equal(direccionDePruebas("http://127.0.0.1:8787"), "http://127.0.0.1:8787");
  assert.equal(direccionDePruebas("http://localhost:8787/"), "http://localhost:8787");
  for (const mala of ["https://script.google.com/macros/s/x/exec", "http://127.0.0.1.example.com:8787", "http://ejemplo.com", "//127.0.0.1:8787", "http://127.0.0.1:8787/otra", ""]) {
    assert.equal(direccionDePruebas(mala), "", mala);
  }
});

test("sin hoja y sin servidor de pruebas no hay conexión; dentro de la hoja manda la hoja", () => {
  assert.equal(elegirConexion({ location: { search: "" } }), null);
  assert.equal(elegirConexion({ location: { search: "?pruebas=https://sitio.example" } }), null);
  assert.equal(elegirConexion({ location: { search: "?pruebas=http://127.0.0.1:8787" } }).modo, "pruebas");
  const run = { withSuccessHandler() { return this; }, withFailureHandler() { return this; } };
  assert.equal(elegirConexion({ google: { script: { run } }, location: { search: "?pruebas=http://127.0.0.1:8787" } }).modo, "hoja");
});

test("la conexión de la hoja entiende las dos respuestas del enganche y un fallo de Google", async () => {
  const hacer = respuesta => {
    const nuevo = (bien, mal) => ({
      withSuccessHandler: f => nuevo(f, mal), withFailureHandler: f => nuevo(bien, f),
      maestroOrden: (...args) => queueMicrotask(() => respuesta(args, bien, mal)),
      maestroLeer: () => queueMicrotask(() => respuesta([], bien, mal)),
    });
    return conexionDeLaHoja(nuevo(null, null));
  };
  assert.deepEqual(await hacer((args, bien) => bien({ ok: true, resultado: { eco: args } })).orden("nuevaClave", { usuario: "lince-27" }), { eco: ["nuevaClave", { usuario: "lince-27" }] });
  await assert.rejects(hacer((args, bien) => bien({ ok: false, mensaje: "Ese usuario no está en la pestaña Alumnos." })).orden("nuevaClave", {}), /Ese usuario no está/);
  await assert.rejects(hacer((args, bien, mal) => mal(new Error("tiempo agotado"))).leer(), /El libro no ha contestado: tiempo agotado/);
});

test("la conexión de pruebas dice con una frase que el servidor no está", async () => {
  const c = conexionDePruebas("http://127.0.0.1:9", () => Promise.reject(new TypeError("fetch failed")));
  await assert.rejects(c.leer(), /No hay conexión con el servidor de pruebas/);
  const c2 = conexionDePruebas("http://127.0.0.1:9", async () => ({ ok: true, json: async () => ({ ok: false, mensaje: "Una clase tiene entre 1 y 40 alumnos." }) }));
  await assert.rejects(c2.orden("nuevaClase", {}), /entre 1 y 40/);
});
