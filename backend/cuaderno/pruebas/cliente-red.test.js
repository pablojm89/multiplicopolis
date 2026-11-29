// La biblioteca de los juegos cuando la red falla o va lenta: cortes, respuestas perdidas, lentas o repetidas,
// la hoja ocupada, varias pestañas, dos dispositivos con la misma partida, el reloj mal puesto y el envío de cierre.
// Todo contra el servidor de pruebas, que ejecuta el mismo núcleo que la hoja.
import test from "node:test";
import assert from "node:assert/strict";
import { conMundo } from "./navegador-de-mentira.js";
import { diaDe } from "../cliente/cuaderno.js";

// Entra el alumno de la tarjeta n en una pestaña nueva de ese dispositivo.
async function dentro(mundo, d, n = 1, opciones = {}) {
  const t = await d.conectada(opciones), tarjeta = mundo.tarjeta(n);
  const r = await t.cuaderno.entrar({ usuario: tarjeta.usuario, clave: tarjeta.clave });
  assert.equal(r.ok, true);
  t.sesion = r.sesion; t.usuario = tarjeta.usuario;
  return t;
}
const segundosEntre = lista => lista.slice(1).map((p, i) => Math.round((p.cuando - lista[i].cuando) / 100) / 10);
// Las esperas son las esperadas, con medio segundo de margen (el reloj de la prueba corre sobre el de verdad).
function esperas(lista, esperadas, mensaje) {
  const reales = segundosEntre(lista).slice(0, esperadas.length);
  assert.ok(reales.length === esperadas.length && reales.every((s, i) => s >= esperadas[i] && s <= esperadas[i] + 0.5), (mensaje || "esperas") + ": " + reales + " (esperadas: " + esperadas + ")");
}

/* ── Red cortada ──────────────────────────────────────────────── */
test("con la red cortada nada se pierde: reintenta a los 15 segundos, 30, un minuto… hasta cinco, y sube una sola vez al volver", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d);
    d.red.cortada = true;
    t.juego.estado = { puntos: 10, niveles: [1] };
    t.cuaderno.apuntarNota({ id: "r-0001", criterio: "5.1", aciertos: 7, intentos: 10, clase: "caso" });
    t.cuaderno.apuntarResultado({ actividad: "caso-1", minutos: 9, destrezas: [{ destreza: "tilde-agudas", aciertos: 7, intentos: 10 }] });
    t.cuaderno.partidaCambiada({ avance: 1 });
    await mundo.pasarJugando(t, 40 * 60000);
    const intentos = d.red.guardados();
    // Con el azar de la prueba en la mitad, cada espera lleva un 10 % de más: 16,5 s; 33 s; 66 s; 132 s; 264 s; 300 s…
    esperas(intentos, [16.5, 33, 66, 132, 264, 300, 300]);
    assert.equal(t.cuaderno.estado().texto, "Pendiente de guardar (4)");
    assert.equal(t.cuaderno.estado().clase, "pendiente");
    assert.equal(mundo.hoja("Notas").length, 0);
    assert.equal(d.pendientes()[t.usuario].items.length, 4, "la lista sigue entera");

    d.red.cortada = false;
    t.ventana.emitir("online");
    await mundo.pasar(6000);
    assert.equal(t.cuaderno.estado().texto, "Guardado ✔", "al volver la conexión sube sin esperar al siguiente reintento");
    assert.equal(mundo.hoja("Notas").length, 1);
    assert.equal(mundo.hoja("Sesiones").length, 1);
    assert.equal(mundo.hoja("Destrezas").length, 1);
    assert.deepEqual(mundo.partidaEnHoja(t.usuario).datos, { puntos: 10, niveles: [1] });
    const antes = d.red.guardados().length;
    await mundo.pasar(10 * 60000);
    assert.equal(d.red.guardados().length, antes, "y no vuelve a enviar nada");
  });
});

test("una página de error o un corte a medias es «no confirmado»: no se borra nada y se reintenta", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d);
    t.cuaderno.apuntarNota({ id: "r-0001", aciertos: 7, intentos: 10 });
    mundo.servidor.ajustes.guion.push("html", "corte");
    await mundo.pasar(1000);
    assert.equal(t.cuaderno.estado().pendientes, 1);
    await mundo.pasar(17000);
    assert.equal(t.cuaderno.estado().pendientes, 1);
    await mundo.pasar(34000);
    assert.equal(t.cuaderno.estado().texto, "Guardado ✔");
    assert.equal(mundo.hoja("Notas").length, 1);
    assert.equal(d.red.guardados().length, 3);
  });
});

