# Living together: ideals, groups, quarrels, idols, knowledge, countries

The player's wish, in their own words: "As time, they will grow in numbers and form societys which will make rules and laws that will change the dynamic of how they all function over time." "There will be no laws when time
starts. It's something they will forge and create on their own." "I do want politics between them to happen. As a people, group, society, religion, either all in one or in different ways. Ideals." "They can form idols as their
own figure of worship." "Wars can be between towns or cities, like it can be between groups, or between individual people. Or religion. Or ideals. Or politics." "Not all groups/societys/religion will all share the same tech.
Eventually, as people move apart and form other allegances, they will forge their own supply of items. Not just towns. People. Cities. Countries. Coalitions. Everything."

This file is the contract between the parts. Shapes and names below are fixed; everything else is up to whoever writes the part. Every call into another part is guarded: `if (G.x) ...`, so that each part works alone.

## Rules for every part

- Plain classic scripts on the global `G`, no libraries, no build step. Logic files (00 to 50) run in the page and in Node; they never touch the DOM. World state is plain data in `G.S` and is saved as JSON (`G.pack`,
  js/50-sim.js rounds to 3 decimals). New arrays on `G.S` are listed in `G.unpack` so that old saves get empty ones: sides, meets, feuds, grudges, frays, idols are there already; add yours. Old worlds must load and go on.
- Chance only through `G.rnd`, `G.chance`, `G.pick`, `G.int`, `G.range`; anything "per year" through the calendar helpers in js/00-core.js: `G.since(tick)` (years), `G.inYears(n)`/`G.cal()`, `G.rare(p)` (a chance per eighth of a
  year, weighed for the speed of time), `G.often(p)`, `G.share()`. What people live through in a day is counted in ticks; 480 ticks are a day (`G.C.DAY`), `G.C.DUSK`, `G.C.NIGHT`. Everything must make sense both when a year has 365
  lived days (`S.flow = 1`) and when it has eight (`S.flow = G.C.LEAP`).
- `G.enterTown(t)` makes a town the current one (S.stock, S.nodes, S.projects, ...). `inTown(t, fn)` patterns enter, run and go back. Per-tick work must stay tiny; per-day work may loop over all people a few times (up to 190
  people, 8 towns).
- Before you name something `G.foo`, grep for it. A name that existed already has broken the game once.
- Words: warm, dry, concrete, short; American spelling; no exclamation marks, no dashes as punctuation (no em dash), no real-world parties, countries, religions or living people, nothing cruel or gory. Every side in a conflict has a
  point. Texts for the chronicle go through `G.log(kind, text, {who: [ids], what, big})`, quiet ones about one person through `G.note(p, 'feeling', icon, text, then, what)` or `G.noteFeeling(p, key, icon, text)`. Names of towns inside a
  sentence get a small "the". At least two or three variants for everything that happens more than once. No "undefined", no "{slot}" may ever show.
- Code style: like the file next to it (2 spaces, compact lines, comments that say why, in plain English).
- People under 16 take no part in fights, votes or groups. The menu switch "Wars" (`S.noWar`) also holds for everything in here where somebody could get hurt: with it on, all quarrels stay words.

## What exists (stage 1, done)

- js/49-ideals.js: `p.ideal` {own, open, new, peace, free, earth, sky} from -100 to 100, two ends each (`G.IDEALS[key][0 | 1]` = {word, text}, 0 is the positive end); `G.idealsOf(p)`, `G.sway(p, key, n)`, `G.like(ideals, spirit)`,
  `G.idealsRanked(p)`, `G.spiritRanked(town)`. Groups: `S.sides` [{id, key, dir: 1 | -1, name, symbol: 'sd_own1' ..., founder, founderName, born, town, won, lost, ended}], `p.side`; `G.sideOf(p)`, `G.sidesIn(t)`, `G.membersOf(side, t)`,
  `G.headOfSide(side, t)`, `G.opposedSides(id, id)`, `G.sideWants(side, t)` -> {words}; `G.politicsOf(p)` -> {ideals, side, content: 0..100, words}. Meetings: `S.meets` [{id, town, kind: 'speech' | 'circle' | 'sit' | 'count', x, y, from,
  until, by, side, who}], `G.callMeeting(t, {...})`. Events: `G.emit('side', {side, town, what: 'new' | 'spread' | 'end'})`.
