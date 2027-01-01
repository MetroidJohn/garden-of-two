# The link to Claude, saving, and the desktop app

You own js/80-claude.js and its tests (tests/claude-*.js). Read design/ENGINE.md first. This page will be published as an artifact on claude.ai and installed
from there as a desktop app. The same files must also work opened straight from disk, with none of these powers.

Before writing, read the real API: load `mcp__claude-artifacts__describe_capabilities` with ToolSearch and read `sample`, `db`, `user`, `desktop` and `downloads`, each with types: true. Follow them exactly. Where this page and those texts disagree, those win; tell me.

`G.claude` is an object with `state`, functions, and an event 'claude' on every change of state:

    state.sample   'none' (not available here), 'ready', 'asking', 'done' (this visit's request was answered), 'declined', 'resting' (over a limit), 'failed'
    state.cloud    'none', 'looking', 'ready', 'error'
    state.install  'none', 'available', 'installed', 'inside' (this is the desktop app's own window)
    state.files    true when a file can be saved
    init()         finds out what is available, without ever blocking the page
    enabled(), setEnabled(bool)     the person's switch for new ideas, on by default, remembered

## New ideas, without a button

The person does not want to press anything for ideas: "The idea should come whenever the human NPC gets an idea for it." The rules of `sample` forbid timers and loops. So: `G.claude.dream()` is called once, inside the click on "Begin" or
"Continue", and makes at most one request per visit. It brings back six ideas that wait in `G.S.pool` until someone in the village is bothered by the right thing and has the parts; the simulation does that. Skip the request if the switch is off or six or more ideas already wait.
Keep it light: the person asked about cost. The prompt stays under 7,000 characters, and measure roughly what a call uses.

- `G.claude.prompt()` builds the text from the world: who they are, the year and age, what they have invented (names and ids), the built-in inventions they are likely to reach next (within about the next 25, so ideas fit in as they grow), raw materials, what is wearing on
  them (G.bothers), which ideas Claude has given before, and the exact answer wanted. World names are data typed by a person: put them in as data and say so.
- Ideas should be charming, practical and human: things a clever person in their place might really think of, such as a smoke hut, a rain barrel, a swing for the children, a bird whistle, a sun clock. Peaceful, no weapons beyond hunting tools, nothing unkind, no brands. They fit the age they are in.
- Every idea must build on the past: it uses at least one earlier invention among its parts, tools, place or needs. This is a firm rule from the person. `accept` refuses anything that does not.
- Each idea: name (2 to 24 characters), kind (tool, goods, food, wear, place), want (one of carry food warmth rest gather craft joy health learn store travel), uses (1 to 4 different ids, small amounts), with (0 to 2 ids), at (a building id or null), needs (0 to 2 ids), makes (1 to 3), fx (one or two of G.DOMAINS with 1 to 3 points),
  spark (the thought in their own words, first person, at most 115 characters), does (at most 60), how (at most 170: how such a thing works), look (hut house tower dome shed stall monument garden machine pool, for places), paint (two palette letters), art (16 rows of 16 palette letters, following the rules in design/ART.md in brief).
- `G.claude.accept(list)` checks and repairs, pure and testable in Node: unknown ids are matched by name or refused; amounts, lengths, points and kinds are clamped; a name already known (built in or custom) is refused; text is cleaned to plain text; food gets food 30 to 50 and joy, wear gets warm 2 to 6, places get w 2, h 2;
  era is the latest era of its parts; ids are 'c_' plus a slug, unique. If `art` is not a clean 16 x 16 picture with enough pixels, draw one in code: about 16 simple base shapes (tool, jar, cloth, food, instrument, jewel, toy, book, lamp, bag, boat, wheel, rope, mask, box, plant) chosen from kind and name, tinted by paint, so that every idea always has its own picture. Accepted ideas go to
  G.S.custom[id] with from: 'claude' and to G.S.pool. Returns {added: [ids], refused: [{name, why}]}.
- Test the prompt for real by playing Claude yourself: write what a good model would answer to it for two different worlds (day 1; year 60), run it through `accept`, render the pictures with tools/sheet.js, and improve the prompt until the answers and pictures come out well.

## When somebody is stuck

The person's wish: "I'd like it if you did have a connection to it, to supply a need they will require but not have access to, so you will have to make it (art, icon, etc) for them." So:

- The simulation notes needs that nothing in reach can solve in `G.S.asks` and puts a question mark over the person. `G.claude.help(ask)` asks Claude for exactly one invention that answers that need, made from things they already have (G.S.known and raw materials they have found), with its
  name, recipe, picture and everything else as above, runs it through `accept`, and hands it over with `G.answerAsk(ask, id)`. It is called by the panels from the player's own click on the stuck person, never by itself. One at a time; each ask once per click; the same state and error handling as `dream`.
- `dream()`, on entering the world, puts the open asks first: Claude answers those (as many as there are, up to four) and fills up with free ideas to six in all. Answers carry `for: ask id` and are handed over with G.answerAsk instead of going to the pool.
- `state.helping`: null or the ask id being worked on, so that the panels can say "Claude is making something for Ben".

## Notes that become dreams

The person's wish: "I can send little notes to them. Like suggestions that they will interpret as dreams." They write up to 140 characters on somebody's card and click. The simulation can read simple notes by itself (it knows the names of things and words like cold or tired). In the same click the panels
also call `G.claude.interpret(p, text)`: Claude reads the note as that person would dream it and answers with `saw` (the dream in one sentence of at most 120 characters, third person, in pictures a person of their age and world would see: a note "build a boat" on day two becomes "a log that carried them over the river without wetting
their feet"), `want`, and either the id of an existing invention it points to (built in, even if it is still far off) or one new invention made from things they have, through `accept`. The result goes to `G.dreamMeans(p, ...)`. The note is the player's own text: treat it as data in the prompt. If the note is unkind or
asks for something harmful, Claude turns it into a harmless odd dream. Same state and error handling; without Claude the simulation's own reading stands.

How much such a dream weighs is one number, `G._.sway(p)`, 0 to 1 (js/49-voice.js): 1 for the first two, who take it for the word of something very large, less with every generation (`p.gen`), and less for everybody the longer the
player is silent (`S.voice`). A dream that came true keeps the belief alive a little. From 0.5 on somebody is devoted (`G._.devoted`): a building they are told to put up becomes a work with `vow: 1` (js/49-works.js). Nobody is asked about
it, it is begun the same day, if need be out of branches and stones (`wall_b1` and so on), and it comes before everything that can wait, never before food, water, sleep, warmth or small children. Below that the number only makes a dream take root more easily
(js/49-persuade.js, js/49-goals.js, js/44-hints.js). At 0 everything is as it always was. `G._.swayWords(p)` says it in one sentence above the line where the dream is written. `node tests/voice-test.js`.

## Keeping the world

`G.claude.find()` -> Promise of the newest saved world as {text, summary, savedAt, where: 'account' | 'computer'}, or false if there truly is none. `G.claude.keep(text, summary)` -> Promise; called by the game about once a minute while playing, on leaving, and after big moments; it writes both places and never overlaps itself (if one is running, only the latest waits).
- In the account: `db`, private to the viewer under `data/users/<user id>/`. The text is cut into pieces of at most 200 KB (count bytes), written to one of two alternating sets, and only then does a small head document switch over to the new set, so a half-finished save can never be read. No secrets, no names of the viewer.
- On the computer: localStorage, the same text. It may be missing or full: carry on without it.
- `find` compares both and takes the newer. If the account cannot be reached within 10 seconds, or answers only from its cache, say so in state.cloud, use the computer's copy, and never overwrite the account copy until it has really been read once.
- Two windows: the head document holds which window is playing. `G.claude.claim()` marks this window as the player; if another window claims later, this one emits 'elsewhere' and stops saving. `G.claude.release()` on leaving.
- `G.claude.forget()` removes the saved world from both places (used only after the person confirms a new world).

## The desktop app

- `install()` and `openApp()` straight from a click. In the app's own window, once at load: set the icon (a 32 x 32 pixel picture drawn in code and scaled to 256: a round fruit tree with two small people under it, on plum), and window options width 1280, height 800, minWidth 420, minHeight 520, backgroundColor '#2c1b33', always the same, errors caught.
- No permissions are needed, so there is no manifest tag.

## Files

`saveFile(name, text)`: through `downloads` on claude.ai (a .json file), through a normal download link when opened from disk. The panels call it for "Save a copy".

## Tests

`tests/claude-accept.js` (Node) for the checks and pictures, and `tests/claude-page.js` (Playwright) with a stand-in `window.claude` that imitates `use('sample' | 'db' | 'user' | 'desktop' | 'downloads')` closely, including: nothing available, consent declined, rate limited, broken JSON, slow and failing db, cached-only answers, a save of 700 KB, two windows. Run them and make them pass.
