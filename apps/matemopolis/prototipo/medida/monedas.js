// Matemópolis · piezas de medida del piloto · el cajón de monedas, con clic y con arrastre
// (tarea 16 de diseno/09-entrega-0-prototipo.md, apartado 6.3; pregunta 7 del piloto).
//
// Pide juntar cuatro cantidades: dos pulsando las monedas y dos arrastrándolas al platillo, en
// un orden distinto según el puesto (medida/monedas-del-piloto.js). Lo hacen tres o cuatro
// alumnos, no los diez. De cada cantidad se apuntan, en el mismo registro del juego (suceso
// «monedas»), los milisegundos, las monedas quitadas y las soltadas fuera del platillo.
// El cajón no suma lo que se lleva puesto: la cuenta es del niño.
//
// Cómo se llega: el maestro lo deja dicho antes, en cada ordenador elegido, en la pantalla de
// datos del juego («#datos» al final de la dirección: «Cajón de monedas: SÍ lo hace») o aquí,
// en «monedas.html#maestro»; entonces sale solo antes de los tres enunciados del final. El pie
// de la entrada del juego dice qué ordenadores lo tienen puesto. O se abre esta página a mano
// después del timbre del rato final.

import { abrirSesion, pantallaDeAviso, pantallaDeFallo, leerMarcaDeMonedas, ponerMarcaDeMonedas } from './sesion.js';
import { crear, con, boton, bocadillo, tecla as dibujarTecla } from '../ui/piezas.js';
import { NOMBRE_DE } from '../ui/textos.js';
import { TEXTOS_DE_MEDIDA } from './textos.js';
import * as cajon from './monedas-del-piloto.js';

const raiz = document.getElementById('pantalla');
const FASES_EN_LAS_QUE_VALE = ['monedas', 'enunciados', 'terminar'];
// Menos que esto no es arrastrar: es un clic que se ha movido un poco.
const ARRASTRE_MINIMO_PX = 6;
// Si una cantidad se atasca, a partir de aquí se ofrece pasar a la siguiente (se apunta como «saltada»).
const OFRECER_PASAR_SEG = 90;

function dibujarMoneda(moneda, etiqueta = 'span') {
  const el = crear(etiqueta, `moneda${moneda.euro ? ' euro' : ''}`, moneda.rotulo);
  if (etiqueta === 'button') el.type = 'button';
  return con(el, { 'data-moneda': moneda.id });
}

// -----------------------------------------------------------------------------------------------
// La puerta del maestro: decir si este ordenador hace el cajón de monedas
// -----------------------------------------------------------------------------------------------

function puertaDelMaestro() {
  const textos = Object.fromEntries(TEXTOS_DE_MEDIDA.map((t) => [t.clave, t.texto]));
  const hoja = crear('section', 'lamina aviso-de-medida');
  raiz.replaceChildren(hoja);
  raiz.className = 'pantalla pantalla-maestro';
  raiz.setAttribute('data-pantalla', 'maestro');
  function pintar(seHaPodido = true) {
    const marca = leerMarcaDeMonedas();
    const estado = marca === null || !seHaPodido ? 'med.maestro.sin_memoria' : marca ? 'med.maestro.si' : 'med.maestro.no';
    hoja.replaceChildren(
      crear('h1', 'grande centrado', textos['med.maestro.titulo']),
      con(crear('p', 'titulo centrado', textos[estado]), { 'data-marca': marca === true ? 'si' : 'no' }),
      crear('p', 'texto centrado', textos['med.maestro.cuando']),
      crear('div', 'fila centro',
        boton({ texto: textos['med.maestro.poner'], clase: marca ? '' : 'principal', id: 'maestro-poner', alPulsar: () => pintar(ponerMarcaDeMonedas(true)) }),
        boton({ texto: textos['med.maestro.quitar'], clase: marca ? 'principal' : '', id: 'maestro-quitar', alPulsar: () => pintar(ponerMarcaDeMonedas(false)) })));
  }
  pintar();
}

// -----------------------------------------------------------------------------------------------
// El cajón
// -----------------------------------------------------------------------------------------------

