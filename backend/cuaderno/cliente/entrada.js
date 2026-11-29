// LA PANTALLA DE ENTRADA COMÚN DEL CUADERNO
//
// La misma en todos los juegos: la lista de usuarios de la clase con su figurita, la contraseña, «¿Eres
// Lince 27?» y «Jugar sin cuaderno». Está pensada para niños de 8 años, y para ratón, dedo y teclado.
// Cada juego la viste con sus colores cambiando las variables de entrada.css, o la sustituye por la suya
// usando las funciones de cuaderno.js (lista, entrar, seguir, noSoyYo).
//
//   const sesion = await cuaderno.pantallaDeEntrada(document.querySelector("#entrada"));
//   // sesion = quien ha entrado, o nada si se juega sin cuaderno
//
// Regla de la casa: lo que contesta la puerta no se pinta nunca como código de página. Aquí todo se escribe
// con textContent, y de un usuario solo se enseña lo que tiene forma de usuario.

const SVG = "http://www.w3.org/2000/svg";

// Crea un elemento. Los textos entran siempre como texto, nunca como HTML.
function crear(etiqueta, atributos, ...hijos) {
  const el = document.createElement(etiqueta);
  Object.entries(atributos || {}).forEach(([k, v]) => {
    if (v === false || v === null || v === undefined) return;
    if (k === "clase") el.className = v;
    else if (k === "alPulsar") el.addEventListener("click", v);
    else el.setAttribute(k, v === true ? "" : v);
  });
  hijos.flat().forEach(h => { if (h !== null && h !== undefined && h !== false) el.append(h.nodeType ? h : document.createTextNode(String(h))); });
  return el;
}
const boton = (texto, clase, alPulsar, atributos) => crear("button", Object.assign({ type: "button", clase: "cuaderno-boton " + (clase || ""), alPulsar }, atributos), texto);

/* ── Las figuritas ──────────────────────────────────────────────
   Veinticuatro figuras genéricas (seis formas por cuatro colores) para que cada niño reconozca su usuario en
   la lista. No son avatares de nadie. La figura 0 es la pantalla de la clase. */
const FORMAS = [
  '<circle cx="24" cy="24" r="19"/>',
  '<rect x="6" y="6" width="36" height="36" rx="9"/>',
  '<path d="M24 5 44 40H4Z" stroke-linejoin="round" stroke-width="5"/>',
  '<path d="M24 4l5.9 12.6 13.6 1.7-10 9.5 2.6 13.6L24 34.6 11.9 41.4l2.6-13.6-10-9.5 13.6-1.7Z" stroke-linejoin="round" stroke-width="3"/>',
  '<path d="M24 4 44 24 24 44 4 24Z" stroke-linejoin="round" stroke-width="5"/>',
  '<path d="M14 6h20l10 18-10 18H14L4 24Z" stroke-linejoin="round" stroke-width="4"/>',
];
const COLORES = ["#2f6fdb", "#d8493a", "#2f9a5b", "#b0780d"];
export function figura(numero) {
  const n = Number.isInteger(numero) && numero > 0 ? numero - 1 : -1;
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", "0 0 48 48");
  svg.setAttribute("class", "cuaderno-figura");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  if (n < 0) {   // la pantalla de la clase
    svg.innerHTML = '<rect x="5" y="9" width="38" height="25" rx="4" fill="#5b6472"/><rect x="9" y="13" width="30" height="17" rx="2" fill="#dfe6ee"/><path d="M17 41h14M24 34v7" stroke="#5b6472" stroke-width="4" stroke-linecap="round"/>';
    return svg;
  }
  const color = COLORES[Math.floor(n / FORMAS.length) % COLORES.length];
  // Solo dibujos fijos de esta lista: aquí no entra nada que venga de la puerta.
  svg.innerHTML = '<g fill="' + color + '" stroke="' + color + '">' + FORMAS[n % FORMAS.length] + "</g>" +
    '<circle cx="18" cy="23" r="2.6" fill="#fff"/><circle cx="30" cy="23" r="2.6" fill="#fff"/><path d="M18 30q6 5 12 0" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>';
  return svg;
}

