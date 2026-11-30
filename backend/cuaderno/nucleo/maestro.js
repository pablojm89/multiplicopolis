// Lo que hace el maestro desde el menú «Cuaderno» de la hoja (diseño, apartado 1.2). Nada de esto se puede pedir
// por la puerta pública: no hay ninguna acción del protocolo que llegue aquí.
// Cada función recibe el entorno (almacén, caja de secretos, memoria rápida, cerrojo, reloj y azar) y devuelve
// datos; enseñarlos (cuadros, tarjetas) es cosa del adaptador.

import { PESTANAS, PARA_SENECA, LISTA, DURACION, RITMO_POR_DEFECTO, JUEGOS, AREA_DE_JUEGO, COLA_DE_AULA, DIFERENCIA_DE_PROPUESTA } from "./constantes.js";
import { ANIMALES, PALABRAS } from "./palabras.js";
import { fallo, texto, numero, esSi, esNo, diaDe, diaDeCelda, sumarDias, diaDeLaSemana, notaEntera, calificacionDe, criterioCorto, enteroAlAzar, textoAlAzar, barajar, inicialesLimpias, listaLimpia, FORMA_USUARIO, FORMA_AULA } from "./utiles.js";
import { nuevoContexto, abrirTabla, recordarEsquema, columnaDe, columnasDe, filasDe, ponerCampos, ponerColumna, anadirFilas, borrarFilasDe, conEscritura, avisar } from "./tablas.js";
import { secretoNuevo, huellaNueva, ajustesDe } from "./permisos.js";
import { clasesDe, trimestreDe, olvidarUsuario, olvidar, accesosSinLoViejo } from "./acceso.js";

function conTurno(ctx, tarea) {
  let resultado;
  if (!conEscritura(ctx, DURACION.esperaEscribir, function () { resultado = tarea(); })) throw fallo("ocupado");
  return resultado;
}
function todas(t) { const out = []; for (let i = 1; i <= t.filas; i++) out.push(i); return out; }
function indicesDonde(columna, prueba) { const out = []; columna.forEach(function (v, i) { if (prueba(texto(v))) out.push(i + 1); }); return out; }

/* ── La fecha de fin de curso ─────────────────────────────────── */
// Lee la fecha que escribe el maestro («2027-09-30» o «30/09/2027») y la comprueba. Ese día el programa empieza a
// recordarle al maestro que toca cerrar el curso y borrar el libro. Los dispositivos NO borran nada por la fecha:
// solo borran lo suyo cuando el maestro cierra el curso (o cuando la puerta lleva una semana sin existir pasada la
// fecha). No se admite una fecha que ya ha pasado ni una a más de catorce meses, y nunca se cambia por otra en silencio.
export function leerFinDeCurso(escrito, hoy) {
  const dia = diaDeCelda(escrito);
  if (!dia) throw new Error("No entiendo esa fecha. Escríbela como 30/09/2027 o como 2027-09-30.");
  if (dia <= hoy) throw new Error("Esa fecha (" + dia + ") ya ha pasado. La fecha de fin de curso es el día en que toca cerrar y borrar este curso: tiene que ser un día que todavía no ha llegado.");
  if (dia > sumarDias(hoy, 430)) throw new Error("Esa fecha (" + dia + ") queda a más de catorce meses. Un libro vale para un curso: comprueba el año.");
  return dia;
}
// El 30 de septiembre que cierra el curso escolar en el que cae un día.
export function finDeCursoPorDefecto(hoy) {
  return (Number(hoy.slice(0, 4)) + (hoy.slice(5, 7) >= "09" ? 1 : 0)) + "-09-30";
}
// «Cambiar la fecha de fin de curso». Los dispositivos la aprenden la próxima vez que hablan con la puerta.
// Una fecha a menos de un mes es casi siempre un error al teclear (el año, o el mes): se pide confirmación.
export function cambiarFin(entorno, datos) {
  const ctx = nuevoContexto(entorno), d = datos || {};
  ajustesDe(ctx);
  const fin = leerFinDeCurso(d.fin, ctx.hoy);
  if (fin < sumarDias(ctx.hoy, 30) && !d.confirmada) {
    const err = new Error("Esa fecha (" + fin + ") queda a menos de un mes. Ese día el programa empezará a recordarte que toca cerrar el curso y borrar el libro. ¿Es de verdad esa?");
    err.pideConfirmacion = true;
    throw err;
  }
  entorno.caja.escribir("fin", fin);
  return { fin: fin };
}

/* ── Las fechas de los trimestres ─────────────────────────────── */
// «El primer trimestre acaba el…» y «El segundo acaba el…», de una clase. Deciden a qué trimestre va cada nota,
// así que se comprueban: que se entienden, que la primera es anterior a la segunda y que las dos caen dentro del
// curso (después de crear la clase, o como mucho un año antes de hoy, y antes del fin de curso).
export function leerTrimestres(datos, hoy, fin) {
  const d = datos || {}, t1 = diaDeCelda(d.t1), t2 = diaDeCelda(d.t2);
  if (!texto(d.t1) || !texto(d.t2)) throw new Error("Faltan las dos fechas: el día en que acaba el primer trimestre y el día en que acaba el segundo.");
  if (!t1) throw new Error("No entiendo la fecha del primer trimestre («" + texto(d.t1).slice(0, 30) + "»). Escríbela como 22/12/2026.");
  if (!t2) throw new Error("No entiendo la fecha del segundo trimestre («" + texto(d.t2).slice(0, 30) + "»). Escríbela como 19/03/2027.");
  if (!(t1 < t2)) throw new Error("El primer trimestre (" + t1 + ") tiene que acabar antes que el segundo (" + t2 + "). ¿Están cambiadas de sitio?");
  if (fin && !(t2 < fin)) throw new Error("El segundo trimestre (" + t2 + ") tiene que acabar antes del fin de curso (" + fin + "). Comprueba el año.");
  if (t1 < sumarDias(hoy, -330) || t2 < sumarDias(hoy, -330)) throw new Error("Esas fechas son de hace casi un año o más. Un libro vale para un curso: comprueba el año.");
  return { t1: t1, t2: t2 };
}
export function ponerTrimestres(entorno, datos) {
  const ctx = nuevoContexto(entorno), d = datos || {}, aula = String(d.aula);
  const fechas = leerTrimestres(d, ctx.hoy, entorno.caja.leer("fin") || "");
  return conTurno(ctx, function () {
    claseDelLibro(ctx, aula);
    const clases = abrirTabla(ctx, "Clases"), fila = indicesDonde(columnaDe(ctx, clases, "aula"), function (a) { return a === aula; })[0];
    ponerCampos(ctx, clases, fila, { t1_hasta: fechas.t1, t2_hasta: fechas.t2 });
    olvidar(ctx, "clases");
    entorno.caja.escribir("epoca", String(ctx.ahora));
    return { aula: aula, t1: fechas.t1, t2: fechas.t2 };
  });
}

/* ── Preparar ─────────────────────────────────────────────────── */
// Crea las pestañas que falten con sus cabeceras, completa las columnas que una versión nueva traiga de más y,
// solo la primera vez, genera los secretos del libro. Nunca vuelve a generar un secreto que ya existe.
export function preparar(entorno, opciones) {
  const ctx = nuevoContexto(entorno), op = opciones || {};
  const caja = entorno.caja, almacen = entorno.almacen;
  const haySecretos = !!caja.leer("ingrediente");
  const fin = op.fin !== undefined && op.fin !== "" && op.fin !== null ? leerFinDeCurso(op.fin, ctx.hoy) : "";
  // Huellas sin ingrediente secreto: el libro es una copia de otro, y ninguna contraseña valdría.
  if (!haySecretos && !op.aceptarCopia && almacen.existe("Accesos") && almacen.tamano("Accesos").filas > 1) {
    return { copia: true, creadas: [], secretos: false, mensaje: "Este libro es una copia: hay que generar contraseñas nuevas." };
  }
  return conTurno(ctx, function () {
    const creadas = [];
    Object.keys(PESTANAS).forEach(function (nombre) {
      const def = PESTANAS[nombre];
      if (!almacen.existe(nombre)) {
        almacen.crear(nombre, def.programa.concat(def.maestro), { gris: !!def.gris });
        creadas.push(nombre);
      } else {
        // Una pestaña con ese nombre pero vacía del todo: se le pone la cabecera.
        if (almacen.tamano(nombre).filas === 0) almacen.escribir(nombre, 1, 1, [def.programa.concat(def.maestro)]);
        const t = abrirTabla(ctx, nombre);
        // Una columna del maestro que ya no esté se vuelve a poner al final.
        def.maestro.forEach(function (c) {
          if (!t.col[c]) { almacen.escribir(nombre, 1, almacen.tamano(nombre).columnas + 1, [[c]]); }
        });
      }
      recordarEsquema(ctx, nombre);
    });
    if (!haySecretos) {
      caja.escribir("ingrediente", secretoNuevo(entorno.azar, 43));
      caja.escribir("firma", secretoNuevo(entorno.azar, 43));
      caja.escribir("credencial", secretoNuevo(entorno.azar, 32));
      caja.escribir("libro", "b-" + textoAlAzar(entorno.azar, 8, "abcdefghjkmnpqrstuvwxyz23456789"));
      caja.escribir("ritmo", String(RITMO_POR_DEFECTO));
    }
    if (fin) caja.escribir("fin", fin);
    else if (!caja.leer("fin")) caja.escribir("fin", finDeCursoPorDefecto(ctx.hoy));   // por defecto, el 30 de septiembre que cierra este curso
    olvidar(ctx, "clases");
    return { copia: false, creadas: creadas, secretos: !haySecretos, libro: caja.leer("libro"), fin: caja.leer("fin") };
  });
}

// Lo que el menú enseña del libro. No devuelve ningún secreto.
export function estadoDelLibro(entorno) {
  const caja = entorno.caja, hoy = diaDe(entorno.reloj());
  const fin = caja.leer("fin") || "";
  return {
    preparado: !!caja.leer("ingrediente"), cerrado: caja.leer("cerrado") === "si", libro: caja.leer("libro") || "", fin: fin,
    ritmo: Number(caja.leer("ritmo")) || RITMO_POR_DEFECTO,
    pasadoDeFecha: !!fin && hoy > fin,   // si en octubre el libro sigue existiendo, el menú lo recuerda
  };
}

