// Las piezas puras del núcleo: firmas, huellas, permisos, fechas, escala de notas, criterios, azar y listas.
import test from "node:test";
import assert from "node:assert/strict";
import { createHash, createHmac, randomBytes } from "node:crypto";
import { sha256, hmacSha256, bytesDeTexto, textoDeBytes, base64url, bytesDeBase64url, firmar, textosIguales } from "../nucleo/firma.js";
import { huellaDe, huellaNueva, claveCorrecta, marcaDe, hacerPase, hacerResguardo, leerPermiso } from "../nucleo/permisos.js";
import { diaDe, diaYHora, isoDe, instanteDeHoja, finDelDia, esDia, diaDeCelda, notaDe, notaEntera, calificacionDe, criterioCorto, cuantosCriterios, enteroAlAzar, barajar, textoCorto, numero, esSi, esNo, FORMA_ID, FORMA_USUARIO, FORMA_AULA } from "../nucleo/utiles.js";
import { campoProhibido, fechaAceptada } from "../nucleo/validar.js";
import { ANIMALES, PALABRAS } from "../nucleo/palabras.js";
import { PESTANAS, JUEGOS, AREA_DE_JUEGO, AREAS, MENSAJES } from "../nucleo/constantes.js";
import { azarDe } from "./entorno-de-pruebas.js";

test("la firma con clave (HMAC-SHA256) da lo mismo que la de Node, con textos de todos los tamaños", () => {
  const textos = ["", "a", "abc", "ñandú €uro 😀", "x".repeat(55), "x".repeat(56), "x".repeat(63), "x".repeat(64), "x".repeat(65), "x".repeat(119), "x".repeat(120), "é".repeat(1000), randomBytes(300).toString("hex")];
  for (const t of textos) {
    assert.deepEqual(bytesDeTexto(t), [...Buffer.from(t, "utf8")], "UTF-8 de " + t.slice(0, 10));
    assert.equal(textoDeBytes(bytesDeTexto(t)), t);
    assert.equal(Buffer.from(sha256(bytesDeTexto(t))).toString("hex"), createHash("sha256").update(t).digest("hex"), "sha256 de " + t.length);
    for (const clave of ["k", "clave secreta", "y".repeat(64), "z".repeat(100)]) {
      assert.equal(Buffer.from(hmacSha256(bytesDeTexto(clave), bytesDeTexto(t))).toString("hex"), createHmac("sha256", clave).update(t).digest("hex"));
      assert.equal(firmar(clave, t), createHmac("sha256", clave).update(t).digest("base64url"));
    }
  }
});

test("base64 «de dirección»: ida y vuelta, igual que Node, y rechaza lo que no lo es", () => {
  for (let n = 0; n < 70; n++) {
    const bytes = [...randomBytes(n)];
    assert.equal(base64url(bytes), Buffer.from(bytes).toString("base64url"));
    assert.deepEqual(bytesDeBase64url(base64url(bytes)), bytes);
  }
  for (const malo of ["a+b/", "a=", "abc de", "a", 7, null]) assert.equal(bytesDeBase64url(malo), null);
  assert.equal(textoDeBytes([0xff, 0xfe]), null, "bytes que no son UTF-8");
  assert.equal(textosIguales("abc", "abc"), true);
  for (const [a, b] of [["abc", "abd"], ["abc", "ab"], ["", "a"], ["abc", 7], [undefined, undefined]]) assert.equal(textosIguales(a, b), false);
});

test("huella de una contraseña: versión, sal y firma; sin el ingrediente secreto no se puede comprobar", () => {
  const h = huellaDe("ingrediente", "sal123456789", "cometa47");
  assert.equal(h, "v1$sal123456789$" + createHmac("sha256", "ingrediente").update("sal123456789$cometa47").digest("base64url"));
  assert.equal(claveCorrecta("ingrediente", h, "cometa47"), true);
  for (const mala of ["cometa48", "Cometa47", "cometa47 ", "", "cometa4"]) assert.equal(claveCorrecta("ingrediente", h, mala), false);
  assert.equal(claveCorrecta("otro ingrediente", h, "cometa47"), false);
  assert.equal(claveCorrecta("ingrediente", "", "cometa47"), false);
  assert.equal(claveCorrecta("ingrediente", "v2$x$y", "cometa47"), false);
  assert.equal(marcaDe(h), "sal12345");
  // Dos huellas de la misma contraseña no se parecen: cada una lleva su sal.
  const azar = azarDe(5), una = huellaNueva(azar, "i", "cometa47"), otra = huellaNueva(azar, "i", "cometa47");
  assert.notEqual(una, otra);
  assert.notEqual(marcaDe(una), marcaDe(otra));
  assert.ok(claveCorrecta("i", una, "cometa47") && claveCorrecta("i", otra, "cometa47"));
});

