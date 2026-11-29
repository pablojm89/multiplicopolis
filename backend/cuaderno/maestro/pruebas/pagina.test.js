// LA PÁGINA DEL MAESTRO EN UN NAVEGADOR DE VERDAD (Playwright), de las dos maneras:
//   «pruebas»: index.html contra el servidor de pruebas del cuaderno.
//   «hoja»:    la página en una pieza, tal como la abre maestro.gs, contra cuaderno.gs + maestro.gs sobre las hojas
//              de mentira (ver ayudas.js).
// Todos los datos son inventados. No es Google: lo que pase aquí no demuestra nada del servicio real.
//
// Si Playwright no está instalado en el ordenador, estas pruebas se saltan (no es una dependencia del repositorio).
// Con CAPTURAS=1 se guardan además las capturas en maestro/capturas/.
import { describe, test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { MONTAJES_DE_PAGINA, abrirNavegador, buscarPlaywright, servirCarpeta, jugar, CARPETA_DE_CAPTURAS } from "./ayudas.js";

const HAY_PLAYWRIGHT = !!buscarPlaywright();
const CON_CAPTURAS = process.env.CAPTURAS === "1";
const PUERTA_INVENTADA = "https://script.google.com/macros/s/INVENTADA-PARA-PRUEBAS-x9Z/exec";
let navegador = null;

before(async () => { if (HAY_PLAYWRIGHT) navegador = await abrirNavegador(); });
after(async () => { if (navegador) await navegador.close(); });

// Abre la página del maestro sobre un cuaderno nuevo. Devuelve la página, el montaje y los errores que dé el navegador.
async function abrir(tipo, opciones = {}) {
  const montaje = await MONTAJES_DE_PAGINA[tipo]();
  const contexto = await navegador.newContext({ viewport: opciones.pantalla || { width: 1100, height: 700 }, permissions: ["clipboard-read", "clipboard-write"] });
  const pagina = await contexto.newPage();
  const errores = [], peticiones = [];
  pagina.on("pageerror", e => errores.push(e.message));
  pagina.on("console", m => { if (m.type() === "error") errores.push(m.text()); });
  pagina.on("request", r => peticiones.push(r.url()));
  if (montaje.alAbrir) await montaje.alAbrir(pagina);
  if (opciones.clase) montaje.clase = montaje.maestro("nuevaClase", { grupo: "5B", curso: 5, alumnos: opciones.clase, reserva: 0 });
  await pagina.goto(montaje.direccion);
  await pagina.waitForSelector(opciones.clase ? "#usuarios .usuario" : "#clase-nueva");
  const cerrar = async () => { await contexto.close(); await montaje.cerrar(); };
  return { pagina, montaje, errores, peticiones, cerrar };
}
async function captura(pagina, tipo, nombre, opciones = {}) {
  if (!CON_CAPTURAS || tipo !== "pruebas") return;
  mkdirSync(CARPETA_DE_CAPTURAS, { recursive: true });
  await pagina.screenshot({ path: CARPETA_DE_CAPTURAS + nombre + ".png", fullPage: true, ...opciones });
}
const tarjetasDeLaPagina = pagina => pagina.$$eval("#tarjetas .tarjeta", ts => ts.map(t => ({
  titulo: t.querySelector(".arriba span").textContent, usuario: t.querySelector(".t-usuario").textContent, clave: t.querySelector(".t-clave").textContent, pie: t.querySelector(".pie").textContent,
})));
const entrar = (montaje, tarjeta, extra = {}) => montaje.pedir({ v: 3, accion: "entrar", juego: "lalupa", aula: montaje.clase.aula, usuario: tarjeta.usuario, clave: tarjeta.clave, credencial: montaje.credencial(), ...extra });

for (const tipo of Object.keys(MONTAJES_DE_PAGINA)) {
  describe("página del maestro · " + tipo, { skip: HAY_PLAYWRIGHT ? false : "Playwright no está instalado en este ordenador" }, () => {
    test("dar de alta una clase desde el número de alumnos: tarjetas que funcionan, hoja del maestro y llave", async () => {
      const { pagina, montaje, errores, cerrar } = await abrir(tipo);
      try {
        // Sin clases, la página empieza en «Clases y tarjetas», con el formulario.
        assert.equal(await pagina.getAttribute("#pestana-clases", "aria-selected"), "true");
        await captura(pagina, tipo, "01-primera-vez");
        // No deja crear una clase a medias, y lo dice.
        await pagina.click("#crear-clase");
        assert.match(await pagina.textContent("#pega-de-clase"), /Escribe el grupo/);
        await pagina.fill("#grupo", "5b");
        await pagina.selectOption("#curso", "5");
        await pagina.fill("#alumnos", "60");
        await pagina.click("#crear-clase");
        assert.match(await pagina.textContent("#pega-de-clase"), /entre 1 y 40/);
        assert.equal(montaje.tabla("Clases").length, 0);
        // En toda la página no hay ninguna casilla para escribir un nombre.
        const casillas = await pagina.$$eval("input, select, textarea", cs => cs.map(c => c.id));
        assert.deepEqual(casillas.sort(), ["alumnos", "curso", "grupo", "reserva"]);

        await pagina.fill("#alumnos", "25");
        await pagina.click("#crear-clase");
        await pagina.waitForSelector("#vista-de-tarjetas");
        const tarjetas = await tarjetasDeLaPagina(pagina);
        // Veinticinco, dos de reserva y la de la pantalla.
        assert.equal(tarjetas.length, 28);
        assert.deepEqual(tarjetas.slice(0, 27).map(t => t.titulo), Array.from({ length: 27 }, (_, i) => "Tarjeta " + (i + 1)));
        assert.equal(tarjetas[27].titulo, "Pantalla de la clase");
        for (const t of tarjetas.slice(0, 27)) { assert.match(t.usuario, /^[a-z]+-\d\d$/); assert.match(t.clave, /^[a-z]+\d\d$/); }
        assert.equal(new Set(tarjetas.map(t => t.usuario)).size, 28);
        // El libro tiene la clase y los usuarios, pero ninguna contraseña legible.
        const [clase] = montaje.tabla("Clases");
        assert.match(clase.aula, /^5B-[a-z0-9]{4}$/);
        montaje.clase = { aula: clase.aula };
        assert.equal(montaje.tabla("Alumnos").length, 28);
        const libro = JSON.stringify(["Alumnos", "Accesos", "Clases"].map(n => montaje.tabla(n)));
        for (const t of tarjetas) assert.ok(!libro.includes(t.clave), "una contraseña ha quedado escrita en el libro");
        // Las tarjetas valen de verdad en la puerta: un alumno entra y otro no entra con la de su compañero.
        assert.equal((await entrar(montaje, tarjetas[4])).ok, true);
        assert.equal((await entrar(montaje, { usuario: tarjetas[4].usuario, clave: tarjetas[5].clave })).error, "clave");
        // El orden de las tarjetas no es el de las filas de la hoja.
        assert.notDeepEqual(tarjetas.slice(0, 27).map(t => t.usuario), montaje.tabla("Alumnos").slice(0, 27).map(f => f.usuario));

        // La hoja del maestro: todas las tarjetas, con una columna en blanco para escribir a mano.
        const filas = await pagina.$$eval("#copia-del-maestro tbody tr", fs => fs.map(f => [...f.children].map(c => c.textContent)));
        assert.equal(filas.length, 28);
        assert.deepEqual(filas[0], ["Tarjeta 1", tarjetas[0].usuario, tarjetas[0].clave, ""]);
        assert.match(await pagina.textContent("#copia-del-maestro"), /N\.º de lista o nombre \(a mano\)/);

        // Las letras de la puerta salen en cada tarjeta y cambian al corregir la dirección.
        await pagina.fill("#puerta-de-tarjetas", PUERTA_INVENTADA.replace("/exec", "/dev"));
        assert.match(await pagina.textContent("#dicho-puerta"), /termina en \/dev/);
        assert.ok(!(await tarjetasDeLaPagina(pagina))[0].pie.includes("Puerta"));
        await pagina.fill("#puerta-de-tarjetas", PUERTA_INVENTADA);
        assert.match((await tarjetasDeLaPagina(pagina))[0].pie, /Puerta: …x9Z$/);

        // «Copiar para la llave»: tarjeta, usuario y aula; la contraseña, solo si se marca la casilla.
        await pagina.click("#copiar-llave");
        await pagina.waitForFunction(() => /Copiado/.test(document.getElementById("dicho-llave").textContent));
        let copiado = (await pagina.evaluate(() => navigator.clipboard.readText())).split("\n");
        assert.equal(copiado.length, 27);
        assert.equal(copiado[0], ["1", tarjetas[0].usuario, clase.aula].join("\t"));
        await pagina.check("#con-clave");
        await pagina.click("#copiar-llave");
        await pagina.waitForFunction(() => /y contraseña/.test(document.getElementById("dicho-llave").textContent));
        copiado = (await pagina.evaluate(() => navigator.clipboard.readText())).split("\n");
        assert.equal(copiado[2], ["3", tarjetas[2].usuario, clase.aula, tarjetas[2].clave].join("\t"));
        await captura(pagina, tipo, "02-tarjetas-recien-creadas");

        // Los dos botones de imprimir mandan a la impresora cada uno lo suyo.
        await pagina.evaluate(() => { window.impresiones = []; window.print = () => window.impresiones.push(document.body.getAttribute("data-imprimir")); });
        await pagina.click("#imprimir-tarjetas");
        await pagina.click("#imprimir-maestro");
        assert.deepEqual(await pagina.evaluate(() => window.impresiones), ["tarjetas", "maestro"]);

        // Al imprimir: o las tarjetas o la hoja del maestro, y nada de la página alrededor.
        // La ventana se pone del ancho útil de un A4 (190 mm), que es lo que tendrá el papel.
        await pagina.emulateMedia({ media: "print" });
        await pagina.setViewportSize({ width: Math.round(190 * 96 / 25.4), height: Math.round(277 * 96 / 25.4) });
        await pagina.evaluate(() => document.body.setAttribute("data-imprimir", "tarjetas"));
        assert.equal(await pagina.isVisible("#tarjetas"), true);
        assert.equal(await pagina.isVisible("#copia-del-maestro"), false);
        assert.equal(await pagina.isVisible("#imprimir-tarjetas"), false);
        assert.equal(await pagina.isVisible(".cabecera"), false);
        // Diez tarjetas por hoja: cinco filas de dos, que caben en un A4 con sus márgenes (277 mm de alto útil).
        const medidas = await pagina.$$eval("#tarjetas .tarjeta", ts => ts.slice(0, 3).map(t => { const r = t.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), alto: r.height, ancho: r.width }; }));
        assert.equal(medidas[0].y, medidas[1].y, "las dos primeras tarjetas van en la misma fila");
        assert.ok(medidas[2].y > medidas[0].y, "la tercera baja a la fila siguiente");
        const mm = 96 / 25.4;
        assert.ok(medidas[0].alto * 5 <= 277 * mm && medidas[0].alto * 6 > 277 * mm, "caben cinco filas por hoja y no seis");
        assert.ok(medidas[0].ancho * 2 <= 190 * mm, "caben dos tarjetas a lo ancho");
        const pdf = await pagina.pdf({ format: "A4" });
        assert.equal((pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length, 3, "28 tarjetas son tres hojas");
        await captura(pagina, tipo, "03-tarjetas-para-imprimir");
        await pagina.evaluate(() => document.body.setAttribute("data-imprimir", "maestro"));
        assert.equal(await pagina.isVisible("#tarjetas"), false);
        assert.equal(await pagina.isVisible("#copia-del-maestro"), true);
        await captura(pagina, tipo, "04-hoja-del-maestro-para-imprimir");
        await pagina.emulateMedia({ media: "screen" });
        await pagina.setViewportSize({ width: 1100, height: 700 });

        // Sin la línea para escribir a mano, si no se quiere.
        assert.equal(await pagina.isVisible("#tarjetas .tarjeta .mano i"), true);
        await pagina.uncheck("#con-linea");
        assert.equal(await pagina.isVisible("#tarjetas .tarjeta .mano i"), false);

        // Cerrar pide confirmación; después, las contraseñas ya no están en la página ni guardadas en el navegador.
        await pagina.click("#cerrar-tarjetas");
        assert.equal(await pagina.isVisible("#tarjetas"), true);
        await pagina.click("#confirmar-cerrar-tarjetas");
        await pagina.waitForSelector("[data-clase]");
        const despues = await pagina.content();
        for (const t of tarjetas) assert.ok(!despues.includes(t.clave));
        assert.deepEqual(await pagina.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie]), [0, 0, ""]);
        assert.match(await pagina.textContent("[data-clase] h2"), /Clase 5B.*abierta.*curso 5 · 27 usuarios de alumno y el de la pantalla/);
        assert.match(await pagina.textContent("[data-clase]"), /Faltan las fechas de los trimestres/);
        await captura(pagina, tipo, "05-clases");
        if (montaje.faltas) assert.deepEqual(montaje.faltas(), []);
        assert.deepEqual(errores, []);
      } finally { await cerrar(); }
    });

    test("contraseña nueva en diez segundos: tres toques, la antigua deja de valer y se cierra su sesión", async () => {
      const { pagina, montaje, errores, cerrar } = await abrir(tipo, { clase: 25 });
      try {
        // Con clases, la página empieza en «Alumnos y contraseñas».
        assert.equal(await pagina.getAttribute("#pestana-alumnos", "aria-selected"), "true");
        assert.equal(await pagina.locator("#usuarios .usuario").count(), 26);
        const tarjeta = montaje.clase.tarjetas[6];
        const dentro = await entrar(montaje, tarjeta);
        assert.equal(dentro.ok, true);

        const empieza = Date.now();
        await pagina.click(`.usuario[data-usuario="${tarjeta.usuario}"]`);   // 1
        await pagina.click("#nueva-clave");                                   // 2
        assert.match(await pagina.textContent("#ficha"), /No lo hagas con la pizarra digital encendida/);
        await pagina.click("#confirmar-clave");                               // 3
        await pagina.waitForSelector("#la-clave");
        const tardado = Date.now() - empieza;
        const nueva = await pagina.textContent("#la-clave");
        assert.match(nueva, /^[a-z]+\d\d$/);
        assert.notEqual(nueva, tarjeta.clave);
        assert.ok(tardado < 10000, "ha tardado " + tardado + " ms");
        assert.match(await pagina.textContent("#clave-nueva"), /Solo se enseña esta vez/);
        await captura(pagina, tipo, "06-contrasena-nueva");

        assert.equal((await entrar(montaje, tarjeta)).error, "clave");
        assert.equal((await entrar(montaje, { usuario: tarjeta.usuario, clave: nueva })).ok, true);
        assert.equal((await montaje.pedir({ v: 3, accion: "guardar", juego: "lalupa", pase: dentro.pase, credencial: montaje.credencial(), items: [] })).error, "pase");
        // Solo cambia la de ese alumno.
        assert.equal((await entrar(montaje, montaje.clase.tarjetas[7])).ok, true);
        // Al darla por apuntada desaparece de la página.
        await pagina.click("#clave-apuntada");
        assert.ok(!(await pagina.content()).includes(nueva));
        assert.deepEqual(errores, []);
      } finally { await cerrar(); }
    });

    test("buscar un usuario y desbloquearlo", async () => {
      const { pagina, montaje, errores, cerrar } = await abrir(tipo, { clase: 6 });
      try {
        const tarjeta = montaje.clase.tarjetas[2];
        for (let i = 0; i < 5; i++) assert.equal((await entrar(montaje, { usuario: tarjeta.usuario, clave: "mala" + i })).error, i < 4 ? "clave" : "bloqueado");
        assert.equal((await entrar(montaje, tarjeta)).error, "bloqueado");
        // Se busca escribiendo el principio, con o sin el número.
        await pagina.fill("#buscar", tarjeta.usuario.slice(0, 3));
        const encontrados = await pagina.$$eval("#usuarios .usuario", us => us.map(u => u.dataset.usuario));
        assert.ok(encontrados.length < 7 && encontrados.includes(tarjeta.usuario));
        await pagina.fill("#buscar", tarjeta.usuario.replace("-", " "));
        assert.deepEqual(await pagina.$$eval("#usuarios .usuario", us => us.map(u => u.dataset.usuario)), [tarjeta.usuario]);
        await pagina.fill("#buscar", "zzz");
        assert.match(await pagina.textContent("#usuarios"), /Ningún usuario de esta clase empieza así/);
        await pagina.fill("#buscar", tarjeta.usuario);
        await pagina.click(`.usuario[data-usuario="${tarjeta.usuario}"]`);
        await pagina.click("#desbloquear");
        await pagina.waitForSelector("#dicho");
        assert.match(await pagina.textContent("#dicho"), /ya puede volver a intentarlo/);
        assert.equal((await entrar(montaje, tarjeta)).ok, true);
        // El bloqueo sale en los avisos de «Quién ha jugado».
        await pagina.click("#pestana-jugado");
        assert.match(await pagina.textContent("#avisos"), /Cinco contraseñas falladas desde el aula/);
        assert.deepEqual(errores, []);
      } finally { await cerrar(); }
    });

    test("quién ha jugado: hoy, esta semana, en el aula y en casa", async () => {
      const { pagina, montaje, errores, cerrar } = await abrir(tipo, { clase: 5 });
      try {
        const [a, b, c] = montaje.clase.tarjetas;
        assert.equal((await jugar(montaje, montaje.clase.aula, a, { minutos: 31 })).ok, true);
        assert.equal((await jugar(montaje, montaje.clase.aula, b, { enCasa: true, juego: "verbopolis", cola: "m3w8" })).ok, true);
        montaje.avanzar(3 * 86400000);
        assert.equal((await jugar(montaje, montaje.clase.aula, c, { minutos: 12, juego: "pabellon", cola: "q7t2" })).ok, true);
        await pagina.click("#actualizar");
        await pagina.click("#pestana-jugado");
        await pagina.waitForSelector("#tabla-de-juego");
        assert.match(await pagina.textContent("#cifra-hoy"), /^1 de 5/);
        assert.match(await pagina.textContent("#cifra-semana"), /^3 de 5/);
        assert.match(await pagina.textContent("#cifra-nunca"), /^2/);
        const fila = async usuario => pagina.$$eval(`#tabla-de-juego tr[data-usuario="${usuario}"] td`, tds => tds.map(td => td.textContent.trim()));
        assert.deepEqual((await fila(a.usuario)).slice(1), ["hace 3 días", "en el aula", "1", "31", "La Lupa"]);
        // De casa, solo el día: sin minutos.
        assert.deepEqual((await fila(b.usuario)).slice(1), ["hace 3 días", "en casa", "1", "", "Verbópolis"]);
        assert.deepEqual((await fila(c.usuario)).slice(1), ["hoy", "en el aula", "1", "12", "El Pabellón"]);
        assert.deepEqual((await fila(montaje.clase.tarjetas[3].usuario)).slice(1), ["todavía no", "", "", "", ""]);
        // Primero, quien no ha entrado nunca; la pantalla, al final.
        const orden = await pagina.$$eval("#tabla-de-juego tbody tr", fs => fs.map(f => f.dataset.usuario));
        assert.deepEqual(orden.slice(2), [a.usuario, b.usuario].sort().concat([c.usuario, montaje.clase.pantalla.usuario]));
        // En la tabla no hay ningún nombre: solo usuarios inventados.
        assert.match(await pagina.textContent("#tabla-de-juego"), /Usuario/);
        await captura(pagina, tipo, "07-quien-ha-jugado");
        assert.deepEqual(errores, []);
      } finally { await cerrar(); }
    });

    test("enlaces de una clase: el del aula lleva la credencial y el de familias no", async () => {
      const { pagina, montaje, errores, cerrar } = await abrir(tipo, { clase: 3 });
      try {
        await pagina.click("#pestana-clases");
        await pagina.click('[data-accion="enlaces"]');
        const aula = montaje.clase.aula;
        // La dirección del editor (/dev) no vale, y lo dice.
        await pagina.fill("#puerta-" + aula, PUERTA_INVENTADA.replace("/exec", "/dev"));
        await pagina.fill("#juego-" + aula, "https://ejemplo.github.io/la-lupa/");
        await pagina.click('[data-accion="sacar-enlaces"]');
        assert.match(await pagina.textContent('[data-pega="enlaces"]'), /termina en \/dev/);
        assert.equal(await pagina.locator("#enlaces").count(), 0);
        await pagina.fill("#puerta-" + aula, PUERTA_INVENTADA);
        await pagina.click('[data-accion="sacar-enlaces"]');
        await pagina.waitForSelector("#enlaces");
        const delAula = await pagina.inputValue("#enlace-aula"), paraFamilias = await pagina.inputValue("#enlace-familias");
        const comun = "https://ejemplo.github.io/la-lupa/#cuaderno=3&puerta=" + encodeURIComponent(PUERTA_INVENTADA) + "&aula=" + aula;
        assert.equal(paraFamilias, comun);
        assert.equal(delAula, comun + "&credencial=" + encodeURIComponent(montaje.credencial()));
        assert.match(await pagina.textContent("#enlaces"), /La puerta termina en …x9Z/);
        await captura(pagina, tipo, "08-enlaces-de-una-clase");
        assert.deepEqual(errores, []);
      } finally { await cerrar(); }
    });

    test("añadir alumnos, tarjetas nuevas para toda la clase y desbloquear la clase", async () => {
      const { pagina, montaje, errores, cerrar } = await abrir(tipo, { clase: 3 });
      try {
        await pagina.click("#pestana-clases");
        await pagina.click('[data-accion="anadir"]');
        await pagina.fill("#cuantos-" + montaje.clase.aula, "2");
        await pagina.click('[data-accion="crear-anadidos"]');
        await pagina.waitForSelector("#vista-de-tarjetas");
        const nuevas = await tarjetasDeLaPagina(pagina);
        assert.equal(nuevas.length, 2);
        assert.equal(montaje.tabla("Alumnos").length, 6);
        assert.equal((await entrar(montaje, nuevas[1])).ok, true);
        await pagina.click("#cerrar-tarjetas");
        await pagina.click("#confirmar-cerrar-tarjetas");

        await pagina.click('[data-accion="regenerar"]');
        assert.match(await pagina.textContent("[data-clase]"), /Las tarjetas anteriores dejarán de valer/);
        await pagina.click("#confirmar-regenerar");
        await pagina.waitForSelector("#vista-de-tarjetas");
        const todas = await tarjetasDeLaPagina(pagina);
        assert.equal(todas.length, 6);   // los cinco alumnos y la pantalla
        assert.equal((await entrar(montaje, montaje.clase.tarjetas[0])).error, "clave");
        const mia = todas.find(t => t.usuario === montaje.clase.tarjetas[0].usuario);
        assert.equal((await entrar(montaje, mia)).ok, true);
        await pagina.click("#cerrar-tarjetas");
        await pagina.click("#confirmar-cerrar-tarjetas");

        await pagina.click('[data-accion="desbloquear-clase"]');
        await pagina.waitForSelector("#aviso");
        assert.match(await pagina.textContent("#aviso"), /Desbloqueados los 6 usuarios de la clase 5B/);
        assert.deepEqual(errores, []);
      } finally { await cerrar(); }
    });

    test("copia de lo de un alumno y borrarlo", async () => {
      const { pagina, montaje, errores, cerrar } = await abrir(tipo, { clase: 4 });
      try {
        const tarjeta = montaje.clase.tarjetas[1];
        assert.equal((await jugar(montaje, montaje.clase.aula, tarjeta)).ok, true);
        await pagina.click(`.usuario[data-usuario="${tarjeta.usuario}"]`);
        await pagina.click("#copia");
        await pagina.waitForSelector("#dicho");
        assert.match(await pagina.textContent("#dicho"), new RegExp("«Copia " + tarjeta.usuario + "» con 3 filas"));
        // Borrar pide confirmación y, con «No», no pasa nada.
        await pagina.click("#borrar-alumno");
        assert.match(await pagina.textContent("#ficha"), /No se puede deshacer/);
        await pagina.click("#ficha .banda .boton:not(.peligro)");
        assert.ok(montaje.tabla("Alumnos").some(f => f.usuario === tarjeta.usuario));
        await pagina.click("#borrar-alumno");
        await pagina.click("#confirmar-borrar");
        await pagina.waitForSelector("#borrado");
        assert.match(await pagina.textContent("#borrado"), new RegExp("Borradas 3 filas de " + tarjeta.usuario));
        assert.match(await pagina.textContent("#borrado"), /Borra a mano la pestaña «Copia/);
        assert.match(await pagina.textContent("#borrado"), /Borra su fila de la llave/);
        for (const pestana of ["Alumnos", "Accesos", "Sesiones"]) assert.ok(!montaje.tabla(pestana).some(f => f.usuario === tarjeta.usuario), pestana);
        assert.equal(await pagina.locator(`.usuario[data-usuario="${tarjeta.usuario}"]`).count(), 0);
        assert.equal(await pagina.locator("#usuarios .usuario").count(), 4);
        assert.equal((await entrar(montaje, tarjeta)).error, "clave");
        assert.deepEqual(errores, []);
      } finally { await cerrar(); }
    });

    test("cerrar el curso cierra la puerta; se enseñan los pasos para borrarlo; se puede volver a abrir", async () => {
      const { pagina, montaje, errores, cerrar } = await abrir(tipo, { clase: 3 });
      try {
        await pagina.click("#pestana-fin");
        assert.equal(await pagina.textContent("#estado-del-curso"), "abierto");
        assert.equal(await pagina.locator("#pasos-de-borrado li").count(), 7);
        assert.match(await pagina.textContent("#pasos-de-borrado"), /Mover a la papelera.*Vaciar papelera.*Eliminar definitivamente/);
        // Hasta que no se escribe CERRAR, el botón no se puede pulsar.
        assert.equal(await pagina.isDisabled("#cerrar-curso"), true);
        await pagina.fill("#confirmar-cierre", "cerr");
        assert.equal(await pagina.isDisabled("#cerrar-curso"), true);
        assert.equal((await montaje.pedir({ v: 3, accion: "hola" })).abierto, true);
        await captura(pagina, tipo, "09-fin-de-curso");
        await pagina.fill("#confirmar-cierre", "cerrar");
        await pagina.click("#cerrar-curso");
        await pagina.waitForFunction(() => document.getElementById("estado-del-curso") && document.getElementById("estado-del-curso").textContent === "cerrado");
        assert.match(await pagina.textContent("#aviso"), /Curso cerrado/);
        assert.equal((await montaje.pedir({ v: 3, accion: "hola" })).abierto, false);
        assert.equal((await entrar(montaje, montaje.clase.tarjetas[0])).error, "cerrado");
        assert.match(await pagina.textContent("#pagina"), /El curso está cerrado: la puerta no admite entradas ni envíos/);
        await captura(pagina, tipo, "10-curso-cerrado");
        await pagina.click("#abrir-curso");
        await pagina.waitForFunction(() => document.getElementById("estado-del-curso").textContent === "abierto");
        assert.equal((await entrar(montaje, montaje.clase.tarjetas[0])).ok, true);

        // La emergencia: cerrar todas las sesiones echa a quien esté dentro, sin borrar nada.
        const dentro = await entrar(montaje, montaje.clase.tarjetas[1]);
        await pagina.click("#cerrar-sesiones");
        await pagina.click("#confirmar-sesiones");
        await pagina.waitForFunction(() => document.getElementById("aviso") && /han dejado de valer/.test(document.getElementById("aviso").textContent));
        assert.equal((await montaje.pedir({ v: 3, accion: "guardar", juego: "lalupa", pase: dentro.pase, credencial: montaje.credencial(), items: [] })).error, "pase");
        assert.equal(montaje.tabla("Alumnos").length, 4);
        assert.deepEqual(errores, []);
      } finally { await cerrar(); }
    });

    test("lo que venga del libro se pinta como texto, nunca como código de página", async () => {
      const { pagina, montaje, errores, cerrar } = await abrir(tipo, { clase: 2 });
      try {
        // Un alumno falla la contraseña cinco veces: deja un aviso. Después alguien escribe a mano, en esa fila de
        // la hoja, un texto con marcas de página.
        const t = montaje.clase.tarjetas[0];
        for (let i = 0; i < 5; i++) await entrar(montaje, { usuario: t.usuario, clave: "otra" + i });
        const trampa = '<img src=x onerror="window.colado=1"><b id="colado">hola</b>';
        montaje.teclearEnAvisos(trampa);
        await pagina.click("#actualizar");
        await pagina.click("#pestana-jugado");
        await pagina.waitForSelector("#avisos");
        assert.ok((await pagina.textContent("#avisos")).includes(trampa), "el texto se enseña tal cual");
        assert.equal(await pagina.locator("#colado").count(), 0);
        assert.equal(await pagina.evaluate(() => window.colado), undefined);
        assert.deepEqual(errores, []);
      } finally { await cerrar(); }
    });

    test("si el libro no contesta, la página lo dice y deja reintentar", async () => {
      const montaje = await MONTAJES_DE_PAGINA[tipo]();
      const contexto = await navegador.newContext();
      const pagina = await contexto.newPage();
      try {
        if (montaje.alAbrir) await montaje.alAbrir(pagina);
        // Se corta todo lo que no sea la propia página.
        let cortado = true;
        await pagina.route(/\/_pruebas\/|\/_gs/, ruta => (cortado ? ruta.abort() : ruta.continue()));
        await pagina.goto(montaje.direccion);
        await pagina.waitForSelector("#reintentar");
        assert.match(await pagina.textContent("#aviso"), tipo === "pruebas" ? /No hay conexión con el servidor de pruebas/ : /El libro no ha contestado/);
        cortado = false;
        await pagina.click("#reintentar");
        await pagina.waitForSelector("#clase-nueva");
        assert.equal(await pagina.locator("#aviso").count(), 0);
      } finally { await contexto.close(); await montaje.cerrar(); }
    });

    test("en un libro sin preparar, la página manda a «Cuaderno → Preparar»", { skip: tipo !== "hoja" ? "el servidor de pruebas se prepara solo al arrancar" : false }, async () => {
      const montaje = await MONTAJES_DE_PAGINA.hoja();
      const contexto = await navegador.newContext();
      const pagina = await contexto.newPage();
      try {
        await montaje.alAbrir(pagina);
        // Como un libro recién creado: sin secretos.
        montaje.m.doble.propiedades.clear();
        await pagina.goto(montaje.direccion);
        await pagina.waitForSelector("#sin-preparar");
        assert.match(await pagina.textContent("#sin-preparar"), /Cuaderno → Preparar/);
        assert.equal(await pagina.locator("#clase-nueva").count(), 0);
      } finally { await contexto.close(); await montaje.cerrar(); }
    });

    test("en un móvil la página no se sale de la pantalla", async () => {
      const { pagina, errores, cerrar } = await abrir(tipo, { clase: 25, pantalla: { width: 390, height: 780 } });
      try {
        for (const pestana of ["alumnos", "clases", "jugado", "fin"]) {
          await pagina.click("#pestana-" + pestana);
          const sobra = await pagina.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
          assert.ok(sobra <= 1, `la pestaña ${pestana} se sale ${sobra} px de ancho`);
        }
        await pagina.click("#pestana-alumnos");
        await captura(pagina, tipo, "11-en-un-movil");
        assert.deepEqual(errores, []);
      } finally { await cerrar(); }
    });
  });
}

