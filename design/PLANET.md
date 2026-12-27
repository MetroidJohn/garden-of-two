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

## Drawing it

- The ground painter reads tiles through G.tileAt / G.wearAt / G.seenAt (fetch the small window you need into a typed array first). Coordinates are large: keep noise exact by working with numbers modulo W and integer hashes.
- The display asks for what is in view: ground by its own 16 x 16 tile pieces, plants and rocks by G.chunk(cx, cy).nodes, and looks at chunk.v to notice changes.
- Zoom: 5, 4, 3, 2, 1 screen pixels per art pixel (the living view), then the map view: one tile becomes 8, 4, 2, 1 pixels, then one pixel becomes 2, 4, 8, 16 tiles, drawn from G.landAt in small cached pieces, with the known part of the land bright and the rest under thin mist; then the planet itself in space, drawn from about 360 x 180 samples of
  G.landAt, the whole planet visible (we are the ones looking), clouds over it, night side, lights, the pin. One continuous zoom from a face to the stars.
