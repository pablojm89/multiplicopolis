// Matemópolis · prototipo de cajas · las pantallas enteras («láminas»): la inauguración, el
// timbre corto, el salto a la parte B, la entrada al rato final, el timbre con su resumen,
// la vuelta tras un corte y el final (maquetas 07 y 08).
// Las tres puertas, el cajón de monedas y los tres enunciados NO están aquí: son las piezas
// de medida, páginas aparte (puertas.html, monedas.html, enunciados.html) a las que lleva el
// arranque del juego cuando toca.
//
// Cada una tiene un solo botón principal, con su tecla. Ninguna decide nada: enseñan lo que
// el hilo de la jornada ya ha decidido y le pasan el clic.

import { crear, con, boton, bocadillo, chip, hueco, partirTecla } from './piezas.js';

// El timbre puede llegar justo después de confirmar una cuenta con Intro: su botón tarda
// tres segundos en hacer caso (sección 07, apartado 5.3, regla 4).
const ESPERA_DEL_TIMBRE_MS = 3000;

/** El esqueleto de una lámina: a la izquierda lo que se dice, a la derecha lo que se ve y el botón. */
function lamina(raiz, clase, izquierda, derecha) {
  const hoja = crear('section', `lamina escena ${clase}`, crear('div', 'pila lado', izquierda), crear('div', 'pila lado fin', derecha));
  raiz.append(hoja);
  return hoja;
}

function rotuloDe(ctx, id) {
  return ctx.cajaDe(id)?.rotulo ?? id;
}

// Una tienda tiene persiana; la cancela, el albero o la fuente, no.
const esLugar = (ctx, id) => ctx.prototipo.mapa.cajas.some((c) => c.id === id && c.clase === 'lugar');

// ---------------------------------------------------------------------------------------------
// La inauguración: la cinta se corta con la barra espaciadora
// ---------------------------------------------------------------------------------------------

function inauguracion(raiz, ctx) {
  const v = ctx.vista;
  const id = v.puede.inaugurar[0];
  const estados = ctx.prototipo.mapa.estados;
  const guiada = v.paso && v.paso.espera.accion === 'inaugurar';
  const rotulo = partirTecla(ctx.texto(guiada ? v.paso.instruccion : 'c1.comun.rotulo.cinta')).texto;
  const cortar = () => ctx.hacer({ tipo: 'inaugurar', obra: id });
  const corta = boton({ texto: rotulo, tecla: 'Espacio', clase: 'principal', id: 'cortar', alPulsar: cortar });
  // La cinta de la fachada también se corta con un clic sobre ella (es lo que un niño prueba primero).
  const cinta = crear('div', 'cinta', ctx.texto('ui.cinta.cinta'));
  cinta.addEventListener('click', cortar);
  lamina(raiz, 'inauguracion',
    [crear('h1', 'grande', ctx.texto('ui.cinta.titulo')),
      bocadillo(ctx.nombreDelTendero('conserjeria'), ctx.texto('ui.cinta.lista', { lugar: ctx.mayuscula(ctx.conArticulo(id)) })),
      bocadillo(ctx.quienDice('c1.comun.dire.abrimos'), ctx.texto('c1.comun.dire.abrimos'))],
    [con(crear('div', 'fachada solar dormido', crear('span', 'nombre', rotuloDe(ctx, id)), hueco(ctx.texto(esLugar(ctx, id) ? 'ui.cinta.hueco_tienda' : 'ui.cinta.hueco_arreglo')), chip(estados['por-inaugurar'], 'acento'),
      cinta), { 'data-caja': id, 'data-estado': 'por-inaugurar' }),
    corta]);
  return {
    // La cinta se corta con la barra espaciadora o con un clic, y el botón NO se queda con el
    // foco: un Intro de más (el de confirmar la última cuenta, que es con lo que acaban las
    // obras) no la corta sin que el niño la haya visto. Es el premio del juego.
    foco: () => { if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); },
    tecla(ev) {
      if (ev.key === ' ' || ev.key === 'Spacebar') { cortar(); return true; }
      return ev.key === 'Enter'; // Intro aquí no hace nada (y no llega a ningún otro sitio)
    },
  };
}

