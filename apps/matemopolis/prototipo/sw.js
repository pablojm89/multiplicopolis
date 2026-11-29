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

const VERSION = 'p0.12-621b6d';
const PREFIJO = 'matemopolis-p0-copia-';
const COPIA = PREFIJO + VERSION;
const PORTADA = 'index.html';

// Cada archivo que hace falta para jugar: su ruta desde aquí, su huella y su tipo.
const ARCHIVOS = [
  ["../actividades/generadores/calculo/sumar-y-restar-de-cabeza-hasta-100.js", '61177516b26e5e5650362dba6d1bf3d1ff574a535fa037213cc08bc6daaacd35', 'text/javascript; charset=utf-8'],
  ["../actividades/generadores/division/repartir-en-cajas-con-resto.js", 'cc6c9b566091e3067d8d1e9689eef6a2d62e73f1936053dc7f60828497507b9b', 'text/javascript; charset=utf-8'],
  ["../actividades/generadores/multiplicacion/filas-por-columnas.js", '62c7f3a529761229cd38f0acb5899818a3ca3b0e2726ca550a8f4404d8bddcdc', 'text/javascript; charset=utf-8'],
  ["../actividades/generadores/multiplicacion/tablas-comun.js", '6beb8873b75b8c1b3f7008f5bdf2a529b79e8039320241a980d195166ef9500c', 'text/javascript; charset=utf-8'],
  ["../actividades/generadores/multiplicacion/tablas-del-2-5-y-10.js", '0db2ebd7339c241686f68575579f18359f96e838ea1cf10ca4bb1d5e4e5aefca', 'text/javascript; charset=utf-8'],
  ["../actividades/generadores/multiplicacion/tablas-del-3-4-y-6.js", '1ee33759af3c39fa1c60aba7fedd14b0d6aa18ad9dceca1fe1b162baad4a9bf3', 'text/javascript; charset=utf-8'],
  ["../actividades/respuestas/marcar-dibujo.js", '5991f6ec65730ee2ca77e593f7f9c08ebb1b0a2599b860150f95f39b986a0756', 'text/javascript; charset=utf-8'],
  ["../actividades/respuestas/teclear-numero.js", '0ef691e7761b4556afc2dca6ec43b2f373c13d2ce736bb5b3af99bd614e30937', 'text/javascript; charset=utf-8'],
  ["../actividades/visuales/bandejas.js", '3162a087983a843c190eb004f97c21e2e4664db37d8e1d723ac337234291928d', 'text/javascript; charset=utf-8'],
  ["../datos/economia.json", '81c5486d16a3fda49d7c3cda774e8f9004947c6eb003ba2b1f8e5fd9f5d26a1c', 'application/json; charset=utf-8'],
  ["../datos/prototipo.json", '12ea5eede81f657712322d17ff4e24a2dead86fb8e0797041fee3ca720e99490', 'application/json; charset=utf-8'],
  ["../datos/textos-calle-1.json", '1fd444d10c225e6b08ca0759859b0c00829928ec7d62313d5328dae44a66c57c', 'application/json; charset=utf-8'],
  ["../nucleo/azar.js", 'cf34e410aca5ecde57a70fa2f16aa8cf9d836600c2b56efc2945cf27a20d4886', 'text/javascript; charset=utf-8'],
  ["../nucleo/registro.js", 'cd9524f562934d2e2823faa8da9c94f6f775841637a21c810f2dbd82d6d893da', 'text/javascript; charset=utf-8'],
  ["../nucleo/reloj.js", 'ebfd916746daa6be50c2312867929bb10d18a19fc47cb422d910aed3891e80ed', 'text/javascript; charset=utf-8'],
  ["enunciados.html", 'ad7500adffedb091a7c32a40336c1161ede5295d147fe2041e2d8c027d1d2c8a', 'text/html; charset=utf-8'],
  ["escalones.js", 'dc36231fc776b75c251a458338cf0ca417451a75ab54404620b708f5fe3ef8a6', 'text/javascript; charset=utf-8'],
  ["index.html", '673195560e0b48d597b3ddcdc6497bbf7e087210f720cce30cf1d3fbd29c8279', 'text/html; charset=utf-8'],
  ["medida/enunciados-del-piloto.js", '9bc2eddffc0709e2d84d288c73938d91e9a1ac75ecca598bfc396bdfa6908aa0', 'text/javascript; charset=utf-8'],
  ["medida/enunciados.js", 'c584aee777b13dec83d163d8b3e97fb420ee282abe0c1a06336394e50d49d36f', 'text/javascript; charset=utf-8'],
  ["medida/medida.css", 'd0e7c879d467359d68f1a425930ba02a2ae02767c8ff77f0ac1447d7d1caeb6a', 'text/css; charset=utf-8'],
  ["medida/monedas-del-piloto.js", '4be0c42af4b2c4f217f82b7ab616f2f42afdc0616734ab16a9610c35236f6931', 'text/javascript; charset=utf-8'],
  ["medida/monedas.js", '23d4092e1b5698a7cfbe4767f29ad02025caf9ab8bce8cf43926f8e00d4f217e', 'text/javascript; charset=utf-8'],
  ["medida/operaciones.js", '3930689d8b00d9da0e98b701ea67a661b3b8e5d393a5c98c8f237e081ac6e985', 'text/javascript; charset=utf-8'],
  ["medida/puertas.js", '74a91d5ba82648e7fe38e184320c46966b3566513e5a009a394dd9264b8d6f1b', 'text/javascript; charset=utf-8'],
  ["medida/sesion.js", 'd629ff12e43df11b45306a39061a1e4b3b80ff2ca532be8a628ddeb4891b299f', 'text/javascript; charset=utf-8'],
  ["medida/textos.js", 'e5fa44b150f79a308bf07c9ad07367a2d6546d7f6d51247811da2b8262055557', 'text/javascript; charset=utf-8'],
  ["monedas.html", '6a357f7e66a6508eb773ea9822a1466b1e41e095fede07137ea7c25d41700d41', 'text/html; charset=utf-8'],
  ["puertas.html", 'e354324fb4b72f1fc3de004d25568c1eb61215dc114349d2219a19a32d96da00', 'text/html; charset=utf-8'],
  ["ui/arranque.js", 'adce34029ba91759929e28550937d811326dd00354ed75959fe6e8aa8d6b29ed', 'text/javascript; charset=utf-8'],
  ["ui/copia.js", '0c2333a343d770b3570fc290f82c2543d4fcefd2fdce0410df6eb8340ee87cc6', 'text/javascript; charset=utf-8'],
  ["ui/estilos.css", '3d78bb217e0b5814300874874e6fbb6e35c8e24b9cc17122d7b46e2c38801b2e', 'text/css; charset=utf-8'],
  ["ui/guardado.js", '1a8fa526a8a9022f169073104481b8957d2488e75fe407e87a9925969a9a7974', 'text/javascript; charset=utf-8'],
  ["ui/laminas.js", 'e9b6f09d41df33cb13df11d0a84434c20c76b61089a3c61165201cba7473d9c8', 'text/javascript; charset=utf-8'],
  ["ui/pantalla-datos.js", '7266713f0b3f4822c4453c52070a9709649efdc95b2ff7e29d31babb61d91c9a', 'text/javascript; charset=utf-8'],
  ["ui/pantalla-mapa.js", '7268d1b8ae1f1d0543ec475bfd2837974eb0d70eb3a700d08ce3c51d6510df99', 'text/javascript; charset=utf-8'],
  ["ui/pantalla-portada.js", 'f89efb6ade05571a5cc65c2d3c1ab03bc053990969ff95adc0750dc881f6b554', 'text/javascript; charset=utf-8'],
  ["ui/pantalla-tarea.js", 'f7a272183f3f8464f68be3657c9af46170c8bf85b54d14d7bfb33390fa423484', 'text/javascript; charset=utf-8'],
  ["ui/pestana-unica.js", '35b3939149df77f5ea6eb2bc12b369654e849762c416ff736adac44ba7841c55', 'text/javascript; charset=utf-8'],
  ["ui/piezas.js", 'e5f4161b9014460465f8cba7ff1b748d17318cd1967b6468ed0684ad262ac20e', 'text/javascript; charset=utf-8'],
  ["ui/que-hacer.js", 'e64a0c2456e49dbc9fc1da6b3369f3c60783d00548ec9539d1b3af6aff3b5875', 'text/javascript; charset=utf-8'],
  ["ui/textos.js", '1150c0fb8bb17b04a282158ee714732c9a9f22ce2325ad4e230f8b5e5777542d', 'text/javascript; charset=utf-8'],
  ["ui/version.js", 'c5257b931d168305ac74cc3998fa17bffdaf1608ae9172b25dba5745be208a59', 'text/javascript; charset=utf-8'],
  ["../sim/economia.js", '19254dc58748497c501d5dae994007ab9f64c9d4da44ba7a5facdca017bcbac4', 'text/javascript; charset=utf-8'],
  ["../sim/jornada.js", 'bfdde13588a0260cc12e8fe4fd4791ea282e1e454e276d2282e5618d8be5af68', 'text/javascript; charset=utf-8'],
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
