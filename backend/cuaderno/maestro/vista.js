// Cuentas y textos de la página del maestro que no tocan la pantalla ni el libro. Las usan la página (en el
// navegador) y el enganche con la hoja (en Apps Script), y se prueban solas con «node --test».
// Aquí no entra nunca un nombre de alumno: todo va por usuario inventado («lince-27»). Lo único que acompaña al
// usuario son las iniciales que el maestro haya escrito («A.G.M.», decisión de Pablo del 30-11-2026), que solo ve él.

// Lo que hay en una celda, como texto sin espacios alrededor.
export function celda(v) { return v === null || v === undefined ? "" : String(v).trim(); }

// El usuario se teclea sin tildes («buho-52»), pero el nombre que se lee va bien escrito («Búho 52»).
// Es la misma tabla que lleva la biblioteca de los juegos (cliente/cuaderno.js); una prueba comprueba que coinciden.
export const ANIMALES_CON_TILDE = {
  buho: "búho", tejon: "tejón", halcon: "halcón", aguila: "águila", delfin: "delfín", libelula: "libélula", camaleon: "camaleón", leon: "león",
  pinguino: "pingüino", gorrion: "gorrión", jabali: "jabalí", liron: "lirón", salmon: "salmón", tiburon: "tiburón", tucan: "tucán", colibri: "colibrí",
};
// «lince-27» se lee «Lince 27». Es solo para leer: en las tarjetas y en la hoja va «lince-27», que es lo que se teclea.
export function nombreDeUsuario(usuario) {
  const s = celda(usuario);
  if (!s) return "";
  const corte = s.indexOf("-"), animal = corte < 0 ? s : s.slice(0, corte), leido = ANIMALES_CON_TILDE[animal] || animal;
  return (leido.charAt(0).toUpperCase() + leido.slice(1) + (corte < 0 ? "" : s.slice(corte))).replace(/-/g, " ");
}

/* ── Las iniciales ──────────────────────────────────────────────
   Las escribe el maestro, junto a cada usuario, para controlar más rápido. Solo las ve él: en el libro y en esta
   página. Los juegos y la puerta no las reciben nunca. */
const LETRAS = "A-Za-zÁÉÍÓÚÜÑáéíóúüñ";
// La misma regla que el programa de la hoja (núcleo, inicialesLimpias); una prueba comprueba que coinciden.
// «» si no hay nada (borrar), null si no valen, y si valen, en mayúsculas y con los espacios juntados.
export function inicialesLimpias(v) {
  if (v === undefined || v === null) return "";
  if (typeof v !== "string") return null;
  const s = v.normalize("NFC").replace(/\s+/g, " ").trim();
  if (!s) return "";
  if (s.length > 12 || !new RegExp("^[" + LETRAS + ". ]+$").test(s) || !new RegExp("[" + LETRAS + "]").test(s)) return null;
  const mayusculas = s.toUpperCase();
  return /^[A-ZÁÉÍÓÚÜÑ. ]+$/.test(mayusculas) ? mayusculas : null;
}
// ¿Parece un nombre más que unas iniciales? Una palabra de cuatro letras o más («RUIZ»), escrita como un nombre
// («Ana»), o de tres que se lee como una palabra («ANA», «LUZ», «GIL»: una vocal en medio, o en las dos puntas).
// Las iniciales juntas sin puntos («AGM», «JML») casi nunca se leen así. Solo para avisar en la vista previa: no
// impide guardarlas.
const VOCALES = "AEIOUÁÉÍÓÚÜaeiouáéíóúü";
export function pareceUnNombre(v) {
  const vocal = function (c) { return VOCALES.indexOf(c) >= 0; };
  return String(v || "").split(/[\s.]+/).some(function (t) {
    if (new RegExp("^[" + LETRAS + "]{4,}$").test(t) || /^[A-ZÁÉÍÓÚÜÑ][a-záéíóúüñ]{2,}$/.test(t)) return true;
    return new RegExp("^[" + LETRAS + "]{3}$").test(t) && (vocal(t.charAt(1)) || (vocal(t.charAt(0)) && vocal(t.charAt(2))));
  });
}
// El número de lista: la misma regla que el programa de la hoja (núcleo, listaLimpia); una prueba comprueba que
// coinciden. «» si no hay nada, null si no vale, y si vale, el número (un entero del 1 al 99).
export function listaLimpia(v) {
  if (v === undefined || v === null) return "";
  if (typeof v === "number") return Math.floor(v) === v && v >= 1 && v <= 99 ? v : null;
  if (typeof v !== "string") return null;
  const s = v.trim();
  if (!s) return "";
  if (!/^\d{1,2}$/.test(s)) return null;
  const n = Number(s);
  return n >= 1 && n <= 99 ? n : null;
}

