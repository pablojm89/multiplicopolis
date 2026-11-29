// Matemópolis · reglas de la economía y del reloj (capítulo 1), como funciones puras.
//
// - No tocan la pantalla ni leen archivos: reciben «datos» (el contenido de datos/economia.json)
//   y una «partida» (un objeto sencillo que se puede guardar tal cual).
// - No tienen reloj propio: el tiempo se pasa siempre desde fuera, en milisegundos (ponerAlDia)
//   o en segundos ya contados (avanzar). Así el alumno robot juega una jornada en milésimas.
// - Ninguna función cambia la partida que recibe: todas devuelven una partida nueva y, cuando
//   pasa algo que la pantalla debe enseñar, una lista de «eventos».
// - Las reglas en lenguaje llano están en diseno/01-economia-y-reloj.md.
//
// Nombres de los datos y de la partida: en español y con guion bajo, como en los archivos de datos/.

const SEG_POR_MIN = 60;

// ---------------------------------------------------------------------------------------------
// Utilidades pequeñas
// ---------------------------------------------------------------------------------------------

/** Copia una partida (son objetos, listas y valores sencillos). */
export function copiar(partida) {
  return JSON.parse(JSON.stringify(partida));
}

/** Redondea al múltiplo más cercano (5 por defecto); los empates suben: 22,5 → 25. */
export function redondear(valor, multiplo = 5) {
  return Math.floor(valor / multiplo + 0.5) * multiplo;
}

const catalogos = new WeakMap();

/**
 * Lista plana de todo lo que se puede construir en la calle, con su tipo y con la semana
 * del calendario de la clase en que se abre.
 * tipo: 'lugar' | 'mejora' | 'arreglo' | 'solar' | 'nivel'
 */
export function catalogo(datos) {
  if (catalogos.has(datos)) return catalogos.get(datos);
  const semanaDe = {};
  for (const s of datos.calendario.semanas) for (const id of s.abre) semanaDe[id] = s.semana;
  const lista = [];
  for (const l of datos.lugares.lista) {
    lista.push({ ...l, tipo: 'lugar', semana: semanaDe[l.id] ?? 1 });
  }
  for (const m of datos.mejoras.lista) lista.push({ ...m, tipo: 'mejora', semana: semanaDe[m.id] ?? null });
  for (const a of datos.arreglos.lista) lista.push({ ...a, tipo: 'arreglo', semana: semanaDe[a.id] ?? null });
  const s = datos.solar_libre;
  lista.push({ id: s.id, nombre: s.nombre, precio: s.precio, obra_min: s.obra_min, piezas: s.piezas, pide_nivel: s.pide_nivel, tipo: 'solar', semana: semanaDe[s.id] ?? null });
  for (const n of datos.cole.niveles) lista.push({ ...n, tipo: 'nivel', semana: semanaDe[n.id] ?? null });
  const porId = Object.fromEntries(lista.map((o) => [o.id, o]));
  const resultado = { lista, porId };
  catalogos.set(datos, resultado);
  return resultado;
}

/** Devuelve la ficha de una obra del catálogo o lanza un error si el identificador no existe. */
export function obraDelCatalogo(datos, id) {
  const obra = catalogo(datos).porId[id];
  if (!obra) throw new Error(`No existe la obra «${id}» en datos/economia.json`);
  return obra;
}

// ---------------------------------------------------------------------------------------------
// La partida
// ---------------------------------------------------------------------------------------------

/** Partida nueva: 80 ladrillos, la Conserjería encendida y nada más. */
export function crearPartida(datos) {
  return {
    version: 1,
    capitulo: datos.capitulo,
    ladrillos: datos.inicio.ladrillos,
    chispas_farol: 0,
    estrellas: 0,
    hucha: 0,
    fiestas: 0,
    nivel_cole: 1,
    hechas: [...datos.inicio.hechas], // obras terminadas, por orden
    por_inaugurar: [], // terminadas a las que el niño aún no ha cortado la cinta
    obras: [], // en marcha: { id, restante_seg, total_seg, pieza }
    obra_elegida: null, // la obra de la franja: la que recibe las chispas
    primera_tienda: null,
    pieza_del_solar: null,
    adornos: {},
    regalos_de_reme: 0,
    jornadas_jugadas: 0,
    dias_jugados: [], // { fecha, semana } de cada jornada abierta, para los topes
    jornada: null,
    reloj_ms: null, // última lectura del reloj de fuera
    cuenta: { ladrillos_ganados: 0, chispas_ganadas: 0, chispas_a_la_hucha: 0, ladrillos_a_la_hucha: 0 }, // y «ladrillos_sin_sitio» si la hucha llega a su tope
  };
}

function hecha(partida, id) {
  return partida.hechas.includes(id);
}

function enObras(partida, id) {
  return partida.obras.some((o) => o.id === id);
}

/** Arreglos del cole ya terminados. */
export function arreglosHechos(partida, datos) {
  const { porId } = catalogo(datos);
  return partida.hechas.filter((id) => porId[id]?.tipo === 'arreglo').length;
}

/** Número de obras terminadas (lugares abiertos, mejoras, arreglos, solar y niveles del cole). */
export function obrasHechas(partida, datos) {
  const { porId } = catalogo(datos);
  return partida.hechas.filter((id) => porId[id] && !datos.inicio.hechas.includes(id)).length;
}

