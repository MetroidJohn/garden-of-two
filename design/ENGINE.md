# Engine contract

**The land has grown into a whole planet: read design/PLANET.md. Where it differs from this page (map size, G.S.map arrays, G.S.nodes), design/PLANET.md is right.**

Garden of Two is a small 8-bit world that runs in a browser page or installed as a desktop app. It starts with one man and
one woman with nothing, in a garden that feeds them. They have ideas, gather parts, make things, fall in love, have children,
grow old, and hand everything on, climbing from the stone age to roughly today. Several builders write separate files at the same time; this page is what makes them fit.

## Ground rules

- Plain JavaScript in classic scripts, no modules, no libraries, no build step, nothing loaded from the network. Every file adds
  to the global `G`. Files load in the order of their numbers. The same files must run under double-click (`file://`) and in Node
  for the logic files (`00` to `50`), so no `document` or `window` at load time in those.
- Write only the files you own. If you need something from another file that is not there yet, code against this contract and
  guard for its absence; do not write a stand-in inside someone else's file.
- Everything in `G.S` is plain data that survives `JSON.stringify` (the three typed arrays in the map are handled by the saver).
  Keep caches and lookups outside it, and rebuild them on the `'loaded'` event.
- Use `G.rnd()` and friends for anything that changes the world, `G.hash`/`G.seeded` for anything only drawn. Never `Math.random`
  or `Date.now` in logic files.
- Clear names, short functions, a one-line comment where the reason is not obvious. American spelling. No emoji anywhere.
- Text that comes from people or from Claude is text, never HTML: use `textContent`.

## Time

10 steps a second at normal speed, 480 ticks a day, 365 days a year. A tick has `G.steps()` steps while days are lived one by one (8 in the app, chosen in the menu, 1 in Node): see the head of `js/00-core.js`. `S.tick` counts what is lived; the calendar is a layer on top (`S.cal`), so that time can fly: use `G.since(tick)`, `G.inYears(n)`, `G.cal()`, `G.today()` and `G.rare(p)` for ages, seasons and anything that happens so many times a year, and plain ticks for what is lived. See `js/00-core.js`: `G.date()`, `G.stamp()`,
`G.darkness()`. A tile is 16 art pixels. Positions are in tiles; a person at (x, y) = (10.5, 8.5) stands in the middle of tile
(10, 8), and that point is their feet.

