// Matemópolis · prototipo de cajas · la cuenta de lo «quieto» (fila 6 del apartado 10 del plan).
//
// Más de veinte segundos sin tocar nada se apuntan como «quieto» (sección 08, apartado 12.2).
// Cada trozo dice además si en ESE trozo el juego ofrecía algo que hacer. Lo que se mira no es
// lo que hay en pantalla al cerrar el trozo, sino desde cuándo estaba ofrecido:
//
//   - «con algo que hacer»: llevaba veinte segundos o más ofrecido sin que el niño lo tocara.
//     Es la misma vara para los dos grupos del rato final: con cuentas casi siempre hay algo
//     ofrecido, y una pausa suya solo se apunta si pasa de veinte segundos; sin cuentas, lo
//     ofrecido (una luz, una caja, una cinta) solo cuenta si se queda veinte segundos sin tocar.
//   - «recién ofrecido»: había algo que hacer, pero llevaba ofrecido menos de veinte segundos.
//     Es el rato de reaccionar de quien esperaba una luz y la pulsa a los dos segundos.
//   - lo demás es esperar: no había nada que pulsar.
//
// Los trozos de un mismo rato sin tocar suman el rato. Cada trozo lleva la pantalla en la que
// pasó. Aquí no hay pantalla ni reloj: la hora se pasa desde fuera (lo usan el arranque del
// juego y las pruebas).

const SEGUNDO = 1000;
const MINIMO_SEG = 0.1;

/**
 * @param {{ desdeSeg: number }} opciones  a partir de cuántos segundos sin tocar es «quieto»
 */
export function crearMedidorDeLoQuieto({ desdeSeg }) {
  if (!(desdeSeg > 0)) throw new Error('Al medidor de lo quieto le falta «desdeSeg»');
  const desdeMs = desdeSeg * SEGUNDO;
  let toqueMs = null; // cuándo se tocó por última vez
  let pendientes = []; // tramos ya cerrados de este rato sin tocar, todavía sin apuntar
  // El tramo abierto: lo que hay delante desde «realIniMs»; «iniMs» es desde dónde falta apuntarlo.
  let tramo = null;

  const clasificar = (t, finMs) => {
    const trozo = { seg: Math.round((finMs - t.iniMs) / 100) / 10, pantalla: t.pantalla, con_algo_que_hacer: false };
    if (t.hay && finMs - t.realIniMs >= desdeMs) trozo.con_algo_que_hacer = true;
    else if (t.hay) trozo.recien_ofrecido = true;
    return trozo;
  };

  const abrir = (hay, pantalla, ahoraMs) => { tramo = { iniMs: ahoraMs, realIniMs: ahoraMs, hay: Boolean(hay), pantalla }; };

  return {
    /** Lo que hay delante ahora: si el juego ofrece algo que hacer, y en qué pantalla. Se llama en cada pintado. */
    poner(hay, pantalla, ahoraMs) {
      if (toqueMs === null) toqueMs = ahoraMs;
      if (!tramo) { abrir(hay, pantalla, ahoraMs); return; }
      if (tramo.hay === Boolean(hay) && tramo.pantalla === pantalla) return;
      if (ahoraMs > tramo.iniMs) pendientes.push({ ...tramo, finMs: ahoraMs });
      abrir(hay, pantalla, ahoraMs);
    },

    /**
     * Los trozos «quieto» que toca apuntar ahora. Con «alTocar», el niño acaba de tocar algo: se
     * cierra el rato (si pasaba de veinte segundos, con todo lo que faltaba por apuntar).
     * @returns {{ seg: number, pantalla: string, con_algo_que_hacer: boolean, recien_ofrecido?: boolean }[]}
     */
    mirar(ahoraMs, alTocar) {
      if (toqueMs === null) { if (alTocar) toqueMs = ahoraMs; return []; }
      const trozos = [];
      if (ahoraMs - toqueMs >= desdeMs) {
        for (const p of pendientes) trozos.push(clasificar(p, p.finMs));
        pendientes = [];
        if (tramo && alTocar) {
          trozos.push(clasificar(tramo, ahoraMs));
        } else if (tramo && ahoraMs - tramo.iniMs >= desdeMs) {
          // Mientras dura, se apunta de veinte en veinte: lo ofrecido solo cuando ya lleva veinte.
          trozos.push(clasificar(tramo, ahoraMs));
          tramo.iniMs = ahoraMs;
        }
      }
      if (alTocar) {
        toqueMs = ahoraMs;
        pendientes = [];
        if (tramo) abrir(tramo.hay, tramo.pantalla, ahoraMs);
      }
      return trozos.filter((t) => t.seg >= MINIMO_SEG);
    },

    /** Empieza a contar de nuevo desde ahora, sin apuntar nada (al volver de un corte o de otra pestaña). */
    empezar(ahoraMs) {
      toqueMs = ahoraMs;
      pendientes = [];
      if (tramo) abrir(tramo.hay, tramo.pantalla, ahoraMs);
    },
  };
}