/** Vecinos en la placa del cole. */
export function poblacion(partida, datos) {
  const { porId } = catalogo(datos);
  let vecinos = 0;
  for (const id of partida.hechas) {
    const tipo = porId[id]?.tipo;
    if (tipo === 'lugar' || tipo === 'solar') vecinos += datos.poblacion.por_lugar_abierto;
    if (tipo === 'arreglo') vecinos += datos.poblacion.por_arreglo;
  }
  return vecinos;
}

// ---------------------------------------------------------------------------------------------
// El calendario de la clase
// ---------------------------------------------------------------------------------------------

function diasEntre(desdeISO, hastaISO) {
  const a = Date.parse(`${desdeISO}T00:00:00Z`);
  const b = Date.parse(`${hastaISO}T00:00:00Z`);
  return Math.round((b - a) / 86400000);
}

/**
 * Semana del calendario de la clase (1, 2, 3…) a partir de la fecha de inicio que pone el
 * maestro o, si no pone ninguna, de la primera jornada de ese ordenador. Fechas 'AAAA-MM-DD'.
 * Una fecha anterior al inicio cuenta como semana 1.
 * «pasosPorSemana» (1 por defecto, datos.calendario.pasos_por_semana) hace que el calendario
 * avance más de un paso por semana para las clases que juegan dos o tres jornadas semanales.
 */
export function semanaDeClase(fechaInicio, hoy, pasosPorSemana = 1) {
  return Math.max(1, Math.floor((diasEntre(fechaInicio, hoy) * pasosPorSemana) / 7) + 1);
}

/** Estrellas que tendría al empezar esa semana quien juega una jornada semanal. */
export function estrellasDeReferencia(datos, semana) {
  const tabla = datos.estrellas.referencia_por_semana;
  if (semana <= tabla.length) return tabla[Math.max(1, semana) - 1];
  return tabla[tabla.length - 1] + (semana - tabla.length) * datos.estrellas.referencia_sube_por_semana;
}

/**
 * ¿Se puede abrir hoy una jornada nueva? Respeta el tope por día y por semana de clase.
 * «ajustes» deja al maestro o a la familia cambiar los topes: { tope_por_dia, tope_por_semana }.
 * Una jornada cortada no es nueva: se retoma y no pasa por aquí.
 */
export function puedeAbrirJornada(partida, datos, hoy, semana, ajustes = {}) {
  if (partida.jornada && partida.jornada.abierta && segundosDeJornadaQueQuedan(partida) > 0) {
    return { ok: false, motivo: 'hay-una-jornada-a-medias' };
  }
  const topeDia = ajustes.tope_por_dia ?? datos.jornada.tope_por_dia;
  const topeSemana = ajustes.tope_por_semana ?? datos.jornada.tope_por_semana;
  const hoyJugadas = partida.dias_jugados.filter((d) => d.fecha === hoy).length;
  if (hoyJugadas >= topeDia) return { ok: false, motivo: 'tope-del-dia' };
  const estaSemana = partida.dias_jugados.filter((d) => d.semana === semana).length;
  if (estaSemana >= topeSemana) return { ok: false, motivo: 'tope-de-la-semana' };
  return { ok: true };
}

// ---------------------------------------------------------------------------------------------
// Qué se puede comprar
// ---------------------------------------------------------------------------------------------

/** Cuadrillas (obras a la vez) que da el nivel del cole. */
export function cuadrillas(partida, datos) {
  return datos.cole.cuadrillas_por_nivel[String(partida.nivel_cole)] ?? 1;
}

export function cuadrillasLibres(partida, datos) {
  return cuadrillas(partida, datos) - partida.obras.length;
}

/** Tope de ladrillos del almacén de Reme. */
export function capacidadDelAlmacen(partida, datos) {
  return datos.almacen.base + datos.almacen.por_arreglo * arreglosHechos(partida, datos);
}

/**
 * Estado de una obra del catálogo para esta partida y esta semana de la clase:
 *   'hecha' | 'en-obras' | 'disponible' | 'cerrada' (con el motivo en «falta»).
 */
export function estadoDeObra(partida, datos, id, semana) {
  const obra = obraDelCatalogo(datos, id);
  if (hecha(partida, id)) return { estado: 'hecha' };
  if (enObras(partida, id)) return { estado: 'en-obras' };
  if (obra.semana === null || obra.semana > semana) return { estado: 'cerrada', falta: 'llave', semana: obra.semana };
  if (obra.tipo === 'mejora' && !hecha(partida, obra.lugar)) return { estado: 'cerrada', falta: 'lugar-abierto', lugar: obra.lugar };
  if (obra.tipo === 'solar' && partida.nivel_cole < obra.pide_nivel) return { estado: 'cerrada', falta: 'nivel', nivel: obra.pide_nivel };
  if (obra.tipo === 'nivel') {
    if (partida.nivel_cole !== obra.nivel - 1) return { estado: 'cerrada', falta: 'nivel-anterior' };
    const faltanEstrellas = Math.max(0, obra.pide_estrellas - partida.estrellas);
    const faltanArreglos = Math.max(0, obra.pide_arreglos - arreglosHechos(partida, datos));
    if (faltanEstrellas || faltanArreglos) {
      return { estado: 'cerrada', falta: 'estrellas-o-arreglos', estrellas: faltanEstrellas, arreglos: faltanArreglos };
    }
  }
  return { estado: 'disponible' };
}

