// La acción «guardar»: qué fila se escribe en qué pestaña y qué pasa si ya existía (diseño, apartados 4.5 y 4.6).
// La clave de toda fila empieza por el usuario del permiso, nunca por lo que diga el envío.

import { LIMITES, TOPES, DURACION, MOTIVOS } from "./constantes.js";
import { fallo, texto, numero, diaYHora, diaDe, estadoPorDefecto, NIVEL_POR_DEFECTO } from "./utiles.js";
import { textosIguales } from "./firma.js";
import { abrirTabla, columnasDe, filaDe, filasDe, ponerCampos, ponerCola, anadirFilas, borrarFilasDe, conEscritura, avisar } from "./tablas.js";
import { ajustesDe, leerPermiso } from "./permisos.js";
import { quienGuarda, partidaParaViajar, trimestresAdmitidos, HUECO_EN_ESPERA } from "./acceso.js";
import { validarElemento } from "./validar.js";

export function guardar(ctx, peticion) {
  const ajustes = ajustesDe(ctx);
  if (ajustes.cerrado) throw fallo("cerrado");
  if (!Array.isArray(peticion.items)) throw fallo("formato");
  if (peticion.items.length > LIMITES.elementos) throw fallo("grande");

  // El usuario sale del permiso. Un resguardo solo vale en el campo «resguardo», y un pase en el campo «pase».
  const conPase = typeof peticion.pase === "string";
  const permiso = leerPermiso(ajustes.firma, conPase ? peticion.pase : peticion.resguardo, ctx.ahora);
  if (!permiso || permiso.tipo !== (conPase ? "pase" : "resguardo")) throw fallo("pase");
  const sabido = quienGuarda(ctx, permiso);
  const quien = {
    juego: peticion.juego, usuario: sabido.ficha.usuario, aula: sabido.ficha.aula, curso: sabido.ficha.curso, estado: sabido.ficha.estado,
    // Dónde se ha jugado lo decide el programa: es «aula» solo si el envío trae la credencial de aula.
    donde: typeof peticion.credencial === "string" && textosIguales(peticion.credencial, ajustes.credencial) ? "aula" : "casa",
    deCasa: sabido.clase.de_casa, ahora: ctx.ahora, conPase: conPase,
    propuestas: sabido.clase.propuestas || [], trimestres: trimestresAdmitidos(sabido.clase, ctx.hoy),
  };
  const salida = { recibidos: 0, rechazados: [], aplazados: [], conflictos: [], ritmo: ajustes.ritmo };
  if (!peticion.items.length) return salida;

  // Tiempo mínimo entre dos envíos del mismo usuario, sin llegar a pedir turno para escribir.
  const anterior = Number(ctx.e.memoria.leer("ult:" + quien.usuario)) || 0;
  if (anterior && ctx.ahora - anterior < TOPES.entreEnvios * 1000 && ctx.ahora >= anterior) {
    throw fallo("despacio", { espera: Math.ceil((TOPES.entreEnvios * 1000 - (ctx.ahora - anterior)) / 1000) });
  }

  const buenos = { nota: [], destreza: [], sesion: [], evidencia: [], partida: [] };
  let hayBuenos = false, partidaFallida = false, fechasCambiadas = 0;
  peticion.items.forEach(function (item) {
    const r = validarElemento(quien, item);
    if (r.ok) {
      // Con el resguardo (sin el alumno delante) una destreza solo puede SUMAR lo practicado. Un total que sustituya
      // lo de la hoja espera a que el alumno vuelva a entrar: así quien copie un resguardo no puede borrarle a otro
      // lo que tiene, y un total viejo no pisa lo practicado después en otro sitio.
      if (!conPase && r.tipo === "destreza" && !r.d.mas) {
        salida.aplazados.push({ id: r.id, tipo: "destreza", motivo: "entrada", mensaje: MOTIVOS.entrada });
        return;
      }
      buenos[r.tipo].push(r); hayBuenos = true; if (r.fechaCambiada) fechasCambiadas++; return;
    }
    if (r.motivo === "tipo") {
      // Un juego más nuevo que el programa: el elemento no se pierde, espera a que se actualice el programa de la hoja.
      salida.aplazados.push({ id: r.id, tipo: r.tipo, motivo: "tipo", mensaje: MOTIVOS.tipo });
      avisar(ctx, { tipo: "programa", aula: quien.aula, usuario: quien.usuario, juego: quien.juego, detalle: "Un juego manda un tipo de elemento que este programa no conoce. Hay que actualizar el programa de la hoja" });
      return;
    }
    rechazar(ctx, quien, salida, r.id, r.tipo, r.motivo);
    if (r.tipo === "partida") partidaFallida = true;
  });
  if (fechasCambiadas) {
    avisar(ctx, { tipo: "fecha", aula: quien.aula, usuario: quien.usuario, juego: quien.juego, veces: fechasCambiadas,
      detalle: "Fecha futura o de hace más de cinco semanas. Se ha usado la de llegada" });
  }
  if (!hayBuenos) return salida;
  // El «último envío» se apunta después de validar: un envío que no trae nada que se pueda guardar no frena al dueño.
  ctx.e.memoria.escribir("ult:" + quien.usuario, String(ctx.ahora), TOPES.entreEnvios);

  const hecho = conEscritura(ctx, DURACION.esperaEscribir, function () {
    // Primero se abren todas las pestañas que hacen falta: si una no se reconoce, no se escribe en ninguna.
    const t = {};
    [["partida", "Partidas"], ["destreza", "Destrezas"], ["nota", "Notas"], ["sesion", "Sesiones"], ["evidencia", "Evidencias"]].forEach(function (par) {
      if (buenos[par[0]].length) t[par[0]] = abrirTabla(ctx, par[1]);
    });
    // Una nota ya calculada de un trimestre anterior solo entra si su fila del «Resumen» no está ya pasada a Séneca.
    const deAntes = buenos.nota.some(function (r) { return r.d.clase === "propuesta" && r.d.trimestre !== quien.trimestres[0]; });
    if (deAntes) t.resumen = abrirTabla(ctx, "Resumen");
    if (t.partida && !guardarPartidas(ctx, quien, t.partida, buenos.partida, salida)) partidaFallida = true;
    if (t.destreza) {
      // Las destrezas van con su partida: si la partida del envío no entra, esperan a la siguiente.
      if (partidaFallida) buenos.destreza.forEach(function (r) { salida.aplazados.push({ id: r.id, tipo: "destreza", motivo: "partida", mensaje: MOTIVOS.partida }); });
      else guardarDestrezas(ctx, quien, t.destreza, buenos.destreza, salida);
    }
    if (t.nota) guardarNotas(ctx, quien, t.nota, buenos.nota, salida, t.resumen);
    if (t.sesion) guardarSesiones(ctx, quien, t.sesion, buenos.sesion, salida);
    if (t.evidencia) guardarEvidencias(ctx, quien, t.evidencia, buenos.evidencia, salida);
  });
  if (!hecho) {
    ctx.e.memoria.borrar("ult:" + quien.usuario);   // no ha llegado a escribir: el reintento no debe chocar con «despacio»
    throw fallo("ocupado");
  }
  // Tras un conflicto de partida, el dispositivo junta las dos y la reenvía: se le deja hacerlo a los tres segundos,
  // para que al sonar el timbre «Salir» pueda terminar sin esperar otros veinte.
  if (salida.conflictos.length) {
    ctx.e.memoria.escribir("ult:" + quien.usuario, String(ctx.ahora - (TOPES.entreEnvios - TOPES.trasConflicto) * 1000), TOPES.entreEnvios);
  }
  return salida;
}

