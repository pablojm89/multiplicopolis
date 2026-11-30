// El alta desde la lista de clase (decisión de Pablo del 30-11-2026): las iniciales en el orden de la lista, y cada
// alumno con su número de lista (columna «lista» de «Alumnos», solo para el maestro). «Para Séneca» sale por número
// de lista. Y la puerta no lo da nunca. Por el núcleo y por el archivo .gs. Todas las iniciales son inventadas.
import test from "node:test";
import assert from "node:assert/strict";
import { montar, MONTAJES, nota, destreza, sesion, evidencia, partida } from "./montaje.js";
import { listaLimpia } from "../nucleo/utiles.js";

const guardar = (m, ...args) => { m.avanzar(21000); return m.guardar(...args); };
const alumno = (m, usuario) => m.tabla("Alumnos").find(f => f.usuario === usuario);
const memoria = m => JSON.stringify(m.tipo === "nucleo" ? [...m.base.memoriaCruda.entries()] : [...m.doble.memoria.entries()]);
const VEINTICUATRO = ["A.B.C.", "D.E.F.", "G.H.I.", "J.K.L.", "M.N.O.", "P.Q.R.", "S.T.U.", "V.W.X.", "Y.Z.A.", "B.C.D.", "E.F.G.", "H.I.J.",
  "K.L.M.", "N.O.P.", "Q.R.S.", "T.U.V.", "W.X.Y.", "Z.A.B.", "C.D.E.", "F.G.H.", "I.J.K.", "L.M.N.", "O.P.Q.", "R.S.T."];

test("listaLimpia: un entero del 1 al 99; vacío borra; lo demás no vale", () => {
  for (const [v, r] of [[7, 7], ["7", 7], [" 12 ", 12], [99, 99], ["", ""], [undefined, ""], [null, ""], ["   ", ""],
    [0, null], [100, null], [7.5, null], ["7.5", null], ["siete", null], ["7B", null], ["-3", null], ["007", null], [true, null], [{}, null]]) {
    assert.equal(listaLimpia(v), r, JSON.stringify(v));
  }
});

