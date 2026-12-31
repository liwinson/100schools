# The last crossing

[Kiln home](README.md) · [Build the objects](GUIDE.md) · [Controls and evidence](CHECKS.md)

![Light passing through the painted silk of the lantern](images/crossing.jpg)

A 48.5-second, seven-shot short built around one visual rhyme. On the silk a figure has a red umbrella. Cut to blue and white porcelain and the umbrella is still there. The camera can leave the traveller behind because the table is already waiting.

## Plan the cut first

Use one frame clock throughout. The end of each range below is inclusive. Our edit is 1,164 frames at exactly 24 frames per second. [The blocking](crossing.py) drives transforms, joints, camera and focus. [The editor](edit.py) sets the titles, effects and final timing. If you change the cut list, change both and re-spot the sounds.

| Frames | Intention | Read this part of the object |
| --- | --- | --- |
| 0–187 | A folded handle comes up, a lantern warms | Leave quiet space to the left for the title. Check the tassels. |
| 188–388 | Move down a window toward the crossing | Keep amber light in the silk. End close enough to see the human scale. |
| 389–570 | Meet the same traveller on the flask | The new material is the surprise. Turn it until we see the vacant boat. |
| 571–756 | A crane rises with the bronze lid, then settles | Lift the child with the correct pivot. Bring the glaze and metal back into contact. |
| 757–871 | A raised plum branch catches light | Use slow parallax to distinguish the relief from a drawn line. |
| 872–1,017 | Pour and let the last drops go | Follow the spout, watch the liquid plane rise and check the cut-off. |
| 1,018–1,163 | Pull back to show the place set at the table | Let the image recede before the line from Old Null. |

This is an offline Blender film. The interactive work uses the same geometry in a WebGL viewer. A Cycles frame is a lighting reference, with no implication for a headset frame time.

## Render a single frame before the reel

**Ask Winson first.** Follow [the decision step](GPU.md#start-with-winsons-decision) and [record the decision](GPU.md#record-the-decision-outside-git) before even a preview. The following commands describe an approved job. Skip them when preparing a handoff from existing files.

In a clean copy follow the [regular setup](GUIDE.md#build-the-book). Use the Linux x86-64 reference toolchain. Make sure `ffmpeg` with libx264 and AAC, `ffprobe` and Blender 4.3.2 are on PATH. Our denoiser binding uses the pinned package's native library. Use this path only for an isolated still. The full film requires the [GPU workflow](GPU.md).

```sh
python -m pip install -r requirements-cinema.txt
python -B run.py table --draft --threads 4
python -Bu camera.py --width 640 --samples 5 --threads 4 --size 1 --first 90 --stop 91 --out test-reel
python -B edit.py --frames build/test-reel --out build/test-print --proof 90
python -B edit.py --out build/test-print --mix-only
```

Open `build/test-print/proof-0090.png`. The title should read clearly to the left of the light. Listen to `build/test-print/Sound.wav`. Without a score the first part intentionally has silence. Check the lid around 31.5 seconds and a soft final bead around 41.58 seconds. The continuous pour should be silent.

Use the GPU master to check both sides of each cut. The stop value is exclusive. Switch to a new `--out` for any change to width, samples, sources or masters. The table build produces `build/kiln.blend` and `build/Ferry.blend` from the GLBs. The separate kit copies of the masters can go directly in `build/` in a fresh source copy.

## Budget the reel on a GPU

**Ask Winson first, even for a preview.** Show the video list, purpose, lengths, route and estimated cost. Wait for explicit approval before rendering, uploading jobs or starting a GPU session. Over 10 seconds always requires GPU. Offer one Higgsfield batch or a Colab package Winson can give Gemini. [Decision and batch workflow](GPU.md).

This edit is 48.5 seconds. Only a still is available through [the CPU proof runner](camera.py) or the direct CLI in [crossing.py](crossing.py). The finished film used one L40S rental, including all seven shots, at a settled cost of **5.45 credits**. The partial CPU attempt was cancelled. Keep the GPU print as the master.

Pack once with [gpu/pack.py](gpu/pack.py). Proof, render and verify on the GPU rental following [the batch instructions](GPU.md#use-one-rental). Copy the checked MP4 to `build/cinema/The-Last-Crossing.mp4` for the local release checks below.

## Sound and titles

The open build includes the three original effects in [art](art). The private viewing edition also uses an original guqin and xiao score. The source score is not required to run the editor. For your own cleared 48.5-second stereo PCM WAV at 48 kHz, use `--score /path/to/score.wav`. Begin with `--mix-only`, listen for clipping and check loudness. The gain envelope was made for one particular cue.

For the reference cue `--tempo stretch` delays the entrance of the flute to the cut at 389 while preserving pitch. That setting requires an FFmpeg build with the `rubberband` filter. The score continues through the pour. A single filtered note from the tail of the rain drop lands with the very last bead. Retain enough quiet after the final drop for the closing line.

The title font can load from `KILN_FONTS` as in [the regular setup](GUIDE.md#trouble-on-a-fresh-machine), or from the packaged renamed WOFF subsets via fontTools. Proof the quotation marks and the descending letters in “crossing” before printing the whole film.

## Review at the delivery size

Watch a low-resolution assembly for timing, then check the real print at 100% and again at phone size. Look for changes in denoising across adjacent frames, pops at the spout, a hidden guest, texture seams and text safe area. Listen in stereo and mono. Check frame count, playback start, duration and the ending after downloading the actual file.

```sh
ffprobe -v error -show_entries stream=codec_name,pix_fmt,width,height,sample_rate,channels,nb_frames,r_frame_rate,duration -of json build/cinema/The-Last-Crossing.mp4
ffmpeg -v error -xerror -i build/cinema/The-Last-Crossing.mp4 -f null -
ffmpeg -hide_banner -i build/cinema/The-Last-Crossing.mp4 -af ebur128=peak=true -f null -
```

Ship a small viewing copy, a descriptive transcript, the recipe and a checksum. Leave large working negatives in the maker's archive, out of source control.
