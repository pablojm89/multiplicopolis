// El adaptador de Apps Script, ejecutando el archivo que se pega (cuaderno.gs) sobre unas hojas de mentira
// que imitan las funciones de Google que usa: lo que hace Hojas con los textos, las celdas escritas a mano,
// los cerrojos, el menú «Cuaderno» y las reglas del apartado 3.11 del diseño.
// Las hojas de mentira NO son Google: esto no demuestra nada del servicio real.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { montar, RUTA_GS, nota, destreza, sesion, evidencia, partida } from "./montaje.js";

const fuente = readFileSync(RUTA_GS, "utf8");
const adaptador = readFileSync(new URL("../apps-script/adaptador.js", import.meta.url), "utf8");
const guardar = (m, ...args) => { m.avanzar(21000); return m.guardar(...args); };
const conClase = () => { const m = montar("gs"); m.conClase(); return m; };

/* ── Reglas para quien construya el programa (apartado 3.11) ── */
test("el programa lleva la anotación que limita su permiso al libro en el que vive", () => {
  const primerComentario = /^\/\*\*[\s\S]*?\*\//.exec(fuente);
  assert.ok(primerComentario, "el archivo empieza por un comentario de documentación");
  assert.match(primerComentario[0], /^ \* @OnlyCurrentDoc\s*$/m);
});

test("el programa no llama a ningún otro sitio de internet ni abre otros archivos de Drive", () => {
  for (const prohibido of ["UrlFetchApp", "DriveApp", "openById", "openByUrl", "GmailApp", "MailApp", "XMLHttpRequest", "fetch("]) {
    assert.ok(!fuente.includes(prohibido), "aparece " + prohibido);
  }
});

test("el programa no apunta nada en ningún registro (ni el envío, ni contraseñas, ni permisos)", () => {
  for (const prohibido of ["Logger.", "console."]) assert.ok(!fuente.includes(prohibido), "aparece " + prohibido);
});

