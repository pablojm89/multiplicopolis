// Pruebas de los datos del prototipo de cajas grises (datos/prototipo.json; tarea 3 de
// diseno/09-entrega-0-prototipo.md, y la parte de datos de la tarea 12).
//
// Uso:  node --test apps/matemopolis/pruebas/datos-prototipo.test.js    (o, desde apps/matemopolis/:  node --test)
//
// Qué vigila:
//   1. Todo lo que el archivo nombra existe en datos/economia.json, en datos/mapa-destrezas.json
//      y en datos/textos-calle-1.json, y no trae ningún precio ni ninguna duración de obra propios.
//   2. El guion de la parte A: una instrucción por paso, de doce palabras como mucho, y se
//      puede jugar entero con las reglas de verdad de sim/economia.js.
//   3. El barrio preparado de la parte B y las llaves del rato final: la economía los acepta.
//
// Lo que NO prueba: si un niño entiende las instrucciones ni cuánto tarda. Eso lo dirán el
// robot del prototipo (tarea 10) y el piloto.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as eco from '../sim/economia.js';
import { relojDePrueba } from '../nucleo/reloj.js';
import { REGLA_FIJA } from '../prototipo/escalones.js';
import { PARAMETROS as PARAMETROS_DEL_MOTOR } from '../dominio/motor.js';

const leer = (ruta) => JSON.parse(fs.readFileSync(new URL(ruta, import.meta.url), 'utf8'));
const proto = leer('../datos/prototipo.json');
const economia = leer('../datos/economia.json');
const mapaDeDestrezas = leer('../datos/mapa-destrezas.json');
const textosCalle = leer('../datos/textos-calle-1.json');

const MIN = 60;

// ---------------------------------------------------------------------------------------------
// Utilidades de la prueba
// ---------------------------------------------------------------------------------------------

/** La copia recortada de la economía, montada con la receta que cuenta «economia.comentario». */
function datosDelPrototipo() {
  const fuera = new Set(proto.economia.fuera);
  const copia = JSON.parse(JSON.stringify(economia));
  copia.calendario = JSON.parse(JSON.stringify(proto.economia.calendario));
  copia.lugares.lista = copia.lugares.lista.filter((o) => !fuera.has(o.id));
  copia.mejoras.lista = copia.mejoras.lista.filter((o) => !fuera.has(o.id));
  copia.cole.niveles = copia.cole.niveles.filter((o) => !fuera.has(o.id));
  return copia;
}

/** Recorre el archivo entero y llama a «ver» con la ruta y el valor de cada hoja. */
function recorrer(valor, ver, ruta = '') {
  if (Array.isArray(valor)) valor.forEach((v) => recorrer(v, ver, `${ruta}.#`));
  else if (valor && typeof valor === 'object') for (const [k, v] of Object.entries(valor)) recorrer(v, ver, ruta ? `${ruta}.${k}` : k, k);
  else ver(ruta, valor);
}

/** Todas las claves (nombres de campo) del archivo, estén donde estén. */
function todasLasClaves(valor, salida = new Set()) {
  if (Array.isArray(valor)) valor.forEach((v) => todasLasClaves(v, salida));
  else if (valor && typeof valor === 'object') for (const [k, v] of Object.entries(valor)) { salida.add(k); todasLasClaves(v, salida); }
  return salida;
}

const textoPorClave = new Map();
for (const t of textosCalle.textos) textoPorClave.set(t.clave, t);
for (const t of proto.textos.lista) textoPorClave.set(t.clave, t);

function texto(clave) {
  const t = textoPorClave.get(clave);
  assert.ok(t, `no existe el texto «${clave}» ni en datos/textos-calle-1.json ni en los del prototipo`);
  return t;
}

/**
 * Cuenta las palabras como dice datos/textos-calle-1.json: todo trozo separado por espacios
 * que tenga una letra o una cifra; los signos sueltos no cuentan; cada marcador {así} cuenta
 * por su tamaño máximo.
 */
function palabras(frase) {
  let total = 0;
  for (const trozo of frase.split(/\s+/)) {
    const marcador = /\{([^}]+)\}/.exec(trozo);
    if (marcador) {
      const tamano = textosCalle.marcadores[marcador[1]]?.palabras_max;
      assert.ok(Number.isInteger(tamano), `el marcador {${marcador[1]}} no tiene tamaño máximo en datos/textos-calle-1.json`);
      total += tamano;
    } else if (/[\p{L}\p{N}]/u.test(trozo)) total += 1;
  }
  return total;
}

function tope(tipo) {
  const n = textosCalle.reglas.tope_de_palabras[tipo];
  assert.ok(Number.isInteger(n), `el tipo de texto «${tipo}» no tiene tope en datos/textos-calle-1.json`);
  return n;
}

/** Todas las claves de texto que cita un paso del guion (con las que cambian según la tienda). */
function clavesDelPaso(paso) {
  const sueltas = [paso.instruccion, paso.boton, ...(paso.dice ?? [])].filter(Boolean);
  for (const c of paso.al_cumplirse ?? []) {
    if (typeof c === 'string') sueltas.push(c);
    else sueltas.push(...Object.values(c.segun_la_tienda));
  }
  return sueltas;
}

const guion = proto.parte_a.guion;
const tareas = proto.parte_a.tareas;
const tiendas = economia.inicio.tiendas_a_elegir;
const fase = (id) => proto.sesion.fases.find((f) => f.id === id);
const paso = (n) => proto.economia.calendario.semanas.find((s) => s.semana === n);
const catalogoEntero = eco.catalogo(economia).porId;

