# Toybox: how to draw it

Painted wooden toys that have come to life: a few chunky parts, each in one clear colour with one thin dark line around it, and everything that moves gathers itself, goes, and swings back. In `toybox.js`, `part`, `pull`, `lit`, `limb`, `roof` and `wind` are the tools; `woman`, `smith`, `child`, `dog` and `elder` (not in the scene) are the models.

## Colours
48, under the letters of `G.PAL` with the same roles, so pictures not yet redrawn take on the new colours by themselves. New letters: `I T M N L P`.

| | |
|---|---|
| Line, dark hair | `k` #2a1139 ink; `K` #4b2a63 dark hair, with a glint of `z` |
| White, stone, metal | `w` #fffdf0 cloth and glints; `1` #dbe4f4 lit edge, `2` #a5b4d8 body, `3` #6f7db0 joints and shade, `4` #4a5088 `5` #333565 black iron |
| Wood, straw | `e` #ffcf7d cut ends, wicker; `d` #f2a046 lit edge, `c` #c4682f body, `b` #8c3f2b beams, shoes, shade, `a` #5a2238 dark rooms and holes |
| Plaster, path | `E` #ffeebb walls; `L` #ffdb98 path, `P` #f0bb6e its shade and the row under the eaves |
| Green | `j` #cbf56c glint, `i` #86d94e grass, lit leaves, `I` #63bf46 shadow on grass, `h` #3fb24c leaves, stems, `g` #1b8a55 leaves in the shade, `f` #125a50 firs |
| Red | `s` #ff9a80 `r` #fb4a45 `q` #cc2047 `p` #861249 roofs, dresses, bowls |
| Yellow, orange | `X` #fffbc4 `x` #ffe84f `v` #ffbe1d `u` #ff8420 `t` #cf4f1f brass, fire, sunflowers, ginger hair |
| Blue, teal | `O` #d9f7ff `o` #7adcff `n` #2b9ff5 `m` #2461cf `l` #2a328f slate, glass, shirts; `H` #7ef0c4 `F` #17b8a6 `D` #0e7585 doors, boilers, skirts |
| Pink, purple | `B` #ffc6e4 `C` #ff79b0 cheeks, blossoms; `A` #c98bf5 `z` #8f4fe0 `y` #56289c shawls, butterflies |
| Skin + its shade | `S` #ffd6ae + `T` #f4a57c; `M` #cf8450 + `N` #9c5238; dark skin `b` + `a` |

A material is three neighbours: lit edge, body, shade. No fourth tone, no dithering, no speckles. A person has one main colour, plus white, skin and hair.

## Line, light, shadow
- **Line:** one pixel of `k` around *every part*, outside it, corners open. Front parts cover back parts and overlap them by a pixel, so that two lines never lie side by side.
- **No line** for the ground and what lies in it (path, shadows, tufts, thin stems), nor for air and light (steam, sparks, gleams, rays, fire in a dark opening). Smoke and dust are balls of cotton: they have one.
- **Light** from the top left: the edge that looks up or left turns light, the one that looks down or right dark, one pixel, two on big things. `lit` does it for any flat shape, turned ones too.
- **The glint:** two pixels and one below, white or the lightest tone, at the top left of all that is round, painted or polished: heads, eyes, scales, leaves, bell, bulb. It is what holds the style together.
- **Shadow:** a flat oval in the next darker tone of the ground, one pixel to the right, 2 or 3 high, smaller under a leap.
- Radii end in a half (4.5, 8.5); others leave a single pixel sticking out.

## People (parts measured without their line)
| | whole, with line | head and hair | eyes | body | hand, shoe |
|---|---|---|---|---|---|
| Adult | 24 x 32 at most, about 30 at rest | 15 x 14, half the height | 3 x 4, two apart | 14 x 10 | 4 x 4, 7 x 4 |
| Strong man | the same | 16 x 15 with beard | 3 x 3 under heavy brows | 15 x 11 | 5 x 5, 7 x 5 |
| Child | 14 x 21 plus a knot of hair | 12 x 12, more than half | 3 x 3, four apart | 10 x 6 | 4 x 4, 4 x 3 |
| Elder | 23 x 27 | as an adult, 3 lower, 2 further forward | 3 x 2, half closed | 14 x 10, bent | 4 x 4, 5 x 3 |

Eyes are ink with a glint of three pixels, low in the face; laughing ones are a small roof, squeezed ones a line. Pink cheeks below the eyes, a mouth of four pixels with its corners up. Only men get a nose. No neck: the head covers the top row of the body. Hands are balls. Hair is *one* shape in one tone, plus at most one loose part (tail, knot, bun) that swings. To look somewhere, move eyes and mouth one pixel. Arms are two thick (the smith's four), sleeves four, legs three.

## Materials
- **Roof:** scales of 8 x 6, every other row shifted by half, a U in the dark tone, glints on the left two thirds, the last six pixels a tone darker, the lower edge cut into scallops, a ridge three high that sags. Straw and shingles: the same pattern, other colours.
- **Wall:** plain. Beams three wide, `b` with an edge of `c`; a stone plinth with a joint every eight pixels. Upper floors stick out: top-heavy is lovable.
- **Wood:** `d c b` side by side, no grain, round ends `e` with one dot. **Stone:** few big blocks. **Metal:** the greys and a white glint; brass `x v u`. **Glass:** `n`, an `O` corner, a white frame.
- **Cloth:** one colour, one band, no folds: cloth shows by moving. **Leaves:** three to eight balls, `g`, on it `h` one pixel up and left, a crescent of `i`, a glint of `j`, one line around the whole crown.

## Movement
- Frames of 90 ms, loops of 6, 8, 16, 24 or 48. Items: 8 frames of 150 ms; *one* part moves, one or two pixels.
- **Every action:** gather (one or two rows shorter), go (one row longer), hang, land (two rows shorter), overshoot (one longer), rest. `pull` leaves rows of a template out or says them twice, before the line is drawn. Fast things jump far in one frame, slow ones creep.
- **What hangs comes late:** hair, basket, clapper, handle, ears: one frame behind, one pixel too far.
- **Walk:** 8 frames: heel, down, pass, up, twice. Body 0, +1, 0, -2, head 0, +2, 0, -2. The planted foot goes back exactly as far as the body goes on. The hem is wide in heel and down, narrow in pass and up.
- **Blow:** 16 frames: lift 3, wait 4 with a last pull back, smear 1 (a white crescent), hit 1 (star, eyes shut), bounce 3 (anvil 2, 3, 1 up, sparks), rest 4. The world answers: the cat ducks, the horseshoe trembles.
- **Leap:** 12 frames, up 4, 9, 11, 11, 8, 2. **Wag:** 6 frames, rump against head, tail through four poses.
- **Wind:** one wave for the whole picture, 24 frames, from left to right; flowers move 1.5 pixels, cloth 2.5.

## A new picture
Ink alone first: does one know the shape from across the room? One colour for each part, light around it, the glint. Then ask what this thing would do if it were glad to be a toy, and let one part do that.
