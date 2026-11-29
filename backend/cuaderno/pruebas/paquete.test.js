// El archivo que se pega en Apps Script tiene que ser exactamente lo que sale del núcleo y del adaptador.
// Si alguien cambia el código y no vuelve a empaquetar, esta prueba falla.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import vm from "node:vm";
import { empaquetar, RUTA_DEL_PAQUETE } from "../herramientas/empaquetar.js";

const paquete = readFileSync(RUTA_DEL_PAQUETE, "utf8");
const carpetaDelNucleo = new URL("../nucleo/", import.meta.url);
const modulos = readdirSync(carpetaDelNucleo).filter(f => f.endsWith(".js"));

test("el paquete está al día (si falla: node herramientas/empaquetar.js)", () => {
  assert.ok(empaquetar() === paquete, "apps-script/listo-para-pegar/cuaderno.gs no coincide con el núcleo y el adaptador de ahora");
});

test("el paquete es un programa corriente, sin módulos, que Apps Script puede cargar", () => {
  assert.doesNotThrow(() => new vm.Script(paquete));
  assert.ok(!/^\s*(import|export)\b/m.test(paquete), "no queda ningún import ni export");
  for (const moderno of ["?.", "??"]) assert.ok(!paquete.replace(/"[^"\n]*"/g, '""').includes(moderno), "sintaxis demasiado nueva: " + moderno);
});

test("el paquete deja a la vista la puerta, el menú y el objeto Cuaderno, y nada del núcleo suelto", () => {
  const contexto = vm.createContext({});
  vm.runInContext(paquete, contexto);
  for (const f of ["doGet", "doPost", "onOpen", "onEdit", "resumenDeNoche", "menuPreparar", "menuNuevaClase"]) assert.equal(typeof contexto[f], "function", f);
  for (const f of ["atender", "saludar", "preparar", "nuevaClase", "actualizarResumen", "borrarAlumno", "atenderCasillas", "estadoDelLibro"]) assert.equal(typeof contexto.Cuaderno[f], "function", "Cuaderno." + f);
  for (const interno of ["guardar", "entrar", "validarElemento", "abrirTabla", "sha256", "huellaDe"]) assert.equal(contexto[interno], undefined, interno + " no debe ser una función suelta del proyecto");
  // Las funciones de ayuda del adaptador terminan en «_»: Apps Script no las ofrece para ejecutar ni las ve nadie de fuera.
  const sueltas = Object.keys(contexto).filter(k => typeof contexto[k] === "function");
  const publicas = sueltas.filter(k => !k.endsWith("_"));
  assert.deepEqual(publicas.filter(k => !/^(doGet|doPost|onOpen|onEdit|resumenDeNoche|menu[A-Z]\w+)$/.test(k)), []);
});

test("el núcleo no usa nada de Google ni de Node: solo lo que le pasan (almacén, caja, memoria, cerrojo, reloj y azar)", () => {
  const prohibido = ["SpreadsheetApp", "LockService", "CacheService", "PropertiesService", "ContentService", "ScriptApp", "HtmlService", "UrlFetchApp", "Utilities.",
    "require(", "process.", "Buffer", "node:", "Math.random", "Date.now", "new Date()", "setTimeout", "fetch(", "console."];
  for (const archivo of modulos) {
    const texto = readFileSync(new URL(archivo, carpetaDelNucleo), "utf8").split("\n").filter(l => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
    for (const p of prohibido) assert.ok(!texto.includes(p), `${archivo} usa ${p}`);
    for (const linea of texto.split("\n").filter(l => /^\s*import\b/.test(l))) assert.match(linea, /^import \{[^}]+\} from "\.\/[\w-]+\.js";$/, archivo + ": " + linea);
  }
});

test("el repositorio no lleva ninguna dirección de puerta real ni identificadores de despliegue", () => {
  const archivos = [RUTA_DEL_PAQUETE, new URL("../apps-script/adaptador.js", import.meta.url), new URL("../servidor-de-pruebas.js", import.meta.url), ...modulos.map(f => new URL(f, carpetaDelNucleo))];
  for (const archivo of archivos) {
    const texto = readFileSync(archivo, "utf8");
    assert.ok(!/script\.google\.com\/macros\/s\/[\w-]{20,}/.test(texto), "hay una dirección de puerta en " + archivo);
    assert.ok(!/docs\.google\.com\/spreadsheets\/d\/[\w-]{20,}/.test(texto), "hay una dirección de hoja en " + archivo);
  }
});
