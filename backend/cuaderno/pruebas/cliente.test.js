// La biblioteca de los juegos (cliente/cuaderno.js) contra el servidor de pruebas: conectar, entrar, apuntar y
// guardar. Lo de la red (cortes, respuestas lentas o repetidas, varias pestañas) está en cliente-red.test.js, y lo
// de la sesión y el dispositivo (salir, resguardo, borrar) en cliente-sesion.test.js.
import test from "node:test";
import assert from "node:assert/strict";
import { conMundo, memoriaDeMentira } from "./navegador-de-mentira.js";
import { crearCuaderno, nota, notaEntera, calificacion, codigoDeCriterio, nombreDeUsuario, leerEnlace, textoDeCuando, diaDe } from "../cliente/cuaderno.js";
import * as delServidor from "../nucleo/utiles.js";

/* ── Sin cuaderno ─────────────────────────────────────────────── */
test("sin cuaderno conectado, el juego funciona igual: nada se apunta y no sale ninguna petición", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = d.pestana();
    assert.equal(t.cuaderno.conectado(), false);
    assert.equal(t.cuaderno.quien(), null);
    assert.deepEqual(t.cuaderno.apuntarNota({ id: "r-0001", aciertos: 3, intentos: 4 }), { apuntada: false, motivo: "sin-cuaderno" });
    assert.equal(t.cuaderno.apuntarResultado({ actividad: "nivel-1", minutos: 3 }).apuntada, false);
    assert.equal(t.cuaderno.partidaCambiada({ avance: 1 }).apuntada, false);
    assert.equal((await t.cuaderno.entrar({ usuario: "lince-27", clave: "cometa47" })).error, "sin-cuaderno");
    assert.equal((await t.cuaderno.lista()).error, "sin-cuaderno");
    assert.equal((await t.cuaderno.enviarAhora()).error, "sin-cuaderno");
    await t.cuaderno.salir();
    const e = t.cuaderno.estado();
    assert.equal(e.conectado, false);
    assert.equal(e.texto, "");
    await mundo.pasar(10 * 60000);
    assert.equal(d.red.peticiones.length, 0, "sin cuaderno no se llama a ningún sitio");
    assert.equal(d.memoria.length, 0, "y no se escribe nada en la memoria del navegador");
    assert.deepEqual(t.cuaderno.destrezas(), []);
  });
});

test("si el navegador no deja usar su memoria, no hay cuaderno pero tampoco hay error", () => {
  const cuaderno = crearCuaderno({ juego: "lalupa", entorno: { memoria: null, memoriaDePestana: null, ventana: null, documento: null, ubicacion: null, historial: null } });
  assert.equal(cuaderno.conectado(), false);
  assert.equal(cuaderno.apuntarNota({ id: "r-0001", aciertos: 1, intentos: 1 }).apuntada, false);
  assert.equal(cuaderno.estado().clase, "sin-cuaderno");
});

/* ── Conectar un dispositivo ──────────────────────────────────── */
test("un dispositivo sin conectar no se conecta en silencio: enseña la clase y el final de la puerta, y espera", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = d.pestana({ enlace: mundo.enlaceDe(mundo.clase.aula, true) });
    assert.equal(t.cuaderno.conectado(), false, "abrir el enlace no conecta");
    const p = t.cuaderno.enlacePendiente();
    assert.equal(p.tipo, "nueva");
    assert.equal(p.grupo, "5B");
    assert.equal(p.delAula, true);
    assert.equal(p.finalDeLaPuerta, mundo.servidor.puerta.replace(/\/exec$/, "").slice(-3));
    assert.equal(d.red.peticiones.length, 0, "antes de confirmar no se llama a la puerta");
    const r = await t.cuaderno.aceptarEnlace();
    assert.equal(r.ok, true);
    assert.equal(t.cuaderno.conectado(), true);
    assert.equal(t.ubicacion.hash, "", "la credencial no se queda en la barra de direcciones");
    const c = d.leer("cuaderno-conexion");
    assert.equal(c.puerta, mundo.servidor.puerta);
    assert.equal(c.credencial, mundo.servidor.credencial());
    assert.match(c.libro, /^b-/, "al conectar se saluda a la puerta y se apunta de qué libro es");
    assert.match(c.fin, /^\d{4}-\d{2}-\d{2}$/);
    assert.deepEqual(t.cuaderno.clases().map(x => x.grupo), ["5B"]);
    assert.equal(t.cuaderno.enlacePendiente(), null);
  });
});

test("rechazar el enlace deja el dispositivo sin cuaderno", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = d.pestana({ enlace: mundo.enlaceDe(mundo.clase.aula, false) });
    t.cuaderno.rechazarEnlace();
    assert.equal(t.cuaderno.conectado(), false);
    assert.equal(d.memoria.length, 0);
    assert.equal(t.ubicacion.hash, "");
  });
});