- js/49-deciding.js: `t.rule` {kind, since, head, seats, laws, trust: 0..100, ...}; nine kinds in `G.RULE` (elders, circle, leader, house, keepers, crafts, council, votes, strong), each {name, does, gives, room, ideal, pace}; `G.approves(p, t)`
  0..100; `G.politics.begin(t, kind, how, {by, old, n})`; pictures 'rule_' + kind. Event 'rule' {town, how}.
- js/49-laws.js, js/49-ways.js: laws, `G.law(id, t)`, `G.custom(pattern, t)`, `G.lawOf(l)` -> {name, text, does, way}; ties between towns `S.ties`, `G.tie(a, b)`, rows (quarrels) and `G.politics.quarrel(tie, id, names, deep)`. Event 'law' {town, law, by, own, gone}.
- js/35-brain.js: a second small network for living with others: `G.standsBehind(p, o)`, `G.wouldFight(p, o)`, `G.wouldMakeUp(p, o)` (0..1), o = {it: ideals of the thing or the other person -1..1, want, irk, by: person, keep, heat: 0..100,
  kin}; `G.lookBack(p, o, 'law' | 'fight' | 'amend', words, {who, won})` remembers a moment so that they learn from how it turned out; `G.learnedOf(p)`.
- js/49-war.js: wars between towns; a war band is a trip with `fight` = {since, until, a: [ids], d: [ids], hp, arms, dead, walls, tower, guns, over, won}; `G.warAct`, `G.clash`, `G.fightTick`, `G.fightIn(t)`.
- js/49-warpath.js: what one sees of a war while days are lived one by one: weapons taken out of the stores one at a time, in over the edge in a row (`trip.tail`), who sees them first (`fight.step`, `seen`, `told`), and all of it back again
  (`trip.inn`). Who belongs to a town: `G.peopleOf(t)` (also those who are away), `G.ownFolk()` (those who are there); `G.folk()` is everybody who is there, guests too, but nobody who has come to fight (`G.isFoe(p)`).
- js/49-meeting.js: a band that is met on the way: who has seen it and brings the news (`trip.heard`), what a town makes of it (`G.politics` decides, `town.tactic` is what somebody has dreamed), those who go out (`trip.word`
  {k: 'meet' | 'parley' | 'scout' | 'warn'}, `trip.spot`), and `S.battles`: both sides, the place, words, blows, how it ended and what it is called. Event 'field' {what: 'seen' | 'scout' | 'news' | 'wall' | 'talk' | 'out' | 'left' |
  'wait' | 'met' | 'words' | 'night' | 'blows' | 'round' | 'over' | 'home' | 'told'}. `G.battleOf(id)`, `G.battlesNow()`, `G.battleLine(b)`, `G.battlePlace(b)`. Words in js/46-talk-meeting.js, pictures in js/77-meeting-view.js, the card in
  js/92-meeting-ui.js. Like everything about wars it stops where `S.noWar` is set.
- js/47-faith.js: `S.faiths` [{id, key, name, about, symbol, tenets, rite, founder, founderName, born, town, place, ended}], `p.faith` {id, depth}, `G.faithIn(t, share)`; themes tree, star, moon, sun, river, flame, hand, dream, grain, bird
  (`f.symbol` is 'sy_' + theme).
- Pictures being drawn: js/61-icons-sides.js (sd_own1 ... sd_sky2, rule_elders ... rule_strong, ui_grudge, ui_fist, ui_idol, ui_ideal, ui_speech; `G.SIDE_INK[symbol]` = [light, base, dark] palette letters), js/65-builds-8.js
  (`G.defBuild('idol')` with `b.look = {theme, stage: 0..3, who: null | 'f' | 'm', gifts: 0..6}`, `b.state` 2 = toppled; `G.idolPic(look)` -> 16 x 16 G.Px). Talk being written: js/46-talk-7.js, topics yes_/no_ + ideal + 1 | 2, side {side},
  mood {name}, grudge {name}, insult, sorry, feud {side}, idol {idol}, promise {name}.

## Quarrels at every size: js/49-feuds.js

