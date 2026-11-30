// Unas hojas de mentira: imitan las funciones de Google que usa el programa de la hoja, para ejecutar en Node
// el archivo .gs de verdad (el que se pega en Apps Script). Heredan la idea de tests/doble-google.mjs de
// Educación Física y le añaden lo que el diseño pide (apartado 14):
//   1. Un cerrojo de verdad, y un error si se escribe en una pestaña sin tenerlo cogido.
//   2. Un gancho («alTocar») que deja colar otra petición completa cada vez que el programa toca la hoja.
//   3. Escrituras que las otras peticiones no ven hasta que el programa las da por hechas (flush) o termina.
//   4. Memoria rápida que caduca y que puede perder datos, caja de secretos y generador de identificadores.
//   5. El tope de 50.000 caracteres por celda.
//   6. Celdas «escritas a mano» (teclear): una fecha, un número, un «Sí » con espacio.
// NO es Google: pasar estas pruebas no dice nada del servicio real.
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import vm from "node:vm";

const ZONA = "Europe/Madrid";
const NUMERO = /^[+-]?(\d+([.,]\d+)?|\d*\.\d+)$/;
const FECHA = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?$|^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;

function enZona(ms) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: ZONA, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(ms));
}
// La fecha que Hojas guardaría si alguien teclea ese día y esa hora en un libro con la zona de España.
function fechaTecleada(a, m, d, h, mi) {
  const comoUtc = Date.UTC(a, m - 1, d, h || 0, mi || 0);
  const visto = enZona(comoUtc), p = /(\d+)-(\d+)-(\d+) (\d+):(\d+)/.exec(visto);
  const desfase = Date.UTC(+p[1], +p[2] - 1, +p[3], +p[4], +p[5]) - comoUtc;
  return new Date(comoUtc - desfase);
}
// Lo que Hojas hace con un valor que entra en una celda que NO es «texto sin formato».
function convertir(valor, formato) {
  if (typeof valor !== "string") return { valor };
  if (valor.length > 50000) throw new Error("Tu entrada contiene más de 50.000 caracteres en una sola celda.");
  if (valor.startsWith("'")) return { valor: valor.slice(1) };
  if (formato === "@") return { valor };
  if (valor.startsWith("=") || valor.startsWith("+")) return { valor: "#ERROR!", formula: valor };
  const s = valor.trim();
  if (NUMERO.test(s)) return { valor: Number(s.replace(",", ".")) };
  const f = FECHA.exec(s);
  if (f) return { valor: f[1] ? fechaTecleada(+f[1], +f[2], +f[3], +(f[4] || 0), +(f[5] || 0)) : fechaTecleada(+f[8], +f[7], +f[6]) };
  if (/^(true|false|verdadero|falso)$/i.test(s)) return { valor: /^(true|verdadero)$/i.test(s) };
  return { valor };
}

const estadoVacio = () => ({ celdas: new Map(), formatos: new Map(), formulas: new Map(), filas: 1000, columnas: 26, congeladas: 0 });
const copiaDe = e => ({ celdas: new Map(e.celdas), formatos: new Map(e.formatos), formulas: new Map(e.formulas), filas: e.filas, columnas: e.columnas, congeladas: e.congeladas });
// Mueve las celdas de una hoja: «mover(fila, columna)» devuelve la nueva posición o null si la celda desaparece.
function recolocar(estado, mover) {
  for (const nombre of ["celdas", "formatos", "formulas"]) {
    const nuevo = new Map();
    for (const [clave, v] of estado[nombre]) {
      const [r, c] = clave.split(",").map(Number), destino = mover(r, c);
      if (destino) nuevo.set(destino[0] + "," + destino[1], v);
    }
    estado[nombre] = nuevo;
  }
}

