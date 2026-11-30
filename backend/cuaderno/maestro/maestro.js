// LA PÁGINA DEL MAESTRO DEL CUADERNO
//
// Una página estática, sin dependencias. Hace siete cosas: dar de alta una clase (también desde la lista de clase,
// con las iniciales en orden) y sacar sus tarjetas, poner las fechas de los trimestres y actualizar el resumen de
// notas, dar una contraseña nueva, desbloquear, poner las iniciales de cada alumno, ver quién ha jugado y cerrar el
// curso (con los pasos para borrarlo).
//
// No tiene contraseña de maestro: se abre DENTRO del libro de Google, o en una pestaña con la dirección de la
// implementación «Página del maestro», y en los dos casos solo le contesta a la cuenta dueña del libro (diseño,
// apartado 3.4: «no hay papel de maestro en la puerta pública»). Para probarla sin Google se abre con
// «?pruebas=http://127.0.0.1:8787» contra el servidor de pruebas (ver conexion.js).
//
// Los botones y casillas que usa una sesión de Claude que maneja el navegador llevan un «id» fijo y un atributo
// «data-sesion» con el mismo nombre (alta-grupo, alta-curso, alta-lista, alta-ver, alta-confirmar; anadir-lista,
// anadir-ver, anadir-confirmar). No se cambian sin cambiar la guía de sesión.
//
// En esta página no se escribe nunca el nombre de un alumno: como mucho, sus iniciales («A.G.M.», decisión de Pablo
// del 30-11-2026), que solo ve el maestro. Todo lo que llega del libro se pinta como texto, nunca como código de página.

import { nombreDeUsuario, haceCuanto, diaLeido, nombreDeJuego, pegaDeClaseNueva, avisosDeClaseNueva, titulosDeTarjetas, textoParaLaLlave, esPuertaDeAlumnos, finalDeLaPuerta, PASOS_PARA_BORRAR_EL_CURSO, inicialesLimpias, casaConLaBusqueda, lineasDeIniciales, leerLineasDeIniciales, listaLimpia, leerListaDeClase, mayorNumeroDeLista } from "./vista.js";
import { elegirConexion } from "./conexion.js";

/* ── Piezas pequeñas para pintar ──────────────────────────────── */
// Crea un elemento. Los hijos que son texto se ponen como texto (nunca como marcas).
function h(etiqueta, atributos, hijos) {
  const e = document.createElement(etiqueta), a = atributos || {};
  Object.keys(a).forEach(function (k) {
    const v = a[k];
    if (v === false || v === null || v === undefined) return;
    if (k.slice(0, 2) === "on" && typeof v === "function") e.addEventListener(k.slice(2), v);
    else if (k === "class") e.className = v;
    else if (k === "value") e.value = v;
    else if (k === "checked") e.checked = !!v;
    else if (k === "estilo") e.style.cssText = v;
    else e.setAttribute(k, v === true ? "" : String(v));
  });
  (function poner(hijo) {
    if (hijo === null || hijo === undefined || hijo === false) return;
    if (Array.isArray(hijo)) hijo.forEach(poner);
    else e.appendChild(typeof hijo === "object" ? hijo : document.createTextNode(String(hijo)));
  })(hijos);
  return e;
}
function boton(texto, alPulsar, clase, extra) {
  return h("button", Object.assign({ type: "button", class: "boton" + (clase ? " " + clase : ""), onclick: alPulsar }, extra || {}), texto);
}
function banda(clase, hijos, extra) { return h("div", Object.assign({ class: "banda " + clase, role: clase === "mal" ? "alert" : "status" }, extra || {}), hijos); }
function plural(n, uno, varios) { return n + " " + (n === 1 ? uno : varios); }
// Lo que lleva un elemento que una sesión de Claude tiene que encontrar sin dudar: el mismo nombre en «id» y en «data-sesion».
function deSesion(nombre, extra) { return Object.assign({ id: nombre, "data-sesion": nombre }, extra || {}); }
// El número de lista que acompaña al usuario, si lo tiene.
function numeroDeLista(u, extra) {
  return u && u.lista ? h("span", Object.assign({ class: "numero-de-lista", title: "Número de lista (solo lo ves tú)" }, extra || {}), "n.º " + u.lista) : null;
}

/* ── Lo que la página sabe en cada momento ────────────────────── */
const E = {
  conexion: null,
  libro: null,          // lo último leído del libro: { estado, puerta, hoy, clases, avisos }
  pestana: "alumnos",   // alumnos | clases | jugado | fin
  aula: "",             // la clase elegida
  usuario: "",          // el usuario elegido en «Alumnos y contraseñas»
  buscar: "",
  ocupada: false,       // hay una orden en marcha
  aviso: null,          // { clase, texto } la última cosa que hay que decir
  ficha: null,          // lo que se enseña bajo el usuario elegido: { tipo, ... }
  panelDeClase: null,   // { aula, tipo, ... } el panel abierto en una clase (enlaces, añadir, tarjetas nuevas)
  tarjetas: null,       // las tarjetas recién creadas: solo existen aquí, una vez
  conLinea: true,       // dejar en cada tarjeta una línea para escribir a mano
  cierre: "",           // lo tecleado para confirmar «Cerrar el curso»
  finNuevo: "",         // lo tecleado en «Cambiar la fecha de fin de curso»
  finPorConfirmar: "",  // la pregunta que hace el programa cuando la fecha nueva queda a menos de un mes
  fechas: {},           // por clase, lo tecleado en las dos casillas de los trimestres: { t1, t2 }
  resumen: "",          // lo que ha dicho el programa la última vez que se actualizó el resumen
  avisosDeClase: null,  // lo que hay que confirmar antes de crear una clase repetida o con un curso que no casa
  juegoDeEnlaces: "",
  puerta: "",           // la dirección de la puerta que el maestro da por buena (la que termina en /exec)
};
const raiz = document.getElementById("pagina");

function claseElegida() {
  const clases = (E.libro && E.libro.clases) || [];
  return clases.filter(function (c) { return c.aula === E.aula; })[0] || clases[0] || null;
}
function decir(clase, texto) { E.aviso = texto ? { clase: clase, texto: texto } : null; }

/* ── Hablar con el libro ──────────────────────────────────────── */
function leer() {
  return E.conexion.leer().then(function (libro) {
    E.libro = libro;
    // La dirección que dice el libro solo se toma si es la de los alumnos; la del editor (/dev) no vale.
    if (!E.puerta && esPuertaDeAlumnos(libro.puerta)) E.puerta = libro.puerta;
    const clases = libro.clases || [];
    if (!clases.some(function (c) { return c.aula === E.aula; })) E.aula = clases.length ? clases[0].aula : "";
    const clase = claseElegida();
    if (!clase || !clase.usuarios.some(function (u) { return u.usuario === E.usuario; })) { E.usuario = ""; E.ficha = null; }
  });
}
// Manda una orden al libro. Mientras tanto no se puede pulsar nada más; al terminar se vuelve a leer el libro.
// «siFalla» puede hacerse cargo de un fallo (devuelve true); si no, el mensaje se enseña en rojo.
function ordenar(nombre, datos, despues, siFalla) {
  if (E.ocupada) return Promise.resolve();
  E.ocupada = true;
  decir("", "");
  pintar();
  return E.conexion.orden(nombre, datos)
    .then(function (resultado) {
      if (despues) despues(resultado);
      return leer().catch(function () { /* la orden se ha hecho; la lista se actualizará con «Actualizar» */ });
    }, function (err) { if (!(siFalla && siFalla(err))) decir("mal", err.message); })
    .then(function () { E.ocupada = false; pintar(); });
}
function actualizar() {
  if (E.ocupada) return;
  E.ocupada = true;
  pintar();
  leer().then(function () { decir("", ""); }, function (err) { decir("mal", err.message); }).then(function () { E.ocupada = false; pintar(); });
}

/* ── Copiar un texto ──────────────────────────────────────────── */
// Dentro del cuadro de la hoja el navegador puede no dejar copiar: si falla, se deja el texto seleccionado.
function copiar(texto, alTerminar) {
  function aLaAntigua() {
    const t = h("textarea", { class: "no-imprimir", "aria-label": "Texto para copiar", estilo: "position:fixed;left:8px;bottom:8px;width:60%;height:70px;z-index:9" });
    t.value = texto;
    document.body.appendChild(t);
    t.focus();
    t.select();
    let hecho = false;
    try { hecho = document.execCommand("copy"); } catch (x) { hecho = false; }
    if (hecho) document.body.removeChild(t);
    alTerminar(hecho);
  }
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(texto).then(function () { alTerminar(true); }, aLaAntigua);
  } catch (x) { /* se intenta de la otra manera */ }
  aLaAntigua();
}

/* ── Cabecera y pestañas ──────────────────────────────────────── */
const PESTANAS = [["alumnos", "Alumnos y contraseñas"], ["clases", "Clases y tarjetas"], ["jugado", "Quién ha jugado"], ["fin", "Fin de curso"]];

function cabecera() {
  const libro = E.libro, estado = (libro && libro.estado) || {};
  const linea = !libro ? "" : !estado.preparado ? "Libro sin preparar"
    : "Libro " + estado.libro + " · " + (estado.cerrado ? "curso cerrado" : "curso abierto") + " · fin de curso el " + (diaLeido(estado.fin) || estado.fin) + " de " + String(estado.fin).slice(0, 4);
  return h("div", { class: "cabecera" }, [
    h("div", {}, [
      h("h1", {}, "Cuaderno · página del maestro"),
      h("p", { class: "libro", id: "linea-del-libro" }, linea),
    ]),
    libro ? boton(E.ocupada ? "Un momento…" : "Actualizar", actualizar, "pequeno no-imprimir", { id: "actualizar", disabled: E.ocupada }) : null,
  ]);
}
function bandas() {
  const out = [], estado = (E.libro && E.libro.estado) || {};
  if (E.conexion && E.conexion.modo === "pruebas") {
    out.push(banda("ojo", "Estás en el servidor de pruebas (" + E.conexion.base + "). Todos los datos son inventados y esto no es Google.", { id: "banda-de-pruebas" }));
  }
  if (estado.cerrado) out.push(banda("mal", "El curso está cerrado: la puerta no admite entradas ni envíos. Mira la pestaña «Fin de curso»."));
  else if (estado.pasadoDeFecha) out.push(banda("ojo", "La fecha de fin de este curso ya ha pasado y el libro sigue existiendo. Cuando las notas estén en Séneca, cierra el curso y borra el libro."));
  if (E.aviso) out.push(banda(E.aviso.clase || "nota", E.aviso.texto, { id: "aviso" }));
  return out;
}
function pestanas() {
  return h("div", { class: "pestanas no-imprimir", role: "tablist" }, PESTANAS.map(function (p) {
    return h("button", { type: "button", role: "tab", id: "pestana-" + p[0], "aria-selected": E.pestana === p[0] ? "true" : "false",
      onclick: function () { E.pestana = p[0]; decir("", ""); pintar(); } }, p[1]);
  }));
}
function elegirClase() {
  const clases = E.libro.clases;
  if (clases.length < 2) return null;
  return h("div", { class: "clases-para-elegir no-imprimir", role: "group", "aria-label": "Clase" }, clases.map(function (c) {
    // El código va siempre junto al grupo: dos clases «5B» no se pueden confundir.
    return h("button", { type: "button", "aria-pressed": c.aula === E.aula ? "true" : "false", "data-aula": c.aula,
      onclick: function () { E.aula = c.aula; E.usuario = ""; E.ficha = null; E.buscar = ""; pintar(); } },
      [c.grupo, " ", h("small", { class: "tecla" }, c.aula.split("-")[1] || ""), c.estado === "abierta" ? null : h("small", {}, " · archivada")]);
  }));
}
function sinClases() {
  return h("div", { class: "caja" }, [
    h("h2", {}, "Todavía no hay ninguna clase"),
    h("p", {}, "Empieza por dar de alta una clase: te pregunta el grupo, el curso y cuántos alumnos son, y te da las tarjetas con los usuarios y las contraseñas."),
    boton("Dar de alta una clase", function () { E.pestana = "clases"; pintar(); }, "principal"),
  ]);
}

