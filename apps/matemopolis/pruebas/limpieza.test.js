// Prueba de limpieza de Matemópolis (tarea 1 de diseno/09-entrega-0-prototipo.md; nivel 4 de
// la pirámide de pruebas de diseno/08-tecnica.md, apartado 11, y la tabla «quién puede usar a
// quién» de su apartado 2).
//
// Uso:  node --test apps/matemopolis/pruebas/limpieza.test.js      (o, desde apps/matemopolis/:  node --test)
//
// Qué vigila, leyendo el texto de los programas (no los ejecuta):
//   1. Las reglas del juego no miran la hora del ordenador, ni usan temporizadores, ni azar sin
//      semilla, ni tocan la pantalla, ni la memoria del navegador, ni la red, ni piezas que solo
//      existen en Node.
//      El tiempo y el azar se les pasan desde fuera: por eso un robot juega una jornada en milésimas.
//   2. Lo que va al navegador no usa nada que el suelo de navegadores no entienda
//      (Chrome 109, Firefox 115 y el Safari de un iPad con iOS 15).
//   3. El juego no llama a ningún otro sitio de internet.
//
// Se salta los comentarios y lo que va entre comillas: «como Date.now()» en un comentario no
// es una trampa. Y se prueba a sí misma: copia las reglas a una carpeta temporal, mete una
// trampa en la copia y comprueba que la caza; la quita y comprueba que vuelve a pasar.
//
// Las listas de los puntos 2 y 3 son un supuesto hecho de memoria con las tablas de
// compatibilidad: nadie las ha contrastado todavía con los ordenadores del centro.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// ---------------------------------------------------------------------------------------------
// Qué es «las reglas» y qué puede usar cada una
// ---------------------------------------------------------------------------------------------

// Las carpetas de reglas. «permisos» son las excepciones con nombre del apartado 2 de la sección 08.
const CAPAS = [
  {
    carpeta: 'nucleo',
    permisos: {
      'nucleo/reloj.js': ['hora'], // el único sitio que mira la hora del ordenador
      'nucleo/cargar-datos.js': ['red'], // el único que pide archivos
      // nucleo/almacen.js no tiene permiso: la memoria del navegador se le pasa desde fuera
    },
  },
  { carpeta: 'sim' },
  { carpeta: 'dominio' },
  {
    carpeta: 'actividades',
    permisosPorCarpeta: {
      // La mitad «con pantalla» de cada forma de responder pinta y escucha el ratón y el teclado;
      // puede retrasar un efecto, pero no mira la hora (los milisegundos los mide el hilo) ni sortea.
      'actividades/respuestas/': ['pantalla', 'temporizador'],
    },
  },
];

// Reglas que viven fuera de esas carpetas (el resto de prototipo/ y ui/ es pantalla y puede usarlo todo).
const REGLAS_SUELTAS = ['prototipo/escalones.js'];

