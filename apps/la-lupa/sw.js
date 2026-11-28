/* Agencia La Lupa se ha mudado a https://pablojm89.github.io/la-lupa/ (28/11/2026).
   Este service worker sustituye al antiguo para que deje de servir el juego guardado:
   borra lo que el antiguo guardó en ESTA dirección (no lo de la nueva, que está en el mismo origen),
   se da de baja y recarga las pestañas abiertas, que así llegan a la redirección. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", ev => {
  ev.waitUntil((async () => {
    const ambito = self.registration.scope;
    for (const nombre of await caches.keys()) {
      if (!nombre.startsWith("la-lupa-")) continue;
      const c = await caches.open(nombre);
      for (const req of await c.keys()) if (req.url.startsWith(ambito)) await c.delete(req);
    }
    await self.registration.unregister();
    for (const cliente of await self.clients.matchAll({ type: "window" })) cliente.navigate(cliente.url);
  })());
});
