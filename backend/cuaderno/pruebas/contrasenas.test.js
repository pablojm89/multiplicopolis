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
      assert.match(clase.aula, /^5[ABCD]-[a-z0-9]{4}$/);
      assert.equal(clase.tarjetas.length, 27, "25 y dos de reserva");
      assert.deepEqual(clase.tarjetas.map(t => t.tarjeta), Array.from({ length: 27 }, (_, i) => i + 1));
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
    assert.deepEqual(m.cabecera("Alumnos"), ["usuario", "aula", "curso", "estado", "figura", "alta", "desbloquear"]);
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
    assert.equal(m.entrar(1, { tarjeta: r.tarjetas[1] }).ok, true);
    assert.equal(m.pedir({ v: 3, accion: "lista", aula: clase.aula }).usuarios.length, 6);
    assert.throws(() => m.maestro("anadirAlumnos", { aula: "9Z-aaaa", cuantos: 2 }), /No hay ninguna clase/);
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