/** Obras que el niño puede empezar esta semana (aún no hechas ni en marcha), con su precio. */
export function obrasDisponibles(partida, datos, semana) {
  return catalogo(datos).lista.filter((o) => estadoDeObra(partida, datos, o.id, semana).estado === 'disponible');
}

/** Obras del capítulo que aún no están hechas ni en marcha, estén abiertas o no. */
export function obrasPendientes(partida, datos) {
  return catalogo(datos).lista.filter((o) => !hecha(partida, o.id) && !enObras(partida, o.id));
}

/** Minutos de obra de una compra (la primera tienda del primer día tarda menos). */
export function minutosDeObra(partida, datos, id) {
  const obra = obraDelCatalogo(datos, id);
  const esTiendaAElegir = datos.inicio.tiendas_a_elegir.includes(id);
  if (esTiendaAElegir && partida.primera_tienda === null) return datos.inicio.obra_primera_tienda_min;
  return obra.obra_min;
}

/** ¿Puede comprarla ahora? Devuelve { ok, motivo, faltan } sin cambiar nada. */
export function puedeComprar(partida, datos, id, semana, opciones = {}) {
  const obra = obraDelCatalogo(datos, id);
  const estado = estadoDeObra(partida, datos, id, semana);
  if (estado.estado !== 'disponible') return { ok: false, motivo: estado.estado, ...estado };
  if (cuadrillasLibres(partida, datos) <= 0) return { ok: false, motivo: 'sin-cuadrilla' };
  const precio = obra.precio - (opciones.presupuesto_barato ? datos.gestion.descuento_presupuesto : 0);
  if (partida.ladrillos < precio) return { ok: false, motivo: 'faltan-ladrillos', faltan: precio - partida.ladrillos };
  return { ok: true, precio };
}

/**
 * Compra una obra: resta los ladrillos y la pone en marcha con una cuadrilla.
 * opciones: { pieza } para el solar (quiosco, petanca o templete);
 *           { presupuesto_barato: true } si acertó la cuenta de los tres presupuestos;
 *           { usar_farol: true } para ponerle de paso las chispas del farol.
 */
export function comprar(partida, datos, id, semana, opciones = {}) {
  const permiso = puedeComprar(partida, datos, id, semana, opciones);
  if (!permiso.ok) return { partida, eventos: [], ok: false, motivo: permiso.motivo, faltan: permiso.faltan };
  let p = copiar(partida);
  const obra = obraDelCatalogo(datos, id);
  const minutos = minutosDeObra(p, datos, id);
  if (obra.tipo === 'solar') {
    if (!obra.piezas.includes(opciones.pieza)) throw new Error('El solar pide elegir una pieza: ' + obra.piezas.join(', '));
    p.pieza_del_solar = opciones.pieza;
  }
  if (datos.inicio.tiendas_a_elegir.includes(id) && p.primera_tienda === null) p.primera_tienda = id;
  p.ladrillos -= permiso.precio;
  const segundos = minutos * SEG_POR_MIN;
  p.obras.push({ id, restante_seg: segundos, total_seg: segundos });
  if (obraDeLaFranja(p) === null) p.obra_elegida = id;
  const eventos = [{ tipo: 'obra-empezada', id, minutos, precio: permiso.precio }];
  if (opciones.usar_farol) {
    const r = usarFarol(p, datos, id);
    p = r.partida;
    eventos.push(...r.eventos);
  }
  return { partida: p, eventos, ok: true };
}

/** Compra un adorno: no usa cuadrilla, no tarda y no cambia nada más. */
export function comprarAdorno(partida, datos, id) {
  const adorno = datos.adornos.lista.find((a) => a.id === id);
  if (!adorno) throw new Error(`No existe el adorno «${id}»`);
  if (partida.ladrillos < adorno.precio) return { partida, eventos: [], ok: false, motivo: 'faltan-ladrillos', faltan: adorno.precio - partida.ladrillos };
  const p = copiar(partida);
  p.ladrillos -= adorno.precio;
  p.adornos[id] = (p.adornos[id] ?? 0) + 1;
  return { partida: p, eventos: [{ tipo: 'adorno-comprado', id }], ok: true };
}

/**
 * La obra de la franja: la que recibe las chispas. Es la que eligió el niño; si esa ya no
 * está en marcha, la primera que lo esté; si no hay ninguna, null.
 */
export function obraDeLaFranja(partida) {
  if (partida.obras.some((o) => o.id === partida.obra_elegida)) return partida.obra_elegida;
  return partida.obras.length ? partida.obras[0].id : null;
}

/** Elige la obra de la franja: la que recibe las chispas cuando hay dos en marcha. */
export function elegirObra(partida, id) {
  if (!enObras(partida, id)) return partida;
  const p = copiar(partida);
  p.obra_elegida = id;
  return p;
}

// ---------------------------------------------------------------------------------------------
// Ladrillos, chispas, farol y hucha
// ---------------------------------------------------------------------------------------------

/** Tope de la hucha de la fiesta: el número más alto del ciclo (9 999). */
export function topeDeLaHucha(datos) {
  return datos.hucha_de_la_fiesta.tope;
}