// Las palabras que delatan una trampa, por grupos. Se buscan en el programa ya sin comentarios ni textos.
const TRAMPAS = {
  hora: {
    que: 'mira la hora del ordenador (el tiempo se pasa desde fuera: nucleo/reloj.js)',
    patrones: [
      /\bDate\s*\.\s*now\b/,
      /\bnew\s+Date\s*\(\s*\)/, // new Date() sin nada dentro: la hora de ahora
      /\bnew\s+Date\b(?!\s*\()/, // new Date sin paréntesis: lo mismo
      /(?<![.\w$])Date\s*\(\s*\)/, // Date() como función
      /\bperformance\s*\.\s*(now|timeOrigin|timing)\b/,
      /\bprocess\s*\.\s*(hrtime|uptime)\b/,
    ],
  },
  temporizador: {
    que: 'usa un temporizador (en las reglas nada pasa «dentro de un rato»: el tiempo se pasa desde fuera)',
    patrones: [/(?<![.\w$])(setTimeout|setInterval|requestAnimationFrame|requestIdleCallback)\b/],
  },
  azar: {
    que: 'usa azar sin semilla (el azar se pasa desde fuera: nucleo/azar.js)',
    patrones: [
      /\bMath\s*\.\s*random\b/,
      /\bcrypto\b/,
      /\b(getRandomValues|randomUUID|randomBytes|randomInt)\b/,
    ],
  },
  pantalla: {
    que: 'toca la pantalla (las reglas se prueban sin navegador)',
    patrones: [
      /(?<![.\w$])(document|window|navigator|screen|location|history)\b(?!\s*:)/,
      /\b(querySelector|querySelectorAll|getElementById|createElement|createElementNS|addEventListener|innerHTML|classList)\b/,
      /(?<![.\w$])(alert|confirm|prompt)\s*\(/,
    ],
  },
  memoria: {
    que: 'usa la memoria del navegador por su cuenta (se le pasa desde fuera: nucleo/almacen.js)',
    patrones: [/\b(localStorage|sessionStorage|indexedDB)\b/, /\bcaches\s*\./],
  },
  red: {
    que: 'usa la red (solo nucleo/cargar-datos.js pide archivos)',
    patrones: [/(?<![.\w$])fetch\s*\(/, /\b(XMLHttpRequest|WebSocket|EventSource|sendBeacon)\b/],
  },
  node: {
    que: 'usa una pieza que solo existe en Node (las reglas se cargan tal cual en el navegador)',
    enElTextoConComillas: true,
    patrones: [/\bfrom\s+['"]node:/, /\bimport\s*\(\s*['"]node:/, /(?<![.\w$])require\s*\(/, /\bprocess\s*\.\s*(env|argv|cwd|exit|stdout)\b/, /\b__dirname\b|\b__filename\b/],
  },
};

// ---------------------------------------------------------------------------------------------
// La lupa: el programa sin comentarios y sin lo que va entre comillas
// ---------------------------------------------------------------------------------------------

const ANTES_DE_UNA_EXPRESION = new Set(['return', 'typeof', 'case', 'in', 'of', 'delete', 'void', 'throw', 'new', 'else', 'do', 'yield', 'await', 'instanceof']);

/**
 * Lee un programa de JavaScript y devuelve tres cosas, todas con los mismos saltos de línea:
 *   codigo        el programa sin comentarios y con los textos y las expresiones regulares vaciados
 *   conComillas   el programa sin comentarios, con los textos tal cual (para mirar los «import»)
 *   regulares     las expresiones regulares que lleva, con su línea
 * No es un intérprete de JavaScript: es lo justo para no confundir un comentario con un programa.
 */
function lupa(texto) {
  let codigo = '';
  let conComillas = '';
  const regulares = [];
  const pila = []; // llaves abiertas dentro de un `${…}` de una plantilla
  let i = 0;
  let linea = 1;
  let ultimaPalabra = '';
  let ultimoSigno = ''; // el último carácter de programa que no es un espacio

  const pon = (c, enCodigo = true) => {
    if (c === '\n') linea += 1;
    codigo += enCodigo || c === '\n' ? c : ' ';
    conComillas += c;
  };
  const calla = (c) => { // un carácter de comentario: no sale en ninguna de las dos versiones
    if (c === '\n') { linea += 1; codigo += '\n'; conComillas += '\n'; } else { codigo += ' '; conComillas += ' '; }
  };
  const cabeUnaRegular = () => {
    if (ultimoSigno === '') return true;
    if (/[\w$)\]}]/.test(ultimoSigno)) return ANTES_DE_UNA_EXPRESION.has(ultimaPalabra) && /[\w$]/.test(ultimoSigno);
    return true;
  };

  // Lee una plantilla desde después de la comilla de apertura (o desde después de un «}» que cierra un ${…}).
  const plantilla = () => {
    while (i < texto.length) {
      const c = texto[i];
      if (c === '\\') { pon(c, false); i += 1; if (i < texto.length) { pon(texto[i], false); i += 1; } continue; }
      if (c === '`') { pon(c); i += 1; ultimoSigno = '`'; return; }
      if (c === '$' && texto[i + 1] === '{') { pon('$'); pon('{'); i += 2; pila.push(0); ultimoSigno = '{'; ultimaPalabra = ''; return; }
      pon(c, false);
      i += 1;
    }
  };

  while (i < texto.length) {
    const c = texto[i];
    const d = texto[i + 1];
    if (c === '/' && d === '/') {
      while (i < texto.length && texto[i] !== '\n') { calla(texto[i]); i += 1; }
      continue;
    }
    if (c === '/' && d === '*') {
      calla(c); calla(d); i += 2;
      while (i < texto.length && !(texto[i] === '*' && texto[i + 1] === '/')) { calla(texto[i]); i += 1; }
      if (i < texto.length) { calla('*'); calla('/'); i += 2; }
      continue;
    }
    if (c === '\'' || c === '"') {
      pon(c); i += 1;
      while (i < texto.length && texto[i] !== c && texto[i] !== '\n') {
        if (texto[i] === '\\') { pon(texto[i], false); i += 1; }
        if (i < texto.length) { pon(texto[i], false); i += 1; }
      }
      if (i < texto.length && texto[i] === c) { pon(c); i += 1; }
      ultimoSigno = c;
      ultimaPalabra = '';
      continue;
    }
    if (c === '`') { pon(c); i += 1; plantilla(); continue; }
    if (c === '/' && cabeUnaRegular()) {
      const empieza = linea;
      let cuerpo = '';
      pon(c); i += 1;
      let enClase = false;
      while (i < texto.length && texto[i] !== '\n' && (enClase || texto[i] !== '/')) {
        if (texto[i] === '\\') { cuerpo += texto[i]; pon(texto[i], false); i += 1; }
        else if (texto[i] === '[') enClase = true;
        else if (texto[i] === ']') enClase = false;
        if (i < texto.length) { cuerpo += texto[i]; pon(texto[i], false); i += 1; }
      }
      let marcas = '';
      if (i < texto.length && texto[i] === '/') {
        pon('/'); i += 1;
        while (i < texto.length && /[a-z]/.test(texto[i])) { marcas += texto[i]; pon(texto[i], false); i += 1; }
      }
      regulares.push({ linea: empieza, cuerpo, marcas });
      ultimoSigno = ')'; // después de una expresión regular va un operador, no otra expresión
      ultimaPalabra = '';
      continue;
    }
    if (pila.length && c === '{') pila[pila.length - 1] += 1;
    if (pila.length && c === '}') {
      if (pila[pila.length - 1] === 0) { pila.pop(); pon(c); i += 1; plantilla(); continue; }
      pila[pila.length - 1] -= 1;
    }
    if (/[\w$]/.test(c)) {
      let palabra = '';
      while (i < texto.length && /[\w$]/.test(texto[i])) { palabra += texto[i]; pon(texto[i]); i += 1; }
      ultimaPalabra = palabra;
      ultimoSigno = palabra[palabra.length - 1];
      continue;
    }
    pon(c);
    if (!/\s/.test(c)) { ultimoSigno = c; ultimaPalabra = ''; }
    i += 1;
  }
  return { codigo, conComillas, regulares };
}

/** Las trampas de un programa: [{ linea, grupo, que, texto }]. «permisos» son los grupos que ese archivo puede usar. */
function trampasDe(texto, permisos = []) {
  const { codigo, conComillas } = lupa(texto);
  const lineasDeCodigo = codigo.split('\n');
  const lineasConComillas = conComillas.split('\n');
  const originales = texto.split('\n');
  const halladas = [];
  for (const [grupo, { que, patrones, enElTextoConComillas }] of Object.entries(TRAMPAS)) {
    if (permisos.includes(grupo)) continue;
    const lineas = enElTextoConComillas ? lineasConComillas : lineasDeCodigo;
    lineas.forEach((linea, n) => {
      for (const patron of patrones) {
        const m = patron.exec(linea);
        if (m) { halladas.push({ linea: n + 1, grupo, que, palabra: m[0].trim(), texto: (originales[n] ?? '').trim().slice(0, 120) }); break; }
      }
    });
  }
  return halladas.sort((a, b) => a.linea - b.linea);
}

// ---------------------------------------------------------------------------------------------
// Recorrer las carpetas
// ---------------------------------------------------------------------------------------------

/** Todos los programas de una carpeta, con la ruta relativa a la raíz y barras normales. */
function programasDe(raiz, carpeta, extensiones = ['.js', '.mjs']) {
  const salida = [];
  const entrar = (relativa) => {
    const completa = path.join(raiz, relativa);
    if (!fs.existsSync(completa)) return;
    for (const entrada of fs.readdirSync(completa, { withFileTypes: true })) {
      if (entrada.name.startsWith('.') || entrada.name === 'node_modules') continue;
      const hija = `${relativa}/${entrada.name}`;
      if (entrada.isDirectory()) entrar(hija);
      else if (extensiones.includes(path.extname(entrada.name))) salida.push(hija);
    }
  };
  entrar(carpeta);
  return salida.sort();
}

function permisosDe(archivo) {
  const permisos = [];
  for (const capa of CAPAS) {
    permisos.push(...(capa.permisos?.[archivo] ?? []));
    for (const [prefijo, lista] of Object.entries(capa.permisosPorCarpeta ?? {})) if (archivo.startsWith(prefijo)) permisos.push(...lista);
  }
  return permisos;
}

/** Los archivos de reglas que hay hoy bajo una raíz. */
function archivosDeReglas(raiz) {
  const lista = CAPAS.flatMap((capa) => programasDe(raiz, capa.carpeta));
  for (const suelto of REGLAS_SUELTAS) if (fs.existsSync(path.join(raiz, suelto))) lista.push(suelto);
  return lista;
}

/** Repasa todas las reglas de una raíz y devuelve las trampas, una línea de texto por cada una. */
function repasarReglas(raiz = RAIZ) {
  const pegas = [];
  for (const archivo of archivosDeReglas(raiz)) {
    const texto = fs.readFileSync(path.join(raiz, archivo), 'utf8');
    for (const t of trampasDe(texto, permisosDe(archivo))) pegas.push(`${archivo}:${t.linea}  «${t.palabra}»  ${t.que}  →  ${t.texto}`);
  }
  return pegas;
}

const enLineas = (pegas) => (pegas.length ? `\n  ${pegas.join('\n  ')}\n` : '');

// =============================================================================================
describe('1. La lupa distingue el programa de los comentarios y de los textos', () => {
  it('un comentario que nombra Date.now() no es una trampa; el programa que lo usa, sí', () => {
    assert.deepEqual(trampasDe('// como Date.now()\nconst a = 1; /* Math.random() */\n'), []);
    assert.deepEqual(trampasDe('/**\n * El reloj se pasa desde fuera (milisegundos, como Date.now()).\n */\nexport const x = 2;\n'), []);
    const hallada = trampasDe('const a = 1;\nconst t = Date.now();\n');
    assert.equal(hallada.length, 1);
    assert.equal(hallada[0].linea, 2);
    assert.equal(hallada[0].grupo, 'hora');
    assert.equal(hallada[0].palabra, 'Date.now');
  });

  it('lo que va entre comillas tampoco: un mensaje puede hablar del documento o de la ventana', () => {
    assert.deepEqual(trampasDe('throw new Error("no hay document ni window aquí: Math.random no vale");\n'), []);
    assert.deepEqual(trampasDe("const aviso = 'usa localStorage solo desde nucleo/almacen.js';\n"), []);
    assert.deepEqual(trampasDe('const aviso = `en la pantalla manda document`;\n'), []);
    assert.deepEqual(trampasDe('const patron = /Math.random|Date.now/;\n'), []);
  });

  it('pero lo que va dentro de un ${…} de una plantilla es programa, y se mira', () => {
    const hallada = trampasDe('const id = `cuenta-${Math.random()}`;\n');
    assert.equal(hallada.length, 1);
    assert.equal(hallada[0].grupo, 'azar');
    assert.deepEqual(trampasDe('const id = `cuenta-${semilla}-${a / b}`; // Math.random()\n'), []);
    assert.equal(trampasDe('const s = `a ${ { t: Date.now() }.t } b`;\n').length, 1);
  });

  it('no se pierde con las barras: una división no es una expresión regular, ni «//» dentro de un texto un comentario', () => {
    assert.equal(trampasDe('const m = a / b; const t = Date.now(); const n = c / d;\n').length, 1);
    assert.equal(trampasDe('const url = "http://ejemplo"; const t = Date.now();\n').length, 1);
    assert.equal(trampasDe("const r = /[/'\"]/g; const t = Date.now();\n").length, 1);
    assert.equal(trampasDe('const x = y ? /a\\/b/.test(z) : 0; const t = Math.random();\n').length, 1);
    assert.equal(trampasDe("const c = '\\''; const t = Math.random();\n").length, 1);
    assert.equal(trampasDe('const f = (x) => x / 2; // mitad\nconst g = () => Date.now() / 1000;\n')[0].linea, 2);
  });

  it('conserva los números de línea y recoge las expresiones regulares', () => {
    const { codigo, conComillas, regulares } = lupa('const a = 1; // uno\n/* dos\n   líneas */\nconst r = /ab+c/gi;\nconst t = "texto";\n');
    assert.equal(codigo.split('\n').length, 6);
    assert.equal(conComillas.split('\n').length, 6);
    assert.deepEqual(regulares, [{ linea: 4, cuerpo: 'ab+c', marcas: 'gi' }]);
    assert.ok(!codigo.includes('uno') && !codigo.includes('líneas') && !codigo.includes('texto'));
    assert.ok(conComillas.includes('"texto"') && !conComillas.includes('uno'));
  });

  it('caza cada una de las trampas de la lista', () => {
    const casos = {
      hora: ['Date.now()', 'new Date()', 'new Date', 'const hoy = Date()', 'performance.now()', 'process.hrtime.bigint()'],
      temporizador: ['setTimeout(f, 1000)', 'setInterval(f, 1000)', 'requestAnimationFrame(f)'],
      azar: ['Math.random()', 'Math . random()', 'crypto.getRandomValues(b)', 'self.crypto.randomUUID()'],
      pantalla: ['document.title', 'window.innerWidth', 'navigator.userAgent', 'el.addEventListener("click", f)', 'caja.innerHTML = x', 'alert("hola")', 'location.reload()'],
      memoria: ['localStorage.getItem("x")', 'sessionStorage.clear()', 'indexedDB.open("x")'],
      red: ['fetch("datos/economia.json")', 'new XMLHttpRequest()', 'new WebSocket(u)'],
      node: ["import fs from 'node:fs';", 'const fs = require("fs");', 'process.env.HOME', "await import('node:path')"],
    };
    for (const [grupo, lineas] of Object.entries(casos)) {
      for (const linea of lineas) {
        const halladas = trampasDe(`const a = 1;\n${linea};\n`);
        assert.ok(halladas.some((t) => t.grupo === grupo && t.linea === 2), `no caza «${linea}» como ${grupo}`);
      }
    }
  });

  it('no confunde lo que sí se puede usar', () => {
    const limpio = [
      "const ms = Date.parse(`${fecha}T00:00:00Z`);",
      'const d = new Date(ms).toISOString().slice(0, 10);',
      'const dia = new Date(Date.UTC(2026, 8, 1));',
      'const partida = { reloj_ms: null, pantalla: 1, window: 2 };', // un campo que se llama así no es la ventana
      'partida.document = 3; estado.location = 4;',
      'const azar = crearAzar(semilla); azar.siguiente();',
      'function confirmar(estado) { return estado; } confirmar(e);',
      'const actualizacion = datos.fecha; const documento = 6; const ventanas = 7;',
      'const r = /Date\\.now\\(\\)/.test(texto);',
      "import { crearAzar } from '../nucleo/azar.js';",
    ].join('\n');
    assert.deepEqual(trampasDe(limpio), []);
  });

  it('los permisos son por grupo: el reloj puede mirar la hora, pero no sortear ni tocar la pantalla', () => {
    const reloj = 'export const ahora = () => Date.now();\nconst x = Math.random();\ndocument.title = "x";\n';
    assert.deepEqual(trampasDe(reloj, ['hora']).map((t) => t.grupo), ['azar', 'pantalla']);
    assert.deepEqual(permisosDe('nucleo/reloj.js'), ['hora']);
    assert.deepEqual(permisosDe('nucleo/cargar-datos.js'), ['red']);
    assert.deepEqual(permisosDe('nucleo/almacen.js'), []);
    assert.deepEqual(permisosDe('nucleo/azar.js'), []);
    assert.deepEqual(permisosDe('sim/economia.js'), []);
    assert.deepEqual(permisosDe('actividades/respuestas/teclear-numero.js'), ['pantalla', 'temporizador']);
    assert.deepEqual(permisosDe('actividades/generadores/division/repartir-en-cajas-con-resto.js'), []);
    assert.deepEqual(permisosDe('actividades/visuales/bandejas.js'), []);
  });
});

// =============================================================================================
describe('2. Las reglas no miran la hora, ni el azar, ni la pantalla', () => {
  it('la prueba mira de verdad los archivos de reglas que hay', () => {
    const mirados = archivosDeReglas(RAIZ);
    for (const fijo of ['sim/economia.js', 'dominio/motor.js', 'nucleo/reloj.js', 'nucleo/azar.js', 'nucleo/registro.js', 'nucleo/codigo-barrio.js', 'prototipo/escalones.js']) {
      assert.ok(mirados.includes(fijo), `la prueba no está mirando ${fijo}`);
    }
    for (const archivo of mirados) assert.ok(!archivo.startsWith('pruebas/') && !archivo.startsWith('herramientas/'), archivo);
  });

  for (const capa of CAPAS) {
    it(`${capa.carpeta}/ está limpia`, () => {
      const pegas = repasarReglas(RAIZ).filter((p) => p.startsWith(`${capa.carpeta}/`));
      assert.deepEqual(pegas, [], `trampas en ${capa.carpeta}/:${enLineas(pegas)}`);
    });
  }

  it('las reglas sueltas del prototipo (prototipo/escalones.js) están limpias', () => {
    const pegas = repasarReglas(RAIZ).filter((p) => REGLAS_SUELTAS.some((s) => p.startsWith(`${s}:`)));
    assert.deepEqual(pegas, [], `trampas:${enLineas(pegas)}`);
  });

  it('la lupa no se deja nada: cada «Date.now» o «Math.random» que se salta está en un comentario o entre comillas', () => {
    // Red de seguridad por si la lupa se confunde con un archivo raro: se busca a lo bruto en el
    // texto tal cual y, si la lupa no ha dado esa línea por trampa, tiene que verse a simple
    // vista que es un comentario o un texto.
    const aLoBruto = /Date\s*\.\s*now|Math\s*\.\s*random|new\s+Date\s*\(\s*\)/;
    let vistas = 0;
    for (const archivo of archivosDeReglas(RAIZ)) {
      const texto = fs.readFileSync(path.join(RAIZ, archivo), 'utf8');
      const cazadas = new Set(trampasDe(texto).map((t) => t.linea));
      let enBloque = false;
      texto.split('\n').forEach((linea, n) => {
        const empiezaEnBloque = enBloque;
        if (linea.includes('/*')) enBloque = true;
        if (linea.includes('*/')) enBloque = false;
        const m = aLoBruto.exec(linea);
        if (!m || cazadas.has(n + 1)) return;
        vistas += 1;
        const antes = linea.slice(0, m.index);
        const esComentario = empiezaEnBloque || antes.includes('//') || antes.includes('/*') || /^\s*\*/.test(linea);
        const entreComillas = (antes.match(/['"`]/g) ?? []).length % 2 === 1 || /\/[^/]*$/.test(antes);
        assert.ok(esComentario || entreComillas, `${archivo}:${n + 1} nombra «${m[0]}» fuera de un comentario y la lupa no lo ha cazado: ${linea.trim()}`);
      });
    }
    assert.ok(vistas >= 1, 'se esperaba al menos el comentario de sim/economia.js que nombra Date.now()');
  });

  it('el reloj es el único que mira la hora, y la mira', () => {
    const reloj = fs.readFileSync(path.join(RAIZ, 'nucleo/reloj.js'), 'utf8');
    assert.ok(trampasDe(reloj).some((t) => t.grupo === 'hora'), 'nucleo/reloj.js ya no lee la hora del ordenador: ¿quién la lee ahora?');
    assert.deepEqual(trampasDe(reloj, ['hora']), [], 'nucleo/reloj.js hace algo más que mirar la hora');
    for (const archivo of archivosDeReglas(RAIZ)) {
      if (archivo === 'nucleo/reloj.js') continue;
      const texto = fs.readFileSync(path.join(RAIZ, archivo), 'utf8');
      assert.deepEqual(trampasDe(texto).filter((t) => t.grupo === 'hora'), [], `${archivo} mira la hora`);
    }
  });
});

// =============================================================================================
describe('3. La prueba se entera: se mete una trampa y se quita', () => {
  // Copia las reglas a una carpeta temporal para poder estropearlas sin tocar las de verdad.
  function copiaDeLasReglas() {
    const temporal = fs.mkdtempSync(path.join(os.tmpdir(), 'matemopolis-limpieza-'));
    for (const archivo of archivosDeReglas(RAIZ)) {
      fs.mkdirSync(path.dirname(path.join(temporal, archivo)), { recursive: true });
      fs.copyFileSync(path.join(RAIZ, archivo), path.join(temporal, archivo));
    }
    return temporal;
  }

  // Mete «trampa» detrás de la primera línea que cumple «donde» y devuelve cómo quitarla.
  function meter(raiz, archivo, trampa, donde = (linea) => linea.startsWith('export function')) {
    const ruta = path.join(raiz, archivo);
    const original = fs.readFileSync(ruta, 'utf8');
    const lineas = original.split('\n');
    const n = lineas.findIndex(donde);
    assert.ok(n >= 0, `no se ha encontrado dónde meter la trampa en ${archivo}`);
    lineas.splice(n + 1, 0, trampa);
    fs.writeFileSync(ruta, lineas.join('\n'));
    return { linea: n + 2, quitar: () => fs.writeFileSync(ruta, original) };
  }

  const CASOS = [
    { archivo: 'sim/economia.js', trampa: '  const ahoraDeVerdad = Date.now();', palabra: 'Date.now', nombre: 'la hora del ordenador en la economía' },
    { archivo: 'sim/economia.js', trampa: '  const hoy = new Date();', palabra: 'new Date()', nombre: 'la fecha de hoy en la economía' },
    { archivo: 'sim/economia.js', trampa: '  const suerte = Math.random() < 0.5;', palabra: 'Math.random', nombre: 'el azar sin semilla en la economía' },
    { archivo: 'dominio/motor.js', trampa: '  const suerte = Math.random();', palabra: 'Math.random', nombre: 'el azar sin semilla en el motor de dominio' },
    { archivo: 'dominio/motor.js', trampa: '  const t0 = performance.now();', palabra: 'performance.now', nombre: 'el cronómetro del navegador en el motor de dominio' },
    { archivo: 'nucleo/azar.js', trampa: '  if (semilla === undefined) semilla = Math.floor(Math.random() * 1e9);', palabra: 'Math.random', nombre: 'una semilla inventada en el azar' },
    { archivo: 'nucleo/registro.js', trampa: '  const ahora = Date.now();', palabra: 'Date.now', nombre: 'la hora del ordenador en el registro' },
    { archivo: 'nucleo/registro.js', trampa: "  localStorage.setItem('registro', '1');", palabra: 'localStorage', nombre: 'la memoria del navegador en el registro' },
    { archivo: 'nucleo/reloj.js', trampa: '  const suerte = Math.random();', palabra: 'Math.random', nombre: 'el azar en el reloj (que solo tiene permiso para la hora)' },
    { archivo: 'prototipo/escalones.js', trampa: '  const ahora = Date.now();', palabra: 'Date.now', nombre: 'la hora del ordenador en la regla de los escalones' },
    { archivo: 'nucleo/codigo-barrio.js', trampa: "  document.title = 'código';", palabra: 'document', nombre: 'la pantalla en el código del barrio' },
  ];

  it('la copia de las reglas, sin tocar, pasa igual que las de verdad', () => {
    const temporal = copiaDeLasReglas();
    try {
      assert.deepEqual(repasarReglas(temporal), repasarReglas(RAIZ));
    } finally {
      fs.rmSync(temporal, { recursive: true, force: true });
    }
  });

  for (const caso of CASOS) {
    it(`si alguien mete ${caso.nombre}, falla; al quitarlo, vuelve a pasar`, () => {
      const temporal = copiaDeLasReglas();
      try {
        // Se compara con lo que había antes de meterla: si las reglas de verdad ya tuvieran una
        // trampa, quien tiene que fallar es el grupo 2, que dice dónde está, y no este.
        const antes = repasarReglas(temporal);
        const { linea, quitar } = meter(temporal, caso.archivo, caso.trampa);
        const nuevas = repasarReglas(temporal).filter((p) => p.startsWith(`${caso.archivo}:${linea}  `));
        assert.equal(nuevas.length, 1, `tenía que haber una trampa nueva en la línea ${linea} y hay ${nuevas.length}:${enLineas(nuevas)}`);
        assert.ok(nuevas[0].startsWith(`${caso.archivo}:${linea}  «${caso.palabra}»`), `la prueba dice: ${nuevas[0]}`);
        quitar();
        assert.deepEqual(repasarReglas(temporal), antes);
      } finally {
        fs.rmSync(temporal, { recursive: true, force: true });
      }
    });
  }

  it('la misma trampa metida en un comentario no hace saltar la prueba', () => {
    const temporal = copiaDeLasReglas();
    try {
      const antes = repasarReglas(temporal);
      meter(temporal, 'sim/economia.js', '  // const ahoraDeVerdad = Date.now(); const suerte = Math.random();');
      meter(temporal, 'dominio/motor.js', '  /* document.title = String(Date.now()); */');
      assert.equal(repasarReglas(temporal).length, antes.length);
    } finally {
      fs.rmSync(temporal, { recursive: true, force: true });
    }
  });

  it('una regla nueva también se mira: un generador con Math.random no pasa', () => {
    const temporal = copiaDeLasReglas();
    try {
      const carpeta = path.join(temporal, 'actividades/generadores/prueba');
      fs.mkdirSync(carpeta, { recursive: true });
      fs.writeFileSync(path.join(carpeta, 'inventada.js'), 'export function generar() {\n  return { a: Math.floor(Math.random() * 10) };\n}\n');
      fs.mkdirSync(path.join(temporal, 'actividades/respuestas'), { recursive: true });
      // La mitad con pantalla de una forma de responder puede pintar y retrasar un efecto, pero no sortear ni mirar la hora.
      fs.writeFileSync(path.join(temporal, 'actividades/respuestas/inventada.js'),
        'export function montar(sitio) {\n  sitio.addEventListener("click", () => {});\n  setTimeout(() => {}, 300);\n  const t0 = Date.now();\n  return Math.random();\n}\n');
      const pegas = repasarReglas(temporal).filter((p) => p.includes('/inventada.js:'));
      assert.equal(pegas.length, 3, enLineas(pegas));
      assert.ok(pegas[0].startsWith('actividades/generadores/prueba/inventada.js:2  «Math.random»'));
      assert.ok(pegas[1].startsWith('actividades/respuestas/inventada.js:4  «Date.now»'));
      assert.ok(pegas[2].startsWith('actividades/respuestas/inventada.js:5  «Math.random»'));
    } finally {
      fs.rmSync(temporal, { recursive: true, force: true });
    }
  });
});

// =============================================================================================
// El suelo de navegadores (sección 08, apartado 3): Chrome 109, Firefox 115 y Safari de iOS 15.
// Lo que alguno de los tres no entiende. Lo peor son las que rompen el archivo entero al
// leerlo (la página se queda en blanco): por eso van aquí y no se espera a verlo en clase.
// =============================================================================================

const CARPETAS_DEL_NAVEGADOR = ['nucleo', 'sim', 'dominio', 'actividades', 'prototipo', 'ui'];

const NO_LO_ENTIENDEN = [
  { patron: /\.\s*at\s*\(/, que: '.at(): Safari de iOS 15.0 a 15.3 no lo tiene; usa lista[lista.length - 1]' },
  { patron: /\.\s*(findLast|findLastIndex)\s*\(/, que: 'findLast(): Safari de iOS 15.0 a 15.3 no lo tiene' },
  { patron: /\.\s*(toSorted|toReversed|toSpliced)\s*\(/, que: 'toSorted() y compañía: Chrome 109 no los tiene; copia la lista y ordénala' },
  { patron: /\bstructuredClone\b/, que: 'structuredClone: Safari de iOS 15.0 a 15.3 no lo tiene' },
  { patron: /\bObject\s*\.\s*(hasOwn|groupBy)\b/, que: 'Object.hasOwn y Object.groupBy: el Safari de iOS 15 no los tiene' },
  { patron: /\bMap\s*\.\s*groupBy\b|\bArray\s*\.\s*fromAsync\b|\bPromise\s*\.\s*(withResolvers|try)\b/, que: 'es de 2023 o posterior: ninguno de los tres lo tiene seguro' },
  { patron: /\.\s*(isSubsetOf|isSupersetOf|isDisjointFrom|symmetricDifference)\s*\(/, que: 'las operaciones de conjuntos son de 2024' },
  { patron: /\bstatic\s*\{/, que: 'los bloques «static {}» de una clase rompen el archivo en Safari anterior a 16.4' },
  { patron: /\bimport\b[^;\n]*\b(with|assert)\s*\{/, que: 'los «import … with {}» no los entiende ninguno de los tres' },
];
const NO_LO_ENTIENDEN_CON_COMILLAS = [
  { patron: /\bfrom\s+['"][^'"]+\.json['"]/, que: 'los datos no se cargan con «import»: se piden en nucleo/cargar-datos.js' },
];

function pegasDelSuelo(texto) {
  const { codigo, conComillas, regulares } = lupa(texto);
  const pegas = [];
  const mirar = (lineas, lista) => lineas.forEach((linea, n) => {
    for (const { patron, que } of lista) if (patron.test(linea)) pegas.push({ linea: n + 1, que });
  });
  mirar(codigo.split('\n'), NO_LO_ENTIENDEN);
  mirar(conComillas.split('\n'), NO_LO_ENTIENDEN_CON_COMILLAS);
  for (const r of regulares) {
    if (/\(\?<[=!]/.test(r.cuerpo)) pegas.push({ linea: r.linea, que: 'una expresión regular que mira hacia atrás, (?<=…) o (?<!…), rompe el archivo en Safari anterior a 16.4' });
    if (/v/.test(r.marcas)) pegas.push({ linea: r.linea, que: 'la marca «v» de las expresiones regulares es de 2023' });
  }
  return pegas.sort((a, b) => a.linea - b.linea);
}

describe('4. Nada que el suelo de navegadores no entienda', () => {
  it('la lista caza lo que tiene que cazar y deja pasar lo que los tres entienden', () => {
    const malas = ['const u = lista.at(-1);', 'const u = lista.findLast((x) => x > 2);', 'const o = lista.toSorted();', 'const c = structuredClone(partida);',
      'if (Object.hasOwn(a, "b")) x();', 'class A { static { A.x = 1; } }', "import datos from './datos.json' with { type: 'json' };",
      "import datos from '../datos/economia.json';", 'const r = /(?<=a)b/;', 'const r = /(?<!a)b/g;', 'const r = /[\\p{L}--[a-z]]/v;'];
    for (const linea of malas) {
      const pegas = pegasDelSuelo(`const a = 1;\n${linea}\n`);
      assert.ok(pegas.length >= 1 && pegas.every((p) => p.linea === 2), `no caza: ${linea}`);
    }
    const buenas = ['const u = lista[lista.length - 1];', 'const o = [...lista].sort();', 'const c = JSON.parse(JSON.stringify(partida));', 'a ??= 1; b ||= 2;',
      'const x = a?.b ?? 3;', 'const r = /(?<anio>\\d{4})-(?<mes>\\d{2})/u;', 'const s = texto.replaceAll("a", "b");', 'const o = Object.fromEntries(pares);',
      'const n = 1_000_000;', 'const plano = lista.flatMap((x) => x);', '// lista.at(-1) en un comentario', 'const aviso = "no uses structuredClone";',
      'const dato = partida.at; const que = { at: 3 };'];
    for (const linea of buenas) assert.deepEqual(pegasDelSuelo(`const a = 1;\n${linea}\n`), [], `caza sin motivo: ${linea}`);
  });

  for (const carpeta of CARPETAS_DEL_NAVEGADOR) {
    it(`${carpeta}/ no usa nada que Chrome 109, Firefox 115 o el Safari de iOS 15 no entiendan`, () => {
      const pegas = [];
      for (const archivo of programasDe(RAIZ, carpeta)) {
        const texto = fs.readFileSync(path.join(RAIZ, archivo), 'utf8');
        for (const p of pegasDelSuelo(texto)) pegas.push(`${archivo}:${p.linea}  ${p.que}`);
      }
      assert.deepEqual(pegas, [], `en ${carpeta}/:${enLineas(pegas)}`);
    });
  }
});

// =============================================================================================
// Privacidad (sección 08, apartado 13): el juego no llama a ningún otro sitio de internet, ni
// para tipografías, ni para contar visitas, ni para piezas de terceros.
// =============================================================================================

// Direcciones que no son una llamada: los nombres con los que se declara un dibujo SVG o una página.
const DIRECCIONES_QUE_NO_LLAMAN = [/^https?:\/\/www\.w3\.org\//];

function direccionesDeFuera(texto, extension) {
  const fuente = ['.js', '.mjs'].includes(extension) ? lupa(texto).conComillas : texto;
  const halladas = [];
  fuente.split('\n').forEach((linea, n) => {
    for (const m of linea.matchAll(/(?:https?:)?\/\/[a-z0-9][a-z0-9.-]*\.[a-z]{2,}[^\s'"`)<>]*/gi)) {
      const direccion = m[0];
      if (!/^https?:/i.test(direccion) && !/(src|href|url)\s*[=(]\s*['"]?$/i.test(linea.slice(0, m.index))) continue; // «//» sin protocolo solo cuenta en src, href o url()
      if (DIRECCIONES_QUE_NO_LLAMAN.some((p) => p.test(direccion))) continue;
      halladas.push({ linea: n + 1, direccion });
    }
  });
  return halladas;
}

describe('5. El juego no llama a ningún otro sitio de internet', () => {
  it('la búsqueda caza una dirección de fuera y deja pasar las que no llaman a nadie', () => {
    assert.equal(direccionesDeFuera('<link href="https://fonts.googleapis.com/css2?family=Lato" rel="stylesheet">', '.html').length, 1);
    assert.equal(direccionesDeFuera('<script src="//cdn.ejemplo.com/medidor.js"></script>', '.html').length, 1);
    assert.equal(direccionesDeFuera("const medidor = 'https://ejemplo.com/visitas';", '.js').length, 1);
    assert.equal(direccionesDeFuera('body { background: url(https://ejemplo.com/fondo.png); }', '.css').length, 1);
    assert.deepEqual(direccionesDeFuera("const SVG = 'http://www.w3.org/2000/svg';", '.js'), []);
    assert.deepEqual(direccionesDeFuera('<svg xmlns="http://www.w3.org/2000/svg"></svg>', '.html'), []);
    assert.deepEqual(direccionesDeFuera('// la norma está en https://www.boe.es/buscar/doc.php\nconst a = b // c;\n', '.js'), []);
    assert.deepEqual(direccionesDeFuera("import { crearAzar } from '../nucleo/azar.js';", '.js'), []);
    assert.deepEqual(direccionesDeFuera('<a href="../prototipo/index.html">volver</a> <!-- 1366 // 768 -->', '.html'), []);
  });

  for (const carpeta of CARPETAS_DEL_NAVEGADOR) {
    it(`${carpeta}/ no trae ninguna dirección de fuera`, () => {
      const pegas = [];
      for (const archivo of programasDe(RAIZ, carpeta, ['.js', '.mjs', '.html', '.css'])) {
        const texto = fs.readFileSync(path.join(RAIZ, archivo), 'utf8');
        for (const d of direccionesDeFuera(texto, path.extname(archivo))) pegas.push(`${archivo}:${d.linea}  ${d.direccion}`);
      }
      assert.deepEqual(pegas, [], `direcciones de fuera en ${carpeta}/:${enLineas(pegas)}`);
    });
  }
});