test("solo «ok: true» da algo por hecho: una respuesta rara o un fallo del programa de la hoja no borra nada", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d);
    t.cuaderno.apuntarNota({ id: "r-0001", aciertos: 7, intentos: 10 });
    // Respuestas que se pueden leer pero no son un «recibido»: sin «ok», con «ok» que no es sí o no, una lista, un fallo interno.
    d.red.guion.push("{}", '{"ok":"true","recibidos":1}', "[1,2,3]", '"recibido"', { ok: false, error: "interno", mensaje: "El programa de la hoja ha fallado." });
    await mundo.pasarJugando(t, 9 * 60000);
    assert.equal(d.red.guardados().length, 6, "cinco intentos sin confirmar y el bueno");
    assert.equal(mundo.hoja("Notas").length, 1);
    assert.equal(t.cuaderno.estado().texto, "Guardado ✔");
    assert.equal(t.cuaderno.resumen().parado, null, "un fallo interno no para los envíos: se reintenta más tarde");
  });
});

/* ── Respuestas perdidas y repetidas ──────────────────────────── */
test("si la hoja guarda pero la respuesta se pierde, el reenvío no duplica nada ni da un conflicto falso de partida", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d);
    t.juego.estado = { puntos: 10, niveles: [1] };
    t.cuaderno.apuntarNota({ id: "r-0001", criterio: "5.1", aciertos: 7, intentos: 10 });
    t.cuaderno.apuntarResultado({ actividad: "caso-1", minutos: 9, destrezas: [{ destreza: "tilde-agudas", aciertos: 7, intentos: 10 }], evidencia: { lugar: "archivo", evento: "resuelto" } });
    t.cuaderno.partidaCambiada({ avance: 1 });
    mundo.servidor.ajustes.guion.push("perdida");
    await mundo.pasar(1000);
    assert.equal(mundo.hoja("Notas").length, 1, "la hoja lo ha guardado");
    assert.equal(t.cuaderno.estado().pendientes, 5, "pero nadie ha leído la respuesta: sigue pendiente");
    await mundo.pasar(40000);
    assert.equal(t.cuaderno.estado().texto, "Guardado ✔");
    for (const pestana of ["Notas", "Sesiones", "Destrezas", "Evidencias", "Partidas"]) assert.equal(mundo.hoja(pestana).length, 1, pestana + ": una sola fila");
    assert.equal(mundo.hoja("Notas")[0].cambios, 0);
    const envios = d.red.guardados().map(p => p.cuerpo.items.find(i => i.tipo === "partida"));
    assert.equal(envios[0].id, envios[1].id, "la misma partida viaja con el mismo identificador");
    assert.equal(t.juego.recibidas.length, 0, "no ha habido conflicto");
  });
});

test("respuesta perdida y el alumno sigue jugando: el guardado siguiente dice en cuáles se apoya y la hoja lo acepta", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d);
    t.juego.estado = { puntos: 10, niveles: [1] };
    t.cuaderno.partidaCambiada({ avance: 1 });
    await mundo.pasar(1000);                      // primer guardado, confirmado
    const primero = mundo.partidaEnHoja(t.usuario).guardado;
    d.red.perder = true;                           // la hoja atiende, pero las respuestas no llegan
    for (let vuelta = 2; vuelta <= 4; vuelta++) {   // tres partidas distintas guardadas sin que el juego lo sepa
      t.juego.estado = { puntos: vuelta * 10, niveles: [1, vuelta] };
      t.cuaderno.partidaCambiada({ avance: vuelta });
      await mundo.pasarJugando(t, 11 * 60000);     // las esperas entre reintentos van creciendo hasta cinco minutos
      assert.equal(mundo.partidaEnHoja(t.usuario).avance, vuelta, "la hoja lo guarda aunque el juego no lo sepa");
      assert.equal(t.cuaderno.estado().pendientes, 1);
    }
    d.red.perder = false;
    t.juego.estado = { puntos: 50, niveles: [1, 5] };
    t.cuaderno.partidaCambiada({ avance: 5 });
    await mundo.pasarJugando(t, 11 * 60000);
    assert.equal(t.cuaderno.estado().texto, "Guardado ✔");
    assert.deepEqual(mundo.partidaEnHoja(t.usuario).datos, { puntos: 50, niveles: [1, 5] });
    const ultimo = d.red.guardados().at(-1).cuerpo.items[0];
    assert.equal(ultimo.datos.sobre[0], primero, "se apoya en el último confirmado…");
    assert.ok(ultimo.datos.sobre.length >= 2, "…y en los que envió después sin recibir confirmación");
    assert.equal(t.juego.recibidas.length, 0, "ningún conflicto falso");
    assert.equal(mundo.hoja("Avisos").length, 0);
  });
});

