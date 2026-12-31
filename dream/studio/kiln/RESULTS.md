# What earned its place on the table

[Kiln home](README.md) · [Make an object](GUIDE.md) · [Reproduce the checks](CHECKS.md)

**Recommendation.** Use a section and a few measured curves for any prop with a part the player lifts, a seat it has to fit, or a liquid surface. Use an image model on surfaces where a painter can see the whole composition. Spend a generation on uncertain silhouettes when the object only needs to be seen. Before adopting a mesh, show its underside, move its joint and fit the real socket.

![Tide in the open position with its fitted lid](images/tide.jpg)

## One input, two paid trials

The same single reference image of the Tide pot went to two image-to-3D tools through Higgsfield. Both runs requested textured PBR assets at a target of 3,000 triangles. Each row is one historical job. Credits and latency are observations for those two jobs only.

| Input path | Credits used | Generation time | First useful finding |
| --- | ---: | ---: | --- |
| Meshy T2.5, automatic | 19.75 | 65 s | One connected piece. Closed edges, with the lid fused to the body. |
| Tripo P2 | 34 | 98 s | Five pieces and 249 open edges in the inspection. The lid can be recovered. Look underneath. |
| Recipe and CPU build | 0 vendor credits | Varies by target and host | Named lid, spout, grip, foot, painted reverse and assembly constraints can be specified directly. |

The paid pair consumed **53.75 credits**. The generator times exclude preparing a reference, inspecting the output, fixing it, choosing materials, qualifying joints and integrating a room. A single timed pair cannot predict an artist’s hours saved on a roster of characters. No subscription price or conversion from credits to currency is assumed.

The **reference mesh was rebuilt** from the design after an interruption. The same recovered original image and two original returned GLBs were used for the tool comparisons. The master, studio and lighter authored editions share construction. That gives them a geometric advantage when measured against the master. This experiment asks how close each candidate comes to this particular target and which actions it supports. It gives no general ranking of generators.

## A fairer turn of the pot

For the private study the adapters lock each input by hash. They align the body, settle the base, point the spout the same way and scale the total vertical span to 238 mm. Inspect the alignment before accepting any score. A lens change can be larger than the difference between two models.

For each model [the instrument](measure.py) uses a 560 × 560 orthographic image covering 560 mm, with six yaw angles 60° apart at each of −30°, 9° and 43°. [The rasterizer](raster.cpp) takes the closest surface, including both triangle orientations. For each view, divide intersection area by union area. Over pixels where both models have a hit, measure the 95th percentile of absolute front-depth differences. The table averages each statistic over the 18 views. Low overlap can hide depth error, so read both columns.

| Tide variant | Triangles | Primitives | GLB bytes | Texture MiB¹ | Mean overlap | Mean depth p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Master | 35,030 | 7 | 1,088,448 | 4.333 | 100.000% | 0.000 mm |
| Studio | 15,238 | 7 | 639,508 | 4.333 | 99.886% | 0.438 mm |
| Traveller | 3,000 | 7 | 355,200 | 4.333 | 98.601% | 4.235 mm |
| Relay | 3,000 | 2 | 173,932 | 2.565 | 98.601% | 4.235 mm |
| Meshy | 3,158 | 1 | 5,903,732 | 64.000 | 95.037% | 11.793 mm |
| Meshy fitted | 3,000 | 1 | 891,884 | 16.000 | 95.037% | 11.794 mm |
| Tripo | 2,927 | 1 | 3,132,544 | 64.000 | 93.174% | 62.571 mm |
| Tripo fitted | 2,999 | 4 | 556,296 | 16.000 | 93.205% | 15.165 mm |

¹ Estimate if each distinct texture is decoded to RGBA8 with a full mip chain. GPU block compression, residency, shadows, multiview, draw batching and speed require separate measurements. A primitive count describes one asset before placement.

**Why a silhouette is insufficient.** Tripo's underside repair moved average overlap only 0.031 percentage points. Across the six low views the average depth p95 fell from about 156 mm to about 14 mm. A shape can make a fine shadow with a hole in the bottom. The [tailored surgery](adapters.py) adds 144 triangles to close the base and shape a collar, well and lid underside while reducing elsewhere. Its separate lid cleared 62 sampled heights. Other seams remain. This is a salvage example, with no claim of a watertight export or a repair routine for unseen meshes.

**Why a polygon budget is insufficient.** Traveller and Relay project identically here. Relay fits the old host with two primitives on this pot, at the cost of material detail. Use Studio at the table and consider Relay where repeated objects share the view. The wheel preset named Traveller in the teaching example is a **cup**. The Traveller row above is a detail tier of the **pot**.

## The same room, the same seats

An archived, offline Red Chamber tour supplied the original room. We replaced the ewer, cup and saucer in an isolated copy, kept its offerings and compared four fixed camera poses. See [the fixture](CHECKS.md#rehearse-a-room-change) for the distinction between the room renderer and the separate pickup test.

| Quantity | Original service | Relay proposal |
| --- | ---: | ---: |
| Packed service GLB | 1,781,248 bytes | 600,336 bytes |
| Stored triangles | 32,212 | 14,944 |
| Submitted service triangles with placements | 146,504 | 68,448 |
| Service primitive submissions | 16 | 9 |
| Estimated decoded texture bytes with mips | 9,087,652 | 5,013,248 |
| Whole seat view, reported calls | 53 | 46 |
| Whole seat view, reported triangles | 320,528 | 242,472 |

The same difference of 7 calls and 78,056 submitted triangles appeared at the doorway, across the table, seated and by the service. The CPU on this cloud host was sufficient for modelling, offline path tracing and browser checks. Hardware frame pacing, visual quality on an actual headset and suitability for a live release remain open. The archive stayed offline.

## Use each tool where it helped

| Tool | Keep it for | Ask the next person to inspect |
| --- | --- | --- |
| A generated flat painting | The connected scene on the lamp silk | Place a seam in a quiet patch, read all four faces and test against the turning frame. [Prompt and review](art/PROMPT.md) |
| JavaScript + Node | The same cup kernel for interactive dragging and repeatable batch export | Decode a postcard through both paths. Compare actual bytes. |
| Python and NumPy | The first section, fluting, fitted openings and geometry fixtures | Compare against a measured profile and a contact plane. |
| Blender and Cycles | Lighting, macro studies, BVH intersection tests and the short film | Read back the export. Separate a beautiful plate from the interactive view. |
| Three.js, Rapier and Playwright | Real viewer input, view changes, placement and offline tests | Try the original controls with a small viewport, WebGL unavailable, and a file opened from disk. |
| Sound and FFmpeg | Original sound cues, score timing, encoding and decode checks | Listen across cuts and leave a rights record. Keep the game usable in silence. |

## The critic changed the work

Three passes moved from 8.3 to 8.8 to 9.2 overall in a qualitative, same-project review. The last pass recorded 9 for story, 9.5 for visual craft, 9.2 for making, 9.1 for navigation and 9.4 for transferring a creation. A made cup had to survive the story. The critic changed a belly from 99 to 134 mm, used plum on celadon and reached the ending with that cup. The invitation, the visible **Take to tea** action and a clearer next step after a pour were more valuable than another decorative control.

These are the impressions of one reviewer. The study and room comparisons had still-image review. The scores do not certify the film, the audio, a headset, browser performance or a campus deployment.
