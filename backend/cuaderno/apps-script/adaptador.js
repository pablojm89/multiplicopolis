/* ══ El adaptador de Google ═══════════════════════════════════════════════════════════════════════
   Capa fina entre Google y el núcleo del cuaderno (el objeto «Cuaderno», que va más arriba en este archivo).
   Aquí solo hay: la puerta (doGet y doPost), el almacén hecho con las pestañas de este libro, los cerrojos,
   la memoria rápida, la caja de secretos y el menú «Cuaderno». Toda la lógica está en el núcleo.

   Reglas de esta capa (diseño, apartado 3.11): la puerta solo devuelve texto; no se apunta nunca el envío
   recibido; el programa solo toca el libro en el que vive (anotación OnlyCurrentDoc, arriba del archivo) y no
   llama a ningún otro sitio de internet.
   ══════════════════════════════════════════════════════════════════════════════════════════════════ */

/* ── La puerta ────────────────────────────────────────────────── */
function doPost(e) {
  return textoDeRespuesta_(Cuaderno.atender(entorno_(), (e && e.postData && e.postData.contents) || ""));
}
// «?pagina=maestro» abre la página del maestro en una pestaña normal del navegador, pero SOLO a la cuenta dueña del
// libro (y solo si está pegado el segundo archivo, maestro.gs). A cualquier otro le contesta exactamente lo mismo que
// sin esa coletilla: así nadie sabe siquiera que la página existe.
function doGet(e) {
  var pedida = e && e.parameter ? e.parameter.pagina : "";
  if (pedida === "maestro" && typeof paginaDelMaestroEnPestana_ === "function" && esElDueno_()) return paginaDelMaestroEnPestana_();
  return textoDeRespuesta_(Cuaderno.saludar(entorno_()));
}
// ¿Quien está usando ahora el programa es la cuenta con la que se ejecuta (la dueña del libro)? Google solo da el
// correo de quien visita cuando puede; si no lo da (alguien sin cuenta, otra cuenta, un fallo), la respuesta es no.
function esElDueno_() { return quienAbre_() === "dueno"; }
// Lo mismo, distinguiendo por qué no: «dueno», «otro» o «sin-permiso» (Google no deja leer los correos, casi
// seguro porque al dar permiso no se marcó «ver tu dirección de correo»: este programa la pide SOLO para esta
// comprobación, y no la guarda ni la manda a ningún sitio).
function quienAbre_() {
  var quien, dueno;
  try {
    quien = String(Session.getActiveUser().getEmail() || "").trim().toLowerCase();
    dueno = String(Session.getEffectiveUser().getEmail() || "").trim().toLowerCase();
  } catch (x) { return "sin-permiso"; }
  return quien !== "" && quien === dueno ? "dueno" : "otro";
}
// Desde el menú: si al dar permiso quedó alguna casilla sin marcar (Google deja darlos uno a uno), Google vuelve a
// pedir los que falten antes de seguir (supuesto: lo dice la documentación de Google; sin probar en real).
function pedirLosPermisosQueFalten_() {
  if (typeof ScriptApp !== "undefined" && ScriptApp && typeof ScriptApp.requireAllScopes === "function" && ScriptApp.AuthMode) {
    ScriptApp.requireAllScopes(ScriptApp.AuthMode.FULL);
  }
}
function textoDeRespuesta_(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto)).setMimeType(ContentService.MimeType.JSON);
}

/* ── El entorno que se le pasa al núcleo ──────────────────────── */
function entorno_() {
  return {
    almacen: almacenDeHojas_(),
    caja: cajaDeSecretos_(),
    memoria: memoriaRapida_(),
    cerrojo: cerrojos_(),
    reloj: function () { return Date.now(); },
    azar: bytesAlAzar_,
  };
}

// Todo lo que es al azar sale del generador de identificadores de Google, no del generador corriente de números.
// De cada identificador se aprovechan 15 bytes (se saltan las dos cifras fijas que dicen la versión y la variante).
function bytesAlAzar_(n) {
  var out = [];
  while (out.length < n) {
    var hex = Utilities.getUuid().replace(/-/g, "");
    hex = hex.slice(0, 12) + hex.slice(13, 16) + hex.slice(17);
    for (var i = 0; i + 1 < hex.length && out.length < n; i += 2) out.push(parseInt(hex.substr(i, 2), 16));
  }
  return out;
}

