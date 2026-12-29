#!/usr/bin/env bash
set -euo pipefail
node --test tests/studio.mjs tests/xr-chat.mjs tests/chat-contract.mjs
node tests/xr-grips.mjs
node tests/clearance.mjs
node tests/picking.mjs
node tests/pour.mjs
python -m playwright install --with-deps chromium
python tests/browser.py
python tests/meeting_picking.py
baseline=bcfbbab6396278275cc74158e3e47280bfa26b33
old="$RUNNER_TEMP/dream-previous"
mkdir -p "$old"
git fetch --quiet --depth=1 origin "$baseline"
git -C "$(git rev-parse --show-toplevel)" archive "$baseline" dream/studio | tar -x -C "$old"
ln -s "$PWD/node_modules" "$old/dream/studio/node_modules"
node "$old/dream/studio/build.mjs"
python tests/studio-browser.py "$old/dream/studio/site"
python tools/release-proof.py
