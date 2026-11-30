// Matemópolis · prototipo de cajas · ¿ofrece el juego algo que hacer ahora mismo?
//
// Lo dice «puede», que viene del hilo de la jornada (sim/jornada.js): aquí no hay ninguna regla.
// Sirve para apuntar cada rato «quieto» diciendo si había algo que hacer delante. En el rato
// final sin cuentas hay menos (una luz del farol o la caja de un cliente cada 22 o 23 segundos,
// por turnos): estar quieto entre una y otra es esperar, no aburrirse, y el piloto no puede
// comparar los dos grupos con los segundos quietos a secas (fila 6 del apartado 10 del plan).
// No toca la pantalla: lo usan el arranque del juego y las pruebas.

/** true si la vista ofrece alguna cosa que el niño puede hacer ahora. */
export function hayAlgoQueHacer(vista) {
  const p = vista?.puede;
  if (!p) return false;
  return Boolean(p.pulsar || p.elegir || p.tarea_guiada || p.responder || p.empezar_fase || p.ronda || p.recoger_caja > 0
    || p.comprar?.length || p.inaugurar?.length || p.cajas_de_tienda?.length || p.turnos?.length || p.gestion?.length || p.farol?.length);
}