## The world state, `G.S`

    v, seed, rng, tick, next        version, seed, random state, time, next free id
    map: { w, h,
           t:    Uint8Array  ground kind per tile (G.T, below)
           seen: Uint8Array  1 where someone has been near enough to see
           wear: Uint8Array  foot traffic 0..250; 90 and up shows as a dirt path; 254 is a stone path, 255 a paved road
           camp: {x, y}      the middle of the clearing in the garden, where the first fire will go
           garden: {x, y, rx, ry}
           bridgeSpot: {x, y}  top-left tile of a 4 wide, 2 high stretch across the river }
    sky: { kind: 'clear' | 'cloud' | 'rain' | 'storm' | 'snow' | 'blizzard' | 'fog' | 'heat' | 'wind', until: tick }     the sky of the town one is in: town.sky, js/21-climate.js
    nodes:   [{ id, k, x, y, v, have: {item: number}, cut }]      k is a key of G.NODE; v is 0..1 for looks; cut is 0 or the tick it was felled
    animals: [{ id, k, x, y, px, py, face, st }]                  k: deer rabbit boar goat duck (huntable, G.GAME), hen bird butterfly; face -1 left, 1 right
    builds:  [{ id, k, x, y, w, h, tick, by, v, state }]          x, y is the top-left tile. k is an invention id, or:
             'stock'  the shared pile where everything is kept, state 0..3 for how much is in it
             'site'   something being built: { what: invention id, done: 0..1 }
             'lamp'   a lamp post, state 0 lantern, 1 electric.  'pole' a telegraph or power pole
             car, airplane, balloon and rocket are builds too; state 1 while they are out driving or flying
             fuel: what there is to burn in whatever burns or runs, and dim 1 when nothing is left: see "What burns" below
             doomed and wreck: an old building being taken down has doomed set and wreck 0..1, how much of it is gone
             field state: 0 bare, 1 sown, 2 growing, 3 ripe. campfire state: 0 burning, 2 embers, 1 cold ash (js/49-fire.js)
    people:  see below
    gone:    [{ id, name, sex, born, died, mom, dad, mate, kids, look, calling, made, why }]     the dead, kept short
    stock:   { item: number }                                    what the village owns, shared by all
    known:   { invention id: { tick, by, byName, n, how, from, who } }     what the town whose turn it is knows: G.S.known points to town.known (js/38-knowing.js, design/SOCIETY.md). n: how many it has made
    firsts:  { invention id: { tick, by, byName, n, town } }     the first time anywhere, never forgotten. n: how many there have ever been
    projects:[{ id, what, by, first, since, have: {key: number}, stage: 'gather' | 'make', site: build id or null, spark, why }]
             first: true when nobody in this town knows how to make it yet (an idea), false when it is one more of something known
             why: what drove them to it, a full sentence: "Ben has carried nine armfuls of berries home today."
             spark: the thought itself, in their own words
             toward: null, or the id of the thing they really want, when this idea is a first step to it (a rock knife, because the
             reeds for a basket need cutting)
    custom:  { id: invention }   ideas Claude dreamed up in this world: the same fields as G.INV plus
             { from: 'claude', art: [16 strings of 16 palette letters], look: 'hut', paint: 'rv' }
             or { from: 'them', form: 'hat', mat: 'reed', art, paint }: something one of them thought up on their own, by their own
             small neural network, from a form and a material (js/12-forms.js), such as a "Reed hat". They come up at any moment.
    pool:    [custom ids]        ideas from Claude still waiting for someone to think of them
    talks:   [{ t, topic, a: person id, b: person id, names: [a, b], lines: [[person id, text], ...] }]     the last 40 conversations, newest last
    thoughts:[{ t, who, name, kind: 'idea' | 'dream' | 'word' | 'feeling' | 'wonder', icon, text, then, what }]     every bubble in plain words, the last 400, newest last.
             text: "Too many trips with full arms, so he thought of a basket."  then: what came of it so far, or '': "He made it two days later. It helped."
    faiths, rite, and p.faith, p.wonder, p.doubt: see design/FAITH.md
    asks:    [{ id, who: person id, name, want, text, since, answer: custom id or null }]
             needs that nothing they know can solve. text is a full sentence: "Ben cannot find any way to keep the rain out of
             the stores." The person shows a question mark until it is answered. Claude makes the answer: see design/LINK.md
    log:     [{ t, kind, text, who: [ids], what: id or null, big: bool }]
             kind: start idea new home love birth death arrive season feast era note

A person:

    { id, name, sex: 'm' | 'f', born: tick (may be negative), from: 'garden' | 'born' | 'traveler',
      mom, dad, kids: [ids], mate: id or null,
      x, y, px, py       feet now, and feet one tick ago (the display slides between them)
      dir                0 down, 1 up, 2 left, 3 right
      pose               stand walk carry work sit sleep talk think dance eat
      tool               item id drawn in the hand while working, or null
      carry              { id, n } or null
      say                { icon: item or ui icon id, text: what they say or undefined, until: tick, kind: 'say' | 'think' } or null
                         a bubble over the head. text is up to 60 characters of real words
      look  { skin 0..5, hair 0..7, style 0..5, eyes 0..3, beard 0|1, dye 0..7 }
      trait { curious, hardy, kind, playful, careful }   each 0..1
      need  { food, water, rest, warm, company, joy }    each 0..100, 100 is content
      health 0..100, sick: 0 or the tick it ends
      skill { gather, craft, build, farm, hunt, fish, cook, care, art, study }   each 0..100
      wear  { id: 'leaf' or a clothing id, since: tick }     what they have on, and it always shows on them
      head  null or the id of a hat or cap; G.item(head).form is 'hat' (wide brim) or 'cap' (close-fitting), .paint two palette letters
      feet  null (bare), 'sandals' or 'shoes'
      home  build id or null
      in    build id or null: they are inside that building right now. In a leaf_bed or lean_to they lie in plain sight on top of
            it (draw them over the building, side by side); in any other building they are out of sight and the building shows
            it (lit window or a small z drifting up at night)
      bond  { person id: 0..100 }
      preg  { due: tick, dad: id } or null, lastBirth: tick or null
      dream null, or a note from the player on its way into their sleep: { text (what the player wrote, up to 140 characters),
            state: 'waiting' (until they next sleep) | 'dreaming' | 'dreamt', saw: what they dreamed, one sentence, or '',
            want, id: the invention it points to or null, became: the invention that came of it or null, sent: tick }
      made  [ids this person was first to invent]
      bother { want: 0..100 }   what is wearing them down: carry, food, warmth, rest, gather, craft, joy, health, learn, store,
             travel, love, wonder. It builds up from what really happens to them (another trip with full arms, a cold night, sleep on bare
             ground), and when it gets strong enough and the parts for an answer exist in their world, it turns into an idea.
      act   what they are doing (private to js/40-mind.js) }