/* ── El alta desde la lista de clase ────────────────────────────
   Decisión de Pablo del 30-11-2026: al dar de alta una clase (o al añadir alumnos) se pegan las iniciales, una por
   línea, EN EL ORDEN DE LA LISTA DE CLASE, y cada alumno sale con sus iniciales y su número de lista, sin emparejar
   después. Lo suele hacer una sesión de Claude a partir de una foto de la lista. */
// Lee lo pegado en «Lista de la clase». Admite «A.G.M.», «1. A.G.M.», «1 A.G.M.» o «1) A.G.M.»: el número de delante
// se quita (el número de lista es el puesto de la línea, contando solo las que valen). Las líneas vacías no cuentan.
// «opciones»: { desde: el primer número de lista (1, o el siguiente al mayor de la clase), yaEnLaClase: [iniciales] }.
// Devuelve { personas: [{ lista, iniciales, linea, pareceNombre, repetida, escrito }], malas: [{ linea, texto, motivo }],
//   repetidas: [iniciales que salen más de una vez], descuadres: [{ linea, escrito, lista }], demasiadas }.
export function leerListaDeClase(texto, opciones) {
  const o = opciones || {}, desde = Number(o.desde) >= 1 ? Number(o.desde) : 1;
  const personas = [], malas = [], vistas = {}, yaEstan = {};
  (o.yaEnLaClase || []).forEach(function (x) { const i = inicialesLimpias(celda(x)); if (i) yaEstan[i] = true; });
  String(texto || "").split(/\r?\n/).forEach(function (cruda, k) {
    const linea = cruda.replace(/\s+/g, " ").trim(), n = k + 1;
    if (!linea) return;
    const m = /^(\d{1,3})\s*(?:[.)º:\-–]+\s*|\s+|$)(.*)$/.exec(linea);
    const escrito = m ? Number(m[1]) : null, resto = m ? m[2].trim() : linea;
    const mala = function (motivo) { malas.push({ linea: n, texto: linea.slice(0, 40), motivo: motivo }); };
    if (!resto) return mala("Faltan las iniciales.");
    const iniciales = inicialesLimpias(resto);
    if (!iniciales) return mala(resto.length > 12 ? "Es demasiado largo para unas iniciales (hasta 12 letras, puntos y espacios)." : "No son unas iniciales: solo letras, puntos y espacios (por ejemplo, A.G.M.).");
    personas.push({ lista: 0, iniciales: iniciales, linea: n, escrito: escrito, pareceNombre: pareceUnNombre(resto), repetida: false });
  });
  personas.forEach(function (p, i) { p.lista = desde + i; (vistas[p.iniciales] = vistas[p.iniciales] || []).push(p); });
  const repetidas = Object.keys(vistas).filter(function (x) { return vistas[x].length > 1 || yaEstan[x]; });
  personas.forEach(function (p) { p.repetida = repetidas.indexOf(p.iniciales) >= 0; });
  // Un número escrito delante que no es el puesto que le toca: casi siempre, una línea de arriba que no vale o que falta.
  const descuadres = personas.filter(function (p) { return p.escrito !== null && p.escrito !== p.lista; })
    .map(function (p) { return { linea: p.linea, escrito: p.escrito, lista: p.lista }; });
  return { personas: personas, malas: malas, repetidas: repetidas, descuadres: descuadres, demasiadas: personas.length > 40 || desde + personas.length - 1 > 99 };
}
// El mayor número de lista de una clase (0 si nadie lo tiene): al añadir alumnos, la lista sigue desde el siguiente.
export function mayorNumeroDeLista(usuarios) {
  return (usuarios || []).reduce(function (a, u) { const n = listaLimpia(u && u.lista); return n && n > a ? n : a; }, 0);
}

