// Matemópolis · prototipo de cajas · las pantallas enteras («láminas»): la inauguración, el
// timbre corto, el salto a la parte B, la entrada al rato final, el timbre con su resumen,
// las tres puertas, los enunciados y el final (maquetas 07 y 08).
//
// Cada una tiene un solo botón principal, con su tecla. Ninguna decide nada: enseñan lo que
// el hilo de la jornada ya ha decidido y le pasan el clic.

import { crear, con, boton, bocadillo, chip, hueco, partirTecla, moverConFlecha } from './piezas.js';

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
  const dichos = ctx.ui.dichos.slice(-1).map((d) => bocadillo(d.quien, d.texto));
  lamina(raiz, 'inauguracion',
    [crear('h1', 'grande', ctx.texto('ui.cinta.titulo')), ...dichos,
      bocadillo(ctx.nombreDelTendero('conserjeria'), ctx.texto('ui.cinta.lista', { lugar: ctx.mayuscula(ctx.conArticulo(id)) })),
      bocadillo(ctx.quienDice('c1.comun.dire.abrimos'), ctx.texto('c1.comun.dire.abrimos'))],
    [con(crear('div', 'fachada solar dormido', crear('span', 'nombre', rotuloDe(ctx, id)), hueco('persiana bajada, en gris'), chip(estados['por-inaugurar'], 'acento'),
      crear('div', 'cinta', ctx.texto('ui.cinta.cinta'))), { 'data-caja': id, 'data-estado': 'por-inaugurar' }),
    corta]);
  return {
    foco: () => corta.focus(),
    tecla(ev) {
      if (ev.key === ' ' || ev.key === 'Spacebar') { cortar(); return true; }
      return false;
    },
  };
}

