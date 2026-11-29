#!/usr/bin/env node
// Comprueba datos/mapa-destrezas.json contra el currículo oficial y contra las reglas del concepto.
//
// Uso (desde cualquier carpeta):
//   node apps/matemopolis/herramientas/comprobar-mapa.js            comprueba y dice si todo cuadra
//   node apps/matemopolis/herramientas/comprobar-mapa.js --tablas   además imprime las tablas de diseno/02-mapa-de-destrezas.md
//   node apps/matemopolis/herramientas/comprobar-mapa.js --curriculo=/ruta/curriculo-primaria-andalucia.json
//   node apps/matemopolis/herramientas/comprobar-mapa.js --mapa=/ruta/otro-mapa.json   comprueba otra copia del mapa
//
// El currículo oficial no se copia aquí: se lee del repositorio normativa-primaria-andalucia
// (datos/curriculo-primaria-andalucia.json). Si no está junto a este repositorio, hay que dar la ruta
// con --curriculo o con la variable de entorno MATEMOPOLIS_CURRICULO.
//
// Sale con código 0 si no hay errores y con código 1 si los hay. Sin dependencias.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const opciones = Object.fromEntries(process.argv.slice(2).map((a) => {
  const [clave, ...resto] = a.replace(/^--/, '').split('=');
  return [clave, resto.length ? resto.join('=') : true];
}));

const rutaMapa = path.resolve(opciones.mapa || path.join(AQUI, '..', 'datos', 'mapa-destrezas.json'));
const candidatasCurriculo = [
  opciones.curriculo,
  process.env.MATEMOPOLIS_CURRICULO,
  path.join(AQUI, '..', '..', '..', '..', 'normativa-primaria-andalucia', 'datos', 'curriculo-primaria-andalucia.json'),
  '/home/user/normativa-primaria-andalucia/datos/curriculo-primaria-andalucia.json',
].filter((r) => typeof r === 'string' && r);
const rutaCurriculo = candidatasCurriculo.find((r) => fs.existsSync(r));
if (!rutaCurriculo) {
  console.error('No encuentro el currículo oficial. Rutas probadas:\n  ' + candidatasCurriculo.join('\n  '));
  console.error('Indica la ruta con --curriculo=/ruta/curriculo-primaria-andalucia.json');
  process.exit(2);
}

const mapa = JSON.parse(fs.readFileSync(rutaMapa, 'utf8'));
const mat = JSON.parse(fs.readFileSync(rutaCurriculo, 'utf8')).matematicas;

// ---------- Lo oficial ----------
const saberesDe = (ciclo) => mat.saberes_basicos[String(ciclo)].flatMap((b) => b.subbloques.flatMap((sb) => sb.saberes));
const saberes2 = saberesDe(2);
const codigosSaber = { 1: new Set(saberesDe(1).map((s) => s.codigo)), 2: new Set(saberes2.map((s) => s.codigo)) };
const criteriosOficiales = mat.ciclos['2'].criterios;
const codigosCriterio = { 3: new Set(), 4: new Set() };
for (const c of criteriosOficiales) codigosCriterio[c.curso].add(c.codigo);
const numeroDe = (codigo) => codigo.split('.').slice(2).join('.'); // «MAT.3.5.2» → «5.2»
const numerosCriterio = { 3: [...codigosCriterio[3]].map(numeroDe), 4: [...codigosCriterio[4]].map(numeroDe) };
const vinculoOficial = (saberes, curso) => criteriosOficiales
  .filter((c) => c.curso === curso && c.saberes.some((s) => saberes.includes(s))).map((c) => c.codigo);

// ---------- Lo del mapa ----------
const destrezas = mapa.destrezas || [];
const porId = new Map(destrezas.map((d) => [d.id, d]));
const delCiclo = destrezas.filter((d) => d.ciclo === 2);
const seCorrigeSola = (d) => d.tipo === 'principal' || d.tipo === 'practica';
const formas = new Map((mapa.formas_de_responder || []).map((f) => [f.id, f]));
const lugares = new Map((mapa.lugares || []).map((l) => [l.id, l]));
const acciones = new Map((mapa.acciones_del_concepto || []).map((a) => [a.n, a]));
const idsDe = (lista) => new Set((lista || []).map((x) => x.id));
const bloques = idsDe(mapa.bloques);
const tipos = idsDe(mapa.tipos);
const entradas = idsDe(mapa.entradas);
const limites = mapa.limites || {};
const soloMaestro = new Set(mapa.criterios_que_solo_valora_el_maestro || []);
const fueraDelJuego = new Set(mapa.saberes_para_el_maestro?.fuera_del_juego || []);
const soloEnParte = new Set(mapa.saberes_para_el_maestro?.solo_en_parte || []);

// ---------- Registro de resultados ----------
const grupos = [];
let grupoActual = null;
function comprobar(titulo, funcion) {
  grupoActual = { titulo, errores: [], detalle: '' };
  grupos.push(grupoActual);
  try {
    grupoActual.detalle = funcion() || '';
  } catch (e) {
    grupoActual.errores.push('La comprobación se ha roto: ' + e.message);
  }
}
const error = (mensaje) => grupoActual.errores.push(mensaje);
const notas = [];

// ---------- Cuentas de los ejemplos: una calculadora pequeña, sin usar eval ----------
// Admite enteros, + - * / (división exacta), // (cociente), % (resto), paréntesis
// y una sola comparación por línea: =  !=  <  >  <=  >=
function trocear(texto) {
  const trozos = texto.match(/\d+|\/\/|!=|<=|>=|[-+*/%()=<>]/g) || [];
  if (trozos.join('') !== texto.replace(/\s+/g, '')) throw new Error('símbolos que no entiendo');
  return trozos;
}
function evaluarCuenta(texto, tope) {
  const trozos = trocear(texto);
  const literales = trozos.filter((t) => /^\d+$/.test(t)).map(Number);
  let i = 0;
  const vigilar = (n) => {
    if (!Number.isInteger(n) || n < 0) throw new Error('sale un número negativo o no entero');
    if (n > tope) throw new Error(`sale ${n}, mayor que ${tope}`);
    return n;
  };
  const factor = () => {
    const t = trozos[i++];
    if (t === '(') { const v = suma(); if (trozos[i++] !== ')') throw new Error('falta un paréntesis'); return v; }
    if (!/^\d+$/.test(t ?? '')) throw new Error('esperaba un número');
    return vigilar(Number(t));
  };
  const producto = () => {
    let v = factor();
    while (['*', '/', '//', '%'].includes(trozos[i])) {
      const op = trozos[i++];
      const w = factor();
      if (op !== '*' && w === 0) throw new Error('división entre cero');
      if (op === '*') v *= w;
      else if (op === '//') v = Math.floor(v / w);
      else if (op === '%') v %= w;
      else { if (v % w !== 0) throw new Error(`${v} ÷ ${w} no es exacta`); v /= w; }
      vigilar(v);
    }
    return v;
  };
  function suma() {
    let v = producto();
    while (trozos[i] === '+' || trozos[i] === '-') {
      const op = trozos[i++];
      const w = producto();
      v = vigilar(op === '+' ? v + w : v - w);
    }
    return v;
  }
  const izquierda = suma();
  const comparador = trozos[i++];
  const derecha = suma();
  if (i !== trozos.length) throw new Error('sobra algo al final');
  const vale = { '=': izquierda === derecha, '!=': izquierda !== derecha, '<': izquierda < derecha, '>': izquierda > derecha, '<=': izquierda <= derecha, '>=': izquierda >= derecha }[comparador];
  if (vale === undefined) throw new Error('falta la comparación (=, !=, <, >, <=, >=)');
  return { vale, literales, izquierda, derecha };
}

// ---------- Números escritos en los textos ----------
const MILES = /(?<!\d)(\d{1,3})((?:[   ]\d{3})+)(?!\d)/g; // «2 340» es un solo número
const juntarMiles = (texto) => texto.replace(MILES, (m) => m.replace(/[   ]/g, ''));
function numerosDe(texto) {
  return (juntarMiles(texto).match(/\d+/g) || []).map(Number);
}
function fallosDeLimites(texto, tope, admiteFracciones) {
  const fallos = [];
  const limpio = juntarMiles(texto);
  if (/\d[.,]\d/.test(limpio)) fallos.push('hay un número con decimales');
  for (const n of numerosDe(texto)) if (n > tope) fallos.push(`el número ${n} pasa de ${tope}`);
  for (const [, num, den] of limpio.matchAll(/(\d+)\/(\d+)/g)) {
    if (!admiteFracciones) fallos.push(`hay una fracción (${num}/${den}) en una destreza de 1.er ciclo`);
    else if (Number(num) >= Number(den)) fallos.push(`la fracción ${num}/${den} no es propia`);
    else if (Number(den) > limites.denominador_maximo) fallos.push(`la fracción ${num}/${den} tiene denominador mayor que ${limites.denominador_maximo}`);
  }
  return fallos;
}

