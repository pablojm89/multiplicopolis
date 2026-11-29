// Monta un cuaderno entero para una prueba, de dos maneras que tienen que comportarse igual:
//   «nucleo»: los módulos del núcleo sobre el almacén en memoria.
//   «gs»:     el archivo que se pega en Apps Script (apps-script/listo-para-pegar/cuaderno.gs), ejecutado tal cual
//             sobre las hojas de mentira.
// Las mismas pruebas se pasan por las dos.
import { fileURLToPath } from "node:url";
import { atender } from "../nucleo/cuaderno.js";
import * as ordenes from "../nucleo/maestro.js";
import { PESTANAS } from "../nucleo/constantes.js";
import { entornoDePruebas } from "./entorno-de-pruebas.js";
import { googleDeMentira, cargarGs } from "./google-de-mentira.js";

export const MONTAJES = ["nucleo", "gs"];
export const RUTA_GS = fileURLToPath(new URL("../apps-script/listo-para-pegar/cuaderno.gs", import.meta.url));
const copia = x => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));

export function montar(tipo, opciones = {}) {
  const fallosInternos = [];
  let m;
  if (tipo === "nucleo") {
    const base = entornoDePruebas(opciones);
    base.entorno.alFallar = err => fallosInternos.push(err);
    m = {
      pedir: cuerpo => copia(atender(base.entorno, typeof cuerpo === "string" ? cuerpo : JSON.stringify(cuerpo))),
      maestro: (orden, datos) => copia(ordenes[orden](base.entorno, datos)),
      tabla: nombre => base.tabla(nombre),
      avanzar: ms => base.avanzar(ms),
      perderMemoria: () => base.perderMemoria(),
      secreto: nombre => base.secretos.get(nombre),
      // Escribe en una celda como lo haría el maestro con el teclado. «fila» es la fila de datos (la primera es la 1).
      teclear(pestana, fila, columna, valor) {
        const filas = base.pestanas.get(pestana), c = filas[0].indexOf(columna);
        while (filas[fila].length <= c) filas[fila].push("");
        filas[fila][c] = valor;
      },
      cabecera: nombre => base.pestanas.get(nombre)[0].slice(),
      ponerCabecera(pestana, antes, despues) { const f = base.pestanas.get(pestana)[0]; f[f.indexOf(antes)] = despues; },
      // Cuela una función cada vez que el programa toca la hoja (para probar dos peticiones a la vez).
      alTocar(funcion) { base.entorno.almacen.alTocar = funcion; },
      cerrojoCogido: () => base.entorno.cerrojo.cogido("escribir"),
      // Como si otra petición tuviera cogido el turno de escritura.
      ocuparTurno: () => base.entorno.cerrojo.coger("escribir", 0),
      liberarTurno: () => base.entorno.cerrojo.soltar("escribir"),
      faltas: () => [],
      matriz: nombre => (base.pestanas.get(nombre) || []).map(f => f.slice()),
      existe: nombre => base.pestanas.has(nombre),
      invertirFilas(pestana) { const f = base.pestanas.get(pestana); base.pestanas.set(pestana, [f[0], ...f.slice(1).reverse()]); },
      insertarColumnaDelMaestro(pestana, posicion, titulo) { base.pestanas.get(pestana).forEach((f, i) => { while (f.length < posicion - 1) f.push(""); f.splice(posicion - 1, 0, i ? "" : titulo); }); },
      // Las listas de columnas con las que trabaja el programa (para simular una versión nueva con una columna más).
      pestanasDelPrograma: () => PESTANAS,
      contar: () => ({ lecturas: base.entorno.almacen.lecturas, escrituras: base.entorno.almacen.escrituras }),
      base,
    };
  } else {
    const doble = googleDeMentira({ ahora: opciones.ahora, sinCerrojoDeUsuario: opciones.sinCerrojoDeUsuario });
    const gs = cargarGs(RUTA_GS, doble);
    m = {
      pedir: cuerpo => gs.post(cuerpo),
      maestro: (orden, datos) => gs.cuaderno(orden, datos),
      tabla: nombre => doble.tabla(nombre),
      avanzar: ms => doble.avanzar(ms),
      perderMemoria: () => doble.perderMemoria(),
      secreto: nombre => doble.propiedades.get(nombre),
      teclear(pestana, fila, columna, valor) { const h = doble.hoja(pestana); h.teclear(fila + 1, h.columnaDe(columna), valor); },
      cabecera: nombre => doble.hoja(nombre).matriz()[0].slice(),
      ponerCabecera(pestana, antes, despues) { const h = doble.hoja(pestana); h.firme.celdas.set("1," + h.columnaDe(antes), despues); },
      alTocar(funcion) { doble.alTocar = funcion; },
      cerrojoCogido: () => doble.cerrojos.programa.duenio !== null,
      ocuparTurno: () => { doble.cerrojos.programa.duenio = -1; },
      liberarTurno: () => { doble.cerrojos.programa.duenio = null; },
      faltas: () => doble.faltas,
      matriz: nombre => (doble.hoja(nombre) ? doble.hoja(nombre).matriz() : []),
      existe: nombre => !!doble.hoja(nombre),
      invertirFilas(pestana) { doble.hoja(pestana).invertirFilas(); },
      insertarColumnaDelMaestro(pestana, posicion, titulo) { doble.hoja(pestana).insertarColumnaAMano(posicion, titulo); },
      pestanasDelPrograma: () => gs.contexto.Cuaderno.PESTANAS,
      contar: () => ({ lecturas: doble.lecturas, escrituras: doble.escrituras }),
      doble, gs,
    };
  }
  m.tipo = tipo;
  m.fallosInternos = fallosInternos;

  /* ── Atajos para las pruebas ── */
  // Prepara el libro y crea una clase de 5.º con las fechas de los trimestres puestas.
  m.conClase = (datos = {}) => {
    m.maestro("preparar", {});
    m.clase = m.maestro("nuevaClase", { grupo: datos.grupo || "5B", curso: datos.curso || 5, alumnos: datos.alumnos || 3, reserva: 0, confirmada: true });
    const n = m.tabla("Clases").length;
    m.teclear("Clases", n, "t1_hasta", "2026-12-22");
    m.teclear("Clases", n, "t2_hasta", "2027-03-19");
    // «propuestas»: los juegos a los que el maestro admite, en esta clase, una nota ya calculada.
    if (datos.propuestas) m.teclear("Clases", n, "propuestas", datos.propuestas);
    m.perderMemoria();
    return m.clase;
  };
  m.credencial = () => m.secreto("credencial");
  // Entra el alumno de la tarjeta n (1, 2…). «enCasa» entra sin la credencial de aula.
  m.entrar = (n = 1, extra = {}) => {
    const t = extra.tarjeta || m.clase.tarjetas[n - 1];
    const cuerpo = { v: 3, accion: "entrar", juego: extra.juego || "lalupa", aula: extra.aula || m.clase.aula, usuario: t.usuario, clave: extra.clave === undefined ? t.clave : extra.clave };
    if (!extra.enCasa) cuerpo.credencial = m.credencial();
    return m.pedir(cuerpo);
  };
  // Guarda unos elementos con un pase (o, con «resguardo», con un resguardo).
  m.guardar = (permiso, items, extra = {}) => {
    const cuerpo = { v: 3, accion: "guardar", juego: extra.juego || "lalupa", items };
    cuerpo[extra.resguardo ? "resguardo" : "pase"] = permiso;
    if (!extra.enCasa) cuerpo.credencial = m.credencial();
    return m.pedir(cuerpo);
  };
  // Las filas de una pestaña sin la copia cruda, para comparar.
  m.filas = (nombre, filtro) => m.tabla(nombre).map(f => { const { _cruda, ...resto } = f; return resto; }).filter(filtro || (() => true));
  return m;
}

