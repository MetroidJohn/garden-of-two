# Under the ground

The person who asked for this game: "Are each resources limited? Trees get removed as the npcs take from it? Eventually, the npcs will need to dig into the earth, we will need to generate resources for them to recover from that." And: "I dont want stones
to refill. I need a limit on those. Material/resources is a reason people fight over."

So: what lies in the open is soon used up. Then somebody digs. What is down there is different in every place, it was there before anybody came, and it does not grow back either. Who has it and who does not is something people trade for, move for, quarrel and
fight about.

## What is there already

- `G.NODE[k].once`: rocks, flint beds, veins and oil seeps hold what they hold (`G.held(node, item)`, more or less by `node.v`) and never fill up again. An empty rock is gone (`G.removeNode`), an empty vein stays where it is, gray, with `node.out` = tick. Event
  'drained' {node, item, town}. Clay and sand are used up in the same way (js/28-gone.js); what lives comes back only from its own kind: design/NATURE.md, "What is gone is gone".
- What engines burn and how fast tools wear follows the calendar (`G.share()`), so that a year uses up about the same whether its days fly by or are lived one by one. Everything new must keep to that: test both.
- A town of 30 takes about 100 stones, 100 clay, 30 copper ore, 10 tin ore and 25 iron ore in 15 years, before it burns coal.

Three people work on this at the same time, each in a copy of their own. Whatever another part provides is asked for with a guard (`if (G.x)`), and a plain stand-in is used until it is there.

## Part 1, "ground": what lies below, and digging. js/24-ground.js (runs in Node), js/41-digging.js

`S.mines` = [mine], everything plain data, small:

    {id, k: 'quarry' | 'mine' | 'well', build: building id, town: id, x, y: the tile in front of it, name, by, byName, since,
     w: 28, h: rows (a quarry 6, a mine 40), dug: string, one bit per cell, packed (G.isDug(m, cx, cy)), depth: deepest row so far,
     gear: {props, ladder, windlass, lamp, cart, pump, bird: true when they have it}, water: row from which it stands under water, or null,
     inside: [{id: person, cx, cy, item}] who is down there right now, taken: {item: n}, finds: [{k, t, who, words}], story: [{t, text}], fell: [{cx, cy, t}] cells that have come down again, shut: tick when they left it for good}

- `G.CELL` = {id: {name, hard: 1..6, gives: {item: n}}}: earth, clay, gravel, stone, hard (very hard rock), flint, coal, copper, tin, iron, gold, salt, gem, oil, water, cave (an empty hollow), bone (a very old bone), lost (something somebody lost a long time ago).
- `G.cellAt(m, cx, cy)`: which cell lies there. Row 0 is right below the grass. It comes from the seed of the planet and the place alone, is the same forever, and is never saved. Earth and clay on top, then gravel and stone, seams of coal that run through several
  columns and sink a little to one side, veins of ore that wind downward, gold and gems deep, water that begins somewhere, now and then a cave. What a place has depends on the land around it: mountains have ore, plains have clay, coal and salt, dry land has oil,
  river land has gravel, clay and water. **No place has everything.** `G.CELL_INK` is made by part 2.
- `G.belowOf(t)` = [{item, n, row}]: what lies under the country around a town, all of it, for balance and tests. What people know of it: `G.knownBelow(t)`: only what can be seen from the tunnels or was found on the surface.
- `G.leftFor(t, item)` = {open: n, below: n}: what this town can still get in the open within reach, and from the cells it can see in its mines. `G.leftFor` is what part 3 builds on.
- `G.mineAt(buildId)`, `G.minesOf(t)`, `G.mineWords(m)` (one line: "Fourteen down, eleven across. Coal, a little copper, and it drips.").
- A mine is a source like any other: a node of kind 'digging' at its entrance has in `have` what can be reached right now, so that `G.nearestNode`, `G.takeFrom` and the job 'gather' go on working. Whoever works there goes inside and is not seen on the grass
  (`p.in`, as in a house); every load takes away the cells it came from. People follow a vein, look for the next one when it ends (sideways, then deeper), and carry a lot of plain earth up on the way: the heap beside the mine grows.
