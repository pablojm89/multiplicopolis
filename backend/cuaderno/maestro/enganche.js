/* ══ La página del maestro: enganche con la hoja ══════════════════════════════════════════════════
   Este trozo va en un SEGUNDO archivo del mismo proyecto de Apps Script (el primero es cuaderno.gs). Usa lo que
   ya hay allí: el objeto «Cuaderno» (el núcleo) y las piezas del adaptador entorno_(), direccionDeLaPuerta_() y
   ponerCasillas_(). No añade ninguna acción a la puerta pública: estas funciones solo las puede llamar la página
   que se abre dentro del libro, y quien abre el libro ya ha entrado con su cuenta de Google.

   Reglas que se respetan (diseño, apartado 3.11): la puerta sigue devolviendo solo texto; no se apunta nada en
   ningún registro; el programa solo toca el libro en el que vive y no llama a ningún sitio de internet.
   ══════════════════════════════════════════════════════════════════════════════════════════════════ */

// Las únicas órdenes del núcleo que la página puede pedir. «preparar» y «llenarDePrueba» se quedan en el menú
// «Cuaderno»: se hacen una vez y con calma.
var ORDENES_DE_LA_PAGINA_ = ["nuevaClase", "anadirAlumnos", "regenerarTarjetas", "nuevaClave", "desbloquear", "desbloquearClase",
  "enlacesDeClase", "cerrarCurso", "cerrarSesiones", "copiaDeAlumno", "borrarAlumno", "quitarClase", "cambiarFin"];

/* ── Abrir la página ──────────────────────────────────────────── */
function abrirPaginaDelMaestro() {
  var pagina = HtmlService.createHtmlOutput(PAGINA_DEL_MAESTRO_).setWidth(1100).setHeight(700);
  SpreadsheetApp.getUi().showModalDialog(pagina, "Cuaderno · página del maestro");
}

// El menú «Maestro», con una sola línea. Lo pone un activador «al abrir» que se instala una vez con
// instalarMenuDelMaestro(). (Cuando el menú «Cuaderno» del adaptador tenga su propia línea para abrir la página,
// este menú sobra.)
function ponerMenuDelMaestro() {
  SpreadsheetApp.getUi().createMenu("Maestro").addItem("Abrir la página del maestro", "abrirPaginaDelMaestro").addToUi();
}
// Se ejecuta UNA vez, desde el editor de Apps Script (elegir esta función y pulsar «Ejecutar»).
function instalarMenuDelMaestro() {
  var hay = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === "ponerMenuDelMaestro"; });
  if (!hay) ScriptApp.newTrigger("ponerMenuDelMaestro").forSpreadsheet(SpreadsheetApp.getActiveSpreadsheet()).onOpen().create();
  // Si se puede, el menú se pone ya, sin esperar a recargar la hoja.
  try { ponerMenuDelMaestro(); } catch (x) { /* aparecerá al recargar la hoja */ }
  return hay ? "El menú «Maestro» ya estaba instalado." : "Menú «Maestro» instalado. Recarga la hoja para verlo.";
}

/* ── Lo que la página le pide al libro ────────────────────────── */
// Toda respuesta a la página es { ok: true, resultado } o { ok: false, mensaje }, con una frase para el maestro.
function contestarALaPagina_(tarea) {
  try { return { ok: true, resultado: tarea() }; } catch (err) {
    var codigo = err && err.codigoCuaderno;
    if (codigo === "ocupado") return { ok: false, mensaje: "La hoja está ocupada guardando lo de la clase. Prueba otra vez dentro de un momento." };
    if (codigo === "columnas") {
      return { ok: false, mensaje: "No reconozco las cabeceras de la pestaña «" + ((err.extra || {}).pestana || "") + "». No he tocado nada. ¿Se ha cambiado el nombre de alguna columna del programa?" };
    }
    return { ok: false, mensaje: String((err && err.message) || "No se ha podido hacer.") };
  }
}

// De una pestaña, solo las columnas que se piden (buscadas por el nombre de su cabecera), leídas de una en una.
function columnasDeLaPestana_(almacen, nombre, columnas) {
  if (!almacen.existe(nombre)) return [columnas.slice()];
  var tamano = almacen.tamano(nombre);
  if (tamano.filas < 1 || tamano.columnas < 1) return [columnas.slice()];
  var cabecera = almacen.leer(nombre, 1, 1, 1, tamano.columnas)[0].map(function (c) { return String(c).trim(); });
  var matriz = [];
  for (var r = 0; r < tamano.filas; r++) matriz.push([]);
  columnas.forEach(function (columna) {
    var sitio = cabecera.indexOf(columna);
    var leida = sitio < 0 ? null : almacen.leer(nombre, 1, sitio + 1, tamano.filas, 1);
    for (var r = 0; r < tamano.filas; r++) matriz[r].push(r === 0 ? columna : leida ? leida[r][0] : "");
  });
  return matriz;
}

// Lo que la página enseña: el estado del libro, sus clases con sus usuarios y quién ha jugado. Sin nombres (en el
// libro no los hay) y sin la huella de ninguna contraseña.
function maestroLeer() {
  return contestarALaPagina_(function () {
    var entorno = entorno_(), estado = Cuaderno.estadoDelLibro(entorno), hoy = Cuaderno.diaDe(Date.now());
    if (!estado.preparado) return { estado: estado, puerta: "", hoy: hoy, clases: [], avisos: [] };
    var pestanas = {};
    Object.keys(VistaDelMaestro_.COLUMNAS_QUE_SE_LEEN).forEach(function (nombre) {
      pestanas[nombre] = columnasDeLaPestana_(entorno.almacen, nombre, VistaDelMaestro_.COLUMNAS_QUE_SE_LEEN[nombre]);
    });
    var resumen = VistaDelMaestro_.resumenDelLibro(pestanas, hoy);
    return { estado: estado, puerta: direccionDeLaPuerta_(), hoy: hoy, clases: resumen.clases, avisos: resumen.avisos };
  });
}

// Una orden del maestro. Las contraseñas recién creadas viajan en la respuesta y no se guardan en ningún sitio.
function maestroOrden(orden, datos) {
  return contestarALaPagina_(function () {
    if (ORDENES_DE_LA_PAGINA_.indexOf(String(orden)) < 0) throw new Error("La página del maestro no tiene esa orden.");
    var resultado = Cuaderno[orden](entorno_(), datos || {});
    // Las casillas de «desbloquear» son un adorno: si fallan, las tarjetas no se pueden perder por eso.
    if (orden === "nuevaClase" || orden === "anadirAlumnos") { try { ponerCasillas_(); } catch (x) { /* un adorno */ } }
    return resultado;
  });
}
