# Diplomacy

The player: "Eventually diplomacy to be implemented, governments, all that stuff." "I do want politics between them to happen. As a people, group, society, religion, either all in one or in different ways." "I just want to make sure any and all political / diplomatic stuff is properly implemented."

## What there is, and stays
Ties with warmth, twenty-two reasons for a quarrel, four promises (`tie.pacts`: trade, road, help, peace), envoys who walk over, a league (js/49-laws.js); countries and coalitions (js/49-realms.js); wars (js/49-war.js, js/49-warpath.js); who claims which land (js/49-lands.js); digging on somebody else's hill for a price (js/49-scarce.js).

Fifty-seven years of a grown world (eight towns, years 91 to 148, `tools/centuries.js`) showed: laws, governments, groups, alliances, countries that grow and fall apart, all of it moves. (Forty years more, until 189: eight ways of deciding side by side, three countries, seventeen laws a town.) But the mean warmth between towns is 80 of 100 and still rising, there was a single war in a hundred years, a treaty has no terms and no end, nobody represents a town abroad, a war is over without anybody sitting down at a table, a border on the map means nothing to anybody, and in the age of the telephone people do politics as in the age of bronze.

## Data (plain, in G.S), and what others call
- `S.treaties` [{id, name, a, b: side, terms: [{k, by: 'a' | 'b' | null, n, item, ...}], since, until: day of the calendar | null, st: 'talks' | 'holds' | 'over' | 'broken', broke: 'a' | 'b', why, who: [names of those who signed], at: town id, after: war name | null, story: [{t, text}]}]. A side is {k: 'town' | 'realm', id}. At most 60 are kept, the oldest that are over go first.
- `G.TERMS[k]` {name, text, does, needs}: what can be agreed on. `G.treatiesOf(t)`, `G.termFor(k, a, b)` -> the treaty between two towns (or their countries) that holds this term now, or null: this is what everybody asks who wants to know whether something is allowed. `G.offerTreaty(a, b, terms, why)`. `G.breakTreaty(tr, side, why)`. `t.word` 0..100: how well a town has kept its word (begins at 60).
- `S.posts` [{id, p: person id, from: town id, at: town id, since, house: building id | null, trust: 0..100, st: 'there' | 'called home' | 'sent away' | 'held'}], `p.post` = id. `G.ambassador(a, b)`.
- `tie.press` {by: town id, step: 'cold' | 'shut' | 'embargo' | 'word', since, wants: {k, ...}, until}: pressure without weapons.
- `tie.line` {st: 'open' | 'claimed' | 'agreed', since, stones: n, by: treaty id}: the border between two that touch.
- `realm.house` {kind: 'seat' | 'heads' | 'chamber', since, seats: [{town, p, side}], charter: {since, rights: [ids], by} | null, next, votes: [{t, about, yes, no}]}.
- `S.papers` [{town, name, since, last: tick, leans}].
- Events: 'treaty' {treaty, what: 'talks' | 'signed' | 'over' | 'broken' | 'renewed'}, 'post' {post, what}, 'press' {tie, what, by}, 'border' {tie, what}, 'house' {realm, what: 'heads' | 'charter' | 'chamber' | 'vote' | 'election'}, 'paper' {paper, what}.
- `G.diploWords(t)` -> for the page of a town: {treaties, posts, press, borders, house, word}, each with finished sentences.

## 1. Everything is done by somebody, and takes its time
Whoever wants something from another town sends a person who knows how to talk. The way takes as long as it takes: on foot, on a horse (js/29-herds.js), by ship. From the post on letters go, from the telegraph on an answer comes the same day, from the telephone on two heads can talk at once, and it is not always better for it. On the first day of the world nobody knows the word treaty: the first ones are a handshake at a spring, with one term.

## 2. Treaties made of terms
One to five terms, each of which does something one can see, costs somebody something, and can be kept or broken:
- **truce** (nobody attacks for n years), **border** (this is the line, there are the stones), **land** (a strip goes to the other side), **pass** (traders or bands may cross), **pay** (so much grain, copper, coins a year, really carried over by somebody), **price** (a fixed measure for a fixed thing), **only** (this ore goes to us and to nobody else), **dig** (js/49-scarce.js), **market** (a stall of theirs on our square), **teach** (somebody goes there for a year and learns something: js/38-knowing.js), **guests** (a house for an ambassador), **stand by** (help in a war, js/49-realms.js), **keep out** (no side in a war between others), **lay down** (at most n weapons in the stores), **captives** (go home), **give back** (an idol, js/47-idols.js), **wedding** (two families, two towns), **same** (one measure, from coins on one coin), **court** (the next quarrel goes before a third town), **aid** (after a flood, a fire, a quake).
- Who offers what depends on who decides there, their ideals and morals, what the town lacks, how strong it is, how well the other has kept its word. There is haggling: one or two rounds, terms are added, dropped, made smaller. Some talks fail over a comma.
- It is kept or not: a hungry town does not pay, a proud one crosses anyway, a new leader feels bound by nothing. Whoever breaks it loses `word`, and everybody hears of it. A town whose word is worth nothing gets short treaties, or none.
- It ends: after its years it is renewed, changed, or runs out, and one hears about that as well.

