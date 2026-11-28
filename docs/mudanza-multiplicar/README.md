# Mudanza del juego de multiplicar a su propio repo

**Resumen (estado):** el juego de multiplicar (`apps/multiplicopolis/`) se va de este repo a uno propio. Está **preparado y probado, pero sin rematar**: falta que Pablo cree el repo vacío en GitHub (Claude no puede crear repos). Hasta entonces el juego sigue aquí, para que la dirección que usa el alumnado no se rompa.

## Decisiones (28-11-2026)

- Pablo: sacar de este repo todo lo del juego de multiplicar y darle un repo propio. Este repo queda para el juego nuevo de gestión (ver `apps/`) y los demás juegos.
- Pablo: lo que había de ese juego era un borrador; el juego nuevo **no se basa en él**.
- El repo nuevo lleva el historial del juego (5 commits) y es independiente: el motor de sonido va copiado como `sonido-motor.js`.
- **No cambian** el prefijo `multiplicopolis-` de `localStorage` ni el `app: "multiplicopolis"` del backend. Como GitHub Pages sirve todos los repos de Pablo desde el mismo dominio (`pablojm89.github.io`), el alumnado conserva su progreso al cambiar de dirección.
- Por eso mismo, el juego nuevo **no puede usar** el prefijo `multiplicopolis-`.

## Lo que queda por hacer, en orden

1. **Pablo:** crear un repo vacío en <https://github.com/new> (público, sin README ni licencia). Nombre propuesto: `tablas-de-multiplicar`.
2. **Claude:** `bash docs/mudanza-multiplicar/construir-repo.sh <carpeta>` y subirlo a ese repo (rama `main`).
3. **Pablo:** en el repo nuevo, *Settings → Pages → Deploy from a branch → `main` / raíz*. Comprobar que se juega en `https://pablojm89.github.io/<nombre>/`.
4. **Claude**, en este repo y solo cuando el paso 3 funcione:
   - borrar `apps/multiplicopolis/`;
   - cambiar el `index.html` de la raíz para que redirija a la dirección nueva (así sigue valiendo el enlace antiguo);
   - quitar el juego de `apps/README.md`, de `shared/README.md` (lista de usos) y de `backend/README.md` (el protocolo 1 se va con él: queda en `BACKEND.md` del repo nuevo);
   - borrar esta carpeta (`docs/mudanza-multiplicar/`) y dejar una línea en `docs/README.md`.

## Qué hay en esta carpeta

- `construir-repo.sh`: reconstruye el repo independiente a partir del historial de este (necesita el historial completo: `git fetch --unshallow origin main`).
- `archivos/`: los tres documentos del repo nuevo (`README.md`, `CLAUDE.md`, `BACKEND.md`).

Comprobado el 28-11-2026: el resultado carga en el navegador sin errores ni archivos que falten (música y efectos incluidos).
