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
