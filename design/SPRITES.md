# Sprites that stand in the world

Read design/ART.md first (style, palette, how to look at your work), then the helpers in js/60-art.js. A tile is 16 x 16 art pixels.
The world is seen from the front and a little above, like a classic 8-bit role-playing game: you see the front wall of a house and
its roof above it. A sprite's bottom edge sits on the bottom edge of its footprint and it is centred on it, so tall things rise
over the tiles behind them. Leave one free pixel at every edge for the outline. On screen everything is shown at 2x to 4x.

**Sizes, style and brushes are in `design/ART.md` and `design/MOVING.md`.** Since the redesign of December 28, 2026 people are about 30 pixels tall and buildings higher; the sizes below are those of the first drawings and only say which footprint each thing has. What each picture shows still holds.

## Buildings: `G.defBuild(id, {sw, sh, frames, lights, smoke, draw(px, o)})`

Sizes below are footprint in tiles, then a suggested picture size. Go a little over if the design needs it.

js/65-builds-1.js, homes and gathering places
- stock 2x1 (32x24), states 0 to 3: the shared pile. 0 a few sticks and fruit on a leaf mat, 1 a small heap with one basket,
  2 baskets, a clay pot and stacked logs, 3 crates, jars, baskets, full and tidy
- site (any size: use o.w and o.h, picture o.w*16 by o.h*16+8; also o.done 0..1): a cleared patch with corner stakes, a pile of materials, a few poles going up as done grows
- leaf_bed 2x1 (32x14) · campfire 1x1 (16x24, 4 frames burning; state 1 is cold ash and charred sticks) · lean_to 2x2 (32x34) · hut 3x2 (48x46)
- brick_house 3x2 (48x50) · timber_house 3x3 (48x62) · modern_house 3x3 (48x52): white and flat-roofed with big windows
- painted_rock 2x1 (32x24) · story_circle 3x1 (48x16): log seats · memorial 1x1 (16x20): a small stone with flowers, o.v varies the flowers
- statue 1x1 (16x34) · well 2x1 (32x34) · bathhouse 3x2 (48x44): brick arches and a steaming pool

js/65-builds-2.js, food and craft
- drying_rack 2x1 (32x26) · fish_trap 1x1 in shallow water (16x14) · granary 2x2 (32x44) · oven 2x1 (32x28)
- field 3x2 (48x32), flat, states 0 to 3: bare furrows, tiny sprouts, tall green, golden ripe grain
- pen 4x3 (64x50, 2 frames): a log fence with two sheep and a goat inside · water_channel 3x1 (48x16, 2 frames), flat
- loom 2x1 (32x30) · potters_wheel 1x1 (16x20) · kiln 2x2 (32x40) · smelter 2x2 (32x46) · forge 3x2 (48x44) with an anvil outside
- standing_stones 4x2 (64x46) · lamp 1x1 (16x30), state 0 a lantern on a wooden post, state 1 an electric street lamp

js/65-builds-3.js, the later ages
- school 3x2 (48x46) · library 3x2 (48x52) · bridge 4x2 (64x32): a wooden bridge seen from above and in front, running left to right, people walk over it, so nothing in front stands higher than an ankle
- canoe 2x1 on water (32x16, 4 frames) · sailboat 3x2 on water (48x56, 4 frames), both: state 0 at rest (paddle inside, sail furled), 2 under way with people in it, placed by LOOK in js/77-boats-view.js · windmill 2x2 (48x74), turning sails
- clock_tower 2x2 (34x84): it shows the true time, six in the morning at tick 60, noon at 190, six in the evening at 320 · star_tower 2x2 (40x72): the dome turns at night · printing_press 3x2 (48x44): a workshop with sheets hanging to dry · steam_engine 3x2 (56x52, 4 frames)
- balloon 2x2 (48x78, 2 frames), state 0 resting at its ropes, 1 flying

js/65-builds-6.js, at the sea
- ship 4x2 on water, 4 frames: state 0 at its posts with furled sails, 1 away (only the posts are left), 2 at sea under full sail with its crew
- harbor 3x2 on the coast: a hut, a crane whose load goes down and up while somebody works here · lighthouse 2x2 on the coast: two beams that turn at night

