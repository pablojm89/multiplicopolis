// La biblioteca de los juegos en ordenadores compartidos: salir, la sesión que se cierra sola, el resguardo que
// sube lo que un alumno dejó pendiente, lo que queda (y lo que no queda) en el dispositivo, y la zona del maestro.
import test from "node:test";
import assert from "node:assert/strict";
import { conMundo, memoriaDeMentira } from "./navegador-de-mentira.js";

async function dentro(mundo, d, n = 1, opciones = {}) {
  const t = await d.conectada(opciones), tarjeta = mundo.tarjeta(n);
  const r = await t.cuaderno.entrar({ usuario: tarjeta.usuario, clave: tarjeta.clave });
  assert.equal(r.ok, true, JSON.stringify(r));
  t.sesion = r.sesion; t.usuario = tarjeta.usuario;
  return t;
}
// Una ronda de juego: cambia la partida y apunta un resultado y una nota.
function jugar(t, puntos, idDeNota) {
  t.juego.estado = { puntos, niveles: Array.from({ length: puntos / 10 }, (_, i) => i + 1) };
  t.cuaderno.apuntarResultado({ actividad: "ronda", minutos: 5, destrezas: [{ destreza: "tilde-agudas", aciertos: 4, intentos: 5 }] });
  if (idDeNota) t.cuaderno.apuntarNota({ id: idDeNota, criterio: "5.1", aciertos: 8, intentos: 10, clase: "caso" });
  t.cuaderno.partidaCambiada({ avance: puntos / 10 });
}

/* ── Salir ────────────────────────────────────────────────────── */
test("«Salir» envía lo pendiente y borra el pase; en un dispositivo del aula no queda la partida de nadie", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d);
    const salidas = [];
    t.cuaderno.alSalir(x => salidas.push(x));
    jugar(t, 30, "r-0001");
    const r = await t.cuaderno.salir();
    assert.deepEqual(r, { ok: true, pendientes: 0 });
    assert.equal(t.cuaderno.quien(), null);
    assert.equal(t.memoriaDePestana.getItem("cuaderno-sesion"), null, "el pase se ha borrado");
    assert.deepEqual(salidas, [{ motivo: "salir", usuario: t.usuario }]);
    assert.equal(mundo.hoja("Notas").length, 1);
    assert.equal(mundo.partidaEnHoja(t.usuario).avance, 3);
    assert.deepEqual(t.juego.olvidados, [t.usuario], "el juego borra lo que guardaba de ese alumno");
    const queda = d.pendientes()[t.usuario];
    assert.deepEqual(queda.items, []);
    assert.equal(queda.resguardo, undefined, "sin nada por subir, el resguardo se borra");
    assert.ok(!d.memoria.todo().includes('"puntos"'), "en la memoria del navegador no queda la partida");
    assert.equal(t.cuaderno.estado().texto, "Todo guardado ✔ Ya puedes cerrar", "la marca no se queda en blanco: dice que ya se puede cerrar");
    assert.equal(t.cuaderno.estado().clase, "todo-guardado");
    // Ya fuera, lo que el juego intente apuntar no va a ningún sitio.
    assert.equal(t.cuaderno.apuntarNota({ id: "r-0002", aciertos: 1, intentos: 1 }).motivo, "sin-cuaderno");
    // Al volver a entrar, en ese dispositivo o en otro, la partida vuelve de la hoja.
    const otra = await dentro(mundo, mundo.dispositivo());
    assert.deepEqual(otra.sesion.partida(), { puntos: 30, niveles: [1, 2, 3] });
    assert.deepEqual(otra.sesion.detalleDePartida(), { avance: 3, origen: "hoja" });
    assert.match(otra.sesion.ultimaPartida.texto, /^hoy a las? \d{1,2}:\d{2}$/);
    assert.deepEqual(otra.cuaderno.destrezas().map(x => [x.juego, x.destreza, x.aciertos, x.intentos]), [["lalupa", "tilde-agudas", 4, 5]]);
  });
});

test("en un dispositivo de casa la partida se queda: no hay un «siguiente alumno»", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1, { enCasa: true });
    jugar(t, 20);
    await t.cuaderno.salir();
    assert.deepEqual(t.juego.olvidados, []);
    assert.equal(d.pendientes()[t.usuario], undefined, "y no queda ni el resguardo");
    assert.equal(mundo.partidaEnHoja(t.usuario).avance, 2);
    assert.match(String(mundo.hoja("Partidas")[0].actualizado), /^\d{4}-\d{2}-\d{2}$/);
    const otraVez = await dentro(mundo, d, 1, { enCasa: true });
    assert.equal(otraVez.sesion.ultimaPartida.texto, "hoy", "de casa no se sabe la hora");
  });
});

/* ── El resguardo ─────────────────────────────────────────────── */
test("lo que un alumno dejó pendiente sube solo con su resguardo en cuanto alguien abre un juego en ese dispositivo", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    d.red.cortada = true;                 // suena el timbre sin red
    jugar(t, 40, "r-0001");
    const r = await t.cuaderno.salir();
    assert.equal(r.pendientes, 4);
    assert.equal(t.cuaderno.quien(), null, "el pase se borra aunque no se haya podido enviar");
    assert.deepEqual(t.juego.olvidados, [], "todavía no se borra lo suyo: no está confirmado");
    const suyo = d.pendientes()[t.usuario];
    assert.ok(suyo.resguardo);
    assert.deepEqual(suyo.items.find(x => x.tipo === "partida").copia, { avance: 4, datos: { puntos: 40, niveles: [1, 2, 3, 4] } });
    assert.ok(!d.memoria.todo().includes(mundo.tarjeta(1).clave));

    // Al día siguiente, con red, otra alumna abre otro juego en esa tableta. No entra todavía.
    mundo.apagado(20 * 3600000);
    d.red.cortada = false;
    const otra = d.pestana({ juego: "verbopolis" });
    otra.juego.estado = { puntos: 999, niveles: [99] };   // lo que haya en ese juego no tiene nada que ver
    assert.equal(otra.cuaderno.estado().deOtros, 4);
    await mundo.pasar(5000);
    assert.equal(mundo.hoja("Notas").length, 1);
    assert.equal(mundo.hoja("Notas")[0].usuario, t.usuario, "sube a nombre de quien lo dejó");
    assert.equal(mundo.hoja("Notas")[0].donde, "aula");
    assert.deepEqual(mundo.partidaEnHoja(t.usuario).datos, { puntos: 40, niveles: [1, 2, 3, 4] }, "y sube su partida, no la del juego que está abierto");
    assert.equal(otra.juego.preguntas, 0, "al juego abierto no se le ha preguntado por la partida de otro");
    const guardado = d.red.guardados().at(-1).cuerpo;
    assert.ok(guardado.resguardo && !guardado.pase, "con el resguardo, que solo sirve para subir");
    assert.equal(guardado.juego, "lalupa");
    assert.equal(d.pendientes()[t.usuario].resguardo, undefined, "y el resguardo se borra al quedar la lista vacía");
    assert.ok(!d.memoria.todo().includes('"puntos"'));
    // Cuando se abre el juego donde estaba su partida, ese juego borra lo que guardaba de él.
    const laLupa = d.pestana({ juego: "lalupa" });
    assert.deepEqual(laLupa.juego.olvidados, [t.usuario]);
    assert.deepEqual(d.pestana({ juego: "lalupa" }).juego.olvidados, [], "una sola vez");
  });
});