/* ── Clases, usuarios y contraseñas ───────────────────────────── */
function usuariosUsados(ctx) {
  const usados = {};
  columnaDe(ctx, abrirTabla(ctx, "Alumnos"), "usuario").forEach(function (u) { usados[texto(u)] = true; });
  return usados;
}
// Dentro de una clase no se repite el animal mientras queden animales libres: con dos «Medusa» en la lista,
// un niño de ocho años entra en el usuario de su compañero. «animalesDeLaClase» se va llenando.
function usuarioNuevo(azar, usados, animalesDeLaClase) {
  const libres = ANIMALES.filter(function (a) { return !animalesDeLaClase[a]; });
  const dondeElegir = libres.length ? libres : ANIMALES;
  for (let k = 0; k < 2000; k++) {
    const animal = dondeElegir[enteroAlAzar(azar, dondeElegir.length)], u = animal + "-" + (10 + enteroAlAzar(azar, 90));
    if (!usados[u]) { usados[u] = true; animalesDeLaClase[animal] = true; return u; }
  }
  throw new Error("No quedan usuarios libres en este libro.");
}
function porUsuario(a, b) { return a.usuario < b.usuario ? -1 : a.usuario > b.usuario ? 1 : 0; }
// Una palabra corta y dos cifras: 50.000 combinaciones. La genera el programa; el niño no la elige.
function claveNueva(azar) {
  const cifras = enteroAlAzar(azar, 100);
  return PALABRAS[enteroAlAzar(azar, PALABRAS.length)] + (cifras < 10 ? "0" : "") + cifras;
}

// Crea usuarios en una clase. Las filas de «Alumnos», las de «Accesos» y las tarjetas van en tres órdenes al azar
// distintos, y el número de tarjeta no se guarda en ningún sitio.
// Por eso las tarjetas solo se numeran («numeradas») al crear la clase: es la única vez que «la tarjeta 1 es para
// el número 1 de lista» puede ser verdad. Las de alumnos añadidos después van sin número y por orden de usuario.
// «personas» (al dar de alta desde la lista de clase): [{ iniciales, lista }] de los primeros usuarios que se crean,
// en el orden de la lista. Entonces cada uno lleva sus iniciales y su número de lista en «Alumnos», y las tarjetas
// van por ese orden (la tarjeta 1 es la del número 1 de lista, de verdad); las de reserva, detrás y sin nada.
function crearUsuarios(ctx, clase, cuantos, usuarioDePantalla, personas) {
  const azar = ctx.e.azar, ingrediente = ajustesDe(ctx).ingrediente, deLista = personas || [];
  const usados = usuariosUsados(ctx), nuevos = [], animales = {}, numeradas = !!usuarioDePantalla;
  Object.keys(usados).forEach(function (u) { if (clase.yaEstan && clase.yaEstan[u]) animales[u.split("-")[0]] = true; });
  for (let i = 0; i < cuantos; i++) {
    const nuevo = { usuario: usuarioNuevo(azar, usados, animales), clave: claveNueva(azar), estado: "activo", figura: 1 + enteroAlAzar(azar, 24), iniciales: "", lista: "" };
    if (deLista[i]) { nuevo.iniciales = deLista[i].iniciales; nuevo.lista = deLista[i].lista; }
    nuevos.push(nuevo);
  }
  const pantalla = usuarioDePantalla ? { usuario: usuarioDePantalla, clave: claveNueva(azar), estado: "pantalla", figura: 0, iniciales: "", lista: "" } : null;
  const todos = pantalla ? nuevos.concat([pantalla]) : nuevos;
  // Con la columna de las iniciales o la del número de lista que falte (un libro de antes): solo se escriben si hay algo que poner.
  const conLista = deLista.length > 0;
  anadirFilas(ctx, abrirTabla(ctx, "Alumnos"), barajar(azar, nuevos).concat(pantalla ? [pantalla] : []).map(function (u) {
    const fila = { usuario: u.usuario, aula: clase.aula, curso: clase.curso, estado: u.estado, figura: u.figura, alta: ctx.hoy, desbloquear: false };
    if (conLista) { fila.iniciales = u.iniciales; fila.lista = u.lista; }
    return fila;
  }));
  anadirFilas(ctx, abrirTabla(ctx, "Accesos"), barajar(azar, todos).map(function (u) {
    return { usuario: u.usuario, huella: huellaNueva(azar, ingrediente, u.clave), cambiada: ctx.hoy, cerrado: "", bloqueos: "" };
  }));
  olvidar(ctx, "lista:" + clase.aula);
  const orden = conLista ? nuevos.slice() : numeradas ? barajar(azar, nuevos) : nuevos.slice().sort(porUsuario);
  return {
    aula: clase.aula, curso: clase.curso, numeradas: numeradas,
    tarjetas: orden.map(function (u, i) {
      const t = { tarjeta: numeradas ? i + 1 : 0, usuario: u.usuario, clave: u.clave };
      if (conLista) { t.iniciales = u.iniciales; t.lista = u.lista; }
      return t;
    }),
    pantalla: pantalla ? { usuario: pantalla.usuario, clave: pantalla.clave } : null,
  };
}

// Las iniciales que llegan al dar de alta desde la lista de clase: una por alumno, en el orden de la lista.
// null si no vienen. Si alguna no vale, no se crea nada (y el mensaje no repite lo tecleado).
function inicialesDeLaLista(iniciales) {
  if (iniciales === undefined || iniciales === null) return null;
  if (!Array.isArray(iniciales)) throw new Error("La lista de la clase no se entiende: tienen que ser las iniciales de cada alumno, una por línea.");
  if (!iniciales.length) throw new Error("La lista de la clase está vacía.");
  if (iniciales.length > 40) throw new Error("La lista tiene " + iniciales.length + " alumnos. Una clase tiene entre 1 y 40.");
  return iniciales.map(function (x, i) {
    const limpias = inicialesLimpias(x);
    if (!limpias) throw new Error("La línea " + (i + 1) + " de la lista no son unas iniciales: solo letras, puntos y espacios, hasta 12 (por ejemplo, A.G.M.). No he creado nada.");
    return limpias;
  });
}
// Si además del número de alumnos llega la lista, los dos tienen que decir lo mismo.
function cuantosConLista(dicho, lista, nombre) {
  if (dicho === undefined || dicho === null || dicho === "" || Number(dicho) === lista.length) return lista.length;
  throw new Error("La lista de la clase tiene " + lista.length + " alumnos y en «" + nombre + "» pone " + String(dicho).slice(0, 6) + ". No he creado nada: quita ese número o corrígelo.");
}

// Lo que conviene preguntar antes de crear una clase: frases para el maestro. Vacío si no hay nada raro.
export function avisosDeClaseNueva(entorno, datos) {
  const ctx = nuevoContexto(entorno), d = datos || {}, avisos = [];
  const grupo = grupoLimpio(d.grupo), curso = String(d.curso);
  if (!grupo) return avisos;
  const iguales = clasesDe(ctx, true).filter(function (c) { return c.estado === "abierta" && c.aula.split("-")[0] === grupo; });
  if (iguales.length) {
    avisos.push("Ya existe la clase " + grupo + " (código " + iguales[0].aula + "). Si has perdido las tarjetas, no hace falta otra clase: usa «Tarjetas nuevas para toda la clase». ¿Quieres de verdad otra " + grupo + "?");
  }
  if (/^[1-6]/.test(grupo) && /^[1-6]$/.test(curso) && grupo.charAt(0) !== curso) {
    avisos.push("El grupo " + grupo + " empieza por " + grupo.charAt(0) + " y has elegido el curso " + curso + ".º. El curso decide qué criterios de evaluación se usan. ¿Es de verdad de " + curso + ".º?");
  }
  return avisos;
}
function grupoLimpio(grupo) { return String(grupo || "").toUpperCase().normalize("NFD").replace(/[^A-Z0-9]/g, "").slice(0, 8); }

// «Nueva clase»: grupo («5B»), curso (1 a 6) y cuántos alumnos. Un aula es siempre un grupo-clase entero.
export function nuevaClase(entorno, datos) {
  const ctx = nuevoContexto(entorno);
  const grupo = grupoLimpio(datos.grupo);
  const deLaLista = inicialesDeLaLista(datos.iniciales);
  const curso = String(datos.curso), reserva = datos.reserva === undefined ? 2 : Number(datos.reserva);
  const cuantos = deLaLista ? cuantosConLista(datos.alumnos, deLaLista, "¿Cuántos alumnos?") : Number(datos.alumnos);
  if (!grupo) throw new Error("El grupo tiene que tener letras o cifras, como 5B.");
  if (!/^[1-6]$/.test(curso)) throw new Error("El curso tiene que ser un número del 1 al 6.");
  if (!(cuantos >= 1 && cuantos <= 40 && Math.floor(cuantos) === cuantos) || !(reserva >= 0 && reserva <= 5)) throw new Error("Una clase tiene entre 1 y 40 alumnos.");
  // Una clase repetida o un grupo que no casa con el curso se crean solo si el maestro lo ha confirmado.
  if (!datos.confirmada) {
    const avisos = avisosDeClaseNueva(entorno, datos);
    if (avisos.length) throw new Error(avisos.join(" "));
  }
  return conTurno(ctx, function () {
    // La cola al azar hace que el código de la clase sea muy difícil de adivinar probando: ocho letras de un
    // alfabeto de 31 son unos 850.000 millones de colas. Nadie la teclea: va dentro del enlace.
    const aula = grupo + "-" + textoAlAzar(entorno.azar, COLA_DE_AULA, "abcdefghjkmnpqrstuvwxyz23456789");
    // «alumnos» es cuántos alumnos dijo el maestro (sin las tarjetas de reserva): así la página no cuenta las de reserva como alumnos.
    anadirFilas(ctx, abrirTabla(ctx, "Clases"), [{ aula: aula, curso: curso, estado: "abierta", t1_hasta: "", t2_hasta: "", de_casa: "progreso", propuestas: "", creada: ctx.hoy, alumnos: cuantos }]);
    olvidar(ctx, "clases");
    const usados = usuariosUsados(ctx);
    let pantalla = "pantalla-" + grupo.toLowerCase();
    while (usados[pantalla]) pantalla = "pantalla-" + grupo.toLowerCase().slice(0, 7) + enteroAlAzar(entorno.azar, 10);
    const personas = deLaLista ? deLaLista.map(function (iniciales, i) { return { iniciales: iniciales, lista: i + 1 }; }) : null;
    const r = crearUsuarios(ctx, { aula: aula, curso: curso }, cuantos + reserva, pantalla, personas);
    r.grupo = grupo;
    if (personas) r.conLista = true;
    return r;
  });
}

