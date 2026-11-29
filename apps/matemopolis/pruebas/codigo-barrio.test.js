// Pruebas del «código del barrio» de Matemópolis (nucleo/codigo-barrio.js).
//
// Uso:  node --test apps/matemopolis/pruebas/codigo-barrio.test.js
//
// Seis grupos:
//   1. El alfabeto: 23 signos, sin vocales y sin dos que se confundan entre sí.
//   2. Los planos de la primera calle, uno para 3.º y otro para 4.º: su tamaño REAL (queda escrito
//      aquí para que el documento y el programa no puedan decir cosas distintas), la tabla de lo
//      que costaría recortar (apartado 8.7 de diseno/08-tecnica.md) y que no se descuadren de los
//      datos del juego.
//   3. Ida y vuelta: todo barrio que se codifica vuelve igual.
//   4. El control: qué errores de copia delata, y el único que se sabe que no.
//   5. Lo que el niño teclea: minúsculas, espacios, letras parecidas y los siete motivos de rechazo.
//   6. El puente con la partida de sim/economia.js.
//   7. Los dos comprobadores de datos (el mapa de destrezas y las plantillas de problemas), para
//      que `node --test` falle si el mapa o las plantillas se descuadran: el plano del código
//      depende del mapa, y sin esto el mapa se podía estropear sin que ninguna prueba avisara.
//
// El azar de estas pruebas lleva semilla fija: siempre salen los mismos casos.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as cb from '../nucleo/codigo-barrio.js';
import * as eco from '../sim/economia.js';

const leer = (ruta) => JSON.parse(readFileSync(new URL(ruta, import.meta.url), 'utf8'));
const economia = leer('../datos/economia.json');
const mapa = leer('../datos/mapa-destrezas.json');
const textos = leer('../datos/textos-calle-1.json');

const PLANO = cb.PLANO_CALLE_1; // 3.º
const PLANO4 = cb.PLANO_CALLE_1_CUARTO; // 4.º
const N = cb.ALFABETO.length;
const aSimbolos = (codigo) => [...codigo].map((c) => cb.ALFABETO.indexOf(c));
const aTexto = (simbolos) => simbolos.map((s) => cb.ALFABETO[s]).join('');