test("cerrar la pestaña sin pulsar «Salir» tampoco pierde nada, y lo suyo sube en cuanto se abre otra página", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    d.red.cortada = true;
    jugar(t, 20, "r-0001");
    t.ventana.emitir("pagehide");          // cierra la pestaña: la página avisa de que se va, con el pase dentro
    mundo.apagado(1000);
    d.red.cortada = false;
    const nueva = d.pestana();               // otra pestaña, otra memoria de pestaña
    assert.equal(nueva.cuaderno.sesionPorConfirmar(), null);
    // La página que se fue dejó dicho que se iba: no hay que esperar a que caduque su latido.
    assert.match(nueva.cuaderno.estado().texto, /Guardando lo que faltaba… no cierres todavía/);
    await mundo.pasar(25000);
    assert.equal(mundo.hoja("Notas").length, 1);
    assert.deepEqual(mundo.partidaEnHoja(t.usuario).datos, { puntos: 20, niveles: [1, 2] });
    assert.deepEqual(d.pendientes()[t.usuario].items, []);
    assert.deepEqual(nueva.juego.olvidados, [t.usuario], "y, ya confirmado, en el dispositivo del aula no queda su partida");
  });
});

test("si el ordenador se apaga de golpe, lo jugado desde el último guardado no se pierde: tampoco la partida", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    jugar(t, 10, "r-0001");
    await t.cuaderno.enviarAhora();
    assert.deepEqual(mundo.partidaEnHoja(t.usuario).datos, { puntos: 10, niveles: [1] });
    // Hace dos niveles más y, sin que el navegador avise de nada (ni página oculta ni página que se va), se va la luz.
    await mundo.pasarJugando(t, 30000);
    jugar(t, 20, "r-0002");
    await mundo.pasar(1000);
    jugar(t, 30, "r-0003");                 // un segundo después del anterior, y tres segundos antes del apagón
    mundo.apagado(3000);
    const marca = d.pendientes()[t.usuario].items.find(x => x.tipo === "partida");
    assert.deepEqual(marca.copia.datos, { puntos: 30, niveles: [1, 2, 3] }, "junto a la marca de «partida por subir» hay una copia de la partida");
    // Al día siguiente alguien abre el juego en ese ordenador, sin entrar.
    mundo.apagado(20 * 3600000);
    const nueva = d.pestana({ memoriaDePestana: memoriaDeMentira() });
    await mundo.pasar(30000);
    assert.deepEqual(mundo.partidaEnHoja(t.usuario).datos, { puntos: 30, niveles: [1, 2, 3] }, "la partida sube con el resguardo, entera");
    assert.equal(mundo.hoja("Notas").length, 3);
    assert.deepEqual(d.pendientes()[t.usuario].items, []);
    assert.equal(nueva.cuaderno.estado().pendientes, 0);
  });
});

test("con la página abierta en otra pestaña (o con la tapa bajada), lo de ese alumno espera a su pestaña un par de minutos", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    d.red.cortada = true;
    jugar(t, 20, "r-0001");
    t.documento.visibilityState = "hidden";
    t.documento.emitir("visibilitychange");   // baja la tapa: la página se queda dormida, sin avisar de que se va
    mundo.apagado(1000);
    d.red.cortada = false;
    const nueva = d.pestana();
    // Durante un par de minutos podría seguir dentro en la otra pestaña, y lo suyo lo sube su pestaña: no se toca.
    await mundo.pasar(60000);
    assert.equal(mundo.hoja("Notas").length, 0);
    assert.deepEqual(nueva.juego.olvidados, []);
    // Pasado ese rato sin dar señales, se da por hecho que ya no está y lo suyo sube con el resguardo.
    await mundo.pasar(120000);
    assert.equal(mundo.hoja("Notas").length, 1);
    assert.deepEqual(mundo.partidaEnHoja(t.usuario).datos, { puntos: 20, niveles: [1, 2] });
    assert.deepEqual(d.pendientes()[t.usuario].items, []);
  });
});

test("un resguardo que ya no vale no borra lo pendiente: espera a que el alumno vuelva a entrar", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    d.red.cortada = true;
    jugar(t, 20, "r-0001");
    await t.cuaderno.salir();
    d.red.cortada = false;
    mundo.servidor.maestro("cerrarSesiones", {});   // el maestro anula todos los permisos repartidos
    const otra = d.pestana();
    await mundo.pasar(10 * 60000);
    assert.equal(mundo.hoja("Notas").length, 0);
    assert.equal(d.red.guardados().length, 2, "lo intenta una vez y no insiste");
    const res = otra.cuaderno.resumen();
    assert.deepEqual(res.pendientes, [{ usuario: t.usuario, nombre: t.sesion.nombre, cuantos: 4, conResguardo: false, esperaAlAlumno: true }]);
    // El alumno vuelve a esa tableta y entra: lo suyo sube con el pase nuevo.
    const vuelve = d.pestana();
    const r = await vuelve.cuaderno.entrar({ usuario: t.usuario, clave: mundo.tarjeta(1).clave });
    assert.deepEqual(r.sesion.partida(), { puntos: 20, niveles: [1, 2] }, "y sigue con la partida que tenía en el dispositivo");
    assert.equal(r.sesion.detalleDePartida().origen, "dispositivo");
    await mundo.pasar(5000);
    assert.equal(mundo.hoja("Notas").length, 1);
    assert.equal(mundo.partidaEnHoja(t.usuario).avance, 2);
    assert.equal(vuelve.cuaderno.estado().texto, "Guardado ✔");
  });
});

test("una partida que quedó sin subir en otro dispositivo no vuelve a él: espera en la hoja y se junta al entrar en cualquier sitio", async () => {
  await conMundo(async mundo => {
    const tableta = mundo.dispositivo(), ordenador = mundo.dispositivo();
    const t = await dentro(mundo, tableta, 1);
    tableta.red.cortada = true;
    jugar(t, 20);                             // llega al nivel 2 en la tableta, sin red
    await t.cuaderno.salir();
    const o = await dentro(mundo, ordenador, 1);
    jugar(o, 50);                             // al día siguiente llega al nivel 5 en el ordenador
    await o.cuaderno.salir();
    assert.equal(mundo.partidaEnHoja(t.usuario).avance, 5);
    // La tableta recupera la red y alguien abre un juego en ella: su partida vieja no continúa la de la hoja. Sube con
    // el resguardo, la hoja la guarda aparte («en espera») y la tableta se queda limpia: nada depende de que el alumno
    // vuelva a sentarse en ella.
    tableta.red.cortada = false;
    tableta.pestana();
    await mundo.pasar(60000);
    assert.equal(mundo.partidaEnHoja(t.usuario).avance, 5, "la partida vieja no pisa la nueva");
    assert.equal(mundo.partidaEnHoja(t.usuario, "lalupa", "espera-principal").avance, 2, "pero tampoco se pierde: espera en la hoja");
    assert.deepEqual([tableta.pendientes()[t.usuario].items, tableta.pendientes()[t.usuario].resguardo], [[], undefined], "en la tableta no queda nada por subir de ese alumno, ni su resguardo");
    const intentos = tableta.red.guardados().length;
    await mundo.pasar(10 * 60000);
    assert.equal(tableta.red.guardados().length, intentos, "y no se reintenta en bucle");
    // El alumno entra en un TERCER dispositivo: recibe la de la hoja y la que esperaba, ya juntadas. Este juego no sabe
    // juntar, así que gana la de mayor avance; aun así se guarda, para que la hoja borre la que esperaba.
    const tercero = mundo.dispositivo();
    const p = await tercero.conectada();
    const r = await mundo.conTiempo(p.cuaderno.entrar({ usuario: t.usuario, clave: mundo.tarjeta(1).clave }));
    assert.deepEqual(r.sesion.partida(), { puntos: 50, niveles: [1, 2, 3, 4, 5] });
    assert.equal(r.sesion.detalleDePartida().origen, "juntada");
    await mundo.pasar(30000);
    assert.equal(p.cuaderno.estado().texto, "Guardado ✔");
    assert.equal(mundo.partidaEnHoja(t.usuario, "lalupa", "espera-principal"), null, "la que esperaba ya no está");
    assert.equal(mundo.partidaEnHoja(t.usuario).avance, 5);
    assert.equal(mundo.hoja("Avisos").filter(a => a.tipo === "rechazo").length, 0);
  });
});

