// Matemópolis · el registro: lo que el juego mide solo (diseno/08-tecnica.md, apartado 12, y
// diseno/09-entrega-0-prototipo.md, apartado 5).
//
// Lleva la cuenta de lo que pasa en una sesión del piloto: una línea por suceso, con los
// segundos desde el principio. De ahí salen los números de la pantalla de datos y el archivo
// anónimo que se descarga, uno por ordenador.
//
// SIN NOMBRES Y SIN ALIAS. El registro solo sabe el número de puesto. Cada suceso tiene una
// lista cerrada de campos, cada uno con su tipo: un campo que no esté en la lista se rechaza,
// y los textos tienen que ser identificadores («panaderia», «tablas-del-2-5-y-10»), nunca
// frases. No hay ningún campo donde quepa un nombre.
//
// Son funciones puras. La hora se pasa desde fuera, en milisegundos (reloj.ahoraMs()): aquí
// nadie mira el reloj del ordenador, y por eso un robot rellena un registro en milésimas.
// Ninguna función cambia el registro que recibe: todas devuelven uno nuevo, que es un objeto
// sencillo y se puede guardar tal cual en la memoria del navegador después de cada suceso.
//
// Lo que se queda para siempre (apartado 12.4): indicador(), los segundos con una tarea en
// pantalla (con un tope por cuenta sin tocar nada) y el número de respuestas.
//
// Cómo se usa:
//   let r = crearRegistro({ puesto: 7, fecha: reloj.hoy(), ... }, reloj.ahoraMs());
//   r = cambiarDeFase(r, 'parte-a', reloj.ahoraMs());          al pulsar «Empezar»
//   r = apuntar(r, 'compra', { id: 'panaderia', ... }, reloj.ahoraMs());
//   resumir(r)            los números de la pantalla de datos
//   archivo(r)            lo que se descarga: cabecera, sucesos y resumen
//   nombreDelArchivo(r)   «matemopolis-piloto-P07-2027-01-28-k3x9qd.json»

export const FORMATO = 'matemopolis-piloto';
export const VERSION_DEL_FORMATO = 1;

/** Las fases de la sesión, con los mismos nombres que datos/prototipo.json («sesion.fases»). */
export const FASES = Object.freeze(['entrada', 'parte-a', 'parte-b', 'puertas', 'rato-final', 'monedas', 'enunciados', 'terminar']);

/** Las tres fases en las que se juega con campana. */
const FASES_DE_JUEGO = Object.freeze(['parte-a', 'parte-b', 'rato-final']);
/** La jornada del concepto: las dos partes que suman sus 25 minutos. */
const FASES_DE_LA_JORNADA = Object.freeze(['parte-a', 'parte-b']);

const CLASES_DE_TAREA = Object.freeze(['turno', 'ronda', 'gestion']);
// Las pantallas del rato final en las que estar quieto no es «mirar sin hacer nada»: con una
// cuenta delante se piensa, y en las láminas de entrada y del timbre solo se puede leer o esperar.
// Tampoco en la lámina de la cinta: mirarla despacio es justo lo que se quiere.
const PANTALLAS_QUE_NO_SON_MIRAR = Object.freeze(['tarea', 'entrada-final', 'timbre-final', 'retomar', 'inauguracion', 'inaugurada']);
const VARIANTES = Object.freeze(['con-cuentas', 'sin-cuentas']);

// ---------------------------------------------------------------------------------------------
// Los tipos de campo
// ---------------------------------------------------------------------------------------------

const IDENTIFICADOR = /^[a-z0-9][a-z0-9_.:-]{0,79}$/;
const PROHIBIDOS = /alias|nombre|apellido|alumn|correo|mote/i;

