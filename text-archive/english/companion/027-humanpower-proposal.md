<a id="section-027"></a>

## Humanpower proposal

Public section: https://hundred-schools-system-zero.wnsn.chatgpt.site#benchmarks/humanpower

### Establishing a Reference Human to Measure AI Learning Efficiency

**Kicker:** From Horsepower to Humanpower

**Card Title:** Humanpower

**Subtitle:** Measuring how efficiently a trained AI learns and applies something new, with the median human beginner as the 1× reference.

**Status:** PROPOSAL · NOT YET TESTED

How much time, energy and money does it take to learn an unfamiliar skill, compared with the median human beginner? The charts are illustrative. No Humanpower evaluations have been run.

**Introduction**

Humanpower asks how much time, energy and money it takes for an already-trained AI to learn something new, compared with a human beginner reaching the same standard.

The charts are illustrative. No Humanpower evaluations have been run.

**Sections**

#### What it measures

**Paragraphs**

Imagine your team adopts a tool that came out yesterday. You have a manual and a few examples, but no dataset to train on and no time to build one. Can an AI you already have access to learn from those materials and handle a case it hasn’t seen, without retraining? Timing it on a familiar task won’t tell you that. Time is the headline measure: how long does each learner take, from opening the manual to passing the same test?

A Humanpower crossover is a learning-efficiency milestone on a specific task. Using the same setup and test conditions, a publicly available AI must reach the same standard as human beginners without retraining, taking less elapsed time and using less total energy than the median human beginner. Its completion rate by the deadline must be at least as high as the human group’s. Repeating that result across very different tasks would be evidence of a broader learning advantage.

If the AI is faster but its energy use can’t be verified, report a time win and mark energy as unverified. Cost helps decide what to use, but a change in wages or API prices does not move the crossover.

The examples here cover writing, coding and mathematics because the whole exercise can happen on a computer. The same comparison could extend to hands-on work once a robot can attempt it and be tested against the same standard as a human.

We call the unit humanpower. For each task and measure, 1× is the median result for human beginners, not a record holder’s result. People already vary widely in strength, reasoning and skill from one domain to another. A person who reaches the same calculus milestone in a third of the median time would score three humanpower on time. Exceptional human results belong on the same scale as everyone else’s; they show its range rather than setting its unit.

A Humanpower profile would show those scores separately across tasks and compute setups. The benchmark is the published set of tasks, rules and human baselines; an evaluation is one application of it. This is a proposal for measuring learning efficiency, not a single score for intelligence.

#### Tasks and starting knowledge

**Paragraphs**

A model that already knows calculus cannot tell us how fast it would learn calculus as a beginner. A fresh chat does not erase prior training. For a pilot, give people and AI a new rule system, check what each can do before instruction, offer comparable examples and feedback, then test whether they can apply the skill to cases they have not seen. That measures learning from their respective starting points, not learning from scratch.

As Ford 0 pointed out, two learners can reach the same standard in the same time but use very different kinds of help. A fair comparison would record how much feedback each learner used, whether it came from automated hints or a person, and how much of the instructor’s time it took.

Transfer asks whether the learner can apply the skill to a fresh case after practice. Retention is a separate, delayed test. For an AI with frozen weights, repeat a comparable held-out task under three conditions: the original conversation is available, only saved notes are available, or neither is available. Report the conditions separately. Success with the conversation or notes shows what the system can carry forward with those aids, not that its weights changed.

#### Time, energy and cost

**Paragraphs**

Time is the headline measure: how long does it take to reach the standard? Energy checks whether the faster learner got there by using more power or running more attempts in parallel. Cost helps decide which setup to use, but it can change with wages and prices even when neither learner improves. Time and verified energy define the crossover; cost is reported alongside it.

A time score compares the median human beginner’s elapsed time with the tested system’s time to reach the same standard. The same model can score differently on different hardware or compute budgets. Count examples and attempts separately: a larger model might need fewer tries but take longer on each one. For a pilot, use the median time to target, repeat runs for each AI setup, and report the share of people and runs that reach the target by a fixed deadline. If fewer than half reach it, report that the median was not reached within the test window rather than taking a median only among successes.

We count energy at the point of use: an assumed 100 W of whole-body metabolism for the human and electricity used by the AI setup. That includes baseline energy during the task, but excludes upstream energy such as producing food, generating electricity or manufacturing hardware.