function inaugurada(raiz, ctx) {
  const { id, textos } = ctx.ui.inaugurada;
  const estados = ctx.prototipo.mapa.estados;
  const nombres = ctx.textos.listas?.nombres_de_colegio ?? [];
  const valores = { cole: ctx.vista.colegio !== null && nombres[ctx.vista.colegio] ? nombres[ctx.vista.colegio] : 'El cole', n: 0 };
  const claves = textos.length > 0 ? textos : [esLugar(ctx, id) ? 'ui.calle.abierto' : 'ui.calle.hecho'];
  const dichos = claves.map((clave) => {
    const quien = ctx.quienDice(clave, id);
    const dicho = ctx.texto(clave, { ...valores, lugar: ctx.mayuscula(ctx.conArticulo(id)) });
    return quien ? bocadillo(quien, dicho) : crear('p', 'titulo', dicho);
  });
  const seguir = () => ctx.recordar((ui) => { ui.inaugurada = null; });
  const sigue = boton({ texto: ctx.texto('ui.cinta.seguir'), clase: 'principal', id: 'seguir', alPulsar: seguir });
  lamina(raiz, 'inauguracion',
    [crear('h1', 'grande', ctx.texto('ui.cinta.titulo')), ...dichos],
    [con(crear('div', 'fachada solar abierto', crear('span', 'nombre', rotuloDe(ctx, id)), hueco(ctx.texto(esLugar(ctx, id) ? 'ui.cinta.hueco_tienda_abierta' : 'ui.cinta.hueco_arreglo_hecho')), chip(estados.abierto, 'lleno'),
      crear('p', 'texto', ctx.texto('ui.cinta.cortada'))), { 'data-caja': id, 'data-estado': 'abierto' }),
    sigue]);
  return {
    foco: () => sigue.focus(),
    tecla(ev) {
      if (ev.key === 'Enter') { seguir(); return true; }
      return false;
    },
  };
}

// ---------------------------------------------------------------------------------------------
// Los timbres
// ---------------------------------------------------------------------------------------------

// Un botón que tarda en encenderse. «actualizar» lo enciende cuando ha pasado el rato.
function botonConEspera(ctx, { texto, id, alPulsar }) {
  const desde = ctx.ahoraMs();
  const b = boton({ texto, clase: 'principal', id, apagado: true, alPulsar });
  const nota = crear('p', 'texto suave', ctx.texto('ui.resumen.espera'));
  const listo = () => ctx.ahoraMs() - desde >= ESPERA_DEL_TIMBRE_MS;
  const repasar = () => {
    if (!listo() || b.getAttribute('aria-disabled') !== 'true') return;
    b.classList.remove('no-se-puede');
    b.removeAttribute('aria-disabled');
    nota.textContent = ' ';
  };
  return { b, nota, listo, repasar };
}

function timbreCorto(raiz, ctx) {
  const paso = ctx.vista.paso;
  const seguir = () => ctx.hacer({ tipo: 'pulsar', boton: 'seguir' });
  const espera = botonConEspera(ctx, { texto: ctx.texto(paso?.instruccion ?? 'p0.a.boton.seguir'), id: 'seguir', alPulsar: seguir });
  const dichos = (paso?.dice ?? ['c1.j01.reme.primer_timbre']).map((clave) => bocadillo(ctx.quienDice(clave), ctx.texto(clave)));
  lamina(raiz, 'timbre', [crear('h1', 'grande', ctx.texto('c1.timbre.titulo')), ...dichos], [hueco('el barrio, quieto'), espera.nota, espera.b]);
  return {
    actualizar: espera.repasar,
    foco: () => espera.b.focus(),
    tecla(ev) {
      if (ev.key === 'Enter') { if (espera.listo()) seguir(); return true; }
      return false;
    },
  };
}