// Un juego que sabe juntar dos partidas: se queda con los niveles de las dos.
const juntarNiveles = ({ mia, hoja }) => ({ avance: Math.max(mia.avance, hoja.avance), datos: { puntos: Math.max(mia.datos.puntos || 0, hoja.datos.puntos || 0), niveles: [...new Set([...(hoja.datos.niveles || []), ...(mia.datos.niveles || [])])].sort() } });
const jugarNivel = (t, nombre) => { t.juego.estado.niveles.push(nombre); t.juego.estado.puntos += 10; t.cuaderno.partidaCambiada({ avance: t.juego.estado.niveles.length }); };

test("si el juego sabe juntar, lo que esperaba en la hoja y lo de ahora se suman: no falta ningún nivel", async () => {
  // El lunes juega cuatro niveles en un ordenador y baja la tapa sin wifi. El martes se sienta en otro.
  await conMundo(async mundo => {
    const pcA = mundo.dispositivo(), pcB = mundo.dispositivo(), tarjeta = mundo.tarjeta(1), credenciales = { usuario: tarjeta.usuario, clave: tarjeta.clave };
    const a = await pcA.conectada({ juntar: juntarNiveles });
    await mundo.conTiempo(a.cuaderno.entrar(credenciales));
    jugarNivel(a, "lunes1");
    await mundo.conTiempo(a.cuaderno.enviarAhora());
    pcA.red.cortada = true;
    for (const n of ["lunes2", "lunes3", "lunes4"]) jugarNivel(a, n);
    a.ventana.emitir("pagehide");
    await mundo.apagado(20 * 3600000);
    // Martes, en otro ordenador: recibe solo lo que llegó a la hoja, juega y guarda.
    const b = await pcB.conectada({ juntar: juntarNiveles });
    const eb = await mundo.conTiempo(b.cuaderno.entrar(credenciales));
    b.juego.cargar(eb.sesion.partida());
    assert.deepEqual(b.juego.estado.niveles, ["lunes1"]);
    jugarNivel(b, "martes1");
    await mundo.conTiempo(b.cuaderno.salir());
    // Alguien abre un juego en el ordenador del lunes (sin entrar): lo pendiente sube solo y queda en espera.
    pcA.red.cortada = false;
    pcA.pestana({ juntar: juntarNiveles });
    await mundo.pasar(3 * 60000);
    assert.deepEqual(pcA.pendientes()[tarjeta.usuario].items, [], "el ordenador del lunes queda limpio");
    assert.deepEqual(mundo.partidaEnHoja(tarjeta.usuario).datos.niveles, ["lunes1", "martes1"]);
    assert.deepEqual(mundo.partidaEnHoja(tarjeta.usuario, "lalupa", "espera-principal").datos.niveles, ["lunes1", "lunes2", "lunes3", "lunes4"]);
    // Miércoles, en cualquier ordenador: al entrar tiene TODO lo jugado.
    const c = await mundo.dispositivo().conectada({ juntar: juntarNiveles });
    const ec = await mundo.conTiempo(c.cuaderno.entrar(credenciales));
    assert.deepEqual(ec.sesion.partida().niveles, ["lunes1", "lunes2", "lunes3", "lunes4", "martes1"]);
    await mundo.pasar(30000);
    assert.deepEqual(mundo.partidaEnHoja(tarjeta.usuario).datos.niveles, ["lunes1", "lunes2", "lunes3", "lunes4", "martes1"]);
    assert.equal(mundo.partidaEnHoja(tarjeta.usuario, "lalupa", "espera-principal"), null);
  });
});

test("un nivel jugado mientras el guardado va de camino no se pierde si vuelve «conflicto»", async () => {
  await conMundo(async mundo => {
    const pc1 = mundo.dispositivo(), pc2 = mundo.dispositivo(), tarjeta = mundo.tarjeta(1), credenciales = { usuario: tarjeta.usuario, clave: tarjeta.clave };
    const uno = await pc1.conectada({ juntar: juntarNiveles });
    await mundo.conTiempo(uno.cuaderno.entrar(credenciales));
    jugarNivel(uno, "a1");
    await mundo.conTiempo(uno.cuaderno.enviarAhora());
    // El mismo alumno, en otro ordenador, guarda por su cuenta.
    const dos = await pc2.conectada({ juntar: juntarNiveles });
    const e2 = await mundo.conTiempo(dos.cuaderno.entrar(credenciales));
    dos.juego.cargar(e2.sesion.partida());
    jugarNivel(dos, "b2");
    await mundo.pasar(25000);
    await mundo.conTiempo(dos.cuaderno.enviarAhora());
    assert.deepEqual(mundo.partidaEnHoja(tarjeta.usuario).datos.niveles, ["a1", "b2"]);
    // En el primero juega a3 y lo envía. Mientras la petición va de camino, termina a4.
    await mundo.pasar(25000);
    jugarNivel(uno, "a3");
    let colado = false;
    pc1.red.alPedir = () => { if (!colado) { colado = true; jugarNivel(uno, "a4"); } };
    await mundo.conTiempo(uno.cuaderno.enviarAhora());
    pc1.red.alPedir = null;
    assert.equal(colado, true);
    // Al volver el conflicto, el juego se queda con TODO: lo suyo de antes, lo del otro ordenador y lo jugado durante el vuelo.
    assert.deepEqual(uno.juego.estado.niveles, ["a1", "a3", "a4", "b2"]);
    await mundo.conTiempo(uno.cuaderno.salir());
    await mundo.pasar(60000);
    assert.deepEqual(mundo.partidaEnHoja(tarjeta.usuario).datos.niveles, ["a1", "a3", "a4", "b2"]);
    assert.deepEqual(pc1.pendientes()[tarjeta.usuario].items, []);
  });
});

