# What somebody is good at, and what others give for it

The person who asked for this game: "Some individuals in a long run might develop 'jobs' that they specialise in over time, making them more wanted to create an object for another person. (1 person is great at building houses that they trade their labor/time for another thing, in order to get that house built..)"

So: people become known for something, others want it from them, and they agree on what it is worth: a thing for a thing, a day for a day, later coins. js/49-trades.js (runs in Node), words in js/46-talk-trades.js, pictures (signs, a purse, two hands and a parcel) in js/61-icons-trades.js, a few lines on the cards.

## What is there already

- `p.skill` (gather, craft, build, farm, hunt, fish, cook, care, art, study), `p.trade`: what somebody stands out in, `G.calling(p)`: the word for it, looked at every dawn (js/30-people.js). The law "Everyone learns a trade", the way of deciding `crafts` (js/49-deciding.js).
- Who can make what: `G.canMake(p, item)`, learned and forgotten, person by person (js/38-knowing.js). Children learn from those they are with.
- Stores belong to the whole town (`S.stock`), and work is done for all. That stays so. What is new is what one person does for another beyond that.
- What people live for (js/49-goals.js), whom they cannot stand (js/49-feuds.js), what they think is right (js/49-morals.js), what is running out (js/49-scarce.js, `G.lackOf`), coins (js/13-more-items.js, item `coins`): ask with a guard, some of these are being written right now.

## Data

- `p.job` = {k: id in `G.JOBS`, level: 0 learning | 1 can do it | 2 good | 3 a master, fame: 0..100, since, from: who taught them, done: n, best: {what, for: name, t}}. `G.JOBS` = {id: {name, skill, makes(item): boolean, does: words, place: workshop or null, sign: icon}}: about twenty-four, each only once the world has what it needs:
  builder, mason, potter, weaver, tailor, tanner, cook, baker, farmer, herder, hunter, fisher, forager, healer, teacher, toolmaker, smith, miner, shipwright, trader, singer, sculptor, scribe, engineer. `G.jobOf(p)`, `G.masters(t)`, `G.bestAt(t, item)`. The word in `G.calling` follows the job.
- `p.own` = {item: n}: a few things that are really theirs, at most eight; `p.purse`: coins. `S.deals` = [{id, who, by, what: {k: 'thing' | 'house' | 'mend' | 'teach' | 'heal' | 'song' | 'work', item, n}, for: {k: 'thing' | 'days' | 'coins' | 'favor' | 'gift', item, n, at: what they will do on those days}, town, state: 'asked' | 'agreed' | 'made' | 'paid' | 'no' | 'broken',
  since, until, done: 0..1, paid: 0..1, words}] (those going on, and the last sixty). `G.dealsOf(p)`, `G.dealWords(d)`. Event 'deal' {deal, what}, chronicle kind 'deal'.

## How it goes

- **At the beginning nobody trades anything.** Two people share. It begins when there are eight or ten of them, when one is clearly better at something than the others and somebody else wants it badly: the first deal is a moment for the chronicle ("Kofi wanted a house. Una wanted somebody to weed the beans. Neither had ever thought of that as one sentence.").
- **Jobs grow out of what somebody does a lot, likes, and is asked for.** Practice, a gift for it, a teacher, a goal in life pull toward one; every deal well done adds fame, and fame brings deals. A master is faster, and what they make for somebody is finer: a house in which one sleeps better and which cracks less when the earth moves, shoes that last, a cloak
  that is warmer, a cure that works. Those who are asked for all the time have less time for everything else; others do that for them. That is how a town divides its work, slowly, over a life and over generations.
- **People want things for themselves:** a home of their own or a better one, a cradle before the child comes, a ring before a wedding, shoes, spectacles, a chair, a boat, a likeness of their mother, a song for a feast, somebody who teaches the child to read, a tooth pulled. They go to the one who is best at it, or to a friend, or to the cheaper one, and ask.
- **The price** comes from the work in it, how good the maker is, how many ask, what is scarce, and how much the two like each other. Paid with something they have or make, with days of work ("a week in the field", really worked, by them, seen on the map), with a favor that is owed, later with coins. Two people bargain, in bubbles, with humor. Friends and family often take nothing.
  In towns where everything belongs to everybody (ideal own low, law `common`) they count days and not things, or simply say thank you; where people hold on to what is theirs, prices are higher.
- **Wanted people:** a master is asked for by other towns, goes there for a season (a journey, js/48-voyage.js), builds, teaches and comes home with something nobody here has seen. A town without a smith tries to win one over with a house. Two masters of the same trade in one town are rivals, or partners.
- **Learning it:** somebody young goes to a master for some years (`from`), carries things, watches, and one day does it better, or differently. When a master dies without anybody who has learned from them, that is a loss everybody notices.
- **When it goes wrong:** somebody does not pay, or pays with a goat that is not well; the roof leaks; a master takes too much in a hard winter; two want the same one at the same time. Reasons for js/49-feuds.js, for guilt (js/49-morals.js) and for laws of their own (js/49-ways.js: a fair price, a word is a word, nobody works on the seventh day).
- The stores of the town never suffer from it: what a deal takes from them is what the person would have been given anyway, or what they have earned. Nobody goes hungry because they have nothing to give.

