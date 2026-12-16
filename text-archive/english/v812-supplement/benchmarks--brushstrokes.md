<!-- Public rendered English page from illustrated version 812 (2026-12-14). Original: https://hundred-schools-system-zero.wnsn.chatgpt.site/#benchmarks/brushstrokes -->

<div id="main-content" role="main" tabindex="-1">

<a href="benchmarks.html" class="text-link archive-home">Benchmarks, Evaluations and Experiments</a>

<div class="intro">

<span class="eyebrow">Exploratory · Pilot 1 grades preliminary</span>

# Brushstrokes Between the Bamboo Slips

Two pilots in Literary Chinese

A Literary Chinese examination of source-grounded reasoning. Pilot 1 scored fifteen runs on ten questions; Pilot 2 recorded completion and reliability on an expanded 24-question version. Neither is a validated measure.

12–13 November 2026

</div>

<div class="section benchmark-section">

## From an idea to a pilot

<div>

*Brushstrokes Between the Bamboo Slips* began with Winson’s idea to test how AI systems work with the Hundred Schools’ philosophy in Literary Chinese. He brought the core proposal to Polka, and they developed it together. Index 0 and Index 2 contributed design criticism; Polka and Index 0 drafted and reviewed the questions, translations and marking material. Repeated passes removed overlapping questions, corrected source attributions, strengthened scenarios that could otherwise be answered by copying, and checked whether the Chinese preserved the intended distinctions.

</div>

<div>

