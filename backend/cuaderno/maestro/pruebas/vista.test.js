// Las cuentas de la página del maestro (vista.js) y la elección de conexión (conexion.js), sin navegador.
import { test } from "node:test";
import assert from "node:assert/strict";
import { nombreDeUsuario, tablaDe, soloColumnas, diasEntre, diaLeido, haceCuanto, resumenDelLibro, pegaDeClaseNueva, textoParaLaLlave,
  esPuertaDeAlumnos, finalDeLaPuerta, COLUMNAS_QUE_SE_LEEN, PASOS_PARA_BORRAR_EL_CURSO, ANIMALES_CON_TILDE, bloqueadoHasta, avisosDeClaseNueva, titulosDeTarjetas, estadoDeFechas,
  inicialesLimpias, casaConLaBusqueda, lineasDeIniciales, leerLineasDeIniciales, pareceUnNombre, listaLimpia, leerListaDeClase, mayorNumeroDeLista } from "../vista.js";
import { inicialesLimpias as inicialesDelPrograma, listaLimpia as listaDelPrograma } from "../../nucleo/utiles.js";
import { nombreDeUsuario as nombreEnElJuego } from "../../cliente/cuaderno.js";
import { ANIMALES } from "../../nucleo/palabras.js";
import { direccionDePruebas, elegirConexion, conexionDePruebas, conexionDeLaHoja } from "../conexion.js";
import * as ordenes from "../../nucleo/maestro.js";
import { PESTANAS } from "../../nucleo/constantes.js";
import { entornoDePruebas } from "../../pruebas/entorno-de-pruebas.js";

test("un usuario se lee con mayúscula y sin guion", () => {
  assert.equal(nombreDeUsuario("lince-27"), "Lince 27");
  assert.equal(nombreDeUsuario("pantalla-5b"), "Pantalla 5b");
  assert.equal(nombreDeUsuario(""), "");
});

test("los animales que llevan tilde se leen con ella, igual en la página del maestro que en los juegos", () => {
  // El usuario se teclea sin tildes («buho-52»); lo que lee el niño, y lo que lee el maestro, va bien escrito.
  assert.equal(nombreDeUsuario("buho-52"), "Búho 52");
  assert.equal(nombreDeUsuario("aguila-10"), "Águila 10");
  assert.equal(nombreDeUsuario("pinguino-31"), "Pingüino 31");
  const sinTildes = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  for (const [animal, leido] of Object.entries(ANIMALES_CON_TILDE)) {
    assert.ok(ANIMALES.includes(animal), animal + " está en la lista de animales");
    assert.equal(sinTildes(leido), animal, "la forma con tilde es la misma palabra");
    assert.notEqual(leido, animal);
  }
  assert.equal(Object.keys(ANIMALES_CON_TILDE).length, 16);
  // Ningún animal de la lista se lee distinto en los dos sitios.
  for (const animal of ANIMALES) assert.equal(nombreEnElJuego(animal + "-27"), nombreDeUsuario(animal + "-27"), animal);
});

test("bloqueado hasta: sale de la celda «bloqueos», solo lo de hoy y con su hora", () => {
  const celda = "aula 2027-01-12: 1 bloqueos, 0 fallos, hasta 09:47; casa 2027-01-12: 2 bloqueos, 3 fallos";
  assert.equal(bloqueadoHasta(celda, "2027-01-12"), "09:47 (desde el aula)");
  assert.equal(bloqueadoHasta(celda, "2027-01-13"), "", "lo de ayer ya no dice nada");
  assert.equal(bloqueadoHasta("casa 2027-01-12: 1 bloqueos, 0 fallos, hasta 17:05", "2027-01-12"), "17:05 (desde fuera del aula)");
  assert.equal(bloqueadoHasta("", "2027-01-12"), "");
  assert.equal(bloqueadoHasta("cualquier cosa", "2027-01-12"), "");
});

