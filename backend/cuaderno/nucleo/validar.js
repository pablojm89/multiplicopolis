// Lo que el programa comprueba de cada elemento antes de guardarlo (diseño, apartado 4.6).
// Son funciones puras: no leen ni escriben la hoja. Cada una devuelve el elemento ya limpio, o el motivo del rechazo.
// Por la puerta no llega solo lo que mandan los juegos: llega lo que mande cualquiera con un permiso.

import { AREAS, AREA_DE_JUEGO, TIPOS, CLASES_DE_NOTA, JUEGOS_CON_PROPUESTA, ESTADOS_DE_DESTREZA, HUECOS, CAMPOS_PROHIBIDOS, LIMITES, DURACION } from "./constantes.js";
import { esObjeto, esEntero, textoCorto, esDia, diaDe, notaDe, calificacionDe, criterioCorto, FORMA_ID, FORMA_CORTA } from "./utiles.js";

function rechazo(id, tipo, motivo) { return { ok: false, id: id, tipo: tipo, motivo: motivo }; }

// La fecha que dice el elemento vale si no es futura ni tiene más de cinco semanas; si no, vale la de llegada.
export function fechaAceptada(ahora, cuando) {
  if (cuando === undefined || cuando === null) return { ms: ahora, cambiada: false };
  const ms = typeof cuando === "string" && cuando.length <= 40 ? Date.parse(cuando) : NaN;
  if (isNaN(ms) || ms > ahora + DURACION.margenFuturo || ms < ahora - DURACION.diasAtras * 86400000) return { ms: ahora, cambiada: true };
  return { ms: Math.min(ms, ahora), cambiada: false };
}

function contador(v) { return v === undefined || v === null ? 0 : esEntero(v, 0, LIMITES.contador) ? v : null; }

function validarNota(quien, id, d, fecha) {
  const clase = d.clase === undefined ? "practica" : d.clase;
  if (CLASES_DE_NOTA.indexOf(clase) < 0) return rechazo(id, "nota", "clase");
  const titulo = textoCorto(d.titulo, LIMITES.titulo);
  if (titulo === null) return rechazo(id, "nota", "titulo");
  let codigo = "", criterio = "", area = AREA_DE_JUEGO[quien.juego];
  if (d.area !== undefined && d.area !== "") {
    if (AREAS.indexOf(d.area) < 0) return rechazo(id, "nota", "area");
    area = d.area;
  }
  if (d.codigo !== undefined && d.codigo !== "" && d.codigo !== null) {
    criterio = criterioCorto(d.codigo);
    // El código existe, es del curso del alumno y, si el envío dice área, es de esa área.
    if (criterio === null || d.codigo.split(".")[1] !== quien.curso || (d.area && d.codigo.split(".")[0] !== d.area)) return rechazo(id, "nota", "codigo");
    codigo = d.codigo;
    area = codigo.split(".")[0];
  }
  let sello = "";
  if (d.sello !== undefined && d.sello !== null) {
    if (!esEntero(d.sello, 0, 4)) return rechazo(id, "nota", "sello");
    sello = d.sello;
  }
  const antes = d.antes === true;
  const limpio = { codigo: codigo, criterio: criterio, area: area, clase: clase, titulo: titulo, sello: sello, antes: antes, dia: diaDe(antes ? quien.ahora : fecha.ms) };
  if (clase === "propuesta") {
    // Una nota ya hecha: solo de los juegos apuntados, y solo en las clases donde el maestro ha dicho que ese juego
    // pone nota (columna «propuestas» de «Clases»); con criterio, y con el trimestre en su identificador.
    // Y solo de criterios del área del juego: Matemópolis no pone nota de Lengua ni de Educación Física.
    const m = /^propuesta-(.+)-t([123])$/.exec(id);
    if (JUEGOS_CON_PROPUESTA.indexOf(quien.juego) < 0 || (quien.propuestas || []).indexOf(quien.juego) < 0 || !codigo || !m || m[1] !== codigo ||
      codigo.split(".")[0] !== AREA_DE_JUEGO[quien.juego]) return rechazo(id, "nota", "propuesta");
    if (d.nota !== null && d.nota !== undefined && !esEntero(d.nota, 1, 10)) return rechazo(id, "nota", "propuesta");
    // El trimestre lo decide el programa con las fechas de la clase: vale el de hoy y, unos días, el que acaba de terminar.
    if ((quien.trimestres || []).indexOf(Number(m[2])) < 0) return rechazo(id, "nota", "trimestre");
    limpio.nota = d.nota === null || d.nota === undefined ? "" : d.nota;
    limpio.calificacion = limpio.nota === "" ? "" : calificacionDe(limpio.nota);
    limpio.aciertos = ""; limpio.intentos = "";
    limpio.trimestre = Number(m[2]);
    limpio.cuando = antes ? quien.ahora : fecha.ms;
    return { ok: true, id: id, tipo: "nota", d: limpio };
  }
  if (!esEntero(d.aciertos, 0, LIMITES.contador) || !esEntero(d.intentos, 1, LIMITES.contador) || d.aciertos > d.intentos) return rechazo(id, "nota", "numeros");
  limpio.aciertos = d.aciertos; limpio.intentos = d.intentos;
  limpio.nota = notaDe(d.aciertos, d.intentos);
  limpio.calificacion = calificacionDe(limpio.nota);
  return { ok: true, id: id, tipo: "nota", d: limpio };
}

