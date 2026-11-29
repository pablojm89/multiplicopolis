// Matemópolis · el programa que deja jugar sin internet (sección 08, apartado 10).
// ESTE ARCHIVO NO SE TOCA A MANO: lo escribe herramientas/lista-de-archivos.js, que hay que
// pasar después de cambiar cualquier archivo del juego. Lo vigila pruebas/sin-internet.test.js.
//
// Qué hace:
//   - La primera vez que se abre el juego, baja todos los archivos de la lista y comprueba la
//     huella de cada uno. La copia se guarda entera o no se guarda: si falta uno, o uno es de
//     otra versión, no queda nada a medias y se sigue con lo que hubiera.
//   - Desde entonces el juego se sirve siempre desde la copia, haya red o no.
//   - Una versión nueva se baja mientras se juega con la de antes, y se ve la siguiente vez que
//     se abre el juego. Nunca se mezclan archivos de dos versiones.
'use strict';

const VERSION = 'p0.4-5ac8b6';
const PREFIJO = 'matemopolis-p0-copia-';
const COPIA = PREFIJO + VERSION;
const PORTADA = 'index.html';

// Cada archivo que hace falta para jugar: su ruta desde aquí, su huella y su tipo.
const ARCHIVOS = [
  ["../actividades/generadores/calculo/sumar-y-restar-de-cabeza-hasta-100.js", 'dc5a21b9a2af48c1df11e07b8b9fa37b8001941cad6df1e3328391d5f4f64575', 'text/javascript; charset=utf-8'],
  ["../actividades/generadores/division/repartir-en-cajas-con-resto.js", 'cf6b60ed16adc53ec273763953236659b5748693af2e8f432cf3694fdd0c92ff', 'text/javascript; charset=utf-8'],
  ["../actividades/generadores/multiplicacion/filas-por-columnas.js", '6d24aeab3f1004c3cc2d658f492b77edee35022becb36b687a6e08a6c33b4d9b', 'text/javascript; charset=utf-8'],
  ["../actividades/generadores/multiplicacion/tablas-comun.js", 'ddc1b3681a3da36a83d66d912e84a2169e410942c2c7d7aed64e6c71d90d6e72', 'text/javascript; charset=utf-8'],
  ["../actividades/generadores/multiplicacion/tablas-del-2-5-y-10.js", '7bba5db287f0b732b53aab412aa404599e8c90b39f57741a3aa1ab802bf79435', 'text/javascript; charset=utf-8'],
  ["../actividades/generadores/multiplicacion/tablas-del-3-4-y-6.js", 'e31aeecd837ad62098ede055b03cd6d0578b49a7fb0145155bc354a9dd647cb5', 'text/javascript; charset=utf-8'],
  ["../actividades/respuestas/marcar-dibujo.js", '26c650923e3a9b709d3a10635358502b5d55030dd4a769f49b0053643f214e93', 'text/javascript; charset=utf-8'],
  ["../actividades/respuestas/teclear-numero.js", '757dbd4c7f8c727668d7c869f18237de57bbafc24a17fb0a8e6ba323195a2cbf', 'text/javascript; charset=utf-8'],
  ["../actividades/visuales/bandejas.js", '01ae28bdbf65706fb777d384fb5da25dae4545a68a943ae530e00883538f131a', 'text/javascript; charset=utf-8'],
  ["../datos/economia.json", '81c5486d16a3fda49d7c3cda774e8f9004947c6eb003ba2b1f8e5fd9f5d26a1c', 'application/json; charset=utf-8'],
  ["../datos/prototipo.json", 'cbb7e02994c08070d470163d10629e297bfec7a46fb2c4b40da739484f94caf9', 'application/json; charset=utf-8'],
  ["../datos/textos-calle-1.json", '1fd444d10c225e6b08ca0759859b0c00829928ec7d62313d5328dae44a66c57c', 'application/json; charset=utf-8'],
  ["../nucleo/azar.js", 'cf34e410aca5ecde57a70fa2f16aa8cf9d836600c2b56efc2945cf27a20d4886', 'text/javascript; charset=utf-8'],
  ["../nucleo/registro.js", 'f720d8d8859c1e3ba6ec20360b877a9046b3078ed07aed2eeb3c58fb5774848c', 'text/javascript; charset=utf-8'],
  ["../nucleo/reloj.js", 'ebfd916746daa6be50c2312867929bb10d18a19fc47cb422d910aed3891e80ed', 'text/javascript; charset=utf-8'],
  ["enunciados.html", 'ad7500adffedb091a7c32a40336c1161ede5295d147fe2041e2d8c027d1d2c8a', 'text/html; charset=utf-8'],
  ["escalones.js", 'dc36231fc776b75c251a458338cf0ca417451a75ab54404620b708f5fe3ef8a6', 'text/javascript; charset=utf-8'],
  ["index.html", '673195560e0b48d597b3ddcdc6497bbf7e087210f720cce30cf1d3fbd29c8279', 'text/html; charset=utf-8'],
  ["medida/enunciados-del-piloto.js", '4c8b31377cdd778849aad2c62dcd3ea67818ca9385e483f01744b6bcfb2835f4', 'text/javascript; charset=utf-8'],
  ["medida/enunciados.js", 'c584aee777b13dec83d163d8b3e97fb420ee282abe0c1a06336394e50d49d36f', 'text/javascript; charset=utf-8'],
  ["medida/medida.css", 'd0e7c879d467359d68f1a425930ba02a2ae02767c8ff77f0ac1447d7d1caeb6a', 'text/css; charset=utf-8'],
  ["medida/monedas-del-piloto.js", '687cd496992f8e1aee56727b9ba2135998f6bc26e79ee6f807d15a83a1e545de', 'text/javascript; charset=utf-8'],
  ["medida/monedas.js", '3e9a7bf6a0bf51bfa37f5fb50531d44d48be21fb99607d176d63bd4acd1eac2d', 'text/javascript; charset=utf-8'],
  ["medida/operaciones.js", '3930689d8b00d9da0e98b701ea67a661b3b8e5d393a5c98c8f237e081ac6e985', 'text/javascript; charset=utf-8'],
  ["medida/puertas.js", 'e7208a8c4d6f7e0093ccce2403bb486ca5bb0e9b73d522b1ba988465ff2d9b62', 'text/javascript; charset=utf-8'],
  ["medida/sesion.js", '7ca35fd96df0ac5b091d2db6732c30f1c91bf19086f24836a2b9fa08441c4f66', 'text/javascript; charset=utf-8'],
  ["medida/textos.js", '99588cf42b1df8bd713cafba8454df434075fc4846196937ea7afa6ef5c18176', 'text/javascript; charset=utf-8'],
  ["monedas.html", '6a357f7e66a6508eb773ea9822a1466b1e41e095fede07137ea7c25d41700d41', 'text/html; charset=utf-8'],
  ["puertas.html", 'e354324fb4b72f1fc3de004d25568c1eb61215dc114349d2219a19a32d96da00', 'text/html; charset=utf-8'],
  ["ui/arranque.js", '13cd2ec040df427c34b020c61fd6a1192fb2037c79118057ec73da0ff8bea0dc', 'text/javascript; charset=utf-8'],
  ["ui/copia.js", '0c2333a343d770b3570fc290f82c2543d4fcefd2fdce0410df6eb8340ee87cc6', 'text/javascript; charset=utf-8'],
  ["ui/estilos.css", '27b33130913a02d061781e7c1ab66526ecccc799a0d64e4face5e523166ce008', 'text/css; charset=utf-8'],
  ["ui/guardado.js", 'f18de85696493ee5841a05b8a8fa517074d47572aa67e94a01c2f5a76928cc65', 'text/javascript; charset=utf-8'],
  ["ui/laminas.js", 'b010215fb3c37afdc59bb3ee468b1f4673f7ae87f74471d711336f88f8927da2', 'text/javascript; charset=utf-8'],
  ["ui/pantalla-datos.js", 'b4cc50e0826419d419d11e0059e68e536725f6a259730775766523381a5e7cd9', 'text/javascript; charset=utf-8'],
  ["ui/pantalla-mapa.js", '36c908a842ab3e538888bc2fe527c1d4390c87dbdf5577d4a7bf3aa0ff30a1e4', 'text/javascript; charset=utf-8'],
  ["ui/pantalla-portada.js", 'f7569351101524c1e67d9760b9d9b3688d9ca18f250148b40df82cf7a6798ede', 'text/javascript; charset=utf-8'],
  ["ui/pantalla-tarea.js", 'cb0eac0982a6e0636aedf05c9e4199f6d31b43bcfe5e108946e1e6857ed3da39', 'text/javascript; charset=utf-8'],
  ["ui/piezas.js", '841f834bdac674805b0f3a8e6d9e40f15ff832df64f8b7730e1bf371275023a4', 'text/javascript; charset=utf-8'],
  ["ui/textos.js", '57e40171c3bdb39c4ec8205de1f775372cf6e3d86e9160fdd70a1e3c636f0d8b', 'text/javascript; charset=utf-8'],
  ["ui/version.js", '4b0b75cbfe31937a64e7b44f8c943a20933327fc17ec70bf62bf59aaf0d91cc3', 'text/javascript; charset=utf-8'],
  ["../sim/economia.js", '19254dc58748497c501d5dae994007ab9f64c9d4da44ba7a5facdca017bcbac4', 'text/javascript; charset=utf-8'],
  ["../sim/jornada.js", 'ececaaaa34f53f1f0eec2159b37e1ab88c9faa15fcf3362a4c189ca8778977be', 'text/javascript; charset=utf-8'],
];