test("si lo de la hoja es justo lo que este dispositivo envió, la partida del dispositivo sigue sin conflicto", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    jugar(t, 20);
    d.red.perder = true;                     // la hoja guarda, pero la respuesta no llega
    await t.cuaderno.salir();
    d.red.perder = false;
    assert.equal(mundo.partidaEnHoja(t.usuario).avance, 2);
    assert.equal(d.pendientes()[t.usuario].items.length, 3);
    const vuelve = d.pestana();
    const r = await vuelve.cuaderno.entrar({ usuario: t.usuario, clave: mundo.tarjeta(1).clave });
    assert.deepEqual(r.sesion.partida(), { puntos: 20, niveles: [1, 2] });
    await mundo.pasar(25000);
    assert.equal(vuelve.cuaderno.estado().texto, "Guardado ✔");
    assert.equal(mundo.hoja("Partidas").length, 1);
    assert.equal(mundo.hoja("Sesiones").length, 1);
    assert.equal(vuelve.juego.recibidas.length, 0);
  });
});

/* ── Al abrir con un pase vivo ────────────────────────────────── */
test("al recargar con la sesión viva se pregunta «¿Eres Lince 27?»; «Sí, sigo» continúa con lo último", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    jugar(t, 20);
    await t.cuaderno.enviarAhora();
    jugar(t, 30);                            // esto todavía no ha subido
    t.ventana.emitir("pagehide");            // recarga la página
    mundo.apagado(1000);
    const recargada = d.pestana({ memoriaDePestana: t.memoriaDePestana });
    const c = recargada.cuaderno;
    assert.deepEqual(c.sesionPorConfirmar(), { usuario: t.usuario, nombre: t.sesion.nombre });
    assert.equal(c.quien(), null, "hasta que conteste, no hay nadie dentro");
    assert.equal(c.apuntarNota({ id: "r-0001", aciertos: 1, intentos: 1 }).apuntada, false);
    const s = c.seguir();
    assert.equal(s.usuario, t.usuario);
    assert.deepEqual(s.partida(), { puntos: 30, niveles: [1, 2, 3] }, "sigue con lo último, también lo que no había subido");
    assert.equal(c.sesionPorConfirmar(), null);
    recargada.juego.cargar(s.partida());
    // Los contadores de la sesión del día siguen sumando en la misma fila.
    recargada.cuaderno.apuntarResultado({ actividad: "ronda", minutos: 5 });
    await mundo.pasar(25000);
    await c.salir();
    assert.equal(mundo.hoja("Sesiones").length, 1);
    assert.deepEqual([mundo.hoja("Sesiones")[0].minutos, mundo.hoja("Sesiones")[0].actividades], [15, 3]);
    assert.equal(mundo.partidaEnHoja(t.usuario).avance, 3);
  });
});

test("«No soy yo» cierra la sesión del anterior sin tocar su partida, y lo suyo sube con su resguardo", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    d.red.cortada = true;
    jugar(t, 30, "r-0001");
    t.ventana.emitir("pagehide");
    mundo.apagado(1000);
    d.red.cortada = false;
    // El siguiente alumno se sienta, y el juego (recién cargado, vacío) le pregunta.
    const siguiente = d.pestana({ memoriaDePestana: t.memoriaDePestana });
    assert.equal(siguiente.cuaderno.sesionPorConfirmar().usuario, t.usuario);
    const salidas = [];
    siguiente.cuaderno.alSalir(x => salidas.push(x.motivo));
    await siguiente.cuaderno.noSoyYo();
    assert.deepEqual(salidas, ["no-soy-yo"]);
    assert.equal(siguiente.cuaderno.sesionPorConfirmar(), null);
    assert.equal(t.memoriaDePestana.getItem("cuaderno-sesion"), null);
    await mundo.pasar(5000);
    assert.equal(siguiente.juego.preguntas, 0, "al juego recién abierto no se le pide la partida de nadie");
    assert.deepEqual(mundo.partidaEnHoja(t.usuario).datos, { puntos: 30, niveles: [1, 2, 3] }, "sube la del alumno anterior, intacta");
    assert.equal(mundo.hoja("Notas").length, 1);
    assert.ok(d.red.guardados().at(-1).cuerpo.resguardo);
    assert.deepEqual(siguiente.juego.olvidados, [t.usuario]);
    // Y entra con su propia contraseña.
    const r = await siguiente.cuaderno.entrar({ usuario: mundo.tarjeta(2).usuario, clave: mundo.tarjeta(2).clave });
    assert.equal(r.ok, true);
    assert.equal(r.sesion.partida(), null);
  });
});

test("entrar otro alumno con un pase ajeno sin contestar también cierra la sesión del anterior", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    jugar(t, 30);
    t.ventana.emitir("pagehide");
    mundo.apagado(1000);
    const siguiente = d.pestana({ memoriaDePestana: t.memoriaDePestana });
    const r = await siguiente.cuaderno.entrar({ usuario: mundo.tarjeta(2).usuario, clave: mundo.tarjeta(2).clave });
    assert.equal(r.ok, true);
    assert.equal(siguiente.cuaderno.quien().usuario, mundo.tarjeta(2).usuario);
    assert.equal(JSON.parse(t.memoriaDePestana.getItem("cuaderno-sesion")).usuario, mundo.tarjeta(2).usuario);
    assert.equal(d.pendientes()[t.usuario].vivo, 0);
  });
});

test("al pasar a otro juego en la misma pestaña se propone el mismo usuario, pero hay que escribir la contraseña", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    const otroJuego = d.pestana({ juego: "verbopolis", memoriaDePestana: t.memoriaDePestana });
    assert.equal(otroJuego.cuaderno.sesionPorConfirmar(), null);
    assert.deepEqual(otroJuego.cuaderno.usuarioSugerido(), { usuario: t.usuario, nombre: t.sesion.nombre });
    assert.equal(otroJuego.cuaderno.quien(), null);
    assert.equal(otroJuego.cuaderno.seguir(), null);
  });
});

/* ── La sesión que se cierra sola ─────────────────────────────── */
test("en el aula la sesión se cierra sola a los diez minutos sin tocar nada, después de enviar lo pendiente", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    const salidas = [];
    t.cuaderno.alSalir(x => salidas.push(x.motivo));
    jugar(t, 20, "r-0001");
    await mundo.pasar(1000);
    jugar(t, 30);
    await mundo.pasarJugando(t, 9 * 60000);
    assert.equal(t.cuaderno.quien().usuario, t.usuario, "mientras toca, sigue dentro");
    t.cuaderno.actividad();
    await mundo.pasar(9 * 60000 + 30000);
    assert.equal(t.cuaderno.quien().usuario, t.usuario, "nueve minutos y medio sin tocar: todavía dentro");
    await mundo.pasar(60000);
    assert.equal(t.cuaderno.quien(), null);
    assert.deepEqual(salidas, ["inactividad"]);
    assert.equal(t.memoriaDePestana.getItem("cuaderno-sesion"), null);
    assert.equal(mundo.partidaEnHoja(t.usuario).avance, 3, "lo último se ha enviado antes de cerrar");
    assert.deepEqual(t.juego.olvidados, [t.usuario]);
  });
});

test("la pizarra de la clase y los dispositivos de casa no se cierran por estar un rato sin tocar", async () => {
  await conMundo(async mundo => {
    const pizarra = await mundo.dispositivo().conectada({ juego: "pabellon" });
    await pizarra.cuaderno.entrar({ usuario: mundo.clase.pantalla.usuario, clave: mundo.clase.pantalla.clave });
    const casa = await dentro(mundo, mundo.dispositivo(), 1, { enCasa: true });
    await mundo.pasar(45 * 60000);
    assert.equal(pizarra.cuaderno.quien().esPantalla, true);
    assert.equal(casa.cuaderno.quien().usuario, casa.usuario);
  });
});

