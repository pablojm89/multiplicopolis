// Las iniciales de los alumnos (decisión de Pablo del 30-11-2026): solo para el maestro.
// Columna «iniciales» en «Alumnos», «Resumen» y «Para Séneca»; orden «ponerIniciales»; y la prueba de que la puerta
// no las lee ni las devuelve nunca. Por el núcleo y por el archivo .gs. Todas las iniciales son inventadas.
import test from "node:test";
import assert from "node:assert/strict";
import { montar, MONTAJES, nota, destreza, sesion, evidencia, partida } from "./montaje.js";

const guardar = (m, ...args) => { m.avanzar(21000); return m.guardar(...args); };
const alumno = (m, usuario) => m.tabla("Alumnos").find(f => f.usuario === usuario);
// Lo que guarda la memoria rápida, en texto (para buscar dentro).
const memoria = m => JSON.stringify(m.tipo === "nucleo" ? [...m.base.memoriaCruda.entries()] : [...m.doble.memoria.entries()]);
// Unas iniciales raras a propósito: si aparecen en una respuesta, no puede ser por casualidad.
const MARCA = "Q.Ñ.Ü.Z.";

for (const tipo of MONTAJES) {
  const prueba = (nombre, fn) => test(`[${tipo}] ${nombre}`, fn);

  prueba("«ponerIniciales»: a uno o a muchos, en mayúsculas; vacías las quitan; o todas o ninguna", () => {
    const m = montar(tipo);
    m.conClase({ alumnos: 4 });
    const [a, b, c] = m.clase.tarjetas.map(t => t.usuario);
    assert.equal(m.cabecera("Alumnos")[1], "iniciales", "la columna va justo después de «usuario»");
    let r = m.maestro("ponerIniciales", { aula: m.clase.aula, lista: [{ usuario: a, iniciales: " a.g.m. " }] });
    assert.deepEqual(r, { aula: m.clase.aula, cambiadas: 1, iguales: 0, puestas: 1, borradas: 0, numeros: 0, usuarios: [a] });
    assert.equal(alumno(m, a).iniciales, "A.G.M.");
    r = m.maestro("ponerIniciales", { aula: m.clase.aula, lista: [{ usuario: a, iniciales: "A.G.M." }, { usuario: b, iniciales: "ñ  ü" }, { usuario: c, iniciales: "Á.É.Í.Ó.Ú." }] });
    assert.deepEqual([r.cambiadas, r.iguales, r.puestas], [2, 1, 2]);
    assert.deepEqual([alumno(m, a).iniciales, alumno(m, b).iniciales, alumno(m, c).iniciales], ["A.G.M.", "Ñ Ü", "Á.É.Í.Ó.Ú."]);
    r = m.maestro("ponerIniciales", { aula: m.clase.aula, lista: [{ usuario: b, iniciales: "" }] });
    assert.deepEqual([r.borradas, alumno(m, b).iniciales], [1, ""]);

    // Lo que no vale no se guarda, y el mensaje no repite lo tecleado.
    const antes = m.matriz("Alumnos");
    const malas = [
      [{ usuario: a, iniciales: "Ana García López" }, /hasta 12/],
      [{ usuario: a, iniciales: "A.G.2" }, /solo letras/],
      [{ usuario: a, iniciales: "=A.G." }, /solo letras/],
      [{ usuario: a, iniciales: "..." }, /solo letras/],
      [{ usuario: a, iniciales: 7 }, /solo letras/],
      [{ usuario: "no es un usuario", iniciales: "A" }, /no trae un usuario/],
      [{ usuario: "zorro-99", iniciales: "A" }, /no es de la clase 5B/],
    ];
    for (const [linea, motivo] of malas) {
      assert.throws(() => m.maestro("ponerIniciales", { aula: m.clase.aula, lista: [{ usuario: c, iniciales: "X" }, linea] }), err => {
        assert.match(err.message, motivo);
        assert.ok(!/garc|A\.G\.2|=A/i.test(err.message), "el mensaje no repite las iniciales: " + err.message);
        return true;
      });
    }
    assert.throws(() => m.maestro("ponerIniciales", { aula: m.clase.aula, lista: [{ usuario: a, iniciales: "X" }, { usuario: a, iniciales: "Y" }] }), /sale dos veces/);
    assert.throws(() => m.maestro("ponerIniciales", { aula: m.clase.aula, lista: [] }), /ningún usuario/);
    assert.throws(() => m.maestro("ponerIniciales", { aula: "9Z-aaaa2222", lista: [{ usuario: a, iniciales: "X" }] }), /No hay ninguna clase/);
    const pantalla = m.clase.pantalla.usuario;
    assert.throws(() => m.maestro("ponerIniciales", { aula: m.clase.aula, lista: [{ usuario: pantalla, iniciales: "P" }] }), /pantalla/);
    assert.deepEqual(m.matriz("Alumnos"), antes, "con una línea mala no se cambia ninguna");

    // Un usuario de otra clase no se toca desde esta.
    m.maestro("nuevaClase", { grupo: "5C", curso: 5, alumnos: 1, reserva: 0, confirmada: true });
    const deOtra = m.tabla("Alumnos").find(f => f.aula !== m.clase.aula && f.estado === "activo").usuario;
    assert.throws(() => m.maestro("ponerIniciales", { aula: m.clase.aula, lista: [{ usuario: deOtra, iniciales: "X" }] }), /no es de la clase 5B/);
  });

  prueba("un libro de antes, sin la columna: la puerta sigue igual y la columna aparece al lado de «usuario», con todo en su sitio", () => {
    const m = montar(tipo);
    // El programa de antes: sin «iniciales» (ni «lista») en «Alumnos» ni en «Resumen».
    const P = m.pestanasDelPrograma(), antes = { alumnos: P.Alumnos.programa.slice(), resumen: P.Resumen.programa.slice() };
    P.Alumnos.programa.splice(P.Alumnos.programa.indexOf("iniciales"), 1);
    P.Alumnos.programa.splice(P.Alumnos.programa.indexOf("lista"), 1);
    P.Resumen.programa.splice(P.Resumen.programa.indexOf("iniciales"), 1);
    let a, viejaAlumnos;
    try {
      m.conClase({ alumnos: 3 });
      a = m.entrar(1);
      guardar(m, a.pase, [nota(), sesion()]);
      m.maestro("actualizarResumen", undefined);
      m.teclear("Alumnos", 1, "desbloquear", "");
      assert.deepEqual(m.cabecera("Alumnos"), ["usuario", "aula", "curso", "estado", "figura", "alta", "desbloquear"]);
      viejaAlumnos = m.tabla("Alumnos").map(({ _cruda, ...f }) => f);
    } finally { P.Alumnos.programa.splice(0, P.Alumnos.programa.length, ...antes.alumnos); P.Resumen.programa.splice(0, P.Resumen.programa.length, ...antes.resumen); }

    // Llega el programa nuevo. Entrar y guardar funcionan igual, con la columna todavía sin poner.
    m.avanzar(60000);
    const b = m.entrar(1);
    assert.equal(b.ok, true);
    assert.equal(guardar(m, b.pase, [nota("r-segunda")]).recibidos, 1);
    // «ponerIniciales» pone la columna en su sitio sin mover nada más.
    m.maestro("ponerIniciales", { aula: m.clase.aula, lista: [{ usuario: a.usuario, iniciales: "B.C.D." }] });
    assert.deepEqual(m.cabecera("Alumnos"), ["usuario", "iniciales", "lista", "aula", "curso", "estado", "figura", "alta", "desbloquear"]);
    const ahora = m.tabla("Alumnos").map(({ _cruda, iniciales, lista, ...f }) => f);
    assert.deepEqual(ahora, viejaAlumnos, "las filas siguen con sus datos");
    assert.equal(alumno(m, a.usuario).iniciales, "B.C.D.");
    // «Preparar» y «Actualizar resumen» ponen la del «Resumen», también al lado de «usuario», y la rellenan.
    m.maestro("preparar", {});
    assert.equal(m.cabecera("Resumen")[2], "iniciales");
    m.maestro("actualizarResumen", undefined);
    assert.ok(m.filas("Resumen").length >= 1);
    for (const f of m.filas("Resumen")) assert.equal(f.iniciales, f.usuario === a.usuario ? "B.C.D." : "");
    assert.equal(m.entrar(1).ok, true);
  });

  prueba("si el maestro borra o renombra la columna «iniciales», los juegos no se paran: vuelve, vacía", () => {
    const m = montar(tipo);
    m.conClase();
    const a = m.entrar(1);
    m.maestro("ponerIniciales", { aula: m.clase.aula, lista: [{ usuario: a.usuario, iniciales: "R.S." }] });
    m.ponerCabecera("Alumnos", "iniciales", "lo que yo quiera");
    m.perderMemoria();
    const r = guardar(m, a.pase, [nota(), sesion()]);
    assert.equal(r.ok, true, "no es el error «columnas»");
    assert.equal(m.entrar(2).ok, true);
    m.maestro("ponerIniciales", { aula: m.clase.aula, lista: [{ usuario: a.usuario, iniciales: "T" }] });
    assert.deepEqual(m.cabecera("Alumnos").slice(0, 2), ["usuario", "iniciales"]);
    assert.equal(alumno(m, a.usuario).iniciales, "T");
    // Otra columna del programa sí es el error «columnas», como siempre.
    m.ponerCabecera("Alumnos", "figura", "dibujo");
    m.perderMemoria();
    assert.equal(m.entrar(2).error, "columnas");
  });

  prueba("si «iniciales» se renombra con el nombre de otra columna («curso», «estado»…), es el error «columnas»: nunca salen por la puerta", () => {
    for (const otro of ["curso", "estado", "aula", "figura", "alta", "usuario", "desbloquear"]) {
      const m = montar(tipo);
      m.conClase({ alumnos: 3 });
      const us = m.clase.tarjetas.map(t => t.usuario);
      const e1 = m.entrar(1);
      m.maestro("ponerIniciales", { aula: m.clase.aula, lista: us.map(u => ({ usuario: u, iniciales: MARCA })) });
      m.ponerCabecera("Alumnos", "iniciales", otro);
      m.perderMemoria();
      const e = m.entrar(2);
      const g = guardar(m, e1.pase, [nota(), sesion(), destreza()]);
      const l = m.pedir({ v: 3, accion: "lista", aula: m.clase.aula });
      assert.equal(e.error, "columnas", otro + ": entrar");
      assert.equal(g.error, "columnas", otro + ": guardar");
      const todo = JSON.stringify([e, g, l]).toUpperCase();
      assert.ok(!todo.includes("Q.Ñ"), otro + ": las iniciales no salen en ninguna respuesta");
      for (const p of ["Notas", "Sesiones", "Destrezas", "Avisos", "Accesos"]) {
        assert.ok(!JSON.stringify(m.matriz(p)).toUpperCase().includes("Q.Ñ"), otro + ": nada en " + p);
      }
      // «Preparar» y la página tampoco lo arreglan a ciegas: dicen lo mismo, sin tocar nada.
      const antes = m.matriz("Alumnos");
      assert.throws(() => m.maestro("ponerIniciales", { aula: m.clase.aula, lista: [{ usuario: us[0], iniciales: "" }] }), err => err.codigoCuaderno === "columnas");
      assert.deepEqual(m.matriz("Alumnos"), antes, otro + ": no se ha tocado nada");
      // Al devolverle su nombre, todo vuelve a funcionar. (Con «usuario», la primera que se encuentra es la de verdad.)
      if (otro === "usuario") continue;
      m.ponerCabecera("Alumnos", otro, "iniciales");
      m.perderMemoria();
      assert.equal(m.entrar(2).ok, true, otro + ": arreglado");
    }
  });

  prueba("NINGUNA respuesta de la puerta lleva las iniciales: ni hola, ni lista, ni entrar, ni guardar, ni sus errores", () => {
    const m = montar(tipo);
    m.conClase({ alumnos: 3, propuestas: "matemopolis" });
    const usuarios = m.clase.tarjetas.map(t => t.usuario);
    m.maestro("ponerIniciales", { aula: m.clase.aula, lista: usuarios.map(u => ({ usuario: u, iniciales: MARCA })) });
    // Y también unas escritas a mano en la hoja (y en minúsculas), por si acaso.
    m.teclear("Alumnos", m.tabla("Alumnos").findIndex(f => f.usuario === usuarios[2]) + 1, "iniciales", "q.ñ.ü.z.");
    const respuestas = [];
    const pedir = cuerpo => { const r = m.pedir(cuerpo); respuestas.push(r); return r; };
    const conCredencial = x => ({ ...x, credencial: m.credencial() });
    pedir({ v: 3, accion: "hola" });
    pedir(conCredencial({ v: 3, accion: "hola" }));
    pedir({ v: 3, accion: "lista", aula: m.clase.aula });
    pedir(conCredencial({ v: 3, accion: "lista", aula: m.clase.aula }));
    const t = m.clase.tarjetas;
    const dentro = pedir(conCredencial({ v: 3, accion: "entrar", juego: "lalupa", aula: m.clase.aula, usuario: t[0].usuario, clave: t[0].clave }));
    assert.equal(dentro.ok, true);
    // Todos los tipos de elemento, y alguno que se rechaza.
    m.avanzar(21000);
    pedir(conCredencial({ v: 3, accion: "guardar", juego: "lalupa", pase: dentro.pase, items: [nota(), destreza(), sesion(), evidencia(), partida(), nota("r-mala", { aciertos: 99, intentos: 1 })] }));
    m.avanzar(21000);
    pedir(conCredencial({ v: 3, accion: "guardar", juego: "matemopolis", pase: dentro.pase, items: [{ id: "propuesta-MAT.5.1.1-t2", tipo: "nota", datos: { codigo: "MAT.5.1.1", clase: "propuesta", nota: 7 } }] }));
    pedir(conCredencial({ v: 3, accion: "guardar", juego: "lalupa", pase: dentro.pase, items: [nota("r-deprisa")] }));   // «despacio»
    m.avanzar(21000);
    pedir({ v: 3, accion: "guardar", juego: "lalupa", resguardo: dentro.resguardo, items: [destreza("otra", { suma: { aciertos: 1, intentos: 1 } })] });
    pedir(conCredencial({ v: 3, accion: "guardar", juego: "lalupa", pase: "pase-falso", items: [nota()] }));
    // Entrar desde casa, contraseña mala, bloqueo, usuario que no existe, y errores de forma.
    pedir({ v: 3, accion: "entrar", juego: "lalupa", aula: m.clase.aula, usuario: t[1].usuario, clave: t[1].clave });
    for (let i = 0; i < 6; i++) pedir(conCredencial({ v: 3, accion: "entrar", juego: "lalupa", aula: m.clase.aula, usuario: t[2].usuario, clave: "mala" + i }));
    pedir(conCredencial({ v: 3, accion: "entrar", juego: "lalupa", aula: m.clase.aula, usuario: "zorro-99", clave: "x" }));
    pedir({ v: 3, accion: "entrar", juego: "lalupa", aula: "9Z-aaaa2222", usuario: t[0].usuario, clave: t[0].clave });
    pedir({ v: 3, accion: "lista", aula: "9Z-aaaa2222" });
    pedir({ v: 2, accion: "hola" });
    pedir("no es json");
    pedir({ v: 3, accion: "otra" });
    // Con la clase archivada y con el curso cerrado.
    m.maestro("cerrarCurso", {});
    pedir(conCredencial({ v: 3, accion: "entrar", juego: "lalupa", aula: m.clase.aula, usuario: t[0].usuario, clave: t[0].clave }));
    pedir({ v: 3, accion: "hola" });
    m.maestro("cerrarCurso", { abrir: true });

    assert.ok(respuestas.length >= 20);
    const todo = JSON.stringify(respuestas);
    for (const trozo of [MARCA, MARCA.toLowerCase(), "Q.Ñ", "Ñ.Ü", "iniciales"]) assert.ok(!todo.includes(trozo), "una respuesta de la puerta lleva «" + trozo + "»");
    // Ni en lo que la puerta recuerda, ni en «Avisos», ni en «Accesos».
    assert.ok(!memoria(m).toUpperCase().includes("Ñ.Ü"), "la memoria rápida no guarda las iniciales");
    for (const pestana of ["Avisos", "Accesos", "Notas", "Destrezas", "Sesiones", "Evidencias", "Partidas"]) {
      assert.ok(!JSON.stringify(m.matriz(pestana)).toUpperCase().includes("Ñ.Ü"), "en «" + pestana + "» no están");
    }
    assert.ok(m.filas("Avisos").length > 0, "la prueba ha generado avisos");
  });

  prueba("«Resumen» y «Para Séneca» llevan las iniciales justo después de «usuario», al día con «Alumnos»", () => {
    const m = montar(tipo);
    m.conClase({ alumnos: 3 });
    const [a, b] = [m.entrar(1), m.entrar(2)];
    guardar(m, a.pase, [nota(), sesion()]);
    guardar(m, b.pase, [nota("r-bbbb"), sesion()]);
    m.maestro("ponerIniciales", { aula: m.clase.aula, lista: [{ usuario: a.usuario, iniciales: "M.P." }] });
    let r = m.maestro("actualizarResumen", undefined);
    assert.equal(r.nuevas, 2);
    assert.deepEqual(m.cabecera("Resumen").slice(0, 4), ["aula", "usuario", "iniciales", "curso"]);
    const resumen = () => Object.fromEntries(m.filas("Resumen").map(f => [f.usuario, f.iniciales]));
    assert.deepEqual(resumen(), { [a.usuario]: "M.P.", [b.usuario]: "" });
    let ps = m.matriz("Para Séneca");
    assert.deepEqual(ps[0].slice(0, 5), ["grupo", "aula", "trimestre", "usuario", "iniciales"]);
    const enSeneca = () => Object.fromEntries(m.matriz("Para Séneca").slice(1).filter(f => f[3]).map(f => [f[3], f[4]]));
    assert.equal(enSeneca()[a.usuario], "M.P.");
    // El orden de «Para Séneca» sigue siendo el de siempre: por usuario.
    const orden = m.matriz("Para Séneca").slice(1).filter(f => f[3]).map(f => f[3]);
    assert.deepEqual(orden, orden.slice().sort());
    // Se cambian en «Alumnos»: el resumen las pone al día sin contar la fila como cambiada (no es una nota).
    m.maestro("ponerIniciales", { aula: m.clase.aula, lista: [{ usuario: a.usuario, iniciales: "" }, { usuario: b.usuario, iniciales: "L.F." }] });
    r = m.maestro("actualizarResumen", undefined);
    assert.deepEqual([r.nuevas, r.cambiadas], [0, 0]);
    assert.deepEqual(resumen(), { [a.usuario]: "", [b.usuario]: "L.F." });
    assert.equal(enSeneca()[b.usuario], "L.F.");
    // Escritas a mano en «Alumnos»: en minúsculas valen (salen en mayúsculas); un nombre entero no sale.
    m.teclear("Alumnos", m.tabla("Alumnos").findIndex(f => f.usuario === a.usuario) + 1, "iniciales", "m.p.");
    m.teclear("Alumnos", m.tabla("Alumnos").findIndex(f => f.usuario === b.usuario) + 1, "iniciales", "Nombre Muy Largo Inventado");
    r = m.maestro("actualizarResumen", undefined);
    assert.equal(r.inicialesRaras, 1);
    assert.match(r.mensaje, /Un alumno tiene en la columna «iniciales» de «Alumnos» algo que no son unas iniciales/);
    assert.ok(!r.mensaje.includes("Nombre Muy"), "el mensaje no repite lo escrito");
    assert.deepEqual(resumen(), { [a.usuario]: "M.P.", [b.usuario]: "" });
    ps = JSON.stringify(m.matriz("Para Séneca"));
    assert.ok(!ps.includes("Nombre Muy"));
    // En «Avisos» no entran nunca.
    assert.ok(!JSON.stringify(m.matriz("Avisos")).includes("M.P."));
  });

  prueba("qué pasa con las iniciales en cada orden: tarjetas nuevas, contraseña nueva, copia, borrar, quitar la clase y cerrar el curso", () => {
    const m = montar(tipo);
    m.conClase({ alumnos: 3 });
    const [a, b, c] = m.clase.tarjetas.map(t => t.usuario);
    m.maestro("ponerIniciales", { aula: m.clase.aula, lista: [{ usuario: a, iniciales: "A.A." }, { usuario: b, iniciales: "B.B." }, { usuario: c, iniciales: "C.C." }] });
    // Tarjetas nuevas y contraseña nueva: el alumno es el mismo, las iniciales se quedan (y no van en la respuesta).
    const regeneradas = m.maestro("regenerarTarjetas", { aula: m.clase.aula });
    assert.ok(!JSON.stringify(regeneradas).includes("A.A."));
    m.maestro("nuevaClave", { usuario: a });
    assert.deepEqual([a, b, c].map(u => alumno(m, u).iniciales), ["A.A.", "B.B.", "C.C."]);
    // Cerrar el curso (y volver a abrirlo): se quedan hasta que se borra el libro.
    m.maestro("cerrarCurso", {});
    assert.equal(alumno(m, a).iniciales, "A.A.");
    m.maestro("cerrarCurso", { abrir: true });
    // Copia de lo de un alumno: van en la copia (es lo que se da a su familia: todo lo suyo que hay en el libro).
    const e = m.entrar(1, { tarjeta: { usuario: a, clave: m.maestro("nuevaClave", { usuario: a }).clave } });
    guardar(m, e.pase, [nota(), sesion()]);
    const deB = m.entrar(2, { tarjeta: { usuario: b, clave: m.maestro("nuevaClave", { usuario: b }).clave } });
    guardar(m, deB.pase, [sesion()]);
    m.maestro("actualizarResumen", undefined);
    const copia = m.maestro("copiaDeAlumno", { usuario: a });
    const enLaCopia = JSON.stringify(m.matriz(copia.pestana));
    assert.ok(enLaCopia.includes("A.A."));
    assert.ok(!enLaCopia.includes("B.B."), "nada de otro alumno");
    // Borrar a un alumno: sus iniciales se van con sus filas de «Alumnos», «Resumen» y «Para Séneca».
    m.maestro("borrarAlumno", { usuario: a });
    for (const pestana of ["Alumnos", "Resumen", "Para Séneca", "Avisos", "Accesos"]) assert.ok(!JSON.stringify(m.matriz(pestana)).includes("A.A."), pestana);
    // Quitar una clase en la que se ha jugado: se archiva y las iniciales se quedan, como sus notas.
    let r = m.maestro("quitarClase", { aula: m.clase.aula });
    assert.equal(r.archivada, true);
    assert.equal(alumno(m, b).iniciales, "B.B.");
    // Quitar una clase en la que nadie ha jugado: se borra entera, con sus usuarios y sus iniciales.
    const otra = m.maestro("nuevaClase", { grupo: "6A", curso: 6, alumnos: 2, reserva: 0, confirmada: true });
    m.maestro("ponerIniciales", { aula: otra.aula, lista: [{ usuario: otra.tarjetas[0].usuario, iniciales: "S.O.L." }] });
    r = m.maestro("quitarClase", { aula: otra.aula });
    assert.equal(r.borrada, true);
    assert.ok(!JSON.stringify(m.matriz("Alumnos")).includes("S.O.L."));
  });
}