test("la primera conexión manda: un enlace con otra puerta no la cambia y no se puede aceptar", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo();
    await d.conectada();
    const falso = d.pestana({ enlace: mundo.enlaceDe(mundo.clase.aula, false, "https://puerta-falsa.example/macros/s/abcXYZ/exec") });
    const p = falso.cuaderno.enlacePendiente();
    assert.equal(p.tipo, "otra-puerta");
    assert.equal(p.sePuedeAceptar, false);
    assert.equal(p.finalDeLaPuerta, "XYZ");
    assert.deepEqual(await falso.cuaderno.aceptarEnlace(), { ok: false });
    assert.equal(d.leer("cuaderno-conexion").puerta, mundo.servidor.puerta);
    // Con la puerta falsa delante, entrar sigue hablando con la de verdad.
    const r = await falso.cuaderno.entrar({ usuario: mundo.tarjeta(1).usuario, clave: mundo.tarjeta(1).clave });
    assert.equal(r.ok, true);
    assert.ok(d.red.peticiones.every(x => x.direccion === mundo.servidor.puerta));
  });
});

test("un dispositivo puede tener varias clases de la misma puerta, y el enlace de familias no le quita la credencial", async () => {
  await conMundo(async mundo => {
    const otra = mundo.servidor.maestro("nuevaClase", { grupo: "3A", curso: 3, alumnos: 2, reserva: 0 });
    const d = mundo.dispositivo();
    await d.conectada();
    const t2 = d.pestana({ enlace: mundo.enlaceDe(otra.aula, true) });
    assert.equal(t2.cuaderno.enlacePendiente().tipo, "clase", "añadir una clase también se confirma");
    await t2.cuaderno.aceptarEnlace();
    assert.deepEqual(t2.cuaderno.clases().map(x => x.grupo), ["5B", "3A"]);
    const t3 = d.pestana({ enlace: mundo.enlaceDe(mundo.clase.aula, false) });
    assert.equal(t3.cuaderno.enlacePendiente(), null, "un enlace que no cambia nada no pregunta");
    assert.equal(t3.ubicacion.hash, "");
    assert.equal(d.leer("cuaderno-conexion").credencial, mundo.servidor.credencial());
    // Cada alumno entra en su clase.
    const r = await t3.cuaderno.entrar({ aula: otra.aula, usuario: otra.tarjetas[0].usuario, clave: otra.tarjetas[0].clave });
    assert.equal(r.ok, true);
    assert.equal(r.sesion.grupo, "3A");
    assert.equal(r.sesion.curso, "3");
  });
});

test("un enlace mal hecho no conecta nada", async () => {
  assert.equal(leerEnlace("#nivel=3"), null, "una almohadilla que no habla del cuaderno no es un enlace");
  for (const malo of [
    "cuaderno=2&puerta=https%3A%2F%2Fa.example%2Fexec&aula=5B-k7m2",
    "cuaderno=3&puerta=http%3A%2F%2Fa.example%2Fexec&aula=5B-k7m2",
    "cuaderno=3&puerta=javascript%3Aalert(1)&aula=5B-k7m2",
    "cuaderno=3&puerta=https%3A%2F%2Fa.example%2Fexec&aula=<script>",
    "cuaderno=3&puerta=https%3A%2F%2Fa.example%2Fexec&aula=5B-k7m2&credencial=con espacios",
    "cuaderno=3&aula=5B-k7m2",
  ]) assert.deepEqual(leerEnlace("#" + malo), { vale: false }, malo);
  await conMundo(async mundo => {
    const t = mundo.dispositivo().pestana({ enlace: "cuaderno=3&puerta=nada&aula=5B-k7m2" });
    assert.equal(t.cuaderno.enlacePendiente().tipo, "malo");
    assert.equal(t.cuaderno.enlacePendiente().sePuedeAceptar, false);
    assert.equal((await t.cuaderno.aceptarEnlace()).ok, false);
    assert.equal(t.cuaderno.conectado(), false);
  });
});

/* ── La lista de la clase ─────────────────────────────────────── */
test("la lista de la clase trae usuarios inventados con su figura, y se recuerda para cuando no haya red", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await d.conectada();
    const l = await t.cuaderno.lista();
    assert.equal(l.ok, true);
    assert.equal(l.grupo, "5B");
    assert.equal(l.curso, "5");
    assert.equal(l.usuarios.length, 5, "cuatro alumnos y la pantalla de la clase");
    const uno = l.usuarios.find(u => u.usuario === mundo.tarjeta(1).usuario);
    assert.equal(uno.nombre, nombreDeUsuario(mundo.tarjeta(1).usuario));
    assert.ok(Number.isInteger(uno.figura));
    // Por orden alfabético y con la pantalla de la clase al final: un niño se busca sin leer la lista entera.
    const alumnos = l.usuarios.slice(0, 4).map(u => u.usuario);
    assert.deepEqual(alumnos, alumnos.slice().sort());
    assert.match(l.usuarios[4].usuario, /^pantalla-/);
    d.red.cortada = true;
    const sinRed = await mundo.conTiempo(t.cuaderno.lista());
    assert.equal(sinRed.ok, true);
    assert.equal(sinRed.sinConexion, true);
    assert.equal(sinRed.usuarios.length, 5);
    assert.equal((await mundo.dispositivo().pestana().cuaderno.lista()).ok, false);
  });
});

