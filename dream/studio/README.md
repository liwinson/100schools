# Dream Campus · South Walk

[Play the preview](campus/PLAY.md) · [Outdoor movement source](campus/blood/grounds.blood) · [Route checks](campus/routes.mjs) · [Browser checks](campus/check.py)

The web build opens on the campus at https://dream.hundredschools.org/ and keeps the Tea House in the same scene system. Building this branch does not deploy it or change any meeting permissions. To rebuild, start with a clean checkout of `dream/campus-courtyard` on Ubuntu 24.04 with Node 22, Git, clang-19, lld-19 and Python 3 with venv. From `dream/studio`, run

```bash
export RUNNER_TEMP="$(mktemp -d)"
bash campus/build-blood.sh
bash campus/build.sh
bash campus/test.sh
```

The first script checks the Blood compiler archive against the existing hash. The second uses the pinned studio art branch. The last requires Chromium's system dependencies and generates test views in `build/walk`. See [the isolated workflow](../../.github/workflows/dream-campus.yml). The downloaded edition contains the unmodified approved v7 illustration. Use the separate north-up survey to evaluate the actual 3D door positions.

### Coordinate guide

Ground is Y = 0. East is +X and north is −Z. The courtyard centre is the origin, with the net on the east-west line. The Library door stands at (−16, 0), Teaching & Commons at (16, 0), the Tea House at (0, −14) and the patio exit at (4, −26). The test routes use the inside edges of the walks. Clicks and controller rays must stop on the near side of a solid wing. To tune scale, change the scenery, the Blood clearances, the wayfinding plan and the route expectations together. Do not redraw the illustrated map.

## Inherited Long Table studio notes

This branch builds the playable Tea House at dream.hundredschools.org. The Blood world module owns the legal floor and seated state. The WebXR client draws the room and Rapier's WebAssembly module simulates the service. The existing same-origin meeting adapter serves both clients.

## Bake and playtest

Use Node 22, Blender 4, and Python with NumPy, SciPy, Pillow and Playwright. Install the pinned npm dependencies and run `bash tools/studio-build.sh` from this directory. Set `RUNNER_TEMP` to a scratch directory when running the complete comparison locally. The script compares the baked edition with the previous release at the same seated viewpoint. `build/Tea-Hall-Lighting.blend` and `build/Tea-Service.blend` retain the editable room and original brushwork. `build/proof.json` records the baked coverage, browser checks and shipping hashes.

## Controls

On a computer, drag a bowl or pot, scroll to adjust height, hold Shift to tilt, and release. A Quest controller grip picks up the pointed piece or pulls the tea drawer. Grip empty space to rise. A or X opens the meeting at the current seat. The settings panel can restore the service and record frame intervals.

## Headset qualification

At the Long Table, compare each tier while leaning toward the spout, lifting a bowl, opening the meeting and looking toward the lattice. Standard and Fine detail request 90 Hz when supported. The timing download records the negotiated rate, layer dimensions, requested viewport scale and browser callback intervals. Qualifying sustained native refresh requires a physical headset and compositor/GPU timings across a warm session. SwiftShader captures establish imagery and browser behavior.