js/65-builds-own.js, what people think up themselves and put outdoors (`o_<material>_<form>`, all 1x1, in every material of js/12-forms-2.js)
- bench (28x25): a cat asleep on it, a book and a bag, a bird, or a pot of flowers · swing (30x47): a board, a cloth, or a tire if it is of rubber
- tub (30x32): foam, a towel, a duck; metal ones stand over a fire · sundial (28x34): its shadow shows the hour of the day · weather_vane (28x46): restless when it storms

What is drawn as a moving part is not in the still picture when the display asks for it (`o.live`, js/60-art.js); lists, cards and the horizon get the whole thing.

js/65-builds-4.js, the electric and modern ages, and buildings Claude dreams up
- steam_train 4x2 (64x34) on a short piece of track, state 1 rolls to its end and back · generator 3x2 (48x56, 2 frames): the power house, brick, a tall chimney, a glowing coil
- car 2x1 (28x18, 2 frames, facing left, body in the two letters of o.paint, default 'rs') · airplane 4x2 (64x34, 2 frames, facing left; state 1 flying)
- cinema 3x2 (48x48, 2 frames of marquee lights, no letters) · hospital 4x2 (64x52), a red heart on the front · solar_panel 2x1 (32x20)
- wind_turbine 1x1 (44x82, 4 frames) · rocket 2x2 (32x92, 4 frames, state 0 standing, 1 lifting off on flame, 2 the empty pad with its tower) · pole 1x1 (16x40): a telegraph and power pole
- Ten all-purpose designs for buildings Claude invents, ids any_hut, any_house, any_tower, any_dome, any_shed, any_stall, any_monument,
  any_garden, any_machine, any_pool, each 2x2 (32x40): main surfaces in the first letter of o.paint, details in the second, so that every
  pair of palette letters gives a new look. Add their light and shadow with a small table of lighter and darker neighbours for each letter.

## People: js/62-people-*.js

How they are drawn is in design/ART.md, "People"; how the figure is built in design/ENGINE.md. What a picture is made from:
- Ages (o.stage or G.stage(p)): baby (sits, waves, crawls, sleeps wrapped up), child (three sizes, they grow), teen, adult (three builds, three heights), elder (gray hair, a little stooped, shorter steps).
- p.look: skin 0..5 (from very light to very dark), hair 0..7 (black, dark brown, brown, chestnut, ginger, blond, gray, white), style 0..5, beard 0|1 for grown men, dye 0..7 (the color of their dyed clothes).
- p.wear.id: leaf (leaves around the hips, and over the chest for her), reed_cape (a cape of reeds over the shoulders, a skirt of reeds), hide_coat (brown, with a collar and a hem of fur), woven_clothes (cream dress with pleats, or shirt and
  short trousers, trimmed in their color), dyed_clothes (blouse, bodice and long skirt, or shirt, vest and trousers), wool_cloak (a cloak in their color over linen), modern_clothes (T-shirt, blue jeans, sneakers). Anything else that is worn:
  a tunic in item.paint's two letters with one of four patterns.
`G.facePx(p)` is a 20 x 20 portrait, head and shoulders, with a calm face and a little more detail than the sprite: brows, mouth, cheeks.
`G.peopleSheet()` returns rows that show all of this for tools/sheet.js: every skin and hair, both sexes, every age, every garment, every pose and direction.
Cache canvases by what is visible, not by person. The palette has no
skin tones of its own: define the skin and hair tones you need at the top of your file with `Object.assign(G.PAL, {...})`, using only the free letters
G I J L M N P Q R T U V W Y Z and the digits 0 6 7 8 9.

## Nature: js/63-nature-art.js (growing things) and js/66-animal-art.js (rocks, water things, animals)

