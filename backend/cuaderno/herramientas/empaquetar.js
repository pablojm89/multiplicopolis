// Junta el núcleo (módulos de JavaScript) y el adaptador de Google en UN archivo listo para copiar y pegar
// en Apps Script, que no entiende de módulos:  apps-script/listo-para-pegar/cuaderno.gs
//
//   node herramientas/empaquetar.js              vuelve a escribir el archivo
//   node herramientas/empaquetar.js --comprobar  no escribe; termina con error si el archivo no está al día
//
// El núcleo queda encerrado en un objeto llamado «Cuaderno»; fuera solo se ven sus funciones exportadas.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const raiz = new URL("../", import.meta.url);
export const RUTA_DEL_PAQUETE = fileURLToPath(new URL("apps-script/listo-para-pegar/cuaderno.gs", raiz));

// El orden importa: cada módulo va después de los que usa.
const MODULOS = ["constantes.js", "criterios.js", "palabras.js", "firma.js", "utiles.js", "tablas.js", "permisos.js",
  "acceso.js", "validar.js", "guardar.js", "maestro.js", "cuaderno.js"];

export function empaquetar() {
  const enCarpeta = readdirSync(new URL("nucleo/", raiz)).filter(f => f.endsWith(".js")).sort();
  const sobran = enCarpeta.filter(f => !MODULOS.includes(f)), faltan = MODULOS.filter(f => !enCarpeta.includes(f));
  if (sobran.length || faltan.length) throw new Error(`La lista de módulos del empaquetador no coincide con nucleo/: sobran ${sobran}, faltan ${faltan}`);

  const exportados = new Map();   // nombre → módulo que lo exporta
  const declarados = new Map();   // nombre de primer nivel → módulo
  const trozos = [];
  for (const archivo of MODULOS) {
    const lineas = readFileSync(new URL("nucleo/" + archivo, raiz), "utf8").split("\n");
    const salida = [];
    for (const linea of lineas) {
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
    trozos.push(`/* ───────── nucleo/${archivo} ───────── */\n${salida.join("\n").trim()}\n`);
  }
  const publicos = [...exportados.keys()].sort().map(n => `    ${n}: ${n},`).join("\n");
  const adaptador = readFileSync(new URL("apps-script/adaptador.js", raiz), "utf8").trim();
  return `/**
 * @OnlyCurrentDoc
 *
 * EL CUADERNO · programa de la hoja (protocolo 3)
 *
 * ARCHIVO GENERADO: no se edita a mano. Sale de backend/cuaderno/nucleo/ y backend/cuaderno/apps-script/adaptador.js
 * con «node herramientas/empaquetar.js». Para usarlo: en la hoja, Extensiones → Apps Script, borrar lo que haya,
 * pegar este archivo entero y guardar.
 *
 * La anotación de arriba limita el permiso del programa al libro en el que vive: no puede abrir «Mi vista» ni
 * nada más de Drive. No la quites.
 */

var Cuaderno = (function () {
"use strict";

${trozos.join("\n")}
  return {
${publicos}
  };
})();

${adaptador}
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const texto = empaquetar();
  if (process.argv.includes("--comprobar")) {
    let actual = "";
    try { actual = readFileSync(RUTA_DEL_PAQUETE, "utf8"); } catch { actual = ""; }
    if (actual !== texto) { console.error("El paquete no está al día. Ejecuta: node herramientas/empaquetar.js"); process.exit(1); }
    console.log("El paquete está al día.");
  } else {
    writeFileSync(RUTA_DEL_PAQUETE, texto);
    console.log(`Escrito ${RUTA_DEL_PAQUETE} (${texto.length} caracteres)`);
  }
}