test("a las dos horas el pase caduca: hay que entrar otra vez, y lo pendiente sigue en su lista", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1, { enCasa: true });
    const salidas = [];
    t.cuaderno.alSalir(x => salidas.push(x.motivo));
    d.red.cortada = true;
    jugar(t, 20);
    await mundo.pasar(2 * 3600000 + 60000);
    assert.equal(t.cuaderno.quien(), null);
    assert.deepEqual(salidas, ["caducada"]);
    assert.equal(d.pendientes()[t.usuario].items.length, 3);
    d.red.cortada = false;
    t.ventana.emitir("online");
    await mundo.pasar(10000);
    assert.equal(mundo.partidaEnHoja(t.usuario).avance, 2, "sube con el resguardo");
    assert.ok(d.red.guardados().at(-1).cuerpo.resguardo);
  });
});

test("si la hoja deja de admitir el pase (contraseña nueva), la sesión se cierra y nada se pierde", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    const salidas = [];
    t.cuaderno.alSalir(x => salidas.push(x.motivo));
    const nueva = mundo.servidor.maestro("nuevaClave", { usuario: t.usuario });
    jugar(t, 20, "r-0001");
    await mundo.pasar(1000);
    assert.equal(t.cuaderno.quien(), null, "quien estaba dentro con la contraseña antigua queda fuera");
    assert.deepEqual(salidas, ["caducada"]);
    await mundo.pasar(60000);
    assert.equal(mundo.hoja("Notas").length, 0);
    assert.equal(d.pendientes()[t.usuario].items.length, 4);
    assert.equal(d.pendientes()[t.usuario].resguardo, undefined, "el resguardo antiguo tampoco vale y se borra");
    const r = await t.cuaderno.entrar({ usuario: t.usuario, clave: nueva.clave });
    assert.equal(r.ok, true);
    await mundo.pasar(5000);
    assert.equal(mundo.hoja("Notas").length, 1);
    assert.equal(t.cuaderno.estado().texto, "Guardado ✔");
  });
});

/* ── Lo que queda en el dispositivo ───────────────────────────── */
test("si un usuario ya no está en la lista de la clase, se borra del dispositivo lo que quedara de él", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    await t.cuaderno.lista();
    d.red.cortada = true;
    jugar(t, 20, "r-0001");
    await t.cuaderno.salir();
    d.red.cortada = false;
    mundo.servidor.maestro("borrarAlumno", { usuario: t.usuario });
    const otra = d.pestana();
    const l = await otra.cuaderno.lista();
    assert.ok(!l.usuarios.some(u => u.usuario === t.usuario));
    assert.equal(d.pendientes()[t.usuario], undefined);
    assert.deepEqual(otra.juego.olvidados, [t.usuario]);
    assert.ok(!d.memoria.todo().includes(t.usuario), "no queda ni su usuario");
  });
});

test("si la puerta es de otro libro, lo viejo se aparta y no se sube nunca al libro nuevo", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    d.red.cortada = true;
    jugar(t, 20, "r-0001");
    await t.cuaderno.salir();
    d.red.cortada = false;
    // Septiembre: la misma tableta, pero la puerta dice ahora otro libro.
    d.red.alResponder = r => { if (r.libro) r.libro = "b-nuevocurso"; return r; };
    const otra = d.pestana();
    const saludo = await otra.cuaderno.probarConexion();
    assert.equal(saludo.libro, "b-nuevocurso");
    await mundo.pasar(10 * 60000);
    assert.equal(d.red.guardados().length, 1, "no se sube nada de lo viejo");
    assert.equal(mundo.hoja("Notas").length, 0);
    assert.deepEqual(d.pendientes(), {});
    const res = otra.cuaderno.resumen();
    assert.equal(res.apartados.length, 1);
    assert.equal(res.apartados[0].elementos, 4);
    assert.equal(res.avisos.at(-1).tipo, "libro");
    const apartado = otra.cuaderno.apartados()[0];
    assert.equal(apartado.pendientes[t.usuario].items.length, 4, "queda para descargarlo o borrarlo en la zona del maestro");
    assert.equal(apartado.pendientes[t.usuario].resguardo, undefined);
    assert.deepEqual(otra.juego.olvidados, []);
    otra.cuaderno.borrarApartados();
    assert.deepEqual(otra.cuaderno.apartados(), []);
  });
});

test("pasado el fin de curso, o si la puerta dice «cerrado», se borra del dispositivo todo lo del cuaderno", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    await t.cuaderno.lista();
    d.memoria.setItem("lalupa-progreso", "lo del juego");
    jugar(t, 20);
    // El maestro cierra el curso en la hoja.
    mundo.servidor.maestro("cerrarCurso", {});
    const salidas = [];
    t.cuaderno.alSalir(x => salidas.push(x.motivo));
    await mundo.pasar(1000);
    assert.deepEqual(salidas, ["cerrado"]);
    assert.equal(t.cuaderno.conectado(), false);
    assert.deepEqual(d.memoria.claves(), ["lalupa-progreso"], "queda solo lo del juego, que sigue funcionando sin cuaderno");
    assert.equal(t.memoriaDePestana.length, 0);
    assert.ok(t.juego.olvidados.includes(t.usuario));
  });
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    assert.match(d.leer("cuaderno-conexion").fin, /^\d{4}-09-30$/);
    // El maestro adelanta el fin de curso a dentro de cinco días, y el dispositivo lo aprende al hablar con la puerta.
    const fin = new Date(mundo.reloj.ahora() + 5 * 86400000).toISOString().slice(0, 10);
    mundo.servidor.maestro("cambiarFin", { fin, confirmada: true });
    await t.cuaderno.probarConexion();
    assert.equal(d.leer("cuaderno-conexion").fin, fin);
    d.red.cortada = true;
    jugar(t, 20, "r-0001");
    t.ventana.emitir("pagehide");
    // La tableta se queda una semana en un armario. Al encenderla sin red, NO se borra nada: que el curso ha
    // acabado lo tiene que confirmar la puerta, no el reloj del dispositivo.
    mundo.apagado(7 * 86400000);
    const sinRed = d.pestana({ memoriaDePestana: memoriaDeMentira() });
    await mundo.pasar(1000);
    assert.equal(sinRed.cuaderno.conectado(), true);
    assert.equal(sinRed.cuaderno.finDeCursoPorConfirmar(), true);
    assert.equal(d.pendientes()[t.usuario].items.length, 4, "lo pendiente sigue en el dispositivo");
    // Con red, la puerta lo confirma (su reloj dice lo mismo): primero sube lo pendiente y después se borra todo.
    d.red.cortada = false;
    const r = await mundo.conTiempo(sinRed.cuaderno.confirmarFinDeCurso());
    assert.deepEqual(r, { confirmado: true, motivo: "fin-de-curso" });
    assert.equal(sinRed.cuaderno.conectado(), false);
    assert.deepEqual(d.memoria.claves(), []);
    assert.equal(mundo.hoja("Notas").length, 1, "lo que estaba sin subir ha subido antes de borrar");
    assert.deepEqual(mundo.partidaEnHoja(t.usuario).datos, { puntos: 20, niveles: [1, 2] });
  });
});

