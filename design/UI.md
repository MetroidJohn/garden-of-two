# Panels, cards and the title screen

You own index.html, css/style.css, js/90-ui-art.js (what the panels are made of) and js/90-ui.js. Read design/ENGINE.md first: it lists the world state, the events and `G.game`, which
start, stop and save the world. js/99-main.js (written by the lead) loads last and calls `G.ui.init()` once the page is ready; until it exists, use
tests/fixture.js, which supplies a village and a stand-in `G.game`.

The person who asked for this said: "Every item needs a visual with when it was founded (invented) for them to use forever." And they want
to watch two people go from cave life to roughly today, one invention leading to the next. So the heart of these panels is the
book of inventions, and the moment something new is made is the high point of the game. Whoever opens this has never seen it before and is not
a programmer: every word is plain, every control obvious.

## Look

The panels are furniture of this world: walnut rails with old brass at their corners around a field of dark slate, wooden keys, leather bookmarks, a ribbon for the heading, tubes of glass, paper for whatever is
written or said, night cloth for dreams. The world stays the star: panels are darker and quieter than what lies behind them.

- **Colors** are those of the paint box (`G.PAL`), as `--c-k`, `--c-I`, `--c-v` ... in css/style.css, which js/90-ui-art.js writes in again when the game opens. What they are for: `--ink` lines and holes, `--skin` the field of a panel (slate),
  `--raised` and `--lit` what stands out from it, `--text` and `--dim`, `--gold` dates and stamps, `--pink` (ember) what is happening now, `--leaf` what they have and what goes well, `--night` dreams. Every tab has a dye of its own (`DYE`),
  for its bookmark and for the ribbon below it.
- **Frames** are small pictures of palette letters, drawn once by js/90-ui-art.js (`frames()`), cut in nine and handed to the CSS as `--b-panel`, `--b-plate`, `--b-key`, `--b-chosen`, `--b-main`, `--b-slot`, `--b-well`, `--b-tag`, `--b-sheet`, `--b-window` ...
  The variable holds the whole `border-image`: picture, where it is cut, how large it is laid, how far its shadow stands out. A box takes it with `border: 4px solid transparent; border-image: var(--b-tag)`; how wide the border is says only where the words begin.
  One pixel of a frame is two pixels on the screen, in all of them alike (`SCALE`). To look at them: they are plain `G.Px`, so a few lines in Node lay them on a sheet.
- **Light** comes from the top left. What stands out is lit above and on its left, what lies deeper has the shadow of its rail there. Whatever lies over the world throws a hard shadow on it.
- **Keys** have a face and a front. `--down` is how far one is pressed, and the word on it goes along. A gleam runs over them when the pointer comes.
- **Pictures**: things stand on shelves; a new invention is a picture behind a curtain, with rays that turn slowly (`rays()`, a canvas with a film); houses, plants and animals stand on a meadow of the season (`K.scene(canvas)`), as large as it goes; faces are photographs, and somebody's
  card is a page of an album that turns when one goes on to the next; the window of the clock (`sky()`) shows the hour, the weather, the moon as it is, and the village as far as it has come.
- **Type**: Pixelify Sans from fonts/ (400, 600, 700, `font-display: block`), with `ui-monospace, monospace` behind it. Body 16px, small labels 14px and never below 13px, titles 22 to 48px. Nothing but a plain color ever lies behind running text.
- Pictures scale by whole numbers with `image-rendering: pixelated`. No emoji, no slogans, no tracked capitals, no soft gradients, no blur. Sentence case.
- **Movement** is short and stepped: a panel unrolls in 180 ms (`clip-path`, never its place: js/78-chatter-view.js measures where the plates are), lines arrive one after the other when something has just been opened (`arrive`), numbers that grow tick upward (`rise`),
  the picture on a tab plays only under the pointer (`hush`), brass gleams every quarter of a minute. All of it is off under prefers-reduced-motion.
- Use the ui_ pictures (design/looks.json, "ui") through `G.icon(id)`; `pic`, `icon`, `face` and `scene` in js/90-ui.js make an element of any picture and play its film.

## Pieces

1. Title screen, over the living garden. The name "Garden of Two" large, one line under it: "A man and a woman wake in a garden with nothing. What they make of it is up to them."
   - No saved world: two name boxes, "Her name" and "His name", already filled with names that fit (G.names if present, else Wren and Ash), and the main button "Begin".
   - A saved world: the main button "Continue", with "Year 22, summer. 9 people, 41 inventions." under it; "Start a new world" beside it asks first, in the page, and offers "Save a copy first".
   - Still looking (G.game.hasSave is null): a quiet "Looking for your world" in place of the buttons.
   - From G.claude if present: "Install on this computer" when G.claude.state.install is 'available', "Open the desktop app" when 'installed'. And a switch, on by default: "New ideas from Claude", with the line
     "Each time you open your world, Claude dreams up a few new inventions for them. It uses about as much of your plan as one chat message." Hidden when G.claude.state.sample is 'none'.
