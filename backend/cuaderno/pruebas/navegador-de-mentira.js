// UN NAVEGADOR DE MENTIRA para probar la biblioteca de los juegos (cliente/cuaderno.js) con `node --test`.
//
// Da a la biblioteca lo mismo que le daría un navegador, pero en piezas que la prueba puede parar, cortar y
// adelantar: la memoria del navegador (compartida por todas las pestañas de un dispositivo), la memoria de cada
// pestaña, el reloj y los temporizadores, la red y el cerrojo entre pestañas. La biblioteca habla por HTTP con el
// servidor de pruebas de verdad (servidor-de-pruebas.js), que ejecuta el mismo núcleo que la hoja.
import { arrancarServidor } from "../servidor-de-pruebas.js";
import { crearCuaderno } from "../cliente/cuaderno.js";

// La memoria del navegador (localStorage o sessionStorage). Con «tope», se llena como una de verdad.
export function memoriaDeMentira(tope = Infinity) {
  const datos = new Map();
  return {
    tope, escrituras: 0, escritas: [],   // «escritas»: las claves que se han ido escribiendo, por orden
    get length() { return datos.size; },
    key: i => [...datos.keys()][i] ?? null,
    getItem: k => (datos.has(k) ? datos.get(k) : null),
    setItem(k, v) {
      const texto = String(v);
      let total = texto.length + k.length;
      datos.forEach((valor, clave) => { if (clave !== k) total += valor.length + clave.length; });
      if (total > this.tope) { const err = new Error("La memoria del navegador está llena"); err.name = "QuotaExceededError"; throw err; }
      this.escrituras++;
      this.escritas.push(k);
      datos.set(k, texto);
    },
    removeItem: k => { datos.delete(k); },
    clear: () => datos.clear(),
    claves: () => [...datos.keys()],
    todo: () => [...datos.entries()].map(([k, v]) => k + "=" + v).join("\n"),
  };
}

function emisor(extra = {}) {
  const oyentes = {};
  return Object.assign({
    addEventListener(tipo, funcion) { (oyentes[tipo] = oyentes[tipo] || []).push(funcion); },
    emitir(tipo, evento = {}) { (oyentes[tipo] || []).forEach(f => f(evento)); },
  }, extra);
}