// Sin tildes ni mayúsculas, para comparar lo que se busca.
function plano(s) { return celda(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }

// ¿Casa un usuario con lo que se busca? Por el usuario («lin», «lince 27», «búho») o por sus iniciales («agm» o «A.G.M.»).
export function casaConLaBusqueda(u, buscado) {
  const b = plano(buscado);
  if (!b) return true;
  // Un número solo: también el número de lista («7» encuentra al número 7, además de a «lince-27»).
  if (/^\d{1,2}$/.test(b) && u && Number(u.lista) === Number(b)) return true;
  if (celda(u && u.usuario).indexOf(b.replace(/\s+/g, "-")) >= 0) return true;
  const sinPuntos = function (s) { return plano(s).replace(/[.\s]/g, ""); };
  const bi = sinPuntos(b);
  return !!bi && sinPuntos(u && u.iniciales).indexOf(bi) >= 0;
}

// El texto con que se abre la caja de «Poner iniciales» de una clase: una línea por alumno, con las que ya tenga.
// Sin la pantalla ni los de baja.
export function lineasDeIniciales(usuarios) {
  return (usuarios || []).filter(function (u) { return u.estado !== "pantalla" && u.estado !== "baja"; })
    .map(function (u) { return u.usuario; }).sort()
    .map(function (usuario) {
      const u = usuarios.filter(function (x) { return x.usuario === usuario; })[0];
      return usuario + (celda(u.iniciales) ? " " + celda(u.iniciales) : "");
    }).join("\n");
}

// Lee lo que el maestro pega en «Poner iniciales»: una línea por alumno, con su usuario y sus iniciales en el orden
// que sea («ardilla-87 A.G.M.», «A.G.M.	ardilla-87», «Ardilla 87: A.G.M.»). Lo que tenga cifras (un número de
// tarjeta, el código de la clase) no cuenta como iniciales. Una línea con el usuario solo, sin nada más, le quita
// las iniciales. «usuarios» son los de la clase (con las iniciales que ya tienen).
// Devuelve { cambios: [{ usuario, antes, ahora, linea }], iguales, malas: [{ linea, texto, motivo, usuario }] }.
export function leerLineasDeIniciales(texto, usuarios) {
  const deLaClase = {};
  (usuarios || []).forEach(function (u) { deLaClase[u.usuario] = u; });
  const cambios = [], malas = [], pedidas = {}, dudosos = {};
  let iguales = 0;
  const pareceUsuario = /^[a-z]{3,10}-[a-z0-9]{1,9}$/;
  String(texto || "").split(/\r?\n/).forEach(function (cruda, i) {
    const linea = cruda.replace(/\s+/g, " ").trim(), n = i + 1;
    if (!linea) return;
    const mala = function (motivo, quien) { malas.push({ linea: n, texto: linea.slice(0, 80), motivo: motivo, usuario: quien || "" }); };
    let trozos = linea.replace(/->|→|[\t;,:=|]/g, " ").split(" ").filter(Boolean);
    let usuario = "";
    const comoUsuario = trozos.map(function (t) { return plano(t); });
    const sitios = [];
    comoUsuario.forEach(function (t, k) { if (pareceUsuario.test(t)) sitios.push(k); });
    if (sitios.length > 1) return mala("Hay dos usuarios en la misma línea.");
    if (sitios.length === 1) { usuario = comoUsuario[sitios[0]]; trozos.splice(sitios[0], 1); }
    else {
      // «Ardilla 87», como se lee en esta página.
      for (let k = 0; k + 1 < trozos.length && !usuario; k++) {
        const posible = plano(trozos[k]) + "-" + plano(trozos[k + 1]);
        if (/^\d+$/.test(trozos[k + 1]) && pareceUsuario.test(posible)) { usuario = posible; trozos.splice(k, 2); }
      }
    }
    if (!usuario) return mala("No encuentro ningún usuario (como ardilla-87).");
    const u = deLaClase[usuario];
    if (!u) return mala(usuario + " no es de esta clase.");
    const sobran = trozos.filter(function (t) { return /[0-9]/.test(t); });
    const resto = trozos.filter(function (t) { return !/[0-9]/.test(t); }).join(" ");
    if (!resto && sobran.length) return mala("No veo las iniciales de " + usuario + ".");
    const ahora = inicialesLimpias(resto);
    if (ahora === null) return mala("Las iniciales de " + usuario + " no valen: solo letras, puntos y espacios, hasta 12.");
    if (u.estado === "pantalla" && ahora) return mala(usuario + " es el usuario de la pantalla: no lleva iniciales.");
    if (usuario in pedidas) {
      if (pedidas[usuario] !== ahora) { mala(usuario + " sale dos veces, con iniciales distintas. Déjalo una sola vez.", usuario); dudosos[usuario] = true; }
      return;
    }
    pedidas[usuario] = ahora;
    const antes = celda(u.iniciales);
    // Si en el libro hay algo que no son unas iniciales (u.inicialesRaras), cualquier línea suya lo cambia: con el
    // usuario solo, se quita.
    if (!u.inicialesRaras && (inicialesLimpias(antes) || antes) === ahora) { iguales++; return; }
    cambios.push({ usuario: usuario, antes: antes, ahora: ahora, linea: n, noValian: !!u.inicialesRaras, pareceNombre: !!ahora && pareceUnNombre(resto) });
  });
  // Un usuario que sale dos veces con iniciales distintas no se cambia: no se sabe cuáles valen.
  return { cambios: cambios.filter(function (c) { return !dudosos[c.usuario]; }), iguales: iguales, malas: malas };
}

// Una pestaña (primera fila, la cabecera) como lista de objetos por el nombre de cada columna.
export function tablaDe(matriz) {
  if (!Array.isArray(matriz) || !matriz.length) return [];
  const cabecera = matriz[0].map(celda);
  const filas = [];
  for (let r = 1; r < matriz.length; r++) {
    const fila = matriz[r] || [], objeto = {};
    let vacia = true;
    for (let c = 0; c < cabecera.length; c++) {
      if (!cabecera[c]) continue;
      const v = fila[c] === undefined || fila[c] === null ? "" : fila[c];
      if (v !== "") vacia = false;
      objeto[cabecera[c]] = v;
    }
    if (!vacia) filas.push(objeto);
  }
  return filas;
}

// De una pestaña, solo las columnas que se piden y en ese orden (la que falte sale vacía). Sirve para que de
// «Accesos» no salga nunca la huella de las contraseñas.
export function soloColumnas(matriz, nombres) {
  if (!Array.isArray(matriz) || !matriz.length) return [nombres.slice()];
  const cabecera = matriz[0].map(celda), sitios = nombres.map(function (n) { return cabecera.indexOf(n); });
  return [nombres.slice()].concat(matriz.slice(1).map(function (fila) {
    return sitios.map(function (c) { return c < 0 || fila[c] === undefined || fila[c] === null ? "" : fila[c]; });
  }));
}

const FORMA_DE_DIA = /^\d{4}-\d{2}-\d{2}$/;
function numeroDeDia(dia) { return Math.round(Date.UTC(+dia.slice(0, 4), +dia.slice(5, 7) - 1, +dia.slice(8, 10)) / 86400000); }
// Cuántos días van de un día a otro («2027-01-10» → «2027-01-12» son 2). null si alguno no es un día.
export function diasEntre(desde, hasta) {
  if (!FORMA_DE_DIA.test(celda(desde)) || !FORMA_DE_DIA.test(celda(hasta))) return null;
  return numeroDeDia(hasta) - numeroDeDia(desde);
}

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
// «2027-01-12» se lee «12 de enero».
export function diaLeido(dia) {
  const s = celda(dia).slice(0, 10);
  if (!FORMA_DE_DIA.test(s)) return "";
  return Number(s.slice(8, 10)) + " de " + MESES[Number(s.slice(5, 7)) - 1];
}
// Cuánto hace de un día: «hoy», «ayer», «hace 3 días», «el 12 de enero» o «todavía no».
export function haceCuanto(dia, hoy) {
  const d = celda(dia).slice(0, 10), n = diasEntre(d, hoy);
  if (n === null) return "todavía no";
  if (n <= 0) return "hoy";
  if (n === 1) return "ayer";
  if (n <= 6) return "hace " + n + " días";
  return "el " + diaLeido(d);
}

const NOMBRE_DE_JUEGO = { matemopolis: "Matemópolis", lalupa: "La Lupa", multiplicopolis: "Multiplicópolis", pabellon: "El Pabellón", verbopolis: "Verbópolis" };
export function nombreDeJuego(juego) { return NOMBRE_DE_JUEGO[juego] || celda(juego); }

function numeroDe(v) {
  if (typeof v === "number") return isFinite(v) ? v : 0;
  const s = celda(v).replace(",", ".");
  return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : 0;
}

// Las únicas columnas del libro que lee la página del maestro.
export const COLUMNAS_QUE_SE_LEEN = {
  Clases: ["aula", "curso", "estado", "t1_hasta", "t2_hasta", "de_casa", "creada", "alumnos"],
  Alumnos: ["usuario", "iniciales", "lista", "aula", "estado", "figura", "alta"],
  Accesos: ["usuario", "cambiada", "cerrado", "bloqueos"],
  Sesiones: ["fecha", "usuario", "juego", "donde", "minutos", "recibido"],
  Destrezas: ["usuario", "actualizado"],
  Partidas: ["usuario", "actualizado"],
  Avisos: ["fecha", "tipo", "aula", "usuario", "juego", "veces", "detalle"],
};

// El día que hay en una celda de fecha escrita a mano («2026-12-22», «22/12/2026», «22-12-2026», «22/12/26»), como
// «2026-12-22». «» si no es un día. Las mismas formas que entiende el programa de la hoja.
export function diaDeCelda(v) {
  const s = celda(v), m = /^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4}|\d{2})$/.exec(s);
  const dos = function (n) { return n < 10 ? "0" + n : "" + n; };
  const dia = m ? (m[3].length === 2 ? "20" + m[3] : m[3]) + "-" + dos(+m[2]) + "-" + dos(+m[1]) : /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : "";
  if (!FORMA_DE_DIA.test(dia)) return "";
  const d = new Date(dia + "T00:00:00Z");
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === dia ? dia : "";
}
// Qué les pasa a las dos fechas de los trimestres de una clase: «» (están bien), «faltan», «mal» (hay algo escrito
// que no es una fecha) u «orden» (la primera no es anterior a la segunda). Lo mismo que decide el programa.
export function estadoDeFechas(t1, t2) {
  const d1 = diaDeCelda(t1), d2 = diaDeCelda(t2);
  if ((celda(t1) && !d1) || (celda(t2) && !d2)) return "mal";
  if (!d1 || !d2) return "faltan";
  return d1 < d2 ? "" : "orden";
}