test("si el curso ha acabado y el libro ya no existe (la puerta no contesta), el dispositivo se limpia solo al cabo de una semana de uso", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    const fin = new Date(mundo.reloj.ahora() + 5 * 86400000).toISOString().slice(0, 10);
    mundo.servidor.maestro("cambiarFin", { fin, confirmada: true });
    await t.cuaderno.probarConexion();
    jugar(t, 20, "r-0001");
    await t.cuaderno.enviarAhora();
    t.ventana.emitir("pagehide");
    // Pasa el fin de curso y el maestro archiva la puerta y borra el libro: ya no contesta nadie.
    d.red.cortada = true;
    mundo.apagado(7 * 86400000);
    const abrir = async () => { const p = d.pestana({ memoriaDePestana: memoriaDeMentira() }); await mundo.pasar(1000); return p; };
    // Primer día de uso después del fin: no se borra nada (podría ser el reloj, o un día sin red).
    assert.equal((await abrir()).cuaderno.conectado(), true);
    assert.equal((await abrir()).cuaderno.conectado(), true, "abrir el juego varias veces el mismo día no cuenta más");
    // Tres días después, segundo día de uso: tampoco.
    mundo.apagado(3 * 86400000);
    assert.equal((await abrir()).cuaderno.conectado(), true);
    // Una semana después del primero, y es el tercer día distinto: se limpia solo.
    mundo.apagado(5 * 86400000);
    const ultima = await abrir();
    assert.equal(ultima.cuaderno.conectado(), false);
    assert.deepEqual(d.memoria.claves(), [], "en el dispositivo no queda nada del cuaderno");
  });
  // Si entre medias la puerta contesta que el curso sigue abierto, la cuenta vuelve a empezar.
  await conMundo(async mundo => {
    const d = mundo.dispositivo({ errorDeReloj: 400 * 86400000 }), t = await dentro(mundo, d, 1);
    t.ventana.emitir("pagehide");
    d.memoria.removeItem("cuaderno-reloj");            // como si el reloj se hubiera estropeado después de la última visita
    d.red.cortada = true;
    for (let i = 0; i < 2; i++) { d.pestana({ memoriaDePestana: memoriaDeMentira() }); await mundo.pasar(1000); mundo.apagado(4 * 86400000); }
    assert.equal(d.leer("cuaderno-fin").veces, 2);
    d.red.cortada = false;
    const conRed = d.pestana({ memoriaDePestana: memoriaDeMentira() });
    assert.deepEqual(await mundo.conTiempo(conRed.cuaderno.confirmarFinDeCurso()), { confirmado: false, motivo: "sigue-abierto" });
    assert.equal(conRed.cuaderno.conectado(), true);
    assert.equal(d.leer("cuaderno-fin"), null, "la puerta ha dicho que el curso sigue abierto: lo apuntado se borra");
  });
});

test("un reloj equivocado no borra nada: si el ordenador cree que es otro año, se pregunta a la puerta y todo sigue en su sitio", async () => {
  // El ordenador arranca creyendo que es 2020 (una pila gastada). El alumno juega, se cae la wifi y cierra.
  await conMundo(async mundo => {
    const seisAnios = 6 * 365 * 86400000;
    const d = mundo.dispositivo({ errorDeReloj: -seisAnios }), t = await dentro(mundo, d, 1);
    jugar(t, 10, "r-0001");
    await t.cuaderno.enviarAhora();
    await mundo.pasarJugando(t, 30000);
    d.red.cortada = true;
    jugar(t, 20, "r-0002");
    jugar(t, 30, "r-0003");
    t.ventana.emitir("pagehide");
    mundo.apagado(1000);
    const antes = d.pendientes()[t.usuario].items.length;
    assert.ok(antes >= 5, "quedan sin subir dos notas, la sesión, la destreza y la partida");
    // Alguien pone el reloj en hora. Para la biblioteca, que guardaba «el reloj va seis años atrasado», ahora parece 2032.
    d.errorDeReloj = 0;
    d.red.cortada = false;
    const despues = d.pestana({ memoriaDePestana: memoriaDeMentira() });
    assert.equal(despues.cuaderno.conectado(), true, "no se borra la conexión con la clase");
    assert.equal(d.pendientes()[t.usuario].items.length, antes, "ni lo que estaba sin subir");
    assert.equal(despues.cuaderno.finDeCursoPorConfirmar(), true);
    // La puerta contesta con la hora de Google: el curso sigue abierto. No se borra nada y lo pendiente sube.
    await mundo.pasar(30000);
    assert.equal(despues.cuaderno.finDeCursoPorConfirmar(), false);
    assert.equal(despues.cuaderno.conectado(), true);
    assert.equal(mundo.hoja("Notas").length, 3, "las dos notas que faltaban están en la hoja");
    assert.deepEqual(mundo.partidaEnHoja(t.usuario).datos, { puntos: 30, niveles: [1, 2, 3] });
  });
  // Al revés: el reloj está bien y un día aparece once meses adelantado.
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    d.red.cortada = true;
    jugar(t, 20, "r-0001");
    t.ventana.emitir("pagehide");
    mundo.apagado(1000);
    d.errorDeReloj = 335 * 86400000;
    d.red.cortada = false;
    const despues = d.pestana({ memoriaDePestana: memoriaDeMentira() });
    await mundo.pasar(30000);
    assert.equal(despues.cuaderno.conectado(), true);
    assert.equal(mundo.hoja("Notas").length, 1);
  });
});

test("si la memoria del navegador se llena, la marca lo dice y nada se pierde mientras la página siga abierta", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    d.memoria.tope = d.memoria.todo().length + 60;     // ya no cabe casi nada más
    jugar(t, 20, "r-0001");
    const e = t.cuaderno.estado();
    assert.equal(e.lleno, true);
    assert.equal(e.clase, "lleno");
    assert.match(e.texto, /No queda sitio/);
    assert.equal(e.aviso.tipo, "memoria");
    assert.equal(e.pendientes, 4, "lo apuntado se conserva aunque no quepa en la memoria");
    await t.cuaderno.enviarAhora();
    assert.equal(mundo.hoja("Notas").length, 1, "y sube igual");
    assert.equal(mundo.partidaEnHoja(t.usuario).avance, 2);
    assert.equal(t.cuaderno.estado().lleno, false, "al vaciarse la lista vuelve a caber");
    assert.equal(t.cuaderno.estado().texto, "Guardado ✔");
  });
});

test("con la memoria llena se hace sitio borrando lo ya confirmado de quien lleva semanas sin entrar, nunca lo pendiente", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), antiguo = await dentro(mundo, d, 1, { enCasa: true });
    jugar(antiguo, 20);
    await antiguo.cuaderno.salir();
    const conPendiente = await dentro(mundo, d, 2, { enCasa: true });
    d.red.cortada = true;
    jugar(conPendiente, 30);
    await conPendiente.cuaderno.salir();
    d.red.cortada = false;
    mundo.apagado(30 * 86400000);                      // un mes después
    d.red.cortada = true;
    const t = d.pestana({ enCasa: true });
    d.red.cortada = false;
    const r = await t.cuaderno.entrar({ usuario: mundo.tarjeta(3).usuario, clave: mundo.tarjeta(3).clave });
    assert.equal(r.ok, true);
    d.memoria.tope = d.memoria.todo().length + 10;
    t.cuaderno.apuntarResultado({ actividad: "ronda", minutos: 5 });
    assert.deepEqual(t.juego.olvidados, [mundo.tarjeta(1).usuario], "se le pide al juego que borre lo del que lleva un mes sin venir");
    assert.equal(d.pendientes()[mundo.tarjeta(2).usuario].items.length, 3, "lo pendiente de la otra alumna no se toca");
  });
});