test("permisos: el bueno se acepta; el manipulado, el caducado y el firmado con otra clave se rechazan", () => {
  const ficha = { usuario: "lince-27", aula: "5B-k7m2", curso: "5", marca: "k9QxT1ab" }, ahora = Date.UTC(2027, 0, 12, 8, 2);
  const pase = hacerPase("clave de firma", ficha, ahora), resguardo = hacerResguardo("clave de firma", ficha, ahora);
  assert.deepEqual(leerPermiso("clave de firma", pase.texto, ahora), { usuario: "lince-27", aula: "5B-k7m2", curso: "5", marca: "k9QxT1ab", tipo: "pase" });
  assert.deepEqual(leerPermiso("clave de firma", resguardo, ahora), { usuario: "lince-27", aula: "5B-k7m2", curso: "5", marca: "k9QxT1ab", tipo: "resguardo" });
  assert.equal(pase.caduca, ahora + 2 * 3600 * 1000);
  assert.ok(pase.texto.length >= 120 && pase.texto.length <= 160, "unas 140 letras: " + pase.texto.length);
  assert.equal(leerPermiso("otra clave", pase.texto, ahora), null);
  assert.ok(leerPermiso("clave de firma", pase.texto, ahora + 2 * 3600 * 1000 - 1));
  assert.equal(leerPermiso("clave de firma", pase.texto, ahora + 2 * 3600 * 1000), null);
  assert.ok(leerPermiso("clave de firma", resguardo, ahora + 35 * 86400 * 1000 - 1));
  assert.equal(leerPermiso("clave de firma", resguardo, ahora + 35 * 86400 * 1000), null);
  // Cambiar una sola letra en cualquier sitio lo invalida.
  for (let i = 0; i < pase.texto.length; i++) {
    const letra = pase.texto[i] === "A" ? "B" : "A";
    assert.equal(leerPermiso("clave de firma", pase.texto.slice(0, i) + letra + pase.texto.slice(i + 1), ahora), null, "letra " + i);
  }
  // Un permiso bien firmado pero con datos raros tampoco vale (no debería existir, pero se comprueba).
  const firmado = datos => { const c = Buffer.from(JSON.stringify(datos)).toString("base64url"); return c + "." + firmar("clave de firma", c); };
  const e = Math.floor(ahora / 1000) + 60;
  for (const datos of [{ u: "LINCE 27", a: "5B-k7m2", c: "5", e, d: "x" }, { u: "lince-27", a: "5B", c: "5", e, d: "x" }, { u: "lince-27", a: "5B-k7m2", c: "5", e: "mañana", d: "x" }, { a: "5B-k7m2", c: "5", e, d: "x" }, [1], "x", null]) {
    assert.equal(leerPermiso("clave de firma", firmado(datos), ahora), null, JSON.stringify(datos));
  }
  for (const basura of [undefined, null, 7, "", ".", "a.b.c", "x".repeat(601)]) assert.equal(leerPermiso("clave de firma", basura, ahora), null);
});