/* ── Elementos de ejemplo (los del apartado 4.5 del diseño) ── */
export const nota = (id = "r-k3f9x2mq", datos = {}) => ({ id, tipo: "nota", datos: { codigo: "LCL.5.5.1", aciertos: 9, intentos: 10, clase: "caso", titulo: "El caso de la tilde perdida", ...datos } });
export const destreza = (id = "tilde-agudas", datos = {}) => ({ id, tipo: "destreza", datos: { area: "LCL", destreza: id, nombre: "Tilde en las agudas", nivel: 3, estado: "dominada", aciertos: 58, intentos: 61, dias: 7, ...datos } });
export const sesion = (id = "20270112-k3f9", datos = {}) => ({ id, tipo: "sesion", datos: { dia: "2027-01-12", minutos: 31, actividades: 3, respuestas: 42, aciertos: 35, ...datos } });
export const evidencia = (id = "ef-4k2m9x1p", datos = {}) => ({ id, tipo: "evidencia", datos: { lugar: "pista", actividad: "mate-arena", evento: "partido", datos: { puntos: 7, dianas: 3, rescates: 2 }, ...datos } });
export const partida = (id = "g-8843", datos = {}) => ({ id, tipo: "partida", datos: { hueco: "principal", sobre: [], avance: 38, datos: { casos: [1, 2, 3] }, ...datos } });