// Azar con semilla (mulberry32): mismo número de partida, mismos casos.
function azar(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Un barrio cualquiera que cumple las reglas: se sortea todo y se arregla lo que no puede ser.
function barrioAlAzar(dado, plano = PLANO) {
  const c = {};
  for (const campo of plano.campos) c[campo.nombre] = campo.desde + Math.floor(dado() * campo.valores);
  const cuantas = Math.floor(dado() * 3); // 0, 1 o 2 obras en marcha
  const puestos = [...cb.OBRAS_DE_LA_CALLE_1.keys()].sort(() => dado() - 0.5).slice(0, cuantas).sort((a, b) => a - b);
  for (const n of [1, 2]) {
    const puesto = puestos[n - 1];
    c[`marcha${n}`] = puesto === undefined ? 0 : puesto + 1;
    if (puesto === undefined) c[`min${n}`] = 0; else c[`obra.${cb.OBRAS_DE_LA_CALLE_1[puesto]}`] = 0;
  }
  if (cuantas < 2 || c.min1 === 0 || c.min2 === 0) c.franja = 0;
  if (puestos.some((p) => cb.OBRAS_DE_LA_CALLE_1[p] === 'cole-2')) c['obra.cole-3'] = 0;
  if (c['obra.cole-3'] === 1) c['obra.cole-2'] = 1;
  const haySolar = c['obra.solar'] === 1 || puestos.some((p) => cb.OBRAS_DE_LA_CALLE_1[p] === 'solar');
  if (!haySolar) c.solar = 0; else if (c.solar === 0) c.solar = 1 + Math.floor(dado() * 3);
  if (c.primera_tienda === 0 && (c['obra.panaderia'] === 1 || c['obra.papeleria'] === 1)) c.primera_tienda = 1;
  return c;
}

// El barrio de Vera al acabar su tercera jornada (apartado 2.1 del concepto), como ejemplo con sentido.
function barrioDeVera() {
  return cb.camposVacios(PLANO, {
    alias: 0, // Lince 7
    figurita: 2,
    cole: 1,
    primera_tienda: 1,
    'obra.panaderia': 1,
    'obra.papeleria': 1,
    'obra.cancela': 1,
    'obra.albero': 1,
    'obra.naranjos': 1,
    'obra.huerto': 1,
    'obra.aula': 1,
    'obra.fuente': 1,
    marcha1: cb.OBRAS_DE_LA_CALLE_1.indexOf('horno-nuevo') + 1,
    min1: 12,
    'adorno.banco': 1,
    'trofeo.papel1': 1,
    'medalla.filas-por-columnas': 2,
    'medalla.tablas-del-2-5-y-10': 4,
    'medalla.dar-la-vuelta': 1,
    hueso: cb.DESTREZAS_DE_LA_CALLE_1[3].indexOf('dar-la-vuelta') + 1,
    ladrillos: 30,
    farol: 0,
    estrellas: 6,
    dia: cb.diaDeLaFecha('2027-01-25'),
    semana: 3,
    jornadas_semana: 1,
  });
}

// El mismo barrio en un grupo de 4.º: sus medallas son las de la lista de 4.º del mapa, entre
// ellas una previa de 3.º (las tablas del 2, 5 y 10) que hace de escalón previo.
function barrioDeCuarto() {
  const comun = Object.fromEntries(Object.entries(barrioDeVera()).filter(([k]) => !k.startsWith('medalla.') && k !== 'hueso'));
  return {
    ...cb.camposVacios(PLANO4),
    ...comun,
    'medalla.tablas-del-7-8-y-9': 3,
    'medalla.multiplicar-por-dos-cifras': 1,
    'medalla.dividir-entre-una-cifra': 2,
    'medalla.problema-con-el-dato-escondido': 1,
    'medalla.tablas-del-2-5-y-10': 6,
    hueso: cb.DESTREZAS_DE_LA_CALLE_1[4].indexOf('problema-de-dos-pasos') + 1,
  };
}

// =============================================================================================
describe('1. El alfabeto', () => {
  it('tiene 23 signos distintos, y 23 es primo', () => {
    assert.equal(N, 23);
    assert.equal(new Set(cb.ALFABETO).size, 23);
    for (let d = 2; d * d <= N; d += 1) assert.notEqual(N % d, 0);
  });

  it('no tiene vocales, así que un código nunca forma una palabra', () => {
    for (const vocal of 'AEIOU') assert.ok(!cb.ALFABETO.includes(vocal), `sobra la ${vocal}`);
  });

  it('solo tiene mayúsculas sin tilde y cifras, y ni cero ni uno', () => {
    assert.match(cb.ALFABETO, /^[2-9A-Z]+$/);
  });

  it('no tiene dos signos del mismo grupo de parecidos', () => {
    for (const grupo of cb.GRUPOS_QUE_SE_CONFUNDEN) {
      const dentro = grupo.filter((c) => cb.ALFABETO.includes(c));
      assert.equal(dentro.length, 1, `del grupo ${grupo.join(' ')} están ${dentro.join(' ')}`);
    }
  });

  it('cada parecido que se queda fuera se entiende como el que está dentro', () => {
    for (const grupo of cb.GRUPOS_QUE_SE_CONFUNDEN) {
      const [elegido] = grupo.filter((c) => cb.ALFABETO.includes(c));
      for (const otro of grupo.filter((c) => c !== elegido)) {
        assert.equal(cb.EQUIVALENCIAS[otro], elegido, `${otro} debería entenderse como ${elegido}`);
      }
    }
    // Y ninguna equivalencia pisa un signo del alfabeto ni lleva a uno de fuera.
    for (const [de, a] of Object.entries(cb.EQUIVALENCIAS)) {
      assert.ok(!cb.ALFABETO.includes(de));
      assert.ok(cb.ALFABETO.includes(a));
    }
  });

  it('todas las letras y cifras son: del alfabeto, equivalentes o rechazadas (A y E)', () => {
    const rechazadas = [...'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter((c) => !cb.ALFABETO.includes(c) && !cb.EQUIVALENCIAS[c]);
    assert.deepEqual(rechazadas, ['A', 'E']);
  });
});

// =============================================================================================
describe('2. Los planos de la primera calle', () => {
  const medida = cb.medirPlano(PLANO);
  const medida4 = cb.medirPlano(PLANO4);
  const valores = (plano, nombre) => plano.campos.find((c) => c.nombre === nombre).valores;

  it('el de 3.º mide 202,1 bits: 45 caracteres de datos, 48 en total, 12 grupos de cuatro', (t) => {
    assert.equal(medida.campos, 72);
    assert.ok(Math.abs(medida.bits - 202.14) < 0.01, `bits: ${medida.bits}`);
    assert.equal(medida.caracteresDeDatos, 45);
    assert.equal(medida.caracteres, 48);
    assert.equal(medida.grupos, 12);
    t.diagnostic(`bits por bloque: ${Object.entries(medida.bloques).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(' · ')}`);
  });

  it('el de 4.º mide 211,4 bits: 47 caracteres de datos, 50 en total, 13 grupos (el último de dos)', () => {
    assert.equal(medida4.campos, 75);
    assert.ok(Math.abs(medida4.bits - 211.45) < 0.01, `bits: ${medida4.bits}`);
    assert.equal(medida4.caracteresDeDatos, 47);
    assert.equal(medida4.caracteres, 50);
    assert.equal(medida4.grupos, 13);
  });

  it('reparte los bits así entre sus bloques, y los dos cursos solo se distinguen en las medallas', () => {
    const redondeado = (m) => Object.fromEntries(Object.entries(m.bloques).map(([k, v]) => [k, Math.round(v * 10) / 10]));
    const comun = { ficha: 7.9, elecciones: 23.1, adornos: 13.6, tachon: 10, obras: 43.8, contadores: 39.4, calendario: 17.7 };
    assert.deepEqual(redondeado(medida), { ...comun, medallas: 46.6 });
    assert.deepEqual(redondeado(medida4), { ...comun, medallas: 56 });
    const sinMedallas = (plano) => plano.campos.filter((c) => c.bloque !== 'medallas').map((c) => [c.nombre, c.valores, c.desde]);
    assert.deepEqual(sinMedallas(PLANO4), sinMedallas(PLANO));
  });

  it('en 20 caracteres caben 76,9 bits: menos que las medallas y las obras juntas', () => {
    const caben = cb.bitsQueCabenEn(20);
    assert.ok(Math.abs(caben - 76.9) < 0.01);
    assert.ok(medida.bloques.medallas + medida.bloques.obras > caben);
    assert.ok(medida.bits > 2.6 * caben);
  });

  it('con 32 signos en vez de 23 serían 44 caracteres en 3.º y 46 en 4.º: cuatro menos', () => {
    assert.equal(1 + Math.ceil(medida.bits / 5) + cb.CARACTERES_DE_CONTROL, 44);
    assert.equal(1 + Math.ceil(medida4.bits / 5) + cb.CARACTERES_DE_CONTROL, 46);
  });

  // La tabla del apartado 8.7: lo que costaría recortar o crecer. Cada fila es el plano de verdad
  // con bloques quitados o campos cambiados de tamaño, medido con la misma función.
  it('la tabla de lo que costaría recortar (apartado 8.7)', (t) => {
    const variante = (plano, { quitar = [], tamanos = {}, anadir = [], quedarse = null } = {}) => cb.medirPlano({
      campos: [
        ...plano.campos
          .filter((c) => !quitar.includes(c.bloque) && (!quedarse || quedarse(c)))
          .map((c) => ({ ...c, valores: tamanos[c.bloque]?.(c) ?? c.valores })),
        ...anadir,
      ],
    });
    const ajustes = Array.from({ length: 6 }, (_, i) => ({ bloque: 'ajustes', valores: 2, nombre: `ajuste${i}` }));
    const esqueleto = (c) => ['alias', 'figurita', 'ladrillos', 'estrellas'].includes(c.nombre)
      || c.nombre.startsWith('obra.') || c.nombre.startsWith('medalla.');
    const otraCalle = () => [
      ...Array.from({ length: 20 }, (_, i) => ({ bloque: 'calle-2', valores: 2, nombre: `obra2.${i}` })),
      ...Array.from({ length: 10 }, (_, i) => ({ bloque: 'calle-2', valores: 8, nombre: `medalla2.${i}` })),
      ...['plaza', 'nombre1', 'toldo1', 'nombre2', 'toldo2'].map((n) => ({ bloque: 'calle-2', valores: 9, nombre: n })),
    ];
    const filas = {
      entero: cb.medirPlano(PLANO),
      sinAdornosNiTachon: variante(PLANO, { quitar: ['adornos', 'tachon'] }),
      ademasSinCalendario: variante(PLANO, { quitar: ['adornos', 'tachon', 'calendario'] }),
      ademasCincoEstados: variante(PLANO, { quitar: ['adornos', 'tachon', 'calendario'], tamanos: { medallas: (c) => (c.nombre === 'hueso' ? c.valores : 5) } }),
      conAjustes: variante(PLANO, { anadir: ajustes }),
      conMasFiestasYAdornos: variante(PLANO, { tamanos: { contadores: (c) => (c.nombre === 'fiestas' ? 32 : c.valores), adornos: (c) => (c.nombre === 'regalo' ? c.valores : 64) } }),
      esqueleto: variante(PLANO, { quedarse: esqueleto, tamanos: { medallas: () => 4 } }),
      dosCalles: variante(PLANO, { anadir: otraCalle() }),
      entero4: cb.medirPlano(PLANO4),
      esqueleto4: variante(PLANO4, { quedarse: esqueleto, tamanos: { medallas: () => 4 } }),
      dosCalles4: variante(PLANO4, { anadir: otraCalle() }),
    };
    const tabla = Object.fromEntries(Object.entries(filas).map(([k, m]) => [k, [Math.round(m.bits * 10) / 10, m.caracteres]]));
    t.diagnostic(JSON.stringify(tabla));
    assert.deepEqual(tabla, {
      entero: [202.1, 48],
      sinAdornosNiTachon: [178.6, 43],
      ademasSinCalendario: [160.9, 39],
      ademasCincoEstados: [151.4, 37],
      conAjustes: [208.1, 50],
      conMasFiestasYAdornos: [211.1, 50],
      esqueleto: [77.2, 21],
      dosCalles: [268, 63],
      entero4: [211.4, 50],
      esqueleto4: [83.2, 22],
      dosCalles4: [277.3, 65],
    });
  });

  it('no repiten nombres de campo y ninguno tiene menos de dos valores', () => {
    for (const plano of [PLANO, PLANO4]) {
      const nombres = plano.campos.map((c) => c.nombre);
      assert.equal(new Set(nombres).size, nombres.length);
      for (const c of plano.campos) assert.ok(c.valores >= 2 && c.que_es.length > 0, c.nombre);
    }
  });

  it('la letra de cada plano es del alfabeto, no es la del cero y dice su curso', () => {
    for (const [letra, plano] of Object.entries(cb.PLANOS)) {
      assert.equal(plano.letra, letra);
      assert.ok(cb.ALFABETO.indexOf(letra) > 0);
    }
    assert.deepEqual(Object.values(cb.PLANOS).map((p) => p.curso).sort(), [...cb.CURSOS]);
    assert.equal(cb.planoDelCurso(3), PLANO);
    assert.equal(cb.planoDelCurso(4), PLANO4);
    assert.throws(() => cb.planoDelCurso(5), /3 o 4/);
  });

  it('sus 20 obras son las de datos/economia.json, ni una más ni una menos', () => {
    const deLosDatos = eco.catalogo(economia).lista.map((o) => o.id).filter((id) => !economia.inicio.hechas.includes(id));
    assert.deepEqual([...cb.OBRAS_DE_LA_CALLE_1].sort(), [...deLosDatos].sort());
    assert.deepEqual([...cb.SIEMPRE_HECHAS], economia.inicio.hechas);
  });

  it('ninguna obra de los datos dura más de lo que cabe (127 minutos)', () => {
    for (const o of eco.catalogo(economia).lista) assert.ok((o.obra_min ?? 0) <= cb.MINUTOS_MAXIMOS_DE_OBRA, o.id);
  });

  it('las piezas del solar, las dos tiendas, los adornos y los regalos de Reme son los de los datos', () => {
    assert.deepEqual([...cb.PIEZAS_DEL_SOLAR], economia.solar_libre.piezas);
    assert.deepEqual([...cb.TIENDAS_PRIMERAS], economia.inicio.tiendas_a_elegir);
    assert.deepEqual([...cb.ADORNOS], economia.adornos.lista.map((a) => a.id));
    assert.equal(economia.adelanto_de_la_noche.regalos_de_reme.length, valores(PLANO, 'regalo'));
  });

  it('el farol, el tope de ladrillos y las jornadas por semana caben', () => {
    assert.equal(valores(PLANO, 'farol'), economia.farol.capacidad + 1);
    assert.ok(economia.almacen.base + economia.almacen.por_arreglo * economia.arreglos.lista.length < valores(PLANO, 'ladrillos'));
    assert.equal(valores(PLANO, 'jornadas_semana'), economia.jornada.tope_por_semana + 1);
  });

  it('las destrezas y las medallas de cada curso son las de «primera_calle_por_curso» en datos/mapa-destrezas.json', () => {
    const porId = new Map(mapa.destrezas.map((d) => [d.id, d]));
    const listas = mapa.primera_calle_por_curso;
    const enLaLista = {
      3: [...listas[3].principales, ...listas[3].practica, ...listas[3].primer_ciclo],
      4: [...listas[4].principales, ...listas[4].practica, ...listas[4].previas_de_tercero],
    };
    for (const curso of cb.CURSOS) {
      assert.deepEqual([...cb.DESTREZAS_DE_LA_CALLE_1[curso]].sort(), [...enLaLista[curso]].sort(), `destrezas de ${curso}.º`);
      const conMedalla = enLaLista[curso].filter((id) => ['principal', 'primer-ciclo'].includes(porId.get(id).tipo));
      assert.deepEqual([...cb.MEDALLAS_DE_LA_CALLE_1[curso]].sort(), conMedalla.sort(), `medallas de ${curso}.º`);
    }
    assert.equal(cb.DESTREZAS_DE_LA_CALLE_1[3].length, 24);
    assert.equal(cb.DESTREZAS_DE_LA_CALLE_1[4].length, 30);
    assert.equal(cb.MEDALLAS_DE_LA_CALLE_1[3].length, 14);
    assert.equal(cb.MEDALLAS_DE_LA_CALLE_1[4].length, 17);
    // El mapa dice que la primera calle tiene 22 destrezas con medalla entre los dos cursos.
    assert.equal(new Set([...cb.MEDALLAS_DE_LA_CALLE_1[3], ...cb.MEDALLAS_DE_LA_CALLE_1[4]]).size, 22);
    assert.equal(valores(PLANO, 'hueso'), 25);
    assert.equal(valores(PLANO4, 'hueso'), 31);
  });

  it('las listas cerradas de datos/textos-calle-1.json tienen el tamaño que espera el plano', () => {
    assert.equal(textos.listas.alias_de_delegado.length, valores(PLANO, 'alias'));
    assert.equal(textos.listas.nombres_de_colegio.length + 1, valores(PLANO, 'cole'));
    assert.equal(textos.listas.nombres_de_plaza.length + 1, valores(PLANO, 'plaza'));
    for (const t of cb.TIENDAS_PRIMERAS) assert.equal(textos.listas.nombres_de_tienda[t].length + 1, valores(PLANO, `nombre.${t}`));
    assert.equal(textos.papeles_de_tachon.length, cb.PAPELES_DE_TACHON);
  });

  it('los lugares del título de calle son los de datos/economia.json, menos la Conserjería, que ya está abierta', () => {
    assert.deepEqual([...cb.LUGARES_DEL_TITULO, ...cb.SIEMPRE_HECHAS].sort(), economia.lugares.lista.map((l) => l.id).sort());
  });
});

// =============================================================================================
describe('3. Ida y vuelta', () => {
  it('un barrio recién estrenado, en 3.º y en 4.º', () => {
    for (const [plano, largo] of [[PLANO, 48], [PLANO4, 50]]) {
      const campos = cb.camposVacios(plano);
      const codigo = cb.codificar(campos, plano);
      assert.equal(codigo.length, largo);
      assert.equal(codigo[0], plano.letra);
      assert.deepEqual(cb.decodificar(codigo), { ok: true, plano: plano.id, curso: plano.curso, campos, codigo });
    }
  });

  it('el barrio de Vera tras su tercera jornada', (t) => {
    const campos = barrioDeVera();
    const codigo = cb.codificar(campos);
    t.diagnostic(`código de ejemplo: ${cb.presentar(codigo)}`);
    assert.deepEqual(cb.decodificar(cb.presentar(codigo)).campos, campos);
  });

  // El caso que no funcionaba cuando el código solo conocía la lista de 3.º.
  it('un barrio de 4.º con sus medallas: las tablas del 7, 8 y 9, dividir entre una cifra y el hueso', (t) => {
    const campos = barrioDeCuarto();
    const codigo = cb.codificar(campos, PLANO4);
    t.diagnostic(`código de ejemplo de 4.º: ${cb.presentar(codigo)}`);
    const vuelta = cb.decodificar(cb.presentar(codigo));
    assert.equal(vuelta.ok, true, JSON.stringify(vuelta));
    assert.equal(vuelta.curso, 4);
    assert.deepEqual(vuelta.campos, campos);
    assert.equal(vuelta.campos['medalla.tablas-del-7-8-y-9'], 3);
    assert.equal(cb.DESTREZAS_DE_LA_CALLE_1[4][vuelta.campos.hueso - 1], 'problema-de-dos-pasos');
    const soloLa7 = cb.camposVacios(PLANO4, { 'medalla.tablas-del-7-8-y-9': 3 });
    assert.deepEqual(cb.decodificar(cb.codificar(soloLa7, PLANO4)).campos, soloLa7);
  });

  it('cada plano rechaza las medallas del otro curso y el campo «curso», que ya no viaja', () => {
    assert.throws(() => cb.codificar(cb.camposVacios(PLANO, { 'medalla.tablas-del-7-8-y-9': 3 })), /tablas-del-7-8-y-9.*calle-1-tercero/);
    assert.throws(() => cb.codificar(cb.camposVacios(PLANO4, { 'medalla.dobles-y-mitades': 1 }), PLANO4), /dobles-y-mitades.*calle-1-cuarto/);
    assert.throws(() => cb.codificar(barrioDeCuarto(), PLANO), /no está en el plano/);
    assert.throws(() => cb.codificar({ ...barrioDeVera(), curso: 3 }), /curso/);
    assert.throws(() => cb.codificar({ ...barrioDeCuarto(), hueso: 31 }, PLANO4), /hueso/);
  });

  it('el barrio con todos los campos en su valor más alto que cumple las reglas', () => {
    const campos = {};
    for (const c of PLANO.campos) campos[c.nombre] = c.desde + c.valores - 1;
    Object.assign(campos, { marcha1: 0, min1: 0, marcha2: 0, min2: 0, franja: 0 });
    assert.deepEqual(cb.decodificar(cb.codificar(campos)).campos, campos);
  });

  it('5 000 barrios al azar de cada curso vuelven iguales, miden 48 o 50 y solo usan el alfabeto', () => {
    const dado = azar(20261129);
    for (const [plano, largo] of [[PLANO, 48], [PLANO4, 50]]) {
      for (let i = 0; i < 5000; i += 1) {
        const campos = barrioAlAzar(dado, plano);
        const codigo = cb.codificar(campos, plano);
        assert.equal(codigo.length, largo);
        assert.ok([...codigo].every((c) => cb.ALFABETO.includes(c)));
        assert.equal(codigo[0], plano.letra);
        const vuelta = cb.decodificar(codigo);
        assert.equal(vuelta.ok, true, JSON.stringify(vuelta));
        assert.equal(vuelta.curso, plano.curso);
        assert.deepEqual(vuelta.campos, campos);
      }
    }
  });

  it('dos barrios distintos nunca dan el mismo código (5 000 al azar)', () => {
    const dado = azar(7);
    const vistos = new Map();
    for (let i = 0; i < 5000; i += 1) {
      const campos = barrioAlAzar(dado);
      const codigo = cb.codificar(campos);
      const clave = JSON.stringify(campos);
      if (vistos.has(codigo)) assert.equal(vistos.get(codigo), clave);
      vistos.set(codigo, clave);
    }
  });

  it('el código de una semana no se parece al de la anterior: no vale copiar solo «lo que cambia»', () => {
    const antes = barrioDeVera();
    const despues = { ...antes, ladrillos: 185, estrellas: 8, dia: antes.dia + 7, semana: 4 };
    const a = cb.codificar(antes);
    const b = cb.codificar(despues);
    const iguales = [...a].filter((c, i) => i > 0 && c === b[i]).length;
    assert.ok(iguales < 12, `coinciden ${iguales} de 47`);
  });

  it('codificar se niega si falta un campo, si sobra, si se sale de tamaño o si el barrio no cuadra', () => {
    const bueno = barrioDeVera();
    const sinUno = { ...bueno };
    delete sinUno.hucha;
    assert.throws(() => cb.codificar(sinUno), /hucha/);
    assert.throws(() => cb.codificar({ ...bueno, inventado: 1 }), /inventado/);
    assert.throws(() => cb.codificar({ ...bueno, ladrillos: 10000 }), /ladrillos/);
    assert.throws(() => cb.codificar({ ...bueno, ladrillos: 12.5 }), /ladrillos/);
    assert.throws(() => cb.codificar({ ...bueno, 'obra.cole-3': 1 }), /nivel 3/);
    assert.throws(() => cb.codificar({ ...bueno, solar: 2 }), /solar/);
    assert.throws(() => cb.codificar({ ...bueno, marcha2: bueno.marcha1 }), /obras en marcha/);
    const dos = { ...bueno, marcha2: cb.OBRAS_DE_LA_CALLE_1.indexOf('porche') + 1, min2: 0, franja: 1 };
    assert.throws(() => cb.codificar(dos), /ya está terminada/);
    assert.doesNotThrow(() => cb.codificar({ ...dos, franja: 0 }));
  });
});

// =============================================================================================
describe('4. El control', () => {
  const dado = azar(1234);
  // Ocho códigos: seis de 3.º (48 caracteres) y dos de 4.º (50).
  const codigos = [cb.codificar(cb.camposVacios()), cb.codificar(barrioDeVera())];
  for (let i = 0; i < 4; i += 1) codigos.push(cb.codificar(barrioAlAzar(dado)));
  codigos.push(cb.codificar(barrioDeCuarto(), PLANO4), cb.codificar(barrioAlAzar(dado, PLANO4), PLANO4));

  it('delata cualquier carácter cambiado por otro, en cualquier puesto, y dice dónde mirar', () => {
    let probados = 0;
    for (const codigo of codigos) {
      const bien = aSimbolos(codigo);
      for (let p = 0; p < bien.length; p += 1) {
        for (let s = 0; s < N; s += 1) {
          if (s === bien[p]) continue;
          const mal = [...bien];
          mal[p] = s;
          const r = cb.decodificar(aTexto(mal));
          assert.equal(r.ok, false);
          assert.equal(r.motivo, 'control');
          assert.equal(r.pista.tipo, 'uno');
          assert.ok(r.pista.posiciones.includes(p), `no señala el puesto ${p}`);
          assert.ok(r.pista.posiciones.length <= 3);
          probados += 1;
        }
      }
    }
    assert.equal(probados, (6 * 48 + 2 * 50) * 22); // 8 536 cambios
  });

  it('una letra de plano mal copiada (la C de 3.º por la K de 4.º, o al revés) no pasa', () => {
    const tercero = codigos[1];
    const cuarto = codigos[6];
    // No dice «faltan dos» ni «sobran dos»: el largo es el del otro plano, así que habla el
    // control, y su pista lleva al primer grupo.
    for (const mal of [`K${tercero.slice(1)}`, `C${cuarto.slice(1)}`]) {
      const r = cb.decodificar(mal);
      assert.equal(r.motivo, 'control');
      assert.ok(r.pista.grupos.includes(1), JSON.stringify(r.pista));
    }
  });

  it('delata cualquier pareja de vecinos cambiados de orden, y dice dónde mirar', () => {
    let probados = 0;
    for (const codigo of codigos) {
      const bien = aSimbolos(codigo);
      for (let p = 0; p + 1 < bien.length; p += 1) {
        if (bien[p] === bien[p + 1]) continue;
        const mal = [...bien];
        [mal[p], mal[p + 1]] = [mal[p + 1], mal[p]];
        const r = cb.decodificar(aTexto(mal));
        assert.equal(r.motivo, 'control');
        assert.equal(r.pista.tipo, 'baile');
        assert.ok(r.pista.posiciones.includes(p));
        probados += 1;
      }
    }
    assert.ok(probados > 100);
  });

  it('delata dos caracteres cambiados de orden aunque no sean vecinos, si están a menos de 23 puestos', () => {
    const bien = aSimbolos(codigos[2]);
    for (let p = 0; p < bien.length; p += 1) {
      for (let q = p + 1; q < bien.length && q - p < N; q += 1) {
        if (bien[p] === bien[q]) continue;
        const mal = [...bien];
        [mal[p], mal[q]] = [mal[q], mal[p]];
        assert.equal(cb.controlCuadra(mal), false, `baile de ${p} y ${q}`);
      }
    }
  });

  it('delata dos caracteres mal a la vez, sean cuales sean, si están a menos de 23 puestos', () => {
    const bien = aSimbolos(codigos[1]);
    let probados = 0;
    for (let p = 0; p < bien.length; p += 1) {
      for (let q = p + 1; q < bien.length && q - p < N; q += 1) {
        for (let a = 1; a < N; a += 1) {
          for (let b = 1; b < N; b += 1) {
            const mal = [...bien];
            mal[p] = (mal[p] + a) % N;
            mal[q] = (mal[q] + b) % N;
            assert.equal(cb.controlCuadra(mal), false);
            probados += 1;
          }
        }
      }
    }
    assert.equal(probados, 803 * 22 * 22); // 803 parejas de puestos a menos de 23
  });

  it('límite conocido: dos fallos a 23 puestos justos que se compensan pasan el control', () => {
    const bien = aSimbolos(codigos[1]);
    const mal = [...bien];
    mal[5] = (mal[5] + 4) % N;
    mal[28] = (mal[28] + N - 4) % N;
    assert.equal(cb.controlCuadra(mal), true);
    // De las 22 × 22 maneras de equivocarse en esos dos puestos, solo 22 se compensan: una de cada 22.
    let pasan = 0;
    for (let a = 1; a < N; a += 1) {
      for (let b = 1; b < N; b += 1) {
        const m = [...bien];
        m[5] = (m[5] + a) % N;
        m[28] = (m[28] + b) % N;
        if (cb.controlCuadra(m)) pasan += 1;
      }
    }
    assert.equal(pasan, 22);
  });

  it('de 300 000 códigos tecleados al azar pasa el control uno de cada 529, más o menos', (t) => {
    const d = azar(99);
    let pasanElControl = 0;
    let dados = 0;
    for (let i = 0; i < 300000; i += 1) {
      const simbolos = [cb.ALFABETO.indexOf('C')];
      for (let k = 1; k < 48; k += 1) simbolos.push(Math.floor(d() * N));
      if (!cb.controlCuadra(simbolos)) continue;
      pasanElControl += 1;
      if (cb.decodificar(aTexto(simbolos)).ok) dados += 1;
    }
    const esperados = 300000 / (N * N);
    t.diagnostic(`pasan el control ${pasanElControl} (se esperaban unos ${Math.round(esperados)}); llegan a ser un barrio ${dados}`);
    assert.ok(pasanElControl > esperados * 0.8 && pasanElControl < esperados * 1.2);
    assert.ok(dados < pasanElControl / 4, 'las reglas del barrio criban la mayoría de los que pasan');
  });

  it('controlDe añade dos signos que hacen cuadrar cualquier lista, también las largas', () => {
    const d = azar(5);
    for (const largo of [1, 2, 17, 22, 23, 24, 45, 46, 47, 60]) {
      const simbolos = Array.from({ length: largo }, () => Math.floor(d() * N));
      assert.equal(cb.controlCuadra([...simbolos, ...cb.controlDe(simbolos)]), true, `largo ${largo}`);
    }
  });

  it('dondeMirar calla cuando el control cuadra', () => {
    assert.equal(cb.dondeMirar(aSimbolos(codigos[1])), null);
  });
});

// =============================================================================================
describe('5. Lo que el niño teclea', () => {
  const campos = barrioDeVera();
  const codigo = cb.codificar(campos);

  it('se entiende en minúsculas, con espacios, con guiones y con puntos', () => {
    const variantes = [
      cb.presentar(codigo),
      cb.presentar(codigo).toLowerCase(),
      cb.presentar(codigo).replaceAll(' ', '-'),
      `  ${cb.presentar(codigo).replaceAll(' ', ' . ')}  `,
    ];
    for (const v of variantes) assert.deepEqual(cb.decodificar(v).campos, campos, v);
  });

  it('presentar hace grupos de cuatro y limpiar los deshace', () => {
    assert.match(cb.presentar(codigo), /^([2-9A-Z]{4} ){11}[2-9A-Z]{4}$/);
    assert.equal(cb.limpiar(cb.presentar(codigo)).codigo, codigo);
    assert.equal(cb.grupoDe(0), 1);
    assert.equal(cb.grupoDe(3), 1);
    assert.equal(cb.grupoDe(4), 2);
    assert.equal(cb.grupoDe(47), 12);
  });

  it('una letra parecida a la buena vale por la buena', () => {
    const parecidas = { D: ['0', 'O', 'Q', 'o'], L: ['1', 'I', 'i'], 2: ['Z', 'z'], 5: ['S'], 6: ['G'], 8: ['B'], V: ['U', 'u'], M: ['N', 'n'] };
    // Un código hecho a mano con todos los signos que tienen parecidos, para no depender del ejemplo.
    const simbolos = aSimbolos('CDL2568VMDL2568VM');
    const base = aTexto([...simbolos, ...cb.controlDe(simbolos)]);
    for (const [buena, otras] of Object.entries(parecidas)) {
      for (const otra of otras) assert.equal(cb.limpiar(base.replaceAll(buena, otra)).codigo, base, `${otra} por ${buena}`);
    }
  });

  it('motivo «caracter»: dice cuál sobra y en qué grupo está', () => {
    const tecleado = `${codigo.slice(0, 9)}A${codigo.slice(10)}`;
    const r = cb.decodificar(cb.presentar(tecleado));
    assert.equal(r.ok, false);
    assert.equal(r.motivo, 'caracter');
    assert.deepEqual(r.raros, [{ posicion: 9, caracter: 'A', grupo: 3 }]);
    assert.equal(cb.decodificar(`${codigo.slice(0, 47)}Ñ`).raros[0].caracter, 'Ñ');
    assert.equal(cb.decodificar(`${codigo.slice(0, 47)}?`).motivo, 'caracter');
  });

  it('motivo «largo»: dice cuántos esperaba y cuántos hay, según la letra del plano', () => {
    assert.deepEqual(
      { ...cb.decodificar(codigo.slice(0, 47)), codigo: undefined },
      { ok: false, motivo: 'largo', codigo: undefined, esperados: 48, tecleados: 47 },
    );
    assert.equal(cb.decodificar(`K${codigo.slice(1)}2`).esperados, 50);
    assert.equal(cb.decodificar(`${codigo}2`).motivo, 'largo');
    assert.equal(cb.decodificar(`${codigo}${codigo}`).tecleados, 96);
  });

  it('motivo «corto»: vacío o casi vacío', () => {
    for (const poco of ['', '   ', 'C', 'C22']) assert.equal(cb.decodificar(poco).motivo, 'corto', `«${poco}»`);
  });

  it('motivo «control»: un carácter mal y la pista lleva el grupo', () => {
    const p = 21; // sexto grupo
    const otro = cb.ALFABETO[(cb.ALFABETO.indexOf(codigo[p]) + 1) % N];
    const r = cb.decodificar(`${codigo.slice(0, p)}${otro}${codigo.slice(p + 1)}`);
    assert.equal(r.motivo, 'control');
    assert.ok(r.pista.grupos.includes(6));
  });

  it('motivo «plano»: el control cuadra pero la primera letra no es de ningún plano conocido', () => {
    const simbolos = aSimbolos(codigo).slice(0, 46);
    simbolos[0] = cb.ALFABETO.indexOf('X');
    const r = cb.decodificar(aTexto([...simbolos, ...cb.controlDe(simbolos)]));
    assert.deepEqual({ ok: r.ok, motivo: r.motivo, letra: r.letra }, { ok: false, motivo: 'plano', letra: 'X' });
  });

  it('motivo «rango»: el control cuadra pero el número no es de ningún barrio', () => {
    for (const [letra, datos] of [['C', 45], ['K', 47]]) {
      const simbolos = [cb.ALFABETO.indexOf(letra), ...Array(datos).fill(N - 1)];
      assert.equal(cb.decodificar(aTexto([...simbolos, ...cb.controlDe(simbolos)])).motivo, 'rango', letra);
    }
  });

  it('motivo «incoherente»: el control cuadra pero el barrio no cumple sus reglas', () => {
    const imposible = { ...campos, 'obra.cole-3': 1, 'obra.cole-2': 0 };
    const r = cb.decodificar(cb.empaquetar(imposible));
    assert.equal(r.motivo, 'incoherente');
    assert.equal(r.detalles.length, 1);
    assert.match(r.detalles[0], /nivel 3/);
  });

  it('decodificar nunca lanza un error, le den lo que le den', () => {
    for (const cosa of [null, undefined, 42, {}, [], '€€€', 'C'.repeat(500), '\n\t', '22222222']) {
      assert.equal(cb.decodificar(cosa).ok, false);
    }
  });

  it('un código hecho solo de doses no vale: la letra del plano no puede ser la del cero', () => {
    assert.equal(cb.decodificar('2'.repeat(48)).ok, false);
  });
});

// =============================================================================================
describe('6. El puente con la partida de sim/economia.js', () => {
  // Los campos que la partida no conoce (ficha, nombres, toldos, Tachón, medallas, calendario).
  const elResto = (plano = PLANO) => {
    const ejemplo = plano === PLANO4 ? barrioDeCuarto() : barrioDeVera();
    const propios = new Set(Object.keys(cb.camposDeLaPartida(eco.crearPartida(economia)).campos));
    return Object.fromEntries(Object.entries(ejemplo).filter(([k]) => !propios.has(k)));
  };
  const viaje = (partida, plano = PLANO) => {
    const { campos, recortes } = cb.camposDeLaPartida(partida);
    const vuelta = cb.decodificar(cb.codificar({ ...elResto(plano), ...campos }, plano));
    assert.equal(vuelta.ok, true, JSON.stringify(vuelta));
    assert.equal(vuelta.curso, plano.curso);
    return { partida: cb.partidaDesdeCampos(vuelta.campos, economia), recortes, campos: vuelta.campos };
  };
  const loQueViaja = (p) => ({
    ladrillos: p.ladrillos,
    chispas_farol: p.chispas_farol,
    estrellas: p.estrellas,
    hucha: p.hucha,
    fiestas: p.fiestas,
    nivel_cole: p.nivel_cole,
    hechas: [...p.hechas].sort(),
    por_inaugurar: [...p.por_inaugurar].sort(),
    obras: p.obras.map((o) => ({ id: o.id, min: Math.floor(o.restante_seg / 60) })).sort((a, b) => a.id.localeCompare(b.id)),
    obra_elegida: eco.obraDeLaFranja(p),
    primera_tienda: p.primera_tienda,
    pieza_del_solar: p.pieza_del_solar,
    adornos: p.adornos,
    regalos_de_reme: p.regalos_de_reme % 3,
  });

  it('la partida recién creada tiene los mismos campos que la que vuelve del código', () => {
    const nueva = eco.crearPartida(economia);
    const { partida, recortes } = viaje(nueva);
    assert.deepEqual(recortes, []);
    assert.deepEqual(Object.keys(partida).sort(), Object.keys(nueva).sort());
    assert.deepEqual(loQueViaja(partida), loQueViaja(nueva));
  });

  it('una partida jugada con las reglas de verdad vuelve igual en todo lo que viaja', () => {
    let p = eco.crearPartida(economia);
    p = eco.abrirJornada(p, economia, { semana: 1 }).partida;
    let r = eco.comprar(p, economia, 'panaderia', 1);
    assert.equal(r.ok, true);
    p = eco.avanzar(r.partida, economia, 150).partida; // la primera tienda tarda 2 minutos
    assert.deepEqual(p.por_inaugurar, ['panaderia']);
    p = eco.inaugurar(p, 'panaderia');
    p.ladrillos = 300; // se le dan ladrillos para seguir comprando
    r = eco.comprar(p, economia, 'cancela', 1);
    assert.equal(r.ok, true);
    p = eco.avanzar(r.partida, economia, 200).partida; // a la cancela le quedan 8 min menos 200 s: 4 min 40 s
    p = eco.comprarAdorno(p, economia, 'banco').partida;
    p = eco.tocarElTimbre(p).partida;
    for (const plano of [PLANO, PLANO4]) {
      const { partida, recortes } = viaje(p, plano);
      assert.deepEqual(recortes, []);
      assert.deepEqual(loQueViaja(partida), loQueViaja(p));
      assert.deepEqual(partida.obras, [{ id: 'cancela', restante_seg: 240, total_seg: 480 }]);
      assert.equal(partida.jornada, null);
    }
  });

  it('el título de calle sale de las obras: llega al cortar la cinta del último lugar, no antes', () => {
    const p = eco.crearPartida(economia);
    p.hechas.push('panaderia', 'papeleria', 'aula', 'cancela');
    p.primera_tienda = 'panaderia';
    assert.equal(cb.tieneElTituloDeLaCalle(viaje(p).campos), false, 'falta el Huerto');
    p.obras.push({ id: 'huerto', restante_seg: 300, total_seg: 1440 });
    assert.equal(cb.tieneElTituloDeLaCalle(viaje(p).campos), false, 'el Huerto está en obras');
    const terminado = structuredClone(p); // la obra ha terminado y falta cortar la cinta
    terminado.obras = [];
    terminado.hechas.push('huerto');
    terminado.por_inaugurar.push('huerto');
    assert.equal(cb.tieneElTituloDeLaCalle(viaje(terminado).campos), false, 'falta cortar la cinta');
    const abierto = eco.inaugurar(terminado, 'huerto');
    assert.equal(cb.tieneElTituloDeLaCalle(viaje(abierto).campos), true);
    assert.equal(cb.tieneElTituloDeLaCalle(viaje(abierto, PLANO4).campos), true, 'igual en 4.º');
    assert.equal(abierto.fiestas, 0, 'sin chocolatada');
  });

  it('la partida que vuelve sirve para seguir jugando: abre jornada, Reme adelanta y se puede comprar', () => {
    let p = eco.crearPartida(economia);
    p.hechas.push('panaderia', 'papeleria', 'cancela');
    p.primera_tienda = 'papeleria';
    p.ladrillos = 280;
    p.obras.push({ id: 'albero', restante_seg: 14 * 60 + 30, total_seg: 20 * 60 });
    p.obra_elegida = 'albero';
    const llegada = viaje(p).partida;
    const abierta = eco.abrirJornada(llegada, economia, { semana: 3 });
    assert.ok(abierta.partida.hechas.includes('albero'), 'con 14 minutos pendientes, el adelanto de 15 la termina');
    assert.ok(abierta.eventos.some((e) => e.tipo === 'caja-de-la-noche'));
    const compra = eco.comprar(abierta.partida, economia, 'huerto', 3);
    assert.equal(compra.ok, true, compra.motivo);
  });

  it('dos obras en marcha y la franja en la segunda', () => {
    const p = eco.crearPartida(economia);
    p.hechas.push('panaderia', 'papeleria', 'cancela', 'albero', 'cole-2');
    p.nivel_cole = 2;
    p.primera_tienda = 'panaderia';
    p.pieza_del_solar = 'templete';
    p.obras.push({ id: 'solar', restante_seg: 3000, total_seg: 3900 }, { id: 'huerto', restante_seg: 601, total_seg: 1440 });
    p.obra_elegida = 'solar';
    const { partida, campos } = viaje(p);
    assert.equal(campos.franja, 1, 'el solar va detrás del huerto en la lista de obras');
    assert.equal(partida.obra_elegida, 'solar');
    assert.equal(partida.pieza_del_solar, 'templete');
    assert.deepEqual(loQueViaja(partida), loQueViaja(p));
  });

  it('una obra terminada sin cinta cortada llega terminada y sin cinta cortada', () => {
    const p = eco.crearPartida(economia);
    p.hechas.push('panaderia', 'cancela');
    p.por_inaugurar.push('cancela');
    p.primera_tienda = 'panaderia';
    const { partida, recortes } = viaje(p);
    assert.deepEqual(recortes, []);
    assert.deepEqual(partida.por_inaugurar, ['cancela']);
    assert.ok(partida.hechas.includes('cancela'));
  });

  it('a una obra con menos de un minuto pendiente se le perdona: llega terminada', () => {
    const p = eco.crearPartida(economia);
    p.obras.push({ id: 'cancela', restante_seg: 59, total_seg: 480 });
    const { partida } = viaje(p);
    assert.deepEqual(partida.obras, []);
    assert.deepEqual(partida.por_inaugurar, ['cancela']);
  });

  it('lo que no cabe se recorta y se dice; nunca en silencio', () => {
    const p = eco.crearPartida(economia);
    p.estrellas = 300;
    p.fiestas = 5;
    p.adornos = { banco: 20, farola: 2 };
    p.hechas.push('panaderia', 'cancela', 'fuente', 'porche');
    p.primera_tienda = 'panaderia';
    p.por_inaugurar.push('cancela', 'fuente', 'porche'); // tres cintas y solo dos sitios
    const { partida, recortes } = viaje(p);
    assert.equal(recortes.length, 4);
    assert.equal(partida.estrellas, 255);
    assert.equal(partida.fiestas, 3);
    assert.deepEqual(partida.adornos, { banco: 15, farola: 2 });
    assert.equal(partida.por_inaugurar.length, 2);
    assert.ok(['cancela', 'fuente', 'porche'].every((id) => partida.hechas.includes(id)));
  });

  // Dos casos que encontraron los alumnos robot (29-11-2026): el código señalaba en la franja una
  // obra que llegaba terminada, y el mismo barrio daba dos códigos distintos al ir y volver.
  it('la franja sigue a la obra que recibe las chispas, aunque la elegida termine al viajar o no haya elegida', () => {
    const base = () => {
      const p = eco.crearPartida(economia);
      p.hechas.push('panaderia', 'papeleria', 'cancela', 'cole-2');
      p.nivel_cole = 2;
      p.primera_tienda = 'panaderia';
      return p;
    };
    // a) La elegida (riego) tiene 20 segundos: llega terminada y las chispas pasan a la otra.
    const a = base();
    a.obras.push({ id: 'riego', restante_seg: 20, total_seg: 3900 }, { id: 'pizarra-nueva', restante_seg: 2380, total_seg: 3900 });
    a.obra_elegida = 'riego';
    const va = viaje(a);
    assert.equal(va.campos.franja, 0);
    assert.equal(eco.obraDeLaFranja(va.partida), 'pizarra-nueva');
    assert.deepEqual(viaje(va.partida).campos, va.campos, 'el barrio que vuelve da el mismo código');
    // b) Ninguna elegida, una en obras y otra por inaugurar.
    const b = base();
    b.hechas.push('fuente');
    b.por_inaugurar.push('fuente');
    b.obras.push({ id: 'porche', restante_seg: 452.5, total_seg: 600 });
    const vb = viaje(b);
    assert.equal(vb.campos.franja, 0);
    assert.equal(eco.obraDeLaFranja(vb.partida), 'porche');
    assert.deepEqual(vb.partida.por_inaugurar, ['fuente']);
    assert.deepEqual(viaje(vb.partida).campos, vb.campos);
    // c) Dos en obras y ninguna elegida: manda la primera que se compró, como en la economía.
    const c = base();
    c.obras.push({ id: 'porche', restante_seg: 500, total_seg: 600 }, { id: 'huerto', restante_seg: 900, total_seg: 1440 });
    const vc = viaje(c);
    assert.equal(vc.campos.franja, 1, 'el porche va detrás del huerto en la lista de obras');
    assert.equal(eco.obraDeLaFranja(vc.partida), eco.obraDeLaFranja(c));
  });

  it('las partidas de los cinco alumnos robot, jornada a jornada, se codifican y vuelven con el mismo código', async () => {
    const sim = await import('../herramientas/simular-economia.js');
    let partidas = 0;
    for (const robot of Object.values(sim.ROBOTS)) {
      for (const escenario of [{ jornadas_por_semana: 1, respuestas: 30 }, { jornadas_por_semana: 3, respuestas: 30 }]) {
        for (const semilla of [7919, 15838]) {
          const dado = sim.crearAzar(semilla);
          const estado = { partida: eco.crearPartida(economia), turno_en: 0, hueso: false, hueso_probado: false };
          for (let j = 0; j < 12 * escenario.jornadas_por_semana; j += 1) {
            sim.jugarJornada(economia, robot, escenario, estado, dado);
            const { campos } = viaje(estado.partida);
            assert.deepEqual(viaje(cb.partidaDesdeCampos(campos, economia)).campos, campos, `${robot.nombre}, jornada ${j + 1}`);
            partidas += 1;
          }
        }
      }
    }
    assert.equal(partidas, 5 * 2 * (12 + 36));
  });

  it('las partidas del robot medio, con una jornada por semana, viajan igual con el plano de 4.º', async () => {
    const sim = await import('../herramientas/simular-economia.js');
    const escenario = { jornadas_por_semana: 1, respuestas: 30 };
    const dado = sim.crearAzar(7919);
    const estado = { partida: eco.crearPartida(economia), turno_en: 0, hueso: false, hueso_probado: false };
    for (let j = 0; j < 12; j += 1) {
      sim.jugarJornada(economia, sim.ROBOTS.medio, escenario, estado, dado);
      const tercero = viaje(estado.partida, PLANO).campos;
      const cuarto = viaje(estado.partida, PLANO4).campos;
      const delBarrio = (c) => Object.fromEntries(Object.entries(c).filter(([k]) => !k.startsWith('medalla.') && k !== 'hueso'));
      assert.deepEqual(delBarrio(cuarto), delBarrio(tercero), `jornada ${j + 1}`);
      assert.deepEqual(viaje(cb.partidaDesdeCampos(cuarto, economia), PLANO4).campos, cuarto);
    }
  });

  it('se niega con una obra que no es de la calle o con tres obras en marcha', () => {
    const p = eco.crearPartida(economia);
    p.obras.push({ id: 'fruteria', restante_seg: 600, total_seg: 600 });
    assert.throws(() => cb.camposDeLaPartida(p), /fruteria/);
    const q = eco.crearPartida(economia);
    for (const id of ['cancela', 'fuente', 'porche']) q.obras.push({ id, restante_seg: 600, total_seg: 600 });
    assert.throws(() => cb.camposDeLaPartida(q), /dos/);
  });

  it('el día del código: del 1 de septiembre de 2026 al 20 de junio de 2029', () => {
    assert.equal(cb.diaDeLaFecha('2026-09-01'), 0);
    assert.equal(cb.diaDeLaFecha('2027-01-11'), 132);
    assert.equal(cb.fechaDelDia(132), '2027-01-11');
    assert.equal(cb.fechaDelDia(1023), '2029-06-20');
    assert.equal(cb.diaDeLaFecha('2029-06-21'), null);
    assert.equal(cb.diaDeLaFecha('2026-08-31'), null);
    assert.equal(cb.diaDeLaFecha('no es una fecha'), null);
    for (const dia of [0, 59, 365, 500, 1023]) assert.equal(cb.diaDeLaFecha(cb.fechaDelDia(dia)), dia);
  });
});

// =============================================================================================
describe('7. Los comprobadores de datos terminan sin errores', () => {
  for (const herramienta of ['comprobar-mapa.js', 'comprobar-problemas.js']) {
    it(`herramientas/${herramienta} dice que todo cuadra`, () => {
      const ruta = fileURLToPath(new URL(`../herramientas/${herramienta}`, import.meta.url));
      const r = spawnSync(process.execPath, [ruta], { encoding: 'utf8', timeout: 120000 });
      const final = `${r.stdout ?? ''}${r.stderr ?? ''}`.trim().split('\n').slice(-15).join('\n');
      assert.equal(r.status, 0, `${herramienta} ha terminado con el código ${r.status}:\n${final}`);
      assert.match(r.stdout, /Todo cuadra/);
    });
  }
});
