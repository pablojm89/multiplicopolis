// Junta la página del maestro en UN archivo listo para pegar en Apps Script, al lado de cuaderno.gs:
//   maestro/listo-para-pegar/maestro.gs
//
//   node maestro/herramientas/empaquetar-pagina.js              vuelve a escribir el archivo
//   node maestro/herramientas/empaquetar-pagina.js --comprobar  no escribe; termina con error si no está al día
//
// Dentro van tres cosas: las cuentas de vista.js (para hacerlas en el libro), el enganche (enganche.js) y la página
// entera (index.html con su hoja de estilos y sus tres módulos metidos dentro), como un texto. Apps Script no
// entiende de módulos ni deja que una página cargue otros archivos del proyecto: por eso va todo en una pieza.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const carpeta = new URL("../", import.meta.url);
export const RUTA_DEL_PAQUETE = fileURLToPath(new URL("listo-para-pegar/maestro.gs", carpeta));
const leer = nombre => readFileSync(new URL(nombre, carpeta), "utf8");

// Quita los «import» y los «export» de unos módulos y los deja uno detrás de otro. Devuelve el texto y los
// nombres exportados por cada módulo. Solo admite la forma sencilla que usan estos archivos.
export function juntarModulos(nombres) {
  const exportados = new Map(), declarados = new Map(), trozos = [];
  for (const archivo of nombres) {
    const salida = [];
    for (const linea of leer(archivo).split("\n")) {
      const importa = /^import \{([^}]*)\} from "\.\/([\w-]+\.js)";\s*$/.exec(linea);
      if (importa) {
        for (const nombre of importa[1].split(",").map(s => s.trim()).filter(Boolean)) {
          if (exportados.get(nombre) !== importa[2]) throw new Error(`${archivo} importa «${nombre}» de ${importa[2]}, que no lo exporta o va después`);
        }
        continue;
      }
      if (/^\s*import\b/.test(linea)) throw new Error(`${archivo}: solo se admite «import { a, b } from "./x.js";» en una línea: ${linea}`);
      let limpia = linea;
      const exporta = /^export (function|const|let) ([A-Za-z_$][\w$]*)/.exec(linea);
      if (exporta) { exportados.set(exporta[2], archivo); limpia = linea.slice("export ".length); }
      else if (/^\s*export\b/.test(linea)) throw new Error(`${archivo}: solo se admite «export function» o «export const» al principio de la línea: ${linea}`);
      const declara = /^(?:async )?(?:function|const|let|var|class) ([A-Za-z_$][\w$]*)/.exec(limpia);
      if (declara) {
        if (declarados.has(declara[1])) throw new Error(`«${declara[1]}» está declarado en ${declarados.get(declara[1])} y en ${archivo}: en el paquete chocarían`);
        declarados.set(declara[1], archivo);
      }
      salida.push(limpia);
    }
    trozos.push(`/* ───────── maestro/${archivo} ───────── */\n${salida.join("\n").trim()}\n`);
  }
  return { texto: trozos.join("\n"), exportados };
}

// La página en una sola pieza: es exactamente lo que se abre dentro del libro.
export function paginaEnUnaPieza() {
  const guion = juntarModulos(["vista.js", "conexion.js", "maestro.js"]).texto;
  if (/<\/script/i.test(guion)) throw new Error("El código de la página no puede contener el texto de cierre de un guion");
  let html = leer("index.html");
  const hoja = '<link rel="stylesheet" href="maestro.css">', modulo = '<script type="module" src="maestro.js"></script>';
  if (!html.includes(hoja) || !html.includes(modulo)) throw new Error("index.html ya no carga maestro.css y maestro.js como espera el empaquetador");
  html = html.replace(hoja, () => "<style>\n" + leer("maestro.css").trim() + "\n</style>");
  html = html.replace(modulo, () => "<script>\n(function () {\n\"use strict\";\n" + guion + "})();\n</script>");
  return html;
}

export function empaquetar() {
  const vista = juntarModulos(["vista.js"]);
  const publicos = [...vista.exportados.keys()].sort().map(n => `    ${n}: ${n},`).join("\n");
  return `/**
 * @OnlyCurrentDoc
 *
 * EL CUADERNO · página del maestro (segundo archivo del programa de la hoja)
 *
 * ARCHIVO GENERADO: no se edita a mano. Sale de backend/cuaderno/maestro/ con
 * «node maestro/herramientas/empaquetar-pagina.js». Para usarlo: en el editor de Apps Script del libro, añadir un
 * archivo de secuencia de comandos llamado «maestro», borrar lo que traiga, pegar este archivo entero y guardar.
 * Necesita que el primer archivo sea cuaderno.gs: usa su núcleo y su adaptador.
 */

var VistaDelMaestro_ = (function () {
"use strict";

${vista.texto}
  return {
${publicos}
  };
})();

${leer("enganche.js").trim()}

/* ── La página, en una pieza (index.html + maestro.css + vista.js + conexion.js + maestro.js) ── */
var PAGINA_DEL_MAESTRO_ = ${JSON.stringify(paginaEnUnaPieza())};
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const texto = empaquetar();
  if (process.argv.includes("--comprobar")) {
    let actual = "";
    try { actual = readFileSync(RUTA_DEL_PAQUETE, "utf8"); } catch { actual = ""; }
    if (actual !== texto) { console.error("La página del maestro para pegar no está al día. Ejecuta: node maestro/herramientas/empaquetar-pagina.js"); process.exit(1); }
    console.log("La página del maestro para pegar está al día.");
  } else {
    writeFileSync(RUTA_DEL_PAQUETE, texto);
    console.log(`Escrito ${RUTA_DEL_PAQUETE} (${texto.length} caracteres)`);
  }
}
