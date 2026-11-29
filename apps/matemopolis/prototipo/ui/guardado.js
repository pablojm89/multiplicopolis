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
 * El borrado de verdad (tarea 14 del plan; apartado 11.5): quita de este navegador TODO lo del
 * prototipo: la sesión, la que estuviera apartada y la marca del cajón de monedas. No deja copia.
 * Devuelve true si después no queda ninguna clave con el prefijo del prototipo.
 */
export function borrarTodo() {
  const m = memoria();
  if (!m) return false;
  try {
    for (const clave of clavesGuardadas()) m.removeItem(clave);
  } catch {
    return false;
  }
  return clavesGuardadas().length === 0;
}

/** Aparta la sesión guardada (para no perder su registro) y deja el sitio libre para otra. */
export function apartar() {
  const m = memoria();
  if (!m) return;
  try {
    const texto = m.getItem(CLAVE);
    if (texto) m.setItem(CLAVE_ANTERIOR, texto);
    m.removeItem(CLAVE);
  } catch {
    // sin memoria no hay nada que apartar
  }
}