Cost is separate from speed and energy. Compare the median human beginner’s cost with the setup’s cost only if both reach the same target. A cheap attempt that doesn’t pass is not a cheap way to reach proficiency. A real evaluation would count instruction, feedback and retries, and report both the pass rate and what unsuccessful runs spent by the deadline.

#### Next step

**Paragraphs**

If Humanpower is developed further, the next step is to design a study around one unfamiliar task: define who counts as a beginner, what help each learner gets, and what they must do without coaching to pass.

Unless a published study offers a comparable human baseline, testing it would mean recruiting and timing enough beginners to establish one. This proposal stops short of running that study.

#### Related work

**Paragraphs**

Winson arrived at the proposal independently. François Chollet proposed measuring intelligence by how efficiently a system acquires new skills. ARC-AGI-3 compares people and AI in unfamiliar digital environments. David Taboada has also used “humanpower,” but for a different idea: AI work output. Here the name refers to a task-specific comparison with human beginners.

ARC Prize already compares cost per task with benchmark performance. Humanpower would use the same idea of reporting a cost alongside performance, but ask what it costs to reach a defined level of proficiency on an unfamiliar task rather than what it costs to produce one answer.

**Links**

#### How the Humanpower idea developed

Source link: #website-history?entry=from-horsepower-to-human-power

#### Notes from the Elevator on Elevated Thinking

Source link: #website-history?entry=notes-from-the-elevator-on-elevated-thinking

#### On the Measure of Intelligence

Source link: https://arxiv.org/abs/1911.01547

#### Measuring Human Performance on ARC-AGI-3

Source link: https://arcprize.org/blog/arc-agi-3-human-dataset

#### ARC Prize leaderboard: cost per task and performance

Source link: https://arcprize.org/leaderboard

#### David Taboada’s Human power proposal

Source link: https://noticias.letrasdepoder.com/davida-taboada-human-power/

#### Brain energy budget and the approximate 20 W estimate

Source link: https://pmc.ncbi.nlm.nih.gov/articles/PMC8106317/

#### Huawei’s τ scaling proposal

Source link: https://www.huawei.com/en/news/2026/5/ieee-iscas-tau-scaling

**Physical**

#### The Convertibility of Humanpower

**Intro:** A reference human can help us compare strength or mechanical output, not just learning. What carries over is the method: choose a task, define what counts, and agree on a human reference. The units do not carry over. A person’s grip score cannot be converted into learning speed.

**Example Heading:** How many humanpower make one horsepower?

**Paragraphs**

In the late eighteenth century, James Watt used horsepower to tell buyers how many working horses a steam engine could replace. He set one horsepower at 33,000 foot-pounds of work per minute, the same rate as lifting a 550-pound load one foot every second. That was a standard for rating engines, not a claim that every horse could sustain it.

Convert horsepower to watts. One foot-pound of work is about 1.3558 joules. So 550 foot-pounds per second is 550 × 1.3558 ≈ 745.7 joules per second, or 745.7 watts.

Choose a human reference. The pedal-power engineering guide gives 75 W of sustained mechanical output as a rough figure for a larger, healthy non-athlete. We use it as a starting point, not as a measured average or a limit. Output depends on the person, the task and how long they keep it up.

Divide by the output per person. 745.7 W ÷ 75 W per person ≈ 9.94 people. That is roughly ten people pedaling at the reference rate. The 9.94 counts equivalent people; it is not a wattage. If you use 150 W per person instead, 745.7 ÷ 150 ≈ 4.97 people, or roughly five.

This compares mechanical output, not calories burned, electricity delivered by a generator, or the energy a person uses to learn. The calculator lets you change the pedal-output reference to see how much it matters.

**Conversion Summary:** 1 mechanical horsepower ≈ 9.94 mechanical humanpower (pedal power at 75 W per person).

**Strength Heading:** Strength has more than one scale

**Strength Paragraphs**

Grip is a force, not power. Lifting strength is the largest load moved under a specified protocol; lifting power also depends on how quickly and how far it moves. Endurance is different again: set the task, duration and conditions before comparing sustained output.