// =============================================================================================
describe('1. Los datos del prototipo no inventan nada', () => {
  it('cada bloque del archivo lleva su comentario', () => {
    for (const [clave, bloque] of Object.entries(proto)) {
      if (bloque && typeof bloque === 'object' && !Array.isArray(bloque)) {
        assert.ok(typeof bloque.comentario === 'string' && bloque.comentario.length > 40, `falta el comentario de «${clave}»`);
      }
    }
  });

  it('todas las obras que nombra existen en datos/economia.json', () => {
    const nombradas = [
      ...proto.economia.calendario.semanas.flatMap((s) => s.abre),
      ...proto.economia.fuera,
      ...proto.mapa.cajas.filter((c) => c.clase !== 'cole').map((c) => c.id),
      ...proto.mapa.cajas.flatMap((c) => (c.arreglos ?? []).map((a) => a.id)),
      ...proto.destrezas.gestion.botones.flatMap((b) => b.en),
      ...Object.keys(proto.destrezas.turnos),
      ...guion.flatMap((p) => [p.espera.obra, ...(p.espera.una_de ?? [])]).filter((id) => id && !['primera-tienda', 'otra-tienda'].includes(id)),
      ...proto.parte_b.barrio.hechas.filter((id) => !['primera-tienda', 'otra-tienda'].includes(id)),
      proto.parte_b.barrio.primera_tienda_si_no_eligio,
    ];
    assert.ok(nombradas.length > 40, 'la prueba ha recogido muy pocos nombres: ¿ha cambiado la forma del archivo?');
    for (const id of nombradas) assert.ok(catalogoEntero[id], `«${id}» no existe en datos/economia.json`);
  });

  it('entre las llaves de los tres pasos y lo que se deja fuera está el catálogo entero, sin repetir nada', () => {
    const repartidas = [...proto.economia.calendario.semanas.flatMap((s) => s.abre), ...proto.economia.fuera, ...economia.inicio.hechas];
    assert.equal(new Set(repartidas).size, repartidas.length, 'hay una obra repetida entre los pasos, «fuera» y lo que viene hecho');
    assert.deepEqual([...repartidas].sort(), Object.keys(catalogoEntero).sort());
  });

  it('las llaves de cada rato son las del plan (apartados 4.1 y 4.4)', () => {
    assert.deepEqual(paso(1).abre, ['panaderia', 'papeleria', 'cancela']);
    assert.deepEqual([...paso(2).abre].sort(), ['albero', 'fuente', 'huerto', 'naranjos', 'porche']);
    assert.deepEqual([...paso(3).abre].sort(), ['persianas', 'pista-pintada', 'reloj-de-la-fachada']);
    assert.equal(paso(3).abre.length, 3, 'el rato final lleva tres llaves');
    // El Aula es la llave corta del rato final (decisión 4 de Pablo, 30-11): un paso 4 solo para
    // quien llega con todo abierto. Lo demás del catálogo sigue fuera.
    assert.deepEqual(paso(4).abre, ['aula']);
    assert.equal(paso(4).fase, 'rato-final');
    assert.equal(proto.rato_final.llave_corta.semana, 4);
    assert.equal(proto.rato_final.llave_corta.obra, 'aula');
    assert.ok(!proto.economia.fuera.includes('aula'));
    assert.equal(proto.economia.calendario.semanas.length, 4);
  });

  it('cada parte juega en el paso del calendario que lleva su nombre', () => {
    for (const parte of [proto.parte_a, proto.parte_b, proto.rato_final]) {
      assert.equal(paso(parte.semana).fase, parte.fase, `${parte.fase} dice que juega en el paso ${parte.semana}`);
      assert.ok(Number.isInteger(fase(parte.fase).minutos), `la fase ${parte.fase} no tiene minutos`);
    }
  });

  it('no trae ningún precio, paga ni duración de obra: ni como campo, ni como número suelto, ni dentro de un texto', () => {
    // (a) Ningún campo con nombre de precio o de duración.
    const prohibidas = ['precio', 'precios', 'obra_min', 'minutos_de_obra', 'duracion', 'duracion_min', 'coste', 'cuesta', 'paga', 'descuento',
      'caja', 'caja_puesto', 'caja_tienda', 'caja_de_la_noche', 'chispas', 'chispas_por_acierto', 'minutos_por_chispa'];
    const claves = todasLasClaves(proto);
    for (const k of prohibidas) assert.ok(!claves.has(k), `el archivo tiene un campo «${k}»: eso va en datos/economia.json`);

    // (b) Todo número del archivo está en una lista corta de sitios permitidos. Quien añada un
    //     número tiene que venir aquí a decir qué es.
    const permitidos = [
      /^version$/,
      /^sesion\.puestos\.(desde|hasta)$/,
      /^sesion\.fases\.#\.minutos$/,
      /^economia\.calendario\.semanas\.#\.semana$/,
      /^economia\.calendario\.(tablon_desde_semana|papeles_de_tachon_desde_semana|pasos_por_semana)$/,
      /^escalones\.(empieza_en|minimo|maximo|suben_aciertos_seguidos|bajan_fallos_seguidos)$/,
      /^medida\.(respuesta_precipitada_ms|tope_sin_tocar_por_cuenta_seg|quieto_desde_seg)$/,
      /^parte_a\.semana$/,
      /^parte_a\.tareas\.[a-z-]+\.cuentas$/,
      /^parte_a\.tareas\.tres-clientes\.del_generador\.escalon$/,
      /^parte_a\.listas\.figuritas\.cuantas$/,
      /^parte_a\.objetivos\.(primer_acierto_antes_del_seg|primera_inauguracion_antes_del_seg)$/,
      /^parte_b\.semana$/,
      /^parte_b\.barrio\.(ladrillos|jornadas_jugadas)$/,
      /^rato_final\.semana$/,
      /^rato_final\.sin_cuentas\.(primera_caja_seg|caja_cada_seg|primera_luz_seg|luz_del_farol_cada_seg)$/,
      // Cuántas cajas de turno medio se reparten, cliente a cliente, en el rato sin cuentas
      // (decisión 4). Es un número de turnos, no una paga: la caja la calcula la economía.
      /^rato_final\.sin_cuentas\.turnos_medios_en_el_rato$/,
      /^rato_final\.llave_corta\.semana$/,
      // Los ajustes del piloto: el escalón al que se aplican y lo que se le pide al generador
      // (el factor más grande, lo más grande que cabe y el total más pequeño). No son precios.
      /^destrezas\.ajustes_del_piloto\.lista\.#\.escalon$/,
      /^destrezas\.ajustes_del_piloto\.lista\.#\.opciones\.(maximo|cabeMaximo|totalMinimo|llenasMaximo|hacenFaltaMinimo)$/,
      // Los números que no salen en el escalón 2 de las tablas del 3, el 4 y el 6 (decisión 7).
      /^destrezas\.ajustes_del_piloto\.lista\.#\.opciones\.sinFactores\.#$/,
    ];
    const numeros = [];
    recorrer(proto, (ruta, valor) => {
      if (typeof valor !== 'number') return;
      numeros.push(ruta);
      assert.ok(permitidos.some((p) => p.test(ruta)), `número sin permiso en «${ruta}»: ${valor}`);
      assert.ok(Number.isInteger(valor) && valor >= 0 && valor <= 9999, `«${ruta}» vale ${valor}`);
    });
    assert.ok(numeros.length >= 25, 'la prueba ha encontrado muy pocos números: ¿ha cambiado la forma del archivo?');

    // (c) Ningún texto de pantalla lleva cifras, y ninguna explicación dice lo que cuesta algo.
    for (const t of proto.textos.lista) assert.ok(!/\d/.test(t.texto), `«${t.clave}» lleva una cifra: ${t.texto}`);
    recorrer(proto, (ruta, valor) => {
      if (typeof valor !== 'string') return;
      assert.ok(!/\d+\s+ladrillos/.test(valor), `«${ruta}» dice una cantidad de ladrillos: los precios van en datos/economia.json`);
      assert.ok(!/\d+\s+minutos\s+de\s+obra/.test(valor), `«${ruta}» dice una duración de obra`);
    });
  });

  it('las partes A y B suman los minutos de una jornada de la economía, y la sesión es la del plan', () => {
    assert.equal(fase('parte-a').minutos + fase('parte-b').minutos, economia.jornada.minutos);
    assert.equal(fase('parte-b').minutos, 18, 'la parte B no se acorta (apartado 9.2 del plan)');
    assert.equal(fase('puertas').minutos, 5);
    assert.equal(fase('rato-final').minutos, 8);
    assert.deepEqual(proto.sesion.fases.map((f) => f.id), ['entrada', 'parte-a', 'parte-b', 'puertas', 'rato-final', 'monedas', 'enunciados', 'terminar']);
    assert.deepEqual(proto.sesion.puestos, { desde: 1, hasta: 10 });
  });

  it('el mapa tiene tres lugares donde se atiende, la Conserjería y el cole con sus ocho arreglos', () => {
    const lugares = proto.mapa.cajas.filter((c) => c.clase === 'lugar').map((c) => c.id);
    assert.deepEqual(lugares, ['panaderia', 'papeleria', 'huerto']);
    for (const id of lugares) assert.equal(catalogoEntero[id].tipo, 'lugar');
    assert.deepEqual(proto.mapa.cajas.filter((c) => c.clase !== 'lugar').map((c) => c.id), ['conserjeria', 'cole']);
    // El Aula nueva (la llave corta del rato final) va en el cole, «solo_con_llave»: es un lugar
    // de la economía, pero en el prototipo nadie atiende en ella.
    const filas = proto.mapa.cajas.find((c) => c.id === 'cole').arreglos;
    assert.deepEqual(filas.filter((a) => a.solo_con_llave).map((a) => a.id), [proto.rato_final.llave_corta.obra]);
    const arreglos = filas.filter((a) => !a.solo_con_llave).map((a) => a.id);
    for (const id of arreglos) assert.equal(catalogoEntero[id].tipo, 'arreglo', id);
    const conLlave = proto.economia.calendario.semanas.flatMap((s) => s.abre);
    assert.deepEqual([...arreglos].sort(), conLlave.filter((id) => catalogoEntero[id].tipo === 'arreglo').sort(), 'los arreglos del mapa son los que tienen llave en algún rato');
    // Todo lo que tiene llave se ve en alguna caja.
    for (const id of conLlave) assert.ok(lugares.includes(id) || filas.some((a) => a.id === id), `«${id}» tiene llave y no tiene caja`);
    for (const caja of proto.mapa.cajas) {
      for (const r of [caja, ...(caja.arreglos ?? [])]) assert.ok(r.rotulo && palabras(r.rotulo) <= tope('rotulo'), `rótulo de ${r.id}`);
      if (caja.quien !== null) assert.ok(textosCalle.quienes[caja.quien], `«${caja.quien}» no es nadie de datos/textos-calle-1.json`);
    }
    assert.deepEqual(Object.keys(proto.mapa.estados), ['dormido', 'con-llave', 'en-obras', 'por-inaugurar', 'abierto']);
    texto(proto.mapa.falta);
  });

  it('los números de la medida son los de las secciones 04 y 08', () => {
    assert.equal(proto.medida.respuesta_precipitada_ms, PARAMETROS_DEL_MOTOR.msPrecipitada);
    assert.equal(proto.medida.tope_sin_tocar_por_cuenta_seg, 90);
    assert.equal(proto.medida.quieto_desde_seg, 20);
  });
});