function rechazar(ctx, quien, salida, id, tipo, motivo) {
  salida.rechazados.push({ id: id, tipo: tipo, motivo: motivo, mensaje: MOTIVOS[motivo] || "" });
  avisar(ctx, { tipo: "rechazo", aula: quien.aula, usuario: quien.usuario, juego: quien.juego, detalle: (MOTIVOS[motivo] || motivo) + " No se ha guardado" });
}
function aplazarPorTope(ctx, quien, salida, r, cuantos, que) {
  salida.aplazados.push({ id: r.id, tipo: r.tipo, motivo: "tope", mensaje: MOTIVOS.tope });
  avisar(ctx, { tipo: "tope", aula: quien.aula, usuario: quien.usuario, juego: quien.juego, detalle: "Más de " + cuantos + " " + que + " en un día. El resto espera a mañana" });
}
// De casa no se guarda nunca la hora, ni siquiera en «recibido».
function instanteVisible(ctx, quien) { return quien.donde === "aula" ? diaYHora(ctx.ahora) : ctx.hoy; }

// Las columnas de la clave, leídas en pocos bloques (cada lectura de la hoja cuesta tiempo): devuelve las filas de
// este usuario y cuántas ha recibido hoy. «leidas» sirve para aprovechar columnas que ya se han leído.
function lasMias(ctx, t, quien, campos, desde, leidas) {
  const pedir = ["usuario", "juego"].concat(campos, t.col.recibido ? ["recibido"] : []).filter(function (c) { return !leidas || !(c in leidas); });
  const c = Object.assign(columnasDe(ctx, t, pedir, desde), leidas || {});
  const usuarios = c.usuario, juegos = c.juego, recibidos = c.recibido || [];
  // Sin prototipo: un identificador como «constructor» o «toString» no puede confundirse con algo que ya estaba.
  const out = { sitio: Object.create(null), cuantas: 0, hoy: 0 };
  for (let r = 0; r < usuarios.length; r++) {
    if (texto(usuarios[r]) !== quien.usuario) continue;
    if (texto(recibidos[r]).slice(0, 10) === ctx.hoy) out.hoy++;
    if (texto(juegos[r]) !== quien.juego) continue;
    out.cuantas++;
    const k = campos.map(function (campo) { return texto(c[campo][r]); }).join("|");
    if (!out.sitio[k]) out.sitio[k] = (desde || 1) + r;
  }
  return out;
}

