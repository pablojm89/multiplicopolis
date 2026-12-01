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

const VERSION = 'p0.29-be5b0d';
const PREFIJO = 'matemopolis-p0-copia-';
const COPIA = PREFIJO + VERSION;
const PORTADA = 'index.html';

// Cada archivo que hace falta para jugar: su ruta desde aquí, su huella y su tipo.
const ARCHIVOS = [
  ["../actividades/generadores/calculo/sumar-y-restar-de-cabeza-hasta-100.js", '1e5bf500a8974ee4c4ec06346e73ce406b73a3644bdeff0792c4fb55a8f914a3', 'text/javascript; charset=utf-8'],
  ["../actividades/generadores/division/repartir-en-cajas-con-resto.js", '90d9392b71e1d19dd44c7165f43cba8a687d683789e98e4eefa6dc283ff8a49d', 'text/javascript; charset=utf-8'],
  ["../actividades/generadores/multiplicacion/filas-por-columnas.js", 'bb98fdf7efbfc0646451e6c4b3524aa2b1d6b8ba019c248fbad4bb191cae2c5e', 'text/javascript; charset=utf-8'],
  ["../actividades/generadores/multiplicacion/tablas-comun.js", '1a58670da6438d125e9ed19e50656ba262bcf325f7780833431d383eabb70ac4', 'text/javascript; charset=utf-8'],
  ["../actividades/generadores/multiplicacion/tablas-del-2-5-y-10.js", '0db2ebd7339c241686f68575579f18359f96e838ea1cf10ca4bb1d5e4e5aefca', 'text/javascript; charset=utf-8'],
  ["../actividades/generadores/multiplicacion/tablas-del-3-4-y-6.js", '087ebd5554a80d71d340b2ef68c5ae5053db586b7cb045dd15af964e0ba715f1', 'text/javascript; charset=utf-8'],
  ["../actividades/respuestas/marcar-dibujo.js", 'dd014fc617198faba6d31dcc1b39fb6b28b14a241803a5547163b9fcdcb91bca', 'text/javascript; charset=utf-8'],
  ["../actividades/respuestas/teclear-numero.js", '3542b0139b474d031f5e0f731c1f943f7e94478bee2bb066700128c5ff7540f3', 'text/javascript; charset=utf-8'],
  ["../actividades/visuales/bandejas.js", '3162a087983a843c190eb004f97c21e2e4664db37d8e1d723ac337234291928d', 'text/javascript; charset=utf-8'],
  ["../datos/economia.json", '81c5486d16a3fda49d7c3cda774e8f9004947c6eb003ba2b1f8e5fd9f5d26a1c', 'application/json; charset=utf-8'],
  ["../datos/prototipo.json", '89867790fbd627107c37accb928b5c7882c3fc0a48d628cf6bfb96423d5e93cb', 'application/json; charset=utf-8'],
  ["../datos/textos-calle-1.json", '1fd444d10c225e6b08ca0759859b0c00829928ec7d62313d5328dae44a66c57c', 'application/json; charset=utf-8'],
  ["../nucleo/azar.js", 'cf34e410aca5ecde57a70fa2f16aa8cf9d836600c2b56efc2945cf27a20d4886', 'text/javascript; charset=utf-8'],
  ["../nucleo/registro.js", '70e62865e24b95edbc8a7e838d5e7aa8db873284aabab20d2e2b35bed1a516cf', 'text/javascript; charset=utf-8'],
  ["../nucleo/reloj.js", 'ebfd916746daa6be50c2312867929bb10d18a19fc47cb422d910aed3891e80ed', 'text/javascript; charset=utf-8'],
  ["enunciados.html", 'ad7500adffedb091a7c32a40336c1161ede5295d147fe2041e2d8c027d1d2c8a', 'text/html; charset=utf-8'],
  ["escalones.js", 'dc36231fc776b75c251a458338cf0ca417451a75ab54404620b708f5fe3ef8a6', 'text/javascript; charset=utf-8'],
  ["index.html", '673195560e0b48d597b3ddcdc6497bbf7e087210f720cce30cf1d3fbd29c8279', 'text/html; charset=utf-8'],
  ["medida/enunciados-del-piloto.js", '9bc2eddffc0709e2d84d288c73938d91e9a1ac75ecca598bfc396bdfa6908aa0', 'text/javascript; charset=utf-8'],
  ["medida/enunciados.js", 'deb55c2d4f4b937e89ea2afb9f96c5a3122641f9aab89b061d4aeb46233fca60', 'text/javascript; charset=utf-8'],
  ["medida/medida.css", '06a53b6ab2a5351af4a25f371cc7268e9b55cc08038f59f33303d7cccc7f7481', 'text/css; charset=utf-8'],
  ["medida/monedas-del-piloto.js", '4be0c42af4b2c4f217f82b7ab616f2f42afdc0616734ab16a9610c35236f6931', 'text/javascript; charset=utf-8'],
  ["medida/monedas.js", 'd9291a152493544da4578250ec64870528d02a8a5b65d4ed1d226065abe30a07', 'text/javascript; charset=utf-8'],
  ["medida/operaciones.js", 'bfdd0009f2f1a2fe5c0cfd197287326952543bcd04f95f2d0074f353da34fc34', 'text/javascript; charset=utf-8'],
  ["medida/puertas.js", '9d23213b71641799c03139482cc1de21aae3575640512c7a068636f687ef6d10', 'text/javascript; charset=utf-8'],
  ["medida/sesion.js", '5b86b3166cf34e6af692d39dd1cc23377c3980b450187f1b5477f96bc65d6a15', 'text/javascript; charset=utf-8'],
  ["medida/textos.js", '902721b7df6fa4f977642195d5b570946e5cf916c0d0f86af2d381bff664391c', 'text/javascript; charset=utf-8'],
  ["monedas.html", '6a357f7e66a6508eb773ea9822a1466b1e41e095fede07137ea7c25d41700d41', 'text/html; charset=utf-8'],
  ["puertas.html", 'e354324fb4b72f1fc3de004d25568c1eb61215dc114349d2219a19a32d96da00', 'text/html; charset=utf-8'],
  ["ui/arranque.js", '7da9db5669da77c6cb441f13b310a0e50b8d7781939cbeb1a68499fd02842f37', 'text/javascript; charset=utf-8'],
  ["ui/con-dibujos.js", 'c7c94b2336b49200a3282db062b4e1c42fc2ab79f311075e1c49c8d6f210c12b', 'text/javascript; charset=utf-8'],
  ["ui/copia.js", '0c2333a343d770b3570fc290f82c2543d4fcefd2fdce0410df6eb8340ee87cc6', 'text/javascript; charset=utf-8'],
  ["ui/estilos.css", '040f2200911834f0978007413f9603fb471202874409b89e8213c8d96b8cd5e3', 'text/css; charset=utf-8'],
  ["ui/guardado.js", '1a8fa526a8a9022f169073104481b8957d2488e75fe407e87a9925969a9a7974', 'text/javascript; charset=utf-8'],
  ["ui/laminas.js", '942db062c88da99fcded4c08ad75ac6eca2fb5b542fff6763f05034730bdf523', 'text/javascript; charset=utf-8'],
  ["ui/pantalla-datos.js", 'a8bf4ab626965b4382aacad8528e14346d2f0c8ba9cb2bd4c27dc47719f6044b', 'text/javascript; charset=utf-8'],
  ["ui/pantalla-mapa.js", 'a3c65b7dd60a5b44c9880a3a979c9d7214a091fe051b415ca816f5bca8a3634d', 'text/javascript; charset=utf-8'],
  ["ui/pantalla-portada.js", '20987a2e05a0843ed7cb172609859b4407aba1ef16776bba0f5b7e1a01e22ad5', 'text/javascript; charset=utf-8'],
  ["ui/pantalla-saltar.js", '71047a9eb0602d28645ca1b8221f2bd7798ebbeacfd8496a56c7856b4d22ffb7', 'text/javascript; charset=utf-8'],
  ["ui/pantalla-tarea.js", 'd4c95a30db977ee91ee97b3d716a703d54bb475fd78558ff1e10f08aaf2aaeed', 'text/javascript; charset=utf-8'],
  ["ui/pestana-unica.js", '35b3939149df77f5ea6eb2bc12b369654e849762c416ff736adac44ba7841c55', 'text/javascript; charset=utf-8'],
  ["ui/piezas.js", 'e5f4161b9014460465f8cba7ff1b748d17318cd1967b6468ed0684ad262ac20e', 'text/javascript; charset=utf-8'],
  ["ui/que-hacer.js", '051bf6d7770a84e126ac21361fa1e603d86aa247c8d22a6c65538bf39da91d9c', 'text/javascript; charset=utf-8'],
  ["ui/quieto.js", 'fbcfa935b104cc5d182bffa049bf17a753b7b8ba2cd1fa766e7c428f5343edd5', 'text/javascript; charset=utf-8'],
  ["ui/textos.js", 'e0871f5e8fd12629324c8d55e26010d9ef9374b495f81707a099e420c3b46199', 'text/javascript; charset=utf-8'],
  ["ui/version.js", '34911cd7da64ac9436d415cf61e588470d1e4c9e2c96f5ead77a95f53ffe9b75', 'text/javascript; charset=utf-8'],
  ["../sim/economia.js", '19254dc58748497c501d5dae994007ab9f64c9d4da44ba7a5facdca017bcbac4', 'text/javascript; charset=utf-8'],
  ["../sim/jornada.js", '9461898da277725e5a445cbde665dbde213f4fe712f60fea475b933c6bf6bcfe', 'text/javascript; charset=utf-8'],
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
