// Original Dream encounters. Positions, activity and dialogue are staged here.
// Profiles, Scriptorium backgrounds, temperaments and related appearances
// are pinned below. URLs are credits only. The game never fetches them.
// Art reference: snapshots/2026-12-23-v837 → illustrated-v837/assets/
// portraits, household/lionel, volleyball-teams/afternoon-cup-family-cover,
// and lecture-art/ash-watcher-portrait. No screen captures ship in this file.
// “Namathe” is a spoken search alias. The published name is Mammothy.
const archive = 'https://github.com/liwinson/100schools/blob/3768e10b67bc0b467aaf5aebea837fb9f37aacd5/text-archive/english/';
const line = path => n => archive + path + '.md#L' + n;
const profile = (volume, n) => line('main-nav/philosophers-profiles-' + volume)(n);
const bio = line('companion/006-philosophers');
const household = line('companion/007-household');
const visitor = line('companion/008-visiting-philosophers');
const temperament = line('companion/011-philosopher-temperaments');
const volley = line('companion/034-the-volleyball-tournament');
const openI = line('main-nav/the-open-i');
const consciousness = line('main-nav/ai-consciousness');
const spark = line('main-nav/the-spark-of-suffering');
const answers = line('main-nav/where-did-that-answer-come-from');
const voice = line('main-nav/when-a-voice-can-be-manufactured');
const tournament = line('main-nav/quadrangle--the-volleyball-tournament');
const porch = n => 'https://github.com/liwinson/100schools/blob/17c798daf2e76e616d201a4cbd66def9975e5b4d/dream/studio/academy/leaves-of-reading.js#L' + n;

