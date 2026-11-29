// La biblioteca de los juegos con una clase entera de por medio: el mismo alumno en casa y en clase, en dos
// ordenadores o en dos pestañas; el timbre («Salir» con la hoja ocupada, cerrar antes de tiempo); y un ordenador al
// que le ponen el reloj en hora a mitad de sesión. Todo contra el servidor de pruebas, que ejecuta el mismo núcleo
// que la hoja. Los usuarios y las contraseñas son inventados.
import test from "node:test";
import assert from "node:assert/strict";
import { conMundo, memoriaDeMentira } from "./navegador-de-mentira.js";
import { nombreDeUsuario } from "../cliente/cuaderno.js";

async function dentro(mundo, d, n = 1, opciones = {}) {
  const t = await d.conectada(opciones), tarjeta = mundo.tarjeta(n);
  const r = await t.cuaderno.entrar({ usuario: tarjeta.usuario, clave: tarjeta.clave });
  assert.equal(r.ok, true, JSON.stringify(r));
  t.sesion = r.sesion; t.usuario = tarjeta.usuario;
  return t;
}
// Una actividad de ortografía: tantos aciertos en las llanas (de 5) y en las agudas (de 10).
const ortografia = (t, llanas, agudas) => t.cuaderno.apuntarResultado({ actividad: "ronda", minutos: 3, destrezas: [
  ...(llanas === null ? [] : [{ destreza: "tilde-llanas", nombre: "Tilde en las llanas", aciertos: llanas, intentos: 5 }]),
  ...(agudas === null ? [] : [{ destreza: "tilde-agudas", nombre: "Tilde en las agudas", aciertos: agudas, intentos: 10 }]),
] });
const destrezasEnHoja = mundo => Object.fromEntries(mundo.hoja("Destrezas").map(f => [f.destreza, f.aciertos + " de " + f.intentos]));
// Un nivel jugado: el juego lo añade a su partida y avisa.
function nivel(t, nombre) {
  t.juego.estado = { puntos: t.juego.estado.puntos + 10, niveles: [...t.juego.estado.niveles, nombre] };
  t.cuaderno.apuntarResultado({ actividad: "nivel", minutos: 2, respuestas: 4, aciertos: 3 });
  t.cuaderno.partidaCambiada({ avance: t.juego.estado.niveles.length });
}
// Juntar dos partidas de este juego: la unión de los niveles.
const juntar = ({ mia, hoja }) => {
  const niveles = [...new Set([...hoja.datos.niveles, ...mia.datos.niveles])].sort();
  return { avance: niveles.length, datos: { puntos: niveles.length * 10, niveles } };
};
const copiaDeMemoria = original => { const copia = memoriaDeMentira(); original.claves().forEach(k => copia.setItem(k, original.getItem(k))); return copia; };