// =====================================================================================
// 1. Estructura
// =====================================================================================
comprobar('Estructura del archivo', () => {
  for (const clave of ['limites', 'bloques', 'tipos', 'entradas', 'formas_de_responder', 'lugares', 'acciones_del_concepto', 'saberes_para_el_maestro', 'criterios_que_solo_valora_el_maestro', 'saberes_del_ciclo', 'destrezas']) {
    if (mapa[clave] === undefined) error(`Falta la clave «${clave}».`);
  }
  if (porId.size !== destrezas.length) error('Hay identificadores de destreza repetidos.');
  for (const d of destrezas) {
    const quien = `«${d.id}»`;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.id || '')) error(`${quien}: el identificador debe ir en minúsculas, sin tildes y con guiones.`);
    for (const campo of ['nombre', 'bloque', 'ciclo', 'tipo', 'saberes', 'criterios', 'plan', 'capitulo', 'lugares', 'entradas', 'acciones', 'respuesta', 'respuestas_alternativas', 'prerrequisitos', 'generador', 'escalones']) {
      if (d[campo] === undefined || d[campo] === '') error(`${quien}: falta «${campo}».`);
    }
    if (typeof d.primera_calle !== 'boolean') error(`${quien}: «primera_calle» debe ser true o false.`);
    if (typeof d.primera_calle_cuarto !== 'boolean') error(`${quien}: «primera_calle_cuarto» debe ser true o false.`);
    const pideEnCuarto = d.ciclo === 2 && d.plan?.curso === 3 && seCorrigeSola(d);
    if (pideEnCuarto) {
      const ec = d.en_cuarto;
      const vuelve = d.plan.vuelve_en_cuarto;
      if (!ec || !['principal', 'practica', 'previa'].includes(ec.papel)) error(`${quien}: es del plan de 3.º y le falta «en_cuarto» (papel principal, practica o previa).`);
      else if (ec.papel === 'previa' && (vuelve !== undefined || ec.trimestre !== undefined)) error(`${quien}: «en_cuarto» dice que en 4.º es previa, pero vuelve en 4.º o trae trimestre.`);
      else if (ec.papel !== 'previa' && (ec.papel !== d.tipo || ec.trimestre !== vuelve)) error(`${quien}: «en_cuarto» (${ec.papel}, trimestre ${ec.trimestre}) no coincide con su tipo y con «vuelve_en_cuarto» (${d.tipo}, ${vuelve}).`);
    } else if (d.en_cuarto !== undefined) error(`${quien}: «en_cuarto» solo va en las destrezas del plan de 3.º que se corrigen solas.`);
    if (!bloques.has(d.bloque)) error(`${quien}: bloque desconocido «${d.bloque}».`);
    if (!tipos.has(d.tipo)) error(`${quien}: tipo desconocido «${d.tipo}».`);
    if (![1, 2].includes(d.ciclo)) error(`${quien}: el ciclo debe ser 1 o 2.`);
    if ((d.tipo === 'primer-ciclo') !== (d.ciclo === 1)) error(`${quien}: el tipo «primer-ciclo» y el ciclo 1 van juntos.`);
    if (!Array.isArray(d.entradas) || d.entradas.length === 0) error(`${quien}: no dice por dónde entra.`);
    for (const e of d.entradas || []) if (!entradas.has(e)) error(`${quien}: entrada desconocida «${e}».`);
    if (![3, 4].includes(d.plan?.curso) || ![1, 2, 3].includes(d.plan?.trimestre)) error(`${quien}: el plan debe decir curso (3 o 4) y trimestre (1, 2 o 3).`);
    if (d.plan?.vuelve_en_cuarto !== undefined && (d.plan.curso !== 3 || ![1, 2, 3].includes(d.plan.vuelve_en_cuarto))) error(`${quien}: «vuelve_en_cuarto» solo vale en destrezas de 3.º y debe ser un trimestre.`);
    if (!Number.isInteger(d.capitulo) || d.capitulo < 1 || d.capitulo > 6) error(`${quien}: el capítulo debe ir de 1 a 6.`);
    if (d.generador !== `actividades/generadores/${d.bloque}/${d.id}.js`) error(`${quien}: la ruta del generador no sigue «actividades/generadores/<bloque>/<destreza>.js».`);
    if (!Array.isArray(d.escalones) || d.escalones.length !== 3) { error(`${quien}: hacen falta exactamente tres escalones.`); continue; }
    d.escalones.forEach((e, k) => {
      if (e.n !== k + 1) error(`${quien}: los escalones deben ir numerados 1, 2 y 3.`);
      for (const campo of ['enunciado', 'respuesta', 'resolucion']) {
        if (!e.ejemplo?.[campo]) error(`${quien}, escalón ${k + 1}: al ejemplo le falta «${campo}».`);
      }
      if (!e.descripcion) error(`${quien}, escalón ${k + 1}: falta la descripción.`);
      if (e.cuarto !== undefined) {
        if (k !== 2) error(`${quien}: solo el escalón alto (el 3) puede traer números de 4.º («cuarto»).`);
        if (!(d.plan.curso === 3 && d.plan.vuelve_en_cuarto)) error(`${quien}: trae números de 4.º, pero no vuelve en 4.º.`);
        if (!e.cuarto.descripcion || !e.cuarto.ejemplo?.enunciado || !e.cuarto.ejemplo?.respuesta || !e.cuarto.ejemplo?.resolucion) error(`${quien}: al escalón de 4.º le falta la descripción o el ejemplo.`);
      }
    });
  }
  const n = delCiclo.length;
  if (n < 80 || n > 100) error(`Hay ${n} destrezas de 2.º ciclo; el concepto pide entre 80 y 100.`);
  return `${destrezas.length} destrezas: ${n} de 2.º ciclo y ${destrezas.length - n} de 1.er ciclo`;
});

// =====================================================================================
// 2. Códigos oficiales: ninguno inventado
// =====================================================================================
comprobar('Códigos de saberes y criterios: ninguno inventado', () => {
  let usados = 0;
  for (const d of destrezas) {
    const quien = `«${d.id}»`;
    if (!Array.isArray(d.saberes) || d.saberes.length === 0) error(`${quien}: no tiene saberes.`);
    for (const s of d.saberes || []) {
      usados++;
      if (!codigosSaber[d.ciclo]?.has(s)) error(`${quien}: el saber ${s} no existe en la lista oficial del ciclo ${d.ciclo}.`);
    }
    for (const curso of [3, 4]) {
      if (!Array.isArray(d.criterios?.[curso])) { error(`${quien}: faltan los criterios de ${curso}.º (puede ser una lista vacía).`); continue; }
      for (const c of d.criterios[curso]) if (!codigosCriterio[curso].has(c)) error(`${quien}: el criterio ${c} no existe en ${curso}.º.`);
    }
    for (const p of d.practicado_en || []) if (!numerosCriterio[3].includes(p)) error(`${quien}: «practicado_en» cita un criterio que no existe (${p}).`);
    if (d.ciclo === 1 && (d.criterios?.[3]?.length || d.criterios?.[4]?.length)) error(`${quien}: lo de 1.er ciclo no cuenta como evidencia de criterios de 2.º ciclo.`);
  }
  for (const l of lugares.values()) for (const s of l.saberes_del_concepto || []) if (!codigosSaber[2].has(s)) error(`Lugar «${l.id}»: el saber ${s} no existe.`);
  for (const a of acciones.values()) for (const s of a.saberes || []) if (!codigosSaber[2].has(s)) error(`Acción ${a.n}: el saber ${s} no existe.`);
  for (const s of [...fueraDelJuego, ...soloEnParte]) if (!codigosSaber[2].has(s)) error(`Lista del maestro: el saber ${s} no existe.`);
  for (const n of soloMaestro) if (!numerosCriterio[3].includes(n)) error(`«criterios_que_solo_valora_el_maestro» cita un criterio que no existe (${n}).`);
  const lineas = mapa.saberes_del_ciclo || [];
  const conLinea = new Set(lineas.map((x) => x.codigo));
  for (const s of codigosSaber[2]) if (!conLinea.has(s)) error(`A «saberes_del_ciclo» le falta ${s}.`);
  for (const x of lineas) {
    if (!codigosSaber[2].has(x.codigo)) error(`«saberes_del_ciclo» trae un código inventado: ${x.codigo}.`);
    if (!x.que_hace_el_nino) error(`«saberes_del_ciclo»: ${x.codigo} no dice qué hace el niño.`);
    const esperado = fueraDelJuego.has(x.codigo) ? 'maestro' : soloEnParte.has(x.codigo) ? 'maestro, con una rutina del juego' : 'juego';
    if (x.quien_lo_valora !== esperado) error(`«saberes_del_ciclo»: ${x.codigo} debería decir «${esperado}».`);
  }
  if (lineas.length !== codigosSaber[2].size) error(`«saberes_del_ciclo» tiene ${lineas.length} líneas y los saberes oficiales son ${codigosSaber[2].size}.`);
  return `${usados} citas de saberes; ${codigosSaber[2].size} saberes oficiales de 2.º ciclo y ${criteriosOficiales.length} criterios`;
});

