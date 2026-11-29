// Un entorno completo para el núcleo, sin Google: almacén en memoria (que se puede guardar en un archivo),
// caja de secretos, memoria rápida que caduca, cerrojos de verdad, reloj que se mueve a mano y azar repetible.
// Lo usan las pruebas y el servidor de pruebas. No es Google: lo que pase aquí no demuestra nada del servicio real.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { randomBytes } from "node:crypto";

// Azar repetible a partir de una semilla (para pruebas). Sin semilla, azar de verdad.
export function azarDe(semilla) {
  if (semilla === undefined || semilla === null) return n => [...randomBytes(n)];
  let a = semilla >>> 0;
  const siguiente = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) & 255;
  };
  return n => Array.from({ length: n }, siguiente);
}

export function entornoDePruebas(opciones = {}) {
  const estado = { ahora: opciones.ahora ?? Date.UTC(2027, 0, 12, 8, 0, 0), relojReal: !!opciones.relojReal };
  const reloj = opciones.reloj || (() => (estado.relojReal ? Date.now() : estado.ahora));

  /* ── Cerrojos: uno por nombre. Quien no lo consigue no puede esperar (todo es síncrono): recibe «no». ── */
  const cogidos = new Set();
  const cerrojo = {
    intentos: [],
    coger(nombre, ms) { this.intentos.push({ nombre, ms }); if (cogidos.has(nombre)) return false; cogidos.add(nombre); return true; },
    soltar(nombre) { cogidos.delete(nombre); },
    cogido: nombre => cogidos.has(nombre),
  };

  /* ── Almacén: cada pestaña es una lista de filas ── */
  const pestanas = new Map();
  const almacen = {
    alTocar: null,          // las pruebas ponen aquí una función para colar otra petición en medio
    exigirCerrojo: true,    // escribir sin el turno cogido es un error
    lecturas: 0, escrituras: 0,
    tocar(op, nombre) { if (this.alTocar) this.alTocar(op, nombre); },
    existe(nombre) { return pestanas.has(nombre); },
    crear(nombre, cabecera) {
      if (pestanas.has(nombre)) throw new Error("Ya existe la pestaña " + nombre);
      this.comprobarTurno();
      pestanas.set(nombre, [cabecera.slice()]);
    },
    comprobarTurno() { if (this.exigirCerrojo && !cerrojo.cogido("escribir")) throw new Error("Escritura en la hoja sin tener cogido el turno"); },
    filasDe(nombre) { const f = pestanas.get(nombre); if (!f) throw new Error("Falta la pestaña " + nombre); return f; },
    tamano(nombre) {
      this.tocar("tamano", nombre);
      const filas = this.filasDe(nombre);
      let ultima = 0, ancho = 0;
      filas.forEach((f, i) => f.forEach((v, c) => { if (v !== "" && v !== undefined && v !== null) { ultima = Math.max(ultima, i + 1); ancho = Math.max(ancho, c + 1); } }));
      return { filas: ultima, columnas: ancho };
    },
    leer(nombre, fila, columna, nFilas, nColumnas) {
      this.tocar("leer", nombre);
      this.lecturas++;
      const filas = this.filasDe(nombre);
      return Array.from({ length: nFilas }, (_, r) => Array.from({ length: nColumnas }, (_, c) => {
        const v = (filas[fila - 1 + r] || [])[columna - 1 + c];
        return v === undefined || v === null ? "" : v;
      }));
    },
    escribir(nombre, fila, columna, matriz) {
      this.tocar("escribir", nombre);
      this.comprobarTurno();
      this.escrituras++;
      const filas = this.filasDe(nombre);
      matriz.forEach((linea, r) => {
        while (filas.length < fila + r) filas.push([]);
        const destino = filas[fila - 1 + r];
        linea.forEach((v, c) => {
          if (typeof v === "string" && v.length > 50000) throw new Error("Una celda no admite más de 50.000 caracteres");
          while (destino.length < columna + c) destino.push("");
          destino[columna - 1 + c] = v;
        });
      });
    },
    insertarColumna(nombre, columna) {
      this.comprobarTurno();
      this.filasDe(nombre).forEach(f => { while (f.length < columna - 1) f.push(""); f.splice(columna - 1, 0, ""); });
    },
    borrarFilas(nombre, numeros) {
      this.comprobarTurno();
      const filas = this.filasDe(nombre);
      [...numeros].sort((a, b) => b - a).forEach(n => filas.splice(n - 1, 1));
    },
    asentar() {},
  };

  /* ── Caja de secretos y memoria rápida ── */
  const secretos = new Map();
  const caja = { leer: n => (secretos.has(n) ? secretos.get(n) : null), escribir: (n, v) => { secretos.set(n, String(v)); } };
  const rapida = new Map();
  const memoria = {
    leer(clave) {
      almacen.tocar("memoria", clave);
      const x = rapida.get(clave);
      if (!x) return null;
      if (x.hasta <= reloj()) { rapida.delete(clave); return null; }
      return x.valor;
    },
    escribir(clave, valor, segundos) { rapida.set(clave, { valor: String(valor), hasta: reloj() + segundos * 1000 }); },
    borrar(clave) { rapida.delete(clave); },
  };

  const entorno = { almacen, caja, memoria, cerrojo: opciones.cerrojo ? opciones.cerrojo(cerrojo) : cerrojo, reloj, azar: azarDe(opciones.semilla === undefined ? 1 : opciones.semilla) };

  /* ── Guardar en un archivo y volver a cargar (para el servidor de pruebas) ── */
  const volcar = () => ({ pestanas: Object.fromEntries(pestanas), secretos: Object.fromEntries(secretos) });
  const cargar = datos => {
    pestanas.clear(); secretos.clear();
    Object.entries(datos.pestanas || {}).forEach(([k, v]) => pestanas.set(k, v));
    Object.entries(datos.secretos || {}).forEach(([k, v]) => secretos.set(k, v));
  };
  if (opciones.archivo && existsSync(opciones.archivo)) cargar(JSON.parse(readFileSync(opciones.archivo, "utf8")));

  return {
    entorno, estado, pestanas, secretos,
    avanzar(ms) { estado.ahora += ms; },
    // La memoria rápida de Google puede perder datos cuando quiere.
    perderMemoria() { rapida.clear(); },
    memoriaCruda: rapida,
    // Las filas de una pestaña como objetos, por el nombre de su cabecera (para comprobar en las pruebas).
    tabla(nombre) {
      const filas = pestanas.get(nombre) || [];
      const cabecera = (filas[0] || []).map(String);
      return filas.slice(1).filter(f => f.some(v => v !== "" && v !== undefined)).map(f => Object.assign(Object.fromEntries(cabecera.map((c, i) => [c, f[i] === undefined ? "" : f[i]])), { _cruda: f }));
    },
    volcar, cargar,
    guardarEnArchivo() { if (opciones.archivo) writeFileSync(opciones.archivo, JSON.stringify(volcar())); },
  };
}