test("enviar dos veces a la vez es un solo envío, y repetir un envío ya confirmado no cambia la hoja", async () => {
  await conMundo({ servidor: { latencia: 150 } }, async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d);
    t.cuaderno.apuntarNota({ id: "r-0001", criterio: "5.1", aciertos: 7, intentos: 10 });
    const [a, b] = await Promise.all([t.cuaderno.enviarAhora(), t.cuaderno.enviarAhora()]);
    assert.equal(a.ok, true);
    assert.equal(b.ok, true);
    assert.equal(d.red.guardados().length, 1);
    // El mismo resultado apuntado otra vez (el juego lo repite al recargar, por ejemplo).
    t.cuaderno.apuntarNota({ id: "r-0001", criterio: "5.1", aciertos: 7, intentos: 10 });
    await mundo.pasar(21000);
    await t.cuaderno.enviarAhora();
    assert.equal(mundo.hoja("Notas").length, 1);
    assert.equal(mundo.hoja("Notas")[0].cambios, 0);
    assert.equal(mundo.servidor.maximoEnVuelo(), 1, "nunca ha habido dos peticiones a la vez");
  });
});

/* ── Respuestas lentas ────────────────────────────────────────── */
test("con respuestas lentas la marca dice «Guardando…», y lo que cambia mientras el envío va de camino no se pierde", async () => {
  await conMundo({ servidor: { latencia: 250 } }, async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d);
    t.juego.estado = { puntos: 10, niveles: [1] };
    t.cuaderno.apuntarResultado({ actividad: "ronda", minutos: 3, destrezas: [{ destreza: "tilde-agudas", aciertos: 4, intentos: 5 }] });
    t.cuaderno.partidaCambiada({ avance: 1 });
    // Justo cuando el envío sale, el alumno termina otra ronda.
    d.red.alPedir = () => {
      d.red.alPedir = null;
      assert.equal(t.cuaderno.estado().texto, "Guardando…");
      t.juego.estado = { puntos: 20, niveles: [1, 2] };
      t.cuaderno.apuntarResultado({ actividad: "ronda", minutos: 3, destrezas: [{ destreza: "tilde-agudas", aciertos: 5, intentos: 5 }] });
      t.cuaderno.partidaCambiada({ avance: 2 });
    };
    await mundo.pasar(1000);
    assert.equal(mundo.hoja("Sesiones")[0].minutos, 3, "ha subido lo de la primera ronda");
    assert.equal(mundo.partidaEnHoja(t.usuario).avance, 1);
    assert.equal(t.cuaderno.estado().texto, "Pendiente de guardar (3)", "lo de la segunda sigue en la lista");
    await mundo.pasar(125000);
    assert.equal(t.cuaderno.estado().texto, "Guardado ✔");
    assert.deepEqual([mundo.hoja("Sesiones")[0].minutos, mundo.hoja("Sesiones")[0].actividades, mundo.hoja("Destrezas")[0].aciertos], [6, 2, 9]);
    assert.deepEqual(mundo.partidaEnHoja(t.usuario).datos, { puntos: 20, niveles: [1, 2] });
    assert.equal(mundo.hoja("Sesiones").length, 1);
  });
});

test("durante el juego se guarda al ritmo que dicta la hoja: como mucho un envío cada dos minutos", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d);
    for (let minuto = 0; minuto < 10; minuto++) {
      t.cuaderno.actividad();
      t.cuaderno.apuntarResultado({ actividad: "ronda", minutos: 1, destrezas: [{ destreza: "tilde-agudas", aciertos: 4, intentos: 5 }] });
      await mundo.pasar(60000);
    }
    const envios = d.red.guardados();
    assert.equal(envios.length, 5);
    assert.ok(segundosEntre(envios).every(s => s >= 120), "nunca menos de 120 segundos entre dos envíos: " + segundosEntre(envios));
    assert.equal(mundo.hoja("Sesiones")[0].actividades, 9, "al final falta solo lo último, que sube al salir");
    await t.cuaderno.salir();
    assert.equal(mundo.hoja("Sesiones")[0].actividades, 10);
    // Si el maestro cambia el ritmo en la hoja, los juegos lo siguen sin tocarlos.
    mundo.servidor.maestro("ponerRitmo", { ritmo: 300 });
    const t2 = await dentro(mundo, d, 2);
    for (let minuto = 0; minuto < 11; minuto++) { t2.cuaderno.actividad(); t2.cuaderno.apuntarResultado({ actividad: "ronda", minutos: 1 }); await mundo.pasar(60000); }
    const deT2 = d.red.guardados().filter(p => p.cuerpo.pase && p.cuando > envios.at(-1).cuando).slice(1);
    assert.ok(segundosEntre(deT2).length === 2 && segundosEntre(deT2).every(s => s >= 300 && s < 302), "ahora cada cinco minutos: " + segundosEntre(deT2));
  });
});