function validarDestreza(quien, id, d, fecha) {
  const destreza = d.destreza === undefined ? id : d.destreza;
  if (typeof destreza !== "string" || !FORMA_ID.test(destreza)) return rechazo(id, "destreza", "id");
  const area = d.area === undefined || d.area === "" ? AREA_DE_JUEGO[quien.juego] : d.area;
  if (AREAS.indexOf(area) < 0) return rechazo(id, "destreza", "area");
  const nombre = textoCorto(d.nombre, LIMITES.titulo);
  if (nombre === null) return rechazo(id, "destreza", "titulo");
  if (ESTADOS_DE_DESTREZA.indexOf(d.estado) < 0) return rechazo(id, "destreza", "estado");
  // «dias» se admite por compatibilidad, pero no se usa: los días de práctica los cuenta la hoja con sus fechas.
  const aciertos = contador(d.aciertos), intentos = contador(d.intentos), dias = d.dias === undefined ? 0 : d.dias;
  if (!esEntero(d.nivel, 0, 4) || aciertos === null || intentos === null || aciertos > intentos || !esEntero(dias, 0, 400)) return rechazo(id, "destreza", "numeros");
  // «mas»: lo que este dispositivo ha sumado desde su último guardado confirmado, en trozos con identificador.
  // Con «mas», la hoja suma en lugar de sustituir, y recuerda los identificadores para no contar dos veces un reenvío.
  let mas = null;
  if (d.mas !== undefined && d.mas !== null) {
    const vale = Array.isArray(d.mas) && d.mas.length >= 1 && d.mas.length <= LIMITES.sumas && d.mas.every(function (x) {
      return esObjeto(x) && typeof x.id === "string" && FORMA_CORTA.test(x.id) && esEntero(x.aciertos, 0, LIMITES.contador) && esEntero(x.intentos, 0, LIMITES.contador) && x.aciertos <= x.intentos;
    });
    if (!vale) return rechazo(id, "destreza", "numeros");
    mas = d.mas.map(function (x) { return { id: x.id, aciertos: x.aciertos, intentos: x.intentos }; });
  }
  return {
    ok: true, id: id, tipo: "destreza",
    d: { destreza: destreza, area: area, nombre: nombre, nivel: d.nivel, estado: d.estado, aciertos: aciertos, intentos: intentos, dia: diaDe(fecha.ms),
      mas: mas, auto: d.auto === true },
  };
}

function validarSesion(quien, id, d) {
  if (!esDia(d.dia)) return rechazo(id, "sesion", "dia");
  const minutos = d.minutos === undefined || d.minutos === null ? 0 : d.minutos;
  const actividades = contador(d.actividades), respuestas = contador(d.respuestas), aciertos = contador(d.aciertos);
  if (!esEntero(minutos, 0, 1440) || actividades === null || respuestas === null || aciertos === null || aciertos > respuestas) return rechazo(id, "sesion", "numeros");
  // El día de la sesión tampoco puede ser futuro ni de hace más de cinco semanas.
  const hoy = diaDe(quien.ahora), limite = diaDe(quien.ahora - DURACION.diasAtras * 86400000);
  const fuera = d.dia > hoy || d.dia < limite;
  return {
    ok: true, id: id, tipo: "sesion", fechaCambiada: fuera,
    d: { dia: fuera ? hoy : d.dia, minutos: minutos, actividades: actividades, respuestas: respuestas, aciertos: aciertos },
  };
}

