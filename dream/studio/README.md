# Hundred Schools · Dream

[Walk the campus](https://dream.hundredschools.org/) · [Player guide](campus/PLAY.md) · [Update the Library](library/README.md) · [Build and test](campus/BUILD.md) · [Tea House studio](WORKFLOW.md)

Dream opens at the south gate. Walk straight through the Atrium and the Signpost will point you to the Quadrangle. The Library faces the Teaching & Commons Hall across the lawn. Through the Tea House, a two-seat gallery looks onto the pond.

Select **Map** to travel, **L** to read or **Chat** to join the public gathering. In immersive VR, press **X** to open the folio. **Meeting** opens the existing Tea House service with its normal access rules. See [how the two conversations work](campus/PLAY.md#two-different-conversations).

[![Tea House comparison, Library, Teaching and Commons and the new pond gallery](campus/proof/rooms.jpg)](campus/proof/rooms.jpg)

[All the other interiors](campus/proof/wings.jpg) · [Walk the mountain paths](campus/proof/grounds.jpg) · [Approved illustrated map](site/campus-v7.png)

## Working on Dream

The integrated branch is [dream/mountain-school](https://github.com/liwinson/100schools/tree/dream/mountain-school/dream/studio). Start from this branch for changes to Dream. The ordinary [Tea House](https://tea.hundredschools.org/?plain=1) and its meeting history remain separate.

| Goal | Starting point |
|---|---|
| Put a book on several desks | [Publication steps](library/README.md) and the [textbook list](library/textbooks.json) |
| Make an interactive room | [Room definitions](academy/places.js), [public thresholds](campus/portals.js) and [interior movement](academy/motion.js) |
| Change a path, hill or view | [Outdoor movement in Blood](campus/blood/grounds.blood), [elevations](campus/topography.js) and [route checks](campus/routes.mjs) |
| Adjust a sign or the map | [Inscriptions](academy/tablets.js), [entry symbol](academy/threshold.js) and [map overlay](academy/map.js) |
| Work on the Tea House | [Original studio guide](WORKFLOW.md), [floor in Blood](blood/world.blood) and [pond gallery](academy/passage.js) |
| Change guest behaviour | [Visitor controls](social/window.js), [volatile chat](social/guest-room.mjs) and [hearing distances](social/near.mjs) |
| Verify the current release | [Build and release checks](campus/BUILD.md) and [deployment record](campus/published.json) |

The screenshots are captured in Chromium. Check actual controller reach, stereo scale, negotiated refresh, audio and sustained performance on a physical headset before drawing hardware conclusions.
