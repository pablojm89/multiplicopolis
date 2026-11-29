// Pruebas del «código del barrio» de Matemópolis (nucleo/codigo-barrio.js).
//
// Uso:  node --test apps/matemopolis/pruebas/codigo-barrio.test.js
//
// Seis grupos:
//   1. El alfabeto: 23 signos, sin vocales y sin dos que se confundan entre sí.
//   2. El plano de la primera calle: su tamaño REAL (queda escrito aquí para que el documento
//      y el programa no puedan decir cosas distintas) y que no se descuadre de los datos del juego.
//   3. Ida y vuelta: todo barrio que se codifica vuelve igual.
//   4. El control: qué errores de copia delata, y el único que se sabe que no.
//   5. Lo que el niño teclea: minúsculas, espacios, letras parecidas y los siete motivos de rechazo.
//   6. El puente con la partida de sim/economia.js.
//
// El azar de estas pruebas lleva semilla fija: siempre salen los mismos casos.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as cb from '../nucleo/codigo-barrio.js';
import * as eco from '../sim/economia.js';

const leer = (ruta) => JSON.parse(readFileSync(new URL(ruta, import.meta.url), 'utf8'));
const economia = leer('../datos/economia.json');
const mapa = leer('../datos/mapa-destrezas.json');
const textos = leer('../datos/textos-calle-1.json');

const PLANO = cb.PLANO_CALLE_1;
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
function barrioAlAzar(dado) {
  const c = {};
  for (const campo of PLANO.campos) c[campo.nombre] = campo.desde + Math.floor(dado() * campo.valores);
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
    curso: 3,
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
    hueso: cb.DESTREZAS_DE_LA_CALLE_1.indexOf('dar-la-vuelta') + 1,
    ladrillos: 30,
    farol: 0,
    estrellas: 6,
    dia: cb.diaDeLaFecha('2027-01-25'),
    semana: 3,
    jornadas_semana: 1,
  });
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
describe('2. El plano de la primera calle', () => {
  const medida = cb.medirPlano(PLANO);

  it('mide 203,1 bits: 45 caracteres de datos, 48 en total, 12 grupos de cuatro', (t) => {
    assert.equal(medida.campos, 73);
    assert.ok(Math.abs(medida.bits - 203.14) < 0.01, `bits: ${medida.bits}`);
    assert.equal(medida.caracteresDeDatos, 45);
    assert.equal(medida.caracteres, 48);
    assert.equal(medida.grupos, 12);
    t.diagnostic(`bits por bloque: ${Object.entries(medida.bloques).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(' · ')}`);
  });

  it('reparte los bits así entre sus bloques', () => {
    const redondeado = Object.fromEntries(Object.entries(medida.bloques).map(([k, v]) => [k, Math.round(v * 10) / 10]));
    assert.deepEqual(redondeado, {
      ficha: 8.9, elecciones: 23.1, adornos: 13.6, tachon: 10, medallas: 46.6, obras: 43.8, contadores: 39.4, calendario: 17.7,
    });
  });

  it('en 20 caracteres caben 76,9 bits: menos que las medallas y las obras juntas', () => {
    const caben = cb.bitsQueCabenEn(20);
    assert.ok(Math.abs(caben - 76.9) < 0.01);
    assert.ok(medida.bloques.medallas + medida.bloques.obras > caben);
    assert.ok(medida.bits > 2.6 * caben);
  });

  it('con 32 signos en vez de 23 serían 41 de datos y 44 en total: cuatro menos', () => {
    assert.equal(Math.ceil(medida.bits / 5), 41);
  });

  it('no repite nombres de campo y ninguno tiene menos de dos valores', () => {
    const nombres = PLANO.campos.map((c) => c.nombre);
    assert.equal(new Set(nombres).size, nombres.length);
    for (const c of PLANO.campos) assert.ok(c.valores >= 2 && c.que_es.length > 0, c.nombre);
  });

  it('la letra de cada plano es del alfabeto y no es la del cero', () => {
    for (const [letra, plano] of Object.entries(cb.PLANOS)) {
      assert.equal(plano.letra, letra);
      assert.ok(cb.ALFABETO.indexOf(letra) > 0);
    }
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
    assert.equal(economia.adelanto_de_la_noche.regalos_de_reme.length, PLANO.campos.find((c) => c.nombre === 'regalo').valores);
  });

  it('el farol, el tope de ladrillos y las jornadas por semana caben', () => {
    const valores = (nombre) => PLANO.campos.find((c) => c.nombre === nombre).valores;
    assert.equal(valores('farol'), economia.farol.capacidad + 1);
    assert.ok(economia.almacen.base + economia.almacen.por_arreglo * economia.arreglos.lista.length < valores('ladrillos'));
    assert.equal(valores('jornadas_semana'), economia.jornada.tope_por_semana + 1);
  });

  it('sus 24 destrezas y sus 14 medallas son las de la primera calle en datos/mapa-destrezas.json', () => {
    const calle = mapa.destrezas.filter((d) => d.primera_calle);
    assert.deepEqual([...cb.DESTREZAS_DE_LA_CALLE_1].sort(), calle.map((d) => d.id).sort());
    const conMedalla = calle.filter((d) => d.tipo === 'principal' || d.tipo === 'primer-ciclo');
    assert.deepEqual([...cb.MEDALLAS_DE_LA_CALLE_1].sort(), conMedalla.map((d) => d.id).sort());
  });

  it('las listas cerradas de datos/textos-calle-1.json tienen el tamaño que espera el plano', () => {
    const valores = (nombre) => PLANO.campos.find((c) => c.nombre === nombre).valores;
    assert.equal(textos.listas.alias_de_delegado.length, valores('alias'));
    assert.equal(textos.listas.nombres_de_colegio.length + 1, valores('cole'));
    assert.equal(textos.listas.nombres_de_plaza.length + 1, valores('plaza'));
    for (const t of cb.TIENDAS_PRIMERAS) assert.equal(textos.listas.nombres_de_tienda[t].length + 1, valores(`nombre.${t}`));
    assert.equal(textos.papeles_de_tachon.length, cb.PAPELES_DE_TACHON);
  });
});

