# Living nature

The person who asked for this game, when asked whether plants grow back fast enough: "Not just that, plants have roots and can spread to neighboring soil, or even seeds. Bees to polinate it all."

So far every plant stands where it stood on the first day, fills up again after somebody has picked it, and the bees are only painted on their tree. From now on plants live: they are young, they spread, they need each other, the soil and the bees, and they die. js/26-nature.js (runs in Node), js/77-nature-view.js (what is seen),
words in js/46-talk-nature.js.

## What is there already

- `S.nodes` of the town whose turn it is (js/20-world.js): {id, k, x, y, v, have, cut}. `G.addNode`, `G.removeNode`, `G.growNodes` (every day, by season; js/21-climate.js brings rain, drought, winter by town), `regrown`: a felled tree stands again after half a year. `GROWS` in js/15-planet.js: what grows on which ground, and how densely. js/49-works.js plants saplings.
  js/22-disasters.js burns woods and lays down ash. Rocks, veins, clay, sand, shells are not alive and stay out of this. `S.animals`: herds, birds.
- Only what people have seen or changed is kept and saved. A town knows about 700 to 2,000 plants.

## How plants spread

| how | who | what happens |
|---|---|---|
| roots and runners | reeds, tall grass, berry bushes, roots, mushrooms (threads under the ground), hazel | a young one comes up right beside an old one, on soil that suits it. Slow and steady: patches grow, close up, and have edges |
| the wind | pine, flowers, tall grass, flax, wild grain | seeds fly in late summer, mostly to where the wind goes, a few tiles or, now and then, far away |
| birds and animals | berry bushes, fig and apple trees, oak and hazel (forgotten nuts), herbs | come up where birds sit, along the paths of herds, near a forgotten store |
| water | reeds, flowers of the banks | downstream |
| people | grain beside the threshing place, apple trees where somebody threw away a core, flowers on graves | things grow where people live, and nobody has planted them |

- A young plant is small (`n.young` = tick when it came up; gives nothing at first, then a little), and takes its time on the calendar: grass a season, bushes two years, trees eight to twelve until they are worth felling. Grown ones grow old; now and then an old tree falls by itself, and for years more mushrooms, flowers and young trees stand in that light.
- **Soil**: `G.soilAt(x, y)` 0..1 from the ground, water nearby, ashes (js/22-disasters.js: black at first, rich a few years later), fallen leaves; tired where the same field is sown every year. Good soil fills up faster and gives more.
- **There is room for only so many**: every kind of ground carries about what it carried on the first day (GROWS), so that woods become dense and not endless; under dense trees hardly any grass, at the edge the most berries. Paths, buildings, fields, squares, graves and the way in front of doors stay free; a path nobody uses is grass again after some years, and an
  abandoned house has a birch in the kitchen.
- What people fell and pick is felt: where all is cut the edge of the forest moves back, and where they leave a few old trees it comes back by itself, from those. The stump of an oak or a hazel sprouts again (as now); a pine does not, a new one has to come from a seed, so a felled pine wood returns only from its edge.
  The numbers near a town must stay in balance over 90 years: no desert and no jungle by itself, unless people make one.

## Bees

- Every bee tree (node `hive`) has a people in it: `n.bees` 0..100, a colony with strength, stores and a queen of its own. By day, when it is warm and dry, they fly to flowers within about 14 tiles: flowers, apple and fig trees, berry bushes, flax, herbs, fields of beans and orchards.
- **What they visit bears more**: apples, berries, seeds of flowers and herbs, a field near bees; without any bees nearby about half of that. Wind pollinates grass, grain, oak, pine and hazel, so nobody starves without bees, but it becomes poorer and quieter.
- They live from flowers: many flowers, strong bees, more honey, more flowers. A strong people swarms in early summer: half of them leave with the old queen, hang in a tree for an afternoon, and move into an old tree somewhere else (a new `hive`), or into an empty basket. Hard winters, a long drought, a fire, or somebody who takes all the honey weaken them; a hive can die out, and that is a loss people notice a year
  later, when the apples stay away.