function validarEvidencia(quien, id, d, fecha) {
  // Tienen que ser textos: una lista o un número también «pasan» la forma al convertirse, y acabarían en la celda.
  const esCorto = function (v) { return typeof v === "string" && FORMA_CORTA.test(v); };
  if (!esCorto(d.lugar) || !esCorto(d.actividad) || !esCorto(d.evento)) return rechazo(id, "evidencia", "forma");
  const datos = d.datos === undefined ? {} : d.datos;
  if (!esObjeto(datos)) return rechazo(id, "evidencia", "datos");
  const claves = Object.keys(datos);
  // Solo números, sí o no e identificadores cortos: no cabe una frase.
  const vale = claves.length <= 20 && claves.every(function (k) {
    const v = datos[k];
    return FORMA_CORTA.test(k) && (typeof v === "boolean" || (typeof v === "number" && isFinite(v)) || (typeof v === "string" && FORMA_CORTA.test(v)));
  });
  const escrito = vale ? JSON.stringify(datos) : "";
  if (!vale || escrito.length > LIMITES.datosEvidencia) return rechazo(id, "evidencia", "datos");
  return { ok: true, id: id, tipo: "evidencia", d: { lugar: d.lugar, actividad: d.actividad, evento: d.evento, datos: escrito, dia: diaDe(fecha.ms) } };
}

// Busca, a cualquier profundidad, un campo que no puede salir del dispositivo.
export function campoProhibido(valor, hondura) {
  if ((hondura || 0) > 40) return "(demasiado hondo)";
  if (Array.isArray(valor)) {
    for (let i = 0; i < valor.length; i++) { const c = campoProhibido(valor[i], (hondura || 0) + 1); if (c) return c; }
    return "";
  }
  if (!esObjeto(valor)) return "";
  const claves = Object.keys(valor);
  for (let i = 0; i < claves.length; i++) {
    if (CAMPOS_PROHIBIDOS.indexOf(claves[i].toLowerCase()) >= 0) return claves[i];
    const c = campoProhibido(valor[claves[i]], (hondura || 0) + 1);
    if (c) return c;
  }
  return "";
}

function validarPartida(quien, id, d) {
  if (HUECOS.indexOf(d.hueco) < 0) return rechazo(id, "partida", "hueco");
  const sobre = d.sobre === undefined ? [] : d.sobre;
  if (!Array.isArray(sobre) || sobre.length > LIMITES.sobre || !sobre.every(function (s) { return typeof s === "string" && FORMA_ID.test(s); })) return rechazo(id, "partida", "forma");
  if (!esEntero(d.avance, 0, 1000000000) || !esObjeto(d.datos)) return rechazo(id, "partida", "forma");
  if (campoProhibido(d.datos)) return rechazo(id, "partida", "campo");
  const escrito = JSON.stringify(d.datos);
  if (escrito.length > LIMITES.partida) return rechazo(id, "partida", "grande");
  return { ok: true, id: id, tipo: "partida", d: { hueco: d.hueco, sobre: sobre, avance: d.avance, escrito: escrito } };
}

// quien = { juego, usuario, aula, curso, estado, donde («aula» o «casa»), deCasa («progreso» o «todo»), ahora,
//           propuestas (juegos a los que esta clase admite nota ya calculada), trimestres (los que hoy se admiten) }
export function validarElemento(quien, item) {
  if (!esObjeto(item)) return rechazo("", "", "forma");
  const id = typeof item.id === "string" ? item.id.slice(0, 80) : "";
  const tipo = typeof item.tipo === "string" ? item.tipo.slice(0, 20) : "";
  if (!FORMA_ID.test(id)) return rechazo(id, tipo, "id");
  if (TIPOS.indexOf(tipo) < 0) return rechazo(id, tipo, "tipo");
  if (!esObjeto(item.datos)) return rechazo(id, tipo, "forma");
  // La pantalla de la clase teclea su contraseña delante de todos: solo se le admiten evidencias.
  if (quien.estado === "pantalla" && tipo !== "evidencia") return rechazo(id, tipo, "pantalla");
  // Desde fuera del aula, las notas y las evidencias solo entran en las clases con «de_casa» = todo.
  if (quien.donde !== "aula" && quien.deCasa !== "todo" && (tipo === "nota" || tipo === "evidencia")) return rechazo(id, tipo, "casa");
  const fecha = fechaAceptada(quien.ahora, item.cuando);
  let r;
  if (tipo === "nota") r = validarNota(quien, id, item.datos, fecha);
  else if (tipo === "destreza") r = validarDestreza(quien, id, item.datos, fecha);
  else if (tipo === "sesion") r = validarSesion(quien, id, item.datos);
  else if (tipo === "evidencia") r = validarEvidencia(quien, id, item.datos, fecha);
  else r = validarPartida(quien, id, item.datos);
  if (r.ok && fecha.cambiada && tipo !== "partida" && tipo !== "sesion") r.fechaCambiada = true;
  return r;
}