/* ── La hoja ocupada o con prisa ──────────────────────────────── */
test("si la hoja está ocupada, reintenta sola: entre 5 y 15 segundos la primera vez y el doble cada vez", async () => {
  await conMundo({ servidor: { esperaDeTurno: 0 } }, async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d);
    t.cuaderno.apuntarNota({ id: "r-0001", aciertos: 7, intentos: 10 });
    mundo.servidor.entorno.cerrojo.coger("escribir", 0);   // otra petición tiene cogido el turno de escritura
    await mundo.pasar(100000);
    esperas(d.red.guardados(), [10, 20, 40], "con el azar de la prueba en la mitad: 10, 20 y 40 segundos");
    assert.equal(t.cuaderno.estado().pendientes, 1);
    assert.equal(t.cuaderno.resumen().parado, null, "ocupado no es un error que pare los envíos");
    mundo.servidor.entorno.cerrojo.soltar("escribir");
    await mundo.pasar(100000);
    assert.equal(t.cuaderno.estado().texto, "Guardado ✔");
    assert.equal(mundo.hoja("Notas").length, 1);
  });
});

test("dos envíos demasiado seguidos: la hoja dice «despacio» y la biblioteca espera lo que le dicen y reintenta sola", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d);
    t.cuaderno.apuntarNota({ id: "r-0001", aciertos: 7, intentos: 10 });
    assert.equal((await t.cuaderno.enviarAhora()).ok, true);
    t.cuaderno.apuntarNota({ id: "r-0002", aciertos: 8, intentos: 10 });
    const r = await t.cuaderno.enviarAhora();
    assert.equal(r.ok, false);
    assert.equal(r.fallo, "despacio");
    assert.equal(r.pendientes, 1);
    assert.match(r.mensaje, /Se siguen enviando solos/);
    await mundo.pasar(22000);
    assert.equal(t.cuaderno.estado().texto, "Guardado ✔");
    assert.equal(mundo.hoja("Notas").length, 2);
    assert.equal(d.red.guardados().length, 3);
  });
});

test("si la hoja contesta que el envío es demasiado grande, se reparte en varios", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d);
    for (let i = 0; i < 30; i++) t.cuaderno.apuntarNota({ id: "r-00" + (10 + i), aciertos: 7, intentos: 10 });
    d.red.guion.push({ ok: false, error: "grande", mensaje: "El envío es demasiado grande." });
    await mundo.pasar(3 * 60000);
    assert.equal(t.cuaderno.estado().texto, "Guardado ✔");
    assert.deepEqual(d.red.guardados().map(p => p.cuerpo.items.length), [30, 15, 15]);
    assert.equal(mundo.hoja("Notas").length, 30);
  });
});

test("más de cuarenta elementos se reparten en paquetes de cuarenta, uno cada veinte segundos", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d);
    for (let i = 0; i < 55; i++) t.cuaderno.apuntarNota({ id: "r-00" + (10 + i), aciertos: 7, intentos: 10 });
    await mundo.pasar(60000);
    assert.deepEqual(d.red.guardados().map(p => p.cuerpo.items.length), [40, 15]);
    esperas(d.red.guardados(), [20]);
    assert.equal(mundo.hoja("Notas").length, 55);
  });
});

test("pasado el tope de notas de un día, lo que sobra espera a mañana sin dar la lata a la hoja", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d);
    for (let i = 0; i < 62; i++) t.cuaderno.apuntarNota({ id: "r-00" + (10 + i), aciertos: 7, intentos: 10 });
    await mundo.pasar(60000);
    assert.equal(mundo.hoja("Notas").length, 60);
    assert.equal(t.cuaderno.estado().pendientes, 2, "las dos que sobran no se pierden");
    const hasta = d.red.guardados().length;
    await mundo.pasarJugando(t, 30 * 60000);
    assert.equal(d.red.guardados().length, hasta, "y no se reintentan cada veinte segundos");
    assert.ok(typeof d.pendientes()[t.usuario].items[0].espera === "number");
  });
});

test("un error que no se arregla reintentando para los envíos, avisa al maestro y no pierde nada", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d);
    t.cuaderno.apuntarNota({ id: "r-0001", aciertos: 7, intentos: 10 });
    d.red.guion.push({ ok: false, error: "columnas", pestana: "Notas", mensaje: "El programa no reconoce las cabeceras de una pestaña de la hoja." });
    await mundo.pasarJugando(t, 30 * 60000);
    assert.equal(d.red.guardados().length, 1, "no se reintenta solo");
    assert.equal(t.cuaderno.estado().pendientes, 1);
    assert.equal(t.cuaderno.estado().aviso.tipo, "envio");
    assert.equal(t.cuaderno.resumen().parado.error, "columnas");
    assert.equal(t.cuaderno.resumen().avisos[0].tipo, "programa");
    // El maestro arregla la hoja y pulsa «Enviar ahora».
    const r = await t.cuaderno.enviarAhora();
    assert.equal(r.ok, true);
    assert.equal(r.mensaje, "Todo está guardado en la hoja.");
    assert.equal(t.cuaderno.estado().aviso, null);
    assert.equal(mundo.hoja("Notas").length, 1);
  });
});