- How deep one can go depends on what a town knows and has built: digging stick and basket: a pit of 2 rows. Quarry: 6 rows, wide. Mine with props and ladder: 12. Windlass and lamps: 20. Carts on rails: faster. A steam pump: below the water, 30. Drill and electric light: 40.
- Inventions, each with picture, recipe, dates and sentences like all others (js/10-catalog.js, js/11-recipes.js, design/ITEMS or tools/item-check if there is one; look at how the war items were added): quarry, mine, windlass, mine_lamp, mine_cart, mine_pump, blasting (needs gunpowder),
  oil_well, rock_drill. New raw materials: salt (keeps meat and fish: salted_fish or salted_meat) and gem (ring). They come from need, like everything else: no stone left within reach, sore feet from walking to the last rock, a vein that went on into the hill. Nobody in the early
  years has to know any of this: the surface lasts 25 to 50 years.
- What can happen down there, rarely: a part comes down (fewer with props), water breaks in, bad air (a bird helps), somebody is stuck for a night and all dig. Deaths very rare, never the last people. A tremor (js/22-disasters.js) can bring a part down. And finds: a cave with crystals, the bone of
  something enormous ("Nobody could agree on which end was the front"), a pot of their own great-grandparents. Chronicle kind 'dig', at least four variants for everything that happens often.
- Old worlds: nobody may be stuck. A town that has already used up something knows how to begin digging within a year or two.

Built so (js/24-ground.js, js/41-digging.js), beyond what is written above: a mine also has `cx`, `cy` (its land on the planet), `loose` {item: n} what lies ready beside the entrance, `heap` cells carried up so far, `rows` and `hard` (how deep and how hard a rock
they can manage now), `saw` {item: 1}, `air` (calendar tick until which nobody goes in), `stuck` {ids, since, work, cells} or null. Everything that is seen to stand down there is paid for in wood from the stores of the town: a log for 5 or 6 new cells in soft ground
and for 9 in rock, 2 sticks and now and then a cord for a new row of the shaft, a plank for 8 cells of rails; none in a quarry. `wood` = logs that went in so far (three are a tree), `owed` {log, stick, cord, plank} = what has been dug and not been propped up yet. From 1.5 logs behind they wait and fetch wood
(`G.digNeeds(t)`), unless somebody impatient goes on until `dare`; then it comes down much more easily. Whoever is inside also has `st` 'walk' | 'dig' | 'back' | 'wait' and `to` [cx, cy]. The shaft is column 14. `b.look` = {stage 0..2, heap 0..3, gear}.
`G.reach(m)` = {dist, edge: [[cx, cy, kind, may]], have, more, rest}, `G.wayDown(m, cx, cy)`, `G.dugCells(m)`, `G.sketchBelow(m)` (letters), `G.landBelow(t)` = {share, has: which of the eight things lie there at all}, `G.howFar(t, item)`, `G.pinchOf(t, item)` 0..1 how scarce it is in the open, `G.lacking` (called by the list of
jobs), `G.canDelve(m, item)`, `G.digWish(id)`, `G.digPlan(t)`, `G.shakeMines(t, force, odds)`, `G.oreWord(item)`, `G.inWords(n)`. Within reach means 30 steps from the fire. Events: 'mine' {what: opened | seen | deeper | gear | find | fall | water | air | stuck | free | dead | shut, mine, town}, 'dug' {mine, cx, cy, cell},
'drained' also for a vein in a mine (then with `mine`). Inventions of this kind carry `dig: true`: nobody thinks of them while there is enough lying about.

## Part 2, "mineview": what one sees. js/61-icons-ground.js, js/65-builds-11.js, js/76-mine-view.js

- Icons for the new inventions and raw materials, in the style of the others (js/61-icons-*.js, G.icon). Buildings, each growing with what it is: the quarry (a stepped pit that gets wider and deeper: small, middle, large), the mine (a timber frame over a shaft or in a hillside, then with windlass, then with
  a wheel tower, rails and a cart), the heap beside it that grows, the pump house with steam, the oil well (first a wooden derrick, then a nodding pump that moves). By day, at night with a lamp at the entrance, in winter with snow. `o.look` or `b.look` {stage, heap, gear} says which.