/* ── Pestaña «Alumnos y contraseñas» ──────────────────────────── */
function figura(u) {
  const inicial = u.estado === "pantalla" ? "▭" : u.usuario.charAt(0).toUpperCase();
  return h("span", { class: "figura", "aria-hidden": "true", estilo: "--tono:" + ((Number(u.figura) || 0) * 47) % 360 }, inicial);
}
// Las iniciales que haya puesto el maestro, junto al usuario. Nada si no tiene.
function inicialesDe(u, extra) {
  return u && u.iniciales ? h("span", Object.assign({ class: "iniciales", title: "Iniciales (solo las ves tú)" }, extra || {}), u.iniciales) : null;
}
function etiquetasDe(u) {
  const out = [];
  if (u.estado === "pantalla") out.push(h("span", { class: "etiqueta" }, "pantalla"));
  if (u.estado === "baja") out.push(h("span", { class: "etiqueta mal" }, "de baja"));
  if (u.cerrado) out.push(h("span", { class: "etiqueta ojo" }, "cerrado hoy"));
  else if (u.bloqueadoHasta) out.push(h("span", { class: "etiqueta ojo" }, "bloqueado hasta las " + u.bloqueadoHasta.slice(0, 5)));
  return out;
}
function pestanaAlumnos() {
  const clase = claseElegida();
  if (!clase) return sinClases();
  const lista = h("div", { class: "usuarios", id: "usuarios" });
  function pintarLista() {
    lista.textContent = "";
    clase.usuarios.filter(function (u) { return casaConLaBusqueda(u, E.buscar); }).forEach(function (u) {
      lista.appendChild(h("button", { type: "button", class: "usuario", "data-usuario": u.usuario, "aria-pressed": u.usuario === E.usuario ? "true" : "false",
        onclick: function () { E.usuario = u.usuario; E.ficha = null; decir("", ""); pintar(); } }, [
        figura(u), h("span", { class: "quien" }, [nombreDeUsuario(u.usuario), inicialesDe(u), numeroDeLista(u), h("small", {}, etiquetasDe(u))]),
      ]));
    });
    if (!lista.firstChild) lista.appendChild(h("p", { class: "suave" }, "Ningún usuario de esta clase empieza así, ni tiene esas iniciales."));
  }
  pintarLista();
  const elegido = clase.usuarios.filter(function (u) { return u.usuario === E.usuario; })[0];
  return h("div", { class: "caja" }, [
    h("h2", {}, ["Clase " + clase.grupo, h("small", {}, cuantosAlumnos(clase) + " · código " + clase.aula)]),
    elegirClase(),
    h("div", { class: "no-imprimir" }, [
      h("label", { for: "buscar" }, "Toca un usuario, o búscalo (por usuario, por iniciales o por número de lista)"),
      h("input", { type: "search", id: "buscar", value: E.buscar, placeholder: "por ejemplo, lin, agm o 7", autocomplete: "off",
        oninput: function (ev) { E.buscar = ev.target.value; pintarLista(); } }),
    ]),
    lista,
    elegido ? fichaDe(elegido, clase) : h("p", { class: "ayuda" }, "Aquí no hay nombres. Las iniciales que pongas (en la ficha de cada alumno, o de golpe en «Clases y tarjetas» → «Poner iniciales») solo las ves tú, en el libro y en esta página: los juegos no las reciben nunca. Tu llave en papel sigue valiendo como copia."),
  ]);
}
// «25 alumnos y 2 tarjetas de reserva sin repartir»: las de reserva no se cuentan como alumnos.
function cuantosAlumnos(c) {
  return plural(c.alumnos, "alumno", "alumnos") + (c.reservaSinRepartir ? " y " + plural(c.reservaSinRepartir, "tarjeta de reserva sin estrenar", "tarjetas de reserva sin estrenar") : "");
}
function fichaDe(u, clase) {
  const f = E.ficha, quien = nombreDeUsuario(u.usuario);
  const datos = [
    u.cambiada ? "Contraseña del " + diaLeido(u.cambiada) : "",
    "Última vez que jugó: " + haceCuanto(u.ultimoDia, E.libro.hoy),
    u.cerrado ? "Cerrado hoy por demasiados fallos (" + u.cerrado + ")" : "",
    !u.cerrado && u.bloqueadoHasta ? "Bloqueado hasta las " + u.bloqueadoHasta + " por contraseñas falladas. Si esa hora ya ha pasado, puede volver a intentarlo; si no, «Desbloquear» le abre ya" : "",
  ].filter(Boolean).join(" · ");
  let panel = null;
  if (f && f.tipo === "confirmar-clave") {
    panel = banda("ojo", [
      h("p", {}, "Voy a dar una contraseña nueva a " + quien + ". La antigua dejará de valer ahora mismo y se cerrará su sesión donde la tenga abierta. No lo hagas con la pizarra digital encendida."),
      h("div", { class: "botones" }, [
        boton("Sí, dar una contraseña nueva", function () {
          ordenar("nuevaClave", { usuario: u.usuario }, function (r) { E.ficha = { tipo: "clave", clave: r.clave }; });
        }, "principal", { id: "confirmar-clave", disabled: E.ocupada }),
        boton("No", function () { E.ficha = null; pintar(); }),
      ]),
    ]);
  } else if (f && f.tipo === "clave") {
    panel = h("div", { class: "clave-nueva", id: "clave-nueva", role: "status" }, [
      "Contraseña nueva de " + quien + " (" + u.usuario + "):",
      h("span", { class: "clave tecla", id: "la-clave" }, f.clave),
      h("p", {}, "Solo se enseña esta vez: apúntala ahora en tu copia. La anterior ya no vale."),
      boton("Ya la he apuntado", function () { E.ficha = null; pintar(); }, "pequeno", { id: "clave-apuntada" }),
    ]);
  } else if (f && f.tipo === "confirmar-borrar") {
    panel = banda("mal", [
      h("p", {}, "Voy a borrar todas las filas de " + u.usuario + " en todas las pestañas del libro. No se puede deshacer. ¿Has pasado ya a Séneca lo que cuente?"),
      h("div", { class: "botones" }, [
        boton("Sí, borrar a " + quien, function () {
          ordenar("borrarAlumno", { usuario: u.usuario }, function (r) {
            let total = 0;
            Object.keys(r.borradas || {}).forEach(function (k) { total += r.borradas[k]; });
            E.usuario = "";
            E.ficha = null;
            E.borrado = { usuario: u.usuario, filas: total, pasos: r.pasos || [] };
          });
        }, "peligro principal", { id: "confirmar-borrar", disabled: E.ocupada }),
        boton("No", function () { E.ficha = null; pintar(); }),
      ]),
    ]);
  } else if (f && f.tipo === "dicho") {
    panel = banda("bien", f.texto, { id: "dicho" });
  }
  return h("div", { class: "ficha", id: "ficha" }, [
    h("h3", {}, [quien + " ", h("small", { class: "tecla" }, u.usuario), " ", inicialesDe(u, { id: "iniciales-de-la-ficha" }), " ", numeroDeLista(u, { id: "lista-de-la-ficha" }), " ", etiquetasDe(u)]),
    h("p", { class: "suave" }, datos),
    u.estado === "pantalla" ? null : cajaDeInicialesDe(u, clase),
    h("div", { class: "botones no-imprimir" }, [
      boton("Dar una contraseña nueva", function () { E.ficha = { tipo: "confirmar-clave" }; pintar(); }, "principal", { id: "nueva-clave", disabled: E.ocupada }),
      boton("Desbloquear", function () {
        ordenar("desbloquear", { usuario: u.usuario }, function () { E.ficha = { tipo: "dicho", texto: quien + " ya puede volver a intentarlo con su contraseña." }; });
      }, "", { id: "desbloquear", disabled: E.ocupada }),
      boton("Copia de lo suyo", function () {
        ordenar("copiaDeAlumno", { usuario: u.usuario }, function (r) {
          E.ficha = { tipo: "dicho", texto: "He creado en el libro la pestaña «" + r.pestana + "» con " + plural(r.filas, "fila", "filas") + ". Bórrala cuando la hayas entregado." };
        });
      }, "", { id: "copia", disabled: E.ocupada }),
      boton("Borrar a este alumno", function () { E.ficha = { tipo: "confirmar-borrar" }; pintar(); }, "peligro", { id: "borrar-alumno", disabled: E.ocupada }),
    ]),
    panel,
  ]);
}
// Escribir o quitar las iniciales de un alumno, y corregir su número de lista, desde su ficha.
function cajaDeInicialesDe(u, clase) {
  if (!E.inicialesDeFicha || E.inicialesDeFicha.usuario !== u.usuario) E.inicialesDeFicha = { usuario: u.usuario, texto: u.iniciales || "", numero: u.lista ? String(u.lista) : "" };
  const escrito = E.inicialesDeFicha;
  const pega = h("p", { class: "banda mal", role: "alert", hidden: true, id: "pega-de-iniciales" });
  function guardar(valor, conNumero) {
    const limpias = inicialesLimpias(valor), numero = conNumero ? listaLimpia(escrito.numero) : "";
    const falla = limpias === null ? "Eso no son unas iniciales: solo letras, puntos y espacios, hasta 12 (por ejemplo, A.G.M.)."
      : numero === null ? "El número de lista tiene que ser un número entero del 1 al 99 (o nada)." : "";
    pega.hidden = !falla;
    pega.textContent = falla;
    if (falla) return;
    const linea = { usuario: u.usuario, iniciales: limpias };
    // El número de lista solo viaja si ha cambiado: así guardar las iniciales no lo toca.
    const numeroCambia = conNumero && String(numero) !== String(u.lista || "");
    if (numeroCambia) linea.lista = numero;
    ordenar("ponerIniciales", { aula: clase.aula, lista: [linea] }, function () {
      E.inicialesDeFicha = null;
      E.ficha = { tipo: "dicho", texto: (limpias ? "Iniciales de " + u.usuario + " guardadas." : "Iniciales de " + u.usuario + " quitadas.") + (numeroCambia ? (numero ? " Número de lista: " + numero + "." : " Sin número de lista.") : "") };
    });
  }
  return h("div", { class: "campos no-imprimir caja-de-iniciales" }, [
    h("div", {}, [h("label", { for: "iniciales-ficha" }, "Iniciales (solo las ves tú)"),
      h("input", { type: "text", id: "iniciales-ficha", size: 12, maxlength: 12, value: escrito.texto, placeholder: "A.G.M.", autocomplete: "off", autocapitalize: "characters", spellcheck: "false",
        oninput: function (ev) { escrito.texto = ev.target.value; } })]),
    h("div", {}, [h("label", { for: "lista-ficha" }, "N.º de lista"),
      h("input", { type: "text", id: "lista-ficha", size: 3, maxlength: 2, inputmode: "numeric", value: escrito.numero, placeholder: "7", autocomplete: "off",
        oninput: function (ev) { escrito.numero = ev.target.value; } })]),
    boton("Guardar las iniciales", function () { guardar(escrito.texto, true); }, "", { id: "guardar-iniciales", disabled: E.ocupada }),
    u.iniciales || u.inicialesRaras ? boton("Quitarlas", function () { guardar("", false); }, "pequeno", { id: "quitar-iniciales", disabled: E.ocupada }) : null,
    pega,
    u.inicialesRaras ? h("p", { class: "banda ojo", id: "iniciales-que-no-valen" }, "En el libro, en la casilla de las iniciales de este alumno, hay algo que no son unas iniciales. No lo enseño ni lo imprimo. Escribe aquí sus iniciales y guárdalas, o pulsa «Quitarlas».") : null,
  ]);
}
function avisoDeBorrado() {
  const b = E.borrado;
  if (!b) return null;
  return banda("bien", [
    h("p", {}, "Borradas " + plural(b.filas, "fila", "filas") + " de " + b.usuario + ". Queda por hacer a mano:"),
    h("ol", { class: "pasos" }, b.pasos.map(function (p) { return h("li", {}, p); })),
    boton("Entendido", function () { E.borrado = null; pintar(); }, "pequeno"),
  ], { id: "borrado" });
}

