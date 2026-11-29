// El protocolo 3, acción por acción y error por error (diseño, apartado 4). Cada prueba se pasa dos veces:
// por el núcleo sobre el almacén en memoria y por el archivo .gs sobre las hojas de mentira.
import test from "node:test";
import assert from "node:assert/strict";
import { montar, MONTAJES, nota, destreza, sesion, evidencia, partida } from "./montaje.js";

for (const tipo of MONTAJES) {
  const prueba = (nombre, fn) => test(`[${tipo}] ${nombre}`, fn);

  prueba("hola: el ejemplo del diseño", () => {
    const m = montar(tipo);
    m.conClase();
    const r = m.pedir({ v: 3, accion: "hola" });
    assert.deepEqual(Object.keys(r).sort(), ["abierto", "fin", "hora", "juegos", "libro", "ok", "tipos", "v"]);
    assert.equal(r.ok, true);
    assert.equal(r.v, 3);
    assert.equal(r.abierto, true);
    assert.match(r.libro, /^b-[a-z0-9]{8}$/);
    assert.equal(r.fin, "2027-09-30");
    assert.deepEqual(r.juegos, ["matemopolis", "lalupa", "multiplicopolis", "pabellon", "verbopolis"]);
    assert.deepEqual(r.tipos, ["nota", "destreza", "sesion", "evidencia", "partida"]);
    assert.equal(r.hora, "2027-01-12T08:00:00Z");
  });

  prueba("lista: usuarios inventados y su figura, y nada más", () => {
    const m = montar(tipo);
    const clase = m.conClase({ alumnos: 4 });
    const r = m.pedir({ v: 3, accion: "lista", aula: clase.aula });
    assert.equal(r.ok, true);
    assert.equal(r.aula, clase.aula);
    assert.equal(r.curso, "5");
    assert.equal(r.usuarios.length, 5);   // cuatro alumnos y la pantalla de la clase
    for (const u of r.usuarios) {
      assert.deepEqual(Object.keys(u).sort(), ["figura", "usuario"]);
      assert.match(u.usuario, /^[a-z]+-[a-z0-9]+$/);
      assert.equal(typeof u.figura, "number");
    }
    assert.deepEqual(r.usuarios.map(u => u.usuario).sort(), [...clase.tarjetas.map(t => t.usuario), clase.pantalla.usuario].sort());
  });

  prueba("lista: sin el código completo de la clase no se saca nada", () => {
    const m = montar(tipo);
    const clase = m.conClase();
    const casi = clase.aula.slice(0, -1) + (clase.aula.endsWith("x") ? "y" : "x");   // todo igual menos la última letra
    // El código en mayúsculas solo es otro código si su cola lleva alguna letra (puede salir entera de cifras).
    const enMayusculas = clase.aula.toUpperCase() === clase.aula ? [] : [clase.aula.toUpperCase()];
    for (const aula of ["5B", casi, ...enMayusculas, clase.aula + " ", "", undefined, 7, ["5B"]]) {
      const r = m.pedir({ v: 3, accion: "lista", aula });
      assert.equal(r.ok, false);
      assert.equal(r.error, "aula");
    }
  });

  prueba("lista: un alumno de baja deja de salir", () => {
    const m = montar(tipo);
    const clase = m.conClase();
    const fila = m.tabla("Alumnos").findIndex(f => f.usuario === clase.tarjetas[0].usuario) + 1;
    m.teclear("Alumnos", fila, "estado", "baja");
    m.perderMemoria();
    const r = m.pedir({ v: 3, accion: "lista", aula: clase.aula });
    assert.ok(!r.usuarios.some(u => u.usuario === clase.tarjetas[0].usuario));
    assert.equal(m.entrar(1).error, "clave");
  });

  prueba("entrar: el ejemplo del diseño", () => {
    const m = montar(tipo);
    const clase = m.conClase();
    const r = m.entrar(1);
    assert.equal(r.ok, true);
    for (const campo of ["pase", "caduca", "resguardo", "usuario", "aula", "curso", "donde", "de_casa", "libro", "trimestre", "partidas", "destrezas", "tipos", "ritmo", "hora"]) {
      assert.ok(campo in r, "falta " + campo);
    }
    assert.equal(r.usuario, clase.tarjetas[0].usuario);
    assert.equal(r.aula, clase.aula);
    assert.equal(r.curso, "5");
    assert.equal(r.donde, "aula");
    assert.equal(r.de_casa, "progreso");
    assert.equal(r.trimestre, 2);                       // 12 de enero, entre el 22/12 y el 19/3
    assert.equal(r.caduca, "2027-01-12T10:00:00Z");     // dos horas
    assert.equal(r.ritmo, 120);
    assert.deepEqual(r.partidas, []);
    assert.deepEqual(r.destrezas, []);
    assert.ok(r.pase.length < 200 && r.resguardo.length < 200, "los permisos ocupan unas 140 letras");
    // Dentro del pase va «u» y dentro del resguardo «r», como en los ejemplos del diseño.
    assert.ok(Buffer.from(r.pase.split(".")[0], "base64url").toString().startsWith('{"u":"' + r.usuario + '"'));
    assert.ok(Buffer.from(r.resguardo.split(".")[0], "base64url").toString().startsWith('{"r":"' + r.usuario + '"'));
  });

  prueba("entrar: sin la credencial de aula, es «casa»", () => {
    const m = montar(tipo);
    m.conClase();
    assert.equal(m.entrar(1, { enCasa: true }).donde, "casa");
    const conCredencialFalsa = m.pedir({ v: 3, accion: "entrar", juego: "lalupa", aula: m.clase.aula, usuario: m.clase.tarjetas[0].usuario, clave: m.clase.tarjetas[0].clave, credencial: "inventada" });
    assert.equal(conCredencialFalsa.donde, "casa");
  });

  prueba("entrar: mismo mensaje para «no existe» y para «contraseña equivocada»", () => {
    const m = montar(tipo);
    m.conClase();
    const mala = m.entrar(1, { clave: "noeslabuena00" });
    const noExiste = m.entrar(1, { tarjeta: { usuario: "dragon-99", clave: "cometa47" } });
    const rara = m.entrar(1, { tarjeta: { usuario: "<script>", clave: "x" } });
    for (const r of [mala, noExiste, rara]) {
      assert.equal(r.ok, false);
      assert.equal(r.error, "clave");
      assert.equal(r.mensaje, "Usuario o contraseña incorrectos.");
      assert.ok(!("pase" in r));
    }
    // De un usuario que no existe no se cuentan fallos ni se apunta nada.
    assert.equal(m.tabla("Avisos").length, 0);
  });

  prueba("entrar: un usuario de otra clase no entra con el código de esta", () => {
    const m = montar(tipo);
    const una = m.conClase({ grupo: "5B" });
    const otra = m.maestro("nuevaClase", { grupo: "6A", curso: 6, alumnos: 2, reserva: 0 });
    const r = m.entrar(1, { aula: una.aula, tarjeta: otra.tarjetas[0] });
    assert.equal(r.error, "clave");
    assert.equal(m.entrar(1, { aula: otra.aula, tarjeta: otra.tarjetas[0] }).ok, true);
  });

  prueba("guardar: el ejemplo del diseño, y entrar otra vez trae la partida y las destrezas", () => {
    const m = montar(tipo);
    m.conClase();
    const e = m.entrar(1);
    const r = m.guardar(e.pase, [
      { ...nota(), cuando: "2027-01-12T07:41:00Z", datos: { ...nota().datos, sello: 3 } },
      { ...destreza(), cuando: "2027-01-12T07:41:00Z" },
      { ...sesion(), cuando: "2027-01-12T07:41:00Z" },
      { ...partida("g-8843", { sobre: ["g-8842"] }), cuando: "2027-01-12T07:41:00Z" },
    ]);
    assert.deepEqual(r, { ok: true, recibidos: 4, rechazados: [], aplazados: [], conflictos: [], ritmo: 120, v: 3, hora: "2027-01-12T08:00:00Z" });

    const [n] = m.filas("Notas");
    assert.deepEqual(n, {
      fecha: "2027-01-12", aula: m.clase.aula, usuario: e.usuario, curso: "5", juego: "lalupa", area: "LCL", codigo: "LCL.5.5.1", criterio: "5.1.a",
      nota: 9, calificacion: "SB", aciertos: 9, intentos: 10, tipo: "caso", titulo: "El caso de la tilde perdida", donde: "aula", en_pareja: "no",
      sello: 3, cambios: 0, id: "r-k3f9x2mq", recibido: "2027-01-12 09:00", cuenta: "", nota_maestro: "",
    });
    const [d] = m.filas("Destrezas");
    assert.deepEqual(d, {
      aula: m.clase.aula, usuario: e.usuario, curso: "5", juego: "lalupa", area: "LCL", destreza: "tilde-agudas", nombre: "Tilde en las agudas",
      nivel: 3, estado: "dominada", aciertos: 58, intentos: 61, dias: 1, ultimo_dia: "2027-01-12", actualizado: "2027-01-12 09:00", sumados: "", nivel_maestro: "",
    });
    const [s] = m.filas("Sesiones");
    assert.deepEqual(s, {
      fecha: "2027-01-12", aula: m.clase.aula, usuario: e.usuario, curso: "5", juego: "lalupa", donde: "aula", minutos: 31, actividades: 3,
      respuestas: 42, aciertos: 35, en_pareja: "no", id: "20270112-k3f9", recibido: "2027-01-12 09:00",
    });
    const [p] = m.filas("Partidas");
    assert.deepEqual(p, { aula: m.clase.aula, usuario: e.usuario, juego: "lalupa", hueco: "principal", avance: 38, actualizado: "2027-01-12 09:00", guardado: "g-8843", datos: '~{"casos":[1,2,3]}' });

    m.avanzar(60000);
    const otraVez = m.entrar(1);
    assert.deepEqual(otraVez.partidas, [{ hueco: "principal", guardado: "g-8843", avance: 38, actualizado: "2027-01-12T08:00:00Z", datos: { casos: [1, 2, 3] } }]);
    assert.deepEqual(otraVez.en_espera, [], "no hay ninguna partida esperando a juntarse");
    assert.deepEqual(otraVez.destrezas, [{ juego: "lalupa", area: "LCL", destreza: "tilde-agudas", nombre: "Tilde en las agudas", nivel: 3, estado: "dominada", aciertos: 58, intentos: 61, dias: 1, ultimo_dia: "2027-01-12" }]);
    // En otro juego llegan las destrezas de todos los juegos, pero no la partida de La Lupa.
    const enOtro = m.entrar(1, { juego: "verbopolis" });
    assert.equal(enOtro.destrezas.length, 1);
    assert.deepEqual(enOtro.partidas, []);
  });

  prueba("guardar: una evidencia", () => {
    const m = montar(tipo);
    m.conClase();
    const e = m.entrar(1, { juego: "pabellon" });
    const r = m.guardar(e.pase, [evidencia()], { juego: "pabellon" });
    assert.equal(r.recibidos, 1);
    assert.deepEqual(m.filas("Evidencias"), [{
      fecha: "2027-01-12", aula: m.clase.aula, usuario: e.usuario, curso: "5", juego: "pabellon", lugar: "pista", actividad: "mate-arena", evento: "partido",
      datos: '{"puntos":7,"dianas":3,"rescates":2}', id: "ef-4k2m9x1p", recibido: "2027-01-12 09:00",
    }]);
  });

  prueba("guardar: un envío sin elementos se contesta sin escribir", () => {
    const m = montar(tipo);
    m.conClase();
    const antes = m.contar().escrituras;
    const r = m.guardar(m.entrar(1).pase, []);
    assert.equal(r.ok, true);
    assert.equal(r.recibidos, 0);
    assert.equal(m.contar().escrituras, antes);
  });

  /* ── Errores (apartado 4.7) ── */
  prueba("error «formato»: lo que no se entiende", () => {
    const m = montar(tipo);
    m.conClase();
    for (const cuerpo of ["", "hola", "[1,2]", "null", '{"v":3}', '{"v":3,"accion":"borrar"}', '{"v":3,"accion":"guardar","juego":"lalupa","pase":"x"}']) {
      const r = m.pedir(cuerpo);
      assert.equal(r.ok, false, cuerpo);
      assert.equal(r.error, "formato", cuerpo);
      assert.equal(r.v, 3);
      assert.ok(r.mensaje && r.hora);
    }
    assert.equal(m.pedir({ v: 3, accion: "entrar", juego: "lalupa", aula: m.clase.aula, usuario: 7, clave: "x" }).error, "formato");
    assert.equal(m.pedir({ v: 3, accion: "entrar", juego: "lalupa", aula: m.clase.aula, usuario: "lince-27", clave: "x".repeat(41) }).error, "formato");
  });

  prueba("error «version»: los protocolos 1 y 2 no se aceptan", () => {
    const m = montar(tipo);
    m.conClase();
    const viejos = [
      { app: "lalupa", classCode: "5B", type: "batch", items: [{ id: "x", type: "grade", payload: { studentId: "ana" } }] },   // protocolo 2
      { app: "multiplicopolis", classCode: "5B", type: "ping" },                                                             // protocolo 1
      { v: 2, accion: "hola" }, { v: "3", accion: "hola" }, { v: 4, accion: "hola" },
    ];
    for (const cuerpo of viejos) {
      const r = m.pedir(cuerpo);
      assert.equal(r.ok, false);
      assert.equal(r.error, "version");
      assert.equal(r.v, 3);
    }
    for (const nombre of ["Alumnos", "Notas", "Evidencias"]) assert.equal(m.tabla(nombre).filter(f => f.usuario === "ana").length, 0);
  });

  prueba("error «juego»: juego desconocido", () => {
    const m = montar(tipo);
    m.conClase();
    assert.equal(m.entrar(1, { juego: "tetris" }).error, "juego");
    assert.equal(m.guardar(m.entrar(1).pase, [nota()], { juego: "tetris" }).error, "juego");
    assert.equal(m.pedir({ v: 3, accion: "entrar", aula: m.clase.aula, usuario: "x", clave: "y" }).error, "juego");
  });

  prueba("error «aula»: clase que no existe o está cerrada", () => {
    const m = montar(tipo);
    m.conClase();
    const e = m.entrar(1);
    assert.equal(m.entrar(1, { aula: "9Z-aaaa" }).error, "aula");
    m.teclear("Clases", 1, "estado", "cerrada");
    m.perderMemoria();
    assert.equal(m.entrar(1).error, "aula");
    assert.equal(m.pedir({ v: 3, accion: "lista", aula: m.clase.aula }).error, "aula");
    // Una clase cerrada deja de poder guardar aunque el permiso no haya caducado.
    assert.equal(m.guardar(e.pase, [nota()]).error, "aula");
    assert.equal(m.tabla("Notas").length, 0);
  });

  prueba("error «pase»: permiso inventado, manipulado, caducado o de otro tipo", () => {
    const m = montar(tipo);
    m.conClase();
    const e = m.entrar(1);
    const otro = m.entrar(2);
    const [cuerpo, firma] = e.pase.split(".");
    const cuerpoDeOtro = otro.pase.split(".")[0];
    const falsos = ["", "abc", "abc.def", cuerpo + ".", cuerpoDeOtro + "." + firma, e.pase.slice(0, -1) + (e.pase.endsWith("A") ? "B" : "A"), cuerpo + "x." + firma];
    for (const pase of falsos) {
      const r = m.guardar(pase, [nota()]);
      assert.equal(r.ok, false, pase);
      assert.equal(r.error, "pase", pase);
    }
    // Un resguardo no vale como pase, ni un pase como resguardo.
    assert.equal(m.guardar(e.resguardo, [nota()]).error, "pase");
    assert.equal(m.guardar(e.pase, [nota()], { resguardo: true }).error, "pase");
    assert.equal(m.pedir({ v: 3, accion: "guardar", juego: "lalupa", items: [nota()] }).error, "pase");
    assert.equal(m.tabla("Notas").length, 0);
    // El pase dura dos horas…
    m.avanzar(2 * 3600 * 1000 - 1000);
    assert.equal(m.guardar(e.pase, [nota()]).ok, true);
    m.avanzar(2000);
    assert.equal(m.guardar(e.pase, [nota("r-otra-nota")]).error, "pase");
    // …y el resguardo, cinco semanas: una clase que vuelve a los siete días justos (o después de unas vacaciones)
    // todavía puede subir lo que dejó pendiente.
    m.avanzar(30000);
    assert.equal(m.guardar(e.resguardo, [nota("r-otra-nota")], { resguardo: true }).ok, true);
    m.avanzar(7 * 86400 * 1000 + 10 * 60000);
    assert.equal(m.guardar(e.resguardo, [nota("r-a-la-semana")], { resguardo: true }).ok, true, "siete días y diez minutos después, sigue valiendo");
    m.avanzar(21 * 86400 * 1000);
    assert.equal(m.guardar(e.resguardo, [nota("r-tras-vacaciones")], { resguardo: true }).ok, true);
    m.avanzar(7 * 86400 * 1000);
    assert.equal(m.guardar(e.resguardo, [nota("r-una-mas")], { resguardo: true }).error, "pase", "a los treinta y cinco días caduca");
  });

  prueba("error «despacio»: dos envíos del mismo usuario en menos de veinte segundos", () => {
    const m = montar(tipo);
    m.conClase();
    const e = m.entrar(1), otro = m.entrar(2);
    assert.equal(m.guardar(e.pase, [nota("r-primera")]).ok, true);
    m.avanzar(5000);
    const r = m.guardar(e.pase, [nota("r-segunda")]);
    assert.equal(r.error, "despacio");
    assert.equal(r.espera, 15);
    assert.equal(m.guardar(otro.pase, [nota("r-segunda")]).ok, true, "el freno es por usuario");
    m.avanzar(15000);
    assert.equal(m.guardar(e.pase, [nota("r-segunda")]).ok, true);
    assert.equal(m.tabla("Notas").length, 3);
  });

  prueba("error «grande»: más de 40 elementos o más de un millón de caracteres", () => {
    const m = montar(tipo);
    m.conClase();
    const e = m.entrar(1);
    assert.equal(m.guardar(e.pase, Array.from({ length: 41 }, (_, i) => evidencia("ev-numero-" + i))).error, "grande");
    const gordo = JSON.stringify({ v: 3, accion: "guardar", juego: "lalupa", pase: e.pase, items: [partida("g-0001", { datos: { relleno: "x".repeat(1000001) } })] });
    assert.equal(m.pedir(gordo).error, "grande");
    assert.equal(m.tabla("Partidas").length, 0);
  });

  prueba("error «cerrado»: el curso está cerrado", () => {
    const m = montar(tipo);
    m.conClase();
    const e = m.entrar(1);
    m.maestro("cerrarCurso", {});
    assert.equal(m.pedir({ v: 3, accion: "hola" }).abierto, false);
    assert.equal(m.entrar(1).error, "cerrado");
    assert.equal(m.guardar(e.pase, [nota()]).error, "cerrado");
    assert.equal(m.pedir({ v: 3, accion: "lista", aula: m.clase.aula }).error, "cerrado");
    assert.equal(m.tabla("Notas").length, 0);
  });

  prueba("error «interno»: un libro sin preparar lo dice, sin detalles del fallo", () => {
    const m = montar(tipo);
    const r = m.pedir({ v: 3, accion: "hola" });
    assert.equal(r.ok, false);
    assert.equal(r.error, "interno");
    assert.match(r.mensaje, /Preparar/);
    assert.deepEqual(Object.keys(r).sort(), ["error", "hora", "mensaje", "ok", "v"]);
  });

  prueba("toda respuesta trae «ok», la versión y la hora de la hoja", () => {
    const m = montar(tipo);
    m.conClase();
    const respuestas = [m.pedir({ v: 3, accion: "hola" }), m.pedir("basura"), m.entrar(1), m.entrar(1, { clave: "mala" }), m.pedir({ v: 3, accion: "lista", aula: "x" })];
    for (const r of respuestas) {
      assert.equal(typeof r.ok, "boolean");
      assert.equal(r.v, 3);
      assert.match(r.hora, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
      if (!r.ok) assert.equal(typeof r.mensaje, "string");
    }
  });
}