function claseDelLibro(ctx, aula) {
  const c = clasesDe(ctx, true).filter(function (x) { return x.aula === aula; })[0];
  if (!c) throw new Error("No hay ninguna clase con ese código en la pestaña Clases.");
  return c;
}

// «Añadir alumnos» a una clase. Con «iniciales» (la lista de los que llegan, en orden), cada uno lleva sus iniciales
// y su número de lista, que sigue desde el mayor que ya haya en la clase, o desde «desde» si se dice. En una clase
// que ya tiene alumnos y ninguno con número (se dio de alta sin la lista), «desde» hace falta: empezar en el 1 le
// daría al recién llegado el número del primero de la lista (y su fila en «Para Séneca»).
export function anadirAlumnos(entorno, datos) {
  const ctx = nuevoContexto(entorno), deLaLista = inicialesDeLaLista(datos.iniciales);
  const cuantos = deLaLista ? cuantosConLista(datos.cuantos, deLaLista, "¿Cuántos alumnos añado?") : Number(datos.cuantos);
  if (!(cuantos >= 1 && cuantos <= 40 && Math.floor(cuantos) === cuantos)) throw new Error("Se pueden añadir entre 1 y 40 alumnos de una vez.");
  const dichoDesde = datos.desde === undefined || datos.desde === null || datos.desde === "" ? "" : listaLimpia(typeof datos.desde === "number" ? datos.desde : String(datos.desde));
  if (deLaLista && dichoDesde === null) throw new Error("El número de lista del primero que llega no vale: tiene que ser un número entero del " + LISTA.menor + " al " + LISTA.mayor + ". No he creado nada.");
  return conTurno(ctx, function () {
    const clase = claseDelLibro(ctx, String(datos.aula)), alumnos = abrirTabla(ctx, "Alumnos"), yaEstan = {}, numeros = {};
    const c = columnasDe(ctx, alumnos, ["usuario", "aula", "lista", "estado"]);
    let mayor = 0, otros = 0;
    c.usuario.forEach(function (u, i) {
      if (texto(c.aula[i]) !== clase.aula) return;
      yaEstan[texto(u)] = true;
      if (texto(c.estado[i]) !== "pantalla") otros++;
      const n = listaLimpia(c.lista[i]);
      if (n) numeros[n] = true;
      if (n && n > mayor) mayor = n;
    });
    let desde = mayor + 1;
    if (deLaLista && dichoDesde) desde = dichoDesde;
    else if (deLaLista && !mayor && otros) {
      throw new Error("Esta clase se dio de alta sin la lista: ningún alumno tiene número de lista. Di qué número de lista tiene el primero que llega (el de su lista de clase), o añádelos sin la lista. No he creado nada.");
    }
    if (deLaLista && desde + deLaLista.length - 1 > LISTA.mayor) throw new Error("Con " + deLaLista.length + " alumnos más desde el " + desde + ", el número de lista pasaría de " + LISTA.mayor + ". No he creado nada.");
    if (deLaLista) {
      for (let k = 0; k < deLaLista.length; k++) {
        if (numeros[desde + k]) throw new Error("El número de lista " + (desde + k) + " ya lo tiene otro alumno de la clase. No he creado nada.");
      }
    }
    const personas = deLaLista ? deLaLista.map(function (iniciales, i) { return { iniciales: iniciales, lista: desde + i }; }) : null;
    const r = crearUsuarios(ctx, { aula: clase.aula, curso: clase.curso, yaEstan: yaEstan }, cuantos, "", personas);
    if (personas) r.conLista = true;
    // La clase tiene ahora más alumnos (si se sabía cuántos tenía).
    if (clase.alumnos) {
      const clases = abrirTabla(ctx, "Clases"), fila = indicesDonde(columnaDe(ctx, clases, "aula"), function (a) { return a === clase.aula; })[0];
      if (fila && clases.col.alumnos) { ponerCampos(ctx, clases, fila, { alumnos: clase.alumnos + cuantos }); olvidar(ctx, "clases"); }
    }
    r.grupo = clase.aula.split("-")[0];
    r.anadidos = true;
    return r;
  });
}

// Da contraseñas nuevas a los usuarios que se digan. Anula al instante sus permisos (cambia la marca de su huella).
function clavesNuevas(ctx, usuarios) {
  const ingrediente = ajustesDe(ctx).ingrediente, accesos = abrirTabla(ctx, "Accesos");
  const enHoja = columnaDe(ctx, accesos, "usuario").map(texto), out = [];
  usuarios.forEach(function (u) {
    const clave = claveNueva(ctx.e.azar), campos = { usuario: u, huella: huellaNueva(ctx.e.azar, ingrediente, clave), cambiada: ctx.hoy, cerrado: "", bloqueos: "" };
    const i = enHoja.indexOf(u);
    if (i >= 0) ponerCampos(ctx, accesos, i + 1, campos); else anadirFilas(ctx, accesos, [campos]);
    olvidarUsuario(ctx, u);
    out.push({ usuario: u, clave: clave });
  });
  return out;
}

export function nuevaClave(entorno, datos) {
  const ctx = nuevoContexto(entorno), usuario = texto(datos.usuario);
  return conTurno(ctx, function () {
    if (!usuariosUsados(ctx)[usuario] || !FORMA_USUARIO.test(usuario)) throw new Error("Ese usuario no está en la pestaña Alumnos.");
    return clavesNuevas(ctx, [usuario])[0];
  });
}

// «Volver a generar las tarjetas de esta clase»: contraseñas nuevas para todos los que no estén de baja.
// LOS USUARIOS NO CAMBIAN, solo las contraseñas. Y como el número de tarjeta no está guardado en el libro, las
// tarjetas nuevas no se numeran: salen por orden de usuario y se reparten mirando la llave, por usuario.
export function regenerarTarjetas(entorno, datos) {
  const ctx = nuevoContexto(entorno);
  return conTurno(ctx, function () {
    const clase = claseDelLibro(ctx, String(datos.aula)), alumnos = abrirTabla(ctx, "Alumnos");
    const filas = filasDe(ctx, alumnos, indicesDonde(columnaDe(ctx, alumnos, "aula"), function (a) { return a === clase.aula; }))
      .filter(function (f) { return texto(f.estado).toLowerCase() !== "baja"; });
    const deAlumno = filas.filter(function (f) { return texto(f.estado).toLowerCase() !== "pantalla"; }).map(function (f) { return texto(f.usuario); });
    const dePantalla = filas.filter(function (f) { return texto(f.estado).toLowerCase() === "pantalla"; }).map(function (f) { return texto(f.usuario); });
    const claves = clavesNuevas(ctx, deAlumno.slice().sort()), pantalla = clavesNuevas(ctx, dePantalla.slice(0, 1))[0] || null;
    return {
      aula: clase.aula, curso: clase.curso, grupo: clase.aula.split("-")[0], numeradas: false, soloClaves: true,
      tarjetas: claves.map(function (c) { return { tarjeta: 0, usuario: c.usuario, clave: c.clave }; }), pantalla: pantalla,
    };
  });
}

/* ── Las iniciales ──────────────────────────────────────────────
   Decisión de Pablo del 30-11-2026: junto a cada usuario inventado, las iniciales del alumno («A.G.M.»), para que el
   maestro controle más rápido. Van en la columna «iniciales» de «Alumnos» y las copia el resumen a «Resumen» y a
   «Para Séneca». SOLO PARA EL MAESTRO: ninguna acción de la puerta las lee ni las devuelve, ni entran en «Avisos».
   Lo que pasa con ellas en cada orden:
     - «Tarjetas nuevas para toda la clase» y «Dar una contraseña nueva»: se quedan (el alumno es el mismo).
     - «Borrar a este alumno»: se van con su fila de «Alumnos», de «Resumen» y de «Para Séneca».
     - «Quitar esta clase»: si se borra entera, se van con sus usuarios; si se archiva, se quedan, como sus notas.
     - «Cerrar el curso»: se quedan hasta que se borra el libro entero (siete pasos), como todo lo demás.
     - «Copia de lo de este alumno»: van en la copia. Es lo que se da a una familia que pide ver los datos de su hijo,
       y las iniciales son un dato suyo que está en el libro: esconderlas sería no darle todo (documento 04).
   «lista» es [{ usuario, iniciales, lista }], uno o muchos, todos de la clase «aula». Unas iniciales vacías las
   borran. «lista» (el número de lista, opcional) corrige el número de lista de ese alumno: un entero del 1 al 99, o
   vacío para quitarlo. Si un elemento trae «lista» y no trae «iniciales», sus iniciales no se tocan.
   O se ponen todas o ninguna. Los mensajes de error no repiten nunca las iniciales tecleadas. */
