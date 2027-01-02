# Working on Life (until January 2, 2027: Garden of Two)

An 8-bit simulation of life in plain JavaScript. The person it belongs to plays it and does not program: speak plainly, say what changed in the game, not in the code.

## How a change gets into the app

1. `main` is exactly what is in the app. Build on a branch.
2. `node --check` every file you touched, then the tests of that part, then the whole round: `bash tests/all.sh <folder for logs>` (about ten minutes, three at a time). A failing test gets understood, not loosened.
3. Set `G.BUILD` in `js/00-core.js` to the day of the update and count `G.UPDATE` up by one. The menu shows both.
4. Merge into `main` with a commit whose title begins with `App update YYYY-MM-DD:` and says what is new, and push. (Tags cannot be pushed from a cloud session.)
5. Update the Claude artifact "Life" (slug `86c2443c-9dff-409c-bddf-2ce91617ad77`) with the changed files of `index.html`, `css`, `js`, `fonts` and, if they changed, the recordings in `sounds` (they are only there and not in this repository, see `design/SOUNDS.md`; only the packs that `node tools/pack-sounds.js` makes of them, because the storage of the app holds at most 512 files), and nothing else. At most 256 files at a time. An open game keeps its version until it is reopened.
6. Saved worlds must always load. Every new field needs a sensible value for a world that never had it (`tests/save-test.js`, `tests/old-live.js`).

## How the code is built

- Classic scripts on one global `G`. No libraries, no build step, nothing from the network. `design/ENGINE.md` is the contract, `design/PLANET.md` the land, and the other pages in `design` one part each.
- The order in `index.html` is the order of loading. `js/00` to `js/50` are logic and also run in Node, where the tests load them by name (`/^([0-4]\d|50)-.*\.js$/`). So a file that needs another one while loading must come later in the alphabet as well. `js/60` and up draw and need a page.
- `G.S` is the whole world as plain data. Caches stay outside of it and are rebuilt on `loaded`. In logic files only `G.rnd()` and its relatives, never `Math.random` or `Date.now`.
- `G` has fixed places for about a thousand names. Above that every look at it takes longer, and every moment of the game costs an eighth more. What only one file and the tests need goes on `G._` (`G._.name`). `tests/room-test.js` watches over that, and `python3 tools/room.py` makes room.
- Nobody stops because somebody else has stumbled (`js/05-faults.js`). Whoever runs what other files have written, for one person, one chore, one listener or one thing in the picture after the other, catches what goes wrong, hands it to `G.fault(error, who)` and goes on; `G.each(list, fn, gone)` does that for a list. In tests `G.strict` is true and a fault is thrown as ever. In the game it is one line in the menu, under "Behind the scenes".
- Parts extend each other by wrapping: `var old = G.x; G.x = function () { ... old.apply(this, arguments) ... };` and by events, `G.emit` and `G.on`. Guard what may be missing: `if (G.x)`.
- Time: 480 ticks are a day, 365 days a year. While days are lived one after the other, each tick has several steps (`G.steps()`: 8 in the app, 1 in the tests unless they set `G.C.STEPS`), and `S.tick` is no whole number in between. Feet, hands, words, animals and blows go by steps (`G.soon(n)`, `G.stepsSince(t)`, `G.beat()`); hunger, sleep, meetings and everything that belongs to a day go by whole ticks. When years fly by, a day that is lived stands for many (`S.flow`) and a tick is one step. Anything that takes months goes by `G.cal()` and `G.inYears()`, never by ticks.

## Traps we have already fallen into

- Lines are long. A `//` comment in the middle of one switches off everything after it. Use `/* */`.
- Two functions of the same name in one file: the second one silently wins, and two thirds of the people stood around hungry. `node tests/twice-test.js` finds those.
- Two parts gave different functions the same name on `G`. `python3 tools/twice.py` finds those, `python3 tools/loose.py` finds names nobody defined.
- What is meant for one town must run inside that town: `G.enterTown(t)`, and back.
- One wrong link in the tree of inventions moves everything behind it. `node tools/tree-check.js list=1` shows all of them with their real dates, and what needs something that came later.
- Measure over several worlds, not one: births, food, inventions and people should stay within a few percent. `node tools/history-run.js js <seed> <years> <seconds>`.

## When the player pastes a report

It begins with "Life, update N" and comes from the menu, "Behind the scenes". Every entry has how often, from when to when, the message, what somebody was doing, and the places it came through, the innermost first: `free 43-gear.js:98:12` is line 98, column 12 of `js/43-gear.js` as it was in that update (`git log --oneline main` shows which commit that was). Lines are long, so the column matters. `node tests/damage-test.js` breaks saved worlds in random places and is a good way to find something similar.

## Rules of this world, given by the person who plays it

- Ideas come from the people themselves, when they need something. Never from a button.
- On the first day there are no laws, faiths or politics. People create them, and societies grow apart.
- A year has 365 days. One can type in a year and watch time run there, with a stop button. The people must not break from it.
- A day is long enough to get everything done (six and a half minutes at normal speed), and the night as well. The planet takes 40 days to walk around.
- Treaties are called and worded like real ones. Places have names nobody has read before.
- Inventions come in the order they really came, and take their time: plastic around year 800 to 1000.
- Stone and ore never grow back. A felled tree stays felled: only a seed or a planted one grows. What is scarce is something people quarrel and fight over.
- What has been taken to the last piece is gone, reeds and herbs as well as clay and fish. New ones come only from a seed, a root, or somebody who plants them. Taking without thinking about the land has consequences, and people learn from them, slowly and each town for itself.
- Whatever burns needs fuel that somebody brings: wood, charcoal, coal, oil. A campfire that has gone out takes new wood and a fire drill.
- A building visibly takes its material out of the land.
- Whoever builds a new wall takes the old one down.
- Nobody is born knowing which trees feed them. The first two, and any child with an axe, may cut down a fruit tree or the old tree, and learn from it.
- Wild animals can hurt and kill people who go unprepared. Wounds heal a little every day, and the lightly hurt go on helping.
- Buildings wear out and are mended only when hardly anything is left, at about 15 in a hundred, and then altogether.
- A world begins with two couples (`S.pairs`), and the first thing each of them does on day 1 is to slip away together: both women come back expecting (js/41-dawn.js). Nobody ever wanders in. While there are few people, families are large and girls and boys even out (`G._.few`). Worlds from before keep their strangers.
- Whatever has roots can be dug out, stumps too (`G._.uproot`, js/27-woods.js): for a wall, or for the wood in it. Rocks and the old tree cannot. A second wish for a wall keeps what stands and fills the gaps, and every year a town closes the holes in its wall.
- To the first people the player is like a god, and a dream moves them strongly. With time and every generation that grows weaker.
- Boats and planes explore, settle and trade. Ports on connected water trade with each other.
- A tool helps only whoever holds or wears it. Who has none can wait, make one, ask, trade, negotiate, steal or fight for it.
- The player influences people through dreams, whenever somebody sleeps or rests. They may act on them over time, in their own way, and one can see what became of it.
- Whatever has to be made shows a picture and the day it was invented.
- Nobody joins a town by attacking it. Bands come walking, armed, from outside.

## Texts in the game

Warm, dry, concrete. American spelling. No exclamation marks, no em dashes, no emoji. No real countries, parties, religions or people. `node tools/talk-check.js` checks the conversations.

## What never goes in here

Names, addresses or anything else private about the person it belongs to, and no keys or passwords.