class Hoja {
  constructor(doble, nombre) { this.doble = doble; this.nombre = nombre; this.firme = estadoVacio(); this.color = null; this.casillas = new Set(); }
  // Lo que ve la petición en curso: sus propias escrituras sin asentar o, si no tiene, lo que está dado por hecho.
  ver(op) { this.doble.tocar(op || "leer", this.nombre); const ej = this.doble.actual(); return (ej && ej.vistas.get(this)) || this.firme; }
  paraEscribir(op) {
    this.doble.tocar(op || "escribir", this.nombre);
    const ej = this.doble.actual();
    if (!ej) return this.firme;   // la prueba toca la hoja directamente, como el maestro con el ratón
    if (this.doble.exigirCerrojo && this.doble.cerrojos.programa.duenio !== ej.id) throw new Error("Escritura en la pestaña " + this.nombre + " sin tener cogido el cerrojo del programa");
    if (!ej.vistas.has(this)) ej.vistas.set(this, copiaDe(this.firme));
    this.doble.escrituras++;
    return ej.vistas.get(this);
  }
  getName() { return this.nombre; }
  getMaxRows() { return this.ver("tamano").filas; }
  getMaxColumns() { return this.ver("tamano").columnas; }
  getLastRow() { let u = 0; for (const [k, v] of this.ver("tamano").celdas) if (v !== "") u = Math.max(u, Number(k.split(",")[0])); return u; }
  getLastColumn() { let u = 0; for (const [k, v] of this.ver("tamano").celdas) if (v !== "") u = Math.max(u, Number(k.split(",")[1])); return u; }
  insertRowsAfter(despues, n) { this.paraEscribir().filas += n; return this; }
  insertColumnsAfter(despues, n) {
    const e = this.paraEscribir();
    recolocar(e, (r, c) => [r, c > despues ? c + n : c]);
    e.columnas += n;
    return this;
  }
  insertColumnBefore(antes) {
    const e = this.paraEscribir();
    recolocar(e, (r, c) => [r, c >= antes ? c + 1 : c]);
    e.columnas += 1;
    return this;
  }
  deleteRow(fila) {
    const e = this.paraEscribir();
    recolocar(e, (r, c) => (r === fila ? null : [r > fila ? r - 1 : r, c]));
    e.filas -= 1;
    return this;
  }
  setFrozenRows(n) { this.paraEscribir().congeladas = n; return this; }
  setTabColor(color) { this.color = color; return this; }
  getActiveRange() { return this.getRange(this.filaActiva || 1, 1); }
  getRange(fila, columna, filas = 1, columnas = 1) {
    const hoja = this, tam = this.ver("tamano");
    if (fila < 1 || columna < 1 || filas < 1 || columnas < 1 || fila + filas - 1 > tam.filas || columna + columnas - 1 > tam.columnas) {
      throw new Error(`Las coordenadas del intervalo están fuera de las dimensiones de la hoja ${this.nombre}: ${fila},${columna} ${filas}x${columnas}`);
    }
    const cada = hacer => { for (let r = 0; r < filas; r++) for (let c = 0; c < columnas; c++) hacer(`${fila + r},${columna + c}`, r, c); };
    return {
      getRow: () => fila,
      getSheet: () => hoja,
      getValues() {
        const e = hoja.ver();
        hoja.doble.lecturas++;
        return Array.from({ length: filas }, (_, r) => Array.from({ length: columnas }, (_, c) => { const v = e.celdas.get(`${fila + r},${columna + c}`); return v === undefined ? "" : v; }));
      },
      getValue() { return this.getValues()[0][0]; },
      setValues(valores) {
        if (valores.length !== filas || valores.some(l => l.length !== columnas)) throw new Error("El número de filas o de columnas de los datos no coincide con el del intervalo");
        const e = hoja.paraEscribir();
        cada((clave, r, c) => {
          const out = convertir(valores[r][c], e.formatos.get(clave));
          e.celdas.set(clave, out.valor);
          if (out.formula) e.formulas.set(clave, out.formula); else e.formulas.delete(clave);
        });
        return this;
      },
      setNumberFormat(formato) { const e = hoja.paraEscribir("formato"); cada(clave => e.formatos.set(clave, formato)); return this; },
      setNumberFormats(formatos) {
        if (formatos.length !== filas || formatos.some(l => l.length !== columnas)) throw new Error("El número de filas o de columnas de los formatos no coincide con el del intervalo");
        const e = hoja.paraEscribir("formato");
        cada((clave, r, c) => e.formatos.set(clave, formatos[r][c]));
        return this;
      },
      insertCheckboxes() {
        const e = hoja.paraEscribir("formato");
        cada(clave => { hoja.casillas.add(clave); if (e.celdas.get(clave) === undefined || e.celdas.get(clave) === "") e.celdas.set(clave, false); });
        return this;
      },
    };
  }
  /* ── Para las pruebas ── */
  // Lo que pasa cuando el maestro escribe en una celda con el teclado (fuera de cualquier petición).
  teclear(fila, columna, valor) {
    const clave = fila + "," + columna, out = convertir(valor, this.firme.formatos.get(clave));
    this.firme.celdas.set(clave, out.valor);
    if (out.formula) this.firme.formulas.set(clave, out.formula);
  }
  // La tabla tal como se vería, cabecera incluida.
  matriz() {
    const e = this.firme;
    let filas = 0, columnas = 0;
    for (const [k, v] of e.celdas) if (v !== "") { const [r, c] = k.split(",").map(Number); filas = Math.max(filas, r); columnas = Math.max(columnas, c); }
    return Array.from({ length: filas }, (_, r) => Array.from({ length: columnas }, (_, c) => { const v = e.celdas.get(`${r + 1},${c + 1}`); return v === undefined ? "" : v; }));
  }
  formulas() { return [...this.firme.formulas.values()]; }
  // El maestro ordena la tabla al revés (la cabecera se queda arriba).
  invertirFilas() { const ultima = this.matriz().length; recolocar(this.firme, (r, c) => [r === 1 ? 1 : ultima + 2 - r, c]); }
  // El maestro inserta una columna suya en medio.
  insertarColumnaAMano(posicion, titulo) { recolocar(this.firme, (r, c) => [r, c >= posicion ? c + 1 : c]); this.firme.columnas++; this.firme.celdas.set("1," + posicion, titulo); }
  columnaDe(nombre) { return (this.matriz()[0] || []).indexOf(nombre) + 1; }
}