- `S.grudges` [{id, a, b: person ids, heat: 0..100, why: 'ideal' | 'love' | 'work' | 'faith' | 'blood' | 'rule' | 'words', n: names for the text, since, next, fights, state}]. `G.grudge(p, q, n, why, more)` adds heat (js/49-ideals.js calls it).
  `G.grudgesOf(p)` -> [{who, heat, words}]. `G.grudgeTalk(p, q)` -> {topic, w, slots, after} | null for js/45-talk.js. Two people avoid each other, bicker, come to blows, are pulled apart, make up, or not.
- `S.feuds` [{id, town, a, b: {k: 'side' | 'faith' | 'house' | 'rule', id, name}, about: 'ideal' | 'faith' | 'blood' | 'rule' | 'idol', name, heat, since, state: 'words' | 'fists' | 'arms', fights: [{tick, won: 'a' | 'b' | null, hurt, dead}],
  lost}], over: `S.feudsOver`. `G.stir(t, sideA, sideB, n)` adds heat between two groups, `G.feudIn(t)` the worst one, `G.feudOf(t, id)` one that this group or faith is part of, `G.revolt(t)`: those who want somebody gone who has the last
  word, against those who stand behind them; if they win, `G.politics.begin(t, kind, 'revolt', {old})`.
- `S.frays` [{id, why: 'fray', kind: 'fists' | 'duel' | 'brawl' | 'street', home, to: town id, st: 'stay', exit: {x, y, w, h}, crew: [], feud, grudge, fight}]: a fight inside a town, fought with the same code as a war (js/49-war.js), `G.trip(id)`
  finds it too. `G.fraysTick()`.
- Who loses may leave: `G.leaveAs(t, people, {k, id, name})`: they found a town of their own (`town.left = {from, k, id, name}`) or move to a town where people think like them.
- Events: 'grudge' {a, b, what: 'begins' | 'blows' | 'over'}, 'feud' {feud, town, what: 'begins' | 'blows' | 'arms' | 'over'}.

## Idols: js/47-idols.js

- `S.idols` [{id, faith, town: where it stands, home: the town that made it, build: building id | null, name, words, made: tick, by, byName, stage, who, look, gifts, state: 'stands' | 'toppled' | 'taken', story: [{t, text}]}]. A building
  {k: 'idol', idol: id, look, w: 1, h: 1, town}. `G.idolOf(faithId, townId)`, `G.idol(id)`, `G.idolTalk(p, q)`, `G.idolAct(p)` for js/40-mind.js (making one, bringing a gift, standing in front of it), `G.takeIdol(from, to)` when a war
  band carries one off -> its name | null, `G.giveBackIdol(from, to)`, `G.toppleIdol(id, by)`. Event 'idol' {idol, what: 'made' | 'greater' | 'toppled' | 'taken' | 'back' | 'raised'}.

## Knowledge of their own: js/38-knowing.js

- `t.known` {item id: {tick, by, byName, n, how: 'made' | 'brought' | 'learned' | 'taken', from: town id, who: [person ids] while only few can do it}}. `S.known` points to that of the current town (js/40-mind.js `G.enterTown`), so
  everything that asks `S.known` asks the town it is about. `S.firsts` {item id: {tick, by, byName, n, town}}: the first time anywhere. Old worlds: every town knows what was known to all.
- `G.knows(t, id)`, `G.firstOf(id)`, `G.whoKnows(id)` -> [towns], `G.learnFrom(t, from, id, how, by)`, `G.skillsOf(p)` -> ids only this person and few others can make, `G.eraOf(t)`, `G.onlyHere(t)` -> ids no other town knows.
  Events: 'new' as before (with `again: true` if it had been invented elsewhere), 'learn' {town, from, id, how}, 'lost' {town, id, who}.

## Countries and coalitions: js/49-realms.js

- `S.realms` [{id, name, seat: town id, towns: [ids], since, how: 'grown' | 'treaty' | 'won', color: index, ended}], `t.realm`. `S.blocs` [{id, name, towns: [ids], since, against: town id | null, ended}]. `G.realmOf(t)`, `G.blocsOf(t)`,
  `G.allies(t)` -> towns that would stand by it, `G.placeRank(t)` -> 'camp' | 'village' | 'town' | 'city', `G.flagOf(t)` -> {inks: [palette letters], cut: index, sign: icon id} (a country's flag, or the town's own).
  Events: 'realm' {realm, what: 'born' | 'joined' | 'left' | 'ended', town}, 'bloc' {bloc, what}.

