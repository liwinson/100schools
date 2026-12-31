# From a pencil line to a playable object

> **Ask Winson first, even for a preview.** Show the video list, purpose, lengths, route and estimated cost. Wait for explicit approval before rendering, uploading jobs or starting a GPU session. Over 10 seconds always requires GPU. Offer one Higgsfield batch or a Colab package Winson can give Gemini. [Decision and batch workflow](GPU.md).

[Kiln home](README.md) · [Tests](CHECKS.md) · [Tool comparison](RESULTS.md) · [Film](FILM.md)

This is a working recipe for a new contributor, including an agent with no previous chat history. Work offline after installing the tools. Keep experiments outside the live bundle. A new shape is cheap to try, while an undocumented change to a shared pivot can break a dozen seats.

## Start in a clean copy

Get just this folder from the Dream development branch. If you received the project kit you can work in its source folder instead. For an exact repeat, substitute the release commit for the branch when checking out.

```sh
git clone --filter=blob:none --sparse --single-branch --branch dream/campus-companions https://github.com/liwinson/100schools.git hundred-schools
cd hundred-schools
git sparse-checkout set dream/studio/kiln
cd dream/studio/kiln
node --version
node throw.mjs 0Q6W-4YSX-MFA4 build/Traveller.glb
node check_throw.mjs
node check_marks.mjs
```

No installer is needed for these three scripts. On the reference machine the first command produced a 197,596-byte GLB with 3,120 triangles. The other file, `Traveller.json`, is the source for the next variation. A short code carries the recipe. If you change the paint files the same recipe will have different pixels.

## Decide what the player will do

Write a brief before touching the mesh. For example, “A seated guest can see tea land inside a fluted cup. They can recognise the same painted bough when they send the cup home.” Put a camera at the seat and agree on three constraints.

| Constraint | Example | Evidence |
| --- | --- | --- |
| Contact | Foot sits on the top of the saucer | Side section and exported minimum Y |
| Action | Tea stays inside the uneven lip during a pour | Inspect at empty, half-full and full, including the narrowest section |
| Memory | A friend can recreate the cup | Reopen the postcard through the same recipe parser and compare the exported files |

Draw attention to the one detail that explains the action. On the flask the traveller is barely larger than a brush mark. Seeing the same red umbrella on the lantern makes it worth turning the flask over.

![A painted traveller crossing a bridge on the back of the flask](images/umbrella.jpg)

## Take the wheel into another project

Copy `throw.mjs`, `turn.mjs`, `postmark.mjs` and the whole `art/wrap/` directory with its relative path intact. For regression tests also take `check_throw.mjs`, `check_marks.mjs` and `examples/Traveller.json`. Keep the art provenance with the files. Use `node throw.mjs --help` to see inputs. Cup, Bowl, Plum, Moon, Reed and Vase are presets.

```sh
node throw.mjs Bowl build/First.glb
node throw.mjs build/First.json build/Second.glb
node throw.mjs build/Second.glb build/Third.glb
```

The CLI accepts a Kiln JSON, wheel GLB, original postcard PNG or twelve-character code. It reconstructs parameters and generates its own geometry. Arbitrary user GLBs and arbitrary images cannot supply a recipe. The CLI refuses to replace a different file or write over the input. Use a fresh output path for each attempt.

**To change a shape**, look in [turn.mjs](turn.mjs) for `forms`, then edit your own JSON. Dimensions are integer millimetres. Height is vertical. Rim, neck, shoulder, belly and foot are **diameters**. Choose the paint, glaze, fluting and detail tier from the current vocabulary. The `dream.throw/1` parser checks the fields. Preserve enum order, ranges and interpretation for old cards. Give a new format a new decoder and version before extending these choices.

**To serve it**, the recipe must also fit [guest.mjs](guest.mjs). Height can be at most 103 mm, foot at most 86 mm and overall diameter at most 150 mm including the flutes. Rim and neck must both reach 68 mm, shoulder and belly 70 mm. The explicit cup-fit action picks the Cup dimensions and keeps the decoration and detail tier. Undo can recover the earlier form. A liquid mesh follows the inside of the actual cup. The visible stream and surface are directed animation.

**To draw new paint**, regenerate the wraps with `python papers.py` after installing the Python tools below. Try `node throw.mjs Cup build/Painted.glb build/paper`. Inspect the seam, the underside and the inner rim. Changing the wrap alone should leave the shape and its index count stable. Save the exact JPEG and recipe with the result.

## Draw the wall

For a shape the wheel cannot express, make a new file from [first.py](first.py). It uses only [wheel.py](wheel.py), [glb.py](glb.py), Python and NumPy. These commands work in a fresh folder with those three scripts.

```sh
python3.12 -m venv .venv
. .venv/bin/activate
python -m pip install numpy==2.3.5
python -B first.py
python -B first.py --lobes 6 --segments 72 --out build/Six.glb
```