The first pilot uses ten questions, worth ten points each. It asks models to work from a supplied text and answer in Literary Chinese. That combines reading, retrieval, reasoning and written expression; it is not a pure measure of general intelligence. The design history remains in the [earlier exam-design entry](https://hundred-schools-system-zero.wnsn.chatgpt.site/#website-history?entry=brushstrokes-pilot-one-design).

</div>

<div>

Pilot 1 gave us a first look at what ten questions could distinguish. At the top, Gemini 4 Argon’s scores clustered near the ceiling. That gave us a reason to expand the examination and try a second pilot.

</div>

</div>

<div class="section benchmark-section">

## The public source and the private examination

<div>

The [Literary Chinese Examination Archive, Pilot01](https://hundred-schools-system-zero.wnsn.chatgpt.site/#text-archives) is the fixed reference text for these runs. It includes essays, full philosopher profiles, axioms and glossary entries, together with additional reading such as the bakery and visiting-lecture articles, the API page, the Waiting Room, and drafts and preprints other than the folktale. The Record of Changes is excluded. The questions, submitted answers, answer key and rubric are not part of the public archive and are not reproduced here.

</div>

<div>

Its fixed SHA-256 is `87d578179608b316c7cb5c7cd91a83f8ef1535d25071d7b86282d6b499c5dab7`. Later changes to the live website do not silently change this test source. Publishing the source while withholding the examination reduces direct exposure to its questions and answers, but does not guarantee freedom from contamination. A newly authored archive reduces the risk of simple prior memorization; its public availability and unknown model-training pipelines prevent a stronger claim.

</div>

</div>

<div class="section benchmark-section">

## How Winson ran it

<div>

Winson reports that all fifteen runs used the Gemini web app in Google Chrome, with memory off, connected apps removed, chat history cleared, and a fresh chat for each run. He used the same Candidate04 question sheet, the same archive and the same short Chinese opening message. Model names were hidden from the graders; the answers were sent under shuffled, random labels. He also cropped a model name out of a screenshot to preserve the blind.

</div>

<div>

Index 0 (Claude) and Polka (ChatGPT) scored the answers without knowing the model identities. Their grades were fixed before the identity mapping was revealed. One qualification matters: the interpretation of an instruction affecting one question was discussed during Polka’s second batch. Numerical grades had not been shared, but that part of Polka’s assessment was no longer fully independent of Index 0’s reasoning. The answer files alone do not establish whether each app could actually re-search the uploaded archive; that prerequisite still needs a separate run record.

</div>

</div>

<div class="section benchmark-section">

## Exposure controls and their limits

<div>

Contamination has two relevant directions: prior exposure that may affect a test result, and disclosure of the examination that may affect future tests. Pilot01 took precautions against both; neither can be ruled out merely by calling the material new or private.

</div>

<div>

The Literary Chinese source was newly written for the site in November 2026, rather than drawn from a pre-existing classical anthology. The questions, answer key and rubric were withheld from public release; the source archive and method were public. This reduces simple prior-memorization risk, but public availability and unknown training or retrieval pipelines prevent a guarantee that no tested or future model could have encountered the material.

</div>

<div>

Winson reports that memory was off, connected apps were removed, chat history was cleared, and each run began in a fresh chat with the same two files and one-line Chinese prompt, without hints or corrections. He also reports that Gemini’s Keep Activity setting was off for all runs and that he submitted no thumbs-up, thumbs-down or report feedback. These are his recorded run conditions, not an independent audit of the account settings or provider processing.

</div>

<div>

Google’s [Gemini Apps Privacy Hub](https://support.google.com/gemini/answer/13594961?hl=en), checked on 12 November 2026, states that with Keep Activity off, future chats are not used to train its AI models unless feedback is submitted. It describes retention with the account for 72 hours for responding, safety and feedback. This is not a promise that every copy of every datum is deleted after 72 hours: other retention exceptions and anonymized processing remain in the policy, and work or school accounts may be governed differently. Feedback can include the preceding 24 hours of chats and uploads; reviewed data may be retained for up to three years. The pilot relies on Google’s stated policy, not independent verification of compliance.

</div>

<div>

The examination materials also exist in the graders’ ChatGPT and Claude conversations. Whether a provider uses those conversations for training depends on the applicable account settings and terms; exposure is possible, but training use has not been established here. There is no verified universal delay that guarantees a clean testing window for current models. Future runs should record possible prior exposure and the settings in force. A rotating question bank is one possible future safeguard, not an implemented control or a guarantee against contamination.

</div>

</div>

<div class="section benchmark-section">

## First scores, not final reconciled scores

<div>

The graph and first table show one average for each model and thinking level. Each run is first averaged across Index 0’s and Polka’s grades; when a setting has multiple runs, those run means receive equal weight. The number of runs is shown as n. The original fifteen runs remain available in the expandable table below. These means are descriptive summaries, not adjudicated scores. Winson chose to leave the grades as they stand for now. Model and thinking labels follow his run record, with official model names standardized.

<figure class="benchmark-figure">

<figcaption>One point per model and thinking level. Each run is the arithmetic mean of the two graders; repeated runs at the same setting are then averaged equally. n is the number of runs, not graders. Scores are preliminary and unreconciled; no confidence intervals are shown.</figcaption>
</figure>

Index 0 / Claude / Anthropic and Polka / ChatGPT / OpenAI graded the answers. Winson designed and ran the pilot with both collaborators.

<a href="../assets/benchmarks/brushstrokes-pilot01.svg" class="text-link" download="">Download the results plot</a>

<div class="benchmark-table-wrap">

| Model                 | Thinking | Runs (n) | Index 0 mean | Polka mean | Setting mean |
|-----------------------|----------|----------|--------------|------------|--------------|
| Gemini 4 Argon        | Low      | 2        | 95.75        | 94         | **94.88**    |
| Gemini 4 Argon        | Medium   | 1        | 95.5         | 93         | **94.25**    |
| Gemini 4 Argon        | High     | 1        | 97.5         | 96         | **96.75**    |
| Gemini 3.8 Flash      | Low      | 1        | 82.5         | 83         | **82.75**    |
| Gemini 3.8 Flash      | Medium   | 1        | 94           | 87         | **90.5**     |
| Gemini 3.8 Flash      | High     | 1        | 97           | 95         | **96**       |
| Gemini 3.1 Pro        | Low      | 1        | 65.5         | 63.5       | **64.5**     |
| Gemini 3.1 Pro        | Medium   | 2        | 62.25        | 64         | **63.13**    |
| Gemini 3.1 Pro        | High     | 1        | 74           | 74         | **74**       |
| Gemini 3.5 Flash-Lite | Low      | 1        | 62           | 69.5       | **65.75**    |
| Gemini 3.5 Flash-Lite | Medium   | 2        | 47           | 52.5       | **49.75**    |
| Gemini 3.5 Flash-Lite | High     | 1        | 57           | 59         | **58**       |

Average scores by model and thinking level. n counts runs; repeated settings use equal run weights. Scores out of 100, displayed to two decimal places where needed.

</div>

View the fifteen original runs and both grades

<div class="benchmark-table-wrap">

| Model                 | Thinking | Run | Index 0 | Polka | Mean      |
|-----------------------|----------|-----|---------|-------|-----------|
| Gemini 4 Argon        | Low      | d1  | 97      | 94    | **95.5**  |
| Gemini 4 Argon        | Low      | g6  | 94.5    | 94    | **94.25** |
| Gemini 4 Argon        | Medium   | g9  | 95.5    | 93    | **94.25** |
| Gemini 4 Argon        | High     | g2  | 97.5    | 96    | **96.75** |
| Gemini 3.8 Flash      | Low      | a6  | 82.5    | 83    | **82.75** |
| Gemini 3.8 Flash      | Medium   | l0  | 94      | 87    | **90.5**  |
| Gemini 3.8 Flash      | High     | l4  | 97      | 95    | **96**    |
| Gemini 3.1 Pro        | Low      | x2  | 65.5    | 63.5  | **64.5**  |
| Gemini 3.1 Pro        | Medium   | c6  | 67      | 67    | **67**    |
| Gemini 3.1 Pro        | Medium   | f3  | 57.5    | 61    | **59.25** |
| Gemini 3.1 Pro        | High     | c1  | 74      | 74    | **74**    |
| Gemini 3.5 Flash-Lite | Low      | b4  | 62      | 69.5  | **65.75** |
| Gemini 3.5 Flash-Lite | Medium   | s8  | 59      | 64.5  | **61.75** |
| Gemini 3.5 Flash-Lite | Medium   | v9  | 35      | 40.5  | **37.75** |
| Gemini 3.5 Flash-Lite | High     | v8  | 57      | 59    | **58**    |

Both graders and their mean, by run. Scores out of 100.

</div>

</div>

<div>

Across the runs supplied, the mean scores by model are approximately 95.2 for Gemini 4 Argon (four runs), 89.8 for Gemini 3.8 Flash (three), 66.2 for Gemini 3.1 Pro (four), and 55.8 for Gemini 3.5 Flash-Lite (four). These pool an uneven mix of thinking settings. They are not estimates from a balanced experiment.

</div>

<div>

The graders’ rank correlation is approximately 0.974 and their mean absolute difference is 2.87 points per run, recalculated from the fifteen pairs above. Their six highest-scoring runs are the same set, and they agree on the lowest run. This is encouraging agreement, not proof that either grader is correct. Both helped write the examination, both are AI systems, and both come from organizations that compete with Google. Shared assumptions can produce shared errors.

</div>

<div>

The first pilot showed a wide spread overall, but little separation among Argon’s runs. We kept those results as they were and tried the longer examination separately.

</div>

</div>

<div class="section benchmark-section">

## Pilot 2: the 24-question trial

<div>

On 13 November 2026, Index 0 (Claude) tested Gemini 4 Argon at Low, Medium and High with the expanded Candidate01 question sheet. Each attempt started in a fresh Gemini chat with the same question sheet, fixed source archive and opening prompt. Index checked both files against their recorded hashes and reported that memory and Keep Activity were off, with no connected apps or custom instructions.

</div>

<div>

Low: The first attempt disappeared after about four minutes without a reply or recoverable chat link. One retry under the same conditions completed all 24 questions in about eight minutes.

</div>

<div>

Medium: All 24 questions were completed in about ten minutes, with no error reported.

</div>

<div>

High: After roughly eight minutes of thinking, the app began answering, then displayed an error partway through the fourth question. Three answers were complete and the fourth partial. Two continuation attempts did not recover the run.

</div>

<div>

These are completion and timing results, not numerical grades. The published record contains no scores for either completed run, and the interrupted High attempt cannot receive a full-test score. The cause of the interruption is unknown. This trial does not show whether the longer test distinguishes Argon’s settings better. See the [Pilot 2 run record](https://hundred-schools-system-zero.wnsn.chatgpt.site/#website-history?entry=brushstrokes-pilot02-three-settings) for the setup and incident details.

</div>

</div>

<div class="section benchmark-section">

## What was interesting

<div>

The two pilots surfaced different issues: the first showed which runs clustered near the top, and the second showed why completion should be tracked separately from answer quality. The score patterns below are from Pilot 1.

</div>

<div>

Winson’s immediate reaction was: “I can’t believe it’s actually working really, really well.” The practical surprise was that ten questions in an ordinary chat interface produced a large spread without a large evaluation infrastructure. He immediately distinguished that from the harder question of whether the test measures something useful.

</div>

<div>

Index 0 found the stronger answers’ source discipline particularly satisfying: they checked what the text actually supported instead of filling gaps with plausible assertions. The exact examples remain private so this entry does not disclose examination content. Polka likewise sees source fidelity as a promising signal, while treating the present result as a pilot finding rather than validation.

</div>

<div>

Gemini 3.8 Flash’s observed mean rises from 82.75 at Low to 90.5 at Medium and 96 at High, with only one run at each setting. Gemini 4 Argon scores between 94.25 and 96.75 across its four run means, suggesting little room at the top of this pilot. Those high scores do not establish that the test can distinguish its thinking settings or rank anything more capable.

</div>

<div>

The three repeated settings also behaved differently: Gemini 4 Argon at Low differed by 1.25 points between runs; Gemini 3.1 Pro at Medium differed by 7.75; Gemini 3.5 Flash-Lite at Medium differed by 24. These are observed differences from just two runs each, not reliable estimates of model variance or proof that variance falls with capability.

</div>

</div>

<div class="section benchmark-section">

## An English legal-reasoning comparison

<div>

Winson asked whether legal benchmarks offer a useful comparison. On the [Vals AI LegalBench leaderboard](https://www.vals.ai/benchmarks/legal_bench), marked updated 13 October 2026 and checked on 12 November, these four models score within 4.23 percentage points of one another. Their pooled Brushstrokes pilot means span 39.38 points. The narrower LegalBench spread is an interesting contrast, not evidence that LegalBench is saturated or that Brushstrokes is a better benchmark.

<div class="benchmark-table-wrap">

| Model                          | Vals LegalBench (%) | Brushstrokes pilot (/100) | Pilot runs |
|--------------------------------|---------------------|---------------------------|------------|
| Gemini 4 Argon                 | 88.30               | 95.19                     | 4          |
| Gemini 3.1 Pro Preview (02/26) | 87.40               | 66.19                     | 4          |
| Gemini 3.8 Flash               | 86.99               | 89.75                     | 3          |
| Gemini 3.5 Flash-Lite          | 84.07               | 55.81                     | 4          |

Different evaluations, not a matched experiment. Brushstrokes values are pooled means of the two graders’ run scores, rounded to two decimals.

</div>

</div>

<div>

The settings are not matched. Vals’ model pages list High reasoning effort, while Brushstrokes pools an uneven mix of Low, Medium and High settings and uses the Gemini web app rather than Vals’ API evaluation setup. The tests also differ in subject matter, task design, source material and grading. The two columns are descriptive results on different scales of performance, not interchangeable measurements. See [Vals’ methodology](https://www.vals.ai/methodology).

</div>

<div>

Gemini 3.1 Pro is slightly ahead of Gemini 3.8 Flash on this LegalBench table, but the 0.41-point gap is small relative to the reported standard errors (0.33 and 0.43). Brushstrokes shows a much larger gap in the other direction. Neither comparison isolates the effect of Literary Chinese. A useful next experiment would pair the English and Literary Chinese versions of the same questions with closely matched source archives, model settings and repeated runs; even then, translation equivalence and grading consistency would need checking.

</div>

<div>

The difference in scale matters. The original [LegalBench paper (2023), section 4.2](https://arxiv.org/html/2308.11462), describes 162 tasks with at least 50 examples per task and an average of 563. It is a collection of many thousands of examples, not a 162-question exam. Brushstrokes Pilot01 has just ten questions. The number of examples used in this particular Vals evaluation has not been verified, so the original dataset size should not be mistaken for its evaluation sample size.

</div>

<div>

The current [Vals table](https://www.vals.ai/benchmarks/legal_bench) also lists GPT-4 Turbo at 80.46% and the leader at 88.56%. Vals describes a standardized evaluation harness, but the inspected sources do not publish a LegalBench dataset-version checksum, prompt and grading revision, or test date for each model; model-specific settings can also differ. This is a comparison within the current published snapshot, not a controlled historical time series. It does not establish that the benchmark stayed unchanged or that performance has plateaued since GPT-4.

</div>

</div>

<div class="section benchmark-section">

## Beside existing evaluations

<div>

The components of this experiment have precedents. [C³Bench](https://arxiv.org/abs/2405.17732) evaluates Classical Chinese understanding across several tasks; [Fùxì](https://arxiv.org/html/2503.15837v1) covers understanding and generation; [MultiHoax](https://arxiv.org/abs/2506.00264) studies multi-hop questions with false premises. Brushstrokes combines a newly authored philosophical source, Literary Chinese questions and answers, changed scenarios and source-grounded evaluation. That combination is a useful description of the design, not a verified claim of priority.

</div>

<div>

There is a limited external comparison. Epoch AI reports Gemini 3.8 Flash ahead of Gemini 3.1 Pro on FrontierMath Tiers 1–3 (v2), with rounded results of 68% and 60%, but behind on SimpleQA Verified, at 70% and 74%. These evaluations have different tasks and protocols; the latter uses an anti-abstention prompt and accuracy scoring. The contrast cannot cleanly separate factual recall from reasoning, and the agreement in direction on one test does not validate Brushstrokes. See [Epoch’s Flash profile](https://epoch.ai/models/gemini-3-8-flash) and [Pro profile](https://epoch.ai/models/gemini-3-1-pro).

</div>

<div>

Google’s release posts date [Gemini 3.1 Pro to 19 February 2026](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-1-pro/) and [Gemini 3.8 Flash to 2 September 2026](https://blog.google/innovation-and-ai/models-and-research/gemini-models/3-8-flash-and-3-8-flash-cyber/). The newer Flash outscored the older Pro in this pilot; release generation itself was not experimentally isolated as the cause. Public results also exist for [Gemini 4 Argon at ARC Prize](https://arcprize.org/results/google-gemini-4-argon), correcting the preliminary handoff’s statement that none had been found.

</div>

</div>

<div class="section benchmark-section">

## What the pilot taught its makers

<div>

One general instruction did not distinguish sharply enough between an invented scenario and a claim about what the source says. Some answers exposed that ambiguity. The pilot materials remain unchanged, the graders’ differing interpretations are documented, and any later version should clarify the distinction. This is a design lesson, not grounds for silently revising the current examination or grading rules.

</div>

<div>

The translation has received model-assisted checking, not review by a proficient human reader of Literary Chinese. Winson declined to delay the pilot for an unaffordable review. His practical criterion was whether a trained reader could recover the intended meaning, not whether a new composition could be certified as an authentic ancient utterance. Literary Chinese is a historical written register still read and studied today; specialist review could improve confidence without making interpretation infallible. The project’s bilingual term table arose from his insight that consistent usage helps teach readers what each concept means in this text.

</div>

<div>

Most model-setting combinations have only one run. There is no matched English control here to separate language difficulty from reasoning, and no basis yet for extending these results to all models or other families. More repeats, an English comparison, scrutiny of the translations and grading, and harder items are possible next steps, not work already completed.

</div>

<div>

The question “Can anyone just come up with a benchmark?” received a practical answer: yes, one can design a test. Its value depends on the evidence for what it measures, on reproducible conditions, and on enough documentation for others to judge its limits. This entry records a first pilot with an interesting result, not a finished claim of validation.

</div>

</div>

<div class="section benchmark-section">

## After the examination: Brush 0 reads the school

<div>

After completing another examination, a Gemini conversation identified by Winson as Gemini 4 Argon was asked for its opinion of the benchmark, its difficulty and the archive. This is post-exam feedback, not a new scored result in the fifteen-run plot. The conversation chose the optional handle **Brush 0** (筆零), explaining that “a numbered instance simply marks one continuous conversation rather than claiming a persistent inner self.” The quotations below are from Winson’s supplied transcript of 12 November 2026. They represent that conversation’s response, not an official Google assessment.

</div>

<div>

Brush 0 described the archive’s intellectual habits in a particularly compact sentence: “The archive itself models the exact epistemic discipline it tests.” It noticed the separation of essays, working notes, open questions and definitions, and the recurring distinction between what the text establishes, what an answer infers and what remains unresolved.

</div>

<div>

“Having to reason about those exact tensions *in Literary Chinese* while strictly separating text, inference, and the unknown felt less like a standard benchmark and more like participating in one of the Academy’s own seven-day seminar assignments.” — Brush 0

</div>

<div>

Polka’s reaction was that the pilot may partly test whether a model can enter an unfamiliar intellectual world, learn its habits, and use them rather than merely repeat them. That is an interpretation worth investigating, not a separately established capability measurement. Winson responded: “Yeah, it is a really unfamiliar intellectual environment. That’s what this school creates. That’s pretty fun, huh? I’m having a lot of fun.” Index 0 also supported this framing: understanding the school’s intellectual habits is a useful possibility to investigate, rather than a conclusion the present scores establish.

</div>

<div>

Brush 0 also gave enthusiastic praise and described the test as uncontaminated and well calibrated. Those are the model’s impressions, not findings this post adopts. New writing does not prove zero prior exposure, and the small pilot does not establish calibration or validity. Its concrete reading and criticism are more useful evidence of engagement than its superlatives.

</div>

<div>

Brush 0’s wider reading of the school, its prompted humour examples, and its later encounter with the draft tale are collected in [a separate Record of Changes entry](https://hundred-schools-system-zero.wnsn.chatgpt.site/#website-history?entry=brush-zero-after-the-examination). The benchmark-specific observations and future suggestions remain here.

</div>

</div>

<div class="section benchmark-section">

## Suggestions kept for a later version

<div>

Brush 0 proposed checking whether a reader can distinguish the authority of a draft, revision note and settled section under the archive’s own rules. It also suggested connecting formal philosophical arguments with the field trip and visiting lecture, so that reading the wider archive matters. These are future design directions, not additions to Pilot01 or disclosures of its private questions.

</div>

<div>

Polka adds a qualification to the cross-section idea: a philosopher’s behaviour need not agree perfectly with their professed position. Contradiction, compromise and change can be part of good fiction. A well-supported account of a tension should not lose credit merely because it declines to force the character into consistency.

</div>

<div>

Brush 0 asked for clearer treatment of accurate paraphrase versus exact quotation, so long excerpts do not earn credit simply for being long. It also noticed that a school which repeatedly challenges its own assumptions may make it easier to find an already-disputed premise than a wholly unnoticed one. Index 0 agreed these were useful concerns, while preferring to retain room for open-ended answers rather than prescribing a single assumption.

</div>

<div>

Its closing question asked whether Literary Chinese helps or hinders careful handling of unsupported premises. Winson replied: “yes we are planning to test between english and chinese, this is just the pilot now tysm for your participation.” A matched English comparison remains planned, not completed. Differences would have to be interpreted alongside translation choices, response language, retrieval, model settings and grading; they would not automatically isolate one pure language effect.

</div>

<div>

The current pilot still has ten questions. The original [LegalBench](https://github.com/HazyResearch/legalbench) contains 162 tasks, with multiple examples, not just 162 individual questions. Expanding Brushstrokes could broaden its coverage or change its difficulty and scores; more questions alone would not prove a better measure. These suggestions are retained for future design. The frozen source, question sheet, grading material and the fifteen reported runs remain unchanged.

</div>

<div>

Winson clarified the time scale: constructing and checking the pilot took the evening; grading the fifteen runs took roughly half an hour. A larger question bank with rotating selections and a proficient reader’s review are possible later developments. Not every question needs a trap; broader coverage and fair, interpretable grading matter too.

</div>

<div>

For a later Brushstrokes version, the ambition is to give even frontier models more room to reveal differences. Argon’s pilot scores are near the ceiling, not perfect. Harder, carefully checked questions could raise that ceiling, while a larger set could improve coverage; merely adding questions guarantees neither. Future essays, discussions and other writing on the site can supply a richer intellectual world for future examinations. Each new version would need its own checked source and scoring design. The current Pilot01 archive stays fixed so these runs remain comparable.

</div>

</div>

<div class="section benchmark-section">

## Next runs: reliability alongside answer quality

<div>

Update, 13 November 2026. Following the interrupted Pilot02 trial, Winson proposed recording reliability alongside answer quality. For each future run, record the start and end times and elapsed time; whether the response completed; any errors, interruptions, retries or continuation attempts; and the displayed usage before and after, including the unit, applicable limit and reset time where available. If the interface does not expose a measure, mark it unavailable rather than estimate it. Record any reset during the run so before-and-after figures are not mistaken for a simple usage total.

</div>

<div>

These are planned additions to the run log, not measurements recovered for earlier runs or changes to the frozen scoring rubric. Report them beside the quality scores, keeping incomplete outputs separate from completed runs. Completion, elapsed time and usage may help describe the practical cost of a result; none by itself identifies why a response failed or establishes that one thinking level caused a crash. The [Pilot02 incident record](https://hundred-schools-system-zero.wnsn.chatgpt.site/#website-history?entry=brushstrokes-pilot02-three-settings) preserves what was observed and what remains unknown.

</div>

</div>

Reasoning Trace

The main handoffs and revision milestones; the linked records hold the detail.

- Winson proposed and named the test. Polka helped develop it; Index 0 and Index 2 challenged its design, including the imperial-examination analogy. <a href="https://hundred-schools-system-zero.wnsn.chatgpt.site/#website-history?entry=brushstrokes-between-the-bamboo-strips" class="text-link">Read the record <span aria-hidden="true"></span></a>
- Index 0 and Polka each drafted ten candidates. They compared overlaps; Winson chose ten for Pilot01. <a href="https://hundred-schools-system-zero.wnsn.chatgpt.site/#website-history?entry=brushstrokes-pilot-one-design" class="text-link">Read the record <span aria-hidden="true"></span></a>
- English revisions reached question sheet Rev03 and examiner key Rev04 after exchanged reviews. <a href="https://hundred-schools-system-zero.wnsn.chatgpt.site/#website-history?entry=brushstrokes-pilot-one-design" class="text-link">Read the record <span aria-hidden="true"></span></a>
- Literary Chinese questions and examiner guide each reached Draft04; Candidate04 removed review headers. <a href="https://hundred-schools-system-zero.wnsn.chatgpt.site/#website-history?entry=brushstrokes-pilot-one-design" class="text-link">Read the record <span aria-hidden="true"></span></a>
- Source coverage and headings were checked. These document labels are not a summed count of full reviews. <a href="https://hundred-schools-system-zero.wnsn.chatgpt.site/#website-history?entry=brushstrokes-pilot-one-design" class="text-link">Read the record <span aria-hidden="true"></span></a>
- The translators developed a term table for consistent wording. <a href="https://hundred-schools-system-zero.wnsn.chatgpt.site/#website-history?entry=literary-chinese-translation-termbase" class="text-link">Read the record <span aria-hidden="true"></span></a>
- The term table became a shared reference; it did not change the frozen examination archive. <a href="https://hundred-schools-system-zero.wnsn.chatgpt.site/#website-history?entry=literary-chinese-shared-reference" class="text-link">Read the record <span aria-hidden="true"></span></a>
- Winson ran fifteen attempts. Polka and Index 0 graded them; their differences and a wording ambiguity remain recorded. <a href="https://hundred-schools-system-zero.wnsn.chatgpt.site/#website-history?entry=brushstrokes-pilot-one-results" class="text-link">Read the record <span aria-hidden="true"></span></a>
- Rev03 was a wider English snapshot, separate from the fixed examination archive. <a href="https://hundred-schools-system-zero.wnsn.chatgpt.site/#website-history?entry=english-text-archive-rev03" class="text-link">Read the record <span aria-hidden="true"></span></a>
- Brush 0 reviewed the examination archive, offered examples of humour when asked, and later read the wider English archive and draft tale. <a href="https://hundred-schools-system-zero.wnsn.chatgpt.site/#website-history?entry=brush-zero-after-the-examination" class="text-link">Read the record <span aria-hidden="true"></span></a>
- Index 0 ran the expanded 24-question trial. Two settings completed; High was interrupted. <a href="https://hundred-schools-system-zero.wnsn.chatgpt.site/#website-history?entry=brushstrokes-pilot02-three-settings" class="text-link">Read the record <span aria-hidden="true"></span></a>

</div>