/* ── Pestaña «Clases y tarjetas» ──────────────────────────────── */
function pestanaClases() {
  const clases = E.libro.clases;
  return h("div", {}, clases.map(cajaDeClase).concat([clases.length ? cajaDelResumen() : null, formularioDeClaseNueva(clases.length === 0)]));
}
// «Actualizar resumen»: calcula la pestaña «Resumen» y rehace «Para Séneca». Lo mismo que hace el programa solo cada noche.
function cajaDelResumen() {
  return h("div", { class: "caja no-imprimir", id: "caja-del-resumen" }, [
    h("h2", {}, "Resumen de notas"),
    h("p", {}, "Calcula la pestaña «Resumen» del libro (una fila por alumno, criterio, trimestre y juego) y rehace la pestaña «Para Séneca» (una fila por alumno y trimestre, una columna por criterio, con todos los juegos juntos). El programa lo hace solo cada noche; con este botón lo hace ahora."),
    h("div", { class: "botones" }, [boton(E.ocupada ? "Un momento…" : "Actualizar resumen", function () {
      ordenar("actualizarResumen", {}, function (r) { E.resumen = (r && r.mensaje) || "Resumen actualizado."; });
    }, "principal", { id: "actualizar-resumen", disabled: E.ocupada })]),
    E.resumen ? h("div", { class: "banda " + (/OJO|No he podido/.test(E.resumen) ? "ojo" : "bien"), id: "dicho-del-resumen", role: "status" }, E.resumen.split("\n\n").map(function (parrafo) { return h("p", {}, parrafo); })) : null,
    h("p", { class: "ayuda" }, "Las notas sin criterio no entran en el resumen. Una nota necesita las fechas de los trimestres de su clase para saber de qué trimestre es: se ponen arriba, en cada clase."),
  ]);
}
// Las dos fechas que deciden a qué trimestre va cada nota. Se guardan con una orden que las comprueba.
const TEXTO_DE_FECHAS = {
  faltan: "Faltan las fechas de los trimestres. Sin ellas no se sabe de qué trimestre es cada nota y no se calcula el resumen.",
  mal: "Una de las fechas de los trimestres está escrita en el libro de una forma que no entiendo. Vuelve a ponerlas aquí.",
  orden: "Las fechas de los trimestres están cambiadas de sitio en el libro: el primero tiene que acabar antes que el segundo. Vuelve a ponerlas aquí.",
};
function comoSeEscribe(dia) { return dia ? dia.slice(8, 10) + "/" + dia.slice(5, 7) + "/" + dia.slice(0, 4) : ""; }
function fechasDeClase(c) {
  const f = E.fechas[c.aula] || (E.fechas[c.aula] = { t1: comoSeEscribe(c.t1_hasta), t2: comoSeEscribe(c.t2_hasta), abierto: !!c.fechas });
  const bien = !c.fechas;
  if (bien && !f.abierto) {
    return h("p", { class: "suave", "data-fechas": "bien" }, [
      "Primer trimestre hasta el " + diaLeido(c.t1_hasta) + "; segundo, hasta el " + diaLeido(c.t2_hasta) + ". De casa se guarda: " + (c.de_casa === "todo" ? "todo" : "solo el progreso y el día") + ". ",
      boton("Cambiar las fechas", function () { f.abierto = true; pintar(); }, "pequeno no-imprimir", { "data-accion": "cambiar-fechas" }),
    ]);
  }
  return h("div", { class: "ficha no-imprimir", "data-fechas": c.fechas || "cambiar" }, [
    bien ? null : banda("ojo", TEXTO_DE_FECHAS[c.fechas] || TEXTO_DE_FECHAS.faltan, { "data-aviso": "fechas" }),
    h("div", { class: "campos" }, [
      h("div", {}, [h("label", { for: "t1-" + c.aula }, "El primer trimestre acaba el…"),
        h("input", { type: "text", id: "t1-" + c.aula, size: 12, value: f.t1, placeholder: "22/12/2026", autocomplete: "off", oninput: function (ev) { f.t1 = ev.target.value; } })]),
      h("div", {}, [h("label", { for: "t2-" + c.aula }, "El segundo acaba el…"),
        h("input", { type: "text", id: "t2-" + c.aula, size: 12, value: f.t2, placeholder: "19/03/2027", autocomplete: "off", oninput: function (ev) { f.t2 = ev.target.value; } })]),
      boton("Guardar las fechas", function () {
        ordenar("ponerTrimestres", { aula: c.aula, t1: f.t1, t2: f.t2 }, function (r) {
          delete E.fechas[c.aula];
          decir("bien", "Clase " + c.grupo + ": el primer trimestre acaba el " + diaLeido(r.t1) + " y el segundo el " + diaLeido(r.t2) + ". Lo que venga después es del tercero.");
        });
      }, "principal", { "data-accion": "guardar-fechas", disabled: E.ocupada }),
      bien ? boton("Cancelar", function () { delete E.fechas[c.aula]; pintar(); }) : null,
    ]),
    h("p", { class: "ayuda" }, "Son el último día de cada trimestre, escritos como 22/12/2026. El programa comprueba que el primero es anterior al segundo y que los dos caen dentro de este curso."),
  ]);
}
function cajaDeClase(c) {
  const p = E.panelDeClase && E.panelDeClase.aula === c.aula ? E.panelDeClase : null;
  const pantalla = c.usuarios.filter(function (u) { return u.estado === "pantalla"; }).length;
  const abrir = function (tipo, extra) { return function () { E.panelDeClase = Object.assign({ aula: c.aula, tipo: tipo }, extra || {}); decir("", ""); pintar(); }; };
  let panel = null;
  if (p && p.tipo === "enlaces") panel = panelDeEnlaces(c, p);
  if (p && p.tipo === "anadir") panel = panelDeAnadir(c, p);
  if (p && p.tipo === "iniciales") panel = panelDeIniciales(c, p);
  if (p && p.tipo === "regenerar") {
    panel = banda("ojo", [
      h("p", { id: "pregunta-regenerar" }, "Voy a dar contraseñas nuevas a toda la clase " + c.grupo + ". Los usuarios no cambian: cada niño sigue siendo el mismo usuario, con otra contraseña. Las tarjetas anteriores dejarán de valer y todos tendrán que volver a entrar. " + (c.usuarios.some(function (u) { return u.lista; })
        ? "Las tarjetas nuevas salen por NÚMERO DE LISTA, cada una con su número y sus iniciales (las que no tienen número, detrás, por usuario). ¿Sigo?"
        : "Las tarjetas nuevas NO llevan número: se reparten por USUARIO, mirando tu llave. ¿Sigo?")),
      h("div", { class: "botones" }, [
        boton("Sí, tarjetas nuevas para toda la clase", function () {
          ordenar("regenerarTarjetas", { aula: c.aula }, function (r) { E.tarjetas = r; E.panelDeClase = null; });
        }, "principal", { id: "confirmar-regenerar", disabled: E.ocupada }),
        boton("No", function () { E.panelDeClase = null; pintar(); }),
      ]),
    ]);
  }
  if (p && p.tipo === "quitar") {
    panel = banda("mal", [
      h("p", { id: "pregunta-quitar" }, "Voy a quitar la clase " + c.grupo + " (código " + c.aula + "). Si nadie ha jugado en ella, la borro entera, con sus usuarios. Si alguien ha jugado, no borro nada: la archivo, deja de admitir entradas y sus notas se quedan en el libro. ¿Sigo?"),
      h("div", { class: "botones" }, [
        boton("Sí, quitar esta clase", function () {
          ordenar("quitarClase", { aula: c.aula }, function (r) {
            E.panelDeClase = null;
            decir("bien", r.borrada ? "Clase " + c.grupo + " (" + c.aula + ") borrada, con sus " + r.usuarios + " usuarios. Nadie había jugado en ella."
              : "En la clase " + c.grupo + " (" + c.aula + ") ya se había jugado: no he borrado nada. Queda archivada: no admite entradas ni envíos, y sus notas siguen en el libro.");
          });
        }, "peligro principal", { id: "confirmar-quitar", disabled: E.ocupada }),
        boton("No", function () { E.panelDeClase = null; pintar(); }),
      ]),
    ]);
  }
  if (c.estado !== "abierta") {
    return h("div", { class: "caja", "data-clase": c.aula }, [
      h("h2", {}, ["Clase " + c.grupo, h("span", { class: "etiqueta mal" }, "archivada"), h("small", {}, "curso " + c.curso + " · código " + c.aula)]),
      h("p", { class: "suave" }, "Esta clase está archivada: no admite entradas ni envíos. Lo que se guardó sigue en el libro."),
      h("div", { class: "botones no-imprimir" }, [boton("Volver a abrirla", function () {
        ordenar("quitarClase", { aula: c.aula, abrir: true }, function () { decir("bien", "Clase " + c.grupo + " (" + c.aula + ") abierta otra vez."); });
      }, "", { "data-accion": "reabrir-clase", disabled: E.ocupada })]),
    ]);
  }
  return h("div", { class: "caja", "data-clase": c.aula }, [
    h("h2", {}, [
      "Clase " + c.grupo,
      h("span", { class: "etiqueta " + (c.estado === "abierta" ? "bien" : "mal") }, c.estado),
      h("small", {}, "curso " + c.curso + " · " + cuantosAlumnos(c) + (pantalla ? " y el usuario de la pantalla" : "") + " · código " + c.aula),
    ]),
    fechasDeClase(c),
    h("div", { class: "botones no-imprimir" }, [
      boton("Enlaces de esta clase", abrir("enlaces", { puerta: E.puerta, juego: E.juegoDeEnlaces, resultado: null }), "", { "data-accion": "enlaces" }),
      boton("Añadir alumnos", abrir("anadir", { cuantos: 1, lista: "", vista: null }), "", { "data-accion": "anadir" }),
      boton("Poner iniciales", abrir("iniciales", { texto: lineasDeIniciales(c.usuarios), vista: null }), "", { "data-accion": "iniciales" }),
      boton("Tarjetas nuevas para toda la clase", abrir("regenerar"), "", { "data-accion": "regenerar" }),
      boton("Desbloquear toda la clase", function () {
        ordenar("desbloquearClase", { aula: c.aula }, function (n) { decir("bien", "Desbloqueados los " + n + " usuarios de la clase " + c.grupo + "."); });
      }, "", { "data-accion": "desbloquear-clase", disabled: E.ocupada }),
      boton("Quitar esta clase", abrir("quitar"), "peligro", { "data-accion": "quitar" }),
    ]),
    panel,
  ]);
}
// «Poner iniciales» a toda una clase de una vez: una línea por alumno, con su usuario y sus iniciales. Primero se ve
// qué va a cambiar (y qué líneas no se entienden) y después se confirma.
function panelDeIniciales(c, p) {
  const v = p.vista;
  const caja = h("textarea", { id: "lineas-de-iniciales-" + c.aula, "data-iniciales": "lineas", rows: 8, spellcheck: "false", autocomplete: "off", value: p.texto,
    oninput: function (ev) { p.texto = ev.target.value; if (p.vista) { p.vista = null; pintar(); } } });
  let vista = null;
  if (v) {
    vista = h("div", { "data-iniciales": "vista" }, [
      v.cambios.length ? h("div", { class: "tabla-ancha" }, h("table", { class: "tabla-de-iniciales" }, [
        h("thead", {}, h("tr", {}, [h("th", {}, "Usuario"), h("th", {}, "Antes"), h("th", {}, "Ahora")])),
        h("tbody", {}, v.cambios.map(function (x) {
          return h("tr", { "data-usuario": x.usuario }, [h("td", { class: "tecla" }, x.usuario), h("td", { class: "suave" }, x.noValian ? "no valían" : x.antes || "—"),
            h("td", {}, x.ahora ? [h("span", { class: "iniciales" }, x.ahora), x.pareceNombre ? [" ", h("span", { class: "etiqueta ojo", "data-iniciales": "nombre" }, "¿un nombre?")] : null] : h("span", { class: "etiqueta mal" }, "se quitan"))]);
        })),
      ])) : h("p", { "data-iniciales": "nada" }, "No cambia nada."),
      v.iguales ? h("p", { class: "suave" }, plural(v.iguales, "alumno se queda", "alumnos se quedan") + " igual.") : null,
      v.cambios.some(function (x) { return x.pareceNombre; }) ? banda("ojo", "Lo marcado con «¿un nombre?» parece un nombre o un apellido. Aquí van solo iniciales (por ejemplo, A.G.M.): así, si alguien ve el libro, no lee el nombre del niño. Corrígelo con «Seguir cambiando», o guárdalo si de verdad son sus iniciales.", { "data-iniciales": "aviso-nombre" }) : null,
      v.malas.length ? banda("ojo", [
        h("p", {}, plural(v.malas.length, "línea no se entiende y no se guarda:", "líneas no se entienden y no se guardan:")),
        h("ul", { "data-iniciales": "malas" }, v.malas.map(function (m) { return h("li", {}, "Línea " + m.linea + " («" + m.texto + "»): " + m.motivo); })),
      ]) : null,
      v.cambios.length ? h("div", { class: "botones" }, [
        boton("Sí, guardar " + plural(v.cambios.length, "cambio", "cambios"), function () {
          const cambios = v.cambios;
          ordenar("ponerIniciales", { aula: c.aula, lista: cambios.map(function (x) { return { usuario: x.usuario, iniciales: x.ahora }; }) }, function (r) {
            E.panelDeClase = null;
            decir("bien", "Clase " + c.grupo + ": " + [r.puestas ? plural(r.puestas, "alumno con iniciales nuevas", "alumnos con iniciales nuevas") : "", r.borradas ? plural(r.borradas, "alumno sin iniciales", "alumnos sin iniciales") : ""].filter(Boolean).join(" y ") + ". Las verás en «Alumnos y contraseñas», en «Quién ha jugado» y, al actualizar el resumen, en «Resumen» y «Para Séneca».");
          });
        }, "principal", { "data-accion": "guardar-iniciales", disabled: E.ocupada }),
        boton("Seguir cambiando", function () { p.vista = null; pintar(); }),
        boton("Cancelar", function () { E.panelDeClase = null; pintar(); }),
      ]) : h("div", { class: "botones" }, [
        boton("Seguir cambiando", function () { p.vista = null; pintar(); }),
        boton("Cancelar", function () { E.panelDeClase = null; pintar(); }),
      ]),
    ]);
  }
  const raras = (c.usuarios || []).filter(function (u) { return u.inicialesRaras; }).length;
  return h("div", { class: "ficha no-imprimir", "data-panel": "iniciales" }, [
    raras ? banda("ojo", "En el libro, " + plural(raras, "alumno tiene", "alumnos tienen") + " en la casilla de las iniciales algo que no son unas iniciales. No lo enseño ni lo imprimo. Escríbeselas en su línea (o déjala con el usuario solo para quitarlo).", { "data-iniciales": "raras" }) : null,
    h("label", { for: "lineas-de-iniciales-" + c.aula }, "Una línea por alumno: el usuario y sus iniciales"),
    caja,
    h("p", { class: "ayuda" }, "Escribe las iniciales detrás de cada usuario (por ejemplo, «ardilla-87 A.G.M.»), o borra todo y pega tus líneas desde tu llave. Una línea con el usuario solo le quita las iniciales. Solo letras, puntos y espacios, hasta 12. Solo las ves tú: los juegos no las reciben nunca."),
    v ? null : h("div", { class: "botones" }, [
      boton("Ver qué cambia", function () { p.vista = leerLineasDeIniciales(p.texto, c.usuarios); pintar(); }, "principal", { "data-accion": "ver-iniciales" }),
      boton("Cancelar", function () { E.panelDeClase = null; pintar(); }),
    ]),
    vista,
  ]);
}
function panelDeAnadir(c, p) {
  const mayor = mayorNumeroDeLista(c.usuarios);
  // Una clase dada de alta sin la lista (tiene alumnos y ninguno con número): no se sabe qué número les toca a los
  // que llegan. Empezar en el 1 le daría al nuevo el número del primero de la lista: hay que decirlo.
  const sinNumeros = !mayor && c.usuarios.some(function (u) { return u.estado !== "pantalla"; });
  // Lo que diga la casilla en cada momento (se lee al pulsar «Ver la lista», no solo al pintar).
  const desdeAhora = function () { return sinNumeros ? listaLimpia(String(p.desde === undefined || p.desde === null ? "" : p.desde)) || 0 : mayor + 1; };
  const desde = desdeAhora();
  function verLista() {
    const desde = desdeAhora();
    const lectura = leerListaDeClase(p.lista, { desde: desde || 1, yaEnLaClase: c.usuarios.map(function (u) { return u.iniciales; }) });
    const primera = lectura.personas[0];
    const falla = !lectura.personas.length ? "La lista no tiene ninguna línea con iniciales."
      : sinNumeros && !desde ? "Esta clase se dio de alta sin la lista: ningún alumno tiene número de lista. Escribe en «N.º de lista del primero que llega» su número en la lista de clase" + (primera && primera.escrito ? " (en la primera línea pone " + primera.escrito + ")" : "") + ". Si no lo sabes, usa «Crear sus tarjetas» (sin la lista)."
        : lectura.demasiadas ? "Son demasiados: de una vez se añaden entre 1 y 40, y el número de lista llega como mucho al 99." : "";
    p.vista = { lectura: lectura, falla: falla };
    pintar();
  }
  const v = p.vista;
  return h("div", { class: "ficha", "data-panel": "anadir" }, [
    h("div", { class: "campos" }, [
      h("div", {}, [h("label", { for: "cuantos-" + c.aula }, "¿Cuántos alumnos añado?"),
        h("input", { type: "number", id: "cuantos-" + c.aula, min: 1, max: 40, value: p.cuantos, oninput: function (ev) { p.cuantos = ev.target.value; } })]),
      boton("Crear sus tarjetas", function () {
        ordenar("anadirAlumnos", { aula: c.aula, cuantos: Number(p.cuantos) }, function (r) { E.tarjetas = Object.assign({ grupo: c.grupo, anadidos: true }, r); E.panelDeClase = null; });
      }, "principal", { disabled: E.ocupada, "data-accion": "crear-anadidos" }),
      boton("Cancelar", function () { E.panelDeClase = null; pintar(); }),
    ]),
    h("p", { class: "ayuda" }, "Para quien llega a mitad de curso también valen las tarjetas de reserva que sobraron al crear la clase."),
    h("label", { for: "anadir-lista" }, "O desde la lista de la clase: las iniciales de los que llegan, una por línea, en su orden de lista"),
    h("textarea", deSesion("anadir-lista", { rows: 4, spellcheck: "false", autocomplete: "off", class: "lista-de-clase", value: p.lista || "", placeholder: "A.G.M.\nL.R.S.",
      oninput: function (ev) { p.lista = ev.target.value; if (p.vista) { p.vista = null; pintar(); } } })),
    sinNumeros ? banda("ojo", "Esta clase se dio de alta sin la lista: ningún alumno tiene número de lista. Para que los que llegan lleven el suyo, di qué número de lista tiene el primero (el de su lista de clase); los demás siguen desde ahí.", deSesion("anadir-sin-numeros")) : null,
    sinNumeros ? h("div", { class: "campos" }, [h("div", {}, [h("label", { for: "anadir-desde" }, "N.º de lista del primero que llega"),
      h("input", deSesion("anadir-desde", { type: "number", min: 1, max: 99, value: p.desde || "", placeholder: "26",
        oninput: function (ev) { p.desde = ev.target.value; if (p.vista) { p.vista = null; pintar(); } } }))])]) : null,
    h("p", { class: "ayuda" }, (sinNumeros ? (desde ? "Su número de lista empieza en el " + desde + "." : "")
      : "Su número de lista sigue desde el " + desde + (desde > 1 ? " (el mayor de la clase es el " + (desde - 1) + ")" : "") + ".") + " Vale «A.G.M.» o «" + (desde || 1) + ". A.G.M.»: el número de delante se quita."),
    v ? vistaDeLaLista(v, "anadir", {
      titulo: "Se añaden " + plural(v.lectura.personas.length, "alumno", "alumnos") + " a la clase " + c.grupo,
      confirmar: "Sí, añadir " + plural(v.lectura.personas.length, "alumno", "alumnos"),
      alConfirmar: function () {
        ordenar("anadirAlumnos", Object.assign({ aula: c.aula, iniciales: v.lectura.personas.map(function (x) { return x.iniciales; }) }, sinNumeros ? { desde: v.lectura.personas[0].lista } : {}), function (r) {
          E.tarjetas = Object.assign({ grupo: c.grupo, anadidos: true }, r);
          E.panelDeClase = null;
        });
      },
      seguir: function () { p.vista = null; pintar(); },
      cancelar: function () { E.panelDeClase = null; pintar(); },
    }) : h("div", { class: "botones" }, [boton("Ver la lista", verLista, "", deSesion("anadir-ver", { disabled: E.ocupada }))]),
  ]);
}