// La línea de las cuentas, con los textos del resumen del timbre (datos/textos-calle-1.json).
function lineaDeCuentas(ctx, n) {
  if (n === 0) return ctx.texto('c1.timbre.cuentas_cero');
  if (n === 1) return ctx.texto('c1.timbre.cuentas_una');
  return ctx.texto('c1.timbre.cuentas', { n });
}

function enumerar(nombres) {
  if (nombres.length <= 1) return nombres.join('');
  return `${nombres.slice(0, -1).join(', ')} y ${nombres[nombres.length - 1]}`;
}

// El timbre con su resumen: las cuentas, lo abierto y lo que viene. Ni ladrillos ni chispas.
function timbreConResumen(fases, loQueViene, alSeguir) {
  return (raiz, ctx) => {
    const resumen = ctx.resumen();
    const n = fases.reduce((suma, f) => suma + (resumen.respuestas.por_fase[f]?.respuestas ?? 0), 0);
    // Lo abierto, con los lugares por delante. Si son muchos, se nombran dos y se dice cuántos.
    const lugares = ctx.prototipo.mapa.cajas.filter((c) => c.clase === 'lugar').map((c) => c.id);
    const abiertas = ctx.sesion.registro.sucesos.filter((s) => s.tipo === 'inauguracion' && fases.includes(s.fase)).map((s) => s.id)
      .sort((x, y) => Number(lugares.includes(y)) - Number(lugares.includes(x))).map((id) => ctx.conArticulo(id));
    let lineaDeLoAbierto = ctx.texto('ui.resumen.nada_abierto');
    if (abiertas.length > 3) lineaDeLoAbierto = ctx.texto('ui.resumen.abierto_muchas', { n: abiertas.length, lista: abiertas.slice(0, 2).join(', ') });
    else if (abiertas.length > 0) lineaDeLoAbierto = ctx.texto('ui.resumen.abierto', { lista: enumerar(abiertas) });
    const espera = botonConEspera(ctx, { texto: ctx.texto('ui.cinta.seguir'), id: 'seguir', alPulsar: () => alSeguir(ctx) });
    lamina(raiz, 'timbre',
      [crear('h1', 'grande', ctx.texto('c1.timbre.titulo')),
        con(crear('div', 'caja blanca resumen pila',
          crear('p', 'enunciado', lineaDeCuentas(ctx, n)),
          crear('p', 'enunciado', lineaDeLoAbierto),
          crear('p', 'enunciado', ctx.texto(typeof loQueViene === 'function' ? loQueViene(ctx) : loQueViene))), { 'data-resumen': `${n}/${abiertas.length}` })],
      [hueco('el barrio, quieto'), espera.nota, espera.b]);
    return {
      actualizar: espera.repasar,
      foco: () => espera.b.focus(),
      tecla(ev) {
        if (ev.key === 'Enter') { if (espera.listo()) alSeguir(ctx); return true; }
        return false;
      },
    };
  };
}

// ---------------------------------------------------------------------------------------------
// La entrada a la parte B («Tres semanas después») y al rato final
// ---------------------------------------------------------------------------------------------