/* ── La zona del maestro ──────────────────────────────────────── */
test("«Borrar este dispositivo» intenta enviar antes; si queda algo, no borra: dice cuánto se perdería y da una copia", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1, { prefijos: ["ejemplo-"] });
    await t.cuaderno.lista();
    ["lalupa-progreso", "multiplicopolis-students", "verbopolis-jugadores", "pabellon-registro", "matemopolis-partida", "ejemplo-local"].forEach(k => d.memoria.setItem(k, "perfiles antiguos con nombre"));
    d.memoria.setItem("otra-web-ajustes", "no es de los juegos");
    d.red.cortada = true;
    jugar(t, 20, "r-0001");
    const r = await t.cuaderno.borrarDispositivo();
    assert.equal(r.borrado, false);
    assert.equal(r.sePerderian, 4);
    assert.equal(r.copia.pendientes[t.usuario].items.length, 4);
    assert.ok(!JSON.stringify(r.copia).includes("resguardo"), "la copia para descargar no lleva permisos");
    assert.equal(d.pendientes()[t.usuario].items.length, 4, "no se ha borrado nada");
    assert.equal(t.cuaderno.quien().usuario, t.usuario);
    // Con red, lo pendiente sube y entonces sí borra.
    d.red.cortada = false;
    await mundo.pasar(21000);
    const r2 = await t.cuaderno.borrarDispositivo();
    assert.equal(r2.borrado, true);
    assert.equal(r2.sePerdieron, 0);
    assert.equal(mundo.hoja("Notas").length, 1);
    assert.deepEqual(d.memoria.claves(), ["otra-web-ajustes"], "no queda ninguna clave del cuaderno ni de los juegos");
    assert.equal(t.memoriaDePestana.length, 0);
    assert.equal(t.cuaderno.conectado(), false);
    assert.equal(t.cuaderno.quien(), null);
    await mundo.pasar(10 * 60000);
    assert.deepEqual(d.memoria.claves(), ["otra-web-ajustes"], "y no vuelve a aparecer ninguna");
  });
});

test("«Borrar este dispositivo» borra aunque se pierda algo solo si el maestro lo dice", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    d.red.cortada = true;
    jugar(t, 20, "r-0001");
    const r = await t.cuaderno.borrarDispositivo({ aunqueSePierda: true });
    assert.deepEqual(r, { borrado: true, claves: r.claves, sePerdieron: 4 });
    assert.deepEqual(d.memoria.claves(), []);
  });
});

test("la zona del maestro ve la conexión, lo pendiente de cada usuario y puede desconectar para cambiar de puerta", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    d.red.cortada = true;
    jugar(t, 20, "r-0001");
    const res = t.cuaderno.resumen();
    assert.equal(res.conectado, true);
    assert.equal(res.puerta, "…" + mundo.servidor.puerta.replace(/\/exec$/, "").slice(-3));
    assert.equal(res.delAula, true);
    assert.deepEqual(res.clases.map(c => c.grupo), ["5B"]);
    assert.deepEqual(res.pendientes.map(p => [p.usuario, p.cuantos, p.conResguardo]), [[t.usuario, 4, true]]);
    assert.ok(!JSON.stringify(res).includes(mundo.servidor.credencial()), "el resumen no enseña la credencial");
    const r = await t.cuaderno.enviarAhora();
    assert.equal(r.ok, false);
    assert.match(r.mensaje, /No hay conexión/);
    t.cuaderno.desconectar();
    assert.equal(t.cuaderno.conectado(), false);
    assert.equal(t.cuaderno.quien(), null);
    assert.equal(d.pendientes()[t.usuario].items.length, 4, "desconectar no borra lo pendiente");
    // Ahora sí se puede conectar con otra puerta.
    const nueva = d.pestana({ enlace: mundo.enlaceDe(mundo.clase.aula, true, "https://otra.example/macros/s/abc123/exec") });
    assert.equal(nueva.cuaderno.enlacePendiente().tipo, "nueva");
  });
});

test("un perfil antiguo lo propone el niño y lo acepta el maestro; cada perfil, a un solo usuario", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    assert.deepEqual(t.cuaderno.enlaces.pedir("perfil-3"), { ok: true });
    assert.deepEqual(t.cuaderno.enlaces.pedidos(), [{ perfil: "perfil-3", usuario: t.usuario, nombre: t.sesion.nombre, estado: "pedido" }]);
    assert.equal(t.cuaderno.enlaces.de(t.usuario), null, "pedirlo no es tenerlo");
    assert.deepEqual(t.cuaderno.enlaces.pedir("perfil-5"), { ok: true });
    assert.deepEqual(t.cuaderno.enlaces.pedidos().map(x => x.perfil), ["perfil-5"], "puede cambiar de idea mientras nadie lo haya aceptado");
    const t2 = await dentro(mundo, d, 2);
    assert.deepEqual(t2.cuaderno.enlaces.pedir("perfil-5"), { ok: false, motivo: "ocupado" });
    assert.deepEqual(t2.cuaderno.enlaces.aceptar("perfil-5"), { ok: true, usuario: t.usuario });
    assert.equal(t2.cuaderno.enlaces.de(t.usuario), "perfil-5");
    assert.ok(!d.memoria.getItem("cuaderno-enlaces").match(/[A-ZÁÉÍÓÚ][a-z]+ [A-Z]/), "solo identificadores, nunca nombres");
    // Un resultado de ese perfil sube marcado «antes», con la fecha de hoy.
    t.cuaderno.apuntarNota({ id: "r-viejo-1", criterio: "5.1", aciertos: 6, intentos: 10, antes: true });
    await t.cuaderno.enviarAhora();
    assert.equal(mundo.hoja("Notas")[0].donde, "antes");
    assert.deepEqual(t.cuaderno.enlaces.rechazar("perfil-5"), { ok: true });
    assert.deepEqual(t.cuaderno.enlaces.pedidos(), []);
  });
});