// =============================================================================================
describe('2. Las cinco destrezas y dónde sale cada una', () => {
  const D = proto.destrezas;
  const delMapa = (id) => mapaDeDestrezas.destrezas.find((d) => d.id === id);

  it('son las cinco del plan, existen en el mapa de destrezas y son de la primera calle', () => {
    assert.deepEqual(D.lista, ['filas-por-columnas', 'tablas-del-2-5-y-10', 'tablas-del-3-4-y-6', 'repartir-en-cajas-con-resto', 'sumar-y-restar-de-cabeza-hasta-100']);
    for (const id of D.lista) {
      const d = delMapa(id);
      assert.ok(d, `«${id}» no está en datos/mapa-destrezas.json`);
      assert.equal(d.primera_calle, true, id);
      assert.equal(d.escalones.length, 3, `${id} no tiene tres escalones`);
      assert.match(d.generador, /^actividades\/generadores\/.+\.js$/, id);
    }
  });

  it('las cinco usan solo las dos formas de responder del prototipo', () => {
    assert.deepEqual(D.formas_de_responder, ['teclear-numero', 'marcar-dibujo']);
    for (const id of D.lista) {
      const d = delMapa(id);
      for (const forma of [d.respuesta, ...d.respuestas_alternativas]) assert.ok(D.formas_de_responder.includes(forma), `${id} pide «${forma}»`);
    }
  });

  it('cada destreza sale donde dice el plan (apartado 4.3), que es donde la pone el mapa', () => {
    // La tabla del apartado 4.3, copiada a mano: destreza → dónde sale.
    const tabla = {
      'filas-por-columnas': { turnos: ['huerto', 'panaderia'], ronda: false, gestion: true },
      'tablas-del-2-5-y-10': { turnos: ['panaderia'], ronda: true, gestion: false },
      'tablas-del-3-4-y-6': { turnos: ['panaderia', 'papeleria'], ronda: true, gestion: false },
      'repartir-en-cajas-con-resto': { turnos: ['panaderia', 'papeleria'], ronda: false, gestion: true },
      'sumar-y-restar-de-cabeza-hasta-100': { turnos: [], ronda: true, gestion: false },
    };
    for (const id of D.lista) {
      const enTurnos = Object.keys(D.turnos).filter((lugar) => D.turnos[lugar].includes(id)).sort();
      assert.deepEqual(enTurnos, tabla[id].turnos, `turnos de ${id}`);
      assert.equal(D.ronda_de_obra.destrezas.includes(id), tabla[id].ronda, `ronda de ${id}`);
      assert.equal(D.gestion.botones.some((b) => b.destreza === id), tabla[id].gestion, `gestión de ${id}`);
    }
    // Y el mapa de destrezas lo permite: el lugar y la entrada están en su ficha.
    for (const [lugar, lista] of Object.entries(D.turnos)) {
      assert.equal(new Set(lista).size, lista.length, `destreza repetida en ${lugar}`);
      for (const id of lista) {
        assert.ok(delMapa(id).lugares.includes(lugar), `el mapa no pone ${id} en ${lugar}`);
        assert.ok(delMapa(id).entradas.includes('turno'), `${id} no es de turno`);
      }
    }
    for (const id of D.ronda_de_obra.destrezas) {
      assert.ok(delMapa(id).lugares.includes(D.ronda_de_obra.lugar) && delMapa(id).entradas.includes('ronda'), `ronda: ${id}`);
    }
    for (const boton of D.gestion.botones) {
      assert.ok(delMapa(boton.destreza).lugares.includes(D.gestion.lugar) && delMapa(boton.destreza).entradas.includes('gestion'), `gestión: ${boton.destreza}`);
      assert.equal(texto(boton.boton).tipo, 'boton');
    }
  });

  it('los turnos son de los tres lugares del mapa y el Huerto tiene una sola destreza', () => {
    assert.deepEqual(Object.keys(D.turnos), proto.mapa.cajas.filter((c) => c.clase === 'lugar').map((c) => c.id));
    assert.deepEqual(D.turnos.huerto, ['filas-por-columnas']);
  });

  it('los botones «Lo calculo yo» no salen en la parte A ni en una obra sin llave', () => {
    const conBoton = D.gestion.botones.flatMap((b) => b.en);
    assert.equal(new Set(conBoton).size, conBoton.length);
    const deLaParteA = paso(1).abre;
    const deDespues = [...paso(2).abre, ...paso(3).abre];
    for (const id of conBoton) {
      assert.ok(!deLaParteA.includes(id), `«${id}» es de la parte A, que va guiada`);
      assert.ok(deDespues.includes(id), `«${id}» no tiene llave en la parte B ni en el rato final`);
    }
  });

  it('la regla de los escalones es la del plan y la misma que lleva prototipo/escalones.js', () => {
    const { comentario, ...numeros } = proto.escalones;
    assert.ok(comentario.length > 40);
    assert.deepEqual(numeros, { empieza_en: 1, minimo: 1, maximo: 3, suben_aciertos_seguidos: 3, bajan_fallos_seguidos: 2 });
    assert.deepEqual(numeros, { ...REGLA_FIJA });
  });
});

