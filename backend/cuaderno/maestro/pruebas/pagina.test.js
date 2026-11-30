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
import { pathToFileURL } from "node:url";
import { MONTAJES_DE_PAGINA, abrirNavegador, buscarPlaywright, servirCarpeta, jugar, CARPETA, CARPETA_DE_CAPTURAS } from "./ayudas.js";

const HAY_PLAYWRIGHT = !!buscarPlaywright();
const CON_CAPTURAS = process.env.CAPTURAS === "1";
const PUERTA_INVENTADA = "https://script.google.com/macros/s/INVENTADA-PARA-PRUEBAS-x9Z/exec";
let navegador = null;

before(async () => { if (HAY_PLAYWRIGHT) navegador = await abrirNavegador(); });
after(async () => { if (navegador) await navegador.close(); });

// Abre la página del maestro sobre un cuaderno nuevo. Devuelve la página, el montaje y los errores que dé el navegador.
async function abrir(tipo, opciones = {}) {
  const montaje = await MONTAJES_DE_PAGINA[tipo](opciones.montaje || {});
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
        await pagina.fill("#alta-grupo", "5b");
        await pagina.selectOption("#alta-curso", "5");
        await pagina.fill("#alta-alumnos", "60");
        await pagina.click("#crear-clase");
        assert.match(await pagina.textContent("#pega-de-clase"), /entre 1 y 40/);
        assert.equal(montaje.tabla("Clases").length, 0);
        // En toda la página no hay ninguna casilla para escribir un nombre.
        const casillas = await pagina.$$eval("input, select, textarea", cs => cs.map(c => c.id));
        assert.deepEqual(casillas.sort(), ["alta-alumnos", "alta-curso", "alta-grupo", "alta-lista", "alta-reserva"]);

        await pagina.fill("#alta-alumnos", "25");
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
        assert.match(clase.aula, /^5B-[a-z0-9]{8}$/);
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
        assert.match(await pagina.textContent("#pie-de-la-hoja"), /^La tarjeta 1 es para el número 1 de lista/, "al crear la clase, y solo entonces, las tarjetas van numeradas");
        // Debajo, los mismos usuarios por orden alfabético con su número de tarjeta: para buscar en el papel a quien se ve en la página.
        const indice = await pagina.$$eval("#indice-por-usuario li", ls => ls.map(l => l.textContent));
        assert.equal(indice.length, 27);
        assert.deepEqual(indice.map(l => l.split(" → ")[0]), tarjetas.slice(0, 27).map(t => t.usuario).sort());
        assert.ok(indice.includes(tarjetas[4].usuario + " → tarjeta 5"));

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
        // La hoja del maestro de una clase de 25 (27 tarjetas y la pantalla, con el índice por usuario) cabe en UNA hoja.
        const hojaDelMaestro = await pagina.pdf({ format: "A4" });
        assert.equal((hojaDelMaestro.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length, 1, "la hoja del maestro ocupa una sola hoja");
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
        // Las dos tarjetas de reserva no se cuentan como alumnos.
        assert.match(await pagina.textContent("[data-clase] h2"), /Clase 5B.*abierta.*curso 5 · 25 alumnos y 2 tarjetas de reserva sin estrenar y el usuario de la pantalla/);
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
        assert.deepEqual((await fila(a.usuario)).slice(1), ["hace 3 días", "en el aula", "", "1", "31", "La Lupa"]);
        // De casa, solo el día: sin minutos.
        assert.deepEqual((await fila(b.usuario)).slice(1), ["hace 3 días", "en casa", "", "1", "", "Verbópolis"]);
        // Quien ha guardado hoy desde el aula lleva la hora: al final de la clase se ve a quién le falta subir lo último.
        const deHoy = (await fila(c.usuario)).slice(1);
        assert.match(deHoy[2], /^a las \d\d:\d\d$/);
        assert.deepEqual([...deHoy.slice(0, 2), ...deHoy.slice(3)], ["hoy", "en el aula", "1", "12", "El Pabellón"]);
        assert.deepEqual((await fila(montaje.clase.tarjetas[3].usuario)).slice(1), ["todavía no", "", "", "", "", ""]);
        assert.match(await pagina.textContent("#ayuda-del-timbre"), /Al final de la clase[\s\S]*Todo guardado ✔ Ya puedes cerrar/);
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
        // Las tarjetas añadidas NO vuelven a empezar en «Tarjeta 1» (ya hay una Tarjeta 1 en la clase), y la hoja
        // del maestro no dice que la tarjeta 1 sea para el número 1 de lista.
        assert.deepEqual(nuevas.map(t => t.titulo), ["Tarjeta añadida", "Tarjeta añadida"]);
        assert.match(await pagina.textContent("#pie-de-la-hoja"), /Estas tarjetas no llevan número\. Apunta a mano de quién es cada una/);
        assert.ok(!(await pagina.textContent("#vista-de-tarjetas")).includes("número 1 de lista"));
        assert.match(await pagina.textContent("#aviso-sin-numero"), /Sin número/);
        assert.equal((await entrar(montaje, nuevas[1])).ok, true);
        await pagina.click("#cerrar-tarjetas");
        await pagina.click("#confirmar-cerrar-tarjetas");

        await pagina.click('[data-accion="regenerar"]');
        assert.match(await pagina.textContent("[data-clase]"), /Las tarjetas anteriores dejarán de valer/);
        // La pregunta lo dice antes de hacerlo: los usuarios no cambian y las tarjetas nuevas no llevan número.
        assert.match(await pagina.textContent("#pregunta-regenerar"), /Los usuarios no cambian[\s\S]*NO llevan número: se reparten por USUARIO, mirando tu llave/);
        await pagina.click("#confirmar-regenerar");
        await pagina.waitForSelector("#vista-de-tarjetas");
        const todas = await tarjetasDeLaPagina(pagina);
        assert.equal(todas.length, 6);   // los cinco alumnos y la pantalla
        // Ninguna tarjeta lleva número: la «Tarjeta 1» de antes sería ahora otro niño. Van por orden de usuario, y la
        // hoja del maestro manda repartir por usuario y no promete el orden de lista.
        assert.deepEqual(todas.slice(0, 5).map(t => t.titulo), Array(5).fill("Contraseña nueva"));
        assert.deepEqual(todas.slice(0, 5).map(t => t.usuario), [...montaje.clase.tarjetas, ...nuevas].map(t => t.usuario).sort());
        const hoja = await pagina.textContent("#copia-del-maestro");
        assert.ok(!hoja.includes("número 1 de lista"), "no se promete el orden de lista");
        assert.ok(!/Tarjeta \d/.test(await pagina.textContent("#hoja-de-tarjetas")), "ninguna tarjeta nueva lleva número");
        assert.match(await pagina.textContent("#pie-de-la-hoja"), /Los usuarios no cambian, solo las contraseñas\. Reparte por USUARIO mirando tu llave, no por número de tarjeta/);
        assert.match(await pagina.textContent("#aviso-sin-numero"), /Reparte por usuario, no por número/);
        assert.equal(await pagina.locator("#indice-por-usuario").count(), 0);
        const columnas = await pagina.$$eval("#copia-del-maestro thead th", ths => ths.map(t => t.textContent));
        assert.deepEqual(columnas, ["Usuario", "Contraseña", "N.º de lista o nombre (a mano)"]);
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

    test("una clase repetida se pregunta antes de crearla, se distingue por su código y la que sobra se puede quitar", async () => {
      const { pagina, montaje, errores, cerrar } = await abrir(tipo, { clase: 3 });
      try {
        const buena = montaje.clase.aula;
        await pagina.click("#pestana-clases");
        // Quien ha cerrado las tarjetas sin imprimir tiende a «crear la clase otra vez».
        await pagina.fill("#alta-grupo", "5B");
        await pagina.selectOption("#alta-curso", "5");
        await pagina.fill("#alta-alumnos", "3");
        await pagina.click("#crear-clase");
        await pagina.waitForSelector("#avisos-de-clase");
        assert.match(await pagina.textContent("#avisos-de-clase"), /Ya existe la clase 5B \(código .*Tarjetas nuevas para toda la clase.*¿Quieres de verdad otra 5B\?/);
        assert.equal(montaje.tabla("Clases").length, 1, "todavía no se ha creado nada");
        await pagina.click("#no-crear-clase");
        assert.equal(await pagina.locator("#avisos-de-clase").count(), 0);
        // Un grupo que no casa con el curso también se pregunta.
        await pagina.fill("#alta-grupo", "6A");
        await pagina.click("#crear-clase");
        assert.match(await pagina.textContent("#avisos-de-clase"), /El grupo 6A empieza por 6 y has elegido el curso 5/);
        await pagina.click("#no-crear-clase");
        // Si de verdad la quiere, se crea.
        await pagina.fill("#alta-grupo", "5B");
        await pagina.click("#crear-clase");
        await pagina.click("#confirmar-clase");
        await pagina.waitForSelector("#vista-de-tarjetas");
        await pagina.click("#cerrar-tarjetas");
        await pagina.click("#confirmar-cerrar-tarjetas");
        await pagina.waitForSelector("[data-clase]");
        assert.equal(montaje.tabla("Clases").length, 2);
        const sobra = montaje.tabla("Clases")[1].aula;
        // Los botones para elegir clase llevan el código: dos «5B» no se confunden.
        await pagina.click("#pestana-jugado");
        const botones = await pagina.$$eval(".clases-para-elegir button", bs => bs.map(b => b.textContent));
        assert.deepEqual(botones.sort(), ["5B " + buena.split("-")[1], "5B " + sobra.split("-")[1]].sort());
        // «Quitar esta clase»: nadie ha jugado en la que sobra, así que se borra entera.
        await pagina.click("#pestana-clases");
        await pagina.click(`[data-clase="${sobra}"] [data-accion="quitar"]`);
        assert.match(await pagina.textContent("#pregunta-quitar"), /Si nadie ha jugado en ella, la borro entera[\s\S]*Si alguien ha jugado, no borro nada: la archivo/);
        await pagina.click("#confirmar-quitar");
        await pagina.waitForSelector("#aviso");
        assert.match(await pagina.textContent("#aviso"), /borrada, con sus 6 usuarios/);
        assert.deepEqual(montaje.tabla("Clases").map(f => f.aula), [buena]);
        assert.equal(await pagina.locator("[data-clase]").count(), 1);
        // En la buena ya se ha jugado: no se borra, se archiva, y se puede volver a abrir.
        assert.equal((await jugar(montaje, buena, montaje.clase.tarjetas[0])).ok, true);
        await pagina.click(`[data-clase="${buena}"] [data-accion="quitar"]`);
        await pagina.click("#confirmar-quitar");
        await pagina.waitForFunction(() => /archivada/.test(document.querySelector("[data-clase] h2").textContent));
        assert.match(await pagina.textContent("#aviso"), /ya se había jugado: no he borrado nada\. Queda archivada/);
        assert.equal(montaje.tabla("Clases")[0].estado, "cerrada");
        assert.equal(montaje.tabla("Sesiones").length, 1);
        await pagina.click('[data-accion="reabrir-clase"]');
        await pagina.waitForFunction(() => /abierta/.test(document.querySelector("[data-clase] h2").textContent));
        assert.equal(montaje.tabla("Clases")[0].estado, "abierta");
        assert.deepEqual(errores, []);
      } finally { await cerrar(); }
    });

    test("la fecha de fin de curso se puede corregir desde la página, y una fecha pasada no se admite", async () => {
      const { pagina, montaje, errores, cerrar } = await abrir(tipo, { clase: 2 });
      try {
        await pagina.click("#pestana-fin");
        // Una fecha de hace tres años no se admite; una de dentro de seis meses, sí.
        const hoy = montaje.hoy(), enSeisMeses = new Date(Date.parse(hoy + "T12:00:00Z") + 180 * 86400000);
        const iso = enSeisMeses.toISOString().slice(0, 10), [anio, mes, dia] = iso.split("-");
        const leida = enSeisMeses.toLocaleDateString("es-ES", { day: "numeric", month: "long", timeZone: "UTC" });
        await pagina.fill("#fin-nuevo", dia + "/" + mes + "/" + (Number(anio) - 3));
        await pagina.click("#cambiar-fin");
        await pagina.waitForSelector("#aviso");
        assert.match(await pagina.textContent("#aviso"), /ya ha pasado/);
        await pagina.fill("#fin-nuevo", dia + "/" + mes + "/" + anio);
        await pagina.click("#cambiar-fin");
        await pagina.waitForFunction(texto => ((document.getElementById("aviso") || {}).textContent || "").includes(texto), "Fecha de fin de curso: " + leida);
        assert.equal((await montaje.pedir({ v: 3, accion: "hola" })).fin, iso);
        assert.ok((await pagina.textContent("#linea-del-libro")).includes("fin de curso el " + leida + " de " + anio));
        // La página dice para qué sirve la fecha de verdad: los dispositivos no borran nada por ella.
        assert.match(await pagina.textContent("#para-que-sirve-el-fin"), /Los dispositivos no borran nada por la fecha: solo borran lo suyo cuando tú cierras el curso/);
        // Una fecha a menos de un mes (mañana) se pregunta antes de guardarla; con «No» no cambia nada.
        const manana = new Date(Date.parse(hoy + "T12:00:00Z") + 86400000).toISOString().slice(0, 10), [a2, m2, d2] = manana.split("-");
        await pagina.fill("#fin-nuevo", d2 + "/" + m2 + "/" + a2);
        await pagina.click("#cambiar-fin");
        await pagina.waitForSelector("#pregunta-fin");
        assert.match(await pagina.textContent("#pregunta-fin"), /queda a menos de un mes.*¿Es de verdad esa\?/);
        assert.equal((await montaje.pedir({ v: 3, accion: "hola" })).fin, iso, "sin confirmar no cambia");
        await pagina.click("#no-cambiar-fin");
        assert.equal(await pagina.locator("#pregunta-fin").count(), 0);
        await pagina.click("#cambiar-fin");
        await pagina.waitForSelector("#confirmar-fin");
        await pagina.click("#confirmar-fin");
        await pagina.waitForFunction(() => ((document.getElementById("aviso") || {}).textContent || "").includes("Fecha de fin de curso"));
        assert.equal((await montaje.pedir({ v: 3, accion: "hola" })).fin, manana);
        assert.deepEqual(errores.filter(e => !/ya ha pasado|menos de un mes/.test(e)), []);
      } finally { await cerrar(); }
    });

    test("las fechas de los trimestres se ponen en la página, y «Actualizar resumen» llega hasta la nota resumida", async () => {
      const { pagina, montaje, errores, cerrar } = await abrir(tipo, { clase: 3 });
      try {
        const [a] = montaje.clase.tarjetas, hoy = montaje.hoy();
        // Un alumno juega: una nota con criterio y su sesión, por la puerta, como desde un juego.
        const dentro = await entrar(montaje, a);
        const guardado = await montaje.pedir({ v: 3, accion: "guardar", juego: "lalupa", pase: dentro.pase, credencial: montaje.credencial(), items: [
          { id: "r-ensayo-1", tipo: "nota", datos: { codigo: "LCL.5.5.1", aciertos: 7, intentos: 10, clase: "caso", titulo: "Ensayo" } },
          { id: hoy.replace(/-/g, "") + "-k3f9", tipo: "sesion", datos: { dia: hoy, minutos: 20, actividades: 1, respuestas: 10, aciertos: 7 } }] });
        assert.equal(guardado.recibidos, 2);
        await pagina.click("#pestana-clases");
        // Sin fechas, el resumen no sale y lo dice.
        await pagina.click("#actualizar-resumen");
        await pagina.waitForSelector("#dicho-del-resumen");
        assert.match(await pagina.textContent("#dicho-del-resumen"), /Resumen actualizado: 0 filas[\s\S]*No he podido calcular estas clases: .*faltan las fechas de los trimestres/);
        assert.equal(montaje.tabla("Resumen").length, 0);
        assert.match(await pagina.textContent("[data-aviso='fechas']"), /Faltan las fechas de los trimestres/);
        // Fechas cambiadas de sitio: el programa no las guarda y dice por qué.
        const dia = n => { const d = new Date(Date.parse(hoy + "T12:00:00Z") + n * 86400000).toISOString().slice(0, 10); return d.slice(8) + "/" + d.slice(5, 7) + "/" + d.slice(0, 4); };
        const aula = montaje.clase.aula;
        await pagina.fill("#t1-" + aula, dia(70));
        await pagina.fill("#t2-" + aula, dia(-20));
        await pagina.click("[data-accion='guardar-fechas']");
        await pagina.waitForSelector("#aviso");
        assert.match(await pagina.textContent("#aviso"), /tiene que acabar antes que el segundo/);
        assert.equal(montaje.tabla("Clases")[0].t1_hasta, "");
        // Bien puestas (el primer trimestre acabó hace veinte días): se guardan y la clase las enseña.
        await pagina.fill("#t1-" + aula, dia(-20));
        await pagina.fill("#t2-" + aula, dia(70));
        await pagina.click("[data-accion='guardar-fechas']");
        await pagina.waitForSelector("[data-fechas='bien']");
        assert.match(await pagina.textContent("[data-fechas='bien']"), /Primer trimestre hasta el \d+ de \w+; segundo, hasta el \d+ de \w+/);
        assert.match(String(montaje.tabla("Clases")[0].t1_hasta), /^\d{4}-\d{2}-\d{2}$/);
        // Ahora sí: el botón de la página llega hasta el Resumen y hasta «Para Séneca», sin tocar el menú de Google.
        await pagina.click("#actualizar-resumen");
        await pagina.waitForFunction(() => /Resumen actualizado: 1 fila /.test((document.getElementById("dicho-del-resumen") || {}).textContent || ""));
        assert.match(await pagina.textContent("#dicho-del-resumen"), /La pestaña «Para Séneca» tiene 3 filas/);
        const [fila] = montaje.tabla("Resumen");
        assert.deepEqual([fila.usuario, fila.codigo, fila.trimestre, fila.n_notas, fila.nota, fila.calificacion], [a.usuario, "LCL.5.5.1", 2, 1, 7, "NT"]);
        await captura(pagina, tipo, "14-fechas-y-resumen");
        // Las fechas se pueden corregir después.
        await pagina.click("[data-accion='cambiar-fechas']");
        assert.equal(await pagina.inputValue("#t1-" + aula), dia(-20));
        assert.deepEqual(errores.filter(e => !/tiene que acabar antes/.test(e)), []);
      } finally { await cerrar(); }
    });

    test("con las tarjetas a la vista, recargar o cerrar la página pregunta antes: las contraseñas solo existen ahí", async () => {
      const { pagina, errores, cerrar } = await abrir(tipo);
      try {
        // Sin tarjetas a la vista, salir no pregunta nada.
        assert.equal(await pagina.evaluate(() => { const ev = new Event("beforeunload", { cancelable: true }); window.dispatchEvent(ev); return ev.defaultPrevented; }), false);
        await pagina.fill("#alta-grupo", "4A");
        await pagina.selectOption("#alta-curso", "4");
        await pagina.fill("#alta-alumnos", "6");
        await pagina.click("#crear-clase");
        await pagina.waitForSelector("#tarjetas .tarjeta");
        assert.equal(await pagina.evaluate(() => { const ev = new Event("beforeunload", { cancelable: true }); window.dispatchEvent(ev); return ev.defaultPrevented; }), true, "el navegador avisa antes de salir");
        // En un navegador de verdad: al recargar sale el aviso del navegador, y si se cancela las tarjetas siguen ahí.
        pagina.once("dialog", d => d.dismiss());
        await pagina.reload().catch(() => {});
        assert.equal(await pagina.locator("#tarjetas .tarjeta").count(), 9, "seis, dos de reserva y la pantalla");
        // Cerradas por su botón, ya no hay nada que perder y no se pregunta.
        await pagina.click("#cerrar-tarjetas");
        await pagina.click("#confirmar-cerrar-tarjetas");
        await pagina.waitForSelector("[data-clase]");
        assert.equal(await pagina.evaluate(() => { const ev = new Event("beforeunload", { cancelable: true }); window.dispatchEvent(ev); return ev.defaultPrevented; }), false);
        assert.deepEqual(errores, []);
      } finally { await cerrar(); }
    });

    test("con dos clases, el código de la clase marcada se lee: blanco sobre azul", async () => {
      const { pagina, montaje, errores, cerrar } = await abrir(tipo, { clase: 2 });
      try {
        montaje.maestro("nuevaClase", { grupo: "5B", curso: 5, alumnos: 2, reserva: 0, confirmada: true });
        await pagina.click("#actualizar");
        await pagina.waitForSelector(".clases-para-elegir button[aria-pressed='true'] small");
        const colores = await pagina.$eval(".clases-para-elegir button[aria-pressed='true']", b => [getComputedStyle(b).backgroundColor, getComputedStyle(b.querySelector("small")).color]);
        const luz = c => { const [r, g, b] = c.match(/\d+/g).slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
        const [fondo, letra] = colores.map(luz), contraste = (Math.max(fondo, letra) + 0.05) / (Math.min(fondo, letra) + 0.05);
        assert.ok(contraste >= 4.5, "contraste del código en el botón marcado: " + contraste.toFixed(2) + " (" + colores.join(" sobre ") + ")");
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
        assert.match(await pagina.textContent("#borrado"), /Borra su fila de tu llave \(la hoja del maestro en papel, o la hoja de cálculo tuya/);
        assert.ok(!/Mi vista/.test(await pagina.textContent("#borrado")), "no se manda a un libro que no existe");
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

    test("iniciales: a un alumno en su ficha y a toda la clase de golpe; se ven en cada sitio y la puerta no las da", async () => {
      const { pagina, montaje, errores, cerrar } = await abrir(tipo, { clase: 4 });
      try {
        const [a, b, c, d] = montaje.clase.tarjetas;
        const inicialesEnElLibro = () => Object.fromEntries(montaje.tabla("Alumnos").map(f => [f.usuario, f.iniciales]));
        // En la ficha de un alumno.
        await pagina.click(`.usuario[data-usuario="${a.usuario}"]`);
        await pagina.fill("#iniciales-ficha", "Ana-2");
        await pagina.click("#guardar-iniciales");
        assert.match(await pagina.textContent("#pega-de-iniciales"), /no son unas iniciales/);
        assert.equal(inicialesEnElLibro()[a.usuario], "");
        await pagina.fill("#iniciales-ficha", "a.g.m.");
        await pagina.click("#guardar-iniciales");
        await pagina.waitForSelector("#dicho");
        assert.match(await pagina.textContent("#dicho"), /guardadas/);
        assert.equal(inicialesEnElLibro()[a.usuario], "A.G.M.");
        assert.equal(await pagina.textContent(`.usuario[data-usuario="${a.usuario}"] .iniciales`), "A.G.M.");
        assert.equal(await pagina.textContent("#iniciales-de-la-ficha"), "A.G.M.");

        // A toda la clase de golpe: la caja se abre con una línea por alumno, se ve qué cambia y se confirma.
        await pagina.click("#pestana-clases");
        await pagina.click('[data-accion="iniciales"]');
        const caja = `[data-panel="iniciales"] textarea`;
        const inicial = (await pagina.inputValue(caja)).split("\n");
        assert.deepEqual(inicial, [a, b, c, d].map(t => t.usuario).sort().map(u => u === a.usuario ? u + " A.G.M." : u));
        await pagina.fill(caja, [b.usuario + " l.f.", "N.R.\t" + c.usuario, "gato-99 X.Y.", "esto no se entiende", a.usuario + " A.G.M."].join("\n"));
        await pagina.click('[data-accion="ver-iniciales"]');
        await pagina.waitForSelector('[data-iniciales="vista"]');
        const filas = await pagina.$$eval('[data-iniciales="vista"] tbody tr', fs => fs.map(f => [...f.children].map(td => td.textContent)));
        assert.deepEqual(filas.sort(), [[b.usuario, "—", "L.F."], [c.usuario, "—", "N.R."]].sort());
        assert.equal((await pagina.$$('[data-iniciales="malas"] li')).length, 2);
        assert.match(await pagina.textContent('[data-iniciales="malas"]'), /gato-99 no es de esta clase[\s\S]*No encuentro ningún usuario/);
        assert.equal(inicialesEnElLibro()[b.usuario], "", "sin confirmar no se guarda nada");
        await captura(pagina, tipo, "15-poner-iniciales");
        await pagina.click('[data-accion="guardar-iniciales"]');
        await pagina.waitForSelector("#aviso");
        assert.match(await pagina.textContent("#aviso"), /2 alumnos con iniciales nuevas/);
        assert.deepEqual(inicialesEnElLibro(), { [a.usuario]: "A.G.M.", [b.usuario]: "L.F.", [c.usuario]: "N.R.", [d.usuario]: "", [montaje.clase.pantalla.usuario]: "" });

        // Buscar por iniciales.
        await pagina.click("#pestana-alumnos");
        // Con puntos, para que no case por casualidad con un usuario como «delfin-84» (la búsqueda mira también el usuario).
        await pagina.fill("#buscar", "L.F.");
        assert.deepEqual(await pagina.$$eval("#usuarios .usuario", us => us.map(u => u.dataset.usuario)), [b.usuario]);
        await pagina.fill("#buscar", "");

        // En «Quién ha jugado», al lado del usuario.
        assert.equal((await jugar(montaje, montaje.clase.aula, b)).ok, true);
        await pagina.click("#actualizar");
        await pagina.click("#pestana-jugado");
        await pagina.waitForSelector("#tabla-de-juego");
        assert.equal(await pagina.textContent(`#tabla-de-juego tr[data-usuario="${b.usuario}"] .iniciales`), "L.F.");
        assert.equal(await pagina.textContent(`#tabla-de-juego tr[data-usuario="${a.usuario}"] .iniciales`), "A.G.M.");
        await captura(pagina, tipo, "16-iniciales-en-quien-ha-jugado");

        // Tarjetas nuevas para toda la clase: las iniciales van en la línea «Es de:» y en la hoja del maestro.
        await pagina.click("#pestana-clases");
        await pagina.click('[data-accion="regenerar"]');
        await pagina.click("#confirmar-regenerar");
        await pagina.waitForSelector("#vista-de-tarjetas");
        const enTarjetas = await pagina.$$eval("#tarjetas .tarjeta", ts => ts.map(t => [t.querySelector(".t-usuario").textContent, (t.querySelector(".t-iniciales") || {}).textContent || ""]));
        assert.deepEqual(Object.fromEntries(enTarjetas), { [a.usuario]: "A.G.M.", [b.usuario]: "L.F.", [c.usuario]: "N.R.", [d.usuario]: "", [montaje.clase.pantalla.usuario]: "" });
        const columnas = await pagina.$$eval("#copia-del-maestro thead th", ths => ths.map(t => t.textContent));
        assert.deepEqual(columnas, ["Usuario", "Iniciales", "Contraseña", "N.º de lista o nombre (a mano)"]);
        const hoja = await pagina.$$eval("#copia-del-maestro tbody tr", fs => fs.map(f => [...f.children].map(td => td.textContent)));
        assert.deepEqual(hoja.find(f => f[0] === c.usuario).slice(0, 2), [c.usuario, "N.R."]);
        await pagina.click("#cerrar-tarjetas");
        await pagina.click("#confirmar-cerrar-tarjetas");

        // Quitarlas desde la ficha.
        await pagina.click("#pestana-alumnos");
        await pagina.click(`.usuario[data-usuario="${c.usuario}"]`);
        await pagina.click("#quitar-iniciales");
        await pagina.waitForSelector("#dicho");
        assert.equal(inicialesEnElLibro()[c.usuario], "");
        assert.equal(await pagina.locator(`.usuario[data-usuario="${c.usuario}"] .iniciales`).count(), 0);

        // La puerta no las da a nadie.
        const lista = await montaje.pedir({ v: 3, accion: "lista", aula: montaje.clase.aula, credencial: montaje.credencial() });
        assert.ok(lista.ok && !JSON.stringify(lista).includes("A.G.M."));
        assert.deepEqual(errores, []);
      } finally { await cerrar(); }
    });

    test("iniciales en un móvil: la ficha, la caja de la clase y «Quién ha jugado» caben en 390 px", async () => {
      const { pagina, montaje, errores, cerrar } = await abrir(tipo, { clase: 25, pantalla: { width: 390, height: 780 } });
      try {
        const t = montaje.clase.tarjetas;
        montaje.maestro("ponerIniciales", { aula: montaje.clase.aula, lista: t.slice(0, 25).map((x, i) => ({ usuario: x.usuario, iniciales: ["A.B.C.D.", "Ñ.Ü.", "M. P. R."][i % 3] })) });
        await pagina.click("#actualizar");
        await pagina.waitForSelector(".usuario .iniciales");
        const sobra = () => pagina.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        await pagina.click(`.usuario[data-usuario="${t[0].usuario}"]`);
        assert.ok(await sobra() <= 1, "la ficha con sus iniciales se sale");
        await captura(pagina, tipo, "17-iniciales-en-un-movil");
        await pagina.click("#pestana-clases");
        await pagina.click('[data-accion="iniciales"]');
        await pagina.fill(`[data-panel="iniciales"] textarea`, t[1].usuario + " Z.Z.\nalgo que no se entiende y es bastante largo para ver si se sale de la pantalla");
        await pagina.click('[data-accion="ver-iniciales"]');
        await pagina.waitForSelector('[data-iniciales="vista"]');
        assert.ok(await sobra() <= 1, "la caja de las iniciales se sale");
        await pagina.click("#pestana-jugado");
        assert.ok(await sobra() <= 1, "«Quién ha jugado» se sale");
        // Las tarjetas nuevas, con la hoja del maestro y su columna «Iniciales» debajo: la tabla se desliza en su caja.
        await pagina.click("#pestana-clases");
        await pagina.click('[data-accion="regenerar"]');
        await pagina.click("#confirmar-regenerar");
        await pagina.waitForSelector("#vista-de-tarjetas");
        assert.deepEqual((await pagina.$$eval("#copia-del-maestro thead th", ths => ths.map(x => x.textContent))).slice(0, 2), ["Usuario", "Iniciales"]);
        assert.ok(await sobra() <= 1, "la vista de las tarjetas se sale");
        await pagina.click("#cerrar-tarjetas");
        await pagina.click("#confirmar-cerrar-tarjetas");
        assert.deepEqual(errores, []);
      } finally { await cerrar(); }
    });

    test("iniciales escritas a mano en el libro que no son iniciales: no se enseñan ni se imprimen; la ficha avisa", async () => {
      const { pagina, montaje, errores, cerrar } = await abrir(tipo, { clase: 3 });
      try {
        const [a, b] = montaje.clase.tarjetas;
        const fila = usuario => montaje.tabla("Alumnos").findIndex(f => f.usuario === usuario) + 1;
        montaje.teclear("Alumnos", fila(a.usuario), "iniciales", "Ana Inventada Pérez");
        montaje.teclear("Alumnos", fila(b.usuario), "iniciales", "b.c.");
        await pagina.click("#actualizar");
        await pagina.waitForSelector(".usuario .iniciales");
        assert.ok(!(await pagina.textContent("body")).includes("Inventada"));
        assert.equal(await pagina.textContent(`.usuario[data-usuario="${b.usuario}"] .iniciales`), "B.C.");
        await pagina.click(`.usuario[data-usuario="${a.usuario}"]`);
        await pagina.waitForSelector("#iniciales-que-no-valen");
        assert.equal(await pagina.inputValue("#iniciales-ficha"), "");
        // En las tarjetas nuevas tampoco: «Es de:» va vacío.
        await pagina.click("#pestana-clases");
        await pagina.click('[data-accion="regenerar"]');
        await pagina.click("#confirmar-regenerar");
        await pagina.waitForSelector("#vista-de-tarjetas");
        assert.ok(!(await pagina.textContent("#vista-de-tarjetas")).includes("Inventada"));
        await pagina.click("#cerrar-tarjetas");
        await pagina.click("#confirmar-cerrar-tarjetas");
        // Desde la ficha se quita, y la casilla del libro queda vacía.
        await pagina.click("#pestana-alumnos");
        await pagina.click(`.usuario[data-usuario="${a.usuario}"]`);
        await pagina.click("#quitar-iniciales");
        await pagina.waitForSelector("#dicho");
        assert.equal(montaje.tabla("Alumnos").find(f => f.usuario === a.usuario).iniciales, "");
        assert.deepEqual(errores, []);
      } finally { await cerrar(); }
    });

    test("una sesión da de alta una clase desde la lista: rellena, ve la vista previa, confirma; usuarios, iniciales, número de lista, tarjetas en orden y «Para Séneca» por lista", async () => {
      // En el montaje «hoja», la página se abre como aplicación web (pestaña del navegador con «?pagina=maestro»).
      const { pagina, montaje, errores, cerrar } = await abrir(tipo, { pantalla: { width: 1280, height: 900 }, montaje: { comoAplicacion: true } });
      try {
        // Veinticuatro alumnos inventados, con dos iniciales repetidas (líneas 5 y 17) y una línea que no vale (la 10,
        // sin iniciales): esa no lleva número, y los de debajo siguen la cuenta. Como lo pegaría una sesión a partir
        // de la foto de una lista, con y sin número delante.
        const inventadas = ["A.B.C.", "D.E.F.", "G.H.I.", "J.K.L.", "M.N.O.", "P.Q.R.", "S.T.U.", "V.W.X.", "Y.Z.A.", "B.C.D.", "E.F.G.", "H.I.J.",
          "K.L.M.", "N.O.P.", "Q.R.S.", "M.N.O.", "W.X.Y.", "Z.A.B.", "C.D.E.", "F.G.H.", "I.J.K.", "L.M.N.", "O.P.Q.", "R.S.T."];
        const lineas = inventadas.map((x, i) => (i % 3 === 0 ? (i + 1) + ". " : i % 3 === 1 ? "" : (i + 1) + " ") + x.toLowerCase());
        lineas.splice(9, 0, "????");
        // Los nombres fijos que usa la sesión: id y data-sesion iguales.
        for (const id of ["alta-grupo", "alta-curso", "alta-lista", "alta-ver"]) assert.equal(await pagina.getAttribute("#" + id, "data-sesion"), id);
        await pagina.fill("#alta-grupo", "4a");
        await pagina.selectOption("#alta-curso", "4");
        await pagina.fill("#alta-lista", lineas.join("\n"));
        await pagina.click("#alta-ver");
        await pagina.waitForSelector("#alta-vista");
        // La vista previa: 24 alumnos numerados del 1 al 24, en el orden de la lista.
        assert.match(await pagina.textContent("#alta-vista h3"), /24 alumnos de la clase 4A \(4\.º\)/);
        const vista = await pagina.$$eval("#alta-vista tbody tr", fs => fs.map(f => [f.dataset.lista, f.children[1].textContent, f.children[2].textContent]));
        assert.deepEqual(vista.map(f => f[0]), Array.from({ length: 24 }, (_, i) => String(i + 1)));
        assert.deepEqual(vista.map(f => f[1]), inventadas);
        assert.deepEqual(vista.filter(f => /repetidas/.test(f[2])).map(f => f[0]), ["5", "16"]);
        assert.match(await pagina.textContent("#alta-repetidas"), /M\.N\.O\. \(líneas 5 y 17\)/);
        assert.match(await pagina.textContent("#alta-malas"), /1 línea no vale[\s\S]*Línea 10 \(«\?\?\?\?»\)/);
        // Los números escritos delante (1., 3, 4.…) casan con el puesto que le toca a cada uno: la línea mala sobraba.
        assert.equal(await pagina.locator("#alta-descuadres").count(), 0);
        assert.match(await pagina.textContent("#alta-vista"), /Además: 2 tarjetas de reserva \(sin iniciales ni número de lista\) y la tarjeta de la pantalla/);
        assert.equal(montaje.tabla("Clases").length, 0, "hasta confirmar no se crea nada");
        await captura(pagina, tipo, "18-alta-desde-la-lista");
        assert.equal(await pagina.getAttribute("#alta-confirmar", "data-sesion"), "alta-confirmar");
        await pagina.click("#alta-confirmar");
        await pagina.waitForSelector("#vista-de-tarjetas");

        // En el libro: 24 alumnos con sus iniciales y su número de lista, y las dos de reserva y la pantalla sin nada.
        const [clase] = montaje.tabla("Clases");
        assert.match(clase.aula, /^4A-/);
        assert.equal(Number(clase.alumnos), 24);
        const alumnos = montaje.tabla("Alumnos");
        assert.equal(alumnos.length, 27);
        const conNumero = alumnos.filter(f => f.lista !== "").sort((a, b) => Number(a.lista) - Number(b.lista));
        assert.deepEqual(conNumero.map(f => Number(f.lista)), Array.from({ length: 24 }, (_, i) => i + 1));
        assert.deepEqual(conNumero.map(f => f.iniciales), inventadas);
        assert.deepEqual(alumnos.filter(f => f.lista === "").map(f => f.iniciales), ["", "", ""]);

        // Las tarjetas: la 1 es la del número 1 de lista, con su número y sus iniciales en «Es de:».
        const tarjetas = await pagina.$$eval("#tarjetas .tarjeta", ts => ts.map(t => ({ titulo: t.querySelector(".arriba span").textContent, usuario: t.querySelector(".t-usuario").textContent,
          clave: t.querySelector(".t-clave").textContent, lista: (t.querySelector(".t-lista") || {}).textContent || "", iniciales: (t.querySelector(".t-iniciales") || {}).textContent || "" })));
        assert.equal(tarjetas.length, 27);
        assert.deepEqual(tarjetas.slice(0, 24).map(t => [t.titulo, t.lista, t.iniciales]), inventadas.map((x, i) => ["Tarjeta " + (i + 1), "n.º " + (i + 1), x]));
        for (const t of tarjetas.slice(0, 24)) assert.equal(alumnos.find(f => f.usuario === t.usuario).iniciales, t.iniciales);
        assert.deepEqual(tarjetas.slice(24).map(t => [t.titulo, t.lista, t.iniciales]), [["Tarjeta 25", "", ""], ["Tarjeta 26", "", ""], ["Pantalla de la clase", "", ""]]);
        // La hoja del maestro para imprimir, por número de lista.
        assert.deepEqual(await pagina.$$eval("#copia-del-maestro thead th", ths => ths.map(x => x.textContent)), ["Tarjeta", "N.º de lista", "Usuario", "Iniciales", "Contraseña", "Nombre (a mano)"]);
        const hoja = await pagina.$$eval("#copia-del-maestro tbody tr", fs => fs.map(f => [...f.children].map(td => td.textContent)));
        assert.deepEqual(hoja.slice(0, 24).map(f => f[1]), Array.from({ length: 24 }, (_, i) => String(i + 1)));
        assert.deepEqual(hoja.slice(0, 24).map(f => f[3]), inventadas);
        await captura(pagina, tipo, "19-tarjetas-desde-la-lista");
        // Las tarjetas valen en la puerta, y la puerta no da ni las iniciales ni el número.
        montaje.clase = { aula: clase.aula };
        assert.equal((await entrar(montaje, tarjetas[9])).ok, true);
        const enLaPuerta = await montaje.pedir({ v: 3, accion: "lista", aula: clase.aula, credencial: montaje.credencial() });
        assert.ok(enLaPuerta.ok && !JSON.stringify(enLaPuerta).includes("A.B.C.") && !/"lista"/.test(JSON.stringify(enLaPuerta.usuarios)));
        await pagina.click("#cerrar-tarjetas");
        await pagina.click("#confirmar-cerrar-tarjetas");

        // En «Alumnos y contraseñas», por número de lista, y se busca por él.
        await pagina.click("#pestana-alumnos");
        const enLaLista = await pagina.$$eval("#usuarios .usuario", us => us.map(u => u.dataset.usuario));
        assert.deepEqual(enLaLista.slice(0, 24), tarjetas.slice(0, 24).map(t => t.usuario));
        await pagina.fill("#buscar", "17");
        assert.ok((await pagina.$$eval("#usuarios .usuario", us => us.map(u => u.dataset.usuario))).includes(tarjetas[16].usuario));
        await pagina.fill("#buscar", "");

        // «Para Séneca», después de «Actualizar resumen», por número de lista: juegan tres, de atrás adelante.
        montaje.teclear("Clases", 1, "t1_hasta", "22/12/2026");
        montaje.teclear("Clases", 1, "t2_hasta", "19/03/2027");
        for (const n of [20, 3, 11]) {
          const dentro = await entrar(montaje, tarjetas[n - 1]);
          assert.equal(dentro.ok, true);
          montaje.avanzar(21000);
          const r = await montaje.pedir({ v: 3, accion: "guardar", juego: "lalupa", pase: dentro.pase, credencial: montaje.credencial(),
            items: [{ id: "r-lista-" + n, tipo: "nota", datos: { codigo: "LCL.4.5.1", aciertos: 8, intentos: 10, clase: "caso", titulo: "Caso inventado" } },
              { id: montaje.hoy().replace(/-/g, "") + "-l" + n, tipo: "sesion", datos: { dia: montaje.hoy(), minutos: 20, actividades: 1, respuestas: 10, aciertos: 8 } }] });
          assert.equal(r.ok, true, JSON.stringify(r));
        }
        await pagina.click("#pestana-clases");
        await pagina.click("#actualizar-resumen");
        await pagina.waitForSelector("#dicho-del-resumen");
        const ps = montaje.matriz("Para Séneca");
        assert.deepEqual(ps[0].slice(0, 6), ["lista", "grupo", "aula", "trimestre", "usuario", "iniciales"]);
        const filas = ps.slice(1).filter(f => f[4]);
        assert.equal(filas.length, 26, "los 24 y las dos de reserva (sin número, al final)");
        assert.deepEqual(filas.slice(0, 24).map(f => Number(f[0])), Array.from({ length: 24 }, (_, i) => i + 1));
        assert.deepEqual(filas.slice(0, 24).map(f => f[5]), inventadas);
        assert.deepEqual(filas.slice(24).map(f => f[0]), ["", ""]);
        const columna = ps[0].indexOf("LCL.4.5.1");
        assert.deepEqual(filas.filter(f => f[columna] !== "").map(f => Number(f[0])), [3, 11, 20]);
        assert.deepEqual(errores, []);
      } finally { await cerrar(); }
    });

    test("alta desde la lista: lo que no deja confirmar, y una lista que no casa con «¿Cuántos alumnos?»", async () => {
      const { pagina, montaje, errores, cerrar } = await abrir(tipo);
      try {
        // Sin grupo: la vista previa lo dice y no hay botón de confirmar.
        await pagina.fill("#alta-lista", "A.B.\nC.D.");
        await pagina.click("#alta-ver");
        await pagina.waitForSelector("#alta-pega");
        assert.match(await pagina.textContent("#alta-pega"), /Escribe el grupo/);
        assert.equal(await pagina.locator("#alta-confirmar").count(), 0);
        await pagina.click("#alta-seguir");
        await pagina.fill("#alta-grupo", "4B");
        await pagina.selectOption("#alta-curso", "4");
        await pagina.fill("#alta-alumnos", "3");
        await pagina.click("#alta-ver");
        await pagina.waitForSelector("#alta-pega");
        assert.match(await pagina.textContent("#alta-pega"), /La lista tiene 2 alumnos y en «¿Cuántos alumnos\?» pone 3/);
        await pagina.click("#alta-seguir");
        await pagina.fill("#alta-alumnos", "");
        // Con la lista escrita, «Crear la clase y sus tarjetas» también enseña primero la vista previa; y un nombre se marca.
        await pagina.fill("#alta-lista", "A.B.\nRosa Mar");
        await pagina.click("#crear-clase");
        await pagina.waitForSelector("#alta-vista");
        assert.match(await pagina.textContent("#alta-nombre"), /parece un nombre/);
        assert.equal(await pagina.locator('#alta-vista [data-lista="nombre"]').count(), 1);
        // Cambiar algo del formulario deja vieja la vista previa.
        await pagina.fill("#alta-grupo", "4C");
        assert.equal(await pagina.locator("#alta-vista").count(), 0);
        assert.equal(montaje.tabla("Clases").length, 0);
        assert.deepEqual(errores, []);
      } finally { await cerrar(); }
    });

    test("añadir alumnos desde la lista: el número sigue desde el mayor de la clase; y el número se corrige en la ficha", async () => {
      const { pagina, montaje, errores, cerrar } = await abrir(tipo, { pantalla: { width: 1280, height: 900 } });
      try {
        montaje.clase = montaje.maestro("nuevaClase", { grupo: "5B", curso: 5, iniciales: ["A.A.", "B.B.", "C.C."], reserva: 0, confirmada: true });
        await pagina.click("#actualizar");
        await pagina.waitForSelector(`[data-clase="${montaje.clase.aula}"]`);
        await pagina.click('[data-accion="anadir"]');
        for (const id of ["anadir-lista", "anadir-ver"]) assert.equal(await pagina.getAttribute("#" + id, "data-sesion"), id);
        assert.match(await pagina.textContent('[data-panel="anadir"]'), /sigue desde el 4/);
        await pagina.fill("#anadir-lista", "4. d.d.\n5. a.a.");
        await pagina.click("#anadir-ver");
        await pagina.waitForSelector("#anadir-vista");
        assert.deepEqual(await pagina.$$eval("#anadir-vista tbody tr", fs => fs.map(f => [f.dataset.lista, f.children[1].textContent])), [["4", "D.D."], ["5", "A.A."]]);
        assert.match(await pagina.textContent("#anadir-repetidas"), /A\.A\. \(ya hay otro alumno en la clase con ellas\)/);
        await captura(pagina, tipo, "20-anadir-desde-la-lista");
        await pagina.click("#anadir-confirmar");
        await pagina.waitForSelector("#vista-de-tarjetas");
        assert.match(await pagina.textContent("#aviso-sin-numero"), /por número de lista/);
        const tarjetas = await pagina.$$eval("#tarjetas .tarjeta", ts => ts.map(t => [t.querySelector(".arriba span").textContent, (t.querySelector(".t-lista") || {}).textContent || "", t.querySelector(".t-iniciales").textContent]));
        assert.deepEqual(tarjetas, [["Tarjeta añadida", "n.º 4", "D.D."], ["Tarjeta añadida", "n.º 5", "A.A."]]);
        const usuarios = await pagina.$$eval("#tarjetas .t-usuario", us => us.map(u => u.textContent));
        assert.deepEqual(usuarios.map(u => Number(montaje.tabla("Alumnos").find(f => f.usuario === u).lista)), [4, 5]);
        await pagina.click("#cerrar-tarjetas");
        await pagina.click("#confirmar-cerrar-tarjetas");

        // Corregir el número de lista en la ficha; un número repetido en la clase no se guarda y lo dice.
        const a = montaje.clase.tarjetas[0].usuario;
        await pagina.click("#pestana-alumnos");
        await pagina.click(`.usuario[data-usuario="${a}"]`);
        assert.equal(await pagina.textContent("#lista-de-la-ficha"), "n.º 1");
        assert.equal(await pagina.inputValue("#lista-ficha"), "1");
        await pagina.fill("#lista-ficha", "2");
        await pagina.click("#guardar-iniciales");
        await pagina.waitForSelector("#aviso");
        assert.match(await pagina.textContent("#aviso"), /El número de lista 2 lo tendrían/);
        await pagina.fill("#lista-ficha", "siete");
        await pagina.click("#guardar-iniciales");
        assert.match(await pagina.textContent("#pega-de-iniciales"), /número entero del 1 al 99/);
        await pagina.fill("#lista-ficha", "9");
        await pagina.click("#guardar-iniciales");
        await pagina.waitForSelector("#dicho");
        assert.match(await pagina.textContent("#dicho"), /Número de lista: 9/);
        const fila = montaje.tabla("Alumnos").find(f => f.usuario === a);
        assert.deepEqual([Number(fila.lista), fila.iniciales], [9, "A.A."]);
        // El que tenía el 1 se va al final de la lista de la página.
        const orden = await pagina.$$eval("#usuarios .usuario", us => us.map(u => u.dataset.usuario));
        assert.equal(orden.at(-2), a, "el 9, después del 5 (y antes de la pantalla)");
        assert.deepEqual(errores, []);
      } finally { await cerrar(); }
    });

    test("alta desde la lista de una clase que ya existe (o con el curso que no casa): «Sí» apagado; solo «Crear la clase de todos modos» la crea", async () => {
      const { pagina, montaje, errores, cerrar } = await abrir(tipo);
      try {
        montaje.maestro("nuevaClase", { grupo: "4A", curso: 4, alumnos: 2, reserva: 0, confirmada: true });
        await pagina.click("#actualizar");
        await pagina.waitForSelector("#alta-grupo");
        await pagina.fill("#alta-grupo", "4A");
        await pagina.selectOption("#alta-curso", "5");
        await pagina.fill("#alta-lista", "C.C.\nD.D.");
        await pagina.click("#alta-ver");
        await pagina.waitForSelector("#alta-avisos");
        assert.equal(await pagina.getAttribute("#alta-avisos", "data-sesion"), "alta-avisos");
        const avisos = await pagina.textContent("#alta-avisos");
        assert.match(avisos, /Ya existe la clase 4A/);
        assert.match(avisos, /empieza por 4 y has elegido el curso 5\.º/);
        assert.match(avisos, /«Crear la clase de todos modos»/);
        assert.equal(await pagina.isDisabled("#alta-confirmar"), true, "con avisos, el «Sí» de siempre no crea nada");
        for (const id of ["alta-seguir", "alta-cancelar", "alta-de-todos-modos"]) assert.equal(await pagina.getAttribute("#" + id, "data-sesion"), id);
        // «Cancelar»: no se crea nada.
        await pagina.click("#alta-cancelar");
        assert.equal(await pagina.locator("#alta-vista").count(), 0);
        assert.equal(montaje.tabla("Clases").length, 1);
        // Corrigiendo el curso, sigue el aviso de la clase repetida; solo el otro botón la crea.
        await pagina.fill("#alta-lista", "C.C.\nD.D.");
        await pagina.selectOption("#alta-curso", "4");
        await pagina.click("#alta-ver");
        await pagina.waitForSelector("#alta-avisos");
        assert.doesNotMatch(await pagina.textContent("#alta-avisos"), /has elegido el curso/);
        assert.equal(await pagina.isDisabled("#alta-confirmar"), true);
        await pagina.click("#alta-de-todos-modos");
        await pagina.waitForSelector("#vista-de-tarjetas");
        assert.equal(montaje.tabla("Clases").length, 2);
        await pagina.click("#cerrar-tarjetas");
        await pagina.click("#confirmar-cerrar-tarjetas");
        // Sin avisos, el «Sí» está encendido y no sale el otro botón.
        await pagina.fill("#alta-grupo", "4Z");
        await pagina.selectOption("#alta-curso", "4");
        await pagina.fill("#alta-lista", "E.E.");
        await pagina.click("#alta-ver");
        await pagina.waitForSelector("#alta-vista");
        assert.equal(await pagina.isDisabled("#alta-confirmar"), false);
        assert.equal(await pagina.locator("#alta-de-todos-modos").count(), 0);
        assert.equal(await pagina.locator("#alta-avisos").count(), 0);
        assert.deepEqual(errores, []);
      } finally { await cerrar(); }
    });

    test("añadir desde la lista a una clase dada de alta sin la lista: pide el número del primero; nunca empieza en el 1 a escondidas", async () => {
      const { pagina, montaje, errores, cerrar } = await abrir(tipo, { pantalla: { width: 1280, height: 900 } });
      try {
        montaje.clase = montaje.maestro("nuevaClase", { grupo: "4E", curso: 4, alumnos: 25, reserva: 0, confirmada: true });
        await pagina.click("#actualizar");
        await pagina.waitForSelector(`[data-clase="${montaje.clase.aula}"]`);
        await pagina.click('[data-accion="anadir"]');
        assert.match(await pagina.textContent("#anadir-sin-numeros"), /se dio de alta sin la lista/);
        assert.equal(await pagina.getAttribute("#anadir-desde", "data-sesion"), "anadir-desde");
        await pagina.fill("#anadir-lista", "26. x.y.z.");
        await pagina.click("#anadir-ver");
        await pagina.waitForSelector("#anadir-pega");
        assert.match(await pagina.textContent("#anadir-pega"), /N\.º de lista del primero que llega[\s\S]*en la primera línea pone 26/);
        assert.equal(await pagina.locator("#anadir-confirmar").count(), 0);
        await pagina.click("#anadir-seguir");
        await pagina.fill("#anadir-desde", "26");
        await pagina.click("#anadir-ver");
        await pagina.waitForSelector("#anadir-vista tbody");
        assert.deepEqual(await pagina.$$eval("#anadir-vista tbody tr", fs => fs.map(f => [f.dataset.lista, f.children[1].textContent])), [["26", "X.Y.Z."]]);
        assert.equal(await pagina.locator("#anadir-descuadres").count(), 0);
        await pagina.click("#anadir-confirmar");
        await pagina.waitForSelector("#vista-de-tarjetas");
        const tarjetas = await pagina.$$eval("#tarjetas .tarjeta", ts => ts.map(t => [(t.querySelector(".t-lista") || {}).textContent || "", t.querySelector(".t-usuario").textContent]));
        assert.equal(tarjetas[0][0], "n.º 26");
        assert.equal(Number(montaje.tabla("Alumnos").find(f => f.usuario === tarjetas[0][1]).lista), 26);
        assert.equal(montaje.tabla("Alumnos").filter(f => f.lista !== "").length, 1, "nadie más tiene número (y nadie el 1)");
        await pagina.click("#cerrar-tarjetas");
        await pagina.click("#confirmar-cerrar-tarjetas");
        // Con números en la clase, «Tarjetas nuevas para toda la clase» dice que salen por número de lista.
        await pagina.click('[data-accion="regenerar"]');
        assert.match(await pagina.textContent("#pregunta-regenerar"), /salen por NÚMERO DE LISTA, cada una con su número y sus iniciales/);
        assert.doesNotMatch(await pagina.textContent("#pregunta-regenerar"), /NO llevan número/);
        assert.deepEqual(errores, []);
      } finally { await cerrar(); }
    });

    test("alta desde la lista en un móvil: la caja, la vista previa y las tarjetas caben en 390 px", async () => {
      const { pagina, errores, cerrar } = await abrir(tipo, { pantalla: { width: 390, height: 780 } });
      try {
        const sobra = () => pagina.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        await pagina.fill("#alta-grupo", "3A");
        await pagina.selectOption("#alta-curso", "3");
        await pagina.fill("#alta-lista", ["1. A.B.C.D.E.F.", "2. Ñ.Ü.", "algo que no son unas iniciales y es largo de verdad", "3. Rosa Mar", "4. Ñ.Ü."].join("\n"));
        await pagina.click("#alta-ver");
        await pagina.waitForSelector("#alta-vista");
        assert.ok(await sobra() <= 1, "la vista previa se sale " + await sobra() + " px");
        await captura(pagina, tipo, "21-alta-desde-la-lista-en-un-movil");
        await pagina.click("#alta-confirmar");
        await pagina.waitForSelector("#vista-de-tarjetas");
        assert.ok(await sobra() <= 1, "las tarjetas se salen");
        assert.deepEqual(errores, []);
      } finally { await cerrar(); }
    });

    test("en un móvil, los avisos de una clase repetida y el número del primero al añadir caben en 390 px", async () => {
      const { pagina, montaje, errores, cerrar } = await abrir(tipo, { pantalla: { width: 390, height: 780 } });
      try {
        const sobra = () => pagina.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        montaje.clase = montaje.maestro("nuevaClase", { grupo: "4E", curso: 4, alumnos: 3, reserva: 0, confirmada: true });
        await pagina.click("#actualizar");
        await pagina.waitForSelector(`[data-clase="${montaje.clase.aula}"]`);
        await pagina.fill("#alta-grupo", "4E");
        await pagina.selectOption("#alta-curso", "5");
        await pagina.fill("#alta-lista", "A.B.\nC.D.");
        await pagina.click("#alta-ver");
        await pagina.waitForSelector("#alta-de-todos-modos");
        assert.ok(await sobra() <= 1, "la vista previa con avisos se sale " + await sobra() + " px");
        await captura(pagina, tipo, "22-alta-con-avisos-en-un-movil");
        await pagina.click("#alta-cancelar");
        await pagina.click('[data-accion="anadir"]');
        await pagina.waitForSelector("#anadir-desde");
        await pagina.fill("#anadir-desde", "4");
        await pagina.fill("#anadir-lista", "E.F.");
        await pagina.click("#anadir-ver");
        await pagina.waitForSelector("#anadir-vista tbody");
        assert.ok(await sobra() <= 1, "añadir sin números se sale " + await sobra() + " px");
        await captura(pagina, tipo, "23-anadir-sin-numeros-en-un-movil");
        assert.deepEqual(errores, []);
      } finally { await cerrar(); }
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
        assert.match(await pagina.textContent("#sin-conexion"), /«Cuaderno» y después «Abrir la página del maestro»/);
        assert.equal(await pagina.locator("input, select, textarea").count(), 0);
      }
      assert.ok(peticiones.every(u => u.startsWith(web.base + "/")), "la página ha llamado fuera: " + peticiones.filter(u => !u.startsWith(web.base + "/")));
      if (CON_CAPTURAS) { mkdirSync(CARPETA_DE_CAPTURAS, { recursive: true }); await pagina.screenshot({ path: CARPETA_DE_CAPTURAS + "12-fuera-del-libro.png", fullPage: true }); }
    } finally { await contexto.close(); await web.cerrar(); }
  });

  test("abierta con doble clic desde una carpeta del ordenador no se queda en «Abriendo…»: explica cómo se abre", async () => {
    const contexto = await navegador.newContext();
    const pagina = await contexto.newPage();
    try {
      await pagina.goto(pathToFileURL(CARPETA + "index.html").href);
      assert.match(await pagina.textContent("#pagina"), /Abriendo la página del maestro/);
      await pagina.waitForSelector("#no-ha-arrancado", { timeout: 6000 });
      assert.match(await pagina.textContent("#no-ha-arrancado"), /no se abre con doble clic[\s\S]*menú «Cuaderno» → «Abrir la página del maestro»/);
    } finally { await contexto.close(); }
  });

  test("cuando la página arranca bien, el aviso de «no se abre con doble clic» no aparece aunque el libro tarde en contestar", async () => {
    const web = await servirCarpeta();
    const contexto = await navegador.newContext();
    const pagina = await contexto.newPage();
    try {
      await pagina.goto(web.base + "/index.html");
      await pagina.waitForSelector("#sin-conexion");
      await pagina.waitForTimeout(3300);
      assert.equal(await pagina.locator("#no-ha-arrancado").count(), 0);
      assert.equal(await pagina.locator("#arranque").count(), 0);
    } finally { await contexto.close(); await web.cerrar(); }
  });
});