- **Beekeeping**, a new invention (id `skep`, "Beehive", place 1x1, several, era 3, from reed 4, fiber 2, cord 1, with a torch for the smoke, after `basket` and honey): bees beside the fields and the orchard, honey and wax without climbing. True history: honey was taken from wild nests at least 8,000 years ago, woven and clay hives stood in rows in ancient Egypt and at Tel Rehov about 900 BC. Somebody gets known for it.
- They sting. Whoever comes without smoke runs, and tells about it.

## What one sees

- Seedlings, young trees and bushes in two or three sizes between the big ones; patches that have moved after ten years. Fluff in the wind in late summer, a bird that drops something.
- Bees: small golden dots on their way from the hive to flowers near it and back, by day, in the warm months, only in view, more where the people is strong; a dark, humming cloud in a tree when they swarm. A soft hum close to a hive (js/75-sound.js). The frame rate must not drop.
- On the card of a plant (openNature in js/90-ui.js, two or three lines): how it spreads, how old it is, how many young ones stand around it, whether bees come here. On a hive: how strong the people is, what they live from. For a town now and then a sentence in the chronicle (kind 'nature'): the wood has come closer, the last pine on the hill, the first swarm, a spring without bees, an orchard nobody planted.

## What must hold

- Old worlds: everything that stands there is grown, hives are strong; from then on it lives. The first year of a new world plays as before.
- Food per head, births and inventions over 90 years within 5 percent of before, in years that fly by and day by day; the same pace on the calendar in both (use G.rare, G.today().passed, G.share as others do). Wood within reach of a town of 25: enough if they leave some standing.
- Cost: at most a millisecond a day per town, and saved worlds at most 5 percent larger. Number of plants near a town after 90 years between 80 and 125 percent of the first day, unless people have changed the land.

## How it is done (js/26-nature.js)

- `t.nature` {at, y, id, part, all, room, soil, bees, wind, wise, swarm, light, keeper, told, fresh}: what the land carried on its first day, and what is going on. A town without it gets it on its first night, so old worlds and new towns need nothing.
  `S.sown` [[id, year]] says from which year on a number was given out: that is how old a plant is, without a word about it on the plant.
- On a plant: `young` (tick), `down` (fell by itself, lies there), `planted` (as before; what people plant now starts young). On `hive` and on a building `skep`: `bees`, `queen`, `swarmed`; on `skep` also `honey`. On a house: `bare` (the year since nobody lives in it). On a field: `tired`.
- Called by others: `G.natureDaily(t)` (js/50-sim.js, every morning; the work is done every sixth night in slow years and every third when time flies), `G.fills(t)` and `G.shoots(n, def, open)` (js/20-world.js, growNodes), `G.springsUp(n)` (regrown), `G.spareTrees(busy)` (js/40-mind.js, which tree
  to fell), `G.fieldGives(b)` (the harvest), `G.natureAct(p)`, `G.beeJobs`, `G.beesDo`, `G.beesBuilt`, `G.beePlan`, `G.natureTalk(p, q)`.
- To ask: `G.soilAt(x, y)`, `G.soilWords(v)`, `G.beesAt(x, y)` 0..1, `G.beeHomes(t)`, `G.beekeeper(t)`, `G.swarmIn(t)`, `G.grownBy(n)`, `G.youngSize(n)`, `G.ageOfPlant(n)`, `G.livingKind(k)`, `G.plantWords(n)`, `G.hiveWords(b)`, `G.natureOf(t)`, `G.overgrown(b)`.
- New in js/20-world.js: `G.changeNodes(come, go)`, many plants at once without working out the ways across the land again. Trees and bushes only where all eight tiles around are free to walk on. `G.addNode(k, x, y, {young: tick})` for one that has yet to grow.
- Kinds that other files bring (anything in `G.NODE` that fills up again and is not water, clay, sand or a nest) live by themselves: like a bush, on the ground of their parent. A line in `KIND` says it better.
- Events: 'swarm' {town, swarm}, 'treefall' {town, node}. Chronicle kind 'nature'. Pictures: js/63-young-art.js (`G.nodeLook(n)` says which), js/77-nature-view.js. Tests: tests/nature-test.js.
