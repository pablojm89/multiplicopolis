/* ══ La página del maestro: enganche con la hoja ══════════════════════════════════════════════════
   Este trozo va en un SEGUNDO archivo del mismo proyecto de Apps Script (el primero es cuaderno.gs). Usa lo que
   ya hay allí: el objeto «Cuaderno» (el núcleo) y las piezas del adaptador entorno_(), direccionDeLaPuerta_() y
   ponerCasillas_(), esElDueno_(), quienAbre_() y pedirLosPermisosQueFalten_(). No añade ninguna acción a la puerta pública: estas funciones solo las puede llamar
   la página del maestro, y solo le contestan a la cuenta dueña del libro.

   La página se abre de dos maneras, y es la misma página:
     - dentro del libro, en un cuadro (menú «Cuaderno» → «Abrir la página del maestro»);
     - en una pestaña normal del navegador, con la dirección de la implementación «Página del maestro» terminada en
       «?pagina=maestro» (la puerta de cuaderno.gs la reparte). Esa dirección no se escribe nunca en el repositorio: el maestro la
       guarda como marcador del navegador («Cuaderno · maestro»). Aunque alguien la pidiera en la implementación
       pública de la puerta, la página solo sale si quien la abre es el dueño del libro (esElDueno_).

   Reglas que se respetan (diseño, apartado 3.11): la puerta sigue devolviendo solo texto; no se apunta nada en
   ningún registro; el programa solo toca el libro en el que vive y no llama a ningún sitio de internet.
   ══════════════════════════════════════════════════════════════════════════════════════════════════ */

// Las únicas órdenes del núcleo que la página puede pedir. «preparar» y «llenarDePrueba» se quedan en el menú
// «Cuaderno»: se hacen una vez y con calma.
var ORDENES_DE_LA_PAGINA_ = ["nuevaClase", "anadirAlumnos", "regenerarTarjetas", "nuevaClave", "desbloquear", "desbloquearClase",
  "enlacesDeClase", "cerrarCurso", "cerrarSesiones", "copiaDeAlumno", "borrarAlumno", "quitarClase", "cambiarFin", "ponerTrimestres", "actualizarResumen", "ponerIniciales"];

/* ── Abrir la página ──────────────────────────────────────────── */
function abrirPaginaDelMaestro() {
  if (typeof pedirLosPermisosQueFalten_ === "function") pedirLosPermisosQueFalten_();
  var pagina = HtmlService.createHtmlOutput(PAGINA_DEL_MAESTRO_).setWidth(1100).setHeight(700);
  SpreadsheetApp.getUi().showModalDialog(pagina, "Cuaderno · página del maestro");
}

// No hay que instalar nada: con este archivo pegado, el menú «Cuaderno» (que pone cuaderno.gs al abrir el libro)
// trae como primera línea «Abrir la página del maestro». Basta recargar la hoja.

// La misma página, para una pestaña normal del navegador (la pide la puerta de cuaderno.gs con «?pagina=maestro»,
// después de comprobar que quien la abre es el dueño). Con su título y con el ancho del móvil.
function paginaDelMaestroEnPestana_() {
  return HtmlService.createHtmlOutput(PAGINA_DEL_MAESTRO_)
    .setTitle("Cuaderno · página del maestro")
    .addMetaTag("viewport", "width=device-width, initial-scale=1");
}

// Lo que se contesta a quien no es el dueño del libro: nada del libro.
var NO_ES_EL_DUENO_ = "Esta página solo funciona con la cuenta de Google dueña del libro del cuaderno.";
// Y si Google no deja saber quién es (al dar permiso no se marcó «ver tu dirección de correo»). Solo llega aquí quien
// tiene la página abierta (el dueño, en el cuadro del libro): no dice nada del libro.
var FALTA_EL_PERMISO_DEL_CORREO_ = "Falta un permiso del programa: «ver tu dirección de correo electrónico». Solo sirve para comprobar que quien abre esta página eres tú; no se guarda ni se manda a ningún sitio. " +
  "Ve al libro, pulsa «Cuaderno → Preparar», marca todas las casillas del permiso y vuelve a abrir la página.";
// null si quien llama es el dueño; si no, la respuesta que se le da (sin ningún dato del libro).
function siNoEsElDueno_() {
  var como = quienAbre_();
  return como === "dueno" ? null : { ok: false, mensaje: como === "sin-permiso" ? FALTA_EL_PERMISO_DEL_CORREO_ : NO_ES_EL_DUENO_ };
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
  // Dos cabeceras con el nombre de una columna del programa o del maestro (por ejemplo, «iniciales» renombrada a
  // «curso»): no se adivina cuál vale. Es el error «columnas», como en la puerta.
  var def = (Cuaderno.PESTANAS || {})[nombre] || { programa: [], maestro: [] };
  def.programa.concat(def.maestro, columnas).forEach(function (columna) {
    var sitio = cabecera.indexOf(columna);
    if (sitio >= 0 && cabecera.indexOf(columna, sitio + 1) >= 0) {
      var err = new Error("columnas");
      err.codigoCuaderno = "columnas";
      err.extra = { pestana: nombre };
      throw err;
    }
  });
  var matriz = [];
  for (var r = 0; r < tamano.filas; r++) matriz.push([]);
  columnas.forEach(function (columna) {
    var sitio = cabecera.indexOf(columna);
    var leida = sitio < 0 ? null : almacen.leer(nombre, 1, sitio + 1, tamano.filas, 1);
    for (var r = 0; r < tamano.filas; r++) matriz[r].push(r === 0 ? columna : leida ? leida[r][0] : "");
  });
  return matriz;
}

// Lo que la página enseña: el estado del libro, sus clases con sus usuarios (y las iniciales que haya puesto el
// maestro) y quién ha jugado. Sin nombres (en el libro no los hay) y sin la huella de ninguna contraseña.
function maestroLeer() {
  var fuera = siNoEsElDueno_();
  if (fuera) return fuera;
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
// Las dos (maestroLeer y maestroOrden) exigen ser el dueño: dentro del cuadro del libro siempre lo es quien lo abre
// (el libro no se comparte), y en una pestaña es la segunda defensa, detrás de la puerta.
function maestroOrden(orden, datos) {
  var fuera = siNoEsElDueno_();
  if (fuera) return fuera;
  return contestarALaPagina_(function () {
    if (ORDENES_DE_LA_PAGINA_.indexOf(String(orden)) < 0) throw new Error("La página del maestro no tiene esa orden.");
    var resultado = Cuaderno[orden](entorno_(), datos || {});
    // Las casillas de «desbloquear» son un adorno: si fallan, las tarjetas no se pueden perder por eso.
    if (orden === "nuevaClase" || orden === "anadirAlumnos") { try { ponerCasillas_(); } catch (x) { /* un adorno */ } }
    return resultado;
  });
}