export function ponerIniciales(entorno, datos) {
  const ctx = nuevoContexto(entorno), d = datos || {}, aula = String(d.aula || "");
  const lista = Array.isArray(d.lista) ? d.lista : [];
  if (!lista.length) throw new Error("No hay ningún usuario con sus iniciales.");
  if (lista.length > 60) throw new Error("De una vez se pueden poner las iniciales de 60 usuarios como mucho.");
  const pedidas = {}, numeros = {}, orden = [];
  lista.forEach(function (x, i) {
    const usuario = texto(x && x.usuario);
    if (!FORMA_USUARIO.test(usuario)) throw new Error("La línea " + (i + 1) + " no trae un usuario que se entienda (como ardilla-87).");
    const conNumero = Object.prototype.hasOwnProperty.call(x, "lista"), conIniciales = !conNumero || Object.prototype.hasOwnProperty.call(x, "iniciales");
    if (conIniciales) {
      const iniciales = inicialesLimpias(x.iniciales);
      if (iniciales === null) throw new Error("Las iniciales de " + usuario + " no valen: solo letras, puntos y espacios, hasta 12 caracteres (por ejemplo, A.G.M.).");
      if (usuario in pedidas && pedidas[usuario] !== iniciales) throw new Error(usuario + " sale dos veces, con iniciales distintas. Déjalo una sola vez.");
      pedidas[usuario] = iniciales;
    }
    if (conNumero) {
      const n = listaLimpia(x.lista);
      if (n === null) throw new Error("El número de lista de " + usuario + " no vale: tiene que ser un número entero del " + LISTA.menor + " al " + LISTA.mayor + ".");
      if (usuario in numeros && numeros[usuario] !== n) throw new Error(usuario + " sale dos veces, con números de lista distintos. Déjalo una sola vez.");
      numeros[usuario] = n;
    }
    if (orden.indexOf(usuario) < 0) orden.push(usuario);
  });
  return conTurno(ctx, function () {
    claseDelLibro(ctx, aula);
    // En un libro de antes, abrir «Alumnos» con el turno cogido le pone las columnas «iniciales» y «lista» al lado de «usuario».
    const alumnos = abrirTabla(ctx, "Alumnos"), c = columnasDe(ctx, alumnos, ["usuario", "aula", "estado", "iniciales", "lista"]), sitio = {};
    c.usuario.forEach(function (u, i) { if (texto(c.aula[i]) === aula && !(texto(u) in sitio)) sitio[texto(u)] = i; });
    const fuera = orden.filter(function (u) { return !(u in sitio); });
    if (fuera.length) throw new Error((fuera.length === 1 ? "Este usuario no es" : "Estos usuarios no son") + " de la clase " + aula.split("-")[0] + " (" + aula + "): " + fuera.join(", ") + ". No he cambiado nada.");
    const esPantalla = function (u) { return texto(c.estado[sitio[u]]).toLowerCase() === "pantalla"; };
    const pantalla = orden.filter(function (u) { return esPantalla(u) && ((u in pedidas && pedidas[u] !== "") || (u in numeros && numeros[u] !== "")); });
    if (pantalla.length) throw new Error(pantalla[0] + " es el usuario de la pantalla de la clase: no lleva iniciales ni número de lista. No he cambiado nada.");
    // Dos alumnos de la clase con el mismo número de lista, tal como quedaría: no se guarda nada.
    const quedaria = {};
    c.usuario.forEach(function (u, i) {
      const usuario = texto(u);
      if (texto(c.aula[i]) !== aula || sitio[usuario] !== i) return;
      const n = usuario in numeros ? numeros[usuario] : listaLimpia(c.lista[i]);
      if (n) (quedaria[n] = quedaria[n] || []).push(usuario);
    });
    Object.keys(numeros).forEach(function (u) {
      const n = numeros[u];
      if (n && quedaria[n].length > 1) throw new Error("El número de lista " + n + " lo tendrían " + quedaria[n].slice().sort().join(" y ") + ". Cada alumno de la clase tiene el suyo. No he cambiado nada.");
    });
    const cambianIniciales = orden.filter(function (u) { return u in pedidas && texto(c.iniciales[sitio[u]]) !== pedidas[u]; });
    const cambianNumero = orden.filter(function (u) { return u in numeros && texto(c.lista[sitio[u]]) !== String(numeros[u]); });
    escribirPorTramos(ctx, alumnos, "iniciales", cambianIniciales.map(function (u) { return [sitio[u], pedidas[u]]; }));
    escribirPorTramos(ctx, alumnos, "lista", cambianNumero.map(function (u) { return [sitio[u], numeros[u]]; }));
    const cambian = orden.filter(function (u) { return cambianIniciales.indexOf(u) >= 0 || cambianNumero.indexOf(u) >= 0; });
    return {
      aula: aula, cambiadas: cambian.length, iguales: orden.length - cambian.length,
      puestas: cambianIniciales.filter(function (u) { return pedidas[u] !== ""; }).length,
      borradas: cambianIniciales.filter(function (u) { return pedidas[u] === ""; }).length,
      numeros: cambianNumero.length,
      usuarios: cambian.slice().sort(),
    };
  });
}
// Escribe unos valores en una columna, fila a fila («cambios» es [[índice desde 0, valor]]). Las filas de una clase
// suelen estar seguidas: se escriben de una vez las que lo están.
function escribirPorTramos(ctx, t, campo, cambios) {
  const filas = cambios.map(function (x) { return x[0]; }).sort(function (a, b) { return a - b; }), valor = {};
  cambios.forEach(function (x) { valor[x[0]] = x[1]; });
  let k = 0;
  while (k < filas.length) {
    let fin = k;
    while (fin + 1 < filas.length && filas[fin + 1] === filas[fin] + 1) fin++;
    ponerColumna(ctx, t, campo, filas[k] + 1, filas.slice(k, fin + 1).map(function (i) { return valor[i]; }));
    k = fin + 1;
  }
}

/* ── Desbloquear ──────────────────────────────────────────────── */
function desbloquearA(ctx, quienes) {
  const accesos = abrirTabla(ctx, "Accesos"), alumnos = abrirTabla(ctx, "Alumnos");
  const cerrados = columnaDe(ctx, accesos, "cerrado"), bloqueos = columnaDe(ctx, accesos, "bloqueos");
  columnaDe(ctx, accesos, "usuario").forEach(function (u, i) {
    if (quienes[texto(u)] && (texto(cerrados[i]) || texto(bloqueos[i]))) ponerCampos(ctx, accesos, i + 1, { cerrado: "", bloqueos: "" });
  });
  if (alumnos.col.desbloquear) {
    const casillas = columnaDe(ctx, alumnos, "desbloquear");
    columnaDe(ctx, alumnos, "usuario").forEach(function (u, i) {
      if (quienes[texto(u)] && esSi(casillas[i])) ponerCampos(ctx, alumnos, i + 1, { desbloquear: false });
    });
  }
  Object.keys(quienes).forEach(function (u) { olvidarUsuario(ctx, u); });
  return Object.keys(quienes).length;
}
export function desbloquear(entorno, datos) {
  const ctx = nuevoContexto(entorno), quienes = {};
  quienes[texto(datos.usuario)] = true;
  return conTurno(ctx, function () { return desbloquearA(ctx, quienes); });
}
export function desbloquearClase(entorno, datos) {
  const ctx = nuevoContexto(entorno);
  return conTurno(ctx, function () {
    const alumnos = abrirTabla(ctx, "Alumnos"), aulas = columnaDe(ctx, alumnos, "aula"), quienes = {};
    columnaDe(ctx, alumnos, "usuario").forEach(function (u, i) { if (texto(aulas[i]) === String(datos.aula)) quienes[texto(u)] = true; });
    return desbloquearA(ctx, quienes);
  });
}
// Atiende las casillas «desbloquear» que el maestro haya marcado en «Alumnos» (pensado para el móvil).
export function atenderCasillas(entorno) {
  const ctx = nuevoContexto(entorno);
  if (!entorno.almacen.existe("Alumnos")) return 0;
  const alumnos = abrirTabla(ctx, "Alumnos");
  if (!alumnos.col.desbloquear) return 0;
  const casillas = columnaDe(ctx, alumnos, "desbloquear"), usuarios = columnaDe(ctx, alumnos, "usuario"), quienes = {};
  casillas.forEach(function (c, i) { if (esSi(c)) quienes[texto(usuarios[i])] = true; });
  if (!Object.keys(quienes).length) return 0;
  return conTurno(ctx, function () { return desbloquearA(ctx, quienes); });
}

// Da por viejo todo lo que el programa recordaba de «Alumnos» y «Clases» (dura cinco minutos en la memoria rápida).
// Lo llama el adaptador cuando el maestro edita a mano una de esas dos pestañas: así una baja o una clase cerrada
// escritas a mano valen al momento.
export function olvidarRecuerdos(entorno) {
  entorno.caja.escribir("epoca", String(entorno.reloj()));
  return true;
}

/* ── Secretos y ajustes ───────────────────────────────────────── */
// «Cerrar todas las sesiones»: cambia la clave de firma; todos los pases y resguardos dejan de valer al instante.
export function cerrarSesiones(entorno) {
  ajustesDe(nuevoContexto(entorno));
  entorno.caja.escribir("firma", secretoNuevo(entorno.azar, 43));
  return true;
}
// «Credencial de aula nueva»: hay que volver a abrir el enlace del aula en cada dispositivo.
export function credencialNueva(entorno) {
  ajustesDe(nuevoContexto(entorno));
  entorno.caja.escribir("credencial", secretoNuevo(entorno.azar, 32));
  return true;
}
export function cerrarCurso(entorno, datos) {
  ajustesDe(nuevoContexto(entorno));
  entorno.caja.escribir("cerrado", datos && datos.abrir ? "no" : "si");
  return true;
}
export function ponerRitmo(entorno, datos) {
  const ritmo = Number(datos.ritmo);
  if (!(ritmo >= 30 && ritmo <= 3600) || Math.floor(ritmo) !== ritmo) throw new Error("El ritmo son los segundos entre dos envíos: un número entre 30 y 3600.");
  entorno.caja.escribir("ritmo", String(ritmo));
  return ritmo;
}

// Los dos enlaces de una clase para un juego. La conexión va detrás de la almohadilla, que el navegador no manda
// a los servidores de GitHub. El enlace del aula lleva la credencial: no se le da a nadie.
export function enlacesDeClase(entorno, datos) {
  const ctx = nuevoContexto(entorno), credencial = ajustesDe(ctx).credencial;
  const aula = String(datos.aula), puerta = String(datos.puerta || ""), juego = String(datos.juego || "").split("#")[0];
  if (!FORMA_AULA.test(aula)) throw new Error("Ese código de clase no tiene la forma esperada.");
  // La puerta empieza por https. Solo la del servidor de pruebas, que vive en este mismo ordenador, puede ir sin la «s».
  const deEsteOrdenador = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//.test(puerta);
  if (!puerta) throw new Error("Falta la dirección de la puerta (la que termina en /exec).");
  if (!/^https:\/\/\S+$/.test(puerta) && !deEsteOrdenador) throw new Error("La dirección de la puerta («" + puerta.slice(0, 60) + "») no vale: tiene que empezar por https://.");
  if (!juego) throw new Error("Falta la dirección del juego (la página que abren los alumnos).");
  if (!/^https?:\/\/\S+$/.test(juego)) throw new Error("La dirección del juego («" + juego.slice(0, 60) + "») no vale: tiene que empezar por https://.");
  const comun = juego + "#cuaderno=3&puerta=" + encodeURIComponent(puerta) + "&aula=" + encodeURIComponent(aula);
  const sinCola = puerta.replace(/\/(exec|dev)$/, "");
  return { delAula: comun + "&credencial=" + encodeURIComponent(credencial), paraFamilias: comun, finalDeLaPuerta: sinCola.slice(-3) };
}

