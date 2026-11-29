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

const VERSION = 'p0.6-4d4daf';
const PREFIJO = 'matemopolis-p0-copia-';
const COPIA = PREFIJO + VERSION;
const PORTADA = 'index.html';

// Cada archivo que hace falta para jugar: su ruta desde aquí, su huella y su tipo.
const ARCHIVOS = [
  ["../actividades/generadores/calculo/sumar-y-restar-de-cabeza-hasta-100.js", 'c3154432776724fa53f99989cb1d449184c2cc0e6f6d3f28f76c143cfebc762f', 'text/javascript; charset=utf-8'],
  ["../actividades/generadores/division/repartir-en-cajas-con-resto.js", '5854a5a5ec368cc238d5246c7108ac6f7ed7f1f1656e0987e70c6b3f2484fb0d', 'text/javascript; charset=utf-8'],
  ["../actividades/generadores/multiplicacion/filas-por-columnas.js", '595adb8d73e40f9c2c50e6d5d75dea7dc38e803272ab3948c3a7f208e0f93e21', 'text/javascript; charset=utf-8'],
  ["../actividades/generadores/multiplicacion/tablas-comun.js", '2c91a84438dbb1aea70063379bfe8ac9a3ac9b85e3026eec09b3b4554a5c07a7', 'text/javascript; charset=utf-8'],
  ["../actividades/generadores/multiplicacion/tablas-del-2-5-y-10.js", '0db2ebd7339c241686f68575579f18359f96e838ea1cf10ca4bb1d5e4e5aefca', 'text/javascript; charset=utf-8'],
  ["../actividades/generadores/multiplicacion/tablas-del-3-4-y-6.js", '1ee33759af3c39fa1c60aba7fedd14b0d6aa18ad9dceca1fe1b162baad4a9bf3', 'text/javascript; charset=utf-8'],
  ["../actividades/respuestas/marcar-dibujo.js", '550bfd34eb465d365cb519d7b3e0c57b27ea289e0b9e710c40b07dd42e94dac9', 'text/javascript; charset=utf-8'],
  ["../actividades/respuestas/teclear-numero.js", 'a02b3528f1f8a0eb34a06bfebb63bf2eaf0f4183a7cb3181a5598f844afa5831', 'text/javascript; charset=utf-8'],
  ["../actividades/visuales/bandejas.js", '3162a087983a843c190eb004f97c21e2e4664db37d8e1d723ac337234291928d', 'text/javascript; charset=utf-8'],
  ["../datos/economia.json", '81c5486d16a3fda49d7c3cda774e8f9004947c6eb003ba2b1f8e5fd9f5d26a1c', 'application/json; charset=utf-8'],
  ["../datos/prototipo.json", '9edd6b190aeee5c9d40cf5cebc078cff7e3f0285cad229076a97a509e7d29b02', 'application/json; charset=utf-8'],
  ["../datos/textos-calle-1.json", '1fd444d10c225e6b08ca0759859b0c00829928ec7d62313d5328dae44a66c57c', 'application/json; charset=utf-8'],
  ["../nucleo/azar.js", 'cf34e410aca5ecde57a70fa2f16aa8cf9d836600c2b56efc2945cf27a20d4886', 'text/javascript; charset=utf-8'],
  ["../nucleo/registro.js", '537a1debeaf70535c38f80c5b4ec4413ad873b4e9c3f6cf81cb4efd1bd20e6c9', 'text/javascript; charset=utf-8'],
  ["../nucleo/reloj.js", 'ebfd916746daa6be50c2312867929bb10d18a19fc47cb422d910aed3891e80ed', 'text/javascript; charset=utf-8'],
  ["enunciados.html", 'ad7500adffedb091a7c32a40336c1161ede5295d147fe2041e2d8c027d1d2c8a', 'text/html; charset=utf-8'],
  ["escalones.js", 'dc36231fc776b75c251a458338cf0ca417451a75ab54404620b708f5fe3ef8a6', 'text/javascript; charset=utf-8'],
  ["index.html", '673195560e0b48d597b3ddcdc6497bbf7e087210f720cce30cf1d3fbd29c8279', 'text/html; charset=utf-8'],
  ["medida/enunciados-del-piloto.js", '9bc2eddffc0709e2d84d288c73938d91e9a1ac75ecca598bfc396bdfa6908aa0', 'text/javascript; charset=utf-8'],
  ["medida/enunciados.js", 'c584aee777b13dec83d163d8b3e97fb420ee282abe0c1a06336394e50d49d36f', 'text/javascript; charset=utf-8'],
  ["medida/medida.css", 'd0e7c879d467359d68f1a425930ba02a2ae02767c8ff77f0ac1447d7d1caeb6a', 'text/css; charset=utf-8'],
  ["medida/monedas-del-piloto.js", '4be0c42af4b2c4f217f82b7ab616f2f42afdc0616734ab16a9610c35236f6931', 'text/javascript; charset=utf-8'],
  ["medida/monedas.js", 'e2905b0531f8b10ee4e26496c4aa3657bcf185dd5fe1afc8ddb358665840e7c2', 'text/javascript; charset=utf-8'],
  ["medida/operaciones.js", '3930689d8b00d9da0e98b701ea67a661b3b8e5d393a5c98c8f237e081ac6e985', 'text/javascript; charset=utf-8'],
  ["medida/puertas.js", '9532c8b77ef0bfcbedbb5192299828c5d85fe2897e59fb78e7c70f7a0cb035de', 'text/javascript; charset=utf-8'],
  ["medida/sesion.js", '570214ed4833dd9c6635cb833ff2cd78a74de87bd28f5b77d134a4b91a4a39d1', 'text/javascript; charset=utf-8'],
  ["medida/textos.js", 'e5fa44b150f79a308bf07c9ad07367a2d6546d7f6d51247811da2b8262055557', 'text/javascript; charset=utf-8'],
  ["monedas.html", '6a357f7e66a6508eb773ea9822a1466b1e41e095fede07137ea7c25d41700d41', 'text/html; charset=utf-8'],
  ["puertas.html", 'e354324fb4b72f1fc3de004d25568c1eb61215dc114349d2219a19a32d96da00', 'text/html; charset=utf-8'],
  ["ui/arranque.js", '327c82652582dfba737e47224acca3c92291d7eafaf0d336552640f2f4c64bd9', 'text/javascript; charset=utf-8'],
  ["ui/copia.js", '0c2333a343d770b3570fc290f82c2543d4fcefd2fdce0410df6eb8340ee87cc6', 'text/javascript; charset=utf-8'],
  ["ui/estilos.css", 'a50871c26132ca70bc908e5f2bcad7abd2c1ada6588d8e8b0bc29802afc54565', 'text/css; charset=utf-8'],
  ["ui/guardado.js", 'e916b27939c00ccd34fe4ca7dff4a048bc578e788c02a161d73681c7b5d6c8c6', 'text/javascript; charset=utf-8'],
  ["ui/laminas.js", '4533886b745e574ce125c17ffc0617ada20216458507ed3fd5fd3939b51f67c8', 'text/javascript; charset=utf-8'],
  ["ui/pantalla-datos.js", 'c47fd5dc2435dfe55239ee7ab6fca93d07f47b70174254e983f922d7d7b843a3', 'text/javascript; charset=utf-8'],
  ["ui/pantalla-mapa.js", 'e61ebcb468d6845fe13107a7435a7b639ca9a7ec61a35f135dc833cf8f9a2227', 'text/javascript; charset=utf-8'],
  ["ui/pantalla-portada.js", '87d69f187954d26e45b7ca0b3d0ddd70eb7b1d6dddc1bc9986ee85d1ed04018e', 'text/javascript; charset=utf-8'],
  ["ui/pantalla-tarea.js", 'f855b3cd8ad0c81c35debfdc3c49e4ce402321bfa77adfbaec52e79af9de7c0e', 'text/javascript; charset=utf-8'],
  ["ui/pestana-unica.js", '35b3939149df77f5ea6eb2bc12b369654e849762c416ff736adac44ba7841c55', 'text/javascript; charset=utf-8'],
  ["ui/piezas.js", '841f834bdac674805b0f3a8e6d9e40f15ff832df64f8b7730e1bf371275023a4', 'text/javascript; charset=utf-8'],
  ["ui/textos.js", '81bf1dd9d38922cb659c048ee7d9dce3ed37c658594f68858610c473631b8303', 'text/javascript; charset=utf-8'],
  ["ui/version.js", '2dc4f0c770de707a20f158b0b061eae43d7e427a47d0d3f1feb4f4e075c94bf6', 'text/javascript; charset=utf-8'],
  ["../sim/economia.js", '19254dc58748497c501d5dae994007ab9f64c9d4da44ba7a5facdca017bcbac4', 'text/javascript; charset=utf-8'],
  ["../sim/jornada.js", '1bc157eb5a7561749f2b12755161fbd5e0b8e04ee8480ff82b477b277530d7ed', 'text/javascript; charset=utf-8'],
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