1. Sketch half the cross section on paper. Keep a fixed origin on the table under the centre. A `(radius, height)` pair in the Python section uses **radius**, half the width you entered on the browser wheel.
2. Start under the floor of the dish. Pass through the foot at height zero. Follow the outside up to the lip, round it, and return along the inside. Keep the two sides apart even where the curve tightens. End near the axis. The two small triangle fans close the bottom and well separately.
3. Turn that line around Y. Duplicate the seam for UVs. Fade the lobe displacement out before the foot, so the final dish still sits flat. In the example each lobe gets twelve angular segments.
4. In the log, expect 2,520 triangles for five lobes and 3,024 for six. The first dish is about 35 mm high. Import the GLB, turn it upside down, and check that the bottom and well have different heights and appropriate normals.
5. Keep the authoring dimensions in millimetres. Export glTF in metres, Y up. A 35 mm dish should import about 0.035 m high. Decide which axis is forward, then test it with a recognisable feature such as a spout. Preserve the pivot when reducing the mesh.

A small fixture is more useful than a full room for detecting a mirrored texture or a factor-of-1,000 error. Once it works, compare the new shape with a known cup in the same camera.

## Build the book

The full tested setup is Linux x86-64, Node 24, npm, Python 3.12, a C++17 compiler, Blender 4.3.2 with Cycles on CPU and Chromium via Playwright. Have `blender` and `c++` on PATH. The Python packages belong in the ordinary interpreter. Blender uses its own Python. If you already created the virtual environment, reuse it.

```sh
python3.12 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
npm ci
python -m playwright install chromium
python -B run.py wheel --checks
python -B run.py all --draft --checks --threads 4
```

Use `python -m playwright install --with-deps chromium` on a machine where you may install missing OS libraries. With an existing compatible browser, set `DREAM_CHROME` to the full executable path instead. Choose a free disk with room for renders. Do the animation in a separate copy. A saved film manifest guards its masters against being rebuilt.

| Target after `python -B run.py` | What runs | Open or inspect |
| --- | --- | --- |
| `dish` | Two variations on the small Python example | `build/Spring.glb` and `build/Six.glb` |
| `wheel` | Paper, wraps, the editable wheel and export | `build/Wheel.html` |
| `service` | Eight objects, the set and selected lower-cost editions | `build/kiln.glb` |
| `lantern` | Moving parts, Blender plates and four painted windows | `build/Ferry.html` |
| `inspector` | Service, C++ depth rasterizer and locked camera comparisons | `build/Inspect.html` |
| `table` | Wheel, lamp, service, room art and the playable table | `build/Kiln.html` |
| `all` | All chapters, including the inspector, then the one-file edition | `build/Crossing.html` |

`--draft` reduces plate resolution and samples only. Omit it for final plates. `--checks` runs the checks belonging to that target and writes a receipt under `build/run-<target>.json` on success. Keep assertions enabled. To run an extra browser engine, install it with `python -m playwright install webkit` and run `python -B check_webkit.py` after the book exists. See [checks](CHECKS.md) for interpretation.

Open the HTML locally in a current desktop browser. The chapter bundle needs browser decompression support. On a browser without it, use the individual HTML files. The book opens one chapter at a time. Before reloading or leaving, save the recipe or postcard. In a file preview that suppresses scripts, download the original.

## Take a new commission

Use a branch and split ownership by file when another contributor joins. One person can work on the contour and tests, one on the painting and one on the moment that rewards the player. Agree on the names, dimensions, motion and camera first.

| Responsibility | Working examples | Leave for the next person |
| --- | --- | --- |
| Form and joints | [clay](clay.py), [crane](crane.py), [service](service.py), [relay](relay.py) | Named moving parts, pivot, contact section, scale and clearance sample |
| Pattern and metalwork | [brush](brush.py), [narrows](narrows.py), [lamp](lantern.py) | Source, provenance, front, reverse and seam |
| Game action | [visitor](visitor.mjs), [table](table.mjs), [placement](arrange.mjs) | One sentence the player should understand, plus a real click path |
| Evidence | [checks](CHECKS.md), [measure](measure.py), [room rehearsal](room_test.py) | Same lens, same lights, one controlled change, known exceptions |
| Film | [direction](crossing.py), [camera](camera.py), [sound and edit](edit.py) | Source masters, frame range, continuity sheet, music rights and output hash |

The two tool paths meet at an ordinary GLB. For example, an agent working on a brass instrument can keep the wheel for the bell profile, replace the paint with engraving, use [the lantern](LANTERN.md) as the moving-joint example and write a new fit check for a stand. There is no need to bring over the tea story.

## Trouble on a fresh machine

- If a checker cannot find the browser, confirm that Playwright was installed in the active virtual environment and that `DREAM_CHROME` points to an executable.
- If `raster.so` fails to load, build the inspector on Linux with a C++17 compiler. A Mac needs its own native library build or a Linux development environment. Playing the completed HTML needs neither compiler nor Blender.
- If a table check times out, read the first exception in the browser log, then retry that chapter in a quiet process. A software WebGL renderer can saturate CPU while the camera runs.
- If the style changes, check the bundled [font subsets](art/type). To deliberately rebuild them, point `KILN_FONTS` at a directory with the Cormorant Garamond and DM Sans paths in [screens.py](screens.py). Preserve the OFL files under [licenses](licenses).
- If a new version changes a postcard or the room's hand position, stop before integration. Compare the version, dimensions and node transforms. Regenerate the evidence together with the asset.

[Return to the studio](../README.md) · [What the measurements changed](RESULTS.md)