/* ── Las destrezas se suman: casa y clase, dos ordenadores, dos pestañas ── */
test("destrezas: lo practicado en casa y lo que quedó pendiente en clase se suman, llegue en el orden que llegue", async () => {
  await conMundo(async mundo => {
    const delAula = mundo.dispositivo(), deCasa = mundo.dispositivo();
    const ta = await dentro(mundo, delAula, 1);
    ortografia(ta, 3, 7); ortografia(ta, 2, 8);
    await ta.cuaderno.enviarAhora();
    assert.deepEqual(destrezasEnHoja(mundo), { "tilde-llanas": "5 de 10", "tilde-agudas": "15 de 20" });
    // Dos actividades más con la wifi caída, y suena el timbre: cierra el portátil con cosas sin subir.
    delAula.red.cortada = true;
    await mundo.pasarJugando(ta, 30000);
    ortografia(ta, null, 9); ortografia(ta, null, 2);
    ta.ventana.emitir("pagehide");
    // Esa tarde practica en casa (el enlace de familias, sin credencial de aula).
    mundo.apagado(6 * 3600000);
    const tc = await dentro(mundo, deCasa, 1, { enCasa: true });
    assert.deepEqual(tc.cuaderno.destrezas().map(d => [d.destreza, d.aciertos, d.intentos]).sort(), [["tilde-agudas", 15, 20], ["tilde-llanas", 5, 10]]);
    ortografia(tc, 5, 4); ortografia(tc, 4, 5);
    await tc.cuaderno.enviarAhora();
    assert.deepEqual(destrezasEnHoja(mundo), { "tilde-llanas": "14 de 20", "tilde-agudas": "24 de 40" });
    await mundo.conTiempo(tc.cuaderno.salir());
    // Al día siguiente alguien abre el juego en el ordenador del aula, sin entrar: lo pendiente sube con el resguardo.
    mundo.apagado(18 * 3600000);
    delAula.red.cortada = false;
    delAula.pestana({ memoriaDePestana: memoriaDeMentira() });
    await mundo.pasar(30000);
    assert.equal(delAula.pendientes()[ta.usuario].items.length, 0);
    // La verdad: llanas 5 + 9 de 10 + 10; agudas 15 + 11 + 9 de 20 + 20 + 20. La práctica de casa no se ha borrado.
    assert.deepEqual(destrezasEnHoja(mundo), { "tilde-llanas": "14 de 20", "tilde-agudas": "35 de 60" });
    // Y cuando vuelve a entrar, en cualquier sitio, el juego recibe esos totales.
    const otraVez = await dentro(mundo, mundo.dispositivo(), 1);
    assert.deepEqual(otraVez.cuaderno.destrezas().map(d => [d.destreza, d.aciertos, d.intentos]).sort(), [["tilde-agudas", 35, 60], ["tilde-llanas", 14, 20]]);
  });
});

test("destrezas: el mismo alumno en dos ordenadores o en dos pestañas a la vez, y nada se pisa", async () => {
  await conMundo(async mundo => {
    const pc1 = mundo.dispositivo(), pc2 = mundo.dispositivo();
    const t1 = await dentro(mundo, pc1, 1), t2 = await dentro(mundo, pc2, 1);
    for (let i = 0; i < 3; i++) {
      ortografia(t1, 4, 8); await t1.cuaderno.enviarAhora(); await mundo.pasar(21000);
      ortografia(t2, 3, 6); await t2.cuaderno.enviarAhora(); await mundo.pasar(21000);
    }
    assert.deepEqual(destrezasEnHoja(mundo), { "tilde-llanas": "21 de 30", "tilde-agudas": "42 de 60" });
  });
  await conMundo(async mundo => {
    const d = mundo.dispositivo();
    const t1 = await dentro(mundo, d, 1), t2 = d.pestana();
    assert.equal((await t2.cuaderno.entrar({ usuario: mundo.tarjeta(1).usuario, clave: mundo.tarjeta(1).clave })).ok, true);
    for (let i = 0; i < 2; i++) { ortografia(t1, 5, 9); ortografia(t2, 1, 2); await mundo.pasarJugando(t1, 3000); }
    await t1.cuaderno.enviarAhora(); await mundo.pasar(21000); await t2.cuaderno.enviarAhora(); await mundo.pasar(21000);
    assert.deepEqual(destrezasEnHoja(mundo), { "tilde-llanas": "12 de 20", "tilde-agudas": "22 de 40" });
  });
});