## What one sees

- A small sign at the door of somebody who is known for something (a boot, a loaf, a hammer, a fish), once there are planks. A customer who comes and goes. The one who works off a debt in somebody else's field, with a thought about it.
- On the card of a person, near the top: what they do, how good they are, who taught them, what they are making and for whom, what they get for it, what they owe or are owed. On the card of a town: who does what, whom they are missing. In the chronicle: the first deal, a new master, somebody asked for from far away, the last one who knew how.

## What must hold

- Inventions, food, births over 90 years within 5 percent of before (years flying by); day by day the same picture. The number of deals: in a village of 25 about one or two a month on the calendar, in both ways of living a year. After 60 years most grown people have a job, and about one in ten is a master.
- Old worlds: people get the job that fits what they have been doing.
- Everything can stop in the middle: the maker dies, moves, falls ill, a war begins. No deal stays open for ever, no name of somebody who is gone without words that fit.
- Words: warm, dry, concrete, no exclamation marks, no em dashes; at least four variants for everything that happens often.

## As it was built

- **Files:** js/49-trades.js (everything that happens), js/46-talk-trades.js (ten talk topics `deal_*` and `learn_ask`, and `G.DEALWORDS` with every sentence), js/61-icons-trades.js (24 signs `job_*`, `ui_deal`, `ui_purse`), js/71-trades-view.js (the signs over the doors), js/92-trades-ui.js
  (`UI.jobPart` for a person, `UI.workPage` for a town, notices, pictures for the chronicle), tests/trades-test.js, tests/trades-shots.js.
- **Hooks**, one line each: js/40-mind.js (`G.tradeAct` when somebody chooses, `G.jobPull` when they look for work, `G.jobSpeed` in `speed`, `trade` among the steps, `G.actOf(p, job)`: one piece of work on purpose, warmer clothes in `G.feel`, the bubble for the topics), js/30-people.js (`G.jobTitle` in
  `G.calling`, `G.jobsHold` after `lookAtTrades`), js/45-talk.js (`G.tradeTalk`), js/50-sim.js (`G.tradeThought`), js/49-feuds.js (`G.FALLOUT`, the very same line as for js/49-scarce.js), js/90-ui.js and js/91-society-ui.js (the parts on the cards, a theme for the chronicle). js/49-trades.js also wraps
  `G.lived` (js/49-goals.js), `G.converse` (js/45-talk.js) and `G.spiritOf` (js/49-ideals.js), listens to 'day', 'made', 'death', 'woe' and 'voyage', and puts two laws of their own into `G.WAYS` (`price`: A fair price, `given`: Said is said).
- **More data than above:** `p.trained` {job: hours}, counted so that a year has as many whether eight of its days are lived or all of them (level 1 at 14, 2 at 105, 3 at 165 and only with some fame, and only for about one in eight of a town; fame comes from deals, and a little from doing the work every day, since nobody orders a harvest); `p.job.with` and `until` while somebody learns from `from`; `p.fine` {body | feet | head:
  {id, q, by}}; `b.fine` 1 to 3; `t.toil` {job: hours}, how much of each kind of work there is in a town, from which the young see what is missing; `t.deal0`, `S.trades` {first, master, lost, held, call}. A deal also has `names`, `job` (whose work it is), `heir` (who gets paid when the maker is gone), `end` (why it came to nothing), `q` (how good it became).
- **How a deal is acted out:** every piece is an ordinary act with `deal` (its id) and `part`: ask, make, parts, hand, day, got, pay, late. `G.lived` tells js/49-trades.js when one is over, so nothing is lost when a world is saved in the middle. Days of work are real work from the job board, with somebody else's name on it; what is made uses the parts in the stores,
  and food that somebody brings goes into the stores. That is why the town hardly notices.
- **Who is asked:** the best, minus those who are busy, with a small weight for friends. Homes that the town would have built anyway (js/50-sim.js, `plans`) get a builder and a price.
- **Others may use:** `G.jobOf(p)`, `G.masters(t)`, `G.bestAt(t, item)`, `G.dealsOf(p)`, `G.dealWords(d, p)`, `G.workWords(p)`, `G.workOfTown(t)`, `G.actOf(p, job)`. Coins are used as soon as `coins` is known: whoever has js/50-things.js fills `p.purse` there, and `G.purseGap` tells this file that it also looks after what the dead leave behind.
- **Measured** (this version, against the same game without it): six worlds of 90 years flying by: births +2.2, inventions -3.2, food -2.6 percent. Births differ from world to world by far more than that (49 to 79), so six worlds cannot show that they stay within 5 percent; food is a small but real loss, and the share of people who are
  hungry goes from 4.5 to 5.3 percent. 1.3 deals a month in a village of 25, and 1.0 when every day is lived (half a year, 18 deals). Around year 60, in three worlds (one of them stopped in year 57), 100 of 114 grown people have a job and 12 are masters; in year 90, in six, 88 and 9 percent. It took several rounds to get there: only these numbers belong to this version. Being asked for by another town happened 18 times in these 540 years; being won over with a house, not once.
