// Qué fila se escribe en qué pestaña, y qué pasa cuando ya existía, cuando es imposible o cuando hoy no cabe
// (diseño, apartados 2.6 a 2.10, 4.5 y 4.6). Cada prueba se pasa por el núcleo y por el archivo .gs.
import test from "node:test";
import assert from "node:assert/strict";
import { montar, MONTAJES, nota, destreza, sesion, evidencia, partida } from "./montaje.js";

// Entre dos envíos del mismo usuario tienen que pasar veinte segundos: las pruebas adelantan el reloj.
const guardar = (m, ...args) => { m.avanzar(21000); return m.guardar(...args); };
const motivos = r => r.rechazados.map(x => x.motivo);

for (const tipo of MONTAJES) {
  const prueba = (nombre, fn) => test(`[${tipo}] ${nombre}`, fn);
  const conDos = () => { const m = montar(tipo); m.conClase(); return { m, a: m.entrar(1), b: m.entrar(2) }; };

  prueba("dos alumnos mandan el mismo identificador en cada pestaña: dos filas, cada una del suyo", () => {
    const { m, a, b } = conDos();
    const paquete = () => [nota("ex-t0031", { codigo: "" }), destreza("tabla-7"), sesion("20270112-aaaa"), evidencia("ef-mismo-id"), partida("g-0001")];
    assert.equal(guardar(m, a.pase, paquete()).recibidos, 5);
    assert.equal(guardar(m, b.pase, paquete()).recibidos, 5);
    for (const pestana of ["Notas", "Destrezas", "Sesiones", "Evidencias", "Partidas"]) {
      assert.deepEqual(m.tabla(pestana).map(f => f.usuario).sort(), [a.usuario, b.usuario].sort(), pestana);
    }
  });

  prueba("repetir un envío no duplica nunca", () => {
    const { m, a } = conDos();
    const paquete = () => [nota(), destreza(), sesion(), evidencia(), partida()];
    for (let i = 0; i < 3; i++) assert.equal(guardar(m, a.pase, paquete()).recibidos, 5);
    for (const pestana of ["Notas", "Destrezas", "Sesiones", "Evidencias", "Partidas"]) assert.equal(m.tabla(pestana).length, 1, pestana);
    assert.equal(m.tabla("Avisos").length, 0);
  });

  prueba("el mismo elemento dos veces dentro de un envío: una sola fila", () => {
    const { m, a } = conDos();
    const r = guardar(m, a.pase, [nota(), nota(), sesion(), sesion("20270112-k3f9", { minutos: 40 }), evidencia(), evidencia(), destreza(), destreza("tilde-agudas", { nivel: 4 })]);
    assert.equal(r.recibidos, 8);
    assert.equal(m.tabla("Notas").length, 1);
    assert.equal(m.tabla("Evidencias").length, 1);
    assert.equal(m.tabla("Sesiones")[0].minutos, 40);
    assert.equal(m.tabla("Destrezas")[0].nivel, 4);
  });

  prueba("el usuario sale del permiso, no de lo que diga el envío", () => {
    const { m, a, b } = conDos();
    const tramposo = nota("r-trampa-01");
    tramposo.usuario = b.usuario; tramposo.datos.usuario = b.usuario; tramposo.datos.aula = "6A-zzzz"; tramposo.datos.donde = "aula";
    guardar(m, a.pase, [tramposo]);
    assert.equal(m.tabla("Notas")[0].usuario, a.usuario);
    assert.equal(m.tabla("Notas")[0].aula, m.clase.aula);
  });

  prueba("identificadores con nombres traicioneros (constructor, toString…) se guardan como cualquier otro", () => {
    const { m, a } = conDos();
    const raros = ["constructor", "toString", "valueOf", "hasOwnProperty", "isPrototypeOf"];
    for (let vez = 0; vez < 2; vez++) {
      const r = guardar(m, a.pase, raros.flatMap(id => [nota(id), sesion(id), evidencia(id), destreza(id)]));
      assert.equal(r.recibidos, 20);
      assert.deepEqual(r.rechazados, []);
    }
    for (const pestana of ["Notas", "Sesiones", "Evidencias", "Destrezas"]) assert.deepEqual(m.tabla(pestana).map(f => f.id || f.destreza), raros, pestana);
    assert.deepEqual(m.fallosInternos, []);
  });

  /* ── Notas ── */
  prueba("nota: la calcula el programa, nunca baja de 1 y los medios suben al calificar", () => {
    const { m, a } = conDos();
    const casos = [[9, 10, 9, "SB"], [0, 10, 1, "IN"], [1, 20, 1, "IN"], [9, 20, 4.5, "SU"], [11, 20, 5.5, "BI"], [13, 20, 6.5, "NT"], [17, 20, 8.5, "SB"], [2, 3, 6.7, "NT"], [20, 20, 10, "SB"], [4, 9, 4.4, "IN"]];
    const r = guardar(m, a.pase, casos.map(([aciertos, intentos], i) => nota("r-caso-" + i, { aciertos, intentos, nota: 10, calificacion: "SB" })));
    assert.equal(r.recibidos, casos.length);
    const filas = m.tabla("Notas");
    casos.forEach(([aciertos, intentos, esperada, calificacion], i) => {
      assert.equal(filas[i].nota, esperada, `${aciertos}/${intentos}`);
      assert.equal(filas[i].calificacion, calificacion, `${aciertos}/${intentos}`);
      assert.equal(typeof filas[i].nota, "number", "la nota se guarda como número");
    });
  });

  prueba("nota: una nota recibida no cambia; se cuenta el cambio, se avisa y solo se actualiza el sello", () => {
    const { m, a } = conDos();
    guardar(m, a.pase, [nota("r-fija", { aciertos: 5, intentos: 10 })]);
    guardar(m, a.pase, [nota("r-fija", { aciertos: 10, intentos: 10, titulo: "Otro título", sello: 4 })]);
    const [f] = m.filas("Notas");
    assert.equal(f.nota, 5);
    assert.equal(f.aciertos, 5);
    assert.equal(f.titulo, "El caso de la tilde perdida");
    assert.equal(f.cambios, 1);
    assert.equal(f.sello, 4);
    const avisos = m.filas("Avisos");
    assert.equal(avisos.length, 1);
    assert.equal(avisos[0].tipo, "cambio");
    assert.equal(avisos[0].usuario, a.usuario);
    assert.equal(avisos[0].veces, 1);
    guardar(m, a.pase, [nota("r-fija", { aciertos: 10, intentos: 10 })]);
    assert.equal(m.filas("Notas")[0].cambios, 2);
    assert.equal(m.filas("Avisos")[0].veces, 2, "si lo mismo pasa dos veces es una fila que dice 2");
    assert.equal(m.filas("Avisos").length, 1);
  });

  prueba("nota: sin criterio se guarda con el área del juego y el código vacío", () => {
    const { m } = conDos();
    const e = m.entrar(1, { juego: "multiplicopolis" });
    const r = guardar(m, e.pase, [nota("ex-t0031", { codigo: undefined, clase: "examen", titulo: "Tablas del 6 al 9", aciertos: 15, intentos: 20 })], { juego: "multiplicopolis" });
    assert.equal(r.recibidos, 1);
    const [f] = m.filas("Notas");
    assert.equal(f.codigo, "");
    assert.equal(f.criterio, "");
    assert.equal(f.area, "MAT");
    assert.equal(f.nota, 7.5);
    assert.equal(f.calificacion, "NT");
    assert.equal(f.tipo, "examen");
  });

  prueba("nota: un mismo resultado con dos criterios son dos filas", () => {
    const { m, a } = conDos();
    guardar(m, a.pase, [nota("r-dos-criterios", { codigo: "LCL.5.5.1" }), nota("r-dos-criterios", { codigo: "LCL.5.9.1" })]);
    assert.deepEqual(m.tabla("Notas").map(f => f.codigo), ["LCL.5.5.1", "LCL.5.9.1"]);
    assert.deepEqual(m.tabla("Notas").map(f => f.criterio), ["5.1.a", "9.1.a"]);
  });

  prueba("nota: lo imposible se rechaza con su motivo, se avisa y no se guarda", () => {
    const { m, a } = conDos();
    const malas = [
      [nota("r-mala-01", { aciertos: 11, intentos: 10 }), "numeros"],
      [nota("r-mala-02", { aciertos: -1, intentos: 10 }), "numeros"],
      [nota("r-mala-03", { aciertos: 1.5, intentos: 10 }), "numeros"],
      [nota("r-mala-04", { aciertos: 0, intentos: 0 }), "numeros"],
      [nota("r-mala-05", { aciertos: "9", intentos: 10 }), "numeros"],
      [nota("r-mala-06", { codigo: "LCL.5.99.1" }), "codigo"],
      [nota("r-mala-07", { codigo: "LCL.6.5.1" }), "codigo"],          // existe, pero es de 6.º y el alumno es de 5.º
      [nota("r-mala-08", { codigo: "LCL.5.5.1", area: "MAT" }), "codigo"],
      [nota("r-mala-09", { codigo: 7 }), "codigo"],
      [nota("r-mala-10", { area: "XXX", codigo: "" }), "area"],
      [nota("r-mala-11", { clase: "castigo" }), "clase"],
      [nota("r-mala-12", { titulo: "x".repeat(61) }), "titulo"],
      [nota("r-mala-13", { titulo: "dos\nlíneas" }), "titulo"],
      [nota("r-mala-14", { titulo: 7 }), "titulo"],
      [nota("r-mala-15", { sello: 5 }), "sello"],
      [nota("r-mala-16", { clase: "propuesta", nota: 9 }), "propuesta"],   // La Lupa no puede mandar una nota ya hecha
      [{ id: "abc", tipo: "nota", datos: {} }, "id"],
      [{ id: "r-con espacio", tipo: "nota", datos: {} }, "id"],
      [{ id: "=1+1", tipo: "nota", datos: {} }, "id"],
      [{ id: "r-mala-21", tipo: "nota" }, "forma"],
      ["no soy un elemento", "forma"],
    ];
    const r = guardar(m, a.pase, malas.map(x => x[0]));
    assert.equal(r.ok, true);
    assert.equal(r.recibidos, 0);
    assert.deepEqual(motivos(r), malas.map(x => x[1]));
    for (const x of r.rechazados) assert.ok(x.mensaje.length > 10, "cada rechazo trae una frase");
    assert.equal(m.tabla("Notas").length, 0);
    const [aviso] = m.filas("Avisos").filter(f => f.tipo === "rechazo");
    assert.equal(aviso.veces, malas.length);
    assert.match(aviso.detalle, /No se ha guardado/);
  });

  prueba("un tipo de elemento que el programa todavía no conoce no se pierde: vuelve aplazado y se avisa", () => {
    const { m, a } = conDos();
    const r = guardar(m, a.pase, [{ id: "ta-0001", tipo: "tarea-hecha", datos: { lo: "que sea" } }, nota()]);
    assert.equal(r.recibidos, 1);
    assert.deepEqual(r.rechazados, []);
    assert.deepEqual(r.aplazados.map(x => [x.id, x.tipo, x.motivo]), [["ta-0001", "tarea-hecha", "tipo"]]);
    assert.match(m.filas("Avisos")[0].detalle, /Hay que actualizar el programa de la hoja/);
  });

  prueba("un título o un nombre que empieza por =, +, -, @ o un apóstrofo no se guarda: fuera de la hoja podría volverse fórmula", () => {
    const { m, a } = conDos();
    // La defensa de la capa de Google (un apóstrofo delante) no viaja con los datos: si las notas se descargan o
    // pasan a otra herramienta, el texto volvería a empezar por «=». Por eso el programa no lo deja entrar.
    const malos = ["=1+1", "=HYPERLINK(\"http://ejemplo.invalid\",\"ver\")", "+34600000000", "-2+3", "@SUM(1)", "'=A1", "  =A1", "\uFF1DA1", "\uFF0B1"];
    const r = guardar(m, a.pase, malos.map((titulo, i) => nota("r-malo-" + i, { titulo })));
    assert.equal(r.recibidos, 0);
    assert.deepEqual(motivos(r), malos.map(() => "titulo"));
    assert.match(r.rechazados[0].mensaje, /empieza por un signo/);
    assert.equal(m.tabla("Notas").length, 0);
    const d = guardar(m, a.pase, [destreza("d-formula", { nombre: "=HYPERLINK(\"http://ejemplo.invalid\",\"ver\")" }), destreza("d-buena", { nombre: "Tabla del 7 (2 = dos)" })]);
    assert.deepEqual(d.rechazados.map(x => [x.id, x.motivo]), [["d-formula", "titulo"]]);
    assert.deepEqual(m.tabla("Destrezas").map(f => f.nombre), ["Tabla del 7 (2 = dos)"]);
    // Lo que no empieza por un signo se guarda tal cual, como texto.
    const titulos = ["007", "5-11", "2027-01-12", "true", "Sumas: 3 + 4 = 7", "a@b", "¿-5 o +5?"];
    assert.equal(guardar(m, a.pase, titulos.map((titulo, i) => nota("r-titulo-" + i, { titulo }))).recibidos, titulos.length);
    assert.deepEqual(m.tabla("Notas").map(f => f.titulo), titulos);
    for (const f of m.tabla("Notas")) assert.equal(typeof f.titulo, "string");
    if (tipo === "gs") assert.deepEqual(m.doble.hoja("Notas").formulas(), []);
  });

  prueba("un título con un carácter invisible no se guarda: escondería un «=» que otra herramienta puede destapar", () => {
    const { m, a } = conDos();
    // Espacio de anchura cero, marca de orden de bytes, guion blando, marcas de dirección y unión de palabras.
    const invisibles = ["\u200b", "\ufeff", "\u00ad", "\u200e", "\u200f", "\u2060", "\u202e", "\u200d"];
    const malos = invisibles.map(c => c + "=1+1").concat(["Tabla\u200b del 7", "=\u200b1+1"]);
    const r = guardar(m, a.pase, malos.map((titulo, i) => nota("r-invisible-" + i, { titulo })));
    assert.equal(r.recibidos, 0);
    assert.deepEqual(motivos(r), malos.map(() => "titulo"));
    assert.match(r.rechazados[0].mensaje, /carácter invisible/);
    const d = guardar(m, a.pase, [destreza("d-invisible", { nombre: "\u200b=1+1" })]);
    assert.deepEqual(d.rechazados.map(x => [x.id, x.motivo]), [["d-invisible", "titulo"]]);
    assert.equal(m.tabla("Notas").length + m.tabla("Destrezas").length, 0);
  });

  prueba("evidencia: «lugar», «actividad» y «evento» tienen que ser textos; una lista o un número no llegan a la celda", () => {
    const { m, a } = conDos();
    const r = guardar(m, a.pase, [
      evidencia("e-lista", { lugar: ["pista"] }), evidencia("e-lista-doble", { actividad: [["relevos"]] }), evidencia("e-numero", { evento: 123 }),
      evidencia("e-si", { lugar: true }), evidencia("e-objeto", { lugar: { toString: "pista" } }), evidencia("e-buena"),
    ]);
    assert.equal(r.recibidos, 1);
    assert.deepEqual(r.rechazados.map(x => [x.id, x.motivo]), [["e-lista", "forma"], ["e-lista-doble", "forma"], ["e-numero", "forma"], ["e-si", "forma"], ["e-objeto", "forma"]]);
    const filas = m.tabla("Evidencias");
    assert.deepEqual(filas.map(f => f.id), ["e-buena"]);
    for (const campo of ["lugar", "actividad", "evento"]) assert.equal(typeof filas[0][campo], "string");
  });

  prueba("evidencia: un reenvío no duplica aunque entre medias hayan entrado miles de filas de otros", () => {
    const m = montar(tipo);
    m.conClase({ alumnos: 12 });
    const a = m.entrar(1);
    assert.equal(guardar(m, a.pase, [evidencia("e-primera")], { juego: "pabellon" }).recibidos, 1);
    // Once compañeros mandan 200 evidencias cada uno: 2.200 filas ajenas por medio.
    for (let n = 2; n <= 12; n++) {
      const e = m.entrar(n);
      for (let lote = 0; lote < 5; lote++) {
        assert.equal(guardar(m, e.pase, Array.from({ length: 40 }, (_, i) => evidencia("e-" + n + "-" + lote + "-" + i)), { juego: "pabellon" }).recibidos, 40);
      }
    }
    assert.equal(m.tabla("Evidencias").length, 2201);
    // La tableta de A, que se quedó sin red, reenvía la suya con el resguardo: ya estaba.
    assert.equal(guardar(m, a.resguardo, [evidencia("e-primera")], { juego: "pabellon", resguardo: true }).recibidos, 1);
    assert.equal(m.tabla("Evidencias").filter(f => f.id === "e-primera").length, 1, "la misma evidencia no se escribe dos veces");
    // Y tres semanas después, lo mismo (el resguardo dura cinco).
    m.avanzar(21 * 86400000);
    assert.equal(guardar(m, a.resguardo, [evidencia("e-primera"), evidencia("e-nueva")], { juego: "pabellon", resguardo: true }).recibidos, 2);
    assert.equal(m.tabla("Evidencias").filter(f => f.usuario === a.usuario).length, 2);
    // Y si el dispositivo la tuvo pendiente más de cinco semanas (el alumno vuelve a entrar y sube con su fecha
    // vieja, que el programa cambia por la de llegada), se busca en la pestaña entera: tampoco se escribe otra vez.
    m.avanzar(16 * 86400000);
    const tarde = m.entrar(1);
    assert.equal(guardar(m, tarde.pase, [{ ...evidencia("e-primera"), cuando: "2027-01-12T08:00:21Z" }], { juego: "pabellon" }).recibidos, 1);
    assert.equal(m.tabla("Evidencias").filter(f => f.id === "e-primera").length, 1, "37 días después sigue habiendo una sola fila");
    m.avanzar(-16 * 86400000);
    // El tope del día también se cuenta bien con filas ajenas por medio.
    const b = m.entrar(2);
    m.avanzar(-21 * 86400000);
    const sobra = guardar(m, b.pase, [evidencia("e-una-de-mas")], { juego: "pabellon" });
    assert.deepEqual(sobra.aplazados.map(x => x.motivo), ["tope"]);
  });

  prueba("destreza con «mas»: la hoja suma lo hecho en cada sitio, llegue en el orden que llegue, y un reenvío no cuenta dos veces", () => {
    const { m, a } = conDos();
    const sumar = (id, aciertos, intentos, extra = {}) => destreza("tilde-llanas", { nivel: 1, estado: "aprendiendo", auto: true, aciertos, intentos, mas: [{ id, aciertos, intentos }], ...extra });
    const enHoja = () => { const f = m.tabla("Destrezas").find(x => x.destreza === "tilde-llanas"); return [f.aciertos, f.intentos, f.estado, f.nivel]; };
    // En clase: 5 de 10.
    assert.equal(guardar(m, a.pase, [sumar("aula01", 5, 10)]).recibidos, 1);
    assert.deepEqual(enHoja(), [5, 10, "aprendiendo", 1]);
    // En casa, esa tarde: 9 de 10 más. El dispositivo de casa cree que el total es 14 de 20.
    assert.equal(guardar(m, a.pase, [sumar("casa01", 9, 10, { aciertos: 14, intentos: 20 })], { enCasa: true }).recibidos, 1);
    assert.deepEqual(enHoja(), [14, 20, "le-sale", 2]);
    // Al día siguiente sube, con el resguardo, lo que había quedado pendiente en el ordenador del aula: el mismo
    // añadido de ayer (que ya estaba contado) y otro de 2 de 5 que no llegó a subir. Su «total» es viejo: 7 de 15.
    m.avanzar(20 * 3600000);
    const tarde = destreza("tilde-llanas", { nivel: 1, estado: "aprendiendo", auto: true, aciertos: 7, intentos: 15, mas: [{ id: "aula01", aciertos: 5, intentos: 10 }, { id: "aula02", aciertos: 2, intentos: 5 }] });
    assert.equal(guardar(m, a.resguardo, [tarde], { resguardo: true }).recibidos, 1);
    assert.deepEqual(enHoja(), [16, 25, "aprendiendo", 1], "5 + 9 + 2 de 10 + 10 + 5: lo de casa no se ha borrado y lo de ayer no se ha contado dos veces");
    // Repetir el mismo envío no cambia nada.
    assert.equal(guardar(m, a.resguardo, [tarde], { resguardo: true }).recibidos, 1);
    assert.deepEqual(enHoja(), [16, 25, "aprendiendo", 1]);
    // La hoja recuerda cada añadido con su día, y con esos días cuenta los días de práctica: dos, no cuatro envíos.
    assert.equal(m.tabla("Destrezas").find(x => x.destreza === "tilde-llanas").sumados, "aula01@270112 casa01@270112 aula02@270113");
    assert.equal(m.tabla("Destrezas").find(x => x.destreza === "tilde-llanas").dias, 2);
    assert.equal(m.tabla("Destrezas").find(x => x.destreza === "tilde-llanas").ultimo_dia, "2027-01-13");
    // Sin «mas» (el juego manda sus totales), la fila se sustituye como siempre.
    const otraVez = m.entrar(1);
    assert.deepEqual(otraVez.destrezas.map(d => [d.destreza, d.aciertos, d.intentos]), [["tilde-llanas", 16, 25]], "al entrar, el juego recibe los totales de la hoja");
    assert.equal(guardar(m, otraVez.pase, [destreza("tilde-llanas", { nivel: 3, estado: "dominada", aciertos: 40, intentos: 41 })]).recibidos, 1);
    assert.deepEqual(enHoja(), [40, 41, "dominada", 3]);
    // Un «mas» mal formado se rechaza.
    const malos = guardar(m, otraVez.pase, [
      destreza("d-mala-1", { mas: [{ id: "x1", aciertos: 3, intentos: 2 }] }), destreza("d-mala-2", { mas: "5" }),
      destreza("d-mala-3", { mas: [] }), destreza("d-mala-4", { mas: [{ id: "=1+1", aciertos: 1, intentos: 1 }] }),
      destreza("d-mala-5", { mas: Array.from({ length: 41 }, (_, i) => ({ id: "t" + i, aciertos: 1, intentos: 1 })) }),
    ]);
    assert.deepEqual(motivos(malos), ["numeros", "numeros", "numeros", "numeros", "numeros"]);
  });

  prueba("nota propuesta: solo de Matemópolis, entera, una por criterio y trimestre, y se sustituye", () => {
    const m = montar(tipo);
    m.conClase({ curso: 3, grupo: "3A", propuestas: "matemopolis" });
    const e = m.entrar(1, { juego: "matemopolis" });
    const propuesta = (trimestre, valor) => ({ id: "propuesta-MAT.3.1.2-t" + trimestre, tipo: "nota", datos: { codigo: "MAT.3.1.2", clase: "propuesta", nota: valor, titulo: "Nota del trimestre" } });
    assert.equal(guardar(m, e.pase, [propuesta(1, 5), propuesta(2, 6)], { juego: "matemopolis" }).recibidos, 2);
    assert.equal(guardar(m, e.pase, [propuesta(2, 8)], { juego: "matemopolis" }).recibidos, 1);
    const filas = m.filas("Notas");
    assert.equal(filas.length, 2, "la del segundo trimestre no pisa la del primero");
    assert.deepEqual(filas.map(f => [f.id, f.nota, f.calificacion, f.tipo, f.cambios]), [["propuesta-MAT.3.1.2-t1", 5, "SU", "propuesta", 0], ["propuesta-MAT.3.1.2-t2", 8, "NT", "propuesta", 0]]);
    // «Sin nota»: la fila se queda con la nota vacía.
    guardar(m, e.pase, [propuesta(2, null)], { juego: "matemopolis" });
    assert.equal(m.filas("Notas")[1].nota, "");
    assert.equal(m.filas("Notas")[1].calificacion, "");
    // Formas que no valen.
    const r = guardar(m, e.pase, [
      { id: "propuesta-MAT.3.1.2-t4", tipo: "nota", datos: { codigo: "MAT.3.1.2", clase: "propuesta", nota: 7 } },
      { id: "propuesta-MAT.3.1.1-t1", tipo: "nota", datos: { codigo: "MAT.3.1.2", clase: "propuesta", nota: 7 } },
      { id: "propuesta-MAT.3.1.2-t1", tipo: "nota", datos: { codigo: "MAT.3.1.2", clase: "propuesta", nota: 7.5 } },
      { id: "propuesta-MAT.3.1.2-t1", tipo: "nota", datos: { codigo: "MAT.3.1.2", clase: "propuesta", nota: 11 } },
      { id: "propuesta-sin-codigo-t1", tipo: "nota", datos: { clase: "propuesta", nota: 7 } },
    ], { juego: "matemopolis" });
    assert.deepEqual(motivos(r), ["propuesta", "propuesta", "propuesta", "propuesta", "propuesta"]);
  });

  prueba("nota propuesta: solo de criterios del área del juego, y una más vieja que llega tarde no pisa a la nueva", () => {
    const m = montar(tipo);
    m.conClase({ curso: 3, grupo: "3A", propuestas: "matemopolis" });
    const e = m.entrar(1, { juego: "matemopolis" });
    const propuesta = (codigo, trimestre, valor, cuando) => ({ id: "propuesta-" + codigo + "-t" + trimestre, tipo: "nota", ...(cuando ? { cuando } : {}), datos: { codigo, clase: "propuesta", nota: valor } });
    // Matemópolis no pone nota de Lengua ni de Educación Física, aunque el criterio exista en 3.º.
    const r = guardar(m, e.pase, [propuesta("LCL.3.5.1", 2, 10), propuesta("EFI.3.1.1", 2, 10), propuesta("MAT.3.2.1", 2, 8)], { juego: "matemopolis" });
    assert.deepEqual(r.rechazados.map(x => [x.id, x.motivo]), [["propuesta-LCL.3.5.1-t2", "propuesta"], ["propuesta-EFI.3.1.1-t2", "propuesta"]]);
    assert.equal(r.recibidos, 1);
    // Hoy el juego ha guardado un 8. Después sube, con el resguardo, lo que quedó pendiente hace siete días en otro
    // ordenador: un 4. Se da por recibido, pero la fila se queda con el 8 de hoy.
    const vieja = guardar(m, e.resguardo, [propuesta("MAT.3.2.1", 2, 4, "2027-01-05T10:00:00Z")], { juego: "matemopolis", resguardo: true });
    assert.deepEqual([vieja.recibidos, vieja.rechazados], [1, []]);
    assert.deepEqual(m.filas("Notas").map(f => [f.id, f.nota, f.fecha]), [["propuesta-MAT.3.2.1-t2", 8, "2027-01-12"]]);
    // Una de hoy, o de mañana, sí la sustituye.
    guardar(m, e.pase, [propuesta("MAT.3.2.1", 2, 9)], { juego: "matemopolis" });
    assert.equal(m.filas("Notas")[0].nota, 9);
  });

  prueba("nota propuesta del trimestre anterior: no entra si su fila del Resumen ya está pasada a Séneca", () => {
    const m = montar(tipo);
    m.conClase({ propuestas: "matemopolis" });   // 12 de enero: segundo trimestre, y último día de gracia del primero
    const e = m.entrar(1, { juego: "matemopolis" });
    const propuesta = (trimestre, valor) => ({ id: "propuesta-MAT.5.1.1-t" + trimestre, tipo: "nota", datos: { codigo: "MAT.5.1.1", clase: "propuesta", nota: valor } });
    guardar(m, e.pase, [sesion("20261210-aaaa", { dia: "2026-12-10" }), propuesta(1, 6)], { juego: "matemopolis" });
    m.maestro("actualizarResumen", undefined);
    const fila = m.tabla("Resumen").findIndex(f => f.trimestre === 1) + 1;
    assert.equal(m.filas("Resumen")[fila - 1].nota, 6);
    // Mientras el maestro no la marque, el juego puede corregirla durante los días de gracia.
    assert.equal(guardar(m, e.pase, [propuesta(1, 7)], { juego: "matemopolis" }).recibidos, 1);
    m.teclear("Resumen", fila, "copiada", "sí");
    const r = guardar(m, e.pase, [propuesta(1, 10), propuesta(2, 5)], { juego: "matemopolis" });
    assert.deepEqual(r.rechazados.map(x => [x.id, x.motivo]), [["propuesta-MAT.5.1.1-t1", "copiada"]]);
    assert.match(r.rechazados[0].mensaje, /ya está marcada como pasada a Séneca/);
    assert.equal(r.recibidos, 1, "la del trimestre de ahora entra");
    assert.equal(m.filas("Notas").find(f => f.id === "propuesta-MAT.5.1.1-t1").nota, 7);
  });

  prueba("nota propuesta: solo en las clases donde el maestro lo ha dicho, y solo del trimestre de ahora", () => {
    const propuesta = (codigo, trimestre, valor) => ({ id: "propuesta-" + codigo + "-t" + trimestre, tipo: "nota", datos: { codigo, clase: "propuesta", nota: valor, titulo: "Nota del trimestre" } });
    // Una clase corriente: la columna «propuestas» está vacía y no se admite ninguna nota ya calculada. Así, quien
    // ha entrado por La Lupa no puede guardar «como Matemópolis» un 10 que tape todas sus notas.
    const m = montar(tipo);
    m.conClase();
    const a = m.entrar(1);
    const r = guardar(m, a.pase, [propuesta("MAT.5.1.1", 2, 10)], { juego: "matemopolis" });
    assert.deepEqual(motivos(r), ["propuesta"]);
    assert.match(r.rechazados[0].mensaje, /En esta clase ese juego no puede mandar una nota ya calculada/);
    assert.equal(m.tabla("Notas").length, 0);
    assert.equal(m.filas("Avisos").filter(f => f.tipo === "rechazo").length, 1);
    // Con el juego apuntado en la clase, entra la del trimestre de ahora; la de un trimestre que no ha empezado, no.
    // (Hoy es 12 de enero: segundo trimestre. El primero acabó el 22 de diciembre, hace 21 días: último día de gracia.)
    const m2 = montar(tipo);
    m2.conClase({ propuestas: "Matemopolis, lalupa" });   // escrito a mano; «lalupa» no es un juego que pueda proponer: se ignora
    const b = m2.entrar(1);
    const r2 = guardar(m2, b.pase, [propuesta("MAT.5.1.1", 2, 7), propuesta("MAT.5.1.1", 3, 10), propuesta("MAT.5.1.1", 1, 6)], { juego: "matemopolis" });
    assert.equal(r2.recibidos, 2);
    assert.deepEqual(r2.rechazados.map(x => [x.id, x.motivo]), [["propuesta-MAT.5.1.1-t3", "trimestre"]]);
    assert.deepEqual(motivos(guardar(m2, b.pase, [propuesta("LCL.5.5.1", 2, 10)], { juego: "lalupa" })), ["propuesta"]);
    // Al día siguiente ya han pasado los días de gracia: la del primer trimestre no se puede cambiar.
    m2.avanzar(24 * 3600000);
    const c = m2.entrar(1);
    assert.deepEqual(motivos(guardar(m2, c.pase, [propuesta("MAT.5.1.1", 1, 10)], { juego: "matemopolis" })), ["trimestre"]);
    assert.equal(m2.filas("Notas").find(f => f.id === "propuesta-MAT.5.1.1-t1").nota, 6);
    // Sin las fechas de los trimestres en «Clases», el programa no sabe en qué trimestre está: no admite ninguna.
    const m3 = montar(tipo);
    m3.conClase({ propuestas: "matemopolis" });
    m3.teclear("Clases", 1, "t1_hasta", "");
    m3.perderMemoria();
    assert.deepEqual(motivos(guardar(m3, m3.entrar(1).pase, [propuesta("MAT.5.1.1", 2, 7)], { juego: "matemopolis" })), ["trimestre"]);
  });

  prueba("nota de un perfil antiguo: va marcada «antes», con la fecha del día en que sube", () => {
    const { m, a } = conDos();
    guardar(m, a.pase, [{ ...nota("r-de-antes", { antes: true }), cuando: "2027-01-05T10:00:00Z" }]);
    const [f] = m.filas("Notas");
    assert.equal(f.donde, "antes");
    assert.equal(f.fecha, "2027-01-12");
  });

  /* ── Destrezas ── */
  prueba("destreza: la fila se sustituye entera (puede empeorar) y el nivel del maestro es el que reciben los juegos", () => {
    const { m, a } = conDos();
    guardar(m, a.pase, [destreza("tabla-7", { nivel: 3, estado: "dominada", aciertos: 50, intentos: 60, dias: 7 })]);
    guardar(m, a.pase, [destreza("tabla-7", { nivel: 1, estado: "por-repasar", aciertos: 51, intentos: 70, dias: 8, nombre: "Tabla del 7" })]);
    const [f] = m.filas("Destrezas");
    // Los días de práctica los cuenta la hoja con sus fechas, no el número que mande el dispositivo: dos guardados el mismo día son un día.
    assert.deepEqual([f.nivel, f.estado, f.aciertos, f.intentos, f.dias, f.nombre], [1, "por-repasar", 51, 70, 1, "Tabla del 7"]);
    assert.equal(m.tabla("Destrezas").length, 1);
    m.teclear("Destrezas", 1, "nivel_maestro", 2);
    m.avanzar(60000);
    const otraVez = m.entrar(1);
    assert.equal(otraVez.destrezas[0].nivel, 2);
    // Y el programa no toca la columna del maestro al volver a guardar.
    guardar(m, otraVez.pase, [destreza("tabla-7", { nivel: 4 })]);
    assert.equal(m.filas("Destrezas")[0].nivel_maestro, 2);
    assert.equal(m.filas("Destrezas")[0].nivel, 4);
  });

  prueba("destreza: lo imposible se rechaza", () => {
    const { m, a } = conDos();
    const r = guardar(m, a.pase, [
      destreza("d-mala-1", { aciertos: 5, intentos: 4 }), destreza("d-mala-2", { nivel: 5 }), destreza("d-mala-3", { nivel: -1 }),
      destreza("d-mala-4", { aciertos: -3 }), destreza("d-mala-5", { estado: "regular" }), destreza("d-mala-6", { area: "REL" }),
      destreza("d-mala-7", { nombre: "x".repeat(61) }), destreza("d-mala-8", { destreza: "con espacio" }),
    ]);
    assert.deepEqual(motivos(r), ["numeros", "numeros", "numeros", "numeros", "estado", "area", "titulo", "id"]);
    assert.equal(m.tabla("Destrezas").length, 0);
  });

  prueba("destreza: como mucho 300 por alumno y juego", () => {
    const { m, a } = conDos();
    for (let lote = 0; lote < 8; lote++) guardar(m, a.pase, Array.from({ length: 40 }, (_, i) => destreza("d-" + lote + "-" + String(i).padStart(2, "0"))));
    assert.equal(m.tabla("Destrezas").length, 300);
    const r = guardar(m, a.pase, [destreza("d-una-mas-fuera"), destreza("d-0-00", { nivel: 0 })]);
    assert.deepEqual(motivos(r), ["demasiadas"]);
    assert.equal(r.recibidos, 1, "las que ya existían se siguen actualizando");
    assert.equal(m.tabla("Destrezas").length, 300);
  });

  /* ── Sesiones ── */
  prueba("sesión: los contadores solo crecen, aunque los envíos lleguen desordenados", () => {
    const { m, a } = conDos();
    guardar(m, a.pase, [sesion("20270112-k3f9", { minutos: 31, actividades: 3, respuestas: 42, aciertos: 35 })]);
    guardar(m, a.pase, [sesion("20270112-k3f9", { minutos: 12, actividades: 1, respuestas: 50, aciertos: 20 })]);
    const [f] = m.filas("Sesiones");
    assert.deepEqual([f.minutos, f.actividades, f.respuestas, f.aciertos], [31, 3, 50, 35]);
    assert.equal(m.tabla("Sesiones").length, 1);
  });

  prueba("sesión: lo imposible se rechaza, y un día futuro o muy antiguo se cambia por hoy", () => {
    const { m, a } = conDos();
    const r = guardar(m, a.pase, [
      sesion("s-mala-01", { dia: "ayer" }), sesion("s-mala-02", { dia: "2027-02-30" }), sesion("s-mala-03", { minutos: -5 }),
      sesion("s-mala-04", { respuestas: 3, aciertos: 4 }), sesion("s-mala-05", { minutos: 2000 }),
      sesion("s-futura-1", { dia: "2027-06-01" }), sesion("s-antigua", { dia: "2020-01-01" }), sesion("s-de-ayer", { dia: "2027-01-11" }),
    ]);
    assert.deepEqual(motivos(r), ["dia", "dia", "numeros", "numeros", "numeros"]);
    assert.deepEqual(m.tabla("Sesiones").map(f => [f.id, f.fecha]), [["s-futura-1", "2027-01-12"], ["s-antigua", "2027-01-12"], ["s-de-ayer", "2027-01-11"]]);
    const aviso = m.filas("Avisos").find(f => f.tipo === "fecha");
    assert.equal(aviso.veces, 2);
  });

  /* ── Evidencias ── */
  prueba("evidencia: solo números, sí o no e identificadores cortos; no cabe una frase", () => {
    const { m, a } = conDos();
    const r = guardar(m, a.pase, [
      evidencia("ev-buena-01", { datos: { reto: "equilibrio", sentada: true, puntos: 7.5 } }),
      evidencia("ev-mala-01", { datos: { comentario: "Hoy Lucía se ha portado regular" } }),
      evidencia("ev-mala-02", { datos: { anidado: { a: 1 } } }),
      evidencia("ev-mala-03", { datos: { lista: [1, 2] } }),
      evidencia("ev-mala-04", { datos: Object.fromEntries(Array.from({ length: 20 }, (_, i) => ["clave-larga-numero-" + i, "x".repeat(30)])) }),
      evidencia("ev-mala-05", { lugar: "el patio" }),
      evidencia("ev-mala-06", { evento: "" }),
      evidencia("ev-mala-07", { datos: { "con espacio": 1 } }),
      evidencia("ev-mala-08", { datos: "texto" }),
    ]);
    assert.equal(r.recibidos, 1);
    assert.deepEqual(motivos(r), ["datos", "datos", "datos", "datos", "forma", "forma", "datos", "datos"]);
    assert.deepEqual(m.tabla("Evidencias").map(f => f.datos), ['{"reto":"equilibrio","sentada":true,"puntos":7.5}']);
  });

  prueba("evidencia: ya estaba, no se hace nada (ni se actualiza)", () => {
    const { m, a } = conDos();
    guardar(m, a.pase, [evidencia("ev-una", { datos: { puntos: 1 } })]);
    guardar(m, a.pase, [evidencia("ev-una", { datos: { puntos: 99 } })]);
    assert.deepEqual(m.tabla("Evidencias").map(f => f.datos), ['{"puntos":1}']);
  });

  /* ── Partidas ── */
  prueba("partida: reenvío, continuación y conflicto de verdad", () => {
    const { m, a } = conDos();
    assert.equal(guardar(m, a.pase, [partida("g-0001", { avance: 1, datos: { paso: 1 } })]).recibidos, 1);
    // El mismo guardado otra vez: recibido, sin escribir.
    const antes = m.contar().escrituras;
    assert.equal(guardar(m, a.pase, [partida("g-0001", { avance: 1, datos: { paso: 1 } })]).recibidos, 1);
    assert.equal(m.contar().escrituras, antes);
    // Uno que se apoya en el que hay: se guarda.
    assert.equal(guardar(m, a.pase, [partida("g-0002", { sobre: ["g-0001"], avance: 2, datos: { paso: 2 } })]).recibidos, 1);
    assert.equal(m.filas("Partidas")[0].guardado, "g-0002");
    // Otro dispositivo, que partía de g-0001 y no sabe nada de g-0002: conflicto, y vuelve la partida de la hoja.
    const r = guardar(m, a.pase, [partida("g-otro-9", { sobre: ["g-0001"], avance: 9, datos: { paso: "otro" } })]);
    assert.equal(r.ok, true);
    assert.equal(r.recibidos, 0);
    assert.deepEqual(r.conflictos, [{ id: "g-otro-9", hueco: "principal", guardado: "g-0002", avance: 2, actualizado: "2027-01-12T08:01:03Z".replace(":03Z", ":00Z"), datos: { paso: 2 } }]);
    assert.equal(m.filas("Partidas")[0].guardado, "g-0002", "la hoja no cambia");
    // Después de juntar, el juego reenvía apoyándose en lo que hay en la hoja.
    assert.equal(guardar(m, a.pase, [partida("g-junta", { sobre: ["g-0002", "g-otro-9"], avance: 9, datos: { paso: "junto" } })]).recibidos, 1);
    assert.equal(m.tabla("Partidas").length, 1);
  });

  prueba("partida: después de un conflicto, la partida ya juntada puede volver a los tres segundos (y solo ella se libra de los veinte)", () => {
    const { m, a } = conDos();
    assert.equal(guardar(m, a.pase, [partida("g-0001", { datos: { paso: 1 } })]).recibidos, 1);
    assert.equal(guardar(m, a.pase, [partida("g-0002", { sobre: ["g-0001"], avance: 2, datos: { paso: 2 } })]).recibidos, 1);
    const choque = guardar(m, a.pase, [partida("g-otro-9", { sobre: ["g-0001"], avance: 3, datos: { paso: 9 } })]);
    assert.equal(choque.conflictos.length, 1);
    // A los dos segundos todavía es pronto; a los tres y medio, entra.
    m.avanzar(2000);
    const pronto = m.guardar(a.pase, [partida("g-junta-1", { sobre: ["g-0002"], avance: 3, datos: { paso: 9, juntada: true } })]);
    assert.deepEqual([pronto.error, pronto.espera], ["despacio", 1]);
    m.avanzar(1500);
    assert.equal(m.guardar(a.pase, [partida("g-junta-1", { sobre: ["g-0002"], avance: 3, datos: { paso: 9, juntada: true } })]).recibidos, 1);
    assert.equal(m.tabla("Partidas")[0].guardado, "g-junta-1");
    // Un guardado corriente vuelve a exigir sus veinte segundos.
    m.avanzar(4000);
    assert.equal(m.guardar(a.pase, [nota("r-pronto")]).error, "despacio");
  });

  prueba("partida: una respuesta perdida y un reenvío no dan un conflicto falso", () => {
    const { m, a } = conDos();
    guardar(m, a.pase, [partida("g-0001")]);                                       // confirmado al dispositivo
    guardar(m, a.pase, [partida("g-0002", { sobre: ["g-0001"], avance: 39 })]);    // llega a la hoja, pero el niño cierra y nadie lee la respuesta
    // Al día siguiente, el dispositivo cree que lo último confirmado es g-0001 y que g-0002 quedó sin confirmar.
    m.avanzar(24 * 3600 * 1000);
    const manana = m.entrar(1);
    const r = guardar(m, manana.pase, [partida("g-0003", { sobre: ["g-0001", "g-0002"], avance: 40 })]);
    assert.equal(r.recibidos, 1);
    assert.deepEqual(r.conflictos, []);
    assert.equal(m.filas("Partidas")[0].guardado, "g-0003");
  });

  prueba("partida en conflicto con resguardo: se guarda «en espera», no vuelve al dispositivo y el alumno la recibe al entrar en cualquier sitio", () => {
    const { m, a } = conDos();
    guardar(m, a.pase, [partida("g-0001"), destreza("tabla-7", { nivel: 1 })]);
    // Lo que quedó sin subir en otro ordenador sube solo, sin el alumno delante, y no continúa la partida de la hoja.
    const sumar = destreza("tabla-7", { nivel: 1, mas: [{ id: "t1", aciertos: 4, intentos: 5 }] });
    const r = guardar(m, a.resguardo, [partida("g-otro-9", { sobre: ["g-nunca"], avance: 12, datos: { paso: "otro" } }), sumar, sesion()], { resguardo: true });
    assert.equal(r.ok, true);
    assert.deepEqual([r.conflictos, r.aplazados, r.rechazados], [[], [], []]);
    assert.equal(r.recibidos, 3, "la partida queda guardada aparte, y sus destrezas y su sesión entran");
    assert.ok(!JSON.stringify(r).includes("casos"), "con resguardo no se lee nada de la hoja");
    assert.deepEqual(m.filas("Partidas").map(f => [f.hueco, f.guardado, f.avance]), [["principal", "g-0001", 38], ["espera-principal", "g-otro-9", 12]]);
    // Repetir el envío no añade otra fila, y el mismo dispositivo puede seguir guardando sobre la suya.
    assert.equal(guardar(m, a.resguardo, [partida("g-otro-9", { sobre: ["g-nunca"], avance: 12, datos: { paso: "otro" } })], { resguardo: true }).recibidos, 1);
    assert.equal(guardar(m, a.resguardo, [partida("g-otro-10", { sobre: ["g-otro-9"], avance: 13, datos: { paso: "otro más" } })], { resguardo: true }).recibidos, 1);
    assert.deepEqual(m.filas("Partidas").map(f => [f.hueco, f.guardado, f.avance]), [["principal", "g-0001", 38], ["espera-principal", "g-otro-10", 13]]);
    // El alumno entra (da igual dónde): recibe la partida normal y, aparte, la que esperaba.
    m.avanzar(60000);
    const e = m.entrar(1);
    assert.deepEqual(e.partidas.map(p => [p.hueco, p.guardado]), [["principal", "g-0001"]]);
    assert.deepEqual(e.en_espera.map(p => [p.hueco, p.guardado, p.avance, p.datos]), [["principal", "g-otro-10", 13, { paso: "otro más" }]]);
    // Su juego las junta y guarda la juntada diciendo en cuáles se apoya: la fila en espera desaparece.
    assert.equal(guardar(m, e.pase, [partida("g-junta-1", { sobre: ["g-0001", "g-otro-10"], avance: 40, datos: { casos: [1, 2, 3], paso: "otro más" } })]).recibidos, 1);
    assert.deepEqual(m.filas("Partidas").map(f => [f.hueco, f.guardado, f.avance]), [["principal", "g-junta-1", 40]]);
    assert.deepEqual(m.entrar(1).en_espera, []);
    // Caben tres partidas en espera por hueco; la cuarta se queda en su dispositivo, como antes.
    const cuarta = [1, 2, 3, 4].map(i => guardar(m, a.resguardo, [partida("g-suelta-" + i, { sobre: ["g-nada-" + i] })], { resguardo: true }));
    assert.deepEqual(cuarta.map(x => [x.recibidos, x.aplazados.map(y => y.motivo)]), [[1, []], [1, []], [1, []], [0, ["conflicto"]]]);
    // Las partidas en espera no cuentan como huecos del alumno, y otro alumno no las recibe.
    assert.deepEqual(m.entrar(2).en_espera, []);
    // Con pase, el conflicto devuelve la partida de la hoja y las destrezas esperan a que entre la juntada.
    const conPase = guardar(m, a.pase, [partida("g-otro-99", { sobre: ["g-nunca"] }), destreza("tabla-7", { nivel: 4 })]);
    assert.equal(conPase.conflictos.length, 1);
    assert.equal(conPase.conflictos[0].guardado, "g-junta-1");
    assert.deepEqual(conPase.aplazados.map(x => x.motivo), ["partida"]);
  });

  prueba("con resguardo, una destreza solo puede sumar: un total que sustituya espera al alumno", () => {
    const { m, a } = conDos();
    guardar(m, a.pase, [destreza("tabla-7", { nivel: 3, estado: "dominada", aciertos: 58, intentos: 61 })]);
    // Quien haya copiado el resguardo de un compañero no puede dejarle la destreza a cero.
    const r = guardar(m, a.resguardo, [destreza("tabla-7", { nivel: 0, estado: "sin-datos", aciertos: 0, intentos: 0 })], { resguardo: true, enCasa: true });
    assert.deepEqual([r.recibidos, r.rechazados, r.aplazados.map(x => [x.id, x.tipo, x.motivo])], [0, [], [["tabla-7", "destreza", "entrada"]]]);
    assert.deepEqual(m.filas("Destrezas").map(f => [f.estado, f.aciertos, f.intentos]), [["dominada", 58, 61]]);
    // Sumar sí puede: es para lo que sirve el resguardo.
    assert.equal(guardar(m, a.resguardo, [destreza("tabla-7", { nivel: 3, estado: "dominada", mas: [{ id: "s1", aciertos: 2, intentos: 2 }] })], { resguardo: true }).recibidos, 1);
    assert.deepEqual(m.filas("Destrezas").map(f => [f.aciertos, f.intentos]), [[60, 63]]);
  });

  prueba("el guardado del timbre (los cinco tipos a la vez) toca la hoja pocas veces: las columnas de la clave se leen por bloques", () => {
    // Una clase de 25 con tres guardados previos por alumno, y después el paquete del timbre de uno de ellos.
    const m = montar(tipo);
    m.conClase({ alumnos: 25 });
    const pases = [];
    for (let n = 1; n <= 25; n++) pases.push(m.entrar(n).pase);
    for (let vez = 0; vez < 3; vez++) {
      m.avanzar(21000);
      pases.forEach((pase, n) => m.guardar(pase, [nota("r-previa-" + vez + "-" + n), destreza("tabla-" + (2 + vez)), sesion("20270112-p" + vez + "aa"), evidencia("e-previa-" + vez + "-" + n + "-a"), evidencia("e-previa-" + vez + "-" + n + "-b"), partida("g-previa-" + vez + "-" + n, { sobre: vez ? ["g-previa-" + (vez - 1) + "-" + n] : [] })]));
    }
    m.avanzar(21000);
    const sumar = (id, trozo) => destreza(id, { mas: [{ id: trozo, aciertos: 4, intentos: 5 }] });
    const timbre = [partida("g-timbre", { sobre: ["g-previa-2-0"] }), sumar("tabla-2", "t1"), sumar("tabla-3", "t2"), nota("r-timbre"), sesion("20270112-p2aa", { minutos: 40 }), evidencia("e-timbre-a"), evidencia("e-timbre-b")];
    const antes = m.contar();
    assert.equal(m.guardar(pases[0], timbre).recibidos, 7);
    const despues = m.contar(), lecturas = despues.lecturas - antes.lecturas, escrituras = despues.escrituras - antes.escrituras;
    // Medido antes de leer por bloques: 29 lecturas. Ahora, 15 o 16 (una más si la sesión del día ya tenía fila, como
    // aquí, porque se lee para comparar sus contadores). En Google cada escritura son dos llamadas (formato y valor).
    assert.ok(lecturas <= 16, "lecturas del guardado del timbre: " + lecturas);
    assert.ok(escrituras <= (tipo === "gs" ? 12 : 6), "escrituras del guardado del timbre: " + escrituras);
    // Y entrar con la contraseña buena sigue sin escribir nada.
    m.avanzar(60000);
    const a2 = m.contar();
    assert.equal(m.entrar(2).ok, true);
    const alEntrar = m.contar();
    assert.ok(alEntrar.lecturas - a2.lecturas <= 16, "lecturas al entrar: " + (alEntrar.lecturas - a2.lecturas));
    assert.equal(alEntrar.escrituras - a2.escrituras, 0);
  });

  prueba("un envío que no trae nada que se pueda guardar no frena el siguiente guardado del dueño", () => {
    const { m, a } = conDos();
    m.avanzar(21000);
    const basura = m.guardar(a.resguardo, [{ id: "basura-1", tipo: "nota", datos: { aciertos: 9, intentos: 2 } }, { id: "x", tipo: "cosa", datos: {} }], { resguardo: true });
    assert.equal(basura.recibidos, 0);
    assert.equal(m.guardar(a.pase, [nota()]).recibidos, 1, "sin «despacio»");
    assert.equal(m.guardar(a.pase, [nota("r-otra-0001")]).error, "despacio", "un guardado de verdad sí cuenta");
  });

  prueba("destreza con «mas»: un añadido reenviado después de muchos otros no cuenta dos veces", () => {
    // El viernes el ordenador del aula manda 9 de 10 y no llega a leer la respuesta. El fin de semana el alumno
    // practica en casa nueve ratos. El lunes el ordenador del aula reenvía lo del viernes.
    const { m, a } = conDos();
    const sumar = (id, aciertos, intentos) => destreza("tabla-7", { nivel: 1, estado: "aprendiendo", auto: true, mas: [{ id, aciertos, intentos }] });
    const enHoja = () => { const f = m.tabla("Destrezas").find(x => x.destreza === "tabla-7"); return [f.aciertos, f.intentos, f.dias]; };
    guardar(m, a.pase, [sumar("viernes", 9, 10)]);
    m.avanzar(24 * 3600000);
    for (let i = 0; i < 9; i++) guardar(m, a.resguardo, [sumar("casa-" + i, 2, 2)], { resguardo: true, enCasa: true });
    assert.deepEqual(enHoja(), [27, 28, 2]);
    m.avanzar(2 * 24 * 3600000);
    assert.equal(guardar(m, a.resguardo, [sumar("viernes", 9, 10)], { resguardo: true }).recibidos, 1);
    assert.deepEqual(enHoja(), [27, 28, 2], "ni se suma otra vez ni cuenta como un día más");
    // Con más de ciento cincuenta añadidos, la hoja sigue recordando todos los de las últimas cinco semanas…
    for (let i = 0; i < 160; i++) guardar(m, a.resguardo, [sumar("mas-" + i, 0, 1)], { resguardo: true });
    assert.equal(guardar(m, a.resguardo, [sumar("viernes", 9, 10)], { resguardo: true }).recibidos, 1);
    assert.deepEqual(enHoja().slice(0, 2), [27, 188]);
    // …y solo olvida, de los que sobran, los que tienen más de cinco semanas.
    m.avanzar(40 * 24 * 3600000);
    const e = m.entrar(1);
    guardar(m, e.pase, [sumar("nuevo", 1, 1)]);
    const recordados = m.tabla("Destrezas").find(x => x.destreza === "tabla-7").sumados.split(" ");
    assert.equal(recordados.length, 150);
    assert.equal(recordados[149].split("@")[0], "nuevo");
  });

  prueba("destreza: los días de práctica los cuenta la hoja, llegue lo que llegue del dispositivo y en el orden que llegue", () => {
    const { m, a } = conDos();
    const sumar = (id, cuando) => ({ ...destreza("tabla-7", { nivel: 1, estado: "aprendiendo", auto: true, dias: 99, mas: [{ id, aciertos: 1, intentos: 1 }] }), cuando });
    const dias = () => { const f = m.tabla("Destrezas").find(x => x.destreza === "tabla-7"); return [f.dias, f.ultimo_dia]; };
    guardar(m, a.pase, [sumar("lunes-1", "2027-01-11T10:00:00Z")]);
    assert.deepEqual(dias(), [1, "2027-01-11"], "el «dias: 99» del dispositivo no se usa");
    guardar(m, a.pase, [sumar("martes-1", "2027-01-12T07:30:00Z")]);
    assert.deepEqual(dias(), [2, "2027-01-12"]);
    // Otro rato del lunes que sube tarde: ni es un día más ni hace retroceder el último día.
    guardar(m, a.pase, [sumar("lunes-2", "2027-01-11T11:00:00Z")]);
    assert.deepEqual(dias(), [2, "2027-01-12"]);
    // Un dispositivo con el reloj dos años adelantado: la fecha se cambia por la de llegada, que ya estaba contada.
    guardar(m, a.pase, [sumar("futuro-1", "2029-01-11T11:00:00Z")]);
    assert.deepEqual(dias(), [2, "2027-01-12"]);
  });

  prueba("partida con un campo prohibido: rechazada y apuntada en Avisos", () => {
    const { m, a } = conDos();
    const prohibidos = ["nombre", "name", "alias", "clave", "password", "pin", "lista", "avatar", "ajustes", "Nombre", "PIN"];
    prohibidos.forEach((campo, i) => {
      const r = guardar(m, a.pase, [partida("g-prohibida-" + i, { datos: { perfil: { curso: "5", dentro: [{ [campo]: "x" }] } } })]);
      assert.deepEqual(motivos(r), ["campo"], campo);
    });
    assert.equal(m.tabla("Partidas").length, 0);
    const [aviso] = m.filas("Avisos");
    assert.equal(aviso.tipo, "rechazo");
    assert.equal(aviso.veces, prohibidos.length);
    assert.match(aviso.detalle, /campo que no puede salir del dispositivo/);
  });

  prueba("partida: formas que no valen y huecos que todavía no existen", () => {
    const { m, a } = conDos();
    const r = guardar(m, a.pase, [
      partida("g-mala-01", { hueco: "con-" + m.clase.tarjetas[1].usuario }), partida("g-mala-02", { hueco: "otro" }), partida("g-mala-03", { avance: -1 }),
      partida("g-mala-04", { sobre: "g-0001" }), partida("g-mala-05", { datos: [1, 2] }), partida("g-mala-06", { sobre: ["=1+1"] }),
    ]);
    assert.deepEqual(motivos(r), ["hueco", "hueco", "forma", "forma", "forma", "forma"]);
    assert.equal(m.tabla("Partidas").length, 0);
  });

  prueba("partida larga: se reparte en trozos de 45.000 caracteres, vuelve entera y una más corta no deja restos", () => {
    const { m, a } = conDos();
    const larga = { texto: "ñandú €uro 😀 ".repeat(9000), numeros: Array.from({ length: 2000 }, (_, i) => i) };
    assert.ok(JSON.stringify(larga).length > 100000);
    assert.equal(guardar(m, a.pase, [partida("g-larga", { datos: larga })]).recibidos, 1);
    const cruda = m.tabla("Partidas")[0]._cruda.slice(7);
    assert.ok(cruda.length >= 3, "ocupa varias celdas");
    for (const celda of cruda) { assert.ok(celda.startsWith("~")); assert.ok(celda.length <= 45001); }
    m.avanzar(60000);
    assert.deepEqual(m.entrar(1).partidas[0].datos, larga);
    guardar(m, a.pase, [partida("g-corta", { sobre: ["g-larga"], datos: { corta: true } })]);
    assert.deepEqual(m.tabla("Partidas")[0]._cruda.slice(7).filter(c => c !== ""), ['~{"corta":true}']);
    m.avanzar(60000);
    assert.deepEqual(m.entrar(1).partidas[0].datos, { corta: true });
  });

  prueba("partida de más de 900.000 caracteres: rechazada por grande", () => {
    const { m, a } = conDos();
    const r = guardar(m, a.pase, [partida("g-enorme", { datos: { relleno: "x".repeat(900001) } })]);
    assert.deepEqual(motivos(r), ["grande"]);
    assert.equal(m.tabla("Partidas").length, 0);
    assert.equal(guardar(m, a.pase, [partida("g-casi", { datos: { relleno: "x".repeat(899000) } })]).recibidos, 1, "y una de casi 900.000 cabe");
  });

  /* ── Aula y casa ── */
  prueba("un envío sin credencial que dice ser del aula se guarda como «casa», solo con lo que toca y sin la hora", () => {
    const { m } = conDos();
    const e = m.entrar(1, { enCasa: true });
    assert.equal(e.donde, "casa");
    const paquete = [nota("r-de-casa-1", { donde: "aula" }), evidencia("ev-de-casa"), { ...sesion("20270112-m3w8"), donde: "aula" }, destreza(), partida("g-casa-1", { hueco: "casa" })];
    const r = guardar(m, e.pase, paquete, { enCasa: true });
    assert.deepEqual(r.rechazados.map(x => [x.tipo, x.motivo]), [["nota", "casa"], ["evidencia", "casa"]]);
    assert.equal(r.recibidos, 3);
    assert.equal(m.tabla("Notas").length, 0);
    assert.equal(m.tabla("Evidencias").length, 0);
    const [s] = m.filas("Sesiones");
    assert.deepEqual(s, { fecha: "2027-01-12", aula: m.clase.aula, usuario: e.usuario, curso: "5", juego: "lalupa", donde: "casa", minutos: "", actividades: "", respuestas: "", aciertos: "", en_pareja: "no", id: "20270112-m3w8", recibido: "2027-01-12" });
    assert.equal(m.filas("Destrezas")[0].actualizado, "2027-01-12", "de casa, ni siquiera la hora");
    assert.equal(m.filas("Partidas")[0].actualizado, "2027-01-12");
    assert.equal(m.filas("Partidas")[0].hueco, "casa");
    m.avanzar(60000);
    assert.equal(m.entrar(1).partidas[0].actualizado, "2027-01-12");
    // Reenviar la sesión con números no los cuela.
    guardar(m, e.pase, [sesion("20270112-m3w8", { minutos: 55 })], { enCasa: true });
    assert.equal(m.filas("Sesiones")[0].minutos, "");
  });

  prueba("una clase con «de_casa» = todo guarda también notas, minutos y evidencias de casa, marcados «casa»", () => {
    const { m } = conDos();
    m.teclear("Clases", 1, "de_casa", "todo");
    m.perderMemoria();
    const e = m.entrar(1, { enCasa: true });
    assert.equal(e.de_casa, "todo");
    const r = guardar(m, e.pase, [nota(), evidencia(), sesion()], { enCasa: true });
    assert.equal(r.recibidos, 3);
    assert.equal(m.filas("Notas")[0].donde, "casa");
    assert.equal(m.filas("Notas")[0].recibido, "2027-01-12");
    assert.equal(m.filas("Sesiones")[0].minutos, 31);
    assert.equal(m.filas("Sesiones")[0].donde, "casa");
  });

  prueba("el usuario de la pantalla solo puede dejar evidencias", () => {
    const { m } = conDos();
    const e = m.entrar(1, { tarjeta: m.clase.pantalla, juego: "pabellon" });
    assert.equal(e.ok, true);
    assert.equal(e.estado, "pantalla");
    const r = guardar(m, e.pase, [evidencia("ef-7c1d3n8q", { lugar: "pantalla", actividad: "ruleta", evento: "reto", datos: { reto: "equilibrio", sentada: true } }), nota(), sesion(), destreza(), partida()], { juego: "pabellon" });
    assert.equal(r.recibidos, 1);
    assert.deepEqual(motivos(r), ["pantalla", "pantalla", "pantalla", "pantalla"]);
    assert.equal(m.tabla("Evidencias")[0].usuario, m.clase.pantalla.usuario);
    for (const pestana of ["Notas", "Sesiones", "Destrezas", "Partidas"]) assert.equal(m.tabla(pestana).length, 0);
  });

  /* ── Fechas y topes ── */
  prueba("la fecha del elemento vale si no es futura ni de hace más de cinco semanas; si no, vale la de llegada y se avisa", () => {
    const { m, a } = conDos();
    // Lo que se quedó pendiente la última clase antes de Navidad sube en enero con su fecha de diciembre.
    assert.equal(guardar(m, a.pase, [{ ...nota("r-antes-de-navidad"), cuando: "2026-12-22T09:00:00Z" }, { ...sesion("20261222-navi", { dia: "2026-12-22" }) }]).recibidos, 2);
    assert.equal(m.tabla("Notas")[0].fecha, "2026-12-22");
    assert.equal(m.tabla("Sesiones")[0].fecha, "2026-12-22");
    assert.equal(m.filas("Avisos").filter(f => f.tipo === "fecha").length, 0);
    m.teclear("Notas", 1, "id", "r-ya-mirada");   // para que las comprobaciones de abajo cuenten solo las suyas
    guardar(m, a.pase, [
      { ...nota("r-de-hace-3"), cuando: "2027-01-09T10:00:00Z" },
      { ...nota("r-del-2020"), cuando: "2020-05-05T10:00:00Z" },
      { ...nota("r-del-futuro"), cuando: "2027-06-20T10:00:00Z" },
      { ...nota("r-sin-fecha") },
      { ...nota("r-fecha-rara"), cuando: "mañana" },
      { ...nota("r-medianoche"), cuando: "2027-01-10T23:30:00Z" },   // en España ya es día 11
    ]);
    assert.deepEqual(m.tabla("Notas").slice(1).map(f => f.fecha), ["2027-01-09", "2027-01-12", "2027-01-12", "2027-01-12", "2027-01-12", "2027-01-11"]);
    const aviso = m.filas("Avisos").find(f => f.tipo === "fecha");
    assert.equal(aviso.veces, 3);
  });

  prueba("topes del día: lo que sobra se aplaza, se avisa y entra al día siguiente", () => {
    const { m, a, b } = conDos();
    for (let lote = 0; lote < 2; lote++) assert.equal(guardar(m, a.pase, Array.from({ length: 40 }, (_, i) => nota("r-" + lote + "-" + String(i).padStart(2, "0")))).ok, true);
    assert.equal(m.tabla("Notas").length, 60);
    const sobrante = Array.from({ length: 5 }, (_, i) => nota("r-sobra-" + i));
    const r = guardar(m, a.pase, sobrante);
    assert.equal(r.recibidos, 0);
    assert.deepEqual(r.aplazados.map(x => x.motivo), ["tope", "tope", "tope", "tope", "tope"]);
    const aviso = m.filas("Avisos").find(f => f.tipo === "tope");
    assert.equal(aviso.usuario, a.usuario);
    assert.ok(aviso.veces >= 5);
    assert.match(aviso.detalle, /Más de 60 notas en un día/);
    assert.equal(guardar(m, b.pase, [nota("r-de-otro")]).recibidos, 1, "el tope es de cada usuario");
    assert.equal(guardar(m, a.pase, [nota("r-0-00")]).recibidos, 1, "lo que ya estaba se sigue confirmando");
    m.avanzar(24 * 3600 * 1000);
    const manana = m.entrar(1);
    assert.equal(guardar(m, manana.pase, sobrante).recibidos, 5);
    assert.equal(m.tabla("Notas").filter(f => f.usuario === a.usuario).length, 65);
  });

  prueba("topes del día de evidencias (200) y de sesiones (10)", () => {
    const { m, a } = conDos();
    for (let lote = 0; lote < 5; lote++) guardar(m, a.pase, Array.from({ length: 40 }, (_, i) => evidencia("ev-" + lote + "-" + i)));
    assert.equal(m.tabla("Evidencias").length, 200);
    assert.deepEqual(guardar(m, a.pase, [evidencia("ev-la-201")]).aplazados.map(x => x.motivo), ["tope"]);
    const r = guardar(m, a.pase, Array.from({ length: 12 }, (_, i) => sesion("20270112-s" + String(i).padStart(3, "0"))));
    assert.equal(r.recibidos, 10);
    assert.equal(r.aplazados.length, 2);
    assert.equal(m.tabla("Sesiones").length, 10);
  });

  prueba("en Avisos no se escribe nunca una contraseña, un permiso ni el texto de un envío", () => {
    const { m, a } = conDos();
    const secreto = "TEXTO-DEL-ENVIO-QUE-NO-DEBE-APARECER";
    guardar(m, a.pase, [nota("r-mala-01", { aciertos: 99, intentos: 1, titulo: secreto }), partida("g-mala-01", { datos: { alias: secreto } }), evidencia("ev-mala-01", { datos: { frase: secreto + " con espacios" } })]);
    for (let i = 0; i < 6; i++) m.entrar(1, { clave: "clavefalsa" + i });
    m.pedir(secreto);
    const todo = JSON.stringify(m.filas("Avisos"));
    assert.ok(m.tabla("Avisos").length >= 2);
    for (const prohibido of [secreto, a.pase, a.resguardo, m.clase.tarjetas[0].clave, "clavefalsa", m.credencial()]) assert.ok(!todo.includes(prohibido), "aparece " + prohibido.slice(0, 12));
    assert.deepEqual(m.fallosInternos, []);
  });
}