test("fechas: el día y la hora son los de España, con el cambio de hora", () => {
  assert.equal(diaYHora(Date.UTC(2027, 0, 12, 8, 41)), "2027-01-12 09:41");      // invierno: una hora más
  assert.equal(diaYHora(Date.UTC(2027, 5, 15, 8, 41)), "2027-06-15 10:41");      // verano: dos horas más
  assert.equal(diaDe(Date.UTC(2027, 0, 12, 23, 30)), "2027-01-13");              // de madrugada ya es el día siguiente
  assert.equal(diaYHora(Date.UTC(2027, 2, 28, 0, 59)), "2027-03-28 01:59");      // último domingo de marzo de 2027
  assert.equal(diaYHora(Date.UTC(2027, 2, 28, 1, 0)), "2027-03-28 03:00");
  assert.equal(diaYHora(Date.UTC(2026, 9, 25, 0, 59)), "2026-10-25 02:59");      // último domingo de octubre de 2026
  assert.equal(diaYHora(Date.UTC(2026, 9, 25, 1, 0)), "2026-10-25 02:00");
  assert.equal(isoDe(Date.UTC(2027, 0, 12, 9, 2, 11, 500)), "2027-01-12T09:02:11Z");
  // Coincide con lo que dice el sistema para Europe/Madrid en mil instantes repartidos por tres años.
  const formato = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  for (let i = 0; i < 1000; i++) {
    const ms = Date.UTC(2026, 7, 1) + i * 26.3 * 3600 * 1000;
    assert.equal(diaYHora(ms), formato.format(new Date(ms)), new Date(ms).toISOString());
    const vuelta = instanteDeHoja(diaYHora(ms));
    assert.ok(Math.abs(vuelta - Math.floor(ms / 60000) * 60000) === 0 || Math.abs(vuelta - ms) <= 3600 * 1000, "ida y vuelta de " + new Date(ms).toISOString());
  }
  assert.equal(instanteDeHoja("2027-01-12 09:41"), Date.UTC(2027, 0, 12, 8, 41));
  assert.equal(instanteDeHoja("2027-06-15 10:41"), Date.UTC(2027, 5, 15, 8, 41));
  assert.equal(instanteDeHoja("ayer"), null);
  assert.equal(finDelDia(Date.UTC(2027, 0, 12, 8, 0)), Date.UTC(2027, 0, 12, 23, 0));
  assert.equal(finDelDia(Date.UTC(2027, 5, 15, 23, 0)), Date.UTC(2027, 5, 16, 22, 0));
  assert.equal(esDia("2027-02-28"), true);
  for (const malo of ["2027-02-30", "2027-13-01", "27-01-12", "2027-1-2", 20270112, ""]) assert.equal(esDia(malo), false);
  assert.equal(diaDeCelda("22/12/2026"), "2026-12-22");
  assert.equal(diaDeCelda("3/1/2027"), "2027-01-03");
  assert.equal(diaDeCelda("2026-12-22 00:00"), "2026-12-22");
  assert.equal(diaDeCelda("el viernes"), "");
});

test("la fecha de un elemento: se acepta si no es futura ni de hace más de cinco semanas", () => {
  const ahora = Date.UTC(2027, 0, 12, 8, 0);
  assert.deepEqual(fechaAceptada(ahora, "2027-01-09T10:00:00Z"), { ms: Date.UTC(2027, 0, 9, 10), cambiada: false });
  assert.deepEqual(fechaAceptada(ahora, undefined), { ms: ahora, cambiada: false });
  assert.deepEqual(fechaAceptada(ahora, "2027-01-12T08:03:00Z"), { ms: ahora, cambiada: false }, "tres minutos de reloj adelantado se perdonan, pero no se guarda una hora futura");
  // Lo que se quedó pendiente antes de unas vacaciones conserva su día: tres semanas después sigue siendo de aquel día.
  assert.deepEqual(fechaAceptada(ahora, "2026-12-22T10:00:00Z"), { ms: Date.UTC(2026, 11, 22, 10), cambiada: false });
  for (const mala of ["2027-01-12T08:06:00Z", "2026-12-08T07:59:00Z", "2020-01-01T00:00:00Z", "mañana", 1700000000000, {}, "x".repeat(50)]) {
    assert.deepEqual(fechaAceptada(ahora, mala), { ms: ahora, cambiada: true }, String(mala));
  }
});