export function googleDeMentira(opciones = {}) {
  const hojas = new Map(), pila = [];
  let serie = 0, uuids = 0;
  const doble = {
    ahora: opciones.ahora ?? Date.UTC(2027, 0, 12, 8, 0, 0),
    exigirCerrojo: true,
    alTocar: null,              // function (operación, pestaña): las pruebas cuelan aquí otra petición
    lecturas: 0, escrituras: 0,
    faltas: [],                 // cosas que el programa no debería hacer (soltar el cerrojo sin asentar…)
    actual: () => pila[pila.length - 1] || null,
    tocar(op, nombre) { if (doble.alTocar && pila.length) doble.alTocar(op, nombre); },
    cerrojos: { programa: { duenio: null }, usuario: { duenio: null } },
    asentar(ej) { for (const [hoja, vista] of ej.vistas) hoja.firme = vista; ej.vistas.clear(); },
    // Ejecuta una función como una petición de Google: con sus escrituras aparte y sus cerrojos.
    ejecutar(tarea) {
      const ej = { id: ++serie, vistas: new Map() };
      pila.push(ej);
      try { return tarea(); } finally {
        doble.asentar(ej);
        for (const c of Object.values(doble.cerrojos)) if (c.duenio === ej.id) c.duenio = null;
        pila.pop();
      }
    },
    hoja: nombre => hojas.get(nombre) || null,
    hojas,
    propiedades: new Map(),
    memoria: new Map(),
    perderMemoria() { doble.memoria.clear(); },
    disparadores: [],
    direccion: opciones.direccion ?? "",
    ui: { menus: [], dichos: [], dialogos: [], respuestas: [] },
    // Quién está usando el programa (Session). Por defecto, el dueño del libro: la misma cuenta con la que se
    // ejecuta. «activa» vacía es lo que da Google cuando no puede decir quién es (alguien sin cuenta, otra cuenta
    // en una implementación que se ejecuta como el dueño). «fallar» hace que pedir el correo lance un error.
    permisosPedidos: 0,
    cuentas: Object.assign({ activa: "duena-del-libro@ejemplo.invalid", efectiva: "duena-del-libro@ejemplo.invalid", fallar: false }, opciones.cuentas || {}),
    hojaActiva: null,
  };
  const libro = {
    getSheetByName: nombre => hojas.get(nombre) || null,
    insertSheet(nombre) { if (hojas.has(nombre)) throw new Error("Ya existe una hoja con el nombre " + nombre); const h = new Hoja(doble, nombre); hojas.set(nombre, h); return h; },
    getSheets: () => [...hojas.values()],
    getSpreadsheetTimeZone: () => ZONA,
    getActiveSheet: () => doble.hojaActiva || [...hojas.values()][0],
  };
  const cerrojoDe = c => ({
    tryLock() { const ej = doble.actual(), yo = ej ? ej.id : 0; if (c.duenio !== null && c.duenio !== yo) return false; c.duenio = yo; return true; },
    releaseLock() {
      const ej = doble.actual(), yo = ej ? ej.id : 0;
      if (c.duenio !== yo) return;
      if (c === doble.cerrojos.programa && ej && ej.vistas.size) doble.faltas.push("Se ha soltado el cerrojo del programa con escrituras sin asentar");
      c.duenio = null;
    },
    hasLock() { const ej = doble.actual(); return c.duenio === (ej ? ej.id : 0); },
  });
  const Boton = { OK: "OK", CANCEL: "CANCEL", YES: "YES", NO: "NO", CLOSE: "CLOSE" };
  const ui = {
    Button: Boton,
    ButtonSet: { OK: "OK", OK_CANCEL: "OK_CANCEL", YES_NO: "YES_NO" },
    createMenu(nombre) {
      const menu = { nombre, elementos: [] };
      // Un submenú se apunta con sus líneas dentro del menú, cada una con el nombre del submenú.
      const cadena = { menu, addItem(titulo, funcion) { menu.elementos.push({ titulo, funcion }); return cadena; }, addSeparator: () => cadena,
        addSubMenu(otro) { otro.menu.elementos.forEach(e => menu.elementos.push({ ...e, submenu: otro.menu.nombre })); return cadena; },
        addToUi() { doble.ui.menus.push(menu); } };
      return cadena;
    },
    // Las respuestas del maestro se dejan preparadas en doble.ui.respuestas; sin ninguna, contesta «sí» y vacío.
    alert(titulo, texto, botones) { doble.ui.dichos.push(texto === undefined ? titulo : texto); return botones === "YES_NO" ? (doble.ui.respuestas.length ? doble.ui.respuestas.shift() : Boton.YES) : Boton.OK; },
    prompt(titulo, texto) {
      doble.ui.dichos.push(texto);
      const r = doble.ui.respuestas.length ? doble.ui.respuestas.shift() : null;
      return { getSelectedButton: () => (r === null ? Boton.CANCEL : Boton.OK), getResponseText: () => (r === null ? "" : String(r)) };
    },
    showModalDialog(pagina, titulo) { doble.ui.dialogos.push({ titulo, contenido: pagina.getContent() }); },
  };
  const globales = {
    SpreadsheetApp: { getActiveSpreadsheet: () => libro, flush() { const ej = doble.actual(); if (ej) doble.asentar(ej); }, getUi: () => ui },
    ContentService: { MimeType: { JSON: "application/json", TEXT: "text/plain" }, createTextOutput: texto => ({ tipo: "", setMimeType(t) { this.tipo = t; return this; }, getContent: () => texto, getMimeType() { return this.tipo; } }) },
    HtmlService: {
      createHtmlOutput: contenido => {
        const salida = { esHtml: true, titulo: "", metas: [],
          setWidth() { return salida; }, setHeight() { return salida; },
          setTitle(t) { salida.titulo = String(t); return salida; }, getTitle: () => salida.titulo,
          addMetaTag(nombre, valor) { salida.metas.push({ nombre: String(nombre), valor: String(valor) }); return salida; },
          getContent: () => contenido };
        return salida;
      },
    },
    Session: {
      getActiveUser: () => ({ getEmail() { if (doble.cuentas.fallar) throw new Error("No se puede saber quién es"); return doble.cuentas.activa; } }),
      getEffectiveUser: () => ({ getEmail() { if (doble.cuentas.fallar) throw new Error("No se puede saber quién es"); return doble.cuentas.efectiva; } }),
    },
    LockService: { getScriptLock: () => cerrojoDe(doble.cerrojos.programa), getUserLock: () => (opciones.sinCerrojoDeUsuario ? null : cerrojoDe(doble.cerrojos.usuario)), getDocumentLock: () => null },
    CacheService: {
      getScriptCache: () => ({
        get(clave) { doble.tocar("memoria", clave); const x = doble.memoria.get(clave); if (!x) return null; if (x.hasta <= doble.ahora) { doble.memoria.delete(clave); return null; } return x.valor; },
        put(clave, valor, segundos = 600) {
          if (typeof valor !== "string") throw new Error("La memoria rápida solo guarda textos");
          if (clave.length > 250 || valor.length > 100000) throw new Error("Argumento demasiado grande para la memoria rápida");
          if (segundos > 21600) throw new Error("La memoria rápida no guarda nada más de 6 horas");
          doble.memoria.set(clave, { valor, hasta: doble.ahora + segundos * 1000 });
        },
        remove(clave) { doble.memoria.delete(clave); },
      }),
    },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperties: () => Object.fromEntries(doble.propiedades),
        getProperty: n => (doble.propiedades.has(n) ? doble.propiedades.get(n) : null),
        setProperty(n, v) { doble.propiedades.set(n, String(v)); return this; },
        deleteProperty(n) { doble.propiedades.delete(n); return this; },
      }),
    },
    Utilities: {
      getUuid: () => (opciones.azarFijo ? "00000000-0000-4000-8000-" + String(++uuids).padStart(12, "0") : randomUUID()),
      formatDate(fecha, zona, formato) {
        if (zona !== ZONA || formato !== "yyyy-MM-dd HH:mm") throw new Error("La hoja de mentira solo sabe dar formato «yyyy-MM-dd HH:mm» en la zona de España");
        return enZona(fecha.getTime());
      },
    },
    ScriptApp: {
      getProjectTriggers: () => doble.disparadores.map(d => ({ getHandlerFunction: () => d.funcion })),
      newTrigger(funcion) {
        const d = { funcion };
        const cadena = { timeBased: () => cadena, everyDays(n) { d.dias = n; return cadena; }, atHour(h) { d.hora = h; return cadena; }, create() { doble.disparadores.push(d); return d; } };
        return cadena;
      },
      getService: () => ({ getUrl: () => doble.direccion }),
      // Volver a pedir los permisos que falten (Google deja darlos uno a uno). Aquí solo se cuenta cuántas veces se pide.
      AuthMode: { FULL: "FULL" },
      requireAllScopes(modo) { if (modo !== "FULL") throw new Error("Modo de permisos inesperado"); doble.permisosPedidos += 1; },
    },
  };
  // El reloj del programa es el de la hoja de mentira, para que las pruebas puedan moverlo.
  class Fecha extends Date { static now() { return doble.ahora; } }
  globales.Date = Fecha;
  doble.globales = globales;
  doble.libro = libro;
  doble.avanzar = ms => { doble.ahora += ms; };
  // Las filas de una pestaña como objetos por cabecera (lo dado por hecho), para comprobar en las pruebas.
  doble.tabla = nombre => {
    const h = hojas.get(nombre);
    if (!h) return [];
    const m = h.matriz(), cabecera = (m[0] || []).map(String);
    return m.slice(1).filter(f => f.some(v => v !== "")).map(f => Object.assign(Object.fromEntries(cabecera.map((c, i) => [c, f[i]])), { _cruda: f }));
  };
  return doble;
}

