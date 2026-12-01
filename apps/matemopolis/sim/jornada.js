// Matemópolis · el hilo de la jornada (tarea 9 de diseno/09-entrega-0-prototipo.md; sección 08,
// apartado 2).
//
// Es la única puerta por la que juegan la pantalla y el alumno robot. Une la economía
// (sim/economia.js), la regla que elige el escalón (se le pasa desde fuera: hoy la fija de
// prototipo/escalones.js, mañana el motor de dominio), los generadores de cuentas, las formas
// de responder y el registro (nucleo/registro.js).
//
//   const hilo = crearHilo({ economia, prototipo, textos, regla });
//   let sesion = hilo.nueva({ puesto: 7, semilla: 12345, fecha: reloj.hoy(), ahoraMs: reloj.ahoraMs() });
//   const r = hilo.aplicar(sesion, { tipo: 'comprar', obra: 'huerto' }, reloj.ahoraMs());
//   r.sesion    la sesión nueva (un objeto sencillo: se guarda tal cual como texto)
//   r.avisos    lo que la pantalla tiene que enseñar, en orden
//   r.ok        false si la acción no se podía hacer (con su «motivo»); no pasa nada más
//   hilo.vista(sesion)   lo que hay que pintar ahora y lo que se puede hacer («puede»)
//
// Reglas de la casa:
//   - No mira la hora ni sortea: la hora llega con cada acción (ahoraMs) y el azar sale de la
//     semilla de la sesión. Por eso un robot juega la hora entera en milésimas.
//   - Ninguna función cambia la sesión que recibe: todas devuelven una nueva.
//   - Aquí no hay ningún precio, ninguna paga ni ninguna duración: todo se le pide a la economía.
//   - No hay ningún texto libre: ni alias ni nombres. El nombre del cole es un número de lista.
//
// LAS ACCIONES (accion.tipo)
//   tic                       no hace nada: solo pone la sesión en hora (la pantalla, cada segundo)
//   pulsar { boton }          «empezar», «luz», «seguir»: los botones del guion
//   elegir { lista, valor }   la figurita (1 a 6) o el nombre del cole (su número en la lista)
//   abrir-panel { obra } / cerrar-panel
//   comprar { obra, usar_farol }
//   inaugurar { obra }        cortar la cinta
//   recoger-caja              la caja de la noche
//   recoger-caja-de-tienda { lugar }   solo en la variante sin cuentas
//   usar-farol { obra }
//   empezar-tarea { clase: 'turno' | 'ronda' | 'gestion', lugar, obra, llego_por, con }
//                             «con» es 'teclado' o 'raton': con qué se ha pulsado (solo para medir)
//   empezar-fase              el «Seguir» de la lámina con la que se entra en la parte B, en las
//                             puertas y en el rato final: hasta entonces su reloj no corre
//   gesto                     el primer toque de una respuesta (para medir)
//   responder { respuesta }   la respuesta confirmada, con la forma de la solución
//   ayuda / ensename          los dos botones de la pantalla de la tarea
//   tocar-timbre              el botón «Tocar el timbre ya»: solo cuando «puede.timbre» (en la parte B
//                             y con el aviso del timbre ya dado: los dos últimos minutos; en el
//                             rato final, nunca)
//   pasar-de-fase             de las puertas en adelante: a la fase siguiente
//   saltar-a-los-enunciados   la puerta del maestro «#saltar» (decisión 6): desde la parte A, la
//                             parte B, las puertas, el rato final o el cajón de monedas, directo a
//                             los tres enunciados. Lo de la fase que se deja queda apuntado; una
//                             tarea a medias se da por acabada con lo que llevaba (sin cobrar)
//   pestana { oculta }        la pestaña se oculta o vuelve: el hueco no cuenta
//   apuntar { suceso, campos }  lo que solo sabe la pantalla (puerta, enunciado, monedas, quieto…)
//
// LOS AVISOS (r.avisos: lo que acaba de pasar, en orden; cada uno con su «tipo»)
//   fase { a }                            se entra en una fase
//   paso { id, instruccion, en, dice } y paso-cumplido { id, textos }   el guion de la parte A
//   entrada { fase, textos, variante, llave_corta }   lo que se enseña al entrar en la parte B y en
//                                         el rato final («llave_corta»: la obra de la llave corta, o null)
//   salto { desde }                       el maestro ha usado «#saltar»: ya se está en los enunciados
//   caja-de-tienda-recogida { lugar, ladrillos }   sin cuentas: la caja de un cliente, ya en el almacén
//   textos { claves }                     bocadillos que salen solos
//   obra-empezada { id, minutos, precio, podia_tambien }, obra-terminada { id }, inauguracion { id }
//   tarea-empieza, cuenta { etapa, numero, id }, cliente { resultado, chispas, numero }, tarea-acaba
//   error { respuesta, casillas, codigo, pista, dibujo }, ayuda, ejemplo, apoyo { solucion, comprobacion }
//   lee-con-calma { espera_ms }           respuesta errónea en menos de segundo y medio: no cuenta.
//                                         Es un solo aviso por cuenta: la siguiente errónea ya es un fallo
//   revancha { bien, chispas, solucion }, mision-cobrada { ladrillos }
//   (el aviso «apoyo» trae también «de»: la cuenta que se enseña resuelta, para escribirla entera)
//   franja { id, de_seg, a_seg }          el salto de la franja al confirmar una respuesta
//   escalon { destreza, cambio, escalon } la regla ha subido o bajado una destreza
//   aviso-timbre, timbre { fase, por }, puertas { frase, orden }, caja-de-tienda { lugar, ladrillos }
//   y los de la economía, tal cual: salto-de-la-obra, luz-del-farol, rebosa-el-farol,
//   chispas-del-farol, turno-cobrado, caja-recogida, caja-de-la-noche, regalo-de-reme…
//
// UNA CUENTA PASA POR ETAPAS (vista.tarea.etapa; vista.tarea.cuenta es la que hay que responder)
//   cuenta     la del cliente. Bien a la primera: sus chispas y el siguiente
//   pequeno    tras el primer fallo (o «Ayuda»): el problema más pequeño, que se teclea
//   otra-vez   la cuenta entera otra vez. Bien: corregida (cobra la mitad, sin chispas)
//   gemelo     tras el segundo fallo: se enseña resuelta («apoyo») y llega un cliente gemelo
//   revancha   al final del turno, una gemela de la primera fallada o resuelta con ayuda

import * as eco from './economia.js';
import * as reg from '../nucleo/registro.js';
import { semillaDe } from '../nucleo/azar.js';
import * as teclearNumero from '../actividades/respuestas/teclear-numero.js';
import * as marcarDibujo from '../actividades/respuestas/marcar-dibujo.js';
import * as filasPorColumnas from '../actividades/generadores/multiplicacion/filas-por-columnas.js';
import * as tablasDel2 from '../actividades/generadores/multiplicacion/tablas-del-2-5-y-10.js';
import * as tablasDel3 from '../actividades/generadores/multiplicacion/tablas-del-3-4-y-6.js';
import * as repartir from '../actividades/generadores/division/repartir-en-cajas-con-resto.js';
import * as sumarYRestar from '../actividades/generadores/calculo/sumar-y-restar-de-cabeza-hasta-100.js';

export const VERSION_DEL_HILO = 1;

/** Los generadores del prototipo, por el identificador de su destreza. */
export const GENERADORES = Object.freeze(Object.fromEntries(
  [filasPorColumnas, tablasDel2, tablasDel3, repartir, sumarYRestar].map((g) => [g.destreza, g]),
));

/** Las dos formas de responder del prototipo. */
export const FORMAS = Object.freeze({ [teclearNumero.forma]: teclearNumero, [marcarDibujo.forma]: marcarDibujo });

/** Las fases en las que se juega con campana, y el orden de todas. */
export const FASES_DE_JUEGO = Object.freeze(['parte-a', 'parte-b', 'rato-final']);
// Lo que viene después del rato final, en orden. El cajón de monedas es optativo: solo se
// entra en él si la pantalla lo pide (los puestos que diga el maestro).
const DESPUES_DEL_JUEGO = Object.freeze(['rato-final', 'monedas', 'enunciados', 'terminar']);
const FASES_OPTATIVAS = Object.freeze(['monedas']);
/** Desde dónde se puede usar la puerta del maestro «#saltar» (acción «saltar-a-los-enunciados»). */
export const FASES_DESDE_LAS_QUE_SE_SALTA = Object.freeze(['parte-a', 'parte-b', 'puertas', 'rato-final', 'monedas']);

// Lo que solo sabe la pantalla y se apunta tal cual en el registro.
const SUCESOS_DE_LA_PANTALLA = Object.freeze(['pantalla', 'puerta', 'enunciado', 'monedas', 'quieto', 'fallo']);
// Por dónde llega el niño a una tarea. «tecla» es el número del lugar (1, 2, 3) o de la ronda
// (4), que está pintado en su bocadillo y en su línea de «Lo siguiente»: no se puede saber dónde
// lo leyó, así que va aparte. «lo-siguiente» es pulsar la propia línea de la lista.
const VIAS = Object.freeze(['bocadillo', 'lo-siguiente', 'panel', 'tecla']);
const CON_QUE_SE_PULSA = Object.freeze(['teclado', 'raton']);
// Lo que no se puede hacer mientras se lee la lámina de entrada de una fase (solo recoger la
// caja de la noche y «Seguir»): lo que se admite es lo que se ofrece.
const QUIETAS_EN_LA_LAMINA = Object.freeze(['abrir-panel', 'comprar', 'inaugurar', 'recoger-caja-de-tienda', 'usar-farol', 'empezar-tarea', 'tocar-timbre']);

const copia = (x) => JSON.parse(JSON.stringify(x));
const decima = (x) => Math.round(x * 10) / 10;
// Milisegundos entre dos horas de fuera; nunca negativos, aunque alguien atrase el reloj.
const msEntre = (desde, hasta) => Math.max(0, Math.round(hasta - desde));
const mediana = (lista) => {
  if (!lista.length) return null;
  const orden = [...lista].sort((a, b) => a - b);
  const medio = Math.floor(orden.length / 2);
  return orden.length % 2 ? orden[medio] : (orden[medio - 1] + orden[medio]) / 2;
};
const no = (motivo, mas = {}) => ({ ok: false, motivo, ...mas });
const SI = Object.freeze({ ok: true });

/**
 * La economía recortada del prototipo (la receta de datos/prototipo.json, «economia»): los
 * mismos números de datos/economia.json, con el calendario de tres pasos y sin las obras de
 * «fuera». No cambia ningún precio ni ninguna duración.
 */
export function economiaDelPrototipo(economia, prototipo) {
  const fuera = new Set(prototipo.economia.fuera);
  const datos = copia(economia);
  datos.calendario = copia(prototipo.economia.calendario);
  datos.lugares.lista = datos.lugares.lista.filter((o) => !fuera.has(o.id));
  datos.mejoras.lista = datos.mejoras.lista.filter((o) => !fuera.has(o.id));
  datos.cole.niveles = datos.cole.niveles.filter((o) => !fuera.has(o.id));
  return datos;
}

/**
 * Monta el hilo con sus datos.
 *   economia    datos/economia.json
 *   prototipo   datos/prototipo.json
 *   textos      datos/textos-calle-1.json (de ahí salen las cuentas fijas del primer día)
 *   regla       la regla que elige el escalón: { nueva, escalonDe, apuntar, componer }
 *   generadores, formas   por si una prueba quiere poner los suyos
 *   conRed      true en la pantalla: un suceso mal apuntado deja un «fallo» en vez de romper
 *   version_juego   la que se escribe en la cabecera del registro
 */
