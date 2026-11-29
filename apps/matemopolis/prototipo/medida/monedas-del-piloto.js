// Matemópolis · piezas de medida del piloto · el cajón de monedas, sin pantalla
// (tarea 16 de diseno/09-entrega-0-prototipo.md, apartado 6.3; pregunta 7 del piloto).
//
// Pide juntar cuatro cantidades con monedas: dos pulsando y dos arrastrando. Lo que se mide de
// cada una son los segundos, las monedas quitadas y las monedas soltadas fuera del platillo.
// El cajón no suma lo que se lleva puesto: la cuenta es del niño (sección 07).
//
// Aquí no hay pantalla, ni reloj, ni azar: el platillo es un objeto sencillo que no se cambia
// (cada función devuelve uno nuevo) y la hora llega desde fuera, en milisegundos.

/** Las monedas del cajón, de mayor a menor, como en la maqueta 04. El valor va en céntimos. */
export const MONEDAS = Object.freeze([
  Object.freeze({ id: '2e', valor: 200, rotulo: '2 €', euro: true }),
  Object.freeze({ id: '1e', valor: 100, rotulo: '1 €', euro: true }),
  Object.freeze({ id: '50c', valor: 50, rotulo: '50 cts', euro: false }),
  Object.freeze({ id: '20c', valor: 20, rotulo: '20 cts', euro: false }),
  Object.freeze({ id: '10c', valor: 10, rotulo: '10 cts', euro: false }),
  Object.freeze({ id: '5c', valor: 5, rotulo: '5 cts', euro: false }),
]);

export const MANERAS = Object.freeze(['clic', 'arrastre']);

/** En el platillo no caben más monedas que estas (es lo que cabe en la pantalla). */
export const CABEN = 10;

// Dos parejas de cantidades igual de difíciles: cada una sale con tres monedas como poco, una
// sin euro y otra con él. Así da lo mismo qué pareja toca con clic y cuál con arrastre.
const PAREJAS = Object.freeze([Object.freeze([80, 170]), Object.freeze([90, 160])]);

// Las cuatro variantes: quién empieza con clic y qué pareja le toca a cada manera. Con cuatro
// puestos seguidos, cada manera va primero dos veces y cada pareja sale dos veces con cada una.
const VARIANTES = Object.freeze([
  Object.freeze({ maneras: ['clic', 'arrastre'], parejas: [0, 1] }),
  Object.freeze({ maneras: ['arrastre', 'clic'], parejas: [0, 1] }),
  Object.freeze({ maneras: ['clic', 'arrastre'], parejas: [1, 0] }),
  Object.freeze({ maneras: ['arrastre', 'clic'], parejas: [1, 0] }),
]);

/**
 * Las cuatro cantidades de ese puesto, en su orden: [{ manera, cantidad }, …]. Siempre dos
 * seguidas con una manera y dos con la otra; cuál va primero cambia de un puesto al siguiente.
 */
export function ordenDelPuesto(puesto) {
  if (!Number.isInteger(puesto) || puesto < 1) throw new Error(`El puesto es un número entero, de 1 en adelante, y ha llegado «${puesto}»`);
  const v = VARIANTES[(puesto - 1) % VARIANTES.length];
  return v.maneras.flatMap((manera, i) => PAREJAS[v.parejas[i]].map((cantidad) => ({ manera, cantidad })));
}

/** «1 € 70 cts», «80 cts», «2 €»: siempre en dos unidades y sin decimales. */
export function escribirDinero(centimos) {
  if (!Number.isInteger(centimos) || centimos < 0) throw new Error(`El dinero va en céntimos enteros y ha llegado «${centimos}»`);
  const euros = Math.floor(centimos / 100);
  const cts = centimos % 100;
  if (euros === 0) return `${cts} cts`;
  return cts === 0 ? `${euros} €` : `${euros} € ${cts} cts`;
}

