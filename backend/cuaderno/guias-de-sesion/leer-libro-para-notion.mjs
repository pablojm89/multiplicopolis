// Lee las pestañas «Para Séneca» y «Resumen» del libro del cuaderno y prepara las filas para la base de Notion.
// Lo usa una sesión de Claude que sigue PASAR-NOTAS-A-NOTION.md (apartado 4). Solo Node, sin dependencias.
// No abre ninguna otra pestaña del libro: ni «Accesos» (huellas) ni «Partidas» ni «Avisos».
//
//   node leer-libro-para-notion.mjs --libro LIBRO.xlsx --grupos 4B --trimestres 1 --salida CARPETA
//   node leer-libro-para-notion.mjs --seneca SENECA.csv --resumen RESUMEN.csv --grupos 4B,5A --trimestres 1,2 --salida CARPETA
//   …y, para comparar con lo que ya hay en Notion: --notion EXISTENTES.json   ([{ "url", "Clave", "Control", "Revisado" }, …])
//
// Escribe CARPETA/filas.json (todas las filas del libro, ya con los nombres de las propiedades de Notion) y, con
// --notion, CARPETA/plan.json (nuevas, cambian, iguales, solo_en_notion, repetidas_en_notion). En pantalla, solo cuentas
// y la lista de usuarios sin iniciales.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { inflateRawSync } from "node:zlib";
import { createHash } from "node:crypto";
import { join } from "node:path";

const TRIM = { 1: "1.er trim.", 2: "2.º trim.", 3: "3.er trim." };
const CRITERIO = /^[A-Z]{3}\.[1-6]\.\d+\.\d+$/;

function salir(mensaje) { console.error(mensaje); process.exit(1); }

function argumentos() {
  const a = {}, v = process.argv.slice(2);
  for (let i = 0; i < v.length; i += 2) {
    if (!v[i].startsWith("--") || v[i + 1] === undefined) salir("No entiendo los argumentos. Mira la cabecera de este archivo.");
    a[v[i].slice(2)] = v[i + 1];
  }
  return a;
}