/* ── Quitar una clase ───────────────────────────────────────────
   Para la clase que sobra (por ejemplo, una creada dos veces). Si nadie ha jugado en ella, se borra entera:
   su fila de «Clases» y sus usuarios. Si alguien ha jugado, no se borra nada: se archiva (estado «cerrada»), deja
   de admitir entradas y envíos, y sus notas se quedan en el libro. «abrir» la vuelve a abrir. */
export function quitarClase(entorno, datos) {
  const ctx = nuevoContexto(entorno), d = datos || {}, aula = String(d.aula);
  return conTurno(ctx, function () {
    claseDelLibro(ctx, aula);
    const clases = abrirTabla(ctx, "Clases"), fila = indicesDonde(columnaDe(ctx, clases, "aula"), function (a) { return a === aula; })[0];
    function terminar(resultado) { olvidar(ctx, "clases"); olvidar(ctx, "lista:" + aula); entorno.caja.escribir("epoca", String(ctx.ahora)); return resultado; }
    if (d.abrir) { ponerCampos(ctx, clases, fila, { estado: "abierta" }); return terminar({ aula: aula, abierta: true, borrada: false, archivada: false }); }
    const conFilas = ["Notas", "Destrezas", "Sesiones", "Evidencias", "Partidas"].filter(function (nombre) {
      const t = abrirTabla(ctx, nombre);
      return columnaDe(ctx, t, "aula").some(function (a) { return texto(a) === aula; });
    });
    if (conFilas.length) {
      ponerCampos(ctx, clases, fila, { estado: "cerrada" });
      return terminar({ aula: aula, borrada: false, archivada: true, conFilas: conFilas });
    }
    const alumnos = abrirTabla(ctx, "Alumnos"), deLaClase = {};
    const filasDeAlumnos = indicesDonde(columnaDe(ctx, alumnos, "aula"), function (a) { return a === aula; });
    filasDe(ctx, alumnos, filasDeAlumnos).forEach(function (f) { deLaClase[texto(f.usuario)] = true; });
    const accesos = abrirTabla(ctx, "Accesos");
    borrarFilasDe(ctx, accesos, indicesDonde(columnaDe(ctx, accesos, "usuario"), function (u) { return !!deLaClase[u]; }));
    borrarFilasDe(ctx, alumnos, filasDeAlumnos);
    borrarFilasDe(ctx, clases, [fila]);
    Object.keys(deLaClase).forEach(function (u) { olvidarUsuario(ctx, u); });
    return terminar({ aula: aula, borrada: true, archivada: false, usuarios: Object.keys(deLaClase).length });
  });
}

/* ── Lo de un alumno: copia y borrado ─────────────────────────── */
function filasDeUsuario(ctx, nombre, usuario) {
  const t = abrirTabla(ctx, nombre);
  let indices = indicesDonde(columnaDe(ctx, t, "usuario"), function (u) { return u === usuario; });
  if (nombre === "Partidas") {
    // También las partidas de pareja que otros guardan con su usuario.
    indices = indices.concat(indicesDonde(columnaDe(ctx, t, "hueco"), function (h) { return h === "con-" + usuario; }).filter(function (i) { return indices.indexOf(i) < 0; }));
  }
  return { t: t, indices: indices };
}
const PESTANAS_CON_USUARIO = ["Alumnos", "Accesos", "Notas", "Destrezas", "Sesiones", "Evidencias", "Partidas", "Resumen", "Avisos"];

// «Copia de lo de este alumno»: una pestaña nueva con todas sus filas (de «Accesos», solo el día de su contraseña).
export function copiaDeAlumno(entorno, datos) {
  const ctx = nuevoContexto(entorno), usuario = texto(datos.usuario);
  if (!FORMA_USUARIO.test(usuario)) throw new Error("Ese usuario no tiene la forma esperada.");
  return conTurno(ctx, function () {
    const matriz = [];
    let total = 0;
    PESTANAS_CON_USUARIO.forEach(function (nombre) {
      const r = filasDeUsuario(ctx, nombre, usuario);
      if (!r.indices.length) return;
      const cabecera = Object.keys(r.t.col).sort(function (a, b) { return r.t.col[a] - r.t.col[b]; }).filter(function (c) { return !(nombre === "Accesos" && c === "huella"); });
      matriz.push([nombre]);
      matriz.push(cabecera);
      filasDe(ctx, r.t, r.indices).forEach(function (f) {
        const fila = cabecera.map(function (c) { return f[c]; });
        if (nombre === "Partidas") f._cruda.slice(r.t.col.datos).forEach(function (x) { fila.push(x); });
        matriz.push(fila);
        total++;
      });
      matriz.push([]);
    });
    let nombreNuevo = "Copia " + usuario;
    for (let n = 2; entorno.almacen.existe(nombreNuevo); n++) nombreNuevo = "Copia " + usuario + " (" + n + ")";
    entorno.almacen.crear(nombreNuevo, ["Copia de lo de " + usuario, ctx.hoy], {});
    const ancho = matriz.reduce(function (a, f) { return Math.max(a, f.length); }, 1);
    matriz.forEach(function (f) { while (f.length < ancho) f.push(""); });
    if (matriz.length) entorno.almacen.escribir(nombreNuevo, 3, 1, matriz);
    return { pestana: nombreNuevo, filas: total };
  });
}

// Al borrar a un alumno, la clase tiene uno menos (la columna «alumnos» de «Clases», la que dijo el maestro): si no,
// la página contaría una tarjeta de reserva sin estrenar que no existe. No se resta por la pantalla, ni por lo que
// parece una tarjeta de reserva: sin número de lista en una clase que sí los tiene, y sin nada jugado.
function quitarUnoDeLaCuenta(ctx, aula, fila, borradas) {
  if (!fila || texto(fila.estado) === "pantalla") return;
  const clases = abrirTabla(ctx, "Clases");
  if (!clases.col.alumnos) return;
  const sitio = indicesDonde(columnaDe(ctx, clases, "aula"), function (a) { return a === aula; })[0];
  if (!sitio) return;
  const dichos = Number(filasDe(ctx, clases, [sitio])[0].alumnos);
  if (!(dichos > 0)) return;
  const alumnos = abrirTabla(ctx, "Alumnos"), c = columnasDe(ctx, alumnos, ["aula", "lista"]);
  const claseConNumeros = c.aula.some(function (a, i) { return texto(a) === aula && !!listaLimpia(c.lista[i]); });
  const jugado = ["Sesiones", "Notas", "Destrezas", "Evidencias", "Partidas"].some(function (n) { return borradas[n] > 0; });
  if (claseConNumeros && !listaLimpia(fila.lista) && !jugado) return;
  ponerCampos(ctx, clases, sitio, { alumnos: dichos - 1 });
  olvidar(ctx, "clases");
}

// «Borrar a este alumno»: quita sus filas de todas las pestañas. Devuelve lo que queda por hacer a mano.
export function borrarAlumno(entorno, datos) {
  const ctx = nuevoContexto(entorno), usuario = texto(datos.usuario);
  if (!FORMA_USUARIO.test(usuario)) throw new Error("Ese usuario no tiene la forma esperada.");
  return conTurno(ctx, function () {
    const borradas = {};
    let aula = "", alumnoBorrado = null;
    PESTANAS_CON_USUARIO.forEach(function (nombre) {
      const r = filasDeUsuario(ctx, nombre, usuario);
      if (nombre === "Alumnos" && r.indices.length) { alumnoBorrado = filasDe(ctx, r.t, [r.indices[0]])[0]; aula = texto(alumnoBorrado.aula); }
      borradas[nombre] = r.indices.length;
      borrarFilasDe(ctx, r.t, r.indices);
    });
    // También de «Para Séneca», que no es una pestaña de columnas fijas: ahí puede estar su número de lista.
    borradas[PARA_SENECA.nombre] = 0;
    if (entorno.almacen.existe(PARA_SENECA.nombre)) {
      const tam = entorno.almacen.tamano(PARA_SENECA.nombre);
      if (tam.filas > 1 && tam.columnas) {
        const m = entorno.almacen.leer(PARA_SENECA.nombre, 1, 1, tam.filas, tam.columnas), cu = m[0].map(texto).indexOf("usuario"), suyas = [];
        if (cu >= 0) m.forEach(function (f, i) { if (i && texto(f[cu]) === usuario) suyas.push(i + 1); });
        if (suyas.length) entorno.almacen.borrarFilas(PARA_SENECA.nombre, suyas);
        borradas[PARA_SENECA.nombre] = suyas.length;
      }
    }
    if (aula) quitarUnoDeLaCuenta(ctx, aula, alumnoBorrado, borradas);
    olvidarUsuario(ctx, usuario, aula);
    const pasos = [
      "Borra su fila de tu llave (la hoja del maestro en papel, o la hoja de cálculo tuya donde la tengas) y de tu copia de contraseñas.",
      "Borra cualquier descarga o copia que tengas con sus datos.",
      "Apunta la fecha de hoy como fecha del borrado.",
    ];
    if (entorno.almacen.existe("Copia " + usuario)) pasos.unshift("Borra a mano la pestaña «Copia " + usuario + "» de este libro.");
    return { borradas: borradas, pasos: pasos };
  });
}

/* ── Resumen ────────────────────────────────────────────────────
   Una fila por alumno, criterio, trimestre y juego. Se actualiza cada fila en su sitio: no se borra ni se
   reordena, para no descolocar lo que el maestro haya escrito a la derecha.

   La columna «nota» es la nota entera para Séneca: la media de las notas que cuentan, con los medios hacia arriba.
   Si un juego manda su propia nota ya calculada («del_juego»), esa nota solo se da por buena cuando tiene respaldo
   (el alumno tiene en ese trimestre alguna nota o alguna sesión de ese juego hecha en el aula) y no se separa tres
   puntos o más de la media de sus notas de ese criterio. Si no, «nota» se queda VACÍA y «origen» dice «revisar»:
   decide el maestro, escribiendo su nota en «nota_maestro». Una sola fila mandada por un alumno no elige su nota.

   Al final se rehace la pestaña «Para Séneca» y se apunta en «Avisos» lo que conviene mirar. */