// Lo que la página enseña del libro, a partir de las pestañas tal como están (cada una, una lista de filas con
// su cabecera). De «Accesos» solo se miran el día de la contraseña y si está cerrado: la huella no sale de aquí.
// «hoy» es el día según el reloj del libro («2027-01-12»).
export function resumenDelLibro(pestanas, hoy) {
  const p = pestanas || {};
  const accesos = {};
  tablaDe(p.Accesos).forEach(function (f) { accesos[celda(f.usuario)] = { cambiada: celda(f.cambiada).slice(0, 10), cerrado: celda(f.cerrado), bloqueadoHasta: bloqueadoHasta(f.bloqueos, hoy) }; });

  // A qué hora de hoy llegó a la hoja lo último de cada usuario (lo de casa llega sin hora: no cuenta aquí).
  const guardadoHoy = {};
  function mirarHora(usuario, instante) {
    const u = celda(usuario), s = celda(instante);
    if (!u || s.slice(0, 10) !== hoy || !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(s)) return;
    const hora = s.slice(11, 16);
    if (!guardadoHoy[u] || hora > guardadoHoy[u]) guardadoHoy[u] = hora;
  }
  tablaDe(p.Sesiones).forEach(function (f) { mirarHora(f.usuario, f.recibido); });
  tablaDe(p.Destrezas).forEach(function (f) { mirarHora(f.usuario, f.actualizado); });
  tablaDe(p.Partidas).forEach(function (f) { mirarHora(f.usuario, f.actualizado); });

  // Las sesiones, por usuario.
  const uso = {};
  tablaDe(p.Sesiones).forEach(function (f) {
    const usuario = celda(f.usuario), fecha = celda(f.fecha).slice(0, 10), hace = diasEntre(fecha, hoy);
    if (!usuario || hace === null) return;
    const u = uso[usuario] || (uso[usuario] = { ultimoDia: "", ultimoDonde: "", dias: {}, dias7: {}, minutos7: 0, juegos: {} });
    const donde = celda(f.donde) === "aula" ? "aula" : "casa";
    u.dias[fecha] = true;
    if (fecha > u.ultimoDia) { u.ultimoDia = fecha; u.ultimoDonde = donde; }
    else if (fecha === u.ultimoDia && donde === "aula") u.ultimoDonde = "aula";
    if (hace >= 0 && hace < 7) { u.dias7[fecha] = true; u.minutos7 += numeroDe(f.minutos); }
    if (hace >= 0 && hace < 30 && celda(f.juego)) u.juegos[celda(f.juego)] = true;
  });

  const porAula = {};
  tablaDe(p.Alumnos).forEach(function (f) {
    const usuario = celda(f.usuario), aula = celda(f.aula);
    if (!usuario || !aula) return;
    const u = uso[usuario] || { ultimoDia: "", ultimoDonde: "", dias: {}, dias7: {}, minutos7: 0, juegos: {} };
    const a = accesos[usuario] || { cambiada: "", cerrado: "", bloqueadoHasta: "" };
    (porAula[aula] || (porAula[aula] = [])).push({
      // Solo unas iniciales que cumplan la regla. Si en la celda hay otra cosa (un nombre entero, escrito a mano en el
      // libro), no se enseña ni se imprime en ningún sitio: la página solo avisa de que hay que corregirla.
      usuario: usuario, iniciales: inicialesLimpias(celda(f.iniciales)) || "", inicialesRaras: inicialesLimpias(celda(f.iniciales)) === null,
      // El número de lista, si lo tiene (solo uno que cumpla la regla: lo demás no se enseña).
      lista: listaLimpia(celda(f.lista)) || "", estado: celda(f.estado).toLowerCase() || "activo", figura: numeroDe(f.figura), alta: celda(f.alta).slice(0, 10),
      cambiada: a.cambiada, cerrado: a.cerrado, bloqueadoHasta: a.bloqueadoHasta, guardadoHoy: guardadoHoy[usuario] || "",
      ultimoDia: u.ultimoDia, ultimoDonde: u.ultimoDonde, diasEnTotal: Object.keys(u.dias).length,
      dias7: Object.keys(u.dias7).length, minutos7: Math.round(u.minutos7), juegos: Object.keys(u.juegos).sort(),
    });
  });

  const clases = tablaDe(p.Clases).filter(function (f) { return celda(f.aula); }).map(function (f) {
    const aula = celda(f.aula);
    // Por número de lista (los que no lo tienen, detrás) y, si no, por usuario.
    const usuarios = (porAula[aula] || []).sort(function (a, b) {
      const la = a.lista || Infinity, lb = b.lista || Infinity;
      if (la !== lb) return la < lb ? -1 : 1;
      return a.usuario < b.usuario ? -1 : a.usuario > b.usuario ? 1 : 0;
    });
    const alumnos = usuarios.filter(function (u) { return u.estado === "activo"; });
    // Las tarjetas de reserva no son alumnos. El libro sabe cuántos alumnos dijo el maestro (columna «alumnos»): las
    // tarjetas que sobran y que nadie ha estrenado se cuentan aparte, para que «2 de 25 han jugado» sea verdad y
    // «todavía no han entrado» pueda llegar a cero.
    const dichos = numeroDe(f.alumnos), sinEstrenar = alumnos.filter(function (u) { return !u.ultimoDia; }).length;
    const reserva = dichos > 0 ? Math.max(0, Math.min(alumnos.length - dichos, sinEstrenar)) : 0;
    return {
      aula: aula, grupo: aula.split("-")[0], curso: celda(f.curso), estado: celda(f.estado).toLowerCase() || "abierta",
      t1_hasta: diaDeCelda(f.t1_hasta), t2_hasta: diaDeCelda(f.t2_hasta), fechas: estadoDeFechas(f.t1_hasta, f.t2_hasta),
      de_casa: celda(f.de_casa) || "progreso", creada: celda(f.creada).slice(0, 10),
      usuarios: usuarios,
      alumnos: alumnos.length - reserva,
      reservaSinRepartir: reserva,
      hanJugadoHoy: alumnos.filter(function (u) { return u.ultimoDia === hoy; }).length,
      hanJugadoEstaSemana: alumnos.filter(function (u) { return u.dias7 > 0; }).length,
      nuncaHanJugado: sinEstrenar - reserva,
    };
  });

  const avisos = tablaDe(p.Avisos).map(function (f) {
    return { fecha: celda(f.fecha).slice(0, 10), tipo: celda(f.tipo), aula: celda(f.aula), usuario: celda(f.usuario), juego: celda(f.juego), veces: numeroDe(f.veces) || 1, detalle: celda(f.detalle) };
  }).filter(function (a) { return a.fecha && a.detalle; });
  avisos.sort(function (a, b) { return a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : 0; });

  return { hoy: hoy, clases: clases, avisos: avisos.slice(0, 20) };
}