test("la puerta solo devuelve texto: ni doGet ni doPost crean una página", () => {
  const puerta = adaptador.slice(adaptador.indexOf("function doPost"), adaptador.indexOf("function entorno_"));
  assert.ok(puerta.includes("ContentService.createTextOutput"));
  assert.ok(!puerta.includes("HtmlService"));
  const m = conClase();
  const salida = m.doble.ejecutar(() => m.gs.contexto.doGet({ parameter: { callback: "alert" } }));
  assert.equal(salida.getMimeType(), "application/json");
  assert.match(salida.getContent(), /^\{"ok":true/);
});

test("al abrir la dirección de la puerta en el navegador sale lo mismo que «hola»", () => {
  const m = conClase();
  const porGet = m.gs.get(), porPost = m.pedir({ v: 3, accion: "hola" });
  assert.deepEqual(porGet, porPost);
  assert.equal(porGet.abierto, true);
});

test("un envío vacío o sin cuerpo se contesta con «formato», sin fallar", () => {
  const m = conClase();
  for (const e of [undefined, {}, { postData: {} }, { postData: { contents: "" } }]) {
    const r = JSON.parse(m.doble.ejecutar(() => m.gs.contexto.doPost(e)).getContent());
    assert.equal(r.error, "formato");
  }
});

test("todo lo que es al azar sale del generador de identificadores de Google", () => {
  const m = montar("gs");
  const bytes = m.doble.ejecutar(() => [...m.gs.contexto.bytesAlAzar_(1000)]);
  assert.equal(bytes.length, 1000);
  assert.ok(bytes.every(b => Number.isInteger(b) && b >= 0 && b <= 255));
  assert.ok(new Set(bytes).size > 200, "los bytes varían");
  assert.ok(!/Math\.random/.test(fuente), "no se usa el generador corriente de números");
});

/* ── Lo que hace Hojas con lo que se escribe ── */
test("nada se convierte solo: los códigos son texto, los números son números y ningún texto se vuelve fórmula", () => {
  const m = conClase();
  const a = m.entrar(1);
  guardar(m, a.pase, [
    nota("0007", { titulo: "1+1=2" }), nota("5-11", { titulo: "12/01/2027" }), nota("2027-01-12", { titulo: "34" }), nota("1e10", { titulo: "true" }),
    evidencia("0042", { datos: { n: 7 } }), sesion("00000001"), destreza("00007"), partida("0001", { datos: { a: 1 } }),
  ]);
  const notas = m.tabla("Notas");
  assert.deepEqual(notas.map(f => f.id), ["0007", "5-11", "2027-01-12", "1e10"]);
  assert.deepEqual(notas.map(f => f.titulo), ["1+1=2", "12/01/2027", "34", "true"]);
  for (const f of notas) {
    for (const campo of ["fecha", "aula", "usuario", "curso", "juego", "codigo", "criterio", "titulo", "id", "recibido"]) assert.equal(typeof f[campo], "string", campo + " es texto");
    for (const campo of ["nota", "aciertos", "intentos", "cambios"]) assert.equal(typeof f[campo], "number", campo + " es número");
  }
  assert.equal(m.tabla("Evidencias")[0].id, "0042");
  assert.equal(m.tabla("Evidencias")[0].datos, '{"n":7}');
  assert.equal(m.tabla("Sesiones")[0].id, "00000001");
  assert.equal(typeof m.tabla("Sesiones")[0].minutos, "number");
  assert.equal(m.tabla("Destrezas")[0].destreza, "00007");
  assert.equal(m.tabla("Partidas")[0].guardado, "0001");
  for (const pestana of ["Notas", "Evidencias", "Sesiones", "Destrezas", "Partidas", "Alumnos", "Accesos", "Clases"]) assert.deepEqual(m.doble.hoja(pestana).formulas(), [], pestana);
  // Y al volver a mandarlo, se reconoce cada fila (si «0007» se hubiera vuelto 7, se duplicaría).
  guardar(m, a.pase, [nota("0007"), evidencia("0042"), sesion("00000001"), destreza("00007")]);
  assert.equal(m.tabla("Notas").length, 4);
  assert.equal(m.tabla("Evidencias").length, 1);
  assert.equal(m.tabla("Sesiones").length, 1);
  assert.equal(m.tabla("Destrezas").length, 1);
});

test("la capa de Google es la segunda barrera: si un texto que empieza por =, +, -, @ llegara a la hoja, se escribe como texto", () => {
  // El núcleo ya no deja entrar títulos así (primera barrera). Aquí se comprueba la de la hoja, escribiendo directamente.
  const m = conClase();
  const peligrosos = ["=1+1", "+34600000000", "-2+3", "@SUM(1)", "=HYPERLINK(\"http://ejemplo.invalid\",\"ver\")", "'=A1"];
  m.doble.ejecutar(() => {
    const cerrojo = m.gs.contexto.cerrojos_();
    cerrojo.coger("escribir", 1000);
    try { m.gs.contexto.almacenDeHojas_().escribir("Avisos", 2, 1, [peligrosos]); m.gs.contexto.SpreadsheetApp.flush(); } finally { cerrojo.soltar("escribir"); }
  });
  assert.deepEqual(m.doble.hoja("Avisos").formulas(), [], "ninguna celda es una fórmula");
  assert.deepEqual(m.doble.hoja("Avisos").matriz()[1].slice(0, peligrosos.length), peligrosos, "y al leerla sale el texto tal cual");
});

test("el aviso de una edición a mano (onEdit) solo atiende a «Alumnos» y «Clases», y no falla con lo que le llegue", () => {
  const m = conClase();
  const edicion = nombre => ({ range: { getSheet: () => ({ getName: () => nombre }) } });
  const epoca = () => m.doble.propiedades.get("epoca");
  m.gs.llamar("onEdit", edicion("Notas"));
  assert.equal(epoca(), undefined, "editar otras pestañas no hace nada");
  m.gs.llamar("onEdit", edicion("Clases"));
  assert.ok(epoca(), "editar «Clases» da por viejo lo recordado");
  for (const raro of [undefined, {}, { range: null }]) m.gs.llamar("onEdit", raro);
});

test("celdas escritas a mano por el maestro: una fecha de verdad, un número, un «Todo » con espacio y fechas con barras", () => {
  const m = conClase();
  const clases = m.doble.hoja("Clases");
  // El maestro escribe las fechas de los trimestres en celdas normales: Hojas las convierte en fechas.
  for (const [columna, valor] of [["t1_hasta", "2026-12-22"], ["t2_hasta", "19/03/2027"]]) {
    clases.firme.formatos.delete("2," + clases.columnaDe(columna));
    clases.teclear(2, clases.columnaDe(columna), valor);
    assert.ok(clases.matriz()[1][clases.columnaDe(columna) - 1] instanceof Date, "la hoja de mentira la guarda como fecha");
  }
  // Y escribe el curso como número y «de_casa» con mayúscula y espacio.
  clases.firme.formatos.delete("2," + clases.columnaDe("curso"));
  clases.teclear(2, clases.columnaDe("curso"), "5");
  assert.equal(typeof clases.matriz()[1][clases.columnaDe("curso") - 1], "number");
  clases.teclear(2, clases.columnaDe("de_casa"), "Todo ");
  m.perderMemoria();
  const e = m.entrar(1);
  assert.equal(e.ok, true);
  assert.equal(e.trimestre, 2);
  assert.equal(e.de_casa, "todo");
  assert.equal(m.pedir({ v: 3, accion: "lista", aula: m.clase.aula }).curso, "5");
  // Un día antes del fin del segundo trimestre sigue siendo el segundo; al día siguiente, el tercero.
  m.avanzar(Date.UTC(2027, 2, 19, 10) - m.doble.ahora);
  assert.equal(m.entrar(1).trimestre, 2);
  m.avanzar(24 * 3600 * 1000);
  assert.equal(m.entrar(1).trimestre, 3);
});

test("la nota del maestro escrita a mano como número o con coma manda en el resumen", () => {
  const m = conClase();
  const a = m.entrar(1), b = m.entrar(2);
  guardar(m, a.pase, [nota("r-uno", { aciertos: 2, intentos: 10 })]);
  guardar(m, b.pase, [nota("r-uno", { aciertos: 2, intentos: 10 })]);
  const notas = m.doble.hoja("Notas"), col = notas.columnaDe("nota_maestro");
  notas.teclear(2, col, "7,5");     // en una celda normal: Hojas lo convierte en el número 7,5
  notas.firme.formatos.set("3," + col, "@");
  notas.teclear(3, col, "6,5");     // en una celda de texto: se queda como texto «6,5»
  assert.equal(notas.matriz()[1][col - 1], 7.5);
  assert.equal(notas.matriz()[2][col - 1], "6,5");
  m.maestro("actualizarResumen", undefined);
  assert.deepEqual(m.filas("Resumen").map(f => [f.media, f.nota, f.calificacion]), [[7.5, 8, "NT"], [6.5, 7, "NT"]]);
});

test("una pestaña crece sola cuando no caben más filas o más columnas", () => {
  const m = montar("gs");
  m.conClase({ grupo: "PRUEBA" });
  m.maestro("llenarDePrueba", { alumnos: 8 });
  assert.equal(m.tabla("Evidencias").length, 1200, "más de las 1.000 filas con las que nace una pestaña");
  const a = m.entrar(1);
  guardar(m, a.pase, [evidencia(), partida("g-ancha", { datos: { relleno: "x".repeat(899000) } })]);
  assert.equal(m.tabla("Evidencias").length, 1201);
  assert.ok(m.tabla("Partidas").find(f => f.usuario === a.usuario)._cruda.length > 26, "más de las 26 columnas con las que nace una pestaña");
  m.avanzar(60000);
  assert.equal(m.entrar(1).partidas[0].datos.relleno.length, 899000);
});

test("las hojas de mentira no dejan escribir sin el cerrojo del programa, y el programa nunca lo intenta", () => {
  const m = conClase();
  assert.throws(() => m.doble.ejecutar(() => m.gs.contexto.almacenDeHojas_().escribir("Notas", 2, 1, [["x"]])), /sin tener cogido el cerrojo/);
  const a = m.entrar(1);
  guardar(m, a.pase, [nota(), destreza(), sesion(), evidencia(), partida()]);
  for (let i = 0; i < 6; i++) m.entrar(2, { clave: "mala" + i });
  m.maestro("actualizarResumen", undefined);
  assert.deepEqual(m.doble.faltas, []);
  assert.equal(m.doble.cerrojos.programa.duenio, null);
  assert.equal(m.doble.cerrojos.usuario.duenio, null);
});

test("si Google no da el cerrojo corto del contador, se usa el del programa y todo sigue funcionando", () => {
  const m = montar("gs", { sinCerrojoDeUsuario: true });
  m.conClase();
  let r;
  for (let i = 0; i < 5; i++) r = m.entrar(1, { clave: "mala" + i });
  assert.equal(r.error, "bloqueado");
  assert.equal(m.entrar(2).ok, true);
  assert.equal(m.filas("Avisos")[0].tipo, "bloqueo");
});

test("la caja de secretos son las propiedades del programa, y en la memoria rápida no se guarda ninguna contraseña ni huella", () => {
  const m = conClase();
  assert.deepEqual([...m.doble.propiedades.keys()].sort(), ["credencial", "esquema", "fin", "firma", "ingrediente", "libro", "ritmo"]);
  const a = m.entrar(1);
  guardar(m, a.pase, [nota()]);
  m.entrar(2, { clave: "equivocada1" });
  const memoria = JSON.stringify([...m.doble.memoria.entries()]);
  for (const t of m.clase.tarjetas) assert.ok(!memoria.includes(t.clave));
  for (const f of m.tabla("Accesos")) assert.ok(!memoria.includes(f.huella), "la huella entera no está en la memoria");
  assert.ok(!memoria.includes("equivocada1"));
  assert.ok(!memoria.includes(m.secreto("ingrediente")) && !memoria.includes(m.secreto("firma")));
});

/* ── El menú «Cuaderno» ── */
test("al abrir el libro aparece el menú «Cuaderno», y cada orden tiene su función", () => {
  const m = montar("gs");
  m.gs.llamar("onOpen");
  const [menu] = m.doble.ui.menus;
  assert.equal(menu.nombre, "Cuaderno");
  const titulos = menu.elementos.map(e => e.titulo);
  for (const esperado of ["Preparar", "Nueva clase", "Añadir alumnos a esta clase", "Enlaces de esta clase", "Volver a generar las tarjetas de esta clase", "Nueva contraseña",
    "Desbloquear toda la clase", "Copia de lo de este alumno", "Borrar a este alumno", "Actualizar resumen", "Credencial de aula nueva", "Cerrar todas las sesiones", "Llenar de prueba", "Cerrar el curso", "Quitar esta clase", "Cambiar la fecha de fin de curso"]) {
    assert.ok(titulos.includes(esperado), "falta la orden " + esperado);
  }
  for (const e of menu.elementos) assert.equal(typeof m.gs.contexto[e.funcion], "function", e.funcion);
  // Arriba queda lo que la página del maestro no hace; lo que la página sí hace va aparte, como camino de reserva,
  // para que no haya dos sitios iguales donde hacer lo mismo.
  assert.deepEqual(menu.elementos.filter(e => !e.submenu).map(e => e.titulo), ["Preparar", "Actualizar resumen", "Cambiar el ritmo de los envíos", "Credencial de aula nueva", "Llenar de prueba"]);
  assert.ok(menu.elementos.filter(e => e.submenu).every(e => e.submenu === "Sin la página (camino de reserva)"));
  assert.ok(titulos.includes("Fechas de los trimestres de esta clase"));
  // Sin el segundo archivo pegado no hay página que abrir, y el menú no la ofrece.
  assert.ok(!titulos.includes("Abrir la página del maestro"));
});

test("menú · fechas de los trimestres y fecha de fin: se comprueban, y una fecha de fin a menos de un mes se pregunta", () => {
  const m = montar("gs");
  m.maestro("preparar", {});
  const clase = m.maestro("nuevaClase", { grupo: "5B", curso: 5, alumnos: 2, reserva: 0 });
  m.doble.ui.respuestas.push(clase.aula, "19/03/2027", "22/12/2026");
  m.gs.llamar("menuTrimestres");
  assert.match(m.doble.ui.dichos.at(-1), /tiene que acabar antes que el segundo/);
  assert.equal(m.filas("Clases")[0].t1_hasta, "");
  m.doble.ui.respuestas.push(clase.aula, "22/12/2026", "19/03/2027");
  m.gs.llamar("menuTrimestres");
  assert.match(m.doble.ui.dichos.at(-1), /el primer trimestre acaba el 2026-12-22 y el segundo el 2027-03-19/);
  assert.deepEqual([m.filas("Clases")[0].t1_hasta, m.filas("Clases")[0].t2_hasta], ["2026-12-22", "2027-03-19"]);
  // Hoy es 12 de enero de 2027. Mañana como fin de curso: se pregunta, y con «no» no cambia.
  m.doble.ui.respuestas.push("13/01/2027", "NO");
  m.gs.llamar("menuCambiarFin");
  assert.ok(m.doble.ui.dichos.some(d => /queda a menos de un mes/.test(d)));
  assert.equal(m.secreto("fin"), "2027-09-30");
  m.doble.ui.respuestas.push("13/01/2027", "YES");
  m.gs.llamar("menuCambiarFin");
  assert.equal(m.secreto("fin"), "2027-01-13");
  assert.match(m.doble.ui.dichos.at(-1), /Los dispositivos solo borran lo suyo cuando tú cierras el curso/);
});

test("menú · Preparar: pregunta la fecha de fin, crea las pestañas y programa el resumen de cada noche una sola vez", () => {
  const m = montar("gs");
  m.doble.ui.respuestas.push("2027-07-01");
  m.gs.llamar("menuPreparar");
  assert.equal(m.secreto("fin"), "2027-07-01");
  assert.equal(m.doble.hojas.size, 10);
  assert.match(m.doble.ui.dichos.at(-1), /Pestañas creadas: Clases, Alumnos/);
  m.gs.llamar("menuPreparar");
  assert.match(m.doble.ui.dichos.at(-1), /Las pestañas ya estaban/);
  assert.deepEqual(m.doble.disparadores, [{ funcion: "resumenDeNoche", dias: 1, hora: 3 }]);
  assert.equal(m.doble.hoja("Accesos").color, "#9e9e9e", "las pestañas del programa van en gris");
  assert.equal(m.doble.hoja("Notas").firme.congeladas, 1);
});

test("menú · Preparar: la fecha de fin se entiende a la española, se rechaza si no vale y nunca se cambia por otra en silencio", () => {
  // Hoy es 12 de enero de 2027. El maestro se equivoca dos veces y acierta a la tercera.
  const m = montar("gs");
  m.doble.ui.respuestas.push("2025-09-30", "pronto", "30/06/2027");
  m.gs.llamar("menuPreparar");
  assert.equal(m.secreto("fin"), "2027-06-30");
  const dichos = m.doble.ui.dichos;
  assert.match(dichos[1], /^Esa fecha \(2025-09-30\) ya ha pasado[\s\S]*¿Qué día acaba este curso\?/, "la segunda pregunta dice por qué no valía la primera respuesta");
  assert.match(dichos[2], /^No entiendo esa fecha/);
  assert.match(dichos.at(-1), /Fin de curso: 2027-06-30\. Ese día el programa te recordará que toca cerrar el curso y borrar el libro; los dispositivos no borran nada hasta que tú lo cierres/);
  assert.match(dichos.at(-1), /sigue la guía de montaje desde el paso 5/);
  assert.ok(!/Cuaderno → Nueva clase/.test(dichos.at(-1)), "el aviso final no manda a un sitio distinto del que dice la guía");
  // Si se cansa y cancela, el libro se queda sin preparar: no se usa otra fecha por su cuenta.
  const otro = montar("gs");
  otro.doble.ui.respuestas.push("2025-09-30");
  otro.gs.llamar("menuPreparar");
  assert.equal(otro.doble.hojas.size, 0);
  assert.equal(otro.secreto("fin"), undefined);
});

test("menú · Cambiar la fecha de fin de curso: la corrige después de preparar, con las mismas comprobaciones", () => {
  const m = conClase();
  m.doble.ui.respuestas.push("15/07/2027");
  m.gs.llamar("menuCambiarFin");
  assert.equal(m.secreto("fin"), "2027-07-15");
  assert.match(m.doble.ui.dichos.at(-1), /Fin de curso: 2027-07-15/);
  m.doble.ui.respuestas.push("15/07/2025");
  m.gs.llamar("menuCambiarFin");
  assert.equal(m.secreto("fin"), "2027-07-15", "una fecha pasada no se guarda");
  assert.match(m.doble.ui.dichos.at(-1), /ya ha pasado/);
});

test("menú · una clase repetida se pregunta antes de crearla, y «Quitar esta clase» quita la que sobra", () => {
  const m = conClase();
  const aula = m.clase.aula;
  m.doble.ui.respuestas.push("5B", "5", "3", "NO");
  m.gs.llamar("menuNuevaClase");
  assert.equal(m.tabla("Clases").length, 1, "con «no», no se crea");
  assert.ok(m.doble.ui.dichos.some(d => d.includes("Ya existe la clase 5B (código " + aula + ")")));
  m.doble.ui.respuestas.push("5B", "5", "3", "YES");
  m.gs.llamar("menuNuevaClase");
  assert.equal(m.tabla("Clases").length, 2);
  const sobra = m.tabla("Clases")[1].aula;
  m.doble.ui.respuestas.push(sobra, "YES");
  m.gs.llamar("menuQuitarClase");
  assert.deepEqual(m.tabla("Clases").map(f => f.aula), [aula]);
  assert.match(m.doble.ui.dichos.at(-1), /borrada, con sus 6 usuarios/);
});

test("menú · «Volver a generar las tarjetas» no numera las tarjetas ni promete el orden de lista", () => {
  const m = conClase();
  const usuarios = m.clase.tarjetas.map(t => t.usuario).sort();
  m.doble.ui.respuestas.push(m.clase.aula, "YES");
  m.gs.llamar("menuRegenerarTarjetas");
  assert.ok(m.doble.ui.dichos.some(d => /Los usuarios no cambian[\s\S]*NO llevan número: se reparten por USUARIO/.test(d)), "la pregunta de confirmación lo dice");
  const pagina = m.doble.ui.dialogos.at(-1).contenido;
  assert.ok(!/Tarjeta \d/.test(pagina), "ninguna tarjeta lleva número");
  assert.ok(!pagina.includes("La tarjeta 1 es para el número 1 de lista"));
  assert.ok(pagina.includes("Los usuarios no cambian, solo las contraseñas. Reparte por USUARIO mirando tu llave"));
  const enPagina = [...pagina.matchAll(/class='tarjeta'><p class='num'>Contraseña nueva<\/p><p>Usuario: <b>([a-z0-9-]+)<\/b>/g)].map(x => x[1]);
  assert.deepEqual(enPagina, usuarios, "los mismos usuarios, por orden alfabético");
});

test("menú · Nueva clase: enseña las tarjetas una sola vez, pone las casillas y no deja ninguna contraseña en la hoja", () => {
  const m = montar("gs");
  m.doble.direccion = "https://script.example/macros/s/INVENTADA-x9Z/exec";
  m.doble.ui.respuestas.push("");   // la fecha de fin, en blanco: vale la de por defecto
  m.gs.llamar("menuPreparar");
  m.doble.ui.respuestas.push("5B", "5", "4");
  m.gs.llamar("menuNuevaClase");
  const [dialogo] = m.doble.ui.dialogos;
  const aula = m.tabla("Clases")[0].aula;
  assert.equal(dialogo.titulo, "Tarjetas de la clase " + aula);
  const pagina = dialogo.contenido;
  const tarjetas = [...pagina.matchAll(/Usuario: <b>([a-z0-9-]+)<\/b><\/p><p>Contraseña: <b>([a-z0-9]+)<\/b>/g)].map(x => ({ usuario: x[1], clave: x[2] }));
  assert.equal(tarjetas.length, 7, "cuatro alumnos, dos de reserva y la pantalla");
  for (const n of [1, 2, 3, 4, 5, 6]) assert.ok(pagina.includes("Tarjeta " + n));
  assert.ok(pagina.includes("Puerta: …x9Z"), "las últimas letras de la puerta van en las tarjetas");
  for (const boton of ["Imprimir tarjetas", "Imprimir hoja del maestro", "Copiar para la llave"]) assert.ok(pagina.includes(boton));
  assert.ok(!/nombre/i.test(pagina.replace(/className/g, "")), "la página de tarjetas no lleva ningún nombre");
  // Las contraseñas de las tarjetas son las buenas, y no están en ninguna celda.
  const libro = JSON.stringify([...m.doble.hojas.values()].map(h => h.matriz()));
  for (const t of tarjetas) {
    assert.equal(m.pedir({ v: 3, accion: "entrar", juego: "lalupa", aula, usuario: t.usuario, clave: t.clave }).ok, true);
    assert.ok(!libro.includes(t.clave));
  }
  const alumnos = m.doble.hoja("Alumnos"), col = alumnos.columnaDe("desbloquear");
  for (let fila = 2; fila <= 8; fila++) assert.ok(alumnos.casillas.has(fila + "," + col), "casilla en la fila " + fila);
  assert.equal(alumnos.matriz().length, 8, "las casillas no alargan la tabla");
});

test("menú · si el cuadro de tarjetas no se puede abrir, las contraseñas se enseñan igualmente (no se pierden)", () => {
  const m = montar("gs");
  m.doble.ui.respuestas.push("");
  m.gs.llamar("menuPreparar");
  m.gs.contexto.HtmlService.createHtmlOutput = () => { throw new Error("sin permiso para abrir cuadros"); };
  m.doble.ui.respuestas.push("5B", "5", "2");
  m.gs.llamar("menuNuevaClase");
  const aviso = m.doble.ui.dichos.at(-1), aula = m.tabla("Clases")[0].aula;
  const tarjetas = [...aviso.matchAll(/Tarjeta \d+: (\S+) \/ (\S+)/g)];
  assert.equal(tarjetas.length, 4);
  assert.match(aviso, /Pantalla de la clase: pantalla-5b \/ [a-z]+\d\d/);
  assert.equal(m.pedir({ v: 3, accion: "entrar", juego: "lalupa", aula, usuario: tarjetas[0][1], clave: tarjetas[0][2] }).ok, true);
});

test("menú · si el maestro cancela una pregunta o se equivoca, no pasa nada y se le dice con una frase", () => {
  const m = montar("gs");
  m.gs.llamar("menuPreparar");     // sin respuestas preparadas: cancela, y el libro se queda sin preparar
  assert.equal(m.doble.hojas.size, 0);
  m.doble.ui.respuestas.push("");
  m.gs.llamar("menuPreparar");
  m.gs.llamar("menuNuevaClase");   // cancela otra vez
  assert.equal(m.tabla("Clases").length, 0);
  m.doble.ui.respuestas.push("5B", "9", "4");
  m.gs.llamar("menuNuevaClase");
  assert.equal(m.tabla("Clases").length, 0);
  assert.equal(m.doble.ui.dichos.at(-1), "El curso tiene que ser un número del 1 al 6.");
  assert.equal(m.doble.ui.dialogos.length, 0);
});

test("menú · Nueva contraseña, Desbloquear, Enlaces, Copia y Borrar trabajan sobre la fila donde está el cursor", () => {
  const m = conClase();
  const usuario = m.clase.tarjetas[0].usuario;
  const alumnos = m.doble.hoja("Alumnos");
  m.doble.hojaActiva = alumnos;
  alumnos.filaActiva = m.tabla("Alumnos").findIndex(f => f.usuario === usuario) + 2;
  // Nueva contraseña: se enseña una vez.
  m.gs.llamar("menuNuevaClave");
  const clave = /Contraseña nueva de [a-z0-9-]+:\n\n([a-z]+\d\d)\n/.exec(m.doble.ui.dichos.at(-1))[1];
  assert.equal(m.entrar(1, { clave }).ok, true);
  assert.equal(m.entrar(1).error, "clave");
  // Enlaces de la clase de esa fila.
  m.doble.direccion = "https://script.example/macros/s/INVENTADA-x9Z/exec";
  m.doble.ui.respuestas.push("https://ejemplo.github.io/la-lupa/");
  m.gs.llamar("menuEnlaces");
  assert.match(m.doble.ui.dichos.at(-1), /ENLACE DEL AULA[\s\S]*credencial=[\s\S]*ENLACE PARA FAMILIAS[\s\S]*…x9Z/);
  // Desbloquear toda la clase.
  m.gs.llamar("menuDesbloquearClase");
  assert.match(m.doble.ui.dichos.at(-1), /Desbloqueados los 4 usuarios/);
  // Copia.
  m.gs.llamar("menuCopiaDeAlumno");
  assert.ok(m.doble.hoja("Copia " + usuario));
  // Borrar: si el maestro dice que no, no se borra nada.
  m.doble.ui.respuestas.push("NO");
  m.gs.llamar("menuBorrarAlumno");
  assert.ok(m.tabla("Alumnos").some(f => f.usuario === usuario));
  m.gs.llamar("menuBorrarAlumno");
  assert.ok(!m.tabla("Alumnos").some(f => f.usuario === usuario));
  assert.match(m.doble.ui.dichos.at(-1), /Queda por hacer a mano:\n1\. /);
});

test("marcar la casilla «desbloquear» (también desde el móvil) quita el bloqueo sin pasar por el menú", () => {
  const m = conClase();
  for (let ronda = 0; ronda < 4; ronda++) { for (let i = 0; i < 5; i++) m.entrar(1, { clave: "mala" + ronda + i }); m.avanzar(16 * 60000); }
  assert.equal(m.entrar(1).error, "bloqueado");
  const alumnos = m.doble.hoja("Alumnos"), fila = m.tabla("Alumnos").findIndex(f => f.usuario === m.clase.tarjetas[0].usuario) + 2;
  alumnos.teclear(fila, alumnos.columnaDe("desbloquear"), "true");
  m.gs.llamar("onEdit", { range: { getSheet: () => alumnos } });
  assert.equal(alumnos.matriz()[fila - 1][alumnos.columnaDe("desbloquear") - 1], false, "el programa la desmarca");
  assert.equal(m.tabla("Accesos").find(f => f.usuario === m.clase.tarjetas[0].usuario).cerrado, "");
  assert.equal(m.entrar(1).ok, true);
  // Editar otra pestaña no hace nada, y un fallo aquí nunca molesta al maestro.
  m.gs.llamar("onEdit", { range: { getSheet: () => m.doble.hoja("Notas") } });
  m.gs.llamar("onEdit", undefined);
});

test("el resumen se actualiza solo con la función de cada noche", () => {
  const m = conClase();
  guardar(m, m.entrar(1).pase, [nota(), sesion()]);
  m.gs.llamar("resumenDeNoche");
  assert.equal(m.tabla("Resumen").length, 1);
});

test("si pasa la fecha de fin y el libro sigue existiendo, el menú lo recuerda al abrirlo", () => {
  const m = conClase();
  m.gs.llamar("onOpen");
  assert.equal(m.doble.ui.dichos.length, 0);
  m.avanzar(300 * 24 * 3600 * 1000);
  m.gs.llamar("onOpen");
  assert.match(m.doble.ui.dichos.at(-1), /ya ha pasado y el libro sigue existiendo/);
});

test("menú · Cerrar el curso, Cerrar todas las sesiones, Credencial nueva, Ritmo y Actualizar resumen", () => {
  const m = conClase();
  const a = m.entrar(1);
  m.doble.ui.respuestas.push("300");
  m.gs.llamar("menuRitmo");
  assert.equal(m.entrar(1).ritmo, 300);
  const credencial = m.credencial();
  m.gs.llamar("menuCredencialNueva");
  assert.notEqual(m.credencial(), credencial);
  m.gs.llamar("menuCerrarSesiones");
  assert.equal(guardar(m, a.pase, [nota()]).error, "pase");
  m.gs.llamar("menuActualizarResumen");
  assert.match(m.doble.ui.dichos.at(-1), /Resumen actualizado: 0 filas/);
  m.gs.llamar("menuCerrarCurso");
  assert.equal(m.pedir({ v: 3, accion: "hola" }).abierto, false);
  assert.match(m.doble.ui.dichos.at(-1), /borrar este libro entero/);
});

test("menú · con la hoja ocupada, la orden lo dice y no hace nada a medias", () => {
  const m = conClase();
  m.doble.cerrojos.programa.duenio = -1;
  m.doble.ui.respuestas.push("6A", "6", "3");
  m.gs.llamar("menuNuevaClase");
  assert.match(m.doble.ui.dichos.at(-1), /La hoja está ocupada/);
  assert.equal(m.tabla("Clases").length, 1);
});
