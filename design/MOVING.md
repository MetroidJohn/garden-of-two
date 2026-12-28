# Everything is drawn anew, and everything moves

The person who plays this asked for "a redesign of each item and building and people, and add animation to touch everything up together. And I mean everything."
How things look is in `design/ART.md`. This page is about how they move, and how artists who work at the same time do not get in each other's way.

## What good movement is here

- **Everything breathes, nothing twitches.** One looks at a town for an hour. Most of what moves does so slowly and little: a curtain, a flag, steam, a glint that runs along a blade every two seconds. Only fire, water and hands are quick.
- **Each thing moves in the way that belongs to it.** A bell swings, a wheel turns, a pot steams, a book turns a page, a basket creaks a little as if somebody had just set it down. If nothing on it moves in life, light moves on it: a glint, a shimmer, a shadow of a leaf.
- **A loop has no seam.** The last frame leads into the first one. A movement that goes and comes back slows down at both ends (0 1 2 3 3 2 1 0), it does not run like a clockwork.
- **Weight.** What is heavy starts late, moves a little too far and settles. What is light trembles. Before a blow comes the lift and a moment of stillness, after it the bounce.
- **Not all at once.** The machinery gives every building its own moment in the loop. Within one picture, give things different lengths (a flag of 6 frames at 140 ms, smoke of 8 at 170), so that they never fall into step.
- **What stands still must be good as well.** Frame 0 is the picture everybody sees most: in lists, on the map, whenever the game is paused, and for people whose computer is set to less motion.

## Items (`js/61-icons-*.js`)

`G.defIcon(id, rows, {n: 8, ms: 150, film: function (px, f) { ... }})`. `rows` is the still picture (16 rows of 16 letters, the art inside the middle 14 x 14, the ink line is added). `film` gets a `G.Px` with that picture on it and paints frame `f` (1 to n - 1) over it, or calls `px.clear()` and draws it anew. 4 to 8 frames, 90 to 200 ms each; a loop of one to two seconds, and for a glint a long pause in between.
The film is seen in the panels, in people's hands (shrunk to 10 x 10), on piles and in speech bubbles, all by itself.

## Buildings (`js/65-builds-*.js`)

`G.defBuild(id, {sw, sh, frames, ms, lights, smoke, draw(px, o), parts})`, described in `js/60-art.js`.
- The house itself is one still picture (`frames: 1`) wherever that is possible. What moves are **parts**, small pictures in front of it, each at its own pace: `{x, y, w, h, n, ms, when, line, fast, draw(px, f, o)}`.
- `when: 'door'` opens and closes whenever somebody goes in or comes out. `'use'` shows as long as somebody works there: the loom goes, the forge glows, the oven door stands open. `'home'` shows when somebody is in: a shape behind the window, a hand that waters the flowers. `'night'`, `'day'`, `'warm'`, or a function.
- `fast: true` for wheels, beams and sails: they turn as fast as time runs. Without it a part moves at a pace an eye can follow, however fast the years go by.
- Every building has at least two parts, homes and workshops three or more, one of them for `'use'` or `'home'`, and a door where there is one.
- `o.season` (0 spring, 1 summer, 2 autumn, 3 winter), `o.night` (somebody has light on), `o.v` (0 to 1, the same for one building forever: use it for small differences, so that no two houses are twins; pictures are kept by `Math.floor(o.v * 4)`, so whatever a house and its parts must agree on has to come from that number), `o.state`. The footprint and what `draw` can be asked for stay as they are: other files count on them.

## People (`js/62-people-art.js`, and the part of `js/70-view.js` that puts them on the screen)

What people do outdoors by day, measured in four worlds, tells what matters most: walk 40 %, sit 13 %, talk 8 %, work 8 %, dance and play 7 %, walk with something in both hands 7 %, sleep outdoors 6 %, stand 5 %, think or read 4 %, eat and drink 3 %. So the walk comes first, then sitting (they breathe, look around, scratch their head, swing a foot), then talking with their hands.
Work is short but it is what one looks at: felling, hammering, sawing, digging, hoeing, mowing, picking, kneading, stirring, grinding, sewing, writing, carrying water, throwing a net. Most used in the hand: iron and bronze tools, a stick, a knife, a stone, a pot, a needle, a quern, a plow, an axe, a spindle, a hoe, a sickle; while resting a book, a flower, a flute, a drum, a lyre.
The blow of a hammer is heard at 0.607 of a beat of 560 ms (`beat(560, 54)`): what lands in the picture has to land there.

## Plants, stones (`js/63-*.js`, `js/66-animal-art.js`)

`G.defNode(id, {sw, sh, gusts: 4, draw(px, o)})`: `o.wind` goes from 0 (still) to `gusts - 1` and back while a gust passes over the land. Leaves turn their light side, the crown leans, the trunk hardly moves. Reeds bend, flowers nod.

## A budget

- A picture is made when it is first needed. No single picture may take longer than about 2 ms to draw, and a building not more than about 24 different pictures in all (frames, parts and night together).
- `G.S` is never touched, `G.rnd` never called: `G.hash(...)` and `G.seeded(...)` give the same dice every time.

## How to look at your work

`node tools/film.js icons out.png bell,campfire` lays the frames side by side, `builds`, `nodes` and `animals` do the same; `node tools/film.js page out.html builds only=forge` makes a page on which it moves. The top of the file has all options (`season=3 night=1 use=1 home=1 door=1`). `node tools/sheet.js` shows still pictures. Look at every picture with the Read tool at least once large, the way a demanding art director would: cover the name, would a stranger know what it is? Is it the same hand as the pictures next to it, and as the models in `design/ART.md`? Is any pixel stray? Does the movement belong to the thing?
Then look at it where it lives: `node tools/scene.js out.png world=tests/worlds/w5.txt at=forge tick=170` shows a real town.

## Side by side

Everybody has a working copy, a branch and files of their own and leaves all others alone. What two need belongs to whoever has the file: write it down in your report. If a brush in `js/60-brush.js` has a fault, or you need one that several others would want as well, say so in the report and use a function in your own file meanwhile.
What other files call by name stays: ids, footprints, `o.state` and what it means, `lights` and `smoke` as places in the picture. Look with grep who uses what you change.
Draw what one sees most first, so that whatever is finished can already be used. Commit often, small, with a clear title, and push your branch. Never merge `main` or another branch; whoever leads does that.
Before you hand over: `node --check` on your files, `node tests/twice-test.js`, a look at the whole sheet and at a real town, and no picture that takes more than 2 ms.