const TEXTO_DE_FECHAS = {
  faltan: "Faltan las fechas de los trimestres de esta clase. El resumen no se calcula para ella. Se ponen en la página del maestro, en «Clases y tarjetas»",
  mal: "Una de las fechas de los trimestres de esta clase está escrita de una forma que no entiendo (tiene que ser como 22/12/2026). El resumen no se calcula para ella",
  orden: "Las fechas de los trimestres de esta clase están cambiadas de sitio: el primero tiene que acabar antes que el segundo. El resumen no se calcula para ella",
};
export function actualizarResumen(entorno) {
  const ctx = nuevoContexto(entorno);
  return conTurno(ctx, function () {
    const clases = {};
    clasesDe(ctx, true).forEach(function (c) { clases[c.aula] = c; });
    const desde35 = diaDe(ctx.ahora - DURACION.diasAtras * 86400000), hace14 = diaDe(ctx.ahora - 14 * 86400000);

    // Las sesiones, lo primero: dicen qué días se jugó de verdad en el aula, y respaldan (o no) lo que mandan los juegos.
    const sesiones = abrirTabla(ctx, "Sesiones"), cs = columnasDe(ctx, sesiones, ["fecha", "aula", "usuario", "juego", "donde"]);
    const haySesion = {}, porClaseYDia = {}, respaldo = {};
    for (let r = 0; r < cs.fecha.length; r++) {
      const fecha = texto(cs.fecha[r]).slice(0, 10), aula = texto(cs.aula[r]), usuario = texto(cs.usuario[r]), juego = texto(cs.juego[r]), donde = texto(cs.donde[r]);
      haySesion[[fecha, aula, usuario, juego].join("|")] = true;
      if (donde === "aula") { const t = trimestreDe(clases[aula], fecha); if (t) respaldo[[usuario, juego, t].join("|")] = true; }
      if (fecha < hace14) continue;
      const kc = fecha + "|" + aula;
      if (!porClaseYDia[kc]) porClaseYDia[kc] = { total: 0, casa: 0 };
      porClaseYDia[kc].total++;
      if (donde === "casa") porClaseYDia[kc].casa++;
    }

    const notas = abrirTabla(ctx, "Notas"), filasNotas = filasDe(ctx, notas, todas(notas));
    const grupos = {}, orden = [], sinFechas = {}, notasPorDia = {}, atrasadas = {};
    let sinCriterio = 0;
    filasNotas.forEach(function (f) {
      const codigo = texto(f.codigo), usuario = texto(f.usuario), juego = texto(f.juego), aula = texto(f.aula);
      const tipo = texto(f.tipo), donde = texto(f.donde), fecha = texto(f.fecha).slice(0, 10), recibido = texto(f.recibido).slice(0, 10);
      if (donde === "aula" && tipo !== "propuesta" && fecha >= desde35) {
        const kd = [fecha, aula, usuario, juego].join("|");
        notasPorDia[kd] = (notasPorDia[kd] || 0) + 1;
      }
      // Una nota que llega con una fecha de varios días antes: normal si un ordenador tardó en subirla; si no, hay que mirarlo.
      if (tipo !== "propuesta" && usuario && fecha && recibido >= desde35 && fecha < sumarDias(recibido, -DURACION.diasDeAtraso)) {
        const ka = [recibido, aula, usuario, juego].join("|");
        if (!atrasadas[ka]) atrasadas[ka] = { n: 0, primera: fecha };
        atrasadas[ka].n++;
        if (fecha < atrasadas[ka].primera) atrasadas[ka].primera = fecha;
      }
      let trimestre = null;
      if (tipo === "propuesta") { const m = /-t([123])$/.exec(texto(f.id)); trimestre = m ? Number(m[1]) : null; }
      else trimestre = trimestreDe(clases[aula], fecha);
      if (usuario && trimestre && tipo !== "propuesta" && donde === "aula") respaldo[[usuario, juego, trimestre].join("|")] = true;
      if (!codigo && usuario) sinCriterio++;   // una nota sin criterio se guarda, pero no entra en el resumen
      if (!codigo || !usuario) return;
      if (!trimestre) { sinFechas[aula] = (clases[aula] && clases[aula].fechas) || "faltan"; return; }
      // «cuenta» vacía significa «lo que diga la regla»: cuenta lo hecho en el aula que no sea de tipo inicial.
      const cuenta = esSi(f.cuenta) ? true : esNo(f.cuenta) ? false : donde === "aula" && tipo !== "inicial";
      if (!cuenta) return;
      let valor = numero(f.nota_maestro);
      if (valor === "") valor = numero(f.nota);
      if (valor === "") return;
      valor = Math.min(10, Math.max(1, valor));
      const k = [usuario, codigo, trimestre, juego].join("|");
      if (!grupos[k]) {
        grupos[k] = { k: k, aula: aula, usuario: usuario, curso: texto(f.curso), area: texto(f.area), codigo: codigo, criterio: texto(f.criterio) || criterioCorto(codigo) || "", trimestre: trimestre, juego: juego, decimas: [], delJuego: "" };
        orden.push(k);
      }
      if (tipo === "propuesta") grupos[k].delJuego = notaEntera(valor); else grupos[k].decimas.push(Math.round(valor * 10));
    });

    // Las iniciales y el número de lista de cada usuario, de «Alumnos» (solo lo que tiene la forma de unas iniciales
    // o de un número de lista).
    const alumnosDelLibro = abrirTabla(ctx, "Alumnos"), ci = columnasDe(ctx, alumnosDelLibro, ["usuario", "iniciales", "lista"]), iniciales = {}, numerosDeLista = {};
    let inicialesRaras = 0, listasRaras = 0;
    ci.usuario.forEach(function (u, i) {
      const limpias = inicialesLimpias(texto(ci.iniciales[i])), n = listaLimpia(ci.lista[i]);
      if (limpias === null) inicialesRaras++;
      if (n === null) listasRaras++;
      if (texto(u)) { iniciales[texto(u)] = limpias || ""; if (n) numerosDeLista[texto(u)] = n; }
    });

    const resumen = abrirTabla(ctx, "Resumen"), filasResumen = filasDe(ctx, resumen, todas(resumen)), sitio = {};
    filasResumen.forEach(function (f) { sitio[[texto(f.usuario), texto(f.codigo), texto(f.trimestre), texto(f.juego)].join("|")] = f; });
    const calculados = ["n_notas", "media", "del_juego", "nota", "calificacion", "origen"];
    const nuevas = [], separadas = {}, solas = {}, copiadas = {};
    let cambiadas = 0, nCopiadas = 0;
    function apuntarCopiada(f, antes, ahora) {
      const kc = [texto(f.aula), texto(f.usuario), texto(f.juego)].join("|");
      if (!copiadas[kc]) copiadas[kc] = { aula: texto(f.aula), usuario: texto(f.usuario), juego: texto(f.juego), veces: 0, ejemplo: texto(f.codigo) + " (trimestre " + texto(f.trimestre) + "): era " + (antes === "" ? "nada" : antes) + " y ahora sale " + (ahora === "" ? "nada" : ahora) };
      copiadas[kc].veces++;
      nCopiadas++;
    }
    orden.forEach(function (k) {
      const g = grupos[k], n = g.decimas.length, suma = g.decimas.reduce(function (a, b) { return a + b; }, 0);
      const mediaDecimas = n ? Math.floor(suma / n + 0.5) : 0;
      let nota = "", origen = "";
      if (g.delJuego !== "") {
        const ks = [g.aula, g.usuario, g.juego].join("|"), media = n ? suma / n / 10 : 0;
        const sola = !respaldo[[g.usuario, g.juego, g.trimestre].join("|")], separada = !!n && Math.abs(g.delJuego - media) >= DIFERENCIA_DE_PROPUESTA;
        if (separada) {
          if (!separadas[ks]) separadas[ks] = { aula: g.aula, usuario: g.usuario, juego: g.juego, veces: 0, ejemplo: g.codigo + " (trimestre " + g.trimestre + "): el juego dice " + g.delJuego + " y la media de sus notas es " + String(Math.round(media * 10) / 10).replace(".", ",") };
          separadas[ks].veces++;
        } else if (sola) {
          if (!solas[ks]) solas[ks] = { aula: g.aula, usuario: g.usuario, juego: g.juego, veces: 0, ejemplo: g.codigo + " (trimestre " + g.trimestre + "): el juego dice " + g.delJuego };
          solas[ks].veces++;
        }
        if (sola || separada) origen = "revisar"; else { nota = g.delJuego; origen = "juego"; }
      } else if (n) { nota = Math.floor((mediaDecimas + 5) / 10); origen = "media"; }
      g.origen = origen; g.suma = suma;
      const campos = {
        n_notas: n || "", media: n ? mediaDecimas / 10 : "", del_juego: g.delJuego, nota: nota,
        calificacion: nota === "" ? "" : calificacionDe(nota), origen: origen,
      };
      const f = sitio[k];
      if (!f) {
        nuevas.push(Object.assign({ aula: g.aula, usuario: g.usuario, iniciales: iniciales[g.usuario] || "", curso: g.curso, area: g.area, codigo: g.codigo, criterio: g.criterio, trimestre: g.trimestre, juego: g.juego, actualizado: ctx.hoy }, campos));
        return;
      }
      f._visto = true;
      g.notaDelMaestro = numero(f.nota_maestro);
      if (calculados.some(function (c) { return texto(f[c]) !== texto(campos[c]); })) {
        // Una fila que el maestro ya había pasado a Séneca (columna «copiada») y ahora sale distinta: tiene que saberlo.
        if (texto(f.copiada) && (texto(f.nota) !== texto(campos.nota) || texto(f.del_juego) !== texto(campos.del_juego))) apuntarCopiada(f, texto(f.nota), texto(campos.nota));
        campos.actualizado = ctx.hoy;
        ponerCampos(ctx, resumen, f._fila, campos);
        cambiadas++;
      }
    });
    // Una fila que ya no tiene ninguna nota que cuente se queda en su sitio, pero vacía.
    filasResumen.forEach(function (f) {
      if (f._visto || !texto(f.usuario) || sinFechas[texto(f.aula)] || calculados.every(function (c) { return texto(f[c]) === ""; })) return;
      if (texto(f.copiada) && texto(f.nota) !== "") apuntarCopiada(f, texto(f.nota), "");
      ponerCampos(ctx, resumen, f._fila, { n_notas: "", media: "", del_juego: "", nota: "", calificacion: "", origen: "", actualizado: ctx.hoy });
      cambiadas++;
    });
    // Las iniciales de las filas que ya estaban, al día con «Alumnos» (no cuentan como fila cambiada: no son notas).
    if (resumen.col.iniciales) {
      filasResumen.forEach(function (f) {
        const ahora = iniciales[texto(f.usuario)] || "";
        if (texto(f.usuario) && texto(f.iniciales) !== ahora) ponerCampos(ctx, resumen, f._fila, { iniciales: ahora });
      });
    }
    anadirFilas(ctx, resumen, nuevas);

    const filasParaSeneca = rehacerParaSeneca(ctx, clases, orden.map(function (k) { return grupos[k]; }), iniciales, numerosDeLista);
    const limpiados = limpiarAccesos(ctx);

    // Lo que conviene mirar, en «Avisos» (se fija la cuenta: repetir el resumen no la hace crecer).
    Object.keys(separadas).forEach(function (ks) {
      const x = separadas[ks];
      avisar(ctx, { tipo: "propuesta", aula: x.aula, usuario: x.usuario, juego: x.juego, veces: x.veces, fijar: true,
        detalle: "La nota que propone el juego y la media de las notas se separan " + DIFERENCIA_DE_PROPUESTA + " puntos o más. No se da por buena: decide tú en «nota_maestro». " + x.ejemplo });
    });
    Object.keys(solas).forEach(function (ks) {
      const x = solas[ks];
      avisar(ctx, { tipo: "propuesta-sola", aula: x.aula, usuario: x.usuario, juego: x.juego, veces: x.veces, fijar: true,
        detalle: "El juego propone una nota en un trimestre en el que este alumno no tiene ninguna nota ni sesión de ese juego en el aula. No se da por buena: decide tú en «nota_maestro». " + x.ejemplo });
    });
    Object.keys(copiadas).forEach(function (kc) {
      const x = copiadas[kc];
      avisar(ctx, { tipo: "copiada", aula: x.aula, usuario: x.usuario, juego: x.juego, veces: x.veces,
        detalle: "Una nota que ya habías pasado a Séneca (columna «copiada» del Resumen) ha cambiado después. Mírala y corrígela en Séneca si hace falta. " + x.ejemplo });
    });
    Object.keys(atrasadas).forEach(function (ka) {
      const p = ka.split("|"), x = atrasadas[ka];
      avisar(ctx, { fecha: p[0], tipo: "atrasada", aula: p[1], usuario: p[2], juego: p[3], veces: x.n, fijar: true,
        detalle: "Notas que llegaron ese día con fecha de varios días antes (la más antigua, del " + x.primera + "). Es normal si un ordenador tardó en subirlas; si no, míralo" });
    });
    Object.keys(sinFechas).forEach(function (aula) {
      avisar(ctx, { tipo: "trimestres", aula: aula, fijar: true, detalle: TEXTO_DE_FECHAS[sinFechas[aula]] || TEXTO_DE_FECHAS.faltan });
    });
    Object.keys(notasPorDia).forEach(function (kd) {
      if (haySesion[kd]) return;
      const p = kd.split("|");
      avisar(ctx, { fecha: p[0], tipo: "sin-sesion", aula: p[1], usuario: p[2], juego: p[3], veces: notasPorDia[kd], fijar: true, detalle: "Notas sin ninguna sesión de ese día en ese juego" });
    });
    Object.keys(porClaseYDia).forEach(function (kc) {
      const p = kc.split("|"), c = porClaseYDia[kc], dia = diaDeLaSemana(p[0]);
      if (c.total < 5 || c.casa < c.total || dia === 0 || dia === 6) return;
      avisar(ctx, { fecha: p[0], tipo: "todo-casa", aula: p[1], veces: c.total, fijar: true,
        detalle: "Todas las sesiones de ese día llegaron como «casa». Si hubo clase, los dispositivos del aula están conectados con el enlace de familias" });
    });
    const r = {
      filas: orden.length, nuevas: nuevas.length, cambiadas: cambiadas, sinFechas: Object.keys(sinFechas), fechas: sinFechas, sinCriterio: sinCriterio,
      separadas: Object.keys(separadas).length, solas: Object.keys(solas).length, copiadas: nCopiadas, atrasadas: Object.keys(atrasadas).length,
      paraSeneca: filasParaSeneca, limpiados: limpiados, inicialesRaras: inicialesRaras, listasRaras: listasRaras,
    };
    r.mensaje = mensajeDelResumen(r);
    return r;
  });
}