test("la escala común: aciertos entre intentos por diez, mínimo 1, y calificación desde la nota entera con los medios hacia arriba", () => {
  assert.equal(notaDe(9, 10), 9);
  assert.equal(notaDe(0, 10), 1);
  assert.equal(notaDe(1, 3), 3.3);
  assert.equal(notaDe(2, 3), 6.7);
  assert.equal(notaDe(15, 20), 7.5);
  assert.equal(notaDe(5, 0), 10, "nunca se divide por cero ni pasa de 10 (y el programa rechaza cero intentos antes de llegar aquí)");
  const tabla = { 1: "IN", 2: "IN", 3: "IN", 4: "IN", 5: "SU", 6: "BI", 7: "NT", 8: "NT", 9: "SB", 10: "SB" };
  for (let decimas = 10; decimas <= 100; decimas++) {
    const nota = decimas / 10, entera = notaEntera(nota);
    assert.equal(entera, Math.floor((decimas + 5) / 10), "entero de " + nota);
    assert.equal(calificacionDe(nota), tabla[entera], "calificación de " + nota);
  }
  assert.equal(notaEntera(4.4), 4);
  assert.equal(notaEntera(4.5), 5);
  assert.equal(calificacionDe(4.5), "SU");
  assert.equal(calificacionDe(8.5), "SB");
});

test("los criterios: 612 códigos distintos, con su forma corta, y nada más", () => {
  assert.equal(cuantosCriterios(), 612);
  assert.equal(criterioCorto("LCL.5.5.1"), "5.1.a");
  assert.equal(criterioCorto("EFI.5.1.3"), "1.3.a");
  assert.equal(criterioCorto("MAT.3.1.2"), "1.2.a");
  assert.equal(criterioCorto("VCE.6.1.1"), "1.1");
  for (const malo of ["LCL.5.5.99", "LCL.7.1.1", "XXX.1.1.1", "lcl.5.5.1", "", "__proto__", "constructor", "toString", undefined, null, 7, {}]) assert.equal(criterioCorto(malo), null, String(malo));
  for (const juego of JUEGOS) assert.ok(AREAS.includes(AREA_DE_JUEGO[juego]), juego);
});

test("las listas de animales y de palabras: 60 y 500, sin repetir, sin tildes ni eñes", () => {
  assert.equal(ANIMALES.length, 60);
  assert.equal(new Set(ANIMALES).size, 60);
  for (const a of ANIMALES) assert.match(a, /^[a-z]{3,10}$/);
  assert.equal(PALABRAS.length, 500);
  assert.equal(new Set(PALABRAS).size, 500);
  for (const p of PALABRAS) assert.match(p, /^[a-z]{4,8}$/);
  assert.equal(PALABRAS.length * 100, 50000, "las combinaciones que dice el diseño");
  // Ninguna contraseña empieza por un animal de los usuarios: una tarjeta «caballo-40 · jirafa95» confunde a un niño,
  // que toca «Jirafa 41» en la lista y gasta los intentos de un compañero.
  assert.deepEqual(PALABRAS.filter(p => ANIMALES.includes(p)), [], "las dos listas no comparten ninguna palabra");
  assert.equal(ANIMALES.length * 90, 5400);
  for (const a of ANIMALES) for (const n of [10, 99]) assert.match(a + "-" + n, FORMA_USUARIO);
});

test("el azar: enteros sin salirse del rango y repartidos, y barajar no pierde ni repite nada", () => {
  const azar = azarDe(7), cuentas = new Array(6).fill(0);
  for (let i = 0; i < 6000; i++) { const v = enteroAlAzar(azar, 6); assert.ok(Number.isInteger(v) && v >= 0 && v < 6); cuentas[v]++; }
  for (const c of cuentas) assert.ok(c > 850 && c < 1150, "reparto: " + cuentas);
  const lista = Array.from({ length: 50 }, (_, i) => i), barajada = barajar(azar, lista);
  assert.deepEqual([...barajada].sort((a, b) => a - b), lista);
  assert.notDeepEqual(barajada, lista);
  assert.deepEqual(lista, Array.from({ length: 50 }, (_, i) => i), "la lista original no se toca");
  for (let i = 0; i < 200; i++) assert.ok(enteroAlAzar(azar, 500) < 500);
});

