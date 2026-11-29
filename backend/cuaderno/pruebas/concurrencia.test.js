// Dos peticiones a la vez. El programa de Google atiende varias peticiones a la vez y solo el cerrojo las ordena;
// aquí se cuela una petición completa en mitad de otra, cada vez que la primera toca la hoja o la memoria rápida,
// y se comprueba que nunca queda una fila repetida, perdida ni a medias. Por el núcleo y por el archivo .gs.
import test from "node:test";
import assert from "node:assert/strict";
import { montar, MONTAJES, nota, destreza, sesion, evidencia, partida } from "./montaje.js";

const paquete = () => [nota("r-mismo-id"), destreza("tabla-7"), sesion("20270112-aaaa"), evidencia("ef-mismo-id"), partida("g-0001")];
const PESTANAS = ["Notas", "Destrezas", "Sesiones", "Evidencias", "Partidas"];

// Ejecuta «primera» y, justo en su toque número «cuando» a la hoja o a la memoria, cuela «segunda» entera.
function conColada(m, cuando, primera, segunda) {
  let toques = 0, colada = null, dentro = false;
  m.alTocar(() => {
    if (dentro) return;
    toques++;
    if (toques === cuando) { dentro = true; try { colada = segunda(); } finally { dentro = false; } }
  });
  let resultado;
  try { resultado = primera(); } finally { m.alTocar(null); }
  return { resultado, colada, toques };
}

