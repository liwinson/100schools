# The ferryman’s lantern | 歸舟燈

A small folktale told with four sides of a real 3D object. A traveller crosses a bridge. Eight swallows travel round a lamp. On the other side of the water a bowl of tea is waiting.

[The original painting](art/Homecoming.jpg) · [Prompt and visual review](art/PROMPT.md) · [Geometry](lantern.py) · [Motion](ferry.mjs) · [Clearance check](test_ferry.py)

## Make the object

Work in this folder. Use Python 3.12 with NumPy, Pillow and fontTools, Node with npm, and Blender 4.3. A single new agent can run the mesh step without Blender, an account, a web server or a graphics card.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python -B lantern.py
```

Open `build/Ferry.glb`. A filter for the round shape of the foot, one rib and the grip should catch a malformed file quickly. Check for five transform groups, one JPEG, 22,956 triangles, 13 material primitives and a top 407.14 mm above the floor. The file uses metres. Turn off any automatic object scaling in your importer. A viewer that ignores clearcoat will show less of a highlight.

## Put the story on the silk

1. **Keep the original flat.** Ask for an evenly lit unrolled picture, with the important subjects away from both edges. Archive the approved bytes. Later builds read these bytes. A second call with the same prompt could yield an entirely different painting.
2. **Name the places a visitor should see.** Measure horizontal positions as fractions of the full width. On this painting the umbrella lies near 0.511, the moon 0.688, the skiff 0.889 and the windows 0.295. The scan starts at the back seam. Height travels from the bottom of the mesh to the top of the image.
3. **Make actual ribs, cords and moving parts.** Reserve the seam for a wide opaque rib. Model the lantern in millimetres. Each curved ring repeats its first vertex with a different texture coordinate. Average the normals across this seam. Keep the little glints in the lighting so they move when the viewer turns it.
4. **Look through the moving pieces.** The left tassel covered the windows in the first assembled view. We moved a rib and changed the silk’s horizontal lookup in `wrap`. The painted 0.295 now appears at 0.361 of a turn. A flat painting selection still uses 0.295. The camera stop uses 0.361. Check both. Put the front of the chosen scene on the positive Z axis by rotating the root around Y by `−2π(u−0.5)`.
5. **Animate at the hinge.** The writer subtracts each pivot from its vertices and puts that offset back on the child node. The bail turns around X at 274 mm. The viewer travels from 8° to 72°. Tassels swing below separate pins at 267 mm. The eight metal birds share one vertical spindle and the light controls their travel. The printed birds remain still.
6. **Verify the exported triangles.** New materials can change how the exporter groups faces. `test_ferry.py` reads the GLB back and checks coordinates and pivots before using Blender’s triangle trees. It checks both cords against the fixed trim over 19 angles, the handle against the body and six cord poses over 73 angles, and the bird drum against the body over 360 angles. That gives 38 + 511 + 360 = 909 discrete overlap checks. The hanging attachment deliberately meets its pin. Continuous motion, strength of the design and manufacturing clearances need other tests.

## Make a one-file browser edition

```sh
blender -b --factory-startup --disable-autoexec -t 4 --python-exit-code 1 --python test_ferry.py
blender -b --factory-startup --disable-autoexec -t 4 --python-exit-code 1 --python photograph.py -- Ferry:bridge --width 960 --samples 24 --master
blender -b --factory-startup --disable-autoexec -t 4 --python-exit-code 1 --python photograph.py -- Ferry:moon Ferry:ferry Ferry:windows --width 760 --samples 20
python -B prints.py
python -B screens.py
npm ci
node stitch.mjs ferry
```

Download or open `build/Ferry.html` with a current regular browser. File-preview panes often block JavaScript. No site, account, network access, headset or extra asset folder is required to use the finished edition. Click **Silk painting** to compare the image and its wrapping. Drag to turn. The four view buttons, lighting and handle controls also work with a keyboard. **About** contains a reduced-motion switch, key list and software notices. Where WebGL 2 is unavailable, the four plates and the flat painting remain usable.

`screens.py` draws the river and hills from a fixed seed. It optionally embeds OFL font subsets. Set `KILN_FONTS` to the directory containing the `dm-sans` and `cormorant-garamond` TTFs named in `fonts()` or leave it unset to use automatic fallback. Different font installations can change the page slightly. The mesh stays the same.

## Check the experience

```sh
python -m playwright install chromium
node stitch.mjs ferry --test
python -B browser.py
```

Alternatively, set `DREAM_CHROME` to the path of a working local Chromium binary. This check opens the HTML offline in fresh contexts, exercises the controls and deliberately denies WebGL in one context. An expected context-creation warning accompanies the still plates. Inspect `build/browser` at desktop, portrait and landscape sizes. A regular viewer frame adds one two-triangle shadow card, for 14 calls and 22,958 triangles on the reference renderer. Do not turn this into a device frame-rate claim.

## Start a different object

Try a folding fan or a cylindrical music box. Start with a smooth test surface and two visible targets. Mark the hinge, decide where the seam goes and name the interaction. Only then pay for an illustration or spend time on relief. A test for whether another maker can take over is simple. Ask them to replace one scene and update the matching view, without changing the other three.