const direccionDe = (ruta) => new URL(ruta, self.location.href).href;
const CARPETA = direccionDe('./');
const DIRECCIONES = new Set(ARCHIVOS.map((archivo) => direccionDe(archivo[0])));

// La huella de un contenido: SHA-256 en hexadecimal, sin contar los retornos de carro que van
// delante de un salto de línea (así vale igual un archivo guardado en Windows).
async function huellaDe(bytes) {
  const limpio = new Uint8Array(bytes.length);
  let n = 0;
  for (let i = 0; i < bytes.length; i += 1) {
    if (bytes[i] === 13 && bytes[i + 1] === 10) continue;
    limpio[n] = bytes[i];
    n += 1;
  }
  const resumen = new Uint8Array(await crypto.subtle.digest('SHA-256', limpio.subarray(0, n)));
  let texto = '';
  for (let i = 0; i < resumen.length; i += 1) texto += (resumen[i] < 16 ? '0' : '') + resumen[i].toString(16);
  return texto;
}

// Baja un archivo sin pasar por la memoria del navegador y comprueba que es el de esta versión.
async function bajar(archivo) {
  const ruta = archivo[0];
  const respuesta = await fetch(new Request(direccionDe(ruta), { cache: 'reload' }));
  if (!respuesta.ok) throw new Error('No llega ' + ruta + ' (' + respuesta.status + ')');
  const bytes = new Uint8Array(await respuesta.arrayBuffer());
  if ((await huellaDe(bytes)) !== archivo[1]) throw new Error(ruta + ' no es el de la versión ' + VERSION);
  // Se guarda una respuesta limpia: el contenido y su tipo, sin nada más.
  return [direccionDe(ruta), new Response(bytes, { status: 200, headers: { 'Content-Type': archivo[2] } })];
}