// Guarda ladrillos en la hucha de la fiesta hasta su tope. Lo que ya no cabe no se apunta en
// ningún contador que vea el niño (ninguno pasa de 9 999); queda en la cuenta interna de la
// partida para que se sepa que ha pasado. Cambia «p». Devuelve lo que ha entrado.
function guardarEnLaHucha(p, datos, ladrillos, eventos) {
  const entra = Math.max(0, Math.min(ladrillos, topeDeLaHucha(datos) - p.hucha));
  p.hucha += entra;
  const sobra = ladrillos - entra;
  if (sobra > 0) {
    p.cuenta.ladrillos_sin_sitio = (p.cuenta.ladrillos_sin_sitio ?? 0) + sobra;
    eventos.push({ tipo: 'hucha-llena', ladrillos: sobra });
  }
  return entra;
}

// Ingresa ladrillos en el almacén; lo que no cabe va a la hucha. Cambia «p» (ya copiada).
function ingresar(p, datos, ladrillos, eventos) {
  if (ladrillos <= 0) return;
  p.cuenta.ladrillos_ganados += ladrillos;
  const hueco = Math.max(0, capacidadDelAlmacen(p, datos) - p.ladrillos);
  const entra = Math.min(hueco, ladrillos);
  p.ladrillos += entra;
  const rebosa = ladrillos - entra;
  if (rebosa > 0) {
    p.cuenta.ladrillos_a_la_hucha += guardarEnLaHucha(p, datos, rebosa, eventos);
    eventos.push({ tipo: 'rebosa-el-almacen', ladrillos: rebosa });
  }
}

// Termina una obra: aplica lo que da y la deja pendiente de inaugurar. Cambia «p».
function terminarObra(p, datos, id, eventos) {
  const obra = obraDelCatalogo(datos, id);
  p.obras = p.obras.filter((o) => o.id !== id);
  p.hechas.push(id);
  p.por_inaugurar.push(id);
  if (obra.tipo === 'nivel') p.nivel_cole = obra.nivel;
  if (p.obra_elegida === id) p.obra_elegida = p.obras.length ? p.obras[0].id : null;
  eventos.push({ tipo: 'obra-terminada', id, clase: obra.tipo });
}

// Quita segundos a una obra y la termina si llega a cero. Devuelve los segundos que han sobrado.
function quitarTiempo(p, datos, id, segundos, eventos) {
  const obra = p.obras.find((o) => o.id === id);
  if (!obra) return segundos;
  const usados = Math.min(obra.restante_seg, segundos);
  obra.restante_seg -= usados;
  if (obra.restante_seg <= 1e-9) terminarObra(p, datos, id, eventos);
  return segundos - usados;
}

/**
 * Da chispas ganadas con aciertos. Van a la obra de la franja; si no hay obra (o sobran porque
 * la obra termina), al farol de Reme; y lo que no cabe en el farol, a la hucha de la fiesta.
 * Con dos obras en marcha, lo que sobra de la elegida no salta sola a la otra: va al farol y
 * el niño decide (es una de las decisiones del juego).
 */
export function darChispas(partida, datos, chispas) {
  if (chispas <= 0) return { partida, eventos: [] };
  const p = copiar(partida);
  const eventos = [];
  p.cuenta.chispas_ganadas += chispas;
  let sobran = chispas;
  const franja = obraDeLaFranja(p);
  if (franja !== null) {
    const seg = quitarTiempo(p, datos, franja, chispas * datos.chispas.minutos_por_chispa * SEG_POR_MIN, eventos);
    sobran = Math.floor(seg / (datos.chispas.minutos_por_chispa * SEG_POR_MIN) + 1e-9);
    if (chispas - sobran > 0) eventos.unshift({ tipo: 'salto-de-la-obra', chispas: chispas - sobran });
  }
  if (sobran > 0) {
    const hueco = datos.farol.capacidad - p.chispas_farol;
    const alFarol = Math.min(hueco, sobran);
    if (alFarol > 0) {
      p.chispas_farol += alFarol;
      eventos.push({ tipo: 'luz-del-farol', chispas: alFarol });
    }
    const rebosan = sobran - alFarol;
    if (rebosan > 0) {
      const ladrillos = rebosan * datos.farol.ladrillos_de_hucha_por_chispa_que_rebosa;
      guardarEnLaHucha(p, datos, ladrillos, eventos);
      p.cuenta.chispas_a_la_hucha += rebosan;
      eventos.push({ tipo: 'rebosa-el-farol', chispas: rebosan, ladrillos });
    }
  }
  return { partida: p, eventos };
}

/** Pone en una obra las chispas guardadas en el farol (todas las que hagan falta, no más). */
export function usarFarol(partida, datos, id) {
  const obra = partida.obras.find((o) => o.id === id);
  if (!obra || partida.chispas_farol <= 0) return { partida, eventos: [] };
  const p = copiar(partida);
  const eventos = [];
  const segPorChispa = datos.chispas.minutos_por_chispa * SEG_POR_MIN;
  const hacenFalta = Math.ceil(obra.restante_seg / segPorChispa - 1e-9);
  const usadas = Math.min(p.chispas_farol, hacenFalta);
  p.chispas_farol -= usadas;
  quitarTiempo(p, datos, id, usadas * segPorChispa, eventos);
  eventos.unshift({ tipo: 'chispas-del-farol', id, chispas: usadas });
  return { partida: p, eventos };
}

/** Chispas que da un acierto a la primera según la tarea y su tamaño. */
export function chispasPorAcierto(datos, tarea, tamano) {
  const c = datos.chispas;
  if (tarea === 'ronda') return c.ronda;
  if (tarea === 'gestion') return c.gestion;
  if (tarea === 'turno') return c.turno[String(tamano ?? datos.turnos.clientes_normal)];
  if (tarea === 'pedido') return c.pedido[String(tamano ?? 3)];
  throw new Error(`Tarea desconocida: ${tarea}`);
}