2. Clock, top left: a window on the sky of the hour, with the sun or the moon travelling across it, weather, and the village on its hill, "Year 22, Day 4", the season with its picture, the age's name, and how many people. One glance, no clutter.
3. Speed, top right: pause, 1x, 3x, 10x, 30x (picture buttons, the current one marked), a "find them" button (G.view.home()), and the menu.
4. Ideas in progress, bottom left: at most three small cards. Each shows the picture in outline until it is made, the name, the face and name of who thought of it, why ("Mina found a third of the berries
   spoiled this morning."), the parts as pictures with "2 of 4" and a tick when complete, and the tool that shapes it. A click follows that person. Repeat work (first: false) is one slim line, not a card.
5. The big moment, when 'new' fires: a banner slides in at the top centre: the picture large (6x) on a sunburst of flat rays, "Rock knife", "Invented Year 1, Day 3 by Wren", what it was made from and with as small pictures, and what it
   does. It stays about 6 seconds, then goes; several wait in line; at 10x and 30x it is a smaller, quicker card. Clicking it opens the item.
6. Side panel, right, opened and closed by its tabs (open on wide windows):
   - Inventions: "41 of 159, and 1 from Claude". A grid of pictures, each with its name and its date stamp ("Year 1, Day 3"), newest first, or grouped by age with a small switch; a search box. After them, the
     next few things they could discover shown as dark shapes with "?" and nothing else, so there is something to look forward to.
   - People: everyone with face, name, age, calling and what they are doing now, families together. Then the remembered dead, smaller.
   - Stores: what the village owns, as pictures with counts, in groups (food, materials, tools, things).
   - Story: the log as a chronicle, by year, big moments with their picture or a face. Newest at the top.
7. Item card (inside the panel, with Back): the picture at 6x; the name; a gold date stamp "Invented Year 1, Day 3 by Wren" that looks stamped on; the thought that started it, in quotes; "Made from" and "Shaped with" and "Made at", each as
   pictures with names that can be clicked; "What it does"; "Led to" with pictures of the known inventions that grew from it; how many they have now; and "In our world", the `how` and `when` texts, quieter. An idea from Claude
   carries the ui_claude mark and "Dreamed up by Claude". Raw materials get a small card too: where it is found and what it is used for.
8. Person card: a big face, name, age and calling, "Gathering reeds for the granary", their thought in quotes, what is wearing on them (G.bothers) as one or two plain lines, needs as six small bars with pictures, family as clickable faces, the things
   they were first to invent as pictures, their best skills. The view follows them while the card is open.
9. Place card: a building's picture, name, when it was built and by whom, what it does.
10. Small notices for births, love, arrivals, farewells and new ages: one line with a face, a few seconds, never covering the middle.
11. Menu: save a copy, open a copy, start a new world, sound on or off, how loud, and everyday sounds on or off (G.sound if present), new ideas from Claude on or off, install, "Your world: 61 KB, saved a minute ago", keys, and credits for the font (Pixelify Sans, SIL Open Font License).
12. When G.game.state is 'elsewhere': a calm cover, "Your world is open in another window", with "Play here instead" (G.game.resume()).

## Behaviour

- Works from 380 px to 2560 px wide. Under 820 px the side panel becomes a sheet from the bottom with a tab bar, the clock and speed shrink to one row, and the ideas become one line. `html, body {height: 100%}`, no page scroll.
- Update by events and at most 4 times a second; never rebuild a list that has not changed, never lose scroll position or focus. Rows are buttons you can reach with Tab; Escape closes; Space pauses; 1 to 4 set speed; arrows or WASD move the view;
  plus and minus zoom; I, P, G and L open the four tabs. Keys do nothing while typing in a box.
- Everything clickable is at least 40 px high on touch screens, has a visible focus ring and an aria-label where it has no words.
- All names and texts go in with textContent. No innerHTML with data in it, ever.
- index.html: `<title>Garden of two</title>`, right after it a `<meta name="claude:search" content="...">` of two to four plain sentences (what it is, what you do, how it looks, other names such as life simulation or civilization game), a viewport meta with
  width=device-width, the canvas `#world`, a `#ui` layer, and script tags in this order: 00-core, 10-catalog, 11-recipes, 20-world, 30-people, 40-mind, 50-sim, 60-art, 61-art-samples, 61-icons-raw1, -raw2, -A to -I, -ui, 62-people-art, 63-nature-art, 64-ground,
  65-builds-1 to -4, 66-animal-art, 70-view, 75-sound, 80-claude, 90-ui-art, 90-ui, 99-main. Missing files must not stop the page.

## Living together: js/91-society-ui.js

js/90-ui.js shares its tools as `G.ui.kit`; this file builds the cards of a town, a group, a quarrel, an idol, a country and a coalition with them, and the parts about ideals, conscience and knowledge for the cards of a person, a faith and an
invention. Everything is read from design/SOCIETY.md through guards: what is missing stays hidden, and an error in another part is told once on the console and does not stop the card.

- `G.ui.town(id, page)`, page: 'today' | 'groups' | 'laws' | 'things' | 'others' | 'past'. `G.ui.side(id)`, `feud(id)`, `idol(id)`, `realm(id)`, `bloc(id)`. A town that has just been in the news opens at the page where it stands.
- The card of a town is a small book: a head with the flag, what kind of place it is and what it belongs to, one line for what nobody should miss (a war, a quarrel that has come to blows), and six pages with a row of keys that stays in sight (left and right turn the pages).
- `G.ui.flagOf(town)`: the flag as a canvas, or null. `G.ui.lists`: more lists for the People tab, each a function that gives {id, word, node, any(), heading(), tell(all)}. `G.ui.entryArt(entry)`, `G.ui.entryGo(entry)`: picture and target of an entry in the chronicle, for the newer kinds.
- The colors of a group are the inks of its ribbon (`G.SIDE_INK`), on its bars, on its card and on the scale of its ideal. An ideal is a scale between two ends, and neither end is the good one.
- `note(text, {kind})`: of one kind there is never more than one notice within seven seconds.
- Asking never changes the world: `ask()` puts the dice (`S.rng`) back, and what a group wants (`G.sideWants`) is asked once a day at most.
- Look at all of it: `node tests/society-cards.js save.txt folder [size=1280x800] [only=town,side] [bare]`. It puts in by hand whatever the world does not have yet; with `bare` it shows only what is really there.
