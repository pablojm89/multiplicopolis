// Prueba de las pantallas del prototipo de cajas (tareas 11 a 14 de diseno/09-entrega-0-prototipo.md).
//
// Las pantallas se prueban de verdad en un navegador, con prototipo/herramientas/jugar.js
// (Playwright), que no es parte de esta tanda porque necesita un navegador instalado. Aquí se
// vigila lo que se puede vigilar sin pantalla:
//   1. los textos propios de la pantalla cumplen las reglas de datos/textos-calle-1.json;
//   2. toda clave de texto que usa la pantalla existe (si otra tanda renombra un texto, se ve aquí);
//   3. la pantalla no trae reglas: no llama a la economía por su cuenta, ni pide nombres;
//   4. guardar y retomar no se rompen con una memoria del navegador que falla.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TEXTOS_DE_LA_PANTALLA, CON_ARTICULO, NOMBRE_DE, FRASE_DEL_TURNO, PISTA_DE } from '../prototipo/ui/textos.js';
import { rellenar, partirTecla, minutosQueQuedan } from '../prototipo/ui/piezas.js';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const leer = (ruta) => fs.readFileSync(path.join(RAIZ, ruta), 'utf8');
const datos = (nombre) => JSON.parse(leer(`datos/${nombre}`));
const textosDelJuego = datos('textos-calle-1.json');
const prototipo = datos('prototipo.json');
/** El código sin sus comentarios (los de línea y los de bloque), para buscar en él. */
const sinComentarios = (texto) => texto.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');

const ARCHIVOS_DE_PANTALLA = fs.readdirSync(path.join(RAIZ, 'prototipo/ui')).filter((n) => n.endsWith('.js')).map((n) => `prototipo/ui/${n}`);

// Cuenta las palabras como dice datos/textos-calle-1.json: todo trozo con una letra o una cifra.
const palabras = (texto) => texto.split(/\s+/).filter((trozo) => /[\p{L}\p{N}]/u.test(trozo)).length;

// El caso más largo de cada comodín.
const PEOR = { n: '100', m: '10', a: '230', b: '280', lugar: 'la Panadería', quien: 'El dire', estado: 'ABIERTO' };
const PEOR_LISTA = { 'ui.resumen.abierto': 'la Panadería, la Papelería y el Huerto', 'ui.resumen.abierto_muchas': 'la Panadería, la Papelería' };