function entrada(marca, tituloPorDefecto) {
  return (raiz, ctx) => {
    const e = ctx.ui.entrada ?? { textos: [], regalo: null, caja: null, tenia: null };
    const t = ctx.texto;
    const izquierda = [];
    let titulo = t(tituloPorDefecto);
    for (const clave of e.textos) {
      const objeto = ctx.hilo.texto(clave);
      if (!objeto) continue;
      if (objeto.tipo === 'rotulo') { titulo = objeto.texto; continue; }
      if (clave === 'c1.vuelta.sin_obra' && !e.regalo) continue; // Reme solo lo dice si ha regalado algo
      if (clave === 'c1.vuelta.caja' && !(e.caja && e.caja.total > 0)) continue;
      izquierda.push(bocadillo(ctx.quienDice(clave), t(clave, { arreglo: t('ui.entrada_b.arreglo'), n: e.caja?.total ?? 0 })));
    }
    izquierda.unshift(crear('h1', 'grande', titulo));

    const zonaCaja = crear('div', 'caja blanca caja-noche pila');
    const zonaBoton = crear('div', 'fila centro');
    lamina(raiz, 'entrada-de-fase', izquierda, [zonaCaja, zonaBoton]);
    let pintado = null;

    // «Seguir» arranca el reloj de la fase: lo que se ha tardado en leer esta lámina no cuenta
    // ni para la campana ni para las obras (lo lleva el hilo: acción «empezar-fase»).
    const seguir = () => {
      ctx.ui.visto[marca] = true;
      ctx.hacer({ tipo: 'empezar-fase' });
    };
    const recoger = () => {
      const tenia = ctx.vista.barra.ladrillos;
      ctx.recordar((ui) => { if (ui.entrada) ui.entrada.tenia = tenia; });
      ctx.hacer({ tipo: 'recoger-caja' });
    };

    function actualizar(v) {
      const porRecoger = v.puede.recoger_caja;
      const firma = `${porRecoger}|${v.barra.ladrillos}`;
      if (firma === pintado) return;
      pintado = firma;
      const caja = ctx.ui.entrada?.caja;
      const lineas = [crear('h2', 'titulo', t('ui.noche.titulo'))];
      if (caja) {
        const suma = crear('div', 'suma');
        const fila = (rotulo, n, clase = '') => suma.append(crear('span', clase, rotulo), crear('span', `numero ${clase}`, String(n)));
        fila(t('ui.noche.vecinos'), caja.vecinos);
        fila(t('ui.noche.tiendas'), caja.tiendas);
        if (caja.mejoras > 0) fila(t('ui.noche.mejoras'), caja.mejoras);
        fila(t('ui.noche.total'), caja.total, 'negrita total');
        lineas.push(suma);
      }
      const tenia = ctx.ui.entrada?.tenia;
      lineas.push(con(crear('p', 'texto', porRecoger > 0 || tenia === null || tenia === undefined
        ? t('ui.noche.antes', { n: v.barra.ladrillos })
        : t('ui.noche.despues', { a: tenia, b: v.barra.ladrillos })), { 'data-dato': 'ladrillos-de-la-noche' }));
      zonaCaja.replaceChildren(...lineas);
      const b = porRecoger > 0
        ? boton({ texto: t('ui.noche.recoger'), clase: 'principal', id: 'recoger', alPulsar: recoger })
        : boton({ texto: t('ui.cinta.seguir'), clase: 'principal', id: 'seguir', alPulsar: seguir });
      zonaBoton.replaceChildren(b);
      // El botón nuevo aparece en el sitio del anterior: el segundo clic de un doble clic (o un
      // Intro de inercia) no lo pulsa.
      ctx.cambio();
      b.focus();
    }

    return {
      actualizar,
      foco: () => zonaBoton.querySelector('button')?.focus(),
      tecla(ev) {
        if (ev.key === 'Enter') { zonaBoton.querySelector('button')?.click(); return true; }
        return false;
      },
    };
  };
}

// ---------------------------------------------------------------------------------------------
// La vuelta tras un corte, y el final
// ---------------------------------------------------------------------------------------------

// Hay una partida de hoy a medias en este ordenador (se cerró el navegador o se reinició). Antes
// de seguir se dice de qué puesto es: quien se sienta sabe si es la suya. Aquí NO hay puerta a
// la pantalla del maestro (ni botón ni tecla): si no es su puesto, el niño avisa, y el maestro
// entra con «#datos» al final de la dirección, donde puede descargarla, apartarla o borrarla.
function retomar(raiz, ctx) {
  const guardada = ctx.porRetomar;
  const puesto = guardada.sesion.puesto;
  const seguir = () => ctx.seguirLaCortada();
  // «Seguir» va con la tecla S y no con Intro: un Intro de quien acaba de sentarse no se cuela
  // en la partida de otro.
  const sigue = boton({ texto: ctx.texto('ui.retomar.seguir'), tecla: 'S', clase: 'principal', id: 'seguir', alPulsar: seguir });
  lamina(raiz, 'retomar',
    [crear('h1', 'grande', ctx.texto('ui.entrada.puesto', { n: puesto })), bocadillo(ctx.quienDice('ui.retomar.seguimos'), ctx.texto('ui.retomar.seguimos'))],
    [sigue, crear('p', 'titulo centrado', ctx.texto('ui.retomar.maestro'))]);
  return {
    // Sin foco en ningún botón, por lo mismo.
    foco: () => { if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); },
    tecla(ev) {
      if (ev.key === 's' || ev.key === 'S') { seguir(); return true; }
      return false;
    },
  };
}

