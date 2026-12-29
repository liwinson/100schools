# Dream · Long Table studio

[**Start here · Build Dream from scratch**](WORKFLOW.md) · [First exercise](WORKFLOW.md#add-a-steamer) · [Troubleshooting](WORKFLOW.md#troubleshooting) · [Release handoff](WORKFLOW.md#handoff)

This branch builds the playable Tea House at dream.hundredschools.org. The Blood world module owns the legal floor and seated state. The WebXR client draws the room and Rapier's WebAssembly module simulates the service. The existing same-origin meeting adapter serves both clients.

## Bake and playtest

For a first change, [restore the six approved art files](WORKFLOW.md#restore-the-six-generated-art-files) and build the client with Node 22. For room or lighting edits, follow the [full build](WORKFLOW.md#full-build) with Blender 4 and the Python art tools. Set `RUNNER_TEMP` to a fresh scratch directory before running `bash tools/studio-build.sh` from here. The script compares the baked edition with the previous release at the same seated viewpoint. `build/Tea-Hall-Lighting.blend` and `build/Tea-Service.blend` retain the editable room and original brushwork. `build/proof.json` records the baked coverage, browser checks and shipping hashes.

## Controls

On a computer, drag a bowl or pot, scroll to adjust height, hold Shift to tilt, and release. A Quest controller grip picks up the pointed piece or pulls the tea drawer. Grip empty space to rise. A or X opens the meeting at the current seat. The settings panel can restore the service and record frame intervals.

## Headset qualification

At the Long Table, compare each tier while leaning toward the spout, lifting a bowl, opening the meeting and looking toward the lattice. Standard and Fine detail request 90 Hz when supported. The timing download records the negotiated rate, layer dimensions, requested viewport scale and browser callback intervals. Qualifying sustained native refresh requires a physical headset and compositor/GPU timings across a warm session. SwiftShader captures establish imagery and browser behavior.