/* ── Partidas: se guarda si continúa lo que hay; si no, conflicto ──
   Con el alumno delante (pase), el conflicto devuelve la partida de la hoja y su dispositivo las junta en el momento.
   Sin el alumno (resguardo: lo que quedó sin subir en un ordenador y sube solo otro día), la partida NO vuelve a ese
   ordenador: se guarda aparte, en una fila «en espera» del mismo alumno, juego y hueco, y se contesta «recibido».
   La próxima vez que el alumno entre, desde cualquier dispositivo, recibe la partida normal y las que esperan, su
   juego las junta, y al guardar la juntada (que dice en «sobre» en cuáles se apoya) las filas en espera se borran. */
function trozosDe(escrito) {
  const out = [];
  for (let i = 0; i < escrito.length; i += LIMITES.trozo) out.push("~" + escrito.slice(i, i + LIMITES.trozo));
  return out;
}
// Cambia una fila de partida que ya existe. Si las cuatro columnas van seguidas (lo normal), todo en una sola
// escritura: o se guarda entera o no se guarda.
function escribirPartida(ctx, t, sitio, campos, trozos) {
  const seguidas = ["actualizado", "guardado", "datos"].every(function (c, i) { return t.col[c] === t.col.avance + i + 1; });
  if (seguidas) ponerCola(ctx, t, sitio, "avance", [campos.avance, campos.actualizado, campos.guardado].concat(trozos));
  else {
    ponerCampos(ctx, t, sitio, { avance: campos.avance, actualizado: campos.actualizado, guardado: campos.guardado });
    ponerCola(ctx, t, sitio, "datos", trozos);
  }
}
function guardarPartidas(ctx, quien, t, items, salida) {
  const c = columnasDe(ctx, t, ["usuario", "juego", "hueco", "guardado"]);
  const sitio = Object.create(null), espera = Object.create(null), porBorrar = [];
  let cuantas = 0, todasDentro = true;
  for (let r = 0; r < c.usuario.length; r++) {
    if (texto(c.usuario[r]) !== quien.usuario || texto(c.juego[r]) !== quien.juego) continue;
    const hueco = texto(c.hueco[r]), x = { fila: r + 1, guardado: texto(c.guardado[r]) };
    if (hueco.indexOf(HUECO_EN_ESPERA) === 0) (espera[hueco.slice(HUECO_EN_ESPERA.length)] = espera[hueco.slice(HUECO_EN_ESPERA.length)] || []).push(x);
    else { cuantas++; if (!sitio[hueco]) sitio[hueco] = x; }
  }
  items.forEach(function (r) {
    const d = r.d, trozos = trozosDe(d.escrito), s = sitio[d.hueco], esperando = espera[d.hueco] = espera[d.hueco] || [];
    const campos = { aula: quien.aula, usuario: quien.usuario, juego: quien.juego, hueco: d.hueco, avance: d.avance, actualizado: instanteVisible(ctx, quien), guardado: r.id };
    // Una partida que entra se lleva por delante las que esperaban y en las que dice apoyarse: ya están dentro de ella.
    function absorber() { esperando.forEach(function (x) { if (d.sobre.indexOf(x.guardado) >= 0 && porBorrar.indexOf(x.fila) < 0) porBorrar.push(x.fila); }); }
    if (!s) {
      if (cuantas >= TOPES.huecos) { rechazar(ctx, quien, salida, r.id, "partida", "demasiadas"); todasDentro = false; return; }
      campos.datos = trozos[0];
      sitio[d.hueco] = { fila: anadirFilas(ctx, t, [campos], [trozos.slice(1)]), guardado: r.id };
      cuantas++;
      absorber();
      salida.recibidos++;
      return;
    }
    if (s.guardado === r.id) { salida.recibidos++; return; }           // es un reenvío: ya estaba
    if (d.sobre.indexOf(s.guardado) >= 0) {                           // continúa lo que había
      escribirPartida(ctx, t, s.fila, campos, trozos);
      s.guardado = r.id;
      absorber();
      salida.recibidos++;
      return;
    }
    // Otro dispositivo guardó por su cuenta. Con pase se devuelve la partida de la hoja, para juntarlas ya.
    if (quien.conPase) {
      todasDentro = false;
      const actual = partidaParaViajar(t, filaDe(ctx, t, s.fila));
      actual.id = r.id;
      salida.conflictos.push(actual);
      return;
    }
    // Con resguardo no se lee nada de la hoja ni se le devuelve nada al dispositivo: la partida se guarda en espera.
    if (esperando.some(function (x) { return x.guardado === r.id; })) { salida.recibidos++; return; }   // reenvío de una que ya espera
    const suya = esperando.filter(function (x) { return d.sobre.indexOf(x.guardado) >= 0 && porBorrar.indexOf(x.fila) < 0; })[0];
    if (suya) {                                                       // el mismo dispositivo continúa la que ya esperaba
      escribirPartida(ctx, t, suya.fila, campos, trozos);
      suya.guardado = r.id;
      salida.recibidos++;
      return;
    }
    if (esperando.length >= LIMITES.enEspera) {                       // demasiadas esperando: esta se queda en su dispositivo, como antes
      todasDentro = false;
      salida.aplazados.push({ id: r.id, tipo: "partida", motivo: "conflicto", mensaje: MOTIVOS.conflicto });
      return;
    }
    campos.hueco = HUECO_EN_ESPERA + d.hueco;
    campos.datos = trozos[0];
    esperando.push({ fila: anadirFilas(ctx, t, [campos], [trozos.slice(1)]), guardado: r.id });
    salida.recibidos++;
  });
  if (porBorrar.length) borrarFilasDe(ctx, t, porBorrar);
  return todasDentro;
}