// =====================================================================================
// 3. Cobertura de los 68 saberes
// =====================================================================================
comprobar('Cada saber del ciclo tiene al menos una destreza', () => {
  let conPantalla = 0;
  for (const s of codigosSaber[2]) {
    const suyas = delCiclo.filter((d) => d.saberes.includes(s));
    if (suyas.length === 0) { error(`${s} no tiene ninguna destreza.`); continue; }
    const solas = suyas.filter(seCorrigeSola);
    if (solas.length) conPantalla++;
    if (fueraDelJuego.has(s)) {
      if (solas.length) error(`${s} está en la lista «fuera del juego», pero la lleva una destreza que se corrige sola (${solas.map((d) => d.id).join(', ')}).`);
    } else if (soloEnParte.has(s)) {
      if (!suyas.some((d) => d.tipo === 'maestro')) error(`${s} está en la lista «solo en parte», pero no tiene ninguna destreza del maestro.`);
    } else if (solas.length === 0) {
      error(`${s} solo tiene destrezas del maestro y no está en la lista del apartado 4.2 del concepto.`);
    }
  }
  if (fueraDelJuego.size + soloEnParte.size !== 12) error(`La lista del maestro debería tener 12 saberes y tiene ${fueraDelJuego.size + soloEnParte.size}.`);
  return `${codigosSaber[2].size} saberes: ${conPantalla} con alguna destreza que se corrige sola y ${codigosSaber[2].size - conPantalla} solo con el maestro`;
});

// =====================================================================================
// 4. El vínculo oficial saber-criterio se guarda aparte y coincide con la Orden
// =====================================================================================
comprobar('El vínculo oficial saber-criterio está bien copiado', () => {
  let distintas = 0;
  for (const d of delCiclo) {
    for (const curso of [3, 4]) {
      const esperado = vinculoOficial(d.saberes, curso);
      const guardado = d.vinculo_oficial?.[curso] || [];
      if (esperado.join() !== guardado.join()) error(`«${d.id}»: el vínculo oficial de ${curso}.º debería ser [${esperado.join(', ')}].`);
    }
    const propios = d.criterios?.[4] || [];
    if (propios.length && !propios.some((c) => (d.vinculo_oficial?.[4] || []).includes(c))) distintas++;
  }
  return `${delCiclo.length} destrezas; en ${distintas} el criterio «por lo que hace el niño» no coincide con ninguno de los que la Orden liga a sus saberes`;
});

// =====================================================================================
// 5. Criterios
// =====================================================================================
comprobar('Criterios: cada destreza dice cuál evidencia', () => {
  let sinCriterio = 0;
  for (const d of delCiclo) {
    const quien = `«${d.id}»`;
    const n3 = (d.criterios?.[3] || []).map(numeroDe);
    const n4 = (d.criterios?.[4] || []).map(numeroDe);
    if (n3.includes('2.3')) error(`${quien}: el criterio 2.3 no existe en 3.º.`);
    for (const n of n3) if (!n4.includes(n)) error(`${quien}: el criterio ${n} está en 3.º y no en 4.º.`);
    for (const n of n4) if (!n3.includes(n) && n !== '2.3' && d.plan.curso === 3) error(`${quien}: el criterio ${n} está en 4.º y no en 3.º (solo el 2.3 puede faltar en 3.º).`);
    const delCurso = d.plan.curso === 3 ? n3 : n4;
    if (d.sin_criterio) {
      sinCriterio++;
      if (n3.length || n4.length) error(`${quien}: no puede tener criterios y «sin_criterio» a la vez.`);
      if (d.tipo === 'maestro') error(`${quien}: una destreza del maestro debe decir qué criterio valora.`);
    } else if (delCurso.length === 0) {
      error(`${quien}: no tiene criterio para su curso (${d.plan.curso}.º) ni explica por qué en «sin_criterio».`);
    }
    for (const n of n4) {
      if (soloMaestro.has(n) && d.tipo !== 'maestro') error(`${quien}: el criterio ${n} solo lo valora el maestro; una destreza que se corrige sola no puede darlo como evidencia (use «practicado_en»).`);
    }
  }
  return `${delCiclo.length - sinCriterio} destrezas con criterio y ${sinCriterio} de cálculo sin contexto, sin criterio propio`;
});

comprobar('Cada criterio de 3.º tiene alguna destreza en los capítulos 1 a 3', () => {
  const sinPantalla = [];
  const conUnaSola = [];
  for (const n of numerosCriterio[3]) {
    const suyas = delCiclo.filter((d) => d.plan.curso === 3 && d.capitulo <= 3 && d.criterios[3].map(numeroDe).includes(n));
    if (suyas.length === 0) { error(`El criterio ${n} de 3.º no tiene ninguna destreza del plan de 3.º en los capítulos 1 a 3.`); continue; }
    if (soloMaestro.has(n)) sinPantalla.push(n);
    else if (!suyas.some(seCorrigeSola)) error(`El criterio ${n} de 3.º solo tiene destrezas del maestro en los capítulos 1 a 3.`);
    else if (suyas.filter(seCorrigeSola).length === 1) conUnaSola.push(`${n} (${suyas.find(seCorrigeSola).id})`);
  }
  if (conUnaSola.length) notas.push(`Criterios de 3.º con una sola destreza que se corrige sola en los capítulos 1 a 3: ${conUnaSola.join('; ')}. El concepto pide dos tipos de tarea con diez respuestas cada uno para proponer un grado: con una sola, el informe dirá «sin datos bastantes».`);
  if (numerosCriterio[3].length !== 16) error(`Esperaba 16 criterios en 3.º y la lista oficial trae ${numerosCriterio[3].length}.`);
  return `los 16; de ellos ${sinPantalla.length} (${sinPantalla.join(', ')}) solo con destrezas del maestro, como dice el concepto`;
});

comprobar('Cada criterio de 4.º tiene alguna destreza', () => {
  for (const n of numerosCriterio[4]) {
    const suyas = delCiclo.filter((d) => d.criterios[4].map(numeroDe).includes(n));
    if (suyas.length === 0) error(`El criterio ${n} de 4.º no tiene ninguna destreza.`);
    else if (!soloMaestro.has(n) && !suyas.some(seCorrigeSola)) error(`El criterio ${n} de 4.º solo tiene destrezas del maestro.`);
  }
  if (numerosCriterio[4].length !== 17) error(`Esperaba 17 criterios en 4.º y la lista oficial trae ${numerosCriterio[4].length}.`);
  return 'los 17, incluido el 2.3';
});

// =====================================================================================
// 6. Prerrequisitos
// =====================================================================================
comprobar('Prerrequisitos: existen, no forman ciclos y van antes', () => {
  let enlaces = 0;
  const momento = (d) => (d.ciclo === 1 ? 0 : d.plan.curso * 10 + d.plan.trimestre);
  const previosSinProgramar = [];
  for (const d of destrezas) {
    const quien = `«${d.id}»`;
    if (new Set(d.prerrequisitos).size !== d.prerrequisitos.length) error(`${quien}: repite un prerrequisito.`);
    for (const p of d.prerrequisitos) {
      enlaces++;
      const previa = porId.get(p);
      if (!previa) { error(`${quien}: el prerrequisito «${p}» no existe.`); continue; }
      if (p === d.id) error(`${quien}: se tiene a sí misma como prerrequisito.`);
      if (previa.tipo === 'maestro') error(`${quien}: una destreza del maestro («${p}») no puede ser prerrequisito, porque el motor no sabe si está superada.`);
      if (momento(previa) > momento(d)) error(`${quien}: su prerrequisito «${p}» llega más tarde en el plan.`);
      if (previa.ciclo === 2 && previa.capitulo > d.capitulo) error(`${quien} (capítulo ${d.capitulo}): su prerrequisito «${p}» se entrega en un capítulo posterior (${previa.capitulo}).`);
      if (previa.ciclo === 1 && previa.capitulo > d.capitulo) previosSinProgramar.push(`${d.id} ← ${p}`);
      if (d.primera_calle && previa.ciclo === 2 && !previa.primera_calle) error(`${quien} es de la lista de 3.º de la primera calle, pero su prerrequisito «${p}» no lo es.`);
      if (d.primera_calle_cuarto && previa.ciclo === 2 && !previa.primera_calle && !previa.primera_calle_cuarto) error(`${quien} es de la lista de 4.º de la primera calle, pero su prerrequisito «${p}» no está en ninguna de las dos listas.`);
    }
  }
  // Ciclos: recorrido en profundidad con tres colores.
  const estado = new Map();
  const visitar = (id, camino) => {
    if (estado.get(id) === 'hecho' || !porId.has(id)) return;
    if (estado.get(id) === 'abierto') { error('Ciclo de prerrequisitos: ' + [...camino.slice(camino.indexOf(id)), id].join(' → ')); return; }
    estado.set(id, 'abierto');
    for (const p of porId.get(id).prerrequisitos) visitar(p, [...camino, id]);
    estado.set(id, 'hecho');
  };
  for (const d of destrezas) visitar(d.id, []);
  if (previosSinProgramar.length) notas.push(`Escalones previos de 1.er ciclo que se entregan después que la destreza que los necesita (${previosSinProgramar.length}): ${previosSinProgramar.join('; ')}. Mientras no existan, a quien le falte ese escalón solo se le puede bajar al escalón 1 de la destreza.`);
  return `${enlaces} enlaces, ningún ciclo`;
});