// La vista previa de una lista de clase pegada: cada alumno con su número de lista y sus iniciales, y lo que conviene
// mirar antes de confirmar. «prefijo» es «alta» o «anadir» (para los nombres fijos de los botones).
function vistaDeLaLista(v, prefijo, como) {
  const l = v.lectura;
  if (v.falla) {
    return h("div", deSesion(prefijo + "-vista"), [
      banda("mal", v.falla, { id: prefijo + "-pega" }),
      h("div", { class: "botones" }, [boton("Seguir cambiando", como.seguir, "", deSesion(prefijo + "-seguir"))]),
    ]);
  }
  const lineasDe = function (ini) { return l.personas.filter(function (x) { return x.iniciales === ini; }).map(function (x) { return x.linea; }); };
  return h("div", deSesion(prefijo + "-vista"), [
    h("h3", {}, como.titulo),
    h("div", { class: "tabla-ancha" }, h("table", { class: "tabla-de-iniciales tabla-de-lista" }, [
      h("thead", {}, h("tr", {}, [h("th", { class: "num" }, "N.º de lista"), h("th", {}, "Iniciales"), h("th", {}, "Ojo")])),
      h("tbody", {}, l.personas.map(function (x) {
        const ojo = [];
        if (x.repetida) ojo.push(h("span", { class: "etiqueta ojo", "data-lista": "repetida" }, "repetidas"));
        if (x.pareceNombre) ojo.push(h("span", { class: "etiqueta ojo", "data-lista": "nombre" }, "¿un nombre?"));
        if (x.escrito !== null && x.escrito !== x.lista) ojo.push(h("span", { class: "etiqueta ojo", "data-lista": "descuadre" }, "ponía " + x.escrito));
        return h("tr", { "data-lista": x.lista }, [h("td", { class: "num" }, String(x.lista)), h("td", {}, h("span", { class: "iniciales" }, x.iniciales)), h("td", {}, ojo)]);
      })),
    ])),
    como.debajo || null,
    l.malas.length ? banda("ojo", [
      h("p", {}, plural(l.malas.length, "línea no vale y no se cuenta: no le doy número de lista.", "líneas no valen y no se cuentan: no les doy número de lista.") + " Si alguna es de un alumno, corrígela con «Seguir cambiando»: si no, los que van detrás quedarían con un número de lista de menos."),
      h("ul", { "data-lista": "malas" }, l.malas.map(function (m) { return h("li", {}, "Línea " + m.linea + " («" + m.texto + "»): " + m.motivo); })),
    ], { id: prefijo + "-malas" }) : null,
    l.repetidas.length ? banda("ojo", "Iniciales repetidas: " + l.repetidas.map(function (ini) { const ls = lineasDe(ini); return ini + (ls.length > 1 ? " (líneas " + ls.join(" y ") + ")" : " (ya hay otro alumno en la clase con ellas)"); }).join("; ") + ". Se pueden guardar así: el número de lista los distingue.", { id: prefijo + "-repetidas" }) : null,
    l.personas.some(function (x) { return x.pareceNombre; }) ? banda("ojo", "Lo marcado con «¿un nombre?» parece un nombre o un apellido. Aquí van solo iniciales (por ejemplo, A.G.M.): así, si alguien ve el libro, no lee el nombre del niño. Corrígelo con «Seguir cambiando», o sigue si de verdad son sus iniciales.", { id: prefijo + "-nombre" }) : null,
    l.descuadres.length ? banda("ojo", l.descuadres.map(function (d) { return "La línea " + d.linea + " ponía el número " + d.escrito + " y le toca el " + d.lista + "."; }).join(" ") + " Mira si falta una línea o sobra alguna por arriba.", { id: prefijo + "-descuadres" }) : null,
    como.preguntas || null,
    // Con avisos de la clase (ya existe, o el grupo no casa con el curso), el «Sí» de siempre se apaga: crearla así
    // pide otro botón, que hay que buscar a propósito. Un clic de costumbre no crea una clase repetida.
    h("div", { class: "botones" }, [
      boton(como.confirmar, como.alConfirmar, "principal", deSesion(prefijo + "-confirmar", { disabled: E.ocupada || !!como.preguntas })),
      boton("Seguir cambiando", como.seguir, "", deSesion(prefijo + "-seguir")),
      boton("Cancelar", como.cancelar, "", deSesion(prefijo + "-cancelar")),
      como.preguntas ? boton(como.deTodosModos, como.alConfirmar, "", deSesion(prefijo + "-de-todos-modos", { disabled: E.ocupada })) : null,
    ]),
  ]);
}
function panelDeEnlaces(c, p) {
  const r = p.resultado;
  function bloque(id, titulo, ayuda, texto) {
    const dicho = h("span", { class: "suave", role: "status" });
    return h("div", { class: "enlace" }, [
      h("label", { for: id }, titulo),
      h("textarea", { id: id, readonly: true, rows: 2, value: texto, onfocus: function (ev) { ev.target.select(); } }),
      h("div", { class: "botones" }, [boton("Copiar", function () { copiar(texto, function (ok) { dicho.textContent = ok ? "Copiado." : "No he podido copiarlo solo: está seleccionado, pulsa Ctrl+C."; }); }, "pequeno"), dicho]),
      h("p", { class: "ayuda" }, ayuda),
    ]);
  }
  const pega = h("p", { class: "banda mal", role: "alert", hidden: true, "data-pega": "enlaces" });
  return h("div", { class: "ficha" }, [
    h("div", { class: "campos" }, [
      h("div", { estilo: "flex:1 1 320px" }, [h("label", { for: "puerta-" + c.aula }, "Dirección de la puerta (termina en /exec)"),
        h("input", { type: "url", id: "puerta-" + c.aula, estilo: "width:100%", value: p.puerta, placeholder: "https://script.google.com/macros/s/…/exec", oninput: function (ev) { p.puerta = ev.target.value.trim(); } })]),
      h("div", { estilo: "flex:1 1 320px" }, [h("label", { for: "juego-" + c.aula }, "Dirección del juego (la página que abren los alumnos)"),
        h("input", { type: "url", id: "juego-" + c.aula, estilo: "width:100%", value: p.juego, placeholder: "https://…github.io/…/", oninput: function (ev) { p.juego = ev.target.value.trim(); } })]),
    ]),
    h("p", { class: "ayuda" }, "La dirección de la puerta es la que copiaste al implementar el programa. Comprueba que es esa y no otra antes de sacar los enlaces. Cada juego tiene sus dos enlaces: repite esto con la dirección de cada juego."),
    pega,
    h("div", { class: "botones" }, [
      boton("Sacar los dos enlaces", function () {
        const falla = !esPuertaDeAlumnos(p.puerta) ? (/\/dev$/.test(p.puerta)
          ? "Esa dirección termina en /dev: es la de pruebas del editor de Google y solo te funciona a ti. Pega la que termina en /exec (Implementar → Gestionar implementaciones)."
          : "Pega la dirección de la puerta entera: empieza por https:// y termina en /exec.")
          : !/^https?:\/\/\S+$/.test(p.juego) ? "Pega la dirección del juego: la página que abren los alumnos, que empieza por https://." : "";
        pega.hidden = !falla;
        pega.textContent = falla;
        if (falla) return;
        E.juegoDeEnlaces = p.juego;
        E.puerta = p.puerta;
        ordenar("enlacesDeClase", { aula: c.aula, puerta: p.puerta, juego: p.juego }, function (res) { p.resultado = res; });
      }, "principal", { disabled: E.ocupada, "data-accion": "sacar-enlaces" }),
      boton("Cerrar", function () { E.panelDeClase = null; pintar(); }),
    ]),
    r ? h("div", { id: "enlaces" }, [
      bloque("enlace-aula", "Enlace del aula", "No se le da a nadie. Lo abres tú una vez en cada dispositivo del aula. Lleva la credencial: lo que se haga con él cuenta como hecho en clase.", r.delAula),
      bloque("enlace-familias", "Enlace para familias", "Se manda solo por el canal oficial del centro. Lo que se juegue con él cuenta como hecho en casa.", r.paraFamilias),
      h("p", {}, ["La puerta termina en ", h("b", { class: "tecla" }, "…" + r.finalDeLaPuerta), ". Son las letras que el juego enseña al conectar un dispositivo y las que van en las tarjetas."]),
    ]) : null,
  ]);
}
const NUEVA = { grupo: "", curso: "", alumnos: "", reserva: 2, lista: "", vista: null, pega: "" };
function formularioDeClaseNueva(primera) {
  // Cualquier cambio en el formulario deja vieja la vista previa de la lista.
  function cambiado() { if (NUEVA.vista) { NUEVA.vista = null; pintar(); } }
  function decirPega(texto) { NUEVA.pega = texto; pintar(); }
  function datosDeLaClase() {
    return { grupo: NUEVA.grupo, curso: Number(NUEVA.curso), reserva: Number(NUEVA.reserva), confirmada: true };
  }
  function crear() {
    // Con la lista de la clase escrita, el camino es el de la lista: primero se ve.
    if (String(NUEVA.lista || "").trim()) { verLista(); return; }
    const falla = pegaDeClaseNueva(NUEVA);
    if (falla) { decirPega(falla); return; }
    NUEVA.pega = "";
    // Una clase que ya existe, o un grupo que no casa con el curso: se pregunta antes de crear nada.
    const avisos = avisosDeClaseNueva(NUEVA, E.libro.clases);
    if (avisos.length && !confirmada) { E.avisosDeClase = avisos; pintar(); return; }
    E.avisosDeClase = null;
    ordenar("nuevaClase", Object.assign(datosDeLaClase(), { alumnos: Number(NUEVA.alumnos) }), terminar);
  }
  function terminar(r) {
    E.tarjetas = r;
    E.aula = r.aula;
    NUEVA.grupo = ""; NUEVA.curso = ""; NUEVA.alumnos = ""; NUEVA.lista = ""; NUEVA.vista = null; NUEVA.pega = "";
  }
  function verLista() {
    E.avisosDeClase = null;
    const lectura = leerListaDeClase(NUEVA.lista, { desde: 1 }), n = lectura.personas.length;
    let falla = !n ? "La lista no tiene ninguna línea con iniciales." : pegaDeClaseNueva(Object.assign({}, NUEVA, { alumnos: n }));
    if (!falla && String(NUEVA.alumnos).trim() !== "" && Number(NUEVA.alumnos) !== n) {
      falla = "La lista tiene " + plural(n, "alumno", "alumnos") + " y en «¿Cuántos alumnos?» pone " + String(NUEVA.alumnos).trim().slice(0, 6) + ". Borra ese número o corrígelo.";
    }
    NUEVA.pega = "";
    NUEVA.vista = { lectura: lectura, falla: falla, avisos: falla ? [] : avisosDeClaseNueva(NUEVA, E.libro.clases) };
    pintar();
  }
  let confirmada = false;
  const pregunta = E.avisosDeClase ? banda("ojo", [
    E.avisosDeClase.map(function (a) { return h("p", {}, a); }),
    h("div", { class: "botones" }, [
      boton("Sí, crear la clase de todos modos", function () { confirmada = true; crear(); }, "principal", { id: "confirmar-clase", disabled: E.ocupada }),
      boton("No", function () { E.avisosDeClase = null; pintar(); }, "", { id: "no-crear-clase" }),
    ]),
  ], { id: "avisos-de-clase" }) : null;
  const v = NUEVA.vista, reserva = Number(NUEVA.reserva) || 0, grupoLeido = String(NUEVA.grupo || "").toUpperCase().normalize("NFD").replace(/[^A-Z0-9]/g, "").slice(0, 8);
  const vista = v ? vistaDeLaLista(v, "alta", {
    titulo: "Vista previa: " + plural(v.lectura.personas.length, "alumno", "alumnos") + " de la clase " + grupoLeido + (NUEVA.curso ? " (" + NUEVA.curso + ".º)" : ""),
    debajo: h("p", { class: "suave" }, "Además: " + (reserva ? plural(reserva, "tarjeta de reserva", "tarjetas de reserva") + " (sin iniciales ni número de lista) y " : "") + "la tarjeta de la pantalla de la clase."),
    preguntas: v.avisos && v.avisos.length ? banda("ojo", v.avisos.map(function (a) { return h("p", {}, a); })
      .concat([h("p", {}, "Por eso «Sí, crear la clase» está apagado. Si no la quieres así, «Seguir cambiando» o «Cancelar». Si de verdad la quieres así, «Crear la clase de todos modos».")]), deSesion("alta-avisos")) : null,
    confirmar: "Sí, crear la clase con " + plural(v.lectura.personas.length, "alumno", "alumnos"),
    deTodosModos: "Crear la clase de todos modos",
    alConfirmar: function () {
      ordenar("nuevaClase", Object.assign(datosDeLaClase(), { iniciales: v.lectura.personas.map(function (x) { return x.iniciales; }) }), terminar);
    },
    seguir: function () { NUEVA.vista = null; pintar(); },
    cancelar: function () { NUEVA.vista = null; NUEVA.lista = ""; pintar(); },
  }) : null;
  return h("div", { class: "caja no-imprimir", id: "clase-nueva" }, [
    h("h2", {}, primera ? "Dar de alta tu primera clase" : "Dar de alta otra clase"),
    h("p", {}, "Hace falta el grupo, el curso y cuántos alumnos son, o su lista. El programa inventa un usuario y una contraseña para cada uno y te da las tarjetas para imprimir y recortar."),
    h("div", { class: "campos" }, [
      h("div", {}, [h("label", { for: "alta-grupo" }, "Grupo"),
        h("input", deSesion("alta-grupo", { type: "text", size: 8, maxlength: 8, value: NUEVA.grupo, placeholder: "5B", autocomplete: "off", oninput: function (ev) { NUEVA.grupo = ev.target.value; cambiado(); } }))]),
      h("div", {}, [h("label", { for: "alta-curso" }, "Curso"),
        h("select", deSesion("alta-curso", { onchange: function (ev) { NUEVA.curso = ev.target.value; cambiado(); } }),
          [h("option", { value: "" }, "Elige…")].concat([1, 2, 3, 4, 5, 6].map(function (n) { return h("option", { value: n, selected: String(NUEVA.curso) === String(n) }, n + ".º"); })))]),
      h("div", {}, [h("label", { for: "alta-alumnos" }, "¿Cuántos alumnos?"),
        h("input", deSesion("alta-alumnos", { type: "number", min: 1, max: 40, value: NUEVA.alumnos, placeholder: "25", oninput: function (ev) { NUEVA.alumnos = ev.target.value; cambiado(); } }))]),
      h("div", {}, [h("label", { for: "alta-reserva" }, "Tarjetas de reserva"),
        h("input", deSesion("alta-reserva", { type: "number", min: 0, max: 5, value: NUEVA.reserva, oninput: function (ev) { NUEVA.reserva = ev.target.value; cambiado(); } }))]),
      boton(E.ocupada ? "Creando…" : "Crear la clase y sus tarjetas", crear, "principal", { id: "crear-clase", disabled: E.ocupada || !!v }),
    ]),
    NUEVA.pega ? h("p", { class: "banda mal", role: "alert", id: "pega-de-clase" }, NUEVA.pega) : null,
    pregunta,
    h("div", { class: "lista-de-la-clase" }, [
      h("label", { for: "alta-lista" }, "Lista de la clase (si la tienes): las iniciales de cada alumno, una por línea, en el orden de la lista"),
      h("textarea", deSesion("alta-lista", { rows: 7, spellcheck: "false", autocomplete: "off", class: "lista-de-clase", value: NUEVA.lista, placeholder: "A.G.M.\nL.R.S.\nM.P.",
        oninput: function (ev) { NUEVA.lista = ev.target.value; cambiado(); } })),
      h("p", { class: "ayuda" }, "Con la lista, cada alumno sale ya con sus iniciales y su número de lista (el primero es el 1), y la tarjeta 1 es la del número 1. Vale «A.G.M.», «1. A.G.M.» o «1 A.G.M.»: el número de delante se quita. Solo iniciales, nunca el nombre. No hace falta rellenar «¿Cuántos alumnos?»."),
      v ? null : h("div", { class: "botones" }, [boton("Ver la lista", verLista, "", deSesion("alta-ver", { disabled: E.ocupada }))]),
      vista,
    ]),
    h("p", { class: "ayuda" }, "Sin nombres de alumnos ni del colegio: el nombre de cada niño lo escribes tú a mano en el papel, no aquí. Si no pegas la lista, después le puedes poner a cada usuario sus iniciales con «Poner iniciales» (solo las ves tú). El grupo tiene que ser un grupo-clase entero, nunca un grupo de apoyo o de refuerzo. Para probar, llama al grupo PRUEBA. Con alumnado real, solo con el permiso de la dirección y la nota a las familias ya hechos."),
  ]);
}

