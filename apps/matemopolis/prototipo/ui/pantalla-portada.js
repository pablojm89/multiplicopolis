// Matemópolis · prototipo de cajas · la entrada (el número de puesto) y la portada.
//
// No se pide alias ni nombre: solo el número del papel pegado en el ordenador, y se elige
// pulsando, sin ninguna casilla donde se pueda escribir un texto.

import { crear, boton, chip, hueco, moverConFlecha } from './piezas.js';

// El texto de cada estado de la copia para jugar sin internet.
const COPIA = {
  preparando: 'ui.copia.preparando',
  lista: 'ui.copia.lista',
  nueva: 'ui.copia.nueva',
  'sin-copia': 'ui.copia.sin_copia',
};

/** La primera pantalla: el número de puesto. */
export function pantallaDelPuesto(raiz, ctx) {
  const { desde, hasta } = ctx.prototipo.sesion.puestos;
  let elegido = null;

  const titulo = crear('div', 'pila centrado',
    crear('h1', 'grande', ctx.texto('c1.portada.titulo')),
    crear('p', 'texto suave', ctx.texto('c1.portada.subtitulo')));
  const rotulo = crear('p', 'titulo', ctx.texto('p0.entrada.rotulo'));
  const ayuda = crear('p', 'texto suave', ctx.texto('ui.entrada.ayuda'));
  const numeros = crear('div', 'numeros-de-puesto');
  const botones = new Map();
  for (let n = desde; n <= hasta; n += 1) {
    const b = boton({ texto: String(n), tecla: n === 10 ? '0' : n < 10 ? String(n) : null, clase: 'puesto', id: `puesto-${n}`, alPulsar: () => elegir(n) });
    b.setAttribute('data-foco', `puesto-${n}`);
    botones.set(n, b);
    numeros.append(b);
  }
  const dicho = crear('p', 'grande elegido-puesto', ' ');
  dicho.setAttribute('aria-live', 'polite');
  const entrar = boton({ texto: ctx.texto('p0.entrada.boton'), clase: 'principal', id: 'entrar', apagado: true, alPulsar: () => entrarYa() });
  // El pie dice la versión y cómo va la copia para jugar sin internet (ui/copia.js). Lo mira el
  // maestro al abrir el juego en cada ordenador antes de la sesión.
  const pie = crear('p', 'texto suave version', ' ');
  pie.setAttribute('aria-live', 'polite');
  const ponerElPie = () => {
    const copia = COPIA[ctx.copia] ? ctx.copia : 'sin-copia';
    // Y las dos marcas del maestro de este ordenador (se ponen en la pantalla de datos): así se
    // ve sin entrar en ningún sitio qué puestos hacen el cajón de monedas y cuáles no descargan.
    const marcas = ctx.marcas;
    const deLasMarcas = [marcas.monedas ? ctx.texto('ui.entrada.marca_monedas') : null, marcas.sinDescarga ? ctx.texto('ui.entrada.marca_sin_descarga') : null].filter(Boolean);
    pie.textContent = [`${ctx.texto('ui.portada.version', { n: ctx.version })} · ${ctx.texto(COPIA[copia])}`, ...deLasMarcas].join(' · ');
    pie.setAttribute('data-copia', copia);
    pie.setAttribute('data-monedas', marcas.monedas ? 'si' : 'no');
    pie.setAttribute('data-descarga', marcas.sinDescarga ? 'no' : 'si');
  };
  ponerElPie();

  const hoja = crear('section', 'lamina entrada caja blanca', titulo, rotulo, ayuda, numeros, crear('div', 'fila centro', dicho, entrar), pie);
  // Recién borrado del todo: se dice, para que el maestro sepa que no queda nada.
  if (ctx.borrado) hoja.append(crear('p', 'texto negrita centrado borrado', ctx.texto('ui.entrada.borrado')));
  if (ctx.anterior) {
    hoja.append(crear('div', 'fila centro guardada',
      crear('p', 'texto suave', ctx.texto('ui.entrada.guardada')),
      boton({ texto: ctx.texto('ui.entrada.datos'), tecla: 'D', id: 'ver-datos', alPulsar: () => ctx.verDatos(ctx.anterior) })));
  }
  raiz.append(hoja);

  function elegir(n) {
    elegido = n;
    for (const [numero, b] of botones) b.classList.toggle('elegida', numero === n);
    dicho.textContent = ctx.texto('ui.entrada.puesto', { n });
    entrar.classList.remove('no-se-puede');
    entrar.removeAttribute('aria-disabled');
    entrar.focus(); // elegido el número, Intro entra
  }

  function entrarYa() {
    if (elegido !== null) ctx.empezarSesion(elegido);
  }

  return {
    // Ningún número empieza con el foco: un Intro (o dos) de quien acaba de sentarse no elige
    // el puesto 1 por él. Hasta que no se pulsa un número, con su tecla o con el ratón, Intro
    // no hace nada.
    foco: () => { if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); },
    actualizar: ponerElPie,
    tecla(ev) {
      if (/^[0-9]$/.test(ev.key)) {
        const n = ev.key === '0' ? 10 : Number(ev.key);
        if (n >= desde && n <= hasta) elegir(n);
        return true;
      }
      if (ev.key === 'Enter') { entrarYa(); return true; }
      if ((ev.key === 'd' || ev.key === 'D') && ctx.anterior) { ctx.verDatos(ctx.anterior); return true; }
      return moverConFlecha(numeros, 'button', ev.key);
    },
  };
}