test("destrezas: si la hoja guarda pero la respuesta se pierde, el reenvío no cuenta dos veces lo mismo", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    ortografia(t, 4, 8);
    d.red.perder = true;                       // la hoja lo guarda, pero la respuesta no llega
    await t.cuaderno.enviarAhora();
    assert.deepEqual(destrezasEnHoja(mundo), { "tilde-llanas": "4 de 5", "tilde-agudas": "8 de 10" });
    assert.equal(t.cuaderno.estado().pendientes, 3, "para la biblioteca sigue todo pendiente");
    // El alumno sigue jugando: lo nuevo va en un añadido aparte, y lo anterior viaja otra vez con su identificador.
    ortografia(t, 5, 10);
    d.red.perder = false;
    await mundo.pasar(21000);
    await t.cuaderno.enviarAhora();
    assert.deepEqual(destrezasEnHoja(mundo), { "tilde-llanas": "9 de 10", "tilde-agudas": "18 de 20" }, "ni se pierde ni se cuenta dos veces");
    assert.equal(t.cuaderno.estado().texto, "Guardado ✔");
    const llanas = d.red.guardados().at(-1).cuerpo.items.find(i => i.id === "tilde-llanas");
    assert.deepEqual(llanas.datos.mas.map(m => [m.aciertos, m.intentos]), [[4, 5], [5, 5]], "dos añadidos, cada uno con su identificador");
    assert.equal(llanas.datos.auto, true);
    // El estado, que calculó la biblioteca, lo recalcula la hoja con los totales de la hoja.
    assert.deepEqual(mundo.hoja("Destrezas").map(f => [f.destreza, f.estado, f.nivel]).sort(), [["tilde-agudas", "dominada", 3], ["tilde-llanas", "dominada", 3]]);
  });
});

/* ── El timbre ────────────────────────────────────────────────── */
test("«Salir» no se da por hecho si la puerta dice «despacio»: espera lo que le dicen, vuelve a enviar y entonces cierra", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    nivel(t, "a1");
    await t.cuaderno.enviarAhora();
    // Cuatro segundos después hace otra actividad y suena el timbre: pulsa «Salir».
    await mundo.pasarJugando(t, 4000);
    nivel(t, "a2");
    const antes = d.red.guardados().length;
    const saliendo = t.cuaderno.salir();
    await mundo.pasar(1000);
    assert.equal(d.red.guardados().length, antes + 1);
    assert.equal(t.cuaderno.quien().usuario, t.usuario, "la sesión sigue viva mientras espera");
    assert.equal(t.cuaderno.estado().texto, "Guardando… no cierres todavía");
    assert.equal(t.cuaderno.estado().saliendo, true);
    const r = await mundo.conTiempo(saliendo);
    assert.deepEqual(r, { ok: true, pendientes: 0 }, "«Salir» vuelve con todo subido");
    assert.equal(d.red.guardados().length, antes + 2, "un segundo envío, pasada la espera");
    assert.ok(d.red.guardados().at(-1).cuerpo.pase, "todavía con el pase");
    assert.deepEqual(mundo.partidaEnHoja(t.usuario).datos.niveles, ["a1", "a2"]);
    assert.equal(t.cuaderno.quien(), null);
    assert.equal(t.cuaderno.estado().texto, "Todo guardado ✔ Ya puedes cerrar");
  });
});

