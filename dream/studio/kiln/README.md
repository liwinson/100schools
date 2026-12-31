# A cup for the crossing

> **Ask Winson first, even for a preview.** Show the video list, purpose, lengths, route and estimated cost. Wait for explicit approval before rendering, uploading jobs or starting a GPU session. Over 10 seconds always requires GPU. Offer one Higgsfield batch or a Colab package Winson can give Gemini. [Decision and batch workflow](GPU.md).

[Play in Dream](https://dream.hundredschools.org/) · [Find the book and make a cup](../campus/PLAY.md#make-a-cup-with-old-null) · [Connect a reviewed edition](../campus/BUILD.md#the-book-on-the-long-table)

A playable story in **The Red Chamber**, with an offline edition and an open workbench. The last ferry is late. A painted umbrella, a lantern and a place at Old Null’s table tell you who is missing. You can make the cup that appears in the ending.

![Eight objects on a celadon tabletop, including a white bird on a pierced brass censer](images/service.jpg)

[First object and handoff](GUIDE.md) · [Measurements and tool choices](RESULTS.md) · [Release checks](CHECKS.md) · [The ferryman’s lantern](LANTERN.md) · [Making the film](FILM.md) · [Dream studio](../README.md)

## Make something before installing a toolchain

From this directory, with a current Node.js (tested on 24.24), run

```sh
node throw.mjs 0Q6W-4YSX-MFA4 build/Traveller.glb
node check_throw.mjs
```

Open `build/Traveller.glb` in a glTF viewer or import it in Blender. A small eight-fluted porcelain cup should stand upright on its foot. Beside it is an editable [recipe](examples/Traveller.json). Change `"belly": 99` to `"belly": 114` in your local copy and use a new name.

```sh
node throw.mjs build/Traveller.json build/Second.glb
```

The CLI uses Node built-ins and [four shipped wraps](art/wrap). It needs no package install, server, GPU or model credits. The [portable subset](GUIDE.md#take-the-wheel-into-another-project) works outside Dream.

## Pick a way in

| I want to | Start here | What I should have at the end |
| --- | --- | --- |
| Build and play the story | [Build the book](GUIDE.md#build-the-book) | `build/Crossing.html`. Download or copy locally and open in a modern desktop browser. |
| Make a new type of vessel | [Draw the wall](GUIDE.md#draw-the-wall) | A hollow prop with a footprint, an inside and a reproducible check |
| Make an object tell a story | [Lantern](LANTERN.md) | A folding lamp with four windows, eight birds and independent clearance tests |
| Decide whether to generate a mesh | [Two paid trials](RESULTS.md#one-input-two-paid-trials) | The tradeoffs of a fixed time and credit budget, including underside repairs |
| Get a prop into a shared room | [Room rehearsal](CHECKS.md#rehearse-a-room-change) | A comparison at the same seats and a list of contracts to preserve |
| Make a short film | [The last crossing](FILM.md) | A restartable sequence and a sound edit using the same objects |

![The potter’s wheel with the Traveller cup and its profile controls](images/wheel.jpg)

## Play once before making changes

1. Choose **Make a cup**. Pull a point on the profile or change the glaze. Try Undo. Save a postcard before refreshing.
2. Choose **Take to tea**. A tall vase makes a poor drinking cup. The wheel offers to fit a cup for you, and you decide whether to do it.
3. At the table, accept the invitation below the pour button. Follow the red umbrella. Come back to the wheel to see your work again.
4. Give a friend the postcard and a copy of the book. They can use the original PNG or the short code printed on it. A screenshot keeps the visible code even when a messaging app drops the metadata.

The standalone file remembers your visit in that tab until reload. The ordinary build works without any private room archive, vendor mesh or hosted service. The research edition adds optional comparisons made with those inputs. Neither build publishes changes to Dream, contacts a meeting service or adds a campus location.

**For the next contributor** — start in a fresh directory. Preserve the input and change one contract at a time. Leave the recipe, the output, the [evidence](CHECKS.md) and the first thing you could not test.