/* ── Destrezas ──────────────────────────────────────────────────
   Sin «mas», la fila se sustituye entera: el juego manda sus totales y vale lo último que llega (solo con el
   alumno delante: con resguardo no se admite). Con «mas», los aciertos y los intentos SE SUMAN a los que hay en la
   hoja: así lo que un alumno practica en casa y lo que practica en clase no se pisan, lleguen en el orden que lleguen.
   La columna «sumados» recuerda los identificadores de los añadidos ya contados, cada uno con su día («k3m9x2@261129»),
   para que un reenvío no cuente dos veces. Se recuerdan siempre los últimos 150 y, por encima de esos, todos los de
   las últimas cinco semanas: lo que dura un resguardo. Con esos días se cuentan también los «dias» de práctica: los
   cuenta la hoja, no el reloj de cada dispositivo. */
function diaCorto(dia) { return dia.slice(2, 4) + dia.slice(5, 7) + dia.slice(8, 10); }
function leerSumados(celda) {
  return texto(celda).split(" ").filter(Boolean).map(function (x) { const p = x.split("@"); return { id: p[0], dia: p[1] || "" }; });
}
function escribirSumados(lista, limite, hoy) {
  let l = lista;
  // Por encima de los que se recuerdan siempre, se olvidan los más antiguos que ya tengan más de cinco semanas.
  while (l.length > LIMITES.sumados && (l[0].dia || hoy) < limite) l = l.slice(1);
  return l.slice(-LIMITES.sumadosMaximo).map(function (x) { return x.id + "@" + (x.dia || hoy); }).join(" ");
}
function guardarDestrezas(ctx, quien, t, items, salida) {
  const mias = lasMias(ctx, t, quien, ["destreza"]);
  const nuevas = [], sitioNueva = Object.create(null), enHoja = Object.create(null), sitios = [];
  items.forEach(function (r) { const s = mias.sitio[r.d.destreza]; if (s && sitios.indexOf(s) < 0) sitios.push(s); });
  filasDe(ctx, t, sitios).forEach(function (f) { enHoja[f._fila] = f; });   // todas las filas que hacen falta, en pocas lecturas
  const limite = diaCorto(diaDe(ctx.ahora - LIMITES.diasDeRepetidos * 86400000)), hoyCorto = diaCorto(ctx.hoy);
  items.forEach(function (r) {
    const d = r.d, sitio = mias.sitio[d.destreza];
    const antes = sitio ? enHoja[sitio] : d.destreza in sitioNueva ? nuevas[sitioNueva[d.destreza]] : null;
    const campos = {
      aula: quien.aula, usuario: quien.usuario, curso: quien.curso, juego: quien.juego, area: d.area, destreza: d.destreza, nombre: d.nombre,
      nivel: d.nivel, estado: d.estado, aciertos: d.aciertos, intentos: d.intentos, actualizado: instanteVisible(ctx, quien),
    };
    const ultimoDia = antes ? texto(antes.ultimo_dia).slice(0, 10) : "", recordados = antes ? leerSumados(antes.sumados) : [];
    // ¿Es un día de práctica que la hoja no tenía contado?
    let diaNuevo = !antes || (ultimoDia !== d.dia && !recordados.some(function (x) { return x.dia === diaCorto(d.dia); }));
    if (d.mas) {
      let aciertos = antes ? numero(antes.aciertos) || 0 : 0, intentos = antes ? numero(antes.intentos) || 0 : 0, algoNuevo = false;
      d.mas.forEach(function (x) {
        if (recordados.some(function (y) { return y.id === x.id; })) return;   // este añadido ya estaba contado: es un reenvío
        aciertos += x.aciertos; intentos += x.intentos; algoNuevo = true;
        recordados.push({ id: x.id, dia: diaCorto(d.dia) });
      });
      if (!algoNuevo && antes) diaNuevo = false;   // un reenvío entero no es un día más
      campos.aciertos = Math.min(LIMITES.contador, aciertos);
      campos.intentos = Math.min(LIMITES.contador, Math.max(intentos, campos.aciertos));
      campos.sumados = escribirSumados(recordados, limite, hoyCorto);
      // Si el estado lo había calculado la biblioteca con la regla por defecto, se recalcula con los totales de la hoja.
      if (d.auto) { campos.estado = estadoPorDefecto(campos.aciertos, campos.intentos); campos.nivel = NIVEL_POR_DEFECTO[campos.estado]; }
    } else if (antes && !(d.dia > ultimoDia)) diaNuevo = false;   // un total que llega tarde, o repetido, no es un día más
    campos.dias = Math.min(400, (antes ? numero(antes.dias) || 0 : 0) + (diaNuevo ? 1 : 0));
    campos.ultimo_dia = ultimoDia > d.dia ? ultimoDia : d.dia;   // el último día no retrocede
    if (sitio) { ponerCampos(ctx, t, sitio, campos); Object.assign(enHoja[sitio], campos); }
    else if (d.destreza in sitioNueva) nuevas[sitioNueva[d.destreza]] = Object.assign({}, antes, campos);
    else if (mias.cuantas + nuevas.length >= TOPES.destrezas) { rechazar(ctx, quien, salida, r.id, "destreza", "demasiadas"); return; }
    else { sitioNueva[d.destreza] = nuevas.length; nuevas.push(campos); }
    salida.recibidos++;
  });
  anadirFilas(ctx, t, nuevas);
}