/** La portada: el barrio dormido y un solo botón, «Empezar». */
export function pantallaDeLaPortada(raiz, ctx) {
  const paso = ctx.vista.paso;
  const estados = ctx.prototipo.mapa.estados;
  const barrio = crear('div', 'barrio-dormido');
  for (const caja of ctx.prototipo.mapa.cajas) {
    const conLuz = caja.clase === 'conserjeria';
    barrio.append(crear('div', `solar dormido${conLuz ? ' con-luz' : ''}`,
      crear('span', 'nombre', caja.rotulo),
      hueco(conLuz ? 'luz en la ventana' : 'persiana bajada', conLuz ? 'luz' : ''),
      // La Conserjería es la única con luz: su cartel no puede decir «dormido».
      conLuz ? chip(ctx.texto('ui.portada.con_luz'), 'lleno') : chip(estados.dormido, 'raya')));
  }
  // Mientras no se pulse «Empezar» se puede volver a elegir número: no se ha apuntado nada.
  const noEs = boton({ texto: ctx.texto('ui.portada.no_es'), tecla: 'Esc', id: 'no-es-mi-puesto', alPulsar: () => ctx.cambiarDePuesto() });
  const empezar = boton({
    texto: ctx.texto(paso?.instruccion ?? 'c1.portada.empezar'), clase: 'principal', id: 'empezar',
    alPulsar: () => ctx.hacer({ tipo: 'pulsar', boton: 'empezar' }),
  });
  const cartel = crear('div', 'caja blanca fuerte cartel-portada pila centrado',
    crear('h1', 'grande', ctx.texto('c1.portada.titulo')),
    crear('p', 'titulo', ctx.texto('c1.portada.subtitulo')),
    crear('p', 'texto', ctx.texto('ui.portada.dormido')),
    empezar,
    crear('div', 'fila centro', crear('p', 'titulo', ctx.texto('ui.entrada.puesto', { n: ctx.vista.puesto })), noEs),
    crear('p', 'texto suave', ctx.texto('ui.portada.version', { n: ctx.version })));
  raiz.append(crear('section', 'lamina portada', barrio, cartel));

  return {
    foco: () => empezar.focus(),
    tecla(ev) {
      if (ev.key === 'Enter') { ctx.hacer({ tipo: 'pulsar', boton: 'empezar' }); return true; }
      if (ev.key === 'Escape') { ctx.cambiarDePuesto(); return true; }
      return false;
    },
  };
}
