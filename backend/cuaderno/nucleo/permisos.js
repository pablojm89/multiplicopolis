// Los secretos del libro, la huella de las contraseñas y los dos permisos firmados (pase y resguardo).
// Diseño: apartados 3.3 y 3.5. Aquí no se lee ni se escribe ninguna pestaña.

import { DURACION, RITMO_POR_DEFECTO } from "./constantes.js";
import { fallo, esObjeto, textoAlAzar, FORMA_USUARIO, FORMA_AULA } from "./utiles.js";
import { firmar, base64url, bytesDeBase64url, bytesDeTexto, textoDeBytes, textosIguales } from "./firma.js";

const ALFABETO_SECRETO = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

export function secretoNuevo(azar, largo) { return textoAlAzar(azar, largo, ALFABETO_SECRETO); }

// Los ajustes y secretos del libro, leídos una vez por petición. Si el libro no está preparado, error «interno».
export function ajustesDe(ctx) {
  if (ctx.ajustes) return ctx.ajustes;
  const caja = ctx.e.caja;
  const a = {
    ingrediente: caja.leer("ingrediente") || "",
    firma: caja.leer("firma") || "",
    credencial: caja.leer("credencial") || "",
    libro: caja.leer("libro") || "",
    fin: caja.leer("fin") || "",
    ritmo: Number(caja.leer("ritmo")) || RITMO_POR_DEFECTO,
    cerrado: caja.leer("cerrado") === "si",
  };
  if (!a.ingrediente || !a.firma || !a.libro) {
    throw fallo("interno", { mensaje: "El cuaderno no está preparado. En la hoja: menú Cuaderno → Preparar." });
  }
  ctx.ajustes = a;
  return a;
}

/* ── Huella de una contraseña ───────────────────────────────────
   Tres trozos separados por «$»: versión del método, sal y firma. La firma se calcula una sola vez, con el
   ingrediente secreto como clave. Sin el ingrediente, que no está en la hoja, no se puede probar ninguna contraseña. */
export function huellaDe(ingrediente, sal, clave) {
  return "v1$" + sal + "$" + firmar(ingrediente, sal + "$" + clave);
}
export function huellaNueva(azar, ingrediente, clave) { return huellaDe(ingrediente, secretoNuevo(azar, 12), clave); }
export function salDe(huella) {
  const partes = String(huella || "").split("$");
  return partes.length === 3 && partes[0] === "v1" ? partes[1] : "";
}
// La marca de una huella: lo que va dentro de cada permiso para saber con qué contraseña se sacó.
export function marcaDe(huella) { return salDe(huella).slice(0, 8); }
export function claveCorrecta(ingrediente, huella, clave) {
  const sal = salDe(huella);
  return !!sal && textosIguales(huellaDe(ingrediente, sal, clave), String(huella));
}

/* ── Permisos ───────────────────────────────────────────────────
   Un permiso es «datos.firma». Los datos dicen quién es (u en el pase, r en el resguardo), su aula (a), su
   curso (c), cuándo caduca (e, en segundos) y la marca de su contraseña (d). */
function hacerPermiso(claveDeFirma, datos) {
  const cuerpo = base64url(bytesDeTexto(JSON.stringify(datos)));
  return cuerpo + "." + firmar(claveDeFirma, cuerpo);
}
export function hacerPase(claveDeFirma, ficha, ahora) {
  const caduca = Math.floor(ahora / 1000) + DURACION.pase;
  return { texto: hacerPermiso(claveDeFirma, { u: ficha.usuario, a: ficha.aula, c: ficha.curso, e: caduca, d: ficha.marca }), caduca: caduca * 1000 };
}
export function hacerResguardo(claveDeFirma, ficha, ahora) {
  const caduca = Math.floor(ahora / 1000) + DURACION.resguardo;
  return hacerPermiso(claveDeFirma, { r: ficha.usuario, a: ficha.aula, c: ficha.curso, e: caduca, d: ficha.marca });
}

// Comprueba la firma, la forma y la caducidad. Devuelve { usuario, aula, curso, marca, tipo } o null.
// «tipo» es «pase» o «resguardo»; un resguardo no vale donde se pide un pase.
export function leerPermiso(claveDeFirma, permiso, ahora) {
  if (typeof permiso !== "string" || permiso.length > 600) return null;
  const partes = permiso.split(".");
  if (partes.length !== 2 || !textosIguales(firmar(claveDeFirma, partes[0]), partes[1])) return null;
  const bytes = bytesDeBase64url(partes[0]);
  const json = bytes && textoDeBytes(bytes);
  let d = null;
  try { d = JSON.parse(json); } catch (x) { return null; }
  if (!esObjeto(d)) return null;
  const esPase = typeof d.u === "string", usuario = esPase ? d.u : d.r;
  if (typeof usuario !== "string" || !FORMA_USUARIO.test(usuario) || typeof d.a !== "string" || !FORMA_AULA.test(d.a)) return null;
  if (typeof d.e !== "number" || d.e * 1000 <= ahora || typeof d.d !== "string") return null;
  return { usuario: usuario, aula: d.a, curso: String(d.c), marca: d.d, tipo: esPase ? "pase" : "resguardo" };
}
