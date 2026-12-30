#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/walk
node --test tests/studio.mjs tests/xr-chat.mjs tests/chat-contract.mjs
node tests/xr-grips.mjs
node campus/controllers.mjs
node tests/clearance.mjs
node tests/picking.mjs
node tests/pour.mjs
python3 -m venv "$RUNNER_TEMP/walk"
source "$RUNNER_TEMP/walk/bin/activate"
pip -q install pillow playwright
python -m playwright install --with-deps chromium
python -u tests/meeting_picking.py
python -u campus/check.py
python -u campus/release.py