test("un fallo pasajero de la red al pedir la lista o al entrar no llega al niño: la biblioteca lo repite sola", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await d.conectada(), tarjeta = mundo.tarjeta(1);
    // La primera petición se corta; la segunda llega.
    d.red.guion.push("corte");
    const l = await mundo.conTiempo(t.cuaderno.lista());
    assert.equal(l.ok, true);
    assert.equal(l.sinConexion, undefined, "no se enseña «Hoy no hay conexión»");
    assert.equal(d.red.peticiones.filter(p => p.cuerpo.accion === "lista").length, 2);
    // Lo mismo al entrar, con dos fallos seguidos: un corte y una página de error.
    d.red.guion.push("corte", "<!DOCTYPE html><html><body>Error</body></html>");
    const r = await mundo.conTiempo(t.cuaderno.entrar({ usuario: tarjeta.usuario, clave: tarjeta.clave }));
    assert.equal(r.ok, true, JSON.stringify(r));
    assert.equal(d.red.peticiones.filter(p => p.cuerpo.accion === "entrar").length, 3);
    // Repetir la entrada no cuenta fallos: en la hoja no hay ningún aviso de bloqueo.
    assert.equal(mundo.hoja("Avisos").length, 0);
  });
  // Una contraseña equivocada no se repite: la respuesta ha llegado, y es «no».
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await d.conectada(), tarjeta = mundo.tarjeta(1);
    const r = await t.cuaderno.entrar({ usuario: tarjeta.usuario, clave: "noes00" });
    assert.equal(r.error, "clave");
    assert.equal(d.red.peticiones.filter(p => p.cuerpo.accion === "entrar").length, 1);
  });
});

test("lo que contesta la puerta no es de fiar: solo pasa lo que tiene forma de usuario", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await d.conectada();
    d.red.guion.push({ ok: true, aula: mundo.clase.aula, curso: "<b>5</b>", usuarios: [
      { usuario: "lince-27", figura: 4 }, { usuario: "<img src=x onerror=alert(1)>", figura: 1 }, { usuario: "LINCE-27" },
      { usuario: "nutria-52", figura: "<script>" }, "zorro-61", null, { usuario: "buho-14", figura: 9, nombre: "Nombre Real" },
    ] });
    const l = await t.cuaderno.lista();
    assert.deepEqual(l.usuarios, [
      { usuario: "buho-14", nombre: "Búho 14", figura: 9 }, { usuario: "lince-27", nombre: "Lince 27", figura: 4 }, { usuario: "nutria-52", nombre: "Nutria 52", figura: 0 },
    ], "solo lo que tiene forma de usuario, y por orden alfabético");
    assert.equal(l.curso, "");
    assert.ok(!d.memoria.todo().includes("Nombre Real"), "un nombre que mande la puerta no se guarda");
  });
});

/* ── Entrar ───────────────────────────────────────────────────── */
test("entrar con usuario y contraseña abre la sesión; la contraseña no se guarda en ningún sitio", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await d.conectada(), tarjeta = mundo.tarjeta(1);
    const r = await t.cuaderno.entrar({ usuario: tarjeta.usuario, clave: tarjeta.clave });
    assert.equal(r.ok, true);
    const s = r.sesion;
    assert.equal(s.usuario, tarjeta.usuario);
    assert.equal(s.nombre, nombreDeUsuario(tarjeta.usuario));
    assert.equal(s.grupo, "5B");
    assert.equal(s.curso, "5");
    assert.equal(s.donde, "aula");
    assert.equal(s.trimestre, 1);
    assert.equal(s.esPantalla, false);
    assert.equal(s.partida("principal"), null, "todavía no hay partida guardada");
    assert.equal(s.ultimaPartida, null);
    assert.equal(s.pase, undefined, "el juego no recibe el pase");
    assert.equal(t.cuaderno.quien().usuario, tarjeta.usuario);
    assert.equal(t.cuaderno.estado().texto, "Guardado ✔");
    const todo = d.memoria.todo() + "\n" + t.memoriaDePestana.todo();
    assert.ok(!todo.includes(tarjeta.clave), "la contraseña no queda en la memoria del navegador ni en la de la pestaña");
    assert.ok(t.memoriaDePestana.getItem("cuaderno-sesion").includes('"pase"'), "el pase vive en la memoria de la pestaña");
    assert.ok(!d.memoria.todo().includes(JSON.parse(t.memoriaDePestana.getItem("cuaderno-sesion")).pase), "y no en la memoria compartida");
    assert.ok(d.pendientes()[tarjeta.usuario].resguardo, "el resguardo se guarda junto a la lista de pendientes");
    // El envío de entrada no lleva nada secreto en la dirección.
    assert.ok(d.red.peticiones.every(p => p.direccion === mundo.servidor.puerta && p.tipo === "text/plain;charset=utf-8"));
  });
});

test("las mayúsculas y los espacios puestos sin querer no impiden entrar", async () => {
  await conMundo(async mundo => {
    const t = await mundo.dispositivo().conectada(), tarjeta = mundo.tarjeta(2);
    const r = await t.cuaderno.entrar({ usuario: " " + tarjeta.usuario.toUpperCase() + " ", clave: "  " + tarjeta.clave.toUpperCase() + " " });
    assert.equal(r.ok, true);
  });
});