// Lo que se le dice al maestro al terminar, igual en el menú de la hoja y en la página del maestro.
function mensajeDelResumen(r) {
  const cuantas = function (n, una, varias) { return n + " " + (n === 1 ? una : varias); };
  const partes = ["Resumen actualizado: " + cuantas(r.filas, "fila", "filas") + " (" + cuantas(r.nuevas, "nueva", "nuevas") + ", " + cuantas(r.cambiadas, "cambiada", "cambiadas") + "). La pestaña «Para Séneca» tiene " + cuantas(r.paraSeneca, "fila", "filas") + "."];
  if (r.copiadas) partes.push("OJO: " + (r.copiadas === 1 ? "1 nota que ya habías pasado a Séneca (columna «copiada») ha cambiado" : r.copiadas + " notas que ya habías pasado a Séneca (columna «copiada») han cambiado") + " después. Está en la pestaña Avisos: mírala y corrígela en Séneca si hace falta.");
  const revisar = r.separadas + r.solas;
  if (revisar) partes.push("Hay " + revisar + (revisar === 1 ? " aviso" : " avisos") + " en la pestaña Avisos sobre notas que propone un juego y que no se dan por buenas (se separan mucho de la media, o no hay nada jugado que las respalde). En «Resumen» su «origen» dice «revisar» y su «nota» está vacía: decide tú en «nota_maestro».");
  if (r.atrasadas) partes.push("Han llegado notas con fecha de varios días antes de su llegada (" + r.atrasadas + (r.atrasadas === 1 ? " aviso" : " avisos") + " en la pestaña Avisos). Es normal si un ordenador tardó en subirlas.");
  if (r.inicialesRaras) partes.push((r.inicialesRaras === 1 ? "Un alumno tiene" : r.inicialesRaras + " alumnos tienen") + " en la columna «iniciales» de «Alumnos» algo que no son unas iniciales (solo letras, puntos y espacios, hasta 12). En «Resumen» y «Para Séneca» salen vacías. Corrígelas en la página del maestro.");
  if (r.listasRaras) partes.push((r.listasRaras === 1 ? "Un alumno tiene" : r.listasRaras + " alumnos tienen") + " en la columna «lista» de «Alumnos» algo que no es un número de lista (un número entero del 1 al 99). En «Para Séneca» sale vacío. Corrígelo en la ficha del alumno, en la página del maestro.");
  if (r.sinCriterio) partes.push(r.sinCriterio + " notas de la pestaña Notas no entran en el resumen porque no tienen criterio (columna «codigo» vacía). Se quedan guardadas en «Notas».");
  if (r.sinFechas.length) {
    partes.push("No he podido calcular estas clases: " + r.sinFechas.map(function (aula) {
      return aula + " (" + (r.fechas[aula] === "mal" ? "una fecha de trimestre no se entiende" : r.fechas[aula] === "orden" ? "las fechas de los trimestres están cambiadas de sitio" : "faltan las fechas de los trimestres") + ")";
    }).join(", ") + ". Se ponen en la página del maestro, en «Clases y tarjetas».");
  }
  return partes.join("\n\n");
}

/* ── «Para Séneca» ──────────────────────────────────────────────
   La tabla para pasar notas: una fila por alumno y trimestre, una columna por criterio, y en cada casilla la nota
   entera de ese criterio juntando TODOS los juegos (la media de todas las notas que cuentan; la nota de un juego
   dada por buena, o la «nota_maestro» de una fila del Resumen, sustituye a las notas de ese juego con su mismo peso).
   Si alguna fila del Resumen de esa casilla está en «revisar» y sin «nota_maestro», la casilla dice «revisar».

   El programa la rehace entera cada vez. Detrás del usuario van sus iniciales, si el maestro las ha puesto en «Alumnos».
   El número de lista (decisión de Pablo del 30-11-2026): en cuanto algún alumno tiene el suyo en la columna «lista» de
   «Alumnos» (lo pone el alta desde la lista de clase), sale solo, en una columna «lista» la primera, y las filas de
   cada clase y trimestre van por número de lista (los que no lo tienen, detrás, por usuario). Si ninguno lo tiene,
   la pestaña es como antes: sin esa columna y por orden alfabético de usuario, igual que el índice de la hoja del
   maestro en papel. Si el maestro había añadido él a mano una columna «lista» aquí, se conserva lo que escribió para
   quien no tenga número en «Alumnos». */
