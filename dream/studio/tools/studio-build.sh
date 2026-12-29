#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/raw build/previews
# Only re-use an approved bake when its geometric and art sources match.
ref="$(node -p "require('./build-request.json').reuseArt || ''")"
if [[ -n "$ref" && "${GITHUB_ACTIONS:-}" == "true" ]]; then
  [[ "$ref" == "425a381a3b5b6023790094f3bea88fb676e77b25" ]]
  git fetch --quiet --depth=1 origin "$ref"
  git diff --exit-code --quiet "$ref" -- scene.js layout.js surfaces.js studio-light.js studio-service.js tools/{bake-room.py,pack-light.py,export-room.mjs,paint-porcelain.py,tea-service.py}
  for f in site/studio-{light,table,counter,finishes}.webp site/studio-uv.gz site/tea-service.glb build/Tea-Hall-Lighting.blend build/Tea-Service.blend; do
    git show "$ref:dream/studio/$f" > "$f"
  done
  git show "$ref:dream/studio/build/proof.json" | python -c 'import json,sys; print(json.dumps(json.load(sys.stdin)["art"]))' > build/light-report.json
else
node tools/export-room.mjs
blender -b -t "$(nproc)" --python-exit-code 1 --python tools/bake-room.py
python tools/pack-light.py
if [[ -f tools/tea-service.py ]]; then
  python tools/paint-porcelain.py
  blender -b -t "$(nproc)" --python-exit-code 1 --python tools/tea-service.py
fi
fi
node build.mjs
if [[ -f tools/verify-studio.sh ]]; then bash tools/verify-studio.sh; fi