- An empty vein: gray rock with the holes one can still see. A rock that is half used up is smaller. Ground where a rock used to be keeps a few chips for a while, if that is cheap.
- **The cutaway**: click on a mine or quarry and see into the ground, like into an ant farm. All cells with their own texture, in layers, lit from the lamps of those who are down there right now; tunnels that people have really dug, with props, ladders, rails; the people inside as tiny figures who hammer and carry;
  water that glitters, coal seams, veins that sparkle a little, crystals, the big bone; darkness where nobody has been, with only a hint of what lies behind the wall next to a tunnel. On top a strip of grass with the building and the sky of the hour. It moves (lamps flicker, drops fall, somebody climbs), it can be scrolled
  with the wheel when it is deep, and pointing at a cell says what it is. Beside it: the name, who began it and when, how deep, what came out of it so far (icons with numbers), who is down there, what was found, its story. The card follows the pattern of the other cards in js/90-ui.js and js/91-society-ui.js; keep the change in js/90-ui.js to one or two lines.
- Until part 1 is there, work with a stand-in of your own that makes a mine from a seed (tests only).

## Part 3, "scarce": what people fight over. js/49-scarce.js

- `G.lackOf(t)` = [{item, n: 0..1, since, words}]: what a town is running out of, worst first; from `G.leftFor`, what it needs for what it is building and making, what it burns and wears out. Kept as `t.lack`, looked at every few days. `G.richOf(t)` = [{item, n}]: what others would like to have.
- People notice: they walk farther and say so, the price of a pick goes up, somebody counts the stones. A town looks for help in this order, depending on who decides there, on its ideals and on how it gets along with its neighbors: save (a law of its own: a basket a day, melt down old tools, take stones from ruins), dig (part 1),
  send somebody to look for new country with ore in it and found a town there (js/48-voyage.js), trade (what is rare is worth more: caravans carry it, and somebody becomes well known for having it), ask a neighbor for the right to dig in their hill (a promise with a price, `tie.dig` = {by: town id, item, since, until, price}),
  take it.
- **Quarrels over it, at every size.** Two people: who saw the vein first, who took more than their share, whose heap it is (reasons for js/49-feuds.js). Groups inside a town: does the mine belong to all, or to those who dig (ideals own, free, earth: digging hurts the ground). Towns: rows in js/49-laws.js (ore is there already; add stone, coal, the same hill claimed
  by two, a fence, somebody from there digging at night), wars with a name and a goal (js/49-war.js): whoever wins gets the right to dig there for ten years, or the hill itself, and the peace says so. Countries and coalitions (js/49-realms.js) form around it: those who have it, and those who do not.
- It must be a real reason, seen in numbers: over ten worlds of 90 years, about a third of all quarrels between towns and a third of wars should be about materials, without more wars in total than before (js/49-war.js keeps the pace). Nobody starves because of it, and inventing goes on: a town without tin gets it from somewhere, later, at a price.
- It shows: on the card of a town what it has plenty of and what it lacks, in words and icons; for a quarrel or a war what it is about.

## Part 4, "pass": ways through the mountains. js/25-passes.js, pictures with the works (js/65-builds-9.js) or in js/65-builds-12.js

The player: "Mountain passes(like the earth) should be able to be dug."

- Rock that nobody could walk through (ground kind CLIFF) can be dug away, tile by tile, by people with picks. Thin mountains get a **pass**: a narrow way cut open between two walls of rock. Thick ones get a **tunnel**: a portal on each side, and between them a way that is walked in the dark, with lamps.
- `S.passes` = [{id, k: 'pass' | 'tunnel', name, town, by, byName, since, done, tiles: [[x, y, state]], ends: [[x, y], [x, y]], stone: how much came out, used: how often somebody has walked through, shut: tick when it was buried or closed, story: [{t, text}]}]. `G.passAt(x, y)`, `G.cutAt(x, y)`: is this tile
  dug. A cut is kept and saved, everything else about the land still comes from the seed. `G.tileAt`, the walking grid, the ground painter and the map of the planet know about it.
- Every tile gives stone (and what lies in it, `G.cellAt` of js/24-ground.js if it is there), and costs time: with a stone pick a few days of work each, with iron less, with blasting (js/41-digging.js) or a drill much less.
- They dig because they need it: the way to a neighbor, to water, wood, ore or fields goes a long way around; travelers complain; a valley has no other way out; the town wants stone. Or because somebody dreamed it ("dig a tunnel through the mountain", "make a way through the hills"). It is planned, asked for, begun from one side or from both,
  and finished by many hands, like the other great works (js/49-works.js). The day both sides meet is a big day.
- Journeys, traders, settlers and war bands take the shorter way. A pass can be guarded, a tremor or a landslide (js/22-disasters.js) can bury it, and then it is dug free again or given up.