`G.item(id)` gives any raw material, invention or custom idea. `G.nameOf(id, n)`, `G.either('fish|meat')`.

## Events

`G.on(name, fn)`, `G.emit(name, data)`:

    'loaded'              a world was created or loaded; rebuild every cache
    'day', 'season' {season, year}, 'era' {era}
    'idea'  {p, project}      someone has just thought of something nobody has made
    'new'   {id, by, tick, town, again}    it has been made for the first time in this town: the big moment. again: it had been invented elsewhere before
    'made'  {id, by}          one more of something known
    'love' {a, b}, 'birth' {p, mom, dad}, 'death' {rec}, 'arrive' {p}
    'log'   entry
    'ground' {x, y}           the look of this tile changed (seen, path, stone path)
    'fx'    {type, x, y, extra}   heart spark note puff leaf splash new star chip; x, y in tiles
    'pick'  {type, id} or null    the player clicked something: person, build, node, animal

## Who writes what

### js/20-world.js — the land

    G.T = { GRASS:0, MEADOW:1, WOODS:2, SAND:3, GRAVEL:4, SHALLOW:5, DEEP:6, CLIFF:7, HEDGE:8, GARDEN:9, ICE:10, DRY:11, JUNGLE:12 }
    G.makeMap(seed)            fills S.map, S.nodes, S.animals (ids from G.id()); S already exists
    G.refreshGrid()            rebuilds the private walking grid from map, nodes and builds; runs on 'loaded'; call after any change
    G.canStand(x, y)           is this tile free to walk on
    G.path(x0, y0, goal, opt)  A* over tiles, 8 directions, no cutting corners. goal: {x, y, w, h, near}. near 0: onto the tile;
                               near 1: onto any free tile touching the rectangle. Returns [x, y, x, y, ...] without the start,
                               [] if already there, or null. Shallow water is slow, paths are fast, deep water, cliffs, hedges,
                               solid nodes and buildings (except field, leaf_bed, story_circle, bridge, water_channel) block.
    G.paceAt(x, y)             walking speed factor of a tile (path 1.25, stone path 1.45, road 1.6, grass 1, woods 0.9, sand 0.9, dry 0.95, ice 0.6, shallow 0.45)
    G.freeSpot(w, h, opt)      {x, y} for a new building near the camp, or null. opt.on: 'land' (default), 'shore' (land touching
                               water), 'water' (on water, one side touching land people can reach), 'river' (map.bridgeSpot).
                               opt.near {x, y}; opt.far: prefer the edge of the village (fields, pens, mills). Leaves a one-tile gap to other
                               buildings, never blocks the garden gates or closes anyone in, only on seen ground; may clear small
                               plants (it removes those nodes), never trees or rocks.
    G.nearestNode(item, x, y, opt)   nearest reachable seen node with at least 1 of the item. opt.skip: set of node ids
    G.takeFrom(node, item, n)  takes up to n, returns how many. Felling: when an oak or pine gives its last log it becomes a stump
                               (cut = tick), gives nothing, and is a full tree again after 4 years.
    G.growNodes()              once a day: regrow by G.NODE amounts, times the season (fruit, berries, leaves and so on: spring 1, summer 1.2,
                               autumn 1, winter 0.25; inside the garden winter is 0.7; stones, clay and ores ignore seasons)
    G.reveal(x, y, r)          marks tiles seen, emits 'ground' for new ones, returns how many were new
    G.frontier(x, y)           a reachable tile at the edge of the known world to go and explore, or null when all is seen
    G.waterNear(x, y)          nearest reachable tile from which to drink (touching or in shallow water), or the well
    G.entrySpot()              a reachable spot far from camp where a traveler appears
    G.tread(x, y)              one footstep: wear goes up a little, emits 'ground' when it crosses 90. Never on garden beds or fields
    G.fadePaths()              once a day: unused dirt slowly turns back to grass. Stone paths stay
    G.pave(n, kind)            turns the n most trodden tiles into 'stone' path (254) or 'road' (255), nearest the camp first, connected
    G.animalsTick()            cheap wandering; called every tick
    G.huntable(x, y)           nearest reachable animal of a kind in G.GAME (no goats once there is a pen, no ducks out on deep water)
    G.removeAnimal(id), G.growAnimals()    daily: hunted animals come back from the edges of the map within 2 to 4 days, so there
                               are always about 5 deer, 3 boar, 7 rabbits, 4 goats and 4 ducks about, and hunting never empties the land

