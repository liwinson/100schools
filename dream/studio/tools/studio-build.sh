#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/raw build/previews
node tools/export-room.mjs
blender -b -t "$(nproc)" --python-exit-code 1 --python tools/bake-room.py
python tools/pack-light.py
if [[ -f tools/tea-service.py ]]; then
  python tools/paint-porcelain.py
  blender -b -t "$(nproc)" --python-exit-code 1 --python tools/tea-service.py
fi
node build.mjs
if [[ -f tools/verify-studio.sh ]]; then bash tools/verify-studio.sh; fi