function inaugurada(raiz, ctx) {
  const { id, textos } = ctx.ui.inaugurada;
  const estados = ctx.prototipo.mapa.estados;
  const nombres = ctx.textos.listas?.nombres_de_colegio ?? [];
  const valores = { cole: ctx.vista.colegio !== null && nombres[ctx.vista.colegio] ? nombres[ctx.vista.colegio] : 'El cole', n: 0 };
  const claves = textos.length > 0 ? textos : ['ui.calle.abierto'];
  const dichos = claves.map((clave) => {
    const quien = ctx.quienDice(clave, id);
    const dicho = ctx.texto(clave, { ...valores, lugar: ctx.mayuscula(ctx.conArticulo(id)) });
    return quien ? bocadillo(quien, dicho) : crear('p', 'titulo', dicho);
  });
  const seguir = () => ctx.recordar((ui) => { ui.inaugurada = null; });
  const sigue = boton({ texto: ctx.texto('ui.cinta.seguir'), clase: 'principal', id: 'seguir', alPulsar: seguir });
  lamina(raiz, 'inauguracion',
    [crear('h1', 'grande', ctx.texto('ui.cinta.titulo')), ...dichos],
    [con(crear('div', 'fachada solar abierto', crear('span', 'nombre', rotuloDe(ctx, id)), hueco('persiana arriba'), chip(estados.abierto, 'lleno'),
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
          crear('p', 'enunciado', ctx.texto(loQueViene))), { 'data-resumen': `${n}/${abiertas.length}` })],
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

    const seguir = () => ctx.recordar((ui) => { ui.visto[marca] = true; });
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
// Las tres puertas (apartado 6.1 del plan). El orden lo da el hilo, distinto según el puesto.
// Lo de dentro de cada puerta es de la tarea 16: aquí hay lo justo para entrar, salir y medir.
// ---------------------------------------------------------------------------------------------

function puertas(raiz, ctx) {
  const t = ctx.texto;
  const zona = crear('section', 'lamina puertas-hoja');
  raiz.append(zona);
  let pintada;

  const lista = ctx.prototipo.puertas.lista;
  const entrar = (id, sitio) => {
    if (!ctx.apuntar('puerta', { puerta: id, momento: 'entra', sitio })) return;
    ctx.recordar((ui) => { ui.puerta = { id, sitio }; });
  };
  const salir = () => {
    const abierta = ctx.ui.puerta;
    if (!abierta) return;
    ctx.apuntar('puerta', { puerta: abierta.id, momento: 'sale' });
    ctx.recordar((ui) => { ui.puerta = null; });
  };

  function dentroDelAlbum() {
    const obras = ctx.resumen().obras.filter((o) => o.inaugurada_en);
    if (obras.length === 0) return [crear('p', 'texto', t('ui.puertas.album_vacio'))];
    const filas = crear('ul', 'lista-album');
    for (const o of obras.slice(-8)) {
      filas.append(crear('li', 'texto', t('ui.puertas.album_linea', { lugar: ctx.mayuscula(ctx.conArticulo(o.id)), n: Math.max(1, Math.ceil(o.min_inauguracion ?? o.min_terminada ?? 1)) })));
    }
    return [filas];
  }

  function actualizar(v) {
    if (!v.puertas) return;
    const abierta = ctx.ui.puerta;
    const firma = abierta ? abierta.id : `fuera:${v.puertas.orden.join(',')}`;
    if (firma === pintada) return;
    pintada = firma;
    if (!abierta) {
      const fila = crear('div', 'tres-puertas');
      v.puertas.orden.forEach((id, i) => {
        const puerta = lista.find((p) => p.id === id);
        const b = boton({ texto: t(puerta.rotulo), tecla: String(i + 1), clase: 'puerta', id: `puerta-${id}`, datos: { puerta: id, sitio: i + 1 }, alPulsar: () => entrar(id, i + 1) });
        fila.append(b);
      });
      zona.replaceChildren(crear('h1', 'grande centrado', t(v.puertas.frase)), fila);
      fila.querySelector('button')?.focus();
      return;
    }
    const puerta = lista.find((p) => p.id === abierta.id);
    const cambiar = boton({ texto: t('ui.puertas.cambiar'), tecla: 'Esc', clase: 'principal', id: 'cambiar-de-puerta', alPulsar: salir });
    zona.replaceChildren(
      crear('div', 'fila entre', crear('h1', 'grande', t(puerta.rotulo)), cambiar),
      con(crear('div', 'caja blanca pila dentro-de-puerta', abierta.id === 'album' ? dentroDelAlbum() : [crear('p', 'texto', t('ui.puertas.pendiente'))]), { 'data-dentro': abierta.id }));
    cambiar.focus();
  }

  return {
    actualizar,
    foco: () => zona.querySelector('button')?.focus(),
    tecla(ev) {
      const v = ctx.vista;
      if (!v.puertas) return false;
      if (ctx.ui.puerta) {
        if (ev.key === 'Escape') { salir(); return true; }
        return false;
      }
      if (/^[1-3]$/.test(ev.key)) { const id = v.puertas.orden[Number(ev.key) - 1]; if (id) entrar(id, Number(ev.key)); return true; }
      return moverConFlecha(zona, 'button', ev.key);
    },
  };
}

// ---------------------------------------------------------------------------------------------
// Los enunciados (su contenido es de la tarea 16) y el final
// ---------------------------------------------------------------------------------------------

function enunciados(raiz, ctx) {
  const seguir = () => ctx.hacer({ tipo: 'pasar-de-fase' });
  const sigue = boton({ texto: ctx.texto('ui.cinta.seguir'), clase: 'principal', id: 'seguir', alPulsar: seguir });
  lamina(raiz, 'enunciados', [crear('h1', 'grande', ctx.texto('ui.enunciados.pendiente'))], [hueco('tres enunciados'), sigue]);
  return {
    foco: () => sigue.focus(),
    tecla(ev) {
      if (ev.key === 'Enter') { seguir(); return true; }
      return false;
    },
  };
}

function terminar(raiz, ctx) {
  const acabar = () => {
    ctx.descargar();
    ctx.recordar((ui) => { ui.terminado = true; });
  };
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

export const LAMINAS = {
  inauguracion,
  inaugurada,
  'timbre-corto': timbreCorto,
  'entrada-b': entrada('entrada-b', 'p0.b.rotulo.salto'),
  'entrada-final': entrada('entrada-final', 'ui.final.titulo'),
  'timbre-b': timbreConResumen(['parte-a', 'parte-b'], 'ui.resumen.puertas', (ctx) => ctx.recordar((ui) => { ui.visto['timbre-b'] = true; })),
  'timbre-final': timbreConResumen(['rato-final'], 'ui.resumen.final', (ctx) => ctx.hacer({ tipo: 'pasar-de-fase' })),
  puertas,
  enunciados,
  terminar,
};