The land, 288 x 160 (always read it from G.C.W and G.C.H), different for every seed, always complete. It is a planet: x wraps around (the last column touches the first), y does not. Every x is kept in 0 <= x < W; use G.dx(from, to), G.wrapX(x) and G.dist from js/00-core.js for every distance,
direction and step, so that paths, nearest things, animals and the edge of the known world all go the short way round. Buildings and wide nodes never straddle the seam (x + w <= W). Ground borders and noise must match up across the seam.
- The poles: the top and bottom rows are ice (ICE:10, slow to walk on, nothing grows), with a ragged edge; nobody can go further north or south.
- The far side, about half a world away from the garden, has its own character: a dry golden steppe (DRY:11) with oil seeps, and a sea with small islands, but always with land or fords enough that somebody can walk all the way around the world and come home from the other side.
- It should feel like a whole planet: two or three continents of different shapes with seas, islands, capes and bays between them, joined by land bridges, fords or ice so that every shore can be reached on foot in the end; several mountain ranges, lakes and rivers; woods, meadows, a dry steppe, a warm JUNGLE:12 near the middle latitudes
  (dense, big leaves, rubber trees, bright birds, pace 0.8), cold pine country toward the poles. The home region described below lies on the largest continent and keeps its sizes and distances: everything the first years need is as near as before.
- The garden sits near the middle of its continent (x about half of W, y about half of H): lush GARDEN ground about 23 x 17, ringed by a flowering HEDGE with a three-wide gate on each
  side. Inside: the old tree (2 tiles wide) at the top, `camp` in an open clearing at least 4 tiles in every direction, at least 3 fig trees,
  3 apple trees, 7 berry bushes, tall grass, flowers, herbs, and a little spring-fed pool with reeds, so nobody can starve.
- A river three tiles wide winds from the mountains in the north to a lake in the south, 12 to 18 tiles to one side of the camp (either side,
  by seed). It has at least two fords people can wade, so all land is reachable on foot, and one bridgeSpot near the camp.
- North: CLIFF mountains with GRAVEL foothills, rocks, flint, copper, tin, coal, iron and gold. The nearer the peaks, the rarer.
- One side: deep WOODS of oak, pine and hazel with mushrooms, bee trees and nests. The other: MEADOW with wild grain, flax, tall
  grass, roots, herbs, flowers and goats. South: the lake, SAND, shells, reeds, clay banks, fishing spots.