/** Apunta un acierto a la primera (o una revancha acertada): da sus chispas en el acto. */
export function anotarAcierto(partida, datos, tarea, tamano) {
  return darChispas(partida, datos, chispasPorAcierto(datos, tarea, tamano));
}

// ---------------------------------------------------------------------------------------------
// El reloj: la campana de la jornada y el reloj de las obras
// ---------------------------------------------------------------------------------------------

/** Segundos que le quedan a la campana (0 si no hay jornada abierta). */
export function segundosDeJornadaQueQuedan(partida) {
  const j = partida.jornada;
  if (!j || !j.abierta) return 0;
  return Math.max(0, j.duracion_seg - j.segundos);
}

/**
 * Hace pasar segundos de juego: avanza la campana y todas las obras en marcha.
 * Solo corre dentro de una jornada abierta y nunca más allá del timbre.
 * Devuelve { partida, eventos, segundos_contados }.
 */
export function avanzar(partida, datos, segundos) {
  const quedan = segundosDeJornadaQueQuedan(partida);
  const dt = Math.max(0, Math.min(segundos, quedan));
  if (dt <= 0) return { partida, eventos: [], segundos_contados: 0 };
  const p = copiar(partida);
  const eventos = [];
  p.jornada.segundos += dt;
  for (const obra of [...p.obras]) quitarTiempo(p, datos, obra.id, dt, eventos);
  if (p.jornada.segundos >= p.jornada.duracion_seg - 1e-9) {
    p.jornada.segundos = p.jornada.duracion_seg;
    if (!p.jornada.timbre) {
      p.jornada.timbre = true;
      eventos.push({ tipo: 'timbre' });
    }
  }
  return { partida: p, eventos, segundos_contados: dt };
}

/**
 * Pone la partida al día con el reloj que se le pasa desde fuera (milisegundos, como Date.now()).
 * Es la única puerta por la que entra el tiempo real:
 *   - la primera lectura solo apunta la hora;
 *   - si el reloj va hacia atrás, no cuenta nada y esa hora pasa a ser la referencia;
 *   - si entre dos lecturas hay un hueco mayor que «salto_maximo_seg» (ordenador dormido,
 *     pestaña parada), solo cuenta ese máximo;
 *   - fuera de una jornada abierta el tiempo no cuenta: entre sesiones no pasa nada.
 * La pantalla la llama cada segundo, también mientras hay una cuenta delante (la franja se
 * queda quieta, pero por debajo la obra sigue contando a favor del niño).
 */
export function ponerAlDia(partida, datos, ahoraMs) {
  if (partida.reloj_ms === ahoraMs) return { partida, eventos: [], segundos_contados: 0 };
  if (partida.reloj_ms === null || ahoraMs < partida.reloj_ms) {
    const p = copiar(partida);
    p.reloj_ms = ahoraMs; // primera lectura, o reloj atrasado: se toma como nueva referencia
    return { partida: p, eventos: [], segundos_contados: 0 };
  }
  const hueco = (ahoraMs - partida.reloj_ms) / 1000;
  const contable = Math.min(hueco, datos.jornada.salto_maximo_seg);
  const r = avanzar(partida, datos, contable);
  const p = r.partida === partida ? copiar(partida) : r.partida;
  p.reloj_ms = ahoraMs;
  return { partida: p, eventos: r.eventos, segundos_contados: r.segundos_contados };
}

/** Al cerrar el juego o volver a abrirlo: olvida la última lectura para que el hueco no cuente. */
export function pararElReloj(partida) {
  if (partida.reloj_ms === null) return partida;
  const p = copiar(partida);
  p.reloj_ms = null;
  return p;
}

// ---------------------------------------------------------------------------------------------
// Abrir y cerrar la jornada
// ---------------------------------------------------------------------------------------------

/** Lo que dejan esta noche los vecinos, las tiendas abiertas y las mejoras. */
export function cajaDeLaNoche(partida, datos) {
  const { porId } = catalogo(datos);
  const c = datos.caja_de_la_noche;
  let tiendas = 0;
  let mejoras = 0;
  for (const id of partida.hechas) {
    const obra = porId[id];
    if (!obra) continue;
    if (obra.tipo === 'lugar' && obra.cuenta_en_la_caja_de_la_noche) tiendas += 1;
    if (obra.tipo === 'mejora') mejoras += 1;
  }
  const partes = { vecinos: c.vecinos, tiendas: tiendas * c.por_tienda_abierta, mejoras: mejoras * c.por_mejora };
  return { ...partes, total: partes.vecinos + partes.tiendas + partes.mejoras };
}

/**
 * Abre una jornada nueva. «semana» es la del calendario de la clase; «hoy», la fecha del
 * ordenador ('AAAA-MM-DD', solo para los topes); «minutos», los que haya fijado el maestro.
 * Hace, por este orden: el adelanto de Reme a las obras en marcha (una sola vez, pasen los
 * días que pasen), el regalo de Reme si con eso no se inaugura nada, y deja la caja de la
 * noche lista para que el niño la recoja (no en la primera jornada).
 * Si había una jornada a medias, no abre otra: hay que retomarla con retomarJornada.
 */