## Right and wrong: js/49-morals.js

The player: "People over time will have a sense of morality too, an inner sense of what is right or wrong. Some people might be altruistic over time, others holistic, others being a worship of the occult or others of the divine.
(This is possibly tied to religion.)"

- `p.moral` {care, whole, divine, hidden, duty, fair, own}: 0..100 each, growing from about five years of age. `p.outlook`: the id that leads, once it is clear (from about 16), or null; it can change in a life. `G.OUTLOOK[id]` = {word, text, icon:
  'mo_' + id}: care "Others first" (altruistic), whole "Everything belongs together" (holistic), divine "Something good watches over us", hidden "There are powers nobody talks about" (signs, omens, charms, night: folk magic, never
  frightening), duty "A word is a word", fair "To each their share", own "Everybody looks after themselves". None of them is the right one; each has its beauty and its blind spot.
- `p.guilt` 0..100: a bad conscience. `p.deeds` [{t, k, to: person id | null, good: -1..1 as felt by the one who did it, known}], the last six. `G.deed(p, kind, to, more)`: somebody has done something; their conscience answers, others may
  hear of it. `G.rightFor(p, kind)` -1..1: how right something feels to this person. `G.moralsOf(p)` -> {outlook, word, text, icon, second, guilt, words, deeds: [text]} for the card of a person.
- `S.cases` [{id, town, who, to, k, t, state: 'whispered' | 'known' | 'judged', verdict: 'forgiven' | 'amends' | 'work' | 'shunned' | 'sent away' | null, by}]: wrongs that somebody else knows about, judged by whoever decides in that town.
- A faith leans one way, by its theme (`f.leans`: 'divine' | 'hidden' | 'whole' | 'care'). Those that lean toward the hidden meet later at night and do not tell everybody; people whisper about them.
- Talk topics: right_care, right_whole, right_divine, right_hidden, right_duty, right_fair, right_own (no slots), guilt (somebody confesses to a friend), omen (somebody reads a sign), whisper {name} (about somebody who goes out at night).
  Event 'moral' {p, what: 'outlook' | 'case' | 'verdict'}.

## Great works, inspired by a dream: js/49-works.js

The player: "Let me be able to suggest building stuff with the dreams too. Like if I tell them "build a wall around the town" then he will be inspired to maybe one day do so. (Not instantly do it. But over time do it.)"

- `S.works` [{id, k: kind, town, name, by, byName, text: the player's words, since, state: 'wish' | 'talked about' | 'agreed' | 'building' | 'done' | 'given up', want: 0..100 how much they still want it, friends: [person ids], refused: n,
  parts: [{k, x, y, w, h, done: 0..1, build: building id | null}], began, finished, note}]. `G.wishFromDream(p, text)` -> a work | null, called where a dream is understood (js/50-sim.js, js/80-claude.js). `G.worksOf(t)`, `G.workOf(p)`,
  `G.worksDaily()`. Event 'work' {work, what: 'wish' | 'agreed' | 'refused' | 'begun' | 'part' | 'done' | 'given up'}, chronicle kind 'work'.

## Causes: js/49-persuade.js

The player: "So i can also influance a person by sending a message to their dream to attack a nation or have him overtime convince people to aid attack."

- `S.causes` [{id, k: 'war' | 'peace' | 'friend' | 'join' | 'free' | 'lead' | 'topple' | 'law' | 'unlaw', by, byName, town, to, toName, text, since, zeal: 0..100, with: [person ids], tried, asked, over, how: 'won' | 'lost' | 'let go' | 'gone'}].
  `G.readCause(text, p)` understands a note, `G.takeToHeart(p, cause, text)` is the morning after, `G.causeOf(p)`, `G.causesIn(t)`, `G.causeWords(p)` for the card, `G.causeTalk(p, q)`, `G.causeGoal(c)`; it comes before the town through `G.callWar`
  (js/49-war.js), `G.politics.put`, or, if they exist, `G.askUnion(t, other, cause)` and `G.askLeave(t, cause)` (js/49-realms.js; true if something comes of it). `G.sameSide(a, b)`: do these two towns belong to one country or coalition?
  Event 'cause' {cause, what}, chronicle kind 'cause', talk topic cause {goal}.

## What somebody lives for: js/49-goals.js