// =====================================================================================
// 7. Formas de responder
// =====================================================================================
comprobar('Cada destreza usa una forma de responder conocida', () => {
  const usadas = new Set();
  for (const d of destrezas) {
    const quien = `«${d.id}»`;
    for (const r of [d.respuesta, ...(d.respuestas_alternativas || [])]) {
      const forma = formas.get(r);
      if (!forma) { error(`${quien}: forma de responder desconocida «${r}».`); continue; }
      usadas.add(r);
      if (d.primera_calle && !forma.primera_calle) error(`${quien} es de la lista de 3.º de la primera calle y pide «${r}», que no es una de sus seis formas de responder.`);
      if (d.primera_calle_cuarto && !forma.primera_calle) error(`${quien} es de la lista de 4.º de la primera calle y pide «${r}», que no es una de sus seis formas de responder.`);
      if (forma.capitulo > d.capitulo) error(`${quien} (capítulo ${d.capitulo}) pide «${r}», que es una pieza del capítulo ${forma.capitulo}.`);
    }
    for (const r of d.respuestas_mas_adelante || []) {
      const forma = formas.get(r);
      if (!forma) { error(`${quien}: «respuestas_mas_adelante» cita una forma desconocida «${r}».`); continue; }
      usadas.add(r);
      if (forma.capitulo <= d.capitulo) error(`${quien}: «${r}» ya existe en su capítulo; no es «más adelante».`);
    }
    if ((d.tipo === 'maestro') !== (d.respuesta === 'fuera-de-pantalla')) error(`${quien}: «fuera-de-pantalla» y el tipo «maestro» van juntos.`);
    if ((d.tipo === 'maestro') !== (d.entradas.join() === 'aula')) error(`${quien}: las destrezas del maestro, y solo ellas, entran únicamente por la capa de aula.`);
  }
  for (const f of formas.values()) if (!usadas.has(f.id)) error(`La forma de responder «${f.id}» no la usa ninguna destreza.`);
  const seis = [...formas.values()].filter((f) => f.primera_calle).length;
  if (seis !== 6) error(`La primera calle debe tener seis formas de responder y hay ${seis}.`);
  const nuevas = [...formas.values()].filter((f) => f.pieza_nueva).length;
  return `6 de la primera calle y ${nuevas} piezas nuevas en los capítulos 2 a 5`;
});

// =====================================================================================
// 8. Lugares y tablas del concepto (apartados 6.3 y 4.2)
// =====================================================================================
comprobar('Lugares: existen y la tabla 6.3 del concepto queda cubierta', () => {
  let parejas = 0;
  for (const d of destrezas) {
    const quien = `«${d.id}»`;
    if (!Array.isArray(d.lugares) || d.lugares.length === 0) { error(`${quien}: no dice en qué lugar sale.`); continue; }
    for (const l of d.lugares) if (!lugares.has(l)) error(`${quien}: lugar desconocido «${l}».`);
    const capitulos = d.lugares.filter((l) => lugares.has(l)).map((l) => lugares.get(l).capitulo);
    if (capitulos.length && Math.min(...capitulos) > d.capitulo) error(`${quien} (capítulo ${d.capitulo}): ninguno de sus lugares existe todavía en ese capítulo.`);
  }
  for (const l of lugares.values()) {
    const aqui = delCiclo.filter((d) => d.lugares.includes(l.id));
    if (aqui.length === 0 && l.id !== 'obra') error(`El lugar «${l.id}» no tiene ninguna destreza.`);
    for (const s of l.saberes_del_concepto || []) {
      parejas++;
      if (!aqui.some((d) => d.saberes.includes(s))) error(`Tabla 6.3: en «${l.id}» el concepto pone ${s} y ninguna destreza de ese lugar lo lleva.`);
    }
  }
  return `${lugares.size} lugares y ${parejas} parejas lugar-saber de la tabla 6.3`;
});

comprobar('Catálogo acción-cuenta del apartado 4.2: las 42 acciones tienen destreza', () => {
  if (acciones.size !== 42) error(`El catálogo debería tener 42 acciones y tiene ${acciones.size}.`);
  for (const d of destrezas) for (const n of d.acciones || []) if (!acciones.has(n)) error(`«${d.id}» cita la acción ${n}, que no existe.`);
  for (const a of acciones.values()) {
    const suyas = delCiclo.filter((d) => (d.acciones || []).includes(a.n));
    if (suyas.length === 0) { error(`La acción ${a.n} («${a.accion}») no tiene ninguna destreza.`); continue; }
    for (const s of a.saberes) if (!suyas.some((d) => d.saberes.includes(s))) error(`Acción ${a.n}: el concepto pone ${s} y ninguna de sus destrezas lo lleva.`);
    for (const e of a.entradas) if (!suyas.some((d) => d.entradas.includes(e))) error(`Acción ${a.n}: el concepto dice que entra por «${e}» y ninguna de sus destrezas entra por ahí.`);
  }
  return '42 acciones';
});

// =====================================================================================
// 9. La primera calle (apartado 12.2)
// =====================================================================================
const listas = mapa.primera_calle_por_curso || {};
const lugaresCalle = new Set(mapa.lugares_de_la_primera_calle || []);
/** Papel de una destreza en la lista de un curso: principal, practica, primer-ciclo (3.º) o previa (4.º). */
function papelEnLaLista(d, curso) {
  if (curso === 3) return d.tipo;
  if (d.plan.curso === 4) return d.tipo;
  return d.en_cuarto?.papel ?? 'previa';
}
function comprobarLista(curso, campo, reparto) {
  const calle = destrezas.filter((d) => d[campo]);
  const total = Object.values(reparto).reduce((s, n) => s + n, 0);
  if (calle.length !== total) error(`La lista de ${curso}.º tiene ${calle.length} destrezas y deben ser ${total}.`);
  for (const [papel, n] of Object.entries(reparto)) {
    const hay = calle.filter((d) => papelEnLaLista(d, curso) === papel).length;
    if (hay !== n) error(`En la lista de ${curso}.º debe haber ${n} de papel «${papel}» y hay ${hay}.`);
  }
  // La lista escrita en la cabecera del mapa coincide con las marcas de cada destreza.
  const escrita = listas[curso];
  if (!escrita) error(`Falta «primera_calle_por_curso.${curso}».`);
  else {
    const claves = curso === 3 ? { principales: 'principal', practica: 'practica', primer_ciclo: 'primer-ciclo' } : { principales: 'principal', practica: 'practica', previas_de_tercero: 'previa' };
    for (const [clave, papel] of Object.entries(claves)) {
      const ids = escrita[clave] || [];
      const marcadas = calle.filter((d) => papelEnLaLista(d, curso) === papel).map((d) => d.id);
      for (const id of ids) if (!marcadas.includes(id)) error(`«primera_calle_por_curso.${curso}.${clave}» cita «${id}», que no está marcada así en su destreza.`);
      for (const id of marcadas) if (!ids.includes(id)) error(`«${id}» está marcada como ${papel} de la lista de ${curso}.º y no sale en «primera_calle_por_curso.${curso}.${clave}».`);
    }
  }
  for (const d of calle) {
    const quien = `«${d.id}»`;
    if (d.capitulo !== 1) error(`${quien} es de la lista de ${curso}.º de la primera calle y no está en el capítulo 1.`);
    if (!d.lugares.some((l) => lugaresCalle.has(l))) error(`${quien} es de la lista de ${curso}.º y no tiene sitio en ningún lugar de la primera calle.`);
    const papel = papelEnLaLista(d, curso);
    if (curso === 3 && d.ciclo === 2 && (d.plan.curso !== 3 || d.plan.trimestre > 2)) error(`${quien} es de la lista de 3.º (hasta el segundo trimestre), pero su plan la abre más tarde.`);
    if (curso === 4 && d.ciclo === 1) error(`${quien}: en 4.º el escalón previo es de 3.º, no de 1.er ciclo.`);
    if (curso === 4 && papel !== 'previa') {
      const trimestre = d.plan.curso === 4 ? d.plan.trimestre : d.plan.vuelve_en_cuarto;
      if (!trimestre || trimestre > 2) error(`${quien} es ${papel} de la lista de 4.º, pero el plan de 4.º no la abre en el primer o el segundo trimestre.`);
    }
    if (curso === 4 && papel === 'previa' && d.plan.curso !== 3) error(`${quien}: una previa de 4.º tiene que ser del plan de 3.º.`);
  }
  return calle;
}
comprobar('La primera calle en 3.º: las 24 destrezas del apartado 12.2', () => {
  comprobarLista(3, 'primera_calle', { principal: 10, practica: 10, 'primer-ciclo': 4 });
  for (const l of lugaresCalle) if (!lugares.has(l) || lugares.get(l).capitulo !== 1) error(`«lugares_de_la_primera_calle» cita «${l}», que no es un lugar del capítulo 1.`);
  for (const d of destrezas) {
    if (d.capitulo === 1 && !d.primera_calle && !d.primera_calle_cuarto && seCorrigeSola(d)) {
      if (!d.nota) error(`«${d.id}» está en el capítulo 1, se corrige sola y no está en ninguna de las dos listas: hay que explicarlo en «nota».`);
      else notas.push(`«${d.id}» va en el capítulo 1 pero fuera de las dos listas: ${d.nota}`);
    }
  }
  return '10 principales, 10 de práctica y 4 de 1.er ciclo';
});