/* ── El almacén: las pestañas de este libro ───────────────────── */
function almacenDeHojas_() {
  var libro = SpreadsheetApp.getActiveSpreadsheet();
  var zona = libro.getSpreadsheetTimeZone();
  function hoja(nombre) {
    var h = libro.getSheetByName(nombre);
    if (!h) throw new Error("Falta la pestaña " + nombre);
    return h;
  }
  // Una celda que el maestro ha escrito a mano como fecha llega como fecha: se pasa a «2027-01-12» (o con hora).
  function valorLeido(v) {
    if (v instanceof Date || Object.prototype.toString.call(v) === "[object Date]") {
      var conHora = Utilities.formatDate(v, zona, "yyyy-MM-dd HH:mm");
      return conHora.slice(11) === "00:00" ? conHora.slice(0, 10) : conHora;
    }
    return v;
  }
  // Ningún texto puede volverse fórmula ni número: va a una celda de «texto sin formato» y, si empieza por
  // =, +, - o @, con un apóstrofo delante (que Hojas no enseña).
  function valorEscrito(v) {
    if (typeof v !== "string") return v;
    return /^[=+\-@'\t\r]/.test(v) ? "'" + v : v;
  }
  function asegurarTamano(h, filas, columnas) {
    if (filas > h.getMaxRows()) h.insertRowsAfter(h.getMaxRows(), filas - h.getMaxRows());
    if (columnas > h.getMaxColumns()) h.insertColumnsAfter(h.getMaxColumns(), columnas - h.getMaxColumns());
  }
  return {
    existe: function (nombre) { return !!libro.getSheetByName(nombre); },
    crear: function (nombre, cabecera, opciones) {
      var h = libro.insertSheet(nombre);
      asegurarTamano(h, 2, cabecera.length);
      h.getRange(1, 1, 1, cabecera.length).setNumberFormat("@").setValues([cabecera]);
      h.setFrozenRows(1);
      if (opciones && opciones.gris) h.setTabColor("#9e9e9e");   // pestañas del programa: no se tocan a mano
    },
    tamano: function (nombre) {
      var h = hoja(nombre);
      return { filas: h.getLastRow(), columnas: h.getLastColumn() };
    },
    leer: function (nombre, fila, columna, filas, columnas) {
      var h = hoja(nombre), out = [];
      // Lo que cae fuera de la hoja se lee vacío.
      var hayFilas = Math.max(0, Math.min(filas, h.getMaxRows() - fila + 1));
      var hayColumnas = Math.max(0, Math.min(columnas, h.getMaxColumns() - columna + 1));
      var valores = hayFilas && hayColumnas ? h.getRange(fila, columna, hayFilas, hayColumnas).getValues() : [];
      for (var r = 0; r < filas; r++) {
        var linea = [];
        for (var c = 0; c < columnas; c++) linea.push(r < hayFilas && c < hayColumnas ? valorLeido(valores[r][c]) : "");
        out.push(linea);
      }
      return out;
    },
    escribir: function (nombre, fila, columna, matriz) {
      if (!matriz.length || !matriz[0].length) return;
      var h = hoja(nombre), filas = matriz.length, columnas = matriz[0].length;
      asegurarTamano(h, fila + filas - 1, columna + columnas - 1);
      var rango = h.getRange(fila, columna, filas, columnas);
      var soloCasillas = matriz.every(function (f) { return f.every(function (v) { return typeof v === "boolean"; }); });
      // Los textos, a «texto sin formato»; los números, como números, para que las tablas dinámicas hagan medias.
      if (!soloCasillas) rango.setNumberFormats(matriz.map(function (f) { return f.map(function (v) { return typeof v === "string" ? "@" : "General"; }); }));
      rango.setValues(matriz.map(function (f) { return f.map(valorEscrito); }));
    },
    insertarColumna: function (nombre, columna) {
      var h = hoja(nombre);
      if (columna > h.getMaxColumns()) h.insertColumnsAfter(h.getMaxColumns(), columna - h.getMaxColumns());
      else h.insertColumnBefore(columna);
    },
    borrarFilas: function (nombre, filas) {
      var h = hoja(nombre);
      // De abajo arriba, para que borrar una fila no cambie el número de las que faltan.
      filas.slice().sort(function (a, b) { return b - a; }).forEach(function (f) { h.deleteRow(f); });
    },
    asentar: function () { SpreadsheetApp.flush(); },
  };
}

/* ── Cerrojos ─────────────────────────────────────────────────── */
// «escribir» es el cerrojo del programa: solo una petición escribe en la hoja cada vez.
// «contador» es otro distinto y muy corto, para contar los intentos de contraseña sin hacer cola con los guardados.
function cerrojos_() {
  var cogidos = {};
  function cerrojoDe(nombre) {
    if (nombre === "contador") {
      try { var c = LockService.getUserLock(); if (c) return c; } catch (x) { /* si no lo hay, vale el del programa */ }
    }
    return LockService.getScriptLock();
  }
  return {
    coger: function (nombre, milisegundos) {
      var c = cerrojoDe(nombre);
      if (!c.tryLock(milisegundos)) return false;
      cogidos[nombre] = c;
      return true;
    },
    soltar: function (nombre) {
      if (cogidos[nombre]) { cogidos[nombre].releaseLock(); delete cogidos[nombre]; }
    },
  };
}

/* ── Memoria rápida y caja de secretos ────────────────────────── */
function memoriaRapida_() {
  var cache = CacheService.getScriptCache();
  return {
    leer: function (clave) { return cache.get(clave); },
    escribir: function (clave, valor, segundos) { cache.put(clave, String(valor), Math.max(1, Math.min(21600, Math.round(segundos)))); },
    borrar: function (clave) { cache.remove(clave); },
  };
}
// Las «propiedades del programa»: no están en ninguna celda ni en ningún repositorio.
function cajaDeSecretos_() {
  var propiedades = PropertiesService.getScriptProperties(), leidas = null;
  return {
    leer: function (nombre) {
      if (!leidas) leidas = propiedades.getProperties();
      return Object.prototype.hasOwnProperty.call(leidas, nombre) ? leidas[nombre] : null;
    },
    escribir: function (nombre, valor) {
      propiedades.setProperty(nombre, String(valor));
      if (leidas) leidas[nombre] = String(valor);
    },
  };
}

/* ══ El menú «Cuaderno» (solo aparece en un ordenador) ═══════════════════════════════════════════ */
// Un solo menú. Arriba, lo de todos los días: abrir la página del maestro (si su archivo, maestro.gs, está
// pegado) y lo que la página no hace. Abajo, en «Sin la página», el camino de reserva: las mismas órdenes de la
// página, con cuadros de preguntas, por si un día la página no abre.
function onOpen() {
  var ui = SpreadsheetApp.getUi();
  var menu = ui.createMenu("Cuaderno");
  if (typeof abrirPaginaDelMaestro === "function") menu.addItem("Abrir la página del maestro", "abrirPaginaDelMaestro").addSeparator();
  menu
    .addItem("Preparar", "menuPreparar")
    .addItem("Actualizar resumen", "menuActualizarResumen")
    .addSeparator()
    .addItem("Cambiar el ritmo de los envíos", "menuRitmo")
    .addItem("Credencial de aula nueva", "menuCredencialNueva")
    .addItem("Llenar de prueba", "menuLlenarDePrueba")
    .addSeparator()
    .addSubMenu(ui.createMenu("Sin la página (camino de reserva)")
      .addItem("Nueva clase", "menuNuevaClase")
      .addItem("Añadir alumnos a esta clase", "menuAnadirAlumnos")
      .addItem("Fechas de los trimestres de esta clase", "menuTrimestres")
      .addItem("Enlaces de esta clase", "menuEnlaces")
      .addItem("Volver a generar las tarjetas de esta clase", "menuRegenerarTarjetas")
      .addItem("Quitar esta clase", "menuQuitarClase")
      .addSeparator()
      .addItem("Nueva contraseña", "menuNuevaClave")
      .addItem("Desbloquear toda la clase", "menuDesbloquearClase")
      .addItem("Copia de lo de este alumno", "menuCopiaDeAlumno")
      .addItem("Borrar a este alumno", "menuBorrarAlumno")
      .addSeparator()
      .addItem("Cerrar todas las sesiones", "menuCerrarSesiones")
      .addItem("Cambiar la fecha de fin de curso", "menuCambiarFin")
      .addItem("Cerrar el curso", "menuCerrarCurso"))
    .addToUi();
  try {
    var estado = Cuaderno.estadoDelLibro(entorno_());
    if (estado.pasadoDeFecha) {
      ui.alert("Cuaderno", "La fecha de fin de este curso (" + estado.fin + ") ya ha pasado y el libro sigue existiendo. " +
        "Cuando las notas estén en Séneca, hay que cerrar el curso y borrar el libro entero.", ui.ButtonSet.OK);
    }
  } catch (x) { /* al abrir no se molesta con errores */ }
}

// Lo que el maestro escribe a mano en «Alumnos» o en «Clases» (una baja, una clase cerrada, las fechas de los
// trimestres) vale al momento: el programa deja de fiarse de lo que recordaba de esas dos pestañas.
// Y la casilla «desbloquear» de la pestaña Alumnos, pensada para marcarla desde el móvil.
// (Sin probar en real: si Google no dejara hacer esto en un activador sencillo, una baja escrita a mano tardaría
// hasta cinco minutos en notarse, que es lo que dura el recuerdo.)
function onEdit(e) {
  var nombre = "";
  try { nombre = e && e.range ? e.range.getSheet().getName() : "Alumnos"; } catch (x) { nombre = "Alumnos"; }
  if (nombre !== "Alumnos" && nombre !== "Clases") return;
  try { Cuaderno.olvidarRecuerdos(entorno_()); } catch (x) { /* como mucho, el recuerdo caduca solo en cinco minutos */ }
  if (nombre !== "Alumnos") return;
  try { Cuaderno.atenderCasillas(entorno_()); } catch (x) { /* si no se puede ahora, la casilla se atiende cuando ese alumno intente entrar */ }
}

// Lo que se ejecuta solo cada noche.
function resumenDeNoche() {
  Cuaderno.actualizarResumen(entorno_());
}
function programarResumenDeNoche_() {
  var hay = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === "resumenDeNoche"; });
  if (!hay) ScriptApp.newTrigger("resumenDeNoche").timeBased().everyDays(1).atHour(3).create();
}