- Within 16 tiles of the camp there is always some of: rocks, flint, clay, oak, pine, reeds, tall grass, wild grain, fishing.
  Everything in G.NODE exists somewhere reachable, several of each; ores at least 3 of each. Rubber trees stand in the warm
  corner by the lake, oil seeps out in the far meadow or foothills.
- Trees in the woods stand at least two tiles apart so nobody gets stuck. About 4000 to 5500 nodes in all, denser near home. Making a world may take up to 700 ms.

### js/30-people.js — bodies, love, families

    G.newPerson(opt)       opt {name, sex, age, mom, dad, x, y, from}; adds to S.people and returns the person
    G.age(p), G.stage(p)   years; 'baby' under 2, 'child' under 12, 'teen' under 18, 'adult' under 60, 'elder'
    G.person(id)           living person, or the record from S.gone, or null
    G.alive(id), G.kin(p)  kin: {parents, partner, siblings, children, grandchildren, grandparents} as records
    G.related(a, b)        true if either is an ancestor of the other or they share any parent or grandparent
    G.couldPair(a, b)      both 18 or over, both single, attracted, not related, ages within 14 years
    G.bond(a, b, n)        changes how close two people are, both ways, 0..100
    G.calling(p)           'Potter', 'Fisher', 'Maker'... from their best skill; 'Baby', 'Child' for the young
    G.peopleDaily()        once a day at dawn: aging, falling in love, expecting, births, illness, travelers, old age
    G.birth(mom), G.die(p, why), G.arrive(sex)

Rules of life:
- Love and children are for adults only, 18 and over, always. Show it with hearts and nothing more.
- Close relatives never pair up. Since the first two are the only people, partners for their children come from outside: when a grown
  child has nobody they could love, a traveler of a fitting age follows the smoke of the fire to the village (one at a time, some
  days apart, the first only when a child of the garden is 17 or more). Travelers look and are named differently, bring new
  traits, and also come if the village would otherwise die out.
- The first two always like each other. Their bond starts at 20. A pair forms when bond reaches 60. Most people are drawn to the other sex,
  a few to their own; everyone is treated alike. Widowed people may love again after two years.
- Expecting lasts 6 days. A couple may have a child when the woman is 18 to 43, at least 14 days after the last birth, both fairly
  content, and `G.roomToGrow()` (0..1, from js/50-sim.js, treat as 1 if missing) allows it. Couples want 2 to 6 children.
  Twins are rare. Children never die. Everyone's food need simply bottoms out for the young: somebody always feeds them.
- The first two cannot die before their youngest child is 16, or before 55.
- From 58 on the yearly chance of dying of old age is 0.012 * exp((age - 58) * 0.115), divided by (1 + 0.06 * G.level('health')).
- Illness is rare, more common in winter, less with better health; it lasts 2 to 4 days, costs health, and only takes the old.
- A child mixes both parents: skin between theirs, hair and eyes from either, traits near the average with a little surprise.
  Names come from a wide list of short names from many cultures, no two living people share one, and now and then a child is
  named after a grandparent who has died.
- Every event writes one plain, warm sentence to the log with G.log(kind, text, {who, what, big}) (from js/50-sim.js).

