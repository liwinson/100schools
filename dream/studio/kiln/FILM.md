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

In a clean copy follow the [regular setup](GUIDE.md#build-the-book). Use the Linux x86-64 reference toolchain. Make sure `ffmpeg` with libx264 and AAC, `ffprobe` and Blender 4.3.2 are on PATH. Our denoiser binding uses the pinned package's native library. Check the wheel and CPU compatibility before committing a long run.

```sh
python -m pip install -r requirements-cinema.txt
python -B run.py table --draft --threads 4
python -Bu camera.py --width 640 --samples 5 --threads 4 --size 1 --first 90 --stop 91 --out test-reel
python -B edit.py --frames build/test-reel --out build/test-print --proof 90
python -B edit.py --out build/test-print --mix-only
```

Open `build/test-print/proof-0090.png`. The title should read clearly to the left of the light. Listen to `build/test-print/Sound.wav`. Without a score the first part intentionally has silence. Check the lid around 31.5 seconds and a soft final bead around 41.58 seconds. The continuous pour should be silent.

Use the same short command with individual frames near both sides of each cut. The stop value is exclusive. Switch to a new `--out` for any change to width, samples, sources or masters. The table build produces `build/kiln.blend` and `build/Ferry.blend` from the GLBs. The separate kit copies of the masters can go directly in `build/` in a fresh source copy.

## Budget the reel on a GPU

Run one proof first. The default range in [camera.py](camera.py) now stops after one frame. The original 1,164-frame edition used CPU Cycles at 1,920 × 1,080 with 12 samples and batches of five. It took hours. For a new movie use a Blender GPU worker. Keep local CPU use to short proofs, editing and checks.

Before renting, confirm the current rate, billing increment, storage and transfer costs with the owner. The reference scripts were validated on CPU. On the GPU host explicitly select a compatible Cycles backend and device in the renderer and confirm the log shows that device in use. Keep the same masters and passes. Compare a close shot, a wide shot and the stream against the proofs. Time a few frames in each before committing the full range. Include upload, startup, denoising, retrieval and any billed idle time in the estimate. Watch for silent CPU fallback.

Use an even width divisible by 32 for a 16:9 yuv420p image. Budget for the PNGs, the largest group of multilayer EXRs, the movie and a backup. Save the manifest and numbered PNGs to durable storage. Once the verified frames are in `build/negative/`, finish with

```sh
python -B edit.py --proof 90 388 389 756 996 1110
python -Bu edit.py --threads 6
```

1. [camera.py](camera.py) records width, samples and hashes of both master files and both rendering scripts in `build/negative/film.json`. Keep the manifest and the exact masters when moving a job. Recreating a visually identical Blender file can change its binary hash.
2. [crossing.py](crossing.py) renders the real objects and the staged liquid mesh in Blender Cycles. Frames use fixed shot timing. Inspect `camera.log` if a batch stops.
3. [develop.py](develop.py) reads the EXR passes, uses normal and albedo guides for CPU denoising and applies the photographic finish. The runner checks each temporary PNG before moving it into place. Keep EXRs with `--keep-exr` only if there is sufficient disk. A run with `--raw` needs its **own** directory.
4. Resume a sound run with the same command. Existing PNGs are checked and skipped. If a crash left a corrupt intermediate, move that specific file aside and rerun. Never erase a manifest to blend two incompatible sequences. Version the tools, colour settings and Blender executable alongside it.
5. The final edit accepts exactly the expected numbered frames. It writes a temporary H.264/yuv420p and stereo AAC file, moves the playback header to the front and checks the streams and decode before handing off `build/cinema/The-Last-Crossing.mp4`. Use `--opening` for a separate 12-second preview once the first 288 frames exist.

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