test("si la hoja no conoce un tipo de elemento, la biblioteca lo conserva sin enviarlo", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await d.conectada({ juego: "pabellon" }), tarjeta = mundo.tarjeta(1);
    // Un programa antiguo, que todavía no entiende las evidencias.
    d.red.alResponder = r => { if (Array.isArray(r.tipos)) r.tipos = r.tipos.filter(x => x !== "evidencia"); return r; };
    await t.cuaderno.entrar({ usuario: tarjeta.usuario, clave: tarjeta.clave });
    t.cuaderno.apuntarResultado({ actividad: "mate-arena", minutos: 5, evidencia: { lugar: "pista", evento: "partido", datos: { puntos: 7 } } });
    await mundo.pasarJugando(t, 5 * 60000);
    assert.equal(mundo.hoja("Sesiones").length, 1, "lo que sí entiende sube");
    assert.equal(mundo.hoja("Evidencias").length, 0);
    assert.deepEqual(d.pendientes()[tarjeta.usuario].items.map(x => x.tipo), ["evidencia"], "la evidencia espera en el dispositivo");
    assert.ok(d.red.guardados().every(p => p.cuerpo.items.every(i => i.tipo !== "evidencia")));
  });
});

/* ── Varias pestañas ──────────────────────────────────────────── */
for (const sinCerrojos of [false, true]) {
  test("dos pestañas del mismo navegador comparten la lista y no envían a la vez" + (sinCerrojos ? " (navegador sin cerrojo entre pestañas)" : ""), async () => {
    await conMundo({ servidor: { latencia: 200 } }, async mundo => {
      const d = mundo.dispositivo({ sinCerrojos });
      const t1 = await dentro(mundo, d, 1), t2 = await dentro(mundo, d, 2, { juego: "verbopolis" });
      t1.cuaderno.apuntarNota({ id: "r-0001", criterio: "5.1", aciertos: 7, intentos: 10 });
      t2.cuaderno.apuntarNota({ id: "eval-12", criterio: "5.1", aciertos: 17, intentos: 20 });
      assert.equal(t1.cuaderno.estado().pendientes, 1);
      assert.equal(t1.cuaderno.estado().deOtros, 1, "cada pestaña ve también lo que ha apuntado la otra");
      const [a, b] = await Promise.all([t1.cuaderno.enviarAhora(), t2.cuaderno.enviarAhora()]);
      assert.ok([a.fallo, b.fallo].includes("turno") || mundo.servidor.maximoEnVuelo() === 1);
      await mundo.pasar(60000);
      assert.equal(mundo.servidor.maximoEnVuelo(), 1, "nunca dos peticiones a la vez desde el mismo navegador");
      assert.equal(mundo.hoja("Notas").length, 2);
      assert.equal(t1.cuaderno.estado().texto, "Guardado ✔");
      assert.equal(t2.cuaderno.estado().texto, "Guardado ✔");
      assert.equal(d.memoria.getItem("cuaderno-turno"), null);
    });
  });
}

test("cada pestaña escribe solo las claves que toca: lo que apunta una no puede pisar lo que acaba de apuntar otra", async () => {
  // En un navegador de verdad dos pestañas pueden leer y escribir la memoria en el mismo instante. Si la lista de
  // pendientes fuera una sola clave, la que escribe la última borraría lo de la otra (pasó en las pruebas con Chromium).
  await conMundo(async mundo => {
    const d = mundo.dispositivo();
    const t1 = await dentro(mundo, d, 1), t2 = await dentro(mundo, d, 2, { juego: "verbopolis" });
    d.red.cortada = true;
    t1.cuaderno.apuntarNota({ id: "r-0001", criterio: "5.1", aciertos: 7, intentos: 10 });
    d.memoria.escritas.length = 0;
    t2.cuaderno.apuntarNota({ id: "eval-12", criterio: "5.1", aciertos: 17, intentos: 20 });
    t2.cuaderno.apuntarResultado({ actividad: "nivel-4", minutos: 3, destrezas: [{ destreza: "preterito-imperfecto", aciertos: 8, intentos: 10 }] });
    t2.cuaderno.partidaCambiada({ avance: 4 });
    assert.ok(d.memoria.escritas.length >= 4);
    assert.ok(d.memoria.escritas.every(k => k.startsWith("cuaderno-pendientes:" + t2.usuario + ":")), "solo sus propios elementos: " + d.memoria.escritas);
    // Y al confirmarse lo de un alumno no se reescribe nada de lo del otro.
    d.red.cortada = false;
    d.memoria.escritas.length = 0;
    await t1.cuaderno.enviarAhora();
    assert.ok(!d.memoria.escritas.some(k => k.includes(t2.usuario)), "confirmar lo de uno no toca las claves del otro: " + d.memoria.escritas);
    assert.equal(d.pendientes()[t2.usuario].items.length, 4);
    assert.equal(d.pendientes()[t1.usuario].items.length, 0);
    // Lo de quien está dentro en otra pestaña lo sube su pestaña, no esta.
    assert.ok(d.red.guardados().every(p => p.cuerpo.items.every(i => i.id !== "eval-12")));
    await t2.cuaderno.enviarAhora();
    assert.equal(mundo.hoja("Notas").length, 2);
  });
});