let resumenCuarto = '';
comprobar('La primera calle en 4.º: las 30 destrezas del apartado 12.2', () => {
  const cuarto = comprobarLista(4, 'primera_calle_cuarto', { principal: 10, practica: 10, previa: 10 });
  const tercero = destrezas.filter((d) => d.primera_calle);
  const comunes = cuarto.filter((d) => d.primera_calle).length;
  const juntas = new Set([...tercero, ...cuarto].map((d) => d.id)).size;
  if (comunes !== 14) error(`El concepto dice que 14 de las 30 de 4.º ya están en la de 3.º, y son ${comunes}.`);
  if (juntas !== 40) error(`El concepto dice que las dos listas suman 40 destrezas distintas, y son ${juntas}.`);
  resumenCuarto = `${comunes} en las dos listas; ${juntas} distintas entre las dos`;
  return `10 principales, 10 de práctica y 10 de 3.º como escalón previo; ${resumenCuarto}`;
});

// La nota automática: qué criterios pueden tener nota con la primera calle (concepto, apartado 9, punto 3).
comprobar('La nota con la primera calle: criterios con destrezas bastantes en cada curso', () => {
  const partes = [];
  for (const [curso, campo] of [[3, 'primera_calle'], [4, 'primera_calle_cuarto']]) {
    const cuentan = destrezas.filter((d) => d[campo] && ['principal', 'practica'].includes(papelEnLaLista(d, curso)));
    const unaSola = [];
    const sinPrincipal = [];
    for (const n of numerosCriterio[curso]) {
      if (soloMaestro.has(n)) continue;
      const suyas = cuentan.filter((d) => d.criterios[curso].map(numeroDe).includes(n));
      if (!suyas.length) continue;
      if (suyas.length === 1) unaSola.push(`${n} (${suyas[0].id})`);
      if (!suyas.some((d) => papelEnLaLista(d, curso) === 'principal')) sinPrincipal.push(n);
    }
    for (const d of destrezas.filter((x) => x[campo] && ['previa', 'primer-ciclo'].includes(papelEnLaLista(x, curso)))) {
      if (curso === 3 && d.criterios[3].length) error(`«${d.id}» es de 1.er ciclo y da criterios de 3.º.`);
    }
    notas.push(`Nota con la primera calle en ${curso}.º. Criterios con una sola destreza que cuenta: ${unaSola.join('; ') || 'ninguno'}. Criterios sin ninguna principal: ${sinPrincipal.join(', ') || 'ninguno'}. En ellos, la nota sale solo del día de revisión (concepto, apartado 9).`);
    partes.push(`${curso}.º: ${cuentan.length} destrezas que cuentan; ${unaSola.length} criterios con una sola y ${sinPrincipal.length} sin principal`);
  }
  return partes.join(' · ');
});

// =====================================================================================
// 10. El plan por trimestres
// =====================================================================================
comprobar('Plan: no más de diez destrezas principales por trimestre', () => {
  const partes = [];
  for (const curso of [3, 4]) for (const trimestre of [1, 2, 3]) {
    const propias = delCiclo.filter((d) => d.tipo === 'principal' && d.plan.curso === curso && d.plan.trimestre === trimestre).length;
    const vuelven = curso === 4 ? delCiclo.filter((d) => d.tipo === 'principal' && d.plan.curso === 3 && d.plan.vuelve_en_cuarto === trimestre).length : 0;
    const n = propias + vuelven;
    if (n > limites.principales_por_trimestre_maximo) error(`${curso}.º, trimestre ${trimestre}: ${n} principales (contando las de 3.º que vuelven), más de ${limites.principales_por_trimestre_maximo}.`);
    if (propias === 0) error(`${curso}.º, trimestre ${trimestre}: no hay ninguna destreza principal.`);
    partes.push(`${curso}.º T${trimestre}: ${propias}${vuelven ? ` (+${vuelven} que vuelven)` : ''}`);
  }
  return partes.join(' · ') + ` · total ${delCiclo.filter((d) => d.tipo === 'principal').length}`;
});

// =====================================================================================
// 11. Los ejemplos: límites del ciclo y cuentas
// =====================================================================================
comprobar('Ejemplos: ningún número mayor de 9 999, ningún decimal, fracciones propias hasta doceavos', () => {
  let textos = 0;
  for (const d of destrezas) {
    const tope = d.ciclo === 1 ? limites.numero_maximo_primer_ciclo : limites.numero_maximo;
    const revisar = (texto, donde) => {
      textos++;
      for (const f of fallosDeLimites(texto, tope, d.ciclo === 2)) error(`«${d.id}», ${donde}: ${f}.`);
    };
    revisar(d.nombre, 'nombre');
    for (const e of d.escalones) {
      revisar(e.descripcion, `escalón ${e.n}`);
      for (const campo of ['enunciado', 'respuesta', 'resolucion']) revisar(e.ejemplo[campo], `escalón ${e.n}, ${campo}`);
      if (e.cuarto) {
        revisar(e.cuarto.descripcion, `escalón ${e.n} de 4.º`);
        for (const campo of ['enunciado', 'respuesta', 'resolucion']) revisar(e.cuarto.ejemplo[campo], `escalón ${e.n} de 4.º, ${campo}`);
      }
    }
  }
  for (const x of mapa.saberes_del_ciclo || []) for (const f of fallosDeLimites(x.que_hace_el_nino, limites.numero_maximo, true)) error(`«saberes_del_ciclo», ${x.codigo}: ${f}.`);
  return `${textos} textos revisados`;
});

let conCuenta = 0;
let mirando = 0;
comprobar('Ejemplos: las cuentas están bien hechas y la respuesta sale de ellas', () => {
  let cuentas = 0;
  for (const d of destrezas) {
    const tope = d.ciclo === 1 ? limites.numero_maximo_primer_ciclo : limites.numero_maximo;
    for (const e of d.escalones.flatMap((x) => (x.cuarto ? [x, { ...x.cuarto, n: `${x.n} de 4.º` }] : [x]))) {
      const donde = `«${d.id}», escalón ${e.n}`;
      if (e.se_comprueba === 'mirando') {
        mirando++;
        if (e.comprobacion) error(`${donde}: dice «mirando» y trae cuentas.`);
        continue;
      }
      if (e.se_comprueba !== 'con cuenta') { error(`${donde}: «se_comprueba» debe ser «con cuenta» o «mirando».`); continue; }
      conCuenta++;
      if (!Array.isArray(e.comprobacion) || e.comprobacion.length === 0) { error(`${donde}: faltan las cuentas de comprobación.`); continue; }
      const disponibles = new Set(numerosDe(e.ejemplo.enunciado));
      for (const cuenta of e.comprobacion) {
        cuentas++;
        try {
          const r = evaluarCuenta(cuenta, tope);
          if (!r.vale) error(`${donde}: la cuenta «${cuenta}» es falsa (${r.izquierda} frente a ${r.derecha}).`);
          for (const n of r.literales) disponibles.add(n);
        } catch (x) {
          error(`${donde}: no puedo comprobar «${cuenta}»: ${x.message}.`);
        }
      }
      for (const n of numerosDe(e.ejemplo.respuesta)) {
        if (!disponibles.has(n)) error(`${donde}: el ${n} de la respuesta no sale ni del enunciado ni de las cuentas de comprobación.`);
      }
    }
  }
  return `${conCuenta} ejemplos con ${cuentas} cuentas recalculadas; ${mirando} ejemplos sin números que calcular (se comprueban mirando)`;
});