/* ── Las tarjetas: se enseñan una sola vez ────────────────────── */
function vistaDeTarjetas() {
  const t = E.tarjetas, grupo = t.grupo || String(t.aula).split("-")[0];
  const dicho = h("p", { class: "suave", role: "status", id: "dicho-llave" });
  const conClave = h("input", { type: "checkbox", id: "con-clave" });
  // Las iniciales y el número de lista que ya tengan (con «Tarjetas nuevas para toda la clase» los usuarios son los
  // de antes; con el alta desde la lista, vienen en la respuesta): van en la línea «Es de:» de la tarjeta y en la hoja
  // del maestro.
  const deLaClase = {};
  ((E.libro.clases || []).filter(function (c) { return c.aula === t.aula; })[0] || { usuarios: [] }).usuarios.forEach(function (u) { deLaClase[u.usuario] = u; });
  const como = titulosDeTarjetas(Object.assign({}, t, { conLista: t.tarjetas.some(function (x) { return x.lista || (deLaClase[x.usuario] || {}).lista; }) }));
  const todas = t.tarjetas.map(function (x, i) {
    const u = deLaClase[x.usuario] || {};
    return { titulo: como.titulos[i], usuario: x.usuario, clave: x.clave, iniciales: x.iniciales || u.iniciales || "", lista: x.lista || u.lista || "" };
  });
  const conIniciales = todas.some(function (x) { return x.iniciales; });
  // Con números de lista, las tarjetas y la hoja del maestro van por número de lista (las que no tienen, detrás, en su orden).
  const conLista = todas.some(function (x) { return x.lista; });
  if (conLista && !como.numeradas) {
    todas.forEach(function (x, i) { x.puesto = i; });
    todas.sort(function (a, b) { const la = a.lista || Infinity, lb = b.lista || Infinity; return la !== lb ? (la < lb ? -1 : 1) : a.puesto - b.puesto; });
  }
  // Para leer «Quién ha jugado» con la hoja de papel en la mano: los mismos usuarios, por orden alfabético, con su número de tarjeta.
  const porUsuario = como.numeradas ? t.tarjetas.slice().sort(function (a, b) { return a.usuario < b.usuario ? -1 : 1; }) : [];
  if (t.pantalla) todas.push({ titulo: "Pantalla de la clase", usuario: t.pantalla.usuario, clave: t.pantalla.clave, pantalla: true });
  function imprimir(cual) { return function () { document.body.setAttribute("data-imprimir", cual); window.print(); }; }
  const hoja = h("div", { class: "hoja-de-tarjetas" + (E.conLinea ? "" : " sin-linea"), id: "hoja-de-tarjetas" }, [
    h("div", { class: "tarjetas", id: "tarjetas" }, todas.map(function (x) {
      return h("div", { class: "tarjeta" }, [
        h("div", { class: "arriba" }, [h("span", {}, x.titulo), h("span", {}, "Clase " + grupo)]),
        h("p", { class: "dato" }, [h("span", {}, "Usuario"), h("b", { class: "t-usuario" }, x.usuario)]),
        h("p", { class: "dato" }, [h("span", {}, "Contraseña"), h("b", { class: "t-clave" }, x.clave)]),
        h("div", { class: "mano" }, [x.pantalla ? "Para la pizarra digital" : "Es de:", x.lista ? h("b", { class: "t-lista" }, "n.º " + x.lista) : null, x.pantalla ? null : h("i", { class: "t-iniciales" }, x.iniciales)]),
        h("p", { class: "pie" }, [x.pantalla ? "Solo sirve para lo que se juega en la pizarra." : "No se la enseñes a nadie. Si la pierdes, díselo a tu maestro.", h("span", { class: "t-puerta" })]),
      ]);
    })),
    h("div", { class: "copia-del-maestro", id: "copia-del-maestro" }, [
      h("h3", {}, "Hoja del maestro · clase " + grupo + " (código " + t.aula + ")" + (t.anadidos ? " · alumnos añadidos" : "") + " · " + diaLeido(E.libro.hoy) + " de " + String(E.libro.hoy).slice(0, 4)),
      // En un móvil la tabla no cabe: se desliza de lado dentro de su caja (al imprimir, en A4, cabe entera).
      h("div", { class: "tabla-ancha" }, h("table", {}, [
        h("thead", {}, h("tr", {}, [como.numeradas ? h("th", {}, "Tarjeta") : null, conLista ? h("th", {}, "N.º de lista") : null, h("th", {}, "Usuario"), conIniciales ? h("th", {}, "Iniciales") : null, h("th", {}, "Contraseña"), h("th", {}, conLista ? "Nombre (a mano)" : "N.º de lista o nombre (a mano)")])),
        h("tbody", {}, todas.map(function (x) {
          return h("tr", {}, [como.numeradas ? h("td", {}, x.titulo) : null, conLista ? h("td", { class: "h-lista" }, x.lista ? String(x.lista) : "") : null, h("td", { class: "tecla" }, x.usuario), conIniciales ? h("td", { class: "h-iniciales" }, x.iniciales) : null, h("td", { class: "tecla" }, x.clave), h("td", { class: "a-mano" }, x.pantalla ? "pizarra digital" : "")]);
        })),
      ])),
      h("p", { id: "pie-de-la-hoja" }, como.pie),
      porUsuario.length ? h("div", { class: "indice-por-usuario", id: "indice-por-usuario" }, [
        h("h4", {}, "Los mismos usuarios, por orden alfabético (para buscar a quien veas en la página)"),
        h("ol", {}, porUsuario.map(function (x) { return h("li", {}, [h("span", { class: "tecla" }, x.usuario), (x.iniciales || (deLaClase[x.usuario] || {}).iniciales) ? " " + (x.iniciales || deLaClase[x.usuario].iniciales) : "", " → tarjeta " + x.tarjeta]); })),
      ]) : null,
    ]),
  ]);
  // Las últimas letras de la puerta van en cada tarjeta. Se pintan aparte para poder cambiarlas al escribir la dirección.
  const dichoPuerta = h("p", { class: "ayuda", id: "dicho-puerta" });
  function pintarPuerta() {
    const letras = finalDeLaPuerta(E.puerta);
    [].forEach.call(hoja.querySelectorAll(".t-puerta"), function (e) { e.textContent = letras ? " Puerta: …" + letras : ""; });
    dichoPuerta.textContent = letras ? "En cada tarjeta saldrá «Puerta: …" + letras + "»: son las letras que el juego enseña al conectar un dispositivo."
      : /\/dev$/.test(E.puerta) ? "Esa dirección termina en /dev: es la de pruebas del editor y lleva otras letras. Pega la que termina en /exec."
        : "Sin la dirección de la puerta, las tarjetas salen sin esas letras. Valen igual.";
  }
  pintarPuerta();
  return h("div", { id: "vista-de-tarjetas" }, [
    h("div", { class: "caja no-imprimir" }, [
      h("h2", {}, "Tarjetas de la clase " + grupo + (t.anadidos ? " (alumnos añadidos)" : "")),
      banda("ojo", [
        h("p", {}, [h("b", {}, "Esta página se enseña una sola vez."), " El libro solo guarda la huella de cada contraseña y no puede volver a enseñarlas. Imprime ahora las tarjetas y tu copia, en el centro, y no guardes la página como archivo."]),
        como.aviso ? h("p", { id: "aviso-sin-numero" }, [h("b", {}, conLista ? "Por número de lista. " : como.soloClaves ? "Reparte por usuario, no por número. " : "Sin número. "), como.aviso]) : null,
      ]),
      h("div", { class: "botones" }, [
        boton("Imprimir tarjetas", imprimir("tarjetas"), "principal", { id: "imprimir-tarjetas" }),
        boton("Imprimir hoja del maestro", imprimir("maestro"), "principal", { id: "imprimir-maestro" }),
        boton("Copiar para la llave", function () {
          copiar(textoParaLaLlave(t.tarjetas, t.aula, conClave.checked), function (ok) {
            dicho.textContent = ok ? "Copiado: tarjeta, usuario y aula" + (conClave.checked ? ", y contraseña" : "") + ". Pégalo en una hoja de cálculo tuya que no sea este libro (o usa la hoja del maestro en papel)." + (como.numeradas ? "" : " La columna de la tarjeta va vacía: estas tarjetas no llevan número.")
              : "No he podido copiarlo solo: está seleccionado abajo, pulsa Ctrl+C. O usa la hoja del maestro.";
          });
        }, "", { id: "copiar-llave" }),
        h("label", { class: "casilla", for: "con-clave" }, [conClave, "con la contraseña (quedará escrita donde lo pegues)"]),
      ]),
      dicho,
      h("label", { class: "casilla", for: "con-linea" }, [
        h("input", { type: "checkbox", id: "con-linea", checked: E.conLinea, onchange: function (ev) { E.conLinea = ev.target.checked; hoja.className = "hoja-de-tarjetas" + (E.conLinea ? "" : " sin-linea"); } }),
        "Dejar en cada tarjeta una línea para escribir a mano de quién es",
      ]),
      h("div", { estilo: "margin-top:10px" }, [
        h("label", { for: "puerta-de-tarjetas" }, "Dirección de la puerta (la que copiaste al implementar; termina en /exec)"),
        h("input", { type: "url", id: "puerta-de-tarjetas", estilo: "width:100%", value: E.puerta, placeholder: "https://script.google.com/macros/s/…/exec",
          oninput: function (ev) { E.puerta = ev.target.value.trim(); pintarPuerta(); } }),
        dichoPuerta,
      ]),
      h("p", { class: "ayuda" }, plural(todas.length, "tarjeta", "tarjetas") + ": diez por hoja, para recortar por las líneas de puntos. Si el cuadro no te deja imprimir, usa «Copiar para la llave» con la contraseña y pégalo en una hoja tuya, o apúntalas a mano antes de cerrar."),
      E.cerrarTarjetas
        ? banda("mal", [
          h("p", {}, "Si cierras sin haberlas impreso o copiado, las contraseñas se pierden y habrá que generar otras con «Tarjetas nuevas para toda la clase». ¿Las tienes ya?"),
          h("div", { class: "botones" }, [
            boton("Sí, ya las tengo: cerrar", function () { E.tarjetas = null; E.cerrarTarjetas = false; E.pestana = "clases"; pintar(); }, "peligro principal", { id: "confirmar-cerrar-tarjetas" }),
            boton("No, vuelvo a las tarjetas", function () { E.cerrarTarjetas = false; pintar(); }),
          ]),
        ])
        : h("div", { class: "botones" }, [boton("He terminado con las tarjetas", function () { E.cerrarTarjetas = true; pintar(); }, "", { id: "cerrar-tarjetas" })]),
    ]),
    hoja,
  ]);
}