// =============================================================================================
describe('3. Los textos', () => {
  it('los textos propios del prototipo tienen clave única, que empieza por «p0.» y no pisa ninguna de la calle', () => {
    const claves = proto.textos.lista.map((t) => t.clave);
    assert.equal(new Set(claves).size, claves.length);
    const deLaCalle = new Set(textosCalle.textos.map((t) => t.clave));
    for (const t of proto.textos.lista) {
      assert.match(t.clave, /^p0\.[a-z0-9_.]+$/);
      assert.ok(!deLaCalle.has(t.clave), `«${t.clave}» ya existe en datos/textos-calle-1.json`);
      assert.ok(textosCalle.quienes[t.quien], `«${t.quien}» no es nadie de datos/textos-calle-1.json`);
    }
  });

  it('ningún texto propio pasa de doce palabras (seis en un botón)', () => {
    for (const t of proto.textos.lista) {
      const n = palabras(t.texto);
      assert.ok(n >= 1 && n <= tope(t.tipo), `«${t.clave}» tiene ${n} palabras y su tope es ${tope(t.tipo)}: ${t.texto}`);
      assert.ok(n <= 12, t.clave);
    }
  });

  it('ningún texto propio anuncia la operación, pide un alias ni lleva marcadores', () => {
    for (const t of proto.textos.lista) {
      assert.ok(!/\b(sumar?|restar?|multiplicar?|dividir|divide|veces)\b/i.test(t.texto), `«${t.clave}» anuncia la operación: ${t.texto}`);
      assert.ok(!/[+×÷*=]/.test(t.texto), `«${t.clave}» lleva un signo de operación`);
      assert.ok(!/alias|carn[eé]|nombre y apellidos|c[oó]mo te llamas/i.test(t.texto), `«${t.clave}» pide un dato personal`);
      assert.ok(!/[{}]/.test(t.texto), `«${t.clave}» lleva un marcador`);
    }
  });

  it('todos los textos propios se usan en algún sitio del archivo', () => {
    const { textos, ...resto } = proto;
    const citadas = new Set();
    recorrer(resto, (ruta, valor) => { if (typeof valor === 'string') citadas.add(valor); });
    for (const t of textos.lista) assert.ok(citadas.has(t.clave), `nadie usa «${t.clave}»`);
  });

  it('todas las claves que se citan existen, y ninguna es de alias ni de carné', () => {
    const citadas = [];
    recorrer(proto, (ruta, valor) => { if (typeof valor === 'string' && /^(c1|p0)\.[a-z0-9_.]+$/.test(valor)) citadas.push([ruta, valor]); });
    assert.ok(citadas.length > 50, 'la prueba ha recogido muy pocas claves: ¿ha cambiado la forma del archivo?');
    for (const [ruta, clave] of citadas) {
      if (ruta.startsWith('textos.')) continue;
      const t = texto(clave);
      assert.ok(!/alias|carne/.test(clave), `«${clave}» (en ${ruta}) es del alias o del carné, que el prototipo no tiene`);
      assert.ok(!t.texto.includes('{alias}'), `«${clave}» (en ${ruta}) lleva el alias dentro`);
      assert.ok(palabras(t.texto) <= tope(t.tipo), `«${clave}» pasa de su tope`);
    }
  });
});