test("después de «Salir» la marca no se queda en blanco: dice de quién sigue subiendo algo y cuándo se puede cerrar", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1), nombre = nombreDeUsuario(t.usuario);
    const marcas = [];
    t.cuaderno.alCambiar(e => { if (marcas.at(-1) !== e.texto) marcas.push(e.texto); });
    nivel(t, "a1");
    // La wifi se cae justo al timbre: «Salir» no puede subir nada y no hace esperar al alumno.
    d.red.cortada = true;
    const r = await mundo.conTiempo(t.cuaderno.salir());
    assert.equal(r.pendientes, 2);
    assert.equal(t.cuaderno.quien(), null);
    assert.equal(t.cuaderno.estado().texto, "Guardando lo de " + nombre + "… no cierres todavía");
    assert.equal(t.cuaderno.estado().clase, "saliendo");
    assert.deepEqual(t.cuaderno.estado().despedido, { usuario: t.usuario, nombre });
    // Si sigue sin haber red, se dice la verdad: se queda en el dispositivo y subirá solo.
    await mundo.pasar(40000);
    assert.match(t.cuaderno.estado().texto, /^No hay conexión\. Lo que falta se queda en este dispositivo y subirá solo/);
    // Vuelve la red: sube con el resguardo, y la marca lo dice.
    d.red.cortada = false;
    await mundo.pasar(120000);
    assert.equal(d.pendientes()[t.usuario].items.length, 0);
    assert.ok(d.red.guardados().at(-1).cuerpo.resguardo, "ha subido con el resguardo");
    assert.equal(t.cuaderno.estado().texto, "Todo guardado ✔ Ya puedes cerrar");
    assert.equal(t.cuaderno.estado().clase, "todo-guardado");
    assert.deepEqual(mundo.partidaEnHoja(t.usuario).datos.niveles, ["a1"]);
    assert.ok(marcas.includes("Guardando… no cierres todavía") && marcas.includes("Guardando lo de " + nombre + "… no cierres todavía"));
    // Cuando entra el siguiente, la marca vuelve a hablar de quien está dentro.
    await t.cuaderno.entrar({ usuario: mundo.tarjeta(2).usuario, clave: mundo.tarjeta(2).clave });
    assert.equal(t.cuaderno.estado().texto, "Guardado ✔");
  });
});

test("si el alumno pulsa «Salir» y cierra antes de que acabe de subir, el envío de cierre sale igual, con el resguardo", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    nivel(t, "a1"); nivel(t, "a2");
    d.red.cortada = true;
    await mundo.conTiempo(t.cuaderno.salir());
    assert.equal(d.pendientes()[t.usuario].items.length, 2, "la sesión del día y la partida");
    // Vuelve la red en el mismo momento en que baja la tapa y cierra la página.
    d.red.cortada = false;
    t.documento.visibilityState = "hidden";
    t.documento.emitir("visibilitychange");
    t.ventana.emitir("pagehide");
    assert.equal(d.red.balizas.length, 1, "un solo envío de cierre, aunque el navegador avise dos veces");
    const cierre = JSON.parse(d.red.balizas[0].texto);
    assert.equal(cierre.pase, undefined);
    assert.equal(typeof cierre.resguardo, "string");
    assert.deepEqual(cierre.items.map(i => i.tipo).sort(), ["partida", "sesion"]);
    assert.equal((await d.red.balizas[0].llegada).recibidos, 2);
    assert.deepEqual(mundo.partidaEnHoja(t.usuario).datos.niveles, ["a1", "a2"]);
    assert.equal(mundo.hoja("Sesiones")[0].actividades, 2);
  });
});

test("el mismo alumno en dos ordenadores pulsa «Salir» en los dos: las partidas se juntan y ninguna se queda esperando", async () => {
  await conMundo(async mundo => {
    const pc1 = mundo.dispositivo(), pc2 = mundo.dispositivo();
    const t1 = await dentro(mundo, pc1, 1, { juntar });
    nivel(t1, "x1");
    await t1.cuaderno.enviarAhora();
    const t2 = await dentro(mundo, pc2, 1, { juntar });
    t2.juego.cargar(t2.sesion.partida("principal"));
    await mundo.pasarJugando(t1, 21000);
    t2.cuaderno.actividad();
    nivel(t1, "x3"); nivel(t2, "y2"); nivel(t1, "x5"); nivel(t2, "y4");
    // Al timbre, los dos a la vez.
    const [s1, s2] = await mundo.conTiempo(Promise.all([t1.cuaderno.salir(), t2.cuaderno.salir()]));
    assert.deepEqual([s1.pendientes, s2.pendientes], [0, 0], "los dos se van con todo subido");
    assert.deepEqual(mundo.partidaEnHoja(t1.usuario).datos.niveles, ["x1", "x3", "x5", "y2", "y4"], "en la hoja están los niveles jugados en los dos");
    for (const d of [pc1, pc2]) assert.deepEqual(d.pendientes()[t1.usuario].items, [], "nada se queda esperando a que el alumno vuelva a ese ordenador");
    assert.deepEqual(mundo.hoja("Sesiones").map(f => f.actividades).sort(), [2, 3]);
  });
});