test("mientras un alumno sigue dentro, otra pestaña no sube lo suyo con el resguardo por mucho rato que pase", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d, 1);
    d.red.cortada = true;
    t.cuaderno.apuntarNota({ id: "r-0001", criterio: "5.1", aciertos: 7, intentos: 10 });
    await mundo.pasarJugando(t, 8 * 60000);          // ocho minutos jugando sin red
    d.red.cortada = false;
    const otra = d.pestana({ juego: "verbopolis" });   // alguien abre otro juego en otra pestaña
    assert.equal(otra.cuaderno.estado().deOtros, 1);
    t.cuaderno.actividad();
    await mundo.pasar(10000);
    assert.equal(d.red.guardados().filter(p => p.cuerpo.resguardo).length, 0, "la otra pestaña no toca lo de quien sigue dentro");
    await mundo.pasarJugando(t, 6 * 60000);
    assert.equal(mundo.hoja("Notas").length, 1, "lo sube su propia pestaña, con su pase, en su siguiente reintento");
    assert.ok(d.red.guardados().every(p => p.cuerpo.pase));
  });
});

test("una pestaña atrasada con la misma partida provoca un conflicto en vez de pisar a la otra en silencio", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo();
    const t1 = await dentro(mundo, d, 1), t2 = d.pestana({ memoriaDePestana: undefined });
    assert.equal((await t2.cuaderno.entrar({ usuario: mundo.tarjeta(1).usuario, clave: mundo.tarjeta(1).clave })).ok, true);
    t1.juego.estado = { puntos: 50, niveles: [1, 2, 3] };
    t1.cuaderno.partidaCambiada({ avance: 3 });
    await t1.cuaderno.enviarAhora();
    assert.equal(mundo.partidaEnHoja(t1.usuario).avance, 3);
    await mundo.pasar(21000);
    // La segunda pestaña no se ha enterado y guarda una partida más corta.
    t2.juego.estado = { puntos: 10, niveles: [1] };
    t2.cuaderno.partidaCambiada({ avance: 1 });
    await t2.cuaderno.enviarAhora();
    assert.deepEqual(mundo.partidaEnHoja(t1.usuario).datos, { puntos: 50, niveles: [1, 2, 3] }, "la partida larga sigue en la hoja");
    assert.deepEqual(t2.juego.estado, { puntos: 50, niveles: [1, 2, 3] }, "y la pestaña atrasada la carga");
    assert.equal(t2.juego.recibidas.length, 1);
  });
});

/* ── Dos dispositivos con la misma partida ────────────────────── */
test("si otro dispositivo guardó por su cuenta y el juego no sabe juntar, se queda la partida de mayor avance", async () => {
  await conMundo(async mundo => {
    const a = mundo.dispositivo(), b = mundo.dispositivo();
    const ta = await dentro(mundo, a), tb = await dentro(mundo, b);
    ta.juego.estado = { puntos: 30, niveles: [1, 2, 3] };
    ta.cuaderno.partidaCambiada({ avance: 3 });
    await ta.cuaderno.enviarAhora();
    await mundo.pasar(21000);
    // B va por detrás: gana la de la hoja, y el juego de B la carga sin preguntar nada al alumno.
    tb.juego.estado = { puntos: 20, niveles: [1, 2] };
    tb.cuaderno.partidaCambiada({ avance: 2 });
    await tb.cuaderno.enviarAhora();
    assert.deepEqual(tb.juego.recibidas, [{ hueco: "principal", avance: 3, datos: { puntos: 30, niveles: [1, 2, 3] } }]);
    assert.equal(tb.cuaderno.estado().texto, "Guardado ✔");
    assert.equal(mundo.partidaEnHoja(ta.usuario).avance, 3);
    // Ahora B sigue jugando desde ahí y adelanta: su guardado continúa el de la hoja, sin conflicto.
    await mundo.pasar(21000);
    tb.juego.estado = { puntos: 60, niveles: [1, 2, 3, 4, 5] };
    tb.cuaderno.partidaCambiada({ avance: 5 });
    await tb.cuaderno.enviarAhora();
    assert.equal(mundo.partidaEnHoja(ta.usuario).avance, 5);
    assert.equal(tb.juego.recibidas.length, 1);
    // A, que se quedó en 3, guarda un 4: conflicto, y gana el 5 de la hoja.
    await mundo.pasar(21000);
    ta.juego.estado = { puntos: 40, niveles: [1, 2, 3, 4] };
    ta.cuaderno.partidaCambiada({ avance: 4 });
    await ta.cuaderno.enviarAhora();
    assert.deepEqual(ta.juego.estado, { puntos: 60, niveles: [1, 2, 3, 4, 5] });
    // Y si A llega más lejos que la hoja, gana A: se reenvía sola a los veinte segundos, apoyada en la de la hoja.
    await mundo.pasar(21000);
    tb.juego.estado = { puntos: 70, niveles: [1, 2, 3, 4, 5, 6] };
    tb.cuaderno.partidaCambiada({ avance: 6 });
    await tb.cuaderno.enviarAhora();
    await mundo.pasar(21000);
    ta.juego.estado = { puntos: 90, niveles: [1, 2, 3, 4, 5, 6, 7, 8] };
    ta.cuaderno.partidaCambiada({ avance: 8 });
    await ta.cuaderno.enviarAhora();
    assert.equal(mundo.partidaEnHoja(ta.usuario).avance, 6, "el conflicto no ha escrito nada todavía");
    assert.equal(ta.cuaderno.estado().pendientes, 1);
    await mundo.pasar(21000);
    assert.deepEqual(mundo.partidaEnHoja(ta.usuario).datos, { puntos: 90, niveles: [1, 2, 3, 4, 5, 6, 7, 8] });
    assert.equal(ta.cuaderno.estado().texto, "Guardado ✔");
    assert.equal(mundo.hoja("Partidas").length, 1);
  });
});

