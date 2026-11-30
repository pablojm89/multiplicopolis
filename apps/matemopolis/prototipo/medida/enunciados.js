// Matemópolis · piezas de medida del piloto · los tres enunciados del final, para todos
// (tarea 16 de diseno/09-entrega-0-prototipo.md, apartado 6.2; pregunta 5 del piloto).
//
// La puerta de las operaciones solo la abren los que quieren, y el tiempo de lectura hay que
// medirlo en los diez. Por eso, al final, todos leen tres enunciados de «¿Qué operación es?»,
// de 20, 25 y 30 palabras, en un orden distinto según el puesto. Se apuntan, en el mismo
// registro del juego (suceso «enunciado», fase «enunciados»), los milisegundos desde que
// aparece cada uno hasta la primera pulsación. Es una aproximación: mide leer y decidir.
//
// La página pasa sola de fase: entra en «enunciados» al abrirse y en «terminar» al acabar, y
// entonces vuelve al juego, que enseña el botón «Terminar». Si el maestro dejó dicho que este
// ordenador hace el cajón de monedas, manda antes a monedas.html.

import { abrirSesion, pantallaDeAviso, pantallaDeFallo, leerMarcaDeMonedas } from './sesion.js';
import { crear, boton, bocadillo } from '../ui/piezas.js';
import { NOMBRE_DE } from '../ui/textos.js';
import { enunciadosDelFinal, sucesoDe, EJEMPLO } from './enunciados-del-piloto.js';
import { pintarEnunciado, papelDe, botonesDeOperacion } from './operaciones.js';

const raiz = document.getElementById('pantalla');

function montar(m) {
  const t = m.texto;
  const hoja = crear('section', 'lamina enunciados-hoja');
  raiz.replaceChildren(hoja);
  raiz.className = 'pantalla pantalla-enunciados';
  let pieza = null;

  const todos = enunciadosDelFinal(m.sesion.puesto);
  const hechos = () => m.sesion.registro.sucesos.filter((s) => s.tipo === 'enunciado' && s.fase === 'enunciados').map((s) => s.id);
  const pendientes = () => todos.filter((e) => !hechos().includes(e.id));

  function acabar() {
    if (m.sesion.fase === 'enunciados') m.hacer({ tipo: 'pasar-de-fase' });
    m.volverAlJuego();
  }

  function pintarSiguiente() {
    const quedan = pendientes();
    if (quedan.length === 0) { acabar(); return; }
    const enunciado = quedan[0];
    const zona = crear('div', 'dentro-de-puerta operaciones caja blanca');
    hoja.replaceChildren(crear('h1', 'grande', t('med.fin.titulo')), zona);
    raiz.setAttribute('data-pantalla', 'enunciado');
    pieza = pintarEnunciado(zona, m, {
      enunciado, numero: todos.length - quedan.length + 1, de: todos.length,
      alElegir: (operacion, ms) => {
        const campos = sucesoDe(enunciado, operacion, ms);
        m.apuntar('enunciado', campos);
        return campos.acerto;
      },
      seguir: { clave: 'med.seguir', alPulsar: pintarSiguiente },
    });
  }

  function pintarLaEntrada() {
    const empezar = boton({ texto: t('med.empezar'), clase: 'principal', id: 'empezar', alPulsar: pintarSiguiente });
    hoja.replaceChildren(
      crear('h1', 'grande', t('med.fin.titulo')),
      crear('div', 'entrada-de-enunciados',
        crear('div', 'pila',
          bocadillo(NOMBRE_DE.reme, t('med.fin.calma')),
          bocadillo(NOMBRE_DE.reme, t('med.fin.elige')),
          empezar),
        crear('div', 'caja blanca pila ejemplo-de-enunciado',
          crear('p', 'rotulo', t('med.fin.ejemplo')),
          papelDe(EJEMPLO),
          crear('p', 'texto', t('med.fin.ejemplo_boton')),
          botonesDeOperacion({ apagados: true, marcada: EJEMPLO.operacion }))));
    raiz.setAttribute('data-pantalla', 'enunciados');
    empezar.focus();
    pieza = { tecla: (ev) => { if (ev.key === 'Enter') { pintarSiguiente(); return true; } return false; } };
  }

  m.teclas((ev) => (pieza ? pieza.tecla(ev) : false));
  m.pantalla('enunciados');
  if (hechos().length === 0) pintarLaEntrada();
  else pintarSiguiente();
}

async function arrancar() {
  let m;
  try {
    m = await abrirSesion('enunciados');
  } catch (fallo) {
    pantallaDeFallo(raiz, fallo);
    return;
  }
  if (!m.hay) { pantallaDeAviso(raiz, m, ['med.sin_partida', 'med.abre_el_juego']); return; }
  const fase = m.sesion.fase;
  if (fase === 'terminar') { pantallaDeAviso(raiz, m, ['med.fin.despues']); return; }
  const tocaPasar = (fase === 'rato-final' && m.vista().puede.pasar_de_fase) || fase === 'monedas';
  if (!tocaPasar && fase !== 'enunciados') { pantallaDeAviso(raiz, m, ['med.fin.antes']); return; }
  // El cajón de monedas va antes, en los ordenadores que haya dicho el maestro. Si el maestro ha
  // usado «#saltar» (decisión 6), no: el salto lleva directo a los enunciados.
  const hayMonedas = m.sesion.registro.sucesos.some((s) => s.tipo === 'monedas');
  const saltado = m.sesion.registro.sucesos.some((s) => s.tipo === 'salto');
  if (leerMarcaDeMonedas() === true && !hayMonedas && !saltado && fase !== 'monedas') { m.irA('monedas.html'); return; }
  if (tocaPasar && !m.hacer({ tipo: 'pasar-de-fase' }).ok) { pantallaDeAviso(raiz, m, ['med.fin.antes']); return; }
  montar(m);
}

arrancar();