/* ── Pestaña «Quién ha jugado» ────────────────────────────────── */
function pestanaJugado() {
  const clase = claseElegida();
  if (!clase) return sinClases();
  const hoy = E.libro.hoy;
  const alumnos = clase.usuarios.filter(function (u) { return u.estado !== "baja"; }).slice().sort(function (a, b) {
    // Primero quien lleva más tiempo sin jugar; la pantalla, al final.
    if ((a.estado === "pantalla") !== (b.estado === "pantalla")) return a.estado === "pantalla" ? 1 : -1;
    if (a.ultimoDia !== b.ultimoDia) return a.ultimoDia < b.ultimoDia ? -1 : 1;
    return a.usuario < b.usuario ? -1 : 1;
  });
  const avisos = E.libro.avisos.filter(function (a) { return !a.aula || a.aula === clase.aula; }).slice(0, 8);
  // Las iniciales las pone la página junto al usuario de cada aviso: en la pestaña «Avisos» del libro no están.
  const porUsuario = {};
  clase.usuarios.forEach(function (u) { porUsuario[u.usuario] = u; });
  return h("div", {}, [
    h("div", { class: "caja" }, [
      h("h2", {}, ["Quién ha jugado · clase " + clase.grupo, h("small", {}, "hoy es " + diaLeido(hoy))]),
      elegirClase(),
      h("div", { class: "cifras", id: "cifras" }, [
        h("div", { class: "cifra", id: "cifra-hoy" }, [h("b", {}, clase.hanJugadoHoy + " de " + clase.alumnos), "han jugado hoy"]),
        h("div", { class: "cifra", id: "cifra-semana" }, [h("b", {}, clase.hanJugadoEstaSemana + " de " + clase.alumnos), "en los últimos 7 días"]),
        h("div", { class: "cifra", id: "cifra-nunca" }, [h("b", {}, String(clase.nuncaHanJugado)), "todavía no han entrado"]),
      ]),
      clase.reservaSinRepartir ? h("p", { class: "suave", id: "nota-de-reserva" }, "Aparte hay " + plural(clase.reservaSinRepartir, "tarjeta de reserva", "tarjetas de reserva") + " sin estrenar: no cuentan como alumnos. Si se la das a alguien, empieza a contar en cuanto entre.") : null,
      h("div", { class: "tabla-ancha" }, h("table", { id: "tabla-de-juego" }, [
        h("thead", {}, h("tr", {}, [h("th", {}, "Usuario"), h("th", {}, "Última vez"), h("th", {}, "Dónde"), h("th", {}, "Último guardado de hoy"), h("th", { class: "num" }, "Días (7 días)"), h("th", { class: "num" }, "Minutos en el aula (7 días)"), h("th", {}, "Juegos (30 días)")])),
        h("tbody", {}, alumnos.map(function (u) {
          return h("tr", { class: u.ultimoDia ? "" : "sin-jugar", "data-usuario": u.usuario }, [
            h("td", {}, [nombreDeUsuario(u.usuario), " ", inicialesDe(u), " ", etiquetasDe(u)]),
            h("td", { class: "ultima" }, haceCuanto(u.ultimoDia, hoy)),
            h("td", {}, u.ultimoDia ? (u.ultimoDonde === "aula" ? "en el aula" : "en casa") : ""),
            h("td", { class: "guardado-hoy" }, u.guardadoHoy ? "a las " + u.guardadoHoy : ""),
            h("td", { class: "num" }, u.dias7 || ""),
            h("td", { class: "num" }, u.minutos7 || ""),
            h("td", {}, u.juegos.map(nombreDeJuego).join(", ")),
          ]);
        })),
      ])),
      h("p", { class: "ayuda", id: "ayuda-del-timbre" }, "Al final de la clase, pulsa «Actualizar» y mira la columna «Último guardado de hoy»: es la hora a la que llegó al libro lo último de cada uno desde el aula. Quien haya jugado y tenga una hora de hace varios minutos, o ninguna, puede tener algo sin subir: que no cierre hasta que su pantalla diga «Guardado ✔» o «Todo guardado ✔ Ya puedes cerrar»."),
      h("p", { class: "ayuda" }, "Sale de la pestaña «Sesiones» del libro. De lo que se juega en casa solo se guarda el día: ni minutos ni hora. Quién es cada usuario lo dicen sus iniciales, si las has puesto, o tu llave. Las notas están en las pestañas «Notas», «Resumen» y «Para Séneca» del libro."),
    ]),
    h("div", { class: "caja" }, [
      h("h2", {}, "Avisos recientes del programa"),
      avisos.length ? h("div", { class: "tabla-ancha" }, h("table", { id: "avisos" }, [
        h("thead", {}, h("tr", {}, [h("th", {}, "Día"), h("th", {}, "Usuario"), h("th", {}, "Qué ha pasado"), h("th", { class: "num" }, "Veces")])),
        h("tbody", {}, avisos.map(function (a) {
          return h("tr", {}, [h("td", {}, diaLeido(a.fecha)), h("td", {}, [nombreDeUsuario(a.usuario), " ", inicialesDe(porUsuario[a.usuario])]), h("td", {}, a.detalle + (a.juego ? " (" + nombreDeJuego(a.juego) + ")" : "")), h("td", { class: "num" }, a.veces)]);
        })),
      ])) : h("p", { class: "suave" }, "No hay avisos de esta clase. Aquí salen los bloqueos por contraseñas falladas y lo que el programa no ha querido guardar."),
    ]),
  ]);
}