For each test, choose a reference group and use its mean (or a clearly identified median) as 1×. Divide the measured result by that reference, using the same equipment and protocol. For example, Statistics Canada reports a median combined grip score of 96.0 kg for men aged 30–34, summing the best measurement from each hand. A combined score of 120 kg on that test is 1.25× that reference. That is a grip result, not 1.25× lifting strength, pedal output or learning speed.

The common idea is a human reference, not a common unit. Keep mechanical output, task-specific strength and learning efficiency as separate measures.

**Links**

##### U.S. Bureau of Standards: horsepower and the kilowatt

Source link: https://www.govinfo.gov/content/pkg/GOVPUB-C13-11c7b154c53443df43adc93a3bcceda9/pdf/GOVPUB-C13-11c7b154c53443df43adc93a3bcceda9.pdf

##### NIST conversion factors

Source link: https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors

##### Understanding Pedal Power

Source link: https://cd3wdproject.com/VITAHTML/SUBLEV/EN1/PEDALPWR.HTM

##### Statistics Canada grip strength norms

Source link: https://www150.statcan.gc.ca/n1/pub/82-003-x/2019010/article/00002-eng.htm

**Learning Paragraphs**

Start with a rip in a pair of pants. Give a beginner and a robot a short sewing lesson and a scrap to practise on. Then see if each can mend a fresh tear so the repair holds when the fabric is pulled, and compare how much time and energy each needed to learn it. Explaining how to sew won’t tell you whether the robot can guide the needle or keep the cloth from bunching.

Return to the tool that came out yesterday. This time it’s a new tool for aligning a car’s wheels. Reading the manual or walking through the job in a simulator can help. The test is whether the robot can use the tool on a car it hasn’t practised on and meet the same safety and accuracy standards as a person learning the tool for the first time. That person can know their way around a car without knowing this tool.

The original crossover keeps model weights fixed. A robot may still learn from demonstrations and use notes or memory if the test allows it. If it updates its weights while learning the task, report that under a separate protocol and count the time and energy of those updates. In either case, count any practice on the new task in a simulator, including actual elapsed time and the energy used to run it.

As robots become able to learn more kinds of physical work, the same approach could test anything from learning to rig and lift a load to assembling part of a jet engine. Each task needs its own human reference, pass criteria and accounting for the equipment and energy each learner uses. What carries over is the comparison: when neither learner has done this before, what does it take to learn to do it well?

**Learning Heading:** Learning physical skills

**Reasoning Trace**

Winson was doing chores while watching a video about collecting demonstrations of everyday tasks. He wondered how much practice an AI would need to learn those tasks, rather than how fast it could perform one it already knew.

Horsepower suggested a reference unit. Winson proposed making a human beginner 1×, then comparing learners who reach the same standard. Exceptional humans show the range of the scale; they do not set it.

Because a trained model already knows things like calculus, clearing its chat does not make it a beginner. We moved to unfamiliar rules, an unseen API or a new style guide, with a starting check, comparable feedback and held-out tests.

Winson separated time from energy: changing the hardware can change how fast the same model runs, and faster does not necessarily mean fewer watt-hours. We kept local single-GPU setups separate from hosted models, with explicit assumptions for each.

Index 0 pointed out that the illustrative energy scores were time multiplied by assumed watts. We added the hosted-power slider to show how much that assumption can move the result, without claiming the slider measures a server.

Index also helped sharpen the protocol: use the median beginner, repeat AI runs, report completion by a fixed deadline, and test delayed retention separately from immediate transfer. Frozen model weights are not evidence against learning within a conversation, and in-context learning is not evidence that the weights changed.

Winson added cost as its own comparison. We price human learning time and feedback, local electricity and hardware use, and hosted API tokens. None of those is a measure of a person’s worth or a verified historical result.

Winson asked that the title foreground the human reference and the subtitle explain the learning question. Writing, coding and mathematics each get their own chart section. Their source benchmarks inform what we test, not the example numbers.

Winson asked what a crossover would mean in practice. We used a newly released tool to explain why learning from a manual matters, kept cost separate from the crossover, and used sewing and wheel alignment to show how the method might extend beyond a screen.

Winson pointed out that a human’s assumed 100 W leaves out the energy needed to put food on the table. We made the same boundary explicit on the computing side. His comparison with Huawei’s τ scaling also sharpened the role of the clock: faster hardware can shorten a run without reducing the examples or practice needed.