test("contraseña equivocada: se puede volver a intentar; a la quinta distinta, bloqueado con su espera", async () => {
  await conMundo(async mundo => {
    const t = await mundo.dispositivo().conectada(), tarjeta = mundo.tarjeta(1);
    const mal = await t.cuaderno.entrar({ usuario: tarjeta.usuario, clave: "nolase00" });
    assert.equal(mal.ok, false);
    assert.equal(mal.error, "clave");
    assert.match(mal.mensaje, /contraseña/);
    assert.equal(t.cuaderno.quien(), null);
    const noExiste = await t.cuaderno.entrar({ usuario: "dragon-99", clave: "nolase00" });
    assert.equal(noExiste.error, "clave", "mismo mensaje para un usuario que no existe");
    for (let i = 1; i <= 3; i++) assert.equal((await t.cuaderno.entrar({ usuario: tarjeta.usuario, clave: "nolase0" + i })).error, "clave");
    const quinta = await t.cuaderno.entrar({ usuario: tarjeta.usuario, clave: "nolase09" });
    assert.equal(quinta.error, "bloqueado");
    assert.equal(quinta.espera, 60, "la primera vez, desde el aula, un minuto");
    assert.match(quinta.mensaje, /maestro/);
    assert.equal((await t.cuaderno.entrar({ usuario: tarjeta.usuario, clave: tarjeta.clave })).error, "bloqueado", "ni con la buena, hasta que pase la espera");
    await mundo.pasar(61000);
    assert.equal((await t.cuaderno.entrar({ usuario: tarjeta.usuario, clave: tarjeta.clave })).ok, true);
  });
});

test("sin red no se puede entrar: se ofrece jugar sin cuaderno y no se abre lo de nadie", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await d.conectada(), tarjeta = mundo.tarjeta(1);
    d.red.cortada = true;
    const r = await mundo.conTiempo(t.cuaderno.entrar({ usuario: tarjeta.usuario, clave: tarjeta.clave }));
    assert.equal(r.ok, false);
    assert.equal(r.error, "sin-conexion");
    assert.equal(d.red.peticiones.filter(p => p.cuerpo.accion === "entrar").length, 3, "lo ha intentado tres veces antes de decirlo");
    assert.match(r.mensaje, /jugar sin cuaderno/);
    assert.equal(t.cuaderno.quien(), null);
    assert.equal(t.cuaderno.apuntarNota({ id: "r-0001", aciertos: 1, intentos: 1 }).apuntada, false);
    // Una página de error en lugar de la respuesta (lo que hace Google cuando falla) es lo mismo: no confirmado.
    d.red.cortada = false;
    const paginaDeError = "<!DOCTYPE html><html><body>Error</body></html>";
    d.red.guion.push(paginaDeError, paginaDeError, paginaDeError);
    assert.equal((await mundo.conTiempo(t.cuaderno.entrar({ usuario: tarjeta.usuario, clave: tarjeta.clave }))).error, "sin-conexion");
    // Y una respuesta que dice «ok» pero habla de otro usuario tampoco se da por buena.
    d.red.guion.push({ ok: true, usuario: "otro-11", aula: mundo.clase.aula, pase: "x".repeat(40), resguardo: "y".repeat(40), caduca: "2030-01-01T00:00:00Z" });
    assert.equal((await t.cuaderno.entrar({ usuario: tarjeta.usuario, clave: tarjeta.clave })).ok, false);
    assert.equal(t.memoriaDePestana.length, 0);
  });
});

/* ── Apuntar y guardar ────────────────────────────────────────── */
test("lo que se apunta se guarda primero en el dispositivo y después sube a su pestaña de la hoja", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await d.conectada(), tarjeta = mundo.tarjeta(1), usuario = tarjeta.usuario;
    await t.cuaderno.entrar({ usuario, clave: tarjeta.clave });
    const marcas = [];
    t.cuaderno.alCambiar(e => marcas.push(e.texto));
    t.juego.estado = { puntos: 120, niveles: [1, 2] };
    assert.deepEqual(t.cuaderno.apuntarNota({ id: "r-k3f9x2mq", criterio: "5.1", aciertos: 9, intentos: 10, titulo: "El caso de la tilde perdida", clase: "caso", sello: 3 }),
      { apuntada: true, id: "r-k3f9x2mq", codigo: "LCL.5.5.1" });
    assert.equal(t.cuaderno.apuntarResultado({
      actividad: "caso-1", minutos: 12, destrezas: [{ destreza: "tilde-agudas", nombre: "Tilde en las agudas", aciertos: 9, intentos: 10 }],
      evidencia: { lugar: "archivo", evento: "resuelto", datos: { pistas: 3, a_la_primera: true } },
    }).apuntada, true);
    assert.equal(t.cuaderno.partidaCambiada({ avance: 2 }).apuntada, true);
    assert.equal(d.red.guardados().length, 0, "todavía no ha salido nada");
    assert.equal(t.cuaderno.estado().texto, "Pendiente de guardar (5)");
    assert.equal(d.pendientes()[usuario].items.length, 5);
    const marcaDePartida = d.pendientes()[usuario].items.find(x => x.tipo === "partida");
    assert.deepEqual(marcaDePartida.copia, { avance: 2, datos: { puntos: 120, niveles: [1, 2] } }, "de la partida se apunta que hay partida por subir, con una copia por si el ordenador se apaga");
    assert.equal(t.juego.preguntas, 1);

    await mundo.pasar(1000);
    assert.equal(d.red.guardados().length, 1, "todo va en un solo envío");
    assert.equal(t.cuaderno.estado().texto, "Guardado ✔");
    assert.ok(marcas.includes("Guardando…"), "mientras sube, la marca dice «Guardando…»");
    assert.deepEqual(d.pendientes()[usuario].items, []);

    const [n] = mundo.hoja("Notas");
    assert.deepEqual([n.usuario, n.juego, n.area, n.codigo, n.criterio, n.nota, n.calificacion, n.aciertos, n.intentos, n.tipo, n.titulo, n.donde, n.sello, n.id],
      [usuario, "lalupa", "LCL", "LCL.5.5.1", "5.1.a", 9, "SB", 9, 10, "caso", "El caso de la tilde perdida", "aula", 3, "r-k3f9x2mq"]);
    const [dz] = mundo.hoja("Destrezas");
    assert.deepEqual([dz.usuario, dz.destreza, dz.nombre, dz.aciertos, dz.intentos, dz.dias, dz.estado, dz.nivel, dz.area], [usuario, "tilde-agudas", "Tilde en las agudas", 9, 10, 1, "dominada", 3, "LCL"]);
    const [se] = mundo.hoja("Sesiones");
    assert.deepEqual([se.usuario, se.donde, se.minutos, se.actividades, se.respuestas, se.aciertos], [usuario, "aula", 12, 1, 10, 9]);
    assert.match(se.id, /^\d{8}-[a-z0-9]{4}$/);
    assert.equal(se.fecha, diaDe(mundo.reloj.ahora()));
    const [ev] = mundo.hoja("Evidencias");
    assert.deepEqual([ev.usuario, ev.lugar, ev.actividad, ev.evento, ev.datos], [usuario, "archivo", "caso-1", "resuelto", '{"pistas":3,"a_la_primera":true}']);
    const p = mundo.partidaEnHoja(usuario);
    assert.deepEqual(p.datos, { puntos: 120, niveles: [1, 2] });
    assert.equal(p.avance, 2);
    assert.equal(mundo.hoja("Avisos").length, 0, "la hoja no ha tenido que avisar de nada");
  });
});

