# How to know what worked

[Kiln home](README.md) · [Build instructions](GUIDE.md) · [Measurements](RESULTS.md)

Keep an exported artifact, the versioned input that made it, and a test that would fail if its important property broke. A disconnected lid can be valid glTF. A cup can be mathematically closed and still intersect a saucer. A working JavaScript function can be hidden behind a button that never receives a click.

## The shortest test

In the source directory on Node 24, with only the [portable files](GUIDE.md#take-the-wheel-into-another-project), run

```sh
node check_throw.mjs
node check_marks.mjs
node throw.mjs 0Q6W-4YSX-MFA4 build/Traveller.glb
```

[Traveller](examples/Traveller.json) should produce 197,596 bytes. With the bundled wraps the SHA-256 is `87ff73fead44f8b3f593af82c1ab35602cb9048be83389906061a977b15a1f8f`. Rebuild from the JSON and GLB under fresh names. Compare with `cmp`. A different JPEG encoder can change the bytes even when two pots look the same.

The postcard packs the choices into eleven base-31 characters and a check character. [The mark test](check_marks.mjs) covers 12,288 round trips and 425 changed strings including substitutions and unequal swaps for its fixture. It catches transcription mistakes. It does not authenticate the sender. The picture prints the greeting. The Kiln metadata stores the recipe code. Ordinary messaging services may strip that metadata.

## The release exercise

Use a fresh copy. Install the tools [as described here](GUIDE.md#build-the-book), then run

```sh
python -B run.py all --draft --checks --threads 4
```

Read `build/run-all.json` for the completed commands and times. Preserve the first failed input and error if the run stops. Validate the **regular** HTML and the instrumented test edition. Distribute the regular one. Run `python -B check_webkit.py` separately when that engine is installed.

| Stage | What to look for | Remaining limit |
| --- | --- | --- |
| [Shape](verify_turn.mjs) | 589 selected wheel builds. Weld coincident seam positions, check opposite use of edges, Euler characteristic 2 and positive volume. Check the liquid at sampled sections of 67 eligible fits. | This samples extremes and cases. A new profile can self-intersect despite correct edge counts. |
| [Format](validate.mjs) | glTF validation of actual exports. Inspect warnings as well as errors. | Valid units and joints still need a scene check. |
| [Service](intersections.py) | Read the exported positions and inspect lid travel every millimetre. 46 Plum, 104 Crane and 62 Tide samples for Studio, then 62 Tide each in the two lighter sets. Examine the contact checks in `build/clearances.json`. | These are discrete intersection and seating tests. A tangency, complete containment or an unsampled crossing needs a separate test. |
| [Lamp](test_ferry.py) | Five named groups. Check the moving handle, tassels and birds at 909 sampled states or pair probes. Read exclusions in [the lantern notes](LANTERN.md). | A prescribed mechanism on sampled paths. No simulation of a freely swinging cord. |
| [Wheel](check_wheel.py) | Pull a handle, click Undo and Redo, save a PNG, GLB and JSON and reimport. Check malformed input, two racing reads and a missing WebGL context. | Test real DOM controls as well as functions. A reused SVG symbol ID once hid the real Undo target. |
| [Table](check_table.py) | Carry a custom cup into the pour, handle the invitation, turn the flask, light the lamp and check the ending. Use `--motion` for separate arrangement checks. | A successful story cannot establish that every possible user input fits. |
| [Inspector](check_bench.py) | Change sides, link the lenses, try the lid, change depth view, check plotted views without WebGL. | Closest-surface error cannot see all hidden cavities. |
| [Book](check_book.py) | Use a file URL, go out and back, verify memory of the cup, try mouse, phone layouts, flat/still alternatives and the normal final pages. | A simulated phone viewport is not a physical phone. |
| [Second engine](check_webkit.py) | Exercise the four chapters and compare the exported cup to Node. Block outgoing web requests while allowing local child documents. | Cloud WebKit is useful coverage. Safari on Apple hardware and the Quest browser need separate testing. |

## Rehearse a room change

Two checks are possible. Keep their claims separate.

**Pickup and return.** In a full Dream source checkout, start from the checked [Dream studio snapshot](https://github.com/liwinson/100schools/tree/43c10eeae6ec0f665d8d5a2c8746498411e63bee/dream/studio). Pass the directory containing `layout.js`, `tea-dynamics.js` and `studio-service.js` to [seat.mjs](seat.mjs). The script defaults to the parent directory. Use a checkout with its own dependencies installed for imports outside this package.

```sh
mkdir -p build/study
cp ../layout.js ../tea-dynamics.js ../studio-service.js build/study/
node seat.mjs build/study
```

The local copy uses the installed Three and Rapier packages. The fixture checks host constants before exercising two pots and twelve cups with the existing dynamics, including pickup, refusal of a second grab, return and reset. Inspect `build/study/seating.json`. The loaded shapes for dynamics are the host's collision proxies. This test exercises their behaviour and assumes the visual sockets are respected.

**Room and cost.** For an authorised local archive only, [room_swap.py](room_swap.py) accepts the specific checksummed tour or embedded GLB. The full tour is needed to capture the actual scene. A different source stops the adapter. Re-establish the assumptions before changing the expected digest.

```sh
python -B run.py service --checks
python -B room_swap.py /path/to/authorised-tour.html
node validate.mjs study/relay.glb
python -B room_test.py
```

The tour is deliberately absent from the open build. The host normalises each slot root. Put the correction on retained child transforms. The pot tip should finish at (0.267, 0.207, 0) m. The cup foot should land at 0.460 m, the height of the saucer base at 0.448 plus 0.012 m. The child offset accounts for 3.1 mm. Two ewers, twelve bowls, twelve saucers and two unchanged offerings must be present. Compare the reported poses and counts in `build/comparison/room.json`. Save before and after frames, and describe clipping, readability and material differences. These tests never publish a room.

## Optional private model comparison

After the service and inspector build, with the **exact** historic inputs `Tide.png`, `Meshy.glb` and `Tripo.glb` in a private input folder, the following reproduces the fitted study. Keep that source and the output HTML private unless separately cleared.

```sh
python -B adapters.py --inputs /path/to/private-inputs
blender -b --factory-startup --disable-autoexec -t 3 --python-exit-code 1 --python lift_fit.py
c++ -std=c++17 -O3 -fPIC -shared raster.cpp -o build/raster.so
python -B measure.py --study
python -B depths.py
node stitch.mjs bench --study --test
node stitch.mjs bench --study
python -B check_bench.py
```

Check `build/angles.json` and `build/bench.json`. The public four-variant exercise only needs `python -B run.py inspector --checks`. A new third-party mesh requires its own alignment, topology audit and rights check.

## Hand it on

In your delivery note include the commit, a recipe or input hash, the command, a still at the intended distance, the measured outcome, a failed or adverse case and the next untested platform. Include the old fixture when it is safe to share. Keep raw vendor files, member material, access links, personal greetings and logs out of the repository. A live Dream release requires its own approval and device review.
