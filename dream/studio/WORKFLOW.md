# Building Dream · the virtual Tea House

> **Ask Winson first, even for a preview.** Show the video list, purpose, lengths, route and estimated cost. Wait for explicit approval before rendering, uploading jobs or starting a GPU session. Over 10 seconds always requires GPU. Offer one Higgsfield batch or a Colab package Winson can give Gemini. [Decision and batch workflow](kiln/GPU.md).

> **For the current campus, start with [Mountain School](README.md).** The [campus build and release guide](campus/BUILD.md) covers the two Blood modules, shared Library, public voice and the current Worker bindings. This page documents the original Long Table studio pipeline, including its original branch and historical deployment example. Use the studio instructions for Tea House art and interactions. Use the campus instructions to package or publish the integrated game.

[Enter the room](https://dream.hundredschools.org/) · [Studio source](./) · [Approved views and Blender files](https://github.com/liwinson/100schools/tree/425a381a3b5b6023790094f3bea88fb676e77b25/dream/studio/build) · [Ordinary Tea House](https://tea.hundredschools.org/?plain=1)

Dream is the browser and Quest 3 entrance to 百家茶館. A visitor can take a cushion, handle a porcelain bowl and join the same conversation as someone using the text site. **The Long Table release is the approved visual baseline.** Start with a small addition that makes the room more useful or more inviting. Judge it from the place a visitor will actually sit.

![The approved Tea House seen from the patio, with a long low table, lanterns and the tea cabinet](https://raw.githubusercontent.com/liwinson/100schools/425a381a3b5b6023790094f3bea88fb676e77b25/dream/studio/build/previews/studio-entrance.png)

**First visit** · [Run the room](#run-the-room) → [Add a steamer](#add-a-steamer) → [Choose what to rebuild](#choose-what-to-rebuild) → [Test your change](#test-your-change)

**Building a new feature** · [Room and seats](#room-and-seats) · [Lighting](#lighting) · [Tea service](#tea-service) · [Interaction](#interaction) · [Meetings](#meetings) · [Full build](#full-build) · [Quest 3](#quest-3) · [Publishing](#publishing) · [Troubleshooting](#troubleshooting) · [Handoff](#handoff)

## Run the room

You need Git, Node.js 22 with npm, Python 3 and a WebGL 2 browser. These commands use Bash. The first exercise uses the finished art, so you can begin on a laptop without installing Blender, the Blood compiler or a headset.

### Find the right checkout

| Where | What you will find |
| --- | --- |
| [`main`](https://github.com/liwinson/100schools) | Repository index, archives and the ordinary Tea House service in `tea-house/` |
| [`dream/long-table-studio`](https://github.com/liwinson/100schools/tree/dream/long-table-studio/dream/studio) | The working client, art generators, tests and this guide in `dream/studio/` |
| [Approved build](https://github.com/liwinson/100schools/tree/425a381a3b5b6023790094f3bea88fb676e77b25/dream/studio) | Generated `site/`, editable projects, previews and a manifest with a SHA-256 digest for each shipping file |

For **a new contribution**, branch from the current studio tip. For **this exact lesson**, the checkout below uses the source checkpoint immediately after the approved build, with the resolved dependency lock and public verification scripts. Use a fresh directory. The sparse checkout avoids downloading the historical school archives.

```bash
git clone --filter=blob:none --sparse --single-branch --branch dream/long-table-studio \
  https://github.com/liwinson/100schools.git dream-work
cd dream-work
git sparse-checkout set dream/studio .github/workflows
git switch -c learn/tea-service 17fd2e45dc6b04cafe1e9d99c468227467b9bca3
cd dream/studio
npm ci --no-audit --no-fund
```

For current development replace the `git switch` line with `git switch -c dream/my-change`. This guide was written after the lesson checkpoint. Keep it open on GitHub when you switch. Commands below assume the working directory is **`dream/studio/`** unless indicated.

### Restore the six generated art files

A fresh source checkout contains the Blood module and the original paintings. The large generated assets live in the build branch. Use the following six files together for the lesson. A newer studio checkout with changed geometry needs its matching build or a [full bake](#full-build).

```bash
git fetch --depth=1 origin refs/heads/dream/artifacts-d0dbd4bf6f35
art=425a381a3b5b6023790094f3bea88fb676e77b25
git restore --source="$art" --worktree -- \
  site/studio-light.webp site/studio-uv.gz \
  site/studio-table.webp site/studio-counter.webp \
  site/studio-finishes.webp site/tea-service.glb
node build.mjs
python3 -m http.server 8080 --bind 127.0.0.1 --directory site
```

Open `http://127.0.0.1:8080/` in a browser on the same computer. Leave the server running. Use a second terminal in the same studio directory for edits and builds. Run `node build.mjs` after changes and refresh the page. Stop the server with Ctrl+C.

**First success.** Select **Long Table**, which seats you at cushion 3. Look for the heron on the ewer, a thin rim on the saucer, a bamboo steamer on the right and shadow under the bowl. Drag the ewer, scroll to lift it, hold Shift while dragging to tilt, then release. Use **Controls → Reset tableware**. Press **C** with the view focused, or click **Meeting**, then close the window. Your seat should stay put. A local static server can show the panel. The live service requires the Dream Worker. Use fixtures for chat tests.

In the browser console, this check distinguishes the fully loaded studio from a working fallback.

```js
const { ready, studio, artReady, bakedReceivers, pose } = document.body.dataset
console.table({ ready, studio, artReady, bakedReceivers, seat: JSON.parse(pose).seat })
```

Expect `yes`, `ready`, `yes`, `19` and `3` at this checkpoint. A receiver is one mesh that reads the baked lighting. The count can change with intentional room edits.

## Add a steamer

**Goal.** Give the guests on the right another plate of lotus buns. Reuse the existing model. This is a local exercise and the published room has two steamers.

1. Take a screenshot from **cushion 5** using the seat selector. In [studio-service.js](studio-service.js) find `const treats=` inside `createStudioService`.
2. Immediately after that declaration, before the loop that creates instances, add this line.

   ```js
   treats.push(fixed(new T.Vector3(1.79, .450, tableZ + .04), 1.16));
   ```

3. Run `node build.mjs`, reload, then select **cushion 5** again. A new basket should appear to the right of centre on the indigo runner. Look from the opposite row as well. The model should stay on the table when you lift a nearby bowl.
4. Remove the added line and rebuild to undo the lesson. For a real change, inspect `git diff -- studio-service.js` and stage only the intended source edit.

**Why this works.** The room uses metres. The new centre is at `(1.79, 0.450, 1.58)`. The existing basket at the opposite end supplies the height. Yaw is in radians. The steamer has a radius of about 10 cm, and the runner extends 17.6 cm to either side of its centre line. Moving 4 cm off centre leaves room for the rim. The camera at cushion 5 is at `(1.38, 0.99, 2.64)`. From there the new dish is about 1.2 m away.

The GLB is a binary glTF model. Each material of its `TeaOfferings` group becomes a Three.js instanced mesh. The loop allocates space for exactly `items.length` copies. Adding the placement first lets the copies share geometry, materials and a draw call per part. The dish is fixed scenery. This path gives it a visible mesh and a picking surface. A grabbable object, a solid surface for physics and a walking obstacle each require separate decisions.

## Choose what to rebuild

| Change | Edit first | Shortest useful loop |
| --- | --- | --- |
| Move or add a copy of a finished tea prop | [studio-service.js](studio-service.js) | Restore compatible art once, then `node build.mjs` |
| Change the controls, panel or labels | [app.js](app.js), [xr.js](xr.js), [site/index.html](site/index.html), [site/room.css](site/room.css) | Rebundle and test the affected desktop, touch or XR controls |
| Change the shape, surface painting or materials of the service | [tools/paint-porcelain.py](tools/paint-porcelain.py), [tools/tea-service.py](tools/tea-service.py) | [Re-export the service](#tea-service) and rebundle |
| Move a beam, lamp, cabinet, table or cushion | [scene.js](scene.js), [layout.js](layout.js), [rain-pavilion.js](rain-pavilion.js) | Check scale and clearance, update affected collisions and seats, then rebake |
| Change where people can stand, sit or turn | [blood/world.blood](blood/world.blood) | Rebuild Blood, run parity and clearance checks, then rebundle |
| Change a physical response | [tea-dynamics.js](tea-dynamics.js) | Rebundle, run the drop and grip checks, try the object at arm’s length |
| Change meeting behavior | [chat-model.js](chat-model.js), [chat-desktop.js](chat-desktop.js), [immersive-chat.js](immersive-chat.js) | Run the same scenario in both views with fixture data |

A practical order for a new area is to place plain boxes at real scale, walk and sit in the space, test the sightlines, finish one nearby object, then light the room around it. This makes a blocked aisle cheap to fix. Take comparison shots from the same eye height before changing art or exposure.

### How to turn a reference into a playable scene

For the Tea House, we used the patio to judge the silhouette, cushion 3 to judge the composition and a lifted bowl to judge the surface. Keep those three distances in mind when selecting what to model.

| What the guest sees | How to make it | What to look for |
| --- | --- | --- |
| A lake beyond the windows | A continuous painted horizon and simplified shore geometry | Turn your head along the lattice. The shore should stay outside the room. |
| The heron and lotus on the cabinet | One front-facing, two-panel painting split across the screens | Check both halves from the entrance. Keep the subject clear of the seam and leave real lighting to the room. |
| A spout and fine painted rim | A hollow curved mesh, rolled lip, underglaze colour and moving reflection | Lift and tilt. The silhouette should hold from underneath and the reflection should shift across the painting. |

Use art references to choose palette, proportions and wear. Decide which details need depth by moving your head sideways. Two eyes can see around a handle. The river painted on the pot belongs on its surface. Add useful details in small groups, then compare the same seat before adding more. This is how the serving area gained a bamboo tray, a woven runner and a working drawer without filling the room with separate meshes for every brushstroke.

## Room and seats

Trace one click through the code before designing a room. [app.js](app.js) loads `site/world.wasm`, checks ABI 1 (the interface between the host and Blood), builds a Three.js scene, adds the lighting and service, then indexes pickable meshes. [xr.js](xr.js) supplies headset poses and controller input. Both hosts send actions to the same world.

| Layer | Question it answers | Units and ownership |
| --- | --- | --- |
| [layout.js](layout.js) and [scene.js](scene.js) | Where does the visitor see the table? | Metres. +X right, +Y up, +Z toward the patio. Long Table centre Z is 1.54. |
| [blood/world.blood](blood/world.blood) | Can the visitor stand, jump, sit or rise there? | Integer centimetres in X and Z. One turn is 30° left. The state is a packed integer. Use `snapshot()` to read it. |
| [tea-dynamics.js](tea-dynamics.js) | Where does a dropped object land? | Rapier uses metres, seconds and a separate set of simplified collision shapes. |
| [picking.js](picking.js) and the two input hosts | What did a ray reach first? | A visible hit may block the ray even when it has no action. The nearest surface matters. |

For example, the centre of the Long Table is `(0,154)` in `room_floor`. Its result is 0 because a person cannot stand inside the table. Sitting uses `room_next(state,3,seatNumber,0)`. Blood places seat 3 at X = −46 cm and Z = 264 cm. `room_eye` returns 99 cm. An obstructed walk preserves the pose. Invalid inputs can return −1. Preserve this distinction in both hosts.

**To change a footprint**, start with single-colour boxes. Keep the entrance, both aisles, room behind the counter, grab reach and sightline to the tea wall clear. Then work through these steps.

1. Update the shared layout and visual shapes. Check the small floor plan in `drawPlan` for dimensions that are drawn directly.
2. Update standing clearance, seat coordinates and rise destinations together. A cushion’s centre and the point where a guest stands up serve different purposes. Seats 1–6 face the cabinet, 7–12 face the patio, 13–14 are reading mats.
3. Update physical supports for objects. A box collider takes **half** extents. The 5.48 m table has a 2.74 m half-width. Check the usable top, including mats, trays or saucers. The shadow receiver in `studio-light.js` is a separate surface.
4. Verify points on both sides of each boundary, sit and rise at the nearest seats and check the route back. Update tests only for intentional changes in the layout. Re-export lighting for changed static geometry.

For a Blood change, the supported bootstrap in this checkout targets **Debian 13 x86-64 with libLLVM-19 installed**, plus curl, tar, dpkg, Node and Python. It verifies downloads against [checksums](blood/checksums.txt) and extracts tools under `blood/.build`. Use a separate compatible build machine if needed. The studio Actions job uses the committed WASM.

```bash
sh blood/bootstrap-debian.sh
sh blood/build.sh
python3 tests/parity.py
node tests/clearance.mjs
node build.mjs
```

The build checks Blood 0.0.26 and runs its native tests. Parity compares native and WebAssembly calls to all four exports. If using an existing toolchain with the same directory layout, set `TEA_TOOLS` to the same absolute tool directory for build and parity. Review the Blood source and regenerated `site/world.wasm` together. Navigation and physics are separate WASM modules.

## Lighting

The visual trick is to spend time on the workshop machine calculating where light bounces, then have the headset look up that light as each eye moves. A bowl still needs a moving highlight and a shadow that leaves its old position when someone lifts it. Put those effects in the runtime.

1. **Use the same room for baking and play.** [tools/export-room.mjs](tools/export-room.mjs) calls `buildRoom(THREE, room, {movableService:true})` just as the browser does. It writes world positions, triangle indices, pigments, finish IDs and a mesh list into `build/raw/`. Keep seeded variation deterministic. This exporter walks direct child meshes, skips transparent meshes and selected exterior layers, and marks meshes with `craft`, `sheen` or a floor tag as receivers. Check new nested objects explicitly.
2. **Give every baked surface an address.** [tools/bake-room.py](tools/bake-room.py) converts Three coordinates `(x,y,z)` to Blender `(x,−z,y)`, groups geometry by name for editing and unwraps the triangles into a shared 2D texture. UVs are coordinates in that texture. The program checks the triangle corner order and writes the per-corner coordinates into `studio-uv.gz`. A single vertex can have different addresses on two sides of a seam.
3. **Light the space.** Use cool window fill, warm paper lanterns and a grazing key that reveals the grain. Cycles bakes direct and indirect diffuse illumination without surface colour. The approved bake used 64 samples, a 2,048 × 2,048 map, five maximum bounces and four diffuse bounces. The two 768 × 384 panoramic captures used 24 samples each, at the table and counter. The reference export included 26 meshes, 115,310 triangles and 19 receivers.
4. **Pack and decode together.** [tools/pack-light.py](tools/pack-light.py) compresses brightness logarithmically into WebP, with limits 6 for diffuse light and 8 for reflections. [studio-light.js](studio-light.js) decodes the matching ranges, joins vertices where the UVs agree, projects reflections against the room bounds and prefilters a table environment for glossy materials. Preserve linear data for these maps. Check which way the texture is flipped before adjusting a light.
5. **Finish the surface.** [surfaces.js](surfaces.js) and [teaware.js](teaware.js) supply material shaders. The finish atlas stores two tangent-normal components and roughness. The top quadrants are stone and wood, the lower ones glaze and brass. [ASSET-NOTES.md](ASSET-NOTES.md) describes the original paintings. Use the same physical grain scale on neighbouring boards and check the edges from a low angle.

A **changed mesh order, triangle order, placement or light** warrants a new bake. The runtime detects missing names and different counts. Equal counts can still hide a moved beam or a swapped triangle. A ghost shadow after lifting a cup means a movable part may have entered the static export. The moving shadow falls on a dedicated plane above the Long Table. Move or resize that plane in `studio-light.js` if you change the table. Recheck shader injection when upgrading Three.js because the hooks match shader source text.

## Tea service

For an isolated build, see [Kiln](kiln/README.md). Make a [small GLB from a recipe](kiln/GUIDE.md), compare [four editions of a teapot](kiln/RESULTS.md) and [check the old sockets](kiln/CHECKS.md#rehearse-a-room-change) before proposing a room change.

Open [Tea-Service.blend](https://github.com/liwinson/100schools/blob/425a381a3b5b6023790094f3bea88fb676e77b25/dream/studio/build/Tea-Service.blend) to study how the parts fit. Use [Tea-Hall-Lighting.blend](https://github.com/liwinson/100schools/blob/425a381a3b5b6023790094f3bea88fb676e77b25/dream/studio/build/Tea-Hall-Lighting.blend) for lighting and room scale. Download the raw files from GitHub to open in Blender. Save experiments under a new name. **The Python scripts regenerate both projects.** Carry an approved edit back into the generator, or explicitly add an authored source input and its export step. A manual change left only under `build/` disappears on the next bake.

**Build a new object in this order.**

1. Sketch the silhouette from a seated view. Use real dimensions. Establish the origin at the support point so that placing the model on a saucer is simple. The bowl lip needs to read when seen from above and edge-on.
2. In [tools/tea-service.py](tools/tea-service.py), use a radius–height profile and `lathe` for a bowl, a varying-radius `tube` for a handle, or `surface` for custom rings. Model a thin lip, a hollow interior and a foot. Check the underside and face winding. A dark bore with a rolled edge makes the spout believable up close.
3. In [tools/paint-porcelain.py](tools/paint-porcelain.py), place a legible motif on the cylindrical wrap. The release uses river washes, reeds and herons. Keep the shoulder light enough to show the brushwork. Inspect the seam, glaze and brass under both amber and cool light.
4. Give the group a unique root name. The current names are `RiverEwer`, `RiverBowl`, `RiverSaucer` and `TeaOfferings`. Add a new root to the export preparation and the matching placement loop in [studio-service.js](studio-service.js). The runtime removes the root’s modelling offset, preserves local child transforms, and instances the parts. Verify scale and pivot by turning the object in place.
5. With a compatible room bake already present and the [art tools installed](#full-build), rebuild only this family.

```bash
mkdir -p build
python tools/paint-porcelain.py
blender -b --python-exit-code 1 --python tools/tea-service.py
node build.mjs
```

Inspect `site/tea-service.glb`, `site/studio-finishes.webp` and the new editable project. If you introduce a separate asset, wire it into the client, the offline embedding list in [build.mjs](build.mjs) and the MIME map in [tools/release-proof.py](tools/release-proof.py). Preserve attribution and licences. Use original or authorised public artwork.

## Interaction

Follow a cup from the table to the hand and back. [tools/pack-physics.mjs](tools/pack-physics.mjs) bundles Rapier 0.17.3 for the browser. [tea-dynamics.js](tea-dynamics.js) uses gravity of 9.81 m/s² and a fixed 1/90 s step. Each cup uses a base and ten angled walls so a second cup can nest. A sealed cylinder would fill the opening.

- **Pick.** Trace from the mouse or target ray to the nearest eligible mesh. The instance ID selects the article. Make the input hosts agree on tags, obstruction and modal priority. A new `kind` needs its own collider logic because the current non-pot branch builds a bowl.
- **Hold.** Preserve the hand-to-object offset and orientation, allow one owner and switch the body to position-based kinematic motion. Update the physics target from the tracked grip. In VR an accepted pickup consumes the squeeze so releasing the object cannot also stand the visitor up.
- **Release.** Restore dynamics and use fresh, bounded velocities. On tracking loss, blur, opening the meeting or changing pose, release safely. Include reset and recovery for lost objects. Refresh instance matrices, bounds and moving shadows as needed. On desktop, return whether the frame changed so `app.js` knows when to redraw.
- **Measure the resting height.** A thin saucer collider once let the bowl settle on the mat. The fix deepened the support while keeping its top at 0.458 m. The [drop test](tests/studio.mjs) also checks that two nested bowls have a vertical separation between 15 and 47 mm. Include a release over the edge and a reset.

The drawer uses constrained sliding. The tilted spout draws a stream. [tea-pour.js](tea-pour.js) handles the scripted counter pour separately. Prop poses are local to a visitor. The shared meeting carries conversation and attendance.

## Meetings

**On Quest** press **A** or **X** and choose the table. Tap the message field for [Meta’s system keyboard](https://developers.meta.com/vr/documentation/web/webxr-keyboard/) on supported browsers. Use the keyboard microphone if available, dismiss it, check the draft and press **Send**. **ABC keys** keeps the controller keyboard available. [meeting-input.js](meeting-input.js) focuses a temporary HTML input during the trigger gesture, with a separate draft prefix so a second dictation preserves the first. Dismissing the keyboard never sends a message. Check with real hardware, especially typing, language packs, permissions, focus and dismissing the keyboard twice.

**Voice note** asks for microphone access and records locally for up to two minutes. Stop to listen, discard or send. It sends a separate 16 kHz mono PCM WAV, leaving typed text alone. The adapter checks the header and size, then sends a multipart message with the same retry key. Leaving the table or closing the panel releases the mic and discards an unsent clip. Exercise permission refusal and close during capture with fixtures. The simulated browser mic tests the conversion and explicit send path.

**Files** lists meeting attachments, newest first. Selecting an image, plain text or Markdown file puts it on your wall and returns you to chat. Audio plays on request. **Move aside** shifts the terminal, **Center chat** brings it back and **Files → Close-up** works from seats facing away. Aim at the two wall arrows to turn pages, then move between files. The desktop dialog offers **View wall** and **Close-up**. In [projection.js](projection.js) keep the animated cloth outside the static bake. The visible chat wins ties and overlaps with the wall. The wall uses one canvas and releases old images on close or room change. It follows an existing presentation or the latest preview until the reader chooses a file. Local browsing never changes the shared presentation. Text previews use the first 64 KiB, wrap without executing markup, and never load remote embeds. The adapter recognizes the service’s download headers for `.md` and `.txt`. Check that private file names, audio and pixels disappear when access changes.

One [chat model](chat-model.js) supplies the desktop dialog and immersive panel. Keep the panel stationary while the guest reads. When it is open, its controls take priority over movement, selection and grabbing. A or X toggles it. B or Y closes it first, then can exit VR. Closing the panel and leaving a meeting are distinct actions.

The [Dream Worker](dream-chat-worker.mjs) handles same-origin JSON requests and explicitly confirmed WAV voice notes via POST under `/chat-api/`, maps allowed operations to the existing Tea House API, and serves the client through `ASSETS`. Test member sign-in, sending, attendance, retries and draft retention with [synthetic responses](tests/meeting_picking.py). Keep passcodes, real transcripts, meeting files and private screenshots out of commits, logs and fixtures. Coordinate API changes with the Tea House steward. Keep the ordinary HTML route accessible even when graphics are unavailable.

## Full build

Use the full path for a new room, a lighting change or a release candidate. Start in the studio directory with the source checkout and dependencies from [Run the room](#run-the-room). You can skip restoring the six files if you are generating them here. Remove any tutorial edits you do not intend to ship.

### Install the art tools

The verified runner used Ubuntu 24.04, Node 22 and Blender 4.0.2 with Cycles and the glTF exporter. Use a Linux environment with `nproc`, a working Git remote called `origin` and access to the pinned historical commit. The full verification script installs Chromium and its system dependencies, which may need administrative access on Linux. On a machine without that access, use a prepared build environment or the studio workflow.

```bash
# On Ubuntu, if the tools are missing
sudo apt-get update
sudo apt-get install -y blender python3-venv
blender --version
node --version

# In dream/studio, with Node 22 active
python3 -m venv .venv
source .venv/bin/activate
python -m pip install pillow numpy scipy playwright
npm ci --no-audit --no-fund
```

Blender runs the scripts that use `bpy` with its bundled Python. The virtual environment runs image processing and tests. The JavaScript lockfile pins the client dependencies. Record the Blender and Python package versions when comparing machines because the art tools can change the bytes of a bake.

### Run the complete pipeline

```bash
export RUNNER_TEMP="$(mktemp -d)"
bash tools/studio-build.sh
```

Set a fresh temporary directory **each run**. The comparison builds a historical checkout under `$RUNNER_TEMP/dream-previous` and links its dependencies. Use a location outside the source tree.

Read [studio-build.sh](tools/studio-build.sh) and [verify-studio.sh](tools/verify-studio.sh) in order. When a step fails, replay that stage first. Here is the manual art sequence for iterating before the full check.

```bash
mkdir -p build/raw build/previews
node tools/export-room.mjs
blender -b --python-exit-code 1 --python tools/bake-room.py
python tools/pack-light.py
python tools/paint-porcelain.py
blender -b --python-exit-code 1 --python tools/tea-service.py
node build.mjs
```

| Output | How to use it |
| --- | --- |
| `build/raw/rooms.json` and `build/light-report.json` | Inspect mesh names, receiver coverage, triangle count, samples and lighting ranges. |
| `build/Tea-Hall-Lighting.blend` and `build/Tea-Service.blend` | Inspect the editable scenes before export. |
| `site/` | Serve this directory. It contains both source inputs and generated files. The bundler also updates version strings in `site/index.html`. |
| `Tea-House.html` | Open locally for a self-contained room and seating preview. Live meetings require the hosted site. |
| `build/previews/` and `build/proof.json` | After verification, inspect the images, browser checks, MIME types, byte counts and file hashes. CI supplies the source commit through `GITHUB_SHA`. Record the Git SHA separately on a local run. |
| `build/transport/` | Compressed chunks for moving already verified files to a release tool. The browser requests the original paths in `site/`. |

## Test your change

Run these from the studio after bundling. For the Python checks, use the activated virtual environment. The full build already runs these checks.

```bash
node --test tests/chat-contract.mjs tests/xr-chat.mjs tests/studio.mjs
node tests/xr-grips.mjs
node tests/clearance.mjs
node tests/picking.mjs
node tests/pour.mjs
python -m playwright install chromium
python tests/browser.py
python tests/meeting_picking.py
```

- **Room.** Confirm all 14 seats and both aisles. Verify the floor and cushion ray hits, then check the art with the browser open. The Node clearance and picking tests use the default static room. The browser also loads the movable service.
- **Input.** Walk with W, release, change focus while holding W and return. Walking must stop. Drag a bowl, nest two cups and reset them. Open the meeting while holding an item. The room must release it and the next click should reach the dialog.
- **Access.** Exercise touch destinations, the offline file, the floor plan and seat picker with WebGL unavailable. Check **Open the ordinary Tea House** reaches the ordinary Tea House.
- **Visual comparison.** Use identical camera, resolution, quality and motion settings. Check the entrance for room composition, cushion 3 for near detail and a side seat for obstruction. Look for floating feet, a dark painted shadow left behind, missing glaze and flicker on thin edges. Review the actual images even when the automated check passes.

[The browser comparison](tests/studio-browser.py) uses Chromium with SwiftShader, 1440 × 900, device scale 1 and reduced motion. It grabs and releases the near ewer. Its comparison target is fixed at the [earlier pavilion](https://github.com/liwinson/100schools/commit/bcfbbab6396278275cc74158e3e47280bfa26b33). The change threshold detects a visibly different frame from that older edition. For a new feature, **also compare against the approved studio**, since a change unrelated to your feature can already exceed that threshold.

[See the original before/after from cushion 3](https://github.com/liwinson/100schools/blob/425a381a3b5b6023790094f3bea88fb676e77b25/dream/studio/build/previews/comparison.jpg) · [Approved seated view](https://github.com/liwinson/100schools/blob/425a381a3b5b6023790094f3bea88fb676e77b25/dream/studio/build/previews/studio-long-table.png) · [Close detail](https://github.com/liwinson/100schools/blob/425a381a3b5b6023790094f3bea88fb676e77b25/dream/studio/build/previews/after-service-detail.png)

## Quest 3

Open a trusted HTTPS build in Quest Browser. Enter VR from the page button. A laptop’s loopback address points back to that laptop, so a headset needs its own reachable secure URL. Use an approved preview for unpublished work.

| Setting before entering VR | Preferred rates, where supported | Initial framebuffer scale | Initial requested foveation |
| --- | --- | ---: | ---: |
| Light | 72, then 90 Hz | 0.82 | 0.62 |
| Standard | 90, then 72 Hz | 1.00 | 0.32 |
| Fine detail | 90, then 72 Hz | 1.10 | 0.15 |

Check [xr.js](xr.js) for session negotiation and [studio-quality.js](studio-quality.js) for adaptation. Foveation reduces shading toward the edges of the view. On sustained late frames, the client asks for stronger foveation and a smaller viewport where available, then reduces effects. It waits for several healthier windows before recovering detail. Verify the rate actually reported by the runtime.

1. Begin at Standard. At cushion 3 lean toward the spout, turn a bowl slowly, place it down and look along the rim in each eye. Check shadow alignment, scale and readability.
2. Use a trigger to sit or teleport. Grip a piece to hold it. Grip empty space to rise. Snap-turn, open and close the meeting and test loss of tracking while holding a piece. Confirm recentering and returning from the headset menu feel comfortable.
3. Repeat the same route after the headset warms up. Exit VR and download the timing report in **Controls** before starting another session. Compare rate, layer size, quality changes, interruptions and interval percentiles. Repeat at Light and Fine detail.
4. At 90 Hz a frame has about 11.1 ms. At 72 Hz it has about 13.9 ms. [timing.js](timing.js) measures browser callbacks. Use headset compositor and GPU measurements to establish sustained performance and missed frames. Record the device, browser, duration and controls exercised. Mark hardware performance **unverified** if you only ran the software renderer.

## Publishing

**Historical studio pipeline only.** On the current campus the X button opens the folio or mutes the guest microphone. A opens the member meeting. For release commands and checks on the integrated game use [the current instructions](campus/BUILD.md#publishing-and-recovery).

### Submit a change

Work on a topic branch. Review `git status --short` and the staged diff. Stage specific source files. Check whether `site/index.html` changed only because the bundle was regenerated. Keep `node_modules/`, `.venv/`, build scratch data and transport files out of a source change. The studio workflow preserves generated output separately. Include a changed Blood binary with its corresponding source when applicable.

Open the contribution against **`dream/long-table-studio`**. GitHub may preselect `main`, so check the base branch before submitting. Link the inputs, changed seat or feature, images and checks. The build and the public deployment are separate steps. A documentation change needs no new bake or deployment.

### Reproduce the release with the maintainer

1. **Build.** On the studio branch, [Dream studio](../../.github/workflows/dream-studio.yml) runs on a push that changes `dream/studio/build-request.json` or the workflow itself. For an intended build, update the request with a new generation and clear stage name. The meeting-only build uses a pinned `reuseArt` revision in CI to keep the approved lighting, materials and Blender projects byte-identical. Remove that field for any art, layout or bake change or whenever unsure. Local `studio-build.sh` still performs a full bake. A topic-branch push alone does not trigger this job.
2. **Verify provenance.** Check the run result and the new `dream/artifacts-<first 12 source SHA characters>` branch. Confirm `build/proof.json` names the intended full source SHA. Review the screenshots and tests. Use that build’s `site/` files as a set. The Actions download includes the offline HTML and expires after 14 days. The build branch retains the Blender files, site and proof separately.
3. **Stage on Dream.** With deployment authority, record the active version of the Cloudflare Worker `hundredschools-dream`. Use the [Workers static asset upload API](https://developers.cloudflare.com/workers/static-assets/direct-upload/) or the project’s authorised release tooling. Each manifest entry maps a path to `hash` and `size` from the proof. Validate each original file against its full `sha` before sending it. Upload the requested buckets and use the completion token to create a Worker version. Keep upload tokens out of the repository.
4. **Check routing before activation.** The approved setup uses [dream-chat-worker.mjs](dream-chat-worker.mjs) as its module, the `ASSETS` binding, compatibility date `2025-09-01` and Worker-first routing for `/chat-api/*`. Compare with current settings and confirm the previous deployment is still active before changing traffic. A separate service at `tea.hundredschools.org` owns the meetings.
5. **Verify live.** After activation, update [live-check.json](live-check.json) with the build branch, source SHA, Worker version and check number. Pushing that file on the studio branch starts [Dream published smoke test](../../.github/workflows/dream-smoke.yml). The job reads the proof from the named branch, compares files, opens a seat and the meeting window, and captures draw submissions. Confirm the active Worker version separately. The check uses no member credentials or test messages.
6. **Recover.** If the public room fails, use the recorded previous working Dream version to restore traffic under release authority. Recheck the public room against that version’s matching proof. Record the failed build, failing path or gesture and last known working version before trying another release.

### Approved Long Table checkpoint

Use the commit links to reproduce this edition even after a branch advances. Consult the latest successful deployment and its matching proof before working on a later release.

| Record | Reference |
| --- | --- |
| Source used by the build | [`d0dbd4bf6f356b1f2a2e8d865f48a6ab68eb2c44`](https://github.com/liwinson/100schools/commit/d0dbd4bf6f356b1f2a2e8d865f48a6ab68eb2c44) |
| Resolved lockfile and verification checkpoint | [`17fd2e45dc6b04cafe1e9d99c468227467b9bca3`](https://github.com/liwinson/100schools/commit/17fd2e45dc6b04cafe1e9d99c468227467b9bca3) |
| Generated assets and evidence | [`425a381a3b5b6023790094f3bea88fb676e77b25`](https://github.com/liwinson/100schools/tree/425a381a3b5b6023790094f3bea88fb676e77b25/dream/studio) · [File manifest](https://github.com/liwinson/100schools/blob/425a381a3b5b6023790094f3bea88fb676e77b25/dream/studio/build/proof.json) |
| Verification | [Build and playtest](https://github.com/liwinson/100schools/actions/runs/52630018848) · [Public check](https://github.com/liwinson/100schools/actions/runs/52631279320) |
| Dream Worker version for this edition | `a13aaac3-ea17-4093-954e-730333ab147f` |

## Troubleshooting

| Symptom | First useful check |
| --- | --- |
| The checkout only has `tea-house/` | Run `git branch --show-current` and check sparse paths. Use the studio branch for the 3D client. |
| Build stops on a missing WebP, gzip or GLB | Restore the six matching generated files or run the manual art sequence. The bundler reads those files for the offline copy. |
| The room opens but the old tea service appears | Inspect `document.body.dataset.studio` and console warnings. `partial` means the lighting or service failed. Inspect GLB root names and the separate Rapier bundle. |
| A light patch moves to the wrong object | Compare `rooms.json`, names, triangle order and the UV file. Re-export static geometry and regenerate both maps and UVs. |
| Node reports a missing default export for Rapier | Run `node tools/pack-physics.mjs`. The tests import the bundled browser module from `site/`. |
| A repeated full build fails creating a link | Use a fresh `RUNNER_TEMP`. An earlier comparison may already have a dependency link. |
| Grip release stands the visitor up | Check the consumed squeeze event and controller identity in `xr.js`. Run `node tests/xr-grips.mjs`. |
| The meeting panel opens locally but cannot list rooms | A Python static server lacks the Worker adapter. Run the fixture tests for local development. |
| The published HTML digest differs | Inspect [live-assets.py](tests/live-assets.py). The approved deployment had an injected Cloudflare Insights beacon. The checker compares authored elements, attributes and text and verifies the other files by hash. Investigate any additional difference. |

## Handoff

Give the next contributor a place to stand and an exact way to reproduce the result. A short PR description or release note can use this template.

```text
Visitor goal and starting seat
Source branch and full commit
Change and reason, including visual and physical dimensions
Build command, generated asset commit and proof link
Before and after at the same pose
Desktop, mobile, offline and meeting checks
Quest model, quality, negotiated Hz, session length and evidence or “unverified”
Deployment state and previous working version if published
First remaining issue, exact reproduction and next file to inspect
```

For the next addition, begin with one view and one action a guest should be able to perform. When both work from the cushion, walk around to the other side of the table.
