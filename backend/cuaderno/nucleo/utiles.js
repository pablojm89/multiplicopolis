// Piezas pequeñas que usa todo el núcleo: el error con código, formas de los identificadores, fechas con la
// hora de España, la escala de notas y el azar. Nada de aquí toca la hoja.

import { CRITERIOS_EN_BRUTO } from "./criterios.js";
import { MENSAJES, INICIALES, LISTA } from "./constantes.js";

// Un error del protocolo: lleva el código que verá el juego (apartado 4.7 del diseño).
export function fallo(codigo, extra) {
  const err = new Error(MENSAJES[codigo] || codigo);
  err.codigoCuaderno = codigo;
  err.extra = extra || {};
  return err;
}

export function esObjeto(v) { return !!v && typeof v === "object" && !Array.isArray(v); }
export function esEntero(v, min, max) { return typeof v === "number" && isFinite(v) && Math.floor(v) === v && v >= min && v <= max; }

export const FORMA_ID = /^[A-Za-z0-9][A-Za-z0-9._-]{3,59}$/;
export const FORMA_USUARIO = /^[a-z]{3,10}-[a-z0-9]{1,9}$/;
// La cola al azar tiene ocho letras en las clases nuevas; las creadas con cuatro siguen valiendo.
export const FORMA_AULA = /^[A-Z0-9]{1,8}-[a-z0-9]{4}(?:[a-z0-9]{4})?$/;
export const FORMA_CORTA = /^[A-Za-z0-9][A-Za-z0-9_-]{0,39}$/;
export const FORMA_DIA = /^\d{4}-\d{2}-\d{2}$/;

// Lo que hay en una celda, como texto sin espacios alrededor.
export function texto(v) { return v === null || v === undefined ? "" : String(v).trim(); }
// Lo que hay en una celda, como número; «» si no lo es. Admite la coma decimal de una celda escrita a mano.
export function numero(v) {
  if (typeof v === "number") return isFinite(v) ? v : "";
  const s = texto(v).replace(",", ".");
  if (s === "" || !/^-?\d+(\.\d+)?$/.test(s)) return "";
  return Number(s);
}
// «sí» escrito a mano de cualquier manera (Sí, SI, «sí » con espacio, casilla marcada…).
export function esSi(v) {
  if (v === true) return true;
  const s = texto(v).toLowerCase();
  return s === "sí" || s === "si" || s === "x" || s === "true" || s === "verdadero" || s === "1";
}
export function esNo(v) {
  if (v === false) return true;
  const s = texto(v).toLowerCase();
  return s === "no" || s === "false" || s === "falso" || s === "0";
}
// Un texto corto de una sola línea (título, nombre de destreza). Devuelve null si no vale.
// No puede empezar por =, +, -, @ ni por un apóstrofo (tampoco por sus formas anchas): en una hoja de cálculo,
// o en un archivo que salga de ella hacia Excel o hacia otra herramienta, un texto así puede acabar ejecutado
// como fórmula. La capa de Google tiene su propia defensa; esta es la que viaja con los datos.
const EMPIEZA_COMO_FORMULA = /^[=+\-@'\uFF1D\uFF0B\uFF0D\uFF20\uFF07]/;
// Caracteres que no se ven (espacio de anchura cero, marcas de dirección, guion blando…). Uno delante de un «=»
// esconde la fórmula a este filtro, y una herramienta posterior puede quitarlo: no se admiten en ningún sitio del texto.
export const INVISIBLES = /[\u00ad\u034f\u061c\u115f\u1160\u17b4\u17b5\u180e\u200b-\u200f\u202a-\u202e\u2060-\u206f\u3164\ufe00-\ufe0f\ufeff\uffa0\ufff9-\ufffb]/;
export function textoCorto(v, max) {
  if (v === undefined || v === null) return "";
  if (typeof v !== "string") return null;
  const s = v.trim();
  if (s.length > max || /[\u0000-\u001f\u007f\u2028\u2029]/.test(s) || INVISIBLES.test(s) || EMPIEZA_COMO_FORMULA.test(s)) return null;
  return s;
}

// Las iniciales que escribe el maestro («a.g.m.», « A. G. M. »), limpias: en mayúsculas, sin espacios alrededor y
// con los espacios de dentro juntados. «» si no hay nada (borrar). null si no valen: solo letras (también con tilde,
// diéresis o eñe), puntos y espacios, con alguna letra y hasta doce caracteres. La página del maestro lleva la misma
// regla (maestro/vista.js); una prueba comprueba que coinciden.
export function inicialesLimpias(v) {
  if (v === undefined || v === null) return "";
  if (typeof v !== "string") return null;
  const s = v.normalize("NFC").replace(/\s+/g, " ").trim();
  if (!s) return "";
  if (s.length > INICIALES.largo || !/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ. ]+$/.test(s) || !/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(s)) return null;
  const mayusculas = s.toUpperCase();
  return INICIALES.forma.test(mayusculas) ? mayusculas : null;
}

