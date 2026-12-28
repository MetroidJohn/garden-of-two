# How everything is drawn

On December 28, 2026 the person this world belongs to chose the style "Adventure" from three moving samples and asked for "a redesign of each item and building and people, and add animation to touch everything up together. And I mean everything."
The sample is `design/pilots/adventure.js` (see it move: `node design/pilots/film.js design/pilots/adventure.js`). It looks like the big adventure games of the 16-bit years: crisp and detailed, seen from slightly above and in front, real depth, strong light from the top left with cool shadows, warm light from fires and windows, tall slim people, and nothing that stands quite still.
How things move is in `design/MOVING.md`. What each building shows is in `design/SPRITES.md`, what each item shows in `design/looks.json` (improve on both where you know better).

**The models in the real game:** the house `timber_house` (`js/65-builds-1.js`), the workshop `forge` (`js/65-builds-2.js`), the tree `oak` (`js/63-nature-art.js`). Look at them first: `node tools/film.js builds out.png timber_house,forge at=4 scale=4`, `node tools/film.js nodes out.png oak`. Whatever you draw must look as if the same hand had made it, with the same care.

## Colors: 63, in ramps from dark (cool) to light (warm)

| Letters | Role |
|---|---|
| `k K` | ink: lines away from the sun, dark hair, the inside of dark rooms |
| `I 5 4 3 2 1 w` | iron, stone, slate, smoke, white cloth |
| `a b c d e E` | wood, leather, fur, straw, rope |
| `f g h i j` | leaves, `j` only as single glints |
| `N M G L` | meadow: in the shade, dark, plain, light |
| `@ T R P Q` | earth: two in the shade, dark, plain, light |
| `Z Y U` | plaster, linen: in the shade, half lit, lit |
| `0 9 8 7 6` | skin (people have more tones: `js/62-figure.js`) |
| `p q r s S` · `l m n o O` · `D F H` · `y z A B C` | red to peach, blue to glass and water, teal, purple to pink: cloth, paint, flowers |
| `V W t J` | roof tiles, brick, clay, copper |
| `u v x X` | fire, gold, brass, light |

Three tones for one material, four or five for something large. Neighbors in a ramp lie side by side; light and dark meet hard only on metal and at edges. No dithering, no gradients, no colors of your own.

## Line, light, shadow

- **Line:** `outline()` and the machinery around your pictures draw a colored line for you, one pixel, outside the shape: dark away from the sun, lighter or open towards it. Leave one free pixel at every edge. Inside a picture, parts are set off by a dark tone of their own color, not by ink. Fire, smoke, steam, sparks, glints, grass and everything one pixel thin have no line: draw them after the outline (`line: false` and call `px.contour()` yourself at the right moment).
- **Light** comes from the top left. Upper and left edges get the light tone, lower and right ones the dark tone. Texture belongs where light turns into shade; what is fully lit or fully dark stays calm. Never flip a finished picture without lighting it again.
- **Shadow** (`px.shade`, `shadeOval`, `shadePoly`): what is there, in another light, never black. Two shadows do not add up. Three rows under eaves and floors that jut out, four to six columns beside whatever stands forward. The shadow on the ground is made by the display.
- **A second light:** fires, forges and lamps warm up what is near (`px.glow`); windows shine at night.

## The brushes (`js/60-brush.js`)

`node tools/film.js brushes out.png` shows all of them. **Use them**, so that every roof and wall in the world belongs together; add what is missing as a function of your own file.
Roofs `tiles thatch snowed` · walls `plaster post rail brace stones rubble bricks planks logs stakes` · `window pane flowerbox door` and `G._.brush.doorPart` · `somebody` behind a window · plants `leaves tuft posy nod` and `G._.brush.wind` · `fire coals puff smoke steam sparks` · `water falling` · `cloth flag` · `wheel cog turned` · `lantern` · bodies `limb hang` and `G._.brush.part` · light `shade shadeOval shadePoly lit glow glint star`.

## Sizes

A tile is 16 x 16. On the screen one art pixel is 2 to 4 pixels.

| | with its line |
|---|---|
| Adults | 30 to 31 high, elders 28 to 29, teenagers 27, children 18 to 23, babies 12 |
| A door | 13 wide, 25 to 27 high |
| A story | 27 to 33 high |
| A table 11, a bench 8, a fence 14 to 18, a barrel 12, a well 34 with its roof |
| Building on 1 row of tiles | up to about 46 high |
| on 2 rows | 58 to 76 |
| on 3 rows | 72 to 86 |
| Towers, mills, masts | up to about 112 |
| Trees | an oak 44 x 48, pines up to 60 high, bushes 24 x 22, herbs and flowers 18 to 22 wide |

A building may stand out over its footprint by 6 pixels on each side, and its bottom edge sits on the bottom edge of the footprint. The footprint is given (it is where people cannot walk) and does not change. Whatever is taller hides more of what is behind: spend height on what makes the place recognizable, not on bare roof.

## Buildings