test("el ejemplo de uso del diseño (apartado 5.2) funciona tal como está escrito", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), tarjeta = mundo.tarjeta(3);
    let partida = { puntos: 40, niveles: [1, 2, 3] };
    const t = await d.conectada({ juego: "verbopolis", area: "LCL", juegoDeMentira: { partida: () => ({ puntos: partida.puntos, niveles: partida.niveles }), olvidar() {} } });
    const cuaderno = t.cuaderno;
    const sesion = (await cuaderno.entrar({ usuario: tarjeta.usuario, clave: tarjeta.clave })).sesion;
    partida = (sesion && sesion.partida("principal")) || partida;
    let marca = "";
    cuaderno.alCambiar(e => { marca = e.texto; });
    const evaluacion = { id: 12, titulo: "Pretérito imperfecto" };
    cuaderno.apuntarResultado({ actividad: "nivel-4", minutos: 6, destrezas: [{ destreza: "preterito-imperfecto", aciertos: 8, intentos: 10 }] });
    cuaderno.apuntarNota({ id: "eval-" + evaluacion.id, criterio: "5.1", titulo: evaluacion.titulo, aciertos: 17, intentos: 20 });
    cuaderno.partidaCambiada({ avance: partida.puntos });
    await cuaderno.salir();
    assert.equal(marca, "Todo guardado ✔ Ya puedes cerrar");
    assert.equal(mundo.hoja("Notas")[0].codigo, "LCL.5.5.1");
    assert.equal(mundo.hoja("Notas")[0].nota, 8.5);
    assert.equal(mundo.hoja("Notas")[0].id, "eval-12");
    assert.equal(mundo.hoja("Destrezas")[0].destreza, "preterito-imperfecto");
    assert.equal(mundo.hoja("Sesiones")[0].minutos, 6);
    assert.deepEqual(mundo.partidaEnHoja(tarjeta.usuario, "verbopolis").datos, { puntos: 40, niveles: [1, 2, 3] });
    assert.equal(cuaderno.quien(), null);
  });
});

test("el mismo examen hecho por dos alumnos son dos filas, aunque el identificador sea el mismo", async () => {
  await conMundo(async mundo => {
    for (const n of [1, 2]) {
      const t = await mundo.dispositivo().conectada({ juego: "multiplicopolis" });
      await t.cuaderno.entrar({ usuario: mundo.tarjeta(n).usuario, clave: mundo.tarjeta(n).clave });
      assert.equal(t.cuaderno.apuntarNota({ id: "ex-t0031", aciertos: 10 + n, intentos: 20, clase: "examen", titulo: "Tablas del 6 al 9" }).apuntada, true);
      await t.cuaderno.enviarAhora();
    }
    const notas = mundo.hoja("Notas");
    assert.equal(notas.length, 2);
    assert.deepEqual(notas.map(n => n.usuario).sort(), [mundo.tarjeta(1).usuario, mundo.tarjeta(2).usuario].sort());
    assert.deepEqual(notas.map(n => n.codigo), ["", ""], "una nota sin criterio se guarda sin código");
    assert.deepEqual(notas.map(n => n.area), ["MAT", "MAT"]);
  });
});