describe('Los textos propios de las pantallas del prototipo', () => {
  const tope = textosDelJuego.reglas.tope_de_palabras;

  it('cada uno tiene su clave «ui.», quién lo dice, su tipo y su texto, y ninguna clave se repite', () => {
    const vistas = new Set();
    for (const t of TEXTOS_DE_LA_PANTALLA) {
      assert.match(t.clave, /^ui\.[a-z0-9_.]+$/, `clave rara: ${t.clave}`);
      assert.ok(!vistas.has(t.clave), `clave repetida: ${t.clave}`);
      vistas.add(t.clave);
      assert.ok(['juego', 'reme', 'dire', 'tendero'].includes(t.quien), `${t.clave}: no se sabe quién es «${t.quien}»`);
      assert.ok(tope[t.tipo] !== undefined, `${t.clave}: el tipo «${t.tipo}» no tiene tope de palabras`);
      assert.ok(typeof t.texto === 'string' && t.texto.trim().length > 0, `${t.clave}: sin texto`);
    }
    assert.ok(TEXTOS_DE_LA_PANTALLA.length >= 80, 'faltan textos');
  });

  it('ninguno pasa del tope de palabras de su tipo (doce; seis en un botón), ni con el comodín más largo', () => {
    for (const t of TEXTOS_DE_LA_PANTALLA) {
      const lleno = rellenar(partirTecla(t.texto).texto, { ...PEOR, lista: PEOR_LISTA[t.clave] });
      assert.ok(!/\{[a-z_]+\}/.test(lleno), `${t.clave}: queda un comodín sin caso de prueba en «${lleno}»`);
      assert.ok(palabras(lleno) <= tope[t.tipo], `${t.clave} tiene ${palabras(lleno)} palabras y su tope es ${tope[t.tipo]}: «${lleno}»`);
    }
  });

  it('la cuenta de palabras caza una frase larga y un botón largo', () => {
    assert.equal(palabras('Te faltan 60 ladrillos. La cuadrilla está en el Huerto.'), 10);
    assert.equal(palabras('3 € · 50 cts'), 3);
    assert.ok(palabras('Esta frase se ha escrito a propósito para que tenga más de doce palabras') > 12);
  });

  it('nadie anuncia la operación ni le pone género al jugador', () => {
    for (const t of TEXTOS_DE_LA_PANTALLA) {
      assert.doesNotMatch(t.texto, /\b(sumar?|restar?|multiplicar?|dividir?|veces)\b/i, `${t.clave} anuncia la operación`);
      assert.doesNotMatch(t.texto, /\b(bienvenid[oa]|estás list[oa]|preparad[oa]|cansad[oa]|tú sol[oa]|content[oa])\b/i, `${t.clave} le pone género al jugador`);
      assert.doesNotMatch(t.texto, /\bmal\b|¡?incorrecto|error/i, `${t.clave} dice «mal»`);
    }
  });

  it('los nombres con artículo cubren todas las cajas del mapa', () => {
    for (const caja of prototipo.mapa.cajas) {
      if (caja.clase !== 'cole') assert.ok(CON_ARTICULO[caja.id], `falta el nombre con artículo de «${caja.id}»`);
      for (const arreglo of caja.arreglos ?? []) assert.ok(CON_ARTICULO[arreglo.id], `falta el nombre con artículo de «${arreglo.id}»`);
      if (caja.quien) assert.ok(NOMBRE_DE[caja.quien], `falta el nombre corto de «${caja.quien}»`);
    }
  });
});

describe('Toda clave de texto que usa la pantalla existe', () => {
  const existentes = new Set([
    ...textosDelJuego.textos.map((t) => t.clave),
    ...prototipo.textos.lista.map((t) => t.clave),
    ...TEXTOS_DE_LA_PANTALLA.map((t) => t.clave),
  ]);

  it('las claves escritas en prototipo/ui/ están en los datos del juego, en los del prototipo o en los propios', () => {
    const faltan = [];
    let vistas = 0;
    for (const archivo of ARCHIVOS_DE_PANTALLA) {
      for (const m of leer(archivo).matchAll(/'((?:c1|p0|ui)\.[a-z0-9_]+(?:\.[a-z0-9_]+)+)'/g)) {
        vistas += 1;
        if (!existentes.has(m[1])) faltan.push(`${archivo}: ${m[1]}`);
      }
    }
    assert.ok(vistas > 150, `solo se han visto ${vistas} claves: ¿ha cambiado la manera de escribirlas?`);
    assert.deepEqual(faltan, [], `claves que no existen:\n${faltan.join('\n')}`);
  });

  it('ningún texto propio se ha quedado sin usar', () => {
    const codigo = ARCHIVOS_DE_PANTALLA.filter((a) => !a.endsWith('textos.js')).map(leer).join('\n');
    const sobran = TEXTOS_DE_LA_PANTALLA.map((t) => t.clave).filter((clave) => !codigo.includes(`'${clave}'`));
    assert.deepEqual(sobran, [], 'textos que ya no usa ninguna pantalla');
  });

  it('las frases de los tenderos y sus pistas existen y son bocadillos', () => {
    const porClave = Object.fromEntries(textosDelJuego.textos.map((t) => [t.clave, t]));
    for (const clave of [...Object.values(FRASE_DEL_TURNO), ...Object.values(PISTA_DE)]) {
      assert.equal(porClave[clave]?.tipo, 'bocadillo', `«${clave}» no es un bocadillo de los datos`);
    }
  });

  it('las claves que la pantalla lee de los datos del prototipo siguen ahí', () => {
    assert.ok(existentes.has(prototipo.mapa.falta), 'el texto de «te faltan N»');
    for (const estado of ['dormido', 'con-llave', 'en-obras', 'por-inaugurar', 'abierto']) assert.ok(prototipo.mapa.estados[estado], `la palabra del estado «${estado}»`);
    for (const paso of prototipo.parte_a.guion) assert.ok(existentes.has(paso.instruccion), `la instrucción del paso «${paso.id}»`);
    assert.ok(Array.isArray(textosDelJuego.listas.nombres_de_colegio) && textosDelJuego.listas.nombres_de_colegio.length <= 26, 'los nombres de colegio caben en las letras de la A a la Z');
    assert.ok(prototipo.parte_a.listas.figuritas.cuantas <= 9, 'las figuritas se eligen con las teclas del 1 al 9');
    assert.ok(prototipo.sesion.puestos.hasta <= 10, 'los puestos se eligen con las teclas del 1 al 9 y el 0');
  });
});