/* ── El .xlsx: un zip con XML dentro ─────────────────────────── */
function archivosDelZip(buf) {
  let fin = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) if (buf.readUInt32LE(i) === 0x06054b50) { fin = i; break; }
  if (fin < 0) salir("El archivo no es un .xlsx (no es un zip).");
  const n = buf.readUInt16LE(fin + 10), out = {};
  let p = buf.readUInt32LE(fin + 16);
  for (let k = 0; k < n; k++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) salir("El .xlsx está dañado.");
    const metodo = buf.readUInt16LE(p + 10), tam = buf.readUInt32LE(p + 20);
    const ln = buf.readUInt16LE(p + 28), le = buf.readUInt16LE(p + 30), lc = buf.readUInt16LE(p + 32), local = buf.readUInt32LE(p + 42);
    const nombre = buf.toString("utf8", p + 46, p + 46 + ln);
    out[nombre] = function () {
      const ini = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28), datos = buf.subarray(ini, ini + tam);
      return (metodo === 8 ? inflateRawSync(datos) : datos).toString("utf8");
    };
    p += 46 + ln + le + lc;
  }
  return out;
}
function sinEscapes(s) {
  return s.replace(/&(lt|gt|amp|quot|apos|#\d+|#x[0-9a-fA-F]+);/g, function (_, e) {
    return e === "lt" ? "<" : e === "gt" ? ">" : e === "amp" ? "&" : e === "quot" ? '"' : e === "apos" ? "'"
      : String.fromCodePoint(e[1] === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
  });
}
function atributos(s) { const a = {}; s.replace(/([\w:]+)="([^"]*)"/g, function (_, k, v) { a[k] = sinEscapes(v); }); return a; }
function textos(xml) { let t = ""; xml.replace(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g, function (_, x) { t += sinEscapes(x); }); return t; }

// Solo las pestañas pedidas, como listas de filas de texto.
function pestanasDelXlsx(ruta, nombres) {
  const zip = archivosDelZip(readFileSync(ruta));
  if (!zip["xl/workbook.xml"]) salir("El archivo no es un libro de hojas de cálculo.");
  const destino = {};
  zip["xl/_rels/workbook.xml.rels"]().replace(/<Relationship\b([^>]*?)\/?>/g, function (_, a) { const x = atributos(a); destino[x.Id] = x.Target; });
  const comunes = [];
  if (zip["xl/sharedStrings.xml"]) zip["xl/sharedStrings.xml"]().replace(/<si>([\s\S]*?)<\/si>|<si\/>/g, function (_, x) { comunes.push(x ? textos(x) : ""); });
  const out = {};
  zip["xl/workbook.xml"]().replace(/<sheet\b([^>]*?)\/?>/g, function (_, a) {
    const x = atributos(a);
    if (nombres.indexOf(x.name) < 0) return;
    let ruta = String(destino[x["r:id"]] || "").replace(/^\//, "");
    if (!ruta.startsWith("xl/")) ruta = "xl/" + ruta;
    if (!zip[ruta]) salir("No encuentro dentro del .xlsx la pestaña «" + x.name + "».");
    const filas = [];
    zip[ruta]().replace(/<row\b[^>]*?(?:\/>|>([\s\S]*?)<\/row>)/g, function (_, cuerpo) {
      const celdas = [];
      (cuerpo || "").replace(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g, function (__, ac, dentro) {
        const c = atributos(ac), letras = /^[A-Z]+/.exec(c.r || "")[0];
        let col = 0;
        for (const l of letras) col = col * 26 + l.charCodeAt(0) - 64;
        const v = /<v>([\s\S]*?)<\/v>/.exec(dentro || "");
        let val = c.t === "s" ? comunes[Number(v && v[1])] || "" : c.t === "inlineStr" ? textos(dentro || "") : v ? sinEscapes(v[1]) : "";
        if ((!c.t || c.t === "n") && /^-?\d+\.0+$/.test(val)) val = val.split(".")[0];
        celdas[col - 1] = val;
      });
      filas.push(Array.from(celdas, function (x) { return x === undefined ? "" : x; }));
    });
    out[x.name] = filas;
  });
  return out;
}

/* ── El .csv (Archivo → Descargar → .csv, hoja actual) ───────── */
function leerCsv(ruta) {
  const s = readFileSync(ruta, "utf8").replace(/^﻿/, ""), filas = [];
  let fila = [], campo = "", comillas = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (comillas) { if (c === '"' && s[i + 1] === '"') { campo += '"'; i++; } else if (c === '"') comillas = false; else campo += c; }
    else if (c === '"') comillas = true;
    else if (c === ",") { fila.push(campo); campo = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && s[i + 1] === "\n") i++; fila.push(campo); filas.push(fila); fila = []; campo = ""; }
    else campo += c;
  }
  if (campo !== "" || fila.length) { fila.push(campo); filas.push(fila); }
  return filas;
}

function tabla(filas) {
  if (!filas || !filas.length) return { cab: [], filas: [] };
  const cab = filas[0].map(function (c) { return String(c).trim(); });
  return {
    cab: cab,
    filas: filas.slice(1).filter(function (f) { return f.some(function (x) { return String(x).trim() !== ""; }); }).map(function (f) {
      const o = {};
      cab.forEach(function (c, i) { o[c] = String(f[i] === undefined ? "" : f[i]).trim(); });
      return o;
    }),
  };
}
function dia(v) {
  v = String(v || "").trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(v)) return v.slice(0, 10);
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(v);
  if (m) return m[3] + "-" + m[2].padStart(2, "0") + "-" + m[1].padStart(2, "0");
  if (/^\d{5}(\.\d+)?$/.test(v)) return new Date(Date.UTC(1899, 11, 30) + Math.floor(Number(v)) * 86400000).toISOString().slice(0, 10);
  return "";
}
function calificacion(n) { return n < 5 ? "IN" : n === 5 ? "SU" : n === 6 ? "BI" : n < 9 ? "NT" : "SB"; }
function control(props) {
  const orden = {};
  Object.keys(props).sort().forEach(function (k) { orden[k] = props[k]; });
  return createHash("sha1").update(JSON.stringify(orden)).digest("hex").slice(0, 12);
}