/* ── Notas: una nota recibida no cambia; solo el sello (y la propuesta, que se sustituye por otra más nueva) ── */
function guardarNotas(ctx, quien, t, items, salida, resumen) {
  const mias = lasMias(ctx, t, quien, ["id", "codigo"]);
  const nuevas = [], enEsteEnvio = Object.create(null);
  // Las filas del «Resumen» de este alumno y juego que el maestro ya ha marcado como pasadas a Séneca (columna «copiada»).
  let copiadas = null;
  function yaCopiada(d) {
    if (!resumen) return false;
    if (!copiadas) {
      copiadas = Object.create(null);
      const c = columnasDe(ctx, resumen, ["usuario", "codigo", "trimestre", "juego", "copiada"]);
      for (let r = 0; r < c.usuario.length; r++) {
        if (texto(c.usuario[r]) === quien.usuario && texto(c.juego[r]) === quien.juego && texto(c.copiada[r])) copiadas[texto(c.codigo[r]) + "|" + texto(c.trimestre[r])] = true;
      }
    }
    return !!copiadas[d.codigo + "|" + d.trimestre];
  }
  items.forEach(function (r) {
    const d = r.d, k = r.id + "|" + d.codigo, sitio = mias.sitio[k];
    const donde = d.antes ? "antes" : quien.donde;
    if (d.clase === "propuesta" && d.trimestre !== quien.trimestres[0] && yaCopiada(d)) { rechazar(ctx, quien, salida, r.id, "nota", "copiada"); return; }
    if (sitio) {
      const fila = filaDe(ctx, t, sitio), cambios = {};
      if (d.clase === "propuesta") {
        // La fila se sustituye solo por una propuesta igual de nueva o más: la que quedó sin subir en otro ordenador
        // y llega una semana tarde no pisa a la de hoy. Se da por recibida y no se escribe.
        if (d.dia >= texto(fila.fecha).slice(0, 10)) {
          cambios.fecha = d.dia; cambios.nota = d.nota; cambios.calificacion = d.calificacion; cambios.titulo = d.titulo;
          cambios.donde = donde; cambios.recibido = instanteVisible(ctx, quien);
        }
      } else {
        if (numero(fila.aciertos) !== d.aciertos || numero(fila.intentos) !== d.intentos) {
          cambios.cambios = (numero(fila.cambios) || 0) + 1;
          avisar(ctx, { tipo: "cambio", aula: quien.aula, usuario: quien.usuario, juego: quien.juego, detalle: "Una nota ya recibida ha vuelto con otros aciertos. Se conserva la primera" });
        }
        if (d.sello !== "" && numero(fila.sello) !== d.sello) cambios.sello = d.sello;
      }
      if (Object.keys(cambios).length) ponerCampos(ctx, t, sitio, cambios);
      salida.recibidos++;
      return;
    }
    if (k in enEsteEnvio) {
      // Dos propuestas del mismo criterio y trimestre en un envío: vale la más nueva.
      const otra = nuevas[enEsteEnvio[k]];
      if (d.clase === "propuesta" && otra && d.dia >= otra.fecha) { otra.fecha = d.dia; otra.nota = d.nota; otra.calificacion = d.calificacion; otra.titulo = d.titulo; }
      salida.recibidos++;
      return;
    }
    if (mias.hoy + nuevas.length >= TOPES.notasDia) { aplazarPorTope(ctx, quien, salida, r, TOPES.notasDia, "notas"); return; }
    enEsteEnvio[k] = nuevas.length;
    nuevas.push({
      fecha: d.dia, aula: quien.aula, usuario: quien.usuario, curso: quien.curso, juego: quien.juego, area: d.area, codigo: d.codigo, criterio: d.criterio,
      nota: d.nota, calificacion: d.calificacion, aciertos: d.aciertos, intentos: d.intentos, tipo: d.clase, titulo: d.titulo, donde: donde,
      en_pareja: "no", sello: d.sello, cambios: 0, id: r.id, recibido: instanteVisible(ctx, quien),
    });
    salida.recibidos++;
  });
  anadirFilas(ctx, t, nuevas);
}