// =============================================================================================
describe('4. El guion de la parte A', () => {
  it('cada paso tiene su nombre, una sola instrucción y una acción de las que el archivo explica', () => {
    const ids = guion.map((p) => p.id);
    assert.equal(new Set(ids).size, ids.length, 'hay dos pasos con el mismo nombre');
    for (const p of guion) {
      assert.equal(typeof p.instruccion, 'string', `el paso ${p.id} no tiene instrucción`);
      assert.ok(['bocadillo', 'boton', 'rotulo', 'lo-siguiente'].includes(p.en), `paso ${p.id}: «en» vale ${p.en}`);
      assert.ok(Object.keys(proto.parte_a.acciones).includes(p.espera.accion), `paso ${p.id}: acción «${p.espera.accion}» sin explicar`);
      assert.match(p.minuto_del_concepto, /^\d:\d\d$/);
      assert.ok(p.se_ve.length > 10, `el paso ${p.id} no dice qué se ve`);
      if (p.espera.accion === 'tarea') assert.ok(tareas[p.espera.tarea], `paso ${p.id}: no existe la tarea «${p.espera.tarea}»`);
      if (p.espera.accion === 'elegir') assert.ok(proto.parte_a.listas[p.espera.lista], `paso ${p.id}: no existe la lista «${p.espera.lista}»`);
    }
  });

  it('cada instrucción tiene doce palabras como mucho, y los bocadillos que la acompañan también', () => {
    let instrucciones = 0;
    for (const p of guion) {
      const t = texto(p.instruccion);
      const n = palabras(t.texto);
      assert.ok(n >= 1 && n <= 12, `la instrucción del paso ${p.id} tiene ${n} palabras: ${t.texto}`);
      instrucciones += 1;
      for (const clave of clavesDelPaso(p)) {
        const acompana = texto(clave);
        assert.ok(palabras(acompana.texto) <= 12, `«${clave}» (paso ${p.id}) tiene más de doce palabras: ${acompana.texto}`);
      }
    }
    assert.equal(instrucciones, guion.length);
  });

  it('la instrucción se enseña donde toca: los bocadillos los dice alguien y los botones caben en un botón', () => {
    for (const p of guion) {
      const t = texto(p.instruccion);
      if (p.en === 'bocadillo') assert.equal(t.tipo, 'bocadillo', `paso ${p.id}`);
      if (p.en === 'boton') assert.equal(t.tipo, 'boton', `paso ${p.id}`);
      if (p.boton) assert.equal(texto(p.boton).tipo, 'boton', `paso ${p.id}`);
    }
  });

  it('sigue el orden del plan: nada de alias, la mano una sola vez y la figurita después de la primera inauguración', () => {
    assert.deepEqual(guion.map((p) => p.id), ['empezar', 'luz', 'elegir-tienda', 'primera-cuenta', 'inaugurar-tienda', 'tres-clientes',
      'comprar-cancela', 'primera-ronda', 'figurita', 'nombre-del-cole', 'esperar-cancela', 'abrir-cancela', 'timbre-corto']);
    assert.deepEqual(guion.filter((p) => p.mano).map((p) => p.id), ['primera-cuenta'], 'la mano señala solo el primer bocadillo');
    assert.ok(!guion.some((p) => /alias|carne/.test(JSON.stringify(p))), 'el prototipo no pide alias ni enseña carné');
    // Antes de la primera compra solo hay dos pulsaciones: «Empezar» y la luz.
    assert.deepEqual(guion.slice(0, guion.findIndex((p) => p.espera.accion === 'comprar')).map((p) => p.espera.accion), ['pulsar', 'pulsar']);
    assert.deepEqual(guion.find((p) => p.id === 'elegir-tienda').espera.una_de, tiendas);
  });

  it('las tres tareas guiadas dan las nueve respuestas del concepto y se pagan con reglas de la economía', () => {
    const { comentario, ...lasTres } = tareas;
    assert.deepEqual(Object.keys(lasTres), ['primera-cuenta', 'tres-clientes', 'primera-ronda']);
    assert.equal(Object.values(lasTres).reduce((n, t) => n + t.cuentas, 0), 9, 'unas nueve respuestas en cinco minutos (concepto, 2.4)');
    assert.equal(lasTres['primera-ronda'].cuentas, economia.ronda_de_obra.cuentas);
    for (const [id, t] of Object.entries(lasTres)) {
      assert.ok(['turno', 'ronda'].includes(t.clase), id);
      assert.equal(t.llega_por, 'guiado', id);
      if (t.chispas_como !== null) assert.ok(eco.chispasPorAcierto(economia, t.chispas_como) >= 1, id);
      assert.equal(typeof t.mueve_los_escalones, 'boolean', id);
    }
    // La misión de tres clientes no da chispas y cobra la paga que dice la economía.
    assert.equal(lasTres['tres-clientes'].chispas_como, null);
    assert.equal(lasTres['tres-clientes'].cobra, 'mision_tres_clientes');
    assert.ok(economia.inicio.mision_tres_clientes_paga > 0);
    assert.equal(lasTres['tres-clientes'].del_generador.escalon, proto.escalones.empieza_en);
  });

  it('las cuentas fijas están escritas en datos/textos-calle-1.json, con su respuesta, y se teclean', () => {
    const repasadas = new Map(textosCalle.otras_cuentas_repasadas.map((c) => [c.de, c]));
    for (const tienda of tiendas) {
      const fija = tareas['primera-cuenta'].fija[tienda];
      assert.ok(fija, `falta la primera cuenta de ${tienda}`);
      const t = texto(fija.clave);
      assert.equal(t.tipo, 'tarea');
      assert.match(t.respuesta, /^\d+$/, `${fija.clave} no tiene una respuesta que se pueda teclear`);
      assert.ok(t.formas_id.includes(tareas['primera-cuenta'].forma), fija.clave);
      assert.equal(t.variante, tienda, fija.clave);
      assert.equal(repasadas.get(fija.clave).valor, Number(t.respuesta), `la cuenta repasada de ${fija.clave} no da su respuesta`);
      assert.equal(texto(fija.al_acertar).quien, t.quien);
      // Si no sale a la primera, la de repuesto es de una destreza que el prototipo pone en esa tienda.
      const repuesto = tareas['primera-cuenta'].si_no_sale_a_la_primera.destreza_del_repuesto[tienda];
      assert.ok(proto.destrezas.turnos[tienda].includes(repuesto), `${repuesto} no sale en ${tienda}`);
    }
    const ronda = textosCalle[tareas['primera-ronda'].fija.lista];
    assert.equal(ronda.length, tareas['primera-ronda'].cuentas);
    for (const c of ronda) {
      // «5 + 5», «10 − 2»: se vuelve a calcular aquí, por otro camino.
      const m = /^(\d+) ([+−]) (\d+)$/.exec(c.cuenta);
      assert.ok(m, `no se entiende la cuenta «${c.cuenta}»`);
      const valor = m[2] === '+' ? Number(m[1]) + Number(m[3]) : Number(m[1]) - Number(m[3]);
      assert.equal(valor, c.respuesta, c.cuenta);
      assert.ok(valor >= 0 && valor <= 100);
    }
    for (const id of ['primera-cuenta', 'primera-ronda']) {
      assert.ok(proto.destrezas.lista.includes(tareas[id].destreza), id);
      assert.equal(tareas[id].mueve_los_escalones, false, `${id}: las cuentas fijas no salen de un generador`);
    }
  });

  it('las listas para elegir existen: seis figuritas y los nombres de colegio de la calle', () => {
    assert.equal(proto.parte_a.listas.figuritas.cuantas, 6);
    const nombres = textosCalle.listas[proto.parte_a.listas.nombres_de_colegio.lista];
    assert.ok(Array.isArray(nombres) && nombres.length >= 6);
    assert.ok(!('alias' in proto.parte_a.listas) && !('alias_de_delegado' in proto.parte_a.listas));
  });

  it('los objetivos son los del concepto: primer acierto antes del minuto 1 e inauguración antes del 2', () => {
    assert.equal(proto.parte_a.objetivos.primer_acierto_antes_del_seg, 1 * MIN);
    assert.equal(proto.parte_a.objetivos.primera_inauguracion_antes_del_seg, 2 * MIN);
  });
});

// =============================================================================================
// Jugar el guion con las reglas de verdad. No es el robot del prototipo (tarea 10): es un
// intérprete mínimo que recorre los pasos y le pide a la economía lo que cada uno dice. Sirve
// para saber que el guion, tal como está escrito en los datos, no pide nada que la economía
// rechace. Los segundos que tarda cada cosa son los del robot de la sección 01.
// =============================================================================================

const RITMO = { pulsar: 10, comprar: 20, llegar_a_la_tarea: 15, inaugurar: 40, elegir: 10 };
// Segundos por cuenta de cada tarea guiada: los tiempos fijos con que la simulación de la
// sección 01 juega esa parte (10 la primera cuenta, 60 los tres clientes y 60 la ronda de cinco).
const SEG_POR_CUENTA = { 'primera-cuenta': 10, 'tres-clientes': 20, 'primera-ronda': 12 };

