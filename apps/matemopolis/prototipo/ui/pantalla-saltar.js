// Matemópolis · prototipo de cajas · la puerta del maestro para saltar a los enunciados
// (decisión 6 de Pablo, 30-11).
//
// Cuando falta tiempo, el maestro escribe «#saltar» al final de la dirección (como «#datos») y
// el niño pasa directo a los tres enunciados del final, que son para todos (pregunta 5). Ninguna
// pantalla del niño lleva aquí: ni botón ni tecla. Para hacerlo hay que teclear SALTAR, como
// BORRAR en la pantalla de datos: un niño que llegara hasta aquí no se salta nada con un clic.
//
// Lo de la fase en la que estaba se queda apuntado tal cual (el hilo: «saltar-a-los-enunciados»),
// y el salto se apunta en el registro (suceso «salto»). El cajón de monedas, que es optativo, se
// salta también. La pantalla de datos y herramientas/analizar-piloto.js lo enseñan.

import { crear, con, boton } from './piezas.js';
import { ROTULOS_DE_SALTAR as R } from './textos.js';

export function pantallaDeSaltar(raiz, ctx) {
  const s = ctx.sesionParaSaltar; // la de ahora, o la de hoy que se cortó; null si no hay
  const fase = s ? ctx.prototipo.sesion.fases.find((f) => f.id === s.fase) : null;
  const sePuede = Boolean(s) && ctx.fasesDesdeLasQueSeSalta.includes(s.fase);
  let tecleado = '';

  const zona = crear('div', 'dialogo caja blanca fuerte pila centrado datos-pregunta');
  raiz.append(crear('section', 'datos-hoja saltar-hoja', zona));

  function pintar() {
    const volver = boton({ texto: R.volver, tecla: 'Esc', clase: 'principal', id: 'saltar-no', alPulsar: () => ctx.dejarDeSaltar() });
    if (!sePuede) {
      zona.replaceChildren(
        con(crear('p', 'titulo', R.titulo), { 'data-se-puede': 'no' }),
        crear('p', 'texto', !s ? R.sin_partida : ctx.texto('ui.entrada.puesto', { n: s.puesto }), s ? ` · ${R.no_hace_falta}` : ''),
        volver);
      volver.focus();
      return;
    }
    zona.replaceChildren(
      con(crear('p', 'titulo', `${R.titulo} · ${ctx.texto('ui.entrada.puesto', { n: s.puesto })}`), { 'data-se-puede': 'si', 'data-palabra': R.palabra }),
      con(crear('p', 'texto', R.esta_en, ' ', crear('b', '', fase?.nombre ?? s.fase), '.'), { 'data-fase': s.fase }),
      crear('p', 'texto', R.que_pasa),
      crear('p', 'texto', R.para_hacerlo, ' ', crear('kbd', '', R.palabra)),
      con(crear('p', 'texto', R.tecleado, ' ', crear('b', '', tecleado || '…')), { 'data-tecleado': tecleado }),
      volver);
    volver.focus();
  }
  pintar();

  // Letra a letra: si lo tecleado deja de ser el principio de la palabra, se empieza de nuevo.
  function teclear(letra) {
    const sigue = tecleado + letra.toUpperCase();
    tecleado = R.palabra.startsWith(sigue) ? sigue : (R.palabra.startsWith(letra.toUpperCase()) ? letra.toUpperCase() : '');
    if (tecleado === R.palabra) { ctx.saltarALosEnunciados(); return; }
    pintar();
  }

  return {
    tecla(ev) {
      const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
      if (k === 'Escape') { ctx.dejarDeSaltar(); return true; }
      if (sePuede && /^[a-zñ]$/.test(k)) teclear(k);
      return true; // aquí ninguna tecla hace otra cosa
    },
  };
}
