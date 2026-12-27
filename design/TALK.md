# What people say to each other

Garden of Two starts with one man and one woman who have nothing, not even much language, and climbs over generations to roughly today. When two people meet and talk, the player
reads their words in little speech bubbles. The words grow with the ages. What they say comes from what is really going on: their ideas, what wears on them, news, love, the weather.

## Six ways of speaking (levels)

0  The first days. One to three words at a time, pointing, sounds. "Rock. Sharp." "Hungry?" "Mm. Fruit. There."
1  The Stone Age. Short broken sentences, no articles, "me" and "you", warm and funny, never stupid. "Arms tired. Always carry." "You see deer? Big one. By river."
2  First farmers and potters. Whole, simple sentences, concrete words. "The grain is ripe. Bring everyone tomorrow."
3  Bronze and iron. Fluent, colorful, with sayings of their own. "Bronze remembers the hand that poured it, my mother says."
4  Gears, steam and electricity. A little formal and full of wonder, like people of a hundred years ago. "I daresay the lamps will burn all night now."
5  Today. Easy, contemporary, natural. "Did you charge the phone? Of course you didn't."

Nobody knows words for things that do not exist yet at that level (no "minutes" before clocks, no "paper" before paper, no months or years as numbers before level 2; use moons, winters, sleeps).

## Form

A conversation is a list of 2 to 5 lines. The first is said by the one who started it (A), then B, then A, and so on. Each line is at most 60 characters after the slots are filled in (count a slot as about 10), at most
40 at levels 0 and 1. It must work with any two adults unless the topic says otherwise, whatever their sex. Lines should be specific, human, warm and often funny: real people talking past, teasing and comforting each other, not
exposition. No two conversations alike. No exclamation marks except rarely at level 0 and 1, no emoji, no dashes as punctuation. American spelling. Nothing cruel, crude or romantic beyond kindness and affection.

    G.TALK.idea = [
      /* level 0 */ [ ['{thing}. In head.', 'In head?', 'Hands make. You see.'], [...], ... ],
      /* level 1 */ [ ... ],
      ... up to level 5
    ];

Give at least 5 conversations for every topic at every level.

## Slots

Use only the slots listed for the topic, written exactly like this. They are filled with lower-case words. {thing}: "basket", "bread oven", "cord" (no article). {athing}: "a basket", "an oven", "cord".
{part} and {tool}: "reeds", "rock knife". {place}: where something is found, "by the river", "in the woods", "up in the hills", "in the meadow", "in the garden", "by the lake". Names come capitalised: {me} is A, {you} is B, {name}, {baby}, {dead}, {kid}.
At levels 0 and 1 names are fine but short sentences matter more.

## Topics

First writer, js/46-talk-1.js:
- idea       A has just thought of something and tells B. Slots {thing} {athing}
- help       A needs a part for it and asks B to help; B agrees and will really go. {thing} {part} {place}
- stuck      A cannot work something out at all and says so; B has no answer either but is kind. No slots
- thanks     A thanks B for help or for care when ill. No slots
- news_new   Somebody made something new. {name} {thing} {athing}
- news_birth A child was born. {baby} {name} (a parent)
- news_death Somebody died; remembering them simply. {dead}
- news_arrive A stranger has come to live with them; A or B may be anyone but the stranger. {name}
- dream      A tells of a strange dream. {dream} is a phrase such as "a log that carried him over the river" (fits after "dreamed of"; at level 0 and 1 do not use the slot, let them struggle for words)
- needs      an object, not a list: G.TALK.needs = { carry: [level 0..5], food: [...], warmth, rest, gather, craft, joy, health, learn, store, travel, love }, at least 3 conversations for each want and level. A says what wears on them (tired arms, hunger, cold,
             bad sleep, slow work, no right tool, boredom, illness, unanswered questions, spoiled food, sore feet, missing someone) and B feels the same or answers.

Second writer, js/46-talk-2.js:
- sweet      Two grown people who are fond of each other, shy or long together. Tender and light. {you}
- pair       Husband and wife, or two who have lived together long: everyday talk. {you}
- teach      A, grown, shows a child or a younger person how something is made. {thing} {part} {tool}
- story      A, old, tells of the time before something existed. {thing} {name} (who made the first)
- kids       Child to child. No slots
- kid_adult  A child asks a grown-up something. {you}
- welcome    A speaks with somebody who came from far away. {you}
- spring, summer, autumn, winter     Small talk in that season. No slots
- rain, night                         Small talk in rain; by the fire at night. No slots
- meal       While eating together. {food}
- work       While working on the same building. {thing}
- child_expected  One of the two is expecting a child. No slots

## Check

`node tools/talk-check.js` loads your file, checks form, slots, lengths and counts, and prints a few filled-in samples of each topic and level. Read them aloud in your head: do they sound like people? Rewrite the flat ones.