function rehacerParaSeneca(ctx, clases, grupos, iniciales, numerosDeLista) {
  const almacen = ctx.e.almacen, nombre = PARA_SENECA.nombre;
  // Si el maestro ha añadido él la columna «lista», lo que tenga escrito en ella. Si la columna la puso el programa
  // (lo recuerda la caja: «listaEnSeneca»), lo que hay ahí lo escribió él mismo desde «Alumnos» y no vale como escrito
  // a mano: si no, un número quitado o corregido en «Alumnos» seguiría saliendo para siempre.
  const listas = {}, delPrograma = ctx.e.caja.leer("listaEnSeneca") === "programa";
  let antes = { filas: 0, columnas: 0 }, conLista = false, habiaColumna = false;
  if (almacen.existe(nombre)) {
    antes = almacen.tamano(nombre);
    if (antes.filas >= 1 && antes.columnas) {
      const m = almacen.leer(nombre, 1, 1, antes.filas, antes.columnas), cab = m[0].map(texto);
      const cl = cab.indexOf(PARA_SENECA.delMaestro), ca = cab.indexOf("aula"), cu = cab.indexOf("usuario");
      habiaColumna = cl >= 0;
      conLista = habiaColumna && !delPrograma;
      if (conLista && ca >= 0 && cu >= 0) m.slice(1).forEach(function (f) { const k = texto(f[ca]) + "|" + texto(f[cu]); if (texto(f[cl]) !== "" && !(k in listas)) listas[k] = f[cl]; });
    }
  }
  // Casillas: aula | trimestre | usuario → código → { suma (en décimas), peso, revisar }
  const casillas = {}, codigos = {}, trimestresDeAula = {};
  grupos.forEach(function (g) {
    const kf = [g.aula, g.trimestre, g.usuario].join("|");
    const c = (casillas[kf] = casillas[kf] || {})[g.codigo] = (casillas[kf] || {})[g.codigo] || { suma: 0, peso: 0, revisar: false };
    const n = g.decimas.length, delMaestro = g.notaDelMaestro === undefined ? "" : g.notaDelMaestro;
    if (delMaestro !== "") { const p = Math.max(1, n); c.suma += Math.min(10, Math.max(1, delMaestro)) * 10 * p; c.peso += p; }
    else if (g.origen === "juego") { const p = Math.max(1, n); c.suma += g.delJuego * 10 * p; c.peso += p; }
    else if (g.origen === "media") { c.suma += g.suma; c.peso += n; }
    else if (g.origen === "revisar") c.revisar = true;
    codigos[g.codigo] = true;
    (trimestresDeAula[g.aula] = trimestresDeAula[g.aula] || {})[g.trimestre] = true;
  });
  // Los alumnos de cada clase con notas: todos los que pueden entrar (sin la pantalla), tengan nota o no.
  const alumnos = abrirTabla(ctx, "Alumnos"), ca = columnasDe(ctx, alumnos, ["usuario", "aula", "estado"]), deAula = {};
  ca.usuario.forEach(function (u, i) {
    const usuario = texto(u), aula = texto(ca.aula[i]), estado = texto(ca.estado[i]).toLowerCase();
    if (!usuario || !trimestresDeAula[aula] || estado === "baja" || estado === "pantalla") return;
    (deAula[aula] = deAula[aula] || {})[usuario] = true;
  });
  Object.keys(casillas).forEach(function (kf) { const p = kf.split("|"); (deAula[p[0]] = deAula[p[0]] || {})[p[2]] = true; });
  const columnas = Object.keys(codigos).sort(), filas = [];
  Object.keys(trimestresDeAula).sort().forEach(function (aula) {
    Object.keys(trimestresDeAula[aula]).sort().forEach(function (trimestre) {
      Object.keys(deAula[aula] || {}).forEach(function (usuario) {
        // El de «Alumnos» manda; si no hay, lo que el maestro escribiera a mano aquí.
        const delLibro = (numerosDeLista || {})[usuario] || "", aMano = aula + "|" + usuario in listas ? listas[aula + "|" + usuario] : "";
        const lista = delLibro !== "" ? delLibro : aMano, c = casillas[[aula, trimestre, usuario].join("|")] || {};
        if (delLibro !== "") conLista = true;
        filas.push({ aula: aula, trimestre: Number(trimestre), usuario: usuario, lista: lista, orden: numero(lista) === "" ? Infinity : numero(lista),
          celdas: columnas.map(function (cod) {
            const x = c[cod];
            if (!x) return "";
            if (x.revisar) return "revisar";
            return x.peso ? Math.min(10, Math.max(1, Math.floor((Math.floor(x.suma / x.peso + 0.5) + 5) / 10))) : "";
          }) });
      });
    });
  });
  filas.sort(function (a, b) {
    return a.aula !== b.aula ? (a.aula < b.aula ? -1 : 1) : a.trimestre !== b.trimestre ? a.trimestre - b.trimestre
      : a.orden !== b.orden ? (a.orden < b.orden ? -1 : 1) : a.usuario < b.usuario ? -1 : a.usuario > b.usuario ? 1 : 0;
  });
  // La columna la pone ahora el programa (no estaba, o era suya): lo recuerda para la próxima vez.
  if (conLista && !habiaColumna && !delPrograma) ctx.e.caja.escribir("listaEnSeneca", "programa");
  // Si ya no la pone (nadie tiene número en «Alumnos»), la columna desaparece y lo olvida.
  else if (!conLista && delPrograma) ctx.e.caja.escribir("listaEnSeneca", "");
  const fijas = conLista ? [PARA_SENECA.delMaestro].concat(PARA_SENECA.fijas) : PARA_SENECA.fijas;
  const cabecera = fijas.concat(columnas);
  const matriz = [cabecera].concat(filas.map(function (f) { return (conLista ? [f.lista] : []).concat([f.aula.split("-")[0], f.aula, f.trimestre, f.usuario, (iniciales || {})[f.usuario] || ""], f.celdas); }));
  if (!almacen.existe(nombre)) almacen.crear(nombre, cabecera, {});
  // Se escribe encima de todo lo que había: lo que sobre de antes (filas o columnas) queda en blanco.
  const alto = Math.max(matriz.length, antes.filas), ancho = Math.max(cabecera.length, antes.columnas);
  while (matriz.length < alto) matriz.push([]);
  matriz.forEach(function (f) { while (f.length < ancho) f.push(""); });
  almacen.escribir(nombre, 1, 1, matriz);
  return filas.length;
}

// Quita de «Accesos» lo que quedara escrito de días pasados (bloqueos y cierres): ya no dice nada.
function limpiarAccesos(ctx) {
  const accesos = abrirTabla(ctx, "Accesos"), c = columnasDe(ctx, accesos, ["cerrado", "bloqueos"]);
  let n = 0;
  for (let r = 0; r < c.cerrado.length; r++) {
    if (!texto(c.cerrado[r]) && !texto(c.bloqueos[r])) continue;
    const limpio = accesosSinLoViejo(ctx, c.cerrado[r], c.bloqueos[r]);
    if (limpio.cerrado === texto(c.cerrado[r]) && limpio.bloqueos === texto(c.bloqueos[r])) continue;
    ponerCampos(ctx, accesos, r + 1, accesos.col.bloqueos ? limpio : { cerrado: limpio.cerrado });
    n++;
  }
  return n;
}

/* ── Llenar de prueba ───────────────────────────────────────────
   Mete un curso entero inventado para medir cómo va el libro cuando está lleno (diseño, apartado 10.3, paso 11).
   Solo funciona en un libro que no tenga más clases que las de prueba. */
export function llenarDePrueba(entorno, datos) {
  const ctx = nuevoContexto(entorno), alumnos = Math.min(200, Math.max(1, Number((datos || {}).alumnos) || 100));
  return conTurno(ctx, function () {
    const clases = clasesDe(ctx, true);
    if (!clases.length || clases.some(function (c) { return c.aula.indexOf("PRUEBA") !== 0; })) {
      throw new Error("«Llenar de prueba» solo funciona en un libro que no tenga más clases que las de prueba (grupo PRUEBA).");
    }
    const clase = clases[0], area = "LCL", codigos = [];
    for (let comp = 1; comp <= 10; comp++) for (let n = 1; n <= 3; n++) { const c = area + "." + clase.curso + "." + comp + "." + n; if (criterioCorto(c)) codigos.push(c); }
    const cuenta = { Notas: 0, Destrezas: 0, Sesiones: 0, Evidencias: 0, Partidas: 0 };
    function volcar(nombre, filas, colas) { anadirFilas(ctx, abrirTabla(ctx, nombre), filas, colas); cuenta[nombre] += filas.length; }
    const relleno = JSON.stringify({ relleno: new Array(400).join("0123456789") });
    for (let a = 0; a < alumnos; a++) {
      const usuario = "relleno-" + (1000 + a), base = { aula: clase.aula, usuario: usuario, curso: clase.curso };
      const notas = [], destrezas = [], sesiones = [], evidencias = [];
      for (let i = 0; i < 120; i++) {
        const juego = JUEGOS[i % JUEGOS.length], aciertos = 4 + ((a + i) % 7), codigo = juego === "lalupa" ? codigos[i % codigos.length] : "";
        notas.push(Object.assign({ fecha: ctx.hoy, juego: juego, area: codigo ? area : AREA_DE_JUEGO[juego], codigo: codigo, criterio: codigo ? criterioCorto(codigo) : "", nota: aciertos, calificacion: calificacionDe(aciertos),
          aciertos: aciertos, intentos: 10, tipo: "practica", titulo: "Relleno " + i, donde: "aula", en_pareja: "no", sello: "", cambios: 0, id: "relleno-" + a + "-" + i, recibido: ctx.hoy + " 10:00" }, base));
      }
      for (let i = 0; i < 40; i++) {
        destrezas.push(Object.assign({ juego: JUEGOS[i % JUEGOS.length], area: area, destreza: "relleno-" + i, nombre: "Destreza de relleno " + i, nivel: i % 5, estado: "aprendiendo",
          aciertos: 10 + i, intentos: 20 + i, dias: 3, ultimo_dia: ctx.hoy, actualizado: ctx.hoy + " 10:00" }, base));
      }
      for (let i = 0; i < 60; i++) {
        sesiones.push(Object.assign({ fecha: ctx.hoy, juego: JUEGOS[i % JUEGOS.length], donde: "aula", minutos: 30, actividades: 3, respuestas: 40, aciertos: 30, en_pareja: "no",
          id: "relleno-" + a + "-" + i, recibido: ctx.hoy + " 10:00" }, base));
      }
      for (let i = 0; i < 150; i++) {
        evidencias.push(Object.assign({ fecha: ctx.hoy, juego: "pabellon", lugar: "pista", actividad: "relleno", evento: "partido", datos: "{\"puntos\":" + i + "}",
          id: "relleno-" + a + "-" + i, recibido: ctx.hoy + " 10:00" }, base));
      }
      volcar("Notas", notas); volcar("Destrezas", destrezas); volcar("Sesiones", sesiones); volcar("Evidencias", evidencias);
      volcar("Partidas", [{ aula: clase.aula, usuario: usuario, juego: "lalupa", hueco: "principal", avance: a, actualizado: ctx.hoy + " 10:00", guardado: "g-relleno-" + a, datos: "~" + relleno }]);
    }
    return cuenta;
  });
}