// =============================================================================================
describe('3. Ida y vuelta', () => {
  it('un barrio recién estrenado', () => {
    const campos = cb.camposVacios();
    const codigo = cb.codificar(campos);
    assert.equal(codigo.length, 48);
    assert.deepEqual(cb.decodificar(codigo), { ok: true, plano: 'calle-1', campos, codigo });
  });

  it('el barrio de Vera tras su tercera jornada', (t) => {
    const campos = barrioDeVera();
    const codigo = cb.codificar(campos);
    t.diagnostic(`código de ejemplo: ${cb.presentar(codigo)}`);
    assert.deepEqual(cb.decodificar(cb.presentar(codigo)).campos, campos);
  });

  it('el barrio con todos los campos en su valor más alto que cumple las reglas', () => {
    const campos = {};
    for (const c of PLANO.campos) campos[c.nombre] = c.desde + c.valores - 1;
    Object.assign(campos, { marcha1: 0, min1: 0, marcha2: 0, min2: 0, franja: 0 });
    assert.deepEqual(cb.decodificar(cb.codificar(campos)).campos, campos);
  });

  it('5 000 barrios al azar vuelven iguales, miden 48 y solo usan el alfabeto', () => {
    const dado = azar(20261129);
    for (let i = 0; i < 5000; i += 1) {
      const campos = barrioAlAzar(dado);
      const codigo = cb.codificar(campos);
      assert.equal(codigo.length, 48);
      assert.ok([...codigo].every((c) => cb.ALFABETO.includes(c)));
      assert.equal(codigo[0], 'C');
      const vuelta = cb.decodificar(codigo);
      assert.equal(vuelta.ok, true, JSON.stringify(vuelta));
      assert.deepEqual(vuelta.campos, campos);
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
    assert.throws(() => cb.codificar({ ...bueno, curso: 2 }), /curso/);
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
  const codigos = [cb.codificar(cb.camposVacios()), cb.codificar(barrioDeVera())];
  for (let i = 0; i < 4; i += 1) codigos.push(cb.codificar(barrioAlAzar(dado)));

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
    assert.equal(probados, codigos.length * 48 * 22);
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

  it('motivo «largo»: dice cuántos esperaba y cuántos hay', () => {
    assert.deepEqual(
      { ...cb.decodificar(codigo.slice(0, 47)), codigo: undefined },
      { ok: false, motivo: 'largo', codigo: undefined, esperados: 48, tecleados: 47 },
    );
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
    const simbolos = [cb.ALFABETO.indexOf('C'), ...Array(45).fill(N - 1)];
    assert.equal(cb.decodificar(aTexto([...simbolos, ...cb.controlDe(simbolos)])).motivo, 'rango');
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
  const elResto = () => {
    const vera = barrioDeVera();
    const propios = new Set(Object.keys(cb.camposDeLaPartida(eco.crearPartida(economia)).campos));
    return Object.fromEntries(Object.entries(vera).filter(([k]) => !propios.has(k)));
  };
  const viaje = (partida) => {
    const { campos, recortes } = cb.camposDeLaPartida(partida);
    const vuelta = cb.decodificar(cb.codificar({ ...elResto(), ...campos }));
    assert.equal(vuelta.ok, true, JSON.stringify(vuelta));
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
    const { partida, recortes } = viaje(p);
    assert.deepEqual(recortes, []);
    assert.deepEqual(loQueViaja(partida), loQueViaja(p));
    assert.deepEqual(partida.obras, [{ id: 'cancela', restante_seg: 240, total_seg: 480 }]);
    assert.equal(partida.jornada, null);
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
