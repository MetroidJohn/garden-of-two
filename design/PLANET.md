# A planet that takes 40 days to walk around

**Since update 11** the way around takes 40 days and no longer 365, as the player asked: the planet is as large as before (27,360 tiles), and a day is eight times as long, so everybody gets about 684 tiles far in it (`P.STEP`, `P.WALK`). What follows is how it came to be, with the numbers from before.

The person who asked for this game: "This is supposed to be a big world / planet / globe they live on." And: "Make it large enough that it takes them 365 days to walk around the world." We take that literally.

Someone on bare feet covers about 75 tiles in a day (0.27 tiles a tick, about 300 ticks of walking between meals and sleep, a little less on rough ground). 365 days make about 27,400 tiles. So the finished planet has

    G.C.W = 27392      G.C.H = 13696      G.C.CHUNK = 32        (856 x 428 chunks)

That is 375 million tiles: nobody may ever make, keep, loop over or save a whole-map array. The planet grows from its seed: any chunk of 32 x 32 tiles can be made at any moment, always the same for the same seed, in about 2 ms. Only what
people have seen, trodden, picked, felled or planted is kept and saved.

x wraps around, y ends in ice at the poles. A tile's x is always kept in 0 <= x < W.

## How everybody reaches the land (js/20-world.js provides it)

`G.S.map` keeps { w, h, camp, garden, bridgeSpot, home: {x, y, w, h} }. There is no G.S.map.t, .seen or .wear and no G.S.nodes any more. Instead:

    G.tileAt(x, y)       ground kind (G.T). x wraps; beyond the poles: ICE. Very quick for land in use
    G.seenAt(x, y)       true where somebody has been near enough to see
    G.wearAt(x, y)       0..255 as before (90 to 253 dirt path, 254 stone path, 255 road)
    G.chunk(cx, cy)      { cx, cy, t: Uint8Array(1024), seen: Uint8Array(1024) or null when nothing is seen, full: true when all is seen, wear: Uint8Array(1024) or null,
                           nodes: [node, ...], v: a number that goes up whenever something in it changes that shows }. Made on demand and cached; do not change it from outside
    G.landAt(x, y)       the broad kind of land at a place for maps and the planet view: no small rivers, paths or garden; under a microsecond, touches no chunks
    G.nodeById(id)       a node, or null
    G.addNode(k, x, y, extra)    plants something (returns the node), G.removeNode(id)
    G.knowsWhere(item)   true if a seen node gives this item
    G.packLand()         everything about the land that must be saved, as small plain data; G.unpackLand(data) restores it. G.pack and G.unpack (js/50-sim.js) call them

All other functions of js/20-world.js keep their names and meaning (design/ENGINE.md), with these notes:
- G.path works in a window around the two places (about 110 tiles in each direction) and must stay as quick as now. With {far: true} and a goal beyond that, it returns the best stretch of up to about 90 tiles toward it.
- G.nearestNode, G.frontier, G.freeSpot, G.waterNear, G.huntable look only at land in use: seen chunks within about 120 tiles of where you ask from.
- G.growNodes, G.growAnimals: daily work only for chunks somebody has touched or is near; a chunk left alone for years catches up when it is next needed.
- Animals live where people are: herds appear out of sight in the country around them and wander off when left far behind. G.S.animals holds only those.

## The land itself

- Home: the garden region that already exists (garden, river, mountains, woods, meadow, lake) stays as it is, set into its continent with ragged, natural transitions.
  Where its mountains and seas lie comes from the seed (`map.lay`, js/20-world.js `layOf`): mountains to the north or the south, all along the edge, close by, in one corner, with a gap in the middle, or far away; the sea on both sides or on one. `node tools/lands.js out.png` shows a dozen of them side by side. Worlds from before have no `lay` and keep theirs: mountains to the north, two seas.
- Beyond: continents, seas, islands, mountain ranges, deserts (DRY), jungles (JUNGLE), woods, meadows, lakes, winding rivers with fords, tundra and ice, from layered noise that is seamless around the globe: height, wetness, and warmth by latitude. It should be worth traveling: change of country every few hundred tiles, coasts with bays,
  rare sights. The home continent is big. Going around the whole world on foot must be possible along some band (land bridges, ice, or island chains with wadeable water).
- Every kind of node grows in its country. Density like the current map near home, a little thinner far away.

## How the land looks

The land fills most of the screen all the time, so it is calm: people, houses and trees stand out on it, and whoever looks closely finds plenty. The model is the ground of the sample (`design/pilots/adventure.js`), the rules of line and light are in `design/ART.md`.