/* ── Sesiones: dentro de una fila los contadores solo crecen ──── */
function guardarSesiones(ctx, quien, t, items, salida) {
  const mias = lasMias(ctx, t, quien, ["id"]);
  const nuevas = [], sitioNueva = Object.create(null);
  const conNumeros = quien.donde === "aula" || quien.deCasa === "todo";   // de casa, lo normal es guardar solo el día
  const contadores = ["minutos", "actividades", "respuestas", "aciertos"];
  items.forEach(function (r) {
    const d = r.d, sitio = mias.sitio[r.id];
    if (sitio) {
      if (conNumeros) {
        const fila = filaDe(ctx, t, sitio), cambios = {};
        contadores.forEach(function (c) { if (d[c] > (numero(fila[c]) || 0)) cambios[c] = d[c]; });
        if (Object.keys(cambios).length) ponerCampos(ctx, t, sitio, cambios);
      }
      salida.recibidos++;
      return;
    }
    if (r.id in sitioNueva) {
      if (conNumeros) contadores.forEach(function (c) { const f = nuevas[sitioNueva[r.id]]; if (d[c] > f[c]) f[c] = d[c]; });
      salida.recibidos++;
      return;
    }
    if (mias.hoy + nuevas.length >= TOPES.sesionesDia) { aplazarPorTope(ctx, quien, salida, r, TOPES.sesionesDia, "sesiones"); return; }
    sitioNueva[r.id] = nuevas.length;
    nuevas.push({
      fecha: d.dia, aula: quien.aula, usuario: quien.usuario, curso: quien.curso, juego: quien.juego, donde: quien.donde,
      minutos: conNumeros ? d.minutos : "", actividades: conNumeros ? d.actividades : "", respuestas: conNumeros ? d.respuestas : "",
      aciertos: conNumeros ? d.aciertos : "", en_pareja: "no", id: r.id, recibido: instanteVisible(ctx, quien),
    });
    salida.recibidos++;
  });
  anadirFilas(ctx, t, nuevas);
}

