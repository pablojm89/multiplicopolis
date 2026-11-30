// actividades/generadores/multiplicacion/tablas-comun.js
// Lo que comparten los generadores de tablas («tablas-del-2-5-y-10» y «tablas-del-3-4-y-6»):
// las palabras de cada lugar, las tres maneras de enseñar un hecho de la tabla y sus errores.
// NO es un generador (no tiene «generar»): cada destreza tiene su archivo, que dice qué tablas
// son las suyas, en qué lugares sale y cuál es su ejemplo resuelto.
// No toca la pantalla, ni el reloj, ni el azar del navegador.
//
// CÓMO SE ENSEÑA UN HECHO (sección 03, fichas 3.13 y 3.14)
//   Escalón 1  En una tienda: «Rafa saca del horno 3 bandejas de 6 molletes», con todas las
//              bandejas a la vista. En la ronda de obra: «3 × 6», con las hileras de azulejos.
//   Escalón 2  Lo mismo por un número del 2 al 10 y en los dos órdenes. En la tienda se ve una
//              sola bandeja y un cartel; en la ronda, nada, y entran también × 0 y × 1.
//   Escalón 3  Al revés: se da el total y lo que cabe en cada una. En la ronda, con hueco:
//              «☐ × 5 = 45». Nada que se pueda contar.
//
// DUEÑO Y MOTIVO (concepto, apartado 3). En una tienda la cuenta es de alguien y sirve para
// algo: la pide un cliente, el cole o la seño, o la necesita el tendero. Nunca sale la cuenta
// suelta ni se nombra la operación. En la ronda de obra la cuenta es de Reme y va desnuda, con
// su signo, porque la ronda «no finge ser otra cosa».
import { crearAzar, semillaDe } from '../../../nucleo/azar.js';

/** El hueco de «☐ × 5 = 45». La pantalla puede cambiarlo por una casilla dibujada. */
export const HUECO = '☐';

/** Los errores que reconocen los generadores de tablas, con una pista que vale para cualquier cuenta. */
export const erroresDeTablas = Object.freeze({
  'junta-los-dos-numeros': 'No se juntan los dos números. Son grupos iguales.',
  'el-de-al-lado': 'Casi. Cuenta a saltos, un grupo cada vez.',
  'quita-una-sola-vez': 'No se quita una sola vez. Llena grupos hasta acabar.',
});

// Las palabras de cada lugar. Cada escena lleva su frase entera, con su dueño, su motivo y su
// concordancia escritos a mano («Cuántos» o «Cuántas», «una bandeja» o «un estante»): si las
// palabras se cambiaran sin más saldría «¿cuántas estantes?».
//   directa(g, c)   «g» grupos con «c» cosas cada uno: se pregunta el total
//   alReves(t, c)   «t» cosas y caben «c» en cada grupo: se pregunta cuántos grupos
const ESCENAS = Object.freeze({
  panaderia: [
    {
      quien: 'rafa', grupos: 'bandejas', unGrupo: 'una bandeja', cosas: 'molletes', cuantasCosas: 'Cuántos',
      directa: (g, c) => [`Rafa saca del horno ${g} bandejas de ${c} molletes.`],
      preguntaDirecta: '¿Cuántos molletes saca?',
      alReves: (t, c) => [`Rafa tiene ${t} molletes.`, `Caben ${c} en cada bandeja.`],
      preguntaAlReves: '¿Cuántas bandejas se llenan?',
    },
    {
      quien: 'cliente', grupos: 'bolsas', unGrupo: 'una bolsa', cosas: 'picos', cuantasCosas: 'Cuántos',
      directa: (g, c) => [`Un cliente se lleva ${g} bolsas de ${c} picos.`],
      preguntaDirecta: '¿Cuántos picos se lleva?',
      alReves: (t, c) => [`Un cliente quiere ${t} picos en bolsas de ${c}.`],
      preguntaAlReves: '¿Cuántas bolsas se lleva?',
    },
    {
      quien: 'cole', grupos: 'bandejas', unGrupo: 'una bandeja', cosas: 'magdalenas', cuantasCosas: 'Cuántas',
      directa: (g, c) => [`El cole pide ${g} bandejas de ${c} magdalenas.`],
      preguntaDirecta: '¿Cuántas magdalenas pide?',
      alReves: (t, c) => [`El cole pide ${t} magdalenas y caben ${c} en cada bandeja.`],
      preguntaAlReves: '¿Cuántas bandejas se llenan?',
    },
  ],
  papeleria: [
    {
      quien: 'yoli', grupos: 'estantes', unGrupo: 'un estante', cosas: 'cuadernos', cuantasCosas: 'Cuántos',
      directa: (g, c) => [`Yoli llena ${g} estantes con ${c} cuadernos cada uno.`],
      preguntaDirecta: '¿Cuántos cuadernos coloca?',
      alReves: (t, c) => [`Yoli tiene ${t} cuadernos.`, `Caben ${c} en cada estante.`],
      preguntaAlReves: '¿Cuántos estantes se llenan?',
    },
    {
      quien: 'maestra', grupos: 'cajas', unGrupo: 'una caja', cosas: 'lápices', cuantasCosas: 'Cuántos',
      directa: (g, c) => [`La seño pide ${g} cajas de ${c} lápices.`],
      preguntaDirecta: '¿Cuántos lápices pide?',
      alReves: (t, c) => [`La seño pide ${t} lápices en cajas de ${c}.`],
      preguntaAlReves: '¿Cuántas cajas se lleva?',
    },
    {
      quien: 'cliente', grupos: 'paquetes', unGrupo: 'un paquete', cosas: 'sobres', cuantasCosas: 'Cuántos',
      directa: (g, c) => [`Un cliente se lleva ${g} paquetes de ${c} sobres.`],
      preguntaDirecta: '¿Cuántos sobres se lleva?',
      alReves: (t, c) => [`Un cliente quiere ${t} sobres en paquetes de ${c}.`],
      preguntaAlReves: '¿Cuántos paquetes se lleva?',
    },
  ],
});