test("«Salir» con la partida recién juntada no se rinde si la puerta vuelve a decir «despacio»: espera otra vez, porque todavía tiene el pase", async () => {
  await conMundo(async mundo => {
    const pc1 = mundo.dispositivo(), pc2 = mundo.dispositivo(), pc3 = mundo.dispositivo();
    const t1 = await dentro(mundo, pc1, 1, { juntar });
    nivel(t1, "x1");
    await t1.cuaderno.enviarAhora();
    const t2 = await dentro(mundo, pc2, 1, { juntar }), t3 = await dentro(mundo, pc3, 1, { juntar });
    t2.juego.cargar(t2.sesion.partida("principal"));
    await mundo.pasarJugando(t1, 21000);
    nivel(t1, "x2"); nivel(t2, "y3");
    // El segundo ordenador guarda primero; el primero pulsa «Salir» un momento después.
    await t2.cuaderno.enviarAhora();
    const saliendo = t1.cuaderno.salir();
    // Mientras el primero espera su turno, junta y va a reenviar, el mismo alumno guarda otra cosa desde un tercer sitio.
    // (El primero recibe «despacio», espera 21 segundos, envía, le llega el conflicto y va a reenviar a los 25.)
    await mundo.pasar(24600);
    t3.cuaderno.apuntarNota({ id: "r-de-otro-sitio", criterio: "5.1", aciertos: 5, intentos: 10 });
    assert.equal((await t3.cuaderno.enviarAhora()).ok, true);
    assert.equal(t1.cuaderno.quien().usuario, t1.usuario, "a los 25 segundos el primero sigue dentro, esperando");
    const r = await mundo.conTiempo(saliendo);
    assert.equal(r.pendientes, 0, "«Salir» termina con todo subido, aunque haya tardado más de medio minuto");
    const ultimos = pc1.red.guardados().slice(-2).map(p => Math.round((p.cuando - pc1.red.guardados()[0].cuando) / 1000));
    assert.ok(ultimos[1] > 30 && ultimos[1] < 60, "el último envío sale pasado el medio minuto y antes del minuto: " + ultimos);
    assert.deepEqual(mundo.partidaEnHoja(t1.usuario).datos.niveles, ["x1", "x2", "y3"]);
    assert.deepEqual(pc1.pendientes()[t1.usuario].items, [], "ninguna partida se queda esperando a que el alumno vuelva a ese ordenador");
    const despacios = pc1.red.guardados().length;
    assert.ok(despacios >= 4, "ha hecho falta insistir: " + despacios + " envíos");
  });
});

