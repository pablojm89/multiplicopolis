// La puerta: recibe el texto de un envío y devuelve el objeto de la respuesta (diseño, apartado 4).
// Es lo único que llaman el adaptador de Apps Script y el servidor de pruebas para atender a los juegos.
//
// El «entorno» viene de fuera y trae seis cosas:
//   almacen  leer y escribir filas de una pestaña (ver tablas.js)
//   caja     la caja de secretos: leer(nombre) y escribir(nombre, valor)
//   memoria  la memoria rápida, que puede perder datos: leer(clave), escribir(clave, valor, segundos), borrar(clave)
//   cerrojo  coger(nombre, milisegundos) → sí o no, y soltar(nombre). Hay dos: «escribir» y «contador»
//   reloj    función que da el instante en milisegundos
//   azar     función que da n bytes al azar

import { VERSION, JUEGOS, LIMITES, MENSAJES, DURACION } from "./constantes.js";
import { fallo, esObjeto, isoDe } from "./utiles.js";
import { nuevoContexto, conEscritura, aplazarAvisos, avisar } from "./tablas.js";
import { hola, lista, entrar } from "./acceso.js";
import { guardar } from "./guardar.js";

function responder(ctx, cuerpo) {
  cuerpo.v = VERSION;
  cuerpo.hora = isoDe(ctx.ahora);
  return cuerpo;
}

function atenderPeticion(ctx, crudo) {
  if (typeof crudo !== "string" || !crudo) throw fallo("formato");
  if (crudo.length > LIMITES.envio) throw fallo("grande");
  let peticion = null;
  try { peticion = JSON.parse(crudo); } catch (x) { throw fallo("formato"); }
  if (!esObjeto(peticion)) throw fallo("formato");
  // Los protocolos 1 y 2 no se imitan: no se acepta nada sin permiso «por compatibilidad».
  if (peticion.v !== VERSION) throw fallo("version");
  if (peticion.accion === "hola") return hola(ctx, peticion);
  if (peticion.accion === "lista") return lista(ctx, peticion);
  if (peticion.accion === "entrar" || peticion.accion === "guardar") {
    if (typeof peticion.juego !== "string" || JUEGOS.indexOf(peticion.juego) < 0) throw fallo("juego");
    return peticion.accion === "entrar" ? entrar(ctx, peticion) : guardar(ctx, peticion);
  }
  throw fallo("formato");
}

// Atiende un envío. Siempre devuelve un objeto con «ok»; nunca lanza un error ni apunta el envío en ningún sitio.
export function atender(entorno, crudo) {
  let ctx = null;
  try {
    ctx = nuevoContexto(entorno);
    let cuerpo;
    try {
      cuerpo = atenderPeticion(ctx, crudo);
      cuerpo = Object.assign({ ok: true }, cuerpo);
    } catch (err) {
      const codigo = err && err.codigoCuaderno;
      if (!codigo) throw err;
      const extra = err.extra || {};
      cuerpo = { ok: false, error: codigo, mensaje: extra.mensaje || MENSAJES[codigo] };
      if (extra.espera) cuerpo.espera = extra.espera;
      if (extra.pestana) {
        cuerpo.pestana = extra.pestana;
        avisar(ctx, { tipo: "columnas", detalle: "No se reconocen las cabeceras de la pestaña «" + extra.pestana + "». No se ha guardado nada. Pulsa Cuaderno → Preparar" });
      }
    }
    // Los avisos que hayan quedado sin escribir (rechazos, bloqueos): con turno si lo hay pronto; si no, esperan.
    if (ctx.avisos.length && !conEscritura(ctx, DURACION.esperaAviso, function () {})) aplazarAvisos(ctx);
    return responder(ctx, cuerpo);
  } catch (err) {
    // El error «interno» no devuelve detalles. Solo el servidor de pruebas pide verlos, con «alFallar».
    if (entorno && typeof entorno.alFallar === "function") { try { entorno.alFallar(err); } catch (x) { /* nada */ } }
    let hora = "";
    try { hora = isoDe(entorno.reloj()); } catch (x) { hora = ""; }
    return { ok: false, error: "interno", mensaje: MENSAJES.interno, v: VERSION, hora: hora };
  }
}

// Lo que sale al abrir la dirección de la puerta en el navegador: lo mismo que «hola».
export function saludar(entorno) {
  return atender(entorno, JSON.stringify({ v: VERSION, accion: "hola" }));
}