// La ronda de obra: la cuenta es de Reme y su material son las hileras de azulejos.
const EN_LA_OBRA = Object.freeze({ quien: 'reme', grupos: 'hileras', unGrupo: 'una hilera', cosas: 'azulejos', cuantasCosas: 'Cuántos' });

/** Quién firma cada cuenta («quien») y cómo se le nombra en el enunciado. Para la pantalla. */
export const duenos = Object.freeze({
  rafa: 'Rafa', yoli: 'Yoli', cliente: 'Un cliente', cole: 'El cole', maestra: 'La seño', reme: 'Reme',
});

const LUGARES_CON_PALABRAS = Object.freeze([...Object.keys(ESCENAS), 'obra']);

const enMayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);
const desdeHasta = (desde, hasta) => Array.from({ length: hasta - desde + 1 }, (_, i) => desde + i);

/** El segundo camino de un producto: sumar «numero» tantas veces como dice «veces». */
function sumaRepetida(veces, numero) {
  let suma = 0;
  for (let i = 0; i < veces; i += 1) suma += numero;
  return suma;
}

/** El segundo camino de «al revés»: llenar grupos de «cabe» hasta acabar y contar los llenos. */
function gruposQueSeLlenan(total, cabe) {
  let quedan = total;
  let llenos = 0;
  while (quedan >= cabe) {
    quedan -= cabe;
    llenos += 1;
  }
  return { llenos, quedan };
}

/** «5 + 5 + 5 = 15»: la comprobación de un producto, con el factor que se deje sumar. */
function comoSuma(g, c) {
  const [veces, numero] = g >= 2 ? [g, c] : [c, g];
  return `${Array(veces).fill(numero).join(' + ')} = ${g * c}`;
}

/** Los cuatro «de al lado» de g × c, del más corriente al menos: un grupo más, uno menos… */
const vecinosDe = (g, c) => [(g + 1) * c, (g - 1) * c, g * (c + 1), g * (c - 1)];

/**
 * Fabrica el generador de una destreza de tablas.
 *   destreza   el identificador del mapa de destrezas
 *   version    sube si cambian los números que salen de una misma semilla
 *   tablas     las tablas de la destreza: [2, 5, 10]
 *   lugares    dónde sale: 'panaderia', 'papeleria' y 'obra' (la ronda de obra)
 *   masVeces   optativo: los hechos que se sacan el doble de veces en los escalones 2 y 3,
 *              por tabla: { 6: [7, 8, 9] } es 6 × 7, 6 × 8 y 6 × 9
 * Devuelve lo que ofrece todo generador: lugares, variantes, errores, generar, reconocerError
 * y gemela. El ejemplo resuelto lo pone el archivo de cada destreza.
 */