// =====================================================================================
// 12. Decisiones de Pablo del 29-11-2026 que tocan al mapa
// =====================================================================================
/** Todos los textos de una destreza, con dónde están. */
function textosDe(d) {
  const lista = [['nombre', d.nombre], ['nota', d.nota || '']];
  for (const e of d.escalones) {
    lista.push([`escalón ${e.n}`, e.descripcion]);
    for (const campo of ['enunciado', 'respuesta', 'resolucion']) lista.push([`escalón ${e.n}, ${campo}`, e.ejemplo[campo]]);
    if (e.cuarto) for (const campo of ['enunciado', 'respuesta', 'resolucion']) lista.push([`escalón ${e.n} de 4.º, ${campo}`, e.cuarto.ejemplo[campo]]);
  }
  return lista;
}
// Formatos de cálculo ABN que no deben salir en el ejemplo resuelto por defecto (el documento 03 los nombra).
const MARCAS_ABN = [/\bABN\b/, /\ble paso\b/i, /\brejilla\b/i, /\bdetracci/i, /\bescalera\b/i, /\ble quito [^.;]* y quedan\b/i, /\bde [^.;]* a [^.;]* van [^.;]*; de [^.;]* a [^.;]* van\b/i];
comprobar('El ejemplo resuelto va en estilo tradicional; el ABN es una opción del montaje', () => {
  const ejemplo = mapa.ejemplo_resuelto || {};
  if (ejemplo.estilo_por_defecto !== 'tradicional') error('«ejemplo_resuelto.estilo_por_defecto» tiene que ser «tradicional» (decisión de Pablo).');
  if (ejemplo.opcion_del_montaje !== 'abn') error('«ejemplo_resuelto.opcion_del_montaje» tiene que ser «abn».');
  if (ejemplo.abn_en_la_entrega_1a !== false) error('El ABN no entra en la primera calle: «abn_en_la_entrega_1a» tiene que ser false.');
  let revisados = 0;
  for (const d of destrezas) {
    for (const e of d.escalones) {
      for (const [donde, texto] of [[`escalón ${e.n}`, e.ejemplo.resolucion], [`escalón ${e.n} de 4.º`, e.cuarto?.ejemplo?.resolucion]]) {
        if (!texto) continue;
        revisados++;
        for (const marca of MARCAS_ABN) if (marca.test(texto)) error(`«${d.id}», ${donde}: el ejemplo resuelto parece de estilo ABN («${texto.match(marca)[0]}»).`);
      }
    }
  }
  return `${revisados} ejemplos resueltos revisados`;
});

comprobar('«Cuarto y mitad»: tres cuartos de kilo (750 g), solo en la calle 2 y en gramos', () => {
  const regla = limites.cuarto_y_mitad;
  if (!regla) { error('Falta «limites.cuarto_y_mitad».'); return ''; }
  if (regla.gramos !== 750) error(`«cuarto y mitad» vale ${regla.gramos} g en el mapa; la lectura de la respuesta de Pablo son 750 g.`);
  if (regla.solo_en_el_capitulo !== 2 || regla.siempre_en_gramos !== true) error('«cuarto y mitad» va solo en la calle 2 y siempre en gramos.');
  let veces = 0;
  for (const d of destrezas) {
    for (const [donde, texto] of textosDe(d)) {
      if (!/cuarto y mitad/i.test(texto)) continue;
      veces++;
      if (!regla.confirmado) error(`«${d.id}», ${donde}: usa «cuarto y mitad» y Pablo aún no ha confirmado la cantidad; hasta entonces no se escribe ningún enunciado con esa expresión.`);
      const enCalle2 = d.lugares.every((l) => lugares.get(l)?.capitulo === 2);
      if (!enCalle2) error(`«${d.id}», ${donde}: «cuarto y mitad» solo puede salir en lugares de la calle 2.`);
      if (/375/.test(juntarMiles(texto))) error(`«${d.id}», ${donde}: «cuarto y mitad» con 375 g; en la zona de Pablo son 750 g.`);
      if (!/750\s*g/.test(juntarMiles(texto).replace(/(\d)\s+(\d)/g, '$1$2'))) error(`«${d.id}», ${donde}: «cuarto y mitad» tiene que ir dicho en gramos (750 g).`);
      if (/\d+\/\d+/.test(texto)) error(`«${d.id}», ${donde}: «cuarto y mitad» nunca como suma de fracciones.`);
    }
  }
  return `${regla.gramos} g, ${regla.confirmado ? 'confirmado' : 'sin confirmar'}; ${veces} textos la usan`;
});

const ROMANOS = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
function valorRomano(texto) {
  let total = 0;
  for (let i = 0; i < texto.length; i++) {
    const v = ROMANOS[texto[i]];
    const siguiente = ROMANOS[texto[i + 1]] || 0;
    total += v < siguiente ? -v : v;
  }
  return total;
}
comprobar('Números romanos: solo hasta el XII', () => {
  const d = porId.get('numeros-romanos');
  if (!d) { error('No encuentro «numeros-romanos».'); return ''; }
  let vistos = 0;
  for (const [donde, texto] of textosDe(d)) {
    for (const [romano] of texto.matchAll(/\b[IVXLCDM]{1,7}\b/g)) {
      vistos++;
      const v = valorRomano(romano);
      if (v > 12) error(`«numeros-romanos», ${donde}: ${romano} vale ${v}; solo se reconocen hasta el XII.`);
    }
  }
  return `${vistos} números romanos en los ejemplos`;
});

// =====================================================================================
// 13. Lo que leen el motor de dominio, el timbre y el resguardo
// =====================================================================================
const llevaMedalla = (d) => d.tipo === 'principal' || d.tipo === 'primer-ciclo';
const enLasListas = (d) => d.primera_calle || d.primera_calle_cuarto;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

comprobar('Nombre corto para el niño: en plural, de 32 letras como mucho y sin repetir', () => {
  const maximo = limites.nombre_corto_maximo;
  if (!Number.isInteger(maximo)) error('Falta «limites.nombre_corto_maximo».');
  const vistos = new Map();
  let con = 0;
  for (const d of destrezas) {
    const quien = `«${d.id}»`;
    const corto = d.nombre_corto;
    if (d.tipo === 'maestro') {
      if (corto !== undefined) error(`${quien}: es del maestro y no sale en el timbre; no lleva «nombre_corto».`);
      continue;
    }
    if (typeof corto !== 'string' || !corto) { error(`${quien}: le falta «nombre_corto» (el timbre dice «Ya te salen {destreza}» y el resguardo, «Mi hueso de hoy: {hueso}»).`); continue; }
    con++;
    if (corto.length > maximo) error(`${quien}: el nombre corto «${corto}» tiene ${corto.length} letras y el renglón del resguardo admite ${maximo}.`);
    if (!/^(los|las) \S/.test(corto)) error(`${quien}: el nombre corto «${corto}» tiene que empezar por «los» o «las», para que encaje detrás de «Ya te salen…».`);
    if (corto !== corto.trim() || /\s{2}|[.:;]$/.test(corto)) error(`${quien}: al nombre corto «${corto}» le sobran espacios o el punto final.`);
    for (const f of fallosDeLimites(corto, d.ciclo === 1 ? limites.numero_maximo_primer_ciclo : limites.numero_maximo, d.ciclo === 2)) error(`${quien}, nombre corto: ${f}.`);
    if (vistos.has(corto)) error(`${quien} y «${vistos.get(corto)}» tienen el mismo nombre corto, «${corto}».`);
    vistos.set(corto, d.id);
  }
  const largo = Math.max(0, ...[...vistos.keys()].map((t) => t.length));
  return `${con} nombres cortos; el más largo, de ${largo} letras`;
});

// Los generadores que ya están escritos dicen qué variantes tiene su escalón alto.
const generadores = new Map();
for (const d of destrezas) {
  const ruta = path.join(AQUI, '..', d.generador || '');
  if (!d.generador || !fs.existsSync(ruta)) continue;
  try {
    generadores.set(d.id, await import(pathToFileURL(ruta).href));
  } catch (x) {
    generadores.set(d.id, { fallo: x.message });
  }
}

