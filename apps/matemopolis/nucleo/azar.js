// Matemópolis · azar con semilla (anexo B de diseno/08-tecnica.md).
//
// Con la misma semilla salen siempre los mismos números: así una cuenta se puede volver a
// fabricar idéntica y un alumno robot juega dos veces la misma partida.
//
// Ninguna regla del juego usa el azar del ordenador: quien necesita sortear recibe uno de
// estos, ya con su semilla. La prueba pruebas/limpieza.test.js vigila que nadie se lo salte.
//
// No usa nada más que el propio lenguaje.

/**
 * Azar con número de partida. «semilla» es un entero; se usan sus 32 bits de abajo.
 * Devuelve:
 *   siguiente()           un número entre 0 (incluido) y 1 (sin llegar)
 *   entero(desde, hasta)  un entero, con los dos extremos incluidos
 *   elegir(lista)         un elemento de la lista
 *   barajar(lista)        una copia de la lista en otro orden (la original no se toca)
 */
export function crearAzar(semilla) {
  if (!Number.isInteger(semilla)) {
    throw new Error(`El azar pide una semilla entera y ha recibido «${semilla}»`);
  }
  let a = semilla >>> 0;
  const siguiente = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const entero = (desde, hasta) => desde + Math.floor(siguiente() * (hasta - desde + 1)); // los dos incluidos
  const elegir = (lista) => lista[Math.floor(siguiente() * lista.length)];
  const barajar = (lista) => {
    const copia = [...lista];
    for (let i = copia.length - 1; i > 0; i--) {
      const j = entero(0, i);
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
  };
  return { siguiente, entero, elegir, barajar };
}

/**
 * Saca una semilla nueva de otra y de unas cuantas «partes» (números o textos cortos): la
 * semilla de la partida y un contador, el número de puesto y el nombre de una pantalla…
 * Con las mismas entradas sale siempre la misma semilla, y al cambiar cualquiera de ellas
 * (o su orden) sale otra que no se le parece. Devuelve un entero de 0 a 4 294 967 295.
 *
 *   semillaDe(partida.semilla, 'cuenta', 17)   la de la cuenta número 17 de esa partida
 */
export function semillaDe(semilla, ...partes) {
  if (!Number.isInteger(semilla)) {
    throw new Error(`La semilla de partida tiene que ser un entero y es «${semilla}»`);
  }
  let h = (semilla >>> 0) ^ 0x9e3779b9;
  for (const parte of partes) {
    const texto = String(parte);
    for (let i = 0; i < texto.length; i++) {
      h = Math.imul(h ^ texto.charCodeAt(i), 0x01000193);
    }
    // Se remueve al acabar cada parte, para que ('1', '23') no dé lo mismo que ('12', '3').
    h ^= h >>> 16;
    h = Math.imul(h, 0x85ebca6b);
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35);
    h ^= h >>> 16;
  }
  return h >>> 0;
}