// El número de lista que escribe el maestro (7 o «7»), limpio: un número entero del 1 al 99. «» si no hay nada
// (borrar), null si no vale (0, 7.5, «siete», «7B», 120…). La página del maestro lleva la misma regla (maestro/vista.js).
export function listaLimpia(v) {
  if (v === undefined || v === null) return "";
  if (typeof v === "number") return Math.floor(v) === v && v >= LISTA.menor && v <= LISTA.mayor ? v : null;
  if (typeof v !== "string") return null;
  const s = v.trim();
  if (!s) return "";
  if (!/^\d{1,2}$/.test(s)) return null;
  const n = Number(s);
  return n >= LISTA.menor && n <= LISTA.mayor ? n : null;
}

/* ── Fechas ─────────────────────────────────────────────────────
   El programa trabaja con instantes (milisegundos) y escribe en la hoja el día y la hora de la España
   peninsular, que es lo que lee el maestro. El cambio de hora se calcula con la regla europea (último
   domingo de marzo y de octubre, a la 1:00 UTC), sin pedirle nada al sistema. */
function ultimoDomingo(anio, mes) {
  const fin = new Date(Date.UTC(anio, mes + 1, 0));
  return Date.UTC(anio, mes, fin.getUTCDate() - fin.getUTCDay(), 1);
}
export function desfase(ms) {
  const anio = new Date(ms).getUTCFullYear();
  return ms >= ultimoDomingo(anio, 2) && ms < ultimoDomingo(anio, 9) ? 7200000 : 3600000;
}
function dos(n) { return n < 10 ? "0" + n : "" + n; }
// «2027-01-12», el día de España en ese instante.
export function diaDe(ms) {
  const d = new Date(ms + desfase(ms));
  return d.getUTCFullYear() + "-" + dos(d.getUTCMonth() + 1) + "-" + dos(d.getUTCDate());
}
// «2027-01-12 09:41», como se escribe en la hoja.
export function diaYHora(ms) {
  const d = new Date(ms + desfase(ms));
  return diaDe(ms) + " " + dos(d.getUTCHours()) + ":" + dos(d.getUTCMinutes());
}
// «2027-01-12T08:41:03Z», como viaja en las respuestas.
export function isoDe(ms) { return new Date(ms).toISOString().slice(0, 19) + "Z"; }
// El instante de un texto de la hoja («2027-01-12 09:41» o solo el día). null si no es una fecha.
export function instanteDeHoja(v) {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/.exec(texto(v));
  if (!m) return null;
  const comoUtc = Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0));
  if (isNaN(comoUtc)) return null;
  return comoUtc - desfase(comoUtc - 3600000);
}
// Cómo viaja un «actualizado» de la hoja: con hora si la hoja la tiene; solo el día si no (lo de casa).
export function actualizadoParaViajar(v) {
  const s = texto(v);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const ms = instanteDeHoja(s);
  return ms === null ? "" : isoDe(ms);
}
// «09:41», la hora de España en ese instante.
export function horaDe(ms) { return diaYHora(ms).slice(11); }
// El primer instante del día siguiente (hora de España).
export function finDelDia(ms) {
  const d = new Date(ms + desfase(ms));
  const medianoche = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
  return medianoche - desfase(medianoche - 3600000);
}
// «2027-01-12» es un día que existe.
export function esDia(v) {
  if (typeof v !== "string" || !FORMA_DIA.test(v)) return false;
  const d = new Date(v + "T00:00:00Z");
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}
// El día que hay en una celda que el maestro ha escrito a mano: «2026-12-22», «22/12/2026», «22-12-2026» o
// «22/12/26». «» si no es un día.
export function diaDeCelda(v) {
  const s = texto(v);
  const m = /^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4}|\d{2})$/.exec(s);
  const dia = m ? (m[3].length === 2 ? "20" + m[3] : m[3]) + "-" + dos(+m[2]) + "-" + dos(+m[1]) : /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : "";
  return esDia(dia) ? dia : "";
}
// El día que queda a tantos días de otro («2026-12-22» más 21 es «2027-01-12»).
export function sumarDias(dia, n) { return new Date(Date.parse(dia + "T12:00:00Z") + n * 86400000).toISOString().slice(0, 10); }
// Día de la semana de «2027-01-12»: 0 domingo … 6 sábado.
export function diaDeLaSemana(dia) { return new Date(dia + "T12:00:00Z").getUTCDay(); }