function jugarLaParteA(datos, tienda, { acierta = true } = {}) {
  const reloj = relojDePrueba(0);
  const diario = { primer_acierto: null, primera_inauguracion: null, compras: [], inauguradas: [], rechazos: [], pasos: [], respuestas: 0 };
  let partida = eco.crearPartida(datos);
  let abierta = false;
  const otra = tiendas.find((t) => t !== tienda);
  const obraDe = (id) => (id === 'primera-tienda' ? tienda : id === 'otra-tienda' ? otra : id);
  const t = () => (abierta ? partida.jornada.segundos : 0);
  const pasar = (segundos) => {
    for (let i = 0; i < segundos; i++) {
      reloj.avanzar(1000);
      if (abierta) partida = eco.ponerAlDia(partida, datos, reloj.ahoraMs()).partida;
    }
  };
  const sinTiempo = () => abierta && eco.segundosDeJornadaQueQuedan(partida) <= 0;

  for (const p of guion) {
    if (sinTiempo() && p.id !== 'timbre-corto') { diario.pasos.push(`${p.id}: sin tiempo`); continue; }
    const e = p.espera;
    if (e.accion === 'pulsar') {
      // El timbre corto suena al llegar a su paso: el rato hasta pulsar «Seguir» ya no cuenta.
      if (e.boton === 'seguir') partida = eco.tocarElTimbre(partida).partida;
      pasar(RITMO.pulsar);
      if (e.boton === 'empezar') {
        partida = eco.abrirJornada(partida, datos, { semana: proto.parte_a.semana, minutos: fase('parte-a').minutos }).partida;
        partida = eco.ponerAlDia(partida, datos, reloj.ahoraMs()).partida;
        abierta = true;
      }
    } else if (e.accion === 'comprar') {
      pasar(RITMO.comprar);
      const id = e.una_de ? tienda : obraDe(e.obra);
      const r = eco.comprar(partida, datos, id, proto.parte_a.semana);
      if (!r.ok) diario.rechazos.push(`${p.id}: ${id} (${r.motivo})`);
      else diario.compras.push({ id, t: t(), minutos: r.eventos[0].minutos });
      partida = r.partida;
    } else if (e.accion === 'tarea') {
      const tarea = tareas[e.tarea];
      pasar(RITMO.llegar_a_la_tarea);
      for (let i = 0; i < tarea.cuentas; i++) {
        pasar(SEG_POR_CUENTA[e.tarea]);
        diario.respuestas += 1;
        if (!acierta) continue;
        if (diario.primer_acierto === null) diario.primer_acierto = t();
        if (tarea.chispas_como !== null) partida = eco.anotarAcierto(partida, datos, tarea.chispas_como).partida;
      }
      if (tarea.cobra === 'mision_tres_clientes') partida = eco.cobrarMisionDeTresClientes(partida, datos).partida;
      else assert.equal(tarea.cobra, null, `la tarea ${e.tarea} cobra algo que la prueba no conoce`);
    } else if (e.accion === 'inaugurar' || e.accion === 'obra-terminada') {
      const id = obraDe(e.obra);
      while (!partida.hechas.includes(id) && !sinTiempo()) pasar(1); // quien no ha acertado espera mirando
      if (e.accion === 'inaugurar' && partida.por_inaugurar.includes(id)) {
        partida = eco.inaugurar(partida, id);
        diario.inauguradas.push({ id, t: t() });
        if (diario.primera_inauguracion === null) diario.primera_inauguracion = t();
        pasar(RITMO.inaugurar);
      }
    } else if (e.accion === 'elegir') {
      pasar(RITMO.elegir);
    } else {
      assert.fail(`la prueba no sabe jugar la acción «${e.accion}»`);
    }
    diario.pasos.push(p.id);
  }
  return { partida, diario, segundos: partida.jornada.segundos };
}

describe('5. El guion de la parte A, jugado con las reglas de la economía', () => {
  const datos = datosDelPrototipo();

  for (const tienda of tiendas) {
    it(`empezando por la ${tienda}: ninguna compra se rechaza y se inauguran la tienda y la cancela antes del tope`, () => {
      const { partida, diario, segundos } = jugarLaParteA(datos, tienda);
      assert.deepEqual(diario.rechazos, []);
      assert.deepEqual(diario.pasos, guion.map((p) => p.id), 'se han jugado todos los pasos, en orden');
      assert.deepEqual(diario.compras.map((c) => c.id), [tienda, 'cancela']);
      assert.deepEqual(diario.inauguradas.map((i) => i.id), [tienda, 'cancela']);
      assert.equal(diario.respuestas, 9);
      assert.equal(partida.primera_tienda, tienda);
      assert.ok(partida.hechas.includes(tienda) && partida.hechas.includes('cancela'));
      assert.deepEqual(partida.por_inaugurar, []);
      assert.deepEqual(partida.obras, []);
      assert.equal(partida.jornada.abierta, false, 'la parte A acaba con su timbre');
      // La cancela se abre antes del tope de la parte A, y ahí se para su reloj.
      const cancela = diario.inauguradas[1].t;
      assert.ok(cancela < fase('parte-a').minutos * MIN, `la cancela se abre en el segundo ${cancela}`);
      assert.ok(segundos < fase('parte-a').minutos * MIN, `la parte A ha durado ${segundos} s`);
      // La primera tienda es la obra corta del primer día, no la normal.
      assert.equal(diario.compras[0].minutos, economia.inicio.obra_primera_tienda_min);
      assert.equal(diario.compras[1].minutos, eco.obraDelCatalogo(economia, 'cancela').obra_min);
    });

    it(`empezando por la ${tienda}: el primer acierto termina la obra y los ladrillos llegan justos para la cancela`, () => {
      const { partida, diario } = jugarLaParteA(datos, tienda);
      // El primer acierto y la primera inauguración caen a la vez: las chispas terminan la obra.
      assert.equal(diario.primera_inauguracion, diario.primer_acierto);
      // Las cuentas de los ladrillos, hechas aquí con los números de la economía.
      const precioTienda = eco.obraDelCatalogo(economia, tienda).precio;
      const precioCancela = eco.obraDelCatalogo(economia, 'cancela').precio;
      const esperados = economia.inicio.ladrillos - precioTienda + economia.inicio.mision_tres_clientes_paga - precioCancela;
      assert.ok(esperados >= 0, 'con la paga de la misión no llega para la cancela');
      assert.equal(partida.ladrillos, esperados);
    });

    it(`empezando por la ${tienda}: al ritmo del robot de la sección 01, los dos objetivos del concepto se cumplen`, () => {
      const { diario } = jugarLaParteA(datos, tienda);
      assert.ok(diario.primer_acierto < proto.parte_a.objetivos.primer_acierto_antes_del_seg, `primer acierto en el segundo ${diario.primer_acierto}`);
      assert.ok(diario.primera_inauguracion < proto.parte_a.objetivos.primera_inauguracion_antes_del_seg, `primera inauguración en el segundo ${diario.primera_inauguracion}`);
    });
  }

  it('quien no acierta ninguna cuenta también llega al final: nada se rechaza y el timbre suena igual', () => {
    const { partida, diario } = jugarLaParteA(datos, 'panaderia', { acierta: false });
    assert.deepEqual(diario.rechazos, []);
    assert.equal(diario.primer_acierto, null);
    // La tienda termina sola, a su hora; la cancela no cabe mirando en lo que queda de parte A.
    assert.deepEqual(diario.inauguradas.map((i) => i.id), ['panaderia']);
    assert.equal(partida.jornada.abierta, false);
    assert.equal(partida.jornada.segundos, fase('parte-a').minutos * MIN);
  });

  it('los datos recortados dejan fuera el Aula, las mejoras y los niveles, y no tocan ningún precio', () => {
    const cat = eco.catalogo(datos).porId;
    for (const id of proto.economia.fuera) {
      if (id === 'solar') continue; // la economía lo lee siempre: se queda, cerrado por falta de llave
      assert.equal(cat[id], undefined, `«${id}» sigue en el catálogo recortado`);
    }
    const partida = eco.abrirJornada(eco.crearPartida(datos), datos, { semana: 3 }).partida;
    assert.equal(eco.estadoDeObra(partida, datos, 'solar', 3).falta, 'llave');
    for (const [id, obra] of Object.entries(cat)) {
      assert.equal(obra.precio, catalogoEntero[id].precio, `precio de ${id}`);
      assert.equal(obra.obra_min, catalogoEntero[id].obra_min, `minutos de ${id}`);
    }
    for (const bloque of ['jornada', 'inicio', 'chispas', 'farol', 'turnos', 'ronda_de_obra', 'gestion', 'tope_de_paga', 'caja_de_la_noche', 'adelanto_de_la_noche', 'almacen', 'arreglos']) {
      assert.deepEqual(datos[bloque], economia[bloque], `el bloque «${bloque}» ha cambiado al recortar`);
    }
  });

  it('en la parte A solo tienen llave las dos tiendas y la cancela', () => {
    const partida = eco.abrirJornada(eco.crearPartida(datos), datos, { semana: proto.parte_a.semana, minutos: fase('parte-a').minutos }).partida;
    assert.deepEqual(eco.obrasDisponibles(partida, datos, proto.parte_a.semana).map((o) => o.id).sort(), ['cancela', 'panaderia', 'papeleria']);
  });
});