/* ── Pestaña «Fin de curso» ───────────────────────────────────── */
function pestanaFin() {
  const estado = E.libro.estado, cerrado = !!estado.cerrado;
  const confirma = h("input", { type: "text", id: "confirmar-cierre", size: 10, value: E.cierre, autocomplete: "off", placeholder: "CERRAR" });
  const botonCerrar = boton("Cerrar el curso", function () {
    ordenar("cerrarCurso", {}, function () { E.cierre = ""; decir("bien", "Curso cerrado. Ahora sigue los pasos de abajo, del 3 en adelante, para borrarlo."); });
  }, "peligro principal", { id: "cerrar-curso", disabled: E.ocupada || E.cierre.trim().toUpperCase() !== "CERRAR" });
  confirma.addEventListener("input", function (ev) { E.cierre = ev.target.value; botonCerrar.disabled = E.ocupada || E.cierre.trim().toUpperCase() !== "CERRAR"; });
  return h("div", {}, [
    h("div", { class: "caja" }, [
      h("h2", {}, ["Cerrar el curso", h("span", { class: "etiqueta " + (cerrado ? "mal" : "bien"), id: "estado-del-curso" }, cerrado ? "cerrado" : "abierto")]),
      cerrado
        ? h("div", {}, [
          h("p", {}, "El curso está cerrado: la puerta no admite entradas ni envíos, y cada dispositivo borra lo que tenga del cuaderno la próxima vez que abra un juego. Si lo vuelves a abrir, en cada dispositivo que se haya encendido mientras tanto habrá que abrir otra vez el enlace del aula."),
          h("div", { class: "botones no-imprimir" }, [boton("Lo he cerrado por error: volver a abrirlo", function () {
            ordenar("cerrarCurso", { abrir: true }, function () { decir("bien", "Curso abierto otra vez. Lo que los dispositivos ya hubieran borrado no vuelve: en cada dispositivo que se haya encendido mientras estaba cerrado, abre otra vez el enlace del aula."); });
          }, "", { id: "abrir-curso", disabled: E.ocupada })]),
        ])
        : h("div", { class: "no-imprimir" }, [
          h("p", {}, "Al cerrar, la puerta deja de admitir nada y los dispositivos, al saberlo, borran lo que tengan del cuaderno. Hazlo cuando las notas estén ya en Séneca. Para confirmar, escribe CERRAR."),
          h("div", { class: "campos" }, [h("div", {}, [h("label", { for: "confirmar-cierre" }, "Escribe CERRAR"), confirma]), botonCerrar]),
        ]),
    ]),
    h("div", { class: "caja" }, [
      h("h2", {}, "Borrar el curso: los siete pasos"),
      h("p", {}, "Esta página no puede borrar el libro: el programa solo tiene permiso para tocar sus pestañas, y borrar filas no basta porque Google guarda el historial de versiones. Borrar un curso es borrar el libro entero, a mano:"),
      h("ol", { class: "pasos", id: "pasos-de-borrado" }, PASOS_PARA_BORRAR_EL_CURSO.map(function (p) { return h("li", { "data-paso": p.id }, p.texto); })),
      h("p", { class: "ayuda" }, "Fecha prevista para el borrado de este curso: " + (diaLeido(estado.fin) || estado.fin) + " de " + String(estado.fin).slice(0, 4) + ". En septiembre: libro nuevo, programa pegado, clases, tarjetas y enlaces nuevos."),
    ]),
    h("div", { class: "caja no-imprimir" }, [
      h("h2", {}, "Cambiar la fecha de fin de curso"),
      h("p", { id: "para-que-sirve-el-fin" }, "Ahora es el " + (diaLeido(estado.fin) || estado.fin) + " de " + String(estado.fin).slice(0, 4) + ". Ese día el programa empieza a recordarte que toca cerrar el curso y borrar el libro. Los dispositivos no borran nada por la fecha: solo borran lo suyo cuando tú cierras el curso. Si la fecha está mal, corrígela aquí."),
      h("div", { class: "campos" }, [
        h("div", {}, [h("label", { for: "fin-nuevo" }, "Fecha nueva, como 30/09/" + String(estado.fin).slice(0, 4)),
          h("input", { type: "text", id: "fin-nuevo", size: 12, value: E.finNuevo, autocomplete: "off", placeholder: "30/09/" + String(estado.fin).slice(0, 4), oninput: function (ev) { E.finNuevo = ev.target.value; } })]),
        boton("Cambiar la fecha", function () { cambiarFin(false); }, "", { id: "cambiar-fin", disabled: E.ocupada }),
      ]),
      // Una fecha a menos de un mes es casi siempre un error al teclear: el programa la pregunta antes de guardarla.
      E.finPorConfirmar ? banda("ojo", [
        h("p", { id: "pregunta-fin" }, E.finPorConfirmar),
        h("div", { class: "botones" }, [
          boton("Sí, es esa fecha", function () { cambiarFin(true); }, "principal", { id: "confirmar-fin", disabled: E.ocupada }),
          boton("No", function () { E.finPorConfirmar = ""; pintar(); }, "", { id: "no-cambiar-fin" }),
        ]),
      ]) : null,
    ]),
    h("div", { class: "caja no-imprimir" }, [
      h("h2", {}, "Emergencia: cerrar todas las sesiones"),
      h("p", {}, "Todos los permisos repartidos dejan de valer al instante: quien esté dentro tendrá que volver a entrar con su contraseña, y lo que tuviera pendiente esperará a que lo haga. No borra nada."),
      E.confirmarSesiones
        ? h("div", { class: "botones" }, [
          boton("Sí, cerrar todas las sesiones", function () {
            E.confirmarSesiones = false;
            ordenar("cerrarSesiones", {}, function () { decir("bien", "Hecho. Todos los pases y resguardos han dejado de valer."); });
          }, "peligro principal", { id: "confirmar-sesiones", disabled: E.ocupada }),
          boton("No", function () { E.confirmarSesiones = false; pintar(); }),
        ])
        : h("div", { class: "botones" }, [boton("Cerrar todas las sesiones", function () { E.confirmarSesiones = true; pintar(); }, "peligro", { id: "cerrar-sesiones" })]),
    ]),
  ]);
}