for (const tipo of MONTAJES) {
  const prueba = (nombre, fn) => test(`[${tipo}] ${nombre}`, fn);

  prueba("«nuevaClase» con la lista: un usuario por línea, con sus iniciales y su número; tarjetas en ese orden; las de reserva, sin nada", () => {
    const m = montar(tipo);
    m.maestro("preparar", {});
    const lista = ["a.b.c.", "D.E.F.", "G.H.I.", "D.E.F."];   // dos iguales: se puede (el número los distingue)
    const r = m.maestro("nuevaClase", { grupo: "4A", curso: 4, iniciales: lista, reserva: 2, confirmada: true });
    assert.equal(r.conLista, true);
    assert.equal(r.numeradas, true);
    assert.equal(r.tarjetas.length, 6);
    assert.deepEqual(r.tarjetas.map(t => t.tarjeta), [1, 2, 3, 4, 5, 6]);
    assert.deepEqual(r.tarjetas.map(t => t.lista), [1, 2, 3, 4, "", ""], "la tarjeta 1 es la del número 1 de lista, de verdad");
    assert.deepEqual(r.tarjetas.map(t => t.iniciales), ["A.B.C.", "D.E.F.", "G.H.I.", "D.E.F.", "", ""]);
    // En el libro: cada usuario con lo suyo, y la clase con cuatro alumnos (sin contar las de reserva).
    for (const t of r.tarjetas) {
      const f = alumno(m, t.usuario);
      assert.equal(f.iniciales, t.iniciales);
      assert.equal(String(f.lista), String(t.lista));
    }
    assert.equal(alumno(m, r.pantalla.usuario).lista, "");
    assert.equal(alumno(m, r.pantalla.usuario).iniciales, "");
    assert.equal(Number(m.tabla("Clases")[0].alumnos), 4);
    assert.deepEqual(m.cabecera("Alumnos").slice(0, 3), ["usuario", "iniciales", "lista"]);
    // Las filas de «Alumnos» no van en el orden de la lista (el orden de las filas no dice nada).
    const enAlumnos = m.tabla("Alumnos").filter(f => f.estado === "activo").map(f => f.usuario).join();
    assert.notEqual(enAlumnos, r.tarjetas.map(t => t.usuario).join(), "puede fallar por azar 1 de cada 720 veces; con la semilla fija, no");
    // Las tarjetas valen en la puerta.
    m.clase = r;
    m.teclear("Clases", 1, "t1_hasta", "2026-12-22");
    m.teclear("Clases", 1, "t2_hasta", "2027-03-19");
    m.perderMemoria();
    assert.equal(m.entrar(3).ok, true);
  });

  prueba("«nuevaClase» con la lista: si no casa con el número de alumnos, o una línea no vale, no se crea nada (y no repite lo tecleado)", () => {
    const m = montar(tipo);
    m.maestro("preparar", {});
    const antes = m.matriz("Alumnos");
    assert.throws(() => m.maestro("nuevaClase", { grupo: "4A", curso: 4, alumnos: 25, iniciales: VEINTICUATRO, confirmada: true }), /tiene 24 alumnos y en «¿Cuántos alumnos\?» pone 25/);
    assert.throws(() => m.maestro("nuevaClase", { grupo: "4A", curso: 4, iniciales: ["A.B.", "Ana García López", "C.D."], confirmada: true }), err => {
      assert.match(err.message, /La línea 2 de la lista no son unas iniciales/);
      assert.ok(!/garc/i.test(err.message));
      return true;
    });
    assert.throws(() => m.maestro("nuevaClase", { grupo: "4A", curso: 4, iniciales: ["A.B.", ""], confirmada: true }), /La línea 2/);
    assert.throws(() => m.maestro("nuevaClase", { grupo: "4A", curso: 4, iniciales: [], confirmada: true }), /vacía/);
    assert.throws(() => m.maestro("nuevaClase", { grupo: "4A", curso: 4, iniciales: "A.B.\nC.D.", confirmada: true }), /no se entiende/);
    assert.throws(() => m.maestro("nuevaClase", { grupo: "4A", curso: 4, iniciales: Array(41).fill("A.B."), confirmada: true }), /entre 1 y 40/);
    assert.deepEqual(m.matriz("Alumnos"), antes);
    assert.equal(m.tabla("Clases").length, 0);
    // El mismo número de alumnos sí vale.
    assert.equal(m.maestro("nuevaClase", { grupo: "4A", curso: 4, alumnos: 24, iniciales: VEINTICUATRO, reserva: 0, confirmada: true }).tarjetas.length, 24);
  });

  prueba("«anadirAlumnos» con la lista: el número de lista sigue desde el mayor de la clase", () => {
    const m = montar(tipo);
    m.maestro("preparar", {});
    const c = m.maestro("nuevaClase", { grupo: "4A", curso: 4, iniciales: ["A.B.", "C.D.", "E.F."], reserva: 1, confirmada: true });
    // Una baja no devuelve su número: la lista sigue desde el mayor que haya.
    m.teclear("Alumnos", m.tabla("Alumnos").findIndex(f => f.usuario === c.tarjetas[2].usuario) + 1, "estado", "baja");
    const r = m.maestro("anadirAlumnos", { aula: c.aula, iniciales: ["g.h.", "I.J."] });
    assert.equal(r.conLista, true);
    assert.equal(r.anadidos, true);
    assert.deepEqual(r.tarjetas.map(t => [t.tarjeta, t.lista, t.iniciales]), [[0, 4, "G.H."], [0, 5, "I.J."]]);
    for (const t of r.tarjetas) assert.equal(Number(alumno(m, t.usuario).lista), t.lista);
    assert.equal(Number(m.tabla("Clases")[0].alumnos), 5);
    // Sin lista, como siempre: sin número ni iniciales.
    const sin = m.maestro("anadirAlumnos", { aula: c.aula, cuantos: 1 });
    assert.equal(sin.tarjetas[0].lista, undefined);
    assert.equal(alumno(m, sin.tarjetas[0].usuario).lista, "");
    // Un número que no casa con la lista, o pasar de 99, no crea nada.
    assert.throws(() => m.maestro("anadirAlumnos", { aula: c.aula, cuantos: 3, iniciales: ["K.L."] }), /tiene 1 alumnos y en «¿Cuántos alumnos añado\?» pone 3/);
    m.maestro("ponerIniciales", { aula: c.aula, lista: [{ usuario: c.tarjetas[0].usuario, lista: 98 }] });
    assert.throws(() => m.maestro("anadirAlumnos", { aula: c.aula, iniciales: ["K.L.", "M.N."] }), /pasaría de 99/);
    assert.equal(m.maestro("anadirAlumnos", { aula: c.aula, iniciales: ["K.L."] }).tarjetas[0].lista, 99);
  });

  prueba("«anadirAlumnos» con la lista en una clase dada de alta SIN la lista: hace falta decir desde qué número (nunca desde el 1 a escondidas)", () => {
    const m = montar(tipo);
    m.maestro("preparar", {});
    const c = m.maestro("nuevaClase", { grupo: "4E", curso: 4, alumnos: 25, reserva: 2, confirmada: true });
    const antes = ["Clases", "Alumnos", "Accesos"].map(n => m.matriz(n));
    assert.throws(() => m.maestro("anadirAlumnos", { aula: c.aula, iniciales: ["X.Y.Z."] }), err => {
      assert.match(err.message, /se dio de alta sin la lista: ningún alumno tiene número de lista[\s\S]*No he creado nada/);
      return true;
    });
    for (const malo of [0, 100, "veinte", 2.5]) {
      assert.throws(() => m.maestro("anadirAlumnos", { aula: c.aula, iniciales: ["X.Y.Z."], desde: malo }), /no vale: tiene que ser un número entero del 1 al 99/, String(malo));
    }
    assert.throws(() => m.maestro("anadirAlumnos", { aula: c.aula, iniciales: ["X.Y.Z.", "Q.R."], desde: 99 }), /pasaría de 99/);
    assert.deepEqual(["Clases", "Alumnos", "Accesos"].map(n => m.matriz(n)), antes, "no se ha creado nada");
    // Diciendo desde qué número: el 26 y el 27, como en la lista de clase.
    const r = m.maestro("anadirAlumnos", { aula: c.aula, iniciales: ["X.Y.Z.", "Q.R."], desde: "26" });
    assert.deepEqual(r.tarjetas.map(t => [t.lista, t.iniciales]), [[26, "X.Y.Z."], [27, "Q.R."]]);
    assert.equal(Number(m.tabla("Clases")[0].alumnos), 27);
    // Ya con números en la clase, sigue desde el mayor; y «desde» no puede pisar un número que ya tiene otro.
    assert.equal(m.maestro("anadirAlumnos", { aula: c.aula, iniciales: ["S.T."] }).tarjetas[0].lista, 28);
    assert.throws(() => m.maestro("anadirAlumnos", { aula: c.aula, iniciales: ["U.V.", "W.W."], desde: 27 }), /El número de lista 27 ya lo tiene otro alumno de la clase/);
    assert.equal(m.maestro("anadirAlumnos", { aula: c.aula, iniciales: ["U.V."], desde: 5 }).tarjetas[0].lista, 5);
    // Una clase sin nadie más que la pantalla empieza en el 1 sin preguntar.
    const vacia = m.maestro("nuevaClase", { grupo: "4F", curso: 4, alumnos: 1, reserva: 0, confirmada: true });
    m.maestro("borrarAlumno", { usuario: vacia.tarjetas[0].usuario });
    assert.equal(m.maestro("anadirAlumnos", { aula: vacia.aula, iniciales: ["A.A."] }).tarjetas[0].lista, 1);
  });

  prueba("«borrarAlumno» quita uno de la cuenta de alumnos de la clase (no por una tarjeta de reserva ni por la pantalla)", () => {
    const m = montar(tipo);
    m.maestro("preparar", {});
    const cuenta = aula => Number(m.tabla("Clases").find(f => f.aula === aula).alumnos);
    // Sin lista: borrar a uno, 28 → 27.
    const sin = m.maestro("nuevaClase", { grupo: "4G", curso: 4, alumnos: 28, reserva: 2, confirmada: true });
    m.maestro("borrarAlumno", { usuario: sin.tarjetas[4].usuario });
    assert.equal(cuenta(sin.aula), 27);
    // La pantalla no cuenta.
    m.maestro("borrarAlumno", { usuario: sin.pantalla.usuario });
    assert.equal(cuenta(sin.aula), 27);
    // Con lista: un alumno con número cuenta; una tarjeta de reserva (sin número y sin estrenar) no.
    const con = m.maestro("nuevaClase", { grupo: "4H", curso: 4, iniciales: ["A.A.", "B.B.", "C.C."], reserva: 2, confirmada: true });
    m.maestro("borrarAlumno", { usuario: con.tarjetas[1].usuario });
    assert.equal(cuenta(con.aula), 2);
    m.maestro("borrarAlumno", { usuario: con.tarjetas[3].usuario });
    assert.equal(cuenta(con.aula), 2, "era de reserva");
  });

  prueba("«ponerIniciales» con «lista»: corrige el número de lista; sin repetir dentro de la clase; o todo o nada", () => {
    const m = montar(tipo);
    m.maestro("preparar", {});
    const c = m.maestro("nuevaClase", { grupo: "4A", curso: 4, iniciales: ["A.B.", "C.D.", "E.F."], reserva: 1, confirmada: true });
    const [a, b, d, reserva] = c.tarjetas.map(t => t.usuario);
    // Cambiar dos de sitio de una vez sí se puede.
    let r = m.maestro("ponerIniciales", { aula: c.aula, lista: [{ usuario: a, lista: 2 }, { usuario: b, lista: "1" }] });
    assert.deepEqual([r.cambiadas, r.numeros, r.puestas, r.borradas], [2, 2, 0, 0]);
    assert.deepEqual([Number(alumno(m, a).lista), Number(alumno(m, b).lista)], [2, 1]);
    assert.equal(alumno(m, a).iniciales, "A.B.", "sin «iniciales» en la línea, las iniciales no se tocan");
    // A la de reserva se le pueden poner las dos cosas cuando se reparte.
    r = m.maestro("ponerIniciales", { aula: c.aula, lista: [{ usuario: reserva, iniciales: "g.h.", lista: 4 }] });
    assert.deepEqual([r.puestas, r.numeros], [1, 1]);
    assert.deepEqual([alumno(m, reserva).iniciales, Number(alumno(m, reserva).lista)], ["G.H.", 4]);
    // Quitarlo.
    m.maestro("ponerIniciales", { aula: c.aula, lista: [{ usuario: reserva, lista: "" }] });
    assert.equal(alumno(m, reserva).lista, "");
    // Lo que no vale.
    const antes = m.matriz("Alumnos");
    assert.throws(() => m.maestro("ponerIniciales", { aula: c.aula, lista: [{ usuario: d, lista: 1 }] }), /El número de lista 1 lo tendrían .* y .*No he cambiado nada/);
    for (const malo of [0, 100, 2.5, "siete", "7B"]) {
      assert.throws(() => m.maestro("ponerIniciales", { aula: c.aula, lista: [{ usuario: d, lista: malo }] }), /no vale: tiene que ser un número entero del 1 al 99/, String(malo));
    }
    assert.throws(() => m.maestro("ponerIniciales", { aula: c.aula, lista: [{ usuario: d, lista: 5 }, { usuario: d, lista: 6 }] }), /números de lista distintos/);
    assert.throws(() => m.maestro("ponerIniciales", { aula: c.aula, lista: [{ usuario: c.pantalla.usuario, lista: 9 }] }), /pantalla/);
    assert.throws(() => m.maestro("ponerIniciales", { aula: c.aula, lista: [{ usuario: d, lista: 9 }, { usuario: "zorro-99", lista: 8 }] }), /no es de la clase/);
    assert.deepEqual(m.matriz("Alumnos"), antes, "con una línea mala no se cambia ninguna");
    // El mismo número en OTRA clase no choca.
    const otra = m.maestro("nuevaClase", { grupo: "4B", curso: 4, iniciales: ["X.Y."], reserva: 0, confirmada: true });
    assert.equal(Number(alumno(m, otra.tarjetas[0].usuario).lista), 1);
  });

  prueba("si el maestro borra la columna «lista», los juegos no se paran: vuelve, vacía", () => {
    const m = montar(tipo);
    m.maestro("preparar", {});
    m.clase = m.maestro("nuevaClase", { grupo: "5B", curso: 5, iniciales: ["A.B.", "C.D."], reserva: 0, confirmada: true });
    const a = m.entrar(1);
    m.ponerCabecera("Alumnos", "lista", "lo que yo quiera");
    m.perderMemoria();
    assert.equal(guardar(m, a.pase, [sesion()]).ok, true, "no es el error «columnas»");
    assert.equal(m.entrar(2).ok, true);
    m.maestro("ponerIniciales", { aula: m.clase.aula, lista: [{ usuario: m.clase.tarjetas[0].usuario, lista: 1 }] });
    assert.deepEqual(m.cabecera("Alumnos").slice(0, 3), ["usuario", "iniciales", "lista"]);
    // Renombrada como otra columna del programa: el error «columnas», sin salir nada por la puerta.
    m.ponerCabecera("Alumnos", "lista", "curso");
    m.perderMemoria();
    assert.equal(m.entrar(2).error, "columnas");
  });

  prueba("«Para Séneca»: con números de lista en «Alumnos», sale la columna «lista» la primera y las filas van por ella", () => {
    const m = montar(tipo);
    m.maestro("preparar", {});
    m.clase = m.maestro("nuevaClase", { grupo: "5B", curso: 5, iniciales: ["Z.Z.", "A.A.", "M.M."], reserva: 1, confirmada: true });
    m.teclear("Clases", 1, "t1_hasta", "2026-12-22");
    m.teclear("Clases", 1, "t2_hasta", "2027-03-19");
    m.perderMemoria();
    const e = [1, 2, 3].map(n => m.entrar(n));
    e.forEach((x, i) => guardar(m, x.pase, [nota("r-000" + i), sesion("20270112-k3f" + i)]));
    let r = m.maestro("actualizarResumen", undefined);
    let ps = m.matriz("Para Séneca");
    assert.deepEqual(ps[0].slice(0, 6), ["lista", "grupo", "aula", "trimestre", "usuario", "iniciales"]);
    const filas = () => m.matriz("Para Séneca").slice(1).filter(f => f[4]).map(f => [f[0], f[3], f[5]]);
    // La de reserva no tiene número: va la última.
    assert.deepEqual(filas().map(f => f[0]), [1, 2, 3, ""]);
    assert.deepEqual(filas().map(f => f[2]), ["Z.Z.", "A.A.", "M.M.", ""]);
    // Corregir un número en la página cambia el orden la próxima vez.
    m.maestro("ponerIniciales", { aula: m.clase.aula, lista: [{ usuario: m.clase.tarjetas[0].usuario, lista: 9 }] });
    m.maestro("actualizarResumen", undefined);
    assert.deepEqual(filas().map(f => f[2]), ["A.A.", "M.M.", "Z.Z.", ""]);
    // Algo escrito a mano en «lista» de «Alumnos» que no es un número de lista: sale vacío y se avisa, sin repetirlo.
    m.teclear("Alumnos", m.tabla("Alumnos").findIndex(f => f.usuario === m.clase.tarjetas[1].usuario) + 1, "lista", "Ana");
    r = m.maestro("actualizarResumen", undefined);
    assert.equal(r.listasRaras, 1);
    assert.match(r.mensaje, /en la columna «lista» de «Alumnos» algo que no es un número de lista/);
    assert.ok(!r.mensaje.includes("Ana"));
    assert.ok(!JSON.stringify(m.matriz("Para Séneca")).includes("Ana"));
    assert.equal(filas().find(f => f[2] === "A.A.")[0], "");
    ps = m.matriz("Para Séneca");
    if (tipo === "gs") assert.deepEqual(m.doble.hoja("Para Séneca").formulas(), []);
  });

  prueba("«Para Séneca» sin ningún número de lista en «Alumnos»: como antes (sin columna «lista», por usuario)", () => {
    const m = montar(tipo);
    m.conClase({ alumnos: 3 });
    const e = [1, 2].map(n => m.entrar(n));
    e.forEach((x, i) => guardar(m, x.pase, [nota("r-000" + i), sesion("20270112-k3f" + i)]));
    m.maestro("actualizarResumen", undefined);
    const ps = m.matriz("Para Séneca");
    assert.deepEqual(ps[0].slice(0, 5), ["grupo", "aula", "trimestre", "usuario", "iniciales"]);
    const orden = ps.slice(1).filter(f => f[3]).map(f => f[3]);
    assert.deepEqual(orden, orden.slice().sort());
  });

  prueba("el número de lista NO sale nunca por la puerta: ni hola, ni lista, ni entrar, ni guardar, ni sus errores, ni la memoria", () => {
    const m = montar(tipo);
    m.maestro("preparar", {});
    // Números raros a propósito (91, 92, 93): si salen como número en una respuesta, no es por casualidad.
    m.clase = m.maestro("nuevaClase", { grupo: "5B", curso: 5, iniciales: ["Q.Ñ.", "Ü.Z.", "Ñ.Ñ."], reserva: 0, confirmada: true });
    m.maestro("ponerIniciales", { aula: m.clase.aula, lista: m.clase.tarjetas.map((t, i) => ({ usuario: t.usuario, lista: 91 + i })) });
    m.teclear("Clases", 1, "t1_hasta", "2026-12-22");
    m.teclear("Clases", 1, "t2_hasta", "2027-03-19");
    m.perderMemoria();
    const respuestas = [];
    const pedir = cuerpo => { const r = m.pedir(cuerpo); respuestas.push(r); return r; };
    const conCredencial = x => ({ ...x, credencial: m.credencial() });
    const t = m.clase.tarjetas;
    pedir({ v: 3, accion: "hola" });
    pedir(conCredencial({ v: 3, accion: "hola" }));
    pedir({ v: 3, accion: "lista", aula: m.clase.aula });
    pedir(conCredencial({ v: 3, accion: "lista", aula: m.clase.aula }));
    const dentro = pedir(conCredencial({ v: 3, accion: "entrar", juego: "lalupa", aula: m.clase.aula, usuario: t[0].usuario, clave: t[0].clave }));
    assert.equal(dentro.ok, true);
    m.avanzar(21000);
    pedir(conCredencial({ v: 3, accion: "guardar", juego: "lalupa", pase: dentro.pase, items: [nota(), destreza(), sesion(), evidencia(), partida(), nota("r-mala", { aciertos: 99, intentos: 1 })] }));
    m.avanzar(21000);
    pedir({ v: 3, accion: "guardar", juego: "lalupa", resguardo: dentro.resguardo, items: [destreza("otra", { suma: { aciertos: 1, intentos: 1 } })] });
    pedir({ v: 3, accion: "entrar", juego: "lalupa", aula: m.clase.aula, usuario: t[1].usuario, clave: t[1].clave });
    for (let i = 0; i < 6; i++) pedir(conCredencial({ v: 3, accion: "entrar", juego: "lalupa", aula: m.clase.aula, usuario: t[2].usuario, clave: "mala" + i }));
    pedir({ v: 3, accion: "otra" });
    pedir("no es json");
    // Las órdenes nuevas del maestro, pedidas por la puerta: no existen ahí, y no cambian nada.
    const antes = m.matriz("Alumnos"), clases = m.matriz("Clases");
    for (const accion of ["nuevaClase", "anadirAlumnos", "ponerIniciales", "maestroOrden", "maestroLeer", "preparar"]) {
      const r = pedir(conCredencial({ v: 3, accion, aula: m.clase.aula, grupo: "9Z", curso: 5, iniciales: ["X.X."], lista: [{ usuario: t[0].usuario, lista: 1 }], orden: "nuevaClase", datos: { grupo: "9Z", curso: 5, iniciales: ["X.X."] } }));
      assert.equal(r.ok, false, accion);
    }
    assert.deepEqual(m.matriz("Alumnos"), antes, "nadie ha cambiado «Alumnos» por la puerta");
    assert.deepEqual(m.matriz("Clases"), clases);

    // Ningún número de lista ni ninguna clave «lista» en ninguna respuesta.
    const buscar = (x, ruta) => {
      if (x === null || typeof x !== "object") { assert.ok(![91, 92, 93].includes(x), "un número de lista en " + ruta); return; }
      for (const [k, v] of Object.entries(x)) { assert.notEqual(k, "lista", "la clave «lista» en " + ruta); buscar(v, ruta + "." + k); }
    };
    respuestas.forEach((r, i) => buscar(r, "respuesta " + i));
    const todo = JSON.stringify(respuestas);
    for (const trozo of ["Q.Ñ", "Ü.Z", "Ñ.Ñ", "iniciales"]) assert.ok(!todo.includes(trozo), trozo);
    // Ni en la memoria rápida ni en las pestañas que escribe la puerta.
    assert.ok(!/"lista"\s*:\s*9[123]|\\"lista\\":9[123]/.test(memoria(m)), "la memoria rápida no guarda el número de lista");
    for (const pestana of ["Avisos", "Accesos", "Notas", "Destrezas", "Sesiones", "Evidencias", "Partidas"]) {
      assert.ok(!m.matriz(pestana).some(f => f.some(v => v === 91 || v === 92 || v === 93)), "en «" + pestana + "» no está");
    }
  });

  prueba("qué pasa con el número de lista: se queda con tarjetas nuevas, va en la copia y se va al borrar al alumno", () => {
    const m = montar(tipo);
    m.maestro("preparar", {});
    const c = m.maestro("nuevaClase", { grupo: "5B", curso: 5, iniciales: ["A.A.", "B.B."], reserva: 0, confirmada: true });
    const [a, b] = c.tarjetas.map(t => t.usuario);
    m.maestro("ponerIniciales", { aula: c.aula, lista: [{ usuario: a, lista: 77 }] });
    const regeneradas = m.maestro("regenerarTarjetas", { aula: c.aula });
    assert.ok(!regeneradas.tarjetas.some(t => "lista" in t), "las tarjetas nuevas no traen el número: la página lo lee del libro");
    assert.equal(Number(alumno(m, a).lista), 77);
    const copia = m.maestro("copiaDeAlumno", { usuario: a });
    const enLaCopia = m.matriz(copia.pestana);
    assert.ok(enLaCopia.some(f => f.includes(77)) || enLaCopia.some(f => f.includes("77")), "va en la copia (es un dato suyo)");
    m.maestro("borrarAlumno", { usuario: a });
    assert.ok(!m.tabla("Alumnos").some(f => String(f.lista) === "77"));
    assert.equal(Number(alumno(m, b).lista), 2);
  });
}
