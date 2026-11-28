#!/usr/bin/env bash
# Reconstruye el juego de multiplicar como repo independiente, con su historial.
# Uso (desde la raíz de este repo, con el historial completo: git fetch --unshallow origin main):
#   bash docs/mudanza-multiplicar/construir-repo.sh /ruta/destino
# Después: cd /ruta/destino && git remote add origin <url del repo nuevo> && git push -u origin main
set -euo pipefail
SRC="$(git rev-parse --show-toplevel)"
N="${1:?Indica la carpeta de destino}"
AQUI="$SRC/docs/mudanza-multiplicar"
rm -rf "$N" && mkdir -p "$N" && cd "$N" && git init -q -b main

copiar() { # commit del repo original, prefijo donde estaba el juego en ese commit
  local c=$1 pre=$2
  find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
  for f in app.js index.html styles.css sonido.js CLAUDE.md; do
    git -C "$SRC" show "$c:$pre$f" > "$f" 2>/dev/null || rm -f "$f"
  done
  git add -A
  GIT_AUTHOR_NAME="$(git -C "$SRC" log -1 --format=%an "$c")" GIT_AUTHOR_EMAIL="$(git -C "$SRC" log -1 --format=%ae "$c")" \
  GIT_AUTHOR_DATE="$(git -C "$SRC" log -1 --format=%aI "$c")" \
  GIT_COMMITTER_NAME="$(git -C "$SRC" log -1 --format=%cn "$c")" GIT_COMMITTER_EMAIL="$(git -C "$SRC" log -1 --format=%ce "$c")" \
  GIT_COMMITTER_DATE="$(git -C "$SRC" log -1 --format=%cI "$c")" \
  git commit -q -F <(git -C "$SRC" log -1 --format=%B "$c")
}

# Los cinco commits que tocaron el juego (los tres primeros, con los archivos en la raíz).
copiar 9c331b7477f88291685dd1435ecc26a5aa635793 ""
copiar 100252dcad988cbe58a8f5d299d505aacca85d71 ""
copiar 347b4da0aa8c4b18a6d906109c0d5c8860bec298 ""
copiar 436fdee36d91215f38efa4b7f3598a49a9306d2e apps/multiplicopolis/
copiar 1a5661451f7cf3dc73bc88ca73b193b9ef995c34 apps/multiplicopolis/

# Último paso: que funcione sin el resto del repo.
git -C "$SRC" show 1a5661451f7cf3dc73bc88ca73b193b9ef995c34:shared/sonido.js > sonido-motor.js
sed -i '2s#.*#   sonido-motor.js · Motor de sonido (copia de shared/sonido.js del repo «aula de juegos»)#' sonido-motor.js
sed -i 's#<script src="../../shared/sonido.js">#<script src="sonido-motor.js">#' index.html
sed -i 's#Engancha el motor común (shared/sonido.js)#Engancha el motor de sonido (sonido-motor.js)#' sonido.js
mkdir -p .claude && git -C "$SRC" show 1a5661451f7cf3dc73bc88ca73b193b9ef995c34:.claude/serve.js > .claude/serve.js
git -C "$SRC" show 1a5661451f7cf3dc73bc88ca73b193b9ef995c34:.claude/launch.json > .claude/launch.json
touch .nojekyll
cp "$AQUI/archivos/README.md" "$AQUI/archivos/BACKEND.md" "$AQUI/archivos/CLAUDE.md" .
git add -A
git commit -q -m "El juego de multiplicar pasa a su propio repo

Sale de pablojm89/multiplicopolis (apps/multiplicopolis/) con su historial.
El motor de sonido común se copia como sonido-motor.js y el protocolo de la
nube queda en BACKEND.md. No cambian las claves de localStorage ni el
identificador del backend, para que el alumnado conserve su progreso."
git log --oneline