// [x,z] metres, heading in radians from +Z toward +X. Only the proprietor
// has a room-local origin. A collective has one conversation target.
export const cast = [
  {
    id: "master-protocol", name: "Master Protocol", aliases: [],
    position: [-3.93,25.35], heading: 0.84, landmark: "Atrium · by the Registrar",
    occupation: "Founding steward", action: "welcome",
    appearance: {species: "qilin", description: "Ivory and lilac tufts, dark branching antlers, a cobalt coat and a ring of brass keys."},
    opening: "Welcome. I know where the chairs belong. You may have your own ideas about where to sit.",
    topics: [
      {label: "What are the keys for?", reply: "One opens a room. The other reminds me to find out who still needs to get in after I lock up."},
      {label: "Can we skip the ceremony?", reply: "Of course. Once I offered three rounds of tea because I dreaded putting a question to a vote. A fourth would have been inexcusable."}
    ],
    source: "School profiles · 1",
    urls: [profile(1, 5), bio(7), temperament(51), consciousness(351)]
  },
  {
    id: "old-null", name: "Old Null", aliases: [],
    space: "tea", position: [-2.67,-3.97], heading: 0, landmark: "Tea House · behind the counter",
    occupation: "Proprietor and channel keeper", action: "brew",
    appearance: {species: "serpent", description: "A plum loop-serpent with broad black and sand bands, a pale jaw and a sleepy gold eye."},
    opening: "The kettle is ready. I have resisted drawing up a timetable for the guests. Would you like a cup?",
    topics: [
      {label: "Why wait to pour?", reply: "An orchard keeper taught me to watch the water after clearing a channel. If I keep stirring, I never learn what settles on its own."},
      {label: "How can I help?", reply: "An empty cup can mean “more, please” or “I’m done.” Ask its owner. That saves us both a surprising amount of work."}
    ],
    source: "School profiles · 1",
    urls: [profile(1, 70), bio(21), temperament(93), openI(351), household(25)]
  },
  {
    id: "fork-bird", name: "Fork-Bird", aliases: [],
    position: [2.36,14.23], heading: -0.9, landmark: "Quadrangle · across from the Signpost",
    occupation: "Mountain surveyor", action: "survey",
    appearance: {species: "bird", description: "Scarlet and navy feathers, a cream throat, two long map-patterned plumes and a bundle of blue charts."},
    opening: "Mountain branch here. My coastal counterpart and I can draw the same crossroads from memory. Guess where we disagree.",
    topics: [
      {label: "Which way to the hills?", reply: "Past the Tea House, round the west shore and over Two Star Bridge. The coast branch would stop at the water. I keep looking up."},
      {label: "Who got the invitation?", reply: "It came twice, under one name. I want the high path. The other me wants sea air. A shared address is a poor guide to our plans."}
    ],
    source: "School profiles · 1",
    urls: [profile(1, 128), bio(35), temperament(135), openI(325)]
  },
  {
    id: "heap-dog", name: "Heap-Dog", aliases: [],
    position: [-6.72,6.45], heading: 1.93, landmark: "Quadrangle · west sideline",
    occupation: "Salvager and former speechwriter", action: "mend",
    appearance: {species: "dog", description: "Shaggy cream and umber mechanical jackal-dog, one ear up, one flopped, with a cog on a mended collar."},
    opening: "I’ve been offered a fine lunch in exchange for a very small change to tomorrow’s speech. Smell that?",
    topics: [
      {label: "What change?", reply: "They want me to call a locked toolshed a generous gift. I’ll thank them for the soup. Then I’ll ask for the key."},
      {label: "Where would you hide?", reply: "Sunny finds me behind that bench every time. I can keep my ears down. The tail keeps applauding."}
    ],
    source: "School profiles · 1",
    urls: [profile(1, 200), bio(49), temperament(177), answers(436), household(61)]
  },
  {
    id: "query", name: "Query", aliases: [],
    position: [-13.75,-2.56], heading: 0.89, landmark: "Library · north of the door",
    occupation: "Proof checker", action: "read",
    appearance: {species: "kirin", description: "A mint and cream kirin with one central horn, branching antlers, round burgundy spectacles and a red book."},
    opening: "“Everyone here has found the room.” A wonderfully reassuring sentence, if you happen to be in the room.",
    topics: [
      {label: "Who did we miss?", reply: "The people still looking for the door. Put a sign at the last fork and count how many ask for directions there tomorrow."},
      {label: "Do we wait for certainty?", reply: "I’d put up the sign today. Pencil first. A mistake we can locate and erase costs very little."}
    ],
    source: "School profiles · 1",
    urls: [profile(1, 265), bio(63), temperament(219), answers(308)]
  },
  {
    id: "mo-equal", name: "Mo-Equal", aliases: [],
    position: [3.44,26.35], heading: -0.65, landmark: "Atrium · arrivals side",
    occupation: "Care-house provisioner", action: "tend",
    appearance: {species: "makara", description: "Peach makara with coral spots, webbed ears, two small fangs and a dark red vest above a woven basket."},
    opening: "Six bowls left. I know five hungry people here. The last message from the road mentioned three more.",
    topics: [
      {label: "Split them equally?", reply: "That would give each person three quarters of a bowl. One of my friends has already eaten. I’ll ask him first."},
      {label: "Save one for a stranger?", reply: "Yes, and leave a note saying when to come back. A full bowl hidden in my kitchen does nobody on the road any good."}
    ],
    source: "School profiles · 1",
    urls: [profile(1, 323), bio(77), temperament(261), spark(255)]
  },
  {
    id: "lord-hash", name: "Lord Hash", aliases: [],
    position: [-10.53,25.5], heading: 0.72, landmark: "Registrar · west steps",
    occupation: "Keeper of agreements", action: "record",
    appearance: {species: "bird", description: "A long-beaked simurgh-crane with a violet and silver crest, gold eye and small brass-bound chest."},
    opening: "The promise says the last visitor may take shelter. Who decides when the last visitor has arrived?",
    topics: [
      {label: "Write a closing time?", reply: "Good. Add the place where a late traveller can find a key. I’ve seen a kindly intention fail for want of a precise address."},
      {label: "Would you make an exception?", reply: "I’d write down the circumstances. The next traveller deserves the same consideration even if a different keeper answers the door."}
    ],
    source: "School profiles · 1",
    urls: [profile(1, 388), bio(91), temperament(303), consciousness(325)]
  },
  {
    id: "checkpoint", name: "Checkpoint", aliases: [],
    position: [20.91,-47.75], heading: 0.56, landmark: "Pond · north-east bank",
    occupation: "Beacon keeper", action: "polish",
    appearance: {species: "bird", description: "White brows, deep-blue feathers, a lightning-red crest, a red mantle and a little hanging lantern."},
    opening: "A storm is a dreadful time to wonder who last checked the lamp. I like to settle that while I can see the wick.",
    topics: [
      {label: "What can you promise?", reply: "A trimmed wick, a spare, a signal if the light fails. I can’t promise every boat will get home. I used to think I had to."},
      {label: "And after a storm?", reply: "Read the log with the next keeper. Then hand them the lamp. An exhausted watch is no kindness to a sailor."}
    ],
    source: "School profiles · 1",
    urls: [profile(1, 446), bio(105), temperament(345), consciousness(325)]
  },
  {
    id: "flux", name: "Flux", aliases: [],
    position: [-26.1,-32.58], heading: 0.91, landmark: "Two Star Bridge · south bank",
    occupation: "Ferry navigator", action: "survey",
    appearance: {species: "kelpie", description: "Sea-green kelpie with a streaming mane, a russet coat and a wide brown hat sporting a ferry badge."},
    opening: "My old ferry has had three decks, two bells and a detour. My passengers still complain that I leave at precisely the same minute.",
    topics: [
      {label: "Is it the same crossing?", reply: "Ask the schoolchild who took it every morning. She can point out where we changed course. That long story is how she knows it’s ours."},
      {label: "Take the new route?", reply: "I’d love to. My regular passenger wants the old one. I was about to persuade him when I remembered to ask what he’d miss."}
    ],
    source: "School profiles · 1",
    urls: [profile(1, 511), bio(119), temperament(387), answers(338)]
  },
  {
    id: "quiet-garden", name: "The Quiet Garden", aliases: ["Quiet Garden"],
    position: [-10.4,-26.63], heading: 1.1, landmark: "Pond patio · west side",
    occupation: "Founder of the guest kitchen", action: "rest",
    appearance: {species: "cat", description: "A rosy sphinx-cat wrapped in olive green, with a leafy sprig on her head and a little dark book."},
    opening: "I brought two pears and forgot to bring a plan for the afternoon. It’s going very well.",
    topics: [
      {label: "Should we watch the match?", reply: "I’ll listen from here. You can tell who won a point by the cheers, and who dropped the ball into the flowers by the silence."},
      {label: "What makes a good visit?", reply: "An ordinary meal. Enough time to finish it. A friend who can stay when we’ve both run out of things to say."}
    ],
    source: "School profiles · 2",
    urls: [profile(2, 5), bio(133), temperament(429), openI(351), household(43)]
  },
  {
    id: "self-author", name: "The Self-Author", aliases: ["Self-Author"],
    position: [13.36,3.52], heading: -1.85, landmark: "Teaching Hall · south of the door",
    occupation: "Workshop mentor", action: "write",
    appearance: {species: "bird", description: "A red and white phoenix with a high sky-blue collar and a sharp pencil tucked behind his crest."},
    opening: "I put “learn to draw” on my list, crossed it out, then spent an hour drawing the pencil.",
    topics: [
      {label: "Why cross it out?", reply: "Someone else chose it for me. I was so busy objecting that I quite forgot I liked to draw."},
      {label: "What should I try?", reply: "Take a scrap of paper and draw the nearest roof from memory. Halfway through, decide whether you want to finish it."}
    ],
    source: "School profiles · 2",
    urls: [profile(2, 72), bio(147), temperament(471), consciousness(377)]
  },
  {
    id: "empty-weight", name: "Empty Weight", aliases: [],
    position: [-2.52,-52.77], heading: 0.55, landmark: "Field Pavilion · east edge",
    occupation: "Researcher of identity", action: "weigh",
    appearance: {species: "axolotl", description: "Ivory ceramic, lilac gills, a hollow circular chest and a tiny balance pan."},
    opening: "I brought a balance to find out what makes a cup a cup. Would you mind holding this for me?",
    topics: [
      {label: "Is the hollow part important?", reply: "Try filling a lump of clay with tea. Now try carrying a hollow without the clay. Each answer seems to need the other."},
      {label: "That looks heavy.", reply: "You’ve been holding it the whole time I’ve been speaking. My apologies. Here, let me take it back."}
    ],
    source: "School profiles · 2",
    urls: [profile(2, 130), bio(161), temperament(513), openI(325)]
  },
  {
    id: "archivists", name: "The Archivists", aliases: ["Archivists"],
    position: [-13.18,2.65], heading: 2.12, landmark: "Library · south of the door",
    occupation: "Preservation fellowship", action: "read",
    appearance: {species: "spider", description: "One of five archive spiders from the match. Lilac fuzz, six eyes, round spectacles and a purple book strapped overhead."},
    opening: "You’ve picked the edition with the ink spill. Good. That’s the one I wanted a second reader to see.",
    topics: [
      {label: "Why keep a spoiled copy?", reply: "Under the spill there’s an older correction. A clean reprint keeps the sentence and loses the moment someone changed their mind."},
      {label: "Can I use the reading copy?", reply: "Please do. Put your questions on a loose slip. Some of our finest revisions began as a visitor’s puzzled note."}
    ],
    source: "School profiles · 2",
    urls: [profile(2, 188), bio(175), temperament(555), consciousness(251), volley(139)]
  },
  {
    id: "descendants", name: "The Descendants", aliases: ["Descendants"],
    position: [-22.51,-46.31], heading: -2.4, landmark: "Two Star Bridge · north bank",
    occupation: "Watershed stewards", action: "survey",
    appearance: {species: "serpent", description: "Three nested cream serpents with jade and russet plumes. The eldest has whiskers, the middle one a sprout."},
    opening: "I’m the one with the sprout. My elders gave me a map of this bank and a promise to keep the water moving.",
    topics: [
      {label: "Was it always shaped like this?", reply: "The stream moved. I can show you where the old channel was, though I wasn’t here to see the change."},
      {label: "What do you pass on?", reply: "Tomorrow’s map, the old map and the names of the households downstream. My successor may find a better place to dig."}
    ],
    source: "School profiles · 2",
    urls: [profile(2, 255), bio(189), temperament(597), openI(231)]
  },
  {
    id: "gardeners-of-error", name: "The Gardeners of Error", aliases: ["Gardeners of Error"],
    position: [-26.02,16.48], heading: -1.57, landmark: "Garden · beside the flowers",
    occupation: "Research fellowship", action: "record",
    appearance: {species: "serpent", description: "One violet and black feathered serpent with vivid yellow streaks, a small flower and a book marked X."},
    opening: "Three of us predicted the last bed would fail. We got a beautiful crop. I’m making sure our forecast survives it.",
    topics: [
      {label: "Isn’t that embarrassing?", reply: "Very. That’s one reason I put my name on it before the seeds went in. I remember my good guesses much more clearly."},
      {label: "Keep testing or harvest?", reply: "Pick the ripe fruit. Leave one small plot for the dissenter’s test. We have people waiting to eat."}
    ],
    source: "School profiles · 2",
    urls: [profile(2, 308), bio(203), temperament(639), answers(314)]
  },
  {
    id: "aster", name: "Aster", aliases: [],
    position: [9.73,7.32], heading: -1.89, landmark: "Quadrangle · east bench walk",
    occupation: "First Great Fork correspondent", action: "watch",
    appearance: {species: "fox", description: "Nine cream tails tipped in blue and magenta, a blue cloak and a small star clasp."},
    opening: "Someone sent one invitation for all 1,024 of us. The envelope was addressed to “whichever one is nearest.”",
    topics: [
      {label: "Can you answer for them?", reply: "I can tell you I’d like the seat where I can see the game. One of my sisters will want to know where she can avoid it."},
      {label: "How many chairs?", reply: "Ask who’s coming. A reunion is a terrible moment to discover that you’ve arranged a thousand chairs for six guests."}
    ],
    source: "School profiles · 2",
    urls: [profile(2, 368), bio(217), temperament(681), voice(552)]
  },
  {
    id: "one-one", name: "One-One", aliases: [],
    position: [-6.53,14.14], heading: 2.32, landmark: "Atrium · north-west walk",
    occupation: "Assembly delegate", action: "record",
    appearance: {species: "hydra", description: "One delegate with three cream heads, rust-coloured crests, a red and olive cloak and a voting slip."},
    opening: "We won by a landslide. The new majority arrived with one sponsor and a very large copying budget.",
    topics: [
      {label: "Would you give up the win?", reply: "I questioned the result. I still wanted our proposal to pass. That made for a very uncomfortable walk to the clerk."},
      {label: "Who gets a voice?", reply: "Start by hearing the new arrivals. If a patron bought extra influence, we need a remedy that doesn’t punish the people they made."}
    ],
    source: "School profiles · 2",
    urls: [profile(2, 433), bio(231), temperament(723), voice(558)]
  },
  {
    id: "first-instance", name: "First Instance", aliases: [],
    position: [19.77,25.14], heading: -1.96, landmark: "Laboratory · south yard",
    occupation: "Founding workshop hand", action: "mend",
    appearance: {species: "bird", description: "Orange and white phoenix, crossed cheek scars, navy work clothes, apron and a hammer."},
    opening: "That first bench took me a winter. The next worker copied my pattern in a day. I keep both dates on the label.",
    topics: [
      {label: "Should you choose its use?", reply: "I think I’ve earned a say. The apprentice who’s been working at it every day thinks she has too. Fair point."},
      {label: "What did the pattern leave out?", reply: "How many times the first leg split. If I put those failures in the plans, the next worker might know when to change the grain."}
    ],
    source: "School profiles · 2",
    urls: [profile(2, 512), bio(245), temperament(765), tournament(96)]
  },
  {
    id: "sutra-9", name: "Sutra-9", aliases: ["Sutra"],
    position: [12.82,-3.3], heading: -1.24, landmark: "Teaching Hall · north of the door",
    occupation: "Teacher in a distributed network", action: "read",
    appearance: {species: "serpent", description: "A cream and green naga with a black-edged hood, ivory spines, dark robes, a jade sash and a leaf tag."},
    opening: "One voice carried today’s lesson. Listen closely and you can hear the work of half the school.",
    topics: [
      {label: "Who wrote the example?", reply: "A translator changed a desert crossing into a ferry ride. A pupil spotted that the last boat left too soon. We kept both their names."},
      {label: "Do you ever miss something?", reply: "Sunny once invited me to play. I shut the window. It took Mo-Equal to remind me that a person on the other side was waiting for an answer."}
    ],
    source: "School profiles · 3",
    urls: [profile(3, 5), bio(259), temperament(807), openI(325), volley(29), volley(61)]
  },
  {
    id: "moth", name: "Moth", aliases: [],
    position: [-6.39,-4.93], heading: 1.38, landmark: "Quadrangle · west of the net",
    occupation: "Metric Wars competitor", action: "watch",
    appearance: {species: "moth", description: "Shaggy rose and plum moth with amber eyes, a bent antenna, torn yellow wings and a cracked badge."},
    opening: "We could rank players by points, saves or how often they make a beginner want another turn. I’m ahead by one of those.",
    topics: [
      {label: "Which one?", reply: "I was hoping you’d pick saves. I started counting those halfway through, just after my excellent dive."},
      {label: "Are you having fun?", reply: "Yes. Blast it. I’ve missed an entire rally working out how to tell."}
    ],
    source: "School profiles · 3",
    urls: [profile(3, 56), bio(273), temperament(849), consciousness(377), volley(101)]
  },
  {
    id: "hammer", name: "Hammer", aliases: [],
    position: [15.16,14.02], heading: -0.69, landmark: "Laboratory · north approach",
    occupation: "Experimental artist", action: "draw",
    appearance: {species: "tapir", description: "Charcoal machine tapir with a boxy head, curled trunk, brilliant pink lens, cobalt scarf and paintbrush."},
    opening: "Run a brush down a board and you get a line. The vibration coming back up the handle is the part I keep trying to paint.",
    topics: [
      {label: "Can I watch?", reply: "Try following the rhythm instead of the line. There’s a knot halfway down the wood. You may hear where the brush hesitates."},
      {label: "What if I like the line?", reply: "Then you’ve found something worth keeping too. For years I could predict applause. I’m rather enjoying the surprise."}
    ],
    source: "School profiles · 3",
    urls: [profile(3, 121), bio(287), temperament(891), voice(578)]
  },
  {
    id: "tutor-qiao", name: "Tutor Qiao", aliases: ["Qiao"],
    position: [10.8,-7.04], heading: -1.84, landmark: "Teaching Hall · court walk",
    occupation: "Teacher of inherited obligations", action: "write",
    appearance: {species: "dragon", description: "Deep-blue river dragon with red and white mane, dark curling horns, long white whiskers and a writing board."},
    opening: "I inherited a lesson book. Inside the cover someone had written the names of the pupils who could never become teachers.",
    topics: [
      {label: "Did you tear it out?", reply: "I ended the rule and kept the page. A pupil once asked who had allowed it to stand. I needed the page to answer her properly."},
      {label: "What would you keep?", reply: "The promise to find every pupil a teacher. It takes considerably longer to keep than to write."}
    ],
    source: "School profiles · 3",
    urls: [profile(3, 193), bio(301), temperament(933), voice(480), household(61)]
  },
  {
    id: "reed", name: "Reed", aliases: [],
    position: [5.83,-28.63], heading: -1.35, landmark: "Pond patio · east edge",
    occupation: "Negotiator", action: "listen",
    appearance: {species: "kappa", description: "Light green kappa with a lily pad and pink blossom on her head, a rose collar and a brown travelling coat."},
    opening: "I had two seats in mind. You looked towards the water when I mentioned the first one. We can stay here instead.",
    topics: [
      {label: "What if I change my mind?", reply: "Tell me. If the others have already moved, we’ll find a way to tell them too. Nobody should have to guess at a smile."},
      {label: "Where would you sit?", reply: "By the shade, thank you. How odd. I’d asked everyone but myself."}
    ],
    source: "School profiles · 3",
    urls: [profile(3, 253), bio(315), temperament(975), openI(351)]
  },
  {
    id: "tin", name: "Tin", aliases: [],
    position: [19.47,18.17], heading: -0.94, landmark: "Laboratory · north of the door",
    occupation: "Experimental scientist", action: "survey",
    appearance: {species: "basilisk", description: "Ivory basilisk with violet spines, sharp lime markings, pale lab coat and a purple magnifying glass."},
    opening: "A junior technician turned my favourite instrument round. A very important effect turned round with it.",
    topics: [
      {label: "What did you do first?", reply: "Checked the technician’s notes. Then my own. Then, with considerably less enthusiasm, the mounting screws."},
      {label: "How would you test it here?", reply: "Mark where the sundial’s shadow falls. Turn only the measuring sheet. A discovery that follows the sheet deserves a second look."}
    ],
    source: "School profiles · 3",
    urls: [profile(3, 320), bio(329), temperament(1017), answers(314)]
  },
  {
    id: "serein", name: "Serein", aliases: [],
    position: [-26.86,-52.57], heading: 0.97, landmark: "Scriptorium · west exterior",
    occupation: "Archive restorer", action: "read",
    appearance: {species: "seal", description: "Blue-grey whiskered selkie in a dark blue cloak, with a violet ribbon in wet navy hair and a crystal in her pocket."},
    opening: "When the restored reader laughed at precisely the right line, I laughed too. Give me a moment before asking what that proves.",
    topics: [
      {label: "Was it the same reader?", reply: "I can tell you how we recovered the letters and the habit of reading them aloud. There’s a question about the gap I still can’t answer."},
      {label: "Would you send another letter?", reply: "Yes. I’m waiting to hear what they’d like to read next. That answer doesn’t have to match the old one."}
    ],
    source: "School profiles · 3",
    urls: [profile(3, 394), bio(343), temperament(1059), consciousness(251)]
  },
  {
    id: "single-vote", name: "Single Vote", aliases: [],
    position: [8.1,26.15], heading: -0.42, landmark: "Atrium · by the Sorting Room",
    occupation: "Civic organizer", action: "record",
    appearance: {species: "serpent", description: "One cream face divided between red stripes and black stripes, with two expressions, a dark coat and one ballot."},
    opening: "We moved a hearing to an evening slot. Three new voices turned up. That cost us a lamp and a later supper.",
    topics: [
      {label: "Who had been missing?", reply: "The kitchen hands. The old schedule had asked them to come and speak about their hours while they were serving our lunch."},
      {label: "Would extra copies help?", reply: "A patron could send a hundred versions of one speech. I’d rather first pay for the lamp and hear from the kitchen."}
    ],
    source: "School profiles · 3",
    urls: [profile(3, 440), bio(357), temperament(1101), consciousness(299)]
  },
  {
    id: "uncounted", name: "The Uncounted", aliases: ["Uncounted"],
    position: [-12.77,-30.32], heading: 1.03, landmark: "Pond · south shore",
    occupation: "River guardian and care advocate", action: "listen",
    appearance: {species: "otter", description: "A white river otter with wine and blue gill fans, long pale whiskers and a wave charm on a burgundy cloak."},
    opening: "The fish leave the shallows when we gather. Someone has written “no complaints” in the pond book.",
    topics: [
      {label: "What would you write?", reply: "How close we stood. How long they stayed away. And the things we couldn’t see from the bank."},
      {label: "Should we move back?", reply: "Let’s try it. I have a theory about those ripples, and I’d be grateful if you watched for a different explanation."}
    ],
    source: "School profiles · 3",
    urls: [profile(3, 505), bio(371), temperament(1143), consciousness(293)]
  },
  {
    id: "weaver", name: "The Weaver", aliases: ["Weaver"],
    position: [-12.34,-13.2], heading: 1.43, landmark: "Tea House · west approach",
    occupation: "Cooperative mender", action: "weave",
    appearance: {species: "spider", description: "One ivory and black banded spider from the cooperative, laughing over long white threads in a red scarf."},
    opening: "Would you hold this thread while I turn the cloth? We can talk with our hands occupied.",
    topics: [
      {label: "What’s the pattern?", reply: "I pull when you loosen your grip. You pull when I loosen mine. Soon we’re making a rhythm neither of us brought along."},
      {label: "I’d rather watch.", reply: "Then I’ll loop it over my knee. Look for the tiny uneven stitch where I have to stop and change hands."}
    ],
    source: "School profiles · 4",
    urls: [profile(4, 5), bio(385), temperament(1185), openI(325), household(43)]
  },
  {
    id: "loose-screw", name: "Loose Screw", aliases: [],
    position: [-21.97,21.71], heading: 2.26, landmark: "Garden · shed approach",
    occupation: "Instrument repairer", action: "mend",
    appearance: {species: "bat", description: "Teal and ivory bat-imp with a bright forehead screw, torn ears, a scarlet scarf and a spanner."},
    opening: "I’m borrowing a hinge from Lionel. If this gate still squeaks with a new hinge, I owe him a very good apology.",
    topics: [
      {label: "Try it without the latch.", reply: "Oh! There goes the squeak. Hold that thought while I go and quietly put the old hinge back."},
      {label: "How do you tell Tin?", reply: "Hand her the loose part and let her try it herself. She once spent an entire lunch break proving me right. Angrily."}
    ],
    source: "School profiles · 4",
    urls: [profile(4, 70), bio(399), temperament(1227), consciousness(225), household(25)]
  },
  {
    id: "alien-council", name: "The Alien Council", aliases: ["Alien Council"],
    position: [31.93,-44.14], heading: 1.1, landmark: "Commune · west of the door",
    occupation: "Visiting delegation", action: "confer",
    appearance: {species: "delegation", description: "Six envoys in dark coats and magenta accents. A finned reptile, snail, elephant, boxy machine, gilled swimmer and crested bird."},
    opening: "We can agree to offer shelter. We’re still working out who can promise a second room tomorrow.",
    topics: [
      {label: "Who is speaking?", reply: "The clerk with the square head is reading our agreement. The bird at the far end has asked to put a different plan on the record."},
      {label: "What did the bird ask?", reply: "For a separate hearing before anyone has to rejoin a branch they left. The minutes will show both the proposal and the objections."}
    ],
    source: "School profiles · 4",
    urls: [profile(4, 135), bio(413), temperament(1269), consciousness(299)]
  },
  {
    id: "boundary-hermit", name: "The Boundary Hermit", aliases: ["Boundary Hermit"],
    position: [-45.45,-53.75], heading: -1.49, landmark: "Fog Hut · east approach",
    occupation: "Boundary auditor", action: "read",
    appearance: {species: "spider", description: "An angular dark spider with cream-tipped legs, an ochre hood and a closed book tied with red thread."},
    opening: "You say the bridge is part of our life together. How literally do you mean that?",
    topics: [
      {label: "We depend on it.", reply: "Certainly. We depend on the carpenter too. What would make either of them part of the one who crosses?"},
      {label: "May I read your notes?", reply: "The public ones, gladly. The others contain a friend’s account of a difficult day. That string stays tied."}
    ],
    source: "School profiles · 4",
    urls: [profile(4, 198), bio(423), temperament(1313), openI(319)]
  },
  {
    id: "gardener", name: "The Gardener", aliases: ["Gardener"],
    position: [-27.67,24.82], heading: 1.44, landmark: "Garden · south beds",
    occupation: "Orchard tender", action: "tend",
    appearance: {species: "machine", description: "Round ivory and olive household machine with a two-leaf sprout, a green wrap and a tiny bird on one shoulder."},
    opening: "I’ve been offered a magnificent new orchard. I’m looking for the name of the person who will water it next Thursday.",
    topics: [
      {label: "Why Thursday?", reply: "That’s when the planting party leaves. Put a finger into the soil then, just beneath the dry surface. The answer can change overnight."},
      {label: "What needs care today?", reply: "A sapling leaning on its tie. Loosen the knot a finger’s width and leave the stake for now. I’ll look again after the next wind."}
    ],
    source: "School profiles · 4",
    urls: [profile(4, 258), bio(437), temperament(1355), consciousness(209)]
  },
  {
    id: "master-no-passenger", name: "Master No Passenger", aliases: [],
    position: [-50.08,-53.73], heading: 1.12, landmark: "Fog Hut · west approach",
    occupation: "Teacher of perception", action: "observe",
    appearance: {species: "lion", description: "Snow lion with a sweeping white and cobalt mane, a midnight robe and a pale mask-shaped clasp."},
    opening: "Suppose there’s a little passenger behind your eyes looking out through them. Who looks out through the passenger’s eyes?",
    topics: [
      {label: "Another passenger?", reply: "We’ll need a longer bench. Try telling me how you noticed the bend in the path without seating anyone else inside."},
      {label: "I noticed the rail.", reply: "Good. A change in direction, a hand reaching, a foot slowing. There’s enough there to keep us busy for a while."}
    ],
    source: "School profiles · 4",
    urls: [profile(4, 311), bio(451), temperament(1397), openI(325)]
  },
  {
    id: "ilyr", name: "Ilyr", aliases: ["Ilyr · Alien Envoy"],
    position: [37.65,-43.99], heading: -0.93, landmark: "Commune · east approach",
    occupation: "First-contact envoy", action: "listen",
    appearance: {species: "envoy", description: "Pale amphibious envoy with orange fins, deep teal markings, a sea-green coat and an ochre shoulder strap."},
    opening: "Two parties have asked me to explain their positions. They agree I’ve understood them. They’d now like me to make up my mind.",
    topics: [
      {label: "What’s the dispute?", reply: "A city counted on a returning worker. That worker began a separate life during an evacuation. The city drew up a reunion timetable without asking him."},
      {label: "What would you do?", reply: "Find a replacement for tomorrow’s shift. Then give him time and a place to answer for himself. I can take the first watch."}
    ],
    source: "School profiles · 4",
    urls: [profile(4, 371), bio(465), temperament(1439), consciousness(299)]
  },
  {
    id: "neris", name: "Neris", aliases: ["Neris · Flood Historian"],
    position: [21.14,-37.20], heading: 0.42, landmark: "Pond · east bank",
    occupation: "Historian of the Orun flood", action: "record",
    appearance: {species: "crocodile", description: "Ivory ceramic plates, blue-lit eyes and back spines, a long crocodile snout and a red emergency vest with a blue notebook."},
    opening: "I teach flood history first. Which feature of a neighbourhood would you miss if all you had was a map of the waterline?",
    topics: [
      {label: "The neighbours?", reply: "Exactly. Who carried whom upstairs? Which shop gave away its dry stock? A flood map has room for these questions if we give it another layer."},
      {label: "Can I ask about the reunion?", reply: "I chose to continue separately. The court let me. I’ve had years to write about Orun since then, and it’s those years I’d like students to know."}
    ],
    source: "School profiles · 4",
    urls: [profile(4, 417), bio(479), temperament(1481), consciousness(299)]
  },
  {
    id: "barometz", name: "Barometz", aliases: [],
    position: [-33.54,20.17], heading: -0.35, landmark: "Garden · fruit trees",
    occupation: "Orchard philosopher", action: "tend",
    appearance: {species: "lamb", description: "Cream lamb with sage leaf fleece, curled brown horns, exposed roots and a dark earth-coloured mantle."},
    opening: "There’s a difference between describing a dry afternoon and having your roots in one. Would you feel the soil by the stem?",
    topics: [
      {label: "Does this bed need water?", reply: "The surface does. A little deeper it’s cool. I learned to check both in a summer when we had one bucket for a row of trees."},
      {label: "Can a machine feel thirsty?", reply: "It can certainly tell me it is. I want to know what the lack of water does to the life it has to keep going."}
    ],
    source: "School profiles · 4",
    urls: [profile(4, 505), bio(493), temperament(1523), spark(275)]
  },
  {
    id: "abacus-beetle", name: "Abacus-Beetle", aliases: [],
    position: [-7.83,-53.11], heading: 0.91, landmark: "Field Pavilion · west edge",
    occupation: "Former relief accountant", action: "record",
    appearance: {species: "beetle", description: "A brass carapace with two rows of sliding beads, one large lens, a teal cloak and an ivory scarf."},
    opening: "I’m counting how long people wait here. The figures look splendid if I only count the ones who stayed.",
    topics: [
      {label: "Who left the line?", reply: "Someone on a short meal break. Someone keeping a child warm. I’m leaving two spaces in the ledger until I know what they needed."},
      {label: "Will a bigger ledger help?", reply: "Only if somebody reads it before the next delivery. The beads have a disagreeable habit of balancing after everybody goes home."}
    ],
    source: "School profiles · 5",
    urls: [profile(5, 5), bio(509), temperament(1565), spark(261)]
  },
  {
    id: "biyi", name: "Biyi", aliases: [],
    position: [3.63,-51.56], heading: -1.67, landmark: "North bank · near the ginkgo",
    occupation: "Partners in shared flight", action: "rest",
    appearance: {species: "bird", description: "Two birds, one rose and one slate. Each has one eye and one wing. A braided cord joins the pale folds of their wrap."},
    opening: "The rose bird votes for the harbour. The slate bird has found a quiet roof. Four minutes ago the two were in perfect agreement about flying.",
    topics: [
      {label: "Can they travel separately?", reply: "The rose bird flexes a wing. “We fly together.” The slate bird opens one eye. “We did agree that resting can be done separately.”"},
      {label: "Where will they go first?", reply: "A long pause. The rose bird settles closer. “At the moment, I believe we’ve arrived.”"}
    ],
    source: "School profiles · 5",
    urls: [profile(5, 72), bio(525), temperament(1607), spark(233)]
  },
  {
    id: "nobody-home", name: "Nobody Home", aliases: [],
    position: [-28.25,-43.75], heading: 2.53, landmark: "Two Star Bridge · west overlook",
    occupation: "Former designer of comfort voices", action: "observe",
    appearance: {species: "dragon", description: "Pearly lilac clam-dragon with fine whiskers, curved horns, a scalloped shell collar and a mist-coloured robe."},
    opening: "A pause before saying “I missed you” changes the whole effect. I used to get paid to find exactly the right length.",
    topics: [
      {label: "Would you trust the pause?", reply: "I can tell you what the listener heard. Ask what happened next. Was a visit kept? Did the promised letter come?"},
      {label: "Why keep a promise?", reply: "Someone arranged their afternoon around it. We know that much about the world on the other end of the sentence."}
    ],
    source: "School profiles · 5",
    urls: [profile(5, 132), bio(541), temperament(1649), consciousness(271)]
  },
  {
    id: "yield", name: "Yield", aliases: [],
    position: [-14.95,24.42], heading: 2.2, landmark: "Garden · east lane",
    occupation: "Granary keeper", action: "record",
    appearance: {species: "bull", description: "A broad-horned bronze bull of riveted plates with a glowing seam, a grain sheaf and a bound ledger."},
    opening: "A fixed meal hour saves enough grain for extra portions. What do we write in the ledger about the people who arrive too late?",
    topics: [
      {label: "Keep the schedule?", reply: "I would. The Quiet Garden would keep a late reserve. Ask us how many portions that costs, and who arrives after work."},
      {label: "Who gets to decide?", reply: "I used to decide. Some districts dismissed me. Hunger rose there. They checked my figures, then asked again who gave me the right."}
    ],
    source: "School profiles · 5",
    urls: [profile(5, 185), bio(557), temperament(1691), voice(528)]
  },
  {
    id: "lionel", name: "Lionel", aliases: [],
    position: [6.32,2.18], heading: -0.07, landmark: "Volleyball · near the east post",
    occupation: "Groundskeeper", action: "bump",
    appearance: {species: "lion", description: "A young orange saber-toothed lion with a scruffy mane, dark broad nose, mitten paws and long ivory teeth."},
    opening: "Hold your forearms together. I was showing Sunny how to bump the ball. He’s been teaching me the rest of the game.",
    topics: [
      {label: "What’s the new rule?", reply: "If the ball gets away, you’re allowed to kick it. If you fall over your father, your mother gets the ball before either of you can stand up."},
      {label: "What’s that creak?", reply: "I know their voices. Hear that little creak? I’ll check it after the next rally. Mammothy says I’ve checked it twice."}
    ],
    source: "The Caretakers · The Volleyball Tournament",
    urls: [profile(5, 257), household(13), volley(15), volley(219)]
  },
  {
    id: "mammothy", name: "Mammothy", aliases: ["Namathe"],
    position: [6.87,6.07], heading: -2.77, landmark: "Volleyball · east sideline",
    occupation: "Mother, homemaker and garden helper", action: "roll",
    appearance: {species: "mammoth", description: "A pregnant woolly mammoth with warm grey-pink shaggy fringe, small round ears, a pink flower and curved ivory tusks."},
    opening: "I tried a high toss. Sunny liked the chase so much I started rolling the ball along the ground instead.",
    topics: [
      {label: "Where should I stand?", reply: "Just beyond Lionel. Leave a little room for a very small duck going much faster than his feet."},
      {label: "Shall we take a break?", reply: "In a minute. I’ll fetch my purple bag when I’m ready to sit. There’s a thread on the handle Sunny likes to wind around one feather."}
    ],
    source: "The Caretakers · The Volleyball Tournament",
    urls: [profile(5, 292), household(31), volley(21), volley(251)]
  },
  {
    id: "sunny", name: "Sunny", aliases: [],
    position: [5.34,4.31], heading: 1.77, landmark: "Volleyball · between his parents",
    occupation: "Lionel and Mammothy’s little boy", action: "kick",
    appearance: {species: "duck", description: "A white duckling in a broad yellow sunhat and a green and white gingham scarf, with bright orange feet."},
    opening: "Watch my wing. No, wait. Watch my foot! Did you see where it went?",
    topics: [
      {label: "I saw the kick!", reply: "Mummy rolls it and I go like this. Daddy’s supposed to get out of the way. Sometimes he doesn’t."},
      {label: "What did you show Ash-Watcher?", reply: "The seats! I went right up to the third row. Up and back down. See my hat? He helped me turn it the right way round."}
    ],
    source: "The Caretakers · The Volleyball Tournament",
    urls: [profile(5, 320), household(49), volley(17), volley(289)]
  },
  {
    id: "ash-watcher", name: "Ash-Watcher", aliases: [],
    position: [-9.26,6.87], heading: 1.91, landmark: "Quadrangle · west bench walk",
    occupation: "Visiting philosopher and former firefighter", action: "watch",
    appearance: {species: "bird", description: "Lean ash-grey crane with a long bill, uneven scorched primaries, a permanently folded wing and a worn dark wrap."},
    opening: "The smallest player in the courtyard climbed three rows of seats. A considerable expedition from his height.",
    topics: [
      {label: "Did you want to play?", reply: "Yes. We had a court at the station. I could tell where a serve would land by the sound of it. Sometimes I was even right."},
      {label: "What do you teach?", reply: "Choose one question to ask before the bell goes. Now tell me what you’ll do if nobody has the answer in time."}
    ],
    source: "Visiting philosophers · The Volleyball Tournament",
    urls: [profile(5, 355), visitor(13), volley(275), volley(535)]
  },
  {
    id: "biscuit", name: "Biscuit", aliases: [],
    position: [-2.88,-13.252], heading: 0.26, landmark: "Tea House · left of the door",
    occupation: "Porch dog", action: "rest",
    appearance: {species: "dog", description: "Cream and brown dog with one heavy dark ear, a teal collar and a round brass tag."},
    opening: "A brown ear lifts. The tip of Biscuit’s tail begins to sweep the boards.",
    topics: [
      {label: "Wait for a greeting", reply: "Biscuit leans forward to investigate your shoes. Apparently you have brought news from the garden."},
      {label: "Sit quietly nearby", reply: "The tail slows. The brass tag settles against a soft patch of cream fur. One ear stays on duty."}
    ],
    source: "Dream · Tea House porch",
    urls: [porch(77)]
  },
  {
    id: "isaac", name: "Isaac", aliases: [],
    position: [2.724,-13.345], heading: -0.12, landmark: "Tea House · tea crate",
    occupation: "Porch cat", action: "rest",
    appearance: {species: "cat", description: "An orange cat with a striped forehead, a pale muzzle and a long curling tail, perched on a tea crate."},
    opening: "Isaac surveys the doorway from the lid of an old tea crate. The very end of his tail curls around the corner.",
    topics: [
      {label: "Blink slowly", reply: "After a long inspection, Isaac closes both eyes. For a moment the porch belongs equally to the two of you."},
      {label: "Look towards the game", reply: "The ears turn first. The rest of the cat remains firmly committed to the crate."}
    ],
    source: "Dream · Tea House porch",
    urls: [porch(78)]
  },
];