test("la sesión del día y las destrezas ocupan un solo sitio en la lista, y sus contadores se van sumando", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await d.conectada(), tarjeta = mundo.tarjeta(1);
    await t.cuaderno.entrar({ usuario: tarjeta.usuario, clave: tarjeta.clave });
    for (let i = 0; i < 4; i++) t.cuaderno.apuntarResultado({ actividad: "ronda", minutos: 2.4, destrezas: [{ destreza: "tilde-agudas", aciertos: 4, intentos: 5 }, { destreza: "tilde-llanas", aciertos: 1, intentos: 5 }] });
    assert.equal(d.pendientes()[tarjeta.usuario].items.length, 3, "una sesión y dos destrezas, no doce elementos");
    await t.cuaderno.enviarAhora();
    // Sigue jugando después de que la hoja lo confirmara: los totales siguen creciendo, no empiezan de cero.
    t.cuaderno.apuntarResultado({ actividad: "ronda", minutos: 2.4, destrezas: [{ destreza: "tilde-agudas", aciertos: 5, intentos: 5 }] });
    await mundo.pasar(21000);
    await t.cuaderno.enviarAhora();
    const [se] = mundo.hoja("Sesiones");
    assert.equal(mundo.hoja("Sesiones").length, 1, "una fila por alumno, juego, día y entrada");
    assert.deepEqual([se.minutos, se.actividades, se.respuestas, se.aciertos], [12, 5, 45, 25]);
    const agudas = mundo.hoja("Destrezas").find(x => x.destreza === "tilde-agudas"), llanas = mundo.hoja("Destrezas").find(x => x.destreza === "tilde-llanas");
    assert.deepEqual([agudas.aciertos, agudas.intentos, agudas.estado, agudas.dias], [21, 25, "le-sale", 1]);
    assert.deepEqual([llanas.aciertos, llanas.intentos, llanas.estado, llanas.nivel], [4, 20, "aprendiendo", 1]);
    assert.deepEqual(t.cuaderno.destrezas().map(x => [x.destreza, x.aciertos, x.intentos]), [["tilde-agudas", 21, 25], ["tilde-llanas", 4, 20]]);
  });
});

test("lo que la biblioteca sabe que es imposible no llega a la lista, y el juego recibe el motivo", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await d.conectada(), tarjeta = mundo.tarjeta(1);
    await t.cuaderno.entrar({ usuario: tarjeta.usuario, clave: tarjeta.clave });
    const c = t.cuaderno;
    assert.equal(c.apuntarNota({ id: "r-0001", aciertos: 11, intentos: 10 }).motivo, "numeros");
    assert.equal(c.apuntarNota({ id: "r-0001", aciertos: 0, intentos: 0 }).motivo, "numeros");
    assert.equal(c.apuntarNota({ id: "r-0001", aciertos: 1.5, intentos: 3 }).motivo, "numeros");
    assert.equal(c.apuntarNota({ id: "x", aciertos: 1, intentos: 3 }).motivo, "id");
    assert.equal(c.apuntarNota({ id: "r-0001", aciertos: 1, intentos: 3, clase: "inventada" }).motivo, "clase");
    assert.equal(c.apuntarNota({ id: "r-0001", aciertos: 1, intentos: 3, criterio: "cinco" }).motivo, "criterio");
    assert.equal(c.apuntarNota({ id: "r-0001", aciertos: 1, intentos: 3, sello: 7 }).motivo, "numeros");
    assert.equal(c.partidaCambiada({ hueco: "con-zorro-61", avance: 1 }).motivo, "hueco", "las parejas no están en esta entrega");
    assert.equal(c.apuntarEvidencia({ lugar: "pista", evento: "partido", datos: { frase: "esto es una frase entera" } }).motivo, "forma");
    assert.deepEqual(c.apuntarResultado({ actividad: "x", destrezas: [{ destreza: "t", aciertos: 1, intentos: 1 }, { destreza: "tabla-7", aciertos: 3, intentos: 2 }] }).descartadas, ["t", "tabla-7"]);
    assert.equal(d.pendientes()[tarjeta.usuario].items.length, 1, "solo ha quedado la sesión del día");
    // Un título largo o con saltos de línea se recorta en lugar de perder la nota.
    // Y los caracteres invisibles se quitan: uno delante de un «=» escondería una fórmula, y la hoja lo rechazaría.
    c.apuntarNota({ id: "r-0003", aciertos: 1, intentos: 3, titulo: "\u200b=\u200b1+1\ufeff" });
    assert.equal(d.pendientes()[tarjeta.usuario].items.find(x => x.id === "r-0003").datos.titulo, "1+1");
    c.apuntarNota({ id: "r-0002", aciertos: 1, intentos: 3, titulo: "Uno\nDos " + "x".repeat(100) });
    const titulo = d.pendientes()[tarjeta.usuario].items.find(x => x.id === "r-0002").datos.titulo;
    assert.equal(titulo.length, 60);
    assert.ok(!titulo.includes("\n"));
  });
});