/** Las monedas que hacen falta como poco para una cantidad (de mayor a menor). */
export function monedasJustas(centimos) {
  const lista = [];
  let falta = centimos;
  for (const moneda of MONEDAS) {
    while (falta >= moneda.valor) { lista.push(moneda.id); falta -= moneda.valor; }
  }
  if (falta !== 0) throw new Error(`${centimos} céntimos no se pueden juntar con las monedas del cajón`);
  return lista;
}

const monedaDe = (id) => {
  const moneda = MONEDAS.find((m) => m.id === id);
  if (!moneda) throw new Error(`«${id}» no es una moneda del cajón`);
  return moneda;
};

/**
 * El platillo de una cantidad, recién puesto delante. «ahoraMs» es la hora de fuera en la que
 * aparece: desde ahí se cuentan los milisegundos.
 */
export function platilloNuevo({ manera, cantidad }, ahoraMs) {
  if (!MANERAS.includes(manera)) throw new Error(`La manera es ${MANERAS.join(' o ')}, no «${manera}»`);
  if (typeof ahoraMs !== 'number' || !Number.isFinite(ahoraMs)) throw new Error(`El platillo pide la hora en milisegundos y ha recibido «${ahoraMs}»`);
  monedasJustas(cantidad);
  return { manera, cantidad, desde_ms: ahoraMs, puestas: [], quitadas: 0, fuera: 0, hecha: false, ms: null };
}

/** Pone una moneda. Si ya no caben más, o la cantidad está hecha, devuelve el mismo platillo. */
export function poner(platillo, id) {
  monedaDe(id);
  if (platillo.hecha || platillo.puestas.length >= CABEN) return platillo;
  return { ...platillo, puestas: [...platillo.puestas, id] };
}

/** Quita la moneda que ocupa ese sitio (0 es la primera). Sin sitio, la última. Cuenta como quitada. */
export function quitar(platillo, sitio = platillo.puestas.length - 1) {
  if (platillo.hecha || !Number.isInteger(sitio) || sitio < 0 || sitio >= platillo.puestas.length) return platillo;
  return { ...platillo, puestas: platillo.puestas.filter((_, i) => i !== sitio), quitadas: platillo.quitadas + 1 };
}

/** Una moneda del cajón soltada fuera del platillo: no entra, y se cuenta. */
export function soltarFuera(platillo) {
  if (platillo.hecha) return platillo;
  return { ...platillo, fuera: platillo.fuera + 1 };
}

/** Los céntimos que hay en el platillo. La pantalla no lo enseña: es para comprobar. */
export function total(platillo) {
  return platillo.puestas.reduce((suma, id) => suma + monedaDe(id).valor, 0);
}

/**
 * «Listo»: si lo puesto es la cantidad pedida, el platillo queda hecho con sus milisegundos;
 * si no, vuelve igual y se sigue contando. Devuelve { platillo, bien }.
 */
export function comprobar(platillo, ahoraMs) {
  if (platillo.hecha) return { platillo, bien: true };
  if (total(platillo) !== platillo.cantidad) return { platillo, bien: false };
  return { platillo: { ...platillo, hecha: true, ms: Math.max(0, Math.round(ahoraMs - platillo.desde_ms)) }, bien: true };
}

/**
 * Los campos del suceso «monedas» de una cantidad que se deja sin juntar («Pasar a la
 * siguiente»): los segundos que se estuvo con ella y lo que se quitó o se soltó fuera, con la
 * marca «saltada». Así una cantidad abandonada no se confunde con una que no se llegó a ver.
 */
export function sucesoDeSaltada(platillo, ahoraMs) {
  return { manera: platillo.manera, cantidad: platillo.cantidad, ms: Math.max(0, Math.round(ahoraMs - platillo.desde_ms)), quitadas: platillo.quitadas, fuera: platillo.fuera, saltada: true };
}

/** Los campos del suceso «monedas» del registro (nucleo/registro.js), de un platillo hecho. */
export function sucesoDe(platillo) {
  if (!platillo.hecha) throw new Error('Solo se apunta una cantidad cuando está bien juntada');
  return { manera: platillo.manera, cantidad: platillo.cantidad, ms: platillo.ms, quitadas: platillo.quitadas, fuera: platillo.fuera };
}
