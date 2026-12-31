# Render Dream films in GPU batches

[Kiln home](README.md) · [Example edit](FILM.md) · [Offline policy tests](check_policy.py)

## Start with Winson's decision

**Pause before rendering anything for a video.** This includes a proof frame, a clip under 10 seconds, a paid or free GPU job, and a repeat of an earlier job. Earlier general project access, a publication request, approval of another film and available credits do not authorize this batch. Keep the job at the proposal stage until Winson explicitly chooses the route and scope. No one needs to approve the already finished film again. Leave it finished.

Show one short proposal in the conversation. List each title, the reason it needs to move, who will watch it, the existing capture or still that might already suffice, and the duration, frame rate, frame count, resolution and samples. Name the files that would leave the workspace, proposed output location and any private content. For each route estimate setup, proof, render, transfer, credits or compute units, dollar equivalent and uncertainty. Mark prices unknown if you have no live quote. Offer to skip, defer, reuse existing footage, group approved jobs on Higgsfield, or prepare a private [Gemini handoff](GEMINI.md) for Winson to run in Colab. Include a spending ceiling and a stop condition.

> **Decision requested** — Here are the films and what each would show. Can existing footage do the job? Which items, if any, should proceed, by which route, and within what limit? Does approval cover only a proof, or both the proof and the finished batch?

- Silence leaves the jobs parked. Never infer approval from a general request to continue. A handoff request only authorizes preparing the materials. Connecting to a runtime, a test frame and the full job are separate actions unless the reply explicitly covers them together.
- Keep the approval tied to one batch and exact inputs. Stop and check again for a different job, upload destination, route, material settings change, rerun or cost overrun. If approval covers only the proof, copy it out and release the machine immediately. Ask before a later rental.
- Editing the plan, hashing an existing file, reading a receipt and preparing a local handoff require no rendering. A request to document the pipeline never authorizes a demonstration render.

## Record the decision outside Git

The example runners read a local `approval.json`. They enforce the recorded choice against a job and stage. They cannot verify consent or enforce billing limits. The operator must verify the actual reply, meter and remaining budget. Never invent an approval, include it in a package or reuse one on a different job. This **blocked** example deliberately cannot start work.

```json
{
  "approved": false,
  "decision": "",
  "route": "",
  "scope": "",
  "job": "",
  "limit": ""
}
```

After explicit approval only, record the dated decision reference, agreed budget and stop condition, the authorized stage (`proof`, `full` or `proof+full`), the route and the approved job fingerprint. Set `approved` to true only for that consent. Keep the reference short, without conversation text, credentials or private links. Remove the record after the batch or on revocation.

- For GPU, keep one record per extracted job beside `CHECKSUMS.txt`. The job is the SHA-256 of that manifest, printed by the packer. Set `DREAM_GPU_ROUTE` in the session to the selected `higgsfield` or `colab`. The batch checks every folder before beginning. A full pass also needs a valid matching proof. A Colab user can supply these fields interactively instead of writing a file by hand.
- A CPU proof for this example uses `build/approval.json` with route `cpu-still`, scope `proof` and job `crossing-still-90-640-5` for frame 90, 640 pixels wide, five samples. Check the chosen masters against the proposal. A still request cannot authorize animation. Do not use a series of proof requests to create a video.


## Decide before opening a renderer

| Deliverable | Route |
| --- | --- |
| Show the actual game, a walkthrough, or the tactile feel of a control | Capture real play. No second scene render. |
| One diagnostic still | A local proof needs approval. Skip it if the GPU proof is sufficient. |
| A single finished animation up to and including 10 seconds | After approval, an inexpensive CPU preview is allowed. Prefer GPU for costly shots, multiple clips or final delivery. |
| Longer than 10 seconds, unknown duration, or several ready shorts | Offer a Higgsfield batch or Winson's Colab handoff. No CPU animation pass or automatic fallback. |
| Edit existing footage, adjust titles or sound, compress, decode, check a file | Reuse the approved picture. CPU processing is fine for these tasks. |

Count all frames in the intended edit across cuts, using the exact rate. At 24 fps, frame count 240 is the boundary and 241 requires GPU. At 30000/1001 fps, 300 frames is already over. Include handles if they extend the job. Never restart a long render by dividing it into smaller ranges or stitching repeated proof stills. If a GPU rental drops, save available work and queue recovery for GPU.

For a new project call `cpu_window(total_frames, fps, first, stop)` from [render_policy.py](render_policy.py) before creating a CPU job. Read the total from the cut list, independently of the requested range. The helper accepts a single proof still. The two CPU command lines for the 48.5 s example therefore refuse every multi-frame request. Run `python3 -B check_policy.py` anywhere with Python. It uses no Blender, network or credits.

## Get the batch ready before renting

