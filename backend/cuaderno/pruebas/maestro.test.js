// Las hojas y lo que hace el maestro: preparar, columnas, resumen, copia y borrado de un alumno
// (diseño, apartados 2.1, 2.11, 3.11, 4.8 y 9.5). Por el núcleo y por el archivo .gs.
import test from "node:test";
import assert from "node:assert/strict";
import { montar, MONTAJES, nota, destreza, sesion, evidencia, partida } from "./montaje.js";

const guardar = (m, ...args) => { m.avanzar(21000); return m.guardar(...args); };
// Lo que «Actualizar resumen» devuelve desde siempre, sin las cuentas añadidas después.
const sinExtras = r => ({ filas: r.filas, nuevas: r.nuevas, cambiadas: r.cambiadas, sinFechas: r.sinFechas });
const CABECERAS = {
  Clases: ["aula", "curso", "estado", "t1_hasta", "t2_hasta", "de_casa", "propuestas", "creada", "alumnos"],
  Alumnos: ["usuario", "iniciales", "lista", "aula", "curso", "estado", "figura", "alta", "desbloquear"],
  Accesos: ["usuario", "huella", "cambiada", "cerrado", "bloqueos"],
  Notas: ["fecha", "aula", "usuario", "curso", "juego", "area", "codigo", "criterio", "nota", "calificacion", "aciertos", "intentos", "tipo", "titulo", "donde", "en_pareja", "sello", "cambios", "id", "recibido", "cuenta", "nota_maestro"],
  Destrezas: ["aula", "usuario", "curso", "juego", "area", "destreza", "nombre", "nivel", "estado", "aciertos", "intentos", "dias", "ultimo_dia", "actualizado", "sumados", "nivel_maestro"],
  Sesiones: ["fecha", "aula", "usuario", "curso", "juego", "donde", "minutos", "actividades", "respuestas", "aciertos", "en_pareja", "id", "recibido"],
  Evidencias: ["fecha", "aula", "usuario", "curso", "juego", "lugar", "actividad", "evento", "datos", "id", "recibido"],
  Partidas: ["aula", "usuario", "juego", "hueco", "avance", "actualizado", "guardado", "datos"],
  Resumen: ["aula", "usuario", "iniciales", "curso", "area", "codigo", "criterio", "trimestre", "juego", "n_notas", "media", "del_juego", "nota", "calificacion", "origen", "actualizado", "nota_maestro", "copiada"],
  Avisos: ["fecha", "tipo", "aula", "usuario", "juego", "veces", "detalle"],
};