export function crearHilo({ economia, prototipo, textos, regla, generadores = GENERADORES, formas = FORMAS, conRed = false, version_juego = 'p0' }) {
  if (!economia || !prototipo || !textos) throw new Error('El hilo de la jornada pide los datos de la economía, los del prototipo y los textos');
  for (const pieza of ['nueva', 'escalonDe', 'apuntar', 'componer']) {
    if (typeof regla?.[pieza] !== 'function') throw new Error(`A la regla que elige el escalón le falta «${pieza}»: se le pasa al hilo desde fuera`);
  }
  const datos = economiaDelPrototipo(economia, prototipo);
  const P = prototipo;
  const guion = P.parte_a.guion;
  const tiendas = datos.inicio.tiendas_a_elegir;
  const faseDe = Object.fromEntries(P.sesion.fases.map((f) => [f.id, f]));
  const todosLosTextos = Object.fromEntries([...(textos.textos ?? []), ...P.textos.lista].map((t) => [t.clave, t]));
  const lugaresDeTurno = Object.keys(P.destrezas.turnos);
  const botonDeGestion = {};
  for (const b of P.destrezas.gestion.botones) for (const id of b.en) botonDeGestion[id] = b;
  const semanaDe = { 'parte-a': P.parte_a.semana, 'parte-b': P.parte_b.semana, 'rato-final': P.rato_final.semana };
  const pasoDeSeguir = guion.findIndex((p) => p.espera.accion === 'pulsar' && p.espera.boton === 'seguir');
  // Los ajustes del piloto (datos/prototipo.json, «destrezas.ajustes_del_piloto»): lo que el hilo
  // le pide a un generador en un escalón, además de la semilla, el escalón y el lugar. Mañana lo
  // pedirá el motor de dominio («sinContar» desde la plata); hoy lo dicen los datos del prototipo.
  const ajustes = P.destrezas.ajustes_del_piloto?.lista ?? [];
  const ajustesDe = (destreza, escalon, lugar) => Object.assign({}, ...ajustes
    .filter((a) => a.destreza === destreza && a.escalon === escalon && (!a.lugares || a.lugares.includes(lugar)))
    .map((a) => a.opciones));

  // -------------------------------------------------------------------------------------------
  // Piezas pequeñas
  // -------------------------------------------------------------------------------------------

  const enJuego = (s) => FASES_DE_JUEGO.includes(s.fase);
  const jornadaAbierta = (s) => Boolean(s.partida.jornada && s.partida.jornada.abierta);
  const sinCuentas = (s) => s.fase === 'rato-final' && s.variante === 'sin-cuentas';
  const otraTienda = (s) => tiendas.find((t) => t !== s.primera_tienda) ?? null;
  const obraDe = (s, id) => (id === 'primera-tienda' ? s.primera_tienda : id === 'otra-tienda' ? otraTienda(s) : id);
  const pasoActual = (s) => (s.guion ? guion[s.guion.paso] : null);
  const enObras = (s, id) => s.partida.obras.some((o) => o.id === id);
  const tiendaAbierta = (s, id) => s.partida.hechas.includes(id) && !s.partida.por_inaugurar.includes(id);

  function apuntar(s, tipo, campos, ahoraMs) {
    s.registro = conRed ? reg.apuntarConRed(s.registro, tipo, campos, ahoraMs) : reg.apuntar(s.registro, tipo, campos, ahoraMs);
  }

  /** El texto de una clave, de datos/textos-calle-1.json o de los propios del prototipo. */
  function texto(clave) {
    return todosLosTextos[clave] ?? null;
  }

  // Los segundos que le quedan a cada obra en marcha.
  const fotoDeObras = (s) => Object.fromEntries(s.partida.obras.map((o) => [o.id, o.restante_seg]));

  // Apunta de dónde sale cada segundo que avanza una obra: de mirar, de pensar (con una tarea
  // delante) o de las chispas. «antes» es la foto de antes del cambio.
  function repartirAvance(s, antes, origen) {
    const ahora = fotoDeObras(s);
    for (const [id, restante] of Object.entries(antes)) {
      const avance = restante - (ahora[id] ?? 0);
      if (avance <= 0) continue;
      const cuenta = s.obras[id] ?? (s.obras[id] = { mirando: 0, pensando: 0, chispas: 0 });
      cuenta[origen] += avance;
      if (s.tarea) s.tarea.adelanto_seg += avance;
    }
    if (s.tarea && Object.keys(antes).length > 0) s.tarea.con_obra = true;
  }

  // Lo que la economía cuenta que ha pasado: se apunta en el registro y se le dice a la pantalla.
  function recibir(s, eventos, ahoraMs, avisos) {
    for (const e of eventos ?? []) {
      if (e.tipo === 'obra-terminada') {
        const de = s.obras[e.id] ?? { mirando: 0, pensando: 0, chispas: 0 };
        apuntar(s, 'obra', { id: e.id, momento: 'termina', mirando_seg: decima(de.mirando), pensando_seg: decima(de.pensando), chispas_seg: decima(de.chispas) }, ahoraMs);
        delete s.obras[e.id];
        delete s.gestion[e.id];
        avisos.push({ tipo: 'obra-terminada', id: e.id });
      } else if (e.tipo === 'luz-del-farol') {
        apuntar(s, 'farol', { guardadas: e.chispas, usadas: 0 }, ahoraMs);
        avisos.push({ tipo: 'luz-del-farol', chispas: e.chispas, farol: s.partida.chispas_farol });
      } else if (e.tipo === 'timbre') {
        if (!s.timbre_pendiente) s.timbre_pendiente = 'campana';
      } else if (e.tipo !== 'obra-empezada' && e.tipo !== 'estrella') {
        // El prototipo no tiene estrellas: la que da la economía al cobrar no se enseña.
        avisos.push({ ...e });
      }
    }
  }

  // Aplica un resultado de la economía ({ partida, eventos }) midiendo de dónde sale el avance.
  function conLaEconomia(s, resultado, origen, ahoraMs, avisos, antes = null) {
    const foto = antes ?? fotoDeObras(s);
    s.partida = resultado.partida;
    repartirAvance(s, foto, origen);
    recibir(s, resultado.eventos, ahoraMs, avisos);
    return resultado;
  }

  // -------------------------------------------------------------------------------------------
  // El tiempo: la única puerta es ahoraMs
  // -------------------------------------------------------------------------------------------

  function ponerEnHora(s, ahoraMs, avisos) {
    if (s.oculta) return; // con la pestaña oculta no pasa el tiempo
    if (s.espera_lamina) return; // ni mientras se lee la lámina de entrada de la fase: su reloj arranca con «Seguir»
    if (enJuego(s) && jornadaAbierta(s)) {
      const antes = fotoDeObras(s);
      const r = eco.ponerAlDia(s.partida, datos, ahoraMs);
      conLaEconomia(s, r, s.tarea ? 'pensando' : 'mirando', ahoraMs, avisos, antes);
      if (sinCuentas(s)) ritmoSinCuentas(s, ahoraMs, avisos);
      const quedan = eco.segundosDeJornadaQueQuedan(s.partida);
      if (!s.aviso_timbre_dado && s.fase !== 'parte-a' && quedan > 0 && quedan <= datos.jornada.aviso_antes_del_timbre_min * 60) {
        s.aviso_timbre_dado = true;
        avisos.push({ tipo: 'aviso-timbre', quedan_seg: quedan });
      }
    } else if (s.fase === 'puertas') {
      // Las puertas no son una jornada de la economía: su rato lo cuenta el hilo, con el mismo
      // tope por lectura que la economía (un ordenador dormido no se come los cinco minutos).
      const f = s.reloj_fase;
      if (f.ms !== null && ahoraMs > f.ms) f.seg += Math.min((ahoraMs - f.ms) / 1000, datos.jornada.salto_maximo_seg);
      f.ms = ahoraMs;
    }
  }

  // La variante sin cuentas (apartado 4.4 del plan): los tenderos despachan solos y Reme
  // enciende luces del farol. Los ritmos son de datos/prototipo.json; la caja y el farol siguen
  // siendo los de la economía.
  //
  // Desde la decisión 4 de Pablo (30-11), cada caja es la de UN CLIENTE de un turno medio, no la
  // del turno entero: más cajas, más pequeñas y más seguidas, con los mismos ladrillos en total
  // («turnos_medios_en_el_rato» cajas de turno medio, repartidas cliente a cliente).
  const clientesDelRato = () => P.rato_final.sin_cuentas.turno_medio.length * P.rato_final.sin_cuentas.turnos_medios_en_el_rato;

  /**
   * Los ladrillos de la caja número «n» (desde 0) del rato sin cuentas: la parte de su cliente en
   * la caja de un turno medio. La caja del turno la calcula la economía (cajaDelTurno); se reparte
   * como reparte ella la paga (el cliente a la primera, su parte entera; el corregido, la mitad), y
   * se redondea a lo acumulado, así que las cinco partes de un turno suman su caja justa.
   */
  function cajaDeUnCliente(s, lugar, n) {
    const T = P.rato_final.sin_cuentas.turno_medio;
    const caja = eco.cajaDelTurno(s.partida, datos, { lugar, resultados: T }).ladrillos;
    const peso = (r) => (r === 'primera' ? 1 : datos.turnos.parte_del_corregido);
    const total = T.reduce((a, r) => a + peso(r), 0);
    const j = n % T.length;
    const hasta = (k) => T.slice(0, k).reduce((a, r) => a + peso(r), 0);
    return Math.round((caja * hasta(j + 1)) / total) - Math.round((caja * hasta(j)) / total);
  }

  function ritmoSinCuentas(s, ahoraMs, avisos) {
    const S = P.rato_final.sin_cuentas;
    const seg = s.partida.jornada.segundos;
    // Las cajas llegan de una en una, cada «caja_cada_seg» segundos, de la tienda a la que le
    // toca en la rueda (la que se inaugure a mitad del rato entra en la rueda entonces). Una
    // tienda con su caja sin recoger no deja otra encima: la rueda pasa a la siguiente, y si
    // todas tienen la suya esperando, esa caja no llega. Después de la última caja de los
    // «turnos_medios_en_el_rato» turnos no llega ninguna más.
    const abiertas = lugaresDeTurno.filter((l) => tiendaAbierta(s, l));
    s.sin.rueda ??= 0;
    s.sin.caja_desde_seg ??= 0;
    s.sin.n ??= 0;
    while (seg - s.sin.caja_desde_seg >= S.caja_cada_seg) {
      s.sin.caja_desde_seg += S.caja_cada_seg;
      if (s.sin.n >= clientesDelRato()) continue;
      for (let k = 0; k < abiertas.length; k += 1) {
        const lugar = abiertas[(s.sin.rueda + k) % abiertas.length];
        if (s.sin.cajas[lugar]?.lista) continue;
        const ladrillos = cajaDeUnCliente(s, lugar, s.sin.n);
        s.sin.n += 1;
        s.sin.cajas[lugar] = { lista: true, ladrillos };
        s.sin.rueda = (s.sin.rueda + k + 1) % abiertas.length;
        avisos.push({ tipo: 'caja-de-tienda', lugar, ladrillos });
        break;
      }
    }
    while (seg - s.sin.luz_desde_seg >= S.luz_del_farol_cada_seg) {
      s.sin.luz_desde_seg += S.luz_del_farol_cada_seg;
      // La luz va siempre al farol, haya obra o no: el niño decide dónde la gasta. Se le pide a
      // la economía con las obras apartadas, para que el tope del farol y la hucha sean los suyos.
      const r = eco.darChispas({ ...s.partida, obras: [] }, datos, 1);
      const eventos = r.eventos;
      s.partida = { ...r.partida, obras: s.partida.obras };
      recibir(s, eventos, ahoraMs, avisos);
    }
  }

  // -------------------------------------------------------------------------------------------
  // Empezar la sesión y cambiar de fase
  // -------------------------------------------------------------------------------------------

  /**
   * Sesión nueva, en la portada. No pide alias ni nombre: solo el número de puesto.
   *   puesto, semilla (un entero: de ella salen todas las cuentas), fecha 'AAAA-MM-DD', ahoraMs
   *   ventana { ancho, alto } y navegador { familia, version }, si se saben
   *   dibujos: true si se juega con los dibujos (prototipo/?dibujos): queda en la cabecera
   */
  function nueva({ puesto, semilla, fecha, ahoraMs, ventana, navegador, sesion_id = null, dibujos = false }) {
    const { desde, hasta } = P.sesion.puestos;
    if (!Number.isInteger(puesto) || puesto < desde || puesto > hasta) throw new Error(`El puesto es un número del ${desde} al ${hasta} y ha llegado «${puesto}»`);
    if (!Number.isInteger(semilla)) throw new Error(`La sesión pide una semilla entera y ha llegado «${semilla}»`);
    const cabecera = {
      puesto, fecha, version_juego,
      minutos_de_la_jornada: faseDe['parte-a'].minutos + faseDe['parte-b'].minutos,
      tope_sin_tocar_seg: P.medida.tope_sin_tocar_por_cuenta_seg,
    };
    if (ventana) cabecera.ventana = ventana;
    if (navegador) cabecera.navegador = navegador;
    // Seis letras o cifras al azar, que pone la pantalla: separan dos sesiones del mismo puesto.
    // No dicen nada de nadie, y las cuentas siguen saliendo de la semilla.
    if (sesion_id) cabecera.sesion = sesion_id;
    // Una sesión con los dibujos es para ver cómo queda, no un niño del piloto: lo dice la cabecera.
    if (dibujos === true) cabecera.dibujos = true;
    return {
      hilo: VERSION_DEL_HILO,
      puesto,
      semilla,
      fase: 'entrada',
      variante: null, // la del rato final; se sabe al llegar a él
      semana: null, // el paso del calendario de la fase de juego
      partida: eco.crearPartida(datos),
      escalones: regla.nueva(),
      registro: reg.crearRegistro(cabecera, ahoraMs),
      guion: { paso: 0 },
      luz: false, // la Conserjería se enciende con el botón «Luz»
      primera_tienda: null,
      figurita: null,
      colegio: null,
      tarea: null,
      panel: null,
      n_cuentas: 0, // contador de cuentas fabricadas: con la semilla da la de cada una
      hechos: { turnos: {}, rondas: 0 },
      seg_por_cliente: [], // su propio ritmo en los turnos: decide si el turno es corto
      gestion: {}, // obra → true si ya ha hecho su «Lo calculo yo» (una vez por compra)
      obras: {}, // obra en marcha → de dónde ha salido cada segundo adelantado
      gemela_de_ronda: null,
      timbre_pendiente: null,
      aviso_timbre_dado: false,
      oculta: false,
      oculta_ms: null,
      reloj_fase: { ms: null, seg: 0 },
      sin: { cajas: {}, rueda: 0, caja_desde_seg: 0, luz_desde_seg: 0, n: 0 },
      espera_lamina: null, // la fase cuya lámina de entrada se está leyendo: su reloj aún no corre
    };
  }

  function entrarEnFase(s, fase, ahoraMs, avisos) {
    s.fase = fase;
    s.panel = null;
    s.registro = reg.cambiarDeFase(s.registro, fase, ahoraMs);
    avisos.push({ tipo: 'fase', a: fase });
  }

  function abrirJornada(s, fase, ahoraMs, avisos, semana = semanaDe[fase]) {
    s.semana = semana;
    s.timbre_pendiente = null;
    s.aviso_timbre_dado = false;
    const r = eco.abrirJornada(s.partida, datos, { semana: s.semana, minutos: faseDe[fase].minutos });
    // Lo que adelanta Reme por la noche no es ni mirar ni pensar; se apunta con lo de mirar,
    // que es lo que no sale del trabajo del niño.
    conLaEconomia(s, r, 'mirando', ahoraMs, avisos);
    s.partida = eco.ponerAlDia(s.partida, datos, ahoraMs).partida; // la primera lectura solo apunta la hora
  }

  function empezarLaParteA(s, ahoraMs, avisos) {
    entrarEnFase(s, 'parte-a', ahoraMs, avisos);
    abrirJornada(s, 'parte-a', ahoraMs, avisos);
  }

  // «Tres semanas después»: el barrio preparado, el mismo para todos (datos/prototipo.json, «parte_b»).
  function saltarALaParteB(s, ahoraMs, avisos) {
    const B = P.parte_b;
    if (s.primera_tienda === null) s.primera_tienda = B.barrio.primera_tienda_si_no_eligio;
    const partida = eco.crearPartida(datos);
    for (const id of B.barrio.hechas) partida.hechas.push(obraDe(s, id));
    partida.primera_tienda = s.primera_tienda;
    partida.ladrillos = B.barrio.ladrillos;
    partida.jornadas_jugadas = B.barrio.jornadas_jugadas;
    s.partida = partida;
    s.guion = null;
    s.luz = true;
    s.obras = {};
    s.gestion = {};
    entrarEnFase(s, 'parte-b', ahoraMs, avisos);
    avisos.push({ tipo: 'entrada', fase: 'parte-b', textos: [...B.entrada.orden] });
    abrirJornada(s, 'parte-b', ahoraMs, avisos);
    s.espera_lamina = 'parte-b'; // la campana arranca con el «Seguir» de «Tres semanas después»
  }

  function abrirLasPuertas(s, ahoraMs, avisos) {
    entrarEnFase(s, 'puertas', ahoraMs, avisos);
    s.reloj_fase = { ms: ahoraMs, seg: 0 };
    s.espera_lamina = 'puertas'; // los cinco minutos arrancan con el «Seguir» del resumen del timbre
    avisos.push({ tipo: 'puertas', frase: P.puertas.frase, orden: ordenDeLasPuertas(s) });
  }

  // El rato final se abre como una jornada nueva de la economía (paso 3), para los dos grupos.
  function abrirElRatoFinal(s, ahoraMs, avisos) {
    const F = P.rato_final;
    s.variante = F.variante_por_puesto[s.puesto % 2 === 0 ? 'par' : 'impar'];
    s.registro = reg.ponerVariante(s.registro, s.variante);
    // La primera caja llega antes que las demás («primera_caja_seg»): quien entra sin ladrillos no
    // se pasa medio rato sin nada que hacer.
    const S = F.sin_cuentas;
    // Lo mismo con la primera luz del farol («primera_luz_seg»): las luces y las cajas se turnan.
    s.sin = {
      cajas: {}, rueda: 0, n: 0,
      caja_desde_seg: (S.primera_caja_seg ?? S.caja_cada_seg) - S.caja_cada_seg,
      luz_desde_seg: (S.primera_luz_seg ?? S.luz_del_farol_cada_seg) - S.luz_del_farol_cada_seg,
    };
    // La llave corta (decisión 4): quien llega con todo lo de las partes A y B abierto juega el
    // rato en el paso del calendario que la añade. Se mira como quedará tras la noche (ver
    // lleganConTodoAbierto), igual en los dos grupos.
    const L = F.llave_corta;
    s.llave_corta = Boolean(L) && lleganConTodoAbierto(s);
    if (s.llave_corta) s.registro = reg.ponerLlaveCorta(s.registro, L.obra);
    entrarEnFase(s, 'rato-final', ahoraMs, avisos);
    avisos.push({ tipo: 'entrada', fase: 'rato-final', variante: s.variante, textos: [...F.entrada[s.variante], ...(s.llave_corta ? [L.texto] : [])], llave_corta: s.llave_corta ? L.obra : null });
    abrirJornada(s, 'rato-final', ahoraMs, avisos, s.llave_corta ? L.semana : semanaDe['rato-final']);
    s.espera_lamina = 'rato-final'; // la campana arranca con el «Seguir» de la lámina de entrada
  }

  // La puerta del maestro «#saltar» (decisión 6 de Pablo, 30-11): cuando falta tiempo, lleva al
  // niño directo a los tres enunciados, que son para todos. Lo de la fase en la que estaba se
  // queda apuntado tal cual: su jornada se cierra sin timbre (no sonó: se salta), la puerta
  // abierta se cierra (lo hace el registro al cambiar de fase) y una tarea a medias se da por
  // acabada con las cuentas que llevaba, sin cobrar (ya no hay jornada en la que gastarlo).
  function saltarALosEnunciados(s, ahoraMs, avisos) {
    if (!FASES_DESDE_LAS_QUE_SE_SALTA.includes(s.fase)) return no('no-toca');
    const desde = s.fase;
    let quedaban = null;
    if (enJuego(s) && jornadaAbierta(s) && !s.espera_lamina) quedaban = decima(eco.segundosDeJornadaQueQuedan(s.partida));
    else if (enJuego(s) && jornadaAbierta(s)) quedaban = decima(s.partida.jornada.duracion_seg);
    else if (s.fase === 'puertas') quedaban = decima(Math.max(0, faseDe.puertas.minutos * 60 - s.reloj_fase.seg));
    const conTarea = Boolean(s.tarea);
    if (s.tarea) {
      const t = s.tarea;
      apuntar(s, 'tarea', {
        momento: 'acaba', cuentas: t.cuentas, aciertos: t.aciertos, chispas: t.chispas, ladrillos: 0,
        adelanto_seg: t.con_obra ? decima(t.adelanto_seg) : null,
      }, ahoraMs);
      s.tarea = null;
    }
    if (enJuego(s) && jornadaAbierta(s)) s.partida = eco.tocarElTimbre(s.partida).partida;
    apuntar(s, 'salto', { desde, quedaban_seg: quedaban, con_tarea: conTarea }, ahoraMs);
    s.espera_lamina = null;
    s.timbre_pendiente = null;
    s.guion = null;
    entrarEnFase(s, 'enunciados', ahoraMs, avisos);
    avisos.push({ tipo: 'salto', desde });
    return SI;
  }

  // ¿Lo tiene todo abierto al empezar el rato? Todas las llaves de las partes A y B hechas y
  // ninguna obra en marcha, mirado DESPUÉS de la noche: la obra que termina el adelanto de Reme
  // cuenta como abierta (el niño corta su cinta al empezar y ya no le queda nada corto). Para
  // eso se abre la jornada en una copia (la economía no cambia la partida que se le da).
  function lleganConTodoAbierto(s) {
    const pasos = P.economia.calendario.semanas.filter((p) => p.semana <= semanaDe['parte-b']);
    const todas = pasos.flatMap((p) => p.abre);
    const tras = eco.abrirJornada(s.partida, datos, { semana: semanaDe['rato-final'], minutos: faseDe['rato-final'].minutos }).partida;
    return tras.obras.length === 0 && todas.every((id) => tras.hechas.includes(id));
  }

  // El «Seguir» de la lámina de entrada: desde aquí corre el reloj de la fase. El rato que se
  // ha pasado leyendo no cuenta ni para la campana, ni para las obras, ni para las puertas.
  function empezarLaFase(s, ahoraMs) {
    if (!s.espera_lamina) return no('no-toca');
    s.espera_lamina = null;
    if (enJuego(s) && s.partida.jornada) s.partida = eco.ponerAlDia(eco.pararElReloj(s.partida), datos, ahoraMs).partida;
    s.reloj_fase.ms = ahoraMs;
    s.registro = reg.cambiarDeFase(s.registro, s.fase, ahoraMs, { arranca: true });
    return SI;
  }

  const ordenDeLasPuertas = (s) => P.puertas.ordenes[(s.puesto - 1) % P.puertas.ordenes.length];

  // Cierra la jornada de la fase (por la campana, por el botón o porque el guion ha llegado al
  // final) y pasa a lo que venga después.
  function cerrarLaJornada(s, por, ahoraMs, avisos) {
    if (jornadaAbierta(s)) {
      s.partida = eco.tocarElTimbre(s.partida).partida;
      apuntar(s, 'timbre', { por }, ahoraMs);
      avisos.push({ tipo: 'timbre', fase: s.fase, por });
    }
    s.timbre_pendiente = null;
    s.panel = null;
    if (s.fase === 'parte-a') {
      // Se salta lo que quede del guion y se enseña el timbre corto, que espera a «Seguir».
      if (s.guion && s.guion.paso !== pasoDeSeguir) { s.guion.paso = pasoDeSeguir; anunciarPaso(s, avisos); }
    } else if (s.fase === 'parte-b') {
      avisos.push({ tipo: 'textos', claves: [...P.parte_b.al_timbre] });
      abrirLasPuertas(s, ahoraMs, avisos);
    }
    // Tras el timbre del rato final la pantalla pide la fase siguiente con «pasar-de-fase».
  }

  // -------------------------------------------------------------------------------------------
  // El guion de la parte A (datos/prototipo.json, «parte_a.guion»): una instrucción cada vez
  // -------------------------------------------------------------------------------------------

  function resolverTextos(s, lista) {
    return (lista ?? []).map((t) => (typeof t === 'string' ? t : t.segun_la_tienda?.[s.primera_tienda] ?? null)).filter(Boolean);
  }

  function anunciarPaso(s, avisos) {
    const p = pasoActual(s);
    if (p) avisos.push({ tipo: 'paso', id: p.id, instruccion: p.instruccion, en: p.en, dice: resolverTextos(s, p.dice) });
  }

  // Da por cumplido el paso actual y pasa al siguiente (o a los siguientes, si alguno ya lo está).
  function cumplirPaso(s, ahoraMs, avisos) {
    const hecho = pasoActual(s);
    avisos.push({ tipo: 'paso-cumplido', id: hecho.id, textos: resolverTextos(s, hecho.al_cumplirse) });
    if (hecho.espera.boton === 'luz') s.luz = true;
    s.guion.paso += 1;
    if (s.guion.paso >= guion.length) { s.guion = null; return; }
    anunciarPaso(s, avisos);
    const p = pasoActual(s);
    if (p.espera.accion === 'pulsar' && p.espera.boton === 'seguir') cerrarLaJornada(s, 'guion', ahoraMs, avisos);
  }

  // Los pasos que no piden hacer nada («cuando termine la cancela») se cumplen solos.
  function repasarElGuion(s, ahoraMs, avisos) {
    for (let vueltas = 0; vueltas < guion.length && s.guion; vueltas += 1) {
      const p = pasoActual(s);
      if (p.espera.accion !== 'obra-terminada' || !s.partida.hechas.includes(obraDe(s, p.espera.obra))) break;
      cumplirPaso(s, ahoraMs, avisos);
    }
  }

  // Si el guion espera justo esto, lo da por cumplido. «que» es { accion, ... } con lo hecho.
  function avisarAlGuion(s, que, ahoraMs, avisos) {
    const p = pasoActual(s);
    if (!p || p.espera.accion !== que.accion) return;
    const e = p.espera;
    const vale = (e.accion === 'pulsar' && e.boton === que.boton)
      || (e.accion === 'comprar' && (e.una_de ? e.una_de.includes(que.obra) : obraDe(s, e.obra) === que.obra))
      || (e.accion === 'tarea' && e.tarea === que.tarea)
      || (e.accion === 'inaugurar' && obraDe(s, e.obra) === que.obra)
      || (e.accion === 'elegir' && e.lista === que.lista);
    if (vale) cumplirPaso(s, ahoraMs, avisos);
  }

  // Lo que el guion deja hacer en cada momento. Fuera de la parte A, todo.
  function elGuionDeja(s, accion, detalle = {}) {
    const p = pasoActual(s);
    if (!p) return true;
    const e = p.espera;
    if (accion === 'comprar') return e.accion === 'comprar' && (e.una_de ? e.una_de.includes(detalle.obra) : obraDe(s, e.obra) === detalle.obra);
    if (accion === 'inaugurar') return e.accion === 'inaugurar' && obraDe(s, e.obra) === detalle.obra;
    if (accion === 'tarea-libre') return e.accion === 'obra-terminada'; // el rato libre mientras termina la cancela
    return false;
  }

  // -------------------------------------------------------------------------------------------
  // Fabricar cuentas
  // -------------------------------------------------------------------------------------------

  // La clave de una cuenta, para no repetir un HECHO en una tarea: la destreza y sus números
  // («3 cajas de 6 lápices» y «3 estantes con 6 cuadernos» son el mismo hecho con otro dueño).
  // No entran ni la escena ni el sentido de la pregunta. Una cuenta sin números propios (las
  // fijas del guion) se reconoce por su texto.
  const FUERA_DE_LA_CLAVE = ['escena', 'sentido'];
  const claveDe = (cuenta) => {
    const numeros = Object.entries(cuenta.datos ?? {})
      .filter(([nombre, valor]) => !FUERA_DE_LA_CLAVE.includes(nombre) && (typeof valor === 'number' || typeof valor === 'string'))
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    if (cuenta.destreza && numeros.length > 0) return `${cuenta.destreza}|${numeros.map(([nombre, valor]) => `${nombre}=${valor}`).join('|')}`;
    return `${(cuenta.texto.situacion ?? []).join(' ')}|${cuenta.texto.pregunta}`;
  };

  const esPorCeroOPorUno = (clave) => /\|numero=[01](\||$)/.test(clave);

  function generadorDe(destreza) {
    const g = generadores[destreza];
    if (!g) throw new Error(`No hay generador para la destreza «${destreza}»`);
    return g;
  }

  // Una cuenta del generador. «evitar» son las que ya han salido en esta tarea: no se repite un hecho.
  function fabricar(s, { destreza, escalon, lugar }, evitar = []) {
    const g = generadorDe(destreza);
    let cuenta = null;
    for (let intento = 0; intento < 12; intento += 1) {
      s.n_cuentas += 1;
      cuenta = g.generar({ semilla: semillaDe(s.semilla, 'cuenta', s.n_cuentas), escalon, lugar, ...ajustesDe(destreza, escalon, lugar) });
      const clave = claveDe(cuenta);
      // Por 0 y por 1 (en la ronda: lo pide la ficha), una como mucho por tarea: dos en una ronda
      // de cinco eran dos chispas regaladas.
      if (!evitar.includes(clave) && !(esPorCeroOPorUno(clave) && evitar.some(esPorCeroOPorUno))) break;
    }
    return cuenta;
  }

  // La gemela de una cuenta: mismos pasos, otros números. Nunca es la misma cuenta que se acaba
  // de corregir ni una de las ya vistas en la tarea («evitar»): se vuelve a sortear hasta que cambie.
  function gemelaDe(s, cuenta, evitar = []) {
    const g = cuenta.fija ? null : generadores[cuenta.destreza];
    if (!g || typeof g.gemela !== 'function') return null;
    const vistas = [claveDe(cuenta), ...evitar];
    let otra = null;
    for (let intento = 0; intento < 12; intento += 1) {
      s.n_cuentas += 1;
      otra = g.gemela(cuenta, semillaDe(s.semilla, 'gemela', s.n_cuentas));
      if (!vistas.includes(claveDe(otra))) return otra;
    }
    // Hay destrezas con muy pocas gemelas (en «filas por columnas», escalón 1, a veces una sola):
    // si todas han salido ya en la tarea, vale una cuenta nueva de la misma destreza, el mismo
    // escalón y el mismo lugar que no se haya visto. Antes eso que repetir una cuenta resuelta.
    if (lugarDeLaCuenta(cuenta)) {
      const nueva = fabricar(s, { destreza: cuenta.destreza, escalon: cuenta.escalon, lugar: lugarDeLaCuenta(cuenta) }, vistas);
      if (nueva && !vistas.includes(claveDe(nueva))) return nueva;
    }
    return otra;
  }
  const lugarDeLaCuenta = (cuenta) => (typeof cuenta.lugar === 'string' ? cuenta.lugar : null);

  // Una cuenta fija del guion: su texto y su respuesta están escritos en los datos.
  function cuentaFija({ id, pregunta, respuesta, destreza, forma, lugar, quien }) {
    const valor = Number(respuesta);
    if (!Number.isInteger(valor)) throw new Error(`La cuenta fija «${id}» no trae una respuesta entera`);
    return {
      id: `fija:${id}`, destreza, escalon: 1, variante: null, semilla: null, lugar, fija: true, quien: quien ?? null,
      texto: { situacion: [], pregunta }, dibujo: null,
      responder: { forma, casillas: [{ id: 'resultado', unidad: '' }] },
      solucion: { resultado: valor }, comprobacion: null, errores: [], pista: null, masPequeno: null,
    };
  }

  // -------------------------------------------------------------------------------------------
  // Las tareas: turno, ronda de obra, cuenta de gestión y las tres guiadas del primer día
  // -------------------------------------------------------------------------------------------

  function tareaNueva(s, campos, ahoraMs, avisos) {
    s.tarea = {
      id: null, clase: 'turno', lugar: null, donde: null, llego_por: 'bocadillo', con: null,
      tamano: null, chispas_como: null, cobra: null, mueve: true, hasta_el_primer_acierto: null,
      plan: [], i: 0, vistas: [], resultados: [], cuentas: 0, aciertos: 0, chispas: 0,
      revancha_de: null, revancha: null, primer_acierto_dicho: false,
      adelanto_seg: 0, con_obra: s.partida.obras.length > 0, cliente: null,
      ...campos,
    };
    s.panel = null;
    const alEmpezar = { momento: 'empieza', clase: s.tarea.clase, lugar: s.tarea.donde, llego_por: s.tarea.llego_por };
    if (s.tarea.con) alEmpezar.con = s.tarea.con; // con qué se pulsó, si la pantalla lo dice
    apuntar(s, 'tarea', alEmpezar, ahoraMs);
    avisos.push({ tipo: 'tarea-empieza', clase: s.tarea.clase, lugar: s.tarea.lugar, id: s.tarea.id, cuentas: s.tarea.hasta_el_primer_acierto ? null : s.tarea.plan.length });
    ponerCliente(s, ahoraMs, avisos);
  }

  // Pone delante la cuenta que toca. Las del plan que aún no están fabricadas se fabrican ahora,
  // con el escalón que tenga la destreza en este momento si el plan no lo fija.
  function ponerCliente(s, ahoraMs, avisos, etapa = 'cuenta', cuentaDada = null) {
    const t = s.tarea;
    let base = cuentaDada;
    if (!base) {
      const hueco = t.plan[t.i];
      base = hueco.cuenta ?? fabricar(s, { destreza: hueco.destreza, escalon: hueco.escalon, lugar: t.lugar }, t.vistas);
    }
    t.vistas.push(claveDe(base));
    const franja = eco.obraDeLaFranja(s.partida);
    t.cliente = {
      base, delante: base, etapa, t0_ms: ahoraMs, etapa_ms: ahoraMs, gesto_ms: null, confirmar_ms: null,
      fallos: 0, ayuda: false, error: null, pista: null, anterior: null, apoyo: null, sin_corregir: false, calma_dada: false, calma_ms: null,
      franja: franja ? { id: franja, restante_seg: s.partida.obras.find((o) => o.id === franja).restante_seg } : null,
    };
    avisos.push({ tipo: 'cuenta', etapa, numero: t.i + 1, id: base.id });
  }

  function cambiarDeEtapa(s, etapa, delante, ahoraMs, avisos) {
    const cl = s.tarea.cliente;
    cl.etapa = etapa;
    cl.delante = delante;
    cl.etapa_ms = ahoraMs;
    // Cada pregunta nueva tiene su «Léelo con calma»: el problema pequeño acaba de aparecer, y
    // una errónea en menos de segundo y medio tampoco cuenta ahí (apartado 4.3 del plan).
    cl.calma_dada = false;
    cl.calma_ms = null;
    avisos.push({ tipo: 'cuenta', etapa, numero: s.tarea.i + 1, id: delante.id });
  }

  // Un acierto a la primera: sus chispas van a la obra de la franja o, si no hay, al farol.
  function darLasChispas(s, ahoraMs, avisos) {
    const t = s.tarea;
    if (!t.chispas_como) return 0;
    const chispas = eco.chispasPorAcierto(datos, t.chispas_como, t.tamano ?? undefined);
    conLaEconomia(s, eco.anotarAcierto(s.partida, datos, t.chispas_como, t.tamano ?? undefined), 'chispas', ahoraMs, avisos);
    t.chispas += chispas;
    return chispas;
  }

  // El salto de la franja al confirmar: lo pasado mientras pensaba y, si acertó, las chispas.
  function saltoDeLaFranja(s, avisos) {
    const antes = s.tarea.cliente.franja;
    if (!antes) return;
    const obra = s.partida.obras.find((o) => o.id === antes.id);
    avisos.push({ tipo: 'franja', id: antes.id, de_seg: antes.restante_seg, a_seg: obra ? obra.restante_seg : 0 });
  }

  // El primer fallo (o el botón «Ayuda»): la cuenta se convierte en su problema más pequeño.
  // «respuesta» es lo que puso el niño (null si pidió ayuda sin poner nada). Si el generador
  // sabe escribir el problema pequeño según esa respuesta («masPequenoSegun»), se usa ese: así
  // el texto habla de lo que el niño ha hecho de verdad y de lo que se ve en el dibujo.
  // «muestra» es cómo hay que pintar el dibujo mientras se responde ({ llenas }).
  function alProblemaPequeno(s, ahoraMs, avisos, respuesta = null) {
    const cl = s.tarea.cliente;
    const g = cl.base.fija ? null : generadores[cl.base.destreza];
    const propio = g && typeof g.masPequenoSegun === 'function' ? g.masPequenoSegun(cl.base, respuesta) : null;
    const origen = propio ?? cl.base.masPequeno ?? null;
    const pequena = teclearNumero.cuentaDelProblemaPequeno(propio ? { ...cl.base, masPequeno: propio } : cl.base);
    // El dibujo del problema pequeño: o es el de la cuenta, pintado de otra manera («muestra»:
    // tantas llenas), o es uno propio y entero (las tablas, cuando le dan la vuelta a la cuenta).
    if (pequena && origen && origen.dibujo) {
      if (origen.dibujo.tipo) pequena.dibujo = { ...origen.dibujo };
      else pequena.muestra = { ...origen.dibujo };
    }
    if (pequena && formas[pequena.responder.forma]) cambiarDeEtapa(s, 'pequeno', pequena, ahoraMs, avisos);
    else cambiarDeEtapa(s, 'otra-vez', cl.base, ahoraMs, avisos);
  }

  // El segundo fallo: se enseña la cuenta resuelta. En un turno llega después un cliente
  // gemelo; en la ronda, Reme la hace y se pasa a la siguiente (la gemela abre la próxima ronda).
  function segundoFallo(s, ahoraMs, avisos) {
    const t = s.tarea;
    const cl = t.cliente;
    cl.fallos += 1;
    // «de» es la cuenta que se enseña resuelta: la pantalla la escribe entera («50 − 10 = 40»).
    cl.apoyo = { solucion: cl.base.solucion, comprobacion: cl.base.comprobacion ?? null, de: { situacion: [...(cl.base.texto.situacion ?? [])], pregunta: cl.base.texto.pregunta } };
    avisos.push({ tipo: 'apoyo', ...cl.apoyo });
    const gemela = gemelaDe(s, cl.base, t.vistas);
    if (t.clase === 'ronda' || !gemela) {
      cl.sin_corregir = true;
      if (t.clase === 'ronda' && gemela) s.gemela_de_ronda = gemela;
      cerrarCliente(s, 'corregido', ahoraMs, avisos);
    } else {
      t.vistas.push(claveDe(gemela)); // el cliente gemelo también es una cuenta ya vista: la revancha no la repite
      cambiarDeEtapa(s, 'gemelo', gemela, ahoraMs, avisos);
    }
  }

  // Cierra el cliente: 'primera' (acierto a la primera), 'con-ayuda' (bien, pero con «Ayuda» o
  // «Enséñame uno»: cobra entero y no da chispas) o 'corregido' (cobra la mitad).
  function cerrarCliente(s, resultado, ahoraMs, avisos) {
    const t = s.tarea;
    const cl = t.cliente;
    const base = cl.base;
    let chispas = 0;
    if (resultado === 'primera') {
      chispas = darLasChispas(s, ahoraMs, avisos);
      t.aciertos += 1;
      if (!t.primer_acierto_dicho && t.al_primer_acierto) { t.primer_acierto_dicho = true; avisos.push({ tipo: 'textos', claves: [t.al_primer_acierto] }); }
    }
    saltoDeLaFranja(s, avisos);
    t.cuentas += 1;
    t.resultados.push(resultado === 'corregido' ? 'corregido' : 'primera');
    const campos = {
      destreza: base.destreza, escalon: base.escalon, variante: base.variante ?? null, semilla: base.semilla ?? null,
      forma: base.responder.forma,
      ms_primer_gesto: msEntre(cl.t0_ms, cl.gesto_ms ?? cl.confirmar_ms ?? ahoraMs),
      ms_confirmar: msEntre(cl.t0_ms, cl.confirmar_ms ?? ahoraMs),
      a_la_primera: resultado === 'primera',
      corrigio: resultado === 'corregido' && !cl.sin_corregir,
      pidio_ayuda: cl.ayuda,
      error: cl.error,
      chispas,
    };
    if (base.fija) campos.fija = true;
    apuntar(s, 'cuenta', campos, ahoraMs);
    if (t.mueve && !base.fija) {
      const paraLaRegla = resultado === 'con-ayuda' ? 'no-cuenta' : resultado;
      const r = regla.apuntar(s.escalones, base.destreza, paraLaRegla, { escalon: base.escalon });
      s.escalones = r.estado;
      if (r.cambio) avisos.push({ tipo: 'escalon', destreza: base.destreza, cambio: r.cambio, escalon: r.escalon });
    }
    if (t.clase === 'turno') s.seg_por_cliente = [...s.seg_por_cliente, decima(msEntre(cl.t0_ms, ahoraMs) / 1000)].slice(-15);
    if (resultado !== 'primera' && !t.revancha_de && t.clase === 'turno' && t.chispas_como && !base.fija) t.revancha_de = base;
    avisos.push({ tipo: 'cliente', resultado, chispas, numero: t.i + 1 });

    // Lo siguiente: otro cliente, la revancha o el final.
    t.i += 1;
    if (t.hasta_el_primer_acierto) {
      // La primera cuenta del primer día: si no sale a la primera, el tendero trae otra del
      // generador, hasta el primer acierto a la primera o hasta que la obra termine sola.
      const obraEnMarcha = enObras(s, t.hasta_el_primer_acierto.obra);
      if (resultado !== 'primera' && obraEnMarcha) {
        t.plan.push({ destreza: t.hasta_el_primer_acierto.destreza, escalon: 1 });
        return ponerCliente(s, ahoraMs, avisos);
      }
      return acabarTarea(s, ahoraMs, avisos);
    }
    if (t.i < t.plan.length) return ponerCliente(s, ahoraMs, avisos);
    if (t.revancha_de) {
      const gemela = gemelaDe(s, t.revancha_de, t.vistas);
      if (gemela) return ponerCliente(s, ahoraMs, avisos, 'revancha', gemela);
    }
    return acabarTarea(s, ahoraMs, avisos);
  }

  function acabarTarea(s, ahoraMs, avisos) {
    const t = s.tarea;
    let ladrillos = 0;
    if (t.cobra === 'turno') {
      const r = eco.cobrarTurno(s.partida, datos, { lugar: t.lugar, resultados: t.resultados, revancha: t.revancha });
      ladrillos = r.ladrillos;
      conLaEconomia(s, r, 'chispas', ahoraMs, avisos);
    } else if (t.cobra === 'mision_tres_clientes') {
      const antes = s.partida.ladrillos;
      conLaEconomia(s, eco.cobrarMisionDeTresClientes(s.partida, datos), 'chispas', ahoraMs, avisos);
      ladrillos = s.partida.ladrillos - antes;
      avisos.push({ tipo: 'mision-cobrada', ladrillos });
    }
    apuntar(s, 'tarea', {
      momento: 'acaba', cuentas: t.cuentas, aciertos: t.aciertos, chispas: t.chispas, ladrillos,
      adelanto_seg: t.con_obra ? decima(t.adelanto_seg) : null,
    }, ahoraMs);
    if (t.clase === 'turno' && !t.id) s.hechos.turnos[t.lugar] = (s.hechos.turnos[t.lugar] ?? 0) + 1;
    if (t.clase === 'ronda') s.hechos.rondas += 1;
    if (t.clase === 'gestion') s.gestion[t.donde] = true;
    avisos.push({ tipo: 'tarea-acaba', clase: t.clase, lugar: t.lugar, id: t.id, cuentas: t.cuentas, aciertos: t.aciertos, chispas: t.chispas, ladrillos, revancha: t.revancha });
    s.tarea = null;
    if (t.id) avisarAlGuion(s, { accion: 'tarea', tarea: t.id }, ahoraMs, avisos);
  }

  // Su propio ritmo en los turnos (mediana de segundos por cliente). Con menos de tres
  // clientes atendidos todavía no se sabe, y el turno es el normal.
  const ritmoPropio = (s) => (s.seg_por_cliente.length >= 3 ? mediana(s.seg_por_cliente) : null);
  const clientesDelTurno = (s) => eco.clientesDelTurno(datos, ritmoPropio(s));

  function hayLlave(s, lugar) {
    return eco.estadoDeObra(s.partida, datos, lugar, s.semana).estado !== 'cerrada';
  }

  const turnosPosibles = (s) => (sinCuentas(s) || !jornadaAbierta(s) ? [] : lugaresDeTurno.filter((l) => hayLlave(s, l)));
  const hayRonda = (s) => !sinCuentas(s) && jornadaAbierta(s) && s.partida.obras.length > 0;
  const gestionPosible = (s) => (sinCuentas(s) || s.fase === 'parte-a' || !jornadaAbierta(s) ? []
    : s.partida.obras.filter((o) => botonDeGestion[o.id] && !s.gestion[o.id]).map((o) => o.id));

  // Las tres tareas guiadas del primer día (datos/prototipo.json, «parte_a.tareas»).
  function empezarTareaGuiada(s, id, ahoraMs, avisos, con = null) {
    const def = P.parte_a.tareas[id];
    const tienda = s.primera_tienda;
    const comun = { id, clase: def.clase, llego_por: 'guiado', con, chispas_como: def.chispas_como, cobra: def.cobra, mueve: def.mueve_los_escalones !== false, al_primer_acierto: def.al_primer_acierto ?? null };
    if (def.fija && def.fija.lista) {
      // La primera ronda de obra: cinco cuentas escritas, que tienen que salir bien.
      const lista = textos[def.fija.lista];
      const plan = lista.map((c, i) => ({ cuenta: cuentaFija({ id: `${def.fija.lista}.${i + 1}`, pregunta: c.cuenta, respuesta: c.respuesta, destreza: def.destreza, forma: def.forma, lugar: P.destrezas.ronda_de_obra.lugar, quien: 'reme' }) }));
      return tareaNueva(s, { ...comun, lugar: P.destrezas.ronda_de_obra.lugar, donde: P.destrezas.ronda_de_obra.lugar, plan }, ahoraMs, avisos);
    }
    if (def.fija) {
      // La primera cuenta: la del tendero de la tienda elegida.
      const escrita = texto(def.fija[tienda].clave);
      const cuenta = cuentaFija({ id: escrita.clave, pregunta: escrita.texto, respuesta: escrita.respuesta, destreza: def.destreza, forma: def.forma, lugar: tienda, quien: escrita.quien });
      const repuesto = def.si_no_sale_a_la_primera.destreza_del_repuesto[tienda];
      return tareaNueva(s, {
        ...comun, lugar: tienda, donde: tienda, plan: [{ cuenta }], al_primer_acierto: def.fija[tienda].al_acertar ?? null,
        hasta_el_primer_acierto: { obra: tienda, destreza: repuesto },
      }, ahoraMs, avisos);
    }
    // Los tres clientes de la misión: del generador del lugar, en el escalón que digan los datos.
    const plan = regla.componer(s.escalones, { destrezas: P.destrezas.turnos[tienda], cuantas: def.cuentas, empieza_por: 0 })
      .map((c) => ({ ...c, escalon: def.del_generador.escalon ?? c.escalon }));
    return tareaNueva(s, { ...comun, lugar: tienda, donde: tienda, plan }, ahoraMs, avisos);
  }

  function empezarTarea(s, accion, ahoraMs, avisos) {
    if (s.tarea) return no('hay-una-tarea');
    if (!enJuego(s) || !jornadaAbierta(s) || soloQuedaLaCinta(s)) return no('no-es-momento');
    const p = pasoActual(s);
    const con = CON_QUE_SE_PULSA.includes(accion.con) ? accion.con : null;
    if (p && p.espera.accion === 'tarea') { empezarTareaGuiada(s, p.espera.tarea, ahoraMs, avisos, con); return SI; }
    if (p && !elGuionDeja(s, 'tarea-libre')) return no('no-toca');
    if (sinCuentas(s)) return no('sin-cuentas');
    const llegoPor = VIAS.includes(accion.llego_por) ? accion.llego_por : null;

    if (accion.clase === 'turno') {
      const lugar = accion.lugar;
      if (!turnosPosibles(s).includes(lugar)) return no('lugar-sin-llave');
      const clientes = clientesDelTurno(s);
      const plan = regla.componer(s.escalones, { destrezas: P.destrezas.turnos[lugar], cuantas: clientes, empieza_por: s.hechos.turnos[lugar] ?? 0 });
      tareaNueva(s, { clase: 'turno', lugar, donde: lugar, llego_por: llegoPor ?? 'bocadillo', con, tamano: clientes, chispas_como: 'turno', cobra: 'turno', plan }, ahoraMs, avisos);
      return SI;
    }
    if (accion.clase === 'ronda') {
      if (!hayRonda(s)) return no('sin-obra-en-marcha');
      const R = P.destrezas.ronda_de_obra;
      const plan = regla.componer(s.escalones, { destrezas: R.destrezas, cuantas: datos.ronda_de_obra.cuentas, empieza_por: s.hechos.rondas });
      // La gemela que quedó guardada de un segundo fallo abre esta ronda.
      if (s.gemela_de_ronda) { plan[0] = { cuenta: s.gemela_de_ronda }; s.gemela_de_ronda = null; }
      tareaNueva(s, { clase: 'ronda', lugar: R.lugar, donde: R.lugar, llego_por: llegoPor ?? 'bocadillo', con, chispas_como: 'ronda', plan }, ahoraMs, avisos);
      return SI;
    }
    if (accion.clase === 'gestion') {
      const obra = accion.obra;
      if (!gestionPosible(s).includes(obra)) return no('sin-boton');
      const boton = botonDeGestion[obra];
      s.partida = eco.elegirObra(s.partida, obra); // las chispas de esta cuenta son para la obra recién comprada
      const plan = [{ destreza: boton.destreza, escalon: regla.escalonDe(s.escalones, boton.destreza) }];
      tareaNueva(s, { clase: 'gestion', lugar: P.destrezas.gestion.lugar, donde: obra, llego_por: 'panel', con, chispas_como: 'gestion', plan }, ahoraMs, avisos);
      return SI;
    }
    return no('clase-desconocida');
  }

  function responder(s, accion, ahoraMs, avisos) {
    const t = s.tarea;
    if (!t) return no('sin-tarea');
    const cl = t.cliente;
    const cuenta = cl.delante;
    const forma = formas[cuenta.responder.forma];
    let veredicto;
    try {
      veredicto = forma.corregir(cuenta, accion.respuesta);
    } catch {
      return no('respuesta-a-medias'); // vacía o a medias: no se puede confirmar y nunca cuenta como fallo
    }
    const base = cl.base;
    // Una respuesta errónea dada en menos de segundo y medio no cuenta ni paga. El segundo y
    // medio se cuenta una sola vez, desde que aparece la pregunta, y solo hay un aviso por
    // pregunta (la cuenta, su problema pequeño, la vuelta a la cuenta, el gemelo): la siguiente
    // errónea ya es un fallo como cualquier otro. Así no se puede tantear deprisa.
    // Tras «Léelo con calma», otro segundo y medio en el que una errónea tampoco cuenta: lo hace
    // cumplir el hilo, no solo la pantalla (que deja «Comprobar» en gris como señal). No se
    // apunta nada: la pregunta sigue delante, como si no se hubiera respondido.
    if (!veredicto.bien && cl.calma_ms !== null && cl.calma_ms !== undefined && msEntre(cl.calma_ms, ahoraMs) < P.medida.respuesta_precipitada_ms) {
      return no('lee-con-calma');
    }
    if (!veredicto.bien && !cl.calma_dada && msEntre(cl.etapa_ms, ahoraMs) < P.medida.respuesta_precipitada_ms) {
      if (cl.etapa === 'cuenta' || cl.etapa === 'revancha') {
        const campos = {
          destreza: base.destreza, escalon: base.escalon, variante: base.variante ?? null, semilla: base.semilla ?? null, forma: base.responder.forma,
          ms_primer_gesto: msEntre(cl.t0_ms, cl.gesto_ms ?? ahoraMs), ms_confirmar: msEntre(cl.t0_ms, ahoraMs),
          a_la_primera: false, corrigio: false, pidio_ayuda: cl.ayuda, error: null, chispas: 0, precipitada: true,
        };
        if (cl.etapa === 'revancha') campos.revancha = true;
        if (base.fija) campos.fija = true;
        apuntar(s, 'cuenta', campos, ahoraMs);
        if (t.mueve && !base.fija) s.escalones = regla.apuntar(s.escalones, base.destreza, 'no-cuenta', { escalon: base.escalon }).estado;
      }
      cl.calma_dada = true;
      cl.calma_ms = ahoraMs;
      avisos.push({ tipo: 'lee-con-calma', espera_ms: P.medida.respuesta_precipitada_ms });
      return SI;
    }
    if (cl.confirmar_ms === null) cl.confirmar_ms = ahoraMs;
    if (cl.gesto_ms === null) cl.gesto_ms = ahoraMs;

    if (cl.etapa === 'revancha') {
      // La revancha: a la primera devuelve las chispas de aquel cliente. No cambia la caja.
      let chispas = 0;
      t.revancha = veredicto.bien ? 'primera' : 'fallo';
      if (veredicto.bien) { chispas = darLasChispas(s, ahoraMs, avisos); t.aciertos += 1; }
      saltoDeLaFranja(s, avisos);
      t.cuentas += 1;
      const error = veredicto.bien ? null : reconocer(base, accion.respuesta);
      apuntar(s, 'cuenta', {
        destreza: base.destreza, escalon: base.escalon, variante: base.variante ?? null, semilla: base.semilla ?? null, forma: base.responder.forma,
        ms_primer_gesto: msEntre(cl.t0_ms, cl.gesto_ms), ms_confirmar: msEntre(cl.t0_ms, ahoraMs),
        a_la_primera: veredicto.bien, corrigio: false, pidio_ayuda: false, error: error ? error.codigo : null, chispas, revancha: true,
      }, ahoraMs);
      if (t.mueve) s.escalones = regla.apuntar(s.escalones, base.destreza, veredicto.bien ? 'primera' : 'corregido', { escalon: base.escalon }).estado;
      avisos.push({ tipo: 'revancha', bien: veredicto.bien, chispas, solucion: veredicto.bien ? null : base.solucion });
      acabarTarea(s, ahoraMs, avisos);
      return SI;
    }
    if (cl.etapa === 'gemelo') {
      if (!veredicto.bien) { cl.sin_corregir = true; avisos.push({ tipo: 'apoyo', solucion: cuenta.solucion, comprobacion: cuenta.comprobacion ?? null, de: { situacion: [...(cuenta.texto.situacion ?? [])], pregunta: cuenta.texto.pregunta } }); }
      cerrarCliente(s, 'corregido', ahoraMs, avisos);
      return SI;
    }
    if (veredicto.bien) {
      if (cl.etapa === 'pequeno') { cambiarDeEtapa(s, 'otra-vez', base, ahoraMs, avisos); return SI; }
      cerrarCliente(s, cl.fallos > 0 ? 'corregido' : cl.ayuda ? 'con-ayuda' : 'primera', ahoraMs, avisos);
      return SI;
    }
    // Un fallo. El primero enseña el error y convierte la cuenta en su problema más pequeño.
    if (cl.fallos === 0 && cl.etapa === 'cuenta') {
      cl.fallos = 1;
      cl.anterior = accion.respuesta;
      const error = reconocer(base, accion.respuesta);
      cl.error = error ? error.codigo : null;
      cl.pista = (error && error.pista) || base.pista || null;
      avisos.push({ tipo: 'error', respuesta: accion.respuesta, motivo: veredicto.motivo, casillas: veredicto.casillas, codigo: cl.error, pista: cl.pista, dibujo: base.dibujo ?? null });
      alProblemaPequeno(s, ahoraMs, avisos, accion.respuesta);
      return SI;
    }
    if (cl.fallos === 0) cl.anterior = accion.respuesta;
    segundoFallo(s, ahoraMs, avisos);
    return SI;
  }

  function reconocer(cuenta, respuesta) {
    const g = cuenta.fija ? null : generadores[cuenta.destreza];
    if (!g || typeof g.reconocerError !== 'function') return null;
    const error = g.reconocerError(cuenta, respuesta);
    return error && error.codigo ? { codigo: error.codigo, pista: error.pista ?? null } : null;
  }

  // «Ayuda»: lo mismo que el primer fallo, sin haber fallado. «Enséñame uno»: el ejemplo resuelto.
  function pedirAyuda(s, accion, ahoraMs, avisos) {
    const t = s.tarea;
    if (!t) return no('sin-tarea');
    const cl = t.cliente;
    if (cl.etapa !== 'cuenta' || cl.fallos > 0 || cl.base.fija) return no('no-toca');
    if (accion.tipo === 'ayuda') {
      cl.ayuda = true;
      cl.pista = cl.base.pista ?? null;
      avisos.push({ tipo: 'ayuda', pista: cl.pista, dibujo: cl.base.dibujo ?? null });
      alProblemaPequeno(s, ahoraMs, avisos, null);
      return SI;
    }
    const g = generadores[cl.base.destreza];
    if (!g || typeof g.ejemplo !== 'function') return no('sin-ejemplo');
    cl.ayuda = true;
    // El ejemplo es de OTRA cuenta: el generador recibe la de delante para no enseñarla resuelta.
    avisos.push({ tipo: 'ejemplo', ejemplo: g.ejemplo(cl.base.escalon, cl.base) });
    return SI;
  }

  // -------------------------------------------------------------------------------------------
  // Comprar, inaugurar, recoger y el farol
  // -------------------------------------------------------------------------------------------

  const asequibles = (s) => eco.obrasDisponibles(s.partida, datos, s.semana).filter((o) => eco.puedeComprar(s.partida, datos, o.id, s.semana).ok);

  function comprar(s, accion, ahoraMs, avisos) {
    if (s.tarea) return no('hay-una-tarea');
    if (!enJuego(s) || !jornadaAbierta(s) || soloQuedaLaCinta(s)) return no('no-es-momento');
    const id = accion.obra;
    if (!eco.catalogo(datos).porId[id]) return no('no-existe');
    if (!elGuionDeja(s, 'comprar', { obra: id })) return no('no-toca');
    const antes = s.partida.ladrillos;
    const otras = asequibles(s).map((o) => o.id).filter((x) => x !== id);
    const foto = fotoDeObras(s);
    const r = eco.comprar(s.partida, datos, id, s.semana, { usar_farol: accion.usar_farol === true });
    if (!r.ok) return no(r.motivo, { faltan: r.faltan ?? null });
    const empezada = r.eventos.find((e) => e.tipo === 'obra-empezada');
    const delFarol = r.eventos.find((e) => e.tipo === 'chispas-del-farol');
    s.partida = r.partida;
    if (s.primera_tienda === null && tiendas.includes(id)) s.primera_tienda = id;
    s.obras[id] = { mirando: 0, pensando: 0, chispas: 0 };
    if (delFarol) s.obras[id].chispas += empezada.minutos * 60 - (s.partida.obras.find((o) => o.id === id)?.restante_seg ?? 0);
    repartirAvance(s, foto, 'chispas');
    apuntar(s, 'compra', { id, precio: empezada.precio, ladrillos: antes, minutos: empezada.minutos, podia_tambien: otras }, ahoraMs);
    apuntar(s, 'obra', { id, momento: 'empieza', minutos: empezada.minutos }, ahoraMs);
    if (delFarol) apuntar(s, 'farol', { guardadas: 0, usadas: delFarol.chispas, obra: id }, ahoraMs);
    s.panel = null;
    delete s.gestion[id];
    avisos.push({ tipo: 'obra-empezada', id, minutos: empezada.minutos, precio: empezada.precio, podia_tambien: otras });
    recibir(s, r.eventos.filter((e) => e.tipo !== 'obra-empezada'), ahoraMs, avisos);
    avisarAlGuion(s, { accion: 'comprar', obra: id }, ahoraMs, avisos);
    return SI;
  }

  function inaugurar(s, accion, ahoraMs, avisos) {
    if (s.tarea) return no('hay-una-tarea'); // la inauguración espera a que acabe la tarea
    if (!enJuego(s) || !jornadaAbierta(s)) return no('no-es-momento');
    const id = accion.obra;
    if (!s.partida.por_inaugurar.includes(id)) return no('no-esta-lista');
    if (s.guion && !elGuionDeja(s, 'inaugurar', { obra: id })) return no('no-toca');
    s.partida = eco.inaugurar(s.partida, id);
    apuntar(s, 'inauguracion', { id }, ahoraMs);
    avisos.push({ tipo: 'inauguracion', id });
    avisarAlGuion(s, { accion: 'inaugurar', obra: id }, ahoraMs, avisos);
    return SI;
  }

  function recogerCaja(s, ahoraMs, avisos) {
    if (s.tarea) return no('hay-una-tarea');
    // Solo cuando se ofrece: con la jornada abierta y sin un timbre pendiente de una cinta.
    if (!enJuego(s) || !jornadaAbierta(s) || soloQuedaLaCinta(s)) return no('no-es-momento');
    if (s.partida.jornada.caja_de_la_noche <= 0) return no('sin-caja');
    const r = eco.recogerCajaDeLaNoche(s.partida, datos);
    const ladrillos = r.eventos.find((e) => e.tipo === 'caja-recogida').ladrillos;
    conLaEconomia(s, r, 'chispas', ahoraMs, avisos);
    apuntar(s, 'recoge', { que: 'caja-de-la-noche', ladrillos }, ahoraMs);
    return SI;
  }

  // Lo que trae la caja que espera en una tienda. Una sesión guardada antes de las cajas de un
  // cliente (sin «ladrillos») trae la de su cliente, como si fuera la primera.
  const ladrillosDeLaCaja = (s, lugar) => s.sin.cajas[lugar]?.ladrillos ?? cajaDeUnCliente(s, lugar, 0);

  function recogerCajaDeTienda(s, accion, ahoraMs, avisos) {
    // Con el timbre ya sonado y una cinta pendiente no se ofrece («puede»): tampoco se admite.
    if (!sinCuentas(s) || !jornadaAbierta(s) || soloQuedaLaCinta(s)) return no('no-es-momento');
    const caja = s.sin.cajas[accion.lugar];
    if (!caja || !caja.lista) return no('sin-caja');
    // La parte de un cliente (cajaDeUnCliente). La economía cobra los turnos enteros y no tiene
    // una puerta para la parte de uno: se le pide que guarde esos ladrillos como guarda una caja
    // (recogerCajaDeLaNoche: con el tope del almacén y la hucha de siempre), y la caja de la
    // noche se queda como estaba. Es lo mismo que se hace con las luces del farol (darChispas).
    const ladrillos = ladrillosDeLaCaja(s, accion.lugar);
    const j = s.partida.jornada;
    const r = eco.recogerCajaDeLaNoche({ ...s.partida, jornada: { ...j, caja_de_la_noche: ladrillos } }, datos);
    r.partida.jornada.caja_de_la_noche = j.caja_de_la_noche;
    const eventos = r.eventos.map((e) => (e.tipo === 'caja-recogida' ? { tipo: 'caja-de-tienda-recogida', lugar: accion.lugar, ladrillos } : e));
    conLaEconomia(s, { partida: r.partida, eventos }, 'chispas', ahoraMs, avisos);
    s.sin.cajas[accion.lugar] = { lista: false };
    apuntar(s, 'recoge', { que: 'caja-de-tienda', lugar: accion.lugar, ladrillos }, ahoraMs);
    return SI;
  }

  function usarFarol(s, accion, ahoraMs, avisos) {
    if (s.tarea) return no('hay-una-tarea');
    if (!enJuego(s) || !jornadaAbierta(s) || soloQuedaLaCinta(s)) return no('no-es-momento');
    if (!enObras(s, accion.obra)) return no('no-esta-en-obras');
    if (s.partida.chispas_farol <= 0) return no('farol-vacio');
    const r = eco.usarFarol(s.partida, datos, accion.obra);
    const usadas = r.eventos.find((e) => e.tipo === 'chispas-del-farol')?.chispas ?? 0;
    conLaEconomia(s, r, 'chispas', ahoraMs, avisos);
    apuntar(s, 'farol', { guardadas: 0, usadas, obra: accion.obra }, ahoraMs);
    return SI;
  }

  function cerrarPanel(s, ahoraMs) {
    if (!s.panel) return;
    const id = s.panel.id;
    s.panel = null;
    if (!eco.catalogo(datos).porId[id] || !enJuego(s)) return;
    // Abrió el panel y lo cerró sin comprar: si era cosa de ladrillos, cuántos le faltaban.
    // Los ladrillos que faltaban se apuntan siempre que faltaran, también si además la cuadrilla
    // estaba ocupada (el panel decía «Te faltan 10 ladrillos» y el suceso traía null).
    const caja = estadoDeCaja(s, id);
    apuntar(s, 'panel', { id, faltaban: caja.estado === 'con-llave' && caja.faltan > 0 ? caja.faltan : null }, ahoraMs);
  }

  // -------------------------------------------------------------------------------------------
  // La puerta: aplicar una acción
  // -------------------------------------------------------------------------------------------

  function ejecutar(s, accion, ahoraMs, avisos) {
    if (s.espera_lamina && QUIETAS_EN_LA_LAMINA.includes(accion.tipo)) return no('no-es-momento');
    switch (accion.tipo) {
      case 'tic':
        return SI;
      case 'empezar-fase':
        return empezarLaFase(s, ahoraMs);
      case 'pulsar': {
        const p = pasoActual(s);
        if (!p || p.espera.accion !== 'pulsar' || p.espera.boton !== accion.boton) return no('no-toca');
        if (accion.boton === 'empezar') empezarLaParteA(s, ahoraMs, avisos);
        avisarAlGuion(s, { accion: 'pulsar', boton: accion.boton }, ahoraMs, avisos);
        if (accion.boton === 'seguir') saltarALaParteB(s, ahoraMs, avisos);
        return SI;
      }
      case 'elegir': {
        const p = pasoActual(s);
        if (!p || p.espera.accion !== 'elegir' || p.espera.lista !== accion.lista) return no('no-toca');
        const cuantas = accion.lista === 'figuritas' ? P.parte_a.listas.figuritas.cuantas : (textos.listas?.[P.parte_a.listas[accion.lista].lista] ?? []).length;
        const desde = accion.lista === 'figuritas' ? 1 : 0;
        if (!Number.isInteger(accion.valor) || accion.valor < desde || accion.valor >= desde + cuantas) return no('no-esta-en-la-lista');
        if (accion.lista === 'figuritas') s.figurita = accion.valor; else s.colegio = accion.valor;
        avisarAlGuion(s, { accion: 'elegir', lista: accion.lista }, ahoraMs, avisos);
        return SI;
      }
      case 'abrir-panel':
        if (s.tarea) return no('hay-una-tarea');
        if (!enJuego(s)) return no('no-es-momento');
        cerrarPanel(s, ahoraMs);
        s.panel = { id: String(accion.obra) };
        return SI;
      case 'cerrar-panel':
        cerrarPanel(s, ahoraMs);
        return SI;
      case 'comprar':
        return comprar(s, accion, ahoraMs, avisos);
      case 'inaugurar':
        return inaugurar(s, accion, ahoraMs, avisos);
      case 'recoger-caja':
        return recogerCaja(s, ahoraMs, avisos);
      case 'recoger-caja-de-tienda':
        return recogerCajaDeTienda(s, accion, ahoraMs, avisos);
      case 'usar-farol':
        return usarFarol(s, accion, ahoraMs, avisos);
      case 'empezar-tarea':
        return empezarTarea(s, accion, ahoraMs, avisos);
      case 'gesto':
        if (!s.tarea) return no('sin-tarea');
        if (s.tarea.cliente.gesto_ms === null) s.tarea.cliente.gesto_ms = ahoraMs;
        return SI;
      case 'responder':
        return responder(s, accion, ahoraMs, avisos);
      case 'ayuda':
      case 'ensename':
        return pedirAyuda(s, accion, ahoraMs, avisos);
      case 'tocar-timbre':
        if (!puedeTocarElTimbre(s)) return no('no-es-momento');
        s.timbre_pendiente = 'boton'; // si hay una tarea abierta, se termina y se paga antes
        return SI;
      case 'pasar-de-fase': {
        if (s.fase === 'puertas') {
          // De las puertas solo se sale al rato final, y nunca con la lámina del timbre delante
          // (antes de su «Seguir» las puertas no han empezado: saltárselas no se ofrece).
          if (s.espera_lamina) return no('no-toca');
          if (accion.a !== undefined && accion.a !== null && accion.a !== 'rato-final') return no('no-toca');
          abrirElRatoFinal(s, ahoraMs, avisos);
          return SI;
        }
        if (!puedePasarDeFase(s)) return no('no-toca');
        const i = DESPUES_DEL_JUEGO.indexOf(s.fase);
        const destino = accion.a ?? DESPUES_DEL_JUEGO.find((f, n) => n > i && !FASES_OPTATIVAS.includes(f));
        if (DESPUES_DEL_JUEGO.indexOf(destino) <= i) return no('no-toca');
        // Los tres enunciados del final son para todos: a «terminar» solo se llega desde ellos.
        if (destino === 'terminar' && s.fase !== 'enunciados') return no('no-toca');
        entrarEnFase(s, destino, ahoraMs, avisos);
        return SI;
      }
      case 'saltar-a-los-enunciados':
        return saltarALosEnunciados(s, ahoraMs, avisos);
      case 'pestana': {
        const seOculta = accion.oculta === true;
        apuntar(s, 'pestana', { oculta: seOculta }, ahoraMs);
        if (seOculta && !s.oculta) s.oculta_ms = ahoraMs;
        if (!seOculta && s.oculta) {
          // El hueco no cuenta: ni para la campana y las obras, ni para los segundos de la cuenta abierta.
          const hueco = Math.max(0, ahoraMs - (s.oculta_ms ?? ahoraMs));
          s.partida = eco.ponerAlDia(eco.pararElReloj(s.partida), datos, ahoraMs).partida; // desde aquí vuelve a contar
          s.reloj_fase.ms = ahoraMs;
          if (s.tarea) {
            const cl = s.tarea.cliente;
            cl.t0_ms += hueco;
            cl.etapa_ms += hueco;
            if (cl.gesto_ms !== null) cl.gesto_ms += hueco;
            if (cl.confirmar_ms !== null) cl.confirmar_ms += hueco;
          }
        }
        s.oculta = seOculta;
        return SI;
      }
      case 'apuntar':
        if (!SUCESOS_DE_LA_PANTALLA.includes(accion.suceso)) return no('suceso-desconocido');
        apuntar(s, accion.suceso, accion.campos ?? {}, ahoraMs);
        return SI;
      default:
        return no('accion-desconocida');
    }
  }

  // «Tocar el timbre ya» solo se ofrece (y solo se admite) en la parte B y cuando ya ha salido
  // el aviso del timbre, en los últimos minutos: un timbre pedido en el minuto 1 dejaría a ese
  // puesto sin el rato que el piloto quiere medir. En el rato final no está nunca (decisión 5 de
  // Pablo, 30-11): nadie corta su rato antes, y así los dos grupos se comparan igual (con
  // cuentas, la campana espera a que acabe la tarea abierta: su rato dura algo más de ocho minutos).
  const puedeTocarElTimbre = (s) => enJuego(s) && jornadaAbierta(s) && s.fase === 'parte-b' && s.aviso_timbre_dado && !s.timbre_pendiente;

  // De las puertas se pasa siempre; del rato final, cuando ha sonado su timbre; de «terminar», nunca.
  function puedePasarDeFase(s) {
    if (s.fase === 'puertas') return !s.espera_lamina;
    const i = DESPUES_DEL_JUEGO.indexOf(s.fase);
    if (i < 0 || i === DESPUES_DEL_JUEGO.length - 1) return false;
    return s.fase !== 'rato-final' || !jornadaAbierta(s);
  }

  // Lo que pasa solo después de cada acción: el guion, los timbres y el final de las puertas.
  function despues(s, ahoraMs, avisos) {
    if (enJuego(s) && jornadaAbierta(s)) {
      if (s.partida.jornada.timbre && !s.timbre_pendiente) s.timbre_pendiente = 'campana';
      if (s.guion) repasarElGuion(s, ahoraMs, avisos);
      // La cuenta o el turno abiertos al sonar el timbre se terminan y se pagan. Y lo que haya
      // terminado mientras tanto se inaugura antes: la cinta va por delante del timbre.
      if (s.timbre_pendiente && !s.tarea && jornadaAbierta(s) && cintasPendientes(s).length === 0) cerrarLaJornada(s, s.timbre_pendiente, ahoraMs, avisos);
    } else if (s.fase === 'puertas' && s.reloj_fase.seg >= faseDe.puertas.minutos * 60) {
      abrirElRatoFinal(s, ahoraMs, avisos);
    }
  }

  // Copia de trabajo: lo pequeño se copia y lo grande (partida, registro, escalones) se
  // sustituye entero cuando cambia, así que la sesión que llega no se toca nunca.
  function copiaDeTrabajo(sesion) {
    return {
      ...sesion,
      guion: sesion.guion ? { ...sesion.guion } : null,
      tarea: sesion.tarea ? copia(sesion.tarea) : null,
      panel: sesion.panel ? { ...sesion.panel } : null,
      hechos: copia(sesion.hechos),
      gestion: { ...sesion.gestion },
      obras: copia(sesion.obras),
      reloj_fase: { ...sesion.reloj_fase },
      sin: copia(sesion.sin),
    };
  }

  /**
   * Aplica una acción a la sesión, en la hora «ahoraMs» (milisegundos de fuera). Primero pasa
   * el tiempo y después la acción. Devuelve { sesion, avisos, ok, motivo }.
   * Una acción que no se puede hacer no cambia nada más que la hora.
   */
  function aplicar(sesion, accion, ahoraMs) {
    if (typeof ahoraMs !== 'number' || !Number.isFinite(ahoraMs)) throw new Error(`El hilo pide la hora en milisegundos y ha recibido «${ahoraMs}»`);
    if (!accion || typeof accion.tipo !== 'string') throw new Error('Una acción es un objeto con su «tipo»');
    const s = copiaDeTrabajo(sesion);
    const avisos = [];
    // Al volver de una pestaña oculta el hueco no cuenta: no se pone en hora antes de la acción.
    const vuelve = accion.tipo === 'pestana' && accion.oculta !== true && sesion.oculta === true;
    if (!vuelve) ponerEnHora(s, ahoraMs, avisos);
    const r = ejecutar(s, accion, ahoraMs, avisos);
    despues(s, ahoraMs, avisos);
    return { sesion: s, avisos, ok: r.ok, motivo: r.ok ? null : r.motivo, faltan: r.faltan ?? null };
  }

  /**
   * Retoma una sesión guardada después de un corte (el navegador se cerró, el ordenador se
   * reinició). El hueco no cuenta ni para la campana, ni para las obras, ni para los segundos
   * de la cuenta abierta. La tarea que pilló a medias sigue donde estaba, con la misma cuenta
   * delante y en su misma etapa: nada se pierde (concepto, apartado 7), y recargar la página no
   * sirve ni para esquivar una cuenta ni para repetir una tarea que solo se hace una vez.
   */
  function retomar(sesion, ahoraMs) {
    const s = copiaDeTrabajo(sesion);
    const hueco = Math.max(0, ahoraMs - s.registro.estado.ultimo_ms);
    s.partida = eco.ponerAlDia(eco.pararElReloj(s.partida), datos, ahoraMs).partida; // desde aquí vuelve a contar
    s.registro = reg.retomar(s.registro, ahoraMs);
    if (s.tarea) {
      const cl = s.tarea.cliente;
      for (const campo of ['t0_ms', 'etapa_ms', 'gesto_ms', 'confirmar_ms']) if (cl[campo] !== null) cl[campo] += hueco;
    }
    s.panel = null;
    s.oculta = false;
    s.oculta_ms = null;
    s.reloj_fase.ms = ahoraMs;
    return s;
  }

  // -------------------------------------------------------------------------------------------
  // La vista: lo que hay que pintar y lo que se puede hacer ahora
  // -------------------------------------------------------------------------------------------

  function estadoDeCaja(s, id) {
    const obra = eco.catalogo(datos).porId[id];
    const e = eco.estadoDeObra(s.partida, datos, id, s.semana ?? semanaDe['parte-a']);
    let estado = 'dormido';
    if (e.estado === 'hecha') estado = s.partida.por_inaugurar.includes(id) ? 'por-inaugurar' : 'abierto';
    else if (e.estado === 'en-obras') estado = 'en-obras';
    else if (e.estado === 'disponible' && s.luz) estado = 'con-llave';
    const enMarcha = s.partida.obras.find((o) => o.id === id);
    const sinHacer = estado === 'con-llave' || estado === 'dormido';
    return {
      id, estado,
      precio: sinHacer ? obra.precio : null,
      minutos: sinHacer ? eco.minutosDeObra(s.partida, datos, id) : null,
      faltan: estado === 'con-llave' ? Math.max(0, obra.precio - s.partida.ladrillos) : null,
      obra: enMarcha ? { restante_seg: enMarcha.restante_seg, total_seg: enMarcha.total_seg } : null,
    };
  }

  // Las cintas que se pueden cortar ahora (en la parte A, solo la que diga el guion).
  const cintasPendientes = (s) => s.partida.por_inaugurar.filter((id) => !s.guion || elGuionDeja(s, 'inaugurar', { obra: id }));
  // Ha sonado el timbre y solo falta cortar una cinta: no se puede hacer otra cosa.
  const soloQuedaLaCinta = (s) => Boolean(s.timbre_pendiente) && !s.tarea;

  function puede(s) {
    const nada = { pulsar: null, elegir: null, comprar: [], inaugurar: [], recoger_caja: 0, cajas_de_tienda: [], turnos: [], ronda: false, gestion: [], farol: [], tarea_guiada: null, timbre: false, responder: false, ayuda: false, ensename: false, pasar_de_fase: false, empezar_fase: false };
    const p = pasoActual(s);
    // Con la lámina de entrada de la fase delante: recoger la caja de la noche y «Seguir».
    if (s.espera_lamina) return { ...nada, empezar_fase: true, recoger_caja: enJuego(s) && jornadaAbierta(s) ? s.partida.jornada.caja_de_la_noche : 0 };
    if (s.tarea) {
      const cl = s.tarea.cliente;
      const conBotones = cl.etapa === 'cuenta' && cl.fallos === 0 && !cl.base.fija;
      // «Ayuda» sigue ahí después de «Enséñame uno»: lo que se admite es lo que se ofrece.
      return { ...nada, responder: true, ayuda: conBotones, ensename: conBotones, timbre: puedeTocarElTimbre(s) };
    }
    if (p && p.espera.accion === 'pulsar') return { ...nada, pulsar: p.espera.boton };
    if (!enJuego(s) || !jornadaAbierta(s)) return { ...nada, pasar_de_fase: puedePasarDeFase(s) };
    if (soloQuedaLaCinta(s)) return { ...nada, inaugurar: cintasPendientes(s) };
    const libre = !p || p.espera.accion === 'obra-terminada';
    const cajas = [];
    if (sinCuentas(s)) {
      for (const [lugar, caja] of Object.entries(s.sin.cajas)) {
        if (caja.lista) cajas.push({ lugar, ladrillos: ladrillosDeLaCaja(s, lugar) });
      }
    }
    const clientes = clientesDelTurno(s);
    return {
      ...nada,
      elegir: p && p.espera.accion === 'elegir' ? p.espera.lista : null,
      comprar: asequibles(s).filter((o) => elGuionDeja(s, 'comprar', { obra: o.id })).map((o) => ({ id: o.id, tipo: o.tipo, precio: o.precio, minutos: eco.minutosDeObra(s.partida, datos, o.id) })),
      inaugurar: cintasPendientes(s),
      recoger_caja: libre ? s.partida.jornada.caja_de_la_noche : 0,
      cajas_de_tienda: cajas,
      turnos: libre ? turnosPosibles(s).map((lugar) => ({ lugar, abierto: s.partida.hechas.includes(lugar), clientes })) : [],
      ronda: libre && hayRonda(s),
      gestion: gestionPosible(s).map((obra) => ({ obra, destreza: botonDeGestion[obra].destreza, boton: botonDeGestion[obra].boton })),
      farol: libre && s.partida.chispas_farol > 0 ? s.partida.obras.map((o) => ({ obra: o.id, chispas: s.partida.chispas_farol })) : [],
      tarea_guiada: p && p.espera.accion === 'tarea' ? p.espera.tarea : null,
      timbre: puedeTocarElTimbre(s),
    };
  }

  /**
   * Lo que la pantalla necesita para pintar, sacado de la sesión. No cambia nada.
   * «puede» dice qué acciones se admiten ahora: es también por donde mira el alumno robot.
   */
  function vista(s) {
    const j = s.partida.jornada;
    const p = pasoActual(s);
    const cajas = P.mapa.cajas.map((c) => {
      if (c.clase === 'conserjeria') return { ...c, estado: s.luz ? 'abierto' : 'dormido' };
      if (c.clase === 'cole') {
        // Una caja «solo_con_llave» (la llave corta del rato final) no se ve hasta tener su llave.
        const arreglos = c.arreglos.map((a) => ({ ...a, ...estadoDeCaja(s, a.id) })).filter((a) => !(a.solo_con_llave && a.estado === 'dormido'));
        const hechos = arreglos.filter((a) => a.estado === 'abierto').length;
        return { ...c, estado: hechos > 0 ? 'abierto' : 'dormido', arreglos, colegio: s.colegio };
      }
      return { ...c, ...estadoDeCaja(s, c.id), es_la_primera: s.primera_tienda === c.id };
    });
    const t = s.tarea;
    const franja = eco.obraDeLaFranja(s.partida);
    return {
      fase: s.fase,
      puesto: s.puesto,
      variante: s.variante,
      figurita: s.figurita,
      colegio: s.colegio,
      primera_tienda: s.primera_tienda,
      barra: {
        ladrillos: s.partida.ladrillos,
        almacen: eco.capacidadDelAlmacen(s.partida, datos),
        farol: s.partida.chispas_farol,
        farol_caben: datos.farol.capacidad,
        // Mientras hay una cuenta delante, la campana no se ve.
        campana: enJuego(s) && j ? { visible: !t, seg: j.segundos, duracion_seg: j.duracion_seg, quedan_seg: eco.segundosDeJornadaQueQuedan(s.partida), abierta: j.abierta } : null,
        aviso_timbre: s.aviso_timbre_dado && jornadaAbierta(s),
      },
      franja: franja ? { id: franja, ...s.partida.obras.find((o) => o.id === franja) } : null,
      cajas,
      panel: s.panel,
      paso: p ? { id: p.id, se_ve: p.se_ve, instruccion: p.instruccion, en: p.en, boton: p.boton ?? null, mano: p.mano === true, dice: resolverTextos(s, p.dice), espera: p.espera } : null,
      tarea: t ? {
        id: t.id, clase: t.clase, lugar: t.lugar, donde: t.donde, numero: t.i + 1, de: t.hasta_el_primer_acierto ? null : t.plan.length,
        resultados: [...t.resultados], etapa: t.cliente.etapa, cuenta: t.cliente.delante, base: t.cliente.base,
        anterior: t.cliente.anterior, pista: t.cliente.pista, apoyo: t.cliente.apoyo, franja: t.cliente.franja, chispas: t.chispas,
        da_chispas: Boolean(t.chispas_como), fallos: t.cliente.fallos, pidio_ayuda: t.cliente.ayuda,
      } : null,
      puertas: s.fase === 'puertas' ? { frase: P.puertas.frase, orden: ordenDeLasPuertas(s), quedan_seg: Math.max(0, faseDe.puertas.minutos * 60 - s.reloj_fase.seg) } : null,
      escalones: Object.fromEntries(P.destrezas.lista.map((d) => [d, regla.escalonDe(s.escalones, d)])),
      puede: puede(s),
    };
  }

  return Object.freeze({ datos, nueva, aplicar, retomar, vista, texto, generadores, formas });
}