// Un mundo: un servidor de pruebas, un reloj que la prueba adelanta a mano y los dispositivos que hagan falta.
export async function mundoDePruebas(opciones = {}) {
  const servidor = await arrancarServidor({ callado: true, semilla: 3, ...(opciones.servidor || {}) });
  const clase = servidor.maestro("nuevaClase", { grupo: opciones.grupo || "5B", curso: opciones.curso || 5, alumnos: opciones.alumnos || 4, reserva: 0 });
  // El maestro escribe las fechas de los trimestres en «Clases» (hoy cae en el primero).
  const filas = servidor.montaje.pestanas.get("Clases"), ahoraReal = new Date();
  const mesesDespues = n => new Date(Date.UTC(ahoraReal.getUTCFullYear(), ahoraReal.getUTCMonth() + n, 15)).toISOString().slice(0, 10);
  filas[1][filas[0].indexOf("t1_hasta")] = mesesDespues(1);
  filas[1][filas[0].indexOf("t2_hasta")] = mesesDespues(4);
  // «propuestas»: los juegos a los que el maestro admite, en esta clase, una nota ya calculada.
  if (opciones.propuestas) { while (filas[1].length < filas[0].length) filas[1].push(""); filas[1][filas[0].indexOf("propuestas")] = opciones.propuestas; }
  servidor.montaje.memoriaCruda.clear();

  /* ── El reloj: el del servidor y el de los dispositivos avanzan a la vez, solo cuando la prueba lo dice ── */
  let adelantado = 0, siguienteId = 1;
  const temporizadores = new Map(), cuadernos = [];
  const ahora = () => Date.now() + adelantado;
  const reloj = {
    ahora,
    despues(funcion, ms) { const id = siguienteId++; temporizadores.set(id, { cuando: ahora() + Math.max(0, ms), funcion }); return id; },
    cancelar(id) { temporizadores.delete(id); },
    pendientes: () => [...temporizadores.values()].map(t => Math.round((t.cuando - ahora()) / 1000)).sort((a, b) => a - b),
  };
  const respiro = () => new Promise(hecho => setImmediate(hecho));
  // Espera a que no quede ningún envío en marcha en ninguna pestaña.
  async function calma() {
    for (let i = 0; i < 200; i++) {
      await Promise.all(cuadernos.map(c => c.cuandoTermine()));
      await respiro(); await respiro();
      if (!cuadernos.some(c => c.estado().enviando)) return;
    }
  }
  // El dispositivo pasa un tiempo apagado (una noche, unas vacaciones): el reloj salta y las páginas que
  // estaban abiertas desaparecen con sus temporizadores.
  function apagado(ms) {
    temporizadores.clear();
    adelantado += ms;
    servidor.avanzarReloj(ms);
  }
  // Deja pasar el tiempo: salta el reloj y dispara, por orden, los temporizadores que tocaban.
  async function pasar(ms) {
    const meta = ahora() + ms;
    for (;;) {
      let proximo = null;
      temporizadores.forEach((t, id) => { if (t.cuando <= meta && (!proximo || t.cuando < proximo.cuando)) proximo = { id, ...t }; });
      if (!proximo) break;
      const salto = Math.max(0, proximo.cuando - ahora());
      adelantado += salto;
      servidor.avanzarReloj(salto);
      temporizadores.delete(proximo.id);
      proximo.funcion();
      await calma();
    }
    const resto = Math.max(0, meta - ahora());
    adelantado += resto;
    servidor.avanzarReloj(resto);
    await calma();
  }

  // Espera algo de la biblioteca que necesita que pase el tiempo para terminar (una entrada que reintenta sola,
  // un «Salir» que espera a que la hoja le deje enviar): adelanta el reloj a pasos cortos hasta que termina.
  async function conTiempo(promesa, tope = 120000) {
    let hecho = false;
    const fin = () => { hecho = true; };
    Promise.resolve(promesa).then(fin, fin);
    for (let t = 0; !hecho && t < tope; t += 500) {
      await new Promise(listo => setTimeout(listo, 3));
      if (!hecho) await pasar(500);
    }
    return promesa;
  }

  /* ── La red: se puede cortar, y se puede dictar qué contesta la «puerta» a las próximas peticiones ── */
  function nuevaRed() {
    const red = {
      cortada: false,       // no hay red: ninguna petición llega
      perder: false,        // la petición llega y la hoja la atiende, pero nadie lee la respuesta
      alResponder: null,    // función que retoca la respuesta de la puerta antes de que la lea la biblioteca
      peticiones: [], balizas: [], guion: [], alPedir: null,
      async pedir(direccion, opc) {
        let cuerpo = null;
        try { cuerpo = JSON.parse(opc.body); } catch { cuerpo = null; }
        red.peticiones.push({ direccion, cuerpo, tipo: opc.headers && opc.headers["Content-Type"], cuando: ahora() });
        if (red.alPedir) await red.alPedir(cuerpo);
        if (red.cortada) throw new TypeError("fetch failed (red cortada en la prueba)");
        if (red.guion.length) {
          const dicho = red.guion.shift();
          if (dicho === "corte") throw new TypeError("fetch failed (dictado por la prueba)");
          if (dicho !== "de-verdad") return { text: async () => (typeof dicho === "string" ? dicho : JSON.stringify({ v: 3, hora: new Date(ahora()).toISOString(), ...dicho })) };
        }
        const respuesta = await fetch(direccion, opc);
        if (red.perder) { await respuesta.text(); throw new TypeError("fetch failed (respuesta perdida en la prueba)"); }
        if (!red.alResponder) return respuesta;
        const texto = await respuesta.text();
        let retocada = texto;
        try { retocada = JSON.stringify(red.alResponder(JSON.parse(texto), cuerpo)); } catch { retocada = texto; }
        return { text: async () => retocada };
      },
      // El envío de cierre: sale como texto plano y nadie lee la respuesta.
      baliza(direccion, texto) {
        const registro = { direccion, texto, bytes: Buffer.byteLength(texto, "utf8"), llegada: null };
        red.balizas.push(registro);
        if (!red.cortada) registro.llegada = fetch(direccion, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: texto }).then(r => r.json()).catch(() => null);
        return true;
      },
      guardados: () => red.peticiones.filter(p => p.cuerpo && p.cuerpo.accion === "guardar"),
    };
    return red;
  }

  /* ── Un dispositivo: una memoria del navegador y un cerrojo, compartidos por sus pestañas ── */
  function dispositivo(opc = {}) {
    const memoria = opc.memoria || memoriaDeMentira(opc.tope), red = nuevaRed(), cogidos = new Set();
    const cerrojos = opc.sinCerrojos ? null : {
      async request(nombre, opciones, tarea) {
        if (cogidos.has(nombre)) return tarea(null);
        cogidos.add(nombre);
        try { return await tarea({ name: nombre }); } finally { cogidos.delete(nombre); }
      },
    };
    const d = {
      memoria, red, errorDeReloj: opc.errorDeReloj || 0,
      // Abre una pestaña con un juego. «enlace» es lo que va detrás de la almohadilla de la dirección.
      pestana(p = {}) {
        const memoriaDePestana = p.memoriaDePestana || memoriaDeMentira();
        const ubicacion = { hash: p.enlace ? "#" + p.enlace : "", pathname: "/juego/", search: "" };
        const ventana = emisor(), documento = emisor({ visibilityState: "visible" });
        const juego = p.juegoDeMentira || juegoDeMentira();
        const entorno = {
          memoria, memoriaDePestana, cerrojos, ubicacion, ventana, documento,
          historial: { replaceState(_a, _b, direccion) { ubicacion.hash = ""; ubicacion.limpiada = direccion; } },
          pedir: red.pedir, baliza: red.baliza,
          // El reloj del dispositivo puede ir mal («errorDeReloj»); el contador que no salta, no.
          ahora: () => ahora() + d.errorDeReloj, monotono: () => ahora(), despues: reloj.despues, cancelar: reloj.cancelar,
          aleatorio: () => (p.aleatorio === undefined ? 0.5 : p.aleatorio),
          azar: n => globalThis.crypto.getRandomValues(new Uint8Array(n)),
        };
        const cuaderno = crearCuaderno({
          juego: p.juego || "lalupa", area: p.area, entorno, prefijos: p.prefijos,
          partida: p.sinPartida ? undefined : juego.partida, olvidar: juego.olvidar, recibir: juego.recibir, juntar: p.juntar,
        });
        cuadernos.push(cuaderno);
        return { cuaderno, entorno, memoriaDePestana, ubicacion, ventana, documento, juego };
      },
      // Abre una pestaña ya conectada con una clase, aceptando el enlace como haría el maestro.
      async conectada(p = {}) {
        const enCasa = p.enCasa === true;
        const t = d.pestana({ ...p, enlace: enlaceDe(p.aula || clase.aula, !enCasa) });
        if (t.cuaderno.enlacePendiente()) await t.cuaderno.aceptarEnlace();
        return t;
      },
      leer: clave => JSON.parse(memoria.getItem(clave) || "null"),
      // La lista de pendientes de cada usuario, juntando su ficha y sus elementos (van en claves separadas).
      pendientes() {
        const pend = {}, prefijo = "cuaderno-pendientes:";
        memoria.claves().filter(k => k.startsWith(prefijo)).forEach(clave => {
          const resto = clave.slice(prefijo.length), corte = resto.indexOf(":"), usuario = corte < 0 ? resto : resto.slice(0, corte);
          const u = pend[usuario] = pend[usuario] || { items: [] }, v = JSON.parse(memoria.getItem(clave));
          if (corte < 0) Object.assign(u, v, { items: u.items }); else u.items.push(v);
        });
        Object.values(pend).forEach(u => u.items.sort((x, y) => (x.t || 0) - (y.t || 0) || (x.k < y.k ? -1 : 1)));
        return pend;
      },
    };
    return d;
  }
  const enlaceDe = (aula, delAula, puerta = servidor.puerta) =>
    "cuaderno=3&puerta=" + encodeURIComponent(puerta) + "&aula=" + encodeURIComponent(aula) + (delAula ? "&credencial=" + encodeURIComponent(servidor.credencial()) : "");

  return {
    servidor, clase, reloj, pasar, apagado, calma, conTiempo, dispositivo, enlaceDe,
    // Deja pasar el tiempo con el alumno tocando la pantalla, para que la sesión no se cierre por inactividad.
    async pasarJugando(pestana, ms) {
      for (let resto = ms; resto > 0; resto -= 60000) { pestana.cuaderno.actividad(); await pasar(Math.min(60000, resto)); }
    },
    tarjeta: n => clase.tarjetas[n - 1],
    // Las filas de una pestaña de la hoja, sin la copia cruda.
    hoja: (nombre, filtro) => servidor.montaje.tabla(nombre).map(({ _cruda, ...fila }) => fila).filter(filtro || (() => true)),
    // El texto de la partida que hay en la hoja (va repartido en celdas que empiezan por «~»).
    partidaEnHoja(usuario, juego = "lalupa", hueco = "principal") {
      const fila = servidor.montaje.tabla("Partidas").find(f => f.usuario === usuario && f.juego === juego && f.hueco === hueco);
      if (!fila) return null;
      const cabecera = servidor.montaje.pestanas.get("Partidas")[0];
      const texto = fila._cruda.slice(cabecera.indexOf("datos")).map(c => String(c ?? "").replace(/^~/, "")).join("");
      return { guardado: fila.guardado, avance: fila.avance, datos: JSON.parse(texto) };
    },
    cerrar: () => servidor.cerrar(),
  };
}

// Un juego mínimo: su partida son unos puntos y una lista de niveles. Apunta lo que la biblioteca le pide.
export function juegoDeMentira() {
  const juego = {
    estado: { puntos: 0, niveles: [] }, olvidados: [], recibidas: [], preguntas: 0,
    partida: () => { juego.preguntas++; return { puntos: juego.estado.puntos, niveles: juego.estado.niveles.slice() }; },
    olvidar: usuario => { juego.olvidados.push(usuario); },
    recibir: carga => { juego.recibidas.push(carga); juego.estado = { puntos: carga.datos.puntos || 0, niveles: (carga.datos.niveles || []).slice() }; },
    cargar(datos) { juego.estado = datos ? { puntos: datos.puntos || 0, niveles: (datos.niveles || []).slice() } : { puntos: 0, niveles: [] }; },
  };
  return juego;
}

// Monta un mundo, ejecuta la prueba y lo cierra pase lo que pase.
export async function conMundo(opciones, tarea) {
  if (typeof opciones === "function") { tarea = opciones; opciones = {}; }
  const mundo = await mundoDePruebas(opciones);
  try { await tarea(mundo); } finally { await mundo.cerrar(); }
}