export function crearGeneradorDeTablas({ destreza, version, tablas, lugares, masVeces = {} }) {
  for (const lugar of lugares) {
    if (!LUGARES_CON_PALABRAS.includes(lugar)) throw new RangeError(`Las tablas no tienen palabras para «${lugar}»`);
  }
  const nombreDirecta = (t) => `tabla-del-${t}`;
  const nombreAlReves = (t) => `al-reves-del-${t}`;
  const tablaDeLaVariante = {};
  for (const t of tablas) {
    tablaDeLaVariante[nombreDirecta(t)] = t;
    tablaDeLaVariante[nombreAlReves(t)] = t;
  }

  /** Qué variantes hay en cada escalón: una por tabla. La gemela de una cuenta es de su misma tabla. */
  const variantes = Object.freeze({
    1: Object.freeze(tablas.map(nombreDirecta)),
    2: Object.freeze(tablas.map(nombreDirecta)),
    3: Object.freeze(tablas.map(nombreAlReves)),
  });

  /** Los números por los que se multiplica la tabla en los escalones 2 y 3. */
  function numerosPara(tabla, conCeroYUno) {
    return [...(conCeroYUno ? [0, 1] : []), ...desdeHasta(2, 10), ...(masVeces[tabla] ?? [])];
  }

  const escenaDe = (cuenta) => (cuenta.lugar === 'obra' ? EN_LA_OBRA : ESCENAS[cuenta.lugar][cuenta.datos.escena]);

  /**
   * Fabrica una cuenta.
   *   semilla    número entero: con la misma semilla sale la misma cuenta
   *   escalon    1, 2 o 3
   *   variante   una de las de «variantes[escalon]»; si no se dice, se sortea
   *   lugar      uno de «lugares»: en una tienda cambia las palabras; en la obra va desnuda
   *   sinContar  true si el dibujo no debe dejar contar la respuesta de uno en uno
   *   sinFactores  optativo: los números por los que NO se multiplica la tabla («numero»).
   *              La ficha 3.14 lleva el escalón 2 hasta × 10, con 6 × 7, 6 × 8… el doble de
   *              veces; quien no trabaja todavía las tablas del 7, el 8 y el 9 (el piloto,
   *              decisión 7 de Pablo) pide «sinFactores: [7, 8, 9]». Sin él, lo de la ficha.
   */
  function generar({ semilla, escalon, variante = null, lugar = lugares[0], sinContar = false, sinFactores = null }) {
    if (!variantes[escalon]) throw new RangeError(`Escalón desconocido: ${escalon}`);
    if (!lugares.includes(lugar)) throw new RangeError(`Esta destreza no sale en «${lugar}»`);
    if (sinFactores !== null && (!Array.isArray(sinFactores) || !sinFactores.every(Number.isInteger))) {
      throw new RangeError(`«sinFactores» es una lista de números enteros y ha llegado «${sinFactores}»`);
    }
    // Sin la opción, la lista no se toca: con la misma semilla salen los mismos números de antes.
    const quedan = (lista) => {
      if (sinFactores === null) return lista;
      const sinEsos = lista.filter((n) => !sinFactores.includes(n));
      if (sinEsos.length < 2) throw new RangeError(`Con «sinFactores: [${sinFactores}]» no quedan cuentas en el escalón ${escalon}`);
      return sinEsos;
    };
    const azar = crearAzar(semilla);
    // La variante se sortea siempre, aunque venga dicha: así, con la variante que salió y la
    // misma semilla, se vuelve a fabricar la misma cuenta.
    const sorteada = azar.elegir(variantes[escalon]);
    const v = variante ?? sorteada;
    if (!variantes[escalon].includes(v)) throw new RangeError(`La variante «${v}» no es del escalón ${escalon}`);
    const tabla = tablaDeLaVariante[v];
    const enLaObra = lugar === 'obra';

    // Los números. El «numero» es el que no es la tabla: de él depende qué cuenta es gemela.
    let numero;
    let grupos;
    let cabe;
    if (escalon === 1) {
      // De 2 a 5 bandejas de la tabla.
      numero = sinFactores === null ? azar.entero(2, 5) : azar.elegir(quedan(desdeHasta(2, 5)));
      [grupos, cabe] = [numero, tabla];
    } else if (escalon === 2) {
      numero = azar.elegir(quedan(numerosPara(tabla, enLaObra)));
      [grupos, cabe] = azar.elegir(['la-tabla-es-lo-que-cabe', 'la-tabla-son-los-grupos']) === 'la-tabla-es-lo-que-cabe' ? [numero, tabla] : [tabla, numero];
    } else {
      numero = azar.elegir(quedan(numerosPara(tabla, false)));
      [grupos, cabe] = [numero, tabla]; // se pregunta por el número: «45 en bandejas de 5»
    }
    const escena = enLaObra ? 0 : azar.entero(0, ESCENAS[lugar].length - 1);
    const palabras = enLaObra ? EN_LA_OBRA : ESCENAS[lugar][escena];

    // La respuesta, por dos caminos que no comparten pasos. Si no coinciden, no hay cuenta.
    const total = grupos * cabe;
    if (sumaRepetida(grupos, cabe) !== total || sumaRepetida(cabe, grupos) !== total) {
      throw new Error(`${destreza}: ${grupos} × ${cabe} no da lo mismo por los dos caminos`);
    }
    const base = {
      id: `${destreza}:${escalon}:${v}:${semilla}`, destreza, version, escalon, variante: v, semilla, lugar, sinContar: Boolean(sinContar),
      quien: palabras.quien,
      datos: { tabla, numero, grupos, cabe, total, sentido: escalon === 3 ? 'al-reves' : 'directa', escena },
    };
    // Lo pedido se queda en la cuenta: la gemela se fabrica sin esos números también.
    const conLoPedido = (cuenta) => (sinFactores === null ? cuenta : { ...cuenta, sinFactores: [...sinFactores] });
    if (escalon === 3) {
      const comprobado = gruposQueSeLlenan(total, cabe);
      if (comprobado.llenos !== grupos || comprobado.quedan !== 0) throw new Error(`${destreza}: ${total} en grupos de ${cabe} no da ${grupos}`);
      return conLoPedido(alReves(base, palabras));
    }
    return conLoPedido(directa(base, palabras));
  }

  // En el escalón 2 la tabla puede hacer de número de grupos: «10 bandejas de 9» (tabla del 10).
  // Contar de 9 en 9 es justo lo que no se sabe todavía: la pista y el problema más pequeño le
  // dan la vuelta («es lo mismo que 9 bandejas de 10») y cuentan por el número de la tabla.
  // El PROBLEMA PEQUEÑO solo se gira con las tablas del 5 y del 10, que se cuentan a saltos
  // (ficha 3.13: «cuenta de 5 en 5»). Con la del 2, la del 3 o la del 4, doblar o sumar dos o
  // tres veces ya es fácil; y con la del 6 manda su ficha (3.14): «6 × 8: primero 5 bandejas de 8».
  // Y NO se le da la vuelta cuando lo que cabe ya se cuenta fácil (2, 5 o 10): «5 bandejas de 10»
  // se cuenta 10, 20, 30, 40, 50 tal como está, y girarla («10 bandejas de 5») lo pone más difícil.
  const SE_CUENTA_FACIL = Object.freeze([2, 5, 10]);
  const laTablaAgrupa = ({ escalon, datos }) => escalon === 2 && [5, 10].includes(datos.tabla) && datos.grupos === datos.tabla
    && datos.cabe >= 2 && datos.cabe !== datos.grupos && !SE_CUENTA_FACIL.includes(datos.cabe);
  // La PISTA y la COMPROBACIÓN cuentan por la tabla cuando el problema pequeño se gira.
  const seCuentaPorLaTabla = laTablaAgrupa;
  // Con las tablas del 3, el 4 y el 6 haciendo de grupos y 7, 8 o 9 en cada uno («6 estantes
  // con 8 cuadernos»), contar de 8 en 8 es una tabla de 4.º. Antes la pista contaba por la tabla
  // («Es como 8 estantes de 6: cuenta de 6 en 6») y el problema pequeño iba por otro camino
  // («Empieza por 5 estantes de 8»). Decisión 8 de Pablo (30-11): UN solo camino en los dos
  // sitios, el de la ficha 3.14: «Empieza por 5 estantes de 8 y suma uno más». Con 3 y 4
  // estantes se empieza por los 2 que pide su problema pequeño («Empieza por 2 estantes de 8 y
  // luego otros 2»). La comprobación suma de 8 en 8, que es ese mismo camino. En una tienda no se
  // nombra la operación (concepto, apartado 3; sección 03, apartado 2): allí dice «y luego uno
  // más», con las mismas palabras que la ficha («Ahora, 1 bandeja más»); en la ronda de obra,
  // donde la cuenta va desnuda y con su signo, dice «y suma una más», como lo aprobó Pablo.
  const NO_SE_CUENTA_AUN = Object.freeze([7, 8, 9]);
  const empiezaPorUnosPocos = ({ escalon, datos }) => escalon === 2 && datos.grupos === datos.tabla
    && [3, 4, 6].includes(datos.tabla) && NO_SE_CUENTA_AUN.includes(datos.cabe);
  // Los grupos por los que empieza el problema pequeño de «g grupos» (pequenoDeDirecta).
  const gruposDelPequeno = (g) => (g >= 6 ? 5 : g === 5 ? 4 : 2);
  /** «Empieza por 5 estantes de 8 y luego uno más»: el camino de su problema pequeño, entero. */
  function empiezaPor(e, g, c, enLaObra) {
    const pocos = gruposDelPequeno(g);
    const femenino = e.unGrupo.startsWith('una ');
    const resto = g - pocos;
    const loQueFalta = resto === 1 ? `${femenino ? 'una' : 'uno'} más` : `${femenino ? 'otras' : 'otros'} ${resto}`;
    return `Empieza por ${pocos} ${e.grupos} de ${c} y ${enLaObra ? 'suma' : 'luego'} ${loQueFalta}.`;
  }

  // Escalones 1 y 2: «7 bolsas de 5 picos», o «7 × 5» en la ronda.
  function directa(base, e) {
    const { grupos: g, cabe: c, total } = base.datos;
    const dadaLaVuelta = laTablaAgrupa(base);
    const porLaTabla = seCuentaPorLaTabla(base);
    const enLaObra = base.lugar === 'obra';
    const hayDibujo = base.escalon === 1 || !enLaObra;
    const seCuenta = base.escalon === 1 && !base.sinContar;
    const clave = enLaObra ? 'resultado' : 'total';
    const junta = g + c;
    const errores = [];
    if (junta !== total) errores.push({ respuesta: { [clave]: junta }, codigo: 'junta-los-dos-numeros' });
    const vecino = vecinosDe(g, c).find((x) => x >= 0 && x !== total && x !== junta);
    if (vecino !== undefined) errores.push({ respuesta: { [clave]: vecino }, codigo: 'el-de-al-lado' });
    return {
      ...base,
      texto: enLaObra
        ? { situacion: [], pregunta: `${g} × ${c}` }
        : { situacion: e.directa(g, c), pregunta: e.preguntaDirecta },
      dibujo: hayDibujo ? { tipo: 'bandejas', nombre: e.grupos, cosas: e.cosas, cabe: c, grupos: g, contables: seCuenta } : null,
      responder: { forma: 'teclear-numero', casillas: [{ id: clave, unidad: enLaObra ? '' : e.cosas }] },
      solucion: { [clave]: total },
      // Si la pista le da la vuelta a la cuenta, la comprobación va girada también: «10 + 10 + …»
      // y no «9 + 9 + …», que es justo el camino que la pista dice de evitar.
      comprobacion: porLaTabla ? comoSuma(c, g) : comoSuma(g, c),
      errores,
      pista: g < 2 || c < 2 ? 'Piensa en hileras de azulejos.'
        : porLaTabla ? `Es como ${c} ${e.grupos} de ${g}: cuenta de ${g} en ${g}.`
          : empiezaPorUnosPocos(base) ? empiezaPor(e, g, c, enLaObra)
            : `Cuenta de ${c} en ${c}, ${e.unGrupo} cada vez.`,
      masPequeno: dadaLaVuelta ? pequenoDadoLaVuelta(e, g, c, hayDibujo) : pequenoDeDirecta(e, g, c, hayDibujo),
    };
  }

  // El problema más pequeño de «g grupos de c» cuando «g» es la tabla: se le da la vuelta y se
  // pide un hecho de esa tabla por 2 o por 5, que son los que ya se saben. Nunca por 1: «¿cuántas
  // hay en una bandeja de 5?» no es una pregunta. Trae SU dibujo, girado como su texto (bandejas
  // de 10, no de 9) y con las bandejas por las que pregunta: si la pantalla enseñara el de la
  // cuenta («10 bandejas de 9»), quien contara 5 bandejas en él pondría 45 donde se esperan 50.
  function pequenoDadoLaVuelta(e, g, c, conDibujo) {
    const pocos = c >= 6 ? 5 : 2;
    return {
      texto: `Es lo mismo que ${c} ${e.grupos} de ${g}. ¿${e.cuantasCosas} ${e.cosas} hay en ${pocos} ${e.grupos} de ${g}?`,
      solucion: { hay: sumaRepetida(pocos, g) },
      unidad: e.cosas,
      // Con los grupos por los que pregunta («5 bolsas de 5»), no los de la cuenta girada entera:
      // lo que se ve en el dibujo es la respuesta del problema pequeño (ronda 4).
      ...(conDibujo ? { dibujo: { tipo: 'bandejas', nombre: e.grupos, cosas: e.cosas, cabe: g, grupos: pocos, contables: true } } : {}),
    };
  }

  // El problema más pequeño de «g grupos de c»: un hecho más fácil con los mismos datos.
  // Si la cuenta tiene dibujo, el problema pequeño trae EL SUYO, con los grupos que nombra
  // («¿Cuántos hay en dos paquetes?» enseña dos paquetes llenos): si la pantalla enseñara el de
  // la cuenta bajo «Míralo en el dibujo», quien contara lo que ve pondría el total de la cuenta.
  function pequenoDeDirecta(e, g, c, conDibujo = false) {
    const cuantos = `¿${e.cuantasCosas} hay`;
    const unidad = e.cosas;
    const conSuDibujo = (pequeno, cuantosGrupos) => (conDibujo && cuantosGrupos >= 1 && c >= 1
      ? { ...pequeno, dibujo: { tipo: 'bandejas', nombre: e.grupos, cosas: e.cosas, cabe: c, grupos: cuantosGrupos, contables: true } }
      : pequeno);
    // Con × 0 y × 1 (solo en la ronda) no hay hecho más pequeño: se dice la cuenta con azulejos.
    if (g === 0) return { texto: `Ninguna hilera de ${c} azulejos. ¿Cuántos azulejos hay?`, solucion: { hay: 0 }, unidad };
    if (g === 1) return { texto: `Una sola hilera de ${c} azulejos. ¿Cuántos azulejos hay?`, solucion: { hay: c }, unidad };
    if (c === 0) return { texto: `${g} hileras vacías, sin azulejos. ¿Cuántos azulejos hay?`, solucion: { hay: 0 }, unidad };
    if (c === 1) return { texto: `${g} hileras con un solo azulejo cada una. ¿Cuántos azulejos hay?`, solucion: { hay: g }, unidad };
    // Con dos grupos, «c y c más» sería la misma cuenta con otras palabras: se mira uno solo.
    if (g === 2) {
      const femenino = e.unGrupo.startsWith('una ');
      return conSuDibujo({ texto: `Mira ${e.unGrupo} ${femenino ? 'sola' : 'solo'}. ¿${e.cuantasCosas} ${e.cosas} hay en ${femenino ? 'ella' : 'él'}?`, solucion: { hay: c }, unidad }, 1);
    }
    if (g <= 4) return conSuDibujo({ texto: `${enMayuscula(e.unGrupo)} tiene ${c} ${e.cosas}. ${cuantos} en dos ${e.grupos}?`, solucion: { hay: sumaRepetida(2, c) }, unidad }, 2);
    if (g === 5) return conSuDibujo({ texto: `Dos ${e.grupos} tienen ${sumaRepetida(2, c)} ${e.cosas}. ${cuantos} en cuatro ${e.grupos}?`, solucion: { hay: sumaRepetida(4, c) }, unidad }, 4);
    return conSuDibujo({ texto: `Empieza por 5 ${e.grupos} de ${c}. ¿${e.cuantasCosas} ${e.cosas} son?`, solucion: { son: sumaRepetida(5, c) }, unidad }, 5);
  }

  // Escalón 3: «45 magdalenas en bandejas de 5», o «☐ × 5 = 45» en la ronda.
  function alReves(base, e) {
    const { grupos: g, cabe: c, total } = base.datos;
    const enLaObra = base.lugar === 'obra';
    const clave = enLaObra ? 'hueco' : 'grupos';
    const quita = total - c;
    const errores = [];
    if (quita !== g) errores.push({ respuesta: { [clave]: quita }, codigo: 'quita-una-sola-vez' });
    const vecino = [g - 1, g + 1].find((x) => x >= 1 && x !== quita);
    errores.push({ respuesta: { [clave]: vecino }, codigo: 'el-de-al-lado' });
    // El problema más pequeño: llenar unos pocos grupos que ya sabe y mirar lo que queda.
    const yaLlenos = g > 5 ? 5 : g > 2 ? 2 : 1;
    const gastados = sumaRepetida(yaLlenos, c);
    const llenados = yaLlenos === 1 ? e.unGrupo : `${yaLlenos} ${e.grupos}`;
    return {
      ...base,
      texto: enLaObra
        ? { situacion: [], pregunta: `${HUECO} × ${c} = ${total}` }
        : { situacion: e.alReves(total, c), pregunta: e.preguntaAlReves },
      dibujo: null, // al revés no hay nada que se pueda contar
      responder: { forma: 'teclear-numero', casillas: [{ id: clave, unidad: enLaObra ? '' : e.grupos }] },
      solucion: { [clave]: g },
      comprobacion: `${g} × ${c} = ${total}`,
      errores,
      pista: enLaObra ? `Cuenta saltos de ${c} hasta llegar a ${total}.` : `Llena ${e.grupos} de ${c} hasta que no quede nada.`,
      masPequeno: enLaObra
        ? { texto: `${yaLlenos} × ${c} = ${gastados}. ¿Cuánto falta hasta ${total}?`, solucion: { falta: total - gastados }, unidad: '' }
        // «pones», no «gastas»: a los 8 años «gastar» es de dinero (o de comerse los molletes).
        : { texto: `Llena ${llenados} de ${c}: pones ${gastados}. ¿${e.cuantasCosas} ${e.cosas} quedan?`, solucion: { quedan: total - gastados }, unidad: e.cosas },
    };
  }

  /** La pista de un error con los números de esa cuenta. «dada» es el número que dijo el niño. */
  function pistaDe(codigo, cuenta, dada) {
    const e = escenaDe(cuenta);
    const { grupos: g, cabe: c, total } = cuenta.datos;
    const enLaObra = cuenta.lugar === 'obra';
    if (codigo === 'junta-los-dos-numeros') {
      if (g < 2 || c < 2) return 'El signo × no junta. Piensa en hileras de azulejos.';
      return enLaObra
        ? `No son ${g} y ${c} más. Son ${g} hileras de ${c}.`
        : `No son ${g} ${e.cosas} y ${c} más. Son ${g} ${e.grupos} de ${c}.`;
    }
    if (codigo === 'quita-una-sola-vez') {
      return enLaObra
        ? `No se quita ${c} una sola vez. Cuenta saltos de ${c} hasta ${total}.`
        : `No se quitan ${c} una sola vez. Llena ${e.grupos} de ${c} hasta acabar.`;
    }
    if (cuenta.datos.sentido === 'al-reves') {
      if (enLaObra) return `Compruébalo: ¿${dada} × ${c} son ${total}?`;
      return `Compruébalo: ¿con ${dada === 1 ? e.unGrupo : `${dada} ${e.grupos}`} de ${c} salen ${total}?`;
    }
    if (g < 2 || c < 2) return 'Casi. Piensa en hileras de azulejos.';
    if (seCuentaPorLaTabla(cuenta)) return `Casi. Es como ${c} ${e.grupos} de ${g}: cuenta de ${g} en ${g}.`;
    if (empiezaPorUnosPocos(cuenta)) return `Casi. ${empiezaPor(e, g, c, enLaObra)}`;
    return `Casi. Cuenta de ${c} en ${c}, ${e.unGrupo} cada vez.`;
  }

  /**
   * Si la respuesta dada es uno de los errores conocidos, devuelve su código y su pista.
   * Primero se mira el primer error de la ficha y después el segundo: si los dos dan el mismo
   * número, manda el primero. «El de al lado» se reconoce con cualquiera de sus vecinos, aunque
   * la cuenta solo lleve apuntado uno (el contrato pide dos errores como mucho).
   */
  function reconocerError(cuenta, dada) {
    const clave = cuenta.responder.casillas[0].id;
    const x = dada?.[clave];
    const buena = cuenta.solucion[clave];
    if (!Number.isInteger(x) || x < 0 || x === buena) return null;
    const { grupos: g, cabe: c, total, sentido } = cuenta.datos;
    let codigo = null;
    if (sentido === 'directa') {
      if (x === g + c) codigo = 'junta-los-dos-numeros';
      else if (vecinosDe(g, c).includes(x)) codigo = 'el-de-al-lado';
    } else if (x === total - c) codigo = 'quita-una-sola-vez';
    else if (x >= 1 && (x === g - 1 || x === g + 1)) codigo = 'el-de-al-lado';
    return codigo ? { codigo, pista: pistaDe(codigo, cuenta, x) } : null;
  }

  /** Dice si «otra» vale como gemela de «cuenta»: misma tabla y sentido, y otro número que no sea el vecino. */
  function esGemela(cuenta, otra) {
    return otra.escalon === cuenta.escalon && otra.variante === cuenta.variante && otra.lugar === cuenta.lugar
      && Math.abs(otra.datos.numero - cuenta.datos.numero) >= 2
      && otra.datos.total !== cuenta.datos.total;
  }

  /**
   * La cuenta gemela, para la revancha y para el cliente gemelo: la misma tabla y el mismo
   * sentido, con otro número que no sea el vecino del fallado (si falló 6 × 8, no sale 6 × 7
   * ni 6 × 9). «semilla» deja pedir otra gemela distinta de la misma cuenta.
   */
  function gemela(cuenta, semilla = cuenta.semilla) {
    for (let intento = 0; intento < 500; intento += 1) {
      const otra = generar({
        semilla: semillaDe(semilla, 'gemela', intento), escalon: cuenta.escalon, variante: cuenta.variante, lugar: cuenta.lugar, sinContar: cuenta.sinContar,
        sinFactores: cuenta.sinFactores ?? null,
      });
      if (esGemela(cuenta, otra)) return otra;
    }
    throw new Error(`${destreza}: no sale una gemela de ${cuenta.id}`);
  }

  return Object.freeze({ lugares: Object.freeze([...lugares]), variantes, errores: erroresDeTablas, generar, reconocerError, gemela, esGemela });
}

