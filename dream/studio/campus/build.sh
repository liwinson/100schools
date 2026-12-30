#!/usr/bin/env bash
set -euo pipefail
node campus/routes.mjs
npm ci --no-audit --no-fund
ref=ee5542a5524eb5e5e74c1a7a26de01930ca2b86e
git fetch --quiet --depth=1 origin "$ref"
git diff --quiet "$ref" -- studio-light.js studio-service.js surfaces.js
for f in site/studio-{light,table,counter,finishes}.webp site/studio-uv.gz site/tea-service.glb; do
  git show "$ref:dream/studio/$f" > "$f"
done
test "$(git hash-object site/campus-v7.png)" = e48e7349af2969fee7d567d091dedd48689795a3
# Build the painted cast with Blender, without starting a graphical desktop.
# This runs in a clean checkout and intentionally refreshes both detail levels.
blender --background --factory-startup -t 4 --python-exit-code 1 --python tools/cast/build.py
python3 tools/cast/sundial.py
node tests/cast-contract.mjs
node build.mjs
node tools/island.mjs
wc -c site/campus.wasm site/campus-v7.png site/app.js Dream-Campus.html
