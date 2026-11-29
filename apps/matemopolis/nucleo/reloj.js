// Matemópolis · el reloj (diseno/08-tecnica.md, apartado 4).
//
// Es el ÚNICO archivo de las reglas que mira la hora del ordenador. Todo lo demás recibe la
// hora desde fuera: en el juego se la pasa relojDeVerdad(); en las pruebas y en los alumnos
// robot, relojDePrueba(), que está quieto y solo avanza cuando se le dice. Por eso un robot
// juega una jornada de 18 minutos en milésimas.
//
// Un reloj es un objeto con dos funciones:
//   ahoraMs()   milisegundos (los del ordenador, o los que diga la prueba)
//   hoy()       la fecha del día, «2027-01-11»
//
// Quien mueve el tiempo de la partida es ponerAlDia(partida, datos, reloj.ahoraMs()), de
// sim/economia.js. Aquí no hay ninguna regla del juego.

/** El día 0 del calendario del juego: el mismo del código del barrio. */
export const DIA_CERO = '2026-09-01';

const MS_POR_DIA = 86400000;
const FORMA_DE_FECHA = /^(\d{4})-(\d{2})-(\d{2})$/;

function dosCifras(n) {
  return String(n).padStart(2, '0');
}

// Milisegundos de una fecha «AAAA-MM-DD» a medianoche (sin husos: solo sirve para restar días).
// Lanza un error si el texto no es una fecha que exista.
function msDeLaFecha(fecha) {
  const trozos = FORMA_DE_FECHA.exec(String(fecha));
  const ms = trozos ? Date.parse(`${fecha}T00:00:00Z`) : NaN;
  if (Number.isNaN(ms) || new Date(ms).toISOString().slice(0, 10) !== fecha) {
    throw new Error(`«${fecha}» no es una fecha con la forma AAAA-MM-DD`);
  }
  return ms;
}

/** El reloj del juego: lee la hora y la fecha del ordenador. */
export function relojDeVerdad() {
  return {
    ahoraMs: () => Date.now(),
    hoy: () => {
      const d = new Date();
      return `${d.getFullYear()}-${dosCifras(d.getMonth() + 1)}-${dosCifras(d.getDate())}`;
    },
  };
}

/**
 * El reloj de las pruebas y de los robots: está quieto.
 *   avanzar(ms)        hace pasar esos milisegundos (con un número negativo, atrasa el reloj)
 *   ponerFecha(fecha)  cambia el día; la hora no se mueve
 * La fecha no cambia sola al avanzar: se cambia con ponerFecha.
 */
export function relojDePrueba(inicioMs = 0, fecha = '2027-01-11') {
  if (!Number.isFinite(inicioMs)) throw new Error(`El reloj de prueba pide una hora en milisegundos y ha recibido «${inicioMs}»`);
  msDeLaFecha(fecha);
  let ahora = inicioMs;
  let dia = fecha;
  return {
    ahoraMs: () => ahora,
    hoy: () => dia,
    avanzar(ms) {
      if (!Number.isFinite(ms)) throw new Error(`No se puede avanzar «${ms}» milisegundos`);
      ahora += ms;
      return ahora;
    },
    ponerFecha(nueva) {
      msDeLaFecha(nueva);
      dia = nueva;
      return dia;
    },
  };
}

/**
 * Días pasados desde el 1 de septiembre de 2026 (0 ese día; negativo si es anterior).
 * Es el número que pide el motor de dominio y el «día» del código del barrio.
 */
export function diaEntero(fecha) {
  return Math.round((msDeLaFecha(fecha) - msDeLaFecha(DIA_CERO)) / MS_POR_DIA);
}
