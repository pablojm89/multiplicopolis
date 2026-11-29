// Matemópolis · prototipo de cajas · una sola pestaña (sección 08, apartados 7.7 y 13).
//
// Con el juego abierto en dos pestañas del mismo navegador, las dos escribirían en la misma
// sesión guardada y una pisaría lo de la otra. La segunda que se abre lo nota, avisa y no deja
// jugar. Lo usan el juego (ui/arranque.js) y las páginas de medida (medida/sesion.js).
//
// Cómo: las pestañas se hablan por un canal del navegador (BroadcastChannel). Al abrirse, una
// pestaña pregunta «¿hay alguien?»; si en un cuarto de segundo otra contesta, es la segunda.
// Pasar de una página del prototipo a otra no cuenta: la página que se va ya no contesta.
// Si el navegador no tiene ese canal, no se vigila y el juego sigue.

const CANAL = 'matemopolis-p0-pestana';
const ESPERA_MS = 250;

/**
 * Pregunta si el juego ya está abierto en otra pestaña. Devuelve una promesa con true o false.
 * Si no hay otra, esta pestaña se queda como «la que juega» y contestará a las que lleguen.
 */
export function hayOtraPestana(ventana = window) {
  return new Promise((resolver) => {
    let canal;
    try {
      if (typeof ventana.BroadcastChannel !== 'function') { resolver(false); return; }
      canal = new ventana.BroadcastChannel(CANAL);
    } catch {
      resolver(false);
      return;
    }
    // Una marca para no contestarse a sí misma. No es de nadie: solo distingue pestañas.
    const yo = `${Math.random().toString(36).slice(2, 10)}`;
    let decidido = false;
    let juega = false;
    const decidir = (hayOtra) => {
      if (decidido) return;
      decidido = true;
      juega = !hayOtra;
      if (hayOtra) canal.close();
      resolver(hayOtra);
    };
    canal.onmessage = (ev) => {
      const m = ev.data;
      if (!m || m.de === yo) return;
      if (m.tipo === 'aqui' && m.para === yo) decidir(true);
      // Quien ya juega contesta. Quien todavía pregunta, no: si dos se abren a la vez, juegan las
      // dos antes que quedarse las dos fuera (es rarísimo, y lo otro dejaría al niño sin juego).
      else if (m.tipo === 'hay-alguien' && juega) canal.postMessage({ tipo: 'aqui', de: yo, para: m.de });
    };
    canal.postMessage({ tipo: 'hay-alguien', de: yo });
    ventana.setTimeout(() => decidir(false), ESPERA_MS);
    // Al irse la página (se cierra o cambia a otra del prototipo) deja de contestar.
    ventana.addEventListener('pagehide', () => { try { canal.close(); } catch { /* ya estaba cerrado */ } });
  });
}