// Carga un archivo .gs sobre unas hojas de mentira y devuelve sus funciones.
// Cada llamada a post, get o llamar se ejecuta como una petición de Google aparte.
export function cargarGs(archivo, doble = googleDeMentira()) {
  const contexto = vm.createContext({ ...doble.globales, console });
  vm.runInContext(readFileSync(archivo, "utf8"), contexto, { filename: archivo });
  const limpio = x => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
  return {
    doble, contexto,
    post: cuerpo => doble.ejecutar(() => JSON.parse(contexto.doPost({ postData: { contents: typeof cuerpo === "string" ? cuerpo : JSON.stringify(cuerpo) } }).getContent())),
    get: () => doble.ejecutar(() => JSON.parse(contexto.doGet({ parameter: {} }).getContent())),
    // doGet con lo que se quiera como «e» (por ejemplo, { parameter: { pagina: "maestro" } }). Devuelve lo que
    // contesta tal cual: { html, titulo, metas, contenido } si es una página, o { tipo, contenido } si es texto.
    getCrudo: e => doble.ejecutar(() => {
      const r = contexto.doGet(e);
      return r && r.esHtml ? { html: true, titulo: r.getTitle(), metas: r.metas.slice(), contenido: r.getContent() } : { html: false, tipo: r.getMimeType(), contenido: r.getContent() };
    }),
    // Llama a una función del archivo (del menú, por ejemplo) como lo haría Google.
    llamar: (nombre, ...args) => doble.ejecutar(() => limpio(contexto[nombre](...args))),
    // Llama a una función del núcleo con el entorno de Google, como hace el menú.
    cuaderno: (nombre, datos) => doble.ejecutar(() => limpio(contexto.Cuaderno[nombre](contexto.entorno_(), datos))),
  };
}