export function abrirJornada(partida, datos, { semana, hoy = null, minutos = null } = {}) {
  if (partida.jornada && partida.jornada.abierta && segundosDeJornadaQueQuedan(partida) > 0) {
    return { partida: retomarJornada(partida), eventos: [{ tipo: 'jornada-retomada' }] };
  }
  const p = copiar(partida);
  const eventos = [];
  const esLaPrimera = p.jornadas_jugadas === 0;
  p.jornadas_jugadas += 1;
  if (hoy !== null) p.dias_jugados.push({ fecha: hoy, semana });
  p.reloj_ms = null;
  p.jornada = {
    numero: p.jornadas_jugadas,
    semana,
    duracion_seg: (minutos ?? datos.jornada.minutos) * SEG_POR_MIN,
    segundos: 0,
    abierta: true,
    timbre: false,
    caja_de_la_noche: 0,
    turnos_cobrados: 0,
    pedidos_cobrados: 0,
    lugares_bien_atendidos: [],
    estrellas_hoy: [],
    fiesta_hoy: false,
  };
  if (!esLaPrimera) {
    // El adelanto de Reme: 15 minutos a cada obra que quedó en marcha.
    const adelanto = datos.adelanto_de_la_noche.minutos * SEG_POR_MIN;
    const antes = p.hechas.length;
    for (const obra of [...p.obras]) quitarTiempo(p, datos, obra.id, adelanto, eventos);
    // Si ya hay algo que inaugurar (lo terminado con las chispas de un turno acabado después del
    // timbre, o por el adelanto de esta noche), no hace falta el regalo: la jornada ya empieza con
    // una inauguración (concepto, 2.3).
    if (p.hechas.length === antes && p.por_inaugurar.length === 0) {
      const regalos = datos.adelanto_de_la_noche.regalos_de_reme;
      const regalo = regalos[p.regalos_de_reme % regalos.length];
      p.regalos_de_reme += 1;
      p.adornos[regalo] = (p.adornos[regalo] ?? 0) + 1;
      eventos.push({ tipo: 'regalo-de-reme', id: regalo });
    }
    p.jornada.caja_de_la_noche = cajaDeLaNoche(p, datos).total;
    eventos.push({ tipo: 'caja-de-la-noche', ...cajaDeLaNoche(p, datos) });
  }
  return { partida: p, eventos };
}

/** Recoge la caja de la noche (el niño la suma y pulsa). */
export function recogerCajaDeLaNoche(partida, datos) {
  if (!partida.jornada || partida.jornada.caja_de_la_noche <= 0) return { partida, eventos: [] };
  const p = copiar(partida);
  const eventos = [];
  const ladrillos = p.jornada.caja_de_la_noche;
  p.jornada.caja_de_la_noche = 0;
  ingresar(p, datos, ladrillos, eventos);
  eventos.unshift({ tipo: 'caja-recogida', ladrillos });
  return { partida: p, eventos };
}

/** Quita de la cola una inauguración ya celebrada (el niño ha cortado la cinta). */
export function inaugurar(partida, id) {
  if (!partida.por_inaugurar.includes(id)) return partida;
  const p = copiar(partida);
  p.por_inaugurar = p.por_inaugurar.filter((x) => x !== id);
  return p;
}

/** Retoma una jornada cortada: conserva los minutos no jugados y no cuenta el hueco. */
export function retomarJornada(partida) {
  return pararElReloj(partida);
}

/**
 * Toca el timbre: cierra la jornada (por la campana, por el botón «Tocar el timbre ya» o
 * porque se acabó el tiempo). Lo que quedó en marcha espera a la noche.
 */
export function tocarElTimbre(partida) {
  if (!partida.jornada || !partida.jornada.abierta) return { partida, eventos: [] };
  const p = copiar(partida);
  p.jornada.abierta = false;
  p.jornada.timbre = true;
  p.reloj_ms = null;
  return { partida: p, eventos: [{ tipo: 'jornada-cerrada', numero: p.jornada.numero }] };
}

// ---------------------------------------------------------------------------------------------
// Tamaño de turnos y pedidos
// ---------------------------------------------------------------------------------------------

/**
 * Clientes del turno según el ritmo propio del niño (mediana de segundos por cliente en sus
 * turnos) o la marca del maestro en su ficha.
 */
export function clientesDelTurno(datos, segPorCuenta, marcadoCortoPorElMaestro = false) {
  const t = datos.turnos;
  const corto = marcadoCortoPorElMaestro || (segPorCuenta !== null && segPorCuenta >= t.corto_desde_seg_por_cuenta);
  if (!corto) return t.clientes_normal;
  // Tercer tamaño, apagado por defecto (muy_corto_desde_seg_por_cuenta: null): solo lo usa la
  // variante «turno-de-dos» de la simulación, para medir la palanca que nombra el concepto (2.2).
  const muyCorto = t.muy_corto_desde_seg_por_cuenta ?? null;
  if (muyCorto !== null && segPorCuenta !== null && segPorCuenta >= muyCorto) return t.clientes_muy_corto;
  return t.clientes_corto;
}

/** Problemas del pedido (3, 2 o 1) según el mismo ritmo. */
export function problemasDelPedido(datos, segPorCuenta, marcadoCortoPorElMaestro = false) {
  const pd = datos.pedidos;
  if (marcadoCortoPorElMaestro) return 1;
  if (segPorCuenta === null || segPorCuenta < pd.dos_desde_seg_por_cuenta) return 3;
  if (segPorCuenta < pd.uno_desde_seg_por_cuenta) return 2;
  return 1;
}