test("lo que la hoja rechaza sale de la lista, no se reintenta y queda apuntado para la zona del maestro", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await d.conectada(), tarjeta = mundo.tarjeta(1);
    await t.cuaderno.entrar({ usuario: tarjeta.usuario, clave: tarjeta.clave });
    // El criterio 9.9 tiene forma de criterio, pero no existe en Lengua de 5.º: eso solo lo sabe la hoja.
    assert.equal(t.cuaderno.apuntarNota({ id: "r-malo", criterio: "9.9", aciertos: 1, intentos: 2 }).apuntada, true);
    t.cuaderno.apuntarNota({ id: "r-bueno", criterio: "5.1", aciertos: 1, intentos: 2 });
    const r = await t.cuaderno.enviarAhora();
    assert.equal(r.ok, true);
    assert.equal(r.pendientes, 0);
    assert.deepEqual(mundo.hoja("Notas").map(n => n.id), ["r-bueno"]);
    const avisos = t.cuaderno.resumen().avisos;
    assert.equal(avisos.length, 1);
    assert.equal(avisos[0].tipo, "rechazo");
    assert.equal(avisos[0].usuario, tarjeta.usuario);
    assert.match(avisos[0].texto, /criterio/);
    await mundo.pasar(5 * 60000);
    assert.equal(d.red.guardados().length, 1, "no se vuelve a enviar");
    t.cuaderno.borrarAvisos();
    assert.deepEqual(t.cuaderno.avisos(), []);
  });
});

test("una nota propuesta por el juego lleva el criterio y el trimestre que dice el cuaderno", async () => {
  await conMundo({ grupo: "3A", curso: 3, propuestas: "matemopolis" }, async mundo => {
    const t = await mundo.dispositivo().conectada({ juego: "matemopolis" }), tarjeta = mundo.tarjeta(1);
    await t.cuaderno.entrar({ usuario: tarjeta.usuario, clave: tarjeta.clave });
    assert.deepEqual(t.cuaderno.apuntarNota({ clase: "propuesta", criterio: "1.2", nota: 6, titulo: "Propuesta del juego" }), { apuntada: true, id: "propuesta-MAT.3.1.2-t1", codigo: "MAT.3.1.2" });
    assert.equal(t.cuaderno.apuntarNota({ clase: "propuesta", nota: 6 }).motivo, "criterio");
    assert.equal(t.cuaderno.apuntarNota({ clase: "propuesta", criterio: "1.2", nota: 6.5 }).motivo, "numeros");
    await t.cuaderno.enviarAhora();
    const [n] = mundo.hoja("Notas");
    assert.deepEqual([n.tipo, n.codigo, n.nota, n.calificacion, n.id], ["propuesta", "MAT.3.1.2", 6, "BI", "propuesta-MAT.3.1.2-t1"]);
  });
});

test("desde casa sube solo lo necesario para seguir: partida, destrezas y el día, sin notas ni minutos", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await d.conectada({ enCasa: true }), tarjeta = mundo.tarjeta(1);
    assert.equal(d.leer("cuaderno-conexion").credencial, "");
    const s = (await t.cuaderno.entrar({ usuario: tarjeta.usuario, clave: tarjeta.clave })).sesion;
    assert.equal(s.donde, "casa");
    assert.equal(s.deCasa, "progreso");
    assert.deepEqual(t.cuaderno.apuntarNota({ id: "r-casa", criterio: "5.1", aciertos: 5, intentos: 5 }), { apuntada: false, motivo: "casa" });
    assert.equal(t.cuaderno.apuntarEvidencia({ lugar: "casa", evento: "hecho" }).motivo, "casa");
    t.cuaderno.apuntarResultado({ actividad: "caso-2", minutos: 25, destrezas: [{ destreza: "tilde-agudas", aciertos: 3, intentos: 4 }], evidencia: { lugar: "casa", evento: "hecho" } });
    t.juego.estado = { puntos: 7, niveles: [1] };
    t.cuaderno.partidaCambiada({ hueco: "casa", avance: 1 });
    const enviado = d.pendientes()[tarjeta.usuario].items.find(x => x.tipo === "sesion");
    assert.deepEqual(Object.keys(enviado.datos), ["dia"], "de casa no sale del dispositivo ni un minuto");
    await t.cuaderno.enviarAhora();
    assert.equal(mundo.hoja("Notas").length, 0);
    assert.equal(mundo.hoja("Evidencias").length, 0);
    const [se] = mundo.hoja("Sesiones");
    assert.deepEqual([se.donde, se.minutos, se.respuestas], ["casa", "", ""]);
    assert.match(String(se.recibido), /^\d{4}-\d{2}-\d{2}$/, "de casa no se guarda la hora");
    assert.equal(mundo.hoja("Destrezas").length, 1);
    assert.deepEqual(mundo.partidaEnHoja(tarjeta.usuario, "lalupa", "casa").datos, { puntos: 7, niveles: [1] });
    assert.equal(mundo.hoja("Avisos").length, 0, "la biblioteca no manda lo que la hoja iba a rechazar");
  });
});

