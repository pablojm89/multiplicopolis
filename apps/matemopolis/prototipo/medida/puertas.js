// Matemópolis · piezas de medida del piloto · las tres puertas de después del timbre
// (tarea 16 de diseno/09-entrega-0-prototipo.md, apartado 6.1; pregunta 4 del piloto).
//
// Tres puertas del mismo tamaño y en un orden distinto en cada puesto (el orden lo da el hilo
// de la jornada, de datos/prototipo.json): Decorar, Mirar el álbum y «¿Qué operación es?».
// Ninguna da nada: ni ladrillos, ni chispas. Se puede cambiar de puerta. Lo que se apunta, en
// el mismo registro del juego: la primera puerta, el orden y los segundos en cada una (suceso
// «puerta») y, dentro de la de las operaciones, cada enunciado (suceso «enunciado»).
//
// El rato lo cuenta el hilo. Cuando se acaba, la página vuelve sola al juego, que abre el rato final.

import { abrirSesion, pantallaDeAviso, pantallaDeFallo } from './sesion.js';
import { crear, con, boton, chip, moverConFlecha } from '../ui/piezas.js';
import { CON_ARTICULO } from '../ui/textos.js';
import * as reg from '../../nucleo/registro.js';
import { COLORES_DEL_BORDE } from './textos.js';
import { enunciadosDeLaPuerta, sucesoDe } from './enunciados-del-piloto.js';
import { pintarEnunciado } from './operaciones.js';

const raiz = document.getElementById('pantalla');
const ANTES_DE_LAS_PUERTAS = ['entrada', 'parte-a', 'parte-b'];
const HUECOS_DE_LA_CALLE = 6;
const BANCOS = 3;

const mayuscula = (frase) => frase.replace(/^./, (l) => l.toUpperCase());