comprobar('Variantes del oro y respuesta ágil: en las 40 de la primera calle, y como en los generadores', () => {
  let conVariantes = 0;
  let agiles = 0;
  let cotejadas = 0;
  for (const d of destrezas) {
    const quien = `«${d.id}»`;
    const necesita = llevaMedalla(d) && enLasListas(d);
    if (d.variantes !== undefined) {
      if (!llevaMedalla(d)) error(`${quien}: no lleva medalla y trae «variantes», que solo sirven para el oro.`);
      if (!Array.isArray(d.variantes)) error(`${quien}: «variantes» tiene que ser una lista.`);
      else {
        conVariantes++;
        if (new Set(d.variantes).size !== d.variantes.length) error(`${quien}: hay variantes repetidas.`);
        for (const v of d.variantes) if (!SLUG.test(v)) error(`${quien}: la variante «${v}» debe ir en minúsculas, sin tildes y con guiones.`);
        if (d.variantes.length === 1) error(`${quien}: una sola variante no exige nada; si el escalón alto no tiene variantes, la lista va vacía.`);
      }
    } else if (necesita) error(`${quien}: lleva medalla en la primera calle y le faltan las «variantes» de su escalón alto (concepto, apartado 8).`);
    if (d.fluidez !== undefined && typeof d.fluidez !== 'boolean') error(`${quien}: «fluidez» tiene que ser true o false.`);
    if (d.fluidez === undefined && enLasListas(d)) error(`${quien}: es de la primera calle y no dice si pide respuesta ágil («fluidez»).`);
    if (d.fluidez) agiles++;
    if (d.opciones !== undefined) {
      if (!Number.isInteger(d.opciones) || d.opciones < 2 || d.opciones > 6) error(`${quien}: «opciones» tiene que ser un número entero de 2 a 6.`);
      if (d.respuesta !== 'elegir-opcion') error(`${quien}: trae «opciones», pero su forma principal de responder no es elegir una opción.`);
    }
    for (const e of d.escalones) {
      if (e.equivale === undefined) continue;
      const antes = new Set();
      const pila = [...d.prerrequisitos];
      while (pila.length) { const id = pila.pop(); if (antes.has(id)) continue; antes.add(id); pila.push(...(porId.get(id)?.prerrequisitos || [])); }
      if (e.n === 3) error(`${quien}: el escalón alto no puede equivaler a otra destreza.`);
      if (!antes.has(e.equivale)) error(`${quien}, escalón ${e.n}: equivale a «${e.equivale}», que no es un paso previo suyo.`);
      else if (!llevaMedalla(porId.get(e.equivale))) error(`${quien}, escalón ${e.n}: equivale a «${e.equivale}», que no tiene medalla.`);
    }
    // Cotejo con el generador, si ya existe.
    const g = generadores.get(d.id);
    if (!g) continue;
    if (g.fallo) { error(`${quien}: no puedo abrir su generador (${g.fallo}).`); continue; }
    const delAlto = g.variantesDelOro ?? g.variantes?.[3] ?? g.variantes?.['3'];
    if (!Array.isArray(delAlto) || !llevaMedalla(d) || !Array.isArray(d.variantes)) continue;
    cotejadas++;
    const enElMapa = [...d.variantes].sort().join(', ');
    const enElGenerador = [...delAlto].sort().join(', ');
    if (enElMapa !== enElGenerador) error(`${quien}: el mapa pide para el oro las variantes [${enElMapa}] y su generador da en el escalón alto [${enElGenerador}].`);
  }
  return `${conVariantes} destrezas con variantes del oro (${cotejadas} cotejadas con su generador); ${agiles} piden respuesta ágil`;
});

comprobar('Vecinos con manía: cada uno trae su destreza a mostradores que el mapa conoce', () => {
  const rutaGuion = path.join(AQUI, '..', 'datos', 'textos-calle-1.json');
  const sinTildes = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, '-');
  const lugarDe = (nombre) => [...lugares.values()].find((l) => l.id === sinTildes(nombre) || sinTildes(l.nombre) === sinTildes(nombre))?.id;
  // Lo que dice el mapa.
  const delMapa = new Map();
  for (const d of destrezas) {
    if (d.vecinos_con_mania === undefined) continue;
    if (!Array.isArray(d.vecinos_con_mania) || !d.vecinos_con_mania.length) { error(`«${d.id}»: «vecinos_con_mania» tiene que ser una lista con algún vecino.`); continue; }
    if (!d.entradas.includes('turno')) error(`«${d.id}»: la trae un vecino al mostrador, en un turno, y no tiene la entrada «turno».`);
    for (const v of d.vecinos_con_mania) {
      if (!SLUG.test(v.id || '')) error(`«${d.id}»: vecino sin identificador válido.`);
      if (delMapa.has(v.id)) error(`El vecino «${v.id}» trae más de una destreza.`);
      delMapa.set(v.id, { destreza: d.id, lugares: v.lugares || [] });
      for (const l of v.lugares || []) {
        if (!lugares.has(l)) error(`«${d.id}», vecino «${v.id}»: lugar desconocido «${l}».`);
        else if (lugares.get(l).capitulo > d.capitulo) error(`«${d.id}», vecino «${v.id}»: «${l}» es de un capítulo posterior al de la destreza.`);
      }
    }
  }
  if (!fs.existsSync(rutaGuion)) {
    notas.push('No está datos/textos-calle-1.json: los vecinos con manía no se han cotejado con el guion.');
    return `${delMapa.size} vecinos en el mapa; sin guion con que cotejarlos`;
  }
  const guion = JSON.parse(fs.readFileSync(rutaGuion, 'utf8')).vecinos_con_mania || [];
  for (const v of guion) {
    const quien = `El vecino «${v.id}» del guion`;
    const d = porId.get(v.destreza_id);
    if (!d) { error(`${quien} trae «${v.destreza_id}», que no es una destreza del mapa.`); continue; }
    const suyos = (v.lugares || []).map((n) => lugarDe(n) ?? `?${n}`);
    for (const l of suyos) if (l.startsWith('?')) error(`${quien} atiende en «${l.slice(1)}», que no es un lugar del mapa.`);
    const apunte = delMapa.get(v.id);
    if (!apunte) { error(`${quien} trae «${d.id}» a ${suyos.join(' y ')}, y el mapa no lo apunta en «vecinos_con_mania» de esa destreza.`); continue; }
    if (apunte.destreza !== d.id) error(`${quien} trae «${d.id}» y el mapa lo apunta en «${apunte.destreza}».`);
    if ([...suyos].sort().join() !== [...apunte.lugares].sort().join()) error(`${quien} atiende en ${suyos.join(', ')} y el mapa dice ${apunte.lugares.join(', ')}.`);
    delMapa.delete(v.id);
  }
  for (const [id, a] of delMapa) error(`El mapa apunta al vecino «${id}» en «${a.destreza}», y el guion no lo tiene.`);
  const fueraDeLugares = guion.filter((v) => porId.get(v.destreza_id)?.vecinos_con_mania?.[0]?.lugares.some((l) => !porId.get(v.destreza_id).lugares.includes(l))).map((v) => v.id);
  return `${guion.length} vecinos cotejados con el guion` + (fueraDeLugares.length ? `; ${fueraDeLugares.length} llevan su destreza a un mostrador que no está en sus lugares (${fueraDeLugares.join(', ')})` : '');
});

// =====================================================================================
// Salida
// =====================================================================================
const totalErrores = grupos.reduce((n, g) => n + g.errores.length, 0);

function imprimirResultado() {
  console.log('Comprobación del mapa de destrezas de Matemópolis');
  console.log('  Mapa:      ' + rutaMapa);
  console.log('  Currículo: ' + rutaCurriculo);
  console.log('');
  for (const g of grupos) {
    console.log(`${g.errores.length ? '✘' : '✔'} ${g.titulo}${g.detalle ? ' — ' + g.detalle : ''}`);
    for (const e of g.errores) console.log('    · ' + e);
  }
  if (notas.length) {
    console.log('\nNotas (no son errores; están explicadas en diseno/02-mapa-de-destrezas.md):');
    for (const n of notas) console.log('  · ' + n);
  }
  console.log('');
  console.log(totalErrores === 0 ? `Todo cuadra: ${grupos.length} comprobaciones, 0 errores.` : `Hay ${totalErrores} errores.`);
}