// De la celda «bloqueos» de «Accesos», hasta qué hora de hoy está bloqueado un usuario y desde dónde:
// «17:05 (desde fuera del aula)». «» si hoy no tiene ningún bloqueo con hora.
export function bloqueadoHasta(bloqueos, hoy) {
  const out = [];
  celda(bloqueos).split(";").forEach(function (trozo) {
    const m = /^(aula|casa) (\d{4}-\d{2}-\d{2}): \d+ bloqueos, \d+ fallos, hasta (\d{2}:\d{2})$/.exec(celda(trozo));
    if (m && m[2] === hoy) out.push(m[3] + (m[1] === "aula" ? " (desde el aula)" : " (desde fuera del aula)"));
  });
  return out.join(" y ");
}

// Lo que conviene preguntar antes de crear una clase, con las clases que ya hay en el libro. Son las mismas frases
// que da el programa (núcleo, avisosDeClaseNueva), para poder preguntarlo en la página antes de mandar la orden.
export function avisosDeClaseNueva(datos, clases) {
  const d = datos || {}, avisos = [];
  const grupo = celda(d.grupo).toUpperCase().normalize("NFD").replace(/[^A-Z0-9]/g, "").slice(0, 8), curso = celda(d.curso);
  if (!grupo) return avisos;
  const iguales = (clases || []).filter(function (c) { return c.estado === "abierta" && c.grupo === grupo; });
  if (iguales.length) {
    avisos.push("Ya existe la clase " + grupo + " (código " + iguales[0].aula + "). Si has perdido las tarjetas, no hace falta otra clase: usa «Tarjetas nuevas para toda la clase». ¿Quieres de verdad otra " + grupo + "?");
  }
  if (/^[1-6]/.test(grupo) && /^[1-6]$/.test(curso) && grupo.charAt(0) !== curso) {
    avisos.push("El grupo " + grupo + " empieza por " + grupo.charAt(0) + " y has elegido el curso " + curso + ".º. El curso decide qué criterios de evaluación se usan. ¿Es de verdad de " + curso + ".º?");
  }
  return avisos;
}

