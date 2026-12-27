# Art guide

Garden of Two is an 8-bit world that begins with one man and one woman, who have nothing, in a garden that feeds them.
They invent things, one from another, and every single thing gets its own picture. The person who asked for this said:
"Every item needs a visual." The pictures are the reward for every invention, so each must be a small joy and be
recognised at a glance.

## House style

- Whole pixels, the palette in `js/60-art.js` (`G.PAL`, one letter per colour), nothing else. No blur, no in-between colours.
- Light comes from the top left. Every shape has a light side, a base colour and a shadow side: three steps from one
  colour family, sometimes a fourth for a sparkle. Shadows lean cool (browns go to `b` and `a`, greys to `4` and `5`).
- A dark outline (`k`) goes round every shape. The helper adds it, so do not draw it; use `K`, `a`, `5` or `f` for
  dark lines inside a shape.
- Big, plain, slightly chubby shapes. Exaggerate the one feature that says what the thing is. Fill the space: an icon
  fills 11 to 14 of its 16 pixels in its longer direction.
- Material reads by pattern: wood has long grain lines, stone has flat facets, clay is smooth with one highlight, cloth
  has soft folds, metal has a hard bright edge next to a dark one, thatch has short downward strokes.
- Real things, drawn as they really looked. A quern is a saddle stone, not a millstone; a first wheel is solid planks.
- No text, letters or numbers in pictures. No symbols that belong to an organisation.
- People are always clothed (leaves at the very start). Nothing gory, nothing frightening.

## Colour families to reach for

wood `a b c d e` · straw, reed, bone `d e E w` · stone, flint `5 4 3 2 1 w` · clay, brick `b t s` or `p q r` ·
leaves `f g h i j` · water, glass `l m n o O` / `D F H O` · fire `q r u v x X` · copper `b t u s S` ·
bronze `b c d v x` · gold `t u v x X` · iron `k 5 4 3 1` · hide, leather `a b c d` · cloth `d e E w` · dyes `q r` / `z A` / `m n`

## Item pictures (icons)

`G.defIcon('id', [16 strings of 16 letters])`. Keep the art inside the middle 14 x 14 (rows and columns 2 to 15), so
there is room for the outline. `js/61-art-samples.js` holds the standard: stone, flint, rock_knife, cord, basket, campfire.
Match that level of shading and that sturdiness. Seen side by side, all icons must look drawn by one hand.

What each picture shows is in `design/looks.json`. Improve on the description if you know the real object better.

## Looking at your work

`node tools/sheet.js icons <out.png> id1,id2,...` draws a sheet (also `builds`, `nodes`, `animals`, `people`; see the top of the
file). It reports wrong sizes, unknown colours and art that touches the edge. Write the PNG into the scratchpad folder
you were given, then open it with the Read tool and look hard at it, the way a demanding art director would:

1. Cover the label. Would a stranger name the object? If not, redraw it with a stronger silhouette.
2. Is it the same style as the samples: outline, light from the top left, three tones?
3. Does it read on both grass and the dark panel?
4. Is any pixel stray, any edge ragged, any shape lopsided by accident?

Expect to redraw a third of your pictures once or twice. Stop when all of them pass, not before.
