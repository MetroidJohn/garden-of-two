# Adventure: how to draw the whole game like this

Crisp and detailed, seen from slightly above and in front, the sun always at the top left. One tile is 16 x 16. Names in brackets are functions in `adventure.js`: use them, and every picture speaks the same language.

## Colours: 63, in ramps from dark (cool) to light (warm)
| Letters | Role |
|---|---|
| `k K` | ink: lines away from the sun, dark hair |
| `I 5 4 3 2 1 w` | iron, stone, slate, smoke, white cloth |
| `a b c d e E` | wood, leather, fur, straw, rope |
| `f g h i j` | leaves, `j` only as single glints |
| `N M G L` | meadow: in the shade, dark, plain, light |
| `@ T R P Q` | earth: two for the shade, then dark, plain, light |
| `Z Y U` | plaster, linen: in the shade, half lit, lit |
| `0 9 8 7 6` | skin, one ramp for everybody, three neighbours for each person: 9 8 7 the woman, 0 9 8 the smith |
| `p q r s S`, `l m n o O`, `D F H`, `y z A B C` | red, blue, teal, purple to pink: clothes, paint, flowers |
| `V W t J` | tiles, clay, copper, auburn hair |
| `u v x X` | fire, gold, brass, light |

Three tones for one material, five for something large. No dithering.

## Line, light, shadow
- **Line** (`contour`): one pixel, outside the shape, coloured. Away from the sun the darkest tone of what it encloses, towards the sun a step or two lighter, and open there next to bright tones. Inside, parts are set off by a dark tone of their own colour. Fire, smoke, sparks, glints, grass and everything one pixel thin have no line.
- **Light**: upper and left edges get the light tone, lower and right ones the dark tone. Texture belongs where light turns into shade; what is fully lit or fully dark stays calm.
- **Shadow** (`shadeAt`): recolour what is there with the table `SHADE`. Two shadows never add up. On the ground it falls to the right with a hard edge: 20 x 4 under a person, a slanted shape beside a house. On walls: 3 rows under eaves and jutting floors, 4 to 6 columns beside whatever stands forward.
- **A second light** (forge, blow): recolour the outermost pixels on its side with `W t` or `u x`, and warm up what is near (`glow`).

## People
| | Adult | Child | Elder (proposed, not drawn yet) |
|---|---|---|---|
| Height with line | 31, box 24 x 32 | 23 | 28 to 29 |
| Head with hair | 8 to 9 high, 9 wide | 9 high, 8 wide | as the adult's |
| Trunk | 7 high, shoulders 7 to 9 | 7 high, shoulders 6 | bent forward by 2 to 3 (`lean`) |
| Hip above ground | 13 to 14 | 6 | 12, knees never straight |

- **Heads and trunks** are rows of letters set by hand. **Arms and legs** are bones with flesh around them (`limb`), 2 thick for a child, 3 to 4 for a strong man, upper arm and forearm 5 to 6 long. Set shoulder, elbow, hand, hip, knee and foot by hand for every frame.
- **Hands**: 2 x 2, a fist 3 x 3, an open hand 3 wide with a gap. **Boots**: 4 to 5 long, 3 high.
- **Faces**: two eyes of 1 x 2 ink pixels, one pixel of skin between them, in the lower half of the head; a darker pixel at the ear, a blush, a mouth of 1 to 2 pixels. No nose, no white in the eye. Hair is one mass with one patch of light.
- **Clothes**: one strong colour, one light one, one small accent.

## Materials
- **Roof** (`tiles`): the whole plane is seen. Tiles 5 x 4, rows shifted by 2: a row of shadow, two of body, a lit lip with dark corners. Some tiles a tone darker or lighter. A plane facing left is a tone lighter, one facing right one or two darker. Then a light board, a dark line, and the shadow on the wall.
- **Depth**: what stands further back stands higher. The front part of the house reaches 5 pixels further down than the rest.
- **Wall**: plain `U`, with `Y` to the right of and below every beam. **Wood** (`post`, `rail`): 2 to 3 pixels, light edge above or left, dark one below or right.
- **Stone** (`stones`): blocks 5 to 7 x 3, light on top and left, a quarter of them darker. **Metal**: the same tones in bigger jumps, almost white next to dark.
- **Cloth**: folds run from where it is held to the hem; the hem is one unbroken curve, lowest in the middle.
- **Leaves** (`leaves`): round clumps, the lower ones in front, a deep crease under each, single leaves of 4 x 3. **Grass**: large patches one tone apart, few blades, tufts as a fan (`tuft`).
- **Icons**: the same rules, at most three materials, 14 x 14 and the line around it.

## Movement
- Scene 90 ms a frame, icons 8 x 150 ms. Cycles last 4, 8, 12, 16, 24 or 48 frames, so everything meets again.
- Slow in, fast in the middle, slow out. Only a blow is fast to the very end, with a trail.
- **Walk**, 8 frames: contact, down by 1, passing, up by 1, then the other leg. A standing foot moves back under the body by exactly as much as the body moves on, so it never slides (`HEEL`). Arms against legs; hair, basket and hem one frame late.
- **Hammer**, 16 frames: 1 hit, 2 bounce, 6 lift, 4 wait and lean back, 3 strike. The hip goes first, the hand follows. One frame of flash, sparks for 4 to 9 frames.
- **Jump**, 12 frames: 2 bend, 7 in the air (2, 5, 7, 8, 7, 5, 2 pixels), 3 land. Hair rises while the body falls.
- **Wind** (`gust`): one for all, from the left, a gust every 24 frames, answered by each thing where it stands: leaves 1 pixel, grass and flowers 1 to 2, the hem of a sheet 4.
- **Fire**: four pictures and their mirror images. **Smoke**: round puffs in three tones that grow, drift and shrink. Nothing fades.
