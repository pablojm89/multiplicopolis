// Matemópolis · maquetas · estados
// Lo único que hace: leer de la dirección qué estado de la maqueta se quiere ver
// (?estado=2) y si se quiere la letra grande (?letra=grande), y apuntarlo en la
// etiqueta <html>. La hoja de estilos hace el resto. Aquí no hay lógica de juego.
//
// Es un guion corriente y no un módulo a propósito: se carga en la cabecera, antes
// de pintar, para que no se vea un estado y luego otro; y así la maqueta también
// funciona abierta desde una carpeta, sin servidor.
(function () {
  'use strict';
  var raiz = document.documentElement;
  var pedido = new URLSearchParams(location.search);
  var estado = pedido.get('estado');
  raiz.dataset.estado = /^[1-4]$/.test(estado || '') ? estado : '1';
  if (pedido.get('letra') === 'grande') raiz.dataset.letra = 'grande';

  document.addEventListener('DOMContentLoaded', function () {
    // Los enlaces entre estados y entre maquetas conservan la letra elegida.
    document.querySelectorAll('a[href]').forEach(function (enlace) {
      var destino = enlace.getAttribute('href');
      if (/^https?:|^#/.test(destino) || enlace.dataset.letra) return;
      if (raiz.dataset.letra !== 'grande') return;
      enlace.setAttribute('href', destino + (destino.includes('?') ? '&' : '?') + 'letra=grande');
    });
    // Los dos botones de la tira que cambian el tamaño de la letra.
    document.querySelectorAll('a[data-letra]').forEach(function (enlace) {
      var nuevo = new URLSearchParams(location.search);
      if (enlace.dataset.letra === 'grande') nuevo.set('letra', 'grande'); else nuevo.delete('letra');
      var cola = nuevo.toString();
      enlace.setAttribute('href', location.pathname.split('/').pop() + (cola ? '?' + cola : ''));
    });
  });
})();