### js/40-mind.js, js/50-sim.js, js/99-main.js — how they think, time, saving, starting (the lead writes these)

    G.newWorld({seed, her, him}), G.tick(), G.pack() -> string, G.unpack(string)
    G.log(kind, text, {who, what, big})
    G.era()            the current entry of G.ERAS
    G.level(domain)    points in a domain of G.DOMAINS
    G.doing(p)         "Gathering reeds for the basket"
    G.feeling(p)       one or two words: "Content", "Cold", "In love"
    G.thought(p)       a short line in their own words
    G.stuck(p)         their open entry in G.S.asks, or null
    G.answerAsk(ask, id)   gives a finished custom invention to the person who needed it; they have the idea at once
    G.sendDream(p, text)   the player's note to one person. They dream it the next time they sleep; when they wake it has moved what is on
                       their mind, and if it points to something within reach they wake with the idea. Returns p.dream
    G.dreamMeans(p, {saw, want, id})   Claude's reading of the note, if it comes before they sleep: a one-sentence dream picture, the want
                       it touches, and an existing or new invention
    G.bothers(p)       what is wearing on them, strongest first: [{want, text: "Too many trips with full arms", level: 0..100}]
    G.mind(p)          their small neural network at work, for show: { inputs: [{want, icon, value 0..1}] strongest first, cells: [10 values
                       -1..1], ideas: [{id, name, score 0..1}] what they are leaning toward right now, best first, lessons: how many times
                       they have learned from how an idea turned out, from: names of the parents they got their mind from,
                       leans: ['clay', 'keeping warm'] what they favor by nature and experience }
    G.progress(project)  { parts: [{key, id, have, need}], tools: [{id, ok}], place: {id, ok} or null, share: 0..1 }
    G.comfort()        { food, water, rest, warm, company, joy, health } village averages 0..100
    G.leadsTo(id)      ids of inventions that use or need this one
    G.game: {
      speed              0 paused, else 1, 3, 10 or 30
      setSpeed(n)
      state              'title' | 'playing' | 'elsewhere' (the same world was opened in another window)
      hasSave            null while looking, then false or a summary { year, day, season, people, inventions, names, bytes }
      start({her, him}), resume(), restart()       restart returns to the title with a fresh world waiting
      exportText(), importText(text) -> true or throws with a plain message
      bytes()            size of the saved world
    }
    Events 'game' whenever any of that changes.

### js/62-people-*.js — people as pictures

What the display asks for (`G._.MOVES`, `G._.moveOf`, `G._.personArt`, `G._.STRIDE`, `G._.TALL`, `G._.handSpot`) is agreed in design/ART.md, "People".

    62-people-art.js      the figure: how big whom is, bones (B.bend), light on templates (B.hang) and on hanging cloth (B.bell), the four views, babies, lying down, the public functions, the contact sheet
    62-people-clothes.js  the cuts: trunk templates by hand, skirts, coats, capes, the cloak, what lies over folded legs (B.lap)
    62-people-gear.js     tools in the hand (B.held; tools of our own such as '_axe iron'), loads, baskets, carts, the umbrella, weapons, the shield
    62-people-moves.js    walking, standing, sitting, talking, eating, thinking, sleeping, and which movement somebody makes right now (G._.moveOf)
    62-people-play.js     dancing, playing, music, praying, speaking, being ill; riding, driving, rowing, benches, milking, leading for whoever draws animals, wagons and boats
    62-people-work.js     every kind of work, and which one it is (B.workOf asks G._.soundOf, so that one sees what one hears)

    G._.personPx(p, o)    a G.Px of any size with fx, fy: the spot between the feet (for bench, drive, ride and row the seat). o {move or pose, dir, frame, stage, ribbon, band, looks, wade: how many dots deep they stand in water}
    G._.personArt(p, o)   the same as a canvas from the shelf, with fx and fy on it: put(c, x - c.fx, y - c.fy)
    G._.handSpot(p, o)    where the hand with the tool or the rope is, fx, fy counted from the same spot
    G._.tallOf(p, stage)  how high the head of somebody is who stands; G._.lowOf(move, stage) how much lower it is in a movement
    G._.figureTones(p)    {skin, hair, hat, cloth, trim, legs}, each from light to dark, for whoever draws people tiny
    G._.peopleSheet()     cells [{label, px: [G.Px, ...]}] for tools/sheet.js

A movement is a function that gives the joints of picture f: `HOW.name = function (f, v, view, o) -> {hip, lean, N, F, n, f, ...}` beside `G._.MOVES.name = {n, ms, by, seq}`; the comment above `B.draw` lists everything a picture of joints may have. Space: forward, to the side of the hand with the tools, up, in pixels of a grown person.

### js/63-nature-art.js, js/66-animal-art.js, js/65-builds-*.js — nature, animals, buildings

    G.defNode, G.defAnimal, G.defBuild, described in js/60-art.js