test("si el juego sabe juntar partidas, la biblioteca le da las dos, sube el resultado y el juego sigue con él", async () => {
  await conMundo(async mundo => {
    const juntar = ({ mia, hoja }) => ({ avance: Math.max(mia.avance, hoja.avance) + 1, datos: { puntos: Math.max(mia.datos.puntos, hoja.datos.puntos), niveles: [...new Set([...hoja.datos.niveles, ...mia.datos.niveles])].sort() } });
    const a = mundo.dispositivo(), b = mundo.dispositivo();
    const ta = await dentro(mundo, a, 1, { juntar }), tb = await dentro(mundo, b, 1, { juntar });
    ta.juego.estado = { puntos: 30, niveles: [1, 2, 3] };
    ta.cuaderno.partidaCambiada({ avance: 3 });
    ta.cuaderno.apuntarResultado({ actividad: "ronda", destrezas: [{ destreza: "tilde-agudas", aciertos: 9, intentos: 10 }] });
    await ta.cuaderno.enviarAhora();
    await mundo.pasar(21000);
    tb.juego.estado = { puntos: 45, niveles: [1, 7] };
    tb.cuaderno.partidaCambiada({ avance: 2 });
    tb.cuaderno.apuntarResultado({ actividad: "ronda", destrezas: [{ destreza: "tilde-agudas", aciertos: 1, intentos: 10 }] });
    await tb.cuaderno.enviarAhora();
    assert.deepEqual(tb.juego.estado, { puntos: 45, niveles: [1, 2, 3, 7] }, "el juego recibe la partida juntada");
    assert.equal(mundo.hoja("Destrezas")[0].aciertos, 9, "las destrezas del envío en conflicto no han pisado las de la hoja");
    await mundo.pasar(21000);
    assert.deepEqual(mundo.partidaEnHoja(tb.usuario), { guardado: mundo.partidaEnHoja(tb.usuario).guardado, avance: 4, datos: { puntos: 45, niveles: [1, 2, 3, 7] } });
    // Las destrezas suben después, con la partida juntada, y SE SUMAN: 9 de 10 en un dispositivo y 1 de 10 en el otro son 10 de 20.
    assert.equal(mundo.hoja("Destrezas")[0].aciertos, 10, "lo practicado en el otro dispositivo no se pisa");
    assert.equal(mundo.hoja("Destrezas")[0].intentos, 20);
    assert.equal(tb.cuaderno.estado().texto, "Guardado ✔");
  });
});

/* ── El reloj del dispositivo ─────────────────────────────────── */
test("una tableta con el reloj en otro año manda las fechas bien, porque las horas las pone la hoja", async () => {
  await conMundo(async mundo => {
    const seisAnios = 6 * 365 * 86400000;
    const d = mundo.dispositivo({ errorDeReloj: -seisAnios }), t = await dentro(mundo, d);
    assert.ok(Math.abs(d.leer("cuaderno-reloj").desfase - seisAnios) < 5000, "la biblioteca sabe cuánto se equivoca el reloj");
    t.cuaderno.apuntarNota({ id: "r-0001", criterio: "5.1", aciertos: 7, intentos: 10 });
    t.cuaderno.apuntarResultado({ actividad: "ronda", minutos: 4 });
    await t.cuaderno.enviarAhora();
    const hoy = diaDe(mundo.reloj.ahora());
    assert.equal(mundo.hoja("Notas")[0].fecha, hoy);
    assert.equal(mundo.hoja("Sesiones")[0].fecha, hoy);
    assert.equal(mundo.hoja("Sesiones")[0].id.slice(0, 8), hoy.replace(/-/g, ""));
    assert.equal(mundo.hoja("Avisos").length, 0, "la hoja no ha tenido que corregir ninguna fecha");
    assert.equal(t.cuaderno.quien().usuario, t.usuario, "y el pase no se da por caducado");
  });
});