// Primero se baja y se comprueba todo; solo entonces se guarda.
async function instalar() {
  const bajados = await Promise.all(ARCHIVOS.map(bajar));
  const copia = await caches.open(COPIA);
  try {
    await Promise.all(bajados.map((par) => copia.put(par[0], par[1])));
  } catch (fallo) {
    await caches.delete(COPIA);
    throw fallo;
  }
}

// Al empezar a servir, se tiran las copias de versiones anteriores de este juego (y solo de este).
async function activar() {
  const nombres = await caches.keys();
  await Promise.all(nombres.filter((nombre) => nombre.startsWith(PREFIJO) && nombre !== COPIA).map((nombre) => caches.delete(nombre)));
  await self.clients.claim();
}

// Lo que es del juego sale de la copia. Si la copia ha perdido un archivo, se pide a la red.
async function responder(pedido, clave) {
  const copia = await caches.open(COPIA);
  const guardada = await copia.match(clave);
  return guardada || fetch(pedido);
}

self.addEventListener('install', (suceso) => { suceso.waitUntil(instalar()); });
self.addEventListener('activate', (suceso) => { suceso.waitUntil(activar()); });
self.addEventListener('fetch', (suceso) => {
  const pedido = suceso.request;
  if (pedido.method !== 'GET') return;
  const direccion = new URL(pedido.url);
  direccion.search = '';
  direccion.hash = '';
  // La carpeta, sin más, es su portada.
  const clave = direccion.href === CARPETA ? direccionDe(PORTADA) : direccion.href;
  if (!DIRECCIONES.has(clave)) return; // lo que no es del juego va por la red, como siempre
  suceso.respondWith(responder(pedido, clave));
});