/* ── Evidencias: solo se añaden ───────────────────────────────── */
function guardarEvidencias(ctx, quien, t, items, salida) {
  // Es la pestaña grande. Los repetidos se buscan por FECHA, no por número de filas: en todo lo recibido en las
  // últimas semanas (lo que dura el resguardo, y un día más), entren por medio las filas que entren de otros.
  // Y si alguna de las que llegan trae una fecha de fuera de ese plazo (se quedó pendiente más de cinco semanas, o
  // el reloj del dispositivo estaba mal), se busca en la pestaña entera: una evidencia no se escribe dos veces.
  const limite = diaDe(ctx.ahora - LIMITES.diasDeRepetidos * 86400000), entera = items.some(function (r) { return r.fechaCambiada; });
  const fin = columnasDe(ctx, t, ["id", "recibido"]);
  let desde = entera ? 1 : fin.recibido.length + 1;
  if (!entera) for (let r = 0; r < fin.recibido.length; r++) { if (texto(fin.recibido[r]).slice(0, 10) >= limite) { desde = r + 1; break; } }
  const mias = lasMias(ctx, t, quien, ["id"], desde, { id: fin.id.slice(desde - 1), recibido: fin.recibido.slice(desde - 1) });
  const nuevas = [], enEsteEnvio = Object.create(null);
  items.forEach(function (r) {
    const d = r.d;
    if (mias.sitio[r.id] || enEsteEnvio[r.id]) { salida.recibidos++; return; }
    if (mias.hoy + nuevas.length >= TOPES.evidenciasDia) { aplazarPorTope(ctx, quien, salida, r, TOPES.evidenciasDia, "evidencias"); return; }
    enEsteEnvio[r.id] = true;
    nuevas.push({
      fecha: d.dia, aula: quien.aula, usuario: quien.usuario, curso: quien.curso, juego: quien.juego, lugar: d.lugar, actividad: d.actividad,
      evento: d.evento, datos: d.datos, id: r.id, recibido: instanteVisible(ctx, quien),
    });
    salida.recibidos++;
  });
  anadirFilas(ctx, t, nuevas);
}