// Cómo se titulan y se explican unas tarjetas recién creadas. Solo las de una clase nueva llevan número: el número
// de tarjeta no está guardado en el libro, así que al dar contraseñas nuevas o al añadir alumnos no se puede repetir
// la numeración, y prometer «la tarjeta 1 es para el número 1 de lista» sería mentira.
// Con «conLista» (alumnos añadidos desde la lista de la clase), cada tarjeta lleva su número de lista y sus iniciales.
export function titulosDeTarjetas(datos) {
  const d = datos || {}, tarjetas = d.tarjetas || [];
  const numeradas = d.numeradas !== false && tarjetas.length > 0 && tarjetas.every(function (t) { return Number(t.tarjeta) > 0; });
  const soloClaves = !numeradas && !!d.soloClaves;
  if (soloClaves && d.conLista) {
    const base = titulosDeTarjetas(Object.assign({}, d, { conLista: false }));
    base.aviso = "Los usuarios son los mismos de antes: cada niño sigue siendo el mismo usuario, con otra contraseña. Las tarjetas no llevan número de tarjeta: van por número de lista, con ese número y sus iniciales en la línea «Es de:». Repártelas así.";
    return base;
  }
  if (!numeradas && !soloClaves && d.conLista) {
    return {
      numeradas: false, soloClaves: false,
      titulos: tarjetas.map(function () { return "Tarjeta añadida"; }),
      pie: "Cada tarjeta lleva el número de lista y las iniciales que pegaste. Guarda esta hoja bajo llave: el programa no puede volver a enseñar las contraseñas.",
      aviso: "Estas tarjetas son de usuarios nuevos y no llevan número de tarjeta: van por número de lista, con sus iniciales en la línea «Es de:».",
    };
  }
  return {
    numeradas: numeradas, soloClaves: soloClaves,
    titulos: tarjetas.map(function (t) { return numeradas ? "Tarjeta " + t.tarjeta : soloClaves ? "Contraseña nueva" : "Tarjeta añadida"; }),
    pie: numeradas ? "La tarjeta 1 es para el número 1 de lista. Guarda esta hoja bajo llave: es tu copia de las contraseñas y tu llave. El programa no puede volver a enseñarlas."
      : soloClaves ? "Los usuarios no cambian, solo las contraseñas. Reparte por USUARIO mirando tu llave, no por número de tarjeta: estas tarjetas no llevan número. Si nunca llegaste a repartir las anteriores, esta hoja es tu llave: reparte como quieras y apunta al lado de cada usuario de quién es. Guarda esta hoja bajo llave (junto a la anterior, si la tienes): el programa no puede volver a enseñar las contraseñas."
        : "Estas tarjetas no llevan número. Apunta a mano de quién es cada una y añádelas a tu llave. Guarda esta hoja bajo llave: el programa no puede volver a enseñar las contraseñas.",
    aviso: numeradas ? "" : soloClaves ? "Los usuarios son los mismos de antes: cada niño sigue siendo el mismo usuario, con otra contraseña. Las tarjetas van por orden de usuario y sin número. Repártelas mirando en tu llave de quién es cada usuario. Si no tienes llave porque nunca llegaste a repartir las anteriores, reparte estas como quieras y apunta a mano, en la hoja del maestro, de quién es cada una: esa hoja será tu llave."
      : "Estas tarjetas son de usuarios nuevos y van sin número, por orden de usuario. Apunta a mano de quién es cada una.",
  };
}