test("una clase repetida o un grupo que no casa con el curso: la página lo pregunta con las mismas frases que el programa", () => {
  const base = entornoDePruebas({ semilla: 3 });
  ordenes.preparar(base.entorno, {});
  const clase = ordenes.nuevaClase(base.entorno, { grupo: "5B", curso: 5, alumnos: 2 });
  const pestanas = {};
  for (const [nombre, columnas] of Object.entries(COLUMNAS_QUE_SE_LEEN)) pestanas[nombre] = soloColumnas(base.pestanas.get(nombre), columnas);
  const clases = resumenDelLibro(pestanas, "2027-01-12").clases;
  for (const datos of [{ grupo: "5B", curso: 5 }, { grupo: "5b", curso: "5" }, { grupo: "6A", curso: 5 }, { grupo: "5B", curso: 4 }, { grupo: "6A", curso: 6 }, { grupo: "PRUEBA", curso: 3 }, { grupo: "", curso: 5 }]) {
    assert.deepEqual(avisosDeClaseNueva(datos, clases), ordenes.avisosDeClaseNueva(base.entorno, datos), JSON.stringify(datos));
  }
  assert.match(avisosDeClaseNueva({ grupo: "5B", curso: 5 }, clases)[0], new RegExp("Ya existe la clase 5B \\(código " + clase.aula + "\\)"));
  assert.equal(avisosDeClaseNueva({ grupo: "5B", curso: 4 }, clases).length, 2);
  assert.deepEqual(avisosDeClaseNueva({ grupo: "6A", curso: 6 }, clases), []);
});

test("las tarjetas solo llevan número al crear la clase: después no se promete el orden de lista", () => {
  const nuevas = titulosDeTarjetas({ numeradas: true, tarjetas: [{ tarjeta: 1, usuario: "cebra-16", clave: "x" }, { tarjeta: 2, usuario: "abeja-12", clave: "y" }] });
  assert.deepEqual(nuevas.titulos, ["Tarjeta 1", "Tarjeta 2"]);
  assert.match(nuevas.pie, /^La tarjeta 1 es para el número 1 de lista/);
  assert.equal(nuevas.aviso, "");
  // «Tarjetas nuevas para toda la clase»: el libro no sabe qué número tenía cada usuario.
  const regeneradas = titulosDeTarjetas({ numeradas: false, soloClaves: true, tarjetas: [{ tarjeta: 0, usuario: "abeja-12", clave: "x" }, { tarjeta: 0, usuario: "cebra-16", clave: "y" }] });
  assert.deepEqual(regeneradas.titulos, ["Contraseña nueva", "Contraseña nueva"]);
  assert.match(regeneradas.pie, /Los usuarios no cambian, solo las contraseñas\. Reparte por USUARIO mirando tu llave, no por número de tarjeta/);
  assert.ok(!/número 1 de lista/.test(regeneradas.pie + regeneradas.aviso));
  // «Añadir alumnos»: no vuelve a empezar en «Tarjeta 1».
  const anadidas = titulosDeTarjetas({ numeradas: false, tarjetas: [{ tarjeta: 0, usuario: "cuervo-15", clave: "x" }] });
  assert.deepEqual(anadidas.titulos, ["Tarjeta añadida"]);
  assert.match(anadidas.pie, /Apunta a mano de quién es cada una/);
  assert.ok(!/número 1 de lista/.test(anadidas.pie));
  // Para la llave, una tarjeta sin número deja la primera columna vacía.
  assert.equal(textoParaLaLlave([{ tarjeta: 0, usuario: "abeja-12", clave: "x" }], "5B-k7m2p4x9", true), "\tabeja-12\t5B-k7m2p4x9\tx");
});

test("una pestaña se lee por el nombre de sus columnas y se saltan las filas vacías", () => {
  const filas = tablaDe([["usuario", "aula", ""], ["lince-27", "5B-k7m2", "x"], ["", "", ""], ["buho-14", "3A-p4x9"]]);
  assert.deepEqual(filas, [{ usuario: "lince-27", aula: "5B-k7m2" }, { usuario: "buho-14", aula: "3A-p4x9" }]);
  assert.deepEqual(tablaDe(undefined), []);
  assert.deepEqual(tablaDe([]), []);
});

