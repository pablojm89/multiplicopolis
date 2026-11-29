// Matemópolis · prototipo de cajas · la pantalla de una tarea: turno, ronda de obra y cuenta
// de gestión (maquetas 03 y 06; sección 07, apartado 7).
//
// Lo que se respeta mientras hay una cuenta delante: la franja de la obra está QUIETA, la
// campana no se ve, no hay ladrillos ni chispas ni reloj, y nada dice «mal» ni se pone rojo.
// El efecto llega después de confirmar: la franja salta y sale el cliente siguiente.
// Si falla, el error se ve en el dibujo y la cuenta se vuelve un problema más pequeño.
//
// La pantalla no corrige ni paga: monta la forma de responder que diga la cuenta, le pasa al
// hilo la respuesta confirmada y pinta lo que el hilo conteste.

import { dibujarBandejas, UNIDADES_POR_REM } from '../../actividades/visuales/bandejas.js';
import { crear, con, boton, bocadillo, chip, barra, hueco, minutosQueQuedan, zonaViva } from './piezas.js';
import { NOMBRE_DE, FRASE_DEL_TURNO, PISTA_DE } from './textos.js';

const QUIEN_PIDE = { cliente: 'ui.tarea.un_cliente', cole: 'ui.tarea.el_cole', maestra: 'ui.tarea.la_seno' };