1. Give each film a fresh job folder. Write down the cut list, exact frame rate, resolution, samples, first proof frame and expected outputs. Verify rights and remove any unrelated or private material. Aim to spend paid minutes making pictures.
2. Pack textures in the Blender masters. Pin versions, stage cameras and lights, listen to the final mix, and check the font subsets, end card and shot order. Keep editable originals outside the rental. Use only trusted code and media. Keep access tokens and temporary links out of archives and Git.
3. For this example work in `dream/studio/kiln`. Follow [the setup](GUIDE.md#build-the-book) for the dependencies. Put both packed masters in `build/`. Use `Masters/kiln.blend` and `Masters/Ferry.blend` from the project kit, or produce them using [the still workflow](FILM.md#render-a-single-frame-before-the-reel). Prepare the approved audio and a fresh job ZIP.

```sh
python3 -B check_policy.py
python3 -B edit.py --out build/mix --mix-only
python3 -B gpu/pack.py --out build/Crossing-GPU.zip
unzip -t build/Crossing-GPU.zip
```

The default mix contains the effects. To supply a cleared final stereo mix use `--sound path/to/Sound.wav` on the pack command instead. The [packer](gpu/pack.py) checks the sample count and packages an explicit list of inputs, checksums and scripts. Keep the printed ZIP digest separately. Upload approved inputs before the meter starts where possible. This packer and the shot program are specific to this production. For a new film replace the staging, frame checks, edit and audio requirements together. The [batch driver](gpu/batch.sh) only needs the job contract below.

4. Confirm the current GPU, rate, billing increments, transfer rules, budget and stop procedure. Estimate the entire session, including setup, proof, all jobs, export and transfer. Use `rate × billed seconds / 3600` for a per-second tariff. Set an available provider time limit within the authorized budget, record the start balance and keep the stop control available. The scripts cannot reserve, monitor billing or terminate a rental.

## Use one rental

Continue only with explicit Higgsfield approval. Complete the decision records for the extracted folders, set `export DREAM_GPU_ROUTE=higgsfield`, and check the ceiling against the live rate. A Colab handoff follows [its own instructions](GEMINI.md).

Use a supported NVIDIA Blender environment. Record GPU, driver, Blender build and actual start of billing. Transfer `gpu/batch.sh` plus one ZIP per job. Check each ZIP against its independently saved digest, extract to separate empty directories and keep the originals. Check free space for the sum of outputs. This example needs room for 1,164 PNGs plus a rolling window of EXRs, the masters and the MP4.

```sh
nvidia-smi
df -h .
blender --version
ffmpeg -version
ffprobe -version
unzip -q Crossing-GPU.zip -d crossing
bash batch.sh proof crossing
# For multiple jobs pass all their directories on each command.
# bash batch.sh proof crossing another-short third-short
```

If the provider image lacks FFmpeg or FFprobe, install a trusted distribution package with H.264 and AAC support before proof. Select a specific Blender with `export BLENDER=/absolute/path/to/blender`. [Preparation](gpu/prepare.sh) checks hashes, Python packages and tools, and makes a GPU proof. The demo uses frame 90. Check `lamp.jpg`, the selected GPU in `output/proof.jsonl` and the actual device in `proof.log`. [The renderer](gpu/shoot.py) tries OptiX then CUDA, disables CPU devices and rechecks each shot. It uses single-layer RGB, half-float OpenEXR, GPU denoising and a persistent scene per shot. Correct the input or stop the rental on any unsupported device, missing texture, unexpected time or proof failure.

Only if approval includes the full batch and every proof passed, run the same directory list once.

```sh
bash batch.sh full crossing
# bash batch.sh full crossing another-short third-short
```

Each folder supplies `CHECKSUMS.txt`, `prepare.sh` to generate `proof.ok` covering the manifest and proof, and `run.sh full` to produce `movie/*.mp4` and `report.json`. Use absolute or relative folder paths on Linux. The driver checks every input first and runs folders in order. It exits at the first failure. An exit does **not** stop the meter. Use the provider's stop control on failure as well as success. Never pay for an idle machine while debugging offline.

## Copy out, stop and reconcile

- [Finishing](gpu/finish.py) grades and encodes in the rental, then checks the streams, duration, ordered frame log and full decode. Compare the first, middle and final frames, the sound and every cut. Save the MP4, report, proof, shot timings, settings, checksum and billing receipt. Do not mix stale frames or proofs from different source versions.
- Download and match the MP4 SHA-256 to the report. Stop the rental promptly, check that it actually ended and confirm the charge settled. Record request, ready, billed start, render start/end, transfer end, stop, **actual credits** and any subscription-equivalent estimate separately.
- Verify the downloaded copy using [the release checks](FILM.md#review-at-the-delivery-size). Deliver the GPU master and transcript. Archive the source and logs. Never finish a redundant CPU version.

## One measured production

On 31 December 2026, *The Last Crossing* used one L40S with Cycles OptiX, Blender 5.2.4, 1,164 frames at 1920 × 1080, 24 fps, 12 samples. Frame production took 331.90 s. With grading, titles and encoding the job took 385.81 s. Setup, proof and transfer brought the billed interval to 552.32 s. The promotional rate was 35.5 credits/hour. The actual settled charge was **5.45 credits**, about US$0.27 at US$59 per 1,200 credits. The same interval at 71 credits/hour would be about 10.89 credits. Rates, availability and render times change.

The original CPU attempt was stopped after 955 frames and over seven hours. The GPU run supplied **all** frames of the released film. These runs used different batching, Blender versions and denoising paths. The times describe one production. The reusable packaging and guard checks were added afterward and tested offline. No second paid run is required to adopt the workflow.