/* ── Piezas del menú ──────────────────────────────────────────── */
function decir_(texto) {
  var ui = SpreadsheetApp.getUi();
  ui.alert("Cuaderno", texto, ui.ButtonSet.OK);
}
// Pregunta un dato. Devuelve null si el maestro cancela.
function preguntar_(pregunta, porDefecto) {
  var ui = SpreadsheetApp.getUi();
  var r = ui.prompt("Cuaderno", pregunta + (porDefecto ? "\n(Si lo dejas vacío: " + porDefecto + ")" : ""), ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return null;
  var t = String(r.getResponseText() || "").trim();
  return t || porDefecto || "";
}
function confirmar_(pregunta) {
  var ui = SpreadsheetApp.getUi();
  return ui.alert("Cuaderno", pregunta, ui.ButtonSet.YES_NO) === ui.Button.YES;
}
// Ejecuta una orden del menú y, si falla, lo dice con una frase (nunca con datos de un envío).
function conAviso_(tarea) {
  try { tarea(); } catch (err) {
    var codigo = err && err.codigoCuaderno;
    if (codigo === "ocupado") decir_("La hoja está ocupada guardando lo de la clase. Prueba otra vez dentro de un momento.");
    else if (codigo === "columnas") decir_("No reconozco las cabeceras de la pestaña «" + ((err.extra || {}).pestana || "") + "». No he tocado nada. ¿Se ha cambiado el nombre de alguna columna del programa?");
    else decir_(String((err && err.message) || "No se ha podido hacer."));
  }
}
// El valor de una columna en la fila donde está el cursor, si la pestaña activa es la que se espera.
function deLaFilaActiva_(pestanas, columna) {
  var h = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  if (pestanas.indexOf(h.getName()) < 0) return "";
  var fila = h.getActiveRange().getRow(), ancho = h.getLastColumn();
  if (fila < 2 || !ancho) return "";
  var cabecera = h.getRange(1, 1, 1, ancho).getValues()[0].map(function (c) { return String(c).trim(); });
  var col = cabecera.indexOf(columna);
  return col < 0 ? "" : String(h.getRange(fila, col + 1).getValue()).trim();
}
function aulaActiva_() {
  var aula = deLaFilaActiva_(["Clases", "Alumnos", "Notas", "Destrezas", "Sesiones", "Evidencias", "Resumen"], "aula");
  return aula || preguntar_("¿De qué clase? Escribe su código, tal como está en la pestaña Clases (por ejemplo, 5B-k7m2).");
}
function usuarioActivo_() {
  var usuario = deLaFilaActiva_(["Alumnos", "Accesos", "Notas", "Destrezas", "Sesiones", "Evidencias", "Resumen"], "usuario");
  return usuario || preguntar_("¿De qué usuario? Escríbelo tal como está en la pestaña Alumnos (por ejemplo, lince-27).");
}
function direccionDeLaPuerta_() {
  try { return ScriptApp.getService().getUrl() || ""; } catch (x) { return ""; }
}
// Pone casillas de verdad en la columna «desbloquear» de las filas que tengan usuario.
// Es un adorno: si no se puede (la hoja está ocupada), la casilla sigue funcionando escribiendo «sí» en la celda.
function ponerCasillas_() {
  var cerrojo = LockService.getScriptLock();
  if (!cerrojo.tryLock(5000)) return;
  try {
    var h = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Alumnos");
    if (!h || h.getLastRow() < 2) return;
    var cabecera = h.getRange(1, 1, 1, h.getLastColumn()).getValues()[0].map(function (c) { return String(c).trim(); });
    var col = cabecera.indexOf("desbloquear");
    if (col >= 0) h.getRange(2, col + 1, h.getLastRow() - 1, 1).insertCheckboxes();
    SpreadsheetApp.flush();
  } catch (x) { /* un adorno que falla no estropea el alta de la clase */ } finally { cerrojo.releaseLock(); }
}

/* ── Órdenes del menú ─────────────────────────────────────────── */
function menuPreparar() {
  pedirLosPermisosQueFalten_();
  conAviso_(function () {
    var antes = Cuaderno.estadoDelLibro(entorno_()), opciones = {};
    if (!antes.preparado) {
      // La fecha se pregunta hasta que vale: nunca se cambia en silencio por otra.
      var hoy = Cuaderno.diaDe(Date.now()), porDefecto = Cuaderno.finDeCursoPorDefecto(hoy), pega = "";
      for (;;) {
        var fin = preguntar_(pega + "¿Qué día acaba este curso? Ese día el programa empezará a recordarte que toca cerrarlo y borrar el libro. Escríbelo como 30/09/" + porDefecto.slice(0, 4) + ".", "el " + porDefecto.slice(8) + "/" + porDefecto.slice(5, 7) + "/" + porDefecto.slice(0, 4));
        if (fin === null) return;
        if (fin.indexOf("el ") === 0) { opciones.fin = porDefecto; break; }
        try { opciones.fin = Cuaderno.leerFinDeCurso(fin, hoy); break; } catch (err) { pega = String(err.message) + "\n\n"; }
      }
    }
    var r = Cuaderno.preparar(entorno_(), opciones);
    if (r.copia) {
      if (!confirmar_("Este libro es una copia de otro: tiene usuarios, pero no sus secretos, así que ninguna contraseña vale.\n\n" +
        "¿Genero secretos nuevos? Después tendrás que usar «Volver a generar las tarjetas» en cada clase.")) return;
      r = Cuaderno.preparar(entorno_(), { aceptarCopia: true });
    }
    try { programarResumenDeNoche_(); } catch (x) { /* sin permiso para programar: el resumen se actualiza desde el menú */ }
    decir_((r.creadas.length ? "Pestañas creadas: " + r.creadas.join(", ") + ".\n" : "Las pestañas ya estaban.\n") +
      (r.secretos ? "Secretos del libro generados.\n" : "") + "Fin de curso: " + r.fin + ". Ese día el programa te recordará que toca cerrar el curso y borrar el libro; los dispositivos no borran nada hasta que tú lo cierres. Si no es ese día, cámbialo en la página del maestro, pestaña «Fin de curso».\n\n" +
      "Siguiente paso: sigue la guía de montaje desde el paso 5 (publicar la puerta). Las clases se dan de alta después, desde la página del maestro.");
  });
}

function menuNuevaClase() {
  conAviso_(function () {
    var grupo = preguntar_("Grupo de la clase, como 5B. Sin nombres de alumnos ni del colegio. Tiene que ser un grupo-clase entero.");
    if (!grupo) return;
    var curso = preguntar_("Curso: un número del 1 al 6.");
    if (!curso) return;
    var alumnos = preguntar_("¿Cuántos alumnos? Se crean dos tarjetas más, de reserva.");
    if (!alumnos) return;
    var datos = { grupo: grupo, curso: curso, alumnos: Number(alumnos) };
    var avisos = Cuaderno.avisosDeClaseNueva(entorno_(), datos);
    if (avisos.length && !confirmar_(avisos.join("\n\n"))) return;
    datos.confirmada = true;
    var r = Cuaderno.nuevaClase(entorno_(), datos);
    ensenarTarjetas_(r);   // lo primero: las contraseñas solo se pueden enseñar ahora
    ponerCasillas_();
  });
}

function menuAnadirAlumnos() {
  conAviso_(function () {
    var aula = aulaActiva_();
    if (!aula) return;
    var cuantos = preguntar_("¿Cuántos alumnos añado a la clase " + aula + "?");
    if (!cuantos) return;
    var r = Cuaderno.anadirAlumnos(entorno_(), { aula: aula, cuantos: Number(cuantos) });
    ensenarTarjetas_(r);   // lo primero: las contraseñas solo se pueden enseñar ahora
    ponerCasillas_();
  });
}

function menuRegenerarTarjetas() {
  conAviso_(function () {
    var aula = aulaActiva_();
    if (!aula) return;
    if (!confirmar_("Voy a dar contraseñas nuevas a toda la clase " + aula + ". Los usuarios no cambian: cada niño sigue siendo el mismo usuario, " +
      "con otra contraseña. Las tarjetas anteriores dejarán de valer, y las nuevas NO llevan número: se reparten por USUARIO, mirando tu llave. ¿Sigo?")) return;
    ensenarTarjetas_(Cuaderno.regenerarTarjetas(entorno_(), { aula: aula }));
  });
}

function menuQuitarClase() {
  conAviso_(function () {
    var aula = aulaActiva_();
    if (!aula) return;
    if (!confirmar_("Voy a quitar la clase " + aula + ". Si nadie ha jugado en ella, la borro entera (con sus usuarios). " +
      "Si alguien ha jugado, no borro nada: la archivo, deja de admitir entradas y sus notas se quedan en el libro. ¿Sigo?")) return;
    var r = Cuaderno.quitarClase(entorno_(), { aula: aula });
    decir_(r.borrada ? "Clase " + aula + " borrada, con sus " + r.usuarios + " usuarios. Nadie había jugado en ella."
      : "En la clase " + aula + " ya se había jugado: no he borrado nada. Queda archivada (estado «cerrada» en la pestaña Clases). Para abrirla otra vez, escribe «abierta» en esa celda.");
  });
}

function menuCambiarFin() {
  conAviso_(function () {
    var estado = Cuaderno.estadoDelLibro(entorno_());
    var fin = preguntar_("El fin de curso es el " + estado.fin + ": ese día el programa te recuerda que toca cerrar el curso y borrar el libro. ¿Qué día nuevo pongo? Escríbelo como 30/09/2027.");
    if (!fin) return;
    var r;
    try { r = Cuaderno.cambiarFin(entorno_(), { fin: fin }); } catch (err) {
      // Una fecha a menos de un mes se pregunta antes de guardarla.
      if (!err || !err.pideConfirmacion) throw err;
      if (!confirmar_(String(err.message))) return;
      r = Cuaderno.cambiarFin(entorno_(), { fin: fin, confirmada: true });
    }
    decir_("Fin de curso: " + r.fin + ". Ese día el programa te recordará que toca cerrar el curso. Los dispositivos solo borran lo suyo cuando tú cierras el curso.");
  });
}

function menuTrimestres() {
  conAviso_(function () {
    var aula = aulaActiva_();
    if (!aula) return;
    var t1 = preguntar_("Clase " + aula + ". ¿Qué día acaba el PRIMER trimestre? Escríbelo como 22/12/2026.");
    if (!t1) return;
    var t2 = preguntar_("¿Y qué día acaba el SEGUNDO trimestre? Escríbelo como 19/03/2027.");
    if (!t2) return;
    var r = Cuaderno.ponerTrimestres(entorno_(), { aula: aula, t1: t1, t2: t2 });
    decir_("Clase " + aula + ": el primer trimestre acaba el " + r.t1 + " y el segundo el " + r.t2 + ". Lo que venga después es del tercero.");
  });
}

function menuNuevaClave() {
  conAviso_(function () {
    var usuario = usuarioActivo_();
    if (!usuario) return;
    if (!confirmar_("Voy a dar una contraseña nueva a " + usuario + ". La antigua dejará de valer ahora mismo. " +
      "No lo hagas con la pizarra digital encendida. ¿Sigo?")) return;
    var r = Cuaderno.nuevaClave(entorno_(), { usuario: usuario });
    decir_("Contraseña nueva de " + r.usuario + ":\n\n" + r.clave + "\n\nSolo se enseña esta vez. Apúntala en tu copia.");
  });
}

function menuDesbloquearClase() {
  conAviso_(function () {
    var aula = aulaActiva_();
    if (!aula) return;
    var n = Cuaderno.desbloquearClase(entorno_(), { aula: aula });
    decir_("Desbloqueados los " + n + " usuarios de la clase " + aula + ".");
  });
}

function menuEnlaces() {
  conAviso_(function () {
    var aula = aulaActiva_();
    if (!aula) return;
    var puerta = direccionDeLaPuerta_() || preguntar_("Pega la dirección de la puerta (la que termina en /exec).");
    if (!puerta) return;
    var juego = preguntar_("Pega la dirección del juego (la página que abren los alumnos).");
    if (!juego) return;
    var r = Cuaderno.enlacesDeClase(entorno_(), { aula: aula, puerta: puerta, juego: juego });
    decir_("ENLACE DEL AULA (no se le da a nadie: lo abres tú una vez en cada dispositivo del aula):\n" + r.delAula +
      "\n\nENLACE PARA FAMILIAS (solo por el canal oficial del centro):\n" + r.paraFamilias +
      "\n\nLa puerta termina en …" + r.finalDeLaPuerta);
  });
}

function menuCopiaDeAlumno() {
  conAviso_(function () {
    var usuario = usuarioActivo_();
    if (!usuario) return;
    var r = Cuaderno.copiaDeAlumno(entorno_(), { usuario: usuario });
    decir_("He creado la pestaña «" + r.pestana + "» con " + r.filas + " filas. Bórrala cuando la hayas entregado.");
  });
}

function menuBorrarAlumno() {
  conAviso_(function () {
    var usuario = usuarioActivo_();
    if (!usuario) return;
    if (!confirmar_("Voy a borrar todas las filas de " + usuario + " en todas las pestañas. No se puede deshacer. " +
      "¿Has pasado ya a Séneca lo que cuente?")) return;
    var r = Cuaderno.borrarAlumno(entorno_(), { usuario: usuario });
    var total = 0;
    Object.keys(r.borradas).forEach(function (k) { total += r.borradas[k]; });
    decir_("Borradas " + total + " filas de " + usuario + ".\n\nQueda por hacer a mano:\n" +
      r.pasos.map(function (p, i) { return (i + 1) + ". " + p; }).join("\n"));
  });
}

function menuActualizarResumen() {
  conAviso_(function () {
    decir_(Cuaderno.actualizarResumen(entorno_()).mensaje);
  });
}

function menuRitmo() {
  conAviso_(function () {
    var estado = Cuaderno.estadoDelLibro(entorno_());
    var ritmo = preguntar_("Segundos entre dos envíos de cada dispositivo. Ahora: " + estado.ritmo + ". Si la hoja va lenta, súbelo.");
    if (!ritmo) return;
    decir_("Ritmo: un envío cada " + Cuaderno.ponerRitmo(entorno_(), { ritmo: Number(ritmo) }) + " segundos. Los juegos lo sabrán en su próximo envío.");
  });
}

function menuCredencialNueva() {
  conAviso_(function () {
    if (!confirmar_("Voy a generar otra credencial de aula. Los dispositivos del aula pasarán a contar como «casa» hasta que " +
      "vuelvas a abrir en cada uno el enlace del aula nuevo. ¿Sigo?")) return;
    Cuaderno.credencialNueva(entorno_());
    decir_("Hecho. Saca los enlaces nuevos con Cuaderno → Enlaces de esta clase.");
  });
}

function menuCerrarSesiones() {
  conAviso_(function () {
    if (!confirmar_("Todos los alumnos que estén dentro tendrán que volver a entrar, y lo que tuvieran pendiente esperará a que lo hagan. ¿Sigo?")) return;
    Cuaderno.cerrarSesiones(entorno_());
    decir_("Hecho. Todos los pases y resguardos han dejado de valer.");
  });
}

function menuLlenarDePrueba() {
  conAviso_(function () {
    if (!confirmar_("Voy a meter un curso entero inventado en este libro, para medir cómo va cuando está lleno. " +
      "Solo funciona en un libro de prueba. ¿Sigo?")) return;
    var r = Cuaderno.llenarDePrueba(entorno_(), {});
    decir_("Libro lleno de prueba: " + r.Notas + " notas, " + r.Destrezas + " destrezas, " + r.Sesiones + " sesiones, " +
      r.Evidencias + " evidencias y " + r.Partidas + " partidas inventadas.");
  });
}

function menuCerrarCurso() {
  conAviso_(function () {
    if (!confirmar_("Voy a cerrar el curso: la puerta dejará de admitir nada y los dispositivos borrarán lo que tengan del cuaderno. " +
      "¿Están ya las notas en Séneca?")) return;
    Cuaderno.cerrarCurso(entorno_(), {});
    decir_("Curso cerrado. Quedan los pasos a mano: archivar la implementación en Apps Script, borrar este libro entero y vaciar " +
      "la papelera, borrar cualquier copia o descarga y destruir tu hoja de contraseñas (tu llave).");
  });
}

/* ── La página de tarjetas ──────────────────────────────────────
   Se abre en un cuadro dentro de la hoja, una sola vez: el programa no guarda las contraseñas y no puede volver
   a enseñarlas. No lleva ningún nombre. */
function sinMarcas_(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function paginaDeTarjetas_(datos, finalDeLaPuerta) {
  // Solo las tarjetas de una clase recién creada llevan número. Las demás (contraseñas nuevas, alumnos añadidos)
  // van por orden de usuario: el libro no sabe qué número tenía cada una.
  var numeradas = datos.numeradas !== false && datos.tarjetas.every(function (t) { return t.tarjeta > 0; });
  var todas = datos.tarjetas.map(function (t) { return { titulo: numeradas ? "Tarjeta " + t.tarjeta : datos.soloClaves ? "Contraseña nueva" : "Tarjeta añadida", usuario: t.usuario, clave: t.clave }; });
  if (datos.pantalla) todas.push({ titulo: "Pantalla de la clase", usuario: datos.pantalla.usuario, clave: datos.pantalla.clave });
  var puerta = finalDeLaPuerta ? "<p class='puerta'>Puerta: …" + sinMarcas_(finalDeLaPuerta) + "</p>" : "";
  var tarjetas = todas.map(function (t) {
    return "<div class='tarjeta'><p class='num'>" + sinMarcas_(t.titulo) + "</p><p>Usuario: <b>" + sinMarcas_(t.usuario) +
      "</b></p><p>Contraseña: <b>" + sinMarcas_(t.clave) + "</b></p>" + puerta + "</div>";
  }).join("");
  var filas = todas.map(function (t) {
    return "<tr><td>" + sinMarcas_(t.titulo) + "</td><td>" + sinMarcas_(t.usuario) + "</td><td>" + sinMarcas_(t.clave) + "</td></tr>";
  }).join("");
  var paraLaLlave = datos.tarjetas.map(function (t) { return (numeradas ? t.tarjeta : "") + "\t" + t.usuario + "\t" + datos.aula; }).join("\n");
  var conClaves = datos.tarjetas.map(function (t) { return (numeradas ? t.tarjeta : "") + "\t" + t.usuario + "\t" + datos.aula + "\t" + t.clave; }).join("\n");
  var pie = numeradas ? "La tarjeta 1 es para el número 1 de lista. Guarda esta hoja bajo llave."
    : datos.soloClaves ? "Los usuarios no cambian, solo las contraseñas. Reparte por USUARIO mirando tu llave, no por número de tarjeta. Si nunca llegaste a repartir las anteriores, esta hoja es tu llave: reparte como quieras y apunta al lado de cada usuario de quién es. Guarda esta hoja bajo llave."
      : "Estas tarjetas no llevan número. Apunta a mano de quién es cada una. Guarda esta hoja bajo llave.";
  return "<!doctype html><html lang='es'><head><meta charset='utf-8'><style>" +
    "body{font-family:sans-serif;font-size:14px}button{margin:4px 4px 12px 0;padding:6px 10px}" +
    ".tarjeta{display:inline-block;width:44%;margin:4px;padding:8px;border:1px dashed #555;page-break-inside:avoid}" +
    ".tarjeta p{margin:3px 0}.num{color:#555}.puerta{font-size:11px;color:#555}" +
    "table{border-collapse:collapse}td,th{border:1px solid #888;padding:3px 8px}" +
    "@media print{.no-imprimir{display:none}body.maestro #tarjetas{display:none}body.alumnos #copia{display:none}}" +
    "</style></head><body>" +
    "<div class='no-imprimir'><p><b>Clase " + sinMarcas_(datos.aula) + ".</b> Esta página se enseña una sola vez. " +
    "Imprime las tarjetas y tu copia ahora, en el centro, y no la guardes como archivo.</p>" +
    "<button onclick=\"document.body.className='alumnos';window.print()\">Imprimir tarjetas</button>" +
    "<button onclick=\"document.body.className='maestro';window.print()\">Imprimir hoja del maestro</button>" +
    "<button onclick=\"copiar()\">Copiar para la llave</button>" +
    "<label><input type='checkbox' id='conClaves'> con la contraseña (quedará escrita donde lo pegues)</label>" +
    "<p id='dicho'></p></div>" +
    "<div id='tarjetas'>" + tarjetas + "</div>" +
    "<div id='copia'><h3>Hoja del maestro · clase " + sinMarcas_(datos.aula) + "</h3><table><tr><th>Tarjeta</th><th>Usuario</th><th>Contraseña</th></tr>" + filas + "</table>" +
    "<p>" + sinMarcas_(pie) + "</p></div>" +
    "<textarea id='sin' hidden>" + sinMarcas_(paraLaLlave) + "</textarea><textarea id='con' hidden>" + sinMarcas_(conClaves) + "</textarea>" +
    "<script>function copiar(){var t=document.getElementById(document.getElementById('conClaves').checked?'con':'sin').value;" +
    "navigator.clipboard.writeText(t).then(function(){document.getElementById('dicho').textContent='Copiado: tarjeta, usuario y aula. Pégalo en una hoja de cálculo tuya que no sea este libro.';}," +
    "function(){document.getElementById('dicho').textContent='No he podido copiar. Usa la hoja del maestro.';});}</script>" +
    "</body></html>";
}
function ensenarTarjetas_(datos) {
  try {
    var puerta = direccionDeLaPuerta_().replace(/\/(exec|dev)$/, "");
    var pagina = HtmlService.createHtmlOutput(paginaDeTarjetas_(datos, puerta.slice(-3))).setWidth(720).setHeight(560);
    SpreadsheetApp.getUi().showModalDialog(pagina, "Tarjetas de la clase " + datos.aula);
  } catch (x) {
    // Si el cuadro no se puede abrir, las contraseñas no se pierden: se enseñan en un aviso sencillo.
    var lineas = datos.tarjetas.map(function (t) { return (t.tarjeta > 0 ? "Tarjeta " + t.tarjeta + ": " : "") + t.usuario + " / " + t.clave; });
    if (datos.pantalla) lineas.push("Pantalla de la clase: " + datos.pantalla.usuario + " / " + datos.pantalla.clave);
    decir_("Clase " + datos.aula + ". Apunta ahora las tarjetas: no se pueden volver a enseñar.\n\n" + lineas.join("\n"));
  }
}