function terminar(raiz, ctx) {
  // «Terminar» guarda y descarga el archivo del puesto, salvo en los ordenadores donde el
  // maestro ha dicho que no se descarga (pantalla de datos): ahí solo guarda.
  const acabar = () => ctx.terminarLaSesion();
  const b = boton({ texto: ctx.texto('ui.fin.terminar'), clase: 'principal', id: 'terminar', alPulsar: acabar });
  lamina(raiz, 'terminar',
    [crear('h1', 'grande', ctx.texto('ui.fin.titulo')), bocadillo(ctx.quienDice('ui.fin.gracias'), ctx.texto('ui.fin.gracias'))],
    [crear('p', 'titulo centrado', ctx.texto('ui.fin.pulsa')), b]);
  return {
    foco: () => b.focus(),
    tecla(ev) {
      if (ev.key === 'Enter') { acabar(); return true; }
      return false;
    },
  };
}

// Después de «Terminar»: lo que ve el niño es solo esto, sin ningún botón ni ninguna tecla. Los
// niños acaban con minutos de diferencia y esperan delante de esta pantalla: la del maestro
// (con sus números, la descarga y el borrado) no puede estar a una tecla. El maestro llega a
// ella escribiendo «#datos» al final de la dirección.
function terminado(raiz, ctx) {
  const descargado = ctx.ui.descargado !== false;
  lamina(raiz, 'terminado',
    [crear('h1', 'grande', ctx.texto('ui.fin.hecho_titulo')), con(crear('p', 'titulo', ctx.texto(ctx.guardadoBien ? 'ui.fin.hecho' : 'ui.fin.sin_guardar')), { 'data-guardado': ctx.guardadoBien ? 'si' : 'no', 'data-descargado': descargado ? 'si' : 'no' })],
    [hueco(ctx.texto('ui.fin.barrio')), descargado ? null : crear('p', 'texto suave centrado', ctx.texto('ui.fin.maestro_sin_descarga'))]);
  return {
    foco: () => { if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); },
    tecla: () => false,
  };
}

export const LAMINAS = {
  inauguracion,
  inaugurada,
  'timbre-corto': timbreCorto,
  'entrada-b': entrada('entrada-b', 'p0.b.rotulo.salto'),
  'entrada-final': entrada('entrada-final', 'ui.final.titulo'),
  // Su «Seguir» arranca los cinco minutos de las puertas (acción «empezar-fase»): el rato que
  // se pasa leyendo el resumen no se le descuenta a nadie.
  'timbre-b': timbreConResumen(['parte-a', 'parte-b'], 'ui.resumen.puertas', (ctx) => { ctx.ui.visto['timbre-b'] = true; ctx.hacer({ tipo: 'empezar-fase' }); }),
  // Tras el timbre del rato final se va a la página de los tres enunciados, que es quien pasa
  // de fase (y quien manda antes al cajón de monedas en los ordenadores que haya dicho el maestro).
  // Su resumen es el de TODO el día, como dice su «Hoy»: si contara solo el rato final, el niño
  // leería que ha bajado de 118 cuentas a 39.
  // Lo que viene depende del ordenador: en los que hacen el cajón de monedas, va antes de las preguntas.
  'timbre-final': timbreConResumen(['parte-a', 'parte-b', 'rato-final'], (ctx) => (ctx.marcas.monedas ? 'ui.resumen.final_monedas' : 'ui.resumen.final'), (ctx) => ctx.irA('enunciados.html')),
  retomar,
  terminar,
  terminado,
};