/**
 * Elige el ejemplo resuelto de «Enséñame uno». «lista» trae dos por escalón (o más): el del mapa
 * de destrezas y otro con otros números; cada uno dice sus dos números en «numeros».
 * Sale el primero, salvo que sea la cuenta que el niño tiene delante (los mismos dos números)
 * o dé su misma respuesta: entonces sale el siguiente. El ejemplo es siempre de OTRA cuenta.
 * Si la cuenta se pidió sin unos números («sinFactores», un ajuste del piloto), el ejemplo
 * tampoco los lleva, siempre que quede alguno que no los lleve.
 */
export function elegirEjemplo(lista, cuenta = null) {
  const pareja = (numeros) => [...numeros].sort((a, b) => a - b).join('×');
  const coincide = (ej) => Boolean(cuenta && cuenta.datos && cuenta.solucion)
    && (pareja(ej.numeros) === pareja([cuenta.datos.grupos, cuenta.datos.cabe]) || Object.values(ej.solucion)[0] === Object.values(cuenta.solucion)[0]);
  const fuera = cuenta?.sinFactores ?? [];
  const sinEsos = lista.filter((ej) => !ej.numeros.some((n) => fuera.includes(n)));
  const donde = sinEsos.length > 0 ? sinEsos : lista;
  const { numeros, ...elegido } = donde.find((ej) => !coincide(ej)) ?? donde[donde.length - 1];
  return { ...elegido, texto: { situacion: [...elegido.texto.situacion], pregunta: elegido.texto.pregunta }, pasos: [...elegido.pasos], solucion: { ...elegido.solucion } };
}