/* ── Lo de verdad ────────────────────────────────────────────── */
const a = argumentos();
if (!a.grupos || !a.trimestres || !a.salida || !(a.libro || (a.seneca && a.resumen))) salir("Faltan argumentos. Mira la cabecera de este archivo.");
let sen, res;
if (a.libro) {
  const p = pestanasDelXlsx(a.libro, ["Para Séneca", "Resumen"]);
  if (!p["Para Séneca"]) salir("FALTA la pestaña «Para Séneca»: hay que pulsar «Actualizar resumen» en el libro.");
  sen = tabla(p["Para Séneca"]); res = tabla(p.Resumen);
} else { sen = tabla(leerCsv(a.seneca)); res = tabla(leerCsv(a.resumen)); }
["grupo", "aula", "trimestre", "usuario"].forEach(function (c) { if (sen.cab.indexOf(c) < 0) salir("«Para Séneca» no tiene la columna «" + c + "». ¿Es la pestaña buena?"); });
["aula", "usuario", "codigo", "trimestre", "juego", "origen"].forEach(function (c) { if (res.cab.indexOf(c) < 0) salir("«Resumen» no tiene la columna «" + c + "». ¿Es la pestaña buena?"); });

const grupos = a.grupos.toUpperCase() === "TODOS" ? null : a.grupos.split(",").map(function (g) { return g.trim().toUpperCase(); });
const trimestres = a.trimestres.split(",").map(Number);
const hoy = a.hoy || new Date().toISOString().slice(0, 10);
const criterios = sen.cab.filter(function (c) { return CRITERIO.test(c); });

const detalle = {};
res.filas.forEach(function (r) {
  if (!/^\d$/.test(r.trimestre)) return;
  const k = [r.aula, r.usuario, r.trimestre, r.codigo].join("|");
  (detalle[k] = detalle[k] || []).push(r);
});

const filas = [], sinIniciales = {}, gruposDelLibro = {};
let revisar = 0;
sen.filas.forEach(function (f) {
  gruposDelLibro[f.grupo] = true;
  if (grupos && grupos.indexOf(f.grupo.toUpperCase()) < 0) return;
  if (!/^\d$/.test(f.trimestre) || trimestres.indexOf(Number(f.trimestre)) < 0) return;
  const t = Number(f.trimestre), u = f.usuario, ini = f.iniciales || "";
  criterios.forEach(function (cod) {
    const celda = f[cod] || "";
    if (celda === "") return;
    const rs = detalle[[f.aula, u, t, cod].join("|")] || [], origenes = {}, juegos = {}, delMaestro = [];
    rs.forEach(function (r) {
      if (r.nota_maestro) { origenes.maestro = true; juegos[r.juego] = true; delMaestro.push(r.juego + ": " + r.nota_maestro); }
      else if (r.origen) { origenes[r.origen] = true; juegos[r.juego] = true; }
    });
    let nota = null, origen;
    if (celda.toLowerCase() === "revisar") { origen = "revisar"; revisar++; }
    else {
      nota = Math.floor(Number(celda.replace(",", ".")));
      if (!(nota >= 1 && nota <= 10)) return;
      const o = Object.keys(origenes);
      origen = o.length === 1 ? o[0] : o.length ? "varios" : "media";
    }
    if (!ini) sinIniciales[u] = true;
    const fechas = rs.map(function (r) { return dia(r.actualizado); }).filter(Boolean).sort();
    const props = {
      "Título": (ini || u) + " · " + cod + " · " + TRIM[t], "Iniciales": ini, "Usuario": u, "Grupo": f.grupo,
      "Curso": cod.split(".")[1] + ".º", "Trimestre": TRIM[t], "Área": cod.split(".")[0], "Criterio": cod,
      "Forma corta": (rs.filter(function (r) { return r.criterio; })[0] || {}).criterio || "", "Nota": nota,
      "Calificación": nota === null ? "" : calificacion(nota), "Origen": origen,
      "Juegos": Object.keys(juegos).sort().join(", "), "Nota del maestro": delMaestro.sort().join("; "),
      "date:Actualizado en el libro:start": fechas.length ? fechas[fechas.length - 1] : "",
      "Clave": f.grupo + "|" + u + "|T" + t + "|" + cod,
    };
    props.Control = control(props);
    filas.push(props);
  });
});