export function pantallaDeLaTarea(raiz, ctx) {
  const t = ctx.texto;
  const zFranja = zonaViva('header', 'franja');
  const zQuien = zonaViva('div', 'caja t-quien');
  const zPapel = zonaViva('div', 'papel');
  const zBocadillo = zonaViva('div', 'fila t-bocadillo');
  const zAntes = zonaViva('div', 't-de-antes caja');
  const zDibujo = zonaViva('div', 't-dibujo caja blanca');
  const zAviso = zonaViva('div', 't-aviso');
  // La forma de responder mide el sitio que se le da: por eso va en un hueco sin relleno,
  // dentro de su caja.
  const sitio = crear('div', 't-sitio');
  const cajaDeLaForma = crear('div', 't-forma caja blanca', sitio);
  const zEjemplo = zonaViva('div', 't-ejemplo caja blanca fuerte');
  const centro = crear('div', 't-centro', zDibujo.el, zAviso.el, cajaDeLaForma, zEjemplo.el);
  const zAyudas = zonaViva('aside', 'ayudas');
  const zDialogo = zonaViva('div', 'dialogo-zona');
  raiz.append(zFranja.el, crear('section', 'trabajo', crear('div', 'pila t-izquierda', zQuien.el, zPapel.el, zBocadillo.el, zAntes.el), centro), zAyudas.el, zDialogo.el);
  zEjemplo.el.hidden = true;
  zDialogo.el.hidden = true;
  zAntes.el.hidden = true;

  let forma = null;
  let montada = null;
  let gestoDado = false;
  let salto = null; // el último salto de la franja: { id, de_seg, a_seg }
  let terminada = null; // la obra que ha terminado durante esta tarea, ya dicha en la franja
  // La obra que termina sola mientras el niño piensa NO mueve la franja: se guarda aquí y se
  // pinta con el salto de la franja, al confirmar la respuesta (como las chispas).
  let terminadaSinDecir = null;
  let relojDeLaCalma = null;
  let farolEncendido = false;
  let calma = false;
  let ejemplo = null;
  let apoyo = null;
  let preguntaTimbre = false;
  let timbrePedido = false;
  // Si «Tocar el timbre ya» se ve en la franja. Se decide al poner cada cuenta y no cambia hasta
  // la siguiente: con una cuenta delante nada se mueve (ni aparece el botón con el aviso de los
  // dos últimos minutos, ni desaparece cuando suena el timbre: eso delataba la campana).
  let timbreALaVista = false;

  const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const enUnidades = (px) => Math.floor((px / rem()) * UNIDADES_POR_REM);

  // Con el ejemplo o la pregunta del timbre delante, la forma no hace caso a las teclas. Solo se
  // la toca cuando eso cambia: repintarla cada segundo se comería los clics a medio dar.
  let quieta = false;
  function quietaLaForma() {
    const debe = Boolean(ejemplo) || preguntaTimbre;
    if (forma && debe !== quieta) forma.bloquear(debe);
    quieta = debe;
  }

  // -------------------------------------------------------------------------------------------
  // La franja: la obra en curso, quieta, y en qué cliente va
  // -------------------------------------------------------------------------------------------

  function pintarFranja(v) {
    const tr = v.tarea;
    const fr = tr.franja;
    // El botón del timbre lo decide el hilo («puede.timbre»), mirado al poner la cuenta.
    const conTimbre = timbreALaVista;
    zFranja.poner([fr, salto, terminada, farolEncendido, tr.numero, tr.de, tr.resultados, tr.etapa, tr.clase, conTimbre, timbrePedido, tr.da_chispas], () => {
      const obra = crear('div', 'obra');
      const acabada = terminada ?? (salto && salto.a_seg <= 0 ? salto.id : null);
      if (acabada && (!fr || fr.id === acabada)) {
        obra.append(crear('span', 'titulo', t('ui.franja.terminada', { lugar: ctx.mayuscula(ctx.conArticulo(acabada)) })), barra(1));
      } else if (fr) {
        const caja = v.cajas.find((c) => c.id === fr.id) ?? v.cajas.find((c) => c.clase === 'cole').arreglos.find((a) => a.id === fr.id);
        const total = caja?.obra?.total_seg ?? v.franja?.total_seg ?? fr.restante_seg;
        const min = minutosQueQuedan(fr.restante_seg);
        const ganado = salto && salto.id === fr.id ? Math.max(0, salto.de_seg - salto.a_seg) : 0;
        const linea = crear('span', 'titulo quedan', min <= 0 ? t('ui.franja.queda_poco') : t('ui.franja.quedan', { n: min }));
        if (ganado > 0) {
          const minutos = Math.round(ganado / 60);
          linea.append(' ', chip(minutos >= 2 ? t('ui.franja.menos', { n: minutos }) : minutos === 1 ? t('ui.franja.menos_uno') : t('ui.franja.menos_poco'), 'acento'));
        }
        obra.append(crear('span', 'titulo', t('ui.franja.obra', { lugar: ctx.conArticulo(fr.id) })), linea, barra(1 - fr.restante_seg / total, { ganado: ganado / total }));
      } else if (!tr.da_chispas) {
        // Una tarea que no da chispas (los tres primeros clientes) no promete luces del farol.
        obra.append(crear('span', 'titulo', t('ui.franja.mision')));
      } else {
        obra.append(crear('span', 'titulo', t('ui.franja.sin_obra'), farolEncendido ? ' ' : null, farolEncendido ? chip(t('ui.franja.farol'), 'acento') : null));
      }

      const lugar = tr.clase === 'turno' ? ctx.cajaDe(tr.lugar)?.rotulo ?? '' : '';
      let rotulo;
      if (tr.etapa === 'revancha') rotulo = t('ui.tarea.revancha');
      else if (tr.clase === 'ronda') rotulo = t('ui.tarea.ronda', { n: tr.numero, m: tr.de });
      else if (tr.clase === 'gestion') rotulo = t('ui.tarea.gestion');
      else rotulo = tr.de ? t('ui.tarea.cliente', { lugar, n: Math.min(tr.numero, tr.de), m: tr.de }) : t('ui.tarea.cliente_suelto', { lugar, n: tr.numero });
      const cola = con(crear('div', 'cola'), { role: 'img', 'aria-label': rotulo });
      const cuantos = tr.de ?? tr.numero;
      for (let i = 1; i <= cuantos; i += 1) {
        const hecho = tr.resultados[i - 1];
        const ahora = i === tr.numero && tr.etapa !== 'revancha';
        cola.append(crear('span', `punto${hecho === 'primera' ? ' hecho' : hecho ? ' corregido' : ''}${ahora ? ' ahora' : ''}`, String(i)));
      }
      if (tr.etapa === 'revancha') cola.append(crear('span', 'punto ahora', 'R'));

      let timbre = null;
      if (timbrePedido) timbre = crear('p', 'texto suave t-timbre', t('ui.timbre.pedido'));
      else if (conTimbre) timbre = boton({ texto: t('c1.comun.boton.timbre_ya'), id: 'timbre', clase: 'estrecho', alPulsar: () => preguntarPorElTimbre(true) });
      return [obra, crear('div', 'pila turno', crear('span', 'rotulo', rotulo), cola), timbre];
    });
  }

  function preguntarPorElTimbre(siONo) {
    // Si entre tanto el timbre ya ha sonado (el botón sigue pintado hasta la cuenta siguiente), no se pregunta.
    preguntaTimbre = siONo && ctx.vista.puede.timbre;
    pintarDialogo();
    quietaLaForma();
    if (siONo) zDialogo.el.querySelector('[data-boton="timbre-no"]')?.focus();
    else forma?.darFoco();
  }

  function pintarDialogo() {
    zDialogo.el.hidden = !preguntaTimbre;
    zDialogo.poner([preguntaTimbre], () => (preguntaTimbre ? crear('div', 'dialogo caja blanca fuerte pila centrado',
      crear('p', 'titulo', t('ui.timbre.pregunta')),
      crear('div', 'fila centro',
        boton({ texto: t('ui.timbre.si'), id: 'timbre-si', alPulsar: () => { timbrePedido = true; preguntarPorElTimbre(false); ctx.hacer({ tipo: 'tocar-timbre' }); } }),
        boton({ texto: t('ui.timbre.no'), id: 'timbre-no', tecla: 'Esc', clase: 'principal', alPulsar: () => preguntarPorElTimbre(false) }))) : []));
  }

  // -------------------------------------------------------------------------------------------
  // La izquierda: quién pide, qué pide y lo que dice quien atiende
  // -------------------------------------------------------------------------------------------

  // La ronda de obra enseña la cuenta desnuda, sin frase alrededor: no finge ser otra cosa.
  const esDesnuda = (tr) => tr.clase === 'ronda' && (tr.base.texto.situacion ?? []).length === 0;

  function quienAtiende(tr) {
    if (tr.clase !== 'turno') return 'reme';
    return ctx.cajaDe(tr.lugar)?.quien ?? null;
  }

  function pintarIzquierda(v) {
    const tr = v.tarea;
    const escrita = tr.etapa === 'pequeno' ? tr.base : tr.cuenta;
    const tendero = quienAtiende(tr);
    const nombreTendero = tendero ? NOMBRE_DE[tendero] : t('ui.mapa.quien_atiende');
    const pide = escrita.quien && QUIEN_PIDE[escrita.quien] ? t(QUIEN_PIDE[escrita.quien]) : (NOMBRE_DE[escrita.quien] || nombreTendero);

    zQuien.poner([pide], () => [crear('span', 'rotulo', t('ui.tarea.pide')), hueco(pide, 'mostrador')]);

    // La cuenta desnuda de la ronda va en el centro, encima de la casilla (maqueta 06). Solo se
    // queda a la izquierda mientras se responde su problema más pequeño.
    const enElCentro = esDesnuda(tr) && tr.etapa !== 'pequeno';
    zPapel.el.hidden = enElCentro;
    zPapel.poner([escrita.id, tr.etapa === 'pequeno', enElCentro], () => (enElCentro ? [] : [
      ...(escrita.texto.situacion ?? []).map((frase) => crear('p', 'enunciado', frase)),
      crear('p', `pregunta${esDesnuda(tr) ? ' cuenta-desnuda' : ''}`, escrita.texto.pregunta),
    ]));

    let dicho = null;
    // La pista del tendero habla del dibujo («Cuéntalos por filas»): solo vale si hay dibujo. Y
    // «Vamos por partes. Empieza por esto» solo si de verdad hay un problema pequeño delante.
    const pistaDelDibujo = tr.base.dibujo && PISTA_DE[tendero] ? t(PISTA_DE[tendero]) : null;
    if (tr.etapa === 'pequeno') dicho = tr.pista ?? pistaDelDibujo ?? t('ui.tarea.ayuda_dada');
    else if (tr.etapa === 'otra-vez') dicho = tr.pista ?? pistaDelDibujo ?? t('ui.tarea.otra_pista');
    else if (tr.etapa === 'gemelo') dicho = t('ui.tarea.apoyo');
    else if (tr.etapa === 'revancha') dicho = t('c1.comun.tendero.revancha');
    else if (FRASE_DEL_TURNO[tendero] && tr.numero === 1) dicho = t(FRASE_DEL_TURNO[tendero]);
    // «Léelo con calma» sale aquí, y no junto a la casilla, para que al aparecer no mueva nada.
    zBocadillo.poner([nombreTendero, dicho, calma], () => (calma
      ? [con(bocadillo('', t('c1.comun.rotulo.calma'), 'crece calma'), { 'data-calma': true })]
      : dicho ? [bocadillo(nombreTendero, dicho, 'crece')] : []));

    // La cuenta de antes, resuelta y entera («50 − 10 = 40»): a la izquierda y con su rótulo,
    // lejos de la casilla de la cuenta nueva, para que nadie lea «40 + 40 son 40».
    const resuelta = tr.etapa === 'gemelo' ? tr.apoyo : apoyo;
    const escrita2 = resuelta ? cuentaResuelta(resuelta) : null;
    zAntes.el.hidden = !escrita2;
    zAntes.poner([escrita2], () => (escrita2 ? [crear('span', 'rotulo', t('ui.tarea.asi_sale')), con(crear('p', 'titulo', escrita2), { 'data-resuelta': true })] : []));
  }

  // Una cuenta resuelta, entera: la cuenta desnuda con su resultado, o su comprobación.
  function cuentaResuelta(ap) {
    const valores = Object.values(ap.solucion ?? {}).join(' y ');
    const de = ap.de;
    if (de && (de.situacion ?? []).length === 0 && de.pregunta) {
      if (de.pregunta.includes('☐')) return de.pregunta.replace('☐', valores);
      // Una cuenta escrita como frase («2 cajas de 10 lápices: ¿cuántos lápices?») se contesta
      // con una frase («Son 20.»), no pegándole «= 20» a la pregunta.
      if (/\?\s*$/.test(de.pregunta)) return `${de.pregunta} ${t('ui.tarea.son', { n: valores })}`;
      return `${de.pregunta} = ${valores}`;
    }
    return ap.comprobacion ?? valores;
  }

  // -------------------------------------------------------------------------------------------
  // El centro: el dibujo, el aviso y la forma de responder
  // -------------------------------------------------------------------------------------------

  // «4 filas y 20 molletes»: cada número con lo que es (lo escribe la forma de responder).
  function textoDeRespuesta(cuenta, respuesta) {
    return ctx.hilo.formas['teclear-numero'].textoDeRespuesta(cuenta.responder.casillas ?? [], respuesta);
  }

  function avisoDe(tr) {
    const piezas = [];
    const esMarcar = tr.base.responder.forma === 'marcar-dibujo';
    if (esDesnuda(tr) && tr.etapa !== 'pequeno') piezas.push(crear('p', 'cuenta-desnuda', tr.cuenta.texto.pregunta));
    if (tr.etapa === 'pequeno') {
      piezas.push(crear('span', 'rotulo', t('ui.tarea.pequeno')));
      piezas.push(crear('p', 'enunciado negrita', tr.cuenta.texto.pregunta));
    } else if (tr.etapa === 'otra-vez') {
      // «La cuenta de antes» solo si ha habido algo en medio; si no, es probar otra vez.
      piezas.push(crear('span', 'rotulo', t(tr.base.masPequeno ? 'ui.tarea.otra_vez' : 'ui.tarea.prueba_otra')));
    } else if (tr.etapa === 'gemelo') piezas.push(crear('span', 'rotulo', t('ui.tarea.gemelo')));
    const antes = textoDeRespuesta(tr.base, tr.anterior);
    if (antes && (tr.etapa === 'pequeno' || (tr.etapa === 'otra-vez' && !esMarcar))) {
      piezas.push(crear('p', 'texto antes', t('ui.tarea.antes'), ' ', crear('span', 'casilla-antes', antes)));
    }
    return piezas;
  }

  // El dibujo de arriba. Lo pinta la pantalla cuando la cuenta se teclea (la forma de «marcar en
  // un dibujo» trae el suyo) y siempre que hay que enseñar un error.
  function dibujoDe(tr) {
    const base = tr.base;
    const esError = tr.etapa === 'pequeno' || tr.etapa === 'otra-vez';
    const formaDeMarcar = ctx.hilo.formas['marcar-dibujo'];
    if (tr.etapa === 'pequeno' && base.dibujo && base.responder.forma === 'marcar-dibujo') {
      const { dibujo, marcada } = formaDeMarcar.partesDe(base);
      const puestas = marcada && tr.anterior && Number.isInteger(tr.anterior[marcada.id]) ? Math.min(tr.anterior[marcada.id], dibujo.ofrecidas) : null;
      // El dibujo enseña lo que cuenta el problema pequeño («muestra»): texto y dibujo hablan de
      // lo mismo, y la respuesta es la que se lee en él. Solo dice «así queda lo que has puesto»
      // cuando de verdad es lo que el niño puso.
      const muestra = Number.isInteger(tr.cuenta.muestra?.llenas) ? Math.min(tr.cuenta.muestra.llenas, dibujo.ofrecidas) : null;
      const llenas = muestra ?? puestas ?? 0;
      return { datos: dibujo, estado: { llenas, destapado: true }, rotulo: puestas !== null && puestas === llenas ? 'ui.tarea.asi_queda' : 'ui.tarea.mira', suma: null };
    }
    // El problema pequeño puede traer su propio dibujo (las tablas, cuando le dan la vuelta a la
    // cuenta: «9 bandejas de 10» en vez de «10 bandejas de 9»); si no, se enseña el de la cuenta.
    const cuenta = tr.etapa === 'pequeno' ? (tr.cuenta.dibujo ? tr.cuenta : base) : tr.cuenta;
    if (!cuenta.dibujo || cuenta.responder.forma === 'marcar-dibujo') return null;
    return { datos: cuenta.dibujo, estado: esError ? { destapado: true, numeradas: true } : {}, rotulo: esError ? 'ui.tarea.mira' : null, suma: cuenta.texto.suma ?? null };
  }

  function pintarDibujo(tr) {
    const d = dibujoDe(tr);
    zDibujo.el.hidden = !d;
    if (!d) { zDibujo.poner(['nada'], () => []); return; }
    // El sitio que queda entre la franja y la forma, en unidades del dibujo.
    const alto = centro.getBoundingClientRect().height - cajaDeLaForma.getBoundingClientRect().height - zAviso.el.getBoundingClientRect().height;
    const ancho = centro.getBoundingClientRect().width;
    const margen = 3.6 * UNIDADES_POR_REM; // el relleno y el borde de la caja, y los dos huecos de alrededor
    const extra = (d.rotulo ? 1.6 : 0) * UNIDADES_POR_REM + (d.suma ? 2.2 : 0) * UNIDADES_POR_REM;
    const tam = { anchoMax: Math.max(200, enUnidades(ancho) - margen), altoMax: Math.max(90, enUnidades(alto) - margen - extra) };
    zDibujo.poner([tr.numero, tr.etapa, tr.cuenta.id, tam], () => {
      const lienzo = crear('div', 't-lienzo');
      try {
        lienzo.innerHTML = dibujarBandejas(d.datos, d.estado, tam);
      } catch (fallo) {
        console.warn(fallo);
      }
      return [
        d.rotulo ? crear('span', 'rotulo', t(d.rotulo)) : null,
        lienzo,
        // La suma repetida que trae la cuenta (filas por columnas, escalón 2), tal cual, debajo del dibujo.
        d.suma ? con(crear('p', 'titulo t-suma', d.suma), { 'data-suma': true }) : null,
      ];
    });
  }

  function montarCuenta(tr) {
    if (forma) forma.quitar();
    forma = null;
    gestoDado = false;
    sitio.replaceChildren();
    const cuenta = tr.cuenta;
    const modulo = ctx.hilo.formas[cuenta.responder.forma];
    const esMarcar = cuenta.responder.forma === 'marcar-dibujo';
    cajaDeLaForma.classList.toggle('llena', esMarcar);
    zAviso.poner([tr.numero, tr.etapa, tr.cuenta.id, tr.anterior], () => avisoDe(tr));
    // El dibujo de arriba se quita antes de montar: la forma de marcar mide el sitio que tiene.
    if (esMarcar) { zDibujo.el.hidden = true; zDibujo.poner(['nada'], () => []); }
    const esta = modulo.montar(sitio, cuenta, {
      alTocar: () => {
        if (gestoDado) return;
        gestoDado = true;
        ctx.hacer({ tipo: 'gesto' });
      },
      alConfirmar: (respuesta) => {
        const r = ctx.hacer({ tipo: 'responder', respuesta });
        // Una respuesta a medias no cuenta: la forma se suelta y se sigue escribiendo.
        if (!r.ok && forma === esta) esta.bloquear(false);
      },
    });
    forma = esta;
    quieta = false;
    // La cuenta de antes, otra vez: lo que se puso queda a un lado, en gris (o en el dibujo).
    if (tr.etapa === 'otra-vez' && tr.anterior && esMarcar) forma.ensenar(tr.anterior);
    if (!esMarcar) pintarDibujo(tr);
    quietaLaForma();
    if (!ejemplo && !preguntaTimbre) forma.darFoco();
  }

  // -------------------------------------------------------------------------------------------
  // La derecha: «Ayuda» y «Enséñame uno»
  // -------------------------------------------------------------------------------------------

  // Un doble clic (los niños de 8 años hacen doble clic en casi todo) no puede apuntar una
  // ayuda que el niño no ha visto. Por eso, con el ratón, el segundo clic de un doble clic no
  // cuenta, «Enséñame uno» solo ABRE el ejemplo (se cierra con «Cerrar», Esc o F4) y «Cerrar»
  // no hace caso de un clic que llegue antes de medio segundo después de abrirlo.
  const ESPERA_PARA_CERRAR_MS = 500;
  let ejemploAbiertoEn = 0;
  const esDobleClic = (ev) => (ev?.detail ?? 0) >= 2;

  function pedirAyuda() {
    if (ctx.vista.puede.ayuda && !ejemplo) ctx.hacer({ tipo: 'ayuda' });
  }

  // F4 abre y cierra; el botón solo abre («soloAbrir»).
  function pedirEjemplo({ soloAbrir = false } = {}) {
    if (ejemplo) { if (!soloAbrir) cerrarEjemplo(); return; }
    if (ctx.vista.puede.ensename) ctx.hacer({ tipo: 'ensename' });
  }

  function cerrarEjemplo() {
    ejemplo = null;
    pintarEjemplo();
    quietaLaForma();
    forma?.darFoco();
  }

  function pintarAyudas(v) {
    zAyudas.poner([v.puede.ayuda, v.puede.ensename, Boolean(ejemplo)], () => [
      v.puede.ayuda ? boton({ texto: t('c1.comun.boton.ayuda'), tecla: 'F2', id: 'ayuda', alPulsar: (ev) => { if (!esDobleClic(ev)) pedirAyuda(); } }) : null,
      v.puede.ensename ? boton({ texto: t('c1.comun.boton.ensename'), tecla: 'F4', id: 'ensename', alPulsar: (ev) => { if (!esDobleClic(ev)) pedirEjemplo({ soloAbrir: true }); } }) : null,
    ]);
  }

  function pintarEjemplo() {
    zEjemplo.el.hidden = !ejemplo;
    zEjemplo.poner([ejemplo], () => {
      if (!ejemplo) return [];
      const lienzo = crear('div', 't-lienzo');
      if (ejemplo.dibujo) {
        try {
          lienzo.innerHTML = dibujarBandejas(ejemplo.dibujo, { destapado: true, llenas: ejemplo.solucion?.llenas ?? ejemplo.solucion?.filas ?? 0 }, { anchoMax: 600, altoMax: 170 });
        } catch (fallo) {
          console.warn(fallo);
        }
      }
      const pasos = crear('ol', 'pasos');
      for (const paso of ejemplo.pasos ?? []) pasos.append(crear('li', 'texto', paso));
      return [
        crear('span', 'rotulo', t('ui.tarea.ejemplo')),
        crear('p', 'enunciado', [...(ejemplo.texto?.situacion ?? []), ejemplo.texto?.pregunta ?? ''].join(' ')),
        ejemplo.dibujo ? lienzo : null,
        pasos,
        crear('p', 'titulo', t('ui.tarea.respuesta', { n: ejemplo.respuesta ?? '' })),
        boton({
          texto: t('ui.tarea.ejemplo_cerrar'), tecla: 'Esc', clase: 'principal', id: 'cerrar-ejemplo',
          // Con el ratón, un clic que llega justo después de abrir es el segundo de un doble clic.
          alPulsar: (ev) => { if (ev?.detail > 0 && (esDobleClic(ev) || performance.now() - ejemploAbiertoEn < ESPERA_PARA_CERRAR_MS)) return; cerrarEjemplo(); },
        }),
      ];
    });
    if (ejemplo) zEjemplo.el.querySelector('[data-boton="cerrar-ejemplo"]')?.focus();
  }

  // -------------------------------------------------------------------------------------------

  function actualizar(v, avisos) {
    let llegaApoyo = false;
    let confirma = false;
    let esperaDeLaCalma = null;
    for (const a of avisos ?? []) {
      if (a.tipo === 'franja') { salto = a; confirma = true; } else if (a.tipo === 'obra-terminada') terminadaSinDecir = a.id;
      else if (a.tipo === 'cliente' || a.tipo === 'revancha') confirma = true;
      else if (a.tipo === 'luz-del-farol') farolEncendido = true;
      else if (a.tipo === 'lee-con-calma') { calma = true; esperaDeLaCalma = a.espera_ms ?? 1500; } else if (a.tipo === 'ejemplo') { ejemplo = a.ejemplo; ejemploAbiertoEn = performance.now(); }
      else if (a.tipo === 'apoyo') { apoyo = { solucion: a.solucion, comprobacion: a.comprobacion, de: a.de ?? null }; llegaApoyo = true; } else if (a.tipo === 'cuenta') { calma = false; if (!llegaApoyo) apoyo = null; } else if (a.tipo === 'timbre') timbrePedido = false;
    }
    // Lo terminado se dice con el salto de la franja, al confirmar: mientras se piensa, quieta.
    if (confirma && terminadaSinDecir) { terminada = terminadaSinDecir; terminadaSinDecir = null; }
    const tr = v?.tarea;
    if (!tr) return;
    const clave = `${tr.numero}|${tr.etapa}|${tr.cuenta.id}`;
    if (clave !== montada) timbreALaVista = v.puede.timbre;
    pintarFranja(v);
    pintarIzquierda(v);
    pintarAyudas(v);
    if (clave !== montada) {
      montada = clave;
      montarCuenta(tr);
    } else if (esperaDeLaCalma !== null) {
      // Tras «Léelo con calma» la casilla se VACÍA EN EL ACTO (si la cifra precipitada se
      // quedara dentro, las de la respuesta buena se pegarían a ella: «1» y «24» darían «124»)
      // y durante segundo y medio «Comprobar» no confirma: no se puede seguir tanteando deprisa.
      // Se ve: el botón en gris y «Léelo con calma» junto a la casilla. Lo que el niño teclee en
      // ese rato NO se pierde: se queda escrito y lo confirma cuando el botón vuelve.
      const esta = forma;
      esta?.calma(true);
      if (!ejemplo && !preguntaTimbre) esta?.darFoco();
      if (relojDeLaCalma) window.clearTimeout(relojDeLaCalma);
      relojDeLaCalma = window.setTimeout(() => {
        relojDeLaCalma = null;
        calma = false;
        if (forma !== esta || !esta) return;
        esta.calma(false);
        if (ctx.vista?.tarea) pintarIzquierda(ctx.vista);
      }, esperaDeLaCalma + 100); // un poco más que el hilo, que también la hace cumplir: así nunca rechaza lo que la pantalla deja confirmar
    }
    pintarEjemplo();
    pintarDialogo();
    quietaLaForma();
  }

  return {
    actualizar,
    foco: () => { if (!ejemplo) forma?.darFoco(); },
    quitar: () => { if (relojDeLaCalma) window.clearTimeout(relojDeLaCalma); if (forma) forma.quitar(); forma = null; },
    tecla(ev) {
      const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
      if (preguntaTimbre) {
        if (k === 'Escape') preguntarPorElTimbre(false);
        return k !== 'Tab'; // con la pregunta delante, las teclas no escriben en la cuenta
      }
      // «Ayuda» y «Enséñame uno» van con F2 y F4, no con una letra: un niño que escribe letras
      // o roza el teclado no cambia una cuenta «a la primera» por una «con ayuda» sin querer.
      if (k === 'F2' && ctx.vista.puede.ayuda && !ejemplo) { pedirAyuda(); return true; }
      if (k === 'F4' && (ejemplo || ctx.vista.puede.ensename)) { pedirEjemplo(); return true; }
      if (ejemplo) {
        if (k === 'Escape' || k === 'Enter') cerrarEjemplo();
        return k !== 'Tab';
      }
      return false; // lo demás (cifras, Intro, Retroceso, Espacio, flechas) es de la forma de responder
    },
  };
}