// Lo mismo que comprueba el programa antes de crear una clase, para decirlo en la página sin esperar a la hoja.
// Devuelve una frase con lo que falla, o «» si todo vale.
export function pegaDeClaseNueva(datos) {
  const d = datos || {};
  const grupo = celda(d.grupo).toUpperCase().normalize("NFD").replace(/[^A-Z0-9]/g, "");
  if (!grupo) return "Escribe el grupo con letras o cifras, como 5B.";
  if (grupo.length > 8) return "El grupo no puede tener más de ocho letras o cifras.";
  if (!/^[1-6]$/.test(celda(d.curso))) return "Elige el curso: un número del 1 al 6.";
  const alumnos = Number(d.alumnos), reserva = Number(d.reserva);
  if (!(alumnos >= 1 && alumnos <= 40 && Math.floor(alumnos) === alumnos)) return "Una clase tiene entre 1 y 40 alumnos.";
  if (!(reserva >= 0 && reserva <= 5 && Math.floor(reserva) === reserva)) return "Las tarjetas de reserva son entre 0 y 5.";
  return "";
}

// La tabla para pegar en una hoja de cálculo del maestro (su llave, fuera de este libro): tarjeta, usuario y aula,
// separados por tabuladores, una línea por tarjeta. Con «conClave», también la contraseña (decisión del maestro).
export function textoParaLaLlave(tarjetas, aula, conClave) {
  return (tarjetas || []).map(function (t) {
    // Una tarjeta sin número (contraseñas nuevas, alumnos añadidos) deja la primera columna vacía.
    return [Number(t.tarjeta) > 0 ? t.tarjeta : "", t.usuario, aula].concat(conClave ? [t.clave] : []).join("\t");
  }).join("\n");
}

