// Matemópolis · prototipo de cajas · el mapa (apartado 4.2 del plan; maqueta 02).
//
// Una sola pantalla: la barra de arriba (ladrillos, chispas, la campana y «Tocar el timbre
// ya»), el mapa de cajas en el centro y, a la derecha, «Lo siguiente» y el panel de la caja
// pulsada. Cada caja dice su estado con palabras, su precio y lo que falta.
// Aquí no se decide nada: lo que se puede hacer lo dice «vista.puede», que viene del hilo.

import { crear, con, boton, bocadillo, chip, barra, hueco, minutosQueQuedan, moverConFlecha, zonaViva, partirTecla } from './piezas.js';

const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function pantallaDelMapa(raiz, ctx) {
  const zBarra = zonaViva('header', 'barra');
  const zMapa = zonaViva('section', 'mapa-zona');
  const zSiguiente = zonaViva('div', 'siguiente caja');
  const zPanel = zonaViva('div', 'panel caja blanca');
  const zDialogo = zonaViva('div', 'dialogo-zona');
  raiz.append(zBarra.el, zMapa.el, crear('aside', 'columna', zSiguiente.el, zPanel.el), zDialogo.el);

  let preguntaTimbre = false;
  let lineas = []; // las que se ven en «Lo siguiente» (tres como mucho)
  let todas = []; // todas las que se pueden hacer: cada una con su tecla, se vea o no
  let teclasDelPanel = {};
  const t = ctx.texto;
  const estados = ctx.prototipo.mapa.estados;

  const hacer = (accion) => ctx.hacer(accion);

  // -------------------------------------------------------------------------------------------
  // La barra de arriba
  // -------------------------------------------------------------------------------------------

  function pintarBarra(v) {
    const c = v.barra.campana;
    const parte = c ? c.seg / c.duracion_seg : 0;
    // El botón del timbre lo decide el hilo («puede.timbre»): aquí no hay regla propia.
    const conTimbre = v.puede.timbre;
    zBarra.poner([v.figurita, v.puesto, v.barra.ladrillos, v.barra.farol, Math.round(parte * 200), v.barra.aviso_timbre, conTimbre], () => {
      const rombos = crear('span', 'rombos');
      for (let i = 0; i < v.barra.farol_caben; i += 1) rombos.append(crear('span', `ico chispa${i < v.barra.farol ? '' : ' hueca'}`));
      return [
        crear('div', 'yo',
          v.figurita !== null ? hueco(String(v.figurita), 'fig') : null,
          crear('span', 'titulo', t('ui.entrada.puesto', { n: v.puesto }))),
        crear('div', 'contador', crear('span', 'rotulo', t('ui.barra.ladrillos')),
          con(crear('span', 'valor', crear('span', 'ico ladrillo'), String(v.barra.ladrillos)), { 'data-dato': 'ladrillos' })),
        crear('div', 'contador', crear('span', 'rotulo', t('ui.barra.chispas')),
          con(crear('span', 'valor', rombos, t('ui.barra.chispas_valor', { n: v.barra.farol, m: v.barra.farol_caben })), { 'data-dato': 'chispas' })),
        crear('div', 'contador campana', crear('span', 'rotulo', v.barra.aviso_timbre ? t('c1.comun.rotulo.aviso_timbre') : t('ui.barra.campana')), barra(parte)),
        conTimbre ? boton({ texto: t('c1.comun.boton.timbre_ya'), tecla: 'T', id: 'timbre', clase: 'estrecho', alPulsar: () => preguntarPorElTimbre(true) }) : null,
      ];
    });
  }

  function preguntarPorElTimbre(siONo) {
    preguntaTimbre = siONo;
    pintarDialogo();
    if (siONo) zDialogo.el.querySelector('[data-boton="timbre-no"]')?.focus();
    else raiz.querySelector('[data-boton="timbre"]')?.focus();
  }

  function pintarDialogo() {
    zDialogo.el.hidden = !preguntaTimbre;
    zDialogo.poner([preguntaTimbre], () => (preguntaTimbre ? crear('div', 'dialogo caja blanca fuerte pila centrado',
      crear('p', 'titulo', t('ui.timbre.pregunta')),
      crear('div', 'fila centro',
        boton({ texto: t('ui.timbre.si'), id: 'timbre-si', alPulsar: () => { preguntaTimbre = false; hacer({ tipo: 'tocar-timbre' }); } }),
        boton({ texto: t('ui.timbre.no'), id: 'timbre-no', tecla: 'Esc', clase: 'principal', alPulsar: () => preguntarPorElTimbre(false) }))) : []));
  }

  // -------------------------------------------------------------------------------------------
  // «Lo siguiente»: tres cosas que se pueden hacer ahora (en la parte A, la que diga el guion)
  // -------------------------------------------------------------------------------------------

  // Cada sitio tiene SU número, se ofrezca o no en ese momento: 1, 2 y 3 son los tres lugares
  // (su turno o, sin cuentas, su caja), 4 la ronda de Reme, 5 el farol, 6 la caja de la noche y
  // 7 «Elige una obra nueva».
  // Así un número no cambia de dueño bajo los dedos cuando la lista cambia.
  const lugaresDelMapa = ctx.prototipo.mapa.cajas.filter((c) => c.clase === 'lugar').map((c) => c.id);
  const teclaDelLugar = (lugar) => String(lugaresDelMapa.indexOf(lugar) + 1);
  const TECLA_DE_LA_RONDA = String(lugaresDelMapa.length + 1);
  const TECLA_DEL_FAROL = String(lugaresDelMapa.length + 2);
  const TECLA_DE_LA_CAJA = String(lugaresDelMapa.length + 3);
  const TECLA_DE_LA_COMPRA = String(lugaresDelMapa.length + 4);
  // Las líneas que empiezan una tarea no son nunca «lo de Intro»: en el rato sin consigna, un
  // Intro de inercia no puede empezar un turno por el niño.
  const empiezaTarea = (l) => l.id.startsWith('turno-') || l.id === 'ronda';
  // Tampoco «Elige una obra nueva»: si lo fuera, tres Intros seguidos compraban sin leer (el
  // primero llevaba el foco a una caja, el segundo abría su panel y el tercero pulsaba
  // «Construir»), y esa compra contaba como una decisión entre dos obras. Se llega con su
  // número, con un clic o con las flechas.
  const noEsDeIntro = (l) => empiezaTarea(l) || l.id === 'compra';

  // Con qué se pulsa: un clic con «detail» 0 nace del teclado (Intro o Espacio sobre el botón).
  // Se apunta en el registro, para saber quién juega con teclado y quién con ratón.
  const conQue = (ev) => (ev && ev.detail === 0 ? 'teclado' : 'raton');
  const tareaDeTurno = (lugar, via) => (ev, con = conQue(ev)) => hacer({ tipo: 'empezar-tarea', clase: 'turno', lugar, llego_por: via, con });
  const tareaDeRonda = (via) => (ev, con = conQue(ev)) => hacer({ tipo: 'empezar-tarea', clase: 'ronda', llego_por: via, con });
  const tareaGuiada = (ev, con = conQue(ev)) => hacer({ tipo: 'empezar-tarea', con });
  const conTeclado = (accion) => () => accion(null, 'teclado');

  function lineasLibres(v) {
    const p = v.puede;
    const cajas = [];
    if (p.recoger_caja > 0) cajas.push({ id: 'caja', tecla: TECLA_DE_LA_CAJA, titulo: t('ui.siguiente.caja'), detalle: t('ui.siguiente.ladrillos', { n: p.recoger_caja }), accion: () => hacer({ tipo: 'recoger-caja' }) });
    for (const c of p.cajas_de_tienda) {
      cajas.push({ id: `caja-${c.lugar}`, tecla: teclaDelLugar(c.lugar), titulo: t('ui.siguiente.caja_tienda', { lugar: ctx.conArticulo(c.lugar) }), detalle: t('ui.siguiente.ladrillos', { n: c.ladrillos }), accion: () => hacer({ tipo: 'recoger-caja-de-tienda', lugar: c.lugar }) });
    }
    // Los turnos, empezando por el lugar donde menos se ha atendido; a igualdad, el abierto.
    const hechos = ctx.sesion.hechos.turnos;
    const turnos = [...p.turnos].sort((a, b) => (hechos[a.lugar] ?? 0) - (hechos[b.lugar] ?? 0) || Number(b.abierto) - Number(a.abierto)).map((tu) => {
      const caja = ctx.cajaDe(tu.lugar);
      return {
        id: `turno-${tu.lugar}`,
        // El número (1, 2 o 3) es del LUGAR: lo llevan pintado su bocadillo y esta línea, y el
        // registro no puede saber dónde lo leyó el niño. Por eso la tecla tiene su propia vía
        // («tecla»), que cuenta como tarea empezada por su cuenta: con teclado no hay otra forma
        // natural de pulsar un bocadillo. Solo va como propuesta de la lista («lo-siguiente») la
        // tarea que se empieza pulsando esta línea.
        tecla: teclaDelLugar(tu.lugar),
        titulo: caja.quien ? t('ui.siguiente.turno', { quien: ctx.nombreDelTendero(tu.lugar) }) : t('ui.siguiente.turno_sin_dueno', { lugar: ctx.conArticulo(tu.lugar) }),
        detalle: t('ui.siguiente.turno_detalle', { lugar: caja.rotulo, n: tu.clientes }),
        accion: tareaDeTurno(tu.lugar, 'lo-siguiente'),
        accionDeTecla: conTeclado(tareaDeTurno(tu.lugar, 'tecla')),
      };
    });
    const ronda = p.ronda ? [{ id: 'ronda', tecla: TECLA_DE_LA_RONDA, titulo: t('c1.min5.boton.ronda'), detalle: t('ui.siguiente.ronda_detalle', { n: ctx.hilo.datos.ronda_de_obra.cuentas }), accion: tareaDeRonda('lo-siguiente'), accionDeTecla: conTeclado(tareaDeRonda('tecla')) }] : [];
    // Con la cuadrilla libre y ladrillos para algo, la lista dice también que se puede comprar:
    // en el rato sin consigna no propone solo «echar una mano». No elige la obra por el niño:
    // lleva el foco a la primera caja que se puede pagar, y el niño mira el mapa.
    const compra = p.comprar.length > 0 ? [{
      id: 'compra', tecla: TECLA_DE_LA_COMPRA, titulo: t('ui.siguiente.compra'), detalle: ctx.textoN('ui.siguiente.compra_detalle', 'ui.siguiente.compra_detalle_una', p.comprar.length),
      accion: () => { const ids = p.comprar.map((o) => o.id); [...zMapa.el.querySelectorAll('[data-caja]')].find((el) => ids.includes(el.getAttribute('data-caja')))?.focus(); },
    }] : [];
    const farol = p.farol.map((f) => ({ id: `farol-${f.obra}`, tecla: TECLA_DEL_FAROL, titulo: t('ui.siguiente.farol', { lugar: ctx.conArticulo(f.obra) }), detalle: ctx.textoN('ui.siguiente.farol_detalle', 'ui.siguiente.farol_detalle_una', f.chispas), accion: () => hacer({ tipo: 'usar-farol', obra: f.obra }) }));
    return [...cajas, ...compra, ...turnos.slice(0, 1), ...ronda, ...farol, ...turnos.slice(1)];
  }

  // La línea del guion: una sola instrucción, con lo que hay que hacer al pulsarla.
  function lineaDelGuion(v) {
    const p = v.paso;
    const e = p.espera;
    const titulo = partirTecla(t(p.instruccion)).texto;
    if (e.accion === 'tarea') return { id: `guion-${p.id}`, tecla: '1', titulo, detalle: null, accion: tareaGuiada, accionDeTecla: conTeclado(tareaGuiada) };
    if (e.accion === 'comprar') return { id: `guion-${p.id}`, tecla: '1', titulo, detalle: null, accion: () => abrirPanel(e.obra) };
    return null;
  }

  function pintarSiguiente(v) {
    const p = v.paso;
    let cabecera = null;
    let guiado = null;
    todas = [];
    if (p && p.en === 'lo-siguiente') {
      const linea = lineaDelGuion(v);
      if (linea) todas = [linea];
      else { cabecera = partirTecla(t(p.instruccion)).texto; todas = lineasLibres(v); }
    } else if (p && p.en === 'bocadillo') {
      guiado = { quien: ctx.quienDice(p.instruccion, v.primera_tienda), dicho: t(p.instruccion), boton: p.espera.accion === 'pulsar' ? p.boton : null, pulsar: p.espera.boton };
    } else if (p && p.en === 'rotulo') {
      cabecera = partirTecla(t(p.instruccion)).texto;
    } else if (!p) {
      todas = lineasLibres(v);
    }
    lineas = todas.slice(0, 3);
    const firma = [p?.id, cabecera, guiado, lineas.map((l) => [l.id, l.titulo, l.detalle, l.tecla]), v.panel?.id ?? null];
    const teniaElFoco = zSiguiente.el.contains(document.activeElement);
    const repintada = zSiguiente.poner(firma, () => {
      const piezas = [crear('h2', 'titulo', t('ui.mapa.siguiente'))];
      if (guiado) {
        piezas.push(bocadillo(guiado.quien, guiado.dicho));
        if (guiado.boton) {
          piezas.push(con(boton({ texto: t(guiado.boton), tecla: 'Intro', clase: 'principal ancho', id: guiado.pulsar, alPulsar: () => hacer({ tipo: 'pulsar', boton: guiado.pulsar }) }), { 'data-principal': !v.panel }));
        }
      }
      if (cabecera) piezas.push(crear('p', 'texto negrita', cabecera));
      lineas.forEach((l, i) => {
        const b = boton({ texto: l.titulo, detalle: l.detalle, tecla: l.tecla, clase: 'ancho izquierda', id: `siguiente-${l.tecla}`, alPulsar: l.accion, datos: { linea: l.id } });
        // Lo de Intro es la primera línea, salvo que empiece una tarea fuera del guion: una
        // tarea la empieza el niño queriendo (su número, un clic o el bocadillo), no un Intro.
        if (noEsDeIntro(l)) b.setAttribute('data-tarea-libre', '');
        else if (i === 0 && !v.panel && !guiado) b.setAttribute('data-principal', '');
        piezas.push(b);
      });
      if (!guiado && !cabecera && lineas.length === 0) piezas.push(crear('p', 'texto suave', t(v.franja ? 'ui.siguiente.espera' : 'ui.siguiente.nada')));
      return piezas;
    });
    // Si la línea que tenía el foco ha desaparecido, el foco no se pierde: va a la primera caja
    // del mapa (nunca a otra línea, que podría empezar una tarea con el Intro siguiente).
    if (repintada && teniaElFoco && !zSiguiente.el.contains(document.activeElement)) zMapa.el.querySelector('[data-caja]')?.focus();
  }

  // -------------------------------------------------------------------------------------------
  // El mapa de cajas
  // -------------------------------------------------------------------------------------------

  function abrirPanel(id) {
    hacer({ tipo: 'abrir-panel', obra: id });
    enfocarPanel();
  }

  function cerrarPanel() {
    const id = ctx.vista.panel?.id;
    hacer({ tipo: 'cerrar-panel' });
    if (id) zMapa.el.querySelector(`[data-caja="${id}"]`)?.focus();
  }

  function enfocarPanel() {
    (zPanel.el.querySelector('[data-principal]') ?? zPanel.el.querySelector('[data-boton="cerrar"]'))?.focus();
  }

  // Las tiendas entre las que hay que elegir en el paso «¿Qué abrimos primero?» (si no toca, ninguna).
  const tiendasAElegir = (v) => (v.paso && v.paso.espera.accion === 'comprar' && Array.isArray(v.paso.espera.una_de) && !v.panel ? v.paso.espera.una_de : []);

  function datosDeLaCaja(c) {
    const piezas = [];
    if (c.estado === 'dormido') piezas.push(chip(estados.dormido, 'raya'));
    else if (c.estado === 'con-llave') {
      piezas.push(chip(estados['con-llave']), crear('span', 'dato negrita', t('ui.mapa.precio', { n: c.precio })));
      if (c.faltan > 0) piezas.push(crear('span', 'dato', t(ctx.prototipo.mapa.falta, { n: c.faltan })));
    } else if (c.estado === 'en-obras') {
      const min = minutosQueQuedan(c.obra.restante_seg);
      piezas.push(chip(estados['en-obras'], 'acento'), crear('span', 'dato negrita', min <= 0 ? t('ui.mapa.queda_poco') : t('ui.mapa.quedan', { n: min })), barra(1 - c.obra.restante_seg / c.obra.total_seg));
    } else if (c.estado === 'por-inaugurar') piezas.push(chip(estados['por-inaugurar'], 'acento'));
    else piezas.push(chip(estados.abierto, 'lleno'));
    return piezas;
  }

  const firmaDeCaja = (c) => [c.id, c.estado, c.faltan ?? 0, c.obra ? [minutosQueQuedan(c.obra.restante_seg), Math.round(50 * (1 - c.obra.restante_seg / c.obra.total_seg))] : 0, c.es_la_primera ? 1 : 0];

  // El bocadillo de quien tiene algo que ofrecer. Se pulsa: así empieza el niño una tarea.
  function bocadilloDe(v, caja) {
    const p = v.puede;
    const guiada = p.tarea_guiada;
    const esConserjeria = caja.clase === 'conserjeria';
    let accion = null;
    let dicho = t('c1.comun.tendero.mano');
    let idLinea = null;
    if (esConserjeria) {
      if (guiada === 'primera-ronda') accion = tareaGuiada;
      else if (p.ronda) { accion = tareaDeRonda('bocadillo'); idLinea = 'ronda'; }
    } else if (caja.clase === 'lugar') {
      const caj = p.cajas_de_tienda.find((x) => x.lugar === caja.id);
      if (caj) { accion = () => hacer({ tipo: 'recoger-caja-de-tienda', lugar: caja.id }); dicho = t('ui.mapa.caja_lista', { n: caj.ladrillos }); idLinea = `caja-${caja.id}`; }
      else if (guiada && guiada !== 'primera-ronda' && caja.id === v.primera_tienda) accion = tareaGuiada;
      else if (p.turnos.some((x) => x.lugar === caja.id)) { accion = tareaDeTurno(caja.id, 'bocadillo'); idLinea = `turno-${caja.id}`; }
    }
    if (!accion) return null;
    const conMano = v.paso?.mano === true && v.paso.en === 'bocadillo' && guiada;
    const suLinea = todas.find((l) => l.id === idLinea || (guiada && l.id.startsWith('guion-')));
    const b = crear('button', `bocadillo pulsable sobre${conMano ? ' con-mano' : ''}`);
    b.type = 'button';
    b.setAttribute('data-bocadillo', caja.id);
    b.setAttribute('data-foco', `bocadillo-${caja.id}`);
    b.append(crear('span', 'quien', esConserjeria ? ctx.nombreDelTendero('conserjeria') : ctx.nombreDelTendero(caja.id)), crear('span', 'dicho', dicho));
    if (conMano) { b.append(crear('kbd', '', 'Intro')); b.setAttribute('data-principal', ''); } else if (suLinea) b.append(crear('kbd', '', suLinea.tecla));
    b.addEventListener('click', accion);
    // La mano que señala (una sola vez, en el primer bocadillo): sin dibujo, una etiqueta con su flecha.
    return conMano ? [b, crear('span', 'mano', t('ui.mapa.mano'))] : b;
  }

  function solar(v, caja) {
    const elegida = v.panel?.id === caja.id;
    const cara = crear('button', `solar ${caja.estado}${elegida ? ' elegida' : ''}`);
    cara.type = 'button';
    cara.setAttribute('data-caja', caja.id);
    cara.setAttribute('data-foco', `caja-${caja.id}`);
    cara.setAttribute('data-estado', caja.estado);
    cara.append(crear('span', 'nombre', caja.rotulo));
    if (caja.clase === 'conserjeria') {
      const rombos = crear('span', 'rombos');
      for (let i = 0; i < v.barra.farol_caben; i += 1) rombos.append(crear('span', `ico chispa${i < v.barra.farol ? '' : ' hueca'}`));
      cara.append(crear('span', 'farol', crear('span', 'dato negrita', t('ui.mapa.farol')), rombos, crear('span', 'dato', ctx.textoN('ui.mapa.farol_valor', 'ui.mapa.farol_valor_una', v.barra.farol))));
      // Antes de «Luz» la Conserjería no duerme: es la única con luz, como dice la portada.
      cara.append(caja.estado === 'abierto' ? chip(estados.abierto, 'lleno') : chip(t('ui.portada.con_luz'), 'raya'));
    } else {
      cara.append(crear('span', 'dato suave', caja.apodo ?? ''));
      cara.append(crear('span', 'datos', datosDeLaCaja(caja)));
      if (caja.es_la_primera && caja.estado === 'abierto') cara.append(crear('span', 'dato', t('ui.mapa.la_primera')));
      if (v.variante === 'sin-cuentas' && v.fase === 'rato-final' && caja.estado === 'abierto') cara.append(crear('span', 'dato suave', t('ui.mapa.despacha')));
      // Una tienda con llave y sin abrir que ya atiende: se dice dónde (si no, no se entiende
      // que tenga bocadillo y turno con el cartel «te faltan 50 ladrillos»).
      if (caja.estado === 'con-llave' && v.puede.turnos.some((x) => x.lugar === caja.id)) cara.append(crear('span', 'dato suave', t('ui.mapa.puesto', { quien: ctx.nombreDelTendero(caja.id) })));
      // «¿Qué abrimos primero?»: cada tienda que se puede elegir enseña su número (1 y 2).
      if (tiendasAElegir(v).includes(caja.id)) cara.append(crear('kbd', '', teclaDelLugar(caja.id)));
    }
    cara.addEventListener('click', () => abrirPanel(caja.id));
    return crear('div', `hueco-solar ${caja.clase}`, cara, bocadilloDe(v, caja));
  }

  function elCole(v, cole) {
    const nombres = ctx.textos.listas?.nombres_de_colegio ?? [];
    const nombre = v.colegio !== null && nombres[v.colegio] ? nombres[v.colegio] : cole.rotulo;
    const arreglos = crear('div', cole.arreglos.length > 8 ? 'arreglos con-nueve' : 'arreglos');
    for (const a of cole.arreglos) {
      const b = crear('button', `solar arreglo ${a.estado}${v.panel?.id === a.id ? ' elegida' : ''}`);
      b.type = 'button';
      b.setAttribute('data-caja', a.id);
      b.setAttribute('data-foco', `caja-${a.id}`);
      b.setAttribute('data-estado', a.estado);
      b.append(crear('span', 'nombre', a.rotulo), crear('span', 'datos', datosDeLaCaja(a)));
      b.addEventListener('click', () => abrirPanel(a.id));
      arreglos.append(b);
    }
    return crear('div', `hueco-solar cole solar-fijo ${cole.estado}`,
      crear('div', 'fila entre', crear('span', 'nombre', nombre), chip(estados[cole.estado], cole.estado === 'abierto' ? 'lleno' : 'raya')),
      arreglos);
  }

  function elegirDeLista(v) {
    const lista = v.puede.elegir;
    const rotulo = crear('p', 'titulo', partirTecla(t(v.paso.instruccion)).texto);
    const zona = crear('div', `elegir elegir-${lista}`);
    if (lista === 'figuritas') {
      const cuantas = ctx.prototipo.parte_a.listas.figuritas.cuantas;
      for (let n = 1; n <= cuantas; n += 1) {
        zona.append(boton({ texto: String(n), tecla: String(n), clase: 'figurita', id: `figurita-${n}`, datos: { elegir: n }, alPulsar: () => hacer({ tipo: 'elegir', lista, valor: n }) }));
      }
    } else {
      const nombres = ctx.textos.listas?.[ctx.prototipo.parte_a.listas[lista].lista] ?? [];
      nombres.forEach((nombre, i) => {
        zona.append(boton({ texto: nombre, tecla: LETRAS[i], clase: 'izquierda', id: `colegio-${i}`, datos: { elegir: i }, alPulsar: () => hacer({ tipo: 'elegir', lista, valor: i }) }));
      });
    }
    return crear('div', 'caja blanca fuerte pila elegir-hoja', rotulo, zona);
  }

  function pintarMapa(v) {
    const eligiendo = v.puede.elegir;
    const cole = v.cajas.find((c) => c.clase === 'cole');
    const firma = eligiendo
      ? ['elegir', eligiendo]
      : [v.cajas.map((c) => (c.clase === 'cole' ? [c.estado, c.colegio, c.arreglos.map(firmaDeCaja)] : c.clase === 'conserjeria' ? [c.estado, v.barra.farol] : firmaDeCaja(c))),
        v.puede.turnos.map((x) => x.lugar), v.puede.ronda, v.puede.cajas_de_tienda, v.puede.tarea_guiada, v.paso?.id, v.panel?.id ?? null,
        v.variante, ctx.ui.dichos, todas.map((l) => [l.id, l.tecla])];
    zMapa.el.classList.toggle('eligiendo', Boolean(eligiendo));
    const pintado = zMapa.poner(firma, () => {
      if (eligiendo) return [elegirDeLista(v)];
      const deClase = (clase) => v.cajas.filter((c) => c.clase === clase);
      const dichos = ctx.ui.dichos.map((d) => bocadillo(d.quien, d.texto));
      return [
        crear('div', 'fila-de-solares arriba', deClase('conserjeria').map((c) => solar(v, c)), elCole(v, cole)),
        crear('div', 'calle', crear('span', 'rotulo', t('ui.mapa.dicen')), crear('div', 'dichos', dichos)),
        crear('div', 'fila-de-solares abajo', deClase('lugar').map((c) => solar(v, c))),
      ];
    });
    if (pintado && eligiendo) zMapa.el.querySelector('button')?.focus();
  }

  // -------------------------------------------------------------------------------------------
  // El panel de la caja pulsada
  // -------------------------------------------------------------------------------------------

  // «conRonda: false» en el panel de un lugar que además ofrece «Echar una mano»: con los cuatro
  // botones (la cuenta de gestión, la ronda, el farol y la mano) el panel no cabía a 1024 × 600 y
  // «Echar una mano» se quedaba fuera. La ronda sigue en el panel de la Conserjería y en la lista.
  function botonesDeObra(v, id, { conRonda = true } = {}) {
    const piezas = [];
    const gestion = v.puede.gestion.find((g) => g.obra === id);
    const farol = v.puede.farol.find((f) => f.obra === id);
    if (gestion) {
      const accion = (ev, con = conQue(ev)) => hacer({ tipo: 'empezar-tarea', clase: 'gestion', obra: id, con });
      teclasDelPanel.c = conTeclado(accion);
      piezas.push(boton({ texto: t(gestion.boton), detalle: t('ui.panel.gestion_detalle'), tecla: 'C', clase: 'ancho izquierda', id: 'gestion', alPulsar: accion }));
    }
    if (v.puede.ronda && conRonda) {
      const accion = tareaDeRonda('panel');
      teclasDelPanel.r = conTeclado(accion);
      piezas.push(boton({ texto: t('c1.min5.boton.ronda'), detalle: t('ui.panel.ronda_detalle', { n: ctx.hilo.datos.ronda_de_obra.cuentas }), tecla: 'R', clase: 'ancho izquierda', id: 'ronda', alPulsar: accion }));
    }
    if (farol) {
      const accion = () => hacer({ tipo: 'usar-farol', obra: id });
      teclasDelPanel.f = accion;
      piezas.push(boton({ texto: t('ui.panel.farol'), detalle: ctx.textoN('ui.panel.farol_detalle', 'ui.panel.farol_detalle_una', farol.chispas), tecla: 'F', clase: 'ancho izquierda', id: 'farol', alPulsar: accion }));
    }
    return piezas;
  }

  function cuerpoDelPanel(v, id) {
    const piezas = [];
    const principal = (b) => con(b, { 'data-principal': true });
    if (id === 'conserjeria') {
      piezas.push(bocadillo(ctx.nombreDelTendero('conserjeria'), t(v.franja ? 'ui.panel.reme' : 'ui.panel.sin_obra')));
      piezas.push(crear('p', 'texto', `${t('ui.mapa.farol')}: ${ctx.textoN('ui.mapa.farol_valor', 'ui.mapa.farol_valor_una', v.barra.farol)}`));
      if (v.puede.tarea_guiada === 'primera-ronda') {
        piezas.push(principal(boton({ texto: t('c1.min5.boton.ronda'), tecla: 'Intro', clase: 'principal ancho', id: 'ronda', alPulsar: tareaGuiada })));
      } else if (v.franja) {
        piezas.push(...botonesDeObra(v, v.franja.id).filter((b) => b.getAttribute('data-boton') !== 'gestion'));
      }
      return piezas;
    }
    const lugar = v.cajas.find((c) => c.id === id);
    const caja = lugar ?? v.cajas.find((c) => c.clase === 'cole').arreglos.find((a) => a.id === id);
    if (!caja) return [crear('p', 'texto', t('ui.panel.dormido'))];
    const esLugar = Boolean(lugar);
    const turno = v.puede.turnos.find((x) => x.lugar === id);
    const cajaLista = v.puede.cajas_de_tienda.find((x) => x.lugar === id);
    const guiadaAqui = v.puede.tarea_guiada && v.puede.tarea_guiada !== 'primera-ronda' && id === v.primera_tienda;
    const echarUnaMano = (comoPrincipal) => {
      const accion = guiadaAqui ? tareaGuiada : tareaDeTurno(id, 'panel');
      const b = boton({ texto: t('ui.panel.mano'), detalle: turno ? t('ui.panel.mano_detalle', { n: turno.clientes }) : null, tecla: comoPrincipal ? 'Intro' : 'M', clase: `${comoPrincipal ? 'principal ' : ''}ancho`, id: 'mano', alPulsar: accion });
      if (!comoPrincipal) teclasDelPanel.m = conTeclado(accion);
      return comoPrincipal ? principal(b) : b;
    };

    if (caja.estado === 'dormido') {
      piezas.push(crear('p', 'texto', chip(estados.dormido, 'raya'), ' ', t('ui.panel.dormido')));
    } else if (caja.estado === 'con-llave') {
      const sePuede = v.puede.comprar.some((o) => o.id === id);
      const esperada = v.paso && v.paso.espera.accion === 'comprar' && v.paso.boton ? v.paso.boton : (esLugar ? 'c1.min5.boton.abrir' : 'c1.min5.boton.construir');
      const b = boton({
        texto: t(esperada), detalle: t('ui.panel.construir_detalle', { n: caja.precio, m: caja.minutos }), tecla: 'Intro', clase: 'principal ancho', id: 'comprar', apagado: !sePuede,
        // Tras comprar, el foco vuelve a la caja; en el primer día va a lo que diga el guion.
        alPulsar: () => { const r = hacer({ tipo: 'comprar', obra: id }); if (r.ok && !ctx.vista.paso) zMapa.el.querySelector(`[data-caja="${id}"]`)?.focus(); },
      });
      piezas.push(crear('p', 'texto', chip(estados['con-llave'])));
      piezas.push(principal(b));
      if (!sePuede) {
        // Un botón que no se puede usar dice por qué: nunca hay una regla callada.
        const motivos = [];
        if (caja.faltan > 0) motivos.push(t(ctx.prototipo.mapa.falta, { n: caja.faltan }));
        if (v.franja) motivos.push(t('ui.panel.ocupada', { lugar: ctx.conArticulo(v.franja.id) }));
        // «¿Qué abrimos primero?» y se ha pulsado otra cosa (la cancela): se dice qué toca.
        const unaDe = v.paso && v.paso.espera.accion === 'comprar' ? v.paso.espera.una_de : null;
        if (motivos.length === 0 && Array.isArray(unaDe) && !unaDe.includes(id)) motivos.push(t('ui.panel.primero_tienda'));
        if (motivos.length === 0) motivos.push(t('ui.panel.no_toca'));
        piezas.push(con(crear('div', 'porque', motivos.map((m) => crear('p', 'texto negrita', m))), { 'data-porque': true }));
      }
      if (turno || guiadaAqui) piezas.push(crear('p', 'texto suave', t('ui.panel.puesto', { quien: ctx.nombreDelTendero(id) })), echarUnaMano(false));
    } else if (caja.estado === 'en-obras' && guiadaAqui) {
      // El primer día, con la tienda en obras, lo que toca es echarle una mano al tendero.
      piezas.push(crear('p', 'texto', chip(estados['en-obras'], 'acento')), echarUnaMano(true));
    } else if (caja.estado === 'en-obras') {
      const min = minutosQueQuedan(caja.obra.restante_seg);
      piezas.push(crear('p', 'texto', chip(estados['en-obras'], 'acento'), ' ', min <= 0 ? t('ui.mapa.queda_poco') : t('ui.mapa.quedan', { n: min })));
      piezas.push(barra(1 - caja.obra.restante_seg / caja.obra.total_seg));
      piezas.push(...botonesDeObra(v, id, { conRonda: !(turno || guiadaAqui) }));
      if (turno || guiadaAqui) piezas.push(echarUnaMano(false));
    } else if (caja.estado === 'por-inaugurar') {
      piezas.push(crear('p', 'texto', chip(estados['por-inaugurar'], 'acento')));
    } else {
      piezas.push(crear('p', 'texto', chip(estados.abierto, 'lleno'), caja.es_la_primera ? ` ${t('ui.mapa.la_primera')}` : ''));
      if (cajaLista) {
        piezas.push(principal(boton({ texto: t('p0.final.boton.recoger'), detalle: t('ui.panel.recoger_detalle', { n: cajaLista.ladrillos }), tecla: 'Intro', clase: 'principal ancho', id: 'recoger', alPulsar: () => hacer({ tipo: 'recoger-caja-de-tienda', lugar: id }) })));
      } else if (turno || guiadaAqui) piezas.push(echarUnaMano(true));
      else if (esLugar && v.variante === 'sin-cuentas' && v.fase === 'rato-final') piezas.push(crear('p', 'texto', t('ui.mapa.despacha')));
      else if (!esLugar) piezas.push(crear('p', 'texto', t('ui.panel.abierto_arreglo')));
    }
    return piezas;
  }

  function pintarPanel(v) {
    const id = v.panel?.id ?? null;
    zPanel.el.classList.toggle('cerrado', id === null);
    if (id === null) {
      teclasDelPanel = {};
      zPanel.poner(['cerrado'], () => [crear('p', 'texto suave', t('ui.mapa.flechas'))]);
      return;
    }
    const cole = v.cajas.find((c) => c.clase === 'cole');
    const caja = v.cajas.find((c) => c.id === id) ?? cole.arreglos.find((a) => a.id === id);
    const firma = [id, caja ? firmaDeCaja(caja) : null, v.barra.ladrillos, v.barra.farol, v.puede.comprar.map((o) => o.id), v.puede.turnos, v.puede.ronda, v.puede.gestion, v.puede.farol, v.puede.cajas_de_tienda, v.puede.tarea_guiada, v.franja?.id ?? null, v.paso?.id];
    zPanel.poner(firma, () => {
      teclasDelPanel = {};
      const rotulo = id === 'conserjeria' ? ctx.cajaDe(id).rotulo : (caja?.rotulo ?? id);
      return [
        crear('div', 'fila entre panel-cabecera', crear('h2', 'titulo', rotulo), boton({ texto: t('ui.panel.cerrar'), tecla: 'Esc', id: 'cerrar', clase: 'estrecho', alPulsar: cerrarPanel })),
        ...cuerpoDelPanel(v, id),
      ];
    });
  }

  // -------------------------------------------------------------------------------------------

  let pasoVisto;

  function ponerElFoco() {
    // El foco va a lo de Intro si lo hay; si no, a la primera línea que no empiece una tarea por
    // su cuenta y, si tampoco, a la primera caja del mapa. Nunca a una línea que empiece una
    // tarea libre: en el rato sin consigna, un Intro de inercia no puede empezar un turno.
    // En «¿Qué abrimos primero?» va a la primera tienda que se puede elegir (si se quedara en la
    // Conserjería, con solo el teclado Intro abría y cerraba su panel sin fin).
    const aElegir = ctx.vista ? tiendasAElegir(ctx.vista) : [];
    const primero = zMapa.el.classList.contains('eligiendo') ? zMapa.el.querySelector('button')
      : (raiz.querySelector('[data-principal]') ?? (aElegir.length ? zMapa.el.querySelector(`[data-caja="${aElegir[0]}"]`) : null)
        ?? zSiguiente.el.querySelector('button:not([data-tarea-libre])') ?? zMapa.el.querySelector('[data-caja]'));
    primero?.focus();
  }

  function actualizar(v) {
    if (!v.puede.timbre) preguntaTimbre = false;
    pintarBarra(v);
    pintarSiguiente(v); // antes que el mapa: los bocadillos enseñan el número de su línea
    pintarMapa(v);
    pintarPanel(v);
    pintarDialogo();
    // Cuando el guion pasa a otra cosa, el foco va a lo que toca: Intro hace lo siguiente.
    const paso = v.paso?.id ?? null;
    if (pasoVisto !== undefined && paso !== pasoVisto && !v.panel) ponerElFoco();
    pasoVisto = paso;
  }

  function principal() {
    const b = zPanel.el.querySelector('[data-principal]') ?? raiz.querySelector('[data-principal]');
    if (b && b.getAttribute('aria-disabled') !== 'true') { b.click(); return true; }
    return false;
  }

  return {
    actualizar,
    foco: ponerElFoco,
    tecla(ev) {
      const v = ctx.vista;
      const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
      if (preguntaTimbre) {
        if (k === 'Escape') preguntarPorElTimbre(false);
        return k === 'Escape';
      }
      if (v.puede.elegir) {
        const zona = zMapa.el;
        if (v.puede.elegir === 'figuritas' && /^[1-9]$/.test(k)) { zona.querySelector(`[data-elegir="${k}"]`)?.click(); return true; }
        if (v.puede.elegir !== 'figuritas' && /^[a-z]$/.test(k)) { zona.querySelector(`[data-elegir="${LETRAS.indexOf(k.toUpperCase())}"]`)?.click(); return true; }
        return moverConFlecha(zona, 'button', k);
      }
      if (k === 'Escape' && v.panel) { cerrarPanel(); return true; }
      if (v.panel && teclasDelPanel[k]) { teclasDelPanel[k](); return true; }
      if (/^[1-9]$/.test(k)) {
        // La tecla de un lugar empieza su tarea por la vía «tecla» (ni bocadillo ni lista).
        const linea = todas.find((l) => l.tecla === k);
        if (linea) { (linea.accionDeTecla ?? linea.accion)(); return true; }
        // «¿Qué abrimos primero?»: 1 y 2 abren el panel de su tienda.
        const tienda = tiendasAElegir(v).find((id) => teclaDelLugar(id) === k);
        if (tienda) { abrirPanel(tienda); return true; }
        return false;
      }
      // «Tocar el timbre ya» tiene su tecla (con teclado estaba a quince tabulaciones).
      if (k === 't' && v.puede.timbre && !v.panel) { preguntarPorElTimbre(true); return true; }
      if (k === 'Enter') return principal();
      return moverConFlecha(zMapa.el, '[data-caja]', k);
    },
  };
}
