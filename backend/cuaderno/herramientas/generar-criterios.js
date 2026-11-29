// Vuelve a escribir nucleo/criterios.js a partir del currículo del repositorio de normativa.
// Uso: node herramientas/generar-criterios.js <ruta a datos/curriculo-primaria-andalucia.json>
// Solo hace falta si cambia la Orden de 30 de mayo de 2023. No toca nada más.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const origen = process.argv[2];
if (!origen) {
  console.error("Falta la ruta al archivo curriculo-primaria-andalucia.json");
  process.exit(1);
}
const curriculo = JSON.parse(readFileSync(origen, "utf8"));
const lineas = [];
let total = 0;
for (const area of Object.values(curriculo)) {
  for (const ciclo of Object.values(area.ciclos)) {
    const porCurso = {};
    for (const c of ciclo.criterios) {
      if (!/^[A-Z]{3}\.[1-6]\.\d+\.\d+$/.test(c.codigo)) throw new Error("Código con forma rara: " + c.codigo);
      if (!/^[\w.]{1,12}$/.test(c.codigo_orden)) throw new Error("Forma corta rara: " + c.codigo_orden);
      (porCurso[c.curso] = porCurso[c.curso] || []).push(c.codigo.split(".").slice(2).join(".") + "=" + c.codigo_orden);
      total++;
    }
    for (const curso of Object.keys(porCurso).sort()) {
      lineas.push('  "' + area.sigla + "." + curso + "|" + porCurso[curso].join(" ") + '"');
    }
  }
}
const salida = `// GENERADO por herramientas/generar-criterios.js. No se edita a mano.
// Los ${total} criterios de evaluación de Primaria en Andalucía (Orden de 30 de mayo de 2023), sacados de
// datos/curriculo-primaria-andalucia.json del repositorio de normativa. Solo códigos: ningún texto de la Orden.
// Cada línea es «ÁREA.curso|competencia.número=forma corta …». El código único es ÁREA.curso.competencia.número.
export const CRITERIOS_EN_BRUTO = [
${lineas.join(",\n")}
];
`;
writeFileSync(fileURLToPath(new URL("../nucleo/criterios.js", import.meta.url)), salida);
console.log("Escritos " + total + " criterios en nucleo/criterios.js");
