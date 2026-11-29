// Matemópolis · prototipo de cajas · guardar dentro del día (tarea 14 del plan).
//
// La sesión entera (la partida, los escalones y el registro) es un objeto sencillo: se guarda
// como texto en la memoria del navegador después de cada cosa que pasa. Si el navegador se
// cierra o el ordenador se reinicia, al volver a abrir se retoma donde estaba.
// Solo se guarda en este ordenador. No hay alias ni nombres: solo el número de puesto.

/** Las dos claves del prototipo en la memoria del navegador (prefijo propio del juego). */
export const CLAVE = 'matemopolis-p0-sesion';
export const CLAVE_ANTERIOR = 'matemopolis-p0-anterior';
export const VERSION_DEL_GUARDADO = 1;

function memoria() {
  try {
    return window.localStorage;
  } catch {
    return null; // el navegador no deja usarla
  }
}

/** Lee lo guardado: { v, sesion, ui } o null si no hay nada o no se entiende. */
export function leer(clave = CLAVE) {
  const m = memoria();
  if (!m) return null;
  try {
    const texto = m.getItem(clave);
    if (!texto) return null;
    const leido = JSON.parse(texto);
    if (!leido || leido.v !== VERSION_DEL_GUARDADO || !leido.sesion || !leido.sesion.registro) return null;
    return leido;
  } catch {
    return null;
  }
}

/** Guarda la sesión y lo que la pantalla necesita recordar. Devuelve false si no se ha podido. */
export function guardar(sesion, ui, clave = CLAVE) {
  const m = memoria();
  if (!m) return false;
  try {
    m.setItem(clave, JSON.stringify({ v: VERSION_DEL_GUARDADO, sesion, ui }));
    return true;
  } catch {
    return false; // memoria llena o cerrada: el juego sigue, y la pantalla de datos lo avisa
  }
}

/** El principio de todas las claves del prototipo en la memoria del navegador. */
export const PREFIJO = 'matemopolis-p0-';

/** Quita solo la sesión de ahora, sin apartarla (una que aún no ha empezado no deja nada que guardar). */
export function quitar(clave = CLAVE) {
  const m = memoria();
  if (!m) return;
  try {
    m.removeItem(clave);
  } catch {
    // sin memoria no hay nada que quitar
  }
}

/** Las claves del prototipo que hay ahora mismo en la memoria del navegador. */
export function clavesGuardadas() {
  const m = memoria();
  if (!m) return [];
  try {
    const claves = [];
    for (let i = 0; i < m.length; i += 1) {
      const clave = m.key(i);
      if (typeof clave === 'string' && clave.startsWith(PREFIJO)) claves.push(clave);
    }
    return claves;
  } catch {
    return [];
  }
}

/**
 * Las dos marcas del maestro. No son de ninguna sesión ni dicen nada de nadie: son ajustes de
 * este ordenador, que el maestro pone antes del piloto en la pantalla de datos.
 *   MARCA_DE_MONEDAS     este ordenador hace el cajón de monedas (tres o cuatro puestos)
 *   MARCA_SIN_DESCARGA   «Terminar» no descarga el archivo (sin visto bueno de la dirección:
 *                        se copia el resumen de la pantalla de datos; apartado 9.1 del plan)
 */
export const MARCA_DE_MONEDAS = 'matemopolis-p0-monedas';
export const MARCA_SIN_DESCARGA = 'matemopolis-p0-sin-descarga';
export const MARCAS_DEL_MAESTRO = Object.freeze([MARCA_DE_MONEDAS, MARCA_SIN_DESCARGA]);

/** Lee una marca del maestro. false si no está puesta o la memoria no se deja leer. */
export function leerMarca(marca) {
  const m = memoria();
  if (!m) return false;
  try {
    return m.getItem(marca) === 'si';
  } catch {
    return false;
  }
}

/** Pone o quita una marca del maestro. Devuelve false si no se ha podido. */
export function ponerMarca(marca, siONo) {
  const m = memoria();
  if (!m || !MARCAS_DEL_MAESTRO.includes(marca)) return false;
  try {
    if (siONo) m.setItem(marca, 'si');
    else m.removeItem(marca);
    return true;
  } catch {
    return false;
  }
}

/**
 * El borrado de verdad (tarea 14 del plan; apartado 11.5): quita de este navegador la sesión
 * y la que estuviera apartada. No deja copia. Las marcas del maestro se quedan: son ajustes
 * del ordenador, y borrarlas con un ensayo dejaría el piloto sin cajón de monedas.
 * Devuelve true si después no queda nada de ninguna sesión.
 */
export function borrarTodo() {
  const m = memoria();
  if (!m) return false;
  const deSesion = () => clavesGuardadas().filter((clave) => !MARCAS_DEL_MAESTRO.includes(clave));
  try {
    for (const clave of deSesion()) m.removeItem(clave);
  } catch {
    return false;
  }
  return deSesion().length === 0;
}

/**
 * Aparta la sesión guardada (para no perder su registro) y deja el sitio libre para otra.
 * Una sesión que no ha pasado de la portada no tiene nada dentro: se quita sin más, y así no
 * pisa a la que ya estuviera apartada (la sesión buena de antes).
 */
export function apartar() {
  const m = memoria();
  if (!m) return;
  try {
    const texto = m.getItem(CLAVE);
    const guardada = leer();
    const vacia = Boolean(guardada) && guardada.sesion.fase === 'entrada';
    if (texto && !vacia) m.setItem(CLAVE_ANTERIOR, texto);
    m.removeItem(CLAVE);
  } catch {
    // sin memoria no hay nada que apartar
  }
}