The player: "So each person has a goal for their life. In which they will also try to strive towards. Goals can change as they age if they find a new interest or some outside influence changes their goal."

- `p.goal` {k: kind, to: id | null, words: 'to see the sea', since, from: 'nature' | 'home' | 'friend' | 'event' | 'dream' | 'age', n: progress 0..1, done: tick | undefined} | null (from about 12 years of age), `p.goals` [{words, since, until, how: 'reached' |
  'changed' | 'too late'}], kept in the record of the dead as well. `G.goalOf(p)` -> {words, icon, n, how: 'what they do for it', since} for the card, `G.goalPull(p, act | job)` -> a number added when somebody chooses what to do next,
  `G.goalFromDream(p, text)`, `G.goalTalk(p, q)` (topic life {goal}). Event 'goal' {p, what: 'new' | 'reached' | 'changed'}.

## The sky as they see it: js/39-sky.js (what happens), js/73-sky-view.js (what is seen)

- `S.sky2` {signs: [{id, name, stars: [indices into the fixed star field], by, byName, town, tick, story}], events: [{k: 'comet' | 'eclipse' | 'redmoon' | 'shower' | 'lights', from, until, name}], next}. The star field is made from the world's
  seed and never changes. `G.skyNow()` -> {comet, eclipse: 0..1, redmoon, shower, moon: 0..1 phase, sunUp}. Events make people wonder (`G.wonder(p, 'stars', n)`), are read as signs by those who lean to the hidden, get names, are remembered.
  Event 'heaven' {k, what: 'begins' | 'ends'}, chronicle kind 'heaven'. A sun eclipse darkens the day (`G.darkness`). `G.view.skyView(true | false)`: the night sky over the town being looked at.

## Climate, weather and the equator: js/21-climate.js

The player: "And weather too. Winter, spring, authum, summer. The planets equator."

- `G.climateOf(t)` -> {zone: 'equator' | 'warm' | 'mild' | 'cool' | 'cold', south: true | false, lat, winter: 0..1 how hard, words}. The season is that of the town one is in: `G.date().season` answers for the current town (js/40-mind.js `G.enterTown`):
  0 to 3 as before; south of the equator shifted by half a year; around the equator there is no winter, only a wet and a dry half of the year (`G.wetNow(t)`). `G.seasonOf(t, tick)`.
- `t.sky` {kind: 'clear' | 'cloud' | 'rain' | 'storm' | 'snow' | 'blizzard' | 'fog' | 'heat' | 'wind', until}; `S.sky` points to that of the current town, as `S.stock` does. `G.warmth(t)`: how warm it is outside, 0..100. Event 'sky' {town, ...}. The line itself is on the
  map and the globe, and crossing it for the first time is something people tell.

## When the earth moves: js/22-disasters.js (what happens), js/74-disaster-view.js (what is seen)

The player: "Their needs to also have Natural Disasters to occure. (Volcano, tremures, twisters, earthquares.)"

- `S.woes` [{id, k: 'tremor' | 'quake' | 'eruption' | 'twister' | 'flood' | 'wave' | 'storm' | 'fire' | 'drought' | 'blizzard' | 'slide', town: id | null, x, y, from, until, force: 1..5, name, hurt, dead: [names], lost: n, peak: id | null}] (the last sixty), `S.woe`: those going
  on now. `S.calm`: switched off in the menu ("Natural disasters"). The planet has faults and `S.peaks` [{id, name, x, y, last, next}] (volcanoes, from the seed). `G.riskOf(t)` -> [{k, n: 0..1, words}] what can happen there. `G.woeIn(t)`.
  Events: 'woe' {woe, what: 'signs' | 'begins' | 'strikes' | 'ends'}, chronicle kind 'woe'. Damage to houses is `b.hurt` (js/49-war.js, repaired by js/40-mind.js).

## What the player sees

- js/70-view.js, js/72-far.js: ribbons of the groups on their members, somebody speaking on a stump, the jar on election day, a cloud of dust around two people hitting each other, idols, the flag of a town (at the meeting place, on the map and
  on the globe). js/90-ui.js, css/style.css: the cards of a person, a town, a group, a quarrel, an idol, a country, a coalition; which town knows what; notices. New kinds in the chronicle: side, grudge, feud, idol, learn, lost, realm, bloc, moral, heaven, work, cause, woe.