for (const tipo of MONTAJES) {
  const prueba = (nombre, fn) => test(`[${tipo}] ${nombre}`, fn);
  const conDos = () => { const m = montar(tipo); m.conClase(); const a = m.entrar(1), b = m.entrar(2); m.avanzar(30000); return { m, a, b }; };

  prueba("dos alumnos guardan a la vez lo mismo, colando al segundo en cada momento posible del primero", () => {
    // Primero se cuenta cuántas veces toca la hoja un guardado normal.
    const medida = conDos();
    const total = conColada(medida.m, -1, () => medida.m.guardar(medida.a.pase, paquete()), () => null).toques;
    assert.ok(total > 15, "un guardado toca la hoja muchas veces: " + total);
    let ocupados = 0;
    for (let cuando = 1; cuando <= total; cuando++) {
      const { m, a, b } = conDos();
      const { resultado, colada } = conColada(m, cuando, () => m.guardar(a.pase, paquete()), () => m.guardar(b.pase, paquete()));
      assert.ok(colada, "la segunda petición se ha colado en el toque " + cuando);
      // Cada una acaba bien o con un error que se reintenta solo; nunca con un fallo interno.
      for (const r of [resultado, colada]) assert.ok(r.ok || r.error === "ocupado", `toque ${cuando}: ${JSON.stringify(r).slice(0, 200)}`);
      if (!colada.ok) ocupados++;
      // Los juegos reintentan lo que no se confirmó.
      m.avanzar(30000);
      if (!resultado.ok) assert.equal(m.guardar(a.pase, paquete()).recibidos, 5);
      if (!colada.ok) assert.equal(m.guardar(b.pase, paquete()).recibidos, 5);
      for (const pestana of PESTANAS) {
        assert.deepEqual(m.tabla(pestana).map(f => f.usuario).sort(), [a.usuario, b.usuario].sort(), `toque ${cuando}, pestaña ${pestana}`);
      }
      assert.equal(m.cerrojoCogido(), false, "el turno queda suelto");
      assert.deepEqual(m.fallosInternos, []);
      assert.deepEqual(m.faltas(), []);
    }
    assert.ok(ocupados > 5, "mientras el primero tiene el turno, el segundo recibe «ocupado»: " + ocupados);
  });

  prueba("el mismo alumno manda dos veces a la vez la misma fila: queda una, se cuele cuando se cuele", () => {
    const medida = conDos();
    medida.m.perderMemoria();
    const total = conColada(medida.m, -1, () => medida.m.guardar(medida.a.pase, paquete()), () => null).toques;
    for (let cuando = 1; cuando <= total; cuando++) {
      for (const olvidando of [false, true]) {
        const { m, a } = conDos();
        m.perderMemoria();   // así la primera petición también lee la hoja antes de pedir turno
        const { resultado, colada } = conColada(m, cuando, () => m.guardar(a.pase, paquete()), () => {
          if (olvidando) m.perderMemoria();   // la memoria rápida puede perder el freno de «despacio»: entonces solo queda el cerrojo
          return m.guardar(a.pase, paquete());
        });
        for (const r of [resultado, colada]) assert.ok(r.ok || r.error === "ocupado" || r.error === "despacio", `toque ${cuando}: ${JSON.stringify(r).slice(0, 200)}`);
        assert.ok(resultado.ok || colada.ok, "al menos una de las dos se guarda");
        m.avanzar(30000);
        assert.equal(m.guardar(a.pase, paquete()).recibidos, 5);
        for (const pestana of PESTANAS) assert.equal(m.tabla(pestana).length, 1, `toque ${cuando}, pestaña ${pestana}`);
        assert.deepEqual(m.fallosInternos, []);
        assert.deepEqual(m.faltas(), []);
      }
    }
  });

  prueba("dos partidas distintas del mismo alumno a la vez: una entra y la otra es un conflicto, nunca se mezclan", () => {
    const medida = conDos();
    const total = conColada(medida.m, -1, () => medida.m.guardar(medida.a.pase, [partida("g-uno")]), () => null).toques;
    for (let cuando = 1; cuando <= total; cuando++) {
      const { m, a } = conDos();
      const { resultado, colada } = conColada(m, cuando,
        () => m.guardar(a.pase, [partida("g-tableta", { datos: { de: "tableta" } })]),
        () => { m.perderMemoria(); return m.guardar(a.pase, [partida("g-ordenador", { datos: { de: "ordenador" } })]); });
      const [fila] = m.filas("Partidas");
      assert.equal(m.tabla("Partidas").length, 1);
      const gano = fila.guardado === "g-tableta" ? "tableta" : "ordenador";
      assert.equal(fila.datos, `~{"de":"${gano}"}`, "el identificador y los datos son del mismo guardado");
      // La que no entró lo sabe: o un error que se reintenta, o un conflicto con la partida que ganó.
      const perdedora = gano === "tableta" ? colada : resultado;
      assert.ok(!perdedora.ok || perdedora.conflictos.length === 1, `toque ${cuando}: ${JSON.stringify(perdedora).slice(0, 200)}`);
      if (perdedora.ok) assert.deepEqual(perdedora.conflictos[0].datos, { de: gano });
    }
  });

  prueba("alguien entra justo mientras otro guarda: entrar no hace cola y nada se rompe", () => {
    const medida = conDos();
    const total = conColada(medida.m, -1, () => medida.m.guardar(medida.a.pase, paquete()), () => null).toques;
    for (let cuando = 1; cuando <= total; cuando++) {
      const { m, a } = conDos();
      const { resultado, colada } = conColada(m, cuando, () => m.guardar(a.pase, paquete()), () => m.entrar(2));
      assert.equal(resultado.ok, true, `toque ${cuando}`);
      assert.equal(colada.ok, true, `toque ${cuando}: entrar no espera al turno de escritura`);
      for (const pestana of PESTANAS) assert.equal(m.tabla(pestana).length, 1);
    }
  });

  prueba("el propio alumno entra en otro dispositivo mientras su guardado va de camino: ve lo anterior o lo nuevo, nunca algo a medias", () => {
    const medida = conDos();
    const total = conColada(medida.m, -1, () => medida.m.guardar(medida.a.pase, [partida("g-0002", { sobre: ["g-0001"] })]), () => null).toques;
    for (let cuando = 1; cuando <= total; cuando++) {
      const { m, a } = conDos();
      m.guardar(a.pase, [partida("g-0001", { datos: { version: 1, relleno: "a".repeat(100000) } })]);
      m.avanzar(30000);
      const { colada } = conColada(m, cuando, () => m.guardar(a.pase, [partida("g-0002", { sobre: ["g-0001"], avance: 39, datos: { version: 2, relleno: "b".repeat(60000) } })]), () => m.entrar(1));
      assert.equal(colada.ok, true);
      const p = colada.partidas[0];
      if (tipo === "gs") {
        // En Google, lo que una petición escribe no lo ven las demás hasta que lo da por hecho.
        assert.ok((p.guardado === "g-0001" && p.datos.version === 1 && p.datos.relleno === "a".repeat(100000)) || (p.guardado === "g-0002" && p.datos.version === 2 && p.datos.relleno === "b".repeat(60000)), `toque ${cuando}: partida a medias`);
      }
      assert.equal(m.filas("Partidas")[0].guardado, "g-0002");
    }
  });

  prueba("treinta contraseñas falladas a la vez no se cuelan: se cuentan de una en una", () => {
    const m = montar(tipo);
    m.conClase();
    // Cada intento cuela el siguiente mientras lee la hoja, antes de llegar al contador: treinta en vuelo a la vez.
    const respuestas = [];
    let hondura = 0;
    const intento = () => {
      hondura++;
      const yo = hondura;
      let colado = false;
      m.alTocar(op => { if (!colado && op !== "memoria" && yo === hondura && hondura < 30) { colado = true; intento(); } });
      // El último en lanzarse (el primero en llegar al contador) y los demás fallan; el de fuera prueba la buena.
      const r = yo === 1 ? m.entrar(1) : m.entrar(1, { clave: "mala" + yo });
      respuestas[yo] = r;
    };
    intento();
    m.alTocar(null);
    const errores = respuestas.slice(1).map(r => r.error || "dentro");
    assert.equal(errores.filter(e => e === "clave").length, 4, "solo cuatro llegan a comprobarse antes del bloqueo");
    assert.equal(errores.filter(e => e === "bloqueado").length, 26);
    assert.equal(respuestas[1].error, "bloqueado", "la contraseña buena, que llega la última, se encuentra el bloqueo");
    assert.equal(m.filas("Avisos").filter(f => f.tipo === "bloqueo").length, 1);
  });

  prueba("un intento que llega mientras otro tiene el cerrojo del contador recibe «ocupado», no se cuela", () => {
    const m = montar(tipo);
    m.conClase();
    let colado = null, hecho = false;
    // La memoria rápida solo se lee dentro del cerrojo del contador (la lista y la clase ya están recordadas).
    m.entrar(2);
    m.alTocar((op, clave) => { if (op === "memoria" && String(clave).startsWith("fallos:") && !hecho) { hecho = true; colado = m.entrar(1); } });
    const r = m.entrar(1, { clave: "mala01" });
    m.alTocar(null);
    assert.equal(r.error, "clave");
    assert.equal(colado.error, "ocupado");
    assert.equal(m.entrar(1).ok, true);
  });

  prueba("con el turno de escritura ocupado: guardar contesta «ocupado» y no deja el freno puesto; entrar sigue funcionando", () => {
    const { m, a } = conDos();
    m.ocuparTurno();
    const r = m.guardar(a.pase, paquete());
    assert.equal(r.ok, false);
    assert.equal(r.error, "ocupado");
    assert.equal(m.entrar(2).ok, true, "entrar no necesita el turno de escritura");
    assert.equal(m.pedir({ v: 3, accion: "lista", aula: m.clase.aula }).ok, true);
    for (const pestana of PESTANAS) assert.equal(m.tabla(pestana).length, 0);
    m.liberarTurno();
    assert.equal(m.guardar(a.pase, paquete()).recibidos, 5, "el reintento inmediato entra, sin chocar con «despacio»");
  });

  prueba("si la hoja falla en mitad de una petición: error «interno» sin detalles, el turno queda suelto y el reintento no duplica", () => {
    const medida = conDos();
    const total = conColada(medida.m, -1, () => medida.m.guardar(medida.a.pase, paquete()), () => null).toques;
    let internos = 0;
    for (let cuando = 1; cuando <= total; cuando++) {
      const { m, a } = conDos();
      const { resultado } = conColada(m, cuando, () => m.guardar(a.pase, paquete()), () => { throw new Error("DETALLE-QUE-NO-DEBE-SALIR"); });
      // Un fallo de la memoria rápida al recordar algo se tolera (se lee la hoja); cualquier otro es un error «interno».
      if (!resultado.ok) {
        internos++;
        assert.equal(resultado.error, "interno", "toque " + cuando);
        assert.deepEqual(Object.keys(resultado).sort(), ["error", "hora", "mensaje", "ok", "v"]);
      }
      assert.ok(!JSON.stringify(resultado).includes("DETALLE"));
      assert.equal(m.cerrojoCogido(), false, "el turno no se queda cogido");
      // El juego lo trata como «no confirmado» y reintenta: todo queda una sola vez.
      m.avanzar(30000);
      assert.equal(m.guardar(a.pase, paquete()).recibidos, 5, "toque " + cuando);
      for (const pestana of PESTANAS) assert.equal(m.tabla(pestana).length, 1, `toque ${cuando}, pestaña ${pestana}`);
    }
    assert.ok(internos > total / 2, "la mayoría de los fallos acaban en «interno»: " + internos + " de " + total);
  });

  prueba("un aviso que no se puede escribir ahora espera en la memoria y se escribe con el siguiente guardado", () => {
    const { m, a, b } = conDos();
    m.ocuparTurno();
    // Un envío con un elemento imposible: no hay nada que escribir, pero sí un aviso que apuntar.
    const r = m.guardar(a.pase, [nota("r-imposible", { aciertos: 9, intentos: 2 })]);
    assert.deepEqual(r.rechazados.map(x => x.motivo), ["numeros"]);
    assert.equal(m.tabla("Avisos").length, 0);
    m.liberarTurno();
    m.guardar(b.pase, [nota()]);
    const [aviso] = m.filas("Avisos");
    assert.equal(aviso.tipo, "rechazo");
    assert.equal(aviso.usuario, m.clase.tarjetas[0].usuario);
  });
}