// =============================================================================================
/** Monta el barrio preparado de la parte B como dice «parte_b.comentario». */
function barrioDeLaParteB(datos, primera) {
  const otra = tiendas.find((t) => t !== primera);
  const B = proto.parte_b;
  const partida = eco.crearPartida(datos);
  for (const id of B.barrio.hechas) partida.hechas.push(id === 'primera-tienda' ? primera : id === 'otra-tienda' ? otra : id);
  partida.primera_tienda = primera;
  partida.ladrillos = B.barrio.ladrillos;
  partida.jornadas_jugadas = B.barrio.jornadas_jugadas;
  return eco.abrirJornada(partida, datos, { semana: B.semana, minutos: fase(B.fase).minutos });
}

describe('6. El barrio preparado de la parte B', () => {
  const datos = datosDelPrototipo();
  const B = proto.parte_b;

  it('es el del plan: las dos tiendas y la cancela hechas, y 230 ladrillos', () => {
    assert.deepEqual(B.barrio.hechas, ['primera-tienda', 'cancela', 'otra-tienda']);
    assert.equal(B.barrio.ladrillos, 230);
    assert.equal(B.barrio.jornadas_jugadas, 1);
    assert.ok(tiendas.includes(B.barrio.primera_tienda_si_no_eligio));
  });

  for (const primera of tiendas) {
    it(`con la ${primera} como primera tienda: la caja de la noche la calcula la economía y son los 50 del plan`, () => {
      const { partida, eventos } = barrioDeLaParteB(datos, primera);
      const caja = eventos.find((e) => e.tipo === 'caja-de-la-noche');
      assert.ok(caja, 'al abrir la parte B no hay caja de la noche');
      // Por otro camino: los vecinos más las dos tiendas, con los números de datos/economia.json.
      const esperada = economia.caja_de_la_noche.vecinos + 2 * economia.caja_de_la_noche.por_tienda_abierta;
      assert.equal(caja.total, esperada);
      assert.equal(caja.total, 50, 'el plan dice 50: 30 de los vecinos y 10 de cada tienda');
      assert.equal(partida.jornada.caja_de_la_noche, esperada);
      assert.equal(partida.primera_tienda, primera, 'la tienda elegida en la parte A sigue siendo la primera');
      assert.equal(partida.hechas[1], primera);
      assert.equal(partida.jornada.duracion_seg, 18 * MIN);
      assert.equal(partida.nivel_cole, 1);
      assert.equal(eco.cuadrillas(partida, datos), 1, 'una sola obra a la vez');
      // Sin obra en marcha, Reme regala un arreglo pequeño: es la línea de recordatorio de la entrada.
      assert.ok(eventos.some((e) => e.tipo === 'regalo-de-reme'));
      assert.ok(B.entrada.orden.includes('c1.vuelta.sin_obra') && B.entrada.orden.includes('c1.vuelta.caja'));
    });
  }

  it('las llaves nuevas son el Huerto, la fuente, el porche, el albero y los naranjos, y nada más', () => {
    const { partida } = barrioDeLaParteB(datos, 'panaderia');
    assert.deepEqual(eco.obrasDisponibles(partida, datos, B.semana).map((o) => o.id).sort(), [...paso(2).abre].sort());
    for (const id of paso(3).abre) assert.equal(eco.estadoDeObra(partida, datos, id, B.semana).falta, 'llave', `${id} ya tiene llave en la parte B`);
  });

  it('nada más recoger la caja se puede comprar el Huerto, y hay más de una compra posible', () => {
    let { partida } = barrioDeLaParteB(datos, 'papeleria');
    assert.equal(eco.puedeComprar(partida, datos, 'huerto', B.semana).ok, false, 'sin recoger la caja el Huerto no debería llegar');
    partida = eco.recogerCajaDeLaNoche(partida, datos).partida;
    assert.equal(partida.ladrillos, B.barrio.ladrillos + 50);
    const posibles = eco.obrasDisponibles(partida, datos, B.semana).filter((o) => eco.puedeComprar(partida, datos, o.id, B.semana).ok);
    assert.ok(posibles.some((o) => o.id === 'huerto'));
    assert.ok(posibles.length >= 2, 'el primer momento de compra tiene que ser una decisión');
    const r = eco.comprar(partida, datos, 'huerto', B.semana);
    assert.equal(r.ok, true);
    assert.equal(r.partida.obras[0].total_seg, eco.obraDelCatalogo(economia, 'huerto').obra_min * MIN);
    // Con una sola cuadrilla, mientras dura el Huerto no se puede comprar otra cosa.
    assert.equal(eco.puedeComprar(r.partida, datos, 'fuente', B.semana).motivo, 'sin-cuadrilla');
  });

  it('quien compra el Huerto en el minuto 1:20 y solo mira no lo inaugura: al timbre le faltan unos 7 minutos', () => {
    const reloj = relojDePrueba(0);
    let { partida } = barrioDeLaParteB(datos, 'panaderia');
    partida = eco.recogerCajaDeLaNoche(partida, datos).partida;
    partida = eco.ponerAlDia(partida, datos, reloj.ahoraMs()).partida;
    let timbre = false;
    for (let s = 1; s <= 18 * MIN; s++) {
      reloj.avanzar(1000);
      if (s === 80) partida = eco.comprar(partida, datos, 'huerto', B.semana).partida;
      const r = eco.ponerAlDia(partida, datos, reloj.ahoraMs());
      partida = r.partida;
      if (r.eventos.some((e) => e.tipo === 'timbre')) timbre = true;
    }
    assert.equal(timbre, true);
    assert.ok(!partida.hechas.includes('huerto'));
    const faltan = partida.obras.find((o) => o.id === 'huerto').restante_seg / MIN;
    assert.ok(faltan > 7 && faltan < 8, `al Huerto le faltan ${faltan.toFixed(2)} minutos`);
  });

  it('los textos de la entrada existen y están en el orden del plan: Reme, la caja y las llaves', () => {
    assert.deepEqual(B.entrada.orden, ['p0.b.rotulo.salto', 'p0.b.reme.vuelta', 'c1.vuelta.sin_obra', 'c1.vuelta.caja', 'p0.b.reme.llaves']);
    for (const clave of [...B.entrada.orden, ...B.al_timbre]) texto(clave);
  });
});

