// Matemópolis · prototipo de cajas grises · la regla fija de los escalones.
//
// El prototipo no tiene motor de dominio (diseno/09-entrega-0-prototipo.md, apartado 4.3).
// En su lugar va esta regla, que es toda la que hay:
//   - cada destreza empieza en el escalón 1;
//   - tres aciertos seguidos a la primera suben un escalón;
//   - dos fallos seguidos bajan uno;
//   - nunca se sale del 1 al 3;
//   - una respuesta que «no cuenta» (la errónea dada en menos de segundo y medio) no mueve nada.
// Los números están en datos/prototipo.json («escalones») y aquí como REGLA_FIJA, por si
// alguien llama sin datos; una prueba vigila que digan lo mismo.
//
// Son funciones puras: reciben el estado (un objeto sencillo, que se puede guardar tal cual)
// y devuelven uno nuevo. No miran el reloj, ni el azar, ni la pantalla. No se guarda ningún
// perfil: el estado dura lo que dura la sesión.
//
// El hilo de la jornada recibe «la regla que elige el escalón» desde fuera: hoy es
// crearReglaFija(); mañana será el motor de dominio, con otra cabeza y las mismas tres
// preguntas (¿en qué escalón va?, apunta esta respuesta, compónme un turno).
//
// Es una carpeta de usar y tirar: este archivo se borra cuando exista la calle jugable.

export const REGLA_FIJA = Object.freeze({
  empieza_en: 1,
  minimo: 1,
  maximo: 3,
  suben_aciertos_seguidos: 3,
  bajan_fallos_seguidos: 2,
});

/**
 * Cómo ha salido una cuenta, con las mismas palabras que usa la economía al cobrar:
 *   'primera'    acierto a la primera
 *   'corregido'  fallo (lo acertara después o no, con ayuda o sin ella)
 *   'no-cuenta'  respuesta errónea en menos de segundo y medio: ni acierto ni fallo
 */
export const RESULTADOS = Object.freeze(['primera', 'corregido', 'no-cuenta']);

function comprobarRegla(regla) {
  const claves = ['empieza_en', 'minimo', 'maximo', 'suben_aciertos_seguidos', 'bajan_fallos_seguidos'];
  for (const clave of claves) {
    if (!Number.isInteger(regla?.[clave])) throw new Error(`A la regla de los escalones le falta «${clave}» (un número entero)`);
  }
  if (regla.minimo > regla.maximo) throw new Error('La regla de los escalones tiene el mínimo por encima del máximo');
  if (regla.empieza_en < regla.minimo || regla.empieza_en > regla.maximo) throw new Error('El escalón de salida se sale del mínimo o del máximo');
  if (regla.suben_aciertos_seguidos < 1 || regla.bajan_fallos_seguidos < 1) throw new Error('Para subir o bajar hace falta al menos una respuesta');
  return regla;
}

function comprobarDestreza(destreza) {
  if (typeof destreza !== 'string' || destreza === '') throw new Error(`Falta el identificador de la destreza (ha llegado «${destreza}»)`);
}

// La ficha de una destreza: su escalón y sus dos rachas. Si aún no ha salido, la de salida.
function ficha(estado, destreza, regla) {
  const guardada = estado?.[destreza];
  if (!guardada) return { escalon: regla.empieza_en, aciertos_seguidos: 0, fallos_seguidos: 0 };
  // Un estado guardado con otra regla podría traer un escalón de fuera: se mete en su sitio.
  const escalon = Math.min(regla.maximo, Math.max(regla.minimo, guardada.escalon));
  return { escalon, aciertos_seguidos: guardada.aciertos_seguidos, fallos_seguidos: guardada.fallos_seguidos };
}

/** El estado de una sesión que empieza: ninguna destreza ha salido todavía. */
export function nuevoEstado() {
  return {};
}

/** En qué escalón va una destreza (el de salida si aún no ha salido). */
export function escalonDe(estado, destreza, regla = REGLA_FIJA) {
  comprobarRegla(regla);
  comprobarDestreza(destreza);
  return ficha(estado, destreza, regla).escalon;
}

/**
 * Apunta cómo ha salido una cuenta de una destreza y devuelve el estado nuevo.
 *   resultado: 'primera' | 'corregido' | 'no-cuenta'
 *   opciones.escalon: el escalón de la cuenta respondida. Si no es el escalón en el que va
 *     ahora la destreza (una cuenta de repaso del escalón de abajo, o una revancha que se
 *     fabricó antes de bajar), la respuesta no mueve nada. Si no se dice, se da por hecho
 *     que la cuenta era del escalón actual.
 * Devuelve { estado, escalon, cambio }: «cambio» es 'sube', 'baja' o null.
 * No cambia el estado que recibe.
 */