/* ── La escala común ──────────────────────────────────────────── */
// Aciertos entre intentos, por diez, con un decimal y nunca menos de 1 (la escala de La Lupa y de Educación Física).
export function notaDe(aciertos, intentos) {
  return Math.min(10, Math.max(1, Math.round(aciertos * 100 / Math.max(1, intentos)) / 10));
}
// La nota entera que pide Séneca: los medios suben (4,5 → 5).
export function notaEntera(nota) { return Math.min(10, Math.max(1, Math.floor(Math.round(nota * 10) / 10 + 0.5))); }
// Tabla oficial (artículo 12.6 de la Orden), siempre desde la nota entera.
export function calificacionDe(nota) {
  const n = notaEntera(nota);
  return n < 5 ? "IN" : n === 5 ? "SU" : n === 6 ? "BI" : n < 9 ? "NT" : "SB";
}

/* ── El estado de una destreza cuando el juego no lo dice ────────
   La misma regla que aplica la biblioteca: menos de 10 intentos, «aprendiendo»; 90 % o más, «dominada»;
   70 % o más, «le-sale». El nivel sale del estado. */
export function estadoPorDefecto(aciertos, intentos) {
  if (!intentos) return "sin-datos";
  if (intentos < 10) return "aprendiendo";
  return aciertos / intentos >= 0.9 ? "dominada" : aciertos / intentos >= 0.7 ? "le-sale" : "aprendiendo";
}
export const NIVEL_POR_DEFECTO = { "sin-datos": 0, aprendiendo: 1, "por-repasar": 1, "le-sale": 2, dominada: 3 };

/* ── Criterios ────────────────────────────────────────────────── */
let mapaDeCriterios = null;
// La forma corta («5.1.a») de un código único («LCL.5.5.1»), o null si ese código no existe.
export function criterioCorto(codigo) {
  if (!mapaDeCriterios) {
    mapaDeCriterios = {};
    CRITERIOS_EN_BRUTO.forEach(function (linea) {
      const partes = linea.split("|");
      partes[1].split(" ").forEach(function (par) {
        const kv = par.split("=");
        mapaDeCriterios[partes[0] + "." + kv[0]] = kv[1];
      });
    });
  }
  return typeof codigo === "string" && Object.prototype.hasOwnProperty.call(mapaDeCriterios, codigo) ? mapaDeCriterios[codigo] : null;
}
export function cuantosCriterios() { criterioCorto(""); return Object.keys(mapaDeCriterios).length; }

/* ── Azar ───────────────────────────────────────────────────────
   «azar» es una función que da n bytes al azar. Viene de fuera: en Google, del generador de identificadores. */
export function enteroAlAzar(azar, n) {
  // Sin sesgo: se descartan los valores que no caben un número entero de veces.
  const tope = 65536 - (65536 % n);
  for (;;) {
    const b = azar(2), v = b[0] * 256 + b[1];
    if (v < tope) return v % n;
  }
}
export function textoAlAzar(azar, largo, alfabeto) {
  let s = "";
  for (let i = 0; i < largo; i++) s += alfabeto[enteroAlAzar(azar, alfabeto.length)];
  return s;
}
export function barajar(azar, lista) {
  const out = lista.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = enteroAlAzar(azar, i + 1), t = out[i];
    out[i] = out[j]; out[j] = t;
  }
  return out;
}
