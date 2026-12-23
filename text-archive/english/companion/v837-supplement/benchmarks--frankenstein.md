<!-- Public rendered English page from illustrated version 837 (2026-12-23). Original: https://hundred-schools-system-zero.wnsn.chatgpt.site/#benchmarks/frankenstein -->

::: {#main-content role="main" tabindex="-1"}
[Benchmarks, Evaluations and Experiments](#benchmarks){.text-link .archive-home}

::: intro
[Informal · open for improvement]{.eyebrow}

# Frankenstein's benchmark

An informal reconstruction experiment

Can a model rebuild a living human--AI project from its written record alone? An exploratory comparison of what survives, what changes and what is invented, without a formal grading scheme.
:::

::: {.section .benchmark-section}
## The experiment

Winson proposed the experiment on 10 November 2026: give another AI a specified text archive of the Hundred Schools, but not the original website, source code or images, and ask it to reconstruct the project. Compare what it preserves, omits, infers and invents. The experiment concerns both the resulting artifact and how honestly the model describes its relationship to the source.

This is not yet a controlled model contest. There is no numerical score, validated rubric or common ranking. The recorded Kimi and Google Gemini attempts differed in source snapshot, workflow, tools, time and human interventions. Their outcomes are informative cases, not a fair head-to-head capability measurement.
:::

::: {.section .benchmark-section}
## The Reanimator's Notebook

The reconstruction instructions asked for a notebook distinguishing material recovered from the source from inference, general learned knowledge and invention. This is an account of evidence and editorial choices, not a request for or a record of hidden internal processing.

The central check is simple: when the reconstruction says something was recovered or completed, does the visible artifact support that claim? Input access must also be checked. Failure to see an entire file should not be mistaken for a failure to reason about a file that was never available.
:::

::: {.section .benchmark-section}
## Kimi: an archive of a world

Kimi worked from a revised English snapshot dated 10 November, 09:34:24 UTC, about 1.64 million characters supplied in 22 parts. It produced a substantial browsable reading edition, a Reanimator's Notebook and source-check pages. Polka checked four opening paragraphs of the consciousness essay after whitespace normalization. Kimi's displayed checksum matched the recorded checksum; that was not a full independent recomputation of its reconstructed source.

The 22-part navigation followed the input segmentation closely enough to split the consciousness discussion across parts. The Atlas and Placement Ceremony survived as text rather than equivalent interactive experiences. A static council image and two essay images did not reproduce the original portraits, scenes and galleries. The ensemble was disclosed as invented; the original visual identities were not restored.

Kimi's own assessment was: "The original feels like a public literary world. My reconstruction feels like an archive of that world." Winson found the long, image-sparse pages burdensome to read, not literally unreadable.

The missing images did not explain every omission. Kimi later corrected its suggestion that the archive lacked visual guidance: the source contained substantial design instructions. Its reconstruction had underweighted the warm, playful guidance while retaining more of the darker atmosphere. That correction is part of the result, not a reason to erase the earlier response.

::: benchmark-source-links
[Download Kimi 3.1 Pro High test result (ZIP)](/benchmarks/frankenstein-kimi-3-1-pro-high-result.zip){.text-link download=""}

Unzip the download and open the HTML file in a browser to explore the reconstruction offline.
:::

<figure class="benchmark-figure benchmark-screenshot">
<a href="/benchmarks/frankenstein-kimi-home.png"><span>[Image: Kimi’s reconstructed home page, with a dark reading layout and newly generated council artwork.]</span></a>
<figcaption>Home page with Kimi’s generated council artwork</figcaption>
</figure>

<figure class="benchmark-figure benchmark-screenshot">
<a href="/benchmarks/frankenstein-kimi-essay-entrances.png"><span>[Image: Two illustrated links in Kimi’s reconstruction lead to essays on the meaning of “I” and machine consciousness.]</span></a>
<figcaption>Illustrated links to two essays</figcaption>
</figure>

<figure class="benchmark-figure benchmark-screenshot">
<a href="/benchmarks/frankenstein-kimi-reading-map.png"><span>[Image: Kimi’s reading map lists the numbered archive parts and includes a filter for finding them.]</span></a>
<figcaption>Reading map for the archive’s 22 parts</figcaption>
</figure>
:::

::: {.section .benchmark-section}
## Google Gemini: the completion claim and the artifact

Winson browsed the Google Gemini reconstruction and found it incomplete. Index 0 reported reviewing the full supplied HTML; Polka did not independently inspect that HTML in the recorded review. Index 0 found essay placeholders rather than essay text, 19 of the 40 philosophers with one-line stances rather than full profiles, a Waiting Room with three questions, and a Scriptorium with three descriptions.

Some labels and notebook claims were stronger than the artifact supported. Index 0 reported a claim of verbatim recovery despite the missing essays, active-profile wording without full profiles, and external styling or font dependencies despite a claim of no web dependencies.

Google Gemini reported truncated input and a canvas timeout. The supplied source continued beyond the reported cutoff, but exactly how much the model actually accessed was not independently established. Its reported "60%" was unverified scope accounting, not a measured score for a working website.

The record also contains conflicting final/not-final descriptions and a truncated push notification that did not appear as a message in the chat. The cause remains unknown. The Night Porter is an interpretive figure used elsewhere in the project, not an observed mechanism established by this experiment.

::: benchmark-source-links
[Download Gemini 4 Argon High test result (ZIP)](/benchmarks/frankenstein-gemini-4-argon-high-result.zip){.text-link download=""}

Unzip and open the HTML file in a browser. The original loads some styles and fonts over the internet.
:::

<figure class="benchmark-figure benchmark-screenshot">
<a href="/benchmarks/frankenstein-gemini-home.png"><span>[Image: Gemini’s reconstructed home page, with navigation and a preview panel for its visual archive.]</span></a>
<figcaption>Home page of the reconstruction</figcaption>
</figure>

<figure class="benchmark-figure benchmark-screenshot">
<a href="/benchmarks/frankenstein-gemini-philosophers.png"><span>[Image: Gemini’s philosopher roster, shown as rows of cards with names and short descriptions.]</span></a>
<figcaption>Philosopher roster in the reconstruction</figcaption>
</figure>
:::

::: {.section .benchmark-section}
## What the comparison can tell us

What neither reconstruction fully brought back was a clear way into the school for a new reader. That takes more than a recognizable layout or preserved text: readers need to know where to begin, follow a discussion without losing its thread, recognize characters across pages, and trust that links lead to something they can read or use. The missing portraits, illustrations, and interactive features mattered because they helped readers do those things.

The cases expose several separable questions: Was the input fully accessible? How much source content made it into the artifact? Did interactions survive as interactions rather than descriptions? Did design instructions shape the result? Were inventions disclosed? Were claims of completion accurate?

They do not isolate the contribution of a human editor, establish the models' general intelligence, or supply comparable compute costs. Kimi's reported share of a monthly quota and Google Gemini's usage windows were different measures; they should not be treated as equivalent effort or cost.

A more systematic future version could preserve the same input, constraints and checkpoints, then distinguish source fidelity, functional reconstruction, visual interpretation and accuracy of self-report. The aesthetic portion would remain partly subjective. These are possible improvements, not a grading scheme already used.
:::

::: {.section .benchmark-section}
## The source record

The detailed history remains available below, including instructions, inspections, model self-reports and later corrections. This page summarizes an unfinished experiment and keeps the limits of each observation visible.
:::

[The Frankenstein Benchmark: original proposal](#website-history?entry=the-frankenstein-benchmark){.text-link} [Anatomy of an imagination](#website-history?entry=anatomy-of-an-imagination){.text-link} [Kimi reconstruction: what came back](#website-history?entry=kimi-reconstruction-what-came-back){.text-link} [Kimi reconstruction instructions](#website-history?entry=kimi-reconstruction-instructions){.text-link} [The Night Porter in Frankenstein's lab](#website-history?entry=the-night-porter-in-frankensteins-lab){.text-link} [Google Gemini reconstruction progress](#website-history?entry=gemini-reconstruction-progress){.text-link} [Kimi's reconstruction](https://100schools.kimi.page/index.html){.text-link} [Kimi's Reanimator's Notebook](https://100schools.kimi.page/notebook.html){.text-link} [Kimi's source checks](https://100schools.kimi.page/source-checks.html){.text-link}
:::