// Carga entrada.css una sola vez, desde la misma carpeta que este archivo.
function ponerEstilos() {
  if (document.querySelector("link[data-cuaderno-entrada]")) return Promise.resolve();
  return new Promise(hecho => {
    const enlace = crear("link", { rel: "stylesheet", href: new URL("./entrada.css", import.meta.url).href, "data-cuaderno-entrada": true });
    const tope = setTimeout(hecho, 1500);   // sin estilos también se puede entrar
    enlace.addEventListener("load", () => { clearTimeout(tope); hecho(); });
    enlace.addEventListener("error", () => { clearTimeout(tope); hecho(); });
    document.head.append(enlace);
  });
}

function textoDeEspera(segundos) {
  if (!segundos || segundos <= 0) return "";
  if (segundos < 90) return "Podrás probar otra vez dentro de un minuto.";
  if (segundos < 3600) return "Podrás probar otra vez dentro de " + Math.ceil(segundos / 60) + " minutos.";
  if (segundos < 2 * 3600) return "Podrás probar otra vez dentro de una hora.";
  return "Hoy ya no se puede probar más desde aquí.";
}

/* ════════════════════════════════════════════════════════════════
   La pantalla
   ════════════════════════════════════════════════════════════════ */
// Devuelve la sesión de quien ha entrado, o null si se juega sin cuaderno.
//   opciones.titulo            el nombre del juego, para la cabecera
//   opciones.sinCuaderno       false para no ofrecer «Jugar sin cuaderno» (por defecto se ofrece siempre)
export async function pantallaDeEntrada(cuaderno, elemento, opciones = {}) {
  if (!elemento) throw new Error("pantallaDeEntrada: falta el elemento de la página donde se pinta la entrada.");
  // Sin cuaderno conectado y sin enlace que atender, el juego funciona como siempre: no se pinta nada.
  if (!cuaderno.conectado() && !cuaderno.enlacePendiente()) return null;
  await ponerEstilos();

  return new Promise(terminar => {
    const ofrecerSinCuaderno = opciones.sinCuaderno !== false;
    const caja = crear("section", { clase: "cuaderno-entrada", "aria-label": "Entrada al cuaderno" });
    elemento.replaceChildren(caja);
    elemento.hidden = false;
    let aula = "";

    // Arriba del todo, mientras nadie ha entrado: si lo del alumno que acaba de salir sigue subiendo, se dice aquí
    // («Guardando lo de Lince 27… no cierres todavía») y, al terminar, «Todo guardado ✔ Ya puedes cerrar». Al sonar
    // el timbre es lo único que el niño necesita saber.
    const despedida = crear("p", { clase: "cuaderno-despedida", role: "status", "aria-live": "polite", "data-cuaderno": "despedida", hidden: true });
    const dejarDeMirar = cuaderno.alCambiar(estado => {
      const texto = estado.sesion ? "" : estado.texto || "";
      despedida.textContent = texto;
      despedida.hidden = !texto;
      despedida.dataset.estado = estado.clase || "";
    });
    const acabar = sesion => { dejarDeMirar(); caja.remove(); terminar(sesion || null); };
    const sinCuaderno = () => acabar(null);
    const botonSinCuaderno = () => (ofrecerSinCuaderno ? boton("Jugar sin cuaderno", "cuaderno-boton-suave", sinCuaderno, { "data-cuaderno": "sin-cuaderno" }) : null);
    // Pinta un paso de la entrada y pone el foco donde toca, para que se pueda seguir solo con el teclado.
    function pintar(paso, hijos, foco) {
      caja.dataset.paso = paso;
      caja.replaceChildren(despedida, ...hijos.flat().filter(Boolean));
      const destino = foco || caja.querySelector("h2");
      if (destino) { if (!foco) destino.setAttribute("tabindex", "-1"); destino.focus({ preventScroll: !foco }); }
    }
    const cabecera = (titulo, debajo) => crear("header", { clase: "cuaderno-cabecera" },
      opciones.titulo ? crear("p", { clase: "cuaderno-juego" }, opciones.titulo) : null,
      crear("h2", { clase: "cuaderno-titulo" }, titulo),
      debajo ? crear("p", { clase: "cuaderno-debajo" }, debajo) : null);
    const lugar = () => (cuaderno.resumen().delAula ? "En el aula" : "En casa");
    const grupoDe = a => (cuaderno.clases().find(c => c.aula === a) || {}).grupo || "";

    /* ── Conectar el dispositivo (lo hace el maestro, o la familia la primera vez) ── */
    function pasoEnlace() {
      const p = cuaderno.enlacePendiente();
      if (!p) return siguienteTrasEnlace();
      if (!p.sePuedeAceptar) {
        const texto = p.tipo === "otra-puerta"
          ? "Este dispositivo ya está conectado a un cuaderno (puerta que termina en …" + p.finalDeLaPuertaActual + "). El enlace que has abierto es de otra puerta (…" + p.finalDeLaPuerta + ") y no se ha cambiado nada."
          : "El enlace que has abierto no es un enlace del cuaderno o está cortado. No se ha cambiado nada.";
        const ok = boton("Entendido", "cuaderno-boton-principal", () => { cuaderno.rechazarEnlace(); siguienteTrasEnlace(); });
        return pintar("aviso", [cabecera("Este enlace no vale aquí"), crear("p", { clase: "cuaderno-texto" }, texto),
          p.tipo === "otra-puerta" ? crear("p", { clase: "cuaderno-texto" }, "La puerta solo se cambia desde la zona del maestro.") : null,
          crear("div", { clase: "cuaderno-botones" }, ok)], ok);
      }
      const titulo = p.tipo === "nueva" ? "Vas a conectar con la clase " + p.grupo : p.tipo === "clase" ? "Vas a añadir la clase " + p.grupo
        : p.yaEraDelAula ? "Vas a cambiar el enlace del aula de este dispositivo (clase " + p.grupo + ")" : "Vas a conectar este dispositivo como del aula de " + p.grupo;
      const aviso = crear("p", { clase: "cuaderno-error", role: "alert" });
      let yaConectado = false;
      const conectar = boton("Conectar", "cuaderno-boton-principal", async () => {
        if (yaConectado) return siguienteTrasEnlace();
        conectar.disabled = true; conectar.textContent = "Conectando…";
        const r = await cuaderno.aceptarEnlace();
        yaConectado = true;
        // La credencial del enlace se le pregunta a la puerta antes de fiarse de ella. Si no es la buena, se dice.
        if (r.ok && r.credencial === "rechazada") {
          aviso.dataset.error = "credencial";
          aviso.textContent = "Este enlace del aula no vale: no es el de este cuaderno. " + (r.delAula ? "Este dispositivo sigue conectado como estaba." : "El dispositivo queda conectado, pero como de casa.") + " Avisa a tu maestro.";
          conectar.textContent = "Seguir"; conectar.disabled = false;
          return;
        }
        if (r.ok && r.credencial === "sin-comprobar" && p.yaEraDelAula) {
          aviso.dataset.error = "sin-comprobar";
          aviso.textContent = "Ahora mismo no hay conexión con el cuaderno y no se ha podido comprobar el enlace. Este dispositivo sigue como estaba: abre otra vez el enlace cuando haya conexión.";
          conectar.textContent = "Seguir"; conectar.disabled = false;
          return;
        }
        if (r.ok && r.conexion === false) {
          aviso.textContent = "Conectado, pero ahora mismo no hay conexión con el cuaderno. Se puede jugar sin cuaderno y probar más tarde.";
          conectar.textContent = "Seguir"; conectar.disabled = false;
          return;
        }
        siguienteTrasEnlace();
      }, { "data-cuaderno": "conectar" });
      pintar("conectar", [
        cabecera(titulo, p.delAula ? "Enlace del aula" : "Enlace para jugar en casa"),
        crear("p", { clase: "cuaderno-puerta" }, "Puerta que termina en ", crear("strong", { "data-cuaderno": "final-de-puerta" }, "…" + p.finalDeLaPuerta)),
        crear("p", { clase: "cuaderno-texto" }, "Comprueba que es lo mismo que pone en tu tarjeta. Si no lo es, no conectes y avisa a tu maestro."),
        p.delAula ? crear("p", { clase: "cuaderno-texto" }, "El enlace del aula solo lo abre el maestro. Antes de cambiar nada, se comprueba con el cuaderno que es el bueno.") : null,
        aviso,
        crear("div", { clase: "cuaderno-botones" }, conectar, boton("No conectar", "cuaderno-boton-suave", () => { cuaderno.rechazarEnlace(); siguienteTrasEnlace(); })),
      ], conectar);
    }
    function siguienteTrasEnlace() {
      if (!cuaderno.conectado()) return acabar(null);
      if (cuaderno.sesionPorConfirmar()) return pasoSeguir();
      const sugerido = cuaderno.usuarioSugerido();
      if (sugerido) { aula = aulaDe(sugerido.usuario); return pasoClave({ usuario: sugerido.usuario, nombre: sugerido.nombre, figura: figuraDe(sugerido.usuario) }, { sugerido: true }); }
      return pasoClases();
    }
    const aulaDe = usuario => (cuaderno.clases().find(c => ((cuaderno.listaGuardada(c.aula) || {}).usuarios || []).some(u => u.usuario === usuario)) || cuaderno.clases()[0] || {}).aula || "";
    const figuraDe = usuario => ((((cuaderno.listaGuardada(aulaDe(usuario)) || {}).usuarios) || []).find(u => u.usuario === usuario) || {}).figura || 0;

    /* ── «¿Eres Lince 27?»: había alguien dentro al abrir o recargar ── */
    function pasoSeguir() {
      const quien = cuaderno.sesionPorConfirmar();
      const si = boton("Sí, sigo", "cuaderno-boton-principal", () => acabar(cuaderno.seguir()), { "data-cuaderno": "si-sigo" });
      const noSoy = boton("No soy yo", "cuaderno-boton-suave", async () => { noSoy.disabled = si.disabled = true; await cuaderno.noSoyYo(); pasoClases(); }, { "data-cuaderno": "no-soy-yo" });
      pintar("seguir", [cabecera("¿Eres " + quien.nombre + "?"), crear("div", { clase: "cuaderno-quien" }, figura(figuraDe(quien.usuario))), crear("div", { clase: "cuaderno-botones" }, si, noSoy)], si);
    }

    /* ── «¿De qué clase eres?»: solo si el dispositivo tiene varias ── */
    function pasoClases() {
      const clases = cuaderno.clases();
      if (clases.length === 1) { aula = clases[0].aula; return pasoLista(); }
      const botones = clases.map(c => boton(c.grupo, "cuaderno-boton-clase", () => { aula = c.aula; pasoLista(); }, { "data-cuaderno": "clase" }));
      pintar("clases", [cabecera("¿De qué clase eres?", lugar()), crear("div", { clase: "cuaderno-clases" }, botones), crear("div", { clase: "cuaderno-botones" }, botonSinCuaderno())]);
    }

    /* ── La lista de usuarios de la clase ── */
    async function pasoLista() {
      const estaVez = Symbol("lista");
      pasoLista.actual = estaVez;
      const guardada = cuaderno.listaGuardada(aula);
      pintarLista(guardada ? guardada.usuarios : null, guardada ? "" : "cargando");
      const fresca = await cuaderno.lista({ aula });
      if (pasoLista.actual !== estaVez || caja.dataset.paso !== "lista") return;   // el niño ya ha elegido: no se le mueve la pantalla
      if (!cuaderno.conectado()) return acabar(null);                              // el curso está cerrado
      if (fresca.ok) pintarLista(fresca.usuarios, fresca.sinConexion ? "sin-conexion" : "", true);
      else pintarLista(guardada ? guardada.usuarios : null, fresca.error === "sin-conexion" ? "sin-conexion" : "error", true, fresca.mensaje);
    }
    function pintarLista(usuarios, estado, conservarFoco, mensaje) {
      const enfocado = conservarFoco && document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.usuario : "";
      const varias = cuaderno.clases().length > 1;
      const rejilla = crear("div", { clase: "cuaderno-lista", role: "list" });
      (usuarios || []).forEach(u => {
        rejilla.append(crear("div", { role: "listitem" },
          boton([figura(u.figura), crear("span", { clase: "cuaderno-nombre" }, u.nombre)], "cuaderno-usuario" + (u.figura === 0 ? " cuaderno-usuario-pantalla" : ""), () => pasoClave(u), { "data-usuario": u.usuario })));
      });
      // Con las flechas del teclado se va de un usuario a otro.
      rejilla.addEventListener("keydown", ev => {
        const paso = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columnas(rejilla), ArrowUp: -columnas(rejilla), Home: -1000, End: 1000 }[ev.key];
        if (!paso) return;
        const todos = [...rejilla.querySelectorAll("button")], i = todos.indexOf(document.activeElement);
        if (i < 0) return;
        ev.preventDefault();
        todos[Math.max(0, Math.min(todos.length - 1, i + paso))].focus();
      });
      const aviso = estado === "cargando" ? crear("p", { clase: "cuaderno-texto", role: "status" }, "Buscando la lista de la clase…")
        : estado === "sin-conexion" ? crear("p", { clase: "cuaderno-error", role: "alert", "data-cuaderno": "sin-conexion" }, "Hoy no hay conexión con el cuaderno. Puedes jugar sin cuaderno.")
          : estado === "error" ? crear("p", { clase: "cuaderno-error", role: "alert" }, mensaje || "El cuaderno no contesta. Puedes jugar sin cuaderno.") : null;
      const otraVez = estado === "sin-conexion" || estado === "error" ? boton("Probar otra vez", "cuaderno-boton-suave", pasoLista) : null;
      // Un dispositivo con enlace del aula al que la puerta ya no cuenta como del aula: se dice antes de entrar.
      const sinAula = cuaderno.resumen().credencialRechazada
        ? crear("p", { clase: "cuaderno-error", role: "alert", "data-cuaderno": "sin-aula" }, "Este ordenador ya no cuenta como del aula: lo que hagas hoy no contará para nota. Avisa a tu maestro.") : null;
      pintar("lista", [
        cabecera("¿Quién eres?", crear("span", { "data-cuaderno": "lugar" }, lugar() + " · " + grupoDe(aula))),
        sinAula,
        aviso,
        usuarios && usuarios.length ? rejilla : estado ? null : crear("p", { clase: "cuaderno-texto" }, "Esta clase todavía no tiene usuarios."),
        crear("div", { clase: "cuaderno-botones cuaderno-pie" }, otraVez, varias ? boton("Soy de otra clase", "cuaderno-boton-suave", pasoClases) : null, botonSinCuaderno()),
      ], enfocado ? rejilla.querySelector('[data-usuario="' + enfocado + '"]') : null);   // sin foco en ningún usuario: ninguno parece ya elegido
    }
    function columnas(rejilla) {
      const botones = [...rejilla.querySelectorAll("button")];
      if (botones.length < 2) return 1;
      const arriba = botones[0].getBoundingClientRect().top;
      const n = botones.findIndex(b => b.getBoundingClientRect().top > arriba + 4);
      return n < 0 ? botones.length : n;
    }

    /* ── La contraseña ── */
    function pasoClave(u, modo = {}) {
      const casilla = crear("input", {
        id: "cuaderno-clave", clase: "cuaderno-casilla", type: "password", name: "cuaderno-" + Math.random().toString(36).slice(2, 8),
        autocomplete: "off", autocapitalize: "none", autocorrect: "off", spellcheck: "false", maxlength: "40", enterkeyhint: "go",
        "aria-describedby": "cuaderno-clave-aviso",
      });
      const aviso = crear("p", { id: "cuaderno-clave-aviso", clase: "cuaderno-error", role: "alert", "aria-live": "assertive" });
      const ver = boton("Ver lo que escribo", "cuaderno-boton-enlace", () => {
        const visible = casilla.type === "password";
        casilla.type = visible ? "text" : "password";
        ver.textContent = visible ? "Esconder lo que escribo" : "Ver lo que escribo";
        ver.setAttribute("aria-pressed", visible ? "true" : "false");
        casilla.focus();
      }, { "aria-pressed": "false" });
      const entrar = boton("Entrar", "cuaderno-boton-principal", intentar, { "data-cuaderno": "entrar" });
      const volver = boton(modo.sugerido ? "No soy yo" : "No soy " + u.nombre, "cuaderno-boton-suave", () => (cuaderno.clases().length > 1 && modo.sugerido ? pasoClases() : pasoLista()), { "data-cuaderno": "volver" });
      const extra = crear("div", { clase: "cuaderno-botones" });
      let ocupado = false;
      async function intentar() {
        if (ocupado) return;
        if (!casilla.value.trim()) { aviso.textContent = "Escribe la contraseña de tu tarjeta."; casilla.focus(); return; }
        ocupado = true; entrar.disabled = true; entrar.textContent = "Entrando…"; aviso.textContent = "";
        const r = await cuaderno.entrar({ aula, usuario: u.usuario, clave: casilla.value });
        casilla.value = "";   // la contraseña no se queda en la página
        if (r.ok) return pasoBienvenida(r.sesion);
        if (!cuaderno.conectado()) return acabar(null);
        ocupado = false; entrar.disabled = false; entrar.textContent = "Entrar";
        aviso.textContent = [r.mensaje, r.error === "bloqueado" ? textoDeEspera(r.espera) : ""].filter(Boolean).join(" ");
        aviso.dataset.error = r.error || "";
        // Si la entrada falla por lo que sea, la clase no se para: siempre se puede jugar sin cuaderno.
        extra.replaceChildren(...[r.error !== "clave" ? botonSinCuaderno() : null].filter(Boolean));
        casilla.focus();
      }
      casilla.addEventListener("keydown", ev => {
        if (ev.key === "Enter") { ev.preventDefault(); intentar(); }
        if (ev.key === "Escape") { ev.preventDefault(); volver.click(); }
      });
      pintar("clave", [
        cabecera(modo.sugerido ? "¿Eres " + u.nombre + "?" : "Hola, " + u.nombre, modo.sugerido ? "Para seguir en este juego, escribe otra vez tu contraseña." : null),
        crear("div", { clase: "cuaderno-quien" }, figura(u.figura)),
        crear("label", { clase: "cuaderno-etiqueta", for: "cuaderno-clave" }, "Escribe tu contraseña"),
        casilla, crear("p", { clase: "cuaderno-ayuda" }, "Es la palabra y las dos cifras de tu tarjeta. ", ver),
        aviso,
        crear("div", { clase: "cuaderno-botones" }, entrar, volver),
        extra,
      ], casilla);
    }

    /* ── Dentro: para que el propio niño vea si alguien ha usado su usuario ── */
    function pasoBienvenida(sesion) {
      if (!sesion.ultimaPartida && !sesion.aulaPerdida) return acabar(sesion);
      const empezar = boton("Empezar", "cuaderno-boton-principal", () => acabar(sesion), { "data-cuaderno": "empezar" });
      pintar("bienvenida", [
        cabecera("¡Hola, " + sesion.nombre + "!"),
        // El dispositivo tiene enlace del aula, pero la puerta lo cuenta como de casa: en rojo, para que el niño avise.
        sesion.aulaPerdida ? crear("p", { clase: "cuaderno-error", role: "alert", "data-cuaderno": "sin-aula" }, "Este ordenador ya no cuenta como del aula: lo que hagas hoy no contará para nota. Avisa a tu maestro antes de empezar.") : null,
        sesion.ultimaPartida ? crear("p", { clase: "cuaderno-ultima", "data-cuaderno": "ultima-partida" }, "Tu última partida guardada: ", crear("strong", null, sesion.ultimaPartida.texto), ".") : null,
        sesion.ultimaPartida ? crear("p", { clase: "cuaderno-texto" }, "Si no fuiste tú, díselo a tu maestro.") : null,
        crear("div", { clase: "cuaderno-botones" }, empezar),
      ], empezar);
    }

    pasoEnlace();
  });
}

// La marca de guardado: «Guardando…», «Guardado ✔» o «Pendiente de guardar (3)». Devuelve una función para quitarla.
export function marcaDeGuardado(cuaderno, elemento) {
  ponerEstilos();
  elemento.classList.add("cuaderno-marca");
  elemento.setAttribute("role", "status");
  elemento.setAttribute("aria-live", "polite");
  return cuaderno.alCambiar(estado => {
    elemento.textContent = estado.texto;
    elemento.dataset.estado = estado.clase;
    elemento.hidden = !estado.texto;
  });
}