- **Depth.** A house is not a flat front. Something stands forward (a gable, a porch, an oven, a stair) and throws its shadow on what lies behind it. The whole plane of the roof is seen. What stands further back stands higher.
- **A story in every place.** Somebody lives or works here: tools on the wall, wood stacked under the eaves, a mat before the door, a cat, a bucket, a chipped step. Two or three such things, not ten.
- **Four looks.** `o.v` (0 to 1, the same for a building forever) gives each kind four versions: another roof, another door, what stands in front of it. Never a different shape of the walls.
- **Seasons.** Winter is drawn by hand: snow on every roof (`px.snowed`), on sills and ledges, no flowers (`snow: false` switches the old automatic snow off). Autumn and spring may change what grows on or around it.
- **Night** (`o.night`): lit windows, lanterns, `lights: [[x, y, radius in tiles]]` for the glow on the ground.
- **Early and late.** The first huts are bent poles, hides and leaves; the last houses have glass, steel and neon. The same light and line make them one world.

## Items

16 x 16, the art inside the middle 14 x 14, at most three materials, one clear silhouette. A stranger must be able to name it with the label covered. It lies on a dark panel as well as on grass, and people hold it in their hand: tools have their handle at the lower left and their head at the upper right.
Real things, drawn as they really looked: a quern is a saddle stone, a drill for fire is a stick between two hands.
Every item moves in the way that belongs to it. `G._.film` has ready-made movements: `shine twinkle swing nod wave settle steam fire drop turn change two` (`G.defIcon('bronze_knife', [...], G._.film.shine({star: [11, 3, 3]}))`), and whatever deserves more gets a film of its own.

## People

Body and clothes are in `js/62-people-art.js`, heads and portraits in `js/62-heads.js`, what both start from in `js/62-figure.js`. The display (`drawFigure` in `js/70-view.js`) asks for three things:

- `G._.MOVES`: every movement, by name: `{walk: {n: 8, by: 'feet'}, hammer: {n: 8, by: 'blow', ms: 560}, stand: {n: 4, by: 'life', ms: 220, seq: [0, 0, 0, 1, 1, 0, 2, 3]}, ...}`. `n` pictures (at most 32), `ms` for each, `seq` an order in which they are shown. `by`: `'feet'`: one loop is two steps and as long as `G._.STRIDE[stage]` art pixels, so that a standing foot stays where it is. `'blow'`: `ms` is the whole blow, picture 0 the moment it lands, which is when one hears it (560, or no blow that is heard). `'life'`: only as fast as an eye can follow, however fast time runs (breathing, sitting, talking). Nothing: as fast as time runs. `lies: true` for lying down, `dir` if a movement has only one direction. The names of the old poses stay: `stand walk carry work sit sleep talk think dance eat`.
- `G._.moveOf(p, r, t)`: which one somebody makes right now, from `p.pose`, `p.tool`, `p.act` and what they are like. `t` is the time in ms, for one who sometimes scratches their head.
- `G._.personArt(p, o)`: a canvas, from `G._.personPx(p, o)`, a `G.Px` of any size with `fx, fy`: the spot on the ground between the feet (for `ride` and `bench` the spot they sit on). `o = {move, dir, frame, stage, ribbon, band, looks}`; `dir` 0 toward us, 1 away, 2 left, 3 right; `ribbon` the colors of their group, `band` three tones for the arm in a war, `looks` somebody who shades their eyes with a hand. Older callers write `pose` instead of `move`. **Everything somebody wears, holds and carries is in this picture**, with the hand around the handle.
- `G._.TALL[stage]`: how high the head is, for bubbles and clicks. `G._.handSpot(p, o)`: where a hand is, `{x, y, fx, fy, left, down, front}`, `fx fy` counted from the feet.

**The head** is a part with a joint: `G._.head(v, view, o)` gives `{ox, oy, r: rows}` as `G._.brush.part` makes them, in final palette letters, without a line. The joint is the pixel in the middle of the neck that lies on the first row of the trunk. `v` is `G._.seen(p, stage)`, `view` 0 front, 1 back, 2 left, 3 right. `o`: `swing` -1, 0, 1 (loose hair, beards and ribbons follow one picture late), `eyes` 'open', 'shut', 'happy', `mouth` 0 or 1, `nod` -1 looks down, 0, 1 looks up, `ribbon`. `G._.headBack(v, view, o)` is the same for what falls behind the trunk (long hair, a braid) or null. An adult's head is 8 to 9 high and 9 wide without hat and big hair, a child's 9 high and 8 wide, a baby's 7 and 7.

- **Faces:** two eyes of 1 x 2 ink pixels in the lower half of the head, a pixel or two of skin between them, a blush, a mouth of 1 to 2 pixels. No nose, no white in the eye.
- **Hands** 2 x 2, a fist 3 x 3. **Boots** 4 to 5 long, 3 high. **Arms and legs** are bones with flesh around them (`px.limb`), 2 thick for a child, 3 for a woman, 3 to 4 for a strong man. **Clothes:** one strong color, one light one, one small accent; folds run from where the cloth is held to the hem.
- People are always clothed (leaves at the very beginning). Nothing gory, nothing frightening.

## What never goes into a picture

Text, letters, numbers. Signs that belong to a real country, party, faith or company. Real people.

## Looking at your work

`node tools/film.js` (its first lines say how) shows frames side by side and makes pages on which everything moves; `node tools/scene.js` shows a real town in the running game. Look at every picture large at least once and once among its neighbors, the way a demanding art director would:

1. Cover the name. Would a stranger know what it is?
2. Is it the same hand as the models: the line, the light, the shadows, the number of tones?
3. Does it read at twice its size on grass, in snow, at night?
4. Is any pixel stray, any edge ragged, any shape lopsided by accident?
5. Does it move the way the thing moves in life, and does the loop have no seam?

Expect to redraw a third of your pictures once or twice. Stop when all of them pass, not before.