mkdirSync(a.salida, { recursive: true });
writeFileSync(join(a.salida, "filas.json"), JSON.stringify(filas, null, 1));
const resumen = {
  filas_del_libro: filas.length, grupos_en_el_libro: Object.keys(gruposDelLibro).sort(), revisar: revisar,
  sin_iniciales: Object.keys(sinIniciales).sort(), libro_sin_columna_iniciales: sen.cab.indexOf("iniciales") < 0,
};
if (a.notion) {
  const hay = JSON.parse(readFileSync(a.notion, "utf8")), enNotion = {}, repetidas = {};
  hay.forEach(function (x) { if (x.Clave in enNotion) repetidas[x.Clave] = true; enNotion[x.Clave] = x; });
  const nuevas = [], cambian = [], delLibro = {};
  let iguales = 0;
  filas.forEach(function (p) {
    delLibro[p.Clave] = true;
    if (repetidas[p.Clave]) return;
    const x = enNotion[p.Clave], conFecha = Object.assign({}, p, { "date:Pasado a Notion:start": hoy });
    if (!x) {
      const limpia = {};
      Object.keys(conFecha).forEach(function (k) { if (conFecha[k] !== "" && conFecha[k] !== null) limpia[k] = conFecha[k]; });
      nuevas.push(limpia);
    } else if (x.Control !== p.Control) {
      const cambio = {};
      Object.keys(conFecha).forEach(function (k) { cambio[k] = conFecha[k] === "" ? null : conFecha[k]; });
      // «Revisado» es de Pablo y no se toca; pero si cambia una fila que él ya dio por revisada, se le dice.
      const revisado = x.Revisado === true || x.Revisado === 1 || /^(__YES__|true|1|sí|si|yes)$/i.test(String(x.Revisado || ""));
      cambian.push(revisado ? { url: x.url, revisado: true, Clave: p.Clave, props: cambio } : { url: x.url, props: cambio });
    } else iguales++;
  });
  const plan = {
    nuevas: nuevas, cambian: cambian, iguales: iguales,
    solo_en_notion: Object.keys(enNotion).filter(function (k) { return !delLibro[k]; }).sort(), repetidas_en_notion: Object.keys(repetidas).sort(),
  };
  writeFileSync(join(a.salida, "plan.json"), JSON.stringify(plan, null, 1));
  const gruposEnNotion = {};
  hay.forEach(function (x) { gruposEnNotion[String(x.Clave || "").split("|")[0]] = true; });
  Object.assign(resumen, {
    leidas_de_notion: hay.length, nuevas: nuevas.length, cambian: cambian.length,
    cambian_ya_revisadas: cambian.filter(function (c) { return c.revisado; }).map(function (c) { return c.Clave; }),
    iguales: iguales, solo_en_notion: plan.solo_en_notion.length, repetidas_en_notion: plan.repetidas_en_notion.length,
    grupos_solo_en_notion: Object.keys(gruposEnNotion).filter(function (g) { return g && resumen.grupos_en_el_libro.indexOf(g) < 0; }).sort(),
  });
}
console.log(JSON.stringify(resumen, null, 1));