// =============================================================================================
describe('7. El rato final y las tres puertas', () => {
  const datos = datosDelPrototipo();
  const F = proto.rato_final;

  // Una parte B corta y sin sorpresas: compra el Huerto, mira y suena el timbre.
  function despuesDeLaParteB() {
    let { partida } = barrioDeLaParteB(datos, 'panaderia');
    partida = eco.recogerCajaDeLaNoche(partida, datos).partida;
    partida = eco.comprar(partida, datos, 'huerto', proto.parte_b.semana).partida;
    partida = eco.avanzar(partida, datos, 18 * MIN).partida;
    return eco.tocarElTimbre(partida).partida;
  }

  it('se abre como una jornada nueva de ocho minutos, con sus tres llaves', () => {
    assert.equal(F.se_abre_como, 'jornada-nueva');
    const antes = despuesDeLaParteB();
    const { partida, eventos } = eco.abrirJornada(antes, datos, { semana: F.semana, minutos: fase(F.fase).minutos });
    assert.equal(partida.jornada.abierta, true);
    assert.equal(partida.jornada.duracion_seg, 8 * MIN);
    assert.equal(partida.jornada.numero, antes.jornada.numero + 1);
    assert.ok(eventos.some((e) => e.tipo === 'caja-de-la-noche'), 'el rato final empieza con su caja de la noche');
    const conLlave = eco.catalogo(datos).lista.filter((o) => eco.estadoDeObra(partida, datos, o.id, F.semana).falta !== 'llave').map((o) => o.id);
    for (const id of paso(3).abre) assert.ok(conLlave.includes(id), `${id} no tiene llave en el rato final`);
    // El adelanto de Reme es regla de la economía: el Huerto que quedó en marcha avanza.
    const huertoAntes = antes.obras.find((o) => o.id === 'huerto').restante_seg;
    const huertoDespues = partida.obras.find((o) => o.id === 'huerto')?.restante_seg ?? 0;
    assert.equal(huertoAntes - huertoDespues, Math.min(huertoAntes, economia.adelanto_de_la_noche.minutos * MIN));
  });

  it('los puestos impares siguen con cuentas y los pares pasan a sin cuentas', () => {
    assert.deepEqual(F.variante_por_puesto, { impar: 'con-cuentas', par: 'sin-cuentas' });
    assert.deepEqual(Object.keys(F.entrada), ['con-cuentas', 'sin-cuentas']);
    for (const clave of Object.values(F.entrada).flat()) texto(clave);
    assert.equal(F.entrada['con-cuentas'][0], F.entrada['sin-cuentas'][0], 'los dos grupos oyen lo mismo de las llaves nuevas');
  });

  it('en la variante sin cuentas la caja que deja cada tienda la calcula la economía: la de un turno medio', () => {
    const S = F.sin_cuentas;
    assert.equal(S.provisional, false, 'los dos ritmos ya los ajustó la tarea 15 (pruebas/rato-final.test.js)');
    assert.equal(S.turno_medio.length, economia.turnos.clientes_normal);
    const partida = eco.abrirJornada(despuesDeLaParteB(), datos, { semana: F.semana, minutos: fase(F.fase).minutos }).partida;
    const caja = eco.cajaDelTurno(partida, datos, { lugar: 'panaderia', resultados: S.turno_medio });
    // Por otro camino: cuatro clientes enteros y uno a medias, sobre la caja de una tienda abierta.
    const aLaPrimera = S.turno_medio.filter((r) => r === 'primera').length;
    const corregidos = S.turno_medio.length - aLaPrimera;
    const sinRedondear = (economia.turnos.caja_tienda * (aLaPrimera + corregidos * economia.turnos.parte_del_corregido)) / S.turno_medio.length;
    assert.equal(caja.ladrillos, Math.floor(sinRedondear / economia.turnos.redondeo + 0.5) * economia.turnos.redondeo);
    assert.equal(caja.ladrillos, 45, 'el plan dice 45 ladrillos (apartado 4.4)');
    // Desde la decisión 4 de Pablo (30-11), cada caja es la de un cliente: los clientes de dos
    // turnos medios (los mismos ladrillos que las dos cajas de turno de antes), una cada poco.
    assert.equal(S.turnos_medios_en_el_rato, 2, 'los mismos ladrillos que las dos cajas de turno de antes');
    assert.ok(S.caja_cada_seg < MIN, 'más seguidas: menos de un minuto entre caja y caja');
    assert.ok(S.primera_caja_seg <= S.caja_cada_seg, 'la primera caja no llega más tarde que las demás');
    assert.ok(S.primera_luz_seg < S.luz_del_farol_cada_seg, 'la primera luz llega antes que las demás');
    assert.ok(S.luz_del_farol_cada_seg >= 10 && S.luz_del_farol_cada_seg <= 60);
    assert.equal(texto(S.boton_recoger).tipo, 'boton');
  });

  it('las tres puertas salen en los seis órdenes posibles, y dos puestos vecinos nunca ven el mismo', () => {
    const P = proto.puertas;
    const ids = P.lista.map((p) => p.id);
    assert.deepEqual(ids, ['decorar', 'album', 'operaciones']);
    assert.equal(P.ordenes.length, 6);
    assert.equal(new Set(P.ordenes.map((o) => o.join('>'))).size, 6, 'hay dos órdenes iguales');
    for (const orden of P.ordenes) assert.deepEqual([...orden].sort(), [...ids].sort());
    const ordenDelPuesto = (n) => P.ordenes[(n - 1) % P.ordenes.length];
    for (let n = proto.sesion.puestos.desde; n < proto.sesion.puestos.hasta; n++) {
      assert.notDeepEqual(ordenDelPuesto(n), ordenDelPuesto(n + 1), `los puestos ${n} y ${n + 1} ven el mismo orden`);
      assert.notEqual(ordenDelPuesto(n)[0], ordenDelPuesto(n + 1)[0], `los puestos ${n} y ${n + 1} tienen la misma puerta delante`);
    }
    // Entre los seis órdenes, cada puerta sale dos veces en cada sitio.
    for (const sitio of [0, 1, 2]) for (const id of ids) assert.equal(P.ordenes.filter((o) => o[sitio] === id).length, 2, `${id} en el sitio ${sitio + 1}`);
    assert.equal(texto(P.frase).texto, 'Quedan cinco minutos. Ninguna puerta da nada.');
    for (const p of P.lista) texto(p.rotulo);
  });
});