test("el usuario de la pantalla de la clase solo deja evidencias", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await d.conectada({ juego: "pabellon" }), pantalla = mundo.clase.pantalla;
    const s = (await t.cuaderno.entrar({ usuario: pantalla.usuario, clave: pantalla.clave })).sesion;
    assert.equal(s.esPantalla, true);
    assert.equal(s.nombre, "Pantalla 5B");
    assert.equal(t.cuaderno.apuntarNota({ id: "r-0001", aciertos: 1, intentos: 1 }).motivo, "pantalla");
    assert.equal(t.cuaderno.partidaCambiada({ avance: 3 }).motivo, "pantalla");
    assert.equal(t.cuaderno.apuntarResultado({ actividad: "ruleta", minutos: 5 }).motivo, "pantalla");
    assert.equal(t.cuaderno.apuntarResultado({ actividad: "ruleta", evidencia: { lugar: "pantalla", evento: "reto", datos: { reto: "equilibrio", sentada: true } } }).apuntada, true);
    await t.cuaderno.enviarAhora();
    assert.equal(mundo.hoja("Evidencias").length, 1);
    assert.equal(mundo.hoja("Evidencias")[0].actividad, "ruleta");
    assert.equal(mundo.hoja("Sesiones").length, 0);
    assert.equal(mundo.hoja("Avisos").length, 0);
  });
});

/* ── La escala común ──────────────────────────────────────────── */
test("la escala de notas es la misma que la del programa de la hoja, número a número", () => {
  for (let intentos = 1; intentos <= 60; intentos++) {
    for (let aciertos = 0; aciertos <= intentos; aciertos++) {
      const n = nota(aciertos, intentos);
      assert.equal(n, delServidor.notaDe(aciertos, intentos), aciertos + "/" + intentos);
      assert.equal(notaEntera(n), delServidor.notaEntera(n));
      assert.equal(calificacion(n), delServidor.calificacionDe(n));
    }
  }
  assert.equal(nota(0, 10), 1, "nunca menos de 1");
  assert.equal(calificacion(4.5), "SU", "los medios suben: un 4,5 es un 5");
  assert.equal(calificacion(4.4), "IN");
  assert.deepEqual([1, 5, 6, 7, 8, 9, 10].map(calificacion), ["IN", "SU", "BI", "NT", "NT", "SB", "SB"]);
});

test("el código único de un criterio se monta con el área, el curso y el criterio, y existe en la lista de la hoja", () => {
  assert.equal(codigoDeCriterio("LCL", 5, "5.1"), "LCL.5.5.1");
  assert.equal(codigoDeCriterio("MAT", "3", "1.2"), "MAT.3.1.2");
  assert.equal(codigoDeCriterio("EFI", 5, "EFI.5.1.3"), "EFI.5.1.3");
  assert.equal(codigoDeCriterio("LCL", 5, "5.1.a"), "");
  assert.equal(codigoDeCriterio("XXX", 5, "5.1"), "");
  assert.equal(codigoDeCriterio("LCL", 7, "5.1"), "");
  for (const [area, curso, criterio] of [["LCL", 5, "5.1"], ["MAT", 3, "1.2"], ["EFI", 5, "1.3"]]) {
    assert.notEqual(delServidor.criterioCorto(codigoDeCriterio(area, curso, criterio)), null);
  }
});

test("los usuarios y las fechas se leen como los leería un niño", () => {
  assert.equal(nombreDeUsuario("lince-27"), "Lince 27");
  assert.equal(nombreDeUsuario("pantalla-5b"), "Pantalla 5B");
  // El usuario se teclea sin tildes, pero el nombre que lee el niño va bien escrito.
  assert.equal(nombreDeUsuario("buho-52"), "Búho 52");
  assert.equal(nombreDeUsuario("aguila-10"), "Águila 10");
  assert.equal(nombreDeUsuario("pinguino-31"), "Pingüino 31");
  assert.equal(nombreDeUsuario("colibri-63"), "Colibrí 63");
  assert.equal(nombreDeUsuario("<b>x</b>"), "");
  assert.equal(nombreDeUsuario(null), "");
  const ahora = Date.parse("2027-01-12T09:00:00Z");
  assert.equal(textoDeCuando("2027-01-11T16:02:00Z", ahora), "ayer a las 17:02");
  assert.equal(textoDeCuando("2027-01-12T08:41:00Z", ahora), "hoy a las 9:41");
  assert.equal(textoDeCuando("2027-01-12T00:05:00Z", ahora), "hoy a la 1:05");
  assert.equal(textoDeCuando("2027-01-11", ahora), "ayer", "lo de casa llega sin hora");
  assert.equal(textoDeCuando("2026-12-03T10:00:00Z", ahora), "el 3 de diciembre a las 11:00");
  assert.equal(textoDeCuando("2027-06-30T22:30:00Z", Date.parse("2027-07-01T08:00:00Z")), "hoy a las 0:30", "en verano España va dos horas por delante");
  assert.equal(textoDeCuando("no es una fecha", ahora), "");
  assert.equal(diaDe(Date.parse("2027-01-12T23:30:00Z")), delServidor.diaDe(Date.parse("2027-01-12T23:30:00Z")));
});

test("crearCuaderno avisa al programador si falta el juego o el área no existe", () => {
  const entorno = { memoria: memoriaDeMentira(), memoriaDePestana: memoriaDeMentira(), ventana: null, documento: null, ubicacion: null, historial: null };
  assert.throws(() => crearCuaderno({ entorno }), /juego/);
  assert.throws(() => crearCuaderno({ juego: "lalupa", area: "LEN", entorno }), /area/);
  assert.equal(crearCuaderno({ juego: "lalupa", entorno }).area, "LCL");
  assert.equal(crearCuaderno({ juego: "pabellon", entorno }).area, "EFI");
});