function cambiarFin(confirmada) {
  E.finPorConfirmar = "";
  ordenar("cambiarFin", { fin: E.finNuevo, confirmada: confirmada }, function (r) {
    E.finNuevo = "";
    decir("bien", "Fecha de fin de curso: " + diaLeido(r.fin) + " de " + String(r.fin).slice(0, 4) + ". Ese día el programa te recordará que toca cerrar el curso.");
  }, function (err) {
    if (!/¿Es de verdad esa\?/.test(err.message)) return false;
    E.finPorConfirmar = err.message;
    return true;
  });
}

/* ── Pantallas enteras ────────────────────────────────────────── */
function sinConexion() {
  return h("div", { class: "caja", id: "sin-conexion" }, [
    h("h2", {}, "Esta página se abre desde tu libro de Google"),
    h("p", {}, "La página del maestro no tiene usuario ni contraseña, a propósito: así no existe ninguna clave de maestro que alguien pueda robar. Quien entra es quien abre el libro del cuaderno con su cuenta de Google."),
    h("ol", { class: "pasos" }, [
      h("li", {}, "Abre en un ordenador el libro «Cuaderno» de este curso."),
      h("li", {}, "Arriba, en los menús, pulsa «Cuaderno» y después «Abrir la página del maestro»."),
      h("li", {}, "Si esa línea no aparece en el menú, falta pegar el segundo archivo: sigue el paso 3 del apartado 2 de la guía de montaje (GUIA-DE-MONTAJE.md) y recarga la hoja."),
    ]),
    h("p", {}, "También se abre en una pestaña normal, con tu marcador «Cuaderno · maestro» (la dirección de la implementación «Página del maestro», que solo te funciona a ti). Esa dirección no se le da a nadie."),
    h("p", { class: "ayuda" }, "Para probarla sin Google: arranca el servidor de pruebas y abre esta misma página con «?pruebas=http://127.0.0.1:8787» al final de la dirección."),
  ]);
}
function sinPreparar() {
  return h("div", { class: "caja", id: "sin-preparar" }, [
    h("h2", {}, "Este libro todavía no está preparado"),
    h("p", {}, "Cierra esta página, pulsa en el menú «Cuaderno → Preparar» y vuelve a abrirla. «Preparar» crea las pestañas y los secretos del libro; se hace una sola vez."),
  ]);
}

function pintar() {
  const foco = document.activeElement && document.activeElement.id;
  raiz.textContent = "";
  document.body.removeAttribute("data-imprimir");
  if (!E.conexion) { raiz.appendChild(cabecera()); raiz.appendChild(sinConexion()); return; }
  raiz.appendChild(cabecera());
  bandas().forEach(function (b) { raiz.appendChild(b); });
  if (!E.libro) {
    raiz.appendChild(E.ocupada ? h("p", { class: "espera" }, "Leyendo el libro…")
      : h("div", { class: "botones" }, [boton("Volver a intentarlo", empezar, "principal", { id: "reintentar" })]));
    return;
  }
  if (!E.libro.estado.preparado) { raiz.appendChild(sinPreparar()); return; }
  if (E.tarjetas) { raiz.appendChild(vistaDeTarjetas()); return; }
  raiz.appendChild(pestanas());
  const borrado = avisoDeBorrado();
  if (borrado) raiz.appendChild(borrado);
  raiz.appendChild(E.pestana === "clases" ? pestanaClases() : E.pestana === "jugado" ? pestanaJugado() : E.pestana === "fin" ? pestanaFin() : pestanaAlumnos());
  // Si se estaba escribiendo en una casilla, se le devuelve el cursor.
  const anterior = foco && document.getElementById(foco);
  if (anterior && (anterior.tagName === "INPUT" || anterior.tagName === "TEXTAREA")) { try { anterior.focus(); } catch (x) { /* no pasa nada */ } }
}

function empezar() {
  E.ocupada = true;
  decir("", "");
  pintar();
  leer().then(function () {
    if (!E.libro.clases.length) E.pestana = "clases";
  }, function (err) { decir("mal", err.message); }).then(function () { E.ocupada = false; pintar(); });
}

// Las tarjetas recién creadas solo existen en esta página. Si se recarga o se cierra con ellas a la vista, las
// contraseñas se pierden: el navegador pregunta antes de salir.
window.addEventListener("beforeunload", function (ev) {
  if (!E.tarjetas) return undefined;
  ev.preventDefault();
  ev.returnValue = "Las tarjetas solo se enseñan esta vez. Si sales sin imprimirlas o copiarlas, las contraseñas se pierden.";
  return ev.returnValue;
});

E.conexion = elegirConexion(window);
if (E.conexion) empezar(); else pintar();
