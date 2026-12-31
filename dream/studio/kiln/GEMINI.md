# Hand a GPU batch to Winson for Gemini in Colab

[Approval and routing](GPU.md) · [Film example](FILM.md)

**Prepare only.** A handoff does not authorize a render, upload to a model, paid reservation, subscription upgrade, or Colab connection. Wait for Winson's choice before any proof or production work. If he chooses to run it himself, stop at the verified handoff.

## Give him three files

1. A short plain-text note for Gemini, including the approved scope or **pending**, the ordered list, frame totals, expected output, both SHA-256 values, stop rules and which files to download.
2. A private `.ipynb` with no outputs, no credentials, no automatic Drive mount and a separate opt-in for proof and full production. Validate syntax and notebook format without connecting to a runtime.
3. A trusted project ZIP per film. Include packed assets, permitted sound, script sources, job manifest and checksums. No temporary access URLs, meeting data, approval records or provider keys.

For the seven-shot example, run these two packaging steps from `dream/studio/kiln` after gathering **existing** masters and a cleared mix. These commands only read, package and validate files.

```sh
python3 -B gpu/pack.py --sound /path/to/Sound.wav --out build/Crossing-GPU.zip
python3 -B gpu/colab.py build/Crossing-GPU.zip --out build/handoff
```

The script generates the note and notebook. Attach the original ZIP beside them. For several films make a folder per job and a single index listing the queued order, approved subset and total limit. Prepare each job's own proof and output checks. The example notebook is for one film. Run approved jobs serially within the same runtime where feasible, with separate directories and checkpoints. Stop if the remaining runtime, disk or compute units cannot cover the next job.

## Suggested note to Gemini

> Review this handoff before doing anything. Explain what the proposed film is for and whether existing footage would do. List the files, duration, device requirements, uploads, available GPU rate and remaining units. Do not connect to a runtime, upload the ZIP, render a preview or run the whole notebook until I explicitly choose. Keep the approval switches off. If I authorize only a proof, show it, download it, and stop. Use a GPU in Colab with no CPU rendering fallback. Verify the exact ZIP and manifest. Do not change the job, scope, budget or platform. Ask me before any change. Report actual time and unit use. Save outputs and disconnect.

Use Gemini **in Colab** to help operate the reviewed notebook. Ordinary Gemini chat cannot guarantee access to a GPU runtime. Availability, unit charges, runtime lifetime and hardware vary. Check [Colab's FAQ](https://research.google.com/colaboratory/faq.html) and the meter in that account. Record the starting and ending units separately from Higgsfield credits. Do not assume a subscription includes unlimited time. If the runtime lacks a supported GPU or needs an unapproved upgrade, leave the job queued.

Never put member materials into an external prompt. Keep assets in the approved storage location. Give Gemini the text instructions and inspect the notebook source first. Use the runtime's file chooser for the approved package only. Before ending the session, download the movie, timing report, proof and hashes. Verify the downloaded copies. Use **Runtime → Disconnect and delete runtime** and check the session ended.
