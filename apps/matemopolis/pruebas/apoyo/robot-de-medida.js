// Apoyo de las pruebas · un robot que hace también las piezas de medida del piloto.
//
// El robot del prototipo (herramientas/robot-prototipo.js) juega las partes A y B como un
// niño, pero de las piezas de medida solo deja una marca. Este sigue desde el timbre de la
// parte B con las piezas de verdad (prototipo/medida/): elige puertas, contesta los
// enunciados de la puerta, pasa el rato final, hace el cajón de monedas si le toca y lee los
// tres enunciados del final. Todo va por el hilo de la jornada, con la acción «apuntar», que
// es por donde escriben las páginas. El reloj es de prueba: una sesión dura milésimas.

import { jugarSesion, ROBOTS_DEL_PROTOTIPO } from '../../herramientas/robot-prototipo.js';
import * as reg from '../../nucleo/registro.js';
import { enunciadosDeLaPuerta, enunciadosDelFinal, sucesoDe, OPERACIONES } from '../../prototipo/medida/enunciados-del-piloto.js';
import * as cajon from '../../prototipo/medida/monedas-del-piloto.js';

/**
 * Juega la sesión entera.
 *   robot            el nombre de uno de ROBOTS_DEL_PROTOTIPO
 *   puertas          en qué puertas entra, en orden, y cuántos segundos está en cada una:
 *                    [['operaciones', 120], ['decorar', 60]]. Lo que sobre del rato se queda fuera
 *   segPorPalabra    lo que tarda en leer, por palabra (para los enunciados)
 *   fallaEnunciados  ids de los enunciados en los que elige mal
 *   monedas          null, o { clic: { seg, quitadas }, arrastre: { seg, quitadas, fuera } }
 *   quietoFinalSeg   segundos sin tocar nada que se apuntan en el rato final
 *   quietoConAlgo    si en ese rato quieto había algo que hacer delante (por defecto, sí)
 * Devuelve { sesion, archivo, resumen }.
 */