## Part 5, "under": mines that meet, and ways nobody sees. js/42-under.js, with js/41-digging.js, js/49-war.js, js/76-mine-view.js

The player: "Mines should have a possibility of connecting to each other from underground. (Maybe for when forces are at war, they can eventually build a connecting path underground to come out the other end for a somewhat 'sneak attack')"

- **Mines meet.** Two mines of one town that lie near each other (entrances within about 40 tiles) can grow together: when the tunnels of one reach its edge on the side of the other, and there is a reason (water that could run off, bad air, a vein that goes on over there, a shorter way for the loads), they dig a gallery between them. `S.galleries` = [{id, a, b: mine ids (or null for a way out into the open),
  ax, ay, bx, by: the cells where it opens, len, done: 0..1, town, since, open: tick, k: 'gallery' | 'escape' | 'siege', wood, story}]. One day somebody hears knocking from the other side; the day they break through is a day to remember. After that people can go in here and come out there, water runs to the deeper one, air is better, one cart serves both. A cave-in can close it.
- **Neighbors underground.** If the two mines belong to two towns whose lands touch, they can meet by accident: friends shake hands in the dark and laugh about it; towns that do not get along have a new row ("Whose coal is it?", js/49-scarce.js, js/49-laws.js), and two crews who stand there with lamps and picks and do not know what to say.
- **In war: the way under the wall.** An army that finds a wall or many defenders in front of it can dig: from its camp out of sight, or from a mine that is close, a narrow tunnel (`siege`) toward the middle of the other town. It takes days, wood for props, and people who know how to dig. They come up at night behind the wall, near the stores or the square, and the surprise is worth a lot (fewer are awake, the wall and the
  tower do not count, somebody opens the gate from inside). For js/49-war.js this is one more way to fight: it is chosen by careful, clever commanders and against walls, seldom, and it is told.
- **Those inside can notice**: a bowl of water that trembles, dried peas that dance on a drum, a dog that stares at the floor, a cellar that got a crack. Then they dig toward them, let water in, or simply sit in a circle around the place where the ground begins to move, and wait, which is worse. A tunnel can fall in on those who dig it (rarely somebody dies).
- **A way out**: a careful town with a wall may dig one for itself (`escape`), for bad days: children and old people leave by it when an attack comes or the woods burn. Who knows about it is a secret, and secrets are told (js/49-morals.js).
- True history for the words: sappers at Ambracia in 189 BC, at Dura-Europos about 256, listening with drums and bowls in Vienna in 1529.
- It costs what it shows: wood for props, days of work, lamps. Everything can stop in the middle; saving works; no body and nobody is lost down there.
- What one sees: in the cutaway a gallery leaves the picture at the side with a small sign ("To Second Try"), and a click goes there; while they dig, how far it is. On the grass nothing, only now and then a little earth that sinks. In a war the moment when the ground opens and people climb out with lamps under their coats. A line on the cards of both mines, and in the story of the war.
- Built so (js/42-under.js, js/77-under-view.js): a gallery also has `why` (water, air, vein, way, near, met), `shut` (tick when it was given up), `owed`, `next`, `knock`; an escape has `build` (the cellar it begins in) and `who` (those who know); a siege has `foe`, `trip`, `heard`, `how` (dig, water, sit). For an end in the
  open ax, ay or bx, by are tiles on the grass. A band that digs has `trip.hole`, and `trip.climb` on the night it comes up; such a fight has `fight.below` = 'sly' | 'met'. A mine that a gallery keeps dry has `drained`. Somebody who has gone through has `act.dig.far`.
  `G.galleriesAt(m)`, `G.galleryOf(id)`, `G.galleryWords(m)`, `G.growTogether(t)`, `G.digEscape(t)`, `G.fleeBelow(p, trip)`, `G.siege(trip)`, `G.siegeWords(trip)`, `G.meetUnder(m, n, where)`. Event 'under' {what: begin | knock | open | closed | heard | dig | water | sit | met | flooded | fell | ring | up | used | told | friends | foes, gallery}.
- How often: in a town with two mines or more, a gallery every ten to twenty years; in a war against a town with a wall one time in four; an escape tunnel in one walled town out of three.

## Writing

As everywhere: warm, dry, concrete, American spelling, no exclamation marks, no em dashes, no real places or parties; neither side is right; when somebody dies, no joke.