function montar(m) {
  const t = m.texto;
  const hoja = crear('section', 'lamina monedas-hoja');
  raiz.replaceChildren(hoja);
  raiz.className = 'pantalla pantalla-monedas';
  let pieza = null; // { tecla(ev), segundo() }

  const orden = cajon.ordenDelPuesto(m.sesion.puesto);
  // Las ya vistas: las juntadas y las saltadas (una saltada tampoco se vuelve a pedir).
  const hechas = () => m.sesion.registro.sucesos.filter((s) => s.tipo === 'monedas');
  const pendientes = (saltadas) => orden.filter((o, i) => !saltadas.includes(i) && !hechas().some((s) => s.manera === o.manera && s.cantidad === o.cantidad));
  const saltadas = [];

  function acabar() {
    // Si quedan por delante los tres enunciados, se sigue con ellos; si no, se vuelve al juego.
    if (m.sesion.fase === 'monedas' || m.sesion.fase === 'enunciados') m.irA('enunciados.html');
    else m.volverAlJuego();
  }

  function pintarElFinal() {
    const seguir = boton({ texto: t('med.seguir'), clase: 'principal', id: 'seguir', alPulsar: acabar });
    hoja.replaceChildren(crear('div', 'pila centrado fin-de-vuelta', crear('h1', 'grande', t('med.mon.titulo')), bocadillo(NOMBRE_DE.reme, t('med.mon.fin')), seguir));
    raiz.setAttribute('data-pantalla', 'monedas-fin');
    m.pantalla('monedas-fin');
    seguir.focus();
    pieza = { tecla: (ev) => { if (ev.key === 'Enter') { acabar(); return true; } return false; } };
  }

  function pintarLaEntrada() {
    const empezar = boton({ texto: t('med.empezar'), clase: 'principal', id: 'empezar', alPulsar: pintarSiguiente });
    hoja.replaceChildren(crear('div', 'pila centrado fin-de-vuelta',
      crear('h1', 'grande', t('med.mon.titulo')),
      bocadillo(NOMBRE_DE.reme, t('med.mon.intro_cuatro')),
      bocadillo(NOMBRE_DE.reme, t('med.mon.intro_maneras')),
      empezar));
    raiz.setAttribute('data-pantalla', 'monedas-entrada');
    empezar.focus();
    pieza = { tecla: (ev) => { if (ev.key === 'Enter') { pintarSiguiente(); return true; } return false; } };
  }

  function pintarSiguiente() {
    const quedan = pendientes(saltadas);
    if (quedan.length === 0) { pintarElFinal(); return; }
    const pedida = quedan[0];
    const indice = orden.indexOf(pedida);
    pintarUnaCantidad(pedida, indice);
  }

  function pintarUnaCantidad(pedida, indice) {
    const conClic = pedida.manera === 'clic';
    let platillo = cajon.platilloNuevo(pedida, m.ahoraMs());
    let dicho = conClic ? 'med.mon.como_clic' : 'med.mon.como_arrastre';
    let segundos = 0;
    let volando = null; // la moneda que se está arrastrando

    const zonaDicho = crear('div', 'zona-de-dicho');
    const zonaPlatillo = con(crear('div', 'fila envuelve vuelta platillo'), { 'data-platillo': pedida.manera });
    const zonaCajon = crear('div', 'fila cajon');
    const zonaBotones = crear('div', 'fila entre');

    const decir = (clave) => { dicho = clave; pintarDicho(); };
    function pintarDicho() {
      zonaDicho.replaceChildren(con(bocadillo(NOMBRE_DE.reme, t(dicho, { dinero: cajon.escribirDinero(pedida.cantidad) })), { 'data-dicho': dicho }));
    }

    function cambiar(nuevo, aviso = null) {
      const lleno = nuevo === platillo && aviso === 'lleno';
      platillo = nuevo;
      pintarPlatillo();
      if (lleno) decir('med.mon.lleno');
      else if (aviso && aviso !== 'lleno') decir(aviso);
      else if (dicho === 'med.mon.aun_no' || dicho === 'med.mon.pon_monedas' || dicho === 'med.mon.lleno' || dicho === 'med.mon.pulsala') decir(conClic ? 'med.mon.como_clic' : 'med.mon.como_arrastre');
    }
    const poner = (id) => {
      // Con la cantidad ya acertada no se hace caso al cajón: el «Eso es» se queda como está
      // (si no, un clic de más lo cambiaba por «No caben más monedas», con el platillo casi vacío).
      if (platillo.hecha) return;
      const nuevo = cajon.poner(platillo, id);
      cambiar(nuevo, nuevo === platillo ? 'lleno' : null);
    };

    function pintarPlatillo() {
      zonaPlatillo.setAttribute('data-monedas', platillo.puestas.join(','));
      if (platillo.puestas.length === 0) {
        zonaPlatillo.replaceChildren(crear('span', 'texto suave', t(conClic ? 'med.mon.vacio_clic' : 'med.mon.vacio_arrastre')));
        return;
      }
      zonaPlatillo.replaceChildren(...platillo.puestas.map((id, sitio) => {
        const moneda = cajon.MONEDAS.find((x) => x.id === id);
        const el = dibujarMoneda(moneda, conClic ? 'button' : 'span');
        el.classList.add('puesta');
        el.setAttribute('data-sitio', String(sitio));
        if (conClic) el.addEventListener('click', () => { if (!platillo.hecha) cambiar(cajon.quitar(platillo, sitio)); });
        else hacerArrastrable(el, { desdeElPlatillo: true, sitio });
        return el;
      }));
    }

    function pintarCajon() {
      zonaCajon.replaceChildren(...cajon.MONEDAS.map((moneda, i) => {
        const el = dibujarMoneda(moneda, conClic ? 'button' : 'span');
        if (conClic) {
          el.append(dibujarTecla(String(i + 1)));
          // El foco pasa a «Listo»: así el Intro de después no vuelve a pulsar la moneda.
          el.addEventListener('click', () => { poner(moneda.id); zonaBotones.querySelector('[data-boton="listo"]')?.focus(); });
          // Y el ratón nunca deja el foco en una moneda: quien intenta arrastrarla (viene de dos
          // cantidades arrastrando) y la suelta fuera no la añade después con el Intro de «Listo».
          el.addEventListener('mousedown', (ev) => ev.preventDefault());
          // Un gesto de arrastrar aquí, donde se pulsa, no hace nada: se dice.
          el.addEventListener('pointerdown', (ev) => { intento = { el, x0: ev.clientX, y0: ev.clientY }; });
        } else {
          hacerArrastrable(el, { desdeElPlatillo: false, id: moneda.id });
        }
        return el;
      }));
    }

    // --- Pulsando: si el niño intenta arrastrar una moneda, se le dice que aquí se pulsa ---
    let intento = null;
    const alSoltarPulsando = (ev) => {
      const era = intento;
      intento = null;
      if (!era || platillo.hecha) return;
      const movido = Math.hypot(ev.clientX - era.x0, ev.clientY - era.y0);
      const fuera = !era.el.contains(ev.target);
      if (fuera && movido >= ARRASTRE_MINIMO_PX) {
        decir('med.mon.pulsala');
        zonaBotones.querySelector('[data-boton="listo"]')?.focus();
      }
    };
    if (conClic) document.addEventListener('pointerup', alSoltarPulsando);

    // --- Arrastrar: la moneda sigue al ratón y se suelta dentro o fuera del platillo ---
    const sobreElPlatillo = (x, y) => {
      const r = zonaPlatillo.parentElement.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    };
    function hacerArrastrable(el, origen) {
      el.classList.add('arrastrable');
      el.addEventListener('pointerdown', (ev) => {
        if (platillo.hecha || volando || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
        ev.preventDefault();
        const caja = el.getBoundingClientRect();
        const sombra = el.cloneNode(true);
        sombra.classList.add('volando');
        sombra.style.width = `${caja.width}px`;
        sombra.style.height = `${caja.height}px`;
        document.body.append(sombra);
        volando = { origen, sombra, x0: ev.clientX, y0: ev.clientY, dx: ev.clientX - caja.left, dy: ev.clientY - caja.top, movido: 0, el };
        el.classList.add('en-el-aire');
        moverLaSombra(ev);
      });
    }
    function moverLaSombra(ev) {
      if (!volando) return;
      volando.sombra.style.left = `${ev.clientX - volando.dx}px`;
      volando.sombra.style.top = `${ev.clientY - volando.dy}px`;
      volando.movido = Math.max(volando.movido, Math.hypot(ev.clientX - volando.x0, ev.clientY - volando.y0));
      zonaPlatillo.parentElement.classList.toggle('encima', sobreElPlatillo(ev.clientX, ev.clientY));
    }
    function soltar(ev) {
      if (!volando) return;
      const { origen, sombra, movido, el } = volando;
      volando = null;
      sombra.remove();
      el.classList.remove('en-el-aire');
      zonaPlatillo.parentElement.classList.remove('encima');
      const dentro = ev.type !== 'pointercancel' && sobreElPlatillo(ev.clientX, ev.clientY);
      if (movido < ARRASTRE_MINIMO_PX) { decir('med.mon.arrastrala'); return; } // un clic: no es arrastrar
      if (origen.desdeElPlatillo) {
        if (!dentro) cambiar(cajon.quitar(platillo, origen.sitio));
      } else if (dentro) poner(origen.id);
      else cambiar(cajon.soltarFuera(platillo), 'med.mon.arrastrala');
    }
    const alMover = (ev) => moverLaSombra(ev);
    const alSoltar = (ev) => soltar(ev);
    if (!conClic) {
      document.addEventListener('pointermove', alMover);
      document.addEventListener('pointerup', alSoltar);
      document.addEventListener('pointercancel', alSoltar);
    }
    const dejarDeEscuchar = () => {
      document.removeEventListener('pointerup', alSoltarPulsando);
      document.removeEventListener('pointermove', alMover);
      document.removeEventListener('pointerup', alSoltar);
      document.removeEventListener('pointercancel', alSoltar);
      if (volando) { volando.sombra.remove(); volando = null; }
    };

    // --- Listo, quitar la última y pasar ---
    function listo() {
      if (platillo.hecha) return;
      const r = cajon.comprobar(platillo, m.ahoraMs());
      // Con el platillo vacío no hay nada que contar otra vez: se dice qué hacer.
      if (!r.bien) { decir(platillo.puestas.length === 0 ? 'med.mon.pon_monedas' : 'med.mon.aun_no'); return; }
      platillo = r.platillo;
      m.apuntar('monedas', cajon.sucesoDe(platillo));
      dejarDeEscuchar();
      decir('med.mon.bien');
      pintarBotones();
      m.cambio();
    }
    function pasar() {
      saltadas.push(indice);
      m.apuntar('monedas', cajon.sucesoDeSaltada(platillo, m.ahoraMs()));
      dejarDeEscuchar();
      pintarSiguiente();
    }
    function seguir() {
      dejarDeEscuchar();
      pintarSiguiente();
    }

    function pintarBotones() {
      if (platillo.hecha) {
        const b = boton({ texto: t('med.seguir'), clase: 'principal', id: 'seguir', alPulsar: seguir });
        zonaBotones.replaceChildren(crear('span', ''), b);
        b.focus();
        return;
      }
      const izquierda = crear('div', 'fila');
      if (conClic) izquierda.append(boton({ texto: t('med.mon.quitar'), tecla: 'Retroceso', id: 'quitar', alPulsar: () => cambiar(cajon.quitar(platillo)) }));
      if (segundos >= OFRECER_PASAR_SEG) izquierda.append(boton({ texto: t('med.mon.pasar'), id: 'pasar', alPulsar: pasar }));
      zonaBotones.replaceChildren(izquierda, boton({ texto: t('med.mon.listo'), clase: 'principal', id: 'listo', alPulsar: listo }));
    }

    pintarDicho();
    pintarPlatillo();
    pintarCajon();
    pintarBotones();
    hoja.replaceChildren(
      crear('div', 'pila lado-de-la-cantidad',
        crear('p', 'rotulo', t('med.mon.numero', { n: indice + 1, m: orden.length })),
        con(crear('div', 'papel pila', crear('p', 'enunciado', t('med.mon.junta')), crear('p', 'cuenta-desnuda', cajon.escribirDinero(pedida.cantidad))), { 'data-cantidad': pedida.cantidad, 'data-manera': pedida.manera }),
        zonaDicho),
      crear('div', 'pila lado-del-cajon',
        crear('div', 'caja blanca pila crece zona-del-platillo', crear('p', 'rotulo', t('med.mon.platillo')), zonaPlatillo,
          crear('p', 'texto suave abajo', t(conClic ? 'med.mon.quitar_clic' : 'med.mon.quitar_arrastre'))),
        crear('div', 'caja blanca pila', crear('p', 'rotulo', t(conClic ? 'med.mon.cajon_clic' : 'med.mon.cajon_arrastre')), zonaCajon),
        zonaBotones));
    raiz.setAttribute('data-pantalla', `monedas-${pedida.manera}`);
    m.pantalla(`monedas-${pedida.manera}`);

    pieza = {
      tecla(ev) {
        if (ev.key === 'Enter') { if (platillo.hecha) seguir(); else listo(); return true; }
        if (platillo.hecha || !conClic) return false;
        if (/^[1-6]$/.test(ev.key)) { poner(cajon.MONEDAS[Number(ev.key) - 1].id); return true; }
        if (ev.key === 'Backspace') { cambiar(cajon.quitar(platillo)); return true; }
        return false;
      },
      segundo() {
        if (platillo.hecha) return;
        segundos += 1;
        if (segundos === OFRECER_PASAR_SEG) pintarBotones();
      },
    };
  }

  m.teclas((ev) => (pieza ? pieza.tecla(ev) : false));
  m.cadaSegundo(() => pieza?.segundo?.());
  if (hechas().length === 0) pintarLaEntrada();
  else pintarSiguiente();
}

async function arrancar() {
  if (window.location.hash === '#maestro') { puertaDelMaestro(); return; }
  let m;
  try {
    m = await abrirSesion('monedas');
  } catch (fallo) {
    pantallaDeFallo(raiz, fallo);
    return;
  }
  if (!m.hay) { pantallaDeAviso(raiz, m, ['med.sin_partida', 'med.abre_el_juego']); return; }
  const fase = m.sesion.fase;
  if (fase === 'rato-final' && m.vista().puede.pasar_de_fase) m.hacer({ tipo: 'pasar-de-fase', a: 'monedas' });
  if (!FASES_EN_LAS_QUE_VALE.includes(m.sesion.fase)) { pantallaDeAviso(raiz, m, ['med.mon.antes']); return; }
  m.pantalla('monedas');
  montar(m);
}

window.addEventListener('hashchange', () => window.location.reload());
arrancar();