export function jugarConMedida(hilo, { robot = 'medio', puesto = 1, semilla = 1, puertas = [['decorar', 100]], segPorPalabra = 0.6, fallaEnunciados = [], monedas = null, quietoFinalSeg = 0, quietoConAlgo = true } = {}) {
  let { sesion } = jugarSesion(hilo, { robot: ROBOTS_DEL_PROTOTIPO[robot], semilla, puesto, hasta: 'puertas' });
  if (sesion.fase !== 'puertas') throw new Error(`El robot ha parado en «${sesion.fase}» y no en las puertas`);
  let ahora = sesion.registro.estado.ultimo_ms;
  const hacer = (accion) => {
    const r = hilo.aplicar(sesion, accion, ahora);
    if (!r.ok) throw new Error(`El hilo ha rechazado «${accion.tipo}» (${r.motivo}) en la fase ${sesion.fase}`);
    sesion = r.sesion;
    return r;
  };
  const pasar = (segundos, paso = 5) => {
    const fase = sesion.fase;
    for (let falta = segundos; falta > 1e-9 && sesion.fase === fase; falta -= paso) {
      ahora += Math.min(paso, falta) * 1000;
      hacer({ tipo: 'tic' });
    }
  };
  const apuntar = (suceso, campos) => hacer({ tipo: 'apuntar', suceso, campos });
  const elegir = (enunciado) => (fallaEnunciados.includes(enunciado.id) ? OPERACIONES.find((o) => o.id !== enunciado.operacion).id : enunciado.operacion);
  const leer = (enunciado) => {
    const seg = sucesoDe(enunciado, enunciado.operacion, 0).palabras * segPorPalabra;
    ahora += seg * 1000;
    apuntar('enunciado', sucesoDe(enunciado, elegir(enunciado), seg * 1000));
  };

  // --- Las tres puertas (su rato arranca con el «Seguir» del resumen del timbre) ---
  hacer({ tipo: 'empezar-fase' });
  const orden = hilo.vista(sesion).puertas.orden;
  for (const [puerta, segundos] of puertas) {
    if (sesion.fase !== 'puertas') break;
    apuntar('puerta', { puerta, momento: 'entra', sitio: orden.indexOf(puerta) + 1 });
    const hasta = ahora + segundos * 1000;
    if (puerta === 'operaciones') {
      for (const enunciado of enunciadosDeLaPuerta(puesto)) {
        if (ahora + 30000 > hasta) break;
        leer(enunciado);
      }
    }
    pasar(Math.max(0, (hasta - ahora) / 1000));
    if (sesion.fase === 'puertas') apuntar('puerta', { puerta, momento: 'sale' });
  }
  pasar(400); // lo que quede del rato: el hilo abre solo el rato final
  if (sesion.fase !== 'rato-final') throw new Error(`Tras las puertas se esperaba el rato final y la fase es «${sesion.fase}»`);

  // --- El rato final: recoge la caja, compra lo primero que puede, corta cintas y espera al timbre ---
  // La lámina de entrada: se recoge la caja de la noche y se pulsa «Seguir».
  if (hilo.vista(sesion).puede.recoger_caja > 0) hacer({ tipo: 'recoger-caja' });
  hacer({ tipo: 'empezar-fase' });
  // Lo quieto se apunta como lo apunta la pantalla: diciendo si había algo que hacer delante.
  if (quietoFinalSeg > 0) { ahora += quietoFinalSeg * 1000; apuntar('quieto', { seg: quietoFinalSeg, pantalla: 'mapa', con_algo_que_hacer: quietoConAlgo }); }
  for (let vueltas = 0; vueltas < 400 && hilo.vista(sesion).barra.campana?.abierta; vueltas += 1) {
    const puede = hilo.vista(sesion).puede;
    if (puede.inaugurar.length) hacer({ tipo: 'inaugurar', obra: puede.inaugurar[0] });
    else if (puede.comprar.length) hacer({ tipo: 'comprar', obra: puede.comprar[0].id });
    else if (puede.cajas_de_tienda.length) hacer({ tipo: 'recoger-caja-de-tienda', lugar: puede.cajas_de_tienda[0].lugar });
    else pasar(5);
  }
  if (hilo.vista(sesion).barra.campana?.abierta) throw new Error('El rato final no se cierra');

  // --- El cajón de monedas, solo en los puestos que diga la prueba ---
  if (monedas) {
    hacer({ tipo: 'pasar-de-fase', a: 'monedas' });
    for (const pedida of cajon.ordenDelPuesto(puesto)) {
      const como = monedas[pedida.manera];
      let platillo = cajon.platilloNuevo(pedida, ahora);
      for (let i = 0; i < (como.quitadas ?? 0); i += 1) platillo = cajon.quitar(cajon.poner(platillo, '5c'));
      for (let i = 0; i < (como.fuera ?? 0); i += 1) platillo = cajon.soltarFuera(platillo);
      for (const moneda of cajon.monedasJustas(pedida.cantidad)) platillo = cajon.poner(platillo, moneda);
      ahora += como.seg * 1000;
      const r = cajon.comprobar(platillo, ahora);
      if (!r.bien) throw new Error('El robot no ha juntado bien la cantidad');
      apuntar('monedas', cajon.sucesoDe(r.platillo));
    }
  }

  // --- Los tres enunciados del final y «Terminar» ---
  hacer({ tipo: 'pasar-de-fase' });
  if (sesion.fase !== 'enunciados') throw new Error(`Se esperaba la fase de los enunciados y es «${sesion.fase}»`);
  for (const enunciado of enunciadosDelFinal(puesto)) leer(enunciado);
  hacer({ tipo: 'pasar-de-fase' });
  if (sesion.fase !== 'terminar') throw new Error(`Se esperaba la fase «terminar» y es «${sesion.fase}»`);

  return { sesion, archivo: JSON.parse(reg.textoDelArchivo(sesion.registro)), resumen: reg.resumir(sesion.registro) };
}

/** Diez puestos distintos, para tener una clase entera de robots con todas las medidas. */
export const CLASE_DE_ROBOTS = Object.freeze([
  { puesto: 1, robot: 'medio', puertas: [['decorar', 200], ['album', 60]] },
  { puesto: 2, robot: 'medio', puertas: [['operaciones', 180], ['decorar', 90]], monedas: { clic: { seg: 9, quitadas: 0 }, arrastre: { seg: 14, quitadas: 1, fuera: 2 } }, quietoFinalSeg: 30 },
  { puesto: 3, robot: 'rapido', puertas: [['operaciones', 250]], segPorPalabra: 0.4 },
  { puesto: 4, robot: 'lento', puertas: [['album', 120], ['decorar', 150]], segPorPalabra: 1.2, quietoFinalSeg: 45 },
  { puesto: 5, robot: 'medio', puertas: [['decorar', 280]], monedas: { clic: { seg: 11, quitadas: 1 }, arrastre: { seg: 12, quitadas: 0, fuera: 0 } } },
  { puesto: 6, robot: 'lento', puertas: [['operaciones', 100], ['album', 100]], segPorPalabra: 1.5, fallaEnunciados: ['final-30-magdalenas-del-recreo'], quietoFinalSeg: 25 },
  { puesto: 7, robot: 'rapido', puertas: [['album', 40], ['operaciones', 200]], segPorPalabra: 0.5, monedas: { clic: { seg: 7, quitadas: 0 }, arrastre: { seg: 10, quitadas: 0, fuera: 1 } } },
  { puesto: 8, robot: 'medio', puertas: [['decorar', 150], ['operaciones', 100]], quietoFinalSeg: 60 },
  { puesto: 9, robot: 'miron', puertas: [['album', 250]], segPorPalabra: 0.9 },
  { puesto: 10, robot: 'falla_todo', puertas: [], segPorPalabra: 0.7, quietoFinalSeg: 40 },
]);