/* ── La credencial del aula no se cambia sin preguntarle a la puerta ── */
test("un enlace del aula hecho a mano, con la puerta y la clase buenas y una credencial inventada, no cambia nada", async () => {
  await conMundo(async mundo => {
    const pc = mundo.dispositivo();
    const t = await pc.conectada();
    assert.equal(t.cuaderno.resumen().delAula, true);
    const buena = pc.leer("cuaderno-conexion").credencial;
    // Un alumno abre en ese ordenador un enlace con la puerta y la clase de verdad (van en el enlace de familias).
    const falso = "cuaderno=3&puerta=" + encodeURIComponent(mundo.servidor.puerta) + "&aula=" + encodeURIComponent(mundo.clase.aula) + "&credencial=inventada1234567890";
    const t2 = pc.pestana({ enlace: falso });
    assert.deepEqual([t2.cuaderno.enlacePendiente().tipo, t2.cuaderno.enlacePendiente().yaEraDelAula], ["credencial", true]);
    const r = await mundo.conTiempo(t2.cuaderno.aceptarEnlace());
    assert.deepEqual([r.ok, r.credencial, r.delAula], [true, "rechazada", true]);
    assert.equal(pc.leer("cuaderno-conexion").credencial, buena, "la credencial buena sigue en su sitio");
    assert.equal(t2.cuaderno.avisos().at(-1).tipo, "aula", "y queda apuntado para el maestro");
    assert.match(t2.cuaderno.avisos().at(-1).texto, /credencial no es la de este cuaderno/);
    // Al día siguiente otro alumno juega ahí: cuenta como aula y su nota se guarda.
    await mundo.apagado(20 * 3600000);
    const t3 = pc.pestana({});
    const tarjeta = mundo.tarjeta(2);
    const e = await mundo.conTiempo(t3.cuaderno.entrar({ usuario: tarjeta.usuario, clave: tarjeta.clave }));
    assert.deepEqual([e.sesion.donde, e.sesion.aulaPerdida], ["aula", false]);
    assert.equal(t3.cuaderno.apuntarNota({ id: "caso-0001", criterio: "5.1", aciertos: 9, intentos: 10, clase: "caso" }).apuntada, true);
    await mundo.conTiempo(t3.cuaderno.enviarAhora());
    assert.equal(mundo.hoja("Notas").length, 1);
    // Sin red no se puede comprobar: un dispositivo que ya era del aula tampoco cambia.
    pc.red.cortada = true;
    const t4 = pc.pestana({ enlace: falso });
    const sinRed = await mundo.conTiempo(t4.cuaderno.aceptarEnlace());
    assert.equal(sinRed.credencial, "sin-comprobar");
    assert.equal(pc.leer("cuaderno-conexion").credencial, buena);
  });
});

test("el enlace del aula de verdad sí vale: conecta un dispositivo nuevo, uno de casa y uno con la credencial vieja", async () => {
  await conMundo(async mundo => {
    // Un dispositivo conectado con el enlace de familias pasa a ser del aula.
    const pc = mundo.dispositivo();
    await pc.conectada({ enCasa: true });
    assert.equal(pc.leer("cuaderno-conexion").credencial, "");
    const conAula = pc.pestana({ enlace: mundo.enlaceDe(mundo.clase.aula, true) });
    assert.deepEqual([conAula.cuaderno.enlacePendiente().tipo, conAula.cuaderno.enlacePendiente().yaEraDelAula], ["credencial", false]);
    assert.equal((await mundo.conTiempo(conAula.cuaderno.aceptarEnlace())).credencial, "aceptada");
    assert.equal(conAula.cuaderno.resumen().delAula, true);
    // El maestro genera una credencial nueva: el dispositivo pasa a contar como casa, y se dice sin rodeos.
    mundo.servidor.maestro("credencialNueva", {});
    const tarjeta = mundo.tarjeta(1), p = pc.pestana({});
    const e = await mundo.conTiempo(p.cuaderno.entrar({ usuario: tarjeta.usuario, clave: tarjeta.clave }));
    assert.deepEqual([e.sesion.donde, e.sesion.aulaPerdida], ["casa", true]);
    assert.deepEqual(p.cuaderno.apuntarNota({ id: "caso-0001", criterio: "5.1", aciertos: 9, intentos: 10, clase: "caso" }), { apuntada: false, motivo: "casa" });
    const estado = p.cuaderno.estado();
    assert.deepEqual([estado.aviso.tipo, estado.texto], ["aula", "Guardado ✔ · Hoy no cuenta para nota: avisa a tu maestro"]);
    assert.match(estado.aviso.texto, /ya no cuenta como del aula/);
    assert.deepEqual([p.cuaderno.resumen().delAula, p.cuaderno.resumen().credencialRechazada], [false, true], "la zona del maestro ya no dice «del aula»");
    assert.match(p.cuaderno.avisos().at(-1).texto, /la puerta lo cuenta como de casa/);
    await mundo.conTiempo(p.cuaderno.salir());
    // Abre el enlace del aula nuevo: la puerta dice que es el bueno, se guarda y todo vuelve a contar.
    const nuevo = pc.pestana({ enlace: mundo.enlaceDe(mundo.clase.aula, true) });
    assert.equal((await mundo.conTiempo(nuevo.cuaderno.aceptarEnlace())).credencial, "aceptada");
    const e2 = await mundo.conTiempo(nuevo.cuaderno.entrar({ usuario: tarjeta.usuario, clave: tarjeta.clave }));
    assert.deepEqual([e2.sesion.donde, e2.sesion.aulaPerdida, nuevo.cuaderno.resumen().delAula], ["aula", false, true]);
    assert.equal(nuevo.cuaderno.estado().aviso, null);
  });
});

test("si el dispositivo se desconecta solo pasado el fin de curso (la puerta no contesta), lo que quedaba sin subir se aparta, no se borra", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    const fin = new Date(mundo.reloj.ahora() + 5 * 86400000).toISOString().slice(0, 10);
    mundo.servidor.maestro("cambiarFin", { fin, confirmada: true });
    await t.cuaderno.probarConexion();
    d.red.cortada = true;
    jugar(t, 20, "r-0001");
    t.ventana.emitir("pagehide");
    const quedaban = d.pendientes()[t.usuario].items.length;
    assert.ok(quedaban >= 3);
    const abrir = async () => { const p = d.pestana({ memoriaDePestana: memoriaDeMentira() }); await mundo.pasar(1000); return p; };
    mundo.apagado(7 * 86400000); await abrir();
    mundo.apagado(3 * 86400000); await abrir();
    mundo.apagado(5 * 86400000);
    const ultima = await abrir();
    assert.equal(ultima.cuaderno.conectado(), false);
    // Los días los ha contado el reloj del propio dispositivo, que puede estar mal: por eso nada se tira.
    const [apartado] = ultima.cuaderno.apartados();
    assert.equal(apartado.pendientes[t.usuario].items.length, quedaban);
    assert.equal(apartado.pendientes[t.usuario].resguardo, undefined, "sin el resguardo");
    assert.equal(ultima.cuaderno.resumen().apartados[0].elementos, quedaban);
    assert.match(ultima.cuaderno.avisos().at(-1).texto, /no se ha borrado: está apartado y se puede descargar desde la zona del maestro/);
    assert.deepEqual(d.memoria.claves().sort(), ["cuaderno-apartado", "cuaderno-avisos"], "lo demás del cuaderno sí se ha borrado");
    assert.equal(ultima.cuaderno.estado().texto, "El curso ha terminado: este dispositivo ya no está conectado al cuaderno.");
  });
});

test("si el maestro cierra el curso con un alumno jugando, su pantalla dice por qué se ha quedado sin cuaderno", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    const salidas = [];
    t.cuaderno.alSalir(x => salidas.push(x.motivo));
    mundo.servidor.maestro("cerrarCurso", {});
    jugar(t, 20, "r-0001");
    await mundo.conTiempo(t.cuaderno.enviarAhora());
    assert.equal(t.cuaderno.conectado(), false);
    assert.deepEqual(salidas, ["cerrado"]);
    const estado = t.cuaderno.estado();
    assert.deepEqual([estado.clase, estado.texto], ["cerrado", "El curso está cerrado: díselo a tu maestro."]);
    // Una página abierta después, en ese dispositivo ya sin cuaderno, no dice nada: se juega sin cuaderno.
    assert.equal(d.pestana({}).cuaderno.estado().texto, "");
  });
});
