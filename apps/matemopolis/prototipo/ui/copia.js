// Matemópolis · prototipo de cajas · la copia para jugar sin internet (tarea 17 de
// diseno/09-entrega-0-prototipo.md; sección 08, apartado 10).
//
// Pone en marcha el programa del navegador que guarda una copia del juego (prototipo/sw.js, que
// escribe herramientas/lista-de-archivos.js) y le cuenta a la portada cómo va esa copia. Aquí
// no se guarda nada: la copia la hace y la sirve ese programa.
//
// Los estados que se cuentan:
//   preparando   se está bajando la copia: todavía no se puede jugar sin internet
//   lista        la copia está entera: el juego se abre aunque no haya red
//   nueva        hay una versión nueva ya bajada: se verá al cerrar el juego y volver a abrirlo
//   sin-copia    este navegador no puede guardar la copia, o no se ha podido bajar entera

/** El estado de la copia, mirando lo que el navegador tiene registrado. */
export function estadoDe(registro) {
  if (!registro) return 'sin-copia';
  if (registro.waiting && registro.active) return 'nueva';
  if (registro.active) return 'lista';
  if (registro.installing || registro.waiting) return 'preparando';
  return 'sin-copia';
}

/**
 * Registra el programa de la copia y llama a «alCambiar» con el estado cada vez que cambia.
 * «navegador» es navigator: se pasa desde fuera para poder probarlo sin pantalla.
 */
export function prepararLaCopia(alCambiar, navegador = globalThis.navigator) {
  let ultimo = null;
  const decir = (estado) => {
    if (estado === ultimo) return;
    ultimo = estado;
    alCambiar(estado);
  };
  const almacen = navegador && navegador.serviceWorker;
  if (!almacen) {
    decir('sin-copia');
    return Promise.resolve('sin-copia');
  }
  decir('preparando');
  return almacen.register(new URL('../sw.js', import.meta.url), { updateViaCache: 'none' }).then((registro) => {
    const mirar = () => decir(estadoDe(registro));
    const vigilar = (obrero) => { if (obrero) obrero.addEventListener('statechange', mirar); };
    vigilar(registro.installing);
    vigilar(registro.waiting);
    registro.addEventListener('updatefound', () => { vigilar(registro.installing); mirar(); });
    mirar();
    return ultimo;
  }).catch(() => {
    decir('sin-copia');
    return 'sin-copia';
  });
}
