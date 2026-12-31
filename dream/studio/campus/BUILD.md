# Building the Mountain School

[Visit Dream](https://dream.hundredschools.org/) · [Player guide](PLAY.md) · [Room comparisons](proof/rooms.jpg) · [Library publishing](../library/README.md) · [Character studio](companions/RESTART.md) · [Current release](published-companions.json)

## Inscriptions

The public plaques, miniature at the Atrium, bus stop and interior tablets use [Chong Xi Small Seal](../CREDITS-Chong-Xi.txt), the School’s seal-script face. English names and ordinary controls remain accessible. The illustrated v7 map is a separate unmodified print. The round 茶 carving behind the Tea House counter remains sculpture.

Use the full authorised web font only as design input. The source copy used here has SHA-256 `a655b0c740f4dca60c0ae354140cca9db728649ef53149e8d36d4d7f2dc11e4b`. With Pillow, WebP and FontTools available, run `python3 tools/seal-signs.py path/to/ChongXiSmallSeal.woff`. Commit the two outputs together. This produces the artwork for entire inscriptions, with an offset for each sign. No font subset is created. Review the print at final size, including the tiny red seals, chalkboards and vertical scrolls. If an inscription has no historical glyph, choose a faithful attested expression. The digital guide keeps the familiar English name. A failed image download falls back to the existing ink face.

## Close-up exterior materials

The public facades share a 356 KB linear-data atlas, [facade-matter.webp](../site/facade-matter.webp). Its four quadrants contain limewash, cedar, fired glaze and mulberry paper. The red channel carries tone and the green and blue channels carry directional relief. The outdoor shader samples them in metres so a small window and a long wall show fibres of the same size. Keep the texture in linear color space and use mipmaps when changing scale.

To regenerate the original atlas, install Pillow and NumPy in a local authoring environment and run `python3 tools/facade-matter.py` from `dream/studio`. To assign an existing finish, use the authoring palette in [facade-finishes.js](facade-finishes.js). [porch-life.js](porch-life.js) contains the location-specific objects that join the existing exterior batches. Keep them clear of the public approaches.

For a visitor-eye comparison, run `python3 tests/exterior-review.py --pin "$GITHUB_SHA" --out build/exterior-review` against the assembled browser build. Pass `--baseline` with an earlier completed survey to pair the Observatory, Commons, Library and Tea House at matching positions, sizes and quality settings.

## First checkout

Use the [integrated branch](https://github.com/liwinson/100schools/tree/dream/campus-companions/dream/studio). For a quick local walk, read the evidence commit in [the release record](published-companions.json), check out that exact revision in a separate directory and serve its complete `dream/studio/site` on loopback. The feature branch is source. The successful evidence checkout also has the matching generated assets and editable Blender file. The original Long Table and South Walk workflows are historical. The current game keeps the Tea House, campus and public archive at one address. Never point a test build at a live member room.

Run on Linux x86-64 with Git, Bash, curl, Node 22 or 24, npm and Python 3 with venv. For a clean build install clang-19, lld-19, Blender with NumPy, and the lighting dependencies below. The [release builder](../../../.github/workflows/dream-companions.yml) pins the Embree version and sets the include and shared-library paths. The plain source tree does not contain the assembled campus. Choose an empty worktree for a rebuild. The scripts generate files in `site/`, `build/` and the current checkout.

```sh
git clone --depth=1 --single-branch --branch dream/campus-companions \
  https://github.com/liwinson/100schools.git dream-source
cd dream-source/dream/studio
export RUNNER_TEMP="$(mktemp -d)"
export GITHUB_SHA="$(git rev-parse HEAD)"
python3 -m venv "$RUNNER_TEMP/author"
source "$RUNNER_TEMP/author/bin/activate"
python -m pip install pillow playwright
python -m playwright install chromium
bash campus/build-blood.sh
bash campus/build.sh
python tools/academy-bake.py library stars
RAYS=40 SUN_SIZE=2560 THREADS=4 python tools/courtyard.py
node build.mjs
node tools/island.mjs
python3 -m http.server 8011 --bind 127.0.0.1 --directory site
```

Visit <http://127.0.0.1:8011/>. The static server has no shared services. The catalogue falls back to the saved public list. For a visit to the Tea House without a roster use the generated `Dream-Campus.html` in your file browser. This detached build embeds the map, music, room lighting and both movement kernels, leaving the microphone, chat and attendance disconnected. The separate `Tea-House.html` is a standalone room regression target. Test live service behaviour with local fixtures below.

`campus/build-blood.sh` downloads Blood 0.0.26, checks the release hash from [checksums.txt](../blood/checksums.txt), then builds and runs native tests for each module. `campus/build.sh` checks the outdoor routes, installs pinned node packages and retrieves six inherited lighting and tea-service files at `ee5542a5524eb5e5e74c1a7a26de01930ca2b86e`. A mismatch in the studio renderer or material source aborts reuse of that bake. The [cast builder](companions/RESTART.md) regenerates the two distances, character index and afternoon shadows. Finish the lighting steps and rebuild the web and offline shells before using the result. For normal client edits after initial setup, run `node build.mjs && node tools/island.mjs`. The first script pins the WebAssembly requests and rewrites versioned CSS and JS links. The second checks the approved v7 map object and cuts the lossless map into its two transport files.

## The book on the long table

For **A cup for the crossing**, start with the [player route](PLAY.md#make-a-cup-with-old-null). The online edition runs inside the existing Dream host. The two detached campus previews omit the networked reader. Use the [standalone Kiln edition](../kiln/README.md) for a self-contained copy.

A normal Dream build uses the checked-in [edition](../kiln/edition.json) and the matching `site/kiln-*.bin` files. You do not need a film, GPU rental or art rebuild. From `dream/studio` with the campus prerequisites installed, use

```sh
node build.mjs && node tools/island.mjs
python3 tests/cup-in-dream.py
python3 tests/folio.py
```

The first test uses an intercepted Tea House directory, checks closed and open service responses, makes a cup on desktop and touch, and returns to the same cushion. The second uses synthetic controller rays. Physically check both hands, text size and the seated view in a headset before describing hardware performance. Keep a real meeting out of tests.

* [Reader](../kiln/in-room.js) opens the public book from the table, conversation, travel list or K. The cover and chapters share only trusted project code. The book cannot admit anyone to the hall. Keep the existing room check in the host.
* [Transport](../kiln/chapters.js) fetches known parts on demand without credentials. The title and four chapters are gzipped HTML. The four separate paint wraps are JPEGs. Check the complete SHA-256 before using any bytes. The HTML runs as trusted same-origin code. Never bind third-party pages, uploaded HTML or private records.
* [Service](../kiln/table-service.js) temporarily hides one original bowl, uses its existing body and grip, and fits the surface of the tea to the new rim. [Controller wheel](../kiln/hand-wheel.js) shares the same validated recipe. Only `dream-cup-v1` persists the 14-character design. Keep this separate from all meeting and guest storage.
* To revise the book, build the four **production** chapters using the [workbench](../kiln/README.md). From `dream/studio`, `python3 kiln/campus.py` emits candidate parts and `kiln/build/kiln-pages.json`. Review their inputs and the candidate manifest. Then run `python3 kiln/campus.py --bind-reviewed`. Inspect the [allowlist](manifest.txt) diff and commit the reviewed edition and its named parts with the sources. Stale parts on disk never belong in the release. Rebuild and run both tests above and the normal campus walk. [Film decisions](../kiln/GPU.md) are a separate process.

### A cup for the crossing

* [Release source](https://github.com/liwinson/100schools/tree/6fe913ed0858b1a33f851f2c6b66dfd733ac00c0/dream/studio) and [reproducible visitor files](https://github.com/liwinson/100schools/tree/d7ad9210fee73a8e9b1c2e7045652231df6321a6/dream/studio). The [public proof](https://github.com/liwinson/100schools/blob/d7ad9210fee73a8e9b1c2e7045652231df6321a6/dream/studio/build/proof.json) records the hash of each of the 215 files and the walkthrough poses.
* The release reuses the [previously approved cast, lighting and sound](https://github.com/liwinson/100schools/tree/ec86ef755dfdcda1111c60a5e4dc8326099ee168/dream/studio). The editable Blender lineup and the earlier illustrated guide remain at that revision. The release adds 68 independently addressed parts weighing 16,184,700 bytes in total. Opening the campus fetches none of them. The minified app grew by 29,999 bytes before compression.
* The room test uses only synthetic availability responses. It opens every chapter, tries a reserved hall, returns to the same seat, grips a cup and tests a saved design. [Open the test](../tests/cup-in-dream.py) before using `DREAM_LIVE_KILN=1 python3 tests/cup-in-dream.py`. This uses a clean profile with the real public assets and intercepts all meeting calls. [Controller tests](../tests/folio.mjs) cover the compact wheel and the proprietor’s conversation. A headset pass is still needed.
* To reproduce this release without a new bake, work in a **fresh checkout** of the release source. Fetch the earlier evidence commit. Keep both pins. From the repository root run the following in a disposable copy only. This replaces the generated site files with the approved art, without pulling in the older web shell. The book parts are already in the new source tree.

```sh
set -eu
art=ec86ef755dfdcda1111c60a5e4dc8326099ee168
git fetch --depth=1 origin "$art"
test "$(git rev-parse HEAD)" = 6fe913ed0858b1a33f851f2c6b66dfd733ac00c0
git archive "$art" dream/studio/site dream/studio/build/cast-register.json \
  dream/studio/campus/companions/wardrobe.js dream/studio/campus/companions/sundial.js \
  | tar -x --exclude=dream/studio/site/index.html
cd dream/studio
npm ci --no-audit --no-fund
node build.mjs
node tools/island.mjs
node tests/cast-contract.mjs
python3 tests/cup-in-dream.py
```

## Making the next room

1. Choose a stable public ID. Give it an English map name and short Chinese inscription in [places](../academy/places.js) and [tablets](../academy/tablets.js). Add a matching zone in [the guest service](../social/guest-room.mjs) and a music entry in [score](../social/score.js). A private surface gets no destination, network request, public identifier or entry latch.
2. Place a return point and approach in [portals](portals.js). The tuple is X, Z, outward quarter turns, door width, return ID. The order of outward directions is south, east, north, west. East is +X and north is −Z. For a subroom, add reciprocal inside doors and the connection in `neighbors`. Keep at most ten destinations per controller page. Verify the entrance by walking, by pointing at the latch, by pointing at the plaque and via the map. Never attach a hidden room to the back of an unrelated public prop.
3. Use the origins in metres and let [height](topography.js) determine the terrain and camera base. The north door of the Tea House lies at (4, −26), with the south entrance at (0, −14). The Library faces east at (−16, 0) and Teaching & Commons faces west at (16, 0). The active lawn is 20.25 m × 24 m. Its 9 m × 18 m court has one third of its area. The illustrated map is independent of world scale. Update the transparent [map targets](../academy/map.js) without painting on the approved bitmap.
4. For an interior start with [joinery](../academy/joinery.js), [the shell and screens](../academy/craft.js) and [furnishings](../academy/objects.js). Model a view from the entrance and another from a real seat. Reserve a clear rise point for every chair. Give significant objects an explicit pick volume and a floor barrier. The jade roundel marks traversable doors. The open book marks a shelf.
5. Add an independent light bake. `drawRoom` in [render.js](../academy/render.js) loads only the room as it is needed. Keep the shape, order and UV placement of the exported geometry in sync with the light atlas. A changed atlas size is detected, a moved table of the same size can still require a fresh bake. Inspect light, shadow, text and reach from both standing and seated eye heights.
6. Bind shelf keys in [monographs](../academy/monographs.js) or short object prompts in [the reading index](../academy/leaves-of-reading.js). Put a shared experiment in [reader.js](../library/reader.js) so the flat reader and controller folio use the same state. Add published material via [the catalogue](../library/README.md). Keep an experiment description distinct from an interactive demonstration.

### Movement and rendering

[The outdoor Blood module](blood/grounds.blood) owns the legal floor, swept movement between centimetre coordinates, stops, seated and standing anchors and the swept rectangular obstacle test for furniture. `campus_abi(0)` is 2. A stop packs unsigned X+6400 and Z+8192 into consecutive 14-bit fields with the turn in the top four bits. Treat −1 as invalid and use unsigned shifts. Turns advance by 30 degrees. The [browser walk](walk.js) holds the current pose, samples terrain and delegates collision to the kernel. [Room movement](../academy/motion.js) derives the obstacles from furniture and grows the bounds by 19 cm. The original [indoor Blood module](../blood/world.blood) separately implements Tea House movement, eye height and seats including 15 and 16 under the pond windows. Keep eligibility for the Tea House with the meeting service. A valid floor coordinate grants no permission.

Shared timber, glaze, paper, plaster and inlay textures combine with precomputed lighting. Model the supports, roof ends and close props in relief. Reuse geometry for repeated trees and benches and check the far view from the patio. [Ridge lighting](sun.js) and [range selection](range.js) limit per-frame work. For the old counter, tea service and surface materials read [the studio workflow](../WORKFLOW.md). A studio bake alone cannot publish the campus.

For lighting edits install Python Pillow, Playwright with Chromium, the Embree 4 development libraries, C++17 and OpenMP. From `dream/studio` with `npm ci` complete, run only the relevant bake steps.

```sh
RAYS=44 THREADS=6 python3 tools/academy-bake.py library
RAYS=44 THREADS=6 SUN_SIZE=2304 python3 tools/courtyard.py
node build.mjs
node tools/island.mjs
```

Omit the room ID to regenerate all room atlases. Rebuild the outdoor bake, shoreline and window views after exterior geometry changes. For a plaque use the [seal-script process](#inscriptions). The older LXGW WenKai subset is a fallback. The [courtyard solver](../tools/courtyard.cpp) uses the exact folded triangles and alpha masks from the leaf renderer. A change to a plant, a rock, a roof or an atlas therefore needs a fresh solve, even at the same vertex count. A stale geometry file from before leaf export must be rebuilt. Use `python tools/setts.py` with Pillow and NumPy for the repeating courtyard stones. The height and colour are baked into one image with the same texture sample as before. Reproduction of the school gallery uses `tools/academy-plates.py` with an approved v837 illustrated archive matching the source hash. Do not put member drawings or unpublished manuscripts in these atlases.

### Music and voice

The 34 independent cues are original recordings for Dream. [The score](../social/score.js) selects, fades and ducks recordings after the first trusted browser input. A saved mute takes precedence on this device. The note toggles music without changing guest, ear or microphone preferences. `soundArea` in [app.js](../app.js) maps terrain and indoor positions to cues. To master your own authorised replacement, supply a local JSON map of cue key to WAV path and run `python3 tools/academy-music.py path/to/takes.json` with FFmpeg. Use 48 kHz stereo 16-bit WAVs. Listen through the joins and test a fast trip back to the same scene. Never commit file paths to private libraries or raw prompt logs.

[The visitor Worker](../dream-chat-worker.mjs) serves static files, public books and two different conversations. The member adapter retains the Tea House API, its access checks, attachments and attendance. `/chat-api/campus` accepts a guest WebSocket. It forwards only the guest handshake to an unexposed [rendezvous Worker](../social/firefly-worker.mjs). No membership credentials go with it. Close a public microphone before entering an actual meeting. Entering a meeting pauses and disconnects the public session. A visitor may get a new guest name when they return.

The guest process assigns temporary names and accepts three colours, a rounded position, listener and microphone choices and a short message. At most 64 visitors participate at a time. [GuestRoom](../social/guest-room.mjs) keeps 120 lines at most, in memory, for up to one hour. The one-hour limit is measured from each line's server timestamp. A restart may erase history earlier. Socket attachments contain avatar state only. Do not log messages, pass them as URL parameters, write them to storage or include them in screenshots or analytics. There is no promise about copies saved by other guests.

[The microphone](../social/hearing.js) starts disabled. The audio worklet produces short blocks, and the server chooses recipients using [the public distance rule](../social/near.mjs). Public indoor speech is room-wide. Outdoors it fades between 1 and 3.75 m. Positions are client reports, so the radius cannot protect confidential speech. Verify mute, refusal of permission, changing rooms, hiding the page, opening Meeting, emptying the draft and resuming. Read aloud uses an available local browser voice. Test without one too.

## Walking the illustrated map

Use the original v7 artwork as a checklist. An entrance on the plan can represent a group of adjoining rooms or a desk within a larger room. Walk each route first, then test the corresponding map destinations. Compare the [grounds](proof/grounds.jpg), [original Tea House and new rooms](proof/rooms.jpg) and [smaller interiors](proof/wings.jpg) at normal eye height.

| Area | Stops to account for | What to check on foot |
|---|---|---|
| Arrival | Bus Stop, Front Gate, Latecomer’s Bench, Atrium, Registrar, Waiting Room, Sorting Office, Signpost | The city pole is distinct. Sit, stand, read the map and use the signpost arms. |
| Central green | Quadrangle, volleyball court, Library, Reading Room, Mapmaker’s Window, mixed garden | Clear paths around the net. Travel from the potting shed to the Library door, then find the pair of cushions under the round window. |
| Water | Tea House, Pond Patio, both patio bypasses, pond | Try both bypasses with a closed hall. In an open fixture use the passage behind the tea wall, seats 15 and 16 and the rear exit. |
| East hall | Teaching & Commons Hall, shared foyer, commons, kitchen, board games, two classrooms, Lecture Hall, Gallery | Check both directions at every internal door. Find the boards and kitchen in the dining space. |
| East yard | Measuring Yard, Science Laboratory, chemistry, computing and mathematics | Use the stations, change a value and open a public experiment. |
| West bank | Two Star Bridge, Scriptorium, Mending Window, Archives, industrial fridge, Broom Closet, Sealed Reading Room, Root Cellar | Check the folded stars, drawers, fridge and broom scrolls. Visit the Printing and Translation rooms. Keep both private thresholds closed. |
| Hills | Fog Hut, Field Pavilion, Other Bank, Hillside Pavilion, Moon Gate, Observatory, Moon Terrace | Walk down from the Observatory and across to the Scriptorium. Climb to the Fog Hut. The far painted horizon stays distant while the near ridges move against it. |
| Village | Philosophers’ Commune, residences, caretaker’s home and workshop | Enter the public gathering space. The private buildings are exterior landmarks only. |

These rows cover the 51 entries on the original plan. A bench, a game board and the two ends of a path need different checks from a separate walkable room. A public door should also carry the pictorial jade seal and arrow. Keep English names available on the visitor's map.

## Before inviting visitors

From the built studio directory run the following checks on Linux. Use an isolated runner. The suite installs Chromium, its OS dependencies and a local Workers emulator under the test directories. It does not deploy.

```sh
export RUNNER_TEMP="${RUNNER_TEMP:-$(mktemp -d)}"
export GITHUB_SHA="$(git rev-parse HEAD)"
bash campus/test.sh
node tests/wisp-runtime.mjs --hour
```

The hour run is a separate wall-clock test. The fast suite also exercises the last visible millisecond and the boundary with a controlled clock. Test with two synthetic visitors, leave the panel open, then connect a fresh visitor. A line must disappear from both. Keep the clock on the server. Test adversarial guest names, markup and signalling data, a refused mic, a cut-off mid-sentence, mute and an automatic return from a private room. Use fixtures for member cases. When using an existing compatible Chromium build set both `DREAM_CHROME` and `CHROMIUM_EXECUTABLE` to its absolute path before running the Python checks.

Compare the same camera inside the Tea House before and after edits. Also inspect a close-up of the new room, the skyline, the English map, a narrow touchscreen, synthetic XR select events and the guest reader in plain and original modes. Keep private messages and guest identifiers out of captures. The [current release evidence](https://github.com/liwinson/100schools/blob/ec86ef755dfdcda1111c60a5e4dc8326099ee168/dream/studio/build/proof.json) records public files, software-rendered checks and drawing counts. It leaves physical device readings empty. Keep the [earlier campus proof](proof/release.json) for historical comparisons.

On Quest 3, use the same version and quality tier for a cold then a warm visit. Take a lap from the Gate to the Moon Gate at normal speed, look back over the water, then spend several minutes in the busiest interior with the panel open. Record actual refresh rate, frame-time percentiles, drops, temperature or throttling if available, comfort and headset/browser versions. A 90 Hz target permits about 11.1 ms per frame. Verify both eyes, ray distance, snap turn, standing and seated transitions, consent and speaker echo with two people. A software browser run cannot establish any of these hardware measurements.

## Publishing and recovery

Keep the existing origin. Before any live change, record the serving version, current bindings and the separately deployed guest Worker. Keep an authorised maintainer’s release credentials outside this repository. First use a test namespace with synthetic visitors and a fixture Tea House. The legacy courtyard workflow targets an older branch and cannot publish the complete app by itself.

1. Build and test one clean commit. [The packager](release.py) stages only [approved public files](manifest.txt), verifies the digests against Chromium and writes `build/proof.json`. Check all paths and MIME types. The public assets contain neither server modules nor room transcripts. The SHA-256 values refer to the decoded file bytes.
2. The guest service is `hundredschools-dream-lanterns`. Its [entry point](../social/firefly-worker.mjs) exports `FireflyGarden`. Retain the existing namespace and migration tag, with no public route. Never recreate this class or add message persistence during an asset update. Run the two-client tests against an isolated instance first.
3. The visitor Worker is `hundredschools-dream`. Package [its entry point](../dream-chat-worker.mjs), [catalogue](../library/catalog.mjs), [public reading list](../academy/leaves-of-reading.js) and its [album table](../academy/album.js). The matching emulator needs all four modules. Keep the ASSETS binding and the WISPS binding to the external class. Serve `/chat-api/*` and `/library-api/*` through the Worker first, with normal static assets elsewhere, automatic trailing slashes and no HTML fallback for unknown resources. Preserve the existing compatibility date and domain. Compare a new immutable version with the active one before shifting traffic.
4. With publishing approval, deploy that version to the same Dream address. Recheck the public shell, each asset, the illustrated map, shelves, doors and public roster. Check the live reader from a clean browser. Never use a member’s meeting as a test fixture or put synthetic messages in a public conversation.

```sh
source "$RUNNER_TEMP/walk/bin/activate"
python tests/live-assets.py build/proof.json site/index.html
python tests/live-shelves.py --all
python tests/live-walk.py
python campus/live.py
```

The file comparison permits only the documented analytics insertion in the HTML shell. The other assets must match their decoded hashes. Two-client live connection checks create visible visitors, so reserve them for an approved window. Use the local emulator for message expiry and voice tests.

After validation, save the source, immutable release and predecessor in [the current record](published-companions.json) alongside the proof. If an update breaks a door, disconnects the reader or changes access, switch traffic back to the last compatible verified version and rerun the read-only checks. Restore the guest service separately only if it changed and the protocol requires it. A recovered version must still keep live meetings private. Never revert a database or reconstruct expired chat to roll back the interface.
