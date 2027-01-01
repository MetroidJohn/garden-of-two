# Chatter: what people say to themselves and in passing

The player: "I'd like to see more dialogue bubble options. They seem to rotate often the same generic ones." "Just add more. More variety."

Real conversations (design/TALK.md, about 3,200 of them) are rare: two a day in a whole town. Everything else over people's heads is a picture, and there are only a handful of those: a star, a heart, a cloud.
From now on people mutter while they work, notice things, sigh, hum, call something over to somebody, tease in passing. All of it only for whoever is watching: chatter never changes the world, is not saved, and teaches nobody anything.

## The data
`js/45-chatter.js` defines `G.CHATTER = {}` and `G.chat(id, {early: [...], old: [...], late: [...]})`, which adds lines to a context (several files may add to the same one). A line is a string; in the contexts that begin with `x_` it is a pair [what one says, what the other answers].
- **early**: the first people, levels 0 and 1. One to five words, no articles, "me", pointing, sounds. Funny, never stupid. At most 30 characters. "Tree angry. Me too."
- **old**: farmers, bronze, iron, levels 2 and 3. Whole sentences, concrete, with sayings of their own. At most 46 characters. "This one has been waiting for me for years."
- **late**: gears to today, levels 4 and 5. Easy and natural. At most 46 characters. "I had a plan. The plan had other plans."
Lines about things that only exist later belong to `late` only (clocks, paper, engines, telephones). Children under ten say what stands in `child_...` contexts.

## Slots, filled with lower-case words, names capitalized
{x} somebody else's name. {thing} "bread oven", {athing} "a bread oven". {food} "fish", "bread". {town} another town, {here} this one. {law} "Water for everybody". {job} "baker". {animal} "goat". {faith}, {group}, {country}: their names. A slot may only be used in the contexts that list it.
Count a slot as 10 characters. {x} may be a woman or a man: never "he" or "she" for {x}.

## Contexts
**Hands** (js/46-chatter-hands.js)
chop, tree_down (it has just fallen), carry (something heavy), pick_food {food}, pick_wood, pick_stone, fetch_water, dig, mine, sow, water_field, harvest, plant_tree, build {thing}, build_done {thing}, mend {thing}, wreck, make {thing} {athing}, make_done {thing} {athing}, cook {food}, bake, eat {food}, drink, hunt {animal}, hunt_miss, fish, fish_none, tend {animal}, bees, sew, smith, mill, machine (at an engine or in a factory), office, market, deliver {thing}, drive {thing}, phone, radio, computer, photo, read, teach {x}, learn {x}, wait_tool {thing}, tool_broken {thing}, stuck, idea {thing} {athing}, proud {thing}, scarce {thing} (hardly any left), full_store, rest, x_work (two side by side), x_help (one helps the other), x_food (two who eat).
**World and heart** (js/46-chatter-heart.js)
morning, noon, evening, night, moon, stars, rain, storm, after_rain, snow, fog, wind, heat, cold, spring, summer, fall, winter, river, sea, hills, woods, meadow, path, fireside, feed_fire (putting wood on), light_fire (with the drill, or blowing on an ember), fire_low (hardly any wood left, or only embers), fire_out (cold ash), shade, flowers, birds, see_animal {animal}, stump, old_house, smell_food, after_disaster, hungry, thirsty, tired, just_up, cannot_sleep, sick, well_again, hurt, old_bones, bored, happy, sad, lonely, afraid, guilty, proud_day, jealous {x}, angry {x}, thankful {x}, love {x}, couple {x}, miss {x} (away), mourn {x} (dead), expecting, new_parent {x}, child_play, child_ask, child_proud, child_bored, young (fourteen to nineteen), grandparent {x}, remember (the old days), dream (last night), wish (what they live for), music, dance, swim, idle, think, x_couple, x_friends, x_kids, x_parent (parent and child), x_old_young, x_weather.
**Town and others** (js/46-chatter-town.js)
greet {x}, busy_street, stranger, guest_here (I am a guest), leader_good {x}, leader_bad {x}, i_lead, new_law {law}, old_law {law}, no_laws, vote, my_group {group}, other_group {group}, town_near {town}, friends_town {town}, foe_town {town}, war_near {town}, war_on, war_won, war_lost, peace, guard, thief, gossip {x}, wedding, funeral {x}, feast, price {thing}, coins, deal, my_job {job}, no_job, master {x}, new_here {x}, gone_away {x}, my_country {country}, border {town}, news_thing {athing} {thing}, first_use {thing}, old_thing {thing} (nobody needs it anymore), school, rite {faith}, faith {faith}, doubt, omen, idol, history (what grandparents told), mine_talk, ship, traveler {town}, small_town, big_town, neighbor {x}, dog_goat (an animal that belongs to somebody), x_greet, x_rivals, x_gossip, x_trade, x_strangers, x_news.

## How the lines should be
Real people, caught in the middle of something. Specific, warm, dry, often funny, sometimes quietly sad. Talking to tools, to the weather, to a stone. Half sentences are fine. No two alike, no two that begin alike in the same context, no jokes that need explaining, no proverbs from real life. Nothing about real places, parties, religions or brands. American spelling, no exclamation marks, no em dashes, no emoji, straight quotes escaped or curly ones. Kind, never crude.

## How it works: js/45-chatter.js (logic, runs in Node) and js/78-chatter-view.js (the picture)
- `G.moments(p)` -> [[weight, context, slots], ...]: everything that is true for this person just now, from what they do (act, step, tool), need, feel, see (weather, season, time, land under their feet, animals and buildings close by), whom they are with, what has happened lately to them, their family and their town. It only reads. It never touches `G.rnd`; chance comes from its own numbers.
- `G.mutter(p, seed)` -> {text, context} or null: picks a context by weight, then the line of it that has not been heard for the longest time. The last 500 lines are not said again as long as there are others. `G.passing(p, q, seed)` -> [text, text] for two who are close to each other. In `x_parent`, `x_old_young` and `x_help` the parent, the old one and the helper begin; between a parent and a child only as long as the child is under fifteen.
- A line that names something (mailbox, train, fridge, bread, bell) is only said where that has been invented: the list `SPEAKS` in js/45-chatter.js, words and the inventions of which one has to be known. New lines with new things in them want an entry there.
- The picture: only at normal speed and 3x, only in view and close enough to read, at most two of these bubbles at once (three in a big town on a big screen), a new one every four to eight seconds, each as long as it takes to read. Never over somebody who is in a real conversation. A picture bubble (`p.say` without text) that has no other meaning than a mood is replaced by a fitting line three times out of four. In passing, the answer follows after a second and a half.
- The bubbles keep clear of real conversations first, then of every plate and panel on the page, then of each other and of faces (js/70-view.js, `arrange` and `room`). Nobody begins to talk where there is no room, or right in front of a door.
- Menu: "How much they talk": Little, Normal, A lot. Remembered on this computer, and so are the last 500 lines.
- `node tests/chatter-test.js` asks whether it is true, whether every context can be reached, whether anything is said twice, and whether the world stays the same; `node tests/chatter-page.js save.txt out.png` looks at the page.
- `node tools/chatter-check.js` checks every line: length, slots, forbidden signs, doubles, how many there are per context.