### js/64-ground.js — the ground itself, js/71-land-view.js — what moves on it (how both work: design/PLANET.md)

    G.ground.paint(ctx, season, x0, y0, x1, y1, m)   paints tiles x0..x1-1, y0..y1-1 of the land m (the town's own if none is given) at 16 px each, at their place on a sheet the size of that land
    G.ground.fog(ctx, x0, y0, x1, y1, m)          paints the mist over unseen tiles (clears what is seen) into its own layer
    G.ground.ready(m, end)                        finds out ahead of time, until the clock says end, what has to be known before m can be painted; true when nothing is missing
    G.ground.shimmer(ctx, now, x0, y0, x1, y1, m)    water, wind in the grass, snow that sparkles: drawn over the ground with every picture. G.ground.stir(m) is the same for a wild land next to it
    G.ground.tend(m, x0, y0, x1, y1, n)           tiles whose path has become broader or narrower since they were painted, for js/71-land-view.js, which then says 'ground' for them
    G._.makeGround()                              one more painter with pixels of its own

### js/70-view.js — the display

    G.view.init(canvas), G.view.resize(), G.view.draw(alpha, now)    alpha 0..1 is how far we are between two ticks
    G.view.cam {x, y, zoom}, G.view.goTo(x, y, {zoom, ms}), G.view.follow(personId or null), G.view.home()
    G.view.select({type, id} or null), G.view.toScreen(x, y) -> {x, y} in CSS pixels
    Handles dragging, wheel, pinch and tapping on the canvas itself and emits 'pick'.
    The world is round: the view scrolls east or west without end, the land repeats seamlessly, and everything near the seam is drawn on both sides of it (people slide across it the short way). Zooming out past the smallest step shows the
    planet itself, a globe turning slowly in the dark, with the land as it is known, day and night on it and small lights where people live; dragging turns it, a click or zooming in lands there.

### js/80-claude.js — the link to Claude, saving to the account, the desktop app
### js/90-ui.js, index.html, css/style.css — title screen, bars, panels, cards

Both have their own briefs in design/.

## Trying things out

`tests/fixture.js` makes a believable mid-game world without any of the other files: `G.fixture()` fills `G.S` with a small map, a
village, nine people of all ages, forty known inventions, two ideas in progress, stores and a log, and defines simple
versions of the lead's functions if they are missing. Load it after the files you need. In Node:
`require('../js/00-core.js'); require('../js/10-catalog.js'); require('../js/60-art.js'); require('./fixture.js'); G.fixture();`
For pages, Playwright and Chromium are installed: `require('playwright')` works from anywhere, `chromium.launch()` needs no options,
and `file://` pages load fine. Put your own test pages and scripts in `tests/`, named after your file.
Screenshots go to the scratchpad, never into the project.

## Going to a year

`G.game.travel(year, whole)` in js/99-main.js: as many ticks per picture as this computer can live, with `S.flow` up to `G.C.LEAP` (eight lived days a year; `whole`: every day), slower and with smaller leaps at the end, so that it
arrives at midnight of day 1. `G.game.stay()` stops it. Nothing is skipped: the same `G.tick` runs. What grows over years (learning, skills, friendships) is weighed by `G.worth()` and `G.share()`, so that a year is a year either way;
tests/travel-test.js lives the same year both ways and compares. No notices on the way; the report at the end is `tripReport` in js/90-ui.js. Event 'trip'.

## Seasons and weather

Every town has its own, by its latitude: js/21-climate.js. `G.date().season`, `G.today().newSeason` and `S.sky` answer for the town one is in; for another one ask `G.seasonOf(t)`, `t.sky`, `G.warmth(t)`. Code that goes over all towns enters each of them first.
`G.setSky(t, kind, ticks)` makes weather. Events: 'sky' {town, kind, was, until}, 'season' {season, year, town, word}, once for every town where it turns, and 'line' when the equator gets its name. tests/climate-test.js, tests/climate-shots.js.

## What burns (js/49-fire.js)

Whatever burns or runs has `b.fuel`, and somebody has to bring it. Nothing is taken out of the stores by itself.

- **A campfire** burns down with every tick (a stick 55, a log 180, charcoal 200, coal 320; it holds about 340), faster in rain, snow and storm. Then it has embers for 60 ticks (`state` 2, `b.glow`), which come back with fresh wood, and then it is cold ash (`state` 1): somebody has to kneel down with a fire drill, with an ember from another fire, or later with flint and iron. Only one that burns cooks; `G._.hot(p, it, b)` sees to it before somebody makes something there.
- **On a day with one step to a tick** (years fly by, or the tests) a stick lasts three times as long, so that wood is the same share of the work: `pace()`.
- **Everything else** is in the table `PLACE`: how much it holds and what uses it up. `heat`: each thing made in a workshop (where charcoal is part of the recipe, that is the heat); `day`, `night`: the bathhouse, lamps, lighthouse, the bowl of an idol; `year`: engines, weighed so that a year of them costs the same however many of its days are lived; `trip`: cars, airplanes, balloons, rockets. `b.dim` is 1 when nothing is left, and then `G._.still(id)` takes what it gives out of `G.level`.
- **Lamps with a wire** and whatever else needs a wire hang on `power()`: wind, sun and a dam for nothing, a power house as long as it has fuel. A town that has none of these is as well off as before.
- **On the road** `trip.fire` is 1 while travelers have a fire at night, and 0 when there was nothing to burn.
- For whoever draws: `G._.fireLook(b)` (0 a fire, 3 a small one, 2 embers, 1 ash; 9: a workshop or an engine with nothing in it), `G._.unlit(b)`, and `hot: 1` on the parts of a building that are gone then. For a card: `G.fireWords(b)`.

## Living together

design/SOCIETY.md is the contract for ideals, groups, ways of deciding, quarrels, idols, knowledge, countries, right and wrong, and the sky.

## When something goes wrong (js/05-faults.js)

Two hundred people, forty towns, a hundred files: sooner or later somebody meets a mistake nobody has met before. It must not stop anybody else, nobody may starve or get lost because of it, and whoever repairs the game must learn exactly what it was.

- **Whoever stumbles** drops what they were doing and thinks again. The third time they live simply for three hours, then four, then five, up to half a day: eating, drinking, sleeping, and otherwise "Taking it slowly". Then they try their usual life again. If even the simple life goes wrong three times, they are at home with empty hands, and at the very last they lie down until tomorrow (`js/50-sim.js`).
- **A mistake is not a famine.** Whoever lives simply does not go hungry for it, and where more than two in a town do, nobody there does.
- **One wish after the other** (`js/40-mind.js`): a wish that goes wrong is no wish, and the next one counts.
- **Every chore of a day, every journey, fight, disaster, gathering, vehicle and animal** has its own turn. What goes wrong forty times without a break is taken out of its list (`G.each`): whoever was on that journey is home again, and would rather not talk about it.
- **Whoever listens to news** (`G.emit`) is asked one after the other. A card that cannot be drawn does not stop a wedding.
- **The picture** (`js/70-view.js`, `js/72-far.js`): what cannot be drawn is missing, everything else is there.
- **Saving**: if it fails, it is tried again a minute or two later.
- **A hole in a list** of the world (nobody, where somebody should be) is closed when the world is opened, and whenever a whole moment has gone wrong. A saved world can always be opened again, and one animal that cannot be written down does not keep the others from being saved.
- **On other cores** the same holds, and what went wrong there is told to the page with the rest of the span.

A fault is a line in `G.faults`: the message, the first six places it came through, what somebody was doing, how often, from when to when. It is kept on that computer until two updates later. The menu shows it under "Behind the scenes" with a key that copies all of it, and there is one small notice when something goes wrong for the first time.

`G.strict` is true in every test in Node, and with `?strict` at the end of the address in the page: then everything is thrown, as if this file did not exist. A page opened from a disk or from localhost catches, and throws the first fault of every kind once more, later and alone, so that tests that listen for errors hear it.