/* ── El envío de cierre ───────────────────────────────────────── */
test("al cerrar u ocultar la pestaña sale un último envío de texto plano; después nada queda duplicado", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d);
    t.juego.estado = { puntos: 10, niveles: [1] };
    t.cuaderno.apuntarNota({ id: "r-0001", criterio: "5.1", aciertos: 7, intentos: 10 });
    t.cuaderno.apuntarResultado({ actividad: "caso-1", minutos: 9, destrezas: [{ destreza: "tilde-agudas", aciertos: 7, intentos: 10 }] });
    t.cuaderno.partidaCambiada({ avance: 1 });
    t.documento.visibilityState = "hidden";
    t.documento.emitir("visibilitychange");
    assert.equal(d.red.balizas.length, 1);
    const baliza = d.red.balizas[0], cuerpo = JSON.parse(baliza.texto);
    assert.equal(baliza.direccion, mundo.servidor.puerta);
    assert.deepEqual(cuerpo.items.map(i => i.tipo), ["nota", "sesion", "destreza", "partida"], "primero lo pequeño; la partida, al final");
    assert.equal((await baliza.llegada).recibidos, 4);
    assert.equal(mundo.hoja("Notas").length, 1, "ha llegado a la hoja");
    assert.equal(t.cuaderno.estado().pendientes, 4, "pero nadie ha leído la respuesta: no se borra nada de la lista");
    assert.equal(d.red.guardados().length, 0);
    // El alumno vuelve a la pestaña: el envío normal confirma lo que ya estaba, sin duplicar ni chocar.
    t.documento.visibilityState = "visible";
    t.documento.emitir("visibilitychange");
    await mundo.pasar(25000);
    assert.equal(t.cuaderno.estado().texto, "Guardado ✔");
    for (const pestana of ["Notas", "Sesiones", "Destrezas", "Partidas"]) assert.equal(mundo.hoja(pestana).length, 1, pestana);
    assert.equal(t.juego.recibidas.length, 0);
    // Cerrar la página de verdad hace lo mismo, aunque haya otro envío en marcha.
    t.cuaderno.apuntarNota({ id: "r-0002", criterio: "5.1", aciertos: 8, intentos: 10 });
    t.ventana.emitir("pagehide");
    assert.equal(d.red.balizas.length, 2);
    assert.equal(JSON.parse(d.red.balizas[1].texto).items.length, 1);
  });
});

test("el envío de cierre no pasa de 64 KiB contados en bytes: la partida va solo si cabe, y si no cabe sube después", async () => {
  await conMundo(async mundo => {
    const d = mundo.dispositivo(), t = await dentro(mundo, d);
    // 40.000 eñes son 40.000 letras pero 80.000 bytes.
    t.juego.partida = () => ({ texto: "ñ".repeat(40000) });
    const grande = d.pestana({ memoriaDePestana: t.memoriaDePestana, juegoDeMentira: t.juego });
    grande.cuaderno.seguir();
    grande.cuaderno.apuntarNota({ id: "r-0001", criterio: "5.1", aciertos: 7, intentos: 10 });
    grande.cuaderno.partidaCambiada({ avance: 1 });
    grande.ventana.emitir("pagehide");
    const baliza = d.red.balizas.at(-1);
    assert.ok(baliza.bytes < 64 * 1024, "bytes del envío de cierre: " + baliza.bytes);
    assert.deepEqual(JSON.parse(baliza.texto).items.map(i => i.tipo), ["nota"], "la partida no cabía");
    await baliza.llegada;
    assert.equal(mundo.partidaEnHoja(t.usuario), null);
    // La partida que no cabía no se ha perdido: queda una copia en el dispositivo y sube con el resguardo.
    const marca = d.pendientes()[t.usuario].items.find(x => x.tipo === "partida");
    assert.equal(marca.copia.datos.texto.length, 40000);
    const otra = d.pestana();
    await mundo.pasar(30000);
    assert.equal(mundo.partidaEnHoja(t.usuario).datos.texto.length, 40000);
    assert.ok(otra.cuaderno.estado().conectado);
    // Una partida pequeña con tildes sí cabe.
    const t2 = await dentro(mundo, mundo.dispositivo(), 2);
    t2.juego.partida = () => ({ texto: "ñ".repeat(20000) });
    t2.cuaderno.partidaCambiada({ avance: 1 });
    t2.ventana.emitir("pagehide");
  });
});