// ---------------------------------------------------------------------------------------------
// Estrellas
// ---------------------------------------------------------------------------------------------

// Da una estrella (doble si va por debajo de la referencia del calendario). Cambia «p».
function darEstrella(p, datos, tipo, eventos) {
  const semana = p.jornada ? p.jornada.semana : 1;
  const doble = p.estrellas < estrellasDeReferencia(datos, semana);
  const cuantas = doble ? 2 : 1;
  p.estrellas += cuantas;
  if (p.jornada && datos.estrellas.por_jornada.includes(tipo)) p.jornada.estrellas_hoy.push(tipo);
  eventos.push({ tipo: 'estrella', de: tipo, cuantas, doble });
}

function yaTieneHoy(p, tipo) {
  return Boolean(p.jornada && p.jornada.estrellas_hoy.includes(tipo));
}

/**
 * Estrella de mejora: el hueso de la jornada anterior, acertado a la primera. Una por jornada.
 * Estrella de oro: una por cada destreza que llega a oro (sin tope por jornada).
 */
export function ganarEstrella(partida, datos, tipo) {
  if (tipo !== 'mejora' && tipo !== 'oro') throw new Error('Las estrellas de mostrador y de tablón las dan cobrarTurno y cobrarPedido');
  if (tipo === 'mejora' && yaTieneHoy(partida, 'mejora')) return { partida, eventos: [] };
  const p = copiar(partida);
  const eventos = [];
  darEstrella(p, datos, tipo, eventos);
  return { partida: p, eventos };
}

// ---------------------------------------------------------------------------------------------
// Cobrar un turno y un pedido
// ---------------------------------------------------------------------------------------------

function unidadesDePaga(resultados, parteDelCorregido) {
  let unidades = 0;
  for (const r of resultados) {
    if (r === 'primera') unidades += 1;
    else if (r === 'corregido') unidades += parteDelCorregido;
    else throw new Error(`Resultado desconocido: ${r} (vale 'primera' o 'corregido')`);
  }
  return unidades;
}

/** ¿Tiene ya ese lugar su mejora terminada? */
export function lugarMejorado(partida, datos, lugar) {
  return datos.mejoras.lista.some((m) => m.lugar === lugar && hecha(partida, m.id));
}

/**
 * Caja que deja un turno, sin cambiar nada: sirve para enseñarla antes de cobrar.
 * Puesto provisional, tienda abierta o tienda mejorada (la mejora sube la caja de sus turnos).
 */
export function cajaDelTurno(partida, datos, { lugar, resultados }) {
  const abierto = hecha(partida, lugar);
  const t = datos.turnos;
  let base = abierto ? t.caja_tienda : t.caja_puesto;
  if (abierto && lugarMejorado(partida, datos, lugar)) base = t.caja_tienda_mejorada ?? t.caja_tienda;
  const completa = !partida.jornada || partida.jornada.turnos_cobrados < datos.tope_de_paga.turnos;
  const parte = completa ? 1 : datos.tope_de_paga.parte_despues_del_tope;
  const unidades = unidadesDePaga(resultados, datos.turnos.parte_del_corregido);
  return { ladrillos: redondear((base * unidades * parte) / resultados.length, datos.turnos.redondeo), base, paga_completa: completa };
}

/**
 * Cobra un turno terminado.
 *   lugar: identificador del lugar (abierto → caja de tienda; con llave o en obras → caja de puesto)
 *   resultados: un valor por cliente, 'primera' (a la primera) o 'corregido' (tras ver la consecuencia o con ayuda)
 *   revancha: null si no hubo, 'primera' si salió a la primera, 'fallo' si no
 * Las chispas no se dan aquí: se dan acierto a acierto con anotarAcierto (y la revancha igual).
 */
export function cobrarTurno(partida, datos, { lugar, resultados, revancha = null }) {
  const p = copiar(partida);
  const eventos = [];
  const caja = cajaDelTurno(p, datos, { lugar, resultados });
  ingresar(p, datos, caja.ladrillos, eventos);
  eventos.unshift({ tipo: 'turno-cobrado', lugar, ladrillos: caja.ladrillos, paga_completa: caja.paga_completa });
  const aciertos = resultados.filter((r) => r === 'primera').length + (revancha === 'primera' ? 1 : 0);
  const bienAtendido = aciertos * 2 >= resultados.length;
  if (p.jornada) {
    p.jornada.turnos_cobrados += 1;
    if (bienAtendido && !p.jornada.lugares_bien_atendidos.includes(lugar)) p.jornada.lugares_bien_atendidos.push(lugar);
    const bastantes = p.jornada.lugares_bien_atendidos.length >= datos.estrellas.lugares_distintos_para_mostrador;
    if (bastantes && !yaTieneHoy(p, 'mostrador')) darEstrella(p, datos, 'mostrador', eventos);
  }
  return { partida: p, eventos, ladrillos: caja.ladrillos, bien_atendido: bienAtendido };
}

/** Caja que deja un pedido, sin cambiar nada. */
export function cajaDelPedido(partida, datos, { resultados }) {
  const completa = !partida.jornada || partida.jornada.pedidos_cobrados < datos.tope_de_paga.pedidos;
  const parte = completa ? 1 : datos.tope_de_paga.parte_despues_del_tope;
  const unidades = unidadesDePaga(resultados, datos.pedidos.parte_del_corregido);
  return { ladrillos: redondear((datos.pedidos.caja * unidades * parte) / resultados.length, datos.turnos.redondeo), paga_completa: completa };
}