// La dirección de la puerta que usan los juegos termina en «/exec». La que termina en «/dev» es la de pruebas del
// editor de Google: solo le funciona al maestro y lleva otras letras, así que no vale ni para enlaces ni para tarjetas.
export function esPuertaDeAlumnos(puerta) { return /^https:\/\/[^\s?#]+\/exec$/.test(celda(puerta)) || /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/exec$/.test(celda(puerta)); }
// Las últimas letras de la dirección de la puerta, que van impresas en las tarjetas para reconocer un enlace falso.
// Son las mismas que calcula el programa al sacar los enlaces. «» si la dirección no es la de los alumnos.
export function finalDeLaPuerta(puerta) {
  if (!esPuertaDeAlumnos(puerta)) return "";
  return celda(puerta).replace(/\/exec$/, "").slice(-3);
}

// Los pasos que quedan a mano después de «Cerrar el curso» (diseño, apartado 9.4). Los nombres de los botones de
// Google Drive están leídos en su ayuda en español el 29/11/2026; los de Apps Script, solo en inglés.
export const PASOS_PARA_BORRAR_EL_CURSO = [
  { id: "seneca", texto: "Pasa a Séneca lo que cuente y espera a que acabe el plazo de reclamaciones." },
  { id: "cerrar", texto: "Cierra el curso con el botón de esta página. La puerta deja de admitir nada y los dispositivos, al saberlo, borran lo que tengan del cuaderno." },
  { id: "archivar", texto: "En Apps Script: Implementar → Gestionar implementaciones, elige la implementación y pulsa «Archivar». Así la dirección de la puerta deja de contestar." },
  { id: "libro", texto: "En Google Drive: botón derecho sobre el libro del cuaderno → «Mover a la papelera». Después, a la izquierda, «Papelera» → «Vaciar papelera» → «Eliminar definitivamente». No vale borrar filas: el historial de versiones las conserva." },
  { id: "copias", texto: "Borra igual cualquier copia o descarga, y la hoja de cálculo tuya donde hayas pegado la llave, si la hiciste. Tu hoja de contraseñas y la llave de papel, a la trituradora del centro." },
  { id: "dispositivos", texto: "En los dispositivos del aula que no se hayan vuelto a encender: zona del maestro del juego → «Borrar este dispositivo»." },
  { id: "fecha", texto: "Apunta la fecha del borrado." },
];