export function apuntar(estado, destreza, resultado, regla = REGLA_FIJA, opciones = {}) {
  comprobarRegla(regla);
  comprobarDestreza(destreza);
  if (!RESULTADOS.includes(resultado)) {
    throw new Error(`Resultado desconocido: «${resultado}» (vale ${RESULTADOS.map((r) => `'${r}'`).join(', ')})`);
  }
  const f = ficha(estado, destreza, regla);
  const deOtroEscalon = opciones.escalon !== undefined && opciones.escalon !== null && opciones.escalon !== f.escalon;
  let cambio = null;
  if (resultado !== 'no-cuenta' && !deOtroEscalon) {
    if (resultado === 'primera') {
      f.aciertos_seguidos += 1;
      f.fallos_seguidos = 0;
      if (f.aciertos_seguidos >= regla.suben_aciertos_seguidos) {
        f.aciertos_seguidos = 0;
        if (f.escalon < regla.maximo) {
          f.escalon += 1;
          cambio = 'sube';
        }
      }
    } else {
      f.fallos_seguidos += 1;
      f.aciertos_seguidos = 0;
      if (f.fallos_seguidos >= regla.bajan_fallos_seguidos) {
        f.fallos_seguidos = 0;
        if (f.escalon > regla.minimo) {
          f.escalon -= 1;
          cambio = 'baja';
        }
      }
    }
  }
  return { estado: { ...(estado ?? {}), [destreza]: f }, escalon: f.escalon, cambio };
}

/**
 * Compone las cuentas de un turno, de una ronda o de una misión: qué destreza y qué escalón
 * lleva cada una. No fabrica las cuentas (eso es de los generadores) ni decide cuántas son
 * (eso es de la economía: 5 clientes, o 3 para quien va despacio).
 *   destrezas: las de ese lugar, en el orden de datos/prototipo.json
 *   cuantas: cuántas cuentas hacen falta
 *   empieza_por: por cuál de las destrezas se empieza (para que dos turnos seguidos no
 *     arranquen igual, el hilo puede pasar aquí el número de turnos ya hechos en el lugar)
 * Los clientes van alternando las destrezas del lugar, cada una en su escalón. Si el lugar
 * tiene una sola destreza (el Huerto), se alternan los escalones: el suyo y el de abajo.
 * Devuelve una lista de { destreza, escalon }.
 */
export function componer(estado, { destrezas, cuantas, empieza_por = 0 }, regla = REGLA_FIJA) {
  comprobarRegla(regla);
  if (!Array.isArray(destrezas) || destrezas.length === 0) throw new Error('Hace falta al menos una destreza para componer');
  destrezas.forEach(comprobarDestreza);
  if (!Number.isInteger(cuantas) || cuantas < 0) throw new Error(`No se pueden componer «${cuantas}» cuentas`);
  if (!Number.isInteger(empieza_por) || empieza_por < 0) throw new Error(`«empieza_por» tiene que ser un entero desde 0 y es «${empieza_por}»`);
  const cuentas = [];
  for (let i = 0; i < cuantas; i++) {
    if (destrezas.length === 1) {
      const actual = ficha(estado, destrezas[0], regla).escalon;
      const deAbajo = Math.max(regla.minimo, actual - 1);
      cuentas.push({ destreza: destrezas[0], escalon: i % 2 === 0 ? actual : deAbajo });
    } else {
      const destreza = destrezas[(empieza_por + i) % destrezas.length];
      cuentas.push({ destreza, escalon: ficha(estado, destreza, regla).escalon });
    }
  }
  return cuentas;
}

/**
 * La regla fija, empaquetada para pasársela al hilo de la jornada.
 * «regla» son los números de datos/prototipo.json («escalones»); si no se pasan, REGLA_FIJA.
 * Todo lo que devuelve son funciones puras sobre el estado:
 *   nueva()                                   → estado
 *   escalonDe(estado, destreza)               → 1, 2 o 3
 *   apuntar(estado, destreza, resultado, op)  → { estado, escalon, cambio }
 *   componer(estado, { destrezas, cuantas })  → [{ destreza, escalon }]
 */
export function crearReglaFija(regla = REGLA_FIJA) {
  const numeros = Object.freeze({
    empieza_en: regla.empieza_en,
    minimo: regla.minimo,
    maximo: regla.maximo,
    suben_aciertos_seguidos: regla.suben_aciertos_seguidos,
    bajan_fallos_seguidos: regla.bajan_fallos_seguidos,
  });
  comprobarRegla(numeros);
  return Object.freeze({
    nombre: 'regla-fija',
    regla: numeros,
    nueva: nuevoEstado,
    escalonDe: (estado, destreza) => escalonDe(estado, destreza, numeros),
    apuntar: (estado, destreza, resultado, opciones = {}) => apuntar(estado, destreza, resultado, numeros, opciones),
    componer: (estado, peticion) => componer(estado, peticion, numeros),
  });
}