## 3. Somebody who stays
From writing on (before that as a guest in somebody's house) two towns may leave a person with each other: an ambassador, for four to ten years. They live there, make friends, cook something odd, send word home, take the heat out of quarrels, and see it coming when weapons are counted. They can be too fond of the place, or be caught listening at a door and sent away, which is a quarrel of its own. When war comes they are sent home, or held.

## 4. A border means something
Where the lands of two countries (or lone towns) meet, it is open at first: people cut wood on both sides. When something is worth it there (a hill with ore, water, good soil, woods in a land that has few), somebody says whose it is. Then the line is claimed by both: a quarrel (row `border`) that can end with stones, with a sale, with a vote of those who live close by, with a third town that decides, or with a war. Border stones stand in the land and can be found moved one morning.

## 5. Between a quarrel and a war
Cold words, a closed gate, nothing sold anymore (whoever depends on it feels it: js/49-scarce.js, js/43-gear.js), a last word with a day on it: "until the first snow". The other gives in, offers something else, looks for friends, or lets the day pass. Then there is war more often than now, but one has seen it coming. Not every last word is meant.

After a war somebody has to talk: at a table in a third town, or in the house of the one who won. What is asked for depends on how it ended and on who asks: hard terms (pay, land, weapons) leave something that comes back a generation later as a cause (js/49-persuade.js, "they took the hill from us"), mild ones do not. No war ends without a treaty anymore, unless everybody was simply too tired, and then people say so.

## 6. How a country decides
At first the seat decides for all, and is loved for it to a varying degree. When a country has three towns and writing, and the mood is low or the seat asks for much, the others may ask for a word in it: the **heads** meet once a year. From printing on, or after a revolt, a **charter**: what the seat may never do (rights: speech, faith, to leave, a fair hearing, land of one's own, no work without pay). Then a **chamber**: every town sends one or two, chosen as that town chooses (js/49-deciding.js); the groups (js/49-ideals.js) sit together across towns, and one can see who has how many seats. They vote on laws for all, on treaties, on war and peace, on who may join, on where the seat is. A strong hand can close the house. It can be opened again.

## 7. The later ages
- **Newspapers** (printing press, paper): a town's paper writes about what has happened, leaning to one side; it moves ideals and trust a little; the strong forbid it, and it goes on in a cellar.
- **Telegraph, telephone**: quick answers, quick misunderstandings, a line between two seats that prevents a war once.
- **The league** (js/49-laws.js) grows from an idea into a house where all countries meet: a court for quarrels, help after disasters, nothing sold to whoever began a war, a treaty about the worst weapons (from cannon and explosives on), rights that hold for everybody.
- **People on the move**: refugees from wars and hunger ask to stay; some towns open, some shut, and there is a law about it. From about 1900 a paper with a picture at the gate.

## 8. Warmth is not only going up
Now it climbs to 100 and stays. From now on it goes back slowly, over about ten years, to what fits these two: how alike they are in ideals, faith and way of deciding, what they trade, whether they share a border, who has broken what. Few are at 90, many between 40 and 70, some below 30.

## 9. Whispers (js/44-hints.js)
"Make peace with Goldmead", "Offer Reedwater a treaty", "Ask Goldmead for copper", "Send somebody to live in Highgrass", "Pay them", "Do not pay them", "Close the gate to Windhollow", "Give the hill back", "Let every town have a say", "Write down our rights", "Open the borders", "Let the strangers in": understood, and carried out by somebody who has a say, or who has to convince the one who does (js/49-persuade.js), or a reason why not.

## 10. What one sees
- The page of a town, part "Others", and the tab "Factions" (js/91-society-ui.js): the flags of all others with a line to each in the color of how things stand; a click opens what lies between the two: treaties with their terms in plain words, until when, who has kept what; ambassadors with their picture; pressure; the border; the story of the two.
- A treaty can be opened like a sheet of paper: its name, its terms, two seals, the names below.
- A country: how it decides, its charter, its chamber as a half circle of seats in the colors of the groups, the last votes.
- On the map and in the land: border stones, a dashed line where it is claimed by both, a solid one where it is agreed; the house of an ambassador with the other town's flag; people at a table when there are talks; someone carrying the grain that is owed.
- Everything important stands in the chronicle in one warm, dry sentence, never the same twice in a row.

## What must hold
- Measured with `tools/centuries.js` on three worlds of 120 years each against the state before (years flying by): births, food and inventions within 6 %; two to six wars in a hundred years with six to eight towns; mean warmth 50 to 65; treaties of at least eight different combinations of terms; about one in six broken; nothing on its list "what was wrong". Add to that list: treaties between those who are gone, ambassadors nowhere, houses without seats, debts nobody can pay, pressure without an end.
- Worlds from before load: old promises become treaties without an end; nobody is suddenly at war.
- Two towns are enough for all of 2 to 5. A world with one town has none of it.
- At most 0.1 ms a tick more in a world with eight towns. Saving in the middle of talks comes back the same.
- `S.noWar` holds: then all of it stays at words and pressure.
