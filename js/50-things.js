/* Garden of Two — what the later inventions do. js/13-more-items.js says what they are made of. Each of them changes something that was there before, and can be measured, and it only
   counts where one of them really stands or lies (G.hasThing), not where people have merely heard of it.

   They come on a clock of their own, beside the big ideas and beside those that nobody else ever had, so that history does not have to wait for umbrellas. Who thinks of what depends
   on what has happened there (WISH: nobody thinks of an earthquake jar who has never felt the ground move) and on what is wearing on them. Between towns they travel the same way as
   everything else, also beside it. Nobody dies because one of them is missing.

   Saved, all plain data:
     S.more      {seen: 'cx,cy cx,cy ...'} lands that somebody had seen before these things came into an old world: nothing new grows there. In a new world it is ''
     town.saw    {flood: tick, ...} what happened there last, for as long as somebody remembers it          town.nextMore   when the next of these ideas may come, on the calendar
     town.bout   {a, b, g: the grudge, from, until, on, n, who: [ids]} two who settle it in the wrestling ring today          town.chest   coins of the town          town.panAt, town.copy
     p.purse     coins that somebody has put aside          p.umbrella   over their head right now          b.firm   laid in mortar          b.tended   as with the animals */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, YEAR = C.YEAR, T = G.T, P = G.P, K = G.politics, NONE = [];
  var NEW = Object.keys(G.INV).filter(function (k) { return G.INV[k].more; }), GROWN = Object.keys(G.NODE).filter(function (k) { return G.NODE[k].more; });
  function known(id) { return !!G.S.known[id]; }
  function person(id) { return G.byId(G.S.people, id); }
  function build(id) { return G.byId(G.S.builds, id); }
  function town(id) { return G.byId(G.S.towns, id); }
  function low(t) { return String((t && t.name) || 'the village').replace(/^The /, 'the '); }
  function inTown(t, fn) { var back = G.hereTown(), r; G.enterTown(t); r = fn(); if (back) G.enterTown(back); return r; }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] === undefined || o[k] === null ? '' : o[k]; }).replace(/(^|[.?] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function folkOf(t) { return G.S.people.filter(function (p) { return p.town === t.id && !p.at && !p.guest; }); }
  function r1(v) { return Math.round(v * 10) / 10; }
  function up(p, need, n) { p.need[need] = Math.min(100, p.need[need] + n); }
  function pace() { return Math.pow(G.share(), 0.8); }                       // how much a lived day counts for quarrels, as in js/49-feuds.js
  function years() { return G.today().passed / YEAR; }                       // how much of a year has gone by since yesterday

  /* What of all this a town has: {id: how many}. Asked all the time, so it is looked up again only every few seconds. */
  var shelf = new WeakMap();
  function things(t) {
    var h = shelf.get(t), S = G.S, i, b, l; if (h && h.S === S && S.tick >= h.at && S.tick - h.at < 24) return h.n;
    h = { S: S, at: S.tick, n: {} }; shelf.set(t, h);
    for (i = 0; i < NEW.length; i++) if (!G.INV[NEW[i]].w && t.stock[NEW[i]] >= 1) h.n[NEW[i]] = t.stock[NEW[i]];
    for (l = G.houses(t), i = 0; i < l.length; i++) { b = l[i]; if (!b.doomed && !(b.hurt > 2) && G.INV[b.k] && G.INV[b.k].more) h.n[b.k] = (h.n[b.k] || 0) + 1; }
    return h.n;
  }
  function has(t, id) { return (t && things(t)[id]) || 0; }
  G.hasThing = has;
  G.on('patched', look); function look() { shelf = new WeakMap(); }                                  // something has just been built, or broken
  ['new', 'made', 'learn', 'loaded'].forEach(function (k) { G.on(k, look); });

  /* The chronicle hears of it the first time, and then only when it has not been said for some years. */
  function tell(t, key, list, o, gap, kind, what, who) {
    var said = t.saidMore = t.saidMore || {}, last = said[key], i = 0; if (last && gap && G.since(last[0]) < gap) return false;
    if (last && list.length > 1) do { i = Math.floor(G.rnd() * list.length); } while (i === last[1]); else i = Math.floor(G.rnd() * list.length);
    said[key] = [G.S.tick, i]; G.log(kind || 'note', fill(list[i], Object.assign({ t: low(t) }, o)), { who: who || [], what: what || null }); return true;
  }
  function somebody(t) { var l = folkOf(t).filter(function (p) { return G.age(p) >= 16; }); return l.length ? G.pick(l) : null; }

  /* ================================================================ what has happened there
     Disasters are written down in G.S.woes (js/22-disasters.js); storms, droughts and empty veins are remembered here. */
  function remember(t, k) { (t.saw = t.saw || {})[k] = G.S.tick; }
  /* How many years ago one of these things happened to a town, or null if nobody who lives there can remember it. */
  function recall(t, kinds) {
    var best = null, S = G.S, y; function at(v) { if (v !== undefined && v !== null && (best === null || v > best)) best = v; }
    kinds.forEach(function (k) { at((t.saw || {})[k]); });
    (S.woes || NONE).concat(S.woe || NONE).forEach(function (w) { if (w && w.town === t.id && w.st !== 'signs' && kinds.indexOf(w.k) >= 0) at(w.from); });
    if (best === null) return null; y = G.since(best); return folkOf(t).some(function (p) { return G.age(p) - y > 6; }) ? y : null;
  }
  G._.recalls = recall;
  G.on('drained', function (e) { var t = e && e.town; if (t && t.camp && inTown(t, function () { return !G.nearestNode(e.item, t.camp.x, t.camp.y, {}); })) remember(t, 'lack'); });
  function lacks(t) { return recall(t, ['lack']) !== null || !!(G.lackOf && (G.lackOf(t) || NONE).some(function (q) { return q.n > 0.4; })); }

  /* ================================================================ who thinks of what
     How much a town could do with a thing, 0 to about 3. 0: nobody there would think of it. */
  function wet(t) { return G.climateOf ? G.climateOf(t) : { w: 0.5, zone: 'mild', days: [74, 97, 62, 32] }; }
  function sore(t) { return (G.S.grudges || NONE).filter(function (g) { var p = person(g.a), q = person(g.b); return p && q && p.town === t.id && q.town === t.id; }); }
  function atWater(t) { var w = inTown(t, function () { return G.waterNear(t.camp.x, t.camp.y); }); return w ? G.dist(w.x, w.y, t.camp.x, t.camp.y) : 99; }
  function pop(t) { return folkOf(t).length; }
  function stumps(t) { var n = 0, all = 0; t.nodes.forEach(function (o) { if ((o.k === 'oak' || o.k === 'pine') && G.dist(o.x, o.y, t.camp.x, t.camp.y) < 34) { all++; if (o.cut) n++; } }); return all ? n / all : 0; }
  function ties(t) { var out = [], k, q; for (k in G.S.ties || {}) { q = G.S.ties[k]; if ((q.a === t.id || q.b === t.id) && town(q.a) && town(q.b)) out.push(q); } return out; }
  function some(v, yes, no) { return v !== null && v !== undefined && v !== false ? yes : no; }
  var WISH = {
    ice_skates: function (t) { return wet(t).w > 0.3 ? 1 : 0; },
    wrestling_ring: function (t) { return 0.5 + Math.min(1.5, sore(t).length * 0.5); },
    incense: function (t) { return (G.S.faiths || NONE).some(function (f) { return f.town === t.id; }) ? 1.3 : 0.4; },
    cistern: function (t) { return some(recall(t, ['drought']), 2.6, wet(t).zone === 'equator' ? 1.6 : 0.7); },
    dike: function (t) { return some(recall(t, ['flood', 'wave']), 3, atWater(t) < 9 ? 0.6 : 0.2); },
    stilt_house: function (t) { return some(recall(t, ['flood', 'wave']), 2.6, atWater(t) < 9 ? 0.8 : 0); },
    scales: function (t) { return ties(t).some(function (q) { return q.trades > 0; }) ? 1.6 : 0.7; },
    seal: function (t) { return ties(t).some(function (q) { return q.pacts.length || q.row; }) ? 1.6 : 0.6; },
    calendar: function () { return 1.2; },
    law_stone: function (t) { return t.rule && t.rule.laws.length ? Math.min(2, 0.7 + t.rule.laws.length * 0.2) : 0; },
    gold_pan: function (t) { return atWater(t) > 20 ? 0 : t.nodes.some(function (n) { return n.k === 'goldrock' && !n.out; }) ? 0.6 : 1.2; },
    tree_nursery: function (t) { return 0.4 + stumps(t) * 4; },
    coins: function (t) { return G.S.towns.length > 1 ? 1.5 : 0.7; },
    mortar: function (t) { return some(recall(t, ['quake', 'tremor']), 2.4, 1.1); },
    crane: function (t) { return 1.1 + (G.worksOf && G.worksOf(t).some(function (w) { return w.state === 'building'; }) ? 1 : 0); },
    level: function () { return 1; },
    quake_jar: function (t) { return some(recall(t, ['quake', 'tremor']), 2.4, 0); },
    fish_pond: function (t) { return wet(t).w > 0.3 ? 1.1 : 0.6; },
    storm_cellar: function (t) { return some(recall(t, ['twister', 'storm']), 2.6, 0); },
    astrolabe: function (t) { return known('star_tower') || (G.S.sky2 && (G.S.sky2.signs || NONE).some(function (s) { return s.town === t.id; })) ? (known('sailboat') ? 1.4 : 0.6) : 0; },
    ice_house: function (t) { return wet(t).w > 0.35 ? 1.3 : 0; },
    town_hall: function (t) { return !t.rule ? 0 : pop(t) > (G.RULE ? G.RULE[t.rule.kind].room : 28) - 6 ? 2 : 1.1; },
    post_house: function () { return G.S.towns.length > 1 ? 1.6 : 0; },
    coffee: function () { return 2; },
    spiced_stew: function () { return 2; },
    umbrella: function () { return 1.1; },
    thermometer: function (t) { return 1 + Math.min(1, folkOf(t).filter(function (p) { return p.sick; }).length * 0.4); },
    barometer: function (t) { return some(recall(t, ['twister', 'storm', 'blizzard']), 1.8, 1.2); },
    lightning_rod: function (t) { return some(recall(t, ['bolt']), 3, some(recall(t, ['storm', 'thunder']), 1.1, 0)); },
    greenhouse: function (t) { return wet(t).w > 0.3 ? 1.3 : 0.8; },
    fire_pump: function (t) { return some(recall(t, ['fire']), 2.8, 0.9); },
    newspaper: function () { return 1.2; },
    courthouse: function (t) { return 0.8 + Math.min(1.4, sore(t).length * 0.2 + (G.feudIn && G.feudIn(t) ? 0.6 : 0)); },
    encyclopedia: function (t) { return Object.keys(t.lost || {}).length ? 2.2 : 1.2; },
    dam: function (t) { return atWater(t) > 24 ? 0 : some(recall(t, ['flood', 'drought']), 2, 1.2); },
    siren: function (t) { return some(recall(t, ['quake', 'twister', 'storm', 'flood', 'wave', 'fire', 'eruption', 'blizzard', 'slide']), 2.2, 1.1); },
    weather_radar: function () { return 2.6; },
    recycling_yard: function (t) { return lacks(t) ? 2.2 : 0; },
    air_conditioner: function (t) { return wet(t).days[1] > 95 ? 2 : 0; }
  };
  /* Could it be made here, now or with what lies in the stores? Asked in the town it is about. */
  function open(id) {
    var S = G.S, it = G.INV[id], k; if (known(id) || (S.shelved[id] || 0) > S.tick || S.projects.some(function (q) { return q.what === id; })) return false;
    for (k in it.uses) if (!G.either(k).some(function (x) { return G.gettable(x) || (S.stock[x] || 0) >= it.uses[k]; })) return false;
    return it.with.every(function (x) { return G.gettable(x) || S.stock[x] > 0; }) && it.needs.every(known) && (!it.at || G.built(it.at).length > 0);
  }
  /* Ore does not grow back, and nobody makes umbrellas from the last iron: is enough of it left near a town for something that is only good to have? What old things are taken apart in is worth it always. */
  var ORE = { iron: 'iron_ore', steel: 'iron_ore', gears: 'iron_ore', nails: 'iron_ore', copper: 'copper_ore', bronze: 'copper_ore', wire: 'copper_ore' }, hills = new WeakMap();
  function left(t, ore) {
    var h = hills.get(t), day = G.date().days, l; if (!h || h.day !== day || h.S !== G.S) hills.set(t, h = { S: G.S, day: day });
    if (h[ore] === undefined) { l = G.leftFor && G.leftFor(t, ore); h[ore] = l ? (l.open || 0) + (l.below || 0) : t.nodes.reduce(function (n, o) { return n + (o.have && o.have[ore] && G.dist(o.x, o.y, t.camp.x, t.camp.y) < 60 ? o.have[ore] : 0); }, 0); }
    return h[ore] + (t.stock[ore] || 0);
  }
  function spare(t, it, least) {
    var k, l, i; if (it.id === 'recycling_yard') return true; for (k in it.uses) { for (l = G.either(k), i = 0; i < l.length; i++) if (!ORE[l[i]] || left(t, ORE[l[i]]) >= least) break; if (i === l.length) return false; } return true;
  }
  /* What somebody could think of now: [{it, id, far, w, toward}], as js/35-brain.js likes it. */
  function wishes(p) {
    var t = G.hereTown(), out = [];
    NEW.forEach(function (id) { var it, n; if (!open(id) || !((n = WISH[id](t)) > 0) || !spare(t, G.INV[id], 16)) return; it = G.INV[id]; out.push({ it: it, id: id, far: 1, w: n * n * (0.5 + Math.min(100, p.bother[it.want] || 0) / 70), toward: null }); }); return out;
  }
  /* How long until the next one, in years. The first few come as quickly as they are needed; where there are more towns, each of them thinks of fewer. */
  function wait(t) { return (WAIT[G.eraOf(t).id] || 3) * G.range(0.65, 1.35) * (G.spark ? G.spark(false, t) : 1) * (1 + 0.12 * (G.S.towns.length - 1)); }
  var WAIT = [4, 4, 3.4, 2.7, 2.9, 3.8, 2.6, 2.6, 1.2];
  var plainIdea = G.maybeIdea;
  G.maybeIdea = function (p) { return plainIdea(p) || smallIdea(p); };
  function smallIdea(p) {
    var S = G.S, t = G.hereTown(), l, c; if (!t || !t.known || t.camp === undefined) return false;
    if (t.nextMore === undefined) t.nextMore = Math.round(G.inYears(G.range(0.4, 2.4)));
    if (G.cal() < t.nextMore || G.age(p) < 12 || p.guest || p.sick || p.in || p.pose === 'sleep' || !p.act || p.act.busy || p.need.food < 18 || p.need.water < 18 || p.need.rest < 12) return false;
    if (!G.chance(0.12 + p.trait.curious * 0.4) || S.projects.some(function (q) { return q.first && (q.by === p.id || (G.INV[q.what] || {}).more); })) return false;
    l = wishes(p); if (!l.length) { t.nextMore = Math.round(G.inYears(0.25)); return false; }
    c = G.brainPick ? G.brainPick(p, l) : G.pick(l); G.release(p);
    p.act = { type: 'think', label: 'Struck by an idea', steps: [['pose', 'think', 26], ['do', 'inspired', c.id, c.it.want, null]], i: 0, n: 0, busy: true }; p.say = { icon: 'ui_idea', until: G.soon(60), kind: 'think' };
    if (c.x && G.brainTry) G.brainTry(p, c, c.it.want); t.nextMore = Math.round(G.inYears(wait(t))); return true;
  }
  /* Why just now, and why this one. */
  var WHY = {
    ice_skates: ['{n} slid all the way down to the river this morning, and walked back up to do it again.', 'The way to the stores is ice from top to bottom, and {n} has the bruises to show for it.'],
    wrestling_ring: ['{n} had to step between two people again today, and got an elbow for it.', 'Two people have not spoken for weeks, and {n} is tired of hearing about it from both of them.'],
    incense: ['{n} noticed that everybody sits a little closer when the fire smells good.', 'It was a long evening, and everybody was cross. {n} would like a better one.'],
    cistern: ['{n} stood in line at the well today, and there was mud at the bottom of the bucket.', 'It has not rained for weeks, and {n} remembers how much of it there was in spring.'],
    dike: ['{n} watched the river climb this year, one step of the bank after the other.', '{n} does not like the way the water looks at the houses.'],
    stilt_house: ['{n} woke up with wet feet, and had not been anywhere.', 'The ground beside the water is soft and wet, and {n} sleeps on it.'],
    scales: ['{n} traded something good for a basket of grain, and it was a small basket.', 'Two people argued all morning about how much is much. {n} was one of them.'],
    seal: ['One of them says that it was promised, and the other does not remember it. {n} had been standing next to them.', '{n} found the lid of a jar open, and nobody had been there.'],
    calendar: ['The frost took what {n} had sown too early.', '{n} asked three people when it is time to sow, and got four answers.'],
    law_stone: ['{n} asked what the law says, and everybody said something else.', 'Somebody broke a law and had never heard of it. {n} believes that, too.'],
    gold_pan: ['{n} washed roots in the river and found something that was not a root.', '{n} has been looking at the same bright spot in the river all summer.'],
    tree_nursery: ['{n} walked half a day for one log.', '{n} counted the stumps on the way home, and then stopped counting.'],
    coins: ['{n} carried a pot to three houses today, and nobody had anything for it that {n} could use.', 'Somebody owes {n} half a goat, and there is no such thing.'],
    mortar: ['There is a crack in the wall, and {n} can put a hand through it.', 'The wind comes in between two stones that {n} had fitted so well.'],
    crane: ['{n} held up one end of a stone today for longer than anybody should.', 'A stone fell from up there, and only just missed {n}.'],
    level: ['{n} dug a ditch for two weeks, and the water went the other way.', 'The path was meant to be straight. {n} has looked at it from both ends.'],
    quake_jar: ['{n} still looks up at the roof before sitting down.', 'Since the ground moved, {n} wakes up whenever something heavy goes by.'],
    fish_pond: ['{n} sat by the water all day, and nothing came.', '{n} would like to have fish without having to go where the fish are.'],
    storm_cellar: ['{n} held a door shut against the wind for an hour, and does not want to do it again.', 'When the wind picks up, {n} counts the children. It is a long count.'],
    astrolabe: ['{n} knows every star by now, and still does not know where the shore is.', '{n} stood on the bank and waited for a boat that had lost its way in the dark.'],
    ice_house: ['{n} threw out half of the meat again. It is always the good half.', '{n} broke the ice in the bucket all winter, and now the milk is sour by noon.'],
    town_hall: ['It rained on the whole meeting, and {n} was for whatever would end it.', 'There are so many of them now that {n} did not hear a word of what was decided.'],
    post_house: ['{n} heard of a wedding in the next town when the child could already walk.', '{n} has written a letter, and there is nobody to take it along.'],
    coffee: ['{n} fell asleep in the middle of a story. It was {n} who was telling it.', '{n} chewed on one of those beans, and was the last to go to bed.'],
    spiced_stew: ['{n} knows what there is for supper. {n} has known it for years.', 'Somebody let {n} smell what was in the small bag. {n} has thought of nothing else since.'],
    umbrella: ['{n} has not been dry since yesterday.', '{n} stood under a tree until the tree had had enough.'],
    thermometer: ['{n} sat up all night with somebody, and could not tell whether it was getting better.', 'The frost came one night earlier than {n} had thought.'],
    barometer: ['The storm came out of a clear sky, and the washing of {n} left with it.', '{n} had said that it would stay fine. People still mention it.'],
    lightning_rod: ['Lightning struck so close that {n} could smell it.', '{n} watched the storm, and thought that it was looking for something.'],
    greenhouse: ['{n} dreams of something green, and winter is not even half over.', 'One leaf has come up behind the window, and {n} shows it to everybody.'],
    fire_pump: ['{n} was the fourth in a long line with a bucket, and the bucket leaked.', '{n} saw sparks fly over the roofs last night, and stayed up.'],
    newspaper: ['{n} was the last to hear about it. It had been about {n}.', 'Everybody told {n} the same story today, and no two of them were the same.'],
    courthouse: ['Two neighbors argued in front of the door of {n} until it was dark.', '{n} was asked who is right, and now neither of the two says good morning.'],
    encyclopedia: ['{n} asked how it is done, and was told that the one who knew is dead.', '{n} found the answer in the fourth book, after three wrong ones.'],
    dam: ['The river roars past the power house, and {n} is carrying coal into it.', '{n} has looked at the rapids for years, and has begun to feel sorry for all that water.'],
    siren: ['{n} ran from door to door to warn everybody, and was out of breath after six.', 'Somebody slept through it, because nobody had woken them. {n} had thought that somebody else would.'],
    weather_radar: ['The barometer said that something is coming, and did not say from where. {n} would like to know.', 'There was snow on the screen and rain on the roof, and {n} began to think.'],
    recycling_yard: ['{n} threw away a pot, and then thought of how far they had walked for it.', 'The hill that all of it came from is empty. {n} has been there to look.'],
    air_conditioner: ['{n} slept on the kitchen floor, because the floor was cooler.', 'It was too hot to sleep and too hot to complain. {n} tried both.']
  };
  var plainWhy = G.because, haveIdea = G.haveIdea, reason = null;
  G.because = function (p, want) { return reason || plainWhy(p, want); };
  G.haveIdea = function (p, id, want, toward) {
    reason = WHY[id] && !(p.dream && p.dream.became && G.S.tick - (p.dream.woke || 0) < 300) ? G.pick(WHY[id]).replace(/\{n\}/g, p.name) : null;
    try { haveIdea(p, id, want, toward); } finally { reason = null; }
    G.S.projects.forEach(function (q) { if (q.what === id && q.first && (G.INV[id] || {}).more) q.u = 46; }); roofsFirst();
  };
  /* Homes and the big ideas have the first pick of whatever is brought home. */
  function roofsFirst() { var l = G.S.projects, late = false, i, m; for (i = 0; i < l.length; i++) { m = !!(G.INV[l[i].what] || {}).more; if (late && !m) break; late = late || m; } if (i < l.length) l.sort(function (a, b) { return ((G.INV[a.what] || {}).more ? 1 : 0) - ((G.INV[b.what] || {}).more ? 1 : 0); }); }
  /* What an age still lacks is counted without them, and the next big idea does not wait because somebody has finished an umbrella. */
  var plainLate = G.overdue, counted = new WeakSet();
  G.overdue = function () {
    var l = plainLate(), now; if (counted.has(l)) return l; counted.add(l); now = G.era().id;
    NEW.forEach(function (id) { var it = G.INV[id]; if (it.era < now && !known(id) && l[it.want]) { l[it.want]--; if (!l[it.want]) delete l[it.want]; } }); return l;
  };
  var complete = G.complete;
  G.complete = function (pr, p) {
    var t = G.hereTown(), it = G.item(pr.what), was = t.nextIdea, b = pr.site && build(pr.site); complete(pr, p); if (!it) return;
    if (it.more && was !== undefined && t.nextIdea > was) t.nextIdea = was;
    if (b && b.k === pr.what && walled(it) && (t.stock.mortar || 0) >= 1) { G.addStock('mortar', -1); b.firm = 1; }
    if (b && !pr.first && t.chest >= 3) t.chest = r1(t.chest - 3); if (it.w) look();
  };
  function walled(it) { var n = 0, k; for (k in it.uses) if (/^(stone|brick|limestone|limestone\|stone)$/.test(k)) n += it.uses[k]; return n >= 4; }

  /* ---- words ---- */
  var MASS = { incense: 1, scales: 1, coins: 1, mortar: 1, coffee: 1, ice_skates: 1, spiced_stew: 1 }, an = G.an, firstLine = G.firstLine;
  G.an = function (id) { return MASS[id] ? G.INV[id].name.toLowerCase() : an(id); };
  var FIRST = {
    ice_skates: '{n} tied two bones under {his} feet, and was on the other side of the ice before anybody could ask.', wrestling_ring: '{n} raked the first wrestling ring. It is round, so that nobody can be pushed into a corner.', incense: '{n} laid the first incense on the coals, and for a moment everybody stopped talking.',
    cistern: '{n} finished the first cistern. Now they are waiting for rain, which is new.', dike: '{n} built the first dike. The river has not noticed it yet.', stilt_house: '{n} finished the first house on stilts. One has to remember the first step.', scales: '{n} made the first scales, and weighed a stone, a fish and a shoe.',
    seal: '{n} cut the first seal, and pressed it into everything that was soft.', calendar: '{n} drew the first calendar. Tomorrow is on it.', law_stone: '{n} cut the laws into a stone. There is still room at the bottom.', gold_pan: '{n} washed the first gold out of the river. It was hardly there, and everybody came to look.',
    tree_nursery: '{n} planted the first tree nursery. It is a whole forest, and one can step over it.', coins: '{n} struck the first coins. Everybody bit into one.', mortar: '{n} mixed the first mortar, and got it on everything.', crane: '{n} walked in the first treadwheel all day without getting anywhere, and a stone went up.',
    level: '{n} made the first water level. It says that the table is crooked.', quake_jar: '{n} set up the first earthquake jar. Everybody tiptoes past it.', fish_pond: '{n} filled the first fish pond. The fish are not sure about it.', storm_cellar: '{n} dug the first storm cellar. The children want to live in it.',
    astrolabe: '{n} made the first astrolabe, and found out where they were. They were at home.', ice_house: '{n} filled the first ice house. In August everybody will be a friend of {n}.', town_hall: '{n} finished the first town hall. The first meeting was about who sweeps it.', post_house: '{n} opened the first post house. The first letter asked for an answer.',
    coffee: '{n} cooked the first coffee. Nobody slept, and nobody minded.', spiced_stew: '{n} cooked the first spiced stew. Nothing was left of it, and no water either.', umbrella: '{n} opened the first umbrella, and stood in the rain on purpose.', thermometer: '{n} made the first thermometer. It was exactly as warm as everybody had thought.',
    barometer: '{n} filled the first barometer. It said rain. It was raining.', lightning_rod: '{n} put up the first lightning rod, and now looks forward to bad weather.', greenhouse: '{n} built the first greenhouse. It is summer in there, and one has to shut the door.', fire_pump: '{n} tried out the first fire pump. Nothing was on fire, and now everything is wet.',
    newspaper: '{n} printed the first newspaper. By evening everybody had found a mistake in it.', courthouse: '{n} opened the first courthouse. The first case was about a goat.', encyclopedia: '{n} finished the first encyclopedia. Everything is in it, up to last week.', dam: '{n} closed the gates of the first dam, and the lamps went on.',
    siren: '{n} tried the first siren once. Nobody has asked to hear it again.', weather_radar: '{n} switched on the first weather radar, and saw the rain coming for somebody else.', recycling_yard: '{n} opened the first recycling yard. The first thing somebody brought was what somebody else had been looking for.', air_conditioner: '{n} switched on the first air conditioner. People came to visit, and stayed.'
  };
  G.firstLine = function (it, p) { return FIRST[it.id] ? fill(FIRST[it.id], { n: p.name, his: p.sex === 'f' ? 'her' : 'his' }) : firstLine(it, p); };
  if (G.herdItems) G.herdItems({ wish: WISH, why: WHY, first: FIRST });          // halter, saddle, wagon: js/14-herd-items.js
  G._.things = { wish: WISH, why: WHY, first: FIRST, open: open, wishes: wishes, look: look, wait: WAIT, remember: remember, tell: tell };          // for tests

  /* ================================================================ where the new rocks and plants are
     On land that nobody has ever seen they grow where they belong, beside whatever grows there anyway; and a few are found within reach of every town. None of what was there is moved. */
  function degrees(y) { return Math.abs(P.lat(y)) * 180 / Math.PI; }
  /* [what, how many per 1000 tiles, up to how many degrees from the line], by the kind of ground */
  var GROWS = {}; GROWS[T.GRAVEL] = [['limerock', 7], ['silverrock', 1.7], ['redrock', 1.1]]; GROWS[T.SAND] = [['limerock', 2.6]]; GROWS[T.DRY] = [['limerock', 1.6], ['silverrock', 0.3], ['cottonbush', 5, 36]];
  GROWS[T.GRASS] = [['limerock', 0.5], ['cottonbush', 6, 36], ['coffeebush', 3, 24]]; GROWS[T.MEADOW] = [['cottonbush', 11, 36]]; GROWS[T.WOODS] = [['coffeebush', 7, 24]]; GROWS[T.JUNGLE] = [['coffeebush', 9, 24], ['spicevine', 11, 24]];
  var seen = { S: null, all: {} };
  function oldLand(cx, cy) {
    var S = G.S, l; if (seen.S !== S || seen.of !== S.more) { seen = { S: S, of: S.more, all: {} }; l = S.more ? S.more.seen.split(' ') : S.tick < 60 ? NONE : Object.keys(S.trod || {}); l.forEach(function (k) { seen.all[k] = 1; }); }
    return !!seen.all[cx + ',' + cy];
  }
  G.alsoGrows = function (l, nodes) {                                          // js/15-planet.js, when a land comes into being
    var taken = new Uint8Array(l.w * l.h), s = (G.S.seed & 0xffff) + 77, x, y, i, list, r, d, c, q, deg, ok, fire; if (oldLand(l.cx, l.cy)) return nodes;
    fire = (G.S.peaks || NONE).filter(function (q) { return P.dist(q.x, q.y, l.x + l.w / 2, l.y + l.h / 2) < 210; });          // red rock lies where a mountain has burned: js/22-disasters.js
    function full(x, y) { return x < 0 || y < 0 || x >= l.w || y >= l.h || taken[y * l.w + x]; }
    nodes.forEach(function (n) { taken[n.y * l.w + n.x] = G.NODE[n.k].solid ? 2 : 1; });
    for (y = 1; y < l.h - 1; y++) for (deg = degrees(l.y + y), x = 1; x < l.w - 1; x++) {
      if (!(list = GROWS[l.t[y * l.w + x]]) || taken[y * l.w + x]) continue; r = G.hash(l.x + x, l.y + y, s) * 1000;
      for (i = 0; i < list.length; i++) {
        q = list[i]; if (q[2] && deg > q[2]) continue; c = P.soft((l.x + x) / 13, (l.y + y) / 13, i * 7.3 + l.t[y * l.w + x], s); d = q[1] * (c > 0.56 ? 2.4 : 0.35); if (q[0] === 'redrock' && fire.length) d += 9;      // they keep to patches
        if (r >= d) { r -= d; continue; }
        ok = [-1, 0, 1].every(function (b) { return [-1, 0, 1].every(function (a) { return full(x + a, y + b) !== 2; }); });
        if (ok) { d = { id: -1, k: q[0], x: x, y: y, v: Math.round(G.hash(l.x + x, l.y + y, s + 1) * 100) / 100, have: {}, cut: 0 }; for (c in G.NODE[q[0]].gives) d.have[c] = G.held(d, c); nodes.push(d); taken[y * l.w + x] = 2; }
        break;
      }
    }
    return nodes;
  };
  /* A few within reach of a town, with dice of their own, so that everything else in the world goes on as it would have. */
  function sow(t) {
    var S = G.S, was = S.rng; if (t.sown || !t.map || !t.nodes) return; t.sown = 1;
    inTown(t, function () {
      var m = S.map, c = t.camp, r = G.seeded((S.seed & 0xffff) * 31 + (t.cx || 0) * 97 + (t.cy || 0) * 13 + 5), deg = degrees((t.cy || 0) * P.CH + c.y), hill = 0, sand = 0, n = {}, want, k, i, j, a, d, x, y, g;
      for (y = Math.max(1, c.y - 34); y < Math.min(m.h - 1, c.y + 34); y++) for (x = Math.max(1, c.x - 44); x < Math.min(m.w - 1, c.x + 44); x++) { g = m.t[y * m.w + x]; if (g === T.GRAVEL || g === T.CLIFF) hill++; else if (g === T.SAND) sand++; }
      t.nodes.forEach(function (o) { if (G.NODE[o.k] && G.NODE[o.k].more && G.dist(o.x, o.y, c.x, c.y) < 44) n[o.k] = (n[o.k] || 0) + 1; });
      want = { limerock: hill > 60 || sand > 60 ? 5 : 3, silverrock: hill > 60 && r() < 0.6 ? 3 : r() < 0.2 ? 2 : 0, redrock: hill > 60 && r() < 0.5 ? 2 : r() < 0.15 ? 1 : 0, cottonbush: deg < 36 ? 5 : 0, coffeebush: deg < 24 ? 5 : 0, spicevine: deg < 24 ? 4 : 0 };
      for (k in want) for (i = n[k] || 0, j = 0; i < want[k] && j < 900; j++) {
        a = r() * 6.2832; d = 15 + r() * 25; x = Math.round(c.x + Math.cos(a) * d); y = Math.round(c.y + Math.sin(a) * d * 0.8); if (x < 2 || y < 2 || x > m.w - 3 || y > m.h - 3) continue;
        g = m.t[y * m.w + x]; if (j < 450 && G.seenAt(x, y)) continue;         // first where nobody has looked yet
        if (/rock$/.test(k) ? g !== T.GRAVEL && (j < 300 || g === T.GARDEN) : g !== T.GRASS && g !== T.MEADOW && g !== T.DRY && g !== T.WOODS && g !== T.JUNGLE) continue;
        if (G.nodeAt(x, y) || G.wearAt(x, y) > 40 || S.builds.some(function (b) { return b.town === t.id && x > b.x - 3 && x < b.x + b.w + 2 && y > b.y - 3 && y < b.y + b.h + 2; })) continue;
        if (![-1, 0, 1].every(function (v) { return [-1, 0, 1].every(function (u) { return G.canStand(x + u, y + v); }); })) continue;               // never so that it shuts anything in
        if (G.addNode(k, x, y, { v: Math.round(r() * 100) / 100 })) i++;
      }
    });
    S.rng = was;
  }
  G.on('loaded', function () {
    var S = G.S; if (!S || !S.towns.length || S.more) return; S.more = { seen: S.tick < 60 ? '' : Object.keys(S.trod || {}).join(' ') }; if (S.tick < 60) sow(S.towns[0]);
  });
  G.on('town', function (e) { if (e && e.town) sow(e.town); });
  /* Whoever has been as far as the line where there is no winter comes home with a pocket full of it. */
  var HOME = ['{n} came home to {t} from where there is no winter, with a handful of red beans and a small bag that makes people sneeze.', '{n} had been where it is always warm. The beans in the bag rattled all the way back to {t}, and the goats of {t} have not left {n} alone since.'];
  G.on('voyage', function (e) {
    var q = e && e.ship, t = q && e.what === 'home' && q.far && town(q.home), who; if (!t) return; who = (q.crew || NONE).map(person).filter(Boolean)[0];
    inTown(t, function () { G.addStock('coffee_bean', 6); G.addStock('spice', 4); if (degrees((t.cy || 0) * P.CH + t.camp.y) > 36) G.addStock('cotton', 4); }); if (who) tell(t, 'far', HOME, { n: who.name }, 2, 'note', 'coffee_bean', [who.id]);
  });

  /* ================================================================ what they do to the weather, the ground and the table */
  /* Water is there when it does not rain: from a cistern, or from behind a dam. */
  var spring = G.spring, fieldAir = G.fieldAir, keeps = G.keeps, airOn = G.airOn, airDaily = G.airDaily, weatherAct = G.weatherAct, wayAir = G.wayAir;
  if (spring) G.spring = function () { var n = spring(), t = G.hereTown(); return n < 100 && (has(t, 'cistern') || has(t, 'dam')) ? 100 : n; };
  if (fieldAir) G.fieldAir = function () {
    var t = G.hereTown(), v = fieldAir(), d = t.air ? t.air.damp : 50, least = has(t, 'dam') ? 62 : has(t, 'cistern') ? 46 : 0; if (d < least) v *= (82 + 0.36 * least) / (82 + 0.36 * d);
    return has(t, 'calendar') ? v * 1.1 : v;                                   // sown on the right day
  };
  if (keeps) G.keeps = function () { var t = G.hereTown(), n = keeps(), s = G.date().season; return n * (has(t, 'ice_house') && s !== 3 ? 0.5 : 1) * ((t.stock.spice || 0) >= 2 ? 0.88 : 1); };
  var DRIPS = { rain: 10, snow: 6, storm: 8 };
  if (airOn) G.airOn = function (p, b, w) {
    var v = airOn(p, b, w), t = G.hereTown(), d = !b && DRIPS[G.S.sky.kind]; if (d && (G.holds ? G.holds(p, 'umbrella') : has(t, 'umbrella')) && G.age(p) >= 4 && p.pose !== 'sleep') { p.umbrella = 1; return v + d; }
    if (p.umbrella) p.umbrella = undefined; return v;
  };
  if (weatherAct) G.weatherAct = function (p) { var a = weatherAct(p); return a && a.type === 'shade' && has(G.hereTown(), 'air_conditioner') ? null : a; };          // it is cool inside
  G.onIce = function (t) { return has(t, 'ice_skates') > 0; };                 // js/21-climate.js: how well one walks in the snow
  if (wayAir) G.wayAir = function (q) { var v = wayAir(q), t = q.sea && town(q.home); return t && has(t, 'astrolabe') ? Math.max(v, 0.75) * 1.25 : v; };
  /* On the first day of winter: what is almost ripe is brought in before the frost gets it. */
  if (airDaily) G.airDaily = function (d) {
    var t = G.hereTown(), n = 0; airDaily(d); if (d.season !== 3 || !G.today().newSeason || !has(t, 'thermometer')) return;
    G.built('field').forEach(function (b) { if ((b.state === 1 || b.state === 2) && (b.grow || 0) >= 1) { b.state = 3; n++; } }); if (n) { t.early = (t.early || 0) + n; tell(t, 'frost', FROST, {}, 9, 'note', 'thermometer'); }
  };
  var FROST = ['It said two degrees in the evening, and all of {t} was out in the dark, bringing in the last field.', 'The frost came to {t} in the night and found the fields empty.', 'In {t} somebody gets up at night now to look at a glass tube. This time it was worth it: the grain is in.'];
  /* A fever that is noticed in the morning is half gone by evening. */
  function nurse(t) { folkOf(t).forEach(function (p) { if (!p.sick || p.wound && G.S.tick - p.wound < DAY || p.fever === p.sick) return; if (p.sick - G.S.tick > DAY * 0.8) { p.sick = Math.round(G.S.tick + (p.sick - G.S.tick) * 0.5); p.helped = true; p.health = Math.min(100, p.health + 8); } p.fever = p.sick; }); }
  /* What they had to drink. js/40-mind.js, after every meal. */
  G.tasted = function (p, meal) { if (meal.indexOf('coffee') < 0) return; up(p, 'rest', 14); up(p, 'company', 8); p.cup = G.S.tick; };
  /* Cooking something that nobody has the spice for would only keep a pot from something better. */
  G.canCook = function (q) { var k, l, i; if (!q.more) return true; for (k in q.uses) { for (l = G.either(k), i = 0; i < l.length; i++) if ((G.S.stock[l[i]] || 0) > 0 || G.gettable(l[i])) break; if (i === l.length) return false; } return true; };
  /* js/40-mind.js, when they look at what has to be done. One or two of everything are enough, and none of it is as urgent as supper or a roof. Coffee is cooked while there are beans, a little mortar is
     kept where people build in stone, and what grows only here is laid in for those who have none. ONE: a town does not need two calendars. */
  var WARES = ['cotton', 'coffee_bean', 'spice', 'silver_ore', 'cinnabar'], ONE = { scales: 1, seal: 1, calendar: 1, gold_pan: 1, level: 1, quake_jar: 1, astrolabe: 1, thermometer: 1, barometer: 1 };
  var SMALL = NEW.filter(function (k) { var i = G.INV[k]; return i.kind === 'goods' || i.kind === 'tool'; });
  G.thingJobs = function (t, keep, need) {
    var S = G.S, n = G.ownFolk().length; roofsFirst(); if (n > 5) for (var i = 0, k; i < SMALL.length; i++) { k = SMALL[i]; if (known(k) && G.canCook(G.INV[k]) && spare(t, G.INV[k], 45)) keep(k, ONE[k] ? 1 : k === 'encyclopedia' ? (S.towns.length > 1 ? 2 : 1) : 1 + Math.floor(n / 16), 17); } if (known('coffee') && (S.stock.coffee_bean >= 2 || G.gettable('coffee_bean'))) keep('coffee', Math.ceil(n * 0.3), 27);
    if (known('mortar') && G.gettable('limestone')) keep('mortar', 3, 19);
    if (S.towns.length > 1 && n > 7 && G.eraOf(t).id > 2) WARES.forEach(function (k) { if (G.gettable(k) && S.towns.some(function (o) { return o !== t && !(o.stock[k] > 4) && G.tie && G.tie(t, o).met > 0; })) need(k, 15, 15, 0, null); });
  };

  /* ================================================================ building
     How much faster it goes: 0.5 is half as much again. js/40-mind.js asks at every building site. it: what is being built; pr.work: a piece of a great work. */
  var LEVELED = { water_channel: 1, bridge: 1, dike: 1, dam: 1, cistern: 1, fish_pond: 1, harbor: 1, stone_path: 1, road: 1 };
  G.helpsBuild = function (pr, it) {
    var t = G.hereTown(), n = 0; if (has(t, 'crane') && it.id !== 'crane' && (pr.work || walled(it) || it.uses.concrete >= 4)) n += 0.5;
    if (has(t, 'level') && (LEVELED[it.id] || /^(pave|steps|basin|fountain|portal)/.test(it.id))) n += 0.4; if (!pr.first && t.chest >= 3) n += 0.2;          // paid hands
    return n;
  };
  G.levelHelps = function (t) { return has(t, 'level') ? 1.4 : 1; };           // for whoever digs a way through a mountain: js/25-passes.js

  /* What a town that has heard of something puts up once: [what, for how many people]. A dike needs more than one piece. */
  var EACH = [['law_stone', 9], ['cistern', 10], ['wrestling_ring', 12], ['tree_nursery', 12], ['storm_cellar', 10], ['fish_pond', 13], ['ice_house', 14], ['crane', 16], ['post_house', 14], ['fire_pump', 16], ['greenhouse', 16], ['siren', 16], ['weather_radar', 18], ['town_hall', 20], ['dam', 18], ['courthouse', 22], ['recycling_yard', 20]];
  function plan(t, k, why) {
    var S = G.S, l = G.ownFolk().filter(function (p) { return G.age(p) >= 16 && (!G.canMake || G.canMake(p, k)); }).sort(function (a, b) { return (b.skill.build || 0) - (a.skill.build || 0); }); if (!l.length) return false;
    S.projects.push({ id: G.id(), what: k, by: l[0].id, first: false, since: S.tick, moved: S.tick, have: {}, stage: 'gather', site: null, spark: '', why: why, toward: null, small: 1, u: 38 }); return true;          // small: it does not take the place of a roof (js/50-sim.js)
  }
  function beds() { var t = G.hereTown().id; return G.S.builds.reduce(function (n, b) { var it = b.town === t && b.k !== 'site' && !b.doomed && G.item(b.k); return n + ((it && it.beds) || 0); }, 0); }
  function plans(t) {
    var S = G.S, n = pop(t), again = S.projects.filter(function (q) { return !q.first && !q.work; }), i, k, q, near, flood; if (n < 8) return;
    function can(k) { return known(k) && !S.projects.some(function (q) { return q.what === k; }) && (!G.someCan || G.someCan(k)); }
    /* beside the water, where the river has been in the house before, the next house stands on legs */
    if (can('stilt_house')) { flood = recall(t, ['flood', 'wave']) !== null; near = atWater(t) < 9; q = again.filter(function (q) { return (q.what === 'hut' || q.what === 'brick_house') && !q.site && !Object.keys(q.have).length; })[0]; if (q && (flood || (near && G.chance(0.35)))) { q.what = 'stilt_house'; return; } }
    /* and otherwise nothing of this is as urgent as a roof for everybody */
    if (again.length || beds() < n + 3 || !G.rare(0.16)) return;
    if (can('dike') && has(t, 'dike') < (recall(t, ['flood', 'wave']) !== null ? 3 : 1) && atWater(t) < 14) { if (plan(t, 'dike', has(t, 'dike') ? 'The dike does not go all the way around yet.' : 'There is nothing between ' + low(t) + ' and the water.')) return; }
    for (i = 0; i < EACH.length; i++) { k = EACH[i][0]; if (n >= EACH[i][1] && can(k) && !G.built(k).length && spare(t, G.INV[k], 60) && (k !== 'law_stone' || (t.rule && t.rule.laws.length))) { plan(t, k, t.name + ' does not have ' + G.an(k) + ' yet.'); return; } }
  }
  var someCan = G.someCan; if (someCan) G.someCan = function (id) { return !(id === 'stilt_house' && atWater(G.hereTown()) > 14) && someCan(id); };          // far from the water nobody needs legs under a house

  var makeRoom = G.makeRoom; if (makeRoom) G.makeRoom = function (it) { if (!it.more) makeRoom(it); };          // no house comes down for a pond

  /* Seedlings from the nursery stand where the old tree stood. */
  function planted(t) { if (has(t, 'tree_nursery')) t.nodes.forEach(function (n) { if (n.cut) n.cut = Math.max(1, n.cut - DAY); }); }

  /* ================================================================ things to do
     js/40-mind.js asks for every person who is thinking about what to do next: {u, act} or null. */
  function act(type, label, steps, more) { return Object.assign({ type: type, label: label, steps: steps, i: 0, n: 0 }, more); }
  function spot(x, y, r) { for (var i = 0, a, b; i < 14; i++) { a = Math.floor(G.wrapX(x + G.range(-r, r + 1))); b = Math.floor(y + G.range(-r, r + 1)); if (G.canStand(a, b)) return { x: a, y: b }; } return null; }
  function stores() { var b = G.built('stock')[0], c = G.hereTown().camp; return b ? ['go', b.x, b.y, b.w, b.h, 1] : ['go', c.x, c.y, 1, 1, 1]; }
  var TEND = { fish_pond: ['Feeding the fish in the pond', 'Standing in the pond with a net'], greenhouse: ['Watering the greenhouse', 'Picking something ripe in the greenhouse'], recycling_yard: ['Taking old things apart', 'Sorting glass from glass'] };
  function busyAt(id) { return G.folk().some(function (q) { return q.act && q.act.at === id; }); }
  function chore(p) {
    var t = G.hereTown(), day = G.date().days, k, l, i, w, d = G.date().t; if (G.age(p) < 14 || p.sick || d < 40 || d > C.DUSK - 30) return null;
    for (k in TEND) for (l = G.built(k), i = 0; i < l.length; i++) if ((l[i].tended || 0) < day && !busyAt(l[i].id)) return { u: 60, b: l[i], act: tend(l[i]) };
    if (has(t, 'gold_pan') && G.cal() >= (t.panAt || 0) && !G.folk().some(function (q) { return q.act && q.act.type === 'pan'; }) && (w = G.waterNear(p.x, p.y)) && G.dist(p.x, p.y, w.x, w.y) < 40) return { u: 55, act: function () { return act('pan', 'Washing sand, and hoping', [['go', w.x, w.y, 1, 1, 0], ['craft', 80, 'gold_pan'], ['do', 'thing', 'panned'], stores(), ['do', 'drop']], { skill: 'gather' }); } };
    return null;
  }
  function tend(b) { return function () { return act('farm', G.pick(TEND[b.k]), [['go', b.x, b.y, b.w, b.h, 1], ['craft', 44, b.k === 'recycling_yard' ? 'lever' : null], ['do', 'thing', 'tended', b.id], stores(), ['do', 'drop']], { at: b.id, skill: b.k === 'recycling_yard' ? 'craft' : 'farm' }); }; }
  function bouting(p, t, now) {
    var b = t.bout, r, s, me; if (!b || now < b.from || now > b.until || p.sick) return null; r = G.built('wrestling_ring')[0]; if (!r) return null; me = p.id === b.a ? 0 : p.id === b.b ? 1 : -1;
    if (me >= 0) return b.n ? null : { u: 122, act: function () { return act('wrestle', 'In the ring', [['go', r.x + me * 2, r.y + 1, 1, 1, 1], ['do', 'thing', 'ready'], ['pose', 'dance', 64], ['do', 'thing', 'settled']], { busy: true }); } };
    if (G.age(p) < 4 || b.who.length > 13 || b.who.indexOf(p.id) >= 0 || G.dist(p.x, p.y, r.x, r.y) > 45) return null; b.who.push(p.id); if (!G.chance(0.6)) return null; s = spot(r.x + 1.5, r.y + 1.5, 4);
    return s && { u: 74, act: function () { return act('watching', 'Standing around the ring', [['go', s.x, s.y, 1, 1, 0], ['pose', 'stand', 70], ['do', 'thing', 'laughed']]); } };
  }
  function skating(p, t, d) {
    var w, s; if (!t.air || t.air.snow < 0.25 || !has(t, 'ice_skates') || d < 50 || d > C.DUSK || p.sick || G.age(p) < 4 || G.age(p) > 72 || p.need.food < 35 || p.need.water < 30 || p.skated === G.date().days || !(w = G.waterNear(p.x, p.y)) || G.dist(p.x, p.y, w.x, w.y) > 34 || !(s = spot(w.x, w.y, 4))) return null;
    return { u: 26 + (100 - p.need.joy) * 0.5, act: function () { p.skated = G.date().days; return act('skate', G.pick(['Skating', 'Skating, more or less', 'Falling down on the ice, and getting up again']), [['go', w.x, w.y, 1, 1, 0], ['pose', 'dance', 30], ['go', s.x, s.y, 1, 1, 0], ['pose', 'dance', 26], ['do', 'enjoyed', 34]], { prop: 'ice_skates' }); } };
  }
  G.thingUrge = function (p, evening, night) { var t = G.hereTown(), now = G.S.tick, d = G.date().t; if (night) return null; return bouting(p, t, now) || (!evening && (skating(p, t, d) || chore(p))) || null; };
  var CROPS = ['cotton', 'coffee_bean', 'spice'];
  var DO = {
    tended: function (p, a, s) {
      var b = build(s[3]), S = G.S, k, also = {}; if (!b) return -1; b.tended = G.date().days; if (p.skill) p.skill.farm = Math.min(100, (p.skill.farm || 0) + 0.2 * Math.max(0.05, G.share()));
      if (b.k === 'fish_pond') { p.carry = { id: 'fish', n: 3 }; return 1; }
      if (b.k === 'greenhouse') { if (G.chance(0.5)) { k = CROPS.slice().sort(function (x, y) { return (S.stock[x] || 0) - (S.stock[y] || 0); })[0]; if (!((S.stock[k] || 0) > 12)) also[k] = 1; } p.carry = { id: G.date().season === 3 ? 'berry' : 'fruit', n: G.date().season === 3 ? 4 : 2, also: also }; return 1; }
      k = G._.recycle(); if (!k) return -1; p.carry = k; return 1;
    },
    panned: function (p) { var t = G.hereTown(); t.panAt = Math.round(G.inYears(G.range(0.6, 1.2))); if (!G.chance(0.85)) return -1; p.carry = { id: 'gold', n: 1 }; t.washed = (t.washed || 0) + 1; return 1; },
    /* the first one in the ring waits for the other */
    ready: function (p, a) { var b = G.hereTown().bout, q = b && person(p.id === b.a ? b.b : b.a); p.pose = 'stand'; if (!b || !q || q.town !== p.town || (!b.on && G.S.tick > b.until)) return -1; if (G.dist(p.x, p.y, q.x, q.y) < 4.5 && q.act && q.act.type === 'wrestle') { b.on = G.S.tick; return 1; } a.wait = (a.wait || 0) + 1; return a.wait > 170 ? -1 : 0; },
    settled: function (p) { var t = G.hereTown(), b = t.bout; if (b && b.on && !b.n) { b.n = 1; shaken(t, b); } return 1; },
    laughed: function (p) { up(p, 'joy', 14); up(p, 'company', 12); return 1; }
  };
  G.thingDo = function (p, a, s) { var f = DO[s[2]]; return f ? f(p, a, s) : 1; };

  /* What is old, broken or too much gives back three quarters of what it was made of. */
  var SCRAP = { copper: 1, bronze: 1, iron: 1, steel: 1, glass: 1, plastic: 1, wire: 1, gears: 1, nails: 1, wheel: 0, battery: 0 };
  G._.recycle = function () {
    var S = G.S, n = G.ownFolk().length, best = null, top = 0, k, it, q, parts = {}, first = null, r, spare;
    for (k in S.stock) {
      it = G.item(k); if (!it || !it.uses || (it.kind !== 'tool' && it.kind !== 'goods')) continue; q = 0; for (r in it.uses) if (SCRAP[r]) q += it.uses[r]; if (!q) continue;
      spare = it.tool ? !Object.keys(it.tool).some(function (r) { return (G.townTool || G.toolFor)(r).id === k; }) : S.stock[k] > 2 + n / 9; if (spare && q * S.stock[k] > top) { top = q * S.stock[k]; best = k; }          // what something better has replaced
    }
    if (best) { G.addStock(best, -1); it = G.item(best); for (k in it.uses) if (SCRAP[k]) { q = it.uses[k] * 0.75 / (it.makes || 1); q = Math.floor(q) + (G.chance(q % 1) ? 1 : 0); if (q > 0) { if (!first) first = [k, q]; else parts[k] = q; } } }
    if (!first) { if (!G.rare(0.45)) return null; first = [G.pick(['iron', 'copper', 'glass', 'plastic'].filter(known).concat('iron')), 1]; }          // what children find behind the houses
    return { id: first[0], n: first[1], also: parts };
  };

  /* ================================================================ two who are angry with each other
     js/49-feuds.js has decided in the morning who will come to blows today. Where there is a ring they step into it instead; where there is a courthouse somebody listens to both. */
  var BOUT = ['{a} and {b} settled it in the ring at {t}. {w} won. {l} says that it was the sand.', '{a} and {b} wrestled in {t} until both of them were too tired to be angry.', 'Half of {t} stood around the ring when {a} and {b} stepped into it. It was over quickly, and then somebody laughed, and it was {l}.', '{w} put {l} on the sand of the ring at {t}, and then held out a hand. {l} took it.'];
  var HEARD = ['{a} and {b} were heard in the courthouse at {t}. It took all morning, and then they went home by the same road.', 'In {t} the judge listened to {a} and then to {b}, and asked both of them what they would have done in the place of the other.', '{a} and {b} had come to the courthouse at {t} to shout. It is hard to shout in a room where everybody listens.'];
  function able(p) { var a = G.age(p); return a >= 16 && a < 62 && !p.sick && !p.preg && !p.at && !p.guest && !p.leaving; }
  function quarrels(t) {
    var S = G.S, l = sore(t), dawn = S.tick - G.date().t, ring = has(t, 'wrestling_ring'), court = has(t, 'courthouse'), g, fits; t.bout = null; if (!l.length) return;
    if (court) l.forEach(function (g) {
      var p = person(g.a), q = person(g.b), hot = g.plan === 'blows' || g.plan === 'duel'; if (!(hot ? G.chance(0.4) : g.heat > 38 && G.often(0.04))) return;
      g.plan = null; g.heat = r1(Math.max(6, g.heat - 12 - G.rnd() * 14)); g.next = S.tick + DAY * 4; t.heard = (t.heard || 0) + 1; tell(t, 'court', HEARD, { a: p.name, b: q.name }, 5, 'grudge', 'courthouse', [p.id, q.id]);
    });
    if (court && S.feuds) S.feuds.forEach(function (f) { if (f.town === t.id && f.state !== 'arms') f.heat = r1(Math.max(0, f.heat - 0.5 * pace())); });
    if (!ring) return;
    fits = l.filter(function (g) { var p = person(g.a), q = person(g.b); return able(p) && able(q) && p.sex === q.sex; });
    g = fits.filter(function (g) { return (g.plan === 'blows' || g.plan === 'duel') && G.chance(1.05 - g.heat / 190); })[0] || (G.often(0.2) ? fits.filter(function (g) { return g.heat > 26 && !g.plan; }).sort(function (x, y) { return y.heat - x.heat; })[0] : null);          // some would rather use their fists
    if (g) g.plan = null;
    if (g) t.bout = { a: g.a, b: g.b, g: g.id, from: dawn + G.int(80, 170), until: dawn + 330, n: 0, who: [] };
  }
  function shaken(t, b) {
    var S = G.S, g = G.byId(S.grudges || [], b.g), p = person(b.a), q = person(b.b), w, l; if (!p || !q) return; w = p.trait.hardy * 0.6 + (p.skill.build || 0) / 200 - Math.abs(G.age(p) - 30) / 90 + G.rnd() * 0.8 > q.trait.hardy * 0.6 + (q.skill.build || 0) / 200 - Math.abs(G.age(q) - 30) / 90 + G.rnd() * 0.8 ? p : q; l = w === p ? q : p;
    if (g) { g.heat = r1(Math.max(4, g.heat - 18 - G.rnd() * 16)); g.next = S.tick + DAY * 3; } G.bond(p, q, 6); up(w, 'joy', 14); up(l, 'joy', 8); t.bouts = (t.bouts || 0) + 1; G.fx('puff', p.x, p.y); if (G.boutWon) G.boutWon(b, w, l);          // js/43-gear.js: the winner has the axe
   
    tell(t, 'bout', BOUT, { a: p.name, b: q.name, w: w.name, l: l.name }, 5, 'grudge', 'wrestling_ring', [p.id, q.id]);
  }
  /* What was decided in front of everybody is easier to live with. */
  G.on('moral', function (e) { var c = e && e.what === 'verdict' && e.case, t = c && town(c.town); if (!t || !has(t, 'courthouse')) return; if (t.rule) t.rule.trust = Math.min(100, r1(t.rule.trust + 2)); if (e.p) up(e.p, 'joy', 8); sore(t).forEach(function (g) { if (g.n && (g.n.k === 'verdict' || g.n.k === 'lenient')) g.heat = r1(g.heat * 0.5); }); });

  /* ---- incense: where people come together, and in front of a figure ---- */
  var atRite = G.atRite, idolDo = G.idolDo;
  function smoke(p, n) {
    var t = G.hereTown(); if (!has(t, 'incense')) return; up(p, 'joy', 8 * n); up(p, 'company', 7 * n); up(p, 'rest', 6 * n); ['wonder', 'love', 'joy'].forEach(function (k) { if (p.bother[k]) p.bother[k] *= 1 - 0.2 * n; });
    (G.S.grudges || NONE).forEach(function (g) { if (g.a === p.id || g.b === p.id) g.heat = r1(Math.max(0, g.heat - 2 * n)); }); if (G.chance(0.12 * n)) G.addStock('incense', -1);
  }
  if (atRite) G.atRite = function (p) { atRite(p); smoke(p, 1); };
  if (idolDo) G.idolDo = function (p, a, s) { var r = idolDo(p, a, s); if (r === 1 && s[2] === 'stood') smoke(p, 0.7); return r; };

  /* ================================================================ deciding together */
  /* A law that anybody can read feels less like something one may forget, and is not struck down in passing. */
  var right = G.rightFor, stands = G.standsBehind, approves = G.approves, callMeeting = G.callMeeting, meetingFor = G.meetingFor, roomFor = G.roomFor, sway = G.sway;
  if (right) G.rightFor = function (p, k, l) { var v = right(p, k, l); return k === 'law' && has(town(p.town), 'law_stone') ? Math.max(-1, Math.round((v - 0.3) * 100) / 100) : v; };
  if (stands) G.standsBehind = function (p, o) { var v = stands(p, o); return o && o.keep === true && has(town(p.town), 'law_stone') ? v - 0.07 : v; };          // keep: shall it go?
  if (approves) G.approves = function (p, t) { var v = approves(p, t), more = t && t.rule && has(t, 'town_hall') ? pop(t) - G.RULE[t.rule.kind].room : 0; return more > 0 ? Math.min(100, v + Math.min(12, more) * 1.1) : v; };          // nobody has to stand outside
  if (roomFor) G.roomFor = function (t) { return roomFor(t) + (has(t, 'town_hall') ? 3 : 0); };
  if (callMeeting) G.callMeeting = function (t, m) {
    var q = callMeeting(t, m), b, n = 0, i, x, y; if (!q || !has(t, 'town_hall') || m.kind === 'sit' || m.kind === 'shout') return q; b = G.S.builds.filter(function (o) { return o.town === t.id && o.k === 'town_hall'; })[0]; if (!b) return q; x = b.x + b.w / 2; y = b.y + b.h + 1.5;
    inTown(t, function () { for (i = 0; i < 12; i++) if (G.canStand(Math.floor(x + Math.cos(i / 2) * 2.4), Math.floor(y + Math.sin(i / 2) * 1.4))) n++; }); if (n > 7) { q.x = x; q.y = y; } q.hall = b.id; return q;
  };
  /* Where it does not rain on them, or where they have read about it, some come who would have stayed at home. */
  if (meetingFor) G.meetingFor = function (p) {
    var l = G.S.meets, i, m, t; if (l && l.length && !p.sick && !p.guest && G.age(p) >= 14) for (i = 0; i < l.length; i++) { m = l[i]; if (m.town !== p.town || m.ask[p.id] !== 0 || m.kind === 'sit' || m.kind === 'shout' || (m.again || (m.again = {}))[p.id]) continue; m.again[p.id] = 1; t = town(m.town); if (G.chance((has(t, 'town_hall') ? 0.35 : 0) + (has(t, 'newspaper') ? 0.25 : 0))) m.ask[p.id] = 1; }
    return meetingFor(p);
  };
  if (sway) G.sway = function (p, k, n) { return sway(p, k, has(town(p.town), 'newspaper') ? n * 1.3 : n); };
  /* What only few can do is in the paper sooner or later, with a drawing. And whoever wants something finds people who have read about it. */
  function news(t) {
    var S = G.S, k, e, l, i, w = t.known || {}; if (!has(t, 'newspaper')) return; l = folkOf(t).filter(function (p) { return G.age(p) >= 14; });
    for (k in w) { e = w[k]; if (!e.who || !e.who.length || !G.rare(0.16) || !l.length) continue; i = G.pick(l); if (e.who.indexOf(i.id) < 0) e.who.push(i.id); }
    (S.causes || NONE).forEach(function (c) { if (c.town === t.id && c.over === undefined) c.zeal = Math.min(100, c.zeal + 0.7 * Math.max(0.1, G.share())); });
    if (G.rare(0.2)) G.addStock('newspaper', -1);                              // yesterday's is around the fish
  }
  /* js/38-knowing.js, when the last one who could do something is gone. */
  var PAGE = ['{q} was the only one in {t} who knew how to {make} {x}. They looked it up.', 'There is a page about {x} in the big book in {t}. {q} had drawn the picture for it.', 'In {t} they needed {x}, and {q} was gone. It was in the fourth volume, between two things nobody had ever needed.'];
  G.writtenDown = function (t, id, q) { if (!has(t, 'encyclopedia')) return false; t.looked = (t.looked || 0) + 1; if (q) tell(t, 'page', PAGE, { q: q.name, x: G.an(id), make: G.item(id).w ? 'build' : 'make' }, 4, 'learn', id); return true; };
  /* A copy from somewhere else: now and then somebody finds something in it that nobody here has ever tried. */
  function copied(t) {
    var from, l; if (!has(t, 'encyclopedia') || G.S.towns.length < 2 || !G.rare(0.3)) return; from = G.S.towns.filter(function (o) { return o !== t && o.known && o.known.encyclopedia; }); if (!from.length) return; from = town(t.copy) || G.pick(from); if (!from.known) return;
    l = Object.keys(from.known).filter(function (k) { var it = G.item(k); return !t.known[k] && it && it.kind !== 'raw' && it.from !== 'them' && !it.war && !G._knowing.lacks(k); }).sort(function (a, b) { return G.item(a).era - G.item(b).era; }); if (l.length) G.learnFrom(t, from, l[Math.floor(G.rnd() * Math.min(3, l.length))], 'learned', null, 'friend');
  }

  /* ================================================================ between the towns */
  function warm(q, n) { q.warmth = r1(G.clamp(q.warmth + n, 0, 100)); }
  /* Once a day for every two towns that know each other. */
  function between(q) {
    var a = town(q.a), b = town(q.b), post, d; if (!a || !b || q.war) return; post = (has(a, 'post_house') ? 0.5 : 0) + (has(b, 'post_house') ? 0.5 : 0);
    if (post && q.warmth > 50 && !q.closed) warm(q, (q.warmth - 50) * 0.011 * post + 0.02 * post * Math.max(0.15, G.share()));          // js/49-laws.js lets a friendship cool by as much
    if (!q.row) return; d = 0; if (q.pacts.length && (has(a, 'seal') || has(b, 'seal'))) d += 0.9; if (post) d += 0.8 * post; if (d) q.row.heat -= d * Math.min(1, G.share());          // it is in writing; and somebody hears of it before it has grown
  }
  /* Friends in another town write to each other. js/30-people.js thins out what nobody tends, every eight days. */
  function letters() {
    var S = G.S, f; if (G.date().days % 8 || !S.towns.some(function (t) { return has(t, 'post_house'); })) return; f = S.people.length > 6 ? Math.max(0.15, Math.sqrt(G.share())) : 1;
    S.people.forEach(function (p) { var t = town(p.town), k, q; if (!t || p.at || !has(t, 'post_house')) return; for (k in p.bond) { q = p.bond[k] > 8 && person(+k); if (!q || q.town === p.town || !q.bond) continue; q.bond[p.id] = p.bond[k] = Math.min(100, r1(p.bond[k] * (1 + 0.1 * f) + 0.5 * f)); } });
  }
  var mayWar = G.mayWar; if (mayWar) G.mayWar = function (q) { return !(q.row && !q.war && q.pacts.length && (has(town(q.a), 'seal') || has(town(q.b), 'seal')) && G.chance(0.6)) && mayWar(q); };          // there is a promise with a mark on it
  G.on('scarce', function (e) { var d = e && e.what === 'right' && e.tie && e.tie.dig; if (d && d.until && !d.sealed && (has(town(e.tie.a), 'seal') || has(town(e.tie.b), 'seal'))) { d.sealed = 1; d.until = Math.round(d.until + (d.until - G.cal()) * 0.5); } });          // js/49-scarce.js: who may dig in whose hill
  /* Honest scales on either side of a quarrel about what was paid, and there is not much left of the quarrel. */
  var WEIGHED = ['They put it on the scales.', 'Somebody brought the scales, and that was the end of it.', 'It was weighed again, in front of everybody.'];
  G.on('row', function (e) { var q = e && e.tie, r = q && q.row; if (!r || q.closed || (r.id !== 'debt' && r.id !== 'grain') || !(has(town(q.a), 'scales') || has(town(q.b), 'scales')) || !G.chance(0.75)) return; K.settled(q, G.pick(WEIGHED)); });
  /* Traders are about to go home: with honest scales the load is a little larger, and with coins they can also buy what they have nothing to give for. */
  var guestsAt = G.guestsAt; G.guestsAt = function (q, t, got) {
    var home = town(q.home), k, it, n, l; if (home && q.why === 'trade') {
      if (has(t, 'scales') || has(home, 'scales')) for (k in q.cargo) { it = G.item(k); n = it && (it.kind === 'raw' || it.kind === 'food') ? Math.min(Math.floor((t.stock[k] || 0) * 0.5), Math.ceil(q.cargo[k] * 0.3)) : 0; if (n > 0) { q.cargo[k] += n; t.stock[k] -= n; } }
      if (has(t, 'coins') && has(home, 'coins')) {
        l = Object.keys(t.stock).filter(function (k) { var it = G.item(k); return it && it.kind !== 'part' && k !== 'coins' && !it.war && t.stock[k] >= (it.kind === 'raw' || it.kind === 'food' ? 12 : 2) && !((home.stock[k] || 0) > 1) && !q.cargo[k]; });
        if (l.length) { k = G.pick(l); it = G.item(k); n = it.kind === 'raw' || it.kind === 'food' ? 6 : 1; q.cargo[k] = n; t.stock[k] -= n; q.bought = k; }
        q.crew.forEach(function (id) { var p = person(id); if (p) p.purse = r1(Math.min(99, (p.purse || 0) + 5)); }); warm(G.tie(home, t), 0.6);
      }
    }
    if (guestsAt) guestsAt(q, t, got); if (home && q.why === 'trade') passOn(t, home, 0.55, 'guest');
  };
  /* The new things travel beside the others, so that nobody learns to melt iron later because of an umbrella. */
  function passOn(t, from, much, way) {
    var l; if (!t.known || !from.known || t === from || !G._knowing || !G.rare(much * G._knowing.opens(from, t))) return;
    l = inTown(t, function () { return NEW.filter(function (k) { return from.known[k] && !t.known[k] && !G._knowing.lacks(k) && (k !== 'ice_house' || wet(t).w > 0.35); }); }); if (l.length) G.learnFrom(t, from, G.pick(l), 'learned', null, way);
  }

  /* ---- coins: some put a little aside, and some put aside more than others ---- */
  function purses(t) {
    var y = years(), sum = 0, tenth = G.law && G.law('tenth', t) ? 0.1 : 0; if (!has(t, 'coins')) return;
    folkOf(t).forEach(function (p) { var a = G.age(p), k, best = 0, n; if (a < 16) return; for (k in p.skill) if (p.skill[k] > best) best = p.skill[k]; n = a > 72 ? 0 : (best * best / 1700 + p.trait.careful * 1.6) * y; sum += n * tenth; p.purse = r1(Math.min(99, (p.purse || 0) * Math.max(0, 1 - 0.11 * y) + n * (1 - tenth))); if (p.bother.store) p.bother.store *= 1 - Math.min(0.3, p.purse / 260); });
    if (sum) t.chest = r1(Math.min(60, (t.chest || 0) + sum));                 // the tenth, paid in coins: it pays for hands at the next building site
  }
  /* js/49-feuds.js: has b so much more than a that it hurts? */
  G.purseGap = function (a, b) { return (b.purse || 0) > 14 && (b.purse || 0) > (a.purse || 0) * 2; };
  G.on('death', function (e) { var p = e && e.p, l; if (!p || !(p.purse > 0)) return; l = (p.kids || NONE).map(person).filter(Boolean); if (!l.length && p.mate && person(p.mate)) l = [person(p.mate)]; l.forEach(function (q) { q.purse = r1(Math.min(99, (q.purse || 0) + p.purse / l.length)); }); });

  /* ================================================================ when the earth moves, or the water comes
     js/22-disasters.js makes up its mind about everything a disaster will do in the moment it strikes: w.plan, a list of [tick, what, whom or which house, ...]. What people have built against it
     crosses out a part of that list. Before it strikes there are signs, and some instruments see them earlier than anybody's knees. */
  var WARNS = { weather_radar: { storm: 2, twister: 2, flood: 2, blizzard: 2 }, barometer: { storm: 1, twister: 1, blizzard: 1 } };
  var KNEW = {
    barometer: ['The glass has been falling since morning. Nobody in {t} sees anything yet, and everybody is bringing in the washing.', 'It is a fine day in {t}. {n} tapped on the glass and told everybody to tie things down.', 'The quicksilver stood so low today that {n} went from door to door in {t}.'],
    weather_radar: ['There is something on the screen in {t}, still two days away. They have begun to board up the windows.', 'Two days before it came, everybody in {t} knew from which side it would be, and how big.', '{n} watched it come across the screen in {t} for two days. It is an odd way of being afraid.']
  };
  function warned(w, t) {
    var k, n; for (k in WARNS) if ((n = WARNS[k][w.k]) && has(t, k)) { w.known = n; w.at += n * DAY; k = [k, somebody(t)]; tell(t, k[0], KNEW[k[0]], { n: k[1] ? k[1].name : 'somebody' }, 3, 'woe', k[0], k[1] ? [k[1].id] : []); return; }
  }
  /* What share of the people who would have come to harm stay whole, and why. */
  function spared(t, k, w) {
    var l = []; if (has(t, 'storm_cellar') && (k === 'twister' || k === 'storm')) l.push([0.85, 'storm_cellar']); if (has(t, 'siren') && k !== 'drought') l.push([0.8, 'siren']); if (has(t, 'quake_jar') && (k === 'quake' || k === 'tremor')) l.push([0.8, 'quake_jar']);
    if (has(t, 'fire_pump') && k === 'fire') l.push([0.6, 'fire_pump']); if (w && w.known) l.push([0.45, w.known > 1 ? 'weather_radar' : 'barometer']); return l;
  }
  G._.sparedBy = function (t, k, w) { return 1 - spared(t, k, w).reduce(function (n, q) { return n * (1 - q[0]); }, 1); };          // 0..1, also for the panels
  /* How much of the water stays outside. */
  G._.waterStops = function (t, k) { var n = has(t, 'dike'); return k === 'flood' ? (has(t, 'dam') ? 1 : Math.min(0.9, n * 0.4)) : k === 'wave' ? Math.min(0.7, n * 0.28) : 0; };
  function soften(w) {
    var by = {}, stop = {}, end = null, was = w.plan.length; function saves(id) { by[id] = (by[id] || 0) + 1; return false; }
    function dry(t) { if (stop[t.id] === undefined) stop[t.id] = G._.waterStops(t, w.k); return stop[t.id]; }
    var home = w.town && town(w.town), water = home && (w.k === 'flood' || w.k === 'wave') ? dry(home) : 0;
    if (water && w.high) w.high = r1(w.high * (1 - water) + (water === 1 ? 0.3 : 0));                                // and one sees it: the water does not come as far
    if (w.k === 'fire' && home && has(home, 'fire_pump') && w.dur > 60) { end = w.at + Math.round(w.dur * 0.34); w.dur = Math.round(w.dur * 0.34) + 10; if (w.burns) w.burns = w.burns.filter(function (b) { return b[0] < end; }); if (w.roofs) w.roofs = w.roofs.filter(function (b) { return b[0] < end; }); }
    w.plan = w.plan.filter(function (e) {
      var k = e[1], b, p, t, l, i; if (end !== null && e[0] > end) { if (k === 'scar' || k === 'sky') { e[0] = end; return true; } return saves('fire_pump'); }
      if (k === 'house' || k === 'fall' || k === 'crop') {
        b = build(e[2]); t = b && town(b.town); if (!t) return true; if (b.k === 'stilt_house' && (w.k === 'flood' || w.k === 'wave')) return saves('stilt_house');
        if (dry(t) && G.rnd() < dry(t)) return saves(w.k === 'flood' && has(t, 'dam') ? 'dam' : 'dike');
        if (w.known && (k === 'crop' || (k === 'house' && e[3] < 2)) && G.rnd() < 0.55) return saves(w.known > 1 ? 'weather_radar' : 'barometer');          // brought in and tied down in time
        if (b.firm && k !== 'crop' && (w.k === 'quake' || w.k === 'tremor' || w.k === 'slide')) { if (G.rnd() < 0.6) return saves('mortar'); if (k === 'fall') { e[1] = 'house'; e[3] = 2; } else e[3] = Math.max(1, e[3] - 1); }
        return true;
      }
      if (k === 'who' || k === 'die' || k === 'under') { p = person(e[2]); t = p && town(p.town); if (!t) return true; if (dry(t) && G.rnd() < dry(t)) return saves(w.k === 'flood' && has(t, 'dam') ? 'dam' : 'dike'); for (l = spared(t, w.k, w), i = 0; i < l.length; i++) if (G.rnd() < l[i][0]) return saves(l[i][1]); return true; }
      if (k === 'food' && home && dry(home) && G.rnd() < dry(home)) return saves(w.k === 'flood' && has(home, 'dam') ? 'dam' : 'dike'); return true;
    }).sort(function (a, b) { return a[0] - b[0]; });
    if (water) w.plan.forEach(function (e) { if (e[1] === 'scar' && e[2] && e[2].k === 'mud') e[2].high = w.high; }); w.saved = was - w.plan.length; if (w.saved) w.by = by;
  }
  var HELD = {
    dike: ['The water came as far as the dike at {t} and stood there. Then it went home.', 'Everybody in {t} stood on the dike and looked at the river, which was higher than the tables on the other side.', 'The dike at {t} held. {n} walked along it all night with a lantern, and once with a blanket.'],
    stilt_house: ['The water went through {t}, and under the houses on stilts. Somebody fished from the doorstep.', 'In {t} the river came in below the floors, looked around, and left. The houses on stilts are only a little damp.'],
    storm_cellar: ['All of {t} sat in the cellar and listened to the roof leave. When they came up, everybody was there.', 'Down in the cellar at {t} they counted twice. Nobody was missing.'],
    quake_jar: ['A ball dropped in the jar at {t}. Somebody laughed, and they went outside anyway. Then nobody laughed.', 'The jar at {t} dropped its ball before anybody had felt a thing. When the ground moved, they were all standing on the grass.'],
    fire_pump: ['Two people pumped and two held the hose, and the fire at {t} was out before the second bucket had gone down the line.', 'The fire at {t} had only just begun to enjoy itself when the pump arrived.'],
    siren: ['The siren at {t} went up, and everybody went in. Nobody was outside when it came.', 'When the siren howled in {t}, the dogs howled with it, and people shut their doors in time.'],
    dam: ['The dam at {t} filled up to the rim, and let the water down one glass at a time.', 'Below the dam at {t} the river hardly rose. Behind it there was a lake.'],
    mortar: ['The walls of {t} shook, and most of them stood there afterward as if nothing had happened. They are laid in mortar.', 'In {t} the cups fell from the shelves. The walls that are laid in mortar stayed where they were.'],
    barometer: ['It was as bad as the glass in {t} had said. But everybody was indoors, and the washing, too.', 'Because the glass had fallen the day before, there was nobody outside in {t} when it came.'],
    weather_radar: ['{t} had had two days to get ready, and used both of them.', 'It came to {t} from exactly the side where the screen had shown it. Nobody stood there.']
  };
  G.on('woe', function (e) {
    var w = e && e.woe, t = w && w.town && town(w.town), k, best = null, who; if (!w) return;
    if (e.what === 'signs' && t && !w.known && w.at) warned(w, t);
    else if (e.what === 'begins') { if (Array.isArray(w.plan)) soften(w); if (t) remember(t, w.k); for (k in w.falls || {}) if (w.falls[k] > 0.2 && town(+k)) remember(town(+k), w.k); }
    else if (e.what === 'ends' && w.by && t) { for (k in w.by) if (HELD[k] && (!best || w.by[k] > w.by[best])) best = k; who = somebody(t); if (best && who && w.by[best] > (w.force > 2 ? 0 : 1)) tell(t, best, HELD[best], { n: who.name }, 4, 'woe', best, [who.id]); }
  });

  /* ---- lightning. Once in a while it does not take the tallest tree, but the tallest roof. Switched off with the other disasters (S.calm). ---- */
  var TALL = { clock_tower: 5, lighthouse: 5, star_tower: 4, windmill: 4, watchtower: 4, tower_w: 4, tower_s: 4, temple: 3, wind_turbine: 5, town_hall: 3, crane: 4, courthouse: 2, school: 2, library: 2 };
  var STRUCK = ['Lightning struck {x} in {t}. There is a hole in the roof, and it still smells of it.', 'There was a light and a bang at the same time. {x} in {t} was hit, and nobody who was in there has stopped talking since.', 'The storm had been looking for the tallest thing in {t}, and it found {x}.'];
  var LED = ['Lightning came down the iron rod in {t} and went into the ground. Somebody asked whether that had been all.', 'The rod on {x} in {t} glowed for a moment. That was the whole adventure.', 'It struck in {t} last night. This morning a little grass is brown where the wire goes into the ground.'];
  function bolt(t) {
    var S = G.S, l, b, x; if (S.calm || !G.often(0.07)) return; l = S.builds.filter(function (b) { var it = G.item(b.k); return b.town === t.id && it && b.k !== 'site' && !b.doomed && b.w * b.h > 1 && !(G.PART && G.PART[b.k]) && (it.beds > 3 || TALL[b.k] || it.uses.brick); }); if (l.length < 2) return;
    b = l.map(function (b) { return [(TALL[b.k] || 1) * (0.3 + G.rnd()), b]; }).sort(function (x, y) { return y[0] - x[0]; })[0][1]; x = { x: G.the(b.k) }; G.emit('flash', { town: t.id });
    if (has(t, 'lightning_rod')) { t.led = (t.led || 0) + 1; tell(t, 'led', LED, x, 6, 'sky', 'lightning_rod'); return; }
    b.hurt = Math.max(b.hurt || 0, G.chance(0.4) ? 2 : 1); b.hurtBy = 'storm'; t.bolts = (t.bolts || 0) + 1; remember(t, 'bolt'); G.fx('puff', b.x + b.w / 2, b.y); folkOf(t).forEach(function (p) { if (G.age(p) >= 10) G.bother(p, 'rest', 4); }); look(); tell(t, 'struck', STRUCK, x, 4, 'sky', b.k);
  }
  G.on('sky', function (e) {
    var t = e && e.town; if (t && !t.id) t = town(t); if (!t || !t.camp || !G.S.more) return;
    if (e.kind === 'storm') { remember(t, 'thunder'); inTown(t, function () { bolt(t); }); } else if (e.kind === 'blizzard') remember(t, 'blizzard'); else if (e.kind === 'heat') t.hot = G.date().days;
  });

  /* ================================================================ every day, and now and then */
  /* js/50-sim.js, when a new day has begun everywhere. One town after the other, and a picture may be drawn in between (js/05-faults.js, G._.inPieces). */
  G.on('day', G._.inPieces(function* () {
    var S = G.S, back = G.hereTown(), k, i, l; if (!S.more) return;
    for (l = S.towns, i = 0; i < l.length; i++) { morning(l[i]); yield; }
    G.enterTown(back || S.towns[0]); for (k in S.ties || {}) between(S.ties[k]); letters();
    function morning(t) {
      G.enterTown(t); if (!t.sown) sow(t); if (t.air && t.air.dry) remember(t, 'drought'); planted(t); quarrels(t); news(t); purses(t); copied(t); plans(t); if (has(t, 'thermometer')) nurse(t); feast(t);
      if ((has(t, 'cistern') || has(t, 'dam')) && (S.woe || NONE).some(function (w) { return w.k === 'drought' && w.town === t.id && w.st === 'on'; })) G.built('field').forEach(function (b) { b.wet = true; });          // somebody has been there with a bucket before the sun was up
      S.towns.forEach(function (o) { if (o !== t && G._knowing) passOn(t, o, G._knowing.contact(t, o) * 0.8, 'friend'); });
    }
  }));
  /* Where there is a calendar the feast of the harvest is held, also after a poor year. */
  function feast(t) {
    var S = G.S, food = 0, id, it, d = G.date(), n; if (!has(t, 'calendar') || !G.harvestIn || !G.harvestIn() || t.feast === d.days || !G.built('campfire').length || (n = G.ownFolk().length) < 4) return;
    for (id in S.stock) { it = G.item(id); if (it && it.food) food += it.food * S.stock[id]; } if (food < n * 12) return; t.feast = d.days; t.feasts = (t.feasts || 0) + 1;
  }
  var HOT = ['Awake, too hot to sleep', 'Awake, and turning the pillow over', 'Awake, listening to the others being awake'];
  /* js/50-sim.js, every tick. d: the time of the day. */
  G.thingsTick = function (d) {
    var S = G.S, l = S.trips || NONE, i, t, deg; if (!S.more) return;
    if (S.tick % 40 === 7 && G.owns()) for (i = 0; i < l.length; i++) { t = l[i]; if (t.why === 'explore' && !t.sea && !t.far && t.st !== 'gather' && t.y !== undefined && degrees(t.y) < 24 && (deg = town(t.home)) && degrees((deg.cy || 0) * P.CH + deg.camp.y) > 24) t.far = 1; }
    if (S.tick % 10 === 3) S.towns.forEach(function (t) {                      // it is time, and somebody has already gone to fetch the other one
      var b = t.bout; if (!b || b.called || S.tick < b.from || !G.owns(t)) return; b.called = 1; inTown(t, function () { [b.a, b.b].forEach(function (id) { var p = person(id); if (p && p.town === t.id && p.act && !p.act.busy && p.pose !== 'sleep' && !p.in && !p.carry) { G.release(p); p.pose = 'stand'; } }); });
    });
    if (d === C.NIGHT + 58) S.towns.forEach(function (t) {                     // a hot day, and a night that is no better
      if (t.hot !== G.date().days || !G.owns(t) || has(t, 'air_conditioner')) return;
      folkOf(t).forEach(function (p) { if (p.pose !== 'sleep' || !p.act || p.act.type !== 'sleep' || G.age(p) < 3 || !G.chance(0.4)) return; p.need.rest = Math.max(20, p.need.rest - 9); G.bother(p, 'rest', 6); t.awake = (t.awake || 0) + 1; p.act = act('sleep', G.pick(HOT), [['pose', 'sit', G.int(24, 50)], ['sleep']]); p.pose = 'sit'; });
    });
  };
  Object.assign(G._.things, { sow: sow, soften: soften, bolt: bolt, quarrels: quarrels, shaken: shaken, between: between, purses: purses, nurse: nurse, plans: plans, passOn: passOn, copied: copied, planted: planted, news: news, feast: feast, letters: letters, has: has, recall: recall, done: DO });
})();
