#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/walk
export GITHUB_SHA="${GITHUB_SHA:-$(git rev-parse HEAD)}"
node tests/cast-contract.mjs
node --test tests/studio.mjs tests/xr-chat.mjs tests/chat-contract.mjs
node tests/xr-grips.mjs
node campus/controllers.mjs
node tests/clearance.mjs
node tests/picking.mjs
node tests/pour.mjs
node tests/academy-paths.mjs
node tests/racks.mjs
node tests/wisp-state.mjs
npm install --prefix qa/emulator --no-audit --no-fund --no-save miniflare@4.20260730.0 ws@8.18.3
node tests/garden-voice.mjs
node tests/wisp-runtime.mjs
node tests/library-runtime.mjs
python3 -m venv "$RUNNER_TEMP/walk"
source "$RUNNER_TEMP/walk/bin/activate"
pip -q install pillow playwright
python -m playwright install --with-deps chromium
python -u tests/folio.py
python -u tests/guest-browser.py
python -u campus/check.py
python -u tests/meeting_picking.py
python -u tests/contrast.py
python -u tests/island.py
python -u tests/browser.py
GITHUB_SHA="${GITHUB_SHA:-$(git rev-parse HEAD)}" python -u campus/release.py
