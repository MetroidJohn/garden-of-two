# Belief

The person who asked for this game said: "I want this to be a simulation of life itself, so religion is on the table too." The people of Garden of Two come up with their own faiths out of
their own lives. No real religion appears, by name, symbol, text or caricature. Belief is treated with respect: it comforts, gathers people, gives days a shape and the dead a place, and some people honestly
doubt. Nobody is ever forced, punished, looked down on or fought with over it. Faiths live side by side.

You own js/47-faith.js, js/46-talk-3.js and tests/faith-*.js. Read design/ENGINE.md (the world state), design/TALK.md (how conversations are written), js/40-mind.js and js/50-sim.js (how people act and what a day does).

## State you keep (plain data)

    G.S.faiths: [{ id, name, about, symbol, tenets: [3 or 4 short lines], rite: { name, when: {season: 0..3 or null, night: true|false, every: days}, how: 'sit' | 'dance' | 'walk' },
                   founder: person id, founderName, born: tick, from: what moved the founder, one sentence, place: build id or null, splitFrom: id or null }]
    p.faith:  null or { id, depth: 0..100, since: tick }
    p.wonder: 0..100      questions that food and fire do not answer
    p.doubt:  0..100
    G.S.rite: null or { faith, name, x, y, from: tick, until: tick }      a gathering that is on now or this evening

## Where it comes from

- `G.wonder(p, cause, n)` adds to somebody's wonder and remembers the strongest cause. Causes: death, dream, stars, harvest, storm, birth, river, winter, tree, healed. The lead calls it from the simulation (a death in the family, a strange dream, a clear night under the stars, a birth...); you listen to the events
  'death', 'birth', 'dream' and to G.S.sky and the seasons yourself, too. Dreams sent by the player are strong: a voice in the night that nobody can explain is just the kind of thing a faith begins with.
- When wonder has grown strong in a grown person (usually after some years, the first faith typically between year 4 and 15, in some worlds later or never), they look for an answer. If a faith in the village already speaks to what moved them, they may take it up. Otherwise they find their own: theme from the cause, name, symbol, tenets
  and rite put together from parts, so that hundreds of different faiths are possible and each reads as if that person had really thought of it. The founder's own story is in it ("Ash heard a voice the night before the first fire").
- Themes and symbols: sy_tree (the old tree), sy_star, sy_moon, sy_sun, sy_river, sy_flame, sy_hand (those who came before), sy_dream, sy_grain, sy_bird. Good names sound like real folk names: "the Listeners", "the Way of the Old Tree", "Keepers of the Ember", "the River's Children", "the Long Morning".
- Children grow up with what their parents believe, one or both, and make up their own mind around 14 to 20. People talk: belief travels along closeness, never by pressure. Depth grows with rites, comfort in grief and good harvests, and fades with time. Curious, studious people doubt more, and more so as knowledge grows, but some of the most learned stay
  deeply faithful; doubters stay friends with everyone. Healthy result over 150 years: most worlds have one to three living faiths, some people in none, some change their mind, faiths that lose their last member are remembered.
- Rarely, when a faith has more than ten members, somebody sees it differently and a gentle new branch begins (splitFrom).

## What it does

- Rites: `G.faithDaily()` (called once a day by the lead) decides whether a gathering is held that evening (every faith has its own rhythm, about every 4 to 16 days, at its place, the memorial, the old tree, the fire or the river). `G.riteFor(p)` returns null or { x, y, how, label } while it is their time to come; the lead's code walks them there and then calls
  `G.atRite(p)` when they have taken part: joy, company, closeness with the others there, less grief, less wearing them down from love, health and wonder, and depth.
- Sacred places: the inventions shrine and temple (js/10-catalog.js, want 'wonder') belong to belief. `G.sacred(id)` tells the lead who should build one: for the first shrine or temple the idea comes to a believer like any other idea. When a shrine or temple is finished ('new' or 'made' events, G.S.builds), give it to the faith that lacks one (b.faith = faith id).
- Comfort: a believer who loses somebody grieves less long; a dying believer is remembered in the faith's words.
- `G.faithOf(p)` returns { name, symbol, depth, words } for the panels, words such as "Believes deeply in the Listeners", "Goes along with the Listeners", "Grew up with the Listeners, and doubts", "Believes in nothing in particular, and sleeps well".
- `G.faithTalk(p, q)` returns null, or { topic: 'faith' | 'doubt' | 'rite', slots: {...}, after: function () {...} } when belief is what these two would talk about now; after() applies what the talk changed. The lead's talk engine calls it.
- Log sentences through G.log('faith', ...) for a founding, a branch, a first shrine or temple, a faith's last member. Emit 'faith' {faith} on a founding.

Write the conversations for the topics faith (a believer tells somebody what they believe; slots {faith} {tenet}), doubt (somebody says they are not so sure; slots {faith}), and rite (on the way to or after a gathering; slots {faith} {rite}) in js/46-talk-3.js, six levels, at least 5 each, in the form of design/TALK.md. At level 0 and 1 people have no words
for faith yet: only looks at the sky, a hand on the old tree, "Who makes sun?"