function montar(m) {
  const t = m.texto;
  const puertas = m.prototipo.puertas.lista;
  const estados = m.prototipo.mapa.estados;
  const hoja = crear('section', 'lamina puertas-hoja');
  raiz.replaceChildren(hoja);
  raiz.className = 'pantalla pantalla-puertas';
  let dentro = null; // lo que hay pintado dentro de la puerta abierta: { tecla(ev) }

  const nombreDe = (id) => mayuscula(CON_ARTICULO[id] ?? id);
  const puertaAbierta = () => m.sesion.registro.estado.puerta?.puerta ?? null;

  // -------------------------------------------------------------------------------------------
  // Fuera: las tres puertas
  // -------------------------------------------------------------------------------------------

  function entrar(id, sitio) {
    if (!m.apuntar('puerta', { puerta: id, momento: 'entra', sitio })) return;
    m.recordar((ui) => { ui.puerta = { id, sitio }; });
    pintar();
  }

  function salir() {
    const id = puertaAbierta();
    if (!id) return;
    m.apuntar('puerta', { puerta: id, momento: 'sale' });
    m.recordar((ui) => { ui.puerta = null; });
    pintar();
  }

  function pintarFuera() {
    const v = m.vista();
    const fila = crear('div', 'tres-puertas');
    v.puertas.orden.forEach((id, i) => {
      const puerta = puertas.find((p) => p.id === id);
      fila.append(boton({ texto: t(puerta.rotulo), tecla: String(i + 1), clase: 'puerta', id: `puerta-${id}`, datos: { puerta: id, sitio: i + 1 }, alPulsar: () => entrar(id, i + 1) }));
    });
    hoja.replaceChildren(crear('h1', 'grande centrado', t(v.puertas.frase)), fila);
    raiz.setAttribute('data-pantalla', 'puertas');
    m.pantalla('puertas');
    // Ninguna puerta empieza con el foco: el recuadro del foco haría distinta a la primera.
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
    dentro = {
      tecla(ev) {
        if (/^[1-3]$/.test(ev.key)) { entrar(v.puertas.orden[Number(ev.key) - 1], Number(ev.key)); return true; }
        return moverConFlecha(hoja, 'button', ev.key);
      },
    };
  }

  // -------------------------------------------------------------------------------------------
  // Dentro de «Decorar»: el color del borde de cada caja abierta y tres bancos
  // -------------------------------------------------------------------------------------------

  function dentroDeDecorar(zona) {
    const decoracion = () => m.ui.decoracion ?? { bordes: {}, bancos: [] };
    const cajas = m.vista().cajas;
    const abiertas = cajas.filter((c) => c.estado === 'abierto').map((c) => c.id);
    let elegida = abiertas[0] ?? null;
    const mapa = crear('div', 'mapa-de-decorar');
    const paleta = crear('div', 'pila paleta');
    const calle = crear('div', 'pila calle-de-bancos');

    const cambiar = (cambio) => m.recordar((ui) => {
      const d = { bordes: { ...(ui.decoracion?.bordes ?? {}) }, bancos: [...(ui.decoracion?.bancos ?? [])] };
      cambio(d);
      ui.decoracion = d;
    });
    const colorDe = (id) => COLORES_DEL_BORDE.find((c) => c.id === decoracion().bordes[id]) ?? null;

    function pintarMapa(foco = null) {
      mapa.replaceChildren(...cajas.map((c) => {
        const abierta = abiertas.includes(c.id);
        const color = colorDe(c.id);
        const caja = crear('button', `solar caja-de-decorar ${abierta ? 'abierto' : 'dormido'}${elegida === c.id ? ' elegida' : ''}`,
          crear('span', 'nombre', c.rotulo),
          chip(abierta ? (color ? t(color.clave) : t('med.decorar.sin_color')) : estados.dormido, abierta ? '' : 'raya'));
        caja.type = 'button';
        con(caja, { 'data-caja': c.id, 'data-borde': color ? color.id : 'ninguno', 'aria-disabled': abierta ? null : 'true' });
        if (color) caja.style.borderColor = color.color;
        if (abierta) caja.addEventListener('click', () => { elegida = c.id; pintarMapa(c.id); pintarPaleta(); });
        return caja;
      }));
      if (foco) mapa.querySelector(`[data-caja="${foco}"]`)?.focus();
    }

    function pintarPaleta() {
      if (!elegida) { paleta.replaceChildren(crear('p', 'titulo', t('med.decorar.sin_cajas'))); return; }
      const puesto = decoracion().bordes[elegida] ?? null;
      const poner = (colorId) => {
        cambiar((d) => { if (colorId) d.bordes[elegida] = colorId; else delete d.bordes[elegida]; });
        pintarMapa();
        pintarPaleta();
        paleta.querySelector(`[data-color="${colorId ?? 'ninguno'}"]`)?.focus();
      };
      const colores = crear('div', 'colores');
      colores.append(boton({ texto: t('med.decorar.sin_color'), tecla: '0', clase: puesto === null ? 'elegida' : '', id: 'color-ninguno', datos: { color: 'ninguno' }, alPulsar: () => poner(null) }));
      COLORES_DEL_BORDE.forEach((c, i) => {
        const b = boton({ texto: t(c.clave), tecla: String(i + 1), clase: `color${puesto === c.id ? ' elegida' : ''}`, id: `color-${c.id}`, datos: { color: c.id }, alPulsar: () => poner(c.id) });
        b.style.borderColor = c.color;
        colores.append(b);
      });
      paleta.replaceChildren(crear('p', 'titulo', t('med.decorar.color', { lugar: nombreDe(elegida) })), colores);
    }

    function pintarCalle(foco = null) {
      const puestos = decoracion().bancos;
      const fila = crear('div', 'huecos-de-la-calle');
      for (let i = 0; i < HUECOS_DE_LA_CALLE; i += 1) {
        const hay = puestos.includes(i);
        const lleno = !hay && puestos.length >= BANCOS;
        fila.append(boton({
          texto: hay ? t('med.decorar.banco') : t('med.decorar.hueco', { n: i + 1 }), clase: `hueco-de-banco${hay ? ' elegida' : ''}`, id: `banco-${i + 1}`,
          datos: { banco: hay ? 'si' : 'no' }, apagado: lleno,
          alPulsar: () => {
            cambiar((d) => { d.bancos = hay ? d.bancos.filter((x) => x !== i) : [...d.bancos, i]; });
            pintarCalle(i + 1);
          },
        }));
      }
      calle.replaceChildren(
        crear('div', 'fila entre', crear('p', 'titulo', t('med.decorar.calle')), con(crear('p', 'texto', t('med.decorar.bancos', { n: puestos.length })), { 'data-bancos': puestos.length })),
        fila);
      if (foco) calle.querySelector(`[data-boton="banco-${foco}"]`)?.focus();
    }

    pintarMapa();
    pintarPaleta();
    pintarCalle();
    zona.classList.add('decorar');
    zona.replaceChildren(
      crear('div', 'pila', crear('p', 'texto', abiertas.length ? t('med.decorar.elige') : t('med.decorar.sin_cajas')), mapa, calle),
      crear('div', 'pila', paleta, crear('p', 'texto suave', t('med.flechas'))));
    return {
      tecla(ev) {
        if (elegida && /^[0-5]$/.test(ev.key)) { paleta.querySelector(`[data-color="${ev.key === '0' ? 'ninguno' : COLORES_DEL_BORDE[Number(ev.key) - 1].id}"]`)?.click(); return true; }
        return moverConFlecha(zona, 'button:not([aria-disabled="true"])', ev.key);
      },
    };
  }

  // -------------------------------------------------------------------------------------------
  // Dentro de «Mirar el álbum»: lo inaugurado con su minuto y el mando «antes y después»
  // -------------------------------------------------------------------------------------------

  function dentroDelAlbum(zona) {
    const resumen = reg.resumir(m.sesion.registro);
    const inauguradas = resumen.obras.filter((o) => o.inaugurada_en);
    const lista = crear('ul', 'lista-album');
    for (const o of inauguradas.slice(-8)) {
      const minuto = Math.max(1, Math.ceil(o.min_inauguracion ?? o.min_terminada ?? 1));
      lista.append(con(crear('li', 'texto', t(o.fase === 'parte-a' ? 'med.album.linea_a' : 'med.album.linea_b', { lugar: nombreDe(o.id), n: minuto })), { 'data-inaugurada': o.id }));
    }
    const cajas = m.vista().cajas;
    const barrio = crear('div', 'mapa-de-decorar barrio-del-album');
    const mando = crear('div', 'fila mando-antes-despues');
    let lado = 'despues';

    function pintarBarrio() {
      barrio.setAttribute('data-lado', lado);
      barrio.replaceChildren(...cajas.map((c) => {
        // Antes: el barrio dormido, con luz solo en la Conserjería. Después: como está ahora,
        // con su estado de verdad (un Huerto en obras dice EN OBRAS, no DORMIDO).
        const estado = lado === 'antes' ? (c.clase === 'conserjeria' ? 'abierto' : 'dormido') : (estados[c.estado] ? c.estado : 'dormido');
        const pinta = estado === 'abierto' ? 'abierto' : 'dormido';
        return con(crear('div', `solar caja-de-decorar ${pinta}`, crear('span', 'nombre', c.rotulo), chip(estados[estado], estado === 'abierto' ? 'lleno' : estado === 'dormido' ? 'raya' : 'acento')), { 'data-caja': c.id, 'data-estado': estado });
      }));
      mando.replaceChildren(
        boton({ texto: t('med.album.antes'), tecla: 'A', clase: lado === 'antes' ? 'elegida' : '', id: 'album-antes', alPulsar: () => poner('antes') }),
        boton({ texto: t('med.album.despues'), tecla: 'D', clase: lado === 'despues' ? 'elegida' : '', id: 'album-despues', alPulsar: () => poner('despues') }));
    }
    function poner(nuevo) {
      lado = nuevo;
      pintarBarrio();
      mando.querySelector(`[data-boton="album-${nuevo}"]`)?.focus();
    }

    pintarBarrio();
    zona.classList.add('album');
    zona.replaceChildren(
      crear('div', 'pila', crear('p', 'titulo', t('med.album.titulo')), inauguradas.length ? lista : crear('p', 'texto', t('med.album.vacio'))),
      crear('div', 'pila', crear('div', 'fila entre', crear('p', 'titulo', t('med.album.mando')), mando), barrio));
    return {
      tecla(ev) {
        const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
        if (k === 'a' || k === 'ArrowLeft') { poner('antes'); return true; }
        if (k === 'd' || k === 'ArrowRight') { poner('despues'); return true; }
        return false;
      },
    };
  }

  // -------------------------------------------------------------------------------------------
  // Dentro de «¿Qué operación es?»: cinco enunciados cortos. No pagan nada.
  // -------------------------------------------------------------------------------------------

  function dentroDeOperaciones(zona) {
    const puesto = m.sesion.puesto;
    const lugar = () => m.ui.operaciones ?? { vuelta: 0, i: 0 };
    let pieza = null;
    zona.classList.add('operaciones');

    function pintarSiguiente() {
      const { vuelta, i } = lugar();
      const lista = enunciadosDeLaPuerta(puesto, vuelta);
      if (i >= lista.length) {
        const otra = boton({ texto: t('med.op.vuelta'), clase: 'principal', id: 'otra-vuelta', alPulsar: otraVuelta });
        zona.replaceChildren(crear('div', 'pila centrado fin-de-vuelta', crear('p', 'grande', t('med.op.fin')), otra));
        otra.focus();
        m.cambio();
        pieza = { tecla: (ev) => { if (ev.key === 'Enter') { otraVuelta(); return true; } return false; } };
        return;
      }
      const enunciado = lista[i];
      pieza = pintarEnunciado(zona, m, {
        enunciado, numero: i + 1, de: lista.length,
        alElegir: (operacion, ms) => {
          const campos = sucesoDe(enunciado, operacion, ms);
          m.apuntar('enunciado', campos);
          m.recordar((ui) => { ui.operaciones = { vuelta, i: i + 1 }; });
          return campos.acerto;
        },
        seguir: { clave: 'med.op.otra', alPulsar: pintarSiguiente },
      });
    }
    function otraVuelta() {
      m.recordar((ui) => { ui.operaciones = { vuelta: lugar().vuelta + 1, i: 0 }; });
      pintarSiguiente();
    }

    pintarSiguiente();
    return { tecla: (ev) => (pieza ? pieza.tecla(ev) : false) };
  }

  const DENTRO = { decorar: dentroDeDecorar, album: dentroDelAlbum, operaciones: dentroDeOperaciones };

  function pintarDentro(id) {
    const puerta = puertas.find((p) => p.id === id);
    const cambiar = boton({ texto: t('med.puertas.cambiar'), tecla: 'Esc', clase: 'principal', id: 'cambiar-de-puerta', alPulsar: salir });
    const zona = con(crear('div', 'caja blanca dentro-de-puerta'), { 'data-dentro': id });
    hoja.replaceChildren(crear('div', 'fila entre', crear('h1', 'grande', t(puerta.rotulo)), cambiar), zona);
    raiz.setAttribute('data-pantalla', `puerta-${id}`);
    m.pantalla(`puerta-${id}`);
    const pieza = DENTRO[id](zona);
    if (!zona.contains(document.activeElement)) (zona.querySelector('button:not([aria-disabled="true"])') ?? cambiar).focus();
    dentro = {
      tecla(ev) {
        if (ev.key === 'Escape') { salir(); return true; }
        return pieza.tecla(ev);
      },
    };
  }

  function pintar() {
    const id = puertaAbierta();
    if (id && DENTRO[id]) pintarDentro(id);
    else pintarFuera();
  }

  m.teclas((ev) => (dentro ? dentro.tecla(ev) : false));
  // Los cinco minutos arrancan con el «Seguir» del resumen del timbre. Si alguien llega aquí
  // sin haberlo pulsado (abriendo esta página a mano), arrancan ahora: nunca se quedan parados.
  if (m.vista().puede.empezar_fase) m.hacer({ tipo: 'empezar-fase' });
  // El hilo abre el rato final cuando se acaban los cinco minutos: entonces se vuelve al juego.
  // Diez segundos antes se avisa: las puertas no se cierran de golpe, con algo a medio hacer.
  const AVISO_DEL_FINAL_SEG = 10;
  let avisoDelFinal = null;
  m.cadaSegundo(() => {
    if (m.sesion.fase !== 'puertas') { m.volverAlJuego(); return; }
    const quedan = m.vista().puertas?.quedan_seg ?? Infinity;
    if (quedan <= AVISO_DEL_FINAL_SEG && !avisoDelFinal) {
      avisoDelFinal = con(crear('p', 'aviso-del-rato', t('med.puertas.se_acaba')), { role: 'status', 'data-aviso': 'se-acaba' });
      raiz.append(avisoDelFinal);
    }
  });
  pintar();
}

async function arrancar() {
  let m;
  try {
    m = await abrirSesion('puertas');
  } catch (fallo) {
    pantallaDeFallo(raiz, fallo);
    return;
  }
  if (!m.hay) { pantallaDeAviso(raiz, m, ['med.sin_partida', 'med.abre_el_juego']); return; }
  if (m.sesion.fase !== 'puertas') {
    pantallaDeAviso(raiz, m, [ANTES_DE_LAS_PUERTAS.includes(m.sesion.fase) ? 'med.puertas.antes' : 'med.puertas.despues']);
    return;
  }
  montar(m);
}

arrancar();