`G.defNode(id, {sw, sh, flat, draw(px, o)})`. o.season 0 spring, 1 summer, 2 autumn, 3 winter; o.full 0..1 how much there is left to take (fruit visible on the
tree, berries on the bush, how high the pile is); o.cut true draws a stump; o.v 0..1 gives each plant its own shape. `flat: true` for things people walk over.
Trees: round, generous crowns built of overlapping leaf clumps, lit from the top left, darker underneath, a visible trunk. Spring has blossom on fruit trees, summer
is deep green, autumn turns oak, hazel and fruit trees orange, red and gold while pines stay green, winter leaves bare branches with snow on pines.
- 63: oldtree (2 tiles wide, about 64x72: a huge, wise, spreading tree with roots, the landmark where they wake), figtree (28x30, purple figs), appletree (28x30, red
  apples), berrybush (18x16), hazel (24x28), oak (30x36), pine (22x36), hive (28x34: an old tree with a golden bee nest and two bees), rubbertree (24x34: smooth pale trunk, glossy leaves, a cup),
  reeds (16x20), tallgrass (16x14), flaxpatch (16x14, blue flowers), wildgrain (16x16), rootpatch (16x12), mushrooms (16x12), herbs (16x12), flowers (16x12, mixed colours by o.v)
- 66: nest (16x12), rocks (18x16), flintbed (16x12, dark glassy chips), claybank (16x12), sandbar (16x10), shells (16x10), copperrock, tinrock, coalrock, ironrock, goldrock (each
  18x18, a boulder with its ore clearly showing and glinting), oilseep (16x10, a dark shiny puddle), fishing (16x14 in water: rings on the surface and a fish shape beneath, 1 picture)
- 66: animals (since the new style of December 28, 2026 the page for them is `design/HERDS.md`; what follows is what was asked for in the beginning), drawn facing left, `G.defAnimal(id, {sw, sh, frames, draw(px, o)})`, frame 0 standing, 1 and 2 walking: deer (22x22, antlers), rabbit (12x11), boar (20x14), goat (18x16),
  duck (12x11), hen (11x11), bird (10x8, wings up and down), butterfly (7x7, wings open and closed, o.state 0..3 for colour)

## The ground: js/64-ground.js

**Since the new style of December 28, 2026** the page for this is `design/PLANET.md`. What follows is what was asked for in the beginning.

`G.ground.paint(ctx, season, x0, y0, x1, y1)` paints the land itself from G.S.map, pixel by pixel, in the palette. The borders between ground kinds must not look like
square tiles: bend them with noise at pixel level (look up the tile at a position nudged by a smooth noise), and give each border its own edge: foam and wet sand at the
water, a dark grass lip above dirt, tufts at the wood's edge. Grass has quiet two-tone patches, tufts and the odd flower, never a repeating stamp. GARDEN ground is the
richest and brightest green with tiny flowers. WOODS are darker with leaf litter, MEADOW lighter and golden, GRAVEL stony, SAND rippled, CLIFF a real mountain wall with lit
faces, ledges and shadows, higher rows further back, snow-capped in winter. HEDGE is a clipped green wall with pink flowers that reads as one solid thing. Paths (wear 90 to
253) are soft-edged brown trails that join up diagonally; 254 is laid flat stones; 255 is dark smooth road with a pale dashed middle line. Winter covers land in pale blue-white snow with
grass showing through in the garden and paths kept clear; autumn is straw and olive; spring is fresh; summer is deep. Same place, same details, every time: only G.hash.
ICE (the poles) is blue-white with cracks and drifts and a ragged edge to land and sea; DRY is a golden steppe with cracked earth, tufts and pebbles. JUNGLE is deep, wet, blue-green ground with big fallen leaves, roots and bright small flowers. The world is a globe (288 x 160 tiles, read G.C.W and G.C.H): the last column touches the first, so all noise and borders must join
seamlessly from the right edge to the left. The display paints it in chunks of 16 x 16 tiles as they come into view, each chunk (256 x 256 pixels) in under 15 ms in Chromium, and neighbouring chunks must join without a seam, one tile with its neighbours in under 2 ms.
`G.ground.fog` covers unseen land in dark blue-green mist (around '#12262c') with a stepped, dithered, cloud-like edge, nothing of the land showing beyond about one tile.
`G.ground.shimmer` draws a few moving light dashes on water in view each frame (cheap: under 1 ms), and small foam blinks at fords.