const esEntero = (v) => Number.isInteger(v) && v >= 0;
const tipos = {
  identificador: { vale: (v) => typeof v === 'string' && IDENTIFICADOR.test(v), dice: 'un identificador en minúsculas, sin espacios' },
  entero: { vale: esEntero, dice: 'un número entero, de 0 en adelante' },
  numero: { vale: (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0, dice: 'un número, de 0 en adelante' },
  siNo: { vale: (v) => v === true || v === false, dice: 'true o false' },
  identificadores: { vale: (v) => Array.isArray(v) && v.every((x) => typeof x === 'string' && IDENTIFICADOR.test(x)), dice: 'una lista de identificadores' },
  mensaje: { vale: (v) => typeof v === 'string', dice: 'un texto' },
};
const uno = (...valores) => ({ vale: (v) => valores.includes(v), dice: `uno de: ${valores.join(', ')}` });
const oNada = (tipo) => ({ vale: (v) => v === null || tipo.vale(v), dice: `${tipo.dice}, o null` });
const opcional = (tipo) => ({ ...tipo, opcional: true });

// ---------------------------------------------------------------------------------------------
// La lista cerrada de sucesos y de sus campos
// ---------------------------------------------------------------------------------------------
// Es la tabla del apartado 12.2 de la sección 08, con dos añadidos que hacen falta para sacar
// los números del apartado 5 del plan y que allí no estaban:
//   «fase»    el paso de una fase de la sesión a otra (sin él no se sabe qué es de la parte B);
//   «recoge»  recoger una caja (la de la noche, o la de una tienda en la variante sin cuentas).
// Todos los sucesos llevan además, puestos por el registro: «t» (segundos desde el principio),
// «tipo» y «fase».

const CAMPOS = {
  fase: {
    a: uno(...FASES),
    // true en el «Seguir» de la lámina de entrada de la fase: desde ahí corre su reloj (la
    // campana de la parte B y del rato final, los cinco minutos de las puertas).
    arranca: opcional(tipos.siNo),
  },
  pantalla: {
    pantalla: tipos.identificador,
  },
  compra: {
    id: tipos.identificador, // qué compra
    precio: tipos.entero, // cuánto cuesta
    ladrillos: tipos.entero, // cuántos tenía antes de pagar
    minutos: tipos.numero, // lo que dura esa obra: con eso se sabe cuándo se habría inaugurado mirando
    podia_tambien: tipos.identificadores, // qué más podía pagar en ese momento, sin contar lo comprado
  },
  panel: {
    id: tipos.identificador, // abrió el panel de esa caja y lo cerró sin comprar
    faltaban: oNada(tipos.entero), // ladrillos que le faltaban; null si no era cosa de ladrillos
  },
  obra: {
    id: tipos.identificador,
    momento: uno('empieza', 'termina'),
    minutos: opcional(tipos.numero), // al empezar: lo que dura
    mirando_seg: opcional(tipos.numero), // al terminar: de dónde salió cada segundo adelantado
    pensando_seg: opcional(tipos.numero),
    chispas_seg: opcional(tipos.numero),
  },
  inauguracion: {
    id: tipos.identificador,
  },
  tarea: {
    momento: uno('empieza', 'acaba'),
    // Al empezar:
    clase: opcional(uno(...CLASES_DE_TAREA)),
    lugar: opcional(tipos.identificador),
    llego_por: opcional(uno('bocadillo', 'lo-siguiente', 'panel', 'tecla', 'guiado')), // «tecla»: el número del lugar, que está en su bocadillo y en la lista
    con: opcional(uno('teclado', 'raton')), // con qué se pulsó para empezarla, si la pantalla lo sabe
    // Al acabar:
    cuentas: opcional(tipos.entero),
    aciertos: opcional(tipos.entero), // a la primera
    chispas: opcional(tipos.entero),
    ladrillos: opcional(tipos.entero),
    adelanto_seg: opcional(oNada(tipos.numero)), // segundos de obra que han avanzado mientras duraba (lo pasado más las chispas); null si no había obra
  },
  cuenta: {
    destreza: tipos.identificador,
    escalon: tipos.entero,
    variante: opcional(oNada(tipos.identificador)),
    semilla: opcional(oNada(tipos.entero)),
    forma: tipos.identificador,
    ms_primer_gesto: tipos.entero,
    ms_confirmar: tipos.entero,
    a_la_primera: tipos.siNo,
    corrigio: tipos.siNo,
    pidio_ayuda: tipos.siNo,
    error: oNada(tipos.identificador), // el código del error reconocido
    chispas: tipos.entero,
    precipitada: opcional(tipos.siNo), // errónea en menos de segundo y medio: no cuenta
    revancha: opcional(tipos.siNo),
    fija: opcional(tipos.siNo), // del guion, no de un generador
  },
  farol: {
    guardadas: tipos.entero, // chispas que entran en el farol
    usadas: tipos.entero, // chispas del farol que se gastan
    obra: opcional(oNada(tipos.identificador)), // en qué obra se gastan
  },
  recoge: {
    que: uno('caja-de-la-noche', 'caja-de-tienda'),
    lugar: opcional(oNada(tipos.identificador)),
    ladrillos: tipos.entero,
  },
  timbre: {
    por: uno('campana', 'boton', 'guion'), // «guion» es el timbre corto que cierra la parte A
  },
  // La puerta del maestro «#saltar» (decisión 6 de Pablo, 30-11): lleva a los tres enunciados
  // desde donde se esté. Lo de la fase que se deja queda apuntado tal cual hasta aquí.
  salto: {
    desde: uno(...FASES), // la fase en la que estaba
    quedaban_seg: oNada(tipos.numero), // lo que le quedaba a la campana (o a las puertas); null si la fase no tiene reloj
    con_tarea: tipos.siNo, // si había una tarea a medias: se da por acabada con lo que llevaba
  },
  puerta: {
    puerta: tipos.identificador,
    momento: uno('entra', 'sale'),
    sitio: opcional(tipos.entero), // en qué sitio de la pantalla estaba esa puerta (1, 2 o 3)
  },
  enunciado: {
    id: tipos.identificador,
    palabras: tipos.entero,
    ms_primera_pulsacion: tipos.entero,
    acerto: tipos.siNo,
    eligio: opcional(tipos.identificador),
  },
  monedas: {
    manera: uno('clic', 'arrastre'),
    cantidad: tipos.entero, // la cantidad pedida, en céntimos
    ms: tipos.entero,
    quitadas: tipos.entero,
    fuera: tipos.entero,
    saltada: opcional(tipos.siNo), // se atascó y pulsó «Pasar a la siguiente»: no se llegó a juntar
  },
  quieto: {
    seg: tipos.numero, // más de veinte segundos sin tocar nada
    pantalla: tipos.identificador,
    // Si en ese trozo el juego ofrecía algo que hacer (comprar, recoger, gastar el farol, cortar
    // una cinta, empezar una tarea) DESDE HACÍA VEINTE SEGUNDOS O MÁS: la misma vara para quien
    // juega con cuentas (casi siempre hay algo ofrecido) y para quien juega sin ellas. Sin cuentas
    // casi nunca hay nada: estar quieto entonces es esperar, no aburrirse. Los archivos de antes
    // de este campo no lo traen.
    con_algo_que_hacer: opcional(tipos.siNo),
    // Había algo que hacer, pero llevaba ofrecido menos de veinte segundos: es el rato de
    // reaccionar de quien esperaba una luz del farol y la pulsa enseguida. No es «con algo que hacer».
    recien_ofrecido: opcional(tipos.siNo),
  },
  pestana: {
    oculta: tipos.siNo,
  },
  fallo: {
    mensaje: tipos.mensaje,
  },
};

/** La lista cerrada de sucesos. */
export const TIPOS_DE_SUCESO = Object.freeze(Object.keys(CAMPOS));

/** Los nombres de los campos que admite un tipo de suceso (sin contar t, tipo y fase). */
export function camposDe(tipo) {
  if (!CAMPOS[tipo]) throw new Error(`«${tipo}» no es un suceso de la lista`);
  return Object.keys(CAMPOS[tipo]);
}

// Campos que el registro escribe solo en algunos sucesos y que quien llama no puede mandar.
const PUESTOS_POR_EL_REGISTRO = {
  tarea: ['seg'],
  cuenta: ['clase', 'lugar'],
  puerta: ['orden', 'seg'],
  pestana: ['seg_fuera', 'corte'],
};

function comprobarCampos(tipo, campos) {
  const lista = CAMPOS[tipo];
  if (!lista) throw new Error(`«${tipo}» no es un suceso de la lista: ${TIPOS_DE_SUCESO.join(', ')}`);
  if (!campos || typeof campos !== 'object' || Array.isArray(campos)) throw new Error(`El suceso «${tipo}» pide sus campos en un objeto`);
  for (const nombre of Object.keys(campos)) {
    if (PROHIBIDOS.test(nombre)) throw new Error(`El registro del piloto no lleva alias ni nombres: sobra el campo «${nombre}»`);
    if (!lista[nombre]) throw new Error(`El suceso «${tipo}» no tiene el campo «${nombre}». Tiene: ${Object.keys(lista).join(', ')}`);
  }
  for (const [nombre, tipoDeCampo] of Object.entries(lista)) {
    const valor = campos[nombre];
    if (valor === undefined) {
      if (!tipoDeCampo.opcional) throw new Error(`Al suceso «${tipo}» le falta el campo «${nombre}»`);
      continue;
    }
    if (!tipoDeCampo.vale(valor)) throw new Error(`En el suceso «${tipo}», «${nombre}» tiene que ser ${tipoDeCampo.dice} y es ${JSON.stringify(valor)}`);
  }
}

// ---------------------------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------------------------

const decima = (x) => Math.round(x * 10) / 10;
const centesima = (x) => Math.round(x * 100) / 100;

function mediana(numeros) {
  if (numeros.length === 0) return null;
  const orden = [...numeros].sort((a, b) => a - b);
  const medio = Math.floor(orden.length / 2);
  return orden.length % 2 === 1 ? orden[medio] : (orden[medio - 1] + orden[medio]) / 2;
}

const suma = (numeros) => numeros.reduce((a, b) => a + b, 0);

function comprobarHora(ahoraMs) {
  if (typeof ahoraMs !== 'number' || !Number.isFinite(ahoraMs)) {
    throw new Error(`El registro pide la hora en milisegundos (reloj.ahoraMs()) y ha recibido «${ahoraMs}»`);
  }
}

// ---------------------------------------------------------------------------------------------
// Crear el registro
// ---------------------------------------------------------------------------------------------

const SESION = /^[a-z0-9]{6}$/;

const CABECERA = {
  puesto: { vale: (v) => Number.isInteger(v) && v >= 1 && v <= 99, dice: 'el número de puesto, del 1 al 99' },
  fecha: { vale: (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v), dice: 'una fecha AAAA-MM-DD' },
  version_juego: { vale: (v) => typeof v === 'string' && /^[A-Za-z0-9._-]{1,40}$/.test(v), dice: 'la versión del juego, sin espacios' },
  ventana: { vale: (v) => v && esEntero(v.ancho) && esEntero(v.alto) && Object.keys(v).length === 2, dice: '{ ancho, alto } en píxeles', opcional: true },
  navegador: {
    vale: (v) => v && typeof v.familia === 'string' && /^[A-Za-z0-9 ._-]{1,40}$/.test(v.familia)
      && typeof v.version === 'string' && /^[A-Za-z0-9._-]{1,40}$/.test(v.version) && Object.keys(v).length === 2,
    dice: '{ familia, version }, como «Firefox» y «115.0»',
    opcional: true,
  },
  minutos_de_la_jornada: { vale: (v) => esEntero(v) && v >= 1, dice: 'los minutos que suman las partes A y B', opcional: true },
  variante_rato_final: { vale: (v) => v === null || VARIANTES.includes(v), dice: `${VARIANTES.join(' o ')}, o null si aún no se sabe`, opcional: true },
  // La llave corta del rato final (decisión 4): la obra que se le dio, o null si no le tocó.
  llave_corta: { vale: (v) => v === null || (typeof v === 'string' && IDENTIFICADOR.test(v)), dice: 'el identificador de una obra, o null', opcional: true },
  tope_sin_tocar_seg: { vale: (v) => esEntero(v) && v >= 1, dice: 'los segundos de tope por cuenta sin tocar nada', opcional: true },
  // Seis letras o cifras al azar, sin nada personal: separan dos sesiones que dicen el mismo puesto.
  sesion: { vale: (v) => typeof v === 'string' && SESION.test(v), dice: 'seis letras minúsculas o cifras al azar', opcional: true },
  // La sesión se jugó con los dibujos (prototipo/?dibujos): es una prueba de cómo se ve, no un
  // niño del piloto. Solo se pone cuando es así; sin dibujos la cabecera no lleva el campo.
  dibujos: { vale: (v) => v === true, dice: 'true (o no ponerlo)', opcional: true },
};

/**
 * Registro nuevo. «cabecera» lleva { puesto, fecha, version_juego } y, si se saben,
 * { ventana: { ancho, alto }, navegador: { familia, version }, minutos_de_la_jornada,
 * variante_rato_final, tope_sin_tocar_seg, sesion, dibujos }. Nada más: un campo de más (un alias, un nombre)
 * se rechaza. «ahoraMs» es la hora de fuera en la que empieza la sesión.
 */
export function crearRegistro(cabecera, ahoraMs) {
  comprobarHora(ahoraMs);
  if (!cabecera || typeof cabecera !== 'object') throw new Error('El registro pide una cabecera con el puesto, la fecha y la versión del juego');
  for (const nombre of Object.keys(cabecera)) {
    if (PROHIBIDOS.test(nombre)) throw new Error(`El registro del piloto no lleva alias ni nombres: sobra «${nombre}» en la cabecera`);
    if (!CABECERA[nombre]) throw new Error(`La cabecera del registro no tiene el campo «${nombre}». Tiene: ${Object.keys(CABECERA).join(', ')}`);
  }
  for (const [nombre, campo] of Object.entries(CABECERA)) {
    const valor = cabecera[nombre];
    if (valor === undefined) {
      if (!campo.opcional) throw new Error(`A la cabecera del registro le falta «${nombre}»`);
      continue;
    }
    if (!campo.vale(valor)) throw new Error(`En la cabecera, «${nombre}» tiene que ser ${campo.dice} y es ${JSON.stringify(valor)}`);
  }
  return {
    cabecera: {
      formato: FORMATO,
      version: VERSION_DEL_FORMATO,
      version_juego: cabecera.version_juego,
      puesto: cabecera.puesto,
      fecha: cabecera.fecha,
      sesion: cabecera.sesion ?? null,
      ventana: cabecera.ventana ? { ancho: cabecera.ventana.ancho, alto: cabecera.ventana.alto } : null,
      navegador: cabecera.navegador ? { familia: cabecera.navegador.familia, version: cabecera.navegador.version } : null,
      minutos_de_la_jornada: cabecera.minutos_de_la_jornada ?? null,
      variante_rato_final: cabecera.variante_rato_final ?? null,
      llave_corta: cabecera.llave_corta ?? null,
      tope_sin_tocar_seg: cabecera.tope_sin_tocar_seg ?? 90,
      cortes: 0, // veces que la sesión se cortó y se retomó
      ...(cabecera.dibujos === true ? { dibujos: true } : {}),
    },
    // El primer suceso es la entrada en la primera fase: así el archivo se entiende solo.
    sucesos: [{ t: 0, tipo: 'fase', fase: 'entrada', a: 'entrada' }],
    // Lo que el registro necesita recordar entre un suceso y el siguiente. No sale en el archivo.
    estado: {
      inicio_ms: ahoraMs, // la hora de fuera del principio
      descontado_ms: 0, // lo que no cuenta: pestaña oculta, cortes y relojes atrasados
      ultimo_ms: ahoraMs, // la hora de fuera del último suceso
      ultimo_t_ms: 0, // los milisegundos de sesión del último suceso
      fase: 'entrada',
      oculta_desde_ms: null,
      tarea: null, // la tarea abierta: { t_ms, clase, lugar, llego_por }
      puerta: null, // la puerta en la que está: { puerta, t_ms }
      puertas_abiertas: 0,
    },
  };
}

/** Apunta con qué variante juega el rato final este puesto (se sabe al llegar a él). */
export function ponerVariante(registro, variante) {
  if (!VARIANTES.includes(variante)) throw new Error(`La variante del rato final es ${VARIANTES.join(' o ')}, no «${variante}»`);
  return { ...registro, cabecera: { ...registro.cabecera, variante_rato_final: variante } };
}

/** Apunta que a este puesto le tocó la llave corta del rato final, y de qué obra. */
export function ponerLlaveCorta(registro, obra) {
  if (typeof obra !== 'string' || !IDENTIFICADOR.test(obra)) throw new Error(`La llave corta es el identificador de una obra, no «${obra}»`);
  return { ...registro, cabecera: { ...registro.cabecera, llave_corta: obra } };
}

// ---------------------------------------------------------------------------------------------
// Apuntar sucesos
// ---------------------------------------------------------------------------------------------

// Milisegundos de sesión para una hora de fuera. La sesión nunca va hacia atrás: si el reloj
// del ordenador se atrasa, ese salto se descuenta y el suceso cae en el mismo instante que el anterior.
function ponerEnHora(estado, ahoraMs) {
  let descontado = estado.descontado_ms;
  let tMs = ahoraMs - estado.inicio_ms - descontado;
  if (tMs < estado.ultimo_t_ms) {
    descontado = ahoraMs - estado.inicio_ms - estado.ultimo_t_ms;
    tMs = estado.ultimo_t_ms;
  }
  return { tMs, descontado };
}

function anadir(registro, estado, suceso) {
  return { cabecera: registro.cabecera, sucesos: [...registro.sucesos, suceso], estado };
}

/**
 * Apunta un suceso y devuelve el registro nuevo.
 *   tipo: uno de TIPOS_DE_SUCESO
 *   campos: los de ese tipo (camposDe(tipo)); se rechaza lo que sobre, lo que falte y lo que no sea de su tipo
 *   ahoraMs: la hora de fuera, en milisegundos
 * El registro pone por su cuenta: «t» (segundos de sesión, con una décima), «fase», la
 * duración de una tarea al acabar («seg»), la clase y el lugar de la tarea en cada cuenta, y
 * el orden y los segundos de cada puerta.
 */
export function apuntar(registro, tipo, campos, ahoraMs) {
  comprobarHora(ahoraMs);
  comprobarCampos(tipo, campos);
  let r = registro;

  // Entrar en una puerta estando en otra, o cambiar de fase dentro de una, es salir de ella.
  const cierraLaPuerta = r.estado.puerta && ((tipo === 'puerta' && campos.momento === 'entra') || (tipo === 'fase' && campos.arranca !== true));
  if (cierraLaPuerta) r = apuntar(r, 'puerta', { puerta: r.estado.puerta.puerta, momento: 'sale' }, ahoraMs);

  const { tMs, descontado } = ponerEnHora(r.estado, ahoraMs);
  const estado = { ...r.estado, descontado_ms: descontado, ultimo_ms: ahoraMs, ultimo_t_ms: tMs };
  const suceso = { t: decima(tMs / 1000), tipo, fase: estado.fase, ...campos };

  if (tipo === 'fase') {
    estado.fase = campos.a;
    suceso.fase = campos.a; // el suceso ya es de la fase a la que se entra
  } else if (tipo === 'tarea') {
    if (campos.momento === 'empieza') {
      if (estado.tarea) throw new Error('Se ha empezado una tarea sin acabar la anterior');
      for (const nombre of ['clase', 'lugar', 'llego_por']) {
        if (campos[nombre] === undefined) throw new Error(`Al empezar una tarea hace falta «${nombre}»`);
      }
      estado.tarea = { t_ms: tMs, clase: campos.clase, lugar: campos.lugar, llego_por: campos.llego_por, con: campos.con ?? null };
    } else {
      if (!estado.tarea) throw new Error('Se ha acabado una tarea que no había empezado');
      for (const nombre of ['cuentas', 'aciertos', 'chispas', 'ladrillos']) {
        if (campos[nombre] === undefined) throw new Error(`Al acabar una tarea hace falta «${nombre}»`);
      }
      suceso.clase = estado.tarea.clase;
      suceso.lugar = estado.tarea.lugar;
      suceso.llego_por = estado.tarea.llego_por;
      if (estado.tarea.con) suceso.con = estado.tarea.con;
      suceso.seg = decima((tMs - estado.tarea.t_ms) / 1000);
      estado.tarea = null;
    }
  } else if (tipo === 'cuenta') {
    if (!estado.tarea) throw new Error('Se ha apuntado una cuenta fuera de una tarea');
    suceso.clase = estado.tarea.clase;
    suceso.lugar = estado.tarea.lugar;
  } else if (tipo === 'puerta') {
    if (campos.momento === 'entra') {
      estado.puertas_abiertas += 1;
      suceso.orden = estado.puertas_abiertas;
      estado.puerta = { puerta: campos.puerta, t_ms: tMs };
    } else {
      if (!estado.puerta || estado.puerta.puerta !== campos.puerta) throw new Error(`Se ha salido de la puerta «${campos.puerta}» sin haber entrado`);
      suceso.seg = decima((tMs - estado.puerta.t_ms) / 1000);
      estado.puerta = null;
    }
  } else if (tipo === 'pestana') {
    if (campos.oculta) {
      if (estado.oculta_desde_ms === null) estado.oculta_desde_ms = ahoraMs;
    } else if (estado.oculta_desde_ms !== null) {
      // Lo que ha estado oculta no cuenta: el suceso de la vuelta cae en el instante en que se ocultó.
      const fuera = Math.max(0, ahoraMs - estado.oculta_desde_ms);
      estado.descontado_ms += fuera;
      estado.ultimo_t_ms = Math.max(r.estado.ultimo_t_ms, tMs - fuera);
      suceso.t = decima(estado.ultimo_t_ms / 1000);
      suceso.seg_fuera = decima(fuera / 1000);
      estado.oculta_desde_ms = null;
    }
  } else if (tipo === 'fallo') {
    suceso.mensaje = campos.mensaje.replace(/\s+/g, ' ').trim().slice(0, 200);
  }
  return anadir(r, estado, suceso);
}

/**
 * Lo mismo que apuntar(), pero no se rompe nunca: si el suceso viene mal, apunta un «fallo»
 * con el motivo y la sesión sigue. Es la que usa la pantalla; las pruebas y los robots usan
 * apuntar(), para enterarse.
 */
export function apuntarConRed(registro, tipo, campos, ahoraMs) {
  try {
    return apuntar(registro, tipo, campos, ahoraMs);
  } catch (error) {
    try {
      return apuntar(registro, 'fallo', { mensaje: `registro: ${error.message}` }, ahoraMs);
    } catch {
      return registro;
    }
  }
}

/**
 * Entra en una fase de la sesión. La «parte-a» se apunta al pulsar «Empezar», no antes.
 * Con { arranca: true } no se entra en otra fase: se apunta que el reloj de la fase en la que
 * ya se está empieza a correr ahora (el «Seguir» de su lámina de entrada). Los minutos de esa
 * fase se cuentan desde ahí.
 */
export function cambiarDeFase(registro, fase, ahoraMs, { arranca = false } = {}) {
  if (arranca && registro.estado.fase !== fase) throw new Error(`No se puede arrancar el reloj de «${fase}» estando en «${registro.estado.fase}»`);
  return apuntar(registro, 'fase', arranca ? { a: fase, arranca: true } : { a: fase }, ahoraMs);
}

/**
 * Retoma un registro guardado después de un corte (el navegador se cerró, el ordenador se
 * reinició). El hueco no cuenta: el siguiente suceso cae justo después del último que había.
 * Suma uno a «cortes» en la cabecera y lo deja apuntado como una pestaña que vuelve.
 * Si el corte pilló una tarea a medias, la tarea sigue abierta: el hilo de la jornada la retoma
 * con la misma cuenta delante, y sus segundos no cuentan el hueco. Si pilló una puerta abierta,
 * la puerta se cierra aquí con los segundos que llevaba (hasta el último suceso): quien vuelve
 * elige otra vez.
 */
export function retomar(registro, ahoraMs) {
  comprobarHora(ahoraMs);
  const e = registro.estado;
  const fuera = Math.max(0, ahoraMs - e.ultimo_ms);
  const estado = {
    ...e,
    descontado_ms: ahoraMs - e.inicio_ms - e.ultimo_t_ms,
    ultimo_ms: ahoraMs,
    oculta_desde_ms: null,
    puerta: null,
  };
  const t = decima(e.ultimo_t_ms / 1000);
  const sucesos = [...registro.sucesos];
  if (e.puerta) sucesos.push({ t, tipo: 'puerta', fase: e.fase, puerta: e.puerta.puerta, momento: 'sale', seg: decima(Math.max(0, e.ultimo_t_ms - e.puerta.t_ms) / 1000) });
  sucesos.push({ t, tipo: 'pestana', fase: e.fase, oculta: false, corte: true, seg_fuera: decima(fuera / 1000) });
  return {
    cabecera: { ...registro.cabecera, cortes: registro.cabecera.cortes + 1 },
    sucesos,
    estado,
  };
}

// ---------------------------------------------------------------------------------------------
// Los números (apartado 5 del plan)
// ---------------------------------------------------------------------------------------------

// Cuándo empieza y cuándo acaba cada fase, en segundos de sesión. Una fase de juego acaba con
// su timbre; las demás, al entrar en la siguiente. Si la sesión se quedó a medias, la última
// llega hasta el último suceso.
function tramosDeLasFases(sucesos) {
  const tramos = {};
  const ultimo = sucesos.length ? sucesos[sucesos.length - 1].t : 0;
  let abierta = null;
  for (const s of sucesos) {
    if (s.tipo === 'fase' && s.arranca === true) {
      // El «Seguir» de la lámina de entrada: el reloj de la fase empieza aquí, no al entrar.
      if (tramos[s.a] && abierta === s.a && !tramos[s.a].arrancada) { tramos[s.a].inicio = s.t; tramos[s.a].arrancada = true; }
    } else if (s.tipo === 'fase') {
      if (abierta && tramos[abierta].fin === null) tramos[abierta].fin = s.t;
      // Si se vuelve a entrar en una fase (no debería), se queda con la primera entrada.
      if (!tramos[s.a]) tramos[s.a] = { inicio: s.t, fin: null };
      abierta = s.a;
    } else if (s.tipo === 'timbre' && abierta === s.fase && FASES_DE_JUEGO.includes(s.fase) && tramos[s.fase].fin === null) {
      tramos[s.fase].fin = s.t;
    }
  }
  for (const tramo of Object.values(tramos)) {
    if (tramo.fin === null) tramo.fin = ultimo;
    tramo.seg = decima(Math.max(0, tramo.fin - tramo.inicio));
  }
  return tramos;
}

// Las tareas, cada una con sus cuentas, sus segundos y los que cuentan como «con tarea».
function tareasDe(sucesos, topeSinTocar) {
  const tareas = [];
  let abierta = null;
  for (const s of sucesos) {
    if (s.tipo === 'tarea' && s.momento === 'empieza') {
      abierta = { fase: s.fase, t: s.t, clase: s.clase, lugar: s.lugar, llego_por: s.llego_por, con: s.con ?? null, cuentas: [], acabada: false, seg: 0, hasta: s.t, obra_termina_en: null };
      tareas.push(abierta);
    } else if (s.tipo === 'cuenta' && abierta) {
      abierta.cuentas.push(s);
      abierta.hasta = s.t;
    } else if (s.tipo === 'obra' && s.momento === 'termina' && abierta) {
      // La obra en marcha termina con la tarea abierta: desde aquí la tarea ya no adelanta nada.
      if (abierta.obra_termina_en === null) abierta.obra_termina_en = s.t;
    } else if (s.tipo === 'tarea' && s.momento === 'acaba' && abierta) {
      abierta.acabada = true;
      abierta.seg = s.seg;
      abierta.chispas = s.chispas;
      abierta.ladrillos = s.ladrillos;
      abierta.aciertos = s.aciertos;
      abierta.adelanto_seg = s.adelanto_seg ?? null;
      abierta = null;
    }
  }
  for (const t of tareas) {
    // Una tarea que se quedó abierta (la sesión se cortó) cuenta hasta su última cuenta.
    if (!t.acabada) t.seg = decima(t.hasta - t.t);
    // El tope: lo que pase de «topeSinTocar» segundos sin tocar nada delante de una cuenta no cuenta.
    const sobra = suma(t.cuentas.map((c) => Math.max(0, c.ms_primer_gesto / 1000 - topeSinTocar)));
    t.seg_con_tarea = decima(Math.max(0, t.seg - sobra));
  }
  return tareas;
}

const cuentaQueCuenta = (c) => c.precipitada !== true;

function numerosDeLasCuentas(cuentas, tareas) {
  const validas = cuentas.filter(cuentaQueCuenta);
  const segundosDeTarea = suma(tareas.filter((t) => t.acabada).map((t) => t.seg));
  const cuentasDeTareasAcabadas = suma(tareas.filter((t) => t.acabada).map((t) => t.cuentas.filter(cuentaQueCuenta).length));
  const med = mediana(validas.map((c) => c.ms_confirmar / 1000));
  return {
    respuestas: validas.length,
    a_la_primera: validas.filter((c) => c.a_la_primera).length,
    corregidas: validas.filter((c) => c.corrigio).length,
    con_ayuda: validas.filter((c) => c.pidio_ayuda).length,
    precipitadas: cuentas.length - validas.length,
    // Hasta confirmar la primera respuesta: lo que tarda en pensar y contestar.
    mediana_seg: med === null ? null : decima(med),
    // Con todo incluido (leer, pensar, corregir, ver lo que pasa): es el número que piden las simulaciones.
    seg_con_todo_por_cuenta: cuentasDeTareasAcabadas ? decima(segundosDeTarea / cuentasDeTareasAcabadas) : null,
  };
}

/**
 * El indicador que se queda para siempre (apartado 12.4 de la sección 08): segundos con una
 * tarea en pantalla en la jornada (partes A y B), con el tope por cuenta sin tocar nada, y
 * número de respuestas.
 */
export function indicador(registro) {
  const tareas = tareasDe(registro.sucesos, registro.cabecera.tope_sin_tocar_seg).filter((t) => FASES_DE_LA_JORNADA.includes(t.fase));
  return {
    seg_con_tarea: decima(suma(tareas.map((t) => t.seg_con_tarea))),
    respuestas: suma(tareas.map((t) => t.cuentas.filter(cuentaQueCuenta).length)),
  };
}

/**
 * Los números de la pantalla de datos, ya calculados (apartado 5 del plan). Cada bloque dice
 * para qué pregunta del apartado 10 sirve. Los segundos van con una décima y los minutos con
 * dos decimales. Lo que no se puede calcular (no hubo cuentas, no se llegó a esa fase) vale null.
 */
export function resumir(registro) {
  const { cabecera, sucesos } = registro;
  const tramos = tramosDeLasFases(sucesos);
  const tareas = tareasDe(sucesos, cabecera.tope_sin_tocar_seg);
  const inicioDe = (fase) => tramos[fase]?.inicio ?? null;
  // Lo que pasa en la lámina de entrada de una fase (recoger la caja de la noche) cae en su minuto 0.
  const minutoEn = (s) => (inicioDe(s.fase) === null ? null : centesima(Math.max(0, s.t - inicioDe(s.fase)) / 60));
  const deLaJornada = (x) => FASES_DE_LA_JORNADA.includes(x.fase);
  const delTipo = (tipo) => sucesos.filter((s) => s.tipo === tipo);

  // --- Pregunta 1: respuestas, a la primera y segundos por cuenta (turno y ronda aparte) ---
  const cuentas = delTipo('cuenta');
  const respuestas = {
    ...numerosDeLasCuentas(cuentas.filter(deLaJornada), tareas.filter(deLaJornada)),
    por_clase: {},
    por_fase: {},
  };
  for (const clase of CLASES_DE_TAREA) {
    respuestas.por_clase[clase] = numerosDeLasCuentas(cuentas.filter((c) => deLaJornada(c) && c.clase === clase), tareas.filter((t) => deLaJornada(t) && t.clase === clase));
  }
  for (const fase of FASES_DE_JUEGO) {
    const deEsaFase = cuentas.filter((c) => c.fase === fase).filter(cuentaQueCuenta);
    respuestas.por_fase[fase] = { respuestas: deEsaFase.length, a_la_primera: deEsaFase.filter((c) => c.a_la_primera).length };
  }

  // --- Pregunta 1 y el indicador del 60 %: tiempo con tarea y su parte del total ---
  const conTareaEn = (fases) => {
    const seg = decima(suma(tareas.filter((t) => fases.includes(t.fase)).map((t) => t.seg_con_tarea)));
    const total = decima(suma(fases.map((f) => tramos[f]?.seg ?? 0)));
    return { seg, min: centesima(seg / 60), total_seg: total, parte: total > 0 ? centesima(seg / total) : null };
  };
  const tiempo_con_tarea = { ...conTareaEn(FASES_DE_LA_JORNADA), por_fase: {} };
  for (const fase of FASES_DE_JUEGO) tiempo_con_tarea.por_fase[fase] = conTareaEn([fase]);

  // --- Pregunta 2: de cada obra, minuto de compra, de inauguración y el de «mirando» ---
  const obras = delTipo('compra').map((compra) => {
    const termina = sucesos.find((s) => s.tipo === 'obra' && s.momento === 'termina' && s.id === compra.id && s.t >= compra.t);
    const inaugura = sucesos.find((s) => s.tipo === 'inauguracion' && s.id === compra.id && s.t >= compra.t);
    const minCompra = minutoEn(compra);
    const minMirando = minCompra === null ? null : centesima(minCompra + compra.minutos);
    const mismaFase = inaugura && inaugura.fase === compra.fase;
    return {
      id: compra.id,
      fase: compra.fase,
      // Las tareas acabadas en esa fase después de comprarla: lo que se ha echado una mano con ella en marcha o ya hecha.
      tareas_despues: sucesos.filter((s) => s.tipo === 'tarea' && s.momento === 'acaba' && s.fase === compra.fase && s.t >= compra.t).length,
      min_compra: minCompra,
      min_mirando: minMirando, // cuándo se habría inaugurado sin echar una mano: compra más duración
      min_terminada: termina && termina.fase === compra.fase ? minutoEn(termina) : null,
      min_inauguracion: mismaFase ? minutoEn(inaugura) : null,
      // Si se inauguró en una fase posterior (la obra quedó en marcha), se dice en cuál.
      inaugurada_en: inaugura ? inaugura.fase : null,
      min_adelantados: mismaFase && minMirando !== null ? centesima(minMirando - minutoEn(inaugura)) : null,
      de_donde: termina ? { mirando_seg: termina.mirando_seg ?? null, pensando_seg: termina.pensando_seg ?? null, chispas_seg: termina.chispas_seg ?? null } : null,
    };
  });

  // --- Pregunta 2: minutos de obra adelantados por cada minuto de tarea ---
  // Solo cuentan las tareas hechas con una obra en marcha, que son las que traen «adelanto_seg».
  // El número que se compara con la raya es el de la parte B y de las tareas empezadas por su
  // cuenta: las guiadas del primer día no dicen nada de la regla de las chispas (la primera
  // cuenta ve terminar su tienda de dos minutos a mitad). Y de cada tarea solo cuentan los
  // segundos con la obra en marcha: si la obra termina dentro de la tarea, el resto de la tarea
  // ya no puede adelantar nada y no entra en el divisor.
  const segConObra = (t) => (t.obra_termina_en === null ? t.seg : decima(Math.max(0, Math.min(t.seg, t.obra_termina_en - t.t))));
  const numerosDelAdelanto = (lista) => {
    const conObra = lista.filter((t) => t.acabada && t.adelanto_seg !== null && t.adelanto_seg !== undefined);
    const segDeTarea = decima(suma(conObra.map(segConObra)));
    const segDeObra = decima(suma(conObra.map((t) => t.adelanto_seg)));
    return {
      tareas_con_obra: conObra.length,
      seg_de_tarea: segDeTarea,
      seg_de_obra: segDeObra,
      min_de_obra_por_min_de_tarea: segDeTarea > 0 ? centesima(segDeObra / segDeTarea) : null,
    };
  };
  const adelanto = {
    ...numerosDelAdelanto(tareas.filter((t) => t.fase === 'parte-b' && t.llego_por !== 'guiado')),
    // Con todo (partes A y B, guiadas incluidas): solo para mirar, no para la raya.
    de_la_jornada: numerosDelAdelanto(tareas.filter(deLaJornada)),
  };

  // --- Pregunta 3: tareas empezadas por su cuenta en la parte B ---
  const tareasDeB = tareas.filter((t) => t.fase === 'parte-b');
  const porSuCuenta = tareasDeB.filter((t) => t.llego_por !== 'guiado');
  const tareas_en_b = {
    empezadas: tareasDeB.length,
    por_su_cuenta: porSuCuenta.length,
    por_clase: Object.fromEntries(CLASES_DE_TAREA.map((clase) => [clase, porSuCuenta.filter((t) => t.clase === clase).length])),
    llego_por: Object.fromEntries(['bocadillo', 'lo-siguiente', 'panel', 'tecla'].map((via) => [via, porSuCuenta.filter((t) => t.llego_por === via).length])),
    // Con qué las empezó (solo las que lo traen apuntado): para saber quién juega con el teclado.
    con: Object.fromEntries(['teclado', 'raton'].map((con) => [con, porSuCuenta.filter((t) => t.con === con).length])),
    // Las que fue a buscar: un bocadillo, el panel de una caja o la tecla del lugar (el 1, el 2
    // o el 3, que cada bocadillo lleva pintado: con teclado no hay otra forma natural de pulsar
    // un bocadillo). Las que empezó pulsando una línea de «Lo siguiente» van aparte: esa lista
    // se las propone, y «sin que nadie se lo diga» no las puede contar.
    sin_que_se_lo_propongan: porSuCuenta.filter((t) => ['bocadillo', 'panel', 'tecla'].includes(t.llego_por)).length,
    // Lo que juzga la fila 3 (apartado 10 del plan: «empiezan por su cuenta al menos una tarea»):
    // los turnos y las rondas empezados en la parte B, vengan de donde vengan. La misma línea de
    // «Lo siguiente» se pulsa con el ratón o con su tecla, y el veredicto no puede depender del
    // aparato. La cuenta de gestión («Lo calculo yo») no es atender un turno: no entra.
    turnos_y_rondas: porSuCuenta.filter((t) => t.clase !== 'gestion').length,
    primera_en_el_min: porSuCuenta.length ? minutoEn(porSuCuenta[0]) : null,
  };

  // --- Pregunta 4: puerta elegida tras el timbre y segundos en cada una ---
  const entradas = sucesos.filter((s) => s.tipo === 'puerta' && s.momento === 'entra');
  const segEnPuertas = {};
  for (const s of sucesos.filter((x) => x.tipo === 'puerta' && x.momento === 'sale')) segEnPuertas[s.puerta] = decima((segEnPuertas[s.puerta] ?? 0) + s.seg);
  // Si la sesión se quedó dentro de una puerta, cuenta hasta el último suceso.
  if (registro.estado.puerta && sucesos.length) {
    const p = registro.estado.puerta;
    segEnPuertas[p.puerta] = decima((segEnPuertas[p.puerta] ?? 0) + sucesos[sucesos.length - 1].t - p.t_ms / 1000);
  }
  const puertas = {
    primera: entradas.length ? entradas[0].puerta : null,
    sitio_de_la_primera: entradas.length ? entradas[0].sitio ?? null : null,
    orden: entradas.map((s) => s.puerta),
    seg: segEnPuertas,
  };

  // --- Pregunta 5: segundos hasta la primera pulsación en cada enunciado ---
  const unEnunciado = (s) => ({ id: s.id, palabras: s.palabras, seg: decima(s.ms_primera_pulsacion / 1000), acerto: s.acerto });
  const delFinal = delTipo('enunciado').filter((s) => s.fase === 'enunciados').map(unEnunciado);
  const enunciados = {
    del_final: delFinal,
    mas_lento_seg: delFinal.length ? Math.max(...delFinal.map((e) => e.seg)) : null,
    de_la_puerta: delTipo('enunciado').filter((s) => s.fase === 'puertas').map(unEnunciado),
  };

  // --- Pregunta 6: compras hechas con dos o más obras posibles ---
  const comprasEn = (fase) => {
    const lista = delTipo('compra').filter((s) => s.fase === fase);
    return { compras: lista.length, con_dos_o_mas: lista.filter((s) => s.podia_tambien.length >= 1).length };
  };
  const decisiones = { ...comprasEn('parte-b'), por_fase: Object.fromEntries(FASES_DE_JUEGO.map((f) => [f, comprasEn(f)])) };

  // --- Pregunta 6: en el rato final, acciones por minuto y segundos sin tocar nada ---
  // Una acción es algo que el niño hace y cambia la partida: comprar, inaugurar, empezar una
  // tarea, responder una cuenta, recoger una caja o gastar chispas del farol. Abrir y cerrar
  // paneles no cuenta: quien espera toqueteando cajas no está haciendo más.
  const esAccion = (s) => ['compra', 'inauguracion', 'cuenta', 'recoge'].includes(s.tipo)
    || (s.tipo === 'tarea' && s.momento === 'empieza') || (s.tipo === 'farol' && s.usadas > 0);
  const delFinalDeJuego = sucesos.filter((s) => s.fase === 'rato-final');
  const minutosDelFinal = (tramos['rato-final']?.seg ?? 0) / 60;
  const acciones = delFinalDeJuego.filter(esAccion).length;
  const quietos = delFinalDeJuego.filter((s) => s.tipo === 'quieto');
  const quietosMirando = quietos.filter((s) => !PANTALLAS_QUE_NO_SON_MIRAR.includes(s.pantalla));
  // «con_algo_que_hacer» solo lo traen los archivos nuevos: si falta en algún trozo, no se sabe.
  const seSabeSiHabiaAlgo = quietosMirando.every((s) => s.con_algo_que_hacer === true || s.con_algo_que_hacer === false);
  const rato_final = {
    variante: cabecera.variante_rato_final,
    min: centesima(minutosDelFinal),
    acciones,
    acciones_por_min: minutosDelFinal > 0 ? centesima(acciones / minutosDelFinal) : null,
    seg_sin_tocar: decima(suma(quietos.map((s) => s.seg))),
    // Pensar una cuenta más de veinte segundos también se apunta como «quieto», y no es
    // aburrirse: para comparar los dos grupos vale lo quieto FUERA de una tarea, y sin las
    // láminas en las que solo se puede esperar o leer (la entrada al rato y su timbre).
    seg_sin_tocar_fuera_de_tarea: decima(suma(quietosMirando.map((s) => s.seg))),
    // De eso, lo que pasó con algo que hacer delante desde hacía veinte segundos o más (una
    // compra posible, una caja, una luz del farol, una cinta, una tarea): es lo único que se
    // puede comparar entre los dos grupos. Sin
    // cuentas casi nunca hay nada que hacer, y estar quieto entonces es esperar. null si el
    // archivo es de antes de apuntarlo.
    seg_quieto_con_algo_que_hacer: seSabeSiHabiaAlgo ? decima(suma(quietosMirando.filter((s) => s.con_algo_que_hacer === true).map((s) => s.seg))) : null,
    seg_quieto_sin_nada_que_hacer: seSabeSiHabiaAlgo ? decima(suma(quietosMirando.filter((s) => s.con_algo_que_hacer === false && s.recien_ofrecido !== true).map((s) => s.seg))) : null,
    // Lo que tardó en tocar algo que acababa de salir tras una espera (menos de veinte segundos
    // ofrecido): es reaccionar, no aburrirse. Va aparte para que los tres trozos sumen lo quieto.
    seg_quieto_recien_ofrecido: seSabeSiHabiaAlgo ? decima(suma(quietosMirando.filter((s) => s.recien_ofrecido === true).map((s) => s.seg))) : null,
    seg_sin_tocar_con_cuenta: decima(suma(quietos.filter((s) => s.pantalla === 'tarea').map((s) => s.seg))),
    inauguraciones: delFinalDeJuego.filter((s) => s.tipo === 'inauguracion').length,
    // La llave corta (decisión 4): la obra que se le dio, si la compró y si cortó su cinta.
    llave_corta: cabecera.llave_corta ?? null,
    llave_corta_comprada: Boolean(cabecera.llave_corta) && delFinalDeJuego.some((s) => s.tipo === 'compra' && s.id === cabecera.llave_corta),
    llave_corta_inaugurada: Boolean(cabecera.llave_corta) && delFinalDeJuego.some((s) => s.tipo === 'inauguracion' && s.id === cabecera.llave_corta),
  };

  // --- Pregunta 7: monedas, con clic y con arrastre ---
  const monedas = {};
  for (const manera of ['clic', 'arrastre']) {
    const todas = delTipo('monedas').filter((s) => s.manera === manera);
    const lista = todas.filter((s) => s.saltada !== true); // las que se llegaron a juntar
    const med = mediana(lista.map((s) => s.ms / 1000));
    monedas[manera] = {
      veces: lista.length,
      saltadas: todas.length - lista.length,
      seg: decima(suma(lista.map((s) => s.ms / 1000))),
      seg_por_cantidad: lista.length ? decima(suma(lista.map((s) => s.ms / 1000)) / lista.length) : null,
      // La primera cantidad de cada manera carga con leer las instrucciones: la segunda, aparte.
      seg_de_la_segunda: lista.length >= 2 ? decima(lista[1].ms / 1000) : null,
      mediana_seg: med === null ? null : decima(med),
      quitadas: suma(lista.map((s) => s.quitadas)),
      fuera: suma(lista.map((s) => s.fuera)),
      correcciones: suma(lista.map((s) => s.quitadas + s.fuera)),
    };
  }

  // --- Los objetivos del apartado 2.4 del concepto: primer acierto y primera inauguración de la parte A ---
  const segDesdeA = (s) => (s && inicioDe('parte-a') !== null ? decima(s.t - inicioDe('parte-a')) : null);
  const parte_a = {
    primer_acierto_seg: segDesdeA(cuentas.find((c) => c.fase === 'parte-a' && c.a_la_primera)),
    primera_inauguracion_seg: segDesdeA(sucesos.find((s) => s.tipo === 'inauguracion' && s.fase === 'parte-a')),
  };

  return {
    puesto: cabecera.puesto,
    fecha: cabecera.fecha,
    sesion: cabecera.sesion ?? null,
    version_juego: cabecera.version_juego,
    sucesos: sucesos.length,
    seg_por_fase: Object.fromEntries(Object.entries(tramos).map(([fase, tramo]) => [fase, tramo.seg])),
    respuestas,
    tiempo_con_tarea,
    obras,
    adelanto,
    tareas_en_b,
    puertas,
    enunciados,
    decisiones,
    rato_final,
    monedas,
    parte_a,
    inauguraciones: Object.fromEntries(FASES_DE_JUEGO.map((f) => [f, sucesos.filter((s) => s.tipo === 'inauguracion' && s.fase === f).length])),
    timbres: delTipo('timbre').map((s) => ({ fase: s.fase, por: s.por, min: minutoEn(s) })),
    // La puerta del maestro «#saltar»: desde qué fase y en qué minuto de ella (null si no se usó).
    salto: delTipo('salto').map((s) => ({ desde: s.desde, min: minutoEn(s), quedaban_seg: s.quedaban_seg, con_tarea: s.con_tarea }))[0] ?? null,
    cortes: cabecera.cortes,
    seg_con_la_pestana_oculta: decima(suma(delTipo('pestana').map((s) => s.seg_fuera ?? 0))),
    fallos: delTipo('fallo').length,
  };
}

// ---------------------------------------------------------------------------------------------
// El archivo que se descarga
// ---------------------------------------------------------------------------------------------

/**
 * «matemopolis-piloto-P07-2027-01-28-k3x9qd.json»: el puesto, la fecha y, si la sesión lo
 * trae, su identificador al azar. Así dos sesiones que dicen el mismo puesto no se pisan al
 * copiarlas a la misma carpeta. Nada de eso dice quién es nadie.
 */
export function nombreDelArchivo(registro) {
  const { puesto, fecha, sesion } = registro.cabecera;
  return `${FORMATO}-P${String(puesto).padStart(2, '0')}-${fecha}${sesion ? `-${sesion}` : ''}.json`;
}

/** Lo que se descarga: la cabecera, los sucesos y el resumen ya calculado. */
export function archivo(registro) {
  return {
    cabecera: { ...registro.cabecera },
    sucesos: registro.sucesos.map((s) => ({ ...s })),
    resumen: resumir(registro),
  };
}

/** El archivo como texto, listo para descargar. */
export function textoDelArchivo(registro) {
  return JSON.stringify(archivo(registro));
}

/**
 * Repasa un archivo ya leído (el objeto, no el texto) y devuelve la lista de lo que no cuadra;
 * vacía si todo está bien. Lo usan la herramienta que lee los diez archivos y las pruebas:
 * formato y versión, sucesos de la lista cerrada, ningún campo de fuera de la lista y, sobre
 * todo, nada que parezca un alias o un nombre.
 */
export function comprobarArchivo(leido) {
  const pegas = [];
  if (!leido || typeof leido !== 'object') return ['no es un archivo del piloto'];
  const { cabecera, sucesos, resumen } = leido;
  if (!cabecera || cabecera.formato !== FORMATO) pegas.push(`el formato no es «${FORMATO}»`);
  else if (cabecera.version !== VERSION_DEL_FORMATO) pegas.push(`la versión del formato es ${cabecera.version} y esta herramienta lee la ${VERSION_DEL_FORMATO}`);
  if (!Array.isArray(sucesos)) return [...pegas, 'no trae la lista de sucesos'];
  if (!resumen || typeof resumen !== 'object') pegas.push('no trae el resumen');

  // Nada que parezca un nombre, esté donde esté.
  const mirar = (valor, ruta) => {
    if (Array.isArray(valor)) valor.forEach((v, i) => mirar(v, `${ruta}[${i}]`));
    else if (valor && typeof valor === 'object') {
      for (const [clave, v] of Object.entries(valor)) {
        if (PROHIBIDOS.test(clave)) pegas.push(`${ruta}.${clave}: el archivo no puede llevar alias ni nombres`);
        mirar(v, `${ruta}.${clave}`);
      }
    }
  };
  mirar({ cabecera, sucesos }, 'archivo');

  let anterior = 0;
  sucesos.forEach((s, i) => {
    const donde = `suceso ${i + 1}`;
    if (!s || !CAMPOS[s.tipo]) { pegas.push(`${donde}: «${s?.tipo}» no es un suceso de la lista`); return; }
    if (typeof s.t !== 'number' || s.t < anterior) pegas.push(`${donde}: el tiempo va hacia atrás`);
    else anterior = s.t;
    if (!FASES.includes(s.fase)) pegas.push(`${donde}: «${s.fase}» no es una fase de la sesión`);
    const admitidos = ['t', 'tipo', 'fase', ...Object.keys(CAMPOS[s.tipo]), ...(PUESTOS_POR_EL_REGISTRO[s.tipo] ?? [])];
    if (s.tipo === 'tarea') admitidos.push('clase', 'lugar', 'llego_por');
    for (const [clave, valor] of Object.entries(s)) {
      if (!admitidos.includes(clave)) { pegas.push(`${donde} (${s.tipo}): sobra el campo «${clave}»`); continue; }
      const tipoDeCampo = CAMPOS[s.tipo][clave];
      if (tipoDeCampo && !tipoDeCampo.vale(valor)) pegas.push(`${donde} (${s.tipo}): «${clave}» tiene que ser ${tipoDeCampo.dice}`);
    }
  });
  return pegas;
}