describe("página del maestro · sin conexión", { skip: HAY_PLAYWRIGHT ? false : "Playwright no está instalado en este ordenador" }, () => {
  test("abierta fuera del libro explica cómo se entra y no llama a ningún sitio", async () => {
    const web = await servirCarpeta();
    const contexto = await navegador.newContext();
    const pagina = await contexto.newPage();
    const peticiones = [];
    pagina.on("request", r => peticiones.push(r.url()));
    try {
      for (const cola of ["", "?pruebas=https://sitio.example", "?pruebas=http://192.168.1.20:8787"]) {
        await pagina.goto(web.base + "/index.html" + cola);
        await pagina.waitForSelector("#sin-conexion");
        assert.match(await pagina.textContent("#sin-conexion"), /no tiene usuario ni contraseña, a propósito/);
        assert.match(await pagina.textContent("#sin-conexion"), /«Maestro» y después «Abrir la página del maestro»/);
        assert.equal(await pagina.locator("input, select, textarea").count(), 0);
      }
      assert.ok(peticiones.every(u => u.startsWith(web.base + "/")), "la página ha llamado fuera: " + peticiones.filter(u => !u.startsWith(web.base + "/")));
      if (CON_CAPTURAS) { mkdirSync(CARPETA_DE_CAPTURAS, { recursive: true }); await pagina.screenshot({ path: CARPETA_DE_CAPTURAS + "12-fuera-del-libro.png", fullPage: true }); }
    } finally { await contexto.close(); await web.cerrar(); }
  });
});