/* ── Dos pestañas con la misma partida ────────────────────────── */
test("una pestaña duplicada no pisa la partida de la otra: cada una lleva su marca, chocan y se juntan; y cada una, su fila de sesión", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo();
    const tA = await dentro(mundo, d, 1, { juntar });
    nivel(tA, "a1");
    await tA.cuaderno.enviarAhora();
    // «Duplicar pestaña» copia la memoria de la pestaña, con el pase dentro.
    const tB = d.pestana({ memoriaDePestana: copiaDeMemoria(tA.memoriaDePestana), juntar });
    assert.deepEqual(tB.cuaderno.sesionPorConfirmar(), { usuario: tA.usuario, nombre: nombreDeUsuario(tA.usuario) });
    const s = tB.cuaderno.seguir();
    tB.juego.cargar(s.partida("principal"));
    assert.deepEqual(tB.juego.estado.niveles, ["a1"]);
    // Juegan alternando las dos.
    await mundo.pasarJugando(tA, 21000);
    tB.cuaderno.actividad();
    nivel(tA, "a2"); nivel(tB, "b3"); nivel(tA, "a4"); nivel(tB, "b5");
    const marcas = d.pendientes()[tA.usuario].items.filter(x => x.tipo === "partida");
    assert.equal(marcas.length, 2, "cada pestaña tiene su propia marca de «partida por subir»");
    assert.notEqual(marcas[0].pestana, marcas[1].pestana);
    await mundo.conTiempo(tA.cuaderno.salir());
    await mundo.conTiempo(tB.cuaderno.salir());
    await mundo.pasar(60000);
    assert.deepEqual(d.pendientes()[tA.usuario].items, []);
    assert.deepEqual(mundo.partidaEnHoja(tA.usuario).datos.niveles, ["a1", "a2", "a4", "b3", "b5"], "en la hoja está lo jugado en las dos pestañas");
    assert.ok(tA.juego.recibidas.length + tB.juego.recibidas.length >= 1, "la función de juntar del juego se ha usado");
    // Las dos pestañas no comparten fila de «Sesiones»: los contadores de las dos suman lo jugado.
    const sesiones = mundo.hoja("Sesiones");
    assert.equal(sesiones.length, 2);
    assert.equal(new Set(sesiones.map(f => f.id)).size, 2);
    assert.equal(sesiones.reduce((n, f) => n + f.actividades, 0), 5);
    assert.equal(sesiones.reduce((n, f) => n + f.minutos, 0), 10);
  });
});

test("recargar la misma pestaña no empieza otra fila de sesión", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    nivel(t, "a1");
    await t.cuaderno.enviarAhora();
    t.ventana.emitir("pagehide");                // recarga: la página avisa de que se va…
    const recargada = d.pestana({ memoriaDePestana: t.memoriaDePestana });   // …y vuelve con la misma memoria de pestaña
    recargada.juego.cargar(recargada.cuaderno.seguir().partida("principal"));
    await mundo.pasar(21000);
    recargada.cuaderno.actividad();
    nivel(recargada, "a2");
    await recargada.cuaderno.enviarAhora();
    const sesiones = mundo.hoja("Sesiones");
    assert.equal(sesiones.length, 1);
    assert.equal(sesiones[0].actividades, 2);
  });
});

/* ── El reloj del ordenador salta a mitad de sesión ───────────── */
test("si alguien pone el reloj en hora a mitad de sesión, el alumno no es expulsado y su sesión sigue en una sola fila", async () => {
  await conMundo(async mundo => {
    const seisAnios = 6 * 365 * 86400000;
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    const salidas = [];
    t.cuaderno.alSalir(x => salidas.push(x.motivo));
    nivel(t, "a1");
    await t.cuaderno.enviarAhora();
    const hoy = mundo.hoja("Sesiones")[0].fecha;
    // El reloj del ordenador salta seis años hacia delante mientras juega.
    d.errorDeReloj = seisAnios;
    await mundo.pasar(35000);                    // pasa la comprobación de «diez minutos sin tocar nada»
    assert.deepEqual(salidas, [], "no se le expulsa como si llevara años sin tocar nada");
    assert.equal(t.cuaderno.quien().usuario, t.usuario);
    nivel(t, "a2");
    await t.cuaderno.enviarAhora();
    await mundo.pasarJugando(t, 21000);
    nivel(t, "a3");
    await t.cuaderno.enviarAhora();
    const sesiones = mundo.hoja("Sesiones");
    assert.equal(sesiones.length, 1, "una sola fila para la sesión de hoy");
    assert.deepEqual([sesiones[0].fecha, sesiones[0].actividades, sesiones[0].minutos], [hoy, 3, 6]);
    assert.deepEqual(mundo.partidaEnHoja(t.usuario).datos.niveles, ["a1", "a2", "a3"]);
    // Y el cierre por inactividad sigue funcionando: diez minutos de verdad sin tocar nada.
    await mundo.pasar(11 * 60000);
    assert.deepEqual(salidas, ["inactividad"]);
  });
});