test("formas de los identificadores y lectura de celdas escritas a mano", () => {
  for (const bueno of ["r-k3f9x2mq", "propuesta-MAT.3.1.2-t2", "20270112-k3f9", "tabla-7", "g-8843", "0007"]) assert.match(bueno, FORMA_ID);
  for (const malo of ["abc", "=1+1", "-abc", "con espacio", "x".repeat(61), "ñandú", "a/b/c", ""]) assert.doesNotMatch(malo, FORMA_ID);
  for (const bueno of ["5B-k7m2", "PRUEBA-h2d6", "3A-p4x9", "5B-k7m2p4x9"]) assert.match(bueno, FORMA_AULA);
  for (const malo of ["5B", "5b-k7m2", "5B-K7M2", "5B-k7m", "5B-k7m2p", "5B-k7m2p4x9z", "REFUERZOS9-aaaa"]) assert.doesNotMatch(malo, FORMA_AULA);
  assert.equal(textoCorto("  Hola  ", 60), "Hola");
  assert.equal(textoCorto(undefined, 60), "");
  for (const malo of ["dos\nlíneas", "tab\tulado", "x".repeat(61), 7, {}, "raro salto"]) assert.equal(textoCorto(malo, 60), null);
  assert.deepEqual([numero(7), numero("7"), numero("7,5"), numero(" 7.5 "), numero(""), numero("siete"), numero(null), numero("1e5")], [7, 7, 7.5, 7.5, "", "", "", ""]);
  for (const si of [true, "sí", "Sí ", "SI", "x", "X", "true", "VERDADERO", 1]) assert.equal(esSi(si), true, String(si));
  for (const no of [false, "no", "No ", "", "quizá", 0, null]) assert.equal(esSi(no), false, String(no));
  for (const no of [false, "no", "No ", "NO", "falso", 0]) assert.equal(esNo(no), true, String(no));
  for (const otro of ["", null, "sí", true]) assert.equal(esNo(otro), false, String(otro));
});

test("campos prohibidos de una partida: a cualquier profundidad, también dentro de listas", () => {
  assert.equal(campoProhibido({ partida: { economia: { monedas: 3 }, barrio: [{ casa: 1 }] } }), "");
  assert.equal(campoProhibido({ a: { b: [{ c: { Alias: "x" } }] } }), "Alias");
  assert.equal(campoProhibido({ jugadores: [{ id: 1 }, { nombre: "x" }] }), "nombre");
  assert.equal(campoProhibido({ nombres: ["a"], aliasDeTecla: 1, pinza: 2 }), "", "solo el nombre exacto del campo, no un trozo");
  let hondo = { fin: 1 };
  for (let i = 0; i < 60; i++) hondo = { dentro: hondo };
  assert.ok(campoProhibido(hondo), "una partida demasiado honda también se rechaza");
});

test("cada pestaña tiene sus columnas sin repetir, y cada error del protocolo tiene su frase", () => {
  assert.deepEqual(Object.keys(PESTANAS), ["Clases", "Alumnos", "Accesos", "Notas", "Destrezas", "Sesiones", "Evidencias", "Partidas", "Resumen", "Avisos"]);
  for (const [nombre, def] of Object.entries(PESTANAS)) {
    const todas = def.programa.concat(def.maestro);
    assert.equal(new Set(todas).size, todas.length, nombre);
    for (const prohibida of ["apellidos", "n_lista", "clave", "contraseña", "alias"]) assert.ok(!todas.includes(prohibida), `${nombre} no puede tener la columna ${prohibida}`);
    // El número de lista (decisión de Pablo del 30-11-2026) solo en «Alumnos», como las iniciales: es del maestro.
    if (nombre !== "Alumnos") assert.ok(!todas.includes("lista"), `${nombre} no puede tener la columna lista`);
    // «nombre» solo existe en Destrezas, y es el nombre de la destreza («Tabla del 7»), no el de un alumno.
    if (nombre !== "Destrezas") assert.ok(!todas.includes("nombre"), `${nombre} no puede tener la columna nombre`);
  }
  assert.equal(PESTANAS.Partidas.programa.at(-1), "datos", "los trozos de una partida siguen a la derecha de «datos»");
  assert.deepEqual(Object.keys(MENSAJES).sort(), ["aula", "bloqueado", "cerrado", "clave", "columnas", "despacio", "formato", "grande", "interno", "juego", "ocupado", "pase", "version"]);
});
