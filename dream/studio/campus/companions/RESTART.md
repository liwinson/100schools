# Making a resident of the School

[Walk Dream](https://dream.hundredschools.org/) · [Every encounter](WALK.md) · [Release and recovery](RELEASE.md) · [Play and controls](../PLAY.md) · [Full build](../BUILD.md) · [Character list and sources](../cast.js) · [Blender builder](../../tools/cast/build.py)

To see a conversation quickly, open **Find a character**, choose Aster, and press **Enter**. Try both replies and look at her head and fan of tails. For a scene with several people choose **Watch the rally**. To test a room boundary choose Old Null. Finding him takes you to the *outside* of the Tea House. It takes a second action and a normal door check to enter.

The [editable Blender lineup](https://raw.githubusercontent.com/liwinson/100schools/ec86ef755dfdcda1111c60a5e4dc8326099ee168/dream/studio/build/Dream-Residents.blend) and [cast register](https://raw.githubusercontent.com/liwinson/100schools/ec86ef755dfdcda1111c60a5e4dc8326099ee168/dream/studio/build/cast-register.json) match this release.

## Start with the work the resident is doing

The starting company contains 46 conversation entries. Forty correspond to the philosopher roster, including collective speakers. The others are Ash-Watcher, Mammothy, Lionel, Sunny, Biscuit and Isaac. Old Null is one of the forty. There are 45 outdoor encounters. A group like the Alien Council shares a single question panel.

1. Read the public profile, a longer Scriptorium entry and a scene in which the person acts. [The source table](../cast.js) records exact public paths and line numbers. Distinguish a published claim from new dramatic writing. The two responses are original, scripted campus dialogue. They are never direct quotations or live messages. Do not add private meetings, team notes or unpublished drafts.
2. Pick a physical task a visitor can recognize from across a path. Give the visitor two real reasons to stop. For Old Null those are why he waits before pouring and how a guest can help. Keep the action to pour separate from both questions.
3. Check shape against the authorized portraits and movement against available animation. We used the School's illustrated portraits and the volleyball film to study proportions, the parents' orientation toward Sunny, and their handoffs. The ball, models and movement are built here. Do not copy reference film frames, its sound or member-only assets into the release.
4. Set `id`, `name`, `position`, `heading`, `landmark`, `appearance`, `occupation`, `action`, `opening`, `topics` and `urls` in the same format as the adjacent entry. The canonical spelling is **Mammothy**. Keep the alias Namathe with the existing ID. Match the key exactly in the ordered `SOURCES` table in [build.py](../../tools/cast/build.py).

## Build a sculpture you can edit again

See [the court](../../tools/cast/court.py), [the animals](../../tools/cast/companions.py), [feathers](../../tools/cast/feathers.py) and [needlework](../../tools/cast/embroidery.py). Use the ID's actual factory from `SOURCES`. The Python descriptions are the build inputs. The generated Blender file is a self-contained study of the close meshes and controls.

- Model the face, shoulders, hands, coat, objects and tail in profile and three-quarter view. The helpers in [atelier.py](../../tools/cast/atelier.py) build shaped sections, curved strokes, shafts, tufts and folded surfaces. Use sparse loops where the silhouette stays straight, more where cheeks, brows, mouth or fabric turn. Preserve the eyes and central gesture in the lighter mesh. Leave negative space between an arm and the body so a small turn reads clearly.
- Game units are metres. Ground is Y = 0 and forward is +Z. Blender maps a game point `(x, y, z)` to `(x, -z, y)`, so forward in the studio is −Y and up is +Z. Do not apply this conversion twice.
- Start clean with Blender 4.0.2 and its NumPy module. The builder calls factory reset. It makes an 8-column lineup in `build/Dream-Residents.blend`. In Blender use solid view with **Color → Attribute** for the painted mesh, or Material Preview. Select the named `.portrait` object. Its vertex groups identify the rigid controls, and child empties mark joint origins. `pivots` stores names, parent indices and game-space origins. The point color is `Paint`, the point material class is `Surface` and the UV map is `Stitch`. Browser cloth shading and performance timing live in code. These objects have no Blender armature timeline.
- Keep a separate copy for sculpt studies. Direct edits to the generated .blend are overwritten by a clean rebuild. Port a successful change to the Python factory before publishing. The exporter validates the mesh, corrects island normals and measures occlusion in Blender. A clean release never loads a .blend on the visitor's machine.

From a full build checkout in `dream/studio`, use this shorter cycle for a cast-only edit.

```sh
blender --background --factory-startup -t 4 --python-exit-code 1 --python tools/cast/build.py
python3 tools/cast/sundial.py
node tests/cast-contract.mjs
node build.mjs
node tools/island.mjs
```

The Blender step writes a near file per person, five interleaved walk packs, [the generated model index](https://github.com/liwinson/100schools/blob/ec86ef755dfdcda1111c60a5e4dc8326099ee168/dream/studio/campus/companions/wardrobe.js) and `build/cast-register.json`. The second step takes the dressed silhouettes, projects them into an atlas, and writes the placements for [ground contact](daylight.js). Both generated JS files are needed before bundling. See [the full workflow](../../../../.github/workflows/dream-companions.yml) for the clean builder, including exterior lighting and the immutable release inventory.

## Match the afternoon light

The short cycle gives you the silhouette atlas, then clears its companion lighting table. Use it for posing and dialogue. For the outdoor lighting run the [complete build](../BUILD.md#first-checkout). The bake traces five nearby positions at each of three heights per station. The [export](../../tools/courtyard.mjs) uses 12%, 54% and 87% of the measured stature above the same anchor as [the game](models.js). Keep the crate under Isaac and the footing offsets under Reed and Neris in both places. Keep Old Null on the Tea House lighting.

[The solver](../../tools/courtyard.cpp) samples the sky, the filtered sun and lanterns. [The packer](../../tools/courtyard.py) writes three consecutive triples of direct light, sky and lamp strength into [the generated table](https://github.com/liwinson/100schools/blob/ec86ef755dfdcda1111c60a5e4dc8326099ee168/dream/studio/campus/companions/sundial.js), in increasing height order. Rebuild the two browser bundles after tracing. If you move a person, a tree or a roof, repeat that step. A change to a person’s outline or heading also needs a new silhouette. In a release, compare Query under the timber bay to the sideline. Both should keep readable faces.

## Keep two distances and one identity

The first release's 45 lightweight meshes total 256,464 triangles and five compressed files of about 1.25 MB combined. The 46 close assets total 1,480,646 triangles and about 5.89 MB on disk. Those are sums over the whole catalogue. Check the submitted pose and actual visible geometry for a particular camera.

- [The binary writer](../../tools/cast/packing.py) and [decoder](costume.js) share the DC02 format. It stores quantized positions, normals, paint, control and material indices, UVs and triangle indices in a gzip stream. Keep each mesh under 65,536 vertices, within ±3.25 m on each axis and at most 32 joints. Keep one material ID per triangle. A new format needs a new version and matching tests.
- [The streaming code](models.js) brings in the close mesh within 6.4 m, or 4.65 m at the lowest detail setting. It retains the person in conversation. The outside cache aims for nine close meshes and evicts only safe candidates, leaving active people intact. A failed pack must not remove the rest of the cast. Old Null has no walk pack.
- [Acting](acting.js) gives the person a task, an attentive pose and a response. Group the held object with the right hand or trunk. Test reduced motion, the handoff and an interruption. [Rally timing](rally.js) uses contacts local to each participant. An interrupted pass lands before play rests. Test this during the roll, kick, return and hop. The timing test in [the contract](../../tests/cast-contract.mjs) simulates three update rates. It does not measure rendering speed. If any of those stations moves, watch the full pass, stop to talk to each player and return to the sideline.
- [The conversation controller](conversation.js) shares the two choices across desktop, touch and headset. The open-state controls do not send chat, publish presence or spend a visitor's account. A blocked line of sight stays blocked. [The camera search](viewpoint.js) and the Blood walking rules must agree about the legal arrival.

## Evidence before release

For the [public touch walk](../../tests/live-walk.py), check the five walking packs and look at the [sideline and conversation pictures](RELEASE.md#the-public-rooms-and-the-phone-view). The list of loaded near meshes only tracks close-up costumes. A player can still be visible from the sideline in a walking pack.

Run `bash campus/test.sh` in the prepared environment. Also run `python tests/cast-views.py` and `python tests/cast-walk.py` with Playwright and Chromium. The first uses a local guest-only fixture, including a simulated open Tea House. The second exercises every outdoor arrival and both responses. Review the photos in `build/cast-views/` at eye level. Check the same resident from both sides, hands and prop contact, visible speech choices, distance transitions and the door behind them. For the tea scene, take the first cushion, look left of the round carving and check that only **Pour a cup** serves tea. Repeat with a closed door. Leave actual guest and meeting traffic out of the tests.

On a public release the committed proof includes a separate `build/Dream-Residents.sha256` and editable lineup. Verify from the **evidence** checkout by running `sha256sum -c build/Dream-Residents.sha256` in `dream/studio`. Only the [site inventory](../manifest.txt) goes to Dream. The archive, source photographs and test reports remain separate.

For a new resident, adjust the ordered roster, both factories, the manifest, expected counts, test coverage, pages of choices and decoder guard together. Check standing and seated trigger reach on a physical Quest. Browser timing and simulated rays alone cannot measure headset frame rate.

## Record a picture walk

The [guide builder](../../tools/fieldguide.py) reads the cast and browser evidence. Assemble the five successful Walk outputs for the same source revision in `build`, or work from the full evidence checkout. Install the two packages listed at the top of the builder in a separate Python environment. From `dream/studio` run `python tools/fieldguide.py`. It checks the roster, link counts and text placement in the 14-page PDF. Inspect all pages and follow a name link. The time to update the chapter order and the two three-person spreads is when residents change stations. Keep the PDF and the photo evidence outside the game download.

## Cross-check the editable and playable copies

Keep the two original download ZIPs and the release inventory for the same approved source revision. From `dream/studio` in the evidence checkout, install NumPy and zstandard in a virtual environment. Run [the comparison](../../tests/verify-costumes.py) without extracting into the game directory.

```sh
python tests/verify-costumes.py /path/to/studio.zip /path/to/preview.zip build/proof.json
```

The check matches all 51 compressed costume files with the published hashes. It reads the saved Blender 4.0.2 mesh blocks and checks the exported positions, UV corners and surface labels. It also checks both pose hierarchies, checks that each mesh carries a varied opaque paint layer and rejects a triangle that collapses in the rest pose. Materials in the browser include the baked contact light. Compare their appearance by eye. A new Blender file layout requires a new reader. Never adjust field offsets merely to make a failing file pass.