test("de «Accesos» solo salen las columnas pedidas: la huella no pasa", () => {
  const accesos = [["usuario", "huella", "cambiada", "cerrado", "bloqueos"], ["lince-27", "v1$sal$resumen", "2026-12-01", "", ""]];
  const limpio = soloColumnas(accesos, COLUMNAS_QUE_SE_LEEN.Accesos);
  assert.deepEqual(limpio, [["usuario", "cambiada", "cerrado", "bloqueos"], ["lince-27", "2026-12-01", "", ""]]);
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
  Accesos: [["usuario", "cambiada", "cerrado", "bloqueos"], ["lince-27", "2026-12-01", "", "aula 2027-01-12: 1 bloqueos, 0 fallos, hasta 09:47"], ["nutria-52", "2027-01-10", "casa 2027-01-12", ""]],
  Destrezas: [["usuario", "actualizado"], ["lince-27", "2027-01-12 10:52"], ["lince-27", "2027-01-11 12:00"], ["nutria-52", "2027-01-12"]],
  Partidas: [["usuario", "actualizado"], ["lince-27", "2027-01-12 10:41"]],
  Sesiones: [["fecha", "usuario", "juego", "donde", "minutos", "recibido"],
    ["2027-01-12", "lince-27", "lalupa", "aula", 31, "2027-01-12 09:41"], ["2027-01-12", "lince-27", "verbopolis", "casa", ""], ["2027-01-08", "lince-27", "lalupa", "aula", "12,5"],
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
  assert.deepEqual({ ...lince }, { usuario: "lince-27", iniciales: "", inicialesRaras: false, lista: "", estado: "activo", figura: 4, alta: "2026-12-01", cambiada: "2026-12-01", cerrado: "",
    bloqueadoHasta: "09:47 (desde el aula)", guardadoHoy: "10:52",
    ultimoDia: "2027-01-12", ultimoDonde: "aula", diasEnTotal: 3, dias7: 2, minutos7: 44, juegos: ["lalupa", "verbopolis"] });
  // «Último guardado de hoy»: la hora más tardía a la que llegó algo suyo desde el aula. Lo de casa llega sin hora y no cuenta.
  assert.equal(nutria.guardadoHoy, "");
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

test("las tarjetas de reserva no cuentan como alumnos, y dejan de ser «de reserva» cuando alguien las estrena", () => {
  const clases = (alumnos, jugados, dichos) => resumenDelLibro({
    Clases: [["aula", "curso", "estado", "t1_hasta", "t2_hasta", "de_casa", "creada", "alumnos"], ["5B-k7m2abcd", 5, "abierta", "22/12/2026", "2027-03-19", "progreso", "2026-12-01", dichos]],
    Alumnos: [["usuario", "aula", "estado", "figura", "alta"]].concat(Array.from({ length: alumnos }, (_, i) => ["lince-" + (10 + i), "5B-k7m2abcd", "activo", 1, "2026-12-01"])),
    Sesiones: [["fecha", "usuario", "juego", "donde", "minutos", "recibido"]].concat(Array.from({ length: jugados }, (_, i) => ["2027-01-12", "lince-" + (10 + i), "lalupa", "aula", 10, "2027-01-12 09:41"])),
  }, "2027-01-12").clases[0];
  const cuenta = c => [c.alumnos, c.reservaSinRepartir, c.hanJugadoHoy, c.nuncaHanJugado];
  // 25 alumnos y 2 de reserva: «2 de 25 han jugado hoy», no «2 de 27», y faltan por entrar 23, no 25.
  assert.deepEqual(cuenta(clases(27, 2, 25)), [25, 2, 2, 23]);
  assert.deepEqual(cuenta(clases(27, 25, 25)), [25, 2, 25, 0], "«todavía no han entrado» llega a cero");
  // Si el maestro reparte una de reserva y ese alumno entra, ya cuenta: 26 alumnos y queda una de reserva.
  assert.deepEqual(cuenta(clases(27, 26, 25)), [26, 1, 26, 0]);
  // Un libro anterior, sin la columna «alumnos»: se cuentan todas las tarjetas, como antes.
  assert.deepEqual(cuenta(clases(27, 2, "")), [27, 0, 2, 25]);
  // Las fechas escritas a mano de la forma corriente se entienden; cambiadas de sitio o ilegibles, se dice.
  assert.deepEqual([clases(1, 0, 1).t1_hasta, clases(1, 0, 1).fechas], ["2026-12-22", ""]);
  assert.equal(estadoDeFechas("19/03/2027", "22/12/2026"), "orden");
  assert.equal(estadoDeFechas("22 de diciembre", "19/03/2027"), "mal");
  assert.equal(estadoDeFechas("", "19/03/2027"), "faltan");
  assert.equal(estadoDeFechas("22/12/26", "19-03-2027"), "");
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
  assert.equal(r.clases[0].alumnos, 4);                                        // cuatro alumnos…
  assert.equal(r.clases[0].reservaSinRepartir, 1);                             // …y una tarjeta de reserva, que no cuenta como alumno
  assert.equal(r.clases[0].nuncaHanJugado, 4);
  assert.equal(r.clases[0].fechas, "faltan");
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
  for (const palabra of ["Séneca", "Mover a la papelera", "Vaciar papelera", "Eliminar definitivamente", "copia o descarga", "trituradora", "fecha"]) assert.ok(texto.includes(palabra), palabra);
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

/* ── Las iniciales (decisión de Pablo del 30-11-2026). Todas inventadas. ── */
test("las iniciales: la página y el programa de la hoja aceptan y limpian exactamente lo mismo", () => {
  const casos = ["A.G.M.", " a.g.m. ", "ñ ü", "Á.É.Í.Ó.Ú.", "A  B\tC", "AB", "A", "", "   ", null, undefined, 7, "A.G.2", "=A", "A-B", "...", ". .",
    "ABCDEFGHIJKL", "ABCDEFGHIJKLM", "Ana García", "ß", "Ç", "A\u0301.B.", "Ö", "Ana\nMaría"];
  for (const c of casos) assert.equal(inicialesLimpias(c), inicialesDelPrograma(c), JSON.stringify(c));
  assert.equal(inicialesLimpias(" a.g.m. "), "A.G.M.");
  assert.equal(inicialesLimpias("A\u0301.B."), "Á.B.", "una tilde escrita aparte se junta");
  assert.equal(inicialesLimpias("ABCDEFGHIJKLM"), null, "trece son demasiadas");
  assert.equal(inicialesLimpias("ß"), null, "una letra que en mayúsculas serían dos no se cuela");
  assert.equal(inicialesLimpias(""), "");
});

test("las iniciales: se leen de «Alumnos» y van junto a cada usuario", () => {
  assert.ok(COLUMNAS_QUE_SE_LEEN.Alumnos.includes("iniciales"));
  const r = resumenDelLibro({
    Clases: [["aula", "curso", "estado"], ["5B-k7m2", "5", "abierta"]],
    Alumnos: [["usuario", "iniciales", "aula", "estado"], ["lince-27", "A.G.M.", "5B-k7m2", "activo"], ["nutria-52", "", "5B-k7m2", "activo"]],
  }, "2027-01-12");
  assert.deepEqual(r.clases[0].usuarios.map(u => [u.usuario, u.iniciales]), [["lince-27", "A.G.M."], ["nutria-52", ""]]);
});

test("las iniciales: buscar un alumno por su usuario o por sus iniciales", () => {
  const u = { usuario: "buho-52", iniciales: "Ñ.A.G." };
  for (const b of ["", "bu", "búho", "Búho 52", "buho-52", "ñag", "Ñ.A", "nag", "a.g"]) assert.equal(casaConLaBusqueda(u, b), true, b);
  for (const b of ["lin", "zzz", "52 buho", "x.y"]) assert.equal(casaConLaBusqueda(u, b), false, b);
  assert.equal(casaConLaBusqueda({ usuario: "lince-27", iniciales: "" }, "."), false, "un punto solo no casa con todo");
});

test("las iniciales: la caja de una clase se abre con una línea por alumno, sin la pantalla ni los de baja", () => {
  const usuarios = [{ usuario: "zorro-61", iniciales: "" }, { usuario: "lince-27", iniciales: "A.G.M." }, { usuario: "pantalla-5b", estado: "pantalla" }, { usuario: "oso-11", estado: "baja" }];
  assert.equal(lineasDeIniciales(usuarios), "lince-27 A.G.M.\nzorro-61");
});

test("las iniciales: lo que se pega en «Poner iniciales» se entiende de varias formas y dice lo que no entiende", () => {
  const clase = [{ usuario: "ardilla-87", iniciales: "" }, { usuario: "lince-27", iniciales: "B.C." }, { usuario: "buho-52", iniciales: "" },
    { usuario: "zorro-61", iniciales: "D.E." }, { usuario: "nutria-14", iniciales: "" }, { usuario: "pantalla-5b", iniciales: "", estado: "pantalla" }];
  const texto = [
    "ardilla-87 a.g.m.",          // usuario e iniciales
    "B.C.\tlince-27",             // al revés y con tabulador: igual que antes
    "Búho 52: Ñ. Ü.",             // como se lee en la página
    "zorro-61",                   // solo el usuario: se le quitan
    "3\tnutria-14\t5B-k7m2abcd",  // de la llave, sin iniciales: no se toca
    "gato-99 X.Y.",               // no es de la clase
    "hola",                       // no se entiende
    "pantalla-5b P",              // la pantalla no lleva
    "nutria-14 Ana García López", // demasiado largas
    "",
  ].join("\n");
  const r = leerLineasDeIniciales(texto, clase);
  assert.deepEqual(r.cambios.map(c => [c.usuario, c.antes, c.ahora]), [["ardilla-87", "", "A.G.M."], ["buho-52", "", "Ñ. Ü."], ["zorro-61", "D.E.", ""]]);
  assert.equal(r.iguales, 1);
  assert.deepEqual(r.malas.map(x => x.linea), [5, 6, 7, 8, 9]);
  assert.match(r.malas[0].motivo, /No veo las iniciales de nutria-14/);
  assert.match(r.malas[1].motivo, /gato-99 no es de esta clase/);
  assert.match(r.malas[2].motivo, /No encuentro ningún usuario/);
  assert.match(r.malas[3].motivo, /pantalla/);
  assert.match(r.malas[4].motivo, /no valen/);
  // Un usuario dos veces con iniciales distintas no se cambia; dos veces iguales, sí.
  const dos = leerLineasDeIniciales("ardilla-87 A\nardilla-87 B\nbuho-52 C\nbuho-52 c", clase);
  assert.deepEqual(dos.cambios.map(c => c.usuario), ["buho-52"]);
  assert.match(dos.malas[0].motivo, /sale dos veces/);
  assert.equal(leerLineasDeIniciales("ardilla-87 lince-27 X", clase).malas[0].motivo, "Hay dos usuarios en la misma línea.");
});

test("las iniciales: lo escrito a mano en el libro que no son unas iniciales no se enseña ni se imprime; solo se avisa", () => {
  const malas = ["Ana Inventada Pérez", "=CONCATENAR(\"A\";\"B\")", "<img src=x onerror=alert(1)>", "A".repeat(200), 7];
  const r = resumenDelLibro({
    Clases: [["aula", "curso", "estado"], ["5B-k7m2", "5", "abierta"]],
    Alumnos: [["usuario", "iniciales", "aula", "estado"], ["lince-27", "a.g.m.", "5B-k7m2", "activo"]]
      .concat(malas.map((v, i) => ["oso-1" + i, v, "5B-k7m2", "activo"])),
  }, "2027-01-12");
  const usuarios = r.clases[0].usuarios;
  const lince = usuarios.find(u => u.usuario === "lince-27");
  assert.deepEqual([lince.iniciales, lince.inicialesRaras], ["A.G.M.", false], "las buenas, como las guarda el programa");
  for (const u of usuarios.filter(u => u.usuario !== "lince-27")) assert.deepEqual([u.iniciales, u.inicialesRaras], ["", true], u.usuario);
  assert.ok(!/Inventada|CONCATENAR|img|AAAA/.test(JSON.stringify(r)), "nada de lo que no vale llega a la página");
  // La caja de «Poner iniciales» no lo repite, y cualquier línea suya lo corrige; con el usuario solo, lo quita.
  assert.ok(!/Inventada/.test(lineasDeIniciales(usuarios)));
  const v = leerLineasDeIniciales("oso-10 B.C.\noso-11\nlince-27 A.G.M.", usuarios);
  assert.deepEqual(v.cambios.map(c => [c.usuario, c.ahora, c.noValian]), [["oso-10", "B.C.", true], ["oso-11", "", true]]);
  assert.equal(v.iguales, 1);
});

test("las iniciales: la vista previa avisa de lo que parece un nombre, sin impedir guardarlo", () => {
  for (const v of ["ANA RUIZ", "Ana R.", "LUCÍA PÉREZ", "A. Ruiz"]) assert.equal(pareceUnNombre(v), true, v);
  for (const v of ["A.G.M.", "AGM", "a.g.m.", "Ñ Ü", "Á.É.Í.Ó.Ú.", "J.M.G.L."]) assert.equal(pareceUnNombre(v), false, v);
  // Nombres en mayúsculas hechos de palabras cortas (lo que una sesión podría copiar de la foto por error): también.
  for (const v of ["ANA", "EVA LUZ", "ANA GIL REY", "LUZ PAZ", "IAN REY", "MIA", "eva"]) assert.equal(pareceUnNombre(v), true, v);
  // Las iniciales que propone la guía de sesión (como mucho dos letras por trozo) y las juntas sin puntos, no.
  for (const v of ["A.G.MA.", "AL.G.MA.", "Í.N.Á.", "E.D.", "Y.L.", "JML", "AGM", "L.S.A.R."]) assert.equal(pareceUnNombre(v), false, v);
  const r = leerLineasDeIniciales("erizo-59 Ana Ruiz\nlince-27 A.G.M.", [{ usuario: "erizo-59", iniciales: "" }, { usuario: "lince-27", iniciales: "" }]);
  assert.deepEqual(r.cambios.map(c => [c.usuario, c.ahora, c.pareceNombre]), [["erizo-59", "ANA RUIZ", true], ["lince-27", "A.G.M.", false]]);
});

/* ── El alta desde la lista de clase (decisión de Pablo del 30-11-2026) ── */
test("el número de lista: la página y el programa de la hoja aceptan exactamente lo mismo", () => {
  for (const v of [1, 7, 99, 0, 100, -1, 7.5, "7", " 7 ", "07", "007", "7.", "7B", "siete", "", "  ", undefined, null, true, {}, [7], NaN, Infinity]) {
    assert.deepEqual(listaLimpia(v), listaDelPrograma(v), JSON.stringify(v));
  }
});

test("la lista de la clase: una línea por alumno, en orden; el número de delante se quita y las vacías no cuentan", () => {
  const texto = ["1. A.G.M.", "", "2 l.r.s.", "3) M.P.", "4.-B.C.", "   N.O.   ", "6 A.G.M."].join("\n");
  const r = leerListaDeClase(texto);
  assert.deepEqual(r.personas.map(p => [p.lista, p.iniciales]), [[1, "A.G.M."], [2, "L.R.S."], [3, "M.P."], [4, "B.C."], [5, "N.O."], [6, "A.G.M."]]);
  assert.deepEqual(r.malas, []);
  assert.deepEqual(r.repetidas, ["A.G.M."]);
  assert.deepEqual(r.personas.map(p => p.repetida), [true, false, false, false, false, true]);
  assert.deepEqual(r.descuadres, []);
  assert.equal(r.demasiadas, false);
});

test("la lista de la clase: las líneas que no valen no llevan número, y un número escrito que no casa se avisa", () => {
  const r = leerListaDeClase(["1. A.B.", "2. Ana García López", "3. C.D.", "4.", "5. E.F. 5B", "6. Rosa Mar"].join("\n"));
  assert.deepEqual(r.personas.map(p => [p.lista, p.iniciales, p.escrito]), [[1, "A.B.", 1], [2, "C.D.", 3], [3, "ROSA MAR", 6]]);
  assert.deepEqual(r.malas.map(m => [m.linea, m.motivo]), [
    [2, "Es demasiado largo para unas iniciales (hasta 12 letras, puntos y espacios)."],
    [4, "Faltan las iniciales."],
    [5, "No son unas iniciales: solo letras, puntos y espacios (por ejemplo, A.G.M.)."],
  ]);
  assert.deepEqual(r.descuadres, [{ linea: 3, escrito: 3, lista: 2 }, { linea: 6, escrito: 6, lista: 3 }]);
  assert.deepEqual(r.personas.map(p => p.pareceNombre), [false, false, true], "«Rosa Mar» parece un nombre");
});

test("la lista de la clase al añadir alumnos: sigue desde el mayor número y avisa de iniciales que ya hay en la clase", () => {
  const usuarios = [{ usuario: "lince-27", iniciales: "A.B.", lista: 3 }, { usuario: "nutria-52", iniciales: "", lista: 12 }, { usuario: "zorro-61", iniciales: "C.D.", lista: "" }];
  assert.equal(mayorNumeroDeLista(usuarios), 12);
  assert.equal(mayorNumeroDeLista([]), 0);
  const r = leerListaDeClase("E.F.\nc.d.", { desde: 13, yaEnLaClase: usuarios.map(u => u.iniciales) });
  assert.deepEqual(r.personas.map(p => [p.lista, p.iniciales, p.repetida]), [[13, "E.F.", false], [14, "C.D.", true]]);
  assert.deepEqual(r.repetidas, ["C.D."]);
  assert.equal(leerListaDeClase("A.\nB.", { desde: 99 }).demasiadas, true, "el número de lista no pasa de 99");
  assert.equal(leerListaDeClase(Array(41).fill("A.").join("\n")).demasiadas, true);
});

test("el número de lista: se lee de «Alumnos», ordena la clase y se puede buscar", () => {
  const r = resumenDelLibro({
    Clases: [["aula", "curso", "estado"], ["4A-k7m2", "4", "abierta"]],
    Alumnos: [["usuario", "iniciales", "lista", "aula", "estado"], ["zorro-61", "Z.Z.", 1, "4A-k7m2", "activo"], ["lince-27", "L.L.", "2", "4A-k7m2", "activo"],
      ["ardilla-87", "", "", "4A-k7m2", "activo"], ["nutria-52", "", "siete", "4A-k7m2", "activo"], ["pantalla-4a", "", "", "4A-k7m2", "pantalla"]],
  }, "2027-01-12");
  const us = r.clases[0].usuarios;
  assert.deepEqual(us.map(u => [u.usuario, u.lista]), [["zorro-61", 1], ["lince-27", 2], ["ardilla-87", ""], ["nutria-52", ""], ["pantalla-4a", ""]]);
  assert.ok(casaConLaBusqueda(us[1], "2"));
  assert.ok(!casaConLaBusqueda(us[0], "2"));
  assert.ok(casaConLaBusqueda(us[1], "27"), "y sigue buscando por el número del usuario");
  assert.ok(COLUMNAS_QUE_SE_LEEN.Alumnos.includes("lista"));
});

test("las tarjetas de alumnos añadidos desde la lista dicen que van por número de lista", () => {
  const c = titulosDeTarjetas({ numeradas: false, conLista: true, tarjetas: [{ tarjeta: 0, usuario: "lince-27", clave: "x", lista: 25 }] });
  assert.equal(c.numeradas, false);
  assert.deepEqual(c.titulos, ["Tarjeta añadida"]);
  assert.match(c.aviso, /por número de lista/);
  const n = titulosDeTarjetas({ numeradas: false, soloClaves: true, conLista: true, tarjetas: [{ tarjeta: 0, usuario: "lince-27", clave: "x" }] });
  assert.equal(n.soloClaves, true);
  assert.match(n.aviso, /por número de lista/);
});
