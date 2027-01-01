# The world on several cores

The person who plays this wants the speeds to be true ("make it match speed for speed"), a planet that fills up with towns, and has said: "Please, dont just use one core, use what you require", and then "how about use 6". So: the page itself and up to five helpers.
Web Workers from the page's own files are allowed where the game runs (service workers, shared memory and downloads are not).

Where the time goes in a grown world (143 people, 8 towns, 4.6 ms a tick): people living in their towns 70 %, animals 6 %, chores of the morning 10 %, journeys 5 %, the rest between towns. So nine tenths belong to single towns, and towns hardly touch each other within a day.

## The idea

- Every copy has the whole world. The page draws, lives the town in view, and does everything *between* towns. Every helper lives several other towns.
- A helper lives its towns for one span of time, then says what has changed. The page puts all changes together, does what belongs to everybody (births, deaths, laws, journeys, wars, the calendar), and says what has changed since. Then the next span begins.
- At the beginning of every span all copies are the same, to the letter. `G.sameness()` gives one number for the whole world, so that tests can compare.
- With no helpers everything is as it is today, to the letter. That is the fallback everywhere: old browsers, the offline copy opened from a disk, a helper that breaks.

## When

| speed | who lives what |
|---|---|
| pause, 1x, 3x | the page alone, as today |
| 10x | helpers, spans of a quarter of a day (120 ticks) |
| 30x, weeks, a journey to another year | helpers, spans of a day (480 ticks) |

Under three towns or about 60 people it is not worth it: the page alone. How many helpers: `min(5, floor(navigator.hardwareConcurrency * 0.4))`, at least 1 from four cores on, none below. The menu has a line "Cores": automatic, or 1 to 6, kept for this computer only. They are started when they are needed for the first time, get the world as text, and are put to sleep (not ended) when the speed goes down.

## Who lives what: `G.mine`

`G.mine = null` means everything, as today. Otherwise `G.mine = { towns: { <id>: 1, … }, world: true | false }`. `world` is true on the page only.
`G.tick()` and everything it calls keeps to it:
- per town, only for the towns of this copy: people living, animals, fires, piles, the weather of a town, fights between houses, meetings, mines, ideas (`maybeIdea`), outings, disasters that strike a town, the chores of the morning for a town (`morning(n)`, n up to the number of towns), herds, whatever else has a town.
- between towns, only where `world` is true: the calendar, the sky, journeys on the road and at sea, arrivals, traders and messengers under way, births and deaths and everything else of `morning(0)` and of the late steps, laws and ties, war and peace between towns.
- `G.owns(town)` answers for one town. A part that has to know uses that and nothing else.

**Towns that touch each other** within a span are lived by the same copy: a fight in one of them with people from another, guests who act, a tunnel from one to the other. `G.groups()` puts them together before every span. The group of the town in view always belongs to the page. The others are shared out by how much work they were last time, the heaviest first.

**Coming and going.** Whoever sets out during a span leaves the town in the copy where they live; the page takes over the journey from the next span on. Whoever arrives during a span at a town that is lived elsewhere waits outside until the span ends. At these speeds nobody sees it.

## What has changed: `G.diff` and `G.patch`

The world is plain data, so one piece of code does it for all parts, also for those that are written later:
- objects field by field, as deep as needed; a field that is gone is gone.
- lists whose entries have an `id`: by id. New ones, changed ones, removed ones; order as in the copy that changed it, new ones at the end.
- lists without ids that grow at the end and are cut at the beginning (`log`, `thoughts`, `talks`, `verdicts`, `sown`): what was added; the log is put in order by its tick.
- the long rows of numbers of a land (`t`, `seen`, `wear`, …): only the stretches that changed.
- two copies changed the same number: both changes count. The same anything else: the page is right, and a counter goes up that tests look at. It should stay near zero; where it does not, something is lived by the wrong copy.
- Objects on the page stay the same objects. Pictures, cards and marks hold on to them.

To find the changes a copy keeps what the world was like at the beginning of the span. Make this cheap: a person changes about half of their fields in a day, a land hardly anything, the dead nothing. Aim: less than 25 ms for the page and 60 ms for a helper per span in a world of 150 people; split up on the page so that no picture waits longer than 8 ms.