/**
 * Cobra un pedido del tablón terminado.
 *   resultados: un valor por problema ('primera' o 'corregido'); el pedido tiene 3, 2 o 1
 *   de_fiesta: true si es un pedido de la chocolatada (su caja va entera a la hucha)
 */
export function cobrarPedido(partida, datos, { resultados, de_fiesta = false }) {
  const p = copiar(partida);
  const eventos = [];
  const caja = cajaDelPedido(p, datos, { resultados });
  if (de_fiesta) {
    p.cuenta.ladrillos_a_la_hucha += guardarEnLaHucha(p, datos, caja.ladrillos, eventos);
  } else {
    ingresar(p, datos, caja.ladrillos, eventos);
  }
  eventos.unshift({ tipo: 'pedido-cobrado', ladrillos: caja.ladrillos, a_la_hucha: de_fiesta, paga_completa: caja.paga_completa });
  const aLaPrimera = resultados.filter((r) => r === 'primera').length;
  let resuelto = aLaPrimera * 2 >= resultados.length;
  if (resultados.length === 1 && datos.pedidos.pedido_corto_vale_corregido_para_la_estrella) resuelto = true;
  if (p.jornada) {
    p.jornada.pedidos_cobrados += 1;
    if (resuelto && !yaTieneHoy(p, 'tablon')) darEstrella(p, datos, 'tablon', eventos);
  }
  return { partida: p, eventos, ladrillos: caja.ladrillos, resuelto };
}

/** Paga de la misión «Atiende a 3 clientes» del primer día. */
export function cobrarMisionDeTresClientes(partida, datos) {
  const p = copiar(partida);
  const eventos = [];
  ingresar(p, datos, datos.inicio.mision_tres_clientes_paga, eventos);
  return { partida: p, eventos };
}

// ---------------------------------------------------------------------------------------------
// La fiesta
// ---------------------------------------------------------------------------------------------

/**
 * ¿Se puede celebrar la chocolatada? Pide el cole en nivel 3, la hucha llena y que el
 * calendario de la clase haya llegado a la semana de la fiesta.
 */
export function estadoDeLaFiesta(partida, datos, semana) {
  const h = datos.hucha_de_la_fiesta;
  const visible = partida.nivel_cole >= h.pide_nivel;
  const yaHoy = Boolean(partida.jornada && partida.jornada.fiesta_hoy);
  return {
    visible,
    faltan: Math.max(0, h.meta - partida.hucha),
    ya_hoy: yaHoy,
    se_puede_celebrar: visible && partida.hucha >= h.meta && semana >= h.desde_semana && !yaHoy,
  };
}

/**
 * ¿Los pedidos del tablón de hoy pueden ser «de la fiesta»? Su caja va a la hucha. Llegan por
 * el calendario de la clase (semana 10), tenga el cole el nivel que tenga, mientras la hucha
 * no esté llena.
 */
export function hayPedidosDeFiesta(partida, datos, semana) {
  return semana >= datos.pedidos.pedidos_de_fiesta_desde_semana && partida.hucha < datos.hucha_de_la_fiesta.meta;
}

/**
 * Celebra la chocolatada: gasta la meta de la hucha y deja lo que sobre para la siguiente.
 * Una por jornada como mucho: es el estreno del día, no algo que se repite a cada rato.
 */
export function celebrarLaFiesta(partida, datos, semana) {
  if (!estadoDeLaFiesta(partida, datos, semana).se_puede_celebrar) return { partida, eventos: [], ok: false };
  const p = copiar(partida);
  p.hucha -= datos.hucha_de_la_fiesta.meta;
  p.fiestas += 1;
  if (p.jornada) p.jornada.fiesta_hoy = true;
  return { partida: p, eventos: [{ tipo: 'fiesta', numero: p.fiestas }], ok: true };
}

// ---------------------------------------------------------------------------------------------
// La garantía del apartado 3.1 del concepto, como cuenta
// ---------------------------------------------------------------------------------------------

/**
 * Cuánto adelanta una obra una tarea, comparado con mirar ese mismo rato.
 *   segundos: lo que dura la tarea entera (pensar, corregir y la revancha incluidos)
 *   chispas: las que ha dado
 * Mirando, la obra avanza «segundos»; trabajando, «segundos» más un minuto por chispa.
 * La cota pide que el resultado sea 2 o más.
 */
export function vecesQueAdelanta(datos, segundos, chispas) {
  if (segundos <= 0) return Infinity;
  return (segundos + chispas * datos.chispas.minutos_por_chispa * SEG_POR_MIN) / segundos;
}

/**
 * Chispas que da, de media, un turno entero con su revancha, para un niño que acierta a la
 * primera con probabilidad «acierto». La revancha existe si hay al menos un fallo y se acierta
 * con la misma probabilidad. Devuelve también cuántas cuentas hace de media (clientes + revancha).
 */
export function turnoEsperado(datos, clientes, acierto) {
  const porCliente = chispasPorAcierto(datos, 'turno', clientes);
  const hayRevancha = 1 - acierto ** clientes;
  return {
    chispas: porCliente * acierto * (clientes + hayRevancha),
    cuentas: clientes + hayRevancha,
  };
}
