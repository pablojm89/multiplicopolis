// Usuarios, contraseñas, bloqueos y sesiones (diseño, apartado 3). Por el núcleo y por el archivo .gs.
import test from "node:test";
import assert from "node:assert/strict";
import { montar, MONTAJES, nota } from "./montaje.js";
import { ANIMALES, PALABRAS } from "../nucleo/palabras.js";

const MINUTO = 60000;

for (const tipo of MONTAJES) {
  const prueba = (nombre, fn) => test(`[${tipo}] ${nombre}`, fn);
  // Falla n veces seguidas con contraseñas distintas. Devuelve la última respuesta.
  let serie = 0;
  const fallar = (m, n, extra = {}) => { let r; for (let i = 0; i < n; i++) r = m.entrar(1, { ...extra, clave: "mala" + (++serie) }); return r; };

  prueba("usuarios y contraseñas: generados, sin repetir y con la forma del diseño", () => {
    const m = montar(tipo);
    m.maestro("preparar", {});
    const usuarios = new Set();
    for (let c = 0; c < 4; c++) {
      const clase = m.maestro("nuevaClase", { grupo: "5" + "ABCD"[c], curso: 5, alumnos: 25 });
      assert.match(clase.aula, /^5[ABCD]-[a-z0-9]{8}$/, "el grupo y una cola de ocho letras al azar");
      assert.equal(clase.tarjetas.length, 27, "25 y dos de reserva");
      assert.equal(clase.numeradas, true);
      assert.deepEqual(clase.tarjetas.map(t => t.tarjeta), Array.from({ length: 27 }, (_, i) => i + 1));
      // Dentro de una clase no se repite el animal: con dos «Medusa» en la lista, un niño entra en el usuario del compañero.
      assert.equal(new Set(clase.tarjetas.map(t => t.usuario.split("-")[0])).size, 27, "animales repetidos en la clase");
      for (const t of clase.tarjetas) {
        const [animal, numero] = t.usuario.split("-");
        assert.ok(ANIMALES.includes(animal));
        assert.ok(Number(numero) >= 10 && Number(numero) <= 99);
        assert.ok(!usuarios.has(t.usuario), "usuario repetido en el libro: " + t.usuario);
        usuarios.add(t.usuario);
        assert.match(t.clave, /^[a-z]{4,8}\d\d$/);
        assert.ok(PALABRAS.includes(t.clave.slice(0, -2)));
      }
      assert.equal(clase.pantalla.usuario, "pantalla-5" + "abcd"[c]);
    }
    assert.equal(m.tabla("Alumnos").length, 4 * 28);
    assert.equal(m.tabla("Clases").length, 4);
  });

  prueba("en el buzón no hay ninguna contraseña legible, ni el número de tarjeta, ni el mismo orden", () => {
    const m = montar(tipo);
    const clase = m.conClase({ alumnos: 20 });
    const libro = JSON.stringify(["Clases", "Alumnos", "Accesos", "Avisos"].map(n => m.tabla(n)));
    for (const t of [...clase.tarjetas, clase.pantalla]) assert.ok(!libro.includes(t.clave), "se lee la contraseña de " + t.usuario);
    assert.ok(!libro.includes(m.secreto("ingrediente")) && !libro.includes(m.secreto("firma")) && !libro.includes(m.credencial()));
    for (const f of m.tabla("Accesos")) {
      assert.match(f.huella, /^v1\$[A-Za-z0-9]{12}\$[A-Za-z0-9_-]{43}$/);
      assert.equal(f.cambiada, "2027-01-12");
    }
    const sales = new Set(m.tabla("Accesos").map(f => f.huella.split("$")[1]));
    assert.equal(sales.size, 21, "una sal distinta para cada usuario");
    // Las filas de Alumnos no van en el orden de las tarjetas, y las de Accesos tampoco van como las de Alumnos.
    const porTarjeta = clase.tarjetas.map(t => t.usuario).join(), enAlumnos = m.tabla("Alumnos").filter(f => f.estado === "activo").map(f => f.usuario).join();
    const enAccesos = m.tabla("Accesos").map(f => f.usuario).filter(u => !u.startsWith("pantalla")).join();
    assert.notEqual(porTarjeta, enAlumnos);
    assert.notEqual(enAlumnos, enAccesos);
    assert.deepEqual(m.cabecera("Alumnos"), ["usuario", "iniciales", "lista", "aula", "curso", "estado", "figura", "alta", "desbloquear"]);
  });

  prueba("la contraseña de un usuario no abre a otro, y las mayúsculas cuentan", () => {
    const m = montar(tipo);
    const clase = m.conClase();
    assert.equal(m.entrar(1, { clave: clase.tarjetas[1].clave }).error, "clave");
    assert.equal(m.entrar(1, { clave: clase.tarjetas[0].clave.toUpperCase() }).error, "clave");
    assert.equal(m.entrar(1, { clave: clase.tarjetas[0].clave + " " }).error, "clave");
    assert.equal(m.entrar(1).ok, true);
  });

  prueba("bloqueo desde el aula: 1 minuto, 5 minutos, 15 minutos y cerrado hasta mañana", () => {
    const m = montar(tipo);
    m.conClase();
    assert.equal(fallar(m, 4).error, "clave");
    let r = fallar(m, 1);
    assert.equal(r.error, "bloqueado");
    assert.equal(r.espera, 60);
    assert.equal(r.mensaje, "Demasiados intentos. Pídele ayuda a tu maestro.");
    // Bloqueado, ni la contraseña buena entra.
    m.avanzar(30000);
    r = m.entrar(1);
    assert.equal(r.error, "bloqueado");
    assert.equal(r.espera, 30);
    m.avanzar(30000);
    assert.equal(m.entrar(1).ok, true, "pasado el minuto, entra");
    // Segunda, tercera y cuarta vez en el día.
    for (const esperada of [300, 900]) {
      r = fallar(m, 5);
      assert.equal(r.error, "bloqueado");
      assert.equal(r.espera, esperada);
      m.avanzar(esperada * 1000);
    }
    r = fallar(m, 5);
    assert.equal(r.error, "bloqueado");
    assert.equal(r.espera, 15 * 3600 - (1 + 5 + 15) * 60, "hasta la medianoche de España");
    const fila = m.tabla("Accesos").find(f => f.usuario === m.clase.tarjetas[0].usuario);
    assert.equal(fila.cerrado, "aula 2027-01-12");
    // Aunque la memoria rápida pierda los contadores, el cierre está apuntado en la hoja.
    m.perderMemoria();
    assert.equal(m.entrar(1).error, "bloqueado");
    // Desde casa no está cerrado: los bloqueos del aula y de fuera van aparte.
    assert.equal(m.entrar(1, { enCasa: true }).ok, true);
    // Al día siguiente vuelve a entrar.
    m.avanzar(16 * 3600 * 1000);
    assert.equal(m.entrar(1).ok, true);
    const avisos = m.filas("Avisos").filter(f => f.tipo === "bloqueo");
    assert.equal(avisos.length, 1);
    assert.equal(avisos[0].veces, 4);
    assert.equal(avisos[0].detalle, "Veinte contraseñas falladas desde el aula. Cerrado para el aula hasta mañana");
  });

  prueba("bloqueo desde fuera: 15 minutos, 1 hora y cerrado para fuera; el aula no se entera", () => {
    const m = montar(tipo);
    m.conClase();
    let r = fallar(m, 5, { enCasa: true });
    assert.deepEqual([r.error, r.espera], ["bloqueado", 900]);
    assert.equal(m.filas("Avisos")[0].detalle, "Cinco contraseñas falladas desde fuera del aula. 15 minutos de espera");
    assert.equal(m.entrar(1).ok, true, "desde fuera no se deja sin entrar a la clase");
    m.avanzar(15 * MINUTO);
    r = fallar(m, 5, { enCasa: true });
    assert.deepEqual([r.error, r.espera], ["bloqueado", 3600]);
    m.avanzar(60 * MINUTO);
    r = fallar(m, 5, { enCasa: true });
    assert.equal(r.error, "bloqueado");
    assert.equal(m.tabla("Accesos").find(f => f.usuario === m.clase.tarjetas[0].usuario).cerrado, "casa 2027-01-12");
    assert.equal(m.filas("Avisos")[0].detalle, "Quince contraseñas falladas desde fuera del aula. Cerrado para fuera hasta mañana");
    m.avanzar(3 * 60 * MINUTO);
    assert.equal(m.entrar(1, { enCasa: true }).error, "bloqueado");
    assert.equal(m.entrar(1).ok, true);
    assert.equal(m.entrar(2, { enCasa: true }).ok, true, "el bloqueo es por usuario: nunca se cierra la entrada a todos");
  });

  prueba("repetir la misma contraseña equivocada no cuenta como fallo nuevo", () => {
    const m = montar(tipo);
    m.conClase();
    for (let i = 0; i < 12; i++) assert.equal(m.entrar(1, { clave: "cometa74" }).error, "clave");
    assert.equal(m.entrar(1).ok, true);
    // Pero alternar dos contraseñas sí cuenta.
    let r;
    for (let i = 0; i < 5; i++) r = m.entrar(1, { clave: i % 2 ? "cometa74" : "cometa75" });
    assert.equal(r.error, "bloqueado");
  });

  prueba("acertar pone a cero los fallos seguidos", () => {
    const m = montar(tipo);
    m.conClase();
    for (let ronda = 0; ronda < 4; ronda++) {
      assert.equal(fallar(m, 4).error, "clave");
      assert.equal(m.entrar(1).ok, true);
    }
    assert.equal(m.tabla("Avisos").length, 0);
  });

  prueba("la casilla «desbloquear» abre antes, y el programa la desmarca", () => {
    const m = montar(tipo);
    m.conClase();
    for (let ronda = 0; ronda < 4; ronda++) { fallar(m, 5); m.avanzar(16 * MINUTO); }
    assert.equal(m.entrar(1).error, "bloqueado");
    const fila = m.tabla("Alumnos").findIndex(f => f.usuario === m.clase.tarjetas[0].usuario) + 1;
    m.teclear("Alumnos", fila, "desbloquear", true);
    assert.equal(m.entrar(1).ok, true, "entra sin esperar");
    assert.equal(m.tabla("Alumnos")[fila - 1].desbloquear, false);
    assert.equal(m.tabla("Accesos").find(f => f.usuario === m.clase.tarjetas[0].usuario).cerrado, "");
    // También vale la orden del menú para toda la clase, y la casilla escrita a mano como «Sí ».
    fallar(m, 5);
    assert.equal(m.entrar(1).error, "bloqueado");
    assert.equal(m.maestro("desbloquearClase", { aula: m.clase.aula }), 4);
    assert.equal(m.entrar(1).ok, true);
    fallar(m, 5);
    m.teclear("Alumnos", fila, "desbloquear", "Sí ");
    assert.equal(m.maestro("atenderCasillas", undefined), 1);
    assert.equal(m.entrar(1).ok, true);
    assert.equal(m.tabla("Alumnos")[fila - 1].desbloquear, false);
  });

  prueba("los bloqueos de hoy quedan apuntados en la hoja: parar seis horas no devuelve al primer escalón", () => {
    // La memoria rápida olvida a las seis horas sin tocarla. Quien pare justo antes del fallo que cerraría «hasta
    // mañana» y espere, no puede volver a empezar: en un día caben 15 contraseñas desde fuera, y ni una más.
    const m = montar(tipo, { ahora: Date.UTC(2026, 11, 2, 0, 30, 0) });   // la 1:30 de la madrugada, hora de España
    m.conClase();
    const usuario = m.clase.tarjetas[0].usuario, fin = Date.UTC(2026, 11, 2, 23, 0, 0);
    const acceso = () => m.tabla("Accesos").find(f => f.usuario === usuario);
    let reloj = Date.UTC(2026, 11, 2, 0, 30, 0), probadas = 0, r = null;
    const esperar = ms => { m.avanzar(ms); reloj += ms; };
    while (reloj < fin) {
      r = fallar(m, 1, { enCasa: true });
      if (r.error === "clave") { probadas++; continue; }
      assert.equal(r.error, "bloqueado");
      probadas++;
      if (acceso().cerrado) break;
      // Bloqueado: espera a que pase y, además, seis horas y un minuto para que la memoria rápida olvide.
      esperar(r.espera * 1000 + 6 * 3600000 + MINUTO);
    }
    assert.equal(probadas, 15, "quince contraseñas distintas, como dice el diseño");
    assert.equal(acceso().cerrado, "casa 2026-12-02");
    assert.match(acceso().bloqueos, /^casa 2026-12-02: 3 bloqueos, 0 fallos/);
    assert.equal(m.filas("Avisos").find(f => f.tipo === "bloqueo").detalle, "Quince contraseñas falladas desde fuera del aula. Cerrado para fuera hasta mañana");
    // Tampoco sirve parar a mitad de una tanda: los fallos sueltos también están en la hoja.
    const otro = montar(tipo, { ahora: Date.UTC(2026, 11, 2, 0, 30, 0) });
    otro.conClase();
    assert.equal(fallar(otro, 4, { enCasa: true }).error, "clave");
    assert.match(otro.tabla("Accesos").find(f => f.usuario === otro.clase.tarjetas[0].usuario).bloqueos, /^casa 2026-12-02: 0 bloqueos, 4 fallos$/);
    otro.avanzar(6 * 3600000 + MINUTO);
    assert.equal(fallar(otro, 1, { enCasa: true }).error, "bloqueado", "el quinto fallo bloquea aunque hayan pasado seis horas desde el cuarto");
  });

  prueba("si la memoria rápida pierde datos durante un bloqueo del aula, el bloqueo sigue: está en la hoja con su hora", () => {
    const m = montar(tipo);
    m.conClase();
    const celda = () => m.tabla("Accesos").find(f => f.usuario === m.clase.tarjetas[0].usuario).bloqueos;
    assert.deepEqual([fallar(m, 5).espera], [60]);
    m.avanzar(61000);
    const r = fallar(m, 5);
    assert.deepEqual([r.error, r.espera], ["bloqueado", 300]);
    assert.equal(celda(), "aula 2027-01-12: 2 bloqueos, 0 fallos, hasta 09:07");
    m.avanzar(2 * MINUTO);
    m.perderMemoria();
    assert.equal(m.entrar(1).error, "bloqueado", "ni con la contraseña buena");
    assert.equal(fallar(m, 1).error, "bloqueado");
    // Pasada la hora apuntada, entra; y el tercer bloqueo del día es el de quince minutos, no otra vez el de uno.
    m.avanzar(4 * MINUTO);
    assert.equal(m.entrar(1).ok, true);
    m.perderMemoria();
    assert.deepEqual([fallar(m, 5).espera], [900]);
    // Desbloquear lo borra todo, también de la hoja.
    m.maestro("desbloquear", { usuario: m.clase.tarjetas[0].usuario });
    assert.equal(celda(), "");
    assert.equal(m.entrar(1).ok, true);
  });

  prueba("de casa no se escribe nunca una hora: quedan los bloqueos del día, que son los que llevan al cierre", () => {
    const m = montar(tipo);
    m.conClase();
    const acceso = () => m.tabla("Accesos").find(f => f.usuario === m.clase.tarjetas[0].usuario);
    const r = fallar(m, 5, { enCasa: true });
    assert.deepEqual([r.error, r.espera], ["bloqueado", 900]);
    assert.equal(acceso().bloqueos, "casa 2027-01-12: 1 bloqueos, 0 fallos", "sin «hasta»: de casa no se guarda la hora");
    m.avanzar(5 * MINUTO);
    assert.equal(m.entrar(1, { enCasa: true }).error, "bloqueado", "la espera sigue, en la memoria rápida");
    // Si la memoria rápida olvida la espera, no se puede volver a empezar: el segundo bloqueo es el de una hora
    // y el tercero cierra hasta mañana. En un día caben 15 contraseñas desde fuera, se olvide lo que se olvide.
    m.perderMemoria();
    assert.deepEqual([fallar(m, 5, { enCasa: true }).espera], [3600]);
    m.perderMemoria();
    assert.equal(fallar(m, 5, { enCasa: true }).error, "bloqueado");
    assert.equal(acceso().cerrado, "casa 2027-01-12");
    assert.equal(acceso().bloqueos, "casa 2027-01-12: 3 bloqueos, 0 fallos");
    m.perderMemoria();
    assert.equal(m.entrar(1, { enCasa: true }).error, "bloqueado", "cerrado hasta mañana, con la contraseña buena y sin memoria");
    assert.ok(!/\d\d:\d\d/.test(JSON.stringify(m.filas("Accesos"))), "en «Accesos» no hay ninguna hora de casa");
  });

  prueba("lo de días pasados se quita de «Accesos»: al entrar bien y con «Actualizar resumen»", () => {
    const m = montar(tipo);
    m.conClase();
    const acceso = n => m.tabla("Accesos").find(f => f.usuario === m.clase.tarjetas[n - 1].usuario);
    for (let ronda = 0; ronda < 3; ronda++) { fallar(m, 5, { enCasa: true }); m.perderMemoria(); }
    for (let i = 0; i < 2; i++) m.entrar(2, { clave: "mala-" + i });
    assert.equal(acceso(1).cerrado, "casa 2027-01-12");
    assert.equal(acceso(2).bloqueos, "aula 2027-01-12: 0 bloqueos, 2 fallos");
    // Veinte días después, el primero entra bien desde el aula: sus celdas quedan limpias.
    m.avanzar(20 * 24 * 60 * MINUTO);
    assert.equal(m.entrar(1).ok, true);
    assert.deepEqual([acceso(1).cerrado, acceso(1).bloqueos], ["", ""]);
    // El segundo no ha vuelto a entrar: lo limpia «Actualizar resumen» (que además se ejecuta solo cada noche).
    assert.equal(acceso(2).bloqueos, "aula 2027-01-12: 0 bloqueos, 2 fallos");
    assert.equal(m.maestro("actualizarResumen", undefined).limpiados, 1);
    assert.equal(acceso(2).bloqueos, "");
  });

  prueba("una contraseña equivocada no se contesta nunca sin quedar apuntada en la hoja", () => {
    const m = montar(tipo);
    m.conClase();
    const acceso = () => m.tabla("Accesos").find(f => f.usuario === m.clase.tarjetas[0].usuario);
    // La hoja está ocupada (otro guardado tiene el turno): el fallo se cuenta, pero no se contesta «incorrecta».
    m.ocuparTurno();
    assert.equal(fallar(m, 1, { enCasa: true }).error, "ocupado");
    assert.equal(acceso().bloqueos, "");
    // Mientras ese fallo no esté escrito, no se comprueba ninguna otra contraseña de ese usuario: ni cien distintas
    // ni la buena reciben otra respuesta. Así no hay contraseñas probadas que la hoja no sepa.
    const respuestas = new Set();
    for (let i = 0; i < 100; i++) respuestas.add(fallar(m, 1, { enCasa: true }).error);
    respuestas.add(m.entrar(1, { enCasa: true }).error);
    assert.deepEqual([...respuestas], ["ocupado"]);
    // Aunque pasen seis horas y la memoria rápida lo olvide todo, como mucho se ha perdido ese único fallo.
    // Lo normal: la hoja queda libre y el siguiente intento lo apunta antes de mirar nada.
    m.liberarTurno();
    assert.equal(fallar(m, 1, { enCasa: true }).error, "clave");
    assert.equal(acceso().bloqueos, "casa 2027-01-12: 0 bloqueos, 2 fallos", "el que quedó pendiente y el de ahora");
    // Con el turno otra vez ocupado justo en el quinto fallo, el bloqueo tampoco se pierde.
    fallar(m, 2, { enCasa: true });
    m.ocuparTurno();
    assert.equal(fallar(m, 1, { enCasa: true }).error, "ocupado");
    m.perderMemoria();
    m.liberarTurno();
    // La memoria se ha perdido con un fallo sin apuntar: en la hoja quedan cuatro, y el siguiente es el quinto.
    assert.equal(acceso().bloqueos, "casa 2027-01-12: 0 bloqueos, 4 fallos");
    assert.equal(fallar(m, 1, { enCasa: true }).error, "bloqueado");
    assert.equal(acceso().bloqueos, "casa 2027-01-12: 1 bloqueos, 0 fallos");
    // El aula no se entera de lo de casa: desde allí entra con su contraseña.
    assert.equal(m.entrar(1).ok, true);
  });

  prueba("el saludo con credencial dice si es la del aula, para comprobar un enlace antes de fiarse de él", () => {
    const m = montar(tipo);
    m.conClase();
    assert.equal("aula" in m.pedir({ v: 3, accion: "hola" }), false, "sin credencial no se dice nada");
    assert.equal(m.pedir({ v: 3, accion: "hola", credencial: m.credencial() }).aula, true);
    assert.equal(m.pedir({ v: 3, accion: "hola", credencial: "inventada1234567890" }).aula, false);
    assert.equal(m.pedir({ v: 3, accion: "hola", credencial: "" }).aula, false);
  });

  prueba("la casilla «desbloquear» perdona una sola vez, aunque el programa no consiga desmarcarla", () => {
    const m = montar(tipo);
    m.conClase();
    const fila = m.tabla("Alumnos").findIndex(f => f.usuario === m.clase.tarjetas[0].usuario) + 1;
    fallar(m, 5);
    m.teclear("Alumnos", fila, "desbloquear", true);
    // La hoja está ocupada (otro guardado tiene el turno de escritura): la casilla no se puede desmarcar.
    m.ocuparTurno();
    const respuestas = [];
    for (let i = 0; i < 30; i++) respuestas.push(fallar(m, 1).error);
    assert.equal(m.tabla("Alumnos")[fila - 1].desbloquear, true, "la casilla sigue marcada");
    // Con la hoja ocupada ninguna contraseña equivocada se contesta: la primera se cuenta y las demás ni se miran.
    assert.deepEqual([...new Set(respuestas)], ["ocupado"], "treinta contraseñas distintas no pasan gratis");
    // Cuando la hoja queda libre, la casilla se desmarca al siguiente intento, y solo ha perdonado una vez:
    // el fallo que se contó con la hoja ocupada sigue contando.
    m.liberarTurno();
    m.avanzar(2 * MINUTO);
    assert.equal(fallar(m, 1).error, "clave");
    assert.equal(m.tabla("Alumnos")[fila - 1].desbloquear, false);
    assert.equal(m.tabla("Accesos").find(f => f.usuario === m.clase.tarjetas[0].usuario).bloqueos, "aula 2027-01-12: 0 bloqueos, 2 fallos");
    assert.equal(m.entrar(1).ok, true);
  });

  prueba("códigos de clase: quien prueba muchos que no existen queda apuntado en «Avisos»", () => {
    const m = montar(tipo);
    m.conClase();
    for (let i = 0; i < 200; i++) assert.equal(m.pedir({ v: 3, accion: "lista", aula: "5B-" + String(10000000 + i) }).error, "aula");
    const aviso = m.filas("Avisos").find(f => f.tipo === "clases");
    assert.ok(aviso, "a los doscientos códigos que no existen en una hora, se avisa");
    assert.match(aviso.detalle, /200 códigos de clase que no existen/);
    assert.equal(m.pedir({ v: 3, accion: "lista", aula: m.clase.aula }).ok, true, "la clase de verdad sigue contestando");
    // Las clases creadas antes, con una cola de cuatro letras, siguen valiendo.
    m.teclear("Clases", 1, "aula", "5B-k7m2");
    m.perderMemoria();
    assert.equal(m.pedir({ v: 3, accion: "lista", aula: "5B-k7m2" }).ok, true);
  });

  prueba("«Nueva contraseña» echa al instante a quien estuviera dentro con la antigua, y solo a él", () => {
    const m = montar(tipo);
    const clase = m.conClase();
    const a = m.entrar(1), b = m.entrar(2);
    const nueva = m.maestro("nuevaClave", { usuario: clase.tarjetas[0].usuario });
    assert.match(nueva.clave, /^[a-z]{4,8}\d\d$/);
    assert.equal(m.guardar(a.pase, [nota()]).error, "pase");
    assert.equal(m.guardar(a.resguardo, [nota()], { resguardo: true }).error, "pase");
    assert.equal(m.guardar(b.pase, [nota()]).ok, true, "los demás siguen dentro");
    assert.equal(m.entrar(1).error, "clave", "la antigua ya no vale");
    const dentro = m.entrar(1, { clave: nueva.clave });
    assert.equal(dentro.ok, true);
    m.avanzar(21000);
    assert.equal(m.guardar(dentro.pase, [nota()]).ok, true);
    assert.ok(!JSON.stringify(m.tabla("Accesos")).includes(nueva.clave));
    assert.throws(() => m.maestro("nuevaClave", { usuario: "dragon-99" }), /no está en la pestaña Alumnos/);
  });

  prueba("«Volver a generar las tarjetas» da contraseñas nuevas a toda la clase", () => {
    const m = montar(tipo);
    const clase = m.conClase();
    const antes = m.entrar(1);
    const nuevas = m.maestro("regenerarTarjetas", { aula: clase.aula });
    assert.deepEqual(nuevas.tarjetas.map(t => t.usuario).sort(), clase.tarjetas.map(t => t.usuario).sort());
    assert.equal(nuevas.pantalla.usuario, clase.pantalla.usuario);
    // Los usuarios no cambian, solo las contraseñas. El número de tarjeta no está guardado en el libro, así que las
    // tarjetas nuevas NO se numeran (la «Tarjeta 1» de antes sería ahora otro niño): van por orden de usuario.
    assert.equal(nuevas.numeradas, false);
    assert.equal(nuevas.soloClaves, true);
    assert.deepEqual(nuevas.tarjetas.map(t => t.tarjeta), [0, 0, 0], "ninguna tarjeta nueva lleva número");
    assert.deepEqual(nuevas.tarjetas.map(t => t.usuario), nuevas.tarjetas.map(t => t.usuario).slice().sort(), "por orden de usuario");
    for (const t of nuevas.tarjetas) assert.notEqual(t.clave, clase.tarjetas.find(x => x.usuario === t.usuario).clave);
    assert.equal(m.guardar(antes.pase, [nota()]).error, "pase");
    assert.equal(m.entrar(1).error, "clave");
    for (const t of [...nuevas.tarjetas, nuevas.pantalla]) assert.equal(m.entrar(1, { tarjeta: t }).ok, true);
    assert.equal(m.tabla("Accesos").length, 4, "no se duplican filas");
  });

  prueba("«Cerrar todas las sesiones» anula todos los pases y resguardos repartidos", () => {
    const m = montar(tipo);
    m.conClase();
    const a = m.entrar(1), b = m.entrar(2);
    m.maestro("cerrarSesiones", undefined);
    assert.equal(m.guardar(a.pase, [nota()]).error, "pase");
    assert.equal(m.guardar(b.resguardo, [nota()], { resguardo: true }).error, "pase");
    assert.equal(m.guardar(m.entrar(1).pase, [nota()]).ok, true, "con la contraseña se vuelve a entrar");
  });

  prueba("«Credencial de aula nueva»: los dispositivos con la antigua pasan a contar como «casa»", () => {
    const m = montar(tipo);
    m.conClase();
    const antigua = m.credencial();
    m.maestro("credencialNueva", undefined);
    assert.notEqual(m.credencial(), antigua);
    const r = m.pedir({ v: 3, accion: "entrar", juego: "lalupa", aula: m.clase.aula, usuario: m.clase.tarjetas[0].usuario, clave: m.clase.tarjetas[0].clave, credencial: antigua });
    assert.equal(r.donde, "casa");
    assert.equal(m.entrar(1).donde, "aula");
  });

  prueba("un alumno dado de baja deja de poder guardar aunque su pase no haya caducado", () => {
    const m = montar(tipo);
    m.conClase();
    const a = m.entrar(1);
    const fila = m.tabla("Alumnos").findIndex(f => f.usuario === a.usuario) + 1;
    m.teclear("Alumnos", fila, "estado", "baja");
    m.perderMemoria();   // lo recordado dura unos minutos; aquí se fuerza
    assert.equal(m.guardar(a.pase, [nota()]).error, "pase");
    assert.equal(m.tabla("Notas").length, 0);
  });

  prueba("lo recordado en la memoria rápida caduca solo a los cinco minutos", () => {
    const m = montar(tipo);
    m.conClase();
    const a = m.entrar(1);
    const fila = m.tabla("Alumnos").findIndex(f => f.usuario === a.usuario) + 1;
    m.teclear("Alumnos", fila, "estado", "baja");
    assert.equal(m.guardar(a.pase, [nota("r-todavia")]).ok, true, "durante unos minutos vale lo recordado");
    m.avanzar(5 * MINUTO + 1000);
    assert.equal(m.guardar(a.pase, [nota("r-ya-no")]).error, "pase");
  });

  prueba("añadir alumnos a una clase ya creada", () => {
    const m = montar(tipo);
    const clase = m.conClase();
    const r = m.maestro("anadirAlumnos", { aula: clase.aula, cuantos: 2 });
    assert.equal(r.tarjetas.length, 2);
    assert.equal(r.pantalla, null);
    // Las tarjetas añadidas no vuelven a empezar en «Tarjeta 1»: van sin número, por orden de usuario, y con
    // animales que no estaban ya en la clase.
    assert.equal(r.numeradas, false);
    assert.deepEqual(r.tarjetas.map(t => t.tarjeta), [0, 0]);
    assert.deepEqual(r.tarjetas.map(t => t.usuario), r.tarjetas.map(t => t.usuario).slice().sort());
    const animales = [...clase.tarjetas, ...r.tarjetas].map(t => t.usuario.split("-")[0]);
    assert.equal(new Set(animales).size, animales.length);
    assert.equal(m.entrar(1, { tarjeta: r.tarjetas[1] }).ok, true);
    assert.equal(m.pedir({ v: 3, accion: "lista", aula: clase.aula }).usuarios.length, 6);
    assert.throws(() => m.maestro("anadirAlumnos", { aula: "9Z-aaaa", cuantos: 2 }), /No hay ninguna clase/);
  });

  prueba("una clase repetida, o un grupo que no casa con el curso, no se crea sin que el maestro lo confirme", () => {
    const m = montar(tipo);
    const clase = m.conClase();
    assert.deepEqual(m.maestro("avisosDeClaseNueva", { grupo: "6A", curso: 6 }), []);
    const repetida = m.maestro("avisosDeClaseNueva", { grupo: "5b", curso: 5 });
    assert.equal(repetida.length, 1);
    assert.match(repetida[0], new RegExp("Ya existe la clase 5B \\(código " + clase.aula + "\\).*Tarjetas nuevas para toda la clase"));
    assert.throws(() => m.maestro("nuevaClase", { grupo: "5B", curso: 5, alumnos: 3 }), /Ya existe la clase 5B/);
    assert.match(m.maestro("avisosDeClaseNueva", { grupo: "6A", curso: 5 })[0], /empieza por 6 y has elegido el curso 5/);
    assert.throws(() => m.maestro("nuevaClase", { grupo: "6A", curso: 5, alumnos: 3 }), /El curso decide qué criterios/);
    assert.equal(m.tabla("Clases").length, 1, "no se ha creado nada");
    // Con su confirmación, sí.
    assert.equal(m.maestro("nuevaClase", { grupo: "5B", curso: 5, alumnos: 2, reserva: 0, confirmada: true }).grupo, "5B");
    assert.equal(m.tabla("Clases").length, 2);
  });

  prueba("«Quitar esta clase»: si nadie ha jugado se borra entera; si alguien ha jugado, se archiva y sus notas se quedan", () => {
    const m = montar(tipo);
    const clase = m.conClase();
    const sobra = m.maestro("nuevaClase", { grupo: "5B", curso: 5, alumnos: 2, reserva: 0, confirmada: true });
    assert.equal(m.tabla("Alumnos").length, 4 + 3);
    // La que sobra, sin nadie que haya jugado: fuera, con sus usuarios y sus huellas.
    assert.deepEqual(m.maestro("quitarClase", { aula: sobra.aula }), { aula: sobra.aula, borrada: true, archivada: false, usuarios: 3 });
    assert.deepEqual(m.tabla("Clases").map(f => f.aula), [clase.aula]);
    assert.equal(m.tabla("Alumnos").length, 4);
    assert.equal(m.tabla("Accesos").length, 4);
    assert.equal(m.pedir({ v: 3, accion: "lista", aula: sobra.aula }).error, "aula");
    // La buena, donde ya se ha jugado: no se borra nada, se archiva.
    const a = m.entrar(1);
    m.avanzar(21000);
    assert.equal(m.guardar(a.pase, [nota()]).ok, true);
    const r = m.maestro("quitarClase", { aula: clase.aula });
    assert.deepEqual([r.borrada, r.archivada, r.conFilas], [false, true, ["Notas"]]);
    assert.equal(m.tabla("Clases")[0].estado, "cerrada");
    assert.equal(m.tabla("Notas").length, 1);
    assert.equal(m.entrar(1).error, "aula", "una clase archivada no admite entradas, y se nota al momento");
    m.avanzar(21000);
    assert.equal(m.guardar(a.pase, [nota("r-otra")]).error, "aula");
    // Y se puede volver a abrir.
    assert.equal(m.maestro("quitarClase", { aula: clase.aula, abrir: true }).abierta, true);
    assert.equal(m.entrar(1).ok, true);
    assert.throws(() => m.maestro("quitarClase", { aula: "9Z-aaaa" }), /No hay ninguna clase/);
  });

  prueba("lo que el maestro escribe a mano en «Alumnos» o «Clases» vale al momento, si el programa se entera de la edición", () => {
    const m = montar(tipo);
    m.conClase();
    const a = m.entrar(1), b = m.entrar(2);
    const fila = m.tabla("Alumnos").findIndex(f => f.usuario === a.usuario) + 1;
    m.avanzar(21000);
    assert.equal(m.guardar(a.pase, [nota("r-antes")]).ok, true);
    // El maestro escribe «baja». En Google, el aviso de la edición (onEdit) da por viejo todo lo recordado.
    m.teclear("Alumnos", fila, "estado", "baja");
    if (tipo === "gs") m.gs.llamar("onEdit", { range: { getSheet: () => ({ getName: () => "Alumnos" }) } });
    else m.maestro("olvidarRecuerdos", undefined);
    m.avanzar(21000);
    assert.equal(m.guardar(a.pase, [nota("r-despues")]).error, "pase", "veintiún segundos después ya no puede guardar");
    assert.equal(m.guardar(b.pase, [nota("r-de-otra")]).ok, true, "los demás siguen igual");
    // Lo mismo con una clase que el maestro cierra a mano.
    m.teclear("Clases", 1, "estado", "cerrada");
    if (tipo === "gs") m.gs.llamar("onEdit", { range: { getSheet: () => ({ getName: () => "Clases" }) } });
    else m.maestro("olvidarRecuerdos", undefined);
    m.avanzar(21000);
    assert.equal(m.guardar(b.pase, [nota("r-cerrada")]).error, "aula");
    assert.equal(m.tabla("Notas").length, 2);
  });

  prueba("los datos de una clase nueva se comprueban", () => {
    const m = montar(tipo);
    m.maestro("preparar", {});
    assert.throws(() => m.maestro("nuevaClase", { grupo: "", curso: 5, alumnos: 3 }), /grupo/);
    assert.throws(() => m.maestro("nuevaClase", { grupo: "5B", curso: 7, alumnos: 3 }), /curso/);
    assert.throws(() => m.maestro("nuevaClase", { grupo: "5B", curso: 5, alumnos: 0 }), /entre 1 y 40/);
    assert.throws(() => m.maestro("nuevaClase", { grupo: "5B", curso: 5, alumnos: 41 }), /entre 1 y 40/);
    assert.equal(m.maestro("nuevaClase", { grupo: "5.º b", curso: "5", alumnos: 1 }).grupo, "5B");
    assert.equal(m.tabla("Clases").length, 1);
  });
}