**Chance.** `S.rng` goes on in the page. Each helper gets its own beginning for every span, made of the page's number, the first tick of the span and its place in the row. The same partition gives the same world, always. **Numbers for things** (`G.id()`): with n copies, copy k counts first + k, first + k + n, and so on; the page takes the highest one afterward.

**Caches.** They live outside of `G.S` and hang on objects, counts and ticks. After a patch `G.emit('patched', { towns: [...] })`: grids, crowns, boards, folk lists, knowledge and so on of those towns are made anew when that town has its turn the next time, not at once.

**What is told.** Helpers have no panels, no pictures and no sound. Of the events they send, the page needs those that panels and notices listen to (log, new, idea, voyage, town, war, row, pact, law, rule, faith, discover, learn, lost, deal, work and what `js/90-ui.js` to `js/92-*.js` listen to besides). They are collected with ids in place of people and things and sent again on the page after the patch. Logic that listens to an event has already done its part in the helper and must not do it a second time.

## The person who plays

- A note, a whisper, a wish, a new speed, a pause, another town in view: at the end of the running span. That is at most 1.6 seconds at 30x and 1.2 at 10x, usually half of it; when somebody chooses another town, the page hurries through the rest of its own span without drawing it.
- Saving happens at the beginning of a span, when the world is whole. When the window is closed in the middle of one, the last whole world is saved.
- If a helper breaks or says nothing for eight seconds: the page lives those towns itself from the beginning of the span, ends the helpers, and goes on alone. Nobody loses anything. The menu says so in one line.

## Files

`js/51-cores.js` (both sides: `G.mine`, `G.owns`, `G.groups`, `G.diff`, `G.patch`, `G.sameness`; also runs in Node), `js/97-crew.js` (the page: starts helpers, hands out, collects), `js/helper.js` (loads the logic files and waits), small hooks in `js/50-sim.js` and `js/99-main.js`, a line in the menu. Which logic files there are is asked from the page's own script tags, so that a new file is never forgotten. The tests load logic files by name; `51` must be added to that pattern everywhere (`/^([0-4]\d|50)-/`), or the logic goes into a file below 50 that sorts last.

## Proof

- `tests/cores-test.js`, in Node with `worker_threads`: after every span all copies have the same number; a world without helpers is the same as before this part existed; twice the same partition gives twice the same world; a war, a siege with guests, a birth, a death on a journey, a new town, a disaster and a street fight in the middle of a span; a helper that is killed; saving and loading.
- Six worlds of 45 years with and without helpers: births, deaths, food, inventions, towns, wars within the usual few percent.
- `tests/cores-page.js`, in the browser: steps of time a second at 30x and on a journey with 0, 1, 3 and 5 helpers; no picture longer than 50 ms at the end of a span; choosing towns, whispering, pausing, saving while it runs; no page errors.
- To be reached in a world of 150 people in 8 towns: 30x true on a computer where one core manages 13x, and a journey through time at least two and a half times as fast.

## A day in pieces

The first moments of a day hold the chores of the whole world. In one go they took up to 190 ms in a world of 90 people, on every single day, and at Weeks a day passes every 1.6 seconds. So `moment()`, `morning()` and `G._.dawn()` in `js/50-sim.js` are written as `function*`, and every `yield* rest()` is a place where a picture may be drawn, with the town in view at hand.
- `G.tick()` does a whole step in one go, as ever: in Node, in the tests and in the helpers. The page calls `G._.tickOn()`, which does one piece and says whether the step is over. What happens, and in which order, is the same to the letter.
- `G._.halfway()`: a step has begun and is not over. `G._.finish()` brings it to its end; `G.packing()` does that by itself, and another world forgets it.
- A listener for `day` with a lot to do wraps itself in `G._.inPieces(function* ...)` (`js/05-faults.js`), and whoever looks for a way on behalf of traders has it looked up in pieces first (`G.voyagesDaily.ahead`). Between two pieces nothing may be left that the picture would stumble over.
- `tests/pieces-of-day-test.js` watches over it, and `node tests/smooth.js <world> cores=3` shows what a picture costs while the helpers work.

Where the frame is shut off from its own address (`sandbox` without `allow-same-origin`) a helper cannot be started from a file; then it is started from a few words that fetch the file (`js/97-crew.js`, `tests/sandbox-page.js`).
