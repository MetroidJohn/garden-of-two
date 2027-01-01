/* Garden of Two — laws, and how towns stand with each other. When a world begins there is no law at all. Somebody has had enough of something, or a group
   wants something, and stands up; then whoever decides in that town decides (js/49-deciding.js), each of them by what they think is right (js/49-ideals.js).
   Laws change how a town lives, and they are not forever. Towns remember how they stand with each other: they trade, fall out over a goat, send people to
   talk, and sign things.

   town.rule.laws: [{id, tick, by, name}], and those of their own (js/49-ways.js)      group.wants: {town id: {do: 'make' | 'drop', id or law, key}}
   S.ties: {'a|b': {a, b, warmth: 0..100, met, trades, pacts: [{id, tick}], row: null | {id, text, heat, deep, since}, closed, next, war}}     S.league: {name, since, towns, head}
   What happens when nobody walks over to talk anymore is in js/49-war.js. */
(function () {
  'use strict';
  var C = G.C, P = G.politics, fill = P.fill, count = P.count, grown = P.grown, adults = P.adults, pop = P.pop, trusted = P.trusted, headOf = P.headOf;
  function known(id) { return !!G.S.known[id]; }
  function person(id) { return G.byId(G.S.people, id); }
  function low(name) { return String(name).replace(/^The /, 'the '); }
  function inTown(t, fn) { var back = G.hereTown(), r; G.enterTown(t); r = fn(); G.enterTown(back); return r; }

  /* ================================================================ laws
     Every law changes how a town lives; does says how, in plain words, and way is how the people there would put it. want: the bother it answers. why: what
     somebody saw. irks: what it costs, and why it may be struck down again one day. not: laws that cannot stand beside it. The effects are where life happens:
     js/20-world.js, js/30-people.js, js/40-mind.js, js/50-sim.js and here, wherever G.law('...') is asked. */
  function young(t) { return G.S.people.filter(function (p) { return p.town === t.id && !p.guest && G.age(p) < 12; }).length; }
  var LAW = {
    share: { name: 'Nobody goes hungry', text: 'Whoever has food puts some in the common pile, and children eat first.', want: 'food', why: '{p} saw a child look into an empty bowl.', does: 'When food is short, grown people wait until the children have eaten.', way: 'feed the children first' },
    trees: { name: 'A tree for a tree', text: 'Whoever fells one plants one.', want: 'gather', needs: ['stone_axe'], why: '{p} walked an hour to find a tree worth cutting, and remembered when they stood right here.', does: 'Where a tree has been felled, somebody puts a young one into the ground.', way: 'plant a tree for every one they take', irks: 'craft' },
    quiet: { name: 'Quiet after dark', text: 'No hammering and no drums once the stars are out.', want: 'rest', needs: ['drum'], why: 'Somebody drummed until morning. {p} did not say a word all day, and then said this.', does: 'Everybody sleeps better. The evenings are a little duller.', way: 'keep their nights quiet', irks: 'joy' },
    water: { name: 'Keep the water clean', text: 'Wash downstream, draw upstream, and nothing goes in the well.', want: 'health', needs: ['well'], why: 'Three people fell ill in one week. {p} followed the water back to where it came from.', does: 'Fewer people fall ill.', way: 'keep their water clean' },
    old: { name: 'The old carry nothing', text: 'Past seventy, hands are for holding other hands.', want: 'carry', why: '{p} watched an old neighbor stop three times on the way up from the river.', does: 'Past seventy, people work little and sit together a lot.', way: 'let the old rest', irks: 'gather' },
    day: { name: 'One day for resting', text: 'Every seventh day the tools stay on the wall.', want: 'joy', why: '{p} noticed that nobody had laughed since the harvest.', does: 'Every seventh day hardly anybody works, and everybody has time.', way: 'rest every seventh day', irks: 'gather' },
    guests: { name: 'Guests eat first', text: 'Whoever comes a long way sits down before anybody asks why they came.', want: 'travel', towns: true, why: '{p} once arrived somewhere tired and hungry, and has never forgotten who opened the door.', does: 'Everybody who visits goes home with something good to say about them.', way: 'let guests eat first' },
    measure: { name: 'One measure for all', text: 'A basket is a basket, in every house and in every town.', want: 'store', needs: ['tally_stick', 'basket'], towns: true, why: 'Two baskets of grain were not the same two baskets. {p} was tired of the shouting.', does: 'Trade makes friends faster where both towns have this law.', way: 'weigh honestly' },
    school: { name: 'Every child learns', text: 'Reading, counting, and one thing with their hands.', want: 'learn', needs: ['school'], why: '{p} learned to read at thirty, and cried over the first page.', does: 'Children learn everything much faster.', way: 'send every child to school', irks: 'gather' },
    spring: { name: 'No hunting in spring', text: 'While there are young ones, the bows stay home.', want: 'food', needs: ['bow'], why: 'The herds were smaller this year. {p} counted them twice.', does: 'Nobody hunts in spring unless they are hungry.', way: 'leave the herds alone in spring', irks: 'food' },
    word: { name: 'Anybody may speak', text: 'At every meeting, even the youngest, even the loudest.', want: 'joy', rule: 2, why: '{p} had something to say and was told to wait. The next time, {p} did not wait.', does: 'People are in better spirits.', way: 'let everybody have their say' },
    books: { name: 'Every book twice', text: 'One to read, and one far away in case of fire.', want: 'learn', needs: ['book'], why: 'A candle fell over among the books. They were lucky. {p} does not want to be lucky again.', does: 'What one of them knows, others read, and new ideas come sooner.', way: 'write everything down twice' },
    healers: { name: 'Healers go to everyone', text: 'Whoever is ill is helped first and asked nothing.', want: 'health', needs: ['herb_remedy'], why: 'Somebody was too proud to ask for help until it was almost too late. {p} found them.', does: 'The sick get well more often.', way: 'ask the sick nothing and help them first' },
    smoke: { name: 'Clean smoke', text: 'Chimneys must be high, and coal is not burned on washing day.', want: 'health', needs: ['steam_engine'], why: 'The laundry was gray again. So was the sky, {p} said.', does: 'Fewer people cough.', way: 'keep their air clean', irks: 'craft' },
    lights: { name: 'Lights out for the stars', text: 'One night in every season all lamps stay dark.', want: 'wonder', needs: ['light_bulb'], why: 'A child asked {p} what stars were.', does: 'On the first clear night of every season the lamps stay dark, and everybody looks up.', way: 'turn off the lamps for the stars' },
    last: { name: 'War comes last', text: 'Nobody marches unless nearly everybody has said yes to it.', want: 'love', war: true, why: '{p} counted the empty chairs at supper.', does: 'It takes nearly everybody to start a war.', way: 'do not go to war lightly', irks: 'safe' },
    promise: { name: 'A written promise holds', text: 'What is written down and signed by both counts, also when it hurts.', want: 'craft', needs: ['writing'], why: '{p} remembered it one way and a friend remembered it another.', does: 'Nobody argues with other towns about old debts, and whoever signed something thinks twice about a war.', way: 'keep their word' },
    trades: { name: 'Everyone learns a trade', text: 'One thing, done well, and somebody older to show how.', want: 'craft', rule: 2, why: '{p} watched five people do five things badly.', does: 'People do what they are best at, and get better at it faster.', way: 'each have a trade', irks: 'joy' },
    own: { name: 'What you make is yours', text: 'Whoever makes a thing may keep it, swap it or give it away.', want: 'craft', not: ['common'], rule: 2, why: '{p} made a good basket, and by evening it was everybody\u2019s bad basket.', does: 'People make things faster and trade more, but do not grow as close.', way: 'work for what is theirs', irks: 'love' },
    common: { name: 'Everything belongs to everybody', text: 'One pile, one key, and the key hangs on a nail outside.', want: 'love', not: ['own'], why: '{p} counted eleven axes and nine locked doors.', does: 'People grow closer, and make things more slowly.', way: 'own everything together', irks: 'craft' },
    tenth: { name: 'One basket in ten', text: 'Of all the food that is brought home, one basket in ten goes to the town.', want: 'store', rule: 2, needs: ['basket'], why: 'The bridge was everybody\u2019s, so nobody mended it. {p} had wet feet.', does: 'The town keeps a reserve for bad days, and builds more for everybody.', way: 'put one basket in ten aside', irks: 'carry' },
    open: { name: 'The door stays open', text: 'Whoever wants to live here may, if they carry something in with them.', want: 'travel', not: ['shut'], why: '{p} remembered standing outside a fence once.', does: 'More strangers come and stay, and other towns like them better.', way: 'keep their door open', irks: 'rest' },
    shut: { name: 'We are enough', text: 'Nobody new moves in until there is a bed, a bowl and a reason.', want: 'rest', not: ['open'], when: function (t) { return pop(t) >= 18; }, why: '{p} came home, and somebody was asleep in the good chair.', does: 'No strangers settle here, and other towns find them cool.', way: 'keep to themselves', irks: 'love' },
    secret: { name: 'What we know stays here', text: 'Whoever asks how it is made gets a chair, something to drink and no answer.', want: 'craft', towns: true, when: function (t) { return !!G.onlyHere && G.onlyHere(t).length > 2; }, why: '{p} saw a thing of theirs for sale in another town. It was a bad copy, and it cost less.', does: 'Other towns learn almost nothing from this one, and give more for what only it can make.', way: 'tell nobody how their things are made', irks: 'love' },
    watch: { name: 'Somebody stays awake', text: 'Every night one of them walks around with a light, and in the morning sleeps late.', want: 'rest', needs: ['torch'], when: function (t) { return pop(t) >= 10; }, why: '{p} heard something outside in the night. It was the wind, but still.', does: 'One person walks around the town all night. Nobody can surprise them.', way: 'never leave the night unwatched', irks: 'rest' },
    market: { name: 'Market day', text: 'Every eighth day everybody brings what they have too much of.', want: 'store', needs: ['basket'], when: function (t) { return pop(t) >= 12; }, why: '{p} had too many onions, and two doors away somebody had none.', does: 'Every eighth day the whole town meets at the stores in the morning.', way: 'meet at the market' },
    many: { name: 'Every child is everybody\u2019s', text: 'Whoever is nearest picks them up.', want: 'love', not: ['few'], why: '{p} fell asleep standing up, with a child on each arm.', does: 'Everybody looks after the little ones, and families grow larger.', way: 'raise their children together', irks: 'food' },
    few: { name: 'Small families', text: 'Two children, and time for both of them.', want: 'food', not: ['many'], rule: 3, when: function (t) { return pop(t) >= 24 && young(t) > 5; }, why: '{p} counted the beds, and then the people, and then the beds again.', does: 'Fewer children are born.', way: 'have small families', irks: 'love' },
    belief: { not: ['holy'], name: 'Nobody is asked what they believe', text: 'Look up, look down, or look at your feet. It is all the same to the town.', want: 'wonder', when: function () { return (G.S.faiths || []).length > 1; }, why: '{p} was asked twice in one day, and gave two answers.', does: 'Nobody here quarrels about beliefs, at home or with other towns.', way: 'let everybody believe what they like' },
    terms: { name: 'Nobody leads for long', text: 'Eight years are enough. Then somebody else carries it.', want: 'joy', rule: 2, when: function (t) { return !!t.rule.head && t.rule.kind !== 'house' && t.rule.kind !== 'strong' && G.since(t.rule.head === t.rule.was ? t.rule.headSince || t.rule.since : t.rule.since) > 7; }, why: 'Nobody could remember who had decided things before {head}. {p} thought that was a reason.', does: 'Nobody leads for more than eight years in a row.', way: 'change their leaders often' },
    holy: { name: 'The holy evening', text: 'When they gather, everybody comes, whoever they are.', want: 'wonder', not: ['belief'], when: function (t) { return !!G.faithIn(t, 0.5); }, why: '{p} counted the empty places at the gathering, and knew every one of them by name.', does: 'Everybody comes to the gatherings, also those who believe something else.', way: 'all go to the same gatherings', irks: 'joy' },
    arms: { name: 'Everybody learns to hold a spear', text: 'Every ninth morning, until it is not needed anymore.', want: 'safe', needs: ['wooden_spear'], when: function () { return !G.S.noWar && G.S.towns.length > 1; }, why: '{p} asked who would stand in the door if somebody wanted to come through it.', does: 'Every ninth morning they practice with spears, and the town can defend itself better.', way: 'practice with spears', irks: 'joy' }
  };
  G.LAW = LAW;
  /* G.law(id, town): does it hold there? js/49-ways.js, which also knows the laws that nobody else has ever had. */
  function lawName(l) { var n = l.own ? l.text : G.lawOf(l).name; return n.charAt(0).toLowerCase() + n.slice(1).replace(/\.$/, ''); }
  function make(t, l) { t.rule.laws = t.rule.laws.concat([l]); }
  var STEP = { elders: 1, circle: 2, leader: 2, house: 2, keepers: 2, strong: 2, crafts: 3, council: 3, votes: 4 };
  /* Could this become a law in this town now? */
  function open(id, t) {
    var l = LAW[id], S = G.S;
    return !(G.law(id, t) || (l.towns && S.towns.length < 2) || (l.war && !(S.wars || []).some(function (w) { return (w.a === t.id || w.b === t.id) && w.fights; })) || (l.rule && STEP[t.rule.kind] < l.rule) || (l.needs || []).some(function (q) { return !G.knows(t, q); }) || ((t.rule.no || {})[id] || 0) > G.cal() || (l.not || []).some(function (q) { return G.law(q, t); }) || (l.when && !l.when(t)));
  }
  /* A law is put to whoever decides here. dir 1: shall it be one? -1: shall it go? also: a group that has promised to help. {ok, how} */
  function put(t, by, l, dir, want, also, behind) {
    var r = t.rule, h = person(r.head), w = G.spiritOf(l), irk = G.lawOf(l).irks, yes = 0, no = 0, ok, how = '', who, n;
    var it = {}, k, o; for (k in w) it[k] = w[k] * dir; o = { it: it, want: dir > 0 ? want : null, irk: dir > 0 ? irk : null, by: by, keep: dir < 0 };
    function live() { adults(t).forEach(function (v) { if (G.chance(0.28)) G.lookBack(v, o, 'law', lawName(l), dir < 0 ? { gone: 1 } : null); }); }          // a year from now they will know whether it was a good idea
    /* Their own second network answers (js/35-brain.js): what they hold to be right, what they need, who is asking, and what they have learned from laws like it. */
    function says(v) {
      if (v === by) return 2;
      var s = G.standsBehind(v, o) - 0.425 + (dir < 0 && irk ? Math.min(0.2, (v.bother[irk] || 0) / 400) : 0) + G.range(-0.16, 0.16); if (also && v.side === also) s += 0.4; if (behind && behind.indexOf(v.id) >= 0) s += 0.45; return s;
    }
    if (P.ALONE[r.kind] && r.kind !== 'keepers') {
      ok = !h || h === by || says(h) > 0; n = h ? h.name : 'Somebody';
      how = r.kind === 'strong' ? (h === by ? 'Nobody was asked. ' : ok ? n + ' said yes without looking up. ' : n + ' asked whether anybody else had an opinion. Nobody did. ') : h === by ? 'It did not take long to decide. ' : ok ? n + ' thought about it for a day and said yes. ' : n + ' listened, and said: not now. ';
      if (ok) live(); return { ok: ok, how: how };
    }
    who = r.kind === 'votes' || r.kind === 'circle' ? adults(t) : r.seats.map(person).filter(Boolean); if (!who.length) who = trusted(t).slice(0, 3);
    who.forEach(function (v) { if (says(v) > 0) yes++; else no++; });
    ok = r.kind === 'elders' ? no <= who.length / 3 : r.kind === 'circle' ? no <= who.length * 0.24 : yes > no;
    how = r.kind === 'elders' ? (ok ? 'The elders nodded, one after the other. ' : 'The elders looked at each other for a while, and then at the fire. ') : r.kind === 'circle' ? (ok ? 'They sat in the circle until the moon was up, and then nobody had anything left to say against it. ' : G.cap(count(no)) + ' of them could not live with it, so they left it as it was. ')
      : r.kind === 'keepers' ? (ok ? 'They waited for a sign, and a bird flew up. ' : 'They waited for a sign, and nothing happened at all. ') : (r.kind === 'council' ? 'The council counted hands: ' : r.kind === 'crafts' ? 'The trades counted hands: ' : 'They voted: ') + yes + ' for it, ' + no + ' against. ';
    if (ok) live(); return { ok: ok, how: how, yes: yes, no: no };
  }
  function enact(t, l, by, s) {
    var S = G.S, law = l.own ? { id: l.id, tick: S.tick, by: by.id, name: by.name, own: l.own, title: l.title, text: l.text, does: l.does, way: l.way } : { id: l.id, tick: S.tick, by: by.id, name: by.name };
    if (l.own) ['x', 'n', 'w', 'irks'].forEach(function (q) { if (l[q] !== undefined && l[q] !== null) law[q] = l[q]; }); if (s) law.side = s.id;
    make(t, law); return law;
  }
  function strike(t, l) { t.rule.laws = t.rule.laws.filter(function (q) { return q !== l; }); t.rule.no = t.rule.no || {}; if (!l.own) t.rule.no[l.id] = G.inYears(8); }

  /* Somebody has had enough of something and stands up. Now and then it is a thought people everywhere have had. More often it has never been a law anywhere before. */
  function proposal(t) {
    var r = t.rule, folk = adults(t), best = null, top = 44 + r.laws.length * 2.3, id, l, S = G.S, v, words, by, own, from = null, law, h, want;
    if (folk.length < 5) return;
    own = r.laws.length < 16 && G.chance(0.66) ? G.thinkOfLaw(t, folk) : null;
    if (own) { l = own.law; by = own.by; want = own.want; } else {
      for (id in LAW) {
        if (!open(id, t) || G.chance(0.55)) continue;                          // nobody thinks of everything
        h = S.towns.filter(function (o) { return o !== t && G.law(id, o) && G.tie(t, o).warmth > 58 && !G.tie(t, o).closed; })[0] || null;       // friends who have it already
        folk.forEach(function (p) { var s = (p.bother[LAW[id].want] || 0) * 0.6 + p.trait.kind * 14 + p.trait.careful * 10 + G.rnd() * 34 + (h ? 9 : 0) + G.like(G.idealsOf(p), G.spiritOf({ id: id })) * 34; if (s > top) { top = s; best = id; by = p; from = h; } });
      }
      if (!best) return; l = { id: best }; want = LAW[best].want;
    }
    words = own ? l.why + ' ' : from && G.chance(0.6) ? by.name + ' has seen in ' + low(from.name) + ' how well it works. ' : fill(LAW[best].why, { p: by.name, head: (person(r.head) || {}).name || 'them' }) + ' ';
    v = put(t, by, l, 1, want); words += v.how;
    if (v.ok) { law = enact(t, l, by); words += 'It is a law in ' + low(t.name) + ' now: ' + lawName(law) + '.'; folk.forEach(function (p) { p.bother[want] = (p.bother[want] || 0) * 0.7; }); } else { if (v.yes !== undefined && r.kind !== 'circle') words += 'It has to wait.'; r.no = r.no || {}; if (!own) r.no[best] = G.inYears(5); }
    G.log('law', words.trim(), { who: [by.id], big: v.ok && (r.laws.length === 1 || !!own) });
    G.note(by, 'feeling', 'ui_scroll', v.ok ? 'Asked for a law, and got it: ' + lawName(law) + '.' : 'Asked for a law, and was told no.', '', null);
    if (v.ok) G.emit('law', { town: t, law: G.lawOf(law), by: by, own: !!own });
  }
  /* Laws are not forever. When one of them hurts more than it helps, somebody asks whether anybody still needs it. */
  var ENOUGH = {
    joy: ['{p} said that a town without noise is only a lot of houses.', '{p} could not remember when anybody had last laughed out loud.', 'Everybody knew what {p} was going to say, and {p} said it anyway: this is no fun.'],
    food: ['{p} said that an empty stomach cannot read.', '{p} put an empty bowl on the table and let it speak.', '{p} had kept to it for years, and was hungry for years.'],
    gather: ['{p} asked who was supposed to do all the work, then.', '{p} had counted the hands that were working, and it did not take long.'], craft: ['{p} said that nobody can make anything properly like this.', '{p} held up something crooked and said: this is what comes of it.'],
    love: ['{p} said that it keeps people apart.', '{p} asked when they had stopped knocking on each other\u2019s doors.'], carry: ['{p} was tired of carrying things for no good reason.'], rest: ['{p} had not slept properly since then, and said so.', '{p} fell asleep while explaining what was wrong with it. That explained it.'], safe: ['{p} asked what they would do when the others come back.']
  };
  function review(t) {
    var r = t.rule, folk = adults(t), worst = null, top = 34, by, v, i, w;
    if (folk.length < 5) return;
    r.laws.forEach(function (l) { var i = G.lawOf(l).irks, s; if (!i || G.since(l.tick) < 4) return; s = folk.reduce(function (n, p) { return n + (p.bother[i] || 0); }, 0) / folk.length + G.rnd() * 18; if (s > top) { top = s; worst = l; } });
    if (!worst) return; i = G.lawOf(worst).irks; by = folk.slice().sort(function (a, b) { return (b.bother[i] || 0) - (a.bother[i] || 0); })[0]; v = put(t, by, worst, -1, i);
    w = fill(G.pick(ENOUGH[i] || ['{p} asked whether anybody still needed it.']), { p: by.name }) + ' ';
    if (v.ok) {
      strike(t, worst); folk.forEach(function (p) { p.bother[i] = (p.bother[i] || 0) * 0.7; });
      G.log('law', w + v.how + 'It is not a law in ' + low(t.name) + ' anymore: ' + lawName(worst) + '.', { who: [by.id], big: G.since(worst.tick) > 12 }); G.emit('law', { town: t, law: G.lawOf(worst), by: by, gone: true });
    } else if (G.chance(0.5)) G.log('law', w + v.how + 'It stays: ' + lawName(worst) + '.', { who: [by.id] });
  }

  /* ---- what a group wants ---- */
  /* {do, id | law, key, words}: the law they want most, or the one they want to be rid of. Remembered until it has come true or cannot anymore. */
  function want(s, t) {
    var w = (s.wants = s.wants || {})[t.id], v = {}, list = [], id, n, l, p, bad = null, bs = 0.45; if (!t.rule) return null;
    if (w && (w.do === 'drop' ? t.rule.laws.some(function (q) { return q.id === w.id; }) : w.law ? !G.custom(w.law.own, t) : open(w.id, t))) return said(w, t);
    v[s.key] = s.dir * 100; w = null;
    t.rule.laws.forEach(function (q) { n = -G.like(v, G.spiritOf(q)); if (n > bs) { bs = n; bad = q; } });
    for (id in LAW) { n = G.like(v, G.spiritOf({ id: id })); if (n > 0.45 && open(id, t)) list.push([n + G.rnd() * 0.5, id]); } list.sort(function (a, b) { return b[0] - a[0]; });
    if (bad && (!list.length || G.chance(0.45))) w = { do: 'drop', id: bad.id };
    if (!w && t.rule.laws.length < 18 && (!list.length || G.chance(0.4))) { p = G.headOfSide(s, t); l = p && inTown(t, function () { return G.lawFor(t, p, v); }); if (l) w = { do: 'make', law: l }; }
    if (!w && list.length) w = { do: 'make', id: list[0][1] }; if (!w && bad) w = { do: 'drop', id: bad.id };
    if (w) { w.key = G.id(); s.wants[t.id] = w; } else delete s.wants[t.id]; return w && said(w, t);
  }
  function said(w, t) { var l = w.do === 'drop' ? t.rule.laws.filter(function (q) { return q.id === w.id; })[0] : w.law || { id: w.id }; return { do: w.do, id: w.id, law: w.law, key: w.key, l: l, words: (w.do === 'drop' ? 'to be rid of a law: ' : 'a law: ') + lawName(l) }; }
  G.sideWants = want;
  /* A group stands up. It may need friends: you raise your hands for ours, and we raise ours for yours. */
  function asks(t, s, sure) {
    var r = t.rule, by = G.headOfSide(s, t), w = by && want(s, t), v, u, x, l, text, n = low(t.name), o; if (!w) return false;
    if (P.ALONE[r.kind] && r.kind !== 'keepers' && sure) by = person(r.head) || by;
    v = put(t, by, w.l, w.do === 'make' ? 1 : -1, 'craft'); text = G.cap(s.name) + (w.do === 'make' ? G.pick([' had wanted it for a long time. ', ' asked for it. ', ' brought it up again. ']) : G.pick([' had never liked it. ', ' wanted it gone. ', ' asked who still needed it. '])) + (G.chance(0.6) ? G.sideSays(s, by) + ' ' : '');
    if (!v.ok && (r.kind === 'council' || r.kind === 'votes' || r.kind === 'crafts' || r.kind === 'circle') && G.chance(0.5)) {
      u = G.sidesIn(t).filter(function (q) { return q !== s && !G.opposedSides(q.id, s.id) && G.membersOf(q, t).length > 2; })[0]; x = u && want(u, t);
      if (x && x.key !== w.key && !clash(x, w)) {
        v = put(t, by, w.l, w.do === 'make' ? 1 : -1, 'craft', u.id);
        if (v.ok) {
          carry(t, w, by, s); o = G.headOfSide(u, t) || by; carry(t, x, o, u); s.won++; u.won++;
          G.log('law', G.cap(s.name) + ' did not have enough hands, and neither did ' + u.name + '. So ' + by.name + ' and ' + o.name + ' went for a walk. Afterward each helped the other, and in ' + n + ' two things were decided in one evening: ' + deed(w) + ', and ' + deed(x) + '.', { who: [by.id, o.id], big: true }); after(t, s); return true;
        }
      }
    }
    if (v.ok) { carry(t, w, by, s); s.won++; } else { s.lost++; if (!w.law && w.do === 'make') { r.no = r.no || {}; r.no[w.id] = G.inYears(3); } if (G.chance(0.5)) delete s.wants[t.id]; }
    G.log('law', (text + v.how + (v.ok ? (w.do === 'make' ? 'It is a law in ' + n + ' now: ' : 'It is not a law in ' + n + ' anymore: ') + lawName(w.l) + '.' : w.do === 'make' ? 'So there is still no such law in ' + n + ': ' + lawName(w.l) + '.' : 'It stays a law in ' + n + ': ' + lawName(w.l) + '.')).trim(), { who: [by.id], big: v.ok });
    after(t, s, v.ok); return true;
  }
  function deed(w) { return w.do === 'make' ? lawName(w.l) + ' is a law' : lawName(w.l) + ' is not a law anymore'; }
  function clash(a, b) { return (a.id && a.id === b.id) || (a.id && b.id && ((LAW[a.id] || {}).not || []).indexOf(b.id) >= 0); }
  function carry(t, w, by, s) { var l; if (w.do === 'make') { l = enact(t, w.law || { id: w.id }, by, s); G.emit('law', { town: t, law: G.lawOf(l), by: by, own: !!w.law }); } else { strike(t, w.l); G.emit('law', { town: t, law: G.lawOf(w.l), by: by, gone: true }); } delete s.wants[t.id]; }
  function after(t, s, ok) {                                                  // some are glad, and some are not
    adults(t).forEach(function (p) { if (!p.side) return; if (p.side === s.id) p.need.joy = Math.min(100, Math.max(5, p.need.joy + (ok ? 12 : -6))); else if (ok && G.opposedSides(p.side, s.id)) p.need.joy = Math.max(5, p.need.joy - 8); });
    if (ok) G.sidesIn(t).forEach(function (u) { if (G.opposedSides(u.id, s.id)) { u.lost++; if (G.stir) G.stir(t, s, u, 9); } });
  }
  /* One person who has the last word makes laws as they please. */
  function decree(t) {
    var r = t.rule, h = person(r.head), v, bad = null, bs = 0.3, list = [], id, n, l; if (!h || h.at) return false; v = G.idealsOf(h);
    r.laws.forEach(function (q) { n = -G.like(v, G.spiritOf(q)); if (n > bs) { bs = n; bad = q; } });
    if (bad && G.chance(0.5)) { strike(t, bad); G.log('law', G.pick([h.name + ' has crossed out a law in ' + low(t.name) + ': ', 'In ' + low(t.name) + ' ' + h.name + ' said that nobody needs this one anymore: ']) + lawName(bad) + '.', { who: [h.id], big: G.since(bad.tick) > 12 }); G.emit('law', { town: t, law: G.lawOf(bad), by: h, gone: true }); return true; }
    for (id in LAW) { n = G.like(v, G.spiritOf({ id: id })); if (n > 0.24 && open(id, t)) list.push([n + G.rnd() * 0.3, id]); } if (!list.length || r.laws.length > 17) return false;
    list.sort(function (a, b) { return b[0] - a[0]; }); l = enact(t, { id: list[0][1] }, h);
    G.log('law', G.pick([h.name + ' said how it will be in ' + low(t.name) + ' from now on: ', 'In ' + low(t.name) + ' ' + h.name + ' had thought about it alone, and then told the others: ']) + lawName(l) + '.', { who: [h.id], big: r.laws.length === 1 }); G.emit('law', { town: t, law: G.lawOf(l), by: h }); return true;
  }
  /* Opposite ways of living, and how much two towns have in common. */
  var OPPOSITE = [['own', 'common'], ['open', 'shut'], ['many', 'few']];
  OPPOSITE.push(['secret', 'books']);
  function strange(a, b) { return OPPOSITE.map(function (o) { return G.law(o[0], a) && G.law(o[1], b) ? [o[0], o[1]] : G.law(o[1], a) && G.law(o[0], b) ? [o[1], o[0]] : null; }).filter(Boolean)[0] || null; }
  function alike(a, b) { var n = 0; if (!a.rule || !b.rule) return 0; a.rule.laws.forEach(function (l) { if (G.law(l.id, b)) n++; }); return Math.min(0.12, n * 0.018) - (strange(a, b) ? 0.14 : 0) - (G.mindsApart ? G.clamp((G.mindsApart(a, b) - 0.3) * 0.16, -0.03, 0.1) : 0); }

  /* ================================================================ how towns stand with each other */
  function key(a, b) { return a.id < b.id ? a.id + '|' + b.id : b.id + '|' + a.id; }
  G.tie = function (a, b, warmth) {
    var S = G.S, k = key(a, b), t; S.ties = S.ties || {}; t = S.ties[k];
    if (!t) t = S.ties[k] = { a: Math.min(a.id, b.id), b: Math.max(a.id, b.id), warmth: warmth || 55, met: 0, trades: 0, pacts: [], row: null, closed: false, next: S.tick + C.DAY * 6 };
    return t;
  };
  function has(tie, id) { return !!tie && tie.pacts.some(function (p) { return p.id === id; }); }          // two towns that have never heard of each other have no tie, and have promised nothing
  function warm(tie, n) { if (n > 0 && G.warmRoom) n *= G.warmRoom(tie); tie.warmth = Math.round(G.clamp(tie.warmth + n, 0, 100) * 10) / 10; }
  var ROWS = {
    cause: { text: 'Somebody in {a} has been saying it for a long time: {b} has it coming. By now {b} has heard about it.', end: 'In {a} nobody remembers who had begun it. In {b} they do, but they are too polite to say.', deep: 0.5, when: function () { return false; } },
    idol: { text: '{x} belongs to {a} and stands in {b} now. {a} wants it back.', end: '{b} brought {x} back to {a}. Somebody had dusted it on the way.', deep: 0.6, when: function () { return false; } },
    goat: { text: 'A goat from {a} is missing, and the tracks lead to {b}.', end: 'The goat was found asleep behind the bakery. Both towns laughed, {a} a little later.' },
    wood: { text: '{a} and {b} have been cutting trees in the same valley, and there is not enough valley.', end: 'The stream in the valley is the border now. Whoever crosses it brings a cake.' },
    fish: { text: 'There are too many nets in one bay, say the people of {a}. Too many from {a}, say the people of {b}.', end: 'The nets of {a} go out in the morning now, and those of {b} in the evening.', needs: ['net'] },
    grain: { text: '{a} says the grain from {b} was half chaff.', end: '{b} sent the missing grain, and a little more, and an apology baked into the bread.' },
    first: { text: '{a} and {b} both say that {thing} was their idea.', end: 'They agreed that {name} thought of it, and that both towns are proud of {name}.' },
    secret: { text: '{b} knows how to make {thing}, and will not say how. {a} has asked politely. Twice.', end: '{b} explained all of it to {a}, except for one step. {a} found the step by itself, and neither of them has mentioned it.', deep: 0.32, when: function (a, b, n) { var l; if (!G.onlyHere || !G.law('secret', b)) return false; l = G.onlyHere(b).filter(function (k) { return G.INV[k] && !G.INV[k].war; }); if (!l.length) return false; n.id = G.pick(l.slice(0, 6)); n.thing = G.an(n.id); n.to = a.id; return true; } },
    song: { text: 'Somebody from {b} sang a song about {a}. It was funny, but not in {a}.', end: '{a} wrote a song about {b}. It is also funny. They sing both now.', needs: ['drum'] },
    road: { text: 'The road between {a} and {b} washed out, and each says it is the other one\u2019s turn.', end: 'They mended the road from both ends and met in the middle on the same day.' },
    smoke: { text: 'The wind carries the smoke of {b} straight into the washing of {a}.', end: '{b} built its chimney higher, and {a} moved the clothesline.', needs: ['steam_engine'] },
    light: { text: '{a} wants the bright lamps of {b} turned down. Nobody there can see the stars anymore.', end: 'The lamps of {b} wear little hats now. {a} has its stars back.', needs: ['light_bulb'] },
    debt: { text: '{a} says {b} never paid for {thing}. {b} says it was a present.', end: '{b} paid for {thing}, and {a} gave half of it back. As a present.', deep: 0.12, when: function (a, b, n, tie) { var l = tie.trades > 2 ? Object.keys(b.stock).filter(function (k) { var i = G.INV[k]; return i && i.kind !== 'food' && i.kind !== 'part' && !i.w && !i.war; }) : []; if (!l.length) return false; n.thing = G.the(G.pick(l)); return true; } },
    ways: { text: 'In {a} they {x}. In {b} they {y}. Each town has explained to the other why that is wrong.', end: 'They agreed to be strange to each other, and to come and look.', deep: 0.34, when: function (a, b, n) { var q = strange(a, b); if (!q) return false; n.x = LAW[q[0]].way; n.y = LAW[q[1]].way; return true; } },
    rule: { text: 'In {a} {x}. In {b} {y}. Each has begun to tell jokes about the other, and they are not kind ones.', end: 'Both towns still decide things their own way. They have stopped explaining it to each other.', deep: 0.36, when: function (a, b, n) { if (!a.rule || !b.rule || !P.ALONE[a.rule.kind] || P.ALONE[b.rule.kind]) return false; n.x = SAYSO[a.rule.kind]; n.y = SAYSO[b.rule.kind]; return true; } },
    left: { text: 'The people of {b} had to leave {a} once, because of {x}. They have told their children why.', end: 'Somebody from {a} came to {b} and said the word sorry, out loud, in the middle of the street. It was a short word and a long day.', deep: 0.5, when: function (a, b, n) { if (!b.left || b.left.from !== a.id || G.since(b.founded) > 60) return false; n.x = b.left.name; return true; } },
    plight: { text: '{a} has heard how those who follow {x} are treated in {b}.', end: '{b} promised that nobody there will be laughed at for looking up. {a} sent somebody to stay for a while, and count.', deep: 0.45, when: function (a, b, n) { var f = follows(a), g = follows(b), m; if (!f || f === g) return false; m = grown(b).filter(function (p) { return p.faith && p.faith.id === f.id; }).length; if (m < 2 || !(G.law('holy', b) || (G.feudOf && G.feudOf(b, f.id)))) return false; n.x = low(f.name); return true; } },
    call: { text: '{x} has friends in both towns. Those in {b} have sent word to those in {a}: it is not easy for us here.', end: '{b} let {x} say what it had to say, on every corner, for one whole day. After that it was easier for everybody.', deep: 0.4, when: function (a, b, n) { var s = G.sidesIn(a).filter(function (q) { return a.rule && a.rule.side === q.id || G.membersOf(q, a).length > grown(a).length * 0.3; }).filter(function (q) { return G.membersOf(q, b).length > 1 && b.rule && (b.rule.kind === 'strong' || G.membersOf(q, b).reduce(function (x, p) { return x + G.approves(p, b); }, 0) / G.membersOf(q, b).length < 40); })[0]; if (!s) return false; n.x = s.name; return true; } },
    /* These hurt more: they are about something one town needs and the other one has, or believes. */
    seam: { text: 'The miners of {a} and {b} have met under the hill, and both say that the {ore} on that spot is theirs. Nobody had ever put a fence down there.', end: '{a} and {b} have drawn a line on the rock with chalk. Everybody can see it is crooked, and nobody has said so.', deep: 0.36, when: function () { return false; } },          // begins only when they really meet: js/42-under.js
    ore: { text: 'There is no {ore} in the ground of {a}. {b} has a hill full of it, and a fence around the hill.', end: '{b} took down the fence around the hill. Whoever comes from {a} with a pick may stay until the basket is full.', deep: 0.4, when: function (a, b, n) { var o = [['copperrock', 'copper'], ['tinrock', 'tin', 'bronze'], ['ironrock', 'iron'], ['coalrock', 'coal', 'steam_engine']].filter(function (q) { return G.knows(a, q[2] || q[1]) && !a.nodes.some(function (m) { return m.k === q[0]; }) && b.nodes.some(function (m) { return m.k === q[0]; }); }).pop(); if (!o) return false; n.ore = o[1]; return true; } },
    hunger: { text: '{a} went to bed hungry while the stores of {b} were full to the roof. Somebody had seen it through the door.', end: '{b} carried over half of what it had. Nobody in {a} has forgotten either half of that story.', deep: 0.45, when: function (a, b) { return inTown(a, function () { return G.comfort(); }).food < 48 && food(b) > pop(b) * 70 && food(b) > food(a) * 2; } },
    faith: { text: '{a} follows {x} and {b} follows {y}, and somebody said out loud that only one of them can be right.', end: 'They agreed that the sky is big enough for {x} and for {y}.', deep: 0.35, when: function (a, b, n) { var x = follows(a), y = follows(b); if (!x || !y || x === y) return false; n.x = low(x.name); n.y = low(y.name); return true; } }
  };
  ROWS.belong = { text: '{a} says that {b} belongs to it. {b} has looked everywhere and found no sign of that.', end: '{a} has stopped saying that {b} belongs to it. In {b} they have stopped laughing about it.', deep: 0.55, when: function () { return false; } };
  P.rows = ROWS;                                                             // js/49-scarce.js adds what the one has none of and the other has a hill of
  /* How things are decided there, as people elsewhere put it. */
  var SAYSO = { elders: 'the oldest decide', circle: 'they all sit in a circle until it is decided', leader: 'one person has the last word', house: 'one family has the last word', keepers: 'they ask the sky what to do', crafts: 'the trades decide', council: 'a council counts hands', votes: 'everybody has one pebble', strong: 'they do what the strongest one says' };
  function food(t) { var n = 0, k, i; for (k in t.stock) { i = G.item(k); if (i && i.food) n += i.food * t.stock[k]; } return n; }
  /* What most of a town believes, or null. */
  function follows(t) { var n = {}, all = grown(t), best = null; all.forEach(function (p) { if (p.faith && p.faith.id) n[p.faith.id] = (n[p.faith.id] || 0) + 1; }); (G.S.faiths || []).forEach(function (f) { if ((n[f.id] || 0) >= all.length * 0.45 && (!best || n[f.id] > n[best.id])) best = f; }); return best; }
  var PACTS = {
    trade: { name: 'Agreement on trade', text: 'Goods pass without anybody counting twice.', log: '{x} and {y} shook hands for {a} and {b}: goods may pass, and nobody counts twice.' },
    road: { name: 'The open road', text: 'Anybody from either town may come, stay and leave as they like.', log: '{a} and {b} opened the road to each other. No questions at the gate, no gate.' },
    help: { name: 'Help in need', text: 'If one town goes hungry, the other sends what it can.', log: 'If one goes hungry, the other sends food. {x} and {y} signed for {a} and {b}, and did not need many words.' },
    peace: { name: 'A promise to talk first', text: 'Whatever happens, somebody walks over and talks before anybody shouts.', log: 'After all that shouting, {a} and {b} promised each other to talk first next time. {x} and {y} wrote it down.' }
  };
  G.PACTS = PACTS;
  function names(tie) { return { a: low(G.town(tie.a).name), b: low(G.town(tie.b).name) }; }
  function kind(t) { var h = headOf(t); return h ? h.trait.kind * 0.6 + h.trait.careful * 0.4 : 0.5; }

  /* For js/49-war.js. */
  Object.assign(P, { kind: kind, names: names, warm: warm, sign: function (t, id) { sign(t, id); }, want: want, lawName: lawName, enact: enact, put: put, strike: strike, quarrel: function (tie, id, n, deep) { return fallOut(tie, id, n, deep); } });

  /* For js/49-realms.js. */
  Object.assign(P, { settled: function (tie, how) { settled(tie, how); }, strike: strike, open: open, has: has, sameLaws: alike, follows: follows, sayso: SAYSO });

  /* Something comes between two towns. */
  function quarrel(tie) {
    var S = G.S, a = G.town(tie.a), b = G.town(tie.b), list = [], id, n, made, q, sw;
    if ((q = G.scarceRow ? G.scarceRow(tie) : null) && !(G.noRow && G.noRow(tie, q.id))) { fallOut(tie, q.id, q.n); return; }           // something that has run out comes before a goat
    if (G.chance(0.5)) { sw = a; a = b; b = sw; }
    Object.keys(ROWS).forEach(function (k) {                                   // whatever is really the matter comes up sooner than a goat
      var r = ROWS[k], m = { a: low(a.name), b: low(b.name) }; if (k === tie.lastRow || (G.noRow && G.noRow(tie, k)) || (r.needs || []).some(function (q) { return !G.knows(b, q); })) return;
      if (((k === 'debt' || k === 'grain') && (G.law('promise', a) || G.law('promise', b))) || (k === 'faith' && (G.law('belief', a) || G.law('belief', b)))) return;       // there is a law about that
      if (r.when && !r.when(a, b, m, tie)) { m = { a: low(b.name), b: low(a.name) }; if (!r.when(b, a, m, tie)) return; }
      list.push([k, m]); if (r.deep > 0.3) list.push([k, m], [k, m]);
    });
    q = G.pick(list); id = q[0]; n = q[1];
    if (id === 'first') {                                                    // best of all if both really thought of it, and neither knew about the other
      made = Object.keys(a.known || S.known).filter(function (k) { return G.INV[k] && G.knows(b, k) && inventor(k) && !/[^s]s$/.test(G.INV[k].name); }); q = made.filter(function (k) { return a.known && a.known[k].how === 'made' && b.known[k].how === 'made'; });
      q = G.pick(q.length ? q : made); if (!q) return; n.thing = G.the(q); n.name = inventor(q);
    }
    fallOut(tie, id, n);
  }
  function inventor(id) { var f = G.firstOf ? G.firstOf(id) : G.S.known[id]; return f && f.byName; }
  G.fallOut = fallOut;
  function fallOut(tie, id, n, deep) {
    tie.row = { id: id, text: G.cap(fill(ROWS[id].text, n)), heat: 38 + G.rnd() * 18 + (deep || 0) * 20, deep: Math.round(Math.min(1, (deep || ROWS[id].deep || 0) + G.rnd() * 0.72) * 100) / 100, since: G.S.tick, n: n }; tie.lastRow = id; warm(tie, -8 - (deep || 0) * 14);
    G.log('row', tie.row.text, { who: [] }); G.emit('row', { tie: tie });
  }
  function settled(tie, how) {
    var r = tie.row; if (!r) return;
    G.log('peace', (how ? how + ' ' : '') + G.cap(fill((ROWS[r.id] || { end: '{b} let {a} go its own way, and has slept better since.' }).end, r.n)), { who: [], big: tie.closed }); tie.row = null; tie.closed = false; warm(tie, 14); G.emit('peace', { tie: tie, was: r.id });
  }
  function sign(tie, id) {
    var a = G.town(tie.a), b = G.town(tie.b), x = headOf(a), y = headOf(b), n = names(tie);
    if (has(tie, id)) return; if (G.signTreaty) { G.signTreaty(tie, id); return; }          // js/50-diplomacy.js: one of the four old promises is a treaty with one line
    tie.pacts.push({ id: id, tick: G.S.tick }); warm(tie, 8);
    G.log('pact', G.cap(fill(PACTS[id].log, { a: n.a, b: n.b, x: x ? x.name : 'Somebody', y: y ? y.name : 'somebody' })), { who: [x && x.id, y && y.id].filter(Boolean), big: tie.pacts.length === 1 }); G.emit('pact', { tie: tie, pact: PACTS[id] });
  }
  /* Travelers from one town have arrived in another. js/48-voyage.js tells us. */
  G.meetTowns = function (trip, town) {
    var home = G.town(trip.home), tie = G.tie(home, town), w = trip.word, who = person(trip.crew[0]), luck;
    tie.met++; warm(tie, (trip.why === 'trade' ? 1.3 : 1) / Math.pow(G.tripDays ? G.tripDays() : 1, 0.4));          // while years fly by they come more often on a day, and each time counts for less
    if (G.law('guests', town)) warm(tie, 0.6); if (G.law('measure', town) && G.law('measure', home)) warm(tie, 0.4);
    if (trip.why === 'trade') tie.trades++;
    if (trip.why !== 'envoy' || !w) return;
    if (w.k === 'truce') { G.askPeace(trip, town, tie); return; }
    if (w.k === 'between') { G.goBetween(trip, town); return; }
    if (G.realmWord && G.realmWord(trip, town, tie)) return;                     // whether to be one country, or not anymore
    if (G.digWord && G.digWord(trip, town, tie)) return;                          // somebody who would like to dig here, or has come to do it: js/49-scarce.js
    if (G.diploWord && G.diploWord(trip, town, tie)) return;                      // treaties, what is owed, somebody who has come to stay: js/50-diplomacy.js
    if (w.k === 'row' && tie.row) {
      luck = 0.3 + kind(home) * 0.25 + kind(town) * 0.25 + tie.warmth / 400 + (who ? who.trait.kind * 0.15 : 0) + (G.knows(home, 'writing') ? 0.05 : 0);
      luck += (G.hearts(home, 'peace') ? 0.25 : 0) + (G.hearts(town, 'peace') ? 0.25 : 0) - (G.hearts(town, 'war') ? 0.2 : 0);
      if (tie.press) luck *= tie.press.step === 'cold' ? 0.75 : 0.42; luck *= G.S.noWar ? 1 : 0.95 - (tie.row.deep || 0) * 0.85;                   // some things take more than one walk
      if (G.chance(luck)) { settled(tie, who ? who.name + ' walked all the way to ' + low(town.name) + ' to talk.' : ''); if (!has(tie, 'peace') && G.chance(0.5)) sign(tie, 'peace'); } else { tie.row.heat += 9; G.log('row', (who ? who.name : 'Somebody') + ' went to ' + low(town.name) + ' to talk, and came to shouting instead. They will try again.', { who: who ? [who.id] : [] }); }
    } else if (w.k === 'pact' && !tie.row) sign(tie, w.id);
    else if (w.k === 'league') league(true);
  };
  function between(tie) {
    var S = G.S, a = G.town(tie.a), b = G.town(tie.b), r = tie.row, gone = !G.byId(S.towns, tie.a) || !G.byId(S.towns, tie.b), busy, from, to, id, kin, slow, sh, soon;
    if (gone) return;
    if (tie.war) { G.warDaily(tie); return; }
    busy = S.trips.some(function (t) { return t.why === 'envoy' && ((t.home === a.id && t.to === b.id) || (t.home === b.id && t.to === a.id)); });
    slow = Math.max(0.15, G.share()); if (!G.fitting) { warm(tie, (50 - tie.warmth) * 0.011); warm(tie, alike(a, b) * slow); }          // people who live alike like each other. How warm it is between two in the long run: js/50-diplomacy.js
    if (!G.fitting) [a, b].forEach(function (t) { if (G.law('open', t)) warm(tie, 0.12 * slow); if (G.law('shut', t)) warm(tie, -0.16 * slow); if (G.law('secret', t)) warm(tie, -0.07 * slow); });
    if (G.today().newYear) { kin = S.people.filter(function (p) { return p.town === a.id && (p.kids.concat([p.mom, p.dad])).some(function (k) { var q = k && person(k); return q && q.town === b.id; }); }).length; warm(tie, Math.min(4, kin)); }        // family on the other side
    if (r) {
      sh = Math.min(1, G.share()); r.heat += G.range(-2.4, 2.6) * Math.sqrt(sh) + sh * ((0.5 - (kind(a) + kind(b)) / 2) * 3 - (has(tie, 'peace') ? (G.law('promise', a) && G.law('promise', b) ? 1.7 : 0.9) : 0) + (S.noWar ? 0 : ((r.deep || 0) - 0.34) * 3.2) + (G.hearts(a, 'war') ? 1.8 : 0) + (G.hearts(b, 'war') ? 1.8 : 0) - (G.hearts(a, 'peace') ? 1.2 : 0) - (G.hearts(b, 'peace') ? 1.2 : 0));
      if (r.heat < 14) { settled(tie, 'In the end nobody could say what it had been about.'); return; }
      if (r.heat > (S.noWar ? 74 : 69) && !tie.closed) { tie.closed = true; warm(tie, -14); G.log('row', G.cap(names(tie).a) + ' and ' + names(tie).b + ' have stopped talking. No traders, no songs, not even bad news.', { who: [], big: true }); G.emit('row', { tie: tie }); }
      if (G.knows(a, 'telephone') && G.knows(b, 'telephone') && G.rare(tie.press ? 0.015 : 0.05)) { settled(tie, 'Somebody simply picked up the telephone.'); return; }
      if (G.pressOn ? G.pressOn(tie) : tie.closed && G.mayWar(tie)) return; if (tie.row !== r) return;
      soon = G.hearts(a, 'peace') || G.hearts(b, 'peace');                      // whoever has dreamed of it sets out within days. Everybody else thinks about it for some months
      if (!busy && (soon ? S.tick - (r.sent || r.since) > C.DAY * 1.2 && G.chance(0.4) : G.since(r.sent || r.since) > (tie.closed ? 0.62 : 0.36) && G.rare(0.24 + Math.max(kind(a), kind(b)) * 0.28))) { from = kind(a) >= kind(b) ? a : b; to = from === a ? b : a; if (G.sendEnvoy(from, to, { k: 'row' })) { r.sent = S.tick; } else r.sent = S.tick; }
      return;
    }
    if (tie.met >= 1 && G.often((0.008 + (has(tie, 'peace') ? -0.003 : 0.003) + (tie.warmth < 45 ? 0.008 : 0) - (tie.warmth > 75 ? 0.003 : 0)) * (S.noWar ? 1 : 2.2))) { quarrel(tie); return; }
    if (tie.met >= 1 && !S.noWar && (G.hearts(a, 'war') || G.hearts(b, 'war')) && G.chance(0.16)) { quarrel(tie); if (tie.row) tie.row.deep = Math.min(1, tie.row.deep + 0.3); return; }      // somebody woke up looking for one
    if (G.offerTreaty || busy || Math.max(G.eraOf(a).id, G.eraOf(b).id) < 3 || S.tick < (tie.talk || 0)) return;          // who offers whom what: js/50-diplomacy.js
    id = !has(tie, 'trade') && tie.trades >= 3 && tie.warmth > 58 ? 'trade' : !has(tie, 'road') && has(tie, 'trade') && tie.warmth > 66 && (G.knows(a, 'writing') || G.knows(b, 'writing')) ? 'road' : !has(tie, 'help') && has(tie, 'road') && tie.warmth > 72 ? 'help' : null;
    if (id && G.chance(0.12)) { from = G.chance(0.5) ? a : b; to = from === a ? b : a; tie.talk = S.tick + C.DAY * 14; G.sendEnvoy(from, to, { k: 'pact', id: id }); }
  }
  /* Neighbors who promised to help send food when somebody goes hungry. */
  function aid() {
    var S = G.S;
    S.towns.forEach(function (t) {
      var c = inTown(t, function () { return G.comfort(); }); if (c.food > 42 || S.tick < (t.aid || 0)) return;
      S.towns.some(function (o) {
        var tie = o !== t && G.tie(o, t), n = {}, k, m, trip; if (!tie || !(has(tie, 'help') || (G.oneCountry && G.oneCountry(o, t))) || tie.closed) return false;
        ['grain', 'nut', 'fruit', 'bread', 'cheese'].forEach(function (f) { m = Math.floor((o.stock[f] || 0) * 0.3); if (m > 5) n[f] = Math.min(40, m); }); if (!Object.keys(n).length) return false;
        trip = G.sendEnvoy(o, t, { k: 'aid' }); if (!trip) return false;
        for (k in n) { o.stock[k] -= n[k]; trip.cargo[k] = n[k]; } t.aid = S.tick + Math.round(C.DAY * Math.max(3, 10 / (G.tripDays ? G.tripDays() : 1))); warm(tie, 6);
        G.log('peace', G.cap(low(t.name)) + ' is short of food. ' + G.cap(low(o.name)) + ' did not wait to be asked twice, and sent what it had.', { who: trip.crew }); return true;
      });
    });
  }
  /* One day the towns see that they decide most things together anyway. */
  /* What most towns of the league have long decided for themselves can hold for all of them. */
  function leagueLaw() {
    var S = G.S, l = S.league, all = l.towns.map(function (id) { return G.byId(S.towns, id); }).filter(function (t) { return t && t.rule; }), n = {}, pick;
    if (all.length < 3 || G.since(l.lawAt || l.since) < 5 || !G.chance(0.04)) return;
    all.forEach(function (t) { t.rule.laws.forEach(function (q) { if (q.own === 'remember') return; (n[q.id] = n[q.id] || []).push(q); }); });
    pick = G.pick(Object.keys(n).filter(function (id) { return n[id].length >= all.length / 2 && n[id].length < all.length && !((LAW[id] || {}).not || []).some(function (q) { return all.some(function (t) { return G.law(q, t); }); }); })); if (!pick) return;
    l.lawAt = S.tick; all.forEach(function (t) { if (!G.law(pick, t)) make(t, Object.assign({}, n[pick][0], { tick: S.tick, by: null, name: l.name })); });
    G.log('pact', G.cap(l.name) + ' met around one table. What most of its towns had long decided for themselves holds in all of them now: ' + lawName(n[pick][0]) + '.', { who: [], big: true }); G.emit('pact', { league: l });
  }
  function league(now) {
    var S = G.S, list = S.towns.filter(function (t) { return t.rule && t.rule.kind !== 'elders' && t.rule.kind !== 'strong'; }), ok, name, heads;
    if (S.league) { leagueLaw(); S.towns.forEach(function (t) { if (S.league.towns.indexOf(t.id) < 0 && t.rule && S.league.towns.every(function (id) { return G.tie(t, G.town(id)).warmth > 55; }) && G.chance(0.02)) { S.league.towns.push(t.id); G.log('pact', G.cap(low(t.name)) + ' has joined ' + S.league.name + '. There is one more chair at the long table.', { who: [], big: true }); G.emit('pact', { league: S.league }); } }); return; }
    if (list.length < 3 || !list.some(function (t) { return G.eraOf(t).id >= 6 && G.knows(t, 'paper'); })) return;
    ok = list.filter(function (t) { return list.filter(function (o) { return o !== t && has(G.tie(t, o), 'trade') && !G.tie(t, o).row && G.tie(t, o).warmth > 60; }).length >= 2; });
    if (ok.length < 3 || (!now && !G.chance(0.05))) return;
    heads = ok.map(headOf).filter(Boolean); name = G.naming.league(ok.length, ok.map(function (t) { return t.name; }), (G.rnd() + G.rnd()) % 1);
    S.league = { name: name, since: S.tick, towns: ok.map(function (t) { return t.id; }) };
    G.log('pact', G.list(ok.map(function (t) { return low(t.name); })).replace(/^./, function (c) { return c.toUpperCase(); }) + ' have become ' + name + '. ' + G.list(heads.slice(0, 3).map(function (p) { return p.name; })) + ' signed it with the same pen: what concerns all of them, all of them decide.', { who: heads.map(function (p) { return p.id; }), big: true });
    G.emit('pact', { league: S.league });
  }

  /* ================================================================ once a day, at dawn */
  G.lawsDaily = G._.inPieces(function* () {                                     // js/05-faults.js
    var S = G.S, k, i, l;
    S.ties = S.ties || {};
    G.idealsDaily(); yield; if (G.causesDaily) G.causesDaily(); yield;
    for (l = S.towns, i = 0; i < l.length; i++) { rules(l[i]); yield; }
    if (G.feudsDaily) G.feudsDaily(); yield;                                   // who is not talking to whom inside the towns: js/49-feuds.js
    if (S.towns.length > 1) { i = 0; for (k in S.ties) { between(S.ties[k]); if (++i % 8 === 0) yield; } yield; G.underDaily(); aid(); if (S.towns.length > 2) league(false); }
    function rules(t) {
      var r, here, s; G.enterTown(t); G.decidingDaily(t); r = t.rule; if (!r) return; here = G.sidesIn(t).filter(function (q) { return G.membersOf(q, t).length > 2; });
      if (r.promise && G.chance(0.3)) { s = G.byId(S.sides, r.side); r.promise = null; if (s && here.indexOf(s) >= 0) { t.lawAt = S.tick; asks(t, s, true); return; } }        // what somebody had promised before the vote
      if (G.since(t.lawAt || r.since) > 0.8 && G.chance(0.15)) {
        t.lawAt = S.tick; if (P.ALONE[r.kind] && G.chance(r.kind === 'strong' ? 0.7 : 0.34) && decree(t)) return;
        s = here.length ? here.sort(function (a, b) { return weight(b) - weight(a); })[G.chance(0.62) ? 0 : Math.floor(G.rnd() * here.length)] : null; if (s && G.chance(0.56) && asks(t, s)) return; proposal(t);
      } else if (r.laws.length > 2 && G.since(t.reviewAt || r.since) > 1.8 && G.chance(0.06)) { t.reviewAt = S.tick; review(t); }
      function weight(q) { return G.membersOf(q, t).length + (r.side === q.id ? 6 : 0) - (q.lost - q.won) * 0.3; }
    }
  });
  /* What people of one town are to each other, for the panels: {word, tie}. */
  G.tieWord = function (tie) { return tie.war ? 'At war' : tie.closed ? 'Not on speaking terms' : tie.row ? 'Quarreling' : tie.warmth > 78 ? 'Like family' : tie.warmth > 62 ? 'Good friends' : tie.warmth > 45 ? 'Friendly' : tie.warmth > 28 ? 'Polite' : 'Cool'; };
})();