for (const tipo of MONTAJES) {
  const prueba = (nombre, fn) => test(`[${tipo}] ${nombre}`, fn);

  prueba("«Preparar» crea las diez pestañas con las cabeceras del diseño, columna a columna", () => {
    const m = montar(tipo);
    const r = m.maestro("preparar", {});
    assert.deepEqual(r.creadas, Object.keys(CABECERAS));
    assert.equal(r.secretos, true);
    assert.equal(r.fin, "2027-09-30");
    for (const [nombre, cabecera] of Object.entries(CABECERAS)) assert.deepEqual(m.cabecera(nombre), cabecera, nombre);
    for (const secreto of ["ingrediente", "firma", "credencial", "libro"]) assert.ok(m.secreto(secreto), secreto);
    assert.ok(m.secreto("ingrediente").length >= 40 && m.secreto("firma").length >= 40 && m.credencial().length >= 32);
    assert.notEqual(m.secreto("ingrediente"), m.secreto("firma"));
  });

  prueba("«Preparar» otra vez no cambia nada: ni los secretos, ni las pestañas, ni la fecha de fin", () => {
    const m = montar(tipo);
    m.maestro("preparar", { fin: "2027-07-15" });
    m.conClase();
    const e = m.entrar(1);
    guardar(m, e.pase, [nota()]);
    const antes = { ingrediente: m.secreto("ingrediente"), firma: m.secreto("firma"), credencial: m.credencial(), libro: m.secreto("libro"), notas: m.matriz("Notas"), alumnos: m.matriz("Alumnos") };
    const r = m.maestro("preparar", {});
    assert.deepEqual(r.creadas, []);
    assert.equal(r.secretos, false);
    assert.equal(r.fin, "2027-07-15");
    assert.deepEqual({ ingrediente: m.secreto("ingrediente"), firma: m.secreto("firma"), credencial: m.credencial(), libro: m.secreto("libro"), notas: m.matriz("Notas"), alumnos: m.matriz("Alumnos") }, antes);
    assert.equal(guardar(m, e.pase, [nota("r-otra")]).ok, true, "los pases de antes siguen valiendo");
    assert.throws(() => m.maestro("preparar", { fin: "pronto" }), /No entiendo esa fecha/);
  });

  prueba("la fecha de fin de curso se comprueba: ni pasada, ni de otro año, ni cambiada en silencio; y se puede corregir", () => {
    // Hoy es 12 de enero de 2027. Una fecha ya pasada haría que cada dispositivo borrase su conexión al abrir un juego.
    const m = montar(tipo);
    assert.throws(() => m.maestro("preparar", { fin: "2025-09-30" }), /ya ha pasado/);
    assert.throws(() => m.maestro("preparar", { fin: "30/09/2026" }), /ya ha pasado/);
    assert.throws(() => m.maestro("preparar", { fin: "2029-09-30" }), /más de catorce meses/);
    assert.throws(() => m.maestro("preparar", { fin: "31/02/2027" }), /No entiendo esa fecha/);
    assert.equal(m.secreto("ingrediente"), undefined, "con una fecha que no vale no se prepara nada");
    // Escrita a la española se entiende, y es la que queda.
    assert.equal(m.maestro("preparar", { fin: "30/06/2027" }).fin, "2027-06-30");
    assert.equal(m.pedir({ v: 3, accion: "hola" }).fin, "2027-06-30");
    // Y se puede cambiar después.
    assert.deepEqual(m.maestro("cambiarFin", { fin: "30/09/2027" }), { fin: "2027-09-30" });
    assert.equal(m.pedir({ v: 3, accion: "hola" }).fin, "2027-09-30");
    assert.throws(() => m.maestro("cambiarFin", { fin: "2026-09-30" }), /ya ha pasado/);
    assert.throws(() => m.maestro("cambiarFin", { fin: "" }), /No entiendo esa fecha/);
    assert.equal(m.maestro("estadoDelLibro", undefined).fin, "2027-09-30");
    // Una fecha a menos de un mes es casi siempre un error al teclear: no se guarda sin confirmarla.
    assert.throws(() => m.maestro("cambiarFin", { fin: "13/01/2027" }), /queda a menos de un mes.*¿Es de verdad esa\?/);
    assert.equal(m.maestro("estadoDelLibro", undefined).fin, "2027-09-30", "sin confirmar no cambia");
    assert.deepEqual(m.maestro("cambiarFin", { fin: "13/01/2027", confirmada: true }), { fin: "2027-01-13" });
  });

  prueba("las fechas de los trimestres se ponen con una orden que las comprueba: que se entienden, su orden y que caen en el curso", () => {
    const m = montar(tipo);
    m.maestro("preparar", {});
    const clase = m.clase = m.maestro("nuevaClase", { grupo: "5B", curso: 5, alumnos: 2, reserva: 0 });
    const poner = (t1, t2) => m.maestro("ponerTrimestres", { aula: clase.aula, t1, t2 });
    assert.throws(() => poner("", "19/03/2027"), /Faltan las dos fechas/);
    assert.throws(() => poner("22 de diciembre", "19/03/2027"), /No entiendo la fecha del primer trimestre \(«22 de diciembre»\)/);
    assert.throws(() => poner("22/12/2026", "31/02/2027"), /No entiendo la fecha del segundo trimestre/);
    assert.throws(() => poner("19/03/2027", "22/12/2026"), /tiene que acabar antes que el segundo.*¿Están cambiadas de sitio\?/);
    assert.throws(() => poner("22/12/2026", "19/03/2028"), /antes del fin de curso \(2027-09-30\)/);
    assert.throws(() => poner("22/12/2025", "19/03/2026"), /de hace casi un año o más/);
    assert.throws(() => m.maestro("ponerTrimestres", { aula: "9Z-aaaa2222", t1: "22/12/2026", t2: "19/03/2027" }), /No hay ninguna clase con ese código/);
    assert.deepEqual([m.filas("Clases")[0].t1_hasta, m.filas("Clases")[0].t2_hasta], ["", ""], "con una fecha que no vale no se escribe nada");
    // Escritas de las formas corrientes se entienden, y quedan guardadas como texto de fecha.
    assert.deepEqual(poner("22/12/26", "19-03-2027"), { aula: clase.aula, t1: "2026-12-22", t2: "2027-03-19" });
    assert.deepEqual([m.filas("Clases")[0].t1_hasta, m.filas("Clases")[0].t2_hasta], ["2026-12-22", "2027-03-19"]);
    // Valen al momento: la entrada ya dice el trimestre (12 de enero: el segundo).
    assert.equal(m.entrar(1).trimestre, 2);
  });

  prueba("Resumen: fechas de trimestre escritas a mano y mal no cuentan como buenas, y el aviso dice qué les pasa", () => {
    const m = montar(tipo);
    m.conClase();
    const a = m.entrar(1);
    guardar(m, a.pase, [nota("r-febrero", { aciertos: 7, intentos: 10 }), sesion()]);
    // Cambiadas de sitio: antes el programa las aceptaba, y una nota de enero contaba en el primer trimestre.
    m.teclear("Clases", 1, "t1_hasta", "2027-03-19");
    m.teclear("Clases", 1, "t2_hasta", "2026-12-22");
    m.maestro("olvidarRecuerdos", undefined);
    let r = m.maestro("actualizarResumen", undefined);
    assert.deepEqual([r.filas, r.sinFechas, r.fechas[m.clase.aula]], [0, [m.clase.aula], "orden"]);
    assert.match(m.filas("Avisos").find(f => f.tipo === "trimestres").detalle, /están cambiadas de sitio/);
    assert.equal(m.entrar(1).trimestre, null, "sin fechas buenas no hay trimestre");
    // Escritas de una forma que no se entiende: no «faltan», están mal.
    m.teclear("Clases", 1, "t1_hasta", "22 de diciembre");
    m.teclear("Clases", 1, "t2_hasta", "2027-03-19");
    m.maestro("olvidarRecuerdos", undefined);
    r = m.maestro("actualizarResumen", undefined);
    assert.equal(r.fechas[m.clase.aula], "mal");
    assert.match(m.filas("Avisos").find(f => f.tipo === "trimestres").detalle, /está escrita de una forma que no entiendo/);
    // Vacías: faltan.
    m.teclear("Clases", 1, "t1_hasta", "");
    m.maestro("olvidarRecuerdos", undefined);
    assert.equal(m.maestro("actualizarResumen", undefined).fechas[m.clase.aula], "faltan");
    // Puestas con la orden, el resumen sale.
    m.maestro("ponerTrimestres", { aula: m.clase.aula, t1: "22/12/2026", t2: "19/03/2027" });
    r = m.maestro("actualizarResumen", undefined);
    assert.deepEqual([r.filas, r.sinFechas], [1, []]);
    assert.deepEqual(m.filas("Resumen").map(f => [f.trimestre, f.nota]), [[2, 7]]);
  });

  prueba("los enlaces de una clase: la puerta empieza por https, salvo la del servidor de pruebas de este ordenador", () => {
    const m = montar(tipo);
    const clase = m.conClase();
    const juego = "http://localhost:4321/backend/cuaderno/ejemplo/";
    const local = m.maestro("enlacesDeClase", { aula: clase.aula, puerta: "http://127.0.0.1:8911/exec", juego });
    assert.equal(local.paraFamilias, juego + "#cuaderno=3&puerta=" + encodeURIComponent("http://127.0.0.1:8911/exec") + "&aula=" + clase.aula);
    assert.ok(local.delAula.endsWith("&credencial=" + m.credencial()));
    assert.equal(m.maestro("enlacesDeClase", { aula: clase.aula, puerta: "http://localhost:8787/exec", juego }).finalDeLaPuerta, "787");
    // Cuando algo no vale, el mensaje dice qué dirección es y por qué.
    assert.throws(() => m.maestro("enlacesDeClase", { aula: clase.aula, puerta: "http://ejemplo.invalid/exec", juego }), /La dirección de la puerta \(«http:\/\/ejemplo\.invalid\/exec»\) no vale: tiene que empezar por https/);
    assert.throws(() => m.maestro("enlacesDeClase", { aula: clase.aula, puerta: "", juego }), /Falta la dirección de la puerta/);
    assert.throws(() => m.maestro("enlacesDeClase", { aula: clase.aula, puerta: "https://script.google.com/macros/s/INVENTADA/exec", juego: "" }), /Falta la dirección del juego/);
    assert.throws(() => m.maestro("enlacesDeClase", { aula: clase.aula, puerta: "https://script.google.com/macros/s/INVENTADA/exec", juego: "mi juego" }), /La dirección del juego \(«mi juego»\) no vale/);
  });

  prueba("un libro que es una copia (huellas sin secretos) se detecta y no se toca", () => {
    const m = montar(tipo);
    const clase = m.conClase();
    const antes = m.matriz("Accesos");
    // «Hacer una copia» de un libro copia las celdas, pero no la caja de secretos.
    if (tipo === "gs") m.doble.propiedades.clear(); else m.base.secretos.clear();
    const r = m.maestro("preparar", {});
    assert.equal(r.copia, true);
    assert.match(r.mensaje, /copia/);
    assert.equal(m.secreto("ingrediente"), undefined, "no se generan secretos sin que el maestro lo diga");
    assert.deepEqual(m.matriz("Accesos"), antes);
    assert.equal(m.pedir({ v: 3, accion: "hola" }).error, "interno");
    // Si el maestro acepta, nacen secretos nuevos; las contraseñas viejas no valen hasta volver a generar las tarjetas.
    assert.equal(m.maestro("preparar", { aceptarCopia: true }).secretos, true);
    assert.equal(m.entrar(1).error, "clave");
    const nuevas = m.maestro("regenerarTarjetas", { aula: clase.aula });
    assert.equal(m.entrar(1, { tarjeta: nuevas.tarjetas[0] }).ok, true);
  });

  prueba("el programa actualizado con una columna más: la pestaña sigue en su sitio, con sus filas y las columnas del maestro", () => {
    const m = montar(tipo);
    m.conClase();
    const a = m.entrar(1);
    guardar(m, a.pase, [nota("r-antes", { sello: 2 }), destreza()]);
    m.teclear("Notas", 1, "nota_maestro", 7);
    m.teclear("Notas", 1, "cuenta", "no");
    m.teclear("Destrezas", 1, "nivel_maestro", 2);
    // Llega una versión nueva del programa con una columna más en Notas y otra en Destrezas.
    const P = m.pestanasDelPrograma();
    const antes = { notas: P.Notas.programa.slice(), destrezas: P.Destrezas.programa.slice() };
    P.Notas.programa.splice(P.Notas.programa.indexOf("sello") + 1, 0, "novedad");
    P.Destrezas.programa.push("otra_novedad");
    try {
      // Leer (entrar) funciona aunque la columna todavía no esté.
      m.avanzar(60000);
      const b = m.entrar(1);
      assert.equal(b.ok, true);
      assert.equal(b.destrezas[0].nivel, 2);
      // Al guardar, el programa inserta su columna justo donde le toca, antes de las del maestro.
      assert.equal(guardar(m, b.pase, [nota("r-despues", { sello: 4 }), destreza("tabla-7")]).recibidos, 2);
      assert.deepEqual(m.cabecera("Notas"), [...CABECERAS.Notas.slice(0, 17), "novedad", ...CABECERAS.Notas.slice(17)]);
      assert.deepEqual(m.cabecera("Destrezas"), [...CABECERAS.Destrezas.slice(0, 15), "otra_novedad", "nivel_maestro"]);
      const filas = m.filas("Notas");
      assert.equal(filas.length, 2, "no se ha apartado ni vaciado la pestaña");
      assert.deepEqual([filas[0].id, filas[0].sello, filas[0].cambios, filas[0].cuenta, filas[0].nota_maestro, filas[0].recibido], ["r-antes", 2, 0, "no", 7, "2027-01-12 09:00"]);
      assert.deepEqual([filas[1].id, filas[1].sello, filas[1].cambios, filas[1].cuenta, filas[1].nota_maestro], ["r-despues", 4, 0, "", ""]);
      assert.equal(m.filas("Destrezas")[0].nivel_maestro, 2);
      assert.ok(!m.existe("Notas (formato antiguo)"));
      assert.equal(Object.keys(CABECERAS).every(n => m.existe(n)), true);
      // Y a partir de ahí la columna nueva es «conocida»: si desaparece, es un error, no se vuelve a insertar.
      m.ponerCabecera("Notas", "novedad", "borrada");
      assert.equal(guardar(m, b.pase, [nota("r-tercera")]).error, "columnas");
    } finally { P.Notas.programa.splice(0, P.Notas.programa.length, ...antes.notas); P.Destrezas.programa.splice(0, P.Destrezas.programa.length, ...antes.destrezas); }
  });

  prueba("si alguien cambia el nombre de una cabecera del programa: error «columnas», no se escribe en ninguna pestaña y se apunta", () => {
    const m = montar(tipo);
    m.conClase();
    const a = m.entrar(1);
    guardar(m, a.pase, [nota("r-antes")]);
    m.ponerCabecera("Notas", "codigo", "criterio completo");
    const r = guardar(m, a.pase, [nota("r-despues"), sesion(), evidencia(), partida()]);
    assert.equal(r.ok, false);
    assert.equal(r.error, "columnas");
    assert.equal(r.pestana, "Notas");
    assert.match(r.mensaje, /cabeceras/);
    assert.equal(m.tabla("Notas").length, 1, "la pestaña no se aparta ni se toca");
    for (const pestana of ["Sesiones", "Evidencias", "Partidas"]) assert.equal(m.tabla(pestana).length, 0, "o entra todo el envío o no entra nada: " + pestana);
    const aviso = m.filas("Avisos").find(f => f.tipo === "columnas");
    assert.match(aviso.detalle, /«Notas»/);
    assert.throws(() => m.maestro("preparar", {}), e => e.codigoCuaderno === "columnas" || /columnas|cabeceras/.test(e.message));
    // Al devolverle su nombre, lo pendiente entra con el reintento.
    m.ponerCabecera("Notas", "criterio completo", "codigo");
    assert.equal(guardar(m, a.pase, [nota("r-despues"), sesion(), evidencia(), partida()]).recibidos, 4);
  });

  prueba("el maestro ordena las filas al revés y mete una columna suya en medio: el programa sigue encontrando lo suyo", () => {
    const m = montar(tipo);
    m.conClase();
    const a = m.entrar(1), b = m.entrar(2);
    guardar(m, a.pase, [nota("r-uno", { aciertos: 5, intentos: 10 }), nota("r-dos"), sesion("20270112-aaaa", { minutos: 10 })]);
    guardar(m, b.pase, [nota("r-uno"), sesion("20270112-aaaa", { minutos: 5 })]);
    m.invertirFilas("Notas");
    m.invertirFilas("Sesiones");
    m.invertirFilas("Alumnos");
    m.insertarColumnaDelMaestro("Notas", 4, "mis apuntes");
    m.insertarColumnaDelMaestro("Sesiones", 1, "visto");
    m.teclear("Notas", 1, "mis apuntes", "repasar con calma");
    m.perderMemoria();
    // Reenvíos y cambios: cada cosa va a su fila aunque ya no esté donde estaba.
    assert.equal(guardar(m, a.pase, [nota("r-uno", { aciertos: 10, intentos: 10, sello: 4 }), sesion("20270112-aaaa", { minutos: 25 }), nota("r-tres")]).recibidos, 3);
    const notas = m.filas("Notas");
    assert.equal(notas.length, 4);
    const laDeA = notas.find(f => f.usuario === a.usuario && f.id === "r-uno"), laDeB = notas.find(f => f.usuario === b.usuario && f.id === "r-uno");
    assert.deepEqual([laDeA.nota, laDeA.cambios, laDeA.sello], [5, 1, 4]);
    assert.deepEqual([laDeB.nota, laDeB.cambios, laDeB.sello], [9, 0, ""]);
    assert.equal(notas[0]["mis apuntes"], "repasar con calma", "la columna del maestro no se pisa");
    assert.equal(notas[3].id, "r-tres");
    assert.equal(notas[3]["mis apuntes"], "");
    assert.equal(notas[3].usuario, a.usuario);
    assert.deepEqual(m.filas("Sesiones").map(f => [f.usuario, f.minutos]).sort(), [[a.usuario, 25], [b.usuario, 5]].sort());
    assert.equal(m.entrar(1).ok, true);
  });

  prueba("Resumen: media por alumno, criterio, trimestre y juego; qué cuenta; la nota del maestro; los medios suben", () => {
    const m = montar(tipo);
    m.conClase();
    m.teclear("Clases", 1, "t1_hasta", "2027-01-08");
    m.perderMemoria();
    const a = m.entrar(1), b = m.entrar(2);
    guardar(m, a.pase, [
      nota("r-01", { aciertos: 9, intentos: 10 }), nota("r-02", { aciertos: 8, intentos: 10 }), nota("r-03", { aciertos: 7, intentos: 10 }), nota("r-04", { aciertos: 15, intentos: 20 }),
      nota("r-05", { aciertos: 1, intentos: 10, clase: "inicial" }),                 // la prueba inicial no cuenta
      nota("r-06", { aciertos: 1, intentos: 10 }),                                   // el maestro dirá que no cuenta
      nota("r-07", { aciertos: 2, intentos: 10, codigo: "LCL.5.9.1" }),              // el maestro la corregirá a 6
      nota("r-08", { aciertos: 3, intentos: 10, codigo: "" }),                       // sin criterio: no entra en el resumen
      { ...nota("r-09", { aciertos: 10, intentos: 10 }), cuando: "2027-01-05T10:00:00Z" },   // primer trimestre
      nota("r-10", { aciertos: 10, intentos: 10, antes: true }),                     // de un perfil antiguo: no cuenta
      sesion(),
    ]);
    guardar(m, b.pase, [nota("r-01", { aciertos: 9, intentos: 20 }), sesion()]);     // 4,5 → un 5, Suficiente
    const filaDe = id => m.tabla("Notas").findIndex(f => f.id === id && f.usuario === a.usuario) + 1;
    m.teclear("Notas", filaDe("r-06"), "cuenta", "No");
    m.teclear("Notas", filaDe("r-07"), "nota_maestro", 6);
    const r = m.maestro("actualizarResumen", undefined);
    assert.deepEqual(sinExtras(r), { filas: 4, nuevas: 4, cambiadas: 0, sinFechas: [] });
    const resumen = m.filas("Resumen");
    const comun = { aula: m.clase.aula, iniciales: "", curso: "5", area: "LCL", juego: "lalupa", del_juego: "", origen: "media", actualizado: "2027-01-12", nota_maestro: "", copiada: "" };
    assert.deepEqual(resumen, [
      { ...comun, usuario: a.usuario, codigo: "LCL.5.5.1", criterio: "5.1.a", trimestre: 2, n_notas: 4, media: 7.9, nota: 8, calificacion: "NT" },
      { ...comun, usuario: a.usuario, codigo: "LCL.5.9.1", criterio: "9.1.a", trimestre: 2, n_notas: 1, media: 6, nota: 6, calificacion: "BI" },
      { ...comun, usuario: a.usuario, codigo: "LCL.5.5.1", criterio: "5.1.a", trimestre: 1, n_notas: 1, media: 10, nota: 10, calificacion: "SB" },
      { ...comun, usuario: b.usuario, codigo: "LCL.5.5.1", criterio: "5.1.a", trimestre: 2, n_notas: 1, media: 4.5, nota: 5, calificacion: "SU" },
    ]);
    // Repetirlo no cambia nada.
    assert.deepEqual(sinExtras(m.maestro("actualizarResumen", undefined)), { filas: 4, nuevas: 0, cambiadas: 0, sinFechas: [] });
    assert.equal(m.tabla("Resumen").length, 4);
    // El maestro decide en su columna, ordena la tabla y llega una nota más: la fila se actualiza en su sitio.
    m.teclear("Resumen", 1, "nota_maestro", 9);
    m.teclear("Resumen", 1, "copiada", "2027-03-20");
    m.invertirFilas("Resumen");
    guardar(m, a.pase, [nota("r-11", { aciertos: 2, intentos: 10 }), nota("r-12", { aciertos: 1, intentos: 10, clase: "inicial" })]);
    m.teclear("Notas", m.tabla("Notas").findIndex(f => f.id === "r-12") + 1, "cuenta", "Sí ");   // con espacio, escrito a mano
    m.avanzar(24 * 3600 * 1000);
    assert.deepEqual(sinExtras(m.maestro("actualizarResumen", undefined)), { filas: 4, nuevas: 0, cambiadas: 1, sinFechas: [] });
    const cambiada = m.filas("Resumen").find(f => f.usuario === a.usuario && f.codigo === "LCL.5.5.1" && f.trimestre === 2);
    // (9 + 8 + 7 + 7,5 + 2 + 1) / 6 = 5,75 → media 5,8 → nota 6
    assert.deepEqual([cambiada.n_notas, cambiada.media, cambiada.nota, cambiada.calificacion, cambiada.nota_maestro, cambiada.actualizado], [6, 5.8, 6, "BI", 9, "2027-01-13"]);
    assert.ok(cambiada.copiada, "lo que el maestro escribió en «copiada» sigue ahí");
    assert.equal(m.tabla("Resumen").length, 4);
    // Si el maestro quita todas las notas de un criterio, su fila se queda, vacía.
    m.teclear("Notas", filaDe("r-07"), "cuenta", "no");
    m.maestro("actualizarResumen", undefined);
    const vacia = m.filas("Resumen").find(f => f.codigo === "LCL.5.9.1");
    assert.deepEqual([vacia.n_notas, vacia.media, vacia.nota, vacia.calificacion, vacia.origen], ["", "", "", "", ""]);
  });

  prueba("Resumen: la nota que propone el juego va en su columna y manda sobre la media; sin fechas de trimestre no se calcula", () => {
    const m = montar(tipo);
    m.conClase({ grupo: "3A", curso: 3, propuestas: "matemopolis" });
    const sinFechas = m.maestro("nuevaClase", { grupo: "4C", curso: 4, alumnos: 1, reserva: 0 });
    const a = m.entrar(1, { juego: "matemopolis" });
    guardar(m, a.pase, [
      { id: "propuesta-MAT.3.1.2-t2", tipo: "nota", datos: { codigo: "MAT.3.1.2", clase: "propuesta", nota: 6, titulo: "Nota del trimestre" } },
      { id: "propuesta-MAT.3.1.1-t2", tipo: "nota", datos: { codigo: "MAT.3.1.1", clase: "propuesta", nota: null } },    // «sin nota»
      nota("r-practica", { codigo: "MAT.3.1.2", aciertos: 10, intentos: 10 }),
    ], { juego: "matemopolis" });
    const otro = m.entrar(1, { juego: "matemopolis", aula: sinFechas.aula, tarjeta: sinFechas.tarjetas[0] });
    guardar(m, otro.pase, [nota("r-sin-fechas", { codigo: "MAT.4.1.2" })], { juego: "matemopolis" });
    const r = m.maestro("actualizarResumen", undefined);
    assert.deepEqual(r.sinFechas, [sinFechas.aula]);
    const [fila] = m.filas("Resumen");
    assert.equal(m.tabla("Resumen").length, 1);
    // El juego dice 6 y la única nota de ese criterio es un 10: se separan cuatro puntos. La del juego va en su
    // columna, pero NO se da por buena: «nota» queda vacía y «origen» dice «revisar», hasta que decida el maestro.
    assert.deepEqual([fila.codigo, fila.criterio, fila.trimestre, fila.juego, fila.n_notas, fila.media, fila.del_juego, fila.nota, fila.calificacion, fila.origen], ["MAT.3.1.2", "1.2.a", 2, "matemopolis", 1, 10, 6, "", "", "revisar"]);
    assert.ok(m.filas("Avisos").some(f => f.tipo === "trimestres" && f.aula === sinFechas.aula));
    assert.equal(r.separadas, 1);
    const aviso = m.filas("Avisos").find(f => f.tipo === "propuesta");
    assert.deepEqual([aviso.usuario, aviso.juego, aviso.veces], [a.usuario, "matemopolis", 1]);
    assert.match(aviso.detalle, /se separan 3 puntos o más\. No se da por buena: decide tú en «nota_maestro»\. MAT\.3\.1\.2 \(trimestre 2\): el juego dice 6 y la media de sus notas es 10/);
    // Repetir el resumen no hace crecer la cuenta.
    m.maestro("actualizarResumen", undefined);
    assert.equal(m.filas("Avisos").filter(f => f.tipo === "propuesta").length, 1);
    assert.equal(m.filas("Avisos").find(f => f.tipo === "propuesta").veces, 1);
    // Si la diferencia es pequeña y hay respaldo, la nota del juego manda sobre la media.
    guardar(m, a.pase, [{ id: "propuesta-MAT.3.1.2-t2", tipo: "nota", datos: { codigo: "MAT.3.1.2", clase: "propuesta", nota: 8 } }], { juego: "matemopolis" });
    m.maestro("actualizarResumen", undefined);
    const despues = m.filas("Resumen")[0];
    assert.deepEqual([despues.n_notas, despues.media, despues.del_juego, despues.nota, despues.calificacion, despues.origen], [1, 10, 8, 8, "NT", "juego"]);
  });

  prueba("Resumen: una sola fila mandada «como Matemópolis» no elige la nota de nadie", () => {
    // Una clase que usa Matemópolis. Un alumno saca su pase en La Lupa y manda, diciendo que es Matemópolis, un 10
    // ya calculado para un criterio en el que no tiene ni una nota ni una sesión de ese juego.
    const m = montar(tipo);
    m.conClase({ curso: 3, grupo: "3A", propuestas: "matemopolis" });
    const tramposo = m.entrar(1, { juego: "lalupa" }), honrado = m.entrar(2, { juego: "matemopolis" });
    const propuesta = (codigo, valor) => ({ id: "propuesta-" + codigo + "-t2", tipo: "nota", datos: { codigo, clase: "propuesta", nota: valor } });
    guardar(m, tramposo.pase, [propuesta("MAT.3.1.1", 10)], { juego: "matemopolis" });
    // Su compañero ha jugado de verdad: tiene sesión de Matemópolis en el aula, y su nota propuesta.
    guardar(m, honrado.pase, [sesion(), propuesta("MAT.3.1.1", 7)], { juego: "matemopolis" });
    const r = m.maestro("actualizarResumen", undefined);
    const fila = usuario => { const f = m.filas("Resumen").find(x => x.usuario === usuario); return [f.del_juego, f.nota, f.calificacion, f.origen]; };
    assert.deepEqual(fila(tramposo.usuario), [10, "", "", "revisar"], "el 10 se ve, pero no es la nota");
    assert.deepEqual(fila(honrado.usuario), [7, 7, "NT", "juego"]);
    assert.equal(r.solas, 1);
    const aviso = m.filas("Avisos").find(f => f.tipo === "propuesta-sola");
    assert.deepEqual([aviso.usuario, aviso.juego], [tramposo.usuario, "matemopolis"]);
    assert.match(aviso.detalle, /no tiene ninguna nota ni sesión de ese juego en el aula\. No se da por buena/);
    // En «Para Séneca» su casilla dice «revisar», no un número.
    const paraSeneca = m.matriz("Para Séneca");
    assert.deepEqual(paraSeneca[0], ["grupo", "aula", "trimestre", "usuario", "iniciales", "MAT.3.1.1"]);
    assert.equal(paraSeneca.find(f => f[3] === tramposo.usuario)[5], "revisar");
    assert.equal(paraSeneca.find(f => f[3] === honrado.usuario)[5], 7);
    // El maestro decide: escribe su nota en «nota_maestro» del Resumen, y esa es la que va a «Para Séneca».
    m.teclear("Resumen", m.tabla("Resumen").findIndex(f => f.usuario === tramposo.usuario) + 1, "nota_maestro", 4);
    m.maestro("actualizarResumen", undefined);
    assert.equal(m.matriz("Para Séneca").find(f => f[3] === tramposo.usuario)[5], 4);
  });

  prueba("Resumen: si cambia una nota que ya estaba pasada a Séneca, se avisa; y también de las notas que llegan con fecha atrasada", () => {
    const m = montar(tipo, { ahora: Date.UTC(2027, 0, 12, 8, 0, 0) });
    m.conClase();   // el primer trimestre acabó el 22 de diciembre
    const a = m.entrar(1);
    guardar(m, a.pase, [{ ...nota("r-diciembre", { aciertos: 3, intentos: 10 }), cuando: "2026-12-21T10:00:00Z" }, sesion("20261221-aaaa", { dia: "2026-12-21" })]);
    let r = m.maestro("actualizarResumen", undefined);
    assert.deepEqual(m.filas("Resumen").map(f => [f.trimestre, f.n_notas, f.nota, f.calificacion]), [[1, 1, 3, "IN"]]);
    assert.equal(r.copiadas, 0);
    m.teclear("Resumen", 1, "copiada", "sí");
    // Después llegan cuarenta notas de 10 con fecha del trimestre cerrado (dentro de las cinco semanas que se admiten).
    for (let tanda = 0; tanda < 2; tanda++) {
      guardar(m, a.pase, Array.from({ length: 20 }, (_, i) => ({ ...nota("r-tarde-" + tanda + "-" + i, { aciertos: 10, intentos: 10 }), cuando: "2026-12-21T10:00:00Z" })));
    }
    r = m.maestro("actualizarResumen", undefined);
    assert.deepEqual(m.filas("Resumen").map(f => [f.trimestre, f.n_notas, f.nota, f.copiada]), [[1, 41, 10, "sí"]]);
    assert.equal(r.copiadas, 1, "el mensaje final lo dice");
    const aviso = m.filas("Avisos").find(f => f.tipo === "copiada");
    assert.deepEqual([aviso.usuario, aviso.juego, aviso.veces], [a.usuario, "lalupa", 1]);
    assert.match(aviso.detalle, /ya habías pasado a Séneca.*ha cambiado después.*LCL\.5\.5\.1 \(trimestre 1\): era 3 y ahora sale 10/);
    // Y las notas con fecha de tres semanas antes de su llegada también quedan apuntadas, vengan de donde vengan.
    const atrasada = m.filas("Avisos").find(f => f.tipo === "atrasada");
    assert.deepEqual([atrasada.usuario, atrasada.veces, atrasada.fecha], [a.usuario, 41, "2027-01-12"]);
    assert.match(atrasada.detalle, /la más antigua, del 2026-12-21/);
    assert.equal(r.atrasadas, 1);
    // Repetir el resumen sin cambios no vuelve a avisar de la copiada.
    assert.equal(m.maestro("actualizarResumen", undefined).copiadas, 0);
    assert.equal(m.filas("Avisos").find(f => f.tipo === "copiada").veces, 1);
    if (tipo === "gs") {
      m.teclear("Resumen", 1, "nota", 2);   // como si hubiera vuelto a cambiar
      m.gs.llamar("menuActualizarResumen");
      assert.match(m.doble.ui.dichos.at(-1), /1 nota que ya habías pasado a Séneca \(columna «copiada»\) ha cambiado/);
    }
  });

  prueba("«Para Séneca»: una fila por alumno y trimestre, una columna por criterio y los juegos juntos; el número de lista solo si el maestro añade él la columna", () => {
    const m = montar(tipo);
    m.conClase({ alumnos: 3 });
    const [a, b] = [m.entrar(1), m.entrar(2)];
    // A: dos notas de La Lupa (9 y 6) y una de Multiplicópolis (3) en el mismo criterio; y otra de otro criterio.
    guardar(m, a.pase, [nota("r-0001", { aciertos: 9, intentos: 10 }), nota("r-0002", { aciertos: 6, intentos: 10 }), nota("r-0003", { codigo: "LCL.5.2.1", aciertos: 5, intentos: 10 }), sesion()]);
    guardar(m, a.pase, [nota("m-0001", { codigo: "LCL.5.5.1", aciertos: 3, intentos: 10 }), sesion("20270112-mmmm")], { juego: "multiplicopolis" });
    // B: una nota del primer trimestre y una de Verbópolis sin criterio (no entra en ningún sitio).
    guardar(m, b.pase, [{ ...nota("r-0004", { aciertos: 8, intentos: 10 }), cuando: "2026-12-21T10:00:00Z" }, sesion("20261221-bbbb", { dia: "2026-12-21" })]);
    guardar(m, b.pase, [nota("v-0001", { codigo: "" })], { juego: "verbopolis" });
    const r = m.maestro("actualizarResumen", undefined);
    assert.equal(r.paraSeneca, 6, "los tres alumnos de la clase, en cada uno de los dos trimestres con notas");
    const orden = m.clase.tarjetas.map(t => t.usuario).sort();
    let ps = m.matriz("Para Séneca");
    // Sin número de lista: en el buzón no entra (diseño, apartado 9.2).
    assert.deepEqual(ps[0], ["grupo", "aula", "trimestre", "usuario", "iniciales", "LCL.5.2.1", "LCL.5.5.1"]);
    assert.deepEqual(ps.slice(1).map(f => [f[2], f[3]]), [...orden.map(u => [1, u]), ...orden.map(u => [2, u])], "por trimestre y por orden alfabético de usuario, como la hoja del maestro");
    const casilla = (usuario, trimestre, codigo) => ps.find(f => f[ps[0].indexOf("usuario")] === usuario && f[ps[0].indexOf("trimestre")] === trimestre)[ps[0].indexOf(codigo)];
    assert.equal(casilla(a.usuario, 2, "LCL.5.5.1"), 6, "(9 + 6 + 3) / 3 = 6: la media de todas las notas, sean del juego que sean");
    assert.equal(casilla(a.usuario, 2, "LCL.5.2.1"), 5);
    assert.equal(casilla(b.usuario, 1, "LCL.5.5.1"), 8);
    assert.equal(casilla(b.usuario, 2, "LCL.5.5.1"), "", "sin notas, la casilla queda vacía");
    assert.ok(ps.slice(1).every(f => f[0] === "5B" && f[1] === m.clase.aula));
    // Si el maestro decide tener ahí el número de lista, añade ÉL una columna «lista» (donde sea) y la rellena. Desde
    // entonces el programa la pone la primera, la conserva, la repite en todos los trimestres y ordena por ella.
    m.insertarColumnaDelMaestro("Para Séneca", 3, "lista");
    ps = m.matriz("Para Séneca");
    const c = m.clase.tarjetas[2];   // el tercero no tiene ninguna nota
    const filaDe = usuario => ps.findIndex(f => f.includes(usuario));
    m.teclear("Para Séneca", filaDe(c.usuario), "lista", 1);
    m.teclear("Para Séneca", filaDe(a.usuario), "lista", 2);
    m.maestro("actualizarResumen", undefined);
    ps = m.matriz("Para Séneca");
    assert.deepEqual(ps[0].slice(0, 5), ["lista", "grupo", "aula", "trimestre", "usuario"]);
    assert.deepEqual(ps.slice(1).map(f => [f[0], f[3], f[4]]), [[1, 1, c.usuario], [2, 1, a.usuario], ["", 1, b.usuario], [1, 2, c.usuario], [2, 2, a.usuario], ["", 2, b.usuario]]);
    assert.equal(casilla(a.usuario, 2, "LCL.5.5.1"), 6, "las notas siguen en su sitio");
    // «Borrar a este alumno» también quita sus filas de aquí.
    assert.equal(m.maestro("borrarAlumno", { usuario: c.usuario }).borradas["Para Séneca"], 2);
    assert.ok(!m.matriz("Para Séneca").some(f => f[4] === c.usuario));
    // Si después hay menos filas o menos criterios, lo que sobra queda en blanco, no con datos viejos.
    m.teclear("Notas", m.tabla("Notas").findIndex(f => f.id === "r-0003") + 1, "cuenta", "no");
    m.maestro("actualizarResumen", undefined);
    ps = m.matriz("Para Séneca").filter(f => f.some(v => v !== ""));
    assert.deepEqual(ps[0].filter(v => v !== ""), ["lista", "grupo", "aula", "trimestre", "usuario", "iniciales", "LCL.5.5.1"]);
    assert.equal(ps.length, 5);
    if (tipo === "gs") assert.deepEqual(m.doble.hoja("Para Séneca").formulas(), []);
  });

  prueba("Resumen: dice cuántas notas se quedan fuera por no tener criterio", () => {
    const m = montar(tipo);
    m.conClase();
    const a = m.entrar(1);
    guardar(m, a.pase, [nota("r-con"), nota("r-sin-1", { codigo: "" }), nota("r-sin-2", { codigo: "" }), sesion()]);
    const r = m.maestro("actualizarResumen", undefined);
    assert.equal(r.filas, 1);
    assert.equal(r.sinCriterio, 2, "dos notas guardadas en «Notas» que no entran en el resumen");
    if (tipo === "gs") {
      m.gs.llamar("menuActualizarResumen");
      assert.match(m.doble.ui.dichos.at(-1), /2 notas de la pestaña Notas no entran en el resumen porque no tienen criterio/);
    }
  });

  prueba("Resumen: avisa de las notas sin sesión y de los días en que toda una clase llegó como «casa»", () => {
    const m = montar(tipo);
    m.conClase({ alumnos: 6 });
    for (let i = 1; i <= 6; i++) guardar(m, m.entrar(i, { enCasa: true }).pase, [sesion("20270112-ca0" + i)], { enCasa: true });
    guardar(m, m.entrar(1).pase, [nota("r-sin-sesion-1"), nota("r-sin-sesion-2")], { juego: "verbopolis" });
    m.maestro("actualizarResumen", undefined);
    m.maestro("actualizarResumen", undefined);   // repetirlo no hace crecer la cuenta
    const avisos = m.filas("Avisos");
    const sinSesion = avisos.find(f => f.tipo === "sin-sesion");
    assert.deepEqual([sinSesion.fecha, sinSesion.usuario, sinSesion.juego, sinSesion.veces], ["2027-01-12", m.clase.tarjetas[0].usuario, "verbopolis", 2]);
    const todoCasa = avisos.find(f => f.tipo === "todo-casa");
    assert.deepEqual([todoCasa.fecha, todoCasa.aula, todoCasa.veces], ["2027-01-12", m.clase.aula, 6]);
    assert.match(todoCasa.detalle, /enlace de familias/);
    // Las notas sin sesión se miran en todo el plazo en que se admiten fechas atrasadas (cinco semanas), no solo en
    // dos: una nota mandada hoy con fecha de hace 22 días también queda señalada.
    guardar(m, m.entrar(2).pase, [{ ...nota("r-de-hace-22-dias"), cuando: "2026-12-21T10:00:00Z" }]);
    m.maestro("actualizarResumen", undefined);
    const vieja = m.filas("Avisos").find(f => f.tipo === "sin-sesion" && f.fecha === "2026-12-21");
    assert.deepEqual([vieja.usuario, vieja.juego, vieja.veces], [m.clase.tarjetas[1].usuario, "lalupa", 1]);
  });

  prueba("«Borrar a este alumno» quita sus filas de todas las pestañas, y solo las suyas", () => {
    const m = montar(tipo);
    m.conClase();
    const a = m.entrar(1), b = m.entrar(2);
    for (const quien of [a, b]) guardar(m, quien.pase, [nota(), nota("r-mala", { aciertos: 99, intentos: 1 }), destreza(), sesion(), evidencia(), partida()]);
    m.maestro("actualizarResumen", undefined);
    m.maestro("copiaDeAlumno", { usuario: a.usuario });
    const r = m.maestro("borrarAlumno", { usuario: a.usuario });
    assert.deepEqual(r.borradas, { Alumnos: 1, Accesos: 1, Notas: 1, Destrezas: 1, Sesiones: 1, Evidencias: 1, Partidas: 1, Resumen: 1, Avisos: 1, "Para Séneca": 1 });
    assert.equal(r.pasos.length, 4, "los tres pasos a mano y borrar la pestaña de copia");
    for (const pestana of ["Alumnos", "Accesos", "Notas", "Destrezas", "Sesiones", "Evidencias", "Partidas", "Resumen", "Avisos"]) {
      assert.ok(!m.tabla(pestana).some(f => f.usuario === a.usuario), pestana);
      assert.ok(m.tabla(pestana).some(f => f.usuario === b.usuario), "lo del compañero sigue en " + pestana);
    }
    // Ya no sale en la lista (los dispositivos borran lo suyo al recibirla), no entra y su pase no vale.
    assert.ok(!m.pedir({ v: 3, accion: "lista", aula: m.clase.aula }).usuarios.some(u => u.usuario === a.usuario));
    assert.equal(m.entrar(1).error, "clave");
    assert.equal(guardar(m, a.pase, [nota("r-despues")]).error, "pase");
    assert.equal(guardar(m, b.pase, [nota("r-despues")]).ok, true);
  });

  prueba("«Copia de lo de este alumno» crea una pestaña con todas sus filas y sin la huella", () => {
    const m = montar(tipo);
    m.conClase();
    const a = m.entrar(1), b = m.entrar(2);
    for (const quien of [a, b]) guardar(m, quien.pase, [nota(), destreza(), sesion(), evidencia(), partida()]);
    const r = m.maestro("copiaDeAlumno", { usuario: a.usuario });
    assert.equal(r.pestana, "Copia " + a.usuario);
    assert.equal(r.filas, 7);
    const copia = JSON.stringify(m.matriz(r.pestana));
    for (const trozo of [a.usuario, "El caso de la tilde perdida", "tilde-agudas", "20270112-k3f9", "ef-4k2m9x1p", "g-8843"]) assert.ok(copia.includes(trozo), trozo);
    assert.ok(!copia.includes(b.usuario), "no lleva nada de otro alumno");
    assert.ok(!copia.includes("v1$"), "no lleva la huella de la contraseña");
    assert.equal(m.maestro("copiaDeAlumno", { usuario: a.usuario }).pestana, "Copia " + a.usuario + " (2)");
  });

  prueba("los enlaces de una clase: el del aula lleva la credencial y el de familias no", () => {
    const m = montar(tipo);
    const clase = m.conClase();
    const r = m.maestro("enlacesDeClase", { aula: clase.aula, puerta: "https://script.example/macros/s/INVENTADO-k3Q/exec", juego: "https://ejemplo.github.io/juego/#algo" });
    const familias = new URLSearchParams(r.paraFamilias.split("#")[1]), aula = new URLSearchParams(r.delAula.split("#")[1]);
    assert.ok(r.paraFamilias.startsWith("https://ejemplo.github.io/juego/#cuaderno=3&"));
    assert.deepEqual([...familias.keys()], ["cuaderno", "puerta", "aula"]);
    assert.equal(familias.get("puerta"), "https://script.example/macros/s/INVENTADO-k3Q/exec");
    assert.equal(familias.get("aula"), clase.aula);
    assert.equal(aula.get("credencial"), m.credencial());
    assert.ok(!r.paraFamilias.includes(m.credencial()));
    assert.equal(r.finalDeLaPuerta, "k3Q");
    assert.throws(() => m.maestro("enlacesDeClase", { aula: clase.aula, puerta: "", juego: "https://x" }), /puerta/);
  });

  prueba("el ritmo se cambia desde el menú y los juegos lo reciben", () => {
    const m = montar(tipo);
    m.conClase();
    assert.equal(m.maestro("ponerRitmo", { ritmo: 300 }), 300);
    const e = m.entrar(1);
    assert.equal(e.ritmo, 300);
    assert.equal(m.guardar(e.pase, [nota()]).ritmo, 300);
    assert.throws(() => m.maestro("ponerRitmo", { ritmo: 5 }), /ritmo/);
  });

  prueba("el estado del libro: preparado, cerrado y pasado de fecha, sin enseñar ningún secreto", () => {
    const m = montar(tipo);
    assert.equal(m.maestro("estadoDelLibro", undefined).preparado, false);
    m.maestro("preparar", { fin: "2027-01-31" });
    const estado = m.maestro("estadoDelLibro", undefined);
    assert.deepEqual(estado, { preparado: true, cerrado: false, libro: m.secreto("libro"), fin: "2027-01-31", ritmo: 120, pasadoDeFecha: false });
    m.avanzar(30 * 24 * 3600 * 1000);
    assert.equal(m.maestro("estadoDelLibro", undefined).pasadoDeFecha, true, "si en febrero el libro sigue existiendo, se recuerda");
    m.maestro("cerrarCurso", {});
    assert.equal(m.maestro("estadoDelLibro", undefined).cerrado, true);
  });

  prueba("«Llenar de prueba» solo funciona en un libro de prueba, y lo llena de verdad", () => {
    const m = montar(tipo);
    m.conClase({ grupo: "5B" });
    assert.throws(() => m.maestro("llenarDePrueba", { alumnos: 2 }), /solo funciona en un libro/);
    assert.equal(m.tabla("Notas").length, 0);
    const p = montar(tipo);
    p.conClase({ grupo: "PRUEBA" });
    assert.deepEqual(p.maestro("llenarDePrueba", { alumnos: 3 }), { Notas: 360, Destrezas: 120, Sesiones: 180, Evidencias: 450, Partidas: 3 });
    assert.equal(p.tabla("Notas").length, 360);
    // Con el libro lleno, todo sigue funcionando.
    const e = p.entrar(1);
    assert.equal(guardar(p, e.pase, [nota(), destreza(), sesion(), evidencia(), partida()]).recibidos, 5);
    assert.ok(p.maestro("actualizarResumen", undefined).filas > 10);
  });
}
