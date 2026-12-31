# The Red Chamber · Hundred Schools Dream

> **Ask Winson first, even for a preview.** Show the video list, purpose, lengths, route and estimated cost. Wait for explicit approval before rendering, uploading jobs or starting a GPU session. Over 10 seconds always requires GPU. Offer one Higgsfield batch or a Colab package Winson can give Gemini. [Decision and batch workflow](kiln/GPU.md).

[Walk the campus](https://dream.hundredschools.org/) · [Player guide](campus/PLAY.md) · [Find all 46 residents](campus/companions/WALK.md) · [Blender and resident guide](campus/companions/RESTART.md) · [Update the Library](library/README.md) · [Build and test](campus/BUILD.md) · [Tea House studio](WORKFLOW.md) · [Make a cup with Old Null](campus/PLAY.md#make-a-cup-with-old-null) · [Kiln workbench](kiln/README.md)

[Browse the 14-page field guide](https://github.com/liwinson/100schools/blob/ec86ef755dfdcda1111c60a5e4dc8326099ee168/dream/studio/build/Who-Lives-at-the-School.pdf) · [Download the PDF](https://raw.githubusercontent.com/liwinson/100schools/ec86ef755dfdcda1111c60a5e4dc8326099ee168/dream/studio/build/Who-Lives-at-the-School.pdf)

Dream opens at the south gate. Walk straight through the Atrium and the Signpost will point you to the Quadrangle. The Library faces the Teaching & Commons Hall across the lawn. Through the Tea House, a two-seat gallery looks onto the pond.

Use **Watch the rally** to join Sunny, Mammothy and Lionel by the volleyball net. Choose **Find a character** for a closer encounter. The painted residents answer two questions each. Sit on cushion 3 in the Tea House and open the book beside your bowl. Make a cup, choose **Take to tea** and **Serve & return**, and Old Null will fill it for you.

Select **Map** to travel, **L** to read or **Chat** to join the public gathering. In immersive VR, press **X** to open the folio. **Meeting** opens the existing Tea House service with its normal access rules. See [how the two conversations work](campus/PLAY.md#two-different-conversations).

[![Residents around the School](https://github.com/liwinson/100schools/blob/ec86ef755dfdcda1111c60a5e4dc8326099ee168/dream/studio/build/cast-views/all-faces.jpg)](campus/companions/WALK.md)

[![Tea House comparison, Library, Teaching and Commons and the new pond gallery](campus/proof/rooms.jpg)](campus/proof/rooms.jpg)

[All the other interiors](campus/proof/wings.jpg) · [Walk the mountain paths](campus/proof/grounds.jpg) · [Approved illustrated map](site/campus-v7.png)

## Working on Dream

The integrated branch is [dream/campus-companions](https://github.com/liwinson/100schools/tree/dream/campus-companions/dream/studio). Start from this branch for changes to Dream. The ordinary [Tea House](https://tea.hundredschools.org/?plain=1) and its meeting history remain separate.

| Goal | Starting point |
|---|---|
| Make or revise a resident | [Character studio](campus/companions/RESTART.md), [sources and dialogue](campus/cast.js) and [Blender build](tools/cast/build.py) |
| Put a book on several desks | [Publication steps](library/README.md) and the [textbook list](library/textbooks.json) |
| Make an interactive room | [Room definitions](academy/places.js), [public thresholds](campus/portals.js) and [interior movement](academy/motion.js) |
| Change a path, hill or view | [Outdoor movement in Blood](campus/blood/grounds.blood), [elevations](campus/topography.js) and [route checks](campus/routes.mjs) |
| Adjust a sign or the map | [Inscriptions](academy/tablets.js), [entry symbol](academy/threshold.js) and [map overlay](academy/map.js) |
| Make a 3D prop, playable story or short film | [A cup for the crossing](kiln/README.md) · [First object](kiln/GUIDE.md) · [Tool trials](kiln/RESULTS.md) |
| Work on the Tea House | [Original studio guide](WORKFLOW.md), [floor in Blood](blood/world.blood) and [pond gallery](academy/passage.js) |
| Change guest behaviour | [Visitor controls](social/window.js), [volatile chat](social/guest-room.mjs) and [hearing distances](social/near.mjs) |
| Verify the current release | [Build and release checks](campus/BUILD.md) and [deployment record](campus/published-companions.json) · [Pottery release](campus/BUILD.md#a-cup-for-the-crossing) · [Residents](campus/companions/RELEASE.md) |

The screenshots are captured in Chromium. Check actual controller reach, stereo scale, negotiated refresh, audio and sustained performance on a physical headset before drawing hardware conclusions.
