# Storybook: how to draw it

Like an illustrated book somebody loved as a child. Round, a little crooked, generous. Warm light, cool shade, no black anywhere. Everything breathes. The model is `storybook.js`; the names in `code` are functions in its kit.

## Colours (63, one letter each, never an in-between)

| Family, light to dark | What it is for |
|---|---|
| `w W v V u` | paper, linen, plaster. `V u` are its plum shadows |
| `a b c d e f` | straw, honey, wood, bark, leather, brown hair. Thatch `a-d`, timber `d e`, trunk `b-f` |
| `p q r R Q` | roof tiles, bricks, red cloth. The usual bright accent |
| `x y Y o t` | fire, lit windows, brass, ginger hair, clay |
| `j J g h H i I U` | grass is `g` with patches of `J`, tufts `h H`; crowns go from `U` to `j` |
| `l m n N M L` | glass, water, blue cloth |
| `A B C D E` | flowers; `D E` the deep shade inside rooms |
| `P k K` | cheeks, blossoms, pink cloth |
| `1 2 3 4 5 6` | stone and iron, never a pure grey, always a little plum |
| `7 8 9` | painted doors and shutters, sea-green cloth |
| `: ; , _` | the path |
| `S s z` / `T X e` | light and brown skin: light, middle, shade |
| `0` | eyes, and the shade of dark hair. The darkest there is |

A thing has three tones of one family, a fourth for a sparkle. Next to each other: warm against cool (red roof, green meadow), light against dark (white sleeve, dark forge).

## The line

Do not draw it, `rim` adds it: one pixel outside, in a dark warm tone of the thing it goes around (table `LINE`), dark below and on the right, lighter above and on the left. Inside a shape there are no lines, only a darker tone where two parts meet. Light and air (steam, smoke, sparks, glow) have no line. On the dark panel the line disappears, so every item needs a light edge at its upper left.

## Light and shade

Light comes from the upper left: light tone there, middle on most of the shape, shade on the lower right. Under eaves two or three rows of shade. A shadow on the ground is the ground itself one step darker (`shade`, `pool`, table `SHADE`), to the lower right, and small when somebody jumps. Around a fire, for about eleven pixels, everything turns one step warmer (table `WARM`), and whoever stands there gets an orange line on that side.

## People

| | Height with line | Head with hair | Body |
|---|---|---|---|
| Adult | 30 to 32, at most 24 wide | 13 x 12, two and a half heads | shoulders 9 to 10 (woman), 15 (smith); skirt 8 rows; boot 5 x 3 |
| Child | 22 | 12 x 11, two heads | 8 wide, tunic 7 rows, legs 4 |
| Elder | 27 | 13 x 13 with beard | leans forward by 2, grey `1 2 3`, a stick |

- **Face:** eyes one wide, two high, `0`, three or four free pixels between them. One pixel of blush under each eye. A mouth of two pixels with one corner up is a smile, two to four pixels of `w` a laugh. No nose. To look aside, the eyes move by one pixel. A blink is two frames. Brows only on bearded men, one free row above the eyes, or they look angry.
- **Hair:** three tones and a highlight on the upper left. What hangs (ponytail, bunches, beard, ends of a scarf) is a template of its own in three or four positions.
- **Arms:** `limb` draws them through shoulder, elbow and hand in any pose, three pixels thick, four for strong ones. The hand is two or three pixels, a tone lighter.
- **Clothes:** big plain areas with two or three folds that run down, one bright accent per person (scarf, headband, tunic). Dark hair goes with brown skin, never brown with brown.
- Heads, bodies, skirts and boots are hand-placed rows of letters. The hammer arm is the far one, so the face stays free.

## Materials

- **Roof tiles** (`tiles`): round stamps, 6 x 6, laid from the eaves up, each row half a tile over. They follow a ridge that sags by three pixels. One in seven is lighter. Moss at the edges.
- **Thatch** (`thatch`): bundles of straw laid the same way, dark only at their ends, a thick light roll on the ridge.
- **Walls:** clean cream, shade under the eaves and on the right. Timber two pixels wide, `d` left, `e` right. The long beam gives way by a pixel in the middle, a shutter hangs lower than its twin.
- **Windows** glow `x y Y`, also by day. **Doors** have round tops. Flower boxes, ivy, a lantern: at least two of them on every home.
- **Wood:** light left edge, dark right edge, ends lighter. **Stone:** round, different widths, light on top, joints `5`.
- **Metal:** a hard `1` edge beside a `4 5` one. Brass and bronze in four stripes from `x` to `o` (`turned`).
- **Cloth in the wind** (`cloth`): the top stays, a wave runs down, folds go with it.
- **Leaves** (`plant`, `foliage`): round clumps, the low and far ones first, dark underneath, two or three quiet tones that move to the upper left, single leaves only where light falls. Another row of seven letters makes autumn (`Q R t o Y y x`) or blossom.
- **Grass:** calm. Light patches with grassy edges, small tufts, flowers in groups of three to five. The path has a dark upper bank and blades of grass over its lower edge.

## Movement

| What | Frames x ms | How |
|---|---|---|
| Walk | 8 x 90 | A foot that stands stays on its spot: from the middle of the body +8, +4, 0, -5, -9, then it swings. Body 0, 1 down, 0, 1 up. Hair and basket come a frame later |
| Blow | 16 x 90 | hit 2 (eyes shut, body 2 lower), bounce 2, rest 2, lift 3, wait 5, body first 1, one fast frame with an arc, hit |
| Jump | 12 x 90 | crouch 2, stretch 2, float 3, fall 1, land low 2, settle 2 |
| Wind | 24 x 90 | one wave for the whole picture, left to right (`wind`): things lean by one pixel, leaves turn a tone lighter on its crest |
| Cloth, tails | 16 x 90 | up to four pixels at the free end, none at the fixed one; a dog wags in 8 |
| Fire | 12 x 90 | four tongues, each at its own moment, light grows and shrinks by a pixel |
| Smoke | a puff every 540 ms | grows from 1.5 to 4.6 pixels, then shrinks and is gone |
| Items | 8 x 150 | one small movement, then rest: a glint takes three frames, five are quiet. A swing goes 0 1 2 1 0 -1 -2 -1 |

Slow at both ends, quick in the middle. Heavy things wait before they move and give a little afterwards. Nothing jumps by more than a pixel unless it is thrown, struck or alive. Small angles with `turn`, so that no pixel is lost.

## Every item

16 x 16, the art in the middle 14 x 14, the line outside of it. One big shape, two materials at most, one spot of bright colour. No shape that could be read as a letter (a filament is a loop).

## Not tried yet

People from behind, babies, very dark skin, night, snow, water. A person turned around by mirroring is lit from the wrong side: fine for a dog, not for a face.
The letters here mean other colours than those of today's `G.PAL`. Both cannot live side by side: the change happens for all pictures at once, or old rows need a table that translates them.