- **Patches.** Every kind of ground is made of large quiet patches one tone apart, longer than high and slanting a little to the right. Their edges are pushed up and down column by column, which makes them look like blades. Grass is thick in some places, and in others there is none at all. The same goes for stones, flowers and leaves: together here, nothing there, never sprinkled evenly.
- **Height.** What grows hangs over what is bare: a dark lip, a shadow on the ground below it, and at its near side blades that grow up over the edge. A path lies a hand lower than the meadow, water a hand lower than its bank. We look from the front, so only a bank north of the water shows its face, earth with roots and stones, lit when it looks to the left.
- **Ways.** Feet first bend the grass and leave bare spots (`wear` from 34), then there is a trail (90), a path (140) and a broad way (210), and after them laid stones (254) and roads (255). Where two ways meet, the corner between them fills up, as feet do it, and the wear runs the way people walk.
- **Water** has clear steps: foam, a pale rim over sand, shallow, deep, and very deep far out. In winter there is ice along the banks.
- **Mountains.** A wall of blocks at the foot, an alp on top of it, farther in a second wall, and on the alps the peaks, larger the farther they stand from the edge, with snow on them. Whatever is rock is lit from the left. To the north everything gets lower again, so that no more than a step or two of the ground behind is hidden.
- **Seasons.** Fresh in spring, with the first flowers under bare trees. Full in summer. In autumn the meadow is darker, its blades have gold tips, and leaves lie together where the wind has left them. In winter there are snow with blue shadows, drifts, stalks that look out of it, and ways of trodden snow.
- **Mist** over unseen land: banks of cloud one behind the other, light at the edge, darker and calmer farther in. The first bank lets the ground shine through, in whole pixels.

## How it is painted (`js/64-ground.js`)

- The land is worked out once, as one **ink** per pixel, and an ink is four palette letters, one for each season. So a new season only swaps colors. There are two boxes of 255 inks: `ink()` for the ground and the ways, `dot()` for small things that lie on it. A `.` lets the ground show: `dot('..t.')` is a leaf that is only there in autumn.
- **Ten half tones** for every kind of ground (`tones(kind, spring, summer, autumn, winter, cuts)`), from deep shade to a glint. `cuts` says how much of the ground has which of them. `UP`, `DOWN` and `TIP` lead one tone up, one down, and to the tip of a blade.
- **Every pixel depends on nothing but its place and the tiles near it**, at most 14 tiles away, and every pattern repeats after one land in both directions. So pieces join, whatever the order they are painted in, and lands do, too. No dice that depend on the order, no `if` that asks what was painted before. `node tests/pieces-test.js` finds the pixel that breaks this, `node tests/seams.js out.png` shows where lands meet.
- In this order: which kind of ground (`sort`), how far from the water (`shores`), the ground itself with banks and water (`cover`), blades (`turf`), tall grass (`hay`), small things (`sow`), the hedge out of bushes painted by the leaf brush, the mountains, and last the ways, which can be painted again on their own.
- **Noise** (`noiseOf`) is worked out once for all painters: `bendX` and `bendY` push borders about, `patch` makes the patches, `drift` says where something grows thickly, `grain` and `swell` are fine and lying, for wear, layers and light on water.
- A new thing for the ground is a drawing with a letter for every color and a place in `growth()`: `r` is a die from 0 to 255 for every 12 x 10 pixels, `v` how thickly things grow there, `w` another slow noise.
- It has to be quick: a whole land takes about 0.15 to 0.8 seconds, in pieces of a few milliseconds, in spare moments. `node tools/ground.js time` measures it, `node tools/ground.js out.png w5:60,28,24,14:1` shows any piece of any land in any season within a second.

## What moves on it (`js/71-land-view.js`)

- **Water** moves the way it did in the old games: the pixels stay, their colors take turns. The painter gives every pixel that moves a number (what the numbers mean stands at `codesOf`): which part of a beach and how far out, a streak in a river and which part of it, light on still water. Every moment `mix()` gives each number a color, and the square of 256 x 256 pixels that has waited longest is colored anew, one for every picture.
  Rivers run down to the next lake or sea (`fall`), and a beach has eight stretches on which the waves come in one after the other.
- **The rest** is a handful of dots: rings on still water, crests out on the sea, blades that turn their light side when the gust passes that bends the trees, dust over dry land, snow that sparkles in the sun.
- Everything is worked out from the time alone, only for what is in view, and nothing moves for people whose computer is set to less motion. Together it takes 0.1 to 0.2 ms of a picture, 0.4 from far away.

## Zoom

5, 4, 3, 2, 1 screen pixels per art pixel (the living view), then the map view: one tile becomes 8, 4, 2, 1 pixels, then one pixel becomes 2, 4, 8, 16 tiles, drawn from G.landAt in small cached pieces, with the known part of the land bright and the rest under thin mist; then the planet itself in space, drawn from about 360 x 180 samples of G.landAt, the whole planet visible (we are the ones looking), clouds over it, night side, lights, the pin. One continuous zoom from a face to the stars. The display asks for what is in view: ground in pieces of 8 x 4 tiles, plants and rocks by G.chunk(cx, cy).nodes, and looks at chunk.v to notice changes.
