// Matemópolis · prototipo · la puerta de los dibujos.
//
// Con «?dibujos» en la dirección (prototipo/?dibujos) se juega el MISMO prototipo con los
// dibujos aprobados encima (ui/dibujos.js y ui/dibujos.css): es para ver cómo lo verá un niño,
// no para el piloto. Sin «?dibujos» este archivo no hace nada: no carga los dibujos, no cambia
// ninguna pantalla y las direcciones de las otras páginas se quedan como estaban.

/** true si la dirección pide los dibujos («?dibujos»). */
export const CON_DIBUJOS = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('dibujos');

/**
 * La dirección de otra página del prototipo, con «?dibujos» si esta lo lleva: así se conservan
 * al ir a las puertas, al cajón de monedas o a los enunciados, y al volver.
 *   'puertas.html' → 'puertas.html?dibujos'      './#saltar' → './?dibujos#saltar'
 * Sin dibujos, la devuelve tal cual.
 */
export function conLosDibujos(direccion) {
  if (!CON_DIBUJOS) return direccion;
  const corte = direccion.indexOf('#');
  const sinAncla = corte < 0 ? direccion : direccion.slice(0, corte);
  const ancla = corte < 0 ? '' : direccion.slice(corte);
  if (/[?&]dibujos(?:[=&]|$)/.test(sinAncla)) return direccion;
  return `${sinAncla}${sinAncla.includes('?') ? '&' : '?'}dibujos${ancla}`;
}

/**
 * Carga los dibujos si la dirección los pide. «raiz» es el <main id="pantalla"> y «ctx», lo que
 * el juego sabe de la partida (en las piezas de medida, null). Devuelve el objeto de los dibujos
 * (con «pintado()», que el juego llama después de pintar) o null. Si algo falla, el juego sigue
 * sin dibujos.
 */
export async function cargarLosDibujos(raiz, ctx = null) {
  if (!CON_DIBUJOS || !raiz) return null;
  try {
    const modulo = await import('./dibujos.js');
    return await modulo.activar(raiz, ctx);
  } catch (fallo) {
    console.warn('No se han podido cargar los dibujos:', fallo);
    return null;
  }
}

/**
 * Una partida que se juega con los dibujos queda marcada para siempre («dibujos: true» en la
 * cabecera de su registro), aunque empezara sin ellos: así analizar-piloto.js la aparta. Al
 * revés no se desmarca: lo que se jugó con dibujos no es del piloto, y la pantalla de datos lo
 * dice para que el maestro la borre antes de que juegue un niño. Devuelve true si la ha marcado.
 */
export function marcarLaSesion(sesion) {
  const cabecera = sesion?.registro?.cabecera;
  if (!CON_DIBUJOS || !cabecera || cabecera.dibujos === true) return false;
  cabecera.dibujos = true;
  return true;
}
