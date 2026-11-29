// Matemópolis · piezas de medida del piloto · un enunciado de «¿Qué operación es?» en pantalla.
//
// Lo usan la puerta de después del timbre y los tres enunciados del final. A la izquierda, el
// papel con el enunciado y la pregunta aparte; a la derecha, los cuatro botones, siempre en el
// mismo orden. No se calcula ni se teclea nada. Lo que se mide son los milisegundos desde que
// aparece el enunciado hasta la primera pulsación, que es la única que cuenta.
// Aquí no se apunta nada: quien llama recibe la elección y decide qué hace con ella.

import { crear, con, boton } from '../ui/piezas.js';
import { OPERACIONES } from './enunciados-del-piloto.js';

// Nadie lee un enunciado en menos de dos segundos: hasta entonces los cuatro botones están
// apagados y ninguna pulsación elige, ni con el ratón ni con el teclado (quien viene de teclear
// cifras dejaba «lecturas» de ocho décimas, que bajaban las medianas de la fila 5).
export const LECTURA_MINIMA_MS = 2000;

/** El papel de un enunciado: sus frases y, aparte, la pregunta. */
export function papelDe(enunciado) {
  return con(crear('div', 'papel pila papel-de-enunciado',
    crear('p', 'enunciado', enunciado.frases.join(' ')),
    crear('p', 'pregunta', enunciado.pregunta)), { 'data-enunciado': enunciado.id ?? 'ejemplo' });
}

/** Los cuatro botones, con su signo, su palabra y su tecla (del 1 al 4). */
export function botonesDeOperacion({ alPulsar = null, apagados = false, marcada = null } = {}) {
  const fila = crear('div', 'cuatro-operaciones');
  OPERACIONES.forEach((o, i) => {
    const b = boton({
      texto: o.rotulo, tecla: String(i + 1), id: `operacion-${o.id}`, apagado: apagados && marcada !== o.id,
      clase: `operacion${marcada === o.id ? ' elegida' : ''}`, datos: { operacion: o.id },
      alPulsar: alPulsar ? () => alPulsar(o.id) : null,
    });
    b.prepend(con(crear('span', 'signo', o.signo), { 'aria-hidden': 'true' }));
    if (apagados) {
      // Ya no eligen nada: tampoco se llevan el foco, para que el Intro de después sea de «Seguir».
      b.tabIndex = -1;
      b.addEventListener('mousedown', (ev) => ev.preventDefault());
    }
    fila.append(b);
  });
  return fila;
}

/**
 * Pinta un enunciado en «zona» y empieza a contar.
 *   m            la sesión de la página (medida/sesion.js): de ahí salen la hora y los textos
 *   enunciado    uno de medida/enunciados-del-piloto.js
 *   numero, de   «Pregunta 2 de 3»
 *   alElegir(operacion, ms)   la primera pulsación; devuelve true si era la buena
 *   seguir       { clave, alPulsar }: el botón que sale después de elegir
 * Devuelve { tecla(ev) }: las teclas del 1 al 4 eligen e Intro sigue.
 */
export function pintarEnunciado(zona, m, { enunciado, numero, de, alElegir, seguir }) {
  const desde = m.ahoraMs();
  let elegida = null;
  let abierto = false; // pasados los dos primeros segundos, los botones ya eligen
  const despues = crear('div', 'pila despues-de-elegir');
  const botones = crear('div', 'pila zona-de-botones');
  m.cambio();

  const pintarBotones = () => {
    botones.replaceChildren(
      crear('p', 'rotulo', m.texto('med.op.botones')),
      botonesDeOperacion({ alPulsar: elegir, apagados: elegida !== null || !abierto, marcada: elegida }));
  };
  window.setTimeout(() => { abierto = true; if (elegida === null && botones.isConnected) pintarBotones(); }, LECTURA_MINIMA_MS);

  function elegir(operacion) {
    const ahora = m.ahoraMs();
    // En los dos primeros segundos nada elige: ni un clic de inercia (el del botón de antes, que
    // estaba en este sitio) ni una cifra de quien venía tecleando.
    if (elegida !== null || ahora - desde < LECTURA_MINIMA_MS) return;
    elegida = operacion;
    const bien = alElegir(operacion, ahora - desde) === true;
    pintarBotones();
    const sigue = boton({ texto: m.texto(seguir.clave), clase: 'principal', id: 'seguir', alPulsar: seguir.alPulsar });
    despues.replaceChildren(
      con(crear('p', 'titulo', m.texto(bien ? 'med.op.bien' : 'med.op.era', { cuenta: enunciado.cuenta })), { 'data-acierto': bien ? 'si' : 'no' }),
      sigue);
    m.cambio();
    sigue.focus();
  }

  pintarBotones();
  zona.replaceChildren(
    crear('div', 'pila lado-del-papel',
      crear('p', 'rotulo', m.texto('med.op.numero', { n: numero, m: de })),
      papelDe(enunciado),
      crear('p', 'texto suave', m.texto('med.op.instruccion'))),
    crear('div', 'pila lado-de-los-botones', botones, despues));

  return {
    tecla(ev) {
      if (/^[1-4]$/.test(ev.key) && elegida === null) { elegir(OPERACIONES[Number(ev.key) - 1].id); return true; }
      if (ev.key === 'Enter' && elegida !== null) { seguir.alPulsar(); return true; }
      return false;
    },
  };
}