describe('La pantalla solo pinta: no trae reglas ni pide nombres', () => {
  const fuentes = Object.fromEntries(ARCHIVOS_DE_PANTALLA.map((a) => [a, leer(a)]));
  const pagina = leer('prototipo/index.html');

  it('solo importa el hilo, la regla de los escalones, el reloj, el azar, el registro y el dibujo', () => {
    const permitidos = [
      /^\.\/[a-z-]+\.js$/, // sus propias piezas
      /^\.\.\/\.\.\/sim\/jornada\.js$/, /^\.\.\/escalones\.js$/,
      /^\.\.\/\.\.\/nucleo\/(reloj|azar|registro)\.js$/,
      /^\.\.\/\.\.\/actividades\/visuales\/bandejas\.js$/,
    ];
    for (const [archivo, texto] of Object.entries(fuentes)) {
      for (const m of texto.matchAll(/\bfrom\s+'([^']+)'/g)) {
        assert.ok(permitidos.some((p) => p.test(m[1])), `${archivo} importa «${m[1]}»: las reglas se le piden al hilo de la jornada`);
      }
      assert.doesNotMatch(texto, /sim\/economia\.js/, `${archivo} llama a la economía por su cuenta`);
    }
  });

  it('la pantalla del maestro solo se abre con «#datos»: ninguna pantalla del niño lleva a ella', () => {
    // Ronda 3: la entrada (con una partida apartada) y la lámina de la vuelta tras un corte tenían
    // un botón y la tecla D que abrían los datos. Solo el arranque, al leer «#datos», puede abrirla;
    // la propia pantalla de datos solo la cierra (verDatos(null)).
    for (const [archivo, texto] of Object.entries(fuentes)) {
      if (archivo.endsWith('arranque.js')) continue;
      const abren = [...texto.matchAll(/\bverDatos\(\s*([^)\s][^)]*)\)/g)].map((m) => m[1].trim()).filter((arg) => arg !== 'null');
      assert.deepEqual(abren, [], `${archivo} abre la pantalla de datos (verDatos(${abren[0]}))`);
      // Ronda 4: el arranque abre los datos con CUALQUIER cambio de la dirección que deje «#datos»,
      // así que tampoco vale poner «#datos» en la dirección desde una pantalla del niño (un
      // «location.hash = '#datos'», un enlace o un «irA('#datos')»). Los comentarios no cuentan.
      const codigo = sinComentarios(texto);
      assert.doesNotMatch(codigo, /['"`]#datos/, `${archivo} escribe «#datos» en su código`);
      assert.doesNotMatch(codigo, /location\.(hash|href)\s*=|location\.(assign|replace)\s*\(|history\.(push|replace)State\s*\([^)]*datos/, `${archivo} cambia la dirección`);
      assert.doesNotMatch(codigo, /\birA\s*\(\s*['"`][^'"`]*datos/, `${archivo} lleva a los datos con irA`);
    }
  });

  it('la vigilancia de «#datos» caza las puertas que se cerraron en la ronda 3 y las de la ronda 4', () => {
    const caza = (codigo) => {
      const c = sinComentarios(codigo);
      return /['"`]#datos/.test(c) || /location\.(hash|href)\s*=|location\.(assign|replace)\s*\(/.test(c) || /\birA\s*\(\s*['"`][^'"`]*datos/.test(c);
    };
    assert.equal(caza("boton({ alPulsar: () => { window.location.hash = '#datos'; } })"), true);
    assert.equal(caza("ctx.irA('#datos')"), true);
    assert.equal(caza("const a = crear('a'); a.href = '#datos';"), true);
    assert.equal(caza("// se abre escribiendo «#datos» al final de la dirección"), false, 'un comentario no es una puerta');
    assert.equal(caza("/* «#datos» */ const x = 1;"), false);
  });

  it('no hay ninguna casilla de texto libre: ni alias ni nombres', () => {
    for (const [archivo, texto] of Object.entries({ ...fuentes, 'prototipo/index.html': pagina })) {
      assert.doesNotMatch(texto, /<input|<textarea|contenteditable|createElement\(\s*['"`](input|textarea)['"`]|crear\(\s*['"`](input|textarea)['"`]/i, `${archivo} tiene una casilla de texto`);
      assert.doesNotMatch(texto, /\bprompt\s*\(/, `${archivo} pide un texto con una ventana`);
    }
  });

  it('la página carga solo sus dos archivos, que existen, y nada de fuera', () => {
    const cargados = [...pagina.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(cargados.sort(), ['ui/arranque.js', 'ui/estilos.css']);
    for (const ruta of cargados) assert.ok(fs.existsSync(path.join(RAIZ, 'prototipo', ruta)), `falta ${ruta}`);
    assert.match(pagina, /<script type="module" src="ui\/arranque\.js">/);
    assert.match(pagina, /<html lang="es">/);
  });

  it('la memoria del navegador lleva el prefijo del juego', () => {
    assert.match(fuentes['prototipo/ui/guardado.js'], /CLAVE = 'matemopolis-p0-sesion'/);
    for (const [archivo, texto] of Object.entries(fuentes)) {
      if (archivo.endsWith('guardado.js')) continue;
      assert.doesNotMatch(texto, /localStorage|sessionStorage|indexedDB/, `${archivo} toca la memoria del navegador sin pasar por guardado.js`);
    }
  });

  it('la hoja de estilos no baja de las medidas de la sección 07', () => {
    const hoja = leer('prototipo/ui/estilos.css');
    assert.match(hoja, /--pulsable:\s*4rem/, 'lo que se pulsa mide 4 rem (64 px a 1366 × 768)');
    assert.match(hoja, /--principal:\s*5rem/, 'el botón principal mide 5 rem de alto');
    assert.match(hoja, /--t-min:\s*calc\(1rem/, 'ninguna letra baja de 1 rem');
    assert.match(hoja, /font-size:\s*min\(1\.171303vw,\s*2\.083333vh\)/, '1 rem sale del tamaño de la ventana');
    const pequenas = [...hoja.matchAll(/font-size:\s*(0?\.\d+)rem/g)].map((m) => m[0]);
    assert.deepEqual(pequenas, [], 'hay letra de menos de 1 rem');
  });
});

describe('Las piezas sin pantalla', () => {
  it('rellenar pone los comodines y deja los que no conoce', () => {
    assert.equal(rellenar('Te faltan {n} ladrillos', { n: 60 }), 'Te faltan 60 ladrillos');
    assert.equal(rellenar('Tenías {a}. Ahora {b}.', { a: 230, b: 280 }), 'Tenías 230. Ahora 280.');
    assert.equal(rellenar('Hola, {quien}', {}), 'Hola, {quien}');
    assert.equal(rellenar('Quedan {n}', { n: 0 }), 'Quedan 0');
  });

  it('partirTecla saca la tecla escrita en el texto de un botón', () => {
    assert.deepEqual(partirTecla('Empezar (Intro)'), { texto: 'Empezar', tecla: 'Intro' });
    assert.deepEqual(partirTecla('Corta la cinta (barra espaciadora)'), { texto: 'Corta la cinta', tecla: 'Espacio' });
    assert.deepEqual(partirTecla('Construir'), { texto: 'Construir', tecla: null });
  });

  it('los minutos que quedan se redondean hacia arriba, como en un reloj de obra', () => {
    assert.equal(minutosQueQuedan(1440), 24);
    assert.equal(minutosQueQuedan(1381), 24);
    assert.equal(minutosQueQuedan(60), 1);
    assert.equal(minutosQueQuedan(1), 1);
    assert.equal(minutosQueQuedan(0), 0);
    assert.equal(minutosQueQuedan(-5), 0);
  });
});

describe('Guardar dentro del día', () => {
  // Una memoria de navegador de mentira, para probar guardado.js sin navegador.
  function conMemoria(memoria, hacer) {
    const antes = globalThis.window;
    globalThis.window = { get localStorage() { if (memoria === null) throw new Error('cerrada'); return memoria; } };
    try {
      return hacer();
    } finally {
      if (antes === undefined) delete globalThis.window; else globalThis.window = antes;
    }
  }
  function memoriaDeMentira({ llena = false } = {}) {
    const cosas = new Map();
    return {
      getItem: (k) => (cosas.has(k) ? cosas.get(k) : null),
      setItem: (k, v) => { if (llena) throw new Error('llena'); cosas.set(k, String(v)); },
      removeItem: (k) => { cosas.delete(k); },
      cosas,
    };
  }
  const sesion = { puesto: 7, fase: 'parte-b', registro: { cabecera: { puesto: 7, fecha: '2027-01-28' }, sucesos: [] } };

  it('lo guardado se vuelve a leer igual, y lo que no se entiende no rompe nada', async () => {
    const g = await import('../prototipo/ui/guardado.js');
    const m = memoriaDeMentira();
    conMemoria(m, () => {
      assert.equal(g.leer(), null);
      assert.equal(g.guardar(sesion, { visto: { 'entrada-b': true } }), true);
      assert.deepEqual(g.leer(), { v: g.VERSION_DEL_GUARDADO, sesion, ui: { visto: { 'entrada-b': true } } });
      m.cosas.set(g.CLAVE, '{esto no es json');
      assert.equal(g.leer(), null);
      m.cosas.set(g.CLAVE, JSON.stringify({ v: 99, sesion }));
      assert.equal(g.leer(), null, 'otra versión del guardado no se lee');
      m.cosas.set(g.CLAVE, JSON.stringify({ v: g.VERSION_DEL_GUARDADO, sesion: { puesto: 7 } }));
      assert.equal(g.leer(), null, 'una sesión sin registro no se lee');
    });
  });

  it('apartar no tira la partida: la cambia de sitio', async () => {
    const g = await import('../prototipo/ui/guardado.js');
    const m = memoriaDeMentira();
    conMemoria(m, () => {
      g.guardar(sesion, {});
      g.apartar();
      assert.equal(g.leer(), null);
      assert.deepEqual(g.leer(g.CLAVE_ANTERIOR).sesion, sesion);
      g.apartar(); // sin nada que apartar, la apartada sigue
      assert.deepEqual(g.leer(g.CLAVE_ANTERIOR).sesion, sesion);
    });
  });

  it('con la memoria llena o cerrada, guardar dice que no y no lanza nada', async () => {
    const g = await import('../prototipo/ui/guardado.js');
    conMemoria(memoriaDeMentira({ llena: true }), () => assert.equal(g.guardar(sesion, {}), false));
    conMemoria(null, () => {
      assert.equal(g.guardar(sesion, {}), false);
      assert.equal(g.leer(), null);
      assert.doesNotThrow(() => g.apartar());
    });
  });
});