// ---------- Tablas para el documento de diseño ----------
function imprimirTablas() {
  const fila = (...celdas) => '| ' + celdas.join(' | ') + ' |';
  const cabecera = (...celdas) => fila(...celdas) + '\n' + fila(...celdas.map(() => '---'));
  const corto = (codigo) => codigo.replace(/^MAT\.\d\./, '');
  const nombreTipo = { principal: 'principal', practica: 'práctica', 'primer-ciclo': '1.er ciclo', maestro: 'maestro' };
  const nombreForma = (id) => formas.get(id)?.nombre || id;
  const titulo = (t) => console.log(`\n<!-- tabla: ${t} -->\n`);

  titulo('resumen por bloque');
  console.log(cabecera('Bloque', 'Principales (con medalla)', 'De práctica', 'Del maestro', 'Total de 2.º ciclo', 'De 1.er ciclo'));
  const suma = [0, 0, 0, 0, 0];
  for (const b of mapa.bloques) {
    const suyas = destrezas.filter((d) => d.bloque === b.id);
    const n = ['principal', 'practica', 'maestro'].map((t) => suyas.filter((d) => d.tipo === t).length);
    const celdas = [...n, n[0] + n[1] + n[2], suyas.filter((d) => d.ciclo === 1).length];
    celdas.forEach((v, k) => { suma[k] += v; });
    console.log(fila(b.nombre, ...celdas));
  }
  console.log(fila('**Total**', ...suma.map((v) => `**${v}**`)));

  titulo('resumen por trimestre');
  console.log(cabecera('Curso y trimestre', 'Principales', 'De práctica', 'Del maestro', 'Cuáles son las principales'));
  for (const curso of [3, 4]) for (const trimestre of [1, 2, 3]) {
    const suyas = delCiclo.filter((d) => d.plan.curso === curso && d.plan.trimestre === trimestre);
    const de = (t) => suyas.filter((d) => d.tipo === t);
    console.log(fila(`${curso}.º, trimestre ${trimestre}`, de('principal').length, de('practica').length, de('maestro').length, de('principal').map((d) => d.nombre).join('; ')));
  }

  titulo('resumen por capítulo');
  console.log(cabecera('Capítulo', 'Del plan de 3.º', 'Del plan de 4.º', 'De 1.er ciclo', 'Total'));
  for (let c = 1; c <= 6; c++) {
    const suyas = destrezas.filter((d) => d.capitulo === c);
    console.log(fila(c, suyas.filter((d) => d.ciclo === 2 && d.plan.curso === 3).length, suyas.filter((d) => d.ciclo === 2 && d.plan.curso === 4).length, suyas.filter((d) => d.ciclo === 1).length, suyas.length));
  }

  titulo('cobertura saber por saber');
  console.log(cabecera('Saber', 'Qué dice la Orden (resumido)', '¿Qué hace el niño exactamente?', 'Quién lo valora', 'Destrezas'));
  const lineas = new Map(mapa.saberes_del_ciclo.map((x) => [x.codigo, x]));
  for (const s of saberes2) {
    const suyas = delCiclo.filter((d) => d.saberes.includes(s.codigo));
    const resumen = s.texto.length > 90 ? s.texto.slice(0, 88).replace(/\s+\S*$/, '') + '…' : s.texto;
    console.log(fila(corto(s.codigo), resumen, lineas.get(s.codigo).que_hace_el_nino, lineas.get(s.codigo).quien_lo_valora, suyas.map((d) => '`' + d.id + '`').join(', ')));
  }

  titulo('cobertura por criterio');
  console.log(cabecera('Criterio', 'Destrezas que se corrigen solas (plan de 3.º, capítulos 1 a 3)', 'Además, en 4.º o en capítulos posteriores', 'Del maestro'));
  for (const n of numerosCriterio[4]) {
    const con = delCiclo.filter((d) => d.criterios[4].map(numeroDe).includes(n));
    const tempranas = con.filter((d) => seCorrigeSola(d) && d.plan.curso === 3 && d.capitulo <= 3 && d.criterios[3].map(numeroDe).includes(n));
    const resto = con.filter((d) => seCorrigeSola(d) && !tempranas.includes(d));
    const maestro = con.filter((d) => d.tipo === 'maestro');
    const ids = (lista) => (lista.length ? `${lista.length}: ` + lista.map((d) => '`' + d.id + '`').join(', ') : '—');
    console.log(fila(n + (n === '2.3' ? ' (solo 4.º)' : ''), ids(tempranas), ids(resto), ids(maestro)));
  }

  titulo('destrezas sin criterio propio y destrezas «practicadas»');
  console.log(cabecera('Destreza', 'Tipo', 'Cómo sale en el informe'));
  for (const d of delCiclo) {
    if (d.sin_criterio) console.log(fila('`' + d.id + '`', nombreTipo[d.tipo], d.tipo === 'principal' ? 'Sin criterio propio: se ve su medalla y sale como «practicado»' : 'Sin criterio propio: sale como «practicado»'));
    else if (d.practicado_en) console.log(fila('`' + d.id + '`', nombreTipo[d.tipo], `Evidencia de ${d.criterios[4].map(numeroDe).join(' y ')}; además «practicado» en ${d.practicado_en.join(', ')}`));
  }

  titulo('donde el criterio por lo que hace el niño no coincide con el vínculo oficial');
  console.log(cabecera('Destreza', 'Saberes', 'Criterio según lo que hace el niño', 'Criterios que la Orden liga a esos saberes'));
  for (const d of delCiclo) {
    const propios = d.criterios[4];
    if (propios.length && !propios.some((c) => d.vinculo_oficial[4].includes(c))) {
      console.log(fila('`' + d.id + '`', d.saberes.map(corto).join(', '), propios.map(numeroDe).join(', '), d.vinculo_oficial[4].map(numeroDe).join(', ') || 'ninguno'));
    }
  }

  titulo('piezas de pantalla por capítulo');
  console.log(cabecera('Capítulo', 'Pieza', 'Para qué', 'Destrezas que la usan'));
  for (const f of [...formas.values()].sort((a, b) => a.capitulo - b.capitulo)) {
    if (f.id === 'fuera-de-pantalla') continue;
    const principal = destrezas.filter((d) => d.respuesta === f.id);
    const segunda = destrezas.filter((d) => d.respuestas_alternativas.includes(f.id));
    const despues = destrezas.filter((d) => (d.respuestas_mas_adelante || []).includes(f.id));
    const quienes = f.pieza_nueva
      ? [...principal.map((d) => '`' + d.id + '`'), ...segunda.map((d) => '`' + d.id + '` (segunda forma)'), ...despues.map((d) => '`' + d.id + '` (más adelante)')].join(', ')
      : `${principal.length} como forma principal y ${segunda.length} como segunda forma`;
    console.log(fila(f.capitulo, `${f.nombre} (\`${f.id}\`)`, f.descripcion, quienes));
  }

  titulo('lista completa');
  for (const b of mapa.bloques) {
    const suyas = destrezas.filter((d) => d.bloque === b.id);
    if (!suyas.length) continue;
    console.log(`\n**${b.nombre}**\n`);
    console.log(cabecera('Destreza', 'Tipo', 'Plan', 'Cap.', 'Lugares', 'Entra', 'Responde', 'Saberes', 'Criterios', 'Antes hace falta'));
    for (const d of suyas) {
      const plan = d.ciclo === 1 ? '1.er ciclo' : `${d.plan.curso}.º T${d.plan.trimestre}` + (d.plan.vuelve_en_cuarto ? ` (y 4.º T${d.plan.vuelve_en_cuarto})` : '');
      const letras = d.entradas.map((e) => mapa.entradas.find((x) => x.id === e).letra).join(' ');
      const n3 = d.criterios[3].map(numeroDe);
      const n4 = d.criterios[4].map(numeroDe);
      let crit = n4.map((n) => (n3.includes(n) || d.plan.curso === 4 ? n : `${n} (4.º)`)).join(', ');
      if (d.sin_criterio) crit = 'sin criterio';
      if (d.ciclo === 1) crit = '—';
      if (d.practicado_en) crit += ` (+ ${d.practicado_en.join(', ')} practicado)`;
      const nombre = (d.primera_calle ? '★' : '') + (d.primera_calle_cuarto ? '◆' : '') + (d.primera_calle || d.primera_calle_cuarto ? ' ' : '') + d.nombre + (d.nombre_corto ? `<br>«${d.nombre_corto}»` : '') + '<br>`' + d.id + '`';
      console.log(fila(nombre, nombreTipo[d.tipo], plan, d.capitulo, d.lugares.join(', '), letras, nombreForma(d.respuesta), d.saberes.map(corto).join(', '), crit, d.prerrequisitos.map((p) => '`' + p + '`').join(', ') || '—'));
    }
  }

  titulo('las dos listas de la primera calle');
  console.log(cabecera('Destreza', 'En 3.º', 'En 4.º', 'Lugares de la primera calle', 'Responde', 'Para el niño (timbre y resguardo)', 'Variantes que pide el oro', 'Ágil'));
  const papelBonito = { principal: 'principal', practica: 'práctica', 'primer-ciclo': '1.er ciclo', previa: 'de 3.º, previa' };
  for (const d of destrezas.filter((x) => x.primera_calle || x.primera_calle_cuarto)) {
    const conVecino = (d.vecinos_con_mania || []).flatMap((v) => v.lugares).filter((l) => !d.lugares.includes(l));
    const sitios = d.lugares.filter((l) => lugaresCalle.has(l)).join(', ') + (conVecino.length ? ` (y ${conVecino.join(', ')}, solo con su vecino)` : '');
    const variantes = !llevaMedalla(d) ? '— (sin medalla)' : d.variantes?.length ? d.variantes.join(', ') + (generadores.has(d.id) ? ' (las del generador)' : '') : 'ninguna que exigir';
    console.log(fila(`${d.nombre}<br>\`${d.id}\``, d.primera_calle ? papelBonito[papelEnLaLista(d, 3)] : '—', d.primera_calle_cuarto ? papelBonito[papelEnLaLista(d, 4)] : '—', sitios, [d.respuesta, ...d.respuestas_alternativas].map(nombreForma).join(' · '), d.nombre_corto, variantes, d.fluidez ? 'sí' : 'no'));
  }

  titulo('tres escalones de muestra');
  for (const id of opciones.muestra ? String(opciones.muestra).split(',') : ['dar-la-vuelta', 'repartir-en-cajas-con-resto', 'problema-de-un-paso']) {
    const d = porId.get(id);
    if (!d) continue;
    console.log(`\n**${d.nombre}** (\`${d.id}\`)\n`);
    console.log(cabecera('Escalón', 'Qué cambia', 'Ejemplo', 'Respuesta', 'Cómo se resuelve'));
    for (const e of d.escalones) {
      console.log(fila(e.n, e.descripcion, e.ejemplo.enunciado, e.ejemplo.respuesta, e.ejemplo.resolucion));
      if (e.cuarto) console.log(fila(`${e.n}, en 4.º`, e.cuarto.descripcion, e.cuarto.ejemplo.enunciado, e.cuarto.ejemplo.respuesta, e.cuarto.ejemplo.resolucion));
    }
  }
}

if (opciones.tablas) imprimirTablas();
else imprimirResultado();
if (opciones.tablas && totalErrores) console.error(`\nAVISO: el mapa tiene ${totalErrores} errores; ejecute la herramienta sin --tablas para verlos.`);
process.exit(totalErrores === 0 ? 0 : 1);
